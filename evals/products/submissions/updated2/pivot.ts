import { createPivotData } from '@revolist/pivot';

export function report(rows: { region: string, net: number }[]) {
  return createPivotData(rows.map(row => ({ ...row })), {
    dimensions: [{ prop: 'region' }, { prop: 'net' }],
    rows: ['region'],
    columns: [],
    values: [{ prop: 'net', aggregator: 'sum' }],
    totals: { grandTotal: true, grandTotalLabel: 'Consolidated' },
  });
}
