// Middleware that rejects, with an explanation: an order can only move along
// allowed transitions. An illegal jump keeps the previous status and sets a
// note instead, so the rejection is visible.
export const FLOW = {
  cart: ['paid', 'cancelled'],
  paid: ['shipped', 'refunded'],
  shipped: ['delivered'],
  delivered: ['refunded'],
  cancelled: [],
  refunded: [],
};

export const guard = (next, prev, e, key) => {
  if (key === 'click@reset' || next.status === prev.status) return next;
  if (FLOW[prev.status].includes(next.status)) return { ...next, note: '', history: [...prev.history, next.status] };
  return { ...prev, note: `Can’t go from “${prev.status}” to “${next.status}”.` };
};

export const middleware = [guard];

const START = { status: 'cart', note: '', history: ['cart'] };
export const init = () => START;

export const on = {
  'click@go': (s, e) => ({ ...s, status: e.itemKey }), // reducers stay naive: middleware owns the rules
  'click@reset': () => START,
};

const STEPS = ['cart', 'paid', 'shipped', 'delivered'];

export const view = {
  status: s => ({ text: s.status, attrs: { 'data-status': s.status } }),
  note: s => ({ text: s.note, hidden: !s.note }),
  actions: s => ({
    list: { items: Object.keys(FLOW).filter(k => k !== 'cart'), key: k => k, item: k => ({ go: { class: { allowed: FLOW[s.status].includes(k) } } }) },
  }),
  steps: s => ({
    list: { items: STEPS, key: k => k, item: k => ({ step: { class: { done: s.history.includes(k), now: s.status === k } } }) },
  }),
};
