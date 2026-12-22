# Persist a grid view

Keep a versioned view record in the application. Persist the preferences the product supports and derive the grid configuration from that record. Store business rows and user edits through the application's normal data flow.

## Use durable identifiers

| Preference | Persist and restore |
| --- | --- |
| Columns | Save ordered column props, widths and pin positions. Merge them into current definitions so renderers, editors and defaults come from current code. |
| Sorting | Save column props and directions in priority order. Use the installed version’s sort configuration. The demo applies its single-column sort with `updateColumnSorting` after grid initialization. |
| Filtering | Save the condition data and column props. Restore the enabled filter with `collection` or `multiFilterItems` as appropriate. Rebuild custom operators and functions from code. |
| Focus, selection or scroll | Save business row IDs and column props when the selection should survive a different dataset or sort. After the grid has applied its view, resolve the IDs in their current row sections and skip missing records. |

Migrate renamed props in every stored section that uses them. Drop deleted fields and append newly introduced columns with sensible defaults. Validate saved data before using it. In a workspace application, scope the storage key to the user, workspace and grid. Version the data format separately from the RevoGrid package version.

## Save and restore in the right order

For app-owned controls, save the application state. If users also change preferences with built-in grid gestures, synchronize those into the view through the installed sorting, filtering, column movement and resize events. Confirm which event represents a committed change and what its payload contains. Use a debounced or explicit save on frequent actions.

Restore layout and filter props before the grid mounts when possible. If a preference requires an imperative method, apply it after grid initialization. Restore selection or scroll after the current data and transforms are ready. Keep the application from overwriting the restored settings on its next render. In an SSR app, read browser storage when the client grid mounts.

The [runnable example](../assets/usage-demo/README.md) saves an app-owned layout, sort and filter. Its [view decoder](../assets/usage-demo/src/view.ts) migrates a renamed prop and falls back for malformed JSON. The browser test reloads the page and asserts both current column definitions and visible row IDs. The example uses explicit Save and keeps cell edits in memory.
