---
name: revogrid-upgrade
description: Plan, implement or review RevoGrid version upgrades and breaking changes across Core, React, Vue, Angular, Svelte wrappers and paid packages. Use for dependency conflicts and migration between RevoGrid releases.
---

# Upgrade a RevoGrid application

## Establish the baseline

- Locate the consuming package and package manager. Use the revogrid project inspector if installed, otherwise inspect dependency declarations, lockfile and installed package metadata. Record resolved versions, including Core resolved from each wrapper. Separate ranges, installed versions and the target. For a request for latest, resolve the published stable release from the configured registry.
- Check peers and direct dependencies. A wrapper can pin Core. Keep each product on its own supported version line. Record existing failures before changing anything.
- Inventory actual usage across app code and shared adapters. Include custom editors, templates, events, grid methods, CSS selectors, plugins and persisted grid state.

## Map changes to the application

Use `get_migration_notes` with `fromVersion`, `toVersion` and `framework` for the relevant interval. Cross-check [migration guides](https://rv-grid.com/guide/migration), package changelogs and target declarations. Missing MCP results mean unknown coverage. Offline, compare available declarations and bundled changelogs and flag unavailable target evidence.

For each relevant change give the affected file and symbol, current behavior, target behavior, proposed edit and verification. Separate required changes from optional improvements. See [the upgrade checklist](references/checklist.md). If asked only for a plan, stop after presenting it.

## Apply and verify

Use the existing package manager and lockfile. Upgrade compatible dependencies together, preserving unrelated versions and application behavior. Resolve public replacement imports against the target package. Review lockfile churn and check the dependency tree again. Never bypass peer checks to claim success.

Use `validate_revogrid_usage` with public imports and resolved versions if available. Compare the same typecheck, build and focused interactions against the baseline. Report final versions, changed behavior, unresolved risks and rollback steps.
