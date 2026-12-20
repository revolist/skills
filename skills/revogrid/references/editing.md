# Editing and rendering

Check the installed `HTMLRevoGridElementEventMap`. In Core v4 the event detail for `beforeedit` carries a proposed `val`, the column `prop` and row `model`. The model may still have the original value. Cancel synchronously on the actual event. A paste or fill may use `beforerangeedit`, so validate the whole patch before accepting it.

```ts
function invalid(value: unknown) {
  return (typeof value !== 'number' && typeof value !== 'string') ||
    String(value).trim() === '' || !Number.isFinite(Number(value)) || Number(value) < 0
}

function validate(event: CustomEvent<HTMLRevoGridElementEventMap['beforeedit']>) {
  const { prop, val } = event.detail
  if (prop === 'quantity' && invalid(val)) event.preventDefault()
}

function validateRange(event: CustomEvent<HTMLRevoGridElementEventMap['beforerangeedit']>) {
  const patches = Object.values(event.detail.data)
  if (patches.some(row => 'quantity' in row && invalid(row.quantity))) event.preventDefault()
}
```

For persistence narrow `afteredit` detail with `'models' in detail`. In the range branch pair each entry in `data` with `models[Number(index)]`. Handle unavailable models explicitly. In the single branch use `model`, `prop` and `val`. Persist against a stable business ID. A visible index can change after sorting. Avoid sending the same edit from both before and after handlers.

Use `cellTemplate` for display. An editor owns draft state, save, cancel and keyboard focus. Use the wrapper adapter for framework components. Keep expensive calculations and subscriptions outside cell rendering.

Check a valid zero, an invalid negative, Escape and a mixed paste. Sort first and verify which record changed. On remote save failure reconcile the affected record with application state.
