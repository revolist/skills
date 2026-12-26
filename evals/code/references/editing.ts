function parse(value: unknown): number | undefined {
  if (typeof value !== 'number' && typeof value !== 'string') return;
  if (typeof value === 'string' && !value.trim()) return;
  const number = Number(value);
  return Number.isFinite(number) && number >= 0 ? number : undefined;
}

type Patch = { id: string; changes: Record<string, unknown> };
export function attachEditing(
  grid: HTMLRevoGridElement,
  save: (patch: Patch) => void,
): void {
  grid.addEventListener('beforeedit', (event) => {
    if (event.detail.prop !== 'quantity') return;
    const value = parse(event.detail.val);
    if (value === undefined) event.preventDefault();
    else event.detail.val = value;
  });
  grid.addEventListener('beforerangeedit', (event) => {
    for (const patch of Object.values(event.detail.data)) {
      if (!Object.hasOwn(patch, 'quantity')) continue;
      const value = parse(patch.quantity);
      if (value === undefined) {
        event.preventDefault();
        return;
      }
      patch.quantity = value;
    }
  });
  grid.addEventListener('afteredit', (event) => {
    const detail = event.detail;
    if ('prop' in detail) {
      if (typeof detail.model.id !== 'string')
        throw new Error('Missing order ID');
      save({ id: detail.model.id, changes: { [detail.prop]: detail.val } });
    } else {
      for (const [index, changes] of Object.entries(detail.data)) {
        const row = detail.models[Number(index)];
        if (typeof row?.id !== 'string') throw new Error('Missing order ID');
        save({ id: row.id, changes: { ...changes } });
      }
    }
  });
}
