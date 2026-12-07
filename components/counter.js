export const init = ({ refs, props }) => ({
  count: Number(refs.count.textContent),
  step: Number(props.step ?? 1),
  min: props.min == null ? null : Number(props.min),
});

const change = (state, amount) => {
  const count = state.count + amount * state.step;
  const next = { ...state, count: state.min == null ? count : Math.max(state.min, count) };
  return [next, { emit: 'counter:change', detail: { value: next.count } }];
};

export const on = {
  'click@inc': s => change(s, 1),
  'click@dec': s => change(s, -1),
};

export const view = {
  count: s => ({ text: String(s.count) }),
  dec: s => ({ disabled: s.min != null && s.count <= s.min }),
};
