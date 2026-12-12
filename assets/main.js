(function () {
  var root = document.documentElement;

  // Skill planets for the wagon wheel. Ring radius is a share of the wheel's half-width.
  var layers = [
    { r: 0.38, dir: 1, speed: 1.0, planets: [
      ['Agentic AI', 'ai'], ['RAG & LLMs', 'ai'], ['Claude · Azure OpenAI', 'ai'], ['MCP & evals', 'ai']
    ] },
    { r: 0.66, dir: -1, speed: 0.6, planets: [
      ['Microservices', 'cloud'], ['Kafka', 'data'], ['RabbitMQ', 'data'], ['Cassandra', 'data'],
      ['Redis', 'data'], ['Spark', 'data']
    ] },
    { r: 0.92, dir: 1, speed: 0.35, planets: [
      ['Azure', 'cloud'], ['AWS', 'cloud'], ['GCP', 'cloud'], ['Kubernetes', 'cloud'],
      ['FinTech platforms', 'ai'], ['.NET · Node.js', 'cloud'], ['System design', 'ai']
    ] }
  ];

  var wheel = document.querySelector('.wheel');
  var layerEls = [];
  layers.forEach(function (layer, li) {
    var el = document.createElement('div');
    el.className = 'orbit-layer';
    el.style.cssText = 'position:absolute;inset:0;';
    var n = layer.planets.length;
    layer.planets.forEach(function (p, i) {
      var a = (i / n) * Math.PI * 2 + li * 0.5;
      var s = document.createElement('span');
      s.className = 'planet ' + p[1];
      s.textContent = p[0];
      s.style.left = (50 + Math.cos(a) * layer.r * 50) + '%';
      s.style.top = (50 + Math.sin(a) * layer.r * 50) + '%';
      el.appendChild(s);
    });
    wheel.appendChild(el);
    layerEls.push(el);
  });

  // Motion toggle: the OS setting is the default; a visitor can override it here.
  var mt = document.getElementById('motion-toggle');
  if (mt) {
    var on = !window.__reduceMotion;
    mt.textContent = on ? 'Motion on' : 'Motion off';
    mt.setAttribute('aria-pressed', on ? 'true' : 'false');
    mt.addEventListener('click', function () {
      try { localStorage.setItem('motion', on ? 'off' : 'on'); } catch (e) {}
      location.reload();
    });
  }

  // Email is assembled at runtime to keep simple scrapers away.
  document.querySelectorAll('.js-mail').forEach(function (a) {
    var addr = a.dataset.u + '@' + a.dataset.d;
    a.href = 'mailto:' + addr;
    a.textContent = addr;
  });

  // Card glow follows the pointer.
  document.querySelectorAll('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  // Lazy-load a script once.
  var loaded = {};
  function load(src) {
    if (!loaded[src]) {
      loaded[src] = new Promise(function (res, rej) {
        var s = document.createElement('script');
        s.src = src; s.onload = res; s.onerror = rej;
        document.head.appendChild(s);
      });
    }
    return loaded[src];
  }

  // Recruiter "30-second view".
  var hire = document.getElementById('hire');
  function openHire(e) {
    if (e) e.preventDefault();
    if (!hire || hire.open) return;
    hire.showModal();
    root.classList.add('modal-open');
    if (location.hash !== '#hire') history.replaceState(null, '', '#hire');
  }
  if (hire) {
    hire.addEventListener('close', function () {
      root.classList.remove('modal-open');
      if (location.hash === '#hire') history.replaceState(null, '', location.pathname);
    });
    hire.addEventListener('click', function (e) { if (e.target === hire) hire.close(); });
    hire.querySelector('.js-close').addEventListener('click', function () { hire.close(); });
    document.querySelectorAll('.js-hire').forEach(function (a) { a.addEventListener('click', openHire); });
  }

  // "Ask Dheeraj": the search engine and knowledge file load on first open.
  var ask = document.getElementById('ask-panel');
  var fab = document.querySelector('.ask-fab');
  function openAsk(e) {
    if (e) e.preventDefault();
    if (!ask) return;
    ask.hidden = false;
    root.classList.add('ask-open');
    if (fab) fab.setAttribute('aria-expanded', 'true');
    load('assets/twin.js?v=10').then(function () { window.AskDheeraj && window.AskDheeraj.init(ask); });
    setTimeout(function () { var i = ask.querySelector('input'); if (i && window.matchMedia('(pointer: fine)').matches) i.focus(); }, 60);
  }
  function closeAsk() {
    ask.hidden = true;
    root.classList.remove('ask-open');
    if (fab) { fab.setAttribute('aria-expanded', 'false'); fab.focus(); }
  }
  if (ask) {
    document.querySelectorAll('.js-ask').forEach(function (a) {
      a.addEventListener('click', function (e) { if (a === fab && !ask.hidden) { e.preventDefault(); closeAsk(); } else openAsk(e); });
    });
    ask.querySelector('.js-ask-close').addEventListener('click', closeAsk);
    ask.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAsk(); });
  }

  // Terminal mode: press ~ (or tap >_).
  function openTerm() { load('assets/term.js?v=10').then(function () { window.DBTerm && window.DBTerm.open(); }); }
  var tb = document.getElementById('term-open');
  if (tb) tb.addEventListener('click', openTerm);
  document.addEventListener('keydown', function (e) {
    var t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
    if (!typing && (e.key === '~' || e.key === '`') && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); openTerm(); }
  });
  window.DBSite = { openHire: openHire, openAsk: openAsk };

  if (location.hash === '#hire') openHire();
  if (location.hash === '#ask') openAsk();

  // Reels: load when near, play muted while in view, tap for sound.
  var reduce = root.classList.contains('no-motion');
  var reels = Array.prototype.slice.call(document.querySelectorAll('.js-reel'));
  function src(v) { if (!v.src && v.dataset.src) { v.src = v.dataset.src; } }
  function soundBtn(v) { return v.parentNode.querySelector('.reel-sound'); }
  function setSound(v, on) {
    reels.forEach(function (o) {
      if (o !== v && !o.muted) { o.muted = true; var b = soundBtn(o); if (b) { b.textContent = 'Tap for sound'; b.setAttribute('aria-pressed', 'false'); } }
    });
    v.muted = !on;
    var b = soundBtn(v);
    if (b) { b.textContent = on ? 'Sound on' : 'Tap for sound'; b.setAttribute('aria-pressed', on ? 'true' : 'false'); }
  }
  function toggle(v) {
    src(v);
    if (v.paused) { setSound(v, true); v.play().catch(function () {}); }
    else setSound(v, v.muted);
  }
  reels.forEach(function (v) {
    v.addEventListener('click', function () { toggle(v); });
    var b = soundBtn(v);
    if (b) b.addEventListener('click', function () { toggle(v); });
  });
  // With a mouse, a row of reels would all play at once, so play the one you point at.
  var hoverOnly = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hoverOnly && !reduce) {
    reels.forEach(function (v) {
      var card = v.closest('.post') || v;
      card.addEventListener('mouseenter', function () { src(v); v.play().catch(function () {}); });
      card.addEventListener('mouseleave', function () { if (v.muted) v.pause(); });
    });
  }
  if ('IntersectionObserver' in window) {
    var near = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { src(e.target); near.unobserve(e.target); } });
    }, { rootMargin: '300px' });
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var v = e.target;
        if (e.intersectionRatio >= 0.6) { if (!reduce && !hoverOnly) { src(v); v.play().catch(function () {}); } }
        else if (!v.paused) { v.pause(); if (!v.muted) setSound(v, false); }
      });
    }, { threshold: [0, 0.6] });
    reels.forEach(function (v) { near.observe(v); seen.observe(v); });
  }

  // Writing rail: stories-style progress on phones.
  var rail = document.querySelector('.rail'), prog = document.querySelector('.rail-progress');
  if (rail && prog) {
    var items = rail.children;
    for (var i = 0; i < items.length; i++) prog.appendChild(document.createElement('i'));
    var bars = prog.children;
    var mark = function () {
      var w = items[0].getBoundingClientRect().width + 18;
      var idx = Math.min(items.length - 1, Math.round(rail.scrollLeft / w));
      for (var j = 0; j < bars.length; j++) bars[j].className = j < idx ? 'done' : (j === idx ? 'now' : '');
    };
    rail.addEventListener('scroll', function () { requestAnimationFrame(mark); }, { passive: true });
    mark();
  }

  if (root.classList.contains('no-motion') || !window.gsap || !window.ScrollTrigger) {
    root.classList.add('no-motion');
    return;
  }

  var gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);
  gsap.set('.planet', { xPercent: -50, yPercent: -50 });

  // 1. "Enter" statement: pinned, lines swap as you scroll.
  var lines = gsap.utils.toArray('.enter-line');
  var tl = gsap.timeline({
    scrollTrigger: { trigger: '.enter', start: 'top top', end: '+=' + (lines.length * 80) + '%', scrub: 0.6, pin: '.enter-pin' }
  });
  lines.forEach(function (line, i) {
    tl.fromTo(line, { opacity: 0, y: 60, scale: 0.96, filter: 'blur(8px)' },
      { opacity: 1, y: 0, scale: 1, filter: 'blur(0px)', duration: 1 });
    if (i < lines.length - 1) tl.to(line, { opacity: 0, y: -60, filter: 'blur(8px)', duration: 1 }, '+=0.6');
  });

  // 2. Wagon wheel: pinned, rings turn with scroll, labels stay upright.
  var wt = gsap.timeline({
    scrollTrigger: { trigger: '.orbit', start: 'top top', end: '+=160%', scrub: 0.8, pin: '.orbit-pin' }
  });
  wt.fromTo('.wheel-wrap', { scale: 0.7, rotate: -20, opacity: 0.4 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.4 }, 0);
  wt.to('.spokes', { rotate: 180, duration: 1 }, 0);
  layerEls.forEach(function (el, i) {
    var deg = 360 * layers[i].speed * layers[i].dir;
    wt.to(el, { rotate: deg, duration: 1 }, 0);
    wt.to(el.querySelectorAll('.planet'), { rotate: -deg, duration: 1 }, 0);
  });

  // 3. Reveals.
  window.ScrollTrigger.batch('.reveal', {
    start: 'top 88%',
    onEnter: function (els) { gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08 }); }
  });

  // 4. Count-up numbers.
  document.querySelectorAll('[data-count]').forEach(function (b) {
    var end = +b.dataset.count, obj = { v: 0 };
    var pre = b.dataset.prefix || '', suf = b.dataset.suffix || '';
    window.ScrollTrigger.create({
      trigger: b, start: 'top 90%', once: true,
      onEnter: function () {
        gsap.to(obj, { v: end, duration: 1.4, ease: 'power2.out', onUpdate: function () { b.textContent = pre + Math.round(obj.v) + suf; } });
      }
    });
  });

  // 5. Hero text drifts back as you fly in.
  gsap.to('.hero > *', {
    y: -80, opacity: 0, stagger: 0.04, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
  });
})();
