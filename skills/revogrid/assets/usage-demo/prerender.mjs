import { readFile, writeFile } from 'node:fs/promises';
import { renderApp } from './.server/server.js';

const path = new URL('./dist/index.html', import.meta.url);
const html = await readFile(path, 'utf8');
if (!html.includes('<!--app-html-->')) {
  throw new Error('Missing prerender marker');
}
await writeFile(path, html.replace('<!--app-html-->', renderApp()));
