// The docs site is generated and committed; this fails when a page is stale.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { build, highlight } from '../scripts/docs.js';

test('generated docs pages are up to date (run npm run docs)', () => {
  for (const { file, html } of build()) {
    const url = new URL(`../${file}`, import.meta.url);
    assert.ok(existsSync(url), `${file} is missing`);
    assert.equal(readFileSync(url, 'utf8'), html, `${file} is out of date`);
  }
});

test('highlight escapes markup', () => {
  assert.equal(highlight('a < b', 'js'), 'a &lt; b');
  assert.equal(highlight("'<x>'", 'js'), '<span class="tok-str">\'&lt;x&gt;\'</span>');
});

test('every page has a unique, search-friendly title and description, and one h1', () => {
  const pages = build().filter(f => f.file.endsWith('.html'));
  const titles = new Set(), descs = new Set();
  for (const { file, html } of pages) {
    const title = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const desc = html.match(/<meta name="description" content="([^"]*)">/)?.[1];
    assert.ok(title && title.length <= 60, `${file}: title missing or over 60 characters`);
    assert.ok(desc && desc.length >= 50 && desc.length <= 160, `${file}: description must be 50–160 characters`);
    assert.equal(html.match(/<h1[\s>]/g)?.length, 1, `${file}: needs exactly one h1`);
    assert.ok(/<meta property="og:title"/.test(html), `${file}: missing og:title`);
    for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
    titles.add(title); descs.add(desc);
  }
  assert.equal(titles.size, pages.length, 'titles must be unique');
  assert.equal(descs.size, pages.length, 'descriptions must be unique');
});
