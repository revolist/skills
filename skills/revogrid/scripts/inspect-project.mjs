// Node built-ins only. Never load app modules or evaluate configuration.
import {
  existsSync,
  lstatSync,
  readFileSync,
  readdirSync,
  realpathSync,
} from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { createRequire } from 'node:module';

const root = realpathSync(process.argv[2] || '.');
function read(path, max = 512000) {
  try {
    const stat = lstatSync(path);
    if (stat.isFile() && stat.size <= max) return readFileSync(path, 'utf8');
  } catch {
    /* Missing or unreadable file */
  }
}
function manifest(dir) {
  try {
    const parsed = JSON.parse(read(join(dir, 'package.json')));
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed)
      ? parsed
      : null;
  } catch {
    return null;
  }
}
const app = manifest(root);
if (!app) {
  console.error(
    'Pass an application directory containing a readable package.json',
  );
  process.exit(1);
}
const deps = {
  ...app.peerDependencies,
  ...app.devDependencies,
  ...app.dependencies,
  ...app.optionalDependencies,
};
const frameworks = {
  react: 'react',
  vue: 'vue',
  angular: '@angular/core',
  svelte: 'svelte',
};
const wrappers = {
  react: '@revolist/react-datagrid',
  vue: '@revolist/vue3-datagrid',
  angular: '@revolist/angular-datagrid',
  svelte: '@revolist/svelte-datagrid',
};
const core = '@revolist/revogrid';
// Only bare package names: never allow dependency keys to become paths.
const npmName = /^(?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*$/;
const isPackageName = (name) =>
  typeof name === 'string' && npmName.test(name) && !/\s/.test(name);
const revolistName = /^@revolist\/[a-z0-9-]+$/;
const productName =
  /^@revolist\/(?:revogrid-(?:pro|enterprise|essential|collaborative-editing)|rv-pro-trial|reporting|(?:pivot|gantt|scheduler|kanban|charts)(?:-trial)?)$/;
const packages = {};
const warnings = [];
function installed(dir, name) {
  for (const base of createRequire(join(dir, 'package.json')).resolve.paths(
    '__revogrid_inspector_lookup__',
  ) || []) {
    const location = join(base, name);
    const pkg = manifest(location);
    if (pkg) return { dir: realpathSync(location), pkg };
  }
}
function version(value) {
  return typeof value === 'string' &&
    /^[~^<>=*v\d][0-9A-Za-z.*+<>=~^| -]*$/.test(value)
    ? value
    : null;
}
function declaredAlias(value) {
  if (typeof value !== 'string') return;
  const match = /^npm:(@revolist\/[a-z0-9-]+)(?:@(.+))?$/.exec(value);
  if (match) return { name: match[1], range: version(match[2]) };
}
for (const name of Object.keys(deps).sort()) {
  const alias = declaredAlias(deps[name]);
  if (!isPackageName(name)) continue;
  if (
    !revolistName.test(name) &&
    !Object.values(frameworks).includes(name) &&
    !alias
  ) continue;
  const dep = installed(root, name);
  const installedName = isPackageName(dep?.pkg.name)
    ? dep.pkg.name
    : undefined;
  packages[name] = {
    declared: alias ? alias.range : version(deps[name]),
    installed: version(dep?.pkg.version),
    ...(alias && { alias: alias.name }),
    ...(Object.hasOwn(app.optionalDependencies ?? {}, name) && {
      optional: true,
    }),
    ...(installedName && { installedName }),
  };
  if (alias && dep && installedName !== alias.name)
    warnings.push('package alias mismatch ' + name);
  if (!alias && installedName && installedName !== name)
    warnings.push('package identity mismatch ' + name);
  const { declared, installed: actual } = packages[name];
  if (actual && /^\d+\.\d+\.\d+$/.test(declared) && declared !== actual)
    warnings.push('version mismatch ' + name);
  if (!dep)
    warnings.push(
      (packages[name].optional ? 'optional dependency not installed ' : 'unresolved ') + name,
    );
  if (
    dep &&
    name !== core &&
    (dep.pkg.dependencies?.[core] || dep.pkg.peerDependencies?.[core])
  ) {
    const resolved = installed(dep.dir, core);
    packages[name].core = version(resolved?.pkg.version);
    packages[name].requiresCore = version(
      dep.pkg.dependencies?.[core] || dep.pkg.peerDependencies?.[core],
    );
    const { core: actualCore, requiresCore } = packages[name];
    if (
      actualCore &&
      /^\d+\.\d+\.\d+$/.test(requiresCore) &&
      requiresCore !== actualCore
    )
      warnings.push('Core version mismatch for ' + name);
    if (!resolved) warnings.push('unresolved Core for ' + name);
  }
}
const hasPackage = (target) => Object.entries(packages).some(
  ([name, info]) => [name, info.alias, info.installedName].includes(target),
);
const versions = [
  ...new Set(
    [
      ...Object.entries(packages)
        .filter(([name, info]) => (info.installedName ?? info.alias ?? name) === core)
        .map(([, info]) => info.installed),
      ...Object.values(packages).map((p) => p.core),
    ].filter(Boolean),
  ),
];
if (versions.length > 1) warnings.push('multiple Core versions');
const detected = Object.keys(frameworks).filter(
  (f) => hasPackage(frameworks[f]) || hasPackage(wrappers[f]),
);
let manager = typeof app.packageManager === 'string'
  ? app.packageManager.split('@')[0]
  : null;
if (!['npm', 'pnpm', 'yarn', 'bun'].includes(manager)) manager = null;
for (let dir = root; !manager; dir = dirname(dir)) {
  manager =
    [
      ['pnpm-lock.yaml', 'pnpm'],
      ['yarn.lock', 'yarn'],
      ['package-lock.json', 'npm'],
      ['bun.lock', 'bun'],
      ['bun.lockb', 'bun'],
    ].find(([file]) => existsSync(join(dir, file)))?.[1] || null;
  if (dir === dirname(dir)) break;
}
const aliases = new Set(
  Object.entries(packages)
    .filter(([, info]) => info.alias && (
      info.alias === core || productName.test(info.alias) ||
      Object.values(wrappers).includes(info.alias)
    ))
    .map(([name]) => name),
);
function mentionsAlias(code) {
  if (!aliases.size) return false;
  for (const [, name] of code.matchAll(/['"]((?:@[a-z0-9][a-z0-9._~-]*\/)?[a-z0-9][a-z0-9._~-]*)(?=['"/])/g)) {
    if (aliases.has(name)) return true;
  }
  return false;
}
const files = [];
const skip = new Set([
  'node_modules',
  'dist',
  'build',
  'coverage',
  'vendor',
  'out',
  'target',
]);
let budget = 10000,
  bytes = 32 * 1024 * 1024;
function scan(dir) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    warnings.push('unreadable directory');
    return;
  }
  for (const entry of entries) {
    if (--budget < 0 || bytes <= 0) return;
    if (entry.name.startsWith('.') || skip.has(entry.name)) continue;
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!existsSync(join(path, 'package.json'))) scan(path);
      continue;
    }
    if (
      !entry.isFile() ||
      !/\.(?:[cm]?[jt]sx?|vue|svelte|html)$/.test(path) ||
      path.endsWith('.d.ts')
    )
      continue;
    const code = read(path);
    if (code === undefined) {
      warnings.push('skipped large or unreadable source');
      continue;
    }
    bytes -= Buffer.byteLength(code);
    if (
      !/@revolist\/(?:revogrid|[a-z0-9]+-datagrid)|<revo-grid\b|<(?:RevoGrid|VGrid)\b/.test(
        code,
      ) && !mentionsAlias(code)
    )
      continue;
    files.push({
      path: relative(root, path),
      features: [
        'filter',
        'sortable',
        'cellTemplate',
        'editor',
        'plugins',
        'beforeedit',
        'beforerangeedit',
        'afteredit',
        'theme',
      ].filter((key) => new RegExp('\\b(?:on)?' + key + '\\b', 'i').test(code)),
      plugins: [...new Set(code.match(/\b[A-Z]\w*Plugin\b/g) || [])],
      styles: [...new Set(code.match(/@revolist\/[\w/-]+\.css/g) || [])],
      theme: code.match(
        /\btheme\s*[:=]\s*['"](default|material|compact|darkMaterial|darkCompact|dark)['"]/,
      )?.[1],
    });
  }
}
scan(root);
if (budget < 0 || bytes <= 0) warnings.push('scan truncated');
console.log(
  JSON.stringify(
    {
      frameworks: detected.length
        ? detected
        : hasPackage(core) || files.length
          ? ['vanilla']
          : [],
      packageManager: manager,
      productPackages: Object.keys(packages).filter((name) =>
        [name, packages[name].alias, packages[name].installedName].some(
          (candidate) => productName.test(candidate),
        ),
      ),
      packages,
      coreVersions: versions,
      typescript: !!deps.typescript || existsSync(join(root, 'tsconfig.json')),
      tools: [
        'vite',
        'next',
        'nuxt',
        '@angular/cli',
        '@sveltejs/kit',
        'webpack',
      ].filter((name) => name in deps),
      scripts: Object.keys(app.scripts || {}).filter((name) =>
        /^(?:test|build|lint|type-?check|check|e2e)(?::[\w-]+)*$/.test(name),
      ),
      files,
      warnings: [...new Set(warnings)],
    },
    null,
    2,
  ),
);
