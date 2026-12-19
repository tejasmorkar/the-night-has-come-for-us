/* "One Night" version.
   - Header: a Valentine's heart fills blood red as you scroll through the
     page, and beats once whenever you enter a new section; beside it, the
     deck-style label of the section you're in.
   - The page's colour grade (body[data-phase]) follows the section in view.
   - The invitation and the polaroids turn over; faces emerge from the dark;
     reveal-on-scroll; section index overlay. */
(function () {
  "use strict";
  var body = document.body;
  var phased = Array.prototype.slice.call(document.querySelectorAll("main [data-phase]"));
  var labelled = Array.prototype.slice.call(document.querySelectorAll("main [data-label]"));
  var heart = document.querySelector(".heart");
  var hudLabel = document.querySelector(".hud__label");

  /* ---------- Scroll: heart, current section, colour grade ---------- */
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
    var max = document.documentElement.scrollHeight - window.innerHeight;
    heart.style.setProperty("--p", max > 0 ? Math.min(1, window.scrollY / max).toFixed(3) : "0");

    if (current !== lastCurrent) {
      var label = current >= 0 ? labelled[current].getAttribute("data-label") : "";
      if (hudLabel.textContent !== label) {
        hudLabel.textContent = label;
        if (lastCurrent !== -2 && label) {
          heart.classList.remove("is-beating");
          void heart.offsetWidth; // restart the beat animation
          heart.classList.add("is-beating");
        }
      }
      lastCurrent = current;
    }
  }

  function onScroll() { if (!ticking) { ticking = true; requestAnimationFrame(update); } }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  update();

  /* ---------- Reveal on scroll ---------- */
  var revealables = document.querySelectorAll(".reveal, .emerge");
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

  /* ---------- The invitation: turn it over ---------- */
  var invite = document.querySelector(".invitation");
  if (invite) {
    invite.addEventListener("click", function () {
      var on = invite.getAttribute("aria-pressed") !== "true";
      invite.setAttribute("aria-pressed", String(on));
      invite.querySelector(".invitation__front").setAttribute("aria-hidden", String(on));
      invite.querySelector(".invitation__back").setAttribute("aria-hidden", String(!on));
    });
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
