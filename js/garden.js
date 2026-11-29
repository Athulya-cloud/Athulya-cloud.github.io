/* =========================================================
   Growing garden: three stippled ink trees on pixel grass.
   Trees grow the longer someone stays and the more they explore.
   Colour appears only when a tree is mature.

   Preview any stage: add ?grow=200 (or any score) to the URL.
   Reset: ?grow=reset
   ========================================================= */
(function () {
  "use strict";

  var KEY = "portfolio.garden.v1";
  var STAGE_AT = [0, 15, 60, 150];            // tree progress needed for seed, sapling, young, mature
  var STAGE_NAMES = ["seed", "sapling", "young", "mature"];
  var OFFSET = 15;                            // each tree starts 15 points after the previous one
  var UNIT_W = 100, UNIT_H = 240, GROUND = 232;

  // Draw order = depth: first is furthest back.
  var TREES = [
    { id: "eucalyptus", name: "Eucalyptus", seed: 11, x: 0.28, lift: 6, tint: "#7f9e93" },
    { id: "cherry", name: "Cherry blossom", seed: 23, x: 0.74, lift: 3, tint: "#f5a3c0" },
    { id: "avocado", name: "Avocado", seed: 37, x: 0.51, lift: -2, tint: "#3f6b2e" }
  ];

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- state ----------
  var state = { score: 0, visitedPages: [], clicksToday: 0, clickDate: "" };
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && typeof s.score === "number") state = Object.assign(state, s);
    } catch (e) {}
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function today() { var d = new Date(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); }

  function stageOf(i) {
    var p = state.score - i * OFFSET;
    if (p < 0) return -1;
    for (var s = STAGE_AT.length - 1; s >= 0; s--) if (p >= STAGE_AT[s]) return s;
    return 0;
  }

  // ---------- randomness + noise ----------
  function rngFrom(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function noiseFrom(seed) {
    function h(ix, iy) {
      var n = (ix * 374761393 + iy * 668265263 + seed * 2147483647) | 0;
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    }
    function sm(t) { return t * t * (3 - 2 * t); }
    return function (x, y) {
      var ix = Math.floor(x), iy = Math.floor(y), fx = sm(x - ix), fy = sm(y - iy);
      var a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
      return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

  // ---------- drawing primitives (density fields) ----------
  // Each returns { box:[x0,y0,x1,y1], d(x,y) -> 0..1 ink density, inside(x,y) }
  function capsule(x1, y1, x2, y2, r1, r2, o) {
    o = o || {};
    var dx = x2 - x1, dy = y2 - y1, len2 = dx * dx + dy * dy || 1, len = Math.sqrt(len2);
    var nx = -dy / len, ny = dx / len, base = o.base == null ? 0.22 : o.base;
    var rm = Math.max(r1, r2);
    function geo(x, y) {
      var t = clamp(((x - x1) * dx + (y - y1) * dy) / len2, 0, 1);
      var cx = x1 + dx * t, cy = y1 + dy * t, r = r1 + (r2 - r1) * t;
      var ox = x - cx, oy = y - cy, dist = Math.sqrt(ox * ox + oy * oy);
      return dist > r ? null : (ox * nx + oy * ny) / r;
    }
    return {
      box: [Math.min(x1, x2) - rm, Math.min(y1, y2) - rm, Math.max(x1, x2) + rm, Math.max(y1, y2) + rm],
      inside: function (x, y) { return geo(x, y) !== null; },
      d: function (x, y) {
        var s = geo(x, y);
        if (s === null) return 0;
        // Light from the upper left: right side darker, edges darkest.
        return base + 0.55 * Math.pow(Math.max(0, s), 1.6) + 0.4 * Math.pow(Math.abs(s), 6);
      }
    };
  }

  function blob(cx, cy, rx, ry, o, R, N) {
    o = o || {};
    var p1 = R() * 6.28, p2 = R() * 6.28, p3 = R() * 6.28, base = o.base == null ? 0.18 : o.base;
    function q(x, y) {
      var dx = (x - cx) / rx, dy = (y - cy) / ry, a = Math.atan2(dy, dx);
      var rr = 1 + 0.12 * Math.sin(3 * a + p1) + 0.08 * Math.sin(5 * a + p2) + 0.05 * Math.sin(9 * a + p3);
      return { q: Math.sqrt(dx * dx + dy * dy) / rr, dx: dx, dy: dy };
    }
    return {
      box: [cx - rx * 1.3, cy - ry * 1.3, cx + rx * 1.3, cy + ry * 1.3],
      inside: function (x, y) { return q(x, y).q <= 1; },
      d: function (x, y) {
        var g = q(x, y);
        if (g.q > 1) return 0;
        if (o.gaps && N(x * 0.22 + 40, y * 0.22) < o.gaps) return 0;           // airy crowns
        var under = Math.max(0, g.dy), hl = Math.max(0, -g.dx * 0.6 - g.dy * 0.8);
        var v = base + 0.45 * Math.pow(g.q, 4) + 0.3 * under - 0.25 * hl;
        return clamp(v * (0.55 + 0.9 * N(x * 0.18, y * 0.18)), 0, 1);
      }
    };
  }

  function leaf(x0, y0, len, w, ang, o) {
    o = o || {};
    var c = Math.cos(ang), s = Math.sin(ang), curve = o.curve || 0;
    function loc(x, y) {
      var px = x - x0, py = y - y0, u = px * c + py * s, v = -px * s + py * c;
      if (u < 0 || u > len) return null;
      var k = u / len;
      v -= curve * k * k * len * 0.35;
      var hw = w * (o.round ? Math.sqrt(Math.sin(Math.PI * k)) : Math.pow(Math.sin(Math.PI * k), 0.85));
      if (o.serrate) hw *= 1 - 0.2 * Math.abs(Math.sin(u * 2.4));
      return Math.abs(v) > hw ? null : { e: Math.abs(v) / (hw || 1), v: v };
    }
    var ext = len + w;
    return {
      box: [x0 - ext, y0 - ext, x0 + ext, y0 + ext],
      inside: function (x, y) { return loc(x, y) !== null; },
      d: function (x, y) {
        var g = loc(x, y);
        if (!g) return 0;
        return clamp((o.base == null ? 0.3 : o.base) + 0.7 * Math.pow(g.e, 3) + (Math.abs(g.v) < 0.35 ? 0.45 : 0), 0, 1);
      }
    };
  }

  function flower(cx, cy, r, R) {
    var a0 = R() * 6.28, petals = [];
    for (var k = 0; k < 5; k++) {
      var a = a0 + k * 1.2566;
      petals.push([cx + Math.cos(a) * r * 0.9, cy + Math.sin(a) * r * 0.9]);
    }
    var pr = r * 0.62;
    function hit(x, y) {
      var dc = Math.hypot(x - cx, y - cy);
      if (dc < r * 0.3) return 1;
      var best = 2;
      for (var i = 0; i < 5; i++) best = Math.min(best, Math.hypot(x - petals[i][0], y - petals[i][1]) / pr);
      return best <= 1 ? 0.15 + 0.8 * Math.pow(best, 3) : 0;
    }
    return {
      box: [cx - r * 1.6, cy - r * 1.6, cx + r * 1.6, cy + r * 1.6],
      inside: function (x, y) { return hit(x, y) > 0; },
      d: hit
    };
  }

  function pear(cx, cy, s) {
    var b = { x: cx, y: cy, r: 2.7 * s }, t = { x: cx, y: cy - 3.1 * s, r: 1.7 * s };
    function hit(x, y) {
      var db = Math.hypot(x - b.x, y - b.y) / b.r, dt = Math.hypot(x - t.x, y - t.y) / t.r;
      var q = Math.min(db, dt);
      if (q > 1) return 0;
      var side = Math.max(0, (x - cx) / b.r);
      return clamp(0.3 + 0.75 * Math.pow(q, 4) + 0.35 * side, 0, 1);
    }
    return {
      box: [cx - b.r, t.y - t.r, cx + b.r, cy + b.r],
      inside: function (x, y) { return hit(x, y) > 0; },
      d: hit
    };
  }

  // ---------- species, stage by stage (unit space 100 x 240, ground at y 232) ----------
  function soil(R, N) { return blob(50, GROUND + 1, 15, 2.2, { base: 0.12 }, R, N); }

  // Random point inside one of the given blobs, biased to the outer and lower edges.
  function pointIn(blobs, R, edgeBias) {
    for (var tries = 0; tries < 60; tries++) {
      var b = blobs[Math.floor(R() * blobs.length)];
      var a = R() * 6.283, rr = Math.pow(R(), 1 - (edgeBias || 0) * 0.8);
      var x = b.cx + Math.cos(a) * b.rx * rr * 0.92, y = b.cy + Math.sin(a) * b.ry * rr * 0.92;
      return { x: x, y: y, b: b };
    }
  }

  function eucalyptus(stage, R, N) {
    var P = [], T = [], top;
    if (stage === 0) {
      P.push(soil(R, N));
      P.push(blob(45, 227.5, 3.4, 3, { base: 0.4 }, R, N));                   // gumnut capsule
      for (var v = 0; v < 4; v++) P.push(capsule(42.6 + v * 1.6, 224.6, 43.2 + v * 1.6, 225.8, 0.45, 0.45, { base: 0.95 }));
      P.push(blob(55, 230, 1.8, 1.1, { base: 0.65 }, R, N));                   // seed
      top = 222;
    } else if (stage === 1) {
      P.push(capsule(50, GROUND, 50.6, 197, 1, 0.5, { base: 0.5 }));
      [224, 214, 205].forEach(function (y, i) {                                 // paired juvenile leaves
        var sz = 6.2 - i * 0.6;
        P.push(leaf(50.2, y, sz, 2.7, -0.45, { round: true }));
        P.push(leaf(50.2, y, sz, 2.7, Math.PI + 0.45, { round: true }));
      });
      P.push(leaf(50.6, 198, 4, 1.8, -1.57, { round: true }));
      top = 192;
    } else if (stage === 2) {
      P.push(capsule(50, GROUND, 49.6, 138, 3, 1.4, { base: 0.12 }));
      P.push(capsule(49.7, 168, 39, 142, 1.1, 0.5));
      P.push(capsule(49.7, 154, 61, 130, 1, 0.5));
      var bl = [{ cx: 38, cy: 140, rx: 9, ry: 6 }, { cx: 61, cy: 128, rx: 10, ry: 6 }, { cx: 49, cy: 134, rx: 6, ry: 8 }];
      bl.forEach(function (b) { var p = blob(b.cx, b.cy, b.rx, b.ry, { base: 0.12, gaps: 0.3 }, R, N); P.push(p); });
      for (var i = 0; i < 9; i++) {
        var q = pointIn(bl, R, 0.6);
        P.push(leaf(q.x, q.y, 7 + R() * 3, 1.3, 1.57 + (R() - 0.5) * 0.6, { curve: (R() - 0.5) * 1.2 }));
      }
      top = 118;
    } else {
      P.push(capsule(50, GROUND, 49, 92, 4.6, 2, { base: 0.06 }));             // tall pale trunk
      for (var s = 0; s < 7; s++) {                                             // peeling bark strips
        var by = 120 + R() * 105, bx = 48 + (R() - 0.5) * 5;
        P.push(capsule(bx, by, bx + 0.4, by - 8 - R() * 8, 0.45, 0.3, { base: 0.95 }));
      }
      P.push(capsule(53.4, 168, 56.5, 181, 0.7, 0.35, { base: 0.9 }));
      P.push(capsule(46.2, 196, 43.8, 207, 0.6, 0.3, { base: 0.9 }));
      [[49.3, 140, 33, 104, 1.8, 0.7], [49.2, 122, 67, 90, 1.6, 0.6], [49, 104, 39, 72, 1.3, 0.5], [49, 96, 56, 62, 1.2, 0.5], [33, 104, 24, 92, 0.8, 0.4]]
        .forEach(function (b) { P.push(capsule(b[0], b[1], b[2], b[3], b[4], b[5])); });
      var cb = [
        { cx: 30, cy: 94, rx: 13, ry: 8 }, { cx: 67, cy: 84, rx: 14, ry: 9 }, { cx: 41, cy: 67, rx: 12, ry: 8 },
        { cx: 58, cy: 56, rx: 13, ry: 9 }, { cx: 48, cy: 46, rx: 9, ry: 6 }, { cx: 22, cy: 88, rx: 7, ry: 5 }
      ];
      cb.forEach(function (b) {
        var p = blob(b.cx, b.cy, b.rx, b.ry, { base: 0.1, gaps: 0.42 }, R, N);
        P.push(p); T.push(p);
      });
      for (var k = 0; k < 24; k++) {                                            // long sickle leaves, hanging
        var pt = pointIn(cb, R, 0.7);
        var lf = leaf(pt.x, pt.y, 9 + R() * 4, 1.35, 1.57 + (R() - 0.5) * 0.55, { curve: (R() - 0.5) * 1.4 });
        P.push(lf); T.push(lf);
      }
      top = 38;
    }
    return { prims: P, tints: T, top: top };
  }

  function cherry(stage, R, N) {
    var P = [], T = [], top;
    if (stage === 0) {
      P.push(soil(R, N));
      P.push(blob(50, 228, 3.3, 3.9, { base: 0.38 }, R, N));                   // cherry stone
      P.push(capsule(50.2, 224.4, 50.2, 231.6, 0.4, 0.4, { base: 0.95 }));     // ridge
      top = 223;
    } else if (stage === 1) {
      P.push(capsule(50, GROUND, 50.4, 199, 1, 0.5, { base: 0.5 }));
      [[222, 1], [214, -1], [207, 1], [201, -1]].forEach(function (l, i) {     // alternate serrated ovals
        var a = l[1] > 0 ? -0.35 : Math.PI + 0.35;
        P.push(leaf(50.2, l[0], 7.5 - i * 0.6, 2.5, a, { serrate: true, curve: 0.15 * l[1] }));
      });
      top = 196;
    } else if (stage === 2) {
      P.push(capsule(50, GROUND, 50, 196, 3, 2.2, { base: 0.3 }));
      for (var d = 0; d < 4; d++) { var y = 204 + d * 7; P.push(capsule(48.4, y, 51.6, y, 0.38, 0.38, { base: 0.95 })); }
      [[50, 198, 37, 168, 1.6, 0.6], [50, 198, 63, 166, 1.6, 0.6], [50, 197, 50, 160, 1.3, 0.5]]
        .forEach(function (b) { P.push(capsule(b[0], b[1], b[2], b[3], b[4], b[5])); });
      var yb = [{ cx: 35, cy: 165, rx: 9, ry: 6 }, { cx: 65, cy: 163, rx: 9, ry: 6 }, { cx: 50, cy: 157, rx: 9, ry: 7 }];
      yb.forEach(function (b) { P.push(blob(b.cx, b.cy, b.rx, b.ry, { base: 0.16 }, R, N)); });
      for (var i = 0; i < 8; i++) {
        var q = pointIn(yb, R, 0.8);
        P.push(leaf(q.x, q.y, 4.5, 1.6, R() * 6.28, { serrate: true }));
      }
      top = 148;
    } else {
      P.push(capsule(50, GROUND, 50, 177, 5.2, 3.6, { base: 0.3 }));
      for (var m = 0; m < 7; m++) {                                             // horizontal bark marks
        var yy = 186 + m * 6.5 + (R() - 0.5) * 2;
        P.push(capsule(47 + R(), yy, 52.5 + R(), yy, 0.4, 0.4, { base: 0.95 }));
      }
      [[50, 180, 26, 134, 3, 1], [50, 180, 74, 132, 3, 1], [50, 182, 42, 120, 2.2, 0.8],
       [50, 182, 58, 118, 2.2, 0.8], [30, 140, 15, 128, 1.2, 0.5], [70, 138, 85, 126, 1.2, 0.5]]
        .forEach(function (b) { P.push(capsule(b[0], b[1], b[2], b[3], b[4], b[5])); });
      var cb = [
        { cx: 28, cy: 124, rx: 17, ry: 12 }, { cx: 72, cy: 122, rx: 17, ry: 12 }, { cx: 50, cy: 106, rx: 23, ry: 14 },
        { cx: 37, cy: 115, rx: 14, ry: 10 }, { cx: 63, cy: 113, rx: 14, ry: 10 }
      ];
      cb.forEach(function (b) { var p = blob(b.cx, b.cy, b.rx, b.ry, { base: 0.13 }, R, N); P.push(p); T.push(p); });
      for (var f = 0; f < 46; f++) {                                            // five-petal blossoms
        var pt = pointIn(cb, R, 0.55);
        var fl = flower(pt.x, pt.y, 1.7 + R() * 0.7, R);
        P.push(fl); T.push(fl);
      }
      top = 90;
    }
    return { prims: P, tints: T, top: top };
  }

  function avocado(stage, R, N) {
    var P = [], T = [], top;
    if (stage === 0) {
      P.push(soil(R, N));
      P.push(blob(50, 222, 6, 7.5, { base: 0.3 }, R, N));                      // big seed
      P.push(capsule(50, 223, 50, 229.6, 0.45, 0.45, { base: 0.95 }));         // split at the base
      [[49, 229, 45, 238], [51, 229, 54, 238], [50, 229.5, 50.5, 239]]         // roots
        .forEach(function (r) { P.push(capsule(r[0], r[1], r[2], r[3], 0.45, 0.25, { base: 0.85 })); });
      P.push(capsule(50, 214.6, 50.6, 199, 0.6, 0.4, { base: 0.85 }));          // shoot
      P.push(leaf(50.6, 200, 4.5, 1.6, -0.8));
      top = 196;
    } else if (stage === 1) {
      P.push(capsule(50, GROUND, 50.3, 187, 1.2, 0.7, { base: 0.5 }));
      P.push(leaf(50.3, 189, 13, 3.4, -1.05, { curve: -0.25 }));
      P.push(leaf(50.3, 189, 13, 3.4, Math.PI + 1.05, { curve: 0.25 }));
      P.push(leaf(50.3, 193, 12, 3, -0.2, { curve: 0.6 }));
      P.push(leaf(50.3, 193, 12, 3, Math.PI + 0.2, { curve: -0.6 }));
      top = 175;
    } else if (stage === 2) {
      P.push(capsule(50, GROUND, 50, 184, 3, 2.3, { base: 0.3 }));
      var yb = { cx: 50, cy: 152, rx: 17, ry: 30 };
      P.push(blob(yb.cx, yb.cy, yb.rx, yb.ry, { base: 0.26 }, R, N));
      for (var i = 0; i < 14; i++) {
        var a = R() * 6.28, lx = yb.cx + Math.cos(a) * yb.rx * 0.8, ly = yb.cy + Math.sin(a) * yb.ry * 0.85;
        P.push(leaf(lx, ly, 9 + R() * 2, 2.8, a + (R() - 0.5) * 0.6, { curve: 0.3 }));
      }
      top = 118;
    } else {
      P.push(capsule(50, GROUND, 50, 170, 4.4, 3.2, { base: 0.3 }));
      var cb = [
        { cx: 50, cy: 120, rx: 29, ry: 36 }, { cx: 30, cy: 142, rx: 15, ry: 14 },
        { cx: 70, cy: 142, rx: 15, ry: 14 }, { cx: 50, cy: 88, rx: 21, ry: 16 }
      ];
      cb.forEach(function (b) { var p = blob(b.cx, b.cy, b.rx, b.ry, { base: 0.3 }, R, N); P.push(p); T.push(p); });
      for (var k = 0; k < 28; k++) {                                            // big leaves around the crown
        var b = cb[k % 2 ? 0 : Math.floor(R() * cb.length)], ang = R() * 6.28;
        var lx2 = b.cx + Math.cos(ang) * b.rx * 0.88, ly2 = b.cy + Math.sin(ang) * b.ry * 0.88;
        var lf = leaf(lx2, ly2, 8 + R() * 3, 3, ang + (R() - 0.5) * 0.7, { curve: 0.3, base: 0.38 });
        P.push(lf); T.push(lf);
      }
      [[34, 168, 1.05], [56, 174, 1.15], [67, 164, 0.95], [44, 162, 1]].forEach(function (f) {  // pear-shaped fruit hanging below the crown
        P.push(capsule(f[0] + 0.5, f[1] - 14, f[0], f[1] - 4.4 * f[2], 0.35, 0.3, { base: 0.95 }));
        var fr = pear(f[0], f[1], f[2]);
        P.push(fr); T.push(fr);
      });
      top = 70;
    }
    return { prims: P, tints: T, top: top };
  }

  var BUILD = { eucalyptus: eucalyptus, cherry: cherry, avocado: avocado };

  // ---------- render one tree sprite ----------
  var spriteCache = {};
  function sprite(tree, stage, scale, colors) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var key = [tree.id, stage, scale.toFixed(3), dpr, colors.ink].join("|");
    if (spriteCache[key]) return spriteCache[key];

    var R = rngFrom(tree.seed * 977 + stage * 101);
    var N = noiseFrom(tree.seed + stage);
    var geo = BUILD[tree.id](stage, R, N);

    var c = document.createElement("canvas");
    c.width = Math.ceil(UNIT_W * scale * dpr);
    c.height = Math.ceil(UNIT_H * scale * dpr);
    var ctx = c.getContext("2d");
    ctx.scale(scale * dpr, scale * dpr);

    var step = 1.45;
    var Rd = rngFrom(tree.seed * 31 + stage);

    // 1. Watercolour wash, mature trees only, under the ink.
    if (stage === 3 && geo.tints.length) {
      ctx.fillStyle = tree.tint;
      var wn = noiseFrom(tree.seed * 7);
      for (var wy = 0; wy < UNIT_H; wy += 1.1) {
        for (var wx = 0; wx < UNIT_W; wx += 1.1) {
          var inside = false;
          for (var t = 0; t < geo.tints.length && !inside; t++) {
            var tb = geo.tints[t].box;
            if (wx >= tb[0] && wx <= tb[2] && wy >= tb[1] && wy <= tb[3] && geo.tints[t].inside(wx, wy)) inside = true;
          }
          if (!inside) continue;
          ctx.globalAlpha = colors.wash * (0.45 + 0.75 * wn(wx * 0.09, wy * 0.09));
          ctx.fillRect(wx, wy, 1.2, 1.2);
        }
      }
    }

    // 2. Ink stipple.
    ctx.globalAlpha = colors.inkAlpha;
    ctx.fillStyle = colors.ink;
    ctx.beginPath();
    for (var gy = 0; gy < UNIT_H; gy += step) {
      for (var gx = 0; gx < UNIT_W; gx += step) {
        var x = gx + (Rd() - 0.5) * step * 0.9, y = gy + (Rd() - 0.5) * step * 0.9, d = 0;
        for (var i = 0; i < geo.prims.length; i++) {
          var p = geo.prims[i], b = p.box;
          if (x < b[0] || x > b[2] || y < b[1] || y > b[3]) continue;
          var v = p.d(x, y);
          if (v > d) d = v;
        }
        if (d > 0) d = Math.min(1, 0.22 + 1.25 * d);                            // ink gain: shapes read solid, highlights stay airy
        if (d > 0 && Rd() < d) {
          var r = 0.5 + Rd() * 0.35;
          ctx.moveTo(x + r, y);
          ctx.arc(x, y, r, 0, 6.2832);
        }
      }
    }
    ctx.fill();

    var out = { canvas: c, top: geo.top };
    spriteCache[key] = out;
    return out;
  }

  // ---------- garden element ----------
  var el, treeCanvas, grassCanvas, hits, tip, mode = "", W = 0, H = 0, scale = 1;
  var blades = [], pointer = { x: -9999, y: -9999 }, colors;
  var stages = [], growing = {}, running = false, lastFrame = 0, lastGrass = 0, visible = true;

  function readColors() {
    var cs = getComputedStyle(document.documentElement);
    function v(name, fb) { return (cs.getPropertyValue(name) || "").trim() || fb; }
    var dark = v("--scheme", "") === "dark";
    return {
      ink: v("--text", "#1a1a1a"),
      inkAlpha: dark ? 0.78 : 0.82,
      wash: dark ? 0.34 : 0.42,
      grass: [v("--grass-1", "#c6cfb8"), v("--grass-2", "#b0bca4"), v("--grass-3", "#98a78c")]
    };
  }

  function build() {
    el = document.createElement("div");
    el.className = "garden";
    el.innerHTML =
      '<canvas class="garden-trees" aria-hidden="true"></canvas>' +
      '<canvas class="garden-grass" aria-hidden="true"></canvas>' +
      '<div class="garden-hits"></div>' +
      '<div class="garden-tip" role="tooltip" hidden></div>';
    treeCanvas = el.querySelector(".garden-trees");
    grassCanvas = el.querySelector(".garden-grass");
    hits = el.querySelector(".garden-hits");
    tip = el.querySelector(".garden-tip");
    hits.innerHTML = TREES.map(function (t, i) {
      return '<button type="button" class="garden-hit" data-i="' + i + '" aria-label="' + t.name + '" hidden></button>';
    }).join("");
    hits.addEventListener("pointerover", onHover);
    hits.addEventListener("focusin", onHover);
    hits.addEventListener("pointerout", hideTip);
    hits.addEventListener("focusout", hideTip);
  }

  function onHover(e) {
    var b = e.target.closest(".garden-hit");
    if (!b) return;
    var t = TREES[+b.getAttribute("data-i")];
    tip.textContent = t.name;
    tip.hidden = false;
    var r = b.getBoundingClientRect(), g = el.getBoundingClientRect();
    tip.style.left = (r.left - g.left + r.width / 2) + "px";
    tip.style.top = (r.top - g.top - 6) + "px";
    requestAnimationFrame(function () { tip.classList.add("is-on"); });
  }
  function hideTip() { tip.classList.remove("is-on"); tip.hidden = true; }

  function placeGarden() {
    var wrap = document.querySelector(".wrap");
    var contact = document.querySelector(".contact");
    if (!wrap || !contact) return;
    var r = wrap.getBoundingClientRect();
    var free = window.innerWidth - r.right - 12;
    var side = false;   // The garden now lives in the footer band on every screen size.
    var newMode = side ? "side" : "band";
    if (newMode !== mode) {
      mode = newMode;
      el.classList.toggle("is-side", side);
      el.classList.toggle("is-band", !side);
      if (side) document.body.appendChild(el);
      else contact.parentNode.insertBefore(el, contact);
    }
    if (side) {
      var w = Math.min(300, free);
      el.style.width = w + "px";
      el.style.right = Math.max(8, (free - w) / 2) + "px";
    } else {
      el.style.width = "";
      el.style.right = "";
    }
    resize();
  }

  function resize() {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    W = el.clientWidth; H = el.clientHeight;
    scale = Math.min(1, (H - 14) / UNIT_H);
    treeCanvas.width = Math.round(W * dpr); treeCanvas.height = Math.round(H * dpr);
    var gh = 44;
    grassCanvas.width = Math.ceil(W / 4) * 4; grassCanvas.height = gh;
    grassCanvas.style.width = grassCanvas.width + "px";
    grassCanvas.style.height = gh + "px";
    makeBlades();
    layoutHits();
    drawAll(performance.now(), true);
  }

  function makeBlades() {
    var R = rngFrom(4242);
    blades = [];
    [[7, 2, 4, 0], [9, 3, 6, 1], [12, 4, 7, 2]].forEach(function (band) {
      for (var x = -4; x < W + 8; x += band[0]) {
        blades.push({
          x: x + Math.floor(R() * band[0] * 0.6),
          h: band[1] + Math.floor(R() * (band[2] - band[1] + 1)),
          band: band[3],
          ph: R() * 6.28,
          sp: 0.8 + R() * 0.6
        });
      }
    });
  }

  function treeBase(i) {
    var t = TREES[i];
    return { x: W * t.x, y: H - 12 - t.lift * scale };
  }

  function layoutHits() {
    hits.querySelectorAll(".garden-hit").forEach(function (b, i) {
      var st = stages[i];
      if (st < 0) { b.hidden = true; return; }
      var spr = sprite(TREES[i], st, scale, colors);
      var base = treeBase(i);
      var topY = base.y - (GROUND - spr.top) * scale;
      var w = Math.max(28, (st === 3 ? 64 : st === 2 ? 40 : 26) * scale);
      b.hidden = false;
      b.style.left = (base.x - w / 2) + "px";
      b.style.top = (topY - 4) + "px";
      b.style.width = w + "px";
      b.style.height = (base.y - topY + 6) + "px";
    });
  }

  function drawTrees(now) {
    var dpr = Math.min(2, window.devicePixelRatio || 1);
    var ctx = treeCanvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (var i = 0; i < TREES.length; i++) {
      var st = stages[i];
      if (st < 0) continue;
      var spr = sprite(TREES[i], st, scale, colors);
      var base = treeBase(i);
      var sway = reduceMotion ? 0 : 0.011 * Math.sin(now / 1700 + i * 2.1) + 0.004 * Math.sin(now / 610 + i);
      var grow = 1;
      if (growing[i]) {
        grow = clamp((now - growing[i]) / 1200, 0, 1);
        grow = 1 - Math.pow(1 - grow, 3);
        if (grow >= 1) delete growing[i];
      }
      var dw = UNIT_W * scale, dh = UNIT_H * scale;
      ctx.save();
      ctx.translate(base.x, base.y);
      ctx.rotate(sway);
      if (grow < 1) {                                                           // grows in from the base
        ctx.beginPath();
        ctx.rect(-dw, -dh * grow - 2, dw * 2, dh * grow + 20);
        ctx.clip();
      }
      ctx.drawImage(spr.canvas, -dw / 2, -GROUND * scale, dw, dh);
      ctx.restore();
    }
  }

  function drawGrass(now) {
    var ctx = grassCanvas.getContext("2d");
    var gw = grassCanvas.width, gh = grassCanvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, gw, gh);
    var g = el.getBoundingClientRect();
    var px = pointer.x - g.left, py = pointer.y - (g.bottom - gh);
    var near = py > -110 && py < gh + 60;
    var t = reduceMotion ? 0 : now / 1000;
    for (var band = 0; band < 3; band++) {
      ctx.fillStyle = colors.grass[band];
      ctx.fillRect(0, gh - 4 * (3 - band) + 1, gw, 3);                          // ground rows
      for (var i = 0; i < blades.length; i++) {
        var b = blades[i];
        if (b.band !== band) continue;
        var lean = reduceMotion ? 0 : Math.sin(t * b.sp + b.ph) * 3.2;
        if (!reduceMotion && near) {
          var dx = b.x - px;
          if (Math.abs(dx) < 110) lean += (dx > 0 ? 1 : -1) * (1 - Math.abs(dx) / 110) * 7;
        }
        var baseY = gh - 4 * (3 - band) - 3;
        for (var k = 0; k < b.h; k++) {
          var f = Math.pow((k + 1) / b.h, 1.6);
          var x = Math.round((b.x + lean * f) / 4) * 4;
          ctx.fillRect(x, baseY - k * 4, 3, 3);
        }
      }
    }
  }

  function drawAll(now, force) {
    if (!W) return;
    drawTrees(now);
    if (force || now - lastGrass > 90) { drawGrass(now); lastGrass = now; }
  }

  function loop(now) {
    if (!running) return;
    if (now - lastFrame > 33) { drawAll(now); lastFrame = now; }
    requestAnimationFrame(loop);
  }
  function setRunning(on) {
    var want = on && !reduceMotion;
    if (want === running) return;
    running = want;
    if (running) requestAnimationFrame(loop);
  }

  // ---------- growth ----------
  function refreshStages(animate) {
    var changed = false;
    for (var i = 0; i < TREES.length; i++) {
      var s = stageOf(i);
      if (stages[i] !== s) {
        if (animate && s >= 0 && !reduceMotion) growing[i] = performance.now();
        stages[i] = s;
        changed = true;
      }
    }
    if (changed && W) { layoutHits(); drawAll(performance.now(), true); }
    if (el) el.setAttribute("data-stages", stages.map(function (s) { return s < 0 ? "-" : STAGE_NAMES[s]; }).join(","));
  }

  function addPoints(n) {
    state.score += n;
    refreshStages(true);
    save();
  }

  function startScoring() {
    var page = location.pathname.split("/").pop() || "index.html";
    if (state.visitedPages.indexOf(page) < 0) { state.visitedPages.push(page); state.score += 8; }
    else state.score += 2;

    var secs = 0;
    setInterval(function () {
      if (document.hidden) return;
      secs++;
      if (secs % 5 === 0) addPoints(1);
    }, 1000);

    var lastClick = 0;
    document.addEventListener("click", function () {
      var now = Date.now(), d = today();
      if (state.clickDate !== d) { state.clickDate = d; state.clicksToday = 0; }
      if (now - lastClick < 500 || state.clicksToday >= 30) return;
      lastClick = now;
      state.clicksToday++;
      addPoints(1);
    }, true);
  }

  function devOverride() {
    var m = /[?&]grow=([^&]+)/.exec(location.search);
    if (!m) return;
    if (m[1] === "reset") state = { score: 0, visitedPages: [], clicksToday: 0, clickDate: "" };
    else if (!isNaN(+m[1])) state.score = +m[1];
    save();
  }

  // ---------- init ----------
  function init() {
    if (!document.querySelector(".contact")) return;
    load();
    devOverride();
    startScoring();
    save();
    colors = readColors();
    build();
    refreshStages(false);
    placeGarden();

    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(placeGarden, 120); });
    window.addEventListener("pointermove", function (e) { pointer.x = e.clientX; pointer.y = e.clientY; }, { passive: true });
    document.addEventListener("visibilitychange", function () { setRunning(!document.hidden && visible); });

    // Re-ink and re-place when the look changes (compare mode).
    new MutationObserver(function () {
      colors = readColors();
      spriteCache = {};
      mode = "";
      placeGarden();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-look"] });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[0].isIntersecting;
        setRunning(!document.hidden && visible);
      }).observe(el);
    }
    setRunning(!document.hidden);
  }

  // Used by garden-stages.html to preview every tree at every stage.
  window.__garden = { TREES: TREES, STAGE_NAMES: STAGE_NAMES, sprite: sprite, readColors: readColors };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
