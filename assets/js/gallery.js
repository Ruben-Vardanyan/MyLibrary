(function () {
  "use strict";

  var CODE = "https://github.com/Ruben-Vardanyan/MyLibrary/tree/master/projects/";
  var ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];
  var notes = window.YEAR_NOTES || {};

  // Oldest first, so the numbers follow the order things were made.
  var projects = (window.PROJECTS || []).slice().sort(function (a, b) {
    return a.date < b.date ? -1 : a.date > b.date ? 1 : 0;
  });
  projects.forEach(function (p, i) {
    p.no = i + 1;
    p.year = Number(p.date.slice(0, 4));
  });

  var years = [];
  projects.forEach(function (p) { if (years.indexOf(p.year) === -1) years.push(p.year); });
  // years is oldest first; chapter numbers come from that order, then we show the newest first.

  var toc = document.getElementById("toc-list");
  var main = document.getElementById("chapters");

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

  function entry(p) {
    var demo = "projects/" + p.folder + "/";
    return el("article", { "class": "entry" + (p.old ? " old" : "") }, [
      el("a", { "class": "shot", href: demo, tabindex: "-1", "aria-hidden": "true" }, [
        el("img", { src: "assets/shots/" + p.folder + ".webp", alt: "", width: "960", height: "600", loading: "lazy", decoding: "async" }),
        el("i", { text: pad(p.no) })
      ]),
      el("h4", {}, [p.name, p.note ? el("small", { text: p.note }) : null]),
      el("div", { "class": "about" }, [el("p", { text: p.description }), el("p", { "class": "tech", text: p.tags.join(", ") })]),
      el("div", { "class": "act" }, [
        el("a", { "class": "btn", href: demo, text: p.game ? "Play" : "Open", "aria-label": (p.game ? "Play " : "Open ") + p.name }),
        el("a", { "class": "code", href: CODE + p.folder, target: "_blank", rel: "noopener", text: "Code", "aria-label": "Code for " + p.name })
      ])
    ]);
  }

  years.slice().reverse().forEach(function (y) {
    var items = projects.filter(function (p) { return p.year === y; }).reverse();
    var chapter = ROMAN[years.indexOf(y)];
    var count = items.length + (items.length === 1 ? " project" : " projects");

    main.appendChild(el("section", { "class": "ch", id: "y" + y, "aria-labelledby": "h" + y }, [
      el("header", {}, [
        el("span", { "class": "num", text: "Chapter " + chapter }),
        el("h3", { id: "h" + y, text: String(y) }),
        el("span", { "class": "note", text: notes[y] || "" })
      ]),
      el("div", { "class": items.length === 1 ? "grid solo" : "grid" }, items.map(entry))
    ]));

    toc.appendChild(el("li", {}, [
      el("a", { href: "#y" + y, "data-year": String(y) }, [el("b", { text: String(y) }), el("small", { text: count })])
    ]));
  });

  // Mark the chapter being read in the contents list.
  // One marker element slides between years instead of each row switching its own border.
  var links = toc.querySelectorAll("a");
  var marker = el("li", { "class": "toc-mark", "aria-hidden": "true" });
  toc.appendChild(marker);
  var wide = window.matchMedia("(min-width: 980px)");
  var current = null;

  function place() {
    var a = toc.querySelector("a.on");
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
    // keep the active year in view in the phone strip
    var a = toc.querySelector("a.on");
    if (a && toc.scrollWidth > toc.clientWidth) {
      toc.scrollTo({ left: a.offsetLeft - 8, behavior: "smooth" });
    }
  }

  if (links.length) {
    mark(links[0].getAttribute("data-year"));
    // first placement without animation, then turn the slide on
    requestAnimationFrame(function () { marker.classList.add("ready"); });
  }
  window.addEventListener("resize", place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);

  // When a year is clicked, go straight to it instead of flicking through every chapter on the way.
  var lockUntil = 0;
  links.forEach(function (a) {
    a.addEventListener("click", function () {
      lockUntil = Date.now() + 1200;
      mark(a.getAttribute("data-year"));
    });
  });

  if ("IntersectionObserver" in window) {
    var visible = {};
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) { visible[e.target.id] = e.isIntersecting; });
      if (Date.now() < lockUntil) return;
      var first = Array.prototype.find.call(main.children, function (s) { return visible[s.id]; });
      if (first) mark(first.id.slice(1));
    }, { rootMargin: "-70px 0px -55% 0px" });
    Array.prototype.forEach.call(main.children, function (s) { io.observe(s); });
    // after a click-scroll ends, sync with whatever is on screen
    window.addEventListener("scroll", function () {
      if (lockUntil && Date.now() >= lockUntil) {
        lockUntil = 0;
        var first = Array.prototype.find.call(main.children, function (s) { return visible[s.id]; });
        if (first) mark(first.id.slice(1));
      }
    }, { passive: true });
  }

  document.getElementById("year-now").textContent = new Date().getFullYear();
})();
