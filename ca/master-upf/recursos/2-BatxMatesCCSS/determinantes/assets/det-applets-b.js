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

     atajos            Detector de atajos. Con DET.detPropiedades dice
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
      console.error('determinants det-applets-b.js necessita det-applets.js carregat abans.');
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
      throw Error('No s\'ha carregat la capa d\'àlgebra matricial (det-applets-alg.js). ' +
        'Torna a carregar la pàgina, si l\'avís persisteix, avisa el professor.');
    }
    if (!S.detPropiedades || !S.desarrollo || !S.numTxtDet) {
      throw Error('No s\'ha carregat la capa de determinants (det-applets-det.js). ' +
        'Torna a carregar la pàgina, si l\'avís persisteix, avisa el professor.');
    }
    return S;
  }

  function FR(v) { return capa().fracDe(v); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }
  function FT(f) { return f.tex(true); }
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
  function nombreLinea(tipo, i1) { return (tipo === 'fila' ? 'fila ' : 'columna ') + i1; }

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
          ? '<div class="mx-bad detb-err">No hi ha res a mostrar encara: revisa les dades que has escrit.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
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
  var EJEMPLO = 'Escriu la matriu <b>per files</b>: les files se separen amb «;» (o amb un salt de ' +
    'línia) i els elements amb espais. Exemple copiable: <code>2 1 3; 0 4 1; 5 2 6</code>. ' +
    'S\'admeten enters (<code>3</code>), negatius (<code>-2</code>), decimals amb coma ' +
    '(<code>0,5</code>) i fraccions (<code>3/4</code>).';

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
          malos.push('«' + filas[f][q] + '» (fila ' + (f + 1) + ')');
        }
      }
    }
    if (malos.length) {
      throw Error('A ' + nombre + ' hi ha ' + (malos.length === 1 ? 'un element' : malos.length +
        ' elements') + ' que no ' + (malos.length === 1 ? 'és un nombre: ' : 'són nombres: ') +
        malos.slice(0, 4).join(', ') + '. Cada element ha de ser un enter (3), un negatiu ' +
        '(-2), un decimal amb coma (0,5) o una fracció (3/4). Exemple copiable: 2 1 3; 0 4 1; 5 2 6.');
    }
    /* Y solo después, la cantidad: filas del mismo largo. */
    var c = filas.length ? filas[0].length : 0;
    for (f = 1; f < filas.length; f++) {
      if (filas[f].length !== c) {
        throw Error('Totes les files de ' + nombre + ' han de tenir el mateix nombre d\'elements: ' +
          'la fila 1 té ' + c + ' i la fila ' + (f + 1) + ' té ' + filas[f].length + '. ' +
          'Si en una posició no hi ha res, escriu un 0. Exemple copiable: 2 1 3; 0 4 1; 5 2 6.');
      }
    }
  }

  function leeMat(txt, nombre, maxOrden) {
    nombre = nombre || 'la matriu';
    var s = String(txt === undefined || txt === null ? '' : txt).trim();
    if (s === '') {
      throw Error('Falta ' + nombre + '. Escriu la matriu per files, separant les files amb «;» ' +
        'i els elements amb espais, per exemple 2 1 3; 0 4 1; 5 2 6.');
    }
    exigeNumeros(s, nombre);
    var A = capa().parseMat(s);
    var lim = maxOrden || 5;
    if (A.f > lim || A.c > lim) {
      throw Error(nombre.charAt(0).toUpperCase() + nombre.slice(1) + ' és de ' + S.dimTxt(A) +
        ' i aquest applet treballa fins a ' + lim + '\u00d7' + lim + ', perquè la figura segueixi ' +
        'llegint-se bé. Prova amb una matriu més petita.');
    }
    return A;
  }

  function leeCuad(txt, nombre, maxOrden) {
    var A = leeMat(txt, nombre, maxOrden);
    if (A.f !== A.c) {
      throw Error(nombre.charAt(0).toUpperCase() + nombre.slice(1) + ' és de ' + S.dimTxt(A) +
        ' i no és quadrada: només les matrius quadrades tenen determinant. ' +
        'Escriu la mateixa quantitat de files que de columnes, per exemple 2 1 3; 0 4 1; 5 2 6.');
    }
    return A;
  }

  /* Índice de línea (base 1) escrito por el alumno. */
  function leeIndice(valor, n, cual) {
    var q = Number(valor);
    if (!isFinite(q) || q !== Math.round(q)) {
      throw Error('El nombre de ' + cual + ' ha de ser un nombre enter. Les línies es numeren ' +
        'des d\'1 fins a ' + n + '.');
    }
    if (q < 1 || q > n) {
      throw Error('La ' + cual + ' que has triat (' + q + ') no existeix: aquesta matriu és d\'ordre ' +
        n + ', així que les seves línies van de la 1a a la ' + n + '.');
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
    [0.37, 'IJÍ'],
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
    [0.69, 'oó'],
    [0.70, '$0123456789'],
    [0.71, 'hnu{}ñúü'],
    [0.72, 'SYZbdgpq'],
    [0.73, 'CP'],
    [0.76, 'B'],
    [0.77, 'ARVXÁ'],
    [0.78, 'K'],
    [0.81, 'UÚ'],
    [0.82, 'G'],
    [0.83, 'D'],
    [0.84, '#+<=>HN^~Ñ\u00d7\u2190\u2191\u2192\u2193\u2212\u2260\u2264\u2265\u2713\u2717'],
    [0.85, 'OQÓ'],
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
     <text> medidos según su ancla y su tamaño. Con ellos se fija el ancho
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
      n: 1, titulo: 'Propietat 1 · el determinant de la transposada',
      tex: '\\left|A^{t}\\right| = \\left|A\\right|',
      enun: 'El determinant de la transposada és igual al de la matriu: per això tot el que val ' +
        'per a les files val també per a les columnes.'
    },
    ceros: {
      n: 2, titulo: 'Propietat 2 · una línia de zeros anul·la el determinant',
      tex: '\\det(A) = 0',
      enun: 'Si una fila o una columna és tota de zeros, el determinant val 0.'
    },
    cambio: {
      n: 3, titulo: 'Propietat 3 · intercanviar dues línies canvia el signe',
      tex: '\\det(A\') = -\\det(A)',
      enun: 'En intercanviar dues files (o dues columnes) el determinant canvia de signe i ' +
        'conserva el valor absolut.'
    },
    porK: {
      n: 5, titulo: 'Propietat 5 · multiplicar una línia per k multiplica el determinant per k',
      tex: '\\det(A\') = k\\cdot\\det(A)',
      enun: 'Si es multipliquen per k tots els elements d\'una línia, el determinant queda ' +
        'multiplicat per k. Ull: multiplicar la matriu sencera per k el multiplica per kⁿ.'
    },
    comb: {
      n: 8, titulo: 'Propietat 8 · una línia combinació lineal de les altres anul·la el determinant',
      tex: '\\det(A\') = 0',
      enun: 'Si una línia es pot escriure com a combinació lineal de les altres, el ' +
        'determinant val 0.'
    },
    suma: {
      n: 9, titulo: 'Propietat 9 · sumar a una línia un múltiple d\'una altra no altera el determinant',
      tex: '\\det(A\') = \\det(A)',
      enun: 'És la propietat que sosté el mètode de fer zeros: mentre només sumes a una ' +
        'línia un múltiple d\'una altra, el determinant no es mou.'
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
        txt: 'A → Aᵗ (transposar)', tex: 'A \\to A^{t}',
        desc: 'Hem transposat la matriu: les files passen a ser columnes.'
      };
    }
    if (o.op === 'cambiar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'fila Lᵢ' : 'columna Lᵢ');
      j = leeIndice(o.j, n, tipo === 'fila' ? 'segona fila Lⱼ' : 'segona columna Lⱼ');
      if (i === j) {
        throw Error('Per a intercanviar dos ' + (tipo === 'fila' ? 'files' : 'columnes') +
          ' han de ser dues línies diferents: has triat dues vegades la ' +
          nombreLinea(tipo, i + 1) + '.');
      }
      return {
        M: cambiaLineas(A, tipo, i, j), prop: PROP.cambio, efecto: 'signo', factor: new Frac(-1),
        txt: lin(tipo, i + 1) + ' \u2194 ' + lin(tipo, j + 1),
        tex: linTex(tipo, i + 1) + ' \\leftrightarrow ' + linTex(tipo, j + 1),
        desc: 'Hem intercanviat la ' + nombreLinea(tipo, i + 1) + ' i la ' +
          nombreLinea(tipo, j + 1) + '.'
      };
    }
    if (o.op === 'multiplicar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'fila Lᵢ' : 'columna Lᵢ');
      k = FR(o.k);
      nueva = porK(lineaDe(A, tipo, i), k);
      return {
        M: ponLinea(A, tipo, i, nueva),
        prop: cero(k) ? PROP.ceros : PROP.porK,
        efecto: cero(k) ? 'cero' : 'factor', factor: k,
        txt: lin(tipo, i + 1) + ' \u2192 ' + pt(k) + ' \u00b7 ' + lin(tipo, i + 1),
        tex: linTex(tipo, i + 1) + ' \\to ' + S.parNegTex(FT(k)) + linTex(tipo, i + 1),
        desc: 'Hem multiplicat la ' + nombreLinea(tipo, i + 1) + ' per ' + nt(k) + '.'
      };
    }
    if (o.op === 'sumar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'fila Lᵢ' : 'columna Lᵢ');
      j = leeIndice(o.j, n, tipo === 'fila' ? 'segona fila Lⱼ' : 'segona columna Lⱼ');
      if (i === j) {
        throw Error('No pots sumar a la ' + nombreLinea(tipo, i + 1) + ' un múltiple d\'ella mateixa: ' +
          'tria una altra línia. L\'operació vàlida és Lᵢ → Lᵢ + k·Lⱼ amb i diferent de j.');
      }
      k = FR(o.k);
      nueva = sumaV(lineaDe(A, tipo, i), porK(lineaDe(A, tipo, j), k));
      return {
        M: ponLinea(A, tipo, i, nueva), prop: PROP.suma, efecto: 'igual', factor: F1(),
        txt: lin(tipo, i + 1) + ' \u2192 ' + lin(tipo, i + 1) + sumaCoefTxt(nt(k)) + lin(tipo, j + 1),
        tex: linTex(tipo, i + 1) + ' \\to ' + linTex(tipo, i + 1) + sumaCoef(FT(k)) +
          linTex(tipo, j + 1),
        desc: 'A la ' + nombreLinea(tipo, i + 1) + ' li hem sumat ' + nt(k) + ' vegades la ' +
          nombreLinea(tipo, j + 1) + '.'
      };
    }
    if (o.op === 'combinar') {
      i = leeIndice(o.i, n, tipo === 'fila' ? 'fila Lᵢ' : 'columna Lᵢ');
      j = leeIndice(o.j, n, tipo === 'fila' ? 'segona fila Lⱼ' : 'segona columna Lⱼ');
      if (i === j) {
        throw Error('Per substituir la ' + nombreLinea(tipo, i + 1) + ' per una combinació lineal ' +
          'de les altres, la línia Lⱼ ha de ser una altra diferent.');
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
        desc: 'Hem substituït la ' + nombreLinea(tipo, i + 1) + ' per una combinació lineal de ' +
          'les altres línies.'
      };
    }
    throw Error('No conec aquesta transformació. Tria una de les cinc del desplegable.');
  }

  /* Cómo queda afectado el determinante, dicho con palabras. */
  function frasesEfecto(op, dAntes, dDespues) {
    if (op.efecto === 'signo') {
      return 'el determinant <b>canvia de signe</b>: passa de ' + nt(dAntes) + ' a ' + nt(dDespues) + '.';
    }
    if (op.efecto === 'factor') {
      return 'el determinant queda <b>multiplicat per ' + nt(op.factor) + '</b>: passa de ' +
        nt(dAntes) + ' a ' + nt(dDespues) + '.';
    }
    if (op.efecto === 'cero') {
      return 'el determinant <b>s\'anul·la</b>: passa de ' + nt(dAntes) + ' a 0.';
    }
    return 'el determinant <b>no canvia</b>: continua valent ' + nt(dDespues) + '.';
  }
  function etiquetaEfecto(op) {
    if (op.efecto === 'signo') return S.badge('canvia de signe', 'no');
    if (op.efecto === 'factor') return S.badge('queda multiplicat per ' + nt(op.factor), 'info');
    if (op.efecto === 'cero') return S.badge('s\'anul·la', 'no');
    return S.badge('no canvia', 'si');
  }

  R.propiedades = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return S.shell(node, 'Laboratori de propietats',
      'Part d\'una matriu quadrada (2×2, 3×3 o 4×4) i aplica-li transformacions per a veure ' +
      '<b>què li passa al seu determinant</b>. ' + EJEMPLO + ' Tria la transformació, si actua sobre ' +
      '<b>files</b> o sobre <b>columnes</b>, els números de línia (es compten <b>des d\'1</b>) i el ' +
      'multiplicador ' + K('k') + ' (admet <code>3</code>, <code>-2</code>, <code>0,5</code> i ' +
      '<code>3/4</code>). Fes clic a <b>Aplica la transformació</b> per a encadenar-les; pots prémer <b>Desfés</b> per desfer ' +
      'l\'última o <b>Torna a començar</b> per recuperar la matriu de partida. A dalt veuràs sempre la matriu de partida i la transformada, amb ' +
      'els seus dos determinants, i sota la propietat que has usat en cada pas.',
      [
        {
          id: 'A', label: 'Matriu de partida', type: 'textarea', rows: 4,
          value: '2 1 3; 0 4 1; 5 2 6', ancho: '260px'
        },
        {
          id: 'op', label: 'Transformació', type: 'select', value: 'cambiar', ancho: '22rem',
          options: [
            { value: 'cambiar', label: 'Intercanvia dues línies: Lᵢ ↔ Lⱼ' },
            { value: 'multiplicar', label: 'Multiplica una línia per k: Lᵢ → k·Lᵢ' },
            { value: 'sumar', label: 'Suma a una línia una altra per k: Lᵢ → Lᵢ + k·Lⱼ' },
            { value: 'transponer', label: 'Transposa la matriu: A → Aᵗ' },
            { value: 'combinar', label: 'Línia = combinació lineal de les altres' }
          ]
        },
        {
          id: 'tipo', label: 'Actua sobre', type: 'select', value: 'fila', ancho: '11rem',
          options: [{ value: 'fila', label: 'files' }, { value: 'columna', label: 'columnes' }]
        },
        { id: 'i', label: 'Línia Lᵢ', type: 'number', min: 1, max: 4, value: 1, ancho: '8rem' },
        { id: 'j', label: 'Línia Lⱼ', type: 'number', min: 1, max: 4, value: 2, ancho: '8rem' },
        { id: 'k', label: 'Multiplicador k', type: 'text', value: '2', ancho: '9rem' },
        {
          id: 'aplicar', label: 'Aplica la transformació', type: 'button',
          click: function (ctl) {
            hist.push({
              op: String(ctl.op.value), tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value), j: Number(ctl.j.value), k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Desfés', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Torna a començar', type: 'button', click: function () { limpia(); } },
        chips([
          {
            txt: 'Intercanvia dues files', tip: 'F₁ ↔ F₃: el determinant canvia de signe',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'cambiar', tipo: 'fila', i: 1, j: 3, k: '2' },
            extra: limpia
          },
          {
            txt: 'Multiplica una fila per 3', tip: 'F₂ → 3·F₂: el determinant es multiplica per 3',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'multiplicar', tipo: 'fila', i: 2, j: 1, k: '3' },
            extra: limpia
          },
          {
            txt: 'Fa un zero', tip: 'F₃ → F₃ + (−3)·F₁: el determinant no canvia',
            set: { A: '1 2 3; 2 5 3; 3 8 4', op: 'sumar', tipo: 'fila', i: 3, j: 1, k: '-3' },
            extra: limpia
          },
          {
            txt: 'Transposa', tip: 'El determinant de la transposada és el mateix',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'transponer', tipo: 'fila', i: 1, j: 2, k: '2' },
            extra: limpia
          },
          {
            txt: 'Anul·la amb una combinació', tip: 'F₃ → 2·F₁ + F₂: el determinant s\'anul·la',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'combinar', tipo: 'fila', i: 3, j: 1, k: '2' },
            extra: limpia
          },
          {
            txt: 'Treballa per columnes', tip: 'C₁ ↔ C₂: les columnes es comporten igual que les files',
            set: { A: '2 1 3; 0 4 1; 5 2 6', op: 'cambiar', tipo: 'columna', i: 1, j: 2, k: '2' },
            extra: limpia
          },
          {
            txt: 'Cadena de tres passos', tip: 'Intercanvi, factor i suma: els efectes s\'acumulen',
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
            txt: 'Matriu 4×4', tip: 'Un laboratori més gran',
            set: { A: '1 2 0 1; 3 1 2 0; 0 4 1 2; 2 0 3 1', op: 'sumar', tipo: 'fila', i: 2, j: 1, k: '-3' },
            extra: limpia
          },
          {
            txt: 'Matriu 2×2 amb fraccions', tip: 'L\'aritmètica és exacta',
            set: { A: '1/2 3; 2/3 -1', op: 'multiplicar', tipo: 'fila', i: 1, j: 2, k: '6' },
            extra: limpia
          },
          {
            txt: 'Matriu a l\'atzar 3×3', tip: 'Genera una matriu nova i buida l\'historial',
            set: { op: 'cambiar', tipo: 'fila', i: 1, j: 2, k: '2' },
            extra: function (ctl) {
              limpia();
              ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 6 }));
            }
          }
        ])
      ],
      safe(function (v) {
        var A0 = leeCuad(v.A, 'la matriu de partida', 4);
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
              'Propietat ' + res.prop.n,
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
          cw: cw, det: true, rotulo: 'matriu de partida A',
          pie: 'det(A) = ' + nt(d0)
        });
        var xB = gA.x1 + 132;
        var gB = dibujaMat(xB, y0, actual, {
          cw: cw, det: true, rotulo: 'matriu transformada A′',
          rotuloCol: COL.rojo, fill: marcaFill,
          pie: 'det(A\u2032) = ' + nt(dF), pieCol: COL.rojo
        });
        var body = '';
        body += S.txt(40, 48, 'Què passa al determinant quan transformes la matriu',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, 'Matriu d\'ordre ' + n + ' \u00b7 ' + nOk +
          (nOk === 1 ? ' transformació aplicada' : ' transformacions aplicades'),
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + gB.svg;
        var yMed = y0 + gA.H / 2;
        body += S.line(gA.x1 + 18, yMed, xB - 18, yMed, COL.eje, 2.6);
        body += S.poly([[xB - 18, yMed], [xB - 34, yMed - 9], [xB - 34, yMed + 9]], COL.eje, COL.eje);
        var rotOp = ultima ? ultima.txt : 'sense transformar';
        body += S.txt((gA.x1 + xB) / 2, yMed - 20, rotOp,
          { size: 17, weight: '700', fill: COL.rojo, family: FAM_OP });
        var yPie = y0 + gA.H + 78;
        var relacion;
        if (cero(d0) && cero(dF)) relacion = 'det(A\u2032) = det(A) = 0';
        else if (igF(dF, d0)) relacion = 'det(A\u2032) = det(A) = ' + nt(dF);
        else if (igF(dF, d0.opuesto())) relacion = 'det(A\u2032) = \u2212det(A) = ' + nt(dF);
        else if (cero(dF)) relacion = 'det(A\u2032) = 0  (i det(A) = ' + nt(d0) + ')';
        else if (!cero(d0)) relacion = 'det(A\u2032) = ' + nt(dF.entre(d0)) + ' \u00b7 det(A) = ' + nt(dF);
        else relacion = 'det(A) = 0 i det(A\u2032) = ' + nt(dF);
        body += S.txt(40, yPie, relacion,
          { size: 22, weight: '700', anchor: 'start', fill: COL.azulOsc, family: FAM_OP });
        var W = gB.x1 + 48, H = yPie + 40;
        var h = figura(body, W, H, 'Matriu de partida i matriu transformada amb els seus determinants',
          'A l\'esquerra, el determinant de partida; a la dreta, el que queda després de les ' +
          'transformacions aplicades.');

        /* --- avisos del último intento --- */
        h += avisos(avs);

        /* --- la propiedad usada en el último paso --- */
        if (ultima) {
          h += propBox(ultima.prop.titulo,
            parrafo(ultima.desc + ' Segons aquesta propietat, ' +
              frasesEfecto(ultima, pasos[pasos.length - 1].antes, pasos[pasos.length - 1].despues)) +
            KD(ultima.prop.tex) +
            parrafo(ultima.prop.enun));
        } else {
          h += pista('Encara no has aplicat cap transformació: tria una al desplegable, ' +
            'ajusta les línies i prem <b>Aplica la transformació</b>. Prova primer d\'intercanviar ' +
            'dues files i fixa\'t en el signe del determinant.');
        }

        /* --- tabla con la cadena completa --- */
        if (filas.length) {
          h += titulillo('Cadena de transformacions aplicades');
          h += S.tabla(['pas', 'operació', 'propietat', 'determinant', 'efecte'], filas);
          h += KD(acumTex.join('\\ ,\\quad '));
        }

        /* --- comprobación numérica exacta --- */
        h += titulillo('Comprovació numèrica');
        var cuentas = [];
        cuentas.push('det(A) = <b>' + nt(d0) + '</b>');
        cuentas.push('det(A\u2032) = <b>' + nt(dF) + '</b>');
        if (!cero(d0)) cuentas.push('det(A\u2032) : det(A) = <b>' + nt(dF.entre(d0)) + '</b>');
        cuentas.push('ordre = <b>' + n + '</b>');
        h += S.kvs(cuentas);

        var factorTeorico = F1();
        pasos.forEach(function (p) {
          if (p.op.efecto === 'signo') factorTeorico = factorTeorico.por(new Frac(-1));
          else if (p.op.efecto === 'factor') factorTeorico = factorTeorico.por(p.op.factor);
          else if (p.op.efecto === 'cero') factorTeorico = F0();
        });
        var previsto = d0.por(factorTeorico);
        h += parrafo(igF(previsto, dF)
          ? S.badge('les propietats encerten', 'si') + ' Encadenant els efectes de les ' +
            pasos.length + (pasos.length === 1 ? ' transformació' : ' transformacions') + ', el determinant ' +
            'hauria de quedar multiplicat per ' + K(FT(factorTeorico)) + ', és a dir ' +
            K(FT(d0) + '\\cdot' + FT(factorTeorico) + '=' + FT(previsto)) + ', i el càlcul directe del ' +
            'determinant de ' + K('A\'') + ' dona exactament ' + K(FT(dF)) + '. ' +
            'Les propietats no són un truc: són una drecera exacta.'
          : S.badge('atenció', 'info') + ' La cadena de propietats preveia ' + K(FT(previsto)) +
            ' i el càlcul directe dona ' + K(FT(dF)) + '. Repassa l\'historial: alguna transformació ' +
            'ha anul·lat el determinant i a partir d\'aquí ja no es pot recuperar el valor.');

        /* --- recordatorio de las tres reglas --- */
        h += titulillo('Les tres regles que cal tenir sempre presents');
        h += S.tabla(['operació', 'efecte sobre el determinant', 'propietat'], [
          [K('L_i \\leftrightarrow L_j'), 'canvia de <b>signe</b>', 'propietat 3'],
          [K('L_i \\to k\\,L_i'), 'queda <b>multiplicat per ' + K('k') + '</b>', 'propietat 5'],
          [K('L_i \\to L_i + k\\,L_j'), '<b>no canvia</b>', 'propietat 9']
        ]);
        h += parrafo('I les dues que anul·len: una línia de zeros (propietat 2) i una línia que sigui ' +
          'combinació lineal de les altres (propietat 8), en particular dues línies iguals o ' +
          'proporcionals (propietats 4 i 6).');
        return h;
      }));
  };

  /* ==================================================================
     3 · applet «triangular» · triangulares, diagonales y triangulación
     ================================================================== */

  /* Nombre de la matriz según su forma. */
  function formaDe(A) {
    var sup = S.esTriangularSup(A), inf = S.esTriangularInf(A);
    if (S.esIdentidad(A)) return { clave: 'identidad', nombre: 'la matriu identitat', tri: true };
    if (sup && inf && S.esEscalar(A)) return { clave: 'escalar', nombre: 'una matriu escalar', tri: true };
    if (sup && inf) return { clave: 'diagonal', nombre: 'una matriu diagonal', tri: true };
    if (sup) return { clave: 'superior', nombre: 'una matriu triangular superior', tri: true };
    if (inf) return { clave: 'inferior', nombre: 'una matriu triangular inferior', tri: true };
    return { clave: 'ninguna', nombre: 'una matriu que no és triangular', tri: false };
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
          desc: 'El pivot de la columna ' + (j + 1) + ' era 0, així que intercanviem la fila ' +
            (j + 1) + ' amb la fila ' + (r + 1) + '. Aquest intercanvi <b>canvia el signe</b> del ' +
            'determinant, i per això queda anotat.',
          matriz: M, cambiaSigno: true
        });
      }
      for (i = j + 1; i < n; i++) {
        if (cero(M.a[i][j])) continue;
        k = M.a[i][j].entre(M.a[j][j]).opuesto();
        M = ponLinea(M, 'fila', i, sumaV(lineaDe(M, 'fila', i), porK(lineaDe(M, 'fila', j), k)));
        pasos.push({
          txt: 'F' + sub(i + 1) + ' \u2192 F' + sub(i + 1) + sumaCoefTxt(nt(k)) + 'F' + sub(j + 1),
          tex: 'F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '}' + sumaCoef(FT(k)) +
            'F_{' + (j + 1) + '}',
          desc: 'Fem un zero a la fila ' + (i + 1) + ' de la columna ' + (j + 1) +
            ' sumant-li ' + nt(k) + ' vegades la fila ' + (j + 1) + '. El determinant <b>no canvia</b>.',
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
    return S.shell(node, 'Determinant d\'una matriu triangular',
      'El determinant d\'una matriu <b>triangular</b> (o diagonal) és el <b>producte dels elements ' +
      'de la diagonal principal</b>. ' + EJEMPLO + ' L\'applet reconeix si el que has escrit és ' +
      'triangular superior, triangular inferior, diagonal, escalar o la identitat, i ressalta la ' +
      'diagonal en la figura. Si tries <b>Triangular pas a pas</b>, agafa la matriu que sigui i la ' +
      'converteix en triangular usant només ' + K('F_i \\to F_i + k\\,F_j') + ', que <b>no canvia</b> el ' +
      'determinant: veuràs com el valor es manté fins que al final n\'hi ha prou amb multiplicar la ' +
      'diagonal. Exemple copiable de matriu triangular: <code>2 5 1; 0 3 4; 0 0 -1</code>.',
      [
        {
          id: 'A', label: 'Matriu quadrada', type: 'textarea', rows: 4,
          value: '2 5 1; 0 3 4; 0 0 -1', ancho: '260px'
        },
        {
          id: 'modo', label: 'Què vull veure', type: 'select', value: 'detectar', ancho: '20rem',
          options: [
            { value: 'detectar', label: 'Analitza la matriu tal com està' },
            { value: 'triangular', label: 'Triangular pas a pas' }
          ]
        },
        chips([
          {
            txt: 'Triangular superior', tip: 'Zeros per sota de la diagonal',
            set: { A: '2 5 1; 0 3 4; 0 0 -1', modo: 'detectar' }
          },
          {
            txt: 'Triangular inferior', tip: 'Zeros per sobre de la diagonal',
            set: { A: '3 0 0; -2 4 0; 1 5 2', modo: 'detectar' }
          },
          {
            txt: 'Diagonal', tip: 'Només hi ha diagonal principal',
            set: { A: '4 0 0; 0 -3 0; 0 0 5', modo: 'detectar' }
          },
          {
            txt: 'Escala 3·I', tip: 'Tots els elements de la diagonal són iguals',
            set: { A: '3 0 0; 0 3 0; 0 0 3', modo: 'detectar' }
          },
          {
            txt: 'Identitat', tip: 'El determinant de la identitat val 1',
            set: { A: '1 0 0; 0 1 0; 0 0 1', modo: 'detectar' }
          },
          {
            txt: 'Un zero a la diagonal', tip: 'Basta un zero en la diagonal per a anul·lar el determinant',
            set: { A: '2 7 1; 0 0 4; 0 0 -5', modo: 'detectar' }
          },
          {
            txt: 'Triangular pas a pas', tip: 'Una matriu qualsevol es converteix en triangular',
            set: { A: '2 1 3; 4 5 6; 1 0 8', modo: 'triangular' }
          },
          {
            txt: 'Triangular una 4×4', tip: 'El mètode funciona en qualsevol ordre',
            set: { A: '1 2 0 1; 3 1 2 0; 0 4 1 2; 2 0 3 1', modo: 'triangular' }
          },
          {
            txt: 'Pivot nul', tip: 'Cal intercanviar dues files: el signe canvia',
            set: { A: '0 2 1; 3 1 4; 1 5 2', modo: 'triangular' }
          },
          {
            txt: 'Triangular 5×5', tip: 'Un determinant gran que surt d\'un cop d\'ull',
            set: { A: '2 1 3 4 5; 0 3 1 2 6; 0 0 -1 7 1; 0 0 0 2 3; 0 0 0 0 4', modo: 'detectar' }
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'la matriu', 5);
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
          rotulo: 'matriu d\'ordre ' + n + ' \u00b7 ' + forma.nombre,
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
        body += S.txt(40, 48, 'La diagonal principal mana: en una matriu triangular el determinant és el seu producte',
          { size: 19, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, forma.tri
          ? 'Aquesta matriu és ' + forma.nombre + '.'
          : 'Aquesta matriu no és triangular: hi ha elements no nuls als dos costats de la diagonal.',
          { size: 17, weight: '600', anchor: 'start', fill: forma.tri ? COL.verde : COL.rojo });
        body += g.svg;
        body += S.line(g.cx(0) - cw / 2 + 8, g.cy(0) - 22, g.cx(n - 1) + cw / 2 - 8, g.cy(n - 1) + 22,
          COL.naranja, 3, '8 6');
        var xTxt = g.x1 + 40;
        body += S.txt(xTxt, g.cy(0) + 6, 'diagonal principal:',
          { size: 18, weight: '700', anchor: 'start', fill: COL.naranja });
        body += S.txt(xTxt, g.cy(0) + 36, prodTxt(diag) + ' = ' + nt(prodDiag),
          { size: 22, weight: '700', anchor: 'start', fill: COL.texto, family: FAM_OP });
        body += S.txt(xTxt, g.cy(0) + 72, forma.tri
          ? 'det(A) = ' + nt(dA) + '   just el producte de la diagonal'
          : 'det(A) = ' + nt(dA) + '  ≠ el producte de la diagonal (' + nt(prodDiag) + ')',
          { size: 20, weight: '700', anchor: 'start', fill: forma.tri ? COL.verde : COL.rojo, family: FAM_OP });
        var W = Math.max(g.x1 + 48, xTxt + 520), H = g.y1 + 80;
        var h = figura(body, W, H, 'Diagonal principal de la matriu i el seu producte',
          'La diagonal principal va de la cantonada superior esquerra a la inferior dreta: ' +
          'elements ' + K('a_{ii}') + '.');

        /* --- lectura de lo detectado --- */
        h += S.kvs([
          'ordre = <b>' + n + '</b>',
          'forma = <b>' + forma.nombre + '</b>',
          'producte de la diagonal = <b>' + nt(prodDiag) + '</b>',
          'det(A) = <b>' + nt(dA) + '</b>'
        ]);

        if (forma.tri) {
          h += propBox('Propietat 11 · determinant d\'una matriu triangular',
            parrafo('Com que la matriu és ' + forma.nombre + ', el determinant és directament el ' +
              'producte dels elements de la diagonal principal, sense desenvolupar res:') +
            KD(S.detTex(A) + '=' + prodTex(diag) + '=' + FT(prodDiag)) +
            parrafo(cero(prodDiag)
              ? 'Aquí hi ha un <b>zero en la diagonal</b>, i un sol zero només n\'hi ha prou perquè tot el producte ' +
                'sigui 0: el determinant s\'anul·la i la matriu és singular.'
              : 'Per això convé tant triangular abans de calcular: quan la matriu és ' +
                'triangular, el determinant surt d\'un cop d\'ull.'));
          if (n >= 2 && n <= 4) {
            var perms = [];
            (function rec(act) {
              if (act.length === n) { perms.push(act.slice()); return; }
              for (var j = 0; j < n; j++) {
                if (act.indexOf(j) < 0) { act.push(j); rec(act); act.pop(); }
              }
            })([]);
            var filasS = perms.map(function (p, q) {
              var sg = 1, x, y, valor = F1(), nombres = [], cifras = [];
              for (x = 0; x < n; x++) {
                for (y = x + 1; y < n; y++) if (p[x] > p[y]) sg = -sg;
                var f = A.a[x][p[x]];
                valor = valor.por(f);
                nombres.push('a_{' + (x + 1) + (p[x] + 1) + '}');
                cifras.push(cero(f) ? '\\textcolor{#c0392b}{\\mathbf{0}}'
                  : (x && f.n < 0n ? '\\left(' + FT(f) + '\\right)' : FT(f)));
              }
              return { clase: q === 0 ? 'detb-ok' : '', celdas: [
                K((sg > 0 ? '+' : '-') + nombres.join('\\,')), K(cifras.join('\\cdot ')),
                K(FT(sg > 0 ? valor : valor.opuesto()))] };
            });
            h += titulillo('Els ' + n + '! = ' + perms.length + ' sumands, un a un');
            h += parrafo('Cada sumand agafa un element de cada fila i de cada columna. En <b style="color:#c0392b">vermell</b>, ' +
              'els factors nuls que l\'anul·len: només pot quedar dret el de la diagonal.');
            h += S.tabla(['sumand', 'factors', 'amb el seu signe'], filasS);
          } else if (n > 4) {
            h += pista('Amb ' + n + '! = 120 sumands ja no es llisten, però passa el mateix: tots menys el de la diagonal tenen algun factor nul.');
          }
          if (forma.clave === 'identidad') {
            h += parrafo(S.badge('cas especial', 'si') + ' La identitat té uns en tota la diagonal, ' +
              'així que ' + K('\\left|I_{' + n + '}\\right| = 1') + '. És el determinant més fàcil del tema.');
          } else if (forma.clave === 'escalar') {
            h += parrafo(S.badge('matriu escalar', 'info') + ' Una matriu escalar és ' + K('k\\cdot I') +
              ', i el seu determinant és ' + K('k^{' + n + '}') + ' perquè hi ha ' + n + ' factors iguals en la ' +
              'diagonal: aquí ' + K(FT(A.a[0][0]) + '^{' + n + '} = ' + FT(prodDiag)) + '. ' +
              'És el cas particular de ' + K('\\left|kA\\right| = k^{n}\\left|A\\right|') + '.');
          }
        } else {
          h += parrafo(S.badge('encara no és triangular', 'no') + ' El producte de la diagonal val ' +
            K(FT(prodDiag)) + ' i el determinant val ' + K(FT(dA)) + ': <b>no coincideixen</b>. ' +
            'Multiplica la diagonal només val quan la matriu ja és triangular. ' +
            'Tria <b>Triangular pas a pas</b> per a portar-la a aquesta forma sense canviar el determinant.');
        }

        /* --- triangulación paso a paso --- */
        if (v.modo === 'triangular') {
          var T = triangula(A);
          h += titulillo('Triangulació pas a pas');
          h += parrafo('Només s\'usen dues operacions: ' + K('F_i \\to F_i + k\\,F_j') + ', que <b>no ' +
            'altera</b> el determinant, i, quan el pivot és 0, un intercanvi de files, que li ' +
            '<b>canvia el signe</b> i queda anotat.');
          if (!T.pasos.length) {
            h += pista('No hi ha cap operació: la matriu ja era triangular superior.');
          }
          /* Los pasos se numeran DESDE 1, igual que las líneas y que el
              resto del tema: el paso 1 es la matriz de partida. */
          h += S.paso('1', '<p>' + S.texifica('Matriu de partida, amb ' +
            K('\\det(A) = ' + FT(dA)) + '.') + '</p>' + KD(S.detTex(A)), 'detb-paso0');
          var dPaso = dA, signoAcum = 1;
          T.pasos.forEach(function (p, q) {
            if (p.cambiaSigno) signoAcum = -signoAcum;
            var dAhora = det(p.matriz);
            h += S.paso(String(q + 2),
              '<p>' + S.texifica(p.desc) + '</p>' + KD(p.tex) + KD(S.detTex(p.matriz)) +
              '<p>' + S.texifica('Determinant ara: ' + K(FT(dAhora)) +
                (igF(dAhora, dPaso) ? ' — <b>el mateix d\'abans</b>.'
                  : ' — ha canviat de signe respecte de ' + K(FT(dPaso)) + '.')) + '</p>',
              p.cambiaSigno ? 'detb-ko' : 'detb-ok');
            dPaso = dAhora;
          });
          var dFin = prodDe(T.diagonal);
          h += titulillo('Ja està: es multiplica la diagonal');
          h += KD(S.detTex(T.matriz) + '=' + prodTex(T.diagonal) + '=' + FT(dFin));
          h += parrafo(T.signo < 0
            ? 'Hi ha hagut un nombre senar d\'intercanvis de files, així que cal <b>canviar el ' +
              'signe</b> al final: ' + K('\\det(A) = -\\left(' + FT(dFin) + '\\right) = ' + FT(T.total)) + '.'
            : 'No hi ha hagut canvis de signe, així que el determinant de la matriu triangular és ' +
              'directament el de la matriu de partida: ' + K('\\det(A) = ' + FT(T.total)) + '.');
          h += parrafo(igF(T.total, dA)
            ? S.badge('comprovat', 'si') + ' El valor obtingut triangulant, ' + K(FT(T.total)) +
              ', coincideix exactament amb el determinant calculat de manera directa, ' + K(FT(dA)) + '.'
            : S.badge('atenció', 'no') + ' Els dos camins no coincideixen: revisa els passos.');
          h += S.tabla(['pas', 'operació', 'Canvia el determinant?'],
            [['1', 'matriu de partida', S.badge('valor inicial', 'info')]].concat(
              T.pasos.map(function (p, q) {
                return [String(q + 2), K(p.tex),
                  p.cambiaSigno ? S.badge('sí: canvia de signe', 'no') : S.badge('no', 'si')];
              })));
        }

        h += parrafo(S.badge('per a l\'examen', 'info') + ' Dues idees per a emportar-se: el determinant d\'' +
          'una triangular és el producte de la diagonal, i triangular una matriu amb ' +
          K('F_i \\to F_i + k\\,F_j') + ' és gratis, perquè aquesta operació no toca el determinant. ' +
          'Juntes, converteixen qualsevol determinant en una multiplicació.');
        return h;
      }));
  };

  /* ==================================================================
     4 · applet «productoDet» · |A·B| = |A|·|B|
     ================================================================== */
  R.productoDet = function (node) {
    return S.shell(node, 'El determinant d\'un producte',
      'Escriu <b>dues matrius quadrades del mateix ordre</b>, per files i separant les files amb «;»: ' +
      'per exemple ' + K('A') + ' = <code>2 1; 3 4</code> i ' + K('B') + ' = <code>1 0; -2 5</code>. ' +
      'També valen fraccions (<code>1/2 3; 0 -2</code>) i decimals amb coma (<code>0,5 1; 2 3</code>). ' +
      'L\'applet calcula ' + K('A\\cdot B') + ' i compara ' + K('\\left|A\\cdot B\\right|') + ' amb ' +
      K('\\left|A\\right|\\cdot\\left|B\\right|') + ': surten <b>sempre</b> iguals. I just a sota fa ' +
      'la mateixa prova amb la <b>suma</b>, on la igualtat <b>falla</b>: ' +
      K('\\left|A + B\\right| \\ne \\left|A\\right| + \\left|B\\right|') + '. A la taula hi surten també ' + K('B\\cdot A') + ' i ' + K('A^{3}') + '.',
      [
        { id: 'A', label: 'Matriu A', type: 'textarea', rows: 3, value: '2 1; 3 4', ancho: '220px' },
        { id: 'B', label: 'Matriu B', type: 'textarea', rows: 3, value: '1 0; -2 5', ancho: '220px' },
        chips([
          { txt: 'Dues matrius 2×2', tip: 'El cas bàsic', set: { A: '2 1; 3 4', B: '1 0; -2 5' } },
          { txt: 'Dues matrius 3×3', tip: 'La propietat val en qualsevol ordre',
            set: { A: '1 2 0; 3 -1 2; 0 4 1', B: '2 0 1; 1 3 -1; 0 2 2' } },
          { txt: 'B singular', tip: 'Si |B| = 0, el producte també té determinant 0',
            set: { A: '2 1; 3 4', B: '2 4; 1 2' } },
          { txt: 'B = identitat', tip: 'Multiplicar per la identitat no canvia res',
            set: { A: '2 1 3; 0 4 1; 5 2 6', B: '1 0 0; 0 1 0; 0 0 1' } },
          { txt: 'B = inversa de A', tip: 'El producte és la identitat i els determinants són inversos',
            set: { A: '2 1; 3 4', B: '4/5 -1/5; -3/5 2/5' } },
          { txt: 'Contraexemple de la suma', tip: 'Aquí es veu claríssim que |A + B| no és |A| + |B|',
            set: { A: '1 0; 0 1', B: '1 0; 0 1' } },
          { txt: 'Amb fraccions', tip: 'Aritmètica exacta', set: { A: '1/2 1/3; 2 -1', B: '3 1/4; 1/5 2' } },
          { txt: 'Matrius a l\'atzar 3×3', tip: 'Comprova-ho amb matrius noves', set: {},
            extra: function (ctl) {
              ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -4, max: 5 }));
              ctl.B.value = S.matTxt(S.matAleatoria(3, 3, { min: -4, max: 5 }));
            } }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'la matriu A', 4);
        var B = leeCuad(v.B, 'la matriu B', 4);
        if (A.f !== B.f) {
          throw Error('La matriu A és d\'ordre ' + A.f + ' i la matriu B és d\'ordre ' + B.f +
            '. Per poder multiplicar-les i comparar els seus determinants han de ser del mateix ordre: ' +
            'escriu les dues amb ' + A.f + ' files i ' + A.f + ' columnes.');
        }
        var n = A.f;
        var AB = S.matProd(A, B), BA = S.matProd(B, A), A3 = S.matProd(S.matProd(A, A), A);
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
        body += S.txt(40, 48, 'El determinant d\'un producte és el producte dels determinants',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, 'Dues matrius quadrades d\'ordre ' + n +
          ': primer es multipliquen les matrius i després es calcula un sol determinant',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + gB.svg + gC.svg;
        var yMed = y0 + gA.H / 2;
        body += operador((gA.x1 + xB) / 2, yMed, '\u00b7');
        body += operador((gB.x1 + xC) / 2, yMed, '=');
        var yPie = y0 + gA.H + 96;
        body += S.txt(40, yPie, 'det(A) \u00b7 det(B) = ' + pt(dA) + ' \u00b7 ' + pt(dB) + ' = ' + nt(producto),
          { size: 22, weight: '700', anchor: 'start', fill: COL.verde, family: FAM_OP });
        body += S.txt(40, yPie + 34, 'det(A \u00b7 B) = ' + nt(dAB) +
          (igF(dAB, producto) ? '   \u2192 coincideixen' : '   → NO coincideixen'),
          { size: 22, weight: '700', anchor: 'start', fill: igF(dAB, producto) ? COL.verde : COL.rojo,
            family: FAM_OP });
        var W = gC.x1 + 46, H = yPie + 60;
        var h = figura(body, W, H, 'Producte de dues matrius i els seus tres determinants',
          'Els tres determinants de la figura: el ' + K('A') + ', el de ' + K('B') + ' i el del ' +
          'producte ' + K('A\\cdot B') + '.');

        h += propBox('Propietat 10 · determinant d\'un producte',
          KD('\\left|A\\cdot B\\right| = \\left|A\\right|\\cdot\\left|B\\right|') +
          parrafo('Amb aquestes dues matrius:') +
          KD('\\left|A\\cdot B\\right| = ' + FT(dAB) + '\\qquad ' +
            '\\left|A\\right|\\cdot\\left|B\\right| = ' + FT(dA) + '\\cdot' + FT(dB) + ' = ' + FT(producto)) +
          parrafo(igF(dAB, producto)
            ? S.badge('la propietat es compleix', 'si') + ' Els dos camins donen ' + K(FT(dAB)) +
              '. Fixa\'t en l\'estalvi: calcular ' + K('A\\cdot B') + ' costa ' + (n * n * n) +
              ' productes i després un determinant d\'ordre ' + n + '; en canvi ' +
              K('\\left|A\\right|\\cdot\\left|B\\right|') + ' són dos determinants i una multiplicació.'
            : S.badge('revisa les dades', 'no') + ' Amb aquests nombres no coincideixen, cosa que només pot ser ' +
              'ocórrer si les matrius no són quadrades del mateix ordre.'));

        h += titulillo('Els càlculs, un al costat de l\'altre');
        h += S.tabla(['què es calcula', 'matriu', 'determinant'], [
          [K('A'), KD(S.matTex(A)), K(FT(dA))],
          [K('B'), KD(S.matTex(B)), K(FT(dB))],
          [K('A\\cdot B'), KD(S.matTex(AB)), K(FT(dAB))],
          [K('B\\cdot A'), KD(S.matTex(BA)), K(FT(det(BA)))],
          [K('A^{3}'), KD(S.matTex(A3)), K(FT(det(A3)))]
        ]);

        /* --- consecuencias --- */
        var cons = [];
        if (cero(dA) || cero(dB)) {
          cons.push('Com que ' + (cero(dA) ? K('\\left|A\\right| = 0') : K('\\left|B\\right| = 0')) +
            ', el producte té determinant 0 sense necessitat de calcular-lo: n\'hi ha prou que <b>un</b> ' +
            'dels factors sigui singular perquè el producte ho sigui.');
        }
        if (S.esIdentidad(AB)) {
          cons.push('El producte ha donat la <b>identitat</b>, de manera que ' +
            K('\\left|A\\right|\\cdot\\left|B\\right| = 1') + ': ' + K('B') + ' és la inversa de ' +
            K('A') + ' i els seus determinants són inversos un de l\'altre.');
        }
        if (!cero(dA) && !cero(dB)) {
          cons.push('Cap dels dos determinants és 0, de manera que les dues matrius són <b>regulars</b> ' +
            'i el seu producte també: ' + K('\\left|A\\cdot B\\right| = ' + FT(dAB) + ' \\ne 0') + '.');
        }
        cons.push(S.matIgual(AB, BA)
          ? 'Amb aquestes dues matrius ' + K('B\\cdot A = A\\cdot B') + ', així que també coincideixen els determinants.'
          : 'Tot i que ' + K('B\\cdot A \\ne A\\cdot B') + ', els dos productes tenen el <b>mateix determinant</b>: ' +
            K('\\left|B\\cdot A\\right| = ' + FT(det(BA))) + '.');
        cons.push('Amb la tercera potència: ' + K('\\left|A^{3}\\right| = ' + FT(det(A3)) + ' = \\left|A\\right|^{3}') + '.');
        cons.push('D\'aquesta propietat també surt ' + K('\\left|A^{n}\\right| = \\left|A\\right|^{n}') +
          ' i, quan existeix la inversa, ' +
          K('\\left|A^{-1}\\right| = \\dfrac{1}{\\left|A\\right|}') + '.');
        h += titulillo('Què es dedueix d\'aquí');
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
        b2 += S.txt(40, 46, 'I ara el parany: amb la SUMA no funciona',
          { size: 20, weight: '700', anchor: 'start', fill: COL.rojo });
        b2 += hA.svg + hB.svg + hC.svg;
        var yM2 = y2 + hA.H / 2;
        b2 += operador((hA.x1 + xb2) / 2, yM2, '+');
        b2 += operador((hB.x1 + xc2) / 2, yM2, '=');
        var yP2 = y2 + hA.H + 96;
        b2 += S.txt(40, yP2, 'det(A) + det(B) = ' + nt(dA) + ' + ' + pt(dB) + ' = ' + nt(sumaDets),
          { size: 22, weight: '700', anchor: 'start', fill: COL.gris, family: FAM_OP });
        b2 += S.txt(40, yP2 + 34, 'det(A + B) = ' + nt(dSU) + '   ' +
          (igF(dSU, sumaDets) ? '≈ aquí coincideixen per casualitat' : '\u2260 ' + nt(sumaDets)),
          { size: 22, weight: '700', anchor: 'start',
            fill: igF(dSU, sumaDets) ? COL.naranja : COL.rojo, family: FAM_OP });
        h += titulillo('Contraexemple: el determinant d\'una suma');
        h += figura(b2, hC.x1 + 46, yP2 + 60, 'La suma de dues matrius i els seus determinants',
          'Cal sumar primer les matrius i calcular després un únic determinant: ' +
          'el resultat no té per què ser la suma dels dos determinants.');
        h += (igF(dSU, sumaDets)
          ? mal('<b>Compte amb aquest cas.</b> Amb aquestes dues matrius concretes ha sortit ' +
              K('\\left|A + B\\right| = \\left|A\\right| + \\left|B\\right| = ' + FT(dSU)) +
              ', però és una <b>casualitat</b>, no una propietat. Canvia un nombre qualsevol de ' +
              K('B') + ' i veuràs que la igualtat es trenca a l\'instant.')
          : mal('<b>' + K('\\left|A + B\\right| \\ne \\left|A\\right| + \\left|B\\right|') + '.</b> ' +
              'Aquí ' + K('\\left|A + B\\right| = ' + FT(dSU)) + ' mentre que ' +
              K('\\left|A\\right| + \\left|B\\right| = ' + FT(sumaDets)) + '. No hi ha propietat ' +
              'que relacioni el determinant d\'una suma amb els determinants dels sumands: és l\'' +
              'error més repetit del tema.'));
        h += parrafo('El que sí que existeix és la <b>propietat 7</b>, que s\'assembla però diu una altra cosa: si ' +
          '<b>una sola línia</b> de la matriu és suma de dos sumands i <b>la resta de la matriu es ' +
          'repeteix igual</b>, llavors el determinant sí que es parteix en dos. Això es veu en l\'applet ' +
          'següent, i no és el mateix que sumar dues matrius senceres.');
        return h;
      }));
  };

  /* ==================================================================
     5 · applet «sumaNoSuma» · descomposición de una línea en suma
     ================================================================== */
  R.sumaNoSuma = function (node) {
    return S.shell(node, 'Una línia que és suma de dos sumands',
      'La <b>propietat 7</b> diu que si una línia d\'un determinant és <b>suma de dos sumands</b>, ' +
      'el determinant es parteix en la <b>suma de dos determinants</b> que només es diferencien en aquesta ' +
      'línia. ' + EJEMPLO + ' Tria si es reparteix una <b>fila</b> o una <b>columna</b>, el seu número (es ' +
      'compta <b>des d\'1</b>) i escriu el <b>primer sumand</b> com una llista de nombres separats ' +
      'per espais: per exemple, per a la fila 2 de <code>3 1 2; 5 4 7; 1 0 6</code> pots escriure ' +
      '<code>2 1 3</code>, i el segon sumand es calcula sol (<code>3 3 4</code>). ' +
      'Admet negatius, decimals amb coma i fraccions.',
      [
        {
          id: 'A', label: 'Matriu quadrada', type: 'textarea', rows: 4,
          value: '3 1 2; 5 4 7; 1 0 6', ancho: '250px'
        },
        {
          id: 'tipo', label: 'Línia que es reparteix', type: 'select', value: 'fila', ancho: '11rem',
          options: [{ value: 'fila', label: 'una fila' }, { value: 'columna', label: 'una columna' }]
        },
        { id: 'i', label: 'Número de línia', type: 'number', min: 1, max: 4, value: 2, ancho: '9rem' },
        {
          id: 'u', label: 'Primer sumand', type: 'text', value: '2 1 3', ancho: '15rem',
          place: '2 1 3'
        },
        chips([
          { txt: 'Repartició de la fila 2', tip: 'F₂ = (2 1 3) + (3 3 4)',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 2, u: '2 1 3' } },
          { txt: 'Repartició de la columna 1', tip: 'La propietat val igual per columnes',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'columna', i: 1, u: '1 2 0' } },
          { txt: 'Repartiment amb zeros', tip: 'Un sumand amb zeros deixa un determinant molt fàcil',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 2, u: '5 0 0' } },
          { txt: 'Repartiment amb negatius', tip: 'S\'admeten sumands negatius',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 3, u: '-1 2 4' } },
          { txt: 'Un dels trossos s\'anul·la', tip: 'El primer sumand repeteix una altra fila: aquest determinant és 0',
            set: { A: '3 1 2; 5 4 7; 1 0 6', tipo: 'fila', i: 2, u: '3 1 2' } },
          { txt: 'Matriu 2×2', tip: 'El cas més petit possible',
            set: { A: '4 7; 2 5', tipo: 'fila', i: 1, u: '1 3' } },
          { txt: 'Matriu 4×4', tip: 'La propietat no depèn de l\'ordre',
            set: { A: '2 1 0 3; 1 4 2 1; 0 2 5 1; 3 1 1 2', tipo: 'fila', i: 3, u: '0 1 2 0' } },
          { txt: 'Amb fraccions', tip: 'Repartiment exacte amb fraccions',
            set: { A: '1/2 3 1; 2 1 4; 0 5 2', tipo: 'fila', i: 1, u: '1/4 1 0' } }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'la matriu', 4);
        var n = A.f;
        var tipo = v.tipo === 'columna' ? 'columna' : 'fila';
        var i = leeIndice(v.i, n, tipo === 'fila' ? 'fila' : 'columna');
        var linea = lineaDe(A, tipo, i);

        var crudo = String(v.u === undefined ? '' : v.u).trim();
        if (crudo === '') {
          throw Error('Falta el primer sumand: escriu ' + n + ' nombres separats per espais, ' +
            'per exemple ' + linea.map(function () { return '1'; }).join(' ') + '.');
        }
        var trozos = crudo.replace(/[;,\t]+/g, ' ').split(/\s+/).filter(function (t) { return t !== ''; });
        /* las comas son separador decimal en castellano: si el alumno ha escrito
           «0,5 1 2» hay que releerlo con el analizador de la capa */
        if (/\d,\d/.test(crudo)) {
          trozos = crudo.trim().split(/\s+/).filter(function (t) { return t !== ''; });
        }
        if (trozos.length !== n) {
          throw Error('El primer sumand ha de tenir ' + n + ' nombres (un per cada element de la ' +
            nombreLinea(tipo, i + 1) + ') i has escrit ' + trozos.length + '. ' +
            'Separa\'ls amb espais, per exemple ' + linea.map(function () { return '1'; }).join(' ') + '.');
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
          cw: cw, ch: 66, det: true, rotulo: 'determinant de partida',
          fill: resaltaLinea(tipo, i, HI.celda),
          sub: function (r, c) {
            var dentro = (tipo === 'fila' && r === i) || (tipo === 'columna' && c === i);
            if (!dentro) return null;
            var q = tipo === 'fila' ? c : r;
            return nt(u[q]) + ' + ' + pt(w[q]);
          },
          pie: 'val ' + nt(dA)
        });
        var x1 = gA.x1 + 76;
        var g1 = dibujaCeldas(x1, y0, n, n, function (r, c) { return nt(A1.a[r][c]); }, {
          cw: cw, ch: 66, det: true, rotulo: 'primer sumand en la línia', rotuloCol: COL.verde,
          fill: resaltaLinea(tipo, i, HI.ok), pie: 'val ' + nt(d1), pieCol: COL.verde
        });
        var x2 = g1.x1 + 76;
        var g2 = dibujaCeldas(x2, y0, n, n, function (r, c) { return nt(A2.a[r][c]); }, {
          cw: cw, ch: 66, det: true, rotulo: 'segon sumand en la línia', rotuloCol: COL.morado,
          fill: resaltaLinea(tipo, i, HI.fila), pie: 'val ' + nt(d2), pieCol: COL.morado
        });
        var body = '';
        body += S.txt(40, 48, 'Un determinant amb una línia repartida es parteix en dos determinants',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 80, 'Es reparteix la ' + nombreLinea(tipo, i + 1) +
          '; les altres línies es copien tal qual en els dos determinants',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + g1.svg + g2.svg;
        var yMed = y0 + gA.H / 2;
        body += operador((gA.x1 + x1) / 2, yMed, '=');
        body += operador((g1.x1 + x2) / 2, yMed, '+');
        var yPie = y0 + gA.H + 96;
        body += S.txt(40, yPie, nt(dA) + ' = ' + nt(d1) + ' + ' + pt(d2) + ' = ' + nt(suma) +
          (igF(dA, suma) ? '   ✓ es compleix' : '   \u2717'),
          { size: 24, weight: '700', anchor: 'start',
            fill: igF(dA, suma) ? COL.verde : COL.rojo, family: FAM_OP });
        var W = g2.x1 + 46, H = yPie + 60;
        var h = figura(body, W, H, 'Els tres determinants de la descomposició',
          'El de l\'esquerra és el de partida; els altres dos només es diferencien d\'ell en la ' +
          nombreLinea(tipo, i + 1) + '.');

        h += propBox('Propietat 7 · una línia suma de dos sumands',
          KD('\\det(A) = \\det(A_1) + \\det(A_2)') +
          parrafo('Hem repartit la ' + nombreLinea(tipo, i + 1) + ' així:') +
          KD(linTex(tipo, i + 1) + ' = \\left(' + u.map(function (f) { return FT(f); }).join(',\\ ') +
            '\\right) + \\left(' + w.map(function (f) { return FT(f); }).join(',\\ ') + '\\right)') +
          parrafo('La resta de la matriu <b>no es toca</b>: els dos determinants nous són còpies ' +
            'exactes del de partida i només canvien en aquesta línia. Per això la suma funciona.'));

        h += KD(S.detTex(A) + '=' + S.detTex(A1) + '+' + S.detTex(A2));
        h += titulillo('Comprovació numèrica');
        h += S.tabla(['determinant', 'valor'], [
          ['el de partida ' + K('\\det(A)'), K(FT(dA))],
          ['amb el primer sumand ' + K('\\det(A_1)'), K(FT(d1))],
          ['amb el segon sumand ' + K('\\det(A_2)'), K(FT(d2))],
          [K('\\det(A_1) + \\det(A_2)'), K(FT(suma))]
        ]);
        h += (igF(dA, suma)
          ? bien('<b>La igualtat es compleix exactament:</b> ' +
              K('\\det(A) = ' + FT(dA) + ' = ' + FT(d1) + ' + ' + S.parNegTex(FT(d2)) + ' = ' + FT(suma)) +
              '. I no és casualitat: passa sempre, amb qualsevol repartiment de qualsevol línia.')
          : mal('Alguna cosa no quadra en el repartiment; revisa el primer sumand.'));

        if (cero(d1) || cero(d2)) {
          h += parrafo(S.badge('repartiment llest', 'si') + ' Un dels dos determinants ha sortit <b>0</b>, ' +
            'així que tot el valor es concentra en l\'altre. Aquest és exactament l\'ús intel·ligent de la ' +
            'propietat: repartir una línia de manera que un dels trossos repeteixi una altra línia (o sigui ' +
            'proporcional a ella) i s\'anul·li.');
        } else {
          h += pista('Prova de repartir la línia de manera que un dels sumands sigui <b>proporcional a ' +
            'una altra línia</b> de la matriu: aquest determinant valdrà 0 i t\'estalviaràs la meitat del treball.');
        }

        /* --- el contraste con |A + B| --- */
        var SU = S.matSuma(A1, A2);
        var dSU = det(SU);
        h += titulillo('I això no és el mateix que sumar dues matrius');
        h += parrafo('Si en lloc de repartir <b>una sola línia</b> sumes les dues matrius ' +
          K('A_1') + ' i ' + K('A_2') + ' <b>senceres</b>, surt una altra matriu diferent, perquè totes les ' +
          'altres línies se sumen també amb elles mateixes i queden duplicades:');
        h += KD('A_1 + A_2 = ' + S.matTex(SU));
        h += S.kvs([
          K('\\det(A_1) + \\det(A_2)') + ' = <b>' + nt(suma) + '</b>',
          K('\\det(A_1 + A_2)') + ' = <b>' + nt(dSU) + '</b>',
          K('\\det(A)') + ' = <b>' + nt(dA) + '</b>'
        ]);
        h += (igF(dSU, suma)
          ? parrafo(S.badge('casualitat', 'info') + ' Amb aquests nombres concrets ' +
              K('\\det(A_1 + A_2)') + ' ha coincidit amb ' + K('\\det(A_1) + \\det(A_2)') + ', però no ' +
              'hi ha cap propietat darrere: canvia un nombre i es trenca.')
          : mal('<b>' + K('\\det(A_1 + A_2) = ' + FT(dSU)) + '</b> enfront de <b>' +
              K('\\det(A_1) + \\det(A_2) = ' + FT(suma)) + '</b>. Són valors diferents: ' +
              K('\\left|A + B\\right| \\ne \\left|A\\right| + \\left|B\\right|') + '. ' +
              'La propietat 7 només reparteix <b>una línia</b>, deixant la resta de la matriu intacta.'));
        h += parrafo('Resum per a no confondre\'s mai més: ' +
          K('\\left|A\\cdot B\\right| = \\left|A\\right|\\cdot\\left|B\\right|') + ' <b>sí</b>; ' +
          K('\\left|A + B\\right| = \\left|A\\right| + \\left|B\\right|') + ' <b>no</b>; i la ' +
          'descomposició d\'<b>una línia</b> en suma <b>sí</b>, perquè la resta de la matriu es repeteix.');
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

    return S.shell(node, 'Treure el factor comú d\'una línia',
      'Si tots els elements d\'una línia són múltiples d\'un mateix nombre ' + K('k') + ', aquest ' +
      'nombre <b>surt fora</b> del determinant i dins queda la línia dividida per ' + K('k') + ': ' +
      'és la propietat 5 llegida a l\'inrevés. ' + EJEMPLO + ' L\'applet detecta automàticament el factor comú més gran ' +
      'de cada fila i de cada columna i te\'ls ofereix. Tria la línia, prem <b>Extreu el factor</b> ' +
      'i repeteix-ho: els factors es van encadenant fora del determinant. Amb <b>Extreu-ho tot</b> ' +
      'ho fa d\'una vegada, i amb <b>Desfés</b> o <b>Torna a començar</b> tornes enrere. ' +
      'Exemple copiable: <code>4 8 12; 3 6 9; 5 10 15</code>.',
      [
        {
          id: 'A', label: 'Matriu quadrada', type: 'textarea', rows: 4,
          value: '4 8 12; 3 6 9; 5 10 20', ancho: '260px'
        },
        {
          id: 'tipo', label: 'Línia', type: 'select', value: 'fila', ancho: '11rem',
          options: [{ value: 'fila', label: 'fila' }, { value: 'columna', label: 'columna' }]
        },
        { id: 'i', label: 'Número de línia', type: 'number', min: 1, max: 5, value: 1, ancho: '9rem' },
        {
          id: 'extraer', label: 'Extreu el factor', type: 'button',
          click: function (ctl) {
            hist.push({ tipo: String(ctl.tipo.value), i: Number(ctl.i.value) });
          }
        },
        { id: 'todos', label: 'Extreu-ho tot', type: 'button', click: function () { hist.push({ todos: true }); } },
        { id: 'deshacer', label: 'Desfés', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Torna a començar', type: 'button', click: function () { limpia(); } },
        chips([
          { txt: 'Factor en cada fila', tip: 'Les tres files tenen un factor comú',
            set: { A: '4 8 12; 3 6 9; 5 10 20', tipo: 'fila', i: 1 }, extra: limpia },
          { txt: 'Factor en una columna', tip: 'La columna 2 és tota múltiple de 5',
            set: { A: '2 5 1; 3 10 4; 1 15 2', tipo: 'columna', i: 2 }, extra: limpia },
          { txt: 'Cadena de tres extraccions', tip: 'S\'extreuen les tres files de cop',
            set: { A: '4 8 12; 3 6 9; 5 10 20', tipo: 'fila', i: 1 },
            extra: function () {
              limpia();
              hist.push({ tipo: 'fila', i: 1 });
              hist.push({ tipo: 'fila', i: 2 });
              hist.push({ tipo: 'fila', i: 3 });
            } },
          { txt: 'Fins a deixar-lo mínim', tip: 'Extreu tot el que es pugui, files i columnes',
            set: { A: '6 12 18; 4 8 12; 10 20 30', tipo: 'fila', i: 1 },
            extra: function () { limpia(); hist.push({ todos: true }); } },
          { txt: 'Determinant que s\'anul·la', tip: 'En extreure es veuen dues files iguals',
            set: { A: '2 4 6; 3 6 9; 1 5 2', tipo: 'fila', i: 1 },
            extra: function () { limpia(); hist.push({ todos: true }); } },
          { txt: 'Matriu 4×4', tip: 'Factors comuns en un ordre major',
            set: { A: '2 4 6 8; 3 3 9 6; 5 10 5 15; 4 8 12 4', tipo: 'fila', i: 1 },
            extra: function () { limpia(); hist.push({ todos: true }); } },
          { txt: 'Amb fraccions', tip: 'El factor comú també pot ser una fracció',
            set: { A: '1/2 1 3/2; 2 4 6; 1 3 5', tipo: 'fila', i: 1 }, extra: limpia },
          { txt: 'Sense factors comuns', tip: 'L\'applet ho diu clarament',
            set: { A: '2 3 5; 7 11 13; 1 4 9', tipo: 'fila', i: 1 }, extra: limpia }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'la matriu', 5);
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
            if (!vueltas) anota(idx, 'Ja no queda cap factor comú per extreure en aquesta matriu.');
            return;
          }
          var i;
          try { i = leeIndice(o.i, n, o.tipo === 'fila' ? 'fila' : 'columna'); }
          catch (e) { anota(idx, e.message); return; }
          var disponible = buscaFactor(factoresDe(actual), o.tipo, i);
          if (!disponible) {
            anota(idx, 'La ' + nombreLinea(o.tipo, i + 1) + ' no té cap factor comú major que 1: ' +
              'no hi ha res a treure fora d\'aquí. Prova amb una altra línia o mira la llista de factors ' +
              'que l\'applet ha detectat.');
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
          rotulo: factores.length ? 'determinant que queda dins' : 'determinant de partida',
          fill: function (r, c) {
            var hit = null;
            disponibles.forEach(function (f) {
              if (f.tipo === 'fila' && f.indice === r) hit = HI.ok;
              if (f.tipo === 'columna' && f.indice === c && !hit) hit = HI.col;
            });
            return hit;
          },
          pie: 'val ' + nt(dActual)
        });
        var body = '';
        body += S.txt(40, 48, 'Els factors comuns surten fora i el determinant es queda més net',
          { size: 20, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, factores.length
          ? factores.length + (factores.length === 1 ? ' factor extret' : ' factors extrets') +
            ' \u00b7 queden ' + disponibles.length + ' per extreure'
          : 'Encara no has extret cap factor · ' + disponibles.length +
            ' disponible' + (disponibles.length === 1 ? '' : 's'),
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
        var h = figura(body, W, H, 'Factors comuns extrets i determinant restant',
          'Cada factor que surt fora multiplica el determinant que queda dins.');

        h += avisos(avs);

        /* --- lo que se ha detectado ahora mismo --- */
        h += titulillo('Factors comuns detectats en la matriu actual');
        if (disponibles.length) {
          h += S.tabla(['línia', 'major factor comú', 'com quedaria la línia'],
            disponibles.map(function (f) {
              var vals = lineaDe(actual, f.tipo, f.indice);
              return [
                K(linTex(f.tipo, f.indice1)),
                K(FT(f.factor)),
                K('\\left(' + vals.map(function (x) { return FT(x.entre(f.factor)); }).join(',\\ ') + '\\right)')
              ];
            }));
          h += pista('Tria una d\'aquestes línies en els controls i prem <b>Extreu el factor</b>, ' +
            'o usa <b>Extreu-ho tot</b> per a encadenar-los.');
        } else {
          h += parrafo(S.badge('no queda res a extreure', 'info') + ' Cap fila ni cap columna ' +
            'de la matriu actual té un factor comú major que 1: aquest determinant ja està en la seva ' +
            'forma més simple per a aquesta drecera.');
        }

        /* --- la cadena de extracciones --- */
        if (factores.length) {
          h += titulillo('Cadena d\'extraccions');
          var texto = S.detTex(A);
          factores.forEach(function (f, q) {
            var acumulado = factores.slice(0, q + 1).map(function (g2) { return FT(g2.factor); }).join('\\cdot ');
            pasosHtml += S.paso(String(q + 1),
              '<p>' + S.texifica('Traiem el factor ' + K(FT(f.factor)) + ' de la ' +
                nombreLinea(f.tipo, f.indice1) + ': tots els seus elements eren múltiples de ' +
                K(FT(f.factor)) + ', així que es divideixen per ell i el factor surt fora.') + '</p>' +
              KD(acumulado + '\\cdot' + S.detTex(f.matriz)),
              'detb-ok');
            filas.push([String(q + 1), K(linTex(f.tipo, f.indice1)), K(FT(f.factor)),
              K(FT(det(f.matriz)))]);
          });
          h += pasosHtml;
          h += KD(texto + '=' + factores.map(function (f) { return FT(f.factor); }).join('\\cdot ') +
            '\\cdot' + S.detTex(actual) + '=' + FT(fuera) + '\\cdot' + FT(dActual) + '=' + FT(reconstruido));
          h += S.tabla(['pas', 'línia', 'factor extret', 'determinant que queda'], filas);
          h += (igF(reconstruido, dA)
            ? bien('<b>Comprovat:</b> el producte dels factors extrets pel determinant que ' +
                'queda dins, ' + K(FT(fuera) + '\\cdot' + FT(dActual) + '=' + FT(reconstruido)) +
                ', coincideix amb el determinant de partida ' + K(FT(dA)) + '. Treure factor comú no ' +
                'perd informació: només reparteix el treball.')
            : mal('El producte dels factors pel determinant restant no coincideix amb el de ' +
                'partida: revisa les extraccions.'));
        } else {
          h += pista('Encara no has extret cap factor. El determinant de partida val ' +
            K(FT(dA)) + '.');
        }

        /* --- lectura final --- */
        var props = capa().detPropiedades(actual);
        var anulan = props.filter(function (p) { return p.anula; });
        if (anulan.length) {
          h += propBox('Mira què ha aparegut en simplificar',
            parrafo(anulan[0].descripcion) +
            parrafo('Amb això el determinant que queda dins val <b>0</b>, i per tant tot el ' +
              'determinant de partida val 0 sense necessitat de calcular res més.'));
        }
        h += parrafo(S.badge('compte', 'info') + ' Treure el factor comú d\'<b>una línia</b> no és el mateix ' +
          'que treure\'l de <b>tota la matriu</b>. Si s\'han multiplicat per ' + K('k') + ' les ' + n +
          ' línies, el determinant queda multiplicat per ' + K('k^{' + n + '}') + ', no per ' + K('k') +
          ': aquesta és la fórmula ' + K('\\left|kA\\right| = k^{n}\\left|A\\right|') + '.');
        return h;
      }));
  };

  /* ==================================================================
     7 · applet «atajos» · detector de atajos
     ================================================================== */

  /* Etiqueta corta para cada clave de detPropiedades. */
  var ETIQ = {
    nula: 'matriu nul·la',
    filaNula: 'una fila de zeros',
    columnaNula: 'una columna de zeros',
    filasIguales: 'dues files iguals',
    filasProporcionales: 'dues files proporcionals',
    columnasIguales: 'dues columnes iguals',
    columnasProporcionales: 'dues columnes proporcionals',
    triangular: 'matriu triangular o diagonal',
    factorFila: 'factor comú en una fila',
    factorColumna: 'factor comú en una columna',
    combinacionLineal: 'una línia és combinació lineal de les altres',
    lineaConCeros: 'una línia amb molts zeros'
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
    return S.shell(node, 'Detector de dreceres',
      'Enganxa aquí un determinant i, <b>abans de calcular res</b>, l\'applet l\'examina i et diu ' +
      'què es pot aprofitar: una línia de zeros, dues línies iguals, dues de proporcionals, una que ' +
      'és combinació lineal de les altres, que la matriu sigui triangular o que hi hagi factors comuns. ' +
      'Després proposa l\'<b>estratègia més econòmica</b> i l\'executa fins al final. ' +
      'Si no hi ha cap drecera, ho diu i calcula pel mètode general. ' + EJEMPLO,
      [
        {
          id: 'A', label: 'Matriu quadrada', type: 'textarea', rows: 5,
          value: '2 4 6; 1 2 3; 5 0 7', ancho: '270px'
        },
        {
          id: 'ver', label: 'Mostra també el càlcul general', type: 'check', value: false
        },
        chips([
          { txt: 'Dues files proporcionals', tip: 'F₁ = 2·F₂: el determinant és 0',
            set: { A: '2 4 6; 1 2 3; 5 0 7' } },
          { txt: 'Una fila de zeros', tip: 'La drecera més ràpida de tots',
            set: { A: '3 1 4; 0 0 0; 2 5 1' } },
          { txt: 'Dues columnes iguals', tip: 'C₁ = C₃', set: { A: '2 1 2; 5 3 5; 4 0 4' } },
          { txt: 'Triangular superior', tip: 'Producte de la diagonal',
            set: { A: '3 7 2; 0 -1 5; 0 0 4' } },
          { txt: 'Factors comuns', tip: 'S\'ha tret abans de calcular',
            set: { A: '4 8 12; 3 6 9; 5 10 20' } },
          { txt: 'Combinació lineal', tip: 'F₃ = F₁ + F₂', set: { A: '1 2 3; 4 5 6; 5 7 9' } },
          { txt: 'Línia amb molts zeros', tip: 'Convé desenvolupar per aquí',
            set: { A: '2 0 0 1; 3 1 4 2; 1 5 2 0; 4 1 1 3' } },
          { txt: 'Sense cap drecera', tip: 'Toca el mètode general', set: { A: '2 3 5; 7 1 4; 3 8 6' } },
          { txt: 'Matriu 4×4 amb drecera', tip: 'Dues columnes proporcionals en ordre 4',
            set: { A: '1 2 3 4; 2 4 1 0; 5 10 2 3; 1 2 0 6' } },
          { txt: 'Matriu a l\'atzar', tip: 'A veure què troba', set: {},
            extra: function (ctl) { ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 6 })); } }
        ])
      ],
      safe(function (v) {
        var A = leeCuad(v.A, 'la matriu', 5);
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
          rotulo: 'determinant d\'ordre ' + n,
          pie: props.length
            ? 'dreceres detectades: ' + props.length
            : 'sense dreceres: mètode general'
        });
        var body = '';
        body += S.txt(40, 48, props.length
          ? 'Abans de calcular: aquest determinant té drecera'
          : 'Abans de calcular: aquí no hi ha cap drecera',
          { size: 21, weight: '700', anchor: 'start', fill: props.length ? COL.verde : COL.naranja });
        body += S.txt(40, 80, props.length
          ? 'Estratègia triada: ' + ({
              anula: 'una propietat anul·la el determinant',
              triangular: 'producte de la diagonal principal',
              factores: 'treure factors comuns i després calcular',
              ceros: 'desenvolupar per la línia amb més zeros',
              general: 'mètode general'
            })[est.clave]
          : 'Es calcula pel mètode general de l\'ordre ' + n,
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
          body += S.txt(xTxt, yL, 'cap línia de zeros',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
          body += S.txt(xTxt, yL + 28, 'cap parella igual ni proporcional',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
          body += S.txt(xTxt, yL + 56, 'cap factor comú',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
          body += S.txt(xTxt, yL + 84, 'no és triangular',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var yPie = g.y1 + 84;
        body += S.txt(40, yPie, 'valor final del determinant: ' + nt(dA),
          { size: 22, weight: '700', anchor: 'start', fill: COL.azulOsc, family: FAM_OP });
        var W = Math.max(xTxt + 400, g.x1 + 60), H = yPie + 40;
        var h = figura(body, W, H, 'Dreceres detectades en el determinant',
          'Les línies ressaltades són les que intervenen en la drecera proposada.');

        /* --- informe de lo detectado --- */
        h += titulillo('Què ha vist l\'applet abans de calcular');
        if (props.length) {
          h += S.tabla(['drecera', 'què significa', 'efecte'],
            props.map(function (p) {
              return [
                '<b>' + S.esc(ETIQ[p.clave] || p.clave) + '</b>',
                S.texifica(p.descripcion),
                p.anula ? '<span class="detb-ko">anul·la el determinant</span>'
                  : (p.tipo === 'simplifica' ? 'simplifica el càlcul' : 'informació útil')
              ];
            }));
        } else {
          h += parrafo(S.badge('sense dreceres', 'no') + ' Cap línia és de zeros, no hi ha dues línies ' +
            'iguals ni proporcionals, no hi ha factors comuns, la matriu no és triangular i cap ' +
            'línia és combinació lineal de les altres. Toca calcular.');
        }

        /* --- ejecución de la estrategia --- */
        h += titulillo('Estratègia més econòmica i la seva execució');
        var pasos = '', resumen = '';
        if (est.clave === 'anula') {
          var p0 = est.prop;
          pasos += S.paso('1', '<p>' + S.texifica(p0.descripcion) + '</p>' +
            (p0.tex ? KD(p0.tex) : ''), 'detb-ok');
          pasos += S.paso('2', '<p>' + S.texifica('Per aquesta propietat el determinant val <b>0</b> ' +
            'directament: no fa falta ni Sarrus ni desenvolupament per adjunts.') + '</p>' +
            KD(S.detTex(A) + '= 0'), 'detb-ok');
          resumen = 'Zero operacions. La propietat «' + (ETIQ[p0.clave] || p0.clave) +
            '» resol el determinant d\'un cop d\'ull.';
        } else if (est.clave === 'triangular') {
          var diag = [], q1;
          for (q1 = 0; q1 < n; q1++) diag.push(A.a[q1][q1]);
          var pr = prodDe(diag);
          pasos += S.paso('1', '<p>' + S.texifica(est.prop.descripcion) + '</p>', 'detb-ok');
          pasos += S.paso('2', '<p>' + S.texifica('En una matriu triangular el determinant és ' +
            '<b>producte de la diagonal principal</b>.') + '</p>' +
            KD(S.detTex(A) + '=' + prodTex(diag) + '=' + FT(pr)), 'detb-ok');
          resumen = 'Només ' + (n - 1) + (n - 1 === 1 ? ' multiplicació' : ' multiplicacions') +
            ', enfront de les desenes de productes del mètode general.';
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
            pasos += S.paso(String(q2 + 1), '<p>' + S.texifica('Traiem el factor ' +
              K(FT(s.f.factor)) + ' de la ' + nombreLinea(s.f.tipo, s.f.indice1) + '.') + '</p>' +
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
              ? 'I ara es veu a ull nu: ' + anulaFin.descripcion + ' El determinant que ' +
                'queda dins val 0, així que tot val 0.'
              : 'El determinant que queda dins val ' + K(FT(dRest)) + '.') + '</p>' +
            KD(S.detTex(A) + '=' + FT(fuera) + '\\cdot' + FT(dRest) + '=' + FT(dA)), 'detb-ok');
          resumen = 'S\'han tret ' + sacados.length + (sacados.length === 1 ? ' factor' : ' factors') +
            ' fora: els nombres de dins són molt més petits i el càlcul final és immediat.';
        } else if (est.clave === 'ceros') {
          var mej = capa().mejorLinea(A);
          var des = capa().desarrollo(A, mej.tipo, mej.indice);
          pasos += S.paso('1', '<p>' + S.texifica(mej.descripcion) + '</p>', 'detb-ok');
          pasos += S.paso('2', '<p>' + S.texifica('Desenvolupem per la ' +
            nombreLinea(mej.tipo, mej.indice1) + ': els sumands amb element 0 desapareixen, així que ' +
            'només cal calcular ' + (n - des.ceros) + (n - des.ceros === 1 ? ' menor' : ' menors') +
            ' en comptes de ' + n + '.') + '</p>' + KD(des.tex), 'detb-ok');
          pasos += S.paso('3', '<p>' + S.texifica('Sumant els termes que queden:') + '</p>' +
            KD(S.detTex(A) + '=' + FT(des.total)), 'detb-ok');
          resumen = 'La línia triada té ' + des.ceros + ' zero' + (des.ceros === 1 ? '' : 's') +
            ': cada zero és un menor d\'ordre ' + (n - 1) + ' que no cal calcular.';
        } else {
          if (n === 1) {
            pasos += S.paso('1', '<p>' + S.texifica('Un determinant d\'ordre 1 és el mateix ' +
              'element.') + '</p>' + KD(S.detTex(A) + '=' + FT(dA)), 'detb-paso0');
          } else if (n === 2) {
            pasos += S.paso('1', '<p>' + S.texifica('Ordre 2: producte de la diagonal principal ' +
              'menys producte de la secundària.') + '</p>' +
              KD(S.detTex(A) + '=' + S.parNegTex(FT(A.a[0][0])) + '\\cdot' +
                S.parNegTex(FT(A.a[1][1])) + '-' + S.parNegTex(FT(A.a[0][1])) + '\\cdot' +
                S.parNegTex(FT(A.a[1][0])) + '=' + FT(dA)), 'detb-paso0');
          } else if (n === 3) {
            var sa = capa().sarrus(A);
            pasos += S.paso('1', '<p>' + S.texifica('Ordre 3 sense dreceres: regla de Sarrus.') + '</p>' +
              KD(sa.tex), 'detb-paso0');
            pasos += S.paso('2', '<p>' + S.texifica('Productes positius: ' + K(FT(sa.sumaPositivos)) +
              '; productes negatius: ' + K(FT(sa.sumaNegativos)) + '.') + '</p>' +
              KD(S.detTex(A) + '=' + FT(sa.sumaPositivos) + '-\\left(' + FT(sa.sumaNegativos) +
                '\\right)=' + FT(dA)), 'detb-paso0');
            resumen = 'Sis productes de tres factors i una resta: és el que costa un ordre 3 ' +
              'quan no hi ha res a aprofitar.';
          } else {
            var hc = capa().hacerCeros(A);
            hc.pasos.forEach(function (p, q3) {
              if (q3 > 7) return;
              pasos += S.paso(String(q3 + 1), '<p>' + S.texifica(p.descripcion) + '</p>' +
                (p.tex ? KD(p.tex) : ''), 'detb-paso0');
            });
            pasos += S.paso('final', '<p>' + S.texifica('Valor del determinant:') + '</p>' +
              KD(S.detTex(A) + '=' + FT(hc.total)), 'detb-paso0');
            resumen = 'Sense dreceres, en ordre ' + n + ' el més barat és fer zeros en una columna ' +
              'amb operacions ' + K('F_i \\to F_i + k\\cdot F_j') + ' i baixar d\'ordre.';
          }
          if (!resumen) resumen = 'El càlcul directe és tan curt que no compensa buscar dreceres.';
        }
        h += pasos;
        h += parrafo('<b>Per què aquesta estratègia:</b> ' + S.texifica(resumen));
        h += S.resultado(nt(dA), 'valor del determinant');

        /* --- comprobación y método general opcional --- */
        var comprobado = est.clave === 'anula' ? cero(dA) : true;
        h += (comprobado
          ? bien('La drecera i el càlcul directe coincideixen: ' +
              K(S.detTex(A) + '=' + FT(dA)) + '.')
          : mal('La drecera i el càlcul directe no coincideixen; revisa les dades.'));

        if (v.ver) {
          h += titulillo('El mateix determinant pel mètode general');
          if (n === 3) {
            h += KD(capa().sarrus(A).tex);
            h += parrafo('Compara: per Sarrus cal fer <b>sis productes de tres factors</b> ' +
              'i una resta; amb la drecera, ' +
              (est.clave === 'anula' ? '<b>cap càlcul</b>.' : 'bastant menys.'));
          } else {
            var mj = capa().mejorLinea(A);
            var dg = capa().desarrollo(A, mj.tipo, mj.indice);
            h += KD(dg.tex);
            h += KD(S.detTex(A) + '=' + FT(dg.total));
            h += parrafo('Pel desenvolupament per adjunts cal calcular fins a <b>' + n +
              ' menors d\'ordre ' + (n - 1) + '</b>. La drecera evita bona part d\'aquest treball.');
          }
        } else {
          h += pista('Marca <b>Visualitza també el càlcul general</b> per a comparar la drecera amb el ' +
            'camí llarg i comprovar que donen el mateix.');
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
    { clave: 'filaNula', nombre: 'línia de zeros' },
    { clave: 'iguales', nombre: 'dues línies iguals' },
    { clave: 'proporcionales', nombre: 'dues línies proporcionals' },
    { clave: 'colProporcionales', nombre: 'dues columnes proporcionals' },
    { clave: 'combinacion', nombre: 'línia combinació lineal' },
    { clave: 'triangular', nombre: 'matriu triangular' },
    { clave: 'diagonal', nombre: 'matriu diagonal' },
    { clave: 'factorTriangular', nombre: 'factor comú i triangular' }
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
      titulo = 'Una línia de zero';
      cadena = [
        'La ' + nombreLinea('fila', iz + 1) + ' és <b>tota de zeros</b>.',
        'Propietat 2: si una línia d\'un determinant és tota de zeros, el determinant val <b>0</b>.',
        'No cal fer cap càlcul: el valor és 0.'
      ];
      pistaTxt = 'Mira si alguna fila és tota de zeros.';
    } else if (tipo === 'iguales') {
      var i1 = d(0, n - 1), i2b = (i1 + 1 + d(0, n - 2)) % n;
      ponFila(i2b, fila(i1));
      titulo = 'Dues línies iguals';
      cadena = [
        'La ' + nombreLinea('fila', i1 + 1) + ' i la ' + nombreLinea('fila', i2b + 1) +
          ' són <b>idèntiques</b>.',
        'Propietat 4: un determinant amb dues línies iguals val <b>0</b>.',
        'Es veu de seguida amb la propietat 3: en intercanviar-les el determinant canvia de signe, ' +
          'però la matriu no canvia; l\'únic nombre que és igual al seu oposat és el 0.'
      ];
      pistaTxt = 'Compara les files de dues en dues: n\'hi ha dues d\'exactament iguals?';
    } else if (tipo === 'proporcionales') {
      var f1 = d(0, n - 1), f2 = (f1 + 1 + d(0, n - 2)) % n, k1 = noNulo(d, -4, 5);
      if (k1 === 1) k1 = 3;
      ponFila(f2, porK(fila(f1), new Frac(k1)));
      titulo = 'Dues línies proporcionals';
      cadena = [
        lin('fila', f2 + 1) + ' = ' + k1 + ' \u00b7 ' + lin('fila', f1 + 1) + ': les dues files són ' +
          '<b>proporcionals</b>.',
        'Propietat 5: es treu el factor ' + k1 + ' fora de la ' + nombreLinea('fila', f2 + 1) + '.',
        'Dins queden dues files <b>iguals</b>, i per la propietat 4 aquest determinant val 0.',
        'Total: ' + k1 + ' · 0 = <b>0</b>.'
      ];
      pistaTxt = 'Divideix una fila per una altra, element a element: si surt sempre el mateix nombre, ' +
        'són proporcionals.';
    } else if (tipo === 'colProporcionales') {
      var c1 = d(0, n - 1), c2 = (c1 + 1 + d(0, n - 2)) % n, k2 = noNulo(d, -3, 4);
      if (k2 === 1) k2 = 2;
      ponCol(c2, porK(col(c1), new Frac(k2)));
      titulo = 'Dues columnes proporcionals';
      cadena = [
        lin('columna', c2 + 1) + ' = ' + k2 + ' \u00b7 ' + lin('columna', c1 + 1) + '.',
        'Propietat 1: el que val per a les files val per a les columnes, perquè ' +
          '|Aᵗ| = |A|.',
        'Es treu el ' + k2 + ' fora i queden dues columnes iguals: el determinant val <b>0</b>.'
      ];
      pistaTxt = 'No miris només les files: les columnes també compten.';
    } else if (tipo === 'combinacion') {
      var kk = noNulo(d, 1, 3);
      ponFila(n - 1, fila(0).map(function (x, q) { return x.por(new Frac(kk)).mas(a[1][q]); }));
      titulo = 'Una línia que és combinació lineal de les altres';
      cadena = [
        lin('fila', n) + ' = ' + kk + ' \u00b7 ' + lin('fila', 1) + ' + ' + lin('fila', 2) + '.',
        'Propietat 8: si una línia és combinació lineal de les altres, el determinant val <b>0</b>.',
        'També es pot veure així: restant a l\'última fila aquesta combinació (propietat 9, que no ' +
          'canvia el determinant) queda una fila de zeros.'
      ];
      pistaTxt = 'Prova de sumar o restar dues files entre si: surt la tercera?';
    } else if (tipo === 'triangular') {
      for (i = 1; i < n; i++) for (j = 0; j < i; j++) a[i][j] = F0();
      for (i = 0; i < n; i++) a[i][i] = new Frac(noNulo(d, -4, 5));
      titulo = 'Matriu triangular';
      cadena = [
        'Tot el que hi ha <b>a sota de la diagonal principal</b> són zeros: la matriu és ' +
          'triangular superior.',
        'El determinant d\'una matriu triangular és el <b>producte de la diagonal principal</b>.',
        'Producte: ' + prodTxt([a[0][0], a[1][1]].concat(n > 2 ? [a[2][2]] : [])
          .concat(n > 3 ? [a[3][3]] : [])) + '.'
      ];
      pistaTxt = 'Fixa\'t en els zeros: estan tots al mateix costat de la diagonal?';
    } else if (tipo === 'diagonal') {
      for (i = 0; i < n; i++) for (j = 0; j < n; j++) a[i][j] = (i === j) ? new Frac(noNulo(d, -5, 6)) : F0();
      titulo = 'Matriu diagonal';
      cadena = [
        'Fora de la diagonal principal <b>tot són zeros</b>: la matriu és diagonal.',
        'Una matriu diagonal és triangular superior i inferior alhora, així que el seu determinant ' +
          'és el producte de la diagonal.'
      ];
      pistaTxt = 'Multiplica els elements de la diagonal i ja està.';
    } else {
      var kf = noNulo(d, 2, 5);
      for (i = 1; i < n; i++) for (j = 0; j < i; j++) a[i][j] = F0();
      for (i = 0; i < n; i++) a[i][i] = new Frac(noNulo(d, -3, 4));
      var fila0 = fila(0);
      ponFila(0, porK(fila0, new Frac(kf)));
      titulo = 'Factor comú i matriu triangular';
      cadena = [
        'Tots els elements de la ' + nombreLinea('fila', 1) + ' són múltiples de ' + kf + '.',
        'Propietat 5 al revés: traiem el factor ' + kf + ' fora del determinant.',
        'El que queda dins és una matriu <b>triangular superior</b>, de manera que el seu determinant és ' +
          'el producte de la diagonal.',
        'El valor final és ' + kf + ' per aquest producte.'
      ];
      pistaTxt = 'Primer treu factor comú de la primera fila; després mira els zeros.';
    }

    var A = capa().matDe(a);
    return {
      tipo: tipo, titulo: titulo, A: A, valor: det(A), cadena: cadena, pista: pistaTxt,
      n: n, numero: Number(numero || 1), semilla: Number(semillaBase || 1)
    };
  }

  R.retoPropiedades = function (node) {
    var marcador = { intentos: 0, aciertos: 0, hechos: {}, vistas: {} };
    var verSol = false, solDe = null;

    function limpia(c) {
      verSol = false;
      solDe = null;
      if (c) c._corr = null;
      if (c && c.resp) c.resp.value = '';
    }

    var api = S.shell(node, 'Repte de propietats',
      'L\'applet genera un determinant que <b>es pot resoldre amb propietats</b>, sense ' +
      'desenvolupar-lo ni aplicar Sarrus. Mira\'l bé, decideix quina propietat el resol i escriu el seu ' +
      'valor a <b>La teva resposta</b> i prem <b>Comprova</b> (o Retorn). S\'admet un enter (<code>-12</code>), un ' +
      'decimal amb coma (<code>0,5</code>) o una fracció (<code>3/4</code>). ' +
      'Amb <b>Nou repte</b> passa al següent i amb <b>Veure la solució</b> apareix la cadena ' +
      'completa de propietats. El marcador va comptant els teus encerts.',
      [
        {
          id: 'tipo', label: 'Tipus de repte', type: 'select', value: 'aleatorio', ancho: '17rem',
          options: [{ value: 'aleatorio', label: 'Aleatori (totes les propietats)' }]
            .concat(TIPOS_RETO.map(function (t) { return { value: t.clave, label: t.nombre }; }))
        },
        { id: 'semilla', label: 'Llavor', type: 'number', min: 1, max: 9999, value: 5, ancho: '9rem' },
        { id: 'n', label: 'Repte número', type: 'number', min: 1, max: 500, value: 1, ancho: '9rem' },
        { id: 'resp', label: 'La teva resposta', type: 'text', value: '', ancho: '13rem', place: '0' },
        { id: 'comprobar', label: 'Comprova', type: 'button', click: function (c) { c._chk = true; } },
        {
          id: 'sig', label: 'Nou repte', type: 'button',
          click: function (c) { c.n.value = String(Number(c.n.value || 1) + 1); limpia(c); }
        },
        {
          id: 'ant', label: 'Repte anterior', type: 'button',
          click: function (c) { c.n.value = String(Math.max(1, Number(c.n.value || 1) - 1)); limpia(c); }
        },
        { id: 'ver', label: 'Veure la solució', type: 'button', click: function () { verSol = true; } },
        {
          id: 'cero', label: 'Reinicia el marcador', type: 'button',
          click: function (c) { marcador = { intentos: 0, aciertos: 0, hechos: {}, vistas: {} }; limpia(c); }
        },
        chips([
          { txt: 'Tanda completa', tip: 'Reptes de totes les propietats',
            set: { tipo: 'aleatorio', semilla: 5, n: 1 }, extra: limpia },
          { txt: 'Només línies de zeros', tip: 'La drecera més directa',
            set: { tipo: 'filaNula', semilla: 11, n: 1 }, extra: limpia },
          { txt: 'Només línies iguals', tip: 'Propietat 4',
            set: { tipo: 'iguales', semilla: 21, n: 1 }, extra: limpia },
          { txt: 'Només proporcionals', tip: 'Propietat 5 més propietat 4',
            set: { tipo: 'proporcionales', semilla: 31, n: 1 }, extra: limpia },
          { txt: 'Només combinacions lineals', tip: 'Propietat 8',
            set: { tipo: 'combinacion', semilla: 41, n: 1 }, extra: limpia },
          { txt: 'Només triangulars', tip: 'Producte de la diagonal',
            set: { tipo: 'triangular', semilla: 51, n: 1 }, extra: limpia },
          { txt: 'Factor comú i triangular', tip: 'Dues propietats encadenades',
            set: { tipo: 'factorTriangular', semilla: 61, n: 1 }, extra: limpia },
          { txt: 'Llavor a l\'atzar', tip: 'Una altra tanda diferent', set: { n: 1 },
            extra: function (c) {
              c.semilla.value = String(1 + Math.floor(Math.random() * 9000));
              limpia(c);
            } }
        ])
      ],
      safe(function (v, ctl) {
        var Q = generaReto(v.semilla, v.n, v.tipo);
        var clave = Q.semilla + '/' + Q.numero;
        if (verSol) { solDe = clave; verSol = false; }
        var ver = solDe === clave;
        if (ver) marcador.vistas[clave] = true;

        /* --- corrección: solo con «Comprobar» o Intro; cuenta la primera --- */
        var crudo = String(v.resp === undefined ? '' : v.resp).trim();
        if (ctl._chk) { ctl._chk = false; ctl._corr = clave + '|' + crudo; }
        var msg;
        if (crudo === '') {
          msg = pista('Escriu el valor del determinant a <b>La teva resposta</b> i prem <b>Comprova</b>. ' + Q.pista);
        } else if (ctl._corr !== clave + '|' + crudo) {
          msg = pista('Prem <b>Comprova</b> (o Retorn) per corregir la resposta.');
        } else {
          var leido = null, err = null;
          try { leido = FR(crudo); }
          catch (e) {
            err = 'No he entès «' + crudo + '». Escriu un enter (per exemple 0), un decimal amb coma (0,5) o una fracció (3/4).';
          }
          if (err) {
            msg = mal('<b>Resposta il·legible.</b> ' + S.esc(err));
          } else {
            var ok = igF(leido, Q.valor);
            if (!marcador.hechos[clave] && !marcador.vistas[clave]) {
              marcador.hechos[clave] = true;
              marcador.intentos++;
              if (ok) marcador.aciertos++;
            }
            msg = ok
              ? bien('<b>Correcte.</b> El determinant val ' + K(FT(Q.valor)) +
                  '. I l\'important: es resol amb propietats, sense desenvolupar res.')
              : mal('<b>Encara no.</b> Has escrit ' + K(FT(leido)) + ' i no és el valor correcte. ' +
                  S.esc(Q.pista) + ' Torna-ho a intentar o prem <b>Veure la solució</b>.');
          }
        }

        /* --- figura del reto --- */
        var cw = anchoCelda(Q.n + 2);
        var y0 = 128;
        var g = dibujaMat(60, y0, Q.A, {
          cw: cw, det: true, rotulo: 'repte ' + Q.numero + ' · ordre ' + Q.n,
          pie: 'quant val aquest determinant?'
        });
        var body = '';
        body += S.txt(40, 48, 'Resol-ho amb propietats, sense desenvolupar',
          { size: 21, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 80, 'llavor ' + Q.semilla + ' \u00b7 repte ' + Q.numero +
          ' \u00b7 encerts: ' + marcador.aciertos + ' de ' + marcador.intentos,
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += g.svg;
        var xT = g.x1 + 44, yT = y0 + 16;
        body += S.txt(xT, yT, 'Cerca:', { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        ['una línia de zeros', 'dues línies iguals', 'dues línies proporcionals',
          'una combinació lineal', 'una forma triangular', 'un factor comú'
        ].forEach(function (t, q) {
          body += S.txt(xT, yT + 30 + q * 27, '\u2022 ' + t,
            { size: 16, weight: '600', anchor: 'start', fill: COL.gris, family: FAM_OP });
        });
        var yPie = g.y1 + 78;
        if (ver) {
          body += S.txt(40, yPie, 'solució: ' + nt(Q.valor),
            { size: 22, weight: '700', anchor: 'start', fill: COL.verde, family: FAM_OP });
        } else {
          body += S.txt(40, yPie, 'escriu la resposta i prem «Comprova»',
            { size: 18, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var h = figura(body, Math.max(xT + 340, g.x1 + 60), yPie + 40,
          'Determinant del repte', 'Determinant d\'ordre ' + Q.n +
          ' que es resol aplicant propietats.');

        h += msg;

        if (ver) {
          h += titulillo('Cadena de propietats que resol el repte · ' + Q.titulo);
          Q.cadena.forEach(function (t, q) {
            h += S.paso(String(q + 1), '<p>' + S.texifica(t) + '</p>', 'detb-ok');
          });
          h += KD(S.detTex(Q.A) + '=' + FT(Q.valor));
          h += parrafo('<b>Resposta correcta:</b> <code>' + S.esc(nt(Q.valor)) + '</code>');
        }

        h += S.resultado(marcador.aciertos + ' / ' + marcador.intentos, 'reptes encertats a la primera');
        h += S.kvs([
          'reptes intentats: <b>' + marcador.intentos + '</b>',
          'encerts: <b>' + marcador.aciertos + '</b>',
          'errors: <b>' + (marcador.intentos - marcador.aciertos) + '</b>'
        ]);
        h += pista('Cada repte compta una sola vegada al marcador, amb la primera resposta que comprovis (si abans demanes la solució, no compta). Després pots continuar provant sense penalització. Amb <b>Reinicia el marcador</b> tornes a començar de zero.');
        return h;
      }));
    ['resp'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.ctl._chk = true; api.run(); }
      });
    });
    return api;
  };

  /* ==================================================================
     cierre del módulo
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
