import { persist, local } from '/node_modules/@traam0/glyphjs/src/persist.js';

// Shared state with reducers and no DOM. Components dispatch `cart/<event>`;
// every component that lists this store in `uses` can read it.
export const name = 'cart';

export const init = () => ({ items: [] });

export const on = {
  'item-added': (s, e) => ({
    ...s,
    items: s.items.some(i => i.id === e.detail.id)
      ? s.items.map(i => (i.id === e.detail.id ? { ...i, qty: i.qty + e.detail.qty } : i))
      : [...s.items, e.detail],
  }),
  'item-removed': (s, e) => ({ ...s, items: s.items.filter(i => i.id !== e.detail.id) }),
  cleared: s => ({ ...s, items: [] }),
};

export const middleware = [persist(local, { key: 'glyph-docs:cart' })];
