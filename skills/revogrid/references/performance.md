# Measure the slow path

Write down the affected action and a correctness check. For example, scroll a filtered list to the same order, edit it and verify its ID and total. Record the resolved wrapper and Core versions, dataset shape, active plugins, browser, viewport and build flags. Use synthetic data with comparable row widths and group depth.

## Choose a measurement

| Symptom | Compare | Isolate first |
| --- | --- | --- |
| Slow first grid | Navigation to the first visible **expected cell**, transferred JS and long tasks | Data wait, module load, registration, first render |
| Scroll stalls | Same scroll path, frame times and longest main-thread tasks | Plain columns versus one custom renderer, sizing or plugin at a time |
| Input lag | Keystroke to visible result and host render count | Parent state writes, repeated sorting or rebuilding arrays |
| Growing browser memory | Retained objects after equal mount, scroll and unmount cycles | Detached nodes, global listeners, timers, subscriptions and pending requests |
| Build or dev server runs out of memory | Peak process-tree memory and elapsed time per phase | Dependency resolution, transform, source maps, type checking and SSR |

Warm up once for steady-state measurements. Run several matched trials, record the median and spread, and keep cold starts separate. Report the actual values and units alongside the change. A larger heap before collection alone does not establish a leak.

## Apply one change at a time

- Trigger an unrelated parent update. Compare the grid instance, source, columns and plugin options by identity. In React, initialize mutable rows per instance and memoize derived columns against their real inputs. In other hosts use their stable state or computed bindings. Verify a meaningful input change still updates the grid. Avoid sharing mutable rows between grids or SSR requests.
- Keep the viewport bounded. Inspect computed height, minimum height and parent flex constraints. In a compact layout a theme minimum can override an explicit height. Verify the last row, pinned sections and editor placement after any sizing change.
- Reuse expensive formatters per locale. Derive recycled cell output from the current model. Avoid layout reads, network calls and listener registration per render. Check [TSX rendering](tsx.md) before replacing templates.
- For optional exports or charts, inspect the production chunks and network log. If supported, load the feature through a literal dynamic import at the command boundary. Keep required plugin initialization in order. Verify the first and second invocation, failure recovery and absence from the initial download. Use public exports only.

## Vite and Next.js

Reproduce the exact failing command in a clean fixture with the same lockfile, Node version and package edition. Record whether failure occurs on cold startup, first route request, hot update or production build. Check wrapper-resolved Core copies. Add only the failing plugin or optional provider to a working Core route.

For Next.js keep browser-only code behind the host's client boundary and check the server import graph too. A client component alone can still be prerendered. Follow [hydration guidance](frameworks.md). Compare Turbopack with another supported bundler only to isolate the cause. For Vite, separate dependency optimization from production bundling. Inspect broad dynamic paths and umbrella imports before changing config.

Keep heap limits fixed for the final comparison. If a larger heap only postpones failure, report that observation. Recheck the failing command and the actual interaction with the original constraints.
