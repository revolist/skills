import { createPivotData } from '@revolist/pivot'

export function report(rows: { region: string, net: number }[]) {
  return createPivotData(rows.map(row => ({ ...row })), {
    dimensions: [
      { prop: 'region', dataType: 'string' },
      { prop: 'net', dataType: 'number' },
    ],
    rows: ['region'],
    columns: [],
    values: [{ prop: 'net', aggregator: 'sum' }],
    totals: { grandTotal: true, grandTotalLabel: 'Consolidated', suppressGrandTotalWhenSingleLeaf: false },
  })
}
