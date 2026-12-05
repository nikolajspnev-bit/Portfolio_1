#!/usr/bin/env python3
"""
Holt die neuesten Instagram-Beiträge und speichert sie auf der eigenen Website:
  - data/instagram.json      Liste der Beiträge (Link, Text, Datum, Art)
  - images/instagram/…       die Bilder dazu

Läuft automatisch über GitHub Actions (.github/workflows/instagram-feed.yml). So lädt der
Browser eines Besuchers nichts mehr von fremden Diensten (Datenschutz): Die Startseite liest
nur noch die Datei und die Bilder von dieser Website.

Die Beiträge kommen vom kostenlosen Feed von Behold (behold.so). Die Feed-Adresse steht in
js/config.js unter instagram.feedUrl.
"""
import json
import pathlib
import re
import sys
import time
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
CONFIG = ROOT / "js" / "config.js"
OUT = ROOT / "data" / "instagram.json"
IMG_DIR = ROOT / "images" / "instagram"
KEEP = 6  # so viele Beiträge speichern (die Startseite zeigt höchstens 5)
MAX_BYTES = 8 * 1024 * 1024
EXT = {"image/jpeg": ".jpg", "image/jpg": ".jpg", "image/webp": ".webp", "image/png": ".png", "image/avif": ".avif"}


def feed_url():
    text = CONFIG.read_text(encoding="utf-8")
    match = re.search(r"feedUrl:\s*\"(https://feeds\.behold\.so/[\w-]+)\"", text)
    return match.group(1) if match else ""


def fetch(url, tries=4):
    last = None
    for attempt in range(tries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Portfolio-Feed)"})
            with urllib.request.urlopen(req, timeout=30) as response:
                return response.read(MAX_BYTES + 1), response.headers.get("Content-Type", "")
        except Exception as error:  # kurz warten, nochmal versuchen
            last = error
            time.sleep(3 * (attempt + 1))
    raise last


def clean_id(value):
    return re.sub(r"[^\w-]", "", str(value or ""))[:60]


def normalize(data):
    """Behold-Format ({ posts: [...] } oder nur eine Liste) → einfache Einträge, neueste zuerst."""
    posts = data if isinstance(data, list) else (data or {}).get("posts", [])
    result = []
    for post in posts:
        sizes = post.get("sizes") or {}
        is_video = post.get("mediaType") == "VIDEO"
        fallback = post.get("thumbnailUrl") if is_video else post.get("mediaUrl")
        large = (sizes.get("large") or {}).get("mediaUrl") or fallback
        medium = (sizes.get("medium") or {}).get("mediaUrl") or fallback
        pid = clean_id(post.get("id"))
        url = post.get("permalink") or ""
        if not (pid and large and url.startswith("https://www.instagram.com/")):
            continue
        caption = (post.get("prunedCaption") or post.get("caption") or "").strip()
        result.append({
            "id": pid,
            "url": url,
            "caption": caption[:500],
            "date": post.get("timestamp") or "",
            "type": post.get("mediaType") or "IMAGE",
            "_large": large,
            "_medium": medium,
        })
    result.sort(key=lambda p: p["date"], reverse=True)
    return result[:KEEP]


def save_image(url, name):
    """Lädt ein Bild einmal herunter; ist es schon da, bleibt es (Instagram-Bilder ändern sich nicht)."""
    existing = sorted(IMG_DIR.glob(name + ".*"))
    if existing:
        return existing[0]
    body, ctype = fetch(url)
    ctype = ctype.split(";")[0].strip().lower()
    if ctype not in EXT or len(body) > MAX_BYTES or len(body) < 200:
        raise ValueError(f"kein passendes Bild ({ctype}, {len(body)} Bytes)")
    path = IMG_DIR / (name + EXT[ctype])
    path.write_bytes(body)
    return path


def main():
    url = feed_url()
    if not url:
        print("::warning::Keine Behold-Feed-Adresse in js/config.js (instagram.feedUrl).")
        return
    try:
        body, _ = fetch(url)
        posts = normalize(json.loads(body.decode("utf-8")))
    except Exception as error:
        # Seite zeigt dann einfach die zuletzt gespeicherten Beiträge weiter
        print(f"::warning::Instagram-Feed nicht erreichbar: {error}")
        return
    if not posts:
        print("::warning::Instagram-Feed ist leer, nichts geändert.")
        return

    IMG_DIR.mkdir(parents=True, exist_ok=True)
    saved, keep_files = [], set()
    for post in posts:
        try:
            large = save_image(post["_large"], post["id"] + "-gross")
            medium = large if post["_medium"] == post["_large"] else save_image(post["_medium"], post["id"] + "-klein")
        except Exception as error:
            print(f"::warning::Bild für {post['url']} nicht geladen: {error}")
            continue
        keep_files.update({large.name, medium.name})
        saved.append({
            "url": post["url"],
            "image": large.relative_to(ROOT).as_posix(),
            "thumb": medium.relative_to(ROOT).as_posix(),
            "caption": post["caption"],
            "date": post["date"],
            "type": post["type"],
        })

    if not saved:
        print("::warning::Keine Bilder geladen, nichts geändert.")
        return

    # alte Bilder, die nicht mehr gezeigt werden, wegräumen
    for path in IMG_DIR.iterdir():
        if path.is_file() and path.name not in keep_files:
            path.unlink()

    text = json.dumps({"posts": saved}, ensure_ascii=False, indent=2) + "\n"
    if OUT.exists() and OUT.read_text(encoding="utf-8") == text:
        print("Keine Änderungen.")
        return
    OUT.parent.mkdir(exist_ok=True)
    OUT.write_text(text, encoding="utf-8")
    print(f"{len(saved)} Beiträge gespeichert. Neuester: {saved[0]['date']} {saved[0]['url']}")


if __name__ == "__main__":
    sys.exit(main())
