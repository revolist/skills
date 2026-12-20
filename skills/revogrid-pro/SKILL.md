---
name: revogrid-pro
description: Determine whether a RevoGrid feature requires Pro and integrate or troubleshoot paid plugins, including server-side grouping, Pivot, Gantt, Scheduler and Kanban. Use when choosing an edition or extending an existing plugin configuration.
---

# RevoGrid Pro integration

1. Inspect the consuming package's manifest, installed declarations, lockfile, grid wrapper and existing plugin list. If the revogrid skill is available, use its project inspector. Record resolved Core, wrapper and product versions separately. Package presence does not establish entitlement.
2. With [MCP](https://pro.rv-grid.com/guides/ai-mcp/), call `resolve_feature_matrix` with the requested feature and framework. Check `requiresPro`, product, public entry point and supported versions. For Essential, verify the specific export in the curated entry. Preserve the user's edition constraint.
3. For Core-only requests, explain what requires a license. Example — built-in interactive Pivot requires Pro. For a fixed summary, aggregate rows in application code and bind ordinary columns to a Core grid. Disclose that this omits interactive pivot controls. Do not silently add paid dependencies.
4. Use `inspect_revogrid_api` and `find_examples` for the installed package and framework. For multiple plugins use `plan_revogrid_implementation` to check dependencies and order. Confirm each class, configuration key, required stylesheet and peer against the installed package. If MCP is unavailable, use [the Pro index](https://pro.rv-grid.com/llms-skill.txt) or local package declarations. Avoid assuming newest docs apply to older releases.
5. Apply [the integration checks](references/integration.md). Keep registry credentials and license keys in the application's established private configuration. Never include them in prompts, diagnostics or code samples.
6. Send only structured public imports, versions and configuration key names to `validate_revogrid_usage` when available. Run typechecks and exercise both the new behavior and an existing plugin in the host application. Report any missing dependency or license preventing execution.
