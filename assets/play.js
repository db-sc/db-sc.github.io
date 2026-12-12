// Playground: a Kafka vs RabbitMQ simulator and a "RAG or fine-tune?" quiz.
// Mounts into [data-play="kafka"] and [data-play="quiz"]. No dependencies.
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  try { var m = localStorage.getItem('motion'); if (m === 'on') reduce = false; if (m === 'off') reduce = true; } catch (e) {}
  if (document.documentElement.classList.contains('no-motion')) reduce = true;

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function btn(label, cls) { var b = el('button', 'btn btn--sm ' + (cls || ''), label); b.type = 'button'; return b; }

  var COLORS = ['#7dd3fc', '#a78bfa', '#fcd34d', '#86efac', '#f9a8d4', '#fdba74'];

  // ---------------- Kafka vs RabbitMQ ----------------
  function kafka(root) {
    var GROUPS = ['billing', 'analytics', 'search'];
    var state, timer = null, speed = 1, running = !reduce, visible = false, nextId = 1;

    function reset(mode) {
      nextId = 1;
      state = mode === 'rabbit'
        ? { mode: 'rabbit', queue: [], workers: [{ busy: null, left: 0 }, { busy: null, left: 0 }], done: 0 }
        : { mode: 'kafka', log: [], groups: [{ name: GROUPS[0], off: 0 }, { name: GROUPS[1], off: 0 }] };
      for (var i = 0; i < 4; i++) produce(true);
      draw();
    }

    function produce(silent) {
      var msg = { id: nextId++, c: COLORS[(nextId - 2) % COLORS.length] };
      if (state.mode === 'kafka') state.log.push(msg); else state.queue.push(msg);
      if (!silent) draw();
    }

    function tick() {
      if (state.mode === 'kafka') {
        // each group reads one event per tick, at its own pace
        state.groups.forEach(function (g, i) {
          if (g.off < state.log.length && (i === 0 || Math.random() > 0.35 * i)) g.off++;
        });
        if (Math.random() < 0.45) produce(true);
      } else {
        state.workers.forEach(function (w) {
          if (w.busy) { w.left--; if (w.left <= 0) { w.busy = null; state.done++; } }
          if (!w.busy && state.queue.length) { w.busy = state.queue.shift(); w.left = 2 + Math.floor(Math.random() * 2); }
        });
        if (Math.random() < 0.5) produce(true);
      }
      if (state.mode === 'kafka' && state.log.length > 40) {
        // retention: trim the oldest events nobody needs on screen, keep offsets aligned
        var cut = state.log.length - 40;
        state.log.splice(0, cut);
        state.groups.forEach(function (g) { g.off = Math.max(0, g.off - cut); });
      }
      if (state.mode === 'rabbit' && state.queue.length > 24) state.queue.length = 24;
      draw();
    }

    function loop() {
      clearInterval(timer); timer = null;
      if (running && visible) timer = setInterval(tick, 900 / speed);
    }

    // ---- UI
    root.classList.add('play-box');
    root.innerHTML = '';
    var head = el('div', 'play-head');
    var tabs = el('div', 'play-tabs');
    tabs.setAttribute('role', 'tablist');
    var tK = btn('Kafka: a log'), tR = btn('RabbitMQ: a queue');
    [tK, tR].forEach(function (t) { t.setAttribute('role', 'tab'); tabs.appendChild(t); });
    head.appendChild(tabs);
    root.appendChild(head);

    var caption = el('p', 'play-caption');
    caption.setAttribute('aria-live', 'polite');
    root.appendChild(caption);
    var stage = el('div', 'play-stage');
    root.appendChild(stage);

    var ctrls = el('div', 'play-ctrls');
    var bProduce = btn('+ Produce', 'btn--primary'), bAdd = btn('+ Consumer'), bReplay = btn('Replay'),
      bRun = btn(''), bSpeed = btn('1x'), bStep = btn('Step');
    [bProduce, bAdd, bReplay, bRun, bStep, bSpeed].forEach(function (b) { ctrls.appendChild(b); });
    root.appendChild(ctrls);

    tK.onclick = function () { reset('kafka'); };
    tR.onclick = function () { reset('rabbit'); };
    bProduce.onclick = function () { produce(); };
    bAdd.onclick = function () {
      if (state.mode === 'kafka') {
        if (state.groups.length < 3) state.groups.push({ name: GROUPS[state.groups.length], off: 0 });
      } else if (state.workers.length < 4) state.workers.push({ busy: null, left: 0 });
      draw();
    };
    bReplay.onclick = function () {
      if (state.mode !== 'kafka') return;
      state.groups[state.groups.length - 1].off = 0;
      draw();
    };
    bRun.onclick = function () { running = !running; loop(); draw(); };
    bStep.onclick = function () { tick(); };
    bSpeed.onclick = function () { speed = speed === 1 ? 2 : speed === 2 ? 4 : 1; bSpeed.textContent = speed + 'x'; loop(); };

    function cell(msg, extra) {
      var c = el('span', 'msg' + (extra ? ' ' + extra : ''), msg.id);
      c.style.setProperty('--c', msg.c);
      return c;
    }

    function draw() {
      var k = state.mode === 'kafka';
      tK.setAttribute('aria-selected', k ? 'true' : 'false');
      tR.setAttribute('aria-selected', k ? 'false' : 'true');
      tK.classList.toggle('on', k); tR.classList.toggle('on', !k);
      bAdd.textContent = k ? '+ Consumer group' : '+ Worker';
      bAdd.disabled = k ? state.groups.length >= 3 : state.workers.length >= 4;
      bReplay.disabled = !k;
      bReplay.title = k ? 'Rewind the last group to the start' : 'A queue has no replay: once acked, a message is gone';
      bRun.textContent = running ? 'Pause' : 'Play';
      stage.innerHTML = '';

      if (k) {
        caption.textContent = 'Events stay in the log. Each consumer group keeps its own bookmark (offset), so groups read at their own pace and can replay history.';
        var lane = el('div', 'lane');
        lane.appendChild(el('span', 'lane-label mono', 'topic: orders'));
        var row = el('div', 'log');
        state.log.forEach(function (msg) { row.appendChild(cell(msg)); });
        lane.appendChild(row);
        stage.appendChild(lane);
        row.scrollLeft = row.scrollWidth;
        state.groups.forEach(function (g, i) {
          var gl = el('div', 'group');
          var lag = state.log.length - g.off;
          gl.appendChild(el('span', 'lane-label mono', g.name + '  offset ' + g.off + '  lag ' + lag));
          var track = el('div', 'log log--ghost');
          state.log.forEach(function (msg, j) {
            track.appendChild(cell(msg, j < g.off ? 'read' : j === g.off ? 'next' : 'ahead'));
          });
          gl.appendChild(track);
          stage.appendChild(gl);
          var nx = track.querySelector('.next');
          track.scrollLeft = nx ? Math.max(0, nx.offsetLeft - track.offsetLeft - track.clientWidth / 2) : track.scrollWidth;
          if (i === state.groups.length - 1) gl.classList.add('last');
        });
      } else {
        caption.textContent = 'Each message goes to exactly one worker. When the worker acks it, it is removed. Add workers to drain the queue faster. There is nothing to replay.';
        var q = el('div', 'lane');
        q.appendChild(el('span', 'lane-label mono', 'queue: jobs  waiting ' + state.queue.length + '  done ' + state.done));
        var qr = el('div', 'log');
        if (!state.queue.length) qr.appendChild(el('span', 'empty mono', 'empty'));
        state.queue.forEach(function (msg) { qr.appendChild(cell(msg)); });
        q.appendChild(qr);
        stage.appendChild(q);
        var ws = el('div', 'workers');
        state.workers.forEach(function (w, i) {
          var wb = el('div', 'worker' + (w.busy ? ' busy' : ''));
          wb.appendChild(el('span', 'mono', 'worker ' + (i + 1)));
          if (w.busy) wb.appendChild(cell(w.busy, 'working'));
          else wb.appendChild(el('span', 'idle mono', 'idle'));
          ws.appendChild(wb);
        });
        stage.appendChild(ws);
      }
    }

    reset('kafka');
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; loop(); }, { threshold: 0.2 }).observe(root);
    } else { visible = true; loop(); }
  }

  // ---------------- RAG or fine-tune? ----------------
  var QS = [
    { q: 'Does the model need facts that change often, or facts private to your organisation?',
      a: [['Yes, a lot', { r: 2 }, 'Fresh or private facts belong in retrieval, not in model weights.'], ['Some', { r: 1 }], ['No, general knowledge is fine', {}]] },
    { q: 'Do answers need to point to a source the user can check?',
      a: [['Yes, citations matter', { r: 2 }, 'Retrieval gives you the exact passages to cite. A fine-tuned model cannot show where a fact came from.'], ['Nice to have', { r: 1 }], ['No', {}]] },
    { q: 'Is the real problem the style, tone or output format, not missing knowledge?',
      a: [['Yes', { f: 2 }, 'Consistent tone and format are behaviour, which is what fine-tuning teaches.'], ['Partly', { f: 1 }], ['No', {}]] },
    { q: 'Do you have hundreds of good examples of the exact output you want?',
      a: [['Yes', { f: 2 }, 'You have the training data fine-tuning needs.'], ['A few dozen', { f: 1 }], ['No', { r: 1 }, 'Without examples, fine-tuning has nothing to learn from. Start with retrieval and a good prompt.']] },
    { q: 'Is it a narrow, repetitive task, like classifying tickets or extracting fields into a fixed format?',
      a: [['Yes', { f: 2 }, 'Narrow repeated tasks are where a tuned model shines.'], ['Somewhat', { f: 1 }], ['No, it is open-ended', { r: 1 }]] },
    { q: 'How tight are latency and cost per request?',
      a: [['Very tight', { f: 1 }, 'Retrieval adds a lookup and extra context tokens to every call. A tuned model can work with shorter prompts.'], ['Normal', {}], ['Not a big concern', {}]] },
    { q: 'How often does the underlying information change?',
      a: [['Daily or weekly', { r: 2 }, 'Re-indexing documents is cheap. Re-training a model every week is not.'], ['Monthly', { r: 1 }], ['Rarely', {}]] },
    { q: 'Should different users see different documents?',
      a: [['Yes', { r: 1 }, 'Retrieval can filter by permission at query time. Anything trained into the weights is visible to everyone.'], ['No', {}]] }
  ];

  var NEWSLETTER = 'https://www.linkedin.com/newsletters/7537498051188379648/';

  function quiz(root) {
    var base = (document.querySelector('script[src*="assets/play.js"]').getAttribute('src') || '').replace(/assets\/play\.js.*$/, '');
    var answers = [];
    root.classList.add('play-box', 'quiz');

    function fromHash() {
      var m = /quiz=([0-9]{8})/.exec(location.hash);
      if (!m) return null;
      var a = m[1].split('').map(Number);
      for (var i = 0; i < QS.length; i++) if (!(a[i] >= 0 && a[i] < QS[i].a.length)) return null;
      return a;
    }

    function ask(i) {
      root.innerHTML = '';
      var top = el('div', 'quiz-top');
      top.appendChild(el('span', 'mono', 'Question ' + (i + 1) + ' of ' + QS.length));
      var bar = el('div', 'quiz-bar'); var fill = el('i'); fill.style.width = (i / QS.length * 100) + '%';
      bar.appendChild(fill); top.appendChild(bar);
      root.appendChild(top);
      var h = el('h3', 'quiz-q', QS[i].q);
      h.tabIndex = -1;
      root.appendChild(h);
      var opts = el('div', 'quiz-opts');
      QS[i].a.forEach(function (a, j) {
        var b = btn(a[0], 'quiz-opt');
        b.onclick = function () { answers[i] = j; if (i + 1 < QS.length) ask(i + 1); else result(true); };
        opts.appendChild(b);
      });
      root.appendChild(opts);
      if (i > 0) {
        var back = btn('← Back', 'btn--ghost');
        back.onclick = function () { ask(i - 1); };
        root.appendChild(back);
      }
      if (i > 0) h.focus({ preventScroll: true });
    }

    function result(fresh) {
      var r = 0, f = 0, why = [];
      answers.forEach(function (j, i) {
        var a = QS[i].a[j];
        r += a[1].r || 0; f += a[1].f || 0;
        if (a[2]) why.push(a[2]);
      });
      var verdict, line;
      if (r >= f + 2) { verdict = 'RAG'; line = 'Your problem is mostly about knowledge: what the model should know and show. Retrieval fits.'; }
      else if (f >= r + 2) { verdict = 'Fine-tune'; line = 'Your problem is mostly about behaviour: how the model should answer. Fine-tuning fits, once a prompt-only baseline falls short.'; }
      else { verdict = 'Both, start with RAG'; line = 'You need knowledge and behaviour. Get retrieval and an eval set working first, then fine-tune for the style that prompts cannot fix.'; }

      var code = answers.join('');
      if (fresh) {
        try { history.replaceState(null, '', '#quiz=' + code); } catch (e) { location.hash = 'quiz=' + code; }
      }
      root.innerHTML = '';
      var card = el('div', 'quiz-result');
      card.appendChild(el('p', 'eyebrow mono', '// your result'));
      var h = el('h3', null, verdict);
      h.tabIndex = -1;
      card.appendChild(h);
      card.appendChild(el('p', 'quiz-line', line));
      var meter = el('div', 'quiz-meter');
      meter.innerHTML = '<span class="mono">knowledge ' + r + '</span><div><i style="width:' + Math.round(r / Math.max(1, r + f) * 100) + '%"></i></div><span class="mono">behaviour ' + f + '</span>';
      card.appendChild(meter);
      if (why.length) {
        var ul = el('ul', 'quiz-why');
        why.forEach(function (w) { ul.appendChild(el('li', null, w)); });
        card.appendChild(ul);
      }
      card.appendChild(el('p', 'quiz-note', 'Either way, build a small eval set first. It tells you whether a change helped.'));
      var acts = el('div', 'quiz-acts');
      var read = el('a', 'btn btn--primary btn--sm', 'Read: RAG or fine-tuning?');
      read.href = base + 'blog/rag-vs-fine-tuning/';
      var news = el('a', 'btn btn--sm', 'Get the newsletter');
      news.href = NEWSLETTER; news.target = '_blank'; news.rel = 'noopener';
      var share = btn('Copy link to result');
      share.onclick = function () {
        var url = location.href.split('#')[0] + '#quiz=' + code;
        function done() { share.textContent = 'Link copied'; setTimeout(function () { share.textContent = 'Copy link to result'; }, 1800); }
        if (navigator.share && /Mobi|Android/i.test(navigator.userAgent)) navigator.share({ title: 'RAG or fine-tune? My result: ' + verdict, url: url }).catch(function () {});
        else if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('Copy this link', url); });
        else prompt('Copy this link', url);
      };
      var again = btn('Start over', 'btn--ghost');
      again.onclick = function () {
        answers = [];
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        ask(0);
      };
      [read, news, share, again].forEach(function (b) { acts.appendChild(b); });
      card.appendChild(acts);
      root.appendChild(card);
      if (fresh) h.focus({ preventScroll: true });
    }

    var pre = fromHash();
    if (pre) { answers = pre; result(false); } else ask(0);
  }

  function mount(n) {
    if (n.dataset.mounted) return;
    n.dataset.mounted = '1';
    if (n.dataset.play === 'kafka') kafka(n); else if (n.dataset.play === 'quiz') quiz(n);
  }
  function init() { document.querySelectorAll('[data-play]').forEach(mount); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
