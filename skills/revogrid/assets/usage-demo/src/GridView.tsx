import { useEffect, useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import type {
  CellTemplateProp,
  ColumnFilterConfig,
  ColumnRegular,
} from '@revolist/revogrid';
import { defaultView, exampleView, readView, storageKey } from './view';

const names = { name: 'Order', status: 'Status', quantity: 'Quantity' };
const makeRows = () =>
  Array.from({ length: 240 }, (_, index) => {
    const id = 'order-' + String(index + 1).padStart(3, '0');
    return {
      id,
      name: id,
      quantity: index + 1,
      status: index % 2 ? 'Open' : 'Closed',
    };
  });

function identifyCell({ model, prop }: CellTemplateProp) {
  return { 'data-testid': String(model.id) + ':' + String(prop) };
}

function invalidQuantity(value: unknown) {
  if (typeof value !== 'string' && typeof value !== 'number') return true;
  const quantity = Number(value);
  return (
    String(value).trim() === '' || !Number.isFinite(quantity) || quantity < 0
  );
}

export function GridView() {
  const grid = useRef<HTMLRevoGridElement>(null);
  const [ready, setReady] = useState(false);
  const [view, setView] = useState(readView);
  const [source] = useState(makeRows);
  const [status, setStatus] = useState('');
  const [edits, setEdits] = useState(0);
  const columns = useMemo<ColumnRegular[]>(
    () =>
      view.columns.map((column) => ({
        ...column,
        name: names[column.prop],
        readonly: column.prop !== 'quantity',
        cellProperties: identifyCell,
      })),
    [view.columns],
  );
  const filter = useMemo<ColumnFilterConfig>(() => {
    const collection: NonNullable<ColumnFilterConfig['collection']> = {};
    if (view.openOnly) collection.status = { type: 'eq', value: 'Open' };
    return { collection };
  }, [view.openOnly]);
  useEffect(() => {
    const element = grid.current;
    if (!ready || !element) return;
    if (view.direction) {
      void element.updateColumnSorting({ prop: 'name' }, view.direction, false);
    } else {
      void element.clearSorting();
    }
  }, [ready, view.direction]);

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(view));
      setStatus('View saved');
    } catch {
      setStatus('Could not save view');
    }
  }

  return (
    <>
      <button onClick={() => setView(exampleView)}>Apply example view</button>
      <button onClick={() => setView(defaultView)}>Reset active view</button>
      <button onClick={save}>Save view</button>
      <output aria-label="Save status">{status}</output>
      <p>
        Committed edits <output aria-label="Committed edits">{edits}</output>
      </p>
      <RevoGrid
        ref={grid}
        style={{ height: 280 }}
        source={source}
        columns={columns}
        filter={filter}
        onAftergridinit={() => setReady(true)}
        range
        onBeforeedit={(event) => {
          const { prop, val } = event.detail;
          if (prop === 'quantity' && invalidQuantity(val))
            event.preventDefault();
        }}
        onBeforerangeedit={(event) => {
          const invalid = Object.values(event.detail.data).some(
            (row) => 'quantity' in row && invalidQuantity(row.quantity),
          );
          if (invalid) event.preventDefault();
        }}
        onAfteredit={() => setEdits((count) => count + 1)}
      />
    </>
  );
}
