/* =========================================================
   Bug Run: a dog runs with real gait data (trot, canter, gallop as it speeds up), you jump.
   Space / ↑ / tap to jump (hold for a higher jump). Clear bugs,
   404 signs and merge conflicts; grab bones for +25; flying moths
   come later, so sometimes the right move is to stay down.
   Speed keeps rising. Best score is kept in the visitor's browser.
   ========================================================= */
(function () {
  "use strict";

  var S = 3, H = 220, GROUND_PAD = 38;
  var DOG_K = 0.28;   // scale of the gait dog (source units -> px); about 46px tall
  var dogLoading = false;
  // The gait dog (~50 KB) loads only once the game scrolls into view. Until then the pixel dog shows.
  function loadDog() {
    if (dogLoading || window.GaitDog) return;
    dogLoading = true;
    var sc = document.createElement("script");
    var me = document.querySelector('script[src*="fetch.js"]');
    sc.src = me ? me.src.replace("fetch.js", "dog-gait.js") : "js/dog-gait.js";
    sc.async = true;
    document.head.appendChild(sc);
  }
  var KEY = "portfolio.bugrun.v1";

  // ---------- sprites (x = ink, e = background, c = accent) ----------
  var RUN_A = [
    "................", "................", "...........xx...", "..........xxxx..",
    "..........xexxxx", "x.........xxxxxx", ".x........xxxx..", "..xxxxxxxxccx...",
    "..xxxxxxxxxxx...", "..xxxxxxxxxx....", "..x..x....x..x..", ".x....x..x....x."
  ];
  var RUN_B = RUN_A.slice(0, 10).concat(["...xx.....xx....", "...xx.....xx...."]);
  var JUMP = RUN_A.slice(0, 10).concat(["..xx.......xx...", ".x...........x.."]);
  var SIT = [
    "................", ".......xx.......", "......xxxx......", "......xexxxx....",
    "......xxxxxx....", "......xxxx......", ".....xccx.......", "....xxxxx.......",
    "...xxxxxx.......", "x.xxxxxxx.......", ".xxxxxxxx.......", "...x.xx.xx......"
  ];
  var DOWN = [
    "................", "................", "................", "................",
    "................", "................", "................", "................",
    "..........xx....", ".........xxxx...", "x.xxxxxxxxxxxxx.", ".xxxxxxxxxxxxxx."
  ];
  var BUG = [
    "..x......x..", "...x....x...", "..xxxxxxxx..", ".xxexxxxexx.",
    "xxxxxxxxxxxx", ".xxxxxxxxxx.", "x.x.x..x.x.x"
  ];
  var MOTH_A = ["x..........x", "xx........xx", ".xxx.xx.xxx.", "..xxxxxxxx..", "....xxxx....", "....x..x...."];
  var MOTH_B = ["....x..x....", "..xxxxxxxx..", ".xxxxxxxxxx.", "xxx.xxxx.xxx", "xx........xx", "x..........x"];
  var BONE = [".x......x.", "xxxxxxxxxx", "xxxxxxxxxx", ".x......x."];

  // ---------- state ----------
  var el, canvas, ctx, W = 0, dpr = 1, colors = {};
  var mode = "ready";                 // ready | run | over
  var dog, obstacles, bones, parts, pops, specks, hills = [], clouds = [], stars = [], farX = 0, cloudX = 0;
  var speed, score, best = 0, runs = 0, nextGap, shake = 0, newBest = false, overAt = 0;
  var holding = false, hovered = false, visible = true, running = false, last = 0;

  try { var saved = JSON.parse(localStorage.getItem(KEY) || "{}"); best = saved.best || 0; runs = saved.runs || 0; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify({ best: best, runs: runs })); } catch (e) {} }
  function sfx(t) { if (window.portfolioSound) window.portfolioSound.play(t); }

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    function v(n, fb) { return (cs.getPropertyValue(n) || "").trim() || fb; }
    colors = {
      ink: v("--text", "#1a1a1a"), bg: v("--bg", "#fff"), accent: v("--accent", "#1a1a1a"),
      muted: v("--text-subtle", "#999"), soft: v("--text-muted", "#777"),
      g: [v("--grass-1", "#c6cfb8"), v("--grass-2", "#b0bca4"), v("--grass-3", "#98a78c")],
      panel: v("--panel", "#f7f7f7"), border: v("--border", "#ececec"),
      sans: v("--font-sans", "ui-sans-serif, system-ui, sans-serif"), display: v("--font-display", "") || v("--font-sans", "ui-sans-serif"),
      dark: v("--scheme", "") === "dark" || cs.colorScheme === "dark"
    };
    if (colors.accent === colors.ink) colors.accent = "#e8a598";
  }

  function ground() { return H - GROUND_PAD; }

  function reset() {
    dog = { x: 56, y: 0, vy: 0, onGround: true, frame: 0 };
    obstacles = []; bones = []; parts = []; pops = [];
    speed = 5.4; score = 0; nextGap = 380; shake = 0; newBest = false;
    specks = []; hills = []; clouds = []; stars = [];
    var hh = 18;
    for (var k = 0; k < Math.ceil((W || 600) / 16) + 2; k++) { hh = Math.max(8, Math.min(46, hh + (Math.random() - 0.5) * 14)); hills.push(Math.round(hh / 4) * 4); }
    for (var c = 0; c < 4; c++) clouds.push({ x: Math.random() * (W || 600), y: 18 + Math.random() * 56, w: 28 + Math.round(Math.random() * 3) * 12 });
    for (var t = 0; t < 36; t++) stars.push({ x: Math.random() * (W || 600), y: 8 + Math.random() * (ground() - 80), s: Math.random() < 0.2 ? 2 : 1 });
    for (var i = 0; i < 40; i++) specks.push({ x: Math.random() * (W || 600), y: ground() + 8 + Math.random() * (GROUND_PAD - 14), w: Math.random() < 0.3 ? 4 : 2 });
  }

  // ---------- input ----------
  function press() {
    if (mode === "ready" || (mode === "over" && performance.now() - overAt > 450)) { start(); return; }
    if (mode === "run" && dog.onGround) {
      dog.vy = -9.8; dog.onGround = false; holding = true; sfx("jump");
      dust(dog.x + 20, ground(), 5);
    }
  }
  function release() {
    holding = false;
    if (mode === "run" && dog.vy < -6.2) dog.vy = -6.2;      // let go early = short hop (still clears a bug)
  }
  function start() {
    reset(); mode = "run"; runs++; save(); wake();
  }

  // ---------- spawning ----------
  function spawn() {
    var g = ground(), r = Math.random(), type = "bug";
    if (score > 140 && r < 0.35) type = "sign";
    if (score > 260 && r > 0.75) type = "conflict";
    if (score > 420 && Math.random() < 0.22) type = "moth";
    var o = { type: type, x: W + 20 };
    if (type === "bug") { o.w = 12 * S; o.h = 7 * S; o.y = g - o.h; }
    if (type === "sign") { o.w = 34; o.h = 34; o.y = g - o.h; }
    if (type === "conflict") { o.w = 30; o.h = 46; o.y = g - o.h; }
    if (type === "moth") { o.w = 12 * S; o.h = 6 * S; o.y = g - 66 - Math.random() * 10; }
    obstacles.push(o);
    if (Math.random() < 0.45) bones.push({ x: W + 20 + 90 + Math.random() * 120, y: Math.random() < 0.6 ? g - 86 : g - 26, got: false });
    nextGap = speed * (30 + Math.random() * 32) + (type === "conflict" ? 60 : 0);
  }

  function dust(x, y, n) {
    for (var i = 0; i < n; i++) parts.push({ x: x, y: y - 2, vx: -1 - Math.random() * 2, vy: -Math.random() * 2, life: 1 });
  }

  function hit(a, b, pad) {
    return a.x + pad < b.x + b.w && a.x + a.w - pad > b.x && a.y + pad < b.y + b.h && a.y + a.h - pad > b.y;
  }

  // ---------- update ----------
  function update(f) {
    var g = ground();
    speed = Math.min(13.5, speed + 0.0016 * f);
    score += speed * f * 0.075;

    // dog
    if (!dog.onGround) {
      dog.vy += (holding && dog.vy < 0 ? 0.48 : 0.66) * f;
      dog.y += dog.vy * f;
      if (dog.y >= 0) { dog.y = 0; dog.vy = 0; dog.onGround = true; dust(dog.x + 24, g, 4); }
    }
    dog.frame += f * speed * 0.025;

    // world
    nextGap -= speed * f;
    if (nextGap <= 0) spawn();
    obstacles.forEach(function (o) { o.x -= speed * f; });
    bones.forEach(function (b) { b.x -= speed * f; });
    specks.forEach(function (s) { s.x -= speed * f; if (s.x < -4) s.x += W + 8; });
    farX += speed * f * 0.18; cloudX += speed * f * 0.08;
    obstacles = obstacles.filter(function (o) { return o.x > -60; });
    bones = bones.filter(function (b) { return b.x > -30 && !b.done; });

    var box = { x: dog.x + 4, y: g - 12 * S + dog.y + 6, w: 16 * S - 10, h: 12 * S - 8 };
    for (var i = 0; i < bones.length; i++) {
      var b = bones[i];
      if (!b.got && hit(box, { x: b.x, y: b.y, w: 20, h: 8 }, 0)) {
        b.got = true; b.done = true; score += 25; sfx("bone");
        pops.push({ x: b.x, y: b.y - 6, t: 0, text: "+25" });
      }
    }
    for (var j = 0; j < obstacles.length; j++) {
      if (hit(box, obstacles[j], 5)) { gameOver(); return; }
    }
  }

  function gameOver() {
    mode = "over"; overAt = performance.now(); shake = 10; sfx("hit");
    var s = Math.floor(score);
    if (s > best) { best = s; newBest = true; save(); setTimeout(function () { sfx("best"); }, 250); }
    dust(dog.x + 24, ground(), 10);
  }

  // ---------- draw ----------
  function px(sprite, x, y, scale, flipColorEye) {
    for (var r = 0; r < sprite.length; r++) {
      var row = sprite[r];
      for (var c = 0; c < row.length; c++) {
        var ch = row[c];
        if (ch === ".") continue;
        ctx.fillStyle = ch === "e" ? colors.bg : ch === "c" ? colors.accent : (flipColorEye || colors.ink);
        ctx.fillRect(Math.round(x + c * scale), Math.round(y + r * scale), scale, scale);
      }
    }
  }
  function pad5(n) { n = Math.floor(n); return ("00000" + n).slice(-5); }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r); else ctx.rect(x, y, w, h);
  }
  function chip(text, cx, cy) {
    ctx.font = "500 12px " + colors.sans;
    var w = ctx.measureText(text).width + 22;
    rr(cx - w / 2, cy - 13, w, 26, 13);
    ctx.fillStyle = colors.ink; ctx.fill();
    ctx.fillStyle = colors.bg; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(text, cx, cy + 0.5);
  }

  function scenery(now) {
    var g = ground();
    if (mode !== "run") cloudX += 0.25;
    // sky: stars and a moon on dark looks, a sun on light ones
    if (colors.dark) {
      ctx.fillStyle = colors.muted;
      stars.forEach(function (st, i) {
        ctx.globalAlpha = 0.35 + 0.35 * Math.sin(now / 900 + i);
        ctx.fillRect(Math.round(st.x), Math.round(st.y), st.s, st.s);
      });
      ctx.globalAlpha = 1;
      px(["..xxx...", ".xxxx...", "xxxx....", "xxxx....", "xxxx....", "xxxxx...", ".xxxxxxx", "..xxxxx."], Math.round(W * 0.74), 34, 3, colors.soft);
    } else {
      ctx.fillStyle = colors.accent; ctx.globalAlpha = 0.85;
      px(["..xxxx..", ".xxxxxx.", "xxxxxxxx", "xxxxxxxx", "xxxxxxxx", "xxxxxxxx", ".xxxxxx.", "..xxxx.."], Math.round(W * 0.74), 34, 3, colors.accent);
      ctx.globalAlpha = 1;
    }
    // clouds
    ctx.fillStyle = colors.dark ? colors.g[1] : colors.bg;
    clouds.forEach(function (c) {
      var x = ((c.x - cloudX) % (W + 80) + W + 80) % (W + 80) - 60, y = c.y;
      ctx.globalAlpha = colors.dark ? 0.55 : 0.95;
      ctx.fillRect(Math.round(x), y + 6, c.w, 6);
      ctx.fillRect(Math.round(x + 6), y, c.w - 18, 6);
    });
    ctx.globalAlpha = 1;
    // far hills, stepped like pixels
    ctx.fillStyle = colors.g[0];
    var n = hills.length, off = farX % 16, start = Math.floor(farX / 16);
    for (var i = 0; i < n; i++) {
      var hgt = hills[(start + i) % n];
      ctx.fillRect(Math.round(i * 16 - off), g - hgt, 16, hgt);
    }
    // ground
    ctx.fillStyle = colors.g[1]; ctx.fillRect(0, g, W, H - g);
    ctx.fillStyle = colors.g[2]; ctx.fillRect(0, g, W, 3);
    specks.forEach(function (sp) { ctx.fillRect(Math.round(sp.x / 2) * 2, Math.round(sp.y), sp.w, 2); });
  }

  function draw(now) {
    var g = ground();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (shake > 0.3) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= 0.85; }

    scenery(now);

    // bones
    bones.forEach(function (b) {
      var bob = Math.sin(now / 200 + b.x / 40) * 2;
      px(BONE, b.x, b.y + bob, 2, colors.accent);
    });

    // obstacles
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    obstacles.forEach(function (o) {
      if (o.type === "bug") px(BUG, o.x, o.y, S);
      else if (o.type === "moth") px(Math.floor(now / 120) % 2 ? MOTH_A : MOTH_B, o.x, o.y, S);
      else if (o.type === "sign") {
        ctx.fillStyle = colors.ink;
        ctx.fillRect(o.x + o.w / 2 - 2, o.y + 20, 4, 14);
        ctx.fillRect(o.x, o.y, o.w, 22);
        ctx.fillStyle = colors.bg; ctx.fillRect(o.x + 2, o.y + 2, o.w - 4, 18);
        ctx.fillStyle = colors.ink; ctx.font = "bold 11px 'JetBrains Mono', ui-monospace, monospace";
        ctx.fillText("404", o.x + o.w / 2, o.y + 11.5);
      } else if (o.type === "conflict") {
        ctx.fillStyle = colors.ink; ctx.fillRect(o.x, o.y, o.w, o.h);
        ctx.fillStyle = colors.bg; ctx.font = "bold 10px 'JetBrains Mono', ui-monospace, monospace";
        ctx.fillText("<<<", o.x + o.w / 2, o.y + 12);
        ctx.fillText("===", o.x + o.w / 2, o.y + 23);
        ctx.fillText(">>>", o.x + o.w / 2, o.y + 34);
      }
    });

    // dog (sits and bobs while waiting)
    if (window.GaitDog) {
      // Walks while waiting, then trots, canters and gallops as the game speeds up.
      var t = now / 1000, dt = dog.lastT ? Math.min(0.05, t - dog.lastT) : 0; dog.lastT = t;
      var gait = mode === "ready" ? "walk" : speed < 7 ? "trot" : speed < 9.6 ? "canter" : "gallop";
      if (!dog.onGround) {
        // Jump: play the gallop's flight through the arc. Hind legs push off, the body stretches
        // out at the top, then the front legs reach down to land. Nose up going up, down coming down.
        var u = Math.max(0, Math.min(1, (dog.vy + 9.8) / 19.6));
        var tilt = Math.max(-0.22, Math.min(0.22, dog.vy * 0.024));
        GaitDog.draw(ctx, "gallop", 0.88 + u * 0.24, dog.x, g + dog.y + 1, DOG_K, tilt);
      } else {
        if (mode !== "over") dog.phase = (dog.phase || 0) + dt / GaitDog.period(gait);
        GaitDog.draw(ctx, gait, dog.phase || 0, dog.x, g + dog.y + 1, DOG_K);
      }
    } else {
      var idleBob = mode === "ready" ? (Math.floor(now / 400) % 2) : 0;
      var top = g - 12 * S + dog.y + 1 + idleBob;
      var sprite = mode === "ready" ? SIT : mode === "over" ? DOWN : !dog.onGround ? JUMP : (Math.floor(dog.frame) % 2 ? RUN_A : RUN_B);
      px(sprite, dog.x, top, S);
    }

    // dust + pops
    parts = parts.filter(function (p) {
      p.x += p.vx; p.y += p.vy; p.vy += 0.15; p.life -= 0.05;
      if (p.life <= 0) return false;
      ctx.globalAlpha = p.life; ctx.fillStyle = colors.soft; ctx.fillRect(Math.round(p.x), Math.round(p.y), 2, 2);
      ctx.globalAlpha = 1; return true;
    });
    ctx.font = "600 12px " + colors.sans;
    pops = pops.filter(function (p) {
      p.t += 0.03; if (p.t > 1) return false;
      ctx.globalAlpha = 1 - p.t; ctx.fillStyle = colors.accent; ctx.fillText(p.text, p.x + 10, p.y - p.t * 16);
      ctx.globalAlpha = 1; return true;
    });

    // HUD: score top right, in the look's own font
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.textBaseline = "top"; ctx.textAlign = "right";
    ctx.font = "600 15px " + colors.sans;
    ctx.fillStyle = mode === "run" && best && score > best ? colors.accent : colors.ink;
    var sc = mode === "ready" ? "" : String(Math.floor(score));
    ctx.fillText(sc, W - 18, 16);
    if (best) {
      var sw = ctx.measureText(sc).width;
      ctx.font = "400 12px " + colors.sans; ctx.fillStyle = colors.soft;
      ctx.fillText("Best " + best, W - (sw ? 30 : 18) - sw, 18);
    }

    // Cards for the start and end screens
    var cx = W / 2, cy = Math.round((g - 12 * S) / 2) + 4;
    if (mode === "ready") {
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillStyle = colors.ink; ctx.font = "600 26px " + colors.display;
      ctx.fillText("Bug Run", cx, cy);
      chip(("ontouchstart" in window ? "Tap" : "Press space") + " to play", cx, cy + 30);
    }
    if (mode === "over") {
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic";
      ctx.fillStyle = newBest ? colors.accent : colors.ink; ctx.font = "600 26px " + colors.display;
      ctx.fillText(newBest ? "New best!" : "Bonk!", cx, cy - 10);
      ctx.fillStyle = colors.soft; ctx.font = "400 13px " + colors.sans;
      ctx.fillText("Score " + Math.floor(score) + (best && !newBest ? "   Best " + best : ""), cx, cy + 12);
      chip("Play again", cx, cy + 40);
    }
  }

  // ---------- loop ----------
  function loop(now) {
    if (!running) return;
    requestAnimationFrame(loop);
    var dt = Math.min(50, now - (last || now)); last = now;
    if (mode !== "run" && now - (loop.idle || 0) < 80) return;   // idle screens redraw at ~12fps
    loop.idle = now;
    if (mode === "run") update(dt / 16.67);
    draw(now);
  }
  function setRunning(on) {
    if (on === running) return;
    running = on; last = 0;
    if (on) requestAnimationFrame(loop);
  }
  function wake() { setRunning(visible && !document.hidden && el && getComputedStyle(el).display !== "none"); }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = el.clientWidth;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    canvas.style.width = W + "px"; canvas.style.height = H + "px";
    if (mode !== "run") reset();
    draw(performance.now());
  }

  function init() {
    var contact = document.querySelector(".contact");
    var pg = document.body.getAttribute("data-page");
    if (!contact || (pg !== "home" && pg !== "404")) return;   // Bug Run: bottom of Home, and the 404 page
    readColors();
    el = document.createElement("div");
    el.className = "fetch";
    el.tabIndex = 0;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "Bug Run game. Press Space or Enter to play and to jump.");
    el.innerHTML = '<canvas aria-hidden="true"></canvas>';
    canvas = el.querySelector("canvas");
    ctx = canvas.getContext("2d");
    var host = document.getElementById("play");
    if (host) host.appendChild(el); else contact.parentNode.insertBefore(el, contact);
    reset();
    resize();

    el.addEventListener("pointerdown", function (e) { e.preventDefault(); el.focus({ preventScroll: true }); press(); });
    el.addEventListener("pointerup", release);
    el.addEventListener("pointerleave", function () { hovered = false; release(); });
    el.addEventListener("pointerenter", function () { hovered = true; });
    window.addEventListener("keydown", function (e) {
      if (!(e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW" || e.key === "Enter")) return;
      var mine = document.activeElement === el || hovered || mode === "run";
      if (!mine || getComputedStyle(el).display === "none" || !visible) return;
      e.preventDefault();
      if (!e.repeat) press();
    });
    window.addEventListener("keyup", function (e) { if (e.code === "Space" || e.code === "ArrowUp" || e.code === "KeyW") release(); });
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", wake);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) loadDog(); wake(); }, { threshold: 0.3 }).observe(el);
    }
    new MutationObserver(function () { readColors(); resize(); wake(); })
      .observe(document.documentElement, { attributes: true, attributeFilter: ["data-look", "data-footer"] });
    wake();
  }

  // Test hook: fast-forward the game without waiting for animation frames.
  window.__bugrun = {
    info: function () { return { mode: mode, score: Math.floor(score), best: best, obstacles: obstacles.map(function (o) { return o.type; }), speed: +speed.toFixed(2) }; },
    step: function (n, autoJump) {
      for (var i = 0; i < n && mode === "run"; i++) {
        if (autoJump) {
          var g = ground();
          var front = dog.x + 16 * S;
          var near = obstacles.filter(function (o) { return o.type !== "moth" && o.x - front > speed * 5 && o.x - front < speed * 9; })[0];
          if (near && dog.onGround) { press(); this._hold = near.h > 30 ? 14 : 5; }
          if (this._hold > 0 && --this._hold === 0) release();
        }
        update(1);
      }
      draw(performance.now());
      return this.info();
    },
    start: function () { start(); return this.info(); }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
