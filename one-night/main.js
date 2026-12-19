/* "One Night" version.
   - The clock in the corner runs from 8:00 PM to 6:12 AM as you scroll.
     Each chapter carries data-time (minutes past midnight of the evening,
     e.g. "24:30" = 12:30 AM); the clock interpolates between them.
   - The page's colour grade (body[data-phase]) follows the chapter in view.
   - Polaroids flip; reveal-on-scroll; chapter index overlay. */
(function () {
  "use strict";
  var body = document.body;
  var chapters = Array.prototype.slice.call(document.querySelectorAll("[data-time]"));
  var hh = document.querySelector(".clock .hh");
  var mm = document.querySelector(".clock .mm");
  var ap = document.querySelector(".clock .ap");
  var line = document.querySelector(".night-line");
  var anchors = [];

  function toMinutes(t) { var p = t.split(":"); return Number(p[0]) * 60 + Number(p[1]); }

  function measure() {
    var y = window.scrollY;
    anchors = chapters.map(function (el) {
      return { top: el.getBoundingClientRect().top + y, min: toMinutes(el.getAttribute("data-time")), phase: el.getAttribute("data-phase"), el: el };
    });
  }

  function format(total) {
    total = Math.round(total) % (24 * 60);
    var h = Math.floor(total / 60), m = total % 60;
    var suffix = h >= 12 ? "PM" : "AM";
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return [String(h12).padStart(2, "0"), String(m).padStart(2, "0"), suffix];
  }

  var lastPhase = null, ticking = false;
  function update() {
    ticking = false;
    if (!anchors.length) return;
    var docH = document.documentElement.scrollHeight;
    var atBottom = window.scrollY + window.innerHeight >= docH - 4;
    var probe = window.scrollY + window.innerHeight * 0.5;

    // Clock: interpolate between the chapter anchors around the probe line.
    var minutes, phase = anchors[0].phase;
    if (atBottom) {
      minutes = anchors[anchors.length - 1].min;
      phase = anchors[anchors.length - 1].phase;
    } else {
      minutes = anchors[0].min;
      for (var i = 0; i < anchors.length; i++) {
        var a = anchors[i], b = anchors[i + 1];
        if (probe >= a.top) {
          phase = a.phase;
          if (b && probe < b.top) {
            var f = (probe - a.top) / Math.max(1, b.top - a.top);
            minutes = a.min + f * (b.min - a.min);
          } else {
            minutes = a.min;
          }
        }
      }
    }
    var t = format(minutes);
    if (hh.textContent !== t[0]) hh.textContent = t[0];
    if (mm.textContent !== t[1]) mm.textContent = t[1];
    if (ap.textContent !== t[2]) ap.textContent = t[2];

    var start = anchors[0].min, end = anchors[anchors.length - 1].min;
    if (line) line.style.setProperty("--p", ((minutes - start) / (end - start)).toFixed(4));

    if (phase !== lastPhase) {
      body.setAttribute("data-phase", phase);
      lastPhase = phase;
    }
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { measure(); onScroll(); });
  window.addEventListener("load", function () { measure(); update(); });
  measure(); update();
  // Images loading late can shift chapter positions; re-measure as they arrive.
  document.querySelectorAll("img").forEach(function (img) {
    if (!img.complete) img.addEventListener("load", function () { measure(); onScroll(); }, { once: true });
  });

  /* Reveal on scroll */
  var revealables = document.querySelectorAll(".reveal, .villain");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -12% 0px", threshold: 0.12 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* Polaroids: turn over */
  document.querySelectorAll(".polaroid").forEach(function (p) {
    var front = p.querySelector(".polaroid__front");
    var back = p.querySelector(".polaroid__back");
    p.addEventListener("click", function () {
      var on = p.getAttribute("aria-pressed") !== "true";
      p.setAttribute("aria-pressed", String(on));
      front.setAttribute("aria-hidden", String(on));
      back.setAttribute("aria-hidden", String(!on));
    });
  });

  /* Chapter index overlay */
  var menuBtn = document.querySelector(".hud .hud__menu");
  var index = document.getElementById("index");
  var closeBtn = index.querySelector(".index__close");
  function setIndex(open) {
    index.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    document.documentElement.style.overflow = open ? "hidden" : "";
    if (open) index.querySelector("a").focus(); else menuBtn.focus();
  }
  menuBtn.addEventListener("click", function () { setIndex(index.hidden); });
  closeBtn.addEventListener("click", function () { setIndex(false); });
  index.addEventListener("click", function (e) {
    if (e.target.closest("a")) { index.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); document.documentElement.style.overflow = ""; }
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !index.hidden) setIndex(false); });
})();
