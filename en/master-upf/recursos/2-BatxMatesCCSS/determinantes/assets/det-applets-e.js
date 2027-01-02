/* =====================================================================
   det-applets-e.js · Módulo E del Tema 2 “Determinantes”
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
                    es “todas las filas menos una y todas las columnas
                    menos una”, el applet avisa de que ese menor es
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
      paréntesis: “+ (−3)”, nunca “+ −3”.
   6. Ninguna entrada mala rompe la página: todo el cómputo va envuelto
      en safe(), que convierte cualquier Error en un aviso en castellano
      dentro del applet, y los avisos no se acumulan porque la salida se
      reconstruye entera en cada recálculo.
   7. El título lo pone DET.shell como “Applet · <titulo>”: los applets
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
      throw Error('The matrix algebra layer (det-applets-alg.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
    }
    if (!S.menoresDeOrden || !S.rangoMenores || !S.rangoParamEstudio) {
      throw Error('The determinant layer (det-applets-det.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
    }
    return S;
  }

  function FR(v) { return cap().fracDe(v); }
  function FT(f) { return cap().fracTex(f, true); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) {
    if (a.irracional || b.irracional) return Math.abs(a.val() - b.val()) < 0.006;
    return a.cmp(b) === 0;
  }
  function numF(f) { return f.irracional ? f.val() : Number(f.n) / Number(f.d); }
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
  function lista1(arr) {                                /* “1, 3” en base 1 */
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
        var m = (e && e.message) ? e.message : 'I could not do the calculation with this data.';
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
  var EJ_MAT = 'Write the matrix by rows, with elements separated by spaces and rows ' +
    'separated by “;” or by a line break. Copyable example: <code>1 2 3 4; 2 4 6 8; 1 0 1 0</code>. ' +
    'Integers (<code>-2</code>), decimals (<code>0.5</code>) and fractions (<code>1/2</code>) are accepted.';
  var EJ_IDX = 'Rows and columns are numbered <b>from 1</b>: to take the first and third, write ' +
    '<code>1 3</code>.';
  var EJ_PAR = 'A matrix <b>with a parameter</b> is written the same way, using the letter <code>k</code> in the ' +
    'entries that contain it. Copyable example: <code>1 1 1; 1 k 1; 1 1 k</code>. Also valid are ' +
    '<code>k-1</code>, <code>2k+3</code> and <code>k^2</code>; what is not valid is the parameter in a ' +
    'denominator (<code>1/k</code>) or two different parameters.';

  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'the matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' by rows, separating the elements with spaces and the rows ' +
        'with “;” or with a line break. For example: 1 2 3 4; 2 4 6 8; 1 0 1 0.');
    }
    var A = cap().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('This applet works with a maximum of ' + maxF + ' rows and you have written ' + A.f +
        '. Remove some rows: everything will look large and the calculations will still be instant.');
    }
    if (maxC && A.c > maxC) {
      throw Error('This applet works with a maximum of ' + maxC + ' columns and you have written ' + A.c +
        '. Remove some columns so that the matrix is easy to read on screen.');
    }
    return A;
  }

  /* Lista de índices escrita por el alumno en BASE 1 -> array base 0. */
  function leeIdx(txtIn, quees, tope, cuantos) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write which ' + quees + ' you take, numbered from 1 and separated by spaces. ' +
        'For example: 1 3.');
    }
    var tk = s.split(/[\s;,]+/).filter(function (t) { return t !== ''; });
    var out = [], vistos = {}, i;
    for (i = 0; i < tk.length; i++) {
      if (!/^\d+$/.test(tk[i])) {
        throw Error('I don\'t understand “' + tk[i] + '” as the number of a ' + quees.replace(/s$/, '') +
          '. Write positive integers separated by spaces, for example 1 3.');
      }
      var x = Number(tk[i]);
      if (x < 1 || x > tope) {
        throw Error('This matrix has only ' + tope + ' ' + quees + ', numbered from 1 to ' + tope +
          ', and you have written ' + x + '.');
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
        ' exactly, and you\'ve written ' + out.length + '. For example, for order 2: 1 3.');
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  /* Lista de números exactos (valores del parámetro propuestos). */
  function leeListaFrac(txtIn, etiqueta) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '' || /^(none|ninguno|ninguna|no hay|nada|-)$/i.test(s)) return [];
    var tk = s.split(/[\s;]+/).filter(function (t) { return t !== ''; });
    return tk.map(function (t) {
      var u = t.replace(/[−–—]/g, '-');
      if (!/^[+-]?\d+(?:[.,]\d+)?(?:\/\d+)?$/.test(u)) {
        throw Error('I don\'t understand “' + t + '” in ' + etiqueta + '. Write integers (−1), decimals with ' +
          'a decimal point (0.5) or fractions (3/2), separated by spaces. If there are none, write “none”.');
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
        throw Error('I don\'t understand “' + t + '” in ' + etiqueta + '. A rank is an integer greater than or ' +
          'equal to 0: write for example 2 1.');
      }
      var x = Number(t);
      if (x > tope) {
        throw Error('The rank of this matrix cannot exceed ' + tope + ', and you have written ' + x + '.');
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
     variable: la “i” ocupa la mitad que la “m”). Está calibrada contra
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
    return S.svgWrap(bg + b, W, H, o.label || 'Matrix with a highlighted minor', o.cap || '');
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
       escrita en x0 + w + 20 sin medirla: en las barras largas (“15
       menores del orden más alto”) el texto se salía del viewBox y se
       leía “15 menores d”. Ahora el carril izquierdo se ajusta al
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
    return S.svgWrap(bg + b, W, H, o.label || 'Comparison bars', o.cap || '');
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
    var b = S.txt(W / 2, 58, 'Cases for the parameter ' + letra + ' and rank in each one',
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
      b += S.txt(x, y + 62, 'rank = ' + generico, { size: 21, weight: 'bold', fill: COL.verde });
    });
    for (i = 0; i < n; i++) {
      b += S.line(pos[i], y - 40, pos[i], y + 22, COL.rojo, 2.6, '6 5');
      b += S.circle(pos[i], y, 11, COL.rojo, '#ffffff', 3);
      b += S.txt(pos[i], y - 56, letra + ' = ' + nTxt(criticos[i].valor),
        { size: 21, weight: 'bold', fill: COL.rojo });
      b += S.txt(pos[i], y - 96, 'rank = ' + criticos[i].rango,
        { size: 21, weight: 'bold', fill: COL.rojo });
    }
    if (!n) {
      b += S.txt(W / 2, y - 70, 'there is no critical value: the rank is the same for every ' + letra,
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
      b += S.txt(xk, y + 166, 'current ' + letra + ' = ' + nTxt(kv),
        { size: 21, weight: 'bold', fill: COL.morado });
    }
    var H = S.altoDibujado(b) + 24;
    var bg = S.rect(2, 2, W - 4, H - 4, '#ffffff', '#e3e9ef', { r: 12, sw: 2 });
    return S.svgWrap(bg + b, W, H, 'Number line for the parameter ' + letra,
      'The red dots are the critical values: there the rank drops. Between them the rank is the generic one.');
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
      var num = muestra.map(function (_, k) { return k + 1; });
      /* el menor no nulo debe verse aunque caiga más allá del tope */
      if (idx >= muestra.length) {
        muestra = L.slice(0, tope - 1).concat([L[idx]]);
        num = num.slice(0, tope - 1).concat([idx + 1]);
      }
      niveles.push({
        num: num,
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
    dosTres: '1 -1 2; 2 -2 4',
    ejemplo1: '1 2 -1 3; 2 4 1 0; 3 6 0 3',
    ejemplo2: '1 0 2 1; 2 1 3 0; 0 1 -1 -2; 1 1 1 1'
  };
  var ESC_P = {
    clasico: '1 1 1; 1 k 1; 1 1 k',
    dos: 'k 1; 1 k',
    rect: 'k 1 1; 1 k 1; 1 1 k',
    tresCuatro: '1 1 1 1; 1 k 1 1; 1 1 k 1',
    lineal: '1 2; 2 k',
    sinRaiz: '1 0 0; 0 1 0; 0 0 k^2+1'
  };

  /* ==================================================================
     1 · Archivo 10 · menorGeneral
     ================================================================== */
  R.menorGeneral = function (node) {
    return S.shell(node, 'Minor of order h of a matrix',
      'A <b>minor of order h</b> of a matrix is the determinant of the square submatrix that remains when you ' +
      'choose any <b>h rows</b> and <b>h columns</b>. The starting matrix <b>does not have to be ' +
      'square</b>: the only thing that has to be square is what you choose. ' + EJ_MAT + ' ' + EJ_IDX +
      ' Choose the order ' + K('h') + ' and write which rows and which columns you take: the figure highlights the ' +
      'submatrix inside the full matrix, and below it that minor appears with its value.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'h', label: 'Order h of the minor', type: 'number', min: 1, max: 5, value: 2, ancho: '9rem' },
        { id: 'filas', label: 'Rows I take', type: 'text', value: '1 3', ancho: '10rem' },
        { id: 'cols', label: 'Columns I take', type: 'text', value: '1 2', ancho: '10rem' },
        { id: 'todos', label: 'See the list of all the minors of that order', type: 'check', value: false },
        chips([
          {
            txt: 'Minor of order 2 in a 3×4', tip: 'the most common case',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 2, filas: '1 3', cols: '1 2', todos: false }
          },
          {
            txt: 'Minor of order 3 in a 4×5', tip: 'large matrix, minor of order 3',
            set: { A: ESC.cuatro5.replace(/; /g, '\n'), h: 3, filas: '1 2 3', cols: '1 3 4', todos: false }
          },
          {
            txt: 'Minor of order 1', tip: 'a single element: the minor is the number itself',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 1, filas: '2', cols: '3', todos: false }
          },
          {
            txt: 'minor a₂₃', tip: 'remove row 2 and column 3 from a 4×4',
            set: { A: ESC.cuad4.replace(/; /g, '\n'), h: 3, filas: '1 3 4', cols: '1 2 4', todos: false }
          },
          {
            txt: 'Zero minor', tip: 'two proportional rows within the minor',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 2, filas: '1 2', cols: '1 2', todos: false }
          },
          {
            txt: 'With fractions', tip: 'the minors come out exact',
            set: { A: ESC.frac.replace(/; /g, '\n'), h: 2, filas: '1 2', cols: '2 3', todos: true }
          },
          {
            txt: 'All minors of order 2', tip: 'the complete list with their values',
            set: { A: ESC.tres4.replace(/; /g, '\n'), h: 2, filas: '1 3', cols: '1 2', todos: true }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var mx = Math.min(A.f, A.c);
        var h = S.entero(v.h, 1, mx, 'The order h of the minor');
        var fil = leeIdx(v.filas, 'rows', A.f, h);
        var col = leeIdx(v.cols, 'columns', A.c, h);
        var Msub = cap().submatriz(A, fil, col);
        var val = cap().det(Msub);
        var cuantos = cap().cuentaMenores(A.f, A.c, h);

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A) + ' (the minor\'s cells are boxed)',
          cap().matTex(A, { marca: marcas(fil, col) }));
        h1 += S.kvs([
          'rows: <b>' + A.f + '</b>',
          'columns: <b>' + A.c + '</b>',
          'order of the minor: <b>' + h + '</b>',
          'minors of order ' + h + ' that the matrix has: <b>' + cuantos + '</b>'
        ]);
        h1 += parrafo(h === 1
          ? 'I have taken row <b>' + lista1(fil) + '</b> and column <b>' + lista1(col) + '</b>. They cross in a ' +
            'single cell, a submatrix of order 1, and its determinant (the number itself) is the minor.'
          : 'I have taken rows <b>' + lista1(fil) + '</b> and columns <b>' + lista1(col) + '</b>. With those ' + h +
            ' rows and ' + h + ' columns we form a square submatrix of order ' + h +
            ', and its determinant is the minor.');
        h1 += caja('Chosen submatrix', cap().matTex(Msub));
        h1 += caja('Minor of order ' + h, cap().detTex(Msub) + ' = ' + FT(val));
        h1 += S.resultado(K(FT(val)), 'value of the minor of order ' + h);

        if (cero(val)) {
          h1 += aviso(h === 1
            ? 'This minor <b>equals 0</b>: the chosen entry is a 0. A zero minor cannot be a witness of the ' +
              'rank: you have to try another one.'
            : 'This minor <b>equals 0</b>. A zero minor cannot be a witness of the rank: you have to try another ' +
              'one. Notice that inside the submatrix there are lines that are zero, equal, proportional or a ' +
              'combination of the others, and that is why the determinant is zero.');
        } else {
          h1 += bien('This minor is <b>non-zero</b>, so the rank of the matrix is <b>at least ' + h +
            '</b>: ' + (h === 1 ? 'it is enough to have one non-zero entry.'
              : 'we have already found ' + h + ' rows and ' + h + ' columns that “support” one another.'));
        }

        h1 += figMat(A, {
          titulo: 'The minor of order ' + h + ' inside the matrix',
          sub: (h === 1 ? 'row ' : 'rows ') + lista1(fil) + '   ·   ' + (h === 1 ? 'column ' : 'columns ') + lista1(col) +
            '   ·   value of the minor = ' + nTxt(val),
          filasSel: fil, colsSel: col,
          notas: A.a.map(function (_, i) { return fil.indexOf(i) >= 0 ? 'chosen row' : ''; }),
          pie: ['Only the cells that are in both a chosen row and a chosen column make up the minor.'],
          label: 'Minor of order ' + h + ' highlighted inside the matrix',
          cap: h === 1 ? 'The chosen row and column cross in a single cell: that is the submatrix of order 1.'
            : 'The ' + h + ' chosen rows and ' + h + ' chosen columns intersect in ' + (h * h) +
              ' cells: they are those of the submatrix whose determinant we are calculating.'
        });

        /* El menor complementario es un caso particular. */
        h1 += titulo('The minor of an entry is a special case of this');
        if (A.f === A.c && h === A.f - 1 && A.f >= 2) {
          var falF = -1, falC = -1, i;
          for (i = 0; i < A.f; i++) if (fil.indexOf(i) < 0) falF = i;
          for (i = 0; i < A.c; i++) if (col.indexOf(i) < 0) falC = i;
          var alfa = cap().menorComp(A, falF, falC);
          h1 += parrafo('You have taken <b>all the rows except row ' + (falF + 1) + '</b> and <b>all the ' +
            'columns except column ' + (falC + 1) + '</b>. That is exactly deleting row ' + (falF + 1) +
            ' and column ' + (falC + 1) + ', i.e. the <b>minor</b> of the entry ' +
            K('a_{' + (falF + 1) + (falC + 1) + '}') + ':');
          h1 += caja('Minor of the entry', '\\alpha_{' + (falF + 1) + (falC + 1) + '} = ' +
            cap().detTex(Msub) + ' = ' + FT(alfa));
          h1 += bien('It matches the minor you have just calculated: ' + K(FT(val)) + '. The minor ' +
            'of an entry (section 2.5) is nothing more than a minor of order ' + h + ' chosen in a ' +
            'very specific way.');
        } else {
          h1 += parrafo('In a square matrix of order ' + K('n') + ', if we take <b>all the rows ' +
            'except one</b> and <b>all the columns except one</b>, the minor of order ' + K('n-1') +
            ' that results is the <b>minor</b> ' + K('\\alpha_{ij}') + ' of the entry ' +
            K('a_{ij}') + ' that has been left out. This is the connection with section 2.5: ' +
            'the minors of entries are just a few of the many minors the matrix has.');
          if (A.f === A.c) {
            h1 += pista('Try with ' + K('h = ' + (A.f - 1)) + ' and leave out a single row and a single ' +
              'column: the applet will recognize the minor and tell you.');
          } else {
            h1 += pista('This matrix is ' + cap().dimTxt(A) + ', so it is not square and it has no ' +
              'minors of entries in the sense of section 2.5; minors of order ' + h +
              ', on the other hand, it has ' + cuantos + '.');
          }
        }

        if (v.todos) {
          var L = cap().menoresDeOrden(A, h);
          h1 += titulo('The ' + L.length + ' ' + plural(L.length, 'minor', 'minors') + ' of order ' + h);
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
                (h === 1 ? 'row ' : 'rows ') + m.filas1.join(', '),
                (h === 1 ? 'column ' : 'columns ') + m.cols1.join(', '),
                K(FT(m.valor)),
                m.nulo ? S.badge('zero', 'no') : S.badge('non-zero', 'si') + (esEl ? ' · the chosen one' : '')
              ],
              clase: m.nulo ? 'detc-ko' : 'detc-ok'
            };
          });
          h1 += S.tabla(['No.', 'Rows', 'Columns', 'Value of the minor', 'Zero?'], tbl);
          var noNulos = L.filter(function (m) { return !m.nulo; }).length;
          h1 += parrafo('Of the ' + L.length + ', there are <b>' + noNulos + '</b> that are non-zero. For the ' +
            'rank it is enough to find <b>one</b>: you don\'t need to calculate them all, and that is what the ' +
            'method of bordered minors does.');
        } else {
          h1 += pista('Tick the box “See the list of all the minors of that order” to see the ' +
            cuantos + ' minors of order ' + h + ', each with its value.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     2 · Archivo 10 · cuentaMenores
     ================================================================== */
  R.cuentaMenores = function (node) {
    return S.shell(node, 'How many minors a matrix has',
      'To form a minor of order ' + K('h') + ' you have to choose ' + K('h') + ' rows from the ' +
      K('m') + ' there are and ' + K('h') + ' columns from the ' + K('n') + ', and the order in which they are chosen ' +
      'does not matter: that is why the number of minors of order ' + K('h') + ' is ' +
      K('\\binom{m}{h} \\cdot \\binom{n}{h}') + '. Choose the dimensions and the applet expands the ' +
      'binomial coefficient, counts each order and adds up the total. If you want to check it on a ' +
      'particular matrix, type it below (copyable example: <code>1 2 3 4; 2 4 6 8; 1 0 1 0</code>) and ' +
      'tick the check box: the applet counts the actual minors and compares.',
      [
        { id: 'm', label: 'Rows m', type: 'number', min: 1, max: 6, value: 3, ancho: '8rem' },
        { id: 'n', label: 'Columns n', type: 'number', min: 1, max: 6, value: 4, ancho: '8rem' },
        {
          id: 'A', label: 'Matrix to check (optional)', type: 'textarea', rows: 3,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '15rem'
        },
        { id: 'comprueba', label: 'Actually count the minors of that matrix', type: 'check', value: true },
        chips([
          { txt: 'Matrix 3×3', tip: 'the determinant of order 3', set: { m: 3, n: 3, A: '1 2 3\n4 5 6\n7 8 10', comprueba: true } },
          { txt: 'Matrix 3×4', tip: 'the matrix of a system of 3 equations', set: { m: 3, n: 4, A: ESC.tres4.replace(/; /g, '\n'), comprueba: true } },
          { txt: '4×4 matrix', tip: '69 minors in total', set: { m: 4, n: 4, A: ESC.cuad4.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matrix 4×5', tip: 'many minors', set: { m: 4, n: 5, A: ESC.cuatro5.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matrix 5×5', tip: 'the count skyrockets', set: { m: 5, n: 5, A: '1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 1 0\n0 0 0 0 1', comprueba: false } },
          { txt: 'Matrix 2×6', tip: 'few rows, many columns', set: { m: 2, n: 6, A: '1 2 3 4 5 6\n2 4 6 8 10 12', comprueba: true } },
          { txt: 'Matrix 1×4', tip: 'there are only minors of order 1', set: { m: 1, n: 4, A: '3 -1 0 5', comprueba: true } }
        ])
      ],
      safe(function (v) {
        var m = S.entero(v.m, 1, 6, 'Number of rows m');
        var n = S.entero(v.n, 1, 6, 'Number of columns n');
        var mx = Math.min(m, n), h, total = 0;

        var h1 = parrafo('A matrix of size <b>' + m + '×' + n + '</b> has minors of all orders from ' +
          K('h = 1') + ' up to ' + K('h = \\min(' + m + ', ' + n + ') = ' + mx) + ': above that order ' +
          'there are not enough rows or columns to choose from, so <b>they do not exist</b>.');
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
        h1 += S.tabla(['Order h', 'Choices of h rows', 'Choices of h columns', 'Minors of order h'], filas);
        h1 += S.resultado(K(String(total)), 'minors in total, of all orders');

        h1 += figBarras(serie.map(function (s) {
          return {
            etq: 'order ' + s.orden, valor: s.valor,
            col: s.orden === mx ? COL.rojo : COL.azul,
            extra: s.orden === mx ? 'minors of the highest order' : ''
          };
        }), {
          titulo: 'Number of minors of each order in a matrix of size ' + m + '×' + n,
          sub: 'total: ' + total + ' ' + plural(total, 'minor', 'minors'),
          pie: ['The highest possible order is min(' + m + ', ' + n + ') = ' + mx + '.'],
          label: 'Number of minors of each order',
          cap: (function () {
            var mv = 0, os = [];
            serie.forEach(function (s) {
              if (s.valor > mv) { mv = s.valor; os = [s.orden]; } else if (s.valor === mv) os.push(s.orden);
            });
            if (mx === 1) return 'There are only minors of order 1: ' + total + ' in total.';
            return (os.length === 1 ? 'Order ' + os[0] + ' has the most minors (' + mv + ').'
              : 'Orders ' + os.join(' and ') + ' have the most minors (' + mv + ' each).') +
              ' In large matrices, the count skyrockets at the middle orders.';
          })()
        });

        var Amx = null;
        if (v.comprueba) {
          Amx = leeM(v.A, 'The check matrix', 6, 6);
          if (Amx.f !== m || Amx.c !== n) {
            throw Error('The matrix you have typed is ' + cap().dimTxt(Amx) + ' and the dimensions ' +
              'chosen above are ' + m + '×' + n + '. Adjust the row and column boxes, or change ' +
              'the matrix so that they match.');
          }
          h1 += titulo('Check on a particular matrix');
          h1 += caja('Check matrix, dimension ' + cap().dimTxt(Amx), cap().matTex(Amx));
          var tb2 = [], totNul = 0;
          for (h = 1; h <= mx; h++) {
            var L = cap().menoresDeOrden(Amx, h);
            var nul = L.filter(function (x) { return x.nulo; }).length;
            totNul += nul;
            tb2.push({
              celdas: [
                String(h), String(comb(m, h) * comb(n, h)), String(L.length),
                String(L.length - nul), String(nul),
                L.length === comb(m, h) * comb(n, h) ? S.badge('coincide', 'si') : S.badge('does not match', 'no')
              ],
              clase: L.length === comb(m, h) * comb(n, h) ? 'detc-ok' : 'detc-ko'
            });
          }
          h1 += S.tabla(['Order h', 'Formula', 'Actual count', 'Non-zero', 'Zero', 'Match?'], tb2);
          h1 += bien('The count given by the formula and the actual number of minors agree for all orders. ' +
            (totNul
              ? 'Notice also how many of them <b>equal 0</b>: searching blindly for a non-zero one can waste a lot ' +
                'of time.'
              : 'In this matrix no minor equals 0; in others many do, and searching blindly for a non-zero one can ' +
                'waste a lot of time.'));
        }

        h1 += titulo('Why the method of bordered minors avoids calculating them all');
        var mxT = total;
        var costeOrl = 0;
        for (h = 1; h <= mx; h++) costeOrl += (m - h + 1) * (n - h + 1);
        h1 += parrafo('Calculating the rank “by definition” would force us, in the worst case, to look at the ' +
          '<b>' + mxT + '</b> minors of this matrix. The <b>method of bordered minors</b> does not do that: it starts from ' +
          'a non-zero element (a minor of order 1) and at each step it only looks at the minors obtained ' +
          'by adding <b>one row and one column</b> to it. If a non-zero minor of order ' + K('h') + ' has ' +
          'all its bordered minors equal to zero, the rank is ' + K('h') + ' and if any of them is non-zero, we go up one ' +
          'order with it.');
        h1 += S.kvs([
          'minors of the matrix: <b>' + mxT + '</b>',
          'determinants examined by the method of bordered minors, at most: <b>' + costeOrl + '</b>',
          'a non-zero minor of order h only forces us to look at <b>(m − h)·(n − h)</b> bordered minors'
        ]);
        h1 += parrafo('In addition, the method <b>certifies</b> the result: if all the bordered minors of a non-' +
          'zero minor of order ' + K('h') + ' are zero, it is already proven that there is no minor of order ' +
          K('h+1') + ' that is non-zero, without having to calculate them.');
        return h1;
      }));
  };

  /* ==================================================================
     3 · Archivo 11 · rangoDef
     ================================================================== */
  R.rangoDef = function (node) {
    return S.shell(node, 'The rank by definition',
      'The <b>rank</b> of a matrix is the <b>order of its largest non-zero minor</b>. Applying the ' +
      'definition to the letter means starting with the highest possible order, ' +
      K('\\min(m, n)') + ', and going down until you find a non-zero minor: that order is the rank, ' +
      'and that minor is the <b>witness minor</b>. ' + EJ_MAT + ' The applet shows the minors it tests, ' +
      'why it stops, and checks the two basic properties: ' +
      K('\\operatorname{rank}(A) \\le \\min(m, n)') + ' and ' + K('\\operatorname{rank}(A) = \\operatorname{rank}(A^t)') + '.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'tope', label: 'Minors shown per order', type: 'number', min: 1, max: 20, value: 6, ancho: '11rem' },
        { id: 'trans', label: 'Also check with the transpose', type: 'check', value: true },
        chips([
          { txt: 'Rank 2 in a 3×4', tip: 'one row is twice another', set: { A: ESC.tres4.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Maximum rank 3', tip: 'there is a non-zero minor of order 3', set: { A: ESC.rango3.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Rank 1', tip: 'all rows proportional', set: { A: ESC.rango1.replace(/; /g, '\n'), tope: 8, trans: true } },
          { txt: 'Zero matrix · rank 0', tip: 'there is no non-zero minor', set: { A: ESC.nula.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Matrix 4×5', tip: 'the bound is min(4, 5) = 4', set: { A: ESC.cuatro5.replace(/; /g, '\n'), tope: 4, trans: false } },
          { txt: 'Singular 4×4 square', tip: 'determinant 0, rank less than 4', set: { A: ESC.cuad4.replace(/; /g, '\n'), tope: 4, trans: true } },
          { txt: 'With fractions', tip: 'exact arithmetic', set: { A: ESC.frac.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Matrix 2×3 of rank 1', tip: 'two proportional rows', set: { A: ESC.dosTres.replace(/; /g, '\n'), tope: 6, trans: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var tope = S.entero(v.tope, 1, 20, 'Number of minors shown');
        var D = rangoPorDefinicion(A, tope);
        var rg = D.rango, mx = D.maximo;
        var rgGauss = cap().rango(A);

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A), cap().matTex(A));
        h1 += S.kvs([
          'rows m = <b>' + A.f + '</b>',
          'columns n = <b>' + A.c + '</b>',
          'highest possible order min(m,n) = <b>' + mx + '</b>',
          'minors of order ' + mx + ': <b>' + cap().cuentaMenores(A.f, A.c, mx) + '</b>'
        ]);

        h1 += titulo('The search, order by order, from highest to lowest');
        D.niveles.forEach(function (niv, q) {
          var uno = niv.orden === 1;
          var cuerpo = '<p>Order <b>' + niv.orden + '</b>: there ' + (niv.total === 1 ? 'is' : 'are') + ' <b>' + niv.total + '</b> ' +
            plural(niv.total, 'minor', 'minors') + ' of that order' +
            (niv.hallado
              ? (niv.total === 1 ? ', and it is not zero.' : niv.probados === 1 ? ', and the first one we try is already non-zero.'
                : ', and we had to try ' + niv.probados + ' before finding a non-zero one.')
              : (niv.total === 1 ? ', and we have checked it.' : ', and we have checked them all.')) + '</p>';
          var tb = niv.muestra.map(function (mm, i) {
            return {
              celdas: [
                String(niv.num[i]),
                (uno ? 'row ' : 'rows ') + mm.filas1.join(', ') + (uno ? ' · column ' : ' · columns ') + mm.cols1.join(', '),
                K(cap().detTex(mm.mat) + ' = ' + FT(mm.valor)),
                mm.nulo ? S.badge('is 0', 'no') : S.badge('other than 0', 'si')
              ],
              clase: mm.nulo ? 'detc-ko' : 'detc-ok'
            };
          });
          cuerpo += S.tabla(['No.', 'Selected rows and columns', 'Minor and its value', 'Result'], tb);
          var ocultos = niv.probados - niv.muestra.length;
          if (ocultos > 0) cuerpo += '<p class="detc-txt">To keep the table short, ' +
            (ocultos === 1 ? '1 minor is not shown; it is 0.' : ocultos + ' minors are not shown; they are all 0.') + '</p>';
          if (niv.hallado) {
            cuerpo += '<p class=\"detc-bien\"><b>It stops here.</b> The minor with ' + (uno ? 'row ' : 'rows ') +
              niv.hallado.filas1.join(', ') + (uno ? ' and column ' : ' and columns ') + niv.hallado.cols1.join(', ') +
              ' is ' + K(FT(niv.hallado.valor)) + ' and is non-zero: there is a non-zero minor of order ' +
              niv.orden + ' and none of higher order, so the rank is <b>' + niv.orden + '</b>.</p>';
          } else {
            cuerpo += '<p class="detc-aviso">' + (niv.total === 1 ? 'It is 0' : 'They are all 0') + ': the rank <b>does not reach ' + niv.orden +
              '</b>. We go down one order and try again.</p>';
          }
          h1 += S.paso(q === 0 ? 'order ' + niv.orden : String(niv.orden), cuerpo,
            niv.hallado ? 'detc-paso-ind' : 'detc-paso-dep');
        });

        if (!D.testigo) {
          h1 += aviso('There is <b>no</b> non-zero minor, not even of order 1: all the ' +
            'elements are 0. The matrix is the zero matrix and its rank is <b>0</b>. It is the only case in which ' +
            'the rank is 0.');
          h1 += S.resultado(K('\\operatorname{rank}(A) = 0'), 'zero matrix');
        } else {
          h1 += S.resultado(K('\\operatorname{rank}(A) = ' + rg), 'order of the largest non-zero minor');
          h1 += caja('Witness minor (' + (rg === 1 ? 'row ' : 'rows ') + D.testigo.filas1.join(', ') + (rg === 1 ? ', column ' : ', columns ') +
            D.testigo.cols1.join(', ') + ')',
            cap().detTex(D.testigo.mat) + ' = ' + FT(D.testigo.valor) + ' \\ne 0');
          h1 += figMat(A, {
            titulo: 'The witness minor of the rank',
            sub: 'order ' + rg + '   ·   value = ' + nTxt(D.testigo.valor) + ' ≠ 0',
            filasSel: D.testigo.filas, colsSel: D.testigo.cols,
            notas: A.a.map(function (_, i) {
              return D.testigo.filas.indexOf(i) >= 0 ? 'row of the witness minor' : '';
            }),
            pie: ['rank(A) = ' + rg + '   ·   min(m, n) = ' + mx],
            label: 'Highlighted witness minor of the rank',
            cap: 'It is enough to have <b>one</b> non-zero minor of order ' + rg + ' to be sure that the rank is at ' +
              'least ' + rg + '; and since all those of higher order are zero, the rank is exactly ' + rg + '.'
          });
        }

        h1 += titulo('The two properties that you should always keep in mind');
        h1 += caja('Rank bound', '\\operatorname{rank}(A) \\le \\min(m, n) = \\min(' + A.f + ', ' + A.c +
          ') = ' + mx);
        h1 += parrafo('Here ' + K('\\operatorname{rank}(A) = ' + rg) + ' and ' + K(rg + ' \\le ' + mx) +
          ': the bound holds' + (rg === mx ? ' equal, so the rank is <b>maximum</b>.'
            : ', and moreover the inequality is <b>strict</b>, a sign that some line depends on the others.'));
        h1 += bien('Check with the other method: Gaussian elimination gives ' +
          K('\\operatorname{rank}(A) = ' + rgGauss) + ', the same number.');
        if (v.trans) {
          var At = cap().matTrans(A);
          var Dt = rangoPorDefinicion(At, 1);
          h1 += caja('Transpose, of size ' + cap().dimTxt(At), cap().matTex(At));
          h1 += S.kvs([
            'rank(A) = <b>' + rg + '</b>',
            'rank(Aᵗ) = <b>' + Dt.rango + '</b>',
            Dt.rango === rg ? 'they agree, as they had to' : 'do not match'
          ]);
          h1 += parrafo('When you transpose, each minor of ' + K('A') + ' becomes a minor of ' +
            K('A^t') + ' with rows and columns swapping roles, and the determinant does not change ' +
            'because ' + K('|M^t| = |M|') + '. That is why ' + K('\\operatorname{rank}(A) = \\operatorname{rank}(A^t)') +
            ': it makes no difference whether you work with rows or columns.');
        }
        h1 += figBarras([
          { etq: 'rows m', valor: A.f, col: COL.azul },
          { etq: 'columns n', valor: A.c, col: COL.teal },
          { etq: 'bound min(m, n)', valor: mx, col: COL.naranja },
          { etq: 'rank', valor: rg, col: rg === mx ? COL.verde : COL.rojo, extra: rg === mx ? 'maximum' : 'not maximum' }
        ], {
          titulo: 'The rank against its bound',
          sub: 'rank(A) ≤ min(m, n)',
          pie: ['The rank can never exceed the number of rows or columns.'],
          label: 'Rank compared to the number of rows and columns',
          cap: 'When the rank is equal to min(m, n) the matrix is said to have <b>full rank</b> (maximum rank).'
        });
        return h1;
      }));
  };

  /* ==================================================================
     4 · Archivo 11 · rangoVsGauss
     ================================================================== */
  R.rangoVsGauss = function (node) {
    var st = { hechas: 0, iguales: 0, fallos: [], semilla: 20260911, ultima: null };
    return S.shell(node, 'The two routes to the rank agree',
      'The rank can be calculated in two ways: <b>reducing to echelon form by Gauss</b> and counting the non-' +
      'zero rows, or looking for the <b>non-zero minor of highest order</b>. Both routes always lead to the same ' +
      'number. ' + EJ_MAT + ' On the left you will see the row reduction with its steps and on the right the ' +
      'witness minor. With the button <b>“Check a thousand random matrices”</b> the applet generates a thousand matrices of ' +
      'various sizes, including non-square ones, and checks that the two methods agree in ' +
      'all of them: the counter is on display.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'pasos', label: 'See all the Gauss steps', type: 'check', value: true },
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
                st.fallos.push(cap().matTxt(A) + ' → Gauss ' + r1 + ', minors ' + r2);
              }
              dims[f + '×' + c] = (dims[f + '×' + c] || 0) + 1;
            }
            st.ultima = { dims: dims };
          }
        },
        {
          id: 'reinicia', label: 'Reset the counter', type: 'button',
          click: function () { st.hechas = 0; st.iguales = 0; st.fallos = []; st.ultima = null; }
        },
        chips([
          { txt: 'Rank 2 in a 3×4', tip: 'one row is twice another', set: { A: ESC.tres4.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Maximum rank 3', tip: 'no row becomes zero in the reduction', set: { A: ESC.rango3.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rank 1', tip: 'two rows become zeros', set: { A: ESC.rango1.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Zero matrix', tip: 'rank 0 by both routes', set: { A: ESC.nula.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Singular 4×4 square', tip: 'determinant 0: the rank does not reach 4', set: { A: ESC.cuad4.replace(/; /g, '\n'), pasos: false } },
          { txt: 'Matrix 4×5', tip: 'different dimensions', set: { A: ESC.cuatro5.replace(/; /g, '\n'), pasos: false } },
          { txt: 'With fractions', tip: 'exact arithmetic, no decimals', set: { A: ESC.frac.replace(/; /g, '\n'), pasos: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var G = cap().rangoPasos(A);
        var RM = cap().rangoMenores(A);
        var mx = Math.min(A.f, A.c);

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A), cap().matTex(A));

        h1 += '<div class="ap-grid2">';
        /* --- columna izquierda: Gauss --- */
        var izq = titulo('Route 1 · Gaussian elimination');
        izq += parrafo('Elementary row operations <b>do not change the rank</b>. At the end we count the ' +
          'rows that are not all zeros.');
        if (v.pasos) {
          G.pasos.forEach(function (p, i) {
            izq += S.paso(i === 0 ? 'start' : String(i),
              '<p>' + p.desc + '</p>' + (p.op ? '<div class="detc-op">' + KD(p.op) + '</div>' : '') +
              '<div class="detc-caja">' + KD(cap().matTex(p.M)) + '</div>',
              i === 0 ? 'detc-paso0' : '');
          });
        } else {
          izq += caja('Echelon matrix', cap().matTex(G.fin));
        }
        izq += S.kvs([
          'non-zero rows: <b>' + G.rango + '</b>',
          'zero rows: <b>' + G.filasNulas.length + '</b>',
          'pivots: <b>' + G.pivotes.length + '</b>'
        ]);
        izq += parrafo(S.texifica(G.resumen));
        h1 += '<div class="det-col">' + izq + '</div>';

        /* --- columna derecha: menores --- */
        var der = titulo('Route 2 · the non-zero minor of highest order');
        der += parrafo('We look for a non-zero minor of the highest possible order. Here the maximum order is ' +
          K('\\min(' + A.f + ', ' + A.c + ') = ' + mx) + '.');
        RM.pasos.forEach(function (p, i) {
          der += S.paso(String(i + 1), '<p>' + p.descripcion + '</p>' +
            (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : ''),
            p.tipo === 'todosNulos' ? 'detc-paso-dep' : '');
        });
        if (RM.menorTestigo) {
          der += caja('Witness minor, of order ' + RM.menorTestigo.orden,
            cap().detTex(RM.menorTestigo.mat) + ' = ' + FT(RM.menorTestigo.valor) + ' \\ne 0');
        } else {
          der += aviso('There is no non-zero minor: the matrix is zero and its rank is 0.');
        }
        h1 += '<div class="det-col">' + der + '</div>';
        h1 += '</div>';

        /* --- comparación --- */
        h1 += titulo('Equal?');
        h1 += S.tabla(['Method', 'What is counted', 'Rank'], [
          ['Gauss', 'non-zero rows of the echelon form', K(String(G.rango))],
          ['Minors', 'order of the largest non-zero minor', K(String(RM.rango))]
        ]);
        if (G.rango === RM.rango) {
          h1 += bien('Both routes give <b>' + G.rango + '</b>. It is no coincidence: row reduction does not change the ' +
            'rank, and the number of non-zero rows of an echelon matrix is exactly the order of the largest non-' +
            'zero minor it has (the one formed by the pivot columns).');
          h1 += S.resultado(K('\\operatorname{rank}(A) = ' + G.rango), 'by both methods');
        } else {
          h1 += mal('The two routes give different numbers (' + G.rango + ' and ' + RM.rango +
            '). That cannot happen: if you see it, tell your teacher and show the matrix you typed.');
        }
        if (RM.menorTestigo) {
          h1 += figMat(A, {
            titulo: 'Witness minor and non-zero rows',
            sub: 'Gauss: ' + G.rango + ' ' + plural(G.rango, 'non-zero row', 'non-zero rows') +
              '   ·   minors: non-zero minor of order ' + RM.rango,
            filasSel: RM.menorTestigo.filas, colsSel: RM.menorTestigo.cols,
            notas: A.a.map(function (_, i) {
              return G.filasNulas.some(function (k) { return G.orden[k] === i; }) ? 'becomes zero after row reduction' : 'survives row reduction';
            }),
            pie: ['The two methods agree: rank(A) = ' + G.rango],
            label: 'Witness minor of the rank and rows that survive the reduction',
            cap: 'The number of rows that do not become zero after row reduction equals the order of the witness minor. Which one becomes zero depends on the operations (row swaps included); what does not change is how many survive.'
          });
        }

        /* --- comprobador masivo --- */
        h1 += titulo('Bulk check: a thousand random matrices');
        h1 += parrafo('Press the button <b>“Check a thousand random matrices”</b>: the applet generates a thousand matrices ' +
          'of sizes between 1×1 and 4×5 (many of them <b>not square</b>) with integer entries from −3 to ' +
          '3, calculates the rank by Gauss and by the minors method, and compares the two numbers.');
        if (!st.hechas) {
          h1 += pista('You have not pressed the button yet. Each press adds a thousand more checks to the ' +
            'counter; the other button resets it.');
        } else {
          h1 += S.kvs([
            'matrices tested: <b>' + st.hechas + '</b>',
            'matches: <b>' + st.iguales + '</b>',
            'mismatches: <b>' + (st.hechas - st.iguales) + '</b>',
            'percentage of agreement: <b>' + S.nc(100 * st.iguales / st.hechas, 2) + ' %</b>'
          ]);
          h1 += S.resultado(K(st.iguales + ' / ' + st.hechas), 'times the two methods have agreed');
          if (st.hechas === st.iguales) {
            h1 += bien('<b>Not a single discrepancy</b> in ' + st.hechas + ' matrices. The two methods ' +
              'calculate the same thing, because they are two ways of counting independent lines.');
          } else {
            h1 += mal('There were ' + (st.hechas - st.iguales) + ' mismatches: ' +
              st.fallos.map(function (t) { return '<code>' + S.esc(t) + '</code>'; }).join(', ') + '.');
          }
          if (st.ultima) {
            var dims = Object.keys(st.ultima.dims).sort();
            h1 += parrafo('Sizes that came up in the last batch: ' +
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
    return S.shell(node, 'The method of bordered minors, step by step',
      'The method of bordered minors calculates the rank without looking at all the minors. The chain is always the ' +
      'same: <b>find a non-zero element</b> (a minor of order 1), <b>border it</b> with one more row and ' +
      'one more column, and then decide: if any bordered minor is non-zero, go up an order ' +
      'with it; and if <b>all</b> the bordered minors are zero, the rank is the order of the minor we already had, and we ' +
      'stop. ' + EJ_MAT + ' Use the <b>“Next step”</b> button to move forward one step at a time.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 -1 3\n2 4 1 0\n3 6 0 3', ancho: '17rem'
        },
        { id: 'fig', label: 'Show the figure of each step', type: 'check', value: true },
        {
          id: 'sig', label: 'Next step', type: 'button',
          click: function () { st.paso = st.paso + 1; }
        },
        {
          id: 'ant', label: 'Previous step', type: 'button',
          click: function () { st.paso = Math.max(1, st.paso - 1); }
        },
        {
          id: 'todo', label: 'See all steps', type: 'button',
          click: function () { st.paso = 99; }
        },
        {
          id: 'ini', label: 'Back to the start', type: 'button',
          click: function () { st.paso = 1; }
        },
        chips([
          { txt: 'Matrix 3×4 of rank 2', tip: 'worked example 1', set: { A: ESC.ejemplo1.replace(/; /g, '\n'), fig: true } },
          { txt: 'Maximum rank 3', tip: 'bordered successfully twice', set: { A: ESC.rango3.replace(/; /g, '\n'), fig: true } },
          { txt: 'Rank 1', tip: 'all bordered minors of the first element are zero', set: { A: ESC.rango1.replace(/; /g, '\n'), fig: true } },
          { txt: 'Singular 4×4 square', tip: 'worked example 2: rank 3', set: { A: ESC.ejemplo2.replace(/; /g, '\n'), fig: true } },
          { txt: 'Matrix 4×5', tip: 'many ways to border', set: { A: ESC.cuatro5.replace(/; /g, '\n'), fig: false } },
          { txt: 'First element zero', tip: 'we need to find another non-zero element', set: { A: '0 0 2 1\n1 3 0 0\n2 6 0 0', fig: true } },
          { txt: 'Zero matrix', tip: 'rank 0: there is no non-zero element', set: { A: ESC.nula.replace(/; /g, '\n'), fig: true } },
          { txt: 'With fractions', tip: 'the bordered minors come out exact', set: { A: ESC.frac.replace(/; /g, '\n'), fig: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var RM = cap().rangoMenores(A);
        var n = RM.pasos.length;
        /* Si cambia la matriz, la cuenta de pasos se reinicia. */
        var firma = cap().matTxt(A);
        if (firma !== st.firma) { st.firma = firma; st.paso = Math.min(st.paso, n); }
        var vis = Math.max(1, Math.min(st.paso, n));
        st.paso = vis;

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A), cap().matTex(A));
        h1 += S.kvs([
          'highest possible order: <b>' + RM.maximo + '</b>',
          'steps of the method: <b>' + n + '</b>',
          'step shown: <b>' + vis + ' of ' + n + '</b>'
        ]);
        h1 += parrafo('With the buttons <b>“Next step”</b>, <b>“Previous step”</b>, <b>“See all ' +
          'steps”</b> and <b>“Back to the start”</b> you move through the chain of the method. Minors are ' +
          'always described with rows and columns numbered <b>from 1</b>.');

        var ultimoConMenor = null, q;
        for (q = 0; q < vis; q++) {
          var p = RM.pasos[q];
          if (p.menor) ultimoConMenor = p;
          var cuerpo = '<p>' + p.descripcion + '</p>';
          if (p.tex) cuerpo += '<div class="detc-caja">' + KD(p.tex) + '</div>';
          if (p.menor) {
            cuerpo += '<p class="detc-txt">Minor of order <b>' + p.menor.orden + '</b>: ' + (p.menor.orden === 1 ? 'row' : 'rows') + ' <b>' +
              p.menor.filas1.join(', ') + '</b>, ' + (p.menor.orden === 1 ? 'column' : 'columns') + ' <b>' + p.menor.cols1.join(', ') + '</b>, value ' +
              K(FT(p.menor.valor)) + '.</p>';
          }
          if (p.probados !== undefined) {
            cuerpo += '<p class=\"detc-txt\">Bordered minors tested in this step: <b>' + p.probados + '</b>' + (p.totalOrlados > p.probados ? ' of ' + p.totalOrlados + ' (the first non-zero one is enough)' : '') + '.</p>';
          }
          var clase = p.tipo === 'todosNulos' ? 'detc-paso-dep'
            : (p.tipo === 'inicio' ? 'detc-paso0' : 'detc-paso-ind');
          h1 += S.paso(p.tipo === 'inicio' ? 'start' : String(q), cuerpo, clase);
        }
        if (vis < n) {
          h1 += pista('Still to go: <b>' + (n - vis) + '</b> ' + plural(n - vis, 'step') +
            '. Press “Next step” to continue the chain.');
        }

        if (v.fig && ultimoConMenor) {
          var mm = ultimoConMenor.menor;
          h1 += figMat(A, {
            titulo: 'The minor of this step, of order ' + mm.orden,
            sub: (mm.orden === 1 ? 'row ' : 'rows ') + mm.filas1.join(', ') + (mm.orden === 1 ? '   ·   column ' : '   ·   columns ') + mm.cols1.join(', ') +
              '   ·   value = ' + nTxt(mm.valor),
            filasSel: mm.filas, colsSel: mm.cols,
            notas: A.a.map(function (_, i) { return mm.filas.indexOf(i) >= 0 ? 'row of the minor' : ''; }),
            pie: [mm.orden === RM.maximo ? 'It has the highest possible order: nothing is left to border.' : 'Bordering means adding to this box one of the rows and one of the columns left outside.'],
            label: 'Minor of the current step of the bordered-minor method',
            cap: mm.orden === RM.maximo ? 'In red, the non-zero minor found: it already has the highest possible order.' : 'In red, the non-zero minor we are working with. The bordered minors are formed by adding to it one of the rows and one of the columns left outside.'
          });
        }

        if (vis === n) {
          h1 += S.resultado(K('\\operatorname{rank}(A) = ' + RM.rango), 'by the method of bordered minors');
          if (RM.menorTestigo) {
            h1 += caja('Witness minor, of order ' + RM.menorTestigo.orden,
              cap().detTex(RM.menorTestigo.mat) + ' = ' + FT(RM.menorTestigo.valor) + ' \\ne 0');
            h1 += bien(RM.rango === RM.maximo
              ? 'This non-zero minor has the highest possible order (' + RM.maximo + '), so there is nothing to border: the rank is exactly ' + RM.rango + '.'
              : 'This non-zero minor of order ' + RM.menorTestigo.orden + ' with <b>all its bordered minors zero</b> is the complete proof: the rank is exactly ' + RM.rango + '.');
          } else {
            h1 += aviso('There is no non-zero element, so the matrix is zero and its rank is 0.');
          }
          h1 += parrafo('Check by the other route: Gaussian elimination gives ' +
            K('\\operatorname{rank}(A) = ' + cap().rango(A)) + '. The two methods always agree.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     6 · Archivo 12 · orlado
     ================================================================== */
  R.orlado = function (node) {
    return S.shell(node, 'What bordering a minor means',
      '<b>Bordering</b> a minor of order ' + K('h') + ' means adding to it <b>a row</b> and <b>a column</b> from those ' +
      'that were left out, to obtain a minor of order ' + K('h+1') + '. If the starting minor is ' +
      'order ' + K('h') + ' in a matrix of size ' + K('m \\times n') + ', there are ' + K('(m-h)(n-h)') + ' possible bordered ' +
      'minors. ' + EJ_MAT + ' ' + EJ_IDX + ' Type the starting minor and move through its bordered minors with the ' +
      '“Bordered minor I am looking at” box.',
      [
        {
          id: 'A', label: 'Matrix (one row per line)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'filas', label: 'Rows of the starting minor', type: 'text', value: '1 3', ancho: '10rem' },
        { id: 'cols', label: 'Columns of the starting minor', type: 'text', value: '1 2', ancho: '10rem' },
        { id: 'cual', label: 'Bordered minor I am looking at', type: 'number', min: 1, max: 30, value: 1, ancho: '9rem' },
        chips([
          {
            txt: 'Bordering a minor of order 2', tip: 'two possible bordered minors in a 3×4',
            set: { A: ESC.tres4.replace(/; /g, '\n'), filas: '1 3', cols: '1 2', cual: 1 }
          },
          {
            txt: 'Bordering an element (order 1)', tip: 'many bordered minors of order 2',
            set: { A: ESC.tres4.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          },
          {
            txt: 'All bordered minors zero', tip: 'the method stops here: rank 1',
            set: { A: ESC.rango1.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          },
          {
            txt: 'One non-zero bordered minor among several', tip: 'the section example: three are zero, one is not',
            set: { A: ESC.ejemplo2.replace(/; /g, '\n'), filas: '1 2', cols: '1 2', cual: 4 }
          },
          {
            txt: 'Matrix 4×5, minor of order 2', tip: '(4−2)·(5−2) = 6 bordered minors',
            set: { A: ESC.cuatro5.replace(/; /g, '\n'), filas: '1 2', cols: '1 3', cual: 3 }
          },
          {
            txt: 'Square 4×4, minor of order 3', tip: 'a single bordered minor: the whole determinant',
            set: { A: ESC.cuad4.replace(/; /g, '\n'), filas: '1 3 4', cols: '1 2 4', cual: 1 }
          },
          {
            txt: 'With fractions', tip: 'the bordered minors come out exact',
            set: { A: ESC.frac.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'the matrix', 5, 6);
        var mx = Math.min(A.f, A.c);
        var fil = leeIdx(v.filas, 'rows', A.f, undefined);
        var col = leeIdx(v.cols, 'columns', A.c, undefined);
        if (fil.length !== col.length) {
          throw Error('A minor is formed with the same number of rows as columns: you have typed ' +
            fil.length + ' ' + plural(fil.length, 'row') + ' and ' + col.length + ' ' +
            plural(col.length, 'column') + '. For example, for order 2: rows 1 3 and columns 1 2.');
        }
        var h = fil.length;
        if (h >= mx) {
          throw Error('A minor of order ' + h + ' is already of the highest possible order in a matrix of size ' +
            cap().dimTxt(A) + ' (min(' + A.f + ', ' + A.c + ') = ' + mx + '), so it cannot be bordered: ' +
            'there are no rows or columns left to add. Choose a minor of lower order than ' + mx + '.');
        }
        var Msub = cap().submatriz(A, fil, col);
        var val = cap().det(Msub);
        var L = cap().orlados(A, fil, col);
        var cuantos = (A.f - h) * (A.c - h);
        var cual = S.entero(v.cual, 1, L.length, 'Number of the bordered minor you want to see');
        var el = L[cual - 1];

        var h1 = caja('Starting matrix, of dimension ' + cap().dimTxt(A) +
          ' (boxed, the minor we are going to border)', cap().matTex(A, { marca: marcas(fil, col) }));
        h1 += caja('Starting minor of order ' + h,
          cap().detTex(Msub) + ' = ' + FT(val) + (cero(val) ? '' : ' \\ne 0'));
        if (cero(val)) {
          h1 += aviso('This starting minor <b>equals 0</b>. The method of bordered minors requires starting from a ' +
            '<b>non-zero</b> minor: if the starting minor is zero, the fact that its bordered minors are zero ' +
            'proves nothing. Choose other rows and columns and look again.');
        } else {
          h1 += bien('The starting minor is non-zero, so ' +
            K('\\operatorname{rank}(A) \\ge ' + h) + '. The question now is whether we can go up to ' + (h + 1) + '.');
        }
        h1 += S.kvs([
          'starting order: <b>' + h + '</b>',
          'free rows: <b>' + (A.f - h) + '</b>',
          'free columns: <b>' + (A.c - h) + '</b>',
          'possible bordered minors (m − h)·(n − h) = <b>' + (A.f - h) + ' · ' + (A.c - h) + ' = ' + cuantos + '</b>'
        ]);
        h1 += parrafo('Each bordered minor is obtained by adding ' + (A.f - h === 1 ? 'the <b>only</b> free row'
          : '<b>one</b> of the ' + (A.f - h) + ' free rows') + ' and ' + (A.c - h === 1 ? 'the <b>only</b> free column'
          : '<b>one</b> of the ' + (A.c - h) + ' free columns') + ', and we get a minor of order ' + (h + 1) +
          '. In total there are ' + K('(' + A.f + ' - ' + h + ')(' + A.c + ' - ' + h + ') = ' + cuantos) + ', and the applet calculates them all.');

        h1 += titulo('Bordered minor ' + cual + ' of ' + L.length + ', one by one');
        h1 += parrafo('This bordered minor adds <b>row ' + el.filaNueva1 + '</b> and <b>column ' +
          el.colNueva1 + '</b>. We get the minor of order ' + el.orden + ' with rows ' +
          el.filas1.join(', ') + ' and columns ' + el.cols1.join(', ') + '.');
        h1 += caja('Bordered minor ' + cual, cap().detTex(el.mat) + ' = ' + FT(el.valor));
        h1 += (el.nulo
          ? aviso(L.length === 1 ? 'This bordered minor <b>equals 0</b> and it is the only one: with this starting minor we cannot go up an order.' : 'This bordered minor <b>equals 0</b>: on its own it does not let us go up an order. We have to look at the others.')
          : bien('This bordered minor is <b>non-zero</b>: we can already state that ' +
            K('\\operatorname{rank}(A) \\ge ' + el.orden) + ', and the method continues with it as the new minor of ' +
            'partida.'));
        h1 += figMat(A, {
          titulo: 'Add a row and a column',
          sub: 'in red the minor of order ' + h + '   ·   in green row ' + el.filaNueva1 +
            ' and column ' + el.colNueva1 + ' being added',
          filasSel: fil, colsSel: col,
          filasNuevas: [el.filaNueva], colsNuevas: [el.colNueva],
          notas: A.a.map(function (_, i) {
            if (i === el.filaNueva) return 'row to be added';
            return fil.indexOf(i) >= 0 ? 'row of the minor' : '';
          }),
          pie: ['Bordered minor ' + cual + ' of ' + L.length + '   ·   value = ' + nTxt(el.valor),
            'The minor is of order ' + el.orden + '.'],
          label: 'Bordered minor: one row and one column are added',
          cap: 'The red box is the starting minor; in green, the new row and column. The four ' +
            'parts together form the minor of order ' + el.orden + '.'
        });

        h1 += titulo(L.length === 1 ? 'The only bordered minor' : 'The ' + L.length + ' bordered minors at once');
        var nulos = 0;
        var tbl = L.map(function (o, q) {
          if (o.nulo) nulos++;
          return {
            celdas: [
              String(q + 1),
              'row ' + o.filaNueva1 + ' and column ' + o.colNueva1,
              'rows ' + o.filas1.join(', ') + ' · columns ' + o.cols1.join(', '),
              K(FT(o.valor)),
              o.nulo ? S.badge('is 0', 'no') : S.badge('other than 0', 'si')
            ],
            clase: o.nulo ? 'detc-ko' : 'detc-ok'
          };
        });
        h1 += S.tabla(['No.', 'What is added', 'Resulting minor of order ' + (h + 1), 'Value', 'Result'], tbl);
        h1 += figBarras([
          { etq: 'non-zero bordered minors', valor: L.length - nulos, col: COL.verde },
          { etq: 'zero bordered minors', valor: nulos, col: COL.rojo },
          { etq: 'bordered minors in total', valor: L.length, col: COL.azul }
        ], {
          titulo: 'How many are there, and how many help?',
          sub: 'one non-zero one is enough',
          pie: ['(m − h)·(n − h) = ' + (A.f - h) + ' · ' + (A.c - h) + ' = ' + cuantos],
          label: 'Count of zero and non-zero bordered minors',
          cap: 'To go up an order one non-zero bordered minor is enough; to stop, <b>all</b> of them must be zero.'
        });
        if (cero(val)) {
          h1 += parrafo(nulos === L.length
            ? 'Since the starting minor is 0, ' + (L.length === 1 ? 'its bordered minor being zero' : 'its bordered minors being zero') + ' <b>proves nothing</b>: we must start from a non-zero minor.'
            : 'With a zero starting minor the bordered-minors theorem cannot be applied, although a non-zero bordered minor does prove that ' + K('\\operatorname{rank}(A) \\ge ' + (h + 1)) + '.');
        } else if (nulos === L.length) {
          h1 += parrafo((L.length === 1 ? 'The only bordered minor is 0' : '<b>All</b> the bordered minors are 0') + '. Since the starting minor is non-zero, the method of bordered minors ends here: ' +
            K('\\operatorname{rank}(A) = ' + h) + '. There is no need to calculate any other minor of order ' + (h + 1) + ', nor of any higher order.');
        } else {
          var total = cap().cuentaMenores(A.f, A.c, h + 1);
          h1 += parrafo('There ' + (L.length - nulos === 1 ? 'is' : 'are') + ' <b>' + (L.length - nulos) + '</b> non-zero ' + (L.length - nulos === 1 ? 'bordered minor' : 'bordered minors') +
            '. <b>One</b> is enough: it becomes the new starting minor and, if there is room, it is bordered again. ' +
            (total === 1 ? 'The matrix has only one minor of order ' + (h + 1) + '.' : 'So there is no need to calculate all ' + total + ' minors of order ' + (h + 1) + ' of the matrix.'));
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

    var api = S.shell(node, 'Self-marking rank challenge',
      'The applet proposes a matrix and you write its <b>rank</b>. Press <b>“Check”</b> and it is marked ' +
      'instantly: if you get it wrong, the full reasoning by the method of bordered minors appears, step by step. ' +
      'The size of the matrix sets the difficulty. The score counter is kept between challenges. ' +
      'If you want to practice with your own matrices, use the bordered-minor method applet; the ' +
      'input format there is the usual one: <code>1 2 3 4; 2 4 6 8; 1 0 1 0</code>.',
      [
        {
          id: 'dim', label: 'Size of the matrix', type: 'select', value: '3x4',
          options: [
            { value: '2x3', label: '2×3 (easy)' },
            { value: '3x3', label: '3×3' },
            { value: '3x4', label: '3×4' },
            { value: '4x4', label: '4×4 (hard)' },
            { value: '4x5', label: '4×5 (hard)' }
          ], ancho: '11rem'
        },
        { id: 'resp', label: 'My answer: rank(A) =', type: 'number', min: 0, max: 5, value: '', ancho: '9rem' },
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
          id: 'nuevo', label: 'New challenge', type: 'button',
          click: function (ctl) {
            genera(String(ctl.dim && ctl.dim.value ? ctl.dim.value : st.dim));
            if (ctl.resp) ctl.resp.value = '';
          }
        },
        {
          id: 'ver', label: 'Show the solution', type: 'button',
          click: function () { st.verSol = true; }
        },
        {
          id: 'cero', label: 'Reset the counter', type: 'button',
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

        var h1 = titulo('Challenge: what is the rank of this matrix?');
        h1 += caja('Challenge matrix, of size ' + cap().dimTxt(A), cap().matTex(A));
        h1 += parrafo('Type the rank in the box <b>“My answer”</b> and press <b>“Check”</b> (or Enter). ' +
          'Remember the bound: ' + K('\\operatorname{rank}(A) \\le \\min(' + A.f + ', ' + A.c + ') = ' +
            Math.min(A.f, A.c)) + ', so the answer is between 0 and ' + Math.min(A.f, A.c) + '.');
        h1 += S.kvs([
          'size: <b>' + cap().dimTxt(A) + '</b>',
          'correct: <b>' + st.aciertos + '</b>',
          'challenges marked: <b>' + st.intentos + '</b>',
          'percentage: <b>' + (st.intentos ? S.nc(100 * st.aciertos / st.intentos, 1) + ' %' : '—') + '</b>'
        ]);

        if (st.ultima && st.ultima.vacia) {
          h1 += aviso('First enter an integer in the box <b>“My answer”</b> (for example ' +
            '<code>2</code>) and press “Check” again.');
        } else if (st.ultima && st.ultima.acierto) {
          h1 += bien('<b>Correct.</b> The rank is ' + K(String(rg)) + '. Look at the reasoning with ' +
            'bordered minors to confirm you got there the right way.');
        } else if (st.ultima) {
          h1 += mal('<b>That is not right.</b> You wrote ' + K(String(st.ultima.mio)) + ' and the rank is ' +
            K(String(rg)) + '. ' + (st.ultima.mio > rg
              ? (rg === Math.min(A.f, A.c) ? 'You went too far: the rank can never exceed min(m, n) = ' + rg + '.'
                : 'You went too far: all the minors of order ' + (rg + 1) + ' are zero, so the rank cannot reach ' + st.ultima.mio + '.')
              : 'You fell short: there is a minor of order ' + rg + ' that is non-zero, and that already forces ' +
                'the rank to be at least ' + rg + '.'));
        } else {
          h1 += pista('Start with a non-zero element and keep bordering: it is faster than calculating ' +
            'minors at random. And if the matrix has a row that is a combination of the others, the rank ' +
            'is certainly less than the number of rows.');
        }

        if (st.verSol) {
          h1 += titulo('Full reasoning by the method of bordered minors');
          RM.pasos.forEach(function (p, q) {
            var cuerpo = '<p>' + p.descripcion + '</p>' +
              (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : '');
            if (p.menor) {
              cuerpo += '<p class="detc-txt">' + (p.menor.orden === 1 ? 'Row' : 'Rows') + ' <b>' + p.menor.filas1.join(', ') + '</b>, ' + (p.menor.orden === 1 ? 'column' : 'columns') + ' <b>' +
                p.menor.cols1.join(', ') + '</b>, value ' + K(FT(p.menor.valor)) + '.</p>';
            }
            h1 += S.paso(p.tipo === 'inicio' ? 'start' : String(q), cuerpo,
              p.tipo === 'todosNulos' ? 'detc-paso-dep' : '');
          });
          h1 += S.resultado(K('\\operatorname{rank}(A) = ' + rg), 'solution of the challenge');
          if (RM.menorTestigo) {
            h1 += caja('Witness minor', cap().detTex(RM.menorTestigo.mat) + ' = ' +
              FT(RM.menorTestigo.valor) + ' \\ne 0');
            h1 += figMat(A, {
              titulo: 'The witness minor of the challenge',
              sub: 'order ' + RM.menorTestigo.orden + '   ·   value = ' + nTxt(RM.menorTestigo.valor),
              filasSel: RM.menorTestigo.filas, colsSel: RM.menorTestigo.cols,
              pie: ['rank(A) = ' + rg],
              label: 'Witness minor of the challenge',
              cap: 'A non-zero minor of that order with all its bordered minors zero completes the proof.'
            });
          } else {
            h1 += aviso('The challenge matrix is the zero matrix: its rank is 0.');
          }
          h1 += parrafo('Check by Gauss: ' + K('\\operatorname{rank}(A) = ' + cap().rango(A)) +
            '. Press <b>“New challenge”</b> for another matrix; you can raise the difficulty by changing the size.');
        } else {
          h1 += pista('When you want to give up, press <b>“Show the solution”</b>: the full reasoning ' +
            'with bordered minors will appear. Careful: that does not count as a correct answer.');
        }
        return h1;
      }));
    api.ctl.resp.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); api.ctl.corrige.click(); }
    });
    return api;
  };

  /* ==================================================================
     8 · Archivo 13 · rangoParam
     ================================================================== */
  R.rangoParam = function (node) {
    return S.shell(node, 'Rank of a matrix with a parameter',
      'When the matrix contains a parameter, the rank may change with the value it takes. The plan is ' +
      'always the same: the minor of highest order is calculated as a function of ' + K('k') + ', we solve ' +
      K('\\det = 0') + ', and the values of ' + K('k') + ' that come out are the <b>critical values</b>; for each ' +
      'one the rank is recalculated, and for all other values we get the <b>general case</b>. ' + EJ_PAR + ' ' +
      'The slider substitutes ' + K('k') + ' with a specific number so you can see it.',
      [
        {
          id: 'P', label: 'Matrix with parameter (one row per line)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Parameter letter', type: 'text', value: 'k', ancho: '8rem' },
        { id: 'kv', label: 'Parameter value to test', type: 'range', min: -4, max: 4, step: 0.5, value: 2, ancho: '13rem' },
        { id: 'pasos', label: 'See the steps of the discussion', type: 'check', value: true },
        chips([
          { txt: 'Classic 3×3 · k = 1', tip: 'a single critical value', set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', kv: 2, pasos: true } },
          { txt: 'Order 2 · two critical values', tip: 'k² − 1 = 0', set: { P: ESC_P.dos.replace(/; /g, '\n'), letra: 'k', kv: 1, pasos: true } },
          { txt: 'Determinant linear in k', tip: 'a single critical value', set: { P: ESC_P.lineal.replace(/; /g, '\n'), letra: 'k', kv: 4, pasos: true } },
          { txt: 'Matrix 3×3 with two cases', tip: 'the rank drops in different ways', set: { P: ESC_P.rect.replace(/; /g, '\n'), letra: 'k', kv: 1, pasos: true } },
          { txt: 'Matrix 3×4 (non-square)', tip: 'the rank is studied with minors of order 3', set: { P: ESC_P.tresCuatro.replace(/; /g, '\n'), letra: 'k', kv: 2, pasos: false } },
          { txt: 'No critical values', tip: 'k² + 1 is never zero', set: { P: ESC_P.sinRaiz.replace(/; /g, '\n'), letra: 'k', kv: 0, pasos: true } },
          { txt: 'Another letter: m', tip: 'the parameter does not have to be called k', set: { P: '1 1 1\n1 m 1\n1 1 m', letra: 'm', kv: 3, pasos: true } }
        ])
      ],
      safe(function (v) {
        var letra = leeLetra(v.letra);
        var s = String(v.P || '').trim();
        if (s === '') {
          throw Error('Type the matrix with a parameter by rows. For example: 1 1 1; 1 k 1; 1 1 k.');
        }
        var MP;
        try {
          MP = cap().matParamDe(s, letra);
        } catch (e) {
          throw Error(e.message + ' Remember the format: 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra +
            '. You can write expressions such as ' + letra + '-1, 2' + letra + '+3 and ' + letra + '^2, but not 1/' + letra + '.');
        }
        if (MP.f > 5 || MP.c > 6) {
          throw Error('This applet works with matrices of up to 5 rows and 6 columns, and you have typed one of size ' +
            MP.f + '×' + MP.c + '.');
        }
        var E = cap().rangoParamEstudio(MP, letra);
        var kv = FR(String(v.kv));
        var Ak = cap().evalParam(MP, kv);
        var RMk = cap().rangoMenores(Ak);
        var rk = RMk.rango;

        var h1 = caja('Matrix with a parameter, of size ' + MP.f + '×' + MP.c, E.matTex);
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
            h1 += caja('Factorized', '\\det(A) = ' + D.factorTex);
          }
          h1 += parrafo('The determinant of a matrix whose entries are polynomials in ' + K(letra) +
            ' is another polynomial in ' + K(letra) + (D.siempreNulo ? '; here it is the zero polynomial.'
              : D.grado === 0 ? '; here it is a non-zero constant, so it never vanishes.'
              : ', here of degree ' + K(String(D.grado)) + '. Its real roots are the only parameter ' +
                'values that can lower the rank.'));
          h1 += titulo('Step 2 · solve det(A) = 0');
          h1 += caja('Equation', D.polTex + ' = 0');
          if (D.siempreNulo) {
            h1 += aviso('The determinant is <b>identically zero</b>: it equals 0 for every value of ' +
              K(letra) + '. The rank never reaches the maximum and must be studied with minors of lower order.');
          } else if (!D.raices.length) {
            h1 += parrafo('The equation <b>has no real solutions</b>: the determinant is not zero ' +
              'for any value of ' + K(letra) + ', so the rank is always the maximum, ' +
              K('\\operatorname{rank}(A) = ' + E.generico) + ', and there are no cases to discuss.');
          } else {
            h1 += S.tabla(['Solution of det(A) = 0', 'Multiplicity', 'Rank at that value'],
              D.raices.map(function (r) {
                return [K(letra + ' = ' + FT(r.valor)), String(r.mult), K(String(r.rango))];
              }));
          }
          if (D.cuadratica && D.cuadratica.tex) {
            h1 += caja('Solving the quadratic equation', D.cuadratica.tex);
          }
        } else {
          h1 += titulo('Step 1 · the matrix is not square: minors of order ' + E.maximo);
          h1 += parrafo('A matrix of size ' + MP.f + '×' + MP.c + ' <b>has no determinant</b>. What we ' +
            'study are its minors of order ' + K(String(E.maximo)) + ': if any of them is non-zero, ' +
            'the rank is ' + K(String(E.maximo)) + '; and if all of them vanish for some value of ' + K(letra) +
            ', we have to go down an order. The applet has already done that study for all the critical values.');
        }

        if (v.pasos) {
          h1 += titulo('The discussion, step by step');
          E.pasos.forEach(function (p, q) {
            h1 += S.paso(q === 0 ? 'start' : String(q),
              '<p>' + p.descripcion + '</p>' + (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : ''),
              q === 0 ? 'detc-paso0' : '');
          });
        }

        h1 += titulo('Step ' + (MP.f === MP.c ? 3 : 2) + ' · the rank case by case');
        h1 += S.tabla(['Case', 'Rank', 'Why'], E.tabla.map(function (t) {
          return { celdas: [K(t.condicion), K(String(t.rango)), t.explicacion] };
        }));
        h1 += S.resultado(K('\\operatorname{rank}(A) = ' + E.generico),
          'rank if ' + (E.criticos.length ? letra + ' is not one of the critical values' : 'for any ' + letra));

        h1 += figRecta(E.criticos, E.generico, letra, kv);

        h1 += titulo('Check it by substituting ' + letra);
        h1 += parrafo('The slider goes from ' + K('-4') + ' to ' + K('4') + ' in steps of 0.5, so it can ' +
          'land right on a critical value or between two. Its value now is ' + K(letra + ' = ' + FT(kv)) + '.' +
          (E.criticos.some(function (c) { return c.valor.irracional; }) ? ' Irrational critical values cannot be reached exactly with the slider: their rank is shown in the table above.' : ''));
        h1 += caja('Matrix for ' + letra + ' = ' + nTxt(kv), cap().matTex(Ak));
        if (MP.f === MP.c) h1 += caja('Determinant for ' + letra + ' = ' + nTxt(kv), '\\det(A) = ' + FT(cap().det(Ak)));
        h1 += S.resultado(K('\\operatorname{rank}(A) = ' + rk), 'rank for ' + letra + ' = ' + nTxt(kv));
        var esCritico = E.criticos.some(function (c) { return igF(c.valor, kv); });
        if (esCritico) {
          h1 += aviso('You are exactly at a <b>critical value</b>. For ' + K(letra + ' = ' + FT(kv)) +
            ' the rank drops from ' + K(String(E.generico)) + ' to ' + K(String(rk)) + ': some line has become a ' +
            'linear combination of the others. Move the slider a bit and the rank goes up again.');
        } else if (rk === E.generico) {
          h1 += bien('For ' + K(letra + ' = ' + FT(kv)) + ' we are in the <b>general case</b>: the rank ' +
            'is ' + K(String(E.generico)) + '.' + (E.criticos.some(function (c) { var x = c.valor.val(); return !c.valor.irracional && Math.abs(x) <= 4 && Math.abs(2 * x - Math.round(2 * x)) < 1e-9; }) ? ' Try putting the slider at a critical value to see the jump.' : ''));
        } else {
          h1 += aviso('For ' + K(letra + ' = ' + FT(kv)) + ' the rank is ' + K(String(rk)) +
            ', different from the generic rank ' + K(String(E.generico)) + '.');
        }
        if (RMk.menorTestigo) {
          h1 += figMat(Ak, {
            titulo: 'The matrix with ' + letra + ' = ' + nTxt(kv) + ' and its witness minor',
            sub: 'rank = ' + rk + '   ·   witness minor of order ' + RMk.menorTestigo.orden,
            filasSel: RMk.menorTestigo.filas, colsSel: RMk.menorTestigo.cols,
            pie: ['Substituting the parameter leaves an ordinary matrix, and its rank is calculated as usual.'],
            label: 'Matrix with the parameter substituted and its witness minor',
            cap: 'Away from the critical values the witness has the order of the general case; at a critical value every ' +
              'minor of that order vanishes and the witness is smaller: that is the jump in rank.'
          });
        }

        if (E.criticos.length) {
          h1 += titulo('What exactly happens at each critical value');
          E.criticos.forEach(function (c) {
            var cont = caja('Matrix for ' + letra + ' = ' + nTxt(c.valor), cap().matTex(c.matriz));
            cont += '<p class="detc-txt">' + c.descripcion + '</p>';
            cont += S.kvs(['rank: <b>' + c.rango + '</b>', 'generic rank: <b>' + E.generico + '</b>',
              'rank drop: <b>' + (E.generico - c.rango) + '</b>']);
            if (c.estudio && c.estudio.menorTestigo) {
              cont += caja('Witness minor for ' + letra + ' = ' + nTxt(c.valor),
                cap().detTex(c.estudio.menorTestigo.mat) + ' = ' +
                FT(c.estudio.menorTestigo.valor) + ' \\ne 0');
            }
            h1 += '<div class="det-caso"><div class="det-caso-tit">' + letra + ' = ' + nTxt(c.valor) +
              '</div>' + cont + '</div>';
          });
        }
        h1 += parrafo('<b>How to write this in an exam.</b> First the general case, with the minor of ' +
          'highest order as a function of ' + K(letra) + '. Then the equation that makes it zero and its solutions: the ' +
          'critical values. And finally, each critical value substituted and its rank recalculated. The ' +
          'answer is given <b>by cases</b> and always <b>justified</b>.');
        return h1;
      }));
  };

  /* ==================================================================
     9 · Archivo 13 · discuteParam
     ================================================================== */
  R.discuteParam = function (node) {
    var api = S.shell(node, 'Guided discussion of the rank with a parameter',
      'Here you decide. For the matrix with a parameter shown below you have to make four decisions: ' +
      '<b>which order of minor</b> to look at first, <b>what the rank is in the general case</b>, <b>which ' +
      'critical values</b> come out of the equation, and <b>what rank</b> is left at each of them. Write your ' +
      'answers, press <b>Check</b> (or Enter) and the applet validates or corrects each one separately. ' + EJ_PAR + ' The critical values are ' +
      'written separated by spaces (<code>1 -1</code>, and if there are none, <code>none</code>); the ' +
      'ranks, in the same order (<code>2 1</code>). If a critical value is irrational, type it ' +
      'approximately with two decimals (for example, <code>1.41</code>).',
      [
        {
          id: 'P', label: 'Matrix with parameter (one row per line)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Parameter letter', type: 'text', value: 'k', ancho: '8rem' },
        { id: 'orden', label: '1) Order of the minor I look at first', type: 'number', min: 1, max: 6, value: '', ancho: '11rem' },
        { id: 'rgen', label: '2) Rank in the general case', type: 'number', min: 0, max: 6, value: '', ancho: '11rem' },
        { id: 'raices', label: '3) Critical values (or “none”)', type: 'text', value: '', ancho: '11rem' },
        { id: 'rangos', label: '4) Rank at each critical value', type: 'text', value: '', ancho: '11rem' },
        { id: 'comprobar', label: 'Check', type: 'button', click: function (c) { c._chk = true; } },
        { id: 'final', label: 'See the discussion written out', type: 'check', value: true },
        chips([
          {
            txt: 'Classic 3×3 (solved correctly)', tip: 'one critical value, k = 1',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          },
          {
            txt: 'Classic 3×3 (with the typical mistake)', tip: 'forgetting to recalculate the rank at the root',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '2', final: true }
          },
          {
            txt: 'Order 2, two roots', tip: 'k² − 1 = 0 → k = 1 and k = −1',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.dos.replace(/; /g, '\n'), letra: 'k', orden: 2, rgen: 2, raices: '1 -1', rangos: '1 1', final: true }
          },
          {
            txt: 'Mistake: looking at a minor of order 1', tip: 'you have to start with the highest order',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 1, rgen: 3, raices: '1', rangos: '1', final: false }
          },
          {
            txt: 'Matrix 3×4 (non-square)', tip: 'no determinant: minors of order 3',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.tresCuatro.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          },
          {
            txt: 'No critical values', tip: 'the correct answer is “none”',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.sinRaiz.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: 'none', rangos: '', final: true }
          },
          {
            txt: 'Another letter: m', tip: 'the discussion is identical',
            extra: function (c) { c._chk = true; }, set: { P: '1 1 1\n1 m 1\n1 1 m', letra: 'm', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          }
        ])
      ],
      safe(function (v, ctl) {
        var letra = leeLetra(v.letra);
        var s = String(v.P || '').trim();
        if (s === '') {
          throw Error('Type the matrix with a parameter by rows. For example: 1 1 1; 1 k 1; 1 1 k.');
        }
        var MP;
        try {
          MP = cap().matParamDe(s, letra);
        } catch (e) {
          throw Error(e.message + ' Remember the format: 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra + '.');
        }
        if (MP.f > 5 || MP.c > 6) {
          throw Error('This applet works with matrices of up to 5 rows and 6 columns, and you have typed one of size ' +
            MP.f + '×' + MP.c + '.');
        }
        var E = cap().rangoParamEstudio(MP, letra);
        var sinResponder = !String(v.orden).trim() || !String(v.rgen).trim() || !String(v.raices).trim() ||
          (!String(v.rangos).trim() && !/^\s*(none|ninguno|ninguna|no hay|nada)\s*$/i.test(String(v.raices)));
        if (sinResponder) {
          return caja('Matrix with a parameter, of size ' + MP.f + '×' + MP.c, E.matTex) +
            aviso('There are no answers to check yet. Fill in boxes <b>1, 2 and 3</b> and, if there are critical values, box <b>4</b> (if there are none, write “none” in box 3).');
        }
        var firma = [v.P, v.letra, v.orden, v.rgen, v.raices, v.rangos].join('|');
        if (ctl._chk) { ctl._chk = false; ctl._corr = firma; }
        if (ctl._corr !== firma) {
          return caja('Matrix with a parameter, of size ' + MP.f + '×' + MP.c, E.matTex) +
            aviso('Press <b>Check</b> (or Enter) to mark your answers.');
        }
        var mx = E.maximo;
        var ordEl = S.entero(v.orden, 1, 6, 'The order of the minor you look at first');
        var rgenEl = S.entero(v.rgen, 0, 6, 'The rank in the general case');
        var raicesEl = leeListaFrac(v.raices, 'critical values');
        var rangosEl = leeListaEnt(v.rangos, 'the ranks at each critical value', mx);
        var aciertos = 0, deTotal = 4, ok4 = false;

        var h1 = caja('Matrix with a parameter, of size ' + MP.f + '×' + MP.c, E.matTex);
        h1 += parrafo('Remember the plan for a discussion: <b>(1)</b> look at the minor of the highest ' +
          'possible order, <b>(2)</b> give the rank of the general case, <b>(3)</b> solve the equation that makes that ' +
          'minor zero to find the critical values and <b>(4)</b> substitute each critical value and recalculate. ' +
          'Let\'s go one by one.');

        /* --- decisión 1: el orden del menor --- */
        h1 += titulo('Decision 1 · which minor should we look at first?');
        if (ordEl === mx) {
          aciertos++;
          h1 += bien('<b>Correct.</b> The highest possible order is ' +
            K('\\min(' + MP.f + ', ' + MP.c + ') = ' + mx) + ', and that is where you start: if that minor does not ' +
            'vanish, the rank is already maximum and there is nothing else to discuss.');
        } else if (ordEl > mx) {
          h1 += mal('<b>Not possible.</b> In a matrix of size ' + MP.f + '×' + MP.c + ' there are no minors of order ' +
            ordEl + ': the highest possible order is ' + K('\\min(' + MP.f + ', ' + MP.c + ') = ' + mx) +
            ', because there are not enough ' + (MP.f < MP.c ? 'rows' : 'columns') + ' to choose from.');
        } else {
          h1 += mal('<b>You can, but it is not the way.</b> Starting with a minor of order ' + ordEl +
            ' forces you to go up order by order afterwards. The efficient way is to look first at the highest order, ' +
            K(String(mx)) + ': if that minor does not vanish, the rank is maximum and the discussion ends in a ' +
            'single step.');
        }
        if (MP.f === MP.c) {
          var D = cap().detParam(MP, letra);
          h1 += caja('The minor of order ' + mx + ' is the determinant', '\\det(A) = ' + D.polTex);
          if (D.factorTex && D.factorTex !== D.polTex) {
            h1 += caja('Factorized', '\\det(A) = ' + D.factorTex);
          }
        } else {
          h1 += parrafo('This matrix is not square, so <b>it has no determinant</b>: the minor of order ' +
            K(String(mx)) + ' is chosen by removing ' + (MP.c > MP.f ? 'columns' : 'rows') + '.');
        }

        if (E.generico < mx) {
          h1 += aviso('<b>Careful with this matrix:</b> all the minors of order ' + mx + ' are zero for any ' +
            'value of ' + letra + (E.generico === 0 ? ' (all its entries are zero).'
              : ', so the rank never reaches ' + mx + ' and the critical values come from the minors of order ' +
                E.generico + '.'));
        }

        /* --- decisión 2: rango genérico --- */
        h1 += titulo('Decision 2 · the rank in the general case');
        if (rgenEl === E.generico) {
          aciertos++;
          h1 += bien('<b>Correct.</b> For any value of ' + K(letra) + ' (none of the ' +
            'critical ones) the rank is ' + K(String(E.generico)) + '.');
        } else {
          h1 += mal('<b>No.</b> You have written ' + K(String(rgenEl)) + ' and the generic rank is ' +
            K(String(E.generico)) + '. ' + (rgenEl > mx
              ? 'In addition, the rank cannot exceed min(' + MP.f + ', ' + MP.c + ') = ' + mx + '.'
              : 'Substitute any value that is not critical and check it.'));
        }

        var unMenor = MP.f === MP.c && E.generico === mx;
        var ordC = E.generico > 0 ? E.generico : mx;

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
            ? 'The critical values are ' + buenas.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' and ') +
              ', and they are exactly the values for which ' + (unMenor ? 'the minor of order ' + mx + ' is zero' : 'all the minors of order ' + ordC + ' are zero at the same time') + '.'
            : 'There is no critical value: ' + (E.generico === 0 ? 'all the entries are zero, so the rank is 0 for any value of ' + letra + '.'
              : (unMenor ? 'the minor of order ' + mx + ' is not zero for any value of ' + letra
                : 'there is no value of ' + letra + ' for which all the minors of order ' + ordC + ' are zero at the same time') +
              ', so the rank is always ' + E.generico + '.')));
        } else {
          var m3 = '<b>Not yet.</b> ';
          if (faltan.length) {
            m3 += 'You are missing ' +
              faltan.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' and ') + '. ';
          }
          if (sobran.length) {
            m3 += 'However, ' + sobran.map(function (r) { return K(letra + ' = ' + FT(r)); }).join(' and ') +
              ' ' + plural(sobran.length, 'is not a critical value', 'are not critical values') +
              ': there ' + (unMenor ? 'the minor of order ' + mx + ' is not zero' : 'at least one minor of order ' + ordC + ' is non-zero') + '. ';
          }
          m3 += 'The critical values are exactly the values for which ' + (unMenor ? 'the minor of order ' + mx + ' is zero' : 'all the minors of order ' + ordC + ' are zero at the same time') + (buenas.length
              ? ', and in this matrix they are ' + buenas.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' and ') + '.'
              : ', and in this matrix there is none.');
          if (E.generico === 0) {
            m3 = '<b>No.</b> All the entries are zero, so the rank is 0 for any value of ' + letra +
              ': there are no critical values.';
          }
          h1 += mal(m3);
        }
        if (E.criticos.length) {
          h1 += S.tabla(['Critical value', 'Substituted matrix', 'Rank'],
            E.criticos.map(function (c) {
              return [K(letra + ' = ' + FT(c.valor)), K(cap().matTex(c.matriz)), K(String(c.rango))];
            }));
        }

        /* --- decisión 4: el rango en cada valor crítico --- */
        h1 += titulo('Decision 4 · the rank at each critical value');
        if (!buenas.length) {
          if (!rangosEl.length) {
            aciertos++;
            ok4 = true;
            h1 += bien('<b>Correct.</b> Since there are no critical values, there is no rank to recalculate: ' +
              'the box is left empty.');
          } else {
            h1 += mal('<b>No.</b> There are no critical values here, so you do not have to give any separate rank: ' +
              'leave that box empty.');
          }
        } else if (rangosEl.length !== buenas.length) {
          h1 += mal('<b>Data missing.</b> We have ' + buenas.length + ' ' +
            plural(buenas.length, 'critical value', 'critical values') + ' and you have written ' + rangosEl.length +
            ' ' + plural(rangosEl.length, 'rank', 'ranks') + '. Write a rank for each critical value, ' +
            'in the same order as you wrote them.');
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
            ok4 = true;
            h1 += bien('<b>Right:</b> ' + E.criticos.map(function (c) {
              return 'for ' + K(letra + ' = ' + FT(c.valor)) + ' the rank is ' + K(String(c.rango));
            }).join(', and ') + '.');
          } else {
            h1 += mal('<b>Almost:</b> ' + falladas.map(function (x) {
              return 'for ' + K(letra + ' = ' + FT(x.val)) + ' you have written ' + K(String(x.puesto)) +
                ' and the rank is ' + K(String(x.bueno));
            }).join('; ') + '. Substitute the value into the matrix and recalculate the rank of that ' +
              'numerical matrix: this is the most common mistake, taking the generic rank for granted.');
          }
        }

        /* --- marcador --- */
        h1 += titulo('Score for this discussion');
        h1 += S.resultado(K(aciertos + '/' + deTotal), 'correct decisions');
        h1 += S.kvs([
          'order of the minor: <b>' + (ordEl === mx ? 'correct' : 'check') + '</b>',
          'generic rank: <b>' + (rgenEl === E.generico ? 'correct' : 'check') + '</b>',
          'critical values: <b>' + (!faltan.length && !sobran.length ? 'correct' : 'check') + '</b>',
          'rank in each: <b>' + (ok4 ? 'correct' : 'check') + '</b>'
        ]);
        h1 += (aciertos === deTotal
          ? bien('Complete and correct discussion: ' + S.badge('4/4', 'ok') + ' You can copy it just like that in the exam.')
          : aviso('Fix what is pointed out and press <b>Check</b> again.'));

        h1 += figRecta(E.criticos, E.generico, letra, null);

        /* --- la discusión redactada --- */
        if (v.final) {
          h1 += titulo('This is how the discussion is written in an exam');
          var red = '';
          red += '<p class="detc-txt"><b>1) Set-up.</b> The matrix has size ' + MP.f + '×' + MP.c +
            ', so ' + K('\\operatorname{rank}(A) \\le \\min(' + MP.f + ', ' + MP.c + ') = ' + mx) +
            '. We first study a minor of order ' + mx + '.</p>';
          if (E.generico < mx) {
            red += '<p class="detc-txt"><b>2) Equation.</b> All the minors of order ' + mx + ' are zero for any ' +
              'value of ' + letra + (E.generico === 0 ? ': the matrix is a zero matrix and there is nothing to solve.'
                : ', so we study those of order ' + E.generico + ': ' + (E.criticos.length
                  ? 'they are all zero at the same time only if ' + E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' or ') + '.'
                  : 'they are never all zero at the same time.')) + '</p>';
          } else if (MP.f === MP.c) {
            var D2 = cap().detParam(MP, letra);
            red += '<div class="detc-caja">' + KD('\\det(A) = ' + D2.polTex +
              (D2.factorTex && D2.factorTex !== D2.polTex ? ' = ' + D2.factorTex : '')) + '</div>';
            red += '<p class="detc-txt"><b>2) Equation.</b> ' + K('\\det(A) = 0') +
              (E.criticos.length
                ? ' has the ' + plural(E.criticos.length, 'solution', 'solutions') + ' ' +
                  E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' and ') + '.'
                : ' has no solution, so the determinant is never zero.') + '</p>';
          } else {
            red += '<p class="detc-txt"><b>2) Equation.</b> Since the matrix is not square, we need the values for which ' +
              'all the minors of order ' + mx + ' vanish at the same time: ' +
              (E.criticos.length
                ? E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' or ') + '.'
                : 'never, since at least one of them is always non-zero.') + '</p>';
          }
          red += '<p class="detc-txt"><b>3) General case.</b> If ' + K(E.condicionGeneral || letra + ' \\in \\mathbb{R}') +
            ', ' + (E.generico ? 'there is a non-zero minor of order ' + E.generico : 'all the entries are zero') + ', and therefore ' +
            K('\\operatorname{rank}(A) = ' + E.generico) + '.</p>';
          if (E.criticos.length) {
            red += '<p class="detc-txt"><b>4) Special cases.</b></p>';
            E.criticos.forEach(function (c) {
              red += '<p class="detc-txt">For ' + K(letra + ' = ' + FT(c.valor)) + ' the matrix becomes ' +
                K(cap().matTex(c.matriz)) + ', whose rank is ' + K(String(c.rango)) + '. ' +
                S.esc(String(c.descripcion || '')) + '</p>';
            });
          }
          red += '<p class="detc-txt"><b>Answer.</b></p>';
          red += S.tabla(['Case', 'Rank'], E.tabla.map(function (t) {
            return [K(t.condicion), K('\\operatorname{rank}(A) = ' + t.rango)];
          }));
          h1 += '<div class="detc-caja dete-redaccion">' + red + '</div>';
          h1 += !E.criticos.length ? pista('Even if there are no cases to separate, writing “the rank is ' + E.generico +
            '” is not enough: say for which values of ' + letra + ' it holds (here, for all of them) and why.') : pista('Note the order: first the general case and then the special ones. You should never ' +
            'just write “the rank is ' + E.generico + '”: always argue <b>case by case</b> and give the reason ' +
            '(which minor does not vanish).');
        }
        return h1;
      }));
    ['orden', 'rgen', 'raices', 'rangos'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.ctl._chk = true; api.run(); }
      });
    });
    return api;
  };

  /* ==================================================================
     Fin del módulo E
     ================================================================== */
  window.DET.extraE = true;
  if (S.monta) S.monta();
}());
