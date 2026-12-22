# Migration review

| Inspect | Evidence to collect |
| --- | --- |
| Dependency graph | Before and after versions of wrapper, nested Core, direct Core and plugins |
| Public exports | Removed types, package moves, registration paths, stylesheet changes |
| Events | Actual callback casing, payload shape, cancellation and range editing |
| State | Saved filters, column IDs, sort order, hidden and pinned columns |
| Runtime | Mount, scroll, edit, paste, cancel and remount without duplicate listeners |

## Example — filter panel behavior

If a guide suggests a new filter option, inspect `ColumnFilterConfig` and its implementation in the target release first. For example, the `defaultFilter` option described in the [migration guide](https://rv-grid.com/guide/migration) is absent from [Core 4.28.0's release source](https://github.com/revolist/revogrid/blob/v4.28.0/src/plugins/filter/filter.types.ts). Keep the existing filter configuration for that release.

When the application's filter behavior is in scope, compare row count and filter state before and after opening the panel. Apply a value, clear it and reload to verify persisted filters.

## Pro product packaging

For migrations from the legacy Enterprise umbrella, resolve product imports and stylesheets separately. Pivot uses `@revolist/pivot` and Gantt uses `@revolist/gantt`. Shared grid plugins use `@revolist/revogrid-pro`. Check the target releases before replacing imports from `@revolist/revogrid-enterprise`.

## Rollback

Keep dependency and source changes reviewable together. Identify the previous manifest and lockfile revision and use the project's frozen install for a rollback. Preserve unrelated work and existing user state. When changing stored preferences, test reading the previous format before writing a new one.
