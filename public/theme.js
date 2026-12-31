// Runs before first paint so the page never flashes the wrong theme. Dark is the default.
// The js class keeps room for toolbars that only appear with JavaScript.
(function () {
  var t;
  document.documentElement.classList.add('js');
  try { t = localStorage.getItem('theme'); } catch (e) {}
  document.documentElement.dataset.theme = t === 'light' ? 'light' : 'dark';
})();
