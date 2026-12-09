// The interactive model diagram. Click a stage to read about it; until you
// do, a tour steps through the stages on a timer (a task, so it stops on unmount).
// Without JavaScript every description is visible under the diagram.
export const init = ({ refs }) => ({
  stages: [...refs.nodes.querySelectorAll('[data-key]')].map(n => n.dataset.key),
  current: 'event',
  auto: true,
});

export const next = s => s.stages[(s.stages.indexOf(s.current) + 1) % s.stages.length];

export const on = {
  'click@node': (s, e) => ({ ...s, current: e.dataset.stage, auto: false }),
  'click@play': s => ({ ...s, auto: !s.auto, current: s.auto ? s.current : next(s) }),
  tick: s => (s.auto ? { ...s, current: next(s) } : s),
  'tick-off': s => ({ ...s, auto: false }),
};

export const tasks = {
  mount: async (s, e, io) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return io.emit('tick-off');
    io.timer.every(3200, () => io.emit('tick'));
    await new Promise(resolve => io.signal.addEventListener('abort', resolve, { once: true }));
  },
};

export const view = {
  stage: s => ({ attrs: { 'data-stage': s.current }, class: { touring: s.auto } }),
  play: s => ({ hidden: false, class: { playing: s.auto }, aria: { pressed: s.auto } }),
  playLabel: s => ({ text: s.auto ? 'Pause tour' : 'Play tour' }),
  nodes: s => ({
    list: {
      items: s.stages,
      key: k => k,
      item: k => ({ node: { class: { active: k === s.current }, aria: { pressed: k === s.current } } }),
    },
  }),
  details: s => ({
    class: { ready: true },
    list: { items: s.stages, key: k => k, item: k => ({ detail: { hidden: k !== s.current } }) },
  }),
};
