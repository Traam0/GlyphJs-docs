const PLANS = {
  basic: { name: 'Basic', per500: 1 },
  pro: { name: 'Pro', per500: 2 },
};

const totalFor = (requests, plan) => (requests / 500) * PLANS[plan].per500;
const formatTotal = amount => `$${amount.toFixed(2)}`;
const isValid = requests => Number.isInteger(requests) && requests >= 0;

export const init = ({ refs }) => {
  const requests = Number(refs.volume.value);
  return { requests, plan: 'basic', valid: isValid(requests) };
};

export const on = {
  'input@volume': (s, e) => {
    const requests = Number(e.value);
    return { ...s, requests, valid: isValid(requests) };
  },
  'change@plan': (s, e) => ({ ...s, plan: e.value }),
};

export const view = {
  total: s => ({ text: s.valid ? formatTotal(totalFor(s.requests, s.plan)) : 'Check request volume' }),
  error: s => ({ hidden: s.valid }),
  volume: s => ({ aria: { invalid: !s.valid } }),
  planName: s => ({ text: PLANS[s.plan].name }),
};

export const prevent = ['submit'];
