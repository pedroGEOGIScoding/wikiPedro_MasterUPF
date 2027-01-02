/* =====================================================================
   det-applets-a.js · Módulo A del Tema 2 «Determinantes»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-a.js

   Applets de los archivos 01 «Determinantes» y 02 «Determinantes de
   orden 2 y 3». Se carga DESPUÉS del núcleo det-applets.js (window.DET),
   de la capa de álgebra matricial det-applets-alg.js y de la capa propia
   del tema det-applets-det.js, de la que toma TODO el motor exacto:
   lectura de matrices, determinante, regla de Sarrus, polinomio del
   determinante con parámetro y resolución de la ecuación det = valor.
   Aquí no se calcula álgebra «a mano»: este módulo orquesta, explica y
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

   orden2        Matriz 2×2 editable. Modo «diagonales»: las dos
                 diagonales resaltadas en verde y en rojo sobre un SVG
                 grande, el producto de cada una y la resta final. Modo
                 «área»: el determinante como área con signo del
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
   · Nunca se escribe «+ −3»: se escribe «+ (−3)» (S.parTxtDet,
     S.sumandosTxt, S.sumandosTex).
   · Los títulos no se numeran: el armazón escribe «Applet · …».

   Sin OJS, sin CDN, sin dependencias externas. ES5 (var/function) salvo
   BigInt, que ya usa el núcleo.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('determinants det-applets-a.js necessita det-applets.js carregat abans.');
    }
    return;
  }
  if (!S.parseMat || !S.det) {
    if (window.console && console.error) {
      console.error('determinants det-applets-a.js necessita det-applets-alg.js carregat abans.');
    }
    return;
  }
  if (!S.sarrus || !S.polDeMatriz) {
    if (window.console && console.error) {
      console.error('determinants det-applets-a.js necessita det-applets-det.js carregat abans.');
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
    'Escriu la matriu <b>per files</b>: els elements d\'una fila separats per espais i les ' +
    'files separades per <code>;</code> o per salts de línia. Per exemple <code>1 2 3; 4 5 6</code> ' +
    'és una matriu de dimensió 2×3. S\'admeten enters (<code>-2</code>), decimals amb coma ' +
    '(<code>0,5</code>) i fraccions (<code>1/2</code>). Totes les files han de tenir el mateix ' +
    'nombre d\'elements.';

  var COMO_NUM =
    'Els nombres s\'escriuen com a enter (<code>3</code>, <code>-2</code>), decimal amb coma ' +
    '(<code>0,5</code>) o fracció (<code>3/4</code>).';

  function pista() {
    return 'Escriu els elements de cada fila separats per espais i files separades ' +
      'per «;», per exemple 1 2 3; 4 5 6.';
  }

  /* Lectura de una matriz con tope de tamaño para que quepa en la figura. */
  function leeMat(txt, nombre, opts) {
    opts = opts || {};
    nombre = nombre || 'la matriu';
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    if (t === '') throw Error('Falta ' + nombre + '. ' + pista());
    var A = S.parseMat(t);
    if (opts.orden && (A.f !== opts.orden || A.c !== opts.orden)) {
      throw Error('Aquí fa falta una matriu d\'ordre ' + opts.orden + ' (és a dir, de ' +
        opts.orden + '×' + opts.orden + ') i ' + nombre + ' és de ' + A.f + '×' + A.c + '. ' +
        (opts.orden === 3 ? 'Escriu per exemple 1 2 3; 4 5 6; 7 8 10.' : 'Escriu per exemple 3 1; 2 4.'));
    }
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
    if (opts.orden && A.f !== opts.orden) {
      throw Error('Aquí fa falta una matriu d\'ordre ' + opts.orden + ' (és a dir, de ' +
        opts.orden + '×' + opts.orden + ') i ' + nombre + ' és de ' + A.f + '×' + A.c + '. ' +
        (opts.orden === 3 ? 'Escriu per exemple 1 2 3; 4 5 6; 7 8 10.' : 'Escriu per exemple 3 1; 2 4.'));
    }
    return A;
  }

  /* Lectura de un número suelto con mensaje propio. */
  function leeNum(txt, nombre) {
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    if (t === '') throw Error('Falta ' + nombre + '. ' + COMO_NUM.replace(/<[^>]*>/g, ''));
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
     6 -> «6», 0,5 -> «0,5». Nunca deja un punto decimal a la vista. */
  function numCom(x) {
    var t = String(x);
    if (t.indexOf('e') >= 0 || t.indexOf('E') >= 0) t = Number(x).toFixed(6).replace(/0+$/, '').replace(/\.$/, '');
    return t.replace('.', ',').replace(/^-/, '\u2212');
  }

  /* ¿Es este trozo de texto un número admitido (entero, decimal con coma o
     con punto, o fracción)? Sirve para avisar de que «hola» no es una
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
    return S.svgWrap(cuerpo + pie, W, Math.round(fondo + 24), o.label || 'Eixos', o.cap);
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
    return S.shell(node, 'Què és un determinant',
      'A cada matriu <b>quadrada</b> se li associa un nombre, el seu <b>determinant</b>. ' +
      'Les matrius rectangulars no tenen determinant. ' + COMO_MAT + ' ' +
      'Prova primer amb <code>3 1; 2 4</code> i després amb <code>1 2 3; 4 5 6</code>, que no és ' +
      'quadrada. Amb el control lliscant <b>producte destacat</b> es ressaltaran en la figura els ' +
      'elements d\'un dels sumands de la definició: en cada sumand hi ha <b>un element de ' +
      'cada fila i un de cada columna</b>, i hi ha tants sumands com maneres de triar-los, és a dir,' +
      ' n!.',
      [
        { id: 'txt', label: 'Matriu A', type: 'text', value: '3 1; 2 4', ancho: '18rem' },
        { id: 'k', label: 'Producte destacat', type: 'range', min: 0, max: 6, value: 0 },
        { id: 'sig', label: 'Següent producte', type: 'button', click: function (ctl) {
          var k = ent(ctl.k && ctl.k.value, 0, 6, 0);
          pon(ctl, { k: (k + 1) % 7 });
        } },
        escenarios([
          { txt: 'ordre 2', tit: 'Dos sumands: 2! = 2', set: { txt: '3 1; 2 4', k: 0 } },
          { txt: 'ordre 3', tit: 'Sis sumands: 3! = 6', set: { txt: '1 2 3; 4 5 6; 7 8 10', k: 0 } },
          { txt: 'ordre 1', tit: 'Un sol sumand: 1! = 1', set: { txt: '-5', k: 0 } },
          { txt: 'no quadrada 2×3', tit: 'Una matriu rectangular no té determinant', set: { txt: '1 2 3; 4 5 6', k: 0 } },
          { txt: 'no quadrada 3×2', set: { txt: '1 2; 3 4; 5 6', k: 0 } },
          { txt: 'determinant nul', tit: 'La segona fila és el doble de la primera', set: { txt: '1 2; 2 4', k: 0 } },
          { txt: 'amb fraccions', set: { txt: '1/2 3; -2 1/4', k: 0 } },
          { txt: 'ordre 4 (només el nombre)', tit: 'Amb 4! = 24 sumands ja no es llisten', set: { txt: '1 0 2 3; 0 1 4 5; 2 1 0 1; 3 0 1 2', k: 0 } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'la teva matriu');
        var m = A.f, n = A.c;
        var h = enun('Un determinant és un <b>nombre</b> associat a una matriu <b>quadrada</b>. ' +
          'S\'escriu $|A|$ o $\\det(A)$. S\'obté sumant tots els productes possibles de ' +
          '$n$ elements prenent <b>un de cada fila i un de cada columna</b>, la meitat amb el seu signe' +
          ' i l\'altra meitat amb el contrari.');

        if (m !== n) {
          h += figuraUna(A, {
            titulo: 'Matriu de dimensió ' + m + ' × ' + n,
            subtitulo: 'no és quadrada: no se li pot associar cap determinant',
            nombre: 'A', barras: false,
            pie: 'No hi ha cap manera de prendre un element de cada fila i de cada columna',
            label: 'Matriu rectangular, que no té determinant',
            cap: 'La matriu és de dimensió $' + S.dimTex(A) + '$, així que no és quadrada.'
          });
          h += S.kvs([
            'dimensió ' + K(S.dimTex(A)),
            S.badge('no és quadrada', 'no'),
            S.badge('no té determinant', 'no')
          ]);
          h += rejilla2([
            tarjeta('Per què no?',
              '<p>Per a formar un sumand cal triar un element de cada fila i, alhora, un ' +
              'de cada columna. Amb ' + m + ' files i ' + n + ' columnes això és impossible: sobren ' +
              (m > n ? 'files' : 'columnes') + '.</p>'),
            tarjeta('I llavors què es pot fer?',
              '<p>D\'una matriu rectangular sí que es poden extreure <b>menors</b>: determinants de ' +
              'les submatrius quadrades que s\'obtenen triant la mateixa quantitat de files que ' +
              'de columnes. És el que s\'usarà per a calcular el rang.</p>')
          ]);
          h += nota('Canvia la matriu per una quadrada, per exemple <code>3 1; 2 4</code>, ' +
            'i apareixerà el seu determinant.');
          return h;
        }

        var D = S.det(A);
        var nf = fact(n);
        var lista = n <= 3 ? sumandosDef(A) : [];
        var k = ent(v.k, 0, 6, 0);
        if (k > lista.length) k = 0;
        var elegido = k > 0 ? lista[k - 1] : null;

        h += figuraUna(A, {
          titulo: 'Determinant d\'ordre ' + n,
          subtitulo: elegido
            ? 'sumand ' + k + ' de ' + lista.length + ': ' + elegido.nombreTxt +
              ' (signe ' + (elegido.signo === 1 ? '+' : '\u2212') + ')'
            : (n === 1 ? 'en l\'ordre 1 hi ha un sol sumand, i porta signe +'
              : (n <= 3 ? 'mou el control lliscant per a destacar cadascun dels ' + nf + ' sumands'
                : 'en ordre ' + n + ' hi ha ' + nf + ' sumands: massa per a llistar-los')),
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
            ? 'Sumand destacat: ' + elegido.nombreTxt + ' = ' + elegido.cuentaTxt
            : 'Valor del determinant: |A| = ' + NT(D),
          label: 'Determinant d\'ordre ' + n + ' amb els elements d\'un sumand destacats',
          cap: 'Cada sumand pren <b>un element de cada fila i un de cada columna</b>: per això ' +
            'mai es repeteix ni una fila ni una columna.'
        });

        h += S.resultado(K('|A| = ' + FT(D)), 'determinant de la matriu d\'ordre ' + n);
        h += S.kvs([
          'ordre ' + K(String(n)),
          S.badge('és quadrada', 'si'),
          'sumands: ' + K(n + '! = ' + nf),
          'amb signe + : ' + K(String(nf / 2 >= 1 ? Math.max(1, nf / 2) : 1)),
          cero(D) ? S.badge('determinant nul', 'no') : S.badge('determinant no nul', 'si')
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
          h += S.tabla(['#', 'Producte', 'Signe', 'Càlcul', 'Aporta'], filas, { thPrimera: false });

          /* suma llana con los signos bien espaciados: a11·a22 - a12·a21 */
          var listaTxt = lista.map(function (t, idx) {
            if (idx === 0) return (t.signo === 1 ? '' : '\u2212 ') + t.nombreTxt;
            return (t.signo === 1 ? ' + ' : ' \u2212 ') + t.nombreTxt;
          });
          h += S.expr('Definició desenvolupada per a l\'ordre ' + n,
            '|A| = ' + lista.map(function (t, idx) {
              var s = t.nombres.map(function (s2, q) { return aijTex(q + 1, t.perm[q] + 1); }).join(' \\cdot ');
              if (idx === 0) return (t.signo === 1 ? '' : '-') + s;
              return (t.signo === 1 ? ' + ' : ' - ') + s;
            }).join(''));
          h += S.expr('Amb els nombres de la matriu',
            '|A| = ' + S.sumandosTex(lista.map(function (t) { return FT(t.aporta); })) +
            ' = ' + FT(D));
          h += nota(n === 1
            ? 'A l\'ordre 1 hi ha <b>un sol sumand</b> (' + K('1! = 1') + '), i porta signe ' +
              '<b>+</b>: no hi ha res a repartir entre els dos signes. En text pla: ' +
              esc(listaTxt.join('')) + '.'
            : nf === 2 ? 'Dels 2 sumands, un porta signe + i l\'altre signe \u2212. En text pla: ' +
              esc(listaTxt.join('')) + '.'
            : 'Els ' + nf + ' sumands es reparteixen meitat i meitat: ' + numCom(nf / 2) +
              ' porten signe + i ' + numCom(nf / 2) + ' porten signe −. En text pla: ' +
              esc(listaTxt.join('')) + '.');
        } else {
          h += rejilla2([
            tarjeta('Per què no es llisten?',
              '<p>En ordre ' + n + ' hi hauria $' + n + '! = ' + nf + '$ sumands de ' + n +
              ' factors cadascun. La definició continua valent, però per a calcular s\'usen ' +
              'els <b>adjunts</b> o el mètode de <b>fer zeros</b>.</p>'),
            tarjeta('Quants sumands hi ha',
              S.expr('', n + '! = ' + nf, false) +
              '<p>D\'ells, ' + numCom(nf / 2) + ' porten signe + i ' + numCom(nf / 2) +
              ' porten signe −.</p>')
          ]);
        }

        h += rejilla2([
          tarjeta('Notació',
            '<p>El determinant s\'escriu amb <b>barres verticals</b>:</p>' +
            S.expr('', '|A| = ' + S.detTex(A) + ' = ' + FT(D), false)),
          tarjeta('Compte',
            '<p>Aquestes barres <b>no són un valor absolut</b>. Un determinant pot ser negatiu: ' +
            'aquí val $' + FT(D) + '$.</p>')
        ]);
        return h;
      }));
  };

  /* ==================================================================
     3 · orden1 · Determinante de orden 1
     ================================================================== */
  R.orden1 = function (node) {
    return S.shell(node, 'Determinant d\'ordre 1',
      'Una matriu d\'ordre 1 té un únic element, $A = (a)$, i el seu determinant és ' +
      'exactament aquest nombre: $|A| = a$. Mou el control lliscant per a canviar $a$, o tria el mode ' +
      '<i>ho escric jo</i> i tecleja el valor. ' + COMO_NUM + ' Per exemple <code>-5</code>, ' +
      '<code>0,5</code> o <code>3/4</code>. Fixa\'t bé en l\'avís: aquestes barres <b>no són un ' +
      'valor absolut</b>.',
      [
        { id: 'modo', label: 'Valor de a', type: 'select', value: 'desl', options: [
          { value: 'desl', label: 'amb el control lliscant' },
          { value: 'escrito', label: 'ho escric jo' }
        ] },
        { id: 'a', label: 'a', type: 'range', min: -9, max: 9, value: -5 },
        { id: 'av', label: 'a (escrit)', type: 'text', value: '3/4', ancho: '8rem' },
        escenarios([
          { txt: 'a = −5', tit: 'El cas que més confon', set: { modo: 'desl', a: -5 } },
          { txt: 'a = 5', set: { modo: 'desl', a: 5 } },
          { txt: 'a = 0', tit: 'Determinant nul', set: { modo: 'desl', a: 0 } },
          { txt: 'a = 1', tit: 'La identitat d\'ordre 1', set: { modo: 'desl', a: 1 } },
          { txt: 'a = −1', set: { modo: 'desl', a: -1 } },
          { txt: 'a = 3/4', tit: 'També val amb fraccions', set: { modo: 'escrito', av: '3/4' } },
          { txt: 'a = −0,5', set: { modo: 'escrito', av: '-0,5' } }
        ])
      ],
      guarda(function (v) {
        var a = v.modo === 'escrito' ? leeNum(v.av, 'el valor de a') : F(ent(v.a, -9, 9, 0));
        var av = NT(a);
        var absA = NT(abs(a));

        var h = enun('Si $A = (a)$ és una matriu d\'ordre 1, el seu determinant és ' +
          '$|A| = \\det(A) = a$. No hi ha res a multiplicar ni a restar: el determinant ' +
          '<b>és</b> el mateix nombre.');

        /* figura hecha a mano: el determinante grande y la comparación */
        var W = 760;
        var bx = 210, by = 140, bw = 170, bh = 108;
        var b = '';
        b += S.txt(W / 2, 44, TP('Determinant d\'ordre 1'),
          { size: 24, weight: '700', fill: COL.azulOsc });
        b += S.txt(W / 2, 82, TP('les barres són les d\'un determinant, no les del valor absolut'),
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
        b += S.txt(96, y1 - 4, TP('com a DETERMINANT:   | ' + av + ' | = ' + av),
          { size: 22, weight: '700', fill: COL.verde, anchor: 'start' });
        b += S.rect(72, y2 - 36, W - 144, 46, 'rgba(198,40,40,.10)', COL.rojo, { r: 8, sw: 1.6 });
        b += S.txt(96, y2 - 4, TP('com a VALOR ABSOLUT:   | ' + av + ' | = ' + absA),
          { size: 22, weight: '700', fill: COL.rojo, anchor: 'start' });
        b += S.txt(W / 2, y2 + 56,
          TP(neg(a)
            ? 'Amb a = ' + av + ' els dos resultats són diferents: ' + av + ' i ' + absA
            : 'Amb a = ' + av + ' coincideixen per casualitat, però no signifiquen el mateix'),
          { size: 20, weight: '700', fill: COL.eje });
        var fondo = (S.altoDibujado || function () { return y2 + 60; })(b);
        h += S.svgWrap(b, W, Math.round(fondo + 24),
          'Determinant d\'ordre 1 comparat amb el valor absolut',
          'El mateix símbol, dos significats diferents: aquí les barres indiquen determinant.');

        h += S.resultado(K('|A| = ' + FT(a)), 'determinant de la matriu d\'ordre 1');
        h += S.kvs([
          'ordre ' + K('1'),
          'com a determinant: ' + K('|' + FT(a) + '| = ' + FT(a)),
          'com a valor absolut: ' + K('|' + FT(a) + '| = ' + FT(abs(a))),
          cero(a) ? S.badge('determinant nul', 'no') : S.badge('determinant no nul', 'si')
        ]);

        h += S.tabla(['S\'escriu', 'Si és determinant val', 'Si és valor absolut val'], [
          [K('|-5|'), K('-5'), K('5')],
          [K('|0|'), K('0'), K('0')],
          [K('|7|'), K('7'), K('7')],
          [K('|' + FT(a) + '|'), K(FT(a)), K(FT(abs(a)))]
        ].filter(function (fila, i, todas) {
          return todas.findIndex(function (f) { return f[0] === fila[0]; }) === i;
        }), { thPrimera: true });

        h += rejilla2([
          tarjeta('Com es distingeix',
            '<p>Ho diu el <b>context</b>: si dins de les barres hi ha una <b>matriu</b> ' +
            '(o el nom d\'una matriu), són barres de determinant; si hi ha un <b>nombre o una ' +
            'expressió numèrica</b>, són barres de valor absolut.</p>' +
            '<p>Per a evitar dubtes es pot escriure $\\det(A)$ en lloc de $|A|$.</p>', 'ap-card-ok'),
          tarjeta('Error típic',
            '<p>Escriu $\\begin{vmatrix} -5 \\end{vmatrix} = 5$. <b>Fals.</b> El determinant ' +
            'de la matriu d\'ordre 1 formada per $-5$ val $-5$: els determinants poden ser ' +
            'negatius.</p>')
        ]);
        h += nota('Aquest cas sembla una ximpleria, però és la base de la definició: ' +
          'un determinant d\'ordre $n$ s\'acabarà reduint, pas a pas, a determinants d\'' +
          'ordre 1.');
        return h;
      }));
  };

  /* ==================================================================
     4 · orden2 · Determinante de orden 2
     ================================================================== */
  R.orden2 = function (node) {
    return S.shell(node, 'Determinant d\'ordre 2',
      'El determinant d\'ordre 2 és el producte <b>diagonal principal</b> menys el ' +
      'producte de la <b>diagonal secundària</b>: $|A| = a_{11}a_{22} - a_{12}a_{21}$. ' +
      COMO_MAT + ' Escriu aquí una matriu de 2×2, per exemple <code>3 1; 2 4</code>. ' +
      'Amb el mode <i>àrea</i> s\'interpreta el determinant com l\'<b>àrea amb signe</b> del ' +
      'paral·lelogram que formen els dos vectors fila $F_1 = (a_{11}, a_{12})$ i ' +
      '$F_2 = (a_{21}, a_{22})$.',
      [
        { id: 'txt', label: 'Matriu A (2×2)', type: 'text', value: '3 1; 2 4', ancho: '16rem' },
        { id: 'modo', label: 'Mode', type: 'select', value: 'diag', options: [
          { value: 'diag', label: 'diagonals' },
          { value: 'area', label: 'àrea del paral·lelogram' }
        ] },
        { id: 'azar', label: 'Matriu a l\'atzar', type: 'button', click: function (ctl) {
          pon(ctl, { txt: S.matTxt(S.matAleatoria(2, 2, { min: -5, max: 6 })) });
        } },
        escenarios([
          { txt: 'exemple bàsic', tit: '3·4 − 1·2 = 10', set: { txt: '3 1; 2 4', modo: 'diag' } },
          { txt: 'determinant negatiu', set: { txt: '1 4; 3 2', modo: 'diag' } },
          { txt: 'determinant nul', tit: 'Files proporcionals', set: { txt: '2 3; 4 6', modo: 'diag' } },
          { txt: 'amb negatius', set: { txt: '-2 5; 3 -4', modo: 'diag' } },
          { txt: 'amb fraccions', set: { txt: '1/2 3; -2 1/4', modo: 'diag' } },
          { txt: 'àrea: base i altura', tit: 'Un rectangle de 4 per 3', set: { txt: '4 0; 0 3', modo: 'area' } },
          { txt: 'àrea amb signe negatiu', tit: 'Els dos vectors en ordre invers', set: { txt: '0 3; 4 0', modo: 'area' } },
          { txt: 'àrea nul·la: vectors alineats', set: { txt: '2 1; 4 2', modo: 'area' } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'la teva matriu', { orden: 2, max: 2 });
        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var pp = a.por(d), ps = b.por(c);
        var D = S.det(A);

        var h = enun('En ordre 2 el determinant és una resta de dos productes: ' +
          '<b>diagonal principal</b> (de dalt a l\'esquerra cap avall a la dreta) menys el ' +
          'de la <b>diagonal secundària</b>.');

        /* --- figura de las dos diagonales --- */
        var lineas = [
          { txt: 'diagonal principal (verda):  ' + aij(1, 1) + ' \u00b7 ' + aij(2, 2) + ' = ' +
              PT(a) + ' \u00b7 ' + PT(d) + ' = ' + NT(pp), col: COL.verde },
          { txt: 'diagonal secundària (vermella):  ' + aij(1, 2) + ' \u00b7 ' + aij(2, 1) + ' = ' +
              PT(b) + ' \u00b7 ' + PT(c) + ' = ' + NT(ps), col: COL.rojo },
          { txt: '|A| = ' + NT(pp) + ' \u2212 ' + PT(ps) + ' = ' + NT(D), col: COL.azulOsc, size: 22 }
        ];
        h += figuraUna(A, {
          titulo: 'Les dues diagonals d\'un determinant d\'ordre 2',
          subtitulo: 'es multiplica cada diagonal i es resten els dos productes',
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
          label: 'Determinant d\'ordre 2 amb les dues diagonals ressaltades',
          cap: 'En verd la diagonal principal, en vermell la secundària. El determinant és ' +
            'la resta dels seus productes.'
        });

        h += S.resultado(K('|A| = ' + FT(D)), 'determinant d\'ordre 2');
        h += S.expr('Regla de l\'ordre 2',
          '|A| = ' + S.detTex(A) + ' = ' + aijTex(1, 1) + aijTex(2, 2) + ' - ' +
          aijTex(1, 2) + aijTex(2, 1) + ' = ' +
          S.parNegTex(FT(a)) + ' \\cdot ' + S.parNegTex(FT(d)) + ' - ' +
          S.parNegTex(FT(b)) + ' \\cdot ' + S.parNegTex(FT(c)) + ' = ' +
          FT(pp) + ' - ' + S.parNegTex(FT(ps)) + ' = ' + FT(D));

        h += S.tabla(['Pas', 'Què es fa', 'Resultat'], [
          [S.paso(1, 'Diagonal principal'), K(aijTex(1, 1) + ' \\cdot ' + aijTex(2, 2)), K(FT(pp))],
          [S.paso(2, 'Diagonal secundària'), K(aijTex(1, 2) + ' \\cdot ' + aijTex(2, 1)), K(FT(ps))],
          [S.paso(3, 'Es resten'), K(FT(pp) + ' - ' + S.parNegTex(FT(ps))), K(FT(D))]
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
            titulo: 'El determinant com a àrea amb signe',
            subtitulo: 'paral·lelogram format pels dos vectors fila',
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
              ? 'Àrea 0: els dos vectors fila estan alineats i no formen paral·lelogram'
              : 'Àrea = |' + NT(D) + '| = ' + NT(abs(D)) + '   (el signe del determinant és ' +
                (neg(D) ? 'negatiu' : 'positiu') + ')',
            label: 'Paral·lelogram format pels dos vectors fila de la matriu',
            cap: 'El valor absolut del determinant és l\'<b>àrea</b> del paral·lelogram; el signe ' +
              'indica l\'<b>ordre</b> en què es recorren els dos vectors.'
          });
          h += rejilla3([
            tarjeta('Vectors fila',
              S.expr('', 'F_1 = (' + FT(a) + ',\\ ' + FT(b) + ')', false) +
              S.expr('', 'F_2 = (' + FT(c) + ',\\ ' + FT(d) + ')', false)),
            tarjeta('Àrea amb signe', S.expr('', '|A| = ' + FT(D), false) +
              '<p>' + (neg(D) ? 'Negatiu: de $F_1$ a $F_2$ es gira en el sentit de les agulles del rellotge.'
                : (cero(D) ? 'Nul: els dos vectors tenen la mateixa direcció.'
                  : 'Positiu: de $F_1$ a $F_2$ es gira en sentit contrari a les agulles del rellotge.')) + '</p>'),
            tarjeta('Àrea de veritat', S.expr('', '\\text{àrea} = |\\,|A|\\,| = ' + FT(abs(D)), false) +
              '<p>L\'àrea mai és negativa: es pren el valor absolut del determinant.</p>')
          ]);
          h += nota('Si intercanvien les dues files, el paral·lelogram és el mateix però el ' +
            'determinant <b>canvia de signe</b>: l\'àrea no canvia, canvia l\'orientació.');
        } else {
          h += nota('Canvia el mode a <i>àrea del paral·lelogram</i> per a veure què significa ' +
            'geomètricament aquest nombre.');
        }

        h += rejilla2([
          tarjeta('Què diu el signe',
            '<p>' + (cero(D)
              ? 'Aquí $|A| = 0$: les dues files són proporcionals (o alguna és nul·la) i la matriu ' +
                '<b>no té inversa</b>.'
              : 'Aquí $|A| = ' + FT(D) + ' \\neq 0$, així que la matriu <b>sí que té inversa</b>.') + '</p>'),
          tarjeta('Error típic',
            '<p>Restar al revés: $a_{12}a_{21} - a_{11}a_{22}$. Dona l\'<b>oposat</b>, ' +
            '$' + FT(D.opuesto()) + '$ en lloc de $' + FT(D) + '$. Primer la diagonal principal.</p>')
        ]);
        return h;
      }));
  };

  /* ==================================================================
     5 · sarrus · Regla de Sarrus
     ================================================================== */
  R.sarrus = function (node) {
    return S.shell(node, 'Regla de Sarrus',
      'La regla de Sarrus calcula un determinant d\'<b>ordre 3</b> —i només d\'ordre 3— amb sis ' +
      'productes: els tres de les diagonals <b>descendents</b> amb signe + i els tres de les ' +
      '<b>ascendents</b> amb signe −. ' + COMO_MAT + ' Aquí cal una matriu de 3×3, per ' +
      'exemple <code>1 2 3; 4 5 6; 7 8 10</code>. En la figura es repeteixen al costat les dues primeres ' +
      'columnes perquè les sis diagonals es vegin rectes. Amb el botó <b>Següent diagonal</b> ' +
      'es recorren les sis d\'una en una.',
      [
        { id: 'txt', label: 'Matriu A (3×3)', type: 'text', value: '1 2 3; 4 5 6; 7 8 10', ancho: '20rem' },
        { id: 'd', label: 'Diagonal (0 = totes)', type: 'range', min: 0, max: 6, value: 0 },
        { id: 'sig', label: 'Següent diagonal', type: 'button', click: function (ctl) {
          var k = ent(ctl.d && ctl.d.value, 0, 6, 0);
          pon(ctl, { d: (k + 1) % 7 });
        } },
        { id: 'azar', label: 'Matriu a l\'atzar', type: 'button', click: function (ctl) {
          pon(ctl, { txt: S.matTxt(S.matAleatoria(3, 3, { min: -4, max: 6 })), d: 0 });
        } },
        escenarios([
          { txt: 'exemple clàssic', tit: 'Determinant igual a −3', set: { txt: '1 2 3; 4 5 6; 7 8 10', d: 0 } },
          { txt: 'amb negatius', set: { txt: '-1 2 0; 3 -4 5; 0 1 -2', d: 0 } },
          { txt: 'determinant nul', tit: 'La tercera fila és suma de les altres dues', set: { txt: '1 2 3; 4 5 6; 5 7 9', d: 0 } },
          { txt: 'triangular superior', tit: 'Producte de la diagonal principal', set: { txt: '2 5 1; 0 3 4; 0 0 -1', d: 0 } },
          { txt: 'matriu identitat', set: { txt: '1 0 0; 0 1 0; 0 0 1', d: 0 } },
          { txt: 'amb fraccions', set: { txt: '1/2 1 0; 2 1/3 1; 0 1 2', d: 0 } },
          { txt: 'pas a pas: 1a diagonal', tit: 'Comença el recorregut de les sis diagonals', set: { txt: '1 2 3; 4 5 6; 7 8 10', d: 1 } }
        ])
      ],
      guarda(function (v) {
        var A = leeMat(v.txt, 'la teva matriu', { orden: 3, max: 3 });
        var Rs = S.sarrus(A);
        var d = ent(v.d, 0, 6, 0);
        /* 1..3 -> descendentes (positivas); 4..6 -> ascendentes (negativas) */
        var sel = null;
        if (d >= 1 && d <= 3) sel = { tipo: 'pos', t: d - 1, term: Rs.positivos[d - 1] };
        else if (d >= 4 && d <= 6) sel = { tipo: 'neg', t: d - 4, term: Rs.negativos[d - 4] };

        var h = enun('Es copien al costat de la matriu les seves dues primeres columnes. Les tres ' +
          'diagonals <b>descendents</b> (verdes) sumen; les tres <b>ascendents</b> (vermelles) ' +
          'resten. En total, sis productes de tres factors.');

        var lineas = [];
        Rs.positivos.forEach(function (t, i) {
          lineas.push({
            txt: (i + 1) + ')  descendent:  ' + nombresTxt(t) + ' = ' + t.txt,
            col: (sel && sel.tipo === 'pos' && sel.t === i) ? COL.azulOsc : COL.verde
          });
        });
        Rs.negativos.forEach(function (t, i) {
          lineas.push({
            txt: (i + 4) + ')  ascendent:  ' + nombresTxt(t) + ' = ' + t.txt,
            col: (sel && sel.tipo === 'neg' && sel.t === i) ? COL.azulOsc : COL.rojo
          });
        });
        lineas.push({
          txt: 'sumen: ' + S.sumandosTxt(Rs.positivos.map(function (t) { return NT(t.valor); })) +
            ' = ' + NT(Rs.sumaPositivos), col: COL.verde, size: 21
        });
        lineas.push({
          txt: 'resten: ' + S.sumandosTxt(Rs.negativos.map(function (t) { return NT(t.valor); })) +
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
          nombre: 'A amb les columnes C1 i C2 repetides', rot: false, barras: true
        }], {
          titulo: 'Regla de Sarrus',
          subtitulo: sel
            ? 'diagonal ' + d + ' de 6: ' + (sel.tipo === 'pos' ? 'descendent (suma)' : 'ascendent (resta)')
            : 'tres diagonals descendents en verd (+) i tres ascendents en vermell (−)',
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
          label: 'Esquema de Sarrus amb les sis diagonals i els seus productes',
          cap: 'Les diagonals verdes baixen d\'esquerra a dreta i porten signe $+$; les vermelles ' +
            'pugen i porten signe $-$.'
        });

        h += S.resultado(K('|A| = ' + FT(Rs.total)), 'determinant d\'ordre 3 per la regla de Sarrus');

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
        h += S.tabla(['#', 'Signe', 'Producte', 'Càlcul', 'Aporta'], filas, { thPrimera: false });

        h += S.expr('Fórmula de Sarrus',
          '|A| = ' + Rs.positivos.map(function (t) { return nombresTex(t); }).join(' + ') +
          ' - ' + Rs.negativos.map(function (t) { return nombresTex(t); }).join(' - '));
        h += S.expr('Amb els nombres de la matriu',
          '|A| = ' + S.sumandosTex(Rs.positivos.map(function (t) { return FT(t.valor); })) +
          ' - \\left(' + S.sumandosTex(Rs.negativos.map(function (t) { return FT(t.valor); })) +
          '\\right) = ' + FT(Rs.sumaPositivos) + ' - ' + S.parNegTex(FT(Rs.sumaNegativos)) +
          ' = ' + FT(Rs.total));

        if (sel) {
          h += S.paso(d, '<b>Diagonal ' + d + '</b> (' +
            (sel.tipo === 'pos' ? 'descendent, signe +' : 'ascendent, signe −') + '): ' +
            K(nombresTex(sel.term)) + ' = ' + esc(sel.term.txt) + ', aporta ' +
            K(FT(sel.tipo === 'pos' ? sel.term.valor : sel.term.valor.opuesto())) + '.',
            sel.tipo === 'pos' ? 'ap-ok' : 'ap-ko');
          h += nota('Fes clic a <b>Següent diagonal</b> per a passar a la ' +
            (d === 6 ? 'vista amb les sis alhora' : 'diagonal ' + (d + 1)) + '.');
        } else {
          h += nota('Fes clic a <b>Següent diagonal</b> per a recórrer les sis diagonals d\'una ' +
            'en una i veure d\'on surt cada producte.');
        }

        var a = A.a, pn = function (x) { return S.parNegTex(FT(x)); };
        var menor = function (f1, c1, f2, c2) { return a[f1][c1].por(a[f2][c2]).menos(a[f1][c2].por(a[f2][c1])); };
        var menorTex = function (f1, c1, f2, c2) {
          return '\\begin{vmatrix}' + FT(a[f1][c1]) + ' & ' + FT(a[f1][c2]) + ' \\\\ ' +
            FT(a[f2][c1]) + ' & ' + FT(a[f2][c2]) + '\\end{vmatrix}';
        };
        h += tarjeta('Comprovació per un altre camí', '<p>Desenvolupant per la primera fila (ho veuràs a l\'apartat 2.7): cada element de la ' +
            'fila 1 es multiplica pel determinant 2×2 que queda en ratllar la seva fila i la seva ' +
            'columna, amb els signes +, −, +.</p>' +
          S.expr('', '\\begin{aligned}|A| &= ' + pn(a[0][0]) + ' \\cdot ' + menorTex(1, 1, 2, 2) +
            ' \\\\ &\\quad - ' + pn(a[0][1]) + ' \\cdot ' + menorTex(1, 0, 2, 2) +
            ' \\\\ &\\quad + ' + pn(a[0][2]) + ' \\cdot ' + menorTex(1, 0, 2, 1) +
            ' \\\\ &= ' + pn(a[0][0]) + ' \\cdot ' + pn(menor(1, 1, 2, 2)) + ' - ' +
            pn(a[0][1]) + ' \\cdot ' + pn(menor(1, 0, 2, 2)) + ' + ' + pn(a[0][2]) + ' \\cdot ' +
            pn(menor(1, 0, 2, 1)) + ' \\\\ &= ' + FT(S.det(A)) + '\\end{aligned}')
            .replace('class="eq-expr"', 'class="eq-expr eq-expr-sm"') +
          '<p>El resultat coincideix amb el de la regla de Sarrus.</p>', 'ap-card-ok');
        h += tarjeta('Avís important',
          '<p>La regla de Sarrus <b>només val per a l\'ordre 3</b>. No existeix una «Sarrus d\'' +
          'ordre 4»: a partir d\'aquí cal desenvolupar pels adjunts o fer zeros.</p>');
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
    return t.replace('.', ',').replace(/^-/, '\u2212');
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
    return S.shell(node, 'Equacions amb la incògnita dins d\'un determinant',
      'Escriu una matriu <b>quadrada d\'ordre 2 o 3</b> les entrades de la qual poden portar la ' +
      'incògnita. Les files se separen amb <code>;</code> i els elements amb espais, igual que ' +
      'sempre; en cada element s\'admet un polinomi en la lletra triada: <code>x</code>, ' +
      '<code>x-1</code>, <code>2x+3</code>, <code>x^2</code>, a més d\'enters, decimals amb ' +
      'coma i fraccions. Un exemple copiable: <code>x 2; 8 x</code>. Tria a quin nombre s\'' +
      'iguala el determinant (normalment <code>0</code>) i l\'applet desenvolupa el polinomi, ' +
      'el resol i comprova cada solució substituint-la en la matriu.',
      [
        { id: 'txt', label: 'Matriu amb incògnita', type: 'text', value: 'x 2; 8 x', ancho: '20rem' },
        { id: 'letra', label: 'Incògnita', type: 'select', value: 'x', options: [
          { value: 'x', label: 'x' }, { value: 'k', label: 'k' }, { value: 'm', label: 'm' }
        ] },
        { id: 'val', label: 'El determinant val', type: 'text', value: '0', ancho: '7rem' },
        escenarios([
          { txt: 'x² − 16 = 0', tit: 'Dues solucions enteres', set: { txt: 'x 2; 8 x', letra: 'x', val: '0' } },
          { txt: 'equació de primer grau', tit: 'El determinant és lineal en x', set: { txt: 'x 1; 3 2', letra: 'x', val: '0' } },
          { txt: 'igual a un nombre', tit: 'No sempre s\'iguala a zero', set: { txt: 'x 1; 3 2', letra: 'x', val: '5' } },
          { txt: '3×3 amb x en la diagonal', set: { txt: 'x 1 1; 1 x 1; 1 1 x', letra: 'x', val: '0' } },
          { txt: '3×3, solució doble', set: { txt: '1 1 1; 1 x 1; 1 1 x', letra: 'x', val: '0' } },
          { txt: 'paràmetre k', tit: 'La mateixa tècnica amb una altra lletra', set: { txt: 'k-1 2; 3 k', letra: 'k', val: '0' } },
          { txt: 'sense solució racional', tit: 'Les arrels no són nombres racionals', set: { txt: 'x 1; 1 x', letra: 'x', val: '2' } },
          { txt: 'es compleix sempre', tit: 'El determinant no depèn de x', set: { txt: 'x x; 1 1', letra: 'x', val: '0' } }
        ])
      ],
      guarda(function (v) {
        var letra = String(v.letra || 'x').toLowerCase();
        var t = String(v.txt === undefined ? '' : v.txt).trim();
        if (t === '') {
          throw Error('Falta la matriu. Escriu una matriu quadrada d\'ordre 2 o 3 amb la ' +
            'incògnita dins, per exemple ' + letra + ' 2; 8 ' + letra + '.');
        }
        var Q = S.parseMatParam(t, letra);
        if (Q.f !== Q.c) {
          throw Error('Només tenen determinant les matrius quadrades, i aquesta és ' +
            Q.f + '×' + Q.c + '. Escriu per exemple ' + letra + ' 2; 8 ' + letra + '.');
        }
        if (Q.f < 2 || Q.f > 3) {
          throw Error('Aquest applet treballa amb matrius d\'ordre 2 o d\'ordre 3, i has escrit ' +
            'una d\'ordre ' + Q.f + '. Escriu per exemple ' + letra + ' 1 1; 1 ' + letra +
            ' 1; 1 1 ' + letra + '.');
        }
        var b = leeNum(v.val, 'el valor al qual s\'iguala el determinant');
        var info = S.polDeMatriz(Q, letra);
        var pol = info.pol;
        var q = S.pResta(pol, S.pDe([b]));
        var grado = S.pGrado(q);
        var n = Q.f;

        var h = enun('Quan dins d\'un determinant hi ha una incògnita, el determinant deixa ' +
          'de ser un nombre i passa a ser un <b>polinomi</b>. L\'equació es resol en dos ' +
          'temps: primer es <b>desenvolupa</b> el determinant, i després es resol l\'' +
          'equació polinòmica que surt.');

        h += figuraDet([{
          f: n, c: n,
          celda: function (i, j) { return polTxt(Q.A[i][j], letra); },
          nombre: 'A(' + letra + ')', rot: true, barras: true
        }], {
          titulo: 'Determinant amb la incògnita ' + letra + ' dins',
          subtitulo: 'ordre ' + n + ': cada element pot ser un polinomi en ' + letra,
          pie: '|A| = ' + polTxt(pol, letra),
          label: 'Determinant d\'ordre ' + n + ' amb la incògnita dins',
          cap: 'En desenvolupar sense substituir la incògnita queda el polinomi $' +
            S.pTex(pol, letra) + '$.'
        });

        h += S.paso(1, 'Es desenvolupa el determinant deixant $' + letra + '$ sense substituir: ' +
          K('|A| = ' + S.pTex(pol, letra)) + '.');
        h += S.paso(2, 'Es planteja l\'equació: ' +
          K(S.pTex(pol, letra) + ' = ' + FT(b)) + '.');
        if (!cero(b)) h += S.paso(3, 'Es passa tot a un membre: ' +
          K(S.pTex(q, letra) + ' = 0') + '.');

        if (S.pEsCero(q)) {
          h += S.resultado(K('\\text{tot } ' + letra), 'la igualtat es compleix per a qualsevol valor');
          h += avisoSuave('El determinant no depèn de $' + letra + '$ (val sempre $' +
            FT(b) + '$), així que la igualtat es compleix per a <b>qualsevol</b> valor de $' +
            letra + '$. No és una equació de veritat.');
          return h;
        }
        if (grado === 0) {
          h += S.resultado(K('\\text{sense solució}'), 'cap valor compleix la igualtat');
          h += avisoSuave('El determinant val sempre $' + FT(S.pIndep(pol)) +
            '$, que no és $' + FT(b) + '$: <b>cap de cap</b> valor de $' + letra +
            '$ compleix la igualtat.');
          return h;
        }

        var raices = S.raicesReales(q);
        var cuad = grado === 2 ? S.solCuadratica(q[2], q[1], q[0]) : null;

        h += S.paso(cero(b) ? 3 : 4, 'Es resol l\'equació de grau ' + grado + '.' +
          (grado === 2 && cuad && cuad.enteriza
            ? ' Primer se simplifica a ' + K(S.pTex(S.pDe([F(cuad.c), F(cuad.b), F(cuad.a)]), letra) + ' = 0') +
              ' (mateixes solucions).'
            : '') +
          (grado === 2 && cuad
            ? ' Amb la fórmula de l\'equació de segon grau, el discriminant ' +
              K('\\Delta = ' + cuad.disc) + '.'
            : ' Es busquen les arrels racionals amb Ruffini.'));

        if (raices.length) {
          var fac = S.factorizaPol(q);
          var irr = raices.filter(function (r) { return r.raiz.irracional; });
          if (irr.some(function (r) { return !r.raiz.factor; })) {
            h += avisoSuave('Les arrels no surten amb radicals senzills, així que no es factoritza: es donen aproximades.');
          } else {
            h += S.expr('Factorització', S.pTex(q, letra) + ' = ' +
              (irr.length ? facRadicales(fac, irr, letra) : S.factorizaTexPol(fac, letra)));
          }
          h += S.resultado(K(raices.map(function (r) {
            return letra + ' = ' + FT(r.raiz);
          }).join(', \\quad ')), raices.length === 1 ? 'única solució real' : 'solucions');

          var filasC = raices.map(function (r) {
            var Msus = r.raiz.irracional ? S.matrizEn(Q, r.raiz) : S.evalParam(Q, r.raiz);
            var dv = r.raiz.irracional ? b : S.det(Msus);
            return [
              K(letra + ' = ' + FT(r.raiz)),
              r.mult > 1 ? 'multiplicitat ' + r.mult : 'simple',
              K(S.detTex(Msus)),
              K(FT(dv)),
              dv.cmp(b) === 0 ? S.badge('correcta', 'si') : S.badge('revisar', 'no')
            ];
          });
          h += S.tabla(['Solució', 'Tipus', 'Matriu substituïda', 'El seu determinant', 'Comprovació'],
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
            titulo: 'Comprovació: se substitueix cada solució',
            subtitulo: 'el determinant de cada matriu substituïda val ' + NT(b),
            pie: muestra.map(function (r) {
              return letra + ' = ' + NT(r.raiz) + ' \u2192 |A| = ' +
                NT(r.raiz.irracional ? b : S.det(S.evalParam(Q, r.raiz)));
            }).join(' ; '),
            label: 'Matrius obtingudes en substituir cada solució',
            cap: 'En substituir, el determinant val exactament $' + FT(b) + '$.'
          });
        } else if (cuad && cuad.disc > 0) {
          h += avisoSuave('L\'equació té dues solucions <b>reals però no racionals</b>. ' +
            'Aproximadament $' + letra + ' \\approx ' + esc(dec(cuad.raices[0].val())) +
            '$ i $' + letra + ' \\approx ' + esc(dec(cuad.raices[1].val())) + '$.');
          h += S.resultado(K('\\Delta = ' + cuad.disc + ' > 0'), 'dues solucions reals irracionals');
        } else if (cuad && cuad.disc === 0) {
          h += S.resultado(K(letra + ' = ' + dec(cuad.raices[0].val()).replace('\u2212', '-')),
            'solució doble');
        } else if (cuad) {
          h += S.resultado(K('\\Delta = ' + cuad.disc + ' < 0'), 'no hi ha cap solució real');
          h += avisoSuave('El discriminant és negatiu: <b>cap</b> nombre real fa que el ' +
            'determinant valgui $' + FT(b) + '$.');
        } else {
          h += avisoSuave('Aquesta equació de grau ' + grado + ' no té solucions reals: cap valor de ' +
            '$' + letra + '$ fa que el determinant valgui $' + FT(b) + '$.');
        }

        var gEl = 0;
        Q.A.forEach(function (fila) {
          fila.forEach(function (p) { gEl = Math.max(gEl, S.pGrado(p)); });
        });

        h += rejilla2([
          tarjeta('El polinomi del determinant',
            S.expr('', '|A(' + letra + ')| = ' + S.pTex(pol, letra), false) +
            '<p>Grau ' + S.pGrado(pol) + '. Cada sumand del determinant multiplica ' + n +
            ' elements (un de cada fila i un de cada columna), i en multiplicar polinomis els ' +
            'graus se sumen. Aquí cap element no té grau més gran que ' + gEl + ', així que el ' +
            'determinant no pot tenir grau més gran que $' + n + ' \\cdot ' + gEl + ' = ' +
            (n * gEl) + '$.</p>'),
          tarjeta('Per a què serveix',
            '<p>Resoldre $|A| = 0$ és exactament localitzar els valors del paràmetre per als ' +
            'quals la matriu <b>no té inversa</b> i el seu rang baixa. És l\'eina central de ' +
            'la discussió de sistemes amb paràmetre.</p>')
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
      throw Error('Falten les coordenades del punt ' + nombre +
        '. Escriu les dues coordenades separades per un espai, per exemple 2 4.');
    }
    var p = t.replace(/[;()]/g, ' ').split(/\s+/).filter(function (s) { return s !== ''; });
    /* Primero el TIPO: lo que no es un número no cuenta como coordenada, y
       decirlo evita el aviso absurdo de «has escrito 4 coordenadas». */
    var malos = noNumeros(p);
    if (malos.length) {
      throw Error('En el punt ' + nombre + ' hi ha alguna cosa que no és un nombre: ' +
        malos.map(function (s) { return '«' + s + '»'; }).join(', ') +
        '. Cada coordenada ha de ser un nombre: enter (2), decimal amb coma (1,5) o ' +
        'fracció (1/2). Escriu els dos nombres separats per un espai, per exemple 2 4.');
    }
    if (p.length !== 2) {
      throw Error('El punt ' + nombre + ' necessita exactament DUES coordenades separades per un ' +
        'espai, i has escrit ' + p.length + ' nombre' + (p.length === 1 ? '' : 's') +
        '. Per exemple 2 4, o 1,5 -2 amb coma decimal.');
    }
    return [F(p[0]), F(p[1])];
  }

  R.areaDet = function (node) {
    return S.shell(node, 'Àrea d\'un triangle per determinant',
      'Escriu les coordenades de tres punts, cadascun amb els dos nombres separats per un ' +
      '<b>espai</b>: per exemple <code>2 4</code>, o <code>1,5 -2</code> amb coma decimal, ' +
      'o <code>1/2 3</code> amb fraccions. L\'applet dibuixa el triangle i calcula la seva àrea amb ' +
      'la fórmula del <b>mig determinant</b> d\'ordre 3 que s\'obté posant les ' +
      'coordenades dels tres punts en les dues primeres columnes i una columna d\'<b>uns</b> ' +
      'en la tercera. El signe del determinant indica el sentit en què es recorren els tres ' +
      'vèrtexs.',
      [
        { id: 'p1', label: 'Punt A', type: 'text', value: '0 0', ancho: '7rem' },
        { id: 'p2', label: 'Punt B', type: 'text', value: '5 1', ancho: '7rem' },
        { id: 'p3', label: 'Punt C', type: 'text', value: '2 4', ancho: '7rem' },
        { id: 'azar', label: 'Triangle a l\'atzar', type: 'button', click: function (ctl) {
          function r() { return String(Math.round(Math.random() * 12) - 6); }
          pon(ctl, { p1: r() + ' ' + r(), p2: r() + ' ' + r(), p3: r() + ' ' + r() });
        } },
        escenarios([
          { txt: 'triangle bàsic', tit: 'Sentit antihorari, determinant positiu', set: { p1: '0 0', p2: '5 1', p3: '2 4' } },
          { txt: 'orientació negativa', tit: 'Els mateixos punts en l\'ordre contrari', set: { p1: '0 0', p2: '2 4', p3: '5 1' } },
          { txt: 'triangle rectangle', tit: 'Base 6 i alçada 4', set: { p1: '0 0', p2: '6 0', p3: '0 4' } },
          { txt: 'punts alineats', tit: 'Àrea 0: no hi ha triangle', set: { p1: '0 0', p2: '2 2', p3: '5 5' } },
          { txt: 'amb coordenades negatives', set: { p1: '-4 -2', p2: '3 -3', p3: '1 4' } },
          { txt: 'amb decimals', set: { p1: '0,5 1', p2: '4 0,5', p3: '2 3,5' } },
          { txt: 'triangle gran', set: { p1: '-8 -6', p2: '9 -4', p3: '0 8' } }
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

        var h = enun('L\'àrea d\'un triangle de vèrtexs $A(x_1, y_1)$, $B(x_2, y_2)$ i ' +
          '$C(x_3, y_3)$ és la <b>meitat del valor absolut</b> d\'un determinant d\'ordre 3 ' +
          'la tercera columna del qual és una columna d\'uns.');
        h += S.expr('Fórmula',
          '\\text{àrea} = \\frac{1}{2} \\left| \\begin{vmatrix} x_1 & y_1 & 1 \\\\ ' +
          'x_2 & y_2 & 1 \\\\ x_3 & y_3 & 1 \\end{vmatrix} \\right|');

        var xs = [P[0].val(), Q[0].val(), T[0].val()];
        var ys = [P[1].val(), Q[1].val(), T[1].val()];
        var xmin = Math.min.apply(Math, xs.concat([0])), xmax = Math.max.apply(Math, xs.concat([0]));
        var ymin = Math.min.apply(Math, ys.concat([0])), ymax = Math.max.apply(Math, ys.concat([0]));
        var mx = Math.max(1, (xmax - xmin) * 0.22), my = Math.max(1, (ymax - ymin) * 0.22);

        h += figEjes({
          xmin: xmin - mx, xmax: xmax + mx, ymin: ymin - my, ymax: ymax + my,
          titulo: 'Triangle de vèrtexs A, B i C',
          subtitulo: cero(D)
            ? 'els tres punts estan alineats: el triangle és degenerat'
            : 'recorregut A → B → C en sentit ' +
              (neg(D) ? 'horari (determinant negatiu)' : 'antihorari (determinant positiu)'),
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
          pie: 'Àrea = |' + NT(D) + '| : 2 = ' + NT(area),
          label: 'Triangle dibuixat sobre uns eixos amb els seus tres vèrtexs marcats',
          cap: 'L\'àrea és la meitat del valor absolut del determinant: $' + FT(area) + '$.'
        });

        h += figuraUna(M, {
          titulo: 'El determinant de les coordenades',
          subtitulo: 'una fila per vèrtex i una tercera columna d\'uns',
          nombre: 'coordenades', barras: true, rot: false,
          colorCelda: function (i, j) { return j === 2 ? COL.naranja : COL.texto; },
          lineas: [
            { txt: 'sumen (diagonals descendents): ' + NT(Rs.sumaPositivos), col: COL.verde },
            { txt: 'resten (diagonals ascendents): ' + NT(Rs.sumaNegativos), col: COL.rojo },
            { txt: 'determinant = ' + NT(Rs.sumaPositivos) + ' \u2212 ' + PT(Rs.sumaNegativos) +
                ' = ' + NT(D), col: COL.azulOsc, size: 22 },
            { txt: 'àrea = |' + NT(D) + '| : 2 = ' + NT(area), col: COL.azulOsc, size: 22 }
          ],
          pie: 'La columna d\'uns (en taronja) sempre és la mateixa',
          label: 'Determinant d\'ordre 3 amb les coordenades dels tres vèrtexs',
          cap: 'Es calcula per la regla de Sarrus, com qualsevol determinant d\'ordre 3.'
        });

        h += S.resultado(K('\\text{àrea} = ' + FT(area)), 'unitats de superfície');
        h += S.kvs([
          'determinant: ' + K(FT(D)),
          'valor absolut: ' + K(FT(abs(D))),
          'àrea: ' + K('\\frac{1}{2} \\cdot ' + FT(abs(D)) + ' = ' + FT(area)),
          cero(D) ? S.badge('punts alineats', 'no')
            : (neg(D) ? S.badge('sentit horari', 'info') : S.badge('sentit antihorari', 'si'))
        ]);

        h += S.tabla(['Pas', 'Què es fa', 'Resultat'], [
          [S.paso(1, 'Es munta el determinant'), K(S.detTex(M)), ''],
          [S.paso(2, 'Es calcula per Sarrus'),
            K(S.sumandosTex(Rs.positivos.map(function (t) { return FT(t.valor); })) +
              ' - \\left(' + S.sumandosTex(Rs.negativos.map(function (t) { return FT(t.valor); })) +
              '\\right)'), K(FT(D))],
          [S.paso(3, 'Es pren el valor absolut'), K('|' + FT(D) + '|'), K(FT(abs(D)))],
          [S.paso(4, 'Es divideix per 2'), K('\\frac{' + FT(abs(D)) + '}{2}'), K(FT(area))]
        ], { thPrimera: false });

        h += rejilla3([
          tarjeta('Vèrtexs',
            S.expr('', 'A(' + FT(P[0]) + ',\\ ' + FT(P[1]) + ')', false) +
            S.expr('', 'B(' + FT(Q[0]) + ',\\ ' + FT(Q[1]) + ')', false) +
            S.expr('', 'C(' + FT(T[0]) + ',\\ ' + FT(T[1]) + ')', false)),
          tarjeta('Què significa el signe',
            '<p>El determinant dona el <b>doble de l\'àrea amb signe</b>. És positiu si en recórrer ' +
            '$A \\to B \\to C$ es gira en sentit contrari a les agulles del rellotge, i negatiu si ' +
            'es gira en el sentit de les agulles. En intercanviar dos vèrtexs, el determinant ' +
            'canvia de signe (propietat 3) però l\'àrea no canvia.</p>',
            cero(D) ? '' : 'ap-card-ok'),
          tarjeta('El cas degenerat',
            '<p>Si el determinant és <b>zero</b>, els tres punts estan <b>alineats</b>: no hi ha ' +
            'triangle, l\'àrea és 0. És el criteri més ràpid per a saber si tres punts són ' +
            'col·lineals.</p>' +
            (cero(D) ? '<p><b>És just el que passa aquí.</b></p>' : ''))
        ]);

        if (cero(D)) {
          h += avisoSuave('Els tres punts que has escrit estan <b>alineats</b>, així que el ' +
            'determinant val 0 i l\'àrea també. Mou un d\'ells per a veure un triangle de debò' +
            '.');
        }
        h += nota('L\'àrea sempre es mesura en <b>unitats de superfície</b> i mai no és negativa: ' +
          'per això la fórmula porta valor absolut. Aquí el determinant val $' + FT(D) +
          '$ i l\'àrea $' + FT(area) + '$.');
        return h;
      }));
  };

  /* ==================================================================
     cierre del módulo
     ================================================================== */
  window.DET.extraA = true;
  if (S.monta) S.monta();
})();
