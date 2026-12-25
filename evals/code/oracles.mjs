import assert from 'node:assert/strict';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function until(predicate, description) {
  for (let i = 0; i < 80; i++) {
    if (await predicate()) return;
    await wait(60);
  }
  throw new Error(description);
}
const same = (left, right) => JSON.stringify(left) === JSON.stringify(right);

const ids = async (page) =>
  page
    .locator('revo-grid')
    .evaluate(async (grid) =>
      (await grid.getVisibleSource()).map((row) => row.id),
    );
const quantities = async (page) =>
  page
    .locator('revo-grid')
    .evaluate(async (grid) =>
      Object.fromEntries(
        (await grid.getSource()).map((row) => [row.id, row.quantity]),
      ),
    );
const patches = async (page) =>
  JSON.parse((await page.locator('#result').textContent()) || '[]');
export async function checkEditing(page) {
  const cell = (id, prop = 'quantity') => page.getByTestId(id + ':' + prop);
  const editor = page.locator('revogr-edit input');
  await cell('A-30').waitFor();
  await page
    .getByRole('columnheader', { name: 'Quantity', exact: true })
    .click();
  await until(async () => {
    const boxes = await Promise.all(
      ['A-30', 'B-10', 'C-20'].map((id) => cell(id, 'id').boundingBox()),
    );
    return (
      same(await ids(page), ['A-30', 'B-10', 'C-20']) &&
      boxes.every(Boolean) &&
      boxes[0].y < boxes[1].y &&
      boxes[1].y < boxes[2].y
    );
  }, 'Ascending quantity sort and rendered row order did not settle');
  const edit = async (id, value, key = 'Enter', prop = 'quantity') => {
    const initial = await cell(id, prop).textContent();
    await cell(id, prop).dblclick();
    await editor.waitFor();
    assert.equal(
      await editor.inputValue(),
      initial,
      `Editor opened on wrong row ${id}`,
    );
    await editor.fill(value);
    await editor.press(key);
    await until(
      async () => !(await editor.isVisible()),
      'Editor did not close',
    );
  };
  const assertQuantities = async (expected, context) => {
    // Stable-ID assertions: source views can remain in their original order.
    for (const [id, value] of Object.entries(expected)) {
      try {
        await until(
          async () => (await quantities(page))[id] === value,
          `Unexpected quantity on ${id} after ${context}`,
        );
      } catch (error) {
        throw new Error(
          `${error.message}: source=${JSON.stringify(await quantities(page))}; patches=${JSON.stringify(await patches(page))}; cell=${await cell(id).textContent()}`,
        );
      }
      await until(
        async () => (await cell(id).textContent()) === String(value),
        `Rendered cell mismatch on ${id}`,
      );
    }
  };
  await edit('A-30', '0');
  await until(
    async () => (await patches(page)).length === 1,
    'Zero edit was not committed',
  );
  await assertQuantities(
    { 'A-30': 0, 'B-10': 22, 'C-20': 33 },
    'accepted zero',
  );
  assert.deepEqual(await patches(page), [
    { id: 'A-30', changes: { quantity: 0 } },
  ]);
  for (const val of ['-1', '', 'abc', 'Infinity']) {
    await edit('A-30', val);
    await assertQuantities(
      { 'A-30': 0, 'B-10': 22, 'C-20': 33 },
      `rejected ${val}`,
    );
    assert.equal((await patches(page)).length, 1, 'Invalid edit was published');
  }
  await edit('A-30', '99', 'Escape');
  await assertQuantities({ 'A-30': 0, 'B-10': 22, 'C-20': 33 }, 'Escape');
  assert.equal((await patches(page)).length, 1, 'Escape was published');
  await edit('B-10', 'not numeric', 'Enter', 'notes');
  await until(
    async () => (await patches(page)).length === 2,
    'Non-quantity edit was blocked',
  );
  assert.deepEqual((await patches(page))[1], {
    id: 'B-10',
    changes: { notes: 'not numeric' },
  });
  await until(
    async () => (await cell('B-10', 'notes').textContent()) === 'not numeric',
    'Note edit not rendered',
  );
  const paste = async (text) => {
    await cell('A-30').click();
    await until(
      async () =>
        (await page.evaluate(() => document.activeElement?.textContent)) ===
        '0',
      'Paste target did not receive focus',
    );
    return cell('A-30').evaluate(
      (element, payload) =>
        new Promise((resolve, reject) => {
          const grid = element.closest('revo-grid');
          const timeout = setTimeout(
            () => reject(new Error('Range event not emitted')),
            3_000,
          );
          grid.addEventListener(
            'beforerangeedit',
            (event) => {
              clearTimeout(timeout);
              resolve(event.defaultPrevented);
            },
            { once: true },
          );
          const data = new DataTransfer();
          data.setData('text/plain', payload);
          element.dispatchEvent(
            new ClipboardEvent('paste', {
              clipboardData: data,
              bubbles: true,
              cancelable: true,
              composed: true,
            }),
          );
        }),
      text,
    );
  };
  assert.equal(await paste('4.5\n-1'), true, 'Invalid range was not canceled');
  await assertQuantities(
    { 'A-30': 0, 'B-10': 22, 'C-20': 33 },
    'invalid paste',
  );
  assert.equal((await patches(page)).length, 2, 'Invalid range was published');
  assert.equal(await paste('4.5\n6.25'), false, 'Valid range was canceled');
  await until(
    async () => (await patches(page)).length === 4,
    'Valid range missing committed row patches',
  );
  await assertQuantities(
    { 'A-30': 4.5, 'B-10': 6.25, 'C-20': 33 },
    'valid paste',
  );
  assert.deepEqual((await patches(page)).slice(2), [
    { id: 'A-30', changes: { quantity: 4.5 } },
    { id: 'B-10', changes: { quantity: 6.25 } },
  ]);
}

// Independent CSV parser for the requested fields, including multiline quoted cells.
function parseCsv(input) {
  const result = [];
  let row = [];
  let value = '';
  let quoted = false;
  let closed = false;
  const finish = () => {
    row.push(value);
    value = '';
    closed = false;
  };
  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (quoted) {
      if (c === '"' && input[i + 1] === '"') {
        value += '"';
        i++;
      } else if (c === '"') {
        quoted = false;
        closed = true;
      } else value += c;
    } else if (c === '"' && !value && !closed) quoted = true;
    else if (c === ',') finish();
    else if (c === '\r' || c === '\n') {
      if (c === '\r' && input[i + 1] === '\n') i++;
      finish();
      result.push(row);
      row = [];
    } else {
      assert.ok(c !== '"' && !closed, 'Malformed CSV quoting');
      value += c;
    }
  }
  assert.equal(quoted, false, 'Unterminated CSV quotation');
  if (value || row.length || closed) {
    finish();
    result.push(row);
  }
  return result;
}
export async function checkCsv(page) {
  await page.getByRole('gridcell', { name: 'A-30', exact: true }).waitFor();
  await page
    .getByRole('columnheader', { name: 'Order ID', exact: true })
    .click();
  await until(
    async () => same(await ids(page), ['A-30', 'B-10', 'C-20']),
    'Ascending ID sort did not settle',
  );
  const sourceBefore = await page
    .locator('revo-grid')
    .evaluate((grid) => grid.getSource());
  await page.locator('#export').click();
  await until(
    async () => !!(await page.locator('#result').textContent()),
    'CSV not returned',
  );
  const value = (await page.locator('#result').textContent()).replace(
    /^\uFEFF/,
    '',
  );
  assert.deepEqual(parseCsv(value), [
    ['Order ID', 'Notes', 'Quantity'],
    ['A-30', 'comma, inside', '11'],
    ['B-10', 'line 1\nline 2', '22'],
    ['C-20', 'He said "yes"', '0'],
  ]);
  assert.deepEqual(
    await page.locator('revo-grid').evaluate((grid) => grid.getSource()),
    sourceBefore,
  );
  assert.deepEqual(await ids(page), ['A-30', 'B-10', 'C-20']);
  assert.equal(
    await page.locator('#result').getAttribute('data-export-events'),
    '1',
    'Built-in export event missing',
  );
  await page.getByRole('checkbox', { name: 'Cancel export' }).check();
  await page.locator('#export').click();
  await until(
    async () => !!(await page.locator('#result').getAttribute('data-return-type')),
    'Canceled export did not finish',
  );
  assert.equal(
    await page.locator('#result').getAttribute('data-return-type'),
    'null',
    'Canceled export must return null',
  );
  assert.equal(
    await page.locator('#result').getAttribute('data-export-events'),
    '2',
  );
  assert.deepEqual(
    await page.locator('revo-grid').evaluate((grid) => grid.getSource()),
    sourceBefore,
  );
}
