# Diagnostics

1. Blank grid — check browser errors, client registration, nonzero container size, arrays bound as properties and a column prop present on the first row. Test one plain column before a custom template.
2. Stale values — trace the edit event to the store and back to the bound source. Check whether a parent render restores stale rows. Use the supported update mechanism for the installed version. Avoid forcing a full refresh on every edit.
3. Wrong record — compare a stable row ID before and after sorting, filtering, pinning and scrolling. Virtualized cells are reused. Keep state outside rendered nodes.
4. Slow grid — compare the same dataset, viewport and build before and after the change. Measure initial render and sustained scrolling separately. Check repeated array recreation, expensive templates, automatic sizing and per-cell listeners. Keep virtualization enabled.
5. Lost focus — test Tab, Escape and Enter through the actual editor. Verify cleanup on unmount and one callback per edit after remount.

## Find the first incorrect state

1. Reproduce the reported sequence on the affected versions. Capture expected and observed values for a synthetic record ID and column prop. Save the failing assertion before changing implementation.
2. Follow one operation from input through the original grid event, wrapper callback, plugin, store and next render in the order actually observed. Record cancellation, callback count and value at each boundary. Snapshot primitive values immediately because live row references may mutate later.
3. Compare a working case with the failing one. Keep the same data and remove one variable at a time, such as a custom editor, parent write or plugin. If the event is already wrong on a bare element, investigate Core. If it changes across the wrapper, inspect event forwarding. If it reverts on render, check the owning store.
4. Predict what a single change should fix. Run the failing assertion and a neighboring success or cancellation path. If the prediction fails, revisit the trace before adding more changes. Remove temporary logging.

For intermittent focus loss, capture focus transitions and the next keyboard action immediately after Escape. Check again after the host's pending render. A click between Escape and the next key can hide the bug. Avoid arbitrary sleeps or forcing focus on every update.

Use [interaction tests](interaction-testing.md) to preserve the reproduction and [performance measurements](performance.md) for suspected slowdowns.
