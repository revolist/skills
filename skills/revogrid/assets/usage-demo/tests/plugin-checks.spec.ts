import { expect, test, type Page } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/plugin-checks.html');
  await page.waitForFunction(() => window.pluginChecks);
});

async function editQuantity(page: Page, id: string, value: string) {
  await page.getByTestId(id + ':quantity').click();
  await page.keyboard.press('Enter');
  await page.locator('revogr-edit input').fill(value);
  await page.keyboard.press('Enter');
}

test('nested keyboard edits and paste cannot commit or cancel on the outer grid', async ({
  page,
}) => {
  const parent = page.getByTestId('parent:quantity');
  const child = page.getByTestId('child:quantity');
  await expect(parent).toHaveText('11');

  // The parent rejects this value for its own cells.
  await editQuantity(page, 'child', '42');
  await expect(child).toHaveText('42');
  await expect(parent).toHaveText('11');

  await child.click();
  const snapshots = await child.evaluate((cell) => {
    const grid = cell.closest('revo-grid')!;
    return new Promise<{ before: unknown[]; after: unknown[] }>((resolve) => {
      let before: unknown[] = [];
      grid.addEventListener(
        'beforerangeedit',
        ({ detail }) => {
          before = Object.values(detail.models).map((row) => row?.quantity);
        },
        { once: true },
      );
      grid.addEventListener(
        'afteredit',
        ({ detail }) => {
          if ('models' in detail) {
            resolve({
              before,
              after: Object.values(detail.models).map((row) => row?.quantity),
            });
          }
        },
        { once: true },
      );
      const clipboardData = new DataTransfer();
      clipboardData.setData('text/plain', '55\n56');
      cell.dispatchEvent(
        new ClipboardEvent('paste', {
          clipboardData,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
    });
  });
  expect(snapshots).toEqual({ before: ['42', 22], after: ['55', '56'] });
  await expect(child).toHaveText('55');
  await expect(page.getByTestId('child-next:quantity')).toHaveText('56');
  await expect(parent).toHaveText('11');
  expect(await page.evaluate(() => window.pluginChecks.nestedLog)).toEqual({
    parentChecks: 0,
    parentEdits: 0,
  });

  await editQuantity(page, 'parent', '42');
  await expect(page.locator('revogr-edit input')).toHaveCount(0);
  await expect(parent).toHaveText('11');
  await editQuantity(page, 'parent', '43');
  await expect(parent).toHaveText('43');
  expect(await page.evaluate(() => window.pluginChecks.nestedLog)).toEqual({
    parentChecks: 2,
    parentEdits: 1,
  });
});

test('updates the correct pinned row and column at overlapping coordinates', async ({
  page,
}) => {
  const corner = page.getByTestId('pinned:reserve');
  await expect(corner).toHaveText('33');
  const records = await page.evaluate(async () => {
    const { pinned } = window.pluginChecks;
    await pinned.setDataAt({
      row: 0,
      col: 0,
      rowType: 'rowPinStart',
      colType: 'colPinStart',
      val: 34,
    });
    return {
      pinned: (await pinned.getSource('rowPinStart'))[0],
      regular: (await pinned.getSource('rgRow'))[0],
    };
  });
  expect(records).toEqual({
    pinned: { id: 'pinned', quantity: 32, reserve: 34 },
    regular: { id: 'regular', quantity: 31 },
  });
  await expect(corner).toHaveText('34');
  await expect(page.getByTestId('pinned:quantity')).toHaveText('32');
  await expect(page.getByTestId('regular:quantity')).toHaveText('31');
});

test('provider writes invalidate the derived summary and plugin removal disposes subscriptions', async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const { provider, cache, notifier, NotifyRows } = window.pluginChecks;
    let edits = 0;
    let columnSets = 0;
    provider.addEventListener('afteredit', () => edits++);
    provider.addEventListener('aftercolumnsset', () => columnSets++);
    const first = cache.read();
    const reused = first === cache.read();
    await provider.setDataAt({
      row: 0,
      col: 0,
      rowType: 'rgRow',
      colType: 'rgCol',
      val: 52,
    });
    notifier.refresh();
    const afterRow = cache.read();
    await provider.updateColumns([{ prop: 'quantity', name: 'Units' }]);
    const afterColumn = cache.read();

    provider.plugins = [NotifyRows];
    await provider.setDataAt({
      row: 0,
      col: 0,
      rowType: 'rgRow',
      colType: 'rgCol',
      val: 53,
    });
    notifier.refresh();
    await provider.updateColumns([{ prop: 'quantity', name: 'New units' }]);
    return {
      first,
      reused,
      afterRow,
      afterColumn,
      edits,
      columnSets,
      disposed: cache.read() === afterColumn,
    };
  });
  expect(result).toEqual({
    first: { label: 'Quantity', total: 51 },
    reused: true,
    afterRow: { label: 'Quantity', total: 52 },
    afterColumn: { label: 'Units', total: 52 },
    edits: 0,
    columnSets: 0,
    disposed: true,
  });
});

test('removing the async plugin aborts its request while the grid stays mounted', async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const { requests, startAsyncGrid } = window.pluginChecks;
    const instance = await startAsyncGrid();
    const completion = instance.api.run('removed plugin');
    instance.element.plugins = [];
    const request = requests.get('removed plugin')!;
    request.resolve('too late');
    await completion;
    return {
      connected: instance.element.isConnected,
      aborted: request.signal.aborted,
      published: instance.api.read() !== undefined,
    };
  });
  expect(result).toEqual({ connected: true, aborted: true, published: false });
});

test('superseded and removed plugin requests cannot publish stale results', async ({
  page,
}) => {
  const result = await page.evaluate(async () => {
    const { requests, startAsyncGrid } = window.pluginChecks;
    const instance = await startAsyncGrid();
    const first = instance.api.run('first');
    const second = instance.api.run('second');
    const superseded = requests.get('first')!.signal.aborted;
    requests.get('second')!.resolve('current');
    await second;
    requests.get('first')!.resolve('stale');
    await first;
    const afterSuperseded = instance.api.read();

    const third = instance.api.run('third');
    instance.element.remove();
    const removed = requests.get('third')!.signal.aborted;
    const remount = await startAsyncGrid();
    const fresh = remount.api.run('fresh');
    requests.get('fresh')!.resolve('fresh result');
    await fresh;
    requests.get('third')!.resolve('late');
    await third;

    await instance.api.run('after teardown');
    return {
      superseded,
      removed,
      afterSuperseded,
      oldResult: instance.api.read(),
      newResult: remount.api.read(),
      startedAfterRemoval: requests.has('after teardown'),
    };
  });
  expect(result).toEqual({
    superseded: true,
    removed: true,
    afterSuperseded: 'current',
    oldResult: 'current',
    newResult: 'fresh result',
    startedAfterRemoval: false,
  });
});
