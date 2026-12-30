#!/usr/bin/env python3
"""Deja una sola copia publicada de los documentos.

Se ejecuta después de renderizar los tres idiomas. Los archivos de docs/es/files
y docs/en/files que son idénticos a los de docs/files se eliminan, los enlaces
de las páginas se reescriben para apuntar a la copia única y la página 404
redirige las direcciones antiguas (/es/files/... y /en/files/...) y lleva las
direcciones inexistentes de /es y /en a la página de error de su idioma.
Los documentos que solo existen en un idioma, o que son distintos, no se tocan.
"""
import filecmp
import os
import posixpath
import re
import sys
from urllib.parse import quote, unquote, urlsplit

SITE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "docs")
LANGS = ("es", "en")
HOSTS = ("pedroprofe.cat", "www.pedroprofe.cat")
TEXT = (".html", ".json", ".xml", ".js", ".css")
# cadenas entre comillas (atributos HTML, JSON, JS) y texto de <loc> en el sitemap
QUOTED = re.compile(r"""(?<=["'])[^"'<>\n]*files/[^"'<>\n]*(?=["'])|(?<=<loc>)[^<]*files/[^<]*""")
MARK = "<!-- redireccion-documentos -->"
REDIRECT = MARK + """<script>
(function(){
  var m = location.pathname.match(/^\\/(es|en)\\/files\\/(.+)$/);
  if (m) { location.replace('/files/' + m[2] + location.search + location.hash); return; }
  // GitHub Pages solo usa la 404 de la raíz (catalán): llevar a la del idioma
  var l = location.pathname.match(/^\\/(es|en)(\\/|$)/);
  if (l && location.pathname !== '/' + l[1] + '/404.html') location.replace('/' + l[1] + '/404.html');
})();
</script>"""


def duplicates():
    found = set()
    for lang in LANGS:
        for folder, _, names in os.walk(os.path.join(SITE, lang, "files")):
            for name in names:
                copy = os.path.join(folder, name)
                rel = os.path.relpath(copy, os.path.join(SITE, lang)).replace(os.sep, "/")
                original = os.path.join(SITE, rel)
                if os.path.isfile(original) and filecmp.cmp(original, copy, shallow=False):
                    found.add(f"{lang}/{rel}")
    return found


def resolve(url, page_dir):
    """Ruta dentro del sitio a la que apunta un enlace, o None si es externo."""
    parts = urlsplit(url)
    if parts.netloc and parts.netloc not in HOSTS:
        return None
    if parts.scheme not in ("", "http", "https") or not parts.path:
        return None
    path = unquote(parts.path)
    if not path.startswith("/"):
        path = "/" + posixpath.join(page_dir, path)
    return posixpath.normpath(path).lstrip("/")


def text_files():
    for folder, _, names in os.walk(SITE):
        if "site_libs" in folder:
            continue
        for name in names:
            if name.lower().endswith(TEXT):
                path = os.path.join(folder, name)
                rel_dir = os.path.relpath(folder, SITE).replace(os.sep, "/")
                yield path, "" if rel_dir == "." else rel_dir


def broken_links():
    broken = set()
    for path, page_dir in text_files():
        with open(path, encoding="utf-8", errors="surrogateescape") as f:
            for url in QUOTED.findall(f.read()):
                target = resolve(url, page_dir)
                if target and re.search(r"(^|/)files/", target) and "." in posixpath.basename(target):
                    if not os.path.exists(os.path.join(SITE, target)):
                        broken.add((os.path.relpath(path, SITE), target))
    return broken


def size_mb():
    return sum(os.path.getsize(os.path.join(d, n)) for d, _, ns in os.walk(SITE) for n in ns) / 1e6


def main():
    if not os.path.isdir(os.path.join(SITE, "files")):
        sys.exit(f"No existe {SITE}/files: ¿se ha renderizado la web?")
    dup = duplicates()
    before = size_mb()
    broken_before = broken_links()
    links = 0

    for path, page_dir in text_files():
        with open(path, encoding="utf-8", errors="surrogateescape") as f:
            text = f.read()

        def fix(match):
            nonlocal links
            url = match.group(0)
            target = resolve(url, page_dir)
            if target not in dup:
                return url
            new_target = target.split("/", 1)[1]
            parts = urlsplit(url)
            if parts.netloc:
                new = f"{parts.scheme or 'https'}://{parts.netloc}/{quote(new_target)}"
            elif parts.path.startswith("/"):
                new = "/" + quote(new_target)
            else:
                new = quote(posixpath.relpath(new_target, page_dir or "."))
            if parts.query:
                new += "?" + parts.query
            if parts.fragment:
                new += "#" + parts.fragment
            links += 1
            return new

        new_text = QUOTED.sub(fix, text)
        if new_text != text:
            with open(path, "w", encoding="utf-8", errors="surrogateescape") as f:
                f.write(new_text)

    for rel in dup:
        os.remove(os.path.join(SITE, rel))

    # GitHub Pages sirve la 404.html de la raíz para cualquier dirección inexistente
    page404 = os.path.join(SITE, "404.html")
    html = "<!DOCTYPE html><html><head></head><body><h1>404</h1></body></html>"
    if os.path.isfile(page404):
        with open(page404, encoding="utf-8") as f:
            html = f.read()
    if MARK not in html:
        html, n = re.subn(r"<head[^>]*>", lambda m: m.group(0) + "\n" + REDIRECT, html, count=1)
        if not n:
            sys.exit("404.html no tiene <head>: no se puede añadir la redirección")
        with open(page404, "w", encoding="utf-8") as f:
            f.write(html)

    new_broken = {(p, t) for p, t in broken_links()} - {
        (p, t.split("/", 1)[1] if t in dup else t) for p, t in broken_before
    }
    print(f"Copias eliminadas: {len(dup)}. Enlaces actualizados: {links}.")
    print(f"Tamaño del sitio: {before:.0f} MB -> {size_mb():.0f} MB")
    print(f"Enlaces que ya estaban rotos antes: {len(broken_before)}")
    if new_broken:
        sys.exit(f"Enlaces rotos nuevos: {sorted(new_broken)[:20]}")


if __name__ == "__main__":
    main()
