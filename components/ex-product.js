import * as cart from '../stores/ex-cart.js';

// One reducer, three destinations: the nested stepper told us the quantity
// (child event), the cart store gets the item (dispatch), and the stepper is
// sent back to 1 (send).
export const uses = [cart];

export const init = ({ props }) => ({ id: props.id, name: props.name, price: Number(props.price), qty: 1, added: 0 });

export const on = {
  'stepper:change': (s, e) => ({ ...s, qty: e.detail.value }),
  'click@add': s => [
    { ...s, added: s.added + s.qty },
    { dispatch: 'cart/item-added', detail: { id: s.id, name: s.name, price: s.price, qty: s.qty } },
    { send: 'qty', event: 'reset' },
  ],
};

export const view = {
  added: s => ({ text: `${s.added} added`, hidden: s.added === 0 }),
};
