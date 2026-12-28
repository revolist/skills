# Product integration benchmark

Use the [tasks](tasks.md) to test whether an agent can turn installed declarations into working browser integrations. These are headless product operations. Rendering, export, drag behavior, DST transitions, performance and entitlement checks are outside the score.

## Replay saved submissions

Use Node 24 and a disposable, credential-free execution environment. Review all submitted code and imports first. This runner executes code without a sandbox. The [saved attempts](submissions) include deliberately retained failures for regression analysis. Do not copy them as examples.

From this directory, install the public Trial and a Chromium browser. Set CHROMIUM_PATH to use an existing executable instead of installing one.

```sh
(cd trial && npm ci --ignore-scripts --legacy-peer-deps --no-audit --no-fund)
(cd trial && npx playwright install chromium)
node discovery.mjs
node run.mjs trial
node run.mjs trial submissions/*
```

The discovery test changes a synthetic declaration under a public subpath. It checks alias resolution, re-exports, inheritance, overloads, union members and whether a replacement option appears without editing the inspector.

For a **licensed replay**, use an authorized installation with private registry access. Keep authentication in the install environment. Run the tests without credentials. Keep paid modules, generated bundles and local registry configuration private.

```sh
(cd licensed && npm install --ignore-scripts --legacy-peer-deps --no-audit --no-fund)
node run.mjs licensed
node run.mjs licensed submissions/*
```

Both modes use the same import names. The Trial manifest aliases them to Trial packages. The runner checks installed names and versions, and rejects Trial module paths in a licensed bundle. A missing install, failed control or bundle error invalidates the run. A failed submission returns a nonzero exit code, expected with this archive. Replay a single directory to isolate a build failure. Keep the licensed lockfile in the authorized environment when repeating runs.

## Run new agents

Use fresh sessions with identical model settings. Provide only the task text and access to installed manifests and declarations. In assisted sessions include the relevant skill directories at the chosen revision and allow their declaration reader. Withhold grading files, control code, prior answers, web access, compilation, tests and feedback. Preserve the first four modules and evidence. Ask the same session for an object keyed by ID from the prompts below, then score independently.

```sh
node recall.mjs --prompts
node recall.mjs /path/to/answers.json
node run.mjs trial /path/to/reviewed-submission
```

Require native operations and inspect the submitted imports manually. The runner checks strict application types with library checks skipped, builds the passing modules together with Vite and runs each submission in a fresh Chromium context. The fixtures cover native Pivot measures including negative and zero values, dependency order and cycle edges, resource conflict boundaries, and a real two-sheet XLSX with typed values and separate size limits. Inspect [the assertions](checks.mjs) when changing versions. Pinned fixture expectations belong here, outside the skills.

## Results on 2026-12-26

Six independent Codex sessions, two per condition. The original assisted sessions used main at 964389e. All agents could inspect the same Trial declarations. The updated sessions used the new guidance and inspector with Excel also listed in the description. The final patch leaves the description unchanged to avoid a conflict with PR #6.

| Trial 4.13.4 | API recall | Strict TS | Pivot | Gantt | Scheduler | Excel | Working |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Without skills | 59/60 | 7/8 | 1/2 | 2/2 | 2/2 | 1/2 | 6/8 |
| Original skills | 60/60 | 7/8 | 0/2 | 2/2 | 2/2 | 1/2 | 5/8 |
| Updated skills | 60/60 | 8/8 | 2/2 | 2/2 | 2/2 | 2/2 | 8/8 |

All four controls passed. Core 4.35.0, TypeScript 5.9.3, Playwright 1.58.2 and Chromium on Linux. The only recall miss was the Vue 3 setup symbol in baseline2. Recall uses the existing 30 questions, separate from the four new development tasks.

- baseline2, main1 and main2 omitted field metadata. Pivot returned the correct labels with blank measures. Adding source field definitions produced 13, −5 and 8 for the first fixture. TypeScript accepted both configurations.
- baseline1 and main1 forwarded the Excel reader through a lambda. Generic inference widened the cell type and produced TS2322. Direct assignment passed both typechecking and the browser checks.
- Every Gantt and Scheduler submission passed. These tasks did not distinguish the conditions.

**Licensed Pro 4.13.4 remains unverified.** The private registry rejected installation with HTTP 401. There is no paid score. Replay the archived modules unchanged in the licensed environment to test portability. A new generation experiment with paid declarations would answer a separate question.

This small repeat measures the specific repairs on the same prompts. It does not establish a general improvement on unseen tasks. Agents shared a filesystem with instructions limiting access. Per-agent token counts and reliable elapsed times were unavailable.

## Product skill routing benchmark

The [routing prompts](routing.mjs) test selection before any implementation. Give an independent agent the skill names and descriptions at the tested revision, plus the prompts (one fresh session per case); withhold the scorer, expected answers, prior submissions and other project data. Ask it to return the names of all skills needed for the requested behavior. Record only the selected names, not an explanation. Assemble one JSON object keyed by prompt ID, then score it:

```sh
node evals/products/routing.mjs --prompts
node evals/products/routing.mjs /path/to/answers.json
```

Shared skills are permitted but not required by the routing scorer. A wrong or extra product, missing product, invalid name or duplicate fails the case. Compare routing and first-attempt application success independently; routing alone is not evidence that the implementation works. Existing saved product attempts are historical and must not be relabeled as results of this split. The four product control modules still serve as executable behavior examples; Kanban and Reporting routing cases are not browser-integration benchmarks.
