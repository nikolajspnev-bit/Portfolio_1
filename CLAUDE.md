# Absprachen mit Nikolaj für dieses Portfolio

Statische Seite (HTML/CSS/JS, kein Build), live über GitHub Pages aus dem Branch `main`.
Adresse seit Dezember 2026: **https://try-media.de** (Domain bei INWX, Datei `CNAME` im Repo nicht löschen;
www.try-media.de und die alte github.io-Adresse leiten dorthin weiter). Absolute Links nur in sitemap.xml und robots.txt.
Antworten an Nikolaj auf Deutsch.

## Neue Bilder → neues Projekt
- Nikolaj lädt Bilder in einen Upload-Ordner im Repo-Wurzelverzeichnis (z. B. `Charlene Portrait/`, mit README).
- Daraus die besten Bilder auswählen (keine Fast-Duplikate), auf max. 2000 px verkleinern, Metadaten entfernen,
  als `images/portfolio/<id>/01.jpg …` speichern und in `js/projekte.js` als Projekt eintragen.
- Reihenfolge so wählen, dass die Galerie-Spalten unten gleichmäßig enden (Desktop und Handy).
- 2–3 starke Bilder unter `startseite: [...]` eintragen, damit sie oben im großen Foto der Startseite mitlaufen.
- **Der „Neu“-Hinweis (`neu: "…"`) wandert immer zum neuesten Projekt** – das darf ohne Nachfrage passieren,
  sobald Nikolaj neue Bilder für ein Projekt gibt. Es gibt immer nur ein Projekt mit `neu`.
- Danach die Original-Bilder aus dem Upload-Ordner löschen, die README dort bleibt.
- Sind Personen gut erkennbar, kurz nachfragen, ob sie mit der Veröffentlichung einverstanden sind.

## Texte und Technik
- Texte, die Nikolaj irgendwo einfügen soll (Google-Profil, Mails, Notion, Instagram …), immer allein in einen
  Code-Block zum Kopieren setzen. Erklärungen nur außerhalb davon, nie im selben Block oder dazwischen.
- Keine Gedankenstriche (– oder —) in sichtbaren Texten; stattdessen Komma, Punkt oder Doppelpunkt.
  Ausnahme: der Projekttitel „E30 und E28 - Ausfahrt durch den Schwarzwald“ bleibt so.
- Nach jeder Änderung an CSS/JS `python3 tools/version.py` ausführen (Cache-Versionen in den HTML-Dateien).
  Es trägt auch die sha256-Hashes der kleinen `<script>` im `<head>` in die Content-Security-Policy ein, also
  auch nach Änderungen an diesen Inline-Skripten ausführen.
- Seit 18.12.2026 hat jede Seite eine **Content-Security-Policy** per Meta-Tag (nur eigene Dateien; Google-Skript
  in `connect-src`; youtube-nocookie und Vimeo in `frame-src`; i.ytimg.com in `img-src`) plus Referrer-Policy.
  Neuer fremder Dienst (z. B. Besucherzähler, FormSubmit) → in allen 4 HTML-Dateien in die CSP eintragen,
  sonst blockt der Browser ihn. Keine Inline-Event-Handler (`onclick=`) einbauen.
- Platzhalter-Projekte (ab „golden-hour“ in js/projekte.js) sind seit 18.12.2026 mit `ausgeblendet: true` versteckt.
- Vor dem Push im Browser testen (Handy- und Desktop-Breite).
- Fuji-Rezepte stammen meist von Fuji X Weekly oder filmsimrecipes.com.
- YouTube-Bereich liest `data/youtube.json` und `images/youtube/`. Beides schreibt der GitHub-Workflow
  `.github/workflows/youtube-feed.yml` (alle 4 Stunden); nicht von Hand bearbeiten.
- Instagram-Bereich liest `data/instagram.json` und `images/instagram/`. Beides schreibt der GitHub-Workflow
  `.github/workflows/instagram-feed.yml` (alle 3 Stunden, Quelle Behold-Feed aus js/config.js); nicht von Hand bearbeiten.
- Datenschutz: Besucher sollen beim Seitenaufruf nichts von fremden Diensten laden (kein Behold, kein i.ytimg.com,
  kein rss2json). Kommt ein YouTube-Video ins Portfolio, ein eigenes Cover (`cover:`) mitgeben, sonst lädt media.js
  das Vorschaubild von i.ytimg.com. Datenschutzerklärung steht in impressum.html#datenschutz.

## Design (Stand Dezember 2026)
**Stand vor dem Redesign (6.12.2026) liegt im Branch `backup-vor-redesign`.**
**Seit 6.12.2026 ist Entwurf 4 live:** Entwurf 3 als Grundlage, dazu Hell/Dunkel-Schalter im Menü (Sonne/Mond,
`data-theme` auf `<html>`, ohne Wahl gilt die Geräteeinstellung, gemerkt in localStorage „theme“; helle Farben
am Ende von css/style.css), Kacheln ohne Foto kräftig orange, Etiketten ohne Nummern, Analog nur als kleiner Link
bei „Über mich“, „Alle Links“-Block auf der Startseite entfernt. Der YouTube-Bereich war kurz raus und steht
seit 13.12.2026 auf Nikolajs Wunsch wieder unter Instagram (Kontakt danach ohne `section-alt`). Nicht ungefragt entfernen.
Ein Magazin-Entwurf (Serifenschrift, beiger Grund, Orange nur als Akzent) gefiel nicht: **Orange muss kräftig
sein**, Syne + Inter bleiben, Analog soll wenig Aufmerksamkeit bekommen (eher für ihn und Privatkunden).
**Entwurf 3 war seit 5.12.2026 live.** Die Seite davor (mit Collage) liegt als Backup im Branch
`backup-alte-version`; die drei Entwürfe als Branches `entwurf-1` bis `entwurf-3`.
- Seit 5.12.2026 gibt es `leistungen.html` (Menüpunkt „Leistungen“): Kategorien zum Antippen, nur deren Pakete
  erscheinen (js/leistungen.js). Keine Preise. Stand davor als Backup im Branch `backup-vor-leistungen`.
  Seit 13.12.2026 darunter „So läuft's“ (5 Schritte, `.steps`) und „Gut zu wissen“ (häufige Fragen, `.faq`, `<details>`),
  Inhalte aus den Konditionen der Preisliste 2026 (Anfahrt 30 km frei, 30 % Anzahlung ab 150 €, 24 h verschieben,
  7 bis 14 Tage Lieferung, keine RAW, Nutzung, § 19 UStG). Ändern sich die Konditionen, dort mit anpassen.
- Pakete, Kategorien und Extras stehen in `js/leistungen-daten.js` (eine Quelle für Leistungen-Seite und Anfrage).
  Fotobox: seit 13.12.2026 eigene Kategorie `fotobox` („Fotobox“, Marke TRy-Booth im Text) mit den drei Paketen
  der Preisliste 2026 (Digital, Party, Hochzeit) und eigenen `extras` (Drucke, Mietdauer, Betreuung, mit Foto-Paket);
  Kategorien ohne `extras` zeigen die allgemeinen Extras. Bei Events und Hochzeiten nur ein Hinweis auf die Fotobox.
  Foto der Box fehlt noch, dann `bild:` bei `fotobox` eintragen. „Sonstiges“ ist im Assistenten eine breite Leiste.
  Mietbedingungen der Fotobox (Haftung, Einverständniserklärung, ausfüllbares PDF) liegen in `tools/fotobox/`
  (seit 13.12.2026). Sie gehen bei jedem Fotobox-Angebot mit: Angebotsrechner (Artifact, Knopf „Als Gmail-Entwurf“
  legt den Entwurf im verbundenen privaten Gmail an und hängt das PDF an), Notion-Formeln „Mail Angebot“ und
  „Lexware Nachbemerkung“ (Absatz bei Kategorie TRy-Booth), Checkliste „Mietbedingungen unterschrieben zurück“.
  PDF geändert → auch im Angebotsrechner als Datei neu veröffentlichen.
- Seit 5.12.2026 statt Kontaktformular der **Anfrage-Assistent** (`js/anfrage.js`, 5 Schritte im Fenster):
  Menü-Button „Anfragen“ (Handy: Brief-Knopf), Kacheln unten auf der Startseite, „Paket anfragen“ auf der
  Leistungen-Seite (`data-anfrage…`-Attribute), Links mit `?art=…&paket=…`. Stand davor im Branch
  `backup-vor-anfrage-assistent`. Bis 640 px zeigt das Menü Portfolio, Leistungen, den Hell/Dunkel-Schalter und
  (bis 560 px) den Brief-Knopf; „Start“ fällt dort weg, das Logo führt zur Startseite.
- Seit 5.12.2026 gehen Anfragen an ein **Google Apps Script** im Business-Konto (nikolajtry.media@gmail.com):
  Mail von seinem Gmail, Eintrag in Notion „TRy-Media – Anfragen“, Zeile in Google-Tabelle „TRy.media Anfragen“.
  Code und Anleitung in `tools/google-anfragen/`, Web-App-URL in `js/config.js` (`kontakt.formEndpoint`).
  Code.gs geändert → Nikolaj muss es im Editor einfügen und als neue Version bereitstellen.
  Mail geht an das Business-Konto plus BCC ans private Gmail (Selbst-Mails leitet Gmail nicht weiter); die private
  Adresse steht seit 18.12.2026 nur noch in der Skripteigenschaft `KOPIE_AN`, nicht im öffentlichen Repo.
  Spam-Schutz im Skript (seit 18.12.2026): 3 pro E-Mail und Stunde, 30 pro Stunde, 40 pro Tag, Doppelte 10 Min.
  ignorieren, Mindestdauer 3 s (`_dauer` aus anfrage.js); Betreff baut das Skript selbst. E-Mail-Regel steht
  gleich in Code.gs (`emailOk`) und js/anfrage.js.
  Notion-Spalte „Nr“ ist eine Zahl (höchste Nr + 1, vergibt das Skript); Notions eigene ID-Spalte zählt mit Lücken.
- Seit 13.12.2026 ist „TRy-Media – Anfragen“ ein **Mini-CRM**: neue Felder (Quelle, Termin, Anrede, Kundentyp,
  Angebotsposten, Auftragswert, Anzahlung, Follow-up, Lexware-Nummern, Absagegrund …), Formeln für fertige Mail-Texte
  und Lexware-Blöcke, Tabs Pipeline/Offene Angebote/Aufträge/Kalender/Auswertung (12 Diagramme, Notion-Maximum).
  Zusatzseite „TRy-Media – Angebote & Lexware“ (privat in Notion) mit „Leistungen & Preise“ (Preisliste 2026 als
  Datenbank), „Angebotsposten“ und „E-Mail-Vorlagen“. Bestehende Spalten nicht umbenennen oder Typ ändern:
  das Apps Script und die Aufgabe „Anfragen sortieren“ schreiben hinein.
  Zurück zu FormSubmit: URL in config.js tauschen; Stand davor im Branch `backup-vor-google-anfragen`.
- `entwurf-1`: ruhig im Apple-Stil (Inter, Vollbild-Foto, „Ausgewählte Arbeiten“). Feedback: zu langweilig.
- `entwurf-2`: Poster-Stil (Filmstreifen, oranges Laufband, Projekt-Mosaik, Leistungen in Riesenschrift,
  oranger Kontakt). Feedback: zu viel; Streifen und Riesenschrift gefallen nicht.
- `entwurf-3`: jetzige Seite + Vollbild-Foto mit Bildwechsel oben, Leistungen mit Foto statt Icon,
  Portfolio-Animationen (Kachel wächst ins Projekt, Titelbild, Einblenden beim Scrollen, weiches Filtern).
- Mag er: Vollbild-Foto oben, Animationen. Nicht: Filmstreifen/Laufband, schwer lesbare Riesenschrift,
  Projekte auf der Startseite (Portfolio bleibt eine eigene Seite, dort sollen mehr Bilder hin).
