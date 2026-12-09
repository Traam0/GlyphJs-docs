import { persist, local } from '/node_modules/@traam0/glyphjs/src/persist.js';

// Theme switcher: twilight → light → dark. Twilight is a mid-tone palette,
// the same on every device. A saved "auto" from older versions of this site
// is refused by the guard below, so it falls back to twilight. The choice is
// saved in localStorage. docs/boot.js applies the saved choice before first paint; this component
// owns it after mount. Icon and label follow the shell's data-mode in CSS.
export const MODES = { twilight: 'light', light: 'dark', dark: 'twilight' };
const LABEL = { twilight: 'Twilight', light: 'Light', dark: 'Dark' };

export const init = () => ({ mode: 'twilight' });

export const middleware = [
  (next, prev) => (next.mode in MODES ? next : prev),
  persist(local, { key: 'glyph-docs:theme', pick: ['mode'] }),
];

export const on = {
  'click@toggle': s => ({ ...s, mode: MODES[s.mode] }),
};

export const view = {
  shell: s => ({ attrs: { 'data-theme': s.mode === 'twilight' ? null : s.mode, 'data-mode': s.mode } }),
  toggle: s => ({ aria: { label: `Theme: ${LABEL[s.mode]}. Switch to ${LABEL[MODES[s.mode]]}` } }),
};
