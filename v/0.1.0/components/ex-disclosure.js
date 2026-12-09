// The smallest useful component: one boolean, two views.
// The server decides the starting state; init reads it from the markup.
export const init = ({ refs }) => ({ open: !refs.panel.hidden });

export const on = {
  'click@toggle': s => ({ open: !s.open }),
};

export const view = {
  toggle: s => ({ text: s.open ? 'Hide shipping details' : 'Show shipping details', aria: { expanded: s.open } }),
  panel: s => ({ hidden: !s.open }),
};
