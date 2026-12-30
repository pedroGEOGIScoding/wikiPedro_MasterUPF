#!/usr/bin/env python3
"""Impide seleccionar texto y copiar o arrastrar imagenes en todas las paginas.

Se ejecuta despues de quarto render: python3 scripts/proteger_contenido.py docs
Los campos donde se escribe y los botones de las herramientas siguen funcionando.
Es una barrera disuasoria: no puede impedir capturas de pantalla ni ver el codigo.
Para desactivarlo basta con quitar este paso del flujo de publicacion.
"""
import sys
from pathlib import Path

MARCA = 'id="proteger-contenido"'
BLOQUE = """<style id="proteger-contenido">
html, body, body * { -webkit-user-select: none !important; user-select: none !important; -webkit-touch-callout: none !important; }
input, textarea, [contenteditable="true"], [contenteditable="true"] * { -webkit-user-select: text !important; user-select: text !important; }
img, svg image, a { -webkit-user-drag: none; }
.code-copy-button { display: none !important; }
</style>
<script>
(function () {
  function escribe(el) {
    return !!(el && el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  }
  // Clic derecho: solo en campos de texto y en enlaces normales (abrir en otra pestaña)
  document.addEventListener('contextmenu', function (e) {
    if (escribe(e.target)) return;
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && !a.querySelector('img') && !/\\.(png|jpe?g|gif|webp|svg)([?#]|$)/i.test(a.href)) return;
    e.preventDefault();
  }, true);
  ['copy', 'cut'].forEach(function (tipo) {
    document.addEventListener(tipo, function (e) {
      if (!escribe(e.target) && !escribe(document.activeElement)) e.preventDefault();
    }, true);
  });
  ['selectstart', 'dragstart'].forEach(function (tipo) {
    document.addEventListener(tipo, function (e) {
      var el = e.target.nodeType === 1 ? e.target : e.target.parentElement;
      if (!escribe(el) && !(el && el.closest('[draggable="true"]'))) e.preventDefault();
    }, true);
  });
})();
</script>
"""


def main(carpeta):
    n = 0
    for pagina in Path(carpeta).rglob('*.html'):
        datos = pagina.read_bytes()
        if MARCA.encode() in datos or b'</head>' not in datos:
            continue
        # </head> puede aparecer tambien dentro de un script: el primero es el de la pagina
        pagina.write_bytes(datos.replace(b'</head>', BLOQUE.encode() + b'</head>', 1))
        n += 1
    print(f'Contenido protegido en {n} paginas')


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'docs')
