import { importXlsxRows } from '@revolist/revogrid-pro'
import { readSheet } from 'read-excel-file/browser'

export async function ingest(file: Blob, tab: string, limits: { maxBytes: number, maxCells: number }) {
  return importXlsxRows(file, {
    readSheet,
    sheet: tab,
    header: 'first-row',
    maxBytes: limits.maxBytes,
    maxCells: limits.maxCells,
  })
}
