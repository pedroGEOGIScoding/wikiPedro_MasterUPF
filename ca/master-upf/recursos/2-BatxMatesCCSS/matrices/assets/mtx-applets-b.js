/* =====================================================================
   mtx-applets-b.js · Módulo B del Tema 1 «Matrices»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/matrices/assets/mtx-applets-b.js

   Cubre los apartados 1.7 a 1.10 del tema:

     1.7   Suma de matrices y sus propiedades
     1.8   Producto de una matriz por un número
     1.9   Producto de una matriz fila por una matriz columna
     1.10  Producto de dos matrices

   ---------------------------------------------------------------------
   ÍNDICE DEL MÓDULO · los 9 applets que registra
   ---------------------------------------------------------------------

     suma            Suma y resta de matrices. Dos matrices editables. Si
                     las dimensiones no coinciden NO da un error: dice
                     cuáles son, por qué no se pueden sumar y qué haría
                     falta para poder hacerlo. Si coinciden, suma celda a
                     celda con un deslizador de paso que va encendiendo
                     los elementos uno a uno.

     propSuma        Propiedades de la suma. Comprueba con las matrices
                     del alumno (o con matrices generadas) la
                     conmutativa, la asociativa, la matriz nula como
                     elemento neutro y la matriz opuesta, enseñando
                     SIEMPRE las dos cuentas en paralelo y marcando si
                     coinciden elemento a elemento.

     escalar         Producto de una matriz por un número. Deslizador de
                     k con valores negativos y fraccionarios (paso 0,25):
                     se ve el producto k·a_ij dentro de cada celda y se
                     comprueban k(A+B)=kA+kB, (k+h)A=kA+hA y k(hA)=(kh)A.

     combinaLineal   Combinaciones lineales de matrices. Dos deslizadores
                     para alfa y beta, resultado en directo y comparación
                     con una matriz objetivo. Escenarios para anular la
                     combinación y para alcanzar un objetivo.

     filaColumna     Producto de una matriz fila por una matriz columna.
                     Empareja los términos con líneas de color (colocación
                     sin cruces: la columna a la izquierda y la fila
                     arriba a la derecha), muestra la suma de productos
                     término a término y avisa si las longitudes no
                     coinciden, diciendo cuántos elementos sobran.

     producto        Producto de matrices paso a paso. Diagrama de
                     compatibilidad (m×n)·(n×p)=m×p en el esquema clásico
                     (B arriba, A a la izquierda, el resultado en el
                     cruce). Modo celda a celda: el alumno elige c_ij y ve
                     encendidas la fila i de A y la columna j de B, con la
                     suma completa. Modo automático: la matriz entera.

     noConmuta       El producto no es conmutativo. Calcula A·B y B·A a la
                     vez, marca las posiciones en las que difieren e
                     incluye escenarios de divisores de cero, de fallo de
                     la propiedad cancelativa (A·B = A·C con B ≠ C) y de
                     dos matrices que SÍ conmutan.

     potencia        Potencias de una matriz. Tabla A, A², …, A^n con
                     deslizador de n, detección de periodicidad, de
                     matrices idempotentes y nilpotentes, y conjetura
                     razonada del valor de A^100.

     transforma      La matriz como transformación del plano. Matriz 2×2
                     con cuatro deslizadores aplicada a una figura
                     (cuadrado unidad, triángulo, casa o letra F): dibuja
                     original y transformada con S.plano, señala dónde van
                     los vectores (1,0) y (0,1), interpreta el
                     determinante como factor de área y muestra la
                     composición de dos matrices como producto.

   ---------------------------------------------------------------------
   Dependencias
   ---------------------------------------------------------------------
   Necesita el núcleo `mtx-applets.js` (window.MTX) y la capa de álgebra
   matricial `mtx-applets-alg.js`, que se cargan antes. De la capa se usan
   literalmente, sin reimplementar nada de álgebra:

     parseMat, matAleatoria, matTxt, matTex, dimTex, dimTxt, matIgual,
     difIguales, matSuma, matResta, matEscalar, matCombina, opuesta,
     matNula, matIdentidad, matTrans, filaPorColumna, matProd,
     matProdPasos, matPot, matPotPasos, det, esNula, traza, clasifica,
     fracDe, fracTex, plano, corte, textoPlano.

   Del núcleo: shell, registry, K, KD, esc, expr, paso, tabla, badge,
   kvs, resultado, svgWrap, txt, line, rect, circle, path, poly, leyenda,
   COL, etq, Frac.

   ---------------------------------------------------------------------
   Criterios didácticos y técnicos
   ---------------------------------------------------------------------
   1. Aritmética EXACTA con S.Frac (BigInt) en todo el módulo. La coma
      flotante solo aparece al pasar coordenadas a píxeles en `transforma`.
   2. Figuras GRANDES: ningún SVG baja de 760 × 500 unidades de viewBox,
      las celdas de las matrices dibujadas usan tipografía de 22 px y
      todos los rótulos van a 16 px o más y en negrita.
   3. Dentro de un <text> de SVG NUNCA se escribe LaTeX: los rótulos son
      texto llano («−3/2», «F1 · C2»), y las fórmulas bonitas van fuera
      de la figura, en el pie o en las tablas.
   4. Convención española: coma decimal en los textos y {,} dentro de
      KaTeX; signo menos tipográfico U+2212 en los rótulos de las figuras.
   5. Ninguna entrada mala rompe un applet: todo pasa por `safe`, que
      convierte cualquier Error en un aviso amable que dice qué corregir.
      Las operaciones imposibles (dimensiones incompatibles) no son
      errores: son una explicación con las dimensiones concretas y con lo
      que haría falta para poder operar.
   6. Todos los applets llevan botones de escenario con nombre.

   Clases CSS propias: prefijo `mtxb-`, añadidas al final de
   mtx-applets.css sin tocar ninguna regla anterior.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.MTX;
  if (!S) {
    if (window.console && console.error) {
      console.error('matrius mtx-applets-b.js necessita mtx-applets.js carregat abans.');
    }
    return;
  }

  var R = S.registry;
  var K = S.K, KD = S.KD, COL = S.COL;
  var Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a la capa de álgebra: si falta, el mensaje es claro. */
  function alg() {
    if (!S.parseMat || !S.matProdPasos || !S.matPotPasos || !S.plano) {
      throw Error('No s\'ha carregat la capa d\'àlgebra matricial (mtx-applets-alg.js). ' +
        'Torna a carregar la pàgina, si l\'avís persisteix, avisa el professor.');
    }
    return S;
  }

  function FR(v) { return alg().fracDe(v); }
  function FT(f) { return f.tex(true); }
  function cero(f) { return f.n === 0n; }
  function negF(f) { return f.n < 0n; }
  function numF(f) { return Number(f.n) / Number(f.d); }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function igF(a, b) { return a.cmp(b) === 0; }

  /* Fracción exacta en TEXTO LLANO para los rótulos de un <svg>:
     «8/5», «−3/5», «2». Dentro del SVG no hay KaTeX. */
  function fracTxt(f) {
    var n = String(f.n), d = String(f.d), neg = n.charAt(0) === '-';
    if (neg) n = n.slice(1);
    if (d.charAt(0) === '-') { d = d.slice(1); neg = !neg; }
    return (neg ? '\u2212' : '') + n + (d === '1' ? '' : '/' + d);
  }
  /* El mismo número entre paréntesis cuando es negativo: (−3)·2 */
  function fracTxtP(f) {
    var t = fracTxt(f);
    return t.charAt(0) === '\u2212' ? '(' + t + ')' : t;
  }
  /* Número decimal en texto llano con menos tipográfico. */
  function numTxt(x) { return S.etq(x, 2); }

  /* Botones de escenario a partir de una lista { txt, tip, set }. */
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

  /* Envoltorio: cualquier error se convierte en un aviso amable y nunca
     llega a window.MTX.log, porque el applet no ha «fallado»: es el
     alumno el que tiene que corregir lo que ha escrito. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad mtxb-err">No hi ha res a mostrar encara: revisa les dades que has escrit.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
        return '<div class="mx-bad mtxb-err">' + S.esc(m) + '</div>';
      }
    };
  }

  function parrafo(h) { return '<p class="mtxb-txt">' + h + '</p>'; }
  function titulillo(t) { return '<p class="mtxb-sub">' + t + '</p>'; }

  /* ------------------------------------------------------------------
     Rótulos largos dentro de un SVG.
     Los <text> de SVG no se parten solos, así que un título largo se
     sale del lienzo. anchoTxt() estima el ancho en píxeles (con holgura),
     parteTxt() lo trocea en líneas sin cortar palabras y txtLineas()
     dibuja las líneas una debajo de otra. NUNCA se reduce el cuerpo de
     letra: se parte el texto y, si hace falta, se ensancha el lienzo.
     ------------------------------------------------------------------ */
  function anchoTxt(s, size) { return Math.ceil(String(s).length * (size || 18) * 0.58); }
  function parteTxt(s, maxCar) {
    var palabras = String(s).split(/\s+/), lineas = [], act = '';
    palabras.forEach(function (p) {
      if (act === '') { act = p; return; }
      if ((act + ' ' + p).length <= maxCar) act += ' ' + p;
      else { lineas.push(act); act = p; }
    });
    if (act !== '') lineas.push(act);
    return lineas.length ? lineas : [''];
  }
  function anchoLineas(lineas, size) {
    return lineas.reduce(function (m, t) { return Math.max(m, anchoTxt(t, size)); }, 0);
  }
  function txtLineas(x, y, lineas, o, dy) {
    return lineas.map(function (t, q) {
      return S.txt(x, y + q * (dy || 26), t, o);
    }).join('');
  }

  /* ------------------------------------------------------------------
     Lectura de una matriz escrita por el alumno. Delega en parseMat de
     la capa y solo añade el límite de tamaño (para que la figura siga
     siendo legible) y un mensaje si el campo está vacío.
     ------------------------------------------------------------------ */
  var EJEMPLO = 'Escriu la matriu per files: les files se separen amb «;» i els elements ' +
    'amb espais, per exemple 1 2 3; 4 5 6. S\'admeten enters (3), negatius (-2), ' +
    'decimals amb coma (0,5) i fraccions (3/4).';

  function leeMat(txt, nombre, maxOrden) {
    nombre = nombre || 'la matriu';
    var s = String(txt === undefined || txt === null ? '' : txt).trim();
    if (s === '') throw Error('Falta ' + nombre + '. ' + EJEMPLO);
    var A = alg().parseMat(s);
    var lim = maxOrden || 6;
    if (A.f > lim || A.c > lim) {
      throw Error(nombre.charAt(0).toUpperCase() + nombre.slice(1) + ' és de ' + S.dimTxt(A) +
        ' i aquest applet treballa fins a ' + lim + '×' + lim + ', perquè la figura segueixi ' +
        'llegint-se bé en la pissarra. Prova amb una matriu més petita.');
    }
    return A;
  }

  /* ------------------------------------------------------------------
     Explicaciones de por qué una operación es IMPOSIBLE. No son errores:
     son la respuesta didáctica que el alumno necesita.
     ------------------------------------------------------------------ */
  function avisoSuma(A, B, verbo) {
    verbo = verbo || 'sumar';
    var h = '<div class="mtxb-imposible">';
    h += '<p class="mtxb-imposible-tit">No es poden ' + verbo + ' aquestes dues matrius</p>';
    h += parrafo('La primera és de <strong>' + S.dimTxt(A) + '</strong> (' + A.f + ' files i ' +
      A.c + ' columnes) i la segona és de <strong>' + S.dimTxt(B) + '</strong> (' + B.f +
      ' files i ' + B.c + ' columnes).');
    h += parrafo('La suma i la resta de matrius es fan <em>element a element</em>: a l\'element ' +
      'que ocupa el lloc $(i,j)$ de la primera li correspon el que ocupa el lloc $(i,j)$ de la ' +
      'segona. Perquè aquest aparellament existeixi, les dues matrius han de tenir ' +
      '<strong>exactament la mateixa dimensió</strong>.');
    var faltan = [];
    if (A.f !== B.f) {
      faltan.push('el nombre de <strong>files</strong> no coincideix: ' + A.f + ' enfront de ' + B.f +
        ' (' + (A.f > B.f ? 'a la segona li falten ' + (A.f - B.f) : 'a la primera li falten ' + (B.f - A.f)) +
        ' files)');
    }
    if (A.c !== B.c) {
      faltan.push('el nombre de <strong>columnes</strong> no coincideix: ' + A.c + ' enfront de ' + B.c +
        ' (' + (A.c > B.c ? 'a la segona li falten ' + (A.c - B.c) : 'a la primera li falten ' + (B.c - A.c)) +
        ' columnes)');
    }
    h += '<ul class="mtxb-avisos"><li>' + faltan.join('</li><li>') + '</li></ul>';
    h += parrafo('<strong>Què faria falta:</strong> escriu la segona matriu amb ' + A.f + ' files i ' +
      A.c + ' columnes (o canvia la primera perquè sigui de ' + S.dimTxt(B) + '). Fixa\'t que ' +
      '<em>cap</em> operació arregla això: no existeix la suma de matrius de dimensions diferents.');
    h += parrafo('Ull: per al <strong>producte</strong> la condició és una altra ' +
      '($(m\\times n)\\cdot(n\\times p)$, columnes de la primera iguals a files de la segona). ' +
      'Aquí, en canvi, fa falta la igualtat total de dimensions.');
    return h + '</div>';
  }

  function avisoProd(A, B) {
    var h = '<div class="mtxb-imposible">';
    h += '<p class="mtxb-imposible-tit">Aquestes dues matrius no es poden multiplicar en aquest ordre</p>';
    h += parrafo('La primera és de <strong>' + S.dimTxt(A) + '</strong> i la segona de ' +
      '<strong>' + S.dimTxt(B) + '</strong>. Per a multiplicar $A\\cdot B$ cal que el nombre de ' +
      '<strong>columnes de la primera</strong> coincideixi amb el nombre de <strong>files de la segona</strong>, ' +
      'perquè cada element del resultat és una fila de $A$ multiplicada per una columna de $B$ ' +
      'terme a terme, i aquests termes cal aparellar-los un a un.');
    h += '<ul class="mtxb-avisos"><li>columnes de la primera: <strong>' + A.c + '</strong></li>' +
      '<li>files de la segona: <strong>' + B.f + '</strong></li>' +
      '<li>' + A.c + ' ≠ ' + B.f + ', així que l\'aparellament fila-columna és impossible: ' +
      'una fila de $A$ té ' + A.c + ' nombres i una columna de $B$ té ' + B.f + '</li></ul>';
    h += parrafo('<strong>Què faria falta:</strong> una segona matriu amb <strong>' + A.c +
      ' files</strong> (de dimensió ' + A.c + '×p, amb la p que vulguis); llavors el producte ' +
      'existiria i seria de dimensió ' + A.f + '×p. ' +
      (B.c === A.f
        ? 'Fixa\'t que, en canvi, el producte <em>al revés</em> $B\\cdot A$ sí que existeix, perquè ' +
          B.c + ' = ' + A.f + ': una altra prova més que el producte de matrius no és commutatiu.'
        : 'Amb aquestes dimensions tampoc existeix el producte al revés $B\\cdot A$, perquè ' + B.c +
          ' ≠ ' + A.f + '.'));
    h += KD('(' + S.dimTex(A) + ')\\cdot(' + S.dimTex(B) + ') \\quad\\Longrightarrow\\quad ' +
      A.c + ' \\ne ' + B.f + '\\ \\text{: no existeix}');
    return h + '</div>';
  }

  /* ==================================================================
     1 · dibujo de matrices en SVG (celdas grandes, texto llano)
     ================================================================== */
  var PAL = [COL.azul, COL.rojo, COL.verde, COL.naranja, COL.morado, COL.teal, COL.rosa];
  var CEL = 22;            /* tamaño de la tipografía dentro de las celdas */
  var ROT = 18;            /* tamaño de los rótulos de las figuras          */

  function corchete(x, y, h, lado) {
    var w = 13;
    var d = (lado === 'izq')
      ? 'M ' + (x + w) + ' ' + y + ' L ' + x + ' ' + y + ' L ' + x + ' ' + (y + h) + ' L ' + (x + w) + ' ' + (y + h)
      : 'M ' + (x - w) + ' ' + y + ' L ' + x + ' ' + y + ' L ' + x + ' ' + (y + h) + ' L ' + (x - w) + ' ' + (y + h);
    return S.path(d, COL.eje, 3.4);
  }

  /* Rejilla de celdas con texto llano. txtFn(i, j) -> cadena.
     o = { cw, ch, size, fill(i,j), rotulo, rotuloCol, pie, sub(i,j) } */
  function dibujaCeldas(x0, y0, f, c, txtFn, o) {
    o = o || {};
    var cw = o.cw || 84, ch = o.ch || 58, pad = 14;
    var W = c * cw + 2 * pad, H = f * ch + 2 * pad;
    var s = S.rect(x0, y0, W, H, o.fondo || '#ffffff', '#dde5ec', { r: 8, sw: 1.3 });
    var i, j;
    for (i = 0; i < f; i++) {
      for (j = 0; j < c; j++) {
        var cx = x0 + pad + j * cw, cy = y0 + pad + i * ch;
        var col = o.fill ? o.fill(i, j) : null;
        if (col) s += S.rect(cx + 3, cy + 3, cw - 6, ch - 6, col, 'none', { r: 7 });
        var sub = o.sub ? o.sub(i, j) : null;
        if (sub) {
          /* Valor arriba y detalle debajo: con las bases separadas solo
             19 px las dos cajas de texto llegaban a tocarse (por ejemplo
             «6» y «2 · 3» en el applet escalar). Ahora se separan 25 px. */
          s += S.txt(cx + cw / 2, cy + ch / 2 - 2, txtFn(i, j), { size: o.size || CEL, weight: '700' });
          s += S.txt(cx + cw / 2, cy + ch / 2 + 23, sub, { size: 15, weight: '600', fill: COL.gris });
        } else {
          s += S.txt(cx + cw / 2, cy + ch / 2 + 8, txtFn(i, j), { size: o.size || CEL, weight: '700' });
        }
      }
    }
    s += corchete(x0 + 3, y0 + 3, H - 6, 'izq');
    s += corchete(x0 + W - 3, y0 + 3, H - 6, 'der');
    if (o.rotulo) {
      s += S.txt(x0 + W / 2, y0 - 13, o.rotulo, { size: ROT, weight: '700', fill: o.rotuloCol || COL.azulOsc });
    }
    if (o.pie) {
      s += S.txt(x0 + W / 2, y0 + H + 26, o.pie, { size: 16, weight: '700', fill: o.pieCol || COL.gris });
    }
    return {
      svg: s, W: W, H: H, x: x0, y: y0, cw: cw, ch: ch, pad: pad,
      cx: function (jj) { return x0 + pad + jj * cw + cw / 2; },
      cy: function (ii) { return y0 + pad + ii * ch + ch / 2; },
      x1: x0 + W, y1: y0 + H
    };
  }

  /* La misma rejilla, pero leyendo los elementos de una Mat. */
  function dibujaMat(x0, y0, A, o) {
    return dibujaCeldas(x0, y0, A.f, A.c, function (i, j) { return fracTxt(A.a[i][j]); }, o);
  }

  /* Ancho de celda razonable según el número de columnas que hay que
     encajar en la figura, sin bajar nunca de 64 (tipografía de 22 px). */
  function anchoCelda(colsTotales) {
    if (colsTotales <= 6) return 92;
    if (colsTotales <= 9) return 84;
    if (colsTotales <= 12) return 76;
    return 68;
  }

  /* Operador grande (+, −, ·, =, ≠) centrado entre dos matrices.

     Se fija una familia tipográfica concreta a propósito: el «distinto
     de» U+2260 se veía defectuoso (el igual y la barra inclinada,
     descolocados entre sí) porque el <text> heredaba la letra de la
     página, y con esa letra el navegador compone el símbolo a partir de
     dos tipografías distintas. Con esta pila el glifo ≠ sale entero y de
     una sola pieza en cualquier sistema, y el resto de operadores no
     cambian de aspecto. */
  var FAM_OP = "'DejaVu Sans', 'Liberation Sans', Arial, Helvetica, sans-serif";
  function operador(x, y, s) {
    return S.txt(x, y + 10, s, { size: 34, weight: '700', fill: COL.eje, family: FAM_OP });
  }

  /* Marco final de la figura.

     El ancho nunca baja de 760 unidades de viewBox (figuras grandes,
     tipografía de 22 px en las celdas).

     El alto YA NO es un valor fijo con un mínimo de 500: se mide lo que
     realmente se ha dibujado con S.altoDibujado(body) y se le añade un
     margen inferior de 24 px. Con la altura fija sobraban entre 150 y
     200 px de lienzo vacío al final de varias figuras (combinaLineal,
     noConmuta…), que en la página se veían como un hueco blanco enorme
     bajo el último elemento. El alto que pasa quien llama se sigue
     respetando como MÍNIMO solo si es menor que el contenido, es decir,
     nunca recorta nada: se toma siempre el máximo entre el contenido
     medido y lo que haga falta para no cortar. */
  var MARGEN_ABAJO = 24;
  function figura(body, W, H, label, cap) {
    var alto = S.altoDibujado ? S.altoDibujado(body) + MARGEN_ABAJO : 0;
    if (!(alto > 0)) alto = Math.round(H);      /* por si no se mide nada */
    return S.svgWrap(body, Math.max(760, Math.round(W)), Math.round(alto), label, cap);
  }

  /* Colores de resalte reutilizados en todo el módulo. */
  var HI = {
    fila: 'rgba(25,118,210,.18)',
    col: 'rgba(46,125,50,.18)',
    celda: 'rgba(198,40,40,.24)',
    dif: 'rgba(198,40,40,.20)',
    ok: 'rgba(46,125,50,.16)',
    suave: 'rgba(120,144,156,.10)'
  };

  /* Tabla de dos columnas comparando dos matrices elemento a elemento. */
  function comparaMatrices(nom1, M1, nom2, M2) {
    var dif = [];
    if (M1.f === M2.f && M1.c === M2.c) dif = alg().difIguales(M1, M2);
    var iguales = (M1.f === M2.f && M1.c === M2.c && dif.length === 0);
    var h = '<div class="ap-grid2">';
    h += '<div class="ap-card ' + (iguales ? 'ap-card-ok' : 'ap-card-ko') + '">' +
      '<div class="ap-card-tit">' + nom1 + '</div>' + KD(S.matTex(M1, { marca: dif })) + '</div>';
    h += '<div class="ap-card ' + (iguales ? 'ap-card-ok' : 'ap-card-ko') + '">' +
      '<div class="ap-card-tit">' + nom2 + '</div>' + KD(S.matTex(M2, { marca: dif })) + '</div>';
    h += '</div>';
    return { html: h, iguales: iguales, dif: dif };
  }

  /* Lista «a_{12}, a_{23}» de posiciones en TeX. */
  function posTex(dif, letra) {
    letra = letra || 'c';
    return dif.map(function (p) {
      return letra + '_{' + (p[0] + 1) + (p[1] + 1) + '}';
    }).join(',\\ ');
  }

  /* ==================================================================
     2 · applet «suma» · Suma y resta de matrices
     ================================================================== */
  R.suma = function (node) {
    S.shell(node, 'Suma i resta de matrius',
      'Escriu cada matriu <strong>per files</strong>: les files se separen amb «;» (o amb un salt de ' +
      'línia) i els elements amb espais. Exemple copiable per a $A$: <code>1 2 3; 4 5 6</code>, ' +
      'i per a $B$: <code>0 -1 2; 3 3 -4</code>. Pots utilitzar fraccions i decimals amb coma: ' +
      '<code>1/2 3; 0 -2,5</code>. Tria amb el selector si vols calcular $A+B$ o $A-B$, i mou el ' +
      'control lliscant <em>pas</em> per a anar encenent els elements del resultat d\'un en un ' +
      '(pas 0 = veure el resultat sencer). Si les dimensions no coincideixen, l\'applet no dona un error: ' +
      't\'explica exactament per què aquesta suma no existeix.',
      [
        { id: 'A', type: 'textarea', label: 'Matriu A', rows: 3, value: '1 2 3; 4 5 6', place: '1 2 3; 4 5 6', ancho: '260px' },
        { id: 'B', type: 'textarea', label: 'Matriu B', rows: 3, value: '0 -1 2; 3 3 -4', place: '0 -1 2; 3 3 -4', ancho: '260px' },
        { id: 'op', type: 'select', label: 'Operació', value: 'suma', options: [
          { value: 'suma', label: 'A + B' }, { value: 'resta', label: 'A − B' }
        ] },
        { id: 'paso', type: 'range', label: 'Pas (0 = tot)', min: 0, max: 25, step: 1, value: 0 },
        chips([
          { txt: 'Suma 2×3', tip: 'El cas bàsic, amb enters positius i negatius',
            set: { A: '1 2 3; 4 5 6', B: '0 -1 2; 3 3 -4', op: 'suma', paso: 0 } },
          { txt: 'Resta pas a pas', tip: 'La resta també és element a element',
            set: { A: '5 -2; 0 7', B: '3 4; -1 7', op: 'resta', paso: 1 } },
          { txt: 'Amb fraccions', tip: 'L\'aritmètica és exacta: 1/2 + 1/3 = 5/6',
            set: { A: '1/2 1/3; 2/5 -1', B: '1/3 1/6; 1/5 3/4', op: 'suma', paso: 0 } },
          { txt: 'A + (−A) = 0', tip: 'La matriu oposada: el resultat és la matriu nul·la',
            set: { A: '2 -3 1; 0 4 -5', B: '-2 3 -1; 0 -4 5', op: 'suma', paso: 0 } },
          { txt: 'Element neutre', tip: 'Sumar la matriu nul·la no canvia res',
            set: { A: '7 -1; 2 0', B: '0 0; 0 0', op: 'suma', paso: 0 } },
          { txt: 'Dimensions incompatibles', tip: 'Una 2×3 i una 3×2: l\'applet explica per què no es pot',
            set: { A: '1 2 3; 4 5 6', B: '1 2; 3 4; 5 6', op: 'suma', paso: 0 } },
          { txt: 'Gairebé compatibles', tip: 'Mateixes files, diferent nombre de columnes',
            set: { A: '1 2 3; 4 5 6', B: '1 2; 3 4', op: 'suma', paso: 0 } },
          { txt: 'Matrius a l\'atzar', tip: 'Genera dues matrius 3×3 enters', set: {},
            extra: function (ctl) {
              var A = S.matAleatoria(3, 3, { min: -6, max: 6 });
              var B = S.matAleatoria(3, 3, { min: -6, max: 6 });
              ctl.A.value = S.matTxt(A); ctl.B.value = S.matTxt(B);
              ctl.op.value = 'suma'; ctl.paso.value = '0';
            } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'la matriu A');
        var B = leeMat(v.B, 'la matriu B');
        var resta = v.op === 'resta';
        var signo = resta ? '\u2212' : '+';
        var signoTex = resta ? '-' : '+';

        if (A.f !== B.f || A.c !== B.c) {
          return avisoSuma(A, B, resta ? 'restar' : 'sumar');
        }

        var Cm = resta ? S.matResta(A, B) : S.matSuma(A, B);
        var n = A.f * A.c;
        var paso = Math.round(Number(v.paso) || 0);
        if (paso > n) paso = 0;
        var hayPaso = paso >= 1;
        var pi = hayPaso ? Math.floor((paso - 1) / A.c) : -1;
        var pj = hayPaso ? (paso - 1) % A.c : -1;

        /* --- figura --- */
        var cw = anchoCelda(3 * A.c);
        var mostrado = function (i, j) { return !hayPaso || (i * A.c + j) < paso; };
        var resalte = function (i, j) {
          if (!hayPaso) return null;
          if (i === pi && j === pj) return HI.celda;
          return mostrado(i, j) ? HI.ok : null;
        };
        var y0 = 120;
        var gA = dibujaMat(46, y0, A, { cw: cw, rotulo: 'A  (' + A.f + '\u00d7' + A.c + ')', fill: resalte });
        var xB = gA.x1 + 62;
        var gB = dibujaMat(xB, y0, B, { cw: cw, rotulo: 'B  (' + B.f + '\u00d7' + B.c + ')', fill: resalte });
        var xC = gB.x1 + 68;
        var gC = dibujaCeldas(xC, y0, Cm.f, Cm.c, function (i, j) {
          return mostrado(i, j) ? fracTxt(Cm.a[i][j]) : '?';
        }, {
          cw: cw,
          rotulo: (resta ? 'A \u2212 B' : 'A + B') + '  (' + Cm.f + '\u00d7' + Cm.c + ')',
          rotuloCol: COL.rojo,
          fill: function (i, j) {
            if (!hayPaso) return HI.ok;
            if (i === pi && j === pj) return HI.celda;
            return mostrado(i, j) ? HI.ok : HI.suave;
          }
        });
        var body = '';
        body += S.txt(40, 46, 'La suma i la resta es fan element a element: cada casella amb la casella del mateix lloc',
          { size: 17, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 72, 'Dimensions: ' + A.f + '\u00d7' + A.c + '  i  ' + B.f + '\u00d7' + B.c +
          '  \u2192  resultat ' + Cm.f + '\u00d7' + Cm.c, { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + gB.svg + gC.svg;
        body += operador((gA.x1 + xB) / 2, y0 + gA.H / 2, signo);
        body += operador((gB.x1 + xC) / 2, y0 + gA.H / 2, '=');
        var yPie = y0 + gA.H + 62;
        if (hayPaso) {
          var a = A.a[pi][pj], b = B.a[pi][pj], c2 = Cm.a[pi][pj];
          body += S.txt(40, yPie, 'Pas ' + paso + ' de ' + n + ' → casella de la fila ' + (pi + 1) +
            ' i la columna ' + (pj + 1) + ':', { size: 18, weight: '700', anchor: 'start', fill: COL.rojo });
          body += S.txt(40, yPie + 30, fracTxtP(a) + ' ' + signo + ' ' + fracTxtP(b) + ' = ' + fracTxt(c2),
            { size: 24, weight: '700', anchor: 'start', fill: COL.texto });
          /* enlaces de color entre las tres casillas del mismo lugar */
          var yy = gA.cy(pi);
          body += S.line(gA.cx(pj) + cw / 2 - 6, yy, gB.cx(pj) - cw / 2 + 6, yy, COL.rojo, 2.4, '6 5');
          body += S.line(gB.cx(pj) + cw / 2 - 6, yy, gC.cx(pj) - cw / 2 + 6, yy, COL.rojo, 2.4, '6 5');
        } else {
          body += S.txt(40, yPie, 'Control lliscant «pas» a 0: es veu el resultat complet. Mou-lo per veure\'l casella a casella.',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var W = gC.x1 + 46, H = yPie + 60;

        var cap = 'Element a element: ' +
          K('c_{ij} = a_{ij} ' + signoTex + ' b_{ij}') + ', amb ' + K('1 \\le i \\le ' + A.f) +
          ' i ' + K('1 \\le j \\le ' + A.c) + '.';
        var h = figura(body, W, H, 'Suma de matrius element a element', cap);

        /* --- desarrollo en LaTeX --- */
        h += KD(S.matTex(A) + signoTex + S.matTex(B) + '=' + S.matTex(Cm));

        /* --- tabla de todas las casillas --- */
        var filas = [], i, j;
        for (i = 0; i < A.f; i++) {
          for (j = 0; j < A.c; j++) {
            var f2 = [
              K('c_{' + (i + 1) + (j + 1) + '}'),
              K(FT(A.a[i][j]) + signoTex + S.parNegTex(FT(B.a[i][j]))),
              K(FT(Cm.a[i][j]))
            ];
            f2.clase = (hayPaso && i === pi && j === pj) ? 'mtxb-ok' : '';
            filas.push(f2);
          }
        }
        h += titulillo('Els ' + n + ' càlculs, un per casella');
        h += S.tabla(['casella', 'operació', 'resultat'], filas);

        /* --- comentario didáctico --- */
        if (S.esNula(Cm)) {
          h += parrafo(S.badge('resultat: la matriu nul·la', 'info') +
            ' Tots els elements s\'han anul·lat dos a dos: la segona matriu és l\'' +
            '<strong>oposada</strong> de la primera, $B = -A$, i per això $A + (-A) = 0$.');
        }
        if (!resta && S.esNula(B)) {
          h += parrafo(S.badge('element neutre', 'si') +
            ' Has sumat la <strong>matriu nul·la</strong> de dimensió ' + S.dimTxt(B) +
            ': el resultat és $A$ una altra vegada. Per això es diu que la matriu nul·la és l\'element ' +
            'neutre de la suma en el conjunt de les matrius d\'aquesta dimensió.');
        }
        h += parrafo('Fixa\'t que el resultat té <strong>la mateixa dimensió</strong> que els dos ' +
          'sumands: la suma mai canvia la grandària de la matriu. I que la resta és simplement ' +
          '$A - B = A + (-B)$, és a dir, sumar l\'oposada de $B$.');
        return h;
      }));
  };

  /* ==================================================================
     3 · applet «propSuma» · Propiedades de la suma
     ================================================================== */
  R.propSuma = function (node) {
    S.shell(node, 'Propietats de la suma de matrius',
      'Escriu tres matrius <strong>de la mateixa dimensió</strong>, per files i separant les files amb ' +
      '«;»: per exemple $A$ = <code>1 2; 3 4</code>, $B$ = <code>0 -1; 5 2</code> i ' +
      '$C$ = <code>2 2; -1 0</code>. També valen fraccions (<code>1/2 3; 0 -2</code>). ' +
      'Tria la propietat que vols comprovar i l\'applet fa els <strong>dos càlculs en paral·lel</strong> ' +
      'i compara els resultats casella per casella. Amb el botó «Matrius a l\'atzar» es generen tres ' +
      'matrius noves per a tornar a comprovar-ho.',
      [
        { id: 'A', type: 'textarea', label: 'Matriu A', rows: 3, value: '1 2; 3 4', ancho: '210px' },
        { id: 'B', type: 'textarea', label: 'Matriu B', rows: 3, value: '0 -1; 5 2', ancho: '210px' },
        { id: 'C', type: 'textarea', label: 'Matriu C', rows: 3, value: '2 2; -1 0', ancho: '210px' },
        { id: 'prop', type: 'select', label: 'Propietat', value: 'conmutativa', options: [
          { value: 'conmutativa', label: 'Commutativa: A + B = B + A' },
          { value: 'asociativa', label: 'Associativa: (A + B) + C = A + (B + C)' },
          { value: 'neutro', label: 'Element neutre: A + 0 = A' },
          { value: 'opuesta', label: 'Matriu oposada: A + (−A) = 0' },
          { value: 'todas', label: 'Les quatre alhora' }
        ] },
        chips([
          { txt: 'Commutativa', tip: 'A + B = B + A', set: { prop: 'conmutativa', A: '1 2; 3 4', B: '0 -1; 5 2', C: '2 2; -1 0' } },
          { txt: 'Associativa', tip: '(A + B) + C = A + (B + C)', set: { prop: 'asociativa', A: '1 2; 3 4', B: '0 -1; 5 2', C: '2 2; -1 0' } },
          { txt: 'Element neutre', tip: 'La matriu nul·la no canvia res', set: { prop: 'neutro', A: '3 -2; 0 5', B: '0 0; 0 0', C: '1 1; 1 1' } },
          { txt: 'Matriu oposada', tip: 'A + (−A) = 0', set: { prop: 'opuesta', A: '3 -2; 0 5', B: '-3 2; 0 -5', C: '1 1; 1 1' } },
          { txt: 'Les quatre juntes', tip: 'Resum de les quatre propietats', set: { prop: 'todas', A: '1 2; 3 4', B: '0 -1; 5 2', C: '2 2; -1 0' } },
          { txt: 'Rectangulars 2×3', tip: 'Les propietats no són cosa de les quadrades',
            set: { prop: 'todas', A: '1 0 2; -3 4 1', B: '2 -1 0; 5 5 -2', C: '0 3 -1; 1 -1 4' } },
          { txt: 'Amb fraccions', tip: 'L\'aritmètica exacta també respecta les propietats',
            set: { prop: 'asociativa', A: '1/2 1/3; 1/4 2', B: '1/6 1/3; 3/4 -1', C: '1/3 1; -1/2 1/5' } },
          { txt: 'Matrius a l\'atzar', tip: 'Tres matrius 3×3 noves', set: {},
            extra: function (ctl) {
              ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 5 }));
              ctl.B.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 5 }));
              ctl.C.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 5 }));
            } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'la matriu A');
        var B = leeMat(v.B, 'la matriu B');
        var C = leeMat(v.C, 'la matriu C');
        if (A.f !== B.f || A.c !== B.c) return avisoSuma(A, B);
        var necesitaC = (v.prop === 'asociativa' || v.prop === 'todas');
        if (necesitaC && (A.f !== C.f || A.c !== C.c)) return avisoSuma(A, C);

        var O = S.matNula(A.f, A.c);
        var mA = S.opuesta(A);
        var h = parrafo('Les tres matrius són de dimensió <strong>' + S.dimTxt(A) + '</strong>, així que ' +
          'totes les sumes que apareixen existeixen i totes donen matrius d\'aquesta mateixa dimensió.');

        var lista = (v.prop === 'todas')
          ? ['conmutativa', 'asociativa', 'neutro', 'opuesta']
          : [v.prop];

        var figuras = 0;
        lista.forEach(function (p) {
          var izq, der, nomI, nomD, tex, titulo, comento;
          if (p === 'conmutativa') {
            izq = S.matSuma(A, B); der = S.matSuma(B, A);
            nomI = 'A + B'; nomD = 'B + A';
            tex = 'A + B = B + A';
            titulo = 'Propietat commutativa';
            comento = 'Sumar és sumar casella per casella, i en cada casella se sumen dos <em>nombres</em>: ' +
              'com la suma de nombres sí que és commutativa, la de matrius també ho és. ' +
              'Compte: això <strong>no</strong> passarà amb el producte de matrius.';
          } else if (p === 'asociativa') {
            izq = S.matSuma(S.matSuma(A, B), C); der = S.matSuma(A, S.matSuma(B, C));
            nomI = '(A + B) + C'; nomD = 'A + (B + C)';
            tex = '(A + B) + C = A + (B + C)';
            titulo = 'Propietat associativa';
            comento = 'Tant és per on comencis a agrupar. Gràcies a aquesta propietat es pot escriure ' +
              '$A + B + C$ <em>sense parèntesi</em>, perquè no hi ha ambigüitat.';
          } else if (p === 'neutro') {
            izq = S.matSuma(A, O); der = A;
            nomI = 'A + 0'; nomD = 'A';
            tex = 'A + 0 = 0 + A = A';
            titulo = 'Element neutre: la matriu nul·la';
            comento = 'La matriu nul·la de dimensió ' + S.dimTxt(A) + ' fa en les matrius el mateix paper ' +
              'que el nombre 0 en els nombres. Ull: hi ha <strong>una matriu nul·la per cada dimensió</strong>.';
          } else {
            izq = S.matSuma(A, mA); der = O;
            nomI = 'A + (−A)'; nomD = 'matriu nul·la 0';
            tex = 'A + (-A) = 0';
            titulo = 'Matriu oposada';
            comento = 'L\'oposada $-A$ s\'obté canviant de signe <em>tots</em> els elements. ' +
              'Que existeixi oposada és el que permet definir la resta: $A - B = A + (-B)$.';
          }
          var cmp = comparaMatrices(nomI, izq, nomD, der);
          h += '<div class="mtxb-prop">';
          h += titulillo(titulo + ' &nbsp; ' + K(tex));
          h += cmp.html;
          h += parrafo(cmp.iguales
            ? S.badge('es compleix', 'si') + ' Les dues matrius coincideixen en les ' + (izq.f * izq.c) +
              ' caselles, una per una.'
            : S.badge('no coincideixen', 'no') + ' Difereixen en ' + K(posTex(cmp.dif)) + '.');
          h += parrafo(comento);
          h += '</div>';

          /* Una figura grande con las dos cuentas en paralelo, solo para
             la primera propiedad de la lista: así el applet no se vuelve
             interminable cuando se piden las cuatro. */
          if (figuras === 0) {
            figuras++;
            var cw = anchoCelda(2 * izq.c + 2);
            var dif = {};
            cmp.dif.forEach(function (q) { dif[q[0] + '-' + q[1]] = true; });
            var pinta = function (i, j) { return dif[i + '-' + j] ? HI.dif : HI.ok; };
            var g1 = dibujaMat(60, 130, izq, { cw: cw, rotulo: nomI, fill: pinta });
            var xx = g1.x1 + 90;
            var g2 = dibujaMat(xx, 130, der, { cw: cw, rotulo: nomD, fill: pinta, rotuloCol: COL.verde });
            var body = S.txt(40, 52, titulo + ': els dos càlculs, en paral·lel',
              { size: 19, weight: '700', anchor: 'start', fill: COL.azulOsc });
            body += S.txt(40, 80, cmp.iguales
              ? 'Els dos camins porten exactament a la mateixa matriu.'
              : 'Els dos camins no porten a la mateixa matriu: mira les caselles marcades.',
              { size: 17, weight: '600', anchor: 'start', fill: cmp.iguales ? COL.verde : COL.rojo });
            body += g1.svg + g2.svg;
            body += operador((g1.x1 + xx) / 2, 130 + g1.H / 2, cmp.iguales ? '=' : '\u2260');
            h += figura(body, g2.x1 + 60, 130 + g1.H + 90, titulo,
              'Comprovació amb matrius concretes: ' + K(tex) + '.');
          }
        });

        if (v.prop === 'todas') {
          h += titulillo('Resum');
          h += parrafo('Amb aquestes quatre propietats —commutativa, associativa, element neutre i ' +
            'element oposat— el conjunt de les matrius de dimensió ' + S.dimTxt(A) +
            ' amb la suma té exactament la mateixa estructura que els nombres enters amb la suma. ' +
            'És el que en cursos posteriors es diu <em>grup commutatiu</em>. L\'important ara és ' +
            'que pots operar amb matrius amb la mateixa confiança amb la qual operes amb nombres, ' +
            '<strong>sempre que només sumis i restis</strong>.');
        }
        return h;
      }));
  };

  /* ==================================================================
     4 · applet «escalar» · Producto de una matriz por un número
     ================================================================== */
  R.escalar = function (node) {
    S.shell(node, 'Producte d\'una matriu per un nombre',
      'Escriu la matriu $A$ per files (<code>1 2 3; 4 5 6</code>; també valen fraccions com a ' +
      '<code>1/2 3; 0 -2</code>) i mou el control lliscant de $k$: avança de <strong>0,25 en 0,25</strong>, ' +
      'així que pots provar valors negatius i fraccionaris. A la figura veuràs dins de cada casella ' +
      'el càlcul $k\\cdot a_{ij}$ i el seu resultat. Amb el selector de propietat i la matriu $B$ ' +
      '(<code>0 -1 2; 3 3 -4</code>) i el segon nombre $h$ es comproven $k(A+B)=kA+kB$, ' +
      '$(k+h)A=kA+hA$ i $k(hA)=(kh)A$.',
      [
        { id: 'A', type: 'textarea', label: 'Matriu A', rows: 3, value: '1 2 3; 4 5 6', ancho: '240px' },
        { id: 'k', type: 'range', label: 'Nombre k', min: -4, max: 4, step: 0.25, value: 2 },
        { id: 'prop', type: 'select', label: 'Comprova', value: 'ninguna', options: [
          { value: 'ninguna', label: 'Només el producte kA' },
          { value: 'distrib1', label: 'k(A + B) = kA + kB' },
          { value: 'distrib2', label: '(k + h)A = kA + hA' },
          { value: 'asoc', label: 'k(hA) = (kh)A' }
        ] },
        { id: 'B', type: 'textarea', label: 'Matriu B', rows: 3, value: '0 -1 2; 3 3 -4', ancho: '240px' },
        { id: 'h', type: 'range', label: 'Nombre h', min: -4, max: 4, step: 0.25, value: -1 },
        chips([
          { txt: 'k = 3 (engrandeix)', tip: 'Multiplica per un enter positiu', set: { A: '1 2 3; 4 5 6', k: 3, prop: 'ninguna' } },
          { txt: 'k = −1 (matriu oposada)', tip: 'Multiplicar per −1 dona l\'oposada d\'A', set: { A: '1 2 3; 4 5 6', k: -1, prop: 'ninguna' } },
          { txt: 'k = 0 (matriu nul·la)', tip: 'Multiplica per 0 aixafa la matriu a la nul·la', set: { A: '1 2 3; 4 5 6', k: 0, prop: 'ninguna' } },
          { txt: 'k = 1/2', tip: 'Un escalar fraccionari: cada element es divideix per 2', set: { A: '2 4 6; 8 -10 0', k: 0.5, prop: 'ninguna' } },
          { txt: 'Treure factor comú', tip: 'Tots els elements són múltiples de 3', set: { A: '3 -6 9; 12 0 -3', k: 0.25, prop: 'ninguna' } },
          { txt: 'Distributiva k(A+B)', tip: 'k(A + B) = kA + kB', set: { A: '1 2 3; 4 5 6', B: '0 -1 2; 3 3 -4', k: 2, prop: 'distrib1' } },
          { txt: 'Distributiva (k+h)A', tip: '(k + h)A = kA + hA', set: { A: '1 2 3; 4 5 6', k: 3, h: -1, prop: 'distrib2' } },
          { txt: 'Associativa k(hA)', tip: 'k(hA) = (kh)A', set: { A: '1 2 3; 4 5 6', k: 2, h: 0.5, prop: 'asoc' } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'la matriu A');
        var k = FR(String(v.k));
        var hh = FR(String(v.h));
        var kA = S.matEscalar(A, k);

        /* --- figura: A, el número k y kA con la cuenta dentro --- */
        var cw = anchoCelda(2 * A.c + 2);
        var y0 = 130;
        var gA = dibujaMat(56, y0, A, { cw: cw, rotulo: 'A  (' + S.dimTxt(A) + ')' });
        var xR = gA.x1 + 150;
        var gR = dibujaCeldas(xR, y0, A.f, A.c, function (i, j) {
          return fracTxt(kA.a[i][j]);
        }, {
          cw: Math.max(cw, 100), ch: 66,
          rotulo: 'k \u00b7 A', rotuloCol: COL.rojo,
          fill: function () { return cero(k) ? HI.suave : HI.ok; },
          sub: function (i, j) { return fracTxtP(k) + ' \u00b7 ' + fracTxtP(A.a[i][j]); }
        });
        var body = S.txt(40, 48, 'Multiplica una matriu per un nombre: es multipliquen tots els elements, un per un',
          { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 76, 'k = ' + fracTxt(k) + '   (la dimensió no canvia: continua sent ' + S.dimTxt(A) + ')',
          { size: 18, weight: '700', anchor: 'start', fill: COL.rojo });
        body += gA.svg + gR.svg;
        /* El escalar y el punto de multiplicar iban en DOS <text>
           apilados (el número arriba y el «·» debajo), que se pisaban y
           daban la impresión de un símbolo roto. Ahora es una sola
           línea, «2 ·», con el mismo cuerpo de 30 px. */
        body += S.txt((gA.x1 + xR) / 2, y0 + gA.H / 2 + 10, fracTxt(k) + ' \u00b7',
          { size: 30, weight: '700', fill: COL.rojo });
        var W = gR.x1 + 56, H = y0 + Math.max(gA.H, gR.H) + 90;
        body += S.txt(40, H - 34, cero(k)
          ? 'Amb k = 0 tots els productes valen 0: el resultat és la matriu nul·la.'
          : 'Cada casella de la dreta mostra el càlcul i, a sobre, el seu resultat.',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });

        var h = figura(body, W, H, 'Producte d\'una matriu per un nombre',
          'Definició: ' + K('k\\cdot A = k\\cdot (a_{ij}) = (k\\, a_{ij})') + '. ' +
          'El nombre $k$ s\'anomena <em>escalar</em>.');

        h += KD(FT(k) + '\\cdot' + S.matTex(A) + '=' + S.matTex(kA));

        /* --- comentarios según el valor de k --- */
        if (cero(k)) {
          h += parrafo(S.badge('k = 0', 'info') + ' El resultat és la <strong>matriu nul·la</strong> de ' +
            S.dimTxt(A) + '. Fixa\'t en l\'avís important: $k\\cdot A = 0$ pot ocórrer perquè $k=0$ ' +
            '<em>o</em> perquè $A$ sigui la matriu nul·la. No hi ha més possibilitats.');
        } else if (igF(k, new Frac(1))) {
          h += parrafo(S.badge('k = 1', 'si') + ' Multiplicar per 1 deixa la matriu igual: el nombre 1 és l\'' +
            'element neutre d\'aquest producte.');
        } else if (igF(k, new Frac(-1))) {
          h += parrafo(S.badge('k = −1', 'info') + ' El resultat és la <strong>matriu oposada</strong> $-A$: ' +
            'multiplicar per $-1$ és exactament canviar de signe tots els elements.');
        } else if (negF(k)) {
          h += parrafo('Amb $k$ negatiu tots els elements canvien de signe <em>a més</em> de canviar de ' +
            'mida. Comprova-ho casella per casella a la figura.');
        }

        /* --- propiedad elegida --- */
        if (v.prop !== 'ninguna') {
          var izq, der, tex, titulo, coment;
          if (v.prop === 'distrib1') {
            var B = leeMat(v.B, 'la matriu B');
            if (A.f !== B.f || A.c !== B.c) return h + avisoSuma(A, B);
            izq = S.matEscalar(S.matSuma(A, B), k);
            der = S.matSuma(S.matEscalar(A, k), S.matEscalar(B, k));
            tex = 'k\\,(A + B) = k\\,A + k\\,B';
            titulo = 'Distributiva respecte de la suma de matrius';
            coment = 'Tant és sumar primer i multiplicar després, o multiplicar cada matriu per $k$ i ' +
              'sumar després. És la propietat que permet «treure el factor comú» un nombre d\'una suma de matrius.';
          } else if (v.prop === 'distrib2') {
            izq = S.matEscalar(A, k.mas(hh));
            der = S.matSuma(S.matEscalar(A, k), S.matEscalar(A, hh));
            tex = '(k + h)\\,A = k\\,A + h\\,A';
            titulo = 'Distributiva respecte de la suma de nombres';
            coment = 'Aquí el que es reparteix és el <em>nombre</em>: $k + h = ' + fracTxt(k) + ' + ' +
              fracTxt(hh) + ' = ' + fracTxt(k.mas(hh)) + '$. És la mateixa idea que $ (3+2)\\cdot x = 3x + 2x$.';
          } else {
            izq = S.matEscalar(S.matEscalar(A, hh), k);
            der = S.matEscalar(A, k.por(hh));
            tex = 'k\\,(h\\,A) = (k\\,h)\\,A';
            titulo = 'Associativa mixta';
            coment = 'Multiplica dues vegades seguides per nombres és el mateix que multiplicar una sola vegada ' +
              'pel producte d\'aquests nombres: $k\\cdot h = ' + fracTxt(k) + ' \\cdot ' + fracTxt(hh) +
              ' = ' + fracTxt(k.por(hh)) + '$.';
          }
          var cmp = comparaMatrices('primer membre', izq, 'segon membre', der);
          h += titulillo(titulo + ' &nbsp; ' + K(tex));
          h += cmp.html;
          h += parrafo((cmp.iguales ? S.badge('es compleix', 'si') : S.badge('no coincideixen', 'no')) +
            ' ' + coment);
        }
        return h;
      }));
  };

  /* ==================================================================
     5 · applet «combinaLineal» · Combinaciones lineales de matrices
     ================================================================== */
  R.combinaLineal = function (node) {
    S.shell(node, 'Combinacions lineals de matrius',
      'Una <strong>combinació lineal</strong> de $A$ i $B$ és qualsevol matriu de la forma ' +
      '$\\alpha A + \\beta B$. Escriu les dues matrius per files —per exemple $A$ = <code>1 0; 0 1</code> ' +
      'i $B$ = <code>0 1; 1 0</code>— i mou els dos controls lliscants: $\\alpha$ i $\\beta$ van de ' +
      '<strong>0,5 en 0,5</strong> entre $-4$ i $4$. A «matriu objectiu» pots escriure la matriu que ' +
      'vols aconseguir (<code>2 3; 3 2</code>) i l\'applet et diu si la combinació actual l\'aconsegueix ' +
      'i en quines caselles falla. Deixa-ho buit si no vols objectiu.',
      [
        { id: 'A', type: 'textarea', label: 'Matriu A', rows: 3, value: '1 0; 0 1', ancho: '210px' },
        { id: 'B', type: 'textarea', label: 'Matriu B', rows: 3, value: '0 1; 1 0', ancho: '210px' },
        { id: 'al', type: 'range', label: 'α (coeficient de A)', min: -4, max: 4, step: 0.5, value: 2 },
        { id: 'be', type: 'range', label: 'β (coeficient de B)', min: -4, max: 4, step: 0.5, value: 3 },
        { id: 'obj', type: 'textarea', label: 'Matriu objectiu (opcional)', rows: 3, value: '2 3; 3 2', ancho: '210px' },
        chips([
          { txt: 'Objectiu aconseguit', tip: '2A + 3B dona just la matriu objectiu',
            set: { A: '1 0; 0 1', B: '0 1; 1 0', al: 2, be: 3, obj: '2 3; 3 2' } },
          { txt: 'Anul·la la combinació', tip: 'Amb B = −A n\'hi ha prou amb β = α per a obtenir la nul·la',
            set: { A: '1 2; 3 4', B: '-1 -2; -3 -4', al: 1, be: 1, obj: '0 0; 0 0' } },
          { txt: 'Punt mitjà (1/2, 1/2)', tip: 'La mitjana aritmètica d\'A i B',
            set: { A: '2 4; 6 8', B: '0 -2; 4 2', al: 0.5, be: 0.5, obj: '1 1; 5 5' } },
          { txt: 'Només A (β = 0)', tip: 'Una combinació lineal pot utilitzar una sola matriu',
            set: { A: '1 2; 3 4', B: '0 1; 1 0', al: 3, be: 0, obj: '3 6; 9 12' } },
          { txt: 'Combinació nul·la trivial', tip: 'α = β = 0 sempre dona la matriu nul·la',
            set: { A: '1 2; 3 4', B: '5 -1; 0 2', al: 0, be: 0, obj: '0 0; 0 0' } },
          { txt: 'Rectangulars 2×3', tip: 'Les combinacions lineals no necessiten matrius quadrades',
            set: { A: '1 0 2; -1 3 1', B: '2 1 0; 0 -1 4', al: 1, be: -2, obj: '-3 -2 2; -1 5 -7' } },
          { txt: 'Dimensions incompatibles', tip: 'Si A i B no tenen la mateixa dimensió no hi ha combinació',
            set: { A: '1 2; 3 4', B: '1 2 3; 4 5 6', al: 1, be: 1, obj: '' } },
          { txt: 'Matrius a l\'atzar', tip: 'Dues matrius 2×2 noves', set: {},
            extra: function (ctl) {
              ctl.A.value = S.matTxt(S.matAleatoria(2, 2, { min: -4, max: 4 }));
              ctl.B.value = S.matTxt(S.matAleatoria(2, 2, { min: -4, max: 4 }));
              ctl.obj.value = '';
            } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'la matriu A');
        var B = leeMat(v.B, 'la matriu B');
        if (A.f !== B.f || A.c !== B.c) return avisoSuma(A, B, 'combinar linealment');
        var al = FR(String(v.al)), be = FR(String(v.be));
        var aA = S.matEscalar(A, al), bB = S.matEscalar(B, be);
        var Rm = S.matCombina(al, A, be, B);

        var objTxt = String(v.obj === undefined || v.obj === null ? '' : v.obj).trim();
        var Obj = null, dif = null, alcanzado = false;
        if (objTxt !== '') {
          Obj = leeMat(objTxt, 'la matriu objectiu');
          if (Obj.f === Rm.f && Obj.c === Rm.c) {
            dif = S.difIguales(Rm, Obj);
            alcanzado = dif.length === 0;
          }
        }

        /* --- figura: αA + βB = R --- */
        var cw = anchoCelda(3 * A.c + 3);
        /* y0 = 140 dejaba el rótulo «α · A = …» (que se pinta en y0 − 13)
           tocando la línea «Dimensión de todas las matrices» (y = 104). */
        var y0 = 150;
        var g1 = dibujaMat(46, y0, aA, { cw: cw, rotulo: '\u03b1 \u00b7 A  =  ' + fracTxt(al) + ' \u00b7 A' });
        var x2 = g1.x1 + 66;
        var g2 = dibujaMat(x2, y0, bB, { cw: cw, rotulo: '\u03b2 \u00b7 B  =  ' + fracTxt(be) + ' \u00b7 B' });
        var x3 = g2.x1 + 72;
        var difMap = {};
        if (dif) dif.forEach(function (p) { difMap[p[0] + '-' + p[1]] = true; });
        var g3 = dibujaMat(x3, y0, Rm, {
          cw: cw, rotulo: '\u03b1A + \u03b2B', rotuloCol: COL.rojo,
          fill: function (i, j) {
            if (!dif) return HI.ok;
            return difMap[i + '-' + j] ? HI.dif : HI.ok;
          }
        });
        var body = S.txt(40, 48, 'Combinació lineal: s\'estira cada matriu amb el seu coeficient i després se sumen',
          { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, '\u03b1 = ' + fracTxt(al) + '        \u03b2 = ' + fracTxt(be),
          { size: 20, weight: '700', anchor: 'start', fill: COL.rojo });
        body += S.txt(40, 104, 'Dimensió de totes les matrius: ' + S.dimTxt(A),
          { size: 16, weight: '600', anchor: 'start', fill: COL.gris });
        body += g1.svg + g2.svg + g3.svg;
        body += operador((g1.x1 + x2) / 2, y0 + g1.H / 2, '+');
        body += operador((g2.x1 + x3) / 2, y0 + g1.H / 2, '=');
        var yPie = y0 + g1.H + 56;
        /* El pie iba en un solo <text> y se salía del lienzo (~33 px).
           Ahora se parte en líneas y el lienzo se ensancha si hace falta,
           sin tocar el cuerpo de letra (18 px en negrita). */
        var pieTxt, pieSize = 18, pieCol = COL.gris, pieW = '700';
        if (Obj && Obj.f === Rm.f && Obj.c === Rm.c) {
          pieTxt = alcanzado
            ? 'Objectiu assolit: la combinació coincideix amb la matriu objectiu en totes les caselles.'
            : (dif.length === 1 ? 'Encara no: falla 1 casella' : 'Encara no: fallen ' + dif.length + ' caselles') +
              ' (marcades en vermell). Mou els controls lliscants.';
          pieCol = alcanzado ? COL.verde : COL.rojo;
        } else if (S.esNula(Rm)) {
          pieTxt = 'La combinació s\'ha ANUL·LAT: el resultat és la matriu nul·la.';
          pieCol = COL.verde;
        } else {
          pieTxt = 'Mou els controls lliscants i observa com canvia cada casella del resultat.';
          pieSize = 17; pieW = '600';
        }
        var pieL = parteTxt(pieTxt, 62);
        body += txtLineas(40, yPie, pieL,
          { size: pieSize, weight: pieW, anchor: 'start', fill: pieCol }, 26);
        var h = figura(body,
          Math.max(g3.x1 + 46, 40 + anchoLineas(pieL, pieSize) + 40),
          yPie + 60 + (pieL.length - 1) * 26, 'Combinació lineal de dues matrius',
          'La combinació lineal és ' + K('\\alpha A + \\beta B') + ', amb ' +
          K('\\alpha = ' + FT(al)) + ' i ' + K('\\beta = ' + FT(be)) + '.');

        h += KD(FT(al) + '\\cdot' + S.matTex(A) + '+' + FT(be) + '\\cdot' + S.matTex(B) + '=' + S.matTex(Rm));

        /* --- lectura del resultado --- */
        if (S.esNula(Rm)) {
          var trivial = cero(al) && cero(be);
          h += parrafo(S.badge('combinació nul·la', trivial ? 'info' : 'si') + ' ' + (trivial
            ? 'Amb $\\alpha = 0$ i $\\beta = 0$ el resultat és la matriu nul·la, però això passa sempre: ' +
              'és la <strong>combinació trivial</strong> i no diu res sobre $A$ i $B$.'
            : 'S\'ha aconseguit $\\alpha A + \\beta B = 0$ amb coeficients <strong>no</strong> nuls. ' +
              'Això significa que una de les dues matrius és múltiple de l\'altra: són ' +
              '<em>linealment dependents</em>. En aquest cas ' +
              (cero(be) ? '$A$ és la matriu nul·la' : '$A = ' + FT(be.opuesto().entre(cero(al) ? F1() : al)) + 'B$') + '.'));
        }
        if (Obj) {
          if (Obj.f !== Rm.f || Obj.c !== Rm.c) {
            h += parrafo(S.badge('objectiu impossible', 'no') + ' La matriu objectiu és de ' +
              S.dimTxt(Obj) + ' i la combinació sempre surt de ' + S.dimTxt(Rm) +
              ': per molts valors que provis, mai coincidiran. Canvia l\'objectiu a una matriu de ' +
              S.dimTxt(Rm) + '.');
          } else if (alcanzado) {
            h += parrafo(S.badge('objectiu aconseguit', 'si') + ' Amb $\\alpha = ' + FT(al) + '$ i $\\beta = ' +
              FT(be) + '$ s\'obté exactament la matriu objectiu. Quan això ocorre es diu que ' +
              'la matriu objectiu <strong>és combinació lineal</strong> de $A$ i $B$.');
          } else {
            h += parrafo(S.badge('encara no', 'no') + ' La combinació actual i l\'objectiu difereixen en ' +
              K(posTex(dif)) + '. Has de moure primer $\\alpha$ mirant només una d\'aquestes caselles.');
            h += comparaMatrices(K('\\alpha A + \\beta B'), Rm, 'objetivo', Obj).html;
          }
        }
        h += parrafo('Observa una idea que reapareix en l\'apartat del rang: totes les matrius que ' +
          'es poden escriure com $\\alpha A + \\beta B$ formen una família; esbrinar si una matriu ' +
          'concreta pertany a aquesta família és resoldre un sistema d\'equacions amb incògnites ' +
          '$\\alpha$ i $\\beta$, una equació per casella.');
        return h;
      }));
  };

  /* ==================================================================
     6 · applet «filaColumna» · Producto de una fila por una columna
     ================================================================== */
  R.filaColumna = function (node) {
    S.shell(node, 'Producte d\'una matriu fila per una matriu columna',
      'Escriu la <strong>fila</strong> amb els elements separats per espais: <code>2 -1 3</code>. ' +
      'Escriu la <strong>columna</strong> també amb espais o separant les files amb «;»: ' +
      '<code>4 5 -2</code> o <code>4; 5; -2</code>; les dues formes valen. S\'admeten fraccions ' +
      '(<code>1/2 3 -1/4</code>). Mou el control lliscant <em>pas</em> per a anar aparellant els termes ' +
      'd\'un en un: pas 0 mostra tots els aparellaments alhora. Si les longituds no coincideixen, ' +
      'l\'applet et diu quants elements sobren o falten.',
      [
        { id: 'F', type: 'text', label: 'Fila (1×n)', value: '2 -1 3', place: '2 -1 3', ancho: '220px' },
        { id: 'C', type: 'text', label: 'Columna (n×1)', value: '4; 5; -2', place: '4; 5; -2', ancho: '220px' },
        { id: 'paso', type: 'range', label: 'Pas (0 = tot)', min: 0, max: 6, step: 1, value: 0 },
        chips([
          { txt: 'Cas bàsic 1×3 · 3×1', tip: 'Tres productes i una suma', set: { F: '2 -1 3', C: '4; 5; -2', paso: 0 } },
          { txt: 'Pas a pas', tip: 'Comença pel primer aparellament', set: { F: '2 -1 3', C: '4; 5; -2', paso: 1 } },
          { txt: 'Resultat zero', tip: 'La suma de productes s\'anul·la sense que cap factor sigui 0', set: { F: '1 2 3', C: '3; 0; -1', paso: 0 } },
          { txt: 'Amb fraccions', tip: 'Aritmètica exacta amb denominadors', set: { F: '1/2 2/3 -1', C: '4; 3; 1/2', paso: 0 } },
          { txt: 'Longitud 5', tip: 'El mateix mecanisme amb cinc termes', set: { F: '1 -2 0 3 1', C: '2; 1; 7; -1; 4', paso: 0 } },
          { txt: 'Preus × quantitats', tip: 'La interpretació econòmica del producte fila per columna', set: { F: '3 5 2', C: '10; 4; 6', paso: 0 } },
          { txt: 'Longituds diferents', tip: 'Una fila de 3 i una columna de 2: impossible', set: { F: '2 -1 3', C: '4; 5', paso: 0 } }
        ])
      ],
      safe(function (v) {
        var fila = leeMat(v.F, 'la fila');
        var colm = leeMat(v.C, 'la columna');
        if (fila.f !== 1) {
          if (fila.c === 1) fila = S.matTrans(fila);
          else throw Error('La fila ha de tenir una sola fila ($1 \\times n$) i la que has escrit és de ' +
            S.dimTxt(fila) + '. Escriu els elements separats per espais en una sola línia: 2 -1 3.');
        }
        if (colm.c !== 1) {
          if (colm.f === 1) colm = S.matTrans(colm);
          else throw Error('La columna ha de tenir una sola columna ($n \\times 1$) i la que has escrit és de ' +
            S.dimTxt(colm) + '. Escriu els elements separats per «;» o per espais: 4; 5; -2.');
        }
        var n = fila.c, m = colm.f;

        if (n !== m) {
          var hb = '<div class="mtxb-imposible">';
          hb += '<p class="mtxb-imposible-tit">Aquestes dues matrius no es poden multiplicar</p>';
          hb += parrafo('La fila és de <strong>1×' + n + '</strong> (té ' + n + ' elements) i la columna ' +
            'és de <strong>' + m + '×1</strong> (té ' + m + ' elements).');
          hb += parrafo('El producte d\'una fila per una columna consisteix en <strong>aparellar</strong> el ' +
            'primer element de la fila amb el primer de la columna, el segon amb el segon, i així ' +
            'successivament, multiplicar cada parella i sumar-ho tot. Amb ' + n + ' i ' + m +
            ' elements aquest aparellament no es pot completar: ' +
            (n > m ? (n - m === 1 ? 'sobra 1 element' : 'sobren ' + (n - m) + ' elements') + ' a la fila'
                   : (m - n === 1 ? 'sobra 1 element' : 'sobren ' + (m - n) + ' elements') + ' a la columna') + '.');
          hb += parrafo('<strong>Què faria falta:</strong> que la fila i la columna tinguin el ' +
            '<em>mateix</em> nombre $n$ d\'elements. Escriu ' +
            (n > m ? 'una columna amb ' + n + ' elements' : 'una fila amb ' + m + ' elements') +
            ' i el producte existirà; el seu resultat serà sempre <strong>un sol nombre</strong> ' +
            '(una matriu $1\\times1$).');
          hb += KD('(1 \\times ' + n + ')\\cdot(' + m + ' \\times 1) \\quad\\Longrightarrow\\quad ' +
            n + ' \\ne ' + m + '\\ \\text{: no existeix}');
          return hb + '</div>';
        }

        var fc = S.filaPorColumna(fila.a[0], colm.col(0));
        var paso = Math.round(Number(v.paso) || 0);
        if (paso > n) paso = 0;
        var activo = function (i) { return paso === 0 || i === (paso - 1); };
        var colorDe = function (i) { return PAL[i % PAL.length]; };
        var suaviza = function (col) { return col + '33'; };

        /* --- figura sin cruces: la columna a la izquierda, la fila
               arriba a la derecha; las líneas van hacia abajo y hacia la
               izquierda, y por construcción no se cortan entre sí. --- */
        /* Título en DOS líneas: en una sola se salía del lienzo por la
           derecha (~189 px). Se mantiene el cuerpo de 18 px en negrita.
           Se calcula ANTES que la figura porque el bloque de matrices
           tiene que empezar por debajo de la última línea del título. */
        var titFC = parteTxt('Producte fila per columna: s\'emparellen els termes del mateix ordre, ' +
          'es multipliquen i se sumen', 58);
        var yTit = 42, dyTit = 26, sizeTit = 18;
        /* Base de la última línea + su parte descendente. */
        var fondoTit = yTit + (titFC.length - 1) * dyTit + Math.ceil(sizeTit * 0.32);
        var cwF = anchoCelda(n + 2);
        /* El rótulo «fila F (1×n)» se pinta en yF − 13 con cuerpo 18, así
           que su borde superior está en yF − 26. Se exige un aire limpio
           de 24 px entre el final del título y ese borde. */
        var xF = 300, yF = Math.max(92, Math.round(fondoTit + 24 + 26));
        var gF = dibujaCeldas(xF, yF, 1, n, function (i, j) { return fracTxt(fila.a[0][j]); }, {
          cw: cwF, rotulo: 'fila F  (1\u00d7' + n + ')',
          fill: function (i, j) { return activo(j) ? suaviza(colorDe(j)) : null; }
        });
        var yC = yF + 130;
        var gC = dibujaCeldas(60, yC, n, 1, function (i) { return fracTxt(colm.a[i][0]); }, {
          cw: 110, ch: 60, rotulo: 'columna C  (' + n + '\u00d71)', rotuloCol: COL.verde,
          fill: function (i) { return activo(i) ? suaviza(colorDe(i)) : null; }
        });
        var body = txtLineas(40, yTit, titFC,
          { size: sizeTit, weight: '700', anchor: 'start', fill: COL.azulOsc }, dyTit);
        body += gF.svg + gC.svg;
        /* líneas de emparejamiento */
        var i;
        for (i = 0; i < n; i++) {
          if (!activo(i)) continue;
          var x1 = gF.cx(i), y1 = gF.y + gF.H - 2;
          var x2 = gC.x1 + 2, y2 = gC.cy(i);
          /* La curva baja MUY vertical al principio (punto de control a
             90 px, no a 46): así cada trazo se mantiene pegado a su
             columna durante los primeros píxeles y ya no roza el rótulo
             «a_i · b_i» de la pareja anterior. */
          body += S.path('M ' + x1 + ' ' + y1 + ' C ' + x1 + ' ' + (y1 + 90) + ', ' +
            (x2 + 60) + ' ' + y2 + ', ' + x2 + ' ' + y2, colorDe(i), 3.2, 'none', paso === 0 ? '' : '');
          body += S.circle(x1, y1, 5, colorDe(i), '#ffffff', 1.6);
          body += S.circle(x2, y2, 5, colorDe(i), '#ffffff', 1.6);
          body += S.txt(x1 + 16, y1 + 28, 'a' + (i + 1) + ' \u00b7 b' + (i + 1),
            { size: 16, weight: '700', fill: colorDe(i), anchor: 'start' });
        }
        /* fichas de los productos, en línea, cada una de su color */
        var yP = Math.max(gC.y1, gF.y + gF.H) + 74;
        var bx = 60;
        for (i = 0; i < n; i++) {
          var texto = fracTxtP(fc.pasos[i].a) + ' \u00b7 ' + fracTxtP(fc.pasos[i].b) + ' = ' + fracTxt(fc.pasos[i].prod);
          var anc = Math.max(150, 14 * texto.length + 26);
          body += S.rect(bx, yP, anc, 46, activo(i) ? suaviza(colorDe(i)) : '#f6f8fa',
            colorDe(i), { r: 10, sw: activo(i) ? 2.4 : 1.2 });
          body += S.txt(bx + anc / 2, yP + 30, texto, { size: 19, weight: '700', fill: COL.texto });
          bx += anc + 18;
        }
        var yS = yP + 86;
        body += S.txt(60, yS, 'Suma de tots els productes:', { size: 17, weight: '700', anchor: 'start', fill: COL.gris });
        var sumaTxt = fc.pasos.map(function (p) { return fracTxtP(p.prod); }).join(' + ') + '  =  ' + fracTxt(fc.valor);
        body += S.txt(60, yS + 34, sumaTxt, { size: 24, weight: '700', anchor: 'start', fill: COL.rojo });
        /* El lienzo tiene que dar cabida también al título. */
        var W = Math.max(gF.x1 + 60, bx + 20, 780,
          40 + anchoLineas(titFC, 18) + 40, 60 + anchoTxt(sumaTxt, 24) + 40), H = yS + 64;

        var h = figura(body, W, H, 'Producte d\'una fila per una columna',
          'En símbols: ' + K('F\\cdot C = ' + (n > 3 ? 'a_1b_1 + a_2b_2 + \\dots + a_{' + n + '}b_{' + n + '}' : ['a_1b_1', 'a_2b_2', 'a_3b_3'].slice(0, n).join(' + '))) +
          '. El resultat és una matriu ' + K('1\\times 1') + ', és a dir, <strong>un nombre</strong>.');

        h += KD(S.matTex(fila) + '\\cdot' + S.matTex(colm) + '=' + fc.tex);

        /* --- tabla de los emparejamientos --- */
        var filasT = [];
        for (i = 0; i < n; i++) {
          var ft = [
            K('a_{' + (i + 1) + '}\\cdot b_{' + (i + 1) + '}'),
            K(FT(fc.pasos[i].a) + '\\cdot ' + S.parNegTex(FT(fc.pasos[i].b))),
            K(FT(fc.pasos[i].prod))
          ];
          ft.clase = activo(i) && paso !== 0 ? 'mtxb-ok' : '';
          filasT.push(ft);
        }
        filasT.push({ celdas: ['<strong>suma</strong>', '', '<strong>' + K(FT(fc.valor)) + '</strong>'], clase: 'mtxb-ok' });
        h += titulillo('Els ' + n + ' aparellaments');
        h += S.tabla(['parella', 'producte', 'valor'], filasT);

        if (paso >= 1) {
          h += parrafo(S.badge('pas ' + paso + ' de ' + n, 'info') +
            ' Ara mateix només està encesa la parella número ' + paso +
            ': l\'element ' + K('a_{' + paso + '} = ' + FT(fc.pasos[paso - 1].a)) + ' de la fila i l\'element ' +
            K('b_{' + paso + '} = ' + FT(fc.pasos[paso - 1].b)) + ' de la columna. Segueix movent el control lliscant.');
        }
        if (cero(fc.valor)) {
          var hayCero = fc.pasos.some(function (p) { return cero(p.a) || cero(p.b); });
          h += parrafo(S.badge('resultat 0', 'info') + ' El producte val 0' +
            (hayCero ? '.' : ' <strong>encara que cap factor és zero</strong>: els productes positius i ' +
              'negatius s\'han compensat. Aquesta és l\'arrel d\'un fenomen que veuràs en el producte de ' +
              'matrius: pot sortir la matriu nul·la sense que cap de les dues matrius ho sigui.'));
        }
        h += parrafo('Aquest càlcul és el <strong>maó</strong> amb el qual es construeix el producte de ' +
          'dues matrius: cada element $c_{ij}$ del producte és exactament la fila $i$ de la primera ' +
          'multiplicada per la columna $j$ de la segona, igual que aquí.');
        return h;
      }));
  };

  /* ==================================================================
     7 · applet «producto» · Producto de matrices paso a paso
     ================================================================== */
  R.producto = function (node) {
    S.shell(node, 'Producte de matrius pas a pas',
      'Escriu les dues matrius per files, separant les files amb «;»: per exemple $A$ = ' +
      '<code>1 2 3; 4 5 6</code> i $B$ = <code>1 0; 0 1; 2 -1</code>. També valen fraccions ' +
      '(<code>1/2 3; 0 -2</code>). En el mode <em>cel·la a cel·la</em> tria la fila $i$ i la columna $j$ ' +
      'amb els dos selectors i l\'applet encén <strong>la fila $i$ de $A$ i la columna $j$ de $B$</strong>, ' +
      'que són just les que intervenen en $c_{ij}$; en el mode <em>automàtic</em> es calcula la matriu ' +
      'sencera. Si les dimensions no encaixen, l\'applet explica per què i què faria falta.',
      [
        { id: 'A', type: 'textarea', label: 'Matriu A', rows: 3, value: '1 2 3; 4 5 6', ancho: '230px' },
        { id: 'B', type: 'textarea', label: 'Matriu B', rows: 3, value: '1 0; 0 1; 2 -1', ancho: '230px' },
        { id: 'modo', type: 'select', label: 'Mode', value: 'celda', options: [
          { value: 'celda', label: 'Cel·la a cel·la' }, { value: 'auto', label: 'Automàtic (matriu sencera)' }
        ] },
        { id: 'i', type: 'number', label: 'Fila i', min: 1, max: 6, step: 1, value: 1 },
        { id: 'j', type: 'number', label: 'Columna j', min: 1, max: 6, step: 1, value: 1 },
        chips([
          { txt: '2×3 · 3×2', tip: 'El resultat és 2×2: «perden» les dimensions interiors',
            set: { A: '1 2 3; 4 5 6', B: '1 0; 0 1; 2 -1', modo: 'celda', i: 1, j: 1 } },
          { txt: 'Tria c₂₂', tip: 'Fila 2 d\'A per columna 2 de B',
            set: { A: '1 2 3; 4 5 6', B: '1 0; 0 1; 2 -1', modo: 'celda', i: 2, j: 2 } },
          { txt: 'Matriu per vector 3×3 · 3×1', tip: 'El cas dels sistemes d\'equacions',
            set: { A: '1 1 1; 2 -1 1; 1 2 -1', B: '6; 3; 4', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Per la identitat', tip: 'A · I = A: la identitat és l\'element neutre',
            set: { A: '2 -1 0; 3 5 1', B: '1 0; 0 1; 0 0', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Per la matriu nul·la', tip: 'A · 0 = 0, amb la dimensió que correspongui',
            set: { A: '2 -1; 3 5', B: '0 0; 0 0', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Quadrades 3×3', tip: 'Nou elements, nou productes fila per columna',
            set: { A: '1 2 0; 0 1 3; 2 0 1', B: '1 0 2; 3 1 0; 0 2 1', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Incompatible 2×3 · 2×3', tip: 'La mateixa mida, però el producte no existeix',
            set: { A: '1 2 3; 4 5 6', B: '1 0 1; 2 1 0', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Columna per fila (1×3 · 3×1)', tip: 'Un producte que dona una matriu 1×1',
            set: { A: '2 -1 3', B: '4; 5; -2', modo: 'auto', i: 1, j: 1 } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'la matriu A');
        var B = leeMat(v.B, 'la matriu B');
        var pp = S.matProdPasos(A, B);

        if (!pp.compatible) return avisoProd(A, B);

        var P = pp.P;
        var celda = v.modo === 'celda';
        var i = Math.round(Number(v.i) || 1), j = Math.round(Number(v.j) || 1);
        var aviso = '';
        if (celda) {
          if (i < 1 || i > P.f) {
            aviso += parrafo(S.badge('fila fora de rang', 'info') + ' El resultat té ' + P.f +
              (P.f === 1 ? ' fila' : ' files') + ', de manera que $i$ ha d\'estar entre 1 i ' + P.f +
              '. He fet servir $i = ' + Math.min(Math.max(i, 1), P.f) + '$.');
            i = Math.min(Math.max(i, 1), P.f);
          }
          if (j < 1 || j > P.c) {
            aviso += parrafo(S.badge('columna fora de rang', 'info') + ' El resultat té ' + P.c +
              (P.c === 1 ? ' columna' : ' columnes') + ', de manera que $j$ ha d\'estar entre 1 i ' + P.c +
              '. He fet servir $j = ' + Math.min(Math.max(j, 1), P.c) + '$.');
            j = Math.min(Math.max(j, 1), P.c);
          }
        }
        var ii = i - 1, jj = j - 1;

        /* --- figura: esquema clásico (B arriba, A a la izquierda,
               el resultado en el cruce) --- */
        var cw = anchoCelda(A.c + B.c + 2);
        var yB = 116;
        var xA = 46;
        var gA0 = { W: A.c * cw + 28 };
        var xB = xA + gA0.W + 78;
        var gB = dibujaMat(xB, yB, B, {
          cw: cw, rotulo: 'B  (' + S.dimTxt(B) + ')', rotuloCol: COL.verde,
          fill: celda ? function (r, c2) { return c2 === jj ? HI.col : null; } : null
        });
        var yA = gB.y1 + 76;
        var gA = dibujaMat(xA, yA, A, {
          cw: cw, rotulo: 'A  (' + S.dimTxt(A) + ')',
          fill: celda ? function (r) { return r === ii ? HI.fila : null; } : null
        });
        var gP = dibujaMat(xB, yA, P, {
          cw: cw, rotulo: 'A \u00b7 B  (' + S.dimTxt(P) + ')', rotuloCol: COL.rojo,
          fill: function (r, c2) {
            if (!celda) return HI.ok;
            if (r === ii && c2 === jj) return HI.celda;
            if (r === ii) return HI.fila;
            if (c2 === jj) return HI.col;
            return null;
          }
        });
        var body = S.txt(40, 44, 'Esquema del producte: B a dalt, A a l\'esquerra i el resultat en l\'encreuament',
          { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 72, 'Compatibilitat: (' + A.f + '\u00d7' + A.c + ') \u00b7 (' + B.f + '\u00d7' +
          B.c + ') = ' + P.f + '\u00d7' + P.c + '   \u2192  coincideixen ' + A.c + ' columnes de A amb ' +
          B.f + ' files de B', { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        if (celda) {
          body += S.line(gA.x1 + 6, gA.cy(ii), gP.x - 6, gA.cy(ii), COL.azul, 2.6, '7 6');
          /* La vertical verde se para POR ENCIMA del rótulo «A · B (m×n)»
             del resultado (que se pinta en gP.y − 13): antes lo atravesaba
             de arriba abajo. */
          body += S.line(gB.cx(jj), gB.y1 + 6, gB.cx(jj), gP.y - 36, COL.verde, 2.6, '7 6');
        }
        body += gB.svg + gA.svg + gP.svg;
        var yPie = Math.max(gA.y1, gP.y1) + 58;
        if (celda) {
          var cel = pp.celdas[ii][jj];
          body += S.txt(40, yPie, 'c' + (ii + 1) + (jj + 1) + ' = fila ' + (ii + 1) + ' de A  \u00b7  columna ' +
            (jj + 1) + ' de B', { size: 19, weight: '700', anchor: 'start', fill: COL.rojo });
          var cuenta = cel.sumandos.map(function (p) {
            return fracTxtP(p.a) + '\u00b7' + fracTxtP(p.b);
          }).join(' + ') + '  =  ' + fracTxt(cel.valor);
          body += S.txt(40, yPie + 34, cuenta, { size: 22, weight: '700', anchor: 'start', fill: COL.texto });
        } else {
          body += S.txt(40, yPie, 'Mode automàtic: les ' + (P.f * P.c) + ' caselles del resultat, ja calculades.',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var W = Math.max(gP.x1 + 46, gB.x1 + 46), H = yPie + 66;

        var h = aviso;
        h += figura(body, W, H, 'Producte de matrius, esquema per files i columnes',
          'Regla de compatibilitat: ' + K('(m\\times n)\\cdot(n\\times p) = m\\times p') +
          '. Cada casella és ' + K('c_{ij} = \\sum_{k=1}^{' + A.c + '} a_{ik}\\,b_{kj}') + '.');

        h += KD(S.matTex(A) + '\\cdot' + S.matTex(B) + '=' + S.matTex(P,
          celda ? { marca: [[ii, jj]] } : {}));

        if (celda) {
          var c3 = pp.celdas[ii][jj];
          h += titulillo('Càlcul detallat de ' + K('c_{' + i + j + '}'));
          h += S.paso('1', '<p>Prenem la <strong>fila ' + i + '</strong> de $A$ i la ' +
            '<strong>columna ' + j + '</strong> de $B$:</p>' +
            KD(S.matTex(S.matDe([A.a[ii]])) + '\\quad\\text{i}\\quad ' +
              S.matTex(S.matTrans(S.matDe([B.col(jj)])))), 'mtxb-paso0');
          h += S.paso('2', '<p>Emparellem terme a terme i multipliquem:</p>' + KD(c3.tex));
          h += S.paso('3', '<p>El valor obtingut ocupa el lloc $(' + i + ',' + j + ')$ del resultat:</p>' +
            KD('c_{' + i + j + '} = ' + FT(c3.valor)));
          var filasD = c3.sumandos.map(function (p, k) {
            return [K('a_{' + i + (k + 1) + '}\\cdot b_{' + (k + 1) + j + '}'),
              K(FT(p.a) + '\\cdot ' + S.parNegTex(FT(p.b))), K(FT(p.prod))];
          });
          filasD.push({ celdas: ['<strong>suma</strong>', '', '<strong>' + K(FT(c3.valor)) + '</strong>'], clase: 'mtxb-ok' });
          h += S.tabla(['parella', 'producte', 'valor'], filasD);
        } else {
          h += titulillo('Les ' + (P.f * P.c) + ' caselles del resultat');
          var filasA = [];
          var r, c4;
          for (r = 0; r < P.f; r++) {
            for (c4 = 0; c4 < P.c; c4++) {
              filasA.push([K('c_{' + (r + 1) + (c4 + 1) + '}'),
                K(pp.celdas[r][c4].texCorto), K(FT(P.a[r][c4]))]);
            }
          }
          h += S.tabla(['casella', 'fila · columna', 'valor'], filasA);
        }

        /* --- lecturas notables --- */
        if (S.esIdentidad && B.f === B.c && S.esIdentidad(B)) {
          h += parrafo(S.badge('A · I = A', 'si') + ' Has multiplicat per la <strong>matriu identitat</strong> ' +
            'd\'ordre ' + B.f + ': el resultat és $A$ una altra vegada. La identitat és l\'element neutre del ' +
            'producte de matrius, igual que l\'1 en els nombres.');
        }
        if (S.esNula(P) && !S.esNula(A) && !S.esNula(B)) {
          h += parrafo(S.badge('divisors de zero', 'info') + ' Atenció: el producte ha donat ' +
            '<strong>matriu nul·la</strong> sense que $A$ ni $B$ ho siguin. En els nombres això és impossible; ' +
            'en les matrius, no. Ho estudiaràs en l\'applet del producte no commutatiu.');
        }
        h += parrafo('Fixa\'t a les dimensions: <em>interiors</em> ($' + A.c + '$ i $' + B.f +
          '$) han de coincidir i desapareixen; les <em>exteriors</em> ($' + A.f + '$ i $' + B.c +
          '$) són les del resultat. És la regla que convé dir en veu alta abans de començar a operar.');
        return h;
      }));
  };

  /* ==================================================================
     8 · applet «noConmuta» · El producto no es conmutativo
     ================================================================== */
  R.noConmuta = function (node) {
    S.shell(node, 'El producte de matrius no és commutatiu',
      'Escriu $A$ i $B$ per files, separant les files amb «;»: per exemple $A$ = <code>1 2; 3 4</code> ' +
      'i $B$ = <code>0 1; 1 0</code>. L\'applet calcula $A\\cdot B$ i $B\\cdot A$ <strong>alhora</strong> i ' +
      'marca les caselles en les quals difereixen. Si a més escrius una tercera matriu $C$ ' +
      '(<code>2 1; 0 3</code>) comprova també si $A\\cdot B = A\\cdot C$ amb $B \\ne C$, és a dir, si ' +
      'falla la propietat cancel·lativa. Deixa $C$ buida si no ho necessites. Prova tots els escenaris: ' +
      'hi ha divisors de zero, una fallada de la cancel·lativa i matrius que sí que commuten.',
      [
        { id: 'A', type: 'textarea', label: 'Matriu A', rows: 3, value: '1 2; 3 4', ancho: '210px' },
        { id: 'B', type: 'textarea', label: 'Matriu B', rows: 3, value: '0 1; 1 0', ancho: '210px' },
        { id: 'C', type: 'textarea', label: 'Matriu C (opcional)', rows: 3, value: '', ancho: '210px' },
        chips([
          { txt: 'No commuten (cas típic)', tip: 'AB i BA existeixen, són de la mateixa grandària i són diferents',
            set: { A: '1 2; 3 4', B: '0 1; 1 0', C: '' } },
          { txt: 'Sí que commuten: A i el seu quadrat', tip: 'Tota matriu commuta amb les seves pròpies potències',
            set: { A: '1 2; 3 4', B: '7 10; 15 22', C: '' } },
          { txt: 'Sí que commuta: identitat', tip: 'A · I = I · A = A sempre',
            set: { A: '3 -1; 2 5', B: '1 0; 0 1', C: '' } },
          { txt: 'Sí que commuta: matriu escalar', tip: 'Les matrius escalars commuten amb totes',
            set: { A: '3 -1; 2 5', B: '4 0; 0 4', C: '' } },
          { txt: 'Divisors de zero', tip: 'A·B = 0 amb A ≠ 0 i B ≠ 0',
            set: { A: '1 1; 1 1', B: '1 1; -1 -1', C: '' } },
          { txt: 'Divisors de zero 3×3', tip: 'El mateix fenomen amb matrius d\'ordre 3',
            set: { A: '1 0 0; 0 0 0; 0 0 0', B: '0 0 0; 0 1 0; 0 0 1', C: '' } },
          { txt: 'Falla la cancel·lativa', tip: 'A·B = A·C amb B ≠ C: de AB = AC no es dedueix B = C',
            set: { A: '1 1; 1 1', B: '2 3; 4 5', C: '4 5; 2 3' } },
          { txt: 'AB existeix però BA no', tip: 'Amb dimensions 2×3 i 3×4 només es pot en un ordre',
            set: { A: '1 2 3; 4 5 6', B: '1 0 1 0; 0 1 0 1; 2 -1 0 3', C: '' } },
          { txt: 'AB i BA de mides diferents', tip: 'Existeixen els dos, però ni tan sols són comparables',
            set: { A: '1 2 3; 4 5 6', B: '1 0; 0 1; 2 -1', C: '' } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'la matriu A');
        var B = leeMat(v.B, 'la matriu B');
        var ppAB = S.matProdPasos(A, B);
        var ppBA = S.matProdPasos(B, A);
        var h = '';

        /* --- caso 1: alguno de los dos productos no existe --- */
        if (!ppAB.compatible || !ppBA.compatible) {
          h += titulillo('Primer de tot: existeixen els dos productes?');
          if (!ppAB.compatible && !ppBA.compatible) {
            h += parrafo(S.badge('cap dels dos existeix', 'no') +
              ' Amb $A$ de ' + S.dimTxt(A) + ' i $B$ de ' + S.dimTxt(B) + ' no es pot formar ni ' +
              '$A\\cdot B$ ni $B\\cdot A$.');
            h += avisoProd(A, B);
            return h;
          }
          var existe = ppAB.compatible ? 'A\\cdot B' : 'B\\cdot A';
          var noExiste = ppAB.compatible ? 'B\\cdot A' : 'A\\cdot B';
          var Pex = ppAB.compatible ? ppAB.P : ppBA.P;
          h += parrafo(S.badge('la no commutativitat, en la seva forma més radical', 'info') +
            ' Existeix ' + K(existe) + ', que és de dimensió ' + K(S.dimTex(Pex)) +
            ', però <strong>no existeix</strong> ' + K(noExiste) + '. Així que ni tan sols té sentit ' +
            'preguntar-se si són iguals: la mateixa <em>escriptura</em> $A\\cdot B$ i $B\\cdot A$ ja no és ' +
            'simètrica. L\'ordre dels factors no només canvia el resultat: pot fer-ho desaparèixer.');
          h += KD(existe + '=' + S.matTex(Pex));
          h += ppAB.compatible ? avisoProd(B, A) : avisoProd(A, B);
          return h;
        }

        var AB = ppAB.P, BA = ppBA.P;

        /* --- figura comparativa --- */
        var mismaDim = (AB.f === BA.f && AB.c === BA.c);
        var dif = mismaDim ? S.difIguales(AB, BA) : [];
        var conmutan = mismaDim && dif.length === 0;
        var difMap = {};
        dif.forEach(function (p) { difMap[p[0] + '-' + p[1]] = true; });

        var cw = anchoCelda(AB.c + BA.c + 2);
        var y0 = 132;
        var g1 = dibujaMat(56, y0, AB, {
          cw: cw, rotulo: 'A \u00b7 B  (' + S.dimTxt(AB) + ')',
          fill: function (i, j) { return conmutan ? HI.ok : (difMap[i + '-' + j] ? HI.dif : HI.suave); }
        });
        var x2 = g1.x1 + 110;
        var g2 = dibujaMat(x2, y0, BA, {
          cw: cw, rotulo: 'B \u00b7 A  (' + S.dimTxt(BA) + ')', rotuloCol: COL.verde,
          fill: function (i, j) { return conmutan ? HI.ok : (difMap[i + '-' + j] ? HI.dif : HI.suave); }
        });
        var body = S.txt(40, 46, 'Els dos productes, calculats alhora',
          { size: 19, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 76, conmutan
          ? 'Aquestes dues matrius SÍ que commuten: A·B = B·A.'
          : (mismaDim ? 'NO commuten: difereixen en ' + dif.length + (dif.length === 1 ? ' casella' : ' caselles') +
              ' (marcades en vermell).'
            : 'NO commuten: ni tan sols tenen la mateixa dimensió (' + S.dimTxt(AB) + ' enfront de ' +
              S.dimTxt(BA) + ').'),
          { size: 18, weight: '700', anchor: 'start', fill: conmutan ? COL.verde : COL.rojo });
        body += g1.svg + g2.svg;
        body += operador((g1.x1 + x2) / 2, y0 + Math.max(g1.H, g2.H) / 2, conmutan ? '=' : '\u2260');
        var yPie = y0 + Math.max(g1.H, g2.H) + 62;
        body += S.txt(40, yPie, 'L\'ordre dels factors SÍ que altera el producte de matrius.',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        h += figura(body, Math.max(g2.x1 + 56, g1.x1 + 56), yPie + 56,
          'Comparació d\'A·B i B·A',
          conmutan ? 'En aquest cas ' + K('A\\cdot B = B\\cdot A') + ', però és l\'excepció, no la regla.'
                   : 'En general ' + K('A\\cdot B \\ne B\\cdot A') + '.');

        h += KD('A\\cdot B=' + S.matTex(AB, { marca: dif }));
        h += KD('B\\cdot A=' + S.matTex(BA, { marca: dif }));

        if (!mismaDim) {
          h += parrafo(S.badge('no commuten', 'no') + ' $A\\cdot B$ és de ' + S.dimTxt(AB) +
            ' i $B\\cdot A$ és de ' + S.dimTxt(BA) + '. Amb dimensions diferents la igualtat és ' +
            'impossible sense necessitat de mirar ni un sol nombre: recorda que dues matrius iguals ' +
            'han de tenir, primer de tot, la mateixa dimensió.');
        } else if (conmutan) {
          h += parrafo(S.badge('sí que commuten', 'si') + ' Aquestes dues matrius concretes commuten. ' +
            'Ocorre en casos especials: amb la identitat, amb matrius escalars $kI$, amb les matrius ' +
            'potències d\'una mateixa matriu i amb algunes parelles afortunades. Que dues matrius ' +
            'commutin és una <strong>propietat d\'aquesta parella</strong>, no una regla general.');
        } else {
          h += parrafo(S.badge('no commuten', 'no') + ' Difereixen en ' + K(posTex(dif)) + '. ' +
            'Per això, en operar amb matrius, mai es pot canviar l\'ordre d\'un producte: ' +
            '$(A+B)^2 = A^2 + AB + BA + B^2$, i <strong>no</strong> $A^2 + 2AB + B^2$.');
        }

        /* --- divisores de cero --- */
        h += titulillo('Hi ha divisors de zero?');
        if (S.esNula(AB) && !S.esNula(A) && !S.esNula(B)) {
          h += parrafo(S.badge('sí: divisors de zero', 'info') + ' $A\\cdot B = 0$ i no obstant això ' +
            '$A \\ne 0$ i $B \\ne 0$. En els nombres reals això és impossible: si $x\\cdot y = 0$, un dels' +
            ' dos ha de ser 0. A les matrius <strong>no</strong>: existeixen «divisors de zero». ' +
            'Conseqüència pràctica: de $A\\cdot B = 0$ no pots deduir que alguna de les dues sigui nul·la.');
          h += KD(S.matTex(A) + '\\cdot' + S.matTex(B) + '=' + S.matTex(AB));
        } else if (S.esNula(BA) && !S.esNula(A) && !S.esNula(B)) {
          h += parrafo(S.badge('sí: divisors de zero', 'info') + ' $B\\cdot A = 0$ amb $A \\ne 0$ i ' +
            '$B \\ne 0$: són divisors de zero en aquest ordre. Fixa\'t que $A\\cdot B$ no és la matriu nul·la, ' +
            'una altra mostra que l\'ordre importa.');
        } else {
          h += parrafo('En aquesta parella no apareix el fenomen: cap dels dos productes és la matriu nul·la ' +
            'amb factors no nuls. Fes clic a l\'escenari «Divisors de zero» per a veure-ho.');
        }

        /* --- propiedad cancelativa --- */
        var cTxt = String(v.C === undefined || v.C === null ? '' : v.C).trim();
        if (cTxt !== '') {
          h += titulillo('Es pot cancel·lar A? (propietat cancel·lativa)');
          var C = leeMat(cTxt, 'la matriu C');
          var ppAC = S.matProdPasos(A, C);
          if (!ppAC.compatible) {
            h += parrafo('Per a comparar $A\\cdot B$ amb $A\\cdot C$ cal que $A\\cdot C$ existeixi.');
            h += avisoProd(A, C);
          } else {
            var AC = ppAC.P;
            var igualProd = S.matIgual(AB, AC);
            var igualBC = (B.f === C.f && B.c === C.c) ? S.matIgual(B, C) : false;
            /* Los rótulos van por KaTeX (K), no como TeX crudo en texto. */
            var cmp = comparaMatrices(K('A \\cdot B'), AB, K('A \\cdot C'), AC);
            h += cmp.html;
            if (igualProd && !igualBC) {
              h += parrafo(S.badge('la cancel·lativa FALLA', 'no') + ' Es compleix $A\\cdot B = A\\cdot C$ i no obstant això' +
                ' $B \\ne C$. És a dir: <strong>de $AB = AC$ no es dedueix $B = C$</strong>, encara que ' +
                '$A$ no sigui la matriu nul·la. En els nombres sí que valdria (n\'hi ha prou dividint per $x\\ne0$), però ' +
                'les matrius no es divideixen. La cancel·lació només és lícita quan $A$ té inversa, i ' +
                'llavors es multiplica per $A^{-1}$ per l\'esquerra: $A^{-1}AB = A^{-1}AC$.');
              h += KD('A\\cdot B = A\\cdot C = ' + S.matTex(AB) + '\\quad\\text{i no obstant això}\\quad B \\ne C');
            } else if (igualProd && igualBC) {
              h += parrafo(S.badge('no és un contraexemple', 'info') + ' Aquí $A\\cdot B = A\\cdot C$ ' +
                'perquè $B$ i $C$ són la mateixa matriu: no prova res. Escriu una $C$ diferent de $B$ ' +
                'o prem l\'escenari «Falla la cancel·lativa».');
            } else {
              h += parrafo('En aquest cas $A\\cdot B \\ne A\\cdot C$' + (igualBC ? '' : ' i $B \\ne C$') +
                ', així que no hi ha res a cancel·lar. Fes clic a l\'escenari «Falla la cancel·lativa» per a veure ' +
                'el contraexemple clàssic.');
            }
          }
        } else {
          h += titulillo('Es pot cancel·lar A? (propietat cancel·lativa)');
          h += parrafo('Escriu una tercera matriu $C$ (o prem l\'escenari «Falla la cancel·lativa») per a ' +
            'comprovar si pot ocórrer $A\\cdot B = A\\cdot C$ amb $B \\ne C$. Avançament: sí que pot ocórrer.');
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · applet «potencia» · Potencias de una matriz
     ================================================================== */
  R.potencia = function (node) {
    S.shell(node, 'Potències d\'una matriu',
      'Escriu una matriu <strong>quadrada</strong> per files, separant les files amb «;»: per exemple ' +
      '<code>1 1; 0 1</code> o <code>0 -1; 1 0</code>. També valen fraccions (<code>1/2 0; 0 1/2</code>). ' +
      'Mou el control lliscant de $n$ per a veure la taula $A, A^2, A^3, \\dots, A^n$: l\'applet cerca ' +
      'automàticament si hi ha <em>patró</em> (periodicitat, idempotència, nilpotència o una regla per a $A^n$) i, si n\'hi ha, ' +
      'respon a la pregunta «quant val $A^{100}$?» sense calcular les cent potències. Recorda que ' +
      'per definició $A^0 = I$ i $A^{k+1} = A^k \\cdot A$.',
      [
        { id: 'A', type: 'textarea', label: 'Matriu A (quadrada)', rows: 3, value: '1 1; 0 1', ancho: '240px' },
        { id: 'n', type: 'range', label: 'Exponent n', min: 1, max: 12, step: 1, value: 4 },
        chips([
          { txt: 'Periòdica: A⁴ = I', tip: 'La matriu del gir de 90°: les seves potències es repeteixen cada 4',
            set: { A: '0 -1; 1 0', n: 6 } },
          { txt: 'Periòdica d\'ordre 3', tip: 'Una permutació cíclica: A³ = I',
            set: { A: '0 1 0; 0 0 1; 1 0 0', n: 6 } },
          { txt: 'Idempotent: A² = A', tip: 'Totes les seves potències valen A',
            set: { A: '2 -1; 2 -1', n: 5 } },
          { txt: 'Nilpotent: A² = 0', tip: 'A no és nul·la però el seu quadrat sí',
            set: { A: '0 1; 0 0', n: 4 } },
          { txt: 'Nilpotent d\'ordre 3', tip: 'A³ = 0 amb A i A² no nul·les',
            set: { A: '0 1 2; 0 0 3; 0 0 0', n: 5 } },
          { txt: 'Patró visible: Aⁿ', tip: 'Triangular amb uns: l\'element de dalt és n',
            set: { A: '1 1; 0 1', n: 6 } },
          { txt: 'Diagonal', tip: 'Les potències d\'una diagonal es calculen element a element',
            set: { A: '2 0; 0 -3', n: 5 } },
          { txt: 'Identitat', tip: 'Totes les potències d\'I són I',
            set: { A: '1 0; 0 1', n: 4 } },
          { txt: 'Sense patró', tip: 'El normal: les potències creixen sense repetir-se',
            set: { A: '1 2; 3 4', n: 5 } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'la matriu A', 5);
        if (A.f !== A.c) {
          var hb = '<div class="mtxb-imposible">';
          hb += '<p class="mtxb-imposible-tit">Aquesta matriu no té potències</p>';
          hb += parrafo('La matriu que has escrit és de <strong>' + S.dimTxt(A) + '</strong>, és a dir, ' +
            'rectangular. Per a calcular $A^2 = A\\cdot A$ caldria multiplicar $A$ per si mateixa, i això ' +
            'exigeix que el nombre de <strong>columnes</strong> de $A$ (' + A.c + ') coincideixi amb el seu nombre de ' +
            '<strong>files</strong> (' + A.f + '). Com que ' + A.c + ' ≠ ' + A.f + ', el producte $A\\cdot A$ ' +
            'no existeix.');
          hb += parrafo('<strong>Què faria falta:</strong> una matriu <strong>quadrada</strong>, amb aquest ' +
            'nombre de files que de columnes: ' + A.f + '×' + A.f + ' o ' + A.c + '×' + A.c + '. ' +
            'Només les matrius quadrades tenen potències.');
          return hb + '</div>';
        }

        var n = Math.round(Number(v.n) || 4);
        if (n < 1) n = 1;
        if (n > 12) n = 12;
        var pp = S.matPotPasos(A, n);
        var I = S.matIdentidad(A.f);

        /* --- figura: A, A², A³ … hasta donde quepan --- */
        var cuantas = Math.min(n, A.f >= 4 ? 3 : 4);
        var cw = anchoCelda((cuantas + 1) * A.c);
        var x = 46, y = 132, gs = [], k;
        var g0 = dibujaMat(x, y, I, { cw: cw, rotulo: 'A\u2070 = I', rotuloCol: COL.gris });
        gs.push(g0);
        x = g0.x1 + 58;
        for (k = 1; k <= cuantas; k++) {
          var g = dibujaMat(x, y, pp.pot[k - 1].M, {
            cw: cw,
            rotulo: 'A' + expTxt(k),
            rotuloCol: k === cuantas ? COL.rojo : COL.azulOsc,
            fill: function (r, c2) { return null; }
          });
          gs.push(g);
          x = g.x1 + 58;
        }
        var body = S.txt(40, 46, 'Les primeres potències de A: cadascuna és l\'anterior multiplicada per A',
          { size: 19, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 76, 'A\u2070 = I,  A\u00b9 = A,  A\u207f\u207a\u00b9 = A\u207f \u00b7 A',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        for (k = 0; k < gs.length; k++) {
          body += gs[k].svg;
          if (k < gs.length - 1) {
            body += S.txt((gs[k].x1 + gs[k + 1].x) / 2, gs[k].y + gs[k].H / 2 + 4, '\u00b7 A',
              { size: 22, weight: '700', fill: COL.eje });
          }
        }
        var ymax = y + gs[0].H;
        var pie = pp.nilpotente ? 'La matriu és nilpotent: a partir de A' + expTxt(pp.indice) + ' tot és zero.'
          : pp.idempotente ? 'La matriu és idempotent: A² = A, i totes les potències valen A.'
          : (pp.periodo !== null && pp.desde === 0) ? 'Les potències es repeteixen cada ' + pp.periodo + ' passos: A' + expTxt(pp.periodo) + ' = I.'
          : (pp.periodo !== null) ? 'A partir de A' + expTxt(pp.desde) + ' les potències es repeteixen cada ' + pp.periodo + ' passos.'
          : pp.diagonal ? 'Matriu diagonal: s\'eleva cada element de la diagonal.'
          : pp.lineal ? 'Hi ha una regla lineal: A\u207f = I + n \u00b7 (A \u2212 I).'
          : pp.lambda !== null ? 'A\u00b2 \u00e9s un m\u00faltiple d\'A: cada pot\u00e8ncia repeteix aquest factor.'
          : 'Aquí les potències no es repeteixen: cal buscar el patró en els nombres.';
        body += S.txt(40, ymax + 66, pie, { size: 19, weight: '700', anchor: 'start', fill: COL.morado });
        var W = Math.max(x + 10, 780), H = ymax + 110;

        var h = figura(body, W, H, 'Taula gràfica de les primeres potències d\'A',
          'Definició: ' + K('A^{0}=I') + ', ' + K('A^{k+1}=A^{k}\\cdot A') + '. ' +
          'Ull: elevar una matriu al quadrat ' + K('\\textbf{no}') + ' és elevar al quadrat cada element.');

        /* --- tabla de potencias --- */
        h += titulillo('Taula de potències fins a ' + K('A^{' + n + '}'));
        var filas = [['A^0 = I', KD(S.matTex(I)), 'per definició']];
        filas = [[K('A^{0}'), KD(S.matTex(I)), 'per definició, la identitat']];
        pp.pot.forEach(function (p) {
          var nota = '';
          if (p.M.esNula()) nota = 'matriu nul·la';
          else if (p.M.igual(I)) nota = 'Torna a sortir la identitat';
          else if (p.M.igual(A) && p.k > 1) nota = 'torna a sortir A';
          filas.push([K('A^{' + p.k + '}'), KD(S.matTex(p.M)), nota]);
        });
        h += S.tabla(['potència', 'valor', 'observació'], filas);

        /* --- patrón detectado --- */
        if (pp.patron) {
          h += '<div class="mtxb-patron"><p class="mtxb-imposible-tit">Patró detectat</p>' +
            parrafo(pp.patron) + '</div>';
        } else {
          h += parrafo(S.badge('sense patró evident', 'info') + ' Fins a $A^{' + n + '}$ no es repeteix cap ' +
            'potència. Això no significa que no hi hagi regla: mira els nombres de cada casella i cerca una ' +
            'successió coneguda (múltiples, potències d\'un nombre, la pròpia $n$…).');
        }

        /* --- la pregunta de examen: ¿cuánto vale A^100? --- */
        h += titulillo('La pregunta de sempre: quant val ' + K('A^{100}') + '?');
        if (pp.nilpotente) {
          h += parrafo('Com que $A^{' + pp.indice + '} = 0$ i multiplicar per la matriu nul·la torna a donar la ' +
            'matriu nul·la, totes les potències a partir d\'$A^{' + pp.indice + '}$ són nul·les. En particular:');
          h += KD('A^{100} = ' + S.matTex(S.matNula(A.f, A.f)));
        } else if (pp.idempotente) {
          h += parrafo('Com que $A^2 = A$, en multiplicar una altra vegada per $A$ es torna a obtenir $A$, i així ' +
            'indefinidament: $A^n = A$ per a tot $n \\ge 1$. Per tant:');
          h += KD('A^{100} = A = ' + S.matTex(A));
        } else if (pp.periodo !== null && pp.desde === 0) {
          var r100 = 100 % pp.periodo;
          var M100 = r100 === 0 ? I : S.matPot(A, r100);
          h += parrafo('Com que $A^{' + pp.periodo + '} = I$, les potències es repeteixen en cicles de ' +
            pp.periodo + '. N\'hi ha prou amb dividir l\'exponent entre ' + pp.periodo + ' i quedar-se amb el ' +
            '<strong>residu</strong>: $100 = ' + pp.periodo + '\\cdot' + Math.floor(100 / pp.periodo) +
            ' + ' + r100 + '$, per tant $A^{100} = \\left(A^{' + pp.periodo + '}\\right)^{' +
            Math.floor(100 / pp.periodo) + '}\\cdot A^{' + r100 + '} = I\\cdot A^{' + r100 + '}$.');
          h += KD('A^{100} = A^{' + r100 + '} = ' + S.matTex(M100));
        } else if (pp.periodo !== null) {
          var r2 = pp.desde + ((100 - pp.desde) % pp.periodo);
          var M2 = S.matPot(A, r2);
          h += parrafo('Les potències es repeteixen amb període ' + pp.periodo + ' a partir de $A^{' +
            pp.desde + '}$. Com que $100 \\ge ' + pp.desde + '$, es pot baixar l\'exponent de ' +
            pp.periodo + ' en ' + pp.periodo + ' fins a arribar a $A^{' + r2 + '}$:');
          h += KD('A^{100} = A^{' + r2 + '} = ' + S.matTex(M2));
        } else if (pp.diagonal) {
          h += parrafo('Com que és diagonal, n\'hi ha prou d\'elevar cada element de la diagonal:');
          h += KD('A^{100} = ' + S.diagPot(A, '100'));
        } else if (pp.lineal) {
          h += parrafo('Amb la regla $A^n = I + n(A - I)$, n\'hi ha prou de substituir $n = 100$:');
          h += KD('A^{100} = I + 100\\,(A - I) = ' + S.matTex(S.matSuma(I, S.matEscalar(pp.lineal, 100))));
        } else if (pp.lambda !== null) {
          h += parrafo('Amb la regla $A^n = k^{n-1}A$, on $k$ és el factor, n\'hi ha prou de substituir $n = 100$ (no cal calcular el nombre):');
          h += KD('A^{100} = ' + S.conParentesis(pp.lambda) + '^{99}\\,' + S.matTex(A));
        } else {
          h += parrafo('Amb aquesta matriu no apareix cap regla senzilla (ni periodicitat, ni ' +
            'nilpotència, ni una fórmula per a $A^n$), de manera que no hi ha cap drecera per a $A^{100}$. Quan ' +
            'un exercici demana $A^{100}$, la matriu sí que segueix alguna regla: es calculen $A^2, A^3, A^4$, ' +
            'es <strong>conjectura la fórmula d\'$A^n$</strong> i es demostra per inducció. Prova els ' +
            'escenaris «Patró visible», «Periòdica» o «Nilpotent».');
        }

        /* --- avisos didácticos --- */
        h += parrafo(S.badge('error típic', 'no') + ' $A^2$ <strong>no</strong> és «elevar al quadrat cada ' +
          'element»: és el producte $A\\cdot A$, amb la seva suma de productes fila per columna. Comprova-ho ' +
          'amb la matriu <code>1 1; 0 1</code>: al quadrat dona <code>1 2; 0 1</code>, no <code>1 1; 0 1</code>.');
        h += parrafo('I un altre avís important per a l\'examen: com el producte no és commutatiu, ' +
          '$(A\\cdot B)^2 \\ne A^2\\cdot B^2$ en general. Només es pot desenvolupar així quan $A$ i $B$ ' +
          'commuten.');
        return h;
      }));
  };

  /* Exponente en caracteres superíndice, para los rótulos de las figuras
     (dentro de un <text> no puede ir LaTeX, así que nada de ^{2}). */
  function expTxt(n) {
    var sup = ['\u2070', '\u00b9', '\u00b2', '\u00b3', '\u2074', '\u2075', '\u2076', '\u2077', '\u2078', '\u2079'];
    var s = String(n), out = '', i;
    for (i = 0; i < s.length; i++) out += sup[Number(s.charAt(i))] || '';
    return out;
  }

  /* ==================================================================
     10 · applet «transforma» · La matriz como transformación del plano
     ================================================================== */
  var FIGURAS = {
    cuadrado: { nombre: 'quadrat unitat', pts: [[0, 0], [1, 0], [1, 1], [0, 1]] },
    triangulo: { nombre: 'triangle', pts: [[0, 0], [2, 0], [1, 2]] },
    casa: { nombre: 'casa', pts: [[0, 0], [2, 0], [2, 1.5], [1, 2.5], [0, 1.5]] },
    efe: {
      nombre: 'lletra F',
      pts: [[0, 0], [0.6, 0], [0.6, 1.1], [1.5, 1.1], [1.5, 1.7], [0.6, 1.7],
        [0.6, 2.4], [1.8, 2.4], [1.8, 3], [0, 3]]
    }
  };

  /* Área (con signo) de un polígono, por la fórmula del cordón. */
  function areaPoli(pts) {
    var s = 0, i, n = pts.length;
    for (i = 0; i < n; i++) {
      var p = pts[i], q = pts[(i + 1) % n];
      s += p[0] * q[1] - q[0] * p[1];
    }
    return s / 2;
  }
  /* Imagen de un punto por una matriz 2×2 dada por sus cuatro Frac. */
  function aplica(M, p) {
    return [numF(M.a[0][0]) * p[0] + numF(M.a[0][1]) * p[1],
      numF(M.a[1][0]) * p[0] + numF(M.a[1][1]) * p[1]];
  }
  function segmentosDe(pts, color, dash, ancho) {
    var segs = [], i;
    for (i = 0; i < pts.length; i++) {
      var p = pts[i], q = pts[(i + 1) % pts.length];
      segs.push({ x1: p[0], y1: p[1], x2: q[0], y2: q[1], color: color, dash: dash, ancho: ancho || 3 });
    }
    return segs;
  }

  R.transforma = function (node) {
    S.shell(node, 'La matriu com a transformació del pla',
      'Mou els quatre controls lliscants: són els elements de la matriu ' +
      '$A=\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, que transforma cada punt $(x,y)$ del pla ' +
      'en el punt $A\\cdot\\begin{pmatrix} x \\\\ y \\end{pmatrix}$. Tria la figura de partida ' +
      '(quadrat unitat, triangle, casa o lletra F) i observa on van a parar els vectors $(1,0)$ i ' +
      '$(0,1)$: <strong>són exactament les dues columnes de $A$</strong>. Si a més escrius una segona ' +
      'matriu $B$ per files (per exemple <code>0 -1; 1 0</code>), l\'applet aplica primer $A$ i després ' +
      '$B$, i comprova que el resultat és la figura transformada pel producte $B\\cdot A$: ' +
      'multiplicar matrius és <em>compondre</em> transformacions. Deixa $B$ buida si no ho necessites.',
      [
        { id: 'a', type: 'range', label: 'a  (fila 1, columna 1)', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'b', type: 'range', label: 'b  (fila 1, columna 2)', min: -3, max: 3, step: 0.5, value: 0 },
        { id: 'c', type: 'range', label: 'c  (fila 2, columna 1)', min: -3, max: 3, step: 0.5, value: 0 },
        { id: 'd', type: 'range', label: 'd  (fila 2, columna 2)', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'fig', type: 'select', label: 'Figura', value: 'casa', options: [
          { value: 'cuadrado', label: 'Quadrat unitat' },
          { value: 'triangulo', label: 'Triangle' },
          { value: 'casa', label: 'Casa' },
          { value: 'efe', label: 'Lletra F' }
        ] },
        { id: 'B', type: 'text', label: 'Matriu B per a compondre (opcional)', value: '', place: '0 -1; 1 0', ancho: '210px' },
        chips([
          { txt: 'Identitat', tip: 'No mou res: cada punt pararà a si mateix',
            set: { a: 1, b: 0, c: 0, d: 1, fig: 'casa', B: '' } },
          { txt: 'Gir de 90°', tip: 'Els eixos s\'intercanvien: (1,0) va a (0,1)',
            set: { a: 0, b: -1, c: 1, d: 0, fig: 'casa', B: '' } },
          { txt: 'Simetria respecte de l\'eix X', tip: 'Determinant negatiu: la figura es reflecteix',
            set: { a: 1, b: 0, c: 0, d: -1, fig: 'efe', B: '' } },
          { txt: 'Homotècia de raó 2', tip: 'Tot es duplica i l\'àrea es multiplica per 4',
            set: { a: 2, b: 0, c: 0, d: 2, fig: 'cuadrado', B: '' } },
          { txt: 'Cisallament', tip: 'Inclina la figura sense canviar l\'àrea: determinant 1',
            set: { a: 1, b: 1.5, c: 0, d: 1, fig: 'cuadrado', B: '' } },
          { txt: 'Estira en x, aixafa en y', tip: 'Dos factors diferents en cada eix',
            set: { a: 2.5, b: 0, c: 0, d: 0.5, fig: 'casa', B: '' } },
          { txt: 'Matriu singular', tip: 'Determinant 0: tota la figura cau sobre una recta',
            set: { a: 1, b: 2, c: 0.5, d: 1, fig: 'casa', B: '' } },
          { txt: 'Singular extrem', tip: 'Les dues columnes són proporcionals: el pla s\'aixafa',
            set: { a: 2, b: 1, c: 2, d: 1, fig: 'efe', B: '' } },
          { txt: 'Composició: gir i després homotècia', tip: 'Primer A i després B; el total és B·A',
            set: { a: 0, b: -1, c: 1, d: 0, fig: 'casa', B: '2 0; 0 2' } },
          { txt: 'Composició: cisallament i després simetria', tip: 'L\'ordre importa: B·A no és A·B',
            set: { a: 1, b: 1, c: 0, d: 1, fig: 'efe', B: '1 0; 0 -1' } }
        ])
      ],
      safe(function (v) {
        var A = S.matDe([[FR(v.a), FR(v.b)], [FR(v.c), FR(v.d)]]);
        var clave = FIGURAS[v.fig] ? v.fig : 'casa';
        var F = FIGURAS[clave];
        var orig = F.pts;
        var img = orig.map(function (p) { return aplica(A, p); });

        var dA = S.det(A);
        var hayB = String(v.B === undefined || v.B === null ? '' : v.B).trim() !== '';
        var B = null, BA = null, img2 = null;
        if (hayB) {
          B = leeMat(v.B, 'la matriu B', 2);
          if (B.f !== 2 || B.c !== 2) {
            throw Error('Per a compondre transformacions del pla, la matriu B ha de ser de 2×2 i la que ' +
              'has escrit és de ' + S.dimTxt(B) + '. Escriu-la així: 0 -1; 1 0.');
          }
          BA = S.matProd(B, A);
          img2 = orig.map(function (p) { return aplica(BA, p); });
        }

        /* ---------- figura con S.plano ---------- */
        var todos = orig.concat(img).concat(img2 || []);
        todos = todos.concat([[0, 0], [1, 0], [0, 1]]);
        var xs = todos.map(function (p) { return p[0]; });
        var ys = todos.map(function (p) { return p[1]; });
        var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs);
        var y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
        var mx = Math.max(1, (x1 - x0) * 0.18), my = Math.max(1, (y1 - y0) * 0.18);
        var segs = segmentosDe(orig, COL.azul, '8 6', 3)
          .concat(segmentosDe(img, COL.rojo, null, 3.6));
        if (img2) segs = segs.concat(segmentosDe(img2, COL.morado, '3 5', 3.2));
        /* los vectores de la base y sus imágenes */
        segs.push({ x1: 0, y1: 0, x2: 1, y2: 0, color: COL.gris, ancho: 2.4 });
        segs.push({ x1: 0, y1: 0, x2: 0, y2: 1, color: COL.gris, ancho: 2.4 });
        segs.push({ x1: 0, y1: 0, x2: numF(A.a[0][0]), y2: numF(A.a[1][0]), color: COL.verde, ancho: 4 });
        segs.push({ x1: 0, y1: 0, x2: numF(A.a[0][1]), y2: numF(A.a[1][1]), color: COL.naranja, ancho: 4 });

        var puntos = [
          { x: numF(A.a[0][0]), y: numF(A.a[1][0]), color: COL.verde,
            etiqueta: 'A\u00b7e1 = (' + fracTxt(A.a[0][0]) + ', ' + fracTxt(A.a[1][0]) + ')', dx: 12, dy: -14 },
          { x: numF(A.a[0][1]), y: numF(A.a[1][1]), color: COL.naranja,
            etiqueta: 'A\u00b7e2 = (' + fracTxt(A.a[0][1]) + ', ' + fracTxt(A.a[1][1]) + ')', dx: 12, dy: 22 }
        ];
        var leyendas = [
          [COL.azul, 'figura original (' + F.nombre + ')'],
          [COL.rojo, 'figura transformada per A'],
          [COL.verde, 'imatge d\'e1 = (1, 0): primera columna de A'],
          [COL.naranja, 'imatge d\'e2 = (0, 1): segona columna de A']
        ];
        if (img2) leyendas.push([COL.morado, 'després de B: la figura de B·A']);

        var fig = S.plano({
          W: 860, H: 620,
          xmin: Math.floor(x0 - mx), xmax: Math.ceil(x1 + mx),
          ymin: Math.floor(y0 - my), ymax: Math.ceil(y1 + my),
          segmentos: segs, puntos: puntos, leyenda: leyendas,
          titulo: 'La matriu A transforma el pla: cada punt (x, y) va a A·(x, y)',
          label: 'Figura original i figura transformada per la matriu A',
          cap: 'Les columnes de ' + K('A') + ' són les imatges de ' + K('(1,0)') + ' i ' + K('(0,1)') +
            '; el determinant ' + K('\\det(A)') + ' és el factor pel qual es multiplica l\'àrea.'
        });

        /* ---------- salida ---------- */
        var h = fig;
        h += KD('A = ' + S.matTex(A) + ',\\qquad \\det(A) = ' + FT(dA));

        h += titulillo('On van a parar els vectors de la base');
        h += S.tabla(['vector', 'es transforma en', 'es'], [
          [K('e_1 = (1,\\,0)'),
            K('A\\cdot' + S.matTex(S.matDe([[1], [0]])) + '=' + S.matTex(S.matDe([[A.a[0][0]], [A.a[1][0]]]))),
            'la <strong>primera columna</strong> de $A$'],
          [K('e_2 = (0,\\,1)'),
            K('A\\cdot' + S.matTex(S.matDe([[0], [1]])) + '=' + S.matTex(S.matDe([[A.a[0][1]], [A.a[1][1]]]))),
            'la <strong>segona columna</strong> de $A$']
        ]);
        h += parrafo('Aquesta és la idea que hi ha darrere de tot el producte de matrius: per a saber què fa ' +
          'una matriu n\'hi ha prou amb saber què els fa als vectors $(1,0)$ i $(0,1)$, perquè qualsevol altre ' +
          'punt és una <em>combinació lineal</em> d\'aquests dos.');

        /* --- el determinante como factor de área --- */
        var aO = Math.abs(areaPoli(orig)), aI = Math.abs(areaPoli(img));
        h += titulillo('El determinant i l\'àrea');
        if (cero(dA)) {
          h += parrafo(S.badge('matriu singular · det(A) = 0', 'no') + ' Les dues columnes de $A$ són ' +
            '<strong>proporcionals</strong>, així que les imatges de $(1,0)$ i de $(0,1)$ estan alineades ' +
            'amb l\'origen: tota la figura s\'aixafa sobre una <strong>recta</strong> (o fins i tot sobre un ' +
            'només punt, si $A$ és la matriu nul·la). L\'àrea passa de ' + S.nc(aO, 3) + ' a 0.');
          h += parrafo('I això explica de cop per què una matriu singular <strong>no té inversa</strong>: ' +
            'la transformació ha perdut informació. Molts punts diferents del pla acaben en el mateix ' +
            'punt de la recta, i no hi ha cap matriu capaç de desfer-ho. Ho estudiaràs amb detall en ' +
            'l\'apartat de la matriu inversa.');
        } else {
          h += parrafo('L\'àrea de la figura original és ' + S.nc(aO, 3) + ' i la de la figura transformada ' +
            'és ' + S.nc(aI, 3) + '. El quocient és ' + S.nc(aO === 0 ? 0 : aI / aO, 3) + ', que coincideix amb ' +
            '$|\\det(A)| = ' + S.kf(Math.abs(numF(dA)), 3) + '$: <strong>el valor absolut del determinant ' +
            'és el factor pel qual es multipliquen les àrees</strong>.');
          if (numF(dA) < 0) {
            h += parrafo(S.badge('determinant negatiu', 'info') + ' A més, en ser $\\det(A) < 0$, la ' +
              'transformació <strong>inverteix l\'orientació</strong>: recorre la figura a l\'inrevés, com si ' +
              'l\'hagués mirat en un mirall. Es veu molt bé amb la lletra F.');
          }
        }

        /* --- composición --- */
        if (BA) {
          h += titulillo('Compondre transformacions és multiplicar matrius');
          h += parrafo('Has aplicat primer $A$ i després $B$. Aplicar $B$ al que ja havia transformat ' +
            '$A$ és el mateix que aplicar d\'una sola vegada la matriu producte $B\\cdot A$ (en aquest ordre: ' +
            'la que s\'aplica primer va a la <strong>dreta</strong>!).');
          h += KD('B\\cdot A = ' + S.matTex(B) + '\\cdot' + S.matTex(A) + '=' + S.matTex(BA));
          var AB = S.matProd(A, B);
          var mismo = S.matIgual(AB, BA);
          h += parrafo('A l\'inrevés, aplicant primer $B$ i després $A$, la matriu seria $A\\cdot B$:');
          h += KD('A\\cdot B = ' + S.matTex(AB));
          h += parrafo(mismo
            ? S.badge('aquí sí que coincideixen', 'si') + ' Amb aquestes dues matrius concretes $A\\cdot B = B\\cdot A$, ' +
              'així que és igual l\'ordre en què s\'apliquin. És l\'excepció, no la regla: prova amb un altre ' +
              'escenari i veuràs que l\'ordre canvia el resultat.'
            : S.badge('l\'ordre importa', 'no') + ' $A\\cdot B \\ne B\\cdot A$: aplicar el gir i després la ' +
              'simetria no és el mateix que aplicar la simetria i després el gir. Aquesta és, geomètricament, ' +
              'raó que el producte de matrius no sigui commutatiu.');
          h += parrafo('Comprovació dels determinants: $\\det(B\\cdot A) = \\det(B)\\cdot\\det(A) = ' +
            FT(S.det(B)) + '\\cdot' + FT(dA) + ' = ' + FT(S.det(BA)) + '$. Els factors d\'àrea es ' +
            'multipliquen, igual que les transformacions es componen.');
        } else {
          h += parrafo('Escriu una matriu $B$ en el camp de composició (p. ex. <code>0 -1; 1 0</code>) ' +
            'per a veure com s\'encadenen dues transformacions i per què això és exactament el producte ' +
            '$B\\cdot A$.');
        }

        h += parrafo(S.badge('per a l\'examen', 'info') + ' D\'aquesta interpretació surten tres idees que ' +
          'convé saber dir amb paraules: les columnes de la matriu són les imatges de la base; ' +
          'multiplicar matrius és compondre transformacions, i per això l\'ordre importa; i una matriu ' +
          'amb determinant nul aixafa el pla i no es pot desfer.');
        return h;
      }));
  };

  /* ==================================================================
     Fin del módulo B
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
