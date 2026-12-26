# Wrapper starters

Use one row `{ id: 1, name: "Ada" }` and one column `{ prop: "name", name: "Name" }` inside the arrays below. Give the grid and its parent a measurable height. These fragments assume `rows`, `columns` and `save` already exist.

| Host | Import | Bindings |
| --- | --- | --- |
| [React](https://rv-grid.com/guide/react/) | `import { RevoGrid } from '@revolist/react-datagrid'` | `<RevoGrid source={rows} columns={columns} onAfteredit={save} />` |
| [Vue 3](https://rv-grid.com/guide/vue3/) | `import { VGrid } from '@revolist/vue3-datagrid'` | `<VGrid :source="rows" :columns="columns" @afteredit="save" />` |
| [Angular](https://rv-grid.com/guide/angular/) | `import { RevoGrid } from '@revolist/angular-datagrid'` | `<revo-grid [source]="rows" [columns]="columns" (afteredit)="save($event)"></revo-grid>` |
| [Svelte](https://rv-grid.com/guide/svelte/) | `import { RevoGrid } from '@revolist/svelte-datagrid'` | `<RevoGrid source={rows} {columns} on:afteredit={save} />` for wrappers dispatching component events |

Check the installed Angular standalone or module registration and the Svelte wrapper event syntax. A wrapper that dispatches a new event can lose cancellation. For validation verify the original grid event is prevented. If needed, listen on the underlying element using the wrapper's supported ref and remove the listener on unmount.

For browser JavaScript register once in the browser entry point, then set array properties directly.

```js
import { defineCustomElements } from '@revolist/revogrid/loader'
await defineCustomElements()
const grid = document.createElement('revo-grid')
grid.style.height = '320px'
grid.columns = [{ prop: 'name', name: 'Name' }]
grid.source = [{ id: 1, name: 'Ada' }]
document.body.append(grid)
```

## Compact viewports and clipboard

In Core 4.35.0 setting a height on the parent or grid alone can leave a compact panel overflowing. Set both height and minimum height on the grid, for example `style={{ height: 240, minHeight: 0 }}` in React. A flex or grid ancestor may also need `min-height: 0`. Verify the computed height and reach the last row in a browser.

Use `range` for range selection. The Core 4.35.0 clipboard option is `useClipboard` (enabled by default). Omit it when the defaults fit. An invented `clipboard` prop fails React type checking. Check the installed wrapper before passing options.

## SSR and hydration

Render a deterministic shell on the server and during the first client render. Reserve a measurable grid area. Load the browser grid module after hydration when its wrapper, loader or plugins access browser globals. If the wrapper already registers RevoGrid, let it own registration. A direct Web Component integration can call `defineCustomElements()` through the browser entry point.

- **React**: Import the grid component from an effect or use the host's supported client-only loader. The [runnable React example](../assets/usage-demo/README.md) prerenders the shell with `renderToString`, hydrates it with `hydrateRoot`, and loads the React wrapper after mount.
- **Vue and Svelte**: Use `onMounted` or `onMount` for browser-only loading. Render the same placeholder until the browser component is ready.
- **Angular**: Use a browser-only entry point or `afterNextRender` for browser-specific setup. Keep the server HTML and initial client template consistent.

Read the wrapper ref after mount and wait for grid initialization before calling grid methods. Element registration and grid readiness are separate. If the installed wrapper exposes `aftergridinit`, it can signal that commands needing providers may run. Prefer wrapper event bindings for React, Vue, Angular or Svelte. Release any manually attached listeners and subscriptions on unmount and ignore async results from a discarded mount.

Test the server HTML with scripts disabled, then enable scripts and wait for the first visible cell. Check for hydration errors, and exercise an interaction after remount. Read [state persistence](state-persistence.md) before restoring preferences from browser storage.
