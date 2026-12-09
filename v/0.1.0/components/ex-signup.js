export const prevent = ['submit'];

export const validate = ({ name, email }) => ({
  ...(!name.trim() && { name: 'Enter your name.' }),
  ...(!/^\S+@\S+\.\S+$/.test(email) && { email: 'Enter a valid email.' }),
});

export const init = () => ({ errors: {}, sent: false });

export const on = {
  submit: (s, e) => {
    const errors = validate(e.form);
    return { errors, sent: Object.keys(errors).length === 0 };
  },
};

export const view = {
  nameError: s => ({ text: s.errors.name ?? '' }),
  emailError: s => ({ text: s.errors.email ?? '' }),
  name: s => ({ aria: { invalid: Boolean(s.errors.name) } }),
  email: s => ({ aria: { invalid: Boolean(s.errors.email) } }),
  done: s => ({ hidden: !s.sent }),
};
