/* ============================================================
   ARCHIVE LANGUAGE · v0.4.1 — environment behaviour
   Continuous loops live in CSS. This file owns the DISCRETE
   events and the ways they ANSWER EACH OTHER. The village keeps
   time in sevens (world beat W = 7s): every scheduling window
   is a multiple of W, and chains fire on W-fraction offsets so
   consequences land on the beat, not by accident:
     storm      → 2W later the lights surge back on, 2W apart
     bell       → 2W after the ring the whole wire startles
     door       → 3W later a notice appears, 7W later a lamp lit
     train      → the crossing lamp hurries for the whole pass,
                  a startled cat leaves early
     rare events never stack — a W lock keeps one centre of
     attention on screen at a time
   Since v0.5 the diary also asks the hour: worldtime.js owns the
   clock (real local time, four solar phases, a visitor dial). The
   bell keeps office hours, the door waking ones, the cat is
   nocturnal, Olympus is likelier after dark, the windows come on
   at dusk together, and the 09:40 leaves at 09:40 — dial
   crossings included.
   Three manners of restraint, unchanged: prefers-reduced-motion
   silences the scheduler entirely (and live, if the setting
   changes mid-visit); a hidden tab resyncs the clocks; a region
   off-screen holds its turn. Sound is opt-in only, synthesised
   with WebAudio: no files, no autoplay.
   ============================================================ */
(function () {
  var doc = document;
  var root = doc.documentElement;
  var W = 7000; /* the world beat */
  var RM = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener: function () {} };

  function $(sel) { return doc.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function quiet() { return doc.hidden || RM.matches; }

  /* --- what is on screen --------------------------------------------------- */
  var vis = {};
  var gates = [
    ['.hero', 'hero'], ['.thesis', 'myth'], ['.ways', 'ways'],
    ['.lenses', 'lens'], ['.start', 'start'], ['.exit', 'city']
  ];
  function syncLive() {
    root.classList.toggle('world-live', vis.hero !== false && !quiet());
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var key = e.target.getAttribute('data-region');
        if (key) vis[key] = e.isIntersecting;
      });
      syncLive();
    }, { threshold: 0.02 });
    gates.forEach(function (g) {
      var el = $(g[0]);
      if (el) { el.setAttribute('data-region', g[1]); io.observe(el); }
    });
  } else {
    gates.forEach(function (g) { vis[g[1]] = true; });
  }
  doc.addEventListener('visibilitychange', syncLive);
  syncLive();

  /* --- the bus: events anyone may listen to (sound subscribes) ------------- */
  var listeners = {};
  function emit(name) {
    (listeners[name] || []).forEach(function (fn) { try { fn(); } catch (e) {} });
  }
  function onEv(name, fn) { (listeners[name] = listeners[name] || []).push(fn); }

  /* --- the scheduler, on the seven-second grid ----------------------------- */
  var pulses = [];
  function pulse(region, wMin, wMax, fn, rare) {
    pulses.push({
      region: region, min: wMin * W, max: wMax * W, fn: fn, rare: !!rare,
      next: performance.now() + rand(wMin, wMax) * W
    });
  }
  var lastRare = 0;
  function rareFree() {
    var n = performance.now();
    if (n - lastRare < W) return false;
    lastRare = n;
    return true;
  }
  function fire(el, cls, ms, evt) {
    if (!el || el.classList.contains(cls) || !el.isConnected) return false;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, ms);
    if (evt) emit(evt);
    return true;
  }
  /* a consequence, arriving on the beat, only if the world is still awake */
  function onBeat(ms, fn) {
    setTimeout(function () { if (!quiet()) { try { fn(); } catch (e) {} } }, ms);
  }
  function tick() {
    var now = performance.now();
    if (quiet()) {
      pulses.forEach(function (p) { p.next = now + rand(p.min, p.max); });
    } else {
      pulses.forEach(function (p) {
        if (now < p.next) return;
        p.next = now + rand(p.min, p.max);
        if (p.region && vis[p.region] === false) return;
        if (p.rare && !rareFree()) { p.next = now + W; return; }
        try { p.fn(); } catch (e) {}
      });
    }
    setTimeout(tick, 2500);
  }

  /* --- the village's diary, with its cross-references ---------------------- */
  var bell = $('.wm-bell');
  var door = $('.wm-door');
  var train = $('.rd-train');
  var cat = $('.wm-cat');
  var olympus = $('.rd-olympus');
  var xlamp = $('.wm-xlamp');
  var perches = $$('.wm-perch');
  var wins = $$('.wm-winlit');
  var papers = $$('.nb-paper');
  var paperAt = 0;
  if (papers.length) papers[0].classList.add('on');

  function ringNotice() {
    if (papers.length < 2) return;
    papers[paperAt].classList.remove('on');
    paperAt = (paperAt + 1) % papers.length;
    papers[paperAt].classList.add('on');
  }
  function startleWire() {
    perches.forEach(function (p) { fire(p, 'startled', 1960); });
  }

  /* --- the hour (v0.5) ------------------------------------------------------
     worldtime.js publishes the clock; the diary asks before it acts. peek()
     reads without repainting, so scheduling never disturbs the sky. */
  function hourNow() {
    var w = window.__worldtime;
    if (w && w.peek) return Math.floor((w.peek().minute % 1440) / 60);
    return new Date().getHours();
  }
  function inHours(h, a, b) { return h >= a && h < b; }
  function nightish(h) { return h >= 21 || h < 5; }

  /* the 09:40 — the whole chain, available to the timetable and the dial */
  function runTrain() {
    if (!fire(train, 'run', 21200, 'train')) return false;
    if (xlamp) {
      xlamp.classList.add('hurry');
      setTimeout(function () { xlamp.classList.remove('hurry'); }, 21000);
    }
    if (cat && cat.classList.contains('show')) cat.classList.remove('show'); /* gone before it arrived */
    return true;
  }
  /* dusk: the village lights up, window by window, then the CSS holds them */
  function lightsUp() {
    if (quiet() || !wins.length) return;
    wins.forEach(function (w, i) {
      setTimeout(function () { if (!quiet()) fire(w, 'lit', 5600); }, i * 420 + rand(0, 300));
    });
  }
  var lastPhase = null;
  doc.addEventListener('world:time', function (e) {
    var d = e.detail || {};
    /* the timetable: the 09:40 leaves at 09:40, dial crossings included */
    if (d.crossed && d.crossed.indexOf(9 * 60 + 40) !== -1 && !quiet()) runTrain();
    if (d.phase && d.phase !== lastPhase) {
      if ((d.phase === 'dusk' || d.phase === 'night') &&
          (lastPhase === 'day' || lastPhase === 'dawn')) lightsUp();
      lastPhase = d.phase;
    }
  });

  /* occasional: 5W–20W windows, each obeying the hour */
  pulse('hero', 7, 23, function () {
    var h = hourNow();
    if (inHours(h, 5, 10) || inHours(h, 17, 21)) {
      if (fire(bell, 'ring', 3800, 'bell')) onBeat(2 * W - 1200, startleWire); /* ring is 3.5s, startle lands on the beat after */
    }
  });
  pulse('hero', 5, 16, function () {
    if (!inHours(hourNow(), 7, 23)) return;
    if (!fire(door, 'open', 5800)) return;
    onBeat(3 * W, ringNotice);          /* someone posted something */
    onBeat(7 * W, function () { fire(wins[0], 'lit', 11.2 * 1000); }); /* they lit a lamp */
  });
  pulse('hero', 3, 10, function () {
    if (!wins.length || !inHours(hourNow(), 6, 21)) return;
    fire(wins[Math.floor(Math.random() * wins.length)], 'lit', rand(9800, 18200));
  });
  pulse('hero', 2, 4, ringNotice, true); /* the board also changes on its own */

  /* rare: 14W–66W windows, never stacked */
  pulse('hero', 21, 63, function () {
    if (!nightish(hourNow()) && Math.random() > 0.35) return; /* storms worsen after dark */
    if (!fire(olympus, 'flash', 2600, 'storm')) return;
    onBeat(2 * W, function () { fire(wins[0], 'lit', 10500); });   /* power returns, first house */
    onBeat(4 * W, function () { fire(wins[1], 'lit', 10500); });   /* then the second, on the next beat */
  }, true);
  pulse('hero', 16, 48, function () {
    if (!nightish(hourNow())) return; /* the cat keeps night hours */
    fire(cat, 'show', 10700);
  }, true);
  pulse('ways', 10, 31, function () {
    if (!inHours(hourNow(), 6, 19)) return; /* the bird works days */
    if (!cardbirdReady()) return;
  }, true);

  /* the card bird: lands on whichever entry is up, stays, leaves */
  var cardbird = $('.fly-bird');
  var cards = $$('.way');
  function cardbirdReady() {
    if (!cardbird || !cards.length || cardbird.classList.contains('perch')) return false;
    var host = cards[Math.floor(Math.random() * cards.length)];
    host.appendChild(cardbird);
    cardbird.style.top = '4px';
    cardbird.style.left = Math.round(rand(2, 18) * 7 / 2) + '%';
    return fire(cardbird, 'perch', 8000);
  }

  /* --- opt-in ambience: a one-second noise buffer and three partials ------- */
  var AC = null, wind = null, wet = false;
  function audio() {
    var Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    if (!AC) AC = new Ctor();
    return AC;
  }
  function noiseBuf(ac, secs) {
    var len = Math.floor(ac.sampleRate * secs);
    var buf = ac.createBuffer(1, len, ac.sampleRate);
    var ch = buf.getChannelData(0);
    for (var i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    return buf;
  }
  function startWind() {
    var ac = audio(); if (!ac) return;
    var src = ac.createBufferSource();
    src.buffer = noiseBuf(ac, 2); src.loop = true;
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300;
    var g = ac.createGain(); g.gain.value = 0.011;
    src.connect(lp); lp.connect(g); g.connect(ac.destination);
    src.start();
    wind = { src: src, g: g };
  }
  function tone(freq, at, dur, vol, type) {
    var ac = audio(); if (!ac) return;
    var o = ac.createOscillator(); o.type = type || 'sine'; o.frequency.value = freq;
    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(vol, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
    o.connect(g); g.connect(ac.destination);
    o.start(at); o.stop(at + dur + 0.05);
  }
  function rumble(at) {
    var ac = audio(); if (!ac) return;
    var src = ac.createBufferSource();
    src.buffer = noiseBuf(ac, 2.6);
    var lp = ac.createBiquadFilter(); lp.type = 'lowpass';
    lp.frequency.setValueAtTime(120, at);
    lp.frequency.linearRampToValueAtTime(240, at + 1.3);
    lp.frequency.linearRampToValueAtTime(110, at + 2.6);
    var g = ac.createGain();
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.05, at + 0.9);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 2.6);
    src.connect(lp); lp.connect(g); g.connect(ac.destination);
    src.start(at); src.stop(at + 2.7);
  }
  function setAmbience(on) {
    wet = on;
    var ac;
    if (on) {
      ac = audio(); if (!ac) return false;
      if (ac.state === 'suspended') ac.resume();
      if (!wind) startWind();
      onEv('bell', function () {
        if (!wet) return;
        var t = audio().currentTime;
        tone(659.25, t, 1.6, 0.05); tone(1318.5, t + 0.006, 1.2, 0.018);
      });
      onEv('train', function () {
        if (!wet) return;
        rumble(audio().currentTime + 0.7); /* arrives a beat into the pass */
      });
      onEv('storm', function () {
        if (!wet) return;
        rumble(audio().currentTime + 1.4); /* thunder follows the flash by two beats */
        tone(58, audio().currentTime + 1.4, 1.9, 0.04, 'triangle');
      });
      return true;
    }
    if (AC && AC.state === 'running') AC.suspend();
    return false;
  }
  var btn = $('.amb-sound');
  if (btn) {
    btn.addEventListener('click', function () {
      var on = btn.getAttribute('aria-pressed') !== 'true';
      var ok = setAmbience(on);
      btn.setAttribute('aria-pressed', ok && on ? 'true' : 'false');
    });
  }

  /* reduced motion may flip mid-visit: stand the world down or up, live */
  function onRM() {
    if (RM.matches) {
      root.classList.remove('world-live');
      $$('.wm-bell,.wm-door,.rd-train,.wm-cat,.rd-olympus,.fly-bird,.wm-perch,.wm-xlamp,.wm-winlit').forEach(function (el) {
        ['ring', 'open', 'run', 'show', 'flash', 'perch', 'startled', 'hurry', 'lit'].forEach(function (c) {
          el.classList.remove(c);
        });
      });
    }
    syncLive();
  }
  if (RM.addEventListener) RM.addEventListener('change', onRM);
  else if (RM.addListener) RM.addListener(onRM);

  /* --- verification handle ------------------------------------------------- */
  window.__world = {
    beat: W,
    fire: function (name) {
      var map = {
        bell: function () {
          if (fire(bell, 'ring', 3800, 'bell')) onBeat(2 * W - 1200, startleWire);
        },
        door: function () {
          if (!fire(door, 'open', 5800)) return;
          onBeat(3 * W, ringNotice);
          onBeat(7 * W, function () { fire(wins[0], 'lit', 11200); });
        },
        train: runTrain,
        cat: function () { fire(cat, 'show', 10700); },
        storm: function () {
          if (!fire(olympus, 'flash', 2600, 'storm')) return;
          onBeat(2 * W, function () { fire(wins[0], 'lit', 10500); });
          onBeat(4 * W, function () { fire(wins[1], 'lit', 10500); });
        },
        lights: function () {
          if (!wins.length) return;
          fire(wins[Math.floor(Math.random() * wins.length)], 'lit', 14000);
        },
        notice: ringNotice,
        startle: startleWire,
        bird: cardbirdReady
      };
      if (map[name]) map[name]();
    },
    pulses: function () { return pulses.length; },
    /* the dial: time(9.66) is 09:40, time('now') returns to the real hour */
    time: function (h) {
      if (!window.__worldtime) return null;
      return h === 'now' ? window.__worldtime.live() : window.__worldtime.set(h * 60);
    }
  };

  setTimeout(tick, 4000);
})();
