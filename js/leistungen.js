/*
 * Seite "Leistungen": baut Kategorien und Pakete aus js/leistungen-daten.js.
 * Kategorie antippen → darunter erscheinen nur deren Pakete.
 * "Paket anfragen" wählt Kategorie und Paket im Formular weiter unten aus (js/kontakt.js).
 * Ein Link wie leistungen.html#automotive öffnet direkt die passende Kategorie.
 */
(function () {
  "use strict";

  var box = document.querySelector("[data-offers]");
  var data = window.LEISTUNGEN;
  if (!box || !data || !data.kategorien) return;

  var ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  var hasForm = !!document.querySelector("[data-contact-form]");

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else if (key === "html") node.innerHTML = attrs[key];
      else node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }

  function two(n) {
    return (n < 10 ? "0" : "") + n;
  }

  // Link zur Anfrage: auf dieser Seite zum Formular unten, sonst zur Startseite
  function requestLink(label, kategorie, paket, className) {
    var href = hasForm
      ? "#kontakt"
      : "index.html?art=" + encodeURIComponent(kategorie.id) + (paket ? "&paket=" + encodeURIComponent(paket) : "") + "#kontakt";
    var link = el("a", { class: className, href: href, html: label + " " + ARROW });
    link.addEventListener("click", function () {
      if (!hasForm) return;
      document.dispatchEvent(new CustomEvent("anfrage:waehlen", { detail: { kategorie: kategorie.id, paket: paket || "" } }));
    });
    return link;
  }

  /* ---------- Aufbau ---------- */
  var entries = data.kategorien.slice();
  if (data.extras && data.extras.length) entries.push({ id: "extras", titel: "Extras", isExtras: true });

  var tabList = el("nav", { class: "offer-tabs reveal", role: "tablist", "aria-label": "Kategorie wählen" });
  var tabs = [];
  var panels = [];

  entries.forEach(function (entry, index) {
    var tab = el("a", {
      class: "offer-tab",
      role: "tab",
      id: "tab-" + entry.id,
      href: "#" + entry.id,
      "aria-controls": entry.id,
      "aria-selected": "false",
    }, [el("span", { class: "offer-tab-num", text: two(index + 1) }), entry.titel]);
    tabList.appendChild(tab);
    tabs.push(tab);

    var panel = el("div", { class: "offer-panel", id: entry.id, role: "tabpanel", "aria-labelledby": "tab-" + entry.id, tabindex: "-1" });
    panel.appendChild(
      el("div", { class: "offer-head" }, [
        el("span", { class: "offer-num", text: two(index + 1) }),
        el("h2", { text: entry.titel }),
        el("p", { text: entry.isExtras ? "Zu jedem Paket dazubuchbar." : entry.text }),
      ])
    );

    if (entry.isExtras) {
      var list = el("dl", { class: "extras" });
      data.extras.forEach(function (extra, i) {
        var row = el("div", { class: "extra" }, [el("dt", { text: extra.name }), el("dd", { text: extra.text || "" })]);
        row.style.setProperty("--i", i);
        list.appendChild(row);
      });
      panel.appendChild(list);
    } else {
      var pakete = entry.pakete || [];
      var grid = el("div", { class: "packages" + (pakete.length === 2 ? " is-two" : "") });
      pakete.forEach(function (paket, i) {
        var tagText = paket.beliebt ? paket.tag || "Beliebt" : paket.tag;
        var card = el("article", { class: "package" + (paket.beliebt ? " is-hot" : "") }, [
          tagText ? el("span", { class: "package-tag", text: tagText }) : null,
          el("h3", { text: paket.name }),
          el("ul", {}, (paket.punkte || []).map(function (punkt) {
            return el("li", { text: punkt });
          })),
          requestLink("Paket anfragen", entry, paket.name, "btn " + (paket.beliebt ? "btn-primary" : "btn-ghost") + " btn-small package-cta"),
        ]);
        card.style.setProperty("--i", i);
        grid.appendChild(card);
      });
      panel.appendChild(grid);
      if (entry.hinweis) panel.appendChild(el("p", { class: "offer-note", text: entry.hinweis }));
      panel.appendChild(
        el("p", { class: "offer-more" }, ["Nicht das Richtige dabei? ", requestLink("Schreib mir, wir finden dein Angebot", entry, "", "text-cta")])
      );
    }
    panels.push(panel);
  });

  box.replaceChildren(tabList);
  panels.forEach(function (panel) {
    box.appendChild(panel);
  });
  box.classList.add("is-tabbed");

  /* ---------- Anfrage-Button unten am Handy ---------- */
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var sticky = document.querySelector("[data-sticky-cta]");
  var stickyText = document.querySelector("[data-sticky-text]");
  var current = 0;
  if (sticky) {
    sticky.addEventListener("click", function () {
      var entry = entries[current];
      if (hasForm && entry && !entry.isExtras) {
        document.dispatchEvent(new CustomEvent("anfrage:waehlen", { detail: { kategorie: entry.id, paket: "" } }));
      }
    });
  }
  if (sticky && "IntersectionObserver" in window) {
    var inOffers = false;
    var atForm = false;
    var update = function () {
      sticky.hidden = false;
      sticky.classList.toggle("is-visible", inOffers && !atForm && window.scrollY > 160);
    };
    window.addEventListener("scroll", update, { passive: true });
    new IntersectionObserver(function (items) {
      inOffers = items[0].isIntersecting;
      update();
    }, { rootMargin: "-30% 0px 0px 0px" }).observe(box);
    var formSection = document.getElementById("kontakt");
    if (formSection) {
      new IntersectionObserver(function (items) {
        atForm = items[0].isIntersecting;
        update();
      }).observe(formSection);
    }
  }

  /* ---------- Kategorie wählen ---------- */
  function select(index, options) {
    options = options || {};
    current = index;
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
    if (sticky) {
      var entry = entries[index];
      stickyText.textContent = entry.isExtras ? "Unverbindlich anfragen" : entry.anfrage || entry.titel + " anfragen";
      if (!hasForm && !entry.isExtras) sticky.href = "index.html?art=" + encodeURIComponent(entry.id) + "#kontakt";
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
  // auch "Pakete vergleichen" im Formular nutzt #kategorie
  window.addEventListener("hashchange", function () {
    var i = indexFromHash();
    if (i >= 0) select(i, { scroll: true });
  });
  // Links im Formular zu #kategorie: Kategorien zeigen, auch wenn es schon die aktuelle ist
  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("[data-paket-link]");
    if (!link) return;
    var id = (link.getAttribute("href") || "").replace(/^#/, "");
    for (var i = 0; i < panels.length; i++) {
      if (panels[i].id === id) {
        event.preventDefault();
        select(i, { updateHash: true });
        box.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "start" });
        return;
      }
    }
  });
})();
