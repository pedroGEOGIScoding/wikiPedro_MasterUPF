/* =====================================================================
   det-applets-f.js · Módulo F del Tema 2 “Determinantes”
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
                      línea AJENA (da 0, como en el applet “filaAjena”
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
   1. Título “Applet · Nombre”, sin numeración (lo pone DET.shell).
   2. Instrucciones con ejemplo copiable, incluido el formato de las
      matrices con parámetro.
   3. Escenarios con nombre en botones.
   4. SVG de 900 px de ancho; celdas a 22 px o más, rótulos a 17 px o más
      en negrita; el alto se deriva de lo dibujado con DET.altoDibujado,
      dejando 22 px de margen inferior.
   5. Dentro de un <text> de SVG, nunca LaTeX: solo Unicode (a₁₂, A₂₃,
      ·, ×, −, ≠, ⁻¹). El LaTeX vive fuera, en KaTeX.
   6. Índices siempre en base 1; coma decimal; nunca “+ −3”, sino
      “+ (−3)”; fracciones exactas (1/3, jamás 0,3333).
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
      throw Error('The matrix algebra layer (det-applets-alg.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
    }
    if (!S.matAdjuntos || !S.inversaDet || !S.detParam) {
      throw Error('The determinant layer (det-applets-det.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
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
     “8/5”, “−3/5”, “2”, “0,5”. Coma decimal y menos U+2212. */
  function numTxt(f) { return alg().numTxtDet(f); }
  /* Igual, pero entre paréntesis si es negativo: para “+ (−3)”. */
  function parTxt(f) { return alg().parTxtDet(f); }

  /* Subíndices Unicode: 12 -> “₁₂”. Para los rótulos de los SVG. */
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
    'Integers (<code>-2</code>), decimals (<code>0.5</code>) and fractions ' +
    '(<code>1/2</code>).';
  var EJEMPLO_K = 'With a parameter you write it the same way, putting the letter where needed: ' +
    '<code>1 1 1; 1 k 1; 1 1 k</code>. <code>k-1</code>, <code>2k+3</code> and ' +
    '<code>k^2</code>.';

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. Al rehacerse la
     salida completa en cada recálculo, los avisos NO se acumulan. */
  function safe(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detf-err detd-err">There is nothing to show yet: check the ' +
            'data you have typed. ' + (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not do the calculation with this data.';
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
    etiqueta = etiqueta || 'the matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' by rows, separating the elements with spaces and the ' +
        'rows with ";" or with a line break. For example: 2 1; 1 1. You can also use ' +
        'fractions (1/2) and decimals (0.5).');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('This applet works with a maximum of ' + maxF + ' rows and you have written ' + A.f +
        '. Remove a row so that the matrix looks large and readable on screen.');
    }
    if (maxC && A.c > maxC) {
      throw Error('This applet works with a maximum of ' + maxC + ' columns and you have written ' +
        A.c + '. Remove a column so that the matrix looks good.');
    }
    return A;
  }

  /* Lee una matriz y EXIGE que sea cuadrada, con explicación si no lo es. */
  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 4, maxN || 4);
    if (A.f !== A.c) {
      throw Error('Only SQUARE matrices have a determinant, cofactors and an inverse, and ' +
        etiqueta + ' is ' + A.f + '×' + A.c + '. Type as many rows as columns, for ' +
        'example 2 1; 1 1.');
    }
    if (A.f < 2) {
      throw Error('Write ' + etiqueta + ' of order 2, 3 or 4: with a matrix of order 1 there are no ' +
        'complementary minors to look at. For example: 2 1; 1 1.');
    }
    return A;
  }

  /* Lee una matriz de orden exactamente n. */
  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, 4);
    if (A.f !== n) {
      throw Error('This applet needs ' + etiqueta + ' of order ' + n + ' and you have written one with ' +
        'order ' + A.f + '. Write ' + n + ' rows with ' + n + ' elements each, for example ' +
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
     centrar sin recortar y para separar el glifo “≠” del carácter que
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

  /* El glifo “≠” de la pila de fuentes que usa el SVG se monta sobre el
     carácter siguiente (auditoría: existeInversa D1, “|A| ≠0”). Aquí se
     dibuja en su PROPIO <text>, con la posición medida y un hueco a
     cada lado, así que nunca toca a su vecino. Si la cadena no lleva
     “≠” se delega tal cual en S.txt. En HTML/KaTeX el mismo carácter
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
    /* El glifo “≠” de la tipografía del tema se compone mal dentro de un
       <text> de SVG: la barra inclinada se dibuja desplazada y se lee
       “=/”. Así que el símbolo NO se escribe como carácter: se pone un
       “=” (que sí se compone bien) y se le cruza una barra medida.  */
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
     F₁, F₂… y C₁, C₂…, no “f 1” ni “col 1” (auditoría: matAdjuntos D2). */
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

    b += S.txt(W / 2, 44, 'Where does the cofactor come from? ' + nomAdj(i, j) + ': row ' + (i + 1) +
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
    b += S.txt(x0, yb, 'cross out row ' + (i + 1) + ' and column ' + (j + 1) +
      ': the minor is left (in green)',
      { size: 18, weight: '700', fill: COL.texto, anchor: 'start' });
    yb += 36;
    b += S.txt(x0, yb, 'minor α' + sub(i + 1) + sub(j + 1) + ' = ' + numTxt(men),
      { size: 20, weight: '700', fill: COL.verde, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'sign chart: (−1) raised to ' + (i + 1) + '+' + (j + 1) + ' = ' +
      (sg > 0 ? '+' : '\u2212') + '1', { size: 20, weight: '700', fill: COL.morado, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'cofactor ' + nomAdj(i, j) + ' = ' + (sg > 0 ? '+' : '\u2212') + '1 \u00B7 ' +
      parTxt(men) + ' = ' + numTxt(adj), { size: 21, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Minor and cofactor of the element in row ' + (i + 1) +
      ' and column ' + (j + 1),
      'The sign applies to the <b>minor</b>, never to the element: ' +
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
        /* La casilla por rellenar lleva un “?” legible: el “·” de antes
           parecía suciedad más que hueco (auditoría: matAdjuntos D1). */
        T[i].push(orden < llenas ? numTxt(adj.a[i][j]) : '?');
      }
    }
    b += S.txt(W / 2, 44, 'Cofactor matrix: ' + llenas + ' of ' + (n * n) + ' cells',
      { size: 24, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 76, 'cell (row i, column j) holds the cofactor of the element in that position',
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
      b += S.txt(x0, yb, 'cell under study: row ' + (sel[0] + 1) + ', column ' + (sel[1] + 1) +
        '   \u2192   ' + nomAdj(sel[0], sel[1]) + ' = ' + numTxt(adj.a[sel[0]][sel[1]]),
        { size: 20, weight: '700', fill: COL.naranja, anchor: 'start' });
    }
    return fig(b, 'Grid of cofactors',
      'Each cell is a determinant of order ' + (n - 1) + ' with its sign: ' +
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
    b += S.txt(W / 2, 78, 'the product is a scalar matrix: the determinant on the diagonal and zeros elsewhere',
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
    b += S.txt(x0, yb, 'on the diagonal: ' + numTxt(d) + ' = |A|   (expansion using the row\'s own cofactors)',
      { size: 19, weight: '700', fill: COL.verde, anchor: 'start' });
    yb += 34;
    b += S.txt(x0, yb, 'off the diagonal: 0   (entries of one row times the cofactors of ANOTHER row)',
      { size: 19, weight: '700', fill: COL.rojo, anchor: 'start' });
    yb += 34;
    /* Aquí la condición se dice con palabras: en un rótulo largo el
       glifo “≠” necesitaría un hueco tan ancho que rompe la frase, y
       “que |A| no valga 0” se lee igual de bien (auditoría:
       identidadAdj / existeInversa D1). En KaTeX sí va el ≠.       */
    b += S.txt(x0, yb, 'this gives the inverse: A⁻¹ = (1/|A|) · Adj(A)ᵗ',
      { size: 20, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    yb += 30;
    b += S.txt(x0, yb, 'and that is why |A| must not be 0',
      { size: 20, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Identity: A times the transpose of the cofactor matrix',
      'The equality ' + K('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I') +
      ' is what justifies the formula for the inverse.');
  }

  /* ------------------------------------------------------------------
     Figura: la receta del orden 2, con flechas de intercambio y de
     cambio de signo.
     ------------------------------------------------------------------ */
  function figReceta(A, D) {
    var a = A.a[0][0], b2 = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
    var cw = 96, ch = 76, b = '';
    var x0 = 120, y0 = 164, x1 = 560;
    b += S.txt(W / 2, 44, 'The quick rule for order 2', { size: 26, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 76, 'swap the entries of the main diagonal and change the sign of the other two',
      { size: 18, weight: '600', fill: COL.gris });

    b += S.txt(x0 + cw, y0 - 16, 'matrix A', { size: 18, weight: '700', fill: COL.gris });
    b += malla(x0, y0, cw, ch, [[numTxt(a), numTxt(b2)], [numTxt(c), numTxt(d)]], {
      size: 24,
      fondo: function (p, q) { return p === q ? '#eef8ef' : '#fdecea'; },
      color: function (p, q) { return p === q ? COL.verde : COL.rojo; }
    });

    b += S.txt(x1 + cw, y0 - 16, 'matrix of the rule', { size: 18, weight: '700', fill: COL.gris });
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
    b += S.txt((x0 + x1) / 2 + 40, yA - 82, 'a₁₁ and a₂₂ are swapped',
      { size: 19, weight: '700', fill: COL.verde });

    b += S.path('M ' + (x0 + cw + cw / 2) + ' ' + (yB + 34) + ' C ' + (x0 + 300) + ' ' + (yB + 96) +
      ', ' + (x1 + 60) + ' ' + (yA + 96) + ', ' + (x1 + cw / 2) + ' ' + (yA + 34),
      COL.verde, 3);
    b += S.poly([[x1 + cw / 2, yA + 30], [x1 + cw / 2 - 9, yA + 48], [x1 + cw / 2 + 9, yA + 48]],
      COL.verde, COL.verde);

    /* flechas: cambio de signo en la diagonal secundaria */
    var ys = y0 + 2 * ch + 150;
    b += S.txt(x0, ys, 'a\u2081\u2082 = ' + numTxt(b2) + '   sign change   →   ' + numTxt(b2.opuesto()),
      { size: 20, weight: '700', fill: COL.rojo, anchor: 'start' });
    b += S.txt(x0, ys + 34, 'a\u2082\u2081 = ' + numTxt(c) + '   sign change   →   ' + numTxt(c.opuesto()),
      { size: 20, weight: '700', fill: COL.rojo, anchor: 'start' });
    b += S.txt(x0, ys + 74, 'and finally divide everything by the determinant: |A| = ' + numTxt(D),
      { size: 21, weight: '700', fill: COL.azulOsc, anchor: 'start' });
    return fig(b, 'Visual rule for the inverse of order 2',
      'In symbols: ' + K('A^{-1} = \\dfrac{1}{ad-bc}\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right)') +
      ', valid <b>only</b> for order 2.');
  }

  /* ------------------------------------------------------------------
     Figura: transponer la matriz de los adjuntos. El color une la fila i
     de la izquierda con la columna i de la derecha.
     ------------------------------------------------------------------ */
  function figTransp(M, T) {
    var n = M.f, cw = n > 3 ? 70 : 82, ch = 60;
    var tintas = ['#1565c0', '#2e7d32', '#e65100', '#6a1b9a'];
    var fondos = ['#e3f2fd', '#eef8ef', '#fff3e0', '#f3e5f5'];
    var an = n * cw, hueco = 160;
    var x0 = Math.round((W - 2 * an - hueco) / 2), x1 = x0 + an + hueco, y0 = 176;
    var b = '', i;
    b += S.txt(W / 2, 44, 'Transposing: each row becomes a column',
      { size: 25, weight: '700', fill: COL.azulOsc });
    b += S.txt(x0 + an / 2, y0 - 68, 'Adj(A)', { size: 21, weight: '700', fill: COL.texto });
    b += S.txt(x1 + an / 2, y0 - 68, 'Adj(A)ᵗ', { size: 21, weight: '700', fill: COL.texto });
    b += malla(x0, y0, cw, ch, txtsDe(M), {
      size: 23,
      fondo: function (p) { return fondos[p]; },
      color: function (p) { return tintas[p]; }
    });
    b += malla(x1, y0, cw, ch, txtsDe(T), {
      size: 23,
      fondo: function (p, q) { return fondos[q]; },
      color: function (p, q) { return tintas[q]; }
    });
    for (i = 0; i < n; i++) {
      var y = y0 + i * ch + ch / 2, x = x1 + i * cw + cw / 2;
      b += S.txt(x0 - 76, y + 6, 'F' + sub(i + 1), { size: 19, weight: '700', fill: tintas[i] });
      b += S.line(x0 - 60, y, x0 - 40, y, tintas[i], 3);
      b += S.poly([[x0 - 30, y], [x0 - 42, y - 7], [x0 - 42, y + 7]], tintas[i], tintas[i]);
      b += S.txt(x, y0 - 40, 'C' + sub(i + 1), { size: 19, weight: '700', fill: tintas[i] });
      b += S.line(x, y0 - 32, x, y0 - 16, tintas[i], 3);
      b += S.poly([[x, y0 - 6], [x - 7, y0 - 18], [x + 7, y0 - 18]], tintas[i], tintas[i]);
    }
    var ym = y0 + n * ch / 2;
    b += S.line(x0 + an + 34, ym, x1 - 46, ym, COL.gris, 4);
    b += S.poly([[x1 - 32, ym], [x1 - 48, ym - 10], [x1 - 48, ym + 10]], COL.gris, COL.gris);
    b += S.txt(x0 + an + hueco / 2, ym - 16, 'transpose', { size: 19, weight: '700', fill: COL.gris });
    b += S.txt(W / 2, y0 + n * ch + 44, 'The diagonal stays put; the other entries jump to the other side.',
      { size: 19, weight: '700', fill: COL.azulOsc });
    return fig(b, 'Transpose of the cofactor matrix',
      'Each row of ' + K('\\operatorname{Adj}(A)') +
      ' becomes the column of the same color in ' +
      K('\\operatorname{Adj}(A)^{t}') + '.');
  }

  /* ------------------------------------------------------------------
     Figura: veredicto regular / singular.
     ------------------------------------------------------------------ */
  function figVeredicto(info) {
    var b = '';
    var regular = !!info.regular;
    b += S.txt(W / 2, 44, 'Criterion for the existence of the inverse',
      { size: 25, weight: '700', fill: COL.azulOsc });
    var cajas = [
      {
        x: 60, tit: 'REGULAR MATRIX', activa: regular, col: COL.verde,
        l1: '|A| \u2260 0', l2: 'rank = order', l3: 'independent rows', l4: 'it HAS an inverse'
      },
      {
        x: 470, tit: 'SINGULAR MATRIX', activa: !regular, col: COL.rojo,
        l1: '|A| = 0', l2: 'less than the order', l3: 'some lines depend on the others',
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
    b += S.txt(W / 2, 344, info.ordenTxt || ('your matrix is square of order ' + info.orden),
      { size: 20, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 382, '|A| = ' + info.detTxt + '   and   rank(A) = ' + info.rango,
      { size: 22, weight: '700', fill: regular ? COL.verde : COL.rojo });
    b += S.txt(W / 2, 418, regular ? 'conclusion: it is regular and has an inverse'
      : 'conclusion: it is singular and has no inverse',
      { size: 20, weight: '700', fill: regular ? COL.verde : COL.rojo });
    return fig(b, 'Verdict: regular or singular matrix',
      'There is a single criterion: ' +
      K('|A| \\ne 0 \\iff \\operatorname{rank}(A) = n \\iff A^{-1} \\text{ exists}') + '.');
  }

  /* ------------------------------------------------------------------
     Figura: marcador de aciertos, fallos y racha.
     ------------------------------------------------------------------ */
  /* Marcador de aciertos y fallos. Cada barra se dibuja DENTRO de un
     carril (el “total”) que ocupa todo el alto y todo el ancho útil de
     la figura: así, con el marcador a 0, la mitad superior no es un
     hueco en blanco sino el carril vacío, y no quedan márgenes
     laterales muertos (auditoría: entrenador D2).                   */
  function figMarcador(aciertos, fallos, racha, titulo2) {
    var b = '';
    var total = Math.max(1, aciertos + fallos);
    var wCar = 300, hueco = 60, alto = 140;
    var x0 = Math.round((W - (2 * wCar + hueco)) / 2);
    var yTop = 96, base = yTop + alto;
    b += S.txt(W / 2, 44, titulo2 || 'Score', { size: 24, weight: '700', fill: COL.azulOsc });
    b += S.txt(W / 2, 74, 'each bar is the total number of answers; the colored part is its share',
      { size: 17, weight: '600', fill: COL.gris });
    var barras = [
      { x: x0, v: aciertos, col: COL.verde, fondo: '#e8f5e9', et: 'correct' },
      { x: x0 + wCar + hueco, v: fallos, col: COL.rojo, fondo: '#fdecea', et: 'wrong' }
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
    b += S.txt(W / 2, base + 98, 'answered: ' + (aciertos + fallos) +
      '   \u00B7   correct: ' + Math.round(100 * aciertos / total) + ' %' +
      (racha === undefined ? '' : '   ·   current streak: ' + racha),
      { size: 20, weight: '700', fill: COL.gris });
    return fig(b, 'Score of right and wrong answers',
      'The score keeps only one answer per question: the first one you check.');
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
    b += S.txt(W / 2, 44, 'Self-assessment score: ' + ac + ' of ' + n,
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
    b += S.txt(W / 2, yb, 'grade out of 10: ' + S.etq(Math.round(1000 * ac / n) / 100, 2),
      { size: 22, weight: '700', fill: ac * 2 >= n ? COL.verde : COL.rojo });
    b += S.txt(W / 2, yb + 34, 'gray boxes are unanswered questions',
      { size: 17, weight: '600', fill: COL.gris });
    return fig(b, 'Score by self-assessment question',
      'Each question corresponds to a section of the topic: your mistakes show what to review.');
  }

  /* ==================================================================
     2 · Tema 2.14 · construcción de la matriz de los adjuntos
     ================================================================== */
  R.matAdjuntos = function (node) {
    return S.shell(node, 'Building the cofactor matrix',
      'Type a <b>square</b> matrix of order 2, 3 or 4 by rows: <code>1 2 3; 0 1 4; 5 6 0</code> ' +
      '(or one row per line). Integers (<code>-2</code>), decimals (<code>0.5</code>) and ' +
      'fractions (<code>1/2</code>) are accepted. The applet fills in the grid of ' + K('n^2') +
      ' cofactors <b>one at a time</b>: use <b>Fill in one more cell</b> or <b>Fill in all</b>. ' +
      'Choose a row and a column (counting from <b>1</b>) to see where that cofactor comes from: ' +
      'which minor remains after crossing out its row and column, and which sign it gets. ' +
      'When the grid is complete you will see ' + K('\\operatorname{Adj}(A)') + ' and its transpose ' +
      'side by side.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 -1\n0 3 2\n2 1 1', ancho: '17rem'
        },
        { id: 'llenas', label: 'Cells filled in', type: 'number', min: 0, max: 16, value: 0, ancho: '9rem' },
        { id: 'fi', label: 'Cell row', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        { id: 'cj', label: 'Cell column', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        {
          id: 'unaMas', label: 'Fill in one more cell', type: 'button',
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
          id: 'cero', label: 'Start again', type: 'button',
          click: function (c) { c.llenas.value = '0'; }
        },
        chips([
          {
            txt: 'Example from this section', tip: 'the matrix of the order 3 worked example',
            set: { A: '1 2 -1\n0 3 2\n2 1 1', llenas: 0, fi: 1, cj: 1 }
          },
          {
            txt: 'Order 2 · four cofactors', tip: 'the cofactors are single numbers',
            set: { A: '2 1\n1 1', llenas: 4, fi: 1, cj: 2 }
          },
          {
            txt: 'Full order 3', tip: 'all nine cells filled in',
            set: { A: '2 0 1\n1 3 2\n1 1 2', llenas: 9, fi: 2, cj: 3 }
          },
          {
            txt: 'Order 4 · grid of 16', tip: 'each cofactor is a determinant of order 3',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', llenas: 16, fi: 3, cj: 2 }
          },
          {
            txt: 'With zeros', tip: 'zeros make many cofactors easy',
            set: { A: '3 0 0\n0 2 0\n0 0 5', llenas: 9, fi: 1, cj: 1 }
          },
          {
            txt: 'Singular · det = 0', tip: 'the cofactor matrix still exists',
            set: { A: '1 2 3\n2 4 6\n1 0 1', llenas: 9, fi: 1, cj: 1 }
          },
          {
            txt: 'Row of zeros', tip: 'det = 0, but not all cofactors are zero',
            set: { A: '1 2 3\n0 0 0\n4 5 6', llenas: 9, fi: 2, cj: 1 }
          },
          {
            txt: 'With fractions', tip: 'exact arithmetic, no approximate decimals',
            set: { A: '1/2 1\n3 -2', llenas: 4, fi: 2, cj: 1 }
          },
          {
            txt: 'With negative numbers', tip: 'watch the sign chart',
            set: { A: '-1 2 0\n3 -4 1\n2 1 -2', llenas: 9, fi: 2, cj: 2 }
          },
          {
            txt: 'Triangular, order 3', tip: 'many cofactors turn out to be zero',
            set: { A: '2 5 1\n0 3 4\n0 0 1', llenas: 9, fi: 3, cj: 1 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'matrix A', 4);
        var n = A.f;
        var llenas = ent(v.llenas, 0, n * n, 0);
        var i = ent(v.fi, 1, n, 1) - 1;
        var j = ent(v.cj, 1, n, 1) - 1;
        var adj = alg().matAdjuntos(A);
        var adjT = alg().matTrans(adj);
        var D = alg().det(A);

        var h = caja('Matrix A, square, of order ' + n, alg().matTex(A));
        h += parrafo('The <b>cofactor matrix</b> ' + K('\\operatorname{Adj}(A)') +
          ' has, in position (row ' + K('i') + ', column ' + K('j') + '), the cofactor ' +
          K('A_{ij}') + ' of the element in that same position. Since this matrix has order ' +
          n + ', we have to compute ' + K(n + '^2 = ' + (n * n)) + ' cofactors, and each one is a ' +
          'determinant of order ' + (n - 1) + ' with its sign.');

        h += figRejilla(A, adj, llenas, [i, j]);

        if (llenas === 0) {
          h += aviso('No cell has been filled in yet. Press <b>Fill in one more ' +
            'cell</b> to see the cofactors one by one, in the order ' +
            K(texAdj(0, 0) + ',\\; ' + texAdj(0, 1) + ',\\; \\ldots') + ', or <b>Fill in all</b> ' +
            'if you want to see them all at once.');
        }

        /* Tabla de las casillas ya rellenadas, con su menor y su signo. */
        if (llenas > 0) {
          h += titulo('The cells filled in, one by one');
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
          h += S.tabla(['Cofactor', 'Position', 'Minor', 'Checkerboard sign', 'Value'], filas);
        }

        h += titulo('Where does the chosen cell come from?');
        h += parrafo('You have chosen the cell in <b>row ' + (i + 1) + '</b> and <b>column ' +
          (j + 1) + '</b>, that is, the cofactor of the element ' + K(texA(i, j) + ' = ' + FT(A.a[i][j])) +
          '. Cross out its row and column and compute the determinant of what is left (the minor ' +
          K(texMen(i, j)) + ') and apply the sign from the sign chart.');
        h += figMenor(A, i, j);
        h += caja('minor of position (' + (i + 1) + ', ' + (j + 1) + ')',
          texMen(i, j) + ' = ' + (n > 2 ? alg().detTex(alg().subMat(A, i, j)) : FT(alg().menorComp(A, i, j))) +
          (n > 2 ? ' = ' + FT(alg().menorComp(A, i, j)) : ''));
        h += caja('Cofactor',
          texAdj(i, j) + ' = (-1)^{' + (i + 1) + '+' + (j + 1) + '}\\cdot' + texMen(i, j) + ' = ' +
          (alg().signoAdj(i, j) > 0 ? '' : '-') + '\\left(' + FT(alg().menorComp(A, i, j)) + '\\right) = ' +
          FT(alg().adjunto(A, i, j)));
        h += parrafo('<b>Common mistake.</b> The sign applies to the <b>minor</b>, not to the element ' +
          K(texA(i, j)) + ': the cofactor is not computed from the element itself, but from everything ' +
          'that is left after crossing it out.');

        if (llenas >= n * n) {
          h += titulo('The cofactor matrix and its transpose, side by side');
          h += caja('Full grid',
            '\\begin{aligned} \\operatorname{Adj}(A) &= ' + alg().matTex(adj) + ' \\\\ ' +
            '\\operatorname{Adj}(A)^{t} &= ' + alg().matTex(adjT) + ' \\end{aligned}');
          h += parrafo('The transpose is obtained by swapping rows and columns: ' +
            'the cofactor ' + K(texAdj(0, 1)) + ' of ' + K('\\operatorname{Adj}(A)') + ' goes to position ' +
            '(2, 1) of ' + K('\\operatorname{Adj}(A)^{t}') + '. This is the one that appears in the ' +
            'formula for the inverse, ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + '.');
          h += aviso('<b>Two conventions are in use.</b> Some books call ' +
            K('\\operatorname{Adj}(A)') + ' the <b>transpose</b> of the matrix of ' +
            'cofactors, and then they write ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)') +
            ' without the t. Here we use the convention from the text: ' + K('\\operatorname{Adj}(A)') +
            ' is the matrix that has, in position (i, j), ' + K('A_{ij}') + ', and in the formula for the ' +
            'inverse it appears transposed. Always check which convention the question uses.');
        } else {
          h += aviso('There are <b>' + (n * n - llenas) + '</b> cells left to fill in. When the grid ' +
            'is full you will see ' + K('\\operatorname{Adj}(A)') + ' and its transpose.');
        }

        h += S.kvs([
          'order = <b>' + n + '</b>',
          'cofactors to compute = <b>' + (n * n) + '</b>',
          'cells filled = <b>' + llenas + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          nomAdj(i, j) + ' = <b>' + numTxt(alg().adjunto(A, i, j)) + '</b>'
        ]);
        h += parrafo('<b>For the exam.</b> Always write each cofactor in its place with its sign ' +
          'already applied; if you leave the signs until the end, you will almost certainly miss one. ' +
          'And remember that you get the determinant for free: ' +
          K('|A| = ' + texA(0, 0) + texAdj(0, 0) + ' + ' + texA(0, 1) + texAdj(0, 1) + ' + \\ldots') +
          ' is the expansion along the first row, which this grid already gives you.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     3 · Tema 2.14 · la identidad A·Adj(A)ᵗ = |A|·I
     ================================================================== */
  R.identidadAdj = function (node) {
    return S.shell(node, 'Identity A·Adj(A)ᵗ = |A|·I',
      'Type a <b>square</b> matrix of order 2, 3 or 4 by rows: <code>1 2 3; 0 1 4; 5 6 0</code> ' +
      '(or one row per line; fractions such as <code>1/2</code> are accepted). The applet <b>actually</b> computes ' +
      'the product ' + K('A\\cdot\\operatorname{Adj}(A)^{t}') + ' and checks that you get the ' +
      'scalar matrix with the determinant all along the diagonal and zeros elsewhere. Choose a row and a ' +
      'column of the <b>result</b> (counting from <b>1</b>) to see why that entry equals ' +
      K('|A|') + ' or ' + K('0') + '.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 -1\n0 3 2\n2 1 1', ancho: '17rem'
        },
        { id: 'fi', label: 'Result row', type: 'number', min: 1, max: 4, value: 1, ancho: '11rem' },
        { id: 'cj', label: 'Result column', type: 'number', min: 1, max: 4, value: 2, ancho: '11rem' },
        { id: 'ver', label: 'Show the expansion for the chosen element', type: 'check', value: true, ancho: '15rem' },
        chips([
          {
            txt: 'Order 3 · off-diagonal element', tip: 'a zero: one row times the cofactors of another',
            set: { A: '1 2 -1\n0 3 2\n2 1 1', fi: 1, cj: 2, ver: true }
          },
          {
            txt: 'Order 3 · diagonal element', tip: 'the determinant appears',
            set: { A: '1 2 -1\n0 3 2\n2 1 1', fi: 2, cj: 2, ver: true }
          },
          {
            txt: 'Order 2', tip: 'the identity is visible at a glance',
            set: { A: '4 6\n1 2', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'Order 4', tip: 'with 16 cofactors the identity still holds',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', fi: 3, cj: 1, ver: true }
          },
          {
            txt: 'Singular · det = 0', tip: 'the product is the zero matrix',
            set: { A: '1 2 3\n2 4 6\n1 0 1', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'Identity of order 3', tip: 'is its own cofactor matrix',
            set: { A: '1 0 0\n0 1 0\n0 0 1', fi: 1, cj: 1, ver: true }
          },
          {
            txt: 'With fractions', tip: 'the identity does not depend on the type of numbers',
            set: { A: '1/2 1\n3 -2', fi: 2, cj: 1, ver: true }
          },
          {
            txt: 'Without the expansion', tip: 'only the product and the conclusion',
            set: { A: '2 0 1\n1 3 2\n1 1 2', fi: 1, cj: 1, ver: false }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'matrix A', 4);
        var n = A.f;
        var i = ent(v.fi, 1, n, 1) - 1;
        var j = ent(v.cj, 1, n, 1) - 1;
        var adj = alg().matAdjuntos(A);
        var adjT = alg().matTrans(adj);
        var P = alg().matProd(A, adjT);
        var D = alg().det(A);
        var escalar = alg().matEscalar(alg().matIdentidad(n), D);
        var coincide = alg().matIgual(P, escalar);

        var h = caja('Matrix A and its cofactor matrix',
          '\\begin{aligned} A &= ' + alg().matTex(A) + ' \\\\ \\operatorname{Adj}(A) &= ' + alg().matTex(adj) + ' \\end{aligned}');
        h += caja('The transpose of the cofactor matrix',
          '\\operatorname{Adj}(A)^{t} = ' + alg().matTex(adjT));

        h += titulo('The product, computed');
        h += caja('Product A·Adj(A)ᵗ',
          'A\\cdot\\operatorname{Adj}(A)^{t} = ' + alg().matTex(A) + alg().matTex(adjT) + ' = ' +
          alg().matTex(P));
        h += caja('And the scalar matrix |A|\u00B7I',
          '|A|\\cdot I = ' + FT(D) + '\\cdot' + alg().matTex(alg().matIdentidad(n)) + ' = ' +
          alg().matTex(escalar));
        if (coincide) {
          h += bien('<b>The two matrices match element by element:</b> ' +
            K('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I') + ', with ' + K('|A| = ' + FT(D)) + '.');
        } else {
          h += mal('Something does not add up. Check the matrix you typed.');
        }
        h += figIdentidad(A, P, D, [i, j]);

        h += titulo('Why this happens: reading it entry by entry');
        h += parrafo('The element in row ' + K('i') + ' and column ' + K('j') +
          ' of the product is row ' + K('i') + ' of ' + K('A') + ' times column ' +
          K('j') + ' of ' + K('\\operatorname{Adj}(A)^{t}') + '. But column ' + K('j') + ' of ' +
          'the transpose is <b>row</b> ' + K('j') + ' of ' + K('\\operatorname{Adj}(A)') + ', that ' +
          'is, the cofactors of row ' + K('j') + ' of ' + K('A') + '. So that entry is ' +
          '<b>row i of A times the cofactors of row j</b>:');
        h += op('\\left(A\\cdot\\operatorname{Adj}(A)^{t}\\right)_{ij} = ' +
          'a_{i1}A_{j1} + a_{i2}A_{j2} + \\cdots + a_{in}A_{jn}');
        h += S.tabla(['Case', 'What is being added', 'Value', 'Section'], [
          [K('i = j') + ' (diagonal)', 'the elements of a row times <b>their own</b> cofactors: ' +
            'that is the expansion of the determinant along that row', K('|A| = ' + FT(D)),
            'cofactor expansion (2.7)'],
          [K('i \\ne j') + ' (off the diagonal)', 'the elements of a row times the cofactors of <b>another</b> row',
            K('0'), 'alien cofactors (2.7, “Cofactors of a different line” applet)']
        ]);
        h += parrafo('The off-diagonal case is exactly what you see in the applet ' +
          '<b>“Cofactors of a different line”</b> in section 2.7: multiplying the elements of a line by ' +
          'the cofactors of <b>another</b> line always gives zero, because it amounts to expanding the ' +
          'determinant of a matrix with <b>two equal rows</b>.');

        if (v.ver) {
          var esDiag = (i === j);
          h += titulo('The chosen entry: row ' + (i + 1) + ', column ' + (j + 1) +
            (esDiag ? ' (it is on the diagonal)' : ' (it is off the diagonal)'));
          var sumTex = [], sumTxt = [], q, tot = F0();
          for (q = 0; q < n; q++) {
            var a1 = A.a[i][q], aj = adj.a[j][q];
            sumTex.push(FT(a1) + '\\cdot' + S.parNegTex(FT(aj)));
            sumTxt.push(numTxt(a1) + ' \u00B7 ' + parTxt(aj));
            tot = tot.mas(a1.por(aj));
          }
          h += caja('Expansion of the entry (' + (i + 1) + ', ' + (j + 1) + ')',
            '\\left(A\\cdot\\operatorname{Adj}(A)^{t}\\right)_{' + (i + 1) + (j + 1) + '} = ' +
            S.sumandosTex(sumTex) + ' = ' + FT(tot));
          h += parrafo('In plain text: ' + S.sumandosTxt(sumTxt) + ' = <b>' + numTxt(tot) + '</b>. ' +
            'Note that negative terms go in parentheses: you never write ' +
            '“+ \u22123”, but “+ (\u22123)”.');
          if (esDiag) {
            h += bien('Since it is on the diagonal, the cofactors of its <b>own</b> row ' +
              (i + 1) + ' have been used: this is the <b>expansion of the determinant along row ' + (i + 1) + '</b>, which is why ' +
              'you get ' + K('|A| = ' + FT(D)) + '.');
            var dev = alg().desarrollo(A, 'fila', i);
            h += caja('The same expansion, seen as a determinant', dev.tex);
          } else {
            h += bien('Since it is off the diagonal, we used the cofactors of row ' + (j + 1) +
              ' (a <b>different</b> row) with the elements of row ' + (i + 1) + ': the result is ' +
              K('0') + '. It is the expansion of the determinant of the matrix obtained by also placing ' +
              'row ' + (i + 1) + ' of ' + K('A') + ' in the position of row ' + (j + 1) +
              ', which would have <b>two equal rows</b> and therefore zero determinant.');
          }
        } else {
          h += aviso('Tick <b>Show the expansion for the chosen element</b> to see the complete sum ' +
            'that produces that entry of the product.');
        }

        h += titulo('And here comes the formula for the inverse');
        h += S.paso(1, 'We have just checked that ' +
          KD('A\\cdot\\operatorname{Adj}(A)^{t} = |A|\\cdot I'));
        if (!cero(D)) {
          h += S.paso(2, 'Since ' + K('|A| = ' + FT(D) + ' \\ne 0') + ', we can divide both ' +
            'sides by this number:' +
            KD('A\\cdot\\left(\\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}\\right) = I'));
          h += S.paso(3, 'And that is exactly the definition of the inverse: the matrix that, multiplied ' +
            'by ' + K('A') + ', gives the identity.' +
            KD('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t} = ' + alg().matTex(alg().matEscalar(adjT, F1().entre(D)))),
            'ap-paso-clave');
          h += caja('Product check',
            'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(A, alg().matEscalar(adjT, F1().entre(D)))) +
            ' = I \\quad \\checkmark');
        } else {
          h += S.paso(2, 'But here ' + K('|A| = 0') + ', so the product is the ' +
            '<b>zero matrix</b> and you cannot divide by ' + K('|A|') + ': the matrix is ' +
            '<b>singular</b> and has no inverse.', 'ap-paso-clave');
          h += mal('With ' + K('|A| = 0') + ' the identity still holds (' +
            K('A\\cdot\\operatorname{Adj}(A)^{t} = 0\\cdot I = 0') + '), but it can no longer be used ' +
            'to solve for the inverse: dividing by zero is not allowed.');
        }

        h += S.kvs([
          'order = <b>' + n + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          'product = <b>' + (coincide ? 'scalar matrix' : 'check') + '</b>',
          'element (' + (i + 1) + ', ' + (j + 1) + ') = <b>' + numTxt(P.a[i][j]) + '</b>',
          'type = <b>' + (cero(D) ? 'singular' : 'regular') + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     4 · Tema 2.15 · la inversa por determinantes, paso a paso
     ================================================================== */
  var PASOS_INV = [
    'Step 1 · the determinant',
    'Step 2 · the cofactors, one by one',
    'Step 3 · the cofactor matrix',
    'Step 4 · transpose',
    'Step 5 · divide by |A| and check'
  ];

  R.inversaDet = function (node) {
    return S.shell(node, 'Inverse by determinants, step by step',
      'The formula is ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') +
      ' and it is applied in five steps: the determinant (if it is zero, you are done), the cofactors one by one, ' +
      'the cofactor matrix, its transpose and, finally, dividing by ' + K('|A|') +
      ' and checking. Type the matrix by rows: <code>1 2 3; 0 1 4; 5 6 0</code> (or one row per line; fractions such as <code>1/2</code> and decimals such as <code>0.5</code> are accepted). ' +
      'Use <b>Next step</b> to go one at a time, or <b>See all steps</b> to see them all at once.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'paso', label: 'Steps shown', type: 'number', min: 1, max: 5, value: 1, ancho: '9rem' },
        {
          id: 'sig', label: 'Next step', type: 'button',
          click: function (c) { c.paso.value = String(Math.min(5, ent(c.paso.value, 1, 5, 1) + 1)); }
        },
        {
          id: 'ant', label: 'Previous step', type: 'button',
          click: function (c) { c.paso.value = String(Math.max(1, ent(c.paso.value, 1, 5, 1) - 1)); }
        },
        {
          id: 'todo', label: 'See all steps', type: 'button',
          click: function (c) { c.paso.value = '5'; }
        },
        {
          id: 'reinicia', label: 'Back to the first step', type: 'button',
          click: function (c) { c.paso.value = '1'; }
        },
        chips([
          {
            txt: 'Worked example 1', tip: 'det = 1: integer inverse',
            set: { A: '1 2 3\n0 1 4\n5 6 0', paso: 5 }
          },
          {
            txt: 'Worked example 2', tip: 'det = −3: fractions appear',
            set: { A: '2 1 0\n1 1 1\n0 2 1', paso: 5 }
          },
          {
            txt: 'Triangular, order 3', tip: 'det = 1: no fractions',
            set: { A: '1 0 0\n2 1 0\n3 4 1', paso: 5 }
          },
          {
            txt: 'Order 2', tip: 'the shortest case',
            set: { A: '4 6\n1 2', paso: 5 }
          },
          {
            txt: 'Order 4', tip: 'sixteen cofactors of order 3',
            set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2', paso: 5 }
          },
          {
            txt: 'Step by step from the start', tip: 'only the first step',
            set: { A: '2 0 1\n1 3 2\n1 1 2', paso: 1 }
          },
          {
            txt: 'Singular · no inverse', tip: 'the process stops at step 1',
            set: { A: '1 2 3\n2 4 6\n1 0 1', paso: 5 }
          },
          {
            txt: 'Starting with fractions', tip: 'exact arithmetic',
            set: { A: '1/2 1\n3 -2', paso: 5 }
          },
          {
            txt: 'With decimals', tip: '0.5 is read as 1/2',
            set: { A: '0.5 1\n2 3', paso: 5 }
          },
          {
            txt: 'Non-square (warning)', tip: 'no inverse because of its size',
            set: { A: '1 2 3\n4 5 6', paso: 5 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'matrix A', 4, 4);
        var paso = ent(v.paso, 1, 5, 1);
        var res = alg().inversaDet(A);
        var h = caja('Matrix A, of size ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== A.c) {
          h += mal('<b>This matrix cannot have an inverse: it is not square.</b>');
          h += parrafo('The inverse must satisfy ' + K('A\\cdot A^{-1} = A^{-1}\\cdot A = I') +
            ', and for both products to exist and give the same identity you need as many rows as columns. Besides, a non-square matrix has no determinant and no cofactors.');
          h += pista('Remove a column or add a row, for example <code>1 2; 3 4</code>.');
          return h;
        }

        var n = A.f, D = res.det, nulo = cero(D), vistos = Math.min(paso, 5);
        h += parrafo('The path is always the same: <b>' + PASOS_INV.join('</b> → <b>') + '</b>. ' +
          (nulo ? 'Here the determinant is 0, so the process ends at step 1.'
            : vistos === 5 ? 'You are seeing all five steps.'
              : vistos === 1 ? 'You are seeing only the first step.'
                : 'You are seeing ' + vistos + ' of the 5 steps.'));

        /* Paso 1 · determinante (y decidir si se sigue) */
        h += titulo(PASOS_INV[0]);
        var DP = alg().detPasos(A);
        h += S.paso(1, 'It all starts with the determinant, because it decides whether there is an inverse.' +
          KD(DP.tex) + '<p class="detf-txt detd-txt">' + K('|A| = ' + FT(D)) + '</p>');
        h += S.resultado(K('|A| = ' + FT(D)), 'determinant of the matrix');

        if (nulo) {
          var r = alg().rango(A);
          h += mal('<b>' + K('|A| = 0') + ': the matrix is singular and has no inverse.</b> ' +
            'The process stops here: the last step would require dividing by ' + K('|A|') +
            ', and you cannot divide by zero.');
          h += parrafo('A singular matrix does not mean the calculation went wrong: it means that its rows are linearly dependent (' +
            K('\\operatorname{rank}(A) = ' + r + ' < ' + n) +
            '), and no matrix multiplied by it can give the identity.');
          h += figVeredicto({ regular: false, orden: n, rango: r, detTxt: numTxt(D) });
          h += S.kvs([
            'order = <b>' + n + '</b>',
            '|A| = <b>' + numTxt(D) + '</b>',
            'rank(A) = <b>' + r + '</b>',
            'type = <b>singular</b>',
            'inverse = <b>does not exist</b>'
          ]);
          return h;
        }
        h += bien('<b>' + K('|A| = ' + FT(D) + ' \\ne 0') + '</b>: the matrix is <b>regular</b> and the inverse exists (and is unique). We can go on.');
        if (vistos < 2) {
          h += aviso('Press <b>Next step</b> to compute the cofactors, one by one.');
          return h;
        }

        /* Paso 2 · los adjuntos */
        h += titulo(PASOS_INV[1]);
        h += S.paso(2, 'For each position (row i, column j), cross out that row and column, compute the determinant that is left (the minor) and give it the checkerboard sign, ' + K('(-1)^{i+j}') + '.');
        var filasAdj = [], p, q;
        for (p = 0; p < n; p++) {
          for (q = 0; q < n; q++) {
            filasAdj.push([
              K(texAdj(p, q)),
              'row ' + (p + 1) + ', column ' + (q + 1),
              K('(-1)^{' + (p + 1) + '+' + (q + 1) + '} = ' + (alg().signoAdj(p, q) > 0 ? '+1' : '-1')),
              K(texMen(p, q) + ' = ' + (n === 3 ? alg().detTex(alg().subMat(A, p, q)) + ' = ' : '') + FT(alg().menorComp(A, p, q))),
              K(FT(alg().adjunto(A, p, q)))
            ]);
          }
        }
        h += S.tabla(['Cofactor', 'Position', 'Sign', 'Minor', 'Value'], filasAdj);
        if (vistos < 3) {
          h += aviso('Press <b>Next step</b> to write the cofactor matrix.');
          return h;
        }

        /* Paso 3 · matriz de los adjuntos */
        h += titulo(PASOS_INV[2]);
        h += S.paso(3, 'Each cofactor goes in the same position that its entry has in A.' + KD(res.pasos[1].tex));
        if (vistos < 4) {
          h += aviso('Press <b>Next step</b> to transpose it.');
          return h;
        }

        /* Paso 4 · transpuesta */
        h += titulo(PASOS_INV[3]);
        h += S.paso(4, S.esc(res.pasos[2].descripcion) + KD(res.pasos[2].tex));
        h += figTransp(res.adj, res.adjT);
        h += parrafo('<b>Common mistake.</b> Forgetting to transpose. Unless the cofactor matrix is symmetric, you get a different matrix and the final check fails, even for order 2.');
        if (vistos < 5) {
          h += aviso('Press <b>Next step</b> to divide by the determinant and check.');
          return h;
        }

        /* Paso 5 · dividir entre el determinante y comprobar */
        h += titulo(PASOS_INV[4]);
        var desc5 = D.n === D.d
          ? 'Since |A| = 1, dividing by it changes nothing: the inverse is the transposed matrix itself.'
          : D.n === -D.d
            ? 'Since |A| = −1, dividing by it just changes every sign.'
            : S.esc(res.pasos[3].descripcion);
        h += S.paso(5, desc5 + KD(res.pasos[3].tex), 'ap-paso-clave');
        h += S.resultado(K('A^{-1} = ' + alg().matTex(res.inv)), 'inverse matrix');
        h += parrafo('Keep fractions <b>exact</b>: one third written as 0.33 would no longer satisfy ' + K('A\\cdot A^{-1} = I') + '.');
        var PI = alg().matProd(A, res.inv);
        var IP = alg().matProd(res.inv, A);
        var ok = alg().esIdentidad(PI) && alg().esIdentidad(IP);
        h += caja('Check: A times its inverse',
          '\\begin{aligned} A\\cdot A^{-1} &= ' + alg().matTex(A) + alg().matTex(res.inv) + ' \\\\ &= ' + alg().matTex(PI) + ' \\end{aligned}');
        h += caja('Check: the inverse times A',
          '\\begin{aligned} A^{-1}\\cdot A &= ' + alg().matTex(res.inv) + alg().matTex(A) + ' \\\\ &= ' + alg().matTex(IP) + ' \\end{aligned}');
        if (ok) {
          h += bien('<b>Both products give the identity</b> ' + K('I_{' + n + '}') +
            ': the inverse is correct. ' + K('\\checkmark'));
        } else {
          h += mal('The check failed: review the matrix you typed.');
        }
        h += parrafo('Compared with Gauss-Jordan: the determinant method forces you to compute ' + K(n + '^2 = ' + (n * n)) +
          ' determinants of order ' + (n - 1) +
          ' plus one of order ' + n +
          '. For orders 2 and 3 it is convenient; for larger orders Gauss-Jordan is usually faster, although both methods give exactly the same matrix.');
        h += S.kvs([
          'order = <b>' + n + '</b>',
          '|A| = <b>' + numTxt(D) + '</b>',
          'cofactors computed = <b>' + (n * n) + '</b>',
          'type = <b>regular</b>',
          'check = <b>' + (ok ? 'correct' : 'review') + '</b>'
        ]);
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     5 · Tema 2.15 · la regla rápida del orden 2
     ================================================================== */
  R.inversa2x2Det = function (node) {
    return S.shell(node, 'The quick rule for order 2',
      'For order 2, and <b>only</b> for order 2, the general formula becomes a ' +
      'rule you can learn by heart: <b>swap</b> the entries of the ' +
      'main diagonal, <b>change the sign</b> of the other two and divide everything by the ' +
      'determinant. Type the matrix by rows: <code>4 6; 1 2</code> (or one row per line; ' +
      'fractions such as <code>1/2</code> and decimals such as <code>0.5</code> are accepted). The applet draws ' +
      'the rule with arrows and checks that it gives the same result as the general formula ' +
      K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + '.',
      [
        {
          id: 'A', label: 'Matrix A (order 2)', type: 'textarea', rows: 3,
          value: '4 6\n1 2', ancho: '15rem'
        },
        { id: 'ver', label: 'Compare with the general formula', type: 'check', value: true, ancho: '15rem' },
        chips([
          { txt: 'det = 2 · with fractions', tip: 'the inverse contains −1/2', set: { A: '4 6\n1 2', ver: true } },
          { txt: 'det = 1 · integer inverse', tip: 'worked example: no division needed', set: { A: '3 5\n1 2', ver: true } },
          { txt: 'det = −1', tip: 'watch the signs', set: { A: '1 2\n3 5', ver: true } },
          { txt: 'With a zero', tip: 'triangular, order 2', set: { A: '3 0\n2 1', ver: true } },
          { txt: 'With negative numbers', tip: 'the sign changes are easier to see', set: { A: '-1 2\n3 -4', ver: true } },
          { txt: 'With fractions from the start', tip: '1/2 in the matrix', set: { A: '1/2 1\n3 -2', ver: true } },
          { txt: 'With decimals', tip: '0.5 is read as 1/2', set: { A: '0.5 1\n2 3', ver: true } },
          { txt: 'Singular · det = 0', tip: 'proportional rows, there is no inverse', set: { A: '3 -6\n-2 4', ver: true } },
          { txt: 'Identity', tip: 'it is its own inverse', set: { A: '1 0\n0 1', ver: true } },
          { txt: 'Order 3 (warning)', tip: 'the rule is not valid for order 3', set: { A: '1 2 3\n0 1 4\n5 6 0', ver: true } }
        ])
      ],
      safe(function (v) {
        var A0 = leeCuadrada(v.A, 'matrix A', 4);
        if (A0.f !== 2) {
          var h0 = caja('Matrix A, of order ' + A0.f, alg().matTex(A0));
          h0 += aviso('<b>This rule only works for order 2.</b> Your matrix has order ' + A0.f +
            ', and there is no shortcut there: you have to compute the ' + (A0.f * A0.f) +
            ' cofactors, transpose and divide. Use the applet <b>Inverse by determinants, step by ' +
            'step</b> for that case.');
          var rr = alg().inversaDet(A0);
          if (rr.existe) {
            h0 += caja('Its inverse using the general formula', 'A^{-1} = ' + alg().matTex(rr.inv));
          } else {
            h0 += mal('In addition, this matrix is singular: ' + S.esc(rr.motivo));
          }
          h0 += pista('Write a matrix of order 2, for example <code>4 6; 1 2</code>.');
          return h0;
        }
        var A = A0;
        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var D = alg().det(A);
        var h = caja('Matrix A, of order 2', alg().matTex(A));

        h += titulo('Step 1 · the determinant');
        h += caja('For order 2 the determinant is the difference of the two diagonal products',
          '|A| = a_{11}a_{22} - a_{12}a_{21} = ' + FT(a) + '\\cdot' + S.parNegTex(FT(d)) + ' - ' +
          FT(b) + '\\cdot' + S.parNegTex(FT(c)) + ' = ' + FT(D));
        if (cero(D)) {
          h += mal('<b>' + K('|A| = 0') + '</b>: the matrix is <b>singular</b> and has no inverse. The ' +
            'rule stops halfway, because the last step is dividing by the determinant.');
          var rel;
          if (cero(a) && cero(b)) rel = 'The first row is all zeros';
          else if (cero(c) && cero(d)) rel = 'The second row is all zeros';
          else {
            var lam = cero(a) ? d.entre(b) : c.entre(a);
            rel = 'The second row is the first one multiplied by ' +
              K(FT(lam)) + ', ' + K('F_2 = ' + FT(lam) + '\\cdot F_1');
          }
          h += parrafo('<b>How the rows are related.</b> ' + rel +
            ': the rows are not independent and ' +
            K('\\operatorname{rank}(A) = ' + alg().rango(A)) +
            '. For order 2, |A| = 0 means exactly that: one row is a multiple of the other.');
          h += figVeredicto({ regular: false, orden: 2, rango: alg().rango(A), detTxt: numTxt(D) });
          return h;
        }
        h += bien(K('|A| = ' + FT(D) + ' \\ne 0') + ': the inverse exists.');

        h += titulo('Step 2 · the visual rule');
        h += figReceta(A, D);
        h += S.tabla(['Position', 'In A', 'In the rule', 'What was done'], [
          ['row 1, column 1', K(FT(a)), K(FT(d)), K(texA(1, 1)) + ' moves here: swap on the main diagonal'],
          ['row 1, column 2', K(FT(b)), K(FT(b.opuesto())), 'sign change (secondary diagonal)'],
          ['row 2, column 1', K(FT(c)), K(FT(c.opuesto())), 'sign change (secondary diagonal)'],
          ['row 2, column 2', K(FT(d)), K(FT(a)), K(texA(0, 0)) + ' moves here: swap on the main diagonal']
        ]);
        var receta = alg().matDe([[d, b.opuesto()], [c.opuesto(), a]]);
        var inv = alg().matEscalar(receta, F1().entre(D));
        h += caja('Step 3 · divide by the determinant',
          '\\begin{aligned} A^{-1} &= \\dfrac{1}{|A|}' + alg().matTex(receta) + ' = \\dfrac{1}{' + FT(D) + '}' +
          alg().matTex(receta) + ' \\\\ &= ' + alg().matTex(inv) + ' \\end{aligned}');
        h += S.resultado(K('A^{-1} = ' + alg().matTex(inv)), 'inverse from the quick rule');

        if (v.ver) {
          h += titulo('Does it match the general formula?');
          var res = alg().inversaDet(A);
          h += caja('Cofactor matrix and its transpose',
            '\\begin{aligned} \\operatorname{Adj}(A) &= ' + alg().matTex(res.adj) + ' \\\\ ' +
            '\\operatorname{Adj}(A)^{t} &= ' + alg().matTex(res.adjT) + ' \\end{aligned}');
          h += parrafo('For order 2 the four cofactors are single numbers: ' +
            K(texAdj(0, 0) + ' = ' + FT(res.adj.a[0][0])) + ', ' +
            K(texAdj(0, 1) + ' = ' + FT(res.adj.a[0][1])) + ', ' +
            K(texAdj(1, 0) + ' = ' + FT(res.adj.a[1][0])) + ' and ' +
            K(texAdj(1, 1) + ' = ' + FT(res.adj.a[1][1])) +
            ', because the minor of each element is the only number left ' +
            'after crossing out its row and column. When you transpose, the matrix of the rule appears on its own.');
          h += caja('Using the general formula', 'A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t} = ' +
            alg().matTex(res.inv));
          if (alg().matIgual(inv, res.inv)) {
            h += bien('<b>The two matrices agree entry by entry.</b> The rule is not a different ' +
              'formula: it is the general formula written for order 2.');
          } else {
            h += mal('They do not match: check the matrix you typed.');
          }
        } else {
          h += aviso('Tick <b>Compare with the general formula</b> to see that the ' +
            'rule is exactly ' + K('\\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + ' for order 2.');
        }

        h += titulo('Check: both products');
        var P1 = alg().matProd(A, inv), P2 = alg().matProd(inv, A);
        h += caja('A times its inverse',
          '\\begin{aligned} A\\cdot A^{-1} &= ' + alg().matTex(A) + alg().matTex(inv) + ' \\\\ &= ' + alg().matTex(P1) + ' \\end{aligned}');
        h += caja('The inverse times A',
          '\\begin{aligned} A^{-1}\\cdot A &= ' + alg().matTex(inv) + alg().matTex(A) + ' \\\\ &= ' + alg().matTex(P2) + ' \\end{aligned}');
        if (alg().esIdentidad(P1) && alg().esIdentidad(P2)) {
          h += bien('Both products give the identity: the inverse is correct. ' + K('\\checkmark'));
        } else {
          h += mal('The check failed: review the matrix you typed.');
        }

        h += S.kvs([
          '|A| = <b>' + numTxt(D) + '</b>',
          'inverse (1,1) = <b>' + numTxt(inv.a[0][0]) + '</b>',
          'inverse (1,2) = <b>' + numTxt(inv.a[0][1]) + '</b>',
          'inverse (2,1) = <b>' + numTxt(inv.a[1][0]) + '</b>',
          'inverse (2,2) = <b>' + numTxt(inv.a[1][1]) + '</b>'
        ]);
        h += parrafo('<b>Warning.</b> This rule does <b>not</b> generalize: for order 3 it is not enough to ' +
          'swap and change signs. There you have to compute the nine cofactors, transpose and ' +
          'divide by the determinant.');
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
    var api = S.shell(node, 'Regular or singular? The determinant test',
      'A square matrix has an inverse <b>if and only if</b> its determinant is not zero. Type a ' +
      'square matrix by rows: <code>2 1; 1 1</code> (or one row per line; fractions such as ' +
      '<code>1/2</code> are accepted) and the applet classifies it. Below there is a <b>set</b> of matrices already ' +
      'classified and a <b>quick decision game</b>: look at the matrix, decide whether it has ' +
      'an inverse, type <code>yes</code> or <code>no</code> and press <b>Check</b> (or Enter). The score only counts ' +
      'your first answer to each matrix.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3\n0 1 4\n5 6 0', ancho: '17rem'
        },
        { id: 'semilla', label: 'Game seed', type: 'number', min: 1, max: 999, value: 7, ancho: '9rem' },
        { id: 'n', label: 'Game matrix no.', type: 'number', min: 1, max: 99, value: 1, ancho: '10rem' },
        {
          id: 'resp', label: 'Does it have an inverse? (yes/no)', type: 'text',
          value: '', ancho: '11rem', place: 'yes or no'
        },
        {
          id: 'comprueba', label: 'Check', type: 'button',
          click: function (c) { c._chk = true; }
        },
        {
          id: 'otra', label: 'Another game matrix', type: 'button',
          click: function (c) {
            c.n.value = String(Math.min(99, ent(c.n.value, 1, 99, 1) + 1));
            c.resp.value = '';
          }
        },
        {
          id: 'reinicia', label: 'Reset the score', type: 'button',
          click: function (c) { c._marcadorEI = null; c._corr = null; c.n.value = '1'; c.resp.value = ''; }
        },
        chips([
          { txt: 'Regular, order 3', tip: 'non-zero determinant', set: { A: '1 2 3\n0 1 4\n5 6 0' } },
          { txt: 'Singular · proportional row', tip: 'the second row is twice the first', set: { A: '1 2 3\n2 4 6\n1 0 1' } },
          { txt: 'Almost singular', tip: 'change the 7 into a 6: the inverse disappears', set: { A: '1 2 3\n2 4 7\n1 0 1' } },
          { txt: 'Singular · zero row', tip: 'a zero row is enough', set: { A: '1 2 3\n0 0 0\n5 6 0' } },
          { txt: 'Singular · a row is the sum of the others', tip: 'a less obvious dependence', set: { A: '1 2 3\n2 1 0\n3 3 3' } },
          { txt: 'Identity', tip: 'the most regular case of all', set: { A: '1 0 0\n0 1 0\n0 0 1' } },
          { txt: 'Triangular with zeros on the diagonal', tip: 'the determinant is the product of the diagonal', set: { A: '2 5 1\n0 0 3\n0 0 4' } },
          { txt: 'Regular, order 2', tip: 'the shortest case', set: { A: '4 6\n1 2' } },
          { txt: 'Regular, order 4', tip: 'the criterion is the same', set: { A: '1 0 2 1\n0 1 1 0\n2 1 0 1\n1 1 1 2' } },
          { txt: 'With fractions', tip: 'exact arithmetic', set: { A: '1/2 1\n3 -2' } },
          { txt: 'Non-square (warning)', tip: 'no determinant, no inverse', set: { A: '1 2 3\n4 5 6' } }
        ])
      ],
      safe(function (v, ctl) {
        var h = '';
        var A = leeM(v.A, 'matrix A', 4, 4);
        h += caja('Matrix A, of size ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== A.c) {
          h += mal('<b>It is not square</b>, so it does not even have a determinant: the question ' +
            '“regular or singular” is only asked about square matrices, and a ' +
            'non-square matrix never has an inverse.');
          h += pista('Write as many rows as columns, for example <code>2 1; 1 1</code>.');
          return h;
        }
        var n = A.f, D = alg().det(A), rg = alg().rango(A), regular = !cero(D);

        h += titulo('The verdict');
        h += caja('Determinant, step by step', alg().detPasos(A).tex);
        if (regular) {
          h += bien('<b>REGULAR matrix</b> (also called <b>invertible</b> or <b>non-' +
            'singular</b>): ' + K('|A| = ' + FT(D) + ' \\ne 0') + ', so that ' + K('A^{-1}') +
            ' exists and is unique.');
        } else {
          h += mal('<b>SINGULAR matrix</b>: ' + K('|A| = 0') + ', so it has <b>no</b> inverse.');
        }
        h += figVeredicto({ regular: regular, orden: n, rango: rg, detTxt: numTxt(D) });

        h += titulo('Four ways to say the same thing');
        h += S.tabla(['How you say it…', 'Regular matrix', 'Singular matrix'], [
          ['with the determinant', K('|A| \\ne 0'), K('|A| = 0')],
          ['with the rank', K('\\operatorname{rank}(A) = n') + ' (maximum rank)', K('\\operatorname{rank}(A) < n')],
          ['with the rows', 'the ' + K('n') + ' rows are <b>linearly independent</b>',
            'some row is a linear combination of the others'],
          ['with the inverse', K('A^{-1}') + ' exists and is unique', 'there is no inverse']
        ]);
        h += parrafo('The four rows of the table are the <b>same</b> property seen from four ' +
          'angles. If one row depends on the others, when you make zeros by Gaussian elimination a zero row appears, ' +
          'the determinant is ' + K('0') + ' and the rank drops: it all fits together. In your matrix, ' +
          K('\\operatorname{rank}(A) = ' + rg) + ' and the order is ' + K(String(n)) + ', ' +
          (regular ? 'which match: maximum rank.' : 'that do not match: the rank falls short.'));
        if (regular) {
          h += parrafo('Before computing it we already know its determinant: ' +
            K('|A^{-1}| = \\dfrac{1}{|A|} = ' + FT(F1().entre(D))) + ', because ' + K('A\\cdot A^{-1} = I') +
            ' forces ' + K('|A|\\cdot|A^{-1}| = 1') + '.');
          var res = alg().inversaDet(A);
          h += caja('And here is your inverse', 'A^{-1} = ' + alg().matTex(res.inv));
        } else {
          h += parrafo('Since it is singular there is nothing to compute: there is no matrix ' + K('B') +
            ' with ' + K('A\\cdot B = I') + '. If there were one, taking determinants would give ' +
            K('|A|\\cdot|B| = |I| = 1') + ', which is impossible with ' + K('|A| = 0') + '.');
        }

        h += titulo('A set of matrices to classify');
        h += parrafo('Five matrices to train your eye: for most of them it is enough to <b>look</b> before calculating ' +
          '(zeros or proportional rows give singular matrices away); sometimes nothing stands out and you have to calculate.');
        var bat = [
          { t: '2 1; 4 2', p: 'the second row is twice the first' },
          { t: '3 0 0; 0 2 0; 0 0 5', p: 'diagonal with non-zero entries only' },
          { t: '1 2 3; 4 5 6; 7 8 9', p: 'the third row is twice the second minus the first' },
          { t: '1 1 0; 0 1 1; 1 0 1', p: 'no row gives it away: you have to calculate' },
          { t: '5 7 2; 0 0 0; 1 2 3', p: 'a row of zeros' }
        ];
        var filasBat = bat.map(function (b) {
          var M = alg().parseMat(b.t);
          var d = alg().det(M);
          return [
            K(alg().matTex(M)),
            K('|A| = ' + FT(d)),
            cero(d) ? '<b class="ap-ko">singular</b>' : '<b class="ap-ok">regular</b>',
            cero(d) ? 'has no inverse' : 'has an inverse',
            b.p
          ];
        });
        h += S.tabla(['Matrix', 'Determinant', 'Type', 'Inverse?', 'How you can tell'], filasBat);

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
        h += parrafo('Matrix no. <b>' + idx + '</b> of the series with seed <b>' + semilla +
          '</b>. Decide <b>in your head</b> whether it has an inverse, type <code>yes</code> or <code>no</code> ' +
          'in the box and press <b>Check</b>.');
        h += caja('Game matrix', alg().matTex(M));

        var marc = ctl && ctl._marcadorEI;
        if (!marc) { marc = { hechas: {}, aciertos: 0, fallos: 0, racha: 0 }; if (ctl) ctl._marcadorEI = marc; }

        var resp = String(v.resp === undefined || v.resp === null ? '' : v.resp).trim().toLowerCase()
          .replace(/\u00ED/g, 'i').replace(/[.,;!?]/g, '');
        var dijoSi = (resp === 'si' || resp === 's' || resp === 'sí' || resp === 'yes' || resp === 'y' || resp === 'regular');
        var dijoNo = (resp === 'no' || resp === 'n' || resp === 'singular');

        var firma = 'm' + semilla + '-' + idx + '|' + resp;
        if (ctl._chk) { ctl._chk = false; ctl._corr = firma; }
        if (resp === '') {
          h += aviso('Type <code>yes</code> or <code>no</code> in the box ' +
            '<b>Does it have an inverse?</b> and press <b>Check</b>.');
        } else if (ctl._corr !== firma) {
          h += aviso('Press <b>Check</b> (or Enter) to see whether you are right.');
        } else if (!dijoSi && !dijoNo) {
          h += aviso('I do not understand the answer “' + S.esc(resp) + '”. Write exactly ' +
            '<code>yes</code> or <code>no</code>.');
        } else {
          var acierta = (dijoSi === esRegular);
          var clave = 'm' + semilla + '-' + idx;
          if (marc.hechas[clave] === undefined) {
            marc.hechas[clave] = acierta;
            if (acierta) { marc.aciertos++; marc.racha++; } else { marc.fallos++; marc.racha = 0; }
          }
          if (acierta) {
            h += bien('<b>Correct.</b> ' + K('|A| = ' + FT(dM)) + ', so the matrix is ' +
              (esRegular ? '<b>regular</b>, so it does have an inverse.' : '<b>singular</b> and has no inverse.'));
          } else {
            h += mal('<b>No.</b> ' + K('|A| = ' + FT(dM)) + ', so the matrix is ' +
              (esRegular ? '<b>regular</b>: it has an inverse.' : '<b>singular</b>: it has no inverse.'));
            h += parrafo('<b>Why:</b> ' + (esRegular
              ? 'its ' + orden + ' rows are linearly independent, the rank is ' + orden +
                ' (the maximum) and the determinant is not zero.'
              : 'one row is a multiple of another, so the rank is less than ' + orden +
                ' and the determinant is zero. Always look for proportional rows before calculating.'));
          }
          h += caja('The determinant, so you can see it', '|A| = ' + alg().detTex(M) + ' = ' + FT(dM));
        }
        h += figMarcador(marc.aciertos, marc.fallos, marc.racha, 'Quick decision game score');
        h += S.kvs([
          '|A| = <b>' + numTxt(D) + '</b>',
          'rank(A) = <b>' + rg + '</b>',
          'type = <b>' + (regular ? 'regular' : 'singular') + '</b>',
          'correct in the game = <b>' + marc.aciertos + '</b>',
          'streak = <b>' + marc.racha + '</b>'
        ]);
        h += parrafo('<b>Exam tip.</b> Before you rush to calculate the determinant, check whether ' +
          'there is a row (or column) of zeros, two equal lines or two proportional ones: in those ' +
          'three cases the determinant is ' + K('0') + ' with no calculation at all, and the matrix is ' +
          'singular.');
        return h;
      }, EJEMPLO));
    ['resp'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.ctl._chk = true; api.run(); }
      });
    });
    return api;
  };

  /* ==================================================================
     7 · Tema 2.15 · inversa de una matriz con parámetro
     ================================================================== */
  R.inversaParam = function (node) {
    return S.shell(node, 'Inverse of a matrix with a parameter',
      'Type the matrix, putting the parameter letter where needed: ' +
      '<code>1 1 1; 1 k 1; 1 1 k</code> (one row per line or separated by “;”). The entries can ' +
      'be numbers (<code>3</code>, <code>-2</code>, <code>1/2</code>) or expressions in that letter: ' +
      '<code>k</code>, <code>k-1</code>, <code>2k+3</code>, <code>k^2</code>. The applet computes ' +
      K('|A|') + ' as a <b>polynomial</b> in the parameter, solves ' + K('|A| = 0') + ', says ' +
      'for which values the inverse does <b>not</b> exist and for which it does, marks them on a number line ' +
      'and, if you like, computes the inverse for a particular value.',
      [
        {
          id: 'A', label: 'Matrix with parameter (one row per line)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Parameter letter', type: 'text', value: 'k', ancho: '7rem' },
        { id: 'k0', label: 'Evaluate the inverse at', type: 'text', value: '2', ancho: '11rem' },
        { id: 'evalua', label: 'Calculate the inverse at that value', type: 'check', value: true, ancho: '15rem' },
        chips([
          {
            txt: 'Two excluded values', tip: 'worked example: m = 1 and m = 3',
            set: { A: '1 0 -1\n0 m 3\n4 1 -m', letra: 'm', k0: '2', evalua: true }
          },
          {
            txt: 'A single excluded value', tip: 'double root',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '2', evalua: true }
          },
          {
            txt: 'Simple order 2', tip: 'first-degree determinant',
            set: { A: 'k 2\n1 3', letra: 'k', k0: '1', evalua: true }
          },
          {
            txt: 'Order 2 example', tip: 'from this section: k = 2 and k = −3',
            set: { A: 'k 2\n3 k+1', letra: 'k', k0: '1', evalua: true }
          },
          {
            txt: 'Always invertible', tip: 'the determinant never vanishes',
            set: { A: 'k 1\n-1 k', letra: 'k', k0: '0', evalua: true }
          },
          {
            txt: 'Never invertible', tip: 'the determinant is identically zero',
            set: { A: '1 k\n2 2k', letra: 'k', k0: '5', evalua: true }
          },
          {
            txt: 'With k−1 and 2k', tip: 'longer expressions',
            set: { A: 'k-1 2\n3 2k', letra: 'k', k0: '2', evalua: true }
          },
          {
            txt: 'Another letter: m', tip: 'the parameter does not have to be called k',
            set: { A: 'm 1 0\n0 m 1\n1 0 m', letra: 'm', k0: '2', evalua: true }
          },
          {
            txt: 'With k squared', tip: 'k^2 in one entry',
            set: { A: 'k^2 1\n1 1', letra: 'k', k0: '3', evalua: true }
          },
          {
            txt: 'Study only', tip: 'not evaluated at any value',
            set: { A: '1 1 1\n1 k 1\n1 1 k', letra: 'k', k0: '2', evalua: false }
          },
          {
            txt: 'Excluded value (warning)', tip: 'evaluating where there is no inverse',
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
          throw Error('Only SQUARE matrices have a determinant and an inverse, and this one is ' +
            Q.f + '\u00D7' + Q.c + '. Type as many rows as columns, for example 1 1 1; 1 ' +
            letra + ' 1; 1 1 ' + letra + '.');
        }
        if (Q.f < 2 || Q.f > 4) {
          throw Error('This applet works with orders 2, 3 and 4, and you have typed order ' + Q.f +
            '. Type for example 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra + '.');
        }
        var n = Q.f;
        var est = alg().detParam(Q, letra);
        var h = caja('Matrix with parameter ' + letra, est.matTex);

        h += titulo('Step 1 · the determinant, which is now a polynomial in ' + letra);
        h += caja('Determinant', est.tex);
        h += S.resultado(K('|A| = ' + est.polTex), 'the determinant depends on ' + letra);

        h += titulo('Step 2 · solve |A| = 0');
        var raices = est.raices || [];
        if (est.siempreNulo) {
          h += mal('The determinant is ' + K('0') + ' <b>for any value</b> of ' + K(letra) +
            ': this matrix is always singular and <b>never</b> has an inverse.');
          h += parrafo('Look at the rows: one of them is a linear combination of the others whatever ' +
            'the value of the parameter, so the rank never reaches ' + K(String(n)) + '.');
          h += S.kvs([
            'order = <b>' + n + '</b>',
            'parameter = <b>' + letra + '</b>',
            'determinant = <b>always 0</b>',
            'values with an inverse = <b>none</b>',
            'values without an inverse = <b>all</b>'
          ]);
          return h;
        }
        if (est.factorTex) {
          h += caja('Factorized', '|A| = ' + est.factorTex);
        }
        if (raices.length === 0) {
          h += bien('The equation ' + K('|A| = 0') + ' <b>has no real solutions</b>: the ' +
            'determinant is never zero, so the matrix is regular and has an inverse ' +
            '<b>for every value</b> of ' + K(letra) + '.');
        } else {
          h += caja('Equation to solve', est.polTex + ' = 0');
          var filasR = raices.map(function (r) {
            return [
              K(r.tex),
              K('|A| = 0'),
              'rank(A) = ' + r.rango + ' < ' + n,
              '<b class="ap-ko">has no inverse</b>'
            ];
          });
          h += S.tabla(['Value of ' + letra, 'Determinant', 'Rank', 'Inverse?'], filasR);
        }

        h += titulo('Step 3 · for which values there is an inverse');
        var excl = raices.map(function (r) { return numTxt(r.valor); });
        if (raices.length === 0) {
          h += parrafo('<b>There is an inverse for every ' + letra + '.</b> There is no excluded ' +
            'value: whatever ' + K(letra) + ', the determinant is not zero.');
        } else {
          h += parrafo('<b>There is no inverse</b> exactly when ' + K(letra) + ' takes ' +
            (raices.length === 1 ? 'the value ' : 'one of the values ') +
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
          label: 'Number line with the excluded values',
          cap: 'The green band shows the values with an inverse; the red <b>hollow</b> circles ' +
            'mark the <b>excluded</b> values, where ' + K('|A| = 0') + ' and the matrix is singular.'
        });

        /* casos, tal como los da el motor */
        if (est.tabla && est.tabla.length) {
          h += titulo('Summary case by case');
          h += S.tabla(['Case', 'Determinant', 'Rank', 'Inverse?', 'Explanation'],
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
            throw Error('I do not understand the value “' + String(v.k0) + '” for ' + letra +
              '. Type an integer (3), a decimal (0.5) or a fraction (3/4).');
          }
          var Ak = alg().evalMatParam(Q, k0);
          h += caja('Matrix for ' + letra + ' = ' + k0.txt(),
            'A(' + FT(k0) + ') = ' + alg().matTex(Ak));
          var dk = alg().det(Ak);
          h += caja('Its determinant', '|A(' + FT(k0) + ')| = ' + FT(dk));
          if (cero(dk)) {
            h += mal('For ' + K(letra + ' = ' + FT(k0)) + ' the determinant is zero: that value is ' +
              'precisely one of the <b>excluded</b> ones and the matrix <b>has no inverse</b>. ' +
              'Try another value.');
            h += parrafo('You can also see it on the number line: ' + K(letra + ' = ' + FT(k0)) +
              ' it is one of the hollow circles.');
          } else {
            var resK = alg().inversaDet(Ak);
            h += bien('For ' + K(letra + ' = ' + FT(k0)) + ' we get ' + K('|A| = ' + FT(dk) + ' \\ne 0') +
              ': the matrix is regular and does have an inverse.');
            h += caja('Cofactor matrix and its transpose',
              '\\begin{aligned} \\operatorname{Adj}(A) &= ' + alg().matTex(resK.adj) + ' \\\\ ' +
              '\\operatorname{Adj}(A)^{t} &= ' + alg().matTex(resK.adjT) + ' \\end{aligned}');
            h += caja('Inverse', '\\begin{aligned} A^{-1} &= \\dfrac{1}{' + FT(dk) + '}' + alg().matTex(resK.adjT) +
              ' \\\\ &= ' + alg().matTex(resK.inv) + ' \\end{aligned}');
            h += caja('Check',
              'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(Ak, resK.inv)) + ' = I \\quad \\checkmark');
          }
        } else {
          h += aviso('Tick <b>Calculate the inverse at that value</b> to see the particular inverse ' +
            'you get when you substitute ' + K(letra) + ' with a number.');
        }

        h += S.kvs([
          'order = <b>' + n + '</b>',
          'parameter = <b>' + letra + '</b>',
          'degree of |A| = <b>' + Math.max(0, est.pol.length - 1) + '</b>',
          'values without an inverse = <b>' + (excl.length ? excl.join(', ') : 'none') + '</b>',
          'number of excluded values = <b>' + excl.length + '</b>'
        ]);
        h += parrafo('<b>How to write it in the exam.</b> First ' + K('|A|') +
          ' as a function of ' + K(letra) + ', then “we solve ' + K('|A| = 0') +
          '” and the conclusion: <i>' + (raices.length
            ? 'if ' + K(letra) + ' is none of the values found, the matrix is regular and ' +
              K('A^{-1}') + ' exists; if it is one of them, the matrix is singular and has no inverse'
            : 'the equation has no real solution, so the matrix is regular and ' +
              K('A^{-1}') + ' exists for every value of ' + K(letra)) +
          '</i>. Never leave your answer as just the polynomial.');
        return h;
      }, EJEMPLO_K + ' ' + EJEMPLO));
  };

  /* ==================================================================
     8 · Entrenador de ejercicios de todo el tema
     ==================================================================
     generaEjercicio(tipo, dif, semilla, n) devuelve SIEMPRE el mismo
     ejercicio para los mismos datos. Cada ejercicio lleva un objeto
     “chk” con lo necesario para que cualquiera (incluidos los tests)
     recalcule la respuesta con el motor y compruebe que la solución
     declarada es la correcta.
     ================================================================== */
  var TIPOS = [
    { id: 'det2', txt: 'Determinant of order 2', ap: '2.2' },
    { id: 'det3', txt: 'Determinant of order 3 with Sarrus', ap: '2.2' },
    { id: 'det4', txt: 'Determinant of order 4 by making zeros', ap: '2.9' },
    { id: 'rango', txt: 'Rank of a matrix', ap: '2.12' },
    { id: 'adjunto', txt: 'Cofactor of an element', ap: '2.6' },
    { id: 'inversa', txt: 'Inverse by determinants', ap: '2.15' }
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
      e.pide = 'a number';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'det3') {
      A = matNums(rnd, 3, 3, lim[0], lim[1]);
      e.A = A;
      e.enunciado = 'Calculate the determinant of this matrix of order 3 (you can use Sarrus’ rule).';
      e.tex = alg().detTex(A);
      e.pide = 'a number';
      e.sol = alg().det(A);
      e.chk = { clase: 'det', A: A };
    } else if (tipo === 'det4') {
      A = matNums(rnd, 4, 4, dif === 'dificil' ? -4 : -3, dif === 'dificil' ? 4 : 3);
      /* un par de ceros para que el método de hacer ceros luzca */
      A.a[0][dado(rnd, 0, 3)] = F0();
      A.a[dado(rnd, 1, 3)][0] = F0();
      A.a[0][0] = new Frac(dadoNoCero(rnd, 1, 3));
      e.A = A;
      e.enunciado = 'Calculate this determinant of order 4. The easiest way is to <b>make zeros</b> ' +
        'in a line and expand along it.';
      e.tex = alg().detTex(A);
      e.pide = 'a number';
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
      e.enunciado = 'Calculate the rank of this ' + f + '\u00D7' + c + ' matrix.';
      e.tex = alg().matTex(A);
      e.pide = 'a whole number';
      e.sol = new Frac(alg().rango(A));
      e.chk = { clase: 'rango', A: A };
    } else if (tipo === 'adjunto') {
      var orden = dif === 'facil' ? 2 : (dif === 'media' ? 3 : (rnd() < 0.5 ? 3 : 4));
      A = matNums(rnd, orden, orden, lim[0], lim[1]);
      i = dado(rnd, 0, orden - 1); j = dado(rnd, 0, orden - 1);
      e.A = A; e.i = i; e.j = j;
      e.enunciado = 'Calculate the cofactor ' + K(texAdj(i, j)) + ', i.e. the cofactor of the element ' +
        'in <b>row ' + (i + 1) + '</b> and <b>column ' + (j + 1) + '</b>. ' +
        'Do not forget the sign.';
      e.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      e.pide = 'a number';
      e.sol = alg().adjunto(A, i, j);
      e.chk = { clase: 'adjunto', A: A, i: i, j: j };
    } else {                                     /* inversa */
      var o2 = dif === 'facil' ? 2 : 3;
      A = matRegular(rnd, o2, dif === 'facil' ? -3 : lim[0], dif === 'facil' ? 3 : lim[1]);
      i = dado(rnd, 0, o2 - 1); j = dado(rnd, 0, o2 - 1);
      e.A = A; e.i = i; e.j = j;
      e.enunciado = 'Calculate the inverse by determinants and write the entry in ' +
        '<b>row ' + (i + 1) + '</b> and <b>column ' + (j + 1) + '</b> of ' + K('A^{-1}') + '. ' +
        'Give the answer as an <b>exact fraction</b> (e.g. <code>-1/3</code>), never ' +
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
    if (chk.clase === 'kA') return new Frac(chk.k * chk.k * chk.k * chk.d);
    throw Error('I cannot check an answer of type “' + chk.clase + '”.');
  }

  /* Resolución completa, paso a paso, de un ejercicio del entrenador. */
  function solucionEjercicio(e) {
    var h = '', A = e.A;
    if (e.tipo === 'det2') {
      /* nada que preparar */
      h += S.paso(1, 'For order 2 the determinant is the product of the main diagonal minus ' +
        'the product of the other diagonal.' + KD('|A| = a_{11}a_{22} - a_{12}a_{21}'));
      h += S.paso(2, 'We substitute:' + KD('|A| = ' + FT(A.a[0][0]) + '\\cdot' + S.parNegTex(FT(A.a[1][1])) +
        ' - ' + FT(A.a[0][1]) + '\\cdot' + S.parNegTex(FT(A.a[1][0])) + ' = ' + FT(e.sol)), 'ap-paso-clave');
    } else if (e.tipo === 'det3') {
      var sr = alg().sarrus(A);
      h += S.paso(1, 'Sarrus’ rule: three products with a plus sign (the main diagonal and its ' +
        'parallels) and three with a minus sign (the other diagonal and its parallels).' + KD(sarrusTex(sr)));
      h += S.paso(2, S.esc(sr.descripcion), 'ap-paso-clave');
      var dv = alg().desarrollo(A, 'fila', alg().mejorLinea(A).indice);
      h += S.paso(3, 'Check by expanding along a line:' + KD(dv.tex));
    } else if (e.tipo === 'det4') {
      var hc = alg().hacerCeros(A, {});
      hc.pasos.forEach(function (p, idx) {
        h += S.paso(idx + 1, S.esc(p.descripcion) + (p.tex ? KD(p.tex) : ''),
          p.tipo === 'final' ? 'ap-paso-clave' : '');
      });
      if (hc.nulo) {
        h += parrafo('A line of zeros has appeared, so the determinant is ' + K('0') + '.');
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
      h += S.paso(1, 'We cross out row ' + (e.i + 1) + ' and column ' + (e.j + 1) + ' and are left with ' +
        'the <b>minor</b>:' +
        KD(texMen(e.i, e.j) + ' = ' + (A.f > 2 ? alg().detTex(alg().subMat(A, e.i, e.j)) + ' = ' : '') + FT(men)));
      h += S.paso(2, 'The sign in the sign chart is ' +
        K('(-1)^{' + (e.i + 1) + '+' + (e.j + 1) + '} = ' + (sg > 0 ? '+1' : '-1')) + '.');
      h += S.paso(3, 'Therefore:' + KD(texAdj(e.i, e.j) + ' = ' + (sg > 0 ? '' : '-') +
        '\\left(' + FT(men) + '\\right) = ' + FT(e.sol)), 'ap-paso-clave');
      h += figMenor(A, e.i, e.j);
    } else {
      var res = alg().inversaDet(A);
      h += S.paso(1, 'Calculate the determinant:' + KD('|A| = ' + FT(res.det) + ' \\ne 0') +
        ' So the inverse exists.');
      h += S.paso(2, 'Cofactor matrix:' + KD('\\operatorname{Adj}(A) = ' + alg().matTex(res.adj)));
      h += S.paso(3, 'We transpose it:' + KD('\\operatorname{Adj}(A)^{t} = ' + alg().matTex(res.adjT)));
      h += S.paso(4, 'And we divide by the determinant:' +
        KD('A^{-1} = \\dfrac{1}{' + FT(res.det) + '}' + alg().matTex(res.adjT) + ' = ' + alg().matTex(res.inv)));
      h += S.paso(5, 'The requested entry, the one in row ' + (e.i + 1) + ' and column ' + (e.j + 1) +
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
    var api = S.shell(node, 'Topic exercise trainer',
      'Randomly generated exercises from the whole topic. Choose the <b>type</b> and the <b>difficulty</b>, ' +
      'type the answer in the box and press <b>Check</b> (or Enter). Numbers are written as ' +
      '<code>-3</code>, <code>0.5</code> or <code>-1/3</code>: give fractions <b>exactly</b>, ' +
      'never as <code>0.3333</code>. <b>Another exercise</b> takes you to the next one; with <b>Show the ' +
      'solution</b> the complete worked solution appears step by step. The <b>seed</b> fixes the ' +
      'series: the same seed always gives the same exercises. The score counts the first answer you check for each exercise.',
      [
        {
          id: 'tipo', label: 'Type of exercise', type: 'select', value: 'mezcla', ancho: '17rem',
          options: [{ value: 'mezcla', label: 'A bit of everything' }].concat(TIPOS.map(function (t) {
            return { value: t.id, label: t.txt };
          }))
        },
        {
          id: 'dif', label: 'Difficulty', type: 'select', value: 'media', ancho: '11rem',
          options: [
            { value: 'facil', label: 'Easy' },
            { value: 'media', label: 'Medium' },
            { value: 'dificil', label: 'Hard' }
          ]
        },
        { id: 'semilla', label: 'Seed', type: 'number', min: 1, max: 999, value: 5, ancho: '8rem' },
        { id: 'n', label: 'Exercise no.', type: 'number', min: 1, max: 199, value: 1, ancho: '9rem' },
        { id: 'resp', label: 'Your answer', type: 'text', value: '', ancho: '11rem', place: '-3   0.5   -1/3' },
        {
          id: 'comprueba', label: 'Check', type: 'button',
          click: function (c) { c._chk = true; }
        },
        {
          id: 'nuevo', label: 'Another exercise', type: 'button',
          click: function (c) {
            c.n.value = String(Math.min(199, ent(c.n.value, 1, 199, 1) + 1));
            c.resp.value = '';
          }
        },
        {
          id: 'anterior', label: 'Previous exercise', type: 'button',
          click: function (c) {
            c.n.value = String(Math.max(1, ent(c.n.value, 1, 199, 1) - 1));
            c.resp.value = '';
          }
        },
        { id: 'ver', label: 'Show the solution', type: 'button', click: function (c) { c._pideSol = true; } },
        {
          id: 'reinicia', label: 'Reset the score', type: 'button',
          click: function (c) { c._marcadorEN = null; c._corr = null; c._solDe = null; c.n.value = '1'; c.resp.value = ''; }
        },
        chips([
          { txt: 'Easy order 2', tip: 'to warm up', set: { tipo: 'det2', dif: 'facil', semilla: 5, n: 1, resp: '' } },
          { txt: 'Sarrus', tip: 'determinants of order 3', set: { tipo: 'det3', dif: 'media', semilla: 11, n: 1, resp: '' } },
          { txt: 'Order 4 by making zeros', tip: 'the longest in the topic', set: { tipo: 'det4', dif: 'media', semilla: 21, n: 1, resp: '' } },
          { txt: 'Rank', tip: 'rank by minors', set: { tipo: 'rango', dif: 'media', semilla: 31, n: 1, resp: '' } },
          { txt: 'Cofactors', tip: 'a cofactor with its sign', set: { tipo: 'adjunto', dif: 'media', semilla: 41, n: 1, resp: '' } },
          { txt: 'Inverse by determinants', tip: 'an entry of the inverse', set: { tipo: 'inversa', dif: 'media', semilla: 51, n: 1, resp: '' } },
          { txt: 'Hard mix', tip: 'everything, with larger numbers', set: { tipo: 'mezcla', dif: 'dificil', semilla: 61, n: 1, resp: '' } },
          { txt: 'With the solution shown', tip: 'to study the method', set: { tipo: 'det3', dif: 'media', semilla: 7, n: 3, resp: '' }, extra: function (c) { c._pideSol = true; } }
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
        h += titulo('Exercise no. ' + idx + ' \u00B7 ' + e.tipoTxt);
        h += parrafo('<b>Section ' + e.apartado + '</b> \u00B7 difficulty <b>' +
          (dif === 'facil' ? 'easy' : (dif === 'dificil' ? 'difficult' : 'medium')) +
          '</b> · series with seed <b>' + semilla + '</b>.');
        h += parrafo(e.enunciado);
        h += caja('Exercise data', e.tex);
        h += aviso('The answer is <b>' + e.pide + '</b>. Type it in the ' +
          '<b>Your answer</b> box and press <b>Check</b>.');

        var clave = tipo + '-' + dif + '-' + semilla + '-' + idx;
        if (ctl._pideSol) { ctl._pideSol = false; ctl._solDe = clave; }
        var verSol = ctl._solDe === clave;
        if (verSol) (marc.vistas || (marc.vistas = {}))[clave] = true;
        /* solo se corrige con «Comprobar» o Intro; cuenta la primera */
        var texto = String(v.resp || '').trim();
        if (ctl._chk) { ctl._chk = false; ctl._corr = clave + '|' + texto; }
        var r = leeNumero(v.resp);
        if (texto === '') {
          h += pista('If you get stuck, press <b>Show the solution</b>: the full worked solution appears step by step, and that exercise no longer counts in the score.');
        } else if (ctl._corr !== clave + '|' + texto) {
          h += pista('Press <b>Check</b> (or Enter) to mark your answer.');
        } else if (r === null) {
          h += mal('I do not understand the answer “' + S.esc(texto) + '”. Type a whole number (<code>-3</code>), a decimal (<code>0.5</code>) or a fraction (<code>-1/3</code>).');
        } else {
          var acierta = igF(r, e.sol);
          if (marc.hechas[clave] === undefined && !(marc.vistas && marc.vistas[clave])) {
            marc.hechas[clave] = acierta;
            if (acierta) { marc.aciertos++; marc.racha++; } else { marc.fallos++; marc.racha = 0; }
          }
          if (acierta) {
            h += bien('<b>Correct.</b> The answer is ' + K(e.solTex) + '. Current streak: <b>' + marc.racha + '</b>.');
          } else {
            h += mal('<b>That is not right.</b> You wrote ' + K(FT(r)) + '. Check your working and try again, or press <b>Show the solution</b>.');
            h += ref('Review <b>section ' + e.apartado + '</b> of the topic: ' + e.tipoTxt + '.');
          }
        }

        if (verSol) {
          h += titulo('Step-by-step solution');
          h += solucionEjercicio(e);
          h += S.resultado(K(e.solTex), 'solution of the exercise');
        }

        h += figMarcador(marc.aciertos, marc.fallos, marc.racha, 'Trainer score');
        h += S.kvs([
          'type = <b>' + e.tipoTxt + '</b>',
          'section = <b>' + e.apartado + '</b>',
          'correct = <b>' + marc.aciertos + '</b>',
          'wrong = <b>' + marc.fallos + '</b>',
          'streak = <b>' + marc.racha + '</b>'
        ]);
        return h;
      }, EJEMPLO));
    ['resp'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.ctl._chk = true; api.run(); }
      });
    });
    return api;
  };

  /* ==================================================================
     9 · Autoevaluación del tema (15 cuestiones, una por apartado)
     ================================================================== */
  var APS = [
    { ap: '2.1', t: 'What is a determinant' },
    { ap: '2.2', t: 'Determinants of order 2 and 3' },
    { ap: '2.3', t: 'Properties of determinants' },
    { ap: '2.4', t: 'Calculating with the properties' },
    { ap: '2.5', t: 'Minor' },
    { ap: '2.6', t: 'Cofactor of an element' },
    { ap: '2.7', t: 'Cofactor expansion along a line' },
    { ap: '2.8', t: 'Higher-order determinants' },
    { ap: '2.9', t: 'The method of making zeros' },
    { ap: '2.10', t: 'Minors of a matrix' },
    { ap: '2.11', t: 'Rank of a matrix' },
    { ap: '2.12', t: 'Rank by bordered minors' },
    { ap: '2.13', t: 'Determinants with a parameter' },
    { ap: '2.14', t: 'Cofactor matrix' },
    { ap: '2.15', t: 'Inverse by determinants' }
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
      c.enunciado = 'Which matrices have a determinant?';
      b = baraja(rnd, [
        'Only <b>square</b> matrices.',
        'Any matrix, whatever its size.',
        'Only matrices of order 2 and 3.',
        'Only matrices that have an inverse.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'The determinant is a number attached to a <b>square</b> matrix: you ' +
        'need as many rows as columns. A 2×3 matrix has no determinant (although it does ' +
        'have minors and a rank). And singular matrices do have a determinant: it is 0.';
      c.chk = { clase: 'opcion' };
    } else if (q === 2) {
      /* orden 2 u orden 3 (Sarrus), según la semilla */
      if (rnd() < 0.5) {
        c.tipo = 'num';
        A = matNums(rnd, 2, 2, -5, 5);
        c.A = A;
        c.enunciado = 'Calculate this determinant of order 2.';
        c.tex = alg().detTex(A);
        c.sol = alg().det(A);
        c.chk = { clase: 'det', A: A };
        c.explicacion = 'For order 2, ' + K('|A| = a_{11}a_{22} - a_{12}a_{21}') + ': product of the ' +
          'main diagonal minus the product of the other one. Here we get ' + FT(alg().det(A)) + '.';
      } else {
        c.tipo = 'num';
        A = matNums(rnd, 3, 3, -4, 4);
        c.A = A;
        c.enunciado = 'Calculate this determinant of order 3 with Sarrus’ rule.';
        c.tex = alg().detTex(A);
        c.sol = alg().det(A);
        c.chk = { clase: 'det', A: A };
        c.explicacion = 'Sarrus: the three products along the main diagonal and its parallels are added with ' +
          '<b>+</b>, and the three of the other diagonal with <b>−</b>. Note: Sarrus works <b>only</b> for ' +
          'order 3.';
      }
    } else if (q === 3) {
      c.tipo = 'num';
      var d3 = dadoNoCero(rnd, -5, 5), k3 = [2, -1, 3][dado(rnd, 0, 2)];
      var kA = (k3 === -1 ? '-' : String(k3)) + 'A';
      var par = function (x) { return x < 0 ? '(' + x + ')' : String(x); };
      c.enunciado = 'A matrix ' + K('A') + ' of order 3 has ' + K('|A| = ' + d3) +
        '. What is ' + K('|' + kA + '|') + '?';
      c.sol = new Frac(k3 * k3 * k3 * d3);
      c.chk = { clase: 'kA', d: d3, k: k3 };
      c.explicacion = 'Multiplying the whole matrix by ' + K(String(k3)) +
        ' multiplies <b>each</b> of its 3 rows, and one factor comes out of each row (property 5): ' +
        K('|kA| = k^{3}\\,|A|') + '. Here, ' + K(par(k3) + '^{3}\\cdot ' + par(d3) + ' = ' + (k3 * k3 * k3 * d3)) +
        '. The typical mistake is to answer ' + K('k\\,|A|') + '.';
    } else if (q === 4) {
      c.tipo = 'opcion';
      c.enunciado = 'A square matrix has two <b>proportional</b> rows. What is the value of ' +
        'its determinant?';
      b = baraja(rnd, [
        'It is ' + K('0') + ', with no need to calculate anything.',
        'It equals the product of the two rows.',
        'It depends on the order of the matrix.',
        'It cannot be known without expanding it.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'If one line is a multiple of another, the factor can be taken out, leaving ' +
        'two <b>equal</b> lines: the determinant is ' + K('0') + '. One of the ' +
        'properties that save the most time in an exam.';
      c.chk = { clase: 'opcion' };
    } else if (q === 5) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -4, 4);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Calculate the <b>minor</b> ' + K(texMen(i, j)) + ', obtained by ' +
        'crossing out row ' + (i + 1) + ' and column ' + (j + 1) + '. (No sign: the minor, not the ' +
        'cofactor.)';
      c.tex = 'A = ' + alg().matTex(A, { marca: [[i, j]] });
      c.sol = alg().menorComp(A, i, j);
      c.chk = { clase: 'menor', A: A, i: i, j: j };
      c.explicacion = 'The minor is the determinant of what <b>is left</b> after crossing out the ' +
        'row and the column of the element; the sign from the sign chart is added afterwards, and that gives ' +
        'the <b>cofactor</b>.';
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
        ', so the cofactor is ' + FT(alg().adjunto(A, i, j)) + '.';
    } else if (q === 7) {
      c.tipo = 'opcion';
      c.enunciado = 'What is the sum of the entries of the <b>first row</b> ' +
        'multiplied by the cofactors of the <b>second row</b>?';
      b = baraja(rnd, [
        'It is ' + K('0') + ' always.',
        'It is ' + K('|A|') + ' always.',
        'It is ' + K('|A|') + ' if the matrix is regular.',
        'It equals the sum of the cofactors of the second row.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Multiplying a line by the cofactors of <b>another</b> line gives ' +
        'always ' + K('0') + ': it is the same as expanding the determinant of a matrix with two ' +
        'equal rows. Only with the cofactors of the row <b>itself</b> do you get ' + K('|A|') + '. ' +
        'That is exactly what makes ' + K('A\\cdot\\operatorname{Adj}(A)^{t}') + ' a scalar matrix.';
      c.chk = { clase: 'opcion' };
    } else if (q === 8) {
      c.tipo = 'num';
      A = matNums(rnd, 4, 4, -3, 3);
      A.a[0][1] = F0(); A.a[0][2] = F0();
      A.a[0][0] = new Frac(dadoNoCero(rnd, 1, 3));
      c.A = A;
      c.enunciado = 'Calculate this determinant of order 4 by expanding along the line with most zeros.';
      c.tex = alg().detTex(A);
      c.sol = alg().det(A);
      c.chk = { clase: 'det', A: A };
      c.explicacion = 'From order 4 on there is no Sarrus’ rule: you expand along a line (ideally the one ' +
        'with most zeros, because those terms vanish) or you make zeros first.';
    } else if (q === 9) {
      c.tipo = 'opcion';
      c.enunciado = 'In the method of making zeros, which transformation <b>does not change</b> ' +
        'the value of the determinant?';
      b = baraja(rnd, [
        'Add to a row a multiple of another row.',
        'Swap two rows.',
        'Multiply a row by ' + K('3') + '.',
        'Divide a row by ' + K('2') + '.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'Adding to a line a linear combination of the others leaves the determinant ' +
        '<b>unchanged</b>: it is the transformation used to make zeros. Swapping two rows ' +
        'changes its <b>sign</b>, and multiplying a row by ' + K('t') + ' multiplies it by ' +
        K('t') + '.';
      c.chk = { clase: 'opcion' };
    } else if (q === 10) {
      c.tipo = 'num';
      var f10 = dado(rnd, 3, 4), c10 = dado(rnd, 3, 4), h10 = 2;
      c.f = f10; c.c = c10; c.h = h10;
      c.enunciado = 'Number of minors of order ' + h10 + ' in a matrix of size ' + f10 +
        '\u00D7' + c10 + '? (Type the number.)';
      c.tex = '\\text{matrix of size } ' + f10 + '\\times' + c10;
      c.sol = new Frac(alg().cuentaMenores(f10, c10, h10));
      c.chk = { clase: 'cuenta', f: f10, c: c10, h: h10 };
      c.explicacion = 'You have to choose ' + h10 + ' rows from ' + f10 + ' and ' + h10 +
        ' columns from ' + c10 + ': ' + K('\\binom{' + f10 + '}{' + h10 + '}\\cdot\\binom{' +
        c10 + '}{' + h10 + '} = ' + alg().cuentaMenores(f10, c10, h10)) + ' minors.';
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
      c.explicacion = 'The rank is the order of the largest non-zero minor. If the determinant of order 3 ' +
        'vanishes, you go down to the minors of order 2; if any of them is non-zero, the rank is 2.' +
        ' If they are all zero and the matrix is not the zero matrix, the rank is 1.';
    } else if (q === 12) {
      c.tipo = 'opcion';
      c.enunciado = 'You are calculating the rank by bordered minors and you find a minor of order ' +
        '2 that is non-zero, but <b>all</b> its bordered minors of order 3 are zero. What conclusion ' +
        'do you reach?';
      b = baraja(rnd, [
        'The rank is exactly 2.',
        'The rank is 3.',
        'You have to try another minor of order 2.',
        'Nothing can be concluded.'
      ], 0);
      c.opciones = b.opciones; c.correcta = b.correcta;
      c.explicacion = 'That is exactly the bordered-minor criterion: if a minor of order ' + K('h') +
        ' is non-zero and <b>all</b> the minors of order ' + K('h+1') + ' that contain it vanish, ' +
        'the rank is ' + K('h') + '. There is no need to look at the other minors.';
      c.chk = { clase: 'opcion' };
    } else if (q === 13) {
      c.tipo = 'num';
      var a13 = dadoNoCero(rnd, 1, 3);
      /* |A| = a13·k + b13, con raíz entera porque b13 es múltiplo de a13 */
      var b13 = a13 * dado(rnd, -3, 3);
      c.enunciado = 'For what value of ' + K('k') + ' is there <b>no</b> inverse of ' +
        'the matrix whose determinant is ' + K((a13 === 1 ? 'k' : a13 + 'k') +
        (b13 > 0 ? '+' + b13 : (b13 || ''))) + '? (Type the value of ' + K('k') + '.)';
      c.tex = '|A| = ' + (a13 === 1 ? 'k' : a13 + 'k') + (b13 > 0 ? '+' + b13 : (b13 || ''));
      c.sol = new Frac(-b13, a13);
      c.chk = { clase: 'raiz', a: a13, b: b13 };
      c.explicacion = 'There is no inverse exactly when ' + K('|A| = 0') + '. Solving ' +
        K((a13 === 1 ? 'k' : a13 + 'k') + (b13 > 0 ? '+' + b13 : (b13 || '')) + ' = 0') + ' we get ' +
        K('k = ' + FT(new Frac(-b13, a13))) + '. For any other value, the matrix is regular.';
    } else if (q === 14) {
      c.tipo = 'num';
      A = matNums(rnd, 3, 3, -3, 3);
      i = dado(rnd, 0, 2); j = dado(rnd, 0, 2);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'In the <b>cofactor matrix</b> ' + K('\\operatorname{Adj}(A)') + ', ' +
        'what number is in row ' + (i + 1) + ' and column ' + (j + 1) + '?';
      c.tex = 'A = ' + alg().matTex(A);
      c.sol = alg().matAdjuntos(A).a[i][j];
      c.chk = { clase: 'adjM', A: A, i: i, j: j };
      c.explicacion = 'In position (' + (i + 1) + ', ' + (j + 1) + ') of ' +
        K('\\operatorname{Adj}(A)') + ' goes the cofactor ' + K(texAdj(i, j)) + ' of the element in ' +
        'that same place in ' + K('A') + '. Only when you <b>transpose</b> do they change places.';
    } else {
      c.tipo = 'num';
      A = matRegular(rnd, 2, -4, 4);
      i = dado(rnd, 0, 1); j = dado(rnd, 0, 1);
      c.A = A; c.i = i; c.j = j;
      c.enunciado = 'Calculate ' + K('A^{-1}') + ' by determinants and type the entry in row ' +
        (i + 1) + ' and column ' + (j + 1) + '. Give the <b>exact fraction</b>.';
      c.tex = 'A = ' + alg().matTex(A);
      c.sol = alg().inversaDet(A).inv.a[i][j];
      c.chk = { clase: 'inversa', A: A, i: i, j: j };
      c.explicacion = 'With ' + K('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^{t}') + ' we get ' +
        K('A^{-1} = ' + alg().matTex(alg().inversaDet(A).inv)) + ', whose entry (' + (i + 1) + ', ' +
        (j + 1) + ') is ' + K(FT(alg().inversaDet(A).inv.a[i][j])) + '. Fractions are kept ' +
        'exact: a rounded decimal would not satisfy ' + K('A\\cdot A^{-1} = I') + '.';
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
     como “( 45 + 5 + − 40 )”, además de poner paréntesis al sustraendo
     aunque sea positivo (“− 89 − ( 95 )”). Es el defecto grave de seis
     estados del entrenador. Se conserva la primera línea —los
     productos, que ya vienen con sus paréntesis— y se rehacen las dos
     siguientes con S.sumandosTex y S.parNegTex, los helpers únicos del
     núcleo: todo sumando negativo va entre paréntesis, “45 + 5 + (−40)”.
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
  var AE_CORRIGE = 'When you have all fifteen, press <b>Mark all</b>: until then ' +
    'no marking is shown: this is a test, not a trainer.';

  R.autoevaluacion = function (node) {
    return S.shell(node, 'Topic self-assessment',
      'Fifteen questions, one for each section of the topic, in the same order as the sections. Some ' +
      'are <b>multiple choice</b> (answer with the letter: <code>a</code>, <code>b</code>, ' +
      '<code>c</code> or <code>d</code>) and others are <b>numerical</b> (answer with a ' +
      'number: <code>-3</code>, <code>0.5</code> or <code>-1/3</code>, always as an ' +
      'exact fraction). Press <b>Save answer</b> on each one, move with <b>Save and next</b> and ' +
      '<b>Previous</b>, and when you have them all press <b>Mark all</b>: you will see the ' +
      'score and, for each mistake, the explanation and the section to review.',
      [
        { id: 'semilla', label: 'Test seed', type: 'number', min: 1, max: 999, value: 1, ancho: '9rem' },
        { id: 'n', label: 'Question no. (1 to 15)', type: 'number', min: 1, max: 15, value: 1, ancho: '11rem' },
        { id: 'resp', label: 'Your answer', type: 'text', value: '', ancho: '11rem', place: 'a   or   -1/3' },
        {
          id: 'guarda', label: 'Save answer', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            c._resAE[ent(c.n.value, 1, 15, 1)] = String(c.resp.value || '');
            if (api && api.run) api.run();
          }
        },
        {
          id: 'siguiente', label: 'Save and next', type: 'button',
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
            if (!c._resAE) c._resAE = {};
            c._resAE[k] = String(c.resp.value || '');
            c.n.value = String(Math.max(1, k - 1));
            c.resp.value = c._resAE[ent(c.n.value, 1, 15, 1)] || '';
            if (api && api.run) api.run();
          }
        },
        {
          id: 'corrige', label: 'Mark all', type: 'button',
          click: function (c, api) {
            if (!c._resAE) c._resAE = {};
            c._resAE[ent(c.n.value, 1, 15, 1)] = String(c.resp.value || '');
            if (!c._verAE) c._corrAE = JSON.parse(JSON.stringify(c._resAE));
            c._verAE = true;
            if (api && api.run) api.run();
          }
        },
        {
          id: 'reinicia', label: 'Start again', type: 'button',
          click: function (c, api) {
            c._resAE = {}; c._verAE = false; c._corrAE = null; c.n.value = '1'; c.resp.value = '';
            if (api && api.run) api.run();
          }
        },
        chips([
          { txt: 'Test 1 · from the start', tip: 'the default series', set: { semilla: 1, n: 1, resp: '' } },
          { txt: 'Test 2', tip: '15 different questions', set: { semilla: 2, n: 1, resp: '' } },
          { txt: 'Test 3', tip: 'a third series', set: { semilla: 3, n: 1, resp: '' } },
          { txt: 'Go to question 5', tip: 'minor', set: { semilla: 1, n: 5, resp: '' } },
          { txt: 'Go to question 8', tip: 'determinant of order 4', set: { semilla: 1, n: 8, resp: '' } },
          { txt: 'Go to question 12', tip: 'bordered minors', set: { semilla: 1, n: 12, resp: '' } },
          { txt: 'Go to question 15', tip: 'inverse by determinants', set: { semilla: 1, n: 15, resp: '' } }
        ])
      ],
      safe(function (v, ctl) {
        var semilla = ent(v.semilla, 1, 999, 1);
        var idx = ent(v.n, 1, 15, 1);
        /* al cambiar de semilla el test es otro: se borran las respuestas */
        if (ctl._semAE !== undefined && ctl._semAE !== semilla) {
          ctl._resAE = {}; ctl._verAE = false; ctl._corrAE = null;
          ctl.resp.value = ''; v.resp = '';
        }
        var res = ctl._resAE || (ctl._resAE = {});
        /* al cambiar de cuestión a mano, la casilla muestra lo guardado */
        if (ctl._semAE === semilla && ctl._idxAE !== idx) {
          ctl.resp.value = res[idx] || ''; v.resp = ctl.resp.value;
        }
        ctl._semAE = semilla; ctl._idxAE = idx;
        /* la casilla cuenta para la cuestión actual; tras corregir, la
           corrección queda fija */
        var base = ctl._verAE && ctl._corrAE ? ctl._corrAE : res, vivo = {}, kk;
        for (kk in base) if (Object.prototype.hasOwnProperty.call(base, kk)) vivo[kk] = base[kk];
        if (!ctl._verAE && String(v.resp || '').trim() !== '') vivo[idx] = String(v.resp);

        var c = generaCuestion(idx, semilla);
        var h = '';
        h += titulo('Question ' + idx + ' of 15 · section ' + c.apartado + ' \u00B7 ' + c.tema);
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
          h += aviso('Answer with the <b>letter</b> of the option (<code>a</code>, <code>b</code>, ' +
            '<code>c</code> or <code>d</code>) and press <b>Save answer</b>. ' + AE_CORRIGE);
        } else {
          h += aviso('Answer with a <b>number</b>: <code>-3</code>, <code>0.5</code> or ' +
            '<code>-1/3</code>. Fractions must be exact. Press <b>Save answer</b>. ' + AE_CORRIGE);
        }
        var guardada = vivo[idx];
        if (ctl._verAE) {
          /* ya corregido: la tabla de abajo recoge todas las respuestas */
        } else if (guardada !== undefined && String(guardada).trim() !== '') {
          h += pista('Saved answer to this question: <b>' + S.esc(String(guardada)) +
            '</b>. You can change it and save again.');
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
        h += parrafo('You have answered <b>' + contestadas + '</b> of <b>15</b> questions.');

        if (!ctl || !ctl._verAE) {
          h += S.kvs([
            'question = <b>' + idx + ' of 15</b>',
            'section = <b>' + c.apartado + '</b>',
            'type = <b>' + (c.tipo === 'opcion' ? 'multiple choice' : 'numerical answer') + '</b>',
            'answered = <b>' + contestadas + '</b>',
            'seed = <b>' + semilla + '</b>'
          ]);
          return h;
        }

        /* ---- corrección final ---- */
        var aciertos = 0;
        estado.forEach(function (x) { if (x === true) aciertos++; });
        h += titulo('Marking and score');
        h += pista('The marking is for the answers you had when you pressed <b>Mark all</b>. To repeat the test, press <b>Start again</b> or change the seed.');
        h += figPuntuacion(estado);
        var nota = Math.round(1000 * aciertos / 15) / 100;
        h += S.resultado(K('\\text{' + aciertos + ' of 15}') + ' \u00B7 grade ' + S.etq(nota, 2),
          'self-assessment result');
        if (aciertos === 15) {
          h += bien('<b>Fifteen out of fifteen.</b> You have mastered the topic: determinants, rank, ' +
            'cofactors and inverse.');
        } else if (aciertos * 2 >= 15) {
          h += bien('<b>Pass</b>, but look at your mistakes below: each one tells you which section ' +
            'to review.');
        } else {
          h += mal('<b>Time to review.</b> Below you have, question by question, what ' +
            'you got wrong and why.');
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
            ok === true ? '<b class="ap-ok">correct</b>' : (ok === false ? '<b class="ap-ko">wrong</b>' : '<b>\u2013</b>')
          ]);
        }
        h += S.tabla(['No.', 'Part', 'Your answer', 'Correct answer', 'Result'], filasR);

        var hayFallos = false;
        for (k2 = 1; k2 <= 15; k2++) {
          ok = estado[k2 - 1];
          if (ok === true) continue;
          hayFallos = true;
          cq = generaCuestion(k2, semilla);
          h += titulo('Question ' + k2 + (ok === null ? ' · unanswered' : ' \u00B7 wrong'));
          h += parrafo(cq.enunciado);
          if (cq.tex) h += caja('Data', cq.tex);
          h += parrafo('<b>Correct answer:</b> ' + cq.solTxt);
          h += parrafo('<b>Why:</b> ' + cq.explicacion);
          h += ref('Review <b>section ' + cq.apartado + '</b>: ' + cq.tema + '.');
          if (cq.chk && cq.chk.clase === 'inversa') {
            h += parrafo('The applet <b>Inverse by determinants, step by step</b> can help you.');
          } else if (cq.chk && (cq.chk.clase === 'adjunto' || cq.chk.clase === 'adjM' || cq.chk.clase === 'menor')) {
            h += parrafo('The applet <b>Building the cofactor matrix</b> can help you.');
          }
        }
        if (!hayFallos) {
          h += bien('There are no mistakes to explain. Try another seed for a new test.');
        }
        h += S.kvs([
          'correct = <b>' + aciertos + ' of 15</b>',
          'grade = <b>' + S.etq(nota, 2) + '</b>',
          'answered = <b>' + contestadas + '</b>',
          'unanswered = <b>' + (15 - contestadas) + '</b>',
          'seed = <b>' + semilla + '</b>'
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
