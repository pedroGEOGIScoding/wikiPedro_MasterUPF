/* =====================================================================
   mtx-applets-b.js · Módulo B del Tema 1 “Matrices”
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
      texto llano (“−3/2”, “F1 · C2”), y las fórmulas bonitas van fuera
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
      console.error('[matrices] mtx-applets-b.js needs mtx-applets.js loaded before.');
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
      throw Error('The matrix algebra layer (mtx-applets-alg.js) has not been loaded. ' +
        'Reload the page; if the warning persists, tell your teacher.');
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
     “8/5”, “−3/5”, “2”. Dentro del SVG no hay KaTeX. */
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
     llega a window.MTX.log, porque el applet no ha “fallado”: es el
     alumno el que tiene que corregir lo que ha escrito. */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class="mx-bad mtxb-err">There’s nothing to show yet: check the data you’ve written.</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not do the calculation with this data.';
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
  var EJEMPLO = 'Write the matrix by rows: separate the rows with “;” and the elements ' +
    'with spaces, for example 1 2 3; 4 5 6. Integers (3), negative numbers (-2), ' +
    'decimals (0.5) and fractions (3/4) are allowed.';

  function leeMat(txt, nombre, maxOrden) {
    nombre = nombre || 'the matrix';
    var s = String(txt === undefined || txt === null ? '' : txt).trim();
    if (s === '') throw Error('Missing ' + nombre + '. ' + EJEMPLO);
    var A = alg().parseMat(s);
    var lim = maxOrden || 6;
    if (A.f > lim || A.c > lim) {
      throw Error(nombre.charAt(0).toUpperCase() + nombre.slice(1) + ' is ' + S.dimTxt(A) +
        ' and this applet works up to ' + lim + '×' + lim + ', so that the figure can still be ' +
        'read easily on the board. Try a smaller matrix.');
    }
    return A;
  }

  /* ------------------------------------------------------------------
     Explicaciones de por qué una operación es IMPOSIBLE. No son errores:
     son la respuesta didáctica que el alumno necesita.
     ------------------------------------------------------------------ */
  function avisoSuma(A, B, verbo) {
    verbo = verbo || 'add';
    var h = '<div class="mtxb-imposible">';
    h += '<p class="mtxb-imposible-tit">You can\'t ' + verbo + ' these two matrices</p>';
    h += parrafo('The first is <strong>' + S.dimTxt(A) + '</strong> (' + A.f + ' rows and ' +
      A.c + ' columns) and the second is <strong>' + S.dimTxt(B) + '</strong> (' + B.f +
      ' rows and ' + B.c + ' columns).');
    h += parrafo('Matrices are added and subtracted <em>element by element</em>: the element ' +
      'in position $(i,j)$ of the first is paired with the element in position $(i,j)$ of the ' +
      'second. For this pairing to exist, both matrices must have ' +
      '<strong>exactly the same dimension</strong>.');
    var faltan = [];
    if (A.f !== B.f) {
      faltan.push('the number of <strong>rows</strong> does not match: ' + A.f + ' against ' + B.f +
        ' (' + (A.f > B.f ? 'the second is missing ' + (A.f - B.f) : 'the first is missing ' + (B.f - A.f)) +
        ' rows)');
    }
    if (A.c !== B.c) {
      faltan.push('the number of <strong>columns</strong> does not match: ' + A.c + ' against ' + B.c +
        ' (' + (A.c > B.c ? 'the second is missing ' + (A.c - B.c) : 'the first is missing ' + (B.c - A.c)) +
        ' columns)');
    }
    h += '<ul class="mtxb-avisos"><li>' + faltan.join('</li><li>') + '</li></ul>';
    h += parrafo('<strong>What would fix it:</strong> write the second matrix with ' + A.f + ' rows and ' +
      A.c + ' (or change the first one to make it ' + S.dimTxt(B) + '). Notice that ' +
      '<em>no</em> operation fixes this: matrices of different dimensions cannot be added.');
    h += parrafo('Careful: for the <strong>product</strong> the condition is a different one ' +
      '($(m\\times n)\\cdot(n\\times p)$, columns of the first equal to rows of the second). ' +
      'Here, however, the dimensions must be exactly equal.');
    return h + '</div>';
  }

  function avisoProd(A, B) {
    var h = '<div class="mtxb-imposible">';
    h += '<p class="mtxb-imposible-tit">These two matrices cannot be multiplied in this order</p>';
    h += parrafo('The first is <strong>' + S.dimTxt(A) + '</strong> and the second is ' +
      '<strong>' + S.dimTxt(B) + '</strong>. To multiply $A\\cdot B$, the number of ' +
      '<strong>columns of the first</strong> must equal the number of <strong>rows of the second</strong>, ' +
      'because each element of the result is a row of $A$ multiplied by a column of $B$ ' +
      'term by term, and those terms must pair up one to one.');
    h += '<ul class="mtxb-avisos"><li>columns of the first: <strong>' + A.c + '</strong></li>' +
      '<li>rows of the second: <strong>' + B.f + '</strong></li>' +
      '<li>' + A.c + ' ≠ ' + B.f + ', so pairing row with column is impossible: ' +
      'a row of $A$ has ' + A.c + ' numbers and a column of $B$ has ' + B.f + '</li></ul>';
    h += parrafo('<strong>What would fix it:</strong> a second matrix with <strong>' + A.c +
      ' rows</strong> (of dimension ' + A.c + '×p, with any p you like); then the product ' +
      'would exist and would have dimension ' + A.f + '×p. ' +
      (B.c === A.f
        ? 'Notice that, on the other hand, the product <em>the other way round</em> $B\\cdot A$ does exist, because ' +
          B.c + ' = ' + A.f + ': yet another proof that the matrix product is not commutative.'
        : 'With these dimensions the product the other way round, $B\\cdot A$, does not exist either, because ' + B.c +
          ' ≠ ' + A.f + '.'));
    h += KD('(' + S.dimTex(A) + ')\\cdot(' + S.dimTex(B) + ') \\quad\\Longrightarrow\\quad ' +
      A.c + ' \\ne ' + B.f + '\\ \\text{: does not exist}');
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
             “6” y “2 · 3” en el applet escalar). Ahora se separan 25 px. */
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

     Se fija una familia tipográfica concreta a propósito: el “distinto
     de” U+2260 se veía defectuoso (el igual y la barra inclinada,
     descolocados entre sí) porque el <text> heredaba la letra de la
     página, y con esa letra el navegador compone el símbolo a partir de
     dos tipografías distintas. With esta pila el glifo ≠ sale entero y de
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
     margen inferior de 24 px. With la altura fija sobraban entre 150 y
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

  /* Lista “a_{12}, a_{23}” de posiciones en TeX. */
  function posTex(dif, letra) {
    letra = letra || 'c';
    return dif.map(function (p) {
      return letra + '_{' + (p[0] + 1) + (p[1] + 1) + '}';
    }).join(',\\ ');
  }

  /* ==================================================================
     2 · applet “suma” · Suma y resta de matrices
     ================================================================== */
  R.suma = function (node) {
    S.shell(node, 'Matrix addition and subtraction',
      'Write each matrix <strong>by rows</strong>: rows are separated with “;” (or a line ' +
      'break) and elements with spaces. An example you can copy for $A$: <code>1 2 3; 4 5 6</code>, ' +
      'and for $B$: <code>0 -1 2; 3 3 -4</code>. You can use fractions and decimals: ' +
      '<code>1/2 3; 0 -2.5</code>. Use the selector to choose $A+B$ or $A-B$, and move the ' +
      '<em>step</em> slider to light up the elements of the result one at a time ' +
      '(step 0 = see the whole result). If the dimensions do not match, the applet doesn\'t just show an error: ' +
      'it explains exactly why that sum does not exist.',
      [
        { id: 'A', type: 'textarea', label: 'Matrix A', rows: 3, value: '1 2 3; 4 5 6', place: '1 2 3; 4 5 6', ancho: '260px' },
        { id: 'B', type: 'textarea', label: 'Matrix B', rows: 3, value: '0 -1 2; 3 3 -4', place: '0 -1 2; 3 3 -4', ancho: '260px' },
        { id: 'op', type: 'select', label: 'Operation', value: 'suma', options: [
          { value: 'suma', label: 'A + B' }, { value: 'resta', label: 'A − B' }
        ] },
        { id: 'paso', type: 'range', label: 'Step (0 = all)', min: 0, max: 25, step: 1, value: 0 },
        chips([
          { txt: 'Sum 2×3', tip: 'The basic case, with positive and negative integers',
            set: { A: '1 2 3; 4 5 6', B: '0 -1 2; 3 3 -4', op: 'suma', paso: 0 } },
          { txt: 'Step-by-step subtraction', tip: 'Subtraction is also element by element',
            set: { A: '5 -2; 0 7', B: '3 4; -1 7', op: 'resta', paso: 1 } },
          { txt: 'With fractions', tip: 'The arithmetic is exact: 1/2 + 1/3 = 5/6',
            set: { A: '1/2 1/3; 2/5 -1', B: '1/3 1/6; 1/5 3/4', op: 'suma', paso: 0 } },
          { txt: 'A + (−A) = 0', tip: 'The opposite matrix: the result is the zero matrix',
            set: { A: '2 -3 1; 0 4 -5', B: '-2 3 -1; 0 -4 5', op: 'suma', paso: 0 } },
          { txt: 'Neutral element', tip: 'Adding the zero matrix does not change anything',
            set: { A: '7 -1; 2 0', B: '0 0; 0 0', op: 'suma', paso: 0 } },
          { txt: 'Incompatible dimensions', tip: 'A 2×3 and a 3×2: the applet explains why you can\'t',
            set: { A: '1 2 3; 4 5 6', B: '1 2; 3 4; 5 6', op: 'suma', paso: 0 } },
          { txt: 'Almost compatible', tip: 'Same rows, different number of columns',
            set: { A: '1 2 3; 4 5 6', B: '1 2; 3 4', op: 'suma', paso: 0 } },
          { txt: 'Random matrices', tip: 'Generates two 3×3 matrices of integers', set: {},
            extra: function (ctl) {
              var A = S.matAleatoria(3, 3, { min: -6, max: 6 });
              var B = S.matAleatoria(3, 3, { min: -6, max: 6 });
              ctl.A.value = S.matTxt(A); ctl.B.value = S.matTxt(B);
              ctl.op.value = 'suma'; ctl.paso.value = '0';
            } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'matrix A');
        var B = leeMat(v.B, 'matrix B');
        var resta = v.op === 'resta';
        var signo = resta ? '\u2212' : '+';
        var signoTex = resta ? '-' : '+';

        if (A.f !== B.f || A.c !== B.c) {
          return avisoSuma(A, B, resta ? 'subtract' : 'add');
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
        body += S.txt(40, 46, 'Addition and subtraction are done element by element: each entry with the entry in the same position',
          { size: 17, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 72, 'Dimensions: ' + A.f + '\u00d7' + A.c + '  and  ' + B.f + '\u00d7' + B.c +
          '  \u2192  result ' + Cm.f + '\u00d7' + Cm.c, { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        body += gA.svg + gB.svg + gC.svg;
        body += operador((gA.x1 + xB) / 2, y0 + gA.H / 2, signo);
        body += operador((gB.x1 + xC) / 2, y0 + gA.H / 2, '=');
        var yPie = y0 + gA.H + 62;
        if (hayPaso) {
          var a = A.a[pi][pj], b = B.a[pi][pj], c2 = Cm.a[pi][pj];
          body += S.txt(40, yPie, 'Step ' + paso + ' of ' + n + ' → entry in row ' + (pi + 1) +
            ' and column ' + (pj + 1) + ':', { size: 18, weight: '700', anchor: 'start', fill: COL.rojo });
          body += S.txt(40, yPie + 30, fracTxtP(a) + ' ' + signo + ' ' + fracTxtP(b) + ' = ' + fracTxt(c2),
            { size: 24, weight: '700', anchor: 'start', fill: COL.texto });
          /* enlaces de color entre las tres casillas del mismo lugar */
          var yy = gA.cy(pi);
          body += S.line(gA.cx(pj) + cw / 2 - 6, yy, gB.cx(pj) - cw / 2 + 6, yy, COL.rojo, 2.4, '6 5');
          body += S.line(gB.cx(pj) + cw / 2 - 6, yy, gC.cx(pj) - cw / 2 + 6, yy, COL.rojo, 2.4, '6 5');
        } else {
          body += S.txt(40, yPie, 'Slider “step” at 0: the whole result is shown. Move it to see it entry by entry.',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var W = gC.x1 + 46, H = yPie + 60;

        var cap = 'Element by element: ' +
          K('c_{ij} = a_{ij} ' + signoTex + ' b_{ij}') + ', with ' + K('1 \\le i \\le ' + A.f) +
          ' and ' + K('1 \\le j \\le ' + A.c) + '.';
        var h = figura(body, W, H, 'Matrix addition, element by element', cap);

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
        h += titulillo('The ' + n + ' calculations, one per entry');
        h += S.tabla(['entry', 'operation', 'result'], filas);

        /* --- comentario didáctico --- */
        if (S.esNula(Cm)) {
          h += parrafo(S.badge('result: the zero matrix', 'info') +
            ' All the elements cancel out in pairs: the second matrix is the ' +
            '<strong>opposite</strong> of the first, $B = -A$, and that is why $A + (-A) = 0$.');
        }
        if (!resta && S.esNula(B)) {
          h += parrafo(S.badge('neutral element', 'si') +
            ' You have added the <strong>zero matrix</strong> of dimension ' + S.dimTxt(B) +
            ': the result is $A$ again. That is why the zero matrix is called the neutral element ' +
            'for addition in the set of matrices of that dimension.');
        }
        h += parrafo('Note that the result has <strong>the same dimension</strong> as both ' +
          'matrices being added: addition never changes the size of a matrix. And subtraction is simply ' +
          '$A - B = A + (-B)$, that is, adding the opposite of $B$.');
        return h;
      }));
  };

  /* ==================================================================
     3 · applet “propSuma” · Propiedades de la suma
     ================================================================== */
  R.propSuma = function (node) {
    S.shell(node, 'Properties of matrix addition',
      'Write three matrices <strong>of the same dimension</strong>, by rows, separating the rows with ' +
      '“;”: for example $A$ = <code>1 2; 3 4</code>, $B$ = <code>0 -1; 5 2</code> and ' +
      '$C$ = <code>2 2; -1 0</code>. Fractions are also allowed (<code>1/2 3; 0 -2</code>). ' +
      'Choose the property you want to check and the applet does the <strong>two calculations in parallel</strong> ' +
      'and compares the results entry by entry. The “Random matrices” button generates three ' +
      'new matrices so you can check again.',
      [
        { id: 'A', type: 'textarea', label: 'Matrix A', rows: 3, value: '1 2; 3 4', ancho: '210px' },
        { id: 'B', type: 'textarea', label: 'Matrix B', rows: 3, value: '0 -1; 5 2', ancho: '210px' },
        { id: 'C', type: 'textarea', label: 'Matrix C', rows: 3, value: '2 2; -1 0', ancho: '210px' },
        { id: 'prop', type: 'select', label: 'Property', value: 'conmutativa', options: [
          { value: 'conmutativa', label: 'Commutative: A + B = B + A' },
          { value: 'asociativa', label: 'Associative: (A + B) + C = A + (B + C)' },
          { value: 'neutro', label: 'Neutral element: A + 0 = A' },
          { value: 'opuesta', label: 'Opposite matrix: A + (−A) = 0' },
          { value: 'todas', label: 'All four at once' }
        ] },
        chips([
          { txt: 'Commutative', tip: 'A + B = B + A', set: { prop: 'conmutativa', A: '1 2; 3 4', B: '0 -1; 5 2', C: '2 2; -1 0' } },
          { txt: 'Associative', tip: '(A + B) + C = A + (B + C)', set: { prop: 'asociativa', A: '1 2; 3 4', B: '0 -1; 5 2', C: '2 2; -1 0' } },
          { txt: 'Neutral element', tip: 'The zero matrix does not change anything', set: { prop: 'neutro', A: '3 -2; 0 5', B: '0 0; 0 0', C: '1 1; 1 1' } },
          { txt: 'Opposite matrix', tip: 'A + (−A) = 0', set: { prop: 'opuesta', A: '3 -2; 0 5', B: '-3 2; 0 -5', C: '1 1; 1 1' } },
          { txt: 'All four together', tip: 'Summary of the four properties', set: { prop: 'todas', A: '1 2; 3 4', B: '0 -1; 5 2', C: '2 2; -1 0' } },
          { txt: 'Rectangular 2×3', tip: 'The properties are not only for square matrices',
            set: { prop: 'todas', A: '1 0 2; -3 4 1', B: '2 -1 0; 5 5 -2', C: '0 3 -1; 1 -1 4' } },
          { txt: 'With fractions', tip: 'Exact fraction arithmetic also respects the properties',
            set: { prop: 'asociativa', A: '1/2 1/3; 1/4 2', B: '1/6 1/3; 3/4 -1', C: '1/3 1; -1/2 1/5' } },
          { txt: 'Random matrices', tip: 'Three new 3×3 matrices', set: {},
            extra: function (ctl) {
              ctl.A.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 5 }));
              ctl.B.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 5 }));
              ctl.C.value = S.matTxt(S.matAleatoria(3, 3, { min: -5, max: 5 }));
            } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'matrix A');
        var B = leeMat(v.B, 'matrix B');
        var C = leeMat(v.C, 'matrix C');
        if (A.f !== B.f || A.c !== B.c) return avisoSuma(A, B);
        var necesitaC = (v.prop === 'asociativa' || v.prop === 'todas');
        if (necesitaC && (A.f !== C.f || A.c !== C.c)) return avisoSuma(A, C);

        var O = S.matNula(A.f, A.c);
        var mA = S.opuesta(A);
        var h = parrafo('The three matrices have dimension <strong>' + S.dimTxt(A) + '</strong>, so ' +
          'all the sums that appear exist, and they all give matrices of that same dimension.');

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
            titulo = 'Commutative property';
            comento = 'Adding means adding entry by entry, and in each entry we add two <em>numbers</em>: ' +
              'since addition of numbers is commutative, so is addition of matrices. ' +
              'Careful: this will <strong>not</strong> happen with matrix multiplication.';
          } else if (p === 'asociativa') {
            izq = S.matSuma(S.matSuma(A, B), C); der = S.matSuma(A, S.matSuma(B, C));
            nomI = '(A + B) + C'; nomD = 'A + (B + C)';
            tex = '(A + B) + C = A + (B + C)';
            titulo = 'Associative property';
            comento = 'It doesn’t matter where you start grouping. Thanks to this property you can write ' +
              '$A + B + C$ <em>without parentheses</em>, because there is no ambiguity.';
          } else if (p === 'neutro') {
            izq = S.matSuma(A, O); der = A;
            nomI = 'A + 0'; nomD = 'A';
            tex = 'A + 0 = 0 + A = A';
            titulo = 'Neutral element: the zero matrix';
            comento = 'The zero matrix of dimension ' + S.dimTxt(A) + ' plays the same role for matrices as ' +
              'the number 0 does for numbers. Careful: there is <strong>a different zero matrix for each dimension</strong>.';
          } else {
            izq = S.matSuma(A, mA); der = O;
            nomI = 'A + (−A)'; nomD = 'zero matrix 0';
            tex = 'A + (-A) = 0';
            titulo = 'Opposite matrix';
            comento = 'The opposite $-A$ is obtained by changing the sign of <em>all</em> the elements. ' +
              'Having an opposite is what allows us to define subtraction: $A - B = A + (-B)$.';
          }
          var cmp = comparaMatrices(nomI, izq, nomD, der);
          h += '<div class="mtxb-prop">';
          h += titulillo(titulo + ' &nbsp; ' + K(tex));
          h += cmp.html;
          h += parrafo(cmp.iguales
            ? S.badge('holds', 'si') + ' The two matrices agree in all ' + (izq.f * izq.c) +
              ' entries, one by one.'
            : S.badge('do not match', 'no') + ' They differ in ' + K(posTex(cmp.dif)) + '.');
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
            var body = S.txt(40, 52, titulo + ': the two calculations, in parallel',
              { size: 19, weight: '700', anchor: 'start', fill: COL.azulOsc });
            body += S.txt(40, 80, cmp.iguales
              ? 'The two paths lead to exactly the same matrix.'
              : 'The two paths do NOT lead to the same matrix: look at the highlighted entries.',
              { size: 17, weight: '600', anchor: 'start', fill: cmp.iguales ? COL.verde : COL.rojo });
            body += g1.svg + g2.svg;
            body += operador((g1.x1 + xx) / 2, 130 + g1.H / 2, cmp.iguales ? '=' : '\u2260');
            h += figura(body, g2.x1 + 60, 130 + g1.H + 90, titulo,
              'Check with specific matrices: ' + K(tex) + '.');
          }
        });

        if (v.prop === 'todas') {
          h += titulillo('Summary');
          h += parrafo('With these four properties (commutative, associative, neutral element and ' +
            'opposite element), the set of matrices of dimension ' + S.dimTxt(A) +
            ' with addition has exactly the same structure as the integers with addition. ' +
            'In later courses this is called a <em>commutative group</em>. What matters now is ' +
            'that you can operate with matrices with the same confidence as with numbers, ' +
            '<strong>as long as you only add and subtract</strong>.');
        }
        return h;
      }));
  };

  /* ==================================================================
     4 · applet “escalar” · Producto de una matriz por un número
     ================================================================== */
  R.escalar = function (node) {
    S.shell(node, 'Product of a number and a matrix',
      'Write the matrix $A$ by rows (<code>1 2 3; 4 5 6</code>; fractions such as ' +
      '<code>1/2 3; 0 -2</code> are also valid) and move the $k$ slider: it goes in steps of <strong>0.25</strong>, ' +
      'so you can test negative and fractional values. In the figure you will see inside each cell ' +
      'the calculation $k\\cdot a_{ij}$ and its result. With the property selector, the matrix $B$ ' +
      '(<code>0 -1 2; 3 3 -4</code>) and a second number $h$, you can check $k(A+B)=kA+kB$, ' +
      '$(k+h)A=kA+hA$ and $k(hA)=(kh)A$.',
      [
        { id: 'A', type: 'textarea', label: 'Matrix A', rows: 3, value: '1 2 3; 4 5 6', ancho: '240px' },
        { id: 'k', type: 'range', label: 'Number k', min: -4, max: 4, step: 0.25, value: 2 },
        { id: 'prop', type: 'select', label: 'Check', value: 'ninguna', options: [
          { value: 'ninguna', label: 'Only the product kA' },
          { value: 'distrib1', label: 'k(A + B) = kA + kB' },
          { value: 'distrib2', label: '(k + h)A = kA + hA' },
          { value: 'asoc', label: 'k(hA) = (kh)A' }
        ] },
        { id: 'B', type: 'textarea', label: 'Matrix B', rows: 3, value: '0 -1 2; 3 3 -4', ancho: '240px' },
        { id: 'h', type: 'range', label: 'Number h', min: -4, max: 4, step: 0.25, value: -1 },
        chips([
          { txt: 'k = 3 (enlarges)', tip: 'Multiply by a positive integer', set: { A: '1 2 3; 4 5 6', k: 3, prop: 'ninguna' } },
          { txt: 'k = −1 (opposite matrix)', tip: 'Multiplying by −1 gives the opposite of A', set: { A: '1 2 3; 4 5 6', k: -1, prop: 'ninguna' } },
          { txt: 'k = 0 (zero matrix)', tip: 'Multiplying by 0 turns the matrix into zero', set: { A: '1 2 3; 4 5 6', k: 0, prop: 'ninguna' } },
          { txt: 'k = 1/2', tip: 'A fractional scalar: each element is divided by 2', set: { A: '2 4 6; 8 -10 0', k: 0.5, prop: 'ninguna' } },
          { txt: 'Taking out a common factor', tip: 'All elements are multiples of 3', set: { A: '3 -6 9; 12 0 -3', k: 0.25, prop: 'ninguna' } },
          { txt: 'Distributive k(A+B)', tip: 'k(A + B) = kA + kB', set: { A: '1 2 3; 4 5 6', B: '0 -1 2; 3 3 -4', k: 2, prop: 'distrib1' } },
          { txt: 'Distributive (k+h)A', tip: '(k + h)A = kA + hA', set: { A: '1 2 3; 4 5 6', k: 3, h: -1, prop: 'distrib2' } },
          { txt: 'Associative k(hA)', tip: 'k(hA) = (kh)A', set: { A: '1 2 3; 4 5 6', k: 2, h: 0.5, prop: 'asoc' } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'matrix A');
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
        var body = S.txt(40, 48, 'Multiplying a matrix by a number: ALL elements are multiplied, one by one',
          { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 76, 'k = ' + fracTxt(k) + '   (the dimension does not change: it is still ' + S.dimTxt(A) + ')',
          { size: 18, weight: '700', anchor: 'start', fill: COL.rojo });
        body += gA.svg + gR.svg;
        /* El escalar y el punto de multiplicar iban en DOS <text>
           apilados (el número arriba y el “·” debajo), que se pisaban y
           daban la impresión de un símbolo roto. Ahora es una sola
           línea, “2 ·”, con el mismo cuerpo de 30 px. */
        body += S.txt((gA.x1 + xR) / 2, y0 + gA.H / 2 + 10, fracTxt(k) + ' \u00b7',
          { size: 30, weight: '700', fill: COL.rojo });
        var W = gR.x1 + 56, H = y0 + Math.max(gA.H, gR.H) + 90;
        body += S.txt(40, H - 34, cero(k)
          ? 'With k = 0 all products are 0: the result is the zero matrix.'
          : 'Each cell on the right shows the calculation and, above it, its result.',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });

        var h = figura(body, W, H, 'Product of a number and a matrix',
          'Definition: ' + K('k\\cdot A = k\\cdot (a_{ij}) = (k\\, a_{ij})') + '. ' +
          'The number $k$ is called a <em>scalar</em>.');

        h += KD(FT(k) + '\\cdot' + S.matTex(A) + '=' + S.matTex(kA));

        /* --- comentarios según el valor de k --- */
        if (cero(k)) {
          h += parrafo(S.badge('k = 0', 'info') + ' The result is the <strong>zero matrix</strong> of ' +
            S.dimTxt(A) + '. Note the important point: $k\\cdot A = 0$ can happen because $k=0$ ' +
            '<em>or</em> because $A$ is the zero matrix. There are no other possibilities.');
        } else if (igF(k, new Frac(1))) {
          h += parrafo(S.badge('k = 1', 'si') + ' Multiplying by 1 leaves the matrix unchanged: the number 1 is the ' +
            'neutral element of this product.');
        } else if (igF(k, new Frac(-1))) {
          h += parrafo(S.badge('k = −1', 'info') + ' The result is the <strong>opposite matrix</strong> $-A$: ' +
            'multiplying by $-1$ means exactly changing the sign of all the elements.');
        } else if (negF(k)) {
          h += parrafo('With negative $k$, all elements change sign <em>as well as</em> changing ' +
            'size. Check it cell by cell in the figure.');
        }

        /* --- propiedad elegida --- */
        if (v.prop !== 'ninguna') {
          var izq, der, tex, titulo, coment;
          if (v.prop === 'distrib1') {
            var B = leeMat(v.B, 'matrix B');
            if (A.f !== B.f || A.c !== B.c) return h + avisoSuma(A, B);
            izq = S.matEscalar(S.matSuma(A, B), k);
            der = S.matSuma(S.matEscalar(A, k), S.matEscalar(B, k));
            tex = 'k\\,(A + B) = k\\,A + k\\,B';
            titulo = 'Distributive with respect to matrix addition';
            coment = 'It makes no difference whether you add first and then multiply, or multiply each matrix by $k$ and ' +
              'add afterwards. This property lets us take out a number as a common factor of a sum of matrices.';
          } else if (v.prop === 'distrib2') {
            izq = S.matEscalar(A, k.mas(hh));
            der = S.matSuma(S.matEscalar(A, k), S.matEscalar(A, hh));
            tex = '(k + h)\\,A = k\\,A + h\\,A';
            titulo = 'Distributive with respect to the addition of numbers';
            coment = 'Here what gets distributed is the <em>number</em>: $k + h = ' + fracTxt(k) + ' + ' +
              fracTxt(hh) + ' = ' + fracTxt(k.mas(hh)) + '$. It is the same idea as $(3+2)\\cdot x = 3x + 2x$.';
          } else {
            izq = S.matEscalar(S.matEscalar(A, hh), k);
            der = S.matEscalar(A, k.por(hh));
            tex = 'k\\,(h\\,A) = (k\\,h)\\,A';
            titulo = 'Mixed associativity';
            coment = 'Multiplying twice in a row by numbers is the same as multiplying once ' +
              'by the product of those numbers: $k\\cdot h = ' + fracTxt(k) + ' \\cdot ' + fracTxt(hh) +
              ' = ' + fracTxt(k.por(hh)) + '$.';
          }
          var cmp = comparaMatrices('left-hand side', izq, 'right-hand side', der);
          h += titulillo(titulo + ' &nbsp; ' + K(tex));
          h += cmp.html;
          h += parrafo((cmp.iguales ? S.badge('holds', 'si') : S.badge('do not match', 'no')) +
            ' ' + coment);
        }
        return h;
      }));
  };

  /* ==================================================================
     5 · applet “combinaLineal” · Combinaciones lineales de matrices
     ================================================================== */
  R.combinaLineal = function (node) {
    S.shell(node, 'Linear combinations of matrices',
      'A <strong>linear combination</strong> of $A$ and $B$ is any matrix of the form ' +
      '$\\alpha A + \\beta B$. Write the two matrices by rows (for example $A$ = <code>1 0; 0 1</code> ' +
      'and $B$ = <code>0 1; 1 0</code>) and move the two sliders: $\\alpha$ and $\\beta$ go in steps of ' +
      '<strong>0.5</strong> from $-4$ to $4$. In “target matrix” you can write the matrix that ' +
      'you want to reach (<code>2 3; 3 2</code>) and the applet tells you whether the current combination reaches it ' +
      'and in which entries it fails. Leave it empty if you don\'t want a target.',
      [
        { id: 'A', type: 'textarea', label: 'Matrix A', rows: 3, value: '1 0; 0 1', ancho: '210px' },
        { id: 'B', type: 'textarea', label: 'Matrix B', rows: 3, value: '0 1; 1 0', ancho: '210px' },
        { id: 'al', type: 'range', label: 'α (coefficient of A)', min: -4, max: 4, step: 0.5, value: 2 },
        { id: 'be', type: 'range', label: 'β (coefficient of B)', min: -4, max: 4, step: 0.5, value: 3 },
        { id: 'obj', type: 'textarea', label: 'Target matrix (optional)', rows: 3, value: '2 3; 3 2', ancho: '210px' },
        chips([
          { txt: 'Target achieved', tip: '2A + 3B gives exactly the target matrix',
            set: { A: '1 0; 0 1', B: '0 1; 1 0', al: 2, be: 3, obj: '2 3; 3 2' } },
          { txt: 'Making the combination zero', tip: 'With B = −A, taking β = α gives the zero matrix',
            set: { A: '1 2; 3 4', B: '-1 -2; -3 -4', al: 1, be: 1, obj: '0 0; 0 0' } },
          { txt: 'Midpoint (1/2, 1/2)', tip: 'The arithmetic mean of A and B',
            set: { A: '2 4; 6 8', B: '0 -2; 4 2', al: 0.5, be: 0.5, obj: '1 1; 5 5' } },
          { txt: 'Only A (β = 0)', tip: 'A linear combination can use a single matrix',
            set: { A: '1 2; 3 4', B: '0 1; 1 0', al: 3, be: 0, obj: '3 6; 9 12' } },
          { txt: 'Trivial zero combination', tip: 'α = β = 0 always gives the zero matrix',
            set: { A: '1 2; 3 4', B: '5 -1; 0 2', al: 0, be: 0, obj: '0 0; 0 0' } },
          { txt: 'Rectangular 2×3', tip: 'Linear combinations do not need square matrices',
            set: { A: '1 0 2; -1 3 1', B: '2 1 0; 0 -1 4', al: 1, be: -2, obj: '-3 -2 2; -1 5 -7' } },
          { txt: 'Incompatible dimensions', tip: 'If A and B do not have the same dimension there is no combination',
            set: { A: '1 2; 3 4', B: '1 2 3; 4 5 6', al: 1, be: 1, obj: '' } },
          { txt: 'Random matrices', tip: 'Two new 2×2 matrices', set: {},
            extra: function (ctl) {
              ctl.A.value = S.matTxt(S.matAleatoria(2, 2, { min: -4, max: 4 }));
              ctl.B.value = S.matTxt(S.matAleatoria(2, 2, { min: -4, max: 4 }));
              ctl.obj.value = '';
            } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'matrix A');
        var B = leeMat(v.B, 'matrix B');
        if (A.f !== B.f || A.c !== B.c) return avisoSuma(A, B, 'combine linearly');
        var al = FR(String(v.al)), be = FR(String(v.be));
        var aA = S.matEscalar(A, al), bB = S.matEscalar(B, be);
        var Rm = S.matCombina(al, A, be, B);

        var objTxt = String(v.obj === undefined || v.obj === null ? '' : v.obj).trim();
        var Obj = null, dif = null, alcanzado = false;
        if (objTxt !== '') {
          Obj = leeMat(objTxt, 'the target matrix');
          if (Obj.f === Rm.f && Obj.c === Rm.c) {
            dif = S.difIguales(Rm, Obj);
            alcanzado = dif.length === 0;
          }
        }

        /* --- figura: αA + βB = R --- */
        var cw = anchoCelda(3 * A.c + 3);
        /* y0 = 140 dejaba el rótulo “α · A = …” (que se pinta en y0 − 13)
           tocando la línea “Dimensión de todas las matrices” (y = 104). */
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
        var body = S.txt(40, 48, 'Linear combination: each matrix is scaled by its coefficient and then they are added',
          { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 78, '\u03b1 = ' + fracTxt(al) + '        \u03b2 = ' + fracTxt(be),
          { size: 20, weight: '700', anchor: 'start', fill: COL.rojo });
        body += S.txt(40, 104, 'Dimension of all matrices: ' + S.dimTxt(A),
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
            ? 'Goal REACHED: the combination matches the target matrix in every entry.'
            : 'Not yet: there are mismatches in ' + dif.length + ' cell' + (dif.length === 1 ? '' : 's') +
              ' (marked in red). Move the sliders.';
          pieCol = alcanzado ? COL.verde : COL.rojo;
        } else if (S.esNula(Rm)) {
          pieTxt = 'The combination has been nulled: the result is the zero matrix.';
          pieCol = COL.verde;
        } else {
          pieTxt = 'Move the sliders and watch each entry of the result change.';
          pieSize = 17; pieW = '600';
        }
        var pieL = parteTxt(pieTxt, 62);
        body += txtLineas(40, yPie, pieL,
          { size: pieSize, weight: pieW, anchor: 'start', fill: pieCol }, 26);
        var h = figura(body,
          Math.max(g3.x1 + 46, 40 + anchoLineas(pieL, pieSize) + 40),
          yPie + 60 + (pieL.length - 1) * 26, 'Linear combination of two matrices',
          'The linear combination is ' + K('\\alpha A + \\beta B') + ', with ' +
          K('\\alpha = ' + FT(al)) + ' and ' + K('\\beta = ' + FT(be)) + '.');

        h += KD(FT(al) + '\\cdot' + S.matTex(A) + '+' + FT(be) + '\\cdot' + S.matTex(B) + '=' + S.matTex(Rm));

        /* --- lectura del resultado --- */
        if (S.esNula(Rm)) {
          var trivial = cero(al) && cero(be);
          h += parrafo(S.badge('zero combination', trivial ? 'info' : 'si') + ' ' + (trivial
            ? 'With $\\alpha = 0$ and $\\beta = 0$ the result is the zero matrix, but that always happens: ' +
              'it is the <strong>trivial combination</strong> and says nothing about $A$ and $B$.'
            : 'We have obtained $\\alpha A + \\beta B = 0$ with coefficients that are <strong>not</strong> both zero. ' +
              'That means that one of the two matrices is a multiple of the other: they are ' +
              '<em>linearly dependent</em>. In this case ' +
              (cero(be) ? '$A$ is the zero matrix' : '$A = ' + FT(be.opuesto().entre(cero(al) ? F1() : al)) + 'B$') + '.'));
        }
        if (Obj) {
          if (Obj.f !== Rm.f || Obj.c !== Rm.c) {
            h += parrafo(S.badge('impossible target', 'no') + ' The target matrix is ' +
              S.dimTxt(Obj) + ' and the combination always has dimension ' + S.dimTxt(Rm) +
              ': however many values you try, they will never match. Change the target to a matrix of size ' +
              S.dimTxt(Rm) + '.');
          } else if (alcanzado) {
            h += parrafo(S.badge('target achieved', 'si') + ' With $\\alpha = ' + FT(al) + '$ and $\\beta = ' +
              FT(be) + '$ we get exactly the target matrix. When this happens we say that ' +
              'the target matrix <strong>is a linear combination</strong> of $A$ and $B$.');
          } else {
            h += parrafo(S.badge('not yet', 'no') + ' The current combination and the target differ in ' +
              K(posTex(dif)) + '. Try moving $\\alpha$ first, watching only one of those entries.');
            h += comparaMatrices(K('\\alpha A + \\beta B'), Rm, 'target', Obj).html;
          }
        }
        h += parrafo('Here is an idea that will come back in the rank section: all the matrices that ' +
          'can be written as $\\alpha A + \\beta B$ form a family; finding out whether a particular matrix ' +
          'belongs to that family means solving a system of equations with unknowns ' +
          '$\\alpha$ and $\\beta$, one equation per entry.');
        return h;
      }));
  };

  /* ==================================================================
     6 · applet “filaColumna” · Producto de una fila por una columna
     ================================================================== */
  R.filaColumna = function (node) {
    S.shell(node, 'Product of a row matrix and a column matrix',
      'Write the <strong>row</strong> with its elements separated by spaces: <code>2 -1 3</code>. ' +
      'Write the <strong>column</strong> also with spaces, or separating the rows with “;”: ' +
      '<code>4 5 -2</code> or <code>4; 5; -2</code>; both ways are valid. Fractions are allowed ' +
      '(<code>1/2 3 -1/4</code>). Move the <em>step</em> slider to pair up the terms ' +
      'one at a time: step 0 shows all the pairings at once. If the lengths do not match, ' +
      'the applet tells you how many elements are left over or missing.',
      [
        { id: 'F', type: 'text', label: 'Row (1×n)', value: '2 -1 3', place: '2 -1 3', ancho: '220px' },
        { id: 'C', type: 'text', label: 'Column (n×1)', value: '4; 5; -2', place: '4; 5; -2', ancho: '220px' },
        { id: 'paso', type: 'range', label: 'Step (0 = all)', min: 0, max: 6, step: 1, value: 0 },
        chips([
          { txt: 'Basic case 1×3 · 3×1', tip: 'Three products and a sum', set: { F: '2 -1 3', C: '4; 5; -2', paso: 0 } },
          { txt: 'Step by step', tip: 'Start with the first pairing', set: { F: '2 -1 3', C: '4; 5; -2', paso: 1 } },
          { txt: 'Zero result', tip: 'The sum of products is 0 without any factor being 0', set: { F: '1 2 3', C: '3; 0; -1', paso: 0 } },
          { txt: 'With fractions', tip: 'Exact arithmetic with denominators', set: { F: '1/2 2/3 -1', C: '4; 3; 1/2', paso: 0 } },
          { txt: 'Length 5', tip: 'The same mechanism with five terms', set: { F: '1 -2 0 3 1', C: '2; 1; 7; -1; 4', paso: 0 } },
          { txt: 'Prices × quantities', tip: 'The economic interpretation of the row-by-column product', set: { F: '3 5 2', C: '10; 4; 6', paso: 0 } },
          { txt: 'Different lengths', tip: 'A row of 3 and a column of 2: impossible', set: { F: '2 -1 3', C: '4; 5', paso: 0 } }
        ])
      ],
      safe(function (v) {
        var fila = leeMat(v.F, 'the row');
        var colm = leeMat(v.C, 'the column');
        if (fila.f !== 1) {
          if (fila.c === 1) fila = S.matTrans(fila);
          else throw Error('The row must be a single row ($1 \\times n$), and the one you have written is ' +
            S.dimTxt(fila) + '. Write its elements separated by spaces on a single line: 2 -1 3.');
        }
        if (colm.c !== 1) {
          if (colm.f === 1) colm = S.matTrans(colm);
          else throw Error('The column must be a single column ($n \\times 1$), and the one you have written is ' +
            S.dimTxt(colm) + '. Write its elements separated by “;” or by spaces: 4; 5; -2.');
        }
        var n = fila.c, m = colm.f;

        if (n !== m) {
          var hb = '<div class="mtxb-imposible">';
          hb += '<p class="mtxb-imposible-tit">These two matrices cannot be multiplied</p>';
          hb += parrafo('The row is <strong>1×' + n + '</strong> (it has ' + n + ' elements) and the column ' +
            ' is <strong>' + m + '×1</strong> (it has ' + m + ' elements).');
          hb += parrafo('The product of a row by a column consists of <strong>pairing up</strong> the ' +
            'first element of the row with the first of the column, the second with the second, and so on, ' +
            'then multiplying each pair and adding everything up. With ' + n + ' and ' + m +
            ' elements, that pairing cannot be completed: ' +
            (n > m ? (n - m) + ' element' + (n - m === 1 ? '' : 's') + ' left over in the row'
                   : (m - n) + ' element' + (m - n === 1 ? '' : 's') + ' left over in the column') + '.');
          hb += parrafo('<strong>What would fix it:</strong> the row and the column must have the ' +
            '<em>same</em> number $n$ of elements. Write ' +
            (n > m ? 'a column with ' + n + ' elements' : 'a row with ' + m + ' elements') +
            ' and the product will exist; its result will always be <strong>a single number</strong> ' +
            '(a $1\\times1$ matrix).');
          hb += KD('(1 \\times ' + n + ')\\cdot(' + m + ' \\times 1) \\quad\\Longrightarrow\\quad ' +
            n + ' \\ne ' + m + '\\ \\text{: does not exist}');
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
        var titFC = parteTxt('Row-by-column product: terms in the same position are paired, ' +
          'multiplied and added', 58);
        var yTit = 42, dyTit = 26, sizeTit = 18;
        /* Base de la última línea + su parte descendente. */
        var fondoTit = yTit + (titFC.length - 1) * dyTit + Math.ceil(sizeTit * 0.32);
        var cwF = anchoCelda(n + 2);
        /* El rótulo “fila F (1×n)” se pinta en yF − 13 con cuerpo 18, así
           que su borde superior está en yF − 26. Se exige un aire limpio
           de 24 px entre el final del título y ese borde. */
        var xF = 300, yF = Math.max(92, Math.round(fondoTit + 24 + 26));
        var gF = dibujaCeldas(xF, yF, 1, n, function (i, j) { return fracTxt(fila.a[0][j]); }, {
          cw: cwF, rotulo: 'row F  (1\u00d7' + n + ')',
          fill: function (i, j) { return activo(j) ? suaviza(colorDe(j)) : null; }
        });
        var yC = yF + 130;
        var gC = dibujaCeldas(60, yC, n, 1, function (i) { return fracTxt(colm.a[i][0]); }, {
          cw: 110, ch: 60, rotulo: 'column C  (' + n + '\u00d71)', rotuloCol: COL.verde,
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
             “a_i · b_i” de la pareja anterior. */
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
        body += S.txt(60, yS, 'Sum of all products:', { size: 17, weight: '700', anchor: 'start', fill: COL.gris });
        var sumaTxt = fc.pasos.map(function (p) { return fracTxtP(p.prod); }).join(' + ') + '  =  ' + fracTxt(fc.valor);
        body += S.txt(60, yS + 34, sumaTxt, { size: 24, weight: '700', anchor: 'start', fill: COL.rojo });
        /* El lienzo tiene que dar cabida también al título. */
        var W = Math.max(gF.x1 + 60, bx + 20, 780,
          40 + anchoLineas(titFC, 18) + 40, 60 + anchoTxt(sumaTxt, 24) + 40), H = yS + 64;

        var h = figura(body, W, H, 'Product of a row by a column',
          'In symbols: ' + K('F\\cdot C = ' + (n > 3 ? 'a_1b_1 + a_2b_2 + \\dots + a_{' + n + '}b_{' + n + '}' : ['a_1b_1', 'a_2b_2', 'a_3b_3'].slice(0, n).join(' + '))) +
          '. The result is a matrix ' + K('1\\times 1') + ', that is, <strong>a number</strong>.');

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
        filasT.push({ celdas: ['<strong>sum</strong>', '', '<strong>' + K(FT(fc.valor)) + '</strong>'], clase: 'mtxb-ok' });
        h += titulillo('The ' + n + ' pairings');
        h += S.tabla(['pair', 'product', 'value'], filasT);

        if (paso >= 1) {
          h += parrafo(S.badge('step ' + paso + ' of ' + n, 'info') +
            ' Right now only pair number ' + paso +
            ' is highlighted: element ' + K('a_{' + paso + '} = ' + FT(fc.pasos[paso - 1].a)) + ' of the row and element ' +
            K('b_{' + paso + '} = ' + FT(fc.pasos[paso - 1].b)) + ' of the column. Keep moving the slider.');
        }
        if (cero(fc.valor)) {
          var hayCero = fc.pasos.some(function (p) { return cero(p.a) || cero(p.b); });
          h += parrafo(S.badge('result 0', 'info') + ' The product is 0' +
            (hayCero ? '.' : ' <strong>although no factor is zero</strong>: the positive products and ' +
              'the negative ones have canceled out. This is the root of a phenomenon you will see in the product of ' +
              'matrices: you can get the zero matrix without either of the two matrices being zero.'));
        }
        h += parrafo('This calculation is the <strong>building block</strong> with which the product of ' +
          'two matrices is built: each element $c_{ij}$ of the product is exactly row $i$ of the first ' +
          'multiplied by column $j$ of the second, just like here.');
        return h;
      }));
  };

  /* ==================================================================
     7 · applet “producto” · Producto de matrices paso a paso
     ================================================================== */
  R.producto = function (node) {
    S.shell(node, 'Step-by-step matrix product',
      'Write the two matrices by rows, separating the rows with “;”: for example $A$ = ' +
      '<code>1 2 3; 4 5 6</code> and $B$ = <code>1 0; 0 1; 2 -1</code>. Fractions are also allowed ' +
      '(<code>1/2 3; 0 -2</code>). In <em>cell by cell</em> mode you choose row $i$ and column $j$ ' +
      'with the two selectors and the applet highlights <strong>row $i$ of $A$ and column $j$ of $B$</strong>, ' +
      'which are exactly the ones involved in $c_{ij}$; in <em>automatic</em> mode the whole matrix ' +
      'is calculated. If the dimensions don\'t fit, the applet explains why and what would be needed.',
      [
        { id: 'A', type: 'textarea', label: 'Matrix A', rows: 3, value: '1 2 3; 4 5 6', ancho: '230px' },
        { id: 'B', type: 'textarea', label: 'Matrix B', rows: 3, value: '1 0; 0 1; 2 -1', ancho: '230px' },
        { id: 'modo', type: 'select', label: 'Mode', value: 'celda', options: [
          { value: 'celda', label: 'Cell by cell' }, { value: 'auto', label: 'Automatic (whole matrix)' }
        ] },
        { id: 'i', type: 'number', label: 'Row i', min: 1, max: 6, step: 1, value: 1 },
        { id: 'j', type: 'number', label: 'Column j', min: 1, max: 6, step: 1, value: 1 },
        chips([
          { txt: '2×3 · 3×2', tip: 'The result is 2×2: the inner dimensions are “lost”',
            set: { A: '1 2 3; 4 5 6', B: '1 0; 0 1; 2 -1', modo: 'celda', i: 1, j: 1 } },
          { txt: 'Choose c₂₂', tip: 'Row 2 of A by column 2 of B',
            set: { A: '1 2 3; 4 5 6', B: '1 0; 0 1; 2 -1', modo: 'celda', i: 2, j: 2 } },
          { txt: 'Matrix by vector 3×3 · 3×1', tip: 'The case of systems of equations',
            set: { A: '1 1 1; 2 -1 1; 1 2 -1', B: '6; 3; 4', modo: 'auto', i: 1, j: 1 } },
          { txt: 'By the identity', tip: 'A · I = A: identity is the neutral element',
            set: { A: '2 -1 0; 3 5 1', B: '1 0; 0 1; 0 0', modo: 'auto', i: 1, j: 1 } },
          { txt: 'By the zero matrix', tip: 'A · 0 = 0, with the corresponding dimension',
            set: { A: '2 -1; 3 5', B: '0 0; 0 0', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Square 3×3', tip: 'Nine elements, nine row-by-column products',
            set: { A: '1 2 0; 0 1 3; 2 0 1', B: '1 0 2; 3 1 0; 0 2 1', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Incompatible 2×3 · 2×3', tip: 'Same size, but the product does not exist',
            set: { A: '1 2 3; 4 5 6', B: '1 0 1; 2 1 0', modo: 'auto', i: 1, j: 1 } },
          { txt: 'Column by row (1×3 · 3×1)', tip: 'A product that gives a 1×1 matrix',
            set: { A: '2 -1 3', B: '4; 5; -2', modo: 'auto', i: 1, j: 1 } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'matrix A');
        var B = leeMat(v.B, 'matrix B');
        var pp = S.matProdPasos(A, B);

        if (!pp.compatible) return avisoProd(A, B);

        var P = pp.P;
        var celda = v.modo === 'celda';
        var i = Math.round(Number(v.i) || 1), j = Math.round(Number(v.j) || 1);
        var aviso = '';
        if (celda) {
          if (i < 1 || i > P.f) {
            aviso += parrafo(S.badge('row out of range', 'info') + ' The result has ' + P.f +
              ' row' + (P.f === 1 ? '' : 's') + ', so $i$ must be between 1 and ' + P.f +
              '. The applet uses $i = ' + Math.min(Math.max(i, 1), P.f) + '$.');
            i = Math.min(Math.max(i, 1), P.f);
          }
          if (j < 1 || j > P.c) {
            aviso += parrafo(S.badge('column out of range', 'info') + ' The result has ' + P.c +
              ' column' + (P.c === 1 ? '' : 's') + ', so $j$ must be between 1 and ' + P.c +
              '. The applet uses $j = ' + Math.min(Math.max(j, 1), P.c) + '$.');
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
        var body = S.txt(40, 44, 'Product scheme: B above, A on the left and the result where they cross',
          { size: 18, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 72, 'Compatibility: (' + A.f + '\u00d7' + A.c + ') \u00b7 (' + B.f + '\u00d7' +
          B.c + ') = ' + P.f + '\u00d7' + P.c + '   \u2192  the ' + A.c + ' columns of A match the ' +
          B.f + ' rows of B', { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        if (celda) {
          body += S.line(gA.x1 + 6, gA.cy(ii), gP.x - 6, gA.cy(ii), COL.azul, 2.6, '7 6');
          /* La vertical verde se para POR ENCIMA del rótulo “A · B (m×n)”
             del resultado (que se pinta en gP.y − 13): antes lo atravesaba
             de arriba abajo. */
          body += S.line(gB.cx(jj), gB.y1 + 6, gB.cx(jj), gP.y - 36, COL.verde, 2.6, '7 6');
        }
        body += gB.svg + gA.svg + gP.svg;
        var yPie = Math.max(gA.y1, gP.y1) + 58;
        if (celda) {
          var cel = pp.celdas[ii][jj];
          body += S.txt(40, yPie, 'c' + (ii + 1) + (jj + 1) + ' = row ' + (ii + 1) + ' of A · column ' +
            (jj + 1) + ' of B', { size: 19, weight: '700', anchor: 'start', fill: COL.rojo });
          var cuenta = cel.sumandos.map(function (p) {
            return fracTxtP(p.a) + '\u00b7' + fracTxtP(p.b);
          }).join(' + ') + '  =  ' + fracTxt(cel.valor);
          body += S.txt(40, yPie + 34, cuenta, { size: 22, weight: '700', anchor: 'start', fill: COL.texto });
        } else {
          body += S.txt(40, yPie, 'Automatic mode: the ' + (P.f * P.c) + ' entries of the result, already calculated.',
            { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        }
        var W = Math.max(gP.x1 + 46, gB.x1 + 46), H = yPie + 66;

        var h = aviso;
        h += figura(body, W, H, 'Matrix product, row-by-column scheme',
          'Compatibility rule: ' + K('(m\\times n)\\cdot(n\\times p) = m\\times p') +
          '. Each entry is ' + K('c_{ij} = \\sum_{k=1}^{' + A.c + '} a_{ik}\\,b_{kj}') + '.');

        h += KD(S.matTex(A) + '\\cdot' + S.matTex(B) + '=' + S.matTex(P,
          celda ? { marca: [[ii, jj]] } : {}));

        if (celda) {
          var c3 = pp.celdas[ii][jj];
          h += titulillo('Detailed calculation of ' + K('c_{' + i + j + '}'));
          h += S.paso('1', '<p>We take <strong>row ' + i + '</strong> of $A$ and ' +
            '<strong>column ' + j + '</strong> of $B$:</p>' +
            KD(S.matTex(S.matDe([A.a[ii]])) + '\\quad\\text{and}\\quad ' +
              S.matTex(S.matTrans(S.matDe([B.col(jj)])))), 'mtxb-paso0');
          h += S.paso('2', '<p>We pair them term by term and multiply:</p>' + KD(c3.tex));
          h += S.paso('3', '<p>The value obtained goes in position $(' + i + ',' + j + ')$ of the result:</p>' +
            KD('c_{' + i + j + '} = ' + FT(c3.valor)));
          var filasD = c3.sumandos.map(function (p, k) {
            return [K('a_{' + i + (k + 1) + '}\\cdot b_{' + (k + 1) + j + '}'),
              K(FT(p.a) + '\\cdot ' + S.parNegTex(FT(p.b))), K(FT(p.prod))];
          });
          filasD.push({ celdas: ['<strong>sum</strong>', '', '<strong>' + K(FT(c3.valor)) + '</strong>'], clase: 'mtxb-ok' });
          h += S.tabla(['pair', 'product', 'value'], filasD);
        } else {
          h += titulillo('The ' + (P.f * P.c) + ' entries of the result');
          var filasA = [];
          var r, c4;
          for (r = 0; r < P.f; r++) {
            for (c4 = 0; c4 < P.c; c4++) {
              filasA.push([K('c_{' + (r + 1) + (c4 + 1) + '}'),
                K(pp.celdas[r][c4].texCorto), K(FT(P.a[r][c4]))]);
            }
          }
          h += S.tabla(['entry', 'row · column', 'value'], filasA);
        }

        /* --- lecturas notables --- */
        if (S.esIdentidad && B.f === B.c && S.esIdentidad(B)) {
          h += parrafo(S.badge('A · I = A', 'si') + ' You have multiplied by the <strong>identity matrix</strong> ' +
            'of order ' + B.f + ': the result is $A$ again. The identity is the neutral element of ' +
            'matrix multiplication, just like 1 for numbers.');
        }
        if (S.esNula(P) && !S.esNula(A) && !S.esNula(B)) {
          h += parrafo(S.badge('zero divisors', 'info') + ' Careful: the product has given the ' +
            '<strong>zero matrix</strong> even though neither $A$ nor $B$ is. With numbers that is impossible; ' +
            'with matrices it is not. You will study it in the non-commutative product applet.');
        }
        h += parrafo('Look at the dimensions: the <em>inner</em> ones ($' + A.c + '$ and $' + B.f +
          '$) must be equal and disappear; the <em>outer</em> ones ($' + A.f + '$ and $' + B.c +
          '$) are those of the result. It is worth saying this rule out loud before starting to calculate.');
        return h;
      }));
  };

  /* ==================================================================
     8 · applet “noConmuta” · El producto no es conmutativo
     ================================================================== */
  R.noConmuta = function (node) {
    S.shell(node, 'Matrix multiplication is not commutative',
      'Write $A$ and $B$ by rows, separating the rows with “;”: for example $A$ = <code>1 2; 3 4</code> ' +
      'and $B$ = <code>0 1; 1 0</code>. The applet calculates $A\\cdot B$ and $B\\cdot A$ <strong>at once</strong> and ' +
      'marks the entries where they differ. If you also write a third matrix $C$ ' +
      '(<code>2 1; 0 3</code>), it also checks whether $A\\cdot B = A\\cdot C$ with $B \\ne C$, that is, whether ' +
      'the cancellation law fails. Leave $C$ empty if you don\'t need it. Try all the scenarios: ' +
      'there are zero divisors, a failure of cancellation and matrices that do commute.',
      [
        { id: 'A', type: 'textarea', label: 'Matrix A', rows: 3, value: '1 2; 3 4', ancho: '210px' },
        { id: 'B', type: 'textarea', label: 'Matrix B', rows: 3, value: '0 1; 1 0', ancho: '210px' },
        { id: 'C', type: 'textarea', label: 'Matrix C (optional)', rows: 3, value: '', ancho: '210px' },
        chips([
          { txt: 'They don\'t commute (typical case)', tip: 'AB and BA exist, have the same size and are different',
            set: { A: '1 2; 3 4', B: '0 1; 1 0', C: '' } },
          { txt: 'They commute: A and its square', tip: 'Every matrix commutes with its own powers',
            set: { A: '1 2; 3 4', B: '7 10; 15 22', C: '' } },
          { txt: 'They commute: identity', tip: 'A · I = I · A = A always',
            set: { A: '3 -1; 2 5', B: '1 0; 0 1', C: '' } },
          { txt: 'They commute: scalar matrix', tip: 'Scalar matrices commute with all matrices',
            set: { A: '3 -1; 2 5', B: '4 0; 0 4', C: '' } },
          { txt: 'Zero divisors', tip: 'A·B = 0 with A ≠ 0 and B ≠ 0',
            set: { A: '1 1; 1 1', B: '1 1; -1 -1', C: '' } },
          { txt: 'Zero divisors 3×3', tip: 'The same phenomenon with matrices of order 3',
            set: { A: '1 0 0; 0 0 0; 0 0 0', B: '0 0 0; 0 1 0; 0 0 1', C: '' } },
          { txt: 'Cancellation fails', tip: 'A·B = A·C with B ≠ C: AB = AC does not imply B = C',
            set: { A: '1 1; 1 1', B: '2 3; 4 5', C: '4 5; 2 3' } },
          { txt: 'AB exists but BA does not', tip: 'With dimensions 2×3 and 3×4 only one order is possible',
            set: { A: '1 2 3; 4 5 6', B: '1 0 1 0; 0 1 0 1; 2 -1 0 3', C: '' } },
          { txt: 'AB and BA of different sizes', tip: 'Both exist, but they can\'t even be compared',
            set: { A: '1 2 3; 4 5 6', B: '1 0; 0 1; 2 -1', C: '' } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'matrix A');
        var B = leeMat(v.B, 'matrix B');
        var ppAB = S.matProdPasos(A, B);
        var ppBA = S.matProdPasos(B, A);
        var h = '';

        /* --- caso 1: alguno de los dos productos no existe --- */
        if (!ppAB.compatible || !ppBA.compatible) {
          h += titulillo('First of all, do both products exist?');
          if (!ppAB.compatible && !ppBA.compatible) {
            h += parrafo(S.badge('neither of them exists', 'no') +
              ' With $A$ of size ' + S.dimTxt(A) + ' and $B$ of size ' + S.dimTxt(B) + ', we cannot form ' +
              '$A\\cdot B$ or $B\\cdot A$.');
            h += avisoProd(A, B);
            return h;
          }
          var existe = ppAB.compatible ? 'A\\cdot B' : 'B\\cdot A';
          var noExiste = ppAB.compatible ? 'B\\cdot A' : 'A\\cdot B';
          var Pex = ppAB.compatible ? ppAB.P : ppBA.P;
          h += parrafo(S.badge('non-commutativity, in its most radical form', 'info') +
            ' We can form ' + K(existe) + ', which has dimension ' + K(S.dimTex(Pex)) +
            ', but <strong>there is no</strong> ' + K(noExiste) + '. So it doesn\'t even make sense ' +
            'to ask whether they are equal: the very <em>expression</em> $A\\cdot B$ and $B\\cdot A$ is no longer ' +
            'symmetric. The order of the factors does not just change the result: it can make it disappear.');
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
        var body = S.txt(40, 46, 'The two products, calculated at the same time',
          { size: 19, weight: '700', anchor: 'start', fill: COL.azulOsc });
        body += S.txt(40, 76, conmutan
          ? 'These two matrices DO commute: A·B = B·A.'
          : (mismaDim ? 'They do NOT commute: they differ in ' + dif.length + ' cell' + (dif.length === 1 ? '' : 's') +
              ' (marked in red).'
            : 'They do NOT commute: they do not even have the same dimension (' + S.dimTxt(AB) + ' against ' +
              S.dimTxt(BA) + ').'),
          { size: 18, weight: '700', anchor: 'start', fill: conmutan ? COL.verde : COL.rojo });
        body += g1.svg + g2.svg;
        body += operador((g1.x1 + x2) / 2, y0 + Math.max(g1.H, g2.H) / 2, conmutan ? '=' : '\u2260');
        var yPie = y0 + Math.max(g1.H, g2.H) + 62;
        body += S.txt(40, yPie, 'The order of the factors DOES change the product of matrices.',
          { size: 17, weight: '600', anchor: 'start', fill: COL.gris });
        h += figura(body, Math.max(g2.x1 + 56, g1.x1 + 56), yPie + 56,
          'Comparison of A·B and B·A',
          conmutan ? 'In this case ' + K('A\\cdot B = B\\cdot A') + ', but that is the exception, not the rule.'
                   : 'In general ' + K('A\\cdot B \\ne B\\cdot A') + '.');

        h += KD('A\\cdot B=' + S.matTex(AB, { marca: dif }));
        h += KD('B\\cdot A=' + S.matTex(BA, { marca: dif }));

        if (!mismaDim) {
          h += parrafo(S.badge('they don\'t commute', 'no') + ' $A\\cdot B$ is ' + S.dimTxt(AB) +
            ' and $B\\cdot A$ is ' + S.dimTxt(BA) + '. With different dimensions, equality is ' +
            'impossible without even looking at a single number: remember that two equal matrices ' +
            'must, first of all, have the same dimension.');
        } else if (conmutan) {
          h += parrafo(S.badge('they commute', 'si') + ' These two particular matrices do commute. ' +
            'This happens in special cases: with the identity, with scalar matrices $kI$, with ' +
            'powers of the same matrix and with a few lucky pairs. That two matrices ' +
            'commute is a <strong>property of that particular pair</strong>, not a general rule.');
        } else {
          h += parrafo(S.badge('they don\'t commute', 'no') + ' They differ in ' + K(posTex(dif)) + '. ' +
            'Therefore, when operating with matrices, you can never change the order of a product: ' +
            '$(A+B)^2 = A^2 + AB + BA + B^2$, and <strong>not</strong> $A^2 + 2AB + B^2$.');
        }

        /* --- divisores de cero --- */
        h += titulillo('Are there zero divisors?');
        if (S.esNula(AB) && !S.esNula(A) && !S.esNula(B)) {
          h += parrafo(S.badge('yes: zero divisors', 'info') + ' $A\\cdot B = 0$ and yet ' +
            '$A \\ne 0$ and $B \\ne 0$. With real numbers this is impossible: if $x\\cdot y = 0$, one of ' +
            'the two has to be 0. With matrices, <strong>not so</strong>: there are “zero divisors”. ' +
            'Practical consequence: from $A\\cdot B = 0$ you cannot deduce that either of them is zero.');
          h += KD(S.matTex(A) + '\\cdot' + S.matTex(B) + '=' + S.matTex(AB));
        } else if (S.esNula(BA) && !S.esNula(A) && !S.esNula(B)) {
          h += parrafo(S.badge('yes: zero divisors', 'info') + ' $B\\cdot A = 0$ with $A \\ne 0$ and ' +
            '$B \\ne 0$: they are zero divisors in that order. Notice that $A\\cdot B$ is not the zero matrix, ' +
            'another sign that order matters.');
        } else {
          h += parrafo('In this pair the phenomenon does not appear: neither of the two products is the zero matrix ' +
            'with non-zero factors. Press the “Zero divisors” scenario to see it.');
        }

        /* --- propiedad cancelativa --- */
        var cTxt = String(v.C === undefined || v.C === null ? '' : v.C).trim();
        if (cTxt !== '') {
          h += titulillo('Can A be canceled? (cancellation law)');
          var C = leeMat(cTxt, 'matrix C');
          var ppAC = S.matProdPasos(A, C);
          if (!ppAC.compatible) {
            h += parrafo('To compare $A\\cdot B$ with $A\\cdot C$, $A\\cdot C$ must exist.');
            h += avisoProd(A, C);
          } else {
            var AC = ppAC.P;
            var igualProd = S.matIgual(AB, AC);
            var igualBC = (B.f === C.f && B.c === C.c) ? S.matIgual(B, C) : false;
            /* Los rótulos van por KaTeX (K), no como TeX crudo en texto. */
            var cmp = comparaMatrices(K('A \\cdot B'), AB, K('A \\cdot C'), AC);
            h += cmp.html;
            if (igualProd && !igualBC) {
              h += parrafo(S.badge('cancellation FAILS', 'no') + ' We have $A\\cdot B = A\\cdot C$ and ' +
                'yet $B \\ne C$. That is, <strong>$AB = AC$ does not imply $B = C$</strong>, even though ' +
                '$A$ is not the zero matrix. With numbers it would (just divide by $x\\ne0$), but ' +
                'matrices cannot be divided. Canceling is only allowed when $A$ has an inverse, and ' +
                'then you multiply by $A^{-1}$ on the left: $A^{-1}AB = A^{-1}AC$.');
              h += KD('A\\cdot B = A\\cdot C = ' + S.matTex(AB) + '\\quad\\text{and yet}\\quad B \\ne C');
            } else if (igualProd && igualBC) {
              h += parrafo(S.badge('not a counterexample', 'info') + ' Here $A\\cdot B = A\\cdot C$ ' +
                'because $B$ and $C$ are the same matrix: it proves nothing. Write a $C$ different from $B$ ' +
                'or press the "Cancellation fails" scenario.');
            } else {
              h += parrafo('In this case $A\\cdot B \\ne A\\cdot C$' + (igualBC ? '' : ' and $B \\ne C$') +
                ', so there is nothing to cancel. Press the “Cancellation fails” scenario to see ' +
                'the classic counterexample.');
            }
          }
        } else {
          h += titulillo('Can A be canceled? (cancellation law)');
          h += parrafo('Write a third matrix $C$ (or press the “Cancellation fails” scenario) to ' +
            'check whether $A\\cdot B = A\\cdot C$ can happen with $B \\ne C$. Preview: yes, it can.');
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · applet “potencia” · Potencias de una matriz
     ================================================================== */
  R.potencia = function (node) {
    S.shell(node, 'Powers of a matrix',
      'Write a <strong>square</strong> matrix by rows, separating the rows with “;”: for example ' +
      '<code>1 1; 0 1</code> or <code>0 -1; 1 0</code>. Fractions are also allowed (<code>1/2 0; 0 1/2</code>). ' +
      'Move the $n$ slider to see the table $A, A^2, A^3, \\dots, A^n$: the applet looks ' +
      'automatically for a <em>pattern</em> (periodicity, idempotency, nilpotency or a rule for $A^n$) and, if there is one, ' +
      'answers the question “what is $A^{100}$?” without calculating the hundred powers. Remember that ' +
      'by definition $A^0 = I$ and $A^{k+1} = A^k \\cdot A$.',
      [
        { id: 'A', type: 'textarea', label: 'Matrix A (square)', rows: 3, value: '1 1; 0 1', ancho: '240px' },
        { id: 'n', type: 'range', label: 'Exponent n', min: 1, max: 12, step: 1, value: 4 },
        chips([
          { txt: 'Periodic: A⁴ = I', tip: 'The 90° rotation matrix: its powers repeat every 4',
            set: { A: '0 -1; 1 0', n: 6 } },
          { txt: 'Periodic of order 3', tip: 'A cyclic permutation: A³ = I',
            set: { A: '0 1 0; 0 0 1; 1 0 0', n: 6 } },
          { txt: 'Idempotent: A² = A', tip: 'All its powers equal A',
            set: { A: '2 -1; 2 -1', n: 5 } },
          { txt: 'Nilpotent: A² = 0', tip: 'A is not zero, but A² is',
            set: { A: '0 1; 0 0', n: 4 } },
          { txt: 'Nilpotent of order 3', tip: 'A³ = 0 with A and A² not zero',
            set: { A: '0 1 2; 0 0 3; 0 0 0', n: 5 } },
          { txt: 'Visible pattern: Aⁿ', tip: 'Triangular with ones: the element above the diagonal is n',
            set: { A: '1 1; 0 1', n: 6 } },
          { txt: 'Diagonal', tip: 'The powers of a diagonal matrix are calculated element by element',
            set: { A: '2 0; 0 -3', n: 5 } },
          { txt: 'Identity', tip: 'All powers of I are I',
            set: { A: '1 0; 0 1', n: 4 } },
          { txt: 'No pattern', tip: 'The usual case: the powers grow without repeating',
            set: { A: '1 2; 3 4', n: 5 } }
        ])
      ],
      safe(function (v) {
        var A = leeMat(v.A, 'matrix A', 5);
        if (A.f !== A.c) {
          var hb = '<div class="mtxb-imposible">';
          hb += '<p class="mtxb-imposible-tit">This matrix has no powers</p>';
          hb += parrafo('The matrix you have written is <strong>' + S.dimTxt(A) + '</strong>, that is, ' +
            'rectangular. To calculate $A^2 = A\\cdot A$ we would have to multiply $A$ by itself, and that ' +
            'requires the number of <strong>columns</strong> of $A$ (' + A.c + ') to match its number of ' +
            '<strong>rows</strong> (' + A.f + '). Since ' + A.c + ' ≠ ' + A.f + ', the product $A\\cdot A$ ' +
            'does not exist.');
          hb += parrafo('<strong>What would fix it:</strong> a <strong>square</strong> matrix, with the same ' +
            'number of rows as columns: ' + A.f + '×' + A.f + ' or ' + A.c + '×' + A.c + '. ' +
            'Only square matrices have powers.');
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
        var body = S.txt(40, 46, 'The first powers of A: each one is the previous one multiplied by A',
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
        var pie = pp.nilpotente ? 'The matrix is nilpotent: from A' + expTxt(pp.indice) + ' on, everything is zero.'
          : pp.idempotente ? 'The matrix is idempotent: A² = A, and all powers are A.'
          : (pp.periodo !== null && pp.desde === 0) ? 'The powers repeat every ' + pp.periodo + ' steps: A' + expTxt(pp.periodo) + ' = I.'
          : (pp.periodo !== null) ? 'From A' + expTxt(pp.desde) + ' on, the powers repeat every ' + pp.periodo + ' steps.'
          : pp.diagonal ? 'Diagonal matrix: raise each diagonal entry.'
          : pp.lineal ? 'There is a linear rule: A\u207f = I + n \u00b7 (A \u2212 I).'
          : pp.lambda !== null ? 'A\u00b2 is a multiple of A: each power repeats that factor.'
          : 'Here the powers do not repeat: you have to look for a pattern in the numbers.';
        body += S.txt(40, ymax + 66, pie, { size: 19, weight: '700', anchor: 'start', fill: COL.morado });
        var W = Math.max(x + 10, 780), H = ymax + 110;

        var h = figura(body, W, H, 'Graph of the first powers of A',
          'Definition: ' + K('A^{0}=I') + ', ' + K('A^{k+1}=A^{k}\\cdot A') + '. ' +
          'Careful: squaring a matrix does ' + K('\\textbf{not}') + ' mean squaring each element.');

        /* --- tabla de potencias --- */
        h += titulillo('Table of powers up to ' + K('A^{' + n + '}'));
        var filas = [['A^0 = I', KD(S.matTex(I)), 'by definition']];
        filas = [[K('A^{0}'), KD(S.matTex(I)), 'by definition, identity']];
        pp.pot.forEach(function (p) {
          var nota = '';
          if (p.M.esNula()) nota = 'zero matrix';
          else if (p.M.igual(I)) nota = 'the identity appears again';
          else if (p.M.igual(A) && p.k > 1) nota = 'A appears again';
          filas.push([K('A^{' + p.k + '}'), KD(S.matTex(p.M)), nota]);
        });
        h += S.tabla(['power', 'value', 'note'], filas);

        /* --- patrón detectado --- */
        if (pp.patron) {
          h += '<div class="mtxb-patron"><p class="mtxb-imposible-tit">Pattern detected</p>' +
            parrafo(pp.patron) + '</div>';
        } else {
          h += parrafo(S.badge('no obvious pattern', 'info') + ' Up to $A^{' + n + '}$ no ' +
            'power repeats. That doesn\'t mean there is no rule: look at the numbers in each entry and look for a ' +
            'familiar sequence (multiples, powers of a number, $n$ itself…).');
        }

        /* --- la pregunta de examen: ¿cuánto vale A^100? --- */
        h += titulillo('The usual question: what is ' + K('A^{100}') + '?');
        if (pp.nilpotente) {
          h += parrafo('Since $A^{' + pp.indice + '} = 0$ and multiplying by the zero matrix again gives the ' +
            'zero matrix, every power from $A^{' + pp.indice + '}$ on is the zero matrix. In particular:');
          h += KD('A^{100} = ' + S.matTex(S.matNula(A.f, A.f)));
        } else if (pp.idempotente) {
          h += parrafo('As $A^2 = A$, multiplying by $A$ again gives $A$ once more, and so on ' +
            'indefinitely: $A^n = A$ for every $n \\ge 1$. Therefore:');
          h += KD('A^{100} = A = ' + S.matTex(A));
        } else if (pp.periodo !== null && pp.desde === 0) {
          var r100 = 100 % pp.periodo;
          var M100 = r100 === 0 ? I : S.matPot(A, r100);
          h += parrafo('Since $A^{' + pp.periodo + '} = I$, the powers repeat in cycles of ' +
            pp.periodo + '. It is enough to divide the exponent by ' + pp.periodo + ' and keep the ' +
            '<strong>remainder</strong>: $100 = ' + pp.periodo + '\\cdot' + Math.floor(100 / pp.periodo) +
            ' + ' + r100 + '$, so $A^{100} = \\left(A^{' + pp.periodo + '}\\right)^{' +
            Math.floor(100 / pp.periodo) + '}\\cdot A^{' + r100 + '} = I\\cdot A^{' + r100 + '}$.');
          h += KD('A^{100} = A^{' + r100 + '} = ' + S.matTex(M100));
        } else if (pp.periodo !== null) {
          var r2 = pp.desde + ((100 - pp.desde) % pp.periodo);
          var M2 = S.matPot(A, r2);
          h += parrafo('The powers repeat with period ' + pp.periodo + ' from $A^{' +
            pp.desde + '}$. Since $100 \\ge ' + pp.desde + '$, we can lower the exponent in steps of ' +
            pp.periodo + ' until we reach $A^{' + r2 + '}$:');
          h += KD('A^{100} = A^{' + r2 + '} = ' + S.matTex(M2));
        } else if (pp.diagonal) {
          h += parrafo('Since it is diagonal, just raise each diagonal entry:');
          h += KD('A^{100} = ' + S.diagPot(A, '100'));
        } else if (pp.lineal) {
          h += parrafo('Using the rule $A^n = I + n(A - I)$, just substitute $n = 100$:');
          h += KD('A^{100} = I + 100\\,(A - I) = ' + S.matTex(S.matSuma(I, S.matEscalar(pp.lineal, 100))));
        } else if (pp.lambda !== null) {
          h += parrafo('Using the rule $A^n = k^{n-1}A$, where $k$ is the factor, just substitute $n = 100$ (there is no need to compute the number):');
          h += KD('A^{100} = ' + S.conParentesis(pp.lambda) + '^{99}\\,' + S.matTex(A));
        } else {
          h += parrafo('This matrix shows no simple rule (no periodicity, no nilpotency, no formula ' +
            'for $A^n$), so there is no shortcut for $A^{100}$. When an exercise asks for $A^{100}$, the matrix ' +
            'does follow some rule: compute $A^2, A^3, A^4$, <strong>conjecture a formula for $A^n$</strong> ' +
            'and prove it by induction. Try the “Visible pattern”, “Periodic” or “Nilpotent” scenarios.');
        }

        /* --- avisos didácticos --- */
        h += parrafo(S.badge('Typical mistake', 'no') + ' $A^2$ is <strong>not</strong> “squaring each ' +
          'element”: it is the product $A\\cdot A$, with its row-by-column sums of products. Check it ' +
          'with the matrix <code>1 1; 0 1</code>: squared, it gives <code>1 2; 0 1</code>, not <code>1 1; 0 1</code>.');
        h += parrafo('One more important warning for the exam: since the product is not commutative, ' +
          '$(A\\cdot B)^2 \\ne A^2\\cdot B^2$ in general. It can only be expanded that way when $A$ and $B$ ' +
          'commute.');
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
     10 · applet “transforma” · La matriz como transformación del plano
     ================================================================== */
  var FIGURAS = {
    cuadrado: { nombre: 'unit square', pts: [[0, 0], [1, 0], [1, 1], [0, 1]] },
    triangulo: { nombre: 'triangle', pts: [[0, 0], [2, 0], [1, 2]] },
    casa: { nombre: 'house', pts: [[0, 0], [2, 0], [2, 1.5], [1, 2.5], [0, 1.5]] },
    efe: {
      nombre: 'letter F',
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
    S.shell(node, 'Matrices as transformations of the plane',
      'Move the four sliders: they are the elements of the matrix ' +
      '$A=\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}$, which transforms each point $(x,y)$ of the plane ' +
      'into the point $A\\cdot\\begin{pmatrix} x \\\\ y \\end{pmatrix}$. Choose the starting figure ' +
      '(unit square, triangle, house or letter F) and watch where the vectors $(1,0)$ and ' +
      '$(0,1)$ end up: <strong>they are exactly the two columns of $A$</strong>. If you also write a second ' +
      'matrix $B$ by rows (e.g. <code>0 -1; 1 0</code>), the applet applies first $A$ and then ' +
      '$B$, and checks that the result is the figure transformed by the product $B\\cdot A$: ' +
      'multiplying matrices is <em>composing</em> transformations. Leave $B$ empty if you don\'t need it.',
      [
        { id: 'a', type: 'range', label: 'a (row 1, column 1)', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'b', type: 'range', label: 'b (row 1, column 2)', min: -3, max: 3, step: 0.5, value: 0 },
        { id: 'c', type: 'range', label: 'c (row 2, column 1)', min: -3, max: 3, step: 0.5, value: 0 },
        { id: 'd', type: 'range', label: 'd (row 2, column 2)', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'fig', type: 'select', label: 'Figure', value: 'casa', options: [
          { value: 'cuadrado', label: 'Unit square' },
          { value: 'triangulo', label: 'Triangle' },
          { value: 'casa', label: 'House' },
          { value: 'efe', label: 'Letter F' }
        ] },
        { id: 'B', type: 'text', label: 'Matrix B to compose (optional)', value: '', place: '0 -1; 1 0', ancho: '210px' },
        chips([
          { txt: 'Identity', tip: 'It moves nothing: every point goes to itself',
            set: { a: 1, b: 0, c: 0, d: 1, fig: 'casa', B: '' } },
          { txt: '90° rotation', tip: 'The axes are swapped: (1,0) goes to (0,1)',
            set: { a: 0, b: -1, c: 1, d: 0, fig: 'casa', B: '' } },
          { txt: 'Reflection in the x-axis', tip: 'Negative determinant: the figure is reflected',
            set: { a: 1, b: 0, c: 0, d: -1, fig: 'efe', B: '' } },
          { txt: 'Dilation with ratio 2', tip: 'Everything doubles and the area is multiplied by 4',
            set: { a: 2, b: 0, c: 0, d: 2, fig: 'cuadrado', B: '' } },
          { txt: 'Shear', tip: 'Shears the figure without changing its area: determinant 1',
            set: { a: 1, b: 1.5, c: 0, d: 1, fig: 'cuadrado', B: '' } },
          { txt: 'Stretch along x, squash along y', tip: 'A different factor on each axis',
            set: { a: 2.5, b: 0, c: 0, d: 0.5, fig: 'casa', B: '' } },
          { txt: 'Singular matrix', tip: 'Determinant 0: the whole figure collapses onto a straight line',
            set: { a: 1, b: 2, c: 0.5, d: 1, fig: 'casa', B: '' } },
          { txt: 'Singular', tip: 'The two columns are proportional: the plane is flattened',
            set: { a: 2, b: 1, c: 2, d: 1, fig: 'efe', B: '' } },
          { txt: 'Composition: rotation, then dilation', tip: 'First A and then B; the total is B·A',
            set: { a: 0, b: -1, c: 1, d: 0, fig: 'casa', B: '2 0; 0 2' } },
          { txt: 'Composition: shear, then reflection', tip: 'Order matters: B·A is not A·B',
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
          B = leeMat(v.B, 'matrix B', 2);
          if (B.f !== 2 || B.c !== 2) {
            throw Error('To compose transformations of the plane, matrix B must be 2×2, and the one ' +
              'you have written is ' + S.dimTxt(B) + '. Write it like this: 0 -1; 1 0.');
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
          [COL.azul, 'original figure (' + F.nombre + ')'],
          [COL.rojo, 'figure transformed by A'],
          [COL.verde, 'image of e1 = (1, 0): first column of A'],
          [COL.naranja, 'image of e2 = (0, 1): second column of A']
        ];
        if (img2) leyendas.push([COL.morado, 'after B: the figure of B·A']);

        var fig = S.plano({
          W: 860, H: 620,
          xmin: Math.floor(x0 - mx), xmax: Math.ceil(x1 + mx),
          ymin: Math.floor(y0 - my), ymax: Math.ceil(y1 + my),
          segmentos: segs, puntos: puntos, leyenda: leyendas,
          titulo: 'The matrix A transforms the plane: each point (x, y) goes to A·(x, y)',
          label: 'Original figure and figure transformed by matrix A',
          cap: 'The columns of ' + K('A') + ' are the images of ' + K('(1,0)') + ' and ' + K('(0,1)') +
            '; the determinant ' + K('\\det(A)') + ' is the factor by which the area is multiplied.'
        });

        /* ---------- salida ---------- */
        var h = fig;
        h += KD('A = ' + S.matTex(A) + ',\\qquad \\det(A) = ' + FT(dA));

        h += titulillo('Where the basis vectors end up');
        h += S.tabla(['vector', 'it becomes', 'that is'], [
          [K('e_1 = (1,\\,0)'),
            K('A\\cdot' + S.matTex(S.matDe([[1], [0]])) + '=' + S.matTex(S.matDe([[A.a[0][0]], [A.a[1][0]]]))),
            'the <strong>first column</strong> of $A$'],
          [K('e_2 = (0,\\,1)'),
            K('A\\cdot' + S.matTex(S.matDe([[0], [1]])) + '=' + S.matTex(S.matDe([[A.a[0][1]], [A.a[1][1]]]))),
            'the <strong>second column</strong> of $A$']
        ]);
        h += parrafo('This is the idea behind all matrix multiplication: to know what ' +
          'a matrix does, it is enough to know what it does to the vectors $(1,0)$ and $(0,1)$, because any other ' +
          'point is a <em>linear combination</em> of those two.');

        /* --- el determinante como factor de área --- */
        var aO = Math.abs(areaPoli(orig)), aI = Math.abs(areaPoli(img));
        h += titulillo('The determinant and the area');
        if (cero(dA)) {
          h += parrafo(S.badge('singular matrix · det(A) = 0', 'no') + ' The two columns of $A$ are ' +
            '<strong>proportional</strong>, so the images of $(1,0)$ and of $(0,1)$ are aligned ' +
            'with the origin: the whole figure is flattened onto a <strong>line</strong> (or even onto a ' +
            'single point, if $A$ is the zero matrix). The area goes from ' + S.nc(aO, 3) + ' a 0.');
          h += parrafo('And this explains all at once why a singular matrix <strong>has no inverse</strong>: ' +
            'the transformation has lost information. Many different points of the plane end up at the same ' +
            'point of the line, and there is no matrix capable of undoing it. You will study it in detail in ' +
            'the inverse matrix section.');
        } else {
          h += parrafo('The area of the original figure is ' + S.nc(aO, 3) + ' and that of the transformed figure ' +
            'is ' + S.nc(aI, 3) + '. The quotient is ' + S.nc(aO === 0 ? 0 : aI / aO, 3) + ', which is exactly ' +
            '$|\\det(A)| = ' + S.kf(Math.abs(numF(dA)), 3) + '$: <strong>the absolute value of the determinant ' +
            'is the factor by which the areas are multiplied</strong>.');
          if (numF(dA) < 0) {
            h += parrafo(S.badge('negative determinant', 'info') + ' In addition, since $\\det(A) < 0$, the ' +
              'transformation <strong>reverses the orientation</strong>: it traces the figure backwards, as if ' +
              'you were looking at it in a mirror. You can see it very clearly with the letter F.');
          }
        }

        /* --- composición --- */
        if (BA) {
          h += titulillo('Composing transformations is multiplying matrices');
          h += parrafo('You have applied first $A$ and then $B$. Applying $B$ to what ' +
            '$A$ had already transformed is the same as applying the product matrix $B\\cdot A$ all at once (in that order: ' +
            'the one applied first goes on the <strong>right</strong>).');
          h += KD('B\\cdot A = ' + S.matTex(B) + '\\cdot' + S.matTex(A) + '=' + S.matTex(BA));
          var AB = S.matProd(A, B);
          var mismo = S.matIgual(AB, BA);
          h += parrafo('The other way round, applying $B$ first and then $A$, the matrix would be $A\\cdot B$:');
          h += KD('A\\cdot B = ' + S.matTex(AB));
          h += parrafo(mismo
            ? S.badge('here they match', 'si') + ' With these two particular matrices $A\\cdot B = B\\cdot A$, ' +
              'so it doesn’t matter what order they are applied in. It’s the exception, not the rule: try another ' +
              'scenario and you will see that the order changes the result.'
            : S.badge('the order matters', 'no') + ' $A\\cdot B \\ne B\\cdot A$: applying the rotation and then the ' +
              'reflection is not the same as applying the reflection and then the rotation. This is, geometrically, why ' +
              'matrix multiplication is not commutative.');
          h += parrafo('Check with determinants: $\\det(B\\cdot A) = \\det(B)\\cdot\\det(A) = ' +
            FT(S.det(B)) + '\\cdot' + FT(dA) + ' = ' + FT(S.det(BA)) + '$. The area factors are ' +
            'multiplied, just as the transformations are composed.');
        } else {
          h += parrafo('Write a matrix $B$ in the composition field (e.g. <code>0 -1; 1 0</code>) ' +
            'to see how two transformations are chained together and why that is exactly the product ' +
            '$B\\cdot A$.');
        }

        h += parrafo(S.badge('for the exam', 'info') + ' This interpretation gives three ideas that are ' +
          'worth being able to put into words: the columns of the matrix are the images of the basis vectors; ' +
          'multiplying matrices is composing transformations, and so order matters; and a matrix ' +
          'with zero determinant flattens the plane and cannot be undone.');
        return h;
      }));
  };

  /* ==================================================================
     Fin del módulo B
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
