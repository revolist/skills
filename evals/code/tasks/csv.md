# Export a sorted orders view (Core 4.35.0 only)

Write one TypeScript module `candidate.ts` exporting `exportOrders(grid: HTMLRevoGridElement): Promise<string | null>`.

The application owns the already-mounted Core grid and its data, columns and sorting. The built-in export plugin is enabled. Return CSV in the visible column and row order, including the headers and all values in the current sorted view; support commas, line breaks, quotes and zero. Use the supported Core export plugin, without Pro or Trial, extra dependencies, DOM scraping, or downloading the file. Do not change grid state. Preserve the built-in cancellable `beforeexport` event and return `null` when the host cancels it. The caller handles download.

Return the module, not a complete application or prose. The evaluator supplies and sorts the grid independently.
