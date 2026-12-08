// A reusable child. It owns its value, reports changes upward with emit,
// and returns to its minimum when a parent sends it `reset`.
export const init = ({ refs, props }) => ({
  name: props.name ?? '',
  value: Number(refs.value.textContent),
  min: Number(props.min ?? 0),
  max: Number(props.max ?? 99),
});

const moveTo = (s, value) => {
  const next = Math.min(s.max, Math.max(s.min, value));
  return next === s.value
    ? s
    : [{ ...s, value: next }, { emit: 'stepper:change', detail: { name: s.name, value: next } }];
};

export const on = {
  'click@inc': s => moveTo(s, s.value + 1),
  'click@dec': s => moveTo(s, s.value - 1),
  reset: s => moveTo(s, s.min),
};

export const view = {
  value: s => ({ text: String(s.value) }),
  dec: s => ({ disabled: s.value <= s.min }),
  inc: s => ({ disabled: s.value >= s.max }),
};
