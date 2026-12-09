// Builds the docs site: docs/index.html from docs/src/pages/index.html, and the
// long pages (guide, reference, why) from docs/src/sections/<slug>.html.
// Zero dependencies. Output is plain static HTML (works without JS) and is
// committed, so the site needs no build to be served.
//
//   node scripts/docs.js           write the pages
//   node scripts/docs.js --check   exit 1 if any page is out of date
//
// Content files may use <code-block file="x.js" lang="js">raw code</code-block>;
// the code is escaped and syntax-highlighted here, not in the browser.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { PAGES, SECTIONS, SITE } from '../src/site.js';
import { versionMenu } from './versions.js';

const docs = new URL('../', import.meta.url);
const read = p => readFileSync(new URL(p, docs), 'utf8').replace(/\r\n?/g, '\n');
/** An icon from docs/icons/, inlined so it inherits the text colour. */
function icon(name) {
  return read(`icons/${name}.svg`).trim().replace('<svg xmlns="http://www.w3.org/2000/svg"', `<svg class="icon icon-${name}" aria-hidden="true" focusable="false"`);
}

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// ------------------------------------------------------------ highlighting

const RULES = {
  js: [
    ['com', /\/\/[^\n]*|\/\*[\s\S]*?\*\//y],
    ['str', /'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/y],
    ['kw', /\b(?:import|export|from|const|let|var|function|return|async|await|new|if|else|for|of|in|typeof|throw|try|catch|null|undefined|true|false)\b/y],
    ['num', /\b\d+(?:\.\d+)?\b/y],
    ['fn', /[A-Za-z_$][\w$]*(?=\s*\()/y],
    ['pun', /=>|[{}()[\];,]/y],
  ],
  html: [
    ['com', /<!--[\s\S]*?-->/y],
    ['tag', /<\/?[\w-]+|\/?>/y],
    ['attr', /[\w-]+(?==)/y],
    ['str', /"[^"]*"/y],
  ],
  sh: [['com', /#[^\n]*/y], ['kw', /\b(?:npm|node|npx)\b/y]],
};

export function highlight(src, lang) {
  const rules = RULES[lang] ?? [];
  let out = '', plain = '';
  for (let i = 0; i < src.length;) {
    let hit = null;
    for (const [cls, re] of rules) {
      re.lastIndex = i;
      const m = re.exec(src);
      if (m?.[0]) { hit = [cls, m[0]]; break; }
    }
    if (!hit) { plain += src[i++]; continue; }
    out += esc(plain) + `<span class="tok-${hit[0]}">${esc(hit[1])}</span>`;
    plain = '';
    i += hit[1].length;
  }
  return out + esc(plain);
}

const attr = (attrs, name) => attrs.match(new RegExp(`${name}="([^"]*)"`))?.[1];

const figure = (code, lang, file, extra = '') => `<figure data-c="code" class="code ${extra}">
<figcaption><span class="file">${esc(file ?? lang)}</span><button data-ref="copy" type="button" class="copy">${icon('copy')}${icon('check')}<span data-ref="copyLabel">Copy</span></button></figcaption>
<pre data-ref="src"><code class="lang-${lang}">${highlight(code.replace(/\s+$/, ''), lang)}</code></pre>
</figure>`;

// <code-block src="components/x.js"></code-block> shows a file from docs/, so
// the code on the page is the code that runs.
const codeBlocks = html => html.replace(/<code-block([^>]*)>\n?([\s\S]*?)\n?<\/code-block>/g, (_, attrs, body) => {
  const src = attr(attrs, 'src');
  return figure(src ? read(src) : body, attr(attrs, 'lang') ?? 'js', attr(attrs, 'file') ?? src, attr(attrs, 'class') ?? '');
});

/** Remove the common indentation of a block of markup. */
const dedent = text => {
  const lines = text.replace(/^\n+|\s+$/g, '').split('\n');
  const pad = Math.min(...lines.filter(l => l.trim()).map(l => l.match(/^ */)[0].length));
  return lines.map(l => l.slice(pad)).join('\n');
};

// <live-example name="ex-x">markup</live-example> renders the markup live, then
// a tabbed code panel with the component (docs/components/ex-x.js) and that markup.
const liveExamples = html => html.replace(/<live-example name="([\w-]+)"(?: label="([^"]*)")?>([\s\S]*?)<\/live-example>/g, (_, name, label, markup) => {
  const file = `components/${name}.js`;
  return `<figure class="example">
<div class="example-live">
<p class="example-tag"><span class="pulse"></span>${esc(label ?? 'Live')}</p>
${markup.trim()}
</div>
<div data-c="tabs" data-load="eager" class="example-code">
<div class="tabs" role="tablist" data-ref="tablist" hidden><button type="button" role="tab" data-ref="tab" data-key="js" aria-selected="true">${file}</button><button type="button" role="tab" data-ref="tab" data-key="html" aria-selected="false" tabindex="-1">markup.html</button></div>
<div class="tab-panels" data-ref="panels">
<div role="tabpanel" data-ref="panel" data-key="js">${figure(read(file), 'js', file)}</div>
<div role="tabpanel" data-ref="panel" data-key="html">${figure(dedent(markup).replace(/<glyph-icon name="([\w-]+)"><\/glyph-icon>/g, '<svg class="icon" aria-hidden="true">…$1 icon…</svg>'), 'html', 'markup.html')}</div>
</div>
</div>
</figure>`;
});

// ------------------------------------------------------------ page parts

const mark = read('src/mark.svg').trim();
const flow = read('src/flow.html').trim();
const longPages = PAGES.filter(p => p.groups);
const pageOf = Object.fromEntries(SECTIONS.map(s => [s.slug, s.page]));

const slugify = s => s.toLowerCase().replace(/<[^>]+>/g, '').replace(/&[a-z]+;/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** Section links written as "views.html" or "views.html#x" point at the page that holds the section. */
const relink = (html, here) => html.replace(/href="([a-z0-9-]+)\.html(?:#([a-z0-9-]+))?"/g, (all, slug, frag) => {
  const page = pageOf[slug];
  if (!page) return PAGES.some(p => p.slug === slug) ? `href="${slug === 'index' ? '/' : `/${slug}`}${frag ? `#${frag}` : ''}"` : all;
  const target = frag ? `${slug}-${frag}` : slug;
  return `href="${page === here ? '' : `/${page}`}#${target}"`;
});

// On phones only the start of a long label shows ("Why"); the rest stays for screen readers.
const navLabel = p => (p.navShort ? `${p.navShort}<span class="nav-extra">${p.nav.slice(p.navShort.length)}</span>` : p.nav);

const header = page => `<header class="topbar">
  <a class="brand" href="/" aria-label="GlyphJs home">${mark}<span class="wordmark">GlyphJs</span></a>
  ${versionMenu(SITE.version, icon('chevron-down'))}
  <nav class="top-links" aria-label="Site">
${PAGES.filter(p => !p.home).map(p => `    <a href="/${p.slug}"${p === page ? ' aria-current="page"' : ''}>${navLabel(p)}</a>`).join('\n')}
  </nav>
  <button class="theme-toggle" data-ref="toggle" type="button" aria-label="Theme">
    <span class="theme-icon" aria-hidden="true">${icon('theme-twilight')}${icon('theme-light')}${icon('theme-dark')}</span>
    <span class="theme-label"><span class="l-twilight">Twilight</span><span class="l-light">Light</span><span class="l-dark">Dark</span></span>
  </button>
</header>`;

const sidebar = page => `<nav data-c="toc" data-load="eager" class="toc" aria-label="${esc(page.title)} sections">
  <button class="menu-toggle" data-ref="menu" type="button" aria-expanded="false"><span data-ref="menuLabel">Sections</span>${icon('chevron-down')}</button>
  <div class="toc-body collapsed" data-ref="panel">
    <label class="search">
      <span class="sr-only">Filter sections</span>
      <span class="search-field">
        ${icon('search')}
        <input data-ref="query" type="search" placeholder="Filter ${esc(page.title.toLowerCase())}" autocomplete="off">
        <kbd aria-hidden="true">/</kbd>
      </span>
    </label>
    <div class="toc-track">
    <span class="toc-indicator" data-ref="indicator" aria-hidden="true"></span>
    <div class="toc-groups" data-ref="groups">
${page.groups.map((g, i) => `      <div class="toc-group" data-ref="group" data-key="g${i}">
        <p class="toc-title" data-ref="title">${esc(g.title)}</p>
        <ul data-ref="links">
${g.sections.map(s => `          <li data-key="${s.slug}" data-words="${esc(s.words ?? '')}"><a data-ref="link" href="#${s.slug}">${esc(s.title)}</a></li>`).join('\n')}
        </ul>
      </div>`).join('\n')}
    </div>
    </div>
    <p class="toc-none" data-ref="none" hidden>No section matches. <kbd>Esc</kbd> clears.</p>
    <template data-template="group"><div class="toc-group" data-ref="group"><p class="toc-title" data-ref="title"></p><ul data-ref="links"></ul></div></template>
    <template data-template="link"><li><a data-ref="link"></a></li></template>
  </div>
</nav>`;

/** Demote headings (h3→h4, h2→h3) and give each subsection heading an id. */
function subheadings(html, section) {
  const found = [];
  const out = html
    .replace(/<(\/?)h3>/g, '<$1h4>')
    .replace(/<h2>([\s\S]*?)<\/h2>/g, (_, text) => {
      const id = `${section.slug}-${slugify(text)}`;
      found.push({ id, text: text.replace(/<[^>]+>/g, ''), section });
      return `<h3 id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">${icon('link')}</a>${text}</h3>`;
    });
  return { html: out, found };
}

const outline = items => `<nav data-c="outline" data-load="idle" class="outline" aria-label="In this section">
  <p class="rail-title" data-ref="title">In this section</p>
  <ul data-ref="items">
${items.map(h => `    <li data-key="${h.id}" data-section="${h.section.slug}"><a data-ref="link" href="#${h.id}">${esc(h.text)}</a></li>`).join('\n')}
  </ul>
  <template data-template="item"><li><a data-ref="link"></a></li></template>
</nav>`;

function pager(page) {
  const i = longPages.indexOf(page);
  const prev = longPages[i - 1], next = longPages[i + 1];
  const link = (p, dir) => p ? `<a class="pager-${dir}" href="/${p.slug}"><span>${dir === 'prev' ? `${icon('arrow-left')}Previous` : `Next${icon('arrow-right')}`}</span>${esc(p.title)}</a>` : '<span></span>';
  return `<nav class="pager" aria-label="Pages">${link(prev, 'prev')}${link(next, 'next')}</nav>`;
}

const expand = html => codeBlocks(liveExamples(html)).replace(/<glyph-mark><\/glyph-mark>/g, mark).replace(/<glyph-flow><\/glyph-flow>/g, flow).replace(/<glyph-icon name="([\w-]+)"><\/glyph-icon>/g, (_, n) => icon(n));

function longBody(page) {
  const all = [];
  const sections = page.groups.flatMap(g => g.sections.map(s => {
    const { html, found } = subheadings(relink(expand(read(`src/sections/${s.slug}.html`).trim()), page.slug), s);
    all.push(...found);
    return `<section id="${s.slug}" class="doc-section" aria-labelledby="${s.slug}-title">
<header class="section-head">
<p class="crumb">${esc(g.title)}</p>
<h2 id="${s.slug}-title"><a class="anchor" href="#${s.slug}" aria-hidden="true" tabindex="-1">${icon('link')}</a>${esc(s.title)}</h2>
<p class="lead">${esc(s.lead)}</p>
</header>
${html}
</section>`;
  }));
  return `<div class="layout">
<aside class="sidebar">
${sidebar(page)}
</aside>
<main class="page" id="content">
<header class="page-head">
<h1>${esc(page.title)}</h1>
<p class="lead">${esc(page.lead)}</p>
</header>
<article class="prose">
${sections.join('\n\n')}
${pager(page)}
</article>
</main>
<aside class="rail">
${outline(all)}
</aside>
</div>`;
}

// ------------------------------------------------------------------- SEO

const pageFile = page => (page.home ? '' : page.slug);
/** Absolute URL for a docs path, or null when SITE.url isn't set. */
const abs = path => (SITE.url ? new URL(path, SITE.url).href : null);
const titleOf = page => page.seoTitle ?? (page.home ? `${SITE.name}: ${SITE.tagline}` : `${page.title} · ${SITE.name}`);
const descOf = page => page.description ?? page.lead;
// JSON inside <script> must not be able to close the element.
const ldJson = data => JSON.stringify(data).replace(/</g, '\u003c');

function structured(page) {
  const site = { '@type': 'WebSite', name: SITE.name, description: SITE.tagline, ...(SITE.url && { url: SITE.url }) };
  if (page.home) {
    return [
      { '@context': 'https://schema.org', ...site },
      {
        '@context': 'https://schema.org', '@type': 'SoftwareSourceCode', name: SITE.name, description: descOf(page),
        programmingLanguage: 'JavaScript', runtimePlatform: 'Web browser', ...(SITE.url && { url: SITE.url }),
      },
    ];
  }
  const crumb = (name, path, i) => ({ '@type': 'ListItem', position: i, name, item: abs(path) });
  return [
    {
      '@context': 'https://schema.org', '@type': 'TechArticle', headline: page.title, description: descOf(page),
      isPartOf: site, ...(abs(pageFile(page)) && { url: abs(pageFile(page)) }),
      about: { '@type': 'SoftwareSourceCode', name: SITE.name, programmingLanguage: 'JavaScript' },
    },
    // Breadcrumb items need URLs, so they exist only once SITE.url is set.
    SITE.url && { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [crumb(SITE.name, '', 1), crumb(page.title, pageFile(page), 2)] },
  ].filter(Boolean);
}

function seoHead(page) {
  const url = abs(pageFile(page));
  const image = SITE.image && (abs(SITE.image) ?? SITE.image);
  const tags = [
    url && `<link rel="canonical" href="${esc(url)}">`,
    `<meta name="theme-color" content="${SITE.themeColor}">`,
    `<meta property="og:type" content="${page.home ? 'website' : 'article'}">`,
    `<meta property="og:site_name" content="${esc(SITE.name)}">`,
    `<meta property="og:title" content="${esc(titleOf(page))}">`,
    `<meta property="og:description" content="${esc(descOf(page))}">`,
    url && `<meta property="og:url" content="${esc(url)}">`,
    image && `<meta property="og:image" content="${esc(image)}">`,
    image && '<meta property="og:image:width" content="1200">',
    image && '<meta property="og:image:height" content="630">',
    image && SITE.imageAlt && `<meta property="og:image:alt" content="${esc(SITE.imageAlt)}">`,
    `<meta name="twitter:card" content="${image ? 'summary_large_image' : 'summary'}">`,
    image && `<meta name="twitter:image" content="${esc(image)}">`,
    ...structured(page).map(d => `<script type="application/ld+json">${ldJson(d)}</script>`),
  ];
  return tags.filter(Boolean).join('\n');
}

/** robots.txt always; sitemap.xml only when the site URL is known. */
function crawlFiles() {
  const robots = `User-agent: *\nAllow: /\n${SITE.url ? `\nSitemap: ${abs('sitemap.xml')}\n` : ''}`;
  const files = [{ file: 'robots.txt', html: robots }];
  if (SITE.url) {
    const urls = PAGES.map(p => `  <url><loc>${esc(abs(pageFile(p)))}</loc></url>`).join('\n');
    files.push({ file: 'sitemap.xml', html: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
  }
  return files;
}

const layout = (page, content) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self'; object-src 'none'; base-uri 'self'">
<meta name="description" content="${esc(descOf(page))}">
<meta name="color-scheme" content="dark light">
<title>${esc(titleOf(page))}</title>
${seoHead(page)}
<link rel="icon" href="logo.svg" type="image/svg+xml">
<link rel="stylesheet" href="docs.css">
<link rel="stylesheet" href="versions.css">
<script type="module" src="main.js"></script>
</head>
<body class="${page.home ? 'is-home' : 'is-doc'}">
<!-- Generated by scripts/docs.js from docs/src. Edit the sources, then run npm run docs. -->
<div data-c="theme" data-load="eager">
<div class="shell" data-ref="shell">
<script src="boot.js"></script>
<div class="backdrop" aria-hidden="true"></div>
${header(page)}
${content}
<footer class="foot">
  <span class="foot-mark">${mark}</span>
  <p>GlyphJs. Zero dependencies, no build step for the library. This site is built with GlyphJs.</p>
  <p class="foot-versions">Docs for v${SITE.version} · <a href="/reference#changelog">Changelog</a>${SITE.archives.map(v => ` · <a href="/v/${v}">v${v}</a>`).join('')}</p>
</footer>
</div>
</div>
</body>
</html>
`;

/** Every page as { file, html }. */
export function build() {
  return PAGES.map(page => ({
    file: `${page.slug}.html`,
    html: layout(page, page.home
      ? `<main class="home">\n${relink(expand(read('src/pages/index.html').trim()), 'index')}\n</main>`
      : longBody(page)),
  })).concat(crawlFiles());
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const check = process.argv.includes('--check');
  let stale = 0;
  for (const { file, html } of build()) {
    const url = new URL(file, docs);
    const same = existsSync(url) && readFileSync(url, 'utf8') === html;
    if (same) continue;
    stale++;
    if (check) console.log(`out of date: ${file}`);
    else writeFileSync(url, html);
  }
  if (check && stale) { console.log('Run npm run docs.'); process.exit(1); }
  console.log(check ? 'docs are up to date' : `docs: ${stale} file(s) written`);
}
