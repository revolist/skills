import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const [candidate] = process.argv.slice(2);
if (!candidate) throw new Error('Provide a reviewed Inventory.tsx file');
const demo = fileURLToPath(
  new URL('../../skills/revogrid/assets/usage-demo/', import.meta.url),
);
const dir = mkdtempSync(join(demo, 'inventory-'));
const start = performance.now();
const passed = [];
function run(stage, tool, ...args) {
  const result = spawnSync(
    process.execPath,
    [join(demo, 'node_modules', tool), ...args],
    {
      cwd: dir,
      stdio: ['ignore', 2, 2],
      timeout: 90000,
    },
  );
  if (result.status !== 0) {
    console.error(result.error?.message ?? stage + ' failed');
    process.exitCode = 1;
    return false;
  }
  passed.push(stage);
  return true;
}

try {
  copyFileSync(candidate, join(dir, 'Inventory.tsx'));
  for (const name of [
    'main.tsx',
    'inventory.spec.ts',
    'playwright.config.mjs',
  ]) {
    copyFileSync(new URL(name, import.meta.url), join(dir, name));
  }
  writeFileSync(
    join(dir, 'index.html'),
    '<!doctype html><div id="root"></div><script type="module" src="/main.tsx"></script>',
  );
  writeFileSync(
    join(dir, 'tsconfig.json'),
    JSON.stringify({
      extends: '../tsconfig.json',
      include: ['*.tsx', '*.ts'],
    }),
  );
  run('types', 'typescript/bin/tsc', '--noEmit') &&
    run('build', 'vite/bin/vite.js', 'build') &&
    run('browser', '@playwright/test/cli.js', 'test', '--workers=1');
  console.log(
    JSON.stringify({
      passed,
      success: passed.length === 3,
      verificationMs: Math.round(performance.now() - start),
    }),
  );
} finally {
  rmSync(dir, { recursive: true, force: true });
}
