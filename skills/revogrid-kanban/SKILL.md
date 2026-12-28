---
name: revogrid-kanban
description: Card boards, stages, swimlanes, WIP limits, card moves, remote loading and persistence. Use for @revolist/kanban, including pipeline and workflow boards.
---

# RevoGrid Kanban

Use the installed public declarations and package entry (including peers and styles) as the API authority; consult [product documentation](https://pro.rv-grid.com/llms-skill.txt) or version-filtered MCP examples. Respect the requested edition and existing plugins. Use `revogrid-pro` when available for shared edition and integration checks.

- Model stable card/stage/swimlane IDs and display projection separately. Reuse the actual board plugin, toolbar, editors and supported move APIs; do not infer a durable move from successful drag animation.
- Define stage transition and WIP rules, including moves between swimlanes, keyboard/context-menu operations and rejection. Preserve the established business rules and ownership of writes.
- For paginated remote boards, distinguish loaded-card counts from authoritative scoped totals. Only claim managed persistence and server counts when installed public contracts support them. Confirm backend authorization, version checks, idempotent retry, stale reads and conflict reconciliation.
- Test saved filters and mode/view changes against active scope. Keep card identity stable; ignore obsolete asynchronous responses after filters, scope or board change.

**Verification:** Move a card between stages in a paginated board, reject a WIP violation, retry a failed write and refresh. Check persisted stage, unrelated cards and correct scoped totals; simulate two clients when the backend owns concurrent writes.
