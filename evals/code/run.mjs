import { spawnSync } from 'node:child_process';
import {
  readFile,
  writeFile,
  mkdir,
  mkdtemp,
  copyFile,
  rm,
} from 'node:fs/promises';
import { createServer } from 'node:http';
import { resolve, extname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { chromium, webkit } from 'playwright';
import ts from 'typescript';
import { checkEditing, checkCsv } from './oracles.mjs';

const root = fileURLToPath(new URL('.', import.meta.url));
const cases = ['editing', 'csv'];
const engineName = process.env.QA_ENGINE || 'chromium';
if (!['chromium', 'webkit'].includes(engineName))
  throw new Error('QA_ENGINE must be chromium or webkit');
const engine = engineName === 'webkit' ? webkit : chromium;
const manifest = JSON.parse(
  await readFile(resolve(root, 'package.json'), 'utf8'),
);
const versions = { node: process.version };
for (const [name, expected] of Object.entries({
  ...manifest.dependencies,
  ...manifest.devDependencies,
})) {
  const installed = JSON.parse(
    await readFile(resolve(root, 'node_modules', name, 'package.json'), 'utf8'),
  ).version;
  assert.equal(installed, expected, `Unexpected ${name} version; run npm ci`);
  versions[name] = installed;
}
async function runTool(path, args, cwd) {
  const result = spawnSync(process.execPath, [resolve(root, path), ...args], {
    cwd,
    encoding: 'utf8',
    timeout: 90_000,
    maxBuffer: 1_000_000,
  });
  if (result.status !== 0 || result.error)
    throw new Error(
      `${result.error?.message ?? result.status}: ${result.stdout ?? ''}\n${result.stderr ?? ''}`,
    );
}

// Serve only this case's built assets. No dev server, proxy or application APIs.
async function serve(directory) {
  const mime = {
    '.html': 'text/html',
    '.js': 'text/javascript',
    '.css': 'text/css',
    '.svg': 'image/svg+xml',
    '.woff2': 'font/woff2',
  };
  const server = createServer(async (req, res) => {
    try {
      const path = resolve(
        directory,
        '.' +
          decodeURIComponent(
            new URL(req.url, 'http://localhost').pathname === '/'
              ? '/index.html'
              : new URL(req.url, 'http://localhost').pathname,
          ),
      );
      if (!path.startsWith(directory + sep) || req.method !== 'GET')
        throw new Error('Invalid request');
      const data = await readFile(path);
      res.writeHead(200, {
        'Content-Type': mime[extname(path)] || 'application/octet-stream',
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

async function evaluate(task, source, label) {
  const record = {
    task,
    label,
    sha256: createHash('sha256').update(source).digest('hex'),
    engine: engineName,
    versions,
    stage: 'contract',
    passed: false,
  };
  let work, server, browser, watchdog;
  try {
    // This is a task dependency rule, NOT a security sandbox. Review code first.
    for (const { fileName } of ts.preProcessFile(source, true, true)
      .importedFiles) {
      assert.equal(
        fileName,
        '@revolist/revogrid',
        `Only Core imports are allowed: ${fileName}`,
      );
    }
    record.stage = 'typecheck';
    await mkdir(resolve(root, '.runs'), { recursive: true });
    work = await mkdtemp(resolve(root, '.runs/case-'));
    for (const file of ['index.html', 'tsconfig.json'])
      await copyFile(resolve(root, file), resolve(work, file));
    await copyFile(resolve(root, `host-${task}.ts`), resolve(work, 'host.ts'));
    await writeFile(resolve(work, 'candidate.ts'), source);
    await runTool(
      'node_modules/typescript/bin/tsc',
      ['--project', 'tsconfig.json'],
      work,
    );
    record.stage = 'build';
    await runTool('node_modules/vite/bin/vite.js', ['build'], work);
    record.stage = 'browser';
    const hosted = await serve(resolve(work, 'dist'));
    server = hosted.server;
    browser = await engine.launch({
      headless: true,
      ...(process.env.QA_BROWSER_PATH
        ? { executablePath: process.env.QA_BROWSER_PATH }
        : {}),
    });
    record.browser = await browser.version();
    watchdog = setTimeout(() => {
      void browser.close().catch(() => {});
    }, 60_000);
    const context = await browser.newContext({
      viewport: { width: 1000, height: 720 },
      serviceWorkers: 'block',
    });
    const errors = [];
    await context.route('**/*', (route) => {
      if (new URL(route.request().url()).origin === hosted.origin)
        return route.continue();
      errors.push('Off-origin request: ' + route.request().url());
      return route.abort();
    });
    const page = await context.newPage();
    page.setDefaultTimeout(7_500);
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('download', () => errors.push('Unexpected download'));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 400)
        errors.push(`${response.status()} ${response.url()}`);
    });
    await page.goto(hosted.origin);
    await (task === 'editing' ? checkEditing(page) : checkCsv(page));
    assert.deepEqual(
      errors,
      [],
      'Browser errors or unexpected network requests',
    );
    record.passed = true;
    record.stage = 'complete';
  } catch (error) {
    record.error = String(error.message).slice(0, 4000);
  } finally {
    clearTimeout(watchdog);
    await browser?.close();
    if (server) await new Promise((resolve) => server.close(resolve));
    if (work) await rm(work, { recursive: true, force: true });
  }
  console.log(JSON.stringify(record));
  return record;
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--self-test') {
  const edit = await readFile(resolve(root, 'references/editing.ts'), 'utf8');
  const csv = await readFile(resolve(root, 'references/csv.ts'), 'utf8');
  const guide = await readFile(
    resolve(root, '../../skills/revogrid/references/csv.md'),
    'utf8',
  );
  const snippet = guide.split('```ts\n')[1]?.split('```')[0];
  assert.ok(snippet, 'Missing CSV example in the Core skill');
  const controls = [
    [
      'csv',
      snippet + '\nexport { readCsv as exportOrders };',
      'published-csv-example',
      'complete',
    ],
    ['editing', edit, 'reference', 'complete'],
    ['csv', csv, 'reference', 'complete'],
    [
      'editing',
      edit.replace(
        "grid.addEventListener('beforeedit'",
        "grid.nonexistentEditMethod('beforeedit'",
      ),
      'hallucinated-api',
      'typecheck',
      'nonexistentEditMethod',
    ],
    [
      'csv',
      csv.replace("'@revolist/revogrid'", "'@revolist/rv-pro-trial'"),
      'wrong-package-tier',
      'contract',
      'Only Core imports',
    ],
    [
      'editing',
      edit.replace(
        /if \(value === undefined\) \{\s*event\.preventDefault\(\);\s*return;\s*\}/,
        'if (value === undefined) return;',
      ),
      'non-atomic-range',
      'browser',
      'Invalid range was not canceled',
    ],
    [
      'editing',
      edit.replace(
        'save({ id: detail.model.id, changes:',
        'save({ id: String(0), changes:',
      ),
      'coordinate-not-id',
      'browser',
      "id: '0'",
    ],
    [
      'editing',
      edit.replace('Number.isFinite(number) && number >= 0', 'number >= 0'),
      'accepts-infinite-quantity',
      'browser',
      'Unexpected quantity on A-30 after rejected Infinity',
    ],
    [
      'csv',
      csv.replace('Promise<string | null>', 'Promise<string | undefined>')
        .replace('return plugin.exportString({', 'return (await plugin.exportString({')
        .replace('  });', '  })) ?? undefined;'),
      'undefined-instead-of-null',
      'typecheck',
      "Type 'string | undefined' is not assignable to type 'string | null'",
    ],
    [
      'csv',
      csv.replace('return plugin.exportString({', 'return (await plugin.exportString({')
        .replace('  });', '  })) ?? "NULL";'),
      'string-instead-of-null',
      'browser',
      'Canceled export must return null',
    ],
    [
      'csv',
      'export async function exportOrders(grid: HTMLRevoGridElement): Promise<string> { return (await grid.getVisibleSource()).map(row => [row.id, row.notes, row.quantity].join(",")).join("\\n"); }',
      'broken-csv',
      'browser',
      'Malformed CSV quoting',
    ],
  ];
  let correct = 0;
  for (const [task, source, label, stage, expectedError] of controls) {
    if (label !== 'reference')
      assert.notEqual(
        source,
        task === 'editing' ? edit : csv,
        `Control mutation did not change ${label}`,
      );
    const record = await evaluate(task, source, label);
    if (
      record.stage === stage &&
      record.passed === (stage === 'complete') &&
      (!expectedError || record.error?.includes(expectedError))
    )
      correct++;
  }
  console.log(
    JSON.stringify({
      engine: engineName,
      controlsPassed: correct,
      total: controls.length,
    }),
  );
  if (correct !== controls.length) process.exitCode = 1;
} else if (
  args.length === 2 &&
  args[0] === '--prompt' &&
  cases.includes(args[1])
) {
  process.stdout.write(
    await readFile(resolve(root, `tasks/${args[1]}.md`), 'utf8'),
  );
} else if (
  args.length === 3 &&
  args[0] === '--reviewed' &&
  cases.includes(args[1])
) {
  const source = await readFile(resolve(args[2]), 'utf8');
  if (Buffer.byteLength(source) > 64_000)
    throw new Error('Candidate exceeds 64 KiB');
  const result = await evaluate(args[1], source, 'reviewed-artifact');
  if (!result.passed) process.exitCode = 1;
} else {
  console.error(
    'Use --self-test, --prompt <editing|csv>, or --reviewed <editing|csv> <reviewed-candidate.ts>',
  );
  process.exitCode = 2;
}
