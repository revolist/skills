import { spawnSync } from 'node:child_process';
import { cases, grade } from './cases.mjs';
const [mode, adapter, ...args] = process.argv.slice(2);
const modes = ['baseline', 'docs', 'mcp', 'skills', 'skills-mcp'];
if (!modes.includes(mode) || !adapter) {
  console.error(
    'Usage: npm run eval -- <baseline|docs|mcp|skills|skills-mcp> <adapter executable> [args...]',
  );
  process.exit(2);
}
let passed = 0;
for (const { id, prompt, answer } of cases) {
  const schema = Object.fromEntries(
    Object.entries(answer).map(([k, v]) => [k, typeof v]),
  );
  const started = performance.now();
  const result = spawnSync(adapter, args, {
    input: JSON.stringify({ mode, prompt, schema }),
    encoding: 'utf8',
    timeout: 120000,
    maxBuffer: 64000,
  });
  if (result.error?.code === 'ENOENT') throw result.error;
  let failed = Object.keys(answer);
  let error =
    result.error?.code || (result.status === 0 ? undefined : 'adapter failed');
  if (!error) {
    try {
      failed = grade(answer, JSON.parse(result.stdout));
    } catch {
      error = 'invalid JSON';
    }
  }
  if (!failed.length) passed++;
  console.log(
    JSON.stringify({
      id,
      mode,
      failed,
      error,
      elapsedMs: Math.round(performance.now() - started),
    }),
  );
}
console.log(JSON.stringify({ mode, passed, total: cases.length }));
if (passed !== cases.length) process.exitCode = 1;
