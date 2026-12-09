// Middleware that adjusts: whatever the reducer produces, the quantity ends
// up a whole number between 1 and the stock. Type 99 or -3 and the field
// snaps back, because when middleware changes a result every view re-runs.
export const init = ({ refs, props }) => ({ qty: Number(refs.qty.value), stock: Number(props.stock), price: Number(props.price) });

export const clamp = (next, prev) => {
  const qty = Math.min(next.stock, Math.max(1, Math.round(Number(next.qty)) || prev.qty));
  return qty === next.qty ? next : { ...next, qty };
};

export const middleware = [clamp];

export const on = {
  'click@dec': s => ({ ...s, qty: s.qty - 1 }),
  'click@inc': s => ({ ...s, qty: s.qty + 1 }),
  'change@qty': (s, e) => ({ ...s, qty: e.value }), // may be "99", "-3" or "abc": middleware decides
};

export const view = {
  qty: s => ({ value: String(s.qty) }),
  dec: s => ({ disabled: s.qty <= 1 }),
  inc: s => ({ disabled: s.qty >= s.stock }),
  total: s => ({ text: `$${(s.qty * s.price).toFixed(2)}` }),
  left: s => ({ text: s.qty >= s.stock ? `Only ${s.stock} in stock` : `${s.stock - s.qty} more available`, class: { warn: s.qty >= s.stock } }),
};
