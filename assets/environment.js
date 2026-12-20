/* ============================================================
   ARCHIVE LANGUAGE · v0.4 — environment behaviour
   Continuous loops live in CSS. This file owns the DISCRETE
   events: the bell, the door, the lights going on, the 09:40
   train, the cat, the storm on Olympus, the noticeboard, and
   the bird that lands on a random card. One scheduler, random
   intervals per event, three manners of restraint:
     · prefers-reduced-motion  → no scheduling at all, rest states
     · tab hidden              → clock resyncs, nothing fires
     · region off-screen       → that region's events hold their turn
   Sound is opt-in only: the ambience button synthesises wind,
   the bell and the train with WebAudio. No files, no autoplay,
   no dependency — the world is fully voiced by its own silence
   until a visitor asks otherwise.
   ============================================================ */
(function () {
  var doc = document;
  var root = doc.documentElement;
  var RM = window.matchMedia
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : { matches: false, addEventListener: function () {} };

  function $(sel) { return doc.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(doc.querySelectorAll(sel)); }
  function rand(a, b) { return a + Math.random() * (b - a); }

  /* --- what is on screen --------------------------------------------------- */
  var vis = {};
  var gates = [
    ['.hero', 'hero'], ['.thesis', 'myth'], ['.ways', 'ways'],
    ['.lenses', 'lens'], ['.start', 'start'], ['.exit', 'city']
  ];
  var anyVisible = false;
  function syncLive() {
    anyVisible = vis.hero !== false && !doc.hidden && !RM.matches;
    root.classList.toggle('world-live', anyVisible);
  }
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var key = e.target.getAttribute('data-region');
        if (key) { vis[key] = e.isIntersecting; }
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
    (listeners[name] || []).forEach(function (fn) {
      try { fn(); } catch (e) {}
    });
  }
  function onEv(name, fn) { (listeners[name] = listeners[name] || []).push(fn); }

  /* --- the scheduler --------------------------------------------------------
     Every event is a (min, max) window in seconds. Ticks are coarse (2.5s):
     nobody will notice a village running on a lazy clock, which is the point. */
  var pulses = [];
  function pulse(region, minS, maxS, fn) {
    pulses.push({
      region: region, min: minS * 1000, max: maxS * 1000, fn: fn,
      next: performance.now() + rand(minS, maxS) * 1000
    });
  }
  function fire(el, cls, ms, evt) {
    if (!el || el.classList.contains(cls)) return;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, ms);
    if (evt) emit(evt);
  }
  function tick() {
    var now = performance.now();
    if (doc.hidden || RM.matches) {
      /* the world keeps time without us: resync and hold */
      pulses.forEach(function (p) { p.next = now + rand(p.min, p.max); });
    } else {
      pulses.forEach(function (p) {
        if (now < p.next) return;
        p.next = now + rand(p.min, p.max);
        if (p.region && vis[p.region] === false) return; /* wait for its turn */
        try { p.fn(); } catch (e) {}
      });
    }
    setTimeout(tick, 2500);
  }

  /* --- the village's diary ----------------------------------------------------
     continuous: the mill, the sheep, the smoke (pure CSS)
     periodic:   the crossing lamp, the awning, the drip (pure CSS)
     occasional: door, bell, lights, notices (this file, 40–140s windows)
     rare:       the train, the cat, the storm, the card bird (100–420s)      */
  var bell = $('.wm-bell');
  var door = $('.wm-door');
  var train = $('.rd-train');
  var cat = $('.wm-cat');
  var olympus = $('.rd-olympus');
  var wins = $$('.wm-winlit');
  var papers = $$('.nb-paper');
  var paperAt = 0;
  if (papers.length) papers[0].classList.add('on');

  pulse('hero', 46, 140, function () { fire(bell, 'ring', 3800, 'bell'); });
  pulse('hero', 34, 110, function () { fire(door, 'open', 5400); });
  pulse('hero', 22, 70, function () {
    if (!wins.length) return;
    fire(wins[Math.floor(Math.random() * wins.length)], 'lit', rand(9000, 19000));
  });
  pulse('hero', 95, 260, function () { fire(train, 'run', 23400, 'train'); });
  pulse('hero', 120, 340, function () { fire(cat, 'show', 10200); });
  pulse('hero', 150, 460, function () { fire(olympus, 'flash', 2600, 'storm'); });
  pulse('hero', 11, 27, function () {
    if (papers.length < 2) return;
    papers[paperAt].classList.remove('on');
    paperAt = (paperAt + 1) % papers.length;
    papers[paperAt].classList.add('on');
  });

  /* the card bird: lands on whichever entry is up, stays a moment, leaves */
  var cardbird = $('.fly-bird');
  var cards = $$('.way');
  pulse('ways', 70, 220, function () {
    if (!cardbird || !cards.length) return;
    if (cardbird.classList.contains('perch')) return;
    var host = cards[Math.floor(Math.random() * cards.length)];
    host.appendChild(cardbird);
    cardbird.style.top = '4px';
    cardbird.style.left = Math.round(rand(14, 72)) + '%';
    fire(cardbird, 'perch', 7600);
  });

  /* the terminal mouse: CSS-driven scurry, but only while S.03 is up */
  var mouse = $('.term-mouse');

  /* --- opt-in ambience ---------------------------------------------------------
     A one-second noise buffer, a lowpass, three sine partials. That is the whole
     instrument. Turning it off suspends the context; nothing lingers.            */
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
        rumble(audio().currentTime + 0.4);
      });
      onEv('storm', function () {
        if (!wet) return;
        rumble(audio().currentTime);
        tone(58, audio().currentTime, 1.9, 0.04, 'triangle');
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

  /* --- verification handle: __world.fire('bell') runs one event now ---------- */
  window.__world = {
    fire: function (name) {
      var map = {
        bell: function () { fire(bell, 'ring', 3800, 'bell'); },
        door: function () { fire(door, 'open', 5400); },
        train: function () { fire(train, 'run', 23400, 'train'); },
        cat: function () { fire(cat, 'show', 10200); },
        storm: function () { fire(olympus, 'flash', 2600, 'storm'); },
        lights: function () {
          if (!wins.length) return;
          fire(wins[Math.floor(Math.random() * wins.length)], 'lit', 14000);
        },
        bird: function () {
          if (!cardbird || !cards.length) return;
          cards[0].appendChild(cardbird);
          cardbird.style.top = '4px';
          cardbird.style.left = '30%';
          fire(cardbird, 'perch', 7600);
        }
      };
      if (map[name]) map[name]();
    },
    pulses: function () { return pulses.length; }
  };

  if (mouse && cards.length) {
    /* park the mouse with the terminal card it haunts */
    var t5 = $('.way--05');
    if (t5) t5.appendChild(mouse);
  }

  /* Reduced motion: the diary stays closed; everything rests at its page state */
  if (!RM.matches) setTimeout(tick, 4000);
})();
