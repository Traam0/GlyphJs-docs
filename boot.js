// Runs synchronously before the page paints (a classic script, first child of
// .shell): applies the saved theme so navigating between pages never flashes
// the wrong one. The theme component takes over once it mounts.
// Not a module and not part of the library; CSP-safe (external file).
(() => {
  const shell = document.currentScript.parentElement;
  shell.classList.add('js');
  let mode = 'twilight';
  try { mode = JSON.parse(localStorage.getItem('glyph-docs:theme'))?.mode ?? 'twilight'; } catch {}
  if (mode === 'light' || mode === 'dark') shell.dataset.theme = mode;
  shell.dataset.mode = mode in { twilight: 1, light: 1, dark: 1 } ? mode : 'twilight';
})();
