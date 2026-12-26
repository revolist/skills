import { createRequire } from 'node:module';
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdtempSync,
  rmSync,
  copyFileSync,
} from 'node:fs';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { check } from './checks.mjs';
const [mode, ...dirs] = process.argv.slice(2);
if (!['trial', 'licensed'].includes(mode))
  throw Error(
    'Use trial or licensed followed by reviewed submission directories',
  );
const root = join(import.meta.dirname, mode);
const load = createRequire(join(root, 'package.json'));
const json = (file) => JSON.parse(readFileSync(file, 'utf8'));
const deps = json(join(root, 'package.json')).dependencies;
for (const [key, version] of Object.entries(deps)) {
  if (!key.startsWith('@revolist/')) continue;
  const path = join(root, 'node_modules', key, 'package.json');
  if (!existsSync(path))
    throw Error(
      'Missing ' +
        key +
        ' in ' +
        mode +
        '. Install this edition before scoring.',
    );
  const pkg = json(path);
  const actual = pkg.name + '@' + pkg.version;
  if (
    actual !==
      (version.startsWith('npm:') ? version.slice(4) : key + '@' + version) ||
    (mode === 'licensed' && actual.includes('-trial@'))
  )
    throw Error('Unexpected ' + actual);
  console.log(key, actual);
}
const ts = load('typescript');
const { chromium } = load('playwright');
const vite = await import(pathToFileURL(load.resolve('vite')));
const products = ['pivot', 'gantt', 'scheduler', 'excel'];
const tmp = mkdtempSync(join(root, '.run-'));
let browser, server;
try {
  const groups = [join(import.meta.dirname, 'control'), ...dirs].map(
    (dir, index) =>
      products.map((product) => {
        const file = join(tmp, index + '-' + product + '.ts');
        copyFileSync(resolve(dir, product + '.ts'), file);
        return { file, product, index };
      }),
  );
  const program = ts.createProgram(
    groups.flat().map((x) => x.file),
    {
      strict: true,
      noEmit: true,
      types: [],
      skipLibCheck: true,
      module: ts.ModuleKind.ESNext,
      moduleResolution: ts.ModuleResolutionKind.Bundler,
      target: ts.ScriptTarget.ES2022,
    },
  );
  const diagnostics = ts.getPreEmitDiagnostics(program);
  const imports = ["import write from 'write-excel-file/browser'"];
  const candidates = groups.map((group) => {
    const fields = [];
    for (const item of group) {
      const { file, index, product } = item;
      const errors = diagnostics.filter(
        (d) => !d.file || d.file.fileName === file,
      );
      if (errors.length) {
        item.error = errors
          .map(
            (d) =>
              'TS' +
              d.code +
              ' ' +
              ts.flattenDiagnosticMessageText(d.messageText, ' ').slice(0, 180),
          )
          .join(', ');
        continue;
      }
      const name = product + index;
      imports.push(
        'import * as ' + name + ' from "./' + index + '-' + product + '.ts"',
      );
      fields.push(product + ':' + name);
    }
    return '{' + fields.join(',') + '}';
  });
  writeFileSync(
    join(tmp, 'main.js'),
    imports.join('\n') +
      '\nwindow.write=write;window.candidates=[' +
      candidates.join(',') +
      ']',
  );
  writeFileSync(
    join(tmp, 'index.html'),
    '<script type="module" src="./main.js"></script>',
  );
  const config = {
    configFile: false,
    root: tmp,
    logLevel: 'error',
    envFile: false,
    preview: { host: '127.0.0.1' },
  };
  await vite.build({
    ...config,
    build: { minify: false, reportCompressedSize: false },
    plugins: [
      {
        name: 'edition-check',
        generateBundle() {
          if (mode === 'licensed')
            for (const id of this.getModuleIds())
              if (/@revolist[/\\][^/\\]+-trial[/\\]/.test(id))
                throw Error('Trial dependency in licensed build');
        },
      },
    ],
  });
  server = await vite.preview(config);
  browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH,
  });
  for (const group of groups) {
    const page = await browser.newPage({ timezoneId: 'Europe/Warsaw' });
    await page.goto(server.resolvedUrls.local[0]);
    await page.waitForFunction(() => window.candidates);
    for (const item of group) {
      const { index, product } = item;
      if (!item.error)
        try {
          await page.evaluate(check, { index, product });
        } catch (err) {
          item.error = err.message.split('\n')[0].slice(0, 160);
        }
      console.log(
        index ? dirs[index - 1] : 'control',
        product,
        item.error || 'PASS',
      );
      if (item.error) process.exitCode = 1;
    }
    await page.close();
    if (!group[0].index && process.exitCode)
      throw Error('Control failed, discard run');
  }
} finally {
  await browser?.close();
  await server?.close();
  rmSync(tmp, { recursive: true, force: true });
}
