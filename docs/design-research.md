# Design research notes

Goal: a personal site that feels like flying into a small universe, with Apple-style scroll storytelling, while staying fast and accessible.

## Scroll storytelling (Apple product pages)
- Three mechanics cover almost every scrolly page: reveal on scroll, pinned ("sticky") scenes whose inner content changes, and progress-linked animation that scrubs forward and back with the scrollbar.
- GSAP ScrollTrigger gives pin, scrub and snap without custom math. Used here for the pinned "enter" statement and the pinned wagon-wheel of skills.
- Sources: [Building an Apple-style scroll experience](https://ddingpy.github.io/mynote/posts/building-an-apple-style-scroll-experience-like-the-macbook-neo-page) · [Mastering GSAP ScrollTrigger](https://dev.to/vishwark/mastering-gsap-scrolltrigger-a-complete-practical-guide-5bi3) · [Codrops: Sticky Grid Scroll](https://tympanus.net/codrops/2026/03/02/sticky-grid-scroll-building-a-scroll-driven-animated-grid/) · [Scrollytelling guide](https://theplusaddons.com/blog/scrollytelling/)

## Space / orbit hero
- A Three.js particle starfield plus tilted orbit rings is the common "galactic hero" recipe. Keep particle counts moderate (a few thousand), cap devicePixelRatio and lower counts on phones to hold 60 fps.
- Here: ~4,200 stars on desktop, ~1,800 on phones, additive sprites, four tilted rings with a glowing planet each, and a spoked wheel at the centre. The camera flies forward with scroll.
- Sources: [Galactic hero section with Three.js](https://www.besthub.dev/articles/build-a-galactic-hero-section-with-three-js-from-starfield-to-shaders-ae6d386dfea7) · [Making a 3D portfolio fast](https://dev.to/ankushyadavdev/making-a-3d-glass-portfolio-fast-1ik8) · [3D portfolio with React Three Fiber](https://dev.to/deltacraft/build-a-stunning-3d-portfolio-with-react-three-fiber-step-by-step-59jk)

## Portfolio patterns
- Awwwards portfolio winners lean on one strong idea, big type, generous space and motion that serves the story. Space themes and scroll-driven timelines show up often.
- Sources: [Awwwards portfolio winners](https://www.awwwards.com/inspiration_search/winner_category_portfolio/) · [Awwwards developer inspiration](https://www.awwwards.com/inspiration_search/developer/)

## Performance and accessibility
- The LCP element (the hero name) renders in its final state on first paint; motion on it starts only after paint and uses transform and opacity.
- `prefers-reduced-motion: reduce` gets one static frame of the universe, no pinning and no movement, while content stays fully visible.
- If the animation library fails to load, a timeout reveals all content.
- Sources: [web.dev: prefers-reduced-motion](https://web.dev/articles/prefers-reduced-motion) · [web.dev: animation and motion](https://web.dev/learn/accessibility/motion) · [MDN: media queries for accessibility](https://developer.mozilla.org/en-US/docs/Web/CSS/Media_Queries/Using_media_queries_for_accessibility) · [Motion that doesn't break Core Web Vitals](https://github.com/Laith0003/ux-skill/wiki/How-to-add-motion-that-doesnt-break-Core-Web-Vitals)
