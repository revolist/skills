---
name: revogrid-gantt
description: Project task timelines, dependencies, critical path, calendars, baselines, progress and task drag/resize. Use for @revolist/gantt or task-network scheduling, not resource booking.
---

# RevoGrid Gantt

Use the installed public declarations and package entry (including peers and styles) as the API authority; consult [product documentation](https://pro.rv-grid.com/llms-skill.txt) or version-filtered MCP examples. Respect the requested edition and existing plugins. Use `revogrid-pro` when available for shared edition and integration checks.

- Keep project task identity, parent hierarchy, start/finish, durations, calendar and predecessor/successor links distinct from their rendered grid projection. Choose the native visual plugin or headless scheduling/graph exports based on the task.
- Check graph inputs and success/failure result types. Validate isolated tasks, dangling endpoints, cycles and dependency IDs. Verify calendars and exception dates by their calculated outcomes, not visual shading.
- Model constraints and baselines separately from current dates. When moving a task, test its successors, hierarchy and authoritative save or rejection; preserve the original schedule on cancellation.
- Treat timeline rendering, dependency connectors and flags as projections. Check alignment while scrolling/zooming, pinned panes and both endpoints during drag. Avoid custom overlays unless the public extension point genuinely cannot serve the workflow.

**Verification:** Build a four-task project with a milestone, a linked successor and a nonworking day. Check new finish dates and successor dates after an edit, reject a cycle, drag across virtual rows, undo and independently verify original baseline values.
