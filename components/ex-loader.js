// Data that is not in the page: init describes the loading state, a mount
// task fetches, and the same task code serves the Retry button.
export const init = ({ props }) => ({ url: props.url, status: 'loading', items: [], fail: false });

export const on = {
  loaded: (s, e) => ({ ...s, status: 'ready', items: e.detail }),
  failed: s => ({ ...s, status: 'error' }),
  'click@retry': s => ({ ...s, status: 'loading' }),
  'change@fail': (s, e) => ({ ...s, fail: e.checked }),
};

async function load(s, e, io) {
  await io.timer.delay(700); // so you can see the loading state
  try {
    if (s.fail) throw new Error('simulated');
    const res = await io.fetch(s.url);
    if (!res.ok) throw new Error(res.statusText);
    io.emit('loaded', (await res.json()).slice(0, 6));
  } catch {
    if (!io.signal.aborted) io.emit('failed');
  }
}

export const tasks = { mount: load, 'click@retry': load };

export const view = {
  skeleton: s => ({ hidden: s.status !== 'loading' }),
  list: s => ({
    hidden: s.status !== 'ready',
    list: { items: s.items, key: i => i.id, template: 'row', item: i => ({ name: { text: i.name } }) },
  }),
  error: s => ({ hidden: s.status !== 'error' }),
  retry: s => ({ disabled: s.status === 'loading' }),
};
