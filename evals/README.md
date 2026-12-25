# Evaluating a skill change

## Local tests

`npm test` checks isolated project fixtures, resource links, grading failures and the TypeScript handlers extracted from the published editing reference. These tests run without an AI service.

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

## Evaluate actual generated TypeScript modules

See [the opt-in code artifact evaluator](code/README.md) for a reviewed-code workflow with strict TypeScript checks, a production build and actual mounted-grid browser assertions. It supplements the 30 recall cases and synthetic cancellation checker with deterministic positive and negative controls; it never calls a model by itself.
