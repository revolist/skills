# Migration review

| Inspect | Evidence to collect |
| --- | --- |
| Dependency graph | Before and after versions of wrapper, nested Core, direct Core and plugins |
| Public exports | Removed types, package moves, registration paths, stylesheet changes |
| Events | Actual callback casing, payload shape, cancellation and range editing |
| State | Saved filters, column IDs, sort order, hidden and pinned columns |
| Runtime | Mount, scroll, edit, paste, cancel and remount without duplicate listeners |

## Example — crossing Core 4.28.0

The [migration guide](https://rv-grid.com/guide/migration) documents a visible draft condition in an empty filter panel. Determine whether the application relies on the old empty panel. A draft by itself should leave the data unchanged. If retaining the old behavior is required, merge `defaultFilter: false` into the existing filter options. Preserve custom operators. Avoid enabling filtering on a grid where it was disabled.

Open the panel, assert row count and filter state, enter a value, then clear it. Check persisted filters after reload.

## Rollback

Keep dependency and source changes reviewable together. Identify the previous manifest and lockfile revision and use the project's frozen install for a rollback. Preserve unrelated work and existing user state. When changing stored preferences, test reading the previous format before writing a new one.
