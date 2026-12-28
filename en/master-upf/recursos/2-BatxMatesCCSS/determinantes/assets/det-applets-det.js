/* =====================================================================
   det-applets-det.js · Tema 2 «Determinantes»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/determinantes/assets/det-applets-det.js

   CAPA DE ÁLGEBRA DE DETERMINANTES del tema. Se carga DESPUÉS del núcleo
   det-applets.js y de la capa matricial det-applets-alg.js, y añade
   propiedades a window.DET. No registra ningún applet: solo pone el
   motor exacto que usan los módulos A, B, C y D y el applet de
   diagnóstico del núcleo.

   Toda la aritmética es EXACTA con fracciones de BigInt (DET.Frac). No
   aparece ni una sola coma flotante en los cálculos: los seis productos
   de Sarrus, los adjuntos, el método de hacer ceros, el método de los
   orlados y la inversa por la adjunta se calculan con fracciones, así
   que 1/3, 7/12 o −5/2 salen tal cual.

   ---------------------------------------------------------------------
   ÍNDICE DE LA CAPA
   ---------------------------------------------------------------------
     1 · utilidades internas (normalización de matrices, texto en
         castellano con coma decimal y signo menos U+2212)
     2 · regla de Sarrus: sarrus
     3 · submatrices, menores complementarios y adjuntos:
         subMat, menorComp, signoAdj, adjunto, matAdjuntos
     4 · desarrollo por los adjuntos: desarrollo, mejorLinea
     5 · método de hacer ceros: hacerCeros
     6 · propiedades detectadas: detPropiedades
     7 · menores de una matriz y rango por orlados:
         menoresDeOrden, cuentaMenores, orlados, rangoMenores
     8 · inversa por la matriz de los adjuntos: inversaDet
     9 · determinante y rango con un parámetro:
         polDeMatriz, detParam, rangoParamEstudio
    10 · publicación en window.DET

   ---------------------------------------------------------------------
   API que añade a window.DET
   ---------------------------------------------------------------------

   SARRUS
     .sarrus(A)                  exige orden 3
                                 -> {positivos:[T,T,T], negativos:[T,T,T],
                                     sumaPositivos, sumaNegativos,
                                     total:Frac, orden:3, tex, matTex}
                                 cada término T es
                                 {factores:[Frac,Frac,Frac],
                                  indices:[[i,j],[i,j],[i,j]],   (base 0)
                                  indices1:[[i,j],…],            (base 1)
                                  signo: 1|-1, valor:Frac,
                                  tex, txt, diagonal:'principal'|'secundaria'|
                                  'paralela'}

   MENORES COMPLEMENTARIOS Y ADJUNTOS  (i, j en BASE 0)
     .subMat(A, i, j)            Mat sin la fila i ni la columna j
     .menorComp(A, i, j)         Frac: determinante del menor complementario
     .signoAdj(i, j)             1 o -1, el (−1)^{i+j} del tablero
     .adjunto(A, i, j)           Frac: signoAdj · menorComp
     .matAdjuntos(A)             Mat de los adjuntos, Adj(A)
     .tableroSignos(n)           matriz n×n de 1 y −1 (para dibujar)

   DESARROLLO POR LOS ADJUNTOS
     .desarrollo(A, tipo, k)     tipo en 'fila' | 'columna', k en BASE 0
                                 -> {terminos:[{elem, signo, menor,
                                     menorMat, adjunto, producto, i, j,
                                     i1, j1, tex, txt}],
                                     total:Frac, ceros, tipo, indice,
                                     indice1, orden, tex, matTex,
                                     descripcion}
     .mejorLinea(A)              -> {tipo, indice, indice1, ceros,
                                     descripcion, empates:[…]}

   MÉTODO DE HACER CEROS
     .hacerCeros(A, opts)        opts {pivote:[i,j], columna:j, fila:i,
                                       rondas:n (por omisión, hasta orden 2)}
                                 -> {pasos:[{descripcion, matriz, factor,
                                     tipo, tex}],
                                     rondas:[…], total:Frac, matrizFinal,
                                     factor:Frac, orden, nulo}

   PROPIEDADES
     .detPropiedades(A)          array de propiedades detectadas:
                                 [{clave, titulo, tipo:'anula'|'simplifica'|
                                   'informativa', descripcion, tex,
                                   anula:bool, valor:Frac|null,
                                   factor:Frac|null, lineas:[…]}]

   MENORES Y RANGO POR MENORES
     .menoresDeOrden(A, h)       [{filas, cols, filas1, cols1, mat,
                                   valor:Frac, nulo, tex}]   (base 0)
     .cuentaMenores(f, c, h)     número combinatorio C(f,h)·C(c,h)
     .orlados(A, filas, cols)    menores orlados de uno dado:
                                 [{filas, cols, filas1, cols1, mat, valor,
                                   filaNueva, colNueva, descripcion}]
     .rangoMenores(A)            método de los orlados de verdad:
                                 -> {rango, pasos:[{descripcion, orden,
                                     menor, valor, tex}], menorTestigo,
                                     orden, maximo, tex}

   INVERSA POR DETERMINANTES
     .inversaDet(A)              -> {existe, det:Frac, adj:Mat, adjT:Mat,
                                     inv:Mat, pasos:[{descripcion, tex}],
                                     motivo, orden, comprobacion}

   PARÁMETRO
     .polDeMatriz(A, 'k')        -> {pol, tex, grado, letra, matTex, matriz}
     .detParam(A, 'k')           -> {pol, polTex, grado, letra, raices,
                                     factorizacion, factorTex, casos,
                                     tabla, matTex, cuadratica, tex,
                                     siempreNulo, constante}
     .rangoParamEstudio(A, 'k')  -> {letra, generico, criticos, tabla,
                                     pasos, tex, matTex, f, c, maximo}

   FORMATO DE ENTRADA DE LAS MATRICES
     Toda función de esta capa acepta indistintamente:
       · un Mat de la capa matricial,
       · un array de arrays de números, cadenas o Frac,
       · una cadena «1 2 3; 4 5 6» (se lee con DET.parseMat).
     Las funciones con parámetro (polDeMatriz, detParam,
     rangoParamEstudio) aceptan además:
       · una cadena con el parámetro: «1 k 0; k 1 2» (se lee con
         DET.parseMatParam),
       · el objeto {A, f, c, letra} que devuelve DET.parseMatParam, con
         cada entrada como polinomio (array de Frac por grados),
       · un array de arrays de cadenas: [['1','k'],['k','1']].

   ÍNDICES
     Dentro de la capa los índices son BASE 0 (i = 0 es la primera fila).
     Todos los textos de «descripcion» que se muestran al alumno usan
     BASE 1 («fila 1, columna 1»), coma decimal y el signo menos U+2212.
     El LaTeX aparece únicamente en los campos llamados «tex».

   Sin OJS, sin CDN, sin dependencias externas. JS clásico (var/function)
   salvo el uso de BigInt, que ya usa el núcleo.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.DET;
  if (!S) {
    if (window.console && console.warn) {
      console.warn('det-applets-det.js needs det-applets.js loaded before.');
    }
    return;
  }
  if (!S.matricial) {
    if (window.console && console.warn) {
      console.warn('det-applets-det.js needs det-applets-alg.js loaded before.');
    }
  }

  var Frac = S.Frac;
  var MENOS = '\u2212';                       /* signo menos tipográfico */

  /* ==================================================================
     1 · utilidades internas
     ================================================================== */
  function F0() { return new Frac(0); }
  function F1() { return new Frac(1); }
  function F(v) { return S.fracDe(v); }
  function cero(f) { return f.n === 0n; }
  function negat(f) { return f.n < 0n; }
  function absF(f) { return negat(f) ? f.opuesto() : new Frac(f.n, f.d); }
  function igualF(a, b) { return a.cmp(b) === 0; }
  function fTex(f) { return f.tex(true); }

  /* Normaliza cualquier entrada admitida a un Mat. */
  function mat(A, nombre) {
    nombre = nombre || 'the Matrix';
    if (A && A.a && A.f !== undefined && A.c !== undefined) return A;
    if (typeof A === 'string') return S.parseMat(A);
    if (A && A.length) return new S.Mat(A);
    throw Error('Missing ' + nombre + '. Write it with the rows separated by ";" and the ' +
      'elements with spaces, for example 1 2 3; 4 5 6; 7 8 10.');
  }
  function exigeCuadrada(A, para) {
    A = mat(A);
    if (A.f !== A.c) {
      throw Error('Only square matrices have determinants: this is ' + A.f + '×' + A.c +
        '. ' + (para || 'Write as many rows as columns.'));
    }
    return A;
  }
  function exigeOrden(A, n, para) {
    A = exigeCuadrada(A, para);
    if (A.f !== n) {
      throw Error('This rule only applies to order ' + n + ', and the matrix is of order ' + A.f +
        '. ' + (para || ''));
    }
    return A;
  }
  function exigeIndice(v, max, nombre) {
    var k = Number(v);
    if (!isFinite(k) || Math.round(k) !== k) {
      throw Error('The number of ' + nombre + ' it must be a whole. Remember that inside the engine ' +
        'is counted from 0, so the first ' + nombre + ' it is 0.');
    }
    if (k < 0 || k >= max) {
      throw Error('There is no ' + nombre + ' ' + (k + 1) + 'The matrix has only ' + max +
        '. Choose a value between 1 and ' + max + '.');
    }
    return k;
  }

  /* Texto de un número para el alumno: entero, decimal con coma o
     fracción, siempre con el signo menos U+2212. */
  function numTxt(f) {
    f = F(f);
    var neg = negat(f), n = neg ? -f.n : f.n, d = f.d, k, pot = 1n;
    if (d === 1n) return (neg ? MENOS : '') + n.toString();
    for (k = 1; k <= 3; k++) {
      pot = pot * 10n;
      if ((n * pot) % d === 0n) {
        var e = (n * pot) / d, s = e.toString();
        while (s.length <= k) s = '0' + s;
        return (neg ? MENOS : '') + s.slice(0, s.length - k) + ',' + s.slice(s.length - k);
      }
    }
    return (neg ? MENOS : '') + n.toString() + '/' + d.toString();
  }
  /* Como numTxt, pero entre paréntesis si es negativo: + (−3) */
  function parTxt(f) {
    f = F(f);
    return negat(f) ? '(' + numTxt(f) + ')' : numTxt(f);
  }
  function prodTxt(lista) {
    return lista.map(parTxt).join(' · ');
  }
  function prodTex(lista) {
    return lista.map(function (f) {
      return (f.d === 1n && f.n >= 0n) ? fTex(f) : '\\left(' + fTex(f) + '\\right)';
    }).join(' \\cdot ');
  }
  /* Un determinante se escribe con barras verticales; una matriz, con
     paréntesis (esto último ya lo hace S.matTex). */
  function detTex(M) {
    M = mat(M);
    var filas = [], i, j;
    for (i = 0; i < M.f; i++) {
      var cel = [];
      for (j = 0; j < M.c; j++) cel.push(fTex(M.a[i][j]));
      filas.push(cel.join(' & '));
    }
    return '\\begin{vmatrix}' + filas.join(' \\\\ ') + '\\end{vmatrix}';
  }
  function lista1(v) {                        /* [0,2] -> "1 y 3" */
    var t = v.map(function (x) { return String(x + 1); });
    if (t.length === 1) return t[0];
    return t.slice(0, t.length - 1).join(', ') + ' and ' + t[t.length - 1];
  }
  function ordinalLinea(tipo) { return tipo === 'columna' ? 'columna' : 'fila'; }
  function letraLinea(tipo) { return tipo === 'columna' ? 'C' : 'F'; }

  function copiaMat(A) { return mat(A).copia(); }
  function subLista(A, filas, cols) {         /* submatriz por listas de índices */
    A = mat(A);
    var a = [], p, q;
    for (p = 0; p < filas.length; p++) {
      var fila = [];
      for (q = 0; q < cols.length; q++) fila.push(A.a[filas[p]][cols[q]]);
      a.push(fila);
    }
    return new S.Mat(a);
  }
  function combina(n, r) {                    /* subconjuntos de tamaño r de 0..n-1 */
    var out = [];
    if (r < 0 || r > n) return out;
    (function rec(inicio, acc) {
      if (acc.length === r) { out.push(acc.slice()); return; }
      var i;
      for (i = inicio; i < n; i++) { acc.push(i); rec(i + 1, acc); acc.pop(); }
    })(0, []);
    return out;
  }
  function binom(n, k) {
    if (k < 0 || k > n) return 0;
    var r = 1, i;
    for (i = 0; i < k; i++) r = r * (n - i) / (i + 1);
    return Math.round(r);
  }

  /* ==================================================================
     2 · regla de Sarrus (solo orden 3)
     ================================================================== */
  var SARRUS_POS = [
    { idx: [[0, 0], [1, 1], [2, 2]], diagonal: 'principal' },
    { idx: [[0, 1], [1, 2], [2, 0]], diagonal: 'paralela' },
    { idx: [[0, 2], [1, 0], [2, 1]], diagonal: 'paralela' }
  ];
  var SARRUS_NEG = [
    { idx: [[0, 2], [1, 1], [2, 0]], diagonal: 'secundaria' },
    { idx: [[0, 0], [1, 2], [2, 1]], diagonal: 'paralela' },
    { idx: [[0, 1], [1, 0], [2, 2]], diagonal: 'paralela' }
  ];

  function terminoSarrus(A, def, signo) {
    var fac = def.idx.map(function (p) { return A.a[p[0]][p[1]]; });
    var v = fac[0].por(fac[1]).por(fac[2]);
    return {
      factores: fac,
      indices: def.idx.map(function (p) { return [p[0], p[1]]; }),
      indices1: def.idx.map(function (p) { return [p[0] + 1, p[1] + 1]; }),
      nombres: def.idx.map(function (p) { return 'a' + (p[0] + 1) + (p[1] + 1); }),
      signo: signo,
      diagonal: def.diagonal,
      valor: v,
      tex: prodTex(fac) + ' = ' + fTex(v),
      txt: prodTxt(fac) + ' = ' + numTxt(v)
    };
  }

  function sarrus(A) {
    A = exigeOrden(A, 3, 'Sarrus\'s rule only applies to determinants of order 3: ' +
      'in order 4 or more must be developed by the attachments.');
    var pos = SARRUS_POS.map(function (d) { return terminoSarrus(A, d, 1); });
    var neg = SARRUS_NEG.map(function (d) { return terminoSarrus(A, d, -1); });
    var sp = pos[0].valor.mas(pos[1].valor).mas(pos[2].valor);
    var sn = neg[0].valor.mas(neg[1].valor).mas(neg[2].valor);
    var total = sp.menos(sn);
    var tex = '\\begin{aligned}\\det(A) &= ' +
      pos.map(function (t) { return prodTex(t.factores); }).join(' + ') +
      ' - \\left(' + neg.map(function (t) { return prodTex(t.factores); }).join(' + ') + '\\right) \\\\' +
      '&= \\left(' + pos.map(function (t) { return fTex(t.valor); }).join(' + ') + '\\right) - ' +
      '\\left(' + neg.map(function (t) { return fTex(t.valor); }).join(' + ') + '\\right) \\\\' +
      '&= ' + fTex(sp) + ' - \\left(' + fTex(sn) + '\\right) = ' + fTex(total) +
      '\\end{aligned}';
    return {
      positivos: pos, negativos: neg,
      sumaPositivos: sp, sumaNegativos: sn,
      total: total, valor: total, orden: 3,
      matriz: A, matTex: S.matTex(A), tex: tex,
      descripcion: 'The sum of the three products of the main diagonal and their parallels is ' +
        numTxt(sp) + ', and that of the three of the secondary diagonal and its parallels ' +
        numTxt(sn) + '. The determinant is the difference: ' + numTxt(total) + '.'
    };
  }

  /* ==================================================================
     3 · submatrices, menores complementarios y adjuntos
     ================================================================== */
  function subMat(A, i, j) {
    A = mat(A);
    i = exigeIndice(i, A.f, 'fila');
    j = exigeIndice(j, A.c, 'columna');
    if (A.f === 1 || A.c === 1) {
      throw Error('When deleting the row ' + (i + 1) + ' and the column ' + (j + 1) + ' of an matrix of ' +
        A.f + '×' + A.c + ' there is no row or column left. The minor of an ' +
        'the element only makes sense from order 2; in order 1 it is taken equal to 1 by convention.');
    }
    var a = [], p, q;
    for (p = 0; p < A.f; p++) {
      if (p === i) continue;
      var fila = [];
      for (q = 0; q < A.c; q++) { if (q === j) continue; fila.push(A.a[p][q]); }
      a.push(fila);
    }
    return new S.Mat(a);
  }

  function menorComp(A, i, j) {
    A = exigeCuadrada(A, 'The minor is defined within a determinant.');
    i = exigeIndice(i, A.f, 'fila');
    j = exigeIndice(j, A.c, 'columna');
    if (A.f === 1) return F1();               /* convenio: determinante vacío = 1 */
    return S.det(subMat(A, i, j));
  }

  function signoAdj(i, j) {
    var a = Number(i), b = Number(j);
    if (!isFinite(a) || !isFinite(b) || Math.round(a) !== a || Math.round(b) !== b) {
      throw Error('To calculate the sign (−1)^(i+j) two integer indices are required.');
    }
    return ((a + b) % 2 === 0) ? 1 : -1;
  }

  function adjunto(A, i, j) {
    A = exigeCuadrada(A, 'The attachment of an element is defined within a determinant.');
    var m = menorComp(A, i, j);
    return signoAdj(i, j) === 1 ? m : m.opuesto();
  }

  function matAdjuntos(A) {
    A = exigeCuadrada(A, 'The matrix of attachments only exists if the matrix is square.');
    var a = [], i, j;
    for (i = 0; i < A.f; i++) {
      a.push([]);
      for (j = 0; j < A.c; j++) a[i].push(adjunto(A, i, j));
    }
    return new S.Mat(a);
  }

  function tableroSignos(n) {
    var k = Number(n), a = [], i, j;
    if (!isFinite(k) || k < 1 || Math.round(k) !== k) {
      throw Error('The sign board is drawn for an integer order greater than or equal to 1.');
    }
    for (i = 0; i < k; i++) {
      a.push([]);
      for (j = 0; j < k; j++) a[i].push(signoAdj(i, j));
    }
    return a;
  }

  /* ==================================================================
     4 · desarrollo por los adjuntos
     ================================================================== */
  function normTipo(tipo) {
    var t = String(tipo === undefined ? 'fila' : tipo).toLowerCase();
    if (t === 'fila' || t === 'f' || t === 'filas') return 'fila';
    if (t === 'columna' || t === 'c' || t === 'columnas' || t === 'col') return 'columna';
    throw Error('The development is done by a row or by a column: write “row” or “column”, ' +
      'no »' + tipo + '».');
  }

  function desarrollo(A, tipo, k) {
    A = exigeCuadrada(A, 'Development by attachments only applies to one determinant.');
    tipo = normTipo(tipo);
    var n = A.f;
    k = exigeIndice(k === undefined ? 0 : k, n, tipo === 'fila' ? 'fila' : 'columna');
    var terminos = [], total = F0(), ceros = 0, t;
    for (t = 0; t < n; t++) {
      var i = (tipo === 'fila') ? k : t;
      var j = (tipo === 'fila') ? t : k;
      var elem = A.a[i][j];
      var sg = signoAdj(i, j);
      var men = menorComp(A, i, j);
      var adj = sg === 1 ? men : men.opuesto();
      var prod = elem.por(adj);
      if (cero(elem)) ceros++;
      total = total.mas(prod);
      terminos.push({
        elem: elem, signo: sg, menor: men,
        menorMat: (n === 1 ? null : subMat(A, i, j)),
        adjunto: adj, producto: prod,
        i: i, j: j, i1: i + 1, j1: j + 1,
        nombre: 'a' + (i + 1) + (j + 1),
        nombreAdj: 'A' + (i + 1) + (j + 1),
        tex: 'a_{' + (i + 1) + (j + 1) + '} \\cdot A_{' + (i + 1) + (j + 1) + '} = ' +
          prodTex([elem, adj]) + ' = ' + fTex(prod),
        txt: 'a' + (i + 1) + (j + 1) + ' · A' + (i + 1) + (j + 1) + ' = ' +
          prodTxt([elem, adj]) + ' = ' + numTxt(prod)
      });
    }
    var tex = '\\det(A) = ' + terminos.map(function (x, p) {
      return (p === 0 ? '' : ' + ') + 'a_{' + x.i1 + x.j1 + '}A_{' + x.i1 + x.j1 + '}';
    }).join('') + ' = ' + terminos.map(function (x) { return prodTex([x.elem, x.adjunto]); }).join(' + ') +
      ' = ' + fTex(total);
    return {
      terminos: terminos, total: total, valor: total, ceros: ceros,
      tipo: tipo, indice: k, indice1: k + 1, orden: n,
      matriz: A, matTex: S.matTex(A), tex: tex,
      descripcion: 'We developed for the ' + ordinalLinea(tipo) + ' ' + (k + 1) + ': multiplicamos ' +
        'each element of that ' + ordinalLinea(tipo) + ' by his assistant and we add the ' + n +
        ' products. The result is ' + numTxt(total) + '.' +
        (ceros ? ' Esa ' + ordinalLinea(tipo) + ' tiene ' + ceros + ' zero' + (ceros === 1 ? '' : 's') +
          ', so that ' + (ceros === 1 ? 'a sumando disappears' : 'those addends disappear') + '.' : '')
    };
  }

  function cerosLinea(A, tipo, k) {
    var n = (tipo === 'fila') ? A.c : A.f, t, c = 0;
    for (t = 0; t < n; t++) {
      if (cero(tipo === 'fila' ? A.a[k][t] : A.a[t][k])) c++;
    }
    return c;
  }

  function mejorLinea(A) {
    A = exigeCuadrada(A, 'To choose the line of development the matrix must be square.');
    var n = A.f, mejor = null, empates = [], i;
    for (i = 0; i < n; i++) {
      empates.push({ tipo: 'fila', indice: i, indice1: i + 1, ceros: cerosLinea(A, 'fila', i) });
    }
    for (i = 0; i < n; i++) {
      empates.push({ tipo: 'columna', indice: i, indice1: i + 1, ceros: cerosLinea(A, 'columna', i) });
    }
    empates.forEach(function (L) {
      if (!mejor || L.ceros > mejor.ceros) mejor = L;
    });
    var iguales = empates.filter(function (L) { return L.ceros === mejor.ceros; });
    return {
      tipo: mejor.tipo, indice: mejor.indice, indice1: mejor.indice1, ceros: mejor.ceros,
      lineas: empates, empates: iguales,
      descripcion: mejor.ceros === 0
        ? 'No line has zeros, so no matter where you develop: we choose row 1.'
        : 'La ' + ordinalLinea(mejor.tipo) + ' ' + mejor.indice1 + ' it is the one with the most zeros (' +
          mejor.ceros + '), so developing by it we save ' + mejor.ceros +
          ' smaller' + (mejor.ceros === 1 ? '' : 'es') + ' of order ' + (n - 1) + '.'
    };
  }

  /* ==================================================================
     5 · método de hacer ceros
     Solo se usa la operación F_i -> F_i + k·F_j, que NO altera el
     determinante. Si el pivote no es 1 ni −1 se saca factor común de su
     fila (propiedad 5), y ese factor queda registrado y multiplica al
     final.
     ================================================================== */
  function buscaPivote(A, opts) {
    var n = A.f, i, j;
    if (opts && opts.pivote) {
      i = exigeIndice(opts.pivote[0], n, 'fila');
      j = exigeIndice(opts.pivote[1], n, 'columna');
      if (cero(A.a[i][j])) {
        throw Error('The element of the row ' + (i + 1) + ', column ' + (j + 1) +
          ' is 0 and cannot pivot: choose a non-zero, better a 1 or un −1.');
      }
      return [i, j];
    }
    var colFija = (opts && opts.columna !== undefined) ? exigeIndice(opts.columna, n, 'columna') : null;
    var filaFija = (opts && opts.fila !== undefined) ? exigeIndice(opts.fila, n, 'fila') : null;
    var mejor = null;
    for (i = 0; i < n; i++) {
      for (j = 0; j < n; j++) {
        if (colFija !== null && j !== colFija) continue;
        if (filaFija !== null && i !== filaFija) continue;
        var v = A.a[i][j];
        if (cero(v)) continue;
        /* prioridad: 1, luego −1, luego entero, luego lo que haya.
           A igualdad, el que tenga más ceros en su columna. */
        var pri = igualF(v, F1()) ? 0 : (igualF(v, F1().opuesto()) ? 1 : (v.d === 1n ? 2 : 3));
        var cand = { i: i, j: j, pri: pri, ceros: cerosLinea(A, 'columna', j) };
        if (!mejor || cand.pri < mejor.pri || (cand.pri === mejor.pri && cand.ceros > mejor.ceros)) {
          mejor = cand;
        }
      }
    }
    return mejor ? [mejor.i, mejor.j] : null;
  }

  function hacerCeros(A, opts) {
    A = exigeCuadrada(A, 'The zeroing method calculates a determinant, so the matrix ' +
      'it should have as many rows as columns.');
    opts = opts || {};
    var pasos = [], rondas = [];
    var factor = F1();                        /* det(A) = factor · det(actual) */
    var actual = A.copia();
    var limite = (opts.rondas === undefined) ? Infinity : Number(opts.rondas);
    var vueltas = 0, nulo = false;

    pasos.push({
      tipo: 'inicio', factor: null, matriz: actual.copia(),
      descripcion: 'We start from the determinant of order ' + actual.f + '. We will only use the ' +
        'operation Fi → Fi + k · Fj, which does not change the value of the determinant.',
      tex: '\\det(A) = ' + detTex(actual)
    });

    while (actual.f > 2 && vueltas < limite) {
      var piv = buscaPivote(actual, vueltas === 0 ? opts : null);
      if (!piv) {
        nulo = true;
        pasos.push({
          tipo: 'nulo', factor: null, matriz: actual.copia(),
          descripcion: 'All elements are 0, so the determinant is 0.', tex: ''
        });
        break;
      }
      var pi = piv[0], pj = piv[1];
      var ronda = { orden: actual.f, pivote: [pi, pj], pivote1: [pi + 1, pj + 1], factor: null, pasos: [] };

      /* 1 · si el pivote no es ±1, se saca factor de su fila */
      var pv = actual.a[pi][pj];
      if (!igualF(absF(pv), F1())) {
        var g = pv;
        var nueva = actual.copia(), q;
        for (q = 0; q < nueva.c; q++) nueva.a[pi][q] = nueva.a[pi][q].entre(g);
        factor = factor.por(g);
        ronda.factor = g;
        var pf = {
          tipo: 'factor', factor: g, matriz: nueva.copia(),
          descripcion: 'The pivot chosen is the element of the row ' + (pi + 1) + ', column ' +
            (pj + 1) + 'That\'s right ' + numTxt(g) + '. We take out common factor ' + numTxt(g) +
            ' of the row ' + (pi + 1) + 'Multiply a line by a number multiply the ' +
            'determined by that number, so the factor ' + numTxt(g) + ' go outside and the ' +
            'pivot becomes 1.',
          tex: '\\det = ' + fTex(g) + '\\cdot' + detTex(nueva)
        };
        pasos.push(pf); ronda.pasos.push(pf);
        actual = nueva;
        pv = actual.a[pi][pj];
      } else {
        var pe = {
          tipo: 'pivote', factor: null, matriz: actual.copia(),
          descripcion: 'We choose the row element as pivot ' + (pi + 1) + ', column ' +
            (pj + 1) + 'That\'s right ' + numTxt(pv) + ': to be ' + numTxt(pv) +
            ' accounts to make zeros come out without fractions.',
          tex: ''
        };
        pasos.push(pe); ronda.pasos.push(pe);
      }

      /* 2 · ceros en el resto de la columna del pivote */
      var i;
      for (i = 0; i < actual.f; i++) {
        if (i === pi) continue;
        if (cero(actual.a[i][pj])) continue;
        var kf = actual.a[i][pj].entre(actual.a[pi][pj]).opuesto();   /* F_i -> F_i + kf·F_pi */
        var M = actual.copia(), c2;
        for (c2 = 0; c2 < M.c; c2++) M.a[i][c2] = M.a[i][c2].mas(kf.por(actual.a[pi][c2]));
        var ps = {
          tipo: 'ceros', factor: null, matriz: M.copia(),
          fila: i, filaPivote: pi, k: kf,
          descripcion: 'To the line ' + (i + 1) + ' we add ' + parTxt(kf) + ' sometimes the row ' +
            (pi + 1) + ' (F' + (i + 1) + ' → F' + (i + 1) + ' + ' + parTxt(kf) + '·F' + (pi + 1) +
            '), and thus the element of the row ' + (i + 1) + ', column ' + (pj + 1) +
            ' becomes 0. Adding one multiple of another to a line does not alter the determinant.',
          tex: 'F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '} + \\left(' + fTex(kf) + '\\right)F_{' +
            (pi + 1) + '}'
        };
        pasos.push(ps); ronda.pasos.push(ps);
        actual = M;
      }

      /* 3 · desarrollo por la columna del pivote: un único sumando */
      var D = desarrollo(actual, 'columna', pj);
      var elem = actual.a[pi][pj];
      var sg = signoAdj(pi, pj);
      var men = subMat(actual, pi, pj);
      factor = factor.por(elem).por(new Frac(sg));
      ronda.desarrollo = D;
      ronda.signo = sg;
      ronda.elem = elem;
      ronda.menor = men;
      var pd = {
        tipo: 'desarrollo', factor: elem.por(new Frac(sg)), matriz: men.copia(),
        descripcion: 'In the column ' + (pj + 1) + ' there is only one non-zero element left, the ' +
          'the row ' + (pi + 1) + 'That\'s right ' + numTxt(elem) + '. Developing by that column ' +
          'there is only one addition: ' + numTxt(elem) + ' by his name, whose sign is ' +
          (sg === 1 ? '+' : MENOS) + ' porque ' + (pi + 1) + ' + ' + (pj + 1) + ' = ' +
          (pi + pj + 2) + ' is ' + ((pi + pj) % 2 === 0 ? 'par' : 'odd') + '. We have one left ' +
          'determinant of order ' + men.f + '.',
        tex: '\\det = ' + (sg === 1 ? '' : '-') + prodTex([elem]) + '\\cdot' +
          detTex(men)
      };
      pasos.push(pd); ronda.pasos.push(pd);
      rondas.push(ronda);
      actual = men;
      vueltas++;
    }

    var restante = nulo ? F0() : S.det(actual);
    var total = nulo ? F0() : factor.por(restante);
    if (!nulo) {
      pasos.push({
        tipo: 'final', factor: factor, matriz: actual.copia(),
        descripcion: actual.f === 1
          ? 'The remaining order 1 determinant is valid ' + numTxt(restante) + '. Multiplying by ' +
            'everything we have taken away (' + numTxt(factor) + '), the decisive request ' +
            'vale ' + numTxt(total) + '.'
          : 'The Determinant of Order ' + actual.f + ' which remains is calculated directly and is worth ' +
            numTxt(restante) + '. Multiplying by all that we have been taking out (' +
            numTxt(factor) + '), the determinative order is worth ' + numTxt(total) + '.',
        tex: '\\det(A) = ' + prodTex([factor, restante]) + ' = ' + fTex(total)
      });
    }
    return {
      pasos: pasos, rondas: rondas, total: total, valor: total,
      matrizFinal: actual, restante: restante, factor: factor,
      orden: A.f, nulo: nulo, matriz: A, matTex: S.matTex(A)
    };
  }

  /* ==================================================================
     6 · propiedades que anulan o simplifican un determinante
     ================================================================== */
  function proporcion(u, v) {
    /* devuelve k con u = k·v, o null si no son proporcionales */
    var i, k = null;
    var uNulo = true, vNulo = true;
    for (i = 0; i < u.length; i++) { if (!cero(u[i])) uNulo = false; if (!cero(v[i])) vNulo = false; }
    if (uNulo || vNulo) return null;
    for (i = 0; i < u.length; i++) {
      if (cero(v[i])) { if (!cero(u[i])) return null; continue; }
      var q = u[i].entre(v[i]);
      if (k === null) k = q;
      else if (!igualF(k, q)) return null;
    }
    return k;
  }
  function mcdLista(lista) {
    /* mayor factor común (como Frac) de una lista de fracciones no todas nulas */
    var num = 0n, den = 1n, i, f, b;
    function bab(x) { return x < 0n ? -x : x; }
    function bmcd(a, b2) { a = bab(a); b2 = bab(b2); while (b2) { var t = a % b2; a = b2; b2 = t; } return a; }
    function bmcm(a, b2) { return a / bmcd(a, b2) * b2; }
    for (i = 0; i < lista.length; i++) {
      f = lista[i];
      if (cero(f)) continue;
      num = bmcd(num, bab(f.n));
      den = bmcm(den, f.d);
    }
    if (num === 0n) return null;
    b = new Frac(num, den);
    return b;
  }

  function detPropiedades(A) {
    A = mat(A);
    var out = [];
    if (A.f !== A.c) {
      out.push({
        clave: 'noCuadrada', titulo: 'The matrix is not square', tipo: 'informativa',
        anula: false, valor: null, factor: null, lineas: [],
        descripcion: 'This matrix is of ' + A.f + '×' + A.c + ' and only square matrices ' +
          'they have determinants. What can be calculated is its range.',
        tex: ''
      });
      return out;
    }
    var n = A.f, i, j, d = S.det(A);

    if (A.esNula()) {
      out.push({
        clave: 'nula', titulo: 'Null matrix', tipo: 'anula', anula: true, valor: F0(),
        factor: null, lineas: [],
        descripcion: 'All elements are 0, so the determinant is 0.',
        tex: '\\det(A) = 0'
      });
    }
    /* líneas de ceros */
    for (i = 0; i < n; i++) {
      if (A.fila(i).every(cero)) {
        out.push({
          clave: 'filaNula', titulo: 'A row of zeros', tipo: 'anula', anula: true, valor: F0(),
          factor: null, lineas: [{ tipo: 'fila', indice: i, indice1: i + 1 }],
          descripcion: 'The Row ' + (i + 1) + ' is all of zeros: a determinant with a line ' +
            'zero is 0.',
          tex: '\\det(A) = 0'
        });
      }
    }
    for (j = 0; j < n; j++) {
      if (A.col(j).every(cero)) {
        out.push({
          clave: 'columnaNula', titulo: 'A column of zeros', tipo: 'anula', anula: true,
          valor: F0(), factor: null, lineas: [{ tipo: 'columna', indice: j, indice1: j + 1 }],
          descripcion: 'The Column ' + (j + 1) + ' is all of zeros: a determinant with a line ' +
            'zero is 0.',
          tex: '\\det(A) = 0'
        });
      }
    }
    /* líneas iguales o proporcionales */
    var p, q, k;
    for (p = 0; p < n; p++) {
      for (q = p + 1; q < n; q++) {
        k = proporcion(A.fila(p), A.fila(q));
        if (k !== null) {
          out.push({
            clave: igualF(k, F1()) ? 'filasIguales' : 'filasProporcionales',
            titulo: igualF(k, F1()) ? 'Two equal rows' : 'Two proportional rows',
            tipo: 'anula', anula: true, valor: F0(), factor: k,
            lineas: [{ tipo: 'fila', indice: p, indice1: p + 1 }, { tipo: 'fila', indice: q, indice1: q + 1 }],
            descripcion: igualF(k, F1())
              ? 'The Rows ' + (p + 1) + ' and ' + (q + 1) + ' are equal, so the determinant is 0.'
              : 'The Row ' + (p + 1) + ' is ' + numTxt(k) + ' sometimes the row ' + (q + 1) +
                ': two proportional lines cancel the determinant.',
            tex: 'F_{' + (p + 1) + '} = ' + fTex(k) + 'F_{' + (q + 1) + '} \\Rightarrow \\det(A) = 0'
          });
        }
        k = proporcion(A.col(p), A.col(q));
        if (k !== null) {
          out.push({
            clave: igualF(k, F1()) ? 'columnasIguales' : 'columnasProporcionales',
            titulo: igualF(k, F1()) ? 'Two equal columns' : 'Two Proportional Columns',
            tipo: 'anula', anula: true, valor: F0(), factor: k,
            lineas: [{ tipo: 'columna', indice: p, indice1: p + 1 },
              { tipo: 'columna', indice: q, indice1: q + 1 }],
            descripcion: igualF(k, F1())
              ? 'The columns ' + (p + 1) + ' and ' + (q + 1) + ' they are the same, so the ' +
                'determinant is 0.'
              : 'The Column ' + (p + 1) + ' is ' + numTxt(k) + ' sometimes the column ' + (q + 1) +
                ': two proportional lines cancel the determinant.',
            tex: 'C_{' + (p + 1) + '} = ' + fTex(k) + 'C_{' + (q + 1) + '} \\Rightarrow \\det(A) = 0'
          });
        }
      }
    }
    /* triangular, diagonal, identidad */
    var esSup = S.esTriangularSup(A), esInf = S.esTriangularInf(A);
    if (esSup || esInf) {
      var prod = F1();
      for (i = 0; i < n; i++) prod = prod.por(A.a[i][i]);
      var nombre = (esSup && esInf) ? (S.esIdentidad(A) ? 'identity' : 'diagonal')
        : (esSup ? 'triangular Top' : 'lower Triangular');
      out.push({
        clave: 'triangular', titulo: 'Matrix ' + nombre, tipo: 'simplifica',
        anula: cero(prod), valor: prod, factor: null, lineas: [],
        descripcion: 'The matrix is ' + nombre + ', so the determinant is the product of ' +
          'elements of the main diagonal: ' + A.a.map(function (f2, r) { return numTxt(f2[r]); })
            .join(' · ') + ' = ' + numTxt(prod) + '.',
        tex: '\\det(A) = ' + prodTex(A.a.map(function (f2, r) { return f2[r]; })) + ' = ' + fTex(prod)
      });
    }
    /* factor común en una línea */
    for (i = 0; i < n; i++) {
      k = mcdLista(A.fila(i));
      if (k && !igualF(k, F1())) {
        out.push({
          clave: 'factorFila', titulo: 'Common factor in a row', tipo: 'simplifica',
          anula: false, valor: null, factor: k,
          lineas: [{ tipo: 'fila', indice: i, indice1: i + 1 }],
          descripcion: 'All items in the row ' + (i + 1) + ' they are multiples of ' +
            numTxt(k) + ': you can get that factor out of the determinant and the accounts are left ' +
            'smaller.',
          tex: '\\det(A) = ' + fTex(k) + '\\cdot\\det(A\')'
        });
      }
    }
    for (j = 0; j < n; j++) {
      k = mcdLista(A.col(j));
      if (k && !igualF(k, F1())) {
        out.push({
          clave: 'factorColumna', titulo: 'Common Factor in a Column', tipo: 'simplifica',
          anula: false, valor: null, factor: k,
          lineas: [{ tipo: 'columna', indice: j, indice1: j + 1 }],
          descripcion: 'All elements of the column ' + (j + 1) + ' they are multiples of ' +
            numTxt(k) + ': you can get that factor out of the determinant.',
          tex: '\\det(A) = ' + fTex(k) + '\\cdot\\det(A\')'
        });
      }
    }
    /* rango deficiente sin causa evidente: alguna línea es combinación de las demás */
    if (cero(d)) {
      var yaExplicado = out.some(function (o) { return o.anula; });
      if (!yaExplicado) {
        out.push({
          clave: 'combinacionLineal', titulo: 'One line is a linear combination of the others',
          tipo: 'anula', anula: true, valor: F0(), factor: null, lineas: [],
          descripcion: 'The determinant is 0 even if there are no null or proportional lines: ' +
            'some row is a linear combination of the others, and that also overrides the determinant. ' +
            'The range is ' + S.rango(A) + 'Less than the order ' + n + '.',
          tex: '\\det(A) = 0'
        });
      }
    }
    /* línea con muchos ceros: sugerencia de desarrollo */
    var ml = mejorLinea(A);
    if (ml.ceros > 0) {
      out.push({
        clave: 'lineaConCeros', titulo: 'There\'s a line with zeros', tipo: 'simplifica',
        anula: false, valor: null, factor: null,
        lineas: [{ tipo: ml.tipo, indice: ml.indice, indice1: ml.indice1 }],
        descripcion: ml.descripcion, tex: ''
      });
    }
    return out;
  }

  /* ==================================================================
     7 · menores de una matriz y rango por el método de los orlados
     ================================================================== */
  function cuentaMenores(f, c, h) {
    var m = Number(f), n = Number(c), k = Number(h);
    if (m === undefined || n === undefined) return 0;
    return binom(m, k) * binom(n, k);
  }

  function fichaMenor(A, filas, cols) {
    var M = subLista(A, filas, cols);
    var v = S.det(M);
    return {
      filas: filas.slice(), cols: cols.slice(),
      filas1: filas.map(function (x) { return x + 1; }),
      cols1: cols.map(function (x) { return x + 1; }),
      orden: filas.length, mat: M, matriz: M, valor: v, nulo: cero(v),
      tex: detTex(M) + ' = ' + fTex(v),
      descripcion: 'Minor of order ' + filas.length + ' with the rows ' + lista1(filas) +
        ' and the columns ' + lista1(cols) + ': vale ' + numTxt(v) + '.'
    };
  }

  function menoresDeOrden(A, h) {
    A = mat(A);
    var k = Number(h), maxi = Math.min(A.f, A.c);
    if (!isFinite(k) || Math.round(k) !== k || k < 1) {
      throw Error('The order of a minor is an integer greater than or equal to 1.');
    }
    if (k > maxi) {
      throw Error('A matrix of ' + A.f + '×' + A.c + ' has no minors of order ' + k +
        ': the maximum possible order is ' + maxi + ', the smaller of its two dimensions.');
    }
    var filas = combina(A.f, k), cols = combina(A.c, k), out = [], p, q;
    for (p = 0; p < filas.length; p++) {
      for (q = 0; q < cols.length; q++) out.push(fichaMenor(A, filas[p], cols[q]));
    }
    return out;
  }

  function orlados(A, filas, cols) {
    A = mat(A);
    if (!filas || !cols || !filas.length || !cols.length || filas.length !== cols.length) {
      throw Error('To pray for a minor, send me his rows and columns, so many of them ' +
        'as well as others, e.g. edged (A, [0.1], [0.2]).');
    }
    var out = [], i, j;
    for (i = 0; i < A.f; i++) {
      if (filas.indexOf(i) >= 0) continue;
      for (j = 0; j < A.c; j++) {
        if (cols.indexOf(j) >= 0) continue;
        var nf = filas.concat([i]).slice().sort(function (a, b) { return a - b; });
        var nc = cols.concat([j]).slice().sort(function (a, b) { return a - b; });
        var fi = fichaMenor(A, nf, nc);
        fi.filaNueva = i; fi.colNueva = j;
        fi.filaNueva1 = i + 1; fi.colNueva1 = j + 1;
        fi.descripcion = 'Let\'s say the minor with the row ' + (i + 1) + ' and the column ' + (j + 1) +
          ': the smallest order ' + nf.length + ' that comes out worth ' + numTxt(fi.valor) + '.';
        out.push(fi);
      }
    }
    return out;
  }

  function rangoMenores(A) {
    A = mat(A);
    var pasos = [], maxi = Math.min(A.f, A.c);
    pasos.push({
      tipo: 'inicio', orden: 0, menor: null, valor: null,
      descripcion: 'The matrix is of ' + A.f + '×' + A.c + ', so your rank is as high as ' + maxi +
        '. We\'re looking for the highest order with some non-zero minor.',
      tex: S.matTex(A)
    });
    if (A.esNula()) {
      pasos.push({
        tipo: 'nula', orden: 0, menor: null, valor: F0(),
        descripcion: 'All elements are 0: there is no minor of order 1 other than zero, ' +
          'so the range is 0.',
        tex: '\\operatorname{rg}(A) = 0'
      });
      return {
        rango: 0, pasos: pasos, menorTestigo: null, orden: 0, maximo: maxi,
        matriz: A, matTex: S.matTex(A), tex: '\\operatorname{rg}(A) = 0'
      };
    }
    /* 1 · un elemento no nulo: rango al menos 1 */
    var testigo = null, i, j;
    for (i = 0; i < A.f && !testigo; i++) {
      for (j = 0; j < A.c && !testigo; j++) {
        if (!cero(A.a[i][j])) testigo = fichaMenor(A, [i], [j]);
      }
    }
    pasos.push({
      tipo: 'primero', orden: 1, menor: testigo, valor: testigo.valor,
      descripcion: 'The element of the row ' + testigo.filas1[0] + ', column ' + testigo.cols1[0] +
        ' vale ' + numTxt(testigo.valor) + 'other than zero. We already have a minor order 1 no ' +
        'zero, so the range is at least 1.',
      tex: testigo.tex
    });
    /* 2 · orlar mientras se pueda */
    var rango = 1;
    while (rango < maxi) {
      var cand = orlados(A, testigo.filas, testigo.cols);
      var bueno = null, t;
      for (t = 0; t < cand.length && !bueno; t++) if (!cand[t].nulo) bueno = cand[t];
      if (bueno) {
        pasos.push({
          tipo: 'orla', orden: rango + 1, menor: bueno, valor: bueno.valor,
          probados: cand.length,
          descripcion: 'Let\'s say the least ' + rango + ' with the row ' + bueno.filaNueva1 +
            ' and the column ' + bueno.colNueva1 + '. The Minor of Order ' + (rango + 1) +
            ' with the rows ' + lista1(bueno.filas) + ' and the columns ' + lista1(bueno.cols) +
            ' vale ' + numTxt(bueno.valor) + 'non-zero: the range is at least ' +
            (rango + 1) + '.',
          tex: bueno.tex
        });
        testigo = bueno;
        rango++;
      } else {
        pasos.push({
          tipo: 'todosNulos', orden: rango + 1, menor: null, valor: F0(),
          probados: cand.length, orladosNulos: cand,
          descripcion: 'All minors of the minor order ' + rango + ' that we have ' +
            'encontrado (' + cand.length + ' in total) are worth 0. By the method of the edges, that ' +
            'enough to ensure that there is no under-order ' + (rango + 1) +
            ' non-zero: the range is ' + rango + '.',
          tex: '\\operatorname{rg}(A) = ' + rango
        });
        break;
      }
    }
    if (rango === maxi) {
      pasos.push({
        tipo: 'maximo', orden: rango, menor: testigo, valor: testigo.valor,
        descripcion: 'We have reached the maximum possible order, ' + maxi + 'With a different minor ' +
          'from zero (' + numTxt(testigo.valor) + '), so the range is ' + rango + '.',
        tex: '\\operatorname{rg}(A) = ' + rango
      });
    }
    return {
      rango: rango, pasos: pasos, menorTestigo: testigo, orden: rango, maximo: maxi,
      matriz: A, matTex: S.matTex(A), tex: '\\operatorname{rg}(A) = ' + rango
    };
  }

  /* ==================================================================
     8 · inversa por la matriz de los adjuntos
     ================================================================== */
  function inversaDet(A) {
    A = mat(A);
    var pasos = [];
    if (A.f !== A.c) {
      return {
        existe: false, det: null, adj: null, adjT: null, inv: null, orden: null,
        pasos: pasos, comprobacion: null,
        motivo: 'Only square matrices can have inverse, and this is ' + A.f + '×' + A.c +
          '. The inverse must meet A·A⁻¹ = A⁻¹·A = I, and that requires the same number of rows as ' +
          'of columns.'
      };
    }
    var n = A.f, d = S.det(A);
    pasos.push({
      descripcion: 'First we calculate the determinant: ' + numTxt(d) + '.',
      tex: '\\det(A) = ' + fTex(d)
    });
    if (cero(d)) {
      pasos.push({
        descripcion: 'Since the determinant is 0, the matrix is singular and has no inverse: ' +
          'formula A⁻¹ = (1/|A|)·Adj(A)ᵗ it should be divided by 0.',
        tex: '\\det(A) = 0 \\Rightarrow \\nexists A^{-1}'
      });
      return {
        existe: false, det: d, adj: null, adjT: null, inv: null, orden: n,
        pasos: pasos, comprobacion: null,
        motivo: 'The matrix is singular: its determinant is 0, so it has no inverse. One ' +
          'square matrix has inverse if and only if its determinant is non-zero.'
      };
    }
    var adj = matAdjuntos(A);
    pasos.push({
      descripcion: 'We build the matrix of attachments Adj(A): in place (i, j) goes the attachment ' +
        'of the element that occupies that place, i.e. the minor complementary with the sign of the board.',
      tex: '\\operatorname{Adj}(A) = ' + S.matTex(adj)
    });
    var adjT = S.matTrans(adj);
    pasos.push({
      descripcion: 'Transpose the attachment matrix.',
      tex: '\\operatorname{Adj}(A)^{t} = ' + S.matTex(adjT)
    });
    var inv = S.matEscalar(adjT, F1().entre(d));
    pasos.push({
      descripcion: 'We divide by the determinant, i.e. multiply by 1/' + numTxt(d) +
        ', and we already have the inverse.',
      tex: 'A^{-1} = \\frac{1}{' + fTex(d) + '}\\cdot' + S.matTex(adjT) + ' = ' + S.matTex(inv)
    });
    var prod = S.matProd(A, inv);
    var okI = S.esIdentidad(prod);
    pasos.push({
      descripcion: 'We checked the result: A·A⁻¹ ' + (okI ? 'es' : 'is not') + ' the identity matrix.',
      tex: 'A\\cdot A^{-1} = ' + S.matTex(prod)
    });
    return {
      existe: true, det: d, adj: adj, adjT: adjT, inv: inv, orden: n,
      pasos: pasos, motivo: null,
      comprobacion: { AI: prod, correcta: okI },
      matTex: S.matTex(A),
      tex: 'A^{-1} = \\frac{1}{' + fTex(d) + '}\\operatorname{Adj}(A)^{t} = ' + S.matTex(inv)
    };
  }

  /* ==================================================================
     9 · determinante y rango con un parámetro

     FORMA DE ENTRADA. Una «matriz con parámetro» es, dentro de esta
     capa, un objeto {A, f, c, letra} en el que cada A[i][j] es un
     polinomio del núcleo (array de Frac indexado por el grado). Se
     acepta también:
       · una cadena: 'k 1 0; 1 k 2'   -> se lee con DET.parseMatParam
       · un array de arrays de cadenas o números: [['k','1'],[1,'k-1']]
       · un Mat corriente (todas las entradas constantes).
     ================================================================== */
  function polDe(txt, letra, i, j) {
    if (txt && txt.length !== undefined && txt.length && txt[0] instanceof Frac) return S.pRecorta(txt);
    if (txt instanceof Frac) return [new Frac(txt.n, txt.d)];
    if (typeof txt === 'number') return [F(txt)];
    try {
      return S.pRecorta(S.parsePol(String(txt).replace(/^\+/, ''), letra));
    } catch (e) {
      throw Error('I don’t understand the element.”' + txt + '” (row ' + (i + 1) + ', column ' + (j + 1) +
        '). It can be a number (3, −2, 1/2) or an expression in ' + letra + ' como ' + letra + ', ' +
        letra + '−1, 2' + letra + '+3 o ' + letra + '^2.');
    }
  }

  function matParam(P, letra) {
    letra = String(letra || (P && P.letra) || 'k').toLowerCase();
    if (typeof P === 'string') {
      var Q = S.parseMatParam(P, letra);
      return { A: Q.A, f: Q.f, c: Q.c, letra: letra };
    }
    if (P && P.A && P.f !== undefined) {
      return { A: P.A, f: P.f, c: P.c, letra: letra };
    }
    if (P && P.a && P.f !== undefined) {       /* Mat de constantes */
      return {
        A: P.a.map(function (fila) {
          return fila.map(function (x) { return [new Frac(x.n, x.d)]; });
        }),
        f: P.f, c: P.c, letra: letra
      };
    }
    if (P && P.length) {                       /* array de arrays */
      var a = [], i, j, c = null;
      for (i = 0; i < P.length; i++) {
        var fila = [];
        for (j = 0; j < P[i].length; j++) fila.push(polDe(P[i][j], letra, i, j));
        if (c === null) c = fila.length;
        else if (c !== fila.length) {
          throw Error('All rows must have the same number of elements: row 1 has ' +
            c + ' and the row ' + (i + 1) + ' tiene ' + fila.length + '.');
        }
        a.push(fila);
      }
      return { A: a, f: a.length, c: c, letra: letra };
    }
    throw Error('To work with a parameter pass me the matrix as string (“1 ' + letra + '; ' +
      letra + ' 1”), as an array of strings ([[\'1\',\'' + letra + ']]) or read with ' +
      'DET.parseMatParam.');
  }

  function detPolSub(P, filas, cols) {
    /* determinante (como polinomio) de la submatriz dada */
    var n = filas.length, i, j;
    if (n === 1) return S.pCopia(P[filas[0]][cols[0]]);
    if (n === 2) {
      return S.pResta(S.pMult(P[filas[0]][cols[0]], P[filas[1]][cols[1]]),
        S.pMult(P[filas[0]][cols[1]], P[filas[1]][cols[0]]));
    }
    var tot = [F0()];
    for (j = 0; j < n; j++) {
      if (S.pEsCero(P[filas[0]][cols[j]])) continue;
      var fr = filas.slice(1), cr = [];
      for (i = 0; i < n; i++) if (i !== j) cr.push(cols[i]);
      var t = S.pMult(P[filas[0]][cols[j]], detPolSub(P, fr, cr));
      tot = (j % 2 === 0) ? S.pSuma(tot, t) : S.pResta(tot, t);
    }
    return S.pRecorta(tot);
  }

  function polDeMatriz(A, letra) {
    var Q = matParam(A, letra);
    if (Q.f !== Q.c) {
      throw Error('Only the square matrices have a determinant: this is ' + Q.f + '×' + Q.c +
        '. To study a rectangular matrix with parameter use DET.rangeParamStudy.');
    }
    var filas = [], cols = [], i;
    for (i = 0; i < Q.f; i++) { filas.push(i); cols.push(i); }
    var pol = S.pRecorta(detPolSub(Q.A, filas, cols));
    return {
      pol: pol, polinomio: pol, letra: Q.letra,
      grado: S.pEsCero(pol) ? -Infinity : S.pGrado(pol),
      tex: S.pTex(pol, Q.letra), polTex: S.pTex(pol, Q.letra),
      matriz: Q, matTex: S.matParamTex(Q), orden: Q.f,
      descripcion: 'Developing the determinant by leaving ' + Q.letra + ' unreplaced the ' +
        'grade polynomial ' + (S.pEsCero(pol) ? '—' : S.pGrado(pol)) + ' it appears to the right.'
    };
  }

  function evalParam(Q, v) {
    var a = Q.A.map(function (fila) {
      return fila.map(function (p) { return S.pEval(p, v).valor; });
    });
    return new S.Mat(a);
  }

  function detParam(A, letra) {
    var Q = matParam(A, letra);
    var R = polDeMatriz(Q, Q.letra);
    var pol = R.pol, L = Q.letra;
    var pasos = [];
    pasos.push({
      descripcion: 'We develop the determinant by trying ' + L + ' as any number. ' +
        'There is a polynomial in ' + L + '.',
      tex: '\\det(A) = ' + R.tex
    });
    if (S.pEsCero(pol)) {
      pasos.push({
        descripcion: 'The polynomial is identically zero: the determinant is 0 for any ' +
          'value of ' + L + '.',
        tex: '\\det(A) = 0'
      });
      return {
        pol: pol, polTex: R.tex, tex: R.tex, grado: -Infinity, letra: L,
        raices: [], factorizacion: null, factorTex: '0', casos: [], tabla: [
          { caso: 'for any value of ' + L, condicion: L + ' \\in \\mathbb{R}',
            det: F0(), detTxt: '0', rango: null,
            explicacion: 'The determinant is 0 for any value of ' + L + 'The matrix is always ' +
              'it is singular and never inverse.' }
        ],
        siempreNulo: true, constante: false, cuadratica: null,
        matTex: R.matTex, orden: R.orden, pasos: pasos
      };
    }
    var grado = S.pGrado(pol);
    var constante = grado === 0;
    var fact = S.factorizaPol(pol);
    var rr = S.raicesRacionales(pol);
    var raices = rr.raices.map(function (z) {
      var Av = evalParam(Q, z.raiz);
      return {
        valor: z.raiz, mult: z.mult, tex: L + ' = ' + fTex(z.raiz), txt: L + ' = ' + numTxt(z.raiz),
        matriz: Av, rango: S.rango(Av), det: S.det(Av)
      };
    });
    var cuad = null;
    if (grado === 2) {
      cuad = S.solCuadratica(pol[2], pol[1], pol[0]);
    }
    if (constante) {
      pasos.push({
        descripcion: 'The polynomial does not depend on ' + L + ': the determinant is always valid ' +
          numTxt(pol[0]) + '.',
        tex: '\\det(A) = ' + fTex(pol[0])
      });
    } else {
      pasos.push({
        descripcion: 'We solve the equation det(A) = 0 to know for which values of ' + L +
          ' the determinant is annulled.',
        tex: R.tex + ' = 0'
      });
      pasos.push({
        descripcion: raices.length
          ? 'The solutions are ' + raices.map(function (z) { return numTxt(z.valor); }).join(' and ') +
            '. For these values the determinant is 0 and the matrix has no inverse; for ' +
            'any other value of ' + L + ' the determinant is non-zero.'
          : 'The equation has no real rational solution, so the determinant does not ' +
            'null for any integer or fractional value of ' + L + '.',
        tex: raices.length
          ? raices.map(function (z) { return z.tex; }).join(', \\quad ')
          : '\\varnothing'
      });
    }
    var casos = raices.map(function (z) {
      return {
        valor: z.valor, tex: z.tex, condicion: z.tex, det: F0(), detTxt: '0',
        rango: z.rango, matriz: z.matriz,
        explicacion: 'With ' + L + ' = ' + numTxt(z.valor) + ' the determinant is nullified, the rank ' +
          'down to ' + z.rango + ' and the matrix has no inverse.'
      };
    });
    var cond = raices.length
      ? raices.map(function (z) { return L + ' \\ne ' + fTex(z.valor); }).join(' \\text{ and } ')
      : L + ' \\in \\mathbb{R}';
    var tabla = casos.map(function (c) {
      return {
        caso: '$' + c.tex + '$', condicion: c.condicion, det: c.det, detTxt: '0',
        rango: c.rango, explicacion: c.explicacion
      };
    });
    tabla.push({
      caso: raices.length ? '$' + cond + '$' : 'for any value of $' + L + '$',
      condicion: cond, det: null, detTxt: 'other than 0', rango: R.orden,
      explicacion: 'In the general case the determinant is nonzero, the rank is ' + R.orden +
        ' and the matrix has inverse.'
    });
    return {
      pol: pol, polTex: R.tex, tex: R.tex, grado: grado, letra: L,
      raices: raices, factorizacion: fact,
      factorTex: S.factorizaTexPol ? S.factorizaTexPol(fact, L) : S.pTex(pol, L),
      casos: casos, tabla: tabla, condicionGeneral: cond,
      siempreNulo: false, constante: constante, cuadratica: cuad,
      matTex: R.matTex, orden: R.orden, matriz: Q, pasos: pasos
    };
  }

  function rangoParamEstudio(A, letra) {
    var Q = matParam(A, letra);
    var L = Q.letra;
    var maxi = Math.min(Q.f, Q.c);
    var pasos = [];
    pasos.push({
      descripcion: 'The matrix is of ' + Q.f + '×' + Q.c + ', so your rank is as high as ' + maxi +
        ' for any value of ' + L + '.',
      tex: S.matParamTex(Q)
    });
    /* 1 · rango genérico con valores de prueba */
    var prueba = [0, 1, -1, 2, -2, 3, -3, 5, 7, 11, 13, 17, 23], generico = 0, i;
    for (i = 0; i < prueba.length; i++) {
      var rg = S.rango(evalParam(Q, new Frac(prueba[i])));
      if (rg > generico) generico = rg;
      if (generico === maxi) break;
    }
    /* 2 · candidatos: raíces de los menores de orden = rango genérico */
    var cands = [], vistos = {}, hayConstante = false;
    if (generico > 0) {
      var filas = combina(Q.f, generico), cols = combina(Q.c, generico), p, q;
      for (p = 0; p < filas.length && !hayConstante; p++) {
        for (q = 0; q < cols.length && !hayConstante; q++) {
          var dp = S.pRecorta(detPolSub(Q.A, filas[p], cols[q]));
          if (S.pEsCero(dp)) continue;
          if (S.pGrado(dp) === 0) { hayConstante = true; cands = []; vistos = {}; break; }
          S.raicesRacionales(dp).raices.forEach(function (z) {
            var kx = z.raiz.txt();
            if (!vistos[kx]) { vistos[kx] = 1; cands.push(z.raiz); }
          });
        }
      }
    }
    pasos.push({
      descripcion: hayConstante
        ? 'There is a minor of order ' + generico + ' which does not depend on ' + L + ' and it\'s not zero, so ' +
          'the range is ' + generico + ' for any value of ' + L + '.'
        : 'Let\'s match the lower order to zero ' + generico + ' and we solve: the values of ' + L +
          ' all of them are the only ones who can lower the range.',
      tex: ''
    });
    /* 3 · los candidatos que de verdad bajan el rango */
    cands.sort(function (x, y) { return x.val() - y.val(); });
    var criticos = [];
    cands.forEach(function (v) {
      var Av = evalParam(Q, v);
      var RM = rangoMenores(Av);
      if (RM.rango < generico) {
        criticos.push({
          valor: v, tex: L + ' = ' + fTex(v), txt: L + ' = ' + numTxt(v),
          rango: RM.rango, matriz: Av, estudio: RM,
          descripcion: 'With ' + L + ' = ' + numTxt(v) + ' all Minors of Order ' + generico +
            ' are nullified and the low range a ' + RM.rango + '.'
        });
      }
    });
    criticos.forEach(function (cr) {
      pasos.push({ descripcion: cr.descripcion, tex: S.matTex(cr.matriz) + ',\\quad \\operatorname{rg} = ' + cr.rango });
    });
    var cond = criticos.length
      ? criticos.map(function (cr) { return L + ' \\ne ' + fTex(cr.valor); }).join(' \\text{ and } ')
      : L + ' \\in \\mathbb{R}';
    pasos.push({
      descripcion: criticos.length
        ? 'For any other value of ' + L + ' there is a minor order ' + generico +
          ' nonzero, so the range is ' + generico + '.'
        : 'The range is worth ' + generico + ' for any value of ' + L + '.',
      tex: '\\operatorname{rg}(A) = ' + generico
    });
    var tabla = criticos.map(function (cr) {
      return {
        caso: '$' + cr.tex + '$', condicion: cr.tex, rango: cr.rango,
        explicacion: 'When substituting ' + L + ' = ' + numTxt(cr.valor) + ' all minors are cancelled ' +
          'of order ' + generico + ', and range remains ' + cr.rango + ': some row happens to be ' +
          'linear combination of the others.'
      };
    });
    tabla.push({
      caso: criticos.length ? '$' + cond + '$' : 'for any value of $' + L + '$',
      condicion: cond, rango: generico,
      explicacion: 'In the general case there is a minor ' + generico + ' non-zero, so ' +
        'that the range is ' + generico + '.'
    });
    var tex = criticos.length
      ? '\\operatorname{rg}(A) = ' + generico + ' \\text{ if } ' + cond + '; \\quad ' +
        criticos.map(function (cr) {
          return '\\operatorname{rg}(A) = ' + cr.rango + ' \\text{ if } ' + cr.tex;
        }).join('; \\quad ')
      : '\\operatorname{rg}(A) = ' + generico + ' \\text{ for everything } ' + L;
    return {
      letra: L, generico: generico, criticos: criticos, tabla: tabla, pasos: pasos,
      tex: tex, condicionGeneral: cond, matTex: S.matParamTex(Q),
      f: Q.f, c: Q.c, maximo: maxi, matriz: Q
    };
  }

  /* ==================================================================
     10 · publicación en window.DET
     ================================================================== */
  /* Sarrus */
  S.sarrus = sarrus;

  /* menores complementarios y adjuntos */
  S.subMat = subMat;
  S.menorComp = menorComp;
  S.signoAdj = signoAdj;
  S.adjunto = adjunto;
  S.matAdjuntos = matAdjuntos;
  S.tableroSignos = tableroSignos;

  /* desarrollo por los adjuntos */
  S.desarrollo = desarrollo;
  S.mejorLinea = mejorLinea;

  /* hacer ceros */
  S.hacerCeros = hacerCeros;

  /* propiedades */
  S.detPropiedades = detPropiedades;

  /* menores y rango por menores */
  S.menoresDeOrden = menoresDeOrden;
  S.cuentaMenores = cuentaMenores;
  S.orlados = orlados;
  S.rangoMenores = rangoMenores;
  S.submatriz = subLista;
  S.combinaciones = combina;

  /* inversa por determinantes */
  S.inversaDet = inversaDet;

  /* parámetro */
  S.polDeMatriz = polDeMatriz;
  S.detParam = detParam;
  S.rangoParamEstudio = rangoParamEstudio;
  S.matParamDe = matParam;
  S.evalParam = evalParam;

  /* utilidades de texto de esta capa */
  S.detTex = detTex;
  S.numTxtDet = numTxt;
  S.parTxtDet = parTxt;

  window.DET.determinantes = true;
  if (S.monta) S.monta();
})();
