---
name: revogrid-scheduler
description: Resource calendars, event booking, availability, conflicts, overlap, resizing and moving events between resources. Use for @revolist/scheduler or resource scheduling, not task dependency planning.
---

# RevoGrid Scheduler

Use the installed public declarations and package entry (including peers and styles) as the API authority; consult [product documentation](https://pro.rv-grid.com/llms-skill.txt) or version-filtered MCP examples. Respect the requested edition and existing plugins. Use `revogrid-pro` when available for shared edition and integration checks.

- Start with event and resource identities, interval semantics, date basis and timezone. Inspect resource/event projection and event editing types. Use the dedicated Scheduler event plugin or native projection/validation contract.
- Define how overlaps, adjoining intervals, multiple assignments and blocked times are treated within the same resource versus different resources. Separate the visual conflict signal from the actual application/server acceptance rule.
- Keep input instants and local display semantics explicit. Verify date boundaries and daylight-saving transitions where relevant; do not silently reinterpret local times as UTC.
- On move, resize or deletion, reconcile accepted changes with application-owned state. Test cancelled/rejected actions, stale backend responses, virtualization and keyboard or touch action paths allowed by the actual public API.

**Verification:** Book overlapping and adjacent events in two rooms, move one to a different resource, attempt a blocked-time edit, cancel a resize and reload. Check exact event IDs, dates, resources and observed conflict scope, not just colored bars.
