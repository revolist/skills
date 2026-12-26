import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { cases, grade } from './cases.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
test('unique scenarios reject missing fields and incorrect editions', () => {
  assert.equal(new Set(cases.map((c) => c.id)).size, 30);
  for (const { answer } of cases) {
    assert.deepEqual(grade(answer, answer), []);
    assert.ok(grade(answer, {}).length);
  }
  assert.deepEqual(grade({ requiresPro: true }, { requiresPro: false }), [
    'requiresPro',
  ]);
});
test('paste scenarios reject treating committed models as pre-edit snapshots', () => {
  const pasteCases = cases.filter(({ id }) => id.endsWith('-paste'));
  assert.ok(pasteCases.length);
  for (const { answer } of pasteCases) {
    const mistakenAnswer = {
      ...answer,
      modelsAreSnapshots: true,
      snapshotEvent: 'afteredit',
    };
    assert.deepEqual(grade(answer, mistakenAnswer), [
      'modelsAreSnapshots',
      'snapshotEvent',
    ]);
  }
});
test('runner scores an independent partial response and fails incomplete runs', () => {
  const adapter =
    "const q=JSON.parse(require('node:fs').readFileSync(0,'utf8')); if(q.mode!=='baseline'||q.answer)process.exit(2); console.log(JSON.stringify({binding:'onAfteredit'}))";
  const result = spawnSync(
    process.execPath,
    ['evals/run.mjs', 'baseline', process.execPath, '-e', adapter],
    { encoding: 'utf8' },
  );
  assert.equal(result.status, 1);
  const records = result.stdout
    .trim()
    .split('\n')
    .map((line) => JSON.parse(line));
  assert.deepEqual(records.pop(), { mode: 'baseline', passed: 1, total: 30 });
  assert.ok(records.every((record) => !record.error));
});

test('paired reports detect offsetting regressions and reject unusable runs', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'grid-eval-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  function write(mode, index, mutate = () => {}) {
    const rows = cases.map(({ id }, i) => ({
      id,
      mode,
      failed: i === index ? ['field'] : [],
      elapsedMs: mode === 'baseline' ? 100 : 75,
    }));
    mutate(rows);
    rows.push({
      mode,
      total: cases.length,
      passed: cases.length - Number(index >= 0),
    });
    writeFileSync(
      join(dir, mode),
      rows.map((row) => JSON.stringify(row)).join('\n'),
    );
  }
  function compare() {
    return spawnSync(
      process.execPath,
      ['evals/compare.mjs', join(dir, 'baseline'), join(dir, 'skills')],
      { encoding: 'utf8' },
    );
  }
  write('baseline', 0);
  write('skills', 1);
  const result = compare();
  assert.equal(result.status, 1);
  const report = JSON.parse(result.stdout);
  assert.deepEqual(report.improved, [cases[0].id]);
  assert.deepEqual(report.regressed, [cases[1].id]);
  assert.equal(report.meanTimeDeltaMs, -25);
  write('skills', -1);
  assert.equal(compare().status, 0);
  for (const change of [
    (r) => r.pop(),
    (r) => (r[1] = r[0]),
    (r) => (r[2].error = 'timeout'),
  ]) {
    write('skills', -1, change);
    assert.match(compare().stderr, /Invalid, incomplete or errored/);
  }
});
