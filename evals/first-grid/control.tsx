import { useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import type { ColumnRegular } from '@revolist/revogrid';
const columns: ColumnRegular[] = [
  { prop: 'id', readonly: true },
  {
    prop: 'stock',
    cellProperties: ({ model }) => ({ 'data-testid': model.id + ':stock' }),
  },
];
function bad(x: unknown) {
  if (typeof x !== 'number' && typeof x !== 'string') return true;
  return !String(x).trim() || !Number.isInteger(Number(x)) || Number(x) < 0;
}
export function Inventory() {
  const [source] = useState(() =>
    Array.from({ length: 500 }, (_, i) => ({
      id: 'SKU-' + (i + 1),
      stock: i + 1,
    })),
  );
  const [n, set] = useState(0);
  return (
    <>
      <output aria-label="Commits">{n}</output>
      <RevoGrid
        style={{ height: 260, minHeight: 0 }}
        source={source}
        columns={columns}
        range
        onBeforeedit={(e) => {
          if (bad(e.detail.val)) e.preventDefault();
        }}
        onBeforerangeedit={(e) => {
          if (Object.values(e.detail.data).some((r) => bad(r.stock)))
            e.preventDefault();
        }}
        onAfteredit={() => set((n) => n + 1)}
      />
    </>
  );
}
