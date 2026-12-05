/*
 * Kontaktformular (Startseite und Seite "Leistungen").
 * Die Anfrage wird über FormSubmit (formsubmit.co) als E-Mail an dich geschickt.
 * Einstellungen in js/config.js (kontakt.email / kontakt.formEndpoint).
 *
 * Die Auswahl "Was für ein Shooting?", "Welches Paket?" und "Extras" kommt aus
 * js/leistungen-daten.js. Ein neues Paket dort erscheint automatisch auch hier.
 *
 * Vorauswahl über den Link, z. B.:
 *   index.html?art=automotive#kontakt                  Kategorie gewählt
 *   index.html?art=automotive&paket=Classic#kontakt    Kategorie und Paket gewählt
 *   index.html?art=analog#kontakt                      Extra "Analoger Kleinbildfilm" angehakt
 * Auf der Seite "Leistungen" wählen die Buttons "Paket anfragen" direkt hier aus
 * (Ereignis "anfrage:waehlen", siehe js/leistungen.js).
 */
(function () {
  "use strict";

  var form = document.querySelector("[data-contact-form]");
  if (!form) return;

  var cfg = (window.SITE_CONFIG && window.SITE_CONFIG.kontakt) || {};
  var toEmail = cfg.email || "nikolajtry.media@gmail.com";
  var endpoint = cfg.formEndpoint || "";

  var data = window.LEISTUNGEN || { kategorien: [], extras: [] };
  var KATEGORIEN = data.kategorien || [];
  var EXTRAS = (data.extras || []).filter(function (extra) { return extra.waehlbar; });
  var OFFEN = "Weiß ich noch nicht";
  var ANALOG_EXTRA = "Analoger Kleinbildfilm";
  var onOfferPage = !!document.querySelector("[data-offers]");

  // ältere Links (?art=portrait …) weiter verstehen
  var ALTE_ARTEN = {
    portrait: "portraits",
    event: "events",
    produkt: "produktbilder",
    unternehmen: "business",
    "social-media": "social-video",
  };

  var ICONS = {
    check:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    mail:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 5L2 7"/></svg>',
    send:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    arrow:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
  };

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

  function findKategorie(id) {
    for (var i = 0; i < KATEGORIEN.length; i++) if (KATEGORIEN[i].id === id) return KATEGORIEN[i];
    return null;
  }

  /* ---------- Formular aufbauen (auf beiden Seiten gleich) ---------- */
  if (!form.querySelector("[data-form-body]")) {
    form.innerHTML = [
      '<div class="form-body" data-form-body>',
      '  <div class="field">',
      '    <label for="cf-name">Name <span class="req" aria-hidden="true">*</span></label>',
      '    <input id="cf-name" name="name" type="text" autocomplete="name" placeholder="Vor- und Nachname" required aria-describedby="cf-name-error">',
      '    <p class="field-error" id="cf-name-error"></p>',
      "  </div>",
      '  <div class="form-row">',
      '    <div class="field">',
      '      <label for="cf-email">E-Mail <span class="req" aria-hidden="true">*</span></label>',
      '      <input id="cf-email" name="email" type="email" autocomplete="email" inputmode="email" required aria-describedby="cf-email-error">',
      '      <p class="field-error" id="cf-email-error"></p>',
      "    </div>",
      '    <div class="field">',
      '      <label for="cf-telefon">Telefonnummer <span class="optional">(optional)</span></label>',
      '      <input id="cf-telefon" name="telefon" type="tel" autocomplete="tel" inputmode="tel" placeholder="+49 …" aria-describedby="cf-telefon-error">',
      '      <p class="field-error" id="cf-telefon-error"></p>',
      "    </div>",
      "  </div>",
      '  <fieldset class="field chips-field" aria-describedby="cf-art-error">',
      '    <legend>Was für ein Shooting oder Dreh? <span class="req" aria-hidden="true">*</span></legend>',
      '    <div class="chips" data-art-chips></div>',
      '    <p class="field-error" id="cf-art-error"></p>',
      "  </fieldset>",
      '  <fieldset class="field chips-field paket-box" data-paket-box hidden>',
      '    <legend>Welches Paket? <span class="optional">(optional)</span></legend>',
      '    <div class="chips" data-paket-chips></div>',
      '    <a class="paket-link" href="leistungen.html" data-paket-link>Pakete vergleichen ' + ICONS.arrow + "</a>",
      "  </fieldset>",
      '  <div class="field chips-sub" data-other-box hidden>',
      '    <label for="cf-sonstiges">Worum geht\'s? <span class="req" aria-hidden="true">*</span></label>',
      '    <input id="cf-sonstiges" name="sonstiges" type="text" maxlength="80" autocomplete="off" placeholder="z. B. Tiershooting, Musikvideo, Bewerbungsfotos …" aria-describedby="cf-sonstiges-error">',
      '    <p class="field-error" id="cf-sonstiges-error"></p>',
      "  </div>",
      '  <fieldset class="field chips-field" data-extras-box>',
      '    <legend>Extras dazu? <span class="optional">(optional)</span></legend>',
      '    <div class="chips" data-extras-chips></div>',
      "  </fieldset>",
      '  <div class="form-row">',
      '    <div class="field">',
      '      <label for="cf-datum">Wunschtermin <span class="optional">(optional)</span></label>',
      '      <input id="cf-datum" name="datum" type="date">',
      "    </div>",
      '    <div class="field">',
      '      <label for="cf-ort">Ort <span class="optional">(optional)</span></label>',
      '      <input id="cf-ort" name="ort" type="text" autocomplete="address-level2" placeholder="z. B. Konstanz">',
      "    </div>",
      "  </div>",
      '  <div class="field">',
      '    <label for="cf-nachricht">Deine Nachricht <span class="optional">(optional)</span></label>',
      '    <textarea id="cf-nachricht" name="nachricht" rows="5" placeholder="Erzähl mir kurz von deinem Projekt: Idee, Anzahl Personen, Stil …"></textarea>',
      "  </div>",
      "  <!-- Schutz vor Spam-Bots: Dieses Feld ist für Menschen unsichtbar -->",
      '  <div class="hp" aria-hidden="true">',
      '    <label>Bitte leer lassen <input type="text" name="_honey" tabindex="-1" autocomplete="off"></label>',
      "  </div>",
      '  <div class="field">',
      '    <label class="consent">',
      '      <input type="checkbox" name="datenschutz" required aria-describedby="cf-consent-error">',
      '      <span>Ich bin einverstanden, dass meine Angaben zur Bearbeitung meiner Anfrage verarbeitet werden. Mehr dazu in der <a href="impressum.html#datenschutz">Datenschutzerklärung</a>. <span class="req" aria-hidden="true">*</span></span>',
      "    </label>",
      '    <p class="field-error" id="cf-consent-error"></p>',
      "  </div>",
      '  <div class="form-actions">',
      '    <button class="btn btn-primary" type="submit" data-submit>',
      '      <span data-submit-label>Anfrage senden</span>',
      "      " + ICONS.send,
      "    </button>",
      '    <p class="form-note"><span class="req">*</span> Pflichtfelder</p>',
      "  </div>",
      "</div>",
      '<div class="form-status" data-form-status role="status" aria-live="polite" tabindex="-1"></div>',
    ].join("\n");
  }

  var body = form.querySelector("[data-form-body]");
  var status = form.querySelector("[data-form-status]");
  var submitBtn = form.querySelector("[data-submit]");
  var submitLabel = form.querySelector("[data-submit-label]");
  var otherBox = form.querySelector("[data-other-box]");
  var paketBox = form.querySelector("[data-paket-box]");
  var paketChips = form.querySelector("[data-paket-chips]");
  var paketLink = form.querySelector("[data-paket-link]");
  var phoneLink = document.querySelector('a[href^="tel:"]');

  function chip(type, name, value, label, extra) {
    var input = el("input", { type: type, name: name, value: value });
    var span = el("span", {}, [label, extra || null]);
    return el("label", { class: "chip" }, [input, span]);
  }

  // Kategorien aus den Leistungen + "Sonstiges"
  var artBox = form.querySelector("[data-art-chips]");
  if (artBox && !artBox.children.length) {
    KATEGORIEN.forEach(function (kategorie) {
      artBox.appendChild(chip("radio", "art", kategorie.id, kategorie.titel));
    });
    artBox.appendChild(chip("radio", "art", "sonstiges", "Sonstiges"));
    var firstArt = artBox.querySelector("input");
    if (firstArt) firstArt.required = true;
  }

  // Extras zum Antippen
  var extrasBox = form.querySelector("[data-extras-chips]");
  if (extrasBox && !extrasBox.children.length) {
    EXTRAS.forEach(function (extra) {
      var label = chip("checkbox", "extras", extra.name, extra.name);
      label.title = extra.text || "";
      extrasBox.appendChild(label);
    });
  }
  if (!EXTRAS.length && form.querySelector("[data-extras-box]")) form.querySelector("[data-extras-box]").hidden = true;

  function radioValue(name) {
    var checked = form.querySelector('input[name="' + name + '"]:checked');
    return checked ? checked.value : "";
  }

  /* ---------- Pakete passend zur Kategorie, Textfeld bei "Sonstiges" ---------- */
  var shownFor = "";
  function syncSubBoxes() {
    var art = radioValue("art");
    var kategorie = findKategorie(art);

    if (paketBox) {
      var pakete = kategorie ? kategorie.pakete || [] : [];
      paketBox.hidden = !pakete.length;
      if (art !== shownFor) {
        var keep = radioValue("paket");
        paketChips.replaceChildren();
        pakete.forEach(function (paket) {
          paketChips.appendChild(
            chip("radio", "paket", paket.name, paket.name, paket.beliebt ? el("em", { class: "chip-hint", text: "Beliebt" }) : null)
          );
        });
        if (pakete.length) paketChips.appendChild(chip("radio", "paket", OFFEN, OFFEN));
        var again = keep && paketChips.querySelector('input[value="' + cssEscape(keep) + '"]');
        if (again) again.checked = true;
        shownFor = art;
      }
      if (paketLink && kategorie) {
        paketLink.href = onOfferPage ? "#" + kategorie.id : "leistungen.html#" + kategorie.id;
      }
    }

    var showOther = art === "sonstiges";
    if (otherBox) otherBox.hidden = !showOther;
    if (!showOther && OTHER_CHECK) {
      form.elements.sonstiges.value = "";
      setError(OTHER_CHECK, ""); // alte Fehlermeldung entfernen
    }
  }

  function cssEscape(value) {
    return window.CSS && CSS.escape ? CSS.escape(value) : String(value).replace(/["\\]/g, "\\$&");
  }

  // Kategorie (und optional Paket) auswählen, z. B. vom Link oder von "Paket anfragen"
  function choose(art, paketName) {
    art = ALTE_ARTEN[art] || art;
    if (art === "analog") {
      var analog = form.querySelector('input[name="extras"][value="' + cssEscape(ANALOG_EXTRA) + '"]');
      if (analog) analog.checked = true;
      return;
    }
    var radio = art && form.querySelector('input[name="art"][value="' + cssEscape(art) + '"]');
    if (!radio) return;
    radio.checked = true;
    syncSubBoxes();
    clearError("art");
    if (paketName) {
      var kategorie = findKategorie(art);
      var name = String(paketName).trim();
      // "Automotive Classic" → "Classic"
      if (kategorie && name.toLowerCase().indexOf(kategorie.titel.toLowerCase() + " ") === 0) name = name.slice(kategorie.titel.length + 1);
      var match = null;
      form.querySelectorAll('input[name="paket"]').forEach(function (input) {
        if (input.value.toLowerCase() === name.toLowerCase()) match = input;
      });
      if (match) match.checked = true;
    }
  }

  /* ---------- Prüfung der Eingaben ---------- */
  var CHECKS = [
    { name: "name", error: "cf-name-error", msg: "Bitte gib deinen Namen ein.",
      test: function (v) { return v.trim().length >= 2; } },
    { name: "email", error: "cf-email-error", msg: "Bitte gib eine gültige E-Mail-Adresse ein.",
      test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); } },
    { name: "telefon", error: "cf-telefon-error", msg: "Bitte gib eine gültige Telefonnummer ein oder lass das Feld leer.",
      test: function (v) { v = v.trim(); return !v || (/^[+()\d\s\/.-]+$/.test(v) && v.replace(/\D/g, "").length >= 6); } },
    { name: "art", error: "cf-art-error", radio: true, msg: "Bitte wähle aus, was für ein Shooting oder Dreh du dir wünschst." },
    // Pflicht nur, wenn "Sonstiges" gewählt ist
    { name: "sonstiges", error: "cf-sonstiges-error", msg: "Bitte schreib kurz, worum es geht, z. B. „Tiershooting“.",
      test: function (v) { return radioValue("art") !== "sonstiges" || v.trim().length >= 2; } },
    { name: "datenschutz", error: "cf-consent-error", checkbox: true, msg: "Bitte stimme zu, damit ich deine Anfrage bearbeiten darf." },
  ].filter(function (check) {
    // nur Felder prüfen, die es auf der Seite auch gibt
    return check.radio ? form.querySelector('input[name="' + check.name + '"]') : form.elements[check.name];
  });

  var OTHER_CHECK = CHECKS.filter(function (check) { return check.name === "sonstiges"; })[0];

  function fieldOf(check) {
    if (check.radio) return form.querySelector('input[name="' + check.name + '"]').closest("fieldset");
    return form.elements[check.name];
  }

  function focusTargetOf(check) {
    return check.radio ? form.querySelector('input[name="' + check.name + '"]') : form.elements[check.name];
  }

  function isValid(check) {
    if (check.radio) return !!radioValue(check.name);
    if (check.checkbox) return form.elements[check.name].checked;
    return check.test(form.elements[check.name].value);
  }

  function setError(check, message) {
    var errorEl = document.getElementById(check.error);
    if (errorEl) errorEl.textContent = message || "";
    var field = fieldOf(check);
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  }

  function clearError(name) {
    CHECKS.forEach(function (check) {
      if (check.name === name && isValid(check)) setError(check, "");
    });
  }

  function validateAll() {
    var firstInvalid = null;
    CHECKS.forEach(function (check) {
      var ok = isValid(check);
      setError(check, ok ? "" : check.msg);
      if (!ok && !firstInvalid) firstInvalid = focusTargetOf(check);
    });
    return firstInvalid;
  }

  // Fehler verschwinden, sobald das Feld korrigiert wird
  form.addEventListener("input", onChange);
  form.addEventListener("change", onChange);
  function onChange(event) {
    var name = event.target.name;
    if (name === "art") syncSubBoxes();
    CHECKS.forEach(function (check) {
      if (check.name === name && document.getElementById(check.error).textContent && isValid(check)) setError(check, "");
    });
  }

  /* ---------- Vorauswahl über den Link ---------- */
  syncSubBoxes();
  var params = new URLSearchParams(location.search);
  var presetArt = params.get("art");
  if (presetArt && /^[a-z-]+$/.test(presetArt)) {
    // ?art=event&anlass=Hochzeit (alter Link) → Hochzeiten
    if (presetArt === "event" && params.get("anlass") === "Hochzeit") presetArt = "hochzeiten";
    var presetPaket = params.get("paket");
    choose(presetArt, presetPaket && /^[\wäöüÄÖÜß &+.\/-]{1,60}$/.test(presetPaket) ? presetPaket : "");
  }

  // "Paket anfragen" auf der Seite Leistungen
  document.addEventListener("anfrage:waehlen", function (event) {
    var detail = event.detail || {};
    choose(detail.kategorie, detail.paket);
    // nach dem Scrollen ins erste Feld, ohne die Seite springen zu lassen
    setTimeout(function () {
      if (body && !body.hidden && form.elements.name && !form.elements.name.value) form.elements.name.focus({ preventScroll: true });
    }, 800);
  });

  /* ---------- Daten zusammenstellen ---------- */
  function formatDate(iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
    return m ? m[3] + "." + m[2] + "." + m[1] : iso;
  }

  function collect() {
    var f = form.elements;
    var artId = radioValue("art");
    var kategorie = findKategorie(artId);
    var sonstiges = artId === "sonstiges" && f.sonstiges ? f.sonstiges.value.trim() : "";
    var extras = [];
    form.querySelectorAll('input[name="extras"]:checked').forEach(function (input) {
      extras.push(input.value);
    });
    return {
      name: f.name.value.trim().replace(/\s+/g, " "),
      email: f.email.value.trim(),
      telefon: f.telefon.value.trim(),
      art: (kategorie ? kategorie.titel : artId === "sonstiges" ? "Sonstiges" : artId) + (sonstiges ? " (" + sonstiges + ")" : ""),
      paket: kategorie ? radioValue("paket") : "",
      extras: extras,
      datum: formatDate(f.datum.value),
      ort: f.ort.value.trim(),
      nachricht: f.nachricht.value.trim(),
      honey: f._honey.value,
    };
  }

  function mailFields(v) {
    return [
      ["Name", v.name],
      ["E-Mail", v.email],
      ["Telefon", v.telefon || "keine Angabe"],
      ["Art des Shootings / Drehs", v.art],
      ["Paket", v.paket || "keine Angabe"],
      ["Extras", v.extras.length ? v.extras.join(", ") : "keine"],
      ["Wunschtermin", v.datum || "keine Angabe"],
      ["Ort", v.ort || "keine Angabe"],
      ["Nachricht", v.nachricht || "keine Angabe"],
    ];
  }

  function subjectOf(v) {
    var paket = v.paket && v.paket !== OFFEN ? " (" + v.paket + ")" : "";
    return "Neue Anfrage: " + v.art + paket + " von " + v.name;
  }

  function mailtoLink(v) {
    var text = mailFields(v)
      .map(function (row) {
        return row[0] + ": " + row[1];
      })
      .join("\r\n");
    return "mailto:" + toEmail + "?subject=" + encodeURIComponent(subjectOf(v)) + "&body=" + encodeURIComponent(text);
  }

  /* ---------- Rückmeldungen ---------- */
  function setSending(on) {
    submitBtn.disabled = on;
    submitLabel.textContent = on ? "Wird gesendet …" : "Anfrage senden";
    form.setAttribute("aria-busy", on ? "true" : "false");
  }

  function showSuccess(v) {
    var again = el("button", { class: "btn btn-ghost", type: "button", text: "Weitere Anfrage senden" });
    again.addEventListener("click", function () {
      form.reset();
      syncSubBoxes();
      status.replaceChildren();
      body.hidden = false;
      form.elements.name.focus();
    });
    body.hidden = true;
    status.replaceChildren(
      el("div", { class: "status-box" }, [
        el("span", { class: "status-icon", html: ICONS.check }),
        el("h3", { text: "Danke, " + v.name.split(" ")[0] + "!" }), // nur der Vorname
        el("p", {}, [
          "Deine Anfrage ist bei mir angekommen. Ich melde mich so schnell wie möglich. ",
          "Meine Antwort bekommst du an deine E-Mail-Adresse ",
          el("strong", { text: v.email }),
          v.telefon ? " oder telefonisch unter " : ".",
          v.telefon ? el("strong", { text: v.telefon }) : null,
          v.telefon ? "." : null,
        ]),
        el("div", { class: "status-actions" }, [again]),
      ])
    );
    status.focus({ preventScroll: true });
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function showError(v, message) {
    var needsActivation = /activat/i.test(message || "");
    var mail = el("a", { class: "btn btn-primary", href: mailtoLink(v), html: ICONS.mail + " Per E-Mail senden" });
    var actions = el("div", { class: "status-actions" }, [mail]);
    if (phoneLink) actions.appendChild(el("a", { class: "btn btn-ghost", href: phoneLink.getAttribute("href"), text: "Anrufen" }));
    status.replaceChildren(
      el("div", { class: "status-box is-error" }, [
        el("p", {}, [
          el("strong", { text: "Das hat leider nicht geklappt. " }),
          needsActivation
            ? "Das Formular wird gerade eingerichtet. Schick mir deine Anfrage bitte per E-Mail. Deine Angaben sind dort schon eingetragen."
            : "Deine Anfrage konnte gerade nicht gesendet werden. Schick sie mir einfach per E-Mail. Deine Angaben sind dort schon eingetragen.",
        ]),
        actions,
      ])
    );
    status.focus({ preventScroll: true });
  }

  /* ---------- Absenden ---------- */
  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (form.getAttribute("aria-busy") === "true") return;

    var firstInvalid = validateAll();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    var v = collect();
    if (v.honey) {
      showSuccess(v); // Spam-Bot: so tun, als hätte es geklappt
      return;
    }

    if (!endpoint) {
      window.location.href = mailtoLink(v); // kein Formular-Dienst eingestellt → E-Mail-Programm öffnen
      return;
    }

    var payload = {
      _subject: subjectOf(v),
      _template: "table",
      _captcha: "false",
      _replyto: v.email,
      email: v.email,
    };
    mailFields(v).forEach(function (row) {
      if (row[0] !== "E-Mail") payload[row[0]] = row[1];
    });

    setSending(true);
    status.replaceChildren();
    var controller = "AbortController" in window ? new AbortController() : null;
    var timeout = setTimeout(function () {
      if (controller) controller.abort();
    }, 15000);

    fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(payload),
      signal: controller ? controller.signal : undefined,
    })
      .then(function (response) {
        return response
          .json()
          .catch(function () {
            return {};
          })
          .then(function (data) {
            var ok = response.ok && (data.success === true || data.success === "true" || data.ok === true);
            if (!ok) throw new Error(data.message || "Senden fehlgeschlagen (" + response.status + ")");
          });
      })
      .then(function () {
        showSuccess(v);
      })
      .catch(function (error) {
        console.warn("Kontaktformular:", error);
        showError(v, error && error.message);
      })
      .finally(function () {
        clearTimeout(timeout);
        setSending(false);
      });
  });
})();
