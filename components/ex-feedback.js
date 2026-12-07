export const prevent = ['submit'];

export const init = () => ({ status: 'idle' });

export const on = {
  submit: s => ({ ...s, status: 'sending' }),
  sent: s => ({ ...s, status: 'sent' }),
};

export const tasks = {
  submit: {
    mode: 'drop',
    run: async (s, e, io) => {
      await io.timer.delay(700); // in an app: io.fetch(url, { method: 'POST', body: new URLSearchParams(e.form) })
      io.emit('sent');
    },
  },
};

export const view = {
  send: s => ({ disabled: s.status !== 'idle', text: s.status === 'sending' ? 'Sending…' : 'Send' }),
  thanks: s => ({ hidden: s.status !== 'sent' }),
};
