/* =========================================================
   Click sounds. Off by default; the speaker in the nav turns them on.
   Every sound is synthesised with the Web Audio API: no audio files.
   - tick: hovering links, cards and buttons (mouse only)
   - tap:  clicking them
   ========================================================= */
(function () {
  "use strict";

  var KEY = "portfolio.sound";
  var TARGETS = "a, button, .card, .tile, .exp, .shot, .garden-hit, .fetch, .wk-row";
  var on = false, ctx = null, master = null, noiseBuf = null, lastTick = 0;

  try { on = localStorage.getItem(KEY) === "on"; } catch (e) {}

  // ---------- audio ----------
  function ensureCtx() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.72;
    master.connect(ctx.destination);
    // 50ms of white noise, reused for the click transient.
    noiseBuf = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    var d = noiseBuf.getChannelData(0);
    for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return ctx;
  }

  function envelope(g, t, peak, dur) {
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(peak, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  }

  function noiseClick(t, freq, q, peak, dur) {
    var src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
    src.buffer = noiseBuf;
    bp.type = "bandpass"; bp.frequency.value = freq; bp.Q.value = q;
    envelope(g, t, peak, dur);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t); src.stop(t + dur + 0.01);
  }

  // Very short, soft, high click (~30ms).
  function tick() {
    if (!on || !ensureCtx()) return;
    var now = performance.now();
    if (now - lastTick < 80) return;
    lastTick = now;
    var t = ctx.currentTime, pitch = 1.02 + Math.random() * 0.1;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(2300 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(1500 * pitch, t + 0.03);
    envelope(g, t, 0.25 * 0.5, 0.03);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.04);
    noiseClick(t, 5200 * pitch, 3, 0.25 * 0.35, 0.012);
  }

  // Slightly lower, rounder click (~60ms).
  function tap() {
    if (!on || !ensureCtx()) return;
    var t = ctx.currentTime, pitch = 0.94 + Math.random() * 0.1;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(620 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(360 * pitch, t + 0.06);
    envelope(g, t, 0.13 * 1.6, 0.06);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + 0.07);
    noiseClick(t, 1800 * pitch, 1.2, 0.13 * 0.6, 0.02);
  }

  // ---------- game sounds (used by Bug Run) ----------
  function blip(type, f0, f1, dur, peak) {
    var t = ctx.currentTime, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    envelope(g, t, peak, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  window.portfolioSound = {
    play: function (kind) {
      if (!on || !ensureCtx()) return;
      if (kind === "jump") blip("square", 320, 640, 0.09, 0.05);
      else if (kind === "bone") { blip("triangle", 880, 880, 0.07, 0.12); setTimeout(function () { blip("triangle", 1320, 1320, 0.1, 0.12); }, 70); }
      else if (kind === "hit") { blip("sawtooth", 180, 60, 0.22, 0.12); noiseClick(ctx.currentTime, 400, 0.8, 0.15, 0.12); }
      else if (kind === "best") [660, 880, 1100, 1320].forEach(function (f, i) { setTimeout(function () { blip("triangle", f, f, 0.12, 0.1); }, i * 90); });
    }
  };

  // ---------- events ----------
  document.addEventListener("pointerover", function (e) {
    if (!on || e.pointerType !== "mouse") return;
    var el = e.target.closest && e.target.closest(TARGETS);
    if (!el || (e.relatedTarget && el.contains(e.relatedTarget))) return;   // only on entering
    tick();
  }, { passive: true });

  document.addEventListener("click", function (e) {
    if (!on) return;
    var el = e.target.closest && e.target.closest(TARGETS);
    if (el && !el.classList.contains("sound-toggle")) tap();
  }, true);

  // A returning visitor with sound on: browsers allow audio only after a gesture.
  function unlock() { if (on) ensureCtx(); }
  document.addEventListener("pointerdown", unlock, { once: true, capture: true });
  document.addEventListener("keydown", unlock, { once: true, capture: true });

  document.addEventListener("visibilitychange", function () {
    if (!ctx) return;
    if (document.hidden) ctx.suspend(); else if (on) ctx.resume();
  });

  // ---------- toggle in the nav ----------
  var ICON_ON = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 6h2l3-2.5v9L4.5 10h-2z" fill="currentColor"/><path d="M10.2 5.6a3.4 3.4 0 0 1 0 4.8M12 4a5.7 5.7 0 0 1 0 8" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';
  var ICON_OFF = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 6h2l3-2.5v9L4.5 10h-2z" fill="currentColor"/><path d="M10.5 6.2l3.3 3.6M13.8 6.2l-3.3 3.6" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>';

  function renderToggle(btn) {
    btn.setAttribute("aria-pressed", String(on));
    btn.innerHTML = (on ? ICON_ON : ICON_OFF) + '<span class="sr-only">' + (on ? "Sound on" : "Sound off") + "</span>";
    btn.title = on ? "Sound on" : "Sound off";
  }

  function addToggle() {
    var nav = document.querySelector(".nav");
    if (!nav || nav.querySelector(".sound-toggle")) return;
    var li = document.createElement("li");
    li.className = "nav-sound";
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "sound-toggle";
    renderToggle(btn);
    btn.addEventListener("click", function () {
      on = !on;
      try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {}
      renderToggle(btn);
      if (on && ensureCtx()) tap();          // confirm it works, right away
      else if (ctx) ctx.suspend();
    });
    li.appendChild(btn);
    nav.appendChild(li);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addToggle);
  else addToggle();
})();
