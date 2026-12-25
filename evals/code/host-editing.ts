import { defineCustomElements } from '@revolist/revogrid/loader';
import { attachEditing } from './candidate';
import type { ColumnRegular } from '@revolist/revogrid';

await defineCustomElements();
await customElements.whenDefined('revo-grid');
const grid = document.createElement('revo-grid');
grid.style.height = '320px';
grid.range = true;
grid.useClipboard = true;
const columns: ColumnRegular[] = [
  { prop: 'id', name: 'ID', readonly: true, pin: 'colPinStart', size: 130 },
  { prop: 'quantity', name: 'Quantity', sortable: true, size: 130 },
  { prop: 'notes', name: 'Notes', size: 130 },
];
grid.columns = columns.map((column) => ({
  ...column,
  cellProperties: ({ model }) => ({
    'data-testid': String(model.id) + ':' + column.prop,
  }),
}));
grid.source = [
  { id: 'B-10', quantity: 22, notes: 'alpha' },
  { id: 'C-20', quantity: 33, notes: 'beta' },
  { id: 'A-30', quantity: 11, notes: 'gamma' },
];
const patches: { id: string; changes: Record<string, unknown> }[] = [];
attachEditing(grid, (patch) => {
  patches.push(structuredClone(patch));
  document.querySelector('#result')!.textContent = JSON.stringify(patches);
});
document.querySelector('#export')!.remove();
document.querySelector('main')!.append(grid);
