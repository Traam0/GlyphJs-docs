// Mount, unmount and mount again. The button's task detaches the ticker
// element (GlyphJs unmounts it: tasks and timers abort) and re-attaches it
// (GlyphJs mounts it again, reading state from the markup). The host loads
// eagerly and the ticker when idle, so the host hears the ticker's first mount.
export const init = () => ({ attached: true, log: [], next: 0 });

const add = (s, text) => ({ ...s, log: [{ id: s.next, text }, ...s.log].slice(0, 5), next: s.next + 1 });

export const on = {
  mount: s => add(s, 'host mounted · waiting for the ticker'),
  'ticker:mounted': (s, e) => add(s, `mounted · init read ${e.detail}s from the markup · timer started`),
  'click@toggle': s => add({ ...s, attached: !s.attached }, s.attached ? 'removed · task aborted · timer stopped' : 'added back to the page'),
};

const parked = new WeakMap(); // slot element → detached ticker

export const tasks = {
  'click@toggle': s => {
    const slot = document.querySelector('[data-c="ex-lifecycle"] [data-ref="slot"]');
    if (!slot) return;
    if (!s.attached) {
      const el = slot.firstElementChild;
      if (el) { parked.set(slot, el); el.remove(); }
    } else if (parked.has(slot)) {
      slot.append(parked.get(slot));
    }
  },
};

export const view = {
  toggle: s => ({ text: s.attached ? 'Remove ticker' : 'Add it back' }),
  log: s => ({ list: { items: s.log, key: l => l.id, template: 'entry', item: l => ({ text: { text: l.text } }) } }),
};
