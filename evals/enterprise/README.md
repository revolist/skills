# Enterprise integration benchmark

Can an agent deliver a working adjustment ledger or remote queue on the first attempt? Score each framework separately, then check whether the same session also knows the public API.

## Reproduce the comparison

1. Start a new agent session with an empty workspace per attempt. Keep the model, settings and tools the same across conditions. For the assisted arm provide only the desired revision of the relevant skill directories and their bundled examples. For baseline omit them. Keep this evaluation directory, package sources, grading code and previous answers out of both workspaces.
2. Give the agent [the five tasks](tasks.md) together. Ask for the named files without web, package inspection, test feedback, peer assistance or revision. Preserve the first submission. Then send the output of `node recall.mjs --prompts` in the same session. Request one JSON object keyed by ID with the specified properties and types. Use `node recall.mjs /path/to/answers.json` to score it.
3. Review generated files and imports before execution. Use an isolated disposable environment with no credentials or private data. The runner compiles and executes the submitted code and provides no security isolation. Check that the submission actually uses the specified plugins and wrapper, without hardcoded substitutes.
4. From this directory use Node 24 on Linux. The local npm scope points to the public RevoGrid Trial registry. The paid package name resolves to the Trial alias in the manifest. No private license or registry token is needed. Use a separate port range per concurrent runner.

```sh
npm ci --ignore-scripts
npx playwright install chromium
node run.mjs control
node run.mjs /path/to/reviewed-submission
# Optional focused run
node run.mjs /path/to/reviewed-submission vue next
```

Set `CHROMIUM_PATH` for an existing browser. The runner uses ports 4321–4325 by default. Set `PORT` to change the start of the range. Each target gets a fresh project under runs, which is removed after checking. Save stdout for JSON lines and stderr for diagnostics. A failed stage skips the remaining stages for that framework and sets a nonzero exit code. Resolve any failed control before scoring.

## What counts as a pass

- Strict TypeScript with the host compiler, a production build and Chromium assertions must all pass. Vite builds the first four hosts. Next.js uses App Router and Webpack. Minification is disabled. The fixture measures integration correctness, not production bundle performance.
- **React and Vue** check 120 rows, a read-only ID and a protected amount. The browser attempts three invalid edits and a valid one, then sends Ctrl+Z and Ctrl+Y. It checks rendered values and source data. React accepts zero and Vue accepts a negative integer.
- **Angular, Svelte and Next.js** check the first, next and last pages in the native panel. The simulated service records the requested prefix, offset, page size and presence of an AbortSignal. The browser verifies the actual records, a partial last page and read-only columns. Next.js also requires the heading in the server HTML and no hydration errors. Signal forwarding does not prove that stale requests are aborted.

See [the first run](results.md) for scores, environment and limitations. Keep a separate set of new prompts for future validation.
