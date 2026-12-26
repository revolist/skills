import { createPivotData } from '@revolist/pivot';

export function report(rows: { region: string, net: number }[]) {
  return createPivotData(rows.map(row => ({ ...row })), {
    rows: ['region'],
    columns: [],
    values: [{ prop: 'net', aggregator: 'sum' }],
    totals: { grandTotal: true, grandTotalLabel: 'Consolidated' },
  });
}
