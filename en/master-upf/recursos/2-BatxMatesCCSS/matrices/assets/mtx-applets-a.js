/* =====================================================================
   mtx-applets-a.js · Módulo A del Tema 1 «Matrices»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/matrices/assets/mtx-applets-a.js

   Applets de los apartados 1.1 a 1.6. Se carga DESPUÉS del núcleo
   mtx-applets.js (window.MTX) y de la capa de álgebra matricial
   mtx-applets-alg.js, de la que toma TODO el motor exacto: lectura de
   matrices, clasificación, transposición, descomposición simétrica,
   suma, producto por un número, producto, rango y determinante. Aquí no
   se calcula álgebra «a mano»: este módulo orquesta, explica y dibuja.

   ---------------------------------------------------------------------
   ÍNDICE DEL MÓDULO
   ---------------------------------------------------------------------
     0 · utilidades locales (avisos, escenarios, maquetación, lectura)
     1 · figuras: una o varias matrices grandes en un mismo SVG
         (celdas con fuente de 26 px, rótulos de 19 a 24 px en negrita,
          lienzo mínimo de 720 × 500, celdas pulsables)
     2 · dimension      · Dimensión y elementos de una matriz
     3 · constructor    · Matrices definidas por una fórmula
     4 · igualdad       · Igualdad de matrices
     5 · clasifica      · Clasificador de matrices (con modo reto)
     6 · cuadradas      · Matrices cuadradas notables
     7 · transpuesta    · Transposición de matrices
     8 · simetrica      · Simetría y antisimetría
     9 · descomponSim   · A = S + H (parte simétrica y antisimétrica)

   ---------------------------------------------------------------------
   Applets registrados (claves fijas del catálogo del tema)
   ---------------------------------------------------------------------

   dimension       Dimensión y elementos.
                   Dos deslizadores (filas y columnas) redibujan la matriz
                   al instante. Al pulsar una celda —o al mover los
                   deslizadores de posición— se resaltan su fila y su
                   columna completas y se lee en voz alta el elemento
                   a_ij: qué fila ocupa, qué columna y cuánto vale.
                   Muestra el recuento de elementos, la dimensión y la
                   notación A = (a_ij) de orden m × n.

   constructor     Matrices definidas por una fórmula.
                   El alumno elige el orden y la fórmula del elemento
                   general (i+j, i·j, i−j, 2i−j, (−1)^(i+j), i²−j…) y un
                   deslizador va destapando la matriz celda a celda, en el
                   orden de lectura, con la sustitución literal de i y j y
                   el resultado de cada elemento.

   igualdad        Igualdad de matrices.
                   Dos matrices que pueden llevar incógnitas (x, y, z, t).
                   Primero compara las dimensiones —si no coinciden, no
                   hay nada más que hacer— y después plantea el sistema
                   posición a posición, resuelve cada ecuación y da los
                   valores que hacen iguales las dos matrices, o explica
                   exactamente en qué casilla se produce la contradicción.

   clasifica       Clasificador de matrices.
                   Matriz editable: lista todas las etiquetas que le
                   corresponden y explica cada «sí» y cada «no» con la
                   razón concreta (qué elemento estropea la propiedad).
                   Modo reto: el alumno marca sus respuestas antes de
                   destapar y obtiene su marcador.

   cuadradas       Matrices cuadradas notables.
                   Galería por tipo (nula, identidad, escalar, diagonal,
                   triangular superior e inferior, simétrica,
                   antisimétrica, regular y singular): genera un ejemplo,
                   resalta la diagonal principal y la secundaria, muestra
                   la traza, el orden, el rango y el determinante, y
                   comprueba si la matriz editada sigue siendo de ese tipo.

   transpuesta     Transposición de matrices.
                   A y su transpuesta en paralelo, con la fila i de A y la
                   columna i de A^t resaltadas del mismo color, y la
                   comprobación de las tres propiedades con las matrices
                   del alumno: (A^t)^t = A, (A+B)^t = A^t + B^t y
                   (A·B)^t = B^t·A^t.

   simetrica       Simetría y antisimetría.
                   Se escribe solo el triángulo superior y el applet
                   refleja: modo simétrico (a_ij = a_ji) y antisimétrico
                   (a_ij = −a_ji, con la diagonal forzada a cero). También
                   admite una matriz completa y entonces marca los pares
                   (i, j) y (j, i) que se corresponden y los que fallan.

   descomponSim    Toda matriz cuadrada es suma de una simétrica y una
                   antisimétrica. Calcula S = ½(A + A^t) y H = ½(A − A^t)
                   paso a paso, comprueba A = S + H celda a celda y
                   verifica la simetría de cada parte.

   ---------------------------------------------------------------------
   Convenios internos
   ---------------------------------------------------------------------
   · Toda la aritmética es exacta (S.Frac con BigInt). La coma flotante
     solo aparece al pasar a píxeles dentro de las figuras.
   · Cada compute va envuelto en guarda(): cualquier Error de la capa de
     álgebra (matriz mal escrita, filas de distinta longitud, matriz no
     cuadrada…) se muestra como un aviso explicativo y nunca rompe la
     página.
   · Dentro de un <svg> NO hay KaTeX: todos los rótulos van en texto
     llano con S.textoPlano (coma decimal y signo menos U+2212). Las
     fórmulas bonitas van fuera del SVG, en el pie de figura o en el
     cuerpo del applet.
   · Los títulos NUNCA se numeran: el armazón escribe «Applet · …».
   · Las instrucciones dicen siempre, con un ejemplo copiable, cómo se
     escribe cada campo.

   Sin OJS, sin CDN, sin dependencias externas. ES5 (var/function) salvo
   BigInt, que ya usa el núcleo.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.MTX;
  if (!S) {
    if (window.console && console.error) {
      console.error('[matrices] mtx-applets-a.js needs mtx-applets.js loaded before.');
    }
    return;
  }
  if (!S.parseMat || !S.clasifica || !S.descomponSim) {
    if (window.console && console.error) {
      console.error('[matrices] mtx-applets-a.js needs the mtx-applets-alg.js layer loaded before.');
    }
    return;
  }

  var R = S.registry, K = S.K, KD = S.KD, esc = S.esc, COL = S.COL;
  var Frac = S.Frac;
  var F = S.fracDe;                     /* número / texto / Frac -> Frac  */
  var FT = function (f) { return S.fracTex(f, true); };   /* \frac  en línea */
  var TP = S.textoPlano;                /* rótulos llanos para los <text> */

  var MAXDIM = 6;                       /* tope de filas y de columnas    */

  /* ==================================================================
     0 · utilidades locales
     ================================================================== */

  function cero(f) { return f.n === 0n; }
  function igualF(a, b) { return a.cmp(b) === 0; }
  function llano(f) { return TP(f.txt()); }        /* «-3/4» -> «−3/4»    */

  function avisoHTML(e) {
    var m = (e && e.message) ? e.message : String(e);
    return '<div class="mx-bad ap-err">' + esc(m).replace(/\n/g, '<br>') + '</div>';
  }
  function guarda(f) {
    return function (v, ctl, out, api) {
      try {
        var h = f(v, ctl, out, api);
        if (h === undefined || h === null || h === '') {
          return '<div class="mx-info">Adjust the data to see the development.</div>';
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
      label: etiqueta || 'Stages',
      list: lista.map(function (c) {
        return {
          label: c.txt,
          title: c.tit || '',
          apply: function (ctl) { pon(ctl, c.set); }
        };
      })
    };
  }

  /* Piezas de maquetación heredadas de los temas anteriores. */
  function tarjeta(titulo, html, clase) {
    return '<div class="ap-card ' + (clase || '') + '">' +
      '<div class="ap-card-tit">' + esc(titulo) + '</div>' + html + '</div>';
  }
  function rejilla2(cartas) { return '<div class="ap-grid2">' + cartas.join('') + '</div>'; }
  function rejilla3(cartas) { return '<div class="ap-grid3">' + cartas.join('') + '</div>'; }
  function nota(html) { return '<p class="ap-note">' + html + '</p>'; }
  function enun(html) { return '<div class="ap-enun">' + html + '</div>'; }
  function avisoSuave(html) { return '<p class="ap-note mtxa-avi">' + html + '</p>'; }

  /* Texto compartido: cómo se escribe una matriz. */
  var COMO_MAT =
    'Write the matrix <b> by rows</b>: the elements of a row separated by spaces and the ' +
    'the lines are separated by <code>;</code> or by line breaks. For example <code>1 2 3; 4 5 6</code> ' +
    'is a dimension matrix 2×3. Integers (<code>-2</code>), decimals with comma are allowed ' +
    '(<code>0.5</code>) and fractions (<code>1/2 3; 0 -2</code>). All lines must have the ' +
    'same number of elements.';

  var COMO_NUM =
    'Numbers are written as integer (<code>3</code>, <code>-2</code>), decimal with comma ' +
    '(<code>0.5</code>) or fraction (<code>3/4</code>).';

  /* Lectura de una matriz con tope de tamaño para que quepa en la figura. */
  function leeMat(txt, nombre, opts) {
    opts = opts || {};
    nombre = nombre || 'the Matrix';
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    if (t === '') {
      throw Error('Missing ' + nombre + '. ' + textoPlanoCorto());
    }
    var A = S.parseMat(t);
    var tope = opts.max || MAXDIM;
    if (A.f > tope || A.c > tope) {
      throw Error('To make the figure read well, ' + nombre + ' can have as much ' + tope +
        ' rows and ' + tope + ' columns, and you\'ve written one of ' + A.f + '×' + A.c +
        '. Try something like 1 2 3; 4 5 6.');
    }
    if (opts.cuadrada && A.f !== A.c) {
      throw Error('Here you need a SQUARE matrix (same number of rows as columns) and ' +
        nombre + '   s ' + A.f + '×' + A.c + '. Write for example 1 2; 3 4.');
    }
    return A;
  }
  function textoPlanoCorto() {
    return 'Write the items in each row separated by spaces and separate rows ' +
      'by ‘;’, for example 1 2 3; 4 5 6.';
  }

  /* Entero de un control, siempre dentro de un intervalo. */
  function ent(v, min, max, def) {
    var n = parseInt(String(v), 10);
    if (!isFinite(n)) n = def;
    if (n < min) n = min;
    if (n > max) n = max;
    return n;
  }

  /* Después de que el armazón haya volcado el HTML en la salida.
     Sirve para hacer pulsables las celdas de las figuras. */
  function alPintar(api, f) {
    if (!api || !api.out) return;
    if (typeof setTimeout !== 'function') return;
    setTimeout(function () {
      try { f(api.out, api); } catch (e) { /* la figura sigue siendo legible */ }
    }, 0);
  }
  /* Hace pulsable cada <rect data-celda="i-j"> de la salida: al pulsar,
     los controles de posición pasan a esa celda y se recalcula. */
  function celdasPulsables(api, idFila, idCol) {
    alPintar(api, function (out) {
      var ns = out.querySelectorAll('[data-celda]');
      Array.prototype.forEach.call(ns, function (n) {
        n.style.cursor = 'pointer';
        n.addEventListener('click', function () {
          var p = String(n.getAttribute('data-celda')).split('-');
          if (idFila && api.ctl[idFila]) api.ctl[idFila].value = String(Number(p[0]) + 1);
          if (idCol && api.ctl[idCol]) api.ctl[idCol].value = String(Number(p[1]) + 1);
          api.run();
        });
      });
    });
  }

  /* ==================================================================
     1 · figuras: una o varias matrices grandes en un mismo SVG

     figuraMats(bloques, opts)

     bloques = [{ A, nombre, op, filaHi:[i…], colHi:[j…],
                  marcas:[{i,j,col,fondo,grosor}], rot:true,
                  sub:'texto bajo la matriz', celda:function(i,j){…},
                  pulsable:true }]

     · op es el operador que se dibuja ANTES del bloque ('=', '+', '·').
     · rot añade los rótulos F1…Fm a la izquierda y C1…Cn arriba.
     · celda(i, j) devuelve el texto llano de la celda (por defecto, el
       valor exacto de a_ij con coma decimal y signo menos U+2212).
     · Dentro del SVG NUNCA se escribe LaTeX: todo pasa por TP().
     ================================================================== */
  var HI_FILA = 'rgba(25,118,210,.15)';
  var HI_COL = 'rgba(224,123,0,.15)';

  function anchoTextoMax(bloques) {
    var m = 1;
    bloques.forEach(function (b) {
      var i, j, t;
      for (i = 0; i < b.A.f; i++) {
        for (j = 0; j < b.A.c; j++) {
          t = b.celda ? String(b.celda(i, j)) : llano(b.A.a[i][j]);
          if (t.length > m) m = t.length;
        }
      }
    });
    return m;
  }

  function figuraMats(bloques, o) {
    o = o || {};
    var maxLen = anchoTextoMax(bloques);
    var cw = Math.max(o.cw || 104, maxLen * 16 + 30);
    var ch = o.ch || 76;
    var izq = o.izq === undefined ? 132 : o.izq;
    /* La cabecera ocupa el título (y = 44), el subtítulo (y = 78) y el
       nombre de cada bloque (y = arriba − 52). With «arriba = 154» la caja
       del subtítulo y la del nombre llegaban a tocarse. */
    var arriba = 168;
    var maxF = 1, i, j;
    bloques.forEach(function (b) { if (b.A.f > maxF) maxF = b.A.f; });
    var altoMat = maxF * ch;

    var cuerpo = '', x = izq;
    var centroY = arriba + altoMat / 2;

    /* Separación horizontal entre bloques.
       Cada bloque dibuja su corchete izquierdo 28 px a la izquierda de x
       y, si lleva rótulos de fila (F1, F2…), estos van todavía más a la
       izquierda (anchor «end» en x − 40, así que ocupan hasta ~x − 66).
       El hueco fijo de 34 px que había antes hacía que los rótulos de
       fila del segundo bloque se pisaran con el corchete derecho del
       primero. Ahora se lleva la cuenta del borde derecho ya dibujado
       (xDer) y cada bloque se coloca dejando el hueco que necesita. */
    var xDer = null;
    var HUECO = 22;                       /* aire limpio entre bloques */

    bloques.forEach(function (b) {
      if (b.op) {
        if (xDer !== null) x = Math.max(x, xDer + HUECO);
        cuerpo += S.txt(x + 24, centroY + 12, TP(b.op), { size: 34, weight: '700', fill: COL.eje });
        xDer = x + 24 + 22;
        x += 76;
      }
      var huecoIzq = HUECO + 28 + (b.rot ? 46 : 0);
      if (xDer !== null) x = Math.max(x, xDer + huecoIzq);
      var A = b.A, m = A.f, n = A.c;
      var y0 = arriba + (maxF - m) * ch / 2;
      var w = n * cw, h = m * ch;

      /* caja y corchetes grandes */
      cuerpo += S.rect(x - 4, y0 - 6, w + 8, h + 12, '#fff', '#e3e9ef', { r: 10, sw: 1.4 });
      cuerpo += S.path('M ' + (x - 14) + ' ' + (y0 - 8) + ' L ' + (x - 28) + ' ' + (y0 - 8) +
        ' L ' + (x - 28) + ' ' + (y0 + h + 8) + ' L ' + (x - 14) + ' ' + (y0 + h + 8),
        COL.azulOsc, 4);
      cuerpo += S.path('M ' + (x + w + 14) + ' ' + (y0 - 8) + ' L ' + (x + w + 28) + ' ' + (y0 - 8) +
        ' L ' + (x + w + 28) + ' ' + (y0 + h + 8) + ' L ' + (x + w + 14) + ' ' + (y0 + h + 8),
        COL.azulOsc, 4);

      /* resaltes de fila y de columna completas */
      (b.filaHi || []).forEach(function (fi) {
        if (fi < 0 || fi >= m) return;
        cuerpo += S.rect(x, y0 + fi * ch, w, ch, HI_FILA, 'none', { r: 6 });
      });
      (b.colHi || []).forEach(function (cj) {
        if (cj < 0 || cj >= n) return;
        cuerpo += S.rect(x + cj * cw, y0, cw, h, HI_COL, 'none', { r: 6 });
      });

      /* marcas de celdas concretas */
      (b.marcas || []).forEach(function (mk) {
        if (mk.i < 0 || mk.i >= m || mk.j < 0 || mk.j >= n) return;
        cuerpo += S.rect(x + mk.j * cw + 7, y0 + mk.i * ch + 7, cw - 14, ch - 14,
          mk.fondo || 'none', mk.col || COL.rojo, { r: 8, sw: mk.grosor || 3 });
      });

      /* nombre del bloque, a la izquierda de su primera columna */
      if (b.nombre) {
        cuerpo += S.txt(x - 28, arriba - 52, TP(b.nombre), {
          size: 23, weight: '700', fill: COL.azulOsc, anchor: 'start'
        });
      }

      /* rótulos de fila y de columna */
      if (b.rot) {
        for (j = 0; j < n; j++) {
          cuerpo += S.txt(x + j * cw + cw / 2, arriba - 16, 'C' + (j + 1),
            { size: 19, weight: '700', fill: COL.naranja });
        }
        for (i = 0; i < m; i++) {
          cuerpo += S.txt(x - 40, y0 + i * ch + ch / 2 + 7, 'F' + (i + 1),
            { size: 19, weight: '700', fill: COL.azul, anchor: 'end' });
        }
      }

      /* contenido de las celdas */
      for (i = 0; i < m; i++) {
        for (j = 0; j < n; j++) {
          var t = b.celda ? String(b.celda(i, j)) : llano(A.a[i][j]);
          var col = (b.colorCelda && b.colorCelda(i, j)) || COL.texto;
          cuerpo += S.txt(x + j * cw + cw / 2, y0 + i * ch + ch / 2 + 10, TP(t),
            { size: 26, weight: '700', fill: col });
          if (b.pulsable) {
            cuerpo += '<rect data-celda="' + i + '-' + j + '" x="' + (x + j * cw + 3) +
              '" y="' + (y0 + i * ch + 3) + '" width="' + (cw - 6) + '" height="' + (ch - 6) +
              '" rx="8" fill="transparent" stroke="none"><title>row ' + (i + 1) +
              ', column ' + (j + 1) + '</title></rect>';
          }
        }
      }

      /* texto bajo el bloque */
      if (b.sub) {
        cuerpo += S.txt(x + w / 2, arriba + altoMat + 50, TP(b.sub),
          { size: 20, weight: '700', fill: COL.gris });
      }
      xDer = x + w + 28;                  /* corchete derecho incluido */
      x += w + 34;
    });

    var W = Math.max(o.W || 720, Math.round(x + 46));

    var cab = '';
    if (o.titulo) cab += S.txt(W / 2, 44, TP(o.titulo), { size: 24, weight: '700', fill: COL.azulOsc });
    if (o.subtitulo) cab += S.txt(W / 2, 78, TP(o.subtitulo), { size: 19, weight: '600', fill: COL.gris });

    /* El alto del lienzo se calcula a partir de lo que se ha dibujado de
       verdad, no con una altura fija de 500. With la altura fija, las
       figuras sin pie (constructor, por ejemplo) dejaban más de 100 px de
       lienzo vacío por debajo del último elemento. El pie se coloca 40 px
       por debajo del contenido y el margen inferior es de 24 px. */
    var medir = S.altoDibujado || function () { return 0; };
    var fondo = medir(cab + cuerpo);
    if (!(fondo > 0)) fondo = arriba + altoMat;
    var pie = '';
    if (o.pie) {
      var yPie = Math.round(fondo + 42);
      pie += S.txt(W / 2, yPie, TP(o.pie), { size: 19, weight: '700', fill: COL.eje });
      fondo = yPie + Math.ceil(19 * 0.32);
    }
    var H = Math.round(fondo + 24);

    return S.svgWrap(cab + cuerpo + pie, W, H, o.label || 'Matrix', o.cap);
  }

  /* Figura de una sola matriz. */
  function figuraMat(A, o) {
    o = o || {};
    var b = {
      A: A, nombre: o.nombre, rot: o.rot !== false, filaHi: o.filaHi, colHi: o.colHi,
      marcas: o.marcas, celda: o.celda, colorCelda: o.colorCelda,
      pulsable: o.pulsable !== false, sub: o.sub
    };
    return figuraMats([b], o);
  }

  /* ==================================================================
     2 · dimension · Dimensión y elementos de una matriz
     ================================================================== */
  R.dimension = function (node) {
return S.shell(node, 'Dimension and elements of a matrix',
      'Move the sliders of <b>rows</b> and <b>columns</b> and see how the matrix changes. ' +
      'With the <i>positions</i> mode each element is written as <code>10i+j</code>, so ' +
      '<code>23</code> this means “row 2, column 3” and you see at a glance where each one is. ' +
      'With the mode <i>my matrix</i> you write yours: ' + COMO_MAT + ' ' +
      'Then choose the position with the sliders <b>i</b> and <b>j</b> (or press directly ' +
      'over a figure cell): its entire row will be highlighted in blue and its entire column ' +
      'in orange.',
      [
        { id: 'modo', label: 'Content', type: 'select', value: 'posicion', options: [
          { value: 'posicion', label: 'posiciones (10i+j)' },
          { value: 'propia', label: 'my matrix' }
        ] },
        { id: 'f', label: 'Rows m', type: 'range', min: 1, max: MAXDIM, value: 3 },
        { id: 'c', label: 'Columns n', type: 'range', min: 1, max: MAXDIM, value: 4 },
        { id: 'txt', label: 'My Matrix', type: 'text', value: '1 2 3; 4 5 6', ancho: '16rem' },
        { id: 'i', label: 'Row I', type: 'range', min: 1, max: MAXDIM, value: 2 },
        { id: 'j', label: 'Column j', type: 'range', min: 1, max: MAXDIM, value: 3 },
        { id: 'azar', label: 'Random Matrix', type: 'button', click: function (ctl) {
          var m = ent(ctl.f && ctl.f.value, 1, MAXDIM, 3);
          var n = ent(ctl.c && ctl.c.value, 1, MAXDIM, 4);
          pon(ctl, { modo: 'propia', txt: S.matTxt(S.matAleatoria(m, n, { min: -6, max: 9 })) });
        } },
        escenarios([
          { txt: 'matriz 2×3', tit: 'The dimension reads “2 by 3”', set: { modo: 'posicion', f: 2, c: 3, i: 2, j: 3 } },
          { txt: 'row Matrix 1×5', tit: 'Single row', set: { modo: 'posicion', f: 1, c: 5, i: 1, j: 4 } },
          { txt: 'column Matrix 4×1', tit: 'A single column', set: { modo: 'posicion', f: 4, c: 1, i: 3, j: 1 } },
          { txt: 'square of order 4', tit: 'As many rows as columns', set: { modo: 'posicion', f: 4, c: 4, i: 3, j: 3 } },
          { txt: 'rectangular 5×2', set: { modo: 'posicion', f: 5, c: 2, i: 4, j: 2 } },
          { txt: 'my matrix with fractions', tit: 'The elements do not have to be whole',
            set: { modo: 'propia', txt: '1/2 3 -2; 0 -1/4 5', i: 1, j: 3 } },
          { txt: 'sales table 3×4', tit: 'An matrix is an ordered data table',
            set: { modo: 'propia', txt: '12 15 9 20; 8 11 14 6; 21 17 13 19', i: 2, j: 4 } }
        ])
      ],
      guarda(function (v, ctl, out, api) {
        var A, avisos = '';
        if (v.modo === 'propia') {
          A = leeMat(v.txt, 'your matrix');
        } else {
          A = S.matPorFormula(ent(v.f, 1, MAXDIM, 3), ent(v.c, 1, MAXDIM, 4), '10i+j');
        }
        var m = A.f, n = A.c;
        var i = ent(v.i, 1, MAXDIM, 1), j = ent(v.j, 1, MAXDIM, 1);
        if (i > m) { avisos += avisoSuave('The matrix has only ' + m + (m === 1 ? ' row' : ' rows') +
          'So it has been taken $i = ' + m + '$.'); i = m; }
        if (j > n) { avisos += avisoSuave('The matrix has only ' + n + (n === 1 ? ' column' : ' columns') +
          'So it has been taken $j = ' + n + '$.'); j = n; }
        if (v.modo === 'propia') {
          avisos += avisoSuave('In the <i>my matrix</i> mode, the dimension is marked by what you write: ' +
            'this matrix is of $' + S.dimTex(A) + '$, and row and column sliders are not used.');
        }
        var val = A.a[i - 1][j - 1];
        var cl = S.clasifica(A);

        var h = enun('A matrix is an <b>table of numbers sorted into rows and columns</b>. ' +
          'Each element has a name, $a_{ij}$, in which the first index is the <b> row</b> and ' +
          'the second one <b>column</b>. Never the other way around.');
        h += avisos;

        h += figuraMat(A, {
          titulo: 'Dimension Matrix ' + m + ' × ' + n,
          subtitulo: 'row ' + i + ' in blue, column ' + j + ' in orange; press a cell to move',
          filaHi: [i - 1], colHi: [j - 1],
          marcas: [{ i: i - 1, j: j - 1, col: COL.rojo, fondo: 'rgba(198,40,40,.10)', grosor: 3.4 }],
          nombre: 'A',
          pie: 'The marked element is a' + i + j + ' = ' + llano(val),
          label: 'Matrix with the row and column of the selected element highlighted',
          cap: 'The highlighted element is $a_{' + i + j + '} = ' + FT(val) +
            '$: crossing the Row $' + i + '$ with the column $' + j + '$.'
        });
        celdasPulsables(api, 'i', 'j');

        h += S.resultado(K('a_{' + i + j + '} = ' + FT(val)),
          'row element ' + i + ' and the column ' + j);

        h += S.kvs([
          'dimension ' + K(S.dimTex(A)),
          'rows: ' + K(String(m)),
          'columns: ' + K(String(n)),
          'elements: ' + K(m + ' \\cdot ' + n + ' = ' + (m * n)),
          cl.cuadrada ? S.badge('square Order ' + m, 'si') : S.badge('rectangular', 'info')
        ]);

        h += S.expr('Shortened notation',
          'A = (a_{ij})_{' + m + ' \\times ' + n + '} = ' +
          S.matTex(A, { marca: [[i - 1, j - 1]] }));

        /* lectura de la fila y de la columna elegidas */
        var fila = A.a[i - 1].map(function (x, k) {
          return '$a_{' + i + (k + 1) + '} = ' + FT(x) + '$';
        }).join(', &nbsp; ');
        var colu = [], k;
        for (k = 0; k < m; k++) colu.push('$a_{' + (k + 1) + j + '} = ' + FT(A.a[k][j - 1]) + '$');

        h += rejilla2([
          tarjeta('Row ' + i + ' completa', '<p>' + fila + '</p>' +
            nota('One row is traversed leaving the first index fixed and varying the second.')),
          tarjeta('Column ' + j + ' completa', '<p>' + colu.join(', &nbsp; ') + '</p>' +
            nota('One column runs leaving the second index fixed and varying the first.'))
        ]);

        h += S.tabla(['Question', 'Response'], [
          ['How many rows do you have?', K(String(m))],
          ['How many columns do you have?', K(String(n))],
          ['What is its dimension?', K(S.dimTex(A))],
          ['How many elements are there in total?', K(m + ' \\cdot ' + n + ' = ' + (m * n))],
          ['Where is he? ' + K('a_{' + i + j + '}') + '?', 'in the row ' + i + ' and the column ' + j],
          ['How much is it worth?', K(FT(val))],
          ['Is it square?', cl.cuadrada ? S.badge('yes, of order ' + m, 'si') : S.badge('no', 'no')]
        ], { thPrimera: true });

        h += nota('Pay attention to the order of the indexes: $a_{23}$ and $a_{32}$ ' +
          (m === n ? 'these are usually different elements' : 'they don\'t even exist in every matrix') +
          '. The first always counts rows; the second, columns.');
        return h;
      }));
  };

  /* ==================================================================
     3 · constructor · Matrices definidas por una fórmula
     ================================================================== */

  /* Sustitución literal de i y j en la fórmula, en TeX legible. */
  function formulaSustituida(expr, i, j) {
    var s = String(expr);
    s = s.replace(/\s+/g, '');
    s = s.replace(/i/g, '\u0001').replace(/j/g, '\u0002');
    s = s.replace(/\u0001/g, String(i)).replace(/\u0002/g, String(j));
    s = s.replace(/\*/g, ' \\cdot ');
    s = s.replace(/\^\(([^()]*)\)/g, '^{($1)}');
    s = s.replace(/\^(-?\d+)/g, '^{$1}');
    s = s.replace(/(\d)\(/g, '$1 \\cdot (');
    return s;
  }

  var FORMULAS = [
    { value: 'i+j', label: 'i + j' },
    { value: 'i*j', label: 'i · j' },
    { value: 'i-j', label: 'i − j' },
    { value: '2i-j', label: '2i − j' },
    { value: '(-1)^(i+j)', label: '(−1)^(i+j)' },
    { value: 'i^2-j', label: 'i² − j' },
    { value: 'i/j', label: 'i / j' },
    { value: '10i+j', label: '10i + j (posiciones)' },
    { value: 'otra', label: 'another formula (I write it)' }
  ];

  R.constructor = function (node) {
return S.shell(node, 'matrices defined by a formula',
      'Many matrices are not given by writing their elements, but with a <b>formula of the element ' +
      'general</b>: $a_{ij} = i + j$, $a_{ij} = i \\cdot j$, $a_{ij} = (-1)^{i+j}$… ' +
      'Choose the order with the sliders, choose a formula from the list (or mark ' +
      '<i>another formula</i> and write it yourself using only <code>and</code>, <code>j</code>, numbers and ' +
      'the signs <code>+ - * / ^ ( )</code>, for example <code>2i-j</code> or <code>(-1)^(i+j)</code>) ' +
      'and move the slider <b> uncovered</b> to see how the cell-to-cell matrix is constructed, ' +
      'in the order of reading: first all row 1, then row 2, etc.',
      [
        { id: 'f', label: 'Rows m', type: 'range', min: 1, max: 5, value: 3 },
        { id: 'c', label: 'Columns n', type: 'range', min: 1, max: 5, value: 3 },
        { id: 'sel', label: 'Formula for a_ij', type: 'select', value: 'i+j', options: FORMULAS },
        { id: 'fx', label: 'Another formula', type: 'text', value: 'i+2j', ancho: '10rem' },
        { id: 'k', label: 'Uncapped cells', type: 'range', min: 0, max: 25, value: 25 },
        escenarios([
          { txt: 'a_ij = i + j (3×3)', tit: 'The matrix comes out symmetrical', set: { f: 3, c: 3, sel: 'i+j', k: 25 } },
          { txt: 'a_ij = i · j (3×4)', tit: 'Multiplying table', set: { f: 3, c: 4, sel: 'i*j', k: 25 } },
          { txt: 'a_ij = i − j (4×4)', tit: 'Antisymmetric Sale: Diagonal of Zeros', set: { f: 4, c: 4, sel: 'i-j', k: 25 } },
          { txt: 'a_ij = (−1)^(i+j)', tit: 'The Chess Board', set: { f: 4, c: 4, sel: '(-1)^(i+j)', k: 25 } },
          { txt: 'a_ij = i / j (fracciones)', tit: 'Elements are exact fractions', set: { f: 3, c: 3, sel: 'i/j', k: 25 } },
          { txt: 'step by step (2 cells)', tit: 'Uncover the matrix slowly', set: { f: 3, c: 3, sel: '2i-j', k: 2 } },
          { txt: 'own formula i+2j', set: { f: 3, c: 4, sel: 'otra', fx: 'i+2j', k: 25 } }
        ])
      ],
      guarda(function (v) {
        var m = ent(v.f, 1, 5, 3), n = ent(v.c, 1, 5, 3);
        var expr = v.sel === 'otra' ? String(v.fx || '').trim() : String(v.sel);
        if (expr === '') {
          throw Error('You have chosen “another formula” but the box is empty. Write the formula ' +
            'of the general element with i and j, for example i+2j or (-1)^(i+j).');
        }
        var A = S.matPorFormula(m, n, expr);
        var total = m * n;
        var k = ent(v.k, 0, 25, total);
        if (k > total) k = total;

        var etiqueta = (function () {
          var e = FORMULAS.filter(function (o) { return o.value === v.sel; })[0];
          return (v.sel === 'otra' || !e) ? expr : e.label;
        })();

        var h = enun('Formula of the general element: ' + K('a_{ij} = ' + formulaSustituida(expr, 'i', 'j')) +
          ' with ' + K('i = 1, \\dots, ' + m) + ' (rows) and ' + K('j = 1, \\dots, ' + n) + ' (columns). ' +
          'Each cell is obtained by substituting its two indices in the formula.');

        h += figuraMat(A, {
          titulo: 'Construction of a' + 'ij' + ' = ' + TP(etiqueta),
          subtitulo: 'uncovered ' + k + ' of ' + total + ' cells, in order of reading',
          nombre: 'A',
          celda: function (i, j) {
            var pos = i * n + j;
            return pos < k ? llano(A.a[i][j]) : '?';
          },
          colorCelda: function (i, j) {
            var pos = i * n + j;
            if (pos < k - 1) return COL.texto;
            if (pos === k - 1) return COL.rojo;
            return '#b0bec5';
          },
          marcas: k > 0 && k <= total
            ? [{ i: Math.floor((k - 1) / n), j: (k - 1) % n, col: COL.rojo, fondo: 'rgba(198,40,40,.08)' }]
            : [],
          pulsable: false,
          label: 'Matrix constructed cell by cell from the formula',
          cap: k < total
            ? 'Remains ' + (total - k) + ' cells to calculate: move the slider to follow.'
            : 'Full Dimension Matrix $' + S.dimTex(A) + '$.'
        });

        /* pasos de las celdas ya destapadas (las 8 últimas, para no marear) */
        var desde = Math.max(0, k - 8), p, filas = [];
        for (p = desde; p < k; p++) {
          var i2 = Math.floor(p / n), j2 = p % n;
          filas.push([
            K('a_{' + (i2 + 1) + (j2 + 1) + '}'),
            'row ' + (i2 + 1) + ', column ' + (j2 + 1),
            K(formulaSustituida(expr, i2 + 1, j2 + 1)),
            K(FT(A.a[i2][j2]))
          ]);
        }
        if (filas.length) {
          h += S.tabla(['Element', 'Position', 'It is substituted', 'Okay'], filas, { thPrimera: false });
          if (desde > 0) h += nota('They are shown ' + filas.length + ' last calculations; the previous ones are the same.');
        } else {
          h += nota('Move the slider <b>opened cells</b> to start building the matrix.');
        }

        if (k >= total) {
          h += S.expr('Full Matrix', 'A = ' + S.matTex(A));
          var cl = S.clasifica(A);
          var etiquetas = cl.nombres.length ? cl.nombres.join(', ') : 'without special labels';
          h += S.kvs([
            'dimension ' + K(S.dimTex(A)),
            'tipo: ' + esc(etiquetas),
            cl.cuadrada ? 'traza ' + K('\\operatorname{tr}(A) = ' + FT(cl.traza)) : 'not square: no trace'
          ]);
          if (cl.simetrica) h += nota('Note: the formula is <b>symmetrical in $i$ and $j$</b> (by swapping them ' +
            'the same goes for the matrix $a_{ij} = a_{ji}$.');
          if (cl.antisimetrica) h += nota('The formula changes sign by swapping $i$ and $j$, so ' +
            'the matrix is <b> antisymmetric</b>:$a_{ij} = -a_{ji}$ and the diagonal is zeros.');
        }
        return h;
      }));
  };

  /* ==================================================================
     4 · igualdad · Igualdad de matrices
     ================================================================== */

  var INCOG = ['x', 'y', 'z', 't'];

  /* Lee un elemento que puede llevar UNA incógnita: «3», «-1/2», «x»,
     «2x», «x+1», «3z-2», «0,5t». Devuelve {k, b, v} con k·v + b. */
  function leeElem(tok, fila, col) {
    var s = String(tok).trim().toLowerCase()
      .replace(/[−–—]/g, '-').replace(/\s+/g, '').replace(/·/g, '*');
    if (s === '') throw Error('There is an empty box in the position (' + fila + ', ' + col + ').');
    var letras = s.replace(/[^a-z]/g, '').split('');
    var vistas = [], i;
    for (i = 0; i < letras.length; i++) {
      if (INCOG.indexOf(letras[i]) < 0) {
        throw Error('In the position (' + fila + ', ' + col + ') the letter "' + letras[i] +
          '», and only the unknowns x, y, z, t are allowed here. Write for example x, 2x, x+1 or a number.');
      }
      if (vistas.indexOf(letras[i]) < 0) vistas.push(letras[i]);
    }
    if (vistas.length > 1) {
      throw Error('In the position (' + fila + ', ' + col + 'There are two distinct unknowns (' +
        vistas.join(' and ') + '). In this applet each box carries at most one unknown: ' +
        'write for example 2x-1.');
    }
    /* troceamos en términos conservando el signo */
    var t = s.replace(/-/g, '+-').split('+').filter(function (u) { return u !== ''; });
    var k = new Frac(0), b = new Frac(0), variable = vistas[0] || null;
    t.forEach(function (u) {
      var neg = false;
      if (u.charAt(0) === '-') { neg = true; u = u.slice(1); }
      if (u === '') throw Error('I don\'t understand the box."' + tok + 'of the position (' + fila +
        ', ' + col + '). Write a number (3, -2, 0.5, 3/4) or something like 2x-1.');
      var tieneVar = /[a-z]/.test(u);
      var num = u.replace(/[a-z]/g, '').replace(/\*/g, '');
      var val;
      if (num === '') val = new Frac(1);
      else val = F(num);
      if (neg) val = val.opuesto();
      if (tieneVar) k = k.mas(val); else b = b.mas(val);
    });
    if (variable && cero(k)) variable = null;
    return { k: k, b: b, v: variable };
  }

  /* Trocea el texto de una matriz con incógnitas en una rejilla de
     cadenas, con las mismas reglas de separación que S.parseMat. */
  function rejillaTexto(txt, nombre) {
    var t = String(txt === undefined ? '' : txt).trim()
      .replace(/[\r\n]+/g, ';').replace(/[−–—]/g, '-');
    if (t === '') throw Error('Missing ' + nombre + '. Write for example x2; 3y.');
    var filas = t.split(';').map(function (f) { return f.trim(); })
      .filter(function (f) { return f !== ''; });
    var g = filas.map(function (f) {
      return f.split(/[\s,\t]+/).filter(function (u) { return u !== ''; });
    });
    var n = g[0].length, i;
    for (i = 1; i < g.length; i++) {
      if (g[i].length !== n) {
        throw Error('En ' + nombre + ' row 1 has ' + n + ' elements and row ' + (i + 1) +
          ' tiene ' + g[i].length + '. All rows in an matrix must have the same number ' +
          'of elements: write for example x 2; 3 y.');
      }
    }
    if (g.length > MAXDIM || n > MAXDIM) {
      throw Error('To make the figure read well, ' + nombre + ' can have as much ' +
        MAXDIM + ' rows and ' + MAXDIM + ' columns.');
    }
    return g;
  }
  function elemTexIncog(e) {
    if (!e.v) return FT(e.b);
    var cuerpo = (e.k.n === 1n && e.k.d === 1n) ? e.v
      : ((e.k.n === -1n && e.k.d === 1n) ? '-' + e.v : FT(e.k) + e.v);
    if (cero(e.b)) return cuerpo;
    return cuerpo + (e.b.n < 0n ? ' - ' + FT(e.b.opuesto()) : ' + ' + FT(e.b));
  }
  function elemTxtIncog(e) { return TP(elemTexIncog(e).replace(/\\frac\{(-?\d+)\}\{(\d+)\}/g, '$1/$2')); }

  R.igualdad = function (node) {
return S.shell(node, 'Equality of matrices',
      'Two matrices are the same when they have <b>the same dimension</b> and <b>all their elements ' +
      'match one by one</b>. Write each matrix in rows, separating the rows with <code>;</code>: ' +
      '<code>x 2; 3 y</code> y <code>5 2; 3 -1</code>. Boxes can be numbers ' +
      '(<code>3</code>, <code>-2</code>, <code>0.5</code>, <code>3/4</code>) or carry an unknown ' +
      '<code>x</code>, <code>and</code>, <code>z</code>, <code>t</code>, single or with coefficient and term ' +
      '<code>2x</code>, <code>x+1</code>, <code>3z-2</code>. The applet compares first ' +
      'and then sets an equation for each position.',
      [
        { id: 'a', label: 'Matrix A', type: 'text', value: 'x 2; 3 y', ancho: '15rem' },
        { id: 'b', label: 'Matrix B', type: 'text', value: '5 2; 3 -1', ancho: '15rem' },
        escenarios([
          { txt: 'single case', tit: 'Two direct unknowns', set: { a: 'x 2; 3 y', b: '5 2; 3 -1' } },
          { txt: 'four unknowns', tit: 'x, y, z and t at the same time', set: { a: 'x y; z t', b: '1 -2; 0 7' } },
          { txt: 'with coefficients', tit: 'Equations of type 2x = 6', set: { a: '2x 3y; z-1 4', b: '6 -9; 2 4' } },
          { txt: 'impossible: dimensions', tit: 'They can never be the same', set: { a: '1 2 3; 4 5 6', b: '1 2; 3 4' } },
          { txt: 'impossible: contradiction', tit: 'Position (2,2) does not square', set: { a: 'x 1; 2 3', b: '4 1; 2 5' } },
          { txt: 'contradiction in the unknown', tit: 'x should be worth two things', set: { a: 'x 1; x 3', b: '2 1; 5 3' } },
          { txt: 'fractional Solutions', set: { a: '2x 1; 3 4y', b: '1 1; 3 -2' } },
          { txt: 'they are already the same', tit: 'No questions and element to element', set: { a: '1 2; 3 4', b: '1 2; 3 4' } }
        ])
      ],
      guarda(function (v) {
        var GA = rejillaTexto(v.a, 'the A matrix');
        var GB = rejillaTexto(v.b, 'the B matrix');
        var fa = GA.length, ca = GA[0].length, fb = GB.length, cb = GB[0].length;

        var h = enun('Two matrices are compared. First the dimension; only if it matches does it make sense ' +
          'compare element to element.');
        h += S.kvs([
          'A es ' + K(fa + ' \\times ' + ca),
          'B is for ' + K(fb + ' \\times ' + cb),
          (fa === fb && ca === cb) ? S.badge('the same dimension', 'si') : S.badge('different dimensions', 'no')
        ]);

        if (fa !== fb || ca !== cb) {
          h += S.expr('Conclusion', 'A \\ne B');
          h += S.paso(1, 'The matrix $A$ is of dimension $' + fa + ' \\times ' + ca + '$ and the matrix $B$ is of ' +
            'dimension $' + fb + ' \\times ' + cb + '$.', 'ap-paso-clave');
          h += S.paso(2, 'Two matrices of <b> different dimensions are never equal</b>, by many numbers ' +
            'there is not even a correspondence between their positions. ' +
            'No need to look at any element.', 'ap-paso-clave');
          h += nota('For equality to make sense, write the two matrices with the same number ' +
            'of rows and columns, for example <code>x 2; 3y</code> and <code>5 2; 3 -1</code>.');
          return h;
        }

        /* ecuación por posición */
        var i, j, filas = [], asign = {}, choques = [], trivialesFalsas = [], libres = [];
        for (i = 0; i < fa; i++) {
          for (j = 0; j < ca; j++) {
            var EA = leeElem(GA[i][j], i + 1, j + 1);
            var EB = leeElem(GB[i][j], i + 1, j + 1);
            var pos = '(' + (i + 1) + ', ' + (j + 1) + ')';
            var ecu = elemTexIncog(EA) + ' = ' + elemTexIncog(EB);
            var incog = EA.v || EB.v;
            var k = EA.k.menos(EB.k);            /* k·v = b_B - b_A */
            var b = EB.b.menos(EA.b);
            var res, clase = '';
            if (EA.v && EB.v && EA.v !== EB.v) {
              throw Error('In the position ' + pos + ' two distinct unknowns are compared (' + EA.v +
                ' and ' + EB.v + '). This applet resolves positions in which an unknown is compared ' +
                'with a number or with itself: write for example 2x in A and 6 in B.');
            }
            if (!incog) {
              if (igualF(EA.b, EB.b)) { res = S.badge('is met', 'si'); clase = 'ap-ok-row'; }
              else {
                res = S.badge('imposible: ' + FT(EA.b) + ' ≠ ' + FT(EB.b), 'no');
                trivialesFalsas.push({ pos: pos, i: i, j: j, a: EA.b, b: EB.b });
              }
            } else if (cero(k)) {
              if (cero(b)) { res = S.badge('it is always fulfilled', 'info'); libres.push(incog); }
              else {
                res = S.badge('imposible', 'no');
                trivialesFalsas.push({ pos: pos, i: i, j: j, a: EA.b, b: EB.b });
              }
            } else {
              var val = b.entre(k);
              res = K(incog + ' = ' + FT(val));
              clase = 'ap-ok-row';
              if (!asign[incog]) asign[incog] = [];
              asign[incog].push({ val: val, pos: pos, i: i, j: j });
            }
            filas.push({ clase: clase, celdas: [pos, K(ecu), res] });
          }
        }

        h += S.tabla(['Position', 'The equation that arises', 'Consequence'], filas, { thPrimera: false });

        /* contradicciones entre valores de una misma incógnita */
        Object.keys(asign).forEach(function (u) {
          var lista = asign[u], p;
          for (p = 1; p < lista.length; p++) {
            if (!igualF(lista[p].val, lista[0].val)) {
              choques.push({ u: u, a: lista[0], b: lista[p] });
              break;
            }
          }
        });

        var vars = Object.keys(asign);
        var posibles = choques.length === 0 && trivialesFalsas.length === 0;

        if (!posibles) {
          h += S.expr('Conclusion', 'A \\ne B \\quad \\text{for any value of the unknowns}');
          trivialesFalsas.forEach(function (c, p) {
            h += S.paso(p + 1, 'In the position ' + c.pos + ' we have to compare two fixed numbers ' +
              'and do not match: $' + FT(c.a) + ' \\ne ' + FT(c.b) + '$. No question can fix it.',
              'ap-paso-avi');
          });
          choques.forEach(function (c, p) {
            h += S.paso(trivialesFalsas.length + p + 1,
              'The unknown $' + c.u + '$ it should be worth $' + FT(c.a.val) + '$ by the position ' + c.a.pos +
              ' y $' + FT(c.b.val) + '$ by the position ' + c.b.pos + ' at the same time, which is impossible.',
              'ap-paso-avi');
          });
          h += nota('Remember: matrix equality requires that <b> all</b> positions square. ' +
            'It is enough that one fails for the matrices to be different.');
          return h;
        }

        if (!vars.length) {
          h += S.expr('Conclusion', 'A = B');
          h += nota('All positions coincide y there is no question to be determined: ' +
            'the two matrices are <b>equals</b>.');
          return h;
        }

        var sol = vars.map(function (u) { return u + ' = ' + FT(asign[u][0].val); }).join(', \\quad ');
        h += S.resultado(K(sol), vars.length === 1 ? 'value that makes the two matrices equal'
          : 'values that make the two matrices equal');
        h += S.expr('Solution', sol);

        /* matrices ya sustituidas */
        var valores = {};
        vars.forEach(function (u) { valores[u] = asign[u][0].val; });
        function sustituye(G) {
          var a = [], p, q;
          for (p = 0; p < G.length; p++) {
            a.push([]);
            for (q = 0; q < G[p].length; q++) {
              var E = leeElem(G[p][q], p + 1, q + 1);
              var val = E.v ? E.k.por(valores[E.v] || new Frac(0)).mas(E.b) : E.b;
              a[p].push(val);
            }
          }
          return S.matDe(a);
        }
        var MA = sustituye(GA), MB = sustituye(GB);
        var dif = S.difIguales(MA, MB);

        h += figuraMats([
          { A: MA, nombre: 'A (already substituted)', rot: true, pulsable: false },
          { A: MB, nombre: 'B', op: '=', rot: false, pulsable: false,
            marcas: dif.map(function (d) { return { i: d[0], j: d[1], col: COL.rojo }; }) }
        ], {
          titulo: 'The two matrices with the substituted unknowns',
          subtitulo: dif.length ? 'remain ' + dif.length + ' positions not squared' : 'they are in all positions',
          pie: dif.length ? 'They are not yet the same' : 'A = B, element to element',
          label: 'Comparison of the two matrices after substituting unknowns',
          cap: dif.length ? 'Check the marked positions.' : 'These values are met $A = B$.'
        });

        vars.forEach(function (u, p) {
          h += S.paso(p + 1, 'The position ' + asign[u][0].pos + ' forces it to $' + u + ' = ' +
            FT(asign[u][0].val) + '$.', p === vars.length - 1 ? 'ap-paso-clave' : '');
        });
        if (libres.length) {
          h += nota('Any position is held regardless of the value of the unknown (an identity) ' +
            '$0 = 0$: These positions do not provide information.');
        }
        h += nota('Check: when substituting, the two matrices are left ' +
          (dif.length === 0 ? 'the same, so the solution is correct.'
            : 'they are still different; check the writing.'));
        return h;
      }));
  };

  /* ==================================================================
     5 · clasifica · Clasificador de matrices (con modo reto)
     ================================================================== */

  var PROPS = [
    { id: 'cuadrada', nom: 'cuadrada', reto: 'gCuad' },
    { id: 'fila', nom: 'row Matrix' },
    { id: 'columna', nom: 'column Matrix' },
    { id: 'rectangular', nom: 'rectangular' },
    { id: 'nula', nom: 'nula' },
    { id: 'diagonal', nom: 'diagonal', reto: 'gDiag' },
    { id: 'escalar', nom: 'escalar' },
    { id: 'identidad', nom: 'identidad' },
    { id: 'triangularSup', nom: 'triangular Top', reto: 'gTsup' },
    { id: 'triangularInf', nom: 'lower Triangular', reto: 'gTinf' },
    { id: 'simetrica', nom: 'symmetric', reto: 'gSim' },
    { id: 'antisimetrica', nom: 'antisymmetric', reto: 'gAnti' },
    { id: 'regular', nom: 'regular (has inverse)', reto: 'gReg' },
    { id: 'singular', nom: 'singular (has no inverse)' }
  ];

  R.clasifica = function (node) {
return S.shell(node, 'Matrix Sorter',
      COMO_MAT + ' The applet lists <b>all</b> the labels that correspond to the matrix ' +
      '(row, column, rectangular, square, null, diagonal, scalar, identity, triangular top) ' +
      'or lower, symmetrical, antisymmetric, regular or singular) and explains each “yes” and each “no”. ' +
      'If you activate the <b>challenge Mode</b>, first you check the boxes that you think are met y ' +
      'then tap <i>unstop</i> to see your bookmark.',
      [
        { id: 'txt', label: 'Matrix', type: 'text', value: '2 0 0; 0 3 0; 0 0 -1', ancho: '18rem' },
        { id: 'reto', label: 'Challenge Mode', type: 'check', value: false },
        { id: 'gCuad', label: 'square?', type: 'check', value: false },
        { id: 'gDiag', label: 'Diagonal?', type: 'check', value: false },
        { id: 'gTsup', label: 'Triang. superior?', type: 'check', value: false },
        { id: 'gTinf', label: 'Triang. inferior?', type: 'check', value: false },
        { id: 'gSim', label: 'Symmetric?', type: 'check', value: false },
        { id: 'gAnti', label: 'Antisymmetric?', type: 'check', value: false },
        { id: 'gReg', label: 'Regular?', type: 'check', value: false },
        { id: 'destapa', label: 'Uncover', type: 'check', value: false },
        escenarios([
          { txt: 'diagonal', tit: 'Zeroes off the main diagonal', set: { txt: '2 0 0; 0 3 0; 0 0 -1', reto: false, destapa: false } },
          { txt: 'order Identity 3', set: { txt: '1 0 0; 0 1 0; 0 0 1', reto: false, destapa: false } },
          { txt: 'escalar 4I', tit: 'Diagonal with all the same elements', set: { txt: '4 0; 0 4', reto: false, destapa: false } },
          { txt: 'triangular Top', set: { txt: '1 2 3; 0 4 5; 0 0 6', reto: false, destapa: false } },
          { txt: 'lower Triangular', set: { txt: '1 0 0; 2 3 0; 4 5 6', reto: false, destapa: false } },
          { txt: 'symmetric', tit: 'Matches your transpose', set: { txt: '1 2 3; 2 5 -1; 3 -1 0', reto: false, destapa: false } },
          { txt: 'antisymmetric', tit: 'Diagonal of zeros and opposite signs', set: { txt: '0 2 -3; -2 0 5; 3 -5 0', reto: false, destapa: false } },
          { txt: 'singular', tit: 'Null determinant: has no inverse', set: { txt: '1 2; 2 4', reto: false, destapa: false } },
          { txt: 'row Matrix', set: { txt: '3 -1 0 5', reto: false, destapa: false } },
          { txt: 'null matrix 2×3', set: { txt: '0 0 0; 0 0 0', reto: false, destapa: false } },
          { txt: 'challenge: guess the labels', tit: 'Mark your answers and uncover',
            set: { txt: '0 3 -2; -3 0 1; 2 -1 0', reto: true, destapa: false, gCuad: false, gDiag: false, gTsup: false, gTinf: false, gSim: false, gAnti: false, gReg: false } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'the Matrix');
        var cl = S.clasifica(A);
        var reto = !!v.reto, destapa = !!v.destapa;

        var h = enun('Dimension Matrix ' + K(S.dimTex(A)) +
          (cl.cuadrada ? ' (order square ' + cl.orden + ')' : ' (rectangular)') + '.');

        var marcasDiag = [];
        if (cl.cuadrada) {
          var d;
          for (d = 0; d < A.f; d++) marcasDiag.push({ i: d, j: d, col: COL.azul, fondo: 'rgba(25,118,210,.10)' });
        }
        h += figuraMat(A, {
          titulo: 'Matrix to be classified',
          subtitulo: cl.cuadrada ? 'the main diagonal is marked in blue' : 'rectangular matrix: no main diagonal to study',
          nombre: 'A', marcas: marcasDiag, pulsable: false,
          pie: 'Dimension ' + A.f + ' × ' + A.c + (cl.cuadrada ? ' · traza ' + llano(cl.traza) : ''),
          label: 'Matrix to be sorted',
          cap: 'Dimension $' + S.dimTex(A) + '$' + (cl.cuadrada
            ? ', determinant $\\det(A) = ' + FT(cl.det) + '$ and range $\\operatorname{rg}(A) = ' + cl.rango + '$.'
            : ' and range $\\operatorname{rg}(A) = ' + cl.rango + '$.')
        });

        if (reto && !destapa) {
          h += tarjeta('Challenge Mode', '<p>Check the boxes above for the properties you think ' +
            'this is the matrix and then it activates <b>Display</b>. Think of the usual order: ' +
            'Is it square, does it have zeros outside the diagonal, what happens when transposing it? ' +
            'Is its determinant zero?</p>' +
            nota('Hint: a diagonal matrix is both upper and lower triangular, ' +
              'and every diagonal matrix is symmetric.'), 'ap-card-ok');
          return h;
        }

        if (reto && destapa) {
          var aciertos = 0, ptotal = 0, filasR = [];
          PROPS.forEach(function (p) {
            if (!p.reto) return;
            ptotal++;
            var tuya = !!v[p.reto], real = !!cl[p.id];
            if (tuya === real) aciertos++;
            filasR.push({
              clase: tuya === real ? 'ap-ok-row' : '',
              celdas: [
                p.nom,
                tuya ? 'yes' : 'no',
                real ? 'yes' : 'no',
                tuya === real ? S.badge('acierto', 'si') : S.badge('fallo', 'no')
              ]
            });
          });
          h += S.tabla(['Property', 'Your answer', 'The right one', 'Result'], filasR, { thPrimera: false });
          h += S.resultado(K(aciertos + '/' + ptotal), 'success in Challenge Mode');
        }

        /* etiquetas y explicaciones completas */
        h += S.kvs(cl.nombres.length
          ? cl.nombres.map(function (n) { return S.badge(n, 'si'); })
          : [S.badge('without special labels', 'info')]);

        var filas = PROPS.map(function (p) {
          var si = !!cl[p.id];
          return {
            clase: si ? 'ap-ok-row' : '',
            celdas: [p.nom, si ? S.badge('yes', 'si') : S.badge('no', 'no'),
              cl.razones[p.id] || '—']
          };
        });
        h += S.tabla(['Property', 'Is it true?', 'Why'], filas, { thPrimera: false });

        h += rejilla2([
          tarjeta('Dimension and elements', '<p>' + cl.razones.dimension + '</p>'),
          tarjeta('Range', '<p>' + cl.razones.rango + '</p>')
        ]);
        if (cl.cuadrada) {
          h += rejilla2([
            tarjeta('Trace', '<p>' + cl.razones.traza + '</p>' +
              S.expr('Sum of the main diagonal', '\\operatorname{tr}(A) = ' +
                S.sumandosTex(S.diagPrincipal(A).map(function (x) { return FT(x); })) + ' = ' + FT(cl.traza))),
            tarjeta('Determinant and inverse', '<p>' + cl.razones.regular + '</p>' +
              S.expr('Determinant', '\\det(A) = ' + FT(cl.det)))
          ]);
        }
        h += S.expr('Transposed, to compare', 'A^t = ' + S.matTex(S.matTrans(A)));
        return h;
      }));
  };

  /* ==================================================================
     6 · cuadradas · Matrices cuadradas notables
     ================================================================== */

  var TIPOS = [
    { value: 'identidad', nom: 'identidad', def: 'Diagonal with ones on the main diagonal: $I_n$.', prop: 'identidad' },
    { value: 'escalar', nom: 'escalar', def: 'Diagonal with all diagonal elements equal: $kI_n$.', prop: 'escalar' },
    { value: 'diagonal', nom: 'diagonal', def: 'All elements outside the main diagonal are zero.', prop: 'diagonal' },
    { value: 'triangular', nom: 'triangular Top', def: 'All elements below the main diagonal are zero.', prop: 'triangularSup' },
    { value: 'triangularInf', nom: 'lower Triangular', def: 'All elements above the main diagonal are zero.', prop: 'triangularInf' },
    { value: 'simetrica', nom: 'symmetric', def: 'Matches your transpose: $a_{ij} = a_{ji}$.', prop: 'simetrica' },
    { value: 'antisimetrica', nom: 'antisymmetric', def: 'Change sign when transposing: $a_{ij} = -a_{ji}$, with the diagonal of zeros.', prop: 'antisimetrica' },
    { value: 'nula', nom: 'nula', def: 'All its elements are worth zero.', prop: 'nula' },
    { value: 'regular', nom: 'regular', def: 'Its determinant is not zero, so it has inverse.', prop: 'regular' },
    { value: 'singular', nom: 'singular', def: 'Its determinant is zero: it has no inverse.', prop: 'singular' }
  ];
  function tipoDe(valor) {
    var t = TIPOS.filter(function (o) { return o.value === valor; })[0];
    return t || TIPOS[0];
  }
  function ejemploDe(tipo, n) {
    if (tipo === 'nula') return S.matNula(n, n);
    if (tipo === 'triangularInf') return S.matTrans(S.matAleatoria(n, n, { min: -4, max: 6, tipo: 'triangular' }));
    return S.matAleatoria(n, n, { min: -4, max: 6, tipo: tipo });
  }

  R.cuadradas = function (node) {
return S.shell(node, 'Notable square matrices',
      'A matrix <b>square</b> has as many rows as columns, and then two objects appear ' +
      'new: the <b>main Diagonal</b> (the Elements $a_{11}, a_{22}, \\dots, a_{nn}$) and the ' +
      '<b>secondary Diagonal</b> (those that go from the top right to the bottom left). ' +
      'Choose a type, tap <b>Generate example</b> and study the matrix that comes out, then edit it by hand ' +
      'check to see if it’s still that type. ' + COMO_MAT,
      [
        { id: 'tipo', label: 'Type', type: 'select', value: 'diagonal',
          options: TIPOS.map(function (t) { return { value: t.value, label: t.nom }; }) },
        { id: 'n', label: 'Order n', type: 'range', min: 2, max: 5, value: 3 },
        { id: 'txt', label: 'Matrix', type: 'text', value: '2 0 0; 0 -3 0; 0 0 5', ancho: '18rem' },
        { id: 'dp', label: 'Main Diagonal', type: 'check', value: true },
        { id: 'ds', label: 'Secondary Diagonal', type: 'check', value: true },
        { id: 'gen', label: 'Generate example', type: 'button', click: function (ctl) {
          var n = ent(ctl.n && ctl.n.value, 2, 5, 3);
          var tipo = (ctl.tipo && ctl.tipo.value) || 'diagonal';
          try { pon(ctl, { txt: S.matTxt(ejemploDe(tipo, n)) }); } catch (e) { /* se avisa al calcular */ }
        } },
        escenarios([
          { txt: 'identity Order 4', set: { tipo: 'identidad', n: 4, txt: '1 0 0 0; 0 1 0 0; 0 0 1 0; 0 0 0 1', dp: true, ds: true } },
          { txt: 'escalar 3I', set: { tipo: 'escalar', n: 3, txt: '3 0 0; 0 3 0; 0 0 3', dp: true, ds: true } },
          { txt: 'diagonal', set: { tipo: 'diagonal', n: 3, txt: '2 0 0; 0 -3 0; 0 0 5', dp: true, ds: true } },
          { txt: 'triangular Top', set: { tipo: 'triangular', n: 3, txt: '1 2 3; 0 4 5; 0 0 6', dp: true, ds: false } },
          { txt: 'lower Triangular', set: { tipo: 'triangularInf', n: 3, txt: '1 0 0; 2 3 0; 4 5 6', dp: true, ds: false } },
          { txt: 'symmetric', set: { tipo: 'simetrica', n: 3, txt: '1 2 3; 2 0 -1; 3 -1 4', dp: true, ds: true } },
          { txt: 'antisymmetric', set: { tipo: 'antisimetrica', n: 3, txt: '0 2 -3; -2 0 1; 3 -1 0', dp: true, ds: true } },
          { txt: 'null of order 3', set: { tipo: 'nula', n: 3, txt: '0 0 0; 0 0 0; 0 0 0', dp: true, ds: true } },
          { txt: 'singular', tit: 'Proportional rows: determinant 0', set: { tipo: 'singular', n: 3, txt: '1 2 3; 2 4 6; 0 1 1', dp: true, ds: true } },
          { txt: 'it is no longer diagonal', tit: 'One element is out of place', set: { tipo: 'diagonal', n: 3, txt: '2 0 7; 0 -3 0; 0 0 5', dp: true, ds: true } }
        ])
      ],
      guarda(function (v) {
        var T = tipoDe(v.tipo);
        var A = leeMat(v.txt, 'the Matrix', { cuadrada: true });
        var n = A.f;
        var cl = S.clasifica(A);
        var dp = S.diagPrincipal(A), ds = S.diagSecundaria(A);
        var cumple = !!cl[T.prop];

        var marcas = [], i;
        if (v.dp) for (i = 0; i < n; i++) marcas.push({ i: i, j: i, col: COL.azul, fondo: 'rgba(25,118,210,.13)', grosor: 3.4 });
        if (v.ds) for (i = 0; i < n; i++) marcas.push({ i: i, j: n - 1 - i, col: COL.morado, grosor: 2.6 });

        var h = enun('Type chosen: <b>' + esc(T.nom) + '</b>. ' + T.def);

        h += figuraMat(A, {
          titulo: 'Square Order Matrix ' + n,
          subtitulo: (v.dp ? 'main diagonal in blue' : '') +
            (v.dp && v.ds ? ' · ' : '') + (v.ds ? 'secondary diagonal in purple' : ''),
          nombre: 'A', marcas: marcas, pulsable: false,
          pie: 'Trace (sum of main diagonal) = ' + llano(cl.traza),
          label: 'Square matrix with its two diagonals highlighted',
          cap: 'The main diagonal is $a_{11}, a_{22}, \\dots, a_{' + n + n + '}$; high School is about ' +
            '$a_{1' + n + '}$ a $a_{' + n + '1}$. Only the main one intervenes in the trace.'
        });
        h += S.leyenda([
          [COL.azul, 'main diagonal: ' + K(dp.map(function (x) { return FT(x); }).join(',\\; '))],
          [COL.morado, 'secondary Diagonal: ' + K(ds.map(function (x) { return FT(x); }).join(',\\; '))]
        ]);

        h += S.kvs([
          'orden ' + K(String(n)),
          'traza ' + K('\\operatorname{tr}(A) = ' + FT(cl.traza)),
          'determinante ' + K('\\det(A) = ' + FT(cl.det)),
          'rank ' + K('\\operatorname{rg}(A) = ' + cl.rango),
          cumple ? S.badge('yes it is ' + T.nom, 'si') : S.badge('it is no longer ' + T.nom, 'no')
        ]);

        h += S.expr('Trace', '\\operatorname{tr}(A) = ' +
          S.sumandosTex(dp.map(function (x) { return FT(x); })) + ' = ' + FT(cl.traza));

        h += (cumple
          ? tarjeta('It\'s still ' + T.nom + '?', '<p>' + S.badge('yes', 'si') + ' ' +
            (cl.razones[T.prop] || '') + '</p>', 'ap-card-ok')
          : tarjeta('It\'s still ' + T.nom + '?', '<p>' + S.badge('no', 'no') + ' ' +
            (cl.razones[T.prop] || '') + '</p>' +
            nota('Edit the matrix or press <b>Generate example</b> to get another of the chosen type.'),
            'ap-card-ko'));

        h += S.kvs(cl.nombres.length
          ? cl.nombres.map(function (x) { return S.badge(x, 'info'); })
          : [S.badge('without special labels', 'info')]);

        h += S.tabla(['Element', 'Main Diagonal', 'Secondary Diagonal'],
          dp.map(function (x, k) {
            return ['position ' + (k + 1),
              K('a_{' + (k + 1) + (k + 1) + '} = ' + FT(x)),
              K('a_{' + (k + 1) + (n - k) + '} = ' + FT(ds[k]))];
          }), { thPrimera: true });

        h += nota('The trace only adds to the <b>main Diagonal</b>: high school does not intervene. ' +
          'And eye, the order of a square matrix is its number of rows (or columns), not its dimension ' +
          'written as a product.');
        return h;
      }));
  };

  /* ==================================================================
     7 · transpuesta · Transposición de matrices
     ================================================================== */
  R.transpuesta = function (node) {
return S.shell(node, 'Transposition of matrices',
      'The <b>transpose</b> $A^t$ is obtained by changing rows by columns: row 1 of $A$ becomes ' +
      'column 1 of $A^t$, row 2 of column 2, etc. Write the matrices by rows: ' +
      '<code>1 2 3; 4 5 6</code> and <code>0 1 -1; 2 0 3</code> (fractions are allowed: ' +
      '<code>1/2 3; 0 -2</code>). Move the slider <b> row i</b> to see the row $i$ of $A$ at once ' +
      'and column $i$ of $A^t$, and choose below which property you want to check with your own matrices.',
      [
        { id: 'a', label: 'Matrix A', type: 'text', value: '1 2 3; 4 5 6', ancho: '15rem' },
        { id: 'b', label: 'Matrix B', type: 'text', value: '0 1 -1; 2 0 3', ancho: '15rem' },
        { id: 'i', label: 'Row and A', type: 'range', min: 1, max: MAXDIM, value: 1 },
        { id: 'prop', label: 'Property', type: 'select', value: 'doble', options: [
          { value: 'doble', label: '(Aᵗ)ᵗ = A' },
          { value: 'suma', label: '(A+B)ᵗ = Aᵗ + Bᵗ' },
          { value: 'producto', label: '(A·B)ᵗ = Bᵗ·Aᵗ' }
        ] },
        escenarios([
          { txt: 'rectangular 2×3', tit: 'The transpose is 3×2', set: { a: '1 2 3; 4 5 6', b: '0 1 -1; 2 0 3', i: 1, prop: 'doble' } },
          { txt: 'double transposition', set: { a: '1 2 3; 4 5 6', b: '0 1 -1; 2 0 3', i: 2, prop: 'doble' } },
          { txt: 'transpose of the sum', set: { a: '1 2; 3 4', b: '5 -1; 0 2', i: 1, prop: 'suma' } },
          { txt: 'product transpose', tit: 'Note: The order is reversed', set: { a: '1 2 3; 4 5 6', b: '1 0; 0 1; 2 -1', i: 1, prop: 'producto' } },
          { txt: 'symmetric matrix', tit: 'It is true Aᵗ = A', set: { a: '1 2 3; 2 0 -1; 3 -1 4', b: '1 0 0; 0 1 0; 0 0 1', i: 2, prop: 'doble' } },
          { txt: 'matrix row y its column', set: { a: '3 -1 0 5', b: '1 1 1 1', i: 1, prop: 'suma' } },
          { txt: 'incompatible dimensions', tit: 'It cannot be added here', set: { a: '1 2 3; 4 5 6', b: '1 2; 3 4', i: 1, prop: 'suma' } }
        ])
      ],
      guarda(function (v, ctl, out, api) {
        var A = leeMat(v.a, 'the A matrix');
        var At = S.matTrans(A);
        var i = ent(v.i, 1, MAXDIM, 1);
        if (i > A.f) i = A.f;

        var h = enun('Transpose is <b> write the rows as columns </b>. If $A$ is of dimension ' +
          K(S.dimTex(A)) + ', then $A^t$ is of dimension ' + K(S.dimTex(At)) + ': the dimensions ' +
          'are exchanged.');

        h += figuraMats([
          { A: A, nombre: 'A', rot: true, filaHi: [i - 1], pulsable: true },
          { A: At, nombre: 'At (transposed)', rot: true, colHi: [i - 1], pulsable: false }
        ], {
          titulo: 'The Row ' + i + ' a is the column ' + i + ' at',
          subtitulo: 'A es ' + A.f + ' × ' + A.c + ' and At is ' + At.f + ' × ' + At.c,
          pie: 'Row ' + i + ' from A: ' + A.a[i - 1].map(function (x) { return llano(x); }).join('  '),
          label: 'An matrix and its transpose, with the corresponding row and column highlighted',
          cap: 'The elements comply $(A^t)_{ji} = a_{ij}$: the one in the row $i$ and the column $j$ ' +
            'go to row $j$ and column $i$.'
        });
        /* Pulsando una celda de A se elige su fila: la columna gemela de
           A^t se resalta al instante. */
        celdasPulsables(api, 'i', null);

        h += rejilla2([
          tarjeta('Matrix A', S.expr('', 'A = ' + S.matTex(A), false) +
            nota('Dimension $' + S.dimTex(A) + '$.')),
          tarjeta('Transposed Aᵗ', S.expr('', 'A^t = ' + S.matTex(At), false) +
            nota('Dimension $' + S.dimTex(At) + '$.'))
        ]);

        var fila = A.a[i - 1].map(function (x, k) { return '$a_{' + i + (k + 1) + '} = ' + FT(x) + '$'; });
        h += nota('The Row ' + i + ' $A$ is ' + fila.join(', ') + ', and those same numbers form the ' +
          'column ' + i + ' $A^t$ in the same order.');

        /* propiedades */
        if (v.prop === 'doble') {
          var Att = S.matTrans(At);
          var ok = S.matIgual(Att, A);
          h += tarjeta('Property: transpose of transpose',
            S.expr('Calculation', '(A^t)^t = ' + S.matTex(Att)) +
            '<p>' + (ok ? S.badge('is met (A^t)^t = A', 'si') : S.badge('something is missing', 'no')) +
            ' Transposing twice returns you to the starting point: rows move to columns and ' +
            'the columns again to rows.</p>', ok ? 'ap-card-ok' : 'ap-card-ko');
        } else {
          var B;
          try { B = leeMat(v.b, 'the B matrix'); }
          catch (e) {
            return h + avisoSuave('To check this property you also need the matrix $B$. ' +
              esc(e.message));
          }
          var Bt = S.matTrans(B);
          if (v.prop === 'suma') {
            if (A.f !== B.f || A.c !== B.c) {
              h += tarjeta('Property: transposed from a sum',
                '<p>' + S.badge('cannot be added', 'no') + ' The matrix $A$ is of $' + S.dimTex(A) +
                '$ and the matrix $B$ is of $' + S.dimTex(B) + '$. Adding two matrices requires that ' +
                'have the <b>the same dimension</b>, because the sum is made element by element. ' +
                'Write $B$ with ' + A.f + ' rows and ' + A.c + ' columns, for example <code>' +
                esc(S.matTxt(S.matNula(A.f, A.c))) + '</code>.</p>', 'ap-card-ko');
            } else {
              var Sm = S.matSuma(A, B), izq = S.matTrans(Sm), der = S.matSuma(S.matTrans(A), Bt);
              var ok2 = S.matIgual(izq, der);
              h += tarjeta('Property: transposed from a sum',
                S.expr('First it is added and then it is transposed', '(A + B)^t = ' + S.matTex(Sm) + '^t = ' + S.matTex(izq)) +
                S.expr('First it transposes and then it adds', 'A^t + B^t = ' + S.matTex(S.matTrans(A)) +
                  ' + ' + S.matTex(Bt) + ' = ' + S.matTex(der)) +
                '<p>' + (ok2 ? S.badge('coinciden', 'si') + ' ' + K('(A+B)^t = A^t + B^t') : S.badge('do not match', 'no')) +
                ' The order of the summands does not matter: transpose respects the sum.</p>',
                ok2 ? 'ap-card-ok' : 'ap-card-ko');
            }
          } else {
            if (A.c !== B.f) {
              h += tarjeta('Ownership: transposed of a product',
                '<p>' + S.badge('it cannot be multiplied', 'no') + ' $A$   s $' + S.dimTex(A) +
                '$ and $B$ is of $' + S.dimTex(B) + '$: to multiply $A \\cdot B$ the <b> columns of $A$</b> ' +
                '(' + A.c + ') must match the <b>rows of $B$</b> (' + B.f + '). ' +
                'Write one $B$ with ' + A.c + ' rows.</p>', 'ap-card-ko');
            } else {
              var P = S.matProd(A, B), izq2 = S.matTrans(P), der2 = S.matProd(Bt, S.matTrans(A));
              var ok3 = S.matIgual(izq2, der2);
              var mal = (Bt.c === S.matTrans(A).f) ? S.matProd(S.matTrans(A), Bt) : null;
              h += tarjeta('Ownership: transposed of a product',
                S.expr('Product and then transposition', '(A \\cdot B)^t = ' + S.matTex(P) + '^t = ' + S.matTex(izq2)) +
                S.expr('Transpose and reverse order', 'B^t \\cdot A^t = ' + S.matTex(izq2)) +
                '<p>' + (ok3 ? S.badge('coinciden', 'si') + ' ' + K('(A \\cdot B)^t = B^t \\cdot A^t') : S.badge('do not match', 'no')) +
                ' Here the <b>order is reversed </b>: first $B^t$ and then $A^t$.</p>' +
                (mal ? '<p>If it were done $A^t \\cdot B^t$ i would leave ' + K(S.matTex(mal)) +
                  ', which in general is not the same.</p>'
                  : '<p>In fact, $A^t \\cdot B^t$ it can’t even be calculated: the dimensions don’t fit.</p>'),
                ok3 ? 'ap-card-ok' : 'ap-card-ko');
            }
          }
        }

        var cl = S.clasifica(A);
        if (cl.cuadrada) {
          h += nota(cl.simetrica
            ? 'This matrix is <b>symmetric</b>: it matches its transpose, $A^t = A$.'
            : (cl.antisimetrica
              ? 'This matrix is <b> antisymmetric</b>: when transposing all signs change, $A^t = -A$.'
              : 'Compare $A$ with $A^t$: if they match, the matrix would be symmetrical.'));
        }
        return h;
      }));
  };

  /* ==================================================================
     8 · simetrica · Simetría y antisimetría
     ================================================================== */

  /* Construye una matriz de orden n reflejando el triángulo superior.
     texto = «2 3 4; 5 6; 7» (la primera fila empieza en la diagonal). */
  function desdeTriangulo(txt, n, anti) {
    var t = String(txt === undefined ? '' : txt).trim().replace(/[\r\n]+/g, ';').replace(/[−–—]/g, '-');
    if (t === '') {
      throw Error('The upper triangle is missing. Write one line per row, starting at the diagonal ' +
        'and separating the rows with ";". For order 3: 1 2 3; 4 5; 6.');
    }
    var filas = t.split(';').map(function (f) { return f.trim(); })
      .filter(function (f) { return f !== ''; });
    var i, j, esperado, a = [], leidas = [];
    for (i = 0; i < n; i++) {
      var trozos = (filas[i] === undefined ? '' : filas[i]).split(/[\s,\t]+/)
        .filter(function (u) { return u !== ''; });
      leidas.push(trozos);
    }
    for (i = 0; i < n; i++) {
      esperado = n - i;
      if (leidas[i].length !== esperado) {
        throw Error('In the upper triangle of an order matrix ' + n + 'The Row ' + (i + 1) +
          ' must have ' + esperado + (esperado === 1 ? ' element' : ' elements') +
          ' (from diagonal to the right) and you have written ' + leidas[i].length +
          '. For order ' + n + ' you have to write, for example, ' + ejemploTriangulo(n) + '.');
      }
    }
    for (i = 0; i < n; i++) { a.push([]); for (j = 0; j < n; j++) a[i].push(new Frac(0)); }
    for (i = 0; i < n; i++) {
      for (j = i; j < n; j++) {
        var val = F(leidas[i][j - i]);
        if (i === j) {
          a[i][j] = anti ? new Frac(0) : val;
        } else {
          a[i][j] = val;
          a[j][i] = anti ? val.opuesto() : val;
        }
      }
    }
    return S.matDe(a);
  }
  function ejemploTriangulo(n) {
    var i, j, s = [], k = 1;
    for (i = 0; i < n; i++) {
      var f = [];
      for (j = i; j < n; j++) f.push(String(k++));
      s.push(f.join(' '));
    }
    return s.join('; ');
  }

  R.simetrica = function (node) {
return S.shell(node, 'Symmetry and antisymmetry',
      'A square matrix is <b>symmetric</b> if $a_{ij} = a_{ji}$ (matches its transpose) and ' +
      '<b>antisymmetric</b> if $a_{ij} = -a_{ji}$ (and then its main diagonal is necessarily ' +
      'zeros). In the top <i> triangle</i> mode you write only the top half, one line per row ' +
      'starting at the diagonal and separating the rows with <code>;</code>: for order 3, ' +
      '<code>1 2 3; 4 5; 6</code>, the applet reflects the rest. In the mode <i>complete matrix</i> ' +
      'write the integer matrix (<code>1 2; 2 5</code>) and the applet marks the corresponding pairs ' +
      'and those who fail. Fractions are allowed (<code>1/2 3; 0 -2</code>).',
      [
        { id: 'modo', label: 'Type', type: 'select', value: 'sim', options: [
          { value: 'sim', label: 'symmetric (a_ij = a_ji)' },
          { value: 'anti', label: 'antisymmetric (a_ij = −a_ji)' }
        ] },
        { id: 'origen', label: 'Entry', type: 'select', value: 'triangulo', options: [
          { value: 'triangulo', label: 'top Triangle' },
          { value: 'completa', label: 'full Matrix' }
        ] },
        { id: 'n', label: 'Order n', type: 'range', min: 2, max: 5, value: 3 },
        { id: 'tri', label: 'Upper Triangle', type: 'text', value: '1 2 3; 4 5; 6', ancho: '14rem' },
        { id: 'txt', label: 'Full Matrix', type: 'text', value: '1 2 3; 2 4 -1; 3 -1 0', ancho: '16rem' },
        escenarios([
          { txt: 'symmetrical order 3', set: { modo: 'sim', origen: 'triangulo', n: 3, tri: '1 2 3; 4 5; 6' } },
          { txt: 'antisymmetric order 3', tit: 'The diagonal is forced to zero', set: { modo: 'anti', origen: 'triangulo', n: 3, tri: '0 2 -3; 0 5; 0' } },
          { txt: 'symmetrical order 4', set: { modo: 'sim', origen: 'triangulo', n: 4, tri: '2 1 0 -1; 3 4 5; 6 7; 8' } },
          { txt: 'with fractions', set: { modo: 'sim', origen: 'triangulo', n: 3, tri: '1/2 3 -1; 2/3 0; 5' } },
          { txt: 'check a Symmetrical', set: { modo: 'sim', origen: 'completa', n: 3, txt: '1 2 3; 2 4 -1; 3 -1 0' } },
          { txt: 'almost symmetrical: one pair fails', tit: 'Locate the guilty element', set: { modo: 'sim', origen: 'completa', n: 3, txt: '1 2 3; 2 4 -1; 7 -1 0' } },
          { txt: 'antisymmetric with wrong diagonal', tit: 'The diagonal must be zeros', set: { modo: 'anti', origen: 'completa', n: 3, txt: '1 2 -3; -2 0 5; 3 -5 0' } },
          { txt: 'antisymmetric correct', set: { modo: 'anti', origen: 'completa', n: 3, txt: '0 2 -3; -2 0 5; 3 -5 0' } }
        ])
      ],
      guarda(function (v) {
        var anti = v.modo === 'anti';
        var n = ent(v.n, 2, 5, 3);
        var A, avisos = '';
        if (v.origen === 'completa') {
          A = leeMat(v.txt, 'the Matrix', { cuadrada: true });
          n = A.f;
        } else {
          A = desdeTriangulo(v.tri, n, anti);
          if (anti) avisos += avisoSuave('In antisymmetric mode the <b>the main diagonal is forced to ' +
            'zero</b>: if $a_{ii} = -a_{ii}$, then $2a_{ii} = 0$ and therefore $a_{ii} = 0$.');
        }

        var cl = S.clasifica(A);
        var cumple = anti ? cl.antisimetrica : cl.simetrica;

        /* pares (i,j) y (j,i) */
        var i, j, pares = [], fallos = [], marcas = [];
        var paleta = [COL.azul, COL.verde, COL.naranja, COL.morado, COL.teal, COL.rosa,
          '#5d4037', '#00838f', '#7b1fa2', '#33691e'];
        var idx = 0;
        for (i = 0; i < n; i++) {
          for (j = i + 1; j < n; j++) {
            var x = A.a[i][j], y = A.a[j][i];
            var bien = anti ? igualF(x, y.opuesto()) : igualF(x, y);
            var col = bien ? paleta[idx % paleta.length] : COL.rojo;
            marcas.push({ i: i, j: j, col: col, grosor: bien ? 3 : 4 });
            marcas.push({ i: j, j: i, col: col, grosor: bien ? 3 : 4 });
            pares.push({ i: i, j: j, x: x, y: y, bien: bien, col: col });
            if (!bien) fallos.push({ i: i, j: j, x: x, y: y });
            idx++;
          }
        }
        var diagMal = [];
        if (anti) {
          for (i = 0; i < n; i++) {
            if (!cero(A.a[i][i])) {
              diagMal.push(i);
              marcas.push({ i: i, j: i, col: COL.rojo, fondo: 'rgba(198,40,40,.10)', grosor: 4 });
            }
          }
        }

        var h = enun(anti
          ? '<b> antisymmetric matrix</b>: each element and its reflection with respect to the main diagonal ' +
            'they must be opposite, $a_{ij} = -a_{ji}$, and the diagonal must be zeros.'
          : 'Matrix <b>symmetric</b>: each element and its reflection with respect to the main diagonal ' +
            'they must be equal, $a_{ij} = a_{ji}$. It\'s like the diagonal is a mirror.');
        h += avisos;

        h += figuraMats([
          { A: A, nombre: 'A', rot: true, marcas: marcas, pulsable: false },
          { A: S.matTrans(A), nombre: 'At', op: '·  ·  ·', rot: false, pulsable: false }
        ], {
          titulo: (anti ? 'Antisymmetry' : 'Symmetry') + ': pairs reflected with respect to the diagonal',
          subtitulo: 'each color joins position (i, j) with position (j, i); in red, failing pairs',
          pie: cumple ? (anti ? 'It is true At = −A' : 'It is true At = A')
            : (anti ? 'Not met At = −A' : 'Not met At = A'),
          label: 'Matrix and its transpose with the symmetrical pairs marked',
          cap: anti ? 'Comparison with $-A^t$: if the matrix is antisymmetric, $A^t = -A$.'
            : 'Comparison with $A^t$: if the matrix is symmetrical, $A^t = A$.'
        });

        h += S.kvs([
          'orden ' + K(String(n)),
          cumple ? S.badge(anti ? 'it is antisymmetric' : 'is symmetrical', 'si')
            : S.badge(anti ? 'is not antisymmetric' : 'it is not symmetrical', 'no'),
          'pairs compared: ' + K(String(pares.length)),
          fallos.length ? S.badge(fallos.length + (fallos.length === 1 ? ' failed Pair' : ' pairs Fail'), 'no')
            : S.badge('all pairs square', 'si')
        ]);

        h += S.tabla(['Pair of positions', 'Values', anti ? 'Are they opposites?' : 'Are they the same?'],
          pares.map(function (p) {
            return {
              clase: p.bien ? 'ap-ok-row' : '',
              celdas: [
                K('(a_{' + (p.i + 1) + (p.j + 1) + '},\\ a_{' + (p.j + 1) + (p.i + 1) + '})'),
                K(FT(p.x) + ' \\quad\\text{and}\\quad ' + FT(p.y)),
                p.bien ? S.badge('yes', 'si')
                  : S.badge('no: it should be ' + (anti ? FT(p.x.opuesto()) : FT(p.x)), 'no')
              ]
            };
          }), { thPrimera: false });

        if (anti) {
          h += (diagMal.length
            ? tarjeta('Main Diagonal', '<p>' + S.badge('mal', 'no') +
              ' In an antisymmetric matrix all elements of the diagonal must be zero, ' +
              'and here they are not: ' + diagMal.map(function (k) {
                return '$a_{' + (k + 1) + (k + 1) + '} = ' + FT(A.a[k][k]) + '$';
              }).join(', ') + '.</p>', 'ap-card-ko')
            : tarjeta('Main Diagonal', '<p>' + S.badge('correcta', 'si') +
              ' All elements of the diagonal are zero, as antisymmetry demands: ' +
              '$a_{ii} = -a_{ii}$ it follows $a_{ii} = 0$.</p>', 'ap-card-ok'));
        }

        h += rejilla2([
          tarjeta('Matrix A', S.expr('', 'A = ' + S.matTex(A), false)),
          tarjeta(anti ? 'Its transpose and its opposite' : 'Your transpose',
            S.expr('', 'A^t = ' + S.matTex(S.matTrans(A)), false) +
            (anti ? S.expr('', '-A = ' + S.matTex(S.opuesta(A)), false) : ''))
        ]);

        h += '<p>' + (anti ? cl.razones.antisimetrica : cl.razones.simetrica) + '</p>';
        h += nota(anti
          ? 'An antisymmetric matrix always has zero because its diagonal is zero.'
          : 'Any diagonal matrix is symmetric: if everything outside the diagonal is zero, ' +
            'the reflection of one zero is another zero.');
        return h;
      }));
  };

  /* ==================================================================
     9 · descomponSim · A = S + H
     ================================================================== */
  R.descomponSim = function (node) {
return S.shell(node, 'Every square matrix is the sum of a symmetric and an antisymmetric',
      'Write a matrix <b>square</b> in rows, separating the rows with <code>;</code>: ' +
      '<code>1 2 3; 4 5 6; 7 8 9</code> (fractions are allowed <code>1/2 3; 0 -2</code>). ' +
      'The applet calculates the <b>symmetric Part</b> $S = \\tfrac12(A + A^t)$ and the <b>part ' +
      'antisymmetric</b> $H = \\tfrac12(A - A^t)$, check that $A = S + H$ and verify that $S$ is ' +
      'symmetric and $H$ antisymmetric. With sliders <b>i</b> and <b>j</b> (or by pressing a cell) ' +
      'you can see the check in a specific position.',
      [
        { id: 'txt', label: 'Matrix A', type: 'text', value: '1 2 3; 4 5 6; 7 8 9', ancho: '18rem' },
        { id: 'i', label: 'Row I', type: 'range', min: 1, max: 5, value: 1 },
        { id: 'j', label: 'Column j', type: 'range', min: 1, max: 5, value: 2 },
        { id: 'pasos', label: 'See the steps', type: 'check', value: true },
        { id: 'azar', label: 'Random Matrix', type: 'button', click: function (ctl) {
          var n = 3;
          try {
            var A0 = S.parseMat(String(ctl.txt.value || '1 2; 3 4'));
            n = Math.min(Math.max(A0.f, 2), 4);
          } catch (e) { n = 3; }
          pon(ctl, { txt: S.matTxt(S.matAleatoria(n, n, { min: -5, max: 8 })) });
        } },
        escenarios([
          { txt: 'classic 3×3', tit: 'The matrix of the first nine numbers', set: { txt: '1 2 3; 4 5 6; 7 8 9', i: 1, j: 2, pasos: true } },
          { txt: 'order 2', set: { txt: '1 2; 3 4', i: 1, j: 2, pasos: true } },
          { txt: 'it is already symmetrical', tit: 'So H is the null matrix', set: { txt: '1 2 3; 2 0 -1; 3 -1 4', i: 1, j: 3, pasos: true } },
          { txt: 'it is already antisymmetric', tit: 'So S is the null matrix', set: { txt: '0 2 -3; -2 0 5; 3 -5 0', i: 1, j: 2, pasos: true } },
          { txt: 'fractions appear', tit: 'Stockings are not always whole', set: { txt: '0 1; 0 0', i: 1, j: 2, pasos: true } },
          { txt: 'order 4', set: { txt: '1 2 3 4; 0 1 2 3; 0 0 1 2; 0 0 0 1', i: 2, j: 4, pasos: false } },
          { txt: 'with fractions', set: { txt: '1/2 3; -2 5/3', i: 1, j: 2, pasos: true } }
        ])
      ],
      guarda(function (v, ctl, out, api) {
        var A = leeMat(v.txt, 'the A matrix', { max: 5, cuadrada: true });
        var n = A.f;
        var D = S.descomponSim(A);
        var i = ent(v.i, 1, 5, 1), j = ent(v.j, 1, 5, 1);
        if (i > n) i = n;
        if (j > n) j = n;

        var h = enun('Every square matrix can be written, and in only one way, as the sum of a ' +
          '<b> symmetric matrix</b> and an <b> antisymmetric matrix</b>: ' + K('A = S + H') + '.');

        h += figuraMats([
          { A: A, nombre: 'A', rot: true, pulsable: true, sub: 'starting matrix',
            marcas: [{ i: i - 1, j: j - 1, col: COL.rojo }] },
          { A: D.S, nombre: 'S (symmetrical)', op: '=', rot: false, pulsable: false,
            sub: 'S = (A + At) / 2', marcas: [{ i: i - 1, j: j - 1, col: COL.rojo }] },
          { A: D.H, nombre: 'H (antisymmetric)', op: '+', rot: false, pulsable: false,
            sub: 'H = (A − At) / 2', marcas: [{ i: i - 1, j: j - 1, col: COL.rojo }] }
        ], {
          titulo: 'Decomposition A = S + H',
          subtitulo: 'the marked cell meets a' + i + j + ' = s' + i + j + ' + h' + i + j,
          cw: 96,
          pie: llano(A.a[i - 1][j - 1]) + ' = ' +
            S.sumandosTxt([llano(D.S.a[i - 1][j - 1]), llano(D.H.a[i - 1][j - 1])]),
          label: 'A matrix and its symmetric and antisymmetric parts',
          cap: 'Check in the marked position: $a_{' + i + j + '} = ' + FT(A.a[i - 1][j - 1]) +
            ' = ' + S.sumandosTex([FT(D.S.a[i - 1][j - 1]), FT(D.H.a[i - 1][j - 1])]) + '$.'
        });
        celdasPulsables(api, 'i', 'j');

        if (v.pasos) {
          D.pasos.forEach(function (p, k) {
            h += S.paso(k + 1, p.desc + (p.tex ? KD(p.tex) : ''),
              k === D.pasos.length - 1 ? 'ap-paso-clave' : '');
          });
        } else {
          h += rejilla2([
            tarjeta('Symmetrical part', S.expr('', 'S = ' + S.matTex(D.S), false)),
            tarjeta('Antisymmetric part', S.expr('', 'H = ' + S.matTex(D.H), false))
          ]);
        }

        h += S.kvs([
          D.simetricaOk ? S.badge('S is symmetric', 'si') : S.badge('S is not symmetrical', 'no'),
          D.antisimetricaOk ? S.badge('H is antisymmetric', 'si') : S.badge('H is not antisymmetric', 'no'),
          D.sumaOk ? S.badge('S + H = A', 'si') : S.badge('S + H ≠ A', 'no'),
          'trace of A: ' + K('\\operatorname{tr}(A) = ' + FT(S.traza(A)))
        ]);

        /* comprobación posición a posición */
        var filas = [], p, q;
        for (p = 0; p < n; p++) {
          for (q = 0; q < n; q++) {
            filas.push({
              clase: (p === i - 1 && q === j - 1) ? 'ap-hi' : '',
              celdas: [
                K('a_{' + (p + 1) + (q + 1) + '}'),
                K(S.sumandosTex([FT(D.S.a[p][q]), FT(D.H.a[p][q])])),
                K(FT(A.a[p][q]))
              ]
            });
          }
        }
        h += S.tabla(['Position', 's_ij + h_ij', 'a_ij'], filas, { thPrimera: false });

        h += rejilla2([
          tarjeta('Why is S symmetric?',
            '<p>$S^t = \\tfrac12 (A + A^t)^t = \\tfrac12 (A^t + A) = S$: when transposing a sum ' +
            'the summands are transposed, and the sum does not change order.</p>' +
            S.expr('', 'S^t = ' + S.matTex(S.matTrans(D.S)) + ' = S', false), 'ap-card-ok'),
          tarjeta('Why is H antisymmetric?',
            '<p>$H^t = \\tfrac12 (A - A^t)^t = \\tfrac12 (A^t - A) = -H$: When transposing, the rest ' +
            'change order y the minus sign appears.</p>' +
            S.expr('', 'H^t = ' + S.matTex(S.matTrans(D.H)) + ' = -H', false), 'ap-card-ok')
        ]);

        var cl = S.clasifica(A);
        if (cl.simetrica) h += nota('As $A$ it was already symmetrical, its antisymmetric part being the <b>null matrix</b>: ' +
          '$H = 0$ y $S = A$.');
        if (cl.antisimetrica) h += nota('As $A$ it was already antisymmetric, its symmetric part being the <b>null matrix</b>: ' +
          '$S = 0$ y $H = A$.');
        h += nota('This decomposition is <b> unique</b>: if $A = S\' + H\'$ with $S\'$ symmetrical and $H\'$ ' +
          'antisymmetric, when transposing is obtained $A^t = S\' - H\'$, adding and subtracting the two ' +
          'and the same goes for $S\' = \\tfrac12(A + A^t)$ and $H\' = \\tfrac12(A - A^t)$.');
        return h;
      }));
  };

  /* ==================================================================
     cierre del módulo
     ================================================================== */
  S.extraA = true;
  if (S.monta) S.monta();
})();
