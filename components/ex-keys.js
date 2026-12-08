// Every kind of event key in one component. Each reducer appends one line to
// the log: which key matched, and the snapshot field that makes it useful.
export const init = () => ({ log: [] });

const LIMIT = 6;
const note = (s, key, detail) => ({ ...s, log: [`${key.padEnd(15)} ${detail}`, ...s.log].slice(0, LIMIT) });

export const on = {
  'click@btn': (s, e) => note(s, 'click@btn', `targetRef: ${e.targetRef}`),
  'input@field': (s, e) => note(s, 'input@field', `value: ${JSON.stringify(e.value)}`),
  'keydown@field': (s, e) => (e.key === 'Enter' || e.key === 'Escape' ? note(s, 'keydown@field', `key: ${e.key}`) : s),
  'change@opt': (s, e) => note(s, 'change@opt', `checked: ${e.checked}`),
  submit: (s, e) => note(s, 'submit', `form: ${JSON.stringify(e.form)}`),
};

export const prevent = ['submit', 'keydown@field'];

export const view = {
  log: s => ({ text: s.log.length ? s.log.join('\n') : 'Use the controls above.' }),
};
