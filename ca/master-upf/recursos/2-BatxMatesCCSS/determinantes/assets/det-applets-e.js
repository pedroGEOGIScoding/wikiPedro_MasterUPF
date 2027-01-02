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
      console.error('determinants det-applets-e.js necessita det-applets.js carregat abans.');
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
      throw Error('No s\'ha carregat la capa d\'àlgebra matricial (det-applets-alg.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
    }
    if (!S.menoresDeOrden || !S.rangoMenores || !S.rangoParamEstudio) {
      throw Error('No s\'ha carregat la capa de determinants (det-applets-det.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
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
          ? '<div class="mx-bad detc-err dete-err">No hi ha res a mostrar encara: revisa les dades que has escrit.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
        return '<div class="mx-bad detc-err dete-err">' + S.esc(m) + '</div>';
      }
    };
  }

  function caja(label, tex) { return '<div class="detc-caja dete-caja">' + S.expr(label, tex) + '</div>'; }
  function parrafo(html) { return '<p class="detc-txt dete-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="detc-h dete-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="detc-aviso dete-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="detc-pista dete-pista"><b>Pista:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="detc-bien dete-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="detc-mal dete-mal">' + html + '</p>'; }

  /* ------------------------------------------------------------------
     Lectura de entradas
     ------------------------------------------------------------------ */
  var EJ_MAT = 'Escriu la matriu per files, amb els elements separats per espais i files ' +
    'separades per «;» o per un salt de línia. Exemple copiable: <code>1 2 3 4; 2 4 6 8; 1 0 1 0</code>. ' +
    'Valen enters (<code>-2</code>), decimals amb coma (<code>0,5</code>) i fraccions (<code>1/2</code>).';
  var EJ_IDX = 'Les files i columnes es numeren <b>des d\'1</b>: per a prendre la primera i la tercera ' +
    'escriu <code>1 3</code>.';
  var EJ_PAR = 'Una matriu <b>amb paràmetre</b> s\'escriu igual, usant la lletra <code>k</code> a les ' +
    'caselles que la portin. Exemple copiable: <code>1 1 1; 1 k 1; 1 1 k</code>. També valen ' +
    '<code>k-1</code>, <code>2k+3</code> i <code>k^2</code>; el que no val és el paràmetre en el ' +
    'denominador (<code>1/k</code>) ni dos paràmetres diferents.';

  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'la matriu';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Escriu ' + etiqueta + ' per files, separant els elements amb espais i les files ' +
        'amb «;» o amb un salt de línia. Per exemple: 1 2 3 4; 2 4 6 8; 1 0 1 0.');
    }
    var A = cap().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxF + ' files i has escrit ' + A.f +
        '. Suprimeix alguna fila: així tot es veu gran i els càlculs continuen sent instantanis.');
    }
    if (maxC && A.c > maxC) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxC + ' columnes i has escrit ' + A.c +
        '. Suprimeix alguna columna perquè la matriu es llegeixi bé a la pantalla.');
    }
    return A;
  }

  /* Lista de índices escrita por el alumno en BASE 1 -> array base 0. */
  function leeIdx(txtIn, quees, tope, cuantos) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Escriu les ' + quees + ' que agafes, numerades des d\'1 i separades per espais. ' +
        'Per exemple: 1 3.');
    }
    var tk = s.split(/[\s;,]+/).filter(function (t) { return t !== ''; });
    var out = [], vistos = {}, i;
    for (i = 0; i < tk.length; i++) {
      if (!/^\d+$/.test(tk[i])) {
        throw Error('No entenc «' + tk[i] + '» com a nombre de ' + quees.replace(/es$/, 'a') +
          '. Escriu nombres enters positius separats per espais, per exemple 1 3.');
      }
      var x = Number(tk[i]);
      if (x < 1 || x > tope) {
        throw Error('Aquesta matriu només té ' + tope + ' ' + quees + ', numerades d\'1 a ' + tope +
          ', i has escrit ' + x + '.');
      }
      if (vistos[x]) {
        throw Error('No es pot prendre dues vegades la mateixa línia: has repetit el nombre ' + x +
          ' en les ' + quees + '.');
      }
      vistos[x] = true;
      out.push(x - 1);
    }
    if (cuantos !== undefined && out.length !== cuantos) {
      throw Error('Un menor d\'ordre ' + cuantos + ' es forma amb ' + cuantos + ' ' + quees +
        ' exactament, i has escrit ' + out.length + '. Per exemple, per a ordre 2: 1 3.');
    }
    out.sort(function (a, b) { return a - b; });
    return out;
  }

  /* Lista de números exactos (valores del parámetro propuestos). */
  function leeListaFrac(txtIn, etiqueta) {
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '' || /^(cap|ning[uú]|ninguno|ninguna|no n'hi ha|no hay|res|nada|-)$/i.test(s)) return [];
    var tk = s.split(/[\s;]+/).filter(function (t) { return t !== ''; });
    return tk.map(function (t) {
      var u = t.replace(/[−–—]/g, '-');
      if (!/^[+-]?\d+(?:[.,]\d+)?(?:\/\d+)?$/.test(u)) {
        throw Error('No entenc «' + t + '» en ' + etiqueta + '. Escriu enters (−1), decimals amb ' +
          'coma (0,5) o fraccions (3/2), separats per espais. Si no n\'hi ha cap, escriu «cap».');
      }
      return FR(u);
    });
  }

  function leeLetra(txtIn) {
    var s = String(txtIn === undefined ? 'k' : txtIn).trim().toLowerCase();
    if (s === '') s = 'k';
    if (!/^[a-z]$/.test(s)) {
      throw Error('El paràmetre és una sola lletra: escriu k, m, a... (per omissió, k).');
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
        throw Error('No entenc «' + t + '» en ' + etiqueta + '. Un rang és un nombre enter major o ' +
          'igual que 0: escriu per exemple 2 1.');
      }
      var x = Number(t);
      if (x > tope) {
        throw Error('El rang d\'aquesta matriu no pot passar de ' + tope + ', i has escrit ' + x + '.');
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
    var titulo = o.titulo || 'La matriu i el menor triat';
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
    return S.svgWrap(bg + b, W, H, o.label || 'Matriu amb un marcat menor', o.cap || '');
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
    var titulo = o.titulo || 'Comparació';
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
    return S.svgWrap(bg + b, W, H, o.label || 'Barres comparatives', o.cap || '');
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
    var b = S.txt(W / 2, 58, 'Casos del paràmetre ' + letra + ' i rang en cadascun',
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
      b += S.txt(W / 2, y - 70, 'no hi ha cap valor crític: el rang és el mateix per a tot ' + letra,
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
    return S.svgWrap(bg + b, W, H, 'Recta de casos del paràmetre ' + letra,
      'Els punts vermells són els valors crítics: en ells el rang baixa. Entre ells el rang és el genèric.');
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
    return S.shell(node, 'Menor d\'ordre h d\'una matriu',
      'Un <b>menor d\'ordre h</b> d\'una matriu és el determinant de la submatriu quadrada que queda en ' +
      'triar <b>h files</b> i <b>h columnes</b> qualssevol. La matriu de partida <b>no cal que sigui ' +
      'quadrada</b>: l\'única cosa que ha de ser quadrada és la que es tria. ' + EJ_MAT + ' ' + EJ_IDX +
      ' Tria l\'ordre ' + K('h') + ' i escriu quines files i quines columnes prens: la figura ressalta la ' +
      'submatriu dins de la matriu completa i sota apareix aquest menor amb el seu valor.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'h', label: 'Ordre h del menor', type: 'number', min: 1, max: 5, value: 2, ancho: '9rem' },
        { id: 'filas', label: 'Files que prenc', type: 'text', value: '1 3', ancho: '10rem' },
        { id: 'cols', label: 'Columnes que prenc', type: 'text', value: '1 2', ancho: '10rem' },
        { id: 'todos', label: 'Mostra la llista de tots els menors d\'aquest ordre', type: 'check', value: false },
        chips([
          {
            txt: 'Menor d\'ordre 2 en una 3×4', tip: 'el cas més habitual',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 2, filas: '1 3', cols: '1 2', todos: false }
          },
          {
            txt: 'Menor d\'ordre 3 en una 4×5', tip: 'matriu gran, menor d\'ordre 3',
            set: { A: ESC.cuatro5.replace(/; /g, '\n'), h: 3, filas: '1 2 3', cols: '1 3 4', todos: false }
          },
          {
            txt: 'Menor d\'ordre 1', tip: 'un sol element: el menor és el propi nombre',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 1, filas: '2', cols: '3', todos: false }
          },
          {
            txt: 'Menor complementari de a₂₃', tip: 'llevar la fila 2 i la columna 3 d\'una 4×4',
            set: { A: ESC.cuad4.replace(/; /g, '\n'), h: 3, filas: '1 3 4', cols: '1 2 4', todos: false }
          },
          {
            txt: 'Menor nul', tip: 'dues files proporcionals dins del menor',
            set: { A: '1 2 3 4\n2 4 6 8\n1 0 1 0', h: 2, filas: '1 2', cols: '1 2', todos: false }
          },
          {
            txt: 'Amb fraccions', tip: 'els menors surten exactes',
            set: { A: ESC.frac.replace(/; /g, '\n'), h: 2, filas: '1 2', cols: '2 3', todos: true }
          },
          {
            txt: 'Tots els menors d\'ordre 2', tip: 'la llista completa amb els seus valors',
            set: { A: ESC.tres4.replace(/; /g, '\n'), h: 2, filas: '1 3', cols: '1 2', todos: true }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var mx = Math.min(A.f, A.c);
        var h = S.entero(v.h, 1, mx, 'L\'ordre h del menor');
        var fil = leeIdx(v.filas, 'files', A.f, h);
        var col = leeIdx(v.cols, 'columnes', A.c, h);
        var Msub = cap().submatriz(A, fil, col);
        var val = cap().det(Msub);
        var cuantos = cap().cuentaMenores(A.f, A.c, h);

        var h1 = caja('Matriu de partida, de dimensió ' + cap().dimTxt(A) + ' (les cel·les del menor van en un requadre)',
          cap().matTex(A, { marca: marcas(fil, col) }));
        h1 += S.kvs([
          'files: <b>' + A.f + '</b>',
          'columnes: <b>' + A.c + '</b>',
          'ordre del menor: <b>' + h + '</b>',
          'menors d\'ordre ' + h + ' que té la matriu: <b>' + cuantos + '</b>'
        ]);
        h1 += parrafo(h === 1
          ? 'He pres la fila <b>' + lista1(fil) + '</b> i la columna <b>' + lista1(col) + '</b>. Es creuen en una ' +
            'sola cel·la, una submatriu d\'ordre 1, i el seu determinant (el mateix nombre) és el menor.'
          : 'He pres les files <b>' + lista1(fil) + '</b> i les columnes <b>' + lista1(col) + '</b>. Amb aquestes ' + h +
            ' files i aquestes ' + h + ' columnes es forma una submatriu quadrada d\'ordre ' + h +
            ', i el seu determinant és el menor.');
        h1 += caja('Submatriu triada', cap().matTex(Msub));
        h1 += caja('Menor d\'ordre ' + h, cap().detTex(Msub) + ' = ' + FT(val));
        h1 += S.resultado(K(FT(val)), 'valor del menor d\'ordre ' + h);

        if (cero(val)) {
          h1 += aviso(h === 1
            ? 'Aquest menor <b>val 0</b>: l\'element triat és un 0. Un menor nul no serveix com a testimoni del ' +
              'rang: cal provar-ne un altre.'
            : 'Aquest menor <b>val 0</b>. Un menor nul no serveix com a testimoni del rang: cal provar-ne un ' +
              'altre. Fixa\'t que dins de la submatriu hi ha línies nul·les, iguals, proporcionals o combinació ' +
              'de les altres, i per això el determinant s\'anul·la.');
        } else {
          h1 += bien('Aquest menor és <b>diferent de zero</b>, així que el rang de la matriu és <b>almenys ' + h +
            '</b>: ' + (h === 1 ? 'n\'hi ha prou que hi hagi un element diferent de zero.'
              : 'ja hem trobat ' + h + ' files i ' + h + ' columnes que es «sostenen» entre si.'));
        }

        h1 += figMat(A, {
          titulo: 'El menor d\'ordre ' + h + ' dins de la matriu',
          sub: (h === 1 ? 'fila ' : 'files ') + lista1(fil) + '   ·   ' + (h === 1 ? 'columna ' : 'columnes ') + lista1(col) +
            '   · valor del menor = ' + nTxt(val),
          filasSel: fil, colsSel: col,
          notas: A.a.map(function (_, i) { return fil.indexOf(i) >= 0 ? 'fila triada' : ''; }),
          pie: ['Només les cel·les que estan alhora en una fila triada i en una columna triada formen el menor.'],
          label: 'Menor d\'ordre ' + h + ' ressaltat dins de la matriu',
          cap: h === 1 ? 'La fila i la columna triades es creuen en una sola cel·la: aquesta és la submatriu d\'ordre 1.'
            : 'Les ' + h + ' files i les ' + h + ' columnes triades es creuen en ' + (h * h) +
              ' cel·les: són les de la submatriu de la qual estem calculant el determinant.'
        });

        /* El menor complementario es un caso particular. */
        h1 += titulo('El menor complementari és un cas particular d\'això');
        if (A.f === A.c && h === A.f - 1 && A.f >= 2) {
          var falF = -1, falC = -1, i;
          for (i = 0; i < A.f; i++) if (fil.indexOf(i) < 0) falF = i;
          for (i = 0; i < A.c; i++) if (col.indexOf(i) < 0) falC = i;
          var alfa = cap().menorComp(A, falF, falC);
          h1 += parrafo('Has pres <b>totes les files menys la ' + (falF + 1) + '</b> i <b>totes les ' +
            'columnes menys la ' + (falC + 1) + '</b>. Això és exactament suprimir la fila ' + (falF + 1) +
            ' i la columna ' + (falC + 1) + ', és a dir, el <b>menor complementari</b> de l\'element ' +
            K('a_{' + (falF + 1) + (falC + 1) + '}') + ':');
          h1 += caja('Menor complementari', '\\alpha_{' + (falF + 1) + (falC + 1) + '} = ' +
            cap().detTex(Msub) + ' = ' + FT(alfa));
          h1 += bien('Coincideix amb el menor que acabes de calcular: ' + K(FT(val)) + '. El menor ' +
            'complementari de l\'apartat 2.5 no és més que un menor d\'ordre ' + h + ' triat d\'una ' +
            'forma molt concreta.');
        } else {
          h1 += parrafo('En una matriu quadrada d\'ordre ' + K('n') + ', si es prenen <b>totes les files ' +
            'menys una</b> i <b>totes les columnes menys una</b>, el menor d\'ordre ' + K('n-1') +
            ' que surt és el <b>menor complementari</b> ' + K('\\alpha_{ij}') + ' de l\'element ' +
            K('a_{ij}') + ' que s\'ha deixat fora. Aquí hi ha la connexió amb l\'apartat 2.5: ' +
            'els menors complementaris són només uns quants dels molts menors que té la matriu.');
          if (A.f === A.c) {
            h1 += pista('Prova amb ' + K('h = ' + (A.f - 1)) + ' i deixa fora una sola fila i una sola ' +
              'columna: l\'applet reconeixerà el menor complementari i te\'l dirà.');
          } else {
            h1 += pista('Aquesta matriu és de ' + cap().dimTxt(A) + ', així que no és quadrada i no té ' +
              'menors complementaris en el sentit de l\'apartat 2.5; menors d\'ordre ' + h +
              ', en canvi, té ' + cuantos + '.');
          }
        }

        if (v.todos) {
          var L = cap().menoresDeOrden(A, h);
          h1 += titulo('Els ' + L.length + ' ' + plural(L.length, 'menor', 'menors') + ' d\'ordre ' + h);
          h1 += parrafo('Cada fila de la taula és una elecció diferent de ' + h + ' files i ' + h +
            ' columnes. El recompte surt del nombre combinatori: ' +
            K('\\binom{' + A.f + '}{' + h + '} \\cdot \\binom{' + A.c + '}{' + h + '} = ' +
              comb(A.f, h) + ' \\cdot ' + comb(A.c, h) + ' = ' + cuantos) + '.');
          var tbl = L.map(function (m, q) {
            var esEl = String(m.filas1) === String(fil.map(function (x) { return x + 1; })) &&
              String(m.cols1) === String(col.map(function (x) { return x + 1; }));
            return {
              celdas: [
                String(q + 1),
                (h === 1 ? 'fila ' : 'files ') + m.filas1.join(', '),
                (h === 1 ? 'columna ' : 'columnes ') + m.cols1.join(', '),
                K(FT(m.valor)),
                m.nulo ? S.badge('nul', 'no') : S.badge('no nul', 'si') + (esEl ? ' · el triat' : '')
              ],
              clase: m.nulo ? 'detc-ko' : 'detc-ok'
            };
          });
          h1 += S.tabla(['Núm.', 'Files', 'Columnes', 'Valor del menor', 'Nul?'], tbl);
          var noNulos = L.filter(function (m) { return !m.nulo; }).length;
          h1 += parrafo('Dels ' + L.length + ', hi ha <b>' + noNulos + '</b> diferents de zero. Per al ' +
            'rang n\'hi ha prou amb trobar <b>un</b>: no cal calcular-los tots, i d\'això s\'ocupa el ' +
            'mètode dels orlats.');
        } else {
          h1 += pista('Marca la casella «Visualitza la llista de tots els menors d\'aquest ordre» per a veure els ' +
            cuantos + ' menors d\'ordre ' + h + ' amb el seu valor.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     2 · Archivo 10 · cuentaMenores
     ================================================================== */
  R.cuentaMenores = function (node) {
    return S.shell(node, 'Quants menors té una matriu',
      'Per a formar un menor d\'ordre ' + K('h') + ' cal triar ' + K('h') + ' files d\'entre les ' +
      K('m') + ' que hi ha i ' + K('h') + ' columnes d\'entre les ' + K('n') + ', i l\'ordre en què es triïn ' +
      'no importa: per això el nombre de menors d\'ordre ' + K('h') + ' és ' +
      K('\\binom{m}{h} \\cdot \\binom{n}{h}') + '. Tria les dimensions i l\'applet desenvolupa el ' +
      'combinatori, fa el recompte de cada ordre i suma el total. Si vols comprovar-ho sobre una ' +
      'matriu concreta, escriu-la a baix (exemple copiable: <code>1 2 3 4; 2 4 6 8; 1 0 1 0</code>) i ' +
      'marca la casella de comprovació: l\'applet compta els menors de debò i compara.',
      [
        { id: 'm', label: 'Files m', type: 'number', min: 1, max: 6, value: 3, ancho: '8rem' },
        { id: 'n', label: 'Columnes n', type: 'number', min: 1, max: 6, value: 4, ancho: '8rem' },
        {
          id: 'A', label: 'Matriu per a comprovar (opcional)', type: 'textarea', rows: 3,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '15rem'
        },
        { id: 'comprueba', label: 'Compta els menors d\'aquesta matriu de veritat', type: 'check', value: true },
        chips([
          { txt: 'Matriu 3×3', tip: 'el cas del determinant d\'ordre 3', set: { m: 3, n: 3, A: '1 2 3\n4 5 6\n7 8 10', comprueba: true } },
          { txt: 'Matriu 3×4', tip: 'la matriu d\'un sistema de 3 equacions', set: { m: 3, n: 4, A: ESC.tres4.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matriu 4×4', tip: '69 menors en total', set: { m: 4, n: 4, A: ESC.cuad4.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matriu 4×5', tip: 'moltíssims menors', set: { m: 4, n: 5, A: ESC.cuatro5.replace(/; /g, '\n'), comprueba: true } },
          { txt: 'Matriu 5×5', tip: 'el recompte es dispara', set: { m: 5, n: 5, A: '1 0 0 0 0\n0 1 0 0 0\n0 0 1 0 0\n0 0 0 1 0\n0 0 0 0 1', comprueba: false } },
          { txt: 'Matriu 2×6', tip: 'poques files, moltes columnes', set: { m: 2, n: 6, A: '1 2 3 4 5 6\n2 4 6 8 10 12', comprueba: true } },
          { txt: 'Matriu 1×4', tip: 'només hi ha menors d\'ordre 1', set: { m: 1, n: 4, A: '3 -1 0 5', comprueba: true } }
        ])
      ],
      safe(function (v) {
        var m = S.entero(v.m, 1, 6, 'El nombre de files m');
        var n = S.entero(v.n, 1, 6, 'El nombre de columnes n');
        var mx = Math.min(m, n), h, total = 0;

        var h1 = parrafo('Una matriu de <b>' + m + '×' + n + '</b> té menors de tots els ordres des de ' +
          K('h = 1') + ' fins a ' + K('h = \\min(' + m + ', ' + n + ') = ' + mx) + ': per sobre d\'aquest ordre ' +
          'no hi ha prou files o prou columnes per a triar, així que <b>no existeixen</b>.');
        h1 += caja('Nombre de menors d\'ordre h',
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
        h1 += S.tabla(['Ordre h', 'Elecció de les h files', 'Elecció de les h columnes', 'Menors d\'ordre h'], filas);
        h1 += S.resultado(K(String(total)), 'menors en total, de tots els ordres');

        h1 += figBarras(serie.map(function (s) {
          return {
            etq: 'ordre ' + s.orden, valor: s.valor,
            col: s.orden === mx ? COL.rojo : COL.azul,
            extra: s.orden === mx ? 'menors de l\'ordre més alt' : ''
          };
        }), {
          titulo: 'Quants menors hi ha de cada ordre en una matriu ' + m + '×' + n,
          sub: 'total: ' + total + ' ' + plural(total, 'menor', 'menors'),
          pie: ['L\'ordre més alt possible és mín(' + m + ', ' + n + ') = ' + mx + '.'],
          label: 'Nombre de menors de cada ordre',
          cap: (function () {
            var mv = 0, os = [];
            serie.forEach(function (s) {
              if (s.valor > mv) { mv = s.valor; os = [s.orden]; } else if (s.valor === mv) os.push(s.orden);
            });
            if (mx === 1) return 'Només hi ha menors d\'ordre 1: ' + total + ' en total.';
            return (os.length === 1 ? 'L\'ordre amb més menors és el ' + os[0] + ' (' + mv + ').'
              : 'Els ordres amb més menors són el ' + os.join(' i el ') + ' (' + mv + ' cadascun).') +
              ' En matrius grans, el recompte es dispara en els ordres intermedis.';
          })()
        });

        var Amx = null;
        if (v.comprueba) {
          Amx = leeM(v.A, 'la matriu de comprovació', 6, 6);
          if (Amx.f !== m || Amx.c !== n) {
            throw Error('La matriu que has escrit és de ' + cap().dimTxt(Amx) + ' i les dimensions ' +
              'triades a dalt són ' + m + '×' + n + '. Ajusta les caselles de files i columnes, o canvia ' +
              'la matriu, perquè coincideixin.');
          }
          h1 += titulo('Comprovació sobre una matriu concreta');
          h1 += caja('Matriu de comprovació, de dimensió ' + cap().dimTxt(Amx), cap().matTex(Amx));
          var tb2 = [], totNul = 0;
          for (h = 1; h <= mx; h++) {
            var L = cap().menoresDeOrden(Amx, h);
            var nul = L.filter(function (x) { return x.nulo; }).length;
            totNul += nul;
            tb2.push({
              celdas: [
                String(h), String(comb(m, h) * comb(n, h)), String(L.length),
                String(L.length - nul), String(nul),
                L.length === comb(m, h) * comb(n, h) ? S.badge('coincideix', 'si') : S.badge('no coincideix', 'no')
              ],
              clase: L.length === comb(m, h) * comb(n, h) ? 'detc-ok' : 'detc-ko'
            });
          }
          h1 += S.tabla(['Ordre h', 'Fórmula', 'Comptats de veritat', 'No nuls', 'Nuls', 'Quadra?'], tb2);
          h1 += bien('El recompte que dona la fórmula i el nombre de menors que hi ha de veritat coincideixen en ' +
            'tots els ordres. ' + (totNul
              ? 'Fixa\'t a més en quants d\'ells <b>valen 0</b>: buscar-ne a cegues un de no nul pot fer perdre molt ' +
                'de temps.'
              : 'En aquesta matriu cap menor val 0; en d\'altres en valen 0 molts, i buscar-ne a cegues un de no ' +
                'nul pot fer perdre molt de temps.'));
        }

        h1 += titulo('Per què el mètode dels orlats evita calcular-los tots');
        var mxT = total;
        var costeOrl = 0;
        for (h = 1; h <= mx; h++) costeOrl += (m - h + 1) * (n - h + 1);
        h1 += parrafo('Calcular el rang «per definició» obligaria, en el pitjor dels casos, a mirar els ' +
          '<b>' + mxT + '</b> menors d\'aquesta matriu. El <b>mètode dels orlats</b> no fa això: part d\'' +
          'un element no nul (un menor d\'ordre 1) i en cada pas només mira els menors que s\'obtenen ' +
          'afegint-li <b>una fila i una columna</b>. Si un menor no nul d\'ordre ' + K('h') + ' té ' +
          'tots els seus orlats nuls, el rang és ' + K('h') + ' i s\'atura; i si algun és no nul, es puja d\'' +
          'ordre amb aquest.');
        h1 += S.kvs([
          'menors de la matriu: <b>' + mxT + '</b>',
          'determinants que mira el mètode dels orlats, com a molt: <b>' + costeOrl + '</b>',
          'un menor no nul d\'ordre h obliga a mirar només <b>(m − h)·(n − h)</b> orlats'
        ]);
        h1 += parrafo('A més, el mètode <b>certifica</b> el resultat: si tots els orlats d\'un menor no ' +
          'nul d\'ordre ' + K('h') + ' són zero, ja està demostrat que no hi ha cap menor d\'ordre ' +
          K('h+1') + ' diferent de zero, sense necessitat de calcular-los.');
        return h1;
      }));
  };

  /* ==================================================================
     3 · Archivo 11 · rangoDef
     ================================================================== */
  R.rangoDef = function (node) {
    return S.shell(node, 'El rang per definició',
      'El <b>rang</b> d\'una matriu és l\'<b>ordre del major menor no nul</b> que té. Aplicar la ' +
      'definició al peu de la lletra consisteix a començar per l\'ordre més alt possible, ' +
      K('\\min(m, n)') + ', i anar baixant fins a trobar un menor diferent de zero: aquest ordre és el rang, ' +
      'i aquest menor és el <b>menor testimoni</b>. ' + EJ_MAT + ' L\'applet mostra els menors que va provant, ' +
      'per què es deté, i comprova les dues propietats bàsiques: ' +
      K('\\operatorname{rg}(A) \\le \\min(m, n)') + ' i ' + K('\\operatorname{rg}(A) = \\operatorname{rg}(A^t)') + '.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'tope', label: 'Menors que es mostren per ordre', type: 'number', min: 1, max: 20, value: 6, ancho: '11rem' },
        { id: 'trans', label: 'Comprova també amb la transposada', type: 'check', value: true },
        chips([
          { txt: 'Rang 2 en una 3×4', tip: 'una fila és doble d\'una altra', set: { A: ESC.tres4.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Rang màxim 3', tip: 'hi ha un menor d\'ordre 3 no nul', set: { A: ESC.rango3.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Rang 1', tip: 'totes les files proporcionals', set: { A: ESC.rango1.replace(/; /g, '\n'), tope: 8, trans: true } },
          { txt: 'Matriu nul·la · rang 0', tip: 'no hi ha cap menor no nul', set: { A: ESC.nula.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Matriu 4×5', tip: 'la fita és mín(4, 5) = 4', set: { A: ESC.cuatro5.replace(/; /g, '\n'), tope: 4, trans: false } },
          { txt: 'Quadrada 4×4 singular', tip: 'determinant 0, rang menor que 4', set: { A: ESC.cuad4.replace(/; /g, '\n'), tope: 4, trans: true } },
          { txt: 'Amb fraccions', tip: 'aritmètica exacta', set: { A: ESC.frac.replace(/; /g, '\n'), tope: 6, trans: true } },
          { txt: 'Matriu 2×3 de rang 1', tip: 'dues files proporcionals', set: { A: ESC.dosTres.replace(/; /g, '\n'), tope: 6, trans: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var tope = S.entero(v.tope, 1, 20, 'El nombre de menors que es mostren');
        var D = rangoPorDefinicion(A, tope);
        var rg = D.rango, mx = D.maximo;
        var rgGauss = cap().rango(A);

        var h1 = caja('Matriu de partida, de dimensió ' + cap().dimTxt(A), cap().matTex(A));
        h1 += S.kvs([
          'files m = <b>' + A.f + '</b>',
          'columnes n = <b>' + A.c + '</b>',
          'ordre màxim possible mín(m, n) = <b>' + mx + '</b>',
          'menors d\'ordre ' + mx + ': <b>' + cap().cuentaMenores(A.f, A.c, mx) + '</b>'
        ]);

        h1 += titulo('La cerca, ordre per ordre, de major a menor');
        D.niveles.forEach(function (niv, q) {
          var uno = niv.orden === 1;
          var cuerpo = '<p>Ordre <b>' + niv.orden + '</b>: hi ha <b>' + niv.total + '</b> ' +
            plural(niv.total, 'menor', 'menors') + ' d\'aquest ordre' +
            (niv.hallado
              ? (niv.total === 1 ? ', i no és nul.' : niv.probados === 1 ? ', i el primer que provem ja és diferent de zero.'
                : ', i hem hagut de provar-ne ' + niv.probados + ' fins a trobar-ne un de no nul.')
              : (niv.total === 1 ? ', i l\'hem comprovat.' : ', i els hem comprovat tots.')) + '</p>';
          var tb = niv.muestra.map(function (mm, i) {
            return {
              celdas: [
                String(niv.num[i]),
                (uno ? 'fila ' : 'files ') + mm.filas1.join(', ') + (uno ? ' · columna ' : ' · columnes ') + mm.cols1.join(', '),
                K(cap().detTex(mm.mat) + ' = ' + FT(mm.valor)),
                mm.nulo ? S.badge('val 0', 'no') : S.badge('diferent de 0', 'si')
              ],
              clase: mm.nulo ? 'detc-ko' : 'detc-ok'
            };
          });
          cuerpo += S.tabla(['Núm.', 'Files i columnes triades', 'Menor i valor', 'Resultat'], tb);
          var ocultos = niv.probados - niv.muestra.length;
          if (ocultos > 0) cuerpo += '<p class="detc-txt">Per no allargar la taula, ' +
            (ocultos === 1 ? 'no es mostra 1 menor, que val 0.' : 'no es mostren ' + ocultos + ' menors; tots valen 0.') + '</p>';
          if (niv.hallado) {
            cuerpo += '<p class="detc-bien"><b>Aquí s\'atura.</b> El menor de ' + (uno ? 'la fila ' : 'les files ') +
              niv.hallado.filas1.join(', ') + (uno ? ' i la columna ' : ' i les columnes ') + niv.hallado.cols1.join(', ') +
              ' val ' + K(FT(niv.hallado.valor)) + ' i és diferent de zero: hi ha un menor no nul d\'ordre ' +
              niv.orden + ' i cap d\'ordre major, per tant el rang és <b>' + niv.orden + '</b>.</p>';
          } else {
            cuerpo += '<p class="detc-aviso">' + (niv.total === 1 ? 'Val 0' : 'Tots valen 0') + ': el rang <b>no arriba a ' + niv.orden +
              '</b>. Baixem un ordre i tornem a provar.</p>';
          }
          h1 += S.paso(q === 0 ? 'ordre ' + niv.orden : String(niv.orden), cuerpo,
            niv.hallado ? 'detc-paso-ind' : 'detc-paso-dep');
        });

        if (!D.testigo) {
          h1 += aviso('No hi ha <b>cap</b> menor diferent de zero, ni tan sols d\'ordre 1: tots els ' +
            'elements són 0. La matriu és la matriu nul·la i el seu rang és <b>0</b>. És l\'únic cas en ' +
            'què el rang val 0.');
          h1 += S.resultado(K('\\operatorname{rg}(A) = 0'), 'matriu nul·la');
        } else {
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + rg), 'ordre del major menor no nul');
          h1 += caja('Menor testimoni (' + (rg === 1 ? 'fila ' : 'files ') + D.testigo.filas1.join(', ') + (rg === 1 ? ', columna ' : ', columnes ') +
            D.testigo.cols1.join(', ') + ')',
            cap().detTex(D.testigo.mat) + ' = ' + FT(D.testigo.valor) + ' \\ne 0');
          h1 += figMat(A, {
            titulo: 'El menor testimoni del rang',
            sub: 'ordre ' + rg + '   ·   valor = ' + nTxt(D.testigo.valor) + ' ≠ 0',
            filasSel: D.testigo.filas, colsSel: D.testigo.cols,
            notas: A.a.map(function (_, i) {
              return D.testigo.filas.indexOf(i) >= 0 ? 'fila del menor testimoni' : '';
            }),
            pie: ['rg(A) = ' + rg + '   · mín(m, n) = ' + mx],
            label: 'Menor testimoni del rang ressaltat',
            cap: 'N\'hi ha prou amb <b>un</b> menor no nul d\'ordre ' + rg + ' per a assegurar que el rang és almenys' +
              ' ' + rg + '; i com tots els d\'ordre major són nuls, el rang és exactament ' + rg + '.'
          });
        }

        h1 += titulo('Les dues propietats que cal tenir sempre presents');
        h1 += caja('Fita del rang', '\\operatorname{rg}(A) \\le \\min(m, n) = \\min(' + A.f + ', ' + A.c +
          ') = ' + mx);
        h1 += parrafo('Aquí ' + K('\\operatorname{rg}(A) = ' + rg) + ' i ' + K(rg + ' \\le ' + mx) +
          ': la fita es compleix' + (rg === mx ? ' amb igualtat, així que el rang és <b>màxim</b>.'
            : ', i a més és <b>estricta</b>, senyal que alguna línia depèn de les altres.'));
        h1 += bien('Comprovació amb l\'altre mètode: esglaonant per Gauss ' +
          K('\\operatorname{rg}(A) = ' + rgGauss) + ', el mateix nombre.');
        if (v.trans) {
          var At = cap().matTrans(A);
          var Dt = rangoPorDefinicion(At, 1);
          h1 += caja('Transposada, de dimensió ' + cap().dimTxt(At), cap().matTex(At));
          h1 += S.kvs([
            'rg(A) = <b>' + rg + '</b>',
            'rg(Aᵗ) = <b>' + Dt.rango + '</b>',
            Dt.rango === rg ? 'coincideixen, com havia de ser' : 'no coincideixen'
          ]);
          h1 += parrafo('En transposar, cada menor de ' + K('A') + ' es converteix en un menor de ' +
            K('A^t') + ' amb les files i les columnes canviades de paper, i el determinant no canvia ' +
            'perquè ' + K('|M^t| = |M|') + '. Per això ' + K('\\operatorname{rg}(A) = \\operatorname{rg}(A^t)') +
            ': tant és treballar per files o per columnes.');
        }
        h1 += figBarras([
          { etq: 'files m', valor: A.f, col: COL.azul },
          { etq: 'columnes n', valor: A.c, col: COL.teal },
          { etq: 'fita mín(m, n)', valor: mx, col: COL.naranja },
          { etq: 'rang', valor: rg, col: rg === mx ? COL.verde : COL.rojo, extra: rg === mx ? 'màxim' : 'no màxim' }
        ], {
          titulo: 'El rang davant de la seva fita',
          sub: 'rg(A) ≤ mín(m, n)',
          pie: ['El rang mai pot passar del nombre de files ni del de columnes.'],
          label: 'Rang comparat amb el nombre de files i columnes',
          cap: 'Quan el rang és igual a mín(m, n) es diu que la matriu té <b>rang màxim</b>.'
        });
        return h1;
      }));
  };

  /* ==================================================================
     4 · Archivo 11 · rangoVsGauss
     ================================================================== */
  R.rangoVsGauss = function (node) {
    var st = { hechas: 0, iguales: 0, fallos: [], semilla: 20260911, ultima: null };
    return S.shell(node, 'Els dos camins per al rang donen el mateix',
      'El rang es pot calcular de dues maneres: <b>esglaonant per Gauss</b> i comptant les files no ' +
      'nul·les, o buscant el <b>menor no nul de major ordre</b>. Els dos camins porten sempre al mateix ' +
      'nombre. ' + EJ_MAT + ' A l\'esquerra veuràs l\'esglaonament amb els seus passos i a la dreta el menor ' +
      'testimoni. Amb el botó <b>«Comprova mil matrius a l\'atzar»</b> l\'applet genera mil matrius de ' +
      'dimensions variades, incloses les no quadrades, i comprova que els dos mètodes coincideixen en ' +
      'totes: el comptador queda a la vista.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'pasos', label: 'Mostra tots els passos de Gauss', type: 'check', value: true },
        {
          id: 'mil', label: 'Comprova mil matrius a l\'atzar', type: 'button',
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
                st.fallos.push(cap().matTxt(A) + ' → Gauss ' + r1 + ', menors ' + r2);
              }
              dims[f + '×' + c] = (dims[f + '×' + c] || 0) + 1;
            }
            st.ultima = { dims: dims };
          }
        },
        {
          id: 'reinicia', label: 'Reinicia el comptador', type: 'button',
          click: function () { st.hechas = 0; st.iguales = 0; st.fallos = []; st.ultima = null; }
        },
        chips([
          { txt: 'Rang 2 en una 3×4', tip: 'una fila és doble d\'una altra', set: { A: ESC.tres4.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rang màxim 3', tip: 'cap fila s\'anul·la en esglaonar', set: { A: ESC.rango3.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Rang 1', tip: 'dues files es converteixen en zeros', set: { A: ESC.rango1.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Matriu nul·la', tip: 'rang 0 pels dos camins', set: { A: ESC.nula.replace(/; /g, '\n'), pasos: true } },
          { txt: 'Quadrada 4×4 singular', tip: 'determinant 0: el rang no és 4', set: { A: ESC.cuad4.replace(/; /g, '\n'), pasos: false } },
          { txt: 'Matriu 4×5', tip: 'dimensions diferents', set: { A: ESC.cuatro5.replace(/; /g, '\n'), pasos: false } },
          { txt: 'Amb fraccions', tip: 'aritmètica exacta, sense decimals', set: { A: ESC.frac.replace(/; /g, '\n'), pasos: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var G = cap().rangoPasos(A);
        var RM = cap().rangoMenores(A);
        var mx = Math.min(A.f, A.c);

        var h1 = caja('Matriu de partida, de dimensió ' + cap().dimTxt(A), cap().matTex(A));

        h1 += '<div class="ap-grid2">';
        /* --- columna izquierda: Gauss --- */
        var izq = titulo('Camí 1 · esglaonar per Gauss');
        izq += parrafo('Les operacions elementals de files <b>no canvien el rang</b>. Al final es compten ' +
          'les files que no són de zeros.');
        if (v.pasos) {
          G.pasos.forEach(function (p, i) {
            izq += S.paso(i === 0 ? 'inici' : String(i),
              '<p>' + p.desc + '</p>' + (p.op ? '<div class="detc-op">' + KD(p.op) + '</div>' : '') +
              '<div class="detc-caja">' + KD(cap().matTex(p.M)) + '</div>',
              i === 0 ? 'detc-paso0' : '');
          });
        } else {
          izq += caja('Matriu esglaonada', cap().matTex(G.fin));
        }
        izq += S.kvs([
          'files no nul·les: <b>' + G.rango + '</b>',
          'files nul·les: <b>' + G.filasNulas.length + '</b>',
          'pivotes: <b>' + G.pivotes.length + '</b>'
        ]);
        izq += parrafo(S.texifica(G.resumen));
        h1 += '<div class="det-col">' + izq + '</div>';

        /* --- columna derecha: menores --- */
        var der = titulo('Camí 2 · el menor no nul de major ordre');
        der += parrafo('Es busca un menor diferent de zero del major ordre possible. Aquí l\'ordre màxim és ' +
          K('\\min(' + A.f + ', ' + A.c + ') = ' + mx) + '.');
        RM.pasos.forEach(function (p, i) {
          der += S.paso(String(i + 1), '<p>' + p.descripcion + '</p>' +
            (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : ''),
            p.tipo === 'todosNulos' ? 'detc-paso-dep' : '');
        });
        if (RM.menorTestigo) {
          der += caja('Menor testimoni, d\'ordre ' + RM.menorTestigo.orden,
            cap().detTex(RM.menorTestigo.mat) + ' = ' + FT(RM.menorTestigo.valor) + ' \\ne 0');
        } else {
          der += aviso('No hi ha cap menor no nul: la matriu és nul·la i el seu rang és 0.');
        }
        h1 += '<div class="det-col">' + der + '</div>';
        h1 += '</div>';

        /* --- comparación --- */
        h1 += titulo('Coincideixen?');
        h1 += S.tabla(['Mètode', 'Què es compta', 'Rang'], [
          ['Gauss', 'files no nul·les de l\'esglaonada', K(String(G.rango))],
          ['Menors', 'ordre del major menor no nul', K(String(RM.rango))]
        ]);
        if (G.rango === RM.rango) {
          h1 += bien('Els dos camins donen <b>' + G.rango + '</b>. No és casualitat: esglaonar no canvia el ' +
            'rang, i el nombre de files no nul·les d\'una matriu esglaonada és just l\'ordre del major menor ' +
            'no nul que té (el que formen les columnes dels pivots).');
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + G.rango), 'pels dos mètodes');
        } else {
          h1 += mal('Els dos camins donen nombres diferents (' + G.rango + ' i ' + RM.rango +
            '). Això no pot passar: si ho veus, avisa el professor amb la matriu que has escrit.');
        }
        if (RM.menorTestigo) {
          h1 += figMat(A, {
            titulo: 'El menor testimoni i les files no nul·les',
            sub: 'Gauss: ' + G.rango + ' ' + plural(G.rango, 'fila no nul·la', 'files no nul·les') +
              '   · menors: menor no nul d\'ordre ' + RM.rango,
            filasSel: RM.menorTestigo.filas, colsSel: RM.menorTestigo.cols,
            notas: A.a.map(function (_, i) {
              return G.filasNulas.some(function (k) { return G.orden[k] === i; }) ? 's\'anul·la en esglaonar' : 'sobreviu en esglaonar';
            }),
            pie: ['Els dos mètodes coincideixen: rg(A) = ' + G.rango],
            label: 'Menor testimoni del rang i files que sobreviuen a l\'esglaonar',
            cap: 'Les files que no s\'anul·len en esglaonar són tantes com l\'ordre del menor testimoni. Quina s\'anul·la depèn de les operacions (també dels intercanvis); el que no canvia és quantes en queden.'
          });
        }

        /* --- comprobador masivo --- */
        h1 += titulo('Comprovació massiva: mil matrius a l\'atzar');
        h1 += parrafo('Fes clic al botó <b>«Comprova mil matrius a l\'atzar»</b>: l\'applet genera mil matrius ' +
          'de dimensions entre 1×1 i 4×5 (moltes d\'elles <b>no quadrades</b>) amb entrades enteres de −3 a ' +
          '3, calcula el rang per Gauss i pel mètode dels menors, i compara els dos nombres.');
        if (!st.hechas) {
          h1 += pista('Encara no has fet clic al botó. Cada clic afegeix mil comprovacions més al ' +
            'comptador; amb l\'altre botó es reinicia.');
        } else {
          h1 += S.kvs([
            'matrius comprovades: <b>' + st.hechas + '</b>',
            'coincidències: <b>' + st.iguales + '</b>',
            'discrepàncies: <b>' + (st.hechas - st.iguales) + '</b>',
            'percentatge d\'acord: <b>' + S.nc(100 * st.iguales / st.hechas, 2) + ' %</b>'
          ]);
          h1 += S.resultado(K(st.iguales + ' / ' + st.hechas), 'vegades que els dos mètodes han coincidit');
          if (st.hechas === st.iguales) {
            h1 += bien('<b>Ni una sola discrepància</b> en ' + st.hechas + ' matrius. Els dos mètodes ' +
              'calculen el mateix perquè són dues maneres de comptar les línies independents.');
          } else {
            h1 += mal('Han sortit ' + (st.hechas - st.iguales) + ' discrepàncies: ' +
              st.fallos.map(function (t) { return '<code>' + S.esc(t) + '</code>'; }).join(', ') + '.');
          }
          if (st.ultima) {
            var dims = Object.keys(st.ultima.dims).sort();
            h1 += parrafo('Dimensions que han sortit en l\'última tanda: ' +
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
    return S.shell(node, 'El mètode dels orlats, pas a pas',
      'El mètode dels orlats calcula el rang sense mirar tots els menors. La cadena sempre és la ' +
      'mateixa: <b>buscar un element diferent de zero</b> (menor d\'ordre 1), <b>orlar-lo</b> amb una fila i ' +
      'una columna més, i llavors decidir: si algun dels orlats és diferent de zero, es puja d\'ordre ' +
      'amb ell; i si <b>tots</b> els orlats són zero, el rang és l\'ordre del menor que ja teníem i ' +
      's\'atura. ' + EJ_MAT + ' Usa el botó <b>«Pas següent»</b> per a avançar d\'un en un.',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 -1 3\n2 4 1 0\n3 6 0 3', ancho: '17rem'
        },
        { id: 'fig', label: 'Mostra la figura de cada pas', type: 'check', value: true },
        {
          id: 'sig', label: 'Pas següent', type: 'button',
          click: function () { st.paso = st.paso + 1; }
        },
        {
          id: 'ant', label: 'Pas anterior', type: 'button',
          click: function () { st.paso = Math.max(1, st.paso - 1); }
        },
        {
          id: 'todo', label: 'Mostra tots els passos', type: 'button',
          click: function () { st.paso = 99; }
        },
        {
          id: 'ini', label: 'Torna al principi', type: 'button',
          click: function () { st.paso = 1; }
        },
        chips([
          { txt: 'Matriu 3×4 de rang 2', tip: 'l\'exemple resolt 1', set: { A: ESC.ejemplo1.replace(/; /g, '\n'), fig: true } },
          { txt: 'Rang màxim 3', tip: 's\'orla dues vegades amb èxit', set: { A: ESC.rango3.replace(/; /g, '\n'), fig: true } },
          { txt: 'Rang 1', tip: 'tots els orlats del primer element són nuls', set: { A: ESC.rango1.replace(/; /g, '\n'), fig: true } },
          { txt: 'Quadrada 4×4 singular', tip: 'l\'exemple resolt 2: rang 3', set: { A: ESC.ejemplo2.replace(/; /g, '\n'), fig: true } },
          { txt: 'Matriu 4×5', tip: 'moltes possibilitats d\'orlar', set: { A: ESC.cuatro5.replace(/; /g, '\n'), fig: false } },
          { txt: 'Primer element nul', tip: 'cal buscar un altre element no nul', set: { A: '0 0 2 1\n1 3 0 0\n2 6 0 0', fig: true } },
          { txt: 'Matriu nul·la', tip: 'rang 0: no hi ha element no nul', set: { A: ESC.nula.replace(/; /g, '\n'), fig: true } },
          { txt: 'Amb fraccions', tip: 'els orlats surten exactes', set: { A: ESC.frac.replace(/; /g, '\n'), fig: true } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var RM = cap().rangoMenores(A);
        var n = RM.pasos.length;
        /* Si cambia la matriz, la cuenta de pasos se reinicia. */
        var firma = cap().matTxt(A);
        if (firma !== st.firma) { st.firma = firma; st.paso = Math.min(st.paso, n); }
        var vis = Math.max(1, Math.min(st.paso, n));
        st.paso = vis;

        var h1 = caja('Matriu de partida, de dimensió ' + cap().dimTxt(A), cap().matTex(A));
        h1 += S.kvs([
          'ordre màxim possible: <b>' + RM.maximo + '</b>',
          'passos del mètode: <b>' + n + '</b>',
          'pas mostrat: <b>' + vis + ' de ' + n + '</b>'
        ]);
        h1 += parrafo('Amb els botons <b>«Pas següent»</b>, <b>«Pas anterior»</b>, <b>«Mostra tots els ' +
          'passos»</b> i <b>«Torna al principi»</b> es recorre la cadena del mètode. Els menors es ' +
          'descriuen sempre amb les files i les columnes numerades <b>des d\'1</b>.');

        var ultimoConMenor = null, q;
        for (q = 0; q < vis; q++) {
          var p = RM.pasos[q];
          if (p.menor) ultimoConMenor = p;
          var cuerpo = '<p>' + p.descripcion + '</p>';
          if (p.tex) cuerpo += '<div class="detc-caja">' + KD(p.tex) + '</div>';
          if (p.menor) {
            cuerpo += '<p class="detc-txt">Menor d\'ordre <b>' + p.menor.orden + '</b>: ' + (p.menor.orden === 1 ? 'fila' : 'files') + ' <b>' +
              p.menor.filas1.join(', ') + '</b>, ' + (p.menor.orden === 1 ? 'columna' : 'columnes') + ' <b>' + p.menor.cols1.join(', ') + '</b>, valor ' +
              K(FT(p.menor.valor)) + '.</p>';
          }
          if (p.probados !== undefined) {
            cuerpo += '<p class="detc-txt">Orlats provats en aquest pas: <b>' + p.probados + '</b>' + (p.totalOrlados > p.probados ? ' de ' + p.totalOrlados + ' (n\'hi ha prou amb el primer no nul)' : '') + '.</p>';
          }
          var clase = p.tipo === 'todosNulos' ? 'detc-paso-dep'
            : (p.tipo === 'inicio' ? 'detc-paso0' : 'detc-paso-ind');
          h1 += S.paso(p.tipo === 'inicio' ? 'inici' : String(q), cuerpo, clase);
        }
        if (vis < n) {
          h1 += pista((n - vis === 1 ? 'Queda' : 'Queden') + ' <b>' + (n - vis) + '</b> ' + plural(n - vis, 'pas', 'passos') +
            '. Fes clic a «Pas següent» per a continuar la cadena.');
        }

        if (v.fig && ultimoConMenor) {
          var mm = ultimoConMenor.menor;
          h1 += figMat(A, {
            titulo: 'El menor d\'aquest pas, d\'ordre ' + mm.orden,
            sub: (mm.orden === 1 ? 'fila ' : 'files ') + mm.filas1.join(', ') + (mm.orden === 1 ? '   ·   columna ' : '   ·   columnes ') + mm.cols1.join(', ') +
              '   ·   valor = ' + nTxt(mm.valor),
            filasSel: mm.filas, colsSel: mm.cols,
            notas: A.a.map(function (_, i) { return mm.filas.indexOf(i) >= 0 ? 'fila del menor' : ''; }),
            pie: [mm.orden === RM.maximo ? 'És de l\'ordre màxim possible: no queda res a orlar.' : 'Orlar consisteix a afegir a aquest requadre una fila i una columna de les que queden fora.'],
            label: 'Menor del pas actual del mètode dels orlats',
            cap: mm.orden === RM.maximo ? 'En vermell, el menor no nul trobat: ja és de l\'ordre més alt possible.' : 'En vermell, el menor no nul amb el qual es treballa. Els orlats es formen afegint-li una de les files i una de les columnes que estan fora.'
          });
        }

        if (vis === n) {
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + RM.rango), 'rang pel mètode dels orlats');
          if (RM.menorTestigo) {
            h1 += caja('Menor testimoni, d\'ordre ' + RM.menorTestigo.orden,
              cap().detTex(RM.menorTestigo.mat) + ' = ' + FT(RM.menorTestigo.valor) + ' \\ne 0');
            h1 += bien(RM.rango === RM.maximo
              ? 'Aquest menor no nul és de l\'ordre més alt possible (' + RM.maximo + '), de manera que no hi ha res a orlar: el rang és exactament ' + RM.rango + '.'
              : 'Aquest menor no nul d\'ordre ' + RM.menorTestigo.orden + ' amb <b>tots els seus orlats nuls</b> és la prova completa: el rang és exactament ' + RM.rango + '.');
          } else {
            h1 += aviso('No hi ha cap element diferent de zero, així que la matriu és nul·la i el seu rang és 0.');
          }
          h1 += parrafo('Comprovació per l\'altre camí: esglaonant per Gauss ' +
            K('\\operatorname{rg}(A) = ' + cap().rango(A)) + '. Els dos mètodes coincideixen sempre.');
        }
        return h1;
      }));
  };

  /* ==================================================================
     6 · Archivo 12 · orlado
     ================================================================== */
  R.orlado = function (node) {
    return S.shell(node, 'Què és orlar un menor',
      '<b>Orlar</b> un menor d\'ordre ' + K('h') + ' és afegir-li <b>una fila</b> i <b>una columna</b> de les ' +
      'que havia deixat fora, per a obtenir un menor d\'ordre ' + K('h+1') + '. Si el menor de partida és d\'' +
      'ordre ' + K('h') + ' en una matriu ' + K('m \\times n') + ', hi ha ' + K('(m-h)(n-h)') + ' orlats ' +
      'possibles. ' + EJ_MAT + ' ' + EJ_IDX + ' Escriu el menor de partida i mou-te pels seus orlats amb la ' +
      'casella «Orlat que miro».',
      [
        {
          id: 'A', label: 'Matriu (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 2 3 4\n2 4 6 8\n1 0 1 0', ancho: '17rem'
        },
        { id: 'filas', label: 'Files del menor de partida', type: 'text', value: '1 3', ancho: '10rem' },
        { id: 'cols', label: 'Columnes del menor de partida', type: 'text', value: '1 2', ancho: '10rem' },
        { id: 'cual', label: 'Orlat que miro', type: 'number', min: 1, max: 30, value: 1, ancho: '9rem' },
        chips([
          {
            txt: 'Orlar un menor d\'ordre 2', tip: 'dos orlats possibles en una 3×4',
            set: { A: ESC.tres4.replace(/; /g, '\n'), filas: '1 3', cols: '1 2', cual: 1 }
          },
          {
            txt: 'Orlar un element (ordre 1)', tip: 'molts orlats d\'ordre 2',
            set: { A: ESC.tres4.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          },
          {
            txt: 'Tots els orlats nuls', tip: 'aquí s\'atura el mètode: rang 1',
            set: { A: ESC.rango1.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          },
          {
            txt: 'Un orlat no nul entre diversos', tip: 'el de l\'apartat: tres són nuls i un no',
            set: { A: ESC.ejemplo2.replace(/; /g, '\n'), filas: '1 2', cols: '1 2', cual: 4 }
          },
          {
            txt: 'Matriu 4×5, menor d\'ordre 2', tip: '(4−2)·(5−2) = 6 orlats',
            set: { A: ESC.cuatro5.replace(/; /g, '\n'), filas: '1 2', cols: '1 3', cual: 3 }
          },
          {
            txt: 'Quadrada 4×4, menor d\'ordre 3', tip: 'un únic orlat: el determinant sencer',
            set: { A: ESC.cuad4.replace(/; /g, '\n'), filas: '1 3 4', cols: '1 2 4', cual: 1 }
          },
          {
            txt: 'Amb fraccions', tip: 'els orlats surten exactes',
            set: { A: ESC.frac.replace(/; /g, '\n'), filas: '1', cols: '1', cual: 1 }
          }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu', 5, 6);
        var mx = Math.min(A.f, A.c);
        var fil = leeIdx(v.filas, 'files', A.f, undefined);
        var col = leeIdx(v.cols, 'columnes', A.c, undefined);
        if (fil.length !== col.length) {
          throw Error('Un menor es forma amb el mateix nombre de files que de columnes: has escrit ' +
            fil.length + ' ' + plural(fil.length, 'fila', 'files') + ' i ' + col.length + ' ' +
            plural(col.length, 'columna', 'columnes') + '. Per exemple, per a ordre 2: files 1 3 i columnes 1 2.');
        }
        var h = fil.length;
        if (h >= mx) {
          throw Error('Un menor d\'ordre ' + h + ' ja és de l\'ordre més alt possible en una matriu de ' +
            cap().dimTxt(A) + ' (mín(' + A.f + ', ' + A.c + ') = ' + mx + '), així que no es pot orlar: ' +
            'no queden files o columnes per afegir. Tria un menor d\'ordre menor que ' + mx + '.');
        }
        var Msub = cap().submatriz(A, fil, col);
        var val = cap().det(Msub);
        var L = cap().orlados(A, fil, col);
        var cuantos = (A.f - h) * (A.c - h);
        var cual = S.entero(v.cual, 1, L.length, 'El nombre de l\'orlat que vols veure');
        var el = L[cual - 1];

        var h1 = caja('Matriu de partida, de dimensió ' + cap().dimTxt(A) +
          ' (en un requadre, el menor que orlarem)', cap().matTex(A, { marca: marcas(fil, col) }));
        h1 += caja('Menor de partida, d\'ordre ' + h,
          cap().detTex(Msub) + ' = ' + FT(val) + (cero(val) ? '' : ' \\ne 0'));
        if (cero(val)) {
          h1 += aviso('Aquest menor de partida <b>val 0</b>. El mètode dels orlats exigeix partir d\'un ' +
            'menor <b>diferent de zero</b>: si el de partida és nul, que els seus orlats surtin nuls no ' +
            'demostra res. Tria altres files i columnes i torna a mirar.');
        } else {
          h1 += bien('El menor de partida és diferent de zero, així que ' +
            K('\\operatorname{rg}(A) \\ge ' + h) + '. La pregunta ara és si es pot pujar a ' + (h + 1) + '.');
        }
        h1 += S.kvs([
          'ordre del menor de partida: <b>' + h + '</b>',
          'files lliures: <b>' + (A.f - h) + '</b>',
          'columnes lliures: <b>' + (A.c - h) + '</b>',
          'orlats possibles (m − h)·(n − h) = <b>' + (A.f - h) + ' · ' + (A.c - h) + ' = ' + cuantos + '</b>'
        ]);
        h1 += parrafo('Cada orlat s\'obté afegint ' + (A.f - h === 1 ? 'l\'<b>única</b> fila lliure'
          : '<b>una</b> de les ' + (A.f - h) + ' files lliures') + ' i ' + (A.c - h === 1 ? 'l\'<b>única</b> columna lliure'
          : '<b>una</b> de les ' + (A.c - h) + ' columnes lliures') + ', i surt un menor d\'ordre ' + (h + 1) +
          '. En total hi ha ' + K('(' + A.f + ' - ' + h + ')(' + A.c + ' - ' + h + ') = ' + cuantos) + ', i l\'applet els calcula tots.');

        h1 += titulo('Orlat ' + cual + ' de ' + L.length + ', un a un');
        h1 += parrafo('Aquest orlat afegeix la <b>fila ' + el.filaNueva1 + '</b> i la <b>columna ' +
          el.colNueva1 + '</b>. Queda el menor d\'ordre ' + el.orden + ' amb les files ' +
          el.filas1.join(', ') + ' i les columnes ' + el.cols1.join(', ') + '.');
        h1 += caja('Orlat ' + cual, cap().detTex(el.mat) + ' = ' + FT(el.valor));
        h1 += (el.nulo
          ? aviso(L.length === 1 ? 'Aquest orlat <b>val 0</b> i és l\'únic que hi ha: amb aquest menor de partida no es pot pujar d\'ordre.' : 'Aquest orlat <b>val 0</b>: per si sol no permet pujar d\'ordre. Cal mirar els altres.')
          : bien('Aquest orlat és <b>diferent de zero</b>: ja es pot afirmar que ' +
            K('\\operatorname{rg}(A) \\ge ' + el.orden) + ', i el mètode segueix amb ell com a nou menor de ' +
            'partida.'));
        h1 += figMat(A, {
          titulo: 'Orlar és afegir una fila i una columna',
          sub: 'en vermell el menor d\'ordre ' + h + '   · en verd la fila ' + el.filaNueva1 +
            ' i la columna ' + el.colNueva1 + ' que s\'afegeixen',
          filasSel: fil, colsSel: col,
          filasNuevas: [el.filaNueva], colsNuevas: [el.colNueva],
          notas: A.a.map(function (_, i) {
            if (i === el.filaNueva) return 'fila que s\'afegeix';
            return fil.indexOf(i) >= 0 ? 'fila del menor' : '';
          }),
          pie: ['Orlat ' + cual + ' de ' + L.length + '   ·   valor = ' + nTxt(el.valor),
            'El menor orlat és d\'ordre ' + el.orden + '.'],
          label: 'Menor orlat: s\'afegeix una fila i una columna',
          cap: 'El requadre vermell és el menor de partida; en verd, la fila i la columna noves. Les quatre ' +
            'cantonades juntes formen el menor d\'ordre ' + el.orden + '.'
        });

        h1 += titulo(L.length === 1 ? 'L\'únic orlat' : 'Els ' + L.length + ' orlats de cop');
        var nulos = 0;
        var tbl = L.map(function (o, q) {
          if (o.nulo) nulos++;
          return {
            celdas: [
              String(q + 1),
              'fila ' + o.filaNueva1 + ' i columna ' + o.colNueva1,
              'files ' + o.filas1.join(', ') + ' · columnes ' + o.cols1.join(', '),
              K(FT(o.valor)),
              o.nulo ? S.badge('val 0', 'no') : S.badge('diferent de 0', 'si')
            ],
            clase: o.nulo ? 'detc-ko' : 'detc-ok'
          };
        });
        h1 += S.tabla(['Núm.', 'Què s\'afegeix', 'Menor d\'ordre ' + (h + 1) + ' resultant', 'Valor', 'Resultat'], tbl);
        h1 += figBarras([
          { etq: 'orlats no nuls', valor: L.length - nulos, col: COL.verde },
          { etq: 'orlats nuls', valor: nulos, col: COL.rojo },
          { etq: 'orlats en total', valor: L.length, col: COL.azul }
        ], {
          titulo: 'Quants orlats hi ha i quants serveixen',
          sub: 'n\'hi ha prou que UN sigui diferent de zero',
          pie: ['(m − h)·(n − h) = ' + (A.f - h) + ' · ' + (A.c - h) + ' = ' + cuantos],
          label: 'Recompte d\'orlats nuls i no nuls',
          cap: 'Per a pujar d\'ordre, n\'hi ha prou amb un orlat no nul; per a aturar-se cal que <b>tots</b> siguin nuls.'
        });
        if (cero(val)) {
          h1 += parrafo(nulos === L.length
            ? 'Com que el menor de partida val 0, que ' + (L.length === 1 ? 'el seu orlat sigui nul' : 'els seus orlats siguin nuls') + ' <b>no permet concloure res</b>: cal partir d\'un menor diferent de zero.'
            : 'Amb un menor de partida nul no es pot aplicar el teorema dels orlats, tot i que un orlat no nul sí que demostra que ' + K('\\operatorname{rg}(A) \\ge ' + (h + 1)) + '.');
        } else if (nulos === L.length) {
          h1 += parrafo((L.length === 1 ? 'L\'únic orlat val 0' : '<b>Tots</b> els orlats valen 0') + '. Com que el menor de partida no és nul, el mètode dels orlats acaba aquí: ' +
            K('\\operatorname{rg}(A) = ' + h) + '. No cal calcular cap altre menor d\'ordre ' + (h + 1) + ', ni d\'ordre major.');
        } else {
          var total = cap().cuentaMenores(A.f, A.c, h + 1);
          h1 += parrafo('Hi ha <b>' + (L.length - nulos) + '</b> ' + (L.length - nulos === 1 ? 'orlat diferent' : 'orlats diferents') +
            ' de zero. Amb <b>un</b> n\'hi ha prou: es pren com a nou menor de partida i, si queda lloc, es torna a orlar. ' +
            (total === 1 ? 'La matriu només té un menor d\'ordre ' + (h + 1) + '.' : 'Així no cal calcular els ' + total + ' menors d\'ordre ' + (h + 1) + ' que té la matriu.'));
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

    var api = S.shell(node, 'Repte de rang autocorregit',
      'L\'applet proposa una matriu i tu escrius el seu <b>rang</b>. Fes clic a <b>«Comprova»</b> i es corregeix a l\'' +
      'instant: si falles, apareix el raonament complet pel mètode dels orlats, pas a pas. ' +
      'La dificultat marca la mida de la matriu. El comptador d\'encerts es manté entre reptes. ' +
      'Si vols practicar amb les teves pròpies matrius, fes servir l\'applet del mètode dels orlats; el format ' +
      'd\'entrada allí és el de sempre: <code>1 2 3 4; 2 4 6 8; 1 0 1 0</code>.',
      [
        {
          id: 'dim', label: 'Mida de la matriu', type: 'select', value: '3x4',
          options: [
            { value: '2x3', label: '2×3 (fàcil)' },
            { value: '3x3', label: '3×3' },
            { value: '3x4', label: '3×4' },
            { value: '4x4', label: '4×4 (difícil)' },
            { value: '4x5', label: '4×5 (difícil)' }
          ], ancho: '11rem'
        },
        { id: 'resp', label: 'La meva resposta: rg(A) =', type: 'number', min: 0, max: 5, value: '', ancho: '9rem' },
        {
          id: 'corrige', label: 'Comprova', type: 'button',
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
          id: 'nuevo', label: 'Nou repte', type: 'button',
          click: function (ctl) {
            genera(String(ctl.dim && ctl.dim.value ? ctl.dim.value : st.dim));
            if (ctl.resp) ctl.resp.value = '';
          }
        },
        {
          id: 'ver', label: 'Veure la solució', type: 'button',
          click: function () { st.verSol = true; }
        },
        {
          id: 'cero', label: 'Reinicia el comptador', type: 'button',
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

        var h1 = titulo('Repte: quin és el rang d\'aquesta matriu?');
        h1 += caja('Matriu del repte, de dimensió ' + cap().dimTxt(A), cap().matTex(A));
        h1 += parrafo('Escriu el rang a la casella <b>«La meva resposta»</b> i prem <b>«Comprova»</b> (o Retorn). ' +
          'Recorda la fita: ' + K('\\operatorname{rg}(A) \\le \\min(' + A.f + ', ' + A.c + ') = ' +
            Math.min(A.f, A.c)) + ', així que la resposta està entre 0 i ' + Math.min(A.f, A.c) + '.');
        h1 += S.kvs([
          'mida: <b>' + cap().dimTxt(A) + '</b>',
          'encerts: <b>' + st.aciertos + '</b>',
          'reptes corregits: <b>' + st.intentos + '</b>',
          'percentatge: <b>' + (st.intentos ? S.nc(100 * st.aciertos / st.intentos, 1) + ' %' : '—') + '</b>'
        ]);

        if (st.ultima && st.ultima.vacia) {
          h1 += aviso('Escriu primer un nombre enter a la casella <b>«La meva resposta»</b> (per exemple ' +
            '<code>2</code>) i torna a prémer «Comprova».');
        } else if (st.ultima && st.ultima.acierto) {
          h1 += bien('<b>Correcte.</b> El rang és ' + K(String(rg)) + '. Mira avall el raonament per ' +
            'orlats per a confirmar que has arribat pel bon camí.');
        } else if (st.ultima) {
          h1 += mal('<b>No és correcte.</b> Has escrit ' + K(String(st.ultima.mio)) + ' i el rang és ' +
            K(String(rg)) + '. ' + (st.ultima.mio > rg
              ? (rg === Math.min(A.f, A.c) ? 'T\'has passat: el rang no pot superar mai mín(m, n) = ' + rg + '.'
                : 'T\'has passat: tots els menors d\'ordre ' + (rg + 1) + ' són nuls, així que el rang no pot arribar a ' + st.ultima.mio + '.')
              : 'T\'has quedat curt: hi ha un menor d\'ordre ' + rg + ' diferent de zero, i això ja obliga ' +
                'que el rang sigui almenys ' + rg + '.'));
        } else {
          h1 += pista('Comença per un element diferent de zero i ves orlant: és més ràpid que calcular ' +
            'menors a la babalà. I si la matriu té una fila que és combinació de les altres, segur que el rang ' +
            'és més petit que el nombre de files.');
        }

        if (st.verSol) {
          h1 += titulo('El raonament complet pel mètode dels orlats');
          RM.pasos.forEach(function (p, q) {
            var cuerpo = '<p>' + p.descripcion + '</p>' +
              (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : '');
            if (p.menor) {
              cuerpo += '<p class="detc-txt">' + (p.menor.orden === 1 ? 'Fila' : 'Files') + ' <b>' + p.menor.filas1.join(', ') + '</b>, ' + (p.menor.orden === 1 ? 'columna' : 'columnes') + ' <b>' +
                p.menor.cols1.join(', ') + '</b>, valor ' + K(FT(p.menor.valor)) + '.</p>';
            }
            h1 += S.paso(p.tipo === 'inicio' ? 'inici' : String(q), cuerpo,
              p.tipo === 'todosNulos' ? 'detc-paso-dep' : '');
          });
          h1 += S.resultado(K('\\operatorname{rg}(A) = ' + rg), 'solució del repte');
          if (RM.menorTestigo) {
            h1 += caja('Menor testimoni', cap().detTex(RM.menorTestigo.mat) + ' = ' +
              FT(RM.menorTestigo.valor) + ' \\ne 0');
            h1 += figMat(A, {
              titulo: 'El menor testimoni del repte',
              sub: 'ordre ' + RM.menorTestigo.orden + '   ·   valor = ' + nTxt(RM.menorTestigo.valor),
              filasSel: RM.menorTestigo.filas, colsSel: RM.menorTestigo.cols,
              pie: ['rg(A) = ' + rg],
              label: 'Menor testimoni del repte',
              cap: 'Un menor no nul d\'aquest ordre amb tots els seus orlats nuls tanca la demostració.'
            });
          } else {
            h1 += aviso('La matriu del repte és la matriu nul·la: el seu rang és 0.');
          }
          h1 += parrafo('Comprovació per Gauss: ' + K('\\operatorname{rg}(A) = ' + cap().rango(A)) +
            '. Fes clic a <b>«Nou repte»</b> per a una altra matriu; pots pujar la dificultat canviant la mida.');
        } else {
          h1 += pista('Quan vulguis rendir-te, prem <b>«Veure la solució»</b>: apareixerà el raonament ' +
            'sencer per orlats. Ull: això no compta com a encert.');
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
    return S.shell(node, 'Rang d\'una matriu amb un paràmetre',
      'Quan la matriu porta un paràmetre, el rang pot canviar segons el valor que prengui. El pla és ' +
      'sempre el mateix: es calcula el menor de major ordre en funció de ' + K('k') + ', es resol ' +
      K('\\det = 0') + ', i els valors de ' + K('k') + ' que surtin són els <b>valors crítics</b>; en cada ' +
      'un es recalcula el rang, i per als altres valors es dona el <b>cas general</b>. ' + EJ_PAR + ' ' +
      'El control lliscant substitueix ' + K('k') + ' per un nombre concret per a veure\'l.',
      [
        {
          id: 'P', label: 'Matriu amb paràmetre (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Lletra del paràmetre', type: 'text', value: 'k', ancho: '8rem' },
        { id: 'kv', label: 'Valor del paràmetre per provar', type: 'range', min: -4, max: 4, step: 0.5, value: 2, ancho: '13rem' },
        { id: 'pasos', label: 'Mostra els passos de la discussió', type: 'check', value: true },
        chips([
          { txt: 'Clàssic 3×3 · k = 1', tip: 'un sol valor crític', set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', kv: 2, pasos: true } },
          { txt: 'Ordre 2 · dos valors crítics', tip: 'k² − 1 = 0', set: { P: ESC_P.dos.replace(/; /g, '\n'), letra: 'k', kv: 1, pasos: true } },
          { txt: 'Determinant lineal en k', tip: 'un únic valor crític', set: { P: ESC_P.lineal.replace(/; /g, '\n'), letra: 'k', kv: 4, pasos: true } },
          { txt: 'Matriu 3×3 amb dos casos', tip: 'el rang baixa de diferent forma', set: { P: ESC_P.rect.replace(/; /g, '\n'), letra: 'k', kv: 1, pasos: true } },
          { txt: 'Matriu 3×4 (no quadrada)', tip: 'el rang s\'estudia amb menors d\'ordre 3', set: { P: ESC_P.tresCuatro.replace(/; /g, '\n'), letra: 'k', kv: 2, pasos: false } },
          { txt: 'Sense valors crítics', tip: 'k² + 1 mai s\'anul·la', set: { P: ESC_P.sinRaiz.replace(/; /g, '\n'), letra: 'k', kv: 0, pasos: true } },
          { txt: 'Una altra lletra: m', tip: 'el paràmetre no ha de dir-se k', set: { P: '1 1 1\n1 m 1\n1 1 m', letra: 'm', kv: 3, pasos: true } }
        ])
      ],
      safe(function (v) {
        var letra = leeLetra(v.letra);
        var s = String(v.P || '').trim();
        if (s === '') {
          throw Error('Escriu la matriu amb paràmetre per files. Per exemple: 1 1 1; 1 k 1; 1 1 k.');
        }
        var MP;
        try {
          MP = cap().matParamDe(s, letra);
        } catch (e) {
          throw Error(e.message + ' Recorda el format: 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra +
            '. Valen ' + letra + '-1, 2' + letra + '+3 i ' + letra + '^2, però no 1/' + letra + '.');
        }
        if (MP.f > 5 || MP.c > 6) {
          throw Error('Aquest applet treballa amb matrius de fins a 5 files i 6 columnes, i has escrit una de ' +
            MP.f + '×' + MP.c + '.');
        }
        var E = cap().rangoParamEstudio(MP, letra);
        var kv = FR(String(v.kv));
        var Ak = cap().evalParam(MP, kv);
        var RMk = cap().rangoMenores(Ak);
        var rk = RMk.rango;

        var h1 = caja('Matriu amb paràmetre, de dimensió ' + MP.f + '×' + MP.c, E.matTex);
        h1 += S.kvs([
          'paràmetre: <b>' + letra + '</b>',
          'dimensió: <b>' + MP.f + '×' + MP.c + '</b>',
          'ordre màxim d\'un menor: <b>' + E.maximo + '</b>',
          'rang en el cas general: <b>' + E.generico + '</b>'
        ]);

        /* --- el determinante como polinomio, si es cuadrada --- */
        if (MP.f === MP.c) {
          var D = cap().detParam(MP, letra);
          h1 += titulo('Pas 1 · el determinant és un polinomi en ' + letra);
          h1 += caja('Determinant', '\\det(A) = ' + D.polTex);
          if (D.factorTex && D.factorTex !== D.polTex) {
            h1 += caja('Factoritzat', '\\det(A) = ' + D.factorTex);
          }
          h1 += parrafo('El determinant d\'una matriu les entrades de la qual són polinomis en ' + K(letra) +
            ' és un altre polinomi en ' + K(letra) + (D.siempreNulo ? '; aquí és el polinomi nul.'
              : D.grado === 0 ? '; aquí és una constant diferent de zero, així que no s\'anul·la mai.'
              : ', aquí de grau ' + K(String(D.grado)) + '. Les seves arrels reals són els únics valors del ' +
                'paràmetre que poden fer baixar el rang.'));
          h1 += titulo('Pas 2 · es resol det(A) = 0');
          h1 += caja('Equació', D.polTex + ' = 0');
          if (D.siempreNulo) {
            h1 += aviso('El determinant és <b>idènticament nul</b>: val 0 per a qualsevol valor de ' +
              K(letra) + '. El rang mai arriba al màxim i cal estudiar-lo amb menors d\'ordre menor.');
          } else if (!D.raices.length) {
            h1 += parrafo('L\'equació <b>no té solucions reals</b>: el determinant no s\'anul·la ' +
              'per a cap valor de ' + K(letra) + ', així que el rang és sempre el màxim, ' +
              K('\\operatorname{rg}(A) = ' + E.generico) + ', i no hi ha casos per discutir.');
          } else {
            h1 += S.tabla(['Solució de det(A) = 0', 'Multiplicitat', 'Rang en aquest valor'],
              D.raices.map(function (r) {
                return [K(letra + ' = ' + FT(r.valor)), String(r.mult), K(String(r.rango))];
              }));
          }
          if (D.cuadratica && D.cuadratica.tex) {
            h1 += caja('Resolució de l\'equació de segon grau', D.cuadratica.tex);
          }
        } else {
          h1 += titulo('Pas 1 · la matriu no és quadrada: menors d\'ordre ' + E.maximo);
          h1 += parrafo('Una matriu de ' + MP.f + '×' + MP.c + ' <b>no té determinant</b>. El que s\'' +
            'estudia són els seus menors d\'ordre ' + K(String(E.maximo)) + ': si algun és diferent de zero, ' +
            'el rang és ' + K(String(E.maximo)) + '; i si tots s\'anul·len per a cert valor de ' + K(letra) +
            ', cal baixar d\'ordre. L\'applet ja ha fet aquest estudi per a tots els valors crítics.');
        }

        if (v.pasos) {
          h1 += titulo('La discussió, pas a pas');
          E.pasos.forEach(function (p, q) {
            h1 += S.paso(q === 0 ? 'inici' : String(q),
              '<p>' + p.descripcion + '</p>' + (p.tex ? '<div class="detc-caja">' + KD(p.tex) + '</div>' : ''),
              q === 0 ? 'detc-paso0' : '');
          });
        }

        h1 += titulo('Pas ' + (MP.f === MP.c ? 3 : 2) + ' · el rang cas per cas');
        h1 += S.tabla(['Cas', 'Rang', 'Per què'], E.tabla.map(function (t) {
          return { celdas: [K(t.condicion), K(String(t.rango)), t.explicacion] };
        }));
        h1 += S.resultado(K('\\operatorname{rg}(A) = ' + E.generico),
          'rang si ' + (E.criticos.length ? letra + ' no és cap dels valors crítics' : 'per a qualsevol ' + letra));

        h1 += figRecta(E.criticos, E.generico, letra, kv);

        h1 += titulo('Comprova-ho substituint ' + letra);
        h1 += parrafo('El control lliscant va de ' + K('-4') + ' a ' + K('4') + ' de mig en mig, així que pot ' +
          'caure just en un valor crític o entre dos. Ara val ' + K(letra + ' = ' + FT(kv)) + '.' +
          (E.criticos.some(function (c) { return c.valor.irracional; }) ? ' Els valors crítics irracionals no es poden assolir exactament amb el control lliscant: el seu rang és a la taula de més amunt.' : ''));
        h1 += caja('Matriu per a ' + letra + ' = ' + nTxt(kv), cap().matTex(Ak));
        if (MP.f === MP.c) h1 += caja('Determinant per a ' + letra + ' = ' + nTxt(kv), '\\det(A) = ' + FT(cap().det(Ak)));
        h1 += S.resultado(K('\\operatorname{rg}(A) = ' + rk), 'rang per a ' + letra + ' = ' + nTxt(kv));
        var esCritico = E.criticos.some(function (c) { return igF(c.valor, kv); });
        if (esCritico) {
          h1 += aviso('Estàs just en un <b>valor crític</b>. Per a ' + K(letra + ' = ' + FT(kv)) +
            ' el rang baixa de ' + K(String(E.generico)) + ' a ' + K(String(rk)) + ': alguna línia s\'ha ' +
            'tornat combinació lineal de les altres. Mou una mica el control lliscant i el rang torna a pujar.');
        } else if (rk === E.generico) {
          h1 += bien('Per a ' + K(letra + ' = ' + FT(kv)) + ' estem en el <b>cas general</b>: el rang ' +
            'val ' + K(String(E.generico)) + '.' + (E.criticos.some(function (c) { var x = c.valor.val(); return !c.valor.irracional && Math.abs(x) <= 4 && Math.abs(2 * x - Math.round(2 * x)) < 1e-9; }) ? ' Prova de posar el control lliscant en un valor crític per a veure el salt.' : ''));
        } else {
          h1 += aviso('Per a ' + K(letra + ' = ' + FT(kv)) + ' el rang és ' + K(String(rk)) +
            ', diferent del genèric ' + K(String(E.generico)) + '.');
        }
        if (RMk.menorTestigo) {
          h1 += figMat(Ak, {
            titulo: 'La matriu amb ' + letra + ' = ' + nTxt(kv) + ' i el seu menor testimoni',
            sub: 'rang = ' + rk + '   · menor testimoni d\'ordre ' + RMk.menorTestigo.orden,
            filasSel: RMk.menorTestigo.filas, colsSel: RMk.menorTestigo.cols,
            pie: ['En substituir el paràmetre queda una matriu corrent, i el seu rang es calcula com sempre.'],
            label: 'Matriu amb el paràmetre substituït i el seu menor testimoni',
            cap: 'Fora dels valors crítics el testimoni té l\'ordre del cas general; en els valors crítics s\'anul·len tots els ' +
              'menors d\'aquest ordre i el testimoni és més petit: aquí hi ha el salt del rang.'
          });
        }

        if (E.criticos.length) {
          h1 += titulo('Què passa exactament en cada valor crític');
          E.criticos.forEach(function (c) {
            var cont = caja('Matriu per a ' + letra + ' = ' + nTxt(c.valor), cap().matTex(c.matriz));
            cont += '<p class="detc-txt">' + c.descripcion + '</p>';
            cont += S.kvs(['rang: <b>' + c.rango + '</b>', 'rang genèric: <b>' + E.generico + '</b>',
              'baixa <b>' + (E.generico - c.rango) + '</b>']);
            if (c.estudio && c.estudio.menorTestigo) {
              cont += caja('Menor testimoni per a ' + letra + ' = ' + nTxt(c.valor),
                cap().detTex(c.estudio.menorTestigo.mat) + ' = ' +
                FT(c.estudio.menorTestigo.valor) + ' \\ne 0');
            }
            h1 += '<div class="det-caso"><div class="det-caso-tit">' + letra + ' = ' + nTxt(c.valor) +
              '</div>' + cont + '</div>';
          });
        }
        h1 += parrafo('<b>Com s\'escriu això en un examen.</b> Primer el cas general, amb el menor de ' +
          'major ordre en funció de ' + K(letra) + '. Després l\'equació que l\'anul·la i les seves solucions: els ' +
          'valors crítics. I finalment, cada valor crític substituït i el seu rang recalculat. La ' +
          'resposta es dona <b>per casos</b> i sempre <b>justificada</b>.');
        return h1;
      }));
  };

  /* ==================================================================
     9 · Archivo 13 · discuteParam
     ================================================================== */
  R.discuteParam = function (node) {
    var api = S.shell(node, 'Discussió guiada del rang amb paràmetre',
      'Aquí decideixes tu. Per a la matriu amb paràmetre que apareix a sota cal prendre quatre decisions: ' +
      '<b>quin ordre de menor</b> es mira primer, <b>quin és el rang en el cas general</b>, <b>quins valors ' +
      'crítics</b> surten en resoldre l\'equació, i <b>quin rang</b> queda en cadascun d\'ells. Escriu les teves ' +
      'respostes, prem <b>Comprova</b> (o Retorn) i l\'applet valora i corregeix cadascuna per separat. ' + EJ_PAR + ' Els valors crítics s\'' +
      'escriuen separats per espais (<code>1 -1</code>, i si no hi ha cap, <code>cap</code>); els ' +
      'rangs, en el mateix ordre (<code>2 1</code>). Si un valor crític és irracional, escriu-lo ' +
      'aproximat amb dos decimals (per exemple, <code>1,41</code>).',
      [
        {
          id: 'P', label: 'Matriu amb paràmetre (una fila per línia)', type: 'textarea', rows: 4,
          value: '1 1 1\n1 k 1\n1 1 k', ancho: '17rem'
        },
        { id: 'letra', label: 'Lletra del paràmetre', type: 'text', value: 'k', ancho: '8rem' },
        { id: 'orden', label: '1) Ordre del menor que miro primer', type: 'number', min: 1, max: 6, value: '', ancho: '11rem' },
        { id: 'rgen', label: '2) Rang en el cas general', type: 'number', min: 0, max: 6, value: '', ancho: '11rem' },
        { id: 'raices', label: '3) Valors crítics (o «cap»)', type: 'text', value: '', ancho: '11rem' },
        { id: 'rangos', label: '4) Rang en cada valor crític', type: 'text', value: '', ancho: '11rem' },
        { id: 'comprobar', label: 'Comprova', type: 'button', click: function (c) { c._chk = true; } },
        { id: 'final', label: 'Visualitza la discussió redactada', type: 'check', value: true },
        chips([
          {
            txt: 'Clàssic 3×3 (ben resolt)', tip: 'un valor crític, k = 1',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          },
          {
            txt: 'Clàssic 3×3 (amb un error típic)', tip: 'oblidar recalcular el rang en l\'arrel',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '2', final: true }
          },
          {
            txt: 'Ordre 2, dues arrels', tip: 'k² − 1 = 0 → k = 1 i k = −1',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.dos.replace(/; /g, '\n'), letra: 'k', orden: 2, rgen: 2, raices: '1 -1', rangos: '1 1', final: true }
          },
          {
            txt: 'Error: mirar un menor d\'ordre 1', tip: 'cal començar per l\'ordre més alt',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.clasico.replace(/; /g, '\n'), letra: 'k', orden: 1, rgen: 3, raices: '1', rangos: '1', final: false }
          },
          {
            txt: 'Matriu 3×4 (no quadrada)', tip: 'no hi ha determinant: menors d\'ordre 3',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.tresCuatro.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          },
          {
            txt: 'Sense valors crítics', tip: 'la resposta correcta és «cap»',
            extra: function (c) { c._chk = true; }, set: { P: ESC_P.sinRaiz.replace(/; /g, '\n'), letra: 'k', orden: 3, rgen: 3, raices: 'cap', rangos: '', final: true }
          },
          {
            txt: 'Una altra lletra: m', tip: 'la discussió és idèntica',
            extra: function (c) { c._chk = true; }, set: { P: '1 1 1\n1 m 1\n1 1 m', letra: 'm', orden: 3, rgen: 3, raices: '1', rangos: '1', final: true }
          }
        ])
      ],
      safe(function (v, ctl) {
        var letra = leeLetra(v.letra);
        var s = String(v.P || '').trim();
        if (s === '') {
          throw Error('Escriu la matriu amb paràmetre per files. Per exemple: 1 1 1; 1 k 1; 1 1 k.');
        }
        var MP;
        try {
          MP = cap().matParamDe(s, letra);
        } catch (e) {
          throw Error(e.message + ' Recorda el format: 1 1 1; 1 ' + letra + ' 1; 1 1 ' + letra + '.');
        }
        if (MP.f > 5 || MP.c > 6) {
          throw Error('Aquest applet treballa amb matrius de fins a 5 files i 6 columnes, i has escrit una de ' +
            MP.f + '×' + MP.c + '.');
        }
        var E = cap().rangoParamEstudio(MP, letra);
        var sinResponder = !String(v.orden).trim() || !String(v.rgen).trim() || !String(v.raices).trim() ||
          (!String(v.rangos).trim() && !/^\s*(cap|ning[uú]|ninguno|ninguna|no n'hi ha|no hay|res|nada)\s*$/i.test(String(v.raices)));
        if (sinResponder) {
          return caja('Matriu amb paràmetre, de dimensió ' + MP.f + '×' + MP.c, E.matTex) +
            aviso('Encara no hi ha respostes per corregir. Omple les caselles <b>1, 2 i 3</b> i, si hi ha valors crítics, la <b>4</b> (si no n\'hi ha cap, escriu «cap» a la 3).');
        }
        var firma = [v.P, v.letra, v.orden, v.rgen, v.raices, v.rangos].join('|');
        if (ctl._chk) { ctl._chk = false; ctl._corr = firma; }
        if (ctl._corr !== firma) {
          return caja('Matriu amb paràmetre, de dimensió ' + MP.f + '×' + MP.c, E.matTex) +
            aviso('Prem <b>Comprova</b> (o Retorn) per corregir les respostes.');
        }
        var mx = E.maximo;
        var ordEl = S.entero(v.orden, 1, 6, 'L\'ordre del menor que mires primer');
        var rgenEl = S.entero(v.rgen, 0, 6, 'El rang en el cas general');
        var raicesEl = leeListaFrac(v.raices, 'els valors crítics');
        var rangosEl = leeListaEnt(v.rangos, 'els rangs de cada valor crític', mx);
        var aciertos = 0, deTotal = 4, ok4 = false;

        var h1 = caja('Matriu amb paràmetre, de dimensió ' + MP.f + '×' + MP.c, E.matTex);
        h1 += parrafo('Recorda el pla d\'una discussió: <b>(1)</b> mira el menor de l\'ordre més alt ' +
          'possible, <b>(2)</b> donar el rang del cas general, <b>(3)</b> resoldre l\'equació que anul·la aquest ' +
          'menor per a trobar els valors crítics i <b>(4)</b> substituir cada valor crític i recalcular. ' +
          'Anem una per una.');

        /* --- decisión 1: el orden del menor --- */
        h1 += titulo('Decisió 1 · quin menor convé mirar primer?');
        if (ordEl === mx) {
          aciertos++;
          h1 += bien('<b>Correcte.</b> L\'ordre més alt possible és ' +
            K('\\min(' + MP.f + ', ' + MP.c + ') = ' + mx) + ', i per aquí es comença: si aquest menor no s\'' +
            'anul·la, el rang ja és màxim i no hi ha res més a discutir.');
        } else if (ordEl > mx) {
          h1 += mal('<b>No pot ser.</b> En una matriu de ' + MP.f + '×' + MP.c + ' no hi ha menors d\'ordre ' +
            ordEl + ': l\'ordre més alt possible és ' + K('\\min(' + MP.f + ', ' + MP.c + ') = ' + mx) +
            ', perquè no hi ha prou ' + (MP.f < MP.c ? 'files' : 'columnes') + ' que triar.');
        } else {
          h1 += mal('<b>Es pot, però no és el camí.</b> Comença per un menor d\'ordre ' + ordEl +
            ' obliga a pujar després d\'ordre en ordre. L\'eficaç és mirar primer l\'ordre més alt, ' +
            K(String(mx)) + ': si aquest menor no s\'anul·la, el rang és màxim i la discussió s\'acaba en un ' +
            'només pas.');
        }
        if (MP.f === MP.c) {
          var D = cap().detParam(MP, letra);
          h1 += caja('El menor d\'ordre ' + mx + ' és el determinant', '\\det(A) = ' + D.polTex);
          if (D.factorTex && D.factorTex !== D.polTex) {
            h1 += caja('Factoritzat', '\\det(A) = ' + D.factorTex);
          }
        } else {
          h1 += parrafo('Aquesta matriu no és quadrada, de manera que <b>no té determinant</b>: el menor d\'ordre ' +
            K(String(mx)) + ' es tria llevant ' + (MP.c > MP.f ? 'columnes' : 'files') + '.');
        }

        if (E.generico < mx) {
          h1 += aviso('<b>Compte amb aquesta matriu:</b> tots els menors d\'ordre ' + mx + ' són zero per a qualsevol ' +
            'valor de ' + letra + (E.generico === 0 ? ' (tots els elements són zero).'
              : ', així que el rang no arriba mai a ' + mx + ' i els valors crítics surten dels menors d\'ordre ' +
                E.generico + '.'));
        }

        /* --- decisión 2: rango genérico --- */
        h1 += titulo('Decisió 2 · el rang en el cas general');
        if (rgenEl === E.generico) {
          aciertos++;
          h1 += bien('<b>Correcte.</b> Per a un valor qualsevol de ' + K(letra) + ' (cap dels ' +
            'crítics) el rang és ' + K(String(E.generico)) + '.');
        } else {
          h1 += mal('<b>No.</b> Has escrit ' + K(String(rgenEl)) + ' i el rang genèric és ' +
            K(String(E.generico)) + '. ' + (rgenEl > mx
              ? 'A més, el rang no pot passar de mín(' + MP.f + ', ' + MP.c + ') = ' + mx + '.'
              : 'Substitueix un valor qualsevol que no sigui crític i comprova-ho.'));
        }

        var unMenor = MP.f === MP.c && E.generico === mx;
        var ordC = E.generico > 0 ? E.generico : mx;

        /* --- decisión 3: valores críticos --- */
        h1 += titulo('Decisió 3 · els valors crítics');
        var buenas = E.criticos.map(function (c) { return c.valor; });
        var faltan = buenas.filter(function (b) {
          return !raicesEl.some(function (r) { return igF(r, b); });
        });
        var sobran = raicesEl.filter(function (r) {
          return !buenas.some(function (b) { return igF(b, r); });
        });
        if (!faltan.length && !sobran.length) {
          aciertos++;
          h1 += bien('<b>Correcte.</b> ' + (buenas.length
            ? 'Els valors crítics són ' + buenas.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' i ') +
              ', i són exactament els que ' + (unMenor ? 'anul·len el menor d\'ordre ' + mx : 'anul·len alhora tots els menors d\'ordre ' + ordC) + '.'
            : 'No hi ha cap valor crític: ' + (E.generico === 0 ? 'tots els elements són zero, així que el rang és 0 per a qualsevol valor de ' + letra + '.'
              : (unMenor ? 'el menor d\'ordre ' + mx + ' no s\'anul·la per a cap valor de ' + letra
                : 'per a cap valor de ' + letra + ' no s\'anul·len alhora tots els menors d\'ordre ' + ordC) +
              ', així que el rang és sempre ' + E.generico + '.')));
        } else {
          var m3 = '<b>Encara no.</b> ';
          if (faltan.length) {
            m3 += 'Et ' + plural(faltan.length, 'falta', 'falten') + ' ' +
              faltan.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' i ') + '. ';
          }
          if (sobran.length) {
            m3 += 'En canvi, ' + sobran.map(function (r) { return K(letra + ' = ' + FT(r)); }).join(' i ') +
              ' ' + plural(sobran.length, 'no és un valor crític', 'no són valors crítics') +
              ': aquí ' + (unMenor ? 'el menor d\'ordre ' + mx + ' no s\'anul·la' : 'queda algun menor d\'ordre ' + ordC + ' diferent de zero') + '. ';
          }
          m3 += 'Els valors crítics són exactament els que ' + (unMenor ? 'anul·len el menor d\'ordre ' + mx : 'anul·len alhora tots els menors d\'ordre ' + ordC) + (buenas.length
              ? ', i en aquesta matriu són ' + buenas.map(function (b) { return K(letra + ' = ' + FT(b)); }).join(' i ') + '.'
              : ', i en aquesta matriu no n\'hi ha cap.');
          if (E.generico === 0) {
            m3 = '<b>No.</b> Tots els elements són zero, així que el rang és 0 per a qualsevol valor de ' + letra +
              ': no hi ha valors crítics.';
          }
          h1 += mal(m3);
        }
        if (E.criticos.length) {
          h1 += S.tabla(['Valor crític', 'Matriu en substituir', 'Rang'],
            E.criticos.map(function (c) {
              return [K(letra + ' = ' + FT(c.valor)), K(cap().matTex(c.matriz)), K(String(c.rango))];
            }));
        }

        /* --- decisión 4: el rango en cada valor crítico --- */
        h1 += titulo('Decisió 4 · el rang en cada valor crític');
        if (!buenas.length) {
          if (!rangosEl.length) {
            aciertos++;
            ok4 = true;
            h1 += bien('<b>Correcte.</b> Com que no hi ha valors crítics, no hi ha cap rang per recalcular: ' +
              'la casella es deixa buida.');
          } else {
            h1 += mal('<b>No.</b> Aquí no hi ha valors crítics, així que no cal donar cap rang a part: ' +
              'deixa aquesta casella buida.');
          }
        } else if (rangosEl.length !== buenas.length) {
          h1 += mal('<b>Falten dades.</b> Hi ha ' + buenas.length + ' ' +
            plural(buenas.length, 'valor crític', 'valors crítics') + ' i has escrit ' + rangosEl.length +
            ' ' + plural(rangosEl.length, 'rang', 'rangs') + '. Escriu un rang per cada valor crític, ' +
            'en el mateix ordre en què els has posat a dalt.');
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
            h1 += bien('<b>Correcte:</b> ' + E.criticos.map(function (c) {
              return 'per a ' + K(letra + ' = ' + FT(c.valor)) + ' el rang és ' + K(String(c.rango));
            }).join(', i ') + '.');
          } else {
            h1 += mal('<b>Gairebé:</b> ' + falladas.map(function (x) {
              return 'per a ' + K(letra + ' = ' + FT(x.val)) + ' has posat ' + K(String(x.puesto)) +
                ' i el rang és ' + K(String(x.bueno));
            }).join('; ') + '. Substitueix el valor a la matriu i torna a calcular el rang d\'aquesta matriu ' +
              'numèrica: és l\'error més freqüent, donar per bo el rang genèric.');
          }
        }

        /* --- marcador --- */
        h1 += titulo('Marcador d\'aquesta discussió');
        h1 += S.resultado(K(aciertos + '/' + deTotal), 'decisions correctes');
        h1 += S.kvs([
          'ordre del menor: <b>' + (ordEl === mx ? 'bé' : 'revisar') + '</b>',
          'rang genèric: <b>' + (rgenEl === E.generico ? 'bé' : 'revisar') + '</b>',
          'valors crítics: <b>' + (!faltan.length && !sobran.length ? 'bé' : 'revisar') + '</b>',
          'rang en cadascun: <b>' + (ok4 ? 'bé' : 'revisar') + '</b>'
        ]);
        h1 += (aciertos === deTotal
          ? bien('Discussió completa i correcta: ' + S.badge('4/4', 'ok') + ' Pots copiar-la tal qual en l\'examen.')
          : aviso('Corregeix l\'assenyalat i torna a prémer <b>Comprova</b>.'));

        h1 += figRecta(E.criticos, E.generico, letra, null);

        /* --- la discusión redactada --- */
        if (v.final) {
          h1 += titulo('Així es redacta la discussió en un examen');
          var red = '';
          red += '<p class="detc-txt"><b>1) Plantejament.</b> La matriu és de ' + MP.f + '×' + MP.c +
            ', per tant ' + K('\\operatorname{rg}(A) \\le \\min(' + MP.f + ', ' + MP.c + ') = ' + mx) +
            '. Estudiem primer un menor d\'ordre ' + mx + '.</p>';
          if (E.generico < mx) {
            red += '<p class="detc-txt"><b>2) Equació.</b> Tots els menors d\'ordre ' + mx + ' són zero per a qualsevol ' +
              'valor de ' + letra + (E.generico === 0 ? ': la matriu és nul·la i no hi ha res a resoldre.'
                : ', així que estudiem els d\'ordre ' + E.generico + ': ' + (E.criticos.length
                  ? 'només s\'anul·len tots alhora si ' + E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' o ') + '.'
                  : 'mai no s\'anul·len tots alhora.')) + '</p>';
          } else if (MP.f === MP.c) {
            var D2 = cap().detParam(MP, letra);
            red += '<div class="detc-caja">' + KD('\\det(A) = ' + D2.polTex +
              (D2.factorTex && D2.factorTex !== D2.polTex ? ' = ' + D2.factorTex : '')) + '</div>';
            red += '<p class="detc-txt"><b>2) Equació.</b> ' + K('\\det(A) = 0') +
              (E.criticos.length
                ? ' té per ' + plural(E.criticos.length, 'solució', 'solucions') + ' ' +
                  E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' i ') + '.'
                : ' no té solució, així que el determinant no s\'anul·la mai.') + '</p>';
          } else {
            red += '<p class="detc-txt"><b>2) Equació.</b> Com que la matriu no és quadrada, busquem els valors per als quals s\'anul·len alhora ' +
              'tots els menors d\'ordre ' + mx + ': ' +
              (E.criticos.length
                ? E.criticos.map(function (c) { return K(letra + ' = ' + FT(c.valor)); }).join(' o ') + '.'
                : 'no n\'hi ha cap, perquè sempre en queda algun de diferent de zero.') + '</p>';
          }
          red += '<p class="detc-txt"><b>3) Cas general.</b> Si ' + K(E.condicionGeneral || letra + ' \\in \\mathbb{R}') +
            ', ' + (E.generico ? 'hi ha un menor d\'ordre ' + E.generico + ' diferent de zero' : 'tots els elements són zero') + ' i per tant ' +
            K('\\operatorname{rg}(A) = ' + E.generico) + '.</p>';
          if (E.criticos.length) {
            red += '<p class="detc-txt"><b>4) Casos particulars.</b></p>';
            E.criticos.forEach(function (c) {
              red += '<p class="detc-txt">Per a ' + K(letra + ' = ' + FT(c.valor)) + ' la matriu queda ' +
                K(cap().matTex(c.matriz)) + ', el rang del qual és ' + K(String(c.rango)) + '. ' +
                S.esc(String(c.descripcion || '')) + '</p>';
            });
          }
          red += '<p class="detc-txt"><b>Resposta.</b></p>';
          red += S.tabla(['Cas', 'Rang'], E.tabla.map(function (t) {
            return [K(t.condicion), K('\\operatorname{rg}(A) = ' + t.rango)];
          }));
          h1 += '<div class="detc-caja dete-redaccion">' + red + '</div>';
          h1 += !E.criticos.length ? pista('Encara que no hi hagi casos per separar, no n\'hi ha prou d\'escriure «el rang és ' + E.generico +
            '»: indica per a quins valors de ' + letra + ' ho és (aquí, per a tots) i per què.') : pista('Fixa\'t en l\'ordre: primer el cas general i després els particulars. Mai no s\'' +
            'escriu «el rang és ' + E.generico + '» a seques: sempre <b>per casos</b> i amb la raó ' +
            'davant (quin menor no s\'anul·la).');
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
