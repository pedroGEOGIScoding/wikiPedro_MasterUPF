#!/usr/bin/env python3
"""Comprueba la web ya compilada antes de publicarla.

Falla (y detiene la publicación) si encuentra:
- enlaces, imágenes, documentos, estilos o scripts internos que no existen,
- imágenes sin texto alternativo,
- páginas principales que faltan en alguno de los tres idiomas.

Uso: python3 scripts/comprobar_sitio.py docs
"""
import os
import sys
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

SITE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "docs")
HOSTS = ("", "pedroprofe.cat", "www.pedroprofe.cat")
REQUIRED = ["index.html", "es/index.html", "en/index.html", "404.html", "es/404.html", "en/404.html"]
TAGS = {"a": "href", "link": "href", "img": "src", "script": "src",
        "iframe": "src", "embed": "src", "source": "src", "object": "data"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links, self.no_alt = [], []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        value = attrs.get(TAGS.get(tag, ""))
        if tag == "link" and attrs.get("rel") in ("canonical", "alternate", "preconnect"):
            return
        if value:
            self.links.append(value)
        # alt="" es válido: marca una imagen decorativa
        if tag == "img" and "alt" not in attrs:
            self.no_alt.append(attrs.get("src", "")[:80])


def exists(path):
    if os.path.isdir(path):
        path = os.path.join(path, "index.html")
    return os.path.isfile(path)


def main():
    broken, no_alt, pages = {}, {}, 0
    for folder, _, names in os.walk(SITE):
        if "site_libs" in folder:
            continue
        for name in names:
            # los _*.html son fragmentos que se incluyen dentro de otras páginas
            if not name.endswith(".html") or name.startswith("_"):
                continue
            path = os.path.join(folder, name)
            rel = os.path.relpath(path, SITE)
            with open(path, encoding="utf-8", errors="replace") as f:
                page = Page()
                page.feed(f.read())
            pages += 1
            for src in page.no_alt:
                no_alt.setdefault(src, rel)
            for link in page.links:
                parts = urlsplit(link.strip())
                if parts.scheme not in ("", "http", "https") or parts.netloc not in HOSTS:
                    continue
                target = unquote(parts.path)
                if not target:
                    continue
                if target.startswith("/") or parts.netloc:
                    full = os.path.join(SITE, target.lstrip("/"))
                else:
                    full = os.path.join(folder, target)
                if not exists(os.path.normpath(full)):
                    broken.setdefault(link, rel)

    missing = [p for p in REQUIRED if not exists(os.path.join(SITE, p))]
    unprotected = [p for p in REQUIRED if exists(os.path.join(SITE, p))
                   and 'id="proteger-contenido"' not in open(os.path.join(SITE, p), encoding="utf-8").read()]
    for title, found in (("Enlaces o recursos internos rotos", broken),
                         ("Imágenes sin texto alternativo", no_alt)):
        if found:
            print(f"\n{title}: {len(found)}")
            for item, where in sorted(found.items())[:60]:
                print(f"  {item}  (en {where})")
    if missing:
        print("\nFaltan páginas principales:", ", ".join(missing))
    if unprotected:
        print("\nPáginas sin protección de contenido:", ", ".join(unprotected))
    print(f"\n{pages} páginas revisadas.")
    if broken or no_alt or missing or unprotected or not pages:
        sys.exit("La comprobación ha fallado: no se publica.")
    print("Todo correcto.")


if __name__ == "__main__":
    main()
