import * as cart from '../stores/ex-cart.js';

export const uses = [cart];

export const on = {
  'click@remove': (s, e) => [s, { dispatch: 'cart/item-removed', detail: { id: e.itemKey } }],
  'click@clear': s => [s, { dispatch: 'cart/cleared' }],
};

const money = n => `$${n.toFixed(2)}`;
const total = items => items.reduce((sum, i) => sum + i.price * i.qty, 0);

export const view = {
  lines: (s, { cart }) => ({
    list: {
      items: cart.items,
      key: i => i.id,
      template: 'line',
      item: i => ({ name: { text: i.name }, qty: { text: `x ${i.qty}` }, price: { text: money(i.price * i.qty) } }),
    },
  }),
  empty: (s, { cart }) => ({ hidden: cart.items.length > 0 }),
  total: (s, { cart }) => ({ text: money(total(cart.items)) }),
  clear: (s, { cart }) => ({ disabled: cart.items.length === 0 }),
};
