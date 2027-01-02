/* =====================================================================
   det-applets-d.js · Módulo D del Tema 2 “Determinantes”
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-d.js

   Cubre los archivos 08 y 09 del tema:

     2.8  Determinantes de cualquier orden.
     2.9  Cálculo de un determinante haciendo ceros.

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (6)
   ---------------------------------------------------------------------
     orden4            Determinante de orden 4 paso a paso. Matriz 4×4
                       editable. El applet elige la mejor línea (la que
                       más ceros tiene), la resalta y desarrolla en
                       cuatro determinantes de orden 3, cada uno de los
                       cuales se resuelve después por la regla de
                       Sarrus. La figura es una cascada de tres niveles
                       y un botón la va descubriendo nivel a nivel, de
                       modo que se ve la recursión.
     recursivo         El árbol de la recursión para un orden n entre 2
                       y 5: un determinante de orden n se parte en n de
                       orden n−1, y así hasta el orden 2. Se dibuja el
                       árbol (con los niveles muy poblados representados
                       de forma agregada) y se cuenta cuántos nodos hay
                       en cada nivel.
     coste             El coste de calcular. Compara el número de
                       multiplicaciones que hacen falta con tres
                       métodos: la definición general (n! sumandos de n
                       factores), el desarrollo por adjuntos sin ceros y
                       el desarrollo después de hacer ceros. Tabla y
                       gráfico de barras para n de 2 a 6, con escala
                       logarítmica opcional.
     hacerCeros        Método de hacer ceros (el applet central del
                       módulo). Matriz de orden 3, 4 o 5. Usa
                       DET.hacerCeros: matriz inicial, cada operación
                       Fi → Fi + k·Fj con su descripción y su matriz
                       resultante, hasta que la columna del pivote se
                       queda con un único elemento no nulo, y entonces
                       el desarrollo con un solo término. Botón de paso
                       a paso y botón de resolver entero; en cada paso
                       se resalta la fila que cambia y el pivote.
     pivote            Elegir el pivote. El alumno dice en qué posición
                       quiere el pivote y el applet ejecuta el método
                       desde ahí, contando las operaciones y avisando
                       de las fracciones que van a aparecer. La tabla
                       comparativa entre su elección y la elección
                       recomendada enseña por qué conviene un pivote
                       igual a 1 o a −1.
     laboratorioCeros  Laboratorio libre de transformaciones. El alumno
                       aplica las que quiera (Fi ↔ Fj, Fi → k·Fi,
                       Fi → Fi + k·Fj) y el applet lleva la cuenta
                       EXACTA de cómo cambia el determinante: signo
                       acumulado por los intercambios y factor
                       acumulado por los productos, mostrando en todo
                       momento la relación entre el determinante de la
                       matriz actual y el de la original. Botones de
                       deshacer y de reiniciar.

   El applet `diagnostico` vive en el núcleo: aquí no se reprograma.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita, cargados antes:
     · el núcleo   det-applets.js       (window.DET: shell, SVG, KaTeX)
     · la capa     det-applets-alg.js   (álgebra matricial exacta)
     · la capa     det-applets-det.js   (determinantes del tema)

   De las capas se usan, sin reimplementar ni una sola cuenta:
     parseMat, matTxt, matTex, matIdentidad, dimTxt, det, opElemental,
     fracDe, fracTex, sarrus, desarrollo, mejorLinea, hacerCeros,
     detPropiedades, subMat, signoAdj, numTxtDet, parTxtDet, detTex.
   Del núcleo: shell, registry, K, KD, esc, texifica, expr, paso, tabla,
   badge, kvs, resultado, svgWrap, altoDibujado, txt, line, rect,
   circle, poly, path, leyenda, COL, Frac.

   ---------------------------------------------------------------------
   CRITERIOS DE PRESENTACIÓN
   ---------------------------------------------------------------------
   1. Aritmética EXACTA con DET.Frac (BigInt): al hacer ceros aparecen
      1/2 o −7/3, nunca 0,5 ni 2,3333.
   2. Dentro de un <svg> NO hay KaTeX: en los <text> solo texto plano
      con Unicode (subíndices ₁₂₃, ·, ×, −  U+2212, ≠, →). Las fórmulas
      bonitas van fuera, en el pie de la figura o en los pasos.
   3. Índices siempre en BASE 1: “F₂ → F₂ − 3·F₁”, “fila 1, columna 3”.
   4. Coma decimal y sumandos negativos entre paréntesis: “+ (−3)”.
   5. Ancho de todas las figuras ≥ 700 px; celdas ≥ 20 px de cuerpo;
      rótulos ≥ 16 px en negrita. El alto se deriva del contenido con
      DET.altoDibujado, así que no queda margen inferior vacío.
   6. Ninguna entrada mala rompe la página: todo el cómputo va envuelto
      en safe(), que convierte cualquier Error en un aviso explicativo
      con un ejemplo copiable. Los avisos no se acumulan.
   7. El título lo pone DET.shell como “Applet · <nombre>”: sin numerar.

   Clases CSS propias: prefijo `detd-`, ya presentes en det-applets.css.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-d.js needs det-applets.js to be loaded first.');
    }
    return;
  }

  var R = S.registry;
  var K = S.K, KD = S.KD, COL = S.COL;
  var Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a las capas: si faltan, el aviso es claro. */
  function cap() {
    if (!S.parseMat || !S.hacerCeros || !S.sarrus || !S.desarrollo) {
      throw Error('Topic algebra layers not loaded ' +
        '(det-applets-alg.js and det-applets-det.js). Reload the page; if the message persists, ' +
        'tell the teacher.');
    }
    return S;
  }

  function FR(v) { return cap().fracDe(v); }
  function FT(f) { return cap().fracTex(f, true); }
  /* F_i -> F_i + k F_j:  « + 3 », « - \frac{1}{2} » o « + » si k = 1 */
  function sumaCoef(s) {
    var neg = s.charAt(0) === '-' || s.charAt(0) === '\u2212';
    var abs = neg ? s.slice(1) : s;
    return (neg ? ' - ' : ' + ') + (abs === '1' ? '' : abs);
  }
  /* Igual en texto llano (rótulos):  « − 3· » o « + » si k = 1 */
  function sumaCoefTxt(s) {
    var neg = s.charAt(0) === '-' || s.charAt(0) === '\u2212';
    var abs = neg ? s.slice(1) : s;
    return (neg ? ' \u2212 ' : ' + ') + (abs === '1' ? '' : abs + '\u00b7');
  }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }
  function esEnt(f) { return f.d === 1n; }

  /* Número en TEXTO PLANO para los rótulos de los SVG: “−3”, “1/2”,
     “−0,5”. Signo menos tipográfico U+2212, coma decimal. */
  function NT(f) { return cap().numTxtDet(f); }
  /* Número entre paréntesis si es negativo, para escribir “+ (−3)”. */
  function PT(f) { return cap().parTxtDet(f); }

  /* Subíndices Unicode para los rótulos de los SVG: F₁₂. */
  var SUB = ['\u2080', '\u2081', '\u2082', '\u2083', '\u2084',
    '\u2085', '\u2086', '\u2087', '\u2088', '\u2089'];
  function sub(n) {
    var s = String(n), out = '', i;
    for (i = 0; i < s.length; i++) out += SUB[Number(s.charAt(i))] || s.charAt(i);
    return out;
  }
  /* Nombre de fila en texto plano y BASE 1: F₃ */
  function FTX(i1) { return 'F' + sub(i1); }

  /* Plural RESUELTO: nunca se imprime “cero(s)” ni “vez/veces”, que es
     una plantilla sin resolver, no castellano (auditoría: orden4 D1 y
     D2, hacerCeros).  plural(1,'cero','ceros') -> “1 cero”.        */
  function plural(n, sing, plur) {
    var v = Number(n);
    return String(n) + ' ' + (Math.abs(v) === 1 ? sing : plur);
  }

  /* Ancho aproximado de un rótulo, en unidades del viewBox, para poder
     ajustar el ancho de la figura al contenido en vez de dejar un
     hueco muerto a un lado (auditoría: recursivo D1). Factores de la
     pila sans-serif del tema, medidos sobre el cuerpo de la letra. */
  function anchoTxt(s, size, bold) {
    s = String(s === undefined || s === null ? '' : s);
    var k = bold ? 1.05 : 1, w = 0, i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      if (c === ' ') w += 0.28;
      else if ('.,:;\u00b7\'|!ilI\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'.indexOf(c) >= 0) w += 0.31;
      else if ('fjrt()[]{}-\u2212/\\'.indexOf(c) >= 0) w += 0.38;
      else if (c >= '0' && c <= '9') w += 0.56;
      else if (c >= 'A' && c <= 'Z') w += 0.66;
      else if ('mwMW\u2260\u2192\u21d2'.indexOf(c) >= 0) w += 0.86;
      else w += 0.55;
    }
    return Math.round(w * k * size);
  }
  /* Operación en texto plano y BASE 1: “F₃ → F₃ + (−2)·F₁” */
  function opTxt(i1, j1, k) {
    return FTX(i1) + ' \u2192 ' + FTX(i1) + sumaCoefTxt(NT(k)) + FTX(j1);
  }
  /* La misma operación en LaTeX (fuera del SVG). */
  function opTex(i1, j1, k) {
    return 'F_{' + i1 + '} \\to F_{' + i1 + '}' + sumaCoef(FT(k)) + 'F_{' + j1 + '}';
  }

  /* Botones de escenario a partir de una lista { txt, tip, set, extra }. */
  function chips(list) {
    return {
      type: 'presets',
      list: list.map(function (p) {
        return {
          label: p.txt, title: p.tip || '',
          apply: function (ctl) {
            Object.keys(p.set || {}).forEach(function (k) {
              var el = ctl[k];
              if (!el) return;
              if (el.type === 'checkbox') el.checked = !!p.set[k];
              else el.value = String(p.set[k]);
              if (typeof el._sincroniza === 'function') el._sincroniza();
            });
            if (p.extra) p.extra(ctl);
          }
        };
      })
    };
  }

  var EJEMPLO = 'Write the matrix by rows: <code>2 1 3; 1 0 2; 3 2 1</code> ' +
    '(or one row per line). Integers (<code>-2</code>), decimals ' +
    '(<code>0.5</code>) and fractions (<code>1/2</code>) are accepted.';

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. */
  function safe(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class=\"mx-bad detd-err\">There is nothing to show yet: check the data ' +
            'you have written. ' + (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not do the calculation with this data.';
        return '<div class="mx-bad detd-err">' + S.texifica(S.esc(m)) +
          (ayuda ? '<br>' + ayuda : '') + '</div>';
      }
    };
  }

  /* Piezas de salida estándar del módulo. */
  function caja(label, tex) {
    return '<div class="detd-caja">' + S.expr(label, tex) + '</div>';
  }
  function parrafo(html) { return '<p class="detd-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="detd-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="detd-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="detd-pista"><b>Hint:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="detd-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="detd-mal">' + html + '</p>'; }
  function op(tex) { return '<div class="detd-op">' + KD(tex) + '</div>'; }
  function avisos(lista) {
    if (!lista || !lista.length) return '';
    return '<ul class="detd-avisos"><li>' + lista.map(function (x) {
      return S.texifica(S.esc(x));
    }).join('</li><li>') + '</li></ul>';
  }

  /* ------------------------------------------------------------------
     Lectura de matrices con límites y avisos didácticos.
     ------------------------------------------------------------------ */
  function leeM(txtIn, etiqueta, maxN) {
    etiqueta = etiqueta || 'the matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' by rows, separating the elements with spaces and the ' +
        'rows with \";\" or a line break. For example: 2 1 3; 1 0 2; 3 2 1. You can also use ' +
        'decimals (0.5) and fractions (1/2).');
    }
    var A = cap().parseMat(s);
    if (maxN && (A.f > maxN || A.c > maxN)) {
      throw Error('This applet works with matrices of up to ' + maxN + ' and has ' +
        'one of ' + A.f + '×' + A.c + '. Remove a row or a column: that way the matrix ' +
        'looks large and readable on the screen.');
    }
    return A;
  }

  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 5);
    if (A.f !== A.c) {
      throw Error('Only SQUARE matrices have a determinant, and ' + etiqueta + ' is ' +
        A.f + '×' + A.c + '. The determinant is defined for matrices with as many rows as ' +
        'columns: add one more row or remove one column. For example: 2 1 3; 1 0 2; 3 2 1.');
    }
    return A;
  }

  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, Math.max(5, n));
    if (A.f !== n) {
      throw Error('This applet needs ' + etiqueta + ' of order ' + n + ' and you have written one with ' +
        'order ' + A.f + '. Write ' + n + ' rows with ' + n + ' elements each, for example ' +
        (n === 4 ? '2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1' : '2 1 3; 1 0 2; 3 2 1') + '.');
    }
    return A;
  }

  /* Orden 3, 4 o 5: los tres que tienen sentido para hacer ceros. */
  function leeOrden345(txtIn, etiqueta) {
    var A = leeCuadrada(txtIn, etiqueta, 5);
    if (A.f < 3) {
      throw Error('Write a matrix of order 3, 4 or 5. A determinant of order ' + A.f +
        ' can be solved mentally and no zeros are needed: for order 2 it is enough to do ' +
        'a₁₁·a₂₂ − a₁₂·a₂₁. Try 2 1 3; 1 0 2; 3 2 1.');
    }
    return A;
  }

  /* Entero de un campo numérico, con aviso propio. */
  function leeEnt(v, etiqueta, min, max) {
    var n = parseInt(String(v), 10);
    if (!isFinite(n)) {
      throw Error('Review ' + etiqueta + ': must be a whole number between ' +
        min + ' and ' + max + ', and what you wrote is not a number.');
    }
    if (n < min || n > max) {
      throw Error('Review ' + etiqueta + ': the number must be between ' + min + ' and ' + max +
        ', and you have written ' + n + '. Remember that rows and columns are numbered from 1.');
    }
    return n;
  }

  /* ¿Hay alguna fracción en la matriz? */
  function hayFracciones(A) {
    var i, j;
    for (i = 0; i < A.f; i++) for (j = 0; j < A.c; j++) if (!esEnt(A.a[i][j])) return true;
    return false;
  }

  /* ==================================================================
     1 · dibujo de determinantes y matrices en SVG
     (texto plano, celdas de 22 px, rótulos de 17 px en negrita)
     ================================================================== */

  /* Ancho de celda necesario para que ningún número toque al vecino. */
  function anchoCelda(A, size, minimo) {
    var largo = 1, i, j;
    for (i = 0; i < A.f; i++) {
      for (j = 0; j < A.c; j++) largo = Math.max(largo, NT(A.a[i][j]).length);
    }
    return Math.max(minimo || 44, Math.round(26 + largo * size * 0.62));
  }

  /* Dibuja un determinante (barras verticales) o una matriz (paréntesis)
     con la esquina superior izquierda en (x, y).
     o = { size, cw, ch, filaHi, colHi, marca:[[i,j]], colorHi, colorMarca,
           matriz:bool (paréntesis en vez de barras), apagada:[i,...] }
     Devuelve { b, w, h }: el cuerpo SVG y las medidas reales.        */
  function dibujaDet(A, x, y, o) {
    o = o || {};
    var size = o.size || 22;
    var cw = o.cw || anchoCelda(A, size, o.minCelda);
    var ch = o.ch || Math.round(size * 1.95);
    var mx = 18, my = 12;
    var w = A.c * cw + 2 * mx, h = A.f * ch + 2 * my;
    var b = '', i, j;

    b += S.rect(x, y, w, h, o.fondo || '#ffffff', o.borde || '#e3e9ef', { r: 8 });

    /* franja de la fila / columna resaltada */
    if (o.filaHi !== undefined && o.filaHi !== null && o.filaHi >= 0) {
      b += S.rect(x + 6, y + my + o.filaHi * ch, w - 12, ch,
        o.colorHi || 'rgba(224,123,0,.16)', 'none', { r: 6 });
    }
    if (o.colHi !== undefined && o.colHi !== null && o.colHi >= 0) {
      b += S.rect(x + mx + o.colHi * cw, y + 6, cw, h - 12,
        o.colorHi || 'rgba(25,118,210,.14)', 'none', { r: 6 });
    }
    (o.marca || []).forEach(function (p) {
      b += S.rect(x + mx + p[1] * cw + 3, y + my + p[0] * ch + 3, cw - 6, ch - 6,
        'none', o.colorMarca || COL.rojo, { r: 6, sw: 3 });
    });

    /* barras del determinante o paréntesis de la matriz */
    if (o.matriz) {
      b += S.path('M ' + (x + 13) + ' ' + (y + 6) + ' C ' + (x + 3) + ' ' + (y + h / 3) +
        ' ' + (x + 3) + ' ' + (y + 2 * h / 3) + ' ' + (x + 13) + ' ' + (y + h - 6),
        COL.eje, 2.6);
      b += S.path('M ' + (x + w - 13) + ' ' + (y + 6) + ' C ' + (x + w - 3) + ' ' + (y + h / 3) +
        ' ' + (x + w - 3) + ' ' + (y + 2 * h / 3) + ' ' + (x + w - 13) + ' ' + (y + h - 6),
        COL.eje, 2.6);
    } else {
      b += S.line(x + 8, y + 6, x + 8, y + h - 6, COL.eje, 2.6);
      b += S.line(x + w - 8, y + 6, x + w - 8, y + h - 6, COL.eje, 2.6);
    }

    /* los números */
    for (i = 0; i < A.f; i++) {
      for (j = 0; j < A.c; j++) {
        var apagada = (o.apagada || []).indexOf(i) >= 0;
        var esMarca = (o.marca || []).some(function (p) { return p[0] === i && p[1] === j; });
        b += S.txt(x + mx + (j + 0.5) * cw, y + my + (i + 0.5) * ch + size * 0.36,
          NT(A.a[i][j]),
          {
            size: size,
            weight: esMarca ? '700' : '600',
            fill: esMarca ? COL.rojo : (apagada ? COL.gris : COL.texto)
          });
      }
    }
    return { b: b, w: w, h: h };
  }

  /* Medida sin dibujar, para repartir el espacio antes de pintar. */
  function mideDet(A, o) {
    o = o || {};
    var size = o.size || 22;
    var cw = o.cw || anchoCelda(A, size, o.minCelda);
    var ch = o.ch || Math.round(size * 1.95);
    return { w: A.c * cw + 36, h: A.f * ch + 24, cw: cw, ch: ch };
  }

  /* Cierra una figura calculando el alto a partir de lo dibujado. */
  function cierra(b, W, label, cap2) {
    var H = S.altoDibujado(b) + 24;
    return S.svgWrap(b, W, H, label, cap2);
  }

  /* ==================================================================
     2 · Tema 2.8 · determinante de orden 4 paso a paso
     ================================================================== */

  /* Figura en cascada: nivel 1 el 4×4, nivel 2 los cuatro 3×3,
     nivel 3 el valor de cada uno por Sarrus, nivel 4 el total. */
  function figCascada4(D, sarr, nivel, total) {
    var W = 1020, b = '';
    var A = D.matriz;
    var esFila = D.tipo === 'fila';
    var i1 = D.indice1;

    b += S.txt(W / 2, 34, 'Cascade of the order-4 determinant', {
      size: 22, weight: '700', fill: COL.azulOsc
    });
    b += S.txt(W / 2, 62,
      'Level ' + nivel + ' of 4 · expansion along ' + (esFila ? 'row ' : 'column ') + i1,
      { size: 17, weight: '700', fill: COL.gris });

    /* --- nivel 1: el determinante de orden 4 --- */
    var m0 = mideDet(A, { size: 22, minCelda: 52 });
    var x0 = Math.round((W - m0.w) / 2), y0 = 86;
    var d0 = dibujaDet(A, x0, y0, {
      size: 22, minCelda: 52,
      filaHi: esFila ? D.indice : null,
      colHi: esFila ? null : D.indice
    });
    b += d0.b;
    b += S.txt(x0 - 14, y0 + d0.h / 2, 'order 4', {
      size: 17, weight: '700', fill: COL.azulOsc, anchor: 'end'
    });
    b += S.txt(x0 + d0.w + 14, y0 + d0.h / 2,
      (esFila ? 'row ' : 'column ') + i1 + ': ' + plural(D.ceros, 'zero', 'zeros'), {
        size: 17, weight: '700', fill: COL.naranja, anchor: 'start'
      });

    var yBase = y0 + d0.h;
    if (nivel < 2) {
      b += S.txt(W / 2, yBase + 58, 'Press “Next step” to split it into four determinants of order 3',
        { size: 18, weight: '700', fill: COL.morado });
      return cierra(b, W, 'Cascade of the order-4 determinant',
        'Each level of the cascade is one more call of the cofactor expansion.');
    }

    /* --- nivel 2: los cuatro determinantes de orden 3 --- */
    var hijos = D.terminos;
    var mh = mideDet(hijos[0].menorMat, { size: 21, minCelda: 44 });
    var hueco = 20;
    var anchoTotal = hijos.length * mh.w + (hijos.length - 1) * hueco;
    var xIni = Math.round((W - anchoTotal) / 2);
    var yh = yBase + 96;

    hijos.forEach(function (t, idx) {
      var xh = xIni + idx * (mh.w + hueco);
      /* conector desde el 4×4 */
      b += S.path('M ' + (x0 + d0.w / 2) + ' ' + (yBase + 6) +
        ' C ' + (x0 + d0.w / 2) + ' ' + (yBase + 48) +
        ' ' + (xh + mh.w / 2) + ' ' + (yh - 46) +
        ' ' + (xh + mh.w / 2) + ' ' + (yh - 8),
        cero(t.elem) ? COL.guia : COL.azul, cero(t.elem) ? 1.6 : 2.4,
        'none', cero(t.elem) ? '5 5' : null);
      /* rótulo del coeficiente con su signo */
      var sg = t.signo > 0 ? '+' : '\u2212';
      b += S.txt(xh + mh.w / 2, yh - 22,
        sg + ' ' + NT(t.elem) + ' · (order 3)', {
          size: 17, weight: '700', fill: cero(t.elem) ? COL.gris : COL.azulOsc
        });
      var dh = dibujaDet(t.menorMat, xh, yh, {
        size: 21, minCelda: 44,
        fondo: cero(t.elem) ? '#f7f9fb' : '#ffffff'
      });
      b += dh.b;
      var yPie = yh + dh.h;
      b += S.txt(xh + mh.w / 2, yPie + 26,
        (esFila ? 'a' : 'a') + sub(t.i1) + sub(t.j1) + ' = ' + NT(t.elem), {
          size: 17, weight: '700', fill: COL.texto
        });

      /* --- nivel 3: el valor de cada orden 3 por Sarrus --- */
      if (nivel >= 3) {
        if (cero(t.elem)) {
          b += S.txt(xh + mh.w / 2, yPie + 52, 'no need:', { size: 16, weight: '700', fill: COL.gris });
          b += S.txt(xh + mh.w / 2, yPie + 74, 'the factor is 0', { size: 16, weight: '700', fill: COL.gris });
        } else {
          b += S.txt(xh + mh.w / 2, yPie + 52, 'Sarrus = ' + NT(t.menor),
            { size: 17, weight: '700', fill: COL.verde });
          b += S.txt(xh + mh.w / 2, yPie + 76,
            'product = ' + NT(t.producto), { size: 17, weight: '700', fill: COL.morado });
        }
      }
    });

    if (nivel >= 4) {
      var yT = S.altoDibujado(b) + 34;
      var textoSuma = D.terminos.map(function (t) { return NT(t.producto); });
      b += S.rect(160, yT - 26, W - 320, 62, '#eef7ee', COL.verde, { r: 10, sw: 2 });
      b += S.txt(W / 2, yT + 2, S.sumandosTxt(textoSuma) + ' = ' + NT(total),
        { size: 21, weight: '700', fill: COL.verde });
      b += S.txt(W / 2, yT + 26, 'determinant of order 4', { size: 16, weight: '700', fill: COL.gris });
    }
    return cierra(b, W, 'Cascade of the order-4 determinant',
      'Each level of the cascade is one more call of the cofactor expansion: ' +
      'order 4 becomes four determinants of order 3 and each of them is ' +
      'solved with Sarrus\' rule.');
  }

  R.orden4 = function (node) {
    var nivel = 1;
    function reinicia() { nivel = 1; }

    return S.shell(node, 'Order-4 determinant step by step',
      'Sarrus\' rule <b>is only valid for order 3</b>. A determinant of order 4 is calculated ' +
      'by expanding it along a line: it becomes <b>four determinants of ' +
      'order 3</b>, and each of those is solved with Sarrus. Write a matrix <b>of order 4</b> ' +
      'by rows: <code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (or one row per line). You can also use ' +
      'fractions: <code>1/2 3 0 1; 0 -2 1 1; 1 1 1 0; 2 0 1 1</code>. With <b>Next step</b> ' +
      'the cascade is revealed level by level; with <b>View all</b> it appears complete.',
      [
        {
          id: 'A', label: 'Order-4 matrix (one row per line)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        {
          id: 'linea', label: 'Line of expansion', type: 'select', value: 'mejor', ancho: '14rem',
          options: [
            { value: 'mejor', label: 'the best one (most zeros)' },
            { value: 'f1', label: 'row 1' },
            { value: 'f2', label: 'row 2' },
            { value: 'f3', label: 'row 3' },
            { value: 'f4', label: 'row 4' },
            { value: 'c1', label: 'column 1' },
            { value: 'c2', label: 'column 2' },
            { value: 'c3', label: 'column 3' },
            { value: 'c4', label: 'column 4' }
          ]
        },
        {
          id: 'siguiente', label: 'Next step', type: 'button',
          click: function () { nivel = Math.min(4, nivel + 1); }
        },
        { id: 'todo', label: 'View all', type: 'button', click: function () { nivel = 4; } },
        { id: 'reinicia', label: 'Start again', type: 'button', click: reinicia },
        chips([
          {
            txt: 'Classic without zeros', tip: 'the four minors have to be calculated',
            set: { A: '2 1 3 1\n1 2 2 4\n3 2 1 2\n1 1 1 1', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'With a row of three zeros', tip: 'the best line leaves only one minor',
            set: { A: '1 2 3 4\n0 0 5 0\n2 1 0 3\n1 1 2 2', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Upper triangular', tip: 'the determinant is the product of the diagonal',
            set: { A: '2 5 1 3\n0 3 4 1\n0 0 -1 2\n0 0 0 4', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Zero determinant (F₄ = F₁ + F₂)', tip: 'one row is a combination of the others',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 2', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'With fractions', tip: 'the arithmetic is still exact',
            set: { A: '1/2 3 0 1\n0 -2 1 1\n1 1 1 0\n2 0 1 1', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Worst choice: row 1', tip: 'compare the work with that of the best line',
            set: { A: '1 2 3 4\n0 0 5 0\n2 1 0 3\n1 1 2 2', linea: 'f1' }, extra: reinicia
          },
          {
            txt: 'along column 1', tip: 'it does not matter whether you expand along rows or columns',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', linea: 'c1' }, extra: reinicia
          },
          {
            txt: 'Order 4 identity', tip: 'it is 1, and the cascade shows it',
            set: { A: '1 0 0 0\n0 1 0 0\n0 0 1 0\n0 0 0 1', linea: 'mejor' }, extra: reinicia
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden(v.A, 'the matrix', 4);
        var tipo, idx;
        if (v.linea === 'mejor') {
          var ml = cap().mejorLinea(A);
          tipo = ml.tipo; idx = ml.indice;
        } else {
          tipo = v.linea.charAt(0) === 'f' ? 'fila' : 'columna';
          idx = Number(v.linea.charAt(1)) - 1;
        }
        var D = cap().desarrollo(A, tipo, idx);
        var total = D.total;
        var ML = cap().mejorLinea(A);

        var h = caja('Starting determinant, order 4', cap().detTex(A));

        h += titulo('Level 1 · choose the line of expansion');
        h += parrafo(S.esc(ML.descripcion) + ' Here we expand along <b>' + (D.tipo === 'fila' ? 'row' : 'column') + ' ' +
          D.indice1 + '</b>, which has <b>' + D.ceros + '</b> ' +
          (D.ceros === 1 ? 'zero' : 'zeros') + ': each zero saves a whole ' +
          'determinant of order 3, because its term is 0.');
        h += caja('The chosen line, highlighted',
          cap().matTex(A, { marca: D.terminos.map(function (t) { return [t.i, t.j]; }) }));
        if (D.ceros < ML.ceros) {
          h += aviso('The <b>' + (ML.tipo === 'fila' ? 'row' : 'column') + ' ' + ML.indice1 + '</b> has ' +
            plural(ML.ceros, 'zero', 'zeros') +
            ', more than the one you chose: along it there would be fewer calculations. The result ' +
            'is the same along any of the eight lines, but the work is not.');
        }

        h += titulo('Level 2 · splitting it into four determinants of order 3');
        h += parrafo('The determinant is the sum of the products of the elements of the chosen ' +
          'line by their cofactors: ' + K('|A| = \\sum a_{ij}\\cdot A_{ij}') + ', and each cofactor ' +
          'is ' + K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + ', with ' + K('\\alpha_{ij}') +
          ' a determinant of <b>order 3</b>. That is the recursion: order 4 rests on order 3.');
        h += caja('Proposed expansion', D.tex);

        if (nivel >= 2) {
          D.terminos.forEach(function (t, k2) {
            var cuerpo = '<p>' + S.esc('Term ' + (k2 + 1) + ': the element a' + t.i1 + t.j1 +
              ' is ' + NT(t.elem) + ' and its sign is ' + (t.signo > 0 ? '+' : '\u2212') +
              ' because ' + t.i1 + ' + ' + t.j1 + ' = ' + (t.i1 + t.j1) +
              (t.signo > 0 ? ' is even.' : ' it is odd.')) + '</p>';
            if (cero(t.elem)) {
              cuerpo += '<p class=\"detd-bien\">The element is 0, so this term is 0 ' +
                '<b>without calculating the minor</b>: that is why the line with the most zeros is convenient.</p>';
            } else {
              cuerpo += '<div class="detd-caja">' + KD('\\alpha_{' + t.i1 + t.j1 + '} = ' +
                cap().detTex(t.menorMat)) + '</div>';
              if (nivel >= 3) {
                var sr = cap().sarrus(t.menorMat);
                cuerpo += '<p>By Sarrus\' rule (the three products of the ' +
                  'main diagonals minus the three of the secondary ones):</p>';
                cuerpo += op(sr.tex);
                cuerpo += '<p>' + S.esc('minor α' + t.i1 + t.j1 + ' = ' +
                  NT(t.menor) + ', cofactor A' + t.i1 + t.j1 + ' = ' + NT(t.adjunto) +
                  ', and the term equals ' + NT(t.elem) + ' · ' + PT(t.adjunto) + ' = ' +
                  NT(t.producto) + '.') + '</p>';
              }
            }
            h += S.paso(String(k2 + 1), cuerpo, cero(t.elem) ? 'detd-paso0' : '');
          });
        } else {
          h += pista('press <b>Next step</b> to see the four determinants of order 3.');
        }

        if (nivel >= 3) {
          h += titulo('Level 3 · solve each order-3 determinant with Sarrus');
          h += parrafo('Each of the four minors is a determinant of order 3, so here ' +
            'Sarrus\' rule applies. Notice that the minors of one line look alike: ' +
            'they all come from crossing out the same ' + (D.tipo === 'fila' ? 'row' : 'column') + '.');
          h += S.tabla(['Adding', 'Element', 'Sign', 'Order-3 minor', 'Cofactor', 'Product'],
            D.terminos.map(function (t) {
              return [
                K('a_{' + t.i1 + t.j1 + '}\\cdot A_{' + t.i1 + t.j1 + '}'),
                K(FT(t.elem)),
                t.signo > 0 ? '+' : '\u2212',
                cero(t.elem) ? 'there is no need' : K(FT(t.menor)),
                cero(t.elem) ? '\u2014' : K(FT(t.adjunto)),
                K(FT(t.producto))
              ];
            }));
        }

        if (nivel >= 4) {
          h += titulo('Level 4 · add the four terms');
          h += caja('Result', D.terminos.map(function (t) {
            return FT(t.producto);
          }).reduce(function (a2, b2) { return a2 + ' + ' + S.parNegTex(b2); }) + ' = ' + FT(total));
          h += S.resultado(K('|A| = ' + FT(total)), 'determinant of order 4');
          h += bien('Check: the engine calculates the same determinant along any of the ' +
            'eight lines and with the method of creating zeros. The result <b>does not depend</b> on the path.');
        }

        h += figCascada4(D, null, nivel, total);

        h += S.kvs([
          'visible level = <b>' + nivel + ' of 4</b>',
          'line = <b>' + (D.tipo === 'fila' ? 'row' : 'column') + ' ' + D.indice1 + '</b>',
          'zeros in the line = <b>' + D.ceros + '</b>',
          'order-3 minors to calculate = <b>' + (4 - D.ceros) + '</b>',
          '|A| = <b>' + NT(total) + '</b>'
        ]);
        if (nivel < 4) {
          h += pista('you are on level ' + nivel + '. Press <b>Next step</b> ' +
            (4 - nivel) + ' more ' + (4 - nivel === 1 ? 'time' : 'times') + ', or <b>View all</b>.');
        } else {
          h += parrafo('<b>For the exam.</b> Write the expansion along the chosen line, ' +
            'showing the sign of each cofactor, solve each order-3 minor with Sarrus and ' +
            'add. Before you start, check whether it pays to <b>create zeros</b>: with three zeros in one ' +
            'column, order 4 is reduced to a single determinant of order 3.');
        }
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     3 · Tema 2.8 · el árbol de la recursión
     ================================================================== */

  /* Nodos por nivel: el nivel 0 es el determinante de orden n (1 nodo),
     el nivel l tiene n·(n−1)·…·(n−l+1) determinantes de orden n−l.
     El árbol termina en el orden 2, que ya se resuelve de cabeza.     */
  function nodosRecursion(n) {
    var out = [], acum = 1, l;
    for (l = 0; l <= n - 2; l++) {
      if (l > 0) acum = acum * (n - l + 1);
      out.push({ nivel: l, orden: n - l, nodos: acum });
    }
    return out;
  }
  function factorial(n) {
    var r = 1, i;
    for (i = 2; i <= n; i++) r *= i;
    return r;
  }

  function figArbol(n, niveles) {
    /* El ancho se AJUSTA al contenido: con n = 2 o n = 3 el árbol es
       pequeño y un W fijo de 1000 dejaba 191 px muertos a la derecha
       (el rótulo de nivel se ancla a la izquierda, así que el hueco no
       era simétrico y la figura salía descentrada). Se mide el texto
       más largo y se respeta el mínimo de 700 px del tema.        */
    var titulo2 = 'Recursion tree of a determinant of order ' + n;
    var subT = 'each determinant of order m splits into m determinants of order m − 1';
    var necesario = Math.max(anchoTxt(titulo2, 22, true), anchoTxt(subT, 17, true));
    niveles.forEach(function (nv) {
      necesario = Math.max(necesario, anchoTxt('Level ' + nv.nivel + '  \u00b7  ' + nv.nodos +
        ' determinant' + (nv.nodos === 1 ? '' : 's') + ' of order ' + nv.orden, 18, true));
      if (nv.nodos > 8) {
        necesario = Math.max(necesario, anchoTxt(nv.nodos + ' determinants of order ' +
          nv.orden + '  (level drawn in summary form)', 19, true) + 40);
      } else {
        necesario = Math.max(necesario, nv.nodos * 132 + (nv.nodos - 1) * 16);
      }
    });
    var W = Math.max(700, Math.min(1000, necesario + 60)), b = '';
    var xIzq = 30, xDer = W - 30, anchoUtil = xDer - xIzq;

    b += S.txt(W / 2, 34, titulo2,
      { size: 22, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 60, subT,
      { size: 17, weight: '700', fill: COL.gris });

    var y = 92, geo = [], hCaja = 56, salto = 46;

    niveles.forEach(function (nv, l) {
      var etiqueta = 'Level ' + nv.nivel + '  \u00b7  ' + nv.nodos + ' determinant' +
        (nv.nodos === 1 ? '' : 's') + ' of order ' + nv.orden;
      b += S.txt(xIzq, y, etiqueta, { size: 18, weight: '700', fill: COL.azulOsc, anchor: 'start' });
      var yCaja = y + 14;

      if (nv.nodos <= 8) {
        var hueco = 16;
        var wCaja = Math.min(132, Math.floor((anchoUtil - (nv.nodos - 1) * hueco) / nv.nodos));
        var total = nv.nodos * wCaja + (nv.nodos - 1) * hueco;
        var x0 = Math.round(xIzq + (anchoUtil - total) / 2);
        var xs = [];
        var i;
        for (i = 0; i < nv.nodos; i++) {
          var xc = x0 + i * (wCaja + hueco);
          xs.push(xc + wCaja / 2);
          b += S.rect(xc, yCaja, wCaja, hCaja,
            nv.orden === 2 ? '#eef7ee' : (l === 0 ? '#e8f1fb' : '#ffffff'),
            nv.orden === 2 ? COL.verde : COL.azul, { r: 8, sw: 2 });
          b += S.txt(xc + wCaja / 2, yCaja + hCaja / 2 + 7,
            'order ' + nv.orden, { size: 18, weight: '700', fill: COL.texto });
        }
        geo.push({ tipo: 'cajas', xs: xs, y: yCaja, h: hCaja });
      } else {
        b += S.rect(xIzq, yCaja, anchoUtil, hCaja, '#fff6e5', COL.naranja, { r: 8, sw: 2 });
        b += S.txt(W / 2, yCaja + hCaja / 2 + 7,
          nv.nodos + ' determinants of order ' + nv.orden + '  (level drawn in summary form)',
          { size: 19, weight: '700', fill: COL.naranja });
        geo.push({ tipo: 'barra', xs: null, y: yCaja, h: hCaja });
      }
      y = yCaja + hCaja + salto;
    });

    /* conectores entre niveles consecutivos */
    var conect = '';
    niveles.forEach(function (nv, l) {
      if (l === 0) return;
      var pad = geo[l - 1], hij = geo[l];
      var grupo = n - l + 1;
      var yA = pad.y + pad.h, yB = hij.y;
      if (pad.tipo === 'cajas' && hij.tipo === 'cajas') {
        hij.xs.forEach(function (xh, c) {
          var xp = pad.xs[Math.floor(c / grupo)];
          conect += S.line(xp, yA, xh, yB, COL.guia, 1.8);
        });
      } else if (pad.tipo === 'cajas') {
        pad.xs.forEach(function (xp, p) {
          var destino = xIzq + anchoUtil * (p + 0.5) / pad.xs.length;
          conect += S.line(xp, yA, destino, yB, COL.guia, 1.8);
        });
      } else {
        conect += S.line(W / 2, yA, W / 2, yB, COL.guia, 1.8);
      }
    });

    var pie = 'The last level is of order 2: there the recursion stops because that ' +
      'determinant is a₁₁·a₂₂ − a₁₂·a₂₁.';
    return cierra(conect + b, W, 'Recursion tree of the cofactor expansion', pie);
  }

  R.recursivo = function (node) {
    return S.shell(node, 'The recursion tree',
      'Cofactor expansion is a <b>recursive</b> method: for a determinant of order ' +
      K('n') + ' you have to calculate ' + K('n') + ' determinants of order ' + K('n-1') + ', and each one ' +
      'of them splits again, until order 2 is reached, which is solved mentally. Choose the order ' +
      'with the slider (from 2 to 5) and see how many nodes appear on each level. There is no ' +
      'matrix to write: this applet counts <b>work</b>, not numbers. If you want to calculate a ' +
      'particular determinant of order 4, use the cascade applet and write your matrix there, ' +
      'for example <code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code>.',
      [
        { id: 'n', label: 'Order n of the determinant', type: 'range', min: 2, max: 5, value: 4, ancho: '17rem' },
        {
          id: 'ver', label: 'Show the details of the levels', type: 'check', value: true, ancho: '14rem'
        },
        chips([
          { txt: 'Order 2 · the base case', tip: 'the recursion does not start', set: { n: 2, ver: true } },
          { txt: 'Order 3 · three minors', tip: 'or Sarrus directly', set: { n: 3, ver: true } },
          { txt: 'Order 4 · twelve minors', tip: 'the exam case', set: { n: 4, ver: true } },
          { txt: 'Order 5 · sixty minors', tip: 'summarized levels', set: { n: 5, ver: true } },
          { txt: 'Only the drawing', tip: 'without the detail table', set: { n: 5, ver: false } }
        ])
      ],
      safe(function (v) {
        var n = leeEnt(v.n, 'the order n', 2, 5);
        var niveles = nodosRecursion(n);
        var hojas = niveles[niveles.length - 1].nodos;

        var h = parrafo('A determinant of order <b>' + n + '</b>, expanded along a line of ' +
          n + ' elements, so it splits into <b>' + n + '</b> determinants of order ' + (n - 1) +
          '. Each of these splits into ' + (n - 1) + ' of order ' + (n - 2) + ', and so on down to ' +
          'order 2.' + (n === 2 ? ' With ' + K('n = 2') + ' there is nothing to break down: it is the base case.' : ''));

        h += figArbol(n, niveles);

        if (v.ver) {
          h += titulo('How many nodes there are on each level');
          h += S.tabla(['Level', 'Order of the determinants', 'How many there are', 'Where that number comes from'],
            niveles.map(function (nv) {
              var como;
              if (nv.nivel === 0) como = 'the starting determinant';
              else if (nv.nivel === 1) como = K(String(n)) + ' minors of the first expansion';
              else {
                var f = [];
                var t;
                for (t = 0; t < nv.nivel; t++) f.push(String(n - t));
                como = K(f.join(' \\cdot ')) + ' = ' + K(String(nv.nodos));
              }
              return [K(String(nv.nivel)), K(String(nv.orden)), K(String(nv.nodos)), como];
            }));
          h += parrafo('The last level has <b>' + hojas + '</b> ' + (hojas === 1 ? 'determinant' : 'determinants') +
            ' of order 2. Each one contributes two products, so in total there are ' +
            K('2 \\cdot ' + hojas + ' = ' + (2 * hojas)) + ' products: exactly the ' +
            K(n + '! = ' + factorial(n)) + ' terms of the general definition.');
        }

        h += S.kvs([
          'order = <b>' + n + '</b>',
          'levels = <b>' + niveles.length + '</b>',
          'order-2 determinants at the end = <b>' + hojas + '</b>',
          'n! = <b>' + factorial(n) + '</b>'
        ]);

        if (n >= 5) {
          h += aviso('With ' + K('n = 5') + ' the level of order 3 already has <b>20</b> nodes and that of ' +
            'order 2 has <b>60</b>: drawing them one by one would neither fit on the screen nor be readable, so ' +
            'those levels are shown <b>in summary form</b>, with their count written inside ' +
            'the band. The practical conclusion is that of the next section: before expanding, ' +
            '<b>create zeros</b>.');
        }
        h += parrafo('<b>Key idea.</b> The tree grows like the factorial. Every zero you get in ' +
          'the line of expansion <b>prunes a whole branch</b>: if a column has only one non-zero entry, of ' +
          'the ' + n + ' first-level branches only one survives.');
        return h;
      }, 'Move the slider between 2 and 5. This applet does not need you to write any matrices.'));
  };

  /* ==================================================================
     4 · Tema 2.8 · el coste de calcular
     ================================================================== */

  /* Multiplicaciones de dos factores que hace falta hacer con cada
     método. Son cuentas de trabajo, no de determinantes.             */
  function costeDefinicion(n) { return factorial(n) * (n - 1); }
  function costeAdjuntos(n) {
    /* M(2) = 2 (los dos productos del orden 2);
       M(m) = m·(M(m−1) + 1): m menores y m productos elemento·menor. */
    var m, M = 2;
    for (m = 3; m <= n; m++) M = m * (M + 1);
    return n <= 2 ? 2 : M;
  }
  function costeCeros(n) {
    /* Cada ronda de orden m: m−1 operaciones Fi → Fi + k·Fj, cada una
       con m−1 multiplicaciones y una división -> (m−1)·m cuentas.
       Después queda un único determinante de orden m−1.              */
    var m, C = 2;
    for (m = 3; m <= n; m++) C = C + (m - 1) * m;
    return C;
  }

  var METODOS = [
    { clave: 'def', nombre: 'General definition', col: COL.rojo, f: costeDefinicion },
    { clave: 'adj', nombre: 'Cofactors without zeros', col: COL.naranja, f: costeAdjuntos },
    { clave: 'cer', nombre: 'Cofactors after creating zeros', col: COL.verde, f: costeCeros }
  ];

  function figCoste(desde, hasta, log) {
    var W = 1020, b = '';
    var xEje = 108, yTop = 96, altoPlot = 380;
    var yBase = yTop + altoPlot;
    var grupos = [], n;
    for (n = desde; n <= hasta; n++) grupos.push(n);

    var maximo = 1;
    grupos.forEach(function (g) {
      METODOS.forEach(function (mm) { maximo = Math.max(maximo, mm.f(g)); });
    });

    b += S.txt(W / 2, 34, 'Multiplications needed by method',
      { size: 22, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 62, log
      ? 'logarithmic scale: each band is worth ten times more than the previous one'
      : 'normal scale: the bar of the general definition swallows the drawing',
      { size: 17, weight: '700', fill: COL.gris });

    function altura(v) {
      if (v <= 0) return 0;
      /* En escala normal las barras pequeñas se quedaban en 0-2 px y
         desaparecían del dibujo (auditoría: coste D1). Se les da un
         mínimo de 5 px: siguen siendo un hilo frente a las grandes
         —que es justo lo que la figura quiere enseñar— pero se ven. */
      if (!log) return Math.max(8, Math.round(altoPlot * v / maximo));
      var L = Math.log(v) / Math.LN10, LM = Math.log(maximo) / Math.LN10;
      return Math.max(6, Math.round(altoPlot * (L + 0.3) / (LM + 0.3)));
    }

    /* rejilla horizontal */
    if (log) {
      var pot = 1;
      while (pot <= maximo) {
        var yy = yBase - altura(pot);
        b += S.line(xEje, yy, W - 40, yy, COL.guia, 1.4);
        b += S.txt(xEje - 14, yy + 6, String(pot), { size: 16, weight: '700', fill: COL.gris, anchor: 'end' });
        pot = pot * 10;
      }
    } else {
      var t;
      for (t = 0; t <= 4; t++) {
        var val = Math.round(maximo * t / 4);
        var y2 = yBase - Math.round(altoPlot * t / 4);
        b += S.line(xEje, y2, W - 40, y2, COL.guia, 1.4);
        b += S.txt(xEje - 14, y2 + 6, String(val), { size: 16, weight: '700', fill: COL.gris, anchor: 'end' });
      }
    }
    b += S.line(xEje, yTop - 10, xEje, yBase, COL.eje, 2.4);
    b += S.line(xEje, yBase, W - 40, yBase, COL.eje, 2.4);

    var anchoG = (W - 40 - xEje) / grupos.length;
    var wBarra = Math.min(58, Math.floor((anchoG - 34) / 3));

    grupos.forEach(function (g, gi) {
      var x0 = xEje + gi * anchoG + (anchoG - 3 * wBarra - 16) / 2;
      METODOS.forEach(function (mm, k2) {
        var v = mm.f(g), hb = altura(v);
        var xb = x0 + k2 * (wBarra + 8);
        b += S.rect(xb, yBase - hb, wBarra, hb, mm.col, 'none', { r: 4 });
        b += S.txt(xb + wBarra / 2, yBase - hb - 10, String(v),
          { size: 16, weight: '700', fill: mm.col });
      });
      b += S.txt(x0 + (3 * wBarra + 16) / 2, yBase + 30, 'n = ' + g,
        { size: 19, weight: '700', fill: COL.texto });
    });
    b += S.txt(xEje - 14, yTop - 26, 'operations', { size: 16, weight: '700', fill: COL.gris, anchor: 'end' });

    /* leyenda dentro del lienzo, en una banda propia */
    var yLeg = yBase + 62;
    var xLeg = xEje;
    METODOS.forEach(function (mm) {
      b += S.rect(xLeg, yLeg - 14, 22, 22, mm.col, 'none', { r: 4 });
      b += S.txt(xLeg + 30, yLeg + 4, mm.nombre, { size: 17, weight: '700', fill: COL.texto, anchor: 'start' });
      xLeg += 38 + mm.nombre.length * 9.6;
    });

    return cierra(b, W, 'Cost of calculating a determinant, by method',
      'Each bar counts the multiplications (and divisions) of two factors that need to be done. ' +
      'The exact figures are written on top of each bar.');
  }

  R.coste = function (node) {
    return S.shell(node, 'The cost of calculating',
      'The three ways of calculating a determinant give <b>the same number</b>, but they do not cost ' +
      'the same. Here we count the multiplications needed with each method for ' + K('n') +
      ' from 2 to 6: the <b>general definition</b> (' + K('n!') + ' terms of ' + K('n') + ' factors), ' +
      '<b>cofactor expansion</b> without zeros and <b>expansion after creating zeros</b>. ' +
      'There is no matrix to write: choose the range of orders and the scale. If you want to see the ' +
      'cheap method in action, write your matrix in the zero-creating applet, for example ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code>.',
      [
        { id: 'desde', label: 'From n =', type: 'number', min: 2, max: 5, value: 2, ancho: '8rem' },
        { id: 'hasta', label: 'Up to n =', type: 'number', min: 3, max: 6, value: 6, ancho: '8rem' },
        { id: 'log', label: 'Logarithmic scale', type: 'check', value: true, ancho: '12rem' },
        chips([
          { txt: 'Whole range · logarithmic scale', tip: 'from 2 to 6', set: { desde: 2, hasta: 6, log: true } },
          { txt: 'Whole range · normal scale', tip: 'this is how the factorial jump looks', set: { desde: 2, hasta: 6, log: false } },
          { txt: 'Only 4 and 5', tip: 'the orders in the syllabus', set: { desde: 4, hasta: 5, log: false } },
          { txt: 'From 3 to 6', tip: 'from Sarrus to the impractical', set: { desde: 3, hasta: 6, log: true } },
          { txt: 'The jump from 5 to 6', tip: 'the factorial shoots up', set: { desde: 5, hasta: 6, log: false } }
        ])
      ],
      safe(function (v) {
        var desde = leeEnt(v.desde, 'the initial order', 2, 5);
        var hasta = leeEnt(v.hasta, 'the final order', 3, 6);
        if (hasta <= desde) {
          throw Error('The final order (' + hasta + ') must be greater than the initial one (' + desde +
            '). Try “from 2” and “up to 6”.');
        }
        var log = !!v.log;

        var h = parrafo('<b>The general definition</b> says that a determinant of order ' + K('n') +
          ' is the sum of ' + K('n!') + ' terms, and each term is a product of ' + K('n') +
          ' elements: one from each row and one from each column. That makes ' + K('n!\\cdot(n-1)') +
          ' multiplications. <b>Cofactor expansion</b> reuses calculations, but it is still ' +
          'recursive. And if you <b>create zeros</b> before expanding, each order goes down ' +
          'with a single minor.');

        var filas = [], n;
        for (n = desde; n <= hasta; n++) {
          var cd = costeDefinicion(n), ca = costeAdjuntos(n), cc = costeCeros(n);
          filas.push({
            celdas: [
              K(String(n)),
              K(String(factorial(n))),
              K(String(cd)),
              K(String(ca)),
              K(String(cc)),
              K(String(Math.round(10 * cd / cc) / 10) + '\\times')
            ],
            clase: n >= 5 ? 'detd-paso-mal' : ''
          });
        }
        h += titulo('Cost table');
        h += S.tabla(['Order n', 'Terms of the definition (n!)',
          'Definition: multiplications', 'Cofactors without zeros', 'After creating zeros',
          'How much creating zeros saves'], filas);

        h += figCoste(desde, hasta, log);
        h += S.leyenda(METODOS.map(function (mm) { return [mm.col, mm.nombre]; }));

        var n6 = 6;
        h += titulo('Why in practice zeros are always created first');
        h += S.paso(1, 'With the <b>general definition</b>, a determinant of order 6 is ' +
          K('6! = 720') + ' terms of 6 factors: ' + K(String(costeDefinicion(n6))) +
          ' multiplications and 719 additions. By hand it is unfeasible, and it does not even fit on a sheet of paper.');
        h += S.paso(2, 'With <b>cofactor expansion without zeros</b> the work decreases, but it keeps ' +
          'growing like the factorial: ' + K(String(costeAdjuntos(n6))) + ' multiplications in ' +
          'order 6, because each level of the tree multiplies the number of nodes.');
        h += S.paso(3, 'If you first <b>create zeros</b> in a column with ' + K('F_i \\to F_i + kF_j') +
          ', expanding along that column leaves <b>a single term</b>: the order goes down one at a time ' +
          'without opening branches. The cost then grows like ' + K('n^3') + ', and not like ' + K('n!') + ': ' +
          'only ' + K(String(costeCeros(n6))) + ' calculations for order 6.', 'ap-paso-clave');
        h += S.paso(4, 'And there is an extra reward: ' + K('F_i \\to F_i + kF_j') + ' <b>does not change the value ' +
          'of the determinant</b>, so you do not have to carry any factor or sign. That is why ' +
          'it is the key operation of the method.', 'ap-paso-clave');

        h += S.kvs([
          'range = <b>n from ' + desde + ' to ' + hasta + '</b>',
          'scale = <b>' + (log ? 'logarithmic' : 'normal') + '</b>',
          'definition in n = ' + hasta + ': <b>' + costeDefinicion(hasta) + '</b>',
          'cofactors n = ' + hasta + ': <b>' + costeAdjuntos(hasta) + '</b>',
          'creating zeros in n = ' + hasta + ': <b>' + costeCeros(hasta) + '</b>'
        ]);
        h += aviso('Careful when reading the graph: on a <b>logarithmic scale</b> each band is worth ' +
          'ten times more than the previous one, so a bar that looks “only twice” as tall can ' +
          'be worth a hundred times more. Switch to the normal scale to see the real difference.');
        h += parrafo('<b>Conclusion for the exam.</b> Faced with a determinant of order 4 or 5, first ' +
          'check for zeros or whether some property makes it zero; if not, look for a pivot equal to ' +
          K('1') + ' or ' + K('-1') + ', create zeros in its column and expand along it. ' +
          'Expanding by brute force along a row without zeros multiplies the work by ' +
          K(String(Math.round(costeAdjuntos(hasta) / costeCeros(hasta)))) + ' for order ' + hasta + '.');
        return h;
      }, 'Choose two orders between 2 and 6, with “up to” greater than “from”.'));
  };

  /* ==================================================================
     5 · Tema 2.9 · método de hacer ceros
     ================================================================== */

  /* Figura de un paso: la matriz de antes (con la fila que va a cambiar
     resaltada y el pivote marcado), una flecha y la matriz de después.
     o = { titulo, sub, izq:{A,etq,filaHi,marca}, der:{...}|null, pie } */
  function figDosMat(o) {
    var mIzq = mideDet(o.izq.A, { size: 22, minCelda: 46 });
    var mDer = o.der ? mideDet(o.der.A, { size: 22, minCelda: 46 }) : null;
    var flecha = o.der ? 130 : 0;
    var anchoTot = mIzq.w + flecha + (mDer ? mDer.w : 0);

    /* Un solo rótulo por cosa: cuando el subtítulo de la figura y la
       etiqueta de la matriz dicen lo mismo (“orden 4” sobre “orden 4”,
       auditoría: hacerCeros D1) se pinta solo el subtítulo.        */
    var etqI = (o.izq.etq && o.izq.etq === o.sub) ? null : o.izq.etq;
    var etqD = (o.der && o.der.etq && o.der.etq === o.sub) ? null : (o.der ? o.der.etq : null);

    /* El ancho se ajusta al contenido —con el mínimo de 700 px del
       tema— en vez de quedarse fijo en 780 con una matriz estrecha
       dentro (auditoría: hacerCeros D2).                          */
    var necesario = Math.max(anchoTot + 96,
      anchoTxt(o.titulo || '', 21, true) + 48,
      anchoTxt(o.sub || '', 17, true) + 48,
      anchoTxt(o.nota || '', 18, true) + 48,
      anchoTxt(o.opEtq || '', 16, true) + 48);
    var W = Math.max(700, Math.min(980, necesario)), b = '';
    b += S.txt(W / 2, 32, o.titulo, { size: 21, weight: '700', fill: COL.azulOsc });
    if (o.sub) b += S.txt(W / 2, 58, o.sub, { size: 17, weight: '700', fill: COL.gris });

    var yFila = 96;
    var x = Math.round((W - anchoTot) / 2);

    var dI = dibujaDet(o.izq.A, x, yFila, {
      size: 22, minCelda: 46, filaHi: o.izq.filaHi, marca: o.izq.marca,
      colHi: o.izq.colHi
    });
    b += dI.b;
    if (etqI) {
      b += S.txt(x + dI.w / 2, yFila - 16, etqI, { size: 17, weight: '700', fill: COL.texto });
    }

    if (o.der) {
      var xf = x + mIzq.w;
      var yc = yFila + dI.h / 2;
      b += S.line(xf + 22, yc, xf + flecha - 22, yc, COL.morado, 3);
      b += S.poly([[xf + flecha - 22, yc], [xf + flecha - 40, yc - 10], [xf + flecha - 40, yc + 10]],
        COL.morado, COL.morado);
      if (o.opEtq) {
        b += S.txt(xf + flecha / 2, yc - 22, o.opEtq, { size: 16, weight: '700', fill: COL.morado });
      }
      var dD = dibujaDet(o.der.A, xf + flecha, yFila, {
        size: 22, minCelda: 46, filaHi: o.der.filaHi, marca: o.der.marca,
        colHi: o.der.colHi, colorHi: 'rgba(46,125,50,.16)'
      });
      b += dD.b;
      if (etqD) {
        b += S.txt(xf + flecha + dD.w / 2, yFila - 16, etqD,
          { size: 17, weight: '700', fill: COL.texto });
      }
    }
    if (o.nota) {
      var yN = S.altoDibujado(b) + 30;
      b += S.txt(W / 2, yN, o.nota, { size: 18, weight: '700', fill: o.notaCol || COL.verde });
    }
    return cierra(b, W, o.titulo, o.pie);
  }

  /* Recorre los pasos de DET.hacerCeros y anota, para cada uno, en qué
     ronda está, cuál es el pivote de esa ronda (base 0 y base 1) y qué
     fila cambia. No recalcula ninguna cuenta: solo etiqueta.          */
  function anotaPasos(res) {
    var ronda = 0, out = [];
    res.pasos.forEach(function (p, i) {
      var rd = res.rondas[Math.min(ronda, res.rondas.length - 1)] || null;
      out.push({
        i: i, p: p, ronda: ronda,
        pivote: rd ? rd.pivote : null,
        pivote1: rd ? rd.pivote1 : null,
        anterior: i > 0 ? res.pasos[i - 1] : null
      });
      if (p.tipo === 'desarrollo') ronda++;
    });
    return out;
  }

  /* Rótulo corto del tipo de paso, para los títulos de las figuras. */
  var NOMBRE_PASO = {
    inicio: 'the starting matrix',
    pivote: 'choice of the pivot',
    factor: 'we take a common factor out of the pivot row',
    ceros: 'one more zero in the pivot column',
    desarrollo: 'expansion along the pivot column',
    final: 'the remaining order-2 determinant',
    nulo: 'the matrix has become all zeros'
  };

  R.hacerCeros = function (node) {
    var visible = 1;
    function reinicia() { visible = 1; }

    return S.shell(node, 'Method of creating zeros',
      'The key property is this: <b>' + K('F_i \\to F_i + kF_j') + ' does not change the value of the ' +
      'determinant</b>. You choose a <b>pivot</b> (better if it is ' + K('1') + ' or ' + K('-1') +
      '), create zeros in the rest of its column and expand along that column: what remains is a ' +
      '<b>single term</b> and the order goes down by one. Write a matrix of order 3, 4 or 5 by rows: ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (or one row per line). Decimals ' +
      '(<code>0.5</code>) and fractions (<code>1/2</code>) are accepted. With <b>Next step</b> you advance one ' +
      'at a time, and with <b>Solve all</b> you see it finished.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        {
          id: 'figuras', label: 'Show the figure of each step', type: 'check', value: true, ancho: '14rem'
        },
        {
          id: 'siguiente', label: 'Next step', type: 'button',
          click: function () { visible = visible + 1; }
        },
        { id: 'todo', label: 'Solve all', type: 'button', click: function () { visible = 999; } },
        { id: 'reinicia', label: 'Start again', type: 'button', click: reinicia },
        chips([
          {
            txt: 'Classic order 4', tip: 'pivot 1 in the first row',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Simple order 3', tip: 'a single round',
            set: { A: '2 1 3\n1 0 2\n3 2 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Order 4 without any 1', tip: 'a common factor must be taken out',
            set: { A: '2 4 6 8\n4 2 8 6\n6 8 2 4\n8 6 4 3', figuras: true }, extra: reinicia
          },
          {
            txt: 'Order 5', tip: 'three rounds of zeros',
            set: { A: '1 2 0 1 3\n0 1 1 2 1\n2 0 1 1 0\n1 1 2 0 1\n3 1 0 1 2', figuras: true },
            extra: reinicia
          },
          {
            txt: 'Zero determinant', tip: 'F₄ = F₁ + F₂',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 2', figuras: true }, extra: reinicia
          },
          {
            txt: 'With fractions', tip: 'arithmetic is exact',
            set: { A: '1/2 3 0 1\n0 -2 1 1\n1 1 1 0\n2 0 1 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Triangular order 4', tip: 'just multiply the diagonal',
            set: { A: '2 5 1 3\n0 3 4 1\n0 0 -1 2\n0 0 0 4', figuras: true }, extra: reinicia
          },
          {
            txt: 'No figures (steps only)', tip: 'the written list, more compact',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', figuras: false }, extra: reinicia
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden345(v.A, 'the matrix');
        var res = cap().hacerCeros(A);
        var an = anotaPasos(res);
        var N = res.pasos.length;
        if (visible > N) visible = N;
        if (visible < 1) visible = 1;

        var h = caja('Starting point, order ' + A.f, cap().detTex(A));
        h += parrafo('The method has three moves and only three: <b>choose the pivot</b>, ' +
          '<b>create zeros</b> in the rest of its column with ' + K('F_i \\to F_i + kF_j') + ' and ' +
          '<b>expand</b> along that column, where only one non-zero element is left. ' +
          'Every time it is repeated, the order goes down by one.');

        var props = cap().detPropiedades(A);
        var anula = props.filter(function (o) { return o.anula; });
        if (anula.length) {
          h += aviso('Before doing a single calculation, look: ' + S.esc(anula[0].descripcion) +
            ' This determinant can be solved <b>without creating zeros</b>. Even so, the method ' +
            'below works and reaches the same number.');
        }

        var tri = props.filter(function (o) { return o.clave === 'triangular'; });
        if (tri.length && !anula.length) {
          h += aviso(S.esc(tri[0].descripcion) + ' No zeros are needed: the steps below only serve to check it.');
        }

        h += titulo('The steps, one by one (' + visible + ' of ' + N + ')');
        an.slice(0, visible).forEach(function (a2, idx) {
          var p = a2.p;
          var marca = [];
          var filaHi = null;
          if (p.tipo === 'ceros') {
            filaHi = p.fila;
            if (a2.pivote) marca.push([a2.pivote[0], a2.pivote[1]]);
          } else if (p.tipo === 'pivote' || p.tipo === 'factor') {
            if (a2.pivote) marca.push([a2.pivote[0], a2.pivote[1]]);
            if (p.tipo === 'factor' && a2.pivote) filaHi = a2.pivote[0];
          }
          var cuerpo = '<p>' + S.esc(p.descripcion) + '</p>';
          if (p.tipo === 'ceros') {
            cuerpo += op(opTex(p.fila + 1, p.filaPivote + 1, p.k));
          }
          cuerpo += '<div class="detd-caja">' + KD(cap().matTex(p.matriz, { marca: marca })) + '</div>';
          if (p.tipo === 'ceros') {
            cuerpo += '<p class=\"detd-bien\">This operation <b>does not change</b> the value of the ' +
              'determinant: no sign, no factor.</p>';
          }
          if (p.tipo === 'factor') {
            cuerpo += '<p class=\"detd-mal\">Careful: taking a common factor out of a row <b>does</b> change ' +
              'the determinant. The factor ' + K(FT(p.factor)) + ' stays outside, multiplying, and you must ' +
              'remember it at the end.</p>';
          }
          if (p.tipo === 'desarrollo') {
            cuerpo += '<p>Only one non-zero element remains in the pivot column, so ' +
              'the expansion along that column has <b>a single term</b>: the rest is multiplied ' +
              'by 0. That’s the whole trick of the method.</p>';
          }
          if (p.tipo === 'nulo') {
            cuerpo += '<p class="detd-mal">A matrix with a line of zeros has determinant 0.</p>';
          }
          h += S.paso(String(idx + 1), cuerpo,
            p.tipo === 'inicio' ? 'detd-paso0'
              : (p.tipo === 'factor' ? 'detd-paso-mal' : 'detd-paso-ok'));

          if (v.figuras) {
            var anterior = a2.anterior;
            if (p.tipo === 'ceros' && anterior && anterior.matriz &&
              anterior.matriz.f === p.matriz.f) {
              h += figDosMat({
                titulo: 'Step ' + (idx + 1) + ' \u00b7 ' + NOMBRE_PASO[p.tipo],
                sub: opTxt(p.fila + 1, p.filaPivote + 1, p.k) +
                  '   ·   pivot in row ' + (a2.pivote1 ? a2.pivote1[0] : '?') +
                  ', column ' + (a2.pivote1 ? a2.pivote1[1] : '?'),
                izq: {
                  A: anterior.matriz, etq: 'before', filaHi: p.fila,
                  marca: a2.pivote ? [a2.pivote] : [], colHi: a2.pivote ? a2.pivote[1] : null
                },
                der: {
                  A: p.matriz, etq: 'after', filaHi: p.fila,
                  marca: a2.pivote ? [a2.pivote] : [], colHi: a2.pivote ? a2.pivote[1] : null
                },
                opEtq: opTxt(p.fila + 1, p.filaPivote + 1, p.k),
                nota: 'the determinant does not change',
                pie: 'In yellow, the row that changes; in red, the pivot; in blue, the column ' +
                  'where we\'re making zeros.'
              });
            } else {
              h += figDosMat({
                titulo: 'Step ' + (idx + 1) + ' \u00b7 ' + (NOMBRE_PASO[p.tipo] || p.tipo),
                sub: p.tipo === 'factor'
                  ? 'the factor comes out ' + NT(p.factor) + ': the determinant DOES change'
                  : (a2.pivote1 && (p.tipo === 'pivote')
                    ? 'pivot in row ' + a2.pivote1[0] + ', column ' + a2.pivote1[1]
                    : 'order ' + p.matriz.f),
                izq: {
                  A: p.matriz, etq: 'order ' + p.matriz.f, filaHi: filaHi,
                  marca: marca, colHi: (p.tipo === 'pivote' && a2.pivote) ? a2.pivote[1] : null
                },
                der: null,
                nota: p.tipo === 'factor' ? 'factor ' + NT(p.factor) + ' taken out' : null,
                notaCol: p.tipo === 'factor' ? COL.rojo : COL.verde,
                pie: 'In red, the chosen pivot; in blue, the column in which the zeros are made.'
              });
            }
          }
        });

        if (visible < N) {
          h += pista((N - visible === 1 ? 'Still to go: ' : 'Still to go: ') +
            plural(N - visible, 'step', 'steps') + '. Press <b>Next step</b> or ' +
            '<b>Solve all</b>.');
        } else {
          h += titulo('Result');
          h += caja('Determinant of order', cap().detTex(A) + ' = ' + FT(res.total));
          h += S.resultado(K('|A| = ' + FT(res.total)), 'by the method of creating zeros');
          if (!igF(res.factor, F1())) {
            h += aviso('Factors have been taken out along the way; their product is ' +
              K(FT(res.factor)) + ', and the final order-2 determinant is ' +
              K(FT(res.restante)) + ': ' + K(FT(res.factor) + '\\cdot' +
              S.parNegTex(FT(res.restante)) + ' = ' + FT(res.total)) + '.');
          }
          h += bien('The same number you get by brute-force cofactor expansion, but with ' +
            'far fewer calculations: there have only been <b>' +
            res.pasos.filter(function (p) { return p.tipo === 'ceros'; }).length +
            '</b> zero-creating operations.');
        }

        h += S.kvs([
          'order = <b>' + A.f + '</b>',
          'total steps = <b>' + N + '</b>',
          'steps seen = <b>' + visible + '</b>',
          'operations Fi → Fi + k·Fj = <b>' +
            res.pasos.filter(function (p) { return p.tipo === 'ceros'; }).length + '</b>',
          /* No es un recuento (un recuento no puede valer −1): es el
             factor que se ha ido acumulando fuera del determinante
             (auditoría: hacerCeros D3).                            */
          'accumulated factor outside = <b>' + NT(res.factor) + '</b>',
          '|A| = <b>' + NT(res.total) + '</b>'
        ]);
        h += parrafo('<b>How to write it in an exam.</b> Copy the determinant, show each ' +
          'operation above an arrow with the notation ' + K('F_2 \\to F_2 - 3F_1') + ' (indices ' +
          'from 1), write the resulting matrix and, when the pivot column has only one ' +
          'element, expand along it and justify the sign of the cofactor with ' + K('(-1)^{i+j}') + '.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     6 · Tema 2.9 · elegir el pivote
     ================================================================== */

  /* Categoría de un elemento como pivote. */
  function categoriaPivote(f) {
    if (cero(f)) return { clave: 'cero', txt: '0: cannot be a pivot', col: COL.gris, orden: 3 };
    if (esEnt(f) && (f.n === 1n || f.n === -1n)) {
      return { clave: 'uno', txt: 'It is the best possible pivot: no division is needed', col: COL.verde, orden: 0 };
    }
    if (esEnt(f)) return { clave: 'entero', txt: 'It is an integer other than ±1: it will have to be taken out as a common factor, and fractions may appear', col: COL.naranja, orden: 1 };
    return { clave: 'frac', txt: 'It is a fraction: it will have to be taken out as a common factor of its row, and not forgotten at the end', col: COL.rojo, orden: 2 };
  }

  /* Figura del tablero de candidatos, con el elegido recuadrado. */
  function figCandidatos(A, sel, reco) {
    var W = 860, b = '';
    var size = 22, cw = anchoCelda(A, size, 62), ch = 52;
    var w = A.c * cw, x0 = Math.round((W - w) / 2), y0 = 118;

    b += S.txt(W / 2, 32, 'Each position, as a candidate for pivot',
      { size: 21, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 58, 'green: 1 or −1 · orange: integer · red: fraction   ' +
      '·   gray: value 0', { size: 17, weight: '700', fill: COL.gris });
    b += S.txt(W / 2, 84, 'thick purple box: your choice   ·   ' +
      'dashed blue box inside: the recommended one',
      { size: 16, weight: '700', fill: COL.morado });

    var i, j;
    for (j = 0; j < A.c; j++) {
      b += S.txt(x0 + (j + 0.5) * cw, y0 - 12, 'col. ' + (j + 1),
        { size: 16, weight: '700', fill: COL.gris });
    }
    for (i = 0; i < A.f; i++) {
      b += S.txt(x0 - 16, y0 + (i + 0.5) * ch + 7, 'row ' + (i + 1),
        { size: 16, weight: '700', fill: COL.gris, anchor: 'end' });
      for (j = 0; j < A.c; j++) {
        var cat = categoriaPivote(A.a[i][j]);
        var xc = x0 + j * cw, yc = y0 + i * ch;
        b += S.rect(xc + 3, yc + 3, cw - 6, ch - 6,
          cat.clave === 'uno' ? '#eef7ee' : (cat.clave === 'entero' ? '#fff6e5'
            : (cat.clave === 'frac' ? '#fdeceb' : '#f4f6f8')),
          cat.col, { r: 8, sw: 1.8 });
        b += S.txt(xc + cw / 2, yc + ch / 2 + 8, NT(A.a[i][j]),
          { size: size, weight: '700', fill: cat.col });
        if (sel && sel[0] === i && sel[1] === j) {
          b += S.rect(xc, yc, cw, ch, 'none', COL.morado, { r: 10, sw: 4 });
        }
        if (reco && reco[0] === i && reco[1] === j) {
          /* La recomendada va DISCONTINUA —como dice la leyenda— y por
             DENTRO de la casilla. Antes era un trazo continuo 4 px por
             fuera, así que en casillas contiguas se montaba con el
             recuadro morado del vecino (auditoría: pivote D1).
             S.rect no admite trazo discontinuo y det-applets.js no se
             toca, así que se dibuja con S.path, que sí lo admite.   */
          var xa = xc + 9, ya = yc + 9, wa = cw - 18, ha = ch - 18;
          b += S.path('M' + xa + ' ' + ya + ' h' + wa + ' v' + ha + ' h' + (-wa) + ' Z',
            COL.azulOsc, 2.6, 'none', '7 5');
        }
      }
    }
    var yPie = y0 + A.f * ch + 34;
    b += S.txt(W / 2, yPie, 'your pivot: row ' + (sel[0] + 1) + ', column ' + (sel[1] + 1) +
      '   ·   recommended: row ' + (reco[0] + 1) + ', column ' + (reco[1] + 1),
      { size: 18, weight: '700', fill: COL.texto });
    return cierra(b, W, 'Pivot candidates',
      'A pivot equal to 1 or −1 makes all the multipliers k integers; ' +
      'any other pivot forces you to divide.');
  }

  /* Resumen de una ejecución del método con un pivote dado. */
  function resumeCeros(res) {
    var ops = 0, factores = 0, fracK = false, fracMat = false;
    res.pasos.forEach(function (p) {
      if (p.tipo === 'ceros') {
        ops++;
        if (p.k && !esEnt(p.k)) fracK = true;
      }
      if (p.tipo === 'factor') factores++;
      if (p.tipo !== 'inicio' && p.matriz && hayFracciones(p.matriz)) fracMat = true;
    });
    return {
      ops: ops, factores: factores, fracK: fracK, fracMat: fracMat,
      pasos: res.pasos.length, total: res.total, factor: res.factor
    };
  }

  R.pivote = function (node) {
    return S.shell(node, 'Choose the pivot',
      'The method of creating zeros works with <b>any</b> non-zero pivot, but the amount of work ' +
      'changes a lot depending on which one you choose. Write a matrix of order 3, 4 or 5 by rows: ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (or one row per line), say in which <b>row</b> ' +
      'and in which <b>column</b> you want the pivot (numbered from 1) and compare your choice with the ' +
      'recommended one. Fractions are allowed: <code>1/2 3 0; 2 1 1; 0 1 2</code>.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        { id: 'i', label: 'Pivot row', type: 'number', min: 1, max: 5, value: 1, ancho: '9rem' },
        { id: 'j', label: 'Pivot column', type: 'number', min: 1, max: 5, value: 1, ancho: '10rem' },
        {
          id: 'ver', label: 'See also the steps', type: 'check', value: false, ancho: '13rem'
        },
        chips([
          {
            txt: 'Pivot 1 (row 1, column 2)', tip: 'the good choice',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 1, j: 2, ver: false }
          },
          {
            txt: 'Pivot 2 (row 1, column 1)', tip: 'fractions appear',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Pivot 3 (row 3, column 1)', tip: 'even worse',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 3, j: 1, ver: false }
          },
          {
            txt: 'Choose a 0 (warning)', tip: 'a zero cannot be a pivot',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 2, j: 2, ver: false }
          },
          {
            txt: 'Order 3 with a −1', tip: 'find the −1 and compare',
            set: { A: '3 -1 2\n4 2 5\n1 3 1', i: 1, j: 2, ver: true }
          },
          {
            txt: 'Without any ±1', tip: 'taking out a common factor',
            set: { A: '2 4 6 8\n4 2 8 6\n6 8 2 4\n8 6 4 3', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Order 5 with pivot 1', tip: 'three rounds',
            set: { A: '1 2 0 1 3\n0 1 1 2 1\n2 0 1 1 0\n1 1 2 0 1\n3 1 0 1 2', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Matrix with fractions', tip: 'compare it with a pivot equal to 1',
            set: { A: '1/2 3 0\n2 1 1\n0 1 2', i: 1, j: 1, ver: false }
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden345(v.A, 'the matrix');
        var n = A.f;
        var i = leeEnt(v.i, 'pivot row', 1, n) - 1;
        var j = leeEnt(v.j, 'the pivot column', 1, n) - 1;
        var elegido = A.a[i][j];
        var cat = categoriaPivote(elegido);

        var auto = cap().hacerCeros(A);
        var reco = auto.rondas[0].pivote;
        var rAuto = resumeCeros(auto);

        var h = caja('Starting point, order ' + n, cap().detTex(A));

        if (cero(elegido)) {
          h += mal('<b>That element is 0, so it cannot be a pivot.</b>');
          h += parrafo('The pivot is used to create zeros in the rest of its column with ' +
            K('F_i \\to F_i + kF_j') + ', and the multiplier is ' +
            K('k = -\\dfrac{a_{ij}}{\\text{pivot}}') + ': if the pivot were 0 we would have to divide ' +
            'by 0, which is impossible. Choose another position: in this matrix, the best one is <b>row ' +
            (reco[0] + 1) + ', column ' + (reco[1] + 1) + '</b>, where there is a ' +
            NT(A.a[reco[0]][reco[1]]) + '.');
          h += figCandidatos(A, [i, j], reco);
          h += S.kvs([
            'your choice = <b>row ' + (i + 1) + ', column ' + (j + 1) + '</b>',
            'value = <b>0</b>',
            'recommended = <b>row ' + (reco[0] + 1) + ', column ' + (reco[1] + 1) + '</b>',
            '|A| = <b>' + NT(auto.total) + '</b>'
          ]);
          return h;
        }

        var mio = cap().hacerCeros(A, { pivote: [i, j] });
        var rMio = resumeCeros(mio);

        h += titulo('Your pivot');
        h += parrafo('You have chosen the element in <b>row ' + (i + 1) + ', column ' + (j + 1) +
          '</b>, whose value is ' + K(FT(elegido)) + '. ' + cat.txt + '.');
        h += caja('The chosen pivot, boxed', cap().matTex(A, { marca: [[i, j]] }));
        h += figCandidatos(A, [i, j], reco);

        h += titulo('What happens with each choice');
        h += S.tabla(['', 'Your choice', 'The recommended one'], [
          ['Pivot position',
            'row ' + (i + 1) + ', column ' + (j + 1),
            'row ' + (reco[0] + 1) + ', column ' + (reco[1] + 1)],
          ['Value of the pivot', K(FT(elegido)), K(FT(A.a[reco[0]][reco[1]]))],
          ['Operations ' + K('F_i \\to F_i + kF_j'), K(String(rMio.ops)), K(String(rAuto.ops))],
          ['Factors to take out', K(String(rMio.factores)), K(String(rAuto.factores))],
          ['Fractional multipliers ' + K('k'),
            rMio.fracK ? S.badge('yes', 'no') : S.badge('no', 'si'),
            rAuto.fracK ? S.badge('yes', 'no') : S.badge('no', 'si')],
          ['Fractions in intermediate matrices',
            rMio.fracMat ? S.badge('yes', 'no') : S.badge('no', 'si'),
            rAuto.fracMat ? S.badge('yes', 'no') : S.badge('no', 'si')],
          ['Result', K(FT(rMio.total)), K(FT(rAuto.total))]
        ]);

        var datosFrac = hayFracciones(A);
        var unidad = esEnt(elegido) && (elegido.n === 1n || elegido.n === -1n);
        var conFrac = rMio.fracK || (rMio.fracMat && !datosFrac);
        if (!unidad) {
          h += aviso(conFrac
            ? '<b>Careful: your choice forces you to work with fractions.</b> With a pivot that is not ' +
            K('\\pm 1') + ' you have to divide by it (here it is taken out as a common factor of its ' +
            'row), so the intermediate matrices fill up with denominators. The calculations are still ' +
            'exact and the result is the same, but the chance of making a mistake multiplies.'
            : '<b>Careful: a common factor has to be taken out.</b> When the pivot is not ' + K('\\pm 1') +
            ', it is taken out as a common factor of its row and that number stays outside as a ' +
            'multiplier: do not forget it at the end.');
        } else if (conFrac || rMio.factores > 0) {
          h += aviso('<b>A good pivot, but not enough:</b> it is ' + K('\\pm 1') + ', but in a later round there is no ' +
            K('\\pm 1') + ' left and a common factor has to be taken out of a row' +
            (conFrac ? ', so fractions appear' : '') + '. ' + (rAuto.factores > 0
              ? 'The same happens with the recommended pivot.' : 'The recommended pivot avoids it.'));
        } else {
          h += bien('Good choice: the pivot is ' + K(FT(elegido)) + ', all the ' +
            'multipliers ' + K('k') + ' are integers' + (datosFrac ? '.' : ' and no fraction appears.'));
        }
        if (igF(rMio.total, rAuto.total)) {
          h += parrafo('Look at the last row of the table: <b>the two choices give the same ' +
            'determinant</b>, ' + K(FT(rAuto.total)) + '. Choosing a good pivot does not change the ' +
            'result, only the work and the risk of error.');
        }

        if (v.ver) {
          h += titulo('The steps with your pivot');
          mio.pasos.forEach(function (p, idx) {
            var cuerpo = '<p>' + S.esc(p.descripcion) + '</p>';
            if (p.tipo === 'ceros') cuerpo += op(opTex(p.fila + 1, p.filaPivote + 1, p.k));
            cuerpo += '<div class="detd-caja">' + KD(cap().matTex(p.matriz)) + '</div>';
            h += S.paso(String(idx + 1), cuerpo,
              p.tipo === 'factor' ? 'detd-paso-mal' : (p.tipo === 'inicio' ? 'detd-paso0' : 'detd-paso-ok'));
          });
        } else {
          h += pista('tick <b>See also the steps</b> to follow the complete method with your ' +
            'pivot, operation by operation.');
        }

        h += S.kvs([
          'pivot = <b>' + NT(elegido) + '</b> (row ' + (i + 1) + ', column ' + (j + 1) + ')',
          'operations = <b>' + rMio.ops + '</b>',
          'fractions = <b>' + (rMio.fracK || rMio.fracMat ? 'yes' : 'no') + '</b>',
          'operations with the recommended pivot = <b>' + rAuto.ops + '</b>',
          '|A| = <b>' + NT(rMio.total) + '</b>'
        ]);
        h += parrafo('<b>Practical rule.</b> Look for a ' + K('1') + ' or a ' + K('-1') +
          ' in the matrix; if there is none, you can often create one with an operation ' +
          K('F_i \\to F_i + kF_j') + ' (for example, subtracting two similar rows), and that operation ' +
          '<b>does not change the determinant</b>. Only as a last resort take a common factor out of a ' +
          'line, which does change it.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     7 · Tema 2.9 · laboratorio libre de transformaciones
     ================================================================== */

  var TIPOS_LAB = [
    { value: 'sumar', label: 'Fi → Fi + k · Fj (does not change the determinant)' },
    { value: 'cambiar', label: 'Fi ↔ Fj (changes sign)' },
    { value: 'multiplicar', label: 'Fi → k·Fi (multiply by k)' }
  ];

  /* Simula una lista de transformaciones sobre A llevando la cuenta del
     signo acumulado (intercambios) y del factor acumulado (productos).
     No lanza: los movimientos ilegales se devuelven marcados.
     Devuelve { matriz, signo, factor, coef, detOriginal, detActual,
                pasos:[{ok, descripcion, tex, error, matriz, tipo}], ok } */
  function simulaLab(A, ops) {
    var actual = A.copia ? A.copia() : A;
    var signo = 1, factor = F1(), pasos = [];
    (ops || []).forEach(function (o, idx) {
      var i1 = Number(o.i) + 1, j1 = Number(o.j) + 1;
      var res = cap().opElemental(actual, { tipo: o.tipo, i: Number(o.i), j: Number(o.j), k: o.k });
      if (!res.valida) {
        pasos.push({
          ok: false, indice: idx, tipo: o.tipo, error: res.error,
          descripcion: null, matriz: actual
        });
        return;
      }
      actual = res.M;
      var desc, tex, efecto;
      if (o.tipo === 'cambiar') {
        signo = -signo;
        desc = 'We swap row ' + i1 + ' and row ' + j1 +
          '. Swapping two lines CHANGES THE SIGN of the determinant: it is multiplied by −1.';
        tex = 'F_{' + i1 + '} \\leftrightarrow F_{' + j1 + '}';
        efecto = 'signo';
      } else if (o.tipo === 'multiplicar') {
        var k = FR(o.k);
        factor = factor.por(k);
        desc = 'Multiply row ' + i1 + ' by ' + NT(k) +
          '. Multiplying a line by a number, the determinant is MULTIPLIED by that ' +
          'number: multiplied by ' + NT(k) + '.';
        tex = 'F_{' + i1 + '} \\to ' + S.parNegTex(FT(k)) + 'F_{' + i1 + '}';
        efecto = 'factor';
      } else {
        var k2 = FR(o.k);
        desc = 'To row ' + i1 + ' we add ' + PT(k2) + ' times row ' + j1 +
          ' (' + opTxt(i1, j1, k2) + '). This is the ONLY one of the three that does NOT change the ' +
          'value of the determinant.';
        tex = opTex(i1, j1, k2);
        efecto = 'nada';
      }
      pasos.push({
        ok: true, indice: idx, tipo: o.tipo, error: null, efecto: efecto,
        descripcion: desc, tex: tex, matriz: actual,
        signo: signo, factor: new Frac(factor.n, factor.d)
      });
    });
    var coef = factor.por(new Frac(signo));
    var detOriginal = cap().det(A), detActual = cap().det(actual);
    return {
      matriz: actual, signo: signo, factor: factor, coef: coef,
      detOriginal: detOriginal, detActual: detActual, pasos: pasos,
      ok: detActual.cmp(coef.por(detOriginal)) === 0
    };
  }

  /* Figura del cuadro de mandos: original, actual y la relación. */
  function figRelacion(A, B, sim) {
    var mIzq = mideDet(A, { size: 22, minCelda: 46 });
    var mDer = mideDet(B, { size: 22, minCelda: 46 });
    var centro = 430;
    var W = Math.max(1000, mIzq.w + mDer.w + centro + 80);
    var b = '';

    b += S.txt(W / 2, 34, 'How the determinant has changed',
      { size: 22, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 60, 'swaps → sign · products → factor ·   ' +
      'F\u1d62 \u2192 F\u1d62 + k\u00b7F\u2c7c \u2192 no change', { size: 17, weight: '700', fill: COL.gris });

    var y0 = 104;
    var x0 = Math.round((W - (mIzq.w + centro + mDer.w)) / 2);
    var dI = dibujaDet(A, x0, y0, { size: 22, minCelda: 46 });
    b += dI.b;
    b += S.txt(x0 + dI.w / 2, y0 - 14, 'original matrix', { size: 17, weight: '700', fill: COL.texto });
    b += S.txt(x0 + dI.w / 2, y0 + dI.h + 26, 'determinant = ' + NT(sim.detOriginal),
      { size: 18, weight: '700', fill: COL.azulOsc });

    var xd = x0 + mIzq.w + centro;
    var dD = dibujaDet(B, xd, y0, { size: 22, minCelda: 46, fondo: '#f7fbf7', borde: COL.verde });
    b += dD.b;
    b += S.txt(xd + dD.w / 2, y0 - 14, 'current matrix', { size: 17, weight: '700', fill: COL.texto });
    b += S.txt(xd + dD.w / 2, y0 + dD.h + 26, 'determinant = ' + NT(sim.detActual),
      { size: 18, weight: '700', fill: COL.verde });

    var xc = x0 + mIzq.w + centro / 2;
    var yc = y0 + Math.max(dI.h, dD.h) / 2;
    b += S.line(x0 + mIzq.w + 16, yc, xd - 34, yc, COL.morado, 3);
    b += S.poly([[xd - 16, yc], [xd - 34, yc - 10], [xd - 34, yc + 10]], COL.morado, COL.morado);
    b += S.txt(xc, yc - 58, 'accumulated sign = ' + (sim.signo > 0 ? '+1' : '\u22121'),
      { size: 18, weight: '700', fill: sim.signo > 0 ? COL.verde : COL.rojo });
    b += S.txt(xc, yc - 30, 'accumulated factor = ' + NT(sim.factor),
      { size: 18, weight: '700', fill: igF(sim.factor, F1()) ? COL.verde : COL.naranja });
    b += S.txt(xc, yc + 34, 'coefficient = ' + PT(sim.coef),
      { size: 18, weight: '700', fill: COL.morado });

    var yRel = S.altoDibujado(b) + 40;
    b += S.txt(W / 2, yRel, 'current determinant = coefficient \u00b7 original determinant',
      { size: 18, weight: '700', fill: COL.morado });
    b += S.txt(W / 2, yRel + 30, NT(sim.detActual) + ' = ' + PT(sim.coef) + ' \u00b7 ' +
      PT(sim.detOriginal), { size: 19, weight: '700', fill: COL.texto });

    return cierra(b, W, 'Relationship between the current determinant and the original',
      'The coefficient on the right is the product of the sign of the exchanges by the factor of ' +
      'the products. Only Fᵢ→Fᵢ + k·Fⱼ leaves it at 1.');
  }

  R.laboratorioCeros = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return S.shell(node, 'Free transformations lab',
      'Here you are in charge: apply any transformations you want and the applet keeps ' +
      '<b>exact</b> track of how the determinant changes. Remember the key warning of the section: ' +
      K('F_i \\leftrightarrow F_j') + ' <b>changes its sign</b>, ' + K('F_i \\to kF_i') +
      ' <b>multiplies it by k</b> and only ' + K('F_i \\to F_i + kF_j') + ' leaves it <b>unchanged</b>. ' +
      'Write the matrix by rows: <code>2 1 3; 1 0 2; 3 2 1</code> (or one row per line); you can use ' +
      'fractions: <code>1/2 3; 0 -2</code>. Rows are numbered <b>from 1</b>. With ' +
      '<b>Undo</b> you remove the last move and with <b>Start again</b> you return to the starting matrix.',
      [
        {
          id: 'A', label: 'Starting matrix (one row per line)', type: 'textarea', rows: 5,
          value: '2 1 3\n1 0 2\n3 2 1', ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Transformation', type: 'select', value: 'sumar', ancho: '23rem',
          options: TIPOS_LAB
        },
        { id: 'i', label: 'Row Fi', type: 'number', min: 1, max: 5, value: 2, ancho: '8rem' },
        { id: 'j', label: 'Row Fj', type: 'number', min: 1, max: 5, value: 1, ancho: '8rem' },
        { id: 'k', label: 'Number k', type: 'text', value: '-2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Apply transformation', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Undo', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Start again', type: 'button', click: limpia },
        chips([
          {
            txt: 'Start from scratch (order 3)', tip: 'clean matrix',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: limpia
          },
          {
            txt: 'A swap F₁ ↔ F₃', tip: 'look at the sign',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'cambiar', i: 1, j: 3, k: '1' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'cambiar', i: 0, j: 2, k: '1' }); }
          },
          {
            txt: 'Multiply F₂ by 3', tip: 'look at the factor',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 2, j: 1, k: '3' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'multiplicar', i: 1, j: 0, k: '3' }); }
          },
          {
            txt: 'The harmless operation F₂ → F₂ − 2 · F₁', tip: 'the determinant does not move',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'sumar', i: 2, j: 1, k: '-2' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'sumar', i: 1, j: 0, k: '-2' }); }
          },
          {
            txt: 'Two swaps in a row', tip: 'the sign returns to +1',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'cambiar', i: 1, j: 2, k: '1' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'cambiar', i: 0, j: 1, k: '1' });
              hist.push({ tipo: 'cambiar', i: 1, j: 2, k: '1' });
            }
          },
          {
            txt: 'Triangularize one of order 4', tip: 'only the harmless operation: at the end, product of the diagonal',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 5', tipo: 'sumar', i: 2, j: 1, k: '-2' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'sumar', i: 1, j: 0, k: '-2' });
              hist.push({ tipo: 'sumar', i: 3, j: 0, k: '-3' });
              hist.push({ tipo: 'sumar', i: 2, j: 1, k: '1/3' });
              hist.push({ tipo: 'sumar', i: 3, j: 1, k: '-1' });
            }
          },
          {
            txt: 'A mix of the three', tip: 'sign and factor at the same time',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 1, j: 2, k: '2' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'cambiar', i: 0, j: 1, k: '1' });
              hist.push({ tipo: 'multiplicar', i: 0, j: 1, k: '2' });
              hist.push({ tipo: 'sumar', i: 2, j: 0, k: '-1' });
            }
          },
          {
            txt: 'Invalid move (k = 0)', tip: 'the applet warns you',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 1, j: 2, k: '0' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'multiplicar', i: 0, j: 1, k: '0' }); }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'the matrix', 5);
        if (A.f < 2) {
          throw Error('Write a matrix of order 2, 3, 4, or 5. With a single number there are no rows ' +
            'to transform. Try 2 1 3; 1 0 2; 3 2 1.');
        }
        var n = A.f;
        /* Los movimientos que se salen de la matriz actual se descartan
           en silencio si vienen de una matriz anterior más grande. */
        var usables = hist.filter(function (o) {
          return o.i < n && o.j < n && o.i >= 0 && o.j >= 0;
        });
        var descartados = hist.length - usables.length;
        var sim = simulaLab(A, usables);

        var h = caja('Starting matrix, of order ' + n, cap().matTex(A));
        h += parrafo('Starting determinant: ' + K('|A| = ' + FT(sim.detOriginal)) +
          '. From here, each transformation you apply is recorded with its effect ' +
          'on the determinant.');

        /* avisos: solo el del último movimiento, nunca acumulados */
        var lista = [];
        var ultimo = sim.pasos[sim.pasos.length - 1];
        if (ultimo && !ultimo.ok) lista.push(ultimo.error);
        if (descartados > 0) {
          lista.push('I have discarded ' + descartados + ' move(s) from the history because ' +
            'they named rows that do not exist in a matrix of ' + n + '. Press <b>Start again</b> if ' +
            'you want a clean slate.');
        }
        h += avisos(lista);

        h += titulo('Your transformations (' + sim.pasos.filter(function (p) { return p.ok; }).length + ')');
        var nOk = 0;
        sim.pasos.forEach(function (p) {
          if (!p.ok) return;
          nOk++;
          var etiquetaEfecto = p.efecto === 'signo'
            ? '<p class=\"detd-mal\">Effect: the determinant <b>changes sign</b>.</p>'
            : (p.efecto === 'factor'
              ? '<p class=\"detd-mal\">Effect: the determinant <b>is multiplied</b>.</p>'
              : '<p class="detd-bien">Effect: <b>none</b>. The determinant does not move.</p>');
          h += S.paso(String(nOk),
            '<p>' + S.esc(p.descripcion) + '</p>' + op(p.tex) +
            '<div class="detd-caja">' + KD(cap().matTex(p.matriz)) + '</div>' +
            etiquetaEfecto +
            '<p class="detd-ref">Accumulated up to here: sign ' +
            (p.signo > 0 ? '+1' : '\u22121') + ', factor ' + S.esc(NT(p.factor)) + '.</p>',
            p.efecto === 'nada' ? 'detd-paso-ok' : 'detd-paso-mal');
        });
        if (!nOk) {
          h += parrafo('You have not applied any valid transformation yet. A typical ' +
            'first move is ' + K('F_2 \\to F_2 - 2F_1') + ': choose <b>Fi → Fi + k·Fj</b>, write ' +
            'Fi = 2, Fj = 1 and k = −2, and press <b>Apply transformation</b>.');
        }

        h += titulo('The running tally');
        h += caja('Current matrix', cap().matTex(sim.matriz));
        var triAct = true, fi, co;
        for (fi = 1; fi < n; fi++) for (co = 0; co < fi; co++) if (!cero(sim.matriz.a[fi][co])) triAct = false;
        if (triAct && nOk > 0) {
          h += bien('The current matrix is <b>triangular</b>: its determinant is the product of the diagonal, ' +
            K(sim.matriz.a.map(function (r, x) { return S.parNegTex(FT(r[x])); }).join(' \\cdot ') +
              ' = ' + FT(sim.detActual)) + '.');
        }
        h += S.tabla(['Concept', 'Value', 'Where it comes from'], [
          ['Original determinant', K(FT(sim.detOriginal)), 'of the matrix you wrote'],
          ['Row swaps',
            K(String(sim.pasos.filter(function (p) { return p.ok && p.tipo === 'cambiar'; }).length)),
            'each one multiplies by ' + K('-1')],
          ['Cumulative sign', K(sim.signo > 0 ? '+1' : '-1'), K('(-1)^{\\text{swaps}}')],
          ['Cumulative factor', K(FT(sim.factor)), 'product of the k\'s ' + K('F_i \\to kF_i')],
          ['Total coefficient', K(FT(sim.coef)), 'sign times factor'],
          ['Current determinant', K(FT(sim.detActual)), K('\\text{coefficient}\\cdot|A|')]
        ]);
        h += caja('The relationship, in one line',
          '|A_{\\text{current}}| = ' + S.parNegTex(FT(sim.coef)) + '\\cdot |A| = ' +
          S.parNegTex(FT(sim.coef)) + '\\cdot' + S.parNegTex(FT(sim.detOriginal)) + ' = ' +
          FT(sim.detActual));
        h += caja('And vice versa, to recover the original',
          '|A| = \\dfrac{|A_{\\text{current}}|}{' + FT(sim.coef) + '} = ' + FT(sim.detOriginal));

        h += figRelacion(A, sim.matriz, sim);

        if (sim.ok) {
          h += bien('It all checks out: the current determinant is exactly the original one ' +
            'multiplied by the cumulative coefficient.');
        } else {
          h += mal('Something does not add up in the tracking. Press <b>Start again</b> and tell your teacher.');
        }

        if (igF(sim.coef, F1())) {
          h += bien('<b>Coefficient 1:</b> everything you have done leaves the determinant unchanged. That ' +
            'only happens if you have limited yourself to ' + K('F_i \\to F_i + kF_j') + ' (or if the signs and ' +
            'factors have exactly canceled out).');
        } else {
          h += aviso('<b>Coefficient ' + K(FT(sim.coef)) + ':</b> the determinant of the current ' +
            'matrix <b>is no longer</b> that of the original one. If you are calculating a determinant by creating ' +
            'zeros, you must undo that coefficient at the end; that is why the method only uses ' +
            K('F_i \\to F_i + kF_j') + ', which leaves it at 1.');
        }

        h += S.kvs([
          'order = <b>' + n + '</b>',
          'valid transformations = <b>' + nOk + '</b>',
          'accumulated sign = <b>' + (sim.signo > 0 ? '+1' : '\u22121') + '</b>',
          'accumulated factor = <b>' + NT(sim.factor) + '</b>',
          '|original| = <b>' + NT(sim.detOriginal) + '</b>',
          '|current| = <b>' + NT(sim.detActual) + '</b>'
        ]);
        h += parrafo('<b>The warning to memorize.</b> Of the three elementary operations, ' +
          'only ' + K('F_i \\to F_i + kF_j') + ' preserves the determinant. ' +
          K('F_i \\leftrightarrow F_j') + ' changes its sign and ' + K('F_i \\to kF_i') +
          ' multiplies it by ' + K('k') + ' (hence ' + K('|kA| = k^n|A|') + ', because it means ' +
          'multiplying the ' + K('n') + ' lines). In Gauss\'s method all three are used freely, because the ' +
          'rank does not change; with determinants, each one leaves its mark.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     8 · gancho de pruebas (lo usa tests/test-mod-det-d.js; no se ve
     en la web)
     ================================================================== */
  S.dTestD = {
    nodosRecursion: nodosRecursion,
    factorial: factorial,
    costeDefinicion: costeDefinicion,
    costeAdjuntos: costeAdjuntos,
    costeCeros: costeCeros,
    simulaLab: simulaLab,
    resumeCeros: resumeCeros,
    categoriaPivote: categoriaPivote,
    opTxt: opTxt,
    opTex: opTex,
    sub: sub,
    claves: ['orden4', 'recursivo', 'coste', 'hacerCeros', 'pivote', 'laboratorioCeros']
  };

  window.DET.extraD = true;
  if (S.monta) S.monta();
})();
