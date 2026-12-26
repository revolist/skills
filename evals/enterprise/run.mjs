import { spawn } from 'node:child_process';
import {
  mkdtempSync,
  mkdirSync,
  writeFileSync,
  copyFileSync,
  existsSync,
  rmSync,
} from 'node:fs';
import { resolve } from 'node:path';
import { once } from 'node:events';
import { check } from './check.mjs';
const [src, ...targets] = process.argv.slice(2);
if (!src) throw Error('Provide a reviewed directory');
mkdirSync('runs', { recursive: true });
const entries = {
  react: [
    'React.tsx',
    "import {createRoot} from 'react-dom/client';import App from './React';createRoot(document.querySelector('app-root')!).render(<App/>)",
  ],
  vue: [
    'Ledger.vue',
    "import {createApp} from 'vue';import App from './Ledger.vue';createApp(App).mount('app-root')",
  ],
  angular: [
    'Queue.ts',
    "import '@angular/compiler';import {bootstrapApplication} from '@angular/platform-browser';import {QueueComponent} from './compiled/Queue.js';bootstrapApplication(QueueComponent)",
  ],
  svelte: [
    'Tickets.svelte',
    "import {mount} from 'svelte';import App from './Tickets.svelte';mount(App,{target:document.querySelector('app-root')!})",
  ],
  next: ['Orders.tsx', ''],
};
for (const key of targets.length ? targets : Object.keys(entries)) {
  if (!Object.hasOwn(entries, key)) throw Error('Unknown framework ' + key);
  const [file, entry] = entries[key],
    dir = mkdtempSync(resolve('runs', key + '-'));
  const next = key === 'next',
    ng = key === 'angular';
  const prefix = { svelte: 'IT-', angular: 'AP-', next: 'SO-' }[key];
  const write = (name, body) => writeFileSync(resolve(dir, name), body);
  const exec = (tool, ...args) =>
    spawn(resolve('node_modules/.bin', tool), args, {
      cwd: dir,
      stdio: ['ignore', 2, 2],
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
    });
  async function run(...args) {
    const p = exec(...args);
    if ((await once(p, 'exit'))[0] !== 0) throw Error(args.join(' '));
  }
  let server,
    stage = 'setup';
  try {
    mkdirSync(dir + '/app', { recursive: true });
    for (const name of [
      file,
      ...(prefix ? ['paging.ts'] : []),
      ...(next ? ['Client.tsx'] : []),
    ])
      if (existsSync(resolve(src, name)))
        copyFileSync(resolve(src, name), resolve(dir, name));
    if (prefix) copyFileSync('service.ts', dir + '/service.ts');
    write(
      'tsconfig.json',
      JSON.stringify({
        compilerOptions: {
          target: 'ES2022',
          module: 'ESNext',
          moduleResolution: 'Bundler',
          jsx: 'react-jsx',
          strict: true,
          skipLibCheck: true,
          experimentalDecorators: true,
          allowSyntheticDefaultImports: true,
          verbatimModuleSyntax: key === 'svelte',
          outDir: 'compiled',
        },
        angularCompilerOptions: { strictTemplates: true },
        include: ['*.ts', '*.vue', '*.tsx', '*.svelte', 'app/*.tsx'],
        exclude: ng ? ['main.tsx'] : [],
      }),
    );
    const css = "import '@revolist/revogrid-pro/styles.css';";
    if (next) {
      write(
        'app/page.tsx',
        "import Orders from '../Orders';export default function Page(){return <Orders/>}",
      );
      write(
        'app/layout.tsx',
        css +
          "export default function Layout({children}:{children:React.ReactNode}){return <html lang='en'><body>{children}</body></html>}",
      );
      write(
        'next.config.mjs',
        'export default {experimental:{cpus:1},webpack(config){config.optimization.minimize=false;return config}}',
      );
    } else {
      write(
        'index.html',
        '<!doctype html><app-root></app-root><script type="module" src="/main.tsx"></script>',
      );
      write('main.tsx', css + entry);
      write(
        'vite.config.mjs',
        (key === 'vue'
          ? "import plugin from '@vitejs/plugin-vue'"
          : key === 'svelte'
            ? "import {svelte as plugin} from '@sveltejs/vite-plugin-svelte'"
            : 'const plugin=()=>null') +
          ';export default {plugins:[plugin()],build:{minify:false,reportCompressedSize:false}}',
      );
    }
    stage = 'types';
    if (ng) await run('ngc', '-p', 'tsconfig.json');
    else if (key === 'svelte')
      await run('svelte-check', '--tsconfig', './tsconfig.json');
    else await run(key === 'vue' ? 'vue-tsc' : 'tsc', '--noEmit');
    stage = 'build';
    if (next) await run('next', 'build', '--webpack');
    else await run('vite', 'build');
    stage = 'browser';
    const port = String(
      Number(process.env.PORT || 4321) + Object.keys(entries).indexOf(key),
    );
    server = next
      ? exec('next', 'start', '-H', '127.0.0.1', '-p', port)
      : exec(
          'vite',
          'preview',
          '--host',
          '127.0.0.1',
          '--port',
          port,
          '--strictPort',
        );
    await check(key, prefix, 'http://127.0.0.1:' + port, server);
    console.log(JSON.stringify({ key, passed: true }));
  } catch (e) {
    console.error(e);
    console.log(
      JSON.stringify({
        key,
        passed: false,
        stage,
        error: e.message.slice(0, 200),
      }),
    );
    process.exitCode = 1;
  } finally {
    if (server && server.exitCode === null && !server.signalCode) {
      const stopped = once(server, 'exit');
      server.kill();
      await stopped;
    }
    rmSync(dir, { recursive: true, force: true });
  }
}
