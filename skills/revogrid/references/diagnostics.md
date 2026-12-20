# Diagnostics

1. Blank grid — check browser errors, client registration, nonzero container size, arrays bound as properties and a column prop present on the first row. Test one plain column before a custom template.
2. Stale values — trace the edit event to the store and back to the bound source. Check whether a parent render restores stale rows. Use the supported update mechanism for the installed version. Avoid forcing a full refresh on every edit.
3. Wrong record — compare a stable row ID before and after sorting, filtering, pinning and scrolling. Virtualized cells are reused. Keep state outside rendered nodes.
4. Slow grid — compare the same dataset, viewport and build before and after the change. Measure initial render and sustained scrolling separately. Check repeated array recreation, expensive templates, automatic sizing and per-cell listeners. Keep virtualization enabled.
5. Lost focus — test Tab, Escape and Enter through the actual editor. Verify cleanup on unmount and one callback per edit after remount.
