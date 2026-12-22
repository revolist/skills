import { definePlugin } from '@revolist/revogrid';

export const QuantitySummary = definePlugin(({ providers, onDestroy }) => {
  const rows = providers.data.stores.rgRow.store;
  const columns = providers.column.stores.rgCol.store;
  let summary: { label: string; total: number } | undefined;

  function invalidate() {
    summary = undefined;
  }

  onDestroy(rows.onChange('source', invalidate));
  onDestroy(rows.onChange('items', invalidate));
  onDestroy(columns.onChange('source', invalidate));

  return {
    read() {
      if (!summary) {
        const source = rows.get('source');
        const label = columns
          .get('source')
          .find(({ prop }) => prop === 'quantity')?.name;
        const total = rows
          .get('items')
          .reduce((sum, index) => sum + Number(source[index].quantity), 0);
        summary = { label: String(label ?? 'Quantity'), total };
      }
      return summary;
    },
  };
});
