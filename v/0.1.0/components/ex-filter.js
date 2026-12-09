// Initial data from the server: the full list arrives as JSON in the page
// (a non-executing <script type="application/json">), and the visible
// items are already rendered, so the list patch adopts them by data-key.
export const init = ({ refs }) => ({
  drinks: JSON.parse(refs.data.textContent),
  q: refs.q.value,
  by: 'name',
});

export const on = {
  'input@q': (s, e) => ({ ...s, q: e.value }),
  'keydown@q': (s, e) => (e.key === 'Escape' ? { ...s, q: '' } : s),
  'click@sort': (s, e) => ({ ...s, by: e.itemKey }),
};

export const visible = s => {
  const q = s.q.trim().toLowerCase();
  return s.drinks
    .filter(d => d.name.toLowerCase().includes(q) || d.tags.some(t => t.includes(q)))
    .toSorted((a, b) => (s.by === 'price' ? a.price - b.price : a.name.localeCompare(b.name)));
};

const money = n => `$${n.toFixed(2)}`;

export const view = {
  q: s => ({ value: s.q }),
  sorts: s => ({ list: { items: ['name', 'price'], key: k => k, item: k => ({ sort: { aria: { pressed: s.by === k } } }) } }),
  items: s => ({
    list: {
      items: visible(s),
      key: d => d.id,
      template: 'drink',
      item: d => ({ name: { text: d.name }, tags: { text: d.tags.join(' · ') }, price: { text: money(d.price) } }),
    },
  }),
  count: s => ({ text: `${visible(s).length} of ${s.drinks.length}` }),
  empty: s => ({ hidden: visible(s).length > 0 }),
};
