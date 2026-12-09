import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const site = resolve(fileURLToPath(new URL('..', import.meta.url)));
const lib = resolve(process.env.GLYPHJS_SRC ?? join(site, '..', 'glyphJs', 'src'));
const port = Number(process.env.PORT ?? 8080);
const slow = process.argv.includes('--slow');
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.txt': 'text/plain; charset=utf-8',
};
const csp = "default-src 'self'; script-src 'self'; style-src 'self'; object-src 'none'; base-uri 'self'";

const locate = path => {
  const [base, rest] = path.startsWith('/lib/') ? [lib, path.slice(5)] : [site, path];
  const file = join(base, rest);
  return file === base || file.startsWith(base + sep) ? file : null;
};

createServer(async (req, res) => {
  let path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  if (path.endsWith('.html')) return res.writeHead(308, { location: path.replace(/(?:^|\/)index\.html$/, '/').replace(/\.html$/, '') }).end();
  if (path.endsWith('/')) path += 'index.html';
  else if (existsSync(join(site, path, 'index.html'))) path += '/index.html'; // /v/0.1.0 is a directory, though it looks like it has an extension
  else if (!extname(path)) path += '.html';
  const file = locate(path);
  if (!file) return res.writeHead(403).end('Forbidden');
  try {
    const body = await readFile(file);
    if (slow && path.includes('/components/')) await new Promise(r => setTimeout(r, 1500));
    res.writeHead(200, {
      'content-type': types[extname(file)] ?? 'application/octet-stream',
      'content-security-policy': csp,
      'cache-control': 'no-store',
    });
    res.end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`GlyphJs docs: http://localhost:${port}/ (library from ${lib})`));
