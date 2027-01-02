/* =====================================================================
   mtx-applets-d.js · Módulo D del Tema 1 «Matrices»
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
      texto llano («det = −3», «rg = 2», «no tiene inversa») con el signo
      menos tipográfico U+2212. Las fórmulas bonitas van fuera, en el pie
      de la figura.
   4. Convención española: coma decimal en los textos y {,} dentro de
      KaTeX.
   5. Ninguna entrada mala rompe la página: todo el cómputo va envuelto en
      safe(), que convierte cualquier Error en un aviso explicativo dentro
      del applet, con un ejemplo copiable de entrada correcta.
   6. El título lo pone M.shell como «Applet · <titulo>»: los applets NO
      se numeran.

   Clases CSS propias: prefijo `mtxd-`, añadidas al final de
   mtx-applets.css sin tocar ninguna regla anterior.
   ===================================================================== */
(function () {
  'use strict';

  var M = window.MTX;
  if (!M) {
    if (window.console && console.error) {
      console.error('matrius mtx-applets-d.js necessita mtx-applets.js carregat abans.');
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
      throw Error('No s\'ha carregat la capa d\'àlgebra matricial (mtx-applets-alg.js). ' +
        'Recarrega la pàgina; si l\'avís segueix, avisa el professor.');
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
     «8/5», «−3/5», «2». Signo menos tipográfico U+2212. */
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
          ? '<div class="mx-bad mtxd-err">No hi ha res a mostrar encara: revisa les dades que has escrit. ' +
            (ayuda || EJEMPLO) + '</div>'
          : h;
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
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
  function pista(html) { return '<p class="mtxd-pista"><b>Pista:</b> ' + html + '</p>'; }
  function bien(html) { return '<p class="ap-ok mtxd-bien">' + html + '</p>'; }
  function mal(html) { return '<p class="ap-ko mtxd-mal">' + html + '</p>'; }
  function op(tex) { return '<div class="mtxd-op">' + KD(tex) + '</div>'; }

  var EJEMPLO = 'Escriu la matriu per files: <code>2 1; 1 1</code> (o una fila per línia). ' +
    'Pots utilitzar fraccions: <code>1/2 3; 0 -2</code>.';

  /* ------------------------------------------------------------------
     Lectura de matrices con límites de tamaño y avisos didácticos.
     ------------------------------------------------------------------ */
  function leeM(txtIn, etiqueta, maxF, maxC) {
    etiqueta = etiqueta || 'la matriu';
    var s = String(txtIn === undefined || txtIn === null ? '' : txtIn).trim();
    if (s === '') {
      throw Error('Escriu ' + etiqueta + ' per files, separant els elements amb espais i les ' +
        'files amb «;» o amb un salt de línia. Per exemple: 2 1; 1 1. També valen les fraccions: 1/2 3; 0 -2.');
    }
    var A = alg().parseMat(s);
    if (maxF && A.f > maxF) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxF + ' files i has escrit ' + A.f +
        '. Suprimeix alguna fila: així la matriu es veu gran i llegible en pantalla.');
    }
    if (maxC && A.c > maxC) {
      throw Error('Aquest applet treballa amb un màxim de ' + maxC + ' columnes i has escrit ' + A.c +
        '. Suprimeix alguna columna perquè la matriu es vegi bé.');
    }
    return A;
  }

  /* Lee una matriz y EXIGE que sea cuadrada, con explicación si no lo es. */
  function leeCuadrada(txtIn, etiqueta, maxN) {
    var A = leeM(txtIn, etiqueta, maxN || 4, maxN || 4);
    if (A.f !== A.c) {
      throw Error('Només les matrius QUADRADES poden tenir inversa, i ' + etiqueta + ' és de ' +
        A.f + '×' + A.c + '. La inversa ha de complir A·A⁻¹ = A⁻¹·A = I, i perquè els dos ' +
        'productes existeixin i donin la mateixa matriu identitat fan falta tantes files com columnes. ' +
        'Prova amb 2 1; 1 1.');
    }
    return A;
  }

  /* Lee una matriz de orden exactamente n. */
  function leeOrden(txtIn, etiqueta, n) {
    var A = leeCuadrada(txtIn, etiqueta, 4);
    if (A.f !== n) {
      throw Error('Aquest applet necessita ' + etiqueta + ' d\'ordre ' + n + ' i has escrit una d\'ordre ' +
        A.f + '. Escriu ' + n + ' files amb ' + n + ' elements cadascuna, per exemple 2 1; 1 1.');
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
    b += M.txt(W / 2, 52, 'Quan una matriu quadrada té inversa', { size: 24, weight: '700', fill: COL.azulOsc });

    var cajas = [
      {
        x: 60, tit: 'MATRIU REGULAR', activa: regular, col: COL.verde,
        l1: 'det diferent de 0', l2: 'rang = ordre', l3: 'SÍ té inversa'
      },
      {
        x: 480, tit: 'MATRIU SINGULAR', activa: !regular, col: COL.rojo,
        l1: 'det = 0', l2: 'rang menor que l\'ordre', l3: 'NO té cap inversa'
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

    b += M.txt(W / 2, 356, info.ordenTxt || ('La matriu és d\'ordre ' + info.orden), { size: 21, weight: '700', fill: COL.azulOsc });
    b += M.txt(W / 2, 398, 'determinant = ' + info.detTxt + '   i   rang = ' + info.rango,
      { size: 21, weight: '700', fill: regular ? COL.verde : COL.rojo });
    b += M.txt(W / 2, 440, regular ? 'conclusió: és regular i té inversa'
      : 'conclusió: és singular i no té inversa',
      { size: 20, weight: '600', fill: regular ? COL.verde : COL.rojo });
    return M.svgWrap(b, W, H, 'Veredicte: matriu regular o singular',
      'El criteri és únic: ' + K('\\det(A) \\ne 0 \\iff \\operatorname{rg}(A) = n \\iff \\text{existeix } A^{-1}') + '.');
  }

  /* Barra de avance del método de Gauss-Jordan. */
  function figAvance(hechas, faltan, listo, singular) {
    var W = 900, H = 300, b = '';
    var total = Math.max(1, hechas + faltan);
    var frac = Math.min(1, hechas / total);
    b += M.rect(0, 0, W, H, '#ffffff', '#e3e9ef', { r: 10 });
    b += M.txt(W / 2, 50, 'Camí de la matriu ampliada cap a la identitat',
      { size: 23, weight: '700', fill: COL.azulOsc });
    b += M.rect(70, 96, 760, 54, '#eef4fc', '#b3c7e6', { r: 10, sw: 2 });
    b += M.rect(70, 96, Math.max(6, 760 * frac), 54,
      singular ? '#ef9a9a' : (listo ? '#a5d6a7' : '#90caf9'),
      singular ? COL.rojo : (listo ? COL.verde : COL.azul), { r: 10, sw: 2 });
    b += M.txt(70, 190, 'a l\'esquerra: la matriu A', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
    b += M.txt(830, 190, 'a la dreta: la identitat I', { size: 19, weight: '700', fill: COL.texto, anchor: 'end' });
    b += M.txt(W / 2, 240, singular
      ? 'ha aparegut una fila de zeros: la matriu és singular'
      : (listo ? 'ja s\'ha arribat a la identitat: a la dreta hi ha la inversa'
        : 'elements del bloc esquerre que falten per col·locar: ' + faltan),
      { size: 21, weight: '700', fill: singular ? COL.rojo : (listo ? COL.verde : COL.azul) });
    b += M.txt(W / 2, 278, 'operacions aplicades: ' + hechas, { size: 19, weight: '600', fill: COL.gris });
    return M.svgWrap(b, W, H, 'Avanç del mètode de Gauss-Jordan',
      'L\'objectiu és transformar ' + K('(A \\mid I)') + ' en ' + K('(I \\mid A^{-1})') +
      ' usant només operacions elementals de files.');
  }

  /* Marcador de aciertos y fallos. */
  function figMarcador(aciertos, fallos) {
    var W = 900, H = 400, b = '';
    var total = Math.max(1, aciertos + fallos);
    var base = 300, alto = 170;
    b += M.rect(0, 0, W, H, '#ffffff', '#e3e9ef', { r: 10 });
    b += M.txt(W / 2, 48, 'Marcador de l\'autoavaluació', { size: 23, weight: '700', fill: COL.azulOsc });
    var barras = [
      { x: 200, v: aciertos, col: COL.verde, fondo: '#e8f5e9', et: 'encerts' },
      { x: 560, v: fallos, col: COL.rojo, fondo: '#fdecea', et: 'errors' }
    ];
    barras.forEach(function (br) {
      var h = Math.max(8, alto * br.v / total);
      b += M.rect(br.x, base - h, 150, h, br.fondo, br.col, { r: 8, sw: 3 });
      b += M.txt(br.x + 75, base - h - 18, String(br.v), { size: 24, weight: '700', fill: br.col });
      b += M.txt(br.x + 75, base + 36, br.et, { size: 20, weight: '700', fill: COL.texto });
    });
    b += M.txt(W / 2, base + 84, 'respostes: ' + (aciertos + fallos) +
      '   · percentatge d\'encerts: ' + Math.round(100 * aciertos / total) + ' %',
      { size: 20, weight: '600', fill: COL.gris });
    return M.svgWrap(b, W, H, 'Marcador d\'encerts i errors',
      'El marcador desa una sola resposta per qüestió: la primera que comprovis.');
  }

  /* ==================================================================
     2 · Tema 1.14 · ¿cuándo tiene inversa una matriz?
     ================================================================== */
  R.inversaExiste = function (node) {
    return M.shell(node, 'Quan té inversa una matriu?',
      'Escriu una matriu <b>quadrada</b> per files: <code>2 1; 1 1</code> (o una fila per línia). ' +
      'Pots utilitzar fraccions: <code>1/2 3; 0 -2</code> i decimals amb coma: <code>0,5 1; 2 3</code>. ' +
      'L\'applet calcula el <b>determinant</b> amb els passos, el <b>rang</b> i dona el veredicte: ' +
      'matriu <b>regular</b> (té inversa) o <b>singular</b> (no la té). Prova els escenaris de ' +
      'matrius <i>gairebé singulars</i>: n\'hi ha prou amb canviar un nombre perquè el determinant s\'anul·li.',
      [
        {
          id: 'A', label: 'Matriu A (una fila per línia)', type: 'textarea', rows: 4,
          value: '2 1\n1 1', ancho: '16rem'
        },
        {
          id: 'verInv', label: 'Ensenya la inversa si existeix', type: 'check', value: true, ancho: '13rem'
        },
        chips([
          { txt: 'Regular senzilla · det = 1', tip: 'inversa de nombres enters', set: { A: '2 1\n1 1' } },
          { txt: 'Inversa amb fraccions · det = 2', tip: 'apareixen 1/2 i −3/2', set: { A: '4 6\n1 2' } },
          { txt: 'Gairebé singular · det = −1', tip: 'a punt de perdre la inversa', set: { A: '1 2\n3 5' } },
          { txt: 'Singular · files proporcionals', tip: 'F₂ = 2F₁, det = 0', set: { A: '1 2\n2 4' } },
          { txt: 'Singular 3×3 · F₃ = F₁ + F₂', tip: 'rang 2 en una matriu d\'ordre 3', set: { A: '1 2 3\n2 1 0\n3 3 3' } },
          { txt: 'Regular 3×3', tip: 'det diferent de 0', set: { A: '1 2 3\n0 1 4\n5 6 0' } },
          { txt: 'Identitat d\'ordre 3', tip: 'és la seva pròpia inversa', set: { A: '1 0 0\n0 1 0\n0 0 1' } },
          { txt: 'Triangular amb un 0 a la diagonal', tip: 'det = 0 encara que sembli inofensiva', set: { A: '2 5 1\n0 0 7\n0 0 3' } },
          { txt: 'Matriu nul·la', tip: 'el cas extrem', set: { A: '0 0\n0 0' } },
          { txt: 'No quadrada (avís)', tip: 'una matriu 2×3 no pot tenir inversa', set: { A: '1 2 3\n4 5 6' } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu A', 4, 4);
        if (A.f !== A.c) {
          /* No es un error del alumno: es un caso que conviene explicar. */
          return caja('Matriu A, de dimensió ' + alg().dimTxt(A), alg().matTex(A)) +
            mal('<b>Aquesta matriu no pot tenir inversa: no és quadrada.</b>') +
            parrafo('La inversa es defineix per la condició ' + K('A\\cdot A^{-1} = A^{-1}\\cdot A = I') +
              '. Si ' + K('A') + ' és de ' + alg().dimTxt(A) + ', perquè existeixi el producte ' +
              K('A\\cdot X') + ' la matriu ' + K('X') + ' hauria de ser de ' + A.c + '×' + A.f +
              ', i llavors ' + K('A\\cdot X') + ' seria d\'ordre ' + A.f + ' mentre que ' +
              K('X\\cdot A') + ' seria d\'ordre ' + A.c + ': <b>dues identitats de mides diferents</b>. ' +
              'Per això la inversa només es defineix per a matrius <b>quadrades</b>.') +
            pista('Suprimeix una columna o afegeix una fila i torna a provar, per exemple amb ' +
              '<code>2 1; 1 1</code>.') +
            figVeredicto({
            regular: false, orden: A.f, rango: alg().rango(A), detTxt: 'no existeix',
            ordenTxt: 'La matriu és de dimensió ' + A.f + ' per ' + A.c + ', no és quadrada'
          });
        }
        var n = A.f;
        var C = alg().clasifica(A);
        var D = alg().det(A);
        var DP = alg().detPasos(A);
        var r = C.rango;
        var regular = !cero(D);

        var h = caja('Matriu A, quadrada d\'ordre ' + n, alg().matTex(A));

        h += titulo('Pas 1 · el determinant');
        h += parrafo('El determinant és el nombre que decideix tot. Per a l\'ordre 2 és ' +
          K('ad - bc') + '; per a l\'ordre 3 s\'usa la regla de Sarrus; per a ordres majors, el ' +
          'desenvolupament per una fila.');
        h += caja('Càlcul del determinant', DP.tex);
        h += M.resultado(K('\\det(A) = ' + FT(D)), 'determinant de la matriu');

        h += titulo('Pas 2 · el rang');
        var RP = alg().rangoPasos(A);
        h += parrafo('Esglaonant per Gauss ' + (RP.rango === 1 ? 'queda ' : 'queden ') + K(String(RP.rango)) + (RP.rango === 1 ? ' fila no nul·la, ' : ' files no nul·les, ') +
          'així que ' + K('\\operatorname{rg}(A) = ' + r) + '. El rang d\'una matriu d\'ordre ' + n +
          ' mai pot passar de ' + K(String(n)) + '.');
        h += caja('Forma esglaonada, amb els pivots marcats',
          alg().matTex(RP.fin, { marca: RP.pivotes }));

        h += titulo('Pas 3 · el veredicte');
        h += M.tabla(['Criteri', 'Valor', 'Lectura'], [
          [K('\\det(A)'), K(FT(D)), regular ? 'diferent de zero' : 'igual a zero'],
          [K('\\operatorname{rg}(A)'), K(String(r)), r === n ? 'màxim: ' + K(String(n)) : 'menor que ' + K(String(n))],
          ['Files', r === n ? 'independents' : 'dependents',
            r === n ? 'no en sobra cap' : 'alguna és combinació lineal de les altres'],
          ['Tipus', regular ? M.badge('regular', 'si') : M.badge('singular', 'no'),
            regular ? 'té inversa' : 'no té inversa']
        ]);

        h += figVeredicto({
          regular: regular, orden: n, rango: r,
          detTxt: fracTxt(D)
        });

        if (regular) {
          h += bien('La matriu és <b>regular</b>: el seu determinant no és zero i el seu rang és màxim, ' +
            'per tant existeix una única matriu ' + K('A^{-1}') + ' que compleix ' +
            K('A\\cdot A^{-1} = A^{-1}\\cdot A = I') + '.');
          var inv = alg().inversa(A);
          if (v.verInv && inv.existe) {
            h += caja('La inversa, calculada per Gauss-Jordan', alg().matTex(inv.inv));
            h += caja('Comprovació', 'A\\cdot A^{-1} = ' + alg().matTex(alg().matProd(A, inv.inv)) +
              ' = I \\quad \\checkmark');
            h += parrafo('Fixa\'t en si han sortit fraccions: això passa sempre que el determinant ' +
              'no val ' + K('\\pm 1') + ', perquè al final cal dividir per ell.');
          } else if (!v.verInv) {
            h += aviso('Marca la casella <b>Ensenya la inversa si existeix</b> per a veure la matriu ' +
              K('A^{-1}') + ' i la comprovació del producte.');
          }
        } else {
          h += mal('La matriu és <b>singular</b>: ' + K('\\det(A) = 0') + ' i ' +
            K('\\operatorname{rg}(A) = ' + r + ' < ' + n) + ', de manera que <b>no té cap inversa</b>.');
          h += titulo('Per què una matriu singular no pot tenir inversa?');
          h += M.paso(1, 'Suposem que existís una matriu ' + K('X') + ' amb ' + K('A\\cdot X = I') + '.');
          h += M.paso(2, 'El rang d\'un producte mai supera el rang de cada factor: ' +
            KD('\\operatorname{rg}(A\\cdot X) \\le \\operatorname{rg}(A) = ' + r));
          h += M.paso(3, 'Però ' + K('\\operatorname{rg}(I) = ' + n) + ', perquè la identitat té ' +
            n + ' pivots. Tindríem ' + K(n + ' \\le ' + r) + ', que és fals.', 'ap-paso-clave');
          h += M.paso(4, 'Contradicció: aquesta ' + K('X') + ' no existeix. Una matriu amb files ' +
            'dependents «perd informació» i aquesta pèrdua no es pot desfer multiplicant.', 'ap-paso-clave');
          h += parrafo('Dit d\'una altra manera: en esglaonar apareix una fila de zeros, i cap operació ' +
            'elemental pot convertir una fila de zeros en una fila de la identitat.');
        }

        h += M.kvs([
          'ordre = <b>' + n + '</b>',
          'det(A) = <b>' + fracTxt(D) + '</b>',
          'rg(A) = <b>' + r + '</b>',
          'tipus = <b>' + (regular ? 'regular' : 'singular') + '</b>',
          'traça = <b>' + fracTxt(C.traza) + '</b>'
        ]);
        h += parrafo('<b>Per a l\'examen.</b> La resposta es justifica sempre igual: es calcula ' +
          K('\\det(A)') + '; si surt diferent de zero, s\'afirma que la matriu és regular i <i>per això</i> ' +
          'té inversa; si surt zero s\'afirma que és singular i <i>per això</i> no la té. En les ' +
          'matrius amb paràmetre, els valors que anul·len el determinant són justament aquells per ' +
          'als quals la inversa no existeix.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     3 · Tema 1.14 · la inversa por definición
     ================================================================== */
  R.inversaDef = function (node) {
    return M.shell(node, 'La inversa per definició',
      'La definició diu que ' + K('A^{-1}') + ' és la matriu ' + K('X') + ' que compleix ' +
      K('A\\cdot X = I') + '. Aquí es planteja aquesta igualtat amb les incògnites ' +
      K('x,\\, y,\\, z,\\, t') + ' de ' + K('X') + ' i es resolen els dos sistemes que surten, un per ' +
      'cada columna de la identitat. Escriu una matriu <b>d\'ordre 2</b> per files: <code>2 1; 1 1</code> ' +
      '(o una fila per línia). Pots utilitzar fraccions: <code>1/2 3; 0 -2</code>.',
      [
        {
          id: 'A', label: 'Matriu A (ordre 2)', type: 'textarea', rows: 3,
          value: '2 1\n1 1', ancho: '15rem'
        },
        {
          id: 'ver', label: 'Mira també la comprovació X·A = I', type: 'check', value: true, ancho: '15rem'
        },
        chips([
          { txt: 'Inversa entera · det = 1', tip: 'tot surt rodó', set: { A: '2 1\n1 1' } },
          { txt: 'Inversa amb fraccions · det = 2', tip: 'apareixen 1/2 i −3/2', set: { A: '4 6\n1 2' } },
          { txt: 'Amb un element nul', tip: 'sistema esglaonat de sortida', set: { A: '3 0\n2 1' } },
          { txt: 'Amb nombres negatius', tip: 'compte amb els signes', set: { A: '-1 2\n3 -4' } },
          { txt: 'Entrades fraccionàries', tip: 'la matriu de partida ja porta fraccions', set: { A: '1/2 3\n0 -2' } },
          { txt: 'Singular · sistemes incompatibles', tip: 'F₂ = 2F₁, no hi ha inversa', set: { A: '1 2\n2 4' } },
          { txt: 'Identitat', tip: 'és la seva pròpia inversa', set: { A: '1 0\n0 1' } },
          { txt: 'Matriu d\'ordre 3 (avís)', tip: 'sortirien nou incògnites', set: { A: '1 2 3\n0 1 4\n5 6 0' } }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'la matriu A', 4);
        var n = A.f;
        var h = caja('Matriu A', alg().matTex(A));

        if (n !== 2) {
          h += aviso('Aquest applet planteja la definició amb les incògnites escrites una a una, i per ' +
            'això l\'ordre 2 és la grandària còmoda: surten <b>4 incògnites</b> i <b>2 sistemes</b>. La teva matriu ' +
            'és d\'ordre ' + n + ', així que hi hauria ' + (n * n) + ' incògnites i ' + n + ' sistemes de ' + n +
            ' equacions cadascun. És exactament el que fa el mètode de <b>Gauss-Jordan</b>, que ' +
            'resol els ' + n + ' sistemes alhora sobre la matriu ampliada ' + K('(A\\mid I)') + '.');
          var iv = alg().inversa(A);
          if (iv.existe) {
            h += caja('Resultat per Gauss-Jordan (usa l\'applet del mètode)', alg().matTex(iv.inv));
          } else {
            h += mal('A més, aquesta matriu és singular: ' + M.texifica(iv.motivo));
          }
          h += parrafo('Escriu una matriu d\'ordre 2, per exemple <code>2 1; 1 1</code>, per a veure el ' +
            'plantejament complet amb ' + K('x,\\,y,\\,z,\\,t') + '.');
          return h;
        }

        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var D = alg().det(A);

        h += titulo('Pas 1 · escrivim la incògnita');
        h += parrafo('Busquem una matriu ' + K('X') + ' del mateix ordre (si no, el producte ' +
          K('A\\cdot X') + ' no seria una matriu quadrada d\'ordre 2). Li posem nom als seus quatre ' +
          'elements:');
        h += caja('La incògnita', 'X = \\left(\\begin{array}{cc} x & y \\\\ z & t \\end{array}\\right)');
        h += caja('La condició de la definició',
          'A\\cdot X = ' + alg().matTex(A) + '\\left(\\begin{array}{cc} x & y \\\\ z & t \\end{array}\\right) = ' +
          '\\left(\\begin{array}{cc} 1 & 0 \\\\ 0 & 1 \\end{array}\\right)');

        h += titulo('Pas 2 · fem el producte i comparem element a element');
        h += caja('El producte, sense calcular encara',
          'A\\cdot X = \\left(\\begin{array}{cc} ' +
          comb2(a, 'x', b, 'z') + ' & ' + comb2(a, 'y', b, 't') + ' \\\\ ' +
          comb2(c, 'x', d, 'z') + ' & ' + comb2(c, 'y', d, 't') + ' \\end{array}\\right)');
        h += parrafo('Dues matrius són iguals quan ho són element a element. Les quatre igualtats ' +
          'se separen soles en <b>dos sistemes independents</b>: un amb les incògnites de la primera ' +
          'columna de ' + K('X') + ' i un altre amb les de la segona. I no és casualitat: cada columna de ' +
          K('X') + ' s\'aparella amb una columna de la identitat.');

        var sist = [
          {
            nom: 'Primer sistema (primera columna de X)', inc: ['x', 'z'], ind: [1, 0],
            tex: '\\begin{cases} ' + comb2(a, 'x', b, 'z') + ' = 1 \\\\ ' +
              comb2(c, 'x', d, 'z') + ' = 0 \\end{cases}'
          },
          {
            nom: 'Segon sistema (segona columna de X)', inc: ['y', 't'], ind: [0, 1],
            tex: '\\begin{cases} ' + comb2(a, 'y', b, 't') + ' = 0 \\\\ ' +
              comb2(c, 'y', d, 't') + ' = 1 \\end{cases}'
          }
        ];

        var sols = [], incompatible = false;
        sist.forEach(function (S, q) {
          h += titulo('Pas ' + (3 + q) + ' · ' + S.nom);
          h += caja(S.nom, S.tex);
          var amp = alg().matAmpliada(A, S.ind.map(function (u) { return new Frac(u); }));
          var G = alg().gauss(amp, { aug: 1, jordan: true });
          h += parrafo('Ho resolem per Gauss-Jordan sobre la matriu ampliada del sistema. La línia ' +
            'vertical separa els coeficients dels termes independents.');
          G.pasos.forEach(function (p, idx) {
            h += M.paso(String(idx),
              '<p>' + M.texifica(p.desc || '') + '</p>' +
              (p.op ? op(p.op) : '') +
              '<div class="mtxd-caja">' + KD(alg().matTex(p.M, { aug: 1 })) + '</div>',
              idx === 0 ? 'mtxd-paso0' : '');
          });
          if (G.rango < 2) {
            incompatible = true;
            h += mal('Aquest sistema <b>no té solució única</b>: en esglaonar ha quedat una fila de ' +
              'zeros en la part dels coeficients. La matriu ' + K('A') + ' és singular i les ' +
              'incògnites ' + K(S.inc[0]) + ' i ' + K(S.inc[1]) + ' no es poden determinar.');
            sols.push(null);
          } else {
            var s0 = G.fin.a[0][2], s1 = G.fin.a[1][2];
            h += bien('Solució: ' + K(S.inc[0] + ' = ' + FT(s0)) + ' i ' + K(S.inc[1] + ' = ' + FT(s1)) + '.');
            sols.push([s0, s1]);
          }
        });

        if (incompatible || cero(D)) {
          h += titulo('Conclusió');
          h += mal('La matriu és <b>singular</b> (' + K('\\det(A) = ' + FT(D)) + '), així que l\'equació ' +
            K('A\\cdot X = I') + ' <b>no té solució</b>: no existeix la inversa. Comprova que les dues ' +
            'files de ' + K('A') + ' són proporcionals: la segona no aporta informació nova i per això ' +
            'els sistemes es queden «coixos».');
          h += parrafo('Això ensenya una cosa important: la inversa no és un càlcul que a vegades surt malament, ' +
            'sinó la solució d\'una equació matricial que a vegades <b>no existeix</b>.');
          return h;
        }

        var X = alg().matDe([[sols[0][0], sols[1][0]], [sols[0][1], sols[1][1]]]);
        h += titulo('Pas 5 · muntem la matriu X');
        h += parrafo('Cada sistema ha donat una <b>columna</b> de ' + K('X') + ': el primer dona ' +
          K('x') + ' i ' + K('z') + ' (primera columna) i el segon dona ' + K('y') + ' i ' + K('t') +
          ' (segona columna).');
        h += caja('La inversa obtinguda per definició', 'A^{-1} = X = ' + alg().matTex(X));

        h += titulo('Pas 6 · comprovació pels dos costats');
        h += caja('Per l\'esquerra', 'A\\cdot X = ' + alg().matTex(A) + alg().matTex(X) + ' = ' +
          alg().matTex(alg().matProd(A, X)) + ' \\quad \\checkmark');
        if (v.ver) {
          h += caja('Per la dreta', 'X\\cdot A = ' + alg().matTex(X) + alg().matTex(A) + ' = ' +
            alg().matTex(alg().matProd(X, A)) + ' \\quad \\checkmark');
          h += parrafo('Hem imposat només ' + K('A\\cdot X = I') + ' i ha sortit gratis ' +
            K('X\\cdot A = I') + '. En matrius quadrades això passa sempre, encara que el ' +
            'producte no sigui commutatiu en general: la inversa commuta amb la seva matriu.');
        } else {
          h += aviso('Marca la casella per a veure també la comprovació ' + K('X\\cdot A = I') +
            ', que no és evident perquè el producte de matrius no és commutatiu.');
        }
        h += M.kvs([
          'det(A) = <b>' + fracTxt(D) + '</b>',
          'x = <b>' + fracTxt(X.a[0][0]) + '</b>',
          'y = <b>' + fracTxt(X.a[0][1]) + '</b>',
          'z = <b>' + fracTxt(X.a[1][0]) + '</b>',
          't = <b>' + fracTxt(X.a[1][1]) + '</b>'
        ]);
        h += parrafo('Aquest mètode és correcte però lent: per a l\'ordre 3 caldria resoldre ' +
          '<b>tres</b> sistemes de tres equacions. Per això s\'usa Gauss-Jordan, que els resol ' +
          'tots alhora sobre ' + K('(A\\mid I)') + '.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     4 · Tema 1.14 · fórmula rápida de la inversa de orden 2
     ================================================================== */
  R.inversa2x2 = function (node) {
    return M.shell(node, 'Fórmula ràpida de la inversa d\'ordre 2',
      'Per a l\'ordre 2, i <b>només</b> per a l\'ordre 2, hi ha una fórmula que s\'aprèn de memòria: s\'' +
      'intercanvien els elements de la diagonal principal, es canvia el signe als de la secundària i ' +
      'es divideix tot pel determinant. Escriu la matriu per files: <code>2 1; 1 1</code> ' +
      '(o una fila per línia). Pots utilitzar fraccions: <code>1/2 3; 0 -2</code>.',
      [
        {
          id: 'A', label: 'Matriu A (ordre 2)', type: 'textarea', rows: 3,
          value: '4 6\n1 2', ancho: '15rem'
        },
        chips([
          { txt: 'Inversa amb fraccions · det = 2', tip: 'la fórmula obliga a dividir', set: { A: '4 6\n1 2' } },
          { txt: 'Inversa entera · det = 1', tip: 'no apareixen fraccions', set: { A: '2 1\n1 1' } },
          { txt: 'det = −1', tip: 'ull amb els signes', set: { A: '1 2\n3 5' } },
          { txt: 'Amb negatius', tip: 'doble canvi de signe', set: { A: '-1 2\n3 -4' } },
          { txt: 'Simètrica', tip: 'la seva inversa també ho és', set: { A: '2 1\n1 3' } },
          { txt: 'Diagonal', tip: 'la inversa són els inversos', set: { A: '3 0\n0 -2' } },
          { txt: 'Entrades fraccionàries', tip: 'fraccions dins i fora', set: { A: '1/2 3\n0 -2' } },
          { txt: 'Singular · det = 0', tip: 'la fórmula demana dividir per 0', set: { A: '1 2\n2 4' } },
          { txt: 'Ordre 3 (avís)', tip: 'la fórmula NO val', set: { A: '1 2 3\n0 1 4\n5 6 0' } }
        ])
      ],
      safe(function (v) {
        var A = leeM(v.A, 'la matriu A', 4, 4);
        var h = caja('Matriu A, de dimensió ' + alg().dimTxt(A), alg().matTex(A));

        if (A.f !== 2 || A.c !== 2) {
          h += mal('<b>Aquesta fórmula val només per a matrius d\'ordre 2</b> i la teva és de ' +
            alg().dimTxt(A) + '. No existeix cap fórmula tan curta per a l\'ordre 3: allí cal ' +
            'usar Gauss-Jordan (o la matriu adjunta, que s\'estudia amb els determinants). És un dels' +
            ' errors més repetits: aplicar «canvi la diagonal i canvi els signes» a una matriu ' +
            'd\'ordre 3 dona un disbarat.');
          if (A.f === A.c) {
            var iv = alg().inversa(A);
            h += iv.existe
              ? caja('El correcte per a aquest ordre: Gauss-Jordan', 'A^{-1} = ' + alg().matTex(iv.inv))
              : aviso(M.texifica(iv.motivo));
          }
          h += parrafo('Escriu una matriu d\'ordre 2, per exemple <code>4 6; 1 2</code>.');
          return h;
        }

        var a = A.a[0][0], b = A.a[0][1], c = A.a[1][0], d = A.a[1][1];
        var res = alg().inversa2x2(A);

        h += titulo('Pas 1 · posem nom als quatre elements');
        h += caja('La plantilla de la fórmula',
          'A = \\left(\\begin{array}{cc} a & b \\\\ c & d \\end{array}\\right) \\quad\\Longrightarrow\\quad ' +
          'a = ' + FT(a) + ',\\; b = ' + FT(b) + ',\\; c = ' + FT(c) + ',\\; d = ' + FT(d));
        h += M.tabla(['Element', 'Posició', 'Valor', 'Paper a la fórmula'], [
          [K('a'), K(aTex(0, 0)) + ' · diagonal principal', K(FT(a)), 'passa a la cantonada de baix a la dreta'],
          [K('b'), K(aTex(0, 1)) + ' · diagonal secundària', K(FT(b)), 'es queda en el seu lloc amb el signe canviat'],
          [K('c'), K(aTex(1, 0)) + ' · diagonal secundària', K(FT(c)), 'es queda en el seu lloc amb el signe canviat'],
          [K('d'), K(aTex(1, 1)) + ' · diagonal principal', K(FT(d)), 'passa a la cantonada de dalt a l\'esquerra']
        ]);

        h += titulo('Pas 2 · el determinant');
        h += caja('Determinant', alg().detPasos(A).tex);

        if (!res.existe) {
          h += mal('El determinant val ' + K('0') + '. La fórmula demana <b>dividir per ' +
            K('ad-bc') + '</b>, i entre zero no es pot dividir: la matriu és <b>singular</b> i ' +
            '<b>no té inversa</b>.');
          h += parrafo('Comprova que ' + K('a\\cdot d = ' + FT(a.por(d))) + ' i ' +
            K('b\\cdot c = ' + FT(b.por(c))) + ' coincideixen: això significa que les dues files són ' +
            'proporcionals, és a dir, que la segona no aporta informació nova.');
          h += figVeredicto({ regular: false, orden: 2, rango: alg().rango(A), detTxt: fracTxt(res.det) });
          h += parrafo('<b>Error típic:</b> escriure la inversa «com si res» i deixar un denominador ' +
            'zero. Abans d\'aplicar la fórmula cal comprovar sempre que ' + K('ad - bc \\ne 0') + '.');
          return h;
        }

        h += bien('El determinant val ' + K(FT(res.det)) + ', diferent de zero: la matriu és ' +
          '<b>regular</b> i podem aplicar la fórmula.');

        h += titulo('Pas 3 · la matriu de la fórmula');
        h += parrafo('S\'intercanvien ' + K('a') + ' i ' + K('d') + ' (la diagonal principal) i es ' +
          'canvia el signe a ' + K('b') + ' i a ' + K('c') + ' (la diagonal secundària). Aquesta matriu és ' +
          'l\'<b>adjunta transposada</b>, encara que de moment n\'hi ha prou amb recordar el dibuix.');
        h += caja('Intercanvia i canvia els signes',
          '\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right) = ' + alg().matTex(res.adjunta));

        h += titulo('Pas 4 · dividir pel determinant');
        h += caja('La fórmula completa, amb els nombres', res.tex);
        h += M.resultado(K('A^{-1} = ' + alg().matTex(res.inv)), 'inversa de la matriu');

        h += titulo('Pas 5 · comprovació pels dos costats');
        var P1 = alg().matProd(A, res.inv), P2 = alg().matProd(res.inv, A);
        h += caja('A per la seva inversa', 'A\\cdot A^{-1} = ' + alg().matTex(A) + alg().matTex(res.inv) +
          ' = ' + alg().matTex(P1) + ' \\quad \\checkmark');
        h += caja('La inversa per A', 'A^{-1}\\cdot A = ' + alg().matTex(res.inv) + alg().matTex(A) +
          ' = ' + alg().matTex(P2) + ' \\quad \\checkmark');
        h += (alg().matIgual(P1, alg().matIdentidad(2)) && alg().matIgual(P2, alg().matIdentidad(2)))
          ? bien('Els dos productes donen la identitat: la inversa és correcta. Sempre cal ' +
            'comprovar-lo, sobretot si han aparegut fraccions.')
          : mal('Els productes no donen la identitat: revisa les dades d\'entrada.');

        var hayFrac = res.inv.a.some(function (fil) {
          return fil.some(function (u) { return u.d !== 1n; });
        });
        h += parrafo(hayFrac
          ? 'Han sortit <b>fraccions</b> perquè el determinant no val ' + K('\\pm 1') + '. No les ' +
            'passis a decimals: en Batxillerat la inversa es deixa amb fraccions exactes, o bé amb ' +
            'el factor ' + K('\\dfrac{1}{' + FT(res.det) + '}') + ' davant d\'una matriu d\'enters.'
          : 'No han sortit fraccions perquè el determinant val ' + K('\\pm 1') + '. És la situació ' +
            'més còmoda, i per això els exercicis d\'examen solen buscar-la.');
        h += M.kvs([
          'a = <b>' + fracTxt(a) + '</b>',
          'b = <b>' + fracTxt(b) + '</b>',
          'c = <b>' + fracTxt(c) + '</b>',
          'd = <b>' + fracTxt(d) + '</b>',
          'det = <b>' + fracTxt(res.det) + '</b>'
        ]);
        h += parrafo('<b>Avís important:</b> aquesta recepta ' + K('\\left(\\begin{array}{cc} d & -b \\\\ ' +
          '-c & a \\end{array}\\right)') + ' és exclusiva de l\'ordre 2. Per a l\'ordre 3 o superior s\'usa el ' +
          'mètode de Gauss-Jordan sobre ' + K('(A\\mid I)') + '.');
        return h;
      }, EJEMPLO));
  };

  /* ==================================================================
     5 · Tema 1.15 · método de Gauss-Jordan
     ================================================================== */
  R.gaussJordan = function (node) {
    var hist = [];
    function limpia() { hist.length = 0; }

    return M.shell(node, 'Mètode de Gauss-Jordan',
      'El mètode consisteix a escriure la matriu ampliada ' + K('(A\\mid I)') + ' i aplicar operacions ' +
      'elementals de files <b>a la matriu sencera</b> fins que a l\'esquerra aparegui la identitat: el ' +
      'que quedi a la dreta és ' + K('A^{-1}') + '. Escriu la matriu per files: <code>2 1; 1 1</code> ' +
      '(o una fila per línia); valen fraccions: <code>1/2 3; 0 -2</code>. Ordres admesos: 2, 3 i 4. ' +
      'En el <b>mode automàtic</b> es veuen tots els passos; en el <b>mode manual</b> tries l\'operació ' +
      '(tipus, files i multiplicador ' + K('k') + '), l\'applet la valida i et diu si t\'has acostat a la ' +
      'identitat. Les files es numeren des d\'1.',
      [
        {
          id: 'A', label: 'Matriu A (una fila per línia)', type: 'textarea', rows: 4,
          value: '2 1\n1 1', ancho: '15rem'
        },
        {
          id: 'modo', label: 'Mode', type: 'select', value: 'auto', ancho: '11rem',
          options: [{ value: 'auto', label: 'automàtic' }, { value: 'manual', label: 'manual' }]
        },
        {
          id: 'tipo', label: 'Operació (mode manual)', type: 'select', value: 'sumar', ancho: '17rem',
          options: [
            { value: 'sumar', label: 'Fi → Fi + k·Fj' },
            { value: 'cambiar', label: 'Fi ↔ Fj' },
            { value: 'multiplicar', label: 'Fi → k·Fi (k ≠ 0)' }
          ]
        },
        { id: 'i', label: 'Fila Fi', type: 'number', min: 1, max: 4, value: 2, ancho: '7rem' },
        { id: 'j', label: 'Fila Fj', type: 'number', min: 1, max: 4, value: 1, ancho: '7rem' },
        { id: 'k', label: 'Multiplicador k', type: 'text', value: '-1/2', ancho: '8rem' },
        {
          id: 'aplicar', label: 'Aplica l\'operació', type: 'button',
          click: function (ctl) {
            hist.push({
              tipo: String(ctl.tipo.value),
              i: Number(ctl.i.value) - 1,
              j: Number(ctl.j.value) - 1,
              k: String(ctl.k.value)
            });
          }
        },
        { id: 'deshacer', label: 'Desfés', type: 'button', click: function () { hist.pop(); } },
        { id: 'reiniciar', label: 'Torna a començar', type: 'button', click: function () { hist.length = 0; } },
        chips([
          { txt: 'Ordre 2 · inversa entera', tip: 'det = 1', set: { A: '2 1\n1 1', modo: 'auto' }, extra: limpia },
          { txt: 'Ordre 2 · inversa amb fraccions', tip: 'det = 2', set: { A: '4 6\n1 2', modo: 'auto' }, extra: limpia },
          { txt: 'Ordre 3 · clàssica', tip: 'la dels llibres', set: { A: '1 2 3\n0 1 4\n5 6 0', modo: 'auto' }, extra: limpia },
          { txt: 'Ordre 3 · amb fraccions', tip: 'inversa plena de fraccions', set: { A: '2 1 1\n1 3 2\n1 0 0', modo: 'auto' }, extra: limpia },
          { txt: 'Ordre 3 · SINGULAR (F₃ = F₁ + F₂)', tip: 'apareix una fila nul·la', set: { A: '1 2 3\n2 1 0\n3 3 3', modo: 'auto' }, extra: limpia },
          { txt: 'Ordre 2 · singular', tip: 'files proporcionals', set: { A: '1 2\n2 4', modo: 'auto' }, extra: limpia },
          { txt: 'Cal intercanviar files', tip: 'el primer pivot és 0', set: { A: '0 1 2\n1 0 3\n4 -3 8', modo: 'auto' }, extra: limpia },
          { txt: 'Ordre 4 · triangular', tip: 'esglaonat més llarg', set: { A: '1 2 0 1\n0 1 3 0\n0 0 1 2\n0 0 0 1', modo: 'auto' }, extra: limpia },
          { txt: 'Identitat · res a fer', tip: 'ja està en la seva forma final', set: { A: '1 0 0\n0 1 0\n0 0 1', modo: 'auto' }, extra: limpia },
          {
            txt: 'Practica en manual', tip: 'comença tu el procés',
            set: { A: '2 1\n1 1', modo: 'manual', tipo: 'sumar', i: 2, j: 1, k: '-1/2' }, extra: limpia
          }
        ])
      ],
      safe(function (v) {
        var A = leeCuadrada(v.A, 'la matriu A', 4);
        var n = A.f;
        if (n < 2) {
          throw Error('Escriu una matriu d\'ordre 2, 3 o 4. Una matriu d\'ordre 1 és un sol nombre: ' +
            'la seva inversa és el seu invers i no fa falta cap mètode. Prova amb 2 1; 1 1.');
        }
        var amp0 = alg().matPegada(A, alg().matIdentidad(n));
        var h = caja('Matriu A, quadrada d\'ordre ' + n, alg().matTex(A));
        h += caja('Matriu ampliada de partida (A | I)', alg().matTex(amp0, { aug: n }));
        h += parrafo('La <b>línia vertical</b> no és una operació: només recorda on acaba ' + K('A') +
          ' i on comença ' + K('I') + '. Cada operació elemental s\'aplica a la fila <b>sencera</b>, ' +
          'als dos costats de la línia alhora.');

        if (v.modo === 'auto') {
          var IP = alg().inversaPasos(A);
          h += titulo('Manera automàtica: de (A | I) fins a (I | A⁻¹)');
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
                ? '<p class="mtxd-mal">Alt. En aquest pas la fila ' + (filaNulaIzq(p.M, n) + 1) +
                  ' s\'ha quedat <b>sencera de zeros</b> a l\'esquerra de la línia.</p>'
                : ''),
              clase);
          });

          if (!IP.existe) {
            var fnul = filaNulaIzq(IP.pasos[IP.pasos.length - 1].M, n);
            h += mal('<b>La matriu és singular: no té inversa.</b>');
            h += titulo('Què significa aquesta fila de zeros?');
            h += M.paso(1, 'Una fila de zero a l\'esquerra significa que aquesta fila de ' + K('A') +
              ' era <b>combinació lineal</b> de les altres: no aportava informació nova.');
            h += M.paso(2, 'Cap operació elemental pot convertir una fila de zeros en una fila ' +
              'de la identitat, perquè sumar múltiples de zeros continua donant zeros. El procés s\'' +
              '<b>encalla</b> per sempre.', 'ap-paso-clave');
            h += M.paso(3, 'Per tant ' + K('\\operatorname{rg}(A) = ' + alg().rango(A) + ' < ' + n) +
              ' i ' + K('\\det(A) = ' + FT(alg().det(A))) + ': la matriu és singular.', 'ap-paso-clave');
            h += parrafo('No s\'ha de seguir calculant: quan apareix la fila nul·la, la resposta de l\'' +
              'exercici ja és <b>«no existeix ' + K('A^{-1}') + '»</b>, i així s\'escriu, justificant-lo.');
            h += figAvance(Math.max(0, IP.pasos.length - 1), lejosDeI(IP.pasos[IP.pasos.length - 1].M, n),
              false, true);
            h += M.kvs([
              'ordre = <b>' + n + '</b>',
              'rg(A) = <b>' + alg().rango(A) + '</b>',
              'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>',
              'fila nul·la = <b>F' + (fnul >= 0 ? fnul + 1 : '—') + '</b>'
            ]);
            return h;
          }

          h += bien('A l\'esquerra ha quedat la identitat, així que a la dreta hi ha ' + K('A^{-1}') + '.');
          h += caja('La inversa', 'A^{-1} = ' + alg().matTex(IP.inv));
          h += titulo('Comprovació obligatòria');
          h += caja('Per l\'esquerra', 'A\\cdot A^{-1} = ' + alg().matTex(IP.comprobacion.AI) + ' = I');
          h += caja('Per la dreta', 'A^{-1}\\cdot A = ' + alg().matTex(IP.comprobacion.IA) + ' = I');
          h += IP.comprobacion.correcta
            ? bien('Els dos productes donen la identitat: la inversa està ben calculada.')
            : mal('Els productes no donen la identitat: revisa les dades.');
          h += figAvance(IP.pasos.length - 1, 0, true, false);
          h += M.kvs([
            'ordre = <b>' + n + '</b>',
            'passos = <b>' + (IP.pasos.length - 1) + '</b>',
            'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>',
            'rg(A) = <b>' + n + '</b>'
          ]);
          h += parrafo('<b>Com s\'escriu en un examen.</b> Es copia ' + K('(A\\mid I)') + ', s\'indica ' +
            'cada operació amb la notació ' + K('F_i \\to F_i - kF_j') + ' damunt de la fletxa, i en ' +
            'arribar a ' + K('(I\\mid A^{-1})') + ' s\'enuncia la conclusió i es comprova el producte.');
          return h;
        }

        /* -------------------- modo manual -------------------- */
        h += titulo('Mode manual: tu dirigeixes el procés');
        h += parrafo('Tria el tipus d\'operació, files i multiplicadors i prem ' +
          '<b>Aplica l\'operació</b>. Recorda les tres operacions permeses: intercanviar dues files, ' +
          'multiplicar una fila per un nombre <b>diferent de zero</b> i sumar a una fila un múltiple de ' +
          'l\'altra. Amb <b>Desfés</b> suprimeixes l\'últim moviment i amb <b>Torna a començar</b> recuperes ' +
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
            juicio = '<span class="mtxd-mal">La fila ' + (fn + 1) + ' s\'ha quedat de zeros a l\'' +
              'esquerra de la línia: la matriu és <b>singular</b> i el procés no pot acabar.</span>';
          } else if (dNue === 0) {
            juicio = '<span class="mtxd-bien">Ja està. A l\'esquerra tens la identitat.</span>';
          } else if (dNue < dPrev) {
            juicio = '<span class="mtxd-bien">Bon moviment: ' + (dNue === 1 ? 'queda 1 element' : 'queden ' + dNue + ' elements') + ' per ' +
              'col·locar en el bloc esquerre (abans hi havia ' + dPrev + ').</span>';
          } else if (dNue > dPrev) {
            /* Movimiento que EMPEORA: hay que decirlo expresamente, igual
               que gaussRango dice «buen movimiento» cuando se acerca. */
            juicio = '<span class="mtxd-mal">Operació legal, però <b>t\'has allunyat</b> de la identitat: ' +
              'els elements per col·locar han passat de ' + dPrev + ' a ' + dNue + '. Pots ' +
              '<b>Desfés</b> aquest moviment. Recorda l\'ordre: primer es fan zeros sota cada ' +
              'pivot, després uns en la diagonal i finalment zeros damunt.</span>';
          } else {
            juicio = '<span class="mtxd-mal">Operació legal, però <b>no t\'acosta</b> a la identitat: ' +
              (dNue === 1 ? 'continua faltant 1 element, el mateix que abans' : 'continuen faltant ' + dNue + ' elements, els mateixos que abans') + '. Recorda l\'ordre: primer ' +
              'es fan zeros sota cada pivot, després uns en la diagonal i finalment zeros ' +
              'a sobre.</span>';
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
        h += lista || parrafo('Encara no has aplicat cap operació: la matriu ampliada és la de ' +
          'partida. Un primer moviment típic és ' + K('F_2 \\to F_2 - \\tfrac{1}{2}F_1') +
          ' (escriu Fi = 2, Fj = 1 i k = −1/2).');
        h += caja('Matriu ampliada actual', alg().matTex(actual, { aug: n }));

        var falta = lejosDeI(actual, n);
        var izq = bloque(actual, 0, n), der = bloque(actual, n, 2 * n);
        h += figAvance(nOk, falta, falta === 0 && !singular, singular);

        if (singular) {
          h += mal('Ha aparegut una <b>fila de zeros</b> al bloc esquerre. Això passa quan una ' +
            'fila de ' + K('A') + ' és combinació lineal de les altres: ' +
            K('\\operatorname{rg}(A) = ' + alg().rango(A) + ' < ' + n) + ' i ' + K('\\det(A) = 0') + '. ' +
            'La matriu <b>no té inversa</b> i el procés no pot arribar a ' + K('(I\\mid A^{-1})') + '.');
        } else if (falta === 0) {
          h += bien('Objectiu complert. A l\'esquerra hi ha la identitat, de manera que a la dreta hi ha ' +
            K('A^{-1}') + '.');
          h += caja('La inversa que has obtingut', 'A^{-1} = ' + alg().matTex(der));
          var P = alg().matProd(A, der);
          h += caja('Comprovació', 'A\\cdot A^{-1} = ' + alg().matTex(P) +
            (alg().matIgual(P, alg().matIdentidad(n)) ? ' = I \\quad \\checkmark' : ''));
        } else {
          h += pista(sugerenciaGJ(actual, n));
        }

        h += M.kvs([
          'operacions aplicades = <b>' + nOk + '</b>',
          'elements per col·locar = <b>' + falta + '</b>',
          'rg del bloc esquerre = <b>' + alg().rango(izq) + '</b>',
          'rg(A) = <b>' + alg().rango(A) + '</b>',
          'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>'
        ]);
        h += parrafo('El bloc esquerre i el dret sempre van <b>a la vegada</b>: cada operació s\'' +
          'aplica a la fila completa. Si t\'equivoques, desfés i segueix; el resultat final no depèn del ' +
          'camí, només de la matriu de partida.');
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
            return 'el pivot de la posició (' + (j + 1) + ', ' + (j + 1) + ') és 0: intercanvia ' +
              K('F_{' + (j + 1) + '} \\leftrightarrow F_{' + (i + 1) + '}') + '.';
          }
        }
        continue;
      }
      for (i = 0; i < n; i++) {
        if (i !== j && !cero(Mt.a[i][j])) {
          var k = Mt.a[i][j].entre(Mt.a[j][j]).opuesto();
          return 'fes un zero en la posició (' + (i + 1) + ', ' + (j + 1) + ') amb ' +
            K('F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '}' + sumaCoef(FT(k)) + 'F_{' + (j + 1) + '}') + '.';
        }
      }
      if (!igF(Mt.a[j][j], F1())) {
        return 'converteix el pivot en 1 amb ' +
          K('F_{' + (j + 1) + '} \\to ' + FT(F1().entre(Mt.a[j][j])) + 'F_{' + (j + 1) + '}') + '.';
      }
    }
    return 'continua fent zeros fora de la diagonal i uns en la diagonal del bloc esquerre.';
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
    return M.shell(node, 'Resolutor d\'equacions matricials',
      'Tria el <b>tipus d\'equació</b> i escriu les matrius per files: <code>2 1; 1 1</code> ' +
      '(o una fila per línia); valen fraccions: <code>1/2 3; 0 -2</code>. La matriu ' + K('C') +
      ' només fa falta en els tipus que la porten. L\'applet <b>raona l\'aïllament</b> pas a pas: ' +
      'explica per què es multiplica per ' + K('A^{-1}') + ' per l\'esquerra o per la dreta, recorda ' +
      'que la divisió de matrius <b>no existeix</b> i acaba comprovant la solució.',
      [
        {
          id: 'tipo', label: 'Tipus d\'equació', type: 'select', value: 'AX=B', ancho: '15rem',
          options: TIPOS_EC
        },
        { id: 'A', label: 'Matriu A', type: 'textarea', rows: 3, value: '2 1\n1 1', ancho: '12rem' },
        { id: 'B', label: 'Matriu B', type: 'textarea', rows: 3, value: '3 0\n1 2', ancho: '12rem' },
        { id: 'C', label: 'Matriu C (si cal)', type: 'textarea', rows: 3, value: '5 2\n3 4', ancho: '12rem' },
        chips([
          { txt: 'AX = B · bàsic', tip: 'multiplicar per l\'esquerra', set: { tipo: 'AX=B', A: '2 1\n1 1', B: '3 0\n1 2' } },
          { txt: 'XA = B · per la dreta', tip: 'l\'error clàssic és el costat', set: { tipo: 'XA=B', A: '2 1\n1 1', B: '3 0\n1 2' } },
          { txt: 'AX + B = C', tip: 'primer es passa B restant', set: { tipo: 'AX+B=C', A: '2 1\n1 1', B: '1 0\n0 1', C: '5 2\n3 4' } },
          { txt: 'XA + B = C', tip: 'restar i multiplicar per la dreta', set: { tipo: 'XA+B=C', A: '2 1\n1 1', B: '1 0\n0 1', C: '5 2\n3 4' } },
          { txt: 'AXB = C · dues inverses', tip: 'una per cada costat', set: { tipo: 'AXB=C', A: '2 1\n1 1', B: '1 1\n0 1', C: '3 5\n2 4' } },
          { txt: 'AX = B + X · factor comú', tip: 'surt (A − I)X = B', set: { tipo: 'AX=B+X', A: '3 1\n0 2', B: '4 2\n1 3' } },
          { txt: 'Solució amb fraccions', tip: 'det(A) = 2', set: { tipo: 'AX=B', A: '4 6\n1 2', B: '1 0\n0 1' } },
          { txt: 'A singular · sense solució única', tip: 'no es pot aïllar', set: { tipo: 'AX=B', A: '1 2\n2 4', B: '1 0\n0 1' } },
          { txt: 'Dimensions incompatibles', tip: 'avís explicatiu', set: { tipo: 'AX=B', A: '2 1\n1 1', B: '1 2 3' } },
          { txt: 'Ordre 3', tip: 'el mateix raonament', set: { tipo: 'AX=B', A: '1 2 3\n0 1 4\n5 6 0', B: '1 0 0\n0 1 0\n0 0 1' } }
        ])
      ],
      safe(function (v) {
        var tipo = String(v.tipo || 'AX=B');
        var necesitaC = (tipo === 'AX+B=C' || tipo === 'XA+B=C' || tipo === 'AXB=C');
        var A = leeM(v.A, 'la matriu A', 4, 4);
        var B = leeM(v.B, 'la matriu B', 4, 4);
        var C = null;
        if (necesitaC) C = leeM(v.C, 'la matriu C', 4, 4);

        var h = titulo('L\'equació que cal resoldre');
        h += caja('Tipus triat: ' + nombreEc(tipo), ecuPlantilla(tipo));
        h += '<div class="ap-grid3">' +
          '<div class="ap-card"><div class="ap-card-tit">Matriu A</div>' + KD(alg().matTex(A)) + '</div>' +
          '<div class="ap-card"><div class="ap-card-tit">Matriu B</div>' + KD(alg().matTex(B)) + '</div>' +
          (C ? '<div class="ap-card"><div class="ap-card-tit">Matriu C</div>' + KD(alg().matTex(C)) + '</div>' : '') +
          '</div>';

        h += titulo('Les dues regles d\'or de l\'aïllament');
        h += aviso('<b>1.</b> Les matrius <b>no es divideixen</b>: no existeix ' + K('\\dfrac{B}{A}') +
          '. L\'única cosa que es pot fer és multiplicar per la inversa ' + K('A^{-1}') + ', i només si ' +
          K('A') + ' és regular.<br><b>2.</b> El producte de matrius <b>no és commutatiu</b>, així que cal ' +
          'multiplicar <b>pel mateix costat en els dos membres</b>: per l\'esquerra si ' + K('A') +
          ' està a l\'esquerra de ' + K('X') + ', i per la dreta si està a la dreta.');

        var res = alg().ecuMatricial(tipo, A, B, C);
        if (!res.ok) {
          h += mal('<b>No es pot aïllar ' + K('X') + '.</b> ' + M.texifica(res.motivo));
          h += parrafo('Repassa el que cal: la matriu per la qual es multiplica ha de ser ' +
            '<b>quadrada i regular</b> (determinant diferent de zero) i les dimensions han d\'encaixar ' +
            'perquè tots els productes existeixin. Prova amb l\'escenari «AX = B · bàsic».');
          if (A.f === A.c) {
            h += M.kvs([
              'ordre de A = <b>' + A.f + '</b>',
              'det(A) = <b>' + fracTxt(alg().det(A)) + '</b>',
              'rg(A) = <b>' + alg().rango(A) + '</b>',
              'dim(B) = <b>' + alg().dimTxt(B) + '</b>'
            ]);
          }
          return h;
        }

        h += titulo('Aïllament raonat, pas a pas');
        h += parrafo(lado(res.lado));
        res.pasos.forEach(function (p, idx) {
          h += M.paso(String(idx + 1),
            '<p>' + M.texifica(p.desc || '') + '</p>' +
            (p.tex ? '<div class="mtxd-caja">' + KD(p.tex) + '</div>' : ''),
            idx === res.pasos.length - 1 ? 'ap-paso-clave' : '');
        });

        h += titulo('La solució');
        h += M.resultado(K('X = ' + alg().matTex(res.X)), 'solució de l\'equació');

        h += titulo('Comprovació');
        h += caja('Substituïm la X obtinguda en l\'equació de partida', res.comprobacion.tex);
        h += res.comprobacion.correcta
          ? bien('En substituir s\'obté exactament el segon membre: la solució és correcta. ' +
            'Aquesta comprovació és ràpida i en l\'examen val molt.')
          : mal('En substituir no s\'obté el segon membre: ' + M.esc(res.comprobacion.motivo || ''));

        /* Demostración concreta de que el orden importa. */
        var inv = alg().inversa(A);
        if (inv.existe && B.f === A.f && B.c === A.c) {
          var izq = alg().matProd(inv.inv, B), der = alg().matProd(B, inv.inv);
          var iguales = alg().matIgual(izq, der);
          h += titulo('I si m\'equivoco de costat?');
          h += caja('Multiplicant per l\'esquerra', 'A^{-1}B = ' + alg().matTex(izq));
          h += caja('Multiplicant per la dreta', 'BA^{-1} = ' + alg().matTex(der));
          h += iguales
            ? aviso('En aquest cas concret les dues matrius coincideixen, però això és <b>casualitat</b>: ' +
              'aquestes dues matrius commuten. En general ' + K('A^{-1}B \\ne BA^{-1}') + ', així que no es ' +
              'pot triar el costat a capritx.')
            : mal('Les dues matrius són <b>diferents</b>: ' + K('A^{-1}B \\ne BA^{-1}') + '. Per això el ' +
              'costat pel qual es multiplica forma part de la resposta, i equivocar-se de costat dona un ' +
              'resultat erroni encara que els càlculs estiguin ben fets.');
        }

        h += M.kvs([
          'tipus = <b>' + tipo + '</b>',
          'es multiplica <b>' + (res.lado === 'izquierda' ? 'per l\'esquerra' : res.lado === 'derecha' ? 'per la dreta' : res.lado) + '</b>',
          'det(A) = <b>' + (A.f === A.c ? fracTxt(alg().det(A)) : 'no quadrada') + '</b>',
          'dim(X) = <b>' + alg().dimTxt(res.X) + '</b>',
          'comprovació = <b>' + (res.comprobacion.correcta ? 'correcta' : 'fallida') + '</b>'
        ]);
        h += parrafo('<b>Guió per a l\'examen.</b> (1) Es comprova que ' + K('A') + ' és regular ' +
          'calculant ' + K('\\det(A)') + '. (2) Es diu <i>per què</i> es multiplica per l\'esquerra o ' +
          'per la dreta. (3) Se simplifica usant ' + K('A^{-1}A = I') + ' i ' + K('IX = X') + '. ' +
          '(4) Es calcula ' + K('A^{-1}') + ' (per Gauss-Jordan o amb la fórmula de l\'ordre 2). ' +
          '(5) Es fa el producte <b>en l\'ordre correcte</b>. (6) Es comprova.');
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
      return 'Aquí la incògnita ' + K('X') + ' apareix <b>a l\'esquerra</b> de ' + K('A') +
        ' (és a dir, ' + K('X\\cdot A') + '), així que cal multiplicar per ' + K('A^{-1}') +
        ' <b>per la dreta</b> en els dos membres. Si es multipliqués per l\'esquerra quedaria ' +
        K('A^{-1}XA') + ', que no se simplifica perquè el producte no és commutatiu.';
    }
    if (l === 'ambos') {
      return 'Aquí la incògnita té un factor <b>a cada costat</b>, de manera que calen <b>dues</b> ' +
        'multiplicacions: per ' + K('A^{-1}') + ' per l\'esquerra i per ' + K('B^{-1}') +
        ' per la dreta, cadascuna pel costat en el qual està la seva matriu.';
    }
    return 'Aquí la incògnita ' + K('X') + ' apareix <b>a la dreta</b> de ' + K('A') +
      ' (és a dir, ' + K('A\\cdot X') + '), així que cal multiplicar per ' + K('A^{-1}') +
      ' <b>per l\'esquerra</b> en els dos membres. Si es multipliqués per la dreta quedaria ' +
      K('AXA^{-1}') + ', on ' + K('A^{-1}') + ' ni tan sols arriba a tocar a ' + K('A') + '.';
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
    if (/[Dd]ivid(ir|eix|it)|dfrac\{B\}\{A\}|B\/A|entre \$AB?\$/.test(txtE)) {
      return {
        rotulo: 'Has intentat DIVIDIR matrius',
        texto: 'La divisió de matrius <b>no existeix</b>. No hi ha cap símbol ' + K('\\dfrac{B}{A}') +
          ' en àlgebra de matrius: l\'única cosa que es pot fer és multiplicar per la inversa ' +
          K('A^{-1}') + ', i només quan ' + K('A') + ' és regular.'
      };
    }
    if (/commutativ/i.test(txtE)) {
      return {
        rotulo: 'Has suposat que el producte és commutatiu',
        texto: 'El producte de matrius <b>no és commutatiu</b>: en general ' + K('AB \\ne BA') + '. ' +
          'Per això el costat pel qual es multiplica no és indiferent i forma part de la resposta.'
      };
    }
    if ((/esquerra/.test(txtE) && /dreta/.test(txtC)) || (/dreta/.test(txtE) && /esquerra/.test(txtC))) {
      return {
        rotulo: 'T\'has equivocat de costat',
        texto: 'Cal multiplicar per ' + K('A^{-1}') + ' <b>pel mateix costat en el qual està ' +
          K('A') + '</b>: si l\'equació és ' + K('AX = B') + ' es multiplica per l\'esquerra, i si és ' +
          K('XA = B') + ' es multiplica per la dreta. Pel costat equivocat la ' + K('A^{-1}') +
          ' no arriba a tocar a la ' + K('A') + ' i no se simplifica res.'
      };
    }
    if (/A\^\{-1\}/.test(txtE) && /A\^\{-1\}/.test(txtC)) {
      return {
        rotulo: 'Has canviat l\'ordre del producte',
        texto: 'Els factors porten un ordre obligatori: ' + K('A^{-1}B') + ' i ' + K('BA^{-1}') +
          ' són en general matrius diferents. Si s\'ha multiplicat per l\'esquerra, la ' +
          K('A^{-1}') + ' queda <b>davant</b>; si s\'ha multiplicat per la dreta, queda <b>darrere</b>.'
      };
    }
    if (/A - 1|A-1/.test(txtE)) {
      return {
        rotulo: 'Has escrit ' + K('A-1') + ' en comptes de ' + K('A-I'),
        texto: 'L\'«u» del producte de matrius és la <b>matriu identitat</b> ' + K('I') + '. ' +
          'No es pot restar el nombre 1 a una matriu: el factor comú correcte és ' + K('A - I') +
          ', perquè ' + K('X = IX') + '.'
      };
    }
    return {
      rotulo: 'Repassa el pas',
      texto: 'Torna a mirar en quin costat està la matriu que acompanya a ' + K('X') + ' i quina operació ' +
        'fa falta per a fer-la desaparèixer sense trencar la igualtat.'
    };
  }

  R.despeja = function (node) {
    var marcador = {};
    var verSol = false;

    function reinicia(c) {
      verSol = false;
      if (c && c.op) c.op.value = '0';
    }

    return M.shell(node, 'Entrenador d\'aïllament',
      'Qüestions d\'opció múltiple sobre <b>el pas següent</b> en aïllar una equació matricial. ' +
      'Tria el tipus d\'equació (o deixa-ho en aleatori), llegeix l\'enunciat i marca la teva opció al ' +
      'desplegable <b>La teva resposta</b>: la correcció és immediata i, si falles, l\'applet et diu ' +
      '<b>quin error típic</b> has comès (dividir matrius, multiplicar pel costat equivocat o ' +
      'oblidar l\'ordre del producte). Pots anar a una qüestió concreta escrivint el seu número, per ' +
      'exemple <code>7</code>, i el marcador va comptant els teus encerts.',
      [
        {
          id: 'tipo', label: 'Tipus d\'equació', type: 'select', value: 'aleatorio', ancho: '15rem',
          options: [{ value: 'aleatorio', label: 'Aleatori (tots els tipus)' }].concat(
            TIPOS_DESPEJE.map(function (t) { return { value: t, label: nombreEc(t) }; }))
        },
        { id: 'n', label: 'Qüestió número', type: 'number', min: 1, max: 200, value: 1, ancho: '9rem' },
        {
          id: 'op', label: 'La teva resposta', type: 'select', value: '0', ancho: '11rem',
          options: [
            { value: '0', label: '— tria —' },
            { value: '1', label: 'a' }, { value: '2', label: 'b' },
            { value: '3', label: 'c' }, { value: '4', label: 'd' }
          ]
        },
        {
          id: 'sig', label: 'Següent qüestió', type: 'button',
          click: function (c) { c.n.value = String(Number(c.n.value || 1) + 1); reinicia(c); }
        },
        {
          id: 'ant', label: 'Qüestió anterior', type: 'button',
          click: function (c) { c.n.value = String(Math.max(1, Number(c.n.value || 1) - 1)); reinicia(c); }
        },
        { id: 'ver', label: 'Veure l\'explicació', type: 'button', click: function () { verSol = true; } },
        chips([
          {
            txt: 'Comença per AX = B', tip: 'el cas més bàsic',
            set: { tipo: 'AX=B', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Practicar XA = B', tip: 'multiplicar per la dreta',
            set: { tipo: 'XA=B', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Amb terme independent', tip: 'AX + B = C',
            set: { tipo: 'AX+B=C', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Dues inverses · AXB = C', tip: 'una per cada costat',
            set: { tipo: 'AXB=C', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Factor comú · AX = B + X', tip: 'l\'«u» és la identitat',
            set: { tipo: 'AX=B+X', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Tanda barrejada', tip: 'tots els tipus, un darrere d\'un altre',
            set: { tipo: 'aleatorio', n: 1, op: '0' }, extra: function (c) { reinicia(c); }
          },
          {
            txt: 'Reinicia el marcador', tip: 'posa a zero els encerts',
            set: { n: 1, op: '0' },
            extra: function (c) { marcador = {}; reinicia(c); }
          }
        ])
      ],
      safe(function (v) {
        var Q = preguntaDespeje(v.tipo, v.n);
        var elegida = Math.round(Number(v.op) || 0) - 1;

        var h = '<div class="ap-enun"><b>Qüestió ' + Q.numero + ' · equació del tipus ' +
          M.esc(nombreEc(Q.tipo)) + '</b>' +
          '<div class="mtxd-ref">tipus ' + M.esc(Q.tipo) + ' · pregunta ' + (Q.indice + 1) +
          ' de ' + alg().pasoDespeje(Q.tipo).length + '</div>' +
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
          h += aviso('Tria una opció al desplegable <b>La teva resposta</b> (a, b, c o d) i es corregirà ' +
            'a l\'instant.');
        } else if (elegida >= Q.opciones.length) {
          h += aviso('Aquesta qüestió només té ' + Q.opciones.length + ' opcions (' +
            LETRAS.slice(0, Q.opciones.length).join(', ') + '). Tria una d\'elles.');
        } else {
          var ok = elegida === Q.correcta;
          marcador[Q.clave] = ok;
          h += ok
            ? bien('<b>Correcte.</b> Has triat l\'opció ' + LETRAS[elegida] + ').')
            : mal('<b>Encara no.</b> Has triat l\'opció ' + LETRAS[elegida] + ') i la correcta és la ' +
              LETRAS[Q.correcta] + ').');
          if (!ok) {
            var E = errorTipico(Q, elegida);
            h += '<div class="mtxd-fallo"><b>' + E.rotulo + '.</b> ' + E.texto + '</div>';
          }
          h += '<div class="mtxd-porque"><b>Per què:</b> ' + M.texifica(Q.porque) + '</div>';
        }

        if (verSol) {
          h += titulo('Explicació completa');
          h += M.paso(1, 'La resposta correcta és <b>' + LETRAS[Q.correcta] + ')</b>: ' +
            M.texifica(Q.opciones[Q.correcta]) + '.', 'ap-paso-clave');
          h += M.paso(2, M.texifica(Q.porque));
          h += M.paso(3, 'Recorda l\'esquema general: en ' + K('AX = B') + ' es multiplica per ' +
            K('A^{-1}') + ' <b>per l\'esquerra</b> i surt ' + K('X = A^{-1}B') + '; en ' + K('XA = B') +
            ' es multiplica <b>per la dreta</b> i surt ' + K('X = BA^{-1}') + '.');
        }

        h += titulo('Els tres errors que més es repeteixen');
        h += M.tabla(['Error', 'Com sona', 'Per què està malament'], [
          ['Dividir matrius', K('X = \\dfrac{B}{A}'),
            'La divisió de matrius no existeix: només es pot multiplicar per ' + K('A^{-1}') + '.'],
          ['Costat equivocat', K('XA = B \\Rightarrow X = A^{-1}B'),
            'Per aquest costat ' + K('A^{-1}') + ' no toca ' + K('A') + ' i no se simplifica res.'],
          ['Ordre del producte', K('AX = B \\Rightarrow X = BA^{-1}'),
            'El producte no és commutatiu: ' + K('A^{-1}B \\ne BA^{-1}') + ' en general.']
        ]);

        var claves = Object.keys(marcador);
        var aciertos = claves.filter(function (k) { return marcador[k]; }).length;
        h += M.resultado(aciertos + ' / ' + claves.length, 'qüestions encertades');
        h += M.kvs([
          'tipus = <b>' + M.esc(Q.tipo) + '</b>',
          'qüestió = <b>' + Q.numero + '</b>',
          'respostes = <b>' + claves.length + '</b>',
          'encerts = <b>' + aciertos + '</b>',
          'errors = <b>' + (claves.length - aciertos) + '</b>'
        ]);
        h += parrafo('El marcador compta cada qüestió una sola vegada: si la corregeixes, es guarda el teu últim ' +
          'intent. Fes clic a <b>Següent qüestió</b> per a avançar per tota la tanda.');
        return h;
      }, 'Tria una opció del desplegable <b>La teva resposta</b>, per exemple <code>b</code>.'));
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
    { value: 'dimension', label: 'Dimensió d\'una matriu' },
    { value: 'tipos', label: 'Tipus de matriu (sí o no)' },
    { value: 'transpuesta', label: 'Matriu transposada' },
    { value: 'suma', label: 'Suma i resta de matrius' },
    { value: 'producto', label: 'Producte de matrius' },
    { value: 'potencia', label: 'Potències d\'una matriu' },
    { value: 'rango', label: 'Rang d\'una matriu' },
    { value: 'inversa', label: 'Matriu inversa' },
    { value: 'ecuacion', label: 'Equació matricial' }
  ];
  var CLAVES_Q = TIPOS_Q.map(function (t) { return t.value; });
  function nombreQ(t) {
    if (t === 'aleatorio') return 'aleatori (tot el tema)';
    var f = TIPOS_Q.filter(function (u) { return u.value === t; });
    return f.length ? f[0].label : 'aleatori (tot el tema)';
  }

  /* ---- generadores de cuestión ---- */
  function qDimension(rnd) {
    var f = dado(rnd, 2, 4), c = dado(rnd, 2, 4);
    var A = matNums(rnd, f, c, -5, 5);
    return {
      tipo: 'dimension',
      titulo: 'Dimensió d\'una matriu',
      enun: 'Observa la matriu' + KD(alg().matTex(A)) +
        '<p class="mtxd-txt">Quina és la seva dimensió?</p>',
      pide: 'Escriu la dimensió amb el format <code>3x2</code> (files per columnes).',
      modo: 'dim', clave: f + 'x' + c,
      pista: 'Primer el nombre de <b>files</b> (línies horitzontals) i després el de <b>columnes</b>.',
      explica: function () {
        var hh = M.paso(1, 'Comptem les files: hi ha <b>' + f + '</b>.');
        hh += M.paso(2, 'Comptem les columnes: hi ha <b>' + c + '</b>.');
        hh += M.paso(3, 'La dimensió s\'escriu files × columnes: ' +
          K('A = (a_{ij})_{' + f + '\\times ' + c + '}') + ', és a dir ' + K(f + '\\times ' + c) + '.',
          'ap-paso-clave');
        hh += M.paso(4, 'La matriu té ' + K(f + '\\cdot ' + c + ' = ' + (f * c)) + ' elements, i ' +
          (f === c ? 'és <b>quadrada</b> d\'ordre ' + f + '.' : 'és <b>rectangular</b>.'));
        return hh;
      }
    };
  }

  function qTipos(rnd) {
    var n = dado(rnd, 2, 3);
    var propiedad = elige(rnd, ['simètrica', 'triangular superior', 'diagonal', 'antisimètrica']);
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
    var valor = propiedad === 'simètrica' ? C.simetrica
      : propiedad === 'triangular superior' ? C.triangularSup
        : propiedad === 'diagonal' ? C.diagonal : C.antisimetrica;
    return {
      tipo: 'tipos',
      titulo: 'Tipus de matriu',
      enun: 'Observa la matriu' + KD(alg().matTex(A)) +
        '<p class="mtxd-txt">És una matriu <b>' + propiedad + '</b>?</p>',
      pide: 'Contesta <code>sí</code> o <code>no</code>.',
      modo: 'sino', clave: valor ? 'si' : 'no',
      pista: 'Compara ' + K('a_{ij}') + ' amb ' + K('a_{ji}') + ' i mira què hi ha per sota de la ' +
        'diagonal principal.',
      explica: function () {
        var hh = M.paso(1, 'La matriu és quadrada d\'ordre ' + n + ', així que té sentit preguntar-se ' +
          'per aquests tipus.');
        hh += M.paso(2, 'La seva transposada és' + KD('A^{t} = ' + alg().matTex(alg().matTrans(A))));
        hh += M.paso(3, 'Etiquetes que li corresponen: <b>' + C.nombres.join(', ') + '</b>.', 'ap-paso-clave');
        hh += M.paso(4, 'Per tant, a la pregunta «és ' + propiedad + '?» la resposta és <b>' +
          (valor ? 'sí' : 'no') + '</b>.', 'ap-paso-clave');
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
      titulo: 'Matriu transposada',
      enun: 'Sigui la matriu' + KD('A = ' + alg().matTex(A)) +
        '<p class="mtxd-txt">Si ' + K('B = A^{t}') + ', quant val l\'element ' +
        K('b_{' + (i + 1) + (j + 1) + '}') + '?</p>',
      pide: 'Escriu un nombre únic (val una fracció com a <code>3/4</code>).',
      modo: 'numero', clave: T.a[i][j],
      pista: 'En transposar, les files passen a ser columnes: ' + K('b_{ij} = a_{ji}') + '.',
      explica: function () {
        var hh = M.paso(1, 'La transposada canvia files per columnes:' +
          KD('A^{t} = ' + alg().matTex(T)));
        hh += M.paso(2, 'La regla és ' + K('b_{ij} = a_{ji}') + ', així que ' +
          K('b_{' + (i + 1) + (j + 1) + '} = a_{' + (j + 1) + (i + 1) + '} = ' + FT(A.a[j][i])) + '.',
          'ap-paso-clave');
        hh += M.paso(3, 'Comprova també les dimensions: ' + K('A') + ' és ' + alg().dimTxt(A) +
          ' i ' + K('A^{t}') + ' és ' + alg().dimTxt(T) + '.');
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
      titulo: resta ? 'Resta de matrius' : 'Suma de matrius',
      enun: 'Donades les matrius' + KD('A = ' + alg().matTex(A) + ', \\qquad B = ' + alg().matTex(B)) +
        '<p class="mtxd-txt">Calcula ' + K(resta ? 'A - B' : 'A + B') + '.</p>',
      pide: 'Escriu la matriu per files, per exemple <code>1 2; 3 4</code>.',
      modo: 'matriz', clave: Rm,
      pista: 'Les dues matrius tenen la mateixa dimensió, de manera que s\'opera <b>element a element</b>.',
      explica: function () {
        var hh = M.paso(1, 'Les dues matrius són de dimensió ' + alg().dimTxt(A) +
          ', així que l\'operació es pot fer: el resultat té aquesta mateixa dimensió.');
        hh += M.paso(2, 'S\'opera element a element:' +
          KD(alg().matTex(A) + (resta ? ' - ' : ' + ') + alg().matTex(B) + ' = ' + alg().matTex(Rm)),
          'ap-paso-clave');
        hh += M.paso(3, resta
          ? 'Compte amb els signes: restar és sumar l\'oposada, ' + K('A - B = A + (-B)') + '.'
          : 'La suma de matrius és commutativa: ' + K('A + B = B + A') + '.');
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
      titulo: 'Producte de matrius',
      enun: 'Donades les matrius' + KD('A = ' + alg().matTex(A) + ', \\qquad B = ' + alg().matTex(B)) +
        '<p class="mtxd-txt">Si ' + K('C = A\\cdot B') + ', quant val l\'element ' +
        K('c_{' + (i + 1) + (j + 1) + '}') + '?</p>',
      pide: 'Escriu un nombre únic (val una fracció com a <code>3/4</code>).',
      modo: 'numero', clave: P.a[i][j],
      pista: 'L\'element ' + K('c_{ij}') + ' és la fila ' + (i + 1) + ' de ' + K('A') +
        ' per la columna ' + (j + 1) + ' de ' + K('B') + '.',
      explica: function () {
        var fila = A.a[i], col = [], q;
        for (q = 0; q < n; q++) col.push(B.a[q][j]);
        var det2 = alg().filaPorColumna(fila, col);
        var hh = M.paso(1, 'Les dimensions encaixen: ' + K('(' + m + '\\times ' + n + ')\\cdot(' +
          n + '\\times ' + p + ') = ' + m + '\\times ' + p) + '.');
        hh += M.paso(2, 'Prenem la fila ' + (i + 1) + ' de ' + K('A') + ' i la columna ' + (j + 1) +
          ' de ' + K('B') + ' i multipliquem terme a terme, sumant:' + KD(det2.tex), 'ap-paso-clave');
        hh += M.paso(3, 'La matriu producte completa és' + KD('A\\cdot B = ' + alg().matTex(P)));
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
      titulo: 'Potència d\'una matriu',
      enun: 'Sigui la matriu' + KD('A = ' + alg().matTex(A)) +
        '<p class="mtxd-txt">Calcula ' + K('A^{' + n + '}') + '.</p>',
      pide: 'Escriu la matriu per files, per exemple <code>1 2; 3 4</code>.',
      modo: 'matriz', clave: P,
      pista: 'Multiplica ' + K('A\\cdot A') + ' i continua multiplicant per ' + K('A') +
        '; cerca si apareix un patró.',
      explica: function () {
        var PP = alg().matPotPasos(A, n);
        var hh = '';
        PP.pot.forEach(function (u, idx) {
          hh += M.paso(String(idx + 1), K('A^{' + u.k + '} = ') + KD(alg().matTex(u.M)),
            idx === PP.pot.length - 1 ? 'ap-paso-clave' : '');
        });
        if (PP.patron) hh += M.paso(String(PP.pot.length + 1), '<b>Patró detectat:</b> ' + M.texifica(PP.patron));
        hh += M.paso(String(PP.pot.length + 2), 'Les potències es calculen multiplicant per ' + K('A') +
          ' una vegada i una altra; convé mirar si la matriu és <b>idempotent</b> (' + K('A^2 = A') +
          '), <b>nilpotent</b> (alguna potència és la matriu nul·la) o <b>periòdica</b>.');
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
      titulo: 'Rang d\'una matriu',
      enun: 'Calcula el rang de' + KD(alg().matTex(A)),
      pide: 'Escriu un nombre enter, per exemple <code>2</code>.',
      modo: 'numero', clave: new Frac(r),
      pista: 'Esglaona per Gauss i compta les <b>files no nul·les</b> que queden.',
      explica: function () {
        var RP = alg().rangoPasos(A);
        var hh = '';
        RP.pasos.forEach(function (p, idx) {
          hh += M.paso(String(idx), '<p>' + M.texifica(p.desc || '') + '</p>' +
            (p.op ? op(p.op) : '') + KD(alg().matTex(p.M)));
        });
        hh += M.paso(String(RP.pasos.length), M.texifica(RP.resumen), 'ap-paso-clave');
        hh += M.paso(String(RP.pasos.length + 1), 'Recorda la fita: ' +
          K('\\operatorname{rg}(A) \\le \\min(' + A.f + ', ' + A.c + ') = ' + Math.min(A.f, A.c)) + '.');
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
        titulo: 'Existència de la inversa',
        enun: 'Observa la matriu' + KD('A = ' + alg().matTex(S0)) +
          '<p class="mtxd-txt">Té inversa aquesta matriu?</p>',
        pide: 'Contesta <code>sí</code> o <code>no</code>.',
        modo: 'sino', clave: 'no',
        pista: 'Calcula el determinant: una matriu quadrada té inversa exactament quan ' +
          'el seu determinant és diferent de zero.',
        explica: function () {
          var D = alg().detPasos(S0);
          var hh = M.paso(1, 'Calculem el determinant:' + KD(D.tex));
          hh += M.paso(2, 'Surt ' + K('\\det(A) = ' + FT(D.valor)) + ', és a dir <b>zero</b>.', 'ap-paso-clave');
          hh += M.paso(3, 'A més ' + K('\\operatorname{rg}(A) = ' + alg().rango(S0) + ' < 2') +
            ': les files són linealment dependents.');
          hh += M.paso(4, 'Si existeix ' + K('A^{-1}') + ' tindríem ' + K('A\\cdot A^{-1} = I') +
            ', i el rang d\'un producte mai supera el dels seus factors: sortiria ' +
            K('2 = \\operatorname{rg}(I) \\le \\operatorname{rg}(A) = 1') + ', que és impossible. ' +
            'La matriu és <b>singular</b>: <b>no</b> té inversa.', 'ap-paso-clave');
          return hh;
        }
      };
    }
    var A = matRegular(rnd, 2, -4, 4);
    var inv = alg().inversa2x2(A);
    return {
      tipo: 'inversa',
      titulo: 'Càlcul de la matriu inversa',
      enun: 'Sigui la matriu' + KD('A = ' + alg().matTex(A)) +
        '<p class="mtxd-txt">Calcula ' + K('A^{-1}') + ' (pot tenir elements fraccionaris).</p>',
      pide: 'Escriu la matriu per files, amb fraccions si cal: <code>1/2 3; 0 -2</code>.',
      modo: 'matriz', clave: inv.inv,
      pista: 'Per a l\'ordre 2: ' + K('A^{-1} = \\dfrac{1}{ad-bc}\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right)') + '.',
      explica: function () {
        var hh = M.paso(1, 'Primer el determinant: ' + K('\\det(A) = ad - bc = ' + FT(inv.det)) +
          ', diferent de zero, així que la inversa existeix.');
        hh += M.paso(2, 'Apliquem la fórmula de l\'ordre 2:' + KD(inv.tex), 'ap-paso-clave');
        hh += M.paso(3, 'Comprovació:' + KD('A\\cdot A^{-1} = ' +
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
    var enun = 'Resol l\'equació matricial ' + K(nombreEc(tipo)) + ' sent' +
      KD('A = ' + alg().matTex(A) + ',\\qquad B = ' + alg().matTex(B) +
        (C ? ',\\qquad C = ' + alg().matTex(C) : ''));
    return {
      tipo: 'ecuacion',
      titulo: 'Equació matricial',
      enun: enun + '<p class="mtxd-txt">Quina matriu és ' + K('X') + '?</p>',
      pide: 'Escriu la matriu per files, per exemple <code>1 2; 3 4</code>.',
      modo: 'matriz', clave: res.X,
      pista: tipo === 'XA=B'
        ? 'La ' + K('A') + ' està a la <b>dreta</b> de la ' + K('X') + ': multiplica per ' +
          K('A^{-1}') + ' per la dreta.'
        : 'La ' + K('A') + ' està a l\'<b>esquerra</b> de la ' + K('X') + ': multiplica per ' +
          K('A^{-1}') + ' per l\'esquerra.',
      explica: function () {
        var hh = '';
        res.pasos.forEach(function (p, idx) {
          hh += M.paso(String(idx + 1), M.texifica(p.desc) + (p.tex ? KD(p.tex) : ''),
            idx === res.pasos.length - 1 ? 'ap-paso-clave' : '');
        });
        hh += M.paso(String(res.pasos.length + 1), 'Recorda: les matrius <b>no es divideixen</b> i el ' +
          'producte <b>no és commutatiu</b>, per això importa tant el costat pel qual es multiplica.');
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
          msg: 'He llegit el nombre ' + fracTxt(f) + '.'
        };
      }
      if (Q.modo === 'matriz') {
        var Mm = alg().parseMat(s);
        var mismaDim = (Mm.f === Q.clave.f && Mm.c === Q.clave.c);
        return {
          ok: mismaDim && alg().matIgual(Mm, Q.clave), leido: KD(alg().matTex(Mm)),
          msg: mismaDim ? 'He llegit una matriu de ' + alg().dimTxt(Mm) + '.'
            : 'He llegit una matriu de ' + alg().dimTxt(Mm) + ', però la solució és de ' +
              alg().dimTxt(Q.clave) + ': repassa primer la dimensió.'
        };
      }
      if (Q.modo === 'sino') {
        var t = s.toLowerCase().replace(/[áàä]/g, 'a').replace(/[íìï]/g, 'i').replace(/\.$/, '');
        var si = /^(si|s|cert|veritat|v|verdadero|cierto)$/.test(t);
        var no = /^(no|n|fals|falso|f)$/.test(t);
        if (!si && !no) {
          throw Error('Contesta simplement «sí» o «no» (també valen «v» i «f»). ' +
            'He llegit «' + s + '».');
        }
        return {
          ok: (si ? 'si' : 'no') === Q.clave, leido: '<b>' + (si ? 'sí' : 'no') + '</b>',
          msg: 'He llegit «' + (si ? 'sí' : 'no') + '».'
        };
      }
      /* modo 'dim': 3x2, 3 x 2, 3×2, 3,2 */
      var d = s.toLowerCase().replace(/\s+/g, '').replace(/[×*,·]/g, 'x').replace(/por/g, 'x');
      var mm = /^(\d+)x(\d+)$/.exec(d);
      if (!mm) {
        throw Error('Escriu la dimensió amb el format files × columnes, per exemple 3x2. ' +
          'He llegit «' + s + '».');
      }
      var leido = mm[1] + 'x' + mm[2];
      return {
        ok: leido === Q.clave, leido: '<b>' + mm[1] + ' × ' + mm[2] + '</b>',
        msg: 'He llegit la dimensió ' + mm[1] + ' × ' + mm[2] + '.'
      };
    } catch (e) {
      return {
        ok: false, leido: '', error: true,
        msg: (e && e.message) ? e.message : 'No he entès la resposta.'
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

    var api = M.shell(node, 'Autoavaluació del tema',
      'Qüestions <b>generades a l\'atzar</b> sobre tot el tema: dimensions, tipus de matriu, ' +
      'transposada, suma i resta, producte, potències, rang, inversa i equacions matricials. ' +
      'Escriu la resposta al camp <b>La teva resposta</b> i prem <b>Comprova</b> (o Retorn). Segons la ' +
      'qüestió cal escriure un <b>nombre</b> (val una fracció: <code>3/4</code>), una ' +
      '<b>matriu per files</b> (<code>2 1; 1 1</code>, o amb fraccions <code>1/2 3; 0 -2</code>), ' +
      'una <b>dimensió</b> (<code>3x2</code>) o simplement <code>sí</code> / <code>no</code>. ' +
      'Canvia la <b>llavor</b> per a tenir una tanda diferent i usa <b>Següent qüestió</b> per a ' +
      'avançar; el marcador va guardant els teus encerts.',
      [
        {
          id: 'tipo', label: 'Tema de les qüestions', type: 'select', value: 'aleatorio', ancho: '17rem',
          options: [{ value: 'aleatorio', label: 'Aleatori (tot el tema)' }].concat(TIPOS_Q)
        },
        { id: 'semilla', label: 'Llavor', type: 'number', min: 1, max: 9999, value: 7, ancho: '9rem' },
        { id: 'n', label: 'Qüestió número', type: 'number', min: 1, max: 400, value: 1, ancho: '9rem' },
        {
          id: 'resp', label: 'La teva resposta', type: 'text', value: '', ancho: '18rem',
          place: '3/4 · 2 1; 1 1 · 3x2 · sí'
        },
        { id: 'comprobar', label: 'Comprova', type: 'button', click: function (c) { c._chk = true; } },
        {
          id: 'sig', label: 'Següent qüestió', type: 'button',
          click: function (c) { c.n.value = String(Number(c.n.value || 1) + 1); limpia(c); }
        },
        {
          id: 'ant', label: 'Qüestió anterior', type: 'button',
          click: function (c) { c.n.value = String(Math.max(1, Number(c.n.value || 1) - 1)); limpia(c); }
        },
        { id: 'ver', label: 'Veure la solució', type: 'button', click: function () { verSol = true; } },
        chips([
          {
            txt: 'Tanda completa del tema', tip: 'qüestions de tots els apartats',
            set: { tipo: 'aleatorio', semilla: 7, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Repàs · dimensions i tipus', tip: 'apartats 1.1 a 1.4',
            set: { tipo: 'dimension', semilla: 12, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Repàs · suma i producte', tip: 'apartats 1.5 a 1.8',
            set: { tipo: 'producto', semilla: 21, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Repàs · potències', tip: 'apartat 1.9',
            set: { tipo: 'potencia', semilla: 33, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Repàs · rang', tip: 'apartats 1.11 a 1.13',
            set: { tipo: 'rango', semilla: 44, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Repàs · inversa', tip: 'apartats 1.14 a 1.15',
            set: { tipo: 'inversa', semilla: 55, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Repàs · equacions matricials', tip: 'apartat 1.16',
            set: { tipo: 'ecuacion', semilla: 66, n: 1 }, extra: function (c) { limpia(c); }
          },
          {
            txt: 'Llavor a l\'atzar', tip: 'una altra tanda diferent',
            set: { n: 1 },
            extra: function (c) {
              c.semilla.value = String(1 + Math.floor(Math.random() * 9000));
              limpia(c);
            }
          },
          {
            txt: 'Reinicia el marcador', tip: 'posa els encerts a zero',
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

        var h = '<div class="ap-enun"><b>Qüestió ' + Q.numero + ' · ' + M.esc(Q.titulo) + '</b>' +
          '<div class="mtxd-ref">llavor ' + Q.semilla + ' · tema: ' + M.esc(nombreQ(Q.tipo)) + '</div>' +
          M.texifica(Q.enun) + '</div>';
        h += parrafo('<b>Com es contesta:</b> ' + Q.pide);

        if (!C) {
          h += aviso(texto === ''
            ? 'Escriu la resposta al camp <b>La teva resposta</b> i prem <b>Comprova</b> (o Retorn). Si t\'encalles, prem <b>Veure la solució</b> per tenir l\'explicació pas a pas.'
            : 'Prem <b>Comprova</b> (o Retorn) per corregir la resposta.');
          h += pista(Q.pista);
        } else if (C.error) {
          h += aviso('<b>No he pogut llegir la teva resposta.</b> ' + M.esc(C.msg));
          h += pista(Q.pista);
        } else {
          if (marcador[Q.clavePregunta] === undefined && !vistas[Q.clavePregunta]) marcador[Q.clavePregunta] = C.ok;
          h += C.ok
            ? bien('<b>Correcte.</b> ' + C.msg)
            : mal('<b>Encara no.</b> ' + C.msg + ' Torna-ho a intentar o prem <b>Veure la solució</b>.');
          if (C.leido) {
            h += '<div class="mtxd-caja"><span class="mtxd-et">la teva resposta:</span> ' + C.leido + '</div>';
          }
          if (!C.ok) h += pista(Q.pista);
        }

        if (ver) {
          h += titulo('Solució pas a pas');
          h += Q.explica();
          h += '<div class="mtxd-solucion"><b>Resposta correcta:</b> <code>' +
            M.esc(respuestaModelo(Q)) + '</code></div>';
        }

        var claves = Object.keys(marcador);
        var aciertos = 0, i;
        for (i = 0; i < claves.length; i++) if (marcador[claves[i]]) aciertos++;
        var fallos = claves.length - aciertos;

        h += M.resultado(aciertos + ' / ' + claves.length, 'qüestions encertades a la primera');
        h += figMarcador(aciertos, fallos);
        h += M.kvs([
          'tema = <b>' + M.esc(nombreQ(Q.tipo)) + '</b>',
          'qüestió = <b>' + Q.numero + '</b>',
          'llavor = <b>' + Q.semilla + '</b>',
          'respostes = <b>' + claves.length + '</b>',
          'encerts = <b>' + aciertos + '</b>',
          'errors = <b>' + fallos + '</b>'
        ]);
        h += parrafo('El marcador només compta la primera resposta que comprovis a cada qüestió (si abans demanes la solució, no compta). Amb la <b>mateixa llavor</b> surten sempre les mateixes qüestions, així que pots repetir la tanda o compartir-la amb un company.');
        return h;
      }, 'Escriu la resposta amb el format que demana la qüestió: un nombre com <code>3/4</code>, ' +
        'una matriu com <code>2 1; 1 1</code>, una dimensió com <code>3x2</code> o <code>sí</code> / <code>no</code>.'));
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
