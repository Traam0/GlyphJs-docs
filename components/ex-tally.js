// A parent that knows its children only through events. Steppers emit
// `stepper:change`; the parent keeps the totals, and "Reset all" sends `reset`
// to each child by ref. The children answer with their own change events.
export const init = ({ root }) => ({
  values: Object.fromEntries(
    [...root.querySelectorAll('[data-name]')].map(n => [n.dataset.name, Number(n.querySelector('output').textContent)]),
  ),
});

export const on = {
  'stepper:change': (s, e) => ({ ...s, values: { ...s.values, [e.detail.name]: e.detail.value } }),
  'click@reset': s => [s, { send: 'adults', event: 'reset' }, { send: 'kids', event: 'reset' }, { send: 'infants', event: 'reset' }],
};

const total = s => Object.values(s.values).reduce((sum, n) => sum + n, 0);

export const view = {
  total: s => ({ text: String(total(s)) }),
  summary: s => ({ text: `Adults ${s.values.adults} · Kids ${s.values.kids} · Infants ${s.values.infants}` }),
};
