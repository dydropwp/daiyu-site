/* DAI YU — portfolio interactions (vanilla JS) */
(function () {
  "use strict";
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- language toggle ---------- */
  var rootEl = document.documentElement;
  var TITLES = {
    en: "DAI YU — Game Developer × Visual Designer",
    zh: "戴燏 David — 游戏开发 × 视觉设计"
  };
  var langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", function () {
      var zh = rootEl.classList.toggle("lang-zh");
      rootEl.lang = zh ? "zh" : "en";
      document.title = zh ? TITLES.zh : TITLES.en;
      try { localStorage.setItem("site-lang", zh ? "zh" : "en"); } catch (e) {}
    });
  }

  /* ---------- loader ---------- */
  var loader = document.getElementById("loader");
  var count = document.getElementById("loaderCount");
  var progress = 0;
  if (reduceMotion) {
    loader.classList.add("done");
    document.body.classList.add("loaded");
  } else {
    var tick = setInterval(function () {
      progress += Math.random() * 14 + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(tick);
        setTimeout(function () {
          loader.classList.add("done");
          document.body.classList.add("loaded");
        }, 220);
      }
      count.textContent = String(Math.floor(progress)).padStart(2, "0");
    }, 70);
  }

  /* ---------- hero character stagger ---------- */
  document.querySelectorAll(".ch").forEach(function (ch, i) {
    ch.style.transitionDelay = reduceMotion ? "0ms" : 240 + i * 55 + "ms";
  });

  /* ---------- custom cursor ---------- */
  var dot = document.getElementById("cursorDot");
  var ring = document.getElementById("cursorRing");
  var finePointer = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  if (finePointer && !reduceMotion) {
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.opacity = ring.style.opacity = 1;
    });
    document.addEventListener("mouseleave", function () {
      dot.style.opacity = ring.style.opacity = 0;
    });
    (function loopCursor() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loopCursor);
    })();
    document.addEventListener("mouseover", function (e) {
      if (e.target.closest("[data-hover],a,button")) ring.classList.add("is-hover");
    });
    document.addEventListener("mouseout", function (e) {
      if (e.target.closest("[data-hover],a,button")) ring.classList.remove("is-hover");
    });
  } else {
    dot.style.display = ring.style.display = "none";
  }

  /* ---------- scroll progress bar ---------- */
  var bar = document.createElement("div");
  bar.className = "scroll-progress";
  document.body.appendChild(bar);
  function updateProgress() {
    var h = document.documentElement;
    var p = h.scrollTop / (h.scrollHeight - h.clientHeight || 1);
    bar.style.transform = "scaleX(" + p + ")";
  }

  /* ---------- reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      var batch = [];
      entries.forEach(function (en) {
        if (en.isIntersecting) batch.push(en.target);
      });
      batch.forEach(function (el, i) {
        el.style.transitionDelay = Math.min(i * 90, 450) + "ms";
        el.classList.add("in-view");
        setTimeout(function () { el.style.transitionDelay = ""; }, 1400);
      });
      entries.forEach(function (en) { if (en.isIntersecting) io.unobserve(en.target); });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in-view"); });
  }

  /* ---------- parallax on work media ---------- */
  var parallaxEls = document.querySelectorAll(".work-media");
  if (!reduceMotion && parallaxEls.length) {
    var ticking = false;
    function parallax() {
      var vh = innerHeight;
      parallaxEls.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -80 || r.top > vh + 80) return;
        var center = (r.top + r.height / 2 - vh / 2) / vh; /* -0.5..0.5-ish */
        el.style.transform = "translate3d(0," + (center * -46).toFixed(1) + "px,0)";
      });
      ticking = false;
    }
    addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(parallax); ticking = true; }
    }, { passive: true });
    parallax();
  }

  /* ---------- active nav link ---------- */
  var navLinks = document.querySelectorAll(".nav-links a");
  var sections = [];
  navLinks.forEach(function (a) {
    var id = a.getAttribute("href").slice(1);
    var sec = document.getElementById(id);
    if (sec) sections.push({ link: a, sec: sec });
  });
  if ("IntersectionObserver" in window) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          navLinks.forEach(function (l) { l.classList.remove("active"); });
          var hit = sections.filter(function (s) { return s.sec === en.target; })[0];
          if (hit) hit.link.classList.add("active");
        }
      });
    }, { rootMargin: "-40% 0px -50% 0px" });
    sections.forEach(function (s) { navIO.observe(s.sec); });
  }

  /* ---------- scroll listener ---------- */
  addEventListener("scroll", updateProgress, { passive: true });
  updateProgress();

  /* ---------- lightbox on Personal Life images ---------- */
  var lifeImgs = Array.prototype.slice.call(document.querySelectorAll(".life-card img"));
  if (lifeImgs.length && window.Lightbox) {
    var lifeSrcs = lifeImgs.map(function (im) { return im.getAttribute("src"); });
    lifeImgs.forEach(function (im, i) {
      im.addEventListener("click", function () { window.Lightbox.open(lifeSrcs, i); });
    });
  }
})();
