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

## Persist edits and capture previous values

Narrow `afteredit` detail with `'models' in detail`. Both variants can contain `data`, so checking for that key can misclassify a single edit and drop it. For ranges, `data` holds the changed values. Pair each row patch with `models[Number(index)]` to resolve its business ID and handle missing models explicitly. In the single branch use `model`, `prop` and `val`.

Validation and persistence have different scopes. If only a quantity is numeric, leave a notes edit untouched during validation. Still publish the notes change when the host saves each edited row. For mixed-column paste validate the complete batch first, normalize only the validated values in the proposed patches, then persist all accepted fields once per row. Do not return early from the commit handler just because the validated field is absent. Test an unvalidated text field alone as well as a mixed paste.

The models are live references. Core 4.35.0 updates them before emitting `afteredit`. For undo or audit, copy the previous values synchronously in `beforeedit` or `beforerangeedit`, indexed by business ID and column prop. Publish the change only after confirmation through `afteredit`. Discard drafts for canceled or superseded edits.

Event row coordinates are local to the row section in `detail.type`. Resolve the record independently of its position after sorting, filtering or pinning. The [nested paste check](../assets/usage-demo/tests/plugin-checks.spec.ts) asserts both the before-event snapshot and the live values after commit.

Use `cellTemplate` for display. An editor owns draft state, save, cancel and keyboard focus. Use the wrapper adapter for framework components. Keep expensive calculations and subscriptions outside cell rendering.

Check a valid zero, an invalid negative, Escape and a mixed paste. Sort first and verify which record changed. On remote save failure reconcile the affected record with application state.
