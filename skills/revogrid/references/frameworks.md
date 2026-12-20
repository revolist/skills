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

For SSR, isolate browser-only registration in the framework's client lifecycle. Confirm the first cell renders Ada before adding business logic.
