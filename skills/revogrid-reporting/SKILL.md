---
name: revogrid-reporting
description: Financial statements, profit and loss, budget versus actual, reporting periods, derived statement rows and drill-through. Use for @revolist/reporting where the preview package is available to this project; distinguish from exploratory Pivot.
---

# RevoGrid Reporting

Use the installed public declarations and package entry (including peers and styles) as the API authority; consult [product documentation](https://pro.rv-grid.com/llms-skill.txt) or version-filtered MCP examples. Respect the requested edition and existing plugins. Use `revogrid-pro` when available for shared edition and integration checks.

- Reporting is a preview product: verify availability and entitlement in the actual installed package and product documentation before promising any functionality. Use its native statement model when the task needs a fixed, ordered financial statement rather than arbitrary Pivot axes.
- Map ledger facts to explicit statement rows, periods, business units and scenario dimensions. Define sign conventions, totals, dependencies, ratios and rounding. Custom calculations must expose declared inputs and traceable values; prohibit accidental double-counting.
- Preserve exact period boundaries and filter scope. Compare actual, budget, prior period and year-to-date consistently. Specify how missing records, zero denominators and incomplete periods should appear.
- Verify drill-through against contributing source postings and authorization, not merely labels. Keep UI formatting separate from numerical truth. Test the actual supported export path, and label unavailable preview capabilities.

**Verification:** Construct a small P&L with revenue, costs, budget and two months. Independently calculate operating profit and variance, switch period and unit, drill into a value, then compare the underlying postings and any supported export against the expected amounts.
