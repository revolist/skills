import { readFileSync } from 'node:fs';
import { cases } from './cases.mjs';

function read(path, modes) {
  const lines = readFileSync(path, 'utf8')
    .trim()
    .split(/\r?\n/)
    .map((line) => JSON.parse(line));
  const { mode, total, passed } = lines.pop();
  const byId = new Map(lines.map((row) => [row.id, row]));
  if (
    !modes.includes(mode) ||
    total !== cases.length ||
    lines.length !== total ||
    cases.some(({ id }) => !byId.has(id)) ||
    lines.some(
      (row) =>
        row.mode !== mode ||
        row.error ||
        !Array.isArray(row.failed) ||
        !Number.isFinite(row.elapsedMs) ||
        row.elapsedMs < 0,
    ) ||
    lines.filter((row) => row.failed.length === 0).length !== passed
  ) {
    throw new Error('Invalid, incomplete or errored benchmark: ' + path);
  }
  return {
    mode,
    passed,
    byId,
    meanMs: lines.reduce((sum, row) => sum + row.elapsedMs, 0) / total,
  };
}

const [left, right] = process.argv.slice(2);
const baseline = read(left, ['baseline']);
const candidate = read(right, ['skills', 'skills-mcp', 'docs', 'mcp']);
const improved = [],
  regressed = [],
  stillFailing = [];
for (const { id } of cases) {
  const wasWrong = baseline.byId.get(id).failed.length > 0;
  const isWrong = candidate.byId.get(id).failed.length > 0;
  if (wasWrong && isWrong) stillFailing.push(id);
  else if (wasWrong) improved.push(id);
  else if (isWrong) regressed.push(id);
}
console.log(
  JSON.stringify(
    {
      mode: candidate.mode,
      total: cases.length,
      baselinePassed: baseline.passed,
      candidatePassed: candidate.passed,
      deltaPercentagePoints:
        (100 * (candidate.passed - baseline.passed)) / cases.length,
      meanTimeDeltaMs: candidate.meanMs - baseline.meanMs,
      improved,
      regressed,
      stillFailing,
    },
    null,
    2,
  ),
);
if (regressed.length) process.exitCode = 1;
