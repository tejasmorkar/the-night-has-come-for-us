/* "One Night" version.
   - Fairy lights in the header: one bulb per section (every element with
     data-label). Bulbs light up as you pass each section; the current one
     glows brightest. Each bulb is also a link to its section.
   - The page's colour grade (body[data-phase]) follows the section in view.
   - Polaroids turn over; reveal-on-scroll; section index overlay. */
(function () {
  "use strict";
  var body = document.body;
  var phased = Array.prototype.slice.call(document.querySelectorAll("main [data-phase]"));
  var labelled = Array.prototype.slice.call(document.querySelectorAll("main [data-label]"));
  var lights = document.querySelector(".lights");
  var hudLabel = document.querySelector(".hud__label");

  /* ---------- Build the string of fairy lights ---------- */
  var bulbs = labelled.map(function (sec) {
    var a = document.createElement("a");
    var heading = sec.querySelector("h2");
    var name = sec.getAttribute("data-label") + (heading ? ": " + heading.textContent.trim() : "");
    a.href = "#" + sec.id;
    a.title = name;
    a.setAttribute("aria-label", name);
    lights.appendChild(a);
    return a;
  });

  function drawWire() {
    var old = lights.querySelector("svg");
    if (old) old.remove();
    if (!bulbs.length) return;
    var w = bulbs[0].offsetWidth, n = bulbs.length, d = "M0 3";
    for (var i = 0; i < n; i++) d += " Q" + (i * w + w / 2) + " 15 " + ((i + 1) * w) + " 3";
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("viewBox", "0 0 " + n * w + " 22");
    var path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", d);
    svg.appendChild(path);
    lights.insertBefore(svg, lights.firstChild);
  }
  drawWire();

  /* ---------- Scroll: current section, bulbs, colour grade ---------- */
  var lastPhase = null, lastCurrent = -2, ticking = false;
  function topOf(el) { return el.getBoundingClientRect().top; }

  function update() {
    ticking = false;
    var probe = window.innerHeight * 0.5;
    var atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;

    var phase = "dark";
    for (var i = 0; i < phased.length; i++) {
      if (topOf(phased[i]) <= probe) phase = phased[i].getAttribute("data-phase");
    }
    if (atBottom && phased.length) phase = phased[phased.length - 1].getAttribute("data-phase");
    if (phase !== lastPhase) { body.setAttribute("data-phase", phase); lastPhase = phase; }

    var current = -1;
    for (var j = 0; j < labelled.length; j++) {
      if (topOf(labelled[j]) <= probe) current = j;
    }
    if (atBottom) current = labelled.length - 1;
    if (current !== lastCurrent) {
      bulbs.forEach(function (b, k) {
        b.classList.toggle("is-on", k <= current);
        b.classList.toggle("is-current", k === current);
        if (k === current) b.setAttribute("aria-current", "true"); else b.removeAttribute("aria-current");
      });
      hudLabel.textContent = current >= 0 ? labelled[current].getAttribute("data-label") : "";
      lastCurrent = current;
    }
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", function () { drawWire(); onScroll(); });
  update();

  /* ---------- Reveal on scroll ---------- */
  var revealables = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -10% 0px", threshold: 0.1 });
    revealables.forEach(function (el) { io.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Polaroids: turn over to see who plays them ---------- */
  document.querySelectorAll("button.polaroid").forEach(function (p) {
    var front = p.querySelector(".polaroid__front");
    var back = p.querySelector(".polaroid__back");
    p.addEventListener("click", function () {
      var on = p.getAttribute("aria-pressed") !== "true";
      p.setAttribute("aria-pressed", String(on));
      front.setAttribute("aria-hidden", String(on));
      back.setAttribute("aria-hidden", String(!on));
    });
  });

  /* ---------- Section index overlay ---------- */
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
