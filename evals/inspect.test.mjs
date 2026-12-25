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


test('reports direct trials and official npm aliases without treating them as licensed installs', (t) => {
  const pro = '@revolist/revogrid-pro';
  const trial = '@revolist/rv-pro-trial';
  const pivot = '@revolist/pivot-trial';
  const scheduler = '@revolist/scheduler';
  const { put, run } = fixture(t, {
    dependencies: {
      [pro]: `npm:${trial}@4.13.4`,
      [trial]: '4.13.4',
      [pivot]: '4.13.4',
      [scheduler]: 'npm:@revolist/scheduler-trial@^4.13.0',
      '@revolist/revogrid': '4.35.0',
      '@revolist/charts': 'npm:@revolist/charts-trial@https://PRIVATE/registry',
    },
  });
  put(`node_modules/${pro}/package.json`, {
    name: trial,
    version: '4.13.4',
    dependencies: { '@revolist/revogrid': '^4.34.0' },
  });
  put(`node_modules/${trial}/package.json`, { name: trial, version: '4.13.4' });
  put(`node_modules/${pivot}/package.json`, { name: pivot, version: '4.13.4' });
  put('node_modules/@revolist/revogrid/package.json', {
    name: '@revolist/revogrid', version: '4.35.0',
  });
  const result = run();
  assert.deepEqual(result.productPackages, [
    '@revolist/charts', pivot, pro, trial, scheduler,
  ]);
  assert.deepEqual(result.packages[pro], {
    declared: '4.13.4',
    installed: '4.13.4',
    alias: trial,
    installedName: trial,
    core: '4.35.0',
    requiresCore: '^4.34.0',
  });
  assert.equal(result.packages[pivot].installedName, pivot);
  assert.equal(result.packages[trial].installedName, trial);
  assert.equal(result.packages[scheduler].alias, '@revolist/scheduler-trial');
  assert.equal(result.packages[scheduler].declared, '^4.13.0');
  assert.equal(result.packages[scheduler].installed, null);
  assert.ok(result.warnings.includes('unresolved ' + scheduler));
  assert.doesNotMatch(JSON.stringify(result), /PRIVATE/);
});

test('warns when a trial alias resolves to a different package or pinned version', (t) => {
  const pro = '@revolist/revogrid-pro';
  const { put, run } = fixture(t, {
    dependencies: { [pro]: 'npm:@revolist/rv-pro-trial@4.13.4' },
  });
  put(`node_modules/${pro}/package.json`, { name: pro, version: '4.13.3' });
  const result = run();
  assert.ok(result.warnings.includes('package alias mismatch ' + pro));
  assert.ok(result.warnings.includes('version mismatch ' + pro));
});
