/* DAI YU — work detail page renderer (vanilla JS) */
(function () {
  "use strict";

  var list = window.WORKS || [];
  var params = new URLSearchParams(location.search);
  var id = params.get("id") || (list[0] && list[0].id);
  var idx = 0;
  for (var k = 0; k < list.length; k++) { if (list[k].id === id) { idx = k; break; } }
  var w = list[idx];
  if (!w) return;

  function isZh() { return document.documentElement.classList.contains("lang-zh"); }
  function T(o) {
    if (!o) return "";
    return (isZh() && o.zh) ? o.zh : (o.en || "");
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function render() {
    /* title */
    var title = isZh() && w.t.zh ? w.t.zh : w.t.en;
    document.title = title + " — DAI YU";
    document.getElementById("dKicker").textContent = "WORK " + w.no + " — " + (idx + 1) + " / " + list.length;
    var tEl = document.getElementById("dTitle");
    tEl.textContent = w.t.en;
    if (w.t.zh && isZh()) tEl.textContent = w.t.zh; else if (w.t.zh && !isZh()) { /* keep en */ }
    var subEl = document.getElementById("dSub");
    subEl.textContent = T(w.sub);

    /* meta */
    var metaHtml = "";
    if (w.meta.year) metaHtml += "<span><b>YEAR</b>" + esc(T(w.meta.year)) + "</span>";
    if (w.meta.role) metaHtml += "<span><b>" + (isZh() ? "角色" : "ROLE") + "</b>" + esc(T(w.meta.role)) + "</span>";
    if (w.meta.tools) metaHtml += "<span><b>" + (isZh() ? "工具" : "TOOLS") + "</b>" + esc(w.meta.tools) + "</span>";
    document.getElementById("dMeta").innerHTML = metaHtml;

    /* award badge */
    var aw = document.getElementById("dAward");
    if (w.award) { aw.style.display = "inline-flex"; aw.textContent = "🏆 " + T(w.award); }
    else { aw.style.display = "none"; }

    /* tags (bilingual spans) */
    var tagsHtml = "";
    (w.tags || []).forEach(function (tg) {
      var inner = tg.zh ? '<span class="en">' + esc(tg.en) + '</span><span class="zh">' + esc(tg.zh) + '</span>' : esc(tg.en);
      tagsHtml += "<span>" + inner + "</span>";
    });
    document.getElementById("dTags").innerHTML = tagsHtml;

    /* hero: video first, then cover image (language-aware cover) */
    var hero = document.getElementById("dHero");
    var coverSrc = (isZh() && w.coverZh) ? w.coverZh : w.cover;
    if (w.video) {
      var srcs = "";
      if (w.videoMp4) srcs += '<source src="' + esc(w.videoMp4) + '" type="video/mp4">';
      var vtype = /\.mp4(\?|$)/i.test(w.video) ? "video/mp4" : "video/webm";
      srcs += '<source src="' + esc(w.video) + '" type="' + vtype + '">';
      hero.innerHTML = '<video controls preload="none" playsinline>' + srcs + '</video>';
    } else if (coverSrc) {
      hero.innerHTML = '<img src="' + esc(coverSrc) + '" alt="' + esc(w.t.en) + '">';
    } else {
      hero.style.display = "none";
    }

    /* body paragraphs */
    var body = document.getElementById("dBody");
    var paras = (w.desc && (isZh() && w.desc.zh ? w.desc.zh : w.desc.en)) || [];
    body.innerHTML = paras.map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");

    /* gallery: CN portfolio pages in Chinese mode, EN pages otherwise */
    var galList = (isZh() && w.galleryZh && w.galleryZh.length) ? w.galleryZh : (w.gallery || []);
    var gal = document.getElementById("dGallery");
    if (galList.length) {
      gal.innerHTML = galList.map(function (g) {
        return '<img src="' + esc(g) + '" alt="' + esc(w.t.en) + '" loading="lazy">';
      }).join("");
      gal.style.display = "grid";
    } else { gal.style.display = "none"; }

    /* prev / next */
    var prev = list[(idx - 1 + list.length) % list.length];
    var next = list[(idx + 1) % list.length];
    document.getElementById("dNavi").innerHTML =
      '<a href="work.html?id=' + esc(prev.id) + '" data-hover>← PREV<span>' + esc(isZh() && prev.t.zh ? prev.t.zh : prev.t.en) + "</span></a>" +
      '<a href="work.html?id=' + esc(next.id) + '" class="next" data-hover>NEXT →<span>' + esc(isZh() && next.t.zh ? next.t.zh : next.t.en) + "</span></a>";

    /* footer language */
    document.querySelectorAll(".d-footer .en, .d-footer .zh").forEach(function (el) { el.style.display = ""; });

    /* bind lightbox on hero image + gallery (rebuilt each render) */
    if (window.Lightbox) {
      var zoomables = [];
      var heroImg = hero.querySelector("img");
      if (heroImg && coverSrc) zoomables.push(coverSrc);
      galList.forEach(function (g) { if (zoomables.indexOf(g) === -1) zoomables.push(g); });
      var bind = function (el2, i) {
        el2.addEventListener("click", function () { window.Lightbox.open(zoomables, i); });
      };
      if (heroImg) bind(heroImg, 0);
      Array.prototype.forEach.call(gal.querySelectorAll("img"), function (im) {
        var src = im.getAttribute("src");
        bind(im, Math.max(zoomables.indexOf(src), 0));
      });
    }
  }

  render();

  /* ---------- language toggle (mirror index behaviour) ---------- */
  var rootEl = document.documentElement;
  var langToggle = document.getElementById("langToggle");
  if (langToggle) {
    langToggle.addEventListener("click", function () {
      var zh = rootEl.classList.toggle("lang-zh");
      rootEl.lang = zh ? "zh" : "en";
      try { localStorage.setItem("site-lang", zh ? "zh" : "en"); } catch (e) {}
      render();
    });
  }

  /* ---------- custom cursor (same as index) ---------- */
  var dot = document.getElementById("cursorDot");
  var ring = document.getElementById("cursorRing");
  var fine = window.matchMedia("(hover:hover) and (pointer:fine)").matches;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (fine && !reduce) {
    var mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.opacity = ring.style.opacity = 1;
    });
    document.addEventListener("mouseleave", function () {
      dot.style.opacity = ring.style.opacity = 0;
    });
    (function loop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      dot.style.transform = "translate(" + mx + "px," + my + "px) translate(-50%,-50%)";
      ring.style.transform = "translate(" + rx + "px," + ry + "px) translate(-50%,-50%)";
      requestAnimationFrame(loop);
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

  /* ---------- entrance reveal ---------- */
  var seq = [".d-kicker", ".d-title", ".d-sub", ".d-meta", ".d-award", "#dTags", ".d-hero", ".d-body", ".d-gallery", ".d-navi"];
  if (!reduce) {
    seq.forEach(function (sel, i) {
      var el = document.querySelector(sel);
      if (!el) return;
      el.style.opacity = "0";
      el.style.transform = "translateY(30px)";
      el.style.transition = "opacity .9s cubic-bezier(.16,1,.3,1),transform .9s cubic-bezier(.16,1,.3,1)";
      el.style.transitionDelay = Math.min(i * 90, 700) + "ms";
      requestAnimationFrame(function () {
        requestAnimationFrame(function () {
          el.style.opacity = "1";
          el.style.transform = "translateY(0)";
          setTimeout(function () { el.style.transitionDelay = "0ms"; }, 1200 + i * 90);
        });
      });
    });
  }
})();
