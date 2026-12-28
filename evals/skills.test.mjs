import { checkEditing } from './check-editing.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const names = ['revogrid', 'revogrid-pro', 'revogrid-upgrade', 'revogrid-design',
  'revogrid-pivot', 'revogrid-gantt', 'revogrid-scheduler', 'revogrid-spreadsheet',
  'revogrid-kanban', 'revogrid-reporting'];

test('all intended skill folders are present and documented', () => {
  assert.deepEqual(readdirSync('skills').sort(), [...names].sort());
  const readme = readFileSync('README.md', 'utf8');
  for (const name of names) {
    assert.ok(readme.includes(`skills/${name}/SKILL.md`), name);
  }
});

for (const name of names) {
  test(name + ' is self-contained', () => {
    const base = 'skills/' + name + '/';
    const skill = readFileSync(base + 'SKILL.md', 'utf8');
    assert.equal(skill.split('\n')[1], 'name: ' + name);
    assert.match(skill, /^description: .{40,}/m);
    assert.doesNotMatch(skill, /TODO|\/Users\/|localhost/);
    for (const [, path] of skill.matchAll(/\]\((?!https:)([^)]+)\)/g)) {
      assert.ok(!path.includes('..') && existsSync(base + path), path);
    }
    assert.ok(
      readFileSync(base + 'agents/openai.yaml', 'utf8').includes('$' + name),
    );
  });
}

test('published validation handlers cancel invalid edits and mixed ranges', async () => {
  const source = readFileSync('skills/revogrid/references/editing.md', 'utf8')
    .split('```ts\n')[1]
    .split('```')[0];
  const js = stripTypeScriptTypes(source) + '\nexport {validate,validateRange}';
  const { validate, validateRange } = await import(
    'data:text/javascript,' + encodeURIComponent(js)
  );
  checkEditing({ validate, validateRange });
});

test('routing scorer detects missing, incorrect, unexpected and duplicate products', async () => {
  const { cases, score } = await import('./products/routing.mjs');
  const answers = Object.fromEntries(cases.map(({id, expected}) => [id, ['revogrid-pro', ...expected]]));
  assert.ok(score(answers).every(({pass}) => pass));
  for (const [id, replacement] of [['axes', []], ['rooms', ['revogrid-gantt']], ['core', ['revogrid-pivot']], ['mixed', ['revogrid-kanban','revogrid-scheduler','revogrid-gantt']], ['cards', ['revogrid-kanban','revogrid-kanban']]]) {
    assert.equal(score({...answers, [id]: replacement}).find((row) => row.id === id).pass, false);
  }
  assert.equal(score({}).filter(({pass}) => pass).length, 0);
});
