Build an inventory editor in React 19 and strict TypeScript using RevoGrid Core and its React wrapper, both 4.35.0. Return one Inventory.tsx file with a named Inventory component, no props, no external dependencies besides those packages and React. The host mounts it in a 720px wide panel.

Show 500 rows in ascending order with a 260px high grid. For row n from 1 through 500, use id SKU-n and initial numeric stock n. Use props id and stock. Keep id read-only. Add data-testid equal to the row id followed by ":stock" on each stock cell.

Accept nonnegative whole numbers, including zero. Reject a blank, fraction or negative without committing. Support vertical paste and reject the entire paste if any value is invalid. Show the number of accepted operations in an output with aria-label="Commits". Count each successful paste once. Edits must survive scrolling away and an unrelated parent render. Avoid replacing source or columns on unrelated renders. Keep virtualization enabled.
