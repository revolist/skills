---
name: revogrid-pro
description: Determine whether a RevoGrid feature requires Pro and integrate or troubleshoot paid plugins, including History, remote pagination, server-side grouping, Pivot, Gantt, Scheduler and Kanban. Use when choosing an edition or extending, testing or profiling a paid plugin configuration.
---

# RevoGrid Pro integration

For undo, redo or paged data, read [History and remote pagination](references/history-pagination.md) before choosing event handlers or loader signatures. With History, validate the native `beforegrideditresolve` patches. Pagination uses positional `loadData` arguments.

1. Inspect the consuming package's manifest, installed declarations, lockfile, grid wrapper and existing plugin list. If the revogrid skill and Node 22.18+ are available, its project inspector can help. Record resolved Core, wrapper and product versions separately. Inspect npm aliases and installed package identities before claiming a licensed or Trial build. Package presence does not establish entitlement.
2. When [MCP](https://pro.rv-grid.com/guides/ai-mcp/) exposes `resolve_feature_matrix`, check the requested feature, framework and version for `requiresPro`. Otherwise check the [Pro index](https://pro.rv-grid.com/llms-skill.txt) and package documentation for edition requirements. Verify the public entry point and supported versions against the relevant package. For Essential, verify the specific export in the curated entry. Preserve the user's edition constraint.
3. For Core-only requests, explain what requires a license. Example — built-in interactive Pivot requires Pro and is provided by `PivotPlugin` from `@revolist/pivot`. For a fixed summary, aggregate rows in application code and bind ordinary columns to a Core grid. Disclose that this omits interactive pivot controls. Do not silently add paid dependencies.
4. Use `inspect_revogrid_api` and `find_examples` when available. For multiple plugins, check dependencies and registration order in package examples or with `plan_revogrid_implementation` if available. Confirm each class, configuration key, required stylesheet and peer against the installed package. Avoid assuming newest docs apply to older releases.
5. Apply [the integration checks](references/integration.md). Keep registry credentials and license keys in the application's established private configuration. Never include them in prompts, diagnostics or code samples.
6. Send only structured public imports, versions and configuration key names to `validate_revogrid_usage` when available. Run typechecks and exercise both the new behavior and an existing plugin in the host application. Report any missing dependency or license preventing execution.
