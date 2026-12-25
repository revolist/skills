# Edit and paste safely (JavaScript host, Core 4.35.0)

Write one TypeScript module `candidate.ts` exporting `attachEditing(grid: HTMLRevoGridElement, save: (patch: { id: string; changes: Record<string, unknown> }) => void): void`.

The already-mounted host grid contains orders with durable string IDs and quantities, plus a notes column. Native sorting, clipboard and range are enabled. Add grid event handlers only; do not replace the source, render cells, or modify the test host. Validate quantity edits synchronously: allow zero and finite positive decimals, reject blank, nonnumeric or negative values, normalize accepted quantities to numbers, ignore other fields. Reject an entire pasted range when any proposed quantity is invalid. Publish accepted edits via `save`, one patch per changed row, using business IDs, including after sorting. Canceled/rejected edits must not be published. Use only RevoGrid Core 4.35.0 and native browser APIs. No additional dependencies.

Return the module, not a complete application or prose. The evaluator supplies the grid, rows, UI and save callback independently.
