import { persist, local } from '/node_modules/@traam0/glyphjs/src/persist.js';

// Theme switcher: auto → light → dark. The choice is saved in localStorage.
// docs/boot.js applies the saved choice before first paint; this component
// owns it after mount. Icon and label follow the shell's data-mode in CSS.
export const MODES = { auto: 'light', light: 'dark', dark: 'auto' };
const LABEL = { auto: 'Auto', light: 'Light', dark: 'Dark' };

export const init = () => ({ mode: 'auto' });

export const middleware = [
  (next, prev) => (next.mode in MODES ? next : prev),
  persist(local, { key: 'glyph-docs:theme', pick: ['mode'] }),
];

export const on = {
  'click@toggle': s => ({ ...s, mode: MODES[s.mode] }),
};

export const view = {
  shell: s => ({ attrs: { 'data-theme': s.mode === 'auto' ? null : s.mode, 'data-mode': s.mode } }),
  toggle: s => ({ aria: { label: `Theme: ${LABEL[s.mode]}. Switch to ${LABEL[MODES[s.mode]]}` } }),
};
