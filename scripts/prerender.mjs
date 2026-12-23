// Writes the page's text into dist/index.html, so link previews, search engines and visitors
// without JavaScript get it. Runs at the end of `npm run build`; in the browser React replaces it.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';

await build({ logLevel: 'warn', build: { ssr: 'src/App.tsx', outDir: 'node_modules/.prerender', copyPublicDir: false } });
const { default: App } = await import('../node_modules/.prerender/App.js');

const file = new URL('../dist/index.html', import.meta.url);
const html = readFileSync(file, 'utf8');
const root = '<div id="root">';
assert.equal(html.split(`${root}</div>`).length, 2, 'dist/index.html should have one empty root to fill');
const page = renderToStaticMarkup(createElement(App));
// this copy is in dark mode: give light-mode visitors the light screenshots before a dark one loads
const lightShots = `<script>
if (document.documentElement.dataset.theme === 'light')
  for (const img of document.images) img.src = img.src.replace('-dark.', '-light.');
</script>`;
writeFileSync(file, html.replace(root, () => root + page + lightShots));
console.log(`prerendered ${Math.round(page.length / 1024)} KB into dist/index.html`);
