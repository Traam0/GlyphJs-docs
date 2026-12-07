// Code tabs under each live example (component.js / markup.html).
// Without JavaScript both panels are shown, one under the other.
export const init = ({ refs }) => ({
  tabs: [...refs.tablist.querySelectorAll('[data-key]')].map(t => t.dataset.key),
  current: refs.tablist.querySelector('[aria-selected="true"]')?.dataset.key,
});

const step = (s, by) => s.tabs[(s.tabs.indexOf(s.current) + by + s.tabs.length) % s.tabs.length];

export const on = {
  'click@tab': (s, e) => ({ ...s, current: e.itemKey }),
  'keydown@tab': (s, e) => (e.key === 'ArrowRight' ? { ...s, current: step(s, 1) } : e.key === 'ArrowLeft' ? { ...s, current: step(s, -1) } : s),
};

export const tasks = {
  // Arrow keys move focus with the selection (roving tabindex).
  'keydown@tab': async (s, e, io) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    await new Promise(r => requestAnimationFrame(r));
    if (!io.signal.aborted) document.activeElement?.closest('[role="tablist"]')?.querySelector('[aria-selected="true"]')?.focus();
  },
};

export const view = {
  tablist: s => ({
    hidden: false,
    list: {
      items: s.tabs,
      key: t => t,
      item: t => ({ tab: { aria: { selected: t === s.current }, attrs: { tabindex: t === s.current ? null : '-1' } } }),
    },
  }),
  panels: s => ({
    class: { ready: true },
    list: { items: s.tabs, key: t => t, item: t => ({ panel: { hidden: t !== s.current } }) },
  }),
};
