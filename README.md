# Muhammad Rizwan — personal site

One page. Three files. No build step, no framework, no tracking.

```
index.html   the page
styles.css   warm-dark, single amber accent, welded hard borders, IBM Plex Mono
script.js    everything that moves — clocks, honest counters, github (public), note box
```

## What is real on it

- Dubai clock ticks every second; the "today's status" line is guessed from that clock and says so.
- "your visits" is the one counter on this site — per-browser, via localStorage. Nobody else is counted.
- GitHub numbers are fetched from the public API and degrade honestly ("rate-limited" rather than fake numbers).
- The note box posts straight to the owner's inbox (formsubmit.co); if the service is down it falls back to opening the visitor's mail app, pre-filled.
- The pipe diagram is a hand-drawn sketch, not real topology (NDAs own the exact one).

## What is deliberately absent

No analytics, no cookies beyond the visit counter, no gradients/glow/blur/particle canvases, no scroll-reveal choreography, no custom cursor, no numbered section kickers, no stock marketing voice. Third-party font from Google Fonts; everything else is first-party.

Accessibility: skip link, real headings and labels, keyboard-open `<details>` rows, focus-visible outlines, `prefers-reduced-motion` respected.
