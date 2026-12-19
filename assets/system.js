/* ARCHIVE LANGUAGE · v0.2 — system behaviour
   One interaction: the header records the current vantage point as you
   move through the file. Pure enhancement — the page is complete without
   it, and no motion is introduced that CSS doesn't gate behind
   prefers-reduced-motion. */
(function () {
  var tracker = document.querySelector('[data-tracker]');
  var sections = document.querySelectorAll('[data-section]');
  if (!tracker || !sections.length || !('IntersectionObserver' in window)) return;

  var current = null;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var label = entry.target.getAttribute('data-section');
      if (label !== current) {
        current = label;
        tracker.textContent = label;
      }
    });
  }, { rootMargin: '-42% 0px -50% 0px', threshold: 0 });

  sections.forEach(function (section) { io.observe(section); });
})();
