# Write RevoGrid templates with TSX

Choose `cellTemplate` for cell display and `columnTemplate` for a header. A native RevoGrid template returns a grid VNode. For a React, Vue or Svelte component, use the installed wrapper's template adapter. Use the wrapper's editor adapter for an interactive edit lifecycle.

## Configure the JSX transform

Compile native grid templates in a TSX module or project that uses the classic transform with `jsxFactory: "h"`. In TypeScript, `jsx: "react"` selects this transform even when the factory is RevoGrid's `h`. Import `h` from `@revolist/revogrid`, or bind the factory supplied to the template callback. Keep your framework's transform configured for the rest of the app. In a module using an automatic framework JSX transform, use the callback's `createElement` directly or isolate that module in a build configured for RevoGrid JSX.

```tsx
import { h, type CellTemplate } from '@revolist/revogrid';

export const statusCell: CellTemplate = (_createElement, { value }) => (
  <span class="task-status">{String(value ?? '')}</span>
);
```

Bind it as `{ prop: 'status', name: 'Status', cellTemplate: statusCell }`. The [runnable demo](../assets/plugin-demo/README.md) includes the [TSX module](../assets/plugin-demo/status-cell.tsx) and [compiler settings](../assets/plugin-demo/tsconfig.json).

## Keep rendering reusable

- Read the current `value`, `model` and prop from the callback. Render row values as text. Use stable keys for dynamic children, scoped to the list being rendered.
- Keep network requests, subscriptions, state updates and expensive calculations outside render callbacks. Render an accessible button for a cell action, and handle state changes in the action or owning plugin.
- Use column or header properties for changes shared across the column. Use the existing editor hooks when focus, validation, save or Escape are part of the task.
- Build the TSX module and verify text and actions after source replacement, sorting and scrolling. Keep event handlers independent of recycled nodes or a visible row index.
