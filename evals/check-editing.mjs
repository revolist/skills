import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';

export function checkEditing({ validate, validateRange }) {
  for (const [value, blocked] of [
    [0, false],
    ['4.5', false],
    [-1, true],
    ['', true],
    [null, true],
    ['bad', true],
  ]) {
    const single = new CustomEvent('beforeedit', {
      cancelable: true,
      detail: { prop: 'quantity', val: value },
    });
    validate(single);
    assert.equal(single.defaultPrevented, blocked);
    const range = new CustomEvent('beforerangeedit', {
      cancelable: true,
      detail: {
        data: {
          0: { quantity: 2 },
          1: { quantity: value },
          2: { name: 'unrelated' },
        },
      },
    });
    validateRange(range);
    assert.equal(range.defaultPrevented, blocked);
  }

  const other = new CustomEvent('beforeedit', {
    cancelable: true,
    detail: { prop: 'description', val: 'not a number' },
  });
  validate(other);
  assert.equal(other.defaultPrevented, false);
}
if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  checkEditing(await import(pathToFileURL(process.argv[2]).href));
  console.log('Single and range edit checks passed');
}
