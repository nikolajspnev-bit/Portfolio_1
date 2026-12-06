/*
 * DEINE LEISTUNGEN UND PAKETE (eine Quelle für alles)
 * ====================================================
 * Aus dieser Datei entstehen automatisch:
 *   - die Seite "Leistungen" (Kategorien zum Antippen, Pakete, Extras)
 *   - der Anfrage-Assistent (Kacheln, Pakete und Extras zum Antippen, js/anfrage.js)
 * Änderst du hier ein Paket, ist es überall geändert.
 *
 *   id        kurzer Name für Links, z. B. leistungen.html#automotive (nicht mehr ändern)
 *   titel     Name der Kategorie
 *   text      ein Satz unter der Überschrift
 *   bild      optional, Foto für die Kachel im Anfrage-Assistenten (ohne Foto: Symbol)
 *   anfrage   Text auf dem Anfrage-Button (z. B. "Auto-Shooting anfragen")
 *   pakete    name, punkte (Liste) und optional:
 *               tag: "Golden Hour / Night"   kleine Zeile über dem Namen
 *               beliebt: true                 orange hervorgehoben (tag wird dann zum Abzeichen)
 *   hinweis   optional, kleiner Text unter den Paketen
 *
 * Bei den Extras bestimmt "waehlbar: true", ob man sie im Formular antippen kann.
 * Keine Gedankenstriche in den Texten verwenden.
 */
window.LEISTUNGEN = {
  kategorien: [
    {
      id: "portraits",
      bild: "images/leistungen/fotografie.jpg",
      titel: "Portraits",
      text: "Einzel-, Paar-, Freundes- oder Familienportraits, draußen oder an einer Location deiner Wahl.",
      anfrage: "Portraits anfragen",
      pakete: [
        { name: "Mini",
          punkte: ["30 Minuten Shooting", "1 Location, 1 Outfit", "8 bearbeitete Bilder", "Online-Galerie zum Download"] },
        { name: "Classic", beliebt: true,
          punkte: ["60 Minuten Shooting", "bis zu 2 Outfits", "15 bearbeitete Bilder", "Vorgespräch zu Look & Location", "Online-Galerie zum Download"] },
        { name: "Premium",
          punkte: ["2 Stunden Shooting", "bis zu 2 Locations", "30 bearbeitete Bilder", "Online-Galerie zum Download"] },
      ],
    },
    {
      id: "automotive",
      bild: "images/leistungen/videografie.jpg",
      titel: "Automotive",
      text: "Für Privatfahrzeuge, Tuning-Projekte, Oldtimer und Händler.",
      anfrage: "Auto-Shooting anfragen",
      pakete: [
        { name: "Static",
          punkte: ["60 Minuten Shooting", "Standaufnahmen an 1 Spot", "12 bearbeitete Bilder", "inkl. Detailaufnahmen"] },
        { name: "Classic", beliebt: true,
          punkte: ["2 Stunden Shooting", "Static, Details & Rollings*", "25 bearbeitete Bilder", "bis zu 2 Spots"] },
        { name: "After Dark", tag: "Golden Hour / Night",
          punkte: ["3 Stunden, Golden Hour oder Nacht", "Static, Details & Rollings*", "35 bearbeitete Bilder"] },
      ],
      hinweis: "* Rollings nur mit Begleitfahrzeug und Fahrer:in, auf geeigneten Strecken und unter Einhaltung der StVO.",
    },
    {
      id: "events",
      titel: "Events",
      text: "Geburtstage, private Feiern, Vereins- und Firmenevents, unauffällig begleitet. Auf Wunsch mit Fotobox.",
      anfrage: "Event anfragen",
      pakete: [
        { name: "Stundensatz", tag: "Flexibel",
          punkte: ["Mindestbuchung 2 Stunden", "ca. 25 bis 35 bearbeitete Bilder pro Stunde", "Online-Galerie zum Download"] },
        { name: "Party 3h", tag: "Geburtstag & Feier", beliebt: true,
          punkte: ["3 Stunden Begleitung", "ca. 80 bis 100 bearbeitete Bilder", "Gruppenfoto inklusive", "Vorschau-Bilder nach 48 h"] },
        { name: "Halbtag / Ganztag", tag: "Größere Anlässe",
          punkte: ["Halbtag 4 Stunden, Ganztag 8 Stunden", "ca. 100 bearbeitete Bilder", "Ablaufplanung vorab", "Vorschau-Bilder nach 48 h"] },
        { name: "Fotobox", tag: "Mit Sofortdruck",
          punkte: ["Fotobox für deine Gäste", "Bilder sofort ausgedruckt zum Mitnehmen", "Requisiten für lustige Fotos", "Aufbau und Betreuung vor Ort", "alle Bilder digital in der Online-Galerie"] },
      ],
      hinweis: "Die Fotobox gibt es auch zusätzlich zu einem Event- oder Hochzeitspaket.",
    },
    {
      id: "hochzeiten",
      titel: "Hochzeiten",
      text: "Vom Standesamt bis zur Party, entspannt begleitet und natürlich festgehalten.",
      anfrage: "Hochzeit anfragen",
      pakete: [
        { name: "Standesamt",
          punkte: ["2 Stunden Begleitung", "Trauung, Gratulation, Gruppenbilder", "kurzes Paarshooting", "ca. 60 bis 80 bearbeitete Bilder"] },
        { name: "Halbtag", beliebt: true,
          punkte: ["5 Stunden Begleitung", "Getting Ready oder Trauung bis Sektempfang", "Paarshooting", "ca. 100 bis 120 bearbeitete Bilder"] },
        { name: "Ganztag",
          punkte: ["8 Stunden Begleitung", "Getting Ready bis Party", "Paarshooting", "ca. 200 bearbeitete Bilder"] },
      ],
      hinweis: "Auf Wunsch mit Fotobox und Sofortdruck für eure Gäste.",
    },
    {
      id: "business",
      bild: "images/leistungen/business.jpg",
      titel: "Business",
      text: "Für Selbstständige, Teams, Restaurants und lokale Unternehmen.",
      anfrage: "Business-Shooting anfragen",
      pakete: [
        { name: "Personen", tag: "Website & LinkedIn",
          punkte: ["15 bis 30 Minuten, 1 Person", "vor Ort bei dir im Unternehmen", "3 bearbeitete Bilder", "Nutzung für Website, Social Media & Presse"] },
        { name: "Team-Portraits", tag: "Team",
          punkte: ["bis 5 Personen, weitere möglich", "je Person 2 bearbeitete Bilder", "einheitlicher Look", "+ 1 Gruppenbild"] },
        { name: "Business Content", tag: "Gastro & Location",
          punkte: ["3 Stunden vor Ort", "Food, Interior, Team & Atmosphäre", "40 bearbeitete Bilder", "Formate für Website, Karte & Social Media"] },
      ],
      hinweis: "Größere Produktionen, regelmäßiger Content oder Tagessätze gerne auf Anfrage.",
    },
    {
      id: "produktbilder",
      titel: "Produktbilder",
      text: "Für Onlineshops, Etsy, Gastro und kleine Marken.",
      anfrage: "Produktbilder anfragen",
      pakete: [
        { name: "Produkt Basic",
          punkte: ["bis 5 Produkte", "neutraler, heller Hintergrund", "je Produkt 2 bearbeitete Bilder", "Nutzung für Shop, Website & Social Media"] },
        { name: "Produkt Plus", beliebt: true,
          punkte: ["bis 10 Produkte", "neutraler Hintergrund + Szenen- und Styling-Bilder", "25 bearbeitete Bilder", "Nutzung für Shop, Website & Social Media"] },
      ],
      hinweis: "Weitere Produkte und größere Kataloge auf Anfrage.",
    },
    {
      id: "social-video",
      bild: "images/leistungen/social-media.jpg",
      titel: "Social & Video",
      text: "Reels, Aftermovies und Content für deinen Kanal, gedreht und fertig geschnitten.",
      anfrage: "Video oder Reels anfragen",
      pakete: [
        { name: "Reel Single",
          punkte: ["bis 2 Stunden Dreh", "1 fertig geschnittenes Reel (bis 30 Sek., 9:16)", "lizenzfreie Musik, Text-Overlays", "1 Korrekturschleife"] },
        { name: "Content Paket", beliebt: true,
          punkte: ["3 Stunden Dreh vor Ort", "3 fertig geschnittene Reels (9:16)", "10 bearbeitete Fotos (4:5)", "1 Korrekturschleife je Reel"] },
        { name: "Aftermovie", tag: "Events",
          punkte: ["bis 3 Stunden Dreh", "1 Film (60 bis 90 Sek., 16:9)", "zusätzlich 1 Reel (9:16)", "lizenzfreie Musik"] },
      ],
      hinweis: "Regelmäßiger Content (monatlich) auf Anfrage.",
    },
  ],

  extras: [
    { name: "Analoger Kleinbildfilm", text: "36 Aufnahmen, inkl. Entwicklung & Scan", waehlbar: true },
    { name: "Zusätzliche Bilder", text: "aus der Auswahl der Online-Galerie", waehlbar: true },
    { name: "Video-Zusatz", text: "1 kurzes Reel (bis 30 Sek.) aus deinem Foto-Shooting", waehlbar: true },
    { name: "Express-Lieferung", text: "fertige Bilder innerhalb von 72 Stunden", waehlbar: true },
    { name: "Aufwändige Retusche", text: "z. B. Hintergrund, Objekte entfernen, Haut", waehlbar: true },
    { name: "Social-Media-Formate", text: "10 Bilder zusätzlich als 4:5 und 9:16", waehlbar: true },
    { name: "Wochenende & Feiertage", text: "für Business-Buchungen, Events am Wochenende ohne Aufpreis" },
    { name: "Anfahrt", text: "die ersten 30 km kostenlos" },
  ],
};
