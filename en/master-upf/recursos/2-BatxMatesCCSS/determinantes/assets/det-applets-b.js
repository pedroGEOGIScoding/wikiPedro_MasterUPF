/* =====================================================================
   det-applets-b.js · Módulo B del Tema 2 «Determinantes»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-b.js

   Cubre los archivos 03 y 04 del tema:

     03  Propiedades de los determinantes
     04  Cálculo de un determinante usando sus propiedades

   ---------------------------------------------------------------------
   ÍNDICE DEL MÓDULO · los 7 applets que registra
   ---------------------------------------------------------------------

     propiedades       Laboratorio de propiedades. Se parte de una matriz
                       cuadrada y se le aplican transformaciones con
                       botones (intercambiar dos líneas, multiplicar una
                       línea por k, sumar a una línea otra multiplicada
                       por k, transponer, sustituir una línea por una
                       combinación lineal de las demás). El applet muestra
                       lado a lado la matriz de partida y la transformada,
                       sus dos determinantes, y enuncia qué propiedad se
                       ha usado y cómo ha quedado afectado el
                       determinante: igual, cambiado de signo,
                       multiplicado por k o anulado.

     triangular        Determinante de una matriz triangular o diagonal.
                       Detecta si la matriz es triangular superior,
                       inferior, diagonal, escalar o la identidad, resalta
                       la diagonal principal y muestra que el determinante
                       es el producto de la diagonal. Puede triangular una
                       matriz cualquiera paso a paso comprobando que el
                       determinante no cambia.

     productoDet       La propiedad |A·B| = |A|·|B| con dos matrices
                       cuadradas del mismo orden, y el contraejemplo
                       |A + B| ≠ |A| + |B| con la suma calculada al lado.

     sumaNoSuma        Descomposición de una línea en suma de dos
                       sumandos: el determinante se parte en la suma de
                       dos determinantes. Los tres determinantes se
                       dibujan en fila con los signos + y = y se comprueba
                       la igualdad numéricamente, contrastándola con
                       |A + B| ≠ |A| + |B|.

     factorComun       Sacar factor común de una línea. Detecta el mayor
                       factor común de cada fila y de cada columna y lo
                       extrae, encadenando varias extracciones hasta
                       dejar el determinante lo más simple posible.

     atajos            Detector de atajos. With DET.detPropiedades dice
                       ANTES de calcular qué se puede aprovechar (línea de
                       ceros, líneas iguales o proporcionales, combinación
                       lineal, matriz triangular, factores comunes, líneas
                       con ceros), propone la estrategia más económica y
                       la ejecuta. Si no hay atajo, lo dice y calcula por
                       el método general.

     retoPropiedades   Reto autocorregido: un determinante que sale sin
                       desarrollar. El alumno escribe su valor, el applet
                       corrige y, si falla, muestra la cadena de
                       propiedades que llevaba a la solución. Botón de
                       nuevo reto y contador de aciertos.

   ---------------------------------------------------------------------
   Dependencias
   ---------------------------------------------------------------------
   Necesita el núcleo `det-applets.js` (window.DET), la capa matricial
   `det-applets-alg.js` y la capa del tema `det-applets-det.js`, que se
   cargan antes. No se reimplementa nada de álgebra: se usan

     parseMat, matDe, matTxt, matTex, matTrans, matProd, matSuma, det,
     rango, matAleatoria, dimTxt, esTriangularSup, esTriangularInf,
     esDiagonal, esEscalar, esIdentidad, fracDe, fracTex,
     detPropiedades, detTex, desarrollo, mejorLinea, sarrus, hacerCeros,
     numTxtDet, parTxtDet.

   Del núcleo: shell, registry, K, KD, esc, tabla, badge, kvs, paso,
   resultado, svgWrap, altoDibujado, txt, line, rect, path, poly, COL,
   Frac.

   ---------------------------------------------------------------------
   Criterios didácticos y técnicos
   ---------------------------------------------------------------------
   1. Aritmética EXACTA con Frac (BigInt): ningún resultado se calcula en
      coma flotante. Los píxeles son lo único que usa números decimales.
   2. Figuras GRANDES: ningún SVG baja de 760 unidades de ancho, las
      celdas van a 22 px y los rótulos a 16 px o más, en negrita. El alto
      se mide con S.altoDibujado, así que nunca sobra lienzo vacío.
   3. Dentro de un <text> de SVG NUNCA se escribe LaTeX: solo texto llano
      con Unicode (F₂, C₃, ·, ×, −, ≠, ↔, →). El LaTeX vive fuera de la
      figura.
   4. Convención española: coma decimal, {,} dentro de KaTeX y menos
      tipográfico U+2212 en los rótulos. Nunca «+ −3», siempre «+ (−3)».
   5. Índices mostrados al alumno en BASE 1; los índices internos de la
      capa van en base 0 y se traducen al escribir.
   6. Ninguna entrada mala rompe un applet: todo pasa por `safe`, que
      convierte cualquier Error en un aviso en castellano. Los avisos no
      se acumulan entre recálculos.

   Clases CSS propias: prefijo `detb-`, ya presentes en det-applets.css.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-b.js needs det-applets.js loaded before.');
    }
    return;
  }

  var R = S.registry;
  var K = S.K, KD = S.KD, COL = S.COL;
  var Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a las dos capas previas: si falta alguna, el mensaje
     que ve el alumno es claro y no hay ninguna excepción sin capturar. */
  function capa() {
    if (!S.parseMat || !S.det || !S.matProd) {
      throw Error('The matrix algebra layer (det-apples-alg.js) has not been loaded. ' +
        'Reload the page; if the warning persists, let the teacher know.');
    }
    if (!S.detPropiedades || !S.desarrollo || !S.numTxtDet) {
      throw Error('The determinant layer (det-applets-det.js) has not been loaded. ' +
        'Reload the page; if the warning persists, let the teacher know.');
    }
    return S;
  }

  function FR(v) { return capa().fracDe(v); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }
  function FT(f) { return f.tex(true); }

  /* Número en TEXTO LLANO para los <text> del SVG: «−7», «−0,5», «1/3». */
  function nt(f) { return capa().numTxtDet(f); }
  /* El mismo número entre paréntesis si es negativo: «(−3)». */
  function pt(f) { return capa().parTxtDet(f); }

  /* Subíndices Unicode para los rótulos de las figuras: F₂, C₁₀. */
  var SUBS = '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089';
  function sub(n) {
    return String(n).split('').map(function (d) {
      var q = Number(d);
      return (q >= 0 && q <= 9) ? SUBS.charAt(q) : d;
    }).join('');
  }
  /* Nombre de una línea en texto llano (F₂, C₃) y en LaTeX (F_{2}). */
  function lin(tipo, i1) { return (tipo === 'fila' ? 'F' : 'C') + sub(i1); }
  function linTex(tipo, i1) { return (tipo === 'fila' ? 'F' : 'C') + '_{' + i1 + '}'; }
  function nombreLinea(tipo, i1) { return (tipo === 'fila' ? 'row ' : 'column ') + i1; }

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

  /* Envoltorio: cualquier Error se convierte en un aviso amable y no
     llega a window.DET.log, porque el applet no ha «fallado»: es el
     alumno quien tiene que corregir lo que ha escrito. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detb-err">There’s nothing to show yet: check the data you’ve written.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not calculate with this data.';
        return '<div class="mx-bad detb-err">' + S.esc(m) + '</div>';
      }
    };
  }

  function parrafo(h) { return '<p class="detb-txt">' + h + '</p>'; }
  function titulillo(t) { return '<p class="detb-sub">' + t + '</p>'; }
  function pista(h) { return '<p class="detb-pista">' + h + '</p>'; }
  function caja(tit, tex) {
    return '<div class="detb-enunciado"><b>' + tit + '</b>' + KD(tex) + '</div>';
  }
  function bien(h) { return '<div class="detb-coment detb-ok">' + h + '</div>'; }
  function mal(h) { return '<div class="detb-coment detb-ko">' + h + '</div>'; }
  function propBox(tit, cuerpo) {
    return '<div class="detb-prop"><p class="detb-imposible-tit">' + tit + '</p>' + cuerpo + '</div>';
  }
  function avisos(lista) {
    if (!lista || !lista.length) return '';
    return '<ul class="detb-avisos"><li>' +
      lista.map(function (a) { return S.esc(a); }).join('</li><li>') + '</li></ul>';
  }

  /* ------------------------------------------------------------------
     Lectura de matrices escritas por el alumno.
     ------------------------------------------------------------------ */
  var EJEMPLO = 'Write the matrix <b> by rows</b>: the rows are separated with “;” (or with a jump of ' +
    'line) and elements with spaces. Copyable example: <code>2 1 3; 0 4 1; 5 2 6</code>. ' +
    'Integers (<code>3</code>), negatives (<code>-2</code>), decimals with comma are allowed ' +
    '(<code>0.5</code>) and fractions (<code>3/4</code>).';

  /* ¿Es este trozo de texto un número admitido? (entero, decimal con coma
     —o con punto, que también se tolera— y fracción). */
  function esNumTxt(t) {
    var q = String(t === undefined || t === null ? '' : t).trim().replace(/^\+/, '');
    return /^[-\u2212]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:\s*\/\s*[-\u2212]?\d+(?:[.,]\d+)?)?$/.test(q);
  }

  /* Trocea el texto igual que la capa (filas con «;» o saltos de línea,
     elementos con espacios) SOLO para poder avisar del tipo antes que de
     la cantidad: «hola» no es un elemento de la matriz. */
  function trozosDe(txt) {
    return String(txt).replace(/[−–—]/g, '-').split(/[;\n\r]+/)
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l !== ''; })
      .map(function (l) {
        var conEspacios = /[ \t]/.test(l);
        if (conEspacios) l = l.replace(/(\d)\s*,\s*(\d)/g, '$1.$2');
        return l.split(conEspacios ? /[\s,]+/ : /,+/).filter(function (t) { return t !== ''; });
      });
  }

  /* Comprueba el TIPO de cada elemento antes de contar cuántos hay: así el
     aviso dice que «hola» no es un número en vez de contarlo como si lo
     fuera. Y habla siempre de decimales con coma, como el enunciado. */
  function exigeNumeros(txt, nombre) {
    var filas = trozosDe(txt), malos = [], f, q;
    for (f = 0; f < filas.length; f++) {
      for (q = 0; q < filas[f].length; q++) {
        if (!esNumTxt(filas[f][q])) {
          malos.push('«' + filas[f][q] + '” (row ' + (f + 1) + ')');
        }
      }
    }
    if (malos.length) {
      throw Error('En ' + nombre + ' there are ' + (malos.length === 1 ? 'an element' : malos.length +
        ' elements') + ' no ' + (malos.length === 1 ? 'es' : 'son') + ' a number: ' +
        malos.slice(0, 4).join(', ') + '. Each element has to be an integer (3), a negative ' +
        '(-2), a decimal with a comma (0.5) or a fraction (3/4). Copyable example: 2 1 3; 0 4 1; 5 2 6.');
    }
    /* Y solo después, la cantidad: filas del mismo largo. */
    var c = filas.length ? filas[0].length : 0;
    for (f = 1; f < filas.length; f++) {
      if (filas[f].length !== c) {
        throw Error('All the rows of ' + nombre + ' they must have the same number of elements: ' +
          'row 1 has ' + c + ' and the row ' + (f + 1) + ' tiene ' + filas[f].length + '. ' +
          'If there is nothing in a position, write a 0. Copyable example: 2 1 3; 0 4 1; 5 2 6.');
      }
    }
  }

  function leeMat(txt, nombre, maxOrden) {
    nombre = nombre || 'the Matrix';
    var s = String(txt === undefined || txt === null ? '' : txt).trim();
    if (s === '') {
      throw Error('Missing ' + nombre + '. Write the matrix in rows, separating the rows with “;” ' +
        'and elements with spaces, for example 2 1 3; 0 4 1; 5 2 6.');
    }
    exigeNumeros(s, nombre);
    var A = capa().parseMat(s);
    var lim = maxOrden || 5;
    if (A.f > lim || A.c > lim) {
      throw Error(nombre.charAt(0).toUpperCase() + nombre.slice(1) + '   s ' + S.dimTxt(A) +
        ' and this applet works up to ' + lim + '\u00d7' + lim + 'So that the figure continues ' +
        'reading well. Try a smaller matrix.');
    }
    return A;
  }

  function leeCuad(txt, nombre, maxOrden) {
    var A = leeMat(txt, nombre, maxOrden);
    if (A.f !== A.c) {
      throw Error(nombre.charAt(0).toUpperCase() + nombre.slice(1) + '   s ' + S.dimTxt(A) +
        ' and is not square: only square matrices have determinants. ' +
        'Write the same number of rows as columns, for example 2 1 3; 0 4 1; 5 2 6.');
    }
    return A;
  }

  /* Índice de línea (base 1) escrito por el alumno. */
  function leeIndice(valor, n, cual) {
    var q = Number(valor);
    if (!isFinite(q) || q !== Math.round(q)) {
      throw Error('The number of ' + cual + ' it must be a whole number. The lines are numbered ' +
        'from 1 to ' + n + '.');
    }
    if (q < 1 || q > n) {
      throw Error('La ' + cual + ' that you have chosen (' + q + ') does not exist: this matrix is of order ' +
        n + ', so your lines go from 1 to ' + n + '.');
    }
    return q - 1;
  }

  /* ------------------------------------------------------------------
     Operaciones sobre líneas (filas o columnas) de una matriz.
     Se construyen aquí porque la capa solo tiene operaciones de FILA,
     y el tema exige trabajar también por columnas.
     ------------------------------------------------------------------ */
  function lineaDe(A, tipo, i) {
    var v = [], q;
    if (tipo === 'fila') { for (q = 0; q < A.c; q++) v.push(A.a[i][q]); }
    else { for (q = 0; q < A.f; q++) v.push(A.a[q][i]); }
    return v;
  }
  function ponLinea(A, tipo, i, vals) {
    var B = A.copia(), q;
    if (tipo === 'fila') { for (q = 0; q < B.c; q++) B.a[i][q] = vals[q]; }
    else { for (q = 0; q < B.f; q++) B.a[q][i] = vals[q]; }
    return B;
  }
  function cambiaLineas(A, tipo, i, j) {
    var li = lineaDe(A, tipo, i), lj = lineaDe(A, tipo, j);
    return ponLinea(ponLinea(A, tipo, i, lj), tipo, j, li);
  }
  function porK(vals, k) { return vals.map(function (x) { return x.por(k); }); }
  function sumaV(u, w) { return u.map(function (x, q) { return x.mas(w[q]); }); }

  /* ==================================================================
     1 · dibujo de matrices y determinantes en SVG
     ================================================================== */
  var CEL = 22;            /* tipografía dentro de las celdas */
  var ROT = 18;            /* tipografía de los rótulos       */
  var FAM_OP = "'DejaVu Sans', 'Liberation Sans', Arial, Helvetica, sans-serif";

  function corchete(x, y, h, lado) {
    var w = 13;
    var d = (lado === 'izq')
      ? 'M ' + (x + w) + ' ' + y + ' L ' + x + ' ' + y + ' L ' + x + ' ' + (y + h) + ' L ' + (x + w) + ' ' + (y + h)
      : 'M ' + (x - w) + ' ' + y + ' L ' + x + ' ' + y + ' L ' + x + ' ' + (y + h) + ' L ' + (x - w) + ' ' + (y + h);
    return S.path(d, COL.eje, 3.4);
  }
  function barra(x, y, h) { return S.line(x, y, x, y + h, COL.eje, 3.4); }

  /* Rejilla de celdas con texto llano. txtFn(i, j) -> cadena.
     o = { cw, ch, size, fill(i,j), rotulo, rotuloCol, pie, sub(i,j), det } */
  function dibujaCeldas(x0, y0, f, c, txtFn, o) {
    o = o || {};
    var cw = o.cw || 88, ch = o.ch || 58, pad = 14;
    var W = c * cw + 2 * pad, H = f * ch + 2 * pad;
    var s = S.rect(x0, y0, W, H, o.fondo || '#ffffff', '#dde5ec', { r: 8, sw: 1.3 });
    var i, j;
    for (i = 0; i < f; i++) {
      for (j = 0; j < c; j++) {
        var cx = x0 + pad + j * cw, cy = y0 + pad + i * ch;
        var col = o.fill ? o.fill(i, j) : null;
        if (col) s += S.rect(cx + 3, cy + 3, cw - 6, ch - 6, col, 'none', { r: 7 });
        var sb = o.sub ? o.sub(i, j) : null;
        if (sb) {
          s += S.txt(cx + cw / 2, cy + ch / 2 - 2, txtFn(i, j), { size: o.size || CEL, weight: '700' });
          s += S.txt(cx + cw / 2, cy + ch / 2 + 23, sb, { size: 16, weight: '600', fill: COL.gris });
        } else {
          s += S.txt(cx + cw / 2, cy + ch / 2 + 8, txtFn(i, j), { size: o.size || CEL, weight: '700' });
        }
      }
    }
    if (o.det) {
      s += barra(x0 + 6, y0 + 3, H - 6);
      s += barra(x0 + W - 6, y0 + 3, H - 6);
    } else {
      s += corchete(x0 + 3, y0 + 3, H - 6, 'izq');
      s += corchete(x0 + W - 3, y0 + 3, H - 6, 'der');
    }
    if (o.rotulo) {
      s += S.txt(x0 + W / 2, y0 - 13, o.rotulo,
        { size: ROT, weight: '700', fill: o.rotuloCol || COL.azulOsc });
    }
    if (o.pie) {
      s += S.txt(x0 + W / 2, y0 + H + 30, o.pie,
        { size: 18, weight: '700', fill: o.pieCol || COL.gris });
    }
    return {
      svg: s, W: W, H: H, x: x0, y: y0, cw: cw, ch: ch, pad: pad,
      cx: function (jj) { return x0 + pad + jj * cw + cw / 2; },
      cy: function (ii) { return y0 + pad + ii * ch + ch / 2; },
      x1: x0 + W, y1: y0 + H
    };
  }

  function dibujaMat(x0, y0, A, o) {
    return dibujaCeldas(x0, y0, A.f, A.c, function (i, j) { return nt(A.a[i][j]); }, o);
  }

  /* Ancho de celda razonable según cuántas columnas hay que encajar. */
  function anchoCelda(colsTotales) {
    if (colsTotales <= 6) return 96;
    if (colsTotales <= 9) return 88;
    if (colsTotales <= 12) return 80;
    return 70;
  }

  function operador(x, y, s) {
    return S.txt(x, y + 10, s, { size: 34, weight: '700', fill: COL.eje, family: FAM_OP });
  }

  var MARGEN_ABAJO = 26;
  var MARGEN_LADO = 28;
  var ANCHO_MIN = 760;

  /* ------------------------------------------------------------------
     anchoRot(texto, size)

     Medida aproximada del ancho de un rótulo: 0,56 em por carácter, el
     mismo modelo que usan las comprobaciones del tema. Es la pieza que
     faltaba: antes los rótulos, los pies y las viñetas se centraban (o se
     anclaban a la derecha de una matriz) sin medirlos, así que se salían
     del viewBox y quedaban recortados.
     ------------------------------------------------------------------ */
  /* Anchura de cada carácter en «em» para la familia con la que se dibujan
     los rótulos (DejaVu Sans / Liberation Sans / Arial, en negrita), medida
     una sola vez en el navegador. Un carácter que no esté en la tabla se
     estima con ANCHO_CHAR_POR_DEFECTO. */
  var ANCHO_CHAR_POR_DEFECTO = 0.72;
  var ANCHO_CHAR = (function () {
    var pares = [
    [0.34, 'ijlí'],
    [0.35, ' '],
    [0.36, '/|'],
    [0.37, 'IJ  '],
    [0.38, ',.\u00b7\u22c5'],
    [0.40, ':;'],
    [0.41, '-'],
    [0.43, 'f'],
    [0.44, '\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089'],
    [0.46, '!()[]¡'],
    [0.48, 't'],
    [0.49, 'r'],
    [0.50, '_°'],
    [0.52, '"*'],
    [0.56, 'ªº'],
    [0.58, '?z¿'],
    [0.59, 'cs'],
    [0.64, 'L\u2022'],
    [0.65, 'vxy'],
    [0.67, 'k'],
    [0.68, 'EFTaeÉáé'],
    [0.69, 'oon'],
    [0.70, '$0123456789'],
    [0.71, 'hnu{}ñúü'],
    [0.72, 'SYZbdgpq'],
    [0.73, 'CP'],
    [0.76, 'B'],
    [0.77, 'ARVXÁ'],
    [0.78, 'K'],
    [0.81, 'U  '],
    [0.82, 'G'],
    [0.83, 'D'],
    [0.84, '#+<=>HN^~Ñ\u00d7\u2190\u2191\u2192\u2193\u2212\u2260\u2264\u2265\u2713\u2717'],
    [0.85, 'OQ  '],
    [0.87, '&'],
    [0.92, 'w'],
    [0.99, 'M'],
    [1.00, '%@'],
    [1.04, 'm'],
    [1.10, 'W']
    ];
    var m = {}, i, q, ch;
    for (i = 0; i < pares.length; i++) {
      ch = pares[i][1];
      for (q = 0; q < ch.length; q++) m[ch.charAt(q)] = pares[i][0];
    }
    m["'"] = 0.30;
    m['\\'] = 0.36;
    return m;
  }());

  /* anchoRot(texto, size) · anchura en px que ocupará ese rótulo.
     Se suman las anchuras de sus caracteres y se añaden 6 px de holgura:
     medido sobre 616 rótulos reales del módulo, esta estimación nunca se
     queda corta, así que ningún texto puede salirse del viewBox. */
  function anchoRot(texto, size) {
    var t = String(texto === undefined || texto === null ? '' : texto);
    var fs = size || 18, tot = 0, i, w;
    for (i = 0; i < t.length; i++) {
      w = ANCHO_CHAR[t.charAt(i)];
      tot += (w === undefined ? ANCHO_CHAR_POR_DEFECTO : w);
    }
    return Math.max(8, tot * fs + 6);
  }

  /* extremosX(body)

     Extremos horizontales de TODO lo que hay en un cuerpo de SVG, con los
     <text> medidos según su ancla y su tamaño. With ellos se fija el ancho
     del viewBox y se centra el dibujo: ni recortes ni márgenes muertos
     asimétricos. */
  function extremosX(body) {
    var s = String(body || ''), min = Infinity, max = -Infinity, m, re, q, ns;
    function up(v) {
      if (typeof v === 'number' && isFinite(v)) {
        if (v < min) min = v;
        if (v > max) max = v;
      }
    }

    re = /<text\b([^>]*)>([\s\S]*?)<\/text>/g;
    while ((m = re.exec(s))) {
      var at = m[1];
      var cuerpo = m[2].replace(/<[^>]*>/g, '').replace(/&(?:[a-zA-Z]+|#\d+);/g, 'x');
      var mx = /\sx="(-?[\d.]+)"/.exec(at);
      if (!mx) continue;
      var ms = /font-size="(-?[\d.]+)"/.exec(at);
      var ma = /text-anchor="([a-z]+)"/.exec(at);
      var x = parseFloat(mx[1]);
      var w = anchoRot(cuerpo, ms ? parseFloat(ms[1]) : 18);
      var anc = ma ? ma[1] : 'middle';
      var x0 = anc === 'end' ? x - w : (anc === 'start' ? x : x - w / 2);
      up(x0); up(x0 + w);
    }

    re = /<(?:rect|foreignObject)\b[^>]*\sx="(-?[\d.]+)"[^>]*?\swidth="(-?[\d.]+)"/g;
    while ((m = re.exec(s))) { up(parseFloat(m[1])); up(parseFloat(m[1]) + parseFloat(m[2])); }

    re = /<line\b[^>]*\sx1="(-?[\d.]+)"[^>]*?\sx2="(-?[\d.]+)"/g;
    while ((m = re.exec(s))) { up(parseFloat(m[1])); up(parseFloat(m[2])); }

    re = /<circle\b[^>]*\scx="(-?[\d.]+)"[^>]*?\sr="(-?[\d.]+)"/g;
    while ((m = re.exec(s))) {
      up(parseFloat(m[1]) - parseFloat(m[2]));
      up(parseFloat(m[1]) + parseFloat(m[2]));
    }

    /* En estas figuras las rutas solo usan M, L y C: las coordenadas van
       por parejas x y, así que las x son las de índice par. */
    re = /<path\b[^>]*\sd="([^"]*)"/g;
    while ((m = re.exec(s))) {
      ns = m[1].match(/-?\d*\.?\d+/g) || [];
      for (q = 0; q < ns.length; q += 2) up(parseFloat(ns[q]));
    }

    re = /<(?:polygon|polyline)\b[^>]*\spoints="([^"]*)"/g;
    while ((m = re.exec(s))) {
      ns = m[1].match(/-?\d*\.?\d+/g) || [];
      for (q = 0; q < ns.length; q += 2) up(parseFloat(ns[q]));
    }

    if (!isFinite(min) || !isFinite(max)) { min = 0; max = 0; }
    return { min: min, max: max, ancho: max - min };
  }

  /* figura(body, W, H, label, cap)

     El ancho ya NO se cree el W que pasa el applet: se mide lo que de
     verdad se ha dibujado (rótulos incluidos), se le suman márgenes
     laterales iguales y, si hace falta, se desplaza el dibujo entero para
     que quede centrado y dentro del viewBox. Así se arreglan de una vez
     los rótulos y pies recortados y los márgenes muertos asimétricos de
     todos los applets del módulo. */
  function figura(body, W, H, label, cap) {
    var ext = extremosX(body);
    var alto = S.altoDibujado ? S.altoDibujado(body) + MARGEN_ABAJO : 0;
    if (!(alto > 0)) alto = Math.round(H);
    var ancho = Math.max(ANCHO_MIN, Math.ceil(ext.ancho) + 2 * MARGEN_LADO);
    var dx = Math.round((ancho - ext.ancho) / 2 - ext.min);
    var cuerpo = (dx > 1 || dx < -1)
      ? '<g transform="translate(' + dx + ',0)">' + body + '</g>'
      : body;
    return S.svgWrap(cuerpo, ancho, Math.round(alto), label, cap);
  }

  /* Colores de resalte reutilizados en todo el módulo. */
  var HI = {
    fila: 'rgba(25,118,210,.18)',
    col: 'rgba(46,125,50,.18)',
    diag: 'rgba(224,123,0,.22)',
    celda: 'rgba(198,40,40,.24)',
    ok: 'rgba(46,125,50,.16)',
    aviso: 'rgba(198,40,40,.16)',
    suave: 'rgba(120,144,156,.10)'
  };

  /* Relleno que resalta una línea entera. */
  function resaltaLinea(tipo, idx, color) {
    return function (i, j) {
      if (tipo === 'fila' && i === idx) return color;
      if (tipo === 'columna' && j === idx) return color;
      return null;
    };
  }

  /* Producto de la diagonal principal en texto llano: «2 · (−3) · 5». */
  function prodTxt(vals) {
    return vals.map(function (f, q) { return q === 0 ? nt(f) : pt(f); }).join(' \u00b7 ');
  }
  function prodTex(vals) {
    return vals.map(function (f, q) {
      return q === 0 ? FT(f) : (f.n < 0n ? '\\left(' + FT(f) + '\\right)' : FT(f));
    }).join('\\cdot ');
  }
  function prodDe(vals) {
    var p = F1();
    vals.forEach(function (f) { p = p.por(f); });
    return p;
  }

  /* Determinante de una matriz, siempre por la capa. */
  function det(A) { return capa().det(A); }

  /* Tarjeta con el valor de un determinante. */
  function tarjetaDet(nombre, A, valor, clase) {
    return '<div class="ap-card ' + (clase || '') + '"><div class="ap-card-tit">' + nombre + '</div>' +
      KD(S.detTex(A) + '=' + FT(valor)) + '</div>';
  }

  /* ==================================================================
     2 · applet «propiedades» · laboratorio de propiedades
     ================================================================== */

  /* Catálogo de propiedades, con el número que llevan en el apartado 03. */
  var PROP = {
    trans: {
      n: 1, titulo: 'Property 1 · the determinant of transpose',
      tex: '\\left|A^{t}\\right| = \\left|A\\right|',
      enun: 'The determinant of the transpose is equal to that of the matrix: therefore all that is worth ' +
        'for rows is also valid for columns.'
    },
    ceros: {
      n: 2, titulo: 'Property 2 · a line of zeros overrides the determinant',
      tex: '\\det(A) = 0',
      enun: 'If a row or column is all zeros, the determinant is 0.'
    },
    cambio: {
      n: 3, titulo: 'Property 3 · swap two lines change sign',
      tex: '\\det(A\') = -\\det(A)',
      enun: 'When exchanging two rows (or two columns) the determinant changes sign and ' +
        'it retains absolute value.'
    },
    porK: {
      n: 5, titulo: 'Property 5 · multiply a line by k multiply the determinant by k',
      tex: '\\det(A\') = k\\cdot\\det(A)',
      enun: 'If all the elements of a line are multiplied by k, the determinant remains ' +
        'multiplied by K. Multiply the whole matrix by k and multiply it by kⁿ.'
    },
    comb: {
      n: 8, titulo: 'Property 8 · a linear combination line of the others overrides the determinant',
      tex: '\\det(A\') = 0',
      enun: 'If one line can be written as a linear combination of the others, the ' +
        'determinant is 0.'
    },
    suma: {
      n: 9, titulo: 'Property 9 · adding to one line a multiple of another does not alter the determinant',
      tex: '\\det(A\') = \\det(A)',
      enun: 'It is the property that supports the method of making zeros: as long as you only add to a ' +
        'when one multiple of the other lines, the determinant does not move.'
    }
  };

  /* Aplica una operación a la matriz A. Devuelve la matriz nueva, la
     propiedad usada y cómo queda afectado el determinante. */
  function aplicaOp(A, o) {
    var n = A.f, tipo = o.tipo === 'columna' ? 'columna' : 'fila';
    var i, j, k, p, nueva, txtOp, texOp;
    if (o.op === 'transponer') {
      return {
        M: capa().matTrans(A), prop: PROP.trans, efecto: 'igual', factor: F1(),
        txt: 'A → Aᵗ (transpose)', tex: 'A \\to A^{t}',
        desc: 'We have transposed the matrix: the rows become columns.'
      };
    }
    if (o.op === 'cambiar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'row Lᵢ' : 'column Lᵢ');
      j = leeIndice(o.j, n, tipo === 'fila' ? 'second row Lⱼ' : 'second Column Lⱼ');
      if (i === j) {
        throw Error('to exchange two ' + (tipo === 'fila' ? 'rows' : 'columns') +
          ' it has to be two different lines: you have chosen twice the ' +
          nombreLinea(tipo, i + 1) + '.');
      }
      return {
        M: cambiaLineas(A, tipo, i, j), prop: PROP.cambio, efecto: 'signo', factor: new Frac(-1),
        txt: lin(tipo, i + 1) + ' \u2194 ' + lin(tipo, j + 1),
        tex: linTex(tipo, i + 1) + ' \\leftrightarrow ' + linTex(tipo, j + 1),
        desc: 'We exchanged the ' + nombreLinea(tipo, i + 1) + ' and the ' +
          nombreLinea(tipo, j + 1) + '.'
      };
    }
    if (o.op === 'multiplicar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'row Lᵢ' : 'column Lᵢ');
      k = FR(o.k);
      nueva = porK(lineaDe(A, tipo, i), k);
      return {
        M: ponLinea(A, tipo, i, nueva),
        prop: cero(k) ? PROP.ceros : PROP.porK,
        efecto: cero(k) ? 'cero' : 'factor', factor: k,
        txt: lin(tipo, i + 1) + ' \u2192 ' + pt(k) + ' \u00b7 ' + lin(tipo, i + 1),
        tex: linTex(tipo, i + 1) + ' \\to ' + S.parNegTex(FT(k)) + linTex(tipo, i + 1),
        desc: 'We have multiplied the ' + nombreLinea(tipo, i + 1) + ' by ' + nt(k) + '.'
      };
    }
    if (o.op === 'sumar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'row Lᵢ' : 'column Lᵢ');
      j = leeIndice(o.j, n, tipo === 'fila' ? 'second row Lⱼ' : 'second Column Lⱼ');
      if (i === j) {
        throw Error('You can\'t add to the ' + nombreLinea(tipo, i + 1) + ' a multiple of itself: ' +
          'choose another line. The valid operation is Lᵢ → Lᵢ + k · Lⱼ with i other than j.');
      }
      k = FR(o.k);
      nueva = sumaV(lineaDe(A, tipo, i), porK(lineaDe(A, tipo, j), k));
      return {
        M: ponLinea(A, tipo, i, nueva), prop: PROP.suma, efecto: 'igual', factor: F1(),
        txt: lin(tipo, i + 1) + ' \u2192 ' + lin(tipo, i + 1) + ' + ' + pt(k) + ' \u00b7 ' + lin(tipo, j + 1),
        tex: linTex(tipo, i + 1) + ' \\to ' + linTex(tipo, i + 1) + ' + ' + S.parNegTex(FT(k)) +
          linTex(tipo, j + 1),
        desc: 'To the ' + nombreLinea(tipo, i + 1) + ' we have added ' + nt(k) + ' times the ' +
          nombreLinea(tipo, j + 1) + '.'
      };
    }
    if (o.op === 'combinar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'row Lᵢ' : 'column Lᵢ');
      j = leeIndice(o.j, n, tipo === 'fila' ? 'second row Lⱼ' : 'second Column Lⱼ');
      if (i === j) {
        throw Error('To substitute the ' + nombreLinea(tipo, i + 1) + ' by a linear combination ' +
          'of the others, line Lⱼ has to be a different one.');
      }
      k = FR(o.k);
      /* tercera línea: la primera que no sea ni Lᵢ ni Lⱼ */
      p = -1;
      for (var q = 0; q < n; q++) { if (q !== i && q !== j) { p = q; break; } }
      if (p < 0) {
        nueva = porK(lineaDe(A, tipo, j), k);
        txtOp = lin(tipo, i + 1) + ' \u2192 ' + pt(k) + ' \u00b7 ' + lin(tipo, j + 1);
        texOp = linTex(tipo, i + 1) + ' \\to ' + S.parNegTex(FT(k)) + linTex(tipo, j + 1);
      } else {
        nueva = sumaV(porK(lineaDe(A, tipo, j), k), lineaDe(A, tipo, p));
        txtOp = lin(tipo, i + 1) + ' \u2192 ' + pt(k) + ' \u00b7 ' + lin(tipo, j + 1) + ' + ' + lin(tipo, p + 1);
        texOp = linTex(tipo, i + 1) + ' \\to ' + S.parNegTex(FT(k)) + linTex(tipo, j + 1) +
          ' + ' + linTex(tipo, p + 1);
      }
      return {
        M: ponLinea(A, tipo, i, nueva), prop: PROP.comb, efecto: 'cero', factor: F0(),
        txt: txtOp, tex: texOp,
        desc: 'We have substituted the ' + nombreLinea(tipo, i + 1) + ' by a linear combination of ' +
          'the other lines.'
      };
    }
    throw Error('I don’t know that transformation. Choose one of five from the drop-down.');
  }

  /* Cómo queda afectado el determinante, dicho con palabras. */
  function frasesEfecto(op, dAntes, dDespues) {
    if (op.efecto === 'signo') {
      return 'the Determinant <b>change of sign</b>: goes from ' + nt(dAntes) + ' to ' + nt(dDespues) + '.';
    }
    if (op.efecto === 'factor') {
      return 'the determinant remains <b>multiplied by ' + nt(op.factor) + '</b>: pass of ' +
        nt(dAntes) + ' to ' + nt(dDespues) + '.';
    }
    if (op.efecto === 'cero') {
      return 'the Determinant <b>is cancelled</b>: goes from ' + nt(dAntes) + ' a 0.';
    }
    return 'the Determinant <b>does not change</b>: still worth it ' + nt(dDespues) + '.';
  }
  function etiquetaEfecto(op) {
    if (op.efecto === 'signo') return S.badge('change of sign', 'no');
    if (op.efecto === 'factor') return S.badge('is multiplied by ' + nt(op.factor), 'info');
    if (op.efecto === 'cero') return S.badge('is cancelled', 'no');
    return S.badge('does not change', 'si');
  }

  R.propiedades = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return S.shell(node, 'Property laboratory',
      'Part of a square matrix (2×2, 3×3 or 4×4) and apply transformations to see ' +
      '<b>what Happens to Your Determinant</b>. ' + EJEMPLO + ' Choose the transformation, if it acts on ' +
      '<b>rows</b> or above <b>columns</b>, line Numbers (counted <b>from 1</b>) and the ' +
      'multiplicador ' + K('k') + ' (admits <code>3</code>, <code>-2</code>, <code>0.5</code> and ' +
      '<code>3/4</code>). Press <b> Apply transformation</b> to string them together; you can <b>Undo</b> ' +
      'the last or <b>Restart </b>. Above you will always see the starting matrix and the transformed one, with ' +
      'two determinants, and below the property you have used at each step.',
      [
        {
          id: 'A', label: 'Starting matrix', type: 'textarea', rows: 4,
          value: '2 1 3; 0 4 1; 5 2 6', ancho: '260px'
        },
        {
          id: 'op', label: 'Transformation', type: 'select', value: 'cambiar', ancho: '22rem',
          options: [
            { value: 'cambiar', label: 'Exchange two lines: Lᵢ ↔ Lⱼ' },
            { value: 'multiplicar', label: 'Multiply a line by k: Lᵢ → k·Lᵢ' },
            { value: 'sumar', label: 'Add to one line another by k: Lᵢ → Lᵢ + k · L ⱼ' },
            { value: 'transponer', label: 'Transpose matrix: A → Aᵗ' },
            { value: 'combinar', label: 'Línea = combinaclinear ion of the others' }
          ]
        },
        {
          id: 'tipo', label: 'Act on', type: 'select', value: 'fila', ancho: '11rem',
          options: [{ value: 'fila', label: 'filas' }, { value: 'columna', label: 'columnas' }]
        },
        { id: 'i', label: 'Line Lᵢ', type: 'number', min: 1, max: 4, value: 1, ancho: '8rem' },
        { id: 'j', label: 'Line Lⱼ', type: 'number', min: 1, max: 4, value: 2, ancho: '8rem' },
        { id: 'k', label: 'Multiplier k', type: 'text', value: '2', ancho: '9rem' },
        {
          id: 'aplicar', label: 'Apply transformation', type: 'button',
          click: function (ctl) {
            hist.push({
              op: String(ctl.op.value), tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value), j: Number(ctl.j.value), k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Undo', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Reset', type: 'button', click: function () { limpia(); } },
        chips([
          {
            txt: 'Swap two rows', tip: 'F₁ ↔ F₃: the determinant changes sign',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'cambiar', tipo: 'fila', i: 1, j: 3, k: '2' },
            extra: limpia
          },
          {
            txt: 'Multiply a row by 3', tip: 'F₂ → 3·F₂: the determinant is multiplied by 3',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'multiplicar', tipo: 'fila', i: 2, j: 1, k: '3' },
            extra: limpia
          },
          {
            txt: 'Make a zero', tip: 'F₃ → F₃ + (−2)·F₁: the determinant does not change',
            set: { A: '1 2 3; 2 5 3; 3 8 4', op: 'sumar', tipo: 'fila', i: 3, j: 1, k: '-3' },
            extra: limpia
          },
          {
            txt: 'Transpose', tip: 'The determinant of transpose is the same',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'transponer', tipo: 'fila', i: 1, j: 2, k: '2' },
            extra: limpia
          },
          {
            txt: 'Cancel with a combination', tip: 'F₃ → 2·F₁ + F₂: The determinant is nullified',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'combinar', tipo: 'fila', i: 3, j: 1, k: '2' },
            extra: limpia
          },
          {
            txt: 'Work by columns', tip: 'C₁ ↔ C₂: columns behave the same as rows',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'cambiar', tipo: 'columna', i: 1, j: 2, k: '2' },
            extra: limpia
          },
          {
            txt: 'Three-step chain', tip: 'Exchange, factor and sum: the effects accumulate',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'sumar', tipo: 'fila', i: 3, j: 1, k: '-2' },
            extra: function (ctl) {
              limpia();
              hist.push({ op: 'cambiar', tipo: 'fila', i: 1, j: 2, k: '1' });
              hist.push({ op: 'multiplicar', tipo: 'fila', i: 1, j: 2, k: '2' });
              hist.push({ op: 'sumar', tipo: 'fila', i: 3, j: 1, k: '-2' });
              if (ctl && ctl.i) { ctl.i.value = '3'; ctl.j.value = '1'; ctl.k.value = '-2'; }
            }
          },
          {
            txt: 'Matrix 4×4', tip: 'A larger laboratory',
            set: { A: '1 2 0 1; 3 1 2 0; 0 4 1 2; 2 0 3 1', op: 'sumar', tipo: 'fila', i: 2, j: 1, k: '-3' },
            extra: limpia
          },
          {
            txt: 'Matrix 2×2 with fractions', tip: 'Arithmetic is accurate',
            set: { A: '1/2 3; 2/3 -1', op: 'multiplicar', tipo: 'fila', i: 1, j: 2, k: '6' },
            extra: limpia
          },
          {
            txt: 'Random Matrix 3×3', tip: 'Generates a new and empty history matrix',
            set: { op: 'cambiar', tipo: 'fila', i: 1, j: 2, k: '2' },
            extra: function (ctl) {
              limpia();
              ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 6 }));
            }
          }
        ])
      ],
      safe(function (v) {
        var A0 = leeCuad(v.A, 'the Starting Matrix', 4);
        var n = A0.f;
        var d0 = det(A0);

        /* --- se recorre el historial, anotando solo el aviso del último
               paso: los avisos NO se acumulan entre recálculos --- */
        var actual = A0.copia(), avs = [], pasos = [], filas = [], acumTex = [], nOk = 0;
        function anota(idx, msg) {
          avs.length = 0;
          if (idx === hist.length - 1) avs.push(msg);
        }
        hist.forEach(function (o, idx) {
          var antes = det(actual), res;
          try { res = aplicaOp(actual, o); } catch (e) { anota(idx, e.message); return; }
          actual = res.M;
          var despues = det(actual);
          nOk++;
          pasos.push({ op: res, antes: antes, despues: despues });
          acumTex.push(res.tex);
          filas.push({
            celdas: [
              String(nOk), K(res.tex),
              'Property ' + res.prop.n,
              K(FT(antes)) + ' \u2192 ' + K(FT(despues)),
              etiquetaEfecto(res)
            ],
            clase: res.efecto === 'igual' ? 'detb-ok' : 'detb-ko'
          });
        });
        var dF = det(actual);

        /* --- figura: matriz de partida y matriz actual, lado a lado --- */
        var cw = anchoCelda(2 * n + 2);
        var ultima = pasos.length ? pasos[pasos.length - 1].op : null;
        var marcaFill = null;
        if (ultima && hist.length) {
          var ho = hist[hist.length - 1];
          if (ho.op !== 'transponer' && isFinite(Number(ho.i)) &&
              Number(ho.i) >= 1 && Number(ho.i) <= n) {
            marcaFill = resaltaLinea(ho.tipo === 'columna' ? 'columna' : 'fila',
              Number(ho.i) - 1, HI.celda);
          }
        }
        var y0 = 132;
        var gA = dibujaMat(48, y0, A0, {
          cw: cw, det: true, rotulo: 'starting matrix A',
          pie: 'det(A) = ' + nt(d0)
        });
        var xB = gA.x1 + 132;
        var gB = dibujaMat(xB, y0, actual, {
          cw: cw, det: true, rotulo: 'transformed Matrix A′',
          rotuloCol: COL.rojo, fill: marcaFill,
          pie: 'det(A\u2032) = ' + nt(dF), pieCol: COL.rojo
        });
        var body = '';
        body += S.txt(40, 48, 'What happens to the determinant when you transform the matrix',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, 'Order Matrix ' + n + ' \u00b7 ' + nOk + ' transformation' +
          (nOk === 1 ? '' : 's') + ' applied',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + gB.svg;
        var yMed = y0 + gA.H / 2;
        body += S.line(gA.x1 + 18, yMed, xB - 18, yMed, COL.eje, 2.6);
        body += S.poly([[xB - 18, yMed], [xB - 34, yMed - 9], [xB - 34, yMed + 9]], COL.eje, COL.eje);
        var rotOp = ultima ? ultima.txt : 'untransformed';
        body += S.txt((gA.x1 + xB) / 2, yMed - 20, rotOp,
          { size: 17, weight: '700', fill: COL.rojo, family: FAM_OP });
        var yPie = y0 + gA.H + 78;
        var relacion;
        if (cero(d0) && cero(dF)) relacion = 'det(A\u2032) = det(A) = 0';
        else if (igF(dF, d0)) relacion = 'det(A\u2032) = det(A) = ' + nt(dF);
        else if (igF(dF, d0.opuesto())) relacion = 'det(A\u2032) = \u2212det(A) = ' + nt(dF);
        else if (cero(dF)) relacion = 'det(A\u2032) = 0  (y det(A) = ' + nt(d0) + ')';
        else if (!cero(d0)) relacion = 'det(A\u2032) = ' + nt(dF.entre(d0)) + ' \u00b7 det(A) = ' + nt(dF);
        else relacion = 'det(A) = 0 y det(A\u2032) = ' + nt(dF);
        body += S.txt(40, yPie, relacion,
          { size: 22, weight: '700', anchor: 'start', fill: COL.azulOsc, family: FAM_OP });
        var W = gB.x1 + 48, H = yPie + 40;
        var h = figura(body, W, H, 'Starting matrix and transformed matrix with their determinants',
          'On the left, the determinant of departure; on the right, that which remains after the ' +
          'transformations applied.');

        /* --- avisos del último intento --- */
        h += avisos(avs);

        /* --- la propiedad usada en el último paso --- */
        if (ultima) {
          h += propBox(ultima.prop.titulo,
            parrafo(ultima.desc + ' According to this property, ' +
              frasesEfecto(ultima, pasos[pasos.length - 1].antes, pasos[pasos.length - 1].despues)) +
            KD(ultima.prop.tex) +
            parrafo(ultima.prop.enun));
        } else {
          h += pista('You have not yet applied any transformations: choose one in the drop-down, ' +
            'adjust the lines and press <b> Apply transformation </b>. Try to Exchange First ' +
            'two rows and look at the sign of the determiner.');
        }

        /* --- tabla con la cadena completa --- */
        if (filas.length) {
          h += titulillo('Chain of transformations applied');
          h += S.tabla(['paso', 'operation', 'propiedad', 'determinante', 'efecto'], filas);
          h += KD(acumTex.join('\\ ,\\quad '));
        }

        /* --- comprobación numérica exacta --- */
        h += titulillo('Numerical check');
        var cuentas = [];
        cuentas.push('det(A) = <b>' + nt(d0) + '</b>');
        cuentas.push('det(A\u2032) = <b>' + nt(dF) + '</b>');
        if (!cero(d0)) cuentas.push('det(A\u2032) : det(A) = <b>' + nt(dF.entre(d0)) + '</b>');
        cuentas.push('orden = <b>' + n + '</b>');
        h += S.kvs(cuentas);

        var factorTeorico = F1();
        pasos.forEach(function (p) {
          if (p.op.efecto === 'signo') factorTeorico = factorTeorico.por(new Frac(-1));
          else if (p.op.efecto === 'factor') factorTeorico = factorTeorico.por(p.op.factor);
          else if (p.op.efecto === 'cero') factorTeorico = F0();
        });
        var previsto = d0.por(factorTeorico);
        h += parrafo(igF(previsto, dF)
          ? S.badge('the properties are right', 'si') + ' The effects of the ' +
            pasos.length + ' transformation' + (pasos.length === 1 ? '' : 'es') + 'The Determinant ' +
            'should be multiplied by ' + K(FT(factorTeorico)) + 'I mean ' +
            K(FT(d0) + '\\cdot' + FT(factorTeorico) + '=' + FT(previsto)) + 'and the direct calculation of the ' +
            'determinant of ' + K('A\'') + ' give exactly ' + K(FT(dF)) + '. ' +
            'Properties are not a trick: they are an exact shortcut.'
          : S.badge('attention', 'info') + ' The chain of properties provided ' + K(FT(previsto)) +
            ' and the direct calculation gives ' + K(FT(dF)) + '. Review the history: some transformation ' +
            'the determinant has been annulled and from there the value can no longer be recovered.');

        /* --- recordatorio de las tres reglas --- */
        h += titulillo('The three rules you should always keep in mind');
        h += S.tabla(['operation', 'effect on the Determinant', 'propiedad'], [
          [K('L_i \\leftrightarrow L_j'), 'change of <b>sign</b>', 'propiedad 3'],
          [K('L_i \\to k\\,L_i'), 'is <b> multiplied by ' + K('k') + '</b>', 'propiedad 5'],
          [K('L_i \\to L_i + k\\,L_j'), '<b>does not change</b>', 'propiedad 9']
        ]);
        h += parrafo('And the two that cancel: a line of zeros (property 2) and a line that is ' +
          'linear combination of the others (property 8), in particular two equal lines or ' +
          'proportional (properties 4 and 6).');
        return h;
      }));
  };

  /* ==================================================================
     3 · applet «triangular» · triangulares, diagonales y triangulación
     ================================================================== */

  /* Nombre de la matriz según su forma. */
  function formaDe(A) {
    var sup = S.esTriangularSup(A), inf = S.esTriangularInf(A);
    if (S.esIdentidad(A)) return { clave: 'identidad', nombre: 'the Identity Matrix', tri: true };
    if (sup && inf && S.esEscalar(A)) return { clave: 'escalar', nombre: 'a Scalar Matrix', tri: true };
    if (sup && inf) return { clave: 'diagonal', nombre: 'a Diagonal Matrix', tri: true };
    if (sup) return { clave: 'superior', nombre: 'a top triangular matrix', tri: true };
    if (inf) return { clave: 'inferior', nombre: 'a lower triangular matrix', tri: true };
    return { clave: 'ninguna', nombre: 'a matrix that is not triangular', tri: false };
  }

  /* Triangulación por Gauss usando SOLO Fi → Fi + k·Fj (que no cambia el
     determinante) y, si hace falta, intercambios de filas (que le cambian
     el signo y quedan anotados). Aritmética exacta. */
  function triangula(A) {
    var M = A.copia(), n = M.f, pasos = [], signo = 1, i, j, r, k;
    for (j = 0; j < n - 1; j++) {
      if (cero(M.a[j][j])) {
        r = -1;
        for (i = j + 1; i < n; i++) { if (!cero(M.a[i][j])) { r = i; break; } }
        if (r < 0) continue;                 /* toda la columna es 0 por debajo */
        M = cambiaLineas(M, 'fila', j, r);
        signo = -signo;
        pasos.push({
          txt: 'F' + sub(j + 1) + ' \u2194 F' + sub(r + 1),
          tex: 'F_{' + (j + 1) + '} \\leftrightarrow F_{' + (r + 1) + '}',
          desc: 'The Pivot of the Column ' + (j + 1) + ' was 0, so we swapped the row ' +
            (j + 1) + ' with the row ' + (r + 1) + '. This exchange <b> changes the sign</b> of the ' +
            'that’s why it’s important, and that’s why it’s recorded.',
          matriz: M, cambiaSigno: true
        });
      }
      for (i = j + 1; i < n; i++) {
        if (cero(M.a[i][j])) continue;
        k = M.a[i][j].entre(M.a[j][j]).opuesto();
        M = ponLinea(M, 'fila', i, sumaV(lineaDe(M, 'fila', i), porK(lineaDe(M, 'fila', j), k)));
        pasos.push({
          txt: 'F' + sub(i + 1) + ' \u2192 F' + sub(i + 1) + ' + ' + pt(k) + ' \u00b7 F' + sub(j + 1),
          tex: 'F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '} + ' + S.parNegTex(FT(k)) +
            'F_{' + (j + 1) + '}',
          desc: 'We make a zero in the row ' + (i + 1) + ' of the column ' + (j + 1) +
            ' adding it ' + nt(k) + ' sometimes the row ' + (j + 1) + '. The Determinant <b>does not change</b>.',
          matriz: M, cambiaSigno: false
        });
      }
    }
    var diag = [];
    for (i = 0; i < n; i++) diag.push(M.a[i][i]);
    var prod = prodDe(diag);
    return {
      matriz: M, pasos: pasos, signo: signo, diagonal: diag, producto: prod,
      total: signo < 0 ? prod.opuesto() : prod
    };
  }

  R.triangular = function (node) {
    return S.shell(node, 'Determinant of a triangular matrix',
      'The determinant of a matrix <b>triangular</b> (the diagonal is the <b>product of the elements ' +
      'of the main diagonal</b>. ' + EJEMPLO + ' The applet recognizes if what you have written is ' +
      'upper triangular, lower triangular, diagonal, scalar or identity, and highlights the ' +
      'diagonal in the figure. If you choose <b>Triangular step by step</b>, take whatever matrix and ' +
      'becomes triangular using only ' + K('F_i \\to F_i + k\\,F_j') + ', that <b>does not change</b> the ' +
      'determinant: you will see how the value is maintained until in the end it is enough to multiply the value ' +
      'diagonal. Copyable example of triangular matrix: <code>2 5 1; 0 3 4; 0 0 -1</code>.',
      [
        {
          id: 'A', label: 'Square Matrix', type: 'textarea', rows: 4,
          value: '2 5 1; 0 3 4; 0 0 -1', ancho: '260px'
        },
        {
          id: 'modo', label: 'What I want to see', type: 'select', value: 'detectar', ancho: '20rem',
          options: [
            { value: 'detectar', label: 'Analyze the matrix as it is' },
            { value: 'triangular', label: 'Triangular step by step' }
          ]
        },
        chips([
          {
            txt: 'Triangular top', tip: 'Zeros below the diagonal',
            set: { A: '2 5 1; 0 3 4; 0 0 -1', modo: 'detectar' }
          },
          {
            txt: 'Lower Triangular', tip: 'Zeros above the diagonal',
            set: { A: '3 0 0; -2 4 0; 1 5 2', modo: 'detectar' }
          },
          {
            txt: 'Diagonal', tip: 'There is only main diagonal',
            set: { A: '4 0 0; 0 -3 0; 0 0 5', modo: 'detectar' }
          },
          {
            txt: 'Scale 3·I', tip: 'All diagonal elements are equal',
            set: { A: '3 0 0; 0 3 0; 0 0 3', modo: 'detectar' }
          },
          {
            txt: 'Identity', tip: 'The determinant of identity is 1',
            set: { A: '1 0 0; 0 1 0; 0 0 1', modo: 'detectar' }
          },
          {
            txt: 'A zero on the diagonal', tip: 'It takes a zero on the diagonal to override the determinant',
            set: { A: '2 7 1; 0 0 4; 0 0 -5', modo: 'detectar' }
          },
          {
            txt: 'Triangular step by step', tip: 'Any matrix becomes triangular',
            set: { A: '2 1 3; 4 5 6; 1 0 8', modo: 'triangular' }
          },
          {
            txt: 'Triangular one 4×4', tip: 'The method works in any order',
            set: { A: '1 2 0 1; 3 1 2 0; 0 4 1 2; 2 0 3 1', modo: 'triangular' }
          },
          {
            txt: 'Pivot null', tip: 'You have to exchange two rows: the sign changes',
            set: { A: '0 2 1; 3 1 4; 1 5 2', modo: 'triangular' }
          },
          {
            txt: 'Triangular 5×5', tip: 'A big determinant that comes out at a glance',
            set: { A: '2 1 3 4 5; 0 3 1 2 6; 0 0 -1 7 1; 0 0 0 2 3; 0 0 0 0 4', modo: 'detectar' }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'the Matrix', 5);
        var n = A.f, i;
        var forma = formaDe(A);
        var dA = det(A);
        var diag = [];
        for (i = 0; i < n; i++) diag.push(A.a[i][i]);
        var prodDiag = prodDe(diag);

        /* --- figura con la diagonal resaltada --- */
        var cw = anchoCelda(n + 2);
        var y0 = 128;
        var g = dibujaMat(48, y0, A, {
          cw: cw, det: true,
          rotulo: 'order matrix ' + n + ' \u00b7 ' + forma.nombre,
          rotuloCol: forma.tri ? COL.verde : COL.gris,
          fill: function (r, c) {
            if (r === c) return HI.diag;
            if (forma.clave === 'superior' && r > c) return HI.suave;
            if (forma.clave === 'inferior' && r < c) return HI.suave;
            if (forma.tri && forma.clave !== 'superior' && forma.clave !== 'inferior' && r !== c) return HI.suave;
            return null;
          }
        });
        var body = '';
        body += S.txt(40, 48, 'The main diagonal rules: in a triangular matrix the determinant is its product',
          { size: 19, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, forma.tri
          ? 'This matrix is ' + forma.nombre + '.'
          : 'This matrix is not triangular: there are non-zero elements on both sides of the diagonal.',
          { size: 17, weight: '600', anchor: 'start', fill: forma.tri ? COL.verde : COL.rojo });
        body += g.svg;
        body += S.line(g.cx(0) - cw / 2 + 8, g.cy(0) - 22, g.cx(n - 1) + cw / 2 - 8, g.cy(n - 1) + 22,
          COL.naranja, 3, '8 6');
        var xTxt = g.x1 + 40;
        body += S.txt(xTxt, g.cy(0) + 6, 'main diagonal:',
          { size: 18, weight: '700', anchor: 'start', fill: COL.naranja });
        body += S.txt(xTxt, g.cy(0) + 36, prodTxt(diag) + ' = ' + nt(prodDiag),
          { size: 22, weight: '700', anchor: 'start', fill: COL.texto, family: FAM_OP });
        body += S.txt(xTxt, g.cy(0) + 72, forma.tri
          ? 'det(A) = ' + nt(dA) + '     just the product of the diagonal'
          : 'det(A) = ' + nt(dA) + '  ≠ el product of the diagonal (' + nt(prodDiag) + ')',
          { size: 20, weight: '700', anchor: 'start', fill: forma.tri ? COL.verde : COL.rojo, family: FAM_OP });
        var W = Math.max(g.x1 + 48, xTxt + 520), H = g.y1 + 80;
        var h = figura(body, W, H, 'Main diagonal of the matrix and its product',
          'The main diagonal goes from the upper left to the lower right corner: these are the ' +
          'elements ' + K('a_{ii}') + '.');

        /* --- lectura de lo detectado --- */
        h += S.kvs([
          'orden = <b>' + n + '</b>',
          'forma = <b>' + forma.nombre + '</b>',
          'product of the diagonal = <b>' + nt(prodDiag) + '</b>',
          'det(A) = <b>' + nt(dA) + '</b>'
        ]);

        if (forma.tri) {
          h += propBox('Property 11 · determinant of a triangular matrix',
            parrafo('As the matrix is ' + forma.nombre + 'The determinant is directly the ' +
              'product of the elements of the main diagonal, without developing anything:') +
            KD(S.detTex(A) + '=' + prodTex(diag) + '=' + FT(prodDiag)) +
            parrafo(cero(prodDiag)
              ? 'Here is a <b>zero on the diagonal</b>, and a single zero suffices for the entire product to be ' +
                '0: The determinant is null and the matrix is singular.'
              : 'Therefore it is necessary to use triangles before calculating: as soon as the matrix is ' +
                'triangular, the determinant comes out at a glance.'));
          if (forma.clave === 'identidad') {
            h += parrafo(S.badge('special Case', 'si') + ' The identity has some on the entire diagonal, ' +
              'so ' + K('\\left|I_{' + n + '}\\right| = 1') + '. It is the easiest determinant of the subject.');
          } else if (forma.clave === 'escalar') {
            h += parrafo(S.badge('scalar matrix', 'info') + ' A scalar matrix is ' + K('k\\cdot I') +
              'and its determinant is ' + K('k^{' + n + '}') + ' because there is ' + n + ' equal factors in the ' +
              'diagonal: here ' + K(FT(A.a[0][0]) + '^{' + n + '} = ' + FT(prodDiag)) + '. ' +
              'This is the particular case of ' + K('\\left|kA\\right| = k^{n}\\left|A\\right|') + '.');
          }
        } else {
          h += parrafo(S.badge('it is not triangular yet', 'no') + ' The product of the diagonal is ' +
            K(FT(prodDiag)) + ' the Determinant is ' + K(FT(dA)) + ': <b> do not match</b>. ' +
            'Multiplying the diagonal is only valid when the matrix is already triangular. ' +
            'Choose <b>Triangular step by step</b> to bring it into that shape without changing the determinant.');
        }

        /* --- triangulación paso a paso --- */
        if (v.modo === 'triangular') {
          var T = triangula(A);
          h += titulillo('Step by step triangulation');
          h += parrafo('Only two operations are used: ' + K('F_i \\to F_i + k\\,F_j') + ', which <b>no ' +
            'alters</b> the determinant, and, when the pivot is 0, an exchange of rows, which ' +
            '<b>change the sign</b> and it is recorded.');
          if (!T.pasos.length) {
            h += pista('No operation was needed: the matrix was already triangular superior.');
          }
          /* Los pasos se numeran DESDE 1, igual que las líneas y que el
              resto del tema: el paso 1 es la matriz de partida. */
          h += S.paso('1', '<p>' + S.texifica('Starting matrix, with ' +
            K('\\det(A) = ' + FT(dA)) + '.') + '</p>' + KD(S.detTex(A)), 'detb-paso0');
          var dPaso = dA, signoAcum = 1;
          T.pasos.forEach(function (p, q) {
            if (p.cambiaSigno) signoAcum = -signoAcum;
            var dAhora = det(p.matriz);
            h += S.paso(String(q + 2),
              '<p>' + S.texifica(p.desc) + '</p>' + KD(p.tex) + KD(S.detTex(p.matriz)) +
              '<p>' + S.texifica('Determinant now: ' + K(FT(dAhora)) +
                (igF(dAhora, dPaso) ? ' <b> The same as before </b>.'
                  : '    has changed sign with respect to ' + K(FT(dPaso)) + '.')) + '</p>',
              p.cambiaSigno ? 'detb-ko' : 'detb-ok');
            dPaso = dAhora;
          });
          var dFin = prodDe(T.diagonal);
          h += titulillo('And here it is: the diagonal is multiplied');
          h += KD(S.detTex(T.matriz) + '=' + prodTex(T.diagonal) + '=' + FT(dFin));
          h += parrafo(T.signo < 0
            ? 'There have been an odd number of row swaps, so <b> you have to change the ' +
              'sign</b> at the end: ' + K('\\det(A) = -\\left(' + FT(dFin) + '\\right) = ' + FT(T.total)) + '.'
            : 'There have been no sign changes, so the determinant of the triangular matrix is ' +
              'directly from the starting matrix: ' + K('\\det(A) = ' + FT(T.total)) + '.');
          h += parrafo(igF(T.total, dA)
            ? S.badge('comprobado', 'si') + ' The value obtained by triangulating, ' + K(FT(T.total)) +
              ', exactly matches the directly calculated determinant, ' + K(FT(dA)) + '.'
            : S.badge('attention', 'no') + ' The two paths do not coincide: check the steps.');
          h += S.tabla(['paso', 'operation', 'Does the determinant change?'],
            [['1', 'starting matrix', S.badge('initial value', 'info')]].concat(
              T.pasos.map(function (p, q) {
                return [String(q + 2), K(p.tex),
                  p.cambiaSigno ? S.badge('yes: change of sign', 'no') : S.badge('no', 'si')];
              })));
        }

        h += parrafo(S.badge('for the examination', 'info') + ' Two ideas to take away: the determinant of ' +
          'a triangular is the product of the diagonal, and a triangular matrix with ' +
          K('F_i \\to F_i + k\\,F_j') + ' is free, because that operation does not touch the determinant. ' +
          'Together, they convert any determinant into a multiplication.');
        return h;
      }));
  };

  /* ==================================================================
     4 · applet «productoDet» · |A·B| = |A|·|B|
     ================================================================== */
  R.productoDet = function (node) {
    return S.shell(node, 'The Determinant of a Product',
      'Write <b> two square matrices of the same order</b>, by rows and separating the rows with “;”: ' +
      'for example ' + K('A') + ' = <code>2 1; 3 4</code> y ' + K('B') + ' = <code>1 0; -2 5</code>. ' +
      'They are also valid fractions (<code>1/2 3; 0 -2</code>) and decimals with comma (<code>0.5 1; 2 3</code>). ' +
      'The applet calculates ' + K('A\\cdot B') + ' and compare ' + K('\\left|A\\cdot B\\right|') + ' with ' +
      K('\\left|A\\right|\\cdot\\left|B\\right|') + ': exit <b>always</b> equals. And just below it does ' +
      'the same test with the <b>sum</b>, where equality <b>fails</b>: ' +
      K('\\left|A + B\\right| \\ne \\left|A\\right| + \\left|B\\right|') + '.',
      [
        { id: 'A', label: 'Matrix A', type: 'textarea', rows: 3, value: '2 1; 3 4', ancho: '220px' },
        { id: 'B', label: 'Matrix B', type: 'textarea', rows: 3, value: '1 0; -2 5', ancho: '220px' },
        chips([
          { txt: 'Two matrices 2×2', tip: 'The basic case', set: { A: '2 1; 3 4', B: '1 0; -2 5' } },
          { txt: 'Two matrices 3×3', tip: 'The property is worth in any order',
            set: { A: '1 2 0; 3 -1 2; 0 4 1', B: '2 0 1; 1 3 -1; 0 2 2' } },
          { txt: 'B singular', tip: 'Si |B| = 0, the product also has determinant 0',
            set: { A: '2 1; 3 4', B: '2 4; 1 2' } },
          { txt: 'B = identidad', tip: 'Multiplying by identity does not change anything',
            set: { A: '2 1 3; 0 4 1; 5 2 6', B: '1 0 0; 0 1 0; 0 0 1' } },
          { txt: 'B = inversa a \'s', tip: 'The product is the identity and the determinants are inverse',
            set: { A: '2 1; 3 4', B: '4/5 -1/5; -3/5 2/5' } },
          { txt: 'Counterexample of the sum', tip: 'Here you can clearly see that |A + B| is not |A| + |B|',
            set: { A: '1 0; 0 1', B: '1 0; 0 1' } },
          { txt: 'With fractions', tip: 'Accurate arithmetic', set: { A: '1/2 1/3; 2 -1', B: '3 1/4; 1/5 2' } },
          { txt: 'Random matrices 3×3', tip: 'Check it with new matrices', set: {},
            extra: function (ctl) {
              ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -4, max: 5 }));
              ctl.B.value = S.matTxt(S.matAleatoria(3, 3, { min: -4, max: 5 }));
            } }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'the A matrix', 4);
        var B = leeCuad(v.B, 'the B matrix', 4);
        if (A.f !== B.f) {
          throw Error('The matrix A is of order ' + A.f + ' and the matrix B is of order ' + B.f +
            '. To be able to multiply them and compare their determinants they have to be of the same order: ' +
            'write both with ' + A.f + ' rows and ' + A.f + ' columns.');
        }
        var n = A.f;
        var AB = S.matProd(A, B);
        var dA = det(A), dB = det(B), dAB = det(AB);
        var producto = dA.por(dB);

        /* --- figura: A · B = A·B, con los tres determinantes al pie --- */
        var cw = anchoCelda(3 * n + 3);
        var y0 = 128;
        var gA = dibujaMat(46, y0, A, { cw: cw, det: true, rotulo: 'A', pie: 'det(A) = ' + nt(dA) });
        var xB = gA.x1 + 74;
        var gB = dibujaMat(xB, y0, B, { cw: cw, det: true, rotulo: 'B', pie: 'det(B) = ' + nt(dB) });
        var xC = gB.x1 + 78;
        var gC = dibujaMat(xC, y0, AB, {
          cw: cw, det: true, rotulo: 'A \u00b7 B', rotuloCol: COL.rojo,
          pie: 'det(A \u00b7 B) = ' + nt(dAB), pieCol: COL.rojo
        });
        var body = '';
        body += S.txt(40, 48, 'The determinant of a product is the product of the determinants',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, 'Two square matrices of order ' + n +
          ': first multiply the matrices and then calculate a single determinant',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + gB.svg + gC.svg;
        var yMed = y0 + gA.H / 2;
        body += operador((gA.x1 + xB) / 2, yMed, '\u00b7');
        body += operador((gB.x1 + xC) / 2, yMed, '=');
        var yPie = y0 + gA.H + 96;
        body += S.txt(40, yPie, 'det(A) \u00b7 det(B) = ' + pt(dA) + ' \u00b7 ' + pt(dB) + ' = ' + nt(producto),
          { size: 22, weight: '700', anchor: 'start', fill: COL.verde, family: FAM_OP });
        body += S.txt(40, yPie + 34, 'det(A \u00b7 B) = ' + nt(dAB) +
          (igF(dAB, producto) ? '   \u2192 coinciden' : '   → DO NOT match'),
          { size: 22, weight: '700', anchor: 'start', fill: igF(dAB, producto) ? COL.verde : COL.rojo,
            family: FAM_OP });
        var W = gC.x1 + 46, H = yPie + 60;
        var h = figura(body, W, H, 'Product of two matrices and their three determinants',
          'The three determinants of the figure: that of ' + K('A') + ', that of ' + K('B') + ' and the ' +
          'producto ' + K('A\\cdot B') + '.');

        h += propBox('Property 10 · determinant of a product',
          KD('\\left|A\\cdot B\\right| = \\left|A\\right|\\cdot\\left|B\\right|') +
          parrafo('With these two matrices:') +
          KD('\\left|A\\cdot B\\right| = ' + FT(dAB) + '\\qquad ' +
            '\\left|A\\right|\\cdot\\left|B\\right| = ' + FT(dA) + '\\cdot' + FT(dB) + ' = ' + FT(producto)) +
          parrafo(igF(dAB, producto)
            ? S.badge('the property is fulfilled', 'si') + ' The two paths give ' + K(FT(dAB)) +
              '. Look at the savings: calculate ' + K('A\\cdot B') + ' cuesta ' + (n * n * n) +
              ' products and then a determinant of order ' + n + '; instead ' +
              K('\\left|A\\right|\\cdot\\left|B\\right|') + ' there are two determinants and one multiplication.'
            : S.badge('review the data', 'no') + ' These numbers do not match, which can only ' +
              'this happens if the matrices are not squares of the same order.'));

        h += titulillo('The three beads, side by side');
        h += S.tabla(['what is calculated', 'matriz', 'determinante'], [
          [K('A'), KD(S.matTex(A)), K(FT(dA))],
          [K('B'), KD(S.matTex(B)), K(FT(dB))],
          [K('A\\cdot B'), KD(S.matTex(AB)), K(FT(dAB))]
        ]);

        /* --- consecuencias --- */
        var cons = [];
        if (cero(dA) || cero(dB)) {
          cons.push('As ' + (cero(dA) ? K('\\left|A\\right| = 0') : K('\\left|B\\right| = 0')) +
            ', the product has determinant 0 without needing to calculate it: it suffices that <b>one</b> ' +
            'factors is unique for the product to be.');
        }
        if (S.esIdentidad(AB)) {
          cons.push('The product has given the <b>identity</b>, so ' +
            K('\\left|A\\right|\\cdot\\left|B\\right| = 1') + ': ' + K('B') + ' is the inverse of ' +
            K('A') + ' and their determinants are inverse of each other.');
        }
        if (!cero(dA) && !cero(dB)) {
          cons.push('Neither determinant is 0, so the two matrices are <b>regular</b> ' +
            'and your product also: ' + K('\\left|A\\cdot B\\right| = ' + FT(dAB) + ' \\ne 0') + '.');
        }
        cons.push('This property also comes out ' + K('\\left|A^{n}\\right| = \\left|A\\right|^{n}') +
          ' when the inverse exists, ' +
          K('\\left|A^{-1}\\right| = \\dfrac{1}{\\left|A\\right|}') + '.');
        h += titulillo('What follows from here');
        h += '<ul class="detb-avisos"><li>' + cons.join('</li><li>') + '</li></ul>';

        /* --- el contraejemplo de la suma --- */
        var SU = S.matSuma(A, B);
        var dSU = det(SU), sumaDets = dA.mas(dB);
        var cw2 = anchoCelda(3 * n + 3);
        var y2 = 118;
        var hA = dibujaMat(46, y2, A, { cw: cw2, det: true, rotulo: 'A', pie: 'det(A) = ' + nt(dA) });
        var xb2 = hA.x1 + 74;
        var hB = dibujaMat(xb2, y2, B, { cw: cw2, det: true, rotulo: 'B', pie: 'det(B) = ' + nt(dB) });
        var xc2 = hB.x1 + 78;
        var hC = dibujaMat(xc2, y2, SU, {
          cw: cw2, det: true, rotulo: 'A + B', rotuloCol: COL.rojo,
          pie: 'det(A + B) = ' + nt(dSU), pieCol: COL.rojo,
          fill: function () { return HI.aviso; }
        });
        var b2 = '';
        b2 += S.txt(40, 46, 'And now the catch: with the SUMA it doesn’t work',
          { size: 20, weight: '700', anchor: 'start', fill: COL.rojo });
        b2 += hA.svg + hB.svg + hC.svg;
        var yM2 = y2 + hA.H / 2;
        b2 += operador((hA.x1 + xb2) / 2, yM2, '+');
        b2 += operador((hB.x1 + xc2) / 2, yM2, '=');
        var yP2 = y2 + hA.H + 96;
        b2 += S.txt(40, yP2, 'det(A) + det(B) = ' + nt(dA) + ' + ' + pt(dB) + ' = ' + nt(sumaDets),
          { size: 22, weight: '700', anchor: 'start', fill: COL.gris, family: FAM_OP });
        b2 += S.txt(40, yP2 + 34, 'det(A + B) = ' + nt(dSU) + '   ' +
          (igF(dSU, sumaDets) ? '≈ here they coincide by chance' : '\u2260 ' + nt(sumaDets)),
          { size: 22, weight: '700', anchor: 'start',
            fill: igF(dSU, sumaDets) ? COL.naranja : COL.rojo, family: FAM_OP });
        h += titulillo('Counterexample: the determinant of a sum');
        h += figura(b2, hC.x1 + 46, yP2 + 60, 'The sum of two matrices and their determinants',
          'We must first add the matrices and then calculate a single determinant: ' +
          'the result does not have to be the sum of the two determinants.');
        h += (igF(dSU, sumaDets)
          ? mal('<b>Watch this case.</b> With these two concrete matrices has come out ' +
              K('\\left|A + B\\right| = \\left|A\\right| + \\left|B\\right| = ' + FT(dSU)) +
              ', but it\'s a <b>coincidence</b>, not a property. Change any number of ' +
              K('B') + ' and you will see that equality is broken instantly.')
          : mal('<b>' + K('\\left|A + B\\right| \\ne \\left|A\\right| + \\left|B\\right|') + '.</b> ' +
              'Here ' + K('\\left|A + B\\right| = ' + FT(dSU)) + ' while ' +
              K('\\left|A\\right| + \\left|B\\right| = ' + FT(sumaDets)) + '. There is no property ' +
              'the sum of the sums is the sum of the sums ' +
              'the most repeated error in the subject.'));
        h += parrafo('What does exist is the <b>hotel 7</b>, it looks like it but says something else: yes ' +
          '<b>a single line</b> of the matrix is the sum of two additions and <b>the rest of the matrix is ' +
          'repeats the same</b>, then the determinant splits in two. You can see that in the applet ' +
          'next, and it\'s not the same as adding two integer matrices.');
        return h;
      }));
  };

  /* ==================================================================
     5 · applet «sumaNoSuma» · descomposición de una línea en suma
     ================================================================== */
  R.sumaNoSuma = function (node) {
    return S.shell(node, 'A line that is the sum of two',
      'The <b>hotel 7</b> if a line of a determinant is <b>sum of two sums</b>, ' +
      'the determinant is part of the <b>the sum of two determinants</b> that only differ in that ' +
      'line. ' + EJEMPLO + ' Choose if you share one <b>row</b> or one <b>column</b>, their number (if ' +
      'account <b>from 1</b>) and writes the <b>first Summing</b> as a list of separate numbers ' +
      'by spaces: for example, for row 2 of <code>3 1 2; 5 4 7; 1 0 6</code> you can type ' +
      '<code>2 1 3</code>, and the second sum is calculated only (<code>3 3 4</code>). ' +
      'Support negatives, decimals with commas and fractions.',
      [
        {
          id: 'A', label: 'Square Matrix', type: 'textarea', rows: 4,
          value: '3 1 2; 5 4 7; 1 0 6', ancho: '250px'
        },
        {
          id: 'tipo', label: 'Line to be distributed', type: 'select', value: 'fila', ancho: '11rem',
          options: [{ value: 'fila', label: 'a row' }, { value: 'columna', label: 'a Column' }]
        },
        { id: 'i', label: 'Line number', type: 'number', min: 1, max: 4, value: 2, ancho: '9rem' },
        {
          id: 'u', label: 'First Summing', type: 'text', value: '2 1 3', ancho: '15rem',
          place: '2 1 3'
        },
        chips([
          { txt: 'Split row 2', tip: 'F₂ = (2 1 3) + (3 3 4)',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 2, u: '2 1 3' } },
          { txt: 'Split column 1', tip: 'The property is worth the same for columns',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'columna', i: 1, u: '1 2 0' } },
          { txt: 'Dealing with zeros', tip: 'A summing with zeros leaves a very easy determinant',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 2, u: '5 0 0' } },
          { txt: 'Dealing with negatives', tip: 'Negative summands are allowed',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 3, u: '-1 2 4' } },
          { txt: 'One of the pieces is cancelled', tip: 'The first addition repeats another row: that determinant is 0',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 2, u: '3 1 2' } },
          { txt: 'Matrix 2×2', tip: 'The smallest possible case',
            set: { A: '4 7; 2 5', tipo: 'fila', i: 1, u: '1 3' } },
          { txt: 'Matrix 4×4', tip: 'The property does not depend on the order',
            set: { A: '2 1 0 3; 1 4 2 1; 0 2 5 1; 3 1 1 2', tipo: 'fila', i: 3, u: '0 1 2 0' } },
          { txt: 'With fractions', tip: 'Precise distribution with fractions',
            set: { A: '1/2 3 1; 2 1 4; 0 5 2', tipo: 'fila', i: 1, u: '1/4 1 0' } }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'the Matrix', 4);
        var n = A.f;
        var tipo = v.tipo === 'columna' ? 'columna' : 'fila';
        var i = leeIndice(v.i, n, tipo === 'fila' ? 'fila' : 'columna');
        var linea = lineaDe(A, tipo, i);

        var crudo = String(v.u === undefined ? '' : v.u).trim();
        if (crudo === '') {
          throw Error('The first addition is missing: write ' + n + ' numbers separated by spaces, ' +
            'for example ' + linea.map(function () { return '1'; }).join(' ') + '.');
        }
        var trozos = crudo.replace(/[;,\t]+/g, ' ').split(/\s+/).filter(function (t) { return t !== ''; });
        /* las comas son separador decimal en castellano: si el alumno ha escrito
           «0,5 1 2» hay que releerlo con el analizador de la capa */
        if (/\d,\d/.test(crudo)) {
          trozos = crudo.trim().split(/\s+/).filter(function (t) { return t !== ''; });
        }
        if (trozos.length !== n) {
          throw Error('The first addition must have ' + n + ' numbers (one for each element of the ' +
            nombreLinea(tipo, i + 1) + ') and you have written ' + trozos.length + '. ' +
            'Separate them with spaces, for example ' + linea.map(function () { return '1'; }).join(' ') + '.');
        }
        var u = trozos.map(function (t) { return FR(t); });
        var w = linea.map(function (x, q) { return x.menos(u[q]); });

        var A1 = ponLinea(A, tipo, i, u);
        var A2 = ponLinea(A, tipo, i, w);
        var dA = det(A), d1 = det(A1), d2 = det(A2);
        var suma = d1.mas(d2);

        /* --- figura: los tres determinantes en fila con + y = --- */
        var cw = anchoCelda(3 * n + 3);
        var y0 = 138;
        var gA = dibujaCeldas(46, y0, n, n, function (r, c) {
          return nt(A.a[r][c]);
        }, {
          cw: cw, ch: 66, det: true, rotulo: 'determinant of departure',
          fill: resaltaLinea(tipo, i, HI.celda),
          sub: function (r, c) {
            var dentro = (tipo === 'fila' && r === i) || (tipo === 'columna' && c === i);
            if (!dentro) return null;
            var q = tipo === 'fila' ? c : r;
            return nt(u[q]) + ' + ' + pt(w[q]);
          },
          pie: 'vale ' + nt(dA)
        });
        var x1 = gA.x1 + 76;
        var g1 = dibujaCeldas(x1, y0, n, n, function (r, c) { return nt(A1.a[r][c]); }, {
          cw: cw, ch: 66, det: true, rotulo: 'first adding on the line', rotuloCol: COL.verde,
          fill: resaltaLinea(tipo, i, HI.ok), pie: 'vale ' + nt(d1), pieCol: COL.verde
        });
        var x2 = g1.x1 + 76;
        var g2 = dibujaCeldas(x2, y0, n, n, function (r, c) { return nt(A2.a[r][c]); }, {
          cw: cw, ch: 66, det: true, rotulo: 'adding to the line', rotuloCol: COL.morado,
          fill: resaltaLinea(tipo, i, HI.fila), pie: 'vale ' + nt(d2), pieCol: COL.morado
        });
        var body = '';
        body += S.txt(40, 48, 'A determinant with a split line is divided into two determinants',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 80, 'It is distributed ' + nombreLinea(tipo, i + 1) +
          '; the other lines are copied as in the two determinants',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + g1.svg + g2.svg;
        var yMed = y0 + gA.H / 2;
        body += operador((gA.x1 + x1) / 2, yMed, '=');
        body += operador((g1.x1 + x2) / 2, yMed, '+');
        var yPie = y0 + gA.H + 96;
        body += S.txt(40, yPie, nt(dA) + ' = ' + nt(d1) + ' + ' + pt(d2) + ' = ' + nt(suma) +
          (igF(dA, suma) ? '   ✓ is met' : '   \u2717'),
          { size: 24, weight: '700', anchor: 'start',
            fill: igF(dA, suma) ? COL.verde : COL.rojo, family: FAM_OP });
        var W = g2.x1 + 46, H = yPie + 60;
        var h = figura(body, W, H, 'The three determinants of decomposition',
          'The one on the left is the starting point; the other two differ from it only in the ' +
          nombreLinea(tipo, i + 1) + '.');

        h += propBox('Property 7 · a line sum of two commands',
          KD('\\det(A) = \\det(A_1) + \\det(A_2)') +
          parrafo('We have distributed the ' + nombreLinea(tipo, i + 1) + ' like this:') +
          KD(linTex(tipo, i + 1) + ' = \\left(' + u.map(function (f) { return FT(f); }).join(',\\ ') +
            '\\right) + \\left(' + w.map(function (f) { return FT(f); }).join(',\\ ') + '\\right)') +
          parrafo('The rest of the matrix <b> is not touched</b>: the two new determinants are copies ' +
            'they are exact from the starting line and only change on that line. That\'s why the sum works.'));

        h += KD(S.detTex(A) + '=' + S.detTex(A1) + '+' + S.detTex(A2));
        h += titulillo('Numerical check');
        h += S.tabla(['determinante', 'valor'], [
          ['the starting line ' + K('\\det(A)'), K(FT(dA))],
          ['with the first addition ' + K('\\det(A_1)'), K(FT(d1))],
          ['with the second adding ' + K('\\det(A_2)'), K(FT(d2))],
          [K('\\det(A_1) + \\det(A_2)'), K(FT(suma))]
        ]);
        h += (igF(dA, suma)
          ? bien('<b>Equality is fulfilled exactly:</b> ' +
              K('\\det(A) = ' + FT(dA) + ' = ' + FT(d1) + ' + \\left(' + FT(d2) + '\\right) = ' + FT(suma)) +
              '. And it is no coincidence: it always happens, with any distribution of any line.')
          : mal('Something doesn\'t add up in the cast; check out the first addition.'));

        if (cero(d1) || cero(d2)) {
          h += parrafo(S.badge('distribution ready', 'si') + ' One of the two determinants has come out <b>0</b>, ' +
            'so all the value is concentrated on the other. That\'s exactly the smart use of ' +
            'property: divide a line so that one of the pieces repeats another line (i.e ' +
            'it is proportional to it) and annuls.');
        } else {
          h += pista('Try splitting the line so that one of the summations is <b> proportional to ' +
            'another line</b> of the matrix: that determinant will be worth 0 and you will save half of the work.');
        }

        /* --- el contraste con |A + B| --- */
        var SU = S.matSuma(A1, A2);
        var dSU = det(SU);
        h += titulillo('This is not the same as adding two matrices');
        h += parrafo('If instead of dividing <b>a single line</b> sum the two matrices ' +
          K('A_1') + ' and ' + K('A_2') + ' <b>whole</b>, there is a different matrix, because all ' +
          'other lines are also added to themselves and duplicated:');
        h += KD('A_1 + A_2 = ' + S.matTex(SU));
        h += S.kvs([
          K('\\det(A_1) + \\det(A_2)') + ' = <b>' + nt(suma) + '</b>',
          K('\\det(A_1 + A_2)') + ' = <b>' + nt(dSU) + '</b>',
          K('\\det(A)') + ' = <b>' + nt(dA) + '</b>'
        ]);
        h += (igF(dSU, suma)
          ? parrafo(S.badge('casualidad', 'info') + ' With these concrete numbers ' +
              K('\\det(A_1 + A_2)') + ' has coincided with ' + K('\\det(A_1) + \\det(A_2)') + 'but no ' +
              'there is no property behind it: it changes a number and breaks.')
          : mal('<b>' + K('\\det(A_1 + A_2) = ' + FT(dSU)) + '</b> in front of <b>' +
              K('\\det(A_1) + \\det(A_2) = ' + FT(suma)) + '</b>. These are different values: ' +
              K('\\left|A + B\\right| \\ne \\left|A\\right| + \\left|B\\right|') + '. ' +
              'Property 7 only deals <b> one line</b>, leaving the rest of the matrix intact.'));
        h += parrafo('Summary to never be confused again: ' +
          K('\\left|A\\cdot B\\right| = \\left|A\\right|\\cdot\\left|B\\right|') + ' <b>yes</b>; ' +
          K('\\left|A + B\\right| = \\left|A\\right| + \\left|B\\right|') + ' <b>no</b>; and the ' +
          'decomposition <b>a Line</b> in sum <b>yes</b>, because the rest of the matrix repeats.');
        return h;
      }));
  };

  /* ==================================================================
     6 · applet «factorComun» · sacar factor común de una línea
     ================================================================== */

  /* Factores comunes disponibles ahora mismo, leídos de la capa. */
  function factoresDe(M) {
    var lista = [];
    capa().detPropiedades(M).forEach(function (p) {
      if (p.clave === 'factorFila' || p.clave === 'factorColumna') {
        lista.push({
          tipo: p.clave === 'factorFila' ? 'fila' : 'columna',
          indice: p.lineas[0].indice, indice1: p.lineas[0].indice1,
          factor: p.factor, descripcion: p.descripcion
        });
      }
    });
    return lista;
  }
  function buscaFactor(lista, tipo, i) {
    var r = null;
    lista.forEach(function (f) { if (f.tipo === tipo && f.indice === i) r = f; });
    return r;
  }

  R.factorComun = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return S.shell(node, 'Take common factor out of a line',
      'If all elements of a line are multiples of the same number ' + K('k') + ', ese ' +
      'number <b>come out</b> of the determinant and within the line divided by ' + K('k') + ': ' +
      'is property 5 read in reverse. ' + EJEMPLO + ' Applet detects only the biggest common factor ' +
      'of each row and column and offers them to you. Choose the line, tap <b>Remove the factor</b> ' +
      'and repeat: the factors are chained out of the determinant. <b>Remove them all</b> ' +
      'do it at once, and with <b>Undo</b> or <b>Restart</b> you go back. ' +
      'Copyable example: <code>4 8 12; 3 6 9; 5 10 15</code>.',
      [
        {
          id: 'A', label: 'Square Matrix', type: 'textarea', rows: 4,
          value: '4 8 12; 3 6 9; 5 10 20', ancho: '260px'
        },
        {
          id: 'tipo', label: 'Line', type: 'select', value: 'fila', ancho: '11rem',
          options: [{ value: 'fila', label: 'fila' }, { value: 'columna', label: 'columna' }]
        },
        { id: 'i', label: 'Line number', type: 'number', min: 1, max: 5, value: 1, ancho: '9rem' },
        {
          id: 'extraer', label: 'Extracting the Factor', type: 'button',
          click: function (ctl) {
            hist.push({ tipo: String(ctl.tipo.value), i: Number(ctl.i.value) });
          }
        },
        { id: 'todos', label: 'Extract All', type: 'button', click: function () { hist.push({ todos: true }); } },
        { id: 'deshacer', label: 'Undo', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Reset', type: 'button', click: function () { limpia(); } },
        chips([
          { txt: 'Factor in each row', tip: 'The three rows have a common factor',
            set: { A: '4 8 12; 3 6 9; 5 10 20', tipo: 'fila', i: 1 }, extra: limpia },
          { txt: 'Factor in a column', tip: 'Column 2 is a multiple of 5',
            set: { A: '2 5 1; 3 10 4; 1 15 2', tipo: 'columna', i: 2 }, extra: limpia },
          { txt: 'Chain of three extractions', tip: 'The three rows are extracted at once',
            set: { A: '4 8 12; 3 6 9; 5 10 20', tipo: 'fila', i: 1 },
            extra: function () {
              limpia();
              hist.push({ tipo: 'fila', i: 1 });
              hist.push({ tipo: 'fila', i: 2 });
              hist.push({ tipo: 'fila', i: 3 });
            } },
          { txt: 'Until it is minimal', tip: 'Extract everything you can, rows and columns',
            set: { A: '6 12 18; 4 8 12; 10 20 30', tipo: 'fila', i: 1 },
            extra: function () { limpia(); hist.push({ todos: true }); } },
          { txt: 'Determinant that is nullified', tip: 'When you extract, you see two equal rows',
            set: { A: '2 4 6; 3 6 9; 1 5 2', tipo: 'fila', i: 1 },
            extra: function () { limpia(); hist.push({ todos: true }); } },
          { txt: 'Matrix 4×4', tip: 'Common Factors in a Major Order',
            set: { A: '2 4 6 8; 3 3 9 6; 5 10 5 15; 4 8 12 4', tipo: 'fila', i: 1 },
            extra: function () { limpia(); hist.push({ todos: true }); } },
          { txt: 'With fractions', tip: 'The common factor can also be a fraction',
            set: { A: '1/2 1 3/2; 2 4 6; 1 3 5', tipo: 'fila', i: 1 }, extra: limpia },
          { txt: 'No common factors', tip: 'The applet says it clearly',
            set: { A: '2 3 5; 7 11 13; 1 4 9', tipo: 'fila', i: 1 }, extra: limpia }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'the Matrix', 5);
        var n = A.f;
        var dA = det(A);

        var actual = A.copia(), factores = [], avs = [], pasosHtml = '', filas = [];
        function anota(idx, msg) { avs.length = 0; if (idx === hist.length - 1) avs.push(msg); }

        function extrae(f) {
          var vals = lineaDe(actual, f.tipo, f.indice);
          actual = ponLinea(actual, f.tipo, f.indice,
            vals.map(function (x) { return x.entre(f.factor); }));
          factores.push({ tipo: f.tipo, indice1: f.indice1, factor: f.factor, matriz: actual.copia() });
        }

        hist.forEach(function (o, idx) {
          if (o.todos) {
            var vueltas = 0, disp;
            while (vueltas < 24) {
              disp = factoresDe(actual);
              if (!disp.length) break;
              extrae(disp[0]);
              vueltas++;
            }
            if (!vueltas) anota(idx, 'There is no longer any common factor to extract in this matrix.');
            return;
          }
          var i;
          try { i = leeIndice(o.i, n, o.tipo === 'fila' ? 'fila' : 'columna'); }
          catch (e) { anota(idx, e.message); return; }
          var disponible = buscaFactor(factoresDe(actual), o.tipo, i);
          if (!disponible) {
            anota(idx, 'La ' + nombreLinea(o.tipo, i + 1) + ' has no common factor greater than 1: ' +
              'there\'s nothing to get out of there. Try another line or look at the list of factors ' +
              'that the applet has detected.');
            return;
          }
          extrae(disponible);
        });

        var dActual = det(actual);
        var fuera = prodDe(factores.map(function (f) { return f.factor; }));
        var reconstruido = fuera.por(dActual);

        /* --- figura: factores fuera y determinante reducido --- */
        var cw = anchoCelda(n + 2);
        var etiqFuera = factores.length
          ? factores.map(function (f) { return nt(f.factor); }).join(' \u00b7 ') + ' \u00b7 '
          : '';
        var xDet = 60 + (etiqFuera.length * 13);
        var y0 = 132;
        var disponibles = factoresDe(actual);
        var g = dibujaMat(xDet, y0, actual, {
          cw: cw, det: true,
          rotulo: factores.length ? 'determining what’s inside' : 'determinant of departure',
          fill: function (r, c) {
            var hit = null;
            disponibles.forEach(function (f) {
              if (f.tipo === 'fila' && f.indice === r) hit = HI.ok;
              if (f.tipo === 'columna' && f.indice === c && !hit) hit = HI.col;
            });
            return hit;
          },
          pie: 'vale ' + nt(dActual)
        });
        var body = '';
        body += S.txt(40, 48, 'The common factors go out and the determinant stays cleaner',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, factores.length
          ? factores.length + ' factor' + (factores.length === 1 ? '' : 'es') + ' extracted' +
            (factores.length === 1 ? '' : 's') + ' \u00b7 ' + disponibles.length + ' left to extract'
          : 'You have not yet extracted any factors · there are ' + disponibles.length +
            ' available',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        if (etiqFuera) {
          body += S.txt(46, y0 + g.H / 2 + 10, etiqFuera,
            { size: 26, weight: '700', anchor: 'start', fill: COL.naranja, family: FAM_OP });
        }
        body += g.svg;
        var yPie = g.y1 + 84;
        body += S.txt(40, yPie, 'det(A) = ' + (etiqFuera || '') + nt(dActual) + ' = ' + nt(reconstruido),
          { size: 22, weight: '700', anchor: 'start',
            fill: igF(reconstruido, dA) ? COL.verde : COL.rojo, family: FAM_OP });
        var W = Math.max(g.x1 + 60, 780), H = yPie + 40;
        var h = figura(body, W, H, 'Common factors extracted and remaining determinant',
          'Each factor that comes out multiplies the determinant that is inside.');

        h += avisos(avs);

        /* --- lo que se ha detectado ahora mismo --- */
        h += titulillo('Common factors detected in the current matrix');
        if (disponibles.length) {
          h += S.tabla(['line', 'the most common factor', 'how the line would be'],
            disponibles.map(function (f) {
              var vals = lineaDe(actual, f.tipo, f.indice);
              return [
                K(linTex(f.tipo, f.indice1)),
                K(FT(f.factor)),
                K('\\left(' + vals.map(function (x) { return FT(x.entre(f.factor)); }).join(',\\ ') + '\\right)')
              ];
            }));
          h += pista('Choose one of those lines on the controls and tap <b>Extracting the Factor</b>, ' +
            'or use <b>Extract all </b> to chain them.');
        } else {
          h += parrafo(S.badge('there is nothing left to extract', 'info') + ' No row or column ' +
            'the current matrix has a common factor greater than 1: this determinant is already in its ' +
            'simpler way to this shortcut.');
        }

        /* --- la cadena de extracciones --- */
        if (factores.length) {
          h += titulillo('Chain of Extractions');
          var texto = S.detTex(A);
          factores.forEach(function (f, q) {
            var acumulado = factores.slice(0, q + 1).map(function (g2) { return FT(g2.factor); }).join('\\cdot ');
            pasosHtml += S.paso(String(q + 1),
              '<p>' + S.texifica('We take out the factor ' + K(FT(f.factor)) + ' of the ' +
                nombreLinea(f.tipo, f.indice1) + 'All of the elements were multiples of ' +
                K(FT(f.factor)) + ', so they divide between it and the factor comes out.') + '</p>' +
              KD(acumulado + '\\cdot' + S.detTex(f.matriz)),
              'detb-ok');
            filas.push([String(q + 1), K(linTex(f.tipo, f.indice1)), K(FT(f.factor)),
              K(FT(det(f.matriz)))]);
          });
          h += pasosHtml;
          h += KD(texto + '=' + factores.map(function (f) { return FT(f.factor); }).join('\\cdot ') +
            '\\cdot' + S.detTex(actual) + '=' + FT(fuera) + '\\cdot' + FT(dActual) + '=' + FT(reconstruido));
          h += S.tabla(['paso', 'line', 'extracted factor', 'determining what remains'], filas);
          h += (igF(reconstruido, dA)
            ? bien('<b>Checked:</b> the product of the factors extracted by the determinant that ' +
                'it is inside, ' + K(FT(fuera) + '\\cdot' + FT(dActual) + '=' + FT(reconstruido)) +
                'coincides with the starting determinant ' + K(FT(dA)) + '. Take out common factor no ' +
                'they lose information; they only distribute the work.')
            : mal('The product of the factors by the remaining determinant does not coincide with that of ' +
                'check the extractions.'));
        } else {
          h += pista('You haven’t extracted any factors yet. The starting point is worth ' +
            K(FT(dA)) + '.');
        }

        /* --- lectura final --- */
        var props = capa().detPropiedades(actual);
        var anulan = props.filter(function (p) { return p.anula; });
        if (anulan.length) {
          h += propBox('See what has appeared by simplifying!',
            parrafo(anulan[0].descripcion) +
            parrafo('That\'s what the determinant inside is worth <b>0</b>, and therefore the whole ' +
              'the starting determinant is 0 without having to calculate anything else.'));
        }
        h += parrafo(S.badge('cuidado', 'info') + ' Removing common factor from <b>a line</b> is not the same ' +
          'what to get out of it <b>the entire matrix</b>. If you multiply by ' + K('k') + ' the ' + n +
          ' the determinant is multiplied by ' + K('k^{' + n + '}') + ', not by ' + K('k') +
          ': that\'s the formula ' + K('\\left|kA\\right| = k^{n}\\left|A\\right|') + '.');
        return h;
      }));
  };

  /* ==================================================================
     7 · applet «atajos» · detector de atajos
     ================================================================== */

  /* Etiqueta corta para cada clave de detPropiedades. */
  var ETIQ = {
    nula: 'null matrix',
    filaNula: 'a row of zeros',
    columnaNula: 'a column of zeros',
    filasIguales: 'two equal rows',
    filasProporcionales: 'two proportional rows',
    columnasIguales: 'two equal columns',
    columnasProporcionales: 'two proportional columns',
    triangular: 'triangular or diagonal matrix',
    factorFila: 'common factor in a row',
    factorColumna: 'common factor in a column',
    combinacionLineal: 'one line is a linear combination of the others',
    lineaConCeros: 'one line with many zeros'
  };

  /* Elige la estrategia más económica a partir de lo detectado. */
  function eligeEstrategia(A, props) {
    var anula = null, tri = null, facs = [], ceros = null, q;
    for (q = 0; q < props.length; q++) {
      var p = props[q];
      if (p.anula && !anula) anula = p;
      if (p.clave === 'triangular' && !tri) tri = p;
      if (p.clave === 'factorFila' || p.clave === 'factorColumna') facs.push(p);
      if (p.clave === 'lineaConCeros' && !ceros) ceros = p;
    }
    if (anula) return { clave: 'anula', prop: anula };
    if (tri) return { clave: 'triangular', prop: tri };
    if (facs.length) return { clave: 'factores', props: facs };
    if (ceros) return { clave: 'ceros', prop: ceros };
    return { clave: 'general' };
  }

  R.atajos = function (node) {
    return S.shell(node, 'Shortcut detector',
      'Here is an example and, <b>before you calculate anything</b>, the applet examines it and tells you ' +
      'what can be used: a line of zeros, two equal lines, two proportional lines, one that ' +
      'is a linear combination of the others, that the matrix is triangular or that there are common factors. ' +
      'Then he proposes the <b>more economical strategy</b> and executes it to the end. ' +
      'If there is no shortcut, it says so and calculates by the general method. ' + EJEMPLO,
      [
        {
          id: 'A', label: 'Square Matrix', type: 'textarea', rows: 5,
          value: '2 4 6; 1 2 3; 5 0 7', ancho: '270px'
        },
        {
          id: 'ver', label: 'See also the general calculation', type: 'check', value: false
        },
        chips([
          { txt: 'Two proportional rows', tip: 'F₁ = 2·F₂: the determinant is 0',
            set: { A: '2 4 6; 1 2 3; 5 0 7' } },
          { txt: 'A row of zeros', tip: 'The fastest shortcut of all',
            set: { A: '3 1 4; 0 0 0; 2 5 1' } },
          { txt: 'Two equal columns', tip: 'C₁ = C₃', set: { A: '2 1 2; 5 3 5; 4 0 4' } },
          { txt: 'Triangular top', tip: 'Product of diagonal',
            set: { A: '3 7 2; 0 -1 5; 0 0 4' } },
          { txt: 'Common factors', tip: 'Take them out before you calculate',
            set: { A: '4 8 12; 3 6 9; 5 10 20' } },
          { txt: 'Linear Combination', tip: 'F₃ = F₁ + F₂', set: { A: '1 2 3; 4 5 6; 5 7 9' } },
          { txt: 'Line with many zeros', tip: 'It is important to develop there',
            set: { A: '2 0 0 1; 3 1 4 2; 1 5 2 0; 4 1 1 3' } },
          { txt: 'Without any shortcut', tip: 'Tap the general method', set: { A: '2 3 5; 7 1 4; 3 8 6' } },
          { txt: 'Matrix 4×4 with shortcut', tip: 'Two proportional columns in order 4',
            set: { A: '1 2 3 4; 2 4 1 0; 5 10 2 3; 1 2 0 6' } },
          { txt: 'Random Matrix', tip: 'See what you find', set: {},
            extra: function (ctl) { ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 6 })); } }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'the Matrix', 5);
        var n = A.f;
        var props = capa().detPropiedades(A);
        var est = eligeEstrategia(A, props);
        var dA = det(A);

        /* --- figura: la matriz con las líneas del atajo resaltadas --- */
        var marcadas = [];
        if (est.prop && est.prop.lineas) marcadas = est.prop.lineas;
        if (est.props) est.props.forEach(function (p) { marcadas = marcadas.concat(p.lineas); });
        function pinta(i, j) {
          var col = null;
          if (est.clave === 'triangular') {
            if (i === j) col = HI.diag;
            return col;
          }
          marcadas.forEach(function (L) {
            if (L.tipo === 'fila' && L.indice === i) col = HI.fila;
            else if (L.tipo === 'columna' && L.indice === j && !col) col = HI.col;
          });
          return col;
        }
        var cw = anchoCelda(n + 2);
        var y0 = 138;
        var g = dibujaMat(60, y0, A, {
          cw: cw, det: true, fill: pinta,
          rotulo: 'determinant of order ' + n,
          pie: props.length
            ? 'shortcuts detected: ' + props.length
            : 'no shortcuts: general method'
        });
        var body = '';
        body += S.txt(40, 48, props.length
          ? 'Before calculating: this determinant has shortcut'
          : 'Before calculating: there is no shortcut here',
          { size: 21, weight: '700', anchor: 'start', fill: props.length ? COL.verde : COL.naranja });
        body += S.txt(40, 80, props.length
          ? 'Chosen strategy: ' + ({
              anula: 'a property overrides the determinant',
              triangular: 'product of the main diagonal',
              factores: 'take common factors and then calculate',
              ceros: 'develop by the line with more zeros',
              general: 'general Method'
            })[est.clave]
          : 'It is calculated by the general method of order ' + n,
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += g.svg;
        var xTxt = g.x1 + 40;
        var yL = y0 + 12;
        if (props.length) {
          props.slice(0, 6).forEach(function (p, q) {
            body += S.txt(xTxt, yL + q * 30, '\u2022 ' + (ETIQ[p.clave] || p.clave),
              { size: 17, weight: '700', anchor: 'start',
                fill: p.anula ? COL.rojo : COL.azulOsc, family: FAM_OP });
          });
        } else {
          body += S.txt(xTxt, yL, 'no line of zeros',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
          body += S.txt(xTxt, yL + 28, 'no equal or proportional pair',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
          body += S.txt(xTxt, yL + 56, 'no Common Factor',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
          body += S.txt(xTxt, yL + 84, 'is not triangular',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var yPie = g.y1 + 84;
        body += S.txt(40, yPie, 'the final value of the determinant: ' + nt(dA),
          { size: 22, weight: '700', anchor: 'start', fill: COL.azulOsc, family: FAM_OP });
        var W = Math.max(xTxt + 400, g.x1 + 60), H = yPie + 40;
        var h = figura(body, W, H, 'Shortcuts detected in the determinant',
          'The highlighted lines are those that intervene in the proposed shortcut.');

        /* --- informe de lo detectado --- */
        h += titulillo('What the applet saw before calculating');
        if (props.length) {
          h += S.tabla(['atajo', 'what does it mean', 'efecto'],
            props.map(function (p) {
              return [
                '<b>' + S.esc(ETIQ[p.clave] || p.clave) + '</b>',
                S.texifica(p.descripcion),
                p.anula ? '<span class="detb-ko">annul the determinant</span>'
                  : (p.tipo === 'simplifica' ? 'simplifies the calculation' : 'useful information')
              ];
            }));
        } else {
          h += parrafo(S.badge('without shortcuts', 'no') + ' No line is zero, no two lines ' +
            'equal or proportional, there are no common factors, the matrix is not triangular and no ' +
            'the line is a linear combination of the others. It\'s time to calculate.');
        }

        /* --- ejecución de la estrategia --- */
        h += titulillo('More economical strategy and its execution');
        var pasos = '', resumen = '';
        if (est.clave === 'anula') {
          var p0 = est.prop;
          pasos += S.paso('1', '<p>' + S.texifica(p0.descripcion) + '</p>' +
            (p0.tex ? KD(p0.tex) : ''), 'detb-ok');
          pasos += S.paso('2', '<p>' + S.texifica('This property is determined by <b>0</b> ' +
            'directly: no Sarrus or attachment development required.') + '</p>' +
            KD(S.detTex(A) + '= 0'), 'detb-ok');
          resumen = 'Zero operations. The property «' + (ETIQ[p0.clave] || p0.clave) +
            '» solve the determinant at a glance.';
        } else if (est.clave === 'triangular') {
          var diag = [], q1;
          for (q1 = 0; q1 < n; q1++) diag.push(A.a[q1][q1]);
          var pr = prodDe(diag);
          pasos += S.paso('1', '<p>' + S.texifica(est.prop.descripcion) + '</p>', 'detb-ok');
          pasos += S.paso('2', '<p>' + S.texifica('In a triangular matrix, the determinant is ' +
            '<b>product of the main diagonal</b>.') + '</p>' +
            KD(S.detTex(A) + '=' + prodTex(diag) + '=' + FT(pr)), 'detb-ok');
          resumen = 'Only ' + (n - 1) + ' multiplication' + (n - 1 === 1 ? '' : 'es') +
            ', compared to the dozens of products of the general method.';
        } else if (est.clave === 'factores') {
          var actual = A.copia(), sacados = [], vueltas = 0;
          while (vueltas < 20) {
            var disp = factoresDe(actual);
            if (!disp.length) break;
            var f = disp[0];
            var vals = lineaDe(actual, f.tipo, f.indice);
            actual = ponLinea(actual, f.tipo, f.indice,
              vals.map(function (x) { return x.entre(f.factor); }));
            sacados.push({ f: f, M: actual.copia() });
            vueltas++;
          }
          sacados.forEach(function (s, q2) {
            pasos += S.paso(String(q2 + 1), '<p>' + S.texifica('We take out the factor ' +
              K(FT(s.f.factor)) + ' of the ' + nombreLinea(s.f.tipo, s.f.indice1) + '.') + '</p>' +
              KD(sacados.slice(0, q2 + 1).map(function (z) { return FT(z.f.factor); }).join('\\cdot ') +
                '\\cdot' + S.detTex(s.M)), 'detb-ok');
          });
          var fuera = prodDe(sacados.map(function (s) { return s.f.factor; }));
          var dRest = det(actual);
          var propsFin = capa().detPropiedades(actual);
          var anulaFin = null;
          propsFin.forEach(function (p) { if (p.anula && !anulaFin) anulaFin = p; });
          pasos += S.paso(String(sacados.length + 1),
            '<p>' + S.texifica(anulaFin
              ? 'And now it is seen with the naked eye: ' + anulaFin.descripcion + ' The determinant that ' +
                'is inside 0, so anything is 0.'
              : 'The determinant that remains inside is worth ' + K(FT(dRest)) + '.') + '</p>' +
            KD(S.detTex(A) + '=' + FT(fuera) + '\\cdot' + FT(dRest) + '=' + FT(dA)), 'detb-ok');
          resumen = 'have been removed ' + sacados.length + ' factor' + (sacados.length === 1 ? '' : 'es') +
            ' outside: The numbers inside are much smaller and the final count is immediate.';
        } else if (est.clave === 'ceros') {
          var mej = capa().mejorLinea(A);
          var des = capa().desarrollo(A, mej.tipo, mej.indice);
          pasos += S.paso('1', '<p>' + S.texifica(mej.descripcion) + '</p>', 'detb-ok');
          pasos += S.paso('2', '<p>' + S.texifica('We developed for the ' +
            nombreLinea(mej.tipo, mej.indice1) + ': addends with element 0 disappear, so ' +
            'you just have to calculate ' + (n - des.ceros) + ' smaller' + (n - des.ceros === 1 ? '' : 'es') +
            ' instead of ' + n + '.') + '</p>' + KD(des.tex), 'detb-ok');
          pasos += S.paso('3', '<p>' + S.texifica('Adding the remaining terms:') + '</p>' +
            KD(S.detTex(A) + '=' + FT(des.total)), 'detb-ok');
          resumen = 'The chosen line has ' + des.ceros + ' zero' + (des.ceros === 1 ? '' : 's') +
            ': each zero is a minor order ' + (n - 1) + ' that you don\'t have to calculate.';
        } else {
          if (n === 1) {
            pasos += S.paso('1', '<p>' + S.texifica('A determinant of order 1 is itself ' +
              'element.') + '</p>' + KD(S.detTex(A) + '=' + FT(dA)), 'detb-paso0');
          } else if (n === 2) {
            pasos += S.paso('1', '<p>' + S.texifica('Order 2: Product of the main diagonal ' +
              'less high school product.') + '</p>' +
              KD(S.detTex(A) + '=' + S.parNegTex(FT(A.a[0][0])) + '\\cdot' +
                S.parNegTex(FT(A.a[1][1])) + '-' + S.parNegTex(FT(A.a[0][1])) + '\\cdot' +
                S.parNegTex(FT(A.a[1][0])) + '=' + FT(dA)), 'detb-paso0');
          } else if (n === 3) {
            var sa = capa().sarrus(A);
            pasos += S.paso('1', '<p>' + S.texifica('Order 3 without shortcuts: Sarrus rule.') + '</p>' +
              KD(sa.tex), 'detb-paso0');
            pasos += S.paso('2', '<p>' + S.texifica('Positive products: ' + K(FT(sa.sumaPositivos)) +
              '; productos negativos: ' + K(FT(sa.sumaNegativos)) + '.') + '</p>' +
              KD(S.detTex(A) + '=' + FT(sa.sumaPositivos) + '-\\left(' + FT(sa.sumaNegativos) +
                '\\right)=' + FT(dA)), 'detb-paso0');
            resumen = 'Six three-factor products and one subtraction: That’s what an order 3 costs ' +
              'when there is nothing to take advantage of.';
          } else {
            var hc = capa().hacerCeros(A);
            hc.pasos.forEach(function (p, q3) {
              if (q3 > 7) return;
              pasos += S.paso(String(q3 + 1), '<p>' + S.texifica(p.descripcion) + '</p>' +
                (p.tex ? KD(p.tex) : ''), 'detb-paso0');
            });
            pasos += S.paso('final', '<p>' + S.texifica('Value of the determinant:') + '</p>' +
              KD(S.detTex(A) + '=' + FT(hc.total)), 'detb-paso0');
            resumen = 'No shortcuts, in order ' + n + ' the cheapest is to make zeros in a column ' +
              'with operations ' + K('F_i \\to F_i + k\\cdot F_j') + ' and get out of order.';
          }
          if (!resumen) resumen = 'The direct calculation is so short that it does not make up for looking for shortcuts.';
        }
        h += pasos;
        h += parrafo('<b>Why this strategy:</b> ' + S.texifica(resumen));
        h += S.resultado(nt(dA), 'value of the Determinant');

        /* --- comprobación y método general opcional --- */
        var comprobado = est.clave === 'anula' ? cero(dA) : true;
        h += (comprobado
          ? bien('The shortcut and the exact calculation of the layer match: ' +
              K(S.detTex(A) + '=' + FT(dA)) + '.')
          : mal('The shortcut and the exact calculation do not match; check the data.'));

        if (v.ver) {
          h += titulillo('The same determinant by the general method');
          if (n === 3) {
            h += KD(capa().sarrus(A).tex);
            h += parrafo('Compare: For Sarrus you have to make <b>six three-factor products</b> ' +
              'and a little while, with the short cut ' +
              (est.clave === 'anula' ? '<b>no account</b>.' : 'much less.'));
          } else {
            var mj = capa().mejorLinea(A);
            var dg = capa().desarrollo(A, mj.tipo, mj.indice);
            h += KD(dg.tex);
            h += KD(S.detTex(A) + '=' + FT(dg.total));
            h += parrafo('For the development by attachments you have to calculate until <b>' + n +
              ' minors of order ' + (n - 1) + '</b>. The shortcut avoids much of that work.');
          }
        } else {
          h += pista('Mark <b>See also the general calculation</b> to compare the shortcut with the ' +
            'i walk a long way and check that they do the same.');
        }
        return h;
      }));
  };

  /* ==================================================================
     8 · applet «retoPropiedades» · reto autocorregido
     ================================================================== */

  /* Generador pseudoaleatorio determinista: la misma semilla da el mismo
     reto siempre, para que profesor y alumno vean lo mismo. */
  function dado(semilla) {
    var s = (Math.abs(Math.round(Number(semilla) || 1)) % 2147483647) || 1;
    return function (a, b) {
      s = (s * 1103515245 + 12345) % 2147483648;
      var u = s / 2147483648;
      return a + Math.floor(u * (b - a + 1));
    };
  }
  function noNulo(d, a, b) {
    var q = 0, x;
    do { x = d(a, b); q++; } while (x === 0 && q < 12);
    return x === 0 ? 1 : x;
  }

  var TIPOS_RETO = [
    { clave: 'filaNula', nombre: 'line of zeros' },
    { clave: 'iguales', nombre: 'two equal lines' },
    { clave: 'proporcionales', nombre: 'two proportional lines' },
    { clave: 'colProporcionales', nombre: 'two proportional columns' },
    { clave: 'combinacion', nombre: 'line Combination Line' },
    { clave: 'triangular', nombre: 'triangular Matrix' },
    { clave: 'diagonal', nombre: 'diagonal Matrix' },
    { clave: 'factorTriangular', nombre: 'common and triangular factor' }
  ];

  /* Construye un reto a partir de la semilla y del número de reto. */
  function generaReto(semillaBase, numero, forzado) {
    var d = dado(Number(semillaBase || 1) * 7919 + Number(numero || 1) * 104729);
    var tipo = forzado && forzado !== 'aleatorio'
      ? forzado
      : TIPOS_RETO[d(0, TIPOS_RETO.length - 1)].clave;
    var n = d(0, 10) < 6 ? 3 : (d(0, 10) < 8 ? 4 : 3);
    var a = [], i, j;
    for (i = 0; i < n; i++) {
      a[i] = [];
      for (j = 0; j < n; j++) a[i][j] = new Frac(d(-6, 8));
    }
    var cadena = [], titulo = '', pistaTxt = '';

    function fila(i2) { var v = [], q; for (q = 0; q < n; q++) v.push(a[i2][q]); return v; }
    function ponFila(i2, v) { var q; for (q = 0; q < n; q++) a[i2][q] = v[q]; }
    function ponCol(j2, v) { var q; for (q = 0; q < n; q++) a[q][j2] = v[q]; }
    function col(j2) { var v = [], q; for (q = 0; q < n; q++) v.push(a[q][j2]); return v; }

    if (tipo === 'filaNula') {
      var iz = d(0, n - 1);
      ponFila(iz, fila(iz).map(function () { return F0(); }));
      titulo = 'A line of zeros';
      cadena = [
        'La ' + nombreLinea('fila', iz + 1) + ' is <b>all of zeros</b>.',
        'Property 2: If a line of a determinant is all zeros, the determinant is worth <b>0</b>.',
        'No account is needed: the value is 0.'
      ];
      pistaTxt = 'See if any rows or columns are all zeros.';
    } else if (tipo === 'iguales') {
      var i1 = d(0, n - 1), i2b = (i1 + 1 + d(0, n - 2)) % n;
      ponFila(i2b, fila(i1));
      titulo = 'Two equal lines';
      cadena = [
        'La ' + nombreLinea('fila', i1 + 1) + ' and the ' + nombreLinea('fila', i2b + 1) +
          ' son <b>identical</b>.',
        'Property 4: A determinant with two equal lines is worth <b>0</b>.',
        'It is immediately seen with the property 3: when exchanging them the determinant changes sign, ' +
          'but the matrix does not change; the only number that is equal to its opposite is 0.'
      ];
      pistaTxt = 'Compare rows two by two: are there two exactly the same?';
    } else if (tipo === 'proporcionales') {
      var f1 = d(0, n - 1), f2 = (f1 + 1 + d(0, n - 2)) % n, k1 = noNulo(d, -4, 5);
      if (k1 === 1) k1 = 3;
      ponFila(f2, porK(fila(f1), new Frac(k1)));
      titulo = 'Two proportional lines';
      cadena = [
        lin('fila', f2 + 1) + ' = ' + k1 + ' \u00b7 ' + lin('fila', f1 + 1) + 'The two rows are ' +
          '<b>proporcionales</b>.',
        'Property 5: the factor is taken out ' + k1 + ' out of the ' + nombreLinea('fila', f2 + 1) + '.',
        'There are two equal rows <b>,</b> and for property 4 that determinant is 0.',
        'Total: ' + k1 + ' · 0 = <b>0</b>.'
      ];
      pistaTxt = 'Divides a row by another element by element: if the same number always comes out, ' +
        'they are proportional.';
    } else if (tipo === 'colProporcionales') {
      var c1 = d(0, n - 1), c2 = (c1 + 1 + d(0, n - 2)) % n, k2 = noNulo(d, -3, 4);
      if (k2 === 1) k2 = 2;
      ponCol(c2, porK(col(c1), new Frac(k2)));
      titulo = 'Two Proportional Columns';
      cadena = [
        lin('columna', c2 + 1) + ' = ' + k2 + ' \u00b7 ' + lin('columna', c1 + 1) + '.',
        'Property 1: What is valid for rows is valid for columns, because ' +
          '|Aᵗ| = |A|.',
        'He takes out the ' + k2 + ' there are two equal columns: the determinant is <b>0</b>.'
      ];
      pistaTxt = 'Don’t just look at the rows: columns count too.';
    } else if (tipo === 'combinacion') {
      var kk = noNulo(d, 1, 3);
      ponFila(n - 1, fila(0).map(function (x, q) { return x.por(new Frac(kk)).mas(a[1][q]); }));
      titulo = 'A linear combination line of the others';
      cadena = [
        lin('fila', n) + ' = ' + kk + ' \u00b7 ' + lin('fila', 1) + ' + ' + lin('fila', 2) + '.',
        'Property 8: If one line is a linear combination of the others, the determinant is worth <b>0</b>.',
        'You can also see it like this: subtracting that combination (property 9, which does not ' +
          'change the determinant) there remains a row of zeros.'
      ];
      pistaTxt = 'Try adding or subtracting two rows from each other: does the third come out?';
    } else if (tipo === 'triangular') {
      for (i = 1; i < n; i++) for (j = 0; j < i; j++) a[i][j] = F0();
      for (i = 0; i < n; i++) a[i][i] = new Frac(noNulo(d, -4, 5));
      titulo = 'Triangular matrix';
      cadena = [
        'All there is <b>below the main diagonal</b> are zeros: the matrix is ' +
          'triangular top.',
        'The determinant of a triangular matrix is <b>product of the main diagonal</b>.',
        'Product: ' + prodTxt([a[0][0], a[1][1]].concat(n > 2 ? [a[2][2]] : [])
          .concat(n > 3 ? [a[3][3]] : [])) + '.'
      ];
      pistaTxt = 'Look at the zeros: are they all on the same side of the diagonal?';
    } else if (tipo === 'diagonal') {
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) a[i][j] = (i === j) ? new Frac(noNulo(d, -5, 6)) : F0();
      titulo = 'Diagonal matrix';
      cadena = [
        'Outside the main diagonal <b>all are zeros</b>: the matrix is diagonal.',
        'A diagonal matrix is both upper and lower triangular, so its determinant ' +
          'is the product of the diagonal.'
      ];
      pistaTxt = 'Multiply the diagonal elements and you are done.';
    } else {
      var kf = noNulo(d, 2, 5);
      for (i = 1; i < n; i++) for (j = 0; j < i; j++) a[i][j] = F0();
      for (i = 0; i < n; i++) a[i][i] = new Frac(noNulo(d, -3, 4));
      var fila0 = fila(0);
      ponFila(0, porK(fila0, new Frac(kf)));
      titulo = 'Common factor and triangular matrix';
      cadena = [
        'All elements of the ' + nombreLinea('fila', 1) + ' they are multiples of ' + kf + '.',
        'Property 5 upside down: we take out the factor ' + kf + ' outside the determinant.',
        'What\'s inside is a matrix <b>triangular Top</b>, its determinant is ' +
          'the product of the diagonal.',
        'The final value is ' + kf + ' for that product.'
      ];
      pistaTxt = 'First take common factor out of the first row; then look at the zeros.';
    }

    var A = capa().matDe(a);
    return {
      tipo: tipo, titulo: titulo, A: A, valor: det(A), cadena: cadena, pista: pistaTxt,
      n: n, numero: Number(numero || 1), semilla: Number(semillaBase || 1)
    };
  }

  R.retoPropiedades = function (node) {
    var marcador = { intentos: 0, aciertos: 0, hechos: {} };
    var verSol = false;

    function limpia(c) {
      verSol = false;
      if (c && c.resp) c.resp.value = '';
    }

    return S.shell(node, 'Property Challenge',
      'The applet generates a determinant that <b> can be solved with properties</b>, without ' +
      'do not apply Sarrus. Look at it well, decide which property solves it and write your ' +
      '<b>Your answer</b>: corrects itself. It is an integer (<code>-12</code>), a ' +
      'decimal with comma (<code>0.5</code>) or a fraction (<code>3/4</code>). ' +
      'With <b>New challenge</b> you move on to the next one and with <b>See the solution</b> the chain appears ' +
      'full of properties. The bookmark is counting your hits.',
      [
        {
          id: 'tipo', label: 'Type of challenge', type: 'select', value: 'aleatorio', ancho: '17rem',
          options: [{ value: 'aleatorio', label: 'Random (all properties)' }]
            .concat(TIPOS_RETO.map(function (t) { return { value: t.clave, label: t.nombre }; }))
        },
        { id: 'semilla', label: 'Seed', type: 'number', min: 1, max: 9999, value: 5, ancho: '9rem' },
        { id: 'n', label: 'Challenge number', type: 'number', min: 1, max: 500, value: 1, ancho: '9rem' },
        { id: 'resp', label: 'Your answer', type: 'text', value: '', ancho: '13rem', place: '0' },
        {
          id: 'sig', label: 'New Challenge', type: 'button',
          click: function (c) { c.n.value = String(Number(c.n.value || 1) + 1); limpia(c); }
        },
        {
          id: 'ant', label: 'Previous challenge', type: 'button',
          click: function (c) { c.n.value = String(Math.max(1, Number(c.n.value || 1) - 1)); limpia(c); }
        },
        { id: 'ver', label: 'See the solution', type: 'button', click: function () { verSol = true; } },
        {
          id: 'cero', label: 'Restart the bookmark', type: 'button',
          click: function (c) { marcador = { intentos: 0, aciertos: 0, hechos: {} }; limpia(c); }
        },
        chips([
          { txt: 'Full batch', tip: 'Challenges of all properties',
            set: { tipo: 'aleatorio', semilla: 5, n: 1 }, extra: limpia },
          { txt: 'Lines of zeros only', tip: 'The most direct shortcut',
            set: { tipo: 'filaNula', semilla: 11, n: 1 }, extra: limpia },
          { txt: 'Only equal lines', tip: 'Property 4',
            set: { tipo: 'iguales', semilla: 21, n: 1 }, extra: limpia },
          { txt: 'Proportional only', tip: 'Property 5 plus property 4',
            set: { tipo: 'proporcionales', semilla: 31, n: 1 }, extra: limpia },
          { txt: 'Linear combinations only', tip: 'Property 8',
            set: { tipo: 'combinacion', semilla: 41, n: 1 }, extra: limpia },
          { txt: 'Triangular only', tip: 'Product of diagonal',
            set: { tipo: 'triangular', semilla: 51, n: 1 }, extra: limpia },
          { txt: 'Common and triangular factor', tip: 'Two properties chained',
            set: { tipo: 'factorTriangular', semilla: 61, n: 1 }, extra: limpia },
          { txt: 'Random seed', tip: 'Another different batch', set: { n: 1 },
            extra: function (c) {
              c.semilla.value = String(1 + Math.floor(Math.random() * 9000));
              limpia(c);
            } }
        ])
      ],
      safe(function (v) {
        var Q = generaReto(v.semilla, v.n, v.tipo);
        var clave = Q.semilla + '/' + Q.numero;

        /* --- figura del reto --- */
        var cw = anchoCelda(Q.n + 2);
        var y0 = 128;
        var g = dibujaMat(60, y0, Q.A, {
          cw: cw, det: true, rotulo: 'reto ' + Q.numero + ' · order ' + Q.n,
          pie: 'How much is this determinant worth?'
        });
        var body = '';
        body += S.txt(40, 48, 'Resolve it with properties, undeveloped',
          { size: 21, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 80, 'semilla ' + Q.semilla + ' \u00b7 reto ' + Q.numero +
          ' \u00b7 correct: ' + marcador.aciertos + ' of ' + marcador.intentos,
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += g.svg;
        var xT = g.x1 + 44, yT = y0 + 16;
        body += S.txt(xT, yT, 'Search for:', { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        ['a line of zeros', 'two equal lines', 'two Proportions',
          'a Linear Combination', 'a triangular shape', 'a common factor'
        ].forEach(function (t, q) {
          body += S.txt(xT, yT + 30 + q * 27, '\u2022 ' + t,
            { size: 16, weight: '600', anchor: 'start', fill: COL.gris, family: FAM_OP });
        });
        var yPie = g.y1 + 78;
        if (verSol) {
          body += S.txt(40, yPie, 'solution: ' + nt(Q.valor),
            { size: 22, weight: '700', anchor: 'start', fill: COL.verde, family: FAM_OP });
        } else {
          body += S.txt(40, yPie, 'write your answer in the “Your Answer” control',
            { size: 18, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var h = figura(body, Math.max(xT + 340, g.x1 + 60), yPie + 40,
          'Determinant of the challenge', 'Determinant of order ' + Q.n +
          ' this is solved by applying properties.');

        /* --- corrección --- */
        var crudo = String(v.resp === undefined ? '' : v.resp).trim();
        if (crudo === '') {
          h += pista('Write the value of the determinant in <b>Your answer</b>. ' + Q.pista);
        } else {
          var leido = null, err = null;
          try { leido = FR(crudo); }
          catch (e) {
            err = 'I did not understand »' + crudo + '». Write an integer (for example 0), a decimal ' +
              'with a comma (0.5) or fraction (3/4).';
          }
          if (err) {
            h += mal('<b>Unreadable response.</b> ' + S.esc(err));
          } else {
            var ok = igF(leido, Q.valor);
            if (!marcador.hechos[clave]) {
              marcador.hechos[clave] = true;
              marcador.intentos++;
              if (ok) marcador.aciertos++;
            }
            h += (ok
              ? bien('<b>Right!</b> The determinant is worth ' + K(FT(Q.valor)) +
                  '. And the important thing: it resolves with properties, without developing anything.')
              : mal('<b>Not yet.</b> You have written ' + K(FT(leido)) + ' and it\'s not the right value. ' +
                  S.esc(Q.pista) + ' Try again or tap <b>View the solution</b>.'));
            if (!ok) verSol = true;
          }
        }

        if (verSol) {
          h += titulillo('A property chain that solves the challenge · ' + Q.titulo);
          Q.cadena.forEach(function (t, q) {
            h += S.paso(String(q + 1), '<p>' + S.texifica(t) + '</p>', 'detb-ok');
          });
          h += KD(S.detTex(Q.A) + '=' + FT(Q.valor));
          h += parrafo('<b>Correct answer:</b> <code>' + S.esc(nt(Q.valor)) + '</code>');
        }

        h += S.resultado(marcador.aciertos + ' / ' + marcador.intentos, 'successful Challenges');
        h += S.kvs([
          'attempted challenges: <b>' + marcador.intentos + '</b>',
          'aciertos: <b>' + marcador.aciertos + '</b>',
          'fallos: <b>' + (marcador.intentos - marcador.aciertos) + '</b>'
        ]);
        h += pista('Each challenge counts only once on the scoreboard, so you can correct yourself without ' +
          'penalty. With <b>Restart the bookmark</b> you start from scratch again.');
        return h;
      }));
  };

  /* ==================================================================
     cierre del módulo
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
