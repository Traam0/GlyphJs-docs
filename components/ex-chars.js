// Derived values: state holds only the text; everything else is computed
// in views, so it can never get out of step.
export const init = ({ refs, props }) => ({ text: refs.input.value, max: Number(props.max ?? 140) });

export const on = {
  'input@input': (s, e) => ({ ...s, text: e.value }),
};

export const left = s => s.max - s.text.length;

export const view = {
  count: s => ({ text: `${left(s)} characters left`, class: { warn: left(s) <= 20, over: left(s) < 0 } }),
  input: s => ({ aria: { invalid: left(s) < 0 } }),
  meter: s => ({ style: { '--fill': `${Math.min(100, (s.text.length / s.max) * 100)}%` }, class: { over: left(s) < 0 } }),
  post: s => ({ disabled: !s.text.trim() || left(s) < 0 }),
};
