// One handler per kind of event, however many items there are. The reducers
// find the item with `e.itemKey`; the form arrives as `e.form`.
export const init = ({ refs }) => ({
  tasks: [...refs.items.children].map(li => ({
    id: li.dataset.key,
    title: li.querySelector('[data-ref="label"]').textContent,
    done: li.querySelector('[data-ref="done"]').checked,
  })),
  draft: '',
  next: refs.items.children.length + 1,
});

export const on = {
  'input@title': (s, e) => ({ ...s, draft: e.value }),
  submit: (s, e) => {
    const title = (e.form.title ?? '').trim();
    return title
      ? { ...s, tasks: [...s.tasks, { id: `t${s.next}`, title, done: false }], draft: '', next: s.next + 1 }
      : s;
  },
  'change@done': (s, e) => ({ ...s, tasks: s.tasks.map(t => (t.id === e.itemKey ? { ...t, done: e.checked } : t)) }),
  'click@remove': (s, e) => ({ ...s, tasks: s.tasks.filter(t => t.id !== e.itemKey) }),
};

export const prevent = ['submit'];

export const view = {
  title: s => ({ value: s.draft }),
  items: s => ({
    list: {
      items: s.tasks,
      key: t => t.id,
      template: 'task',
      item: t => ({ done: { checked: t.done }, label: { text: t.title, class: { done: t.done } } }),
    },
  }),
  left: s => ({ text: `${s.tasks.filter(t => !t.done).length} of ${s.tasks.length} left` }),
};
