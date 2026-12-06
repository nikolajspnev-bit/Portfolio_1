/*
 * Allgemeine Funktionen für alle Seiten:
 * Header, Einblend-Animationen, großes Foto oben auf der Startseite und Instagram-Feed.
 * Einstellungen findest du in js/config.js.
 */
(function () {
  "use strict";

  var config = window.SITE_CONFIG || {};
  var insta = config.instagram || {};

  /* ---------- kleine Helfer ---------- */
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

  var ICONS = {
    external:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>',
    instagram:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>',
    video:
      '<svg class="media-icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.14v13.72a1 1 0 0 0 1.5.86l11-6.86a1 1 0 0 0 0-1.72l-11-6.86A1 1 0 0 0 8 5.14z"/></svg>',
    carousel:
      '<svg class="media-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><rect x="7" y="7" width="14" height="14" rx="2"/><path d="M3 17V5a2 2 0 0 1 2-2h12"/></svg>',
  };

  /* ---------- Jahr im Footer ---------- */
  document.querySelectorAll("[data-year]").forEach(function (node) {
    node.textContent = new Date().getFullYear();
  });

  /* ---------- Hell / Dunkel ----------
   * Ohne eigene Wahl gilt die Einstellung des Geräts (das setzt das kleine Skript im <head>).
   * Ein Tipp auf den Schalter merkt sich die Wahl im Browser (localStorage "theme"), nur auf diesem Gerät. */
  var root = document.documentElement;
  var systemLight = window.matchMedia ? window.matchMedia("(prefers-color-scheme: light)") : null;
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var storedTheme = function () {
    try {
      var t = localStorage.getItem("theme");
      return t === "light" || t === "dark" ? t : "";
    } catch (e) {
      return "";
    }
  };
  var applyTheme = function (theme) {
    root.setAttribute("data-theme", theme);
    if (themeMeta) themeMeta.setAttribute("content", theme === "light" ? "#f6f4f0" : "#0d0d0e");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
      button.setAttribute("aria-label", theme === "light" ? "Dunkles Design einschalten" : "Helles Design einschalten");
    });
  };
  applyTheme(storedTheme() || (systemLight && systemLight.matches ? "light" : "dark"));
  document.querySelectorAll("[data-theme-toggle]").forEach(function (button) {
    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      try {
        localStorage.setItem("theme", next);
      } catch (e) {}
      applyTheme(next);
    });
  });
  if (systemLight && systemLight.addEventListener) {
    systemLight.addEventListener("change", function (event) {
      if (!storedTheme()) applyTheme(event.matches ? "light" : "dark");
    });
  }

  /* ---------- Header-Linie beim Scrollen ---------- */
  var header = document.querySelector(".site-header");
  if (header) {
    var onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  /* ---------- Einblenden beim Scrollen ---------- */
  function observeReveals(root) {
    var items = (root || document).querySelectorAll(".reveal:not(.is-visible)");
    if (!("IntersectionObserver" in window)) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    items.forEach(function (item) {
      observer.observe(item);
    });
  }
  observeReveals();

  /* ---------- Instagram-Name überall einsetzen ---------- */
  var username = (insta.username || "").replace(/^@/, "").trim();
  var profileUrl = username ? "https://www.instagram.com/" + encodeURIComponent(username) + "/" : "https://www.instagram.com/";
  document.querySelectorAll("[data-insta-profile]").forEach(function (link) {
    link.href = profileUrl;
  });
  document.querySelectorAll("[data-insta-handle]").forEach(function (node) {
    node.textContent = "@" + username;
  });

  /* ---------- YouTube-Kanal-Link überall einsetzen ---------- */
  var ytConfig = config.youtube || {};
  if (ytConfig.channelUrl) {
    document.querySelectorAll("[data-yt-channel]").forEach(function (link) {
      link.href = ytConfig.channelUrl;
    });
    var ytHandle = ytConfig.channelUrl.match(/@([\w.-]+)/);
    document.querySelectorAll("[data-yt-handle]").forEach(function (node) {
      node.textContent = ytHandle ? "@" + ytHandle[1] : "Kanal";
    });
  }

  /* ---------- Startseite: großes Foto, das langsam durchwechselt ---------- */
  var stage = document.querySelector("[data-stage]");
  var stageMedia = document.querySelector("[data-stage-media]");
  var stageProjects = window.PortfolioMedia ? window.PortfolioMedia.normalizeProjects(window.PROJECTS) : [];
  var isRealPhoto = function (src) {
    return src && !/\.svg$/i.test(src); // Platzhalter-Grafiken nie zeigen
  };

  if (stage && stageMedia && stageProjects.length) {
    // pro Projekt die "startseite"-Bilder (sonst das Cover), dann im Reißverschluss gemischt
    var stageLists = stageProjects
      .map(function (project) {
        var list = project.highlights.length ? project.highlights : [project.cover];
        return list.filter(isRealPhoto).map(function (src) {
          return { src: src, project: project };
        });
      })
      .filter(function (list) { return list.length; });
    var stageQueue = [];
    var stageRounds = Math.max.apply(null, [0].concat(stageLists.map(function (list) { return list.length; })));
    for (var r = 0; r < stageRounds; r++) {
      stageLists.forEach(function (list) { if (list[r]) stageQueue.push(list[r]); });
    }

    var caption = document.querySelector("[data-stage-caption]");
    var captionTitle = document.querySelector("[data-stage-title]");
    var bar = document.querySelector("[data-stage-bar]");
    var STAGE_TIME = 6000;
    var stagePos = 0;

    var showStage = function (item, first) {
      var img = el("img", { src: item.src, alt: "", decoding: "async", class: first ? "" : "is-entering" });
      var done = function () {
        stageMedia.appendChild(img);
        void img.offsetWidth;
        img.classList.remove("is-entering");
        img.classList.add("is-live");
        setTimeout(function () {
          while (stageMedia.firstChild && stageMedia.firstChild !== img) stageMedia.removeChild(stageMedia.firstChild);
        }, 1800);
        if (caption) {
          caption.hidden = false;
          caption.href = "portfolio.html#/" + item.project.id;
          captionTitle.textContent = item.project.title;
        }
        if (bar) {
          bar.style.animation = "none";
          void bar.offsetWidth;
          bar.style.animation = "";
        }
      };
      if (img.decode) img.decode().then(done, done);
      else img.onload = done;
    };

    if (stageQueue.length) {
      showStage(stageQueue[0], true);
      var stageReduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (stageQueue.length > 1 && !stageReduce) {
        var stageVisible = true;
        if ("IntersectionObserver" in window) {
          new IntersectionObserver(function (entries) { stageVisible = entries[0].isIntersecting; }).observe(stage);
        }
        setInterval(function () {
          if (document.hidden || !stageVisible) return;
          stagePos = (stagePos + 1) % stageQueue.length;
          showStage(stageQueue[stagePos]);
        }, STAGE_TIME);
      } else if (bar) {
        bar.parentNode.hidden = true;
      }
    }

    // "Neu"-Hinweis zum neuesten Projekt (Feld "neu" in js/projekte.js)
    var stageNewest = stageProjects.filter(function (project) { return project.newLabel; })[0];
    var stageNewBox = document.querySelector("[data-stage-new]");
    if (stageNewest && stageNewBox) {
      stageNewBox.appendChild(
        el("a", { class: "hero-new reveal", href: "portfolio.html#/" + stageNewest.id }, [
          el("span", { class: "hero-new-tag", text: "Neu" }),
          el("span", { class: "hero-new-text", text: stageNewest.newLabel }),
          el("span", { class: "hero-new-arrow", html: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>' }),
        ])
      );
      observeReveals(stageNewBox);
    }
  }



  /* ---------- Instagram-Feed ---------- */
  var feedBox = document.querySelector("[data-insta-feed]");
  if (!feedBox) return;

  var dateFormat = new Intl.DateTimeFormat("de-DE", { day: "numeric", month: "long", year: "numeric" });

  function renderFallback() {
    var link = el("a", { class: "btn btn-primary", href: profileUrl, target: "_blank", rel: "noopener" });
    link.innerHTML = ICONS.instagram + " Zu Instagram " + ICONS.external;
    feedBox.replaceChildren(
      el("div", { class: "insta-fallback" }, [
        el("span", { class: "ig-icon", html: ICONS.instagram }),
        el("h3", { text: "Folge mir auf Instagram" }),
        el("span", { class: "handle", text: "@" + username }),
        el("p", { text: "Dort findest du meine neuesten Fotos, Reels und Blicke hinter die Kulissen." }),
        link,
      ])
    );
  }

  // Beiträge aus data/instagram.json. Die Datei und die Bilder in images/instagram/ legt ein
  // automatischer Ablauf auf GitHub an (.github/workflows/instagram-feed.yml, Quelle: Behold-Feed).
  // So lädt der Browser nichts von Instagram oder Behold, bevor man einen Beitrag anklickt.
  var LOCAL_IMAGE = /^images\/instagram\/[\w-]+\.(jpg|webp|png|avif)$/;
  function normalizePosts(data) {
    var posts = (data && data.posts) || [];
    return posts
      .map(function (post) {
        var date = post.date ? new Date(String(post.date).replace(/([+-]\d\d)(\d\d)$/, "$1:$2")) : null;
        return {
          url: /^https:\/\/www\.instagram\.com\//.test(post.url || "") ? post.url : "",
          image: LOCAL_IMAGE.test(post.image || "") ? post.image : "",
          thumb: LOCAL_IMAGE.test(post.thumb || "") ? post.thumb : post.image,
          caption: String(post.caption || "").trim(),
          date: date && !isNaN(date) ? date : null,
          type: post.type,
        };
      })
      .filter(function (post) {
        return post.url && post.image;
      })
      .sort(function (a, b) {
        return (b.date || 0) - (a.date || 0);
      });
  }

  function mediaIcon(type) {
    if (type === "VIDEO") return ICONS.video;
    if (type === "CAROUSEL_ALBUM") return ICONS.carousel;
    return "";
  }

  function shorten(text, max) {
    return text.length > max ? text.slice(0, max).replace(/\s+\S*$/, "") + " …" : text;
  }

  function postLink(post, extraClass, children) {
    var link = el("a", { class: "insta-post" + (extraClass ? " " + extraClass : ""), href: post.url, target: "_blank", rel: "noopener" }, children);
    link.insertAdjacentHTML("beforeend", mediaIcon(post.type));
    return link;
  }

  function renderPosts(posts) {
    // Layout je nach Anzahl der Posts, damit keine Lücken entstehen:
    //   1 Post      → einzeln, mittig
    //   2–4 Posts   → alle gleich groß im Hochformat nebeneinander (max. 3)
    //   5+ Posts    → ein großer Post + 4 kleine im 2×2-Raster
    var count = Math.min(posts.length, Math.max(1, insta.postCount || 5));
    var layout = count >= 5 ? "bento" : count > 1 ? "row" : "single";
    count = layout === "bento" ? 5 : Math.min(count, 3);

    var latest = posts[0];
    var more = posts.slice(1, count);
    var dateText = latest.date && !isNaN(latest.date) ? dateFormat.format(latest.date) : "";
    var altText = latest.caption ? shorten(latest.caption, 120) : "Neuester Instagram-Post";

    var caption = el("div", { class: "insta-caption" }, [
      dateText ? el("time", { datetime: latest.date.toISOString(), text: dateText }) : null,
      latest.caption ? el("p", { text: shorten(latest.caption, 180) }) : null,
      el("span", { class: "open", html: "Auf Instagram ansehen " + ICONS.external }),
    ]);

    var latestLink = postLink(latest, "insta-post--latest", [
      el("img", { src: latest.image, alt: altText, decoding: "async" }),
      el("span", { class: "insta-badge", text: "Neuester Post" }),
      caption,
    ]);

    var grid = el("div", { class: "insta-grid is-" + layout, "data-count": String(count) }, [latestLink]);
    grid.style.setProperty("--cols", String(count));

    var smallPosts = more.map(function (post) {
      return postLink(post, "", [
        el("img", {
          src: layout === "row" ? post.image : post.thumb, // in der Reihe sind die Posts groß → große Bildversion
          alt: post.caption ? shorten(post.caption, 100) : "Instagram-Post",
          loading: "lazy",
          decoding: "async",
        }),
      ]);
    });

    if (layout === "bento") {
      grid.appendChild(el("div", { class: "insta-more" }, smallPosts));
    } else {
      smallPosts.forEach(function (link) {
        grid.appendChild(link);
      });
    }

    feedBox.replaceChildren(grid);
  }

  var controller = "AbortController" in window ? new AbortController() : null;
  var timeout = setTimeout(function () {
    if (controller) controller.abort();
  }, 8000);

  fetch("data/instagram.json", controller ? { signal: controller.signal, cache: "no-cache" } : { cache: "no-cache" })
    .then(function (response) {
      if (!response.ok) throw new Error("Feed nicht erreichbar (" + response.status + ")");
      return response.json();
    })
    .then(function (data) {
      var posts = normalizePosts(data);
      if (!posts.length) throw new Error("Feed ist leer");
      renderPosts(posts);
    })
    .catch(function (error) {
      console.warn("Instagram-Feed konnte nicht geladen werden:", error);
      renderFallback();
    })
    .finally(function () {
      clearTimeout(timeout);
    });
})();
