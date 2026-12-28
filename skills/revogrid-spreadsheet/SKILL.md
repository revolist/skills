---
name: revogrid-spreadsheet
description: Excel-like grid editing, formulas and references, cell formatting, clipboard, autofill, XLSX import/export and multi-sheet Workbook workflows. Use for RevoGrid Pro spreadsheet capabilities, not standalone Excel automation.
---

# RevoGrid Spreadsheet

Use the installed public declarations and package entry (including peers and styles) as the API authority; consult [product documentation](https://pro.rv-grid.com/llms-skill.txt) or version-filtered MCP examples. Respect the requested edition and existing plugins. Use `revogrid-pro` when available for shared edition and integration checks.

- Decide which contract the user needs: values-only import, single-sheet export, or full workbook import/edit/save. Select reader/writer providers independently. Discover installed browser/server entry and callback overloads; pass a compatible reader directly when possible rather than introducing a forwarding lambda that widens cell types.
- Use workbook state and worksheet identity, not visual row/column coordinates alone. Distinguish raw values, formulas, cached/calculated results and displayed formats. Verify cross-sheet references, sparse cells, merged cells, dates, false, zero and whitespace.
- Reuse the native editing, formula, formatting and history plugins and their supported interactions. Validate paste/autofill, selection, Undo/Redo and sheet switching together; keep accepted edits and their coordinate scope atomic.
- Treat imported XLSX as untrusted input. Apply supported byte/cell/merge limits before large allocations; avoid smuggling parsing dependencies into unrelated features. For export, reopen the resulting bytes with an independent reader and confirm values, formulas and formats.

**Verification:** Import a two-sheet workbook, edit a numeric input, verify dependent formula results, paste and undo while switching sheets, then export and reopen independently. Assert that the untouched sheet, zero/false, merged cells, and number formats survive.
