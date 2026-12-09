import * as filters from '../stores/ex-filters.js';

// A sibling of ex-chips with no shared parent. The only thing they have in
// common is the store.
export const uses = [filters];

export const init = ({ refs }) => ({
  drinks: [...refs.items.children].map(li => ({
    id: li.dataset.key,
    name: li.querySelector('[data-ref="name"]').textContent,
    tags: li.dataset.tags.split(' '),
  })),
});

const shown = (s, active) => s.drinks.filter(d => active.every(t => d.tags.includes(t)));

export const view = {
  items: (s, { filters }) => ({
    list: {
      items: shown(s, filters.active),
      key: d => d.id,
      template: 'drink',
      item: d => ({ name: { text: d.name }, tags: { text: d.tags.join(' · ') } }),
    },
  }),
  count: (s, { filters }) => ({ text: `${shown(s, filters.active).length} of ${s.drinks.length}` }),
  empty: (s, { filters }) => ({ hidden: shown(s, filters.active).length > 0 }),
};
