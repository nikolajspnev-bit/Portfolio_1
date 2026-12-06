# TRy.media – Portfolio-Webseite

Portfolio für Fotografie & Videografie. Reines HTML/CSS/JavaScript, ohne Build-Schritt,
läuft kostenlos auf **GitHub Pages**. Funktioniert auf Desktop und Handy.

| Seite | Inhalt |
| --- | --- |
| `index.html` (Start) | Über mich, Was ich mache, neueste Instagram-Posts, Anfrage-Kacheln und Kontakt (Hell/Dunkel-Schalter im Menü) |
| `portfolio.html` (Portfolio) | Projekt-Übersicht (Shootings) mit Filter → Tippen öffnet das ganze Shooting mit Fotos & Videos → Großansicht |
| `impressum.html` | Impressum & Datenschutz (Platzhalter – bitte ausfüllen!) |

## Die wichtigsten Dateien zum Bearbeiten

| Datei | Wofür |
| --- | --- |
| `js/projekte.js` | Deine Projekte/Shootings im Portfolio (Fotos & Videos) |
| `js/config.js` | Instagram- und YouTube-Einstellungen |
| `videos/` | Ordner für eigene Videodateien (MP4) |
| `index.html` | Texte der Startseite (Über mich, Leistungen, Kontakt) |
| `leistungen.html` | Seite „Leistungen“: Kategorien zum Antippen mit allen Paketen und Extras (Texte direkt dort ändern; ein Paket mit `is-hot` ist orange als „Beliebt“ hervorgehoben) |
| `images/about.jpg` | Dein Portrait für "Über mich" |
| `images/logo.webp`, `logo-full.webp`, `logo-icon.webp` | Logo im Menü (ohne „FOTO / VIDEO“), im Footer (komplett) und als „TRy“-Zeichen auf dem Handy; Browser-Tab-Symbol: `try-favicon-32.png`, `try-favicon-192.png`, `try-apple-touch-icon.png` (bei einem neuen Logo neue Dateinamen wählen, sonst zeigen Handys lange das alte Symbol) |
| `css/style.css` | Design – ganz oben bei `:root` kannst du z. B. das Orange (`--orange`) ändern |

## 1. Eigene Shootings ins Portfolio

Das Portfolio ist nach **Projekten** aufgebaut: In der Übersicht sieht man pro Shooting ein Cover-Bild.
Tippt man darauf, öffnet sich das Shooting mit allen Fotos und Videos. Jedes Projekt
hat einen eigenen Link zum Teilen, z. B. `portfolio.html#/golden-hour`.

So legst du ein neues Shooting an:

1. Ordner anlegen, z. B. `images/portfolio/hochzeit-anna/`
2. Die Bilder hineinlegen und durchnummerieren: `01.jpg`, `02.jpg`, `03.jpg` …
   *(Tipp: vorher auf ca. 2000 px Breite verkleinern, als JPG – dann lädt die Seite schnell.)*
3. In `js/projekte.js` einen Eintrag hinzufügen:

   ```js
   {
     id: "hochzeit-anna",
     title: "Hochzeit Anna & Tom",
     category: "Hochzeit",
     date: "Mai 2026",
     location: "Hamburg",
     description: "Ein kurzer Text zum Shooting.",
     images: bilder("hochzeit-anna", 12),   // lädt 01.jpg bis 12.jpg aus dem Ordner
   },
   ```
4. Die Platzhalter-Projekte (und ihre Ordner in `images/portfolio/`) löschen.

- Das **erste Bild** ist automatisch das Cover. Ein anderes Cover setzt du mit `cover: "images/portfolio/hochzeit-anna/07.jpg"`.
- Aus den **Kategorien** entstehen automatisch die Filter-Buttons über der Übersicht
  (aktuell: Unternehmen, Fuji X-E5, Portrait, Event, Produkt, Social Media, Analog).
- **Großes Foto oben auf der Startseite:** Mit `startseite: [1, 6, 9]` wählst du Bildnummern eines Projekts aus.
  Die Bilder aller Projekte wechseln dort automatisch durch (alle 6 Sekunden, mit langsamem Zoom);
  unten rechts steht der Projektname mit Link. Projekte ohne `startseite` zeigen dort ihr Cover.
  Platzhalter-Grafiken (.svg) erscheinen nie auf der Startseite.
- **„Neu“-Hinweis:** Mit `neu: "Pferde-Shooting"` bekommt ein Projekt oben auf der Startseite einen
  Hinweis „Neu: Pferde-Shooting“, der direkt zum Projekt führt, und ein „Neu“-Abzeichen auf seiner Kachel.
  Wenn das Projekt nicht mehr neu ist, die Zeile einfach wieder löschen.
- Heißen deine Dateien anders, geht auch eine Liste: `images: ["images/portfolio/x/a.jpg", "images/portfolio/x/b.jpg"]`.

### Videos im Portfolio

Jedes Projekt kann beliebig viele Videos haben – sie erscheinen im Shooting unter „Videos“ über den Fotos
und spielen beim Antippen groß ab. Einfach den Link in `videos: [ … ]` eintragen:

```js
{
  id: "festival-2026",
  title: "Festival 2026",
  category: "Event",
  images: bilder("festival-2026", 10),
  videos: [
    "https://www.youtube.com/watch?v=XXXXXXXXXXX",   // YouTube-Video
    "https://youtube.com/shorts/XXXXXXXXXXX",         // YouTube Short → wird automatisch hochkant gezeigt
    "https://vimeo.com/123456789",                     // Vimeo
    "videos/aftermovie.mp4",                            // eigene Datei aus dem Ordner videos/
  ],
},
```

- Ein Projekt darf auch **nur aus Videos** bestehen (dann einfach `images` weglassen).
- Mit mehr Angaben: `{ link: "videos/reel.mp4", cover: "images/portfolio/x/cover.jpg", title: "Mein Reel", vertical: true }`
  – `cover` ist das Vorschaubild (bei YouTube automatisch), `vertical: true` für Hochformat.
- **Tipp:** Lade längere Videos am besten auf YouTube hoch und trage nur den Link ein. Eigene Dateien
  sollten klein sein (als MP4, unter ca. 50 MB – GitHub erlaubt max. 100 MB pro Datei).
- YouTube und Vimeo werden erst geladen, wenn jemand auf „Abspielen“ tippt (YouTube im datenschutzfreundlichen „nocookie“-Modus).
- Die Beispiel-Videos in `videos/` sind nur Platzhalter.

### Fuji X-E5 Rezepte

**„Fuji X-E5 Rezepte“** ist ein Ordner im Portfolio: Tippt man darauf, erscheint pro Rezept eine Kachel
(mit Filmsimulation und Anzahl Bilder). Jedes Rezept hat seine eigene Seite mit allen Einstellungen als
Datenblatt, einem Button **„Rezept kopieren“** und der Galerie – plus „Nächstes Rezept“.
Dein **Lieblingsrezept** markierst du mit `favorit: true`: Es bekommt ein ★-Abzeichen, steht immer an
erster Stelle und liefert das Cover des Ordners. Jedes Rezept hat einen eigenen Link zum Teilen,
z. B. `portfolio.html#/fuji-x-e5-rezepte/kodak-portra-400`.

**Quellen meiner Rezepte:** meistens [Fuji X Weekly](https://fujixweekly.com/) oder
[filmsimrecipes.com](https://filmsimrecipes.com/). Rezeptnamen dort nachschlagen, indem man die
Einstellungen aus den Metadaten der Original-JPEGs (Filmsimulation, Körnung, Color Chrome,
Weißabgleich-Verschiebung, Lichter/Schatten, Farbe, Schärfe, Rauschreduzierung, Klarheit,
Dynamikbereich) mit den Rezepten vergleicht. Originale dafür über GitHub hochladen
(„Add file → Upload files“), weil Chat/WhatsApp/Instagram die Metadaten entfernen.

So fügst du ein Rezept hinzu:
1. Ordner anlegen, z. B. `images/portfolio/fuji-rezepte/portra-400/`, Bilder als `01.jpg`, `02.jpg` … hinein.
2. In `js/projekte.js` beim Projekt `fuji-x-e5-rezepte` unter `rezepte` einen Eintrag ergänzen:

   ```js
   {
     name: "Kodak Portra 400",
     favorit: true,                     // optional: dein Lieblingsrezept
     hinweis: "Warm und weich – perfekt für Golden Hour",
     einstellungen: {
       "Filmsimulation": "Classic Negative",
       "Körnung": "Schwach, klein",
       "Weißabgleich": "Auto, +2 Rot / −4 Blau",
       // … so viele Zeilen wie du möchtest
     },
     images: bilder("fuji-rezepte/portra-400", 6),
   },
   ```
3. Kennst du die Einstellungen (noch) nicht, einfach `einstellungen: {}` lassen – dann wird der
   Einstellungs-Block samt „Rezept kopieren“ ausgeblendet und nur die Galerie gezeigt.

### Über-mich-Foto

Das Portrait liegt unter `images/about.jpg` (Format 4:5, Hochformat). Für ein neues Foto einfach die Datei
mit gleichem Namen ersetzen – am besten vorher auf 4:5 zuschneiden.

## 2. Instagram: immer der neueste Post

Instagram erlaubt es nicht, den Feed ohne Anmeldung direkt auf einer Webseite auszulesen.
Deshalb nutzt die Seite den kostenlosen Dienst **Behold**, der deinen Feed sicher bereitstellt
und sich automatisch aktualisiert:

1. Auf <https://behold.so> kostenlos registrieren.
2. Dein Instagram-Konto verbinden *(dafür muss es ein Business- oder Creator-Konto sein – kann man in der
   Instagram-App unter Einstellungen → Kontotyp kostenlos umstellen)*.
3. Einen neuen Feed vom Typ **JSON** anlegen und die Feed-URL kopieren (sieht aus wie `https://feeds.behold.so/AbC123xyz`).
4. In `js/config.js` eintragen:

   ```js
   feedUrl: "https://feeds.behold.so/AbC123xyz",
   ```

Fertig – ab dann zeigt die Startseite deinen **neuesten Post** (mit Datum und Text) plus die davor.
Das Layout passt sich an die Anzahl an: bei 2–3 Posts stehen alle gleich groß im Hochformat nebeneinander,
ab 5 Posts gibt es einen großen und 4 kleine daneben. Mit `postCount: 3` in `js/config.js` bleibt es
immer bei drei gleich großen Posts. Neue Posts erscheinen automatisch (je nach Behold-Tarif mit etwas Verzögerung). Ein Klick öffnet den Post direkt auf Instagram. Solange keine Beiträge da sind,
erscheint stattdessen eine „Folge mir auf Instagram“-Karte.

*Technik (Datenschutz): Ein automatischer Ablauf auf GitHub (`.github/workflows/instagram-feed.yml`,
Skript `tools/instagram_feed.py`) holt alle 3 Stunden den Behold-Feed und speichert die Beiträge in
`data/instagram.json` und die Bilder in `images/instagram/`. Die Startseite liest nur diese Dateien,
Besucher laden also nichts von Behold oder Instagram. Sofort aktualisieren: auf GitHub unter
**Actions → Instagram-Feed → Run workflow**.*

Prüfe außerdem in `js/config.js`, ob `username` dein richtiger Instagram-Name ist.

## 3. YouTube: immer das neueste Video

> Seit Dezember 2026 ist der YouTube-Bereich auf der Startseite ausgeblendet (das neueste Video war von 2023).
> Zum Zurückholen den Abschnitt aus dem Branch `backup-vor-redesign` in `index.html` übernehmen und `js/youtube.js` wieder einbinden.

Auf der Startseite erscheint automatisch dein **neuestes YouTube-Video** groß (mit Titel und Datum).
Ein Klick öffnet das Video auf YouTube. Dafür brauchst du nur deine **Kanal-ID**
– kein Konto bei einem anderen Dienst:

1. Deine Kanal-ID finden (beginnt mit `UC…`, ca. 24 Zeichen):
   - am PC: YouTube öffnen → Profilbild → **Einstellungen** → **Erweiterte Einstellungen** → „Kanal-ID“ kopieren
     (direkter Link: <https://www.youtube.com/account_advanced>), **oder**
   - auf deiner Kanalseite unter der Beschreibung auf „…mehr“ → **Kanal teilen** → **Kanal-ID kopieren**.
2. In `js/config.js` bei `youtube` eintragen:

   ```js
   channelId: "UCxxxxxxxxxxxxxxxxxxxxxx",
   ```

Fertig. Neue Videos erscheinen automatisch (mit etwas Verzögerung, spätestens nach etwa 4 Stunden).
Aktuell eingestellt: **nur das neueste Video, ohne Shorts** (`videoCount: 1`, `shorts: false`).
Mit z. B. `videoCount: 4` erscheinen zusätzlich die 3 Videos davor, mit `shorts: true` auch Shorts.
Solange keine Kanal-ID eingetragen ist, erscheint eine „Abonniere meinen YouTube-Kanal“-Karte.

*Technik (Datenschutz): Ein automatischer Ablauf auf GitHub (`.github/workflows/youtube-feed.yml`) holt alle 4 Stunden
den öffentlichen RSS-Feed deines Kanals und speichert die Videos in `data/youtube.json` und die Vorschaubilder
in `images/youtube/`. Die Startseite liest nur diese Dateien, Besucher laden also nichts von YouTube,
bevor sie ein Video anklicken.
Sofort aktualisieren: auf GitHub unter **Actions → YouTube-Feed → Run workflow**.
Wichtig: Die zeitgesteuerten Abläufe (YouTube und Instagram) laufen nur, wenn `main` der Standard-Branch
des Repos ist (Settings → General → Default branch). GitHub pausiert solche Abläufe außerdem, wenn im Repo
60 Tage lang nichts passiert; dann kommt eine E-Mail, und ein Klick auf „Enable workflow“ reicht.*

## 4. Anfrage-Assistent (statt Kontaktformular)

Anfragen laufen über einen **Assistenten in 5 kurzen Schritten** (`js/anfrage.js`):
1. Was planst du? (Kacheln, eine pro Kategorie), 2. Welches Paket? (oder „Weiß ich noch nicht“),
3. Extras, 4. Wann und wo? (optional), 5. Name, E-Mail, Telefon, Nachricht → „Anfrage senden“.
Bei „Sonstiges“ fällt der Paket-Schritt weg.

Er öffnet sich über den orangen Menü-Button **„Anfragen“** (am Handy der Brief-Knopf), über die Kacheln
unten auf der Startseite, über „Paket anfragen“ auf der Seite Leistungen (dann sind Kategorie und Paket
schon gewählt) und über „Anfrage stellen“ im Portfolio (passende Kategorie zum Projekt).
Links wie `index.html?art=automotive&paket=Classic` öffnen ihn direkt mit dieser Auswahl.

**Kategorien, Pakete und Extras** stehen in **`js/leistungen-daten.js`**. Daraus entstehen die Seite
„Leistungen“ und die Auswahl im Assistenten. Ein Foto für eine Kachel trägst du dort mit `bild:` ein,
ohne Foto zeigt die Kachel ein Symbol. Extras mit `waehlbar: true` kann man im Assistenten antippen.

**Wohin die Anfragen gehen** steht in `js/config.js` unter `kontakt.formEndpoint`:

- **Google Apps Script** in deinem Business-Google-Konto (empfohlen, Code und Anleitung in
  `tools/google-anfragen/`): Mail von deinem eigenen Gmail (landet nicht im Spam), Eintrag in Notion
  („TRy-Media – Anfragen“, Status „Neu“) und eine Zeile in der Google-Tabelle „TRy.media Anfragen“.
  Einrichten: `tools/google-anfragen/ANLEITUNG.md`, danach die Web-App-URL bei `formEndpoint` eintragen.
- **FormSubmit** (`https://formsubmit.co/ajax/nikolajtry.media@gmail.com`) als Ausweichlösung.
  Beim ersten Absenden kommt eine Mail mit „Activate Form“, die einmal bestätigt werden muss.
  Nachteil: Gmail sortiert diese Mails gern in den Spam.

Klappt das Senden nicht, bietet der Assistent automatisch an, die Anfrage per E-Mail zu schicken,
mit allen Angaben schon ausgefüllt (Adresse: `kontakt.email` in `js/config.js`).

## Änderungen sofort sichtbar machen (Browser-Cache)

Browser speichern CSS- und JavaScript-Dateien bis zu 10 Minuten zwischen. Damit nach einer Änderung
an `css/` oder `js/` alle sofort die neue Version bekommen, hängen die Seiten eine Versionsnummer an
(`js/anfrage.js?v=…`). Nach eigenen Änderungen an diesen Dateien einfach einmal ausführen:

```bash
python3 tools/version.py
```

Wenn du selbst gerade etwas nicht siehst: Seite neu laden (am Handy Tab schließen und neu öffnen,
am PC Strg + Shift + R bzw. Cmd + Shift + R).

## Lokal ansehen

Am besten über einen kleinen lokalen Server (dann funktionieren Schriften, Instagram- und YouTube-Feed wie online):

```bash
python3 -m http.server 8000
# dann http://localhost:8000 öffnen
```

---

Schriften: [Syne](https://gitlab.com/bonjour-monde/fonderie/syne-typeface) und [Inter](https://rsms.me/inter/),
beide unter der SIL Open Font License, lokal eingebunden (keine Verbindung zu Google).
