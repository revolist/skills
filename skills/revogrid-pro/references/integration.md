# Integration checks

## Registration

Find the owner of the existing `plugins` array. Add the exported constructor once and keep required dependencies in the documented order. Preserve existing settings and styles. Bind object options through the framework, avoiding serialized HTML strings. Avoid recreating plugin constructors or configuration every render.

For an imperative call, wait until the grid is initialized, get the typed instance with `await grid.getPlugin(ImportedPluginClass)`; check for `undefined`. Only inspect the entire `await grid.getPlugins()` list when diagnosing registration, or when the installed Core predates `getPlugin`. If missing, inspect registration, duplicate Core resolutions, initialization order and conditional mounting.

## Worked cases

- **Pivot** — Use the dedicated `@revolist/pivot` package for `PivotPlugin`. For an existing installation of the retired `@revolist/revogrid-enterprise` umbrella, confirm its exports against that installed release. Verify the supported row, column and measure fields against the user's data. Compare a known subtotal and grand total against raw input after a filter.
- **Server-side grouping** — inspect `ServerSideGroupingPlugin` from `@revolist/revogrid-pro` and `serverSideGrouping`. Type `groupBy` and `loadRows` using the installed contract. Return group keys and counts at group levels, records at leaves and the route total when known. Apply filters and sorting before slicing direct children by `start` and `limit`. Forward cancellation when the callback exposes a signal. Verify root and expanded requests, then change the sort during loading. Remove the plugin or grid during a pending load and resolve that request late. Confirm teardown aborts the request and its result is ignored.
- **Gantt** — check `GanttPlugin` from `@revolist/gantt`, required styles, task IDs, calendars, links and scheduling settings. For a calendar exception verify the resulting task finish and successor dates. Shading alone cannot verify scheduling.
- **Editors** — keep the reusable control separate from the adapter handling commit, Escape, focus and disposal. Test an accepted edit, a rejected edit and cancellation after scrolling.

These are starting points. Resolve the specific release's types and public exports before writing code.
