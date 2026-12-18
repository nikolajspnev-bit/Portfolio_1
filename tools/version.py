#!/usr/bin/env python3
"""
Setzt eine neue Versionsnummer an alle eigenen CSS/JS-Dateien in den HTML-Seiten
(z. B. js/kontakt.js?v=20260926-2014). So laden Browser nach einer Änderung sicher
die neuen Dateien statt einer alten Kopie aus dem Zwischenspeicher.

Außerdem trägt es in die Content-Security-Policy (<meta http-equiv="Content-Security-Policy">)
die sha256-Werte der kleinen Skripte direkt im HTML (<script>…</script> ohne src) ein.
Ändert sich so ein Skript, würde der Browser es sonst blockieren.

Aufruf (im Projektordner):  python3 tools/version.py
"""
import base64, hashlib, re, time, pathlib

version = time.strftime("%Y%m%d-%H%M")
root = pathlib.Path(__file__).resolve().parent.parent
pattern = re.compile(r'((?:src|href)="(?:js|css)/[\w.-]+\.(?:js|css))(?:\?v=[\w-]+)?"')
inline_script = re.compile(r"<script>(.*?)</script>", re.S)
csp_scripts = re.compile(r"""(<meta http-equiv="Content-Security-Policy" content="[^"]*?script-src )[^;"]*""")


def sha256(code):
    return "'sha256-" + base64.b64encode(hashlib.sha256(code.encode("utf-8")).digest()).decode() + "'"


for page in sorted(root.glob("*.html")):
    text = page.read_text(encoding="utf-8")
    new, count = pattern.subn(lambda m: f'{m.group(1)}?v={version}"', text)
    hashes = []
    for m in inline_script.finditer(new):
        h = sha256(m.group(1))
        if h not in hashes:
            hashes.append(h)
    new, csp = csp_scripts.subn(lambda m: m.group(1) + " ".join(["'self'"] + hashes), new)
    if new != text:
        page.write_text(new, encoding="utf-8")
        print(f"{page.name}: {count} Dateien → v={version}" + (f", CSP: {len(hashes)} Skript-Hashes" if csp else ""))
