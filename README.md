# db-sc.github.io

Personal site of **Dheeraj Balodia**, Technical Architect (agentic AI, RAG and LLM systems, event-driven cloud platforms).

Live: https://db-sc.github.io

- Plain HTML, CSS and JavaScript. No build step.
- Three.js starfield and orbit rings (`assets/universe.js`), GSAP ScrollTrigger for the pinned scenes and reveals (`assets/main.js`).
- Respects `prefers-reduced-motion`.
- Design notes: [docs/design-research.md](docs/design-research.md)
- Blog: posts live in `content/blog/*.md`; run `python tools/build.py` to regenerate `blog/`, `feed.xml`, `sitemap.xml` and `assets/knowledge.json` (the in-browser "Ask Dheeraj" index).
- Extras: recruiter 30-second view (`#hire`), Ask Dheeraj (`#ask`, BM25 in the browser, no API), terminal mode (press `~`).
