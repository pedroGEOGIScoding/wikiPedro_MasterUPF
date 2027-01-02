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
      console.error('determinants det-applets-d.js necessita det-applets.js carregat abans.');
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
      throw Error('No s\'han carregat les capes d\'àlgebra del tema ' +
        '(det-applets-alg.js i det-applets-det.js). Torna a carregar la pàgina; si l\'avís segueix, ' +
        'avisa al professor.');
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

  var EJEMPLO = 'Escriu la matriu per files: <code>2 1 3; 1 0 2; 3 2 1</code> ' +
    '(o una fila per línia). Valen enters (<code>-2</code>), decimals amb coma ' +
    '(<code>0,5</code>) i fraccions (<code>1/2</code>).';

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. */
  function safe(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detd-err">No hi ha res a mostrar encara: revisa les dades que ' +
            'has escrit. ' + (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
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
  function pista(html) { return '<p class="detd-pista"><b>Pista:</b> ' + html + '</p>'; }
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
    etiqueta = etiqueta || 'la matriu';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Escriu ' + etiqueta + ' per files, separant els elements amb espais i les ' +
        'files amb «;» o amb un salt de línia. Per exemple: 2 1 3; 1 0 2; 3 2 1. També valen ' +
        'els decimals amb coma (0,5) i les fraccions (1/2).');
    }
    var A = cap().parseMat(s);
    if (maxN && (A.f > maxN || A.c > maxN)) {
      throw Error('Aquest applet treballa amb matrius d\'ordre ' + maxN + ' com a màxim i has ' +
        'escrit una de ' + A.f + '×' + A.c + '. Suprimeix alguna fila o alguna columna: així la matriu ' +
        'es veu gran i llegible en pantalla.');
    }
    return A;
  }

  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 5);
    if (A.f !== A.c) {
      throw Error('Només les matrius QUADRADES tenen determinant, i ' + etiqueta + ' és de ' +
        A.f + '×' + A.c + '. El determinant es defineix per a matrius amb tantes files com ' +
        'columnes: escriu una fila més o una columna menys. Per exemple: 2 1 3; 1 0 2; 3 2 1.');
    }
    return A;
  }

  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, Math.max(5, n));
    if (A.f !== n) {
      throw Error('Aquest applet necessita ' + etiqueta + ' d\'ordre ' + n + ' i has escrit una d\'' +
        'ordre ' + A.f + '. Escriu ' + n + ' files amb ' + n + ' elements cadascuna, per exemple ' +
        (n === 4 ? '2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1' : '2 1 3; 1 0 2; 3 2 1') + '.');
    }
    return A;
  }

  /* Orden 3, 4 o 5: los tres que tienen sentido para hacer ceros. */
  function leeOrden345(txtIn, etiqueta) {
    var A = leeCuadrada(txtIn, etiqueta, 5);
    if (A.f < 3) {
      throw Error('Escriu una matriu d\'ordre 3, 4 o 5. Un determinant d\'ordre ' + A.f +
        ' es resol de cap i no fa falta fer zeros: per a l\'ordre 2 n\'hi ha prou amb ' +
        'a₁₁·a₂₂ − a₁₂·a₂₁. Prova amb 2 1 3; 1 0 2; 3 2 1.');
    }
    return A;
  }

  /* Entero de un campo numérico, con aviso propio. */
  function leeEnt(v, etiqueta, min, max) {
    var n = parseInt(String(v), 10);
    if (!isFinite(n)) {
      throw Error('Revisa ' + etiqueta + ': ha de ser un nombre enter entre ' +
        min + ' i ' + max + ', i el que hi ha escrit no és un nombre.');
    }
    if (n < min || n > max) {
      throw Error('Revisa ' + etiqueta + ': el nombre ha d\'estar entre ' + min + ' i ' + max +
        ', i has escrit ' + n + '. Recorda que les files i columnes es numeren des d\'1.');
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

    b += S.txt(W / 2, 34, 'Cascada del determinant d\'ordre 4', {
      size: 22, weight: '700', fill: COL.azulOsc
    });
    b += S.txt(W / 2, 62,
      'Nivell ' + nivel + ' de 4   ·   desenvolupament per la ' + (esFila ? 'fila ' : 'columna ') + i1,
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
    b += S.txt(x0 - 14, y0 + d0.h / 2, 'ordre 4', {
      size: 17, weight: '700', fill: COL.azulOsc, anchor: 'end'
    });
    b += S.txt(x0 + d0.w + 14, y0 + d0.h / 2,
      (esFila ? 'fila ' : 'columna ') + i1 + ': ' + plural(D.ceros, 'zero', 'zeros'), {
        size: 17, weight: '700', fill: COL.naranja, anchor: 'start'
      });

    var yBase = y0 + d0.h;
    if (nivel < 2) {
      b += S.txt(W / 2, yBase + 58, 'Prem «Pas següent» per a partir-lo en quatre determinants d\'ordre 3',
        { size: 18, weight: '700', fill: COL.morado });
      return cierra(b, W, 'Cascada del determinant d\'ordre 4',
        'Cada nivell de la cascada és una crida més del desenvolupament pels adjunts.');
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
        sg + ' ' + NT(t.elem) + ' · (ordre 3)', {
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
          b += S.txt(xh + mh.w / 2, yPie + 52, 'no fa falta:', { size: 16, weight: '700', fill: COL.gris });
          b += S.txt(xh + mh.w / 2, yPie + 74, 'el factor és 0', { size: 16, weight: '700', fill: COL.gris });
        } else {
          b += S.txt(xh + mh.w / 2, yPie + 52, 'Sarrus = ' + NT(t.menor),
            { size: 17, weight: '700', fill: COL.verde });
          b += S.txt(xh + mh.w / 2, yPie + 76,
            'producte = ' + NT(t.producto), { size: 17, weight: '700', fill: COL.morado });
        }
      }
    });

    if (nivel >= 4) {
      var yT = S.altoDibujado(b) + 34;
      var textoSuma = D.terminos.map(function (t) { return NT(t.producto); });
      b += S.rect(160, yT - 26, W - 320, 62, '#eef7ee', COL.verde, { r: 10, sw: 2 });
      b += S.txt(W / 2, yT + 2, S.sumandosTxt(textoSuma) + ' = ' + NT(total),
        { size: 21, weight: '700', fill: COL.verde });
      b += S.txt(W / 2, yT + 26, 'determinant d\'ordre 4', { size: 16, weight: '700', fill: COL.gris });
    }
    return cierra(b, W, 'Cascada del determinant d\'ordre 4',
      'Cada nivell de la cascada és una crida més del desenvolupament pels adjunts: ' +
      'l\'ordre 4 es converteix en quatre determinants d\'ordre 3 i cadascun d\'ells es ' +
      'resol amb la regla de Sarrus.');
  }

  R.orden4 = function (node) {
    var nivel = 1;
    function reinicia() { nivel = 1; }

    return S.shell(node, 'Determinant d\'ordre 4 pas a pas',
      'La regla de Sarrus <b>només val per a l\'ordre 3</b>. Un determinant d\'ordre 4 es calcula ' +
      'desenvolupant-lo pels adjunts d\'una línia: es converteix en <b>quatre determinants d\'' +
      'ordre 3</b>, i cadascun d\'aquests ja es resol per Sarrus. Escriu una matriu <b>d\'ordre 4</b> ' +
      'per files: <code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (o una fila per línia). Valen ' +
      'fraccions: <code>1/2 3 0 1; 0 -2 1 1; 1 1 1 0; 2 0 1 1</code>. Amb <b>Pas següent</b> ' +
      'la cascada es descobreix nivell a nivell; amb <b>Veure tot</b> apareix completa.',
      [
        {
          id: 'A', label: 'Matriu d\'ordre 4 (una fila per línia)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        {
          id: 'linea', label: 'Línia de desenvolupament', type: 'select', value: 'mejor', ancho: '14rem',
          options: [
            { value: 'mejor', label: 'la millor (més zeros)' },
            { value: 'f1', label: 'fila 1' },
            { value: 'f2', label: 'fila 2' },
            { value: 'f3', label: 'fila 3' },
            { value: 'f4', label: 'fila 4' },
            { value: 'c1', label: 'columna 1' },
            { value: 'c2', label: 'columna 2' },
            { value: 'c3', label: 'columna 3' },
            { value: 'c4', label: 'columna 4' }
          ]
        },
        {
          id: 'siguiente', label: 'Pas següent', type: 'button',
          click: function () { nivel = Math.min(4, nivel + 1); }
        },
        { id: 'todo', label: 'Visualitza-ho tot', type: 'button', click: function () { nivel = 4; } },
        { id: 'reinicia', label: 'Torna a començar', type: 'button', click: reinicia },
        chips([
          {
            txt: 'Clàssic sense zeros', tip: 'els quatre menors cal calcular-los',
            set: { A: '2 1 3 1\n1 2 2 4\n3 2 1 2\n1 1 1 1', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Amb una fila de tres zeros', tip: 'la millor línia deixa un sol menor',
            set: { A: '1 2 3 4\n0 0 5 0\n2 1 0 3\n1 1 2 2', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Triangular superior', tip: 'el determinant és el producte de la diagonal',
            set: { A: '2 5 1 3\n0 3 4 1\n0 0 -1 2\n0 0 0 4', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Determinant nul (F₄ = F₁ + F₂)', tip: 'una fila és combinació de les altres',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 2', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Amb fraccions', tip: 'l\'aritmètica continua sent exacta',
            set: { A: '1/2 3 0 1\n0 -2 1 1\n1 1 1 0\n2 0 1 1', linea: 'mejor' }, extra: reinicia
          },
          {
            txt: 'Pitjor elecció: fila 1', tip: 'compara el treball amb el de la millor línia',
            set: { A: '1 2 3 4\n0 0 5 0\n2 1 0 3\n1 1 2 2', linea: 'f1' }, extra: reinicia
          },
          {
            txt: 'Per la columna 1', tip: 'dona el mateix desenvolupar per files o per columnes',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', linea: 'c1' }, extra: reinicia
          },
          {
            txt: 'Identitat d\'ordre 4', tip: 'val 1, i la cascada ho ensenya',
            set: { A: '1 0 0 0\n0 1 0 0\n0 0 1 0\n0 0 0 1', linea: 'mejor' }, extra: reinicia
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden(v.A, 'la matriu', 4);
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

        var h = caja('Determinant de partida, d\'ordre 4', cap().detTex(A));

        h += titulo('Nivell 1 · triar la línia del desenvolupament');
        h += parrafo(S.esc(ML.descripcion) + ' Aquí es desenvolupa per la <b>' + D.tipo + ' ' +
          D.indice1 + '</b>, que té <b>' + D.ceros + '</b> ' +
          (D.ceros === 1 ? 'zero' : 'zeros') + ': cada zero estalvia un ' +
          'determinant d\'ordre 3 enter, perquè el seu sumand val 0.');
        h += caja('La línia triada, ressaltada',
          cap().matTex(A, { marca: D.terminos.map(function (t) { return [t.i, t.j]; }) }));
        if (D.ceros < ML.ceros) {
          h += aviso('La <b>' + ML.tipo + ' ' + ML.indice1 + '</b> té ' +
            plural(ML.ceros, 'zero', 'zeros') +
            ', més que la que has triat: per aquí sortirien menys càlculs. El resultat ' +
            'és el mateix per qualsevol de les vuit línies, però el treball no.');
        }

        h += titulo('Nivell 2 · partir-lo en quatre determinants d\'ordre 3');
        h += parrafo('El determinant és la suma dels productes dels elements de la línia ' +
          'triada pels seus adjunts: ' + K('|A| = \\sum a_{ij}\\cdot A_{ij}') + ', i cada adjunt ' +
          'és ' + K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + ', ' + K('\\alpha_{ij}') +
          ' un determinant d\'<b>ordre 3</b>. Aquí està la recursió: l\'ordre 4 es recolza en l\'ordre 3.');
        h += caja('Desenvolupament plantejat', D.tex);

        if (nivel >= 2) {
          D.terminos.forEach(function (t, k2) {
            var cuerpo = '<p>' + S.esc('Terme ' + (k2 + 1) + ': element a' + t.i1 + t.j1 +
              ' val ' + NT(t.elem) + ' i el seu signe és ' + (t.signo > 0 ? '+' : '\u2212') +
              ' perquè ' + t.i1 + ' + ' + t.j1 + ' = ' + (t.i1 + t.j1) +
              (t.signo > 0 ? ' és parell.' : ' és senar.')) + '</p>';
            if (cero(t.elem)) {
              cuerpo += '<p class="detd-bien">L\'element val 0, així que aquest sumand és 0 ' +
                '<b>sense calcular el menor</b>: per això convé la línia amb més zeros.</p>';
            } else {
              cuerpo += '<div class="detd-caja">' + KD('\\alpha_{' + t.i1 + t.j1 + '} = ' +
                cap().detTex(t.menorMat)) + '</div>';
              if (nivel >= 3) {
                var sr = cap().sarrus(t.menorMat);
                cuerpo += '<p>Per la regla de Sarrus (els tres productes de les diagonals ' +
                  'principals menys els tres de les secundàries):</p>';
                cuerpo += op(sr.tex);
                cuerpo += '<p>' + S.esc('Menor complementari α' + t.i1 + t.j1 + ' = ' +
                  NT(t.menor) + ', adjunt A' + t.i1 + t.j1 + ' = ' + NT(t.adjunto) +
                  ', i el sumand val ' + NT(t.elem) + ' · ' + PT(t.adjunto) + ' = ' +
                  NT(t.producto) + '.') + '</p>';
              }
            }
            h += S.paso(String(k2 + 1), cuerpo, cero(t.elem) ? 'detd-paso0' : '');
          });
        } else {
          h += pista('prem <b>Pas següent</b> per a veure els quatre determinants d\'ordre 3.');
        }

        if (nivel >= 3) {
          h += titulo('Nivell 3 · resoldre cada ordre 3 per Sarrus');
          h += parrafo('Cadascun dels quatre menors és un determinant d\'ordre 3, i aquí ja ' +
            'serveix la regla de Sarrus. Fixa\'t que els menors d\'una mateixa línia s\'assemblen: ' +
            'tots surten de ratllar la mateixa ' + (D.tipo === 'fila' ? 'fila' : 'columna') + '.');
          h += S.tabla(['Sumand', 'Element', 'Signe', 'Menor d\'ordre 3', 'Adjunt', 'Producte'],
            D.terminos.map(function (t) {
              return [
                K('a_{' + t.i1 + t.j1 + '}\\cdot A_{' + t.i1 + t.j1 + '}'),
                K(FT(t.elem)),
                t.signo > 0 ? '+' : '\u2212',
                cero(t.elem) ? 'no fa falta' : K(FT(t.menor)),
                cero(t.elem) ? '\u2014' : K(FT(t.adjunto)),
                K(FT(t.producto))
              ];
            }));
        }

        if (nivel >= 4) {
          h += titulo('Nivell 4 · sumar els quatre sumands');
          h += caja('Resultat', D.terminos.map(function (t) {
            return FT(t.producto);
          }).reduce(function (a2, b2) { return a2 + ' + ' + S.parNegTex(b2); }) + ' = ' + FT(total));
          h += S.resultado(K('|A| = ' + FT(total)), 'determinant d\'ordre 4');
          h += bien('Comprovació: el motor calcula el mateix determinant per qualsevol de les ' +
            'vuit línies i pel mètode de fer zeros. El resultat <b>no depèn</b> del camí.');
        }

        h += figCascada4(D, null, nivel, total);

        h += S.kvs([
          'nivell visible = <b>' + nivel + ' de 4</b>',
          'línia = <b>' + D.tipo + ' ' + D.indice1 + '</b>',
          'zeros de la línia = <b>' + D.ceros + '</b>',
          'menors d\'ordre 3 per calcular = <b>' + (4 - D.ceros) + '</b>',
          '|A| = <b>' + NT(total) + '</b>'
        ]);
        if (nivel < 4) {
          h += pista('vas pel nivell ' + nivel + '. Fes clic a <b>Pas següent</b> ' +
            plural(4 - nivel, 'vegada', 'vegades') + ' més, o <b>Veure tot</b>.');
        } else {
          h += parrafo('<b>Per a l\'examen.</b> S\'escriu el desenvolupament per la línia triada ' +
            'indicant el signe de cada adjunt, es resol cada menor d\'ordre 3 per Sarrus i se ' +
            'suma. I abans de començar es mira si convé <b>fer zeros</b>: amb tres zeros en una ' +
            'columna, l\'ordre 4 es redueix a un únic determinant d\'ordre 3.');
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
    var titulo2 = 'Arbre de la recursió d\'un determinant d\'ordre ' + n;
    var subT = 'cada determinant d\'ordre m es parteix en m determinants d\'ordre m − 1';
    var necesario = Math.max(anchoTxt(titulo2, 22, true), anchoTxt(subT, 17, true));
    niveles.forEach(function (nv) {
      necesario = Math.max(necesario, anchoTxt('Nivell ' + nv.nivel + '  \u00b7  ' + nv.nodos +
        ' determinant' + (nv.nodos === 1 ? '' : 's') + ' d\'ordre ' + nv.orden, 18, true));
      if (nv.nodos > 8) {
        necesario = Math.max(necesario, anchoTxt(nv.nodos + ' determinants d\'ordre ' +
          nv.orden + '  (nivell dibuixat de forma agregada)', 19, true) + 40);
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
      var etiqueta = 'Nivell ' + nv.nivel + '  \u00b7  ' + nv.nodos + ' determinant' +
        (nv.nodos === 1 ? '' : 's') + ' d\'ordre ' + nv.orden;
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
            'ordre ' + nv.orden, { size: 18, weight: '700', fill: COL.texto });
        }
        geo.push({ tipo: 'cajas', xs: xs, y: yCaja, h: hCaja });
      } else {
        b += S.rect(xIzq, yCaja, anchoUtil, hCaja, '#fff6e5', COL.naranja, { r: 8, sw: 2 });
        b += S.txt(W / 2, yCaja + hCaja / 2 + 7,
          nv.nodos + ' determinants d\'ordre ' + nv.orden + '  (nivell dibuixat de forma agregada)',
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

    var pie = 'L\'últim nivell és d\'ordre 2: aquí la recursió es deté perquè aquest ' +
      'determinant es resol amb a₁₁·a₂₂ − a₁₂·a₂₁.';
    return cierra(conect + b, W, 'Arbre de la recursió del desenvolupament per adjunts', pie);
  }

  R.recursivo = function (node) {
    return S.shell(node, 'L\'arbre de la recursió',
      'Desenvolupar pels adjunts és un mètode <b>recursiu</b>: per a un determinant d\'ordre ' +
      K('n') + ' cal calcular ' + K('n') + ' determinants d\'ordre ' + K('n-1') + ', i cadascun ' +
      'd\'ells torna a partir-se, fins a arribar a l\'ordre 2, que es resol de cap. Tria l\'ordre ' +
      'amb el control lliscant (de 2 a 5) i mira quants nodes apareixen en cada nivell. No hi ha ' +
      'matriu per escriure: aquest applet compta <b>treball</b>, no nombres. Si vols calcular un ' +
      'determinant concret d\'ordre 4, usa l\'applet de la cascada i escriu allí la teva matriu, ' +
      'per exemple <code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code>.',
      [
        { id: 'n', label: 'Ordre n del determinant', type: 'range', min: 2, max: 5, value: 4, ancho: '17rem' },
        {
          id: 'ver', label: 'Visualitza el detall dels nivells', type: 'check', value: true, ancho: '14rem'
        },
        chips([
          { txt: 'Ordre 2 · el cas base', tip: 'la recursió ni comença', set: { n: 2, ver: true } },
          { txt: 'Ordre 3 · tres menors', tip: 'o directament Sarrus', set: { n: 3, ver: true } },
          { txt: 'Ordre 4 · dotze menors', tip: 'el cas de l\'examen', set: { n: 4, ver: true } },
          { txt: 'Ordre 5 · seixanta menors', tip: 'nivells agregats', set: { n: 5, ver: true } },
          { txt: 'Només el dibuix', tip: 'sense la taula de detall', set: { n: 5, ver: false } }
        ])
      ],
      safe(function (v) {
        var n = leeEnt(v.n, 'l\'ordre n', 2, 5);
        var niveles = nodosRecursion(n);
        var hojas = niveles[niveles.length - 1].nodos;

        var h = parrafo('Un determinant d\'ordre <b>' + n + '</b> es desenvolupa per una línia de ' +
          n + ' elements, així que es parteix en <b>' + n + '</b> determinants d\'ordre ' + (n - 1) +
          '. Cadascun d\'aquests es parteix en ' + (n - 1) + ' d\'ordre ' + (n - 2) + ', i així fins a l\'' +
          'ordre 2.' + (n === 2 ? ' Amb ' + K('n = 2') + ' no hi ha res a partir: és el cas basi.' : ''));

        h += figArbol(n, niveles);

        if (v.ver) {
          h += titulo('Quants nodes hi ha en cada nivell');
          h += S.tabla(['Nivell', 'Ordre dels determinants', 'Quants hi ha', 'Com surt aquest nombre'],
            niveles.map(function (nv) {
              var como;
              if (nv.nivel === 0) como = 'el determinant de partida';
              else if (nv.nivel === 1) como = K(String(n)) + ' menors del primer desenvolupament';
              else {
                var f = [];
                var t;
                for (t = 0; t < nv.nivel; t++) f.push(String(n - t));
                como = K(f.join(' \\cdot ')) + ' = ' + K(String(nv.nodos));
              }
              return [K(String(nv.nivel)), K(String(nv.orden)), K(String(nv.nodos)), como];
            }));
          h += parrafo('L\'últim nivell té <b>' + hojas + '</b> ' + (hojas === 1 ? 'determinant' : 'determinants') +
            ' d\'ordre 2. Cadascun aporta dos productes, així que en total surten ' +
            K('2 \\cdot ' + hojas + ' = ' + (2 * hojas)) + ' productes: exactament els ' +
            K(n + '! = ' + factorial(n)) + ' sumands de la definició general.');
        }

        h += S.kvs([
          'ordre = <b>' + n + '</b>',
          'nivells = <b>' + niveles.length + '</b>',
          'determinants d\'ordre 2 al final = <b>' + hojas + '</b>',
          'n! = <b>' + factorial(n) + '</b>'
        ]);

        if (n >= 5) {
          h += aviso('Amb ' + K('n = 5') + ' el nivell d\'ordre 3 ja té <b>20</b> nodes i el d\'' +
            'ordre 2 té <b>60</b>: dibuixar-los un a un no cap en la pantalla ni es llegeix, així que ' +
            'aquests nivells es representen <b>de forma agregada</b>, amb el seu recompte escrit dins de ' +
            'la banda. La conclusió pràctica és la de l\'apartat següent: abans ' +
            '<b>fes zeros</b>.');
        }
        h += parrafo('<b>Idea clau.</b> L\'arbre creix com el factorial. Cada zero que aconsegueixis a ' +
          'la línia del desenvolupament <b>poda una branca sencera</b>: si en una columna només queda un element no nul, dels' +
          ' ' + n + ' fills del primer nivell només en sobreviu un.');
        return h;
      }, 'Mou el control lliscant entre 2 i 5. Aquest applet no necessita que escriguis cap matriu.'));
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
    { clave: 'def', nombre: 'Definició general', col: COL.rojo, f: costeDefinicion },
    { clave: 'adj', nombre: 'Adjunts sense zeros', col: COL.naranja, f: costeAdjuntos },
    { clave: 'cer', nombre: 'Adjunts després de fer zeros', col: COL.verde, f: costeCeros }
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

    b += S.txt(W / 2, 34, 'Multiplicacions necessàries segons el mètode',
      { size: 22, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 62, log
      ? 'escala logarítmica: cada franja val deu vegades més que l\'anterior'
      : 'escala normal: la barra de la definició general es menja el dibuix',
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
    b += S.txt(xEje - 14, yTop - 26, 'operacions', { size: 16, weight: '700', fill: COL.gris, anchor: 'end' });

    /* leyenda dentro del lienzo, en una banda propia */
    var yLeg = yBase + 62;
    var xLeg = xEje;
    METODOS.forEach(function (mm) {
      b += S.rect(xLeg, yLeg - 14, 22, 22, mm.col, 'none', { r: 4 });
      b += S.txt(xLeg + 30, yLeg + 4, mm.nombre, { size: 17, weight: '700', fill: COL.texto, anchor: 'start' });
      xLeg += 38 + mm.nombre.length * 9.6;
    });

    return cierra(b, W, 'Cost de calcular un determinant segons el mètode',
      'Cada barra compta les multiplicacions (i divisions) de dos factors que cal fer. ' +
      'Les xifres exactes estan escrites damunt de cada barra.');
  }

  R.coste = function (node) {
    return S.shell(node, 'El cost de calcular',
      'Els tres camins per a calcular un determinant donen <b>el mateix nombre</b>, però no costen el ' +
      'mateix. Aquí es compten les multiplicacions necessàries amb cada mètode per a ' + K('n') +
      ' de 2 a 6: la <b>definició general</b> (' + K('n!') + ' sumands de ' + K('n') + ' factors), ' +
      'el <b>desenvolupament per adjunts</b> sense cap zero i el <b>desenvolupament després de fer zeros</b>. ' +
      'No cal escriure cap matriu: tria el tram d\'ordres i l\'escala. Si vols veure el ' +
      'mètode barat en acció, escriu la teva matriu en l\'applet de fer zeros, per exemple ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code>.',
      [
        { id: 'desde', label: 'Des de n =', type: 'number', min: 2, max: 5, value: 2, ancho: '8rem' },
        { id: 'hasta', label: 'Fins a n =', type: 'number', min: 3, max: 6, value: 6, ancho: '8rem' },
        { id: 'log', label: 'Escala logarítmica', type: 'check', value: true, ancho: '12rem' },
        chips([
          { txt: 'Tot el tram · escala logarítmica', tip: 'de 2 a 6', set: { desde: 2, hasta: 6, log: true } },
          { txt: 'Tot el tram · escala normal', tip: 'així es veu el salt factorial', set: { desde: 2, hasta: 6, log: false } },
          { txt: 'Només 4 i 5', tip: 'els ordres del tema', set: { desde: 4, hasta: 5, log: false } },
          { txt: 'Del 3 al 6', tip: 'des de Sarrus fins a l\'impracticable', set: { desde: 3, hasta: 6, log: true } },
          { txt: 'El salt del 5 al 6', tip: 'el factorial es dispara', set: { desde: 5, hasta: 6, log: false } }
        ])
      ],
      safe(function (v) {
        var desde = leeEnt(v.desde, 'l\'ordre inicial', 2, 5);
        var hasta = leeEnt(v.hasta, 'l\'ordre final', 3, 6);
        if (hasta <= desde) {
          throw Error('L\'ordre final (' + hasta + ') ha de ser major que l\'inicial (' + desde +
            '). Prova amb «des de 2» i «fins a 6».');
        }
        var log = !!v.log;

        var h = parrafo('La <b>definició general</b> diu que un determinant d\'ordre ' + K('n') +
          ' és la suma de ' + K('n!') + ' sumands, i cada sumand és un producte de ' + K('n') +
          ' elements: un de cada fila i un de cada columna. Això són ' + K('n!\\cdot(n-1)') +
          ' multiplicacions. El <b>desenvolupament per adjunts</b> reaprofita càlculs, però segueix ' +
          'sent recursiu. I si abans de desenvolupar es <b>fan zeros</b>, cada ordre baixa ' +
          'amb un únic menor.');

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
              K(String(Math.round(10 * cd / cc) / 10).replace('.', '{,}') + '\\times')
            ],
            clase: n >= 5 ? 'detd-paso-mal' : ''
          });
        }
        h += titulo('Taula de costos');
        h += S.tabla(['Ordre n', 'Sumands de la definició (n!)',
          'Definició: multiplicacions', 'Adjunts sense zeros', 'Després de fer zeros',
          'Quant estalvia fer zeros'], filas);

        h += figCoste(desde, hasta, log);
        h += S.leyenda(METODOS.map(function (mm) { return [mm.col, mm.nombre]; }));

        var n6 = 6;
        h += titulo('Per què en la pràctica sempre es fan zeros primer');
        h += S.paso(1, 'Amb la <b>definició general</b>, un determinant d\'ordre 6 són ' +
          K('6! = 720') + ' sumands de 6 factors: ' + K(String(costeDefinicion(n6))) +
          ' multiplicacions i 719 sumes. A mà és inviable, i ni tan sols cap en una fulla.');
        h += S.paso(2, 'Amb el <b>desenvolupament per adjunts sense zeros</b> la tasca baixa, però segueix ' +
          'creixent com el factorial: ' + K(String(costeAdjuntos(n6))) + ' multiplicacions en ' +
          'ordre 6, perquè cada nivell de l\'arbre multiplica el nombre de nodes.');
        h += S.paso(3, 'Si abans es <b>fan zeros</b> en una columna amb ' + K('F_i \\to F_i + kF_j') +
          ', el desenvolupament per aquesta columna deixa <b>un sol sumand</b>: l\'ordre baixa d\'un en un ' +
          'sense obrir branques. El cost passa a créixer com ' + K('n^3') + ', no com ' + K('n!') + ': ' +
          'només ' + K(String(costeCeros(n6))) + ' operacions en ordre 6.', 'ap-paso-clave');
        h += S.paso(4, 'I hi ha un premi extra: ' + K('F_i \\to F_i + kF_j') + ' <b>no canvia el valor ' +
          'del determinant</b>, així que no cal arrossegar cap factor ni cap signe. Per això ' +
          'és l\'operació reina del mètode.', 'ap-paso-clave');

        h += S.kvs([
          'tram = <b>n de ' + desde + ' a ' + hasta + '</b>',
          'escala = <b>' + (log ? 'logarítmica' : 'normal') + '</b>',
          'definició en n = ' + hasta + ': <b>' + costeDefinicion(hasta) + '</b>',
          'adjunts en n = ' + hasta + ': <b>' + costeAdjuntos(hasta) + '</b>',
          'fer zeros en n = ' + hasta + ': <b>' + costeCeros(hasta) + '</b>'
        ]);
        h += aviso('Ull amb la lectura de la gràfica: a <b>escala logarítmica</b> cada franja val ' +
          'deu vegades més que l\'anterior, així que una barra que sembla «només el doble» d\'alta pot ' +
          'valer cent vegades més. Canvia a escala normal per veure el salt de veritat.');
        h += parrafo('<b>Conclusió per a l\'examen.</b> Davant d\'un determinant d\'ordre 4 o 5, primer ' +
          'es mira si hi ha zeros o si alguna propietat l\'anul·la; si no, es busca un pivot igual a ' +
          K('1') + ' o ' + K('-1') + ', es fan zeros en la seva columna i es desenvolupa per ella. ' +
          'Desenvolupar «a la brava» per una fila sense zeros és multiplicar el treball per ' +
          K(String(Math.round(costeAdjuntos(hasta) / costeCeros(hasta)))) + ' en ordre ' + hasta + '.');
        return h;
      }, 'Tria dos ordres entre 2 i 6, amb «fins a» major que «des de».'));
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
    inicio: 'la matriu de partida',
    pivote: 'elecció del pivot',
    factor: 'traiem factor comú de la fila del pivot',
    ceros: 'un zero més en la columna del pivot',
    desarrollo: 'desenvolupament per la columna del pivot',
    final: 'el determinant d\'ordre 2 que queda',
    nulo: 'la matriu s\'ha quedat de zeros'
  };

  R.hacerCeros = function (node) {
    var visible = 1;
    function reinicia() { visible = 1; }

    return S.shell(node, 'Mètode de fer zeros',
      'La propietat clau és aquesta: <b>' + K('F_i \\to F_i + kF_j') + ' no canvia el valor del ' +
      'determinant</b>. Es tria un <b>pivot</b> (millor si val ' + K('1') + ' o ' + K('-1') +
      '), es fan zeros en la resta de la seva columna i es desenvolupa per aquesta columna: queda un ' +
      '<b>únic sumand</b> i l\'ordre baixa en un. Escriu una matriu d\'ordre 3, 4 o 5 per files: ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (o una fila per línia). Valen decimals amb ' +
      'coma (<code>0,5</code>) i fraccions (<code>1/2</code>). Amb <b>Pas següent</b> avances d\'un en ' +
      'un i amb <b>Resol-ho tot</b> ho veus acabat.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        {
          id: 'figuras', label: 'Mostra la figura de cada pas', type: 'check', value: true, ancho: '14rem'
        },
        {
          id: 'siguiente', label: 'Pas següent', type: 'button',
          click: function () { visible = visible + 1; }
        },
        { id: 'todo', label: 'Resol-ho tot', type: 'button', click: function () { visible = 999; } },
        { id: 'reinicia', label: 'Torna a començar', type: 'button', click: reinicia },
        chips([
          {
            txt: 'Ordre 4 clàssic', tip: 'pivot 1 a la primera fila',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Ordre 3 senzill', tip: 'una sola ronda',
            set: { A: '2 1 3\n1 0 2\n3 2 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Ordre 4 sense cap 1', tip: 'cal treure factor comú',
            set: { A: '2 4 6 8\n4 2 8 6\n6 8 2 4\n8 6 4 3', figuras: true }, extra: reinicia
          },
          {
            txt: 'Ordre 5', tip: 'tres rondes de zeros',
            set: { A: '1 2 0 1 3\n0 1 1 2 1\n2 0 1 1 0\n1 1 2 0 1\n3 1 0 1 2', figuras: true },
            extra: reinicia
          },
          {
            txt: 'Determinant nul', tip: 'F₄ = F₁ + F₂',
            set: { A: '1 2 3 1\n2 1 0 1\n0 1 1 1\n3 3 3 2', figuras: true }, extra: reinicia
          },
          {
            txt: 'Amb fraccions', tip: 'l\'aritmètica continua exacta',
            set: { A: '1/2 3 0 1\n0 -2 1 1\n1 1 1 0\n2 0 1 1', figuras: true }, extra: reinicia
          },
          {
            txt: 'Triangular d\'ordre 4', tip: 'n\'hi ha prou amb la diagonal',
            set: { A: '2 5 1 3\n0 3 4 1\n0 0 -1 2\n0 0 0 4', figuras: true }, extra: reinicia
          },
          {
            txt: 'Sense figures (només passos)', tip: 'la llista escrita, més compacta',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', figuras: false }, extra: reinicia
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden345(v.A, 'la matriu');
        var res = cap().hacerCeros(A);
        var an = anotaPasos(res);
        var N = res.pasos.length;
        if (visible > N) visible = N;
        if (visible < 1) visible = 1;

        var h = caja('Determinant de partida, d\'ordre ' + A.f, cap().detTex(A));
        h += parrafo('El mètode té tres moviments i només tres: <b>triar el pivot</b>, ' +
          '<b>fer zeros</b> en la resta de la seva columna amb ' + K('F_i \\to F_i + kF_j') + ' i ' +
          '<b>desenvolupar</b> per aquesta columna, on ja només queda un element diferent de zero. ' +
          'Cada vegada que es repeteix, l\'ordre baixa en un.');

        var props = cap().detPropiedades(A);
        var anula = props.filter(function (o) { return o.anula; });
        if (anula.length) {
          h += aviso('Abans de fer un sol càlcul, fixa\'t: ' + S.esc(anula[0].descripcion) +
            ' Aquest determinant es pot donar per resolt <b>sense fer zeros</b>. Així i tot, el mètode ' +
            'de baix funciona i arriba al mateix nombre.');
        }

        var tri = props.filter(function (o) { return o.clave === 'triangular'; });
        if (tri.length && !anula.length) {
          h += aviso(S.esc(tri[0].descripcion) + ' No cal fer cap zero: els passos de sota només serveixen per comprovar-ho.');
        }

        h += titulo('Els passos, un a un (' + visible + ' de ' + N + ')');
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
            cuerpo += '<p class="detd-bien">Aquesta operació <b>no canvia</b> el valor del ' +
              'determinant: no cal arrossegar cap factor ni cap signe.</p>';
          }
          if (p.tipo === 'factor') {
            cuerpo += '<p class="detd-mal">Compte: treure factor comú d\'una fila <b>sí</b> que canvia ' +
              'el determinant. El factor ' + K(FT(p.factor)) + ' es queda fora multiplicant i cal ' +
              'recordar-se d\'ell al final.</p>';
          }
          if (p.tipo === 'desarrollo') {
            cuerpo += '<p>A la columna del pivot només queda un element diferent de zero, així que ' +
              'el desenvolupament per aquesta columna té <b>un únic sumand</b>: la resta es multiplica ' +
              'per 0. Això és tot el truc del mètode.</p>';
          }
          if (p.tipo === 'nulo') {
            cuerpo += '<p class="detd-mal">Una matriu amb una línia de zeros té determinant 0.</p>';
          }
          h += S.paso(String(idx + 1), cuerpo,
            p.tipo === 'inicio' ? 'detd-paso0'
              : (p.tipo === 'factor' ? 'detd-paso-mal' : 'detd-paso-ok'));

          if (v.figuras) {
            var anterior = a2.anterior;
            if (p.tipo === 'ceros' && anterior && anterior.matriz &&
              anterior.matriz.f === p.matriz.f) {
              h += figDosMat({
                titulo: 'Pas ' + (idx + 1) + ' \u00b7 ' + NOMBRE_PASO[p.tipo],
                sub: opTxt(p.fila + 1, p.filaPivote + 1, p.k) +
                  '   · pivot a la fila ' + (a2.pivote1 ? a2.pivote1[0] : '?') +
                  ', columna ' + (a2.pivote1 ? a2.pivote1[1] : '?'),
                izq: {
                  A: anterior.matriz, etq: 'abans', filaHi: p.fila,
                  marca: a2.pivote ? [a2.pivote] : [], colHi: a2.pivote ? a2.pivote[1] : null
                },
                der: {
                  A: p.matriz, etq: 'després', filaHi: p.fila,
                  marca: a2.pivote ? [a2.pivote] : [], colHi: a2.pivote ? a2.pivote[1] : null
                },
                opEtq: opTxt(p.fila + 1, p.filaPivote + 1, p.k),
                nota: 'el determinant NO canvia',
                pie: 'En groc, la fila que canvia; en vermell, el pivot; en blau, la columna ' +
                  'on estem fent zeros.'
              });
            } else {
              h += figDosMat({
                titulo: 'Pas ' + (idx + 1) + ' \u00b7 ' + (NOMBRE_PASO[p.tipo] || p.tipo),
                sub: p.tipo === 'factor'
                  ? 'surt fos el factor ' + NT(p.factor) + ': el determinant SÍ que canvia'
                  : (a2.pivote1 && (p.tipo === 'pivote')
                    ? 'pivot en la fila ' + a2.pivote1[0] + ', columna ' + a2.pivote1[1]
                    : 'ordre ' + p.matriz.f),
                izq: {
                  A: p.matriz, etq: 'ordre ' + p.matriz.f, filaHi: filaHi,
                  marca: marca, colHi: (p.tipo === 'pivote' && a2.pivote) ? a2.pivote[1] : null
                },
                der: null,
                nota: p.tipo === 'factor' ? 'factor ' + NT(p.factor) + ' fora' : null,
                notaCol: p.tipo === 'factor' ? COL.rojo : COL.verde,
                pie: 'En vermell, el pivot triat; en blau, la columna en la qual es fan els zeros.'
              });
            }
          }
        });

        if (visible < N) {
          h += pista((N - visible === 1 ? 'queda ' : 'queden ') +
            plural(N - visible, 'pas', 'passos') + '. Prem <b>Pas següent</b> o ' +
            '<b>Resol-ho tot</b>.');
        } else {
          h += titulo('Resultat');
          h += caja('Determinant comanda', cap().detTex(A) + ' = ' + FT(res.total));
          h += S.resultado(K('|A| = ' + FT(res.total)), 'pel mètode de fer zeros');
          if (!igF(res.factor, F1())) {
            h += aviso('Pel camí han sortit factors fora; el seu producte és ' +
              K(FT(res.factor)) + ', i el determinant d\'ordre 2 final val ' +
              K(FT(res.restante)) + ': ' + K(FT(res.factor) + '\\cdot' +
              S.parNegTex(FT(res.restante)) + ' = ' + FT(res.total)) + '.');
          }
          h += bien('El mateix nombre que surt desenvolupant per adjunts «a la brava», però amb ' +
            'moltíssimes menys operacions: aquí només hi ha hagut <b>' +
            res.pasos.filter(function (p) { return p.tipo === 'ceros'; }).length +
            '</b> operacions de fer zeros.');
        }

        h += S.kvs([
          'ordre = <b>' + A.f + '</b>',
          'passos totals = <b>' + N + '</b>',
          'passos vistos = <b>' + visible + '</b>',
          'operacions Fi → Fi + k·Fj = <b>' +
            res.pasos.filter(function (p) { return p.tipo === 'ceros'; }).length + '</b>',
          /* No es un recuento (un recuento no puede valer −1): es el
             factor que se ha ido acumulando fuera del determinante
             (auditoría: hacerCeros D3).                            */
          'factor acumulat fora = <b>' + NT(res.factor) + '</b>',
          '|A| = <b>' + NT(res.total) + '</b>'
        ]);
        h += parrafo('<b>Com s\'escriu en un examen.</b> Es copia el determinant, s\'indica cada ' +
          'operació damunt de la fletxa amb la notació ' + K('F_2 \\to F_2 - 3F_1') + ' (índexs ' +
          'des d\'1), s\'escriu la matriu resultant i, quan la columna del pivot només té un ' +
          'element, es desenvolupa per ella i es justifica el signe de l\'adjunt amb ' + K('(-1)^{i+j}') + '.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     6 · Tema 2.9 · elegir el pivote
     ================================================================== */

  /* Categoría de un elemento como pivote. */
  function categoriaPivote(f) {
    if (cero(f)) return { clave: 'cero', txt: 'val 0: no pot ser pivot', col: COL.gris, orden: 3 };
    if (esEnt(f) && (f.n === 1n || f.n === -1n)) {
      return { clave: 'uno', txt: 'És el millor pivot possible: no cal dividir', col: COL.verde, orden: 0 };
    }
    if (esEnt(f)) return { clave: 'entero', txt: 'És un enter diferent de ±1: caldrà treure\'l com a factor comú i poden aparèixer fraccions', col: COL.naranja, orden: 1 };
    return { clave: 'frac', txt: 'És una fracció: caldrà treure-la com a factor comú de la seva fila i no oblidar-la al final', col: COL.rojo, orden: 2 };
  }

  /* Figura del tablero de candidatos, con el elegido recuadrado. */
  function figCandidatos(A, sel, reco) {
    var W = 860, b = '';
    var size = 22, cw = anchoCelda(A, size, 62), ch = 52;
    var w = A.c * cw, x0 = Math.round((W - w) / 2), y0 = 118;

    b += S.txt(W / 2, 32, 'Cada posició, com a candidata a pivot',
      { size: 21, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 58, 'verd: val 1 o −1   ·   taronja: enter   ·   vermell: fracció   ' +
      '· gris: val 0', { size: 17, weight: '700', fill: COL.gris });
    b += S.txt(W / 2, 84, 'requadre morat gruixut: la teva elecció   ·   ' +
      'requadre blau discontinu per dins: la recomanada',
      { size: 16, weight: '700', fill: COL.morado });

    var i, j;
    for (j = 0; j < A.c; j++) {
      b += S.txt(x0 + (j + 0.5) * cw, y0 - 12, 'col. ' + (j + 1),
        { size: 16, weight: '700', fill: COL.gris });
    }
    for (i = 0; i < A.f; i++) {
      b += S.txt(x0 - 16, y0 + (i + 0.5) * ch + 7, 'fila ' + (i + 1),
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
    b += S.txt(W / 2, yPie, 'el teu pivot: fila ' + (sel[0] + 1) + ', columna ' + (sel[1] + 1) +
      '   · recomanat: fila ' + (reco[0] + 1) + ', columna ' + (reco[1] + 1),
      { size: 18, weight: '700', fill: COL.texto });
    return cierra(b, W, 'Candidats a pivot',
      'Un pivot igual a 1 o a −1 fa que tots els multiplicadors k surtin enters; ' +
      'qualsevol altre pivot obliga a dividir.');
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
    return S.shell(node, 'Tria el pivot',
      'El mètode de fer zeros funciona amb <b>qualsevol</b> pivot que no sigui 0, però el treball ' +
      'canvia moltíssim segons quin triïs. Escriu una matriu d\'ordre 3, 4 o 5 per files: ' +
      '<code>2 1 3 1; 1 0 2 4; 3 2 1 0; 1 1 1 1</code> (o una fila per línia), digues en quina <b>fila</b> ' +
      'i en quina <b>columna</b> vols el pivot (es numeren des d\'1) i compara la teva elecció amb la ' +
      'recomanada. Valen fraccions: <code>1/2 3 0; 2 1 1; 0 1 2</code>.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 5,
          value: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', ancho: '19rem'
        },
        { id: 'i', label: 'Fila del pivot', type: 'number', min: 1, max: 5, value: 1, ancho: '9rem' },
        { id: 'j', label: 'Columna del pivot', type: 'number', min: 1, max: 5, value: 1, ancho: '10rem' },
        {
          id: 'ver', label: 'Mostra també els passos', type: 'check', value: false, ancho: '13rem'
        },
        chips([
          {
            txt: 'Pivot 1 (fila 1, columna 2)', tip: 'l\'elecció bona',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 1, j: 2, ver: false }
          },
          {
            txt: 'Pivot 2 (fila 1, columna 1)', tip: 'apareixen fraccions',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Pivot 3 (fila 3, columna 1)', tip: 'pitjor encara',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 3, j: 1, ver: false }
          },
          {
            txt: 'Tria un 0 (avís)', tip: 'un zero no pot ser pivot',
            set: { A: '2 1 3 1\n1 0 2 4\n3 2 1 0\n1 1 1 1', i: 2, j: 2, ver: false }
          },
          {
            txt: 'Ordre 3 amb un −1', tip: 'cerca el −1 i compara',
            set: { A: '3 -1 2\n4 2 5\n1 3 1', i: 1, j: 2, ver: true }
          },
          {
            txt: 'Sense cap ±1', tip: 'toca treure factor comú',
            set: { A: '2 4 6 8\n4 2 8 6\n6 8 2 4\n8 6 4 3', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Ordre 5 amb pivot 1', tip: 'tres rondes',
            set: { A: '1 2 0 1 3\n0 1 1 2 1\n2 0 1 1 0\n1 1 2 0 1\n3 1 0 1 2', i: 1, j: 1, ver: false }
          },
          {
            txt: 'Matriu amb fraccions', tip: 'compara\'l amb un pivot igual a 1',
            set: { A: '1/2 3 0\n2 1 1\n0 1 2', i: 1, j: 1, ver: false }
          }
        ])
      ],
      safe(function (v) {
        var A = leeOrden345(v.A, 'la matriu');
        var n = A.f;
        var i = leeEnt(v.i, 'la fila del pivot', 1, n) - 1;
        var j = leeEnt(v.j, 'la columna del pivot', 1, n) - 1;
        var elegido = A.a[i][j];
        var cat = categoriaPivote(elegido);

        var auto = cap().hacerCeros(A);
        var reco = auto.rondas[0].pivote;
        var rAuto = resumeCeros(auto);

        var h = caja('Determinant de partida, d\'ordre ' + n, cap().detTex(A));

        if (cero(elegido)) {
          h += mal('<b>Aquest element val 0, així que no pot ser pivot.</b>');
          h += parrafo('El pivot s\'usa per a fer zeros en la resta de la columna amb ' +
            K('F_i \\to F_i + kF_j') + ', i el multiplicador és ' +
            K('k = -\\dfrac{a_{ij}}{\\text{pivot}}') + ': si el pivot fos 0 caldria dividir ' +
            'per 0, i això no es pot fer. Tria una altra posició: en aquesta matriu, la millor és <b>fila ' +
            (reco[0] + 1) + ', columna ' + (reco[1] + 1) + '</b>, on hi ha un ' +
            NT(A.a[reco[0]][reco[1]]) + '.');
          h += figCandidatos(A, [i, j], reco);
          h += S.kvs([
            'la teva elecció = <b>fila ' + (i + 1) + ', columna ' + (j + 1) + '</b>',
            'valor = <b>0</b>',
            'recomanat = <b>fila ' + (reco[0] + 1) + ', columna ' + (reco[1] + 1) + '</b>',
            '|A| = <b>' + NT(auto.total) + '</b>'
          ]);
          return h;
        }

        var mio = cap().hacerCeros(A, { pivote: [i, j] });
        var rMio = resumeCeros(mio);

        h += titulo('El teu pivot');
        h += parrafo('Has triat l\'element de la <b>fila ' + (i + 1) + ', columna ' + (j + 1) +
          '</b>, que val ' + K(FT(elegido)) + '. ' + cat.txt + '.');
        h += caja('El pivot triat, requadrat', cap().matTex(A, { marca: [[i, j]] }));
        h += figCandidatos(A, [i, j], reco);

        h += titulo('Què passa amb cada elecció');
        h += S.tabla(['', 'La teva elecció', 'La recomanada'], [
          ['Posició del pivot',
            'fila ' + (i + 1) + ', columna ' + (j + 1),
            'fila ' + (reco[0] + 1) + ', columna ' + (reco[1] + 1)],
          ['Valor del pivot', K(FT(elegido)), K(FT(A.a[reco[0]][reco[1]]))],
          ['Operacions ' + K('F_i \\to F_i + kF_j'), K(String(rMio.ops)), K(String(rAuto.ops))],
          ['Factors que cal treure fora', K(String(rMio.factores)), K(String(rAuto.factores))],
          ['Multiplicadors ' + K('k') + ' fraccionaris',
            rMio.fracK ? S.badge('sí', 'no') : S.badge('no', 'si'),
            rAuto.fracK ? S.badge('sí', 'no') : S.badge('no', 'si')],
          ['Fraccions en matrius intermèdies',
            rMio.fracMat ? S.badge('sí', 'no') : S.badge('no', 'si'),
            rAuto.fracMat ? S.badge('sí', 'no') : S.badge('no', 'si')],
          ['Resultat', K(FT(rMio.total)), K(FT(rAuto.total))]
        ]);

        var datosFrac = hayFracciones(A);
        var unidad = esEnt(elegido) && (elegido.n === 1n || elegido.n === -1n);
        var conFrac = rMio.fracK || (rMio.fracMat && !datosFrac);
        if (!unidad) {
          h += aviso(conFrac
            ? '<b>Avís: la teva elecció obliga a treballar amb fraccions.</b> Amb un pivot que no val ' +
            K('\\pm 1') + ' cal dividir per ell (aquí es treu factor comú de la seva fila), de manera que ' +
            'les matrius intermèdies s\'omplen de denominadors. Els càlculs continuen sent exactes i el ' +
            'resultat és el mateix, però la probabilitat d\'equivocar-se es multiplica.'
            : '<b>Avís: cal treure un factor comú.</b> Quan el pivot no val ' + K('\\pm 1') +
            ', es treu com a factor comú de la seva fila i aquest nombre queda fora multiplicant: no ' +
            'l\'oblidis al final.');
        } else if (conFrac || rMio.factores > 0) {
          h += aviso('<b>Bon pivot, però no n\'hi ha prou:</b> val ' + K('\\pm 1') + ', però en una ronda posterior ja no ' +
            'queda cap ' + K('\\pm 1') + ' i cal treure un factor comú d\'una fila' +
            (conFrac ? ', de manera que apareixen fraccions' : '') + '. ' + (rAuto.factores > 0
              ? 'Amb el pivot recomanat passa el mateix.' : 'Amb el pivot recomanat s\'evita.'));
        } else {
          h += bien('Bona elecció: el pivot val ' + K(FT(elegido)) + ', tots els ' +
            'multiplicadors ' + K('k') + ' surten enters' + (datosFrac ? '.' : ' i no apareix cap fracció.'));
        }
        if (igF(rMio.total, rAuto.total)) {
          h += parrafo('Fixa\'t en l\'última fila de la taula: <b>les dues eleccions donen el mateix ' +
            'determinant</b>, ' + K(FT(rAuto.total)) + '. Triar bé el pivot no canvia el ' +
            'resultat, només el treball i el risc d\'error.');
        }

        if (v.ver) {
          h += titulo('Els passos amb el teu pivot');
          mio.pasos.forEach(function (p, idx) {
            var cuerpo = '<p>' + S.esc(p.descripcion) + '</p>';
            if (p.tipo === 'ceros') cuerpo += op(opTex(p.fila + 1, p.filaPivote + 1, p.k));
            cuerpo += '<div class="detd-caja">' + KD(cap().matTex(p.matriz)) + '</div>';
            h += S.paso(String(idx + 1), cuerpo,
              p.tipo === 'factor' ? 'detd-paso-mal' : (p.tipo === 'inicio' ? 'detd-paso0' : 'detd-paso-ok'));
          });
        } else {
          h += pista('marca <b>Veure també els passos</b> per a seguir el mètode complet amb el teu ' +
            'pivot, operació per operació.');
        }

        h += S.kvs([
          'pivot = <b>' + NT(elegido) + '</b> (fila ' + (i + 1) + ', columna ' + (j + 1) + ')',
          'operacions = <b>' + rMio.ops + '</b>',
          'fraccions = <b>' + (rMio.fracK || rMio.fracMat ? 'sí' : 'no') + '</b>',
          'operacions amb el pivot recomanat = <b>' + rAuto.ops + '</b>',
          '|A| = <b>' + NT(rMio.total) + '</b>'
        ]);
        h += parrafo('<b>Regla pràctica.</b> Es busca un ' + K('1') + ' o un ' + K('-1') +
          ' en la matriu; si no hi ha cap, moltes vegades es pot fabricar amb una operació ' +
          K('F_i \\to F_i + kF_j') + ' (per exemple restant dues files semblants), i aquesta operació ' +
          '<b>no canvia el determinant</b>. Només com a últim recurs es treu factor comú d\'una ' +
          'fila, que sí que el canvia.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     7 · Tema 2.9 · laboratorio libre de transformaciones
     ================================================================== */

  var TIPOS_LAB = [
    { value: 'sumar', label: 'Fi → Fi + k·Fj (no canvia el determinant)' },
    { value: 'cambiar', label: 'Fi ↔ Fj (canvia el signe)' },
    { value: 'multiplicar', label: 'Fi → k·Fi (multiplica per k)' }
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
        desc = 'Intercanviem la fila ' + i1 + ' i la fila ' + j1 +
          '. En canviar dues línies de lloc, el determinant CANVIA DE SIGNE: es multiplica per −1.';
        tex = 'F_{' + i1 + '} \\leftrightarrow F_{' + j1 + '}';
        efecto = 'signo';
      } else if (o.tipo === 'multiplicar') {
        var k = FR(o.k);
        factor = factor.por(k);
        desc = 'Multipliquem la fila ' + i1 + ' per ' + NT(k) +
          '. En multiplicar una línia per un nombre, el determinant queda MULTIPLICAT per aquest ' +
          'nombre: es multiplica per ' + NT(k) + '.';
        tex = 'F_{' + i1 + '} \\to ' + S.parNegTex(FT(k)) + 'F_{' + i1 + '}';
        efecto = 'factor';
      } else {
        var k2 = FR(o.k);
        desc = 'A la fila ' + i1 + ' li sumem ' + PT(k2) + ' vegades la fila ' + j1 +
          ' (' + opTxt(i1, j1, k2) + '). Aquesta és l\'única de les tres que NO altera el ' +
          'valor del determinant.';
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

    b += S.txt(W / 2, 34, 'Com ha canviat el determinant',
      { size: 22, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 60, 'intercanvis → signe   ·   productes → factor   ·   ' +
      'F\u1d62 \u2192 F\u1d62 + k\u00b7F\u2c7c \u2192 res', { size: 17, weight: '700', fill: COL.gris });

    var y0 = 104;
    var x0 = Math.round((W - (mIzq.w + centro + mDer.w)) / 2);
    var dI = dibujaDet(A, x0, y0, { size: 22, minCelda: 46 });
    b += dI.b;
    b += S.txt(x0 + dI.w / 2, y0 - 14, 'matriu original', { size: 17, weight: '700', fill: COL.texto });
    b += S.txt(x0 + dI.w / 2, y0 + dI.h + 26, 'determinant = ' + NT(sim.detOriginal),
      { size: 18, weight: '700', fill: COL.azulOsc });

    var xd = x0 + mIzq.w + centro;
    var dD = dibujaDet(B, xd, y0, { size: 22, minCelda: 46, fondo: '#f7fbf7', borde: COL.verde });
    b += dD.b;
    b += S.txt(xd + dD.w / 2, y0 - 14, 'matriu actual', { size: 17, weight: '700', fill: COL.texto });
    b += S.txt(xd + dD.w / 2, y0 + dD.h + 26, 'determinant = ' + NT(sim.detActual),
      { size: 18, weight: '700', fill: COL.verde });

    var xc = x0 + mIzq.w + centro / 2;
    var yc = y0 + Math.max(dI.h, dD.h) / 2;
    b += S.line(x0 + mIzq.w + 16, yc, xd - 34, yc, COL.morado, 3);
    b += S.poly([[xd - 16, yc], [xd - 34, yc - 10], [xd - 34, yc + 10]], COL.morado, COL.morado);
    b += S.txt(xc, yc - 58, 'signe acumulat = ' + (sim.signo > 0 ? '+1' : '\u22121'),
      { size: 18, weight: '700', fill: sim.signo > 0 ? COL.verde : COL.rojo });
    b += S.txt(xc, yc - 30, 'factor acumulat = ' + NT(sim.factor),
      { size: 18, weight: '700', fill: igF(sim.factor, F1()) ? COL.verde : COL.naranja });
    b += S.txt(xc, yc + 34, 'coeficient = ' + PT(sim.coef),
      { size: 18, weight: '700', fill: COL.morado });

    var yRel = S.altoDibujado(b) + 40;
    b += S.txt(W / 2, yRel, 'determinant actual = coeficient \u00b7 determinant original',
      { size: 18, weight: '700', fill: COL.morado });
    b += S.txt(W / 2, yRel + 30, NT(sim.detActual) + ' = ' + PT(sim.coef) + ' \u00b7 ' +
      PT(sim.detOriginal), { size: 19, weight: '700', fill: COL.texto });

    return cierra(b, W, 'Relació entre el determinant actual i l\'original',
      'El coeficient de la dreta és el producte del signe dels intercanvis pel producte dels ' +
      'factors. Només Fᵢ → Fᵢ + k·Fj el deixa en 1.');
  }

  R.laboratorioCeros = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return S.shell(node, 'Laboratori lliure de transformacions',
      'Aquí manes tu: aplica les transformacions que vulguis i l\'applet porta el compte ' +
      '<b>exacte</b> de com va canviant el determinant. Recorda l\'avís clau de l\'apartat: ' +
      K('F_i \\leftrightarrow F_j') + ' li <b>canvia el signe</b>, ' + K('F_i \\to kF_i') +
      ' el <b>multiplica per k</b> i només ' + K('F_i \\to F_i + kF_j') + ' el deixa <b>intacte</b>. ' +
      'Escriu la matriu per files: <code>2 1 3; 1 0 2; 3 2 1</code> (o una fila per línia); valen ' +
      'fraccions: <code>1/2 3; 0 -2</code>. Les files es numeren <b>des d\'1</b>. Amb ' +
      '<b>Desfés</b> treus l\'últim moviment i amb <b>Torna a començar</b> recuperes la matriu de partida.',
      [
        {
          id: 'A', label: 'Matriu de partida (una fila per línia)', type: 'textarea', rows: 5,
          value: '2 1 3\n1 0 2\n3 2 1', ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Transformació', type: 'select', value: 'sumar', ancho: '23rem',
          options: TIPOS_LAB
        },
        { id: 'i', label: 'Fila Fi', type: 'number', min: 1, max: 5, value: 2, ancho: '8rem' },
        { id: 'j', label: 'Fila Fj', type: 'number', min: 1, max: 5, value: 1, ancho: '8rem' },
        { id: 'k', label: 'Nombre k', type: 'text', value: '-2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Aplica la transformació', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Desfés', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Torna a començar', type: 'button', click: limpia },
        chips([
          {
            txt: 'Comença de zero (ordre 3)', tip: 'matriu neta',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'sumar', i: 2, j: 1, k: '-2' }, extra: limpia
          },
          {
            txt: 'Un intercanvi F₁ ↔ F₃', tip: 'mira el signe',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'cambiar', i: 1, j: 3, k: '1' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'cambiar', i: 0, j: 2, k: '1' }); }
          },
          {
            txt: 'Multiplica F₂ per 3', tip: 'mira el factor',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 2, j: 1, k: '3' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'multiplicar', i: 1, j: 0, k: '3' }); }
          },
          {
            txt: 'L\'operació innòcua F₂ → F₂ − 2·F₁', tip: 'el determinant no es mou',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'sumar', i: 2, j: 1, k: '-2' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'sumar', i: 1, j: 0, k: '-2' }); }
          },
          {
            txt: 'Dos intercanvis seguits', tip: 'el signe torna a +1',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'cambiar', i: 1, j: 2, k: '1' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'cambiar', i: 0, j: 1, k: '1' });
              hist.push({ tipo: 'cambiar', i: 1, j: 2, k: '1' });
            }
          },
          {
            txt: 'Triangular una d\'ordre 4', tip: 'només l\'operació innòcua: al final, producte de la diagonal',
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
            txt: 'Barreja de les tres', tip: 'signe i factor alhora',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 1, j: 2, k: '2' },
            extra: function () {
              hist.length = 0;
              hist.push({ tipo: 'cambiar', i: 0, j: 1, k: '1' });
              hist.push({ tipo: 'multiplicar', i: 0, j: 1, k: '2' });
              hist.push({ tipo: 'sumar', i: 2, j: 0, k: '-1' });
            }
          },
          {
            txt: 'Moviment il·legal (k = 0)', tip: 'l\'applet t\'avisa',
            set: { A: '2 1 3\n1 0 2\n3 2 1', tipo: 'multiplicar', i: 1, j: 2, k: '0' },
            extra: function () { hist.length = 0; hist.push({ tipo: 'multiplicar', i: 0, j: 1, k: '0' }); }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'la matriu', 5);
        if (A.f < 2) {
          throw Error('Escriu una matriu d\'ordre 2, 3, 4 o 5. Amb només un nombre no hi ha files ' +
            'per transformar. Prova amb 2 1 3; 1 0 2; 3 2 1.');
        }
        var n = A.f;
        /* Los movimientos que se salen de la matriz actual se descartan
           en silencio si vienen de una matriz anterior más grande. */
        var usables = hist.filter(function (o) {
          return o.i < n && o.j < n && o.i >= 0 && o.j >= 0;
        });
        var descartados = hist.length - usables.length;
        var sim = simulaLab(A, usables);

        var h = caja('Matriu de partida, d\'ordre ' + n, cap().matTex(A));
        h += parrafo('Determinant de partida: ' + K('|A| = ' + FT(sim.detOriginal)) +
          '. A partir d\'aquí, cada transformació que apliques queda registrada amb el seu efecte ' +
          'sobre el determinant.');

        /* avisos: solo el del último movimiento, nunca acumulados */
        var lista = [];
        var ultimo = sim.pasos[sim.pasos.length - 1];
        if (ultimo && !ultimo.ok) lista.push(ultimo.error);
        if (descartados > 0) {
          lista.push('He descartat ' + descartados + ' moviment(s) de l\'historial perquè ' +
            'nomenaven files que no existeixen en una matriu d\'ordre ' + n + '. Prem <b>Torna a començar</b> si ' +
            'vols partir de zero.');
        }
        h += avisos(lista);

        h += titulo('Les teves transformacions (' + sim.pasos.filter(function (p) { return p.ok; }).length + ')');
        var nOk = 0;
        sim.pasos.forEach(function (p) {
          if (!p.ok) return;
          nOk++;
          var etiquetaEfecto = p.efecto === 'signo'
            ? '<p class="detd-mal">Efecte: el determinant <b>canvia de signe</b>.</p>'
            : (p.efecto === 'factor'
              ? '<p class="detd-mal">Efecte: el determinant <b>queda multiplicat</b>.</p>'
              : '<p class="detd-bien">Efecte: <b>cap</b>. El determinant no es mou.</p>');
          h += S.paso(String(nOk),
            '<p>' + S.esc(p.descripcion) + '</p>' + op(p.tex) +
            '<div class="detd-caja">' + KD(cap().matTex(p.matriz)) + '</div>' +
            etiquetaEfecto +
            '<p class="detd-ref">Acumulat fins aquí: signe ' +
            (p.signo > 0 ? '+1' : '\u22121') + ', factor ' + S.esc(NT(p.factor)) + '.</p>',
            p.efecto === 'nada' ? 'detd-paso-ok' : 'detd-paso-mal');
        });
        if (!nOk) {
          h += parrafo('Encara no has aplicat cap transformació vàlida. Un primer moviment ' +
            'típic és ' + K('F_2 \\to F_2 - 2F_1') + ': tria <b>Fi → Fi + k·Fj</b>, escriu ' +
            'Fi = 2, Fj = 1 i k = −2, i prem <b>Aplica la transformació</b>.');
        }

        h += titulo('El marcador');
        h += caja('Matriu actual', cap().matTex(sim.matriz));
        var triAct = true, fi, co;
        for (fi = 1; fi < n; fi++) for (co = 0; co < fi; co++) if (!cero(sim.matriz.a[fi][co])) triAct = false;
        if (triAct && nOk > 0) {
          h += bien('La matriu actual és <b>triangular</b>: el seu determinant és el producte de la diagonal, ' +
            K(sim.matriz.a.map(function (r, x) { return S.parNegTex(FT(r[x])); }).join(' \\cdot ') +
              ' = ' + FT(sim.detActual)) + '.');
        }
        h += S.tabla(['Concepte', 'Valor', 'D\'on surt'], [
          ['Determinant original', K(FT(sim.detOriginal)), 'de la matriu que vas escriure'],
          ['Intercanvis de files',
            K(String(sim.pasos.filter(function (p) { return p.ok && p.tipo === 'cambiar'; }).length)),
            'cadascun multiplica per ' + K('-1')],
          ['Signe acumulat', K(sim.signo > 0 ? '+1' : '-1'), K('(-1)^{\\text{intercanvis}}')],
          ['Factor acumulat', K(FT(sim.factor)), 'producte de les k de ' + K('F_i \\to kF_i')],
          ['Coeficient total', K(FT(sim.coef)), 'signe per factor'],
          ['Determinant actual', K(FT(sim.detActual)), K('\\text{coeficient}\\cdot|A|')]
        ]);
        h += caja('La relació, en una línia',
          '|A_{\\text{actual}}| = ' + S.parNegTex(FT(sim.coef)) + '\\cdot |A| = ' +
          S.parNegTex(FT(sim.coef)) + '\\cdot' + S.parNegTex(FT(sim.detOriginal)) + ' = ' +
          FT(sim.detActual));
        h += caja('I a l\'inrevés, per recuperar l\'original',
          '|A| = \\dfrac{|A_{\\text{actual}}|}{' + FT(sim.coef) + '} = ' + FT(sim.detOriginal));

        h += figRelacion(A, sim.matriz, sim);

        if (sim.ok) {
          h += bien('El compte quadra: el determinant actual és exactament l\'original ' +
            'multiplicat pel coeficient acumulat.');
        } else {
          h += mal('Alguna cosa no quadra en el seguiment. Prem <b>Torna a començar</b> i avisa el professor.');
        }

        if (igF(sim.coef, F1())) {
          h += bien('<b>Coeficient 1:</b> tot el que has fet deixa el determinant intacte. Això ' +
            'només passa si t\'has limitat a ' + K('F_i \\to F_i + kF_j') + ' (o si els signes i els ' +
            'factors s\'han compensat just).');
        } else {
          h += aviso('<b>Coeficient ' + K(FT(sim.coef)) + ':</b> el determinant de la matriu ' +
            'actual <b>ja no és</b> el de l\'original. Si estàs calculant un determinant fent ' +
            'zeros, has de desfer aquest coeficient al final; per això en el mètode sol s\'usa ' +
            K('F_i \\to F_i + kF_j') + ', que el deixa en 1.');
        }

        h += S.kvs([
          'ordre = <b>' + n + '</b>',
          'transformacions vàlides = <b>' + nOk + '</b>',
          'signe acumulat = <b>' + (sim.signo > 0 ? '+1' : '\u22121') + '</b>',
          'factor acumulat = <b>' + NT(sim.factor) + '</b>',
          '|original| = <b>' + NT(sim.detOriginal) + '</b>',
          '|actual| = <b>' + NT(sim.detActual) + '</b>'
        ]);
        h += parrafo('<b>L\'avís que cal memoritzar.</b> De les tres operacions elementals, ' +
          'només ' + K('F_i \\to F_i + kF_j') + ' conserva el determinant. ' +
          K('F_i \\leftrightarrow F_j') + ' li canvia el signe i ' + K('F_i \\to kF_i') +
          ' el multiplica per ' + K('k') + ' (d\'aquí ve que ' + K('|ca| = k^n|A|') + ', perquè es ' +
          'multipliquen les ' + K('n') + ' files). A Gauss s\'usen les tres sense por, perquè el ' +
          'rang no canvia; amb determinants, cadascuna deixa la seva petjada.');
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
