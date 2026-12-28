/* =====================================================================
   det-applets-f.js · Módulo F del Tema 2 «Determinantes»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-f.js

   Cubre los apartados 2.14, 2.15 y 2.16 del tema:

     2.14  Matriz de los adjuntos.
     2.15  Cálculo de la inversa usando determinantes.
     2.16  Práctica y autoevaluación del tema.

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (8)
   ---------------------------------------------------------------------
     matAdjuntos      Construcción de la matriz de los adjuntos casilla a
                      casilla. Matriz cuadrada editable de orden 2, 3 o 4;
                      rejilla de n² casillas que se van rellenando de una
                      en una; al elegir una casilla se ve de dónde sale
                      (el menor complementario resaltado sobre la matriz
                      original, con la fila y la columna tachadas, y el
                      signo del tablero). Al final, Adj(A) y su
                      transpuesta lado a lado.
     identidadAdj     La identidad A·Adj(A)ᵗ = |A|·I. Producto realizado
                      de verdad, comprobación de que sale la matriz
                      escalar con el determinante en la diagonal y lectura
                      elemento a elemento: en la diagonal, desarrollo por
                      los adjuntos de la PROPIA línea (da |A|); fuera de
                      la diagonal, desarrollo con los adjuntos de una
                      línea AJENA (da 0, como en el applet «filaAjena»
                      del apartado 2.7). De ahí sale la fórmula de la
                      inversa.
     inversaDet       Inversa por determinantes paso a paso, con
                      DET.inversaDet: determinante, comprobación de que
                      no es cero, matriz de los adjuntos, transposición,
                      división por el determinante y comprobación final
                      A·A⁻¹ = I hecha de verdad. Un bloque por paso y
                      botón de avanzar.
     inversa2x2Det    La regla rápida del orden 2: se intercambian los
                      elementos de la diagonal principal, se cambia el
                      signo a los de la secundaria y se divide entre el
                      determinante. Flechas en el SVG para el intercambio
                      y los cambios de signo, y comprobación de que
                      coincide con la fórmula general.
     existeInversa    ¿Regular o singular? Veredicto razonado con el
                      determinante como criterio, cadena
                      |A| ≠ 0 ⟺ rg(A) = n ⟺ filas independientes,
                      batería de matrices clasificadas y juego de
                      decisión rápida con contador de aciertos.
     inversaParam     Inversa con parámetro. |A| como polinomio en k,
                      resolución de |A| = 0, valores de k para los que NO
                      existe inversa (recta real con los valores
                      excluidos marcados con círculo hueco) y evaluación
                      de la inversa en un valor concreto de k.
     entrenador       Entrenador de cálculo de todo el tema: determinante
                      de orden 2, de orden 3 por Sarrus, de orden 4
                      haciendo ceros, rango, adjunto de un elemento e
                      inversa por determinantes, con tres niveles de
                      dificultad. Corrección, resolución completa si se
                      falla, contador de aciertos y racha.
     autoevaluacion   Autoevaluación del tema: 15 cuestiones, una por
                      apartado, de opción múltiple y de respuesta
                      numérica, con corrección al final, puntuación y,
                      para cada fallo, la explicación y el apartado al
                      que volver.

   El applet `diagnostico` vive en el núcleo: aquí no se reprograma.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita, cargados antes:
     · el núcleo   det-applets.js       (window.DET)
     · la capa     det-applets-alg.js   (álgebra matricial exacta)
     · la capa     det-applets-det.js   (determinantes del tema)

   De la capa de determinantes se usan, sin reimplementar ni una cuenta:
     matAdjuntos, adjunto, signoAdj, menorComp, subMat, tableroSignos,
     desarrollo, sarrus, hacerCeros, rangoMenores, inversaDet, detParam,
     matParamDe, evalParam, polDeMatriz, numTxtDet, parTxtDet, detTex.
   De la capa matricial: parseMat, matDe, Mat, matTex, matTxt, matIgual,
     matProd, matTrans, matEscalar, matIdentidad, esIdentidad, dimTxt,
     det, detPasos, rango, rangoPasos, inversa, fracDe, fracTex.
   Del núcleo: shell, registry, K, KD, esc, texifica, expr, paso, tabla,
     badge, kvs, resultado, svgWrap, altoDibujado, txt, line, rect,
     circle, path, poly, rectaReal, COL y Frac.

   ---------------------------------------------------------------------
   CRITERIOS DE PRESENTACIÓN (sección 6 de la especificación)
   ---------------------------------------------------------------------
   1. Título «Applet · Nombre», sin numeración (lo pone DET.shell).
   2. Instrucciones con ejemplo copiable, incluido el formato de las
      matrices con parámetro.
   3. Escenarios con nombre en botones.
   4. SVG de 900 px de ancho; celdas a 22 px o más, rótulos a 17 px o más
      en negrita; el alto se deriva de lo dibujado con DET.altoDibujado,
      dejando 22 px de margen inferior.
   5. Dentro de un <text> de SVG, nunca LaTeX: solo Unicode (a₁₂, A₂₃,
      ·, ×, −, ≠, ⁻¹). El LaTeX vive fuera, en KaTeX.
   6. Índices siempre en base 1; coma decimal; nunca «+ −3», sino
      «+ (−3)»; fracciones exactas (1/3, jamás 0,3333).
   7. Todo el cómputo va dentro de safe(): ninguna entrada mala rompe la
      página y los avisos no se acumulan porque la salida se rehace
      entera en cada recálculo.

   Clases CSS: se reutilizan las del tema con doble clase
   `detf-x detd-x`, de modo que el aspecto es el ya definido en
   det-applets.css y no hace falta tocar la hoja de estilos.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-f.js needs det-applets.js loaded before.');
    }
    return;
  }

  var R = S.registry;
  var K = S.K, KD = S.KD, COL = S.COL;
  var Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a las dos capas: si falta alguna, el aviso es claro. */
  function alg() {
    if (!S.parseMat || !S.matProd || !S.det) {
      throw Error('The matrix algebra layer (det-apples-alg.js) has not been loaded. ' +
        'Reload the page; if the notice continues, notify the teacher.');
    }
    if (!S.matAdjuntos || !S.inversaDet || !S.detParam) {
      throw Error('The determinant layer (det-applets-det.js) has not been loaded. ' +
        'Reload the page; if the notice continues, notify the teacher.');
    }
    return S;
  }

  function FR(v) { return alg().fracDe(v); }
  function FT(f) { return alg().fracTex(f, true); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }

  /* Número exacto en TEXTO LLANO para los rótulos de los SVG:
     «8/5», «−3/5», «2», «0,5». Coma decimal y menos U+2212. */
  function numTxt(f) { return alg().numTxtDet(f); }
  /* Igual, pero entre paréntesis si es negativo: para «+ (−3)». */
  function parTxt(f) { return alg().parTxtDet(f); }

  /* Subíndices Unicode: 12 -> «₁₂». Para los rótulos de los SVG. */
  var SUB = ['\u2080', '\u2081', '\u2082', '\u2083', '\u2084',
    '\u2085', '\u2086', '\u2087', '\u2088', '\u2089'];
  function sub(n) {
    var s = String(Math.abs(Math.round(Number(n) || 0))), r = '', i;
    for (i = 0; i < s.length; i++) r += SUB[Number(s.charAt(i))] || s.charAt(i);
    return r;
  }
  /* Nombres de elemento y de adjunto en Unicode (índices BASE 1). */
  function nomA(i, j) { return 'a' + sub(i + 1) + sub(j + 1); }
  function nomAdj(i, j) { return 'A' + sub(i + 1) + sub(j + 1); }
  /* Nombres en TeX (índices BASE 1). */
  function texA(i, j) { return 'a_{' + (i + 1) + (j + 1) + '}'; }
  function texAdj(i, j) { return 'A_{' + (i + 1) + (j + 1) + '}'; }
  function texMen(i, j) { return '\\alpha_{' + (i + 1) + (j + 1) + '}'; }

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

  var EJEMPLO = 'Write the matrix by rows: <code>2 1; 1 1</code> (or one row per line). ' +
    'Integers (<code>-2</code>), decimals with comma (<code>0.5</code>) and fractions ' +
    '(<code>1/2</code>).';
  var EJEMPLO_K = 'With parameter it is written the same, putting the letter where it is needed: ' +
    '<code>1 1; 1 k 1; 1 k 1</code>. They are also valid <code>k-1</code>, <code>2k+3</code> and ' +
    '<code>k^2</code>.';

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. Al rehacerse la
     salida completa en cada recálculo, los avisos NO se acumulan. */
  function safe(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detf-err detd-err">There’s nothing to show yet: check them ' +
            'data you have written. ' + (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not calculate with this data.';
        return '<div class="mx-bad detf-err detd-err">' + S.esc(m) +
          (ayuda ? '<br>' + ayuda : '') + '</div>';
      }
    };
  }

  /* Piezas de salida estándar del módulo. */
  function caja(label, tex) {
    return '<div class="detf-caja detd-caja">' + S.expr(label, tex) + '</div>';
  }
  function parrafo(html) { return '<p class="detf-txt detd-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="detf-h detd-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="detf-aviso detd-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="detf-pista detd-pista"><b>Hint:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="ap-ok detf-bien detd-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="ap-ko detf-mal detd-mal">' + html + '</p>'; }
  function op(tex) { return '<div class="detf-op detd-op">' + KD(tex) + '</div>'; }
  function ref(html) { return '<div class="detf-ref detd-ref">' + html + '</div>'; }

  /* ------------------------------------------------------------------
     Lectura de matrices, con límites de tamaño y avisos didácticos.
     ------------------------------------------------------------------ */
  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'the Matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' in rows, separating the elements with spaces and ' +
        'rows with ";" or with a line break. For example: 2 1; 1 1. They are also worth ' +
        'fractions (1/2) and decimals with comma (0,5).');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('This app works with a maximum of ' + maxF + ' lines and you\'ve written ' + A.f +
        '. Remove any row: so the matrix looks large y readable on the screen.');
    }
    if (maxC && A.c > maxC) {
      throw Error('This app works with a maximum of ' + maxC + ' columns and you have written ' +
        A.c + '. Remove any columns to make the matrix look good.');
    }
    return A;
  }

  /* Lee una matriz y EXIGE que sea cuadrada, con explicación si no lo es. */
  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 4, maxN || 4);
    if (A.f !== A.c) {
      throw Error('Only the CUADRED matrices have determinants, attachments, and inverses, and ' +
        etiqueta + '   s ' + A.f + '×' + A.c + '. Write as many rows as columns, so ' +
        'ejemplo 2 1; 1 1.');
    }
    if (A.f < 2) {
      throw Error('Write ' + etiqueta + ' order 2, 3 or 4: with a matrix of order 1 there is no ' +
        'complementary children to look at. For example: 2 1; 1 1.');
    }
    return A;
  }

  /* Lee una matriz de orden exactamente n. */
  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, 4);
    if (A.f !== n) {
      throw Error('This applet needs ' + etiqueta + ' of order ' + n + ' and you have written one of ' +
        'orden ' + A.f + '. Write ' + n + ' rows with ' + n + ' elements each, for example ' +
        (n === 2 ? '2 1; 1 1' : '1 2 3; 0 1 4; 5 6 0') + '.');
    }
    return A;
  }

  /* Entero de un campo numérico, con recorte silencioso al rango. */
  function ent(v, min, max, porOmision) {
    var x = Math.round(Number(String(v === undefined || v === null ? '' : v).replace(',', '.')));
    if (!isFinite(x)) x = porOmision;
    if (x < min) x = min;
    if (x > max) x = max;
    return x;
  }

  /* Matriz de textos con los valores de un Mat, para dibujar en el SVG. */
  function txtsDe(M) {
    var r = [], i, j;
    for (i = 0; i < M.f; i++) {
      r.push([]);
      for (j = 0; j < M.c; j++) r[i].push(numTxt(M.a[i][j]));
    }
    return r;
  }

  /* Fracción exacta (nunca 0,3333) de un elemento de la inversa, en TeX. */
  function fracTexExacta(f) { return FT(f); }

  /* ==================================================================
     1 · piezas de dibujo (rótulos SIEMPRE en texto llano Unicode)
     ================================================================== */
  var W = 900;                                  /* ancho único de las figuras */

  /* Alto derivado de lo dibujado, con 22 px de margen inferior. */
  function fig(body, label, cap) {
    var h = S.altoDibujado(body) + 22;
    return S.svgWrap(body, W, h, label, cap);
  }

  /* Ancho aproximado de un rótulo, en unidades del viewBox. Sirve para
     centrar sin recortar y para separar el glifo «≠» del carácter que
     le sigue. Los factores son los de la pila sans-serif del tema,
     medidos sobre el cuerpo de la letra.                            */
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

  /* El glifo «≠» de la pila de fuentes que usa el SVG se monta sobre el
     carácter siguiente (auditoría: existeInversa D1, «|A| ≠0»). Aquí se
     dibuja en su PROPIO <text>, con la posición medida y un hueco a
     cada lado, así que nunca toca a su vecino. Si la cadena no lleva
     «≠» se delega tal cual en S.txt. En HTML/KaTeX el mismo carácter
     se compone bien y no se toca nada.                              */
  var NEQ = '\u2260';
  function txtNe(x, y, s, o) {
    o = o || {};
    s = String(s === undefined || s === null ? '' : s);
    if (s.indexOf(NEQ) < 0) return S.txt(x, y, s, o);
    var size = o.size || 18;
    var peso = String(o.weight || '');
    var bold = (peso === '700' || peso === 'bold' || peso === '600');
    var hueco = Math.max(6, Math.round(size * 0.34));
    /* Se toma el ancho MÁS generoso de los dos modelos: el fino por
       carácter y el plano (0,56 · cuerpo · nº de caracteres), que es el
       que usa el arnés de rótulos. Así el hueco nunca sale corto.  */
    function ancho(t) {
      return Math.max(anchoTxt(t, size, bold),
        t === '' ? 0 : Math.max(12, Math.round(String(t).length * size * 0.56)));
    }
    /* El glifo «≠» de la tipografía del tema se compone mal dentro de un
       <text> de SVG: la barra inclinada se dibuja desplazada y se lee
       «=/». Así que el símbolo NO se escribe como carácter: se pone un
       «=» (que sí se compone bien) y se le cruza una barra medida.  */
    function noIgual(xa, cuerpo) {
      var wIg = ancho('='), cx = xa + wIg / 2;
      var gr = Math.max(1.6, cuerpo * 0.085);
      var x1 = cx - cuerpo * 0.19, x2 = cx + cuerpo * 0.19;
      var y1 = y + cuerpo * 0.16, y2 = y - cuerpo * 0.58;
      return S.txt(xa, y, '=', oi) +
        S.path('M' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
               ' L' + x2.toFixed(1) + ' ' + y2.toFixed(1), oi.fill || COL.texto, gr, 'none');
    }
    var wNe = ancho(NEQ);
    var trozos = s.split(NEQ).map(function (t) { return t.replace(/^\s+|\s+$/g, ''); });
    var anchos = trozos.map(ancho);
    var total = (trozos.length - 1) * (wNe + 2 * hueco), i;
    for (i = 0; i < anchos.length; i++) total += anchos[i];
    var anchor = o.anchor || 'middle';
    var xi = anchor === 'start' ? x : (anchor === 'end' ? x - total : x - Math.round(total / 2));
    var oi = {}, kk;
    for (kk in o) if (Object.prototype.hasOwnProperty.call(o, kk)) oi[kk] = o[kk];
    oi.anchor = 'start';
    var b = '';
    for (i = 0; i < trozos.length; i++) {
      if (i > 0) {
        b += noIgual(xi + hueco + Math.round((wNe - anchoTxt('=', size, bold)) / 2), size);
        xi += wNe + 2 * hueco;
      }
      if (trozos[i] !== '') b += S.txt(xi, y, trozos[i], oi);
      xi += anchos[i];
    }
    return b;
  }

  /* Una malla de celdas con paréntesis a los lados.
     opts = { size, fondo(i,j), borde(i,j), color(i,j), par, tacha(i,j) } */
  function malla(x0, y0, cw, ch, T, opts) {
    var o = opts || {}, b = '', i, j;
    var f = T.length, c = T[0].length;
    var an = c * cw, al = f * ch;
    for (i = 0; i < f; i++) {
      for (j = 0; j < c; j++) {
        var x = x0 + j * cw, y = y0 + i * ch;
        var fondo = o.fondo ? o.fondo(i, j) : null;
        var borde = o.borde ? o.borde(i, j) : null;
        if (fondo || borde) {
          b += S.rect(x + 3, y + 3, cw - 6, ch - 6, fondo || 'none', borde || 'none',
            { r: 8, sw: borde ? 3 : 1.4 });
        }
        b += S.txt(x + cw / 2, y + ch / 2 + 8, T[i][j],
          { size: o.size || 22, weight: '700', fill: (o.color ? o.color(i, j) : COL.texto) || COL.texto });
      }
    }
    if (o.par !== false) {
      b += S.path('M ' + (x0 - 8) + ' ' + (y0 + 4) + ' C ' + (x0 - 24) + ' ' + (y0 + al * 0.28) +
        ', ' + (x0 - 24) + ' ' + (y0 + al * 0.72) + ', ' + (x0 - 8) + ' ' + (y0 + al - 4),
        COL.gris, 3);
      b += S.path('M ' + (x0 + an + 8) + ' ' + (y0 + 4) + ' C ' + (x0 + an + 24) + ' ' + (y0 + al * 0.28) +
        ', ' + (x0 + an + 24) + ' ' + (y0 + al * 0.72) + ', ' + (x0 + an + 8) + ' ' + (y0 + al - 4),
        COL.gris, 3);
    }
    return b;
  }

  /* Rótulos de fila y de columna, BASE 1 y con la notación del tema:
     F₁, F₂… y C₁, C₂…, no «f 1» ni «col 1» (auditoría: matAdjuntos D2). */
  function rotulos(x0, y0, cw, ch, f, c) {
    var b = '', i, j;
    for (j = 0; j < c; j++) {
      b += S.txt(x0 + j * cw + cw / 2, y0 - 12, 'C' + sub(j + 1),
        { size: 18, weight: '700', fill: COL.gris });
    }
    for (i = 0; i < f; i++) {
      b += S.txt(x0 - 30, y0 + i * ch + ch / 2 + 6, 'F' + sub(i + 1),
        { size: 18, weight: '700', fill: COL.gris, anchor: 'end' });
    }
    return b;
  }

  /* ------------------------------------------------------------------
     Figura: de dónde sale un adjunto. La matriz original con la fila i
     y la columna j tachadas, el menor complementario resaltado, el
     signo del tablero y el valor del adjunto.  i, j en base 0.
     ------------------------------------------------------------------ */
  function figMenor(A, i, j) {
    var n = A.f, cw = 78, ch = 62;
    var x0 = 120, y0 = 96, b = '';
    var men = alg().menorComp(A, i, j);
    var sg = alg().signoAdj(i, j);
    var adj = alg().adjunto(A, i, j);

    b += S.txt(W / 2, 44, 'Where does the attachment come from? ' + nomAdj(i, j) + ': row ' + (i + 1) +
      ', column ' + (j + 1), { size: 24, weight: '700', fill: COL.azulOsc });
    b += rotulos(x0, y0, cw, ch, n, n);
    b += malla(x0, y0, cw, ch, txtsDe(A), {
      size: 23,
      fondo: function (p, q) {
        if (p === i && q === j) return '#fdecea';
        if (p === i || q === j) return '#f4f6f8';
        return '#eef8ef';
      },
      borde: function (p, q) { return (p === i && q === j) ? COL.rojo : null; },
      color: function (p, q) { return (p === i || q === j) ? COL.gris : COL.verde; }
    });
    /* tachado de la fila i y de la columna j */
    b += S.line(x0 - 4, y0 + i * ch + ch / 2, x0 + n * cw + 4, y0 + i * ch + ch / 2, COL.rojo, 2.6, '7 5');
    b += S.line(x0 + j * cw + cw / 2, y0 - 4, x0 + j * cw + cw / 2, y0 + n * ch + 4, COL.rojo, 2.6, '7 5');

    var yb = y0 + n * ch + 46;
    b += S.txt(x0, yb, 'the row is crossed out ' + (i + 1) + ' and the column ' + (j + 1) +
      ': there is the minor (in green)',
      { size: 18, weight: '700', fill: COL.texto, anchor: 'start' });
    yb += 36;
    b += S.txt(x0, yb, 'minor α' + sub(i + 1) + sub(j + 1) + ' = ' + numTxt(men),
      { size: 20, weight: '700', fill: COL.verde, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'sign board (−1) raised to ' + (i + 1) + '+' + (j + 1) + ' = ' +
      (sg > 0 ? '+' : '\u2212') + '1', { size: 20, weight: '700', fill: COL.morado, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'adjunto ' + nomAdj(i, j) + ' = ' + (sg > 0 ? '+' : '\u2212') + '1 \u00B7 ' +
      parTxt(men) + ' = ' + numTxt(adj), { size: 21, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Minor complementary and cofactor row element ' + (i + 1) +
      ' and the column ' + (j + 1),
      'The sign is applied to <b>minor</b>, never to the element: ' +
      K(texAdj(i, j) + ' = (-1)^{' + (i + 1) + '+' + (j + 1) + '}\\cdot' + texMen(i, j)) + '.');
  }

  /* ------------------------------------------------------------------
     Figura: la rejilla de los n² adjuntos, con las casillas ya
     rellenadas y la casilla en estudio resaltada.
     ------------------------------------------------------------------ */
  function figRejilla(A, adj, llenas, sel) {
    var n = A.f, cw = 96, ch = 68;
    var x0 = 150, y0 = 108, b = '', i, j;
    var T = [], orden = 0;
    for (i = 0; i < n; i++) {
      T.push([]);
      for (j = 0; j < n; j++) {
        orden = i * n + j;
        /* La casilla por rellenar lleva un «?» legible: el «·» de antes
           parecía suciedad más que hueco (auditoría: matAdjuntos D1). */
        T[i].push(orden < llenas ? numTxt(adj.a[i][j]) : '?');
      }
    }
    b += S.txt(W / 2, 44, 'Matrix of Attachments: ' + llenas + ' of ' + (n * n) + ' boxes',
      { size: 24, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 76, 'in the box (row i, column j) goes the attachment of the element that occupies that place',
      { size: 18, weight: '600', fill: COL.gris });
    b += rotulos(x0, y0, cw, ch, n, n);
    b += malla(x0, y0, cw, ch, T, {
      size: 23,
      fondo: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return '#fff8e1';
        return (p * n + q) < llenas ? '#eef4fc' : '#f7f9fb';
      },
      borde: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return COL.naranja;
        return (p * n + q) < llenas ? '#b3c7e6' : '#c3ced8';
      },
      color: function (p, q) { return (p * n + q) < llenas ? COL.azulOsc : '#8b9aa8'; }
    });
    var yb = y0 + n * ch + 46;
    var etq = [];
    for (i = 0; i < n; i++) for (j = 0; j < n; j++) etq.push(nomAdj(i, j));
    b += S.txt(x0, yb, 'filling order: ' + etq.join(', '),
      { size: 17, weight: '700', fill: COL.gris, anchor: 'start' });
    if (sel) {
      yb += 34;
      b += S.txt(x0, yb, 'box under study: row ' + (sel[0] + 1) + ', column ' + (sel[1] + 1) +
        '   \u2192   ' + nomAdj(sel[0], sel[1]) + ' = ' + numTxt(adj.a[sel[0]][sel[1]]),
        { size: 20, weight: '700', fill: COL.naranja, anchor: 'start' });
    }
    return fig(b, 'Grid of matrix attachments',
      'Each box is a determinant of order ' + (n - 1) + ' with your sign: ' +
      K('\\operatorname{Adj}(A)_{ij} = A_{ij}') + '.');
  }

  /* ------------------------------------------------------------------
     Figura: A·Adj(A)ᵗ = |A|·I, con el producto ya calculado.
     ------------------------------------------------------------------ */
  function figIdentidad(A, P, d, sel) {
    var n = A.f, cw = 92, ch = 64;
    var x0 = 150, y0 = 110, b = '', i, j;
    b += S.txt(W / 2, 44, 'A \u00B7 Adj(A)\u1D57 = |A| \u00B7 I',
      { size: 26, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 78, 'the product comes out scalar: the determinant on the diagonal and zeros out',
      { size: 18, weight: '600', fill: COL.gris });
    b += rotulos(x0, y0, cw, ch, n, n);
    b += malla(x0, y0, cw, ch, txtsDe(P), {
      size: 23,
      fondo: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return '#fff8e1';
        return p === q ? '#eef8ef' : '#f7f9fb';
      },
      borde: function (p, q) {
        if (sel && p === sel[0] && q === sel[1]) return COL.naranja;
        return p === q ? COL.verde : null;
      },
      color: function (p, q) { return p === q ? COL.verde : COL.gris; }
    });
    var yb = y0 + n * ch + 46;
    b += S.txt(x0, yb, 'on the diagonal: ' + numTxt(d) + ' = |A|   (expansion by the cofactors of the row itself)',
      { size: 19, weight: '700', fill: COL.verde, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'out of Diagonal: 0 (items in a row by attachments in ANOTHER row)',
      { size: 19, weight: '700', fill: COL.rojo, anchor: 'start' });
    yb += 34;
    /* Aquí la condición se dice con palabras: en un rótulo largo el
       glifo «≠» necesitaría un hueco tan ancho que rompe la frase, y
       «que |A| no valga 0» se lee igual de bien (auditoría:
       identidadAdj / existeInversa D1). En KaTeX sí va el ≠.       */
    b += S.txt(x0, yb, 'here\'s the inverse: A⁻¹ = (1/|A|) · Adj(A)ᵗ',
      { size: 20, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    yb += 30;
    b += S.txt(x0, yb, 'and that is why |A| must not be 0',
      { size: 20, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Identity A by transposing the attachment matrix',
      'Equality ' + K('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I') +
      ' it justifies the formula of the inverse.');
  }

  /* ------------------------------------------------------------------
     Figura: la receta del orden 2, con flechas de intercambio y de
     cambio de signo.
     ------------------------------------------------------------------ */
  function figReceta(A, D) {
    var a = A.a[0][0], b2 = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
    var cw = 96, ch = 76, b = '';
    var x0 = 120, y0 = 164, x1 = 560;
    b += S.txt(W / 2, 44, 'The recipe of order 2', { size: 26, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 76, 'the main diagonal is exchanged and the secondary one changes sign',
      { size: 18, weight: '600', fill: COL.gris });

    b += S.txt(x0 + cw, y0 - 16, 'matrix A', { size: 18, weight: '700', fill: COL.gris });
    b += malla(x0, y0, cw, ch, [[numTxt(a), numTxt(b2)], [numTxt(c), numTxt(d)]], {
      size: 24,
      fondo: function (p, q) { return p === q ? '#eef8ef' : '#fdecea'; },
      color: function (p, q) { return p === q ? COL.verde : COL.rojo; }
    });

    b += S.txt(x1 + cw, y0 - 16, 'recipe matrix', { size: 18, weight: '700', fill: COL.gris });
    b += malla(x1, y0, cw, ch, [[numTxt(d), numTxt(b2.opuesto())], [numTxt(c.opuesto()), numTxt(a)]], {
      size: 24,
      fondo: function (p, q) { return p === q ? '#eef8ef' : '#fdecea'; },
      color: function (p, q) { return p === q ? COL.verde : COL.rojo; }
    });

    /* flechas: intercambio de la diagonal principal */
    var yA = y0 + ch / 2, yB = y0 + ch + ch / 2;
    b += S.path('M ' + (x0 + cw / 2) + ' ' + (yA - 34) + ' C ' + (x0 + 200) + ' ' + (yA - 96) +
      ', ' + (x1 + 160) + ' ' + (yB - 96) + ', ' + (x1 + cw + cw / 2) + ' ' + (yB - 34),
      COL.verde, 3);
    b += S.poly([[x1 + cw + cw / 2, yB - 30], [x1 + cw + cw / 2 - 9, yB - 48],
      [x1 + cw + cw / 2 + 9, yB - 48]], COL.verde, COL.verde);
    b += S.txt((x0 + x1) / 2 + 40, yA - 82, 'a₁₁ and a₂₂ are exchanged',
      { size: 19, weight: '700', fill: COL.verde });

    b += S.path('M ' + (x0 + cw + cw / 2) + ' ' + (yB + 34) + ' C ' + (x0 + 300) + ' ' + (yB + 96) +
      ', ' + (x1 + 60) + ' ' + (yA + 96) + ', ' + (x1 + cw / 2) + ' ' + (yA + 34),
      COL.verde, 3);
    b += S.poly([[x1 + cw / 2, yA + 30], [x1 + cw / 2 - 9, yA + 48], [x1 + cw / 2 + 9, yA + 48]],
      COL.verde, COL.verde);

    /* flechas: cambio de signo en la diagonal secundaria */
    var ys = y0 + 2 * ch + 150;
    b += S.txt(x0, ys, 'a\u2081\u2082 = ' + numTxt(b2) + '   change of sign   →   ' + numTxt(b2.opuesto()),
      { size: 20, weight: '700', fill: COL.rojo, anchor: 'start' });
    b += S.txt(x0, ys + 34, 'a\u2082\u2081 = ' + numTxt(c) + '   change of sign   →   ' + numTxt(c.opuesto()),
      { size: 20, weight: '700', fill: COL.rojo, anchor: 'start' });
    b += S.txt(x0, ys + 74, 'and at the end everything is divided by the determinant: |A| = ' + numTxt(D),
      { size: 21, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Visual recipe of the inverse of order 2',
      'In symbols: ' + K('A^{-1} = \\dfrac{1}{ad-bc}\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right)') +
      ', valid <b>only</b> in the order 2.');
  }

  /* ------------------------------------------------------------------
     Figura: veredicto regular / singular.
     ------------------------------------------------------------------ */
  function figVeredicto(info) {
    var b = '';
    var regular = !!info.regular;
    b += S.txt(W / 2, 44, 'Criterion of existence of the inverse',
      { size: 25, weight: '700', fill: COL.azulOsc });
    var cajas = [
      {
        x: 60, tit: 'REGULAR MATRIX', activa: regular, col: COL.verde,
        l1: '|A| \u2260 0', l2: 'rank = order', l3: 'independent Rows', l4: 'YES has inverse'
      },
      {
        x: 470, tit: 'SINGULAR MATRIX', activa: !regular, col: COL.rojo,
        l1: '|A| = 0', l2: 'lower than the order', l3: 'some lines depend on the others',
        l4: 'It has no inverse'
      }
    ];
    cajas.forEach(function (c) {
      b += S.rect(c.x, 76, 370, 226, c.activa ? (c.col === COL.verde ? '#eef8ef' : '#fdecea') : '#f7f9fb',
        c.activa ? c.col : '#cfd8dc', { r: 12, sw: c.activa ? 4 : 2 });
      b += S.txt(c.x + 185, 112, c.tit, { size: 21, weight: '700', fill: c.activa ? c.col : COL.gris });
      b += txtNe(c.x + 185, 152, c.l1, { size: 20, weight: '700', fill: COL.texto });
      b += S.txt(c.x + 185, 190, c.l2, { size: 18, weight: '600', fill: COL.texto });
      b += S.txt(c.x + 185, 226, c.l3, { size: 18, weight: '600', fill: COL.texto });
      b += S.txt(c.x + 185, 272, c.l4, { size: 21, weight: '700', fill: c.activa ? c.col : COL.gris });
    });
    b += S.txt(W / 2, 344, info.ordenTxt || ('your matrix is square in order ' + info.orden),
      { size: 20, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 382, '|A| = ' + info.detTxt + '   y   rg(A) = ' + info.rango,
      { size: 22, weight: '700', fill: regular ? COL.verde : COL.rojo });
    b += S.txt(W / 2, 418, regular ? 'conclusion: It is regular and has inverse'
      : 'conclusion: It is singular and has no inverse',
      { size: 20, weight: '700', fill: regular ? COL.verde : COL.rojo });
    return fig(b, 'Verdict: regular or singular matrix',
      'The criterion is only one: ' +
      K('|A| \\ne 0 \\iff \\operatorname{rg}(A) = n \\iff \\text{there } A^{-1}') + '.');
  }

  /* ------------------------------------------------------------------
     Figura: marcador de aciertos, fallos y racha.
     ------------------------------------------------------------------ */
  /* Marcador de aciertos y fallos. Cada barra se dibuja DENTRO de un
     carril (el «total») que ocupa todo el alto y todo el ancho útil de
     la figura: así, con el marcador a 0, la mitad superior no es un
     hueco en blanco sino el carril vacío, y no quedan márgenes
     laterales muertos (auditoría: entrenador D2).                   */
  function figMarcador(aciertos, fallos, racha, titulo2) {
    var b = '';
    var total = Math.max(1, aciertos + fallos);
    var wCar = 300, hueco = 60, alto = 140;
    var x0 = Math.round((W - (2 * wCar + hueco)) / 2);
    var yTop = 96, base = yTop + alto;
    b += S.txt(W / 2, 44, titulo2 || 'Bookmark', { size: 24, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 74, 'each lane is the total of responses; the color part, its',
      { size: 17, weight: '600', fill: COL.gris });
    var barras = [
      { x: x0, v: aciertos, col: COL.verde, fondo: '#e8f5e9', et: 'aciertos' },
      { x: x0 + wCar + hueco, v: fallos, col: COL.rojo, fondo: '#fdecea', et: 'fallos' }
    ];
    barras.forEach(function (br) {
      var h = Math.max(6, Math.round(alto * br.v / total));
      /* carril: el 100 % del total, siempre visible */
      b += S.rect(br.x, yTop, wCar, alto, '#f7f9fb', '#cfd8dc', { r: 10, sw: 2 });
      b += S.rect(br.x, base - h, wCar, h, br.fondo, br.col, { r: 10, sw: 3 });
      /* el recuento va en un sitio FIJO, arriba del carril: si fuera
         pegado a la barra, con la barra al 100 % se subiría encima del
         subtítulo de la figura. */
      b += S.txt(br.x + wCar / 2, yTop + 34, String(br.v), { size: 26, weight: '700', fill: br.col });
      b += S.txt(br.x + wCar / 2, base + 34, br.et, { size: 20, weight: '700', fill: COL.texto });
      b += S.txt(br.x + wCar / 2, base + 60,
        Math.round(100 * br.v / total) + ' % of total', { size: 17, weight: '600', fill: COL.gris });
    });
    b += S.line(x0, base, x0 + 2 * wCar + hueco, base, COL.eje, 2.4);
    b += S.txt(W / 2, base + 98, 'contestadas: ' + (aciertos + fallos) +
      '   \u00B7   correct: ' + Math.round(100 * aciertos / total) + ' %' +
      (racha === undefined ? '' : '   ·   current streak: ' + racha),
      { size: 20, weight: '700', fill: COL.gris });
    return fig(b, 'Marker of successes and failures',
      'The marker saves only one answer per question: if you correct it, it stays the last one.');
  }

  /* ------------------------------------------------------------------
     Figura: puntuación de la autoevaluación (barra por apartados).
     ------------------------------------------------------------------ */
  function figPuntuacion(res) {
    var b = '', i;
    var n = res.length, cw = Math.floor((W - 160) / n);
    var x0 = 80, y0 = 110, alto = 120;
    var ac = 0;
    for (i = 0; i < n; i++) if (res[i] === true) ac++;
    b += S.txt(W / 2, 44, 'Score of self-assessment: ' + ac + ' of ' + n,
      { size: 25, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 78, 'one box per question, in the order of the sections of the topic',
      { size: 18, weight: '600', fill: COL.gris });
    for (i = 0; i < n; i++) {
      var col = res[i] === true ? COL.verde : (res[i] === false ? COL.rojo : COL.gris);
      var fon = res[i] === true ? '#e8f5e9' : (res[i] === false ? '#fdecea' : '#f2f7fd');
      b += S.rect(x0 + i * cw + 4, y0, cw - 8, alto, fon, col, { r: 8, sw: 3 });
      b += S.txt(x0 + i * cw + cw / 2, y0 + 52, String(i + 1),
        { size: 22, weight: '700', fill: col });
      b += S.txt(x0 + i * cw + cw / 2, y0 + 92,
        res[i] === true ? 'correct' : (res[i] === false ? 'mal' : '\u2013'),
        { size: 17, weight: '700', fill: col });
    }
    var yb = y0 + alto + 46;
    b += S.txt(W / 2, yb, 'note about 10: ' + S.etq(Math.round(1000 * ac / n) / 100, 2),
      { size: 22, weight: '700', fill: ac * 2 >= n ? COL.verde : COL.rojo });
    b += S.txt(W / 2, yb + 34, 'gray boxes are unanswered questions',
      { size: 17, weight: '600', fill: COL.gris });
    return fig(b, 'Score for self-assessment issues',
      'Each issue corresponds to a section of the topic: failures tell you what to review.');
  }

  /* ==================================================================
     2 · Tema 2.14 · construcción de la matriz de los adjuntos
     ================================================================== */
  R.matAdjuntos = function (node) {
    return S.shell(node, 'Construction of the attachment matrix',
      'Write a matrix <b>square</b> of order 2, 3 or 4 by rows: <code>1 2 3; 0 1 4; 5 6 0</code> ' +
      '(or one row per line). Integers (<code>-2</code>), decimals with comma (<code>0.5</code>) and ' +
      'fractions (<code>1/2</code>). The applet fills the grid of ' + K('n^2') +
      ' attachments <b>one at a time</b>: usa <b>Fill in one more box</b> or <b>Fill in all</b>. ' +
      'Choose a row and column (counting from <b>1</b>) to see where that attachment comes from: ' +
      'which minor is complementary when crossing out its row y its column and what sign is applied to it. ' +
      'When the grid is complete they appear ' + K('\\operatorname{Adj}(A)') + ' and its transpose ' +
      'side by side.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'llenas', label: 'Stuffed boxes', type: 'number', min: 0, max: 16, value: 0, ancho: '9rem' },
        { id: 'fi', label: 'Row of the box (from 1)', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        { id: 'cj', label: 'Box column (from 1)', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        {
          id: 'unaMas', label: 'Fill in one more box', type: 'button',
          click: function (c) {
            var nn = 4;
            try { nn = alg().parseMat(String(c.A.value)).f; } catch (e) { nn = 4; }
            c.llenas.value = String(Math.min(nn * nn, ent(c.llenas.value, 0, 16, 0) + 1));
          }
        },
        {
          id: 'todas', label: 'Fill in all', type: 'button',
          click: function (c) {
            var nn = 4;
            try { nn = alg().parseMat(String(c.A.value)).f; } catch (e) { nn = 4; }
            c.llenas.value = String(nn * nn);
          }
        },
        {
          id: 'cero', label: 'Start over', type: 'button',
          click: function (c) { c.llenas.value = '0'; }
        },
        chips([
          {
            txt: 'Order 3 Classic', tip: 'the matrix of the examples in the section',
            set: { A: '1 2 3\n0 1 4\n5 6 0', llenas: 0, fi: 1, cj: 1 }
          },
          {
            txt: 'Order 2 · four attachments', tip: 'attachments are loose numbers',
            set: { A: '2 1\n1 1', llenas: 4, fi: 1, cj: 2 }
          },
          {
            txt: 'Order 3 complete', tip: 'the nine filled squares',
            set: { A: '2 0 1\n1 3 2\n1 1 1', llenas: 9, fi: 2, cj: 3 }
          },
          {
            txt: 'Order 4 · grid of 16', tip: 'each attachment is a determinant of order 3',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', llenas: 16, fi: 3, cj: 2 }
          },
          {
            txt: 'With zeros', tip: 'zeros make many attachments easy',
            set: { A: '3 0 0\n0 2 0\n0 0 5', llenas: 9, fi: 1, cj: 1 }
          },
          {
            txt: 'Unique · det = 0', tip: 'the matrix of attachments exists the same',
            set: { A: '1 2 3\n2 4 6\n1 0 1', llenas: 9, fi: 1, cj: 1 }
          },
          {
            txt: 'With fractions', tip: 'exact arithmetic, no approximate decimals',
            set: { A: '1/2 1\n3 -2', llenas: 4, fi: 2, cj: 1 }
          },
          {
            txt: 'With negatives', tip: 'eye to the board sign',
            set: { A: '-1 2 0\n3 -4 1\n2 1 -2', llenas: 9, fi: 2, cj: 2 }
          },
          {
            txt: 'Triangular order 3', tip: 'many attachments come out zero',
            set: { A: '2 5 1\n0 3 4\n0 0 1', llenas: 9, fi: 3, cj: 1 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'the A matrix', 4);
        var n = A.f;
        var llenas = ent(v.llenas, 0, n * n, 0);
        var i = ent(v.fi, 1, n, 1) - 1;
        var j = ent(v.cj, 1, n, 1) - 1;
        var adj = alg().matAdjuntos(A);
        var adjT = alg().matTrans(adj);
        var D = alg().det(A);

        var h = caja('Matrix A, square of order ' + n, alg().matTex(A));
        h += parrafo('The <b>matrix of attachments</b> ' + K('\\operatorname{Adj}(A)') +
          ' it is in the place (row) ' + K('i') + ', column ' + K('j') + ') the Attaché ' +
          K('A_{ij}') + ' of the element that occupies the same place. As this matrix is of order ' +
          n + ', we have to calculate ' + K(n + '^2 = ' + (n * n)) + ' and each one is a ' +
          'determinant of order ' + (n - 1) + ' with his sign.');

        h += figRejilla(A, adj, llenas, [i, j]);

        if (llenas === 0) {
          h += aviso('There is no box filled in yet. Click <b>Fill in a box ' +
            'more</b> to see the attachments one by one, in the order ' +
            K(texAdj(0, 0) + ',\\; ' + texAdj(0, 1) + ',\\; \\ldots') + 'or <b>Fill all </b> ' +
            'if you want to see them all at once.');
        }

        /* Tabla de las casillas ya rellenadas, con su menor y su signo. */
        if (llenas > 0) {
          h += titulo('The boxes filled, one by one');
          var filas = [], p, q, k;
          for (k = 0; k < llenas; k++) {
            p = Math.floor(k / n); q = k % n;
            var men = alg().menorComp(A, p, q);
            var sg = alg().signoAdj(p, q);
            filas.push([
              K(texAdj(p, q)),
              'row ' + (p + 1) + ', column ' + (q + 1),
              K(texMen(p, q) + ' = ' + FT(men)),
              K('(-1)^{' + (p + 1) + '+' + (q + 1) + '} = ' + (sg > 0 ? '+1' : '-1')),
              K(texAdj(p, q) + ' = ' + FT(alg().adjunto(A, p, q)))
            ]);
          }
          h += S.tabla(['Cofactor', 'Place (base 1)', 'minor', 'Sign of the Board', 'Value'], filas);
        }

        h += titulo('Where does the chosen box come from?');
        h += parrafo('You have chosen the box of the <b> row ' + (i + 1) + '</b> and the <b> column ' +
          (j + 1) + '</b>, i.e. the element attachment ' + K(texA(i, j) + ' = ' + FT(A.a[i][j])) +
          '. His row is crossed out y and the lower part of it is the lower part ' +
          'complementario ' + K(texMen(i, j)) + ') and the sign of the board is applied to it.');
        h += figMenor(A, i, j);
        h += caja('minor of the place (' + (i + 1) + ', ' + (j + 1) + ')',
          texMen(i, j) + ' = ' + (n > 2 ? alg().detTex(alg().subMat(A, i, j)) : FT(alg().menorComp(A, i, j))) +
          (n > 2 ? ' = ' + FT(alg().menorComp(A, i, j)) : ''));
        h += caja('Cofactor',
          texAdj(i, j) + ' = (-1)^{' + (i + 1) + '+' + (j + 1) + '}\\cdot' + texMen(i, j) + ' = ' +
          (alg().signoAdj(i, j) > 0 ? '' : '-') + '\\left(' + FT(alg().menorComp(A, i, j)) + '\\right) = ' +
          FT(alg().adjunto(A, i, j)));
        h += parrafo('<b>Typical mistake.</b> The sign applies to <b>minor</b>, not to the element ' +
          K(texA(i, j)) + ': the attachment is not calculated from the element itself, but from everything else ' +
          'what is left when you cross it out.');

        if (llenas >= n * n) {
          h += titulo('The attachment matrix and its transpose, side by side');
          h += caja('Full Grid',
            '\\operatorname{Adj}(A) = ' + alg().matTex(adj) + ' \\qquad ' +
            '\\operatorname{Adj}(A)^{t} = ' + alg().matTex(adjT));
          h += parrafo('The transpose is obtained by changing rows by columns: ' +
            'the Attachment ' + K(texAdj(0, 1)) + ' of ' + K('\\operatorname{Adj}(A)') + ' go to the place ' +
            '(2, 1) of ' + K('\\operatorname{Adj}(A)^{t}') + '. This is the one that appears in the ' +
            'formula of the inverse, ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + '.');
          h += aviso('<b>Two agreements in circulation.</b> Some books call ' +
            K('\\operatorname{Adj}(A)') + ' directly to the <b>transpose</b> of the matrix of ' +
            'cofactor, and then they write ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)') +
            ' without the t. Here is used the convention of the statement: ' + K('\\operatorname{Adj}(A)') +
            ' is the matrix that in place (i, j) carries ' + K('A_{ij}') + 'and in the formula of the ' +
            'the reverse is transposed. Always look at what convention the statement uses.');
        } else {
          h += aviso('Missing <b>' + (n * n - llenas) + '</b> boxes to fill. When the grid ' +
            'this full will appear ' + K('\\operatorname{Adj}(A)') + ' and its transpose.');
        }

        h += S.kvs([
          'orden = <b>' + n + '</b>',
          'attachments that must calcular = <b>' + (n * n) + '</b>',
          'casillas rellenas = <b>' + llenas + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          nomAdj(i, j) + ' = <b>' + numTxt(alg().adjunto(A, i, j)) + '</b>'
        ]);
        h += parrafo('<b>For the exam.</b> Always write the attachments on your site and with the sign ' +
          'if you leave the signs for the end, it is almost certain that you will lose some. ' +
          'And remember that the determinant goes free: ' +
          K('|A| = ' + texA(0, 0) + texAdj(0, 0) + ' + ' + texA(0, 1) + texAdj(0, 1) + ' + \\ldots') +
          ' is the development by the first row, which with this grid is already calculated.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     3 · Tema 2.14 · la identidad A·Adj(A)ᵗ = |A|·I
     ================================================================== */
  R.identidadAdj = function (node) {
    return S.shell(node, 'Identity A·Adj(A)ᵗ = |A|·I',
      'Write a matrix <b>square</b> of order 2, 3 or 4 by rows: <code>1 2 3; 0 1 4; 5 6 0</code> ' +
      '(or one row per line; fractions are worth like <code>1/2</code>). The applet does <b>really</b> ' +
      'the Product ' + K('A\\cdot\\operatorname{Adj}(A)^{t}') + ' and check that the matrix ' +
      'scalar which has the determinant on the whole diagonal and zeros outside. Choose a row and one ' +
      '<b> result column</b> (counting from <b>1</b>) to see why that element is worth ' +
      K('|A|') + ' or worth ' + K('0') + '.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'fi', label: 'Result row (from 1)', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        { id: 'cj', label: 'Result column (from 1)', type: 'number', min: 1, max: 4, value: 2, ancho: '11rem' },
        { id: 'ver', label: 'See the development of the chosen element', type: 'check', value: true, ancho: '15rem' },
        chips([
          {
            txt: 'Order 3 · element from outside', tip: 'one zero: row by attachments of another row',
            set: { A: '1 2 3\n0 1 4\n5 6 0', fi: 1, cj: 2, ver: true }
          },
          {
            txt: 'Order 3 · diagonal element', tip: 'the Determinant Comes',
            set: { A: '1 2 3\n0 1 4\n5 6 0', fi: 2, cj: 2, ver: true }
          },
          {
            txt: 'Order 2', tip: 'identity is seen at a glance',
            set: { A: '4 6\n1 2', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'Order 4', tip: 'with 16 attachments identity is still being fulfilled',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', fi: 3, cj: 1, ver: true }
          },
          {
            txt: 'Unique · det = 0', tip: 'the product exits the null matrix',
            set: { A: '1 2 3\n2 4 6\n1 0 1', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'Order 3 identity', tip: 'is its own attachment matrix',
            set: { A: '1 0 0\n0 1 0\n0 0 1', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'With fractions', tip: 'identity does not depend on the type of numbers',
            set: { A: '1/2 1\n3 -2', fi: 2, cj: 1, ver: true }
          },
          {
            txt: 'Without development', tip: 'only the product and the conclusion',
            set: { A: '2 0 1\n1 3 2\n1 1 1', fi: 1, cj: 1, ver: false }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'the A matrix', 4);
        var n = A.f;
        var i = ent(v.fi, 1, n, 1) - 1;
        var j = ent(v.cj, 1, n, 1) - 1;
        var adj = alg().matAdjuntos(A);
        var adjT = alg().matTrans(adj);
        var P = alg().matProd(A, adjT);
        var D = alg().det(A);
        var escalar = alg().matEscalar(alg().matIdentidad(n), D);
        var coincide = alg().matIgual(P, escalar);

        var h = caja('Matrix A and its attachment matrix',
          'A = ' + alg().matTex(A) + ' \\qquad \\operatorname{Adj}(A) = ' + alg().matTex(adj));
        h += caja('The transpose of the matrix of attachments',
          '\\operatorname{Adj}(A)^{t} = ' + alg().matTex(adjT));

        h += titulo('The product, actually');
        h += caja('Product A·Adj(A)ᵗ',
          'A\\cdot\\operatorname{Adj}(A)^{t} = ' + alg().matTex(A) + alg().matTex(adjT) + ' = ' +
          alg().matTex(P));
        h += caja('Y la matriz escalar |A|\u00B7I',
          '|A|\\cdot I = ' + FT(D) + '\\cdot' + alg().matTex(alg().matIdentidad(n)) + ' = ' +
          alg().matTex(escalar));
        if (coincide) {
          h += bien('<b>The two matrices match element by element:</b> ' +
            K('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I') + 'with ' + K('|A| = ' + FT(D)) + '.');
        } else {
          h += mal('Something doesn\'t add up in the check. Check the matrix you have written.');
        }
        h += figIdentidad(A, P, D, [i, j]);

        h += titulo('Why does it come out: reading element by element');
        h += parrafo('The element of the row ' + K('i') + ' and the column ' + K('j') +
          ' of the product is the row ' + K('i') + ' of ' + K('A') + ' multiplied by the column ' +
          K('j') + ' of ' + K('\\operatorname{Adj}(A)^{t}') + '. But the column ' + K('j') + ' of ' +
          'the transpose is the <b>row</b> ' + K('j') + ' of ' + K('\\operatorname{Adj}(A)') + ', is ' +
          'say the row attachments ' + K('j') + ' of ' + K('A') + '. So that element is ' +
          '<b>row i of A multiplied by the attachments of row j</b>:');
        h += op('\\left(A\\cdot\\operatorname{Adj}(A)^{t}\\right)_{ij} = ' +
          'a_{i1}A_{j1} + a_{i2}A_{j2} + \\cdots + a_{in}A_{jn}');
        h += S.tabla(['Case', 'What is Adding', 'How much it\'s worth', 'Subparagraph'], [
          [K('i = j') + ' (diagonal)', 'elements of a row by <b>their own</b> attachments: ' +
            'is the development of the determinant by that row', K('|A| = ' + FT(D)),
            'development by attachments (2.7)'],
          [K('i \\ne j') + ' (fuera)', 'elements of a row by attachments of <b>another</b> row',
            K('0'), 'the foreign row (2.7, applet <b>filaAjena</b>)']
        ]);
        h += parrafo('The off-diagonal case is exactly what you see in the applet ' +
          '<b>filaAjena</b> paragraph 2.7: multiply the elements of a line by ' +
          'attachments <b>other</b> line always gives zero, because it is equivalent to developing the ' +
          'of a matrix that has <b>two equal rows</b>.');

        if (v.ver) {
          var esDiag = (i === j);
          h += titulo('The chosen item: row ' + (i + 1) + ', column ' + (j + 1) +
            (esDiag ? ' (It\'s on the diagonal)' : ' (It\'s off the diagonal)'));
          var sumTex = [], sumTxt = [], q, tot = F0();
          for (q = 0; q < n; q++) {
            var a1 = A.a[i][q], aj = adj.a[j][q];
            sumTex.push(FT(a1) + '\\cdot' + S.parNegTex(FT(aj)));
            sumTxt.push(numTxt(a1) + ' \u00B7 ' + parTxt(aj));
            tot = tot.mas(a1.por(aj));
          }
          h += caja('Development of the element (' + (i + 1) + ', ' + (j + 1) + ')',
            '\\left(A\\cdot\\operatorname{Adj}(A)^{t}\\right)_{' + (i + 1) + (j + 1) + '} = ' +
            S.sumandosTex(sumTex) + ' = ' + FT(tot));
          h += parrafo('In plain text: ' + S.sumandosTxt(sumTxt) + ' = <b>' + numTxt(tot) + '</b>. ' +
            'Note that the negative summands are in parentheses: you never write ' +
            '«+ \u22123», sino «+ (\u22123)».');
          if (esDiag) {
            h += bien('Being on the diagonal, the attachments of the <b>own</b> row ' +
              (i + 1) + ': is the <b>development of the determinant by row ' + (i + 1) + '</b>, and by ' +
              'that comes out ' + K('|A| = ' + FT(D)) + '.');
            var dev = alg().desarrollo(A, 'fila', i);
            h += caja('The same development, seen as determinant', dev.tex);
          } else {
            h += bien('When off the diagonal, the attachments of the row have been used ' + (j + 1) +
              ' (a row <b>away</b>) with the elements of the row ' + (i + 1) + ': the result is ' +
              K('0') + '. It is the development of the determinant of the matrix that is obtained by putting the ' +
              'row ' + (i + 1) + ' of ' + K('A') + ' also in the place of the row ' + (j + 1) +
              ', i would have <b>two equal rows</b> hence, a null determinant.');
          }
        } else {
          h += aviso('Check the box <b>See the development of the chosen item</b> to see the sum ' +
            'it is the product that produces that element of the product.');
        }

        h += titulo('And here comes the formula of the inverse');
        h += S.paso(1, 'We just checked that ' +
          KD('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I'));
        if (!cero(D)) {
          h += S.paso(2, 'As ' + K('|A| = ' + FT(D) + ' \\ne 0') + ', we can divide the two ' +
            'members among this number:' +
            KD('A\\cdot\\left(\\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}\\right) = I'));
          h += S.paso(3, 'And that\'s just the definition of inverse: the matrix that multiplied ' +
            'by ' + K('A') + ' give the identity.' +
            KD('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t} = ' + alg().matTex(alg().matEscalar(adjT, F1().entre(D)))),
            'ap-paso-clave');
          h += caja('Product check',
            'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(A, alg().matEscalar(adjT, F1().entre(D)))) +
            ' = I \\quad \\checkmark');
        } else {
          h += S.paso(2, 'But here ' + K('|A| = 0') + 'So the product comes out ' +
            '<b>null matrix</b> it cannot be divided between ' + K('|A|') + 'The matrix is ' +
            '<b>single</b> and has no inverse.', 'ap-paso-clave');
          h += mal('With ' + K('|A| = 0') + ' the identity is still true (' +
            K('A\\cdot\\operatorname{Adj}(A)^{t} = 0\\cdot I = 0') + '), but it no longer serves ' +
            'to solve the inverse: divide by zero is forbidden.');
        }

        h += S.kvs([
          'orden = <b>' + n + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          'producto = <b>' + (coincide ? 'scalar matrix' : 'revisar') + '</b>',
          'elemento (' + (i + 1) + ', ' + (j + 1) + ') = <b>' + numTxt(P.a[i][j]) + '</b>',
          'tipo = <b>' + (cero(D) ? 'singular' : 'regular') + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     4 · Tema 2.15 · la inversa por determinantes, paso a paso
     ================================================================== */
  var PASOS_INV = [
    'Step 1 · the determinant',
    'Step 2 · Is it different from zero?',
    'Step 3 · the attachment matrix',
    'Step 4 · transpose of the attachment matrix',
    'Step 5 · divide by the determinant',
    'Step 6 · check A·A⁻¹ = I'
  ];

  R.inversaDet = function (node) {
    return S.shell(node, 'Inverse by determinants, step by step',
      'The formula is ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + ' and it runs ' +
      'always in the same order: determinant, check that it is not zero, matrix of attachments, ' +
      'transpose, divide. Type the matrix in rows: <code>1 2 3; 0 1 4; 5 6 0</code> (or a row ' +
      'per line; fractions such as <code>1/2</code> and decimals with commas such as <code>0.5</code> are valid. ' +
      'Use <b>Next</b> to advance one at a time, or <b>See all steps</b> to see them ' +
      'with a bang. In the end, the check ' + K('A\\cdot A^{-1} = I') + ' it is truly done, ' +
      'multiplying the two matrices.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'paso', label: 'Steps seen', type: 'number', min: 1, max: 6, value: 1, ancho: '9rem' },
        {
          id: 'sig', label: 'Next step', type: 'button',
          click: function (c) { c.paso.value = String(Math.min(6, ent(c.paso.value, 1, 6, 1) + 1)); }
        },
        {
          id: 'ant', label: 'Previous Step', type: 'button',
          click: function (c) { c.paso.value = String(Math.max(1, ent(c.paso.value, 1, 6, 1) - 1)); }
        },
        {
          id: 'todo', label: 'See all steps', type: 'button',
          click: function (c) { c.paso.value = '6'; }
        },
        {
          id: 'reinicia', label: 'Back to top', type: 'button',
          click: function (c) { c.paso.value = '1'; }
        },
        chips([
          {
            txt: 'Order 3 · inverse integer', tip: 'determinant 1: No fractions appear',
            set: { A: '1 0 0\n2 1 0\n3 4 1', paso: 6 }
          },
          {
            txt: 'Order 3 Classic', tip: 'the inverse has fractions',
            set: { A: '1 2 3\n0 1 4\n5 6 0', paso: 6 }
          },
          {
            txt: 'Order 2', tip: 'the Shortest Case',
            set: { A: '4 6\n1 2', paso: 6 }
          },
          {
            txt: 'Order 4', tip: 'sixteen attachments of order 3',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', paso: 6 }
          },
          {
            txt: 'Step by step from the beginning', tip: 'only the Determinant',
            set: { A: '2 0 1\n1 3 2\n1 1 1', paso: 1 }
          },
          {
            txt: 'Singular · there is no inverse', tip: 'the process stops in step 2',
            set: { A: '1 2 3\n2 4 6\n1 0 1', paso: 6 }
          },
          {
            txt: 'With starting fractions', tip: 'exact arithmetic',
            set: { A: '1/2 1\n3 -2', paso: 6 }
          },
          {
            txt: 'With comma decimals', tip: '0.5 is read as 1/2',
            set: { A: '0,5 1\n2 3', paso: 6 }
          },
          {
            txt: 'Non-square (notice)', tip: 'without inverse per dimension',
            set: { A: '1 2 3\n4 5 6', paso: 6 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the A matrix', 4, 4);
        var paso = ent(v.paso, 1, 6, 1);
        var res = alg().inversaDet(A);
        var h = caja('Matrix A, of dimension ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== A.c) {
          h += mal('<b>This matrix cannot have inverse: it is not square.</b> ' + S.esc(res.motivo));
          h += parrafo('The inverse must comply ' + K('A\\cdot A^{-1} = A^{-1}\\cdot A = I') +
            ', and for the two products to exist and give the same identity it takes so many ' +
            'rows as columns. In addition, without being square it has neither determinant nor attachments.');
          h += pista('Remove a column or add a row, for example <code>1 2; 3 4</code>.');
          return h;
        }

        var n = A.f, D = res.det;
        h += parrafo('The path is always the same: <b>' + PASOS_INV.join('</b> \u2192 <b>') +
          '</b>. Now you\'re watching ' + (paso >= 6 ? 'all the steps' : 'the ' + paso +
          ' first steps') + ' of ' + (cero(D) ? '2 (the process stops before)' : '6') + '.');

        /* Paso 1 · determinante */
        h += titulo(PASOS_INV[0]);
        var DP = alg().detPasos(A);
        h += S.paso(1, 'Everything starts with the determinant, because that is what decides if there is an inverse.' +
          KD(DP.tex) + '<p class="detf-txt detd-txt">' + K('|A| = ' + FT(D)) + '</p>');
        h += S.resultado(K('|A| = ' + FT(D)), 'determinant of the matrix');

        if (paso < 2) {
          h += aviso('Press <b>Next</b> to check if that determinant is non-zero.');
          return h;
        }

        /* Paso 2 · ¿es distinto de cero? */
        h += titulo(PASOS_INV[1]);
        if (cero(D)) {
          h += mal('<b>' + K('|A| = 0') + ': the matrix is singular and has no inverse.</b> ' +
            'The process stops here, because the last step would ask to divide between ' +
            K('|A|') + ' it cannot be divided by zero.');
          h += parrafo(S.esc(res.motivo));
          h += parrafo('That the matrix is singular is not an account failure: it means that its ' +
            'rows are linearly dependent, ' + K('\\operatorname{rg}(A) = ' + alg().rango(A) +
            ' < ' + n) + ', and a matrix that "loses information" cannot be undone ' +
            'multiplying by another.');
          h += figVeredicto({
            regular: false, orden: n, rango: alg().rango(A), detTxt: numTxt(D)
          });
          h += S.kvs([
            'orden = <b>' + n + '</b>',
            '|A| = <b>' + numTxt(D) + '</b>',
            'rg(A) = <b>' + alg().rango(A) + '</b>',
            'tipo = <b>singular</b>',
            'inversa = <b>does not exist</b>'
          ]);
          return h;
        }
        h += bien('<b>' + K('|A| = ' + FT(D) + ' \\ne 0') + '</b>: the matrix is <b>regular</b> and the ' +
          'inverse exists (and is unique). We can go on.');
        if (paso < 3) {
          h += aviso('Press <b>Next</b> to build the attachment matrix.');
          return h;
        }

        /* Paso 3 · matriz de los adjuntos */
        h += titulo(PASOS_INV[2]);
        h += S.paso(3, S.esc(res.pasos[1].descripcion) + KD(res.pasos[1].tex));
        var filasAdj = [], p, q;
        for (p = 0; p < n; p++) {
          for (q = 0; q < n; q++) {
            filasAdj.push([
              K(texAdj(p, q)),
              'row ' + (p + 1) + ', column ' + (q + 1),
              K('(-1)^{' + (p + 1) + '+' + (q + 1) + '}'),
              K(texMen(p, q) + ' = ' + FT(alg().menorComp(A, p, q))),
              K(FT(alg().adjunto(A, p, q)))
            ]);
          }
        }
        h += S.tabla(['Cofactor', 'Place (base 1)', 'Sign', 'minor', 'Value'], filasAdj);
        if (paso < 4) {
          h += aviso('Press <b>Next</b> to transpose the attachment matrix.');
          return h;
        }

        /* Paso 4 · transpuesta */
        h += titulo(PASOS_INV[3]);
        h += S.paso(4, S.esc(res.pasos[2].descripcion) + KD(res.pasos[2].tex));
        h += caja('Both, side by side',
          '\\operatorname{Adj}(A) = ' + alg().matTex(res.adj) + ' \\qquad ' +
          '\\operatorname{Adj}(A)^{t} = ' + alg().matTex(res.adjT));
        h += parrafo('<b>Typical mistake.</b> Forget the transposition. In order 2 almost no ' +
          'is noted (only two elements are exchanged), but in order 3 gives a distinct matrix ' +
          'and the final check fails.');
        if (paso < 5) {
          h += aviso('Press <b>Next</b> to divide between the determinant.');
          return h;
        }

        /* Paso 5 · dividir entre el determinante */
        h += titulo(PASOS_INV[4]);
        h += S.paso(5, S.esc(res.pasos[3].descripcion) + KD(res.pasos[3].tex), 'ap-paso-clave');
        h += S.resultado(K('A^{-1} = ' + alg().matTex(res.inv)), 'inverse Matrix');
        h += parrafo('Fractions are left <b>exact</b>: ' +
          K(alg().matTex(res.inv)) + ' it does not become a decimal. A third is written with ' +
          'rounded decimals would no longer meet ' + K('A\\cdot A^{-1} = I') + '.');
        if (paso < 6) {
          h += aviso('Press <b>Next</b> to do the check ' +
            K('A\\cdot A^{-1} = I') + '.');
          return h;
        }

        /* Paso 6 · comprobación de verdad */
        h += titulo(PASOS_INV[5]);
        var PI = alg().matProd(A, res.inv);
        var IP = alg().matProd(res.inv, A);
        h += caja('On the left',
          'A\\cdot A^{-1} = ' + alg().matTex(A) + alg().matTex(res.inv) + ' = ' + alg().matTex(PI));
        h += caja('To the right',
          'A^{-1}\\cdot A = ' + alg().matTex(res.inv) + alg().matTex(A) + ' = ' + alg().matTex(IP));
        if (alg().esIdentidad(PI) && alg().esIdentidad(IP)) {
          h += bien('<b>The two products give the identity</b> ' + K('I_{' + n + '}') +
            'The inverse is well calculated. ' + K('\\checkmark'));
        } else {
          h += mal('The check has not gone out: check the matrix you have written.');
        }
        h += parrafo('Comparison with Gauss-Jordan: the method of determinants forces ' +
          'calcular ' + K(n + '^2 = ' + (n * n)) + ' determinants of Order ' + (n - 1) +
          ' more about Order ' + n + '. For order 2 and order 3 is comfortable; for orders ' +
          'the older ones usually leave faster Gauss-Jordan, although the two methods give ' +
          'exactly the same matrix.');
        h += S.kvs([
          'orden = <b>' + n + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          'adjuntos calculados = <b>' + (n * n) + '</b>',
          'tipo = <b>regular</b>',
          'verification = <b>' + (alg().esIdentidad(PI) ? 'correct' : 'revisar') + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     5 · Tema 2.15 · la regla rápida del orden 2
     ================================================================== */
  R.inversa2x2Det = function (node) {
    return S.shell(node, 'The fast rule of order 2',
      'For the order 2, and <b> only</b> for the order 2, the general formula becomes a ' +
      'a recipe that you learn by heart: <b>interchange</b> elements of the diagonal ' +
      'the main, if <b>change the sign</b> high school and it\'s all divided between the ' +
      'determinant. Write the matrix in rows: <code>4 6; 1 2</code> (or one row per line; they are worth ' +
      'fractions like <code>1/2</code> and decimals with comma like <code>0.5</code>). The applet draws ' +
      'the recipe with arrows and check that it gives the same thing as the general formula ' +
      K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + '.',
      [
        {
          id: 'A', label: 'Matrix A (order 2)', type: 'textarea', rows: 3,
          value: '4 6\n1 2', ancho: '15rem'
        },
        { id: 'ver', label: 'Compare with the general formula', type: 'check', value: true, ancho: '15rem' },
        chips([
          { txt: 'det = 2 · with fractions', tip: 'appear 1/2 y −3/2', set: { A: '4 6\n1 2', ver: true } },
          { txt: 'det = 1 · inversa entera', tip: 'not to be divided', set: { A: '2 1\n1 1', ver: true } },
          { txt: 'det = −1', tip: 'look at the signs', set: { A: '1 2\n3 5', ver: true } },
          { txt: 'With a zero', tip: 'triangular order 2', set: { A: '3 0\n2 1', ver: true } },
          { txt: 'With negatives', tip: 'sign changes look better', set: { A: '-1 2\n3 -4', ver: true } },
          { txt: 'With starting fractions', tip: '1/2 in the matrix', set: { A: '1/2 1\n3 -2', ver: true } },
          { txt: 'Decimals with coma', tip: '0.5 is read as 1/2', set: { A: '0,5 1\n2 3', ver: true } },
          { txt: 'Unique · det = 0', tip: 'proportional rows, there is no inverse', set: { A: '1 2\n2 4', ver: true } },
          { txt: 'Identity', tip: 'it is its own inverse', set: { A: '1 0\n0 1', ver: true } },
          { txt: 'Order 3 (notice)', tip: 'the recipe is not valid for order 3', set: { A: '1 2 3\n0 1 4\n5 6 0', ver: true } }
        ])
      ],
      safe(function (v) {
        var A0 = leeCuadrada(v.A, 'the A matrix', 4);
        if (A0.f !== 2) {
          var h0 = caja('Matrix A, of order ' + A0.f, alg().matTex(A0));
          h0 += aviso('<b>This recipe is only valid for order 2.</b> Your matrix is of order ' + A0.f +
            ', and there is no short recipe: you have to calculate the ' + (A0.f * A0.f) +
            ' attachments, transpose and divide. Use the applet <b>Inverse by determinants, step to ' +
            'step</b> for that case.');
          var rr = alg().inversaDet(A0);
          if (rr.existe) {
            h0 += caja('Its inverse by the general formula', 'A^{-1} = ' + alg().matTex(rr.inv));
          } else {
            h0 += mal('In addition, this matrix is singular: ' + S.esc(rr.motivo));
          }
          h0 += pista('Write an matrix of order 2, for example <code>4 6; 1 2 </code>.');
          return h0;
        }
        var A = A0;
        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var D = alg().det(A);
        var h = caja('Matrix A, of order 2', alg().matTex(A));

        h += titulo('Step 1 · the determinant');
        h += caja('In order 2 the determinant is the difference of the two crossed products',
          '|A| = a_{11}a_{22} - a_{12}a_{21} = ' + FT(a) + '\\cdot' + S.parNegTex(FT(d)) + ' - ' +
          FT(b) + '\\cdot' + S.parNegTex(FT(c)) + ' = ' + FT(D));
        if (cero(D)) {
          h += mal('<b>' + K('|A| = 0') + '</b>: the matrix is <b>single</b> and has no inverse. The ' +
            'the recipe is half-measured because the last step is to divide by the determinant.');
          h += parrafo('Check that the two rows are proportional or that there is a row of zeros: ' +
            'in order 2, ' + K('|A| = 0') + ' means exactly that a row is multiple ' +
            'of the other.');
          h += figVeredicto({ regular: false, orden: 2, rango: alg().rango(A), detTxt: numTxt(D) });
          return h;
        }
        h += bien(K('|A| = ' + FT(D) + ' \\ne 0') + 'The inverse exists.');

        h += titulo('Step 2 · the visual recipe');
        h += figReceta(A, D);
        h += S.tabla(['Place (base 1)', 'In A', 'In the recipe', 'What has been done'], [
          ['row 1, column 1', K(FT(a)), K(FT(d)), 'llega ' + K(texA(1, 1)) + ': exchange of the main diagonal'],
          ['row 1, column 2', K(FT(b)), K(FT(b.opuesto())), 'sign change (secondary diagonal)'],
          ['row 2, column 1', K(FT(c)), K(FT(c.opuesto())), 'sign change (secondary diagonal)'],
          ['row 2, column 2', K(FT(d)), K(FT(a)), 'llega ' + K(texA(0, 0)) + ': exchange of the main diagonal']
        ]);
        var receta = alg().matDe([[d, b.opuesto()], [c.opuesto(), a]]);
        var inv = alg().matEscalar(receta, F1().entre(D));
        h += caja('Step 3 · divide between the determinant',
          'A^{-1} = \\dfrac{1}{|A|}' + alg().matTex(receta) + ' = \\dfrac{1}{' + FT(D) + '}' +
          alg().matTex(receta) + ' = ' + alg().matTex(inv));
        h += S.resultado(K('A^{-1} = ' + alg().matTex(inv)), 'inverse of the fast rule');

        if (v.ver) {
          h += titulo('Does it match the general formula?');
          var res = alg().inversaDet(A);
          h += caja('Matrix of attachments and their transpose',
            '\\operatorname{Adj}(A) = ' + alg().matTex(res.adj) + ' \\qquad ' +
            '\\operatorname{Adj}(A)^{t} = ' + alg().matTex(res.adjT));
          h += parrafo('In order 2 the four attachments are loose numbers: ' +
            K(texAdj(0, 0) + ' = ' + FT(res.adj.a[0][0])) + ', ' +
            K(texAdj(0, 1) + ' = ' + FT(res.adj.a[0][1])) + ', ' +
            K(texAdj(1, 0) + ' = ' + FT(res.adj.a[1][0])) + ' and ' +
            K(texAdj(1, 1) + ' = ' + FT(res.adj.a[1][1])) +
            ', because the least complementary of each element is the only number that remains ' +
            'when you cross out your row y your column. When transposing, the recipe matrix appears alone.');
          h += caja('By the general formula', 'A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t} = ' +
            alg().matTex(res.inv));
          if (alg().matIgual(inv, res.inv)) {
            h += bien('<b>The two matrices coincide element by element.</b> The recipe is no other ' +
              'formula: is the general formula written for order 2.');
          } else {
            h += mal('Do not match: check the matrix you have written.');
          }
          h += caja('Product check',
            'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(A, inv)) + ' = I \\quad \\checkmark');
        } else {
          h += aviso('Check the box <b>Compare with the general formula</b> to see that the ' +
            'the recipe is exactly ' + K('\\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + ' in order 2.');
        }

        h += S.kvs([
          '|A| = <b>' + numTxt(D) + '</b>',
          'inversa (1,1) = <b>' + numTxt(inv.a[0][0]) + '</b>',
          'inversa (1,2) = <b>' + numTxt(inv.a[0][1]) + '</b>',
          'inversa (2,1) = <b>' + numTxt(inv.a[1][0]) + '</b>',
          'inversa (2,2) = <b>' + numTxt(inv.a[1][1]) + '</b>'
        ]);
        h += parrafo('<b>Warning.</b> This recipe <b>no</b> is generalized: in order 3 it is not enough to ' +
          'exchange and change signs. There you have to calculate the nine attachments, transpose and ' +
          'divide between the determinant.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     Azar reproducible: todo lo que se genera al azar en este módulo
     depende de una semilla visible, para que el mismo número dé
     siempre el mismo ejercicio (y los tests puedan comprobarlo).
     ================================================================== */
  function mulberry32(semilla) {
    var t = (semilla >>> 0) || 1;
    return function () {
      t = (t + 0x6D2B79F5) >>> 0;
      var r = Math.imul(t ^ (t >>> 15), 1 | t);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }
  function dado(rnd, min, max) { return min + Math.floor(rnd() * (max - min + 1)); }
  function dadoNoCero(rnd, min, max) {
    var v = dado(rnd, min, max), n = 0;
    while (v === 0 && n++ < 20) v = dado(rnd, min, max);
    return v === 0 ? 1 : v;
  }
  function elige(rnd, lista) { return lista[dado(rnd, 0, lista.length - 1)]; }
  /* Matriz de enteros n×m con la semilla dada. */
  function matNums(rnd, f, c, min, max) {
    var a = [], i, j;
    for (i = 0; i < f; i++) {
      a.push([]);
      for (j = 0; j < c; j++) a[i].push(new Frac(dado(rnd, min, max)));
    }
    return alg().matDe(a);
  }
  /* Matriz cuadrada REGULAR (determinante no nulo) de orden n. */
  function matRegular(rnd, n, min, max) {
    var A = matNums(rnd, n, n, min, max), intentos = 0;
    while (cero(alg().det(A)) && intentos++ < 60) A = matNums(rnd, n, n, min, max);
    if (cero(alg().det(A))) {
      A = alg().matIdentidad(n);
      A.a[0][0] = new Frac(dadoNoCero(rnd, 2, 5));
    }
    return A;
  }
  /* Matriz cuadrada SINGULAR: una fila combinación de las otras. */
  function matSingular(rnd, n, min, max) {
    var A = matNums(rnd, n, n, min, max);
    var f0 = dado(rnd, 0, n - 1), f1 = (f0 + 1 + dado(rnd, 0, n - 2)) % n;
    var lam = new Frac(dadoNoCero(rnd, -3, 3));
    var j;
    for (j = 0; j < n; j++) A.a[f1][j] = A.a[f0][j].por(lam);
    return A;
  }

  /* ==================================================================
     6 · Tema 2.15 · ¿regular o singular?
     ================================================================== */
  R.existeInversa = function (node) {
    return S.shell(node, 'Regular or singular? The Determinant Criterion',
      'A square matrix has an inverse <b> if and only if</b> its determinant is not zero. Write one ' +
      'square matrix per row: <code>2 1; 1 1</code> (or one row per line; fractions are worth as ' +
      '<code>1/2</code>) and the applet classifies it. Below is one <b>battery</b> of matrices already ' +
      'classified and an <b>quick decision game</b>: look at the matrix, decide if you have ' +
      'inversely, type <code>if</code> or <code>no</code> and tap <b>Check</b>. The accountant takes ' +
      'the right ones.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'semilla', label: 'Seed of the game', type: 'number', min: 1, max: 999, value: 7, ancho: '9rem' },
        { id: 'n', label: 'Game Matrix No', type: 'number', min: 1, max: 99, value: 1, ancho: '10rem' },
        {
          id: 'resp', label: 'Does it have reverse? (yes/no)', type: 'text',
          value: '', ancho: '11rem', place: 'yes or no'
        },
        {
          id: 'comprueba', label: 'Check', type: 'button',
          click: function (c, api) { c._verJuego = true; if (api && api.run) api.run(); }
        },
        {
          id: 'otra', label: 'Another matrix of the game', type: 'button',
          click: function (c) {
            c.n.value = String(Math.min(99, ent(c.n.value, 1, 99, 1) + 1));
            c.resp.value = '';
          }
        },
        {
          id: 'reinicia', label: 'Restart the bookmark', type: 'button',
          click: function (c) { c.n.value = '1'; c.resp.value = ''; }
        },
        chips([
          { txt: 'Regular order 3', tip: 'non-zero determinant', set: { A: '1 2 3\n0 1 4\n5 6 0' } },
          { txt: 'Singular · proportional row', tip: 'the second row is twice the first', set: { A: '1 2 3\n2 4 6\n1 0 1' } },
          { txt: 'Single · row of zeros', tip: 'a null row is sufficient', set: { A: '1 2 3\n0 0 0\n5 6 0' } },
          { txt: 'Singular · row sum of the others', tip: 'less obvious dependence', set: { A: '1 2 3\n2 1 0\n3 3 3' } },
          { txt: 'Identity', tip: 'the most regular case of all', set: { A: '1 0 0\n0 1 0\n0 0 1' } },
          { txt: 'Triangular with zeros on the diagonal', tip: 'the determinant is the product of the diagonal', set: { A: '2 5 1\n0 0 3\n0 0 4' } },
          { txt: 'Regular Order 2', tip: 'the Shortest Case', set: { A: '4 6\n1 2' } },
          { txt: 'Order 4 Regular', tip: 'the criterion is the same', set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2' } },
          { txt: 'With fractions', tip: 'exact arithmetic', set: { A: '1/2 1\n3 -2' } },
          { txt: 'Non-square (notice)', tip: 'without determinant, without inverse', set: { A: '1 2 3\n4 5 6' } }
        ])
      ],
      safe(function (v, ctl) {
        var h = '';
        var A = leeM(v.A, 'the A matrix', 4, 4);
        h += caja('Matrix A, of dimension ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== A.c) {
          h += mal('<b>It is not square</b>, so it doesn\'t even have a determinant: the question ' +
            '“regular or singular” is only made to square matrices, and a matrix does not ' +
            'the square never has an inverse.');
          h += pista('Write as many rows as columns, for example <code>2 1; 1 1</code>.');
          return h;
        }
        var n = A.f, D = alg().det(A), rg = alg().rango(A), regular = !cero(D);

        h += titulo('The verdict');
        h += caja('Determinant', '|A| = ' + alg().detTex(A) + ' = ' + FT(D));
        if (regular) {
          h += bien('<b>REGULAR Matrix</b> (it is also said <b>inversible</b> or <b>no ' +
            'singular</b>): ' + K('|A| = ' + FT(D) + ' \\ne 0') + ', so that ' + K('A^{-1}') +
            ' it exists and is unique.');
        } else {
          h += mal('<b>SINGULAR Matrix</b>: ' + K('|A| = 0') + ', so <b>no</b> it has inverse.');
        }
        h += figVeredicto({ regular: regular, orden: n, rango: rg, detTxt: numTxt(D) });

        h += titulo('Three ways to say the same thing');
        h += S.tabla(['It\'s called like that...', 'Regular Matrix', 'Singular matrix'], [
          ['with the determinant', K('|A| \\ne 0'), K('|A| = 0')],
          ['with the range', K('\\operatorname{rg}(A) = n') + ' (maximum rank)', K('\\operatorname{rg}(A) < n')],
          ['with the rows', 'the ' + K('n') + ' rows are <b>linearly independent</b>',
            'some row is a linear combination of the others'],
          ['with the inverse', 'exists ' + K('A^{-1}') + ' and is unique', 'there is no inverse']
        ]);
        h += parrafo('The four rows of the table are <b>itself</b> property seen from four ' +
          'sites. If one row depends on the others, when making zeros by Gauss a null row appears, ' +
          'the Determinant Leaves ' + K('0') + ' and the low range: everything fits. In your matrix, ' +
          K('\\operatorname{rg}(A) = ' + rg) + ' and the order is ' + K(String(n)) + ', ' +
          (regular ? 'which match: maximum range.' : 'that don\'t match: Lack of range.'));
        if (regular) {
          var res = alg().inversaDet(A);
          h += caja('And this is your inverse', 'A^{-1} = ' + alg().matTex(res.inv));
        } else {
          h += parrafo('Being singular there is nothing to calculate: there is no matrix ' + K('B') +
            ' with ' + K('A\\cdot B = I') + '. If there were, taking determinants would come out ' +
            K('|A|\\cdot|B| = |I| = 1') + 'impossible with ' + K('|A| = 0') + '.');
        }

        h += titulo('Matrix battery for sorting');
        h += parrafo('Five matrices with trick: in all it is enough <b>to look</b> before calculating. ' +
          'Zeros, repeated rows and proportional rows give away singular ones.');
        var bat = [
          { t: '2 1; 4 2', p: 'the second row is twice the first' },
          { t: '3 0 0; 0 2 0; 0 0 5', p: 'diagonal with all non-zero elements' },
          { t: '1 2 3; 4 5 6; 7 8 9', p: 'the third row is twice the second minus the first' },
          { t: '1 1 0; 0 1 1; 1 0 1', p: 'no row jumps in sight: you have to calculate' },
          { t: '5 7 2; 0 0 0; 1 2 3', p: 'a row of zeros' }
        ];
        var filasBat = bat.map(function (b) {
          var M = alg().parseMat(b.t);
          var d = alg().det(M);
          return [
            K(alg().matTex(M)),
            K('|A| = ' + FT(d)),
            cero(d) ? '<b class="ap-ko">singular</b>' : '<b class="ap-ok">regular</b>',
            cero(d) ? 'has no inverse' : 'has inverse',
            b.p
          ];
        });
        h += S.tabla(['Matrix', 'Determinant', 'Type', 'Reverse?', 'Where you see it'], filasBat);

        /* ---- juego de decisión rápida ---- */
        h += titulo('Quick decision game');
        var semilla = ent(v.semilla, 1, 999, 7);
        var idx = ent(v.n, 1, 99, 1);
        var rnd = mulberry32(semilla * 7919 + idx * 104729);
        var orden = dado(rnd, 2, 3);
        var quiero = rnd() < 0.5;
        var M = quiero ? matRegular(rnd, orden, -4, 4) : matSingular(rnd, orden, -4, 4);
        var dM = alg().det(M);
        var esRegular = !cero(dM);
        h += parrafo('Matrix No <b>' + idx + '</b> of the series with seed <b>' + semilla +
          '</b>. Decide <b>head-on</b> if it has an inverse, write <code>if</code> or <code>no</code> ' +
          'in the box y press <b>Check</b>.');
        h += caja('Game Matrix', alg().matTex(M));

        var marc = ctl && ctl._marcadorEI;
        if (!marc) { marc = { hechas: {}, aciertos: 0, fallos: 0, racha: 0 }; if (ctl) ctl._marcadorEI = marc; }

        var resp = String(v.resp === undefined || v.resp === null ? '' : v.resp).trim().toLowerCase()
          .replace(/\u00ED/g, 'i').replace(/[.,;!?]/g, '');
        var dijoSi = (resp === 'si' || resp === 's' || resp === 'sí' || resp === 'yes' || resp === 'regular');
        var dijoNo = (resp === 'no' || resp === 'n' || resp === 'singular');

        if (resp === '') {
          h += aviso('Type <code>if</code> or <code>no</code> in the box ' +
            '<b>Is it reverse?</b> and press <b>Check</b>.');
        } else if (!dijoSi && !dijoNo) {
          h += aviso('I don’t understand the answer.”' + S.esc(resp) + '». Write exactly ' +
            '<code>if</code> or <code>no</code>.');
        } else {
          var acierta = (dijoSi === esRegular);
          var clave = 'm' + semilla + '-' + idx;
          if (marc.hechas[clave] === undefined) {
            marc.hechas[clave] = acierta;
            if (acierta) { marc.aciertos++; marc.racha++; } else { marc.fallos++; marc.racha = 0; }
          } else if (marc.hechas[clave] !== acierta) {
            if (acierta) { marc.aciertos++; marc.fallos--; marc.racha++; }
            else { marc.aciertos--; marc.fallos++; marc.racha = 0; }
            marc.hechas[clave] = acierta;
          }
          if (acierta) {
            h += bien('<b>Right!</b> ' + K('|A| = ' + FT(dM)) + 'So the matrix is ' +
              (esRegular ? '<b>regular</b> and yes, it has inverse.' : '<b>single</b> and has no inverse.'));
          } else {
            h += mal('<b>No.</b> ' + K('|A| = ' + FT(dM)) + 'So the matrix is ' +
              (esRegular ? '<b>regular</b>: it has inverse.' : '<b>single</b>: it has no inverse.'));
            h += parrafo('<b>Why:</b> ' + (esRegular
              ? 'sus ' + orden + ' the rows are linearly independent, the range is ' + orden +
                ' (the maximum) and the determinant is not nullified.'
              : 'one row is a multiple of another, so the range is less than ' + orden +
                ' and the determinant is nullified. Always look for proportional rows before calculating.'));
          }
          h += caja('The Determinant, to See', '|A| = ' + alg().detTex(M) + ' = ' + FT(dM));
        }
        h += figMarcador(marc.aciertos, marc.fallos, marc.racha, 'Quick Decision Game Marker');
        h += S.kvs([
          '|A| = <b>' + numTxt(D) + '</b>',
          'rg(A) = <b>' + rg + '</b>',
          'tipo = <b>' + (regular ? 'regular' : 'singular') + '</b>',
          'the success of the juego = <b>' + marc.aciertos + '</b>',
          'racha = <b>' + marc.racha + '</b>'
        ]);
        h += parrafo('<b>Exam trick.</b> Before you start calculating the determinant, see if ' +
          'there is a row (or column) of zeros, two equal lines or two proportional: in those ' +
          'three cases are decisive ' + K('0') + ' without making an account, and the matrix is ' +
          'singular.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     7 · Tema 2.15 · inversa de una matriz con parámetro
     ================================================================== */
  R.inversaParam = function (node) {
    return S.shell(node, 'Inverse of an matrix with parameter',
      'Write the matrix by putting the letter of the parameter where it is needed: ' +
      '<code>1 1; 1 k 1; 1 k 1</code> (one row per line or separated by ‘;’). The elements can ' +
      'be numbers (<code>3</code>, <code>-2</code>, <code>1/2</code>) or expressions in the letter: ' +
      '<code>k</code>, <code>k-1</code>, <code>2k+3</code>, <code>k^2</code>. The applet calculates ' +
      K('|A|') + ' as <b> polynomial</b> in the parameter, solves ' + K('|A| = 0') + ', dice ' +
      'for which values <b> not </b> the inverse exists and for which yes, it marks them on a real line ' +
      'and, if you want, calculate the inverse at a specific value.',
      [
        {
          id: 'A', label: 'Matrix with parameter (one row per line)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Letra of the parameter', type: 'text', value: 'k', ancho: '7rem' },
        { id: 'k0', label: 'Evaluate the inverse in value', type: 'text', value: '2', ancho: '11rem' },
        { id: 'evalua', label: 'Calculate the inverse at that value', type: 'check', value: true, ancho: '15rem' },
        chips([
          {
            txt: 'Two prohibited values', tip: 'the determinant is annulled in two places',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '2', evalua: true }
          },
          {
            txt: 'A single prohibited value', tip: 'double Root',
            set: { A: 'k 1\n1 k', letra: 'k', k0: '3', evalua: true }
          },
          {
            txt: 'Order 2 simple', tip: 'determinant of first degree',
            set: { A: 'k 2\n1 3', letra: 'k', k0: '1', evalua: true }
          },
          {
            txt: 'Always Inversible', tip: 'the determinant never cancels',
            set: { A: 'k 1\n-1 k', letra: 'k', k0: '0', evalua: true }
          },
          {
            txt: 'Never Inversible', tip: 'the determinant is identically zero',
            set: { A: '1 k\n2 2k', letra: 'k', k0: '5', evalua: true }
          },
          {
            txt: 'With K-1 and 2K', tip: 'longer expressions',
            set: { A: 'k-1 2\n3 2k', letra: 'k', k0: '2', evalua: true }
          },
          {
            txt: 'Other letter: m', tip: 'the parameter does not have to be called k',
            set: { A: 'm 1 0\n0 m 1\n1 0 m', letra: 'm', k0: '2', evalua: true }
          },
          {
            txt: 'With k squared', tip: 'k^2 in an element',
            set: { A: 'k^2 1\n1 1', letra: 'k', k0: '3', evalua: true }
          },
          {
            txt: 'Only the studio', tip: 'not evaluated in any value',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '2', evalua: false }
          },
          {
            txt: 'Prohibited value (notice)', tip: 'evaluating where there is no inverse',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '1', evalua: true }
          }
        ])
      ],
      safe(function (v) {
        var letra = String(v.letra || 'k').trim().toLowerCase().charAt(0) || 'k';
        if (!/^[a-z]$/.test(letra)) {
          throw Error('The parameter letter should be a single letter, e.g. k, m or t.');
        }
        var Q = alg().parseMatParam(String(v.A || ''), letra);
        if (Q.f !== Q.c) {
          throw Error('Only the quadratic matrices have determinant and inverse, and this is of ' +
            Q.f + '\u00D7' + Q.c + '. Write as many rows as columns, for example 1 1 1; 1 ' +
            letra + ' 1; 1 1 ' + letra + '.');
        }
        if (Q.f < 2 || Q.f > 4) {
          throw Error('This applet works with orders 2, 3 and 4, and you have typed order ' + Q.f +
            '. Write for example 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra + '.');
        }
        var n = Q.f;
        var est = alg().detParam(Q, letra);
        var h = caja('Matrix with parameter ' + letra, est.matTex);

        h += titulo('Step 1 · the determinant, which is now a polynomial in ' + letra);
        h += caja('Determinant', est.tex);
        h += S.resultado(K('|A| = ' + est.polTex), 'the determinant depends on ' + letra);

        h += titulo('Step 2 · resolver |A| = 0');
        var raices = est.raices || [];
        if (est.siempreNulo) {
          h += mal('The determinant is worth ' + K('0') + ' <b>for any value</b> of ' + K(letra) +
            ': this matrix is always singular and <b>never</b> has inverse.');
          h += parrafo('Look at the rows: some is a linear combination of the others whatever it is ' +
            'the value of the parameter, so the range never becomes ' + K(String(n)) + '.');
          h += S.kvs([
            'orden = <b>' + n + '</b>',
            'parameter = <b>' + letra + '</b>',
            'determinante = <b>0 siempre</b>',
            'values with inversa = <b> none</b>',
            'values without inversa = <b>all</b>'
          ]);
          return h;
        }
        if (est.factorTex) {
          h += caja('Factoring', '|A| = ' + est.factorTex);
        }
        if (raices.length === 0) {
          h += bien('The equation ' + K('|A| = 0') + ' <b>there are no real solutions</b>: the ' +
            'the determinant is never annulled, so the matrix is regular and has inverse ' +
            '<b>for every value</b> of ' + K(letra) + '.');
        } else {
          h += caja('Equation to solve', est.polTex + ' = 0');
          var filasR = raices.map(function (r) {
            return [
              K(r.tex),
              K('|A| = 0'),
              'rg(A) = ' + r.rango + ' < ' + n,
              '<b class="ap-ko">has no inverse</b>'
            ];
          });
          h += S.tabla(['Value of ' + letra, 'Determinant', 'Range', 'Reverse?'], filasR);
        }

        h += titulo('Step 3 · for which values there is inverse');
        var excl = raices.map(function (r) { return numTxt(r.valor); });
        if (raices.length === 0) {
          h += parrafo('<b>There is reverse for everything ' + letra + '.</b> There is no value ' +
            'prohibited: Whatever it is ' + K(letra) + 'The determinant is non-zero.');
        } else {
          h += parrafo('<b>There is no reverse</b> exactly when ' + K(letra) + ' toma ' +
            (raices.length === 1 ? 'the Value ' : 'one of the values ') +
            K(raices.map(function (r) { return r.tex; }).join(',\\quad ')) +
            '. <b>For any other value there is an inverse</b>, because then ' +
            K('|A| \\ne 0') + '.');
          if (est.condicionGeneral) {
            h += caja('In one line', est.condicionGeneral);
          }
        }

        /* recta real con los valores excluidos como puntos huecos */
        var vals = raices.map(function (r) { return Number(r.valor.val()); });
        var mn = -4, mx = 4;
        if (vals.length) {
          mn = Math.min.apply(null, vals) - 3;
          mx = Math.max.apply(null, vals) + 3;
          if (mx - mn < 6) { mn -= 1; mx += 1; }
        }
        var pasoR = Math.max(1, Math.round((mx - mn) / 10));
        h += S.rectaReal({
          min: mn, max: mx, W: W, H: 240, paso: pasoR, dec: 0,
          titulo: 'Values of ' + letra + ' for which the inverse does not exist',
          tramos: [{ a: mn, b: mx, col: 'rgba(46,125,50,.16)', alto: 18 }],
          puntos: raices.map(function (r) {
            return { x: Number(r.valor.val()), tex: r.tex, col: COL.rojo, hueco: true };
          }),
          label: 'Real line with excluded values',
          cap: 'The green band is the values with inverse; the circles <b>gaps</b> red ' +
            'mark the Values <b>excluded</b>, where ' + K('|A| = 0') + ' and the matrix is singular.'
        });

        /* casos, tal como los da el motor */
        if (est.tabla && est.tabla.length) {
          h += titulo('Summary by case');
          h += S.tabla(['Case', 'Determinant', 'Range', 'Reverse?', 'Explanation'],
            est.tabla.map(function (t) {
              var hay = (t.detTxt !== '0');
              return [
                S.texifica(String(t.caso)),
                t.detTxt === '0' ? K('|A| = 0') : K('|A| \\ne 0'),
                (t.rango === null || t.rango === undefined) ? 'less than the order' : String(t.rango),
                hay ? '<b class="ap-ok">yes</b>' : '<b class="ap-ko">no</b>',
                S.esc(t.explicacion)
              ];
            }));
        }

        if (v.evalua) {
          h += titulo('Step 4 · the inverse at a specific value of ' + letra);
          var k0;
          try { k0 = FR(String(v.k0)); } catch (e) {
            throw Error('I don’t understand the value.”' + String(v.k0) + '» for ' + letra +
              '. Write an integer (3), a decimal with a comma (0.5), or a fraction (3/4).');
          }
          var Ak = alg().evalMatParam(Q, k0);
          h += caja('Matrix for ' + letra + ' = ' + FT(k0),
            'A(' + FT(k0) + ') = ' + alg().matTex(Ak));
          var dk = alg().det(Ak);
          h += caja('Its determinant', '|A(' + FT(k0) + ')| = ' + FT(dk));
          if (cero(dk)) {
            h += mal('To ' + K(letra + ' = ' + FT(k0)) + ' the determinant is nullified: that value is ' +
              'just one of them <b>banned</b> and the matrix <b>has no inverse</b>. ' +
              'Try another value.');
            h += parrafo('It is also seen in the royal line: ' + K(letra + ' = ' + FT(k0)) +
              ' it is one of the hollow circles.');
          } else {
            var resK = alg().inversaDet(Ak);
            h += bien('To ' + K(letra + ' = ' + FT(k0)) + ' sale ' + K('|A| = ' + FT(dk) + ' \\ne 0') +
              ': the matrix is regular and yes has inverse.');
            h += caja('Matrix of attachments and their transpose',
              '\\operatorname{Adj}(A) = ' + alg().matTex(resK.adj) + ' \\qquad ' +
              '\\operatorname{Adj}(A)^{t} = ' + alg().matTex(resK.adjT));
            h += caja('Reverse', 'A^{-1} = \\dfrac{1}{' + FT(dk) + '}' + alg().matTex(resK.adjT) +
              ' = ' + alg().matTex(resK.inv));
            h += caja('Check',
              'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(Ak, resK.inv)) + ' = I \\quad \\checkmark');
          }
        } else {
          h += aviso('Check the box <b>Calculate the inverse at that value</b> to see the inverse ' +
            'specific that comes out when substituting ' + K(letra) + ' by a number.');
        }

        h += S.kvs([
          'orden = <b>' + n + '</b>',
          'parameter = <b>' + letra + '</b>',
          'degree of |A| = <b>' + Math.max(0, est.pol.length - 1) + '</b>',
          'values without inversa = <b>' + (excl.length ? excl.join(', ') : 'none') + '</b>',
          'number of excluded values = <b>' + excl.length + '</b>'
        ]);
        h += parrafo('<b>How it is written on the exam.</b> First ' + K('|A|') + ' depending on the ' +
          K(letra) + ', then "resolve ' + K('|A| = 0') + '», and the conclusion in ' +
          'two lines: <i>yes ' + K(letra) +
          (raices.length ? ' it is different from the values found' : ' is any number') +
          'The matrix is regular and exists ' + K('A^{-1}') + 'otherwise it is singular and not ' +
          'there</i>. Never leave the answer alone with the polynomial.');
        return h;
      }, EJEMPLO_K + ' ' + EJEMPLO));
  };

  /* ==================================================================
     8 · Entrenador de ejercicios de todo el tema
     ==================================================================
     generaEjercicio(tipo, dif, semilla, n) devuelve SIEMPRE el mismo
     ejercicio para los mismos datos. Cada ejercicio lleva un objeto
     «chk» con lo necesario para que cualquiera (incluidos los tests)
     recalcule la respuesta con el motor y compruebe que la solución
     declarada es la correcta.
     ================================================================== */
  var TIPOS = [
    { id: 'det2', txt: 'Determinant of order 2', ap: '2.2' },
    { id: 'det3', txt: 'Determinant of order 3 by Sarrus', ap: '2.3' },
    { id: 'det4', txt: 'Determinant of order 4 making zeros', ap: '2.9' },
    { id: 'rango', txt: 'Rank of a matrix', ap: '2.12' },
    { id: 'adjunto', txt: 'Attachment of an element', ap: '2.6' },
    { id: 'inversa', txt: 'Inversely Determined', ap: '2.15' }
  ];
  function tipoTxt(id) {
    var i;
    for (i = 0; i < TIPOS.length; i++) if (TIPOS[i].id === id) return TIPOS[i].txt;
    return id;
  }
  function tipoAp(id) {
    var i;
    for (i = 0; i < TIPOS.length; i++) if (TIPOS[i].id === id) return TIPOS[i].ap;
    return '2.1';
  }
  var RANGOS = { facil: [-3, 3], media: [-5, 5], dificil: [-7, 7] };

  function generaEjercicio(tipo, dif, semilla, n) {
    dif = (RANGOS[dif] ? dif : 'media');
    var lim = RANGOS[dif];
    var rnd = mulberry32((Number(semilla) || 1) * 7919 + (Number(n) || 1) * 104729 + 13);
    if (tipo === 'mezcla' || !tipo) tipo = elige(rnd, TIPOS).id;
    var e = { tipo: tipo, tipoTxt: tipoTxt(tipo), apartado: tipoAp(tipo), dif: dif };
    var A, i, j, res;

    if (tipo === 'det2') {
      A = matNums(rnd, 2, 2, lim[0], lim[1]);
      e.A = A;
      e.enunciado = 'Calculate the determinant of this matrix of order 2.';
      e.tex = alg().detTex(A);
      e.pide = 'a Number';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'det3') {
      A = matNums(rnd, 3, 3, lim[0], lim[1]);
      e.A = A;
      e.enunciado = 'Calculate the determinant of this 3rd order matrix (you can use Sarrus\'s rule).';
      e.tex = alg().detTex(A);
      e.pide = 'a Number';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'det4') {
      A = matNums(rnd, 4, 4, dif === 'dificil' ? -4 : -3, dif === 'dificil' ? 4 : 3);
      /* un par de ceros para que el método de hacer ceros luzca */
      A.a[0][dado(rnd, 0, 3)] = F0();
      A.a[dado(rnd, 1, 3)][0] = F0();
      A.a[0][0] = new Frac(dadoNoCero(rnd, 1, 3));
      e.A = A;
      e.enunciado = 'Calculate this determinant of order 4. The most comfortable is <b>make zeros</b> ' +
        'in a line and develop by it.';
      e.tex = alg().detTex(A);
      e.pide = 'a Number';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'rango') {
      var f = dif === 'facil' ? 2 : 3;
      var c = dif === 'dificil' ? 4 : 3;
      A = matNums(rnd, f, c, lim[0], lim[1]);
      if (rnd() < 0.45) {                       /* fuerza dependencia a veces */
        var lam = new Frac(dadoNoCero(rnd, -2, 2)), q;
        for (q = 0; q < c; q++) A.a[f - 1][q] = A.a[0][q].por(lam);
      }
      e.A = A;
      e.enunciado = 'Calculate the rank of this matrix ' + f + '\u00D7' + c + '.';
      e.tex = alg().matTex(A);
      e.pide = 'a whole number';
      e.sol = new Frac(alg().rango(A));
      e.chk = { clase: 'rango', A: A };
    } else if (tipo === 'adjunto') {
      var orden = dif === 'facil' ? 2 : (dif === 'media' ? 3 : (rnd() < 0.5 ? 3 : 4));
      A = matNums(rnd, orden, orden, lim[0], lim[1]);
      i = dado(rnd, 0, orden - 1); j = dado(rnd, 0, orden - 1);
      e.A = A; e.i = i; e.j = j;
      e.enunciado = 'Calculate the Attachment ' + K(texAdj(i, j)) + ', i.e. the attachment of the element ' +
        'which is in the <b> row ' + (i + 1) + '</b> and the <b> column ' + (j + 1) + '</b>. ' +
        'Don\'t forget the sign.';
      e.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      e.pide = 'a Number';
      e.sol = alg().adjunto(A, i, j);
      e.chk = { clase: 'adjunto', A: A, i: i, j: j };
    } else {                                     /* inversa */
      var o2 = dif === 'facil' ? 2 : 3;
      A = matRegular(rnd, o2, dif === 'facil' ? -3 : lim[0], dif === 'facil' ? 3 : lim[1]);
      i = dado(rnd, 0, o2 - 1); j = dado(rnd, 0, o2 - 1);
      e.A = A; e.i = i; e.j = j;
      e.enunciado = 'Calculate the inverse by determinants and write the element that occupies the ' +
        '<b>row ' + (i + 1) + '</b> and the <b> column ' + (j + 1) + '</b> of ' + K('A^{-1}') + '. ' +
        'Gives the answer as <b> exact fraction</b> (e.g. <code>-1/3</code>), never ' +
        'as an approximate decimal.';
      e.tex = 'A = ' + alg().matTex(A);
      e.pide = 'a number or a fraction';
      e.sol = alg().inversaDet(A).inv.a[i][j];
      e.chk = { clase: 'inversa', A: A, i: i, j: j };
    }
    e.solTxt = numTxt(e.sol);
    e.solTex = FT(e.sol);
    return e;
  }

  /* Respuesta correcta recalculada desde cero con el motor. */
  function respuestaModelo(chk) {
    if (chk.clase === 'det') return alg().det(chk.A);
    if (chk.clase === 'rango') return new Frac(alg().rango(chk.A));
    if (chk.clase === 'adjunto') return alg().adjunto(chk.A, chk.i, chk.j);
    if (chk.clase === 'menor') return alg().menorComp(chk.A, chk.i, chk.j);
    if (chk.clase === 'inversa') return alg().inversaDet(chk.A).inv.a[chk.i][chk.j];
    if (chk.clase === 'adjM') return alg().matAdjuntos(chk.A).a[chk.i][chk.j];
    if (chk.clase === 'cuenta') return new Frac(alg().cuentaMenores(chk.f, chk.c, chk.h));
    if (chk.clase === 'raiz') return new Frac(-chk.b, chk.a);
    throw Error('I don’t know how to check a class response.”' + chk.clase + '».');
  }

  /* Resolución completa, paso a paso, de un ejercicio del entrenador. */
  function solucionEjercicio(e) {
    var h = '', A = e.A;
    if (e.tipo === 'det2') {
      /* nada que preparar */
      h += S.paso(1, 'In order 2 the determinant is the product of the main diagonal minus ' +
        'high school.' + KD('|A| = a_{11}a_{22} - a_{12}a_{21}'));
      h += S.paso(2, 'Substitute:' + KD('|A| = ' + FT(A.a[0][0]) + '\\cdot' + S.parNegTex(FT(A.a[1][1])) +
        ' - ' + FT(A.a[0][1]) + '\\cdot' + S.parNegTex(FT(A.a[1][0])) + ' = ' + FT(e.sol)), 'ap-paso-clave');
    } else if (e.tipo === 'det3') {
      var sr = alg().sarrus(A);
      h += S.paso(1, 'Sarrus rule: three products with plus sign (main diagonal and their ' +
        'three with a minus sign (secondary diagonal and its parallels).' + KD(sarrusTex(sr)));
      h += S.paso(2, S.esc(sr.descripcion), 'ap-paso-clave');
      var dv = alg().desarrollo(A, 'fila', alg().mejorLinea(A).indice);
      h += S.paso(3, 'Testing by developing a line:' + KD(dv.tex));
    } else if (e.tipo === 'det4') {
      var hc = alg().hacerCeros(A, {});
      hc.pasos.forEach(function (p, idx) {
        h += S.paso(idx + 1, S.esc(p.descripcion) + (p.tex ? KD(p.tex) : ''),
          p.tipo === 'final' ? 'ap-paso-clave' : '');
      });
      if (hc.nulo) {
        h += parrafo('A line of zeros has appeared, so the determinant is worth ' + K('0') + '.');
      }
    } else if (e.tipo === 'rango') {
      var rp = alg().rangoMenores(A);
      rp.pasos.forEach(function (p, idx) {
        h += S.paso(idx + 1, S.esc(p.descripcion) + (p.tex ? KD(p.tex) : ''),
          idx === rp.pasos.length - 1 ? 'ap-paso-clave' : '');
      });
    } else if (e.tipo === 'adjunto') {
      var men = alg().menorComp(A, e.i, e.j);
      var sg = alg().signoAdj(e.i, e.j);
      h += S.paso(1, 'We crossed out the line ' + (e.i + 1) + ' and the column ' + (e.j + 1) + ' and us ' +
        'we have the following <b> minor </b>:' +
        KD(texMen(e.i, e.j) + ' = ' + (A.f > 2 ? alg().detTex(alg().subMat(A, e.i, e.j)) + ' = ' : '') + FT(men)));
      h += S.paso(2, 'The sign on the board is ' +
        K('(-1)^{' + (e.i + 1) + '+' + (e.j + 1) + '} = ' + (sg > 0 ? '+1' : '-1')) + '.');
      h += S.paso(3, 'Therefore:' + KD(texAdj(e.i, e.j) + ' = ' + (sg > 0 ? '' : '-') +
        '\\left(' + FT(men) + '\\right) = ' + FT(e.sol)), 'ap-paso-clave');
      h += figMenor(A, e.i, e.j);
    } else {
      var res = alg().inversaDet(A);
      h += S.paso(1, 'Calculate the determinant:' + KD('|A| = ' + FT(res.det) + ' \\ne 0') +
        ' So the inverse exists.');
      h += S.paso(2, 'Matrix of Attachments:' + KD('\\operatorname{Adj}(A) = ' + alg().matTex(res.adj)));
      h += S.paso(3, 'We transpose it:' + KD('\\operatorname{Adj}(A)^{t} = ' + alg().matTex(res.adjT)));
      h += S.paso(4, 'And we divide by the determinant:' +
        KD('A^{-1} = \\dfrac{1}{' + FT(res.det) + '}' + alg().matTex(res.adjT) + ' = ' + alg().matTex(res.inv)));
      h += S.paso(5, 'The ordered item, the one in the row ' + (e.i + 1) + ' and the column ' + (e.j + 1) +
        ', is' + KD('\\left(A^{-1}\\right)_{' + (e.i + 1) + (e.j + 1) + '} = ' + FT(e.sol)), 'ap-paso-clave');
    }
    return h;
  }

  /* Lee la respuesta del alumno como fracción exacta; null si no se entiende. */
  function leeNumero(txtIn) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') return null;
    try { return FR(s); } catch (e) { return null; }
  }

  R.entrenador = function (node) {
    return S.shell(node, 'Topic Exercise Coach',
      'Randomly generated exercises of the whole topic. Choose the <b>type</b> and the <b>difficulty</b>, ' +
      'type the answer in the box y press <b>Check</b>. The numbers are written as ' +
      '<code>-3</code>, <code>0,5</code> or <code>-1/3</code>: fractions are given <b>exact</b>, ' +
      'never like <code>0.3333</code>. With <b>Exercise new</b> you move on to the next; with <b>See the ' +
      'solution</b> the full resolution appears step by step. The <b>seed</b> the FIX ' +
      'with the same seed, the same exercises always come out.',
      [
        {
          id: 'tipo', label: 'Type of exercise', type: 'select', value: 'mezcla', ancho: '17rem',
          options: [{ value: 'mezcla', label: 'A little bit of everything' }].concat(TIPOS.map(function (t) {
            return { value: t.id, label: t.txt };
          }))
        },
        {
          id: 'dif', label: 'Difficulty', type: 'select', value: 'media', ancho: '11rem',
          options: [
            { value: 'facil', label: 'Easy' },
            { value: 'media', label: 'Mean' },
            { value: 'dificil', label: 'Hard' }
          ]
        },
        { id: 'semilla', label: 'Seed', type: 'number', min: 1, max: 999, value: 5, ancho: '8rem' },
        { id: 'n', label: 'Exercise No', type: 'number', min: 1, max: 199, value: 1, ancho: '9rem' },
        { id: 'resp', label: 'Your answer', type: 'text', value: '', ancho: '11rem', place: '-3   0,5   -1/3' },
        {
          id: 'comprueba', label: 'Check', type: 'button',
          click: function (c, api) { if (api && api.run) api.run(); }
        },
        {
          id: 'nuevo', label: 'New exercise', type: 'button',
          click: function (c) {
            c.n.value = String(Math.min(199, ent(c.n.value, 1, 199, 1) + 1));
            c.resp.value = '';
            if (c.ver) { c.ver.checked = false; }
          }
        },
        {
          id: 'anterior', label: 'Previous year', type: 'button',
          click: function (c) {
            c.n.value = String(Math.max(1, ent(c.n.value, 1, 199, 1) - 1));
            c.resp.value = '';
          }
        },
        { id: 'ver', label: 'See the solution', type: 'check', value: false, ancho: '13rem' },
        {
          id: 'reinicia', label: 'Restart the bookmark', type: 'button',
          click: function (c) { c._marcadorEN = null; c.n.value = '1'; c.resp.value = ''; }
        },
        chips([
          { txt: 'Order 2 easy', tip: 'for heating', set: { tipo: 'det2', dif: 'facil', semilla: 5, n: 1, resp: '', ver: false } },
          { txt: 'Sarrus', tip: 'determinants of Order 3', set: { tipo: 'det3', dif: 'media', semilla: 11, n: 1, resp: '', ver: false } },
          { txt: 'Order 4 making zeros', tip: 'longest of the topic', set: { tipo: 'det4', dif: 'media', semilla: 21, n: 1, resp: '', ver: false } },
          { txt: 'Range', tip: 'rank for Minors', set: { tipo: 'rango', dif: 'media', semilla: 31, n: 1, resp: '', ver: false } },
          { txt: 'Attachments', tip: 'an attachment with your sign', set: { tipo: 'adjunto', dif: 'media', semilla: 41, n: 1, resp: '', ver: false } },
          { txt: 'Inversely Determined', tip: 'an element of inverse', set: { tipo: 'inversa', dif: 'media', semilla: 51, n: 1, resp: '', ver: false } },
          { txt: 'Difficult mixing', tip: 'everything and with larger numbers', set: { tipo: 'mezcla', dif: 'dificil', semilla: 61, n: 1, resp: '', ver: false } },
          { txt: 'With the solution in sight', tip: 'to study the method', set: { tipo: 'det3', dif: 'media', semilla: 7, n: 3, resp: '', ver: true } }
        ])
      ],
      safe(function (v, ctl) {
        var tipo = String(v.tipo || 'mezcla');
        var dif = String(v.dif || 'media');
        var semilla = ent(v.semilla, 1, 999, 5);
        var idx = ent(v.n, 1, 199, 1);
        var e = generaEjercicio(tipo, dif, semilla, idx);

        var marc = ctl && ctl._marcadorEN;
        if (!marc) { marc = { hechas: {}, aciertos: 0, fallos: 0, racha: 0 }; if (ctl) ctl._marcadorEN = marc; }

        var h = '';
        h += titulo('Exercise No ' + idx + ' \u00B7 ' + e.tipoTxt);
        h += parrafo('<b>Subparagraph ' + e.apartado + '</b> \u00B7 dificultad <b>' +
          (dif === 'facil' ? 'easy' : (dif === 'dificil' ? 'difficult' : 'media')) +
          '</b> · series with seed <b>' + semilla + '</b>.');
        h += parrafo(e.enunciado);
        h += caja('Data for the year', e.tex);
        h += aviso('The answer is <b>' + e.pide + '</b>. Write it in the box ' +
          '<b>Your answer</b> and press <b>Check</b>.');

        var r = leeNumero(v.resp);
        var contestado = String(v.resp || '').trim() !== '';
        if (contestado && r === null) {
          h += mal('I don’t understand the answer.”' + S.esc(String(v.resp)) + '». Write a ' +
            'whole (<code>-3</code>), a decimal with comma (<code>0.5</code>) or a fraction ' +
            '(<code>-1/3</code>).');
        } else if (contestado) {
          var acierta = igF(r, e.sol);
          var clave = tipo + '-' + dif + '-' + semilla + '-' + idx;
          if (marc.hechas[clave] === undefined) {
            marc.hechas[clave] = acierta;
            if (acierta) { marc.aciertos++; marc.racha++; } else { marc.fallos++; marc.racha = 0; }
          } else if (marc.hechas[clave] !== acierta) {
            if (acierta) { marc.aciertos++; marc.fallos--; marc.racha++; }
            else { marc.aciertos--; marc.fallos++; marc.racha = 0; }
            marc.hechas[clave] = acierta;
          }
          if (acierta) {
            h += bien('<b>Right!</b> The answer is ' + K(e.solTex) + '. Current racha: <b>' +
              marc.racha + '</b>.');
          } else {
            h += mal('<b>That\'s not right.</b> You have written ' + K(FT(r)) + ' and the answer is ' +
              K(e.solTex) + '. Here is the full resolution:');
            h += titulo('Resolution step by step');
            h += solucionEjercicio(e);
            h += S.resultado(K(e.solTex), 'exercise Solution');
            h += ref('Review the <b>section ' + e.apartado + '</b> of the topic: ' + e.tipoTxt + '.');
          }
        } else {
          h += pista('If you get stuck, check <b>See the solution</b>: the resolution appears ' +
            'complete, step by step, not counting as failure.');
        }

        if (v.ver && !(contestado && r !== null && !igF(r, e.sol))) {
          h += titulo('Resolution step by step');
          h += solucionEjercicio(e);
          h += S.resultado(K(e.solTex), 'exercise Solution');
        }

        h += figMarcador(marc.aciertos, marc.fallos, marc.racha, 'Coach\'s Marker');
        h += S.kvs([
          'tipo = <b>' + e.tipoTxt + '</b>',
          'apartado = <b>' + e.apartado + '</b>',
          'aciertos = <b>' + marc.aciertos + '</b>',
          'fallos = <b>' + marc.fallos + '</b>',
          'racha = <b>' + marc.racha + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     9 · Autoevaluación del tema (15 cuestiones, una por apartado)
     ================================================================== */
  var APS = [
    { ap: '2.1', t: 'What is a Determinant' },
    { ap: '2.2', t: 'Determinants of order 2' },
    { ap: '2.3', t: 'Order 3 Determinants: Sarrus' },
    { ap: '2.4', t: 'Properties of determinants' },
    { ap: '2.5', t: 'minor' },
    { ap: '2.6', t: 'Attachment of an element' },
    { ap: '2.7', t: 'Development by attachments of a line' },
    { ap: '2.8', t: 'Higher order determinants' },
    { ap: '2.9', t: 'The method of making zeros' },
    { ap: '2.10', t: 'Minors in a matrix' },
    { ap: '2.11', t: 'Rank of a matrix' },
    { ap: '2.12', t: 'Minor Ornate Rank' },
    { ap: '2.13', t: 'Determinants with parameter' },
    { ap: '2.14', t: 'Matrix of attachments' },
    { ap: '2.15', t: 'Inversely Determined' }
  ];
  var LETRAS = ['a', 'b', 'c', 'd'];

  /* Baraja una lista de opciones con la semilla dada y devuelve
     { opciones, correcta } con la posición final de la correcta. */
  function baraja(rnd, opciones, iCorrecta) {
    var idx = opciones.map(function (_, i) { return i; }), i, j, t;
    for (i = idx.length - 1; i > 0; i--) {
      j = dado(rnd, 0, i);
      t = idx[i]; idx[i] = idx[j]; idx[j] = t;
    }
    return {
      opciones: idx.map(function (k) { return opciones[k]; }),
      correcta: idx.indexOf(iCorrecta)
    };
  }

  /* Cuestión número q (1..15) de la serie con la semilla dada. */
  function generaCuestion(q, semilla) {
    q = Math.max(1, Math.min(15, Math.round(Number(q) || 1)));
    var rnd = mulberry32((Number(semilla) || 1) * 15485863 + q * 32452843);
    var meta = APS[q - 1];
    var c = { n: q, apartado: meta.ap, tema: meta.t };
    var A, i, j, b;

    if (q === 1) {
      c.tipo = 'opcion';
      c.enunciado = 'Which matrices can be calculated with the determinant?';
      b = baraja(rnd, [
        'Only to the square matrices <b></b>.',
        'To any matrix, whatever its dimension.',
        'Only to the matrices of order 2 and 3.',
        'Only to matrices that have inverse.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'The determinant is a number associated with a matrix <b>square</b>: doing ' +
        'there are as many rows as there are columns. A matrix 2×3 is not determinative (although it is ' +
        'has a minor and a rank.) And the singular matrices also have a determinant: it is 0.';
      c.chk = { clase: 'opcion' };
    } else if (q === 2) {
      c.tipo = 'num';
      A = matNums(rnd, 2, 2, -5, 5);
      c.A = A;
      c.enunciado = 'Calculate this determinant of order 2.';
      c.tex = alg().detTex(A);
      c.sol = alg().det(A);
      c.chk = { clase: 'det', A: A };
      c.explicacion = 'In order 2, ' + K('|A| = a_{11}a_{22} - a_{12}a_{21}') + ': product of the ' +
        'main diagonal minus secondary product. Here it comes out ' + FT(alg().det(A)) + '.';
    } else if (q === 3) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -4, 4);
      c.A = A;
      c.enunciado = 'Calculate this determinant of order 3 with the Sarrus rule.';
      c.tex = alg().detTex(A);
      c.sol = alg().det(A);
      c.chk = { clase: 'det', A: A };
      c.explicacion = 'Sarrus: the three products of the main diagonal and their parallels add up to ' +
        '<b>+</b>, and the three of them in high school with <b>−</b>. Sarrus is worth <b>only</b> for the ' +
        'order 3.';
    } else if (q === 4) {
      c.tipo = 'opcion';
      c.enunciado = 'A square matrix has two rows <b>proportional</b>. How much is it worth ' +
        'its determinant?';
      b = baraja(rnd, [
        'Okay ' + K('0') + 'No need to calculate anything.',
        'It is worth the product of the two rows.',
        'It depends on the order of the matrix.',
        'You cannot know without developing it.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'If one line is a multiple of another, the factor can be taken out and ' +
        'there are two lines <b>equals</b>: the determinant is ' + K('0') + '. One of the ' +
        'properties that save more time on the exam.';
      c.chk = { clase: 'opcion' };
    } else if (q === 5) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -4, 4);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Compute the supplementary <b>minor </b> ' + K(texMen(i, j)) + ', which is obtained ' +
        'crossing the Row ' + (i + 1) + ' and the column ' + (j + 1) + '. (Unsigned: the minor, not the ' +
        'adjunto.)';
      c.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      c.sol = alg().menorComp(A, i, j);
      c.chk = { clase: 'menor', A: A, i: i, j: j };
      c.explicacion = 'The minor is the determinant of what <b>  </b> the Cross Out ' +
        'row and the column of the element; the sign of the board is added afterwards, and that is already ' +
        '<b> and </b>.';
    } else if (q === 6) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -4, 4);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Calculate the <b>cofactor</b> ' + K(texAdj(i, j)) + ' (row ' + (i + 1) +
        ', column ' + (j + 1) + '). This time it has a sign.';
      c.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      c.sol = alg().adjunto(A, i, j);
      c.chk = { clase: 'adjunto', A: A, i: i, j: j };
      c.explicacion = 'The cofactor is ' + K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. Here ' +
        K('(-1)^{' + (i + 1) + '+' + (j + 1) + '} = ' + (alg().signoAdj(i, j) > 0 ? '+1' : '-1')) +
        ', so the attachment is worth ' + FT(alg().adjunto(A, i, j)) + '.';
    } else if (q === 7) {
      c.tipo = 'opcion';
      c.enunciado = 'How much is the sum of the elements in the <b>first row</b> worth ' +
        'multiplied by the attachments of the <b>second row</b>?';
      b = baraja(rnd, [
        'Okay ' + K('0') + ' always.',
        'Okay ' + K('|A|') + ' always.',
        'Okay ' + K('|A|') + ' if the matrix is regular.',
        'It\'s worth the sum of the attachments from the second row.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Multiply a line by the attachments of <b>another</b> line gives ' +
        'always ' + K('0') + ': equals to developing the determinant of a matrix with two rows ' +
        'equals. Only when using the attachments of the <b>own</b> row Exit ' + K('|A|') + '. ' +
        'It\'s just what makes ' + K('A\\cdot\\operatorname{Adj}(A)^{t}') + ' it is a scalar matrix.';
      c.chk = { clase: 'opcion' };
    } else if (q === 8) {
      c.tipo = 'num';
      A = matNums(rnd, 4, 4, -3, 3);
      A.a[0][1] = F0(); A.a[0][2] = F0();
      A.a[0][0] = new Frac(dadoNoCero(rnd, 1, 3));
      c.A = A;
      c.enunciado = 'Calculate this determinant of order 4 by developing along the line with more zeros.';
      c.tex = alg().detTex(A);
      c.sol = alg().det(A);
      c.chk = { clase: 'det', A: A };
      c.explicacion = 'From order 4 there is no Sarrus: it is developed by a line (better the ' +
        'have more zeros, because those summands disappear) or they become zeros first.';
    } else if (q === 9) {
      c.tipo = 'opcion';
      c.enunciado = 'In the method of making zeros, which transformation <b> does not change</b> ' +
        'the value of the determinant?';
      b = baraja(rnd, [
        'Add to a row a multiple of another row.',
        'Exchange two rows.',
        'Multiply a row by ' + K('3') + '.',
        'Divide a row between ' + K('2') + '.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Adding to a line a linear combination of others leaves the determinant ' +
        '<b>same</b>: is the transformation used to make zeros. Swap two rows ' +
        'it changes him <b>sign</b>, and multiply a row by ' + K('t') + ' multiply it by ' +
        K('t') + '.';
      c.chk = { clase: 'opcion' };
    } else if (q === 10) {
      c.tipo = 'num';
      var f10 = dado(rnd, 3, 4), c10 = dado(rnd, 3, 4), h10 = 2;
      c.f = f10; c.c = c10; c.h = h10;
      c.enunciado = 'How many children in order ' + h10 + ' it has a matrix of ' + f10 +
        '\u00D7' + c10 + '(Write the number.)';
      c.tex = '\\text{matrix of } ' + f10 + '\\times' + c10;
      c.sol = new Frac(alg().cuentaMenores(f10, c10, h10));
      c.chk = { clase: 'cuenta', f: f10, c: c10, h: h10 };
      c.explicacion = 'You have to choose ' + h10 + ' rows of ' + f10 + ' and ' + h10 +
        ' columns of between ' + c10 + ': ' + K('\\binom{' + f10 + '}{' + h10 + '}\\cdot\\binom{' +
        c10 + '}{' + h10 + '} = ' + alg().cuentaMenores(f10, c10, h10)) + ' menores.';
    } else if (q === 11) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -3, 3);
      if (rnd() < 0.5) {
        var lam11 = new Frac(dadoNoCero(rnd, -2, 2)), q11;
        for (q11 = 0; q11 < 3; q11++) A.a[2][q11] = A.a[0][q11].por(lam11);
      }
      c.A = A;
      c.enunciado = 'Calculate the <b>rank</b> of this matrix.';
      c.tex = alg().matTex(A);
      c.sol = new Frac(alg().rango(A));
      c.chk = { clase: 'rango', A: A };
      c.explicacion = 'The rank is the order of the major non-zero minor. If the determinant of order 3 ' +
        'cancels, children of order 2 are lowered; if any is not canceled, the rank is 2.';
    } else if (q === 12) {
      c.tipo = 'opcion';
      c.enunciado = 'You\'re calculating the range for minor rows and you find a minor order ' +
        '2 not null, but <b>all</b> its 3rd-order edges are nullified. What conclusion ' +
        'sacas?';
      b = baraja(rnd, [
        'The range is exactly 2.',
        'The range is 3.',
        'You have to try another minor order 2.',
        'Nothing can be concluded.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'That is the criterion of the edges: if a minor of order ' + K('h') +
        ' it is not null and <b>all</b> minors of order ' + K('h+1') + ' and those who do have them are destroyed ' +
        'the range is ' + K('h') + '. No need to look at the other kids.';
      c.chk = { clase: 'opcion' };
    } else if (q === 13) {
      c.tipo = 'num';
      var a13 = dadoNoCero(rnd, 1, 3);
      /* |A| = a13·k + b13, con raíz entera porque b13 es múltiplo de a13 */
      var b13 = a13 * dado(rnd, -3, 3);
      c.enunciado = 'For what value of ' + K('k') + ' <b>no</b> there is the inverse of an ' +
        'the matrix whose determinant is ' + K((a13 === 1 ? 'k' : a13 + 'k') +
        (b13 >= 0 ? '+' + b13 : b13)) + '(Write the value of ' + K('k') + '.)';
      c.tex = '|A| = ' + (a13 === 1 ? 'k' : a13 + 'k') + (b13 >= 0 ? '+' + b13 : b13);
      c.sol = new Frac(-b13, a13);
      c.chk = { clase: 'raiz', a: a13, b: b13 };
      c.explicacion = 'There is no inverse exactly when ' + K('|A| = 0') + '. Solving ' +
        K((a13 === 1 ? 'k' : a13 + 'k') + (b13 >= 0 ? '+' + b13 : b13) + ' = 0') + ' sale ' +
        K('k = ' + FT(new Frac(-b13, a13))) + '. For any other value, the matrix is regular.';
    } else if (q === 14) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -3, 3);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'From the <b>matrix of cofactors</b> ' + K('\\operatorname{Adj}(A)') + ', ' +
        'what number is in the row ' + (i + 1) + ' and the column ' + (j + 1) + '?';
      c.tex = 'A = ' + alg().matTex(A);
      c.sol = alg().matAdjuntos(A).a[i][j];
      c.chk = { clase: 'adjM', A: A, i: i, j: j };
      c.explicacion = 'In the place (' + (i + 1) + ', ' + (j + 1) + ') of the ' +
        K('\\operatorname{Adj}(A)') + ' go to Attachment ' + K(texAdj(i, j)) + ' of the element it occupies ' +
        'that same place in ' + K('A') + '. Only when <b>transpose</b> do they change places.';
    } else {
      c.tipo = 'num';
      A = matRegular(rnd, 2, -4, 4);
      i = dado(rnd, 0, 1); j = dado(rnd, 0, 1);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Calculate ' + K('A^{-1}') + ' by determinants and write the row element ' +
        (i + 1) + ' and the column ' + (j + 1) + '. Da la <b>exact fraction</b>.';
      c.tex = 'A = ' + alg().matTex(A);
      c.sol = alg().inversaDet(A).inv.a[i][j];
      c.chk = { clase: 'inversa', A: A, i: i, j: j };
      c.explicacion = 'With ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + ' sale ' +
        K('A^{-1} = ' + alg().matTex(alg().inversaDet(A).inv)) + 'whose element (' + (i + 1) + ', ' +
        (j + 1) + ') is ' + K(FT(alg().inversaDet(A).inv.a[i][j])) + '. Fractions are left ' +
        'exact: A rounded decimal does not meet ' + K('A\\cdot A^{-1} = I') + '.';
    }
    if (c.tipo === 'num') { c.solTxt = numTxt(c.sol); c.solTex = FT(c.sol); }
    else { c.solTxt = LETRAS[c.correcta] + ') ' + c.opciones[c.correcta]; }
    return c;
  }

  /* Corrige una respuesta (texto libre) contra la cuestión. */
  function corrigeQ(c, texto) {
    var s = String(texto === undefined || texto === null ? '' : texto).trim().toLowerCase();
    if (s === '') return null;
    if (c.tipo === 'opcion') {
      var k = LETRAS.indexOf(s.charAt(0));
      if (k < 0 || k >= c.opciones.length) return null;
      return k === c.correcta;
    }
    var r = leeNumero(s);
    if (r === null) return null;
    return igF(r, c.sol);
  }

  /* Regla de Sarrus, reescrita.  El .tex que devuelve el núcleo une
     los VALORES de los seis productos con ' + ' a secas y saca cosas
     como «( 45 + 5 + − 40 )», además de poner paréntesis al sustraendo
     aunque sea positivo («− 89 − ( 95 )»). Es el defecto grave de seis
     estados del entrenador. Se conserva la primera línea —los
     productos, que ya vienen con sus paréntesis— y se rehacen las dos
     siguientes con S.sumandosTex y S.parNegTex, los helpers únicos del
     núcleo: todo sumando negativo va entre paréntesis, «45 + 5 + (−40)».
     Se hace aquí, en el módulo, para no tocar el núcleo compartido. */
  function sarrusTex(sr) {
    var l1 = String(sr.tex).split('\\\\')[0];
    var vp = sr.positivos.map(function (t) { return FT(t.valor); });
    var vn = sr.negativos.map(function (t) { return FT(t.valor); });
    return l1 + '\\\\' +
      '&= \\left(' + S.sumandosTex(vp) + '\\right) - \\left(' + S.sumandosTex(vn) + '\\right) \\\\' +
      '&= ' + FT(sr.sumaPositivos) + ' - ' + S.parNegTex(FT(sr.sumaNegativos)) +
      ' = ' + FT(sr.total) + '\\end{aligned}';
  }

  /* Cola del único aviso de instrucciones de la autoevaluación. */
  var AE_CORRIGE = 'When you have fifteen, press <b>Correct all </b>: until then ' +
    'no correction is shown, this is a test and not a coach.';

  R.autoevaluacion = function (node) {
    return S.shell(node, 'Self-assessment of the topic',
      'Fifteen issues, one for each item, in the same order as the items. Some ' +
      'are from <b>multiple choice</b> (answer with the letter: <code>a</code>, <code>b</code>, ' +
      '<code>c</code> or <code>d</code>) and others of <b>numerical response</b> (answer with an ' +
      'number: <code>-3</code>, <code>0.5</code> or <code>-1/3</code>, always in fraction ' +
      'exact). Press <b> Save answer </b> on each one, move with <b>Next</b> and ' +
      '<b>Previous</b>, and when you have them all press <b>Correct everything</b>: there appears the ' +
      'the score and, for each failure, the explanation and the section that must be reviewed.',
      [
        { id: 'semilla', label: 'Seed of test', type: 'number', min: 1, max: 999, value: 1, ancho: '9rem' },
        { id: 'n', label: 'Issue No. 1 to 15', type: 'number', min: 1, max: 15, value: 1, ancho: '11rem' },
        { id: 'resp', label: 'Your answer', type: 'text', value: '', ancho: '11rem', place: 'a   o   -1/3' },
        {
          id: 'guarda', label: 'Save reply', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            c._resAE[ent(c.n.value, 1, 15, 1)] = String(c.resp.value || '');
            if (api && api.run) api.run();
          }
        },
        {
          id: 'siguiente', label: 'Save and Next', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            var k = ent(c.n.value, 1, 15, 1);
            c._resAE[k] = String(c.resp.value || '');
            c.n.value = String(Math.min(15, k + 1));
            c.resp.value = c._resAE[ent(c.n.value, 1, 15, 1)] || '';
            if (api && api.run) api.run();
          }
        },
        {
          id: 'anterior', label: 'Previous', type: 'button',
          click: function (c, api) {
            var k = ent(c.n.value, 1, 15, 1);
            c.n.value = String(Math.max(1, k - 1));
            c.resp.value = (c._resAE && c._resAE[ent(c.n.value, 1, 15, 1)]) || '';
            if (api && api.run) api.run();
          }
        },
        {
          id: 'corrige', label: 'Correct everything', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            c._resAE[ent(c.n.value, 1, 15, 1)] = String(c.resp.value || '');
            c._verAE = true;
            if (api && api.run) api.run();
          }
        },
        {
          id: 'reinicia', label: 'Start over', type: 'button',
          click: function (c, api) {
            c._resAE = {}; c._verAE = false; c.n.value = '1'; c.resp.value = '';
            if (api && api.run) api.run();
          }
        },
        chips([
          { txt: 'Test 1 · from the beginning', tip: 'the Default Series', set: { semilla: 1, n: 1, resp: '' } },
          { txt: 'Test 2', tip: '15 other issues', set: { semilla: 2, n: 1, resp: '' } },
          { txt: 'Test 3', tip: 'a Third Series', set: { semilla: 3, n: 1, resp: '' } },
          { txt: 'Go to question 5', tip: 'minor', set: { semilla: 1, n: 5, resp: '' } },
          { txt: 'Go to question 8', tip: 'determinant of order 4', set: { semilla: 1, n: 8, resp: '' } },
          { txt: 'Go to question 12', tip: 'ornate minors', set: { semilla: 1, n: 12, resp: '' } },
          { txt: 'Go to question 15', tip: 'inverse of Determinants', set: { semilla: 1, n: 15, resp: '' } }
        ])
      ],
      safe(function (v, ctl) {
        var semilla = ent(v.semilla, 1, 999, 1);
        var idx = ent(v.n, 1, 15, 1);
        var res = (ctl && ctl._resAE) || {};
        if (ctl && !ctl._resAE) ctl._resAE = res;
        /* la respuesta que se ve en la casilla cuenta para la cuestión actual */
        var vivo = {}, kk;
        for (kk in res) if (Object.prototype.hasOwnProperty.call(res, kk)) vivo[kk] = res[kk];
        if (String(v.resp || '').trim() !== '') vivo[idx] = String(v.resp);

        var c = generaCuestion(idx, semilla);
        var h = '';
        h += titulo('Question ' + idx + ' of 15 · paragraph ' + c.apartado + ' \u00B7 ' + c.tema);
        h += parrafo(c.enunciado);
        if (c.tex) h += caja('Data', c.tex);
        if (c.tipo === 'opcion') {
          var lista = '<div class="detf-opciones detd-opciones">';
          c.opciones.forEach(function (o, k) {
            lista += '<div class="detf-opcion detd-opcion"><b>' + LETRAS[k] + ')</b> ' + o + '</div>';
          });
          h += lista + '</div>';
          /* Un solo aviso con TODA la instrucción: antes había dos cajas
             naranjas a la vez y no se sabía cuál era la acción
             (auditoría: autoevaluacion D1).                          */
          h += aviso('Answer with the <b> letter </b> of the option (<code>a</code>, <code>b</code>, ' +
            '<code>c</code> or <code>d</code>) and press <b>Save reply</b>. ' + AE_CORRIGE);
        } else {
          h += aviso('Answer with a <b>number</b>: <code>-3</code>, <code>0.5,</code> or ' +
            '<code>-1/3</code>. Fractions are exact. Tap <b>Save answer </b>. ' + AE_CORRIGE);
        }
        var guardada = vivo[idx];
        if (guardada !== undefined && String(guardada).trim() !== '') {
          h += pista('Saved answer to this question: <b>' + S.esc(String(guardada)) +
            '</b>. You can change it y back to save.');
        } else {
          h += pista('You have not yet saved an answer to this question.');
        }

        /* estado de las quince */
        var estado = [], k2, cq, ok, contestadas = 0;
        for (k2 = 1; k2 <= 15; k2++) {
          cq = generaCuestion(k2, semilla);
          ok = corrigeQ(cq, vivo[k2]);
          if (ok !== null) contestadas++;
          estado.push(ok);
        }
        h += parrafo('You\'re wearing <b>' + contestadas + '</b> <b>15 </b> questions answered.');

        if (!ctl || !ctl._verAE) {
          h += S.kvs([
            'cuesti\u00F3n = <b>' + idx + ' of 15</b>',
            'apartado = <b>' + c.apartado + '</b>',
            'tipo = <b>' + (c.tipo === 'opcion' ? 'multiple choice' : 'numerical response') + '</b>',
            'contestadas = <b>' + contestadas + '</b>',
            'semilla = <b>' + semilla + '</b>'
          ]);
          return h;
        }

        /* ---- corrección final ---- */
        var aciertos = 0;
        estado.forEach(function (x) { if (x === true) aciertos++; });
        h += titulo('Correction and punctuation');
        h += figPuntuacion(estado);
        var nota = Math.round(1000 * aciertos / 15) / 100;
        h += S.resultado(K('\\text{' + aciertos + ' of 15}') + ' \u00B7 nota ' + S.etq(nota, 2),
          'result of self-evaluation');
        if (aciertos === 15) {
          h += bien('<b>Fifteen out of fifteen.</b> You have the theme by the hand: determinants, rank, ' +
            'attachments and inverse.');
        } else if (aciertos * 2 >= 15) {
          h += bien('<b>Approved</b>, but look down at the faults: everyone tells you what part ' +
            'it should be reviewed.');
        } else {
          h += mal('<b>It\'s time to review.</b> Below you have, question by question, what ' +
            'you failed and why.');
        }

        var filasR = [];
        for (k2 = 1; k2 <= 15; k2++) {
          cq = generaCuestion(k2, semilla);
          ok = estado[k2 - 1];
          filasR.push([
            String(k2),
            cq.apartado + ' \u00B7 ' + cq.tema,
            ok === null ? '<i>unanswered</i>' : S.esc(String(vivo[k2])),
            cq.solTxt,
            ok === true ? '<b class="ap-ok">bien</b>' : (ok === false ? '<b class="ap-ko">mal</b>' : '<b>\u2013</b>')
          ]);
        }
        h += S.tabla(['N\u00BA', 'Subparagraph', 'Your answer', 'Correct answer', 'Result'], filasR);

        var hayFallos = false;
        for (k2 = 1; k2 <= 15; k2++) {
          ok = estado[k2 - 1];
          if (ok === true) continue;
          hayFallos = true;
          cq = generaCuestion(k2, semilla);
          h += titulo('Question ' + k2 + (ok === null ? ' · unanswered' : ' \u00B7 fallo'));
          h += parrafo(cq.enunciado);
          if (cq.tex) h += caja('Data', cq.tex);
          h += parrafo('<b>Correct answer:</b> ' + cq.solTxt);
          h += parrafo('<b>Why:</b> ' + cq.explicacion);
          h += ref('Review the <b>section ' + cq.apartado + '</b>: ' + cq.tema + '.');
          if (cq.chk && cq.chk.clase === 'inversa') {
            h += parrafo('You can use the applet <b>Inverse by determinants, step by step </b>.');
          } else if (cq.chk && (cq.chk.clase === 'adjunto' || cq.chk.clase === 'adjM' || cq.chk.clase === 'menor')) {
            h += parrafo('You can use the applet <b>Building the attachment matrix </b>.');
          }
        }
        if (!hayFallos) {
          h += bien('There is no fault to explain. Try another seed for a new test.');
        }
        h += S.kvs([
          'aciertos = <b>' + aciertos + ' of 15</b>',
          'nota = <b>' + S.etq(nota, 2) + '</b>',
          'contestadas = <b>' + contestadas + '</b>',
          'unanswered = <b>' + (15 - contestadas) + '</b>',
          'semilla = <b>' + semilla + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     Gancho de pruebas: permite a los tests generar ejercicios y
     cuestiones y comprobar la solución declarada contra el motor.
     ================================================================== */
  S.fTest = {
    ejercicio: generaEjercicio,
    cuestion: generaCuestion,
    corrige: corrigeQ,
    modelo: respuestaModelo,
    tipos: TIPOS.map(function (t) { return t.id; }),
    dificultades: ['facil', 'media', 'dificil'],
    apartados: APS.map(function (a) { return a.ap; }),
    azar: mulberry32
  };

  window.DET.extraF = true;
  if (S.monta) S.monta();
})();
