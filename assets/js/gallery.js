(function () {
  "use strict";

  var CODE = "https://github.com/Ruben-Vardanyan/MyLibrary/tree/master/projects/";
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  var TYPES = [
    ["all", "All"],
    ["games", "Games"],
    ["ui", "Interface pieces"],
    ["sites", "Sites and apps"],
    ["old", "Old versions of this site"]
  ];
  var notes = window.YEAR_NOTES || {};

  // ---------- data ----------

  // Oldest first, so the numbers follow the order things were made.
  var projects = (window.PROJECTS || []).slice().sort(function (a, b) {
    return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
  });
  projects.forEach(function (p, i) {
    p.no = i + 1;
    p.year = Number(p.date.slice(0, 4));
    var typeName = (TYPES.filter(function (t) { return t[0] === p.type; })[0] || ["", ""])[1];
    p.haystack = [p.name, p.folder, p.description, p.note || "", p.tags.join(" "), p.year, typeName]
      .join(" ").toLowerCase();
  });

  var years = [];
  projects.forEach(function (p) { if (years.indexOf(p.year) === -1) years.push(p.year); });

  // ---------- helpers ----------

  function $(id) { return document.getElementById(id); }

  function el(tag, attrs, kids) {
    var n = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return n;
  }

  function pad(n) { return n < 10 ? "0" + n : String(n); }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  var toc = $("toc-list");
  var main = $("chapters");
  var typeBox = $("types");
  var search = $("q");
  var status = $("status");
  var empty = $("empty");

  // ---------- cards ----------

  function entry(p) {
    var demo = "projects/" + p.folder + "/index.html"; // explicit file, so it also opens from disk
    var img = el("img", { src: "assets/shots/" + p.folder + ".webp", alt: "", width: "960", height: "600", loading: "lazy", decoding: "async" });
    var shot = el("a", { "class": "shot", href: demo, tabindex: "-1", "aria-hidden": "true" }, [img, el("i", { text: pad(p.no) })]);
    // fade each screenshot in once it has loaded
    function loaded() { shot.classList.add("loaded"); }
    if (img.complete && img.naturalWidth) loaded(); else img.addEventListener("load", loaded);
    img.addEventListener("error", loaded);

    var card = el("article", { "class": "entry" + (p.type === "old" ? " old" : "") }, [
      shot,
      el("h4", {}, [p.name, p.note ? el("small", { text: p.note }) : null]),
      el("div", { "class": "about" }, [
        el("p", { text: p.description }),
        el("p", { "class": "tech", text: p.tags.join(", ") })
      ]),
      el("div", { "class": "act" }, [
        el("a", { "class": "btn", href: demo, text: p.type === "games" ? "Play" : "Open", "aria-label": (p.type === "games" ? "Play " : "Open ") + p.name }),
        el("a", { "class": "code", href: CODE + p.folder, target: "_blank", rel: "noopener", text: "Code", "aria-label": "Code for " + p.name })
      ])
    ]);
    p.card = card;
    return card;
  }

  var chapters = {};
  years.slice().reverse().forEach(function (y) {
    var items = projects.filter(function (p) { return p.year === y; }).reverse();
    var grid = el("div", { "class": "grid" }, items.map(entry));
    var section = el("section", { "class": "ch", id: "y" + y, "aria-labelledby": "h" + y }, [
      el("header", {}, [
        el("span", { "class": "num", text: "Chapter " + ROMAN[years.indexOf(y)] }),
        el("h3", { id: "h" + y, text: String(y) }),
        el("span", { "class": "note", text: notes[y] || "" })
      ]),
      grid
    ]);
    main.insertBefore(section, empty);

    var count = el("small", { text: plural(items.length, "project", "projects") });
    var link = el("a", { href: "#y" + y, "data-year": String(y) }, [el("b", { text: String(y) }), count]);
    var li = el("li", {}, [link]);
    toc.appendChild(li);

    chapters[y] = { section: section, grid: grid, items: items, li: li, count: count };
  });

  // ---------- type filter ----------

  var state = { q: "", type: "all" };

  TYPES.forEach(function (t) {
    var n = t[0] === "all" ? projects.length : projects.filter(function (p) { return p.type === t[0]; }).length;
    var b = el("button", { type: "button", "data-type": t[0], "aria-pressed": String(t[0] === "all") }, [
      el("span", { text: t[1] }), el("small", { text: String(n) })
    ]);
    b.addEventListener("click", function () {
      state.type = t[0];
      typeBox.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      apply();
    });
    typeBox.appendChild(b);
  });

  // ---------- search + filter ----------

  function apply() {
    var words = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    var shown = 0;

    years.forEach(function (y) {
      var ch = chapters[y];
      var visible = 0;
      ch.items.forEach(function (p) {
        var ok = (state.type === "all" || p.type === state.type) &&
          words.every(function (w) { return p.haystack.indexOf(w) !== -1; });
        p.card.hidden = !ok;
        if (ok) visible++;
      });
      shown += visible;
      ch.section.hidden = visible === 0;
      ch.li.hidden = visible === 0;
      ch.grid.classList.toggle("solo", visible === 1);
      ch.count.textContent = visible === ch.items.length
        ? plural(visible, "project", "projects")
        : visible + " of " + ch.items.length;
    });

    var filtered = words.length > 0 || state.type !== "all";
    status.textContent = filtered && shown > 0 ? "Showing " + shown + " of " + projects.length + "." : "";
    empty.hidden = shown !== 0;
    if (shown === 0) {
      $("empty-text").textContent = state.q.trim()
        ? "Nothing matches “" + state.q.trim() + "”" + (state.type !== "all" ? " in this type." : ".")
        : "Nothing here.";
    }
    $("clear").hidden = !filtered;
    current = null;
    sync();
  }

  var timer;
  search.addEventListener("input", function () {
    clearTimeout(timer);
    timer = setTimeout(function () { state.q = search.value; apply(); }, 120);
  });
  search.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && search.value) { search.value = ""; state.q = ""; apply(); }
  });
  // "/" jumps to the search box, like on GitHub
  document.addEventListener("keydown", function (e) {
    var tag = document.activeElement ? document.activeElement.tagName : "";
    if (e.key === "/" && !/input|textarea|select/i.test(tag)) {
      e.preventDefault();
      search.focus();
    }
  });

  function clearAll() {
    search.value = "";
    state.q = "";
    state.type = "all";
    typeBox.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-type") === "all")); });
    apply();
  }
  $("clear").addEventListener("click", clearAll);
  $("empty-clear").addEventListener("click", function () { clearAll(); search.focus(); });

  // ---------- contents marker ----------

  var links = toc.querySelectorAll("a");
  var marker = el("li", { "class": "toc-mark", "aria-hidden": "true" });
  toc.appendChild(marker);
  var wide = window.matchMedia("(min-width: 980px)");
  var current = null;

  function place() {
    var a = toc.querySelector("a.on");
    marker.style.opacity = a ? "1" : "0";
    if (!a) return;
    if (wide.matches) {
      marker.style.width = "";
      marker.style.height = a.offsetHeight + "px";
      marker.style.transform = "translateY(" + a.offsetTop + "px)";
    } else {
      var b = a.querySelector("b");
      marker.style.height = "";
      marker.style.width = b.offsetWidth + "px";
      marker.style.transform = "translateX(" + b.offsetLeft + "px)";
    }
  }

  function mark(y) {
    if (y === current) return;
    current = y;
    links.forEach(function (a) {
      var on = a.getAttribute("data-year") === y;
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    place();
    var a = toc.querySelector("a.on");
    if (a && toc.scrollWidth > toc.clientWidth) toc.scrollTo({ left: a.offsetLeft - 8, behavior: "smooth" });
  }

  // the first chapter still on screen below the sticky bar
  function sync() {
    var first = null;
    years.slice().reverse().some(function (y) {
      var s = chapters[y].section;
      if (s.hidden) return false;
      if (s.getBoundingClientRect().bottom > 90) { first = String(y); return true; }
      return false;
    });
    if (first) { mark(first); return; }
    current = null;
    links.forEach(function (a) { a.classList.remove("on"); a.removeAttribute("aria-current"); });
    place();
  }

  var lockUntil = 0;
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      lockUntil = Date.now() + 1200;
      mark(a.getAttribute("data-year"));
    });
  });

  var ticking = false;
  window.addEventListener("scroll", function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      if (Date.now() < lockUntil) return;
      sync();
    });
  }, { passive: true });
  window.addEventListener("resize", place);

  // ---------- grid / list view ----------

  var views = $("views");
  function setView(v) {
    document.body.classList.toggle("is-list", v === "list");
    views.querySelectorAll("button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-view") === v)); });
    try { localStorage.setItem("mylibrary-view", v); } catch (e) { /* storage off */ }
    sync();
    place();
  }
  views.querySelectorAll("button").forEach(function (b) {
    b.addEventListener("click", function () { setView(b.getAttribute("data-view")); });
  });
  var savedView = "grid";
  try { savedView = localStorage.getItem("mylibrary-view") === "list" ? "list" : "grid"; } catch (e) { /* storage off */ }

  // ---------- start ----------

  setView(savedView);
  apply();
  requestAnimationFrame(function () { marker.classList.add("ready"); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

  $("year-now").textContent = new Date().getFullYear();

  // ---------- loading screen ----------
  // Waits for the fonts (so the title never flickers) and the first screenshots.
  // The green line draws once the wordmark appears; the page is revealed when it has finished.
  var loader = $("loader");
  if (loader) {
    var firstImgs = Array.prototype.slice.call(main.querySelectorAll(".shot img"), 0, 3);
    // This script runs after the font stylesheets have loaded, so the fonts can be requested directly.
    // The wordmark stays hidden until they are in (or 2.5 s pass on a slow or offline connection).
    var fontsAt = null;
    var fonts = new Promise(function (done) {
      var ok = function () {
        if (fontsAt) return;
        fontsAt = Date.now();
        document.documentElement.classList.add("fonts-in");
        done();
      };
      if (!document.fonts || !document.fonts.load) return ok();
      Promise.all([
        document.fonts.load('400 1em "Fjalla One"', "MyLibrary"),
        document.fonts.load('400 1em "Poppins"')
      ]).then(ok, ok);
      setTimeout(ok, 2500);
    });
    var waits = firstImgs.map(function (img) {
      return img.complete ? Promise.resolve() : new Promise(function (r) {
        img.addEventListener("load", r);
        img.addEventListener("error", r);
      });
    });
    waits.push(fonts);
    var done = false;
    var finish = function () {
      if (done) return;
      done = true;
      var drawn = fontsAt ? Date.now() - fontsAt : 500;
      setTimeout(function () {
        loader.classList.add("gone");
        document.documentElement.classList.remove("loading");
        place();
        setTimeout(function () { if (loader.parentNode) loader.parentNode.removeChild(loader); }, 600);
      }, Math.max(0, 550 - drawn));
    };
    Promise.all(waits).then(finish, finish);
    setTimeout(finish, 3200); // never hold the page longer than this
  }
})();