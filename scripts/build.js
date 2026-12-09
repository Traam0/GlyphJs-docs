// Assembles the deployable site into dist/: the pages and assets, plus the
// installed library at the path main.js imports it from.
import { cpSync, existsSync, mkdirSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const path = p => fileURLToPath(new URL(p, root));
const dist = path('dist/');

const site = [
  'index.html', 'guide.html', 'reference.html', 'examples.html', 'why.html',
  'docs.css', 'versions.css', 'main.js', 'boot.js', 'logo.svg', 'grain.svg', 'robots.txt', 'sitemap.xml', 'social.png',
  'components', 'stores', 'data', 'icons',
  'v', // frozen copies of older versions, made by scripts/archive.js
];
const library = 'node_modules/@traam0/glyphjs/src';

if (!existsSync(path(library))) {
  console.error('Missing @traam0/glyphjs. Run `npm install` first.');
  process.exit(1);
}

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist, { recursive: true });
for (const entry of site) cpSync(path(entry), `${dist}${entry}`, { recursive: true });
cpSync(path(library), `${dist}${library}`, { recursive: true });

console.log(`Built ${site.length} entries and the library into dist/`);
