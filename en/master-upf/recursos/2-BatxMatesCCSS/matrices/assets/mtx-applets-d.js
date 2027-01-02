/* =====================================================================
   mtx-applets-d.js · Módulo D del Tema 1 “Matrices”
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/matrices/assets/mtx-applets-d.js

   Cubre los apartados 1.14 a 1.17 del tema:

     1.14  Matriz inversa y sus propiedades.
     1.15  Método de Gauss-Jordan para el cálculo de la inversa.
     1.16  Ecuaciones matriciales.
     1.17  Práctica del tema (autoevaluación).

   ---------------------------------------------------------------------
   CLAVES REGISTRADAS (7)
   ---------------------------------------------------------------------
     inversaExiste       ¿Cuándo tiene inversa una matriz? Matriz
                         cuadrada editable: dimensión, determinante con
                         sus pasos, rango, veredicto REGULAR o SINGULAR
                         y la explicación razonada de por qué una matriz
                         singular no puede tener inversa (si existiera X
                         con AX = I, el rango de I sería menor que n).
                         Escenarios de matrices casi singulares, con
                         determinante 1 o −1, y de matrices cuya inversa
                         tiene elementos fraccionarios.
     inversaDef          La inversa POR DEFINICIÓN. Plantea A·X = I con
                         las incógnitas x, y, z, t de X (orden 2), separa
                         los DOS sistemas de ecuaciones (uno por cada
                         columna de la identidad), los resuelve por
                         Gauss-Jordan sobre la matriz ampliada, monta la
                         inversa columna a columna y comprueba también
                         X·A = I. Si la matriz es singular, enseña que
                         los sistemas son incompatibles.
     inversa2x2          Fórmula rápida del orden 2:
                         A^{-1} = 1/(ad − bc) · (d, −b; −c, a).
                         Identificación de a, b, c, d, determinante paso
                         a paso, matriz adjunta transpuesta, división por
                         el determinante y comprobación del producto por
                         los dos lados. Avisa de que la fórmula vale SOLO
                         para el orden 2.
     gaussJordan         Método de Gauss-Jordan sobre la matriz ampliada
                         (A | I), de orden 2, 3 o 4, con dos modos:
                         · automático: todos los pasos hasta (I | A⁻¹),
                           con la notación F_i -> F_i − k F_j y la línea
                           vertical separadora bien visible;
                         · manual: el alumno propone cada operación
                           elemental, el applet la valida, la aplica sobre
                           la matriz ampliada COMPLETA y le dice si se ha
                           acercado a la identidad.
                         En los dos modos detecta la matriz singular en
                         cuanto aparece una fila nula en el bloque
                         izquierdo y explica qué significa.
     ecuacionMatricial   Resolutor de ecuaciones matriciales de los cinco
                         tipos AX=B, XA=B, AX+B=C, XA+B=C y AXB=C (más el
                         caso extra AX=B+X). Razona explícitamente por qué
                         se multiplica por A⁻¹ por la izquierda o por la
                         derecha, avisa de que la división de matrices NO
                         existe y de que el producto no es conmutativo
                         (lo demuestra calculando A⁻¹B y BA⁻¹ con las
                         matrices del alumno) y termina comprobando la
                         solución sustituyéndola en la ecuación.
     despeja             Entrenador de despeje: cuestiones de opción
                         múltiple sobre el paso siguiente al despejar,
                         tomadas de M.pasoDespeje, con corrección
                         inmediata, explicación del error típico
                         cometido (dividir matrices, multiplicar por el
                         lado equivocado, olvidar el orden del producto)
                         y marcador acumulado.
     autoevaluacion      Generador aleatorio de cuestiones de TODO el
                         tema: dimensiones, tipos de matriz, transpuesta,
                         suma y resta, producto, potencias, rango,
                         inversa y ecuaciones matriciales. Semilla
                         reproducible, corrección inmediata, solución
                         paso a paso y marcador acumulado con figura.

   El applet `diagnostico` vive en el núcleo: aquí no se reprograma.

   ---------------------------------------------------------------------
   DEPENDENCIAS
   ---------------------------------------------------------------------
   Necesita, cargados antes:
     · el núcleo  mtx-applets.js      (window.MTX)
     · la capa    mtx-applets-alg.js  (álgebra matricial exacta)

   De la capa de álgebra se usan literalmente, sin reimplementar ni una
   sola cuenta:
     parseMat, matDe, matTxt, matTex, matIdentidad, matPegada, matAmpliada,
     matAleatoria, dimTex, dimTxt, matIgual, difIguales, clasifica,
     matProd, matSuma, matResta, matTrans, matPot, matEscalar, gauss,
     rango, rangoPasos, opElemental, det, detPasos, inversa, inversaPasos,
     inversa2x2, ecuMatricial, pasoDespeje, fracDe, fracTex.
   Del núcleo: shell, registry, K, KD, esc, texifica, expr, paso, tabla,
   badge, kvs, resultado, svgWrap, txt, line, rect, circle, COL y Frac.

   ---------------------------------------------------------------------
   CRITERIOS DIDÁCTICOS Y DE PRESENTACIÓN
   ---------------------------------------------------------------------
   1. Aritmética EXACTA con M.Frac (BigInt): la inversa de una matriz de
      determinante 2 sale con 1/2 y −3/2, nunca con 0,5 ni 0,3333.
   2. Matrices GRANDES: todas van en display dentro de .mtxd-caja, que
      fuerza celdas de fuente >= 20 px, y los rótulos van a 16 px en
      negrita. La matriz ampliada (A | I) se dibuja con matTex({aug:n}),
      que pone la línea vertical separadora.
   3. Dentro de un <svg> NO hay KaTeX: en los <text> solo se escribe
      texto llano (“det = −3”, “rg = 2”, “no tiene inversa”) con el signo
      menos tipográfico U+2212. Las fórmulas bonitas van fuera, en el pie
      de la figura.
   4. Convención española: coma decimal en los textos y {,} dentro de
      KaTeX.
   5. Ninguna entrada mala rompe la página: todo el cómputo va envuelto en
      safe(), que convierte cualquier Error en un aviso explicativo dentro
      del applet, con un ejemplo copiable de entrada correcta.
   6. El título lo pone M.shell como “Applet · <titulo>”: los applets NO
      se numeran.

   Clases CSS propias: prefijo `mtxd-`, añadidas al final de
   mtx-applets.css sin tocar ninguna regla anterior.
   ===================================================================== */
(function () {
  'use strict';

  var M = window.MTX;
  if (!M) {
    if (window.console && console.error) {
      console.error('[matrices] mtx-applets-d.js needs mtx-applets.js to be loaded first.');
    }
    return;
  }

  var R = M.registry;
  var K = M.K, KD = M.KD, COL = M.COL;
  var Frac = M.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Acceso perezoso a la capa de álgebra: si falta, el aviso es claro. */
  function alg() {
    if (!M.parseMat || !M.inversaPasos || !M.ecuMatricial) {
      throw Error('The matrix algebra layer (mtx-applets-alg.js) has not been loaded. ' +
        'Reload the page; if the message keeps appearing, tell your teacher.');
    }
    return M;
  }

  function FR(v) { return alg().fracDe(v); }
  function FT(f) { return alg().fracTex(f, true); }
  /* F_i -> F_i + k F_j:  « + 3 », « - \frac{1}{2} » o « + » si k = 1 */
  function sumaCoef(s) {
    var neg = s.charAt(0) === '-' || s.charAt(0) === '\u2212';
    var abs = neg ? s.slice(1) : s;
    return (neg ? ' - ' : ' + ') + (abs === '1' ? '' : abs);
  }
  /* p·u + q·w sin unos ni ceros sobrantes: « 2x + z », « -y », « 0 » */
  function comb2(p, u, q, w) {
    function termino(f, v, primero) {
      if (cero(f)) return '';
      var neg = f.n < 0n, ab = neg ? f.opuesto() : f;
      var cuerpo = (ab.n === 1n && ab.d === 1n) ? v : FT(ab) + v;
      if (primero) return (neg ? '-' : '') + cuerpo;
      return (neg ? ' - ' : ' + ') + cuerpo;
    }
    var s = termino(p, u, true);
    s += termino(q, w, s === '');
    return s || '0';
  }
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function cero(f) { return f.n === 0n; }
  function igF(a, b) { return a.cmp(b) === 0; }
  function numF(f) { return Number(f.n) / Number(f.d); }

  /* Fracción exacta en TEXTO LLANO para los rótulos de los SVG:
     “8/5”, “−3/5”, “2”. Signo menos tipográfico U+2212. */
  function fracTxt(f) {
    var n = String(f.n), d = String(f.d), neg = false;
    if (n.charAt(0) === '-') { n = n.slice(1); neg = !neg; }
    if (d.charAt(0) === '-') { d = d.slice(1); neg = !neg; }
    return (neg ? '\u2212' : '') + n + (d === '1' ? '' : '/' + d);
  }
  /* Entero o número corriente en texto llano, con menos tipográfico. */
  function numTxt(x) { return M.etq(x, 3); }

  /* Botones de escenario a partir de una lista { txt, tip, set, extra }. */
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

  /* Envoltorio: cualquier error se convierte en un aviso amable dentro
     del applet, nunca en un error que rompa la página. */
  function safe(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        return (h === undefined || h === null || h === '')
          ? '<div class=\"mx-bad mtxd-err\">There is nothing to show yet: check the data you have entered. ' +
            (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not do the calculation with this data.';
        return '<div class="mx-bad mtxd-err">' + M.esc(m) +
          (ayuda ? '<br>' + ayuda : '') + '</div>';
      }
    };
  }

  /* Piezas de salida estándar del módulo. */
  function caja(label, tex) {
    return '<div class="mtxd-caja">' + M.expr(label, tex) + '</div>';
  }
  function parrafo(html) { return '<p class="mtxd-txt">' + html + '</p>'; }
  function titulo(t) { return '<h5 class="mtxd-h">' + t + '</h5>'; }
  function aviso(html) { return '<p class="mtxd-aviso">' + html + '</p>'; }
  function pista(html) { return '<p class="mtxd-pista"><b>Hint:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="ap-ok mtxd-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="ap-ko mtxd-mal">' + html + '</p>'; }
  function op(tex) { return '<div class="mtxd-op">' + KD(tex) + '</div>'; }

  var EJEMPLO = 'Write the matrix by rows: <code>2 1; 1 1</code> (or one row per line). ' +
    'You can use fractions: <code>1/2 3; 0 -2</code>.';

  /* ------------------------------------------------------------------
     Lectura de matrices con límites de tamaño y avisos didácticos.
     ------------------------------------------------------------------ */
  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'the matrix';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Write ' + etiqueta + ' by rows, separating the elements with spaces and the ' +
        'rows with \";\" or with a line break. For example: 2 1; 1 1. Fractions are also valid: 1/2 3; 0 -2.');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('This applet works with a maximum of ' + maxF + ' rows and you have written ' + A.f +
        '. Remove a row so that the matrix looks large and readable on screen.');
    }
    if (maxC && A.c > maxC) {
      throw Error('This applet works with a maximum of ' + maxC + ' columns and you have written ' + A.c +
        '. Remove a column so that the matrix looks good.');
    }
    return A;
  }

  /* Lee una matriz y EXIGE que sea cuadrada, con explicación si no lo es. */
  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 4, maxN || 4);
    if (A.f !== A.c) {
      throw Error('Only SQUARE matrices can have an inverse, and ' + etiqueta + ' is ' +
        A.f + '×' + A.c + '. The inverse must satisfy A·A⁻¹ = A⁻¹·A = I, and for both ' +
        'products to exist and give the same identity matrix, there must be as many rows as columns. ' +
        'Try 2 1; 1 1.');
    }
    return A;
  }

  /* Lee una matriz de orden exactamente n. */
  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, 4);
    if (A.f !== n) {
      throw Error('This applet needs ' + etiqueta + ' of order ' + n + ' and you have written one of order ' +
        A.f + '. Write ' + n + ' rows with ' + n + ' elements each, e.g. 2 1; 1 1.');
    }
    return A;
  }

  /* Nombre de un elemento de la matriz en TeX. */
  function aTex(i, j, letra) { return (letra || 'a') + '_{' + (i + 1) + (j + 1) + '}'; }

  /* ¿Tiene el bloque izquierdo (n primeras columnas) alguna fila nula? */
  function filaNulaIzq(Mt, n) {
    var i, j;
    for (i = 0; i < Mt.f; i++) {
      var todo = true;
      for (j = 0; j < n; j++) if (!cero(Mt.a[i][j])) { todo = false; break; }
      if (todo) return i;
    }
    return -1;
  }

  /* Distancia a la identidad del bloque izquierdo: cuántos elementos
     hay que arreglar todavía. Sirve para juzgar el modo manual. */
  function lejosDeI(Mt, n) {
    var d = 0, i, j;
    for (i = 0; i < Mt.f; i++) {
      for (j = 0; j < n; j++) {
        var esperado = (i === j) ? 1 : 0;
        if (!igF(Mt.a[i][j], new Frac(esperado))) d++;
      }
    }
    return d;
  }
  function bloque(Mt, desde, hasta) {
    var a = [], i, j;
    for (i = 0; i < Mt.f; i++) {
      var fila = [];
      for (j = desde; j < hasta; j++) fila.push(Mt.a[i][j]);
      a.push(fila);
    }
    return new (alg().Mat)(a);
  }

  /* ==================================================================
     1 · figuras (SVG con rótulos en TEXTO LLANO, nunca LaTeX)
     ================================================================== */

  /* Veredicto regular / singular, con los datos de la matriz debajo. */
  function figVeredicto(info) {
    var W = 900, H = 470, b = '';
    var regular = !!info.regular;
    b += M.rect(0, 0, W, H, '#ffffff', '#e3e9ef', { r: 10 });
    b += M.txt(W / 2, 52, 'When a square matrix has an inverse', { size: 24, weight: '700', fill: COL.azulOsc });

    var cajas = [
      {
        x: 60, tit: 'REGULAR MATRIX', activa: regular, col: COL.verde,
        l1: 'det different from 0', l2: 'rank = order', l3: 'It has an inverse'
      },
      {
        x: 480, tit: 'SINGULAR MATRIX', activa: !regular, col: COL.rojo,
        l1: 'det = 0', l2: 'less than the order', l3: 'It has no inverse'
      }
    ];
    cajas.forEach(function (c) {
      b += M.rect(c.x, 92, 360, 210, c.activa ? (c.col === COL.verde ? '#eef8ef' : '#fdecea') : '#f7f9fb',
        c.activa ? c.col : '#cfd8dc', { r: 12, sw: c.activa ? 4 : 2 });
      b += M.txt(c.x + 180, 132, c.tit, { size: 22, weight: '700', fill: c.activa ? c.col : COL.gris });
      b += M.txt(c.x + 180, 182, c.l1, { size: 20, weight: '600', fill: COL.texto });
      b += M.txt(c.x + 180, 227, c.l2, { size: 20, weight: '600', fill: COL.texto });
      b += M.txt(c.x + 180, 275, c.l3, { size: 21, weight: '700', fill: c.activa ? c.col : COL.gris });
    });

    b += M.txt(W / 2, 356, info.ordenTxt || ('Your matrix is of order ' + info.orden), { size: 21, weight: '700', fill: COL.azulOsc });
    b += M.txt(W / 2, 398, 'determinant = ' + info.detTxt + '   and   rank = ' + info.rango,
      { size: 21, weight: '700', fill: regular ? COL.verde : COL.rojo });
    b += M.txt(W / 2, 440, regular ? 'conclusion: it is regular and has an inverse'
      : 'conclusion: it is singular and has no inverse',
      { size: 20, weight: '600', fill: regular ? COL.verde : COL.rojo });
    return M.svgWrap(b, W, H, 'Verdict: regular or singular matrix',
      'There is a single criterion: ' + K('\\det(A) \\ne 0 \\iff \\operatorname{rank}(A) = n \\iff \\text{there exists } A^{-1}') + '.');
  }

  /* Barra de avance del método de Gauss-Jordan. */
  function figAvance(hechas, faltan, listo, singular) {
    var W = 900, H = 300, b = '';
    var total = Math.max(1, hechas + faltan);
    var frac = Math.min(1, hechas / total);
    b += M.rect(0, 0, W, H, '#ffffff', '#e3e9ef', { r: 10 });
    b += M.txt(W / 2, 50, 'The augmented matrix on its way to the identity',
      { size: 23, weight: '700', fill: COL.azulOsc });
    b += M.rect(70, 96, 760, 54, '#eef4fc', '#b3c7e6', { r: 10, sw: 2 });
    b += M.rect(70, 96, Math.max(6, 760 * frac), 54,
      singular ? '#ef9a9a' : (listo ? '#a5d6a7' : '#90caf9'),
      singular ? COL.rojo : (listo ? COL.verde : COL.azul), { r: 10, sw: 2 });
    b += M.txt(70, 190, 'left: matrix A', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
    b += M.txt(830, 190, 'right: identity I', { size: 19, weight: '700', fill: COL.texto, anchor: 'end' });
    b += M.txt(W / 2, 240, singular
      ? 'a row of zeros has appeared: the matrix is singular'
      : (listo ? 'the identity has already been reached: the inverse is on the right'
        : 'entries of the left block still to be placed: ' + faltan),
      { size: 21, weight: '700', fill: singular ? COL.rojo : (listo ? COL.verde : COL.azul) });
    b += M.txt(W / 2, 278, 'operations applied: ' + hechas, { size: 19, weight: '600', fill: COL.gris });
    return M.svgWrap(b, W, H, 'The Gauss-Jordan method',
      'The goal is to transform ' + K('(A \\mid I)') + ' into ' + K('(I \\mid A^{-1})') +
      ' using only elementary row operations.');
  }

  /* Marcador de aciertos y fallos. */
  function figMarcador(aciertos, fallos) {
    var W = 900, H = 400, b = '';
    var total = Math.max(1, aciertos + fallos);
    var base = 300, alto = 170;
    b += M.rect(0, 0, W, H, '#ffffff', '#e3e9ef', { r: 10 });
    b += M.txt(W / 2, 48, 'Self-assessment score', { size: 23, weight: '700', fill: COL.azulOsc });
    var barras = [
      { x: 200, v: aciertos, col: COL.verde, fondo: '#e8f5e9', et: 'correct' },
      { x: 560, v: fallos, col: COL.rojo, fondo: '#fdecea', et: 'wrong' }
    ];
    barras.forEach(function (br) {
      var h = Math.max(8, alto * br.v / total);
      b += M.rect(br.x, base - h, 150, h, br.fondo, br.col, { r: 8, sw: 3 });
      b += M.txt(br.x + 75, base - h - 18, String(br.v), { size: 24, weight: '700', fill: br.col });
      b += M.txt(br.x + 75, base + 36, br.et, { size: 20, weight: '700', fill: COL.texto });
    });
    b += M.txt(W / 2, base + 84, 'answered: ' + (aciertos + fallos) +
      '   ·   percentage correct: ' + Math.round(100 * aciertos / total) + ' %',
      { size: 20, weight: '600', fill: COL.gris });
    return M.svgWrap(b, W, H, 'Score of right and wrong answers',
      'The score keeps only one answer per question: the first one you check.');
  }

  /* ==================================================================
     2 · Tema 1.14 · ¿cuándo tiene inversa una matriz?
     ================================================================== */
  R.inversaExiste = function (node) {
    return M.shell(node, 'When does a matrix have an inverse?',
      'Write a <b>square</b> matrix by rows: <code>2 1; 1 1</code> (or one row per line). ' +
      'You can use fractions: <code>1/2 3; 0 -2</code> and decimals: <code>0.5 1; 2 3</code>. ' +
      'The applet calculates the <b>determinant</b> showing the steps and the <b>rank</b>, and gives the verdict: ' +
      '<b>regular</b> matrix (it has an inverse) or <b>singular</b> (it does not). Try the scenarios with ' +
      '<i>almost singular</i> matrices: changing a single number is enough to make the determinant zero.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '2 1\n1 1', ancho: '16rem'
        },
        {
          id: 'verInv', label: 'Show the inverse if it exists', type: 'check', value: true, ancho: '13rem'
        },
        chips([
          { txt: 'Simple regular · det = 1', tip: 'integer inverse', set: { A: '2 1\n1 1' } },
          { txt: 'Inverse with fractions · det = 2', tip: '1/2 and −3/2 appear', set: { A: '4 6\n1 2' } },
          { txt: 'Almost singular · det = −1', tip: 'about to lose the inverse', set: { A: '1 2\n3 5' } },
          { txt: 'Singular · proportional rows', tip: 'F₂ = 2F₁, det = 0', set: { A: '1 2\n2 4' } },
          { txt: 'Singular 3×3 · F₃ = F₁ + F₂', tip: 'rank 2 in a matrix of order 3', set: { A: '1 2 3\n2 1 0\n3 3 3' } },
          { txt: 'Regular 3×3', tip: 'det different from 0', set: { A: '1 2 3\n0 1 4\n5 6 0' } },
          { txt: 'Identity of order 3', tip: 'it is its own inverse', set: { A: '1 0 0\n0 1 0\n0 0 1' } },
          { txt: 'Triangular with a 0 on the diagonal', tip: 'det = 0 although it looks harmless', set: { A: '2 5 1\n0 0 7\n0 0 3' } },
          { txt: 'Zero matrix', tip: 'the extreme case', set: { A: '0 0\n0 0' } },
          { txt: 'Non-square (warning)', tip: 'a 2×3 matrix cannot have an inverse', set: { A: '1 2 3\n4 5 6' } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'matrix A', 4, 4);
        if (A.f !== A.c) {
          /* No es un error del alumno: es un caso que conviene explicar. */
          return caja('Matrix A, of size ' + alg().dimTxt(A), alg().matTex(A)) +
            mal('<b>This matrix cannot have an inverse: it is not square.</b>') +
            parrafo('The inverse is defined by the condition ' + K('A\\cdot A^{-1} = A^{-1}\\cdot A = I') +
              '. If ' + K('A') + ' is ' + alg().dimTxt(A) + ', then for the product ' +
              K('A\\cdot X') + ' to exist, the matrix ' + K('X') + ' would have to be ' + A.c + '×' + A.f +
              ', and then ' + K('A\\cdot X') + ' would be of order ' + A.f + ' while ' +
              K('X\\cdot A') + ' would be of order ' + A.c + ': <b>two identity matrices of different sizes</b>. ' +
              'That is why the inverse is only defined for <b>square</b> matrices.') +
            pista('Remove a column or add a row and try again, for example with ' +
              '<code>2 1; 1 1</code>.') +
            figVeredicto({
            regular: false, orden: A.f, rango: alg().rango(A), detTxt: 'does not exist',
            ordenTxt: 'Your matrix is ' + A.f + ' by ' + A.c + ', not square'
          });
        }
        var n = A.f;
        var C = alg().clasifica(A);
        var D = alg().det(A);
        var DP = alg().detPasos(A);
        var r = C.rango;
        var regular = !cero(D);

        var h = caja('Matrix A, square, of order ' + n, alg().matTex(A));

        h += titulo('Step 1 · the determinant');
        h += parrafo('The determinant is the number that decides everything. For order 2 it is ' +
          K('ad - bc') + '; for order 3 we use Sarrus\' rule; for higher orders, the ' +
          'expansion along a row.');
        h += caja('Calculation of the determinant', DP.tex);
        h += M.resultado(K('\\det(A) = ' + FT(D)), 'determinant of the matrix');

        h += titulo('Step 2 · the rank');
        var RP = alg().rangoPasos(A);
        h += parrafo('Row-reducing by Gauss leaves ' + K(String(RP.rango)) + (RP.rango === 1 ? ' non-zero row, ' : ' non-zero rows, ') +
          'so ' + K('\\operatorname{rank}(A) = ' + r) + '. The rank of a matrix of order ' + n +
          ' can never exceed ' + K(String(n)) + '.');
        h += caja('Row echelon form, with the pivots marked',
          alg().matTex(RP.fin, { marca: RP.pivotes }));

        h += titulo('Step 3 · the verdict');
        h += M.tabla(['Criterion', 'Value', 'Reading'], [
          [K('\\det(A)'), K(FT(D)), regular ? 'non-zero' : 'equal to zero'],
          [K('\\operatorname{rank}(A)'), K(String(r)), r === n ? 'maximum: ' + K(String(n)) : 'less than ' + K(String(n))],
          ['Rows', r === n ? 'independent' : 'dependent',
            r === n ? 'none is redundant' : 'some are linear combinations of the others'],
          ['Type', regular ? M.badge('regular', 'si') : M.badge('singular', 'no'),
            regular ? 'has an inverse' : 'has no inverse']
        ]);

        h += figVeredicto({
          regular: regular, orden: n, rango: r,
          detTxt: fracTxt(D)
        });

        if (regular) {
          h += bien('The matrix is <b>regular</b>: its determinant is not zero and its rank is maximum, ' +
            'so there is exactly one matrix ' + K('A^{-1}') + ' satisfying ' +
            K('A\\cdot A^{-1} = A^{-1}\\cdot A = I') + '.');
          var inv = alg().inversa(A);
          if (v.verInv && inv.existe) {
            h += caja('The inverse, calculated by Gauss-Jordan', alg().matTex(inv.inv));
            h += caja('Check', 'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(A, inv.inv)) +
              ' = I \\quad \\checkmark');
            h += parrafo('Notice whether fractions have appeared: that happens whenever the determinant ' +
              'is not ' + K('\\pm 1') + ', because in the end you have to divide by it.');
          } else if (!v.verInv) {
            h += aviso('Tick the box <b>Show the inverse if it exists</b> to see the matrix ' +
              K('A^{-1}') + ' and the product check.');
          }
        } else {
          h += mal('The matrix is <b>singular</b>: ' + K('\\det(A) = 0') + ' and ' +
            K('\\operatorname{rank}(A) = ' + r + ' < ' + n) + ', so it <b>has no inverse</b>.');
          h += titulo('Why can\'t a singular matrix have an inverse?');
          h += M.paso(1, 'Suppose there were a matrix ' + K('X') + ' with ' + K('A\\cdot X = I') + '.');
          h += M.paso(2, 'The rank of a product never exceeds the rank of each factor: ' +
            KD('\\operatorname{rank}(A\\cdot X) \\le \\operatorname{rank}(A) = ' + r));
          h += M.paso(3, 'But ' + K('\\operatorname{rank}(I) = ' + n) + ', because the identity has ' +
            n + ' pivots, we would have ' + K(n + ' \\le ' + r) + ', which is false.', 'ap-paso-clave');
          h += M.paso(4, 'Contradiction: that ' + K('X') + ' does not exist. A matrix with ' +
            'dependent rows “loses information”, and that loss cannot be undone by multiplying.', 'ap-paso-clave');
          h += parrafo('In other words: after row reduction a row of zeros appears, and no elementary ' +
            'operation can turn a row of zeros into a row of the identity.');
        }

        h += M.kvs([
          'order = <b>' + n + '</b>',
          'det(A) = <b>' + fracTxt(D) + '</b>',
          'rank(A) = <b>' + r + '</b>',
          'type = <b>' + (regular ? 'regular' : 'singular') + '</b>',
          'trace = <b>' + fracTxt(C.traza) + '</b>'
        ]);
        h += parrafo('<b>For the exam.</b> The answer is always justified in the same way: calculate ' +
          K('\\det(A)') + '; if it is not zero, state that the matrix is regular and <i>therefore</i> ' +
          'has an inverse; if it is zero, state that it is singular and <i>for that reason</i> it has none. In ' +
          'matrices with a parameter, the values that make the determinant zero are precisely those for ' +
          'which the inverse does not exist.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     3 · Tema 1.14 · la inversa por definición
     ================================================================== */
  R.inversaDef = function (node) {
    return M.shell(node, 'The inverse by definition',
      'The definition says that ' + K('A^{-1}') + ' is the matrix ' + K('X') + ' satisfying ' +
      K('A\\cdot X = I') + '. Here that equality is set up with the unknowns ' +
      K('x,\\, y,\\, z,\\, t') + ' of ' + K('X') + ' and the two resulting systems are solved, one for ' +
      'each column of the identity. Write a matrix <b>of order 2</b> by rows: <code>2 1; 1 1</code> ' +
      '(or one row per line). You can use fractions: <code>1/2 3; 0 -2</code>.',
      [
        {
          id: 'A', label: 'Matrix A (order 2)', type: 'textarea', rows: 3,
          value: '2 1\n1 1', ancho: '15rem'
        },
        {
          id: 'ver', label: 'Also show the check X·A = I', type: 'check', value: true, ancho: '15rem'
        },
        chips([
          { txt: 'Integer inverse · det = 1', tip: 'everything comes out in whole numbers', set: { A: '2 1\n1 1' } },
          { txt: 'Inverse with fractions · det = 2', tip: '1/2 and −3/2 appear', set: { A: '4 6\n1 2' } },
          { txt: 'With a zero entry', tip: 'a system already in echelon form', set: { A: '3 0\n2 1' } },
          { txt: 'With negative numbers', tip: 'watch the signs', set: { A: '-1 2\n3 -4' } },
          { txt: 'Fractional entries', tip: 'the starting matrix already has fractions', set: { A: '1/2 3\n0 -2' } },
          { txt: 'Singular · inconsistent systems', tip: 'F₂ = 2F₁, there is no inverse', set: { A: '1 2\n2 4' } },
          { txt: 'Identity', tip: 'it is its own inverse', set: { A: '1 0\n0 1' } },
          { txt: 'Matrix of order 3 (warning)', tip: 'there would be nine unknowns', set: { A: '1 2 3\n0 1 4\n5 6 0' } }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'matrix A', 4);
        var n = A.f;
        var h = caja('Matrix A', alg().matTex(A));

        if (n !== 2) {
          h += aviso('This applet sets up the definition with the unknowns written one by one, and for ' +
            'that, order 2 is the convenient size: it gives <b>4 unknowns</b> and <b>2 systems</b>. Your matrix ' +
            'is of order ' + n + ', so there would be ' + (n * n) + ' unknowns and ' + n + ' systems of ' + n +
            ' equations each. That is exactly what the <b>Gauss-Jordan</b> method does, which ' +
            'solves all ' + n + ' systems at once on the augmented matrix ' + K('(A\\mid I)') + '.');
          var iv = alg().inversa(A);
          if (iv.existe) {
            h += caja('Result by Gauss-Jordan (use the method applet)', alg().matTex(iv.inv));
          } else {
            h += mal('In addition, this matrix is singular: ' + M.texifica(iv.motivo));
          }
          h += parrafo('Write a matrix of order 2, for example <code>2 1; 1 1</code>, to see the ' +
            'complete setup with ' + K('x,\\,y,\\,z,\\,t') + '.');
          return h;
        }

        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var D = alg().det(A);

        h += titulo('Step 1 · we write the unknown');
        h += parrafo('We are looking for a matrix ' + K('X') + ' of the same order (otherwise the product ' +
          K('A\\cdot X') + ' would not be a square matrix of order 2). We name its four ' +
          'elements:');
        h += caja('The unknown', 'X = \\left(\\begin{array}{cc} x & y \\\\ z & t \\end{array}\\right)');
        h += caja('The condition of the definition',
          'A\\cdot X = ' + alg().matTex(A) + '\\left(\\begin{array}{cc} x & y \\\\ z & t \\end{array}\\right) = ' +
          '\\left(\\begin{array}{cc} 1 & 0 \\\\ 0 & 1 \\end{array}\\right)');

        h += titulo('Step 2 · we multiply and compare entry by entry');
        h += caja('The product, not yet computed',
          'A\\cdot X = \\left(\\begin{array}{cc} ' +
          comb2(a, 'x', b, 'z') + ' & ' + comb2(a, 'y', b, 't') + ' \\\\ ' +
          comb2(c, 'x', d, 'z') + ' & ' + comb2(c, 'y', d, 't') + ' \\end{array}\\right)');
        h += parrafo('Two matrices are equal when they are equal element by element. The four equalities ' +
          'split naturally into <b>two independent systems</b>: one with the unknowns of the first ' +
          'column of ' + K('X') + ' and another with those of the second. And it is no coincidence: each column of ' +
          K('X') + ' is paired with a column of the identity.');

        var sist = [
          {
            nom: 'First system (first column of X)', inc: ['x', 'z'], ind: [1, 0],
            tex: '\\begin{cases} ' + comb2(a, 'x', b, 'z') + ' = 1 \\\\ ' +
              comb2(c, 'x', d, 'z') + ' = 0 \\end{cases}'
          },
          {
            nom: 'Second system (second column of X)', inc: ['y', 't'], ind: [0, 1],
            tex: '\\begin{cases} ' + comb2(a, 'y', b, 't') + ' = 0 \\\\ ' +
              comb2(c, 'y', d, 't') + ' = 1 \\end{cases}'
          }
        ];

        var sols = [], incompatible = false;
        sist.forEach(function (S, q) {
          h += titulo('Step ' + (3 + q) + ' · ' + S.nom);
          h += caja(S.nom, S.tex);
          var amp = alg().matAmpliada(A, S.ind.map(function (u) { return new Frac(u); }));
          var G = alg().gauss(amp, { aug: 1, jordan: true });
          h += parrafo('We solve it by Gauss-Jordan on the augmented matrix of the system. The vertical line ' +
            'separates the coefficients from the constant terms.');
          G.pasos.forEach(function (p, idx) {
            h += M.paso(String(idx),
              '<p>' + M.texifica(p.desc || '') + '</p>' +
              (p.op ? op(p.op) : '') +
              '<div class="mtxd-caja">' + KD(alg().matTex(p.M, { aug: 1 })) + '</div>',
              idx === 0 ? 'mtxd-paso0' : '');
          });
          if (G.rango < 2) {
            incompatible = true;
            h += mal('This system <b>has no unique solution</b>: after row reduction there is a row of ' +
              'zeros in the coefficient part. The matrix ' + K('A') + ' is singular and the ' +
              'unknowns ' + K(S.inc[0]) + ' and ' + K(S.inc[1]) + ' cannot be determined.');
            sols.push(null);
          } else {
            var s0 = G.fin.a[0][2], s1 = G.fin.a[1][2];
            h += bien('Solution: ' + K(S.inc[0] + ' = ' + FT(s0)) + ' and ' + K(S.inc[1] + ' = ' + FT(s1)) + '.');
            sols.push([s0, s1]);
          }
        });

        if (incompatible || cero(D)) {
          h += titulo('Conclusion');
          h += mal('The matrix is <b>singular</b> (' + K('\\det(A) = ' + FT(D)) + '), so the equation ' +
            K('A\\cdot X = I') + ' <b>has no solution</b>: there is no inverse. Check that the two ' +
            'rows of ' + K('A') + ' are proportional: the second provides no new information, and that is why ' +
            'the systems are left short of information.');
          h += parrafo('This teaches something important: the inverse is not a calculation that sometimes goes wrong, ' +
            'but the solution of a matrix equation that sometimes <b>does not exist</b>.');
          return h;
        }

        var X = alg().matDe([[sols[0][0], sols[1][0]], [sols[0][1], sols[1][1]]]);
        h += titulo('Step 5 · we assemble the matrix X');
        h += parrafo('Each system gives one <b>column</b> of ' + K('X') + ': the first gives ' +
          K('x') + ' and ' + K('z') + ' (first column) and the second ' + K('y') + ' and ' + K('t') +
          ' (second column).');
        h += caja('The inverse obtained from the definition', 'A^{-1} = X = ' + alg().matTex(X));

        h += titulo('Step 6 · check on both sides');
        h += caja('On the left', 'A\\cdot X = ' + alg().matTex(A) + alg().matTex(X) + ' = ' +
          alg().matTex(alg().matProd(A, X)) + ' \\quad \\checkmark');
        if (v.ver) {
          h += caja('On the right', 'X\\cdot A = ' + alg().matTex(X) + alg().matTex(A) + ' = ' +
            alg().matTex(alg().matProd(X, A)) + ' \\quad \\checkmark');
          h += parrafo('We have imposed only ' + K('A\\cdot X = I') + ' and we get, for free, ' +
            K('X\\cdot A = I') + '. In square matrices this always happens, even though the product is not ' +
            'commutative in general: the inverse commutes with its matrix.');
        } else {
          h += aviso('Tick the box to also see the check ' + K('X\\cdot A = I') +
            ', which is not obvious because matrix multiplication is not commutative.');
        }
        h += M.kvs([
          'det(A) = <b>' + fracTxt(D) + '</b>',
          'x = <b>' + fracTxt(X.a[0][0]) + '</b>',
          'y = <b>' + fracTxt(X.a[0][1]) + '</b>',
          'z = <b>' + fracTxt(X.a[1][0]) + '</b>',
          't = <b>' + fracTxt(X.a[1][1]) + '</b>'
        ]);
        h += parrafo('This method is correct but slow: for order 3 we would have to solve ' +
          '<b>three</b> systems of three equations. That is why Gauss-Jordan is used, which solves them ' +
          'all at once on ' + K('(A\\mid I)') + '.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     4 · Tema 1.14 · fórmula rápida de la inversa de orden 2
     ================================================================== */
  R.inversa2x2 = function (node) {
    return M.shell(node, 'Quick formula for the inverse of order 2',
      'For order 2, and <b>only</b> for order 2, there is a formula worth memorizing: ' +
      'swap the elements of the main diagonal, change the sign of those on the secondary one, and ' +
      'divide everything by the determinant. Write the matrix by rows: <code>2 1; 1 1</code> ' +
      '(or one row per line). You can use fractions: <code>1/2 3; 0 -2</code>.',
      [
        {
          id: 'A', label: 'Matrix A (order 2)', type: 'textarea', rows: 3,
          value: '4 6\n1 2', ancho: '15rem'
        },
        chips([
          { txt: 'Inverse with fractions · det = 2', tip: 'the formula makes you divide', set: { A: '4 6\n1 2' } },
          { txt: 'Integer inverse · det = 1', tip: 'fractions do not appear', set: { A: '2 1\n1 1' } },
          { txt: 'det = −1', tip: 'watch the signs', set: { A: '1 2\n3 5' } },
          { txt: 'With negative numbers', tip: 'double change of sign', set: { A: '-1 2\n3 -4' } },
          { txt: 'Symmetric', tip: 'its inverse is too', set: { A: '2 1\n1 3' } },
          { txt: 'Diagonal', tip: 'the inverse is made of reciprocals', set: { A: '3 0\n0 -2' } },
          { txt: 'Fractional entries', tip: 'fractions in, fractions out', set: { A: '1/2 3\n0 -2' } },
          { txt: 'Singular · det = 0', tip: 'the formula asks you to divide by 0', set: { A: '1 2\n2 4' } },
          { txt: 'Order 3 (warning)', tip: 'the formula does not apply', set: { A: '1 2 3\n0 1 4\n5 6 0' } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'matrix A', 4, 4);
        var h = caja('Matrix A, of size ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== 2 || A.c !== 2) {
          h += mal('<b>This formula is valid ONLY for matrices of order 2</b> and yours is of ' +
            alg().dimTxt(A) + '. There is no formula this short for order 3: there you have to ' +
            'use Gauss-Jordan (or the cofactor matrix, studied with determinants). It is one of ' +
            'the most common mistakes: applying “swap the diagonal and change the signs” to a matrix ' +
            'of order 3 gives nonsense.');
          if (A.f === A.c) {
            var iv = alg().inversa(A);
            h += iv.existe
              ? caja('The right tool for this order: Gauss-Jordan', 'A^{-1} = ' + alg().matTex(iv.inv))
              : aviso(M.texifica(iv.motivo));
          }
          h += parrafo('Write a matrix of order 2, for example <code>4 6; 1 2</code>.');
          return h;
        }

        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var res = alg().inversa2x2(A);

        h += titulo('Step 1 · name the four elements');
        h += caja('The formula template',
          'A = \\left(\\begin{array}{cc} a & b \\\\ c & d \\end{array}\\right) \\quad\\Longrightarrow\\quad ' +
          'a = ' + FT(a) + ',\\; b = ' + FT(b) + ',\\; c = ' + FT(c) + ',\\; d = ' + FT(d));
        h += M.tabla(['Element', 'Position', 'Value', 'Role in the formula'], [
          [K('a'), K(aTex(0, 0)) + ' · main diagonal', K(FT(a)), 'goes to the bottom right corner'],
          [K('b'), K(aTex(0, 1)) + ' · secondary diagonal', K(FT(b)), 'stays in place with its sign changed'],
          [K('c'), K(aTex(1, 0)) + ' · secondary diagonal', K(FT(c)), 'stays in place with its sign changed'],
          [K('d'), K(aTex(1, 1)) + ' · main diagonal', K(FT(d)), 'goes to the top left corner']
        ]);

        h += titulo('Step 2 · the determinant');
        h += caja('Determinant', alg().detPasos(A).tex);

        if (!res.existe) {
          h += mal('The determinant is ' + K('0') + '. The formula asks you <b>to divide by ' +
            K('ad-bc') + '</b>, and you cannot divide by zero: the matrix is <b>singular</b> and ' +
            '<b>has no inverse</b>.');
          h += parrafo('Check that ' + K('a\\cdot d = ' + FT(a.por(d))) + ' and ' +
            K('b\\cdot c = ' + FT(b.por(c))) + ' coincide: that means the two rows are ' +
            'proportional; in other words, the second one provides no new information.');
          h += figVeredicto({ regular: false, orden: 2, rango: alg().rango(A), detTxt: fracTxt(res.det) });
          h += parrafo('<b>Typical mistake:</b> writing the inverse “as if nothing were wrong” and leaving a denominator equal to ' +
            'zero. Before applying the formula, always check that ' + K('ad - bc \\ne 0') + '.');
          return h;
        }

        h += bien('The determinant is ' + K(FT(res.det)) + ', which is not zero: the matrix is ' +
          '<b>regular</b> and we can apply the formula.');

        h += titulo('Step 3 · the matrix of the formula');
        h += parrafo('We swap ' + K('a') + ' and ' + K('d') + ' (the main diagonal) and ' +
          'change the signs of ' + K('b') + ' and ' + K('c') + ' (the secondary diagonal). That matrix is the ' +
          '<b>transpose of the cofactor matrix</b>, although for now it is enough to remember the picture.');
        h += caja('Swap and change signs',
          '\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right) = ' + alg().matTex(res.adjunta));

        h += titulo('Step 4 · divide by the determinant');
        h += caja('The complete formula, with your numbers', res.tex);
        h += M.resultado(K('A^{-1} = ' + alg().matTex(res.inv)), 'inverse of the matrix');

        h += titulo('Step 5 · check on both sides');
        var P1 = alg().matProd(A, res.inv), P2 = alg().matProd(res.inv, A);
        h += caja('A times its inverse', 'A\\cdot A^{-1} = ' + alg().matTex(A) + alg().matTex(res.inv) +
          ' = ' + alg().matTex(P1) + ' \\quad \\checkmark');
        h += caja('The inverse times A', 'A^{-1}\\cdot A = ' + alg().matTex(res.inv) + alg().matTex(A) +
          ' = ' + alg().matTex(P2) + ' \\quad \\checkmark');
        h += (alg().matIgual(P1, alg().matIdentidad(2)) && alg().matIgual(P2, alg().matIdentidad(2)))
          ? bien('Both products give the identity: the inverse is correct. Always ' +
            'check, especially if fractions have appeared.')
          : mal('The products do not give the identity: check the input data.');

        var hayFrac = res.inv.a.some(function (fil) {
          return fil.some(function (u) { return u.d !== 1n; });
        });
        h += parrafo(hayFrac
          ? '<b>Fractions</b> have appeared because the determinant is not ' + K('\\pm 1') + '. Do not ' +
            'convert them to decimals: at Baccalaureate level the inverse is left with exact fractions, or with ' +
            'the factor ' + K('\\dfrac{1}{' + FT(res.det) + '}') + ' in front of a matrix of integers.'
          : 'No fractions have appeared because the determinant is ' + K('\\pm 1') + '. It is the ' +
            'most convenient situation, which is why exam exercises usually aim for it.');
        h += M.kvs([
          'a = <b>' + fracTxt(a) + '</b>',
          'b = <b>' + fracTxt(b) + '</b>',
          'c = <b>' + fracTxt(c) + '</b>',
          'd = <b>' + fracTxt(d) + '</b>',
          'det = <b>' + fracTxt(res.det) + '</b>'
        ]);
        h += parrafo('<b>Important warning:</b> this recipe ' + K('\\left(\\begin{array}{cc} d & -b \\\\ ' +
          '-c & a \\end{array}\\right)') + ' works only for order 2. For order 3 or higher, use the ' +
          'Gauss-Jordan method ' + K('(A\\mid I)') + '.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     5 · Tema 1.15 · método de Gauss-Jordan
     ================================================================== */
  R.gaussJordan = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return M.shell(node, 'Gauss-Jordan method',
      'The method consists of writing the augmented matrix ' + K('(A\\mid I)') + ' and applying elementary ' +
      'row operations <b>to the whole matrix</b> until the identity appears on the left: ' +
      'what is left on the right is ' + K('A^{-1}') + '. Write the matrix by rows: <code>2 1; 1 1</code> ' +
      '(or one row per line); fractions are allowed: <code>1/2 3; 0 -2</code>. Accepted orders: 2, 3 and 4. ' +
      'In <b>automatic mode</b> you see all the steps; in <b>manual mode</b> you choose the operation ' +
      '(type, rows and multiplier ' + K('k') + '), the applet validates it and tells you whether you have got closer to the ' +
      'identity. Rows are numbered from 1.',
      [
        {
          id: 'A', label: 'Matrix A (one row per line)', type: 'textarea', rows: 4,
          value: '2 1\n1 1', ancho: '15rem'
        },
        {
          id: 'modo', label: 'Mode', type: 'select', value: 'auto', ancho: '11rem',
          options: [{ value: 'auto', label: 'automatic' }, { value: 'manual', label: 'manual' }]
        },
        {
          id: 'tipo', label: 'Operation (manual mode)', type: 'select', value: 'sumar', ancho: '17rem',
          options: [
            { value: 'sumar', label: 'Fi → Fi + k ·Fj' },
            { value: 'cambiar', label: 'Fi ↔ Fj' },
            { value: 'multiplicar', label: 'Fi → k·Fi (k ≠ 0)' }
          ]
        },
        { id: 'i', label: 'Row Fi', type: 'number', min: 1, max: 4, value: 2, ancho: '7rem' },
        { id: 'j', label: 'Row Fj', type: 'number', min: 1, max: 4, value: 1, ancho: '7rem' },
        { id: 'k', label: 'Multiplier k', type: 'text', value: '-1/2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Apply operation', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Undo', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Start again', type: 'button', click: function () { hist.length = 0; } },
        chips([
          { txt: 'Order 2 · integer inverse', tip: 'det = 1', set: { A: '2 1\n1 1', modo: 'auto' }, extra: limpia },
          { txt: 'Order 2 · inverse with fractions', tip: 'det = 2', set: { A: '4 6\n1 2', modo: 'auto' }, extra: limpia },
          { txt: 'Order 3 · classic', tip: 'the textbook one', set: { A: '1 2 3\n0 1 4\n5 6 0', modo: 'auto' }, extra: limpia },
          { txt: 'Order 3 · with fractions', tip: 'inverse full of fractions', set: { A: '2 1 1\n1 3 2\n1 0 0', modo: 'auto' }, extra: limpia },
          { txt: 'Order 3 · singular (F₃ = F₁ + F₂)', tip: 'a zero row appears', set: { A: '1 2 3\n2 1 0\n3 3 3', modo: 'auto' }, extra: limpia },
          { txt: 'Order 2 · singular', tip: 'proportional rows', set: { A: '1 2\n2 4', modo: 'auto' }, extra: limpia },
          { txt: 'We need to swap rows', tip: 'the first pivot is 0', set: { A: '0 1 2\n1 0 3\n4 -3 8', modo: 'auto' }, extra: limpia },
          { txt: 'Order 4 · triangular', tip: 'already in echelon form', set: { A: '1 2 0 1\n0 1 3 0\n0 0 1 2\n0 0 0 1', modo: 'auto' }, extra: limpia },
          { txt: 'Identity · nothing to do', tip: 'it is already in its final form', set: { A: '1 0 0\n0 1 0\n0 0 1', modo: 'auto' }, extra: limpia },
          {
            txt: 'Practice in manual mode', tip: 'you start the process',
            set: { A: '2 1\n1 1', modo: 'manual', tipo: 'sumar', i: 2, j: 1, k: '-1/2' }, extra: limpia
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'matrix A', 4);
        var n = A.f;
        if (n < 2) {
          throw Error('Write a matrix of order 2, 3 or 4. A matrix of order 1 is a single number: ' +
            'its inverse is just the reciprocal and no method is needed. Try 2 1; 1 1.');
        }
        var amp0 = alg().matPegada(A, alg().matIdentidad(n));
        var h = caja('Matrix A, square, of order ' + n, alg().matTex(A));
        h += caja('Initial augmented matrix (A | I)', alg().matTex(amp0, { aug: n }));
        h += parrafo('The <b>vertical line</b> is not an operation: it just marks where ' + K('A') +
          ' ends and where ' + K('I') + ' starts. Each elementary operation is applied to the <b>whole</b> row, ' +
          'on both sides of the line at once.');

        if (v.modo === 'auto') {
          var IP = alg().inversaPasos(A);
          h += titulo('Automatic mode: from (A | I) to (I | A⁻¹)');
          var singPaso = -1;
          IP.pasos.forEach(function (p, idx) {
            if (singPaso < 0 && idx > 0 && filaNulaIzq(p.M, n) >= 0) singPaso = idx;
          });
          IP.pasos.forEach(function (p, idx) {
            if (singPaso >= 0 && idx > singPaso) return;
            var clase = idx === 0 ? 'mtxd-paso0' : (idx === singPaso ? 'mtxd-paso-mal' : 'mtxd-paso-ok');
            h += M.paso(String(idx),
              '<p>' + M.texifica(p.desc || '') + '</p>' +
              (p.op ? op(p.op) : '') +
              '<div class="mtxd-caja">' + KD(alg().matTex(p.M, { aug: n })) + '</div>' +
              (idx === singPaso
                ? '<p class=\"mtxd-mal\">Stop. In this step row ' + (filaNulaIzq(p.M, n) + 1) +
                  ' has become <b>all zeros</b> to the left of the line.</p>'
                : ''),
              clase);
          });

          if (!IP.existe) {
            var fnul = filaNulaIzq(IP.pasos[IP.pasos.length - 1].M, n);
            h += mal('<b>The matrix is singular: it has no inverse.</b>');
            h += titulo('What does that row of zeros mean?');
            h += M.paso(1, 'A row of zeros on the left means that that row of ' + K('A') +
              ' was a <b>linear combination</b> of the others: it provided no new information.');
            h += M.paso(2, 'No elementary operation can turn a row of zeros into a row ' +
              'of the identity, because adding multiples of zeros still gives zeros. The process is ' +
              '<b>stuck</b> for good.', 'ap-paso-clave');
            h += M.paso(3, 'Therefore ' + K('\\operatorname{rank}(A) = ' + alg().rango(A) + ' < ' + n) +
              ' and ' + K('\\det(A) = ' + FT(alg().det(A))) + ': the matrix is singular.', 'ap-paso-clave');
            h += parrafo('There is no need to keep calculating: as soon as the zero row appears, the answer to the ' +
              'exercise is already <b>“there is no ' + K('A^{-1}') + '”</b>, and that is how it should be written, with its justification.');
            h += figAvance(Math.max(0, IP.pasos.length - 1), lejosDeI(IP.pasos[IP.pasos.length - 1].M, n),
              false, true);
            h += M.kvs([
              'order = <b>' + n + '</b>',
              'rank(A) = <b>' + alg().rango(A) + '</b>',
              'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>',
              'zero row = <b>F' + (fnul >= 0 ? fnul + 1 : '—') + '</b>'
            ]);
            return h;
          }

          h += bien('The identity is on the left, so on the right is ' + K('A^{-1}') + '.');
          h += caja('The inverse', 'A^{-1} = ' + alg().matTex(IP.inv));
          h += titulo('Compulsory check');
          h += caja('On the left', 'A\\cdot A^{-1} = ' + alg().matTex(IP.comprobacion.AI) + ' = I');
          h += caja('On the right', 'A^{-1}\\cdot A = ' + alg().matTex(IP.comprobacion.IA) + ' = I');
          h += IP.comprobacion.correcta
            ? bien('Both products give the identity: the inverse has been calculated correctly.')
            : mal('The products do not give the identity: check the data.');
          h += figAvance(IP.pasos.length - 1, 0, true, false);
          h += M.kvs([
            'order = <b>' + n + '</b>',
            'steps = <b>' + (IP.pasos.length - 1) + '</b>',
            'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>',
            'rank(A) = <b>' + n + '</b>'
          ]);
          h += parrafo('<b>How to write it in an exam.</b> Copy ' + K('(A\\mid I)') + ', indicate ' +
            'each operation with the notation ' + K('F_i \\to F_i - kF_j') + ' above the arrow, and on ' +
            'reaching ' + K('(I\\mid A^{-1})') + ' state the conclusion and check the product.');
          return h;
        }

        /* -------------------- modo manual -------------------- */
        h += titulo('Manual mode: you run the process');
        h += parrafo('Choose the type of operation, rows and multiplier and press ' +
          '<b>Apply operation</b>. Remember the three allowed operations: swap two rows, ' +
          'multiply a row by a <b>non-zero</b> number, and add to a row a multiple of ' +
          'another. With <b>Undo</b> you remove the last move and with <b>Start again</b> you go back to ' +
          K('(A\\mid I)') + '.');

        var actual = amp0.copia(), avisos = [], lista = '', nOk = 0, singular = false;
        /* Los avisos NO se acumulan: cada acción muestra solo el suyo.
           Antes se reimprimían todos los errores del historial, incluso
           los ya obsoletos y contradictorios entre sí. */
        function anota(idx, msg) {
          avisos.length = 0;
          if (idx === hist.length - 1) avisos.push(msg);
        }
        hist.forEach(function (o, idx) {
          if (singular) return;
          var res = alg().opElemental(actual, { tipo: o.tipo, i: o.i, j: o.j, k: o.k });
          if (!res.valida) { anota(idx, res.error); return; }
          var dPrev = lejosDeI(actual, n);
          actual = res.M;
          var dNue = lejosDeI(actual, n);
          nOk++;
          var fn = filaNulaIzq(actual, n);
          var juicio;
          if (fn >= 0) {
            singular = true;
            juicio = '<span class=\"mtxd-mal\">Row ' + (fn + 1) + ' has become all zeros to the ' +
              'left of the line: the matrix is <b>singular</b> and the process cannot be completed.</span>';
          } else if (dNue === 0) {
            juicio = '<span class=\"mtxd-bien\">Done. The identity is on the left.</span>';
          } else if (dNue < dPrev) {
            juicio = '<span class=\"mtxd-bien\">Good move: there ' + (dNue === 1 ? 'is still 1 element' : 'are still ' + dNue + ' elements') + ' ' +
              'to be placed in the left block (before there were ' + dPrev + ').</span>';
          } else if (dNue > dPrev) {
            /* Movimiento que EMPEORA: hay que decirlo expresamente, igual
               que gaussRango dice “buen movimiento” cuando se acerca. */
            juicio = '<span class=\"mtxd-mal\">Legal operation, but <b>you have moved away</b> from the identity: ' +
              'the number of elements to be placed has gone from ' + dPrev + ' to ' + dNue + '. You can ' +
              '<b>Undo</b> this move. Remember the order: first make zeros below each ' +
              'pivot, then ones on the diagonal and finally zeros above.</span>';
          } else {
            juicio = '<span class=\"mtxd-mal\">Legal operation, but <b>it does not bring you closer</b> to the identity: ' +
              (dNue === 1 ? 'there is still 1 element' : 'there are still ' + dNue + ' elements') + ' to be placed, the same as before. Remember the order: first ' +
              'make zeros below each pivot, then ones on the diagonal and finally zeros ' +
              'above.</span>';
          }
          lista += M.paso(String(nOk),
            '<p>' + M.texifica(res.desc || '') + '</p>' + op(res.tex) +
            '<div class="mtxd-caja">' + KD(alg().matTex(actual, { aug: n })) + '</div>' +
            '<p>' + juicio + '</p>',
            (fn >= 0 || dNue >= dPrev) ? 'mtxd-paso-mal' : 'mtxd-paso-ok');
        });

        if (avisos.length) {
          h += '<ul class="mtxd-avisos"><li>' + avisos.map(function (x) { return M.esc(x); }).join('</li><li>') +
            '</li></ul>';
        }
        h += lista || parrafo('You have not applied any operation yet: the augmented matrix is the ' +
          'starting one. A typical first move is ' + K('F_2 \\to F_2 - \\tfrac{1}{2}F_1') +
          ' (enter Fi = 2, Fj = 1 and k = −1/2).');
        h += caja('Current augmented matrix', alg().matTex(actual, { aug: n }));

        var falta = lejosDeI(actual, n);
        var izq = bloque(actual, 0, n), der = bloque(actual, n, 2 * n);
        h += figAvance(nOk, falta, falta === 0 && !singular, singular);

        if (singular) {
          h += mal('A <b>row of zeros</b> has appeared in the left block. This happens when a ' +
            'row of ' + K('A') + ' is a linear combination of the others: ' +
            K('\\operatorname{rank}(A) = ' + alg().rango(A) + ' < ' + n) + ' and ' + K('\\det(A) = 0') + '. ' +
            'The matrix <b>has no inverse</b> and the process cannot reach ' + K('(I\\mid A^{-1})') + '.');
        } else if (falta === 0) {
          h += bien('Goal reached. The identity is on the left, so on the right is ' +
            K('A^{-1}') + '.');
          h += caja('The inverse you have obtained', 'A^{-1} = ' + alg().matTex(der));
          var P = alg().matProd(A, der);
          h += caja('Check', 'A\\cdot A^{-1} = ' + alg().matTex(P) +
            (alg().matIgual(P, alg().matIdentidad(n)) ? ' = I \\quad \\checkmark' : ''));
        } else {
          h += pista(sugerenciaGJ(actual, n));
        }

        h += M.kvs([
          'operations applied = <b>' + nOk + '</b>',
          'elements still to be placed = <b>' + falta + '</b>',
          'rank of the left block = <b>' + alg().rango(izq) + '</b>',
          'rank(A) = <b>' + alg().rango(A) + '</b>',
          'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>'
        ]);
        h += parrafo('The left and right blocks always move <b>together</b>: each operation is ' +
          'applied to the whole row. If you make a mistake, undo it and carry on; the final result does not depend on the ' +
          'path, only on the starting matrix.');
        return h;
      }, EJEMPLO));
  };

  /* Sugerencia del siguiente movimiento en Gauss-Jordan. */
  function sugerenciaGJ(Mt, n) {
    var i, j;
    for (j = 0; j < n; j++) {
      if (cero(Mt.a[j][j])) {
        for (i = j + 1; i < n; i++) {
          if (!cero(Mt.a[i][j])) {
            return 'the pivot at position (' + (j + 1) + ', ' + (j + 1) + ') is 0: swap ' +
              K('F_{' + (j + 1) + '} \\leftrightarrow F_{' + (i + 1) + '}') + '.';
          }
        }
        continue;
      }
      for (i = 0; i < n; i++) {
        if (i !== j && !cero(Mt.a[i][j])) {
          var k = Mt.a[i][j].entre(Mt.a[j][j]).opuesto();
          return 'make a zero at position (' + (i + 1) + ', ' + (j + 1) + ') with ' +
            K('F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '}' + sumaCoef(FT(k)) + 'F_{' + (j + 1) + '}') + '.';
        }
      }
      if (!igF(Mt.a[j][j], F1())) {
        return 'turn the pivot into 1 with ' +
          K('F_{' + (j + 1) + '} \\to ' + FT(F1().entre(Mt.a[j][j])) + 'F_{' + (j + 1) + '}') + '.';
      }
    }
    return 'keep making zeros off the diagonal and ones on the diagonal of the left block.';
  }

  /* ==================================================================
     6 · Tema 1.16 · resolutor de ecuaciones matriciales
     ================================================================== */
  var TIPOS_EC = [
    { value: 'AX=B', label: 'A · X = B' },
    { value: 'XA=B', label: 'X · A = B' },
    { value: 'AX+B=C', label: 'A · X + B = C' },
    { value: 'XA+B=C', label: 'X · A + B = C' },
    { value: 'AXB=C', label: 'A · X · B = C' },
    { value: 'AX=B+X', label: 'A · X = B + X (extra)' }
  ];
  function nombreEc(t) {
    var f = TIPOS_EC.filter(function (u) { return u.value === t; });
    return f.length ? f[0].label : t;
  }

  R.ecuacionMatricial = function (node) {
    return M.shell(node, 'Matrix equation solver',
      'Choose the <b>type of equation</b> and write the matrices by rows: <code>2 1; 1 1</code> ' +
      '(or one row per line); fractions are allowed: <code>1/2 3; 0 -2</code>. The matrix ' + K('C') +
      ' is only needed for the types that include it. The applet <b>explains how to solve for the unknown</b> step by step: ' +
      'it explains why we multiply by ' + K('A^{-1}') + ' on the left or on the right, reminds you ' +
      'that matrix division <b>does not exist</b> and finishes by checking the solution.',
      [
        {
          id: 'tipo', label: 'Type of equation', type: 'select', value: 'AX=B', ancho: '15rem',
          options: TIPOS_EC
        },
        { id: 'A', label: 'Matrix A', type: 'textarea', rows: 3, value: '2 1\n1 1', ancho: '12rem' },
        { id: 'B', label: 'Matrix B', type: 'textarea', rows: 3, value: '3 0\n1 2', ancho: '12rem' },
        { id: 'C', label: 'Matrix C (if needed)', type: 'textarea', rows: 3, value: '5 2\n3 4', ancho: '12rem' },
        chips([
          { txt: 'AX = B · basic', tip: 'multiply on the left', set: { tipo: 'AX=B', A: '2 1\n1 1', B: '3 0\n1 2' } },
          { txt: 'XA = B · on the right', tip: 'the classic mistake is the side', set: { tipo: 'XA=B', A: '2 1\n1 1', B: '3 0\n1 2' } },
          { txt: 'AX + B = C', tip: 'first subtract B', set: { tipo: 'AX+B=C', A: '2 1\n1 1', B: '1 0\n0 1', C: '5 2\n3 4' } },
          { txt: 'XA + B = C', tip: 'subtract and multiply on the right', set: { tipo: 'XA+B=C', A: '2 1\n1 1', B: '1 0\n0 1', C: '5 2\n3 4' } },
          { txt: 'AXB = C · two inverses', tip: 'one on each side', set: { tipo: 'AXB=C', A: '2 1\n1 1', B: '1 1\n0 1', C: '3 5\n2 4' } },
          { txt: 'AX = B + X · common factor', tip: 'we get (A − I)X = B', set: { tipo: 'AX=B+X', A: '3 1\n0 2', B: '4 2\n1 3' } },
          { txt: 'Solution with fractions', tip: 'det(A) = 2', set: { tipo: 'AX=B', A: '4 6\n1 2', B: '1 0\n0 1' } },
          { txt: 'A singular · no unique solution', tip: 'X cannot be solved for', set: { tipo: 'AX=B', A: '1 2\n2 4', B: '1 0\n0 1' } },
          { txt: 'Incompatible dimensions', tip: 'explanatory note', set: { tipo: 'AX=B', A: '2 1\n1 1', B: '1 2 3' } },
          { txt: 'Order 3', tip: 'the same reasoning', set: { tipo: 'AX=B', A: '1 2 3\n0 1 4\n5 6 0', B: '1 0 0\n0 1 0\n0 0 1' } }
        ])
      ],
      safe(function (v) {
        var tipo = String(v.tipo || 'AX=B');
        var necesitaC = (tipo === 'AX+B=C' || tipo === 'XA+B=C' || tipo === 'AXB=C');
        var A = leeM(v.A, 'matrix A', 4, 4);
        var B = leeM(v.B, 'matrix B', 4, 4);
        var C = null;
        if (necesitaC) C = leeM(v.C, 'matrix C', 4, 4);

        var h = titulo('The equation to be solved');
        h += caja('Type chosen: ' + nombreEc(tipo), ecuPlantilla(tipo));
        h += '<div class="ap-grid3">' +
          '<div class=\"ap-card\"><div class=\"ap-card-tit\">Matrix A</div>' + KD(alg().matTex(A)) + '</div>' +
          '<div class=\"ap-card\"><div class=\"ap-card-tit\">Matrix B</div>' + KD(alg().matTex(B)) + '</div>' +
          (C ? '<div class=\"ap-card\"><div class=\"ap-card-tit\">Matrix C</div>' + KD(alg().matTex(C)) + '</div>' : '') +
          '</div>';

        h += titulo('The two golden rules for solving');
        h += aviso('<b>1.</b> Matrices <b>cannot be divided</b>: there is no such thing as ' + K('\\dfrac{B}{A}') +
          '. All you can do is multiply by the inverse ' + K('A^{-1}') + ', and only if ' +
          K('A') + ' is regular.<br><b>2.</b> Matrix multiplication <b>is not commutative</b>, so you have to ' +
          'multiply <b>in the same position on both sides</b> of the equation: on the left if ' + K('A') +
          ' is to the left of ' + K('X') + ', and on the right if it is to the right.');

        var res = alg().ecuMatricial(tipo, A, B, C);
        if (!res.ok) {
          h += mal('<b>We cannot solve for ' + K('X') + '.</b> ' + M.texifica(res.motivo));
          h += parrafo('Check what is needed: the matrix we multiply by must be ' +
            '<b>square and regular</b> (non-zero determinant) and the sizes must match ' +
            'so that all the products exist. Try the \"AX = B · basic\" scenario.');
          if (A.f === A.c) {
            h += M.kvs([
              'order of A = <b>' + A.f + '</b>',
              'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>',
              'rank(A) = <b>' + alg().rango(A) + '</b>',
              'dim(B) = <b>' + alg().dimTxt(B) + '</b>'
            ]);
          }
          return h;
        }

        h += titulo('Solving step by step, with reasons');
        h += parrafo(lado(res.lado));
        res.pasos.forEach(function (p, idx) {
          h += M.paso(String(idx + 1),
            '<p>' + M.texifica(p.desc || '') + '</p>' +
            (p.tex ? '<div class="mtxd-caja">' + KD(p.tex) + '</div>' : ''),
            idx === res.pasos.length - 1 ? 'ap-paso-clave' : '');
        });

        h += titulo('The solution');
        h += M.resultado(K('X = ' + alg().matTex(res.X)), 'solution of the equation');

        h += titulo('Check');
        h += caja('We substitute the X obtained into the original equation', res.comprobacion.tex);
        h += res.comprobacion.correcta
          ? bien('Substituting gives exactly the right-hand side: the solution is correct. ' +
            'This check is quick and counts a lot in the exam.')
          : mal('Substituting does not give the right-hand side: ' + M.esc(res.comprobacion.motivo || ''));

        /* Demostración concreta de que el orden importa. */
        var inv = alg().inversa(A);
        if (inv.existe && B.f === A.f && B.c === A.c) {
          var izq = alg().matProd(inv.inv, B), der = alg().matProd(B, inv.inv);
          var iguales = alg().matIgual(izq, der);
          h += titulo('What if I choose the wrong side?');
          h += caja('Multiplying on the left', 'A^{-1}B = ' + alg().matTex(izq));
          h += caja('Multiplying on the right', 'BA^{-1} = ' + alg().matTex(der));
          h += iguales
            ? aviso('In this particular case the two matrices coincide, but that is <b>a coincidence</b>: ' +
              'these two matrices commute. In general ' + K('A^{-1}B \\ne BA^{-1}') + ', so you cannot ' +
              'choose the side at will.')
            : mal('The two matrices are <b>different</b>: ' + K('A^{-1}B \\ne BA^{-1}') + '. That is why the ' +
              'side on which you multiply is part of the answer, and choosing the wrong side gives a ' +
              'wrong result even if the calculations are right.');
        }

        h += M.kvs([
          'type = <b>' + tipo + '</b>',
          'side to multiply on = <b>' + ({ izquierda: 'left', derecha: 'right', ambos: 'both' }[res.lado] || res.lado) + '</b>',
          'det(A) = <b>' + (A.f === A.c ? fracTxt(alg().det(A)) : 'not square') + '</b>',
          'dim(X) = <b>' + alg().dimTxt(res.X) + '</b>',
          'check = <b>' + (res.comprobacion.correcta ? 'correct' : 'failed') + '</b>'
        ]);
        h += parrafo('<b>Exam plan.</b> (1) Show that ' + K('A') + ' is regular ' +
          'by calculating ' + K('\\det(A)') + '. (2) Say <i>why</i> you multiply on the left or ' +
          'on the right. (3) Simplify using ' + K('A^{-1}A = I') + ' and ' + K('IX = X') + '. ' +
          '(4) Calculate ' + K('A^{-1}') + ' (by Gauss-Jordan or with the order-2 formula). ' +
          '(5) Multiply <b>in the correct order</b>. (6) Check.');
        return h;
      }, EJEMPLO));
  };

  function ecuPlantilla(tipo) {
    return {
      'AX=B': 'A\\cdot X = B',
      'XA=B': 'X\\cdot A = B',
      'AX+B=C': 'A\\cdot X + B = C',
      'XA+B=C': 'X\\cdot A + B = C',
      'AXB=C': 'A\\cdot X\\cdot B = C',
      'AX=B+X': 'A\\cdot X = B + X'
    }[tipo] || 'A\\cdot X = B';
  }
  function lado(l) {
    if (l === 'derecha') {
      return 'Here the unknown ' + K('X') + '    appears <b>to the left</b> of ' + K('A') +
        ' (that is, ' + K('X\\cdot A') + '), so you have to multiply by ' + K('A^{-1}') +
        ' <b>on the right</b> on both sides. If we multiplied on the left, we would get ' +
        K('A^{-1}XA') + ', which cannot be simplified because the product is not commutative.';
    }
    if (l === 'ambos') {
      return 'Here the unknown has a factor <b>on each side</b>, so it takes <b>two</b> ' +
        'multiplications: by ' + K('A^{-1}') + ' on the left and by ' + K('B^{-1}') +
        ' on the right, each one on the side on which its matrix is.';
    }
    return 'Here the unknown ' + K('X') + '    appears <b>to the right</b> of ' + K('A') +
      ' (that is, ' + K('A\\cdot X') + '), so you have to multiply by ' + K('A^{-1}') +
      ' <b>on the left</b> on both sides. If we multiplied on the right, we would get ' +
      K('AXA^{-1}') + ', where ' + K('A^{-1}') + ' does not even touch ' + K('A') + '.';
  }

  /* ==================================================================
     7 · Tema 1.16 · entrenador de despeje
     ================================================================== */
  var TIPOS_DESPEJE = ['AX=B', 'XA=B', 'AX+B=C', 'XA+B=C', 'AXB=C', 'AX=B+X'];
  var LETRAS = ['a', 'b', 'c', 'd', 'e'];

  /* Cuestión número n (desde 1) del tipo pedido. */
  function preguntaDespeje(tipo, n) {
    n = Math.max(1, Math.round(Number(n) || 1));
    var t = tipo;
    if (!t || t === 'aleatorio') t = TIPOS_DESPEJE[(n - 1) % TIPOS_DESPEJE.length];
    if (TIPOS_DESPEJE.indexOf(t) < 0) t = 'AX=B';
    var lista = alg().pasoDespeje(t);
    var salto = (tipo === 'aleatorio' || !tipo) ? TIPOS_DESPEJE.length : 1;
    var idx = Math.floor((n - 1) / salto) % lista.length;
    var Q = lista[idx];
    return {
      tipo: t, indice: idx, numero: n,
      clave: t + '·' + idx,
      enunciado: Q.enunciado,
      opciones: Q.opciones,
      correcta: Q.correcta,
      porque: Q.porque
    };
  }

  /* Diagnóstico del error típico cometido al elegir una opción falsa. */
  function errorTipico(Q, elegida) {
    var txtE = String(Q.opciones[elegida] || '');
    var txtC = String(Q.opciones[Q.correcta] || '');
    if (/[Dd]ivide|dfrac\{B\}\{A\}|B\/A|by \$AB?\$/.test(txtE)) {
      return {
        rotulo: 'You have tried to divide matrices',
        texto: 'Matrix division <b>does not exist</b>. There is no symbol ' + K('\\dfrac{B}{A}') +
          ' in matrix algebra: all you can do is multiply by the inverse ' +
          K('A^{-1}') + ', and only when ' + K('A') + ' is regular.'
      };
    }
    if (/commutativ/i.test(txtE)) {
      return {
        rotulo: 'You are assuming the product is commutative',
        texto: 'Matrix multiplication <b>is not commutative</b>: in general ' + K('AB \\ne BA') + '. ' +
          'That is why the side on which you multiply matters and is part of the answer.'
      };
    }
    if ((/left/.test(txtE) && /right/.test(txtC)) || (/right/.test(txtE) && /left/.test(txtC))) {
      return {
        rotulo: 'You have the wrong side',
        texto: 'We have to multiply by ' + K('A^{-1}') + ' <b>on the same side as ' +
          K('A') + '</b>: if the equation is ' + K('AX = B') + ' we multiply on the left, and if it is ' +
          K('XA = B') + ' we multiply on the right. On the wrong side, ' + K('A^{-1}') +
          ' does not touch ' + K('A') + ' and nothing gets simplified.'
      };
    }
    if (/A\^\{-1\}/.test(txtE) && /A\^\{-1\}/.test(txtC)) {
      return {
        rotulo: 'You have changed the order of the product',
        texto: 'The order of the factors is fixed: ' + K('A^{-1}B') + ' and ' + K('BA^{-1}') +
          ' are in general different matrices. If you multiplied on the left, ' +
          K('A^{-1}') + '    goes <b>in front</b>; if you multiplied on the right, it goes <b>behind</b>.'
      };
    }
    if (/A - 1|A-1/.test(txtE)) {
      return {
        rotulo: 'You have written ' + K('A-1') + ' instead of ' + K('A-I'),
        texto: 'The “one” of matrix multiplication is the <b>identity matrix</b> ' + K('I') + '. ' +
          'You cannot subtract the number 1 from a matrix: the correct common factor is ' + K('A - I') +
          ', because ' + K('X = IX') + '.'
      };
    }
    return {
      rotulo: 'Check the step',
      texto: 'Look again at which side the matrix next to ' + K('X') + ' is on, and what operation ' +
        'is needed to make it disappear without breaking the equality.'
    };
  }

  R.despeja = function (node) {
    var marcador = {};
    var verSol = false;

    function reinicia(c) {
      verSol = false;
      if (c && c.op) c.op.value = '0';
    }

    return M.shell(node, 'Solving trainer',
      'Multiple-choice questions about <b>the next step</b> when solving a matrix equation. ' +
      'Choose the type of equation (or leave it random), read the statement and choose your option in the ' +
      '<b>Your answer</b> drop-down list: the correction is immediate and, if you are wrong, the applet tells you ' +
      '<b>which typical mistake</b> you made (dividing matrices, multiplying on the wrong side or ' +
      'forgetting the order of the product). You can jump to a particular question by typing its number, for ' +
      'example <code>7</code>, and the score keeps count of your correct answers.',
      [
        {
          id: 'tipo', label: 'Type of equation', type: 'select', value: 'aleatorio', ancho: '15rem',
          options: [{ value: 'aleatorio', label: 'Random (all types)' }].concat(
            TIPOS_DESPEJE.map(function (t) { return { value: t, label: nombreEc(t) }; }))
        },
        { id: 'n', label: 'Question number', type: 'number', min: 1, max: 200, value: 1, ancho: '9rem' },
        {
          id: 'op', label: 'Your answer', type: 'select', value: '0', ancho: '11rem',
          options: [
            { value: '0', label: '— choose —' },
            { value: '1', label: 'a' }, { value: '2', label: 'b' },
            { value: '3', label: 'c' }, { value: '4', label: 'd' }
          ]
        },
        {
          id: 'sig', label: 'Next question', type: 'button',
          click: function (c) { c.n.value = String(Number(c.n.value || 1) + 1); reinicia(c); }
        },
        {
          id: 'ant', label: 'Previous question', type: 'button',
          click: function (c) { c.n.value = String(Math.max(1, Number(c.n.value || 1) - 1)); reinicia(c); }
        },
        { id: 'ver', label: 'See the explanation', type: 'button', click: function () { verSol = true; } },
        chips([
          {
            txt: 'Start with AX = B', tip: 'the most basic case',
            set: { tipo: 'AX=B', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Practice XA = B', tip: 'multiply on the right',
            set: { tipo: 'XA=B', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'With a constant term', tip: 'AX + B = C',
            set: { tipo: 'AX+B=C', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Two inverses · AXB = C', tip: 'one on each side',
            set: { tipo: 'AXB=C', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Common factor · AX = B + X', tip: 'the “one” is the identity',
            set: { tipo: 'AX=B+X', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Mixed batch', tip: 'all types, one after the other',
            set: { tipo: 'aleatorio', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Reset the score', tip: 'set the score to zero',
            set: { n: 1, op: '0' },
            extra: function (c) { marcador = {}; reinicia(c); }
          }
        ])
      ],
      safe(function (v) {
        var Q = preguntaDespeje(v.tipo, v.n);
        var elegida = Math.round(Number(v.op) || 0) - 1;

        var h = '<div class="ap-enun"><b>Question ' + Q.numero + ' · equation of type ' +
          M.esc(nombreEc(Q.tipo)) + '</b>' +
          '<div class="mtxd-ref">type ' + M.esc(Q.tipo) + ' · question ' + (Q.indice + 1) +
          ' of ' + alg().pasoDespeje(Q.tipo).length + '</div>' +
          '<p class="mtxd-txt">' + M.texifica(Q.enunciado) + '</p></div>';

        h += '<ol class="mtxd-opciones">';
        Q.opciones.forEach(function (o, idx) {
          var clase = 'mtxd-opcion';
          if (elegida >= 0) {
            if (idx === Q.correcta) clase += ' mtxd-op-ok';
            else if (idx === elegida) clase += ' mtxd-op-ko';
          }
          h += '<li class="' + clase + '"><b>' + LETRAS[idx] + ')</b> ' + M.texifica(o) + '</li>';
        });
        h += '</ol>';

        if (elegida < 0) {
          h += aviso('Choose an option in the <b>Your answer</b> drop-down list (a, b, c or d) and it will be corrected ' +
            'instantly.');
        } else if (elegida >= Q.opciones.length) {
          h += aviso('This question only has ' + Q.opciones.length + ' options (' +
            LETRAS.slice(0, Q.opciones.length).join(', ') + '). Choose one of them.');
        } else {
          var ok = elegida === Q.correcta;
          marcador[Q.clave] = ok;
          h += ok
            ? bien('<b>Correct.</b> You chose option ' + LETRAS[elegida] + ').')
            : mal('<b>Not yet.</b> You chose option ' + LETRAS[elegida] + ') and the correct one is ' +
              LETRAS[Q.correcta] + ').');
          if (!ok) {
            var E = errorTipico(Q, elegida);
            h += '<div class="mtxd-fallo"><b>' + E.rotulo + '.</b> ' + E.texto + '</div>';
          }
          h += '<div class="mtxd-porque"><b>Why:</b> ' + M.texifica(Q.porque) + '</div>';
        }

        if (verSol) {
          h += titulo('Full explanation');
          h += M.paso(1, 'The correct answer is <b>' + LETRAS[Q.correcta] + ')</b>: ' +
            M.texifica(Q.opciones[Q.correcta]) + '.', 'ap-paso-clave');
          h += M.paso(2, M.texifica(Q.porque));
          h += M.paso(3, 'Remember the general scheme: in ' + K('AX = B') + ' we multiply by ' +
            K('A^{-1}') + ' <b>on the left</b> and get ' + K('X = A^{-1}B') + '; in ' + K('XA = B') +
            ' we multiply <b>on the right</b> and get ' + K('X = BA^{-1}') + '.');
        }

        h += titulo('The three most common mistakes');
        h += M.tabla(['Error', 'How it sounds', 'Why it is wrong'], [
          ['Dividing matrices', K('X = \\dfrac{B}{A}'),
            'Matrix division does not exist: you can only multiply by ' + K('A^{-1}') + '.'],
          ['Wrong side', K('XA = B \\Rightarrow X = A^{-1}B'),
            'On that side ' + K('A^{-1}') + ' does not touch ' + K('A') + ' and nothing gets simplified.'],
          ['Order of the product', K('AX = B \\Rightarrow X = BA^{-1}'),
            'The product is not commutative: ' + K('A^{-1}B \\ne BA^{-1}') + ' in general.']
        ]);

        var claves = Object.keys(marcador);
        var aciertos = claves.filter(function (k) { return marcador[k]; }).length;
        h += M.resultado(aciertos + ' / ' + claves.length, 'questions answered correctly');
        h += M.kvs([
          'type = <b>' + M.esc(Q.tipo) + '</b>',
          'question = <b>' + Q.numero + '</b>',
          'answered = <b>' + claves.length + '</b>',
          'correct = <b>' + aciertos + '</b>',
          'wrong = <b>' + (claves.length - aciertos) + '</b>'
        ]);
        h += parrafo('The score counts each question only once: if you change it, it keeps your latest ' +
          'attempt. Press <b>Next question</b> to work through the whole set.');
        return h;
      }, 'Choose an option from the <b>Your answer</b> drop-down list, for example <code>b</code>.'));
  };

  /* ==================================================================
     8 · Tema 1.17 · autoevaluación del tema
     ================================================================== */

  /* Generador pseudoaleatorio reproducible a partir de la semilla. */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function dado(rnd, min, max) { return min + Math.floor(rnd() * (max - min + 1)); }
  function dadoNoCero(rnd, min, max) {
    var v = dado(rnd, min, max), t = 0;
    while (v === 0 && t++ < 20) v = dado(rnd, min, max);
    return v === 0 ? 1 : v;
  }
  function elige(rnd, lista) { return lista[Math.floor(rnd() * lista.length) % lista.length]; }

  function matNums(rnd, f, c, min, max) {
    var a = [], i, j;
    for (i = 0; i < f; i++) { a.push([]); for (j = 0; j < c; j++) a[i].push(dado(rnd, min, max)); }
    return alg().matDe(a);
  }
  function matRegular(rnd, n, min, max) {
    var A, t = 0;
    do { A = matNums(rnd, n, n, min, max); t++; } while (cero(alg().det(A)) && t < 80);
    if (cero(alg().det(A))) A = alg().matIdentidad(n);
    return A;
  }
  function matSingular(rnd, n) {
    var a = [], i, j;
    for (i = 0; i < n - 1; i++) { a.push([]); for (j = 0; j < n; j++) a[i].push(dado(rnd, -4, 4)); }
    var ultima = [];
    var k1 = dadoNoCero(rnd, -3, 3), k2 = dado(rnd, -3, 3);
    for (j = 0; j < n; j++) {
      var s = k1 * a[0][j] + (n > 2 ? k2 * a[1][j] : 0);
      ultima.push(s);
    }
    a.push(ultima);
    var A = alg().matDe(a);
    if (!cero(alg().det(A))) {
      /* garantía: si por casualidad no ha salido singular, duplicamos una fila */
      var b = A.a.map(function (fil) { return fil.slice(); });
      b[n - 1] = b[0].slice();
      A = new (alg().Mat)(b);
    }
    return A;
  }

  var TIPOS_Q = [
    { value: 'dimension', label: 'Dimension of a matrix' },
    { value: 'tipos', label: 'Matrix types (yes or no)' },
    { value: 'transpuesta', label: 'Transpose' },
    { value: 'suma', label: 'Matrix addition and subtraction' },
    { value: 'producto', label: 'Product of matrices' },
    { value: 'potencia', label: 'Powers of a matrix' },
    { value: 'rango', label: 'Rank of a matrix' },
    { value: 'inversa', label: 'Inverse matrix' },
    { value: 'ecuacion', label: 'Matrix equation' }
  ];
  var CLAVES_Q = TIPOS_Q.map(function (t) { return t.value; });
  function nombreQ(t) {
    if (t === 'aleatorio') return 'random (whole topic)';
    var f = TIPOS_Q.filter(function (u) { return u.value === t; });
    return f.length ? f[0].label : 'random (whole topic)';
  }

  /* ---- generadores de cuestión ---- */
  function qDimension(rnd) {
    var f = dado(rnd, 2, 4), c = dado(rnd, 2, 4);
    var A = matNums(rnd, f, c, -5, 5);
    return {
      tipo: 'dimension',
      titulo: 'Dimension of a matrix',
      enun: 'Look at the matrix' + KD(alg().matTex(A)) +
        '<p class=\"mtxd-txt\">What is its dimension?</p>',
      pide: 'Type the dimension in the format <code>3x2</code> (rows by columns).',
      modo: 'dim', clave: f + 'x' + c,
      pista: 'First the number of <b>rows</b> (horizontal lines) and then the number of <b>columns</b>.',
      explica: function () {
        var hh = M.paso(1, 'We count the rows: there are <b>' + f + '</b>.');
        hh += M.paso(2, 'We count the columns: there are <b>' + c + '</b>.');
        hh += M.paso(3, 'The dimension is written rows × columns: ' +
          K('A = (a_{ij})_{' + f + '\\times ' + c + '}') + ', that is, ' + K(f + '\\times ' + c) + '.',
          'ap-paso-clave');
        hh += M.paso(4, 'The matrix has ' + K(f + '\\cdot ' + c + ' = ' + (f * c)) + ' elements, and ' +
          (f === c ? 'it is <b>square</b>, of order ' + f + '.' : 'it is <b>rectangular</b>.'));
        return hh;
      }
    };
  }

  function qTipos(rnd) {
    var n = dado(rnd, 2, 3);
    var propiedad = elige(rnd, ['symmetric', 'upper triangular', 'diagonal', 'antisymmetric']);
    var tipoGen = elige(rnd, ['simetrica', 'triangular', 'diagonal', 'cualquiera', 'antisimetrica']);
    var A;
    if (tipoGen === 'simetrica') {
      A = matNums(rnd, n, n, -4, 4);
      var b = A.a.map(function (fil) { return fil.slice(); }), i, j;
      for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) b[j][i] = b[i][j];
      A = new (alg().Mat)(b);
    } else if (tipoGen === 'antisimetrica') {
      var c0 = [], i2, j2;
      for (i2 = 0; i2 < n; i2++) { c0.push([]); for (j2 = 0; j2 < n; j2++) c0[i2].push(F0()); }
      for (i2 = 0; i2 < n; i2++) {
        for (j2 = i2 + 1; j2 < n; j2++) {
          var val = new Frac(dado(rnd, -4, 4));
          c0[i2][j2] = val; c0[j2][i2] = val.opuesto();
        }
      }
      A = new (alg().Mat)(c0);
    } else if (tipoGen === 'triangular') {
      var d0 = [], i3, j3;
      for (i3 = 0; i3 < n; i3++) {
        d0.push([]);
        for (j3 = 0; j3 < n; j3++) d0[i3].push(new Frac(j3 >= i3 ? dado(rnd, -4, 4) : 0));
      }
      A = new (alg().Mat)(d0);
    } else if (tipoGen === 'diagonal') {
      var e0 = [], i4, j4;
      for (i4 = 0; i4 < n; i4++) {
        e0.push([]);
        for (j4 = 0; j4 < n; j4++) e0[i4].push(new Frac(i4 === j4 ? dadoNoCero(rnd, -4, 4) : 0));
      }
      A = new (alg().Mat)(e0);
    } else {
      A = matNums(rnd, n, n, -4, 4);
    }
    var C = alg().clasifica(A);
    var valor = propiedad === 'symmetric' ? C.simetrica
      : propiedad === 'upper triangular' ? C.triangularSup
        : propiedad === 'diagonal' ? C.diagonal : C.antisimetrica;
    return {
      tipo: 'tipos',
      titulo: 'Types of matrix',
      enun: 'Look at the matrix' + KD(alg().matTex(A)) +
        '<p class=\"mtxd-txt\">Is this matrix <b>' + propiedad + '</b>?</p>',
      pide: 'Answer <code>yes</code> or <code>no</code>.',
      modo: 'sino', clave: valor ? 'si' : 'no',
      pista: 'Compare ' + K('a_{ij}') + ' with ' + K('a_{ji}') + ' and look at what is below the ' +
        'main diagonal.',
      explica: function () {
        var hh = M.paso(1, 'The matrix is square, of order ' + n + ', so it makes sense to ask ' +
          'about these types.');
        hh += M.paso(2, 'Its transpose is' + KD('A^{t} = ' + alg().matTex(alg().matTrans(A))));
        hh += M.paso(3, 'Labels that apply to it: <b>' + C.nombres.join(', ') + '</b>.', 'ap-paso-clave');
        hh += M.paso(4, 'So, to the question “is it ' + propiedad + '?”, the answer is <b>' +
          (valor ? 'yes' : 'no') + '</b>.', 'ap-paso-clave');
        return hh;
      }
    };
  }

  function qTranspuesta(rnd) {
    var f = dado(rnd, 2, 3), c = dado(rnd, 2, 3);
    var A = matNums(rnd, f, c, -6, 6);
    var i = dado(rnd, 0, c - 1), j = dado(rnd, 0, f - 1);
    var T = alg().matTrans(A);
    return {
      tipo: 'transpuesta',
      titulo: 'Transpose',
      enun: 'Consider the matrix' + KD('A = ' + alg().matTex(A)) +
        '<p class="mtxd-txt">If ' + K('B = A^{t}') + ', what is the value of the element ' +
        K('b_{' + (i + 1) + (j + 1) + '}') + '?</p>',
      pide: 'Type a single number (a fraction such as <code>3/4</code> is valid).',
      modo: 'numero', clave: T.a[i][j],
      pista: 'When transposing, the rows become columns: ' + K('b_{ij} = a_{ji}') + '.',
      explica: function () {
        var hh = M.paso(1, 'The transpose swaps rows and columns:' +
          KD('A^{t} = ' + alg().matTex(T)));
        hh += M.paso(2, 'The rule is ' + K('b_{ij} = a_{ji}') + ', so that ' +
          K('b_{' + (i + 1) + (j + 1) + '} = a_{' + (j + 1) + (i + 1) + '} = ' + FT(A.a[j][i])) + '.',
          'ap-paso-clave');
        hh += M.paso(3, 'Also check the dimensions: ' + K('A') + ' is ' + alg().dimTxt(A) +
          ' and ' + K('A^{t}') + ' is ' + alg().dimTxt(T) + '.');
        return hh;
      }
    };
  }

  function qSuma(rnd) {
    var f = dado(rnd, 2, 3), c = dado(rnd, 2, 3);
    var A = matNums(rnd, f, c, -6, 6), B = matNums(rnd, f, c, -6, 6);
    var resta = rnd() < 0.5;
    var Rm = resta ? alg().matResta(A, B) : alg().matSuma(A, B);
    return {
      tipo: 'suma',
      titulo: resta ? 'Subtraction of matrices' : 'Addition of matrices',
      enun: 'Given the matrices' + KD('A = ' + alg().matTex(A) + ', \\qquad B = ' + alg().matTex(B)) +
        '<p class="mtxd-txt">Calculate ' + K(resta ? 'A - B' : 'A + B') + '.</p>',
      pide: 'Write the matrix by rows, for example <code>1 2; 3 4</code>.',
      modo: 'matriz', clave: Rm,
      pista: 'The two matrices have the same dimension, so we operate <b>element by element</b>.',
      explica: function () {
        var hh = M.paso(1, 'Both matrices have dimension ' + alg().dimTxt(A) +
          ', so the operation can be done: the result has that same dimension.');
        hh += M.paso(2, 'We operate element by element:' +
          KD(alg().matTex(A) + (resta ? ' - ' : ' + ') + alg().matTex(B) + ' = ' + alg().matTex(Rm)),
          'ap-paso-clave');
        hh += M.paso(3, resta
          ? 'Watch the signs: subtracting is adding the opposite, ' + K('A - B = A + (-B)') + '.'
          : 'Matrix addition is commutative: ' + K('A + B = B + A') + '.');
        return hh;
      }
    };
  }

  function qProducto(rnd) {
    var m = dado(rnd, 2, 3), n = dado(rnd, 2, 3), p = dado(rnd, 2, 3);
    var A = matNums(rnd, m, n, -4, 4), B = matNums(rnd, n, p, -4, 4);
    var P = alg().matProd(A, B);
    var i = dado(rnd, 0, m - 1), j = dado(rnd, 0, p - 1);
    return {
      tipo: 'producto',
      titulo: 'Product of matrices',
      enun: 'Given the matrices' + KD('A = ' + alg().matTex(A) + ', \\qquad B = ' + alg().matTex(B)) +
        '<p class="mtxd-txt">If ' + K('C = A\\cdot B') + ', what is the value of the element ' +
        K('c_{' + (i + 1) + (j + 1) + '}') + '?</p>',
      pide: 'Type a single number (a fraction such as <code>3/4</code> is valid).',
      modo: 'numero', clave: P.a[i][j],
      pista: 'The element ' + K('c_{ij}') + ' comes from row ' + (i + 1) + ' of ' + K('A') +
        ' times column ' + (j + 1) + ' of ' + K('B') + '.',
      explica: function () {
        var fila = A.a[i], col = [], q;
        for (q = 0; q < n; q++) col.push(B.a[q][j]);
        var det2 = alg().filaPorColumna(fila, col);
        var hh = M.paso(1, 'The dimensions match: ' + K('(' + m + '\\times ' + n + ')\\cdot(' +
          n + '\\times ' + p + ') = ' + m + '\\times ' + p) + '.');
        hh += M.paso(2, 'We take row ' + (i + 1) + ' of ' + K('A') + ' and column ' + (j + 1) +
          ' of ' + K('B') + ' and multiply term by term, then add:' + KD(det2.tex), 'ap-paso-clave');
        hh += M.paso(3, 'The complete product matrix is' + KD('A\\cdot B = ' + alg().matTex(P)));
        return hh;
      }
    };
  }

  function qPotencia(rnd) {
    var modelos = [
      [[1, 1], [0, 1]], [[1, 0], [1, 1]], [[0, 1], [1, 0]],
      [[2, 0], [0, 3]], [[1, 2], [0, 1]], [[0, 0], [1, 0]], [[1, 1], [1, 1]]
    ];
    var A = alg().matDe(elige(rnd, modelos));
    var n = dado(rnd, 2, 4);
    var P = alg().matPot(A, n);
    return {
      tipo: 'potencia',
      titulo: 'Power of a matrix',
      enun: 'Consider the matrix' + KD('A = ' + alg().matTex(A)) +
        '<p class="mtxd-txt">Calculate ' + K('A^{' + n + '}') + '.</p>',
      pide: 'Write the matrix by rows, for example <code>1 2; 3 4</code>.',
      modo: 'matriz', clave: P,
      pista: 'Multiply ' + K('A\\cdot A') + ' and keep multiplying by ' + K('A') +
        '; see if a pattern appears.',
      explica: function () {
        var PP = alg().matPotPasos(A, n);
        var hh = '';
        PP.pot.forEach(function (u, idx) {
          hh += M.paso(String(idx + 1), K('A^{' + u.k + '} = ') + KD(alg().matTex(u.M)),
            idx === PP.pot.length - 1 ? 'ap-paso-clave' : '');
        });
        if (PP.patron) hh += M.paso(String(PP.pot.length + 1), '<b>Pattern detected:</b> ' + M.texifica(PP.patron));
        hh += M.paso(String(PP.pot.length + 2), 'Powers are calculated by multiplying by ' + K('A') +
          ' over and over again; it is worth checking whether the matrix is <b>idempotent</b> (' + K('A^2 = A') +
          '), <b>nilpotent</b> (some power is the zero matrix) or <b>periodic</b>.');
        return hh;
      }
    };
  }

  function qRango(rnd) {
    var f = dado(rnd, 2, 3), c = dado(rnd, 2, 4);
    var A, caso = elige(rnd, ['libre', 'dependiente', 'proporcional']);
    if (caso === 'libre') {
      A = matNums(rnd, f, c, -4, 4);
    } else if (caso === 'proporcional') {
      var b0 = matNums(rnd, f, c, -4, 4).a.map(function (fil) { return fil.slice(); });
      var k = new Frac(dadoNoCero(rnd, -3, 3));
      b0[f - 1] = b0[0].map(function (u) { return u.por(k); });
      A = new (alg().Mat)(b0);
    } else {
      var b1 = matNums(rnd, f, c, -4, 4).a.map(function (fil) { return fil.slice(); });
      if (f >= 3) {
        b1[2] = b1[0].map(function (u, q) { return u.mas(b1[1][q]); });
      } else {
        b1[1] = b1[0].map(function (u) { return u.por(new Frac(2)); });
      }
      A = new (alg().Mat)(b1);
    }
    var r = alg().rango(A);
    return {
      tipo: 'rango',
      titulo: 'Rank of a matrix',
      enun: 'Calculate the rank of' + KD(alg().matTex(A)),
      pide: 'Write an integer, for example <code>2</code>.',
      modo: 'numero', clave: new Frac(r),
      pista: 'Row-reduce by Gauss and count the <b>non-zero rows</b> that remain.',
      explica: function () {
        var RP = alg().rangoPasos(A);
        var hh = '';
        RP.pasos.forEach(function (p, idx) {
          hh += M.paso(String(idx), '<p>' + M.texifica(p.desc || '') + '</p>' +
            (p.op ? op(p.op) : '') + KD(alg().matTex(p.M)));
        });
        hh += M.paso(String(RP.pasos.length), M.texifica(RP.resumen), 'ap-paso-clave');
        hh += M.paso(String(RP.pasos.length + 1), 'Remember the bound: ' +
          K('\\operatorname{rank}(A) \\le \\min(' + A.f + ', ' + A.c + ') = ' + Math.min(A.f, A.c)) + '.');
        return hh;
      }
    };
  }

  function qInversa(rnd) {
    var singular = rnd() < 0.35;
    if (singular) {
      var S0 = matSingular(rnd, 2);
      return {
        tipo: 'inversa',
        titulo: 'Existence of the inverse',
        enun: 'Look at the matrix' + KD('A = ' + alg().matTex(S0)) +
          '<p class=\"mtxd-txt\">Does this matrix have an inverse?</p>',
        pide: 'Answer <code>yes</code> or <code>no</code>.',
        modo: 'sino', clave: 'no',
        pista: 'Calculate the determinant: a square matrix has an inverse exactly when ' +
          'its determinant is non-zero.',
        explica: function () {
          var D = alg().detPasos(S0);
          var hh = M.paso(1, 'Calculate the determinant:' + KD(D.tex));
          hh += M.paso(2, 'We get ' + K('\\det(A) = ' + FT(D.valor)) + ', that is, <b>zero</b>.', 'ap-paso-clave');
          hh += M.paso(3, 'Moreover, ' + K('\\operatorname{rank}(A) = ' + alg().rango(S0) + ' < 2') +
            ': the rows are linearly dependent.');
          hh += M.paso(4, 'If there were ' + K('A^{-1}') + ' we would have ' + K('A\\cdot A^{-1} = I') +
            ', but the rank of a product never exceeds that of its factors: we would get ' +
            K('2 = \\operatorname{rank}(I) \\le \\operatorname{rank}(A) = 1') + ', which is impossible. ' +
            'The matrix is <b>singular</b>: it does <b>not</b> have an inverse.', 'ap-paso-clave');
          return hh;
        }
      };
    }
    var A = matRegular(rnd, 2, -4, 4);
    var inv = alg().inversa2x2(A);
    return {
      tipo: 'inversa',
      titulo: 'Calculation of the inverse matrix',
      enun: 'Consider the matrix' + KD('A = ' + alg().matTex(A)) +
        '<p class="mtxd-txt">Calculate ' + K('A^{-1}') + '. (It can have fractional entries.)</p>',
      pide: 'Write the matrix by rows, with fractions if necessary: <code>1/2 3; 0 -2</code>.',
      modo: 'matriz', clave: inv.inv,
      pista: 'For order 2: ' + K('A^{-1} = \\dfrac{1}{ad-bc}\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right)') + '.',
      explica: function () {
        var hh = M.paso(1, 'First the determinant: ' + K('\\det(A) = ad - bc = ' + FT(inv.det)) +
          ', which is non-zero, so the inverse exists.');
        hh += M.paso(2, 'We apply the order-2 formula:' + KD(inv.tex), 'ap-paso-clave');
        hh += M.paso(3, 'Check:' + KD('A\\cdot A^{-1} = ' +
          alg().matTex(alg().matProd(A, inv.inv)) + ' = I'));
        return hh;
      }
    };
  }

  function qEcuacion(rnd) {
    var tipo = elige(rnd, ['AX=B', 'XA=B', 'AX+B=C']);
    var A = matRegular(rnd, 2, -3, 3);
    var Xs = matNums(rnd, 2, 2, -3, 3);
    var B, C = null, res;
    if (tipo === 'AX=B') {
      B = alg().matProd(A, Xs);
    } else if (tipo === 'XA=B') {
      B = alg().matProd(Xs, A);
    } else {
      B = matNums(rnd, 2, 2, -3, 3);
      C = alg().matSuma(alg().matProd(A, Xs), B);
    }
    res = alg().ecuMatricial(tipo, A, B, C);
    if (!res.ok) {                                  /* red de seguridad: nunca debería pasar */
      return qInversa(rnd);
    }
    var enun = 'Solve the matrix equation ' + K(nombreEc(tipo)) + ' given' +
      KD('A = ' + alg().matTex(A) + ',\\qquad B = ' + alg().matTex(B) +
        (C ? ',\\qquad C = ' + alg().matTex(C) : ''));
    return {
      tipo: 'ecuacion',
      titulo: 'Matrix equation',
      enun: enun + '<p class=\"mtxd-txt\">What is the matrix ' + K('X') + '?</p>',
      pide: 'Write the matrix by rows, for example <code>1 2; 3 4</code>.',
      modo: 'matriz', clave: res.X,
      pista: tipo === 'XA=B'
        ? 'Matrix ' + K('A') + ' is to the <b>right</b> of ' + K('X') + ': multiply by ' +
          K('A^{-1}') + ' on the right.'
        : 'Matrix ' + K('A') + ' is to the <b>left</b> of ' + K('X') + ': multiply by ' +
          K('A^{-1}') + ' on the left.',
      explica: function () {
        var hh = '';
        res.pasos.forEach(function (p, idx) {
          hh += M.paso(String(idx + 1), M.texifica(p.desc) + (p.tex ? KD(p.tex) : ''),
            idx === res.pasos.length - 1 ? 'ap-paso-clave' : '');
        });
        hh += M.paso(String(res.pasos.length + 1), 'Remember: matrices <b>cannot be divided</b> and the ' +
          'product <b>is not commutative</b>, which is why the side you multiply on matters so much.');
        return hh;
      }
    };
  }

  /* Cuestión reproducible: misma semilla y mismo número → misma cuestión. */
  function generaCuestion(tipo, semilla, numero) {
    var s = Math.round(Number(semilla));
    if (!isFinite(s)) s = 1;
    var n = Math.max(1, Math.round(Number(numero) || 1));
    var rnd = mulberry32((s * 7919 + n * 104729) | 0);
    var t = tipo;
    if (!t || t === 'aleatorio' || CLAVES_Q.indexOf(t) < 0) {
      t = CLAVES_Q[Math.floor(rnd() * CLAVES_Q.length) % CLAVES_Q.length];
    }
    var Q;
    if (t === 'dimension') Q = qDimension(rnd);
    else if (t === 'tipos') Q = qTipos(rnd);
    else if (t === 'transpuesta') Q = qTranspuesta(rnd);
    else if (t === 'suma') Q = qSuma(rnd);
    else if (t === 'producto') Q = qProducto(rnd);
    else if (t === 'potencia') Q = qPotencia(rnd);
    else if (t === 'rango') Q = qRango(rnd);
    else if (t === 'inversa') Q = qInversa(rnd);
    else Q = qEcuacion(rnd);
    Q.numero = n;
    Q.semilla = s;
    Q.clavePregunta = s + '·' + n + '·' + Q.tipo;
    return Q;
  }

  /* Respuesta modelo de una cuestión, en texto tal y como se escribiría. */
  function respuestaModelo(Q) {
    if (Q.modo === 'numero') return fracTxt(Q.clave).replace('\u2212', '-');
    if (Q.modo === 'matriz') return alg().matTxt(Q.clave);
    return String(Q.clave);
  }

  /* Corrección de la respuesta escrita. Devuelve null si no hay respuesta
     y, si la hay, { ok, leido, msg }. Nunca lanza: los errores de lectura
     se convierten en un aviso didáctico. */
  function corrigeQ(Q, texto) {
    var s = String(texto === undefined || texto === null ? '' : texto).trim();
    if (s === '') return null;
    try {
      if (Q.modo === 'numero') {
        var f = FR(s.replace(',', '.'));
        return {
          ok: igF(f, Q.clave), leido: K(FT(f)),
          msg: 'I read the number ' + fracTxt(f) + '.'
        };
      }
      if (Q.modo === 'matriz') {
        var Mm = alg().parseMat(s);
        var mismaDim = (Mm.f === Q.clave.f && Mm.c === Q.clave.c);
        return {
          ok: mismaDim && alg().matIgual(Mm, Q.clave), leido: KD(alg().matTex(Mm)),
          msg: mismaDim ? 'I read a matrix of size ' + alg().dimTxt(Mm) + '.'
            : 'I read a matrix of size ' + alg().dimTxt(Mm) + ', but the solution has size ' +
              alg().dimTxt(Q.clave) + ': check the dimension first.'
        };
      }
      if (Q.modo === 'sino') {
        var t = s.toLowerCase().replace(/[áàä]/g, 'a').replace(/[íìï]/g, 'i').replace(/\.$/, '');
        var si = /^(yes|y|true|t|si|s)$/.test(t);
        var no = /^(no|n|false|f)$/.test(t);
        if (!si && !no) {
          throw Error('Just answer “yes” or “no” (“true” and “false” are also accepted). ' +
            'I read “' + s + '”.');
        }
        return {
          ok: (si ? 'si' : 'no') === Q.clave, leido: '<b>' + (si ? 'yes' : 'no') + '</b>',
          msg: 'I read “' + (si ? 'yes' : 'no') + '”.'
        };
      }
      /* modo 'dim': 3x2, 3 x 2, 3×2, 3,2 */
      var d = s.toLowerCase().replace(/\s+/g, '').replace(/[×*,·]/g, 'x').replace(/por/g, 'x');
      var mm = /^(\d+)x(\d+)$/.exec(d);
      if (!mm) {
        throw Error('Write the dimension in the format rows × columns, for example 3x2. ' +
          'I read “' + s + '”.');
      }
      var leido = mm[1] + 'x' + mm[2];
      return {
        ok: leido === Q.clave, leido: '<b>' + mm[1] + ' × ' + mm[2] + '</b>',
        msg: 'I read the dimension ' + mm[1] + ' × ' + mm[2] + '.'
      };
    } catch (e) {
      return {
        ok: false, leido: '', error: true,
        msg: (e && e.message) ? e.message : 'I did not understand the answer.'
      };
    }
  }

  /* ------------------------------------------------------------------
     El applet: generador aleatorio de cuestiones de TODO el tema.
     ------------------------------------------------------------------ */
  R.autoevaluacion = function (node) {
    var marcador = {};                              /* clavePregunta -> true/false */
    var verSol = false, solDe = null, vistas = {};

    function limpia(c) {
      verSol = false;
      solDe = null;
      if (c) c._corr = null;
      if (c && c.resp) c.resp.value = '';
    }

    var api = M.shell(node, 'Topic self-assessment',
      '<b>Randomly generated</b> questions on the whole topic: dimensions, matrix types, ' +
      'transpose, addition and subtraction, product, powers, rank, inverse and matrix equations. ' +
      'Type your answer in the <b>Your answer</b> box and press <b>Check</b> (or Enter). Depending on ' +
      'the question, you have to type a <b>number</b> (a fraction such as <code>3/4</code> is valid), a ' +
      '<b>matrix by rows</b> (<code>2 1; 1 1</code>, or with fractions <code>1/2 3; 0 -2</code>), ' +
      'a <b>dimension</b> (<code>3x2</code>) or simply <code>yes</code> / <code>no</code>. ' +
      'Change the <b>seed</b> to get a different set and use <b>Next question</b> to ' +
      'move on; the score keeps track of your correct answers.',
      [
        {
          id: 'tipo', label: 'Topic of the questions', type: 'select', value: 'aleatorio', ancho: '17rem',
          options: [{ value: 'aleatorio', label: 'Random (whole topic)' }].concat(TIPOS_Q)
        },
        { id: 'semilla', label: 'Seed', type: 'number', min: 1, max: 9999, value: 7, ancho: '9rem' },
        { id: 'n', label: 'Question number', type: 'number', min: 1, max: 400, value: 1, ancho: '9rem' },
        {
          id: 'resp', label: 'Your answer', type: 'text', value: '', ancho: '18rem',
          place: '3/4 · 2 1; 1 1 · 3x2 · yes'
        },
        { id: 'comprobar', label: 'Check', type: 'button', click: function (c) { c._chk = true; } },
        {
          id: 'sig', label: 'Next question', type: 'button',
          click: function (c) { c.n.value = String(Number(c.n.value || 1) + 1); limpia(c); }
        },
        {
          id: 'ant', label: 'Previous question', type: 'button',
          click: function (c) { c.n.value = String(Math.max(1, Number(c.n.value || 1) - 1)); limpia(c); }
        },
        { id: 'ver', label: 'Show the solution', type: 'button', click: function () { verSol = true; } },
        chips([
          {
            txt: 'Full review of the topic', tip: 'questions from all sections',
            set: { tipo: 'aleatorio', semilla: 7, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Review · Dimensions and types', tip: 'sections 1.1 to 1.4',
            set: { tipo: 'dimension', semilla: 12, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Review · Addition and product', tip: 'sections 1.5 to 1.8',
            set: { tipo: 'producto', semilla: 21, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Review · Powers', tip: 'section 1.9',
            set: { tipo: 'potencia', semilla: 33, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Review · Rank', tip: 'sections 1.11 to 1.13',
            set: { tipo: 'rango', semilla: 44, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Review · Inverse', tip: 'sections 1.14 to 1.15',
            set: { tipo: 'inversa', semilla: 55, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Review · Matrix equations', tip: 'section 1.16',
            set: { tipo: 'ecuacion', semilla: 66, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Random seed', tip: 'a different set',
            set: { n: 1 },
            extra: function (c) {
              c.semilla.value = String(1 + Math.floor(Math.random() * 9000));
              limpia(c);
            }
          },
          {
            txt: 'Reset the score', tip: 'reset the score to zero',
            set: { n: 1 },
            extra: function (c) { marcador = {}; vistas = {}; limpia(c); }
          }
        ])
      ],
      safe(function (v, ctl) {
        var Q = generaCuestion(v.tipo, v.semilla, v.n);
        if (verSol) { solDe = Q.clavePregunta; verSol = false; }
        var ver = solDe === Q.clavePregunta;
        if (ver) vistas[Q.clavePregunta] = true;
        /* solo se corrige con «Comprobar» o Intro */
        var texto = String(v.resp === undefined ? '' : v.resp).trim();
        if (ctl._chk) { ctl._chk = false; ctl._corr = Q.clavePregunta + '|' + texto; }
        var C = ctl._corr === Q.clavePregunta + '|' + texto ? corrigeQ(Q, v.resp) : null;

        var h = '<div class="ap-enun"><b>Question ' + Q.numero + ' · ' + M.esc(Q.titulo) + '</b>' +
          '<div class="mtxd-ref">seed ' + Q.semilla + ' · topic: ' + M.esc(nombreQ(Q.tipo)) + '</div>' +
          M.texifica(Q.enun) + '</div>';
        h += parrafo('<b>How to answer:</b> ' + Q.pide);

        if (!C) {
          h += aviso(texto === ''
            ? 'Type your answer in the <b>Your answer</b> box and press <b>Check</b> (or Enter). If you get stuck, tap <b>Show the solution</b> for a step-by-step explanation.'
            : 'Press <b>Check</b> (or Enter) to mark your answer.');
          h += pista(Q.pista);
        } else if (C.error) {
          h += aviso('<b>I could not read your answer.</b> ' + M.esc(C.msg));
          h += pista(Q.pista);
        } else {
          if (marcador[Q.clavePregunta] === undefined && !vistas[Q.clavePregunta]) marcador[Q.clavePregunta] = C.ok;
          h += C.ok
            ? bien('<b>Correct.</b> ' + C.msg)
            : mal('<b>Not yet.</b> ' + C.msg + ' Try again or tap <b>Show the solution</b>.');
          if (C.leido) {
            h += '<div class=\"mtxd-caja\"><span class=\"mtxd-et\">your answer:</span> ' + C.leido + '</div>';
          }
          if (!C.ok) h += pista(Q.pista);
        }

        if (ver) {
          h += titulo('Step-by-step solution');
          h += Q.explica();
          h += '<div class=\"mtxd-solucion\"><b>Correct answer:</b> <code>' +
            M.esc(respuestaModelo(Q)) + '</code></div>';
        }

        var claves = Object.keys(marcador);
        var aciertos = 0, i;
        for (i = 0; i < claves.length; i++) if (marcador[claves[i]]) aciertos++;
        var fallos = claves.length - aciertos;

        h += M.resultado(aciertos + ' / ' + claves.length, 'questions right first time');
        h += figMarcador(aciertos, fallos);
        h += M.kvs([
          'topic = <b>' + M.esc(nombreQ(Q.tipo)) + '</b>',
          'question = <b>' + Q.numero + '</b>',
          'seed = <b>' + Q.semilla + '</b>',
          'answered = <b>' + claves.length + '</b>',
          'correct = <b>' + aciertos + '</b>',
          'wrong = <b>' + fallos + '</b>'
        ]);
        h += parrafo('The score counts the first answer you check for each question (if you ask for the solution first, it does not count). With the <b>same seed</b> you always get the same questions, so you can repeat the set or share it with a classmate.');
        return h;
      }, 'Write the answer in the format the question asks for: a number like <code>3/4</code>, ' +
        'a matrix like <code>2 1; 1 1</code>, a dimension like <code>3x2</code> or <code>yes</code> / <code>no</code>.'));
    ['resp'].forEach(function (id) {
      api.ctl[id].addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); api.ctl._chk = true; api.run(); }
      });
    });
    return api;
  };

  /* ==================================================================
     9 · gancho de pruebas (lo usa /tests/test-mod-d.js; no se ve en la web)
     ================================================================== */
  M.dTest = {
    cuestion: generaCuestion,
    corrige: corrigeQ,
    modelo: respuestaModelo,
    despejaQ: preguntaDespeje,
    errorTipico: errorTipico,
    tiposQ: CLAVES_Q,
    tiposDespeje: TIPOS_DESPEJE
  };

  M.extraD = true;
  if (M.monta) M.monta();
})();
