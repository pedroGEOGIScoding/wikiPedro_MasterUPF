/* =====================================================================
   det-applets-e.js · Módulo E del Tema 2 «Determinantes»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-e.js

   Cubre los archivos 10, 11, 12 y 13 del tema:

     10  Menor de una matriz.
     11  Rango de una matriz.
     12  Cálculo del rango a partir de sus menores (orlados).
     13  Rango de una matriz con parámetros.

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (9)
   ---------------------------------------------------------------------
     menorGeneral   Menor de orden h de una matriz cualquiera (no hace
                    falta que sea cuadrada). El alumno elige h y marca
                    qué h filas y qué h columnas toma; la figura resalta
                    la submatriz dentro de la matriz completa y aparte
                    se muestra ese menor y su valor. Cuando la elección
                    es «todas las filas menos una y todas las columnas
                    menos una», el applet avisa de que ese menor es
                    justamente el menor complementario del apartado
                    anterior.
     cuentaMenores  Cuántos menores tiene una matriz m×n de cada orden,
                    con el desarrollo del número combinatorio a la
                    vista, el total y un gráfico de barras. Explica por
                    qué el método de los orlados evita calcularlos
                    todos.
     rangoDef       El rango por definición: se recorre el orden de
                    mayor a menor y se busca el primer menor no nulo,
                    mostrando los menores que se van probando, el menor
                    testigo y por qué se detiene la búsqueda. Comprueba
                    las cotas rg(A) <= mín(m, n) y rg(A) = rg(At).
     rangoVsGauss   Los dos caminos, lado a lado: el escalonamiento de
                    Gauss con sus pasos y el número de filas no nulas
                    frente al menor no nulo de mayor orden. Incluye un
                    botón que genera mil matrices al azar de dimensiones
                    variadas y comprueba que los dos métodos coinciden
                    siempre, con su contador.
     rangoMenores   El método de los orlados paso a paso, con la cadena
                    elemento no nulo -> orlar con una fila y una columna
                    -> subir de orden o parar. Cada paso lleva la
                    submatriz resaltada y su determinante.
     orlado         Qué es orlar: dado un menor no nulo marcado dentro
                    de la matriz, se ven todos los menores orlados que
                    se obtienen añadiéndole una fila y una columna, uno
                    a uno, con su valor, cuántos hay y por qué basta con
                    que uno sea distinto de cero.
     retoRango      Reto autocorregido: el applet propone una matriz, el
                    alumno escribe el rango y el applet corrige mostrando
                    el razonamiento completo por orlados. Contador de
                    aciertos y dificultad ajustable por el tamaño.
     rangoParam     Rango en función de un parámetro: determinante como
                    polinomio en k, resolución de det = 0, tabla del
                    rango en cada valor crítico y en el caso general, y
                    recta real con los valores críticos marcados.
     discuteParam   Discusión guiada: el alumno decide qué menor mirar,
                    qué valores críticos salen y qué rango hay en cada
                    uno, y el applet valida o corrige cada decisión.
                    Al final redacta la discusión completa como se
                    pediría en un examen.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita cargados antes, en este orden:
     · el núcleo  det-applets.js       (window.DET)
     · la capa    det-applets-alg.js   (álgebra matricial exacta)
     · la capa    det-applets-det.js   (determinantes, menores, rango
                                        por orlados y parámetro)

   De las capas se usan literalmente, sin reimplementar nada:
     parseMat, matTex, matTxt, matTrans, matAleatoria, dimTxt, det,
     rango, rangoPasos, fracDe, fracTex, Mat,
     menoresDeOrden, cuentaMenores, submatriz, orlados, rangoMenores,
     detTex, numTxtDet, parTxtDet, combinaciones, menorComp,
     detParam, rangoParamEstudio, matParamDe, evalParam, matParamTex,
     pTex, pEval, factorizaTexPol.
   Del núcleo: shell, registry, K, KD, expr, tabla, paso, badge, kvs,
   resultado, svgWrap, altoDibujado, txt, line, rect, circle, poly,
   leyenda, COL, entero, Frac.

   ---------------------------------------------------------------------
   CRITERIOS DE PRESENTACIÓN
   ---------------------------------------------------------------------
   1. Aritmética EXACTA con DET.Frac (BigInt): los menores, los valores
      críticos del parámetro y los rangos son exactos. La coma flotante
      solo se usa para colocar píxeles.
   2. Dentro de un <svg> NO hay KaTeX: en los <text> solo texto llano
      con Unicode (F₁, C₃, ·, ×, −, ≠, ≤). Las fórmulas van fuera.
   3. Figuras de 760 px de ancho como mínimo, celdas a 25 px y rótulos
      en negrita a 19 px o más. El alto se deriva de lo dibujado con
      DET.altoDibujado, así que nunca queda margen inferior vacío ni
      dibujo cortado.
   4. Índices SIEMPRE en base 1 para el alumno; internamente base 0.
   5. Coma decimal, signo menos U+2212 y sumandos negativos entre
      paréntesis: «+ (−3)», nunca «+ −3».
   6. Ninguna entrada mala rompe la página: todo el cómputo va envuelto
      en safe(), que convierte cualquier Error en un aviso en castellano
      dentro del applet, y los avisos no se acumulan porque la salida se
      reconstruye entera en cada recálculo.
   7. El título lo pone DET.shell como «Applet · <titulo>»: los applets
      NO se numeran.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.error) {
      console.error('[determinants] det-applets-e.js needs det-applets.js loaded before.');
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
    if (!S.parseMat || !S.rango) {
      throw Error('The matrix algebra layer (det-apples-alg.js) has not been loaded. ' +
        'Reload the page; if the notice continues, notify the teacher.');
    }
    if (!S.menoresDeOrden || !S.rangoMenores || !S.rangoParamEstudio) {
      throw Error('The determinant layer (det-applets-det.js) has not been loaded. ' +
        'Reload the page; if the notice continues, notify the teacher.');
    }
    return S;
  }

  function FR(v) { return cap().fracDe(v); }
  function FT(f) { return cap().fracTex(f, true); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }
  function numF(f) { return Number(f.n) / Number(f.d); }
  /* Número exacto en TEXTO LLANO para los rótulos de los SVG. */
  function nTxt(f) { return cap().numTxtDet(f); }

  var SUB_DIG = {
    '0': '\u2080', '1': '\u2081', '2': '\u2082', '3': '\u2083', '4': '\u2084',
    '5': '\u2085', '6': '\u2086', '7': '\u2087', '8': '\u2088', '9': '\u2089'
  };
  function sub(n) {
    return String(n).replace(/\d/g, function (d) { return SUB_DIG[d]; });
  }
  function fTxt(i0) { return 'F' + sub(i0 + 1); }      /* base 1 para el alumno */
  function cTxt(j0) { return 'C' + sub(j0 + 1); }
  function lista1(arr) {                                /* «1, 3» en base 1 */
    return arr.map(function (x) { return x + 1; }).join(', ');
  }
  function plural(n, sing, pl) { return n === 1 ? sing : (pl || sing + 's'); }

  /* Botones de escenario. */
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

  /* Cualquier error se convierte en aviso amable dentro del applet. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad detc-err dete-err">There’s nothing to show yet: check the data you’ve written.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not calculate with this data.';
        return '<div class="mx-bad detc-err dete-err">' + S.esc(m) + '</div>';
      }
    };
  }

  function caja(label, tex) { return '<div class="detc-caja dete-caja">' + S.expr(label, tex) + '</div>'; }
  function parrafo(html) { return '<p class="detc-txt dete-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="detc-h dete-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="detc-aviso dete-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="detc-pista dete-pista"><b>Hint:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="detc-bien dete-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="detc-mal dete-mal">' + html + '</p>'; }

  /* ------------------------------------------------------------------
     Lectura de entradas
     ------------------------------------------------------------------ */
  var EJ_MAT = 'Write the matrix by rows, with the elements separated by spaces and rows ' +
    'separated by ";" or by a line break. Copyable example: <code>1 2 3 4; 2 4 6 8; 1 0 1 0 </code>. ' +
    'They are integers (<code>-2</code>), decimals with comma (<code>0.5</code>) and fractions (<code>1/2</code>).';
  var EJ_IDX = 'Rows and columns are numbered <b> from 1</b>: to take the first and third ' +
    '<code>1 3</code>.';
  var EJ_PAR = 'An matrix <b> with parameter</b> is written the same, using the letter <code>k</code> in the ' +
    'boxes that carry it. Copyable example: <code>1 1 1; 1 k 1; 1 1 k</code>. They are also ' +
    '<code>k - 1</code>, <code>2k+3</code> and <code>k^2</code>; what is not valid is the parameter in the ' +
    'no denominator (<code>1/k</code>) or two distinct parameters.';

  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'the Matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' by rows, separating the elements with spaces and the rows ' +
        'with ";" or with a line break. For example: 1 2 3 4; 2 4 6 8; 1 0 1 0.');
    }
    var A = cap().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('This app works with a maximum of ' + maxF + ' lines and you\'ve written ' + A.f +
        '. Remove a row: everything looks big and the accounts are still instant.');
    }
    if (maxC && A.c > maxC) {
      throw Error('This app works with a maximum of ' + maxC + ' columns and you have written ' + A.c +
        '. Remove any columns so that the matrix reads well on the screen.');
    }
    return A;
  }

  /* Lista de índices escrita por el alumno en BASE 1 -> array base 0. */
  function leeIdx(txtIn, quees, tope, cuantos) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write what ' + quees + ' shots, numbered from 1 and separated by spaces. ' +
        'For example: 1 3.');
    }
    var tk = s.split(/[\s;,]+/).filter(function (t) { return t !== ''; });
    var out = [], vistos = {}, i;
    for (i = 0; i < tk.length; i++) {
      if (!/^\d+$/.test(tk[i])) {
        throw Error('I don\'t understand."' + tk[i] + '» as number of ' + quees.replace(/s$/, '') +
          '. Write positive integers separated by spaces, for example 1 3.');
      }
      var x = Number(tk[i]);
      if (x < 1 || x > tope) {
        throw Error('This matrix has only ' + tope + ' ' + quees + 'Numbered from 1 to ' + tope +
          'and you have written ' + x + '.');
      }
      if (vistos[x]) {
        throw Error('You can\'t take the same line twice: you\'ve repeated the number ' + x +
          ' in the ' + quees + '.');
      }
      vistos[x] = true;
      out.push(x - 1);
    }
    if (cuantos !== undefined && out.length !== cuantos) {
      throw Error('A minor of order ' + cuantos + ' is formed with ' + cuantos + ' ' + quees +
        ' exactly, and you\'ve written ' + out.length + '. For example, for order 2:1 3.');
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  /* Lista de números exactos (valores del parámetro propuestos). */
  function leeListaFrac(txtIn, etiqueta) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '' || /^(ninguno|ninguna|no hay|nada|-)$/i.test(s)) return [];
    var tk = s.split(/[\s;]+/).filter(function (t) { return t !== ''; });
    return tk.map(function (t) {
      var u = t.replace(/[−–—]/g, '-');
      if (!/^[+-]?\d+(?:[.,]\d+)?(?:\/\d+)?$/.test(u)) {
        throw Error('I don\'t understand."' + t + '» in ' + etiqueta + '. Write integers (−1), decimals with ' +
          'or fractions (3/2), separated by spaces. If there is none, write “none.”');
      }
      return FR(u);
    });
  }

  function leeLetra(txtIn) {
    var s = String(txtIn === undefined ? 'k' : txtIn).trim().toLowerCase();
    if (s === '') s = 'k';
    if (!/^[a-z]$/.test(s)) {
      throw Error('The parameter is ONE letter only: type k, m, a... (by default, k).');
    }
    return s;
  }

  /* Lista de enteros pequeños escrita por el alumno (rangos propuestos). */
  function leeListaEnt(txtIn, etiqueta, tope) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') return [];
    var tk = s.split(/[\s;,]+/).filter(function (t) { return t !== ''; });
    return tk.map(function (t) {
      if (!/^\d+$/.test(t)) {
        throw Error('I don\'t understand."' + t + '» in ' + etiqueta + '. A range is an integer greater than or ' +
          'just like 0: write for example 2 1.');
      }
      var x = Number(t);
      if (x > tope) {
        throw Error('The rank of this matrix cannot exceed ' + tope + 'and you have written ' + x + '.');
      }
      return x;
    });
  }

  /* Generador pseudoaleatorio reproducible (para los retos y el
     comprobador de mil matrices: la misma semilla da la misma serie). */
  function Az(semilla) {
    this.s = (semilla === undefined ? 20260904 : Math.abs(Math.round(semilla))) % 2147483647 || 12345;
  }
  Az.prototype.ent = function (min, max) {
    this.s = (this.s * 1103515245 + 12345) % 2147483648;
    var u = this.s / 2147483648;
    return min + Math.floor(u * (max - min + 1));
  };
  Az.prototype.matriz = function (f, c, min, max) {
    var a = [], i, j;
    for (i = 0; i < f; i++) {
      a.push([]);
      for (j = 0; j < c; j++) a[i].push(new Frac(this.ent(min, max)));
    }
    return new (cap().Mat)(a);
  };

  /* ------------------------------------------------------------------
     MEDIDA APROXIMADA DE UN RÓTULO SVG.

     Los rótulos de estas figuras se centraban en W/2 sin medir su
     anchura, así que los pies largos se salían del viewBox y quedaban
     recortados por los dos lados. anchoTxt() estima la anchura en
     unidades de usuario del viewBox a partir del cuerpo de letra y del
     tipo de cada carácter (las tipografías del tema son de anchura
     variable: la «i» ocupa la mitad que la «m»). Está calibrada contra
     las medidas reales de getBBox() de la auditoría: para el pie de
     menorGeneral a 20 px devuelve ~1000 frente a los 952 reales, es
     decir, sobreestima un poco, que es el lado seguro.

     parteTxt() corta un rótulo largo en varias líneas que quepan en el
     ancho disponible, sin partir palabras.
     ------------------------------------------------------------------ */
  var ANCHO_ESTRECHO = 'iljtfr.,;:!|\'"()[]{}·` ';
  var ANCHO_ANCHO = 'mwMW—…@%';
  function anchoTxt(s, size, negrita) {
    var t = String(s === null || s === undefined ? '' : s), u = 0, k;
    for (k = 0; k < t.length; k++) {
      var c = t.charAt(k);
      if (ANCHO_ESTRECHO.indexOf(c) >= 0) u += 0.36;
      else if (ANCHO_ANCHO.indexOf(c) >= 0) u += 0.92;
      else if (c >= 'A' && c <= 'Z') u += 0.68;
      else u += 0.56;
    }
    return u * (size || 18) * (negrita === false ? 1 : 1.03);
  }
  function parteTxt(s, size, negrita, maxAncho) {
    var pal = String(s === null || s === undefined ? '' : s).split(/\s+/);
    var lineas = [], act = '', k;
    for (k = 0; k < pal.length; k++) {
      if (!pal[k]) continue;
      var pru = act ? act + ' ' + pal[k] : pal[k];
      if (act && anchoTxt(pru, size, negrita) > maxAncho) { lineas.push(act); act = pal[k]; }
      else act = pru;
    }
    if (act) lineas.push(act);
    return lineas.length ? lineas : [''];
  }

  /* ------------------------------------------------------------------
     FIGURA 1 · la matriz completa con un menor resaltado.

     o = { titulo, sub, filasSel, colsSel (base 0),
           filasNuevas, colsNuevas (la fila y la columna que se añaden
           al orlar, en verde), notas:[por fila], pie:[líneas],
           label, cap }
     Todos los rótulos van en TEXTO LLANO: F₁, C₃, −5, 3/4.
     ------------------------------------------------------------------ */
  function figMat(A, o) {
    o = o || {};
    var selF = {}, selC = {}, addF = {}, addC = {}, i, j;
    (o.filasSel || []).forEach(function (x) { selF[x] = true; });
    (o.colsSel || []).forEach(function (x) { selC[x] = true; });
    (o.filasNuevas || []).forEach(function (x) { addF[x] = true; });
    (o.colsNuevas || []).forEach(function (x) { addC[x] = true; });
    var notas = o.notas || [];
    var hayNotas = false;
    for (i = 0; i < notas.length; i++) if (notas[i]) hayNotas = true;

    var cw = 98, ch = 66, y0 = 158, dy = ch + 16;

    /* --- Anchura del lienzo medida sobre el contenido real ----------
       Antes: W = max(760, x0 + A.c*cw + 130|320) con x0 fijo en 176, y
       el título, el subtítulo y el pie se centraban en W/2 sin medirse:
       cualquier línea larga se salía del viewBox por los dos lados.
       Ahora se mide todo: el bloque de la matriz (rótulos de fila +
       celdas + notas) fija el ancho mínimo, los rótulos centrados que
       no quepan se parten en varias líneas, y si aun así una línea
       sigue siendo más ancha que el lienzo, el lienzo crece.
       El bloque de la matriz se centra dentro del lienzo. */
    var MARGEN = 30;                    /* aire a cada lado del lienzo */
    var IZQ = 92;                       /* carril de los rótulos F₁, F₂… */
    var anchoNotas = 0;
    notas.forEach(function (t) {
      if (t) anchoNotas = Math.max(anchoNotas, anchoTxt(t, 19) + 18);
    });
    var bloque = IZQ + A.c * cw + anchoNotas + (anchoNotas ? 16 : 24);
    var W = Math.max(760, bloque + 2 * MARGEN);
    var titulo = o.titulo || 'The matrix and the chosen minor';
    var lineasT = parteTxt(titulo, 25, true, W - 2 * MARGEN);
    var lineasS = o.sub ? parteTxt(o.sub, 20, true, W - 2 * MARGEN) : [];
    var lineasP = [];
    (o.pie || []).forEach(function (t, q) {
      parteTxt(t, 20, true, W - 2 * MARGEN).forEach(function (l) {
        lineasP.push({ t: l, primera: q === 0 });
      });
    });
    /* Una palabra suelta puede seguir sin caber: entonces manda el texto. */
    function ensancha(lin, size) {
      lin.forEach(function (l) {
        W = Math.max(W, Math.ceil(anchoTxt(typeof l === 'string' ? l : l.t, size) + 2 * MARGEN));
      });
    }
    ensancha(lineasT, 25); ensancha(lineasS, 20); ensancha(lineasP, 20);
    var x0 = Math.max(IZQ, Math.round((W - bloque) / 2) + IZQ);

    var yTit = 58, k;
    var b = '';
    for (k = 0; k < lineasT.length; k++) {
      b += S.txt(W / 2, yTit + k * 32, lineasT[k], { size: 25, weight: 'bold', fill: COL.azulOsc });
    }
    var ySub = yTit + lineasT.length * 32 + 10;
    for (k = 0; k < lineasS.length; k++) {
      b += S.txt(W / 2, ySub + k * 28, lineasS[k], { size: 20, weight: 'bold', fill: COL.gris });
    }
    y0 = Math.max(158, ySub + (lineasS.length ? (lineasS.length - 1) * 28 + 58 : 30));

    for (j = 0; j < A.c; j++) {
      b += S.txt(x0 + j * cw + cw / 2, y0 - 20, cTxt(j), {
        size: 20, weight: 'bold',
        fill: selC[j] ? COL.rojo : (addC[j] ? COL.verde : COL.gris)
      });
    }
    for (i = 0; i < A.f; i++) {
      var y = y0 + i * dy;
      b += S.txt(x0 - 26, y + ch * 0.66, fTxt(i), {
        size: 21, weight: 'bold', anchor: 'end',
        fill: selF[i] ? COL.rojo : (addF[i] ? COL.verde : COL.gris)
      });
      for (j = 0; j < A.c; j++) {
        var enF = selF[i] || addF[i], enC = selC[j] || addC[j];
        var dentro = enF && enC;
        var nuevo = dentro && (addF[i] || addC[j]);
        var relleno = dentro ? (nuevo ? '#eaf7ec' : '#fdecef') : ((enF || enC) ? '#f4f8fb' : '#ffffff');
        var borde = dentro ? (nuevo ? COL.verde : COL.rojo) : COL.guia;
        b += S.rect(x0 + j * cw + 5, y, cw - 10, ch, relleno, borde, { r: 9, sw: dentro ? 3 : 1.4 });
        b += S.txt(x0 + j * cw + cw / 2, y + ch * 0.66, nTxt(A.a[i][j]), {
          size: 25, weight: 'bold', fill: dentro ? COL.texto : '#78909c'
        });
      }
      if (notas[i]) {
        b += S.txt(x0 + A.c * cw + 18, y + ch * 0.66, notas[i], {
          size: 19, weight: 'bold', anchor: 'start',
          fill: selF[i] ? COL.rojo : (addF[i] ? COL.verde : COL.gris)
        });
      }
    }
    var yPie = y0 + A.f * dy + 26;
    lineasP.forEach(function (l, q) {
      b += S.txt(W / 2, yPie + q * 34, l.t, {
        size: 20, weight: 'bold', fill: l.primera ? COL.azulOsc : COL.gris
      });
    });
    var H = S.altoDibujado(b) + 24;
    var bg = S.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    return S.svgWrap(bg + b, W, H, o.label || 'Matrix with a marked minor', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 2 · barras horizontales comparativas.
     items = [{etq, valor, col, extra}]
     ------------------------------------------------------------------ */
  function figBarras(items, o) {
    o = o || {};
    var maxv = 1, i;
    items.forEach(function (it) { maxv = Math.max(maxv, it.valor); });
    var dy = 92, y0 = 132;

    /* --- Anchura medida, no fijada a ojo ---------------------------
       Antes: x0 = 300 y W = 980 fijos, con la etiqueta de cada barra
       escrita en x0 + w + 20 sin medirla: en las barras largas («15
       menores del orden más alto») el texto se salía del viewBox y se
       leía «15 menores d». Ahora el carril izquierdo se ajusta al
       rótulo más largo, el margen derecho al texto más largo de barra,
       y los rótulos centrados (título, subtítulo, pie) ensanchan el
       lienzo si hace falta. */
    var MARGEN = 30;
    var etqMax = 0, extMax = 0;
    items.forEach(function (it) {
      etqMax = Math.max(etqMax, anchoTxt(it.etq, 20));
      extMax = Math.max(extMax, anchoTxt(String(it.valor) + (it.extra ? '  ' + it.extra : ''), 22));
    });
    var x0 = Math.max(300, Math.ceil(etqMax + 26 + MARGEN));
    var der = Math.max(170, Math.ceil(20 + extMax + MARGEN));
    var W = Math.max(980, x0 + 380 + der);
    var titulo = o.titulo || 'Comparison';
    var lineasT = parteTxt(titulo, 25, true, W - 2 * MARGEN);
    var lineasS = o.sub ? parteTxt(o.sub, 20, true, W - 2 * MARGEN) : [];
    var lineasP = [];
    (o.pie || []).forEach(function (t) {
      parteTxt(t, 20, true, W - 2 * MARGEN).forEach(function (l) { lineasP.push(l); });
    });
    [[lineasT, 25], [lineasS, 20], [lineasP, 20]].forEach(function (par) {
      par[0].forEach(function (l) {
        W = Math.max(W, Math.ceil(anchoTxt(l, par[1]) + 2 * MARGEN));
      });
    });
    var largo = W - x0 - der;
    var b = '', k;
    for (k = 0; k < lineasT.length; k++) {
      b += S.txt(W / 2, 58 + k * 32, lineasT[k], { size: 25, weight: 'bold', fill: COL.azulOsc });
    }
    var ySub = 58 + lineasT.length * 32 + 8;
    for (k = 0; k < lineasS.length; k++) {
      b += S.txt(W / 2, ySub + k * 28, lineasS[k], { size: 20, weight: 'bold', fill: COL.gris });
    }
    y0 = Math.max(132, ySub + (lineasS.length ? (lineasS.length - 1) * 28 + 34 : 6));
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      var y = y0 + i * dy;
      /* Valor 0 = ninguna barra (antes se pintaba un resto de 6 px que
         parecía una celda diminuta); valor > 0 = barra siempre visible. */
      var w = it.valor > 0 ? Math.max(16, largo * it.valor / maxv) : 0;
      b += S.txt(x0 - 26, y + 34, it.etq, { size: 20, weight: 'bold', fill: COL.texto, anchor: 'end' });
      b += S.rect(x0, y, largo, 52, '#f4f8fb', COL.guia, { r: 8, sw: 1.4 });
      if (w > 0) b += S.rect(x0, y, w, 52, it.col || COL.azul, 'none', { r: 8, op: 0.85 });
      b += S.txt(x0 + w + 20, y + 34, String(it.valor) + (it.extra ? '  ' + it.extra : ''), {
        size: 22, weight: 'bold', fill: it.col || COL.azul, anchor: 'start'
      });
    }
    var yPie = y0 + items.length * dy + 16;
    lineasP.forEach(function (t, q) {
      b += S.txt(W / 2, yPie + q * 34, t, { size: 20, weight: 'bold', fill: COL.gris });
    });
    var H = S.altoDibujado(b) + 24;
    var bg = S.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    return S.svgWrap(bg + b, W, H, o.label || 'Comparative Bars', o.cap || '');
  }

  /* ------------------------------------------------------------------
     FIGURA 3 · recta real con los valores críticos del parámetro.
     criticos = [{valor:Frac, rango:int}] (ya ordenados), generico = int.
     Las posiciones NO son a escala: se reparten a intervalos iguales
     para que los rótulos nunca se pisen.
     ------------------------------------------------------------------ */
  function figRecta(criticos, generico, letra, kv) {
    letra = letra || 'k';
    var W = 980, y = 300;
    var xi = 110, xf = W - 110;
    var b = S.txt(W / 2, 58, 'Parameter cases ' + letra + ' and rank in each',
      { size: 25, weight: 'bold', fill: COL.azulOsc });
    b += S.line(xi, y, xf, y, COL.eje, 3.2);
    b += S.poly([[xf, y], [xf - 20, y - 10], [xf - 20, y + 10]], COL.eje, COL.eje, 1);
    b += S.txt(xf - 6, y - 26, letra, { size: 21, weight: 'bold', fill: COL.eje, anchor: 'end' });

    var n = criticos.length, pos = [], i;
    for (i = 0; i < n; i++) pos.push(xi + (xf - xi) * (i + 1) / (n + 1));
    var zonas = [];
    for (i = 0; i <= n; i++) {
      var a = (i === 0) ? xi : pos[i - 1];
      var c = (i === n) ? xf - 30 : pos[i];
      zonas.push((a + c) / 2);
    }
    zonas.forEach(function (x) {
      b += S.txt(x, y + 62, 'rg = ' + generico, { size: 21, weight: 'bold', fill: COL.verde });
    });
    for (i = 0; i < n; i++) {
      b += S.line(pos[i], y - 40, pos[i], y + 22, COL.rojo, 2.6, '6 5');
      b += S.circle(pos[i], y, 11, COL.rojo, '#ffffff', 3);
      b += S.txt(pos[i], y - 56, letra + ' = ' + nTxt(criticos[i].valor),
        { size: 21, weight: 'bold', fill: COL.rojo });
      b += S.txt(pos[i], y - 96, 'rg = ' + criticos[i].rango,
        { size: 21, weight: 'bold', fill: COL.rojo });
    }
    if (!n) {
      b += S.txt(W / 2, y - 70, 'there is no critical value: the range is the same for everything ' + letra,
        { size: 21, weight: 'bold', fill: COL.gris });
    }
    if (kv !== null && kv !== undefined) {
      var xk = null;
      for (i = 0; i < n; i++) if (igF(criticos[i].valor, kv)) xk = pos[i];
      if (xk === null) {
        var z = 0;
        for (i = 0; i < n; i++) if (numF(kv) > numF(criticos[i].valor)) z = i + 1;
        xk = zonas[z];
      }
      b += S.poly([[xk, y + 104], [xk - 15, y + 134], [xk + 15, y + 134]], COL.morado, COL.morado, 1);
      b += S.txt(xk, y + 166, letra + ' actual = ' + nTxt(kv),
        { size: 21, weight: 'bold', fill: COL.morado });
    }
    var H = S.altoDibujado(b) + 24;
    var bg = S.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    return S.svgWrap(bg + b, W, H, 'Parameter case line ' + letra,
      'The red dots are the critical values: in them the low range. Among them the rank is generic.');
  }

  /* ------------------------------------------------------------------
     Utilidades de menores
     ------------------------------------------------------------------ */

  /* Números combinatorios exactos con enteros pequeños. */
  function comb(n, r) {
    if (r < 0 || r > n) return 0;
    var num = 1, den = 1, i;
    for (i = 1; i <= r; i++) { num *= (n - r + i); den *= i; }
    return Math.round(num / den);
  }
  function factTex(n) {
    if (n <= 1) return '1';
    var t = [], i;
    for (i = n; i >= 1; i--) t.push(String(i));
    return t.join(' \\cdot ');
  }
  /* Marca de celdas para DET.matTex: producto cartesiano filas × cols. */
  function marcas(filas, cols) {
    var out = [];
    filas.forEach(function (i) { cols.forEach(function (j) { out.push([i, j]); }); });
    return out;
  }
  /* Búsqueda del rango por DEFINICIÓN, de mayor orden a menor. */
  function rangoPorDefinicion(A, tope) {
    var mx = Math.min(A.f, A.c), h, niveles = [], encontrado = null;
    tope = tope || 12;
    for (h = mx; h >= 1; h--) {
      var L = cap().menoresDeOrden(A, h);
      var idx = -1, q;
      for (q = 0; q < L.length; q++) if (!L[q].nulo) { idx = q; break; }
      var muestra = L.slice(0, Math.min(tope, idx >= 0 ? idx + 1 : L.length));
      niveles.push({
        orden: h, total: L.length, muestra: muestra,
        probados: idx >= 0 ? idx + 1 : L.length,
        hallado: idx >= 0 ? L[idx] : null
      });
      if (idx >= 0) { encontrado = L[idx]; break; }
    }
    return { rango: encontrado ? encontrado.orden : 0, niveles: niveles, testigo: encontrado, maximo: mx };
  }

  /* Escenarios comunes del módulo. */
  var ESC = {
    tres4: '1 2 3 4; 2 4 6 8; 1 0 1 0',
    rango3: '1 2 3 4; 0 1 4 1; 0 0 5 2',
    rango1: '1 2 3; 2 4 6; 3 6 9',
    nula: '0 0 0; 0 0 0',
    cuatro5: '1 2 0 1 3; 2 4 1 0 1; 0 0 1 -2 -5; 1 2 1 -1 -2',
    cuad4: '1 2 3 4; 2 4 6 8; 1 0 1 0; 0 1 1 1',
    frac: '1/2 1 3/2; 1 2 3; 0 1 -1',
    dosTres: '1 -1 2; 2 -2 4'
  };
  var ESC_P = {
    clasico: '1 1 1; 1 k 1; 1 1 k',
    dos: 'k 1; 1 k',
    rect: '1 2 3; 2 k 6; 1 1 k',
    tresCuatro: '1 1 1 1; 1 k 1 1; 1 1 k 1',
    lineal: '1 2; 2 k',
    sinRaiz: '1 0 0; 0 1 0; 0 0 k^2+1'
  };

  /* ==================================================================
     1 · Archivo 10 · menorGeneral
     ================================================================== */
  R.menorGeneral = function (node) {
    return S.shell(node, 'Less than h of a matrix',
      'A smaller <b> of order h</b> of a matrix is the determinant of the square submatrix that remains at ' +
      'choose <b>h rows</b> and <b>h columns</b> any. The starting matrix <b> does not have to be ' +
      'square</b>: the only thing that has to be square is what is chosen. ' + EJ_MAT + ' ' + EJ_IDX +
      ' Choose the order ' + K('h') + ' and write which rows and which columns you take: the figure highlights the ' +
      'submatrix within the complete matrix and below that minor appears with its value.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'h', label: 'Order h of the minor', type: 'number', min: 1, max: 5, value: 2, ancho: '9rem' },
        { id: 'filas', label: 'Lines I take (from 1)', type: 'text', value: '1 3', ancho: '10rem' },
        { id: 'cols', label: 'Columns I take (from 1)', type: 'text', value: '1 2', ancho: '10rem' },
        { id: 'todos', label: 'See the list of all minors in that order', type: 'check', value: false },
        chips([
          {
            txt: 'Minor order 2 in one 3×4', tip: 'the most common case',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 2, filas: '1 3', cols: '1 2', todos: false }
          },
          {
            txt: 'Minor order 3 in one 4×5', tip: 'large, minor matrix of order 3',
            set: { A: ESC.cuatro5.replace(/; /g, '\n'), h: 3, filas: '1 2 3', cols: '1 3 4', todos: false }
          },
          {
            txt: 'Minor of order 1', tip: 'only one element: the smallest is the number itself',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 1, filas: '2', cols: '3', todos: false }
          },
          {
            txt: 'minor a₂₃', tip: 'remove row 2 and column 3 from a 4×4',
            set: { A: ESC.cuad4.replace(/; /g, '\n'), h: 3, filas: '1 3 4', cols: '1 2 4', todos: false }
          },
          {
            txt: 'Minor null', tip: 'two proportional rows within the minor',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 2, filas: '1 2', cols: '1 2', todos: false }
          },
          {
            txt: 'With fractions', tip: 'minors come out accurate',
            set: { A: ESC.frac.replace(/; /g, '\n'), h: 2, filas: '1 2', cols: '2 3', todos: true }
          },
          {
            txt: 'All Minors of Order 2', tip: 'the complete list with its values',
            set: { A: ESC.tres4.replace(/; /g, '\n'), h: 2, filas: '1 3', cols: '1 2', todos: true }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
        var mx = Math.min(A.f, A.c);
        var h = S.entero(v.h, 1, mx, 'The minor\'s h-order');
        var fil = leeIdx(v.filas, 'filas', A.f, h);
        var col = leeIdx(v.cols, 'columnas', A.c, h);
        var Msub = cap().submatriz(A, fil, col);
        var val = cap().det(Msub);
        var cuantos = cap().cuentaMenores(A.f, A.c, h);

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A) + ' (the child\'s cells go in a box)',
          cap().matTex(A, { marca: marcas(fil, col) }));
        h1 += S.kvs([
          'rows: <b>' + A.f + '</b>',
          'columns: <b>' + A.c + '</b>',
          'order of the Minor: <b>' + h + '</b>',
          'minors of order ' + h + ' which has the matrix: <b>' + cuantos + '</b>'
        ]);
        h1 += parrafo('I have taken the lines <b>' + lista1(fil) + '</b> and the columns <b>' + lista1(col) +
          '</b>. With those ' + h + ' ' + plural(h, 'fila') + ' and those ' + h + ' ' + plural(h, 'columna') +
          ' a square submatrix of order is formed ' + h + 'Its determinant is the smallest.');
        h1 += caja('Sub-matrix chosen', cap().matTex(Msub));
        h1 += caja('Minor of order ' + h, cap().detTex(Msub) + ' = ' + FT(val));
        h1 += S.resultado(K(FT(val)), 'value of the smallest order ' + h);

        if (cero(val)) {
          h1 += aviso('This minor <b> is worth 0</b>. A null minor does not serve as a witness to the rank: ' +
            'try another. Note that within the submatrix there are equal lines, proportional or ' +
            'it is a combination of the others, and therefore the determinant is annulled.');
        } else {
          h1 += bien('This lower is <b>other than zero</b>, so the rank of the matrix is <b>at least ' +
            h + '</b>: we have already found ' + h + ' ' + plural(h, 'fila') + ' and ' + h + ' ' +
            plural(h, 'columna') + ' they “sustain” each other.');
        }

        h1 += figMat(A, {
          titulo: 'The Minor of Order ' + h + ' within the matrix',
          sub: 'rows ' + lista1(fil) + '   ·   columns ' + lista1(col) +
            '   ·   value of the minor = ' + nTxt(val),
          filasSel: fil, colsSel: col,
          notas: A.a.map(function (_, i) { return fil.indexOf(i) >= 0 ? 'chosen Row' : ''; }),
          pie: ['Only cells that are in both a chosen row and a chosen column make up the smallest.'],
          label: 'Minor of order ' + h + ' highlighted within the matrix',
          cap: 'The ' + h + ' rows and ' + h + ' selected columns cross into ' + (h * h) +
            ' cells: are those of the submatrix whose determinant we are calculating.'
        });

        /* El menor complementario es un caso particular. */
        h1 += titulo('The minor is a particular case of this');
        if (A.f === A.c && h === A.f - 1 && A.f >= 2) {
          var falF = -1, falC = -1, i;
          for (i = 0; i < A.f; i++) if (fil.indexOf(i) < 0) falF = i;
          for (i = 0; i < A.c; i++) if (col.indexOf(i) < 0) falC = i;
          var alfa = cap().menorComp(A, falF, falC);
          h1 += parrafo('You have taken <b>all the rows except the ' + (falF + 1) + '</b> and <b>all of the ' +
            'the Less Columns ' + (falC + 1) + '</b>. That\'s exactly deleting the row ' + (falF + 1) +
            ' and the column ' + (falC + 1) + ', i.e. the complementary <b>minor</b> of the element ' +
            K('a_{' + (falF + 1) + (falC + 1) + '}') + ':');
          h1 += caja('minor', '\\alpha_{' + (falF + 1) + (falC + 1) + '} = ' +
            cap().detTex(Msub) + ' = ' + FT(alfa));
          h1 += bien('Match the child you just calculated: ' + K(FT(val)) + '. The minor ' +
            'the complement of the previous theme is nothing more than a minor order ' + h + ' elected from one ' +
            'very concrete way.');
        } else {
          h1 += parrafo('In a square matrix of order ' + K('n') + ', if they are taken <b>all rows ' +
            'less than one</b> and <b>all the columns except one</b>, the Minor of Order ' + K('n-1') +
            ' what comes out is the <b>minor</b> ' + K('\\alpha_{ij}') + ' the Element ' +
            K('a_{ij}') + ' which has been left out. Here is the connection to the previous section: ' +
            'minors are only a few of the many minors in the matrix.');
          if (A.f === A.c) {
            h1 += pista('Try with ' + K('h = ' + (A.f - 1)) + ' and leaves out a single row and a single ' +
              'column: the applet will recognize the minor and tell you.');
          } else {
            h1 += pista('This matrix is of ' + cap().dimTxt(A) + 'So it\'s not square and it doesn\'t have ' +
              'supplementary minors within the meaning of the preceding paragraph; minors of ' + h +
              'Instead, it has ' + cuantos + '.');
          }
        }

        if (v.todos) {
          var L = cap().menoresDeOrden(A, h);
          h1 += titulo('The ' + L.length + ' ' + plural(L.length, 'menor', 'menores') + ' of order ' + h);
          h1 += parrafo('Each row in the table is a different choice of ' + h + ' rows and ' + h +
            ' columns. The count comes from the combinatorial number: ' +
            K('\\binom{' + A.f + '}{' + h + '} \\cdot \\binom{' + A.c + '}{' + h + '} = ' +
              comb(A.f, h) + ' \\cdot ' + comb(A.c, h) + ' = ' + cuantos) + '.');
          var tbl = L.map(function (m, q) {
            var esEl = String(m.filas1) === String(fil.map(function (x) { return x + 1; })) &&
              String(m.cols1) === String(col.map(function (x) { return x + 1; }));
            return {
              celdas: [
                String(q + 1),
                'rows ' + m.filas1.join(', '),
                'columns ' + m.cols1.join(', '),
                K(FT(m.valor)),
                m.nulo ? S.badge('nulo', 'no') : S.badge('no null', 'si') + (esEl ? ' · the Elected' : '')
              ],
              clase: m.nulo ? 'detc-ko' : 'detc-ok'
            };
          });
          h1 += S.tabla(['Nº', 'Rows (from 1)', 'Columns (from 1)', 'Value of the minor', 'Null?'], tbl);
          var noNulos = L.filter(function (m) { return !m.nulo; }).length;
          h1 += parrafo('From the ' + L.length + ', there is <b>' + noNulos + '</b> other than zero. For the ' +
            'rank enough to find <b>one</b>: you don’t have to calculate them all, and that’s what you do ' +
            'method of the edges.');
        } else {
          h1 += pista('Check the box “View the list of all minors in that order” to see the ' +
            cuantos + ' minors of order ' + h + ' with its courage.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     2 · Archivo 10 · cuentaMenores
     ================================================================== */
  R.cuentaMenores = function (node) {
    return S.shell(node, 'How many children does a matrix have',
      'To form a minor order ' + K('h') + ' you have to choose ' + K('h') + ' rows between the ' +
      K('m') + ' there is and ' + K('h') + ' columns between them ' + K('n') + ', and the order in which they are chosen ' +
      'it doesn\'t matter: that\'s why the number of minors in the order ' + K('h') + ' is ' +
      K('\\binom{m}{h} \\cdot \\binom{n}{h}') + '. Choose the dimensions and the applet develops the ' +
      'in the combinatorics, the count of each order y sums up the total. If you want to check it out on one ' +
      'particular matrix, write it down (copyable example: <code>1 2 3 4; 2 4 6 8; 1 0 1 0</code>) and ' +
      'check the checkbox: the applet counts the actual minors and compares.',
      [
        { id: 'm', label: 'Rows m', type: 'number', min: 1, max: 6, value: 3, ancho: '8rem' },
        { id: 'n', label: 'Columns n', type: 'number', min: 1, max: 6, value: 4, ancho: '8rem' },
        {
          id: 'A', label: 'Matrix to check (optional)', type: 'textarea', rows: 3,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '15rem'
        },
        { id: 'comprueba', label: 'Counting the Minors in That Truth Matrix', type: 'check', value: true },
        chips([
          { txt: 'Matrix 3×3', tip: 'the Determinant of Order 3', set: { m: 3, n: 3, A: '1 2 3\n4 5 6\n7 8 10', comprueba: true } },
          { txt: 'Matrix 3×4', tip: 'the matrix of a system of 3 equations', set: { m: 3, n: 4, A: ESC.tres4.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matrix 4×4', tip: '70 children in total', set: { m: 4, n: 4, A: ESC.cuad4.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matrix 4×5', tip: 'many Minors', set: { m: 4, n: 5, A: ESC.cuatro5.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matrix 5×5', tip: 'the count shoots', set: { m: 5, n: 5, A: '1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 1 0\n0 0 0 0 1', comprueba: false } },
          { txt: 'Matrix 2×6', tip: 'few rows, many columns', set: { m: 2, n: 6, A: '1 2 3 4 5 6\n2 4 6 8 10 12', comprueba: true } },
          { txt: 'Matrix 1×4', tip: 'there are only children in order 1', set: { m: 1, n: 4, A: '3 -1 0 5', comprueba: true } }
        ])
      ],
      safe(function (v) {
        var m = S.entero(v.m, 1, 6, 'The number of rows m');
        var n = S.entero(v.n, 1, 6, 'The number of columns n');
        var mx = Math.min(m, n), h, total = 0;

        var h1 = parrafo('A matrix of <b>' + m + '×' + n + '</b> has children of all orders since ' +
          K('h = 1') + ' up to ' + K('h = \\min(' + m + ', ' + n + ') = ' + mx) + 'Above that order ' +
          'there are not enough rows or enough columns to choose from, so <b> they do not exist</b>.');
        h1 += caja('Number of minors of order h',
          '\\binom{m}{h} \\cdot \\binom{n}{h} = \\dfrac{m!}{h!\\,(m-h)!} \\cdot \\dfrac{n!}{h!\\,(n-h)!}');

        var filas = [], serie = [];
        for (h = 1; h <= mx; h++) {
          var cm = comb(m, h), cn = comb(n, h), pr = cm * cn;
          total += pr;
          serie.push({ orden: h, valor: pr });
          filas.push({
            celdas: [
              String(h),
              K('\\binom{' + m + '}{' + h + '} = \\dfrac{' + factTex(m) + '}{(' + factTex(h) + ') \\cdot (' +
                factTex(m - h) + ')} = ' + cm),
              K('\\binom{' + n + '}{' + h + '} = \\dfrac{' + factTex(n) + '}{(' + factTex(h) + ') \\cdot (' +
                factTex(n - h) + ')} = ' + cn),
              K(cm + ' \\cdot ' + cn + ' = ' + pr)
            ]
          });
        }
        h1 += S.tabla(['Order h', 'Choice of h rows', 'Choice of h columns', 'Minors of order h'], filas);
        h1 += S.resultado(K(String(total)), 'children in total, of all orders');

        h1 += figBarras(serie.map(function (s) {
          return {
            etq: 'orden ' + s.orden, valor: s.valor,
            col: s.orden === mx ? COL.rojo : COL.azul,
            extra: s.orden === mx ? 'minors of the highest order' : ''
          };
        }), {
          titulo: 'How many minors are in each order in a matrix? ' + m + '×' + n,
          sub: 'total: ' + total + ' ' + plural(total, 'menor', 'menores'),
          pie: ['The highest possible order is min(' + m + ', ' + n + ') = ' + mx + '.'],
          label: 'Number of children in each order',
          cap: 'The middle orders are the ones with the least: that’s where the count shoots up.'
        });

        var Amx = null;
        if (v.comprueba) {
          Amx = leeM(v.A, 'the Check Matrix', 6, 6);
          if (Amx.f !== m || Amx.c !== n) {
            throw Error('The matrix you have written is ' + cap().dimTxt(Amx) + ' and the dimensions ' +
              'elected above are ' + m + '×' + n + '. Adjust the row and column boxes, or change ' +
              'the matrix, to match.');
          }
          h1 += titulo('Checking on a particular matrix');
          h1 += caja('Checking matrix, dimension ' + cap().dimTxt(Amx), cap().matTex(Amx));
          var tb2 = [];
          for (h = 1; h <= mx; h++) {
            var L = cap().menoresDeOrden(Amx, h);
            var nul = L.filter(function (x) { return x.nulo; }).length;
            tb2.push({
              celdas: [
                String(h), String(comb(m, h) * comb(n, h)), String(L.length),
                String(L.length - nul), String(nul),
                L.length === comb(m, h) * comb(n, h) ? S.badge('coincide', 'si') : S.badge('does not match', 'no')
              ],
              clase: L.length === comb(m, h) * comb(n, h) ? 'detc-ok' : 'detc-ko'
            });
          }
          h1 += S.tabla(['Order h', 'Formula', 'Real Counts', 'No nulls', 'Null', 'Quadra?'], tb2);
          h1 += bien('The count that gives the formula and the number of minors that there is really coincide in ' +
            'all orders. Also look at how many of them <b>valen 0</b>: looking for them blindly ' +
            'wasting time.');
        }

        h1 += titulo('Why the edge method avoids calculating them all');
        var mxT = total;
        var costeOrl = 0;
        for (h = 1; h <= mx; h++) costeOrl += (m - h + 1) * (n - h + 1);
        h1 += parrafo('To calculate the “by definition” range would force, in the worst case, to look at the ' +
          '<b>' + mxT + '</b> less than this matrix. The <b>method of cutting edges</b> it doesn\'t do that: part of ' +
          'a non-zero element (a minor of order 1) and in each step only looks at the minors that are obtained ' +
          'adding it <b>a row and a column</b>. If a minor does not have an order ' + K('h') + ' tiene ' +
          'all its empty corners, the range is ' + K('h') + ' and if any one is not null, he rises from ' +
          'order with that.');
        h1 += S.kvs([
          'minors of the matrix: <b>' + mxT + '</b>',
          'determinants that look at the edge method, at most: <b>' + costeOrl + '</b>',
          'a non-zero minor of order h forces to look only <b>(m − h)·(n − h)</b>'
        ]);
        h1 += parrafo('In addition, the method <b> certifies</b> the result: if all edges of a minor do not ' +
          'null of order ' + K('h') + ' are zero, it is already proven that there is no minor order ' +
          K('h+1') + ' non-zero, without having to calculate them.');
        return h1;
      }));
  };

  /* ==================================================================
     3 · Archivo 11 · rangoDef
     ================================================================== */
  R.rangoDef = function (node) {
    return S.shell(node, 'The range by definition',
      'The <b>rank</b> a matrix is the <b>order of the minor major not null</b> you have. Apply the ' +
      'definition at the letter is to start with the highest possible order, ' +
      K('\\min(m, n)') + ', and go down to find a non-zero minor: that order is the range, ' +
      'and that minor is the <b>minor Witness</b>. ' + EJ_MAT + ' The applet shows the children it is testing, ' +
      'why it stops, and check the two basic properties: ' +
      K('\\operatorname{rg}(A) \\le \\min(m, n)') + ' and ' + K('\\operatorname{rg}(A) = \\operatorname{rg}(A^t)') + '.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'tope', label: 'Minors shown in order', type: 'number', min: 1, max: 20, value: 6, ancho: '11rem' },
        { id: 'trans', label: 'Check also with the transpose', type: 'check', value: true },
        chips([
          { txt: 'Rank 2 in one 3×4', tip: 'one row is double of another', set: { A: ESC.tres4.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Maximum rank 3', tip: 'there is a minor of order 3 not null', set: { A: ESC.rango3.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Rank 1', tip: 'all proportional rows', set: { A: ESC.rango1.replace(/; /g, '\n'), tope: 8, trans: true } },
          { txt: 'Null matrix · rank 0', tip: 'there is no minor non-zero', set: { A: ESC.nula.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Matrix 4×5', tip: 'the value is min(4, 5) = 4', set: { A: ESC.cuatro5.replace(/; /g, '\n'), tope: 4, trans: false } },
          { txt: 'Square 4×4 singular', tip: 'determinant 0, rank less than 4', set: { A: ESC.cuad4.replace(/; /g, '\n'), tope: 4, trans: true } },
          { txt: 'With fractions', tip: 'exact arithmetic', set: { A: ESC.frac.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Matrix 2×3 of rank 1', tip: 'two proportional rows', set: { A: ESC.dosTres.replace(/; /g, '\n'), tope: 6, trans: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
        var tope = S.entero(v.tope, 1, 20, 'The number of children shown');
        var D = rangoPorDefinicion(A, tope);
        var rg = D.rango, mx = D.maximo;
        var rgGauss = cap().rango(A);

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A), cap().matTex(A));
        h1 += S.kvs([
          'rows m = <b>' + A.f + '</b>',
          'columns n = <b>' + A.c + '</b>',
          'maximum order possible min(m,n) = <b>' + mx + '</b>',
          'minors of order ' + mx + ': <b>' + cap().cuentaMenores(A.f, A.c, mx) + '</b>'
        ]);

        h1 += titulo('The search, order by order, from highest to lowest');
        D.niveles.forEach(function (niv, q) {
          var cuerpo = '<p>Order <b>' + niv.orden + '</b>: this matrix has <b>' + niv.total + '</b> ' +
            plural(niv.total, 'menor', 'menores') + ' of that order.</p>';
          var tb = niv.muestra.map(function (mm, i) {
            return {
              celdas: [
                String(i + 1),
                'rows ' + mm.filas1.join(', ') + ' · columns ' + mm.cols1.join(', '),
                KD(cap().detTex(mm.mat) + ' = ' + FT(mm.valor)),
                mm.nulo ? S.badge('vale 0', 'no') : S.badge('other than 0', 'si')
              ],
              clase: mm.nulo ? 'detc-ko' : 'detc-ok'
            };
          });
          cuerpo += S.tabla(['Nº', 'Selected rows and columns (from 1)', 'Minor and its value', 'Result'], tb);
          if (niv.muestra.length < (niv.hallado ? niv.probados : niv.total)) {
            cuerpo += '<p class="detc-txt">(shown below) ' + niv.muestra.length + ' the first of the ' +
              niv.total + ')</p>';
          }
          if (niv.hallado) {
            cuerpo += '<p class="detc-bien"><b>Found!</b> The smallest of the rows ' +
              niv.hallado.filas1.join(', ') + ' and the columns ' + niv.hallado.cols1.join(', ') + ' vale ' +
              K(FT(niv.hallado.valor)) + ' ≠ 0. As it is in order ' + niv.orden + ' and there is none non-zero ' +
              'higher order, <b> here is the search </b>: the range is ' + niv.orden + '.</p>';
          } else {
            cuerpo += '<p class="detc-aviso"><b>All</b> the ' + niv.total + ' ' +
              plural(niv.total, 'menor', 'menores') + ' of order ' + niv.orden + ' ' +
              plural(niv.total, 'vale', 'valen') + ' 0, so the rank <b> does not reach ' + niv.orden +
              '</b> and we have to go down to order ' + (niv.orden - 1) + '.</p>';
          }
          return cuerpo;
        });
        D.niveles.forEach(function (niv, q) {
          var cuerpo = '<p>Order <b>' + niv.orden + '</b>: there is <b>' + niv.total + '</b> ' +
            plural(niv.total, 'menor', 'menores') + ' of that order' +
            (niv.hallado ? ', and we had to try ' + niv.probados + ' until you find a non-zero.'
              : ', and we\'ve checked them all.') + '</p>';
          var tb = niv.muestra.map(function (mm, i) {
            return {
              celdas: [
                String(i + 1),
                'rows ' + mm.filas1.join(', ') + ' · columns ' + mm.cols1.join(', '),
                K(cap().detTex(mm.mat) + ' = ' + FT(mm.valor)),
                mm.nulo ? S.badge('vale 0', 'no') : S.badge('other than 0', 'si')
              ],
              clase: mm.nulo ? 'detc-ko' : 'detc-ok'
            };
          });
          cuerpo += S.tabla(['Nº', 'Selected rows and columns (from 1)', 'Minor and its value', 'Result'], tb);
          if (niv.hallado) {
            cuerpo += '<p class="detc-bien"><b>It stops here.</b> The smallest of the rows ' +
              niv.hallado.filas1.join(', ') + ' and the columns ' + niv.hallado.cols1.join(', ') +
              ' vale ' + K(FT(niv.hallado.valor)) + ' and is non-zero: there is a minor non-zero order ' +
              niv.orden + ' and no higher order, then the rank is <b>' + niv.orden + '</b>.</p>';
          } else {
            cuerpo += '<p class="detc-aviso">Everyone is worth 0: the rank <b> does not reach ' + niv.orden +
              '</b>. We lowered an order y we try again.</p>';
          }
          h1 += S.paso(q === 0 ? 'orden ' + niv.orden : String(niv.orden), cuerpo,
            niv.hallado ? 'detc-paso-ind' : 'detc-paso-dep');
        });

        if (!D.testigo) {
          h1 += aviso('There\'s not <b>none</b> non-zero, not even of order 1: all ' +
            'elements are 0. The matrix is the null matrix y its rank is <b>0</b>. This is the only case in the ' +
            'the range is 0.');
          h1 += S.resultado(K('\\operatorname{rg}(A) = 0'), 'null matrix');
        } else {
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + rg), 'order of the minor major not null');
          h1 += caja('Minor witness (rows ' + D.testigo.filas1.join(', ') + ', columns ' +
            D.testigo.cols1.join(', ') + ')',
            cap().detTex(D.testigo.mat) + ' = ' + FT(D.testigo.valor) + ' \\ne 0');
          h1 += figMat(A, {
            titulo: 'The smallest witness in the range',
            sub: 'orden ' + rg + '   ·   value = ' + nTxt(D.testigo.valor) + ' ≠ 0',
            filasSel: D.testigo.filas, colsSel: D.testigo.cols,
            notas: A.a.map(function (_, i) {
              return D.testigo.filas.indexOf(i) >= 0 ? 'row of the minor witness' : '';
            }),
            pie: ['rg(A) = ' + rg + '   ·   min(m), n) = ' + mx],
            label: 'Less witness of the highlighted rank',
            cap: 'It suffices with <b>a</b> minor non-zero order ' + rg + ' to ensure that the range is at ' +
              'minus ' + rg + '; and as all higher order ones are null, the range is exactly ' + rg + '.'
          });
        }

        h1 += titulo('The two properties that you should always keep in mind');
        h1 += caja('End of range', '\\operatorname{rg}(A) \\le \\min(m, n) = \\min(' + A.f + ', ' + A.c +
          ') = ' + mx);
        h1 += parrafo('Here ' + K('\\operatorname{rg}(A) = ' + rg) + ' and ' + K(rg + ' \\le ' + mx) +
          ': the limit is met' + (rg === mx ? ' equal, so the range is <b>maximum</b>.'
            : ', and it is also <b>strict</b>, it is a sign that one line depends on the others.'));
        h1 += bien('Checking with the other method: staggering by Gauss exits ' +
          K('\\operatorname{rg}(A) = ' + rgGauss) + 'The same number.');
        if (v.trans) {
          var At = cap().matTrans(A);
          var Dt = rangoPorDefinicion(At, 1);
          h1 += caja('Transposed, of dimension ' + cap().dimTxt(At), cap().matTex(At));
          h1 += S.kvs([
            'rg(A) = <b>' + rg + '</b>',
            'rg(Aᵗ) = <b>' + Dt.rango + '</b>',
            Dt.rango === rg ? 'coincide, as it had to be' : 'do not match'
          ]);
          h1 += parrafo('When transposing, each minor of ' + K('A') + ' becomes a minor of ' +
            K('A^t') + ' with rows and columns changed from paper, and the determinant does not change ' +
            'porque ' + K('|M^t| = |M|') + '. That\'s why ' + K('\\operatorname{rg}(A) = \\operatorname{rg}(A^t)') +
            ': it doesn\'t matter to work by rows or columns.');
        }
        h1 += figBarras([
          { etq: 'm rows', valor: A.f, col: COL.azul },
          { etq: 'columns n', valor: A.c, col: COL.teal },
          { etq: 'dimension min(m, n)', valor: mx, col: COL.naranja },
          { etq: 'rango', valor: rg, col: rg === mx ? COL.verde : COL.rojo, extra: rg === mx ? 'maximum' : 'not maximum' }
        ], {
          titulo: 'The range in front of its height',
          sub: 'rg(A) ≤ mín(m, (n)',
          pie: ['The range can never exceed the number of rows or columns.'],
          label: 'Rank compared to the number of rows and columns',
          cap: 'When the rank is equal to min(m, n) the matrix is said to have <b>maximum rank</b>.'
        });
        return h1;
      }));
  };

  /* ==================================================================
     4 · Archivo 11 · rangoVsGauss
     ================================================================== */
  R.rangoVsGauss = function (node) {
    var st = { hechas: 0, iguales: 0, fallos: [], semilla: 20260911, ultima: null };
    return S.shell(node, 'The two paths to rank are the same',
      'The range can be calculated in two ways:<b> by scaling by Gauss</b> and by counting the rows not ' +
      'null, or looking for the <b>minor non-zero of higher order</b>. The two paths always lead to the same ' +
      'number. ' + EJ_MAT + ' On the left you will see the stagger with its steps and on the right the smallest ' +
      'witness. With the button <b>«Check a thousand random matrices»</b> the applet generates a thousand matrices of ' +
      'dimensions, including non-square ones, and checks that the two methods match ' +
      'all: the counter is in sight.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'pasos', label: 'See all steps of Gauss', type: 'check', value: true },
        {
          id: 'mil', label: 'Check a thousand random matrices', type: 'button',
          click: function () {
            var az = new Az(st.semilla);
            st.semilla = az.ent(1, 2000000000);
            var i, f, c, A, r1, r2, dims = {};
            for (i = 0; i < 1000; i++) {
              f = az.ent(1, 4); c = az.ent(1, 5);
              A = az.matriz(f, c, -3, 3);
              r1 = cap().rango(A);
              r2 = cap().rangoMenores(A).rango;
              st.hechas++;
              if (r1 === r2) st.iguales++;
              else if (st.fallos.length < 5) {
                st.fallos.push(cap().matTxt(A) + ' → Gauss ' + r1 + ', menores ' + r2);
              }
              dims[f + '×' + c] = (dims[f + '×' + c] || 0) + 1;
            }
            st.ultima = { dims: dims };
          }
        },
        {
          id: 'reinicia', label: 'Restart the counter', type: 'button',
          click: function () { st.hechas = 0; st.iguales = 0; st.fallos = []; st.ultima = null; }
        },
        chips([
          { txt: 'Rank 2 in one 3×4', tip: 'one row is double of another', set: { A: ESC.tres4.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Maximum rank 3', tip: 'no row is staggered', set: { A: ESC.rango3.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rank 1', tip: 'two rows become zeros', set: { A: ESC.rango1.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Null matrix', tip: 'rank 0 on both paths', set: { A: ESC.nula.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Square 4×4 singular', tip: 'determinant 0: the rank is not 4', set: { A: ESC.cuad4.replace(/; /g, '\n'), pasos: false } },
          { txt: 'Matrix 4×5', tip: 'different dimensions', set: { A: ESC.cuatro5.replace(/; /g, '\n'), pasos: false } },
          { txt: 'With fractions', tip: 'pivots come out fractional', set: { A: ESC.frac.replace(/; /g, '\n'), pasos: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
        var G = cap().rangoPasos(A);
        var RM = cap().rangoMenores(A);
        var mx = Math.min(A.f, A.c);

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A), cap().matTex(A));

        h1 += '<div class="ap-grid2">';
        /* --- columna izquierda: Gauss --- */
        var izq = titulo('Path 1 · staggered by Gauss');
        izq += parrafo('The elementary operations of rows <b> do not change the range </b>. In the end they are counted ' +
          'rows that are not zeros.');
        if (v.pasos) {
          G.pasos.forEach(function (p, i) {
            izq += S.paso(i === 0 ? 'inicio' : String(i),
              '<p>' + p.desc + '</p>' + (p.op ? '<div class="detc-op">' + KD(p.op) + '</div>' : '') +
              '<div class="detc-caja">' + KD(cap().matTex(p.M)) + '</div>',
              i === 0 ? 'detc-paso0' : '');
          });
        } else {
          izq += caja('Step matrix', cap().matTex(G.fin));
        }
        izq += S.kvs([
          'non-null rows: <b>' + G.rango + '</b>',
          'null rows: <b>' + G.filasNulas.length + '</b>',
          'pivotes: <b>' + G.pivotes.length + '</b>'
        ]);
        izq += parrafo(S.texifica(G.resumen));
        h1 += '<div class="det-col">' + izq + '</div>';

        /* --- columna derecha: menores --- */
        var der = titulo('Path 2 · the highest order non-zero minor');
        der += parrafo('A non-zero minor of the highest possible order is sought. Here the maximum order is ' +
          K('\\min(' + A.f + ', ' + A.c + ') = ' + mx) + '.');
        RM.pasos.forEach(function (p, i) {
          der += S.paso(String(i + 1), '<p>' + p.descripcion + '</p>' +
            (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : ''),
            p.tipo === 'todosNulos' ? 'detc-paso-dep' : '');
        });
        if (RM.menorTestigo) {
          der += caja('Minor witness, of order ' + RM.menorTestigo.orden,
            cap().detTex(RM.menorTestigo.mat) + ' = ' + FT(RM.menorTestigo.valor) + ' \\ne 0');
        } else {
          der += aviso('There is no minor non-zero: the matrix is null y its rank is 0.');
        }
        h1 += '<div class="det-col">' + der + '</div>';
        h1 += '</div>';

        /* --- comparación --- */
        h1 += titulo('Coincid?');
        h1 += S.tabla(['Method', 'What is counted', 'Range'], [
          ['Gauss', 'non-zero rows of the staggered', K(String(G.rango))],
          ['Minors', 'order of the minor major not null', K(String(RM.rango))]
        ]);
        if (G.rango === RM.rango) {
          h1 += bien('The two paths give <b>' + G.rango + '</b>. It is no coincidence: staggering does not change the ' +
            'rank, and the number of non-null rows in a staggered matrix is just the order of ' +
            'it has no null (which form the columns of the pivots).');
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + G.rango), 'by both methods');
        } else {
          h1 += mal('The two paths give different numbers (' + G.rango + ' and ' + RM.rango +
            '). That can’t happen: if you see it, let the teacher know with the matrix you’ve written.');
        }
        if (RM.menorTestigo) {
          h1 += figMat(A, {
            titulo: 'Minor witness and non-zero rows',
            sub: 'Gauss: ' + G.rango + ' ' + plural(G.rango, 'non-zero row', 'non-null rows') +
              '   ·   minor: minor not void of order ' + RM.rango,
            filasSel: RM.menorTestigo.filas, colsSel: RM.menorTestigo.cols,
            notas: A.a.map(function (_, i) {
              return G.filasNulas.indexOf(i) >= 0 ? 'is cancelled when staggered' : 'survive the stagger';
            }),
            pie: ['The two methods coincide: rg(A) = ' + G.rango],
            label: 'Minor witness rank and rows surviving the stagger',
            cap: 'The rows that are not canceled when staggered are as many as the order of the least witness.'
          });
        }

        /* --- comprobador masivo --- */
        h1 += titulo('Mass check: one thousand random matrices');
        h1 += parrafo('Press the button <b>«Check a thousand random matrices»</b>: the applet generates a thousand matrices ' +
          'between 1×1 and 4×5 (many of them <b> not square</b>) with integer entries from −3 to ' +
          '3, calculate the range by Gauss and by the method of the minor, and compare the two numbers.');
        if (!st.hechas) {
          h1 += pista('You haven\'t pressed the button yet. Each tap adds a thousand more checks to the ' +
            'counter; with the other button resets.');
        } else {
          h1 += S.kvs([
            'proven matrices: <b>' + st.hechas + '</b>',
            'coincidencias: <b>' + st.iguales + '</b>',
            'discrepancias: <b>' + (st.hechas - st.iguales) + '</b>',
            'percentage of agreement: <b>' + S.nc(100 * st.iguales / st.hechas, 2) + ' %</b>'
          ]);
          h1 += S.resultado(K(st.iguales + ' / ' + st.hechas), 'times that the two methods have coincided');
          if (st.hechas === st.iguales) {
            h1 += bien('<b>Not a single discrepancy</b> in ' + st.hechas + ' matrices. The two methods ' +
              'they calculate the same because they are two ways of counting independent lines.');
          } else {
            h1 += mal('They\'re out ' + (st.hechas - st.iguales) + ' discrepancias: ' +
              st.fallos.map(function (t) { return '<code>' + S.esc(t) + '</code>'; }).join(', ') + '.');
          }
          if (st.ultima) {
            var dims = Object.keys(st.ultima.dims).sort();
            h1 += parrafo('Dimensions that have come out in the last run: ' +
              dims.map(function (d) { return '<b>' + d + '</b> (' + st.ultima.dims[d] + ')'; }).join(', ') + '.');
          }
        }
        return h1;
      }));
  };

  /* ==================================================================
     5 · Archivo 12 · rangoMenores (método de los orlados)
     ================================================================== */
  R.rangoMenores = function (node) {
    var st = { paso: 1, firma: '' };
    return S.shell(node, 'The edge method, step by step',
      'The edge method calculates the range without looking at all the minors. The chain is always the ' +
      '<b> Find a non-zero element</b> (less than order 1), <b>Order it</b> with a row y ' +
      'one more column, and then decide: if any of the edges is non-zero, it goes up in order ' +
      'with him; and if <b>all</b> the edges are zero, the range is the order of the smallest we already had and ' +
      'for. ' + EJ_MAT + ' Use the <b>Next Step</b> button to move forward one at a time.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'fig', label: 'See the figure of each step', type: 'check', value: true },
        {
          id: 'sig', label: 'Next step', type: 'button',
          click: function () { st.paso = st.paso + 1; }
        },
        {
          id: 'ant', label: 'Previous Step', type: 'button',
          click: function () { st.paso = Math.max(1, st.paso - 1); }
        },
        {
          id: 'todo', label: 'See all steps', type: 'button',
          click: function () { st.paso = 99; }
        },
        {
          id: 'ini', label: 'Back to top', type: 'button',
          click: function () { st.paso = 1; }
        },
        chips([
          { txt: 'Matrix 3×4 of rank 2', tip: 'the example of the paragraph', set: { A: ESC.tres4.replace(/; /g, '\n'), fig: true } },
          { txt: 'Maximum rank 3', tip: 'twice successfully performed', set: { A: ESC.rango3.replace(/; /g, '\n'), fig: true } },
          { txt: 'Rank 1', tip: 'all edges of the first element are null', set: { A: ESC.rango1.replace(/; /g, '\n'), fig: true } },
          { txt: 'Square 4×4 singular', tip: 'the range stays at 3', set: { A: ESC.cuad4.replace(/; /g, '\n'), fig: true } },
          { txt: 'Matrix 4×5', tip: 'lots of possibilities to explore', set: { A: ESC.cuatro5.replace(/; /g, '\n'), fig: false } },
          { txt: 'First null element', tip: 'we need to find another non-zero element', set: { A: '0 0 2 1\n1 3 0 0\n2 6 0 0', fig: true } },
          { txt: 'Null matrix', tip: 'rank 0: no non-zero element', set: { A: ESC.nula.replace(/; /g, '\n'), fig: true } },
          { txt: 'With fractions', tip: 'the edges come out accurate', set: { A: ESC.frac.replace(/; /g, '\n'), fig: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
        var RM = cap().rangoMenores(A);
        var n = RM.pasos.length;
        /* Si cambia la matriz, la cuenta de pasos se reinicia. */
        var firma = cap().matTxt(A);
        if (firma !== st.firma) { st.firma = firma; st.paso = Math.min(st.paso, n); }
        var vis = Math.max(1, Math.min(st.paso, n));
        st.paso = vis;

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A), cap().matTex(A));
        h1 += S.kvs([
          'maximum order possible: <b>' + RM.maximo + '</b>',
          'steps of the method: <b>' + n + '</b>',
          'step shown: <b>' + vis + ' of ' + n + '</b>'
        ]);
        h1 += parrafo('With the buttons <b>“Next step”</b>, <b>“Previous step”</b>, <b>“See all ' +
          'steps</b> and <b>“Back to the beginning”</b> the method chain is traversed. Minors are ' +
          'they are always described with rows and columns numbered <b> from 1</b>.');

        var ultimoConMenor = null, q;
        for (q = 0; q < vis; q++) {
          var p = RM.pasos[q];
          if (p.menor) ultimoConMenor = p;
          var cuerpo = '<p>' + p.descripcion + '</p>';
          if (p.tex) cuerpo += '<div class="detc-caja">' + KD(p.tex) + '</div>';
          if (p.menor) {
            cuerpo += '<p class="detc-txt">Minor of order <b>' + p.menor.orden + '</b>: rows <b>' +
              p.menor.filas1.join(', ') + '</b>, columns <b>' + p.menor.cols1.join(', ') + '</b>, value ' +
              K(FT(p.menor.valor)) + '.</p>';
          }
          if (p.probados !== undefined) {
            cuerpo += '<p class="detc-txt">Ornate tested in this step: <b>' + p.probados + '</b>.</p>';
          }
          var clase = p.tipo === 'todosNulos' ? 'detc-paso-dep'
            : (p.tipo === 'inicio' ? 'detc-paso0' : 'detc-paso-ind');
          h1 += S.paso(p.tipo === 'inicio' ? 'inicio' : String(q), cuerpo, clase);
        }
        if (vis < n) {
          h1 += pista('Remains <b>' + (n - vis) + '</b> ' + plural(n - vis, 'paso') +
            '. Press "Next step" to continue the chain.');
        }

        if (v.fig && ultimoConMenor) {
          var mm = ultimoConMenor.menor;
          h1 += figMat(A, {
            titulo: 'The minor of this step, of order ' + mm.orden,
            sub: 'rows ' + mm.filas1.join(', ') + '   ·   columns ' + mm.cols1.join(', ') +
              '   ·   value = ' + nTxt(mm.valor),
            filasSel: mm.filas, colsSel: mm.cols,
            notas: A.a.map(function (_, i) { return mm.filas.indexOf(i) >= 0 ? 'row of the minor' : ''; }),
            pie: ['To pray is to add a row and a column of those that are outside to this box.'],
            label: 'Less than the current step of the edge method',
            cap: 'In red, the minor is not null with which you work. The edges are formed by adding one of ' +
              'rows and one of the columns that are outside.'
          });
        }

        if (vis === n) {
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + RM.rango), 'by the method of the edges');
          if (RM.menorTestigo) {
            h1 += caja('Minor witness, of order ' + RM.menorTestigo.orden,
              cap().detTex(RM.menorTestigo.mat) + ' = ' + FT(RM.menorTestigo.valor) + ' \\ne 0');
            h1 += bien('This minor not void of order ' + RM.menorTestigo.orden + ' with <b>all its edges ' +
              'null</b> is the complete test: the range is exactly ' + RM.rango + '.');
          } else {
            h1 += aviso('There is no non-zero element, so the matrix is null y its rank is 0.');
          }
          h1 += parrafo('Check the other way: staggering by Gauss exits ' +
            K('\\operatorname{rg}(A) = ' + cap().rango(A)) + '. The two methods always coincide.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     6 · Archivo 12 · orlado
     ================================================================== */
  R.orlado = function (node) {
    return S.shell(node, 'What it is to pray a minor',
      '<b>Orlar</b> a minor of order ' + K('h') + ' is to add <b>a row</b> and <b>a Column</b> of the ' +
      'that he had left out, to obtain a minor order ' + K('h+1') + '. If the starting minor is ' +
      'orden ' + K('h') + ' in a matrix ' + K('m \\times n') + ', there is ' + K('(m-h)(n-h)') + ' orlados ' +
      'posibles. ' + EJ_MAT + ' ' + EJ_IDX + ' Write the starting minor and move by his edges with the ' +
      '“Bordered minor I am looking at” box.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'filas', label: 'Rows of starting minor', type: 'text', value: '1 3', ancho: '10rem' },
        { id: 'cols', label: 'Columns of the starting minor', type: 'text', value: '1 2', ancho: '10rem' },
        { id: 'cual', label: 'Orlado I look', type: 'number', min: 1, max: 30, value: 1, ancho: '9rem' },
        chips([
          {
            txt: 'Praying a minor of order 2', tip: 'two possible edges in one 3×4',
            set: { A: ESC.tres4.replace(/; /g, '\n'), filas: '1 3', cols: '1 2', cual: 1 }
          },
          {
            txt: 'Praying an element (order 1)', tip: 'many Ornate Order 2',
            set: { A: ESC.tres4.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          },
          {
            txt: 'All null edges', tip: 'here is the method: rank 1',
            set: { A: ESC.rango1.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          },
          {
            txt: 'A non-zero border between several', tip: 'one is enough to raise order',
            set: { A: ESC.rango3.replace(/; /g, '\n'), filas: '1 2', cols: '1 2', cual: 2 }
          },
          {
            txt: 'Matrix 4×5, minor of order 2', tip: '(4−2)·(5−2) = 6 orlados',
            set: { A: ESC.cuatro5.replace(/; /g, '\n'), filas: '1 2', cols: '1 3', cual: 3 }
          },
          {
            txt: 'Square 4×4, minor of order 3', tip: 'single edge: the whole determinant',
            set: { A: ESC.cuad4.replace(/; /g, '\n'), filas: '1 3 4', cols: '1 2 4', cual: 1 }
          },
          {
            txt: 'With fractions', tip: 'the edges come out accurate',
            set: { A: ESC.frac.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the Matrix', 5, 6);
        var mx = Math.min(A.f, A.c);
        var fil = leeIdx(v.filas, 'filas', A.f, undefined);
        var col = leeIdx(v.cols, 'columnas', A.c, undefined);
        if (fil.length !== col.length) {
          throw Error('A minor is formed with the same number of rows as columns: you have typed ' +
            fil.length + ' ' + plural(fil.length, 'fila') + ' and ' + col.length + ' ' +
            plural(col.length, 'columna') + '. For example, for order 2: rows 1 3 and columns 1 2.');
        }
        var h = fil.length;
        if (h >= mx) {
          throw Error('A minor of order ' + h + ' is already of the highest order possible in a matrix of ' +
            cap().dimTxt(A) + ' (min)' + A.f + ', ' + A.c + ') = ' + mx + '), so you can\'t pray: ' +
            'there are no rows or columns left to add. Choose a minor of lower order than ' + mx + '.');
        }
        var Msub = cap().submatriz(A, fil, col);
        var val = cap().det(Msub);
        var L = cap().orlados(A, fil, col);
        var cuantos = (A.f - h) * (A.c - h);
        var cual = S.entero(v.cual, 1, L.length, 'The number of the border you want to see');
        var el = L[cual - 1];

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A) +
          ' (in a box, the smallest we\'re going to pray for)', cap().matTex(A, { marca: marcas(fil, col) }));
        h1 += caja('Minor starting order ' + h,
          cap().detTex(Msub) + ' = ' + FT(val) + (cero(val) ? '' : ' \\ne 0'));
        if (cero(val)) {
          h1 += aviso('This starting minor <b> is 0</b>. The method of cuttings requires starting from a ' +
            'minor <b>non-zero</b>: if the starting point is zero, let your edges go zero ' +
            'it proves nothing. Choose other rows and columns and look again.');
        } else {
          h1 += bien('The starting minor is non-zero, so ' +
            K('\\operatorname{rg}(A) \\ge ' + h) + '. The question now is whether you can go up to ' + (h + 1) + '.');
        }
        h1 += S.kvs([
          'order of departure: <b>' + h + '</b>',
          'free rows: <b>' + (A.f - h) + '</b>',
          'free columns: <b>' + (A.c - h) + '</b>',
          'orlados posibles (m − h)·(n − h) = <b>' + (A.f - h) + ' · ' + (A.c - h) + ' = ' + cuantos + '</b>'
        ]);
        h1 += parrafo('Each bead is obtained by adding <b>a</b> of the ' + (A.f - h) + ' ' +
          plural(A.f - h, 'free Row', 'free Rows') + ' and <b>a</b> of the ' + (A.c - h) + ' ' +
          plural(A.c - h, 'free Column', 'free Columns') + ', and there is a lower order ' + (h + 1) +
          '. In total there are ' + K('(' + A.f + ' - ' + h + ')(' + A.c + ' - ' + h + ') = ' + cuantos) +
          ', and the applet has them all calculated.');

        h1 += titulo('Bordered minor ' + cual + ' of ' + L.length + 'One by one');
        h1 += parrafo('This row adds the <b> row ' + el.filaNueva1 + '</b> and the <b> column ' +
          el.colNueva1 + '</b>. The smallest order remains ' + el.orden + ' with the rows ' +
          el.filas1.join(', ') + ' and the columns ' + el.cols1.join(', ') + '.');
        h1 += caja('Bordered minor ' + cual, cap().detTex(el.mat) + ' = ' + FT(el.valor));
        h1 += (el.nulo
          ? aviso('This board <b> is worth 0</b>: by itself it does not allow to rise in order. You have to look at the others.')
          : bien('This border is <b>non-zero</b>: it can already be said that ' +
            K('\\operatorname{rg}(A) \\ge ' + el.orden) + ', and the method follows with it as a new minor of ' +
            'partida.'));
        h1 += figMat(A, {
          titulo: 'Add a row and a column',
          sub: 'in red the lowest order ' + h + '   ·   in green the row ' + el.filaNueva1 +
            ' and the column ' + el.colNueva1 + ' that are added',
          filasSel: fil, colsSel: col,
          filasNuevas: [el.filaNueva], colsNuevas: [el.colNueva],
          notas: A.a.map(function (_, i) {
            if (i === el.filaNueva) return 'row to be added';
            return fil.indexOf(i) >= 0 ? 'row of the minor' : '';
          }),
          pie: ['Bordered minor ' + cual + ' of ' + L.length + '   ·   value = ' + nTxt(el.valor),
            'The minor is in order ' + el.orden + '.'],
          label: 'Minor edge: one row and one column are added',
          cap: 'The red box is the smallest starting one; in green, the new row and column. Four o\'clock ' +
            'corners together form the smallest order ' + el.orden + '.'
        });

        h1 += titulo('The ' + L.length + ' blowing edges');
        var nulos = 0;
        var tbl = L.map(function (o, q) {
          if (o.nulo) nulos++;
          return {
            celdas: [
              String(q + 1),
              'row ' + o.filaNueva1 + ' and column ' + o.colNueva1,
              'rows ' + o.filas1.join(', ') + ' · columns ' + o.cols1.join(', '),
              K(FT(o.valor)),
              o.nulo ? S.badge('vale 0', 'no') : S.badge('other than 0', 'si')
            ],
            clase: o.nulo ? 'detc-ko' : 'detc-ok'
          };
        });
        h1 += S.tabla(['Nº', 'What is added', 'Minor of order ' + (h + 1) + ' resultante', 'Value', 'Result'], tbl);
        h1 += figBarras([
          { etq: 'non-Null Ores', valor: L.length - nulos, col: COL.verde },
          { etq: 'null Ores', valor: nulos, col: COL.rojo },
          { etq: 'ornate in total', valor: L.length, col: COL.azul }
        ], {
          titulo: 'How many are there and how many serve?',
          sub: 'it is enough for one to be non-zero',
          pie: ['(m − h)·(n − h) = ' + (A.f - h) + ' · ' + (A.c - h) + ' = ' + cuantos],
          label: 'Null and non-null ear count',
          cap: 'To rise in order, a non-zero edge is enough; to stop, it is necessary <b>all</b> null.'
        });
        if (nulos === L.length) {
          h1 += parrafo('<b>All</b> the edges are worth 0. If the starting minor was non-zero, the method of ' +
            'the edges ends here: ' + K('\\operatorname{rg}(A) = ' + h) + '. There is no need to calculate any ' +
            'another minor of order ' + (h + 1) + 'Not even in the higher order.');
        } else {
          h1 += parrafo('There are <b>' + (L.length - nulos) + '</b> ' +
            plural(L.length - nulos, 'orlado', 'orlados') + ' other than zero. With <b>one</b> enough: yes ' +
            'takes as a new starting minor and re-prays. Therefore, the method does not need to calculate ' +
            'the ' + cap().cuentaMenores(A.f, A.c, h + 1) + ' minors of order ' + (h + 1) +
            ' it has the matrix.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     7 · Archivo 12 · retoRango
     ================================================================== */
  var DIMS = {
    '2x3': [2, 3], '3x3': [3, 3], '3x4': [3, 4], '4x4': [4, 4], '4x5': [4, 5]
  };
  R.retoRango = function (node) {
    var st = {
      semilla: 20260912, txt: null, dim: '3x4',
      aciertos: 0, intentos: 0, corregido: false, verSol: false, ultima: null
    };

    function genera(dim) {
      var d = DIMS[dim] || DIMS['3x4'];
      var az = new Az(st.semilla);
      st.semilla = az.ent(1, 2000000000);
      var f = d[0], c = d[1], A, r, i, j, intentos = 0;
      do {
        A = az.matriz(f, c, -3, 3);
        /* La mitad de las veces se fuerza una dependencia para que el
           rango no sea casi siempre el máximo. */
        if (az.ent(0, 1) === 1 && f >= 2) {
          var k1 = new Frac(az.ent(-2, 2));
          var k2 = new Frac(az.ent(-2, 2));
          for (j = 0; j < c; j++) {
            A.a[f - 1][j] = A.a[0][j].por(k1).mas(A.a[Math.min(1, f - 1)][j].por(k2));
          }
        }
        r = cap().rango(A);
        intentos++;
      } while (r === 0 && intentos < 10);
      st.txt = cap().matTxt(A);
      st.dim = dim;
      st.corregido = false;
      st.verSol = false;
      st.ultima = null;
    }
    genera('3x4');

    return S.shell(node, 'Self-corrected range challenge',
      'The applet proposes a matrix and you write its <b>rank</b>. Press <b>«Check»</b> and correct the ' +
      'instant: if you fail, full reasoning appears by the edge method, step by step. ' +
      'The difficulty is marked by the size of the matrix. The hit counter is kept between challenges. ' +
      'If you want to practice with your own matrices, use the applet of the edge method; the format ' +
      'the usual entry is there: <code>1 2 3 4; 2 4 6 8; 1 0 1 0 </code>.',
      [
        {
          id: 'dim', label: 'Size of the matrix', type: 'select', value: '3x4',
          options: [
            { value: '2x3', label: '2×3 (easy)' },
            { value: '3x3', label: '3×3' },
            { value: '3x4', label: '3×4' },
            { value: '4x4', label: '4×4 (Hard)' },
            { value: '4x5', label: '4×5 (Hard)' }
          ], ancho: '11rem'
        },
        { id: 'resp', label: 'My answer: rg(A) =', type: 'number', min: 0, max: 5, value: '', ancho: '9rem' },
        {
          id: 'corrige', label: 'Check', type: 'button',
          click: function (ctl) {
            var A = cap().parseMat(st.txt);
            var r = cap().rango(A);
            var s = String(ctl.resp && ctl.resp.value !== undefined ? ctl.resp.value : '').trim();
            if (s === '' || !/^\d+$/.test(s)) { st.ultima = { vacia: true }; return; }
            var mio = Number(s);
            st.ultima = { mio: mio, bueno: r, acierto: mio === r };
            if (!st.corregido) {
              st.intentos++;
              if (mio === r) st.aciertos++;
              st.corregido = true;
            }
            if (mio !== r) st.verSol = true;
          }
        },
        {
          id: 'nuevo', label: 'New Challenge', type: 'button',
          click: function (ctl) {
            genera(String(ctl.dim && ctl.dim.value ? ctl.dim.value : st.dim));
            if (ctl.resp) ctl.resp.value = '';
          }
        },
        {
          id: 'ver', label: 'See the solution', type: 'button',
          click: function () { st.verSol = true; }
        },
        {
          id: 'cero', label: 'Restart the counter', type: 'button',
          click: function () { st.aciertos = 0; st.intentos = 0; }
        }
      ],
      safe(function (v, ctl) {
        if (String(v.dim) !== st.dim) {
          genera(String(v.dim));
          if (ctl && ctl.resp) ctl.resp.value = '';
        }
        var A = cap().parseMat(st.txt);
        var RM = cap().rangoMenores(A);
        var rg = RM.rango;

        var h1 = titulo('Challenge: What is the rank of this matrix?');
        h1 += caja('Challenge matrix, of dimension ' + cap().dimTxt(A), cap().matTex(A));
        h1 += parrafo('Type the range in the box <b>«My answer»</b> and press <b>«Check»</b>. ' +
          'Remember the quote: ' + K('\\operatorname{rg}(A) \\le \\min(' + A.f + ', ' + A.c + ') = ' +
            Math.min(A.f, A.c)) + 'So the answer is between 0 and ' + Math.min(A.f, A.c) + '.');
        h1 += S.kvs([
          'size: <b>' + cap().dimTxt(A) + '</b>',
          'aciertos: <b>' + st.aciertos + '</b>',
          'corrected challenges: <b>' + st.intentos + '</b>',
          'porcentaje: <b>' + (st.intentos ? S.nc(100 * st.aciertos / st.intentos, 1) + ' %' : '—') + '</b>'
        ]);

        if (st.ultima && st.ultima.vacia) {
          h1 += aviso('First enter an integer in the box <b>“My answer”</b> (for example ' +
            '<code>2</code>) and press "Check" again.');
        } else if (st.ultima && st.ultima.acierto) {
          h1 += bien('<b>Right!</b> The range is ' + K(String(rg)) + '. Look at the reasoning for ' +
            'it’s to confirm that you’ve come the right way.');
        } else if (st.ultima) {
          h1 += mal('<b>That\'s not right.</b> You have written ' + K(String(st.ultima.mio)) + ' and the range is ' +
            K(String(rg)) + '. ' + (st.ultima.mio > rg
              ? 'You have passed: all the minors of order ' + (rg + 1) + ' are null, so the range is not ' +
                'you can get to ' + st.ultima.mio + '.'
              : 'You have fallen short: there is a minor of order ' + rg + ' non-zero, and that already forces ' +
                'the range is at least ' + rg + '.'));
        } else {
          h1 += pista('Start with a non-zero element and move: it’s faster than calculating ' +
            'less than crazy. And if the matrix has one row that is a combination of the others, the rank ' +
            'down for sure.');
        }

        if (st.verSol) {
          h1 += titulo('Complete reasoning by the edge method');
          RM.pasos.forEach(function (p, q) {
            var cuerpo = '<p>' + p.descripcion + '</p>' +
              (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : '');
            if (p.menor) {
              cuerpo += '<p class="detc-txt">Rows <b>' + p.menor.filas1.join(', ') + '</b>, columns <b>' +
                p.menor.cols1.join(', ') + '</b>, value ' + K(FT(p.menor.valor)) + '.</p>';
            }
            h1 += S.paso(p.tipo === 'inicio' ? 'inicio' : String(q), cuerpo,
              p.tipo === 'todosNulos' ? 'detc-paso-dep' : '');
          });
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + rg), 'challenge solution');
          if (RM.menorTestigo) {
            h1 += caja('Minor witness', cap().detTex(RM.menorTestigo.mat) + ' = ' +
              FT(RM.menorTestigo.valor) + ' \\ne 0');
            h1 += figMat(A, {
              titulo: 'The Little Witness of the Challenge',
              sub: 'orden ' + RM.menorTestigo.orden + '   ·   value = ' + nTxt(RM.menorTestigo.valor),
              filasSel: RM.menorTestigo.filas, colsSel: RM.menorTestigo.cols,
              pie: ['rg(A) = ' + rg],
              label: 'Minor witness of the challenge',
              cap: 'A non-zero minor of that order with all his null edges closes the demonstration.'
            });
          } else {
            h1 += aviso('The challenge matrix is the null matrix: its rank is 0.');
          }
          h1 += parrafo('Check by Gauss: ' + K('\\operatorname{rg}(A) = ' + cap().rango(A)) +
            '. Press <b>“New challenge”</b> for another matrix; you can raise the difficulty by changing the size.');
        } else {
          h1 += pista('When you want to give up, tap <b>“See the solution”</b>: reasoning will appear ' +
            'whole by the edges. Note: This does not count as correct.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     8 · Archivo 13 · rangoParam
     ================================================================== */
  R.rangoParam = function (node) {
    return S.shell(node, 'Rank of an matrix with a parameter',
      'When the matrix carries a parameter, the rank may change depending on the value it takes. The plan is ' +
      'always the same: the lowest order is calculated based on ' + K('k') + ', resolves ' +
      K('\\det = 0') + ', and the values of ' + K('k') + ' what comes out are the <b>critical Values</b>; in each ' +
      'one is recalculated, and for the other values the <b>general Case</b>. ' + EJ_PAR + ' ' +
      'The slider substitutes ' + K('k') + ' by a specific number to see it.',
      [
        {
          id: 'P', label: 'Matrix with parameter (one row per line)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Letra of the parameter', type: 'text', value: 'k', ancho: '8rem' },
        { id: 'kv', label: 'Value of k to test', type: 'range', min: -4, max: 4, step: 0.5, value: 2, ancho: '13rem' },
        { id: 'pasos', label: 'See the steps of the discussion', type: 'check', value: true },
        chips([
          { txt: 'Classic 3×3 · k = 1', tip: 'a single critical value', set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', kv: 2, pasos: true } },
          { txt: 'Order 2 · two critical values', tip: 'k² − 1 = 0', set: { P: ESC_P.dos.replace(/; /g, '\n'), letra: 'k', kv: 1, pasos: true } },
          { txt: 'Linear determinant in k', tip: 'a single critical value', set: { P: ESC_P.lineal.replace(/; /g, '\n'), letra: 'k', kv: 4, pasos: true } },
          { txt: 'Matrix 3×3 with two cases', tip: 'the low range in different ways', set: { P: ESC_P.rect.replace(/; /g, '\n'), letra: 'k', kv: 3, pasos: true } },
          { txt: 'Matrix 3×4 (non-square)', tip: 'the range is studied with minors of order 3', set: { P: ESC_P.tresCuatro.replace(/; /g, '\n'), letra: 'k', kv: 2, pasos: false } },
          { txt: 'No critical values', tip: 'k² + 1 never cancels', set: { P: ESC_P.sinRaiz.replace(/; /g, '\n'), letra: 'k', kv: 0, pasos: true } },
          { txt: 'Other letter: m', tip: 'the parameter does not have to be called k', set: { P: '1 1 1\n1 m 1\n1 1 m', letra: 'm', kv: 3, pasos: true } }
        ])
      ],
      safe(function (v) {
        var letra = leeLetra(v.letra);
        var s = String(v.P || '').trim();
        if (s === '') {
          throw Error('Write the matrix with parameter by rows. For example: 1 1 1; 1 k 1; 1 1 k.');
        }
        var MP;
        try {
          MP = cap().matParamDe(s, letra);
        } catch (e) {
          throw Error(e.message + ' Remember the format: 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra +
            '. Valen ' + letra + '-1, 2' + letra + '+3 y ' + letra + '^2, but not 1/' + letra + '.');
        }
        if (MP.f > 5 || MP.c > 6) {
          throw Error('This applet works with matrices of up to 5 rows and 6 columns, and you\'ve written one of ' +
            MP.f + '×' + MP.c + '.');
        }
        var E = cap().rangoParamEstudio(MP, letra);
        var kv = FR(String(v.kv));
        var Ak = cap().evalParam(MP, kv);
        var RMk = cap().rangoMenores(Ak);
        var rk = RMk.rango;

        var h1 = caja('Matrix with parameter, of dimension ' + MP.f + '×' + MP.c, E.matTex);
        h1 += S.kvs([
          'parameter: <b>' + letra + '</b>',
          'dimension: <b>' + MP.f + '×' + MP.c + '</b>',
          'maximum order of a minor: <b>' + E.maximo + '</b>',
          'rank in the general case: <b>' + E.generico + '</b>'
        ]);

        /* --- el determinante como polinomio, si es cuadrada --- */
        if (MP.f === MP.c) {
          var D = cap().detParam(MP, letra);
          h1 += titulo('Step 1 · the determinant is a polynomial in ' + letra);
          h1 += caja('Determinant', '\\det(A) = ' + D.polTex);
          if (D.factorTex && D.factorTex !== D.polTex) {
            h1 += caja('Factoring', '\\det(A) = ' + D.factorTex);
          }
          h1 += parrafo('The determinant of a matrix whose inputs are polynomials in ' + K(letra) +
            ' it is another polynomial in ' + K(letra) + ', here in grade ' + K(String(D.grado)) + '. Its roots ' +
            'are the only parameter values that can lower the range.');
          h1 += titulo('Step 2 · resolves det(A) = 0');
          h1 += caja('Equation', D.polTex + ' = 0');
          if (D.siempreNulo) {
            h1 += aviso('The determinant is <b>identically null</b>: 0 for any value of ' +
              K(letra) + '. The range never reaches the maximum and must be studied with minors of minor order.');
          } else if (!D.raices.length) {
            h1 += parrafo('The equation <b> has no rational solutions</b>: the determinant is not nullified ' +
              'for no (rational) value of ' + K(letra) + 'So the range is always the maximum, ' +
              K('\\operatorname{rg}(A) = ' + E.generico) + ', and there are no cases to discuss.');
          } else {
            h1 += S.tabla(['Solution of det(A) = 0', 'Multiplication', 'Rank at that value'],
              D.raices.map(function (r) {
                return [K(letra + ' = ' + FT(r.valor)), String(r.mult), K(String(r.rango))];
              }));
          }
          if (D.cuadratica && D.cuadratica.tex) {
            h1 += caja('Solving the Second Degree Equation', D.cuadratica.tex);
          }
        } else {
          h1 += titulo('Step 1 · the matrix is not square: lower order ' + E.maximo);
          h1 += parrafo('A matrix of ' + MP.f + '×' + MP.c + ' <b>it has no determinant</b>. What I know ' +
            'study is your minor order ' + K(String(E.maximo)) + 'If any is other than zero, ' +
            'the range is ' + K(String(E.maximo)) + '; and if all are nullified for a certain value of ' + K(letra) +
            'We need to get down in order. The applet has already done that study for all critical values.');
        }

        if (v.pasos) {
          h1 += titulo('The discussion, step by step');
          E.pasos.forEach(function (p, q) {
            h1 += S.paso(q === 0 ? 'inicio' : String(q),
              '<p>' + p.descripcion + '</p>' + (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : ''),
              q === 0 ? 'detc-paso0' : '');
          });
        }

        h1 += titulo('Step 3 · the case by case range');
        h1 += S.tabla(['Case', 'Range', 'Why'], E.tabla.map(function (t) {
          return { celdas: [K(t.condicion), K(String(t.rango)), t.explicacion] };
        }));
        h1 += S.resultado(K('\\operatorname{rg}(A) = ' + E.generico),
          'rank Yes ' + (E.criticos.length ? letra + ' this is not one of the critical values' : 'for any ' + letra));

        h1 += figRecta(E.criticos, E.generico, letra, kv);

        h1 += titulo('Check it out by substituting ' + letra);
        h1 += parrafo('The slider goes from ' + K('-4') + ' to ' + K('4') + ' in the middle, so you can ' +
          'fall right into a critical value or between two. Now it\'s worth ' + K(letra + ' = ' + FT(kv)) + '.');
        h1 += caja('Matrix for ' + letra + ' = ' + nTxt(kv), cap().matTex(Ak));
        h1 += S.resultado(K('\\operatorname{rg}(A) = ' + rk), 'rank for ' + letra + ' = ' + nTxt(kv));
        var esCritico = E.criticos.some(function (c) { return igF(c.valor, kv); });
        if (esCritico) {
          h1 += aviso('You\'re right on one <b>critical value</b>! To ' + K(letra + ' = ' + FT(kv)) +
            ' the low range of ' + K(String(E.generico)) + ' to ' + K(String(rk)) + 'Some line has been ' +
            'linear combination of the others. Move the slider a bit and the range goes up again.');
        } else if (rk === E.generico) {
          h1 += bien('To ' + K(letra + ' = ' + FT(kv)) + ' we are in the <b> general case </b>: the range ' +
            'vale ' + K(String(E.generico)) + '. Try putting the slider at a critical value to view ' +
            'the jump.');
        } else {
          h1 += aviso('To ' + K(letra + ' = ' + FT(kv)) + ' the range is ' + K(String(rk)) +
            ', other than generic ' + K(String(E.generico)) + '.');
        }
        if (RMk.menorTestigo) {
          h1 += figMat(Ak, {
            titulo: 'The matrix with ' + letra + ' = ' + nTxt(kv) + ' and his minor witness',
            sub: 'rank = ' + rk + '   ·   minor witness of order ' + RMk.menorTestigo.orden,
            filasSel: RMk.menorTestigo.filas, colsSel: RMk.menorTestigo.cols,
            pie: ['Substituting the parameter leaves a current matrix, and its rank is calculated as usual.'],
            label: 'Matrix with the parameter substituted and its smallest witness',
            cap: 'The smallest witness changes according to the value of the parameter: that is exactly what makes it ' +
              'the range jumps.'
          });
        }

        if (E.criticos.length) {
          h1 += titulo('What exactly happens at each critical value');
          E.criticos.forEach(function (c) {
            var cont = caja('Matrix for ' + letra + ' = ' + nTxt(c.valor), cap().matTex(c.matriz));
            cont += '<p class="detc-txt">' + c.descripcion + '</p>';
            cont += S.kvs(['rank: <b>' + c.rango + '</b>', 'generic rank: <b>' + E.generico + '</b>',
              'baja <b>' + (E.generico - c.rango) + '</b>']);
            if (c.estudio && c.estudio.menorTestigo) {
              cont += caja('Minor witness for ' + letra + ' = ' + nTxt(c.valor),
                cap().detTex(c.estudio.menorTestigo.mat) + ' = ' +
                FT(c.estudio.menorTestigo.valor) + ' \\ne 0');
            }
            h1 += '<div class="det-caso"><div class="det-caso-tit">' + letra + ' = ' + nTxt(c.valor) +
              '</div>' + cont + '</div>';
          });
        }
        h1 += parrafo('<b>How to write this on an exam.</b> First, the case with the minor ' +
          'higher order in terms of ' + K(letra) + '. Then the equation that annuls it y its solutions: ' +
          'critical values. And finally, every critical value substituted and its range recalculated. The ' +
          'the answer is given <b> by cases </b> and always <b> justified </b>.');
        return h1;
      }));
  };

  /* ==================================================================
     9 · Archivo 13 · discuteParam
     ================================================================== */
  R.discuteParam = function (node) {
    return S.shell(node, 'Guided Rank Discussion with Parameter',
      'Here you decide. For the matrix with parameter that appears below you have to make four decisions: ' +
      '<b>what a minor order</b> look first, <b>what is the range in the general case</b>, <b>what Values ' +
      'critics</b> solve the equation, and <b>what Range</b> it remains in each of them. Write your ' +
      'answers and the applet validates or corrects each one separately. ' + EJ_PAR + ' Critical values are ' +
      'are written separated by spaces (<code>1 -1</code>, and if there are none, <code>none</code>); ' +
      'they are in the same order (<code>2 1</code>).',
      [
        {
          id: 'P', label: 'Matrix with parameter (one row per line)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Letra of the parameter', type: 'text', value: 'k', ancho: '8rem' },
        { id: 'orden', label: '1) Order of the child I look at first', type: 'number', min: 1, max: 6, value: 3, ancho: '11rem' },
        { id: 'rgen', label: '2) Range in the general case', type: 'number', min: 0, max: 6, value: 3, ancho: '11rem' },
        { id: 'raices', label: '3) Critical values of k', type: 'text', value: '1', ancho: '11rem' },
        { id: 'rangos', label: '4) Range at each critical value', type: 'text', value: '1', ancho: '11rem' },
        { id: 'final', label: 'See the written discussion', type: 'check', value: true },
        chips([
          {
            txt: 'Classic 3×3 (well solved)', tip: 'a critical value, k = 1',
            set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          },
          {
            txt: 'Classic 3×3 (with a typical flaw)', tip: 'forgetting to recalculate the range at the root',
            set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '2', final: true }
          },
          {
            txt: 'Order 2, two roots', tip: 'k² − 1 = 0 → k = 1 y k = −1',
            set: { P: ESC_P.dos.replace(/; /g, '\n'), letra: 'k', orden: 2, rgen: 2, raices: '1 -1', rangos: '1 1', final: true }
          },
          {
            txt: 'Failure: look at a minor order 1', tip: 'you have to start with the highest order',
            set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 1, rgen: 3, raices: '1', rangos: '1', final: false }
          },
          {
            txt: 'Matrix 3×4 (non-square)', tip: 'no Determinant: Minors of order 3',
            set: { P: ESC_P.tresCuatro.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '2', final: true }
          },
          {
            txt: 'No critical values', tip: 'the correct answer is “None.”',
            set: { P: ESC_P.sinRaiz.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: 'ninguno', rangos: '', final: true }
          },
          {
            txt: 'Other letter: m', tip: 'the discussion is identical',
            set: { P: '1 1 1\n1 m 1\n1 1 m', letra: 'm', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          }
        ])
      ],
      safe(function (v) {
        var letra = leeLetra(v.letra);
        var s = String(v.P || '').trim();
        if (s === '') {
          throw Error('Write the matrix with parameter by rows. For example: 1 1 1; 1 k 1; 1 1 k.');
        }
        var MP;
        try {
          MP = cap().matParamDe(s, letra);
        } catch (e) {
          throw Error(e.message + ' Remember the format: 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra + '.');
        }
        if (MP.f > 5 || MP.c > 6) {
          throw Error('This applet works with matrices of up to 5 rows and 6 columns, and you\'ve written one of ' +
            MP.f + '×' + MP.c + '.');
        }
        var E = cap().rangoParamEstudio(MP, letra);
        var mx = E.maximo;
        var ordEl = S.entero(v.orden, 1, 6, 'The order of the child you look at first');
        var rgenEl = S.entero(v.rgen, 0, 6, 'The range in the general case');
        var raicesEl = leeListaFrac(v.raices, 'critical Values');
        var rangosEl = leeListaEnt(v.rangos, 'the ranks of each critical value', mx);
        var aciertos = 0, deTotal = 4;

        var h1 = caja('Matrix with parameter, of dimension ' + MP.f + '×' + MP.c, E.matTex);
        h1 += parrafo('Remember the plan for a discussion: <b>(1)</b> look at the lowest of the highest order ' +
          'possible, <b>(2)</b> give the rank of the general case, <b>(3)</b> solve the equation that nullifies that ' +
          'to find the critical values and <b>(4)</b> substitute each critical value and recalculate. ' +
          'Let\'s go one by one.');

        /* --- decisión 1: el orden del menor --- */
        h1 += titulo('Decision 1 · Which minor should be looked at first?');
        if (ordEl === mx) {
          aciertos++;
          h1 += bien('<b>Right.</b> The highest possible order is ' +
            K('\\min(' + MP.f + ', ' + MP.c + ') = ' + mx) + 'And that\'s where it starts: if that child doesn\'t ' +
            'annul, the range is already maximum and there is nothing else to discuss.');
        } else if (ordEl > mx) {
          h1 += mal('<b>It can\'t be.</b> In an matrix of ' + MP.f + '×' + MP.c + ' there are no minors of order ' +
            ordEl + 'The highest possible order is ' + K('\\min(' + MP.f + ', ' + MP.c + ') = ' + mx) +
            'Because there aren\'t enough ' + (MP.f < MP.c ? 'filas' : 'columns') + ' what to choose.');
        } else {
          h1 += mal('<b>You can, but it’s not the way.</b> Start with a minor order ' + ordEl +
            ' it is forced to rise after order in order. What is effective is to look first at the highest order, ' +
            K(String(mx)) + ': if that minor is not annulled, the rank is maximum and the discussion ends in a ' +
            'i just pass.');
        }
        if (MP.f === MP.c) {
          var D = cap().detParam(MP, letra);
          h1 += caja('The Minor of Order ' + mx + ' it is the determinant', '\\det(A) = ' + D.polTex);
          if (D.factorTex && D.factorTex !== D.polTex) {
            h1 += caja('Factoring', '\\det(A) = ' + D.factorTex);
          }
        } else {
          h1 += parrafo('This is not a square matrix, so <b> it has no determinant </b>: the smallest of order ' +
            K(String(mx)) + ' is chosen by removing ' + (MP.c > MP.f ? 'columns' : 'filas') + '.');
        }

        /* --- decisión 2: rango genérico --- */
        h1 += titulo('Decision 2 · the rank in the general case');
        if (rgenEl === E.generico) {
          aciertos++;
          h1 += bien('<b>Right.</b> For any value of ' + K(letra) + ' (None of the ' +
            'the range is ' + K(String(E.generico)) + '.');
        } else {
          h1 += mal('<b>No.</b> You have written ' + K(String(rgenEl)) + ' and the generic range is ' +
            K(String(E.generico)) + '. ' + (rgenEl > mx
              ? 'In addition, the range cannot exceed min(' + MP.f + ', ' + MP.c + ') = ' + mx + '.'
              : 'Substitute any value that is not critical and check it.'));
        }

        /* --- decisión 3: valores críticos --- */
        h1 += titulo('Decision 3 · critical values');
        var buenas = E.criticos.map(function (c) { return c.valor; });
        var faltan = buenas.filter(function (b) {
          return !raicesEl.some(function (r) { return igF(r, b); });
        });
        var sobran = raicesEl.filter(function (r) {
          return !buenas.some(function (b) { return igF(b, r); });
        });
        if (!faltan.length && !sobran.length) {
          aciertos++;
          h1 += bien('<b>Right.</b> ' + (buenas.length
            ? 'Critical values are ' + buenas.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' and ') +
              ', and they are exactly the ones that cancel the lowest order ' + mx + '.'
            : 'There is no critical value: the lowest order ' + mx + ' does not cancel for any value of ' +
              letra + 'So the range is always ' + E.generico + '.'));
        } else {
          var m3 = '<b>Not yet.</b> ';
          if (faltan.length) {
            m3 += 'Te ' + plural(faltan.length, 'falta', 'faltan') + ' ' +
              faltan.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' and ') + '. ';
          }
          if (sobran.length) {
            m3 += 'Instead, ' + sobran.map(function (r) { return K(letra + ' = ' + FT(r)); }).join(' and ') +
              ' ' + plural(sobran.length, 'it is not a critical value', 'are not critical values') +
              ': there is the lowest order ' + mx + ' does not cancel. ';
          }
          m3 += 'The critical values are exactly the solutions of the equation that overrides the lesser of ' +
            'higher order' + (buenas.length
              ? 'and in this matrix are ' + buenas.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' and ') + '.'
              : 'and in this matrix that equation has no real solution.');
          h1 += mal(m3);
        }
        if (E.criticos.length) {
          h1 += S.tabla(['Critical value', 'Substitute Matrix', 'Range'],
            E.criticos.map(function (c) {
              return [K(letra + ' = ' + FT(c.valor)), K(cap().matTex(c.matriz)), K(String(c.rango))];
            }));
        }

        /* --- decisión 4: el rango en cada valor crítico --- */
        h1 += titulo('Decision 4 · the range at each critical value');
        if (!buenas.length) {
          if (!rangosEl.length) {
            aciertos++;
            h1 += bien('<b>Right.</b> Since there are no critical values, there is no range to recalculate: ' +
              'the box is left empty.');
          } else {
            h1 += mal('<b>No.</b> There are no critical values here, so there is no need to give any range apart: ' +
              'leave that box empty.');
          }
        } else if (rangosEl.length !== buenas.length) {
          h1 += mal('<b>Missing data.</b> There is ' + buenas.length + ' ' +
            plural(buenas.length, 'critical value', 'critical Values') + ' and you have written ' + rangosEl.length +
            ' ' + plural(rangosEl.length, 'rango', 'rangos') + '. Write a range for each critical value, ' +
            'in the same order that you put them up.');
        } else {
          var falladas = [];
          buenas.forEach(function (b, q) {
            /* Se compara con el rango del valor crítico correspondiente,
               emparejando por el valor escrito por el alumno, no por la
               posición, si la lista del alumno era correcta. */
            var pos = -1, w;
            if (raicesEl.length === buenas.length) {
              for (w = 0; w < raicesEl.length; w++) {
                if (igF(raicesEl[w], b)) { pos = w; break; }
              }
            }
            var puesto = (pos >= 0) ? rangosEl[pos] : rangosEl[q];
            if (puesto !== E.criticos[q].rango) falladas.push({ val: b, puesto: puesto, bueno: E.criticos[q].rango });
          });
          if (!falladas.length) {
            aciertos++;
            h1 += bien('<b>Right.</b> ' + E.criticos.map(function (c) {
              return 'for ' + K(letra + ' = ' + FT(c.valor)) + ' the range is ' + K(String(c.rango));
            }).join(', y ') + '.');
          } else {
            h1 += mal('<b>Almost.</b> ' + falladas.map(function (x) {
              return 'for ' + K(letra + ' = ' + FT(x.val)) + ' you have put ' + K(String(x.puesto)) +
                ' and the range is ' + K(String(x.bueno));
            }).join('; ') + '. Substitute the value in the matrix and recalculate the rank of that matrix ' +
              'numerical: this is the most common error, to assume the generic range as good.');
          }
        }

        /* --- marcador --- */
        h1 += titulo('Marker of this discussion');
        h1 += S.resultado(K(aciertos + '/' + deTotal), 'the right decisions');
        h1 += S.kvs([
          'order of the Minor: <b>' + (ordEl === mx ? 'correct' : 'revisar') + '</b>',
          'generic rank: <b>' + (rgenEl === E.generico ? 'correct' : 'revisar') + '</b>',
          'critical Values: <b>' + (!faltan.length && !sobran.length ? 'correct' : 'revisar') + '</b>',
          'rank in each: <b>' + (aciertos === deTotal || (aciertos === 3 && !(ordEl === mx && rgenEl === E.generico && !faltan.length && !sobran.length)) ? 'revisar' : 'correct') + '</b>'
        ]);
        h1 += (aciertos === deTotal
          ? bien('Complete and correct discussion: ' + S.badge('4/4', 'ok') + ' You can copy it just like you did on the exam.')
          : aviso('Correct what is indicated and press “Calculate” again: the warnings are redone integers each time, ' +
              'they do not accumulate.'));

        h1 += figRecta(E.criticos, E.generico, letra, null);

        /* --- la discusión redactada --- */
        if (v.final) {
          h1 += titulo('This is how the discussion is written in an exam');
          var red = '';
          red += '<p class="detc-txt"><b>1) The approach.</b> The matrix is of ' + MP.f + '×' + MP.c +
            ', luego ' + K('\\operatorname{rg}(A) \\le \\min(' + MP.f + ', ' + MP.c + ') = ' + mx) +
            '. We study a minor of order first ' + mx + '.</p>';
          if (MP.f === MP.c) {
            var D2 = cap().detParam(MP, letra);
            red += '<div class="detc-caja">' + KD('\\det(A) = ' + D2.polTex +
              (D2.factorTex && D2.factorTex !== D2.polTex ? ' = ' + D2.factorTex : '')) + '</div>';
            red += '<p class="detc-txt"><b>2) The equation.</b> ' + K('\\det(A) = 0') +
              (E.criticos.length
                ? ' he is for ' + plural(E.criticos.length, 'solution', 'soluciones') + ' ' +
                  E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' and ') + '.'
                : ' there is no solution, so the determinant is never annulled.') + '</p>';
          } else {
            red += '<p class="detc-txt"><b>2) The equation.</b> Since the matrix is not square, they cancel at the same time ' +
              'all Minors of Order ' + mx + ' precisely when ' +
              (E.criticos.length
                ? E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' or ') + '.'
                : 'never: there is always something other than zero.') + '</p>';
          }
          red += '<p class="detc-txt"><b>(3) General case.</b> If ' + K(E.condicionGeneral || letra + ' \\in \\mathbb{R}') +
            ', there is a minor order ' + mx + ' other than zero and therefore ' +
            K('\\operatorname{rg}(A) = ' + E.generico) + '.</p>';
          if (E.criticos.length) {
            red += '<p class="detc-txt"><b>4) Particular cases.</b></p>';
            E.criticos.forEach(function (c) {
              red += '<p class="detc-txt">To ' + K(letra + ' = ' + FT(c.valor)) + ' the matrix remains ' +
                K(cap().matTex(c.matriz)) + 'whose range is ' + K(String(c.rango)) + '. ' +
                S.esc(String(c.descripcion || '')) + '</p>';
            });
          }
          red += '<p class="detc-txt"><b>Answer.</b></p>';
          red += S.tabla(['Case', 'Range'], E.tabla.map(function (t) {
            return [K(t.condicion), K('\\operatorname{rg}(A) = ' + t.rango)];
          }));
          h1 += '<div class="detc-caja dete-redaccion">' + red + '</div>';
          h1 += pista('Look at the order: first the general case and then the particulars. I never know ' +
            'he says, “The rank is ' + E.generico + '» to dry: always <b>by cases</b> and with the reason ' +
            'in front of you (how minor is not annulled).');
        }
        return h1;
      }));
  };

  /* ==================================================================
     Fin del módulo E
     ================================================================== */
  window.DET.extraE = true;
  if (S.monta) S.monta();
}());
