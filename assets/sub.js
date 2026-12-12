// Blog pages: reel tap-for-sound, play while in view, and terminal mode.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { var m = localStorage.getItem('motion'); if (m === 'on') reduce = false; if (m === 'off') reduce = true; } catch (e) {}

  document.querySelectorAll('.js-reel').forEach(function (v) {
    var b = v.parentNode.querySelector('.reel-sound');
    function setSound(on) {
      v.muted = !on;
      if (b) { b.textContent = on ? 'Sound on' : 'Tap for sound'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
    }
    function toggle() {
      if (v.paused) { setSound(true); v.play().catch(function () {}); } else setSound(v.muted);
    }
    v.addEventListener('click', toggle);
    if (b) b.addEventListener('click', toggle);
    if (!reduce && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.intersectionRatio >= 0.6) v.play().catch(function () {});
          else if (!v.paused) { v.pause(); setSound(false); }
        });
      }, { threshold: [0, 0.6] }).observe(v);
    }
  });

  var loaded = false;
  function term() {
    if (loaded) { window.DBTerm && window.DBTerm.open(); return; }
    loaded = true;
    var s = document.createElement('script');
    s.src = document.querySelector('script[src*="assets/sub.js"]').getAttribute('src').replace(/sub\.js.*$/, 'term.js?v=10');
    s.onload = function () { window.DBTerm.open(); };
    document.head.appendChild(s);
  }
  document.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (!typing && (e.key === '~' || e.key === '`') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); term(); }
  });
})();
