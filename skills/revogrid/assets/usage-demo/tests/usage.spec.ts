import { expect, test, type Page } from '@playwright/test';
import { storageKey } from '../src/view';

const grid = (page: Page) => page.locator('revo-grid');
const quantityCell = (page: Page, id: string) =>
  page.getByTestId(id + ':quantity');
const editInput = (page: Page) => grid(page).locator('revogr-edit input');

async function editQuantity(
  page: Page,
  id: string,
  value: string,
  action: 'Enter' | 'Escape',
) {
  await quantityCell(page, id).click();
  await page.keyboard.press('Enter');
  await editInput(page).fill(value);
  await page.keyboard.press(action);
}

async function columnLayout(page: Page) {
  return grid(page).evaluate(async (element: HTMLRevoGridElement) =>
    (await element.getColumns()).map(({ prop, size, pin }) => [
      prop,
      size,
      pin ?? null,
    ]),
  );
}

function visibleIds(page: Page) {
  return grid(page).evaluate(async (element: HTMLRevoGridElement) =>
    (await element.getVisibleSource()).map((row) => row.id),
  );
}

function quantity(page: Page, id: string) {
  return grid(page).evaluate(
    async (element: HTMLRevoGridElement, rowId) =>
      (await element.getSource()).find((row) => row.id === rowId)?.quantity,
    id,
  );
}

async function revealRow(page: Page, id: string) {
  await grid(page).evaluate(async (element: HTMLRevoGridElement, rowId) => {
    const rows = await element.getVisibleSource('rgRow');
    const index = rows.findIndex((row) => row.id === rowId);
    if (index < 0)
      throw new Error('Record is absent from the current view: ' + rowId);
    await element.scrollToRow(index);
    await element.scrollToColumnProp('quantity');
  }, id);
  await expect(quantityCell(page, id)).toBeVisible();
}

async function paste(page: Page, id: string, value: string) {
  const cell = quantityCell(page, id);
  await cell.click();
  return cell.evaluate(
    (element, text) =>
      new Promise<boolean>((resolve) => {
        element
          .closest('revo-grid')!
          .addEventListener(
            'beforerangeedit',
            (event) => resolve(event.defaultPrevented),
            { once: true },
          );
        const clipboardData = new DataTransfer();
        clipboardData.setData('text/plain', text);
        element.dispatchEvent(
          new ClipboardEvent('paste', {
            clipboardData,
            bubbles: true,
            composed: true,
            cancelable: true,
          }),
        );
      }),
    value,
  );
}

test('prerenders the shell and hydrates without a mismatch', async ({
  baseURL,
  browser,
  page,
}) => {
  const noJs = await browser.newContext({ baseURL, javaScriptEnabled: false });
  try {
    const server = await noJs.newPage();
    await server.goto('/');
    await expect(
      server.getByRole('heading', { name: 'RevoGrid orders' }),
    ).toBeVisible();
    await expect(server.getByText('Loading orders')).toBeVisible();
    await expect(grid(server)).toHaveCount(0);
  } finally {
    await noJs.close();
  }

  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  await page.goto('/');
  await expect(quantityCell(page, 'order-001')).toHaveText('1');
  await expect(page.getByText('Loading orders')).toHaveCount(0);
  await page.getByRole('button', { name: 'Unmount grid' }).click();
  await expect(grid(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Remount grid' }).click();
  await expect(quantityCell(page, 'order-001')).toHaveText('1');
  expect(errors).toEqual([]);
});

const savedLayout = [
  ['name', 215, 'colPinStart'],
  ['quantity', 130, null],
  ['status', 110, null],
];

async function expectSavedView(page: Page) {
  await expect.poll(() => columnLayout(page)).toEqual(savedLayout);
  await expect
    .poll(async () => (await visibleIds(page)).slice(0, 3))
    .toEqual(['order-240', 'order-238', 'order-236']);
  await expect.poll(async () => (await visibleIds(page)).length).toBe(120);
}

test('restores column order, width, pinning, sort and filter after reload', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Apply example view' }).click();
  await expectSavedView(page);
  await page.getByRole('button', { name: 'Save view' }).click();
  await expect(page.getByLabel('Save status')).toHaveText('View saved');
  await page.getByRole('button', { name: 'Reset active view' }).click();
  await expect.poll(async () => (await visibleIds(page)).length).toBe(240);
  await page.reload();
  await expectSavedView(page);
});

test('migrates a renamed prop and adds a missing current column', async ({
  page,
}) => {
  await page.goto('/');
  await page.evaluate(
    (key) =>
      localStorage.setItem(
        key,
        JSON.stringify({
          version: 1,
          columns: [
            { prop: 'orderName', size: 215, pin: 'colPinStart' },
            { prop: 'removed', size: 222 },
            { prop: 'quantity', size: 130 },
          ],
          direction: 'desc',
          openOnly: true,
        }),
      ),
    storageKey,
  );
  await page.reload();
  await expectSavedView(page);
});

test('uses defaults for invalid saved JSON', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(
    (key) => localStorage.setItem(key, '{invalid'),
    storageKey,
  );
  await page.reload();
  await expect(quantityCell(page, 'order-001')).toHaveText('1');
  await expect.poll(async () => (await visibleIds(page)).length).toBe(240);
});

test('edits the intended virtual row and cancels invalid single edits and mixed paste', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Apply example view' }).click();
  await expectSavedView(page);
  const target = 'order-020';
  const neighbor = 'order-018';
  const cell = quantityCell(page, target);
  await expect(cell).toHaveCount(0);
  await revealRow(page, target);

  await editQuantity(page, target, '42', 'Enter');
  await expect(cell).toHaveText('42');
  await expect.poll(() => quantity(page, target)).toBe('42');
  await expect(page.getByLabel('Committed edits')).toHaveText('1');

  await editQuantity(page, target, '43', 'Escape');
  await expect(editInput(page)).toHaveCount(0);
  await expect(cell).toHaveText('42');

  await editQuantity(page, target, '-1', 'Enter');
  await expect(editInput(page)).toHaveCount(0);
  await expect(cell).toHaveText('42');

  expect(await paste(page, target, '7\n-1')).toBe(true);
  await expect.poll(() => quantity(page, target)).toBe('42');
  await expect.poll(() => quantity(page, neighbor)).toBe(18);
  await expect(page.getByLabel('Committed edits')).toHaveText('1');

  expect(await paste(page, target, '7\n9')).toBe(false);
  await expect(cell).toHaveText('7');
  await expect(quantityCell(page, neighbor)).toHaveText('9');
  await expect.poll(() => quantity(page, target)).toBe('7');
  await expect.poll(() => quantity(page, neighbor)).toBe('9');
  await expect(page.getByLabel('Committed edits')).toHaveText('2');

  await page.getByRole('button', { name: 'Unmount grid' }).click();
  await expect(grid(page)).toHaveCount(0);
  await page.getByRole('button', { name: 'Remount grid' }).click();
  await revealRow(page, target);
  await expect(quantityCell(page, target)).toHaveText('20');
  await expect(page.getByLabel('Committed edits')).toHaveText('0');
  await quantityCell(page, target).dblclick();
  await editInput(page).fill('21');
  await editInput(page).press('Enter');
  await expect(quantityCell(page, target)).toHaveText('21');
  await expect(page.getByLabel('Committed edits')).toHaveText('1');
});
