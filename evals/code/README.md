# Generated code evaluation (Core)

The existing `evals/run.mjs` measures API recall and package decisions. The lightweight `check-editing.mjs` checks synthetic events. This separate, opt-in artifact evaluator measures **compiled code behavior**, not a model's explanation or recall. The fixture pins public Core 4.35.0, TypeScript, Vite and Playwright; it does not install or claim to assess paid or Trial features.

## Repeatable workflow

1. Install the locked fixture and a browser. This is intentionally separate from the fast root test suite and does not call an AI provider or add an automatic CI job.

   ```sh
   cd evals/code
   npm ci
   npx playwright install chromium
   npm test
   ```

2. Print one task prompt. Give only that prompt and the specified package version to the model/agent in a clean workspace. Do not expose the reference candidate, harness, answer key or prior results. For a comparison, use the same model, sampling parameters, package and isolated context for each mode (baseline, docs, MCP, skills, skills-MCP), and record them next to the returned artifact. No model is included or automatically called by this evaluator.

   ```sh
   npm run --silent evaluate -- --prompt editing
   npm run --silent evaluate -- --prompt csv
   ```

3. Save the returned single TypeScript module outside this repository. **Review the generated code and imports before running**, using an isolated, credential-free disposable environment. The evaluator executes the module in a real browser. Import restrictions and request blocking are task correctness checks, not a sandbox for malicious code. No provider credentials are needed; never run unknown generated code against a customer or production app.

   ```sh
   npm run --silent evaluate -- --reviewed editing /path/to/candidate.ts
   npm run --silent evaluate -- --reviewed csv /path/to/candidate.ts
   ```

   The `--reviewed` flag acknowledges that manual review occurred. Each candidate gets a fresh temporary fixture with a trusted host, independent oracle and real package declarations. JSON output records task, mode-independent artifact SHA256, installed package versions, browser, pass/fail, failing stage (`contract`, `typecheck`, `build`, `browser`) and error. The process exits nonzero on failure. Preserve the artifact and JSON in your own results store; do not treat reference self-test success as a model score.

4. Optionally repeat in WebKit after `npx playwright install webkit` (and the required system dependencies). Set `QA_ENGINE=webkit`. For an already installed compatible browser, set `QA_BROWSER_PATH` to its executable; exact browser version is included in results.

## Independent acceptance checks

| Task | Actual mounted grid oracle |
| --- | --- |
| `editing` | Header click sorts actual rows; real keyboard editing accepts numeric zero, rejects blank/nonnumeric/negative/nonfinite and Escape; unrelated notes remain editable. A synthetic clipboard event through the focused cell rejects an entire invalid paste and accepts positive decimals. Assert actual source rows, rendered cells and stable-ID saved patches independently (clipboard permissions/OS copy-paste are not evaluated). |
| `csv` | Real sorted grid with commas, newlines, quotes and zero; button calls returned module. Independent CSV parser checks complete sorted row/column output and source/view remains unchanged. Observe the actual built-in export event and verify its cancellation returns null without a download. |

`npm test` runs two positive references, the published Core CSV example and eight deliberately incorrect artifacts. Errors are expected for hallucinated API, wrong package tier, lost range atomicity, position instead of business ID, non-finite quantities, undefined or a string instead of null, and malformed CSV. Negative controls must fail at the expected stage and assertion, and positive references must pass. They are harness calibration, **not live model-generated evaluations**.

Limitations: this is a narrow Core contract (native grid host, not complete React/Next/Vue/Angular projects, SSR, optional providers, server integration, paid features or a general security review). Future tasks should add a trusted host plus independent user-path oracle; do not loosen existing assertions or infer general model quality from two cases. Existing framework/starter and runtime skill demos remain separate integration tests.

### Early sort interaction diagnostic (not a fixed product issue)

During harness development on published Core 4.35.0 / WebKit 26.5, waiting for `getVisibleSource()` alone and immediately double-clicking the still-rendered `A-30:quantity` marker intermittently opened another record. An accepted zero edit produced actual physical source `{ "B-10": 22, "C-20": 0, "A-30": 11 }` and saved patch `{ "id": "C-20", "changes": { "quantity": 0 } }`, instead of `A-30 = 0`. The explicit repeat of the earlier probe reproduced 1/3; deterministic reproduction not established. To investigate in a disposable copy, temporarily reduce the initial sort readiness in `oracles.mjs` to `same(await ids(page), ['A-30', 'B-10', 'C-20'])`, then repeat the reviewed editing task on WebKit. Keep the editor-value and stable-ID/source assertions; they should expose a wrong-row interaction rather than conceal it. The canonical artifact task tests editing *after* visual sort readiness; its matching rendered-row order wait is not a product fix or a claim that interactions during sorting are safe.
