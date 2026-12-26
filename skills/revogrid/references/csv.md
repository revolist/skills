# CSV from the current Core view

Core 4.35.0 includes CSV export. Enable `exporting` on the grid at initialization. When extending an already mounted grid check that the host has enabled it. Resolve the plugin by its public class from the same Core installation as the grid.

```ts
import { ExportFilePlugin } from '@revolist/revogrid'

export async function readCsv(grid: HTMLRevoGridElement) {
  const exporter = await grid.getPlugin(ExportFilePlugin)
  if (!exporter) throw new Error('Enable exporting on the grid first')
  return exporter.exportString({ columnDelimiter: ',', rowDelimiter: '\n', bom: false })
}
```

Use `exportString` for text, `exportBlob` for a blob and `exportFile` only for a download. The text method already returns `null` if the host cancels `beforeexport`. Preserve that result. Avoid adding a second listener or manually firing the event. Use the installed `ExportFormat` options directly. Casting a guessed plugin interface can hide invalid method and option names from TypeScript.

Wait for the requested sort and filter to settle. Check exported order against visible data, including records beyond the viewport. Verify commas, quotes, multiline text and zero. Exercise cancellation and confirm that the grid state stays intact. For remote paging, establish which rows are actually loaded before promising a full dataset export.
