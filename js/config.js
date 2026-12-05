/*
 * ============================================================
 *  EINSTELLUNGEN – hier kannst du alles Wichtige anpassen
 * ============================================================
 */
window.SITE_CONFIG = {
  instagram: {
    // Dein Instagram-Name (ohne @). Wird für den "Folgen"-Button genutzt.
    username: "nikolajtry",

    // Damit immer automatisch dein NEUESTER Post angezeigt wird, brauchst du
    // einen kostenlosen Feed von https://behold.so (Anleitung in README.md).
    // Trage hier die Feed-URL ein, z. B. "https://feeds.behold.so/AbC123xyz".
    // GitHub holt damit alle 3 Stunden die Beiträge samt Bildern auf deine Website
    // (data/instagram.json, images/instagram/). Besucher laden also nichts von Behold oder Instagram.
    // Solange es keine Beiträge gibt, zeigt die Seite eine "Folge mir"-Karte an.
    feedUrl: "https://feeds.behold.so/OIMKiams07FwohzwyCy0",

    // Wie viele Posts höchstens angezeigt werden. Das Layout passt sich an:
    //   3 = alle gleich groß nebeneinander, 5 = ein großer + 4 kleine daneben.
    // Hat dein Feed weniger Posts, wird automatisch das passende Layout gewählt.
    postCount: 5,
  },

  youtube: {
    // Link zu deinem YouTube-Kanal (für den "Abonnieren"-Button).
    channelUrl: "https://www.youtube.com/@nikolajtry",

    // Damit automatisch deine NEUESTEN Videos erscheinen, trage hier deine
    // Kanal-ID ein – sie beginnt mit "UC…" (wo du sie findest: siehe README.md).
    // Solange das Feld leer ist, zeigt die Seite eine "Abonnieren"-Karte an.
    channelId: "UCS1gYw85ppcSfh2U5Exw0pA",

    // Wie viele Videos angezeigt werden (1 = nur das neueste, größer = 1 großes + kleine daneben).
    videoCount: 1,

    // Sollen YouTube Shorts auch angezeigt werden? (true = ja, false = nein)
    shorts: false,
  },

  kontakt: {
    // Deine E-Mail-Adresse (für den Ausweg "Per E-Mail senden", falls das Senden mal nicht klappt).
    email: "nikolajtry.media@gmail.com",

    // Wohin die Anfragen aus dem Anfrage-Assistenten gehen:
    //   - Google Apps Script in deinem Business-Google-Konto: Mail von deinem eigenen Gmail (kein Spam),
    //     Eintrag in Notion und in der Google-Tabelle "TRy.media Anfragen".
    //     Einrichtung: tools/google-anfragen/ANLEITUNG.md, dann hier die Web-App-Adresse eintragen
    //     (sieht so aus: "https://script.google.com/macros/s/AKfy…/exec").
    //   - Zurück zu FormSubmit: "https://formsubmit.co/ajax/nikolajtry.media@gmail.com" eintragen.
    formEndpoint: "https://script.google.com/macros/s/AKfycbzy61vxd8XoIgIWD8sEE1x8ff3aNWUofGwvLuE_UzU3H0g30rFeXXZVTMdpx9_sI0RD/exec",
  },
};
