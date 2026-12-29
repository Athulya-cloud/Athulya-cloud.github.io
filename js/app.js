(function () {
  "use strict";

  var SITE = window.SITE || {};
  var BOOKS = window.BOOKS || [];
  var PROJECTS = window.PROJECTS || [];
  var CATALOGUE = window.CATALOGUE || [];
  var TILES = window.TILES || [];
  var page = document.body.getAttribute("data-page");

  // ---------- helpers ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function ph(field) { return '<span class="ph">{{' + esc(field) + "}}</span>"; }
  function val(v, field) { return v ? esc(v) : ph(field); }
  function $(id) { return document.getElementById(id); }

  var ARROW_UR = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M3.5 8.5l5-5M4.5 3.5h4v4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ARROW_R = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M3 7h8M7.5 3.5L11 7l-3.5 3.5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  var ICONS = {
    email: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M4 7l8 6 8-6"/></svg>',
    github: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.89 1.53 2.34 1.09 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.56-1.11-4.56-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.5 9.5 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="3"/><path d="M8 10.5V16M8 7.8v.01M11.5 16v-5.5M11.5 13c0-1.6 1-2.6 2.3-2.6s2.2.9 2.2 2.6V16"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3zm-1.08 16.17h1.7L7.4 4.73H5.58l11.09 14.44z"/></svg>',
    youtube: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10.5 9.5v5l4-2.5z" fill="currentColor"/></svg>'
  };
  var LABELS = { email: "Email", github: "GitHub", linkedin: "LinkedIn", x: "X", youtube: "YouTube" };

  // ---------- header (every page) ----------
  function renderHeader() {
    var el = $("site-header");
    if (!el) return;
    var nav = [
      ["home", "Home", "index.html"],
      ["work", "Work", "work.html"],
      ["concepts", "Concepts", "concepts.html"],
      ["books", "Books", "books.html"]
    ];
    el.innerHTML =
      '<div class="site-name">' + val(SITE.name, "name") + "</div>" +
      '<div class="site-role">' + val(SITE.role, "role") + "</div>" +
      socialsHTML() +
      (SITE.place ? '<div class="site-local" id="site-local" aria-label="Local time"></div>' : "") +
      '<nav aria-label="Main"><ul class="nav">' +
      nav.map(function (n) {
        var cur = n[0] === page ? ' aria-current="page"' : "";
        return '<li><a href="' + n[2] + '"' + cur + ">" + n[1] + "</a></li>";
      }).join("") +
      "</ul></nav>";
  }

  // ---------- socials (header, every page) ----------
  function socialsHTML() {
    var links = SITE.links || {};
    var items = ["email", "github", "linkedin", "x"].filter(function (k) { return links[k]; }).map(function (k) {
      if (k === "email") {
        return '<li class="mail-wrap"><button type="button" class="mail-btn" aria-label="Email" aria-expanded="false" aria-controls="mail-pop">' + ICONS.email + "</button>" +
          '<div class="mail-pop" id="mail-pop" role="dialog" aria-label="Email" hidden>' +
            '<span class="mail-addr">' + esc(links.email) + "</span>" +
            '<button type="button" class="mail-copy">Copy email</button>' +
          "</div></li>";
      }
      return '<li><a href="' + esc(links[k]) + '" target="_blank" rel="noopener" aria-label="' + LABELS[k] + '">' + ICONS[k] + "</a></li>";
    }).join("");
    return items ? '<ul class="head-socials">' + items + "</ul>" : "";
  }
  function wireMail() {
    var btn = document.querySelector(".mail-btn"), pop = $("mail-pop");
    if (!btn || !pop) return;
    var copyBtn = pop.querySelector(".mail-copy"), addr = (SITE.links || {}).email;
    function setOpen(open) { pop.hidden = !open; btn.setAttribute("aria-expanded", String(open)); if (!open) copyBtn.textContent = "Copy email"; }
    btn.addEventListener("click", function (e) { e.stopPropagation(); setOpen(pop.hidden); });
    pop.addEventListener("click", function (e) { e.stopPropagation(); });
    document.addEventListener("click", function () { setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !pop.hidden) { setOpen(false); btn.focus(); } });
    copyBtn.addEventListener("click", function () {
      var done = function () { copyBtn.textContent = "Copied ✓"; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(addr).then(done, function () { fallback(); });
      else fallback();
      function fallback() {
        var r = document.createRange(); r.selectNodeContents(pop.querySelector(".mail-addr"));
        var s = window.getSelection(); s.removeAllRanges(); s.addRange(r);
        try { document.execCommand("copy"); done(); } catch (err) {}
      }
    });
  }

  // Footer: no contact line or copyright; socials live in the header.
  function renderContact() {
    var el = $("contact");
    if (el) { el.innerHTML = ""; el.hidden = true; }
  }

  // ---------- home ----------
  function renderBio() {
    var el = $("bio");
    if (!el) return;
    // The header already shows the name, so Home opens with a line about the work instead.
    el.innerHTML = (SITE.headline ? '<h1 class="lead">' + esc(SITE.headline) + "</h1>" : '<h1 class="sr-only">' + esc(SITE.name) + "</h1>") +
      (SITE.intro ? '<p class="bio-intro' + (SITE.headline ? "" : " is-solo") + '">' + esc(SITE.intro) + "</p>" : "");
  }

  // ---------- style panel (compare mode) ----------
  // Light and dark looks, plus motion on/off. Choice is remembered across pages.
  var LOOKS = [
    { id: "arcade", name: "Arcade", group: "Dark", bg: "#120d22", tx: "#f1eaff", ac: "#ff5fd2", font: "Silkscreen", note: "Pixel type, scanlines" },
    { id: "darkroom", name: "Darkroom", group: "Dark", bg: "#120807", tx: "#f4dcd4", ac: "#ff5a3c", font: "Gloock", note: "Safelight, film strips" },
    { id: "chalkboard", name: "Chalkboard", group: "Dark", bg: "#1f2a25", tx: "#f3f1e8", ac: "#f7d774", font: "Cabin Sketch", note: "Chalk, hand-drawn boxes" },
    { id: "pinboard", name: "Pinboard", group: "Dark", bg: "#272c40", tx: "#f1ede4", ac: "#ff6b5e", font: "Bricolage Grotesque", note: "Corduroy board, polaroids" },
    { id: "deepsea", name: "Deep sea", group: "Dark", bg: "#031418", tx: "#dff7f5", ac: "#5ef0d6", font: "Sora", note: "Darker as you scroll" },
    { id: "midnight", name: "Midnight", group: "Dark", bg: "#0a0c10", tx: "#e8ebf1", ac: "#8fb3ff", font: "Geist" },
    { id: "ink", name: "Ink", group: "Dark", bg: "#0d0c0b", tx: "#efe9df", ac: "#d9b77c", font: "Instrument Serif" },
    { id: "night", name: "Night garden", group: "Dark", bg: "#0b100d", tx: "#e2e9df", ac: "#c7e59a", font: "Newsreader", italic: 1 },
    { id: "dusk", name: "Dusk", group: "Dark", bg: "#141010", tx: "#f3e9e3", ac: "#e8a598", font: "Instrument Serif" },
    { id: "mono", name: "Mono", group: "Dark", bg: "#0c0c0c", tx: "#e6e6e6", ac: "#7ee787", font: "JetBrains Mono" },
    { id: "grain", name: "Grain", group: "Dark", bg: "#000000", tx: "#ffffff", ac: "#8f8f8f", font: "Helvetica Neue" },
    { id: "blueprint", name: "Blueprint", group: "Playful", bg: "#1a3a85", tx: "#f2f6ff", ac: "#ffd76a", font: "Archivo", note: "Spec sheet" },
    { id: "canvas", name: "Canvas", group: "Playful", bg: "#111317", tx: "#e9ecf2", ac: "#6e8cff", font: "Schibsted Grotesk", note: "App builder" }
  ];
  var CALM_BASE = { midnight: 1, ink: 1, night: 1, dusk: 1, mono: 1, arcade: 1, darkroom: 1, chalkboard: 1, pinboard: 1, deepsea: 1, blueprint: 1, canvas: 1 };
  function applyLook(id) {
    var root = document.documentElement;
    root.setAttribute("data-look", id);
    if (CALM_BASE[id]) root.setAttribute("data-base", "calm"); else root.removeAttribute("data-base");
  }
  var ANIMS = [["off", "Off"], ["drift", "Drift"], ["curtain", "Curtain"], ["spring", "Spring"], ["parallax", "Parallax"], ["decode", "Decode"]];
  var FOOTERS = [["fetch", "Bug Run"], ["garden", "Garden"], ["none", "None"]];
  // One-click presets: a full style in one tap. Every field maps to a panel setting.
  var SETTING_KEYS = ["look", "anim", "work", "hero", "bg", "radius", "density", "accent", "nav", "footer"];
  var PRESETS = [
    { id: "studio", name: "Studio", note: "Midnight, big type, floating nav",
      s: { look: "midnight", anim: "curtain", work: "grid", hero: "big", bg: "plain", radius: "soft", density: "spacious", accent: "look", nav: "pill", footer: "fetch" } },
    { id: "gallery", name: "Gallery", note: "Large cards that pop in, soft glow",
      s: { look: "midnight", anim: "spring", work: "stack", hero: "big", bg: "glow", radius: "round", density: "airy", accent: "violet", nav: "pill", footer: "fetch" } },
    { id: "editorial", name: "Editorial", note: "Warm black, serif, magazine wipes",
      s: { look: "ink", anim: "curtain", work: "list", hero: "split", bg: "noise", radius: "sharp", density: "airy", accent: "amber", nav: "inline", footer: "none" } },
    { id: "terminal", name: "Terminal", note: "Mono, decoding text, grid paper",
      s: { look: "mono", anim: "decode", work: "list", hero: "simple", bg: "grid", radius: "sharp", density: "compact", accent: "mint", nav: "inline", footer: "fetch" } },
    { id: "night", name: "Night walk", note: "Fireflies, your trees, slow drift",
      s: { look: "night", anim: "drift", work: "row", hero: "simple", bg: "plain", radius: "round", density: "airy", accent: "look", nav: "inline", footer: "garden" } },
    { id: "builder", name: "Builder", note: "Canvas, selectable blocks, grid",
      s: { look: "canvas", anim: "drift", work: "grid", hero: "simple", bg: "plain", radius: "soft", density: "airy", accent: "look", nav: "pill", footer: "fetch" } }
  ];
  function currentSettings() {
    var r = document.documentElement, o = {};
    SETTING_KEYS.forEach(function (k) { o[k] = r.getAttribute("data-" + k); });
    return o;
  }

  // Layout toggles: structure and styling only; fonts and palette stay with the look.
  var LAYOUT = [
    ["Intro", "hero", [["simple", "Simple"], ["big", "Big type"], ["split", "Split"]]],
    ["Background", "bg", [["plain", "Plain"], ["grid", "Grid"], ["dots", "Dots"], ["glow", "Glow"], ["noise", "Noise"]]],
    ["Corners", "radius", [["round", "Round"], ["soft", "Soft"], ["sharp", "Sharp"]]],
    ["Spacing", "density", [["compact", "Compact"], ["airy", "Airy"], ["spacious", "Spacious"]]],
    ["Accent", "accent", [["look", "Look's own"], ["blue", "Blue", "#8fb3ff"], ["mint", "Mint", "#7ee7c1"], ["rose", "Rose", "#f4a6c1"], ["amber", "Amber", "#f5c26b"], ["violet", "Violet", "#b9a3ff"]]],
    ["Nav", "nav", [["inline", "Inline"], ["pill", "Floating pill"]]]
  ];
  function chips(label, key, list) {
    var cur = document.documentElement.getAttribute("data-" + key);
    return '<div class="sp-label">' + label + '</div><div class="sp-chips">' + list.map(function (c) {
      var dot = c[2] ? '<span class="dot" style="background:' + c[2] + '"></span>' : "";
      return '<button type="button" class="sp-chip" data-key="' + key + '" data-val="' + c[0] + '" aria-pressed="' + (c[0] === cur) + '">' + dot + c[1] + "</button>";
    }).join("") + "</div>";
  }
  function preview(l) {
    return '<span class="lp" aria-hidden="true" style="background:' + l.bg + ";color:" + l.tx + ";font-family:'" + l.font + "'" + (l.italic ? ";font-style:italic" : "") + '">' +
      '<span class="lp-aa">Aa</span><span class="lp-ac" style="background:' + l.ac + '"></span></span>';
  }
  function swatch(l) { return '<span class="sw" style="background:' + l.bg + ";--sw-accent:" + l.ac + '"></span>'; }
  function renderLookSwitch() {
    var root = document.documentElement;
    if (!SITE.compareMode) { applyLook(SITE.look || "pinboard"); return; }
    var current = root.getAttribute("data-look") || SITE.look || "pinboard";
    if (!LOOKS.some(function (l) { return l.id === current; })) current = "pinboard";
    applyLook(current);
    function find(id) { return LOOKS.filter(function (l) { return l.id === id; })[0] || LOOKS[0]; }

    var dock = document.createElement("div");
    dock.className = "style-dock";
    var groups = ["Dark", "Playful"].map(function (g) {
      return '<div class="sp-label">' + g + '</div><div class="sp-grid sp-grid--looks">' + LOOKS.filter(function (l) { return l.group === g; }).map(function (l) {
        return '<button type="button" class="sp-look" data-pick="' + l.id + '" aria-pressed="' + (l.id === current) + '"' + (l.note ? ' title="' + l.note + '"' : "") + ">" + preview(l) + '<span class="sp-look-name">' + l.name + "</span></button>";
      }).join("") + "</div>";
    }).join("");
    dock.innerHTML =
      '<div class="style-panel" id="style-panel" role="dialog" aria-label="Choose a style" hidden>' +
        '<div class="sp-section sp-section--looks">' + groups + "</div>" +
        '<div class="sp-section"><div class="sp-label">Full styles</div><div class="sp-presets">' + PRESETS.map(function (p) {
          var l = find(p.s.look);
          return '<button type="button" class="sp-preset" data-preset="' + p.id + '"' + ' title="' + p.note + '">' + swatch(l) +
            '<span class="sp-preset-text"><span class="sp-preset-name">' + p.name + '</span><span class="sp-preset-note">' + p.note + "</span></span></button>";
        }).join("") + "</div></div>" +
        '<details class="sp-section sp-more"><summary>Fine-tune motion and layout</summary>' +
          chips("Motion", "anim", ANIMS) +
          LAYOUT.map(function (l) { return chips(l[0], l[1], l[2]); }).join("") +
          chips("Footer", "footer", FOOTERS) +
        "</details>" +
        '<div class="sp-section sp-copy-row"><button type="button" class="sp-copy">Copy my settings</button><span class="sp-copy-hint">paste them to Claude to lock in a style</span></div>' +
      "</div>" +
      '<button type="button" class="style-btn" aria-expanded="false" aria-controls="style-panel">' + swatch(find(current)) + '<span class="style-btn-name">' + find(current).name + "</span></button>";
    var panel = dock.querySelector(".style-panel"), btn = dock.querySelector(".style-btn");
    function setOpen(open) { panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); }
    btn.addEventListener("click", function () { setOpen(panel.hidden); });
    document.addEventListener("click", function (e) { if (!dock.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !panel.hidden) { setOpen(false); btn.focus(); } });
    function syncPanel() {
      var r = document.documentElement;
      panel.querySelectorAll(".sp-chip").forEach(function (x) { x.setAttribute("aria-pressed", String(r.getAttribute("data-" + x.getAttribute("data-key")) === x.getAttribute("data-val"))); });
      panel.querySelectorAll(".sp-look").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-pick") === r.getAttribute("data-look"))); });
      var cur = currentSettings();
      panel.querySelectorAll(".sp-preset").forEach(function (x) {
        var p = PRESETS.filter(function (q) { return q.id === x.getAttribute("data-preset"); })[0];
        x.setAttribute("aria-pressed", String(SETTING_KEYS.every(function (k) { return p.s[k] === cur[k]; })));
      });
      var l = find(r.getAttribute("data-look"));
      btn.innerHTML = swatch(l) + '<span class="style-btn-name">' + l.name + "</span>";
    }
    function applyPreset(p) {
      SETTING_KEYS.forEach(function (k) {
        var v = p.s[k];
        try { localStorage.setItem("portfolio." + k, v); } catch (err) {}
        if (k === "look") applyLook(v);
        else if (k !== "anim") document.documentElement.setAttribute("data-" + k, v);
      });
      setAnim(p.s.anim, true);
      syncPanel();
    }
    panel.addEventListener("click", function (e) {
      var pr = e.target.closest(".sp-preset");
      if (pr) { applyPreset(PRESETS.filter(function (q) { return q.id === pr.getAttribute("data-preset"); })[0]); return; }
      var cp = e.target.closest(".sp-copy");
      if (cp) {
        var text = "Portfolio style: " + JSON.stringify(currentSettings());
        var done = function () { cp.textContent = "Copied"; setTimeout(function () { cp.textContent = "Copy my settings"; }, 1600); };
        if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { window.prompt("Copy this:", text); });
        else window.prompt("Copy this:", text);
        return;
      }
      var chip = e.target.closest(".sp-chip");
      if (chip) {
        var key = chip.getAttribute("data-key"), val = chip.getAttribute("data-val");
        if (key === "anim") setAnim(val, true);
        else { root.setAttribute("data-" + key, val); try { localStorage.setItem("portfolio." + key, val); } catch (err) {} }
        syncPanel();
        return;
      }
      var b = e.target.closest(".sp-look");
      if (!b) return;
      var id = b.getAttribute("data-pick");
      applyLook(id);
      try { localStorage.setItem("portfolio.look", id); } catch (err) {}
      syncPanel();
    });
    syncPanel();
    document.body.appendChild(dock);
    document.body.classList.add("has-look-switch");
  }

  function renderCurrently() {
    var el = $("currently");
    if (!el) return;
    // Reading now, then the two newest finished books.
    var reading = BOOKS.filter(function (b) { return b.status === "reading"; })[0];
    var done = BOOKS.filter(function (b) { return b.status === "finished"; })
      .sort(function (a, b) { return String(b.finished).localeCompare(String(a.finished)); });
    var justRead = done[0], before = done[1];
    if (!reading && !justRead) { el.hidden = true; return; }

    function row(label, book) {
      return '<div class="currently-row"><span class="label">' + label + '</span> <a href="books.html">' + esc(book.title) + "</a>" +
        (book.author ? ' <span class="nowrap"><span class="by">by</span> ' + esc(book.author) + "</span>" : "") + "</div>";
    }
    function cover(book, cls) {
      return '<div class="cover ' + cls + '">' + (book.cover ? '<img src="' + esc(book.cover) + '" alt="">' : "") + "</div>";
    }
    var covers = (before ? cover(before, "cover-back") : "") + (justRead ? cover(justRead, "cover-mid") : "") + (reading ? cover(reading, "cover-front") : "");
    var n = (before ? 1 : 0) + (justRead ? 1 : 0) + (reading ? 1 : 0);
    el.innerHTML =
      '<div class="currently">' +
        "<div>" +
          (reading ? row("Reading", reading) : "") +
          (justRead ? row("Just read", justRead) : "") +
          (before ? row("Before that,", before) : "") +
        "</div>" +
        '<div class="covers' + (n === 2 ? " is-pair" : n === 3 ? " is-trio" : "") + '" aria-hidden="true">' + covers + "</div>" +
      "</div>";
  }

  function renderCatalogue() {
    var el = $("catalogue");
    if (!el) return;
    el.innerHTML = CATALOGUE.map(function (c) {
      var photo = c.cover ? '<img src="' + esc(c.cover) + '" alt="" loading="lazy">' : "";
      var cls = "card" + (c.cover ? " has-photo" : "") + (c.soon ? " is-soon" : "");
      if (c.soon || !c.href) {
        return '<div class="' + cls + '">' + photo +
          '<span class="card-soon">coming soon</span>' +
          '<span class="card-name">' + esc(c.name) + "</span></div>";
      }
      var hint = c.cover ? "" : '<span class="card-soon card-ph">{{cover photo}}</span>';
      return '<a class="' + cls + '" href="' + esc(c.href) + '">' + photo + hint +
        '<span class="card-name">' + esc(c.name) + "</span>" +
        '<span class="card-arrow">' + ARROW_UR + "</span></a>";
    }).join("");
  }

  function renderTiles() {
    var el = $("tiles");
    if (!el) return;
    el.innerHTML = TILES.map(function (t) {
      var style = t.bg ? ' style="background:' + esc(t.bg) + ";color:" + esc(t.ink || "inherit") + '"' : "";
      return '<a class="tile" href="' + esc(t.href) + '"' + style + ">" +
        '<span class="tile-name">' + esc(t.name) + "</span>" +
        '<span class="tile-caption">' + esc(t.caption) + "</span>" +
        '<span class="tile-arrow">' + ARROW_R + "</span></a>";
    }).join("");
  }

  // Media can be an image/GIF or a short muted video (much lighter than a long GIF).
  function isVid(src) { return /\.(mp4|webm)(\?|$)/i.test(src || ""); }
  function mediaTag(src, alt, extra) {
    return isVid(src)
      ? '<video src="' + esc(src) + '" autoplay muted loop playsinline preload="metadata" aria-label="' + esc(alt) + '"' + (extra || "") + "></video>"
      : '<img src="' + esc(src) + '" alt="' + esc(alt) + '"' + (extra || "") + ">";
  }
  function thumbSrc(it) { return isVid(it.src) ? (it.poster || "") : it.src; }
  function slug(t) { return String(t || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""); }

  // Home: the work is the first thing people should look at.
  // Each card shows the real UI (a GIF or screenshot), the name and one plain line.
  function renderExperiments() {
    var el = $("experiments");
    if (!el) return;
    // Home shows the top 3 (projects with real UI first) as colored cards; the rest live on the Work page.
    var items = PROJECTS.filter(function (p) { return p.media; }).concat(PROJECTS.filter(function (p) { return !p.media; })).slice(0, 3);
    var UI = "assets/projects/ui/";
    var bar = '<div class="mac-bar"><i></i><i></i><i></i></div>';
    el.innerHTML = items.map(function (p) {
      var frame = p.frame || "mac", art;
      if (frame === "phone") {
        art = '<img class="sw-phone" src="' + esc(p.media) + '" alt="' + esc(p.title) + ' in use" decoding="async">';
      } else if (frame === "mac-seq") {
        art = '<div class="mac"><div class="mac-screen seq">' + bar +
          '<div class="desk"></div>' +
          '<img class="pill p1" src="' + UI + 'pill-focus.png" alt="">' +
          '<img class="pill p2" src="' + UI + 'pill-review.png" alt="">' +
          '<div class="tcwin"><img src="' + esc(p.thumb || p.media) + '" alt="' + esc(p.title) + ' in use"></div>' +
          "</div></div>";
      } else {
        art = '<div class="mac"><div class="mac-screen">' + bar +
          '<div class="brk">' + (isVid(p.media) ? mediaTag(p.media, p.title + " in use", "") : '<img src="' + esc(p.media) + '" alt="' + esc(p.title) + ' in use" decoding="async">') + "</div>" +
          "</div></div>";
      }
      return '<a class="sw-card sw-card--' + frame + '" style="--sw-bg:' + esc(p.bg || "linear-gradient(160deg, #1d2b4f, #0f1424)") + '" href="work.html#' + slug(p.title) + '">' +
        art +
        '<div class="sw-cap"><h3 class="sw-title">' + esc(p.title) + "</h3></div></a>";
    }).join("");
  }

  // Work life bullets: [{ k, t }] -> <ul>
  function jobPoints(r, cls, short) {
    var items = short && r.highlights && r.highlights.length ? r.highlights.map(esc) : (r.points || []).map(function (p) {
      return p.t ? (p.k ? "<strong>" + esc(p.k) + ":</strong> " : "") + esc(p.t) : esc(p);
    });
    if (!items.length) return "";
    return '<ul class="' + cls + '">' + items.map(function (t) { return "<li>" + t + "</li>"; }).join("") + "</ul>";
  }

  // ---------- home (split layout) ----------
  // Left: who, what, sections, socials (pinned on desktop). Right: work grid, roles, reading, game.
  function renderHomeAside() {
    var el = $("home-aside");
    if (!el) return;
    var sections = [["work", "Work"], ["experience", "Experience"], ["reading", "Reading"], ["play", "Play"]];
    el.innerHTML =
      '<h1 class="ha-name">' + esc(SITE.name || "") + "</h1>" +
      (SITE.role ? '<p class="ha-role">' + esc(SITE.role) + "</p>" : "") +
      (SITE.intro ? '<p class="ha-bio">' + esc(SITE.intro) + "</p>" : "") +
      '<nav class="ha-nav" aria-label="Sections"><ul>' + sections.map(function (s) {
        return '<li><a href="#' + s[0] + '" data-spy="' + s[0] + '">' + s[1] + "</a></li>";
      }).join("") + "</ul></nav>" +
      '<div class="ha-foot">' + socialsHTML() + "</div>";
    // Highlight the section in view.
    var links = [].slice.call(el.querySelectorAll("[data-spy]"));
    function mark(id) { links.forEach(function (l) { if (l.getAttribute("data-spy") === id) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); }); }
    mark("work");
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
      }, { rootMargin: "-35% 0px -60% 0px" });
      sections.forEach(function (s) { var t = $(s[0]); if (t) io.observe(t); });
    }
  }

  function renderHomeGrid() {
    var el = $("home-grid");
    if (!el) return;
    // Case studies first, then projects that have a screen to show. Adding either adds a card.
    var items = (window.CONCEPTS || []).filter(function (c) { return c.image; }).map(function (c) {
      return { cs: true, title: c.title, href: c.link, ext: !!c.link, src: c.image, screens: c.screens, bg: c.bg, full: !c.screens };
    }).concat(PROJECTS.filter(function (p) { return p.media; }).map(function (p) {
      return { title: p.title, href: "work.html#" + slug(p.title), ext: false, src: p.media, bg: p.bg, full: false };
    }));
    el.innerHTML = items.map(function (it) {
      var attrs = it.href ? ' href="' + esc(it.href) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : "") : "";
      return "<a class=\"hg-card" + (it.cs ? " is-case" : "") + "\"" + attrs + ">" +
        '<div class="hg-art' + (it.full ? " is-full" : "") + (it.screens ? " is-trio" : "") + '" style="--hg-bg:' + esc(it.bg || "#15151a") + '">' +
          (it.screens ? it.screens.slice(0, 3).map(function (s, k) {
            return '<img class="hg-ph hg-ph-' + (k + 1) + '" src="' + esc(s) + '" alt="' + (k === 1 ? esc(it.title) : "") + '" loading="lazy" decoding="async">';
          }).join("") : mediaTag(it.src, it.title, ' loading="lazy" decoding="async"')) + "</div>" +
        '<h3 class="hg-title">' + esc(it.title) + (it.ext ? ' <span class="hg-ext" aria-hidden="true">' + ARROW_UR + "</span>" : "") + "</h3></a>";
    }).join("");
  }

  function renderHomeRoles() {
    var el = $("home-roles");
    if (!el) return;
    el.innerHTML = (window.WORK_LIFE || []).map(function (r, i) {
      var logo = r.logo ? '<span class="hr-logo"><img src="' + esc(r.logo) + '" alt="" loading="lazy"></span>' :
        '<span class="hr-logo is-mono" aria-hidden="true">' + esc((r.company || "?").charAt(0)) + "</span>";
      // The logo is the only link to the company, so it carries the name for screen readers and on hover.
      if (r.url) logo = '<a class="hr-logo-link" href="' + esc(r.url) + '" target="_blank" rel="noopener" title="Visit ' + esc(r.company) + '" aria-label="Visit ' + esc(r.company) + '">' + logo + "</a>";
      var line = r.text || r.line;
      var body = (line ? '<p class="hr-line">' + esc(line) + "</p>" : "") +
        (r.points && r.points.length ? '<ul class="hr-points">' + r.points.map(function (pt) {
          return '<li class="hr-pt"><strong>' + esc(pt.k) + ":</strong> <p>" + esc(pt.t) + "</p></li>";
        }).join("") + "</ul>" : "");
      return "<li>" + logo + '<details class="hr-body"' + (i === 0 ? " open" : "") + ">" +
        '<summary class="hr-head"><h3 class="hr-title">' + esc(r.role) + ' <span class="hr-co">' + esc(r.company) + "</span></h3>" +
        '<span class="hr-end"><span class="hr-dates">' + esc(r.dates || "") + '</span><span class="hr-chev" aria-hidden="true"></span></span></summary>' +
        body + "</details></li>";
    }).join("");
  }

  // Home: work life as a short timeline, styled like the book list.
  function renderJobs() {
    var el = $("jobs");
    if (!el) return;
    var roles = window.WORK_LIFE || [];
    el.innerHTML = roles.map(function (r, i) {
      var logo = r.logo ? '<img class="book-cover job-logo" src="' + esc(r.logo) + '" alt="" loading="lazy">' :
        '<span class="book-cover job-logo job-mono" aria-hidden="true">' + esc((r.company || "?").charAt(0)) + "</span>";
      return '<li class="book"><details class="job"' + (i === 0 ? " open" : "") + ">" +
        '<summary class="book-row">' + logo +
          '<div class="book-main"><span class="book-title">' + esc(r.role) + '</span> <span class="book-author">' + esc(r.company) + "</span></div>" +
          '<span class="book-date">' + esc(r.dates || "") + "</span>" +
        "</summary>" +
        (r.text ? '<p class="job-text">' + esc(r.text) + "</p>" : "") +
        jobPoints(r, "job-text job-points", true) +
      "</details></li>";
    }).join("");
  }

  // ---------- work page ----------
  // Every project shown in full: what it is, why it exists, what's notable,
  // the stack, links, and screenshots that open full size.
  function renderWork() {
    var intro = $("work-intro");
    if (intro) { if (window.WORK_INTRO) intro.innerHTML = esc(window.WORK_INTRO); else intro.hidden = true; }

    var el = $("projects");
    if (!el) return;
    el.className = "case-list";
    var byYear = function (a, b) { return String(b.year).localeCompare(String(a.year)); };
    var featured = PROJECTS.filter(function (p) { return p.media; });
    var others = PROJECTS.filter(function (p) { return !p.media; }).sort(byYear);
    var list = featured;
    function linksFor(p) {
      return [["Live app", p.app], ["Google Play", p.store], ["Paper", p.paper], ["GitHub", p.github], ["Website", p.website]]
        .filter(function (l) { return l[1]; })
        .map(function (l) { return '<a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + l[0] + " \u2197</a>"; })
        .join("");
    }
    el.innerHTML = featured.map(function (p, i) {
      var shots = p.screenshots || [];
      var lead = shots[0] ? shots[0].src : p.media;
      var links = linksFor(p);
      var thumbs = shots.length > 1 ? '<div class="case-thumbs">' + shots.map(function (s, j) {
        return '<button type="button" class="case-thumb" data-project="' + i + '" data-index="' + j + '" aria-label="Open ' + esc(p.title) + " image " + (j + 1) + '">' +
          '<img src="' + esc(thumbSrc(s)) + '" alt="" loading="lazy" referrerpolicy="no-referrer"></button>';
      }).join("") + "</div>" : "";
      var story = [p.problem, p.why].filter(Boolean).join(" ");
      return '<li class="case" id="' + slug(p.title) + '" data-rail="' + esc(p.title) + '">' +
        '<div class="case-media" style="--case-bg:' + esc(p.bg || "#15151a") + '">' +
          '<button type="button" class="case-shot" data-project="' + i + '" data-index="0" aria-label="Open ' + esc(p.title) + ' screenshots">' +
            mediaTag(lead, (shots[0] && shots[0].caption) || p.title, ' loading="lazy" decoding="async" referrerpolicy="no-referrer"') + "</button>" +
          thumbs +
        "</div>" +
        '<div class="case-body">' +
          '<h2 class="case-title">' + esc(p.title) + "</h2>" +
          (story ? '<p class="case-story-text">' + esc(story) + "</p>" : "") +
          (links ? '<p class="case-links case-links--plain">' + links + "</p>" : "") +
        "</div></li>";
    }).join("") +
    (others.length ? '<li class="case-more" id="other-projects" data-rail="Other projects"><h2 class="sec-title">Other projects</h2><ul class="case-rows">' + others.map(function (p) {
      var links = linksFor(p);
      return '<li class="case-row" id="' + slug(p.title) + '">' +
        '<div class="case-row-main"><span class="case-row-title">' + esc(p.title) + "</span>" +
        '<span class="case-row-desc">' + esc(p.description || "") + "</span>" +
        (links ? '<span class="case-row-links">' + links + "</span>" : "") + "</div>" +
        "</li>";
    }).join("") + "</ul></li>" : "");

    el.addEventListener("click", function (e) {
      var b = e.target.closest(".case-shot, .case-thumb");
      if (!b) return;
      var p = list[+b.getAttribute("data-project")];
      var items = (p.screenshots && p.screenshots.length) ? p.screenshots : [{ src: p.media, caption: p.title }];
      openLightbox(items, +b.getAttribute("data-index"), b);
    });
  }

  // ---------- inner pages: index rail (left column like Home) ----------
  function renderRail() {
    var el = $("rail");
    if (!el) return;
    var titles = { work: "Work", concepts: "Product concepts", books: "Books", "work-life": "Work life" };
    var items = [].slice.call(document.querySelectorAll("main [data-rail][id]"));
    el.innerHTML =
      '<a class="ha-back" href="index.html"><span aria-hidden="true">\u2190</span> ' + esc(SITE.name || "Home") + "</a>" +
      '<h1 class="ha-name rail-title">' + esc(titles[page] || "") + "</h1>" +
      (items.length > 1 ? '<nav class="ha-nav" aria-label="On this page"><ul>' + items.map(function (it) {
        return '<li><a href="#' + it.id + '" data-spy="' + it.id + '">' + esc(it.getAttribute("data-rail")) + "</a></li>";
      }).join("") + "</ul></nav>" : "") +
      '<div class="ha-foot">' + socialsHTML() + "</div>";
    var links = [].slice.call(el.querySelectorAll("[data-spy]"));
    if (!links.length) return;
    function mark(id) { links.forEach(function (l) { if (l.getAttribute("data-spy") === id) l.setAttribute("aria-current", "true"); else l.removeAttribute("aria-current"); }); }
    mark(items[0].id);
    if ("IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) mark(en.target.id); });
      }, { rootMargin: "-35% 0px -60% 0px" });
      items.forEach(function (t) { io.observe(t); });
    }
  }

  // ---------- product concepts ----------
  function conceptCard(c, big) {
    var img = c.image ? '<img src="' + esc(c.image) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer">' : "";
    var tag = c.tag ? '<span class="cc-tag">' + esc(c.tag) + "</span>" : "";
    var tagName = c.link ? "a" : "div";
    var attrs = c.link ? ' href="' + esc(c.link) + '" target="_blank" rel="noopener"' : "";
    if (!big) {
      return "<" + tagName + ' class="exp cc' + (img ? "" : " cc-noimg") + '"' + attrs + (c.problem ? ' title="' + esc(c.problem) + '"' : "") + ">" +
        img + (img ? "" : '<span class="cc-blank">' + esc(c.problem || "") + "</span>") +
        '<h3 class="exp-title">' + esc(c.title) + "</h3>" +
        (c.link ? '<span class="exp-arrow">' + ARROW_UR + "</span>" : "") + "</" + tagName + ">";
    }
    return "<" + tagName + ' class="concept"' + attrs + ">" +
      '<div class="concept-media">' + img + "</div>" +
      '<div class="concept-body">' +
        '<h2 class="concept-title">' + esc(c.title) + (c.link ? ' <span class="concept-arrow" aria-hidden="true">\u2197</span>' : "") + "</h2>" +
        (c.problem ? '<p class="concept-problem">' + esc(c.problem) + "</p>" : "") +
      "</div></" + tagName + ">";
  }
  function conceptPlaceholders(big) {
    var ph1 = { title: "{{concept title}}", problem: "{{one line: the problem or use case}}", tag: "{{area · goal}}" };
    return [ph1, ph1].map(function (c) {
      var html = conceptCard(c, big);
      return html.replace(/class="(exp cc|concept)/, 'class="$1 is-placeholder');
    }).join("");
  }
  function renderConceptsRow() {
    var el = $("concepts-row");
    if (!el) return;
    var list = window.CONCEPTS || [];
    if (list.length === 1) {
      // One concept: a wide card so it doesn't look lost in an empty row.
      var c = list[0], tagName = c.link ? "a" : "div";
      el.classList.add("is-single");
      el.innerHTML = "<" + tagName + ' class="cc-wide"' + (c.link ? ' href="' + esc(c.link) + '" target="_blank" rel="noopener"' : "") + ">" +
        (c.image ? '<div class="cc-wide-media"><img src="' + esc(c.image) + '" alt="" loading="lazy" decoding="async"></div>' : "") +
        '<div class="cc-wide-body">' +
          '<h3 class="cc-wide-title">' + esc(c.title) + (c.link ? ' <span class="cc-wide-arrow" aria-hidden="true">' + ARROW_UR + "</span>" : "") + "</h3>" +
          (c.problem ? '<p class="cc-wide-problem">' + esc(c.problem) + "</p>" : "") +
        "</div></" + tagName + ">";
      return;
    }
    el.innerHTML = list.length ? list.slice(0, 6).map(function (c) { return conceptCard(c, false); }).join("") : conceptPlaceholders(false);
  }
  function renderConceptsPage() {
    var intro = $("concepts-intro");
    if (intro) { if (window.CONCEPTS_INTRO) intro.innerHTML = esc(window.CONCEPTS_INTRO); else intro.hidden = true; }
    var el = $("concepts-grid");
    if (!el) return;
    var list = (window.CONCEPTS || []).slice().sort(function (a, b) { return String(b.year || "").localeCompare(String(a.year || "")); });
    el.innerHTML = list.length ? list.map(function (c) { return conceptCard(c, true); }).join("") : conceptPlaceholders(true);
  }

  // ---------- work life page ----------
  function renderWorkLife() {
    var intro = $("worklife-intro");
    if (intro) intro.innerHTML = (window.WORK_LIFE_INTRO || []).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");

    var el = $("roles");
    if (!el) return;
    var roles = window.WORK_LIFE || [];
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.innerHTML = roles.map(function (r, i) {
      var open = i === 0;
      var id = "role-" + i;
      var link = r.url ? '<p class="role-link"><a href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.company) + " ↗</a></p>" : "";
      return '<div class="role' + (open ? " is-open" : "") + '">' +
        '<h2 class="role-h"><button type="button" class="role-btn" aria-expanded="' + open + '" aria-controls="' + id + '">' +
          '<span class="role-main"><span class="role-title">' + esc(r.role) + "</span> " +
          '<span class="role-co">@ ' + esc(r.company) + "</span></span>" +
          '<span class="role-dates">' + esc(r.dates) + "</span>" +
          '<span class="role-icon" aria-hidden="true"></span>' +
        "</button></h2>" +
        '<div class="role-panel" id="' + id + '" role="region"><div class="role-inner">' +
          (r.text ? "<p>" + esc(r.text) + "</p>" : "") + jobPoints(r, "role-points") + link +
        "</div></div></div>";
    }).join("");

    // One open at a time.
    el.addEventListener("click", function (e) {
      var btn = e.target.closest(".role-btn");
      if (!btn) return;
      var item = btn.closest(".role");
      var willOpen = !item.classList.contains("is-open");
      el.querySelectorAll(".role").forEach(function (r) {
        r.classList.remove("is-open");
        r.querySelector(".role-btn").setAttribute("aria-expanded", "false");
      });
      if (willOpen) {
        item.classList.add("is-open");
        btn.setAttribute("aria-expanded", "true");
      }
    });
    if (reduce) el.classList.add("no-motion");
  }

  // ---------- books page ----------
  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtMonth(ym) {
    var m = /^(\d{4})-(\d{2})$/.exec(ym || "");
    return m ? MONTHS[+m[2] - 1] + " " + m[1] : esc(ym || "");
  }
  function renderBooks() {
    var intro = $("books-intro");
    if (intro) { if (window.BOOKS_INTRO) intro.innerHTML = esc(window.BOOKS_INTRO); else intro.hidden = true; }

    var el = $("shelf");
    if (!el) return;
    var groups = [
      ["reading", "Reading"],
      ["want-to-read", "Want to read"],
      ["finished", "Finished"]
    ];
    el.innerHTML = groups.map(function (g) {
      var books = BOOKS.filter(function (b) { return b.status === g[0] && (b.title || b.author); });
      if (g[0] === "finished") books.sort(function (a, b) { return String(b.finished).localeCompare(String(a.finished)); });
      if (!books.length) return "";
      return '<section class="shelf-group" aria-label="' + g[1] + '">' +
        '<h2 class="sec-title">' + g[1] + "</h2>" +
        '<ul class="book-list">' + books.map(function (b) {
          var cover = b.cover ? '<img class="book-cover" src="' + esc(b.cover) + '" alt="Cover of ' + esc(b.title) + '" loading="lazy">' : '<span class="book-cover" aria-hidden="true"></span>';
          var tag = b.link ? "a" : "div";
          var attrs = b.link ? ' href="' + esc(b.link) + '" target="_blank" rel="noopener"' : "";
          return '<li class="book"><' + tag + ' class="book-row"' + attrs + ">" + cover +
            '<div class="book-main"><div><span class="book-title">' + esc(b.title) + (b.link ? ' <span class="book-arrow" aria-hidden="true">\u2197</span>' : "") + "</span> " +
            '<span class="book-author">' + esc(b.author) + "</span></div>" +
            (b.note ? '<p class="book-note">' + esc(b.note) + "</p>" : "") + "</div>" +
            (g[0] === "finished" && b.finished ? '<span class="book-date">' + fmtMonth(b.finished) + "</span>" : "") +
            "</" + tag + "></li>";
        }).join("") + "</ul></section>";
    }).join("");

    var closing = $("books-closing");
    if (closing && window.BOOKS_CLOSING) {
      var email = (SITE.links || {}).email;
      var href = email ? "mailto:" + email + "?subject=" + encodeURIComponent("A book for you") : "#contact";
      closing.innerHTML = esc(window.BOOKS_CLOSING) + ' <a href="' + esc(href) + '">Send one →</a>';
    }
  }

  // ---------- lightbox (shared) ----------
  var lb, lbState = { items: [], i: 0, opener: null };
  function buildLightbox() {
    lb = document.createElement("dialog");
    lb.className = "lightbox";
    lb.setAttribute("aria-label", "Image viewer");
    lb.innerHTML =
      '<button type="button" class="lb-close" aria-label="Close">' +
        '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button>' +
      '<button type="button" class="lb-nav lb-prev" aria-label="Previous image">←</button>' +
      '<figure class="lb-figure"><img class="lb-img" alt=""><video class="lb-img" autoplay muted loop playsinline controls hidden></video><figcaption class="lb-cap"></figcaption></figure>' +
      '<button type="button" class="lb-nav lb-next" aria-label="Next image">→</button>' +
      '<div class="lb-rail"></div>';
    document.body.appendChild(lb);
    lb.querySelector(".lb-close").addEventListener("click", function () { lb.close(); });
    lb.querySelector(".lb-prev").addEventListener("click", function () { showLb(lbState.i - 1); });
    lb.querySelector(".lb-next").addEventListener("click", function () { showLb(lbState.i + 1); });
    lb.querySelector(".lb-rail").addEventListener("click", function (e) {
      var t = e.target.closest("button[data-i]");
      if (t) showLb(+t.getAttribute("data-i"));
    });
    lb.addEventListener("click", function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") showLb(lbState.i - 1);
      if (e.key === "ArrowRight") showLb(lbState.i + 1);
    });
    lb.addEventListener("close", function () {
      document.documentElement.classList.remove("lb-open");
      var lv = lb.querySelector("video.lb-img"); if (lv) lv.pause();
      if (lbState.opener) lbState.opener.focus();
    });
  }
  function showLb(i) {
    var n = lbState.items.length;
    lbState.i = (i + n) % n;
    var item = lbState.items[lbState.i];
    var img = lb.querySelector("img.lb-img"), vid = lb.querySelector("video.lb-img");
    var v = isVid(item.src);
    img.hidden = v; vid.hidden = !v;
    if (v) { vid.src = item.src; vid.setAttribute("aria-label", item.caption || ""); vid.play && vid.play().catch(function () {}); } else { vid.pause && vid.pause(); vid.removeAttribute("src"); }
    if (!v) img.src = item.src;
    img.alt = item.caption || "";
    lb.querySelector(".lb-cap").textContent = item.caption || "";
    lb.querySelectorAll(".lb-rail button").forEach(function (b, k) { b.setAttribute("aria-current", String(k === lbState.i)); });
  }
  function openLightbox(items, i, opener) {
    if (!items || !items.length) return;
    if (!lb) buildLightbox();
    lbState.items = items;
    lbState.opener = opener;
    var multi = items.length > 1;
    lb.classList.toggle("is-multi", multi);
    lb.querySelector(".lb-rail").innerHTML = multi ? items.map(function (it, k) {
      return '<button type="button" data-i="' + k + '" aria-label="Image ' + (k + 1) + '"><img src="' + esc(thumbSrc(it)) + '" alt="" referrerpolicy="no-referrer"></button>';
    }).join("") : "";
    showLb(i);
    document.documentElement.classList.add("lb-open");
    lb.showModal();
  }

  // ---------- motion styles ----------
  // Sections and lists animate in as they enter the viewport. The style
  // (drift, curtain, spring, parallax, decode) is pure CSS on html[data-anim].
  var revealIO = null;
  function setAnim(style, remember) {
    var root = document.documentElement;
    root.setAttribute("data-anim", style);
    root.setAttribute("data-motion", style === "off" ? "off" : "on");
    if (remember) { try { localStorage.setItem("portfolio.anim", style); } catch (e) {} }
    // Replay the arrival so the new style is visible straight away.
    var els = document.querySelectorAll(".reveal");
    els.forEach(function (el) { el.classList.remove("is-in"); });
    document.querySelectorAll(".split").forEach(function (el) { el.classList.remove("split-in"); });
    void document.body.offsetHeight;
    setTimeout(function () {
      els.forEach(function (el, i) {
        if (el.getBoundingClientRect().top < window.innerHeight) { el.style.setProperty("--d", (i * 80) + "ms"); el.classList.add("is-in"); }
        else if (revealIO) revealIO.observe(el); else el.classList.add("is-in");
      });
      document.querySelectorAll(".split").forEach(function (el) { el.classList.add("split-in"); });
      document.dispatchEvent(new CustomEvent("anim-change", { detail: style }));
    }, 60);
  }
  function startReveal() {
    var els = [].slice.call(document.querySelectorAll("main > section, .case, .role, .shelf-group, .contact, .garden"));
    document.querySelectorAll(".catalogue, .experiments, .roles, .book-list, .tiles, .work-list, .concepts-grid, .home-grid").forEach(function (list) {
      list.classList.add("stagger");
      [].forEach.call(list.children, function (c, i) { c.style.setProperty("--si", Math.min(i, 8)); });
    });
    els.forEach(function (el) { el.classList.add("reveal"); });
    if (document.documentElement.getAttribute("data-motion") !== "on" || !("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("is-in"); });
      return;
    }
    var first = [], later = [];
    els.forEach(function (el) { (el.getBoundingClientRect().top < window.innerHeight ? first : later).push(el); });
    first.forEach(function (el, i) { el.style.setProperty("--d", (120 + i * 110) + "ms"); });
    function settleFirst() { first.forEach(function (el) { el.classList.add("is-in"); }); }
    requestAnimationFrame(function () { requestAnimationFrame(settleFirst); });
    setTimeout(settleFirst, 150);
    revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add("is-in");
        revealIO.unobserve(e.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.01 });
    later.forEach(function (el) { revealIO.observe(el); });
  }

  // ---------- local time in the header ----------
  function startClock() {
    var el = $("site-local");
    if (!el || !SITE.timeZone) return;
    function tick() {
      try {
        var t = new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: SITE.timeZone }).format(new Date());
        el.textContent = SITE.place + " \u00b7 " + t.toLowerCase();
      } catch (e) { el.textContent = SITE.place; }
    }
    tick();
    setInterval(tick, 30000);
  }

  renderHeader();
  renderContact();
  renderLookSwitch();
  if (page === "home") {
    renderHomeAside();
    renderHomeGrid();
    renderHomeRoles();
    renderBio();
    renderCurrently();
    renderCatalogue();
    renderTiles();
    renderExperiments();
    renderJobs();
    renderConceptsRow();
  }
  if (page === "concepts") renderConceptsPage();
  if (page === "work") renderWork();
  if (page === "work-life") renderWorkLife();
  if (page === "books") renderBooks();
  renderRail();
  wireMail();   // after every page renders its socials (header or home sidebar)
  startClock();
  startReveal();
})();
