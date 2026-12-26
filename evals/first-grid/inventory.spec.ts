import { expect, test } from '@playwright/test';

test('inventory survives virtual scrolling, edits, atomic paste and parent renders', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  const grid = page.locator('revo-grid');
  const cell = (n: number) => page.getByTestId('SKU-' + n + ':stock');
  const commits = page.getByLabel('Commits');
  const scroll = async (n: number) => {
    await grid.evaluate(
      (el: HTMLRevoGridElement, index) => el.scrollToRow(index),
      n - 1,
    );
    await expect(cell(n)).toBeVisible();
  };
  const stock = () =>
    grid.evaluate(async (el: HTMLRevoGridElement) =>
      (await el.getSource()).slice(400, 402).map((row) => String(row.stock)),
    );
  await expect(cell(1)).toHaveText('1');
  await expect(cell(401)).toHaveCount(0);
  expect(
    await grid.evaluate(async (el: HTMLRevoGridElement) => ({
      rows: (await el.getSource()).length,
      locked: (await el.getColumns()).find((c) => c.prop === 'id')?.readonly,
    })),
  ).toMatchObject({ rows: 500, locked: true });
  await expect(grid).toHaveCSS('height', '260px');
  await scroll(401);
  const editor = grid.locator('revogr-edit input');
  async function edit(value: string, key = 'Enter') {
    await cell(401).click();
    await page.keyboard.press('Enter');
    await editor.fill(value);
    await editor.press(key);
    await expect(editor).toHaveCount(0);
  }
  await edit('0');
  await expect(cell(401)).toHaveText('0');
  await expect(commits).toHaveText('1');
  for (const value of ['-1', '1.5', '', '15']) {
    await edit(value, value === '15' ? 'Escape' : 'Enter');
    await expect(cell(401)).toHaveText('0');
    expect(await stock()).toEqual(['0', '402']);
    await expect(commits).toHaveText('1');
  }
  async function paste(text: string) {
    await cell(401).click();
    return cell(401).evaluate(
      (target, value) =>
        new Promise<boolean>((resolve) => {
          const data = new DataTransfer();
          data.setData('text/plain', value);
          target
            .closest('revo-grid')!
            .addEventListener(
              'beforerangeedit',
              (e) => queueMicrotask(() => resolve(e.defaultPrevented)),
              { once: true },
            );
          target.dispatchEvent(
            new ClipboardEvent('paste', {
              clipboardData: data,
              bubbles: true,
              composed: true,
              cancelable: true,
            }),
          );
        }),
      text,
    );
  }
  expect(await paste('5\n-1')).toBe(true);
  expect(await stock()).toEqual(['0', '402']);
  await expect(commits).toHaveText('1');
  expect(await paste('5\n8')).toBe(false);
  await expect(commits).toHaveText('2');
  await expect.poll(stock).toEqual(['5', '8']);
  await scroll(1);
  await expect(cell(401)).toHaveCount(0);
  const before = await grid.evaluateHandle((el: HTMLRevoGridElement) => ({
    el,
    source: el.source,
    columns: el.columns,
  }));
  await page.getByRole('button', { name: 'Refresh 0' }).click();
  await expect(page.getByRole('button', { name: 'Refresh 1' })).toBeVisible();
  await scroll(401);
  expect(
    await grid.evaluate(
      (el: HTMLRevoGridElement, prev) =>
        el === prev.el &&
        el.source === prev.source &&
        el.columns === prev.columns,
      before,
    ),
  ).toBe(true);
  await expect(cell(401)).toHaveText('5');
  await expect(cell(402)).toHaveText('8');
  expect(errors).toEqual([]);
});
