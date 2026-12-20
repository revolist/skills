---
name: revogrid
description: Build, extend or debug RevoGrid Core applications with React, Vue, Angular, Svelte or JavaScript. Use for @revolist wrappers, revo-grid, editing, rendering, filtering, sorting, virtualization and grid events. For version changes use revogrid-upgrade.
---

# RevoGrid application development

## Identify the application

Run `node "<this skill directory>/scripts/inspect-project.mjs" "<app directory>"` locally, substituting both paths. In a workspace target the package owning the screen. The script reads metadata and source without executing application code. Treat results as hints. Confirm the actual import, resolved dependency tree, grid instance and source of state. If Node is unavailable, inspect the manifest, lockfile, wrapper declarations and grid component directly.

Keep the project's framework, package manager, state ownership and test conventions. For a new grid start with [the matching wrapper](references/frameworks.md). For an existing grid extend its configuration. Preserve other columns, event handlers, plugins and styles.

## Resolve the contract

- If RevoGrid MCP is connected, use `search_revogrid_docs` for unfamiliar concepts and `resolve_feature_matrix` for uncertain feature ownership. Honor `requiresPro`. For a Core-only request explain paid boundaries and implement the closest acceptable Core behavior.
- Use `inspect_revogrid_api` for the specific public event, prop or type. Ask `find_examples` for the framework, product, version and feature. Use `product: "core"` and `requiresPro: false` for Core. Verify imports, version and actual wrapper in the result. If no match exists, combine a matching wrapper starter with verified Core types.
- Offline, use installed declarations and examples. Online fallback is the [Core index](https://rv-grid.com/llms.txt). Follow only relevant links. The installed public API determines what compiles. Never assume a newer example works on older releases.
- Send only relevant public package names, versions and configuration property names to MCP. Keep source, application data and credentials local.

## Implement and verify

- Bind `source` to rows and `columns` to definitions with stable `prop` values matching row fields. Keep configuration references stable between unrelated renders.
- For validation, paste, persistence, editors or renderers, read [editing and rendering](references/editing.md).
- For a blank grid, scrolling, stale values or slow rendering, read [diagnostics](references/diagnostics.md).
- For custom plugins, inspect the installed plugin interfaces and examples. Prefer supported providers and grid events. Avoid extending the host element with ad hoc callbacks.
- With MCP, pass structured imports and configuration to `validate_revogrid_usage`. Resolve diagnostics against actual declarations. Run the app's typecheck and focused tests. Exercise the interaction in the browser, including a failure or cancellation path. Report the versions checked and any missing verification.
