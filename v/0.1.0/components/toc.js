// Sidebar of a long page: filter sections as you type, highlight the section
// in view, keep it visible in the sidebar, collapse on small screens.
// Groups and links are server-rendered; nested list patches adopt them by data-key.

export const matches = (item, query) => {
  const q = query.trim().toLowerCase();
  return !q || `${item.title} ${item.words}`.toLowerCase().includes(q);
};

export const init = ({ root }) => ({
  query: '',
  open: false,
  current: null,
  ind: { y: 0, h: 0, show: false, n: 0 }, // the sliding highlight, measured by a task
  groups: [...root.querySelectorAll('.toc-group[data-key]')].map(g => ({
    id: g.dataset.key,
    title: g.querySelector('.toc-title').textContent.trim(),
    items: [...g.querySelectorAll('li[data-key]')].map(li => ({ id: li.dataset.key, title: li.textContent.trim(), words: li.dataset.words ?? '' })),
  })),
});

export const on = {
  'input@query': (s, e) => ({ ...s, query: e.value }),
  'keydown@query': (s, e) => (e.key === 'Escape' ? { ...s, query: '' } : s),
  'click@menu': s => ({ ...s, open: !s.open }),
  'click@link': s => (s.open ? { ...s, open: false } : s),
  section: (s, e) => (s.current === e.detail ? s : { ...s, current: e.detail }),
  measured: (s, e) => ({ ...s, ind: { ...e.detail, n: s.ind.n + 1 } }),
};

// Layout is I/O: after the render that moved .active, read where the active
// link is and report it. The `indicator` view turns that into a transform,
// so CSS can spring it there instead of jumping link to link.
async function measure(s, e, io) {
  await new Promise(r => requestAnimationFrame(r));
  if (io.signal.aborted) return null;
  const link = document.querySelector('[data-c="toc"] a.active');
  const track = link?.closest('.toc-track');
  if (!track || !link.offsetParent) {
    io.emit('measured', { y: 0, h: 0, show: false });
    return null;
  }
  const y = Math.round(link.getBoundingClientRect().top - track.getBoundingClientRect().top);
  io.emit('measured', { y, h: link.offsetHeight, show: true });
  return link;
}

const idle = io => new Promise(resolve => io.signal.addEventListener('abort', resolve, { once: true }));

export const tasks = {
  // Long-lived until unmount: scrollspy over the page's sections (rAF-throttled), and "/" to filter.
  mount: async (s, e, io) => {
    // Same rule as the outline: the last section whose top is above a reading line.
    const sections = [...document.querySelectorAll('main section[id]')];
    let frame = 0, last = null;
    const update = () => {
      frame = 0;
      const y = innerHeight * 0.3;
      const cur = sections.filter(sec => sec.getBoundingClientRect().top <= y).at(-1) ?? sections[0];
      if (cur && cur.id !== last) io.emit('section', (last = cur.id));
    };
    const onScroll = () => { frame ||= requestAnimationFrame(update); };
    addEventListener('scroll', onScroll, { passive: true, signal: io.signal });
    addEventListener('resize', onScroll, { passive: true, signal: io.signal });
    update();
    document.addEventListener('keydown', ev => {
      if (ev.key !== '/' || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
      ev.preventDefault();
      document.querySelector('[data-c="toc"] [data-ref="query"]')?.focus();
    }, { signal: io.signal });
    await idle(io);
    cancelAnimationFrame(frame);
  },
  'input@query': measure,
  'keydown@query': measure,
  'click@menu': measure,
  // Keep the active link inside the sidebar's own scroll area, without moving the page.
  section: async (s, e, io) => {
    const link = await measure(s, e, io);
    const box = link?.closest('.sidebar');
    if (!box || box.scrollHeight <= box.clientHeight) return;
    const top = link.offsetTop - box.offsetTop, pad = 80;
    if (top < box.scrollTop + pad || top > box.scrollTop + box.clientHeight - pad) {
      box.scrollTo({ top: top - box.clientHeight / 2, behavior: 'smooth' });
    }
  },
};

const visible = (g, q) => g.items.filter(i => matches(i, q));

export const view = {
  query: s => ({ value: s.query }),
  menu: s => ({ aria: { expanded: s.open } }),
  menuLabel: s => ({ text: s.open ? 'Close' : 'Sections' }),
  panel: s => ({ class: { collapsed: !s.open } }),
  indicator: s => ({
    style: { '--y': `${s.ind.y}px`, '--h': `${s.ind.h}px` },
    class: { show: s.ind.show, animate: s.ind.n > 1 },
  }),
  groups: s => ({
    list: {
      items: s.groups,
      key: g => g.id,
      template: 'group',
      item: g => {
        const items = visible(g, s.query);
        return {
          group: { hidden: !items.length },
          title: { text: g.title },
          links: {
            list: {
              items,
              key: i => i.id,
              template: 'link',
              item: i => ({
                link: {
                  text: i.title,
                  attrs: { href: `#${i.id}` },
                  class: { active: s.current === i.id },
                  aria: { current: s.current === i.id ? 'location' : null },
                },
              }),
            },
          },
        };
      },
    },
  }),
  none: s => ({ hidden: s.groups.some(g => visible(g, s.query).length) }),
};
