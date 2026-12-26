# Evaluating a skill change

## Local tests

`npm test` checks isolated project fixtures, resource links, grading failures and the TypeScript handlers extracted from the published editing reference. These tests run without an AI service.

## Pivot, Gantt, Scheduler and Excel

The [product benchmark](products/README.md) runs reviewed submissions against installed packages in Chromium. It includes a declaration discovery test and separate Trial and licensed installations.

## Behavioral task

Give the agent this prompt in an isolated application with RevoGrid Core.

> Export two plain JavaScript functions named validate and validateRange from candidate.mjs for RevoGrid beforeedit and beforerangeedit. Reject an entire edit if any proposed quantity is blank, null, nonnumeric or negative. Accept zero and positive decimals. Ignore other fields. Use synchronous event cancellation.

Review generated code before running it in an isolated environment. The command executes the candidate module.

```sh
node evals/check-editing.mjs path/to/candidate.mjs
```

This tests cancellation on actual CustomEvent objects. Check wrapper forwarding and focus separately in a browser.

## Structured benchmark

Use the same model, sampling parameters and clean application fixture across each run. Keep the answer key and repository outside the model workspace. Supply a trusted adapter executable that reads one JSON object from standard input, sends the prompt and requested response schema to your agent, and writes just its JSON answer to stdout.

```json
{"mode":"baseline","prompt":"Which wrapper should I use?","schema":{"entry":"string"}}
```

For example, the adapter could return `{"entry":"@revolist/react-datagrid"}`. Each invocation gets a fresh process. The adapter owns tool access and must start an independent conversation. The runner passes the requested mode and does not configure your provider.

| Mode | Resources to enable |
| --- | --- |
| baseline | No extra RevoGrid resources |
| docs | Only Core and Pro documentation |
| mcp | Only RevoGrid MCP |
| skills | Installed skills with MCP disabled |
| skills-mcp | Installed skills and RevoGrid MCP |

```sh
npm run --silent eval -- skills-mcp node /path/to/adapter.mjs
```

Each run makes 30 adapter calls with a two-minute timeout per call. The JSON lines report missing or incorrect fields, adapter errors and the final pass count. A failed check exits nonzero. Exact answers measure API recall, package choice and migration decisions. Use the behavioral task to verify generated handlers, and exercise the real application to verify framework integration.

## Compare matched runs

Keep the model version, temperature, tools, fixture, timeout and prompt set fixed. Use independent sessions. Run these commands separately because an incorrect answer sets exit status 1 even when the report is complete.

```sh
node evals/run.mjs baseline /path/to/adapter > baseline.jsonl
node evals/run.mjs skills /path/to/adapter > skills.jsonl
node evals/compare.mjs baseline.jsonl skills.jsonl
```

The comparison pairs cases by ID and reports improvements, regressions, shared failures, pass-rate change in percentage points and mean adapter wall-time change in milliseconds. It exits nonzero for any regression even if the total improved. Persistent failures remain visible. Incomplete runs and adapter errors invalidate the comparison. Use new reports for both sides because older reports lack timing. Repeat paired trials with alternating order before drawing conclusions. Record provider, model, date and skill commit alongside each pair.

## First-attempt application benchmark

Use [the inventory prompt](first-grid/task.md) in a clean workspace with only the stated dependencies. Give the agent the prompt alone in baseline mode and also install the Core skill in skills mode. Withhold this repository, tests and control solution. Use a fresh session per attempt. Save the first returned TSX unchanged and record generation time. Repaired submissions belong in a separate series.

Review each candidate before running in a disposable environment without credentials or private data. This runner builds and executes supplied code. Its temporary folder is for cleanup and provides no isolation.

```sh
(cd skills/revogrid/assets/usage-demo && npm install && npx playwright install chromium)
node evals/first-grid/run.mjs evals/first-grid/control.tsx
node evals/first-grid/run.mjs /path/to/baseline/Inventory.tsx
node evals/first-grid/run.mjs /path/to/skills/Inventory.tsx
```

Run sequentially with port 4198 free. Set CHROMIUM_PATH to use a local Chromium executable. The control checks the harness and does not count as a model attempt. Resolve control failures before grading. The final JSON on stdout records strict TypeScript, production build and Chromium stages. Diagnostics go to stderr. A failed stage stops the run and returns nonzero.

The browser checks a virtual row, accepted and rejected edits, Escape, mixed and valid synthetic paste, commit counts and prop identity after a parent render. Inspect the result separately for hardcoded values or unsupported APIs. Report first-pass successes over all attempts per mode and the failure stage. Record generation plus verification time for the five-minute target. Verification time alone measures the harness. This case covers React Core only. It cannot establish native clipboard support, other framework parity or Pro behavior.

## Evaluate actual generated TypeScript modules

See [the opt-in code artifact evaluator](code/README.md) for a reviewed-code workflow with strict TypeScript checks, a production build and actual mounted-grid browser assertions. It supplements the 30 recall cases and synthetic cancellation checker with deterministic positive and negative controls; it never calls a model by itself.

See the [independent agent results](agent-results.md) for a six-session comparison and its limitations.

## Enterprise workflows

The [five-framework benchmark](enterprise/README.md) runs History and remote pagination on the Pro Trial. It includes a locked opt-in fixture, controls and first-submission results. It requires a separate install.
