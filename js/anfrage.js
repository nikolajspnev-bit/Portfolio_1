/*
 * ANFRAGE-ASSISTENT
 * =================
 * Statt eines langen Formulars: in kurzen Schritten zur Anfrage.
 *   1. Was planst du?      (Kacheln, eine pro Kategorie)
 *   2. Welches Paket?      (Pakete der Kategorie, "Weiß ich noch nicht")
 *   3. Noch Extras dazu?   (antippen)
 *   4. Wann und wo?        (optional)
 *   5. Wie erreiche ich dich? (Name, E-Mail, …) → Anfrage senden
 *
 * Kategorien, Pakete und Extras kommen aus js/leistungen-daten.js.
 * Die Anfrage geht an die Adresse in js/config.js → kontakt.formEndpoint:
 *   - Google Apps Script in deinem Google-Konto (tools/google-anfragen/): Mail von deinem Gmail,
 *     Eintrag in Notion und in einer Google-Tabelle
 *   - oder FormSubmit (formsubmit.co) als Ausweichlösung
 * Klappt das Senden nicht, bietet der Assistent die Anfrage per E-Mail (mailto) an.
 *
 * Öffnen:
 *   - jedes Element mit data-anfrage, optional mit
 *       data-anfrage-kategorie="automotive"  data-anfrage-paket="Classic"  data-anfrage-extra="Analoger Kleinbildfilm"
 *   - Kacheln in einem Element mit data-anfrage-tiles (z. B. auf der Startseite)
 *   - Link mit ?art=automotive (&paket=Classic) oder #anfrage
 */
(function () {
  "use strict";

  var data = window.LEISTUNGEN || { kategorien: [], extras: [] };
  var KATEGORIEN = (data.kategorien || []).slice();
  var EXTRAS = (data.extras || []).filter(function (extra) { return extra.waehlbar; });
  var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.kontakt) || {};
  var toEmail = cfg.email || "nikolajtry.media@gmail.com";
  var endpoint = cfg.formEndpoint || "";
  var OFFEN = "Weiß ich noch nicht";
  // "Nicht das Richtige dabei?" auf der Leistungen-Seite: ohne Paket und Extras direkt zu Termin und Ort
  var EIGENES = "Individuelles Angebot";
  var calm = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var SONSTIGES = { id: "sonstiges", titel: "Sonstiges" };
  // ältere Links (?art=portrait …) weiter verstehen
  var ALTE_ARTEN = { portrait: "portraits", event: "events", produkt: "produktbilder", unternehmen: "business", "social-media": "social-video" };

  var SVG = function (path, extra) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (extra || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + path + "</svg>";
  };
  var ICONS = {
    back: SVG('<path d="M19 12H5M11 18l-6-6 6-6"/>'),
    close: SVG('<path d="M18 6 6 18M6 6l12 12"/>'),
    arrow: SVG('<path d="M5 12h14M13 6l6 6-6 6"/>'),
    check: SVG('<path d="M20 6 9 17l-5-5"/>', 2.6),
    mail: SVG('<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/>'),
    edit: SVG('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>'),
    // Symbole für Kategorien ohne eigenes Foto
    events: SVG('<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>', 1.6),
    hochzeiten: SVG('<circle cx="9" cy="14" r="5"/><circle cx="15" cy="14" r="5"/><path d="m10 4 2 3 2-3"/>', 1.6),
    produktbilder: SVG('<path d="M21 8 12 3 3 8v8l9 5 9-5Z"/><path d="m3 8 9 5 9-5M12 13v8"/>', 1.6),
    sonstiges: SVG('<path d="M12 5v14M5 12h14"/>', 1.6),
    fotobox: SVG('<rect x="5" y="2" width="14" height="13" rx="2"/><circle cx="12" cy="8.5" r="3"/><path d="M12 15v4M8 22l4-3 4 3"/>', 1.6),
    kamera: SVG('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>', 1.6),
  };

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      if (key === "text") node.textContent = attrs[key];
      else if (key === "html") node.innerHTML = attrs[key];
      else if (attrs[key] !== null && attrs[key] !== undefined) node.setAttribute(key, attrs[key]);
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(typeof child === "string" ? document.createTextNode(child) : child);
    });
    return node;
  }
  function two(n) {
    return (n < 10 ? "0" : "") + n;
  }
  function findKategorie(id) {
    if (id === "sonstiges") return SONSTIGES;
    for (var i = 0; i < KATEGORIEN.length; i++) if (KATEGORIEN[i].id === id) return KATEGORIEN[i];
    return null;
  }
  function hasPakete(id) {
    var k = findKategorie(id);
    return !!(k && k.pakete && k.pakete.length);
  }

  /* ---------- Kacheln (im Assistenten und auf der Seite) ---------- */
  function tile(kategorie, index, onPick) {
    var media = kategorie.bild
      ? el("img", { src: kategorie.bild, alt: "", loading: "lazy", decoding: "async" })
      : el("span", { class: "a-tile-icon", html: ICONS[kategorie.id] || ICONS.kamera });
    var button = el("button", { type: "button", class: "a-tile" + (kategorie.bild ? "" : " is-icon"), "data-kat": kategorie.id, "aria-pressed": "false" }, [
      media,
      el("span", { class: "a-tile-num", text: two(index + 1) }),
      el("span", { class: "a-tile-name", text: kategorie.titel }),
      el("span", { class: "a-tile-check", html: ICONS.check }),
    ]);
    button.addEventListener("click", function () {
      onPick(kategorie.id, button);
    });
    return button;
  }
  function allTiles(onPick) {
    return KATEGORIEN.concat([SONSTIGES]).map(function (kategorie, i) {
      return tile(kategorie, i, onPick);
    });
  }

  /* ---------- Zustand ---------- */
  var state;
  var openedAt = 0; // wann der Assistent geöffnet wurde (das Google-Skript lehnt zu schnelle Anfragen ab)
  function resetState() {
    state = { kategorie: "", sonstiges: "", paket: "", extras: [], datum: "", ort: "" };
  }
  resetState();

  var dialog, body, bar, counter, backBtn, current, done = false;
  var steps = {};

  function order() {
    if (state.paket === EIGENES) return ["kategorie", "termin", "kontakt"];
    // ohne gewählte Kategorie mit Paket-Schritt rechnen; bei "Sonstiges" fällt er weg
    var withPaket = !state.kategorie || hasPakete(state.kategorie);
    return ["kategorie"].concat(withPaket ? ["paket"] : []).concat(["extras", "termin", "kontakt"]);
  }

  /* ---------- Aufbau des Fensters ---------- */
  function build() {
    if (dialog) return;
    backBtn = el("button", { type: "button", class: "a-icon-btn a-back", "aria-label": "Zurück", html: ICONS.back });
    var closeBtn = el("button", { type: "button", class: "a-icon-btn", "aria-label": "Schließen", html: ICONS.close });
    bar = el("span");
    counter = el("span", { class: "a-count", "aria-live": "polite" });
    body = el("div", { class: "a-body" });
    dialog = el("dialog", { class: "anfrage", "aria-label": "Anfrage" }, [
      el("div", { class: "a-top" }, [backBtn, el("div", { class: "a-progress", "aria-hidden": "true" }, [bar]), counter, closeBtn]),
      body,
    ]);
    document.body.appendChild(dialog);

    backBtn.addEventListener("click", back);
    closeBtn.addEventListener("click", close);
    dialog.addEventListener("close", function () {
      document.documentElement.classList.remove("is-anfrage-open");
      if (done) {
        done = false;
        resetState();
        rebuildSteps();
      }
    });
    // Klick auf den abgedunkelten Hintergrund schließt (nur am großen Bildschirm sichtbar)
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) close();
    });

    rebuildSteps();
  }

  function stepShell(id, title, sub, children) {
    var heading = el("h2", { text: title, tabindex: "-1" });
    var section = el("section", { class: "a-step", "data-step": id, hidden: "" }, [heading, sub ? el("p", { class: "a-sub", text: sub }) : null].concat(children || []));
    section._heading = heading;
    return section;
  }

  function actions(children) {
    return el("div", { class: "a-actions" }, children);
  }

  function rebuildSteps() {
    body.replaceChildren();
    steps = {
      kategorie: buildKategorie(),
      paket: stepShell("paket", "Welches Paket passt?", ""),
      extras: buildExtras(),
      termin: buildTermin(),
      kontakt: buildKontakt(),
    };
    Object.keys(steps).forEach(function (id) {
      body.appendChild(steps[id]);
    });
    current = null;
  }

  // Schritt 1: Kategorie
  function buildKategorie() {
    var otherInput = el("input", { id: "a-sonstiges", type: "text", maxlength: "80", autocomplete: "off", placeholder: "z. B. Tiershooting, Musikvideo, Bewerbungsfotos …" });
    var otherError = el("p", { class: "field-error", id: "a-sonstiges-error" });
    var otherNext = el("button", { type: "button", class: "btn btn-primary", html: "Weiter " + ICONS.arrow });
    var otherBox = el("div", { class: "a-other", hidden: "" }, [
      el("div", { class: "field" }, [el("label", { for: "a-sonstiges", text: "Worum geht's?" }), otherInput, otherError]),
      actions([otherNext]),
    ]);
    var grid = el("div", { class: "a-tiles" }, allTiles(function (id) {
      pickKategorie(id);
    }));
    var section = stepShell("kategorie", "Was planst du?", "Tipp an, worum es geht.", [grid, otherBox]);
    section._grid = grid;
    section._other = otherBox;
    section._otherInput = otherInput;
    otherNext.addEventListener("click", function () {
      if (otherInput.value.trim().length < 2) {
        otherError.textContent = "Schreib kurz, worum es geht, z. B. „Tiershooting“.";
        otherInput.setAttribute("aria-invalid", "true");
        otherInput.focus();
        return;
      }
      otherError.textContent = "";
      otherInput.removeAttribute("aria-invalid");
      state.sonstiges = otherInput.value.trim();
      next();
    });
    otherInput.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        otherNext.click();
      }
    });
    return section;
  }

  function markTiles() {
    steps.kategorie._grid.querySelectorAll(".a-tile").forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-kat") === state.kategorie ? "true" : "false");
    });
    steps.kategorie._other.hidden = state.kategorie !== "sonstiges";
  }

  function pickKategorie(id) {
    if (state.kategorie !== id) state.paket = "";
    state.kategorie = id;
    markTiles();
    if (id === "sonstiges") {
      steps.kategorie._otherInput.focus();
      steps.kategorie._other.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
      return;
    }
    state.sonstiges = "";
    setTimeout(next, calm ? 0 : 220);
  }

  // Schritt 2: Paket (wird je nach Kategorie neu gefüllt)
  function fillPaket() {
    var section = steps.paket;
    var kategorie = findKategorie(state.kategorie);
    while (section.children.length > 1) section.removeChild(section.lastChild);
    if (!kategorie || !kategorie.pakete) return;
    section.appendChild(el("p", { class: "a-sub", text: kategorie.titel + ". Du kannst später alles noch ändern." }));
    var list = el("div", { class: "a-pakete" + (kategorie.pakete.length === 2 ? " is-two" : kategorie.pakete.length === 4 ? " is-four" : "") });
    kategorie.pakete.forEach(function (paket) {
      var badge = paket.beliebt ? paket.tag || "Beliebt" : paket.tag;
      var card = el("button", { type: "button", class: "a-paket" + (paket.beliebt ? " is-hot" : ""), "aria-pressed": state.paket === paket.name ? "true" : "false" }, [
        badge ? el("span", { class: "a-paket-tag", text: badge }) : null,
        el("span", { class: "a-paket-name", text: paket.name }),
        el("ul", {}, (paket.punkte || []).map(function (punkt) {
          return el("li", { text: punkt });
        })),
        el("span", { class: "a-paket-check", html: ICONS.check }),
      ]);
      card.addEventListener("click", function () {
        pickPaket(paket.name);
      });
      list.appendChild(card);
    });
    section.appendChild(list);
    var unsure = el("button", { type: "button", class: "a-unsure", "aria-pressed": state.paket === OFFEN ? "true" : "false", text: OFFEN + ", lass uns sprechen" });
    unsure.addEventListener("click", function () {
      pickPaket(OFFEN);
    });
    section.appendChild(unsure);
    if (kategorie.hinweis) section.appendChild(el("p", { class: "a-note", text: kategorie.hinweis }));
  }

  function pickPaket(name) {
    state.paket = name;
    steps.paket.querySelectorAll(".a-paket, .a-unsure").forEach(function (button) {
      var value = button.classList.contains("a-unsure") ? OFFEN : button.querySelector(".a-paket-name").textContent;
      button.setAttribute("aria-pressed", value === name ? "true" : "false");
    });
    setTimeout(next, calm ? 0 : 260);
  }

  // Schritt 3: Extras (eine Kategorie kann eigene Extras haben, z. B. die Fotobox)
  function extrasFor(id) {
    var kategorie = findKategorie(id);
    return kategorie && kategorie.extras ? kategorie.extras : EXTRAS;
  }
  function buildExtras() {
    var nextBtn = el("button", { type: "button", class: "btn btn-primary" });
    var list = el("div", { class: "a-extras" });
    nextBtn.addEventListener("click", next);
    var section = stepShell("extras", "Noch Extras dazu?", "Optional. Einfach antippen, was du zusätzlich möchtest.", [list, actions([nextBtn])]);
    section._next = nextBtn;
    section._list = list;
    return section;
  }
  function renderExtras() {
    var liste = extrasFor(state.kategorie);
    var namen = liste.map(function (extra) { return extra.name; });
    // Extras einer anderen Kategorie fallen weg, wenn die Kategorie wechselt
    state.extras = state.extras.filter(function (name) { return namen.indexOf(name) !== -1; });
    var list = steps.extras._list;
    if (list._fuer === liste) return;
    list._fuer = liste;
    list.textContent = "";
    liste.forEach(function (extra) {
      var button = el("button", { type: "button", class: "a-extra", "aria-pressed": "false", "data-extra": extra.name }, [
        el("span", { class: "a-extra-text" }, [el("strong", { text: extra.name }), extra.text ? el("span", { text: extra.text }) : null]),
        el("span", { class: "a-extra-check", html: ICONS.check }),
      ]);
      button.addEventListener("click", function () {
        var i = state.extras.indexOf(extra.name);
        if (i === -1) state.extras.push(extra.name);
        else state.extras.splice(i, 1);
        markExtras();
      });
      list.appendChild(button);
    });
  }
  function markExtras() {
    steps.extras.querySelectorAll(".a-extra").forEach(function (button) {
      button.setAttribute("aria-pressed", state.extras.indexOf(button.getAttribute("data-extra")) !== -1 ? "true" : "false");
    });
    var n = state.extras.length;
    steps.extras._next.innerHTML = (n ? "Weiter mit " + n + (n === 1 ? " Extra " : " Extras ") : "Ohne Extras weiter ") + ICONS.arrow;
  }

  // Schritt 4: Wann und wo
  function buildTermin() {
    var date = el("input", { id: "a-datum", type: "date" });
    var place = el("input", { id: "a-ort", type: "text", autocomplete: "address-level2", placeholder: "z. B. Konstanz" });
    var nextBtn = el("button", { type: "button", class: "btn btn-primary" });
    var update = function () {
      state.datum = date.value;
      state.ort = place.value.trim();
      nextBtn.innerHTML = (state.datum || state.ort ? "Weiter " : "Überspringen ") + ICONS.arrow;
    };
    date.addEventListener("input", update);
    place.addEventListener("input", update);
    place.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        next();
      }
    });
    nextBtn.addEventListener("click", next);
    update();
    var section = stepShell("termin", "Wann und wo?", "Optional. Ein ungefährer Termin reicht völlig.", [
      el("div", { class: "form-row" }, [
        el("div", { class: "field" }, [el("label", { for: "a-datum", text: "Wunschtermin" }), date]),
        el("div", { class: "field" }, [el("label", { for: "a-ort", text: "Ort" }), place]),
      ]),
      actions([nextBtn]),
    ]);
    section._date = date;
    section._place = place;
    section._update = update;
    return section;
  }

  // Schritt 5: Kontakt und Absenden
  function field(id, label, input, required, optional) {
    return el("div", { class: "field" }, [
      el("label", { for: id, html: label + (required ? ' <span class="req" aria-hidden="true">*</span>' : optional ? ' <span class="optional">(optional)</span>' : "") }),
      input,
      required || id === "a-telefon" ? el("p", { class: "field-error", id: id + "-error" }) : null,
    ]);
  }
  function buildKontakt() {
    var form = el("form", { class: "a-form", novalidate: "" });
    var name = el("input", { id: "a-name", name: "name", type: "text", autocomplete: "name", placeholder: "Vor- und Nachname", "aria-describedby": "a-name-error" });
    var email = el("input", { id: "a-email", name: "email", type: "email", autocomplete: "email", inputmode: "email", "aria-describedby": "a-email-error" });
    var phone = el("input", { id: "a-telefon", name: "telefon", type: "tel", autocomplete: "tel", inputmode: "tel", placeholder: "+49 …", "aria-describedby": "a-telefon-error" });
    var message = el("textarea", { id: "a-nachricht", name: "nachricht", rows: "3", placeholder: "Idee, Anzahl Personen, Fahrzeug, Stil …" });
    var honey = el("div", { class: "hp", "aria-hidden": "true" }, [el("label", {}, ["Bitte leer lassen ", el("input", { type: "text", name: "_honey", tabindex: "-1", autocomplete: "off" })])]);
    var consent = el("input", { type: "checkbox", name: "datenschutz", "aria-describedby": "a-consent-error" });
    var consentField = el("div", { class: "field" }, [
      el("label", { class: "consent" }, [
        consent,
        el("span", { html: 'Ich bin einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage verarbeitet werden. Mehr dazu in der <a href="impressum.html#datenschutz" target="_blank" rel="noopener">Datenschutzerklärung</a>. <span class="req" aria-hidden="true">*</span>' }),
      ]),
      el("p", { class: "field-error", id: "a-consent-error" }),
    ]);
    var submit = el("button", { type: "submit", class: "btn btn-primary a-submit", html: '<span data-label>Anfrage senden</span> ' + ICONS.arrow });
    var summary = el("div", { class: "a-summary" });
    var statusBox = el("div", { class: "form-status", role: "status", "aria-live": "polite", tabindex: "-1" });

    form.append(
      summary,
      field("a-name", "Name", name, true),
      el("div", { class: "form-row" }, [field("a-email", "E-Mail", email, true), field("a-telefon", "Telefonnummer", phone, false, true)]),
      field("a-nachricht", "Nachricht", message, false, true),
      honey,
      consentField,
      actions([submit]),
      statusBox
    );

    var section = stepShell("kontakt", "Fast geschafft.", "Wie erreiche ich dich? Ich melde mich mit einem passenden Angebot. Unverbindlich und kostenlos.", [form]);
    section._summary = summary;

    var CHECKS = [
      { input: name, msg: "Bitte gib deinen Namen ein.", test: function (v) { return v.trim().length >= 2; } },
      // dieselbe Regel prüft das Google-Skript (tools/google-anfragen/Code.gs, emailOk)
      { input: email, msg: "Bitte gib eine gültige E-Mail-Adresse ein.", test: function (v) { return /^[^\s@,;:<>()[\]"\\?]+@[^\s@,;:<>()[\]"\\?]+\.[^\s@,;:<>()[\]"\\?.]{2,}$/.test(v.trim()); } },
      { input: phone, msg: "Bitte gib eine gültige Telefonnummer ein oder lass das Feld leer.",
        test: function (v) { v = v.trim(); return !v || (/^[+()\d\s\/.-]+$/.test(v) && v.replace(/\D/g, "").length >= 6); } },
      { input: consent, msg: "Bitte stimme zu, damit ich deine Anfrage bearbeiten darf.", test: function () { return consent.checked; }, errorId: "a-consent-error" },
    ];
    function setError(check, message) {
      var errorEl = document.getElementById(check.errorId || check.input.id + "-error");
      if (errorEl) errorEl.textContent = message || "";
      if (message) check.input.setAttribute("aria-invalid", "true");
      else check.input.removeAttribute("aria-invalid");
    }
    form.addEventListener("input", function (event) {
      CHECKS.forEach(function (check) {
        if (check.input === event.target && check.input.getAttribute("aria-invalid") && check.test(check.input.value)) setError(check, "");
      });
    });
    form.addEventListener("change", function (event) {
      if (event.target === consent && consent.checked) setError(CHECKS[3], "");
    });

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      if (form.getAttribute("aria-busy") === "true") return;
      var firstInvalid = null;
      CHECKS.forEach(function (check) {
        var ok = check.test(check.input.value);
        setError(check, ok ? "" : check.msg);
        if (!ok && !firstInvalid) firstInvalid = check.input;
      });
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      var v = {
        name: name.value.trim().replace(/\s+/g, " "),
        email: email.value.trim(),
        telefon: phone.value.trim(),
        nachricht: message.value.trim(),
        honey: form.querySelector('input[name="_honey"]').value,
      };
      send(v, form, submit, statusBox);
    });
    return section;
  }

  function fillSummary() {
    var summary = steps.kontakt._summary;
    summary.replaceChildren();
    var kategorie = findKategorie(state.kategorie);
    var items = [];
    if (kategorie) items.push([kategorie.id === "sonstiges" ? "Sonstiges: " + state.sonstiges : kategorie.titel, "kategorie"]);
    if (state.paket) items.push([state.paket === OFFEN ? "Paket offen" : state.paket, "paket"]);
    state.extras.forEach(function (extra) {
      items.push([extra, "extras"]);
    });
    var when = [formatDate(state.datum), state.ort].filter(Boolean).join(" · ");
    if (when) items.push([when, "termin"]);
    summary.appendChild(el("span", { class: "a-summary-label", text: "Deine Auswahl" }));
    items.forEach(function (item) {
      var button = el("button", { type: "button", class: "a-sum", "aria-label": item[0] + " ändern", html: "<span></span>" + ICONS.edit });
      button.firstChild.textContent = item[0];
      button.addEventListener("click", function () {
        go(item[1], true);
      });
      summary.appendChild(button);
    });
  }

  /* ---------- Schritte wechseln ---------- */
  function go(id, backwards) {
    // wer beim individuellen Angebot doch ein Paket ansehen will, bekommt wieder alle Schritte
    if (id === "paket" && state.paket === EIGENES) state.paket = "";
    if (id === "paket") fillPaket();
    if (id === "kontakt") {
      fillSummary();
      steps.kontakt.querySelector("#a-nachricht").placeholder =
        state.paket === EIGENES ? "Was stellst du dir vor? Anlass, Umfang, Anzahl Bilder oder Videos, Stil …" : "Idee, Anzahl Personen, Fahrzeug, Stil …";
    }
    if (id === "extras") {
      renderExtras();
      markExtras();
    }
    if (id === "kategorie") markTiles();
    Object.keys(steps).forEach(function (key) {
      var section = steps[key];
      var show = key === id;
      section.hidden = !show;
      if (show) {
        section.classList.remove("is-forward", "is-back");
        void section.offsetWidth;
        section.classList.add(backwards ? "is-back" : "is-forward");
      }
    });
    current = id;
    var list = order();
    var index = list.indexOf(id);
    bar.style.transform = "scaleX(" + (index + 1) / list.length + ")";
    counter.textContent = "Schritt " + (index + 1) + " von " + list.length;
    backBtn.style.visibility = index > 0 ? "visible" : "hidden";
    body.scrollTop = 0;
    setTimeout(function () {
      if (dialog.open) steps[id]._heading.focus({ preventScroll: true });
    }, 30);
  }
  function next() {
    var list = order();
    var index = list.indexOf(current);
    if (index < list.length - 1) go(list[index + 1]);
  }
  function back() {
    var list = order();
    var index = list.indexOf(current);
    if (index > 0) go(list[index - 1], true);
  }

  /* ---------- Öffnen und Schließen ---------- */
  function open(options) {
    options = options || {};
    if (!openedAt || done) openedAt = Date.now(); // wieder geöffnet mit schon ausgefüllten Angaben: alte Zeit behalten
    build();
    if (done) {
      done = false;
      resetState();
      rebuildSteps();
    }
    var kat = ALTE_ARTEN[options.kategorie] || options.kategorie || "";
    if (options.extra && state.extras.indexOf(options.extra) === -1) state.extras.push(options.extra);
    if (kat === "analog") {
      kat = "";
      if (state.extras.indexOf("Analoger Kleinbildfilm") === -1) state.extras.push("Analoger Kleinbildfilm");
    }
    var start = current || "kategorie";
    if (kat && findKategorie(kat)) {
      if (state.kategorie !== kat) state.paket = "";
      state.kategorie = kat;
      start = kat === "sonstiges" ? "kategorie" : hasPakete(kat) ? "paket" : "extras";
      if (/^(eigenes|individuell)$/i.test(String(options.paket || "")) && kat !== "sonstiges") {
        state.paket = EIGENES;
        start = "termin";
      } else if (options.paket) {
        var k = findKategorie(kat);
        var name = String(options.paket).trim();
        if (name.toLowerCase().indexOf(k.titel.toLowerCase() + " ") === 0) name = name.slice(k.titel.length + 1);
        (k.pakete || []).forEach(function (paket) {
          if (paket.name.toLowerCase() === name.toLowerCase()) state.paket = paket.name;
        });
        if (state.paket) start = "extras";
      }
    } else if (!current) {
      start = "kategorie";
    }
    if (!dialog.open) {
      document.documentElement.classList.add("is-anfrage-open");
      dialog.showModal();
    }
    go(start);
  }
  function close() {
    if (dialog && dialog.open) dialog.close();
  }

  /* ---------- Absenden ---------- */
  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? m[3] + "." + m[2] + "." + m[1] : iso || "";
  }
  function artText() {
    var kategorie = findKategorie(state.kategorie);
    if (!kategorie) return "keine Angabe";
    return kategorie.id === "sonstiges" ? "Sonstiges (" + state.sonstiges + ")" : kategorie.titel;
  }
  function mailFields(v) {
    return [
      ["Name", v.name],
      ["E-Mail", v.email],
      ["Telefon", v.telefon || "keine Angabe"],
      ["Art des Shootings / Drehs", artText()],
      ["Paket", state.paket || "keine Angabe"],
      ["Extras", state.extras.length ? state.extras.join(", ") : "keine"],
      ["Wunschtermin", formatDate(state.datum) || "keine Angabe"],
      ["Ort", state.ort || "keine Angabe"],
      ["Nachricht", v.nachricht || "keine Angabe"],
    ];
  }
  function subjectOf(v) {
    var paket = state.paket && state.paket !== OFFEN ? " (" + state.paket + ")" : "";
    return "Neue Anfrage: " + artText() + paket + " von " + v.name;
  }
  function mailtoLink(v) {
    var text = mailFields(v).map(function (row) { return row[0] + ": " + row[1]; }).join("\r\n");
    return "mailto:" + toEmail + "?subject=" + encodeURIComponent(subjectOf(v)) + "&body=" + encodeURIComponent(text);
  }

  function showDone(v) {
    done = true;
    bar.style.transform = "scaleX(1)";
    counter.textContent = "Geschafft";
    backBtn.style.visibility = "hidden";
    var closeBtn = el("button", { type: "button", class: "btn btn-primary", text: "Schließen" });
    closeBtn.addEventListener("click", close);
    var view = el("section", { class: "a-step a-done is-forward" }, [
      el("span", { class: "a-done-icon", html: ICONS.check }),
      el("h2", { text: "Danke, " + v.name.split(" ")[0] + "!", tabindex: "-1" }),
      el("p", {}, [
        "Deine Anfrage ist bei mir angekommen. Ich melde mich so schnell wie möglich an ",
        el("strong", { text: v.email }),
        v.telefon ? " oder unter " : ".",
        v.telefon ? el("strong", { text: v.telefon }) : null,
        v.telefon ? "." : null,
      ]),
      el("div", { class: "a-actions is-center" }, [closeBtn]),
    ]);
    Object.keys(steps).forEach(function (key) {
      steps[key].hidden = true;
    });
    body.appendChild(view);
    body.scrollTop = 0;
    view.querySelector("h2").focus({ preventScroll: true });
  }

  function showError(v, message, statusBox) {
    var needsActivation = /activat/i.test(message || "");
    var phoneLink = document.querySelector('a[href^="tel:"]');
    var mail = el("a", { class: "btn btn-primary", href: mailtoLink(v), html: ICONS.mail + " Per E-Mail senden" });
    var row = el("div", { class: "status-actions" }, [mail]);
    if (phoneLink) row.appendChild(el("a", { class: "btn btn-ghost", href: phoneLink.getAttribute("href"), text: "Anrufen" }));
    statusBox.replaceChildren(
      el("div", { class: "status-box is-error" }, [
        el("p", {}, [
          el("strong", { text: "Das hat leider nicht geklappt. " }),
          needsActivation
            ? "Das Formular wird gerade eingerichtet. Schick mir deine Anfrage bitte per E-Mail. Deine Angaben sind dort schon eingetragen."
            : "Deine Anfrage konnte gerade nicht gesendet werden. Schick sie mir einfach per E-Mail. Deine Angaben sind dort schon eingetragen.",
        ]),
        row,
      ])
    );
    statusBox.focus({ preventScroll: true });
    statusBox.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "nearest" });
  }

  function send(v, form, submit, statusBox) {
    if (v.honey) {
      showDone(v); // Spam-Bot: so tun, als hätte es geklappt
      return;
    }
    if (!endpoint) {
      window.location.href = mailtoLink(v);
      return;
    }
    var payload = { _subject: subjectOf(v), _template: "table", _captcha: "false", _replyto: v.email, email: v.email };
    mailFields(v).forEach(function (row) {
      if (row[0] !== "E-Mail") payload[row[0]] = row[1];
    });
    // Google Apps Script: als text/plain senden (sonst blockt der Browser die Anfrage), dazu Kategorie und Seite
    var isGoogle = /^https:\/\/script\.google\.com\//.test(endpoint);
    if (isGoogle) {
      payload._kategorie = state.kategorie || "";
      payload._seite = location.pathname.replace(/^.*\//, "") || "index.html";
      if (openedAt) payload._dauer = Date.now() - openedAt;
    }
    var label = submit.querySelector("[data-label]");
    submit.disabled = true;
    label.textContent = "Wird gesendet …";
    form.setAttribute("aria-busy", "true");
    statusBox.replaceChildren();
    var controller = "AbortController" in window ? new AbortController() : null;
    var timeout = setTimeout(function () {
      if (controller) controller.abort();
    }, isGoogle ? 30000 : 15000);
    fetch(endpoint, {
      method: "POST",
      headers: isGoogle ? { "Content-Type": "text/plain;charset=utf-8" } : { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    })
      .then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (answer) {
          var ok = response.ok && (answer.success === true || answer.success === "true" || answer.ok === true);
          if (!ok) throw new Error(answer.message || "Senden fehlgeschlagen (" + response.status + ")");
        });
      })
      .then(function () {
        showDone(v);
      })
      .catch(function (error) {
        console.warn("Anfrage:", error);
        showError(v, error && error.message, statusBox);
      })
      .finally(function () {
        clearTimeout(timeout);
        submit.disabled = false;
        label.textContent = "Anfrage senden";
        form.setAttribute("aria-busy", "false");
      });
  }

  /* ---------- Auslöser auf den Seiten ---------- */
  document.addEventListener("click", function (event) {
    var trigger = event.target.closest && event.target.closest("[data-anfrage]");
    if (!trigger || event.button !== 0 || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    open({
      kategorie: trigger.getAttribute("data-anfrage-kategorie") || "",
      paket: trigger.getAttribute("data-anfrage-paket") || "",
      extra: trigger.getAttribute("data-anfrage-extra") || "",
    });
  });

  // Kacheln direkt auf der Seite (z. B. Startseite unten)
  document.querySelectorAll("[data-anfrage-tiles]").forEach(function (box) {
    box.classList.add("a-tiles");
    allTiles(function (id) {
      open({ kategorie: id });
    }).forEach(function (button) {
      box.appendChild(button);
    });
  });

  // Link mit ?art=… oder #anfrage öffnet den Assistenten gleich
  var params = new URLSearchParams(location.search);
  var presetArt = params.get("art");
  if (presetArt && /^[a-z-]+$/.test(presetArt)) {
    if (presetArt === "event" && params.get("anlass") === "Hochzeit") presetArt = "hochzeiten";
    var presetPaket = params.get("paket");
    open({ kategorie: presetArt, paket: presetPaket && /^[\wäöüÄÖÜß &+.\/-]{1,60}$/.test(presetPaket) ? presetPaket : "" });
  } else if (location.hash === "#anfrage") {
    open();
  }

  window.Anfrage = { open: open, close: close };
})();
