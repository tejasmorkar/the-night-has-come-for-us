/* Shared behaviour for both site versions:
   - click-to-play YouTube trailer (loads nothing from YouTube until clicked)
   - image lightbox for galleries and posters
   - gallery filter tabs
*/
(function () {
  "use strict";

  /* ---------- Trailer facade ---------- */
  function playTrailer(wrap) {
    if (!wrap || wrap.classList.contains("is-playing")) return;
    var id = wrap.getAttribute("data-yt");
    var iframe = document.createElement("iframe");
    iframe.src = "https://www.youtube-nocookie.com/embed/" + id + "?autoplay=1&rel=0&modestbranding=1&playsinline=1";
    iframe.title = wrap.getAttribute("data-title") || "Trailer";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = "strict-origin-when-cross-origin";
    wrap.classList.add("is-playing");
    wrap.innerHTML = "";
    wrap.appendChild(iframe);
  }

  document.querySelectorAll("[data-yt]").forEach(function (wrap) {
    var btn = wrap.querySelector("button");
    if (btn) btn.addEventListener("click", function () { playTrailer(wrap); });
  });

  // Any link marked data-play-trailer scrolls to the trailer and starts it.
  document.querySelectorAll("[data-play-trailer]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      var wrap = document.querySelector("[data-yt]");
      if (!wrap) return;
      e.preventDefault();
      var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      wrap.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
      setTimeout(function () { playTrailer(wrap); }, reduce ? 0 : 600);
    });
  });

  /* ---------- Lightbox ---------- */
  var dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Image viewer");
  dialog.innerHTML =
    '<figure class="lightbox__figure"><img class="lightbox__img" alt=""><figcaption class="lightbox__cap"></figcaption></figure>' +
    '<button class="lightbox__btn lightbox__close" type="button" aria-label="Close">&times;</button>' +
    '<button class="lightbox__btn lightbox__prev" type="button" aria-label="Previous image">&#8249;</button>' +
    '<button class="lightbox__btn lightbox__next" type="button" aria-label="Next image">&#8250;</button>' +
    '<span class="lightbox__count" aria-live="polite"></span>';
  document.body.appendChild(dialog);

  var lbImg = dialog.querySelector(".lightbox__img");
  var lbCap = dialog.querySelector(".lightbox__cap");
  var lbCount = dialog.querySelector(".lightbox__count");
  var items = [];
  var index = 0;

  function visible(el) { return el.offsetParent !== null; }

  function show(i) {
    index = (i + items.length) % items.length;
    var a = items[index];
    var thumb = a.querySelector("img");
    lbImg.src = a.getAttribute("href");
    lbImg.alt = thumb ? thumb.alt : "";
    lbCap.textContent = a.getAttribute("data-caption") || (thumb ? thumb.alt : "");
    lbCount.textContent = items.length > 1 ? (index + 1) + " / " + items.length : "";
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest("a[data-lightbox]");
    if (!a) return;
    e.preventDefault();
    var group = a.getAttribute("data-lightbox");
    items = Array.prototype.filter.call(
      document.querySelectorAll('a[data-lightbox="' + group + '"]'), visible);
    show(items.indexOf(a));
    dialog.showModal();
    document.documentElement.classList.add("lightbox-open");
  });

  dialog.querySelector(".lightbox__close").addEventListener("click", function () { dialog.close(); });
  dialog.querySelector(".lightbox__prev").addEventListener("click", function () { show(index - 1); });
  dialog.querySelector(".lightbox__next").addEventListener("click", function () { show(index + 1); });
  dialog.addEventListener("click", function (e) { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener("close", function () { document.documentElement.classList.remove("lightbox-open"); lbImg.removeAttribute("src"); });
  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") show(index + 1);
    if (e.key === "ArrowLeft") show(index - 1);
  });
  var touchX = null;
  dialog.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
  dialog.addEventListener("touchend", function (e) {
    if (touchX === null) return;
    var dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
    touchX = null;
  });

  /* ---------- Gallery filter tabs ---------- */
  document.querySelectorAll("[data-filter-group]").forEach(function (tablist) {
    var target = document.getElementById(tablist.getAttribute("data-filter-group"));
    tablist.addEventListener("click", function (e) {
      var btn = e.target.closest("button[data-filter]");
      if (!btn) return;
      var f = btn.getAttribute("data-filter");
      tablist.querySelectorAll("button").forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      target.querySelectorAll("[data-set]").forEach(function (el) {
        el.hidden = !(f === "all" || el.getAttribute("data-set") === f);
      });
    });
  });
})();
