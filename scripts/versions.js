// The version menu in the top bar, shared by the current site (scripts/docs.js)
// and the frozen copies of older versions (scripts/archive.js). A native
// <details>, so it opens and closes without JavaScript.
import { SITE } from '../src/site.js';

export const archivePath = version => `/v/${version}`;

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Menu markup for a page of `current`. On the current site it lists every
 * version; on an archived page it links to the latest docs and the changelog,
 * so old copies never need rewriting when a new version ships.
 */
export function versionMenu(current, chevron) {
  const latest = current === SITE.version;
  const links = latest
    ? [
        `<a href="/" aria-current="true"><span>v${esc(SITE.version)}</span><span class="tag">latest</span></a>`,
        ...SITE.archives.map(v => `<a href="${archivePath(v)}"><span>v${esc(v)}</span></a>`),
      ]
    : [
        `<a href="/"><span>Latest version</span></a>`,
        `<a href="${archivePath(current)}" aria-current="true"><span>v${esc(current)}</span><span class="tag">this copy</span></a>`,
      ];
  return `<details class="versions">
    <summary class="version" aria-label="Version ${esc(current)}. Other versions">v${esc(current)}${chevron}</summary>
    <div class="versions-menu">
      ${links.join('\n      ')}
      <a class="versions-all" href="/reference#changelog"><span>Changelog and all versions</span></a>
    </div>
  </details>`;
}

/** The notice at the top of every archived page. */
export const archiveBanner = version => `<div class="old-version" role="note">
  <p>You are reading the docs for <strong>v${esc(version)}</strong>, an older version of GlyphJs.</p>
  <a href="/">Go to the latest docs</a>
</div>`;
