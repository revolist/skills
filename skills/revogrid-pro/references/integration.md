# Integration checks

## Discover the installed contract

Start from the consuming workspace and its actual import, including aliases and subpaths. Read the installed package manifest and resolve the public entry through the host's compiler settings. Follow the declaration barrels to the implementation signature, configuration type and any peer adapter. Read the field comments and examples in those files. Search by the user's intent even when a property is absent from these notes. Never treat a sample as an allowlist or import an internal file just because it declares a type.

With a trusted project that has TypeScript installed, run the [inspector](../scripts/inspect-api.mjs) from this skill's directory. It reads declarations using TypeScript's ESM bundler resolution without loading product runtime code.

```sh
node scripts/inspect-api.mjs "$APP" "$PUBLIC_IMPORT"
node scripts/inspect-api.mjs "$APP" "$PUBLIC_IMPORT" "$EXPORTED_TYPE_OR_FUNCTION"
node scripts/inspect-api.mjs "$APP" "$PUBLIC_IMPORT" "$EXPORTED_TYPE.$FIELD"
```

Use the printed source locations to read the declarations. Inspect each relevant union branch and the type behind partial options. Compare output across installed builds before porting code. For path mappings, module augmentation, conditional exports, inferred generics or unresolved types, check the actual host project with its compiler and resolution trace. Missing output alone cannot establish lack of support. If packages are unavailable, label assumptions and request the relevant declarations without credentials.

## Registration

Find the owner of the existing `plugins` array. Add the exported constructor once and keep required dependencies in the documented order. Preserve existing settings and styles. Bind object options through the framework, avoiding serialized HTML strings. Avoid recreating plugin constructors or configuration every render.

For an imperative call, wait until the grid is initialized, get the typed instance with `await grid.getPlugin(ImportedPluginClass)`; check for `undefined`. Only inspect the entire `await grid.getPlugins()` list when diagnosing registration, or when the installed Core predates `getPlugin`. If missing, inspect registration, duplicate Core resolutions, initialization order and conditional mounting.

## Worked cases

- **Pivot** — distinguish a headless transformation from grid registration. Inspect the complete configuration behind partial parameters. Check how the engine discovers source fields. Explicitly describe every referenced dimension and measure in its field metadata when supported, even if optional. A valid axis and aggregator can produce labeled rows with blank measures. Verify numeric leaf values, zero, subtotals and the grand total against raw input.
- **Excel** — match the requested operation to the installed sheet or workbook API and browser or server entry. Compare callback overloads on both sides. Prefer passing a compatible reader directly. A forwarding lambda can change generic inference and widen cell types. If adaptation is necessary, typecheck the return value without casts. Exercise sheet selection, whitespace, zero, false and each configured resource limit separately.
- **Scheduler** — check resource identity, date basis, time zone and conflict scope in the projection types. Distinguish event IDs from resource IDs. Test adjoining intervals, concurrent events across resources and repeated overlaps within a resource.
- **Server-side grouping** — inspect `ServerSideGroupingPlugin` from `@revolist/revogrid-pro` and `serverSideGrouping`. Type `groupBy` and `loadRows` using the installed contract. Return group keys and counts at group levels, records at leaves and the route total when known. Apply filters and sorting before slicing direct children by `start` and `limit`. Forward cancellation when the callback exposes a signal. Verify root and expanded requests, then change the sort during loading. Remove the plugin or grid during a pending load and resolve that request late. Confirm teardown aborts the request and its result is ignored.
- **Gantt** — choose rendering or scheduling exports based on the task. Inspect graph inputs and the success and failure result types. Verify isolated tasks, dangling endpoints and which IDs represent a cycle. For a calendar exception verify the resulting task finish and successor dates. Shading alone cannot verify scheduling.
- **Editors** — keep the reusable control separate from the adapter handling commit, Escape, focus and disposal. Test an accepted edit, a rejected edit and cancellation after scrolling.

These are starting points. Resolve the specific release's types and public exports before writing code.

## Isolate a plugin regression

Use a synthetic fixture on the same licensed or trial build. Capture a failing action and a control action. Compare Core alone where meaningful, the smallest supported plugin set and the full configuration. Preserve required dependencies, order and styles. For a trial-only build failure record the bundler, phase, resolved entry and optional imports. Keep private packages and keys out of public reproductions.

Measure first usable data separately from interaction latency. For Pivot compare the same totals before and after each change. For Gantt scroll across a dependency, verify both endpoints after settling and cancel a drag. For remote grouping replay an out-of-order response after changing the filter. Repeatedly remount and verify one callback per operation. If the licensed environment is unavailable, identify precisely which checks remain open.
