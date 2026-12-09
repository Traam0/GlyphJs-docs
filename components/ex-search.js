// Debounced requests: `debounce` starts one run after a pause in typing, and
// `latest` aborts a request still in flight when the next one starts.
// Counters show keystrokes vs requests.
export const init = ({ refs }) => ({ q: refs.q.value, results: [], status: 'idle', keys: 0, requests: 0 });

export const on = {
  'input@q': (s, e) => ({ ...s, q: e.value, keys: s.keys + 1, status: e.value.trim() ? 'loading' : 'idle', results: e.value.trim() ? s.results : [] }),
  requested: s => ({ ...s, requests: s.requests + 1 }),
  results: (s, e) => ({ ...s, results: e.detail, status: 'done' }),
  failed: s => ({ ...s, status: 'error' }),
};

export const tasks = {
  'input@q': {
    mode: 'latest',
    debounce: 300,
    run: async (s, e, io) => {
      const q = s.q.trim().toLowerCase();
      if (!q) return;
      io.emit('requested');
      try {
        // A real search endpoint would filter on the server: `/search?q=${encodeURIComponent(q)}`.
        const res = await io.fetch('/data/fruits.json');
        const all = await res.json();
        io.emit('results', all.filter(f => f.name.toLowerCase().includes(q)));
      } catch {
        if (!io.signal.aborted) io.emit('failed');
      }
    },
  },
};

export const view = {
  results: s => ({
    list: { items: s.results, key: r => r.id, template: 'result', item: r => ({ name: { text: r.name } }) },
    class: { stale: s.status === 'loading' },
  }),
  status: s => ({
    text: { idle: 'Type to search fruit.', loading: 'Searching…', done: `${s.results.length} found`, error: 'Search failed. Try again.' }[s.status],
    class: { bad: s.status === 'error' },
  }),
  keys: s => ({ text: String(s.keys) }),
  requests: s => ({ text: String(s.requests) }),
};
