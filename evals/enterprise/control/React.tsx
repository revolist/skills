import { useEffect, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import { HistoryPlugin } from '@revolist/revogrid-pro';

const columns = [{ prop: 'id', readonly: true }, { prop: 'amount' }];
const plugins = [HistoryPlugin];
export default function Ledger() {
  const grid = useRef<HTMLRevoGridElement>(null);
  const [rows] = useState(() =>
    Array.from({ length: 120 }, (_, i) => ({
      id: 'TX-' + (i + 1),
      amount: i + 1,
    })),
  );
  useEffect(() => {
    const el = grid.current!;
    const guard = (
      event: CustomEvent<HTMLRevoGridElementEventMap['beforegrideditresolve']>,
    ) => {
      for (const patch of Object.values(event.detail.data)) {
        if (!('amount' in patch)) continue;
        const v = patch.amount;
        if (!String(v ?? '').trim() || !Number.isFinite(+v) || +v < 0)
          event.preventDefault();
      }
    };
    el.addEventListener('beforegrideditresolve', guard);
    return () => el.removeEventListener('beforegrideditresolve', guard);
  }, []);
  return (
    <RevoGrid
      ref={grid}
      style={{ height: 360 }}
      source={rows}
      columns={columns}
      plugins={plugins}
    />
  );
}
