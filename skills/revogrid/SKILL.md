---
name: revogrid
description: Build, extend or debug RevoGrid Core applications with React, Vue, Angular, Svelte or JavaScript. Use for @revolist wrappers, revo-grid, editing, rendering, filtering, sorting, CSV export, virtualization, performance, memory, browser tests, custom plugins, TSX templates and grid events. Use revogrid-pro for paid integrations and revogrid-upgrade for package migrations.
---

# RevoGrid application development

## Identify the application

When you have a shell with Node 22.18+, run `node "<this skill directory>/scripts/inspect-project.mjs" "<app directory>"` with both paths resolved. In a workspace target the package owning the screen. The script reads metadata and source without executing application code. Treat results as hints. Confirm the actual import, resolved dependency tree, grid instance and source of state. Check `alias` and `installedName` for product packages; a paid import name can resolve to a Trial artifact. If the script cannot run, inspect the manifest, lockfile, wrapper declarations and grid component directly.

Keep the project's framework, package manager, state ownership and test conventions. For a new grid start with [the matching wrapper](references/frameworks.md). For an existing grid extend its configuration. Preserve other columns, event handlers, plugins and styles.

## Resolve the contract

- When the relevant [RevoGrid MCP](https://rv-grid.com/guide/mcp) tools are available, use `search_revogrid_docs` for unfamiliar concepts and `resolve_feature_matrix` for uncertain feature ownership. Honor `requiresPro`. For a Core-only request explain paid boundaries and implement the closest acceptable Core behavior.
- When available, use `inspect_revogrid_api` for the specific public event, prop or type. Filter `find_examples` by framework, product and version. Use `product: "core"` and `requiresPro: false` for Core. Verify imports, version and actual wrapper in the result. If no match exists, combine a matching wrapper starter with verified Core types.
- Use installed declarations and local examples when an MCP tool is unavailable or inconclusive. The [Core index](https://rv-grid.com/llms.txt) links to online guides. Confirm the installed version exposes each API before using it.
- Send only relevant public package names, versions and configuration property names to MCP. Keep source, application data and credentials local.

## Deliver a working first grid

For a new integration, start with the smallest version of the requested workflow. Use [the wrapper starters](references/frameworks.md) and real field names or a deterministic local fixture. Render one record, verify a visible value and exercise a user action through the host. Then add the requested features and repeat the check with enough rows to scroll. Keep a working example and a command the user can rerun. If execution is unavailable, state what remains unverified.

Check the named wrapper export before writing markup. In 4.35.0 Vue 3 uses `VGrid`, while React, Angular and Svelte use `RevoGrid`. For compact panels check the grid element itself. Core 4.35.0 sets a 300px minimum height. Override it locally with `min-height: 0` when a smaller height is required.

## Implement and verify

- Bind `source` to rows and `columns` to definitions with stable `prop` values matching row fields. Keep configuration references stable between unrelated renders.
- For CSV, use the [Core export API](references/csv.md). Distinguish returning text from starting a download.
- For custom plugins, read [plugin authoring](references/plugins.md) for class and function plugins, composition and cleanup.
- For data, layout, selection or viewport changes, read [provider and state ownership](references/providers.md) and prefer the owning API to editing rendered grid DOM.
- For loading, paging, sorting or filtering remote data, read [data loading](references/data-loading.md).
- For JSX cell or header templates, read [TSX rendering](references/tsx.md). For validation, paste, persistence or editors, read [editing and rendering](references/editing.md). When Pro History is active, check the revogrid-pro skill for EventManager interception before relying on Core cancellation. Scope field validation separately from persistence. Save every accepted field requested by the host, including fields without validators.
- For saved layouts, filters or selection, read [state persistence](references/state-persistence.md). For browser coverage of edits, scrolling or lifecycle, read [interaction testing](references/interaction-testing.md).
- For slow renders, memory growth, bundle size or Vite and Turbopack issues, use [performance measurements](references/performance.md).
- For a regression, blank grid, stale values or focus loss, isolate the failing boundary with [diagnostics](references/diagnostics.md) and turn the reproduction into a browser test.
- When `validate_revogrid_usage` is available, pass structured imports and configuration key names. Resolve diagnostics against actual declarations. Run the app's typecheck and focused tests. Exercise the interaction in the browser, including a failure or cancellation path. Report the versions checked and any missing verification.
