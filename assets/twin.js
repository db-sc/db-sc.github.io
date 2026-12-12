// "Ask Dheeraj": BM25 search over assets/knowledge.json, entirely in the browser.
// No model, no API key, nothing sent anywhere. Answers are the best-matching
// sentences from my own writing, with links to where they came from.
(function () {
  var STOP = ('a an and are as at be but by can do does for from has have how i if in into is it its me my of on or ' +
    'so than that the their them then there these they this to was we what when where which who why will with you your ' +
    'about tell dheeraj balodia his he him please could would should any some much many more most also just').split(' ');
  var stop = {};
  STOP.forEach(function (w) { stop[w] = 1; });

  // A few synonyms so plain questions find the right facts.
  var SYN = {
    experience: ['years', 'career'], exp: ['years'], years: ['experience'],
    job: ['role', 'roles'], work: ['role', 'platform'], working: ['role'], company: ['role', 'nav'],
    hire: ['hiring', 'roles', 'opportunities'], hiring: ['roles', 'opportunities'], available: ['notice', 'relocating'],
    relocate: ['relocating', 'relocation'], relocation: ['relocating'], move: ['relocating'], visa: ['relocating'],
    notice: ['notice'], salary: ['contact'], email: ['email', 'contact'], contact: ['email', 'linkedin'], reach: ['email'],
    skills: ['stack'], skill: ['stack'], tech: ['stack'], technologies: ['stack'], languages: ['stack'],
    k8s: ['kubernetes'], llm: ['llm', 'agents', 'rag'], llms: ['llm'], genai: ['ai', 'agents', 'rag'], gpt: ['openai'],
    ai: ['agents', 'agentic'], agent: ['agents', 'agentic'], team: ['lead', 'engineers'], manage: ['lead'], lead: ['leadership'],
    education: ['btech', 'lnmiit'], degree: ['btech'], college: ['lnmiit'], study: ['btech'],
    microservice: ['microservices'], monolith: ['modular'], queue: ['rabbitmq'], streaming: ['kafka'],
    github: ['github', 'open'], projects: ['github', 'demo'], project: ['github', 'demo'], blog: ['writing', 'articles'],
    posts: ['writing'], articles: ['writing'], azure: ['azure'], cloud: ['azure', 'aws', 'gcp'],
    fintech: ['fintech', 'hedge'], finance: ['fintech'], location: ['jaipur', 'based'], live: ['jaipur'], based: ['jaipur']
  };

  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 4 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tokens(s) {
    return (s.toLowerCase().replace(/[^a-z0-9.+#]+/g, ' ').match(/[a-z0-9.+#]+/g) || [])
      .map(function (w) { return w.replace(/^\.+|\.+$/g, ''); })
      .filter(function (w) { return w && !stop[w]; })
      .map(stem);
  }

  var docs = [], df = {}, avg = 0, ready = null;

  function build(data) {
    docs = data.map(function (d) {
      // Title and keywords count double: they say what a chunk is about.
      var toks = tokens(d.t + ' ' + d.t + ' ' + d.k + ' ' + d.k + ' ' + d.x);
      var tf = {};
      toks.forEach(function (w) { tf[w] = (tf[w] || 0) + 1; });
      Object.keys(tf).forEach(function (w) { df[w] = (df[w] || 0) + 1; });
      return { d: d, tf: tf, len: toks.length };
    });
    avg = docs.reduce(function (a, x) { return a + x.len; }, 0) / docs.length;
  }

  function search(q) {
    var qt = tokens(q), extra = [];
    qt.forEach(function (w) { (SYN[w] || []).forEach(function (s) { extra.push(stem(s)); }); });
    var terms = qt.concat(extra), N = docs.length, k1 = 1.4, b = 0.7;
    var scored = docs.map(function (x) {
      var s = 0;
      terms.forEach(function (w, i) {
        var f = x.tf[w]; if (!f) return;
        var idf = Math.log(1 + (N - df[w] + 0.5) / (df[w] + 0.5));
        var wgt = i < qt.length ? 1 : 0.6; // synonyms count a bit less
        s += wgt * idf * (f * (k1 + 1)) / (f + k1 * (1 - b + b * x.len / avg));
      });
      return { x: x, s: s };
    }).filter(function (r) { return r.s > 0; });
    scored.sort(function (a, b2) { return b2.s - a.s; });
    return { hits: scored.slice(0, 3), terms: terms, qt: qt };
  }

  // Pick the one or two sentences from a chunk that best match the question.
  function bestSentences(text, terms, n) {
    var sents = text.split(/(?<=[.!?])\s+(?=[A-Z0-9"'(])/);
    var set = {}; terms.forEach(function (t) { set[t] = 1; });
    var ranked = sents.map(function (s, i) {
      var sc = 0; tokens(s).forEach(function (w) { if (set[w]) sc++; });
      return { s: s.trim(), i: i, sc: sc };
    });
    var top = ranked.slice().sort(function (a, b) { return b.sc - a.sc || a.i - b.i; }).slice(0, n);
    if (!top.length || top[0].sc === 0) top = ranked.slice(0, n);
    return top.sort(function (a, b) { return a.i - b.i; }).map(function (r) { return r.s; }).join(' ');
  }

  var panel, log, input, chips;
  var SUGGEST = ['How many years of experience?', 'What is your tech stack?', 'Are you open to relocating?',
    'RAG or fine-tuning?', 'What does MCP do?', 'Kafka or RabbitMQ?', 'How do I contact you?'];

  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }

  function say(who, text, sources) {
    var m = el('div', 'ask-msg ask-msg--' + who);
    m.appendChild(el('p', '', text));
    if (sources && sources.length) {
      var row = el('div', 'ask-src');
      sources.forEach(function (s) {
        var a = el('a', 'mono', s.t.length > 46 ? s.t.slice(0, 44) + '…' : s.t);
        a.href = s.u;
        a.addEventListener('click', function () {
          if (s.u.charAt(0) === '#') {
            var close = panel.querySelector('.js-ask-close'); if (close) close.click();
            if (s.u === '#hire' && window.DBSite) { setTimeout(function () { window.DBSite.openHire(); }, 50); }
          }
        });
        row.appendChild(a);
      });
      m.appendChild(row);
    }
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
  }

  function answer(q) {
    var low = q.toLowerCase();
    if (/^\s*(hi|hello|hey|namaste|yo)\b/.test(low) && tokens(q).length <= 2) {
      return say('bot', "Hi! Ask me about my experience, my stack, what I'm looking for, or any of my posts.");
    }
    if (/salary|ctc|compensation|package|pay\b|lpa|aed|€|\$/.test(low)) {
      return say('bot', "Happy to talk about that directly. Email me at dbalodia@gmail.com and we can set up a call.",
        [{ t: 'Contact', u: '#contact' }]);
    }
    var r = search(q);
    if (!r.hits.length || r.hits[0].s < 1.2) {
      return say('bot', "I don't have a good answer for that in my writing yet. Email me at dbalodia@gmail.com and I'll reply myself.",
        [{ t: 'Contact', u: '#contact' }]);
    }
    var top = r.hits[0], text = bestSentences(top.x.d.x, r.terms, 2), src = [top.x.d];
    var second = r.hits[1];
    var sameKind = second && (second.x.d.u.charAt(0) === '#') === (top.x.d.u.charAt(0) === '#');
    if (second && sameKind && second.s >= top.s * 0.8 && second.x.d.t.split(':')[0] !== top.x.d.t.split(':')[0]) {
      text += ' ' + bestSentences(second.x.d.x, r.terms, 1);
      src.push(second.x.d);
    }
    say('bot', text, src.map(function (d) { return { t: d.t, u: d.u }; }));
  }

  function ask(q) {
    q = (q || '').trim();
    if (!q) return;
    say('you', q);
    ready.then(function () { answer(q); }, function () {
      say('bot', "Sorry, I couldn't load my notes. You can email me at dbalodia@gmail.com.");
    });
  }

  window.AskDheeraj = {
    init: function (p) {
      if (panel) return;
      panel = p;
      log = p.querySelector('.ask-log');
      input = p.querySelector('input');
      chips = p.querySelector('.ask-chips');
      ready = fetch('assets/knowledge.json?v=10').then(function (r) { return r.json(); }).then(build);
      say('bot', "Hi! This assistant searches what I've written and answers in my own words, with a link to the source. Try one of these, or type your own.");
      SUGGEST.forEach(function (s) {
        var c = el('button', 'ask-chip', s); c.type = 'button';
        c.addEventListener('click', function () { ask(s); });
        chips.appendChild(c);
      });
      p.querySelector('form').addEventListener('submit', function (e) {
        e.preventDefault(); var q = input.value; input.value = ''; ask(q);
      });
    }
  };
})();
