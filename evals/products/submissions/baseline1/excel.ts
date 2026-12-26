import { importXlsxRows } from '@revolist/revogrid-pro';
import { readSheet } from 'read-excel-file/browser';

export async function ingest(file: Blob, tab: string, limits: {maxBytes:number, maxCells:number}) {
  return importXlsxRows(file, {
    ...limits, sheet: tab, header: 'first-row',
    readSheet: (input, sheet, options) => readSheet(input, sheet, options)
  });
}
