# Choose the owner of grid state

Grid cells and headers can be recycled during virtualization. Drive visible changes through the application or grid state that owns them.

| Task | Start with |
| --- | --- |
| Load, replace or persist business rows | The application's data store and the grid's `source` binding. Use a stable business ID across edits and transforms. |
| Update a specific cell in grid-owned state | The installed grid's `setDataAt` API from application code or the data provider's `setCellData` from a plugin. Verify the argument coordinates and whether the operation emits the events the application needs. |
| Change column definitions | The host's `columns` binding, the public `updateColumns` method, or the column provider inside a plugin that owns the change. |
| Change focus, selection, sizing or scrolling | The corresponding grid method or selection, dimension or viewport provider already used by the feature. Resolve coordinates in the correct pinned or main section. |
| Render per-cell labels, styles or controls | The column's cell properties, renderer or editor. Keep the visual state derived from the row and column. |
| Measure or position external UI | The DOM for measurement, native focus or mounting an overlay. Keep underlying business and grid state in their respective owners. |

Read [editing and rendering](editing.md) before patching user edits. A provider mutation or programmatic update can bypass edit events. If the application owns the rows, route the update through that state so a later framework render cannot restore stale data.

Use the owning provider's focused operation for a plugin update. Reach for a full grid refresh only when the installed API has no narrower notification path. Resolve rendered row positions after sorting or filtering and account for pinned sections. A row index or a cell node is a temporary view coordinate, so persist using business IDs.

Verify an update with sorting or filtering active and after scrolling the grid out of and back into view. Check the underlying row identity and the final visible value. For nested grids or several mounted instances, verify that the update affects only the owning grid.

## Resolve a pinned cell before writing

Treat row position, column position and their sections as one address. Locate the business record in the relevant visible row section and the column prop in the relevant column section. Pass both section names with the virtual coordinates to `setDataAt`. Row 0 and column 0 can point to different cells in different sections. The [pinned-corner check](../assets/usage-demo/tests/plugin-checks.spec.ts) updates `rowPinStart` × `colPinStart` and verifies the other cells at overlapping coordinates.

## Invalidate derived data at the source

Identify which row and column stores supply the calculation. A direct `setDataAt` update followed by a provider notification can bypass `afteredit`. The public `updateColumns` path can bypass `aftercolumnsset`. If a cache depends on row values, visible membership or column parsing, subscribe to the relevant store changes and dispose those subscriptions on removal. Read the installed observable API before adding a watcher.

The [summary plugin](../assets/usage-demo/src/plugin-checks/provider-cache.ts) reads the visible row indexes from `items`, resolves them against `source`, and caches the result until row or column data changes. Its browser check verifies both programmatic updates without relying on edit or column-set events.
