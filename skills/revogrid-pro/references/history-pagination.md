# Editing history and remote pages

These contracts were exercised with Core and wrappers 4.35.0 and Pro Trial 4.13.4 installed under the paid import name. Verify the installed declarations when versions differ. Import the plugins from the configured public entry and load its styles once in the browser host.

## Undoable edits

Register `HistoryPlugin` once. It brings EventManager into the write path. In this combination a wrapper's Core `beforeedit` handler can see an already canceled event even though the proposed value still reaches the store. Validate synchronously at the cancelable **beforegrideditresolve** event on the native grid. Read all row patches in `detail.data`. A single invalid proposed field should cancel the whole batch. Avoid separate writes and secondary history stacks.

```ts
function guard(grid: HTMLRevoGridElement, invalid: (x: unknown) => boolean) {
  function check(event: CustomEvent<HTMLRevoGridElementEventMap['beforegrideditresolve']>) {
    if (event.target !== grid) return
    for (const patch of Object.values(event.detail.data)) {
      if ('price' in patch && invalid(patch.price)) {
        event.preventDefault()
        return
      }
    }
  }
  grid.addEventListener('beforegrideditresolve', check)
  return () => grid.removeEventListener('beforegrideditresolve', check)
}
```

Adapt the field and business rule. Check whitespace before numeric conversion. In React attach the guard in an effect using a native grid ref and return its disposer. The Vue 3 wrapper is asynchronous. A parent onMounted query can run before the grid exists. Attach on the wrapper's `@aftergridinit` event using the native target and clean up when the instance changes or unmounts. An arbitrary JSX event prop or component event may never reach the native plugin event. Keep plugin and source arrays stable. Verify rejected values in the actual record, then commit a valid edit and check Ctrl+Z and Ctrl+Y without refocusing.

For example, with the guard above and a domain-specific `invalidPrice` predicate, use `<VGrid @aftergridinit="attach" ... />` with this setup logic.

```ts
let dispose: (() => void) | undefined
function attach(event: Event) {
  dispose?.()
  dispose = guard(event.target as HTMLRevoGridElement, invalidPrice)
}
onBeforeUnmount(() => dispose?.())
```

## Remote pagination

Register `PaginationPlugin` with a stable configuration. In 4.13.4 the direct element property is `grid.pagination`. When a framework wrapper lacks that input, pass the supported compatibility binding `additionalData={{ pagination: config }}` as an object. This path was exercised with Angular, Svelte and React. Do not bind a serialized attribute. Avoid concurrent row owners such as a second paging plugin or a local source updated on each render.

```ts
import type { PaginationConfig } from '@revolist/revogrid-pro'

function remotePage(
  pageSize: number, count: number,
  fetchSlice: (start: number, size: number, signal?: AbortSignal) =>
    Promise<{ records: { id: string }[], count: number }>,
): PaginationConfig {
  return {
    itemsPerPage: pageSize, initialPage: 0, total: count,
    async loadData(skip, take, _sort, _single, _multi, _quick, _time, _ast, _exec, context) {
      const result = await fetchSlice(skip, take, context?.signal)
      return { data: result.records, total: result.count }
    },
  }
}
```

The loader receives positional offsets. Pass skip unchanged. The optional tenth argument holds the cancellation signal. Map the server response to data and total. If sorting or filters are enabled, translate the corresponding arguments before slicing on the server. Test a page transition and a partial last page through the built-in panel. Check rendered IDs, source, requested offsets and page size.

- Angular standalone components import the named `RevoGrid` and bind `[plugins]` and `[additionalData]` on `revo-grid`.
- Svelte 5 imports the named `RevoGrid`. Pass `{plugins}` and `{additionalData}` as props inside a sized parent.
- Next.js App Router can prerender a heading and mount the grid via `next/dynamic` with `ssr: false` inside a client component. Keep wrapper and runtime Pro imports inside the dynamically loaded module. Pass serializable inputs across the server boundary and construct loaders on the client.
