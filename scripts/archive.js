// Freezes a built copy of the site as an older version, served at /v/<version>.
//
//   node scripts/archive.js <version> <built-dist-dir>
//
// Build the old version first (check out its commit, npm install, npm run build),
// then point this at that dist/. The copy keeps its own pages, components and
// library, so its examples keep running the version they were written for.
// Paths are rewritten to live under /v/<version>/, each page gets the version
// menu and an old-version notice, and it asks search engines not to index it
// (its canonical links already point at the latest pages).
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { extname, join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { archivePath, archiveBanner, versionMenu } from './versions.js';

const [version, from] = process.argv.slice(2);
if (!/^\d+\.\d+\.\d+$/.test(version ?? '') || !from || !existsSync(join(from, 'index.html'))) {
  console.error('Usage: node scripts/archive.js <version> <built-dist-dir>');
  process.exit(1);
}

const root = fileURLToPath(new URL('../', import.meta.url));
const dest = join(root, 'v', version);
const base = archivePath(version);
const library = join(from, 'node_modules', '@traam0', 'glyphjs', 'src');
const chevron = readFileSync(join(root, 'icons', 'chevron-down.svg'), 'utf8').trim()
  .replace('<svg xmlns="http://www.w3.org/2000/svg"', '<svg class="icon icon-chevron-down" aria-hidden="true" focusable="false"');

const external = url => /^(?:[a-z]+:|\/\/|#)/i.test(url);
const moved = url => (external(url) ? url : url === '/' ? base : url.startsWith('/') ? `${base}${url}` : `${base}/${url}`);

/** Pages: every href and src moves under the archive, plus menu, notice and noindex. */
const page = html => html
  .replace(/\s(href|src)="([^"]*)"/g, (all, attr, url) => ` ${attr}="${moved(url)}"`)
  .replace(/<span class="version">[^<]*<\/span>|<details class="versions">[\s\S]*?<\/details>/, versionMenu(version, chevron))
  .replace(/(<div class="backdrop" aria-hidden="true"><\/div>)/, `$1\n${archiveBanner(version)}`)
  .replace(/(<link rel="stylesheet" href="[^"]*docs\.css">)/, '$1\n<link rel="stylesheet" href="/versions.css">\n<meta name="robots" content="noindex">')
  .replace(/<link rel="stylesheet" href="\/v\/[^"]*\/versions\.css">\n?/, '');

/** Scripts: absolute imports and fetches, and the component base, move under the archive. */
const script = js => js
  .replace(/(['"`])\/node_modules\/@traam0\/glyphjs\/src\//g, `$1${base}/glyphjs/`)
  .replace(/(['"`])\/(data|components|stores|icons)\//g, `$1${base}/$2/`)
  .replace(/base:\s*(['"])components\/\1/, `base: '${base}/components/'`);

const walk = dir => readdirSync(dir).flatMap(name => {
  const path = join(dir, name);
  return statSync(path).isDirectory() ? walk(path) : [path];
});

rmSync(dest, { recursive: true, force: true });
cpSync(from, dest, { recursive: true, filter: src => !relative(from, src).split(sep).includes('node_modules') });
if (existsSync(library)) cpSync(library, join(dest, 'glyphjs'), { recursive: true });

for (const file of walk(dest)) {
  const rel = relative(dest, file);
  if (rel.startsWith(`glyphjs${sep}`)) continue;
  if (['robots.txt', 'sitemap.xml', 'social.png'].includes(rel)) { rmSync(file); continue; }
  const ext = extname(file);
  if (ext === '.html') writeFileSync(file, page(readFileSync(file, 'utf8')));
  else if (ext === '.js') writeFileSync(file, script(readFileSync(file, 'utf8')));
}

console.log(`Archived v${version} into v/${version}/ (served at ${base})`);
