import * as cart from '../stores/ex-cart.js';

// No state of its own: a view over the store. It re-runs only when the
// quantities it reads change.
export const uses = [cart];

export const view = {
  count: (s, { cart }) => ({ text: String(cart.items.reduce((n, i) => n + i.qty, 0)) }),
};
