/* =====================================================================
   det-applets-c.js · Módulo C del Tema 2 “Determinantes”
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-c.js

   Cubre los archivos 05, 06 y 07 del tema:

     05  Menor complementario de un elemento.
     06  Adjunto de un elemento (tablero de signos).
     07  Desarrollo de un determinante por los adjuntos de una línea.

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (8)
   ---------------------------------------------------------------------
     menorComp            El menor complementario α_ij: se tacha la fila i
                          y la columna j enteras y queda resaltada la
                          submatriz que sobrevive, con su determinante.
     tablaMenores         Los n² menores complementarios colocados en la
                          posición del elemento al que corresponden; al
                          pulsar uno se resalta su submatriz de origen.
     signos               El tablero de signos (−1)^(i+j), de orden 2 a 5,
                          con el cálculo de i+j y un pequeño reto.
     adjunto              A_ij = (−1)^(i+j)·α_ij en cadena visual: el
                          signo multiplica al MENOR, nunca al elemento.
     comparaMenorAdjunto  Menor y adjunto lado a lado, con la tabla de las
                          n² posiciones marcando dónde α_ij = A_ij y dónde
                          A_ij = −α_ij.
     desarrollo           Desarrollo por los adjuntos de una línea (orden 3
                          a 5), término a término, con el total.
     eligeLinea           Ceros y coste de cada una de las 2n líneas, mejor
                          línea recomendada y comprobación de que las 2n
                          dan el mismo determinante.
     filaAjena            La suma de los elementos de una línea por los
                          adjuntos de OTRA vale 0; con i = k vale |A|.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita, cargados antes:
     · el núcleo  det-applets.js       (window.DET)
     · la capa    det-applets-alg.js   (álgebra matricial exacta)
     · la capa    det-applets-det.js   (álgebra de determinantes)

   De la capa de determinantes se usan literalmente, sin reimplementar
   nada: subMat, menorComp, signoAdj, adjunto, matAdjuntos, desarrollo,
   mejorLinea, tableroSignos, detTex, numTxtDet, parTxtDet.
   De la capa matricial: parseMat, matTex, matTxt, Mat, det, matTrans,
   fracDe, fracTex.
   Del núcleo: shell, registry, K, KD, esc, texifica, expr, paso, tabla,
   badge, kvs, resultado, svgWrap, altoDibujado, txt, line, rect, circle,
   poly, parNegTex, COL y Frac.

   ---------------------------------------------------------------------
   CRITERIOS DE PRESENTACIÓN
   ---------------------------------------------------------------------
   1. Índices SIEMPRE en base 1 en todo lo que ve el alumno; a la capa se
      le pasan en base 0 (restando 1 justo al llamar).
   2. Aritmética exacta con DET.Frac (BigInt). La coma flotante solo se
      usa para colocar píxeles.
   3. Dentro de un <svg> no hay LaTeX: los <text> llevan texto llano con
      Unicode (subíndices ₁₂₃, ·, ×, −, ≠). Las fórmulas van fuera.
   4. Coma decimal y signo menos U+2212; nunca “+ −3”, sino “+ (−3)”.
   5. Figuras de 700 px de ancho como mínimo, celdas de 25 px, rótulos de
      16 px o más en negrita; el alto se deriva de lo dibujado con
      DET.altoDibujado, así que no queda margen inferior vacío.
   6. Toda cuenta va dentro de safe(): ninguna entrada mala rompe la
      página y los avisos no se acumulan (se reescribe la salida entera
      en cada recálculo).

   Clases CSS: las “.detc-” que ya trae det-applets.css.
   ===================================================================== */
(function () {
  'use strict';

  var M = window.DET;
  if (!M) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-c.js needs det-applets.js to be loaded first.');
    }
    return;
  }

  var R = M.registry;
  var K = M.K, KD = M.KD, COL = M.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a las capas de álgebra: si falta alguna, aviso claro. */
  function capa() {
    if (!M.parseMat || !M.det) {
      throw Error('The matrix algebra layer (det-applets-alg.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
    }
    if (!M.menorComp || !M.desarrollo || !M.mejorLinea) {
      throw Error('The determinant layer (det-applets-det.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
    }
    return M;
  }

  function FT(f) { return capa().fracTex(f, true); }          /* fracción en TeX  */
  function NT(f) { return capa().numTxtDet(f); }              /* texto llano      */
  function PT(f) { return capa().parTxtDet(f); }              /* “(−3)” si es < 0 */
  function cero(f) { return f.n === 0n; }
  function neg(f) { return f.n < 0n; }
  function igual(a, b) { return a.cmp(b) === 0; }

  /* Subíndices Unicode: sub(12) -> “₁₂”. Solo para los <text> del SVG. */
  var SUB = ['\u2080', '\u2081', '\u2082', '\u2083', '\u2084',
    '\u2085', '\u2086', '\u2087', '\u2088', '\u2089'];
  function sub(n) {
    return String(n).split('').map(function (c) {
      var d = '0123456789'.indexOf(c);
      return d >= 0 ? SUB[d] : c;
    }).join('');
  }
  /* Nombres en texto llano (SVG) y en TeX (fuera del SVG), base 1. */
  function aTxt(i1, j1) { return 'a' + sub(i1) + sub(j1); }
  function ATxt(i1, j1) { return 'A' + sub(i1) + sub(j1); }
  function alfaTxt(i1, j1) { return '\u03b1' + sub(i1) + sub(j1); }
  function aTex(i1, j1) { return 'a_{' + i1 + j1 + '}'; }
  function ATex(i1, j1) { return 'A_{' + i1 + j1 + '}'; }
  function alfaTex(i1, j1) { return '\\alpha_{' + i1 + j1 + '}'; }
  function signoTxt(s) { return s === 1 ? '+' : '\u2212'; }

  /* Piezas de salida con las clases del módulo. */
  function caja(label, tex) { return '<div class="detc-caja">' + M.expr(label, tex) + '</div>'; }
  function parrafo(html) { return '<p class="detc-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="detc-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="detc-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="detc-pista"><b>Hint:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="detc-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="detc-mal">' + html + '</p>'; }

  /* Botones de escenario con nombre. */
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

  /* Cualquier error se convierte en un aviso amable DENTRO del applet.
     Como la salida se reescribe entera, los avisos no se acumulan. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detc-err">There’s nothing to show yet: check the data you’ve written.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not do the calculation with this data.';
        return '<div class="mx-bad detc-err">' + M.esc(m) + '</div>';
      }
    };
  }

  /* ------------------------------------------------------------------
     Lectura de matrices CUADRADAS con límites de orden y avisos
     didácticos. Se apoya en M.parseMat (espacios, comas, “;”, saltos de
     línea, enteros, decimales con coma y fracciones).
     ------------------------------------------------------------------ */
  var EJEMPLO = 'Write the matrix by rows, with elements separated by spaces and rows ' +
    'separated by \";\" or a line break. Example to copy: <code>2 -1 3; 0 4 1; 5 2 -2</code>. ' +
    'Integers (<code>-2</code>), decimals (<code>0.5</code>) and fractions (<code>1/2</code>) are accepted.';

  function leeCuad(txtIn, minN, maxN) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write a square matrix by rows, separating elements with spaces and ' +
        'rows with ";" or with a line break. For example: 2 -1 3; 0 4 1; 5 2 -2.');
    }
    var A = capa().parseMat(s);
    if (A.f !== A.c) {
      throw Error('Only SQUARE matrices have a determinant, and you have written one of size ' +
        A.f + '×' + A.c + '. Use the same number of rows as columns, for example ' +
        '2 -1 3; 0 4 1; 5 2 -2.');
    }
    if (A.f < minN) {
      throw Error('This applet needs order ' + minN + ' at least, and you have written a matrix of ' +
        'order ' + A.f + '. Add rows and columns, for example 2 -1 3; 0 4 1; 5 2 -2.');
    }
    if (A.f > maxN) {
      throw Error('This applet works up to order ' + maxN + ' and you have written a matrix of order ' +
        A.f + '. Remove some row and some column: in order ' + maxN + ' or lower everything is displayed large ' +
        'and readable on the screen.');
    }
    return A;
  }

  /* Índice base 1 leído de un control, con aviso si se sale de la matriz. */
  function leeIndice(valor, n, nombre) {
    var k = parseInt(String(valor), 10);
    if (!isFinite(k)) {
      throw Error('The number of ' + nombre + ' must be an integer between 1 and ' + n + '.');
    }
    if (k < 1 || k > n) {
      throw Error('The matrix is of order ' + n + ', so the ' + nombre + ' must be between 1 and ' + n +
        ' (you asked for ' + nombre + ' ' + k + '). Remember that rows and columns are numbered ' +
        'from 1.');
    }
    return k;
  }

  /* Tipo de línea normalizado a partir de un desplegable. */
  function leeTipo(valor) {
    var t = String(valor === undefined ? 'fila' : valor).toLowerCase();
    if (t.indexOf('col') === 0) return 'columna';
    return 'fila';
  }

  function aleatorio(n) { return Math.floor(Math.random() * n); }

  /* ==================================================================
     1 · figuras
     Todas cierran con fig(), que deriva el alto de lo dibujado con
     DET.altoDibujado: nunca queda margen inferior vacío ni dibujo
     cortado, ni en orden 5 con los 25 menores.
     ================================================================== */

  /* Anchura aproximada de un rótulo, para que nada se salga del marco.
     Se mide carácter a carácter porque los rótulos del módulo mezclan
     cifras, subíndices Unicode, espacios y signos: con un único 0,62 em
     para todo se sobreestimaban las cadenas con muchos espacios y se
     infravaloraban las de mayúsculas anchas. Los factores están tomados
     con holgura sobre la fuente en negrita del tema. */
  var ANW_ANCHO = 'ABCDEFGHKMNOPQRSUVWXYZmw\u03b1';   /* letras anchas */
  var ANW_ESTRECHO = 'ijlt.,;:\'\u00b7|!';              /* letras finas  */
  function anW1(c) {
    if (c === ' ') return 0.30;
    if (SUB.indexOf(c) >= 0) return 0.40;              /* subíndices ₀…₉ */
    if (ANW_ESTRECHO.indexOf(c) >= 0) return 0.34;
    if (ANW_ANCHO.indexOf(c) >= 0) return 0.72;
    if (c === '\u2260') return 0.78;                    /* “≠” va holgado */
    if (c === '\u2212' || c === '-' || c === '+' || c === '=') return 0.62;
    return 0.60;
  }
  function anW(s, sz) {
    var t = String(s === null || s === undefined ? '' : s), w = 0, q;
    for (q = 0; q < t.length; q++) w += anW1(t.charAt(q));
    /* nunca por debajo de 0,62 em de media por carácter: la reserva de
       sitio ha de quedar siempre del lado holgado */
    return Math.max(w, t.length * 0.62) * sz;
  }

  /* Un rótulo llano partido en como mucho dos líneas, cortando por el
     espacio que deje las dos mitades más parejas. Sirve para que el
     carril de rótulos de fila no se coma el ancho de la figura. */
  function dosLineas(s, sz, maxW) {
    var t = String(s === null || s === undefined ? '' : s);
    if (t === '' || anW(t, sz) <= maxW) return [t];
    var pos = [], k = t.indexOf(' ');
    while (k >= 0) { pos.push(k); k = t.indexOf(' ', k + 1); }
    if (!pos.length) return [t];
    var obj = t.length / 2, mejor = pos[0], q;
    for (q = 1; q < pos.length; q++) {
      if (Math.abs(pos[q] - obj) < Math.abs(mejor - obj)) mejor = pos[q];
    }
    return [t.slice(0, mejor), t.slice(mejor + 1)];
  }

  /* Texto de SVG que puede contener “≠”.

     Dos problemas comprobados en la página del tema, donde los <text>
     del SVG heredan la pila “system-ui”:
       1) esa pila no trae el glifo U+2260 y el navegador lo sintetiza
          como un “=” con una barra montada al lado, que además pisa el
          carácter siguiente (“i ≠k” se leía “i ⧸=k”);
       2) el par “≠ k” quedaba sin separación medida.
     Solución: el “≠” va en su PROPIO <text>, con holgura medida a los
     dos lados y con una familia tipográfica que sí tiene el glifo
     (DejaVu / Liberation / Arial, presentes en Linux, Windows y macOS).
     Así el carácter sigue estando en el texto (lectores de pantalla y
     copiar-pegar) y se ve bien. Sin “≠” se comporta como M.txt. */
  var FAM_NEQ = 'DejaVu Sans, Liberation Sans, Arial, Helvetica, sans-serif';
  function txtN(x, y, s, o) {
    var t = String(s === null || s === undefined ? '' : s);
    if (t.indexOf('\u2260') < 0) return M.txt(x, y, t, o);
    o = o || {};
    var sz = o.size || 18;
    var hol = Math.max(7, sz * 0.36);                  /* aire a cada lado */
    var wNe = anW('\u2260', sz);
    var trozos = t.split('\u2260').map(function (u) { return u.replace(/\s+/g, ' ').trim(); });
    var total = 0, q;
    for (q = 0; q < trozos.length; q++) total += anW(trozos[q], sz);
    total += (trozos.length - 1) * (wNe + 2 * hol);
    var an = o.anchor || 'middle';
    var xc = (an === 'start') ? x : (an === 'end' ? x - total : x - total / 2);
    var op = {}, kk;
    for (kk in o) { if (Object.prototype.hasOwnProperty.call(o, kk)) op[kk] = o[kk]; }
    op.anchor = 'start';
    var out = '';
    for (q = 0; q < trozos.length; q++) {
      if (trozos[q] !== '') out += M.txt(xc, y, trozos[q], op);
      xc += anW(trozos[q], sz);
      if (q < trozos.length - 1) {
        var opN = {}, k2;
        for (k2 in op) { if (Object.prototype.hasOwnProperty.call(op, k2)) opN[k2] = op[k2]; }
        opN.family = FAM_NEQ;
        out += M.txt(xc + hol, y, '\u2260', opN);
        xc += wNe + 2 * hol;
      }
    }
    return out;
  }

  /* Marco + alto derivado del contenido (margen inferior fijo de 26 px). */
  function fig(body, W, label, cap) {
    var H = Math.ceil(M.altoDibujado(body)) + 26;
    var marco = M.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    return M.svgWrap(marco + body, W, H, label, cap);
  }

  /* Celda con datos de posición (base 1) para poder pulsarla. */
  function celda(x, y, w, h, fill, stroke, sw, i1, j1) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h +
      '" rx="8" fill="' + fill + '" stroke="' + stroke + '" stroke-width="' + sw +
      '" data-cel-i="' + i1 + '" data-cel-j="' + j1 + '" style="cursor:pointer"/>';
  }

  /* Delegación de clic: al pulsar una celda se mueven los controles i, j.
     Se instala UNA sola vez por applet (el nodo de salida no se cambia,
     solo su innerHTML). */
  function instalaClic(api, campoI, campoJ) {
    var out = api && api.out;
    if (!out || out._detcClic || !out.addEventListener) return;
    out._detcClic = true;
    out.addEventListener('click', function (ev) {
      var t = ev.target, i = null, j = null, g = 0;
      while (t && g < 4) {
        if (t.getAttribute) {
          var vi = t.getAttribute('data-cel-i'), vj = t.getAttribute('data-cel-j');
          if (vi !== null && vj !== null) { i = vi; j = vj; break; }
        }
        t = t.parentNode; g++;
      }
      if (i === null) return;
      if (campoI && api.ctl[campoI]) {
        api.ctl[campoI].value = i;
        if (typeof api.ctl[campoI]._sincroniza === 'function') api.ctl[campoI]._sincroniza();
      }
      if (campoJ && api.ctl[campoJ]) {
        api.ctl[campoJ].value = j;
        if (typeof api.ctl[campoJ]._sincroniza === 'function') api.ctl[campoJ]._sincroniza();
      }
      api.run();
    });
  }

  /* ------------------------------------------------------------------
     FIGURA 1 · la matriz con una fila y una columna tachadas.
     o = { fila, col        índices BASE 0 que se tachan (o null)
           lineaTipo, linea  línea resaltada (base 0) para el desarrollo
           marca:[[i,j],…]   celdas destacadas (base 0)
           titulo, pie, notas:[texto], label, cap, clic }
     ------------------------------------------------------------------ */
  function figMatriz(A, o) {
    o = o || {};
    var n = A.f, m = A.c, i, j;
    var cw = o.cw || 96, ch = o.ch || 66;
    var x0 = 176, y0 = 118, dx = 6, dy = 8;

    /* Se miden antes todos los rótulos que van a la derecha de la matriz
       o centrados debajo de una columna, para que el marco dé de sí. */
    var rotFila = (o.fila !== undefined && o.fila !== null)
      ? 'row ' + (o.fila + 1) + ' crossed out' : null;
    var rotLinF = (o.lineaTipo === 'fila' && o.linea !== undefined && o.linea !== null)
      ? 'row ' + (o.linea + 1) + ': expansion' : null;
    var rotCol = (o.col !== undefined && o.col !== null)
      ? 'column ' + (o.col + 1) + ' crossed out' : null;
    var rotLinC = (o.lineaTipo === 'columna' && o.linea !== undefined && o.linea !== null)
      ? 'column ' + (o.linea + 1) + ': expansion' : null;

    /* ----------------------------------------------------------------
       DOS CARRILES a la derecha de la matriz, con x propia cada uno:

         carril 1 (pegado a la matriz)  los rótulos que señalan UNA fila
                                       concreta (la tachada, la del
                                       desarrollo): van a la altura de su
                                       fila, partidos en dos líneas si son
                                       largos, y nunca se solapan entre sí.
         carril 2 (más a la derecha)    las notas, apiladas y centradas
                                       verticalmente frente a la matriz.

       Antes las notas y los rótulos de fila compartían la misma x
       (x0 + m·cw + 22) y se pisaban en cuanto coincidía la altura: era el
       defecto grave común a menorComp, tablaMenores, adjunto,
       comparaMenorAdjunto, desarrollo, eligeLinea y filaAjena.
       ---------------------------------------------------------------- */
    var SZR = 18, SZN = 18, PASO = 34, MAXROT = 176;
    var carril1 = [];
    if (rotFila) {
      carril1.push({
        lin: dosLineas(rotFila, SZR, MAXROT), col: COL.rojo,
        y: y0 + o.fila * ch + ch / 2 + 6
      });
    }
    if (rotLinF) {
      carril1.push({
        lin: dosLineas(rotLinF, SZR, MAXROT), col: COL.naranja,
        y: y0 + o.linea * ch + ch * 0.66
      });
    }
    /* si dos rótulos de fila cayeran demasiado juntos, el segundo baja */
    carril1.sort(function (p, q) { return p.y - q.y; });
    for (i = 1; i < carril1.length; i++) {
      var minY = carril1[i - 1].y + (carril1[i - 1].lin.length > 1 ? 30 : 0) + 30;
      if (carril1[i].y < minY) carril1[i].y = minY;
    }

    var notas = (o.notas || []).filter(function (t) { return t !== null && t !== undefined && t !== ''; });
    var anchoRot = 0, anchoNot = 0;
    carril1.forEach(function (r) {
      r.lin.forEach(function (t) { anchoRot = Math.max(anchoRot, anW(t, SZR)); });
    });
    notas.forEach(function (t) { anchoNot = Math.max(anchoNot, anW(t, SZN)); });

    var xRot = x0 + m * cw + 20;                       /* carril 1 */
    var xNot = xRot + (anchoRot > 0 ? anchoRot + 28 : 0);  /* carril 2 */
    var W = Math.max(700, xRot + anchoRot + 24, xNot + anchoNot + 24);
    /* rótulos centrados debajo de una columna concreta */
    [[rotCol, o.col], [rotLinC, o.linea]].forEach(function (p) {
      if (!p[0]) return;
      W = Math.max(W, x0 + p[1] * cw + cw / 2 + anW(p[0], 18) / 2 + 24);
    });
    /* Título y pie van centrados en todo el ancho. Si son muy largos se
       parten en dos líneas en vez de estirar el marco hasta 1.400 px:
       con el marco a lo ancho de la columna, un viewBox desmesurado
       reduce la escala y las cifras de la matriz se ven diminutas. */
    var titLin = dosLineas(o.titulo || 'The matrix', 24, 840);
    var pieLin = o.pie ? dosLineas(o.pie, 19, 840) : [];
    titLin.forEach(function (t) { W = Math.max(W, anW(t, 24) + 60); });
    pieLin.forEach(function (t) { W = Math.max(W, anW(t, 19) + 60); });
    W = Math.ceil(W);
    var b = '';
    titLin.forEach(function (t, q) {
      b += txtN(W / 2, (titLin.length > 1 ? 34 : 46) + q * 32, t, {
        size: 24, weight: 'bold', fill: COL.azulOsc
      });
    });
    var marcadas = {};
    (o.marca || []).forEach(function (p) { marcadas[p[0] + ',' + p[1]] = true; });

    /* rótulos de columna y de fila, en BASE 1 */
    for (j = 0; j < m; j++) {
      var fuera = (o.col === j) || (o.lineaTipo === 'columna' && o.linea === j);
      b += M.txt(x0 + j * cw + cw / 2, y0 - 22, 'C' + sub(j + 1), {
        size: 20, weight: 'bold', fill: fuera ? COL.rojo : COL.gris
      });
    }
    for (i = 0; i < n; i++) {
      var fueraF = (o.fila === i) || (o.lineaTipo === 'fila' && o.linea === i);
      b += M.txt(x0 - 26, y0 + i * ch + ch * 0.66, 'F' + sub(i + 1), {
        size: 20, weight: 'bold', fill: fueraF ? COL.rojo : COL.gris, anchor: 'end'
      });
    }

    /* celdas */
    for (i = 0; i < n; i++) {
      for (j = 0; j < m; j++) {
        var tachada = (o.fila === i) || (o.col === j);
        var enLinea = (o.lineaTipo === 'fila' && o.linea === i) ||
          (o.lineaTipo === 'columna' && o.linea === j);
        var elegida = (o.fila === i && o.col === j);
        var destacada = !!marcadas[i + ',' + j];
        var fondo = '#ffffff', borde = COL.guia, gr = 1.6, tinta = COL.texto;
        if (tachada) { fondo = '#f1f3f5'; borde = '#cfd8dc'; tinta = '#90a4ae'; }
        else if (o.fila !== undefined && o.fila !== null) { fondo = '#eaf7ee'; borde = COL.verde; gr = 2.4; }
        if (enLinea) { fondo = '#fff4e0'; borde = COL.naranja; gr = 2.8; tinta = COL.texto; }
        if (destacada) { fondo = '#eaf7ee'; borde = COL.verde; gr = 2.8; }
        if (elegida) { fondo = '#fdecea'; borde = COL.rojo; gr = 3.2; tinta = COL.rojo; }
        b += celda(x0 + j * cw + dx, y0 + i * ch + dy / 2, cw - 2 * dx, ch - dy,
          fondo, borde, gr, i + 1, j + 1);
        b += M.txt(x0 + j * cw + cw / 2, y0 + i * ch + ch * 0.66, NT(A.a[i][j]), {
          size: 25, weight: 'bold', fill: tinta
        });
      }
    }

    /* tachado de la fila y de la columna elegidas */
    var xa = x0 + dx - 14, xb = x0 + m * cw - dx + 14;
    var ya = y0 + dy / 2 - 12, yb = y0 + n * ch - dy / 2 + 12;
    if (o.fila !== undefined && o.fila !== null) {
      var yl = y0 + o.fila * ch + ch / 2;
      b += M.line(xa, yl, xb, yl, COL.rojo, 4.2);
    }
    if (o.col !== undefined && o.col !== null) {
      var xl = x0 + o.col * cw + cw / 2;
      b += M.line(xl, ya, xl, yb, COL.rojo, 4.2);
      b += M.txt(xl, yb + 30, rotCol, {
        size: 18, weight: 'bold', fill: COL.rojo
      });
    }
    if (rotLinC) {
      b += M.txt(x0 + o.linea * cw + cw / 2, yb + 30, rotLinC, {
        size: 18, weight: 'bold', fill: COL.naranja
      });
    }

    /* CARRIL 1 · rótulos de fila, en su propia x y a la altura de su fila */
    var yRotFin = y0;
    carril1.forEach(function (r) {
      var y1 = r.y - (r.lin.length - 1) * 12;
      r.lin.forEach(function (t, q) {
        var yy = y1 + q * 24;
        b += M.txt(xRot, yy, t, {
          size: SZR, weight: 'bold', fill: r.col, anchor: 'start'
        });
        if (yy > yRotFin) yRotFin = yy;
      });
    });

    /* CARRIL 2 · notas, apiladas y centradas frente a la matriz */
    var altoNot = (notas.length - 1) * PASO;
    var yNot = y0 + Math.max(26, (n * ch - altoNot) / 2 + 6);
    notas.forEach(function (t, q) {
      b += txtN(xNot, yNot + q * PASO, t, {
        size: SZN, weight: 'bold', fill: COL.azulOsc, anchor: 'start'
      });
    });
    var yNotFin = notas.length ? yNot + altoNot : y0;

    var yPie = Math.max(yb + 66, y0 + n * ch + 66, yNotFin + 46, yRotFin + 46);
    pieLin.forEach(function (t, q) {
      b += txtN(W / 2, yPie + q * 28, t, { size: 19, weight: 'bold', fill: COL.gris });
    });
    return fig(b, W, o.label || 'Matrix', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 2 · rejilla de n×n casillas con varias líneas de texto en
     cada una. cel(i, j) -> { lineas:[…], col, fondo, borde }
     Sirve para los n² menores, para el tablero de signos y para el mapa
     de coincidencias entre menor y adjunto.
     ------------------------------------------------------------------ */
  function figRejilla(n, cel, o) {
    o = o || {};
    var cw = o.cw || 132, ch = o.ch || 100, i, j;
    var x0 = 150, y0 = 118;
    var W = Math.max(700, x0 + n * cw + 110,
      anW(o.titulo || 'Grid', 24) + 60, anW(o.pie, 19) + 60);
    var b = M.txt(W / 2, 46, o.titulo || 'Grid', { size: 24, weight: 'bold', fill: COL.azulOsc });
    for (j = 0; j < n; j++) {
      b += M.txt(x0 + j * cw + cw / 2, y0 - 22, 'C' + sub(j + 1), {
        size: 20, weight: 'bold', fill: COL.gris
      });
    }
    for (i = 0; i < n; i++) {
      b += M.txt(x0 - 22, y0 + i * ch + ch / 2, 'F' + sub(i + 1), {
        size: 20, weight: 'bold', fill: COL.gris, anchor: 'end'
      });
      for (j = 0; j < n; j++) {
        var c = cel(i, j) || {};
        var lin = c.lineas || [];
        b += celda(x0 + j * cw + 6, y0 + i * ch + 6, cw - 12, ch - 12,
          c.fondo || '#ffffff', c.borde || COL.guia, c.gr || 2, i + 1, j + 1);
        var alto = lin.length;
        for (var q = 0; q < alto; q++) {
          var tam = (q === 0 && o.primeraGrande !== false) ? (o.size1 || 21) : (o.size2 || 19);
          var yy = y0 + i * ch + ch / 2 - (alto - 1) * 15 + q * 30 + 7;
          b += M.txt(x0 + j * cw + cw / 2, yy, lin[q], {
            size: tam, weight: 'bold', fill: (q === 0 ? (c.col || COL.texto) : (c.col2 || COL.gris))
          });
        }
      }
    }
    var yFin = y0 + n * ch + 46;
    if (o.pie) b += M.txt(W / 2, yFin, o.pie, { size: 19, weight: 'bold', fill: COL.gris });
    return fig(b, W, o.label || 'Position grid', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 3 · cadena elemento → menor → signo → adjunto.
     pasos = [{ rot, valor, col, nota }]
     ------------------------------------------------------------------ */
  function figCadena(pasos, o) {
    o = o || {};
    var y = 110, h = 104, w = 176;
    var W = Math.max(700, 90 + pasos.length * 210,
      anW(o.titulo || 'From the matrix to the cofactor', 24) + 60,
      anW(o.igual, 22) + 60, anW(o.pie, 19) + 60);
    /* las notas van centradas bajo cada caja: la del último paso puede
       asomar por la derecha, así que también se mide */
    pasos.forEach(function (p, q) {
      if (p.nota) W = Math.max(W, 60 + q * 210 + w / 2 + anW(p.nota, 17) / 2 + 24);
      W = Math.max(W, 60 + q * 210 + w / 2 + anW(p.valor, 26) / 2 + 24);
    });
    var b = M.txt(W / 2, 46, o.titulo || 'From the matrix to the cofactor', {
      size: 24, weight: 'bold', fill: COL.azulOsc
    });
    pasos.forEach(function (p, q) {
      var x = 60 + q * 210;
      b += M.rect(x, y, w, h, p.fondo || '#f7fbff', p.col || COL.azul, { r: 12, sw: 2.6 });
      b += M.txt(x + w / 2, y + 36, p.rot, { size: 19, weight: 'bold', fill: p.col || COL.azul });
      b += M.txt(x + w / 2, y + 76, p.valor, { size: 26, weight: 'bold', fill: COL.texto });
      if (p.nota) {
        b += M.txt(x + w / 2, y + h + 32, p.nota, { size: 17, weight: 'bold', fill: COL.gris });
      }
      if (q < pasos.length - 1) {
        b += M.txt(x + w + 17, y + 62, '\u00d7', { size: 30, weight: 'bold', fill: COL.gris });
      }
    });
    /* la flecha del resultado */
    if (o.igual) {
      b += M.txt(W / 2, y + h + 92, o.igual, { size: 22, weight: 'bold', fill: COL.verde });
    }
    if (o.pie) b += M.txt(W / 2, y + h + 132, o.pie, { size: 19, weight: 'bold', fill: COL.gris });
    return fig(b, W, o.label || 'Cofactor chain', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 4 · barras horizontales (coste de cada línea).
     items = [{ etq, valor, col, nota }]
     ------------------------------------------------------------------ */
  function figBarras(items, o) {
    o = o || {};
    var maxv = 1;
    items.forEach(function (it) { maxv = Math.max(maxv, it.valor); });
    /* el rótulo de cada barra va a su derecha: se mide el más largo */
    var derecha = 150;
    items.forEach(function (it) {
      derecha = Math.max(derecha, 40 + anW(String(it.valor) + (it.nota ? '  ' + it.nota : ''), 19));
    });
    var izquierda = 150;
    items.forEach(function (it) { izquierda = Math.max(izquierda, 34 + anW(it.etq, 18)); });
    var x0 = izquierda, y0 = 106, dy = 62;
    var largo = 450;
    var W = Math.max(940, x0 + largo + derecha,
      anW(o.titulo || 'Comparison', 24) + 60, anW(o.pie, 19) + 60);
    largo = W - x0 - derecha;
    var b = M.txt(W / 2, 46, o.titulo || 'Comparison', { size: 24, weight: 'bold', fill: COL.azulOsc });
    items.forEach(function (it, q) {
      var y = y0 + q * dy;
      var w = Math.max(5, largo * it.valor / maxv);
      b += M.txt(x0 - 24, y + 30, it.etq, { size: 18, weight: 'bold', fill: COL.texto, anchor: 'end' });
      b += M.rect(x0, y, largo, 42, '#f4f8fb', COL.guia, { r: 8, sw: 1.4 });
      b += M.rect(x0, y, w, 42, it.col || COL.azul, 'none', { r: 8, op: 0.85 });
      b += M.txt(x0 + w + 16, y + 30, String(it.valor) + (it.nota ? '  ' + it.nota : ''), {
        size: 19, weight: 'bold', fill: it.col || COL.azul, anchor: 'start'
      });
    });
    var yFin = y0 + items.length * dy + 34;
    if (o.pie) b += M.txt(W / 2, yFin, o.pie, { size: 19, weight: 'bold', fill: COL.gris });
    return fig(b, W, o.label || 'Comparison bars', o.cap || '');
  }

  /* ------------------------------------------------------------------
     Escenarios con nombre, compartidos por varios applets.
     ------------------------------------------------------------------ */
  var ESC = {
    tres: '2 -1 3; 0 4 1; 5 2 -2',
    conCeros: '3 0 0; 1 2 -1; 4 0 5',
    cuatro: '1 2 0 3; 0 1 -1 2; 4 0 2 1; 3 1 0 -2',
    cuatroCeros: '2 0 0 1; 3 1 0 0; 0 4 2 -1; 1 0 0 3',
    cinco: '1 0 2 0 1; 0 3 0 1 2; 2 0 1 0 0; 0 1 0 4 1; 1 2 0 0 3',
    singular: '1 2 3; 2 4 6; 1 0 1',
    fracciones: '1/2 1 3; 2 -1/3 0; 1 4 2',
    identidad: '1 0 0; 0 1 0; 0 0 1',
    triangular: '2 5 -1; 0 3 4; 0 0 -2'
  };
  function multilinea(s) { return s.replace(/;\s*/g, '\n'); }

  /* Cabecera común: la matriz, su orden y su determinante. */
  function cabecera(A) {
    var d = capa().det(A);
    var h = caja('Starting matrix, of order ' + A.f, capa().matTex(A));
    h += M.kvs([
      'order: <b>' + A.f + '</b>',
      'elements: <b>' + (A.f * A.c) + '</b>',
      'determinant: <b>' + M.esc(NT(d)) + '</b>'
    ]);
    return h;
  }

  /* ==================================================================
     2 · Archivo 05 · menor complementario
     ================================================================== */
  R.menorComp = function (node) {
    return M.shell(node, 'Minor',
      'The <b>minor</b> of element ' + K('a_{ij}') + ', written ' + K('\\alpha_{ij}') +
      ', is the determinant of the matrix that remains after <b>deleting row ' + K('i') + ' entirely and ' +
      'column ' + K('j') + '</b>. ' + EJEMPLO + ' Then choose the position: move the sliders ' +
      'for <b>row</b> and <b>column</b>, or <b>press a cell</b> of the figure directly. Rows and ' +
      'columns are numbered <b>from 1</b>: the top-left corner is ' + K('a_{11}') + '.',
      [
        {
          id: 'A', label: 'Square matrix (one row per line)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Row i to delete', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'j', label: 'Column j to delete', type: 'range', min: 1, max: 5, step: 1, value: 3, ancho: '12rem' },
        { id: 'todos', label: 'Show the minors for the whole of row i', type: 'check', value: true },
        chips([
          { txt: 'Order 3 · central position', tip: 'the minor of a₂₂ in a 3×3', set: { A: multilinea(ESC.tres), i: 2, j: 2, todos: true } },
          { txt: 'Order 3 · corner a₁₁', tip: 'the first row and the first column are deleted', set: { A: multilinea(ESC.tres), i: 1, j: 1, todos: true } },
          { txt: 'Row with two zeros', tip: 'zeros do not change the minor, but they do help the expansion', set: { A: multilinea(ESC.conCeros), i: 1, j: 1, todos: true } },
          { txt: 'Order 4', tip: 'the minor is of order 3', set: { A: multilinea(ESC.cuatro), i: 3, j: 2, todos: true } },
          { txt: 'Order 4 with many zeros', tip: 'an easy order-3 minor', set: { A: multilinea(ESC.cuatroCeros), i: 2, j: 3, todos: true } },
          { txt: 'With fractions', tip: 'arithmetic is exact', set: { A: multilinea(ESC.fracciones), i: 2, j: 2, todos: true } },
          { txt: 'Singular matrix', tip: 'the determinant is 0, but the minor is not', set: { A: multilinea(ESC.singular), i: 3, j: 3, todos: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'row');
        var j1 = leeIndice(v.j, n, 'column');
        var i = i1 - 1, j = j1 - 1;
        var sub2 = S.subMat(A, i, j);
        var men = S.menorComp(A, i, j);
        var elem = A.a[i][j];

        var h = cabecera(A);
        h += titulo('We delete row ' + i1 + ' and column ' + j1);
        h += parrafo('The chosen element is ' + K(aTex(i1, j1) + ' = ' + FT(elem)) + '. To find its ' +
          'minor, we delete <b>row ' + i1 + ' entirely</b> and <b>column ' + j1 +
          ' entirely</b>. What remains, in the same order, is a matrix of order ' + (n - 1) +
          ': its determinant is ' + K(alfaTex(i1, j1)) + '.');
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'Minor of ' + aTxt(i1, j1) + ': we delete row ' + i1 + ' and column ' + j1,
          notas: [
            'element ' + aTxt(i1, j1) + ' = ' + NT(elem),
            'leaving ' + (n - 1) + ' rows',
            'and ' + (n - 1) + ' columns',
            alfaTxt(i1, j1) + ' = ' + NT(men)
          ],
          pie: 'in green, the remaining submatrix; in gray, the deleted row and column',
          label: 'Row and column deleted to obtain the minor',
          cap: 'Press any cell in the figure to change position. The element ' +
            K(aTex(i1, j1)) + ' is <b>not</b> part of its own minor.'
        });

        h += titulo('The remaining submatrix and its determinant');
        h += caja('Submatrix of order ' + (n - 1) + ' (we have deleted row ' + i1 + ' and column ' + j1 + ')',
          S.matTex(sub2));
        h += figMatriz(sub2, {
          cw: 100, ch: 68,
          titulo: 'The submatrix of order ' + (n - 1) + ', now on its own',
          notas: ['its determinant is', alfaTxt(i1, j1) + ' = ' + NT(men)],
          pie: 'rows and columns are renumbered from 1 in the submatrix',
          label: 'Submatrix of the minor',
          cap: 'Careful: inside the submatrix the indices start again at 1, but the name of the minor ' +
            'keeps the original position ' + K(alfaTex(i1, j1)) + '.'
        });
        h += caja('Minor', alfaTex(i1, j1) + ' = ' + S.detTex(sub2) + ' = ' + FT(men));
        h += M.resultado(K(alfaTex(i1, j1) + ' = ' + FT(men)),
          'minor of ' + aTxt(i1, j1));

        if (n - 1 === 2) {
          var p = sub2.a[0][0].por(sub2.a[1][1]);
          var q = sub2.a[0][1].por(sub2.a[1][0]);
          h += parrafo('Since it is of order 2 it can be done mentally: product of the main diagonal minus ' +
            'the product of the secondary one, ' +
            K(FT(sub2.a[0][0]) + ' \\cdot ' + M.parNegTex(FT(sub2.a[1][1])) + ' - ' +
              M.parNegTex(FT(sub2.a[0][1])) + ' \\cdot ' + M.parNegTex(FT(sub2.a[1][0])) + ' = ' +
              M.parNegTex(FT(p)) + ' - ' + M.parNegTex(FT(q)) + ' = ' + FT(men)) + '.');
        } else {
          h += parrafo('Since it is of order ' + (n - 1) + ' it has to be calculated with Sarrus\' rule (order 3) ' +
            'or by expanding again by cofactors: the exact result is ' +
            K(alfaTex(i1, j1) + ' = ' + FT(men)) + '.');
        }

        if (v.todos) {
          h += titulo('The ' + n + ' minors of row ' + i1);
          h += parrafo('Fixing row ' + i1 + ' and moving the column, you get the ' + n + ' minors ' +
            'needed to expand the determinant along that row. They are all of order ' + (n - 1) + '.');
          var filasTbl = [];
          for (var q2 = 0; q2 < n; q2++) {
            var mq = S.menorComp(A, i, q2);
            filasTbl.push({
              celdas: [
                K(aTex(i1, q2 + 1)) + ' = ' + K(FT(A.a[i][q2])),
                'we delete row ' + i1 + ' and column ' + (q2 + 1),
                K(S.detTex(S.subMat(A, i, q2))),
                K(alfaTex(i1, q2 + 1) + ' = ' + FT(mq))
              ],
              clase: q2 === j ? 'detc-ok' : ''
            });
          }
          h += M.tabla(['Element', 'What is deleted', 'Submatrix', 'Minor'], filasTbl);
        }

        h += aviso('<b>Typical mistake.</b> The minor ' + K(alfaTex(i1, j1)) + ' is only a ' +
          'determinant: <b>it has no sign yet</b>. The sign ' + K('(-1)^{i+j}') + ' appears in the ' +
          '<b>cofactor</b> ' + K(ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1)) +
          ', which is discussed in the following section.');
        return h;
      }));
  };

  /* ==================================================================
     3 · Archivo 05 · tabla de todos los menores complementarios
     ================================================================== */
  R.tablaMenores = function (node) {
    return M.shell(node, 'Table of minors',
      'Each element of the matrix has its own minor, so a matrix of order ' +
      K('n') + ' has ' + K('n^2') + ' minors. Here they all are, placed <b>in the ' +
      'position of the element they belong to</b>. ' + EJEMPLO + ' <b>Press a cell</b> of the ' +
      'grid (or move the sliders) and the submatrix that minor comes from is highlighted above. ' +
      'Indices start <b>from 1</b>.',
      [
        {
          id: 'A', label: 'Square matrix (one row per line)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Highlighted row i', type: 'range', min: 1, max: 4, step: 1, value: 1, ancho: '12rem' },
        { id: 'j', label: 'Column j highlighted', type: 'range', min: 1, max: 4, step: 1, value: 1, ancho: '12rem' },
        { id: 'adj', label: 'Also add the cofactor A_ij', type: 'check', value: false },
        chips([
          { txt: 'Order 3 · the 9 minors', tip: 'the full table of a 3×3', set: { A: multilinea(ESC.tres), i: 1, j: 1, adj: false } },
          { txt: 'Order 3 · minors and cofactors', tip: 'the checkerboard sign is added', set: { A: multilinea(ESC.tres), i: 2, j: 3, adj: true } },
          { txt: 'With zeros', tip: 'a zero element does not make its minor zero', set: { A: multilinea(ESC.conCeros), i: 1, j: 2, adj: true } },
          { txt: 'Triangular', tip: 'many minors are easy', set: { A: multilinea(ESC.triangular), i: 3, j: 1, adj: false } },
          { txt: 'Order 4 · the 16 minors', tip: 'minors are of order 3', set: { A: multilinea(ESC.cuatro), i: 2, j: 2, adj: false } },
          { txt: 'Identity of order 3', tip: 'the diagonal minors are 1', set: { A: multilinea(ESC.identidad), i: 1, j: 1, adj: true } },
          { txt: 'With fractions', tip: 'exact arithmetic', set: { A: multilinea(ESC.fracciones), i: 3, j: 3, adj: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 4);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'row');
        var j1 = leeIndice(v.j, n, 'column');
        var i = i1 - 1, j = j1 - 1;
        var men = [], i2, j2;
        for (i2 = 0; i2 < n; i2++) {
          men.push([]);
          for (j2 = 0; j2 < n; j2++) men[i2].push(S.menorComp(A, i2, j2));
        }

        var h = cabecera(A);
        h += parrafo('This matrix of order ' + n + ' has <b>' + (n * n) + ' minors</b>, ' +
          'one per element, and they are all determinants of order ' + (n - 1) + '. The one highlighted now is at ' +
          'row ' + i1 + ', column ' + j1 + '.');
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'Where it comes from ' + alfaTxt(i1, j1) + ': we delete row ' + i1 + ' and column ' + j1,
          notas: [
            'highlighted position:',
            'row ' + i1 + ', column ' + j1,
            alfaTxt(i1, j1) + ' = ' + NT(men[i][j])
          ],
          pie: 'click on a cell of the grid below to change',
          label: 'Source submatrix of the highlighted minor',
          cap: 'The green submatrix is the one that gives ' + K(alfaTex(i1, j1)) + '.'
        });

        h += titulo('The ' + (n * n) + ' minors in place');
        h += figRejilla(n, function (p, q) {
          var esta = (p === i && q === j);
          var lin = [alfaTxt(p + 1, q + 1) + ' = ' + NT(men[p][q]),
            aTxt(p + 1, q + 1) + ' = ' + NT(A.a[p][q])];
          if (v.adj) {
            var sg = S.signoAdj(p, q);
            lin.push('sign ' + signoTxt(sg) + '  \u2192  ' + ATxt(p + 1, q + 1) + ' = ' +
              NT(S.adjunto(A, p, q)));
          }
          return {
            lineas: lin,
            col: esta ? COL.rojo : COL.azulOsc,
            col2: COL.gris,
            fondo: esta ? '#fdecea' : (cero(men[p][q]) ? '#f5f5f5' : '#f7fbff'),
            borde: esta ? COL.rojo : COL.guia,
            gr: esta ? 3.2 : 2
          };
        }, {
          cw: v.adj ? 176 : 150, ch: v.adj ? 118 : 100,
          titulo: 'Minor of each position (indices from 1)',
          pie: 'the minor of the positions (' + i1 + ', ' + j1 + ') is marked in red',
          label: 'grid of minors',
          cap: 'Each cell takes the place of its element: the cell in row ' + K('i') +
            ' and column ' + K('j') + ' contains ' + K('\\alpha_{ij}') + '. Tap one to see it above.'
        });

        h += titulo('The same data in table form');
        var filas = [];
        for (i2 = 0; i2 < n; i2++) {
          for (j2 = 0; j2 < n; j2++) {
            var cel = [
              K(aTex(i2 + 1, j2 + 1)) + ' (row ' + (i2 + 1) + ', column ' + (j2 + 1) + ')',
              K(FT(A.a[i2][j2])),
              K(S.detTex(S.subMat(A, i2, j2))),
              K(alfaTex(i2 + 1, j2 + 1) + ' = ' + FT(men[i2][j2]))
            ];
            if (v.adj) {
              cel.push(K('(-1)^{' + (i2 + 1) + '+' + (j2 + 1) + '} = ' + (S.signoAdj(i2, j2) === 1 ? '+1' : '-1')));
              cel.push(K(ATex(i2 + 1, j2 + 1) + ' = ' + FT(S.adjunto(A, i2, j2))));
            }
            filas.push({ celdas: cel, clase: (i2 === i && j2 === j) ? 'detc-ok' : '' });
          }
        }
        var cab = ['Position', 'Element', 'Submatrix', 'Minor'];
        if (v.adj) { cab.push('Checkerboard sign'); cab.push('Cofactor'); }
        h += M.tabla(cab, filas);

        var nulos = 0;
        for (i2 = 0; i2 < n; i2++) for (j2 = 0; j2 < n; j2++) if (cero(men[i2][j2])) nulos++;
        h += M.kvs([
          'minors calculated: <b>' + (n * n) + '</b>',
          'order of each minor: <b>' + (n - 1) + '</b>',
          'zero minors: <b>' + nulos + '</b>'
        ]);
        if (nulos) {
          h += parrafo((nulos === 1 ? 'There is one minor equal to ' : 'There are ' + nulos + ' minors equal to ') + K('0') + ': that happens when the remaining submatrix ' +
            'has proportional rows or columns. A zero minor says nothing unusual about the element; ' +
            'it only means that small determinant is zero.');
        }
        h += pista('To expand the determinant along a line you only need ' + K('n') +
          ' of these ' + K('n^2') + ' minors: those of the chosen line.');
        return h;
      }));
  };

  /* ==================================================================
     4 · Archivo 06 · el tablero de signos
     ================================================================== */
  R.signos = function (node) {
    var st = { reto: null, veredicto: null, aciertos: 0, fallos: 0 };

    function signoDe(i1, j1) { return capa().signoAdj(i1 - 1, j1 - 1); }

    return M.shell(node, 'The sign board',
      'The cofactor carries the factor ' + K('(-1)^{i+j}') + ', which can only be ' + K('+1') +
      ' or ' + K('-1') + ': it depends on whether ' + K('i+j') + ' is even or odd. Putting those signs on the ' +
      'matrix gives the <b>checkerboard</b>, which always starts with ' + K('+') + ' in the ' +
      'top-left corner (position ' + K('a_{11}') + ', with ' + K('i+j = 2') + ', which is even). ' +
      'Choose the order, <b>click a cell</b> (or move the sliders) and you will see the calculation ' + K('i+j') +
      '. At the end there is a <b>challenge</b>: guess the sign of a random position. Reading example: ' +
      'in row 2, column 3 it is ' + K('i+j = 5') + ', odd, so the sign is ' + K('-') +
      '. The order-3 board reads, row by row: <code>+ &#8722; + / &#8722; + &#8722; / + &#8722; +</code>.',
      [
        { id: 'n', label: 'Order of the board', type: 'range', min: 2, max: 5, step: 1, value: 3, ancho: '12rem' },
        { id: 'i', label: 'Row i', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'j', label: 'Column j', type: 'range', min: 1, max: 5, step: 1, value: 3, ancho: '12rem' },
        {
          id: 'resp', label: 'My answer to the challenge', type: 'select', value: '+',
          options: [{ value: '+', label: '+ (plus sign)' }, { value: '-', label: '− (minus sign)' }]
        },
        {
          id: 'nuevo', label: 'New challenge', type: 'button',
          click: function () {
            /* La posición se sortea en el recálculo, que es donde ya se
               conoce el orden del tablero. */
            st.reto = null; st.veredicto = null; st.pendiente = true;
          }
        },
        {
          id: 'comprobar', label: 'Check my answer', type: 'button',
          click: function (ctl) {
            if (!st.reto) { st.veredicto = { ok: false, sin: true }; return; }
            var correcto = signoDe(st.reto.i, st.reto.j);
            var dado = (String(ctl.resp ? ctl.resp.value : '+') === '+') ? 1 : -1;
            if (dado === correcto) { st.aciertos++; st.veredicto = { ok: true, signo: correcto }; }
            else { st.fallos++; st.veredicto = { ok: false, signo: correcto }; }
          }
        },
        chips([
          { txt: 'Order 2', tip: 'the smallest board', set: { n: 2, i: 1, j: 2 } },
          { txt: 'Order 3 · corner a₁₁', tip: 'i+j = 2, even: sign +', set: { n: 3, i: 1, j: 1 } },
          { txt: 'Order 3 · position a₂₃', tip: 'i+j = 5, odd: sign −', set: { n: 3, i: 2, j: 3 } },
          { txt: 'Order 4 · center', tip: 'i+j = 5, odd', set: { n: 4, i: 2, j: 3 } },
          { txt: 'Order 5 · last corner', tip: 'i+j = 10, even: sign +', set: { n: 5, i: 5, j: 5 } },
          { txt: 'Main diagonal', tip: 'on the diagonal i = j the sign is always +', set: { n: 4, i: 3, j: 3 } }
        ])
      ],
      safe(function (v, ctl) {
        var S = capa();
        var n = parseInt(String(v.n), 10);
        if (!isFinite(n) || n < 2 || n > 5) {
          throw Error('The board is drawn for an order between 2 and 5. Move the order slider.');
        }
        var i1 = leeIndice(v.i, n, 'row');
        var j1 = leeIndice(v.j, n, 'column');
        var T = S.tableroSignos(n);
        var s = i1 + j1;
        var sg = T[i1 - 1][j1 - 1];

        /* Si se ha pedido un reto nuevo, se sortea ahora que ya sé el orden. */
        if (st.pendiente) {
          st.pendiente = false;
          st.reto = { i: aleatorio(n) + 1, j: aleatorio(n) + 1 };
          st.veredicto = null;
        }
        if (st.reto && (st.reto.i > n || st.reto.j > n)) { st.reto = null; st.veredicto = null; }

        var h = titulo('The sign board of order ' + n);
        h += parrafo('Each cell carries the sign of ' + K('(-1)^{i+j}') + ': ' + K('+') + ' if ' +
          K('i+j') + ' is <b>even</b> and ' + K('-') + ' if it is <b>odd</b>. The signs alternate like ' +
          'the squares of a chessboard, and on the <b>main diagonal</b> (' + K('i = j') + ') ' +
          'it always comes out ' + K('+') + ', because ' + K('i+j = 2i') + ' is even.');
        h += figRejilla(n, function (p, q) {
          var esta = (p === i1 - 1 && q === j1 - 1);
          var reto = st.reto && st.reto.i === p + 1 && st.reto.j === q + 1;
          return {
            lineas: [signoTxt(T[p][q]), 'i+j = ' + (p + q + 2)],
            col: esta ? COL.rojo : (T[p][q] === 1 ? COL.verde : COL.azulOsc),
            col2: COL.gris,
            fondo: reto ? '#fff8e1' : (esta ? '#fdecea' : (T[p][q] === 1 ? '#eaf7ee' : '#eef2fb')),
            borde: reto ? COL.naranja : (esta ? COL.rojo : COL.guia),
            gr: (reto || esta) ? 3.2 : 2
          };
        }, {
          cw: 130, ch: 96, size1: 34, size2: 18,
          titulo: 'The sign board (−1)^(i+j) of order ' + n,
          pie: 'chosen position: row ' + i1 + ', column ' + j1 + '   \u00b7   sign ' + signoTxt(sg),
          label: 'Cofactor sign board',
          cap: 'Start with ' + K('+') + ' at the top left and alternate at each step, both when going down a ' +
            'row and when moving across a column. The orange cell, if any, is the challenge one.'
        });

        h += titulo('The calculation for the chosen position');
        h += caja('Position row ' + i1 + ', column ' + j1,
          '(-1)^{i+j} = (-1)^{' + i1 + '+' + j1 + '} = (-1)^{' + s + '} = ' + (sg === 1 ? '+1' : '-1'));
        h += parrafo('Add the indices: ' + K('i + j = ' + i1 + ' + ' + j1 + ' = ' + s) + '. As ' +
          s + ' is <b>' + (s % 2 === 0 ? 'even' : 'odd') + '</b>, the power ' + K('(-1)^{' + s + '}') +
          ' is ' + K(sg === 1 ? '+1' : '-1') + ', and that is why the cofactor ' + K(ATex(i1, j1)) +
          ' is ' + (sg === 1 ? 'equals ' + K(alfaTex(i1, j1)) : 'the <b>opposite</b> of ' + K(alfaTex(i1, j1))) + '.');
        h += M.resultado(K('(-1)^{' + i1 + '+' + j1 + '} = ' + (sg === 1 ? '+1' : '-1')),
          'sign of the position (' + i1 + ', ' + j1 + ')');
        h += M.kvs([
          'i + j = <b>' + s + '</b>',
          'parity: <b>' + (s % 2 === 0 ? 'even' : 'odd') + '</b>',
          'sign: <b>' + M.esc(signoTxt(sg)) + '</b>',
          i1 === j1 ? 'is on the <b>main diagonal</b>' : 'is not on the main diagonal'
        ]);
        h += pista('There is no need to calculate powers: just check whether the number of steps from the corner ' +
          K('a_{11}') + ' is even (same sign, ' + K('+') + ') or odd (opposite sign, ' + K('-') + ').');

        h += titulo('Challenge: guess the sign');
        if (!st.reto) {
          h += parrafo('Press <b>New challenge</b>: the applet will choose a random position of the board of ' +
            'order ' + n + ', you choose the sign in the drop-down list and then press ' +
            '<b>Check my answer</b>.');
        } else {
          h += parrafo('Challenge position: <b>row ' + st.reto.i + ', column ' + st.reto.j + '</b>. ' +
            'What sign does the cofactor ' + K(ATex(st.reto.i, st.reto.j)) + ' have? Choose it in the drop-down list and ' +
            'click on <b>Check my answer</b>.');
          if (st.veredicto && st.veredicto.sin) {
            h += aviso('Before checking you need to ask for a challenge with the <b>New challenge</b> button.');
          } else if (st.veredicto && st.veredicto.ok) {
            h += bien('Correct. In position (' + st.reto.i + ', ' + st.reto.j + ') we have ' +
              K('i+j = ' + (st.reto.i + st.reto.j)) + ', which is ' +
              ((st.reto.i + st.reto.j) % 2 === 0 ? 'even' : 'odd') + ', so the sign is ' +
              K(st.veredicto.signo === 1 ? '+' : '-') + '.');
          } else if (st.veredicto) {
            h += mal('That is not it. In position (' + st.reto.i + ', ' + st.reto.j + ') we have ' +
              K('i+j = ' + (st.reto.i + st.reto.j)) + ', which is ' +
              ((st.reto.i + st.reto.j) % 2 === 0 ? 'even' : 'odd') + ', so the correct sign is ' +
              K(st.veredicto.signo === 1 ? '+' : '-') + '.');
          }
        }
        h += M.kvs(['correct: <b>' + st.aciertos + '</b>', 'wrong: <b>' + st.fallos + '</b>']);
        h += aviso('<b>Careful.</b> The board sign multiplies the <b>minor</b>, not the ' +
          'element: ' + K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. The element ' + K('a_{ij}') +
          ' keeps its own sign.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Archivo 06 · adjunto de un elemento
     ================================================================== */
  R.adjunto = function (node) {
    return M.shell(node, 'Cofactor of an element',
      'The <b>cofactor</b> of the element ' + K('a_{ij}') + ' is its minor with the sign of the ' +
      'sign chart: ' + K('A_{ij} = (-1)^{i+j} \\cdot \\alpha_{ij}') + '. ' + EJEMPLO + ' Choose the position ' +
      'with the sliders or by <b>pressing a cell</b>. Look at the chain below: the sign multiplies ' +
      'the <b>minor</b> ' + K('\\alpha_{ij}') + ', <b>never the element</b> ' + K('a_{ij}') + '. Indices ' +
      'are counted <b>from 1</b>.',
      [
        {
          id: 'A', label: 'Square matrix (one row per line)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Row i', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'j', label: 'Column j', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        { id: 'error', label: 'Show the typical sign error', type: 'check', value: true },
        chips([
          { txt: 'Sign + · position a₁₁', tip: 'i+j = 2, even: the cofactor equals the minor', set: { A: multilinea(ESC.tres), i: 1, j: 1, error: true } },
          { txt: 'Sign − · position a₂₁', tip: 'i+j = 3, odd: the cofactor is the opposite', set: { A: multilinea(ESC.tres), i: 2, j: 1, error: true } },
          { txt: 'Negative element with sign −', tip: 'a negative element does not change the board sign', set: { A: multilinea(ESC.tres), i: 1, j: 2, error: true } },
          { txt: 'Zero element', tip: 'a_ij = 0 but its cofactor need not be 0', set: { A: multilinea(ESC.conCeros), i: 1, j: 2, error: true } },
          { txt: 'Order 4', tip: 'the minor is of order 3', set: { A: multilinea(ESC.cuatro), i: 3, j: 2, error: true } },
          { txt: 'Order 5', tip: 'the minor is of order 4', set: { A: multilinea(ESC.cinco), i: 4, j: 2, error: false } },
          { txt: 'With fractions', tip: 'exact arithmetic', set: { A: multilinea(ESC.fracciones), i: 2, j: 3, error: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'row');
        var j1 = leeIndice(v.j, n, 'column');
        var i = i1 - 1, j = j1 - 1;
        var elem = A.a[i][j];
        var men = S.menorComp(A, i, j);
        var sg = S.signoAdj(i, j);
        var adj = S.adjunto(A, i, j);
        var sub2 = S.subMat(A, i, j);

        var h = cabecera(A);
        h += titulo('Step 1 · the minor ' + K(alfaTex(i1, j1)));
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'Cofactor of ' + aTxt(i1, j1) + ': first cross out row ' + i1 + ' and column ' + j1,
          notas: [
            aTxt(i1, j1) + ' = ' + NT(elem),
            alfaTxt(i1, j1) + ' = ' + NT(men),
            'sign (\u22121)^(' + i1 + '+' + j1 + ') = ' + (sg === 1 ? '+1' : '\u22121'),
            ATxt(i1, j1) + ' = ' + NT(adj)
          ],
          pie: 'the cofactor is calculated in two steps: first the minor, then the sign',
          label: 'Row and column deleted for the cofactor',
          cap: 'Press another cell to change position.'
        });
        h += caja('Minor', alfaTex(i1, j1) + ' = ' + S.detTex(sub2) + ' = ' + FT(men));

        h += titulo('Step 2 · the board sign');
        h += caja('Sign factor',
          '(-1)^{i+j} = (-1)^{' + i1 + '+' + j1 + '} = (-1)^{' + (i1 + j1) + '} = ' + (sg === 1 ? '+1' : '-1'));
        h += parrafo(K('i + j = ' + i1 + ' + ' + j1 + ' = ' + (i1 + j1)) + ', which is <b>' +
          ((i1 + j1) % 2 === 0 ? 'even' : 'odd') + '</b>, so the factor equals ' +
          K(sg === 1 ? '+1' : '-1') + '.');

        h += titulo('Step 3 · the cofactor');
        h += caja('Cofactor of ' + aTxt(i1, j1),
          ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1) + ' = ' +
          (sg === 1 ? '' : '-') + M.parNegTex(FT(men)) + ' = ' + FT(adj));
        h += figCadena([
          {
            rot: 'element ' + aTxt(i1, j1), valor: NT(elem), col: COL.azul, fondo: '#eef4fc',
            nota: 'does not enter the minor'
          },
          {
            rot: 'sign (\u22121)^(' + i1 + '+' + j1 + ')', valor: (sg === 1 ? '+1' : '\u22121'),
            col: sg === 1 ? COL.verde : COL.rojo, fondo: sg === 1 ? '#eaf7ee' : '#fdecea',
            nota: 'i+j = ' + (i1 + j1) + ', ' + ((i1 + j1) % 2 === 0 ? 'even' : 'odd')
          },
          {
            rot: 'minor ' + alfaTxt(i1, j1), valor: NT(men), col: COL.morado, fondo: '#f6f2fb',
            nota: 'determinant of order ' + (n - 1)
          }
        ], {
          titulo: 'The sign multiplies the MINOR, not the element',
          igual: 'sign \u00b7 minor = ' + (sg === 1 ? '+1' : '(\u22121)') + ' \u00b7 ' + PT(men) +
            ' = ' + ATxt(i1, j1) + ' = ' + NT(adj),
          pie: 'the element ' + aTxt(i1, j1) + ' = ' + NT(elem) +
            ' will be used later, when multiplying it by its cofactor in the expansion',
          label: 'Chain from element, sign and minor to cofactor',
          cap: 'The blue box is there on purpose: ' + K('a_{ij}') + ' is not multiplied by the sign. ' +
            'The cofactor is ' + K('(-1)^{i+j}\\alpha_{ij}') + '.'
        });
        h += M.resultado(K(ATex(i1, j1) + ' = ' + FT(adj)), 'cofactor of ' + aTxt(i1, j1));
        h += M.kvs([
          K(aTex(i1, j1)) + ' = <b>' + M.esc(NT(elem)) + '</b>',
          K(alfaTex(i1, j1)) + ' = <b>' + M.esc(NT(men)) + '</b>',
          'sign = <b>' + M.esc(signoTxt(sg)) + '</b>',
          K(ATex(i1, j1)) + ' = <b>' + M.esc(NT(adj)) + '</b>'
        ]);

        if (sg === 1) {
          h += bien('Here ' + K('i+j = ' + (i1 + j1)) + ' is even, so ' +
            K(ATex(i1, j1) + ' = ' + alfaTex(i1, j1)) + ': the cofactor and the minor <b>are equal</b>. ' +
            'This is the case where the sign error goes unnoticed.');
        } else {
          h += aviso('Here ' + K('i+j = ' + (i1 + j1)) + ' is odd, so ' +
            K(ATex(i1, j1) + ' = -' + alfaTex(i1, j1)) + ': the cofactor is the <b>opposite</b> of the minor. ' +
            'If you forget the sign, the determinant will be wrong.');
        }

        if (v.error) {
          var falso = sg === 1 ? elem : elem.opuesto();
          h += titulo('The typical mistake, so that you never repeat it');
          h += mal('<b>Wrong:</b> applying the sign to the element and writing ' +
            K('(-1)^{' + i1 + '+' + j1 + '} \\cdot ' + aTex(i1, j1) + ' = ' + FT(falso)) +
            '. ' + (sg === 1 ? 'That is not the cofactor: it is just the element itself.' : 'That is not the cofactor: it is the element with its sign changed.') +
            (FT(falso) === FT(adj) ? ' Here the value happens to coincide, but the procedure is wrong.' : ''));
          h += bien('<b>Right:</b> the sign goes with the minor, ' +
            K(ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1) + ' = ' + FT(adj)) +
            '. The element is used separately, in the product ' + K(aTex(i1, j1) + ATex(i1, j1)) +
            ' of the expansion.');
          h += M.tabla(['Expression', 'What is it?', 'Value'], [
            [K(aTex(i1, j1)), 'the element, as it appears in the matrix', K(FT(elem))],
            [K(alfaTex(i1, j1)), 'minor: determinant without sign', K(FT(men))],
            [K('(-1)^{' + i1 + '+' + j1 + '}'), 'board sign', K(sg === 1 ? '+1' : '-1')],
            [K(ATex(i1, j1)), 'cofactor: sign times MINOR', K(FT(adj))],
            [K('(-1)^{' + i1 + '+' + j1 + '}' + aTex(i1, j1)), 'this is not the cofactor', K(FT(falso))],
            [K(aTex(i1, j1) + ' \\cdot ' + ATex(i1, j1)), 'expansion along that line',
              K(FT(elem.por(adj)))]
          ]);
        }
        if (cero(elem) && !cero(adj)) {
          h += parrafo('Notice a detail: ' + K(aTex(i1, j1) + ' = 0') + ' but ' +
            K(ATex(i1, j1) + ' = ' + FT(adj) + ' \\ne 0') + '. The cofactor does not depend on the value of the ' +
            'element, but on the <b>other</b> elements of the matrix. What vanishes is the product ' +
            K(aTex(i1, j1) + ATex(i1, j1) + ' = 0') + ', and that is why it pays to expand along lines with zeros.');
        }
        return h;
      }));
  };

  /* ==================================================================
     6 · Archivo 06 · menor complementario frente a adjunto
     ================================================================== */
  R.comparaMenorAdjunto = function (node) {
    return M.shell(node, 'Minor and cofactor, side by side',
      'This applet tackles the central mistake of the topic head-on: <b>confusing the minor with the ' +
      'cofactor</b>. Both come from the same submatrix, but the cofactor also carries the board sign: ' +
      K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. They are equal when ' + K('i+j') + ' is <b>even</b> and they are ' +
      'opposites when it is <b>odd</b>. ' + EJEMPLO + ' Choose a position with the sliders or ' +
      'by <b>pressing a cell</b>, and look below at the table of the ' + K('n^2') + ' positions. Indices ' +
      '<b>from 1</b>.',
      [
        {
          id: 'A', label: 'Square matrix (one row per line)', type: 'textarea', rows: 4,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        { id: 'i', label: 'Row i', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        { id: 'j', label: 'Column j', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        { id: 'mapa', label: 'View the map of coincidences', type: 'check', value: true },
        chips([
          { txt: 'Position with sign − (a₁₂)', tip: 'here A_ij = −α_ij', set: { A: multilinea(ESC.tres), i: 1, j: 2, mapa: true } },
          { txt: 'Position with sign + (a₂₂)', tip: 'here A_ij = α_ij', set: { A: multilinea(ESC.tres), i: 2, j: 2, mapa: true } },
          { txt: 'Order 3 with zeros', tip: 'compare the nine positions', set: { A: multilinea(ESC.conCeros), i: 2, j: 1, mapa: true } },
          { txt: 'Order 4', tip: 'eight positions coincide and eight are opposite', set: { A: multilinea(ESC.cuatro), i: 2, j: 3, mapa: true } },
          { txt: 'Singular matrix', tip: 'the determinant is 0, but the cofactors are not', set: { A: multilinea(ESC.singular), i: 3, j: 2, mapa: true } },
          { txt: 'With fractions', tip: 'exact arithmetic', set: { A: multilinea(ESC.fracciones), i: 1, j: 3, mapa: true } }
        ])
      ],
      safe(function (v, ctl, out, api) {
        instalaClic(api, 'i', 'j');
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var i1 = leeIndice(v.i, n, 'row');
        var j1 = leeIndice(v.j, n, 'column');
        var i = i1 - 1, j = j1 - 1;
        var men = S.menorComp(A, i, j);
        var sg = S.signoAdj(i, j);
        var adj = S.adjunto(A, i, j);

        var h = cabecera(A);
        h += figMatriz(A, {
          fila: i, col: j,
          titulo: 'Same submatrix for the minor and for the cofactor of ' + aTxt(i1, j1),
          notas: [
            alfaTxt(i1, j1) + ' = ' + NT(men),
            'sign = ' + signoTxt(sg),
            ATxt(i1, j1) + ' = ' + NT(adj)
          ],
          pie: 'the green submatrix is the same in both cases: the only thing that changes is the sign',
          label: 'Submatrix shared by the minor and the cofactor',
          cap: 'Press another cell to compare another position.'
        });

        h += titulo('The two, side by side');
        h += '<div class="ap-grid2">' +
          '<div class="detc-caja"><h5 class="detc-h">Minor ' + K(alfaTex(i1, j1)) + '</h5>' +
          KD(alfaTex(i1, j1) + ' = ' + S.detTex(S.subMat(A, i, j)) + ' = ' + FT(men)) +
          '<p class=\"detc-txt\">It is <b>just one determinant</b>: that of the submatrix left after crossing out the ' +
          'row ' + i1 + ' and column ' + j1 + '. It carries no extra sign.</p></div>' +
          '<div class="detc-caja"><h5 class="detc-h">Cofactor ' + K(ATex(i1, j1)) + '</h5>' +
          KD(ATex(i1, j1) + ' = (-1)^{' + i1 + '+' + j1 + '} \\cdot ' + alfaTex(i1, j1) + ' = ' +
            (sg === 1 ? '' : '-') + M.parNegTex(FT(men)) + ' = ' + FT(adj)) +
          '<p class=\"detc-txt\">It is the minor <b>with the board sign</b>. Here ' +
          K('i+j = ' + (i1 + j1)) + ' is ' + ((i1 + j1) % 2 === 0 ? 'even' : 'odd') + ', so the sign ' +
          'is ' + K(sg === 1 ? '+1' : '-1') + '.</p></div></div>';

        if (sg === 1) {
          h += bien('In this position <b>they coincide</b>: ' +
            K(ATex(i1, j1) + ' = ' + alfaTex(i1, j1) + ' = ' + FT(men)) + '. Be careful, because this happens in ' +
            'about half of the positions and makes you believe that the sign “does not matter”.');
        } else {
          h += aviso('In this position <b>they differ in sign</b>: ' +
            K(ATex(i1, j1) + ' = -' + alfaTex(i1, j1) + ' = ' + FT(adj)) + ', whereas ' +
            K(alfaTex(i1, j1) + ' = ' + FT(men)) + '. Using the minor instead of the cofactor changes the ' +
            'result of the determinant.');
        }
        h += M.tabla(['', 'Minor', 'Cofactor'], [
          ['Notation', K(alfaTex(i1, j1)), K(ATex(i1, j1))],
          ['Definition', 'determinant of the submatrix', K('(-1)^{i+j} \\cdot \\alpha_{ij}')],
          ['Does it carry a sign?', 'no', 'yes, the board sign'],
          ['Value here', K(FT(men)), K(FT(adj))],
          ['Equal?', sg === 1 ? 'yes, because ' + K('i+j') + ' is even'
            : 'no: ' + K(ATex(i1, j1) + ' = -' + alfaTex(i1, j1)), sg === 1 ? 'yes' : 'no']
        ]);

        /* tabla completa de las n² posiciones */
        h += titulo('The ' + (n * n) + ' positions: where do they coincide and where not?');
        var filas = [], coinciden = 0, opuestos = 0, p, q;
        for (p = 0; p < n; p++) {
          for (q = 0; q < n; q++) {
            var mq = S.menorComp(A, p, q), sq = S.signoAdj(p, q), aq = S.adjunto(A, p, q);
            if (sq === 1) coinciden++; else opuestos++;
            filas.push({
              celdas: [
                'row ' + (p + 1) + ', column ' + (q + 1),
                K('i+j = ' + (p + 1) + '+' + (q + 1) + ' = ' + (p + q + 2)),
                K(sq === 1 ? '+1' : '-1'),
                K(alfaTex(p + 1, q + 1) + ' = ' + FT(mq)),
                K(ATex(p + 1, q + 1) + ' = ' + FT(aq)),
                sq === 1
                  ? M.badge('match: ' + '\u03b1 = A', 'si')
                  : M.badge('opposites: A = −α', 'no')
              ],
              clase: (p === i && q === j) ? 'detc-ok' : (sq === 1 ? '' : 'detc-ko')
            });
          }
        }
        h += M.tabla(['Position', 'Sum of indices', 'Sign', 'Minor', 'Cofactor', 'Relationship'], filas);
        h += M.kvs([
          'positions in total: <b>' + (n * n) + '</b>',
          'with ' + K('\\alpha_{ij} = A_{ij}') + ': <b>' + coinciden + '</b>',
          'with ' + K('A_{ij} = -\\alpha_{ij}') + ': <b>' + opuestos + '</b>'
        ]);

        if (v.mapa) {
          h += figRejilla(n, function (p2, q2) {
            var s2 = S.signoAdj(p2, q2);
            var esta = (p2 === i && q2 === j);
            return {
              lineas: [
                s2 === 1 ? '\u03b1 = A' : 'A = \u2212\u03b1',
                alfaTxt(p2 + 1, q2 + 1) + ' = ' + NT(S.menorComp(A, p2, q2)),
                ATxt(p2 + 1, q2 + 1) + ' = ' + NT(S.adjunto(A, p2, q2))
              ],
              col: esta ? COL.rojo : (s2 === 1 ? COL.verde : COL.rosa),
              col2: COL.gris,
              fondo: esta ? '#fff8e1' : (s2 === 1 ? '#eaf7ee' : '#fdecea'),
              borde: esta ? COL.naranja : (s2 === 1 ? COL.verde : COL.rojo),
              gr: esta ? 3.4 : 2.2
            };
          }, {
            cw: 176, ch: 116, size1: 21, size2: 18,
            titulo: 'Map of coincidences between minor and cofactor',
            pie: 'in green, ' + coinciden + ' positions where they coincide; in red, ' + opuestos +
              ' where they differ in sign',
            label: 'Map of coincidences between minor and cofactor',
            cap: 'The pattern is that of the chessboard: they coincide exactly on the cells with sign ' +
              K('+') + '.'
          });
        }
        h += aviso('<b>Rule to avoid mistakes.</b> Always write the sign before calculating: ' +
          K('A_{ij} = (-1)^{i+j}\\alpha_{ij}') + '. And remember that the sign <b>does not</b> apply to the ' +
          'element ' + K('a_{ij}') + ', which enters the expansion with the value it has.');
        return h;
      }));
  };

  /* ==================================================================
     7 · Archivo 07 · desarrollo por los adjuntos de una línea
     ================================================================== */
  R.desarrollo = function (node) {
    var st = { mostrar: null };     /* null = todos los términos */

    return M.shell(node, 'Cofactor expansion along a line',
      'A determinant equals the <b>sum of the products of the elements of a line by their ' +
      'cofactors</b>: ' + K('|A| = a_{i1}A_{i1} + a_{i2}A_{i2} + \\dots + a_{in}A_{in}') + ' (for row ' +
      K('i') + ') or ' + K('|A| = a_{1j}A_{1j} + \\dots + a_{nj}A_{nj}') + ' (for column ' + K('j') +
      '). ' + EJEMPLO + ' Choose whether to expand along a row or a column and which one, and use the <b>Next ' +
      'term</b> button to add them one by one. Lines are numbered <b>from 1</b>.',
      [
        {
          id: 'A', label: 'Square matrix of order 3 to 5 (one row per line)', type: 'textarea', rows: 5,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Expand along', type: 'select', value: 'fila',
          options: [{ value: 'fila', label: 'a row' }, { value: 'columna', label: 'a column' }]
        },
        { id: 'k', label: 'Line number', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        {
          id: 'paso', label: 'Initial term', type: 'button',
          click: function () { st.mostrar = 0; }
        },
        {
          id: 'sig', label: 'Next term', type: 'button',
          click: function () { st.mostrar = (st.mostrar === null ? 0 : st.mostrar) + 1; }
        },
        {
          id: 'todos', label: 'See all terms', type: 'button',
          click: function () { st.mostrar = null; }
        },
        chips([
          { txt: 'Order 3 · by row 1', tip: 'the classical expansion', set: { A: multilinea(ESC.tres), tipo: 'fila', k: 1 } },
          { txt: 'Order 3 · along column 2', tip: 'the same value comes out', set: { A: multilinea(ESC.tres), tipo: 'columna', k: 2 } },
          { txt: 'Line with two zeros', tip: 'two terms disappear', set: { A: multilinea(ESC.conCeros), tipo: 'fila', k: 1 } },
          { txt: 'Column with two zeros', tip: 'there is only one minor', set: { A: multilinea(ESC.conCeros), tipo: 'columna', k: 2 } },
          { txt: 'Order 4', tip: 'four minors of order 3', set: { A: multilinea(ESC.cuatro), tipo: 'fila', k: 2 } },
          { txt: 'Order 5 with zeros', tip: 'it pays to choose the line', set: { A: multilinea(ESC.cinco), tipo: 'columna', k: 1 } },
          { txt: 'Singular matrix', tip: 'the sum is 0', set: { A: multilinea(ESC.singular), tipo: 'fila', k: 1 } },
          { txt: 'Triangular', tip: 'along the first column you get the product of the diagonal', set: { A: multilinea(ESC.triangular), tipo: 'columna', k: 1 } }
        ])
      ],
      safe(function (v) {
        var S = capa();
        var A = leeCuad(v.A, 3, 5);
        var n = A.f;
        var tipo = leeTipo(v.tipo), tipoTxt = tipo === 'fila' ? 'row' : 'column';
        var k1 = leeIndice(v.k, n, tipo === 'fila' ? 'row' : 'column');
        var D = S.desarrollo(A, tipo, k1 - 1);
        var det = S.det(A);
        var vistos = (st.mostrar === null) ? n : Math.max(0, Math.min(n, st.mostrar));

        var h = cabecera(A);
        h += titulo('Expansion along ' + tipoTxt + ' ' + k1);
        h += parrafo(M.esc(D.descripcion));
        h += figMatriz(A, {
          lineaTipo: tipo, linea: k1 - 1,
          titulo: 'Expanding along ' + tipoTxt + ' ' + k1 + ' (orange)',
          notas: [
            'order ' + n + ': ' + n + ' terms',
            'zeros on the line: ' + D.ceros,
            'minors to calculate: ' + (n - D.ceros)
          ],
          pie: 'each element of the orange line is multiplied by its cofactor',
          label: 'Line chosen for the expansion',
          cap: 'The terms whose element is ' + K('0') + ' disappear without calculating their minor.'
        });
        h += caja('The formula, written with this line',
          '|A| = ' + D.terminos.map(function (t, q) {
            return (q === 0 ? '' : ' + ') + aTex(t.i1, t.j1) + ATex(t.i1, t.j1);
          }).join(''));

        h += titulo('The ' + n + ' terms, one by one');
        if (st.mostrar !== null) {
          h += pista('You are on term <b>' + vistos + ' of ' + n + '</b>. Press <b>Next term</b> ' +
            'to add the next one, or <b>See all terms</b> to finish at once.');
        }
        var suma = new M.Frac(0);
        D.terminos.forEach(function (t, q) {
          if (q >= vistos) return;
          suma = suma.mas(t.producto);
          var cuerpo = '<p class="detc-txt">Element ' + K(aTex(t.i1, t.j1) + ' = ' + FT(t.elem)) +
            ', in row ' + t.i1 + ' and column ' + t.j1 + '. Sign ' +
            K('(-1)^{' + t.i1 + '+' + t.j1 + '} = ' + (t.signo === 1 ? '+1' : '-1')) + '.</p>';
          if (cero(t.elem)) {
            cuerpo += '<p class=\"detc-txt\">The element is ' + K('0') + ', so the product is ' + K('0') +
              ' and <b>there is no need to calculate its minor</b>. That is all the saving of choosing a line with zeros.</p>';
          } else {
            cuerpo += '<div class="detc-caja">' +
              KD(alfaTex(t.i1, t.j1) + ' = ' + S.detTex(t.menorMat) + ' = ' + FT(t.menor)) + '</div>';
          }
          cuerpo += '<div class="detc-caja">' + KD(
            ATex(t.i1, t.j1) + ' = ' + (t.signo === 1 ? '' : '-') + M.parNegTex(FT(t.menor)) + ' = ' +
            FT(t.adjunto) + ' \\qquad ' + aTex(t.i1, t.j1) + ATex(t.i1, t.j1) + ' = ' +
            M.parNegTex(FT(t.elem)) + ' \\cdot ' + M.parNegTex(FT(t.adjunto)) + ' = ' + FT(t.producto)
          ) + '</div>';
          cuerpo += '<p class=\"detc-txt\">Running sum after this term: ' +
            K(FT(suma)) + '.</p>';
          h += M.paso('term ' + (q + 1), cuerpo, cero(t.elem) ? 'detc-paso-ind' : '');
        });

        if (vistos < n) {
          h += aviso((n - vistos === 1 ? 'There is still 1 term' : 'There are still ' + (n - vistos) + ' terms') + ' to add: the partial sum ' + K(FT(suma)) +
            ' <b>is not yet the determinant</b>.');
        } else {
          var cadena = D.terminos.map(function (t) {
            return M.parNegTex(FT(t.elem)) + ' \\cdot ' + M.parNegTex(FT(t.adjunto));
          });
          var sumandos = D.terminos.map(function (t) { return FT(t.producto); });
          h += caja('The full sum',
            '|A| = ' + M.sumandosTex(cadena) + ' = ' + M.sumandosTex(sumandos) + ' = ' + FT(D.total));
          h += M.resultado(K('|A| = ' + FT(D.total)), 'determinant, expanding along ' + tipoTxt + ' ' + k1);
          h += figBarras(D.terminos.map(function (t) {
            return {
              etq: aTxt(t.i1, t.j1) + ' \u00b7 ' + ATxt(t.i1, t.j1),
              valor: Math.abs(t.producto.val()),
              col: cero(t.producto) ? COL.gris : (neg(t.producto) ? COL.rojo : COL.verde),
              nota: '(' + NT(t.producto) + ')'
            };
          }), {
            titulo: 'Size of each term (positive ones in green, negative ones in red)',
            pie: 'sum of the ' + n + ' terms = ' + NT(D.total),
            label: 'Term of the expansion',
            cap: 'The bar measures the absolute value of the product ' + K('a_{ij}A_{ij}') +
              '; the color shows the sign and the number in brackets, the value with its sign.'
          });
          if (igual(D.total, det)) {
            h += bien('Check: the expansion along ' + tipoTxt + ' ' + k1 + ' gives ' + K(FT(D.total)) +
              ', exactly the determinant of the matrix. And you would get the same along any of the ' +
              (2 * n) + ' lines.');
          } else {
            h += mal('Something does not add up: the expansion gives ' + K(FT(D.total)) + ' but the determinant calculated separately is ' +
              K(FT(det)) + '. Reload the page.');
          }
        }

        h += titulo('Summary table of terms');
        h += M.tabla(['Term', 'Element', 'Sign', 'Minor', 'Cofactor', 'Product'],
          D.terminos.map(function (t, q) {
            return {
              celdas: [
                'term ' + (q + 1) + ' (row ' + t.i1 + ', column ' + t.j1 + ')',
                K(aTex(t.i1, t.j1) + ' = ' + FT(t.elem)),
                K(t.signo === 1 ? '+1' : '-1'),
                K(alfaTex(t.i1, t.j1) + ' = ' + FT(t.menor)),
                K(ATex(t.i1, t.j1) + ' = ' + FT(t.adjunto)),
                K(FT(t.producto))
              ],
              clase: q < vistos ? '' : 'detc-ko'
            };
          }));
        h += M.kvs([
          'chosen line: <b>' + tipoTxt + ' ' + k1 + '</b>',
          'terms: <b>' + n + '</b>',
          'zeros: <b>' + D.ceros + '</b>',
          'minors actually needed: <b>' + (n - D.ceros) + '</b>',
          'determinant: <b>' + M.esc(NT(D.total)) + '</b>'
        ]);
        return h;
      }));
  };

  /* ==================================================================
     8 · Archivo 07 · qué línea conviene elegir
     ================================================================== */
  R.eligeLinea = function (node) {
    return M.shell(node, 'Which line is best to expand along',
      'The expansion can be done along any of the ' + K('2n') + ' lines (' + K('n') + ' rows and ' +
      K('n') + ' columns) and <b>the same number always comes out</b>. But the work is not the same: each ' +
      'zero element saves a minor of order ' + K('n-1') + ' that you do not need to calculate. ' +
      EJEMPLO + ' The applet counts the zeros of each line, measures the cost, recommends the best one and checks ' +
      'that the ' + K('2n') + ' give the same determinant. Lines are numbered <b>from 1</b>.',
      [
        {
          id: 'A', label: 'Square matrix (one row per line)', type: 'textarea', rows: 5,
          value: multilinea(ESC.cuatroCeros), ancho: '17rem'
        },
        { id: 'comprueba', label: 'Check all 2n lines', type: 'check', value: true },
        chips([
          { txt: 'Order 3 without zeros', tip: 'the line does not matter: always three minors', set: { A: multilinea('2 -1 3; 1 4 1; 5 2 -2'), comprueba: true } },
          { txt: 'Order 3 with zeros', tip: 'a column with two zeros', set: { A: multilinea(ESC.conCeros), comprueba: true } },
          { txt: 'Order 4 with many zeros', tip: 'the best line saves two minors', set: { A: multilinea(ESC.cuatroCeros), comprueba: true } },
          { txt: 'Order 4 without zeros', tip: '4 minors of order 3, no way around it', set: { A: multilinea('1 2 1 3; 2 1 -1 2; 4 1 2 1; 3 1 1 -2'), comprueba: true } },
          { txt: 'Order 5', tip: 'here choosing well makes a big difference', set: { A: multilinea(ESC.cinco), comprueba: true } },
          { txt: 'Triangular', tip: 'the first column has all zeros except one', set: { A: multilinea(ESC.triangular), comprueba: true } },
          { txt: 'Identity', tip: 'minimum cost', set: { A: multilinea(ESC.identidad), comprueba: true } }
        ])
      ],
      safe(function (v) {
        var S = capa();
        var A = leeCuad(v.A, 2, 5);
        var n = A.f;
        var mejor = S.mejorLinea(A);
        var det = S.det(A);

        var h = cabecera(A);
        h += titulo('Zeros and cost of each of the ' + (2 * n) + ' lines');
        h += parrafo('Expanding along a line costs <b>one minor of order ' + (n - 1) + ' for each ' +
          'non-zero element</b>. If the line has ' + K('c') + ' zeros, you have to calculate ' + K('n - c') +
          ' minors instead of ' + K('n') + '.');
        var filas = mejor.lineas.map(function (L) {
          var esMejor = (L.tipo === mejor.tipo && L.indice === mejor.indice);
          return {
            celdas: [
              (L.tipo === 'fila' ? 'row ' : 'column ') + L.indice1,
              String(L.ceros),
              String(n - L.ceros),
              (n - L.ceros) + (n - L.ceros === 1 ? ' minor' : ' minors') + ' of order ' + (n - 1),
              esMejor ? M.badge('the most convenient', 'si')
                : (L.ceros === mejor.ceros ? M.badge('tie in zeros', 'info') : '')
            ],
            clase: esMejor ? 'detc-ok' : (L.ceros === 0 ? 'detc-ko' : '')
          };
        });
        h += M.tabla(['Line', 'Zeros', 'Minors to calculate', 'Work', ''], filas);

        h += figBarras(mejor.lineas.map(function (L) {
          var esMejor = (L.tipo === mejor.tipo && L.indice === mejor.indice);
          return {
            etq: (L.tipo === 'fila' ? 'F' + sub(L.indice1) : 'C' + sub(L.indice1)) +
              '  (' + L.ceros + ' zero' + (L.ceros === 1 ? '' : 's') + ')',
            valor: n - L.ceros,
            col: esMejor ? COL.verde : (L.ceros ? COL.azul : COL.gris),
            nota: (n - L.ceros === 1 ? 'minor' : 'minors') + ' of order ' + (n - 1)
          };
        }), {
          titulo: 'Cost of the expansion along each line (minors to be calculated)',
          pie: 'the shortest bar is the most convenient line: ' + (mejor.tipo === 'fila' ? 'row ' : 'column ') +
            mejor.indice1 + ' with ' + mejor.ceros + (mejor.ceros === 1 ? ' zero' : ' zeros'),
          label: 'Cost per line',
          cap: 'All lines give the same determinant; what changes is how many minors you have to calculate.'
        });

        h += titulo('The recommended line');
        h += parrafo(M.esc(mejor.descripcion));
        h += M.resultado(K(mejor.tipo === 'fila' ? 'F_{' + mejor.indice1 + '}' : 'C_{' + mejor.indice1 + '}'),
          'recommended line (' + mejor.ceros + (mejor.ceros === 1 ? ' zero, ' : ' zeros, ') + (n - mejor.ceros) + (n - mejor.ceros === 1 ? ' minor)' : ' minors)'));
        var Dm = S.desarrollo(A, mejor.tipo, mejor.indice);
        h += figMatriz(A, {
          lineaTipo: mejor.tipo, linea: mejor.indice,
          titulo: 'The recommended line: ' + (mejor.tipo === 'fila' ? 'row ' : 'column ') + mejor.indice1,
          notas: [
            'zeros: ' + mejor.ceros,
            'minors to calculate: ' + (n - mejor.ceros),
            'saving: ' + mejor.ceros + (mejor.ceros === 1 ? ' minor' : ' minors')
          ],
          pie: 'expanding along it, the determinant comes out ' + NT(Dm.total),
          label: 'Recommended line for the expansion',
          cap: 'With ' + K(String(mejor.ceros)) + (mejor.ceros === 1 ? ' zero on the line you save ' : ' zeros on the line you save ') +
            K(String(mejor.ceros)) + (mejor.ceros === 1 ? ' determinant' : ' determinants') + ' of order ' + K(String(n - 1)) + '.'
        });
        if (mejor.ceros === 0) {
          h += aviso('This matrix <b>has no zero</b> on any line, so it does not matter where you ' +
            'expand: you always have to calculate ' + K(String(n)) + ' minors of order ' + K(String(n - 1)) +
            '. In that case the best thing is to <b>create zeros first</b> with property ' +
            K('F_i \\to F_i + kF_j') + ', which does not change the determinant.');
        } else {
          h += bien('Expanding along ' + (mejor.tipo === 'fila' ? 'row ' : 'column ') + mejor.indice1 +
            ' you only need to calculate ' + K(String(n - mejor.ceros)) + (n - mejor.ceros === 1 ? ' minor' : ' minors') + ' instead of ' +
            K(String(n)) + '.');
        }
        if (mejor.empates.length > 1) {
          h += parrafo('There is a tie at ' + mejor.ceros + (mejor.ceros === 1 ? ' zero' : ' zeros') + ' between ' +
            mejor.empates.map(function (L) {
              return '<b>' + (L.tipo === 'fila' ? 'row ' : 'column ') + L.indice1 + '</b>';
            }).join(', ') + '. Any of them works; the applet takes the first row that ties.');
        }

        if (v.comprueba) {
          h += titulo('Check: all ' + (2 * n) + ' lines give the same number');
          var todas = [], bienTodas = true;
          mejor.lineas.forEach(function (L) {
            var D = S.desarrollo(A, L.tipo, L.indice);
            var ok = igual(D.total, det);
            if (!ok) bienTodas = false;
            todas.push({
              celdas: [
                (L.tipo === 'fila' ? 'row ' : 'column ') + L.indice1,
                String(n - L.ceros),
                K(D.terminos.map(function (t, q) {
                  return (q === 0 ? '' : ' + ') + aTex(t.i1, t.j1) + ATex(t.i1, t.j1);
                }).join('')),
                K(FT(D.total)),
                ok ? M.badge('coincide', 'si') : M.badge('does not match', 'no')
              ],
              clase: ok ? '' : 'detc-ko'
            });
          });
          h += M.tabla(['Line', 'Minors', 'Expansion formula', 'Result', ''], todas);
          if (bienTodas) {
            h += bien('The ' + (2 * n) + ' lines give ' + K('|A| = ' + FT(det)) + '. That is why you can choose ' +
              'whichever is most convenient: the result does not depend on the line, only the work does.');
          } else {
            h += mal('Some lines do not match the determinant. Reload the page.');
          }
        }
        h += pista('In an exam: look at the matrix first. If there is a line with zeros, expand along it; ' +
          'if there is none, create zeros with property ' + K('F_i \\to F_i + kF_j') + ' and then expand.');
        return h;
      }));
  };

  /* ==================================================================
     9 · Archivo 07 · la suma por los adjuntos de una línea ajena
     ================================================================== */
  R.filaAjena = function (node) {
    return M.shell(node, 'Elements of one line by the cofactors of another',
      'If you multiply the elements of a line by <b>their own</b> cofactors and add, you get the ' +
      'determinant. But if you multiply them by the cofactors of <b>another</b> line, the sum is ' +
      'always ' + K('0') + ': ' + K('a_{i1}A_{k1} + a_{i2}A_{k2} + \\dots + a_{in}A_{kn} = 0') +
      ' when ' + K('i \\ne k') + '. ' + EJEMPLO + ' Choose the two lines with the sliders and ' +
      'compare the two cases. Lines are numbered <b>from 1</b>.',
      [
        {
          id: 'A', label: 'Square matrix of order 3 to 5 (one row per line)', type: 'textarea', rows: 5,
          value: multilinea(ESC.tres), ancho: '17rem'
        },
        {
          id: 'tipo', label: 'Working with', type: 'select', value: 'fila',
          options: [{ value: 'fila', label: 'rows' }, { value: 'columna', label: 'columns' }]
        },
        { id: 'i', label: 'Line i (the elements)', type: 'range', min: 1, max: 5, step: 1, value: 1, ancho: '12rem' },
        { id: 'k', label: 'Line k (the cofactors)', type: 'range', min: 1, max: 5, step: 1, value: 2, ancho: '12rem' },
        chips([
          { txt: 'Rows 1 and 2 · sum 0', tip: 'the case i ≠ k', set: { A: multilinea(ESC.tres), tipo: 'fila', i: 1, k: 2 } },
          { txt: 'Same row · gives |A|', tip: 'the case i = k is the expansion', set: { A: multilinea(ESC.tres), tipo: 'fila', i: 2, k: 2 } },
          { txt: 'Columns 1 and 3 · sum 0', tip: 'same for columns', set: { A: multilinea(ESC.tres), tipo: 'columna', i: 1, k: 3 } },
          { txt: 'With zeros', tip: 'some terms disappear', set: { A: multilinea(ESC.conCeros), tipo: 'fila', i: 3, k: 1 } },
          { txt: 'Order 4', tip: 'four terms that cancel out', set: { A: multilinea(ESC.cuatro), tipo: 'fila', i: 4, k: 2 } },
          { txt: 'Order 5', tip: 'five terms that cancel out', set: { A: multilinea(ESC.cinco), tipo: 'columna', i: 2, k: 5 } },
          { txt: 'Singular matrix', tip: 'here 0 also appears with i = k', set: { A: multilinea(ESC.singular), tipo: 'fila', i: 1, k: 3 } }
        ])
      ],
      safe(function (v) {
        var S = capa();
        var A = leeCuad(v.A, 3, 5);
        var n = A.f;
        var tipo = leeTipo(v.tipo);
        var nombre = (tipo === 'fila') ? 'row' : 'column';
        var i1 = leeIndice(v.i, n, nombre);
        var k1 = leeIndice(v.k, n, nombre);
        var i = i1 - 1, k = k1 - 1;
        var det = S.det(A);
        var q, terminos = [], suma = new M.Frac(0);

        for (q = 0; q < n; q++) {
          var pe = (tipo === 'fila') ? i : q, qe = (tipo === 'fila') ? q : i;
          var pa = (tipo === 'fila') ? k : q, qa = (tipo === 'fila') ? q : k;
          var elem = A.a[pe][qe];
          var adj = S.adjunto(A, pa, qa);
          var prod = elem.por(adj);
          suma = suma.mas(prod);
          terminos.push({
            elem: elem, adj: adj, prod: prod,
            ei: pe + 1, ej: qe + 1, ai: pa + 1, aj: qa + 1,
            menor: S.menorComp(A, pa, qa), signo: S.signoAdj(pa, qa)
          });
        }

        var h = cabecera(A);
        h += titulo('The calculation: elements of ' + nombre + ' ' + i1 + ' by the cofactors of ' +
          nombre + ' ' + k1);
        h += figMatriz(A, {
          lineaTipo: tipo, linea: i,
          marca: (function () {
            var lista = [];
            for (var t = 0; t < n; t++) {
              lista.push(tipo === 'fila' ? [k, t] : [t, k]);
            }
            return lista;
          })(),
          titulo: 'In orange, ' + nombre + ' ' + i1 + ' (the elements); in green, ' + nombre + ' ' +
            k1 + ' (where the cofactors come from)',
          notas: [
            'elements: ' + nombre + ' ' + i1,
            'cofactors: ' + nombre + ' ' + k1,
            i1 === k1 ? 'it is the same line' : 'they are different lines'
          ],
          pie: i1 === k1 ? 'with i = k the sum is the determinant'
            : 'with i ≠ k the sum is 0',
          label: 'The two lines of the experiment',
          cap: 'Each element of the orange line is multiplied by the cofactor in the same ' +
            'position of the green line.'
        });

        h += M.tabla(['Term', 'Element', 'Cofactor', 'Sign', 'Minor', 'Product'],
          terminos.map(function (t, q2) {
            return [
              String(q2 + 1),
              K(aTex(t.ei, t.ej) + ' = ' + FT(t.elem)),
              K(ATex(t.ai, t.aj) + ' = ' + FT(t.adj)),
              K(t.signo === 1 ? '+1' : '-1'),
              K(alfaTex(t.ai, t.aj) + ' = ' + FT(t.menor)),
              K(FT(t.prod))
            ];
          }));
        h += caja('The sum, term by term',
          terminos.map(function (t, q2) {
            return (q2 === 0 ? '' : ' + ') + aTex(t.ei, t.ej) + ATex(t.ai, t.aj);
          }).join('') + ' = ' +
          M.sumandosTex(terminos.map(function (t) { return FT(t.prod); })) + ' = ' + FT(suma));
        h += figBarras(terminos.map(function (t, q2) {
          return {
            etq: aTxt(t.ei, t.ej) + ' \u00b7 ' + ATxt(t.ai, t.aj),
            valor: Math.abs(t.prod.val()),
            col: cero(t.prod) ? COL.gris : (neg(t.prod) ? COL.rojo : COL.verde),
            nota: '(' + NT(t.prod) + ')'
          };
        }), {
          titulo: 'The ' + n + ' terms and their signs',
          pie: 'total sum = ' + NT(suma),
          label: 'Sum of products with another line',
          cap: i1 === k1 ? 'With ' + K('i = k') + ' they add up to the determinant.'
            : 'With ' + K('i \\ne k') + ' positives and negatives cancel exactly.'
        });

        h += titulo('What came out');
        if (i1 === k1) {
          h += M.resultado(K(FT(suma)), 'sum with i = k (it is the determinant)');
          h += bien('You have chosen the <b>same</b> line twice (' + K('i = k = ' + i1) + '), so this ' +
            'is the expansion by the cofactors of that line: the sum equals ' + K('|A| = ' + FT(det)) + '. ' +
            'Move one of the sliders to see what happens with two different lines.');
        } else {
          /* el “≠” va por KaTeX, que lo compone con su propio espaciado */
          h += M.resultado(K(FT(suma)), 'sum with ' + K('i \\neq k'));
          if (cero(suma)) {
            h += bien('We get <b>' + K('0') + '</b>, as it had to be: the sum of the elements of a line ' +
              'by the cofactors of <b>another</b> line is always zero, even though the terms separately ' +
              'are not small at all.');
          } else {
            h += mal('The sum should be 0. Reload the page.');
          }
        }

        if (i1 === k1) { // sin cero
          h += titulo('With the same line there is no zero');
          h += parrafo('With ' + K('i = k') + ' nothing cancels: the sum is the expansion along that line and equals ' +
            K('|A| = ' + FT(det)) + '. The zero only appears when the cofactors belong to a <b>different</b> line.');
        } else {
        h += titulo('Why do we get zero?');
        var B = A.copia();
        for (q = 0; q < n; q++) {
          if (tipo === 'fila') B.a[k][q] = A.a[i][q];
          else B.a[q][k] = A.a[q][i];
        }
        var detB = S.det(B);
        h += parrafo('Look at the matrix ' + K('B') + ' obtained by <b>copying ' + nombre + ' ' + i1 +
          ' over ' + nombre + ' ' + k1 + '</b>, leaving everything else the same. When only ' +
          nombre + ' ' + k1 + ' changes, the cofactors of that line <b>do not change</b>: they are computed by crossing it out, so ' +
          'they do not depend on what is written in it.');
        h += caja('Matrix B: ' + nombre + ' ' + k1 + ' has been replaced by ' + nombre + ' ' + i1,
          S.matTex(B));
        h += parrafo('Expanding ' + K('|B|') + ' along its ' + nombre + ' ' + k1 + ' we get ' +
          'exactly the sum above, ' + K(FT(suma)) + '. But ' + K('B') + ' has <b>two ' +
          (tipo === 'fila' ? 'rows' : 'columns') + ' that are equal</b>' +
          (i1 === k1 ? '' : ' (numbers ' + i1 + ' and ' + k1 + ')') + ', and a determinant with two equal lines ' +
          'equals ' + K('0') + ' (property 4). So the sum equals ' + K('0') + '.');
        h += caja('Determinant of B', '|B| = ' + FT(detB));
        if (i1 !== k1) {
          var DB = S.desarrollo(B, tipo, k);
          h += M.kvs([
            'requested sum: <b>' + M.esc(NT(suma)) + '</b>',
            'expansion of |B| along ' + nombre + ' ' + k1 + ': <b>' + M.esc(NT(DB.total)) + '</b>',
            '|B| = <b>' + M.esc(NT(detB)) + '</b>',
            '|A| = <b>' + M.esc(NT(det)) + '</b>'
          ]);
          if (igual(DB.total, suma) && cero(detB)) {
            h += bien('The three figures match: the requested sum, the expansion of ' + K('|B|') + ' and the ' +
              'value ' + K('|B| = 0') + '. That proves the property.');
          }
        }
        } // fin i ≠ k
        h += M.tabla(['Case', 'What is added', 'Value'], [
          [K('i = k'), K('a_{i1}A_{i1} + \\dots + a_{in}A_{in}'), K('|A| = ' + FT(det))],
          [K('i \\ne k'), K('a_{i1}A_{k1} + \\dots + a_{in}A_{kn}'), K('0')]
        ]);
        h += aviso('<b>What is this for?</b> These two equalities together are what give ' +
          K('A \\cdot \\operatorname{Adj}(A)^t = |A| \\cdot I') + ', and hence the formula for the ' +
          'inverse matrix using determinants that you will see later.');
        return h;
      }));
  };

  /* ==================================================================
     10 · cierre del módulo
     ================================================================== */
  M.extraC = true;
  if (M.monta) M.monta();
})();
