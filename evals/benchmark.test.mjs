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
