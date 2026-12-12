// Terminal mode: a tiny CLI over the site. Press ~ or tap >_ to open.
(function () {
  var BASE = (function () {
    var s = document.querySelector('script[src*="assets/main.js"], script[src*="assets/sub.js"]');
    return s ? s.getAttribute('src').replace(/assets\/(main|sub)\.js.*$/, '') : '';
  })();

  var LINKS = [
    ['linkedin', 'https://www.linkedin.com/in/dbalodia'], ['github', 'https://github.com/db-sc'],
    ['x', 'https://x.com/dbalodia'], ['youtube', 'https://www.youtube.com/@dbalodia'],
    ['medium', 'https://medium.com/@dbroxx'], ['dev', 'https://dev.to/dbalodia'], ['hashnode', 'https://hashnode.com/@dbalodia'], ['quora', 'https://www.quora.com/profile/Dheeraj-Balodia']
  ];
  var POSTS = [
    ['mcp-explained', 'What MCP actually does, in plain words'],
    ['rag-vs-fine-tuning', 'RAG or fine-tuning? They solve different problems'],
    ['modular-monolith-first', 'Start with a modular monolith, split later'],
    ['ai-agent-mistakes', '5 mistakes teams make with AI agents'],
    ['boring-architecture', 'Your first architecture should be boring'],
    ['kafka-vs-rabbitmq', 'Kafka or RabbitMQ? The difference in plain words'],
    ['delete-code', 'Good engineers write code. Great architects delete it.']
  ];

  var CMDS = {
    help: function () {
      return ['Commands:',
        '  whoami      who is this',
        '  skills      what I work with',
        '  projects    open-source demos',
        '  blog        list articles  (blog 2 opens the second)',
        '  contact     email and profiles',
        '  resume      download my resume',
        '  hire        the 30-second recruiter view',
        '  play        interactive demos  (play kafka, play quiz)',
        '  ask <q>     ask my site assistant',
        '  clear       clear the screen',
        '  exit        close the terminal'];
    },
    whoami: function () {
      return ['Dheeraj Balodia, Technical Architect. Jaipur, India.',
        '9+ years building software, 7+ in fintech.',
        'Event-driven cloud platforms and agentic AI: RAG and LLM apps, MCP, Kafka, Cassandra, Azure, AWS, GCP.'];
    },
    skills: function () {
      return ['ai        agentic AI, RAG, Claude, Azure OpenAI, MCP, guardrails, evals',
        'data      Kafka, RabbitMQ, Cassandra, MongoDB, SQL, Redis, Spark',
        'cloud     Azure, AWS, GCP, Kubernetes, Docker, CI/CD',
        'code      .NET / C#, Node.js, Java, Python, React, Next.js',
        'design    microservices, event-driven, DDD, system design'];
    },
    projects: function () {
      return [['rag-eval-harness    compare chunking + retrieval with recall@k and MRR', 'https://github.com/db-sc/rag-eval-harness'],
        ['mcp-server-starter  a minimal MCP server with two example tools', 'https://github.com/db-sc/mcp-server-starter'],
        ['db-sc.github.io     this site', 'https://github.com/db-sc/db-sc.github.io']];
    },
    blog: function (arg) {
      var n = parseInt(arg, 10);
      if (n >= 1 && n <= POSTS.length) { go(BASE + 'blog/' + POSTS[n - 1][0] + '/'); return ['opening ' + POSTS[n - 1][1] + ' ...']; }
      return POSTS.map(function (p, i) { return [(i + 1) + '. ' + p[1], BASE + 'blog/' + p[0] + '/']; })
        .concat(['type "blog 3" to open one']);
    },
    contact: function () {
      return [['email     dbalodia@gmail.com', 'mailto:dbalodia@gmail.com']].concat(
        LINKS.map(function (l) { return [(l[0] + '          ').slice(0, 10) + l[1].replace(/^https:\/\/(www\.)?/, ''), l[1]]; }));
    },
    resume: function () { go(BASE + 'assets/files/Dheeraj_Balodia_Resume.pdf', true); return ['opening resume ...']; },
    hire: function () {
      close();
      if (window.DBSite) window.DBSite.openHire(); else location.href = BASE + '#hire';
      return [];
    },
    ask: function (arg) {
      close();
      if (window.DBSite) {
        window.DBSite.openAsk();
        if (arg) setTimeout(function () {
          var f = document.querySelector('.ask-form'), i = f && f.querySelector('input');
          if (i) { i.value = arg; f.requestSubmit ? f.requestSubmit() : f.dispatchEvent(new Event('submit')); }
        }, 400);
      } else location.href = BASE + '#ask';
      return [];
    },
    play: function (arg) {
      var a = (arg || '').toLowerCase();
      var k = /^(kafka|rabbit|rabbitmq|sim)/.test(a) ? 'kafka' : /^(quiz|rag|fine)/.test(a) ? 'quiz' : '';
      if (k) { go(BASE + 'play/#' + k); return ['opening the ' + (k === 'kafka' ? 'Kafka vs RabbitMQ simulator' : 'RAG or fine-tune quiz') + ' ...']; }
      return [['play kafka   Kafka vs RabbitMQ simulator', BASE + 'play/#kafka'], ['play quiz    RAG or fine-tune? decision quiz', BASE + 'play/#quiz'],
        'type "play kafka" or "play quiz"'];
    },
    clear: function () { out.innerHTML = ''; return []; },
    exit: function () { close(); return []; },
    sudo: function () { return ['nice try.']; },
    ls: function () { return ['about  skills  projects  blog  play  contact  resume.pdf']; }
  };
  CMDS.cv = CMDS.resume; CMDS.quit = CMDS.exit; CMDS.about = CMDS.whoami; CMDS.cls = CMDS.clear;

  var box, out, input, last = null, history = [], hi = 0;

  function go(url, blank) { if (blank) window.open(url, '_blank', 'noopener'); else location.href = url; }

  function line(item, cls) {
    var p = document.createElement('p');
    if (cls) p.className = cls;
    if (Array.isArray(item)) {
      var a = document.createElement('a');
      a.href = item[1]; a.textContent = item[0];
      if (/^https?:/.test(item[1])) { a.target = '_blank'; a.rel = 'noopener'; }
      p.appendChild(a);
    } else p.textContent = item;
    out.appendChild(p);
  }

  function run(raw) {
    var cmd = raw.trim();
    line('dheeraj@universe:~$ ' + cmd, 'term-echo');
    if (!cmd) return;
    history.push(cmd); hi = history.length;
    var parts = cmd.split(/\s+/), name = parts[0].toLowerCase(), arg = parts.slice(1).join(' ');
    var fn = CMDS[name];
    var res = fn ? fn(arg) : ['command not found: ' + name + '. type "help"'];
    res.forEach(function (r) { line(r); });
    out.scrollTop = out.scrollHeight;
  }

  function build() {
    box = document.createElement('div');
    box.className = 'term';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Terminal mode');
    box.innerHTML =
      '<div class="term-win">' +
        '<div class="term-bar"><i></i><i></i><i></i><span class="mono">dheeraj@universe: ~</span>' +
        '<button type="button" class="term-x mono" aria-label="Close terminal">esc</button></div>' +
        '<div class="term-out mono" aria-live="polite"></div>' +
        '<form class="term-form mono"><label for="term-in">$</label>' +
        '<input id="term-in" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-label="Command">' +
        '</form>' +
        '<div class="term-keys mono">' +
          ['help', 'whoami', 'skills', 'projects', 'blog', 'play', 'contact', 'hire'].map(function (c) {
            return '<button type="button" data-c="' + c + '">' + c + '</button>';
          }).join('') +
        '</div>' +
      '</div>';
    document.body.appendChild(box);
    out = box.querySelector('.term-out');
    input = box.querySelector('input');
    box.querySelector('form').addEventListener('submit', function (e) { e.preventDefault(); run(input.value); input.value = ''; });
    box.querySelector('.term-x').addEventListener('click', close);
    box.querySelectorAll('.term-keys button').forEach(function (b) {
      b.addEventListener('click', function () { run(b.dataset.c); });
    });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowUp' && history.length) { hi = Math.max(0, hi - 1); input.value = history[hi]; e.preventDefault(); }
      else if (e.key === 'ArrowDown' && history.length) { hi = Math.min(history.length, hi + 1); input.value = history[hi] || ''; e.preventDefault(); }
    });
    line('Welcome to terminal mode. Type "help", or tap a command below.');
  }

  function open() {
    if (!box) build();
    last = document.activeElement;
    box.classList.add('open');
    document.documentElement.classList.add('modal-open');
    setTimeout(function () { input.focus(); }, 30);
  }
  function close() {
    if (!box) return;
    box.classList.remove('open');
    document.documentElement.classList.remove('modal-open');
    if (last && last.focus) last.focus();
  }

  window.DBTerm = { open: open, close: close };
})();
