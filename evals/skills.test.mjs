import { checkEditing } from './check-editing.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

for (const name of ['revogrid', 'revogrid-pro', 'revogrid-upgrade', 'revogrid-design']) {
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
