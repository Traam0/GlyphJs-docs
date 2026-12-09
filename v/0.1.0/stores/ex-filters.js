export const name = 'filters';

export const init = () => ({ active: [] });

export const on = {
  toggle: (s, e) => ({
    ...s,
    active: s.active.includes(e.detail.tag) ? s.active.filter(t => t !== e.detail.tag) : [...s.active, e.detail.tag],
  }),
  cleared: s => ({ ...s, active: [] }),
};
