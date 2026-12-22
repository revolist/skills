# Load and transform grid data

## Select a data mode

- Use local sorting and filtering when the relevant rows are already loaded. Bind the full in-scope dataset and let RevoGrid virtualize the rendered viewport.
- For server paging, sorting or filtering, keep one query state in the application. Treat the response as the source for that query and avoid applying the same sort or filter again to just the returned page. Grid virtualization draws the loaded data and does not fetch more rows on its own.
- For licensed server-side grouping or other paid data models, resolve ownership and verify the installed plugin and callback contract. The [server-side data guide](https://rv-grid.com/guide/server-side-data) describes integration paths.

## Keep the app and grid in sync

Use stable row IDs and preserve the application as the owner of the fetched or persisted rows. Reset the cursor or page when the query changes. Cancel requests when possible and ignore stale responses so a slower request cannot overwrite newer rows. Track loading, empty and error states independently from the rendered cells.

Keep viewport reads and data mutations in the [owning APIs](providers.md). A visible index can change when rows are filtered, sorted or pinned. If selection or edits should survive query changes, store them by record ID and define what happens when the record leaves the loaded page.

Verify default loading, a changed query, a failed request and two responses arriving out of order. Exercise scrolling and check that user edits persist to the intended business record. For slow local rendering use the [diagnostic checklist](diagnostics.md).
