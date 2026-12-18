# Anfragen über dein Google-Konto (statt FormSubmit)

Jede Anfrage aus dem Anfrage-Assistenten der Website landet damit an drei Stellen:

- als **E-Mail von deinem eigenen Gmail** an dich. Die Mail kommt von dir an dich und landet deshalb nicht im Spam. „Antworten“ geht direkt an die anfragende Person.
- in **Notion** in deiner Datenbank „TRy-Media – Anfragen“ (Status „Neu“, Kategorie, Wunschtermin …)
- in der **Google-Tabelle** „TRy.media Anfragen“ in deinem Drive als Sicherung

Der Code steht in `Code.gs` hier im Ordner. Einrichten dauert etwa 10 Minuten, am besten **am Computer**.

---

## 1. Skript anlegen

1. Öffne ein **privates Fenster** (Chrome: Inkognito). Mit mehreren angemeldeten Google-Konten kommt Google sonst durcheinander.
2. Geh auf **script.google.com** und melde dich mit **nikolajtry.media@gmail.com** an.
3. Klick auf **„Neues Projekt“**.
4. Klick oben links auf „Unbenanntes Projekt“ und nenne es **TRy.media Anfragen**.
5. Lösche im Editor alles, was dort steht (`function myFunction() …`).
6. Kopiere den kompletten Inhalt von `Code.gs` hinein und speichere (Diskettensymbol oder Strg+S).

## 2. Einmal testen (und Google die Erlaubnis geben)

1. Wähle oben neben „Ausführen“ die Funktion **testAnfrage** aus und klick auf **„Ausführen“**.
2. Google fragt nach einer Berechtigung: **„Berechtigungen prüfen“**, dann dein Business-Konto wählen.
3. Es kommt „Google hat diese App nicht überprüft“. Das ist normal, weil es dein eigenes Skript ist:
   unten auf **„Erweitert“**, dann **„Zu TRy.media Anfragen wechseln (unsicher)“**, dann **„Zulassen“**
   (falls Häkchen angezeigt werden: „Alle auswählen“).
4. Danach solltest du haben:
   - eine Mail **„Test: Neue Anfrage …“** im Posteingang
   - in Google Drive die Tabelle **„TRy.media Anfragen“** mit einer Testzeile

## 3. Als Web-App bereitstellen

1. Oben rechts **„Bereitstellen“**, dann **„Neue Bereitstellung“**.
2. Beim Zahnrad neben „Typ auswählen“ **„Web-App“** wählen.
3. Beschreibung: `Website`
   Ausführen als: **Ich** (nikolajtry.media@gmail.com)
   Zugriff: **Jeder**
4. **„Bereitstellen“**, dann die **Web-App-URL** kopieren. Sie endet auf `/exec`.
5. Schick mir die URL. Sie ist kein Geheimnis, sie steht danach sowieso im Code der Website.

## 4. Notion verbinden

1. Öffne **notion.so/profile/integrations** und klick auf **„Neue Integration“**.
   Name: `TRy.media Website`, Workspace: deiner, Typ: **Intern**. Speichern.
2. Kopiere den **„Interner Integrations-Secret“** (Internal Integration Secret).
   **Den bitte nicht in den Chat schicken**, er gehört nur ins Skript.
3. Im Skript-Editor links auf das **Zahnrad (Projekteinstellungen)**, ganz unten
   **„Skripteigenschaft hinzufügen“**:
   Eigenschaft: `NOTION_TOKEN`, Wert: der kopierte Secret. **Speichern**.
4. In Notion die Datenbank **„TRy-Media – Anfragen“** öffnen, oben rechts auf **•••**,
   dann **„Verbindungen“** und **TRy.media Website** hinzufügen.
5. Im Editor nochmal **testAnfrage** ausführen. Jetzt steht „Test Anfrage“ auch in Notion
   und in der Mail steht unten „In Notion eingetragen“. Die Testeinträge kannst du danach löschen.

Klappt Notion mal nicht, kommt die Anfrage trotzdem per Mail und in die Tabelle.
Unten in der Mail steht dann „Notion: nicht eingetragen“.

---

## Gut zu wissen

- **Kopie ans private Gmail:** Gmail leitet Mails, die man sich selbst schickt, nicht weiter. Deshalb schickt das Skript
  eine unsichtbare Kopie (BCC) ans private Postfach. Die Adresse steht nicht im (öffentlichen) Code, sondern in den
  Skripteigenschaften (Zahnrad, wie bei `NOTION_TOKEN`): Eigenschaft `KOPIE_AN`, Wert: die private Adresse.
  Ohne diese Eigenschaft geht keine Kopie raus.
- **Nummer in Notion:** Die Spalte „Nr“ ist eine normale Zahl. Das Skript nimmt die höchste Nummer und zählt 1 dazu,
  so gibt es keine Lücken. Löschst du den neuesten Eintrag, wird seine Nummer wieder frei.
- **Code geändert?** Bereitstellen, „Bereitstellungen verwalten“, Stift, Version **„Neue Version“**, Bereitstellen.
  Die URL bleibt dabei gleich.
- **Zurück zu FormSubmit:** in `js/config.js` bei `formEndpoint` wieder
  `https://formsubmit.co/ajax/nikolajtry.media@gmail.com` eintragen.
- **Zurück zu FormSubmit, Teil 2:** Die Content-Security-Policy in den HTML-Seiten erlaubt nur das Google-Skript.
  Bei FormSubmit dort in `connect-src` zusätzlich `https://formsubmit.co` eintragen.
- **Grenzen und Spam-Schutz (seit 18.12.2026):** Google erlaubt mit einem kostenlosen Konto rund 100 Mail-Empfänger
  pro Tag, jede Anfrage braucht 2 (Business plus Kopie). Deshalb nimmt das Skript an: höchstens 3 Anfragen pro
  E-Mail-Adresse und Stunde, 30 pro Stunde und 40 pro Tag insgesamt. Dieselbe Anfrage zweimal hintereinander zählt
  nur einmal, und was schneller als 3 Sekunden nach dem Öffnen des Assistenten kommt, ist ein Bot. Wird ein Limit
  erreicht, bietet die Website den Weg per E-Mail an, es geht also keine echte Anfrage verloren. Die Werte stehen
  oben im Code bei `EINSTELLUNGEN`; der Tageszähler erscheint als Skripteigenschaft `ZAEHLER_TAG` (nicht löschen nötig).
- **Fehler nachsehen:** im Skript-Editor links „Ausführungen“.
- **Mini-CRM (seit 13.12.2026):** Das Skript füllt in Notion zusätzlich „Quelle“ (Website), „Termin“ (aus dem
  Wunschtermin), „Ort“, „Leistung“ (das gewählte Paket aus „Leistungen & Preise“), bei Business-Anfragen
  „Kundentyp“ und schreibt eine Ablauf-Checkliste in die Seite. Die Paket-Zuordnung steht oben im Code bei
  `NOTION_LEISTUNG`. Damit die Leistung verknüpft werden kann, braucht die Verbindung **TRy.media Website** auch
  Zugriff auf die Seite **„TRy-Media – Angebote & Lexware“** (dort •••, „Verbindungen“). Fehlt der Zugriff, trägt
  das Skript die Anfrage einfach ohne Leistung ein.
