// Optimistic update with rollback: the reducer flips state at once, the task
// saves it, and a failure event puts it back. `queue` keeps saves in order.
export const init = ({ refs, props }) => ({
  liked: props.liked === 'true',
  count: Number(refs.count.textContent),
  sent: 0,
  note: '',
});

const flip = s => ({ ...s, liked: !s.liked, count: s.count + (s.liked ? -1 : 1) });

export const on = {
  'click@like': s => ({ ...flip(s), sent: s.sent + 1, note: '' }),
  failed: s => ({ ...flip(s), note: 'Could not save. Your like was undone.' }),
};

export const tasks = {
  'click@like': {
    mode: 'queue',
    run: async (s, e, io) => {
      await io.timer.delay(600); // simulated request; every 4th one fails
      if (s.sent % 4 === 0) io.emit('failed');
    },
  },
};

export const view = {
  like: s => ({ aria: { pressed: s.liked }, class: { on: s.liked } }),
  count: s => ({ text: String(s.count) }),
  note: s => ({ text: s.note }),
};
