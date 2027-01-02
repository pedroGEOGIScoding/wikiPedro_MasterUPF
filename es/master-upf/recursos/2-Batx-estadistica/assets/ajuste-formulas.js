/* =====================================================================
   ajuste-formulas.js · 2.º Batx Estadística (los 7 temas)

   Las ecuaciones en bloque que no caben en la columna, en el texto o
   dentro de un applet, reducen un poco la letra (como mínimo al 72 %).
   Si aun así no caben (móvil), se desplazan de lado dentro de su hueco
   en lugar de invadir el margen o quedar cortadas.
   ===================================================================== */
(function () {
  'use strict';
  var MINIMO = 0.72;
  var pendiente = false;

  function anchoFormula(k) {
    var piezas = k.querySelectorAll('.katex-html > .base, .katex-html > .tag');
    var izq = Infinity, der = -Infinity;
    for (var i = 0; i < piezas.length; i++) {
      var r = piezas[i].getBoundingClientRect();
      if (r.width) { izq = Math.min(izq, r.left); der = Math.max(der, r.right); }
    }
    return der > izq ? der - izq : 0;
  }

  function ajustaUna(d) {
    var k = d.querySelector('.katex');
    if (!k) return;
    k.style.fontSize = '';
    d.style.overflowX = '';
    d.style.overflowY = '';
    var hueco = d.clientWidth;
    if (!hueco) return;                         /* nota plegada u oculta */
    var ancho = anchoFormula(k);
    if (ancho <= hueco + 1) return;
    var base = parseFloat(getComputedStyle(k).fontSize);
    k.style.fontSize = (base * Math.max(MINIMO, (hueco - 2) / ancho)) + 'px';
    if (anchoFormula(k) > hueco + 1) {
      d.style.overflowX = 'auto';
      d.style.overflowY = 'hidden';
    }
  }

  function ajusta() {
    pendiente = false;
    var lista = document.querySelectorAll('main .katex-display');
    for (var i = 0; i < lista.length; i++) ajustaUna(lista[i]);
  }

  function programa() {
    if (pendiente) return;
    pendiente = true;
    window.requestAnimationFrame(ajusta);
  }

  function arranca() {
    var main = document.querySelector('main');
    if (!main) return;
    programa();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(programa);
    /* los applets reescriben su salida: se vuelve a medir */
    new MutationObserver(programa).observe(main, { childList: true, subtree: true });
    /* cambia el ancho (ventana, ocultar las barras laterales...) */
    if (window.ResizeObserver) {
      var ultimo = main.clientWidth;
      new ResizeObserver(function () {
        if (main.clientWidth !== ultimo) { ultimo = main.clientWidth; programa(); }
      }).observe(main);
    }
    window.addEventListener('resize', programa);
    /* al desplegar una nota o cambiar de pestaña */
    document.addEventListener('shown.bs.collapse', programa);
    document.addEventListener('shown.bs.tab', programa);
    window.addEventListener('load', programa);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', arranca);
  else arranca();
})();
