// A child with a long-lived task. Its count lives in the DOM too, so when
// the element comes back, init picks up where it left off.
export const init = ({ refs }) => ({ seconds: Number(refs.seconds.textContent) || 0 });

export const on = {
  tick: s => ({ seconds: s.seconds + 1 }),
};

export const tasks = {
  mount: async (s, e, io) => {
    io.emit('ticker:mounted', s.seconds);
    io.timer.every(1000, () => io.emit('tick'));
    await new Promise(resolve => io.signal.addEventListener('abort', resolve, { once: true }));
  },
};

export const view = {
  seconds: s => ({ text: String(s.seconds) }),
};
