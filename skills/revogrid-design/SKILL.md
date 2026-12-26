---
name: revogrid-design
description: Design, review or polish a RevoGrid screen, demo or report. Use for visual hierarchy, dense tables, Revo UI toolbars, themes, responsive layouts, keyboard focus and motion in Core or Pro interfaces.
---

# RevoGrid interface design

Start with the task a person needs to complete. For example, a planner must find a late order, change its date and confirm that the change stuck. Use that sequence to decide what stays visible.

Inspect the actual screen, neighboring views, installed wrapper, theme and component library. Identify which elements belong to the app, grid and plugins. Confirm customization points in the installed types or versioned docs. Preserve the project's styling stack, edition and saved layouts. For a review, report findings without editing. For implementation, keep changes local to the requested surface.

## Set the hierarchy

- Put the working data and the next useful action in the first viewport. Group controls by scope. Keep dataset filters near the grid and label bulk actions with the selected count. Clarify whether “all” covers visible rows or every matching record.
- Use alignment, spacing and text weight to group related items. Let one layer own each boundary. If the grid already draws a frame, remove a redundant enclosing border. Keep separators that help track a row across many columns.
- Reuse the host's buttons, fields, segments and icons. When using `@revolist/ui`, verify the framework adapter and public tokens. Check whether styles are already loaded. Inspect where popups mount so the active theme reaches them. Avoid adding a CSS framework for a visual change.
- In a demo, start with realistic data and one working interaction that reveals the feature. Remove decorative metrics, repeated introductions and controls with no effect. Keep a way to restore the initial example.

## Keep data readable

- Align labels consistently and comparable amounts to the right. Use tabular figures where supported. Put shared units and periods in headers. Format for the user's locale at display time and keep underlying values usable for sorting, editing and export.
- Distinguish zero, missing data and errors. Pair status colors with text or a meaningful symbol. Check focus, hover, selection and validation together in each supported theme. Keep the active cell identifiable inside a selected range.
- Choose density using representative records, including long translations, large negatives and real editors. Check the configured row height against the tallest control. Change geometry through supported sizing options so scroll offsets, pinned sections and hit targets agree.
- At narrow widths preserve row identity and the fields needed for the task. Move infrequent actions into keyboard-accessible overflow. Keep horizontal scrolling inside the grid. Check that pinned columns leave room for a usable scrolling column and that the page can still scroll vertically.

## Protect interaction and performance

- Give icon buttons accessible names and visible focus. Keep frequent actions reachable without hover. Follow the grid's keyboard model and avoid adding a tab stop to every cell. Opening an editor or menu should move focus deliberately. Escape should dismiss the active layer and return focus to its logical trigger.
- Derive cell appearance from the current record and column. Keep persistent state keyed by stable IDs outside recycled nodes. Avoid per-cell observers, layout reads in render loops and selectors tied to private grid markup.
- Keep typing, keyboard navigation, selection and scrolling immediate. Never animate recycled rows on entry. If a panel transition clarifies where it came from, keep it brief, interruptible and compatible with reduced motion. Do not animate geometry that the virtual viewport measures.

## Verify the result

Compare the same data and viewport before and after. Exercise the relevant [workflow checks](checks.md). For an audit, rank findings by blocked tasks, likely mistakes and visual polish. Give the location, observed impact, smallest useful change and a way to verify each finding. For implementation, report the interactions, widths and themes actually tested. Separate observations from untested risks when browser access is missing.
