import { defineCustomElements } from '@revolist/revogrid/loader';
import { exportOrders } from './candidate';

await defineCustomElements();
await customElements.whenDefined('revo-grid');
const grid = document.createElement('revo-grid');
grid.style.height = '320px';
grid.exporting = true;
grid.columns = [
  { prop: 'id', name: 'Order ID', readonly: true, sortable: true },
  { prop: 'notes', name: 'Notes', size: 250 },
  { prop: 'quantity', name: 'Quantity' },
];
grid.source = [
  { id: 'B-10', notes: 'line 1\nline 2', quantity: 22 },
  { id: 'C-20', notes: 'He said "yes"', quantity: 0 },
  { id: 'A-30', notes: 'comma, inside', quantity: 11 },
];
document.querySelector('main')!.append(grid);
const result = document.querySelector<HTMLOutputElement>('#result')!;
const cancel = document.createElement('input');
cancel.type = 'checkbox';
cancel.setAttribute('aria-label', 'Cancel export');
document.body.append(cancel);
let events = 0;
grid.addEventListener('beforeexport', (event) => {
  result.dataset.exportEvents = String(++events);
  if (cancel.checked) event.preventDefault();
});
document.querySelector('#export')!.addEventListener('click', async () => {
  result.textContent = '';
  delete result.dataset.returnType;
  const text: string | null = await exportOrders(grid);
  if (text !== null && typeof text !== 'string')
    throw new Error('Export must return a string or null');
  result.textContent = text ?? '';
  result.dataset.returnType = text === null ? 'null' : 'string';
});
