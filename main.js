// Docs entry: start GlyphJs, enable smooth scrolling; on the guide page, show live view-run counts.
// Code is highlighted at build time by scripts/docs.js. Not part of the library.
// This site is served as native files with no bundler or import map.
import { start } from '/node_modules/@traam0/glyphjs/src/index.js';

const glyph = start({ base: 'components/' });

// Smooth scrolling for in-page links only, not for landing on a #hash.
addEventListener('load', () => requestAnimationFrame(() => document.documentElement.classList.add('smooth')), { once: true });

const runs = document.getElementById('runs');
if (runs) {
  let last = {};
  setInterval(() => {
    for (const row of runs.children) {
      const ref = row.querySelector('dt').textContent;
      const n = glyph.stats.views[`price-calculator.${ref}`] ?? 0;
      if (n === last[ref]) continue;
      const dd = row.querySelector('dd');
      dd.textContent = String(n);
      if (last[ref] !== undefined) {
        dd.classList.remove('bump');
        void dd.offsetWidth; // restart the animation
        dd.classList.add('bump');
      }
      last = { ...last, [ref]: n };
    }
  }, 150);
}
