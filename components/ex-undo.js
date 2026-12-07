// Middleware as history: every committed change pushes the previous state
// onto `past`. Undo and redo are events only the middleware understands;
// reducers know nothing about history.
const strip = ({ past, future, ...rest }) => rest;
const LIMIT = 50;

export const history = (next, prev, e, key) => {
  if (key === 'click@undo') {
    if (!prev.past.length) return prev;
    return { ...prev.past.at(-1), past: prev.past.slice(0, -1), future: [strip(prev), ...prev.future] };
  }
  if (key === 'click@redo') {
    if (!prev.future.length) return prev;
    return { ...prev.future[0], past: [...prev.past, strip(prev)], future: prev.future.slice(1) };
  }
  if (next === prev || key === 'input@draft') return next; // typing is not an undo step
  return { ...next, past: [...prev.past, strip(prev)].slice(-LIMIT), future: [] };
};

export const middleware = [history];

export const init = ({ refs }) => ({
  tags: [...refs.tags.querySelectorAll('[data-key]')].map(li => li.dataset.key),
  draft: '',
  past: [],
  future: [],
});

export const prevent = ['keydown@draft'];

export const on = {
  'input@draft': (s, e) => ({ ...s, draft: e.value }),
  'keydown@draft': (s, e) => {
    const tag = s.draft.trim().toLowerCase();
    if (e.key !== 'Enter' || !tag || s.tags.includes(tag)) return s;
    return { ...s, tags: [...s.tags, tag], draft: '' };
  },
  'click@remove': (s, e) => ({ ...s, tags: s.tags.filter(t => t !== e.itemKey) }),
  // The middleware does the work. A new object, because an update that returns
  // the same state is a no-op and skips middleware.
  'click@undo': s => ({ ...s }),
  'click@redo': s => ({ ...s }),
};

export const view = {
  tags: s => ({ list: { items: s.tags, key: t => t, template: 'tag', item: t => ({ label: { text: t }, remove: { aria: { label: `Remove ${t}` } } }) } }),
  draft: s => ({ value: s.draft }),
  undo: s => ({ disabled: !s.past.length }),
  redo: s => ({ disabled: !s.future.length }),
  depth: s => ({ text: `${s.past.length} undo · ${s.future.length} redo` }),
};
