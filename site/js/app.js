/* ==========================================================================
   MERONIX SOLUTIONS — behaviour
   Plain JavaScript, no dependencies. Each feature is a small module that
   renders from window.MERONIX (content.js) and wires its own interactions.

   Contents
     0  Helpers and the shared frame loop
     1  Renderers for repeated content
     2  Router (hash routes, page wipe, metadata, focus)
     3  Menu
     4  Intro and hero
     5  Pen marks (scroll-drawn strikes)
     6  Switchboard
     7  Capability index and services ring
     8  The Meronix Line
     9  Living Portfolio and story overlay
     10 Contact form
     11 Small touches (magnetic buttons, footer wordmark, section label)
   ========================================================================== */
(function () {
  "use strict";

  /* 0. HELPERS ------------------------------------------------------------- */
  var D = window.MERONIX;
  var doc = document;
  doc.documentElement.classList.add("js");

  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var list = function (items) { return items.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join(""); };
  var capBy = function (key) { return D.capabilities.filter(function (c) { return c.key === key; })[0]; };

  var mqReduce = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqFine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var reduced = function () { return mqReduce.matches; };
  var visible = function (el) { return !!(el && el.offsetParent !== null); };

  /* One scroll/resize listener for the whole site. Modules subscribe and are
     called at most once per animation frame. */
  var Frame = (function () {
    var subs = [];
    var queued = false;
    function run() { queued = false; subs.forEach(function (fn) { fn(); }); }
    function kick() { if (!queued) { queued = true; requestAnimationFrame(run); } }
    window.addEventListener("scroll", kick, { passive: true });
    window.addEventListener("resize", kick);
    return { on: function (fn) { subs.push(fn); }, kick: kick };
  })();

  function scrollToEl(el, instant) {
    if (!el) return;
    var bar = doc.getElementById("bar");
    var top = el.getBoundingClientRect().top + window.scrollY - (bar ? bar.offsetHeight : 0) - 12;
    window.scrollTo({ top: top, behavior: instant || reduced() ? "auto" : "smooth" });
  }

  /* 1. RENDERERS ----------------------------------------------------------- */

  /* Drawn "plates" stand in for project photography. Each motif says something
     about its study. Set `image` on a project in content.js to use a photo. */
  function plate(p) {
    var c = p.plate, g = "", r, k, x, y;
    if (c.motif === "tickets") {            // seats that only fill at the end
      for (r = 0; r < 4; r++) for (k = 0; k < 6; k++) {
        var late = k >= 4 || (k === 3 && r % 2 === 0);
        var hot = k === 5 && r === 1;
        g += '<rect x="' + (28 + k * 58) + '" y="' + (34 + r * 60) + '" width="46" height="44" rx="6" fill="' +
          (hot ? c.accent : late ? c.fg : "none") + '" stroke="' + (hot ? c.accent : c.fg) + '" stroke-width="3"/>';
      }
    } else if (c.motif === "pipeline") {    // enquiries thinning out, stage by stage
      [9, 7, 4, 2, 1].forEach(function (n, i) {
        for (k = 0; k < n; k++) {
          y = 150 + (k - (n - 1) / 2) * 28;
          g += '<circle cx="' + (50 + i * 75) + '" cy="' + y + '" r="10" fill="' + (i === 4 ? c.accent : c.fg) + '"/>';
        }
      });
    } else if (c.motif === "signal") {      // a product whose signal stops short of its audience
      g += '<rect x="56" y="128" width="44" height="44" rx="8" fill="' + c.accent + '"/>';
      for (k = 1; k <= 5; k++) {
        r = 34 + k * 34;
        g += '<path d="M' + (78 + r * 0.72) + " " + (150 - r * 0.7) + " A " + r + " " + r + " 0 0 1 " + (78 + r * 0.72) + " " + (150 + r * 0.7) +
          '" fill="none" stroke="' + (k <= 2 ? c.accent : c.fg) + '" stroke-width="4" stroke-linecap="round" opacity="' + (k <= 2 ? 1 : 0.9 - k * 0.16) + '"/>';
      }
      for (k = 0; k < 6; k++) g += '<circle cx="350" cy="' + (50 + k * 40) + '" r="9" fill="none" stroke="' + c.fg + '" stroke-width="3"/>';
    } else {                                // every table taken, a sliver of margin
      for (r = 0; r < 3; r++) for (k = 0; k < 4; k++) g += '<circle cx="' + (62 + k * 92) + '" cy="' + (58 + r * 76) + '" r="26" fill="' + c.fg + '"/>';
      g += '<rect x="24" y="264" width="352" height="14" fill="none" stroke="' + c.fg + '" stroke-width="3"/><rect x="24" y="264" width="40" height="14" fill="' + c.accent + '"/>';
    }
    return '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="300" fill="' + c.bg + '"/>' + g + "</svg>";
  }
  function visual(p) {
    return p.image ? '<img src="' + esc(p.image) + '" alt="" loading="lazy" data-fallback="' + esc(p.id) + '">' : plate(p);
  }
  /* A missing photo falls back to the drawn plate instead of a broken image. */
  doc.addEventListener("error", function (e) {
    var t = e.target;
    if (t && t.tagName === "IMG" && t.dataset.fallback) {
      var p = D.projects.filter(function (x) { return x.id === t.dataset.fallback; })[0];
      if (p) t.outerHTML = plate(p);
    }
  }, true);

  /* Phone numbers and email, from content.js, wherever the page has a slot for them. */
  function contactDetails() {
    var phones = (D.config.phones || []).map(function (n) {
      return '<a href="tel:' + esc(n.replace(/[^+\d]/g, "")) + '">' + esc(n) + "</a>";
    });
    var mail = D.config.contactEmail;
    var items = phones.concat(mail ? ['<a href="mailto:' + esc(mail) + '">' + esc(mail) + "</a>"] : []);
    $$('[data-contact="list"]').forEach(function (el) {
      el.innerHTML = items.map(function (i) { return "<li>" + i + "</li>"; }).join("");
      el.hidden = !items.length;
    });
    $$('[data-contact="line"]').forEach(function (el) {
      el.innerHTML = "Rather talk? Call " + phones.join(" or ") + ".";
      el.hidden = !phones.length;
    });
  }

  function renderStatic() {
    $("#guises").innerHTML = D.disguises.map(function (g) {
      return '<li class="guise"><p class="guise__symptom"><span class="struck" data-pen>' + esc(g.symptom) + '</span></p><p class="guise__note">' + esc(g.note) + "</p></li>";
    }).join("");

    $("#sectors").innerHTML = D.sectors.map(function (s) {
      return '<li class="sector"><span class="sector__name">' + esc(s.name) + '</span><span class="sector__stuck">' + esc(s.stuck) + "</span></li>";
    }).join("");

    $("#briefs").innerHTML = D.briefs.map(function (b) {
      return '<li class="brief-row"><p class="brief-row__sent"><span class="sr">As sent: </span><span class="struck" data-pen>' + esc(b.sent) +
        '</span></p><p class="brief-row__back"><span class="sr">Sent back: </span>' + esc(b.back) + "</p></li>";
    }).join("");

    $("#principles").innerHTML = D.principles.map(function (p) {
      return '<li class="principle"><h3>' + esc(p.name) + "</h3><p>" + esc(p.text) + "</p></li>";
    }).join("");

    $("#beliefs").innerHTML = D.beliefs.map(function (b) { return '<li class="belief">' + esc(b) + "</li>"; }).join("");

    $("#team").innerHTML = D.team.length ? D.team.map(function (m) {
      return '<article class="person">' + (m.image ? '<div class="person__img"><img src="' + esc(m.image) + '" alt="Portrait of ' + esc(m.name) + '" loading="lazy"></div>' : "") +
        "<h3>" + esc(m.name) + "</h3><p><strong>" + esc(m.role) + "</strong></p><p>" + esc(m.bio || "") + "</p></article>";
    }).join("") : "";
    $("#team").hidden = !D.team.length;
    $(".team__grid").classList.toggle("is-solo", !D.team.length);

    contactDetails();

    $("#stages").innerHTML = D.stages.map(function (s) {
      return '<li class="stage"><div class="stage__head"><h3>' + esc(s.name) + '</h3><span class="tag">Move: ' + esc(s.move) + "</span></div>" +
        '<p class="stage__what">' + esc(s.what) + "</p>" +
        '<p class="stage__ask"><b>We’ll ask</b>' + esc(s.ask) + "</p>" +
        '<p class="stage__get"><b>You get</b>' + esc(s.get) + "</p></li>";
    }).join("");

    $("#services").innerHTML = D.capabilities.map(function (c) {
      return '<section class="room room--paper svc" id="svc-' + c.id + '" data-section="' + c.key + ". " + esc(c.short) + '" aria-labelledby="svc-h-' + c.id + '">' +
        '<div class="wrap svc__grid"><p class="svc__key" aria-hidden="true">' + c.key + "</p>" +
        '<header class="svc__top"><h2 id="svc-h-' + c.id + '">' + esc(c.title) + '</h2><p class="lede">' + esc(c.line) + "</p></header>" +
        '<div class="svc__body">' +
        '<div class="svc__part svc__part--problem"><h3>The problem</h3><p>' + esc(c.problem) + "</p></div>" +
        '<div class="svc__part"><h3>Our approach</h3><p>' + esc(c.approach) + "</p></div>" +
        '<div class="svc__part"><h3>What the work may involve</h3><ul>' + list(c.involves) + "</ul></div>" +
        '<div class="svc__part"><h3>Who it suits</h3><p>' + esc(c.benefits) + "</p></div>" +
        '<div class="svc__part svc__part--wide"><h3>Possible deliverables</h3><ul>' + list(c.deliverables) + "</ul></div>" +
        "</div></div></section>";
    }).join("");

    $$("[data-cta]").forEach(function (el) {
      var parts = el.dataset.cta.split("|");
      var dark = el.classList.contains("room--ink") || el.classList.contains("room--cobalt");
      el.innerHTML = '<div class="wrap endcta__grid"><h2 class="endcta__say">' + esc(parts[0]) + "</h2>" +
        '<a class="btn btn--big ' + (dark ? "btn--amber" : "btn--ink") + '" href="#contact" data-magnetic>' + esc(parts[1]) + "</a></div>";
    });

    $("#year").textContent = new Date().getFullYear();
    $$(".menu__list li").forEach(function (li, i) { li.style.setProperty("--i", i); });
  }

  /* 2. ROUTER ---------------------------------------------------------------
     Routes are plain hashes (#home, #what-we-do, #approach, #work, #about,
     #contact) plus #work-<project id>, which opens that study. All six pages
     live in the document; the router shows one and hides the rest. */
  var Router = (function () {
    var pages, current = null, pendingThen = null, hooks = [], token = 0;
    var wipe;

    function parse() {
      var h = decodeURIComponent(location.hash.replace(/^#/, ""));
      if (h.indexOf("work-") === 0) return { page: "work", study: h.slice(5) };
      return { page: D.pages[h] ? h : "home", study: null };
    }
    function setMeta(page) {
      var m = D.pages[page];
      doc.title = m.title;
      $("#meta-description").setAttribute("content", m.description);
      $("#og-title").setAttribute("content", m.title);
      $("#og-description").setAttribute("content", m.description);
      $("#where-page").textContent = m.label;
      $("#where-section").textContent = "";
      $$("[data-nav]").forEach(function (a) {
        if (a.dataset.nav === page) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
      });
    }
    function show(page) {
      pages.forEach(function (p) { p.hidden = p.dataset.page !== page; });
      current = page;
      setMeta(page);
    }
    function cover() {
      return wipe.animate([{ transform: "translateY(101%)" }, { transform: "translateY(0)" }],
        { duration: 300, easing: "cubic-bezier(.6,0,.2,1)", fill: "forwards" }).finished;
    }
    function uncover() {
      wipe.animate([{ transform: "translateY(0)" }, { transform: "translateY(-101%)" }],
        { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)", fill: "forwards" });
    }
    function settle(page, initial) {
      var then = pendingThen; pendingThen = null;
      window.scrollTo(0, 0);
      hooks.forEach(function (fn) { fn(page); });
      if (then) scrollToEl(doc.getElementById(then), true);
      if (!initial) $("#main").focus({ preventScroll: true });
    }
    function go(initial) {
      var r = parse(), mine = ++token;
      if (r.page === current) {
        if (pendingThen) { scrollToEl(doc.getElementById(pendingThen)); pendingThen = null; }
        Tale.sync(r.study);
        return;
      }
      var animate = !initial && !reduced() && typeof wipe.animate === "function";
      if (!animate) { show(r.page); settle(r.page, initial); Tale.sync(r.study); return; }
      cover().then(function () {
        if (mine !== token) return;            // a newer navigation took over
        show(r.page); settle(r.page, false); Tale.sync(r.study); uncover();
      }, function () { show(r.page); settle(r.page, false); });
    }
    function init() {
      pages = $$(".page"); wipe = $("#wipe");
      window.addEventListener("hashchange", function () { go(false); });

      /* One delegated handler for every in-site link. */
      doc.addEventListener("click", function (e) {
        var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
        if (!a) return;
        if (a.id === "skip") { e.preventDefault(); $("#main").focus(); return; }
        if (a.dataset.focus) { e.preventDefault(); var f = doc.getElementById(a.dataset.focus); if (f) f.focus(); return; }
        if (a.dataset.then) pendingThen = a.dataset.then;
        if (a.dataset.prefill) Form.prefill(a.dataset.prefill);
        Menu.close();
        var target = a.getAttribute("href");
        var here = location.hash || "#home";
        if (target === here) {                // already on this page
          e.preventDefault();
          if (pendingThen) { scrollToEl(doc.getElementById(pendingThen)); pendingThen = null; }
          else window.scrollTo({ top: 0, behavior: reduced() ? "auto" : "smooth" });
        }
      });
      go(true);
    }
    return { init: init, onShow: function (fn) { hooks.push(fn); }, page: function () { return current; } };
  })();

  /* 3. MENU ---------------------------------------------------------------- */
  var Menu = (function () {
    var menu, btn, label, open = false, timer;
    function set(state) {
      if (state === open) return;
      open = state;
      clearTimeout(timer);
      btn.setAttribute("aria-expanded", String(open));
      label.textContent = open ? "Close" : "Menu";
      btn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      doc.body.classList.toggle("is-locked", open);
      $("#main").inert = open; $(".foot").inert = open;
      if (open) {
        menu.hidden = false;
        requestAnimationFrame(function () { requestAnimationFrame(function () {
          menu.classList.add("is-open");
          var first = $("a", menu); if (first) first.focus({ preventScroll: true });
        }); });
      } else {
        menu.classList.remove("is-open");
        timer = setTimeout(function () { menu.hidden = true; }, reduced() ? 0 : 600);
      }
    }
    function init() {
      menu = $("#menu"); btn = $("#menu-open"); label = $(".bar__menu-label", btn);
      btn.setAttribute("aria-label", "Open menu");
      btn.addEventListener("click", function () { set(!open); });
      doc.addEventListener("keydown", function (e) { if (e.key === "Escape" && open) { set(false); btn.focus(); } });
    }
    return { init: init, close: function () { if (open) set(false); } };
  })();

  /* 4. INTRO AND HERO ------------------------------------------------------ */
  function intro(ready) {
    var el = $("#intro"), seen = false;
    try { seen = sessionStorage.getItem("mx-intro") === "1"; } catch (e) { /* storage may be unavailable */ }
    var deep = location.hash && location.hash !== "#home";
    if (reduced() || seen || deep) { ready(); return; }

    var done = false, started = false;
    function start() { if (!started) { started = true; ready(); } }
    function finish() {
      if (done) return; done = true;
      el.hidden = true; doc.body.classList.remove("is-locked");
      doc.removeEventListener("keydown", onKey);
      try { sessionStorage.setItem("mx-intro", "1"); } catch (e) { /* ignore */ }
      start();
    }
    function onKey(e) { if (e.key === "Escape" || e.key === "Enter" || e.key === " ") finish(); }
    el.hidden = false; doc.body.classList.add("is-locked");
    el.addEventListener("animationend", function (e) { if (e.target === el) finish(); });
    el.addEventListener("click", finish);
    doc.addEventListener("keydown", onKey);
    setTimeout(start, 1250);     // hero choreography begins as the curtain lifts
    setTimeout(finish, 2600);    // safety net if animation events never fire
  }

  function hero() {
    var el = $(".hero"), grow = $("#grow"), layers = $$("[data-depth]", el);
    var pointer = null, raf = 0;
    var maxGrow = function () { return window.innerWidth < 640 ? 100 : 150; };

    /* "GROW" widens as the page scrolls: the word does what it says. */
    Frame.on(function () {
      if (pointer || reduced() || !visible(el)) return;
      var p = clamp(window.scrollY / (el.offsetHeight * 0.55), 0, 1);
      var base = Math.min(118, maxGrow() - 14);
      grow.style.setProperty("--grow", (base + (maxGrow() - base) * p).toFixed(1));
    });

    /* With a mouse, the word follows the pointer and the art shifts in layers. */
    function paint() {
      raf = 0;
      if (!pointer) return;
      grow.style.setProperty("--grow", (60 + (maxGrow() - 60) * pointer.x).toFixed(1));
      layers.forEach(function (l) {
        var d = +l.dataset.depth;
        l.style.translate = ((pointer.x - 0.5) * d).toFixed(1) + "px " + ((pointer.y - 0.5) * d).toFixed(1) + "px";
      });
    }
    el.addEventListener("pointermove", function (e) {
      if (!mqFine.matches || reduced()) return;
      var r = el.getBoundingClientRect();
      pointer = { x: clamp((e.clientX - r.left) / r.width, 0, 1), y: clamp((e.clientY - r.top) / r.height, 0, 1) };
      if (!raf) raf = requestAnimationFrame(paint);
    });
    el.addEventListener("pointerleave", function () {
      pointer = null;
      layers.forEach(function (l) { l.style.translate = ""; });
      Frame.kick();
    });
  }

  /* 5. PEN MARKS ------------------------------------------------------------
     Strikes are drawn the first time they scroll into view. */
  function penMarks() {
    var marks = $$("[data-pen]");
    if (!("IntersectionObserver" in window) || reduced()) {
      marks.forEach(function (m) { m.classList.add("is-drawn"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-drawn"); io.unobserve(en.target); }
      });
    }, { threshold: 0.4, rootMargin: "0px 0px -8% 0px" });
    marks.forEach(function (m) { io.observe(m); });
  }

  /* 6. SWITCHBOARD ----------------------------------------------------------
     Choosing a challenge patches cables to the capabilities we'd involve and
     rewrites the readout. */
  var Board = (function () {
    var panel, inn, out, svg, read, current, swapTimer;

    function cables(animate) {
      var box = panel.getBoundingClientRect();
      var jack = $('.jack[aria-pressed="true"]', inn);
      if (!box.width || !jack || !visible(svg)) return;
      var jb = jack.getBoundingClientRect();
      var x1 = jb.right - box.left - 11, y1 = jb.top + jb.height / 2 - box.top;
      svg.setAttribute("viewBox", "0 0 " + box.width + " " + box.height);
      svg.innerHTML = current.routes.map(function (key, i) {
        var s = $('.socket[data-key="' + key + '"]', out).getBoundingClientRect();
        var x2 = s.left - box.left + 11, y2 = s.top + s.height / 2 - box.top;
        var dx = x2 - x1, sag = 30 + i * 14;   // each cable hangs a little lower
        return '<path pathLength="1" d="M' + x1 + " " + y1 + " C " + (x1 + dx * 0.45) + " " + (y1 + sag) + ", " + (x2 - dx * 0.45) + " " + (y2 + sag) + ", " + x2 + " " + y2 +
          '" style="stroke-dasharray:1;stroke-dashoffset:' + (animate ? 1 : 0) + ";transition-delay:" + i * 90 + 'ms"/>';
      }).join("") + '<circle cx="' + x1 + '" cy="' + y1 + '" r="6"/>';
      if (animate) requestAnimationFrame(function () { requestAnimationFrame(function () {
        $$("path", svg).forEach(function (p) { p.style.strokeDashoffset = 0; });
      }); });
    }
    function readout() {
      var c = current;
      var names = c.routes.map(function (k) { return k + ". " + capBy(k).short; }).join(", ");
      read.innerHTML =
        '<div class="read__col"><p class="read__label">Where we’d look first</p><p class="read__text">' + esc(c.look) + "</p></div>" +
        '<div class="read__col"><p class="read__label">Where the work would likely be</p><p class="read__text">' + esc(c.work) + '</p><p class="read__label">' + esc(names) + "</p></div>" +
        '<div class="read__col"><p class="read__label">The first thing we’d ask you</p><p class="read__ask">' + esc(c.ask) + "</p></div>" +
        '<div class="read__go"><a class="btn btn--amber" href="#contact" data-prefill="' + c.id + '">Bring this one to us</a><p>A starting point only. The real answer depends on your business.</p></div>';
    }
    function select(id, animate) {
      current = D.challenges.filter(function (c) { return c.id === id; })[0] || D.challenges[0];
      $$(".jack", inn).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.id === current.id)); });
      $$(".socket", out).forEach(function (s) { s.classList.toggle("is-live", current.routes.indexOf(s.dataset.key) > -1); });
      clearTimeout(swapTimer);
      if (animate && !reduced()) {
        read.classList.add("is-swapping");
        swapTimer = setTimeout(function () { readout(); read.classList.remove("is-swapping"); }, 180);
      } else readout();
      /* wait for the pressed jack's width transition before measuring */
      setTimeout(function () { cables(animate && !reduced()); }, animate ? 60 : 0);
    }
    function init() {
      panel = $("#board"); inn = $("#board-in"); out = $("#board-out"); svg = $("#board-cables"); read = $("#board-read");
      inn.innerHTML = D.challenges.map(function (c) { return '<button type="button" class="jack" data-id="' + c.id + '" aria-pressed="false">' + esc(c.say) + "</button>"; }).join("");
      out.innerHTML = D.capabilities.map(function (c) {
        return '<li class="socket" data-key="' + c.key + '"><span class="socket__key">' + c.key + '</span><span class="socket__name">' + esc(c.title) + "</span></li>";
      }).join("");
      inn.addEventListener("click", function (e) { var b = e.target.closest(".jack"); if (b) select(b.dataset.id, true); });
      select(D.challenges[0].id, false);
      if ("ResizeObserver" in window) new ResizeObserver(function () { cables(false); }).observe(panel);
      Router.onShow(function (page) { if (page === "home") requestAnimationFrame(function () { cables(false); }); });
    }
    return { init: init };
  })();

  /* 7. CAPABILITY INDEX + SERVICES RING ------------------------------------ */
  function capabilityIndex() {
    var host = $("#caps");
    host.innerHTML = D.capabilities.map(function (c, i) {
      return '<div class="cap' + (i === 0 ? " is-open" : "") + '">' +
        '<h3 class="cap__head"><button type="button" class="cap__btn" id="cap-b-' + c.id + '" aria-expanded="' + (i === 0) + '" aria-controls="cap-p-' + c.id + '">' +
        '<span class="cap__key" aria-hidden="true">' + c.key + '</span><span class="cap__title">' + esc(c.title) + '</span><span class="cap__sign" aria-hidden="true"></span></button></h3>' +
        '<div class="cap__panel" id="cap-p-' + c.id + '" role="region" aria-labelledby="cap-b-' + c.id + '"><div class="cap__clip"><div class="cap__inner">' +
        '<p class="cap__line">' + esc(c.line) + "</p>" +
        '<p class="cap__problem"><b>The problem it answers</b>' + esc(c.problem) + "</p>" +
        '<ul class="cap__dels">' + list(c.deliverables) + "</ul>" +
        '<p class="cap__to"><a class="link" href="#what-we-do" data-then="svc-' + c.id + '">More on ' + esc(c.title.toLowerCase()) + "</a></p>" +
        "</div></div></div></div>";
    }).join("");
    host.addEventListener("click", function (e) {
      var btn = e.target.closest(".cap__btn"); if (!btn) return;
      var cap = btn.parentNode.parentNode, willOpen = !cap.classList.contains("is-open");
      $$(".cap", host).forEach(function (c) {
        var on = c === cap && willOpen;
        c.classList.toggle("is-open", on);
        $(".cap__btn", c).setAttribute("aria-expanded", String(on));
      });
    });
  }

  function ring() {
    var dial = $("#ring"), arc = $("#ring-arc"), read = $("#ring-read");
    D.capabilities.forEach(function (c, i) {
      var a = (-90 + i * 60) * Math.PI / 180;
      var b = doc.createElement("button");
      b.type = "button"; b.className = "ring__node"; b.dataset.i = i;
      b.style.setProperty("--x", (50 + 37.5 * Math.cos(a)).toFixed(2) + "%");
      b.style.setProperty("--y", (50 + 37.5 * Math.sin(a)).toFixed(2) + "%");
      b.setAttribute("aria-pressed", "false");
      b.innerHTML = "<b>" + c.key + "</b><span>" + esc(c.short) + "</span>";
      dial.appendChild(b);
    });
    function pick(i) {
      var c = D.capabilities[i], next = D.capabilities[(i + 1) % D.capabilities.length];
      $$(".ring__node", dial).forEach(function (n, k) { n.setAttribute("aria-pressed", String(k === i)); });
      arc.style.setProperty("--i", i);
      read.innerHTML = "<h3>" + c.key + ". " + esc(c.title) + '</h3><p class="lede">' + esc(c.feeds) + "</p>" +
        "<p>Hands on to " + next.key + ", " + esc(next.title.toLowerCase()) + '.</p><p><a class="link" href="#what-we-do" data-then="svc-' + c.id + '">Read about ' + esc(c.short.toLowerCase()) + "</a></p>";
    }
    dial.addEventListener("click", function (e) { var n = e.target.closest(".ring__node"); if (n) pick(+n.dataset.i); });
    pick(0);
  }

  /* 8. THE MERONIX LINE -----------------------------------------------------
     One path, drawn as you move through five panels. On a desktop with a mouse
     the section pins and vertical scroll moves the track sideways (the page
     still scrolls normally; nothing is intercepted). On touch screens and with
     reduced motion the track is an ordinary swipeable row. */
  var Line = (function () {
    var sec, pin, vp, track, svg, ghost, ink, marksG, steps, panels;
    var mqPin = window.matchMedia("(min-width: 900px) and (hover: hover) and (pointer: fine)");
    var pinned = false, travel = 0, total = 0, lut = [], P = [], active = -1;

    function build() {
      var H = svg.clientHeight, W = track.scrollWidth;
      svg.setAttribute("viewBox", "0 0 " + W + " " + H);
      P = panels.map(function (p) { return { x: p.offsetLeft, w: p.offsetWidth }; });
      var y0 = H * 0.82, d = "", i, t, damp, a = P[0], span = P[1].x - a.x;

      // 1 Understand: a tangle that settles as we learn the business
      for (i = 0; i <= 96; i++) {
        t = i / 96; damp = Math.pow(1 - t, 1.15);
        d += (i ? " L" : "M") + (a.x + span * t + 52 * Math.sin(t * Math.PI * 9) * damp).toFixed(1) + " " +
          (y0 - H * 0.3 * damp + H * 0.27 * Math.sin(t * Math.PI * 7 + 0.6) * damp).toFixed(1);
      }
      // 2 Diagnose: a straight reading, with three findings marked on it
      d += " L" + P[2].x + " " + y0;
      // 3 Design: the plan, built in deliberate steps
      var s = P[3].x - P[2].x, x = P[2].x;
      d += " H" + (x + s * 0.28) + " V" + (y0 - H * 0.09) + " H" + (x + s * 0.56) + " V" + (y0 - H * 0.18) + " H" + (x + s * 0.84) + " V" + (y0 - H * 0.27) + " H" + P[3].x;
      // 4 Execute: one confident rise
      var yE = y0 - H * 0.5;
      d += " L" + P[4].x + " " + yE;
      // 5 Improve: round once more, then up
      var e = P[4], r = Math.min(H * 0.15, e.w * 0.13), cx = e.x + e.w * 0.34, by = yE - H * 0.03;
      d += " L" + cx + " " + by + " A" + r + " " + r + " 0 1 0 " + (cx - 0.6) + " " + by + " L" + (cx + 4) + " " + by;
      var endX = e.x + e.w * 0.92, endY = H * 0.06;
      d += " L" + endX + " " + endY;
      ghost.setAttribute("d", d); ink.setAttribute("d", d);

      var labels = ["symptom", "cause", "opportunity"];
      marksG.innerHTML = [0.2, 0.5, 0.8].map(function (f, k) {
        var mx = P[1].x + (P[2].x - P[1].x) * f;
        return '<g data-x="' + mx + '"><circle cx="' + mx + '" cy="' + y0 + '" r="9"/><text x="' + (mx - 8) + '" y="' + (y0 - 22) + '">' + labels[k] + "</text></g>";
      }).join("") + '<g data-x="' + (endX - 2) + '"><circle cx="' + endX + '" cy="' + endY + '" r="11"/></g>';

      /* Lookup table: how much of the path is needed to reach a given x. */
      total = ink.getTotalLength(); lut = [];
      var maxX = -1, n = 360;
      for (i = 0; i <= n; i++) { maxX = Math.max(maxX, ink.getPointAtLength(total * i / n).x); lut.push(maxX); }
    }
    function lengthAt(x) {
      for (var i = 0; i < lut.length; i++) if (lut[i] >= x) return total * i / (lut.length - 1);
      return total;
    }
    function stickyTop() { return Math.max(0, (window.innerHeight - 900) / 2); }
    function measure() {
      if (!visible(sec)) return;
      pinned = mqPin.matches && !reduced();
      sec.classList.toggle("is-pinned", pinned);
      sec.style.height = ""; track.style.transform = "";
      if (pinned) vp.scrollLeft = 0;
      pin.style.top = pinned ? stickyTop() + "px" : "";
      build();
      travel = Math.max(0, track.scrollWidth - vp.clientWidth);
      if (pinned) sec.style.height = pin.offsetHeight + travel + "px";
      update();
    }
    function update() {
      if (!total || !visible(sec)) return;
      var off;
      if (pinned) {
        var room = sec.offsetHeight - pin.offsetHeight;
        var p = room > 0 ? clamp((stickyTop() - sec.getBoundingClientRect().top) / room, 0, 1) : 0;
        off = p * travel;
        track.style.transform = "translate3d(" + (-off).toFixed(1) + "px,0,0)";
      } else off = vp.scrollLeft;
      var prog = travel ? off / travel : 0;
      var drawX = off + vp.clientWidth * (0.62 + 0.38 * prog);
      var len = reduced() ? total : lengthAt(drawX);
      ink.style.strokeDasharray = len.toFixed(1) + " " + (total + 20);
      $$("g", marksG).forEach(function (g) { g.classList.toggle("is-off", !reduced() && +g.dataset.x > drawX); });
      var now = 0;
      P.forEach(function (pp, i) { if (pp.x - off <= vp.clientWidth * 0.45) now = i; });
      if (prog > 0.985) now = P.length - 1;
      if (now !== active) {
        active = now;
        panels.forEach(function (el, i) { el.classList.toggle("is-on", i <= now); });
        $$("button", steps).forEach(function (b, i) { if (i === now) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
      }
    }
    function goTo(i) {
      var off = clamp(P[i].x - P[0].x, 0, travel), smooth = reduced() ? "auto" : "smooth";
      if (pinned) {
        var room = sec.offsetHeight - pin.offsetHeight;
        var top = sec.getBoundingClientRect().top + window.scrollY - stickyTop();
        window.scrollTo({ top: top + (travel ? off / travel : 0) * room, behavior: smooth });
      } else vp.scrollTo({ left: off, behavior: smooth });
    }
    function init() {
      sec = $("#sec-process"); pin = $(".line__pin", sec); vp = $("#line-viewport"); track = $("#line-track"); svg = $("#line-svg");
      ghost = $(".line__ghost", svg); ink = $(".line__ink", svg); marksG = $(".line__marks", svg); steps = $("#line-steps");
      D.moves.forEach(function (m, i) {
        track.insertAdjacentHTML("beforeend", '<article class="line__panel"><span class="line__num" aria-hidden="true">' + (i + 1) + "</span><h3>" + esc(m.name) + "</h3><p>" + esc(m.text) + '</p><p class="line__note">' + esc(m.note) + "</p></article>");
        steps.insertAdjacentHTML("beforeend", '<li><button type="button" data-i="' + i + '"><b>' + (i + 1) + "</b>" + esc(m.name) + "</button></li>");
      });
      panels = $$(".line__panel", track);
      steps.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) goTo(+b.dataset.i); });
      vp.addEventListener("scroll", function () { if (!pinned) Frame.kick(); }, { passive: true });
      Frame.on(update);
      var resizeTimer;
      window.addEventListener("resize", function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(measure, 120); });
      Router.onShow(function (page) { if (page === "home") requestAnimationFrame(measure); });
      if (doc.fonts && doc.fonts.ready) doc.fonts.ready.then(measure);   // panel widths settle once fonts load
    }
    return { init: init };
  })();

  /* 9. LIVING PORTFOLIO + STORY OVERLAY ------------------------------------ */
  var Tale = (function () {
    var dlg, openId = null;

    function render(p) {
      var idx = D.projects.indexOf(p), next = D.projects[(idx + 1) % D.projects.length];
      var isConcept = p.kind === "Concept study";
      var outcomes = p.outcomes && p.outcomes.length
        ? "<ul>" + list(p.outcomes) + "</ul>"
        : "<p>None claimed. This is an illustrative scenario, so there are no results to report.</p>";
      dlg.innerHTML =
        '<article><header class="tale__top" style="--pbg:' + p.plate.bg + ";--pfg:" + p.plate.fg + '">' +
        '<button type="button" class="btn tale__close" data-close>Close</button>' +
        '<p class="tale__meta"><span class="tag">' + esc(p.kind) + "</span><span>" + (p.client ? esc(p.client) + ", " : "") + esc(p.sector) + "</span></p>" +
        '<h2 id="tale-h">' + esc(p.title) + "</h2>" +
        '<div class="tale__plate">' + visual(p) + "</div></header>" +
        '<div class="tale__cols">' +
        '<section class="tale__part tale__part--challenge"><h3>The challenge</h3><p>' + esc(p.challenge) + "</p></section>" +
        '<section class="tale__part tale__part--thinking"><h3>' + (isConcept ? "How we’d think about it" : "Strategic thinking") + "</h3><ul>" + list(p.thinking) + "</ul></section>" +
        '<section class="tale__part tale__part--work"><h3>' + (isConcept ? "The work it would involve" : "Work undertaken") + "</h3><ul>" + list(p.work) + "</ul></section>" +
        '<section class="tale__part tale__part--caps"><h3>Capabilities involved</h3><ul class="tale__caps">' +
        p.caps.map(function (k) { return "<li>" + k + ". " + esc(capBy(k).short) + "</li>"; }).join("") + "</ul></section>" +
        '<section class="tale__part tale__part--outcomes"><h3>Outcomes</h3>' + outcomes + "</section></div>" +
        '<footer class="tale__foot"><a class="btn btn--ink" href="#contact">Bring us a problem like this</a>' +
        '<a class="btn btn--line" href="#work-' + next.id + '">Next: ' + esc(next.title) + "</a></footer></article>";
    }
    function sync(id) {
      var p = id ? D.projects.filter(function (x) { return x.id === id; })[0] : null;
      if (p) {
        render(p); openId = p.id;
        if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
        dlg.scrollTop = 0;
        var c = $("[data-close]", dlg); if (c) c.focus({ preventScroll: true });
      } else if (dlg.open) { openId = null; dlg.close(); }
    }
    function init() {
      dlg = $("#tale");
      dlg.addEventListener("click", function (e) { if (e.target.closest("[data-close]")) dlg.close(); });
      /* Closing (button or Escape) returns the address to the index. */
      dlg.addEventListener("close", function () {
        if (openId && location.hash.indexOf("#work-") === 0) { openId = null; location.hash = "work"; }
      });
    }
    return { init: init, sync: sync };
  })();

  function portfolio() {
    var floater = doc.createElement("div");
    floater.className = "folio__float"; floater.setAttribute("aria-hidden", "true");
    doc.body.appendChild(floater);
    var fx = 0, fy = 0, fraf = 0;

    $$("[data-folio]").forEach(function (body) {
      var full = body.dataset.folio === "work";
      body.innerHTML = D.projects.map(function (p) {
        return '<a class="study" href="#work-' + p.id + '" data-id="' + p.id + '"' + (full ? ' style="view-transition-name:study-' + p.id + '"' : "") + ">" +
          '<span class="study__text"><span class="study__title">' + esc(p.title) + "</span>" +
          '<span class="study__meta"><span class="tag">' + esc(p.kind) + "</span><span>" + (p.client ? esc(p.client) + ", " : "") + esc(p.sector) + "</span>" +
          '<span class="study__caps" aria-hidden="true">' + p.caps.join(" ") + "</span></span></span>" +
          '<span class="study__thumb">' + visual(p) + "</span></a>";
      }).join("");

      /* Pointer: a larger plate follows the cursor over the index. */
      body.addEventListener("pointerover", function (e) {
        var row = e.target.closest(".study");
        if (!row || !mqFine.matches || body.classList.contains("is-plates")) return;
        var p = D.projects.filter(function (x) { return x.id === row.dataset.id; })[0];
        if (floater.dataset.id !== p.id) { floater.innerHTML = plate(p); floater.dataset.id = p.id; }
        floater.classList.add("is-on");
      });
      body.addEventListener("pointermove", function (e) {
        fx = e.clientX + 28; fy = e.clientY - 150;
        if (!fraf) fraf = requestAnimationFrame(function () {
          fraf = 0;
          floater.style.setProperty("--x", clamp(fx, 8, window.innerWidth - floater.offsetWidth - 20) + "px");
          floater.style.setProperty("--y", clamp(fy, 8, window.innerHeight - floater.offsetHeight - 20) + "px");
        });
      });
      body.addEventListener("pointerleave", function () { floater.classList.remove("is-on"); });
      body.addEventListener("click", function () { floater.classList.remove("is-on"); });
    });

    /* Layout switch on the work page. Uses a view transition where supported
       so each study travels to its new position. */
    var tools = $(".folio__tools"), target = $('[data-folio="work"]');
    tools.addEventListener("click", function (e) {
      var b = e.target.closest("[data-layout]"); if (!b) return;
      var apply = function () {
        target.classList.toggle("is-plates", b.dataset.layout === "plates");
        $$("[data-layout]", tools).forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      };
      if (doc.startViewTransition && !reduced()) doc.startViewTransition(apply); else apply();
    });
  }

  /* 10. CONTACT FORM --------------------------------------------------------
     INTEGRATION POINT: MERONIX.config.formEndpoint (content.js) is the Google
     Apps Script address. It answers {"ok": true} once the enquiry is saved.
     Without it the form validates, prepares the brief and says clearly that
     nothing was sent. */
  var Form = (function () {
    var form, done, errors, submit;
    var FIELDS = [
      { id: "f-name",    key: "name",    label: "Your name" },
      { id: "f-email",   key: "email",   label: "Email" },
      { id: "f-company", key: "company", label: "Company or brand" },
      { id: "f-link",    key: "link",    label: "Website or social media link" },
      { id: "f-country", key: "country", label: "Country" },
      { id: "f-industry", key: "industry", label: "Industry" },
      { id: "f-problem", key: "problem", label: "The problem" },
      { id: "f-more",    key: "more",    label: "Anything else" }
    ];
    function collect() {
      var data = {};
      FIELDS.forEach(function (f) { data[f.key] = doc.getElementById(f.id).value.trim(); });
      data.support = $$("#f-support input:checked").map(function (i) { return i.value; });
      return data;
    }
    function restore(data) {
      if (!data) return;
      FIELDS.forEach(function (f) { if (data[f.key]) doc.getElementById(f.id).value = data[f.key]; });
      $$("#f-support input").forEach(function (i) { i.checked = (data.support || []).indexOf(i.value) > -1; });
    }
    function validate(d) {
      var out = [];
      if (!d.name) out.push({ id: "f-name", msg: "Add your name so we know who we're talking to." });
      if (!d.email) out.push({ id: "f-email", msg: "Add an email address so we can reply." });
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) out.push({ id: "f-email", msg: "That email doesn't look complete. Check for a missing @ or ending, like name@company.com." });
      if (d.link && !/^(@[\w.]{2,}|(https?:\/\/)?[\w-]+(\.[\w-]+)+\S*)$/i.test(d.link)) out.push({ id: "f-link", msg: "Use a web address like yourbusiness.com, or a handle starting with @." });
      if (!d.problem) out.push({ id: "f-problem", msg: "Tell us a little about the problem. One or two sentences is enough." });
      return out;
    }
    function showErrors(list) {
      ["f-name", "f-email", "f-link", "f-problem"].forEach(function (id) {
        var input = doc.getElementById(id), box = doc.getElementById("e-" + id.slice(2));
        var hit = list.filter(function (e) { return e.id === id; })[0];
        if (hit) { input.setAttribute("aria-invalid", "true"); box.textContent = hit.msg; box.hidden = false; }
        else { input.removeAttribute("aria-invalid"); box.textContent = ""; box.hidden = true; }
      });
      if (!list.length) { errors.hidden = true; errors.innerHTML = ""; return; }
      errors.innerHTML = "<h2>" + (list.length === 1 ? "One thing needs fixing before we can prepare your brief" : list.length + " things need fixing before we can prepare your brief") + "</h2><ul>" +
        list.map(function (e) { return '<li><a href="#contact" data-focus="' + e.id + '">' + esc(e.msg) + "</a></li>"; }).join("") + "</ul>";
      errors.hidden = false; errors.focus();
    }
    function briefText(d) {
      var v = function (x) { return x || "Not given"; };
      return ["Brief for Meronix Solutions", "",
        "Name: " + v(d.name), "Company or brand: " + v(d.company), "Email: " + v(d.email),
        "Website or social link: " + v(d.link), "Country: " + v(d.country), "Industry: " + v(d.industry), "",
        "The problem", d.problem, "",
        "Support wanted", d.support.length ? d.support.map(function (s) { return "- " + s; }).join("\n") : "Not sure yet", "",
        "Anything else", v(d.more)].join("\n");
    }
    function showDone(d, state) {
      var text = briefText(d);
      var head = { sent: "Brief sent.", ready: "Your brief is ready. It has not been sent.", failed: "We couldn't send your brief." }[state];
      var status = {
        sent: "Thank you, " + esc(d.name.split(" ")[0]) + ". Your brief has gone to Meronix. A copy is below for your records.",
        ready: "This site isn't connected to an inbox yet, so nothing has left your browser. Copy the brief below and send it to Meronix directly.",
        failed: "The connection failed, so nothing was delivered. Your answers are safe below. Try again, or copy the brief and send it another way."
      }[state];
      done.innerHTML = "<h2>" + head + '</h2><p class="brief__status' + (state === "sent" ? " is-ok" : "") + '">' + status +
        (D.config.contactEmail && state !== "sent" ? " You can email it to " + esc(D.config.contactEmail) + "." : "") + "</p>" +
        '<pre class="brief__sheet" id="brief-sheet" tabindex="0" aria-label="Your brief">' + esc(text) + "</pre>" +
        '<div class="brief__actions"><button type="button" class="btn btn--ink" data-act="copy">Copy the brief</button>' +
        (state === "failed" ? '<button type="button" class="btn btn--line" data-act="retry">Try sending again</button>' : "") +
        '<button type="button" class="btn btn--line" data-act="edit">Edit my answers</button></div><p class="brief__small" id="brief-copied" role="status"></p>';
      form.hidden = true; done.hidden = false; done.focus({ preventScroll: true });
      scrollToEl(done, true);
    }
    function send(d) {
      if (!D.config.formEndpoint) { showDone(d, "ready"); return; }
      submit.disabled = true; submit.textContent = "Sending your brief";
      d.trap = doc.getElementById("f-fax").value;
      /* Apps Script only accepts posts from another site when they are plain text. */
      fetch(D.config.formEndpoint, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(d) })
        .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
        .then(function (r) { if (!r || r.ok !== true) throw new Error("Not saved"); showDone(d, "sent"); })
        .catch(function () { showDone(d, "failed"); })
        .then(function () { submit.disabled = false; submit.textContent = "Send my brief"; });
    }
    function prefill(challengeId) {
      var c = D.challenges.filter(function (x) { return x.id === challengeId; })[0];
      if (!c || !form) return;
      var box = doc.getElementById("f-problem");
      if (!box.value.trim()) box.value = c.say + " ";
      $$("#f-support input").forEach(function (i) {
        var cap = D.capabilities.filter(function (x) { return x.title === i.value; })[0];
        if (cap && c.routes.indexOf(cap.key) > -1) i.checked = true;
      });
      form.hidden = false; done.hidden = true;
    }
    function init() {
      form = $("#brief-form"); done = $("#brief-done"); errors = $("#brief-errors"); submit = $("#brief-submit");
      $("#countries").innerHTML = D.countries.map(function (c) { return '<option value="' + esc(c) + '">'; }).join("");
      $("#f-industry").insertAdjacentHTML("beforeend", D.industries.map(function (i) { return "<option>" + esc(i) + "</option>"; }).join(""));
      $("#f-support").innerHTML = D.capabilities.map(function (c) { return c.title; }).concat(["Not sure yet"]).map(function (t, i) {
        return '<label class="pick"><input type="checkbox" id="f-support-' + i + '" name="support" value="' + esc(t) + '"><span>' + esc(t) + "</span></label>";
      }).join("");
      if (D.config.formEndpoint) submit.textContent = "Send my brief";
      else $("#brief-small").textContent = "This form isn't connected to an inbox yet. You'll get a finished brief to copy and send yourself. ";

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var d = collect(), list = validate(d);
        showErrors(list);
        if (!list.length) send(d);
      });
      /* Clear a field's error as soon as it is corrected. */
      form.addEventListener("input", function (e) {
        if (e.target.getAttribute && e.target.getAttribute("aria-invalid") === "true") {
          var still = validate(collect()).filter(function (x) { return x.id === e.target.id; });
          if (!still.length) { e.target.removeAttribute("aria-invalid"); var b = doc.getElementById("e-" + e.target.id.slice(2)); b.hidden = true; b.textContent = ""; }
        }
      });
      done.addEventListener("click", function (e) {
        var b = e.target.closest("[data-act]"); if (!b) return;
        if (b.dataset.act === "edit") { done.hidden = true; form.hidden = false; doc.getElementById("f-name").focus(); }
        if (b.dataset.act === "retry") { done.hidden = true; form.hidden = false; send(collect()); }
        if (b.dataset.act === "copy") {
          var sheet = $("#brief-sheet"), note = $("#brief-copied");
          var fallback = function () {
            var range = doc.createRange(); range.selectNodeContents(sheet);
            var sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
            note.textContent = "The brief is selected. Press Ctrl or Cmd and C to copy it.";
          };
          try {
            navigator.clipboard.writeText(sheet.textContent).then(function () { note.textContent = "Copied the brief."; }, fallback);
          } catch (err) { fallback(); }
        }
      });

      /* Keep answers across a live update of the page (Claude artifact viewer). */
      var hot = window.claude && window.claude.hot;
      if (hot) { try { if (hot.snapshot) hot.snapshot(function () { return { form: collect() }; }); if (hot.data && hot.data.form) restore(hot.data.form); } catch (err) { /* optional */ } }
    }
    return { init: init, prefill: prefill };
  })();

  /* 11. SMALL TOUCHES ------------------------------------------------------ */

  /* Primary buttons lean toward the pointer. Mouse only. */
  function magnetic() {
    $$("[data-magnetic]").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        if (!mqFine.matches || reduced()) return;
        var r = b.getBoundingClientRect();
        b.style.transform = "translate(" + ((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1) + "px," + ((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  /* Footer wordmark: each letter widens as the pointer nears it. */
  function footerWord() {
    var word = $("#foot-word"), letters = $$("span", word), raf = 0, px = 0;
    word.addEventListener("pointermove", function (e) {
      if (!mqFine.matches || reduced()) return;
      px = e.clientX;
      if (!raf) raf = requestAnimationFrame(function () {
        raf = 0;
        letters.forEach(function (l) {
          var r = l.getBoundingClientRect();
          var dist = Math.abs(px - (r.left + r.width / 2)) / window.innerWidth;
          l.style.setProperty("--w", (58 + 92 * Math.pow(1 - clamp(dist * 2.4, 0, 1), 2)).toFixed(0) + "%");
        });
      });
    });
    word.addEventListener("pointerleave", function () { letters.forEach(function (l) { l.style.removeProperty("--w"); }); });
  }

  /* Top bar label: which section of the current page is on screen. */
  function sectionLabel() {
    if (!("IntersectionObserver" in window)) return;
    var out = $("#where-section");
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) out.textContent = en.target.dataset.section || ""; });
    }, { rootMargin: "-40% 0px -55% 0px" });
    $$("[data-section]").forEach(function (s) { io.observe(s); });
  }

  /* Approach page: the rail fills as the stages are read. */
  function stagesRail() {
    var fill = $("#stages-fill"), listEl = $("#stages");
    Frame.on(function () {
      if (!visible(listEl)) return;
      if (reduced()) { fill.style.setProperty("--p", 1); return; }
      var r = listEl.getBoundingClientRect();
      fill.style.setProperty("--p", clamp((window.innerHeight * 0.6 - r.top) / r.height, 0, 1).toFixed(3));
    });
    Router.onShow(function (page) { if (page === "approach") Frame.kick(); });
  }

  /* BOOT -------------------------------------------------------------------- */
  function boot() {
    renderStatic();
    capabilityIndex();
    ring();
    Menu.init();
    Tale.init();
    Form.init();
    Board.init();
    Line.init();
    portfolio();
    stagesRail();
    Router.init();
    hero();
    magnetic();
    footerWord();
    sectionLabel();
    intro(function () {
      doc.body.classList.add("is-ready");
      penMarks();
    });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", boot); else boot();
})();
