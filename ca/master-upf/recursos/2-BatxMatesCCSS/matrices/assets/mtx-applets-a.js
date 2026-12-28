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
      console.error('matrius mtx-applets-a.js necessita mtx-applets.js carregat abans.');
    }
    return;
  }
  if (!S.parseMat || !S.clasifica || !S.descomponSim) {
    if (window.console && console.error) {
      console.error('matrius mtx-applets-a.js necessita la capa mtx-applets-alg.js carregada abans.');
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
          return '<div class="mx-info">Ajusta les dades per a veure el desenvolupament.</div>';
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
      label: etiqueta || 'Escenaris',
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
    'Escriu la matriu <b>per files</b>: els elements d\'una fila separats per espais i les ' +
    'files separades per <code>;</code> o per salts de línia. Per exemple <code>1 2 3; 4 5 6</code> ' +
    'és una matriu de dimensió 2×3. S\'admeten sencers (<code>-2</code>), decimals amb coma ' +
    '(<code>0,5</code>) i fraccions (<code>1/2 3; 0 -2</code>). Totes les files han de tenir el ' +
    'mateix nombre d\'elements.';

  var COMO_NUM =
    'Els nombres s\'escriuen com a enter (<code>3</code>, <code>-2</code>), decimal amb coma ' +
    '(<code>0,5</code>) o fracció (<code>3/4</code>).';

  /* Lectura de una matriz con tope de tamaño para que quepa en la figura. */
  function leeMat(txt, nombre, opts) {
    opts = opts || {};
    nombre = nombre || 'la matriu';
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    if (t === '') {
      throw Error('Falta ' + nombre + '. ' + textoPlanoCorto());
    }
    var A = S.parseMat(t);
    var tope = opts.max || MAXDIM;
    if (A.f > tope || A.c > tope) {
      throw Error('Perquè la figura es llegeixi bé, ' + nombre + ' pot tenir com a molt ' + tope +
        ' files i ' + tope + ' columnes, i has escrit una de ' + A.f + '×' + A.c +
        '. Prova amb alguna cosa com 1 2 3; 4 5 6.');
    }
    if (opts.cuadrada && A.f !== A.c) {
      throw Error('Aquí cal una matriu QUADRADA (mateix nombre de files que de columnes) i ' +
        nombre + ' és de ' + A.f + '×' + A.c + '. Escriu per exemple 1 2; 3 4.');
    }
    return A;
  }
  function textoPlanoCorto() {
    return 'Escriu els elements de cada fila separats per espais i files separades ' +
      'per «;», per exemple 1 2 3; 4 5 6.';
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
       nombre de cada bloque (y = arriba − 52). Con «arriba = 154» la caja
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
              '" rx="8" fill="transparent" stroke="none"><title>fila ' + (i + 1) +
              ', columna ' + (j + 1) + '</title></rect>';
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
       verdad, no con una altura fija de 500. Con la altura fija, las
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

    return S.svgWrap(cab + cuerpo + pie, W, H, o.label || 'Matriu', o.cap);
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
return S.shell(node, 'Dimensió i elements d\'una matriu',
      'Mou els controls lliscants de <b>files</b> i <b>columnes</b> i observa com canvia la matriu. ' +
      'Amb el mode <i>posicions</i> cada element s\'escriu com a <code>10i+j</code>, de manera que ' +
      '<code>23</code> significa «fila 2, columna 3» i es veu d\'un cop d\'ull on està cadascun. ' +
      'Amb el mode <i>la meva matriu</i> escriu la teva: ' + COMO_MAT + ' ' +
      'Trieu després la posició amb els controls lliscants <b>i</b> i <b>j</b> (o feu clic directament ' +
      'sobre una cel·la de la figura): es ressaltaran la seva fila sencera en blava i la seva columna sencera ' +
      'en taronja.',
      [
        { id: 'modo', label: 'Contingut', type: 'select', value: 'posicion', options: [
          { value: 'posicion', label: 'posiciones (10i+j)' },
          { value: 'propia', label: 'la meva matriu' }
        ] },
        { id: 'f', label: 'Filas m', type: 'range', min: 1, max: MAXDIM, value: 3 },
        { id: 'c', label: 'Columnes n', type: 'range', min: 1, max: MAXDIM, value: 4 },
        { id: 'txt', label: 'La meva matriu', type: 'text', value: '1 2 3; 4 5 6', ancho: '16rem' },
        { id: 'i', label: 'Fila i', type: 'range', min: 1, max: MAXDIM, value: 2 },
        { id: 'j', label: 'Columna j', type: 'range', min: 1, max: MAXDIM, value: 3 },
        { id: 'azar', label: 'Matriu a l\'atzar', type: 'button', click: function (ctl) {
          var m = ent(ctl.f && ctl.f.value, 1, MAXDIM, 3);
          var n = ent(ctl.c && ctl.c.value, 1, MAXDIM, 4);
          pon(ctl, { modo: 'propia', txt: S.matTxt(S.matAleatoria(m, n, { min: -6, max: 9 })) });
        } },
        escenarios([
          { txt: 'matriz 2×3', tit: 'La dimensió es llegeix «2 per 3»', set: { modo: 'posicion', f: 2, c: 3, i: 2, j: 3 } },
          { txt: 'matriu fila 1×5', tit: 'Una sola fila', set: { modo: 'posicion', f: 1, c: 5, i: 1, j: 4 } },
          { txt: 'matriu columna 4×1', tit: 'Una sola columna', set: { modo: 'posicion', f: 4, c: 1, i: 3, j: 1 } },
          { txt: 'quadrada d\'ordre 4', tit: 'Tantes files com columnes', set: { modo: 'posicion', f: 4, c: 4, i: 3, j: 3 } },
          { txt: 'rectangular 5×2', set: { modo: 'posicion', f: 5, c: 2, i: 4, j: 2 } },
          { txt: 'la meva matriu amb fraccions', tit: 'Els elements no tenen per què ser sencers',
            set: { modo: 'propia', txt: '1/2 3 -2; 0 -1/4 5', i: 1, j: 3 } },
          { txt: 'taula de vendes 3×4', tit: 'Una matriu és una taula de dades ordenada',
            set: { modo: 'propia', txt: '12 15 9 20; 8 11 14 6; 21 17 13 19', i: 2, j: 4 } }
        ])
      ],
      guarda(function (v, ctl, out, api) {
        var A, avisos = '';
        if (v.modo === 'propia') {
          A = leeMat(v.txt, 'la teva matriu');
        } else {
          A = S.matPorFormula(ent(v.f, 1, MAXDIM, 3), ent(v.c, 1, MAXDIM, 4), '10i+j');
        }
        var m = A.f, n = A.c;
        var i = ent(v.i, 1, MAXDIM, 1), j = ent(v.j, 1, MAXDIM, 1);
        if (i > m) { avisos += avisoSuave('La matriu només té ' + m + (m === 1 ? ' fila' : ' files') +
          ', així que s\'ha pres $i = ' + m + '$.'); i = m; }
        if (j > n) { avisos += avisoSuave('La matriu només té ' + n + (n === 1 ? ' columna' : ' columnes') +
          ', així que s\'ha pres $j = ' + n + '$.'); j = n; }
        if (v.modo === 'propia') {
          avisos += avisoSuave('En el mode <i>la meva matriu</i> la dimensió la marca el que escriu: ' +
            'aquesta matriu és de $' + S.dimTex(A) + '$, i els deslizadores de files i columnes no s\'usen.');
        }
        var val = A.a[i - 1][j - 1];
        var cl = S.clasifica(A);

        var h = enun('Una matriu és una <b>taula de nombres ordenada en files i columnes</b>. ' +
          'Cada element té un nom, $a_{ij}$, on el primer índex és la <b>fila</b> i ' +
          'el segon la <b>columna</b>. Mai a l\'inrevés.');
        h += avisos;

        h += figuraMat(A, {
          titulo: 'Matriu de dimensió ' + m + ' × ' + n,
          subtitulo: 'fila ' + i + ' en blau, columna ' + j + ' en taronja; prem una cel·la per a moure\'t',
          filaHi: [i - 1], colHi: [j - 1],
          marcas: [{ i: i - 1, j: j - 1, col: COL.rojo, fondo: 'rgba(198,40,40,.10)', grosor: 3.4 }],
          nombre: 'A',
          pie: 'L\'element marcat és a' + i + j + ' = ' + llano(val),
          label: 'Matriu amb la fila i la columna de l\'element seleccionat ressaltades',
          cap: 'L\'element ressaltat és $a_{' + i + j + '} = ' + FT(val) +
            '$: encreuament de la fila $' + i + '$ amb la columna $' + j + '$.'
        });
        celdasPulsables(api, 'i', 'j');

        h += S.resultado(K('a_{' + i + j + '} = ' + FT(val)),
          'element de la fila ' + i + ' i la columna ' + j);

        h += S.kvs([
          'dimensió ' + K(S.dimTex(A)),
          'files: ' + K(String(m)),
          'columnes: ' + K(String(n)),
          'elements: ' + K(m + ' \\cdot ' + n + ' = ' + (m * n)),
          cl.cuadrada ? S.badge('quadrada d\'ordre ' + m, 'si') : S.badge('rectangular', 'info')
        ]);

        h += S.expr('Notació abreujada',
          'A = (a_{ij})_{' + m + ' \\times ' + n + '} = ' +
          S.matTex(A, { marca: [[i - 1, j - 1]] }));

        /* lectura de la fila y de la columna elegidas */
        var fila = A.a[i - 1].map(function (x, k) {
          return '$a_{' + i + (k + 1) + '} = ' + FT(x) + '$';
        }).join(', &nbsp; ');
        var colu = [], k;
        for (k = 0; k < m; k++) colu.push('$a_{' + (k + 1) + j + '} = ' + FT(A.a[k][j - 1]) + '$');

        h += rejilla2([
          tarjeta('Fila ' + i + ' completa', '<p>' + fila + '</p>' +
            nota('Una fila es recorre deixant fix el primer índex i variant el segon.')),
          tarjeta('Columna ' + j + ' completa', '<p>' + colu.join(', &nbsp; ') + '</p>' +
            nota('Una columna es recorre deixant fix el segon índex i variant el primer.'))
        ]);

        h += S.tabla(['Pregunta', 'Resposta'], [
          ['Quantes files té?', K(String(m))],
          ['Quantes columnes té?', K(String(n))],
          ['Quina és la seva dimensió?', K(S.dimTex(A))],
          ['Quants elements hi ha en total?', K(m + ' \\cdot ' + n + ' = ' + (m * n))],
          ['On està ' + K('a_{' + i + j + '}') + '?', 'en la fila ' + i + ' i la columna ' + j],
          ['Quant val?', K(FT(val))],
          ['És quadrada?', cl.cuadrada ? S.badge('sí, d\'ordre ' + m, 'si') : S.badge('no', 'no')]
        ], { thPrimera: true });

        h += nota('Cura amb l\'ordre dels índexs: $a_{23}$ i $a_{32}$ ' +
          (m === n ? 'solen ser elements diferents' : 'ni tan sols existeixen els dos en tota matriu') +
          '. El primer sempre compta files; el segon, columnes.');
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
    { value: 'otra', label: 'una altra fórmula (l\'escric jo)' }
  ];

  R.constructor = function (node) {
return S.shell(node, 'Matrius definides per una fórmula',
      'Moltes matrius no es donen escrivint els seus elements, sinó amb una <b>fórmula de l\'element ' +
      'general</b>: $a_{ij} = i + j$, $a_{ij} = i \\cdot j$, $a_{ij} = (-1)^{i+j}$… ' +
      'Tria l\'ordre amb els controls lliscants, trieu una fórmula de la llista (o marca ' +
      '<i>una altra fórmula</i> i escriu-la tu usant sol <code>i</code>, <code>j</code>, números i ' +
      'els signes <code>+ - * / ^ ( )</code>, per exemple <code>2i-j</code> o <code>(-1)^(i+j)</code>) ' +
      'i mou el deslizador <b>destapades</b> per a veure com es construeix la matriu cel·la a cel·la, ' +
      'en l\'ordre de lectura: primer tota la fila 1, després la fila 2, etc.',
      [
        { id: 'f', label: 'Filas m', type: 'range', min: 1, max: 5, value: 3 },
        { id: 'c', label: 'Columnes n', type: 'range', min: 1, max: 5, value: 3 },
        { id: 'sel', label: 'Fórmula de a_ij', type: 'select', value: 'i+j', options: FORMULAS },
        { id: 'fx', label: 'Una altra fórmula', type: 'text', value: 'i+2j', ancho: '10rem' },
        { id: 'k', label: 'Cel·les destapades', type: 'range', min: 0, max: 25, value: 25 },
        escenarios([
          { txt: 'a_ij = i + j (3×3)', tit: 'La matriu surt simètrica', set: { f: 3, c: 3, sel: 'i+j', k: 25 } },
          { txt: 'a_ij = i · j (3×4)', tit: 'Multiplica la taula', set: { f: 3, c: 4, sel: 'i*j', k: 25 } },
          { txt: 'a_ij = i − j (4×4)', tit: 'Surt antisimètric: diagonal de zeros', set: { f: 4, c: 4, sel: 'i-j', k: 25 } },
          { txt: 'a_ij = (−1)^(i+j)', tit: 'El tauler d\'escacs', set: { f: 4, c: 4, sel: '(-1)^(i+j)', k: 25 } },
          { txt: 'a_ij = i / j (fracciones)', tit: 'Els elements són fraccions exactes', set: { f: 3, c: 3, sel: 'i/j', k: 25 } },
          { txt: 'pas a pas (2 cel·les)', tit: 'Destapa la matriu a poc a poc', set: { f: 3, c: 3, sel: '2i-j', k: 2 } },
          { txt: 'fórmula pròpia i+2j', set: { f: 3, c: 4, sel: 'otra', fx: 'i+2j', k: 25 } }
        ])
      ],
      guarda(function (v) {
        var m = ent(v.f, 1, 5, 3), n = ent(v.c, 1, 5, 3);
        var expr = v.sel === 'otra' ? String(v.fx || '').trim() : String(v.sel);
        if (expr === '') {
          throw Error('Heu triat «una altra fórmula» però la casella està buida. Escriu la fórmula ' +
            'de l\'element general amb i i j, per exemple i+2j o (-1)^(i+j).');
        }
        var A = S.matPorFormula(m, n, expr);
        var total = m * n;
        var k = ent(v.k, 0, 25, total);
        if (k > total) k = total;

        var etiqueta = (function () {
          var e = FORMULAS.filter(function (o) { return o.value === v.sel; })[0];
          return (v.sel === 'otra' || !e) ? expr : e.label;
        })();

        var h = enun('Fórmula de l\'element general: ' + K('a_{ij} = ' + formulaSustituida(expr, 'i', 'j')) +
          ' amb ' + K('i = 1, \\dots, ' + m) + ' (files) i ' + K('j = 1, \\dots, ' + n) + ' (columnes). ' +
          'Cada cel·la s\'obté substituint els seus dos índexs en la fórmula.');

        h += figuraMat(A, {
          titulo: 'Construcció de a' + 'ij' + ' = ' + TP(etiqueta),
          subtitulo: 'destapadas ' + k + ' de ' + total + ' cel·les, en ordre de lectura',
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
          label: 'Matriu construïda cel·la a cel·la a partir de la fórmula',
          cap: k < total
            ? 'Queden ' + (total - k) + ' cel·les per calcular: mou el deslizador per a seguir.'
            : 'Matriu completa de dimensió $' + S.dimTex(A) + '$.'
        });

        /* pasos de las celdas ya destapadas (las 8 últimas, para no marear) */
        var desde = Math.max(0, k - 8), p, filas = [];
        for (p = desde; p < k; p++) {
          var i2 = Math.floor(p / n), j2 = p % n;
          filas.push([
            K('a_{' + (i2 + 1) + (j2 + 1) + '}'),
            'fila ' + (i2 + 1) + ', columna ' + (j2 + 1),
            K(formulaSustituida(expr, i2 + 1, j2 + 1)),
            K(FT(A.a[i2][j2]))
          ]);
        }
        if (filas.length) {
          h += S.tabla(['Element', 'Posició', 'Se substitueix', 'Val'], filas, { thPrimera: false });
          if (desde > 0) h += nota('Es mostren els ' + filas.length + ' últims càlculs; els anteriors són iguals.');
        } else {
          h += nota('Mou el control lliscant <b>cel·les destapades</b> per a començar a construir la matriu.');
        }

        if (k >= total) {
          h += S.expr('Matriu completa', 'A = ' + S.matTex(A));
          var cl = S.clasifica(A);
          var etiquetas = cl.nombres.length ? cl.nombres.join(', ') : 'sense etiquetes especials';
          h += S.kvs([
            'dimensió ' + K(S.dimTex(A)),
            'tipo: ' + esc(etiquetas),
            cl.cuadrada ? 'traza ' + K('\\operatorname{tr}(A) = ' + FT(cl.traza)) : 'no és quadrada: no té traça'
          ]);
          if (cl.simetrica) h += nota('Fixa\'t: la fórmula és <b>simètrica a $i$ i $j$</b> (en intercanviar-los ' +
            'surt el mateix), i per això la matriu compleix $a_{ij} = a_{ji}$.');
          if (cl.antisimetrica) h += nota('La fórmula canvia de signe en intercanviar $i$ i $j$, així que ' +
            'la matriu és <b>antisimètrica</b>: $a_{ij} = -a_{ji}$ i la diagonal és de zeros.');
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
    if (s === '') throw Error('Hi ha una casella buida a la posició (' + fila + ', ' + col + ').');
    var letras = s.replace(/[^a-z]/g, '').split('');
    var vistas = [], i;
    for (i = 0; i < letras.length; i++) {
      if (INCOG.indexOf(letras[i]) < 0) {
        throw Error('En la posició (' + fila + ', ' + col + ') apareix la lletra «' + letras[i] +
          '», i aquí només s\'admeten les incògnites x, y, z, t. Escriu per exemple x, 2x, x+1 o un nombre.');
      }
      if (vistas.indexOf(letras[i]) < 0) vistas.push(letras[i]);
    }
    if (vistas.length > 1) {
      throw Error('En la posició (' + fila + ', ' + col + ') hi ha dues incògnites diferents (' +
        vistas.join(' i ') + '). En aquest applet cada casella porta com a molt una incògnita: ' +
        'escriu per exemple 2x-1.');
    }
    /* troceamos en términos conservando el signo */
    var t = s.replace(/-/g, '+-').split('+').filter(function (u) { return u !== ''; });
    var k = new Frac(0), b = new Frac(0), variable = vistas[0] || null;
    t.forEach(function (u) {
      var neg = false;
      if (u.charAt(0) === '-') { neg = true; u = u.slice(1); }
      if (u === '') throw Error('No entenc la casella de selecció «' + tok + '» de la posició (' + fila +
        ', ' + col + '). Escriu un número (3, -2, 0,5, 3/4) o alguna cosa com 2x-1.');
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
    if (t === '') throw Error('Falta ' + nombre + '. Escriu per exemple x 2; 3 y.');
    var filas = t.split(';').map(function (f) { return f.trim(); })
      .filter(function (f) { return f !== ''; });
    var g = filas.map(function (f) {
      return f.split(/[\s,\t]+/).filter(function (u) { return u !== ''; });
    });
    var n = g[0].length, i;
    for (i = 1; i < g.length; i++) {
      if (g[i].length !== n) {
        throw Error('En ' + nombre + ' la fila 1 té ' + n + ' elements i la fila ' + (i + 1) +
          ' té ' + g[i].length + '. Totes les files d\'una matriu han de tenir el mateix nombre ' +
          'd\'elements: escriu per exemple x 2; 3 i.');
      }
    }
    if (g.length > MAXDIM || n > MAXDIM) {
      throw Error('Perquè la figura es llegeixi bé, ' + nombre + ' pot tenir com a molt ' +
        MAXDIM + ' files i ' + MAXDIM + ' columnes.');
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
return S.shell(node, 'Igualtat de matrius',
      'Dues matrius són iguals quan tenen <b>la mateixa dimensió</b> i <b>tots els elements ' +
      'coincideixen un a un</b>. Escriu cada matriu per files, separant les files amb <code>;</code>: ' +
      '<code>x 2; 3 i</code> i <code>5 2; 3 -1</code>. Les caselles poden ser nombres ' +
      '(<code>3</code>, <code>-2</code>, <code>0,5</code>, <code>3/4</code>) o portar una incògnita ' +
      '<code>x</code>, <code>i</code>, <code>z</code>, <code>t</code>, sola o amb coeficient i terme ' +
      'independent: <code>2x</code>, <code>x+1</code>, <code>3z-2</code>. L\'applet compara primer ' +
      'les dimensions i després planteja una equació per cada posició.',
      [
        { id: 'a', label: 'Matriu A', type: 'text', value: 'x 2; 3 y', ancho: '15rem' },
        { id: 'b', label: 'Matriu B', type: 'text', value: '5 2; 3 -1', ancho: '15rem' },
        escenarios([
          { txt: 'cas senzill', tit: 'Dues incògnites directes', set: { a: 'x 2; 3 y', b: '5 2; 3 -1' } },
          { txt: 'quatre incògnites', tit: 'x, y, z i t alhora', set: { a: 'x y; z t', b: '1 -2; 0 7' } },
          { txt: 'amb coeficients', tit: 'Equacions del tipus 2x = 6', set: { a: '2x 3y; z-1 4', b: '6 -9; 2 4' } },
          { txt: 'impossible: dimensions', tit: 'Mai no poden ser iguals', set: { a: '1 2 3; 4 5 6', b: '1 2; 3 4' } },
          { txt: 'impossible: contradicció', tit: 'La posició (2,2) no quadra', set: { a: 'x 1; 2 3', b: '4 1; 2 5' } },
          { txt: 'contradicció en la incògnita', tit: 'x hauria de valer dues coses', set: { a: 'x 1; x 3', b: '2 1; 5 3' } },
          { txt: 'solucions fraccionàries', set: { a: '2x 1; 3 4y', b: '1 1; 3 -2' } },
          { txt: 'ja són iguals', tit: 'Sense incògnites i element a element', set: { a: '1 2; 3 4', b: '1 2; 3 4' } }
        ])
      ],
      guarda(function (v) {
        var GA = rejillaTexto(v.a, 'la matriu A');
        var GB = rejillaTexto(v.b, 'la matriu B');
        var fa = GA.length, ca = GA[0].length, fb = GB.length, cb = GB[0].length;

        var h = enun('Es comparen dues matrius. Primer la dimensió; només si coincideixeu té sentit ' +
          'comparar element a element.');
        h += S.kvs([
          'A és de ' + K(fa + ' \\times ' + ca),
          'B és de ' + K(fb + ' \\times ' + cb),
          (fa === fb && ca === cb) ? S.badge('mateixa dimensió', 'si') : S.badge('dimensions diferents', 'no')
        ]);

        if (fa !== fb || ca !== cb) {
          h += S.expr('Conclusió', 'A \\ne B');
          h += S.paso(1, 'La matriu $A$ és de dimensió $' + fa + ' \\times ' + ca + '$ i la matriu $B$ és de ' +
            'dimensió $' + fb + ' \\times ' + cb + '$.', 'ap-paso-clave');
          h += S.paso(2, 'Dues matrius de <b>dimensions diferents mai són iguals</b>, per molts nombres ' +
            'que comparteixin: ni tan sols hi ha una correspondència entre les seves posicions. ' +
            'No fa falta mirar cap element.', 'ap-paso-clave');
          h += nota('Perquè la igualtat tingui sentit, escriu les dues matrius amb el mateix nombre ' +
            'de files i de columnes, per exemple <code>x 2; 3 i</code> i <code>5 2; 3 -1</code>.');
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
              throw Error('En la posició ' + pos + ' es comparen dues incògnites diferents (' + EA.v +
                ' i ' + EB.v + '). Aquest applet resol posicions en les quals una incògnita es compara ' +
                'amb un número o amb si mateixa: escriu per exemple 2x en A i 6 en B.');
            }
            if (!incog) {
              if (igualF(EA.b, EB.b)) { res = S.badge('es compleix', 'si'); clase = 'ap-ok-row'; }
              else {
                res = S.badge('imposible: ' + FT(EA.b) + ' ≠ ' + FT(EB.b), 'no');
                trivialesFalsas.push({ pos: pos, i: i, j: j, a: EA.b, b: EB.b });
              }
            } else if (cero(k)) {
              if (cero(b)) { res = S.badge('sempre es compleix', 'info'); libres.push(incog); }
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

        h += S.tabla(['Posició', 'Equació que es planteja', 'Conseqüència'], filas, { thPrimera: false });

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
          h += S.expr('Conclusió', 'A \\ne B \\quad \\text{per a qualsevol valor de les incògnites}');
          trivialesFalsas.forEach(function (c, p) {
            h += S.paso(p + 1, 'En la posició ' + c.pos + ' cal comparar dos números fixos, ' +
              'i no coincideixen: $' + FT(c.a) + ' \\ne ' + FT(c.b) + '$. Cap incògnita pot arreglar-ho.',
              'ap-paso-avi');
          });
          choques.forEach(function (c, p) {
            h += S.paso(trivialesFalsas.length + p + 1,
              'La incògnita $' + c.u + '$ hauria de valer $' + FT(c.a.val) + '$ per la posició ' + c.a.pos +
              ' y $' + FT(c.b.val) + '$ per la posició ' + c.b.pos + ' alhora, la qual cosa és impossible.',
              'ap-paso-avi');
          });
          h += nota('Recorda: la igualtat de matrius exigeix que <b>totes</b> les posicions quadren. ' +
            'N\'hi ha prou que falli una perquè les matrius siguin diferents.');
          return h;
        }

        if (!vars.length) {
          h += S.expr('Conclusió', 'A = B');
          h += nota('Totes les posicions coincideixen i no hi ha cap incògnita que determinar: ' +
            'les dues matrius són <b>iguals</b>.');
          return h;
        }

        var sol = vars.map(function (u) { return u + ' = ' + FT(asign[u][0].val); }).join(', \\quad ');
        h += S.resultado(K(sol), vars.length === 1 ? 'valor que fa iguals les dues matrius'
          : 'valors que fan iguals les dues matrius');
        h += S.expr('Solució', sol);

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
          { A: MA, nombre: 'A (ja substituïda)', rot: true, pulsable: false },
          { A: MB, nombre: 'B', op: '=', rot: false, pulsable: false,
            marcas: dif.map(function (d) { return { i: d[0], j: d[1], col: COL.rojo }; }) }
        ], {
          titulo: 'Les dues matrius amb les incògnites substituïdes',
          subtitulo: dif.length ? 'queden ' + dif.length + ' posicions sense quadrar' : 'coincideixen en totes les posicions',
          pie: dif.length ? 'Encara no són iguals' : 'A = B, element a element',
          label: 'Comparació de les dues matrius després de substituir les incògnites',
          cap: dif.length ? 'Revisa les posicions marcades.' : 'Amb aquests valors es compleix $A = B$.'
        });

        vars.forEach(function (u, p) {
          h += S.paso(p + 1, 'La posició ' + asign[u][0].pos + ' obliga al fet que $' + u + ' = ' +
            FT(asign[u][0].val) + '$.', p === vars.length - 1 ? 'ap-paso-clave' : '');
        });
        if (libres.length) {
          h += nota('Alguna posició es compleix sigui quin sigui el valor de la incògnita (una identitat ' +
            'del tipus $0 = 0$): aquestes posicions no aporten informació.');
        }
        h += nota('Comprovació: en substituir, les dues matrius queden ' +
          (dif.length === 0 ? 'exactament iguals, així que la solució és correcta.'
            : 'encara diferents; revisa l\'escrit.'));
        return h;
      }));
  };

  /* ==================================================================
     5 · clasifica · Clasificador de matrices (con modo reto)
     ================================================================== */

  var PROPS = [
    { id: 'cuadrada', nom: 'cuadrada', reto: 'gCuad' },
    { id: 'fila', nom: 'matriu fila' },
    { id: 'columna', nom: 'matriu columna' },
    { id: 'rectangular', nom: 'rectangular' },
    { id: 'nula', nom: 'nula' },
    { id: 'diagonal', nom: 'diagonal', reto: 'gDiag' },
    { id: 'escalar', nom: 'escalar' },
    { id: 'identidad', nom: 'identidad' },
    { id: 'triangularSup', nom: 'triangular superior', reto: 'gTsup' },
    { id: 'triangularInf', nom: 'triangular inferior', reto: 'gTinf' },
    { id: 'simetrica', nom: 'simètrica', reto: 'gSim' },
    { id: 'antisimetrica', nom: 'antisimètrica', reto: 'gAnti' },
    { id: 'regular', nom: 'regular (té inversa)', reto: 'gReg' },
    { id: 'singular', nom: 'singular (no té inversa)' }
  ];

  R.clasifica = function (node) {
return S.shell(node, 'Classificador de matriu',
      COMO_MAT + ' L\'applet enumera <b>totes</b> les etiquetes que corresponen a la matriu ' +
      '(fila, columna, rectangular, quadrada, nul·la, diagonal, escalar, identitat, triangular superior ' +
      'o inferior, simètrica, antisimètrica, regular o singular) i explica cada «sí» i cada «no». ' +
      'Si activeu el <b>mode repte</b>, primer marques tu les caselles que creeu que es compleixen i ' +
      'després prems <i>destapar</i> per a veure el teu marcador.',
      [
        { id: 'txt', label: 'Matriu', type: 'text', value: '2 0 0; 0 3 0; 0 0 -1', ancho: '18rem' },
        { id: 'reto', label: 'Mode repte', type: 'check', value: false },
        { id: 'gCuad', label: 'quadrada?', type: 'check', value: false },
        { id: 'gDiag', label: 'diagonal?', type: 'check', value: false },
        { id: 'gTsup', label: 'triang. superior?', type: 'check', value: false },
        { id: 'gTinf', label: 'triang. inferior?', type: 'check', value: false },
        { id: 'gSim', label: 'Simètrica?', type: 'check', value: false },
        { id: 'gAnti', label: 'antisimètrica?', type: 'check', value: false },
        { id: 'gReg', label: 'regular?', type: 'check', value: false },
        { id: 'destapa', label: 'Destapar', type: 'check', value: false },
        escenarios([
          { txt: 'diagonal', tit: 'Ceros fora de la diagonal principal', set: { txt: '2 0 0; 0 3 0; 0 0 -1', reto: false, destapa: false } },
          { txt: 'identitat d\'ordre 3', set: { txt: '1 0 0; 0 1 0; 0 0 1', reto: false, destapa: false } },
          { txt: 'escalar 4I', tit: 'Diagonal amb tots els elements iguals', set: { txt: '4 0; 0 4', reto: false, destapa: false } },
          { txt: 'triangular superior', set: { txt: '1 2 3; 0 4 5; 0 0 6', reto: false, destapa: false } },
          { txt: 'triangular inferior', set: { txt: '1 0 0; 2 3 0; 4 5 6', reto: false, destapa: false } },
          { txt: 'simètrica', tit: 'Coincideix amb la vostra transposada', set: { txt: '1 2 3; 2 5 -1; 3 -1 0', reto: false, destapa: false } },
          { txt: 'antisimètrica', tit: 'Diagonal de zeros i signes oposats', set: { txt: '0 2 -3; -2 0 5; 3 -5 0', reto: false, destapa: false } },
          { txt: 'singular', tit: 'Determinant nul: no té inversa', set: { txt: '1 2; 2 4', reto: false, destapa: false } },
          { txt: 'matriu fila', set: { txt: '3 -1 0 5', reto: false, destapa: false } },
          { txt: 'matriu nul·la 2×3', set: { txt: '0 0 0; 0 0 0', reto: false, destapa: false } },
          { txt: 'repte: endevina les etiquetes', tit: 'Marca les vostres respostes i destapa',
            set: { txt: '0 3 -2; -3 0 1; 2 -1 0', reto: true, destapa: false, gCuad: false, gDiag: false, gTsup: false, gTinf: false, gSim: false, gAnti: false, gReg: false } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'la matriu');
        var cl = S.clasifica(A);
        var reto = !!v.reto, destapa = !!v.destapa;

        var h = enun('Matriu de dimensió ' + K(S.dimTex(A)) +
          (cl.cuadrada ? ' (quadrada d\'ordre ' + cl.orden + ')' : ' (rectangular)') + '.');

        var marcasDiag = [];
        if (cl.cuadrada) {
          var d;
          for (d = 0; d < A.f; d++) marcasDiag.push({ i: d, j: d, col: COL.azul, fondo: 'rgba(25,118,210,.10)' });
        }
        h += figuraMat(A, {
          titulo: 'Matriu que cal classificar',
          subtitulo: cl.cuadrada ? 'la diagonal principal va marcada en blava' : 'matriu rectangular: no hi ha diagonal principal que estudiar',
          nombre: 'A', marcas: marcasDiag, pulsable: false,
          pie: 'Dimensió ' + A.f + ' × ' + A.c + (cl.cuadrada ? ' · traza ' + llano(cl.traza) : ''),
          label: 'Matriu que es classificarà',
          cap: 'Dimensió $' + S.dimTex(A) + '$' + (cl.cuadrada
            ? ', determinant $\\det(A) = ' + FT(cl.det) + '$ i rang $\\operatorname{rg}(A) = ' + cl.rango + '$.'
            : ' i rang $\\operatorname{rg}(A) = ' + cl.rango + '$.')
        });

        if (reto && !destapa) {
          h += tarjeta('Mode repte', '<p>Marca amunt les caselles de les propietats que creguis que ' +
            'compleix aquesta matriu i després activa <b>Destapar</b>. Pensa en l\'ordre habitual: ' +
            'És quadrada?, té zeros fora de la diagonal?, què passa en transposar-la?, ' +
            'El seu determinant és zero?</p>' +
            nota('Pista: una matriu diagonal és alhora triangular superior i inferior, ' +
              'i tota matriu diagonal és simètrica.'), 'ap-card-ok');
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
                tuya ? 'sí' : 'no',
                real ? 'sí' : 'no',
                tuya === real ? S.badge('acierto', 'si') : S.badge('fallo', 'no')
              ]
            });
          });
          h += S.tabla(['Propietat', 'La vostra resposta', 'La correcta', 'Resultat'], filasR, { thPrimera: false });
          h += S.resultado(K(aciertos + '/' + ptotal), 'encerts en la manera repto');
        }

        /* etiquetas y explicaciones completas */
        h += S.kvs(cl.nombres.length
          ? cl.nombres.map(function (n) { return S.badge(n, 'si'); })
          : [S.badge('sense etiquetes especials', 'info')]);

        var filas = PROPS.map(function (p) {
          var si = !!cl[p.id];
          return {
            clase: si ? 'ap-ok-row' : '',
            celdas: [p.nom, si ? S.badge('sí', 'si') : S.badge('no', 'no'),
              cl.razones[p.id] || '—']
          };
        });
        h += S.tabla(['Propietat', 'Es compleix?', 'Per què'], filas, { thPrimera: false });

        h += rejilla2([
          tarjeta('Dimensió i elements', '<p>' + cl.razones.dimension + '</p>'),
          tarjeta('Rang', '<p>' + cl.razones.rango + '</p>')
        ]);
        if (cl.cuadrada) {
          h += rejilla2([
            tarjeta('Traça', '<p>' + cl.razones.traza + '</p>' +
              S.expr('Suma de la diagonal principal', '\\operatorname{tr}(A) = ' +
                S.sumandosTex(S.diagPrincipal(A).map(function (x) { return FT(x); })) + ' = ' + FT(cl.traza))),
            tarjeta('Determinant i inversa', '<p>' + cl.razones.regular + '</p>' +
              S.expr('Determinant', '\\det(A) = ' + FT(cl.det)))
          ]);
        }
        h += S.expr('Transposada, per a comparar', 'A^t = ' + S.matTex(S.matTrans(A)));
        return h;
      }));
  };

  /* ==================================================================
     6 · cuadradas · Matrices cuadradas notables
     ================================================================== */

  var TIPOS = [
    { value: 'identidad', nom: 'identidad', def: 'Diagonal amb uns a la diagonal principal: $I_n$.', prop: 'identidad' },
    { value: 'escalar', nom: 'escalar', def: 'Diagonal amb tots els elements de la diagonal iguals: $kI_n$.', prop: 'escalar' },
    { value: 'diagonal', nom: 'diagonal', def: 'Tots els elements fora de la diagonal principal són zero.', prop: 'diagonal' },
    { value: 'triangular', nom: 'triangular superior', def: 'Tots els elements per sota de la diagonal principal són zero.', prop: 'triangularSup' },
    { value: 'triangularInf', nom: 'triangular inferior', def: 'Tots els elements per sobre de la diagonal principal són zero.', prop: 'triangularInf' },
    { value: 'simetrica', nom: 'simètrica', def: 'Coincideix amb la seva transposada: $a_{ij} = a_{ji}$.', prop: 'simetrica' },
    { value: 'antisimetrica', nom: 'antisimètrica', def: 'Canvia de signe en transposar: $a_{ij} = -a_{ji}$, amb la diagonal de zeros.', prop: 'antisimetrica' },
    { value: 'nula', nom: 'nula', def: 'Tots els seus elements valen zero.', prop: 'nula' },
    { value: 'regular', nom: 'regular', def: 'El seu determinant no és zero, així que té inversa.', prop: 'regular' },
    { value: 'singular', nom: 'singular', def: 'El seu determinant és zero: no té inversa.', prop: 'singular' }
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
return S.shell(node, 'Matrius quadrades notables',
      'Una matriu <b>quadrada</b> té tantes files com columnes, i llavors apareixen dos objectes ' +
      'nous: la <b>diagonal principal</b> (els elements $a_{11}, a_{22}, \\dots, a_{nn}$) i la ' +
      '<b>diagonal secundària</b> (els que van de la cantonada superior dreta a la inferior esquerra). ' +
      'Trieu un tipus, feu clic a <b>Genera l\'exemple</b> i estudia la matriu que surt; després editeu-la a mà ' +
      'per a comprovar si continua sent d\'aquest tipus. ' + COMO_MAT,
      [
        { id: 'tipo', label: 'Tipus', type: 'select', value: 'diagonal',
          options: TIPOS.map(function (t) { return { value: t.value, label: t.nom }; }) },
        { id: 'n', label: 'Ordre n', type: 'range', min: 2, max: 5, value: 3 },
        { id: 'txt', label: 'Matriu', type: 'text', value: '2 0 0; 0 -3 0; 0 0 5', ancho: '18rem' },
        { id: 'dp', label: 'Diagonal principal', type: 'check', value: true },
        { id: 'ds', label: 'Diagonal secundària', type: 'check', value: true },
        { id: 'gen', label: 'Genera un exemple', type: 'button', click: function (ctl) {
          var n = ent(ctl.n && ctl.n.value, 2, 5, 3);
          var tipo = (ctl.tipo && ctl.tipo.value) || 'diagonal';
          try { pon(ctl, { txt: S.matTxt(ejemploDe(tipo, n)) }); } catch (e) { /* se avisa al calcular */ }
        } },
        escenarios([
          { txt: 'identitat d\'ordre 4', set: { tipo: 'identidad', n: 4, txt: '1 0 0 0; 0 1 0 0; 0 0 1 0; 0 0 0 1', dp: true, ds: true } },
          { txt: 'escalar 3I', set: { tipo: 'escalar', n: 3, txt: '3 0 0; 0 3 0; 0 0 3', dp: true, ds: true } },
          { txt: 'diagonal', set: { tipo: 'diagonal', n: 3, txt: '2 0 0; 0 -3 0; 0 0 5', dp: true, ds: true } },
          { txt: 'triangular superior', set: { tipo: 'triangular', n: 3, txt: '1 2 3; 0 4 5; 0 0 6', dp: true, ds: false } },
          { txt: 'triangular inferior', set: { tipo: 'triangularInf', n: 3, txt: '1 0 0; 2 3 0; 4 5 6', dp: true, ds: false } },
          { txt: 'simètrica', set: { tipo: 'simetrica', n: 3, txt: '1 2 3; 2 0 -1; 3 -1 4', dp: true, ds: true } },
          { txt: 'antisimètrica', set: { tipo: 'antisimetrica', n: 3, txt: '0 2 -3; -2 0 1; 3 -1 0', dp: true, ds: true } },
          { txt: 'nul·la d\'ordre 3', set: { tipo: 'nula', n: 3, txt: '0 0 0; 0 0 0; 0 0 0', dp: true, ds: true } },
          { txt: 'singular', tit: 'Files proporcionals: determinant 0', set: { tipo: 'singular', n: 3, txt: '1 2 3; 2 4 6; 0 1 1', dp: true, ds: true } },
          { txt: 'ja no és diagonal', tit: 'N\'hi ha prou amb un element fora de lloc', set: { tipo: 'diagonal', n: 3, txt: '2 0 7; 0 -3 0; 0 0 5', dp: true, ds: true } }
        ])
      ],
      guarda(function (v) {
        var T = tipoDe(v.tipo);
        var A = leeMat(v.txt, 'la matriu', { cuadrada: true });
        var n = A.f;
        var cl = S.clasifica(A);
        var dp = S.diagPrincipal(A), ds = S.diagSecundaria(A);
        var cumple = !!cl[T.prop];

        var marcas = [], i;
        if (v.dp) for (i = 0; i < n; i++) marcas.push({ i: i, j: i, col: COL.azul, fondo: 'rgba(25,118,210,.13)', grosor: 3.4 });
        if (v.ds) for (i = 0; i < n; i++) marcas.push({ i: i, j: n - 1 - i, col: COL.morado, grosor: 2.6 });

        var h = enun('Tipus triat: <b>' + esc(T.nom) + '</b>. ' + T.def);

        h += figuraMat(A, {
          titulo: 'Matriu quadrada d\'ordre ' + n,
          subtitulo: (v.dp ? 'diagonal principal en blava' : '') +
            (v.dp && v.ds ? ' · ' : '') + (v.ds ? 'diagonal secundària en morat' : ''),
          nombre: 'A', marcas: marcas, pulsable: false,
          pie: 'Traça (suma de la diagonal principal) = ' + llano(cl.traza),
          label: 'Matriu quadrada amb les dues diagonals ressaltades',
          cap: 'La diagonal principal és $a_{11}, a_{22}, \\dots, a_{' + n + n + '}$; la secundària va de ' +
            '$a_{1' + n + '}$ a $a_{' + n + '1}$. Només la principal intervé en la traça.'
        });
        h += S.leyenda([
          [COL.azul, 'diagonal principal: ' + K(dp.map(function (x) { return FT(x); }).join(',\\; '))],
          [COL.morado, 'diagonal secundària: ' + K(ds.map(function (x) { return FT(x); }).join(',\\; '))]
        ]);

        h += S.kvs([
          'orden ' + K(String(n)),
          'traza ' + K('\\operatorname{tr}(A) = ' + FT(cl.traza)),
          'determinante ' + K('\\det(A) = ' + FT(cl.det)),
          'rango ' + K('\\operatorname{rg}(A) = ' + cl.rango),
          cumple ? S.badge('sí que és ' + T.nom, 'si') : S.badge('ja no és ' + T.nom, 'no')
        ]);

        h += S.expr('Traça', '\\operatorname{tr}(A) = ' +
          S.sumandosTex(dp.map(function (x) { return FT(x); })) + ' = ' + FT(cl.traza));

        h += (cumple
          ? tarjeta('Continua sent ' + T.nom + '?', '<p>' + S.badge('sí', 'si') + ' ' +
            (cl.razones[T.prop] || '') + '</p>', 'ap-card-ok')
          : tarjeta('Continua sent ' + T.nom + '?', '<p>' + S.badge('no', 'no') + ' ' +
            (cl.razones[T.prop] || '') + '</p>' +
            nota('Edita la matriu o premeu <b>Genera l\'exemple</b> per a obtenir una altra del tipus escollit.'),
            'ap-card-ko'));

        h += S.kvs(cl.nombres.length
          ? cl.nombres.map(function (x) { return S.badge(x, 'info'); })
          : [S.badge('sense etiquetes especials', 'info')]);

        h += S.tabla(['Element', 'Diagonal principal', 'Diagonal secundària'],
          dp.map(function (x, k) {
            return ['posició ' + (k + 1),
              K('a_{' + (k + 1) + (k + 1) + '} = ' + FT(x)),
              K('a_{' + (k + 1) + (n - k) + '} = ' + FT(ds[k]))];
          }), { thPrimera: true });

        h += nota('La traça només suma la <b>diagonal principal</b>: la secundària no intervé. ' +
          'I ull, l\'ordre d\'una matriu quadrada és el seu nombre de files (o columnes), no la seva dimensió ' +
          'escrita com a producte.');
        return h;
      }));
  };

  /* ==================================================================
     7 · transpuesta · Transposición de matrices
     ================================================================== */
  R.transpuesta = function (node) {
return S.shell(node, 'Transposició de matrius',
      'La <b>transposada</b> $A^t$ s\'obté canviant files per columnes: la fila 1 de $A$ passa a ser ' +
      'la columna 1 de $A^t$, la fila 2 la columna 2, etc. Escriu les matrius per files: ' +
      '<code>1 2 3; 4 5 6</code> i <code>0 1 -1; 2 0 3</code> (s\'admeten fraccions: ' +
      '<code>1/2 3; 0 -2</code>). Mou el control lliscant <b>fila i</b> per a veure alhora la fila $i$ de $A$ ' +
      'i la columna $i$ de $A^t$, i tria a baix quina propietat vols comprovar amb les teves pròpies matrius.',
      [
        { id: 'a', label: 'Matriu A', type: 'text', value: '1 2 3; 4 5 6', ancho: '15rem' },
        { id: 'b', label: 'Matriu B', type: 'text', value: '0 1 -1; 2 0 3', ancho: '15rem' },
        { id: 'i', label: 'Fila i d\'A', type: 'range', min: 1, max: MAXDIM, value: 1 },
        { id: 'prop', label: 'Propietat', type: 'select', value: 'doble', options: [
          { value: 'doble', label: '(Aᵗ)ᵗ = A' },
          { value: 'suma', label: '(A+B)ᵗ = Aᵗ + Bᵗ' },
          { value: 'producto', label: '(A·B)ᵗ = Bᵗ·Aᵗ' }
        ] },
        escenarios([
          { txt: 'rectangular 2×3', tit: 'La transposada és 3×2', set: { a: '1 2 3; 4 5 6', b: '0 1 -1; 2 0 3', i: 1, prop: 'doble' } },
          { txt: 'doble transposició', set: { a: '1 2 3; 4 5 6', b: '0 1 -1; 2 0 3', i: 2, prop: 'doble' } },
          { txt: 'transposada de la suma', set: { a: '1 2; 3 4', b: '5 -1; 0 2', i: 1, prop: 'suma' } },
          { txt: 'transposada del producte', tit: 'Ull: l\'ordre s\'inverteix', set: { a: '1 2 3; 4 5 6', b: '1 0; 0 1; 2 -1', i: 1, prop: 'producto' } },
          { txt: 'matriu simètrica', tit: 'Es compleix Aᵗ = A', set: { a: '1 2 3; 2 0 -1; 3 -1 4', b: '1 0 0; 0 1 0; 0 0 1', i: 2, prop: 'doble' } },
          { txt: 'matriu fila i la seva columna', set: { a: '3 -1 0 5', b: '1 1 1 1', i: 1, prop: 'suma' } },
          { txt: 'dimensions incompatibles', tit: 'Aquí no es pot sumar', set: { a: '1 2 3; 4 5 6', b: '1 2; 3 4', i: 1, prop: 'suma' } }
        ])
      ],
      guarda(function (v, ctl, out, api) {
        var A = leeMat(v.a, 'la matriu A');
        var At = S.matTrans(A);
        var i = ent(v.i, 1, MAXDIM, 1);
        if (i > A.f) i = A.f;

        var h = enun('Transposar és <b>escriure les files com a columnes</b>. Si $A$ és de dimensió ' +
          K(S.dimTex(A)) + ', llavors $A^t$ és de dimensió ' + K(S.dimTex(At)) + ': les dimensions ' +
          's\'intercanvien.');

        h += figuraMats([
          { A: A, nombre: 'A', rot: true, filaHi: [i - 1], pulsable: true },
          { A: At, nombre: 'At (transposada)', rot: true, colHi: [i - 1], pulsable: false }
        ], {
          titulo: 'La fila ' + i + ' de A és la columna ' + i + ' d\'At',
          subtitulo: 'A és de ' + A.f + ' × ' + A.c + ' i At és de ' + At.f + ' × ' + At.c,
          pie: 'Fila ' + i + ' de A: ' + A.a[i - 1].map(function (x) { return llano(x); }).join('  '),
          label: 'Una matriu i la transposada, amb la fila i la columna ressaltades',
          cap: 'Els elements compleixen $(A^t)_{ji} = a_{ij}$: el que estava a la fila $i$ i la columna $j$ ' +
            'passa a la fila $j$ i la columna $i$.'
        });
        /* Pulsando una celda de A se elige su fila: la columna gemela de
           A^t se resalta al instante. */
        celdasPulsables(api, 'i', null);

        h += rejilla2([
          tarjeta('Matriu A', S.expr('', 'A = ' + S.matTex(A), false) +
            nota('Dimensió $' + S.dimTex(A) + '$.')),
          tarjeta('Transposada Aᵗ', S.expr('', 'A^t = ' + S.matTex(At), false) +
            nota('Dimensió $' + S.dimTex(At) + '$.'))
        ]);

        var fila = A.a[i - 1].map(function (x, k) { return '$a_{' + i + (k + 1) + '} = ' + FT(x) + '$'; });
        h += nota('La fila ' + i + ' de $A$ és ' + fila.join(', ') + ', i aquests mateixos números formen la ' +
          'columna ' + i + ' de $A^t$, en el mateix ordre.');

        /* propiedades */
        if (v.prop === 'doble') {
          var Att = S.matTrans(At);
          var ok = S.matIgual(Att, A);
          h += tarjeta('Propietat: la transposada de la transposada',
            S.expr('Càlcul', '(A^t)^t = ' + S.matTex(Att)) +
            '<p>' + (ok ? S.badge('es compleix (A^t)^t = A', 'si') : S.badge('alguna cosa falla', 'no')) +
            ' En transposar dues vegades es torna al punt de partida: les files passen a columnes i ' +
            'les columnes una altra vegada a files.</p>', ok ? 'ap-card-ok' : 'ap-card-ko');
        } else {
          var B;
          try { B = leeMat(v.b, 'la matriu B'); }
          catch (e) {
            return h + avisoSuave('Per a comprovar aquesta propietat, cal també la matriu $B$. ' +
              esc(e.message));
          }
          var Bt = S.matTrans(B);
          if (v.prop === 'suma') {
            if (A.f !== B.f || A.c !== B.c) {
              h += tarjeta('Propietat: transposada d\'una suma',
                '<p>' + S.badge('no es pot sumar', 'no') + ' La matriu $A$ és de $' + S.dimTex(A) +
                '$ i la matriu $B$ és de $' + S.dimTex(B) + '$. Per a sumar dues matrius cal que calgui ' +
                'tinguin la <b>mateixa dimensió</b>, perquè la suma es fa element a element. ' +
                'Escriu $B$ amb ' + A.f + ' files i ' + A.c + ' columnes, per exemple <code>' +
                esc(S.matTxt(S.matNula(A.f, A.c))) + '</code>.</p>', 'ap-card-ko');
            } else {
              var Sm = S.matSuma(A, B), izq = S.matTrans(Sm), der = S.matSuma(S.matTrans(A), Bt);
              var ok2 = S.matIgual(izq, der);
              h += tarjeta('Propietat: transposada d\'una suma',
                S.expr('Primer se suma i després es transposa', '(A + B)^t = ' + S.matTex(Sm) + '^t = ' + S.matTex(izq)) +
                S.expr('Primer es transposa i després se suma', 'A^t + B^t = ' + S.matTex(S.matTrans(A)) +
                  ' + ' + S.matTex(Bt) + ' = ' + S.matTex(der)) +
                '<p>' + (ok2 ? S.badge('coinciden', 'si') + ' ' + K('(A+B)^t = A^t + B^t') : S.badge('no coincideixen', 'no')) +
                ' L\'ordre dels sumands no importa: transposar respecta la suma.</p>',
                ok2 ? 'ap-card-ok' : 'ap-card-ko');
            }
          } else {
            if (A.c !== B.f) {
              h += tarjeta('Propietat: transposada d\'un producte',
                '<p>' + S.badge('no es pot multiplicar', 'no') + ' $A$ és de $' + S.dimTex(A) +
                '$ i $B$ és de $' + S.dimTex(B) + '$: per a multiplicar $A \\cdot B$ les <b>columnes de $A$</b> ' +
                '(' + A.c + ') han de coincidir amb les <b>files de $B$</b> (' + B.f + '). ' +
                'Escriu una $B$ amb ' + A.c + ' filas.</p>', 'ap-card-ko');
            } else {
              var P = S.matProd(A, B), izq2 = S.matTrans(P), der2 = S.matProd(Bt, S.matTrans(A));
              var ok3 = S.matIgual(izq2, der2);
              var mal = (Bt.c === S.matTrans(A).f) ? S.matProd(S.matTrans(A), Bt) : null;
              h += tarjeta('Propietat: transposada d\'un producte',
                S.expr('Producte i després transposició', '(A \\cdot B)^t = ' + S.matTex(P) + '^t = ' + S.matTex(izq2)) +
                S.expr('Transposa i inverteix l\'ordre', 'B^t \\cdot A^t = ' + S.matTex(izq2)) +
                '<p>' + (ok3 ? S.badge('coinciden', 'si') + ' ' + K('(A \\cdot B)^t = B^t \\cdot A^t') : S.badge('no coincideixen', 'no')) +
                ' Aquí s\'inverteix <b>ordre</b>: primer $B^t$ i després $A^t$.</p>' +
                (mal ? '<p>Si es fa $A^t \\cdot B^t$ sortiria ' + K(S.matTex(mal)) +
                  ', que en general no és el mateix.</p>'
                  : '<p>De fet, $A^t \\cdot B^t$ ni tan sols es pot calcular: les dimensions no encaixen.</p>'),
                ok3 ? 'ap-card-ok' : 'ap-card-ko');
            }
          }
        }

        var cl = S.clasifica(A);
        if (cl.cuadrada) {
          h += nota(cl.simetrica
            ? 'Aquesta matriu és <b>simètrica</b>: coincideix amb la vostra transposada, $A^t = A$.'
            : (cl.antisimetrica
              ? 'Aquesta matriu és <b>antisimètrica</b>: en transposar canvien tots els signes, $A^t = -A$.'
              : 'Compara $A$ amb $A^t$: si coincideixin, la matriu seria simètrica.'));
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
      throw Error('Falta el triangle superior. Escriu una línia per fila, començant a la diagonal ' +
        'i separant les files amb «;». Per a ordre 3: 1 2 3; 4 5; 6.');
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
        throw Error('En el triangle superior d\'una matriu d\'ordre ' + n + ', la fila ' + (i + 1) +
          ' ha de tenir ' + esperado + (esperado === 1 ? ' element' : ' elements') +
          ' (des de la diagonal cap a la dreta) i heu escrit ' + leidas[i].length +
          '. Per ordre ' + n + ' cal escriure, per exemple, ' + ejemploTriangulo(n) + '.');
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
return S.shell(node, 'Simetria i antisimetria',
      'Una matriu quadrada és <b>simètrica</b> si $a_{ij} = a_{ji}$ (coincideix amb la vostra transposada) i ' +
      '<b>antisimètrica</b> si $a_{ij} = -a_{ji}$ (i llavors la seva diagonal principal és forçosament de ' +
      'zeros). En el mode <i>triangle superior</i> escriu només la meitat de dalt, una línia per fila ' +
      'començant en la diagonal i separant les files amb <code>;</code>: per a ordre 3, ' +
      '<code>1 2 3; 4 5; 6</code>, i la miniaplicació reflecteix la resta. En el mode <i>matriu completa</i> ' +
      'escrius la matriu sencera (<code>1 2; 2 5</code>) i la miniaplicació marca els parells que es corresponen ' +
      'i els que fallen. S\'admeten fraccions (<code>1/2 3; 0 -2</code>).',
      [
        { id: 'modo', label: 'Tipus', type: 'select', value: 'sim', options: [
          { value: 'sim', label: 'simètrica (a_ij = a_ji)' },
          { value: 'anti', label: 'antisimètrica (a_ij = −a_ji)' }
        ] },
        { id: 'origen', label: 'Entrada', type: 'select', value: 'triangulo', options: [
          { value: 'triangulo', label: 'triangle superior' },
          { value: 'completa', label: 'matriu completa' }
        ] },
        { id: 'n', label: 'Ordre n', type: 'range', min: 2, max: 5, value: 3 },
        { id: 'tri', label: 'Triangle superior', type: 'text', value: '1 2 3; 4 5; 6', ancho: '14rem' },
        { id: 'txt', label: 'Matriu completa', type: 'text', value: '1 2 3; 2 4 -1; 3 -1 0', ancho: '16rem' },
        escenarios([
          { txt: 'simètrica d\'ordre 3', set: { modo: 'sim', origen: 'triangulo', n: 3, tri: '1 2 3; 4 5; 6' } },
          { txt: 'antisimètrica d\'ordre 3', tit: 'La diagonal es força a zero', set: { modo: 'anti', origen: 'triangulo', n: 3, tri: '0 2 -3; 0 5; 0' } },
          { txt: 'simètrica d\'ordre 4', set: { modo: 'sim', origen: 'triangulo', n: 4, tri: '2 1 0 -1; 3 4 5; 6 7; 8' } },
          { txt: 'amb fraccions', set: { modo: 'sim', origen: 'triangulo', n: 3, tri: '1/2 3 -1; 2/3 0; 5' } },
          { txt: 'comprovar una simètrica', set: { modo: 'sim', origen: 'completa', n: 3, txt: '1 2 3; 2 4 -1; 3 -1 0' } },
          { txt: 'gairebé simètrica: falla un parell', tit: 'Localitza l\'element culpable', set: { modo: 'sim', origen: 'completa', n: 3, txt: '1 2 3; 2 4 -1; 7 -1 0' } },
          { txt: 'antisimètrica amb diagonal malament', tit: 'La diagonal ha de ser de zeros', set: { modo: 'anti', origen: 'completa', n: 3, txt: '1 2 -3; -2 0 5; 3 -5 0' } },
          { txt: 'antisimètrica correcta', set: { modo: 'anti', origen: 'completa', n: 3, txt: '0 2 -3; -2 0 5; 3 -5 0' } }
        ])
      ],
      guarda(function (v) {
        var anti = v.modo === 'anti';
        var n = ent(v.n, 2, 5, 3);
        var A, avisos = '';
        if (v.origen === 'completa') {
          A = leeMat(v.txt, 'la matriu', { cuadrada: true });
          n = A.f;
        } else {
          A = desdeTriangulo(v.tri, n, anti);
          if (anti) avisos += avisoSuave('En el mode antisimètric, la <b>diagonal principal es força a ' +
            'zero</b>: si $a_{ii} = -a_{ii}$, llavors $2a_{ii} = 0$ i per tant $a_{ii} = 0$.');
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
          ? 'Matriu <b>antisimètrica</b>: cada element i el seu reflectit respecte de la diagonal principal ' +
            'han de ser oposats, $a_{ij} = -a_{ji}$, i la diagonal ha de ser de zeros.'
          : 'Matriu <b>simètrica</b>: cada element i el seu reflectit respecte de la diagonal principal ' +
            'han de ser iguals, $a_{ij} = a_{ji}$. És com si la diagonal fos un mirall.');
        h += avisos;

        h += figuraMats([
          { A: A, nombre: 'A', rot: true, marcas: marcas, pulsable: false },
          { A: S.matTrans(A), nombre: 'At', op: '·  ·  ·', rot: false, pulsable: false }
        ], {
          titulo: (anti ? 'Antisimetria' : 'Simetria') + ': parells reflectits respecte de la diagonal',
          subtitulo: 'cada color uneix la posició (i, j) amb la posició (j, i); en vermell, els parells que fallen',
          pie: cumple ? (anti ? 'Es compleix At = −A' : 'Es compleix At = A')
            : (anti ? 'No es compleix At = −A' : 'No es compleix At = A'),
          label: 'Matriu i transposada amb els parells simètrics marcats',
          cap: anti ? 'Comparació amb $-A^t$: si la matriu és antisimètrica, $A^t = -A$.'
            : 'Comparació amb $A^t$: si la matriu és simètrica, $A^t = A$.'
        });

        h += S.kvs([
          'orden ' + K(String(n)),
          cumple ? S.badge(anti ? 'és antisimètrica' : 'és simètrica', 'si')
            : S.badge(anti ? 'no és antisimètrica' : 'no és simètrica', 'no'),
          'parells comparats: ' + K(String(pares.length)),
          fallos.length ? S.badge(fallos.length + (fallos.length === 1 ? ' parell falla' : ' parells fallen'), 'no')
            : S.badge('tots els parells quadren', 'si')
        ]);

        h += S.tabla(['Parell de posicions', 'Valors', anti ? 'Són oposats?' : 'Són iguals?'],
          pares.map(function (p) {
            return {
              clase: p.bien ? 'ap-ok-row' : '',
              celdas: [
                K('(a_{' + (p.i + 1) + (p.j + 1) + '},\\ a_{' + (p.j + 1) + (p.i + 1) + '})'),
                K(FT(p.x) + ' \\quad\\text{i}\\quad ' + FT(p.y)),
                p.bien ? S.badge('sí', 'si')
                  : S.badge('no: hauria de ser ' + (anti ? FT(p.x.opuesto()) : FT(p.x)), 'no')
              ]
            };
          }), { thPrimera: false });

        if (anti) {
          h += (diagMal.length
            ? tarjeta('Diagonal principal', '<p>' + S.badge('mal', 'no') +
              ' En una matriu antisimètrica tots els elements de la diagonal han de ser zero, ' +
              'i aquí no ho són: ' + diagMal.map(function (k) {
                return '$a_{' + (k + 1) + (k + 1) + '} = ' + FT(A.a[k][k]) + '$';
              }).join(', ') + '.</p>', 'ap-card-ko')
            : tarjeta('Diagonal principal', '<p>' + S.badge('correcta', 'si') +
              ' Tots els elements de la diagonal són zero, com exigeix l\'antisimetria: de ' +
              '$a_{ii} = -a_{ii}$ es dedueix $a_{ii} = 0$.</p>', 'ap-card-ok'));
        }

        h += rejilla2([
          tarjeta('Matriu A', S.expr('', 'A = ' + S.matTex(A), false)),
          tarjeta(anti ? 'La seva transposada i la seva oposada' : 'La vostra transposada',
            S.expr('', 'A^t = ' + S.matTex(S.matTrans(A)), false) +
            (anti ? S.expr('', '-A = ' + S.matTex(S.opuesta(A)), false) : ''))
        ]);

        h += '<p>' + (anti ? cl.razones.antisimetrica : cl.razones.simetrica) + '</p>';
        h += nota(anti
          ? 'Una matriu antisimètrica sempre té traça zero, perquè la seva diagonal és de zeros.'
          : 'Qualsevol matriu diagonal és simètrica: si tot el que hi ha fora de la diagonal és zero, ' +
            'el reflex d\'un zero és un altre zero.');
        return h;
      }));
  };

  /* ==================================================================
     9 · descomponSim · A = S + H
     ================================================================== */
  R.descomponSim = function (node) {
return S.shell(node, 'Tota matriu quadrada és suma d\'una simètrica i una antisimètrica',
      'Escriu una matriu <b>quadrada</b> per files, separant les files amb <code>;</code>: ' +
      '<code>1 2 3; 4 5 6; 7 8 9</code> (s\'admeten fraccions, <code>1/2 3; 0 -2</code>). ' +
      'L\'applet calcula la <b>part simètrica</b> $S = \\tfrac12(A + A^t)$ i la <b>part ' +
      'antisimètrica</b> $H = \\tfrac12(A - A^t)$, comprova que $A = S + H$ i verifica que $S$ és ' +
      'simètrica i $H$ antisimètrica. Amb els controls lliscants <b>i</b> i <b>j</b> (o prement una cel·la) ' +
      'pots veure la comprovació en una posició concreta.',
      [
        { id: 'txt', label: 'Matriu A', type: 'text', value: '1 2 3; 4 5 6; 7 8 9', ancho: '18rem' },
        { id: 'i', label: 'Fila i', type: 'range', min: 1, max: 5, value: 1 },
        { id: 'j', label: 'Columna j', type: 'range', min: 1, max: 5, value: 2 },
        { id: 'pasos', label: 'Mostra els passos', type: 'check', value: true },
        { id: 'azar', label: 'Matriu a l\'atzar', type: 'button', click: function (ctl) {
          var n = 3;
          try {
            var A0 = S.parseMat(String(ctl.txt.value || '1 2; 3 4'));
            n = Math.min(Math.max(A0.f, 2), 4);
          } catch (e) { n = 3; }
          pon(ctl, { txt: S.matTxt(S.matAleatoria(n, n, { min: -5, max: 8 })) });
        } },
        escenarios([
          { txt: 'clàssica 3×3', tit: 'La matriu dels nou primers números', set: { txt: '1 2 3; 4 5 6; 7 8 9', i: 1, j: 2, pasos: true } },
          { txt: 'ordre 2', set: { txt: '1 2; 3 4', i: 1, j: 2, pasos: true } },
          { txt: 'ja és simètrica', tit: 'Llavors H és la matriu nul·la', set: { txt: '1 2 3; 2 0 -1; 3 -1 4', i: 1, j: 3, pasos: true } },
          { txt: 'ja és antisimètrica', tit: 'Llavors S és la matriu nul·la', set: { txt: '0 2 -3; -2 0 5; 3 -5 0', i: 1, j: 2, pasos: true } },
          { txt: 'apareixen fraccions', tit: 'Les mitjanes no sempre són senceres', set: { txt: '0 1; 0 0', i: 1, j: 2, pasos: true } },
          { txt: 'ordre 4', set: { txt: '1 2 3 4; 0 1 2 3; 0 0 1 2; 0 0 0 1', i: 2, j: 4, pasos: false } },
          { txt: 'amb fraccions', set: { txt: '1/2 3; -2 5/3', i: 1, j: 2, pasos: true } }
        ])
      ],
      guarda(function (v, ctl, out, api) {
        var A = leeMat(v.txt, 'la matriu A', { max: 5, cuadrada: true });
        var n = A.f;
        var D = S.descomponSim(A);
        var i = ent(v.i, 1, 5, 1), j = ent(v.j, 1, 5, 1);
        if (i > n) i = n;
        if (j > n) j = n;

        var h = enun('Tota matriu quadrada es pot escriure, i d\'una sola manera, com a suma d\'una ' +
          'matriu <b>simètrica</b> i una matriu <b>antisimètrica</b>: ' + K('A = S + H') + '.');

        h += figuraMats([
          { A: A, nombre: 'A', rot: true, pulsable: true, sub: 'matriu de partida',
            marcas: [{ i: i - 1, j: j - 1, col: COL.rojo }] },
          { A: D.S, nombre: 'S (simètrica)', op: '=', rot: false, pulsable: false,
            sub: 'S = (A + At) / 2', marcas: [{ i: i - 1, j: j - 1, col: COL.rojo }] },
          { A: D.H, nombre: 'H (antisimètrica)', op: '+', rot: false, pulsable: false,
            sub: 'H = (A − At) / 2', marcas: [{ i: i - 1, j: j - 1, col: COL.rojo }] }
        ], {
          titulo: 'Descomposició A = S + H',
          subtitulo: 'la cel·la marcada compleix a' + i + j + ' = s' + i + j + ' + h' + i + j,
          cw: 96,
          pie: llano(A.a[i - 1][j - 1]) + ' = ' +
            S.sumandosTxt([llano(D.S.a[i - 1][j - 1]), llano(D.H.a[i - 1][j - 1])]),
          label: 'Una matriu i les seves parts simètrica i antisimètrica',
          cap: 'Comprovació en la posició marcada: $a_{' + i + j + '} = ' + FT(A.a[i - 1][j - 1]) +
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
            tarjeta('Part simètrica', S.expr('', 'S = ' + S.matTex(D.S), false)),
            tarjeta('Part antisimètrica', S.expr('', 'H = ' + S.matTex(D.H), false))
          ]);
        }

        h += S.kvs([
          D.simetricaOk ? S.badge('S és simètrica', 'si') : S.badge('No és simètrica', 'no'),
          D.antisimetricaOk ? S.badge('H és antisimètrica', 'si') : S.badge('H no és antisimètrica', 'no'),
          D.sumaOk ? S.badge('S + H = A', 'si') : S.badge('S + H ≠ A', 'no'),
          'traça de A: ' + K('\\operatorname{tr}(A) = ' + FT(S.traza(A)))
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
        h += S.tabla(['Posició', 's_ij + h_ij', 'a_ij'], filas, { thPrimera: false });

        h += rejilla2([
          tarjeta('Per què S és simètrica?',
            '<p>Perquè $S^t = \\tfrac12 (A + A^t)^t = \\tfrac12 (A^t + A) = S$: en transposar una suma ' +
            'es transposen els sumands, i la suma no canvia d\'ordre.</p>' +
            S.expr('', 'S^t = ' + S.matTex(S.matTrans(D.S)) + ' = S', false), 'ap-card-ok'),
          tarjeta('Per què H és antisimètrica?',
            '<p>Perquè $H^t = \\tfrac12 (A - A^t)^t = \\tfrac12 (A^t - A) = -H$: en transposar, la resta ' +
            'canvia d\'ordre i apareix el signe menys.</p>' +
            S.expr('', 'H^t = ' + S.matTex(S.matTrans(D.H)) + ' = -H', false), 'ap-card-ok')
        ]);

        var cl = S.clasifica(A);
        if (cl.simetrica) h += nota('Com $A$ ja era simètrica, la seva part antisimètrica és la <b>matriu nul·la</b>: ' +
          '$H = 0$ y $S = A$.');
        if (cl.antisimetrica) h += nota('Com $A$ ja era antisimètrica, la seva part simètrica és la <b>matriu nul·la</b>: ' +
          '$S = 0$ y $H = A$.');
        h += nota('Aquesta descomposició és <b>única</b>: si $A = S\' + H\'$ amb $S\'$ simètrica i $H\'$ ' +
          'antisimètrica, en transposar s\'obté $A^t = S\' - H\'$, i sumant i restant les dues ' +
          'igualtats surten exactament $S\' = \\tfrac12(A + A^t)$ i $H\' = \\tfrac12(A - A^t)$.');
        return h;
      }));
  };

  /* ==================================================================
     cierre del módulo
     ================================================================== */
  S.extraA = true;
  if (S.monta) S.monta();
})();
