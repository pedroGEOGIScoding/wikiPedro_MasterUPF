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
      console.warn('det-applets-det.js necessita det-applets.js carregat abans.');
    }
    return;
  }
  if (!S.matricial) {
    if (window.console && console.warn) {
      console.warn('det-applets-det.js necessita det-applets-alg.js carregat abans.');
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
  /* F_i -> F_i + k F_j:  « + 3 », « - \frac{1}{2} » o « + » si k = 1 */
  function sumaCoef(s) {
    var neg = s.charAt(0) === '-' || s.charAt(0) === '\u2212';
    var abs = neg ? s.slice(1) : s;
    return (neg ? ' - ' : ' + ') + (abs === '1' ? '' : abs);
  }
  /* Igual en texto llano (rótulos):  « − 3· » o « + » si k = 1 */
  function sumaCoefTxt(s) {
    var neg = s.charAt(0) === '-' || s.charAt(0) === '\u2212';
    var abs = neg ? s.slice(1) : s;
    return (neg ? ' \u2212 ' : ' + ') + (abs === '1' ? '' : abs + '\u00b7');
  }

  /* Normaliza cualquier entrada admitida a un Mat. */
  function mat(A, nombre) {
    nombre = nombre || 'la matriu';
    if (A && A.a && A.f !== undefined && A.c !== undefined) return A;
    if (typeof A === 'string') return S.parseMat(A);
    if (A && A.length) return new S.Mat(A);
    throw Error('Falta ' + nombre + '. Escriu-la amb les files separades per «;» i els ' +
      'elements amb espais, per exemple 1 2 3; 4 5 6; 7 8 10.');
  }
  function exigeCuadrada(A, para) {
    A = mat(A);
    if (A.f !== A.c) {
      throw Error('Només les matrius quadrades tenen determinant: aquesta és de ' + A.f + '×' + A.c +
        '. ' + (para || 'Escriu tantes files com columnes.'));
    }
    return A;
  }
  function exigeOrden(A, n, para) {
    A = exigeCuadrada(A, para);
    if (A.f !== n) {
      throw Error('Aquesta regla només val per a l\'ordre ' + n + ', i la matriu és d\'ordre ' + A.f +
        '. ' + (para || ''));
    }
    return A;
  }
  function exigeIndice(v, max, nombre) {
    var k = Number(v);
    if (!isFinite(k) || Math.round(k) !== k) {
      throw Error('El nombre de ' + nombre + ' ha de ser un enter. Recorda que dins del motor ' +
        'es compta des de 0, així que la primera ' + nombre + ' és la 0.');
    }
    if (k < 0 || k >= max) {
      throw Error('No existeix la ' + nombre + ' ' + (k + 1) + ': la matriu només té ' + max +
        '. Tria un valor entre 1 i ' + max + '.');
    }
    return k;
  }

  /* Texto de un número para el alumno: entero, decimal con coma o
     fracción, siempre con el signo menos U+2212. */
  function numTxt(f) {
    if (f && f.irracional) return f.txt();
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
    return t.slice(0, t.length - 1).join(', ') + ' i ' + t[t.length - 1];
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
    A = exigeOrden(A, 3, 'La regla de Sarrus només serveix per a determinants d\'ordre 3: ' +
      'en ordre 4 o més cal desenvolupar pels adjunts.');
    var pos = SARRUS_POS.map(function (d) { return terminoSarrus(A, d, 1); });
    var neg = SARRUS_NEG.map(function (d) { return terminoSarrus(A, d, -1); });
    var sp = pos[0].valor.mas(pos[1].valor).mas(pos[2].valor);
    var sn = neg[0].valor.mas(neg[1].valor).mas(neg[2].valor);
    var total = sp.menos(sn);
    var tex = '\\begin{aligned}\\det(A) &= ' +
      pos.map(function (t) { return prodTex(t.factores); }).join(' + ') +
      ' \\\\ &\\quad - \\left(' + neg.map(function (t) { return prodTex(t.factores); }).join(' + ') + '\\right) \\\\' +
      '&= \\left(' + pos.map(function (t) { return fTex(t.valor); }).join(' + ') + '\\right) - ' +
      '\\left(' + neg.map(function (t) { return fTex(t.valor); }).join(' + ') + '\\right) \\\\' +
      '&= ' + fTex(sp) + ' - \\left(' + fTex(sn) + '\\right) = ' + fTex(total) +
      '\\end{aligned}';
    return {
      positivos: pos, negativos: neg,
      sumaPositivos: sp, sumaNegativos: sn,
      total: total, valor: total, orden: 3,
      matriz: A, matTex: S.matTex(A), tex: tex,
      descripcion: 'La suma dels tres productes de la diagonal principal i les seves paral·leles val ' +
        numTxt(sp) + ', i la dels tres de la diagonal secundària i les seves paral·leles val ' +
        numTxt(sn) + '. El determinant és la diferència: ' + numTxt(total) + '.'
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
      throw Error('En suprimir la fila ' + (i + 1) + ' i la columna ' + (j + 1) + ' d\'una matriu de ' +
        A.f + '×' + A.c + ' no queda cap fila o columna. El menor complementari d\'un ' +
        'element només té sentit a partir de l\'ordre 2; en l\'ordre 1 es pren igual a 1 per conveni.');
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
    A = exigeCuadrada(A, 'El menor complementari es defineix dins d\'un determinant.');
    i = exigeIndice(i, A.f, 'fila');
    j = exigeIndice(j, A.c, 'columna');
    if (A.f === 1) return F1();               /* convenio: determinante vacío = 1 */
    return S.det(subMat(A, i, j));
  }

  function signoAdj(i, j) {
    var a = Number(i), b = Number(j);
    if (!isFinite(a) || !isFinite(b) || Math.round(a) !== a || Math.round(b) !== b) {
      throw Error('Per a calcular el signe (−1)^(i+j) calen dos índexs sencers.');
    }
    return ((a + b) % 2 === 0) ? 1 : -1;
  }

  function adjunto(A, i, j) {
    A = exigeCuadrada(A, 'L\'adjunt d\'un element es defineix dins d\'un determinant.');
    var m = menorComp(A, i, j);
    return signoAdj(i, j) === 1 ? m : m.opuesto();
  }

  function matAdjuntos(A) {
    A = exigeCuadrada(A, 'La matriu dels adjunts només existeix si la matriu és quadrada.');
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
      throw Error('El tauler de signes es dibuixa per a un ordre sencer major o igual que 1.');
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
    if (t === 'fila' || t === 'f' || t === 'filas' || t === 'files') return 'fila';
    if (t === 'columna' || t === 'c' || t === 'columnas' || t === 'columnes' || t === 'col') return 'columna';
    throw Error('El desenvolupament es fa per una fila o per una columna: escriu «fila» o «columna», ' +
      'no «' + tipo + '».');
  }

  function desarrollo(A, tipo, k) {
    A = exigeCuadrada(A, 'El desenvolupament pels adjunts només s\'aplica a un determinant.');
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
      descripcion: 'Desenvolupem per la ' + ordinalLinea(tipo) + ' ' + (k + 1) + ': multipliquem ' +
        'cada element d\'aquesta ' + ordinalLinea(tipo) + ' pel seu adjunt i sumem els ' + n +
        ' productes. El resultat és ' + numTxt(total) + '.' +
        (ceros ? ' Aquesta ' + ordinalLinea(tipo) + ' té ' + ceros + ' zero' + (ceros === 1 ? '' : 's') +
          ', així que ' + (ceros === 1 ? 'un sumand desapareix' : 'aquests sumands desapareixen') + '.' : '')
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
    A = exigeCuadrada(A, 'Per triar la línia de desenvolupament, la matriu ha de ser quadrada.');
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
        ? 'Cap línia té zeros, així que és igual per on desenvolupar: triem la fila 1.'
        : 'La ' + ordinalLinea(mejor.tipo) + ' ' + mejor.indice1 + ' és la que més zeros té (' +
          mejor.ceros + '), així que desenvolupant per ella ens estalviem ' + mejor.ceros +
          (mejor.ceros === 1 ? ' menor' : ' menors') + ' d\'ordre ' + (n - 1) + '.'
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
        throw Error('L\'element de la fila ' + (i + 1) + ', columna ' + (j + 1) +
          ' és 0 i no pot fer de pivot: tria un diferent de zero, millor un 1 o un −1.');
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
    A = exigeCuadrada(A, 'El mètode de fer zeros calcula un determinant, així que la matriu ' +
      'ha de tenir tantes files com columnes.');
    opts = opts || {};
    var pasos = [], rondas = [];
    var factor = F1();                        /* det(A) = factor · det(actual) */
    var actual = A.copia();
    var limite = (opts.rondas === undefined) ? Infinity : Number(opts.rondas);
    var vueltas = 0, nulo = false;

    pasos.push({
      tipo: 'inicio', factor: null, matriz: actual.copia(),
      descripcion: 'Partim del determinant d\'ordre ' + actual.f + '. Només usarem l\'' +
        'operació Fi → Fi + k·Fj, que no canvia el valor del determinant.',
      tex: '\\det(A) = ' + detTex(actual)
    });

    while (actual.f > 2 && vueltas < limite) {
      var piv = buscaPivote(actual, vueltas === 0 ? opts : null);
      if (!piv) {
        nulo = true;
        pasos.push({
          tipo: 'nulo', factor: null, matriz: actual.copia(),
          descripcion: 'Tots els elements són 0, així que el determinant val 0.', tex: ''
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
          descripcion: 'El pivot triat és l\'element de la fila ' + (pi + 1) + ', columna ' +
            (pj + 1) + ', que val ' + numTxt(g) + '. Traiem factor comú ' + numTxt(g) +
            ' de la fila ' + (pi + 1) + ': multiplicar una línia per un nombre multiplica el ' +
            'determinant per aquest número, així que el factor ' + numTxt(g) + ' surt fora i el ' +
            'pivot passa a ser 1.',
          tex: '\\det = ' + fTex(g) + '\\cdot' + detTex(nueva)
        };
        pasos.push(pf); ronda.pasos.push(pf);
        actual = nueva;
        pv = actual.a[pi][pj];
      } else {
        var pe = {
          tipo: 'pivote', factor: null, matriz: actual.copia(),
          descripcion: 'Triem com a pivot l\'element de la fila ' + (pi + 1) + ', columna ' +
            (pj + 1) + ', que val ' + numTxt(pv) + ': en ser ' + numTxt(pv) +
            ' els comptes per a fer zeros surten sense fraccions.',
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
          descripcion: 'A la fila ' + (i + 1) + ' li sumem ' + parTxt(kf) + ' vegades la fila ' +
            (pi + 1) + ' (F' + (i + 1) + ' → F' + (i + 1) + sumaCoefTxt(numTxt(kf)) + 'F' + (pi + 1) +
            '), i així l\'element de la fila ' + (i + 1) + ', columna ' + (pj + 1) +
            ' passa a ser 0. Sumar a una línia un múltiple d\'una altra no altera el determinant.',
          tex: 'F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '}' + sumaCoef(fTex(kf)) + 'F_{' +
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
        descripcion: 'A la columna ' + (pj + 1) + ' només queda un element diferent de zero, el de ' +
          'la fila ' + (pi + 1) + ', que val ' + numTxt(elem) + '. Desenvolupant per aquesta columna ' +
          'queda un sol sumand: ' + numTxt(elem) + ' pel seu adjunt, el signe del qual és ' +
          (sg === 1 ? '+' : MENOS) + ' perquè ' + (pi + 1) + ' + ' + (pj + 1) + ' = ' +
          (pi + pj + 2) + ' és ' + ((pi + pj) % 2 === 0 ? 'parell' : 'senar') + '. Ens queda un ' +
          'determinant d\'ordre ' + men.f + '.',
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
          ? 'El determinant d\'ordre 1 que queda val ' + numTxt(restante) + '. Multiplicant per ' +
            'tot el que hem anat traient fora (' + numTxt(factor) + '), el determinant demanat ' +
            'val ' + numTxt(total) + '.'
          : 'El determinant d\'ordre ' + actual.f + ' que queda es calcula directament i val ' +
            numTxt(restante) + '. Multiplicant per tot el que hem anat traient fora (' +
            numTxt(factor) + '), el determinant demanat val ' + numTxt(total) + '.',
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
        clave: 'noCuadrada', titulo: 'La matriu no és quadrada', tipo: 'informativa',
        anula: false, valor: null, factor: null, lineas: [],
        descripcion: 'Aquesta matriu és de ' + A.f + '×' + A.c + ' i només les matrius quadrades ' +
          'tenen determinant. El que sí que es pot calcular és el seu rang.',
        tex: ''
      });
      return out;
    }
    var n = A.f, i, j, d = S.det(A);

    if (A.esNula()) {
      out.push({
        clave: 'nula', titulo: 'Matriu nul·la', tipo: 'anula', anula: true, valor: F0(),
        factor: null, lineas: [],
        descripcion: 'Tots els elements són 0, així que el determinant val 0.',
        tex: '\\det(A) = 0'
      });
    }
    /* líneas de ceros */
    for (i = 0; i < n; i++) {
      if (A.fila(i).every(cero)) {
        out.push({
          clave: 'filaNula', titulo: 'Una fila de zeros', tipo: 'anula', anula: true, valor: F0(),
          factor: null, lineas: [{ tipo: 'fila', indice: i, indice1: i + 1 }],
          descripcion: 'La fila ' + (i + 1) + ' és tota de zeros: un determinant amb una línia ' +
            'de zeros val 0.',
          tex: '\\det(A) = 0'
        });
      }
    }
    for (j = 0; j < n; j++) {
      if (A.col(j).every(cero)) {
        out.push({
          clave: 'columnaNula', titulo: 'Una columna de zeros', tipo: 'anula', anula: true,
          valor: F0(), factor: null, lineas: [{ tipo: 'columna', indice: j, indice1: j + 1 }],
          descripcion: 'La columna ' + (j + 1) + ' és tota de zeros: un determinant amb una línia ' +
            'de zeros val 0.',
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
            titulo: igualF(k, F1()) ? 'Dues files iguals' : 'Dues files proporcionals',
            tipo: 'anula', anula: true, valor: F0(), factor: k,
            lineas: [{ tipo: 'fila', indice: p, indice1: p + 1 }, { tipo: 'fila', indice: q, indice1: q + 1 }],
            descripcion: igualF(k, F1())
              ? 'Les files ' + (p + 1) + ' i ' + (q + 1) + ' són iguals, així que el determinant val 0.'
              : 'La fila ' + (p + 1) + ' és ' + numTxt(k) + ' vegades la fila ' + (q + 1) +
                ': dues línies proporcionals anul·len el determinant.',
            tex: 'F_{' + (p + 1) + '} = ' + fTex(k) + 'F_{' + (q + 1) + '} \\Rightarrow \\det(A) = 0'
          });
        }
        k = proporcion(A.col(p), A.col(q));
        if (k !== null) {
          out.push({
            clave: igualF(k, F1()) ? 'columnasIguales' : 'columnasProporcionales',
            titulo: igualF(k, F1()) ? 'Dues columnes iguals' : 'Dues columnes proporcionals',
            tipo: 'anula', anula: true, valor: F0(), factor: k,
            lineas: [{ tipo: 'columna', indice: p, indice1: p + 1 },
              { tipo: 'columna', indice: q, indice1: q + 1 }],
            descripcion: igualF(k, F1())
              ? 'Les columnes ' + (p + 1) + ' i ' + (q + 1) + ' són iguals, així que el ' +
                'determinant val 0.'
              : 'La columna ' + (p + 1) + ' és ' + numTxt(k) + ' vegades la columna ' + (q + 1) +
                ': dues línies proporcionals anul·len el determinant.',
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
      var nombre = (esSup && esInf) ? (S.esIdentidad(A) ? 'identitat' : 'diagonal')
        : (esSup ? 'triangular superior' : 'triangular inferior');
      out.push({
        clave: 'triangular', titulo: 'Matriu ' + nombre, tipo: 'simplifica',
        anula: cero(prod), valor: prod, factor: null, lineas: [],
        descripcion: 'La matriu és ' + nombre + ', així que el determinant és el producte dels ' +
          'elements de la diagonal principal: ' + A.a.map(function (f2, r) { return numTxt(f2[r]); })
            .join(' · ') + ' = ' + numTxt(prod) + '.',
        tex: '\\det(A) = ' + prodTex(A.a.map(function (f2, r) { return f2[r]; })) + ' = ' + fTex(prod)
      });
    }
    /* factor común en una línea */
    for (i = 0; i < n; i++) {
      k = mcdLista(A.fila(i));
      if (k && !igualF(k, F1())) {
        out.push({
          clave: 'factorFila', titulo: 'Factor comú en una fila', tipo: 'simplifica',
          anula: false, valor: null, factor: k,
          lineas: [{ tipo: 'fila', indice: i, indice1: i + 1 }],
          descripcion: 'Tots els elements de la fila ' + (i + 1) + ' són múltiples de ' +
            numTxt(k) + ': es pot treure aquest factor fora del determinant i els comptes queden ' +
            'més petites.',
          tex: '\\det(A) = ' + fTex(k) + '\\cdot\\det(A\')'
        });
      }
    }
    for (j = 0; j < n; j++) {
      k = mcdLista(A.col(j));
      if (k && !igualF(k, F1())) {
        out.push({
          clave: 'factorColumna', titulo: 'Factor comú en una columna', tipo: 'simplifica',
          anula: false, valor: null, factor: k,
          lineas: [{ tipo: 'columna', indice: j, indice1: j + 1 }],
          descripcion: 'Tots els elements de la columna ' + (j + 1) + ' són múltiples de ' +
            numTxt(k) + ': es pot treure aquest factor fora del determinant.',
          tex: '\\det(A) = ' + fTex(k) + '\\cdot\\det(A\')'
        });
      }
    }
    /* rango deficiente sin causa evidente: alguna línea es combinación de las demás */
    if (cero(d)) {
      var yaExplicado = out.some(function (o) { return o.anula; });
      if (!yaExplicado) {
        out.push({
          clave: 'combinacionLineal', titulo: 'Una línia és una combinació lineal de les altres',
          tipo: 'anula', anula: true, valor: F0(), factor: null, lineas: [],
          descripcion: 'El determinant val 0 encara que no hi hagi línies nul·les ni proporcionals: ' +
            'alguna fila és combinació lineal de les altres, i això també anul·la el determinant. ' +
            'El rang és ' + S.rango(A) + ', menor que l\'ordre ' + n + '.',
          tex: '\\det(A) = 0'
        });
      }
    }
    /* línea con muchos ceros: sugerencia de desarrollo */
    var ml = mejorLinea(A);
    if (ml.ceros > 0) {
      out.push({
        clave: 'lineaConCeros', titulo: 'Hi ha una línia amb zeros', tipo: 'simplifica',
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
      descripcion: 'Menor d\'ordre ' + filas.length + ' amb les files ' + lista1(filas) +
        ' i les columnes ' + lista1(cols) + ': val ' + numTxt(v) + '.'
    };
  }

  function menoresDeOrden(A, h) {
    A = mat(A);
    var k = Number(h), maxi = Math.min(A.f, A.c);
    if (!isFinite(k) || Math.round(k) !== k || k < 1) {
      throw Error('L\'ordre d\'un menor és un nombre enter major o igual que 1.');
    }
    if (k > maxi) {
      throw Error('Una matriu de ' + A.f + '×' + A.c + ' no té menors d\'ordre ' + k +
        ': l\'ordre màxim possible és ' + maxi + ', el menor de les seves dues dimensions.');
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
      throw Error('Per a orlar un menor fes-me arribar les seves files i les seves columnes, tantes d\'unes ' +
        'com de les altres, per exemple orlats(A, [0,1], [0,2]).');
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
        fi.descripcion = 'Orlem el menor amb la fila ' + (i + 1) + ' i la columna ' + (j + 1) +
          ': el menor d\'ordre ' + nf.length + ' que surti val ' + numTxt(fi.valor) + '.';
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
      descripcion: 'La matriu és de ' + A.f + '×' + A.c + ', així que el seu rang és com a molt ' + maxi +
        '. Busquem el major ordre amb algun menor diferent de zero.',
      tex: S.matTex(A)
    });
    if (A.esNula()) {
      pasos.push({
        tipo: 'nula', orden: 0, menor: null, valor: F0(),
        descripcion: 'Tots els elements són 0: no hi ha cap menor d\'ordre 1 diferent de zero, ' +
          'així que el rang és 0.',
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
      descripcion: 'L\'element de la fila ' + testigo.filas1[0] + ', columna ' + testigo.cols1[0] +
        ' val ' + numTxt(testigo.valor) + ', diferent de zero. Ja tenim un menor d\'ordre 1 ' +
        'no nul, així que el rang és almenys 1.',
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
          probados: cand.indexOf(bueno) + 1, totalOrlados: cand.length,
          descripcion: 'Orlem el menor d\'ordre ' + rango + ' amb la fila ' + bueno.filaNueva1 +
            ' i la columna ' + bueno.colNueva1 + '. El menor d\'ordre ' + (rango + 1) +
            ' amb les files ' + lista1(bueno.filas) + ' i les columnes ' + lista1(bueno.cols) +
            ' val ' + numTxt(bueno.valor) + ', diferent de zero: el rang és almenys ' +
            (rango + 1) + '.',
          tex: bueno.tex
        });
        testigo = bueno;
        rango++;
      } else {
        pasos.push({
          tipo: 'todosNulos', orden: rango + 1, menor: null, valor: F0(),
          probados: cand.length, orladosNulos: cand,
          descripcion: (cand.length === 1
              ? 'L\'únic menor orlat del menor d\'ordre ' + rango + ' que hem trobat val 0. '
              : 'Tots els menors orlats del menor d\'ordre ' + rango + ' que hem trobat (' + cand.length + ' en total) valen 0. ') +
            'Pel mètode dels orlats, amb això n\'hi ha prou per a assegurar que no hi ha cap menor d\'ordre ' + (rango + 1) +
            ' diferent de zero: el rang és ' + rango + '.',
          tex: '\\operatorname{rg}(A) = ' + rango
        });
        break;
      }
    }
    if (rango === maxi) {
      pasos.push({
        tipo: 'maximo', orden: rango, menor: testigo, valor: testigo.valor,
        descripcion: 'Hem arribat a l\'ordre màxim possible, ' + maxi + ', amb un menor diferent ' +
          'de zero (' + numTxt(testigo.valor) + '), així que el rang és ' + rango + '.',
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
        motivo: 'Només les matrius quadrades poden tenir inversa, i aquesta és de ' + A.f + '×' + A.c +
          '. La inversa ha de complir A·A⁻¹ = A⁻¹·A = I, i això exigeix el mateix nombre de files que ' +
          'de columnes.'
      };
    }
    var n = A.f, d = S.det(A);
    pasos.push({
      descripcion: 'Calculem primer el determinant: val ' + numTxt(d) + '.',
      tex: '\\det(A) = ' + fTex(d)
    });
    if (cero(d)) {
      pasos.push({
        descripcion: 'Com que el determinant és 0, la matriu és singular i no té inversa: a la ' +
          'fórmula A⁻¹ = (1/|A|)·Adj(A)ᵗ caldria dividir entre 0.',
        tex: '\\det(A) = 0 \\Rightarrow \\nexists A^{-1}'
      });
      return {
        existe: false, det: d, adj: null, adjT: null, inv: null, orden: n,
        pasos: pasos, comprobacion: null,
        motivo: 'La matriu és singular: el seu determinant val 0, així que no té inversa. Una ' +
          'matriu quadrada té inversa si i només si el seu determinant és diferent de zero.'
      };
    }
    var adj = matAdjuntos(A);
    pasos.push({
      descripcion: 'Construïm la matriu dels adjunts Adj(A): en el lloc (i, j) va l\'adjunt ' +
        'de l\'element que ocupa aquest lloc, és a dir el menor complementari amb el signe del tauler.',
      tex: '\\operatorname{Adj}(A) = ' + S.matTex(adj)
    });
    var adjT = S.matTrans(adj);
    pasos.push({
      descripcion: 'Transposem la matriu dels adjunts.',
      tex: '\\operatorname{Adj}(A)^{t} = ' + S.matTex(adjT)
    });
    var inv = S.matEscalar(adjT, F1().entre(d));
    pasos.push({
      descripcion: 'Dividim entre el determinant, és a dir multipliquem per 1/' + (/^\d+$/.test(numTxt(d)) ? numTxt(d) : '(' + numTxt(d) + ')') +
        ', i ja tenim la inversa.',
      tex: 'A^{-1} = \\frac{1}{' + fTex(d) + '}\\cdot' + S.matTex(adjT) + ' = ' + S.matTex(inv)
    });
    var prod = S.matProd(A, inv);
    var okI = S.esIdentidad(prod);
    pasos.push({
      descripcion: 'Comprovem el resultat: A·A⁻¹ ' + (okI ? 'és' : 'no és') + ' la matriu identitat.',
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
      throw Error('No entenc l\'element «' + txt + '» (fila ' + (i + 1) + ', columna ' + (j + 1) +
        '). Pot ser un número (3, −2, 1/2) o una expressió en ' + letra + ' com ' + letra + ', ' +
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
          throw Error('Totes les files tenen el mateix nombre d\'elements: la fila 1 té ' +
            c + ' i la fila ' + (i + 1) + ' té ' + fila.length + '.');
        }
        a.push(fila);
      }
      return { A: a, f: a.length, c: c, letra: letra };
    }
    throw Error('Per a treballar amb un paràmetre passa\'m la matriu com a cadena («1 ' + letra + '; ' +
      letra + ' 1»), com a array de cadenes ([[\'1\',\'' + letra + '\']]) o llegida amb ' +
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
      throw Error('Només tenen determinant les matrius quadrades: aquesta és ' + Q.f + '×' + Q.c +
        '. Per estudiar una matriu rectangular amb paràmetre usa DET.rangoParamEstudio.');
    }
    var filas = [], cols = [], i;
    for (i = 0; i < Q.f; i++) { filas.push(i); cols.push(i); }
    var pol = S.pRecorta(detPolSub(Q.A, filas, cols));
    return {
      pol: pol, polinomio: pol, letra: Q.letra,
      grado: S.pEsCero(pol) ? -Infinity : S.pGrado(pol),
      tex: S.pTex(pol, Q.letra), polTex: S.pTex(pol, Q.letra),
      matriz: Q, matTex: S.matParamTex(Q), orden: Q.f,
      descripcion: 'En desenvolupar el determinant deixant ' + Q.letra + ' sense substituir queda el ' +
        'polinomi de grau ' + (S.pEsCero(pol) ? '—' : S.pGrado(pol)) + ' que apareix a la dreta.'
    };
  }

  function evalParam(Q, v) {
    var a = Q.A.map(function (fila) {
      return fila.map(function (p) { return S.pEval(p, v).valor; });
    });
    return new S.Mat(a);
  }

  /* ------------------------------------------------------------------
     Raíces REALES de un polinomio, incluidas las irracionales: las de un
     factor de segundo grado salen exactas con radicales y las de un factor
     de grado mayor, aproximadas. Sin ellas, un caso como k² − 2 = 0 se
     daría erróneamente por «sin valores críticos».
     ------------------------------------------------------------------ */
  function raizIrracional(x, factor) {
    x.irracional = true;
    x.factor = factor;
    x.txt = function () {
      var q = Math.abs(x.q), rad = (q === 1 ? '' : q) + '√' + x.r;
      var num = x.p === 0 ? (x.q < 0 ? '\u2212' : '') + rad
        : (x.p < 0 ? '\u2212' + (-x.p) : x.p) + (x.q < 0 ? ' \u2212 ' : ' + ') + rad;
      return x.s === 1 ? num : (x.p === 0 ? num : '(' + num + ')') + '/' + x.s;
    };
    x.cmp = function (o) { var d = x.val() - o.val(); return Math.abs(d) < 0.006 ? 0 : (d < 0 ? -1 : 1); };
    return x;
  }
  function raizAproximada(v) {
    var t = v.toFixed(3);
    return {
      irracional: true, factor: null,
      val: function () { return v; },
      tex: function () { return t.replace('.', '{,}') + '\\ldots'; },
      txt: function () { return t.replace('.', ',').replace('-', '\u2212') + '…'; },
      cmp: function (o) { var d = v - o.val(); return Math.abs(d) < 0.006 ? 0 : (d < 0 ? -1 : 1); }
    };
  }
  function raicesNumericas(p) {
    var lider = p[p.length - 1].val();
    var cota = 1 + Math.max.apply(null, p.map(function (c) { return Math.abs(c.val() / lider); }));
    var out = [], N = 4000, previo = S.pEvalNum(p, -cota), i, it;
    for (i = 1; i <= N; i++) {
      var x1 = -cota + 2 * cota * i / N, y1 = S.pEvalNum(p, x1);
      if (previo * y1 < 0) {
        var lo = x1 - 2 * cota / N, hi = x1;
        for (it = 0; it < 60; it++) {
          var med = (lo + hi) / 2;
          if (S.pEvalNum(p, lo) * S.pEvalNum(p, med) <= 0) hi = med; else lo = med;
        }
        out.push((lo + hi) / 2);
      }
      previo = y1;
    }
    return out;
  }
  function raicesReales(pol) {
    var rr = S.raicesRacionales(pol);
    var out = rr.raices.map(function (z) { return { raiz: z.raiz, mult: z.mult }; });
    var resto = S.pRecorta(rr.resto);
    if (!S.pEsCero(resto) && S.pGrado(resto) >= 2) {
      var a = resto, b = S.pDeriva(resto), g = 0;          /* mcd(p, p') */
      while (!S.pEsCero(b) && g++ < 20) { var t = S.pDiv(a, b).r; a = b; b = t; }
      var simple = S.pGrado(a) > 0 ? S.pDiv(resto, a).q : resto;
      var mult = 0, p = resto;
      while (S.pGrado(p) >= S.pGrado(simple)) {
        var d = S.pDiv(p, simple);
        if (!S.pEsCero(d.r)) break;
        p = d.q; mult++;
      }
      if (S.pGrado(simple) === 2) {
        var C = S.solCuadratica(simple[2], simple[1], simple[0]);
        if (C.tipo === 'dos') {
          C.raices.forEach(function (x) { out.push({ raiz: raizIrracional(x, simple), mult: mult || 1 }); });
        }
      } else {
        raicesNumericas(simple).forEach(function (x) { out.push({ raiz: raizAproximada(x), mult: 1 }); });
      }
    }
    out.sort(function (u, v) { return u.raiz.val() - v.raiz.val(); });
    return out;
  }
  /* Rango en una raíz irracional: Gauss numérico con tolerancia */
  function rangoNumerico(Q, x) {
    var A = Q.A.map(function (f) { return f.map(function (p) { return S.pEvalNum(p, x); }); });
    var m = A.length, n = A[0].length, r = 0, c, i, j, escala = 1;
    A.forEach(function (f) { f.forEach(function (v) { escala = Math.max(escala, Math.abs(v)); }); });
    for (c = 0; c < n && r < m; c++) {
      var piv = -1, mejor = 1e-8 * escala;
      for (i = r; i < m; i++) if (Math.abs(A[i][c]) > mejor) { mejor = Math.abs(A[i][c]); piv = i; }
      if (piv < 0) continue;
      var tmp = A[r]; A[r] = A[piv]; A[piv] = tmp;
      for (i = r + 1; i < m; i++) {
        var f = A[i][c] / A[r][c];
        for (j = c; j < n; j++) A[i][j] -= f * A[r][j];
      }
      r++;
    }
    return r;
  }
  /* La matriz con la letra sustituida por la raíz: exacta (radicales) si
     el factor es de grado 2; si no, con decimales. */
  function matrizEn(Q, raiz) {
    var a = Q.A.map(function (fila) {
      return fila.map(function (p) {
        if (S.pGrado(p) <= 0) return p[0] || new S.Frac(0);
        if (raiz.factor) {
          var res = S.pDiv(p, raiz.factor).r;        /* p = cociente·factor + (c0 + c1·k) */
          var c0 = res[0] || new S.Frac(0), c1 = res[1] || new S.Frac(0);
          var n0 = Number(c0.n), d0 = Number(c0.d), n1 = Number(c1.n), d1 = Number(c1.d);
          var v = new S.Irr(n0 * d1 * raiz.s + n1 * d0 * raiz.p, n1 * d0 * raiz.q, raiz.r, d0 * d1 * raiz.s);
          return v.esRacional() ? v.frac() : raizIrracional(v, null);
        }
        var x = S.pEvalNum(p, raiz.val());
        return Math.abs(x - Math.round(x)) < 1e-9 ? new S.Frac(Math.round(x)) : raizAproximada(x);
      });
    });
    return { a: a, f: Q.f, c: Q.c };
  }

  function detParam(A, letra) {
    var Q = matParam(A, letra);
    var R = polDeMatriz(Q, Q.letra);
    var pol = R.pol, L = Q.letra;
    var pasos = [];
    pasos.push({
      descripcion: 'Desenvolupem el determinant tractant ' + L + ' com un número qualsevol. ' +
        'Queda un polinomi en ' + L + '.',
      tex: '\\det(A) = ' + R.tex
    });
    if (S.pEsCero(pol)) {
      pasos.push({
        descripcion: 'El polinomi és idènticament nul: el determinant val 0 per a qualsevol ' +
          'valor de ' + L + '.',
        tex: '\\det(A) = 0'
      });
      return {
        pol: pol, polTex: R.tex, tex: R.tex, grado: -Infinity, letra: L,
        raices: [], factorizacion: null, factorTex: '0', casos: [], tabla: [
          { caso: 'per a qualsevol valor de ' + L, condicion: L + ' \\in \\mathbb{R}',
            det: F0(), detTxt: '0', rango: null,
            explicacion: 'El determinant és 0 per a tot valor de ' + L + ': la matriu sempre és ' +
              'singular i mai té inversa.' }
        ],
        siempreNulo: true, constante: false, cuadratica: null,
        matTex: R.matTex, orden: R.orden, pasos: pasos
      };
    }
    var grado = S.pGrado(pol);
    var constante = grado === 0;
    var fact = S.factorizaPol(pol);
    var raices = raicesReales(pol).map(function (z) {
      var irr = z.raiz.irracional;
      var Av = irr ? matrizEn(Q, z.raiz) : evalParam(Q, z.raiz);
      return {
        valor: z.raiz, mult: z.mult, tex: L + ' = ' + fTex(z.raiz), txt: L + ' = ' + numTxt(z.raiz),
        matriz: Av, rango: irr ? rangoNumerico(Q, z.raiz.val()) : S.rango(Av), det: irr ? F0() : S.det(Av)
      };
    });
    var cuad = null;
    if (grado === 2) {
      cuad = S.solCuadratica(pol[2], pol[1], pol[0]);
    }
    if (constante) {
      pasos.push({
        descripcion: 'El polinomi no depèn de ' + L + ': el determinant val sempre ' +
          numTxt(pol[0]) + '.',
        tex: '\\det(A) = ' + fTex(pol[0])
      });
    } else {
      pasos.push({
        descripcion: 'Resolem l\'equació det(A) = 0 per a saber per a quins valors de ' + L +
          ' s\'anul·la el determinant.',
        tex: R.tex + ' = 0'
      });
      pasos.push({
        descripcion: raices.length
          ? 'Les solucions són ' + raices.map(function (z) { return numTxt(z.valor); }).join(' i ') +
            '. Per a aquests valors el determinant val 0 i la matriu no té inversa; per a ' +
            'qualsevol altre valor de ' + L + ' el determinant és diferent de zero.'
          : 'L\'equació no té cap solució real, així que el determinant no s\'anul·la ' +
            'per a cap valor de ' + L + '.',
        tex: raices.length
          ? raices.map(function (z) { return z.tex; }).join(', \\quad ')
          : '\\varnothing'
      });
    }
    var casos = raices.map(function (z) {
      return {
        valor: z.valor, tex: z.tex, condicion: z.tex, det: F0(), detTxt: '0',
        rango: z.rango, matriz: z.matriz,
        explicacion: 'Amb ' + L + ' = ' + numTxt(z.valor) + ' el determinant s\'anul·la, el rang ' +
          'baixa a ' + z.rango + ' i la matriu no té inversa.'
      };
    });
    var cond = raices.length
      ? raices.map(function (z) { return L + ' \\ne ' + fTex(z.valor); }).join(' \\text{ i } ')
      : L + ' \\in \\mathbb{R}';
    var tabla = casos.map(function (c) {
      return {
        caso: '$' + c.tex + '$', condicion: c.condicion, det: c.det, detTxt: '0',
        rango: c.rango, explicacion: c.explicacion
      };
    });
    tabla.push({
      caso: raices.length ? '$' + cond + '$' : 'per a qualsevol valor de $' + L + '$',
      condicion: cond, det: null, detTxt: 'diferent de 0', rango: R.orden,
      explicacion: 'En el cas general el determinant és diferent de zero, el rang és ' + R.orden +
        ' i la matriu té inversa.'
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

  /* «d'ordre 3» o «d'ordres 2 i 3»: els menors que s'anul·len si el rang baixa a r */
  function ordenesNulos(r, g) {
    var a = [], o;
    for (o = r + 1; o <= g; o++) a.push(o);
    return a.length > 1 ? 'd\'ordres ' + a.slice(0, -1).join(', ') + ' i ' + a[a.length - 1] : 'd\'ordre ' + g;
  }

  function rangoParamEstudio(A, letra) {
    var Q = matParam(A, letra);
    var L = Q.letra;
    var maxi = Math.min(Q.f, Q.c);
    var pasos = [];
    pasos.push({
      descripcion: 'La matriu és de ' + Q.f + '×' + Q.c + ', així que el seu rang és com a molt ' + maxi +
        ' per a qualsevol valor de ' + L + '.',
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
          raicesReales(dp).forEach(function (z) {
            var ya = cands.filter(function (c) { return Math.abs(c.val() - z.raiz.val()) < 1e-9; })[0];
            if (!ya) cands.push(z.raiz);
            else if (z.raiz.factor && ya.irracional && !ya.factor) cands[cands.indexOf(ya)] = z.raiz;
          });
        }
      }
    }
    pasos.push({
      descripcion: generico === 0
        ? 'Tots els elements de la matriu són zero, així que el rang és 0 per a qualsevol valor de ' + L + '.'
        : hayConstante
        ? 'Hi ha un menor d\'ordre ' + generico + ' que no depèn de ' + L + ' i no és nul, així que ' +
          'el rang és ' + generico + ' per a qualsevol valor de ' + L + '.'
        : 'Igualem a zero els menors d\'ordre ' + generico + ' i resolem: els valors de ' + L +
          ' que els anul·len tots són els únics que poden baixar el rang.',
      tex: ''
    });
    /* 3 · los candidatos que de verdad bajan el rango */
    cands.sort(function (x, y) { return x.val() - y.val(); });
    var criticos = [];
    cands.forEach(function (v) {
      var Av = v.irracional ? matrizEn(Q, v) : evalParam(Q, v);
      var RM = v.irracional ? { rango: rangoNumerico(Q, v.val()) } : rangoMenores(Av);
      if (RM.rango < generico) {
        criticos.push({
          valor: v, tex: L + ' = ' + fTex(v), txt: L + ' = ' + numTxt(v),
          rango: RM.rango, matriz: Av, estudio: v.irracional ? null : RM,
          descripcion: 'Amb ' + L + ' = ' + numTxt(v) + ' tots els menors ' + ordenesNulos(RM.rango, generico) +
            ' s\'anul·len i el rang baixa a ' + RM.rango + '.'
        });
      }
    });
    criticos.forEach(function (cr) {
      pasos.push({ descripcion: cr.descripcion, tex: S.matTex(cr.matriz) + ',\\quad \\operatorname{rg} = ' + cr.rango });
    });
    var cond = criticos.length
      ? criticos.map(function (cr) { return L + ' \\ne ' + fTex(cr.valor); }).join(' \\text{ i } ')
      : L + ' \\in \\mathbb{R}';
    pasos.push({
      descripcion: criticos.length
        ? 'Per a qualsevol altre valor de ' + L + ' hi ha un menor d\'ordre ' + generico +
          ' diferent de zero, així que el rang és ' + generico + '.'
        : 'El rang val ' + generico + ' per a qualsevol valor de ' + L + '.',
      tex: '\\operatorname{rg}(A) = ' + generico
    });
    var tabla = criticos.map(function (cr) {
      return {
        caso: '$' + cr.tex + '$', condicion: cr.tex, rango: cr.rango,
        explicacion: 'En substituir ' + L + ' = ' + numTxt(cr.valor) + ' s\'anul·len tots els menors ' +
          ordenesNulos(cr.rango, generico) + ', i queda rang ' + cr.rango + ': alguna fila passa a ser ' +
          'combinació lineal de les altres.'
      };
    });
    tabla.push({
      caso: criticos.length ? '$' + cond + '$' : 'per a qualsevol valor de $' + L + '$',
      condicion: cond, rango: generico,
      explicacion: generico === 0 ? 'Tots els elements són zero, així que el rang és 0.' : 'En el cas general hi ha un menor d\'ordre ' + generico + ' diferent de zero, així ' +
        'que el rang és ' + generico + '.'
    });
    var tex = criticos.length
      ? '\\operatorname{rg}(A) = ' + generico + ' \\text{ si } ' + cond + '; \\quad ' +
        criticos.map(function (cr) {
          return '\\operatorname{rg}(A) = ' + cr.rango + ' \\text{ si } ' + cr.tex;
        }).join('; \\quad ')
      : '\\operatorname{rg}(A) = ' + generico + ' \\text{ per a tot } ' + L;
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
  S.raicesReales = raicesReales;
  S.matrizEn = matrizEn;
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
