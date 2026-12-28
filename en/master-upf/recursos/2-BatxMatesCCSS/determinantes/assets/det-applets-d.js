/* =====================================================================
   det-applets-d.js · Módulo D del Tema 2 «Determinantes»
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
   3. Índices siempre en BASE 1: «F₂ → F₂ − 3·F₁», «fila 1, columna 3».
   4. Coma decimal y sumandos negativos entre paréntesis: «+ (−3)».
   5. Ancho de todas las figuras ≥ 700 px; celdas ≥ 20 px de cuerpo;
      rótulos ≥ 16 px en negrita. El alto se deriva del contenido con
      DET.altoDibujado, así que no queda margen inferior vacío.
   6. Ninguna entrada mala rompe la página: todo el cómputo va envuelto
      en safe(), que convierte cualquier Error en un aviso explicativo
      con un ejemplo copiable. Los avisos no se acumulan.
   7. El título lo pone DET.shell como «Applet · <nombre>»: sin numerar.

   Clases CSS propias: prefijo `detd-`, ya presentes en det-applets.css.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-d.js needs det-applets.js loaded before.');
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
      throw Error('Topic Algebra layers not loaded ' +
        '(det-applets-alg.js and det-applets-det.js). Reload the page; if the notice follows, ' +
        'tell the teacher.');
    }
    return S;
  }

  function FR(v) { return cap().fracDe(v); }
  function FT(f) { return cap().fracTex(f, true); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }
  function esEnt(f) { return f.d === 1n; }

  /* Número en TEXTO PLANO para los rótulos de los SVG: «−3», «1/2»,
     «−0,5». Signo menos tipográfico U+2212, coma decimal. */
  function NT(f) { return cap().numTxtDet(f); }
  /* Número entre paréntesis si es negativo, para escribir «+ (−3)». */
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

  /* Plural RESUELTO: nunca se imprime «cero(s)» ni «vez/veces», que es
     una plantilla sin resolver, no castellano (auditoría: orden4 D1 y
     D2, hacerCeros).  plural(1,'cero','ceros') -> «1 cero».        */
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
  /* Operación en texto plano y BASE 1: «F₃ → F₃ + (−2)·F₁» */
  function opTxt(i1, j1, k) {
    return FTX(i1) + ' \u2192 ' + FTX(i1) + ' + ' + PT(k) + '\u00b7' + FTX(j1);
  }
  /* La misma operación en LaTeX (fuera del SVG). */
  function opTex(i1, j1, k) {
    return 'F_{' + i1 + '} \\to F_{' + i1 + '} + \\left(' + FT(k) + '\\right)F_{' + j1 + '}';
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

  var EJEMPLO = 'Write the matrix in rows: <code>2 1 3; 1 0 2; 3 2 1</code> ' +
    '(or one row per line). Valen integers (<code>  2</code>), decimals with comma ' +
    '(<code>0.5</code>) and fractions (<code>1/2</code>).';

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. */
  function safe(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detd-err">There’s nothing to show yet: check the data that ' +
            'you have written. ' + (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not calculate with this data.';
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
    etiqueta = etiqueta || 'the Matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' in rows, separating the elements with spaces and ' +
        'rows with ";" or with a line break. For example: 2 1 3; 1 0 2; 3 2 1. They are also ' +
        'decimals with comma (0.5) and fractions (1/2).');
    }
    var A = cap().parseMat(s);
    if (maxN && (A.f > maxN || A.c > maxN)) {
      throw Error('This applet works with matrices ' + maxN + ' maximum and has ' +
        'one of the ' + A.f + '×' + A.c + '. Remove any row or column: so the matrix ' +
        'looks large y readable on the screen.');
    }
    return A;
  }

  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 5);
    if (A.f !== A.c) {
      throw Error('Only the quadratic matrices have determinants, and ' + etiqueta + '   s ' +
        A.f + '×' + A.c + '. The determinant is defined for matrices with as many rows as ' +
        'columns: type one more row or one less column. For example: 2 1 3; 1 0 2; 3 2 1.');
    }
    return A;
  }

  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, Math.max(5, n));
    if (A.f !== n) {
      throw Error('This applet needs ' + etiqueta + ' of order ' + n + ' and you have written one of ' +
        'orden ' + A.f + '. Write ' + n + ' rows with ' + n + ' elements each, for example ' +
        (n === 4 ? '2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1' : '2 1 3; 1 0 2; 3 2 1') + '.');
    }
    return A;
  }

  /* Orden 3, 4 o 5: los tres que tienen sentido para hacer ceros. */
  function leeOrden345(txtIn, etiqueta) {
    var A = leeCuadrada(txtIn, etiqueta, 5);
    if (A.f < 3) {
      throw Error('Write an matrix of order 3, 4 or 5. A Determinant of Order ' + A.f +
        ' solves head first and zeros are not needed: for order 2 it is enough to ' +
        'a₁₁·a₂₂ − a₁₂·a₂₁. Try 2 1 3; 1 0 2; 3 2 1.');
    }
    return A;
  }

  /* Entero de un campo numérico, con aviso propio. */
  function leeEnt(v, etiqueta, min, max) {
    var n = parseInt(String(v), 10);
    if (!isFinite(n)) {
      throw Error('Review ' + etiqueta + ': has to be a whole number between ' +
        min + ' and ' + max + 'and what is written is not a number.');
    }
    if (n < min || n > max) {
      throw Error('Review ' + etiqueta + ': the number has to be between ' + min + ' and ' + max +
        'and you have written ' + n + '. Remember that rows and columns are numbered from 1.');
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

    b += S.txt(W / 2, 34, 'Waterfall of the determinant of order 4', {
      size: 22, weight: '700', fill: COL.azulOsc
    });
    b += S.txt(W / 2, 62,
      'Level ' + nivel + ' of 4 · development by the ' + (esFila ? 'row ' : 'column ') + i1,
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
      (esFila ? 'row ' : 'column ') + i1 + ': ' + plural(D.ceros, 'cero', 'ceros'), {
        size: 17, weight: '700', fill: COL.naranja, anchor: 'start'
      });

    var yBase = y0 + d0.h;
    if (nivel < 2) {
      b += S.txt(W / 2, yBase + 58, 'Press “Next step” to split it into four order 3 determinants',
        { size: 18, weight: '700', fill: COL.morado });
      return cierra(b, W, 'Waterfall of the determinant of order 4',
        'Each level of the waterfall is one more development call by attachments.');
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
        sg + ' ' + NT(t.elem) + ' · (Order 3)', {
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
            'producto = ' + NT(t.producto), { size: 17, weight: '700', fill: COL.morado });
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
    return cierra(b, W, 'Waterfall of the determinant of order 4',
      'Each level of the waterfall is one more development call by the attachments: ' +
      'order 4 becomes four determinants of order 3 and each of them is ' +
      'solve with Sarrus\'s rule.');
  }

  R.orden4 = function (node) {
    var nivel = 1;
    function reinicia() { nivel = 1; }

    return S.shell(node, 'Order Determinant 4 step by step',
      'Sarrus\'s rule <b> only applies to order 3</b>. A determinant of order 4 is calculated ' +
      'by the attachments of a line: it becomes <b>four determinants of ' +
      'order 3</b>, and each of those is already solved by Sarrus. Write a matrix <b>of order 4</b> ' +
      'by rows: <code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (or one row per line). Valen ' +
      'fractions: <code>1/2 3 0 1; 0 -2 1 1 1; 1 1 0; 2 0 1 1</code>. <b>Next step</b> ' +
      'the waterfall is discovered level by level; with <b>View All</b> it appears complete.',
      [
        {
          id: 'A', label: 'Order 4 matrix (one row per line)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        {
          id: 'linea', label: 'Line of development', type: 'select', value: 'mejor', ancho: '14rem',
          options: [
            { value: 'mejor', label: 'the best (plus zeros)' },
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
        { id: 'todo', label: 'View All', type: 'button', click: function () { nivel = 4; } },
        { id: 'reinicia', label: 'Reset', type: 'button', click: reinicia },
        chips([
          {
            txt: 'Classic without zeros', tip: 'the four children have to be calculated',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'With a row of three zeros', tip: 'the best line leaves only one minor',
            set: { A: '1 2 3 4\n0 0 5 0\n2 1 0 3\n1 1 2 2', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Triangular top', tip: 'the determinant is the product of the diagonal',
            set: { A: '2 5 1 3\n0 3 4 1\n0 0 -1 2\n0 0 0 4', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Null determinant (F₄ = F₁ + F₂)', tip: 'one row is a combination of the others',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 2', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'With fractions', tip: 'the arithmetic is still accurate',
            set: { A: '1/2 3 0 1\n0 -2 1 1\n1 1 1 0\n2 0 1 1', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Worst choice: row 1', tip: 'compare the work with that of the best line',
            set: { A: '1 2 3 4\n0 0 5 0\n2 1 0 3\n1 1 2 2', linea: 'f1' }, extra: reinicia
          },
          {
            txt: 'by Column 1', tip: 'whether you develop by rows or columns',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', linea: 'c1' }, extra: reinicia
          },
          {
            txt: 'Order 4 identity', tip: 'worth 1, and the waterfall teaches it',
            set: { A: '1 0 0 0\n0 1 0 0\n0 0 1 0\n0 0 0 1', linea: 'mejor' }, extra: reinicia
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden(v.A, 'the Matrix', 4);
        var tipo, idx;
        if (v.linea === 'mejor') {
          var ml = cap().mejorLinea(A);
          tipo = ml.tipo; idx = ml.indice;
        } else {
          tipo = v.linea.charAt(0) === 'f' ? 'fila' : 'column';
          idx = Number(v.linea.charAt(1)) - 1;
        }
        var D = cap().desarrollo(A, tipo, idx);
        var total = D.total;
        var ML = cap().mejorLinea(A);

        var h = caja('Determinant of departure, order 4', cap().detTex(A));

        h += titulo('Level 1 · choose the development line');
        h += parrafo(S.esc(ML.descripcion) + ' Here it develops by the <b>' + D.tipo + ' ' +
          D.indice1 + '</b>, that you have <b>' + D.ceros + '</b> ' +
          (D.ceros === 1 ? 'zero' : 'ceros') + ': each zero is saved one ' +
          'determinant of order 3 integer, because its summation is 0.');
        h += caja('The chosen line, highlighted',
          cap().matTex(A, { marca: D.terminos.map(function (t) { return [t.i, t.j]; }) }));
        if (D.ceros < ML.ceros) {
          h += aviso('La <b>' + ML.tipo + ' ' + ML.indice1 + '</b> tiene ' +
            plural(ML.ceros, 'cero', 'ceros') +
            'More than you have chosen: there would be fewer accounts. The result ' +
            'is the same for any of the eight lines, but the work is not.');
        }

        h += titulo('Level 2 · split it into four determinants of order 3');
        h += parrafo('The determinant is the sum of the products of the line elements ' +
          'elected by his deputies: ' + K('|A| = \\sum a_{ij}\\cdot A_{ij}') + ', and each attachment ' +
          'is ' + K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + 'with ' + K('\\alpha_{ij}') +
          ' a Determinant of <b>order 3</b>. Here is the recursion: order 4 rests on order 3.');
        h += caja('Proposed development', D.tex);

        if (nivel >= 2) {
          D.terminos.forEach(function (t, k2) {
            var cuerpo = '<p>' + S.esc('Term ' + (k2 + 1) + 'The element a' + t.i1 + t.j1 +
              ' vale ' + NT(t.elem) + ' and its sign is ' + (t.signo > 0 ? '+' : '\u2212') +
              ' porque ' + t.i1 + ' + ' + t.j1 + ' = ' + (t.i1 + t.j1) +
              (t.signo > 0 ? ' is par.' : ' it is odd.')) + '</p>';
            if (cero(t.elem)) {
              cuerpo += '<p class="detd-bien">The element is 0, so this sum is 0 ' +
                '<b>without calculating the minor</b>: that is why the line with more zeros is convenient.</p>';
            } else {
              cuerpo += '<div class="detd-caja">' + KD('\\alpha_{' + t.i1 + t.j1 + '} = ' +
                cap().detTex(t.menorMat)) + '</div>';
              if (nivel >= 3) {
                var sr = cap().sarrus(t.menorMat);
                cuerpo += '<p>By Sarrus\' rule (the three products of the diagonals) ' +
                  'main minus the three secondary ones:</p>';
                cuerpo += op(sr.tex);
                cuerpo += '<p>' + S.esc('minor α' + t.i1 + t.j1 + ' = ' +
                  NT(t.menor) + ', cofactor A' + t.i1 + t.j1 + ' = ' + NT(t.adjunto) +
                  ', and the summation is worth ' + NT(t.elem) + ' · ' + PT(t.adjunto) + ' = ' +
                  NT(t.producto) + '.') + '</p>';
              }
            }
            h += S.paso(String(k2 + 1), cuerpo, cero(t.elem) ? 'detd-paso0' : '');
          });
        } else {
          h += pista('press <b>Next step</b> to see the four determinants of order 3.');
        }

        if (nivel >= 3) {
          h += titulo('Level 3 · solve each order 3 by Sarrus');
          h += parrafo('Each of the four minors is a determinant of order 3, and there already ' +
            'the Sarrus Rule. Notice that children on the same line look like: ' +
            'everyone comes out of scratching the same ' + (D.tipo === 'fila' ? 'fila' : 'column') + '.');
          h += S.tabla(['Adding', 'Element', 'Sign', 'Minor order 3', 'Cofactor', 'Output'],
            D.terminos.map(function (t) {
              return [
                K('a_{' + t.i1 + t.j1 + '}\\cdot A_{' + t.i1 + t.j1 + '}'),
                K(FT(t.elem)),
                t.signo > 0 ? '+' : '\u2212',
                cero(t.elem) ? 'no need' : K(FT(t.menor)),
                cero(t.elem) ? '\u2014' : K(FT(t.adjunto)),
                K(FT(t.producto))
              ];
            }));
        }

        if (nivel >= 4) {
          h += titulo('Level 4 · add the four summands');
          h += caja('Result', D.terminos.map(function (t) {
            return FT(t.producto);
          }).reduce(function (a2, b2) { return a2 + ' + ' + S.parNegTex(b2); }) + ' = ' + FT(total));
          h += S.resultado(K('|A| = ' + FT(total)), 'determinant of order 4');
          h += bien('Check: the engine calculates the same determinant for any of the ' +
            'eight lines and by the method of making zeros. The result <b> does not depend</b> on the path.');
        }

        h += figCascada4(D, null, nivel, total);

        h += S.kvs([
          'nivel visible = <b>' + nivel + ' of 4</b>',
          'línea = <b>' + D.tipo + ' ' + D.indice1 + '</b>',
          'the zeros of the línea = <b>' + D.ceros + '</b>',
          'children under order 3 by calcular = <b>' + (4 - D.ceros) + '</b>',
          '|A| = <b>' + NT(total) + '</b>'
        ]);
        if (nivel < 4) {
          h += pista('you go for the level ' + nivel + '. Press <b>Next step</b> ' +
            plural(4 - nivel, 'vez', 'veces') + ' more, or <b>View All</b>.');
        } else {
          h += parrafo('<b>For the exam.</b> Development is written by the chosen line ' +
            'indicating the sign of each attachment, each minor of order 3 is resolved by Sarrus and ' +
            'sum. Before you start, see if it is appropriate <b>make Zeros</b>: with three zeros in one ' +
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
    var titulo2 = 'Recursion tree of an order determinant ' + n;
    var subT = 'each determinant of order m is divided into m determinants of order m − 1';
    var necesario = Math.max(anchoTxt(titulo2, 22, true), anchoTxt(subT, 17, true));
    niveles.forEach(function (nv) {
      necesario = Math.max(necesario, anchoTxt('Level ' + nv.nivel + '  \u00b7  ' + nv.nodos +
        ' determinant' + (nv.nodos === 1 ? '' : 's') + ' of order ' + nv.orden, 18, true));
      if (nv.nodos > 8) {
        necesario = Math.max(necesario, anchoTxt(nv.nodos + ' determinants of Order ' +
          nv.orden + '  (level drawn in aggregate form)', 19, true) + 40);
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
      var etiqueta = 'Level ' + nv.nivel + '  \u00b7  ' + nv.nodos + ' determinante' +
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
            'orden ' + nv.orden, { size: 18, weight: '700', fill: COL.texto });
        }
        geo.push({ tipo: 'cajas', xs: xs, y: yCaja, h: hCaja });
      } else {
        b += S.rect(xIzq, yCaja, anchoUtil, hCaja, '#fff6e5', COL.naranja, { r: 8, sw: 2 });
        b += S.txt(W / 2, yCaja + hCaja / 2 + 7,
          nv.nodos + ' determinants of Order ' + nv.orden + '  (level drawn in aggregate form)',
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
      'it is determined by a₁₁·a₂₂ − a₁₂·a₂₁.';
    return cierra(conect + b, W, 'Development recursion tree by attachments', pie);
  }

  R.recursivo = function (node) {
    return S.shell(node, 'The Tree of Recursion',
      'Developing by attachments is a method <b>recursive</b>: for a determinant of order ' +
      K('n') + ' it has to calculate ' + K('n') + ' determinants of Order ' + K('n-1') + ', and each ' +
      'they are then split again, until order 2 is reached, which resolves head first. Choose the order ' +
      'with the slider (from 2 to 5) and see how many nodes appear in each level. There are none ' +
      'matrix to write: this applet counts<b>work</b>, not numbers. If you want to calculate a ' +
      'use the applet of the waterfall and write your matrix there, ' +
      'for example <code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code>.',
      [
        { id: 'n', label: 'Order n of the determinant', type: 'range', min: 2, max: 5, value: 4, ancho: '17rem' },
        {
          id: 'ver', label: 'See the detail of the levels', type: 'check', value: true, ancho: '14rem'
        },
        chips([
          { txt: 'Order 2 · the base case', tip: 'recurrence does not begin', set: { n: 2, ver: true } },
          { txt: 'Order 3 · three minors', tip: 'or directly Sarrus', set: { n: 3, ver: true } },
          { txt: 'Order 4 · twelve minors', tip: 'the case of the examination', set: { n: 4, ver: true } },
          { txt: 'Order 5 · sixty minors', tip: 'aggregate levels', set: { n: 5, ver: true } },
          { txt: 'Only the drawing', tip: 'without the detail table', set: { n: 5, ver: false } }
        ])
      ],
      safe(function (v) {
        var n = leeEnt(v.n, 'the order n', 2, 5);
        var niveles = nodosRecursion(n);
        var hojas = niveles[niveles.length - 1].nodos;

        var h = parrafo('A Determinant of Order <b>' + n + '</b> developed by a line of ' +
          n + ' elements, so it is part of <b>' + n + '</b> determinants of Order ' + (n - 1) +
          '. Each of these is part of ' + (n - 1) + ' of order ' + (n - 2) + ', and so on to the ' +
          'order 2.' + (n === 2 ? ' With ' + K('n = 2') + ' there is nothing to go: it is the base case.' : ''));

        h += figArbol(n, niveles);

        if (v.ver) {
          h += titulo('How many nodes are in each level');
          h += S.tabla(['Level', 'Order of Determinants', 'How many there are', 'How that number comes out'],
            niveles.map(function (nv) {
              var como;
              if (nv.nivel === 0) como = 'the determinant of departure';
              else if (nv.nivel === 1) como = K(String(n)) + ' minors of the First Development';
              else {
                var f = [];
                var t;
                for (t = 0; t < nv.nivel; t++) f.push(String(n - t));
                como = K(f.join(' \\cdot ')) + ' = ' + K(String(nv.nodos));
              }
              return [K(String(nv.nivel)), K(String(nv.orden)), K(String(nv.nodos)), como];
            }));
          h += parrafo('The last level has <b>' + hojas + '</b> determinant(s) of order 2. ' +
            'Since each determinant of order 2 is two products, the total account is ' +
            K(String(2 * hojas)) + ' two-factor products only on the leaves of the tree, and that ' +
            'coincides with the ' + K(n + '! = ' + factorial(n)) + ' additions to the General Definition ' +
            'matches by 2 and multiplied by 2.');
        }

        h += S.kvs([
          'orden = <b>' + n + '</b>',
          'niveles = <b>' + niveles.length + '</b>',
          'determinants of order 2 to final = <b>' + hojas + '</b>',
          'n! = <b>' + factorial(n) + '</b>'
        ]);

        if (n >= 5) {
          h += aviso('With ' + K('n = 5') + ' the order level 3 already has <b>20</b> nodes and the ' +
            'order 2 has <b>60</b>: draw them one by one does not fit on the screen or read, so ' +
            'these levels are represented <b>in aggregate </b>, with their count written within ' +
            'the band. The practical conclusion is as follows: before developing, ' +
            '<b>zero Beam</b>.');
        }
        h += parrafo('<b>Key idea.</b> The tree grows like the factorial. Every zero you get in ' +
          'the development line <b>prunes an entire branch</b>: if in a column there are three zeros, ' +
          'the ' + n + ' the children of the first level survive only one.');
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
    { clave: 'adj', nombre: 'Attachments without zeros', col: COL.naranja, f: costeAdjuntos },
    { clave: 'cer', nombre: 'Attachments after making zeros', col: COL.verde, f: costeCeros }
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

    b += S.txt(W / 2, 34, 'Multiplications required according to method',
      { size: 22, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 62, log
      ? 'logarithmic scale: each strip is worth ten times more than the previous one'
      : 'normal scale: the general definition bar eats the drawing',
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
    b += S.txt(xEje - 14, yTop - 26, 'cuentas', { size: 16, weight: '700', fill: COL.gris, anchor: 'end' });

    /* leyenda dentro del lienzo, en una banda propia */
    var yLeg = yBase + 62;
    var xLeg = xEje;
    METODOS.forEach(function (mm) {
      b += S.rect(xLeg, yLeg - 14, 22, 22, mm.col, 'none', { r: 4 });
      b += S.txt(xLeg + 30, yLeg + 4, mm.nombre, { size: 17, weight: '700', fill: COL.texto, anchor: 'start' });
      xLeg += 38 + mm.nombre.length * 9.6;
    });

    return cierra(b, W, 'Cost of calculating a determinant by method',
      'Each bar counts the multiplications (and divisions) of two factors that need to be done. ' +
      'The exact figures are written on top of each bar.');
  }

  R.coste = function (node) {
    return S.shell(node, 'The cost of calculating',
      'The three ways to calculate a determinant give <b>the same number</b>, but they don\'t cost it ' +
      'himself. Here are the multiplications needed with each method to ' + K('n') +
      ' from 2 to 6: the <b>general definition</b> (' + K('n!') + ' addendum ' + K('n') + ' factores), ' +
      '<b> development by attachments</b> without any zeros and <b> development after making zeros</b>. ' +
      'No matrix needs to be written: choose the order rank and scale. If you want to see the ' +
      'cheap method in action, write your matrix in the zeroing applet, for example ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code>.',
      [
        { id: 'desde', label: 'From n =', type: 'number', min: 2, max: 5, value: 2, ancho: '8rem' },
        { id: 'hasta', label: 'Up to n =', type: 'number', min: 3, max: 6, value: 6, ancho: '8rem' },
        { id: 'log', label: 'Logarithmic scale', type: 'check', value: true, ancho: '12rem' },
        chips([
          { txt: 'The whole stretch · logarithmic scale', tip: 'from 2 to 6', set: { desde: 2, hasta: 6, log: true } },
          { txt: 'The whole stretch · normal scale', tip: 'this is how the factor jump looks', set: { desde: 2, hasta: 6, log: false } },
          { txt: 'Only 4 and 5', tip: 'the Orders of the Subject', set: { desde: 4, hasta: 5, log: false } },
          { txt: 'From 3 to 6', tip: 'from Sarrus to the impractical', set: { desde: 3, hasta: 6, log: true } },
          { txt: 'The jump from 5 to 6', tip: 'the factorial shoots', set: { desde: 5, hasta: 6, log: false } }
        ])
      ],
      safe(function (v) {
        var desde = leeEnt(v.desde, 'the initial order', 2, 5);
        var hasta = leeEnt(v.hasta, 'the final order', 3, 6);
        if (hasta <= desde) {
          throw Error('The Final Order (' + hasta + ') must be greater than the initial (' + desde +
            '). Try “from 2” and “up to 6.”');
        }
        var log = !!v.log;

        var h = parrafo('<b>The general definition</b> says that a determinant of order ' + K('n') +
          ' is the sum of ' + K('n!') + ' summing, and each summing is a product of ' + K('n') +
          ' elements: one from each row y one from each column. That\'s it ' + K('n!\\cdot(n-1)') +
          ' multiplications. <b> Development by attachments</b> reuses accounts, but continues to ' +
          'being recursive. And if before developing <b>make Zeros</b>, each order goes down ' +
          'with only one minor.');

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
              K(Math.round(cd / cc) + '\\times')
            ],
            clase: n >= 5 ? 'detd-paso-mal' : ''
          });
        }
        h += titulo('Cost table');
        h += S.tabla(['Order n', 'Additions of the definition (n!)',
          'Definition: Multiplications', 'Attachments without zeros', 'After making zeros',
          'How much it saves to make zeros'], filas);

        h += figCoste(desde, hasta, log);
        h += S.leyenda(METODOS.map(function (mm) { return [mm.col, mm.nombre]; }));

        var n6 = 6;
        h += titulo('Why in practice they always make zeros first');
        h += S.paso(1, 'With the <b>general Definition</b>, a determinant of order 6 are ' +
          K('6! = 720') + ' addition of 6 factors: ' + K(String(costeDefinicion(n6))) +
          ' multiplications and 719 additions. By hand it is unfeasible, and does not even fit on a leaf.');
        h += S.paso(2, 'With <b>development by attachments without zeros</b> work goes down, but it continues ' +
          'growing as the factorial: ' + K(String(costeAdjuntos(n6))) + ' multiplications in ' +
          'order 6, because each level of the tree multiplies the number of nodes.');
        h += S.paso(3, 'If before you know <b>make Zeros</b> in a column with ' + K('F_i \\to F_i + kF_j') +
          ', the development by that column leaves <b>a single sum</b>: the order goes down one at a time ' +
          'without opening branches. The cost goes on to grow as ' + K('n^3') + 'Not as ' + K('n!') + ': ' +
          'only ' + K(String(costeCeros(n6))) + ' accounts in order 6.', 'ap-paso-clave');
        h += S.paso(4, 'And there is an extra prize: ' + K('F_i \\to F_i + kF_j') + ' <b>does not change the value ' +
          'the Determinant</b>, so you don’t have to drag any factors or signs. That\'s why ' +
          'is the queen operation of the method.', 'ap-paso-clave');

        h += S.kvs([
          'range = <b>n - of ' + desde + ' to ' + hasta + '</b>',
          'escala = <b>' + (log ? 'logarithmic' : 'normal') + '</b>',
          'definition in n = ' + hasta + ': <b>' + costeDefinicion(hasta) + '</b>',
          'attachments n = ' + hasta + ': <b>' + costeAdjuntos(hasta) + '</b>',
          'make zeros in n = ' + hasta + ': <b>' + costeCeros(hasta) + '</b>'
        ]);
        h += aviso('With the reading of the graph: in <b> logarithmic scale</b> each strip is worth ' +
          'ten times more than the previous one, so a bar that looks “only twice” high can ' +
          'worth a hundred times more. Change to normal scale to see the real hit.');
        h += parrafo('<b>Conclusion for the exam.</b> Before a determinant of order 4 or 5, first ' +
          'looks for zeros or if some property overrides it; if not, looks for a pivot equal to ' +
          K('1') + ' or ' + K('-1') + ', they make zeros in your column and it develops by it. ' +
          'To develop “raw” by a row without zeros is to multiply the work by ' +
          K(String(Math.round(costeAdjuntos(hasta) / costeCeros(hasta)))) + ' in order ' + hasta + '.');
        return h;
      }, 'Choose two orders between 2 and 6, with “up” greater than “from”.'));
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
       etiqueta de la matriz dicen lo mismo («orden 4» sobre «orden 4»,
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
    inicio: 'the Starting Matrix',
    pivote: 'choice of pivot',
    factor: 'we take out common pivot row factor',
    ceros: 'one more zero in the pivot column',
    desarrollo: 'development by pivot column',
    final: 'the remaining order 2 determinant',
    nulo: 'the matrix has remained zeros'
  };

  R.hacerCeros = function (node) {
    var visible = 1;
    function reinicia() { visible = 1; }

    return S.shell(node, 'Method of making zeros',
      'The key property is this: <b>' + K('F_i \\to F_i + kF_j') + ' does not change the value of ' +
      'determinant</b>. One is chosen <b>pivot</b> (better if it\'s worth it ' + K('1') + ' or ' + K('-1') +
      '), zeros are made in the rest of your column and it develops by that column: there remains a ' +
      '<b>single Adding</b> and the order goes down by one. Write an matrix of order 3, 4 or 5 by rows: ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (or one row per line). Worth decimals with ' +
      '(<code>0.5</code>) and fractions (<code>1/2</code>). With <b>Next step</b> you advance one ' +
      'to one and with <b>Resolve Whole</b> you see it finished.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        {
          id: 'figuras', label: 'See the figure of each step', type: 'check', value: true, ancho: '14rem'
        },
        {
          id: 'siguiente', label: 'Next step', type: 'button',
          click: function () { visible = visible + 1; }
        },
        { id: 'todo', label: 'Resolve Whole', type: 'button', click: function () { visible = 999; } },
        { id: 'reinicia', label: 'Reset', type: 'button', click: reinicia },
        chips([
          {
            txt: 'Order 4 Classic', tip: 'pivot 1 in the first row',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Order 3 simple', tip: 'a single round',
            set: { A: '2 1 3\n1 0 2\n3 2 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Order 4 without any 1', tip: 'we need to take a common factor',
            set: { A: '2 4 6 8\n4 2 8 6\n6 8 2 4\n8 6 4 2', figuras: true }, extra: reinicia
          },
          {
            txt: 'Order 5', tip: 'three Rounds of Zeros',
            set: { A: '1 2 0 1 3\n0 1 1 2 1\n2 0 1 1 0\n1 1 2 0 1\n3 1 0 1 2', figuras: true },
            extra: reinicia
          },
          {
            txt: 'Null determinant', tip: 'F₄ = F₁ + F₂',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 2', figuras: true }, extra: reinicia
          },
          {
            txt: 'With fractions', tip: 'arithmetic is exact',
            set: { A: '1/2 3 0 1\n0 -2 1 1\n1 1 1 0\n2 0 1 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Triangular order 4', tip: 'you don\'t need a zero anymore',
            set: { A: '2 5 1 3\n0 3 4 1\n0 0 -1 2\n0 0 0 4', figuras: true }, extra: reinicia
          },
          {
            txt: 'No figures (steps only)', tip: 'the written list, more compact',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', figuras: false }, extra: reinicia
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden345(v.A, 'the Matrix');
        var res = cap().hacerCeros(A);
        var an = anotaPasos(res);
        var N = res.pasos.length;
        if (visible > N) visible = N;
        if (visible < 1) visible = 1;

        var h = caja('Starting point, orderly ' + A.f, cap().detTex(A));
        h += parrafo('The method has three movements and only three: <b>choose the pivot</b>, ' +
          '<b>make Zeros</b> the rest of his column with ' + K('F_i \\to F_i + kF_j') + ' and ' +
          '<b>develop</b> for that column, where only one non-zero element is left. ' +
          'Every time it is repeated, the order goes down by one.');

        var props = cap().detPropiedades(A);
        var anula = props.filter(function (o) { return o.anula; });
        if (anula.length) {
          h += aviso('Before you make a single account, look at: ' + S.esc(anula[0].descripcion) +
            ' This can be determined by resolving <b> without making zeros </b>. Still, the method ' +
            'down below it works and gets to the same number.');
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
            cuerpo += '<p class="detd-bien">This operation <b> does not change</b> the value of the ' +
              'no sign, no sign, no factor.</p>';
          }
          if (p.tipo === 'factor') {
            cuerpo += '<p class="detd-mal">Careful: take common factor out of a row <b>yes</b> changes ' +
              'the Determinant. The factor ' + K(FT(p.factor)) + ' is out multiplying and there are ' +
              'i have to remember him in the end.</p>';
          }
          if (p.tipo === 'desarrollo') {
            cuerpo += '<p>Only one non-zero element remains in the pivot column, so ' +
              'the development by that column has <b>a single sum</b>: the rest is multiplied ' +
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
                  '   ·   pivot in the Row ' + (a2.pivote1 ? a2.pivote1[0] : '?') +
                  ', column ' + (a2.pivote1 ? a2.pivote1[1] : '?'),
                izq: {
                  A: anterior.matriz, etq: 'antes', filaHi: p.fila,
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
                  ? 'the factor goes out ' + NT(p.factor) + 'The determinant does change'
                  : (a2.pivote1 && (p.tipo === 'pivote')
                    ? 'pivot in the Row ' + a2.pivote1[0] + ', column ' + a2.pivote1[1]
                    : 'orden ' + p.matriz.f),
                izq: {
                  A: p.matriz, etq: 'orden ' + p.matriz.f, filaHi: filaHi,
                  marca: marca, colHi: (p.tipo === 'pivote' && a2.pivote) ? a2.pivote[1] : null
                },
                der: null,
                nota: p.tipo === 'factor' ? 'factor ' + NT(p.factor) + ' fuera' : null,
                notaCol: p.tipo === 'factor' ? COL.rojo : COL.verde,
                pie: 'In red, the chosen pivot; in blue, the column in which the zeros are made.'
              });
            }
          }
        });

        if (visible < N) {
          h += pista((N - visible === 1 ? 'gives ' : 'remain ') +
            plural(N - visible, 'paso', 'pasos') + '. Press <b>Next step</b> or ' +
            '<b>Resolve Whole</b>.');
        } else {
          h += titulo('Result');
          h += caja('Determinant order', cap().detTex(A) + ' = ' + FT(res.total));
          h += S.resultado(K('|A| = ' + FT(res.total)), 'by the method of making zeros');
          if (!igF(res.factor, F1())) {
            h += aviso('Factors have come out along the way; your product is ' +
              K(FT(res.factor)) + ', and the final order 2 determinant is worth ' +
              K(FT(res.restante)) + ': ' + K(FT(res.factor) + '\\cdot' +
              S.parNegTex(FT(res.restante)) + ' = ' + FT(res.total)) + '.');
          }
          h += bien('The same number that is developed by attachments "a lo bruto", but with ' +
            'far fewer accounts: there have only been <b>' +
            res.pasos.filter(function (p) { return p.tipo === 'ceros'; }).length +
            '</b> operations of making zeros.');
        }

        h += S.kvs([
          'orden = <b>' + A.f + '</b>',
          'pasos totales = <b>' + N + '</b>',
          'pasos vistos = <b>' + visible + '</b>',
          'operaciones Fi → Fi + k·Fj = <b>' +
            res.pasos.filter(function (p) { return p.tipo === 'ceros'; }).length + '</b>',
          /* No es un recuento (un recuento no puede valer −1): es el
             factor que se ha ido acumulando fuera del determinante
             (auditoría: hacerCeros D3).                            */
          'accumulated factor fuera = <b>' + NT(res.factor) + '</b>',
          '|A| = <b>' + NT(res.total) + '</b>'
        ]);
        h += parrafo('<b>How it is written on an exam.</b> The determinant is copied, each is indicated ' +
          'operation on top of arrow with notation ' + K('F_2 \\to F_2 - 3F_1') + ' (indexes ' +
          'from 1), the resulting matrix is written and, when the pivot column has only one ' +
          'element, is developed by it and the sign of the attachment is justified with ' + K('(-1)^{i+j}') + '.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     6 · Tema 2.9 · elegir el pivote
     ================================================================== */

  /* Categoría de un elemento como pivote. */
  function categoriaPivote(f) {
    if (cero(f)) return { clave: 'cero', txt: '0: can\'t be pivot', col: COL.gris, orden: 3 };
    if (esEnt(f) && (f.n === 1n || f.n === -1n)) {
      return { clave: 'uno', txt: 'worth 1 o −1: the best pivot', col: COL.verde, orden: 0 };
    }
    if (esEnt(f)) return { clave: 'entero', txt: 'integer other than ±1: can bring fractions', col: COL.naranja, orden: 1 };
    return { clave: 'frac', txt: 'it\'s a Fraction: The Worst Case', col: COL.rojo, orden: 2 };
  }

  /* Figura del tablero de candidatos, con el elegido recuadrado. */
  function figCandidatos(A, sel, reco) {
    var W = 860, b = '';
    var size = 22, cw = anchoCelda(A, size, 62), ch = 52;
    var w = A.c * cw, x0 = Math.round((W - w) / 2), y0 = 118;

    b += S.txt(W / 2, 32, 'Each position, as a candidate for pivot',
      { size: 21, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 58, 'green: worth 1 o −1 · orange: whole · red: fraction   ' +
      '·   grey: 0 value', { size: 17, weight: '700', fill: COL.gris });
    b += S.txt(W / 2, 84, 'thick purple box: your choice   ·   ' +
      'blue box discontinuous inside: the recommended',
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
    return cierra(b, W, 'Pivot Candidates',
      'A pivot equal to 1 or a −1 causes all multipliers k to output integers; ' +
      'any other pivot forces to divide.');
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
      if (p.matriz && hayFracciones(p.matriz)) fracMat = true;
    });
    return {
      ops: ops, factores: factores, fracK: fracK, fracMat: fracMat,
      pasos: res.pasos.length, total: res.total, factor: res.factor
    };
  }

  R.pivote = function (node) {
    return S.shell(node, 'Choose the pivot',
      'The method of making zeros works with <b>any</b> pivot other than 0, but the work ' +
      'it changes a lot depending on which one you choose. Write an matrix of order 3, 4 or 5 by rows: ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (or one row per line), say in what <b>row</b> ' +
      'and in what <b>column</b> you want the pivot (numbered from 1) and compare your choice with the ' +
      'recomendada. Valen fracciones: <code>1/2 3 0; 2 1 1; 0 1 2</code>.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        { id: 'i', label: 'Pivot row', type: 'number', min: 1, max: 5, value: 1, ancho: '9rem' },
        { id: 'j', label: 'Pivot Column', type: 'number', min: 1, max: 5, value: 1, ancho: '10rem' },
        {
          id: 'ver', label: 'See also the steps', type: 'check', value: false, ancho: '13rem'
        },
        chips([
          {
            txt: 'Pivot 1 (row 1, column 2)', tip: 'the Good Choice',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 1, j: 2, ver: false }
          },
          {
            txt: 'Pivot 2 (row 1, column 1)', tip: 'fractions appear',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Pivot 3 (row 3, column 1)', tip: 'worse yet',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 3, j: 1, ver: false }
          },
          {
            txt: 'Choose a 0 (notice)', tip: 'a zero cannot be pivoted',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 2, j: 2, ver: false }
          },
          {
            txt: 'Order 3 with un −1', tip: 'search el −1 and compare',
            set: { A: '3 -1 2\n4 2 5\n1 3 1', i: 1, j: 2, ver: true }
          },
          {
            txt: 'Without any ±1', tip: 'getting a Common Factor',
            set: { A: '2 4 6 8\n4 2 8 6\n6 8 2 4\n8 6 4 2', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Order 5 with pivot 1', tip: 'three Rounds',
            set: { A: '1 2 0 1 3\n0 1 1 2 1\n2 0 1 1 0\n1 1 2 0 1\n3 1 0 1 2', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Matrix with fractions', tip: 'the fractional pivot is the worst',
            set: { A: '1/2 3 0\n2 1 1\n0 1 2', i: 1, j: 1, ver: false }
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden345(v.A, 'the Matrix');
        var n = A.f;
        var i = leeEnt(v.i, 'pivot Row', 1, n) - 1;
        var j = leeEnt(v.j, 'the Pivot Column', 1, n) - 1;
        var elegido = A.a[i][j];
        var cat = categoriaPivote(elegido);

        var auto = cap().hacerCeros(A);
        var reco = auto.rondas[0].pivote;
        var rAuto = resumeCeros(auto);

        var h = caja('Starting point, orderly ' + n, cap().detTex(A));

        if (cero(elegido)) {
          h += mal('<b>That element is worth 0, so it can\'t be pivoted.</b>');
          h += parrafo('The pivot is used to make zeros in the rest of your column with ' +
            K('F_i \\to F_i + kF_j') + 'and the multiplier is ' +
            K('k = -\\dfrac{a_{ij}}{\\text{pivot}}') + ': if the pivot were 0 we would have to divide ' +
            'between 0, which cannot be. Choose another position: in this matrix, the best is <b>row ' +
            (reco[0] + 1) + ', column ' + (reco[1] + 1) + '</b>, where there is an ' +
            NT(A.a[reco[0]][reco[1]]) + '.');
          h += figCandidatos(A, [i, j], reco);
          h += S.kvs([
            'you elección = <b> Row ' + (i + 1) + ', column ' + (j + 1) + '</b>',
            'value = <b>0</b>',
            'recommended = <b>row ' + (reco[0] + 1) + ', column ' + (reco[1] + 1) + '</b>',
            '|A| = <b>' + NT(auto.total) + '</b>'
          ]);
          return h;
        }

        var mio = cap().hacerCeros(A, { pivote: [i, j] });
        var rMio = resumeCeros(mio);

        h += titulo('Your pivot');
        h += parrafo('You have chosen the element of the <b>row ' + (i + 1) + ', column ' + (j + 1) +
          '</b>, what is it? ' + K(FT(elegido)) + ': ' + cat.txt + '.');
        h += caja('The chosen pivot, squared', cap().matTex(A, { marca: [[i, j]] }));
        h += figCandidatos(A, [i, j], reco);

        h += titulo('What Happens to Every Choice');
        h += S.tabla(['', 'Your choice', 'The recommended'], [
          ['Pivot position',
            'row ' + (i + 1) + ', column ' + (j + 1),
            'row ' + (reco[0] + 1) + ', column ' + (reco[1] + 1)],
          ['Value of the pivot', K(FT(elegido)), K(FT(A.a[reco[0]][reco[1]]))],
          ['Operations ' + K('F_i \\to F_i + kF_j'), K(String(rMio.ops)), K(String(rAuto.ops))],
          ['Factors to take out', K(String(rMio.factores)), K(String(rAuto.factores))],
          ['Multiplier ' + K('k') + ' fraccionarios',
            rMio.fracK ? S.badge('yes', 'no') : S.badge('no', 'si'),
            rAuto.fracK ? S.badge('yes', 'no') : S.badge('no', 'si')],
          ['Fractions in intermediate matrices',
            rMio.fracMat ? S.badge('yes', 'no') : S.badge('no', 'si'),
            rAuto.fracMat ? S.badge('yes', 'no') : S.badge('no', 'si')],
          ['Result', K(FT(rMio.total)), K(FT(rAuto.total))]
        ]);

        if (rMio.fracK || rMio.fracMat || rMio.factores > 0) {
          h += aviso('<b>Note: your choice requires working with fractions.</b> With a pivot that ' +
            'not worth ' + K('\\pm 1') + ', the multiplier ' + K('k = -a_{ij}/\\text{pivot}') +
            ' it does not come out whole, so the intermediate matrices are filled with denominators. The accounts ' +
            'are still accurate and the result is the same, but the probability of being wrong ' +
            'it multiplies.');
        } else {
          h += bien('Good choice: the pivot is worth ' + K(FT(elegido)) + ', all the ' +
            'multiplicadores ' + K('k') + ' they come out whole and there is no fraction.');
        }
        if (igF(rMio.total, rAuto.total)) {
          h += parrafo('Look at the last row of the table: <b>the two choices give the same ' +
            'determinante</b>, ' + K(FT(rAuto.total)) + '. Choosing the right pivot does not change the ' +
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
          h += pista('brand <b>See also the steps</b> to follow the complete method with your ' +
            'pivot, operation by operation.');
        }

        h += S.kvs([
          'pivote = <b>' + NT(elegido) + '</b> (row ' + (i + 1) + ', column ' + (j + 1) + ')',
          'operaciones = <b>' + rMio.ops + '</b>',
          'fracciones = <b>' + (rMio.fracK || rMio.fracMat ? 'yes' : 'no') + '</b>',
          'recommended pivot operations = <b>' + rAuto.ops + '</b>',
          '|A| = <b>' + NT(rMio.total) + '</b>'
        ]);
        h += parrafo('<b>Practice rule.</b> is looking for a ' + K('1') + ' or a ' + K('-1') +
          ' in the matrix; if there are none, many times it can be manufactured with an operation ' +
          K('F_i \\to F_i + kF_j') + ' (for example, subtracting two similar rows), and that operation ' +
          '<b>the determinant does not change</b>. It is only as a last resort that a common factor is drawn from a ' +
          'the line does change it.');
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
        desc = 'We swap the row ' + i1 + ' and the row ' + j1 +
          '. When changing two lines of site, the determinant SIGNIFICANT CHANGE: is multiplied por −1.';
        tex = 'F_{' + i1 + '} \\leftrightarrow F_{' + j1 + '}';
        efecto = 'signo';
      } else if (o.tipo === 'multiplicar') {
        var k = FR(o.k);
        factor = factor.por(k);
        desc = 'Multiply the row ' + i1 + ' by ' + NT(k) +
          '. By multiplying a line by a number, the determinant is multiplied by that number ' +
          'number: multiplied by ' + NT(k) + '.';
        tex = 'F_{' + i1 + '} \\to ' + S.parNegTex(FT(k)) + 'F_{' + i1 + '}';
        efecto = 'factor';
      } else {
        var k2 = FR(o.k);
        desc = 'To the line ' + i1 + ' we add ' + PT(k2) + ' sometimes the row ' + j1 +
          ' (' + opTxt(i1, j1, k2) + '). This is the only one of the three that does not alter the ' +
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
    b += S.txt(W / 2, 60, 'trades → sign · products → factor ·   ' +
      'F\u1d62 \u2192 F\u1d62 + k\u00b7F\u2c7c \u2192 nada', { size: 17, weight: '700', fill: COL.gris });

    var y0 = 104;
    var x0 = Math.round((W - (mIzq.w + centro + mDer.w)) / 2);
    var dI = dibujaDet(A, x0, y0, { size: 22, minCelda: 46 });
    b += dI.b;
    b += S.txt(x0 + dI.w / 2, y0 - 14, 'original Matrix', { size: 17, weight: '700', fill: COL.texto });
    b += S.txt(x0 + dI.w / 2, y0 + dI.h + 26, 'determinante = ' + NT(sim.detOriginal),
      { size: 18, weight: '700', fill: COL.azulOsc });

    var xd = x0 + mIzq.w + centro;
    var dD = dibujaDet(B, xd, y0, { size: 22, minCelda: 46, fondo: '#f7fbf7', borde: COL.verde });
    b += dD.b;
    b += S.txt(xd + dD.w / 2, y0 - 14, 'current Matrix', { size: 17, weight: '700', fill: COL.texto });
    b += S.txt(xd + dD.w / 2, y0 + dD.h + 26, 'determinante = ' + NT(sim.detActual),
      { size: 18, weight: '700', fill: COL.verde });

    var xc = x0 + mIzq.w + centro / 2;
    var yc = y0 + Math.max(dI.h, dD.h) / 2;
    b += S.line(x0 + mIzq.w + 16, yc, xd - 34, yc, COL.morado, 3);
    b += S.poly([[xd - 16, yc], [xd - 34, yc - 10], [xd - 34, yc + 10]], COL.morado, COL.morado);
    b += S.txt(xc, yc - 58, 'signo acumulado = ' + (sim.signo > 0 ? '+1' : '\u22121'),
      { size: 18, weight: '700', fill: sim.signo > 0 ? COL.verde : COL.rojo });
    b += S.txt(xc, yc - 30, 'factor acumulado = ' + NT(sim.factor),
      { size: 18, weight: '700', fill: igF(sim.factor, F1()) ? COL.verde : COL.naranja });
    b += S.txt(xc, yc + 34, 'coeficiente = ' + PT(sim.coef),
      { size: 18, weight: '700', fill: COL.morado });

    var yRel = S.altoDibujado(b) + 40;
    b += S.txt(W / 2, yRel, 'determinante actual = coeficiente \u00b7 determinante original',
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

    return S.shell(node, 'Laboratory free of transformations',
      'Here you go: apply the transformations you want and the applet keeps the account ' +
      '<b>exact</b> how the determinant changes. Remember the key notice in the paragraph: ' +
      K('F_i \\leftrightarrow F_j') + ' le <b>change the sign</b>, ' + K('F_i \\to kF_i') +
      ' <b> multiply it by k</b> and only ' + K('F_i \\to F_i + kF_j') + ' leave it <b>intact</b>. ' +
      'Write the matrix in rows: <code>2 1 3; 1 0 2; 3 2 1</code> (or one row per line); they are valid ' +
      'fractions: <code>1/2 3; 0 -2</code>. The rows are numbered <b> from 1</b>. With ' +
      '<b>Undo</b> take away the last move and with <b>Reset</b> return to the starting matrix.',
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
        { id: 'reiniciar', label: 'Reset', type: 'button', click: limpia },
        chips([
          {
            txt: 'Start from scratch (order 3)', tip: 'clean Matrix',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: limpia
          },
          {
            txt: 'An exchange F₁ ↔ F₃', tip: 'look at the sign',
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
            txt: 'Two exchanges in a row', tip: 'the sign comes back a +1',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'cambiar', i: 1, j: 2, k: '1' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'cambiar', i: 0, j: 1, k: '1' });
              hist.push({ tipo: 'cambiar', i: 1, j: 2, k: '1' });
            }
          },
          {
            txt: 'Triangular one of order 4', tip: 'only with the harmless operation',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 5', tipo: 'sumar', i: 2, j: 1, k: '-2' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'sumar', i: 1, j: 0, k: '-2' });
              hist.push({ tipo: 'sumar', i: 3, j: 0, k: '-3' });
            }
          },
          {
            txt: 'Mixture of three', tip: 'sign and factor at the same time',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 1, j: 2, k: '2' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'cambiar', i: 0, j: 1, k: '1' });
              hist.push({ tipo: 'multiplicar', i: 0, j: 1, k: '2' });
              hist.push({ tipo: 'sumar', i: 2, j: 0, k: '-1' });
            }
          },
          {
            txt: 'Illegal Movement (k = 0)', tip: 'the applet warns you',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 1, j: 2, k: '0' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'multiplicar', i: 0, j: 1, k: '0' }); }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'the Matrix', 5);
        if (A.f < 2) {
          throw Error('Write an matrix of order 2, 3, 4, or 5. With a single number there are no rows ' +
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
        h += parrafo('Determinant of departure: ' + K('|A| = ' + FT(sim.detOriginal)) +
          '. From here, each transformation you apply is recorded with its effect ' +
          'on the determinant.');

        /* avisos: solo el del último movimiento, nunca acumulados */
        var lista = [];
        var ultimo = sim.pasos[sim.pasos.length - 1];
        if (ultimo && !ultimo.ok) lista.push(ultimo.error);
        if (descartados > 0) {
          lista.push('I have discarded ' + descartados + ' movement(s) of the history because ' +
            'named rows that do not exist in an matrix of ' + n + '. Press Restart Yes ' +
            'you want to start clean.');
        }
        h += avisos(lista);

        h += titulo('Your Transformations (' + sim.pasos.filter(function (p) { return p.ok; }).length + ')');
        var nOk = 0;
        sim.pasos.forEach(function (p) {
          if (!p.ok) return;
          nOk++;
          var etiquetaEfecto = p.efecto === 'signo'
            ? '<p class="detd-mal">The effect: the determinant <b> changes sign </b>.</p>'
            : (p.efecto === 'factor'
              ? '<p class="detd-mal">The effect: the determinant <b> is multiplied </b>.</p>'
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
          h += parrafo('You haven\'t applied any valid transformations yet. A first movement ' +
            'typical is ' + K('F_2 \\to F_2 - 2F_1') + ': choose <b>Fi → Fi + k·Fj</b>, write ' +
            'Fi = 2, Fj = 1 and k = −2, and press <b>Apply transformation</b>.');
        }

        h += titulo('The Bookmark');
        h += caja('Current Matrix', cap().matTex(sim.matriz));
        h += S.tabla(['Concept', 'Value', 'Where it comes from'], [
          ['Original Determinant', K(FT(sim.detOriginal)), 'of the matrix you wrote'],
          ['Row swaps',
            K(String(sim.pasos.filter(function (p) { return p.ok && p.tipo === 'cambiar'; }).length)),
            'each multiply by ' + K('-1')],
          ['Cumulative sign', K(sim.signo > 0 ? '+1' : '-1'), K('(-1)^{\\text{exchanges}}')],
          ['Cumulative factor', K(FT(sim.factor)), 'product of K\'s ' + K('F_i \\to kF_i')],
          ['Total coefficient', K(FT(sim.coef)), 'sign by factor'],
          ['Current Determinant', K(FT(sim.detActual)), K('\\text{coefficient}\\cdot|A|')]
        ]);
        h += caja('The relationship, in one line',
          '|A_{\\text{current}}| = ' + S.parNegTex(FT(sim.coef)) + '\\cdot |A| = ' +
          S.parNegTex(FT(sim.coef)) + '\\cdot' + S.parNegTex(FT(sim.detOriginal)) + ' = ' +
          FT(sim.detActual));
        h += caja('And vice versa, to recover the original',
          '|A| = \\dfrac{|A_{\\text{current}}|}{' + FT(sim.coef) + '} = ' + FT(sim.detOriginal));

        h += figRelacion(A, sim.matriz, sim);

        if (sim.ok) {
          h += bien('The account squares: the current determinant is exactly the original ' +
            'multiplied by the cumulative coefficient.');
        } else {
          h += mal('Something is missing in the follow-up. Press <b>Restart</b> and notify the teacher.');
        }

        if (igF(sim.coef, F1())) {
          h += bien('<b>Coefficient 1:</b> everything you\'ve done leaves the determinant intact. That ' +
            'it only happens if you have limited yourself to ' + K('F_i \\to F_i + kF_j') + ' (Or if the signs and ' +
            'factors have been fairly compensated).');
        } else {
          h += aviso('<b>Coefficient ' + K(FT(sim.coef)) + ':</b> the determinant of the matrix ' +
            'current <b>it is no longer</b> of the original. If you are calculating a determinant by doing ' +
            'zeros, you have to undo that coefficient at the end; so in the method only ' +
            K('F_i \\to F_i + kF_j') + ', which leaves it at 1.');
        }

        h += S.kvs([
          'orden = <b>' + n + '</b>',
          'transformations válidas = <b>' + nOk + '</b>',
          'signo acumulado = <b>' + (sim.signo > 0 ? '+1' : '\u22121') + '</b>',
          'factor acumulado = <b>' + NT(sim.factor) + '</b>',
          '|original| = <b>' + NT(sim.detOriginal) + '</b>',
          '|actual| = <b>' + NT(sim.detActual) + '</b>'
        ]);
        h += parrafo('<b>The warning to memorize.</b> Of the three elementary operations, ' +
          'only ' + K('F_i \\to F_i + kF_j') + ' retain the determinant. ' +
          K('F_i \\leftrightarrow F_j') + ' it changes the sign and ' + K('F_i \\to kF_i') +
          ' multiply it by ' + K('k') + ' (hence ' + K('|kA| = k^n|A|') + 'because it is ' +
          'multiplying them ' + K('n') + ' lines). In Gauss the three are used without fear, because the ' +
          'and each does not change; each one leaves its mark.');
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
