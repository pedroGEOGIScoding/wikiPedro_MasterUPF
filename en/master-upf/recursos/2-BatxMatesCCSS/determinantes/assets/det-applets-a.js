/* =====================================================================
   det-applets-a.js · Módulo A del Tema 2 “Determinantes”
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-a.js

   Applets de los archivos 01 “Determinantes” y 02 “Determinantes de
   orden 2 y 3”. Se carga DESPUÉS del núcleo det-applets.js (window.DET),
   de la capa de álgebra matricial det-applets-alg.js y de la capa propia
   del tema det-applets-det.js, de la que toma TODO el motor exacto:
   lectura de matrices, determinante, regla de Sarrus, polinomio del
   determinante con parámetro y resolución de la ecuación det = valor.
   Aquí no se calcula álgebra “a mano”: este módulo orquesta, explica y
   dibuja.

   ---------------------------------------------------------------------
   ÍNDICE DEL MÓDULO
   ---------------------------------------------------------------------
     0 · utilidades locales (avisos, escenarios, maquetación, lectura)
     1 · figuras: matrices y determinantes grandes en un mismo SVG
         (celdas de 26 px, rótulos de 18 a 24 px en negrita, lienzo de
          720 px de ancho como mínimo) y unos ejes con escala uniforme
     2 · queEs        · Qué es un determinante
     3 · orden1       · Determinante de orden 1
     4 · orden2       · Determinante de orden 2 (diagonales y área)
     5 · sarrus       · Regla de Sarrus
     6 · ecuacionDet  · Ecuaciones con la incógnita dentro del determinante
     7 · areaDet      · Área de un triángulo por determinantes

   ---------------------------------------------------------------------
   Applets registrados
   ---------------------------------------------------------------------

   queEs         El alumno escribe una matriz cualquiera. El applet dice
                 si es cuadrada —y por tanto si tiene determinante— y, si
                 lo es, da el número asociado. Para los órdenes 1, 2 y 3
                 lista TODOS los productos de n elementos tomando uno de
                 cada fila y uno de cada columna, la mitad con signo + y
                 la otra mitad con −, y muestra que hay n! sumandos. Un
                 deslizador destaca un producto concreto en la figura.

   orden1        Deslizador con el valor de a. Muestra |a| = a y el aviso
                 destacado de que esas barras NO son un valor absoluto:
                 como determinante |−5| = −5, no 5.

   orden2        Matriz 2×2 editable. Modo “diagonales”: las dos
                 diagonales resaltadas en verde y en rojo sobre un SVG
                 grande, el producto de cada una y la resta final. Modo
                 “área”: el determinante como área con signo del
                 paralelogramo que forman los dos vectores fila.

   sarrus        Matriz 3×3 editable. Usa DET.sarrus(A). Dibuja la matriz
                 con sus dos primeras columnas repetidas al lado, traza
                 las tres diagonales descendentes en verde y las tres
                 ascendentes en rojo, etiqueta el producto de cada una,
                 y debajo escribe la suma completa término a término.
                 Un botón recorre las seis diagonales de una en una.

   ecuacionDet   Matriz 2×2 o 3×3 cuyas entradas pueden llevar x. Plantea
                 det = 0 (o = un valor dado), desarrolla el polinomio con
                 DET.polDeMatriz, resuelve y comprueba cada solución
                 sustituyéndola en la matriz.

   areaDet       Tres puntos editables por coordenadas. Dibuja el
                 triángulo sobre unos ejes y calcula su área con la
                 fórmula del medio determinante de orden 3 con la columna
                 de unos. Muestra el determinante, su valor absoluto y el
                 área, y explica por qué el signo indica la orientación.

   ---------------------------------------------------------------------
   Convenios internos
   ---------------------------------------------------------------------
   · Toda la aritmética es exacta (S.Frac con BigInt). La coma flotante
     solo aparece al pasar a píxeles dentro de las figuras.
   · Cada compute va envuelto en guarda(): cualquier Error de las capas
     de álgebra se muestra como un aviso explicativo en castellano y
     nunca rompe la página. Los avisos no se acumulan: el armazón
     reescribe la salida entera en cada recálculo.
   · Dentro de un <svg> NO hay KaTeX: todos los rótulos van en texto
     llano con S.textoPlano y S.numTxtDet (coma decimal, signo menos
     U+2212, subíndices ₁₂₃, punto de producto ·).
   · Los índices que ve el alumno son SIEMPRE base 1.
   · Nunca se escribe “+ −3”: se escribe “+ (−3)” (S.parTxtDet,
     S.sumandosTxt, S.sumandosTex).
   · Los títulos no se numeran: el armazón escribe “Applet · …”.

   Sin OJS, sin CDN, sin dependencias externas. ES5 (var/function) salvo
   BigInt, que ya usa el núcleo.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-a.js needs det-applets.js to be loaded first.');
    }
    return;
  }
  if (!S.parseMat || !S.det) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-a.js needs det-applets-alg.js to be loaded first.');
    }
    return;
  }
  if (!S.sarrus || !S.polDeMatriz) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-a.js needs det-applets-det.js to be loaded first.');
    }
    return;
  }

  var R = S.registry, K = S.K, esc = S.esc, COL = S.COL;
  var F = S.fracDe;                       /* número / texto / Frac -> Frac */
  var FT = function (f) { return S.fracTex(f, true); };  /* \frac en línea  */
  var TP = S.textoPlano;                  /* rótulos llanos para los <text> */
  var NT = S.numTxtDet;                   /* número llano: −7, −0,5, 1/3    */
  var PT = S.parTxtDet;                   /* sumando llano: (−3)            */

  var MAXDIM = 5;                         /* tope de filas y de columnas    */

  /* ==================================================================
     0 · utilidades locales
     ================================================================== */

  var CERO = F(0);

  function cero(f) { return f.cmp(CERO) === 0; }
  function neg(f) { return f.cmp(CERO) < 0; }
  function abs(f) { return neg(f) ? f.opuesto() : f; }

  var SUBS = ['\u2080', '\u2081', '\u2082', '\u2083', '\u2084',
    '\u2085', '\u2086', '\u2087', '\u2088', '\u2089'];
  function sub(n) {
    var s = String(n), out = '', k;
    for (k = 0; k < s.length; k++) out += SUBS[Number(s.charAt(k))] || s.charAt(k);
    return out;
  }
  /* nombre llano del elemento, SIEMPRE en base 1: a₂₃ */
  function aij(i1, j1) { return 'a' + sub(i1) + sub(j1); }
  function aijTex(i1, j1) { return 'a_{' + i1 + j1 + '}'; }

  function avisoHTML(e) {
    var m = (e && e.message) ? e.message : String(e);
    return '<div class="mx-bad ap-err">' + esc(m).replace(/\n/g, '<br>') + '</div>';
  }
  /* Envoltorio único de todos los compute: ni una excepción sin capturar. */
  function guarda(f) {
    return function (v, ctl, out, api) {
      try {
        var h = f(v, ctl, out, api);
        if (h === undefined || h === null || h === '') {
          return '<div class="mx-info">Adjust the data to see the working.</div>';
        }
        return h;
      } catch (e) { return avisoHTML(e); }
    };
  }

  /* Rellena los controles desde un botón de escenario. */
  function pon(ctl, obj) {
    Object.keys(obj).forEach(function (k) {
      var e = ctl[k];
      if (!e) return;
      if (e.type === 'checkbox') e.checked = !!obj[k];
      else e.value = String(obj[k]);
    });
  }
  function escenarios(lista, etiqueta) {
    return {
      type: 'presets',
      label: etiqueta || 'Examples',
      list: lista.map(function (c) {
        return {
          label: c.txt,
          title: c.tit || '',
          apply: function (ctl) { pon(ctl, c.set); }
        };
      })
    };
  }

  /* Piezas de maquetación comunes al tema. */
  function tarjeta(titulo, html, clase) {
    return '<div class="ap-card ' + (clase || '') + '">' +
      '<div class="ap-card-tit">' + esc(titulo) + '</div>' + html + '</div>';
  }
  function rejilla2(cartas) { return '<div class="ap-grid2">' + cartas.join('') + '</div>'; }
  function rejilla3(cartas) { return '<div class="ap-grid3">' + cartas.join('') + '</div>'; }
  function nota(html) { return '<p class="ap-note">' + html + '</p>'; }
  function enun(html) { return '<div class="ap-enun">' + html + '</div>'; }
  function avisoSuave(html) { return '<p class="ap-note deta-avi">' + html + '</p>'; }

  /* Texto compartido: cómo se escribe una matriz. */
  var COMO_MAT =
    'Write the matrix <b>by rows</b>: the elements of a row separated by spaces and the ' +
    'rows separated by <code>;</code> or by line breaks. For example, <code>1 2 3; 4 5 6</code> ' +
    'is a 2×3 matrix. Integers (<code>-2</code>), decimals ' +
    '(<code>0.5</code>) and fractions (<code>1/2</code>). All rows must have the same ' +
    'number of elements.';

  var COMO_NUM =
    'Numbers can be written as an integer (<code>3</code>, <code>-2</code>), a decimal ' +
    '(<code>0.5</code>) or a fraction (<code>3/4</code>).';

  function pista() {
    return 'Write the elements of each row separated by spaces, with the rows separated ' +
      'by ‘;’, for example 1 2 3; 4 5 6.';
  }

  /* Lectura de una matriz con tope de tamaño para que quepa en la figura. */
  function leeMat(txt, nombre, opts) {
    opts = opts || {};
    nombre = nombre || 'the matrix';
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    if (t === '') throw Error('Missing ' + nombre + '. ' + pista());
    var A = S.parseMat(t);
    if (opts.orden && (A.f !== opts.orden || A.c !== opts.orden)) {
      throw Error('Here you need a matrix of order ' + opts.orden + ' (that is, from ' +
        opts.orden + '×' + opts.orden + ') and ' + nombre + ' is ' + A.f + '×' + A.c + '. ' +
        (opts.orden === 3 ? 'For example, write 1 2 3; 4 5 6; 7 8 10.' : 'For example, write 3 1; 2 4.'));
    }
    var tope = opts.max || MAXDIM;
    if (A.f > tope || A.c > tope) {
      throw Error('To keep the figure readable, ' + nombre + ' can have at most ' + tope +
        ' rows and ' + tope + ' columns, but yours is ' + A.f + '×' + A.c +
        '. Try something like 1 2 3; 4 5 6.');
    }
    if (opts.cuadrada && A.f !== A.c) {
      throw Error('Here you need a SQUARE matrix (same number of rows as columns) and ' +
        nombre + ' is ' + A.f + '×' + A.c + '. Write for example 1 2; 3 4.');
    }
    if (opts.orden && A.f !== opts.orden) {
      throw Error('Here you need a matrix of order ' + opts.orden + ' (that is, from ' +
        opts.orden + '×' + opts.orden + ') and ' + nombre + ' is ' + A.f + '×' + A.c + '. ' +
        (opts.orden === 3 ? 'For example, write 1 2 3; 4 5 6; 7 8 10.' : 'For example, write 3 1; 2 4.'));
    }
    return A;
  }

  /* Lectura de un número suelto con mensaje propio. */
  function leeNum(txt, nombre) {
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    if (t === '') throw Error('Missing ' + nombre + '. ' + COMO_NUM.replace(/<[^>]*>/g, ''));
    return F(t);
  }

  /* Entero de un control, siempre dentro de un intervalo. */
  function ent(v, min, max, def) {
    var n = parseInt(String(v), 10);
    if (!isFinite(n)) n = def;
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }

  /* factorial pequeño, como texto */
  function fact(n) { var r = 1, k; for (k = 2; k <= n; k++) r *= k; return r; }

  /* Número corriente escrito en la prosa con la coma decimal española:
     6 -> “6”, 0,5 -> “0,5”. Nunca deja un punto decimal a la vista. */
  function numCom(x) {
    var t = String(x);
    if (t.indexOf('e') >= 0 || t.indexOf('E') >= 0) t = Number(x).toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    return t.replace(/^-/, '\u2212');
  }

  /* ¿Es este trozo de texto un número admitido (entero, decimal con coma o
     con punto, o fracción)? Sirve para avisar de que “hola” no es una
     coordenada ANTES de contar cuántas coordenadas hay. */
  function esNumTxt(t) {
    var s = String(t === undefined || t === null ? '' : t).trim().replace(/^\+/, '');
    return /^[-\u2212]?(?:\d+(?:[.,]\d+)?|[.,]\d+)(?:\s*\/\s*[-\u2212]?\d+(?:[.,]\d+)?)?$/.test(s);
  }
  /* Lista, entre comillas, los trozos que no son números. */
  function noNumeros(trozos) {
    return trozos.filter(function (t) { return !esNumTxt(t); });
  }

  /* ==================================================================
     1 · figuras
     ------------------------------------------------------------------
     figuraDet(bloques, o)

     bloques = [{ f, c, celda(i,j) -> texto llano, nombre, op,
                  barras:true (|…| de determinante) o false (corchetes),
                  filaHi:[i…], colHi:[j…], marcas:[{i,j,col,fondo,grosor}],
                  colorCelda(i,j), rot:true }]

     o = { titulo, subtitulo, pie, lineas:[{txt,col,size}], dibujo(g),
           cw, ch, W, label, cap }

     · dibujo(g) recibe la geometría del PRIMER bloque
       ({x0, y0, cw, ch, w, h, X(j), Y(i)}) y devuelve el SVG que se
       pinta DEBAJO del texto de las celdas (diagonales, sombreados…).
     · Dentro del SVG NUNCA se escribe LaTeX: todo pasa por TP().
     ================================================================== */
  var HI_FILA = 'rgba(25,118,210,.15)';
  var HI_COL = 'rgba(224,123,0,.15)';

  /* Ancho aproximado de un rótulo, con el mismo modelo que usa el arnés
     de comprobación: 0,56 em por carácter. */
  function anchoRot(texto, size) {
    return Math.max(12, String(texto).length * size * 0.56);
  }
  /* Caja aproximada de un rótulo centrado/alineado, para evitar solapes. */
  function cajaRot(t) {
    var w = anchoRot(t.txt, t.size), h = t.size * 1.12;
    var x0 = t.anchor === 'end' ? t.x - w : (t.anchor === 'middle' ? t.x - w / 2 : t.x);
    return { x0: x0, x1: x0 + w, y0: t.y - t.size * 0.82, y1: t.y - t.size * 0.82 + h };
  }
  /* Halo blanco alrededor de un <text> ya generado: el trazo se pinta ANTES
     del relleno (paint-order="stroke"), así que ninguna línea gruesa que
     pase por debajo puede llegar a partir el dígito. */
  function halo(svgTexto, grosor) {
    return String(svgTexto).replace(/<text /g,
      '<text paint-order="stroke" stroke="#ffffff" stroke-width="' +
      (grosor === undefined ? 4 : grosor) + '" stroke-linejoin="round" ');
  }

  function chocanCajas(A, B, m) {
    m = m === undefined ? 3 : m;
    return A.x0 < B.x1 - m && B.x0 < A.x1 - m && A.y0 < B.y1 - m && B.y0 < A.y1 - m;
  }

  function anchoTextoMax(bloques) {
    var m = 1;
    bloques.forEach(function (b) {
      var i, j, t;
      for (i = 0; i < b.f; i++) {
        for (j = 0; j < b.c; j++) {
          t = String(b.celda(i, j));
          if (t.length > m) m = t.length;
        }
      }
    });
    return m;
  }

  function figuraDet(bloques, o) {
    o = o || {};
    var maxLen = anchoTextoMax(bloques);
    var cw = Math.max(o.cw || 106, maxLen * 16 + 30);
    var ch = o.ch || 82;
    var izq = o.izq === undefined ? 118 : o.izq;
    var arriba = o.arriba === undefined ? 156 : o.arriba;
    var maxF = 1, i, j;
    bloques.forEach(function (b) { if (b.f > maxF) maxF = b.f; });
    var altoMat = maxF * ch;

    var fondoSvg = '', textos = '', x = izq;
    var centroY = arriba + altoMat / 2;
    var xDer = null, geo = null;
    var HUECO = 22;

    bloques.forEach(function (b) {
      if (b.op) {
        if (xDer !== null) x = Math.max(x, xDer + HUECO);
        textos += S.txt(x + 24, centroY + 12, TP(b.op),
          { size: 32, weight: '700', fill: COL.eje });
        xDer = x + 24 + 22;
        x += 74;
      }
      var huecoIzq = HUECO + 30 + (b.rot ? 46 : 0);
      if (xDer !== null) x = Math.max(x, xDer + huecoIzq);
      var m = b.f, n = b.c;
      var y0 = arriba + (maxF - m) * ch / 2;
      var w = n * cw, h = m * ch;

      fondoSvg += S.rect(x - 4, y0 - 6, w + 8, h + 12, '#fff', '#e3e9ef', { r: 10, sw: 1.4 });
      if (b.barras) {
        /* barras verticales del determinante */
        fondoSvg += S.line(x - 18, y0 - 8, x - 18, y0 + h + 8, COL.azulOsc, 4.5);
        fondoSvg += S.line(x + w + 18, y0 - 8, x + w + 18, y0 + h + 8, COL.azulOsc, 4.5);
      } else {
        fondoSvg += S.path('M ' + (x - 14) + ' ' + (y0 - 8) + ' L ' + (x - 28) + ' ' + (y0 - 8) +
          ' L ' + (x - 28) + ' ' + (y0 + h + 8) + ' L ' + (x - 14) + ' ' + (y0 + h + 8),
          COL.azulOsc, 4);
        fondoSvg += S.path('M ' + (x + w + 14) + ' ' + (y0 - 8) + ' L ' + (x + w + 28) + ' ' + (y0 - 8) +
          ' L ' + (x + w + 28) + ' ' + (y0 + h + 8) + ' L ' + (x + w + 14) + ' ' + (y0 + h + 8),
          COL.azulOsc, 4);
      }

      (b.filaHi || []).forEach(function (fi) {
        if (fi < 0 || fi >= m) return;
        fondoSvg += S.rect(x, y0 + fi * ch, w, ch, HI_FILA, 'none', { r: 6 });
      });
      (b.colHi || []).forEach(function (cj) {
        if (cj < 0 || cj >= n) return;
        fondoSvg += S.rect(x + cj * cw, y0, cw, h, HI_COL, 'none', { r: 6 });
      });
      (b.marcas || []).forEach(function (mk) {
        if (mk.i < 0 || mk.i >= m || mk.j < 0 || mk.j >= n) return;
        fondoSvg += S.rect(x + mk.j * cw + 7, y0 + mk.i * ch + 7, cw - 14, ch - 14,
          mk.fondo || 'none', mk.col || COL.rojo, { r: 8, sw: mk.grosor || 3 });
      });

      if (b.nombre) {
        textos += S.txt(x - 20, arriba - 46, TP(b.nombre),
          { size: 23, weight: '700', fill: COL.azulOsc, anchor: 'start' });
      }
      if (b.rot) {
        for (j = 0; j < n; j++) {
          textos += S.txt(x + j * cw + cw / 2, arriba - 18, 'C' + (j + 1),
            { size: 18, weight: '700', fill: COL.naranja });
        }
        for (i = 0; i < m; i++) {
          textos += S.txt(x - 42, y0 + i * ch + ch / 2 + 7, 'F' + (i + 1),
            { size: 18, weight: '700', fill: COL.azul, anchor: 'end' });
        }
      }

      if (!geo) {
        /* Se congelan las coordenadas de este bloque: la variable x sigue
           avanzando en el bucle y una clausura sobre ella daría posiciones
           equivocadas al dibujar encima de la matriz. */
        var gx = x, gy = y0;
        geo = {
          x0: gx, y0: gy, cw: cw, ch: ch, w: w, h: h, f: m, c: n,
          X: function (jj) { return gx + jj * cw + cw / 2; },
          Y: function (ii) { return gy + ii * ch + ch / 2; }
        };
      }

      for (i = 0; i < m; i++) {
        for (j = 0; j < n; j++) {
          var t = String(b.celda(i, j));
          var col = (b.colorCelda && b.colorCelda(i, j)) || COL.texto;
          textos += halo(S.txt(x + j * cw + cw / 2, y0 + i * ch + ch / 2 + 10, TP(t),
            { size: 26, weight: '700', fill: col }), 4.5);
        }
      }
      if (b.sub) {
        textos += S.txt(x + w / 2, arriba + altoMat + 48, TP(b.sub),
          { size: 20, weight: '700', fill: COL.gris });
      }
      xDer = x + w + 30;
      x += w + 36;
    });

    var medio = '';
    if (o.dibujo && geo) medio = o.dibujo(geo) || '';

    /* rótulos sueltos añadidos por el applet (ya en texto llano) */
    var sueltos = '';
    (o.rotulos || []).forEach(function (r) {
      sueltos += S.txt(r.x, r.y, TP(r.txt), {
        size: r.size || 20, weight: '700', fill: r.col || COL.texto,
        anchor: r.anchor || 'middle'
      });
    });

    /* Ancho: el que pidan los bloques o el que pidan las líneas de texto
       que van debajo, lo que sea mayor, y nunca menos de 720. */
    var anchoLineas = 0;
    (o.lineas || []).forEach(function (L) {
      var sz = L.size || 20;
      var an = String(L.txt).length * sz * 0.56;
      if (an > anchoLineas) anchoLineas = an;
    });
    var anchoCab = 0;
    if (o.titulo) anchoCab = Math.max(anchoCab, anchoRot(TP(o.titulo), 24));
    if (o.subtitulo) anchoCab = Math.max(anchoCab, anchoRot(TP(o.subtitulo), 19));
    if (o.pie) anchoCab = Math.max(anchoCab, anchoRot(TP(o.pie), 20));
    var W = Math.max(o.W || 720, Math.round(x + 46), Math.round(izq + anchoLineas + 60),
      Math.round(anchoCab + 56));

    var cab = '';
    if (o.titulo) cab += S.txt(W / 2, 44, TP(o.titulo), { size: 24, weight: '700', fill: COL.azulOsc });
    if (o.subtitulo) cab += S.txt(W / 2, 74, TP(o.subtitulo), { size: 19, weight: '700', fill: COL.gris });

    var cuerpo = cab + fondoSvg + medio + textos + sueltos;

    /* Las líneas de texto van debajo de todo lo dibujado. */
    var medir = S.altoDibujado || function () { return 0; };
    var base = medir(cuerpo);
    if (!(base > 0)) base = arriba + altoMat;
    var lineas = '';
    (o.lineas || []).forEach(function (L, idx) {
      var sz = L.size || 20;
      var y = Math.round(base + 42 + idx * (sz + 18));
      lineas += S.txt(izq, y, TP(L.txt),
        { size: sz, weight: '700', fill: L.col || COL.texto, anchor: 'start' });
    });
    var fondo = medir(cuerpo + lineas);
    if (!(fondo > 0)) fondo = base;

    var pie = '';
    if (o.pie) {
      var yPie = Math.round(fondo + 42);
      pie += S.txt(W / 2, yPie, TP(o.pie), { size: 20, weight: '700', fill: COL.eje });
      fondo = yPie + Math.ceil(20 * 0.32);
    }
    var H = Math.round(fondo + 24);
    return S.svgWrap(cuerpo + lineas + pie, W, H, o.label || 'Determinant', o.cap);
  }

  /* Figura de una sola matriz o de un solo determinante. */
  function figuraUna(A, o) {
    o = o || {};
    var b = {
      f: A.f, c: A.c,
      celda: o.celda || function (i, j) { return NT(A.a[i][j]); },
      nombre: o.nombre, rot: o.rot !== false, barras: !!o.barras,
      filaHi: o.filaHi, colHi: o.colHi, marcas: o.marcas, colorCelda: o.colorCelda,
      sub: o.sub
    };
    return figuraDet([b], o);
  }

  /* ------------------------------------------------------------------
     figEjes(o) · unos ejes con escala uniforme en los dos sentidos, sin
     una sola fórmula de KaTeX: todos los rótulos son <text> llanos y en
     negrita. o = { xmin, xmax, ymin, ymax, titulo, subtitulo,
     poligonos:[{pts,fill,stroke,sw,dash}], flechas:[{a,b,col,txt,tcol}],
     puntos:[{x,y,col,txt}], pie, label, cap }
     ------------------------------------------------------------------ */
  function figEjes(o) {
    var anchoCab2 = 0;
    if (o.titulo) anchoCab2 = Math.max(anchoCab2, anchoRot(TP(o.titulo), 24));
    if (o.subtitulo) anchoCab2 = Math.max(anchoCab2, anchoRot(TP(o.subtitulo), 19));
    if (o.pie) anchoCab2 = Math.max(anchoCab2, anchoRot(TP(o.pie), 20));
    var W = Math.max(o.W || 760, Math.round(anchoCab2 + 56)), H = o.H || 560;
    var mIzq = 74, mDer = 58, yTop = 112, yBot = H - 46;
    var xmin = o.xmin, xmax = o.xmax, ymin = o.ymin, ymax = o.ymax;
    if (!(xmax > xmin)) { xmin -= 1; xmax += 1; }
    if (!(ymax > ymin)) { ymin -= 1; ymax += 1; }
    var s = Math.min((W - mIzq - mDer) / (xmax - xmin), (yBot - yTop) / (ymax - ymin));
    var cx = (xmin + xmax) / 2, cy = (ymin + ymax) / 2;
    var px = (mIzq + W - mDer) / 2, py = (yTop + yBot) / 2;
    function X(v) { return px + (v - cx) * s; }
    function Y(v) { return py - (v - cy) * s; }

    var b = S.rect(mIzq, yTop, W - mIzq - mDer, yBot - yTop, '#fff', '#e3e9ef', { r: 6 });

    /* paso de la rejilla: ni demasiadas marcas ni demasiado pocas */
    function pasoBueno(rango, pix) {
      var bruto = rango / Math.max(2, Math.floor(pix / 82));
      var pot = Math.pow(10, Math.floor(Math.log(bruto) / Math.LN10));
      var cand = [1, 2, 5, 10], k;
      for (k = 0; k < cand.length; k++) if (cand[k] * pot >= bruto) return cand[k] * pot;
      return 10 * pot;
    }
    var pasoX = pasoBueno(xmax - xmin, W - mIzq - mDer);
    var pasoY = pasoBueno(ymax - ymin, yBot - yTop);
    var paso = Math.max(pasoX, pasoY);           /* misma escala, mismo paso */
    if (!(paso > 0)) paso = 1;

    var v, ejeY = Math.min(Math.max(X(0), mIzq), W - mDer);
    var ejeX = Math.min(Math.max(Y(0), yTop), yBot);
    var marcas = [];
    for (v = Math.ceil(xmin / paso) * paso; v <= xmax + 1e-9; v += paso) {
      if (X(v) < mIzq - 1 || X(v) > W - mDer + 1) continue;
      b += S.line(X(v), yTop, X(v), yBot, COL.guia, 1);
      if (Math.abs(v) > 1e-9) marcas.push({ x: X(v), y: ejeX + 30, t: NT(F(redondea(v))), anchor: 'middle', tick: true });
    }
    for (v = Math.ceil(ymin / paso) * paso; v <= ymax + 1e-9; v += paso) {
      if (Y(v) < yTop - 1 || Y(v) > yBot + 1) continue;
      b += S.line(mIzq, Y(v), W - mDer, Y(v), COL.guia, 1);
      if (Math.abs(v) > 1e-9) marcas.push({ x: ejeY - 14, y: Y(v) + 7, t: NT(F(redondea(v))), anchor: 'end', tick: true });
    }
    b += S.line(mIzq, ejeX, W - mDer, ejeX, COL.eje, 2.4);
    b += S.line(ejeY, yTop, ejeY, yBot, COL.eje, 2.4);

    /* polígonos (el triángulo o el paralelogramo) */
    (o.poligonos || []).forEach(function (p) {
      var pts = p.pts.map(function (q) { return [X(q[0]).toFixed(1), Y(q[1]).toFixed(1)]; });
      b += S.poly(pts, p.fill || 'rgba(25,118,210,.16)', p.stroke || COL.azul, p.sw || 3);
    });
    /* flechas (los vectores fila) */
    var defs = '';
    (o.flechas || []).forEach(function (fl, idx) {
      var x1 = X(fl.a[0]), y1 = Y(fl.a[1]), x2 = X(fl.b[0]), y2 = Y(fl.b[1]);
      b += S.line(x1, y1, x2, y2, fl.col || COL.azul, fl.w || 4);
      var dx = x2 - x1, dy = y2 - y1, L = Math.sqrt(dx * dx + dy * dy) || 1;
      var ux = dx / L, uy = dy / L, k = 16;
      b += S.poly([
        [x2.toFixed(1), y2.toFixed(1)],
        [(x2 - k * ux + k * 0.45 * uy).toFixed(1), (y2 - k * uy - k * 0.45 * ux).toFixed(1)],
        [(x2 - k * ux - k * 0.45 * uy).toFixed(1), (y2 - k * uy + k * 0.45 * ux).toFixed(1)]
      ], fl.col || COL.azul, 'none', 1);
      if (fl.txt) {
        marcas.push({
          x: x2 + (ux >= 0 ? 26 : -26), y: y2 + (uy >= 0 ? 26 : -14),
          t: fl.txt, anchor: 'middle', col: fl.col || COL.azul, size: 22
        });
      }
      defs += String(idx);
    });
    /* puntos con su etiqueta corta */
    (o.puntos || []).forEach(function (p) {
      b += S.circle(X(p.x), Y(p.y), 8, p.col || COL.rojo, '#fff', 2.4);
      if (p.txt) {
        marcas.push({
          x: X(p.x) + (p.dx === undefined ? 0 : p.dx),
          y: Y(p.y) + (p.dy === undefined ? -20 : p.dy),
          t: p.txt, anchor: 'middle', col: p.col || COL.rojo, size: 24
        });
      }
    });

    /* nombres de los ejes, lejos de las marcas numéricas */
    marcas.push({ x: W - mDer + 24, y: ejeX + 8, t: 'x', anchor: 'middle', col: COL.eje, size: 21, inmovil: true });
    marcas.push({ x: ejeY + 22, y: yTop - 6, t: 'y', anchor: 'middle', col: COL.eje, size: 21, inmovil: true });
    marcas.push({ x: ejeY - 14, y: ejeX + 28, t: '0', anchor: 'end', col: COL.gris, size: 17, tick: true });

    var cab = '';
    if (o.titulo) cab += S.txt(W / 2, 44, TP(o.titulo), { size: 24, weight: '700', fill: COL.azulOsc });
    if (o.subtitulo) cab += S.txt(W / 2, 74, TP(o.subtitulo), { size: 19, weight: '700', fill: COL.gris });

    /* Los rótulos importantes (vértices, vectores y nombres de eje) no
       pueden solaparse entre sí ni con las marcas numéricas. Primero se
       aparta el rótulo que estorba y, si aun así choca con una marca
       numérica del eje, se quita esa marca: es solo decoración. */
    function cajaM(m) {
      return cajaRot({ txt: TP(m.t), size: m.size || 17, anchor: m.anchor || 'middle', x: m.x, y: m.y });
    }
    var fijos = marcas.filter(function (m) { return !m.tick; });
    var ticks = marcas.filter(function (m) { return m.tick; });
    fijos.forEach(function (m, i) {
      if (m.inmovil) return;
      var intentos = [[0, 0], [0, -26], [0, 26], [-34, 0], [34, 0],
        [-34, -26], [34, -26], [-34, 26], [34, 26],
        [0, -52], [0, 52], [-64, 0], [64, 0], [-64, -52], [64, 52]];
      var k, j, libre = false, x0 = m.x, y0 = m.y;
      for (k = 0; k < intentos.length; k++) {
        m.x = x0 + intentos[k][0];
        m.y = y0 + intentos[k][1];
        var c0 = cajaM(m);
        if (c0.y0 < yTop + 4 || c0.y1 > yBot - 2 || c0.x0 < mIzq + 2 || c0.x1 > W - mDer - 2) continue;
        libre = true;
        for (j = 0; j < i; j++) {
          if (chocanCajas(cajaM(m), cajaM(fijos[j]), 3)) { libre = false; break; }
        }
        if (libre) break;
      }
      if (!libre) { m.x = x0; m.y = y0; }
    });
    var visibles = fijos.concat(ticks.filter(function (t) {
      var i2;
      for (i2 = 0; i2 < fijos.length; i2++) {
        if (chocanCajas(cajaM(t), cajaM(fijos[i2]), 3)) return false;
      }
      return true;
    }));
    /* dos marcas numéricas nunca chocan entre sí (misma rejilla), pero se
       comprueba por si la escala fuese muy apretada */
    var pintados = [];
    var rot = '';
    visibles.forEach(function (m) {
      var c = cajaM(m), i3, choca = false;
      for (i3 = 0; i3 < pintados.length; i3++) {
        if (chocanCajas(c, pintados[i3], 3)) { choca = true; break; }
      }
      if (choca && m.tick) return;
      pintados.push(c);
      rot += S.txt(m.x, m.y, TP(m.t), {
        size: m.size || 17, weight: '700', fill: m.col || COL.gris, anchor: m.anchor || 'middle'
      });
    });

    var cuerpo = cab + b + rot;
    var medir = S.altoDibujado || function () { return 0; };
    var fondo = medir(cuerpo);
    if (!(fondo > 0)) fondo = yBot;
    var pie = '';
    if (o.pie) {
      var yPie = Math.round(fondo + 40);
      pie += S.txt(W / 2, yPie, TP(o.pie), { size: 20, weight: '700', fill: COL.eje });
      fondo = yPie + 7;
    }
    return S.svgWrap(cuerpo + pie, W, Math.round(fondo + 24), o.label || 'Axes', o.cap);
  }
  function redondea(v) {
    var r = Math.round(v * 1000) / 1000;
    return Math.abs(r - Math.round(r)) < 1e-9 ? Math.round(r) : r;
  }

  /* ==================================================================
     2 · queEs · Qué es un determinante
     ================================================================== */

  /* todas las permutaciones de 0…n−1 (solo se usa con n ≤ 3) */
  function permutaciones(n) {
    var res = [], usados = [];
    function rec(act) {
      if (act.length === n) { res.push(act.slice()); return; }
      for (var j = 0; j < n; j++) {
        if (usados[j]) continue;
        usados[j] = 1; act.push(j); rec(act); act.pop(); usados[j] = 0;
      }
    }
    rec([]);
    return res;
  }
  function signoPerm(p) {
    var s = 1, i, j;
    for (i = 0; i < p.length; i++) for (j = i + 1; j < p.length; j++) if (p[i] > p[j]) s = -s;
    return s;
  }
  /* fichas de los n! sumandos de la definición general */
  function sumandosDef(A) {
    var n = A.f;
    return permutaciones(n).map(function (p) {
      var val = F(1), i, factores = [], nombres = [], indices = [];
      for (i = 0; i < n; i++) {
        val = val.por(A.a[i][p[i]]);
        factores.push(A.a[i][p[i]]);
        nombres.push(aij(i + 1, p[i] + 1));
        indices.push([i, p[i]]);
      }
      var sg = signoPerm(p);
      return {
        perm: p, signo: sg, factores: factores, nombres: nombres, indices: indices,
        valor: val, aporta: sg === 1 ? val : val.opuesto(),
        nombreTxt: nombres.join(' · '),
        cuentaTxt: factores.map(function (f) { return PT(f); }).join(' · ') + ' = ' + NT(val)
      };
    });
  }

  R.queEs = function (node) {
    return S.shell(node, 'What is a determinant',
      'Every <b>square</b> matrix has an associated number, its <b>determinant</b>. ' +
      'Rectangular matrices have no determinant. ' + COMO_MAT + ' ' +
      'Try first with <code>3 1; 2 4</code> and then with <code>1 2 3; 4 5 6</code>, which is not ' +
      'square. Use the <b>highlighted product</b> slider to highlight in the figure the ' +
      'elements of one of the terms of the definition: in each term there is <b>one element from ' +
      'each row and one from each column</b>, and there are as many terms as ways of choosing them, that is, ' +
      'n!.',
      [
        { id: 'txt', label: 'Matrix A', type: 'text', value: '3 1; 2 4', ancho: '18rem' },
        { id: 'k', label: 'Highlighted product', type: 'range', min: 0, max: 6, value: 0 },
        { id: 'sig', label: 'Next product', type: 'button', click: function (ctl) {
          var k = ent(ctl.k && ctl.k.value, 0, 6, 0);
          pon(ctl, { k: (k + 1) % 7 });
        } },
        escenarios([
          { txt: 'order 2', tit: 'Two terms: 2! = 2', set: { txt: '3 1; 2 4', k: 0 } },
          { txt: 'order 3', tit: 'Six terms: 3! = 6', set: { txt: '1 2 3; 4 5 6; 7 8 10', k: 0 } },
          { txt: 'order 1', tit: 'One term: 1! = 1', set: { txt: '-5', k: 0 } },
          { txt: 'non-square 2×3', tit: 'A rectangular matrix has no determinant', set: { txt: '1 2 3; 4 5 6', k: 0 } },
          { txt: 'non-square 3×2', set: { txt: '1 2; 3 4; 5 6', k: 0 } },
          { txt: 'zero determinant', tit: 'The second row is twice the first', set: { txt: '1 2; 2 4', k: 0 } },
          { txt: 'with fractions', set: { txt: '1/2 3; -2 1/4', k: 0 } },
          { txt: 'order 4 (number only)', tit: 'With 4! = 24 terms they are no longer listed', set: { txt: '1 0 2 3; 0 1 4 5; 2 1 0 1; 3 0 1 2', k: 0 } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'your matrix');
        var m = A.f, n = A.c;
        var h = enun('A determinant is a <b>number</b> associated with a <b>square</b> matrix. ' +
          'It is written $|A|$ or $\\det(A)$. It is obtained by adding all the possible products of ' +
          '$n$ elements taking <b>one from each row and one from each column</b>, half of them with their ' +
          'sign and the other half with the opposite sign.');

        if (m !== n) {
          h += figuraUna(A, {
            titulo: 'Matrix of dimension ' + m + ' × ' + n,
            subtitulo: 'is not square: no determinant can be associated with it',
            nombre: 'A', barras: false,
            pie: 'There is no way to take one element from each row and each column',
            label: 'Rectangular matrix, which has no determinant',
            cap: 'The matrix has size $' + S.dimTex(A) + '$, so it is not square.'
          });
          h += S.kvs([
            'dimension ' + K(S.dimTex(A)),
            S.badge('is not square', 'no'),
            S.badge('it has no determinant', 'no')
          ]);
          h += rejilla2([
            tarjeta('Why not?',
              '<p>To form a term you have to choose one element from each row and, at the same time, one ' +
              'from each column. With ' + m + ' rows and ' + n + ' columns that is impossible: there are leftover ' +
              (m > n ? 'rows' : 'columns') + '.</p>'),
            tarjeta('So what can be done?',
              '<p>From a rectangular matrix we can extract <b>minors</b>: determinants of ' +
              'the square submatrices obtained by choosing as many rows as ' +
              'columns. This is what will be used to calculate the rank.</p>')
          ]);
          h += nota('Replace the matrix with a square one, for example <code>3 1; 2 4</code>, ' +
            'and its determinant will appear.');
          return h;
        }

        var D = S.det(A);
        var nf = fact(n);
        var lista = n <= 3 ? sumandosDef(A) : [];
        var k = ent(v.k, 0, 6, 0);
        if (k > lista.length) k = 0;
        var elegido = k > 0 ? lista[k - 1] : null;

        h += figuraUna(A, {
          titulo: 'Determinant of order ' + n,
          subtitulo: elegido
            ? 'term ' + k + ' of ' + lista.length + ': ' + elegido.nombreTxt +
              ' (sign ' + (elegido.signo === 1 ? '+' : '\u2212') + ')'
            : (n === 1 ? 'in order 1 there is only one term, and it has a + sign'
              : (n <= 3 ? 'move the slider to highlight each of the ' + nf + ' terms'
                : 'in order ' + n + ' there are ' + nf + ' terms: too many to list')),
          nombre: 'A', barras: true,
          marcas: elegido ? elegido.indices.map(function (p) {
            return {
              i: p[0], j: p[1],
              col: elegido.signo === 1 ? COL.verde : COL.rojo,
              fondo: elegido.signo === 1 ? 'rgba(46,125,50,.12)' : 'rgba(198,40,40,.12)',
              grosor: 3.4
            };
          }) : [],
          pie: elegido
            ? 'Highlighted term: ' + elegido.nombreTxt + ' = ' + elegido.cuentaTxt
            : 'Value of the determinant: |A| = ' + NT(D),
          label: 'Determinant of order ' + n + ' with the elements of one term highlighted',
          cap: 'Each term takes <b>one element from each row and one from each column</b>: that is why ' +
            'no row or column is ever repeated.'
        });

        h += S.resultado(K('|A| = ' + FT(D)), 'determinant of the matrix of order ' + n);
        h += S.kvs([
          'order ' + K(String(n)),
          S.badge('is square', 'si'),
          'terms: ' + K(n + '! = ' + nf),
          'with a + sign: ' + K(String(nf / 2 >= 1 ? Math.max(1, nf / 2) : 1)),
          cero(D) ? S.badge('zero determinant', 'no') : S.badge('non-zero determinant', 'si')
        ]);

        if (n <= 3) {
          var filas = lista.map(function (t, idx) {
            return {
              clase: (elegido && idx === k - 1) ? 'ap-hi' : '',
              celdas: [
                String(idx + 1),
                K(t.nombres.map(function (s, q) { return aijTex(q + 1, t.perm[q] + 1); }).join(' \\cdot ')),
                t.signo === 1 ? S.badge('+', 'si') : S.badge('\u2212', 'no'),
                esc(t.cuentaTxt),
                K(FT(t.aporta))
              ]
            };
          });
          h += S.tabla(['#', 'Product', 'Sign', 'Calculation', 'Adds'], filas, { thPrimera: false });

          /* suma llana con los signos bien espaciados: a11·a22 - a12·a21 */
          var listaTxt = lista.map(function (t, idx) {
            if (idx === 0) return (t.signo === 1 ? '' : '\u2212 ') + t.nombreTxt;
            return (t.signo === 1 ? ' + ' : ' \u2212 ') + t.nombreTxt;
          });
          h += S.expr('Expanded definition for order ' + n,
            '|A| = ' + lista.map(function (t, idx) {
              var s = t.nombres.map(function (s2, q) { return aijTex(q + 1, t.perm[q] + 1); }).join(' \\cdot ');
              if (idx === 0) return (t.signo === 1 ? '' : '-') + s;
              return (t.signo === 1 ? ' + ' : ' - ') + s;
            }).join(''));
          h += S.expr('With the numbers from your matrix',
            '|A| = ' + S.sumandosTex(lista.map(function (t) { return FT(t.aporta); })) +
            ' = ' + FT(D));
          h += nota(n === 1
            ? 'In order 1 there is <b>a single term</b> (' + K('1! = 1') + '), and it has a ' +
              '<b>+</b> sign: there is nothing to split between the two signs. In plain text: ' +
              esc(listaTxt.join('')) + '.'
            : nf === 2 ? 'Of the 2 terms, one carries a + sign and the other a \u2212 sign. In plain text: ' +
              esc(listaTxt.join('')) + '.'
            : 'The ' + nf + ' terms split half and half: ' + numCom(nf / 2) +
              ' carry a + sign and ' + numCom(nf / 2) + ' carry a − sign. In plain text: ' +
              esc(listaTxt.join('')) + '.');
        } else {
          h += rejilla2([
            tarjeta('Why are they not listed?',
              '<p>In order ' + n + ' there would be $' + n + '! = ' + nf + '$ terms of ' + n +
              ' factors each. The definition is still valid, but to calculate them we use ' +
              'the <b>cofactors</b> or the method of <b>creating zeros</b>.</p>'),
            tarjeta('How many terms there are',
              S.expr('', n + '! = ' + nf, false) +
              '<p>Of these, ' + numCom(nf / 2) + ' carry a + sign and ' + numCom(nf / 2) +
              ' carry a − sign.</p>')
          ]);
        }

        h += rejilla2([
          tarjeta('Notation',
            '<p>The determinant is written with <b>vertical bars</b>:</p>' +
            S.expr('', '|A| = ' + S.detTex(A) + ' = ' + FT(D), false)),
          tarjeta('Careful',
            '<p>Those bars <b>are not an absolute value</b>. A determinant can be negative: ' +
            'here it is $' + FT(D) + '$.</p>')
        ]);
        return h;
      }));
  };

  /* ==================================================================
     3 · orden1 · Determinante de orden 1
     ================================================================== */
  R.orden1 = function (node) {
    return S.shell(node, 'Determinant of order 1',
      'A matrix of order 1 has a single element, $A = (a)$, and its determinant is ' +
      'exactly that number: $|A| = a$. Move the slider to change $a$, or choose the mode ' +
      '<i>I type it myself</i> and enter the value. ' + COMO_NUM + ' For example <code>-5</code>, ' +
      '<code>0.5</code> or <code>3/4</code>. Pay attention to the warning: these bars <b>are not an ' +
      'absolute value</b>.',
      [
        { id: 'modo', label: 'Value of a', type: 'select', value: 'desl', options: [
          { value: 'desl', label: 'with the slider' },
          { value: 'escrito', label: 'I type it myself' }
        ] },
        { id: 'a', label: 'a', type: 'range', min: -9, max: 9, value: -5 },
        { id: 'av', label: 'a (typed)', type: 'text', value: '3/4', ancho: '8rem' },
        escenarios([
          { txt: 'a = −5', tit: 'The most confusing case', set: { modo: 'desl', a: -5 } },
          { txt: 'a = 5', set: { modo: 'desl', a: 5 } },
          { txt: 'a = 0', tit: 'Zero determinant', set: { modo: 'desl', a: 0 } },
          { txt: 'a = 1', tit: 'Identity of order 1', set: { modo: 'desl', a: 1 } },
          { txt: 'a = −1', set: { modo: 'desl', a: -1 } },
          { txt: 'a = 3/4', tit: 'It also works with fractions', set: { modo: 'escrito', av: '3/4' } },
          { txt: 'a = −0.5', set: { modo: 'escrito', av: '-0.5' } }
        ])
      ],
      guarda(function (v) {
        var a = v.modo === 'escrito' ? leeNum(v.av, 'the value of a') : F(ent(v.a, -9, 9, 0));
        var av = NT(a);
        var absA = NT(abs(a));

        var h = enun('If $A = (a)$ is a matrix of order 1, its determinant is ' +
          '$|A| = \\det(A) = a$. There is nothing to multiply or subtract: the determinant ' +
          '<b>is</b> the number itself.');

        /* figura hecha a mano: el determinante grande y la comparación */
        var W = 760;
        var bx = 210, by = 140, bw = 170, bh = 108;
        var b = '';
        b += S.txt(W / 2, 44, TP('Determinant of order 1'),
          { size: 24, weight: '700', fill: COL.azulOsc });
        b += S.txt(W / 2, 82, TP('the bars are those of a determinant, not those of the absolute value'),
          { size: 19, weight: '700', fill: COL.gris });
        b += S.rect(bx, by, bw, bh, '#fff', '#e3e9ef', { r: 10, sw: 1.4 });
        b += S.line(bx - 16, by - 8, bx - 16, by + bh + 8, COL.azulOsc, 5);
        b += S.line(bx + bw + 16, by - 8, bx + bw + 16, by + bh + 8, COL.azulOsc, 5);
        b += S.txt(bx + bw / 2, by + bh / 2 + 14, TP(av),
          { size: 40, weight: '700', fill: COL.texto });
        b += S.txt(bx + bw + 66, by + bh / 2 + 12, '=', { size: 34, weight: '700', fill: COL.eje });
        b += S.txt(bx + bw + 158, by + bh / 2 + 14, TP(av),
          { size: 40, weight: '700', fill: cero(a) ? COL.gris : (neg(a) ? COL.rojo : COL.verde) });
        b += S.txt(bx - 24, by - 26, TP('A = ( ' + av + ' )'),
          { size: 21, weight: '700', fill: COL.azulOsc, anchor: 'start' });

        var y1 = by + bh + 84, y2 = y1 + 58;
        b += S.rect(72, y1 - 36, W - 144, 46, 'rgba(46,125,50,.10)', COL.verde, { r: 8, sw: 1.6 });
        b += S.txt(96, y1 - 4, TP('as a DETERMINANT:   | ' + av + ' | = ' + av),
          { size: 22, weight: '700', fill: COL.verde, anchor: 'start' });
        b += S.rect(72, y2 - 36, W - 144, 46, 'rgba(198,40,40,.10)', COL.rojo, { r: 8, sw: 1.6 });
        b += S.txt(96, y2 - 4, TP('as ABSOLUTE VALUE:   | ' + av + ' | = ' + absA),
          { size: 22, weight: '700', fill: COL.rojo, anchor: 'start' });
        b += S.txt(W / 2, y2 + 56,
          TP(neg(a)
            ? 'With a = ' + av + ' the two results are different: ' + av + ' and ' + absA
            : 'With a = ' + av + ' they coincide by chance, but they don\'t mean the same thing'),
          { size: 20, weight: '700', fill: COL.eje });
        var fondo = (S.altoDibujado || function () { return y2 + 60; })(b);
        h += S.svgWrap(b, W, Math.round(fondo + 24),
          'Determinant of order 1 compared with absolute value',
          'The same symbol, two different meanings: here the bars mean determinant.');

        h += S.resultado(K('|A| = ' + FT(a)), 'determinant of the matrix of order 1');
        h += S.kvs([
          'order ' + K('1'),
          'as a determinant: ' + K('|' + FT(a) + '| = ' + FT(a)),
          'as an absolute value: ' + K('|' + FT(a) + '| = ' + FT(abs(a))),
          cero(a) ? S.badge('zero determinant', 'no') : S.badge('non-zero determinant', 'si')
        ]);

        h += S.tabla(['It is written', 'As a determinant it is', 'As an absolute value it is'], [
          [K('|-5|'), K('-5'), K('5')],
          [K('|0|'), K('0'), K('0')],
          [K('|7|'), K('7'), K('7')],
          [K('|' + FT(a) + '|'), K(FT(a)), K(FT(abs(a)))]
        ].filter(function (fila, i, todas) {
          return todas.findIndex(function (f) { return f[0] === fila[0]; }) === i;
        }), { thPrimera: true });

        h += rejilla2([
          tarjeta('How to tell them apart',
            '<p>The <b>context</b> tells you: if inside the bars there is a <b>matrix</b> ' +
            '(or the name of a matrix), they are determinant bars; if there is a <b>number or a ' +
            'numerical expression</b>, they are absolute value bars.</p>' +
            '<p>To avoid doubt, you can write $\\det(A)$ instead of $|A|$.</p>', 'ap-card-ok'),
          tarjeta('Typical mistake',
            '<p>Writing $\\begin{vmatrix} -5 \\end{vmatrix} = 5$. <b>False.</b> The determinant ' +
            'of the matrix of order 1 formed by $-5$ is $-5$: determinants can be ' +
            'negative.</p>')
        ]);
        h += nota('This case may seem trivial, but it is the basis of the definition: the ' +
          'determinant of order $n$ will eventually be reduced, step by step, to determinants of ' +
          'order 1.');
        return h;
      }));
  };

  /* ==================================================================
     4 · orden2 · Determinante de orden 2
     ================================================================== */
  R.orden2 = function (node) {
    return S.shell(node, 'Determinant of order 2',
      'The determinant of order 2 is the product of the <b>main diagonal</b> minus the ' +
      'product of the <b>secondary diagonal</b>: $|A| = a_{11}a_{22} - a_{12}a_{21}$. ' +
      COMO_MAT + ' Write a 2×2 matrix here, for example <code>3 1; 2 4</code>. ' +
      'In <i>area</i> mode the determinant is interpreted as the <b>signed area</b> of the ' +
      'parallelogram formed by the two row vectors $F_1 = (a_{11}, a_{12})$ and ' +
      '$F_2 = (a_{21}, a_{22})$.',
      [
        { id: 'txt', label: 'Matrix A (2×2)', type: 'text', value: '3 1; 2 4', ancho: '16rem' },
        { id: 'modo', label: 'Mode', type: 'select', value: 'diag', options: [
          { value: 'diag', label: 'diagonals' },
          { value: 'area', label: 'area of the parallelogram' }
        ] },
        { id: 'azar', label: 'Random matrix', type: 'button', click: function (ctl) {
          pon(ctl, { txt: S.matTxt(S.matAleatoria(2, 2, { min: -5, max: 6 })) });
        } },
        escenarios([
          { txt: 'basic example', tit: '3·4 − 1·2 = 10', set: { txt: '3 1; 2 4', modo: 'diag' } },
          { txt: 'negative determinant', set: { txt: '1 4; 3 2', modo: 'diag' } },
          { txt: 'zero determinant', tit: 'Proportional rows', set: { txt: '2 3; 4 6', modo: 'diag' } },
          { txt: 'with negative numbers', set: { txt: '-2 5; 3 -4', modo: 'diag' } },
          { txt: 'with fractions', set: { txt: '1/2 3; -2 1/4', modo: 'diag' } },
          { txt: 'area: base and height', tit: 'A 4 by 3 rectangle', set: { txt: '4 0; 0 3', modo: 'area' } },
          { txt: 'area with a negative sign', tit: 'The two vectors in reverse order', set: { txt: '0 3; 4 0', modo: 'area' } },
          { txt: 'zero area: aligned vectors', set: { txt: '2 1; 4 2', modo: 'area' } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'your matrix', { orden: 2, max: 2 });
        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var pp = a.por(d), ps = b.por(c);
        var D = S.det(A);

        var h = enun('In order 2 the determinant is the difference of two products: the one on the ' +
          '<b>main diagonal</b> (from top left to bottom right) minus the one ' +
          'on the <b>secondary diagonal</b>.');

        /* --- figura de las dos diagonales --- */
        var lineas = [
          { txt: 'main diagonal (green):  ' + aij(1, 1) + ' \u00b7 ' + aij(2, 2) + ' = ' +
              PT(a) + ' \u00b7 ' + PT(d) + ' = ' + NT(pp), col: COL.verde },
          { txt: 'secondary diagonal (red):  ' + aij(1, 2) + ' \u00b7 ' + aij(2, 1) + ' = ' +
              PT(b) + ' \u00b7 ' + PT(c) + ' = ' + NT(ps), col: COL.rojo },
          { txt: '|A| = ' + NT(pp) + ' \u2212 ' + PT(ps) + ' = ' + NT(D), col: COL.azulOsc, size: 22 }
        ];
        h += figuraUna(A, {
          titulo: 'The two diagonals of a determinant of order 2',
          subtitulo: 'we multiply each diagonal and subtract the two products',
          nombre: 'A', barras: true, cw: 132, ch: 96,
          lineas: lineas,
          dibujo: function (g) {
            var s = '';
            var dx = g.cw * 0.30, dy = g.ch * 0.30;
            s += S.line(g.X(0) - dx, g.Y(0) - dy, g.X(1) + dx, g.Y(1) + dy, COL.verde, 6);
            s += S.line(g.X(1) + dx, g.Y(0) - dy, g.X(0) - dx, g.Y(1) + dy, COL.rojo, 6);
            s += S.rect(g.x0 + 6, g.y0 + 6, g.cw - 12, g.ch - 12, 'rgba(46,125,50,.10)', 'none', { r: 8 });
            s += S.rect(g.x0 + g.cw + 6, g.y0 + g.ch + 6, g.cw - 12, g.ch - 12, 'rgba(46,125,50,.10)', 'none', { r: 8 });
            s += S.rect(g.x0 + g.cw + 6, g.y0 + 6, g.cw - 12, g.ch - 12, 'rgba(198,40,40,.10)', 'none', { r: 8 });
            s += S.rect(g.x0 + 6, g.y0 + g.ch + 6, g.cw - 12, g.ch - 12, 'rgba(198,40,40,.10)', 'none', { r: 8 });
            return s;
          },
          label: 'Determinant of order 2 with its two diagonals highlighted',
          cap: 'In green, the main diagonal; in red, the secondary one. The determinant is the ' +
            'difference of their products.'
        });

        h += S.resultado(K('|A| = ' + FT(D)), 'determinant of order 2');
        h += S.expr('Rule for order 2',
          '|A| = ' + S.detTex(A) + ' = ' + aijTex(1, 1) + aijTex(2, 2) + ' - ' +
          aijTex(1, 2) + aijTex(2, 1) + ' = ' +
          S.parNegTex(FT(a)) + ' \\cdot ' + S.parNegTex(FT(d)) + ' - ' +
          S.parNegTex(FT(b)) + ' \\cdot ' + S.parNegTex(FT(c)) + ' = ' +
          FT(pp) + ' - ' + S.parNegTex(FT(ps)) + ' = ' + FT(D));

        h += S.tabla(['Step', 'What do we do?', 'Result'], [
          [S.paso(1, 'Main diagonal'), K(aijTex(1, 1) + ' \\cdot ' + aijTex(2, 2)), K(FT(pp))],
          [S.paso(2, 'Secondary diagonal'), K(aijTex(1, 2) + ' \\cdot ' + aijTex(2, 1)), K(FT(ps))],
          [S.paso(3, 'Subtract'), K(FT(pp) + ' - ' + S.parNegTex(FT(ps))), K(FT(D))]
        ], { thPrimera: false });

        /* --- modo área --- */
        if (v.modo === 'area') {
          var ux = a.val(), uy = b.val(), vx = c.val(), vy = d.val();
          var xs = [0, ux, vx, ux + vx], ys = [0, uy, vy, uy + vy];
          var xmin = Math.min.apply(Math, xs), xmax = Math.max.apply(Math, xs);
          var ymin = Math.min.apply(Math, ys), ymax = Math.max.apply(Math, ys);
          var mx = Math.max(1, (xmax - xmin) * 0.22), my = Math.max(1, (ymax - ymin) * 0.22);
          h += figEjes({
            xmin: xmin - mx, xmax: xmax + mx, ymin: ymin - my, ymax: ymax + my,
            titulo: 'Determinant as a signed area',
            subtitulo: 'parallelogram formed by the two row vectors',
            poligonos: cero(D) ? [] : [{
              pts: [[0, 0], [ux, uy], [ux + vx, uy + vy], [vx, vy]],
              fill: neg(D) ? 'rgba(198,40,40,.16)' : 'rgba(46,125,50,.16)',
              stroke: neg(D) ? COL.rojo : COL.verde, sw: 3
            }],
            flechas: [
              { a: [0, 0], b: [ux, uy], col: COL.azul, txt: 'F' + sub(1) },
              { a: [0, 0], b: [vx, vy], col: COL.naranja, txt: 'F' + sub(2) }
            ],
            pie: cero(D)
              ? 'Area 0: the two row vectors are aligned and do not form a parallelogram'
              : 'Area = |' + NT(D) + '| = ' + NT(abs(D)) + '   The sign of the determinant is ' +
                (neg(D) ? 'negative' : 'positive') + ')',
            label: 'Parallelogram formed by the two row vectors of the matrix',
            cap: 'The absolute value of the determinant is the <b>area</b> of the parallelogram; the sign ' +
              'indicates the <b>order</b> in which the two vectors are traversed.'
          });
          h += rejilla3([
            tarjeta('Row vectors',
              S.expr('', 'F_1 = (' + FT(a) + ',\\ ' + FT(b) + ')', false) +
              S.expr('', 'F_2 = (' + FT(c) + ',\\ ' + FT(d) + ')', false)),
            tarjeta('Signed area', S.expr('', '|A| = ' + FT(D), false) +
              '<p>' + (neg(D) ? 'Negative: going from $F_1$ to $F_2$ you turn clockwise.'
                : (cero(D) ? 'Zero: the two vectors lie on the same line.'
                  : 'Positive: going from $F_1$ to $F_2$ you turn counterclockwise.')) + '</p>'),
            tarjeta('The actual area', S.expr('', '\\text{area} = |\\,|A|\\,| = ' + FT(abs(D)), false) +
              '<p>The area is never negative: we take the absolute value of the determinant.</p>')
          ]);
          h += nota('If you swap the two rows, the parallelogram is the same but the ' +
            'determinant <b>changes sign</b>: the area does not change, the orientation does.');
        } else {
          h += nota('Change the mode to <i>area of the parallelogram</i> to see what this number means ' +
            'geometrically.');
        }

        h += rejilla2([
          tarjeta('What the sign says',
            '<p>' + (cero(D)
              ? 'Here $|A| = 0$: the two rows are proportional (or one of them is zero) and the matrix ' +
                '<b>has no inverse</b>.'
              : 'Here $|A| = ' + FT(D) + ' \\neq 0$, so the matrix <b>does have an inverse</b>.') + '</p>'),
          tarjeta('Typical mistake',
            '<p>Subtracting the other way round: $a_{12}a_{21} - a_{11}a_{22}$. This gives the <b>opposite</b>, ' +
            '$' + FT(D.opuesto()) + '$ instead of $' + FT(D) + '$. The main diagonal goes first.</p>')
        ]);
        return h;
      }));
  };

  /* ==================================================================
     5 · sarrus · Regla de Sarrus
     ================================================================== */
  R.sarrus = function (node) {
    return S.shell(node, 'Sarrus\' rule',
      'Sarrus\' rule calculates a determinant of <b>order 3</b> (and only of order 3) with six ' +
      'products: those of the three <b>descending</b> diagonals with a + sign and those of the three ' +
      '<b>ascending</b> ones with a − sign. ' + COMO_MAT + ' Here we need a 3×3 matrix, for ' +
      'example <code>1 2 3; 4 5 6; 7 8 10</code>. In the figure, the first two ' +
      'columns are repeated on the right so that the six diagonals look straight. With the <b>Next diagonal</b> button ' +
      'you go through all six one by one.',
      [
        { id: 'txt', label: 'Matrix A (3×3)', type: 'text', value: '1 2 3; 4 5 6; 7 8 10', ancho: '20rem' },
        { id: 'd', label: 'Diagonal (0 = all)', type: 'range', min: 0, max: 6, value: 0 },
        { id: 'sig', label: 'Next diagonal', type: 'button', click: function (ctl) {
          var k = ent(ctl.d && ctl.d.value, 0, 6, 0);
          pon(ctl, { d: (k + 1) % 7 });
        } },
        { id: 'azar', label: 'Random matrix', type: 'button', click: function (ctl) {
          pon(ctl, { txt: S.matTxt(S.matAleatoria(3, 3, { min: -4, max: 6 })), d: 0 });
        } },
        escenarios([
          { txt: 'classic example', tit: 'Determinant equal to −3', set: { txt: '1 2 3; 4 5 6; 7 8 10', d: 0 } },
          { txt: 'with negative numbers', set: { txt: '-1 2 0; 3 -4 5; 0 1 -2', d: 0 } },
          { txt: 'zero determinant', tit: 'The third row is the sum of the other two', set: { txt: '1 2 3; 4 5 6; 5 7 9', d: 0 } },
          { txt: 'upper triangular', tit: 'Product of the main diagonal', set: { txt: '2 5 1; 0 3 4; 0 0 -1', d: 0 } },
          { txt: 'identity matrix', set: { txt: '1 0 0; 0 1 0; 0 0 1', d: 0 } },
          { txt: 'with fractions', set: { txt: '1/2 1 0; 2 1/3 1; 0 1 2', d: 0 } },
          { txt: 'step by step: 1st diagonal', tit: 'Start going through the six diagonals', set: { txt: '1 2 3; 4 5 6; 7 8 10', d: 1 } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'your matrix', { orden: 3, max: 3 });
        var Rs = S.sarrus(A);
        var d = ent(v.d, 0, 6, 0);
        /* 1..3 -> descendentes (positivas); 4..6 -> ascendentes (negativas) */
        var sel = null;
        if (d >= 1 && d <= 3) sel = { tipo: 'pos', t: d - 1, term: Rs.positivos[d - 1] };
        else if (d >= 4 && d <= 6) sel = { tipo: 'neg', t: d - 4, term: Rs.negativos[d - 4] };

        var h = enun('The first two columns are copied next to the matrix. The three ' +
          '<b>descending</b> diagonals (green) are added; the three <b>ascending</b> ones (red) ' +
          'are subtracted. In total, six products of three factors.');

        var lineas = [];
        Rs.positivos.forEach(function (t, i) {
          lineas.push({
            txt: (i + 1) + ')  descending:  ' + nombresTxt(t) + ' = ' + t.txt,
            col: (sel && sel.tipo === 'pos' && sel.t === i) ? COL.azulOsc : COL.verde
          });
        });
        Rs.negativos.forEach(function (t, i) {
          lineas.push({
            txt: (i + 4) + ')  ascending:  ' + nombresTxt(t) + ' = ' + t.txt,
            col: (sel && sel.tipo === 'neg' && sel.t === i) ? COL.azulOsc : COL.rojo
          });
        });
        lineas.push({
          txt: 'added: ' + S.sumandosTxt(Rs.positivos.map(function (t) { return NT(t.valor); })) +
            ' = ' + NT(Rs.sumaPositivos), col: COL.verde, size: 21
        });
        lineas.push({
          txt: 'subtracted: ' + S.sumandosTxt(Rs.negativos.map(function (t) { return NT(t.valor); })) +
            ' = ' + NT(Rs.sumaNegativos), col: COL.rojo, size: 21
        });
        lineas.push({
          txt: '|A| = ' + NT(Rs.sumaPositivos) + ' \u2212 ' + PT(Rs.sumaNegativos) +
            ' = ' + NT(Rs.total), col: COL.azulOsc, size: 22
        });

        h += figuraDet([{
          f: 3, c: 5,
          celda: function (i, j) { return NT(A.a[i][j % 3]); },
          /* Las dos columnas repetidas se distinguen por el color del texto,
             pero con contraste suficiente para leerlas sobre el blanco: el
             gris claro de antes se perdía debajo de las diagonales. */
          colorCelda: function (i, j) { return j >= 3 ? COL.eje : COL.texto; },
          colHi: [3, 4],
          nombre: 'A with columns C1 and C2 repeated', rot: false, barras: true
        }], {
          titulo: 'Sarrus\' rule',
          subtitulo: sel
            ? 'diagonal ' + d + ' of 6: ' + (sel.tipo === 'pos' ? 'descending (add)' : 'ascending (subtract)')
            : 'three descending diagonals in green (+) and three ascending diagonals in red (−)',
          cw: 112, ch: 90, izq: 104,
          lineas: lineas,
          dibujo: function (g) {
            var s = '', t;
            for (t = 0; t < 3; t++) {
              var apagada = sel !== null && !(sel.tipo === 'pos' && sel.t === t);
              s += diagonal(g, t, 1, apagada, t + 1);
            }
            for (t = 0; t < 3; t++) {
              var apagada2 = sel !== null && !(sel.tipo === 'neg' && sel.t === t);
              s += diagonal(g, t, -1, apagada2, t + 4);
            }
            return s;
          },
          pie: 'Determinant: |A| = ' + NT(Rs.total),
          label: 'Sarrus diagram with the six diagonals and their products',
          cap: 'The green diagonals go down from left to right and carry a $+$ sign; the red ones ' +
            'go up and carry a $-$ sign.'
        });

        h += S.resultado(K('|A| = ' + FT(Rs.total)), 'determinant of order 3 by Sarrus\' rule');

        var filas = [];
        Rs.positivos.forEach(function (t, i) {
          filas.push({
            clase: (sel && sel.tipo === 'pos' && sel.t === i) ? 'ap-hi' : '',
            celdas: [String(i + 1), S.badge('+', 'si'), K(nombresTex(t)), esc(t.txt), K(FT(t.valor))]
          });
        });
        Rs.negativos.forEach(function (t, i) {
          filas.push({
            clase: (sel && sel.tipo === 'neg' && sel.t === i) ? 'ap-hi' : '',
            celdas: [String(i + 4), S.badge('\u2212', 'no'), K(nombresTex(t)), esc(t.txt), K(FT(t.valor.opuesto()))]
          });
        });
        h += S.tabla(['#', 'Sign', 'Product', 'Calculation', 'Adds'], filas, { thPrimera: false });

        h += S.expr('Sarrus\' formula',
          '|A| = ' + Rs.positivos.map(function (t) { return nombresTex(t); }).join(' + ') +
          ' - ' + Rs.negativos.map(function (t) { return nombresTex(t); }).join(' - '));
        h += S.expr('With the numbers from your matrix',
          '|A| = ' + S.sumandosTex(Rs.positivos.map(function (t) { return FT(t.valor); })) +
          ' - \\left(' + S.sumandosTex(Rs.negativos.map(function (t) { return FT(t.valor); })) +
          '\\right) = ' + FT(Rs.sumaPositivos) + ' - ' + S.parNegTex(FT(Rs.sumaNegativos)) +
          ' = ' + FT(Rs.total));

        if (sel) {
          h += S.paso(d, '<b>Diagonal ' + d + '</b> (' +
            (sel.tipo === 'pos' ? 'descending, + sign' : 'ascending, − sign') + '): ' +
            K(nombresTex(sel.term)) + ' = ' + esc(sel.term.txt) + ', contributes ' +
            K(FT(sel.tipo === 'pos' ? sel.term.valor : sel.term.valor.opuesto())) + '.',
            sel.tipo === 'pos' ? 'ap-ok' : 'ap-ko');
          h += nota('Click <b>Next diagonal</b> again to move on to the ' +
            (d === 6 ? 'view with all six at once' : 'diagonal ' + (d + 1)) + '.');
        } else {
          h += nota('Press <b>Next diagonal</b> to go through the six diagonals one ' +
            'by one and see where each product comes from.');
        }

        var a = A.a, pn = function (x) { return S.parNegTex(FT(x)); };
        var menor = function (f1, c1, f2, c2) { return a[f1][c1].por(a[f2][c2]).menos(a[f1][c2].por(a[f2][c1])); };
        var menorTex = function (f1, c1, f2, c2) {
          return '\\begin{vmatrix}' + FT(a[f1][c1]) + ' & ' + FT(a[f1][c2]) + ' \\\\ ' +
            FT(a[f2][c1]) + ' & ' + FT(a[f2][c2]) + '\\end{vmatrix}';
        };
        h += tarjeta('Check by another route', '<p>Expanding along the first row (you will see it in section 2.7): each element of row 1 ' +
            'is multiplied by the 2×2 determinant left after crossing out its row and its column, ' +
            'with the signs +, −, +.</p>' +
          S.expr('', '\\begin{aligned}|A| &= ' + pn(a[0][0]) + ' \\cdot ' + menorTex(1, 1, 2, 2) +
            ' \\\\ &\\quad - ' + pn(a[0][1]) + ' \\cdot ' + menorTex(1, 0, 2, 2) +
            ' \\\\ &\\quad + ' + pn(a[0][2]) + ' \\cdot ' + menorTex(1, 0, 2, 1) +
            ' \\\\ &= ' + pn(a[0][0]) + ' \\cdot ' + pn(menor(1, 1, 2, 2)) + ' - ' +
            pn(a[0][1]) + ' \\cdot ' + pn(menor(1, 0, 2, 2)) + ' + ' + pn(a[0][2]) + ' \\cdot ' +
            pn(menor(1, 0, 2, 1)) + ' \\\\ &= ' + FT(S.det(A)) + '\\end{aligned}')
            .replace('class="eq-expr"', 'class="eq-expr eq-expr-sm"') +
          '<p>The result matches the one given by Sarrus\' rule.</p>', 'ap-card-ok');
        h += tarjeta('Important warning',
          '<p>Sarrus\' rule <b>is only valid for order 3</b>. There is no “Sarrus rule of ' +
          'order 4”: from there on you must expand by cofactors or create zeros.</p>');
        return h;
      }));
  };

  /* nombres del término de Sarrus en texto llano y en TeX, base 1 */
  function nombresTxt(t) {
    return t.indices1.map(function (p) { return aij(p[0], p[1]); }).join(' \u00b7 ');
  }
  function nombresTex(t) {
    return t.indices1.map(function (p) { return aijTex(p[0], p[1]); }).join(' \\cdot ');
  }
  /* una diagonal del esquema de Sarrus sobre la rejilla 3×5.
     sentido = 1 descendente (fila 0 -> fila 2), −1 ascendente. */
  function diagonal(g, t, sentido, apagada, num) {
    var col = sentido === 1 ? COL.verde : COL.rojo;
    var x1, y1, x2, y2;
    if (sentido === 1) {
      x1 = g.X(t); y1 = g.Y(0); x2 = g.X(t + 2); y2 = g.Y(2);
    } else {
      x1 = g.X(t); y1 = g.Y(2); x2 = g.X(t + 2); y2 = g.Y(0);
    }
    var dx = (x2 - x1) / 2, dy = (y2 - y1) / 2;
    var ex = x1 - dx * 0.30, ey = y1 - dy * 0.30;
    var fx = x2 + dx * 0.42, fy = y2 + dy * 0.42;
    var s = S.line(ex, ey, fx, fy, col, apagada ? 3 : 7);
    if (apagada) s = S.line(ex, ey, fx, fy, col, 3, '8 8');
    s += S.circle(fx + 14, fy + (sentido === 1 ? 16 : -16), 17, apagada ? '#eceff1' : col, '#fff', 2.5);
    s += S.txt(fx + 14, fy + (sentido === 1 ? 22 : -10), String(num),
      { size: 19, weight: '700', fill: apagada ? COL.gris : '#ffffff' });
    return s;
  }

  /* ==================================================================
     6 · ecuacionDet · La incógnita dentro del determinante
     ================================================================== */

  /* texto llano de un polinomio del núcleo */
  function polTxt(p, letra) { return TP(S.pTex(p, letra)); }
  /* aproximación decimal con coma, para las raíces irracionales */
  function dec(x) {
    if (!isFinite(x)) return '\u2014';
    var t = (Math.round(x * 1000) / 1000).toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
    return t.replace(/^-/, '\u2212');
  }

  /* (x − r) con la raíz exacta en radicales */
  function factorRaiz(letra, z) {
    var rad = (Math.abs(z.q) === 1 ? '' : Math.abs(z.q)) + '\\sqrt{' + z.r + '}';
    if (z.p === 0) {
      return '\\left(' + letra + (z.q > 0 ? ' - ' : ' + ') +
        (z.s === 1 ? rad : '\\dfrac{' + rad + '}{' + z.s + '}') + '\\right)';
    }
    return '\\left(' + letra + ' - ' +
      (z.s === 1 ? '\\left(' + z.tex() + '\\right)' : z.tex()) + '\\right)';
  }
  /* factorización con los factores irracionales desarrollados */
  function facRadicales(fac, irr, letra) {
    var base = S.factorizaTexPol({ k: fac.k, xk: fac.xk, lineales: fac.lineales, cuads: [] }, letra);
    if (!fac.xk && !fac.lineales.length) base = base.slice(0, -1);
    return base + irr.map(function (r) { return factorRaiz(letra, r.raiz); }).join('');
  }

  R.ecuacionDet = function (node) {
    return S.shell(node, 'Equations with the unknown inside a determinant',
      'Write a <b>square matrix of order 2 or 3</b> whose entries may contain the ' +
      'unknown. Rows are separated with <code>;</code> and elements with spaces, as ' +
      'usual; each element may be a polynomial in the chosen letter: <code>x</code>, ' +
      '<code>x-1</code>, <code>2x+3</code>, <code>x^2</code>, as well as integers, decimals ' +
      'and fractions. An example you can copy: <code>x 2; 8 x</code>. Choose which number ' +
      'the determinant is set equal to (usually <code>0</code>) and the applet expands the polynomial, ' +
      'solves it and checks each solution by substituting it in the matrix.',
      [
        { id: 'txt', label: 'Matrix with an unknown', type: 'text', value: 'x 2; 8 x', ancho: '20rem' },
        { id: 'letra', label: 'Unknown', type: 'select', value: 'x', options: [
          { value: 'x', label: 'x' }, { value: 'k', label: 'k' }, { value: 'm', label: 'm' }
        ] },
        { id: 'val', label: 'The determinant equals', type: 'text', value: '0', ancho: '7rem' },
        escenarios([
          { txt: 'x² − 16 = 0', tit: 'Two integer solutions', set: { txt: 'x 2; 8 x', letra: 'x', val: '0' } },
          { txt: 'first-degree equation', tit: 'The determinant is linear in x', set: { txt: 'x 1; 3 2', letra: 'x', val: '0' } },
          { txt: 'set equal to a number', tit: 'It is not always set equal to zero', set: { txt: 'x 1; 3 2', letra: 'x', val: '5' } },
          { txt: '3×3 with x on the diagonal', set: { txt: 'x 1 1; 1 x 1; 1 1 x', letra: 'x', val: '0' } },
          { txt: '3×3, repeated solution', set: { txt: '1 1 1; 1 x 1; 1 1 x', letra: 'x', val: '0' } },
          { txt: 'parameter k', tit: 'The same technique with another letter', set: { txt: 'k-1 2; 3 k', letra: 'k', val: '0' } },
          { txt: 'no rational solution', tit: 'The roots are not rational numbers', set: { txt: 'x 1; 1 x', letra: 'x', val: '2' } },
          { txt: 'always true', tit: 'The determinant does not depend on x', set: { txt: 'x x; 1 1', letra: 'x', val: '0' } }
        ])
      ],
      guarda(function (v) {
        var letra = String(v.letra || 'x').toLowerCase();
        var t = String(v.txt === undefined ? '' : v.txt).trim();
        if (t === '') {
          throw Error('The matrix is missing. Write a square matrix of order 2 or 3 with the ' +
            'unknown inside, for example ' + letra + ' 2; 8 ' + letra + '.');
        }
        var Q = S.parseMatParam(t, letra);
        if (Q.f !== Q.c) {
          throw Error('Only square matrices have a determinant, and this one is ' +
            Q.f + '×' + Q.c + '. Write, for example, ' + letra + ' 2; 8 ' + letra + '.');
        }
        if (Q.f < 2 || Q.f > 3) {
          throw Error('This applet works with matrices of order 2 or 3, and you have written ' +
            'one of order ' + Q.f + '. Write, for example, ' + letra + ' 1 1; 1 ' + letra +
            ' 1; 1 1 ' + letra + '.');
        }
        var b = leeNum(v.val, 'the value the determinant is set equal to');
        var info = S.polDeMatriz(Q, letra);
        var pol = info.pol;
        var q = S.pResta(pol, S.pDe([b]));
        var grado = S.pGrado(q);
        var n = Q.f;

        var h = enun('When there is an unknown inside a determinant, the determinant is no longer ' +
          'just a number: it becomes a <b>polynomial</b>. The equation is solved in two ' +
          'stages: first you <b>expand</b> the determinant, and then you solve the ' +
          'resulting polynomial equation.');

        h += figuraDet([{
          f: n, c: n,
          celda: function (i, j) { return polTxt(Q.A[i][j], letra); },
          nombre: 'A(' + letra + ')', rot: true, barras: true
        }], {
          titulo: 'Determinant with the unknown ' + letra + ' inside it',
          subtitulo: 'order ' + n + ': each element can be a polynomial in ' + letra,
          pie: '|A| = ' + polTxt(pol, letra),
          label: 'Determinant of order ' + n + ' with the unknown inside',
          cap: 'Expanding without substituting the unknown gives the polynomial $' +
            S.pTex(pol, letra) + '$.'
        });

        h += S.paso(1, 'Expand the determinant leaving $' + letra + '$ unsubstituted: ' +
          K('|A| = ' + S.pTex(pol, letra)) + '.');
        h += S.paso(2, 'Set up the equation: ' +
          K(S.pTex(pol, letra) + ' = ' + FT(b)) + '.');
        if (!cero(b)) h += S.paso(3, 'Move everything to one side: ' +
          K(S.pTex(q, letra) + ' = 0') + '.');

        if (S.pEsCero(q)) {
          h += S.resultado(K('\\text{every } ' + letra), 'the equality holds for any value');
          h += avisoSuave('The determinant does not depend on $' + letra + '$ (it always equals $' +
            FT(b) + '$), so the equality holds for <b>every</b> value of $' +
            letra + '$. It is not really an equation.');
          return h;
        }
        if (grado === 0) {
          h += S.resultado(K('\\text{no solution}'), 'no value satisfies the equality');
          h += avisoSuave('The determinant always equals $' + FT(S.pIndep(pol)) +
            '$, which is not $' + FT(b) + '$: <b>no</b> value of $' + letra +
            '$ satisfies the equality.');
          return h;
        }

        var raices = S.raicesReales(q);
        var cuad = grado === 2 ? S.solCuadratica(q[2], q[1], q[0]) : null;

        h += S.paso(cero(b) ? 3 : 4, 'Solve the equation of degree ' + grado + '.' +
          (grado === 2 && cuad && cuad.enteriza
            ? ' First simplify it to ' + K(S.pTex(S.pDe([F(cuad.c), F(cuad.b), F(cuad.a)]), letra) + ' = 0') +
              ' (same solutions).'
            : '') +
          (grado === 2 && cuad
            ? ' With the quadratic formula, the discriminant is ' +
              K('\\Delta = ' + cuad.disc) + '.'
            : ' We look for rational roots with Ruffini\'s rule.'));

        if (raices.length) {
          var fac = S.factorizaPol(q);
          var irr = raices.filter(function (r) { return r.raiz.irracional; });
          if (irr.some(function (r) { return !r.raiz.factor; })) {
            h += avisoSuave('These roots have no simple radical form, so no factorization is shown: they are approximated.');
          } else {
            h += S.expr('Factorization', S.pTex(q, letra) + ' = ' +
              (irr.length ? facRadicales(fac, irr, letra) : S.factorizaTexPol(fac, letra)));
          }
          h += S.resultado(K(raices.map(function (r) {
            return letra + ' = ' + FT(r.raiz);
          }).join(', \\quad ')), raices.length === 1 ? 'the only real solution' : 'solutions');

          var filasC = raices.map(function (r) {
            var Msus = r.raiz.irracional ? S.matrizEn(Q, r.raiz) : S.evalParam(Q, r.raiz);
            var dv = r.raiz.irracional ? b : S.det(Msus);
            return [
              K(letra + ' = ' + FT(r.raiz)),
              r.mult > 1 ? 'multiplicity ' + r.mult : 'simple',
              K(S.detTex(Msus)),
              K(FT(dv)),
              dv.cmp(b) === 0 ? S.badge('correct', 'si') : S.badge('check', 'no')
            ];
          });
          h += S.tabla(['Solution', 'Type', 'Matrix after substitution', 'Its determinant', 'Check'],
            filasC, { thPrimera: true });

          /* figura con las matrices ya sustituidas (como mucho dos) */
          var muestra = raices.slice(0, 2);
          h += figuraDet(muestra.map(function (r, idx) {
            var Msus = r.raiz.irracional ? S.matrizEn(Q, r.raiz) : S.evalParam(Q, r.raiz);
            return {
              f: n, c: n,
              celda: function (i, j) { return NT(Msus.a[i][j]); },
              nombre: letra + ' = ' + NT(r.raiz),
              rot: false, barras: true, op: idx === 0 ? null : '   '
            };
          }), {
            titulo: 'Check: substitute each solution',
            subtitulo: 'the determinant of each substituted matrix is ' + NT(b),
            pie: muestra.map(function (r) {
              return letra + ' = ' + NT(r.raiz) + ' \u2192 |A| = ' +
                NT(r.raiz.irracional ? b : S.det(S.evalParam(Q, r.raiz)));
            }).join(' ; '),
            label: 'Matrices obtained by substituting each solution',
            cap: 'When substituting, the determinant is exactly $' + FT(b) + '$.'
          });
        } else if (cuad && cuad.disc > 0) {
          h += avisoSuave('The equation has two solutions that are <b>real but not rational</b>. ' +
            'Approximately $' + letra + ' \\approx ' + esc(dec(cuad.raices[0].val())) +
            '$ and $' + letra + ' \\approx ' + esc(dec(cuad.raices[1].val())) + '$.');
          h += S.resultado(K('\\Delta = ' + cuad.disc + ' > 0'), 'two real irrational solutions');
        } else if (cuad && cuad.disc === 0) {
          h += S.resultado(K(letra + ' = ' + dec(cuad.raices[0].val()).replace('\u2212', '-')),
            'repeated solution');
        } else if (cuad) {
          h += S.resultado(K('\\Delta = ' + cuad.disc + ' < 0'), 'there is no real solution');
          h += avisoSuave('The discriminant is negative: <b>no</b> real number makes the ' +
            'determinant equal $' + FT(b) + '$.');
        } else {
          h += avisoSuave('This equation of degree ' + grado + ' has no real solutions: no value of ' +
            '$' + letra + '$ makes the determinant equal $' + FT(b) + '$.');
        }

        var gEl = 0;
        Q.A.forEach(function (fila) {
          fila.forEach(function (p) { gEl = Math.max(gEl, S.pGrado(p)); });
        });

        h += rejilla2([
          tarjeta('The polynomial of the determinant',
            S.expr('', '|A(' + letra + ')| = ' + S.pTex(pol, letra), false) +
            '<p>Degree ' + S.pGrado(pol) + '. Each term of the determinant multiplies ' + n +
            ' entries (one from each row and one from each column), and when you multiply ' +
            'polynomials their degrees add up. No entry here has degree greater than ' + gEl + ', so ' +
            'the determinant cannot have degree greater than $' + n + ' \\cdot ' + gEl + ' = ' +
            (n * gEl) + '$.</p>'),
          tarjeta('What it is for',
            '<p>Solving $|A| = 0$ means exactly finding the parameter values for ' +
            'which the matrix <b>has no inverse</b> and its rank drops. It is the central tool for ' +
            'analyzing systems with a parameter.</p>')
        ]);
        return h;
      }));
  };

  /* ==================================================================
     7 · areaDet · Área de un triángulo por determinantes
     ================================================================== */
  function leePunto(txt, nombre) {
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    if (t === '') {
      throw Error('The coordinates of the point are missing ' + nombre +
        '. Write the two coordinates separated by a space, for example 2 4.');
    }
    var p = t.replace(/[;()]/g, ' ').split(/\s+/).filter(function (s) { return s !== ''; });
    /* Primero el TIPO: lo que no es un número no cuenta como coordenada, y
       decirlo evita el aviso absurdo de “has escrito 4 coordenadas”. */
    var malos = noNumeros(p);
    if (malos.length) {
      throw Error('In point ' + nombre + ' there is something that is not a number: ' +
        malos.map(function (s) { return '“' + s + '”'; }).join(', ') +
        '. Each coordinate must be a number: an integer (2), a decimal (1.5) or a ' +
        'fraction (1/2). Write the two numbers separated by a space, for example 2 4.');
    }
    if (p.length !== 2) {
      throw Error('Point ' + nombre + ' needs two coordinates separated by a ' +
        'space, and you have written ' + p.length + ' number' + (p.length === 1 ? '' : 's') +
        '. For example 2 4, or 1.5 -2.');
    }
    return [F(p[0]), F(p[1])];
  }

  R.areaDet = function (node) {
    return S.shell(node, 'Area of a triangle using determinants',
      'Write the coordinates of three points, each with its two numbers separated by a ' +
      '<b>space</b>: for example <code>2 4</code>, or <code>1.5 -2</code> with decimals, ' +
      'or <code>1/2 3</code> with fractions. The applet draws the triangle and calculates its area with ' +
      'the <b>half-determinant</b> formula of order 3, obtained by putting the ' +
      'coordinates of the three points in the first two columns and a column of <b>ones</b> ' +
      'in the third. The sign of the determinant tells you the direction in which you go through the three ' +
      'vertices.',
      [
        { id: 'p1', label: 'Point A', type: 'text', value: '0 0', ancho: '7rem' },
        { id: 'p2', label: 'Point B', type: 'text', value: '5 1', ancho: '7rem' },
        { id: 'p3', label: 'Point C', type: 'text', value: '2 4', ancho: '7rem' },
        { id: 'azar', label: 'Random triangle', type: 'button', click: function (ctl) {
          function r() { return String(Math.round(Math.random() * 12) - 6); }
          pon(ctl, { p1: r() + ' ' + r(), p2: r() + ' ' + r(), p3: r() + ' ' + r() });
        } },
        escenarios([
          { txt: 'basic triangle', tit: 'counterclockwise orientation, positive determinant', set: { p1: '0 0', p2: '5 1', p3: '2 4' } },
          { txt: 'negative orientation', tit: 'The same points in the opposite order', set: { p1: '0 0', p2: '2 4', p3: '5 1' } },
          { txt: 'right triangle', tit: 'base 6 and height 4', set: { p1: '0 0', p2: '6 0', p3: '0 4' } },
          { txt: 'collinear points', tit: 'Area 0: no triangle', set: { p1: '0 0', p2: '2 2', p3: '5 5' } },
          { txt: 'with negative coordinates', set: { p1: '-4 -2', p2: '3 -3', p3: '1 4' } },
          { txt: 'with decimals', set: { p1: '0.5 1', p2: '4 0.5', p3: '2 3.5' } },
          { txt: 'big triangle', set: { p1: '-8 -6', p2: '9 -4', p3: '0 8' } }
        ])
      ],
      guarda(function (v) {
        var P = leePunto(v.p1, 'A'), Q = leePunto(v.p2, 'B'), T = leePunto(v.p3, 'C');
        var M = S.matDe([
          [P[0], P[1], F(1)],
          [Q[0], Q[1], F(1)],
          [T[0], T[1], F(1)]
        ]);
        var D = S.det(M);
        var Rs = S.sarrus(M);
        var area = abs(D).entre(F(2));

        var h = enun('The area of a triangle with vertices $A(x_1, y_1)$, $B(x_2, y_2)$ and ' +
          '$C(x_3, y_3)$ is <b>half the absolute value</b> of a determinant of order 3 ' +
          'whose third column is a column of ones.');
        h += S.expr('Formula',
          '\\text{area} = \\frac{1}{2} \\left| \\begin{vmatrix} x_1 & y_1 & 1 \\\\ ' +
          'x_2 & y_2 & 1 \\\\ x_3 & y_3 & 1 \\end{vmatrix} \\right|');

        var xs = [P[0].val(), Q[0].val(), T[0].val()];
        var ys = [P[1].val(), Q[1].val(), T[1].val()];
        var xmin = Math.min.apply(Math, xs.concat([0])), xmax = Math.max.apply(Math, xs.concat([0]));
        var ymin = Math.min.apply(Math, ys.concat([0])), ymax = Math.max.apply(Math, ys.concat([0]));
        var mx = Math.max(1, (xmax - xmin) * 0.22), my = Math.max(1, (ymax - ymin) * 0.22);

        h += figEjes({
          xmin: xmin - mx, xmax: xmax + mx, ymin: ymin - my, ymax: ymax + my,
          titulo: 'Triangle with vertices A, B and C',
          subtitulo: cero(D)
            ? 'the three points are collinear: the triangle is degenerate'
            : 'path A → B → C: ' +
              (neg(D) ? 'clockwise (negative determinant)' : 'counterclockwise (positive determinant)'),
          poligonos: cero(D) ? [] : [{
            pts: [[xs[0], ys[0]], [xs[1], ys[1]], [xs[2], ys[2]]],
            fill: neg(D) ? 'rgba(198,40,40,.16)' : 'rgba(46,125,50,.16)',
            stroke: neg(D) ? COL.rojo : COL.verde, sw: 3
          }],
          puntos: [
            { x: xs[0], y: ys[0], col: COL.azul, txt: 'A', dy: -22 },
            { x: xs[1], y: ys[1], col: COL.morado, txt: 'B', dy: -22 },
            { x: xs[2], y: ys[2], col: COL.teal, txt: 'C', dy: -22 }
          ],
          pie: 'Area = |' + NT(D) + '| : 2 = ' + NT(area),
          label: 'Triangle drawn on axes with its three vertices marked',
          cap: 'The area is half the absolute value of the determinant: $' + FT(area) + '$.'
        });

        h += figuraUna(M, {
          titulo: 'The determinant of the coordinates',
          subtitulo: 'one row per vertex and a third column of ones',
          nombre: 'coordinates', barras: true, rot: false,
          colorCelda: function (i, j) { return j === 2 ? COL.naranja : COL.texto; },
          lineas: [
            { txt: 'added (descending diagonals): ' + NT(Rs.sumaPositivos), col: COL.verde },
            { txt: 'subtracted (ascending diagonals): ' + NT(Rs.sumaNegativos), col: COL.rojo },
            { txt: 'determinant = ' + NT(Rs.sumaPositivos) + ' \u2212 ' + PT(Rs.sumaNegativos) +
                ' = ' + NT(D), col: COL.azulOsc, size: 22 },
            { txt: 'area = |' + NT(D) + '| : 2 = ' + NT(area), col: COL.azulOsc, size: 22 }
          ],
          pie: 'The column of ones is always the same',
          label: 'Determinant of order 3 with the coordinates of the three vertices',
          cap: 'It is computed with Sarrus\' rule, like any determinant of order 3.'
        });

        h += S.resultado(K('\\text{area} = ' + FT(area)), 'square units');
        h += S.kvs([
          'determinant: ' + K(FT(D)),
          'absolute value: ' + K(FT(abs(D))),
          'area: ' + K('\\frac{1}{2} \\cdot ' + FT(abs(D)) + ' = ' + FT(area)),
          cero(D) ? S.badge('collinear points', 'no')
            : (neg(D) ? S.badge('clockwise', 'info') : S.badge('counterclockwise', 'si'))
        ]);

        h += S.tabla(['Step', 'What do we do?', 'Result'], [
          [S.paso(1, 'The determinant'), K(S.detTex(M)), ''],
          [S.paso(2, 'It is computed with Sarrus\' rule'),
            K(S.sumandosTex(Rs.positivos.map(function (t) { return FT(t.valor); })) +
              ' - \\left(' + S.sumandosTex(Rs.negativos.map(function (t) { return FT(t.valor); })) +
              '\\right)'), K(FT(D))],
          [S.paso(3, 'Take the absolute value'), K('|' + FT(D) + '|'), K(FT(abs(D)))],
          [S.paso(4, 'Divide by 2'), K('\\frac{' + FT(abs(D)) + '}{2}'), K(FT(area))]
        ], { thPrimera: false });

        h += rejilla3([
          tarjeta('Vertices',
            S.expr('', 'A(' + FT(P[0]) + ',\\ ' + FT(P[1]) + ')', false) +
            S.expr('', 'B(' + FT(Q[0]) + ',\\ ' + FT(Q[1]) + ')', false) +
            S.expr('', 'C(' + FT(T[0]) + ',\\ ' + FT(T[1]) + ')', false)),
          tarjeta('What the sign means',
            '<p>The determinant gives <b>twice the signed area</b>. It is positive if, when you go ' +
            '$A \\to B \\to C$, you turn counterclockwise, and negative if ' +
            'you turn clockwise. Swapping two vertices, the determinant ' +
            'changes sign (property 3) but the area does not change.</p>',
            cero(D) ? '' : 'ap-card-ok'),
          tarjeta('The degenerate case',
            '<p>If the determinant is <b>zero</b>, the three points are <b>collinear</b>: there is no ' +
            'triangle and the area is 0. It is the quickest test to know whether three points are ' +
            'collinear.</p>' +
            (cero(D) ? '<p><b>That is exactly what happens here.</b></p>' : ''))
        ]);

        if (cero(D)) {
          h += avisoSuave('The three points you have entered are <b>collinear</b>, so the ' +
            'determinant is 0 and so is the area. Move one of them to see a triangle with ' +
            'verdad.');
        }
        h += nota('Area is always measured in <b>square units</b> and is never negative: ' +
          'that is why the formula takes the absolute value. Here the determinant is $' + FT(D) +
          '$ and the area is $' + FT(area) + '$.');
        return h;
      }));
  };

  /* ==================================================================
     cierre del módulo
     ================================================================== */
  window.DET.extraA = true;
  if (S.monta) S.monta();
})();
