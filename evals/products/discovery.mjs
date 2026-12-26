import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const app = mkdtempSync(join(import.meta.dirname, 'trial', '.run-'));
const pkg = join(app, 'node_modules', 'alias');
const inspector = resolve(
  import.meta.dirname,
  '../../skills/revogrid-pro/scripts/inspect-api.mjs',
);
function inspect(...args) {
  const result = spawnSync(
    process.execPath,
    [inspector, app, 'alias/browser', ...args],
    { encoding: 'utf8' },
  );
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}
try {
  mkdirSync(pkg, { recursive: true });
  writeFileSync(
    join(pkg, 'package.json'),
    JSON.stringify({
      name: 'actual',
      version: '1.0.0',
      exports: {
        './browser': { types: './public.d.ts', default: './never.js' },
      },
    }),
  );
  writeFileSync(join(pkg, 'never.js'), 'throw Error("do not evaluate")');
  writeFileSync(
    join(pkg, 'public.d.ts'),
    'export {Settings as Options, run} from "./source"',
  );
  function update(field) {
    writeFileSync(
      join(pkg, 'source.d.ts'),
      `
 interface Base { inherited: boolean }
 export interface Settings extends Base { mode?: { ${field}?: number } | { other: string } }
 export function run(input: string): void
 export function run(input: number): void
 `,
    );
  }
  update('oldField');
  assert.match(inspect(), /Options .*source.d.ts:/);
  assert.match(inspect('Options'), /inherited boolean/);
  assert.match(inspect('Options.mode'), /oldField\?/);
  update('newField');
  const changed = inspect('Options.mode');
  assert.match(changed, /actual@1.0.0/);
  assert.match(changed, /newField\?/);
  assert.match(changed, /other string/);
  assert.doesNotMatch(changed, /oldField/);
  const overloads = inspect('run');
  assert.match(overloads, /input: number/);
  assert.match(overloads, /input: string/);
  console.log('Declaration discovery passed');
} finally {
  rmSync(app, { recursive: true, force: true });
}
