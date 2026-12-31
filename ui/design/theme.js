/* Theme and mode switcher for the shared design.
   Remembers the choice in a cookie on .securityjunky.com, so it follows the visitor across the sites.
   On any other host it uses a cookie for that host only.

   Markup it wires up:
     <button data-sd-theme="iris|volt|ember">   picks a theme
     <button data-sd-mode-toggle>               switches dark and light

   To avoid a flash of the wrong theme, also put the one-line snippet from the README in <head>. */
(function () {
  var THEMES = ['iris', 'volt', 'ember'];
  var root = document.documentElement;
  var shared = /(^|\.)securityjunky\.com$/.test(location.hostname);

  function read(name) {
    var m = document.cookie.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
    return m ? decodeURIComponent(m[1]) : null;
  }
  function write(name, value) {
    document.cookie = name + '=' + encodeURIComponent(value) + '; path=/; max-age=31536000; samesite=lax' +
      (shared ? '; domain=.securityjunky.com' : '') + (location.protocol === 'https:' ? '; secure' : '');
  }
  function currentMode() {
    return root.getAttribute('data-mode') ||
      (window.matchMedia && matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark');
  }
  function sync() {
    var theme = root.getAttribute('data-theme') || 'iris';
    var mode = currentMode();
    document.querySelectorAll('[data-sd-theme]').forEach(function (el) {
      el.setAttribute('aria-pressed', String(el.getAttribute('data-sd-theme') === theme));
    });
    document.querySelectorAll('[data-sd-mode-toggle]').forEach(function (el) {
      el.textContent = mode === 'dark' ? 'Light' : 'Dark';
      el.setAttribute('aria-label', 'Switch to ' + (mode === 'dark' ? 'light' : 'dark') + ' mode');
    });
  }
  function setTheme(theme) {
    if (THEMES.indexOf(theme) === -1) return;
    root.setAttribute('data-theme', theme);
    write('sd-theme', theme);
    sync();
  }
  function setMode(mode) {
    if (mode !== 'dark' && mode !== 'light') return;
    root.setAttribute('data-mode', mode);
    write('sd-mode', mode);
    sync();
  }

  var savedTheme = read('sd-theme');
  var savedMode = read('sd-mode');
  if (THEMES.indexOf(savedTheme) !== -1) root.setAttribute('data-theme', savedTheme);
  if (savedMode === 'dark' || savedMode === 'light') root.setAttribute('data-mode', savedMode);

  document.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target.closest('[data-sd-theme], [data-sd-mode-toggle]') : null;
    if (!t) return;
    if (t.hasAttribute('data-sd-theme')) setTheme(t.getAttribute('data-sd-theme'));
    else setMode(currentMode() === 'dark' ? 'light' : 'dark');
  });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', sync);
  else sync();

  window.SiteDesign = { setTheme: setTheme, setMode: setMode, themes: THEMES };
})();
