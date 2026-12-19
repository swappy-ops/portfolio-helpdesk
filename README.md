# Portfolio Help Desk

A lightweight, static orientation page explaining the four perspectives of the
FinalPortfolio — and the first implementation of the **Archive Language**
design system.

The page is pure HTML/CSS with one progressive-enhancement script. No build
step, no framework, GitHub Pages compatible.

## Design system: Archive Language v0.1

One archive with four interfaces. The styling is organised so another project
(the portfolio, the gaming portfolio, developer docs) can inherit the system
and re-compose only its own layouts.

| File | Layer | Contents |
|---|---|---|
| `assets/tokens.css` | Foundations | Colour roles, type families and scale, spacing, grid, borders, motion, breakpoints |
| `assets/base.css` | Foundations | Reset, element defaults, `.shell`, `.tag`, hairlines, focus, reduced-motion |
| `assets/components.css` | Components | Site header + section tracker, section head, perspective card (`.way`), numbered entry, disclosure, button, footer |
| `assets/helpdesk.css` | Compositions | Page-specific section layouts (hero, thesis, four ways in, lenses, start, faq, exit) |
| `assets/system.js` | Behaviour | Header section tracker via IntersectionObserver; optional — the page is complete without JS |

Typefaces: Space Grotesk (display), IBM Plex Sans (body), IBM Plex Mono
(metadata). Loaded from Google Fonts with full local fallback stacks; the page
remains readable if the fonts fail to load.

Rules of the language, in short:

- Chartreuse `#C7E34B` is an information signal only (entry marker, key
  phrase, live state, primary action) — never decoration.
- Metadata is mono and uppercase; headings are grotesk; nothing is serif and
  nothing is italic for effect.
- Structure is expressed by hairline rules, indexes (`S.01…S.07`, `P.01…P.04`,
  `Q.01…Q.04`) and asymmetric grids, not by shadows, rounded cards or
  gradients.
- Motion is `120–180ms`, transform/border/colour only, and fully disabled
  under `prefers-reduced-motion`.

To start a new implementation: copy `tokens.css`, `base.css`,
`components.css` and `system.js`, then write a fresh composition stylesheet
like `helpdesk.css`.

## Preview locally

Open `index.html` in a browser, or serve the folder:

```bash
python -m http.server 8377
```

## Deploy

GitHub Pages, branch `main`, folder `/ (root)`.

Expected URL: `https://swappy-ops.github.io/portfolio-helpdesk/`

## Connect from FinalPortfolio

Add a visible `Confused?` link/button that points to:
`https://swappy-ops.github.io/portfolio-helpdesk/`
