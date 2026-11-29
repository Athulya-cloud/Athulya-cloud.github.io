/* =========================================================
   Effects that CSS alone can't do.
   - Headlines split into words so every motion style can animate them.
   - Parallax: scroll progress per element + a progress bar.
   - Spring: cards tilt toward the cursor.
   - Decode (and the Mono look): text resolves out of random characters.
   - Midnight: a soft light follows the cursor. Night garden: fireflies.
   ========================================================= */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function look() { return root.getAttribute("data-look"); }
  function anim() { return root.getAttribute("data-anim") || "drift"; }
  function motionOn() { return root.getAttribute("data-motion") === "on"; }
  var mouse = { x: innerWidth / 2, y: -200 };
  window.addEventListener("pointermove", function (e) { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  // ---------- headline words ----------
  function splitWords(el) {
    if (el.getAttribute("data-split")) return;
    el.setAttribute("data-split", "1");
    var i = 0;
    [].slice.call(el.childNodes).forEach(function (node) {
      if (node.nodeType === 3) {
        var frag = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          var w = document.createElement("span"); w.className = "w";
          var wi = document.createElement("span"); wi.className = "wi"; wi.style.setProperty("--i", i++);
          wi.textContent = part; w.appendChild(wi); frag.appendChild(w);
        });
        node.parentNode.replaceChild(frag, node);
      } else if (node.nodeType === 1) {
        var wrap = document.createElement("span"); wrap.className = "w";
        var inner = document.createElement("span"); inner.className = "wi"; inner.style.setProperty("--i", i++);
        node.parentNode.insertBefore(wrap, node); inner.appendChild(node); wrap.appendChild(inner);
      }
    });
  }
  function headlines() { return document.querySelectorAll(".bio .lead, .page-lead"); }
  function playHeadlines() {
    headlines().forEach(function (el) {
      splitWords(el);
      el.classList.add("split");
      el.classList.remove("split-in");
      void el.offsetWidth;
      requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add("split-in"); }); });
      setTimeout(function () { el.classList.add("split-in"); }, 180);
    });
  }

  // ---------- decode ----------
  var GLYPHS = "!<>-_\\/[]{}=+*^?#%01";
  function decode(el, dur) {
    if (el._decoding || !el.textContent.trim()) return;
    if (el.querySelector && el.querySelector(".ph")) return;
    var target = el.getAttribute("data-text") || el.textContent;
    el.setAttribute("data-text", target);
    el._decoding = true;
    var start = performance.now();
    (function frame(now) {
      if (!el._decoding) return;
      var p = Math.min(1, (now - start) / dur), out = "";
      for (var i = 0; i < target.length; i++) {
        var ch = target[i];
        out += (ch === " " || i / target.length < p) ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (p < 1) requestAnimationFrame(frame); else { el.textContent = target; el._decoding = false; }
    })(start);
    setTimeout(function () { if (el._decoding) { el._decoding = false; el.textContent = target; } }, dur + 400);
  }
  var DECODE_SEL = ".bio .lead, .page-lead, .sec-title, .wk-title, .role-title, .card-name, .exp-title, .book-title, .currently-title";
  var decodeIO = null;
  function startDecode() {
    if (decodeIO) decodeIO.disconnect();
    var els = document.querySelectorAll(DECODE_SEL);
    if (!("IntersectionObserver" in window)) return;
    decodeIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        decode(e.target, e.target.matches(".bio .lead, .page-lead") ? 1100 : 650);
        decodeIO.unobserve(e.target);
      });
    }, { threshold: 0.2 });
    els.forEach(function (el) { decodeIO.observe(el); });
  }
  document.addEventListener("pointerover", function (e) {
    if (!motionOn() || (anim() !== "decode" && look() !== "mono")) return;
    var a = e.target.closest && e.target.closest(".nav a, .wk-title, .exp-title");
    if (a && !(e.relatedTarget && a.contains(e.relatedTarget))) decode(a, 340);
  });

  // ---------- parallax ----------
  var bar = null, pxOn = false, pxQueued = false;
  function pxUpdate() {
    pxQueued = false;
    var vh = innerHeight;
    document.querySelectorAll(".reveal, .exp, .shot, .currently .covers").forEach(function (el) {
      var r = el.getBoundingClientRect();
      // 0 when the top edge is at the bottom of the screen, 1 once it's 40% up.
      var p = Math.max(0, Math.min(1, (vh - r.top) / (vh * 0.6)));
      el.style.setProperty("--p", p.toFixed(3));
    });
    var max = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.setProperty("--sp", max > 0 ? (scrollY / max).toFixed(4) : 0);
  }
  function onScroll() { if (pxOn && !pxQueued) { pxQueued = true; requestAnimationFrame(pxUpdate); } }
  function startParallax() {
    if (!bar) { bar = document.createElement("div"); bar.className = "scroll-bar"; bar.setAttribute("aria-hidden", "true"); document.body.appendChild(bar); }
    pxOn = true; pxUpdate();
  }
  function stopParallax() {
    pxOn = false;
    document.querySelectorAll("[style*='--p']").forEach(function (el) { el.style.removeProperty("--p"); });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);

  // ---------- spring tilt ----------
  document.addEventListener("pointermove", function (e) {
    if (anim() !== "spring" || e.pointerType !== "mouse") return;
    var el = e.target.closest && e.target.closest(".exp, .shot, .currently .covers");
    if (!el) return;
    var r = el.getBoundingClientRect();
    var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    el.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
    el.style.setProperty("--rx", (-y * 10).toFixed(2) + "deg");
  }, { passive: true });
  document.addEventListener("pointerout", function (e) {
    var el = e.target.closest && e.target.closest(".exp, .shot, .currently .covers");
    if (el && !(e.relatedTarget && el.contains(e.relatedTarget))) { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); }
  });

  // ---------- Midnight: cursor light ----------
  var spot = null, sx = mouse.x, sy = mouse.y;
  function startSpot() {
    if (spot) return;
    spot = document.createElement("div"); spot.className = "spotlight"; spot.setAttribute("aria-hidden", "true");
    document.body.insertBefore(spot, document.body.firstChild);
    (function step() {
      if (!spot) return;
      sx += (mouse.x - sx) * 0.08; sy += (mouse.y - sy) * 0.08;
      spot.style.setProperty("--sx", sx.toFixed(1) + "px");
      spot.style.setProperty("--sy", sy.toFixed(1) + "px");
      requestAnimationFrame(step);
    })();
  }
  function stopSpot() { if (spot) { spot.remove(); spot = null; } }

  // ---------- Night garden: fireflies ----------
  var ff = null, flies = [], ffLast = 0;
  function startFireflies() {
    if (ff) return;
    ff = document.createElement("canvas"); ff.className = "fireflies"; ff.setAttribute("aria-hidden", "true");
    document.body.insertBefore(ff, document.body.firstChild);
    var dpr = Math.min(2, devicePixelRatio || 1);
    function size() { if (ff) { ff.width = innerWidth * dpr; ff.height = innerHeight * dpr; } }
    size(); window.addEventListener("resize", size);
    flies = [];
    for (var i = 0; i < 24; i++) {
      var low = Math.random() < 0.6;
      flies.push({ x: Math.random() * innerWidth, y: low ? innerHeight * (0.55 + Math.random() * 0.45) : Math.random() * innerHeight,
        vx: 0, vy: 0, ph: Math.random() * 6.28, sp: 0.4 + Math.random() * 0.8, r: 1 + Math.random() * 1.3 });
    }
    var ctx = ff.getContext("2d");
    (function step(now) {
      if (!ff) return;
      requestAnimationFrame(step);
      if (now - ffLast < 33 || document.hidden) return;
      ffLast = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      ctx.globalCompositeOperation = "lighter";
      flies.forEach(function (f) {
        f.vx += (Math.random() - 0.5) * 0.06; f.vy += (Math.random() - 0.5) * 0.06 - 0.002;
        var dx = f.x - mouse.x, dy = f.y - mouse.y, d2 = dx * dx + dy * dy;
        if (d2 < 14400) { f.vx += dx / 1800; f.vy += dy / 1800; }       // drift away from the cursor
        f.vx *= 0.97; f.vy *= 0.97; f.x += f.vx * f.sp; f.y += f.vy * f.sp;
        if (f.x < -20) f.x = innerWidth + 20; if (f.x > innerWidth + 20) f.x = -20;
        if (f.y < -20) f.y = innerHeight + 20; if (f.y > innerHeight + 20) f.y = -20;
        var glow = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(now / 900 * f.sp + f.ph), 3);
        var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, 9 * f.r);
        g.addColorStop(0, "rgba(220,245,160," + (0.55 * glow).toFixed(3) + ")");
        g.addColorStop(0.25, "rgba(199,229,154," + (0.18 * glow).toFixed(3) + ")");
        g.addColorStop(1, "rgba(199,229,154,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(f.x, f.y, 9 * f.r, 0, 6.283); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
    })(0);
  }
  function stopFireflies() { if (ff) { ff.remove(); ff = null; } }

  // ---------- orchestration ----------
  function apply(replay) {
    var on = motionOn() && !reduce;
    if (on && (look() === "midnight" || look() === "pinboard")) startSpot(); else stopSpot();
    if (on && look() === "night") startFireflies(); else stopFireflies();
    if (on && anim() === "parallax") startParallax(); else stopParallax();
    if (replay) {
      if (on && (anim() === "decode" || look() === "mono")) {
        headlines().forEach(function (el) { el.classList.add("split-in"); });
        startDecode();
      } else if (on) playHeadlines();
      else headlines().forEach(function (el) { el.classList.add("split-in"); });
    }
  }

  function init() {
    if (motionOn() && anim() !== "decode" && look() !== "mono") playHeadlines();
    apply(motionOn() && (anim() === "decode" || look() === "mono"));
    document.addEventListener("anim-change", function () { apply(true); });
    new MutationObserver(function (m) {
      var lookChanged = m.some(function (x) { return x.attributeName === "data-look"; });
      apply(false);
      if (lookChanged && look() === "mono" && motionOn()) startDecode();
    }).observe(root, { attributes: true, attributeFilter: ["data-look"] });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
