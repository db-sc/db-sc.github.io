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
