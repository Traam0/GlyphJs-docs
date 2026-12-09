import * as filters from '../stores/ex-filters.js';

// Knows nothing about ex-results. It only dispatches to the store and
// shows which chips are on.
export const uses = [filters];

const TAGS = ['hot', 'cold', 'coffee', 'tea', 'milk'];

export const on = {
  'click@chip': (s, e) => [s, { dispatch: 'filters/toggle', detail: { tag: e.itemKey } }],
  'click@clear': s => [s, { dispatch: 'filters/cleared' }],
};

export const view = {
  chips: (s, { filters }) => ({
    list: { items: TAGS, key: t => t, item: t => ({ chip: { aria: { pressed: filters.active.includes(t) } } }) },
  }),
  clear: (s, { filters }) => ({ disabled: filters.active.length === 0 }),
};
