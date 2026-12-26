# Enterprise benchmark · 26 December 2026

The existing skills helped every submission compile. Both agents answered every API question correctly and still failed every new browser scenario. The main gaps were event timing under Pro History and the contract for remote page loading.

## First submissions

| Resources | API answers | Built | React | Vue | Angular | Svelte | Next.js | Browser passes |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| No skills | 52/60 | 7/10 | 0/2 | 0/2 | 0/2 | 0/2 | 0/2 | 0/10 |
| [Existing skills](https://github.com/revolist/skills/tree/964389e4d9e5d3d8943720149e2cec6951665ea1) | 60/60 | 10/10 | 0/2 | 0/2 | 0/2 | 0/2 | 0/2 | 0/10 |
| First revision | 60/60 | 10/10 | 2/2 | 0/2 | 2/2 | 2/2 | 2/2 | 8/10 |
| Final revision | 60/60 | 10/10 | 2/2 | 2/2 | 2/2 | 2/2 | 2/2 | 10/10 |

Each row covers two fresh Codex sessions. Each session produced five framework components and one shared paging adapter before answering the existing 30 recall questions as a batch. All five coding prompts were new to this benchmark. The revised runs repeated those prompts with new agents. No candidate received compiler or browser feedback before scoring. Failed type checks count as failed submissions and skip the browser stage.

## Failure analysis

- Baseline agents scored 25 and 27. Both missed the Pivot and Gantt package names and the server grouping callback. One also missed Vue and Angular imports. Both tried a default Svelte import in code, and one tried a missing Angular module. The existing skill resolved all three type failures.
- In the first four sessions, both ledgers per session relied on Core validation. With History active the source could still change. In controls, the React amount became -3 and the Vue amount became 0 despite cancellation. The first revision documented the native cancelable EventManager event and the row patches to validate.
- The initial queue implementations guessed fetchData, loadPage or loadRows. None loaded the first record. The revised guide shows the positional loadData contract, the cancellation context at argument ten, mapping the server result and using wrapper-compatible options. All three hosts share this API, so one mistake can cost three passes.
- Both first-revision Vue implementations queried the component from the parent mount hook. The 4.35.0 wrapper resolves asynchronously. The final revision attaches validation on aftergridinit and disposes the previous listener. This fixed both Vue submissions.

## Scope

All five authored controls passed separately. The [runner](README.md) used Node 24.24.0, Core and wrappers 4.35.0, Pro Trial 4.13.4, TypeScript 5.9.3 and Chromium 143.0.7499.0. Vite 8.4.4 was used for the four Vite hosts after earlier Vite 7 setup builds were interrupted. Next.js 16.5.3 used Webpack. The first three conditions used a scratch installation, the final pair used the committed fixture configuration.

The eight agents used the default model settings in fresh contexts with separate output directories and instructions limiting their sources. The sessions shared a machine. Model sampling details and token counts were unavailable. Results apply to these tasks and versions. They do not measure an overall success rate, real backend cancellation, other Pro plugins, a licensed distribution or Turbopack. New workflows are needed to measure transfer beyond this retest.
