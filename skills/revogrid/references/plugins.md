# Author a grid plugin

Use a plugin for behavior that follows the grid lifecycle and needs its events or providers. Keep calculations testable outside registration and keep business records in their owning application state. Read [provider and state ownership](providers.md) before writing listeners or updates.

## Choose a plugin style

- With `definePlugin`, define the plugin at module scope. Setup runs once per mounted grid that registers the definition. Destructure the context helpers as needed. Return an API object if a caller needs to invoke the plugin. Use `onDestroy` for resources registered outside the context, such as timers, global event listeners and remote subscriptions.
- With `BasePlugin`, take `HTMLRevoGridElement` and `PluginProviders` in the constructor and call `super(grid, providers)`. Register grid listeners with `this.addEventListener` and property watchers with `this.watch`. Release external resources in `destroy` and call `super.destroy()` to release grid listeners and watchers.
- Check the installed Core or wrapper declarations for both styles and lookup before using them. The [runnable demo](../assets/plugin-demo/README.md) pins a version that supports both.

## Register and compose

Assign a new `plugins` array while preserving existing entries. Retain the same class or function definition for registration and lookup. Avoid creating a definition in a render callback. Use unique names for named plugins. When a plugin needs another plugin, confirm registration and lookup after grid initialization and tolerate the dependency being removed.

Use `await grid.getPlugin(ClassDefinition)` for a class instance and `await grid.getPlugin(FunctionDefinition)` for the setup API. From an active plugin, use `providers.plugins.getByClass(ClassDefinition)` or `providers.plugins.getPlugin(FunctionDefinition)`. Keep commands on those APIs and keep grid events for notifications and cancellation.

## Scope nested-grid events

Keep handlers and state tied to the owning grid. For a public edit listener on the grid host, check the event origin before canceling or persisting. Apply the same ownership rule to focus, clipboard and document-level listeners. Use event paths when the event originates in an overlay or another DOM subtree. Test both a nested grid and its parent. The child should be able to commit independently, and a parent validator should still govern edits in the parent.

In Core 4.35.0, internal child edit notifications can bubble through a nested layout and cause a second public edit event emitted by the parent. A public target check alone cannot distinguish that re-emitted event. Prefer a version that isolates these interactions, or keep the nested editor outside the parent grid's DOM subtree. The [version-pinned fixture](../assets/usage-demo/src/plugin-checks/nested-boundary.ts) intercepts just the two internal edit notifications at the child boundary after its grid handles them. Recheck that compatibility bridge against the installed package on upgrade.

## Cancel async work across plugin lifetimes

Own request cancellation and result state on the plugin instance. Abort superseded work and abort pending work from `onDestroy` or `destroy`. After each await, confirm the request is current before publishing results or writing grid state. An adapter may still resolve after abort. For results tied to rows, also recheck the record ID before applying the result.

The [latest-load plugin](../assets/usage-demo/src/plugin-checks/latest-load.ts) handles both a superseded request and removal while a load is pending. Its test resolves the canceled promises deliberately and checks that old results cannot reach the remounted instance.

## Verify the lifecycle

The runnable demo includes [both implementations](../assets/plugin-demo/plugins.ts), a [browser entry point](../assets/plugin-demo/main.ts) and a TSX cell. Click different cells with both plugins active. Verify both counters change once per focus event and sorting still works. Remove one plugin and trigger focus and window resize again. Its retained API should show unchanged counts and the other plugin should remain active.

Verify both explicit plugin removal and grid destruction. For a remount test, mount a fresh grid element as a framework would. Check that the old instances remain idle, new instances start with fresh state, and focus still produces a single notification per live plugin. Exercise ordering and cancellation explicitly if the plugin changes an event another plugin also handles.
