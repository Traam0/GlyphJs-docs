// Right rail: the subsections of the section in view. A spring indicator
// (CSS, driven by --active) follows the heading being read.
export const init = ({ refs }) => ({
  section: null,
  heading: null,
  title: null,
  items: [...refs.items.querySelectorAll('li[data-key]')].map(li => ({
    id: li.dataset.key,
    text: li.textContent.trim(),
    section: li.dataset.section,
  })),
});

export const on = {
  spy: (s, e) => (s.section === e.detail.section && s.heading === e.detail.heading ? s : { ...s, ...e.detail }),
};

export const tasks = {
  mount: async (s, e, io) => {
    const sections = [...document.querySelectorAll('main section[id]')];
    const heads = [...document.querySelectorAll('main section h3[id]')];
    const line = () => window.innerHeight * 0.3;
    let last = null;
    // The section and heading are the last ones whose top is above a reading line.
    const update = () => {
      const y = line();
      const above = el => el.getBoundingClientRect().top <= y;
      const section = sections.filter(above).at(-1) ?? sections[0];
      const heading = heads.filter(h => above(h) && section?.contains(h)).at(-1) ?? null;
      const title = section?.querySelector('h2')?.textContent.replace(/^#/, '') ?? null;
      const key = `${section?.id}|${heading?.id}`;
      if (key !== last) { last = key; io.emit('spy', { section: section?.id ?? null, heading: heading?.id ?? null, title }); }
    };
    let frame = 0;
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); }); };
    addEventListener('scroll', onScroll, { passive: true, signal: io.signal });
    addEventListener('resize', onScroll, { passive: true, signal: io.signal });
    update();
    await new Promise(resolve => io.signal.addEventListener('abort', resolve, { once: true }));
    cancelAnimationFrame(frame);
  },
};

const shown = s => s.items.filter(i => i.section === s.section);

export const view = {
  title: s => ({ text: s.title ?? 'In this section' }),
  items: s => {
    const items = shown(s);
    const index = items.findIndex(i => i.id === s.heading);
    return {
      hidden: !items.length,
      class: { 'has-active': index >= 0 },
      style: { '--active': String(Math.max(index, 0)) },
      list: {
        items,
        key: i => i.id,
        template: 'item',
        item: i => ({ link: { text: i.text, attrs: { href: `#${i.id}` }, class: { active: i.id === s.heading } } }),
      },
    };
  },
};
