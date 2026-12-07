import { persist, local } from '/node_modules/@traam0/glyphjs/src/persist.js';

// Middleware that persists: `persist` saves the picked fields after every
// commit and restores them on mount, through the other middleware first.
// Type something, reload the page, and it is still here.
const MAX = 280;

export const middleware = [
  (next) => (next.text.length > MAX ? { ...next, text: next.text.slice(0, MAX) } : next), // restored data is checked too
  persist(local, { key: 'glyph-docs:draft', pick: ['text'] }),
];

export const init = ({ refs }) => ({ text: refs.text.value });

export const on = {
  'input@text': (s, e) => ({ ...s, text: e.value }),
  'click@clear': s => ({ ...s, text: '' }),
};

export const view = {
  text: s => ({ value: s.text }),
  saved: s => ({ text: s.text ? `Saved in this browser · ${s.text.length}/${MAX}` : 'Nothing saved yet' }),
  clear: s => ({ disabled: !s.text }),
};
