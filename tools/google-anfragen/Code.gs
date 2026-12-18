/**
 * TRy.media · Anfragen von der Website
 * =====================================
 * Nimmt die Anfragen aus dem Anfrage-Assistenten der Website (js/anfrage.js) entgegen und
 *   1. trägt sie in deine Notion-Datenbank "TRy-Media – Anfragen" ein (sobald NOTION_TOKEN gesetzt ist),
 *   2. speichert sie in der Google-Tabelle "TRy.media Anfragen" (wird beim ersten Mal von selbst angelegt),
 *   3. schickt dir eine E-Mail von deinem eigenen Gmail. "Antworten" geht direkt an die anfragende Person.
 *
 * Einrichten: siehe ANLEITUNG.md im selben Ordner.
 * Nach einer Änderung hier: Bereitstellen → Bereitstellungen verwalten → Bearbeiten → Version "Neue Version".
 */

const EINSTELLUNGEN = {
  empfaenger: "nikolajtry.media@gmail.com", // an diese Adresse geht die Benachrichtigung
  // Unsichtbare Kopie (BCC) ans private Gmail: steht nicht hier im (öffentlichen) Code, sondern in den
  // Skripteigenschaften unter KOPIE_AN. Fehlt die Eigenschaft, geht keine Kopie raus.
  absenderName: "TRy.media Website", // so heißt der Absender in deinem Posteingang
  tabelleName: "TRy.media Anfragen",
  notionDatenbank: "895a2c65-639c-468d-9c06-f86d4fc4bec5", // "TRy-Media – Anfragen"
  notionDatenquelle: "6d3d2d0e-b313-46f9-a5b1-6a6e8d16b7aa",
  // Schutz gegen Spam-Fluten. Apps Script kennt keine IP-Adressen, deshalb Limits pro E-Mail und insgesamt.
  maxProStunde: 30, // alle Anfragen zusammen
  maxProTag: 40, // alle Anfragen zusammen (Gmail erlaubt ca. 100 Empfänger am Tag, jede Anfrage braucht 2)
  maxProMailStunde: 3, // pro E-Mail-Adresse
  doppeltMinuten: 10, // dieselbe Nachricht von derselben Adresse wird so lange nur einmal angenommen
  mindestSekunden: 3, // schneller füllt kein Mensch den Assistenten aus
  zeitzone: "Europe/Berlin",
};

// Kategorie auf der Website → Auswahl "Kategorie" in Notion
const NOTION_KATEGORIE = {
  portraits: "Portrait",
  automotive: "Auto",
  events: "Event",
  hochzeiten: "Hochzeit",
  business: "Business",
  produktbilder: "Business",
  "social-video": "Social Media / Video",
  fotobox: "TRy-Booth",
  sonstiges: "Sonstiges",
};

// Paket auf der Website → Seite in "TRy-Media – Leistungen & Preise" (Notion)
// Schlüssel: Kategorie der Website + "|" + Name des Pakets aus js/leistungen-daten.js
const NOTION_LEISTUNG = {
  "portraits|Mini": "43540933-f3d2-81bc-81d0-d15054dac292",
  "portraits|Classic": "43540933-f3d2-81b1-b22d-db08499fe13c",
  "portraits|Premium": "43540933-f3d2-8134-b43b-fb8ea7173dbd",
  "automotive|Static": "43540933-f3d2-8124-a7fb-d8071f322763",
  "automotive|Classic": "43540933-f3d2-816d-a157-e8d333b22863",
  "automotive|After Dark": "43540933-f3d2-816a-808e-dbd181dcfec7",
  "events|Stundensatz": "43540933-f3d2-812f-a67a-c74871cb84fa",
  "events|Party 3h": "43540933-f3d2-8151-ba07-d553adccc0e2",
  "hochzeiten|Standesamt": "43540933-f3d2-81a9-83fe-d5d077108e06",
  "hochzeiten|Halbtag": "43540933-f3d2-8105-81b8-ec84cca4b289",
  "hochzeiten|Ganztag": "43540933-f3d2-813c-b0e4-db29cbc463c3",
  "business|Personen": "43540933-f3d2-81fb-b8bc-cac4b044db61",
  "business|Team-Portraits": "43540933-f3d2-8104-b3c3-e961635844fd",
  "business|Business Content": "43540933-f3d2-81b4-86ba-c62102de0cb4",
  "produktbilder|Produkt Basic": "43540933-f3d2-8104-9e9b-de07d3469476",
  "produktbilder|Produkt Plus": "43540933-f3d2-81a4-b7ff-e7796677e1af",
  "social-video|Reel Single": "43540933-f3d2-8176-8c18-d29a7d0a14bf",
  "social-video|Content Paket": "43540933-f3d2-81ec-a01f-fc259d2128d7",
  "social-video|Aftermovie": "43540933-f3d2-81d4-a6fd-f942b9d80b2b",
  "fotobox|Digital": "43540933-f3d2-8106-8a60-d0e5cdeb7079",
  "fotobox|Party": "43540933-f3d2-81c7-9cec-f744f6d02fc8",
  "fotobox|Hochzeit": "43540933-f3d2-8182-9af6-edaebd2f53b6",
};

// Ablauf-Checkliste, die jede neue Anfrage in Notion als Seiteninhalt bekommt
const NOTION_CHECKLISTE = [
  "Erstantwort gesendet (Mail Erstantwort)",
  "Im Angebotsrechner kalkuliert",
  "Angebotsposten eingetragen, Anfahrt km gesetzt",
  "Angebot in Lexware angelegt, Nummer bei \"Lexware Angebot\" eingetragen",
  "Angebot gesendet (Mail Angebot), Follow-up in 4 Tagen gesetzt",
  "Gebucht, Termin eingetragen, Mail Buchung gesendet",
  "Anzahlung erhalten",
  "Shooting erledigt",
  "Bilder geliefert, Galerie-Link eingetragen, Mail Bilder fertig gesendet",
  "Rechnung in Lexware geschrieben und bezahlt",
  "Portfolio-Freigabe geklärt",
];

// Seite, von der die Anfrage kam
const SEITEN = { "index.html": "Startseite", "leistungen.html": "Leistungen", "portfolio.html": "Portfolio", "impressum.html": "Impressum" };

const SPALTEN = ["Eingang", "Name", "E-Mail", "Telefon", "Art", "Paket", "Extras", "Wunschtermin", "Ort", "Nachricht", "Seite", "Notion"];

/* ---------- Web-App ---------- */

// Im Browser aufrufen zeigt nur, dass alles läuft.
function doGet() {
  return antwort({ ok: true, info: "TRy.media Anfragen: läuft" });
}

// Hierhin schickt die Website die Anfrage.
function doPost(e) {
  let daten;
  try {
    daten = JSON.parse((e && e.postData && e.postData.contents) || "{}");
  } catch (err) {
    return antwort({ ok: false, message: "Ungültige Daten" });
  }
  const lock = LockService.getScriptLock();
  const gesperrt = lock.tryLock(20000);
  // ohne Sperre könnten zwei gleichzeitige Anfragen dieselbe Nr bekommen; die Website bietet dann den Mail-Weg an
  if (!gesperrt) return antwort({ ok: false, message: "Gerade viel los" });
  try {
    const ergebnis = verarbeite(daten);
    // nach außen nur ja/nein, keine Links zu Tabelle oder Notion
    return antwort(ergebnis.ok ? { ok: true } : { ok: false, message: ergebnis.message || "Fehler" });
  } catch (err) {
    console.error(err);
    return antwort({ ok: false, message: "Interner Fehler" });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Zum Ausprobieren im Editor: testAnfrage auswählen und "Ausführen" ---------- */

function testAnfrage() {
  const ergebnis = verarbeite({
    Name: "Test Anfrage",
    email: EINSTELLUNGEN.empfaenger,
    Telefon: "+49 170 0000000",
    "Art des Shootings / Drehs": "Portraits",
    _kategorie: "portraits",
    Paket: "Classic",
    Extras: "Analoger Kleinbildfilm",
    Wunschtermin: "keine Angabe",
    Ort: "Konstanz",
    Nachricht: "Das ist nur ein Test aus dem Skript-Editor. Kann gelöscht werden.",
    _seite: "Test im Editor",
  });
  console.log(JSON.stringify(ergebnis, null, 2));
}

/* ---------- Ablauf ---------- */

function verarbeite(daten) {
  if (!daten || typeof daten !== "object") return { ok: false, message: "Ungültige Daten" };
  if (daten._honey) return { ok: true, spam: true }; // Spam-Bot: still ignorieren
  // Die Website schickt mit, wie lange der Assistent offen war. Fehlt der Wert, wird nicht geprüft
  // (ältere Version der Website im Zwischenspeicher).
  if (daten._dauer !== undefined && !(Number(daten._dauer) >= EINSTELLUNGEN.mindestSekunden * 1000)) {
    return { ok: false, message: "Zu schnell gesendet" };
  }

  const kategorie = zeile(daten._kategorie, 40);
  const a = {
    name: zeile(daten.Name, 120),
    email: zeile(daten.email || daten._replyto, 200),
    telefon: leer(zeile(daten.Telefon, 60)),
    art: zeile(daten["Art des Shootings / Drehs"], 200),
    kategorie: NOTION_KATEGORIE.hasOwnProperty(kategorie) ? kategorie : "", // nur bekannte Kategorien
    paket: leer(zeile(daten.Paket, 120)),
    extras: leer(zeile(daten.Extras, 600)),
    wunschtermin: leer(zeile(daten.Wunschtermin, 60)),
    ort: leer(zeile(daten.Ort, 200)),
    nachricht: leer(text(daten.Nachricht, 5000)),
    seite: SEITEN[zeile(daten._seite, 200)] || zeile(daten._seite, 40),
  };
  if (!a.name || !emailOk(a.email)) {
    return { ok: false, message: "Name oder E-Mail fehlt" };
  }
  // Betreff baut das Skript selbst, damit niemand von außen beliebige Betreffzeilen schicken kann
  const paketImBetreff = a.paket && !/noch nicht/i.test(a.paket) ? " (" + a.paket + ")" : "";
  a.betreff = ("Neue Anfrage: " + (a.art || "Anfrage") + paketImBetreff + " von " + a.name).slice(0, 200);

  // Doppelt abgeschickt (z. B. zweimal getippt): die erste ist schon angekommen, also einfach "ok"
  if (schonDa(a)) return { ok: true, doppelt: true };
  if (zuVieleVonMail(a.email)) return { ok: false, message: "Zu viele Anfragen von dieser Adresse" };
  if (zuViele()) return { ok: false, message: "Gerade zu viele Anfragen" };
  if (tagesLimitErreicht()) return { ok: false, message: "Tageslimit erreicht" };

  const jetzt = new Date();
  const ergebnis = { ok: false, notion: "", nr: 0, tabelle: "", mail: false, fehler: [] };

  try {
    const notion = inNotion(a, jetzt);
    ergebnis.notion = notion.url;
    ergebnis.nr = notion.nr || 0;
    if (notion.fehler) ergebnis.fehler.push("Notion " + notion.fehler);
  } catch (err) {
    ergebnis.fehler.push("Notion " + err);
  }
  try {
    ergebnis.tabelle = inTabelle(a, jetzt, ergebnis.notion);
  } catch (err) {
    ergebnis.fehler.push("Tabelle " + err);
  }
  try {
    sendeMail(a, jetzt, ergebnis);
    ergebnis.mail = true;
  } catch (err) {
    ergebnis.fehler.push("Mail " + err);
  }

  ergebnis.fehler.forEach(function (f) { console.error(f); });
  // angekommen, sobald die Anfrage mindestens an einer Stelle gelandet ist
  ergebnis.ok = ergebnis.mail || !!ergebnis.tabelle || !!ergebnis.notion;
  if (ergebnis.ok) merkeAngekommen(a);
  else ergebnis.message = "Konnte nicht gespeichert werden";
  return ergebnis;
}

/* ---------- 1. Notion ---------- */

function inNotion(a, jetzt) {
  const token = PropertiesService.getScriptProperties().getProperty("NOTION_TOKEN");
  if (!token) return { url: "", fehler: "" }; // Notion noch nicht eingerichtet

  const properties = {
    Name: { title: richText(a.name) },
    "E-Mail": { email: a.email },
    Kategorie: { select: { name: NOTION_KATEGORIE[a.kategorie] || "Sonstiges" } },
    Status: { select: { name: "Neu" } },
    Eingang: { date: { start: Utilities.formatDate(jetzt, EINSTELLUNGEN.zeitzone, "yyyy-MM-dd'T'HH:mm:ssXXX") } },
    Zusammenfassung: { rich_text: richText(zusammenfassung(a)) },
    "Gmail-Link": { url: gmailLink(a) },
  };
  if (a.telefon) properties.Telefon = { phone_number: a.telefon };
  if (a.nachricht) properties.Nachricht = { rich_text: richText(a.nachricht) };
  const termin = [a.wunschtermin, a.ort].filter(Boolean).join(", ");
  if (termin) properties.Wunschtermin = { rich_text: richText(termin) };

  // Felder für das Mini-CRM (Quelle, Termin, Ort, Leistung, Kundentyp)
  properties.Quelle = { select: { name: "Website" } };
  if (a.ort) properties.Ort = { rich_text: richText(a.ort) };
  const datum = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(a.wunschtermin || "");
  if (datum) properties.Termin = { date: { start: datum[3] + "-" + datum[2] + "-" + datum[1] } };
  const leistung = NOTION_LEISTUNG[a.kategorie + "|" + (a.paket || "")];
  if (leistung) properties.Leistung = { relation: [{ id: leistung }] };
  if (a.kategorie === "business" || a.kategorie === "produktbilder") properties.Kundentyp = { select: { name: "Business" } };
  // Fotobox: Mietbedingungen (PDF) gehören immer zum Angebot und kommen unterschrieben zurück
  const punkte = a.kategorie === "fotobox"
    ? NOTION_CHECKLISTE.map(function (p) { return p.indexOf("Angebot gesendet") === 0 ? "Angebot gesendet (Mail Angebot) mit Mietbedingungen-PDF, Follow-up in 4 Tagen gesetzt" : p; })
        .reduce(function (liste, p) { liste.push(p); if (p.indexOf("Angebot gesendet") === 0) liste.push("Mietbedingungen unterschrieben zurück"); return liste; }, [])
    : NOTION_CHECKLISTE;
  const checkliste = punkte.map(function (punkt) {
    return { object: "block", type: "to_do", to_do: { rich_text: [{ type: "text", text: { content: punkt } }], checked: false } };
  });

  // zwei Wege, je nach Notion-Version; der zweite nur, falls der erste nicht klappt
  const versuche = [
    {
      version: "2022-06-28",
      parent: { database_id: EINSTELLUNGEN.notionDatenbank },
      suche: "https://api.notion.com/v1/databases/" + EINSTELLUNGEN.notionDatenbank + "/query",
    },
    {
      version: "2025-09-03",
      parent: { type: "data_source_id", data_source_id: EINSTELLUNGEN.notionDatenquelle },
      suche: "https://api.notion.com/v1/data_sources/" + EINSTELLUNGEN.notionDatenquelle + "/query",
    },
  ];
  let fehler = "";
  for (let i = 0; i < versuche.length; i++) {
    const headers = { Authorization: "Bearer " + token, "Notion-Version": versuche[i].version };
    // laufende Nummer: höchste "Nr" in der Datenbank + 1 (ohne Lücken, anders als Notions eigene ID)
    const nr = naechsteNummer(versuche[i].suche, headers);
    if (nr) properties.Nr = { number: nr };
    else delete properties.Nr;
    const res = UrlFetchApp.fetch("https://api.notion.com/v1/pages", {
      method: "post",
      contentType: "application/json",
      muteHttpExceptions: true,
      headers: headers,
      payload: JSON.stringify({ parent: versuche[i].parent, properties: properties, children: checkliste }),
    });
    const code = res.getResponseCode();
    if (code >= 200 && code < 300) return { url: JSON.parse(res.getContentText()).url || "", nr: nr || 0, fehler: "" };
    fehler = code + " " + res.getContentText().slice(0, 300);
    if (code === 401 || code === 429) break; // falscher Schlüssel oder zu viele Anfragen: zweiter Weg hilft nicht
    // Verknüpfung zur Leistung klappt nur, wenn die Verbindung auch "Leistungen & Preise" sehen darf:
    // sonst ohne Leistung noch einmal versuchen, damit die Anfrage trotzdem in Notion landet
    if (properties.Leistung && (code === 400 || code === 404)) {
      delete properties.Leistung;
      i--;
    }
  }
  return { url: "", nr: 0, fehler: fehler };
}

// höchste vergebene Nummer suchen; 0, falls die Suche nicht klappt (dann bleibt "Nr" leer)
function naechsteNummer(url, headers) {
  const res = UrlFetchApp.fetch(url, {
    method: "post",
    contentType: "application/json",
    muteHttpExceptions: true,
    headers: headers,
    payload: JSON.stringify({
      filter: { property: "Nr", number: { is_not_empty: true } },
      sorts: [{ property: "Nr", direction: "descending" }],
      page_size: 1,
    }),
  });
  if (res.getResponseCode() !== 200) return 0;
  const seiten = JSON.parse(res.getContentText()).results || [];
  const nr = seiten.length && seiten[0].properties && seiten[0].properties.Nr ? Number(seiten[0].properties.Nr.number) || 0 : 0;
  return nr + 1;
}

function zusammenfassung(a) {
  const teile = [a.art || "Anfrage"];
  if (a.paket) teile.push("Paket " + a.paket);
  if (a.extras) teile.push("Extras: " + a.extras);
  return teile.join(" · ") + " (über den Anfrage-Assistenten)";
}

function gmailLink(a) {
  return "https://mail.google.com/mail/?authuser=" + encodeURIComponent(EINSTELLUNGEN.empfaenger) + "#search/" + encodeURIComponent('"' + a.email + '"');
}

function richText(t) {
  const teile = [];
  for (let i = 0; i < t.length && teile.length < 50; i += 1900) {
    teile.push({ type: "text", text: { content: t.slice(i, i + 1900) } });
  }
  return teile;
}

/* ---------- 2. Google-Tabelle ---------- */

function tabelle() {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty("TABELLE_ID");
  if (id) {
    try {
      return SpreadsheetApp.openById(id);
    } catch (err) {
      console.warn("Tabelle nicht gefunden, lege eine neue an");
    }
  }
  const ss = SpreadsheetApp.create(EINSTELLUNGEN.tabelleName);
  ss.setSpreadsheetTimeZone(EINSTELLUNGEN.zeitzone);
  const blatt = ss.getSheets()[0];
  blatt.setName("Anfragen");
  blatt.appendRow(SPALTEN);
  blatt.setFrozenRows(1);
  blatt.getRange(1, 1, 1, SPALTEN.length).setFontWeight("bold");
  blatt.getRange("A2:A").setNumberFormat("dd.MM.yyyy HH:mm");
  blatt.setColumnWidth(10, 360);
  props.setProperty("TABELLE_ID", ss.getId());
  return ss;
}

function inTabelle(a, jetzt, notionUrl) {
  const ss = tabelle();
  const blatt = ss.getSheetByName("Anfragen") || ss.getSheets()[0];
  blatt.appendRow(
    [jetzt, a.name, a.email, a.telefon, a.art, a.paket, a.extras, a.wunschtermin, a.ort, a.nachricht, a.seite, notionUrl].map(zelle)
  );
  return ss.getUrl();
}

// Text, der mit = + - @ beginnt (z. B. "+49 …"), sonst als Formel gelesen
function zelle(wert) {
  return typeof wert === "string" && /^[=+\-@]/.test(wert) ? "'" + wert : wert;
}

/* ---------- 3. E-Mail an dich ---------- */

function sendeMail(a, jetzt, ergebnis) {
  const zeilen = [
    ["Name", a.name],
    ["E-Mail", a.email],
    ["Telefon", a.telefon || "keine Angabe"],
    ["Art", a.art || "keine Angabe"],
    ["Paket", a.paket || "keine Angabe"],
    ["Extras", a.extras || "keine"],
    ["Wunschtermin", a.wunschtermin || "keine Angabe"],
    ["Ort", a.ort || "keine Angabe"],
    ["Nachricht", a.nachricht || "keine Angabe"],
  ];
  const eingang = Utilities.formatDate(jetzt, EINSTELLUNGEN.zeitzone, "dd.MM.yyyy 'um' HH:mm");
  const notionText = ergebnis.notion ? "In Notion eingetragen" + (ergebnis.nr ? " (Nr. " + ergebnis.nr + ")" : "") : "Notion: nicht eingetragen";
  const betreff = a.betreff || "Neue Anfrage von " + a.name;
  const kopieAn = PropertiesService.getScriptProperties().getProperty("KOPIE_AN") || "";

  const textBody =
    zeilen.map(function (z) { return z[0] + ": " + z[1]; }).join("\n") +
    "\n\nEingang: " + eingang + (a.seite ? " (" + a.seite + ")" : "") +
    "\n" + notionText + (ergebnis.notion ? ": " + ergebnis.notion : "") +
    (ergebnis.tabelle ? "\nTabelle: " + ergebnis.tabelle : "") +
    "\n\nEinfach auf Antworten tippen, dann geht deine Mail direkt an " + a.name + ".";

  const knopf = function (href, label, hell) {
    return '<a href="' + esc(href) + '" style="display:inline-block;margin:0 8px 8px 0;padding:10px 16px;border-radius:999px;text-decoration:none;font-weight:600;' +
      (hell ? "background:#f1f1f1;color:#111;" : "background:#111;color:#fff;") + '">' + esc(label) + "</a>";
  };
  const knoepfe = [knopf("mailto:" + a.email + "?subject=" + encodeURIComponent("Deine Anfrage bei TRy.media"), "Antworten")];
  if (a.telefon) {
    knoepfe.push(knopf("tel:" + a.telefon.replace(/[^\d+]/g, ""), "Anrufen", true));
    const wa = whatsappNummer(a.telefon);
    if (wa) knoepfe.push(knopf("https://wa.me/" + wa, "WhatsApp", true));
  }
  if (ergebnis.notion) knoepfe.push(knopf(ergebnis.notion, "In Notion öffnen", true));
  if (ergebnis.tabelle) knoepfe.push(knopf(ergebnis.tabelle, "Tabelle", true));

  const htmlBody =
    '<div style="font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif;font-size:15px;line-height:1.5;color:#111;max-width:600px">' +
    '<table style="border-collapse:collapse;width:100%">' +
    zeilen.map(function (z) {
      return '<tr><td style="padding:8px 12px 8px 0;border-bottom:1px solid #eee;color:#666;vertical-align:top;white-space:nowrap">' + esc(z[0]) +
        '</td><td style="padding:8px 0;border-bottom:1px solid #eee;white-space:pre-wrap">' + esc(z[1]) + "</td></tr>";
    }).join("") +
    "</table>" +
    '<p style="margin:20px 0 8px">' + knoepfe.join("") + "</p>" +
    '<p style="margin:12px 0 0;font-size:13px;color:#888">Eingang ' + esc(eingang) + (a.seite ? " · " + esc(a.seite) : "") + " · " + esc(notionText) + "</p>" +
    "</div>";

  const mail = {
    to: EINSTELLUNGEN.empfaenger,
    subject: betreff,
    body: textBody,
    htmlBody: htmlBody,
    replyTo: a.email,
    name: EINSTELLUNGEN.absenderName,
  };
  // Gmail leitet Mails, die man sich selbst schickt, nicht weiter. Deshalb die Kopie direkt ans private Postfach.
  // BCC, damit die private Adresse beim Antworten nie beim Kunden auftaucht.
  if (kopieAn) mail.bcc = kopieAn;
  MailApp.sendEmail(mail);
}

// deutsche Handynummer → internationales Format für wa.me (0170… → 49170…)
function whatsappNummer(tel) {
  let n = tel.replace(/[^\d+]/g, "");
  if (n.indexOf("+") === 0) n = n.slice(1);
  else if (n.indexOf("00") === 0) n = n.slice(2);
  else if (n.indexOf("0") === 0) n = "49" + n.slice(1);
  return n.length >= 8 ? n : "";
}

/* ---------- Hilfen ---------- */

function antwort(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Keine Trenn- oder Steuerzeichen (Komma, Semikolon, Klammern, Fragezeichen …), damit "Antworten an"
// und der Antworten-Knopf immer genau eine Adresse bekommen. Dieselbe Regel steht in js/anfrage.js.
function emailOk(email) {
  return /^[^\s@,;:<>()[\]"\\?]+@[^\s@,;:<>()[\]"\\?]+\.[^\s@,;:<>()[\]"\\?.]{2,}$/.test(email);
}

function zuViele() {
  return zaehle("anzahl-" + Utilities.formatDate(new Date(), EINSTELLUNGEN.zeitzone, "yyyyMMddHH"), 3600) > EINSTELLUNGEN.maxProStunde;
}

function zuVieleVonMail(email) {
  return zaehle("mail-" + kurz(email.toLowerCase()), 3600) > EINSTELLUNGEN.maxProMailStunde;
}

// true, wenn genau diese Anfrage (Adresse + Nachricht + Paket) gerade schon angekommen ist
function schonDa(a) {
  return !!CacheService.getScriptCache().get(doppeltSchluessel(a));
}

// erst merken, wenn die Anfrage wirklich gespeichert wurde (sonst würde ein zweiter Versuch verschluckt)
function merkeAngekommen(a) {
  CacheService.getScriptCache().put(doppeltSchluessel(a), "1", EINSTELLUNGEN.doppeltMinuten * 60);
}

function doppeltSchluessel(a) {
  return "doppelt-" + kurz([a.email.toLowerCase(), a.nachricht, a.paket, a.art].join("|"));
}

// Tageszähler in den Skripteigenschaften (CacheService hält höchstens 6 Stunden): Eintrag ZAEHLER_TAG
function tagesLimitErreicht() {
  const props = PropertiesService.getScriptProperties();
  const heute = Utilities.formatDate(new Date(), EINSTELLUNGEN.zeitzone, "yyyyMMdd");
  const alt = (props.getProperty("ZAEHLER_TAG") || "").split(":");
  const n = (alt[0] === heute ? Number(alt[1]) || 0 : 0) + 1;
  props.setProperty("ZAEHLER_TAG", heute + ":" + n);
  return n > EINSTELLUNGEN.maxProTag;
}

function zaehle(key, sekunden) {
  const cache = CacheService.getScriptCache();
  const n = Number(cache.get(key) || 0) + 1;
  cache.put(key, String(n), sekunden);
  return n;
}

// kurzer, gleichbleibender Schlüssel für den Zwischenspeicher (Schlüssel dürfen nicht beliebig lang sein)
function kurz(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8));
}

function text(wert, max) {
  return String(wert == null ? "" : wert).replace(/\r\n?/g, "\n").trim().slice(0, max);
}

function zeile(wert, max) {
  return text(wert, max).replace(/\s+/g, " ");
}

// Platzhalter der Website ("keine Angabe") als leer behandeln
function leer(wert) {
  return /^(keine angabe|keine)$/i.test(wert) ? "" : wert;
}

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
