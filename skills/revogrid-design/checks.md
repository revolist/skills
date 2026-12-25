# Workflow checks

Pick the cases the change can affect. Use the application's supported features and shortcuts. Keep the same fixture for both captures.

| Surface | Try | Pass condition |
| --- | --- | --- |
| Editable grid | Edit a middle row, cancel with Escape, then press an arrow key without clicking. Commit a second edit and scroll away and back. | Cancellation leaves the value intact, the arrow moves focus and only the committed record changes. |
| Virtualized status cells | Give one record an error, scroll several screens, sort and return to it by ID. | The marker follows the record. Rows reusing the cell have no stale color or message. |
| Toolbar and filters | Open a filter with the keyboard, dismiss it, then apply a filter with no matches. Clear it. | Focus returns to the trigger. The empty state explains how to recover and clearing restores the data. A failed request has its own recovery action. |
| Financial report | Compare a zero, a missing value and a large negative. Sort amounts and inspect a subtotal. | Magnitudes sort numerically. Signs, units and period labels remain visible. Favorable variance follows the metric's business rule, including for expenses. |
| Timeline | Scroll horizontally and vertically with a dependency crossing the viewport. Drag an editable item and cancel. | Labels, bars and connectors stay aligned with the same rows. Cancellation restores the original dates. |
| Demo | Start from a fresh load, perform the advertised action and reset. | The effect is visible in the grid and the initial state can be reproduced without reloading. |

For layout changes, try the host's narrowest supported container, a desktop width and 200% browser zoom. Check the last column, bottom row, popup edges and focus ring. Switch themes with a selection active, then reopen a menu. With reduced motion enabled, reverse a panel toggle before it finishes and confirm the final focus and open state agree.

For scrolling regressions, compare a production build on the same device with the same row count, column count and scroll path. Record a trace when possible. A static screenshot cannot establish keyboard behavior or scrolling performance.
