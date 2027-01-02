/* DAI YU — shared lightbox (click to zoom, arrow keys to navigate) */
window.Lightbox = (function () {
  "use strict";
  var el, img, countEl, list = [], cur = 0;

  function ensure() {
    if (el) return;
    el = document.createElement("div");
    el.className = "lightbox";
    el.innerHTML =
      '<button class="lb-btn lb-close mono" aria-label="close">✕</button>' +
      '<button class="lb-btn lb-prev mono" aria-label="previous">←</button>' +
      '<img alt="">' +
      '<button class="lb-btn lb-next mono" aria-label="next">→</button>' +
      '<span class="lb-count mono"></span>';
    document.body.appendChild(el);
    img = el.querySelector("img");
    countEl = el.querySelector(".lb-count");
    el.querySelector(".lb-prev").addEventListener("click", function (e) { e.stopPropagation(); step(-1); });
    el.querySelector(".lb-next").addEventListener("click", function (e) { e.stopPropagation(); step(1); });
    el.querySelector(".lb-close").addEventListener("click", function (e) { e.stopPropagation(); close(); });
    el.addEventListener("click", function (e) { if (e.target === el) close(); });
    document.addEventListener("keydown", function (e) {
      if (!el.classList.contains("open")) return;
      if (e.key === "Escape") close();
      if (e.key === "ArrowLeft") step(-1);
      if (e.key === "ArrowRight") step(1);
    });
  }
  function step(d) { if (list.length) { cur = (cur + d + list.length) % list.length; show(); } }
  function show() {
    img.src = list[cur];
    img.alt = "";
    countEl.textContent = (cur + 1) + " / " + list.length;
  }
  function open(images, index) {
    if (!images || !images.length) return;
    ensure();
    list = images;
    cur = index || 0;
    show();
    el.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function close() {
    el.classList.remove("open");
    document.body.style.overflow = "";
  }
  return { open: open };
})();
