# Test grid interactions

Exercise the grid through the same wrapper, events and data flow the feature uses. Render enough rows to verify behavior outside the first viewport.

## Find a cell by its data

Give the test a durable row ID and column prop. Use accessible roles and names when they are unique. For ambiguous values, attach a deterministic test marker through `cellProperties` derived from the current row model and column prop.

Resolve the virtual row index from `await grid.getVisibleSource('rgRow')` after sorting and filtering. Scroll with `scrollToRow` and, for a main-viewport column, `scrollToColumnProp`. Wait for the cell via a locator before interacting. Pinned rows and columns have separate sections. A row outside the filtered view needs a different test setup.

## Assert behavior at both levels

- Commit a keyboard edit and assert the resulting cell text and record value. Cancel with Escape and check that neither changed. Include a rejected value and verify the accepted-edit handler stays idle.
- Test a paste with one valid and one invalid value. Verify all affected records remain unchanged and then send an accepted paste to exercise the same range path. A synthetic `ClipboardEvent` on a focused cell exercises the grid paste handler. Use native clipboard checks for requirements involving clipboard permissions or OS-level copy and paste.
- Unmount and remount the host. Check that the grid initializes again and one action yields one commit. If the feature owns subscriptions, also verify that removed instances stop receiving events.
- Use condition-based waits for async rendering and state. Re-locate cells after scrolling, sorting or replacing rows. Assert the record ID and resulting state instead of the number of rendered rows or an incidental CSS class.

The [runnable Playwright project](../assets/usage-demo/README.md) tests a record below the initial viewport, sorts and filters before editing, and checks that keyboard and clipboard interactions update the intended records. See [the spec](../assets/usage-demo/tests/usage.spec.ts) and [edit event contracts](editing.md).


For a plugin that writes in different grid sections or attaches to grid events, exercise a pinned corner and two nested grids. Assert both the target and the neighboring grid or section. For provider-derived state, exercise the programmatic mutation APIs. For async features, let a canceled operation resolve after teardown at least once. The [plugin checks](../assets/usage-demo/tests/plugin-checks.spec.ts) show these cases.

## Turn a reproduction into a regression test

Start the host with the project's test server lifecycle. Wait for the expected cell and enabled action. An open port or an idle network does not establish grid readiness. For exploration inspect the live accessibility tree and refresh element references after a view change. For repeatable coverage use the project's locators and assertions.

- Combine operations that can change identity. Filter, sort, reveal an offscreen record, edit, scroll away and back, then verify both that record and an unaffected neighbor. Trigger an unrelated parent render and verify the edit survives.
- After Escape send the next navigation key without clicking. Assert the resulting active record or editor and unchanged data. Do not mask focus loss by refocusing in the helper.
- For failures capture a trace, console errors and the smallest synthetic fixture. Confirm the test fails for the original reason, then passes with the fix. Rerun the affected suite without retries and report the command, browser and failures or skips. Keep traces with private data local.
