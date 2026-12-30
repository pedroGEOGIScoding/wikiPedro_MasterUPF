#!/usr/bin/env python3
"""Escribe el selector de idioma de cada página publicada.

Se ejecuta después de renderizar los tres idiomas (y después de
una_copia_documentos.py). Para cada página con selector:
- enlaza solo las versiones que existen y marca las demás como no disponibles,
- señala el idioma activo,
- al cambiar de idioma conserva la sección y los parámetros de la dirección,
- añade las etiquetas hreflang para los buscadores.

Uso: python3 scripts/selector_idiomas.py docs
"""
import html
import json
import os
import posixpath
import re
import sys
from urllib.parse import quote

SITE = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "docs")
BASE = "https://pedroprofe.cat/"
PREFIX = {"ca": "", "es": "es/", "en": "en/"}
ACTIVE_LABEL = {"ca": "Idioma: {}", "es": "Idioma: {}", "en": "Language: {}"}
MISSING = {"ca": "no disponible", "es": "no disponible", "en": "not available"}

MENU = re.compile(
    r'(<ul\b[^>]*aria-labelledby="nav-menu-bi-translate"[^>]*>)(.*?)(</ul>)', re.S)
ITEM = re.compile(r'<(a|span)\b[^>]*\bdata-lang="(ca|es|en)"[^>]*>(.*?)</\1>', re.S)
TOGGLE = re.compile(r'<a\b[^>]*\bid="nav-menu-bi-translate"[^>]*>')
BLOCK = re.compile(r"\n?<!-- selector-idiomas -->.*?<!-- /selector-idiomas -->\n?", re.S)

STYLE = """<style>
.navbar .dropdown-menu .idioma { display: flex; align-items: center; gap: .5rem;
  min-width: 17rem; padding: .45rem 1rem; font-size: 16px; text-transform: uppercase; }
.navbar .dropdown-menu .idioma img { width: 26px; height: 20px; }
.navbar .dropdown-menu .idioma small { margin-left: auto; padding-left: 1rem;
  font-size: 13px; text-transform: none; }
.navbar .dropdown-menu .idioma[aria-current] { font-weight: 700; background: transparent;
  color: var(--bs-dropdown-link-color); }
.navbar .dropdown-menu a.idioma:hover, .navbar .dropdown-menu a.idioma:focus-visible {
  background-color: rgba(128, 128, 128, .18); }
.navbar .dropdown-menu .idioma.disabled { opacity: 1; cursor: default;
  color: var(--bs-dropdown-link-color); }
.navbar .dropdown-menu .idioma.disabled img { filter: grayscale(1); opacity: .6; }
.navbar .dropdown-menu .idioma.disabled .nombre,
.navbar .dropdown-menu .idioma.disabled small { opacity: .75; }
</style>"""
SECTION = re.compile(r'<section\b[^>]*>')
ATTR = re.compile(r'\b(id|class)="([^"]*)"')

# Los identificadores de sección salen del título, así que cambian con el
# idioma. MAPA traduce el de la sección actual al de la página de destino.
SCRIPT = """<script>
(function () {
  var MAPA = %s;
  function seccion() {
    var hash = decodeURIComponent(location.hash.slice(1));
    var marcado = hash && document.getElementById(hash);
    if (marcado) {
      var caja = marcado.getBoundingClientRect();
      if (caja.bottom > 0 && caja.top < window.innerHeight / 2) return hash;
    }
    if (window.scrollY < 50) return "";
    var cabecera = document.getElementById("quarto-header");
    var limite = (cabecera ? Math.max(cabecera.getBoundingClientRect().bottom, 0) : 0) + 60;
    var actual = "";
    document.querySelectorAll("main section[id]").forEach(function (s) {
      if (s.getClientRects().length && s.getBoundingClientRect().top <= limite) actual = s.id;
    });
    return actual;
  }
  function actualizar(evento) {
    var enlace = evento.target.closest && evento.target.closest("a.idioma[data-lang]");
    if (!enlace) return;
    if (!enlace.dataset.base) enlace.dataset.base = enlace.getAttribute("href");
    var id = seccion();
    if (id) id = (MAPA[id] || {})[enlace.dataset.lang] || id;
    enlace.setAttribute("href",
      enlace.dataset.base + location.search + (id ? "#" + encodeURIComponent(id) : ""));
  }
  ["pointerdown", "focusin", "contextmenu", "click"].forEach(function (tipo) {
    document.addEventListener(tipo, actualizar, true);
  });
})();
</script>"""


def sections(text):
    """(nivel, id) de cada sección de la página, en orden."""
    found = []
    for tag in SECTION.findall(text):
        attrs = dict(ATTR.findall(tag))
        level = re.search(r"\blevel\d\b", attrs.get("class", ""))
        if level and "id" in attrs:
            found.append((level.group(0), html.unescape(attrs["id"])))
    return found


def section_map(lang, versions, existing):
    """Equivalencias de secciones, solo si las dos páginas tienen la misma estructura."""
    here = sections(existing[versions[lang]])
    result = {}
    for code, target in versions.items():
        there = sections(existing[target])
        if code == lang or [n for n, _ in here] != [n for n, _ in there]:
            continue
        for (_, a), (_, b) in zip(here, there):
            if a != b:
                result.setdefault(a, {})[code] = b
    return result


def split_lang(rel):
    for lang in ("es", "en"):
        if rel.startswith(lang + "/"):
            return lang, rel[len(lang) + 1:]
    return "ca", rel


def pages():
    """Rutas relativas de las páginas que tienen selector de idioma."""
    found = {}
    for folder, _, names in os.walk(SITE):
        for name in names:
            if not name.endswith(".html"):
                continue
            path = os.path.join(folder, name)
            with open(path, encoding="utf-8", errors="surrogateescape") as f:
                text = f.read()
            if MENU.search(text):
                found[os.path.relpath(path, SITE).replace(os.sep, "/")] = text
    return found


def public_url(rel):
    if posixpath.basename(rel) == "index.html":
        rel = rel[: -len("index.html")]
    return BASE + quote(rel)


def build(rel, text, existing):
    lang, page = split_lang(rel)
    error_page = page == "404.html"
    items = {code: inner for _, code, inner in ITEM.findall(MENU.search(text).group(2))}
    if set(items) != set(PREFIX):
        sys.exit(f"{rel}: el menú de idiomas no tiene las tres opciones con data-lang")

    out, names, versions = [], {}, {}
    for code, inner in items.items():
        img = re.search(r"<img\b[^>]*>", inner).group(0)
        if " alt=" not in img:
            img = img.replace("<img", '<img alt=""', 1)
        # nombre del idioma: el texto sin la bandera, la marca ni el aviso
        name = re.sub(r"<small>.*?</small>|<img\b[^>]*>|<[^>]+>|✓", "", inner, flags=re.S)
        name = names[code] = " ".join(name.split())
        label = f'{img} <span class="nombre">{name}</span>'
        target = PREFIX[code] + page
        if error_page:
            # la 404 se sirve desde cualquier dirección: enlaces absolutos a las portadas
            href = "/" + PREFIX[code]
        elif target in existing:
            versions[code] = target
            href = quote(posixpath.relpath(target, posixpath.dirname(rel) or "."))
        else:
            out.append(
                f'<li><span class="dropdown-item idioma disabled" data-lang="{code}" '
                f'aria-disabled="true">{label} <small>{MISSING[lang]}</small></span></li>')
            continue
        current = ' aria-current="true"' if code == lang else ""
        check = ' <small aria-hidden="true">✓</small>' if code == lang else ""
        out.append(
            f'<li><a class="dropdown-item idioma" data-lang="{code}" href="{href}" '
            f'lang="{code}" hreflang="{code}"{current}>{label}{check}</a></li>')

    menu = "\n        " + "\n        ".join(out) + "\n    "
    text = MENU.sub(lambda m: m.group(1) + menu + m.group(3), text, count=1)

    title = html.escape(ACTIVE_LABEL[lang].format(names[lang]))

    def label_toggle(match):
        tag = re.sub(r'\s(aria-label|title)="[^"]*"', "", match.group(0))
        tag = tag.replace('role="link"', 'role="button"')
        return tag[:-1] + f' aria-label="{title}" title="{title}">'

    text = TOGGLE.sub(label_toggle, text, count=1)

    head = ["<!-- selector-idiomas -->", STYLE]
    if len(versions) > 1:
        for code, target in versions.items():
            head.append(f'<link rel="alternate" hreflang="{code}" href="{public_url(target)}">')
        if "ca" in versions:
            head.append(f'<link rel="alternate" hreflang="x-default" href="{public_url(versions["ca"])}">')
    if not error_page and versions:
        data = json.dumps(section_map(lang, versions, existing), separators=(",", ":"))
        head.append(SCRIPT % data.replace("<", "\\u003c"))
    head.append("<!-- /selector-idiomas -->")
    block = "\n" + "\n".join(head) + "\n"
    text = BLOCK.sub("", text)
    return text.replace("</head>", block + "</head>", 1), versions


def main():
    found = pages()
    if not found:
        sys.exit(f"No hay páginas con selector de idioma en {SITE}: ¿se ha renderizado la web?")
    count = {"ca": 0, "es": 0, "en": 0}
    complete = 0
    for rel, text in found.items():
        new, versions = build(rel, text, found)
        with open(os.path.join(SITE, rel), "w", encoding="utf-8", errors="surrogateescape") as f:
            f.write(new)
        count[split_lang(rel)[0]] += 1
        complete += len(versions) == 3
    print(f"Selector de idioma escrito en {len(found)} páginas "
          f"(ca {count['ca']}, es {count['es']}, en {count['en']}); "
          f"{complete} con los tres idiomas.")


if __name__ == "__main__":
    main()
