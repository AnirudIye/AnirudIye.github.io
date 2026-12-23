// Writes each page's text into its file in dist, so link previews, search engines and visitors
// without JavaScript get it. Runs at the end of `npm run build`; in the browser React replaces it.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { build } from 'vite';

const PAGES = { App: 'index.html', Personal: 'personal/index.html' };

await build({
  logLevel: 'warn',
  build: {
    ssr: true,
    rolldownOptions: { input: Object.keys(PAGES).map(name => `src/${name}.tsx`) },
    outDir: 'node_modules/.prerender',
    copyPublicDir: false
  }
});

// these copies are in dark mode: give light-mode visitors the light screenshots before a dark one loads
const lightShots = `<script>
if (document.documentElement.dataset.theme === 'light')
  for (const img of document.querySelectorAll('[src*="-dark."]')) img.src = img.src.replace('-dark.', '-light.');
</script>`;

for (const [name, path] of Object.entries(PAGES)) {
  const { default: Page } = await import(`../node_modules/.prerender/${name}.js`);
  const file = new URL(`../dist/${path}`, import.meta.url);
  const html = readFileSync(file, 'utf8');
  const root = '<div id="root">';
  assert.equal(html.split(`${root}</div>`).length, 2, `dist/${path} should have one empty root to fill`);
  const page = renderToStaticMarkup(createElement(Page));
  writeFileSync(file, html.replace(root, () => root + page + lightShots));
  console.log(`prerendered ${Math.round(page.length / 1024)} KB into dist/${path}`);
}
