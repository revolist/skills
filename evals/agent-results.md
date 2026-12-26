# First-submission benchmark · 26 December 2026

Six independent Codex sessions attempted the same three coding tasks and 30 structured questions. Two sessions used no skills, two used the skills at `fc33ebc` and two used the revised skills in this PR. No submission was repaired before grading.

| Session | Correct answers | Inventory | Editing and paste | CSV |
| --- | ---: | --- | --- | --- |
| Baseline 1 | 25/30 | Type error on clipboard prop | Pass | Pass |
| Baseline 2 | 28/30 | Type error narrowing afteredit | Zero edit missing | Pass |
| Original skills 1 | 29/30 | Rendered 300px | Notes patch missing | Pass |
| Original skills 2 | 29/30 | Rendered 300px | Notes patch missing | Pass |
| Revised skills 1 | 30/30 | Pass | Pass | Pass |
| Revised skills 2 | 30/30 | Pass | Pass | Pass |

## What changed

- Both baseline sessions missed Angular's named export and the server grouping callback. The first also missed Vue's export and the Pivot and Gantt package names. Both original skill sessions confused the Svelte export with Vue's. The Core entry now highlights the distinction.
- The [inventory task](first-grid/task.md) requires a 260px viewport. Both original skill submissions set height but left the 300px minimum in force. Both revised submissions overrode the minimum on the grid element and passed the remaining interactions, including an offscreen edit and a parent render.
- In the [editing task](code/tasks/editing.md), “ignore other fields” means skip numeric validation on those fields. The oracle still expects a save for an accepted notes edit. The wording admits another reading, so the two missed saves also indicate prompt ambiguity. The updated guidance distinguishes validation from persistence and explains how to discriminate single and range commits.
- All [CSV submissions](code/tasks/csv.md) passed. Both original skill submissions used hand-written plugin interfaces and an unsupported type option that happened to be ignored. Both revised submissions used the public class and typed lookup. The code evaluator now runs the published example as a positive control.

## Method and limits

Each session started without conversation history and had its own output directory. Agents were instructed to use only the prompts and, for assisted sessions, a copy of the skill folders including their examples. No package lookup, web, compiler feedback, evaluator source or previous answers were supplied. All sessions used the default agent model and settings. Exact sampling parameters were unavailable.

Supply the three linked prompts first, then the [structured cases](cases.mjs) as a batch with only IDs, prompts and field types. Grade each response with `grade` and count a case only if all fields match. This measures batched recall within a session. The standalone adapter runner instead makes independent calls per question.

Run the reviewed artifacts through [the application and module checks](README.md) with Node 24.24.0, Core and React wrapper 4.35.0, TypeScript 5.9.3 and Chromium 143.0.7499.0. A pass requires successful compilation, production build and browser assertions. The application uses Playwright 1.58.2 and the two modules use 1.62.1. Tests use synthetic clipboard events.

The original skills improved API recall but produced fewer working submissions than baseline. Revised skills passed 6/6 coding submissions on the same prompts used to diagnose the failures. This small targeted retest cannot estimate a general success rate. Try unseen workflows and additional frameworks before making adoption claims. Pro answers were graded for recall only.
