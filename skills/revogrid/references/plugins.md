# Author a grid plugin

Use a plugin for behavior that follows the grid lifecycle and needs its events or providers. Keep calculations testable outside registration and keep business records in their owning application state. Read [provider and state ownership](providers.md) before writing listeners or updates.

## Choose a plugin style

- With `definePlugin`, define the plugin at module scope. Setup runs once per mounted grid that registers the definition. Destructure the context helpers as needed. Return an API object if a caller needs to invoke the plugin. Use `onDestroy` for resources registered outside the context, such as timers, global event listeners and remote subscriptions.
- With `BasePlugin`, take `HTMLRevoGridElement` and `PluginProviders` in the constructor and call `super(grid, providers)`. Register grid listeners with `this.addEventListener` and property watchers with `this.watch`. Release external resources in `destroy` and call `super.destroy()` to release grid listeners and watchers.
- Check the installed Core or wrapper declarations for both styles and lookup before using them. The [runnable demo](../assets/plugin-demo/README.md) pins a version that supports both.

## Register and compose

Assign a new `plugins` array while preserving existing entries. Retain the same class or function definition for registration and lookup. Avoid creating a definition in a render callback. Use unique names for named plugins. When a plugin needs another plugin, confirm registration and lookup after grid initialization and tolerate the dependency being removed.

Use `await grid.getPlugin(ClassDefinition)` for a class instance and `await grid.getPlugin(FunctionDefinition)` for the setup API. From an active plugin, use `providers.plugins.getByClass(ClassDefinition)` or `providers.plugins.getPlugin(FunctionDefinition)`. Keep commands on those APIs and keep grid events for notifications and cancellation.

## Verify the lifecycle

The runnable demo includes [both implementations](../assets/plugin-demo/plugins.ts), a [browser entry point](../assets/plugin-demo/main.ts) and a TSX cell. Click different cells with both plugins active. Verify both counters change once per focus event and sorting still works. Remove one plugin and trigger focus and window resize again. Its retained API should show unchanged counts and the other plugin should remain active.

Verify both explicit plugin removal and grid destruction. For a remount test, mount a fresh grid element as a framework would. Check that the old instances remain idle, new instances start with fresh state, and focus still produces a single notification per live plugin. Exercise ordering and cancellation explicitly if the plugin changes an event another plugin also handles.
