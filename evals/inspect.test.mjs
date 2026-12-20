import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  symlinkSync,
  rmSync,
  readdirSync,
} from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
function fixture(t, app) {
  const root = mkdtempSync(join(tmpdir(), 'revo-inspect-'));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const put = (name, data) => {
    const path = join(root, name);
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, typeof data === 'string' ? data : JSON.stringify(data));
  };
  put('package.json', app);
  return {
    root,
    put,
    run: () =>
      JSON.parse(
        execFileSync(
          process.execPath,
          ['skills/revogrid/scripts/inspect-project.mjs', root],
          { encoding: 'utf8' },
        ),
      ),
  };
}
for (const [host, pkg] of Object.entries({
  react: 'react-datagrid',
  vue: 'vue3-datagrid',
  angular: 'angular-datagrid',
  svelte: 'svelte-datagrid',
  vanilla: 'revogrid',
})) {
  test('detects ' + host + ' and declared vs installed versions', (t) => {
    const name = '@revolist/' + pkg;
    const { put, run } = fixture(t, { dependencies: { [name]: '4.28.4' } });
    put('node_modules/' + name + '/package.json', { version: '4.29.0' });
    const result = run();
    assert.deepEqual(result.frameworks, [host]);
    assert.equal(result.packages[name].installed, '4.29.0');
    assert.ok(result.warnings.includes('version mismatch ' + name));
  });
}
test('detects nested Core and workspace hoisting', (t) => {
  const { root, put } = fixture(t, {});
  const wrapper = '@revolist/react-datagrid',
    core = '@revolist/revogrid';
  put('pnpm-lock.yaml', '');
  put('apps/store/package.json', {
    dependencies: { [wrapper]: '^4.0.0', [core]: '4.29.0' },
  });
  put('node_modules/' + core + '/package.json', { version: '4.29.0' });
  put('node_modules/' + wrapper + '/package.json', {
    version: '4.28.4',
    dependencies: { [core]: '4.28.4' },
  });
  put('node_modules/' + wrapper + '/node_modules/' + core + '/package.json', {
    version: '4.28.4',
  });
  const result = JSON.parse(
    execFileSync(process.execPath, [
      'skills/revogrid/scripts/inspect-project.mjs',
      join(root, 'apps/store'),
    ]),
  );
  assert.equal(result.packageManager, 'pnpm');
  assert.deepEqual(result.coreVersions, ['4.29.0', '4.28.4']);
  assert.ok(result.warnings.includes('multiple Core versions'));
});
test('keeps script bodies, data and registry URLs out of output and skips symlinks', (t) => {
  const { root, put, run } = fixture(t, {
    scripts: { 'test:unit': 'echo PRIVATE' },
    dependencies: { '@revolist/pivot': 'https://PRIVATE/registry' },
  });
  const src =
    '<revo-grid theme="material" plugins={ [PivotPlugin] } /> // PRIVATE';
  put('src/Grid.tsx', src);
  put('dist/Grid.tsx', src);
  put('other/package.json', {});
  put('other/Grid.vue', src);
  put('.env', src);
  symlinkSync(join(root, 'dist'), join(root, 'linked'));
  const before = readdirSync(root);
  const result = run();
  assert.deepEqual(readdirSync(root), before);
  assert.doesNotMatch(JSON.stringify(result), /PRIVATE/);
  assert.deepEqual(result.scripts, ['test:unit']);
  assert.deepEqual(
    result.files.map((file) => file.path),
    ['src/Grid.tsx'],
  );
  assert.equal(result.files[0].theme, 'material');
  assert.deepEqual(result.files[0].plugins, ['PivotPlugin']);
  assert.ok(result.warnings.includes('unresolved @revolist/pivot'));
});
test('reports ambiguous hosts without choosing one', (t) => {
  const { run } = fixture(t, { dependencies: { react: '^18', vue: '^3' } });
  assert.deepEqual(run().frameworks, ['react', 'vue']);
});
