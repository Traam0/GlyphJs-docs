// Middleware as history: `history()` records every committed change. Undo and
// redo are keys the middleware owns, so they need no reducer; reducers know
// nothing about history. Typing is skipped, so one undo step is one tag.
import { history } from '/node_modules/@traam0/glyphjs/src/middleware.js';

export const middleware = [history({ undo: 'click@undo', redo: 'click@redo', skip: ['input@draft'] })];

export const init = ({ refs }) => ({
  tags: [...refs.tags.querySelectorAll('[data-key]')].map(li => li.dataset.key),
  draft: '',
  history: { past: [], future: [] },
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
};

export const view = {
  tags: s => ({ list: { items: s.tags, key: t => t, template: 'tag', item: t => ({ label: { text: t }, remove: { aria: { label: `Remove ${t}` } } }) } }),
  draft: s => ({ value: s.draft }),
  undo: s => ({ disabled: !s.history.past.length }),
  redo: s => ({ disabled: !s.history.future.length }),
  depth: s => ({ text: `${s.history.past.length} undo · ${s.history.future.length} redo` }),
};
