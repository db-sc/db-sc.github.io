"""Renders the blog, RSS feed, sitemap and the "Ask Dheeraj" knowledge file.

The site itself has no build step: this script only turns content/blog/*.md into
static HTML that is committed with everything else. Run it after editing a post:

    python tools/build.py
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://db-sc.github.io"
PUBLISHED = "2026-12-12"


def _human(d):
    import datetime
    return datetime.date.fromisoformat(d).strftime("%d %b %Y").lstrip("0")


def _rfc(d):
    import datetime
    return datetime.date.fromisoformat(d).strftime("%a, %d %b %Y 08:00:00 +0000")
AUTHOR = "Dheeraj Balodia"
V = "11"  # asset cache-buster, keep in step with index.html

SOCIAL = [
    ("LinkedIn", "https://www.linkedin.com/in/dbalodia"),
    ("GitHub", "https://github.com/db-sc"),
    ("X", "https://x.com/dbalodia"),
    ("YouTube", "https://www.youtube.com/@dbalodia"),
    ("Medium", "https://medium.com/@dbroxx"),
    ("DEV", "https://dev.to/dbalodia"),
    ("Hashnode", "https://hashnode.com/@dbalodia"),
    ("Quora", "https://www.quora.com/profile/Dheeraj-Balodia"),
]


# ---------- tiny markdown ----------

def slugify(s):
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def inline(s):
    s = html.escape(s, quote=False)
    s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
    s = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", s)
    s = re.sub(r"\[([^\]]+)\]\((https?://[^)]+)\)",
               r'<a href="\2" target="_blank" rel="noopener">\1</a>', s)
    return s


def plain(s):
    s = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", s)
    return s.replace("**", "").replace("`", "")


def md_to_html(md):
    out, para, lst, ltype = [], [], [], None

    def flush():
        nonlocal para, lst, ltype
        if para:
            out.append("<p>" + inline(" ".join(para)) + "</p>")
            para = []
        if lst:
            out.append(f"<{ltype}>" + "".join(f"<li>{inline(i)}</li>" for i in lst) + f"</{ltype}>")
            lst, ltype = [], None

    for line in md.splitlines():
        t = line.strip()
        if not t:
            flush()
        elif t.startswith("## "):
            flush()
            h = t[3:]
            out.append(f'<h2 id="{slugify(h)}">{inline(h)}</h2>')
        elif t.startswith("- "):
            if para or ltype == "ol":
                flush()
            ltype = "ul"
            lst.append(t[2:])
        elif re.match(r"\d+\. ", t):
            if para or ltype == "ul":
                flush()
            ltype = "ol"
            lst.append(re.sub(r"^\d+\. ", "", t))
        else:
            if lst:
                flush()
            para.append(t)
    flush()
    return "\n".join(out)


def sections(md):
    """[(heading or None, plain text)] used for the knowledge file."""
    res, head, buf = [], None, []
    for line in md.splitlines():
        if line.startswith("## "):
            if buf:
                res.append((head, " ".join(buf)))
            head, buf = line[3:].strip(), []
        elif line.strip():
            buf.append(plain(re.sub(r"^(- |\d+\. )", "", line.strip())))
    if buf:
        res.append((head, " ".join(buf)))
    return res


# ---------- load posts ----------

def load_posts():
    posts = []
    for f in sorted((ROOT / "content" / "blog").glob("*.md")):
        head, body = f.read_text(encoding="utf-8").split("\n---\n", 1)
        meta = {}
        for line in head.splitlines():
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
        meta["order"] = int(meta["order"])
        meta["tags"] = [t.strip() for t in meta["tags"].split(",")]
        meta["body"] = body.strip()
        words = len(re.findall(r"\w+", body))
        meta["words"] = words
        meta["minutes"] = max(1, round(words / 220))
        meta["url"] = f"{SITE}/blog/{meta['slug']}/"
        posts.append(meta)
    return sorted(posts, key=lambda p: p["order"])


# ---------- templates ----------

FONTS = ('<link rel="preconnect" href="https://fonts.googleapis.com">'
         '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>'
         '<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500'
         '&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">')


def social_links(cls="social"):
    return (f'<ul class="{cls}" aria-label="Elsewhere">' +
            "".join(f'<li><a href="{u}" target="_blank" rel="noopener me">{n}</a></li>' for n, u in SOCIAL) +
            "</ul>")


def page(title, desc, canonical, body, depth, og_type="website", og_image=None, jsonld=None, extra_head="", play=False):
    pre = "../" * depth
    img = og_image or f"{SITE}/assets/og.png"
    ld = f'<script type="application/ld+json">{json.dumps(jsonld, ensure_ascii=False)}</script>' if jsonld else ""
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{html.escape(title)}</title>
<meta name="description" content="{html.escape(desc)}">
<link rel="canonical" href="{canonical}">
<meta name="theme-color" content="#05060f">
<meta name="author" content="{AUTHOR}">
<meta property="og:type" content="{og_type}">
<meta property="og:title" content="{html.escape(title)}">
<meta property="og:description" content="{html.escape(desc)}">
<meta property="og:url" content="{canonical}">
<meta property="og:image" content="{img}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@dbalodia">
<link rel="alternate" type="application/rss+xml" title="Dheeraj Balodia: writing" href="{SITE}/feed.xml">
<link rel="icon" href="{pre}assets/favicon.svg" type="image/svg+xml">
{FONTS}
<link rel="stylesheet" href="{pre}assets/styles.css?v={V}">
{extra_head}{ld}
</head>
<body class="sub">
<a class="skip" href="#main">Skip to content</a>
<div class="starbg" aria-hidden="true"></div>
<header class="nav">
  <a href="{pre}" class="brand" aria-label="Dheeraj Balodia, home"><span class="brand-mark">DB</span><span class="brand-name">Dheeraj Balodia</span></a>
  <nav aria-label="Site">
    <a href="{pre}blog/" class="nav-hide-sm">Writing</a>
    <a href="{pre}#work" class="nav-hide-sm">Work</a>
    <a href="{pre}#hire" class="nav-hire">Hiring? 30-sec view</a>
  </nav>
</header>
<main id="main">
{body}
</main>
<footer class="footer mono">
  <span>© 2026 Dheeraj Balodia</span>
  {social_links("social social--foot")}
  <a href="{pre}feed.xml">RSS</a>
</footer>
<script src="{pre}assets/sub.js?v={V}" defer></script>{play_js(pre) if play else ""}
</body>
</html>
"""


def media(p, pre):
    if p.get("reel"):
        r = p["reel"]
        return (f'<figure class="article-reel"><div class="reel-box">'
                f'<video class="js-reel" src="{pre}assets/reels/{r}.mp4" poster="{pre}assets/img/{r}.webp" '
                f'muted playsinline loop preload="none" width="540" height="960" '
                f'aria-label="{p.get("reelLength", "30-second")} reel: {html.escape(p["title"])}"></video>'
                f'<button type="button" class="reel-sound mono" aria-pressed="false">Tap for sound</button></div>'
                f'<figcaption class="mono">The {p.get("reelLength", "30-second")} version</figcaption></figure>')
    a, b = p.get("artText", p["title"]).split("|")
    return (f'<figure class="article-reel"><div class="post-art post-art--{p.get("art", "grid")}">'
            f'<span>{html.escape(a)}<br><em>{html.escape(b)}</em></span></div></figure>')


def render_post(p, prev, nxt):
    pre = "../../"
    tags = "".join(f"<li>{html.escape(t)}</li>" for t in p["tags"])
    nav = '<nav class="article-nav" aria-label="More posts">'
    nav += (f'<a href="../{prev["slug"]}/" rel="prev"><span class="mono">← Previous</span>{html.escape(prev["title"])}</a>'
            if prev else "<span></span>")
    nav += (f'<a href="../{nxt["slug"]}/" rel="next" class="next"><span class="mono">Next →</span>{html.escape(nxt["title"])}</a>'
            if nxt else "<span></span>")
    nav += "</nav>"
    img = f"{SITE}/assets/img/{p['reel']}.webp" if p.get("reel") else None
    ld = {
        "@context": "https://schema.org", "@type": "BlogPosting",
        "headline": p["title"], "description": p["description"],
        "datePublished": p.get("date", PUBLISHED), "dateModified": p.get("date", PUBLISHED),
        "mainEntityOfPage": p["url"], "url": p["url"], "wordCount": p["words"],
        "keywords": ", ".join(p["tags"]), "inLanguage": "en",
        "author": {"@type": "Person", "name": AUTHOR, "url": SITE + "/",
                   "sameAs": [u for _, u in SOCIAL]},
        "publisher": {"@type": "Person", "name": AUTHOR, "url": SITE + "/"},
    }
    if img:
        ld["image"] = img
    body = f"""<article class="article">
  <header class="article-head">
    <a class="back mono" href="../">← All writing</a>
    <h1>{html.escape(p["title"])}</h1>
    <p class="article-desc">{html.escape(p["description"])}</p>
    <p class="article-meta mono"><span>{AUTHOR}</span><span>{_human(p.get("date", PUBLISHED))}</span><span>{p["minutes"]} min read</span></p>
    <ul class="tags mono">{tags}</ul>
  </header>
  {media(p, pre)}
  <div class="prose">
{md_to_html(p["body"])}
  </div>
  {play_embed(p.get("play"), "../../")}
  <aside class="article-cta">
    <p>I write one idea like this every few days on LinkedIn, usually with a 30-second reel.</p>
    <a class="btn btn--primary" href="https://www.linkedin.com/in/dbalodia" target="_blank" rel="noopener">Follow on LinkedIn</a>
    <a class="btn" href="{pre}#ask">Ask me about it</a>
  </aside>
  {nav}
</article>"""
    return page(f"{p['title']} · {AUTHOR}", p["description"], p["url"], body, 2,
                og_type="article", og_image=img, jsonld=ld,
                extra_head=f'<meta property="article:published_time" content="{p.get('date', PUBLISHED)}">\n', play=bool(p.get("play")))


def play_js(pre):
    return f'<script src="{pre}assets/play.js?v={V}" defer></script>'


PLAYS = {
    "kafka": ("Try it: Kafka vs RabbitMQ",
              "Produce a few messages, add a consumer, then hit Replay. Switch to the queue to see why a job runs once and is gone.",
              "kafka-vs-rabbitmq"),
    "quiz": ("Try it: RAG or fine-tune?",
             "Eight quick questions about your use case. You get a recommendation, the reasons behind it, and a link you can share.",
             "rag-vs-fine-tuning"),
}


def play_block(kind, title, link, eyebrow=True):
    _, lede, _ = PLAYS[kind]
    eb = '<p class="eyebrow mono">// playground</p>' if eyebrow else ""
    return (f'<div class="play-embed" id="{kind}">{eb}'
            f'<h2>{html.escape(title)}</h2><p class="play-caption">{html.escape(lede)}</p>'
            f'<div data-play="{kind}"><noscript>This interactive demo needs JavaScript.</noscript></div>'
            f'<p class="mono" style="font-size:13px;margin-top:12px">{link}</p></div>')


def play_embed(kind, pre):
    if not kind:
        return ""
    return play_block(kind, PLAYS[kind][0], f'<a class="inline-link" href="{pre}play/">More in the playground →</a>')


def render_play():
    blocks = "".join(
        play_block(k, t.replace("Try it: ", ""), f'<a class="inline-link" href="../blog/{slug}/">Read the article →</a>', eyebrow=False)
        for k, (t, _, slug) in PLAYS.items())
    body = f"""<section class="blog-index play-page">
  <p class="eyebrow mono">// playground</p>
  <h1 class="section-title">Learn it by <span class="grad">playing with it</span></h1>
  <p class="section-lede">Two small interactive demos that go with my writing. They run in your browser and nothing is sent anywhere.</p>
  {blocks}
</section>"""
    ld = {"@context": "https://schema.org", "@type": "WebPage", "name": "Playground · " + AUTHOR,
          "url": SITE + "/play/", "author": {"@type": "Person", "name": AUTHOR, "url": SITE + "/"}}
    return page(f"Playground · {AUTHOR}",
                "Interactive demos: a Kafka vs RabbitMQ simulator and a RAG or fine-tune decision quiz, by Dheeraj Balodia.",
                SITE + "/play/", body, 1, jsonld=ld, play=True)


def render_index(posts):
    cards = []
    for p in posts:
        if p.get("reel"):
            art = f'<img src="../assets/img/{p["reel"]}.webp" alt="" loading="lazy" width="540" height="960">'
        else:
            a, b = p.get("artText", p["title"]).split("|")
            art = f'<div class="post-art post-art--{p.get("art", "grid")}"><span>{html.escape(a)}<br><em>{html.escape(b)}</em></span></div>'
        cards.append(f"""<a class="blog-card" href="{p['slug']}/">
  <div class="blog-card-art">{art}</div>
  <div class="blog-card-body">
    <p class="mono blog-card-tags">{' · '.join(html.escape(t) for t in p['tags'])}</p>
    <h2>{html.escape(p['title'])}</h2>
    <p>{html.escape(p['description'])}</p>
    <span class="mono blog-card-meta">{p['minutes']} min read →</span>
  </div>
</a>""")
    body = f"""<section class="blog-index">
  <p class="eyebrow mono">// writing</p>
  <h1 class="section-title">AI and architecture, <span class="grad">explained simply</span></h1>
  <p class="section-lede">Longer versions of my LinkedIn posts and reels. One idea per piece, written for engineers and the people who work with them.</p>
  <div class="blog-list">
{''.join(cards)}
  </div>
</section>"""
    ld = {"@context": "https://schema.org", "@type": "Blog", "name": "Dheeraj Balodia: writing",
          "url": SITE + "/blog/", "author": {"@type": "Person", "name": AUTHOR, "url": SITE + "/"},
          "blogPost": [{"@type": "BlogPosting", "headline": p["title"], "url": p["url"]} for p in posts]}
    return page(f"Writing · {AUTHOR}", "Articles on AI agents, RAG, MCP, Kafka and software architecture by Dheeraj Balodia, Technical Architect.",
                SITE + "/blog/", body, 1, jsonld=ld)


def render_feed(posts):
    items = "".join(f"""
  <item>
    <title>{html.escape(p['title'])}</title>
    <link>{p['url']}</link>
    <guid isPermaLink="true">{p['url']}</guid>
    <pubDate>{_rfc(p.get("date", PUBLISHED))}</pubDate>
    <description>{html.escape(p['description'])}</description>
  </item>""" for p in posts)
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Dheeraj Balodia: writing</title>
  <link>{SITE}/blog/</link>
  <atom:link href="{SITE}/feed.xml" rel="self" type="application/rss+xml"/>
  <description>AI and architecture, explained simply.</description>
  <language>en</language>{items}
</channel>
</rss>
"""


def render_sitemap(posts):
    urls = [(SITE + "/", "1.0"), (SITE + "/blog/", "0.8"), (SITE + "/play/", "0.6")] + [(p["url"], "0.7") for p in posts]
    rows = "".join(f"\n  <url><loc>{u}</loc><lastmod>{PUBLISHED}</lastmod><priority>{pr}</priority></url>" for u, pr in urls)
    return f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{rows}\n</urlset>\n'


# ---------- knowledge for "Ask Dheeraj" (public facts only) ----------

SITE_FACTS = [
    ("About Dheeraj", "#top", "about intro who",
     "I'm Dheeraj Balodia, a Technical Architect based in Jaipur, India. I design cloud platforms that move a lot of data without drama, and AI agents that take the repetitive work off a team. I have 9+ years of building software, 7+ of them in fintech."),
    ("Current role", "#journey", "job role current now title nav",
     "Since 2019 I have been at NAV Fund Services, growing from Software Engineer to Senior Associate, Technical Lead and, since 2024, Technical Architect. I work on cloud-native fintech platforms for hedge-fund administration, and lately agentic AI on top of them."),
    ("Earlier roles", "#journey", "previous career history allonblock habilelabs blockchain startup",
     "Before that I was backend lead on a blockchain ERP at AllonBlock (Node.js, Hyperledger Fabric, Docker and Kubernetes), a full-stack developer at Habilelabs (React, React Native, Node.js, MongoDB, MySQL), and at college I co-founded Delivery Santa, a student delivery start-up with a team of four, eight vendors and 9,000+ customers."),
    ("Education", "#journey", "education degree college university btech",
     "I studied B.Tech in Electronics and Communication at LNMIIT Jaipur (2013 to 2017). I also played national-level throwball for Rajasthan."),
    ("Platform architecture", "#work", "microservices azure platform kubernetes scale architecture",
     "I am the architect of a 20+ microservice platform on Azure, with API gateways, Kubernetes, CI/CD and blue-green releases, and event pipelines on Kafka and RabbitMQ that carry millions of messages."),
    ("Performance work", "#work", "performance fast speed spark optimisation optimization",
     "I re-architected a data-fetch job from three to four hours down to under a minute for 5 GB of data, using Spark and Kafka. Most speed-ups start with deleting a step, not adding one."),
    ("Data engineering", "#work", "data cassandra nosql redis database purging",
     "I build Cassandra and NoSQL stores for millions of records, with lifecycle and purging jobs so the data you keep stays the data you need, plus Redis Streams, pub/sub and RedisJSON where speed matters."),
    ("AI and agents", "#work", "ai agents llm rag claude openai mcp genai generative",
     "I build agentic AI workflows with tool calling and orchestration, RAG on Claude and Azure OpenAI, prompt caching, structured output, MCP tool connectivity, guardrails and evaluation."),
    ("Leadership", "#work", "team lead leadership manage mentor people",
     "I lead 5 to 7 engineers across Next.js, React Native, .NET and Node.js, with design reviews, coding standards and mentoring."),
    ("Tech stack", "#orbit", "skills stack technologies languages cloud tools",
     "My stack: architecture (microservices, event-driven design, DDD, system design), Azure, AWS and GCP, Docker and Kubernetes, .NET and C#, Node.js, Java, Python, React and Next.js, MongoDB, Cassandra, SQL, Redis, Kafka, RabbitMQ, Spark, and LLM agents with Claude, OpenAI, LangChain, RAG and vector databases."),
    ("Open to opportunities", "#hire", "hire hiring job opportunity relocate relocation available notice roles location dubai uae europe australia",
     "I'm open to Solution Architect, Technical Architect and AI architect roles in the UAE, Europe and Australia or New Zealand, and I'm open to relocating with my family. My notice period is 90 days, negotiable. The quickest way to reach me is email at dbalodia@gmail.com or LinkedIn."),
    ("Open source", "#oss", "github open source projects code repo demo",
     "On GitHub (db-sc) I keep small demo projects: rag-eval-harness compares chunking and retrieval settings with recall@k and MRR, and mcp-server-starter is a minimal MCP server with two example tools for Claude Desktop."),
    ("Contact", "#contact", "contact email reach linkedin social x twitter youtube medium quora",
     "You can email me at dbalodia@gmail.com or connect on LinkedIn at linkedin.com/in/dbalodia. I'm also on GitHub (db-sc), X (@dbalodia), YouTube (@dbalodia), Medium and Quora."),
    ("Playground", "play/", "playground interactive demo simulator quiz try play kafka rabbitmq rag fine-tune fine-tuning decide",
     "The playground has two small interactive demos that run in your browser: a Kafka vs RabbitMQ simulator where you produce messages, add consumers and replay a log, and a RAG or fine-tune quiz that recommends an approach for your use case and explains why."),
    ("Writing", "blog/", "blog writing posts articles reels linkedin",
     "I post short reels and articles on AI and architecture, explained simply: RAG vs fine-tuning, what MCP does, mistakes teams make with AI agents, Kafka vs RabbitMQ, boring architecture, deleting code and starting with a modular monolith."),
]


def knowledge(posts):
    docs = [{"t": t, "u": u, "k": k, "x": x} for t, u, k, x in SITE_FACTS]
    for p in posts:
        short = p["short"] if p["short"].endswith(".") else p["short"] + "."
        docs.append({"t": p["title"], "u": f"blog/{p['slug']}/", "k": " ".join(p["tags"]).lower() + " " + p["slug"].replace("-", " "),
                     "x": f"{short} {p['description']}"})
        for head, text in sections(p["body"]):
            docs.append({
                "t": p["title"] + (f": {head}" if head else ""),
                "u": f"blog/{p['slug']}/" + (f"#{slugify(head)}" if head else ""),
                "k": " ".join(p["tags"]).lower(),
                "x": text,
            })
    return docs


def main():
    posts = load_posts()
    for i, p in enumerate(posts):
        prev = posts[i - 1] if i > 0 else None
        nxt = posts[i + 1] if i < len(posts) - 1 else None
        d = ROOT / "blog" / p["slug"]
        d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(render_post(p, prev, nxt), encoding="utf-8", newline="\n")
    (ROOT / "blog" / "index.html").write_text(render_index(posts), encoding="utf-8", newline="\n")
    (ROOT / "play").mkdir(exist_ok=True)
    (ROOT / "play" / "index.html").write_text(render_play(), encoding="utf-8", newline="\n")
    (ROOT / "feed.xml").write_text(render_feed(posts), encoding="utf-8", newline="\n")
    (ROOT / "sitemap.xml").write_text(render_sitemap(posts), encoding="utf-8", newline="\n")
    (ROOT / "assets" / "knowledge.json").write_text(
        json.dumps(knowledge(posts), ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="\n")
    for p in posts:
        print(f"{p['slug']}: {p['words']} words, {p['minutes']} min")


if __name__ == "__main__":
    main()
