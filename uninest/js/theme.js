/* ===== THEME.JS | Student A | light / dark mode ===== */
// Runs immediately (loaded in <head>) so the saved theme is applied BEFORE the page paints = no flash.
(function () {
  var saved = localStorage.getItem('theme');
  if (saved !== 'light' && saved !== 'dark') {
    // first visit: follow the system preference
    saved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', saved);
})();

// Switches the theme and remembers it. Input: none. Output: none.
function toggleTheme() {
  var current = document.documentElement.getAttribute('data-theme');
  var next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeButton();
}

// Shows the sun in dark mode (click = go light) and the moon in light mode.
function updateThemeButton() {
  var btn = document.getElementById('themeBtn');
  if (!btn) return;
  var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  btn.textContent = isDark ? '☀️' : '🌙';
  btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}
