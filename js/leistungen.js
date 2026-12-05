/*
 * Leistungen-Seite: Kategorie antippen, darunter erscheinen nur deren Pakete.
 * Ohne JavaScript stehen alle Kategorien untereinander (die Links springen dorthin).
 * Ein Link wie leistungen.html#automotive öffnet direkt die passende Kategorie.
 */
(function () {
  "use strict";

  var box = document.querySelector("[data-offers]");
  if (!box) return;
  var tabs = Array.prototype.slice.call(box.querySelectorAll('[role="tab"]'));
  var panels = tabs.map(function (tab) {
    return document.getElementById(tab.getAttribute("aria-controls"));
  });
  if (!tabs.length || panels.indexOf(null) !== -1) return;
  box.classList.add("is-tabbed");
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Anfrage-Button unten am Handy: sichtbar, solange man bei den Paketen ist
  var sticky = document.querySelector("[data-sticky-cta]");
  var stickyText = document.querySelector("[data-sticky-text]");
  if (sticky && "IntersectionObserver" in window) {
    var inOffers = false;
    var atEnd = false;
    var update = function () {
      sticky.hidden = false;
      sticky.classList.toggle("is-visible", inOffers && !atEnd && window.scrollY > 160);
    };
    window.addEventListener("scroll", update, { passive: true });
    new IntersectionObserver(function (entries) {
      inOffers = entries[0].isIntersecting;
      update();
    }, { rootMargin: "-30% 0px 0px 0px" }).observe(box);
    var endBand = document.querySelector(".cta-band");
    if (endBand) {
      new IntersectionObserver(function (entries) {
        atEnd = entries[0].isIntersecting;
        update();
      }).observe(endBand);
    }
  }

  function select(index, options) {
    options = options || {};
    tabs.forEach(function (tab, i) {
      var active = i === index;
      tab.setAttribute("aria-selected", active ? "true" : "false");
      tab.tabIndex = active ? 0 : -1;
      panels[i].hidden = !active;
    });
    var panel = panels[index];
    // Pakete gleiten nacheinander herein
    panel.classList.remove("is-entering");
    void panel.offsetWidth;
    panel.classList.add("is-entering");
    // mitlaufender Button am Handy passt sich der Kategorie an
    if (sticky) {
      sticky.href = tabs[index].getAttribute("data-cta-href") || "index.html#kontakt";
      stickyText.textContent = tabs[index].getAttribute("data-cta-text") || "Unverbindlich anfragen";
    }
    if (options.updateHash) history.replaceState(null, "", "#" + panel.id);
    // war man weiter unten, zurück zu den Kategorien
    if (options.scroll && box.getBoundingClientRect().top < 0) {
      box.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
    }
    if (options.focusTab) tabs[index].focus();
  }

  function indexFromHash() {
    var id = decodeURIComponent(location.hash.slice(1));
    for (var i = 0; i < panels.length; i++) if (panels[i].id === id) return i;
    return -1;
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function (event) {
      event.preventDefault();
      select(i, { updateHash: true, scroll: true });
    });
    // Pfeiltasten wechseln zwischen den Kategorien
    tab.addEventListener("keydown", function (event) {
      var keys = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 };
      if (!(event.key in keys)) return;
      event.preventDefault();
      select((keys[event.key] + tabs.length) % tabs.length, { updateHash: true, focusTab: true });
    });
  });

  var start = indexFromHash();
  select(start < 0 ? 0 : start);
  if (start >= 0) {
    // direkt verlinkt (z. B. #automotive): Kategorien oben im Bild zeigen
    setTimeout(function () {
      box.scrollIntoView({ block: "start" });
    }, 0);
  }
  window.addEventListener("hashchange", function () {
    var i = indexFromHash();
    if (i >= 0) select(i, { scroll: true });
  });
})();
