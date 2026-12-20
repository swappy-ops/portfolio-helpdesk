/* ============================================================
   ARCHIVE LANGUAGE · v0.5 — the world clock
   The page keeps the sky's hours. This file owns TIME and only
   time: the real local hour, four solar phases, one light value,
   and the dial that lets a visitor scrub the village's hour.
   Everything else (sky, lamps, the diary) reads the state this
   file publishes; nothing here knows what the village looks like.

   What it publishes, once per heartbeat (30s) and on every dial
   move:
     · <html data-daytime="dawn|day|dusk|night">
     · --world-light   0..1 sky brightness, smoothstepped
     · --moon-shift    the crescent bite, px, small = full moon
     · --moon-dir      -1 waxing (bite left), +1 waning
     · data-market     open|closed (09:00–17:00; the awning reads it)
     · a `world:time` DOM event; detail.crossed lists the timetable
       minutes crossed since the last beat — the 09:40 train is one

   Restraint, as always:
     · prefers-reduced-motion → phases still set; the guard in
       base.css stills the transitions
     · nothing persists: the dial is a visit-scoped cheat, NOW
       returns the village to the real hour
     · no rAF, one interval, pure arithmetic otherwise
   ============================================================ */
(function () {
  var doc = document, root = doc.documentElement;

  /* --- solar arithmetic -------------------------------------------------------
     Sunrise and sunset breathe with the year: about ±40min around 06:10 and
     ±55min around 18:20, tracked to the local day. Pure functions of
     (day of year, minute) — so the dial and the real clock agree exactly. */
  function dayOfYear(d) {
    var start = new Date(d.getFullYear(), 0, 0);
    return Math.floor((d - start) / 864e5);
  }
  function solar(d) {
    var k = Math.sin((dayOfYear(d) - 80) / 365 * 2 * Math.PI); /* -1 winter, +1 summer */
    return { rise: 370 + k * 40, set: 1100 + k * 55 };           /* 06:10 and 18:20 */
  }
  /* light: 0 in the dark, 1 at noon, eased through the two crepuscular bands */
  function lightFor(min, s) {
    var W = 70;
    var a = Math.min((min - (s.rise - W)) / W, ((s.set + W) - min) / W, 1);
    a = Math.max(0, Math.min(1, a));
    return a * a * (3 - 2 * a);
  }
  function phaseFor(min, s) {
    if (min < s.rise - 50 || min > s.set + 45) return 'night';
    if (min < s.rise + 30) return 'dawn';
    if (min < s.set - 30) return 'day';
    return 'dusk';
  }
  /* moon: age against a known new moon; illumination drives the crescent bite */
  function moon(d) {
    var age = ((d - new Date(2026, 0, 3)) / 864e5) % 29.53;
    var lit = (1 - Math.cos(age / 29.53 * 2 * Math.PI)) / 2;   /* 0 new, 1 full */
    return { lit: lit, waxing: age < 14.77 };
  }

  /* the village timetable, in minutes past midnight, for crossing detection */
  var TIMETABLE = [9 * 60 + 40]; /* the 09:40 */

  /* --- state -------------------------------------------------------------------
     virtual !== null means the visitor is scrubbing the dial. */
  var virtual = null;
  var lastMin = null;

  function nowMinutes() {
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60;
  }
  function hhmm(min) {
    var p = function (n) { return (n < 10 ? '0' : '') + n; };
    return p(Math.floor(min / 60) % 24) + ':' + p(Math.floor(min % 60));
  }

  var label, dial, resetBtn;

  function paint(min) {
    var d = new Date();
    var s = solar(d);
    var L = lightFor(min, s);
    var phase = phaseFor(min, s);
    var m = moon(d);
    var shift = (1 - m.lit) * 10 + 1.5; /* 1.5 full, 11.5 sliver */

    root.dataset.daytime = phase;
    root.dataset.market = (min >= 9 * 60 && min < 17 * 60) ? 'open' : 'closed';
    root.style.setProperty('--world-light', L.toFixed(3));
    root.style.setProperty('--moon-shift', shift.toFixed(1) + 'px');
    root.style.setProperty('--moon-dir', m.waxing ? -1 : 1);

    if (label) {
      label.textContent = hhmm(min) + ' ' + phase.toUpperCase() +
        (virtual != null ? ' · DIAL' : '');
    }
    if (dial) dial.setAttribute('aria-valuetext', hhmm(min) + ', ' + phase);

    /* timetable crossings since the last beat; scrubbing backwards never fires */
    var crossed = (lastMin !== null && min >= lastMin) ?
      TIMETABLE.filter(function (t) { return lastMin < t && min >= t; }) : [];
    lastMin = min;

    doc.dispatchEvent(new CustomEvent('world:time', {
      detail: { minute: min, hhmm: hhmm(min), phase: phase, light: L, crossed: crossed }
    }));
    return { minute: min, phase: phase, light: L };
  }

  function apply() { return paint(virtual != null ? virtual : nowMinutes()); }

  /* --- the dial ----------------------------------------------------------------- */
  function wire() {
    label = doc.getElementById('worldTimeLabel');
    dial = doc.getElementById('worldTimeDial');
    resetBtn = doc.getElementById('worldTimeNow');
    if (dial) {
      dial.value = Math.floor(nowMinutes());
      dial.addEventListener('input', function () {
        virtual = +dial.value;
        apply();
      });
    }
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        virtual = null;
        if (dial) dial.value = Math.floor(nowMinutes());
        apply();
      });
    }
  }

  window.__worldtime = {
    set: function (min) { virtual = Math.max(0, Math.min(1439.99, +min || 0)); return apply(); },
    live: function () { virtual = null; return apply(); },
    /* read without repainting: scheduling asks, the sky stays still */
    peek: function () { return { minute: lastMin != null ? lastMin : nowMinutes(), phase: root.dataset.daytime || 'day' }; },
    state: apply,
    virtual: function () { return virtual; }
  };

  wire();
  apply();
  setInterval(apply, 30000); /* the village keeps a lazy clock; nobody notices */
})();
