# Portfolio Help Desk

A lightweight, static orientation page explaining the five perspectives of the
FinalPortfolio — and the first implementation of the **Archive Language**
design system.

The page is pure HTML/CSS with one progressive-enhancement script. No build
step, no framework, GitHub Pages compatible.

## Design system: Archive Language v0.3

One archive with five interfaces. The styling is organised so another project
(the portfolio, the gaming portfolio, developer docs) can inherit the system
and re-compose only its own layouts.

Since v0.2.1 the neutrals run warm — ink `#131009`, cream `#E8E4D8`, paper
`#F2EEE2`, structure `#9C917C` — deliberately the FinalPortfolio's own
materials, so the two sites read as one house.

The mood of the implementation: a help desk in a remote village that few
visitors reach. The file stays still; the world moves quietly around it.

| File | Layer | Contents |
|---|---|---|
| `assets/tokens.css` | Foundations | Colour roles, type families and scale, spacing, grid, borders, motion, breakpoints |
| `assets/base.css` | Foundations | Reset, element defaults, `.shell`, `.tag`, hairlines, focus, reduced-motion |
| `assets/components.css` | Components | Site header + section tracker, section head, perspective card (`.way`), numbered entry, disclosure, button, footer |
| `assets/ambient.css` | Atmosphere | The world: village (windmill, hut, chimney smoke, flag, well with swinging bucket, church, tree dropping a leaf, sheep, lantern with an orbiting moth, birds on a wire, a dog on the horizon), a wonders frieze (Giza to Eiffel), myth-and-fandom constellations on the dark plate (Zeus' bolt, Poseidon' trident, Deathly Hallows, a snitch in orbit, six infinity stones, the bat sign), a fiction-ledger ticker, a city skyline with going-out windows and a rising moon on the exit. Each animation has its own grammar (rot, blink, twinkle, drift, swing, march, draw, flash, rise, tumble, flutter, sway, bob, breathe, fall, scan, marquee, wiggle); no two share a cadence |
| `assets/helpdesk.css` | Compositions | Page-specific section layouts (hero, thesis, five ways in, lenses, start, faq, exit) |
| `assets/system.js` | Behaviour | Header section tracker via IntersectionObserver; optional — the page is complete without JS |

Typefaces: Space Grotesk (display), IBM Plex Sans (body), IBM Plex Mono
(metadata). Loaded from Google Fonts with full local fallback stacks; the page
remains readable if the fonts fail to load.

Rules of the language, in short:

- Ember orange `#E4572E` is an information signal only (entry marker, key
  phrase, live state, primary action, the lamp in the window) — never
  decoration. It is deliberately the FinalPortfolio's own accent, so the
  helpdesk reads as part of the same house.
- Metadata is mono and uppercase; headings are grotesk; nothing is serif and
  nothing is italic for effect.
- Structure is expressed by hairline rules, indexes (`S.01…S.07`, `P.01…P.05`,
  `Q.01…Q.04`) and asymmetric grids, not by shadows, rounded cards or
  gradients.
- UI motion is `120–180ms`, transform/border/colour only. Atmosphere is the
  one sanctioned exception: it lives in `ambient.css`, runs at village speed
  (`--motion-ambient: 64s` and slower), stays at the periphery behind the
  content (page ground painted on `<html>`, atmosphere at `z-index: -1`),
  animates only transform/opacity, carries zero interactivity
  (`pointer-events: none`, `aria-hidden`), and is fully disabled under
  `prefers-reduced-motion` — every ambient loop settles at a valid rest state.
- The access system has five entries: Editorial (default narrative), Universe
  (relationships), Map (structure), RPG (identity) and Terminal (the command
  line for programmers). All five read `DATA: COMMON` — one archive, five
  interfaces.

To start a new implementation: copy `tokens.css`, `base.css`,
`components.css`, `ambient.css` and `system.js`, then write a fresh
composition stylesheet like `helpdesk.css`.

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
