// One per code block: a copy button that reports back for a moment.
export const init = ({ refs }) => ({ text: refs.src.textContent.trim(), copied: null }); // null | 'ok' | 'fail'

export const on = {
  copied: (s, e) => ({ ...s, copied: e.detail ? 'ok' : 'fail' }),
  reset: s => ({ ...s, copied: null }),
};

export const tasks = {
  // `latest`: clicking again restarts the 1.6 s "Copied" window.
  'click@copy': async (s, e, io) => {
    const { ok } = await io.clipboard.write(s.text);
    io.emit('copied', ok);
    await io.timer.delay(1600);
    io.emit('reset');
  },
};

export const view = {
  copyLabel: s => ({ text: s.copied === 'ok' ? 'Copied' : s.copied === 'fail' ? 'Select & copy' : 'Copy' }),
  copy: s => ({
    class: { done: s.copied === 'ok' },
    aria: { label: s.copied === 'ok' ? 'Copied to clipboard' : 'Copy code' },
  }),
};
