import type { ColumnProp, ColumnRegular } from '@revolist/revogrid';

interface SavedColumn {
  prop: 'name' | 'status' | 'quantity';
  size: number;
  pin?: ColumnRegular['pin'];
}

export interface SavedView {
  version: 2;
  columns: SavedColumn[];
  direction?: 'asc' | 'desc';
  openOnly: boolean;
}

export const storageKey = 'revogrid-example:orders';
export const defaultView: SavedView = {
  version: 2,
  columns: [
    { prop: 'name', size: 150 },
    { prop: 'status', size: 110 },
    { prop: 'quantity', size: 120 },
  ],
  openOnly: false,
};

export const exampleView: SavedView = {
  version: 2,
  columns: [
    { prop: 'name', size: 215, pin: 'colPinStart' },
    { prop: 'quantity', size: 130 },
    { prop: 'status', size: 110 },
  ],
  direction: 'desc',
  openOnly: true,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function decodeView(value: unknown): SavedView | undefined {
  if (
    !isRecord(value) ||
    (value.version !== 1 && value.version !== 2) ||
    !Array.isArray(value.columns)
  ) {
    return;
  }

  const remaining = new Map<ColumnProp, SavedColumn>(
    defaultView.columns.map((column) => [column.prop, column]),
  );
  const columns: SavedColumn[] = [];
  for (const saved of value.columns) {
    if (!isRecord(saved) || typeof saved.prop !== 'string') continue;
    const prop =
      value.version === 1 && saved.prop === 'orderName' ? 'name' : saved.prop;
    const base = remaining.get(prop);
    if (!base) continue;
    remaining.delete(prop);

    const size = saved.size;
    columns.push({
      prop: base.prop,
      size:
        typeof size === 'number' && size >= 60 && size <= 500
          ? size
          : base.size,
      pin:
        saved.pin === 'colPinStart' || saved.pin === 'colPinEnd'
          ? saved.pin
          : undefined,
    });
  }

  return {
    version: 2,
    columns: [...columns, ...remaining.values()],
    direction:
      value.direction === 'asc' || value.direction === 'desc'
        ? value.direction
        : undefined,
    openOnly: value.openOnly === true,
  };
}

export function readView() {
  try {
    return (
      decodeView(JSON.parse(localStorage.getItem(storageKey) ?? 'null')) ??
      defaultView
    );
  } catch {
    return defaultView;
  }
}
