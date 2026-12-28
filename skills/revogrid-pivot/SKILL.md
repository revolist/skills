---
name: revogrid-pivot
description: Interactive analytical pivot tables, grouped dimensions, measures, calculated values, subtotals, OLAP remote stores and drill-through. Use for @revolist/pivot or multidimensional aggregation; use revogrid-reporting for statement-defined financial rows.
---

# RevoGrid Pivot

Use the installed public declarations and package entry (including peers and styles) as the API authority; consult [product documentation](https://pro.rv-grid.com/llms-skill.txt) or version-filtered MCP examples. Respect the requested edition and existing plugins. Use `revogrid-pro` when available for shared edition and integration checks.

- Choose native Pivot when the user needs axes, dimensions, measures or interactive aggregation. Distinguish the mounted plugin from the headless engine/controller and from a fixed financial statement.
- Model source facts at their real grain. Declare referenced dimensions and measures in field metadata; labels can appear even when numeric values are missing. Check aggregation, null/zero, precision and total semantics, especially ratios and distinct counts.
- Separate source filters from aggregate filters. For remote Pivot, preserve authorized scope, analytical intent and stable axis IDs; an incomplete page is not a complete report. Validate cache invalidation, stale responses, retry and bounded export against server results.
- Persist report configuration separately from facts and runtime callbacks. Drill-through should retrieve the actual contributing records, not reconstructed display cells.

**Verification:** Build a region/product report with positive, negative and zero facts. Assert numeric leaves, subtotals and grand total against raw input. Change a filter and measure, reopen saved state, inspect source records and export both semantic values and numeric formats.
