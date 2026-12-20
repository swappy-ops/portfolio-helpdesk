# Portfolio Help Desk

A lightweight, static orientation page explaining the five perspectives of the
FinalPortfolio — and the first implementation of the **Archive Language**
design system.

The page is pure HTML/CSS with two progressive-enhancement scripts. No build
step, no framework, no dependencies, GitHub Pages compatible.

It is not a page you scroll through. It is a place you visit: a remote
administrative outpost in a village that keeps living whether or not anyone is
watching. The world exists; the interface observes it; the visitor discovers it.

## Design system: Archive Language v0.5.1

One archive with five interfaces. The styling is organised so another project
(the portfolio, the gaming portfolio, developer docs) can inherit the system
and re-compose only its own layouts.

Neutrals run warm — ink `#131009`, raised ink `#221B12`, cream `#E8E4D8`,
paper `#F2EEE2`, structure `#9C917C` — deliberately the FinalPortfolio's own
materials, so the two sites read as one house. Signal is ember orange
`#E4572E`.

### Files and layers

| File | Layer | Contents |
|---|---|---|
| `assets/tokens.css` | Foundations | Colour roles, type families and scale, spacing, grid, borders, motion tokens and easings, breakpoints |
| `assets/base.css` | Foundations | Reset, element defaults, `.shell`, `.tag`, hairlines, focus, reduced-motion guard |
| `assets/components.css` | Components | Site header + section tracker, section head, perspective card (`.way`), numbered entry, disclosure, button, footer |
| `assets/helpdesk.css` | Compositions | Page-specific section layouts (hero, thesis, five ways in, lenses, start, faq, exit) |
| `assets/ambient.css` | Atmosphere | The base weather: cloud-shadow sweeps, dust, occasional birds, the migrating flock, the running dog, the wonders marquee, the plate constellations (Zeus' bolt, trident, Hallows, snitch, six stones, bat sign), card signatures, ledger ticker, desk blinks |
| `assets/world.css` | Environment | The inhabited world: the ridge (lighthouse beacon, drifting sail, Sisyphus, Olympus, the 09:40), the extended village (cottage, church bell, barn, silo, cat, market awning, noticeboard, level crossing, street people), the plate's deep sky (Styx ferryman, Icarus, sanctum portal, spider), the rebuilt city (two skyline bands, crane, signal, neon, car, pedestrian, speed trail), foreground bird and loose page, ambience switch styling |
| `assets/environment.js` | Behaviour | The event scheduler: occasional and rare happenings chained as complements (storm→lights, bell→startled wire, door→notice→lamp, train→hurrying crossing), every event asking the hour first, region-visibility gating, tab-hidden pause, reduced-motion silence, a rare-event lock, the opt-in WebAudio ambience, `window.__world.fire(name)` for testing |
| `assets/worldtime.js` | Behaviour | The world clock (v0.5): real local time, four solar phases, the sky light value, the moon, the market flag, and the dial in the footer that scrubs the village's hour. `window.__world.time(h)` for testing |
| `assets/system.js` | Behaviour | Header section tracker via IntersectionObserver |

Typefaces: Space Grotesk (display), IBM Plex Sans (body), IBM Plex Mono
(metadata). Loaded from Google Fonts with full local fallback stacks; the page
remains readable if the fonts fail to load.

## Environmental architecture

Three spatial bands, anchored in the hero's own flow (never the fixed layer —
large scenery in a `z-index: -1` fixed layer occlusion-blinks behind opaque
panels, a defect learned the hard way):

1. **Background — `svg.amb-ridge`**: hill lines, a cove with one slow boat, the
   lighthouse sweeping its beam twice a turn, a settlement reduced to rooftop
   rumours, the railway, Mount Olympus with weather, Sisyphus's hill directly
   behind the village — because of course.
2. **Midground — `svg.amb-scene`** (400×168, right-anchored horizon): water
   tower with a drip, a cottage with its own chimney clock and a window that
   lights up when someone gets home, the church whose bell rings on no posted
   schedule, the windmill, the well with the swinging bucket, the yard fence,
   the sheep, the haystacks, the far pyramids, the tree that drops a leaf, the
   desk hut (door that hinges open, lit window, flag, lantern, moth), the
   noticeboard, the barn with the cat on the silo, the market stall, the level
   crossing with its double-blink lamp and HALT sign, two wire spans with three
   perched birds.
3. **Foreground of the scene**: the farmer (walks, 1.05 s gait), the cyclist
   (crosses the other way, 0.42 s crank), the cart (1.6 s clip), the dog, the
   crawler. In front of everything, in the fixed layer: one high bird and one
   loose page that came out of the file.

Other regions: the **thesis plate** (S.02) keeps the night sky — starfield,
shooting star, dipper, bolt, trident, Hallows, snitch, stones, bat sign, and
now the Styx with its ferrymaker, Icarus crossing downward, a sanctum portal
that opens roughly once every ninety-six seconds, a spider with errands, and
quiet marks (Mjolnir, the corner web) that only reward looking. The **exit**
(S.07) is a city: wonders on the far ridge, a dense dark district in front
with lit towers, rooftop tank, a crane that slews two degrees an hour, an
intersection keeping its own time, a sign that has worked since 1984, one
committed pedestrian, one late car with headlight beam, aviation beacons out
of step, the cat in the window who is not an animation, and one amber second
on the road that no one confirms.

## Behaviour schedule

Not everything moves at once. Four manners of activity:

| Manner | Examples | Driven by |
|---|---|---|
| Continuous | windmill, moth orbit, snitch orbit, stone counter-orbit, dust, ticker marquees, drip, awning, crossing lamp | CSS loops |
| Periodic | dog (49W/7), crossing lamp, awning, sheep bob, leaf drop, shooting star (35s), neon (11.2s), Icarus (33W), portal (14W), spider (19W), ferry (25W), farmer (38W), cyclist (24W), cart (56W), high bird (31W), loose page (25W), streak (20W), car (8W), pedestrian (16W), traffic signal (2W) | CSS long-idle plateaus, W = 7s world beat |
| Occasional | church bell, hut door, lights going on in the cottages, noticeboard paper | `environment.js`, 3W–23W windows |
| Rare | the cat appearing on the silo, the storm flash on Olympus, the bird landing on a random card | `environment.js`, 10W–63W windows, 7s anti-stacking lock, hour-gated |
| Timetable | the 09:40 train, with the hurrying crossing lamp and a cat that bolts early | `worldtime.js` detects the crossing, `environment.js` fires the chain; dial scrubbing past 09:40 counts |

### The rhythm grid

The village keeps time in sevens. Mechanical and urban loops land on exact
multiples of the 7s world beat — the mill turns in 9W, the lighthouse beams
in 1W, the drip is 1W, the signal cycles 2W, the car returns every 8W, the
ferry every 25W, the cart every 56W. Organic life is deliberately detuned
3–18% off the grid (flag 3.2 against 3.5, sheep 4.6/5.8, smoke 9/11/13,
every star its own twinkle clock): machines keep time, living things only
approximate it. The audible result, if you watch long enough, is polyrhythm
rather than screensaver hum — cycles drift in and out of phase on purpose.

### Events answer each other

Discrete happenings are not independent dice rolls; they are conversations
on the beat:

- **storm → lights**: after Olympus flashes, the first cottage lamp surges
  on two beats later, the barn loft one beat after that.
- **bell → wire**: two beats after the church bell rings, all three perched
  birds startle in a double flutter.
- **door → notice → lamp**: the desk door hinges open; three beats later a
  new paper lights on the noticeboard; seven beats later a window glows.
- **train → crossing, cat**: when the 09:40 runs, the crossing lamp hurries
  from a 4.2s double-blink to a 1.05s urgency for the whole pass — and if
  the cat happens to be watching from the silo, it is gone before the
  locomotive arrives.
- **rare lock**: no two rare events may open within one beat of each other,
  so the world always has one centre of attention, never a scramble.

The scheduler runs on a coarse 2.5 s heartbeat: no rAF, no layout reads.
Events only fire while their region is on screen (IntersectionObserver),
everything holds while the tab is hidden, and under
`prefers-reduced-motion` nothing is scheduled at all — every element rests
at a deliberate page state (train parked off-rail, cat invisible, ferry gone,
first notice pinned).

## Motion grammar

Nothing shares a cadence twice on screen. Twenty-two named families,
documented in the headers of `ambient.css` and `world.css`:

**mechanical** rot · blink · march · scan · beacon · ring-swing · hinge ·
crane-slew · signal-cycle · train-run · drip —
**organic** drift · sway · breathe · fall · roll (Sisyphus: all uphill, then a
hurry) · glow-lit · storm-flash · sail-drift —
**animal** tumble · flutter · bob · flap · walk-gait · pedal · cart-clip ·
flap-carry · fall-slow · peek · dangle · perch-land · scurry · ped-stride —
**celestial** twinkle · draw · flash —
**magical** dissipate · streak —
**urban** traffic-run · neon-buzz · beacon-blink —
**atmospheric** shadow-pass · page-tumble · rise · marquee (two directions,
four cadences) · wiggle · **interface** notice-swap.

Each grammar has its own easing identity: `--ease-structural` for built
things, `--ease-sine` for living and breathing things, `--ease-spring` for
impacts, `--ease-fall` for gravity, `steps(1)` for anything electronic.

## Cultural references, and where they live

Distributed by character, never in one showcase:

- **Ancient/medieval wonders**: FIG 02 frieze, two honest lists — the Seven
  Ancient (Giza, Babylon, Olympia's statue, the Artemision, Halicarnassus,
  the Colossus, Alexandria with its still-working beacon) on one track, the
  Later lists (Wall, Petra, Colosseum, Chichen, Machu Picchu, Taj, Redeemer,
  Eiffel, Big Ben) on the other, running the opposite way. They also haunt
  the village (pyramids behind the haystacks) and the city's far ridge.
- **Greek myth**: Zeus' bolt and Poseidon's trident in the sky, Olympus
  itself weathering on the ridge, Sisyphus's hill, the Styx and its ferryman,
  Icarus falling across the plate, Minos' labyrinth re-drawing itself on the
  Map card, the ledger (Olympus, Tartarus, Trojan Plains, Delphi, Asphodel).
- **Percy Jackson**: the shared bolt and trident, Camp Half-Blood and
  Atlantis in the ledger, the portal sparks.
- **Marvel**: six stones in counter-orbit, Titan/Wakanda/Arc Reactor in the
  ledger, a sanctum door opening on nothing, Mjolnir as a quiet mark.
- **DC**: the bat sign stuttering in the sky, the signal leaning into the
  routing panel, Gotham's own architecture in the city band (gothic spire,
  gargoyle), one amber speed-force second on the road.
- **Harry Potter**: the Hallows breathing, the snitch in orbit and a second
  one crossing the lenses section, the owl post delivering to no address on
  file, glasses riding up the FAQ header, Platform 9¾ in the ledger.
- **Pokémon**: the pokéball tumbling through the RPG card, Kanto through
  Viridian in the ledger, a wild encounter logged as such.

All of it original linework in `currentColor` — references keep their
identity; no franchise artwork or interface is reproduced.

## Rules of the language

- Ember orange is an information signal only (live states, the lit windows,
  the beacon, the crossing lamp, the neon, the streak, the CTA) — never
  decoration.
- Metadata is mono and uppercase; headings are grotesk; nothing is serif.
- Structure is hairline rules, indexes and asymmetric grids — zero radius,
  no shadows, no glass, no gradients on interface surfaces.
- Interface motion is 120–180 ms; the world moves at village speed
  (`--motion-ambient: 64s` and slower). Decorative layers are `aria-hidden`,
  pointer-transparent, and animate only transform/opacity/dashoffset/fill-in
  emergencies.
- The access system has five entries: Work, Universe, Map, RPG,
  Terminal. All five read `DATA: COMMON` — one archive, five interfaces.
  (Work was earlier called Editorial; the front page sits at
  `/portfolio`, the case-study index at `/work`.)

## Responsive rules

The environment is recomposed for small screens, not scaled:

- ≤700 px: the wonders frieze is dropped (the ridge keeps its geography);
  the migrating flock's second bird, dust past the eighth mote, the sail,
  Icarus, the portal, the ferry, the farmer, the cart, the card bird, the
  loose page, the owl, the city's far band, its car and its pedestrian are
  pruned; the village and ridge tighten; the plate dims to stay behind text.
- The hero scene is anchored to the hero's ground line at every width, so
  passing panels can never blink it out of existence.
- Verified at 1440 / 820 / 390 / 320 px with zero horizontal overflow.

## Performance rules

- Decorative motion: pure CSS, composited properties only.
- Discrete events: one coarse `setTimeout` heartbeat; work is skipped when
  the region is off-screen or the tab is hidden.
- No images, no fonts beyond the three families, no JS dependencies. Total
  payload ≈ 105 KB across nine files.
- Sound is opt-in via the footer `Ambience` switch: WebAudio-synthesised
  wind, bell partials, train rumble and storm. No audio files, no autoplay,
  the context suspends when you turn it off.

## Preview locally

Serve the folder (opening the file directly also works):

```bash
python -m http.server 8377
```

## Deploy

GitHub Pages, branch `main`, folder `/ (root)`.

Expected URL: `https://swappy-ops.github.io/portfolio-helpdesk/`

Cache discipline: every asset link carries `?v=N` — **bump N on every
deploy**, or Pages will keep serving the stale world.

## Inheriting the system in another project

Copy `tokens.css`, `base.css`, `components.css`, `ambient.css`,
`world.css`, `environment.js` and `system.js`. Then:

1. Re-compose only the page layer (like `helpdesk.css`) — the regions are
   content, not law.
2. Keep the anchoring rule: large scenery inside section flow, small moving
   things may live in the fixed `.ambient` layer.
3. Register any new motion with a name and a cadence in the grammar tables;
   never reuse a period that is visible alongside it.
4. Give `environment.js` new pulses instead of new always-on loops —
   believability comes from scheduling, not density.

## Connect from FinalPortfolio

Add a visible `Confused?` link/button that points to:
`https://swappy-ops.github.io/portfolio-helpdesk/`
