export const prevent = ['submit'];

export const RULES = {
  name: v => (v.trim() ? '' : 'Enter your name.'),
  email: v => (/^\S+@\S+\.\S+$/.test(v) ? '' : 'Enter a valid email.'),
  password: v => (v.length < 8 ? 'Use at least 8 characters.' : /\d/.test(v) ? '' : 'Add a number.'),
};
const FIELDS = Object.keys(RULES);

// Middleware: derive errors from values after every update, so reducers never
// compute them and they can never be stale. A field shows its error once touched.
export const validate = next => ({
  ...next,
  errors: Object.fromEntries(FIELDS.map(f => [f, next.touched[f] ? RULES[f](next.values[f]) : ''])),
});

export const middleware = [validate];

export const init = () => ({ values: { name: '', email: '', password: '' }, touched: {}, errors: {}, sent: false });

const type = f => (s, e) => ({ ...s, values: { ...s.values, [f]: e.value }, touched: { ...s.touched, [f]: true } });

export const on = {
  'input@name': type('name'),
  'input@email': type('email'),
  'input@password': type('password'),
  // Touch everything; the middleware fills in the errors. Send only if there are none.
  submit: s => {
    const touched = { name: true, email: true, password: true };
    const ok = FIELDS.every(f => !RULES[f](s.values[f]));
    return { ...s, touched, sent: ok };
  },
};

const input = f => s => ({ aria: { invalid: Boolean(s.errors[f]) } });
const error = f => s => ({ text: s.errors[f] ?? '' });

export const view = {
  name: input('name'), nameError: error('name'),
  email: input('email'), emailError: error('email'),
  password: input('password'), passwordError: error('password'),
  done: s => ({ hidden: !s.sent }),
};
