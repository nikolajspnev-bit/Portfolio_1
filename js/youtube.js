/*
 * YouTube-Bereich auf der Startseite: zeigt automatisch die neuesten Videos
 * deines Kanals. Ein Klick öffnet das Video auf YouTube.
 * Einstellungen in js/config.js (youtube.channelId).
 *
 * Technik: Ein automatischer Ablauf auf GitHub (.github/workflows/youtube-feed.yml) holt alle
 * 4 Stunden den RSS-Feed des Kanals und speichert die Videos in data/youtube.json und die
 * Vorschaubilder in images/youtube/. Hier werden nur diese Dateien gelesen: Besucher laden
 * nichts von YouTube, bevor sie ein Video anklicken (Datenschutz).
 */
(function () {
  "use strict";

  var box = document.querySelector("[data-yt-feed]");
  if (!box) return;

  var yt = (window.SITE_CONFIG && window.SITE_CONFIG.youtube) || {};
  var channelUrl = yt.channelUrl || "https://www.youtube.com/";
  var handleMatch = channelUrl.match(/@([\w.-]+)/);
  var handle = handleMatch ? "@" + handleMatch[1] : "";
  // Kanal-ID auch aus einem kompletten Link wie youtube.com/channel/UC… herauslesen
  var idMatch = String(yt.channelId || "").match(/UC[\w-]{22}/);
  var channelId = idMatch ? idMatch[0] : "";

  var ICONS = {
    youtube:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12 31 31 0 0 0 1 16.8a3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8ZM9.8 15.1V8.9l5.4 3.1-5.4 3.1Z"/></svg>',
    play:
      '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg>',
    external:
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
      if (child) node.appendChild(child);
    });
    return node;
  }

  var dateFormat = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric" });

  function renderFallback() {
    var link = el("a", { class: "btn btn-primary", href: channelUrl, target: "_blank", rel: "noopener" });
    link.innerHTML = ICONS.youtube + " Zum Kanal " + ICONS.external;
    box.replaceChildren(
      el("div", { class: "insta-fallback" }, [
        el("span", { class: "ig-icon", html: ICONS.youtube }),
        el("h3", { text: "Abonniere meinen YouTube-Kanal" }),
        handle ? el("span", { class: "handle", text: handle }) : null,
        el("p", { text: "Dort findest du meine neuesten Videos und Projekte in voller Länge." }),
        link,
      ])
    );
  }

  // Format der eigenen Datei data/youtube.json
  function fromOwnFile(data) {
    return ((data && data.videos) || []).map(function (video) {
      var date = video.published ? new Date(video.published) : null;
      return {
        id: video.id,
        title: video.title || "",
        // nur echte YouTube-Links übernehmen, sonst aus der Video-ID bauen
        url: /^https:\/\/(www\.)?youtube\.com\//.test(video.url || "") ? video.url : "https://www.youtube.com/watch?v=" + encodeURIComponent(video.id || ""),
        date: date && !isNaN(date) ? date : null,
        isShort: !!video.isShort,
        thumb: /^images\/youtube\/[\w-]+\.jpg$/.test(video.thumb || "") ? video.thumb : "",
      };
    });
  }

  // Shorts ausblenden (falls eingestellt) und nach Datum sortieren
  function prepare(videos) {
    return videos
      .filter(function (video) {
        return video.id && (yt.shorts !== false || !video.isShort);
      })
      .sort(function (a, b) {
        return (b.date || 0) - (a.date || 0);
      });
  }

  // Vorschaubild von dieser Website (images/youtube/…); fehlt es, bleibt die dunkle Fläche
  function thumb(video, big) {
    if (!video.thumb) return null;
    return el("img", { src: video.thumb, alt: "", loading: big ? "eager" : "lazy", decoding: "async" });
  }

  function dateText(video) {
    return video.date ? dateFormat.format(video.date) : "";
  }

  function render(videos) {
    var latest = videos[0];
    var more = videos.slice(1, Math.max(1, yt.videoCount || 4));

    var latestLink = el("a", { class: "yt-latest", href: latest.url, target: "_blank", rel: "noopener" }, [
      el("span", { class: "yt-thumb" }, [
        thumb(latest, true),
        el("span", { class: "insta-badge", text: latest.isShort ? "Neuester Short" : "Neuestes Video" }),
        el("span", { class: "video-play", html: ICONS.play }),
      ]),
      el("span", { class: "yt-latest-info" }, [
        latest.date ? el("time", { datetime: latest.date.toISOString(), text: dateText(latest) }) : null,
        el("span", { class: "yt-latest-title", text: latest.title }),
        el("span", { class: "open", html: "Auf YouTube ansehen " + ICONS.external }),
      ]),
    ]);

    var grid = el("div", { class: "yt-grid" + (more.length ? " has-more" : "") }, [latestLink]);

    if (more.length) {
      var list = el("ul", { class: "yt-list" });
      more.forEach(function (video) {
        list.appendChild(
          el("li", {}, [
            el("a", { class: "yt-item", href: video.url, target: "_blank", rel: "noopener" }, [
              el("span", { class: "yt-thumb" }, [thumb(video, false), el("span", { class: "yt-mini-play", html: ICONS.play })]),
              el("span", { class: "yt-item-text" }, [
                el("span", { class: "yt-item-title", text: video.title }),
                video.date ? el("time", { datetime: video.date.toISOString(), text: dateText(video) }) : null,
              ]),
            ]),
          ])
        );
      });
      grid.appendChild(list);
    }

    box.replaceChildren(grid);
  }

  if (!channelId) {
    renderFallback();
    return;
  }

  function getJson(url, ms) {
    var controller = "AbortController" in window ? new AbortController() : null;
    var timer = setTimeout(function () {
      if (controller) controller.abort();
    }, ms);
    return fetch(url, controller ? { signal: controller.signal, cache: "no-cache" } : { cache: "no-cache" })
      .then(function (response) {
        if (!response.ok) throw new Error("nicht erreichbar (" + response.status + ")");
        return response.json();
      })
      .finally(function () {
        clearTimeout(timer);
      });
  }

  function needVideos(videos) {
    if (!videos.length) throw new Error("Keine Videos gefunden");
    return videos;
  }

  getJson("data/youtube.json", 8000)
    .then(function (data) {
      return needVideos(prepare(fromOwnFile(data)));
    })
    .then(render)
    .catch(function (error) {
      console.warn("YouTube-Feed konnte nicht geladen werden:", error);
      renderFallback();
    });
})();
