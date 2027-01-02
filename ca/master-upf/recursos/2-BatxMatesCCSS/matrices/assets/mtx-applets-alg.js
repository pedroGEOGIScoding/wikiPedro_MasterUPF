/* =====================================================================
   mtx-applets-alg.js · Tema 1 «Matrices»
   2.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 2-BatxMatesCCSS/matrices/assets/mtx-applets-alg.js

   CAPA DE ÁLGEBRA MATRICIAL del tema. Se carga DESPUÉS del núcleo
   mtx-applets.js y añade propiedades a window.MTX. No registra ningún
   applet: solo pone el motor exacto que usan los módulos A, B, C y D y
   el applet de diagnóstico del núcleo.

   Toda la aritmética es EXACTA con fracciones de BigInt (S.Frac): la
   lectura de matrices, el método de Gauss, los determinantes, la inversa
   por Gauss-Jordan y las ecuaciones matriciales se calculan sin un solo
   redondeo, así que 1/3, 7/12 o -5/2 aparecen tal cual en los resultados.
   La coma flotante aparece únicamente al pasar coordenadas a píxeles
   para dibujar.

   ---------------------------------------------------------------------
   ÍNDICE DE LA CAPA
   ---------------------------------------------------------------------
     1 · fracciones exactas: F, cero, absF, igualF, fTex, coefVarTex…
     2 · la clase Mat y la matriz ampliada
     3 · método de Gauss, rango y determinantes (Sarrus y Laplace)
     4 · geometría del plano que necesita el applet «transforma»:
         rectaDe, corte, cumple y la figura S.plano
     5 · rótulos de figura en texto llano (textoPlano)
     6 · lectura y construcción de matrices
     7 · clasificación de matrices
     8 · transposición y descomposición simétrica
     9 · operaciones: suma, resta, escalar, producto y potencias
    10 · combinaciones lineales de filas, rango y operaciones elementales
    11 · matrices con un parámetro
    12 · matriz inversa
    13 · ecuaciones matriciales

   ---------------------------------------------------------------------
   API que añade a window.MTX
   ---------------------------------------------------------------------

   LECTURA Y CONSTRUCCIÓN
     .parseMat(txt)              "1 2 3; 4 5 6" -> Mat 2x3. Separadores de
                                 columna: espacios, tabuladores o comas;
                                 separadores de fila: «;» o salto de línea.
                                 Admite enteros, negativos, decimales con
                                 coma o con punto y fracciones (3/4).
     .Mat(filas) .matDe(nums)    matriz desde arrays de Frac o de números.
                                 .f .c .a[i][j] .copia() .fila(i) .col(j)
                                 .get .set .esNula() .igual(N) .nums() .tex()
     .matPorFormula(f, c, expr)  expr en i, j (índices desde 1): "i+j",
                                 "i*j", "i-j", "2i-j", "(-1)^(i+j)", "i^2-j"
     .matAleatoria(f, c, opts)   opts {min, max, entera, tipo}, con tipo en
                                 cualquiera | simetrica | antisimetrica |
                                 triangular | diagonal | escalar |
                                 identidad | regular | singular
     .matNula(f, c) .matIdentidad(n) .matIdent(n)
     .matDiagonal([...]) .matEscalarMat(n, k)
     .matAmpliada(A, b) .matPegada(A, B)
     .dimTex(A) -> "2 \times 3"      .dimTxt(A) -> "2×3"
     .matTxt(A) -> "1 2; 3 4"        (para rellenar controles de texto)
     .matTex(A, opts)            opts {aug:k} línea vertical antes de las k
                                 últimas columnas; {marca:[[i,j],…]} \boxed
     .matIgual(A, B)             booleano exacto (dimensiones + elementos)
     .difIguales(A, B)           [[i,j],…] posiciones en las que difieren

   CLASIFICACIÓN
     .clasifica(A)               ficha completa: f, c, cuadrada, orden, fila,
                                 columna, rectangular, nula, diagonal,
                                 escalar, identidad, triangularSup,
                                 triangularInf, simetrica, antisimetrica,
                                 traspuestaIgual, regular, singular, rango,
                                 det, traza, nombres:[…] y
                                 razones:{clave: explicación en HTML}
     .esSimetrica .esAntisimetrica .esTriangularSup .esTriangularInf
     .esDiagonal .esEscalar .esIdentidad .esNula .esCuadrada .esRegular
     .traza(A) -> Frac           .diagPrincipal(A) .diagSecundaria(A)

   TRANSPOSICIÓN Y SIMETRÍA
     .matTrans(A) .matTraspuesta(A)      A^t
     .descomponSim(A)            {S, H, pasos, transpuesta, sumaOk}
                                 con A = S + H, S simétrica y H antisimétrica

   OPERACIONES
     .matSuma(A, B) .matResta(A, B)      error didáctico si las dimensiones
                                         no coinciden
     .matEscalar(A, k) .opuesta(A) .matCombina(a, A, b, B)
     .filaPorColumna(fila, col)  {valor, pasos:[{a,b,prod}], tex, texCorto}
     .matProd(A, B)              error didáctico si columnas(A) ≠ filas(B)
     .matProdPasos(A, B)         {P, celdas:[[{valor, tex, sumandos}]],
                                  compatible, dimTex, motivo}
     .matPot(A, n)               n natural; A^0 = I
     .matPotPasos(A, n)          {pot:[{k,M}], patron, periodo, desde,
                                  nilpotente, indice, idempotente}

   COMBINACIONES LINEALES DE FILAS, RANGO Y OPERACIONES ELEMENTALES
     .combFilas(A, i)            ¿es la fila i (desde 0) combinación lineal
                                 de las demás? -> {dependiente, coef, tex,
                                 explicacion}
     .filasIndependientes(A)     {indices, rango, dependencias:[{fila, coef, tex}]}
     .rango(A)                   entero, por Gauss, exacto
     .rangoPasos(A)              {pasos, fin, pivotes, rango, filasNulas, cota}
     .gauss(A, opts)             opts {aug:k, jordan:false}
                                 -> {pasos:[{M, op, desc}], fin, pivotes,
                                     rango, filaIncompatible}
                                 op en notación TeX  F_i \to F_i - kF_j
     .opElemental(A, op)         op {tipo:'cambiar'|'multiplicar'|'sumar',
                                 i, j, k} -> {M, tex, valida, error, desc}
     .det(A) .detPasos(A)        determinante exacto; Sarrus en orden 3 y
                                 desarrollo por la primera fila en orden > 3
     .menorMat(A, i, j)          menor complementario

   MATRICES CON UN PARÁMETRO
     .parseMatParam(txt, letra)  -> {A: matriz de polinomios, f, c, letra}
     .evalMatParam(P, valor)     sustituye el parámetro por un Frac -> Mat
     .rangoParam(A, letra)       -> {criticos:[{valor, tex, rango, matriz}],
                                     generico, tabla:[{caso, condicion,
                                     rango, explicacion}], tex, matTex}
     .matParamTex(P)             la matriz con parámetro en LaTeX

   INVERSA
     .inversa(A)                 {existe, inv, motivo, rango, orden, det}
     .inversaPasos(A)            Gauss-Jordan sobre (A|I) -> {existe, inv,
                                 pasos:[{M, op, desc}],
                                 comprobacion:{AI, IA, correcta}}
     .inversa2x2(A)              {existe, det, inv, adjunta, tex} con la
                                 fórmula de la adjunta

   ECUACIONES MATRICIALES
     .ecuMatricial(tipo, A, B, C)
                                 tipo en 'AX=B', 'XA=B', 'AX+B=C',
                                 'XA+B=C', 'AXB=C', 'AX=B+X'
                                 -> {ok, X, tipo, pasos:[{desc, tex}],
                                     lado:'izquierda'|'derecha'|'ambos',
                                     motivo, comprobacion:{tex, correcta}}
                                 Los pasos razonan explícitamente por qué se
                                 multiplica por A^{-1} por la izquierda o por
                                 la derecha y avisan de que la división de
                                 matrices no existe.
     .pasoDespeje(tipo)          [{enunciado, opciones, correcta, porque}]
                                 para el applet-entrenador «despeja»

   GEOMETRÍA DEL PLANO (para el applet «transforma»)
     .plano(opts)                figura SVG completa con ejes, rejilla,
                                 rectas, regiones, puntos y segmentos
     .corte(r1, r2)              {tipo:'punto'|'paralelas'|'coincidentes',
                                 x, y, det, tex}
     .rectaDe(a, b, c) .puntoTex(x, y) .cumple(inec, x, y)
     .textoPlano(s)              rótulos de SVG en texto llano (nunca LaTeX
                                 crudo dentro de un <text>)
     .fracDe(v) .fracTex(f)      utilidades de fracciones

   ---------------------------------------------------------------------
   Mensajes de error
   ---------------------------------------------------------------------
   Todos los Error que lanza esta capa están escritos en español y
   dirigidos al alumno: dicen qué se ha entendido mal y cómo se escribe
   bien la entrada, con un ejemplo copiable («Escribe cada fila en una
   línea o separada por ";", y los elementos con espacios: 1 2 3; 4 5 6»).
   Ninguna entrada mala debe romper un applet: los módulos capturan el
   Error y muestran el mensaje.

   Sin OJS, sin CDN, sin dependencias externas. ES5 (var/function) salvo
   el uso de BigInt, que ya usa el núcleo.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.MTX;
  if (!S) {
    if (window.console && console.warn) {
      console.warn('mtx-applets-lin.js necessita mtx-applets.js carregat abans.');
    }
    return;
  }

  var Frac = S.Frac;
  var COL = S.COL;

  /* ==================================================================
     1 · utilidades de fracciones exactas
     ================================================================== */
  function babs(b) { return b < 0n ? -b : b; }
  function bmcd(a, b) { a = babs(a); b = babs(b); while (b) { var t = a % b; a = b; b = t; } return a; }

  var F0 = function () { return new Frac(0); };
  var F1 = function () { return new Frac(1); };

  function esFrac(v) { return v instanceof Frac || (v && typeof v === 'object' && typeof v.n === 'bigint'); }

  /* Convierte números, cadenas («3/4», «0,5», «-2») y Frac en Frac. */
  function F(v) {
    if (v instanceof Frac) return v;
    if (esFrac(v)) return new Frac(v.n, v.d);
    if (typeof v === 'number') {
      if (!isFinite(v)) throw Error('S\'ha intentat usar un nombre no vàlid (' + v + '). Escriu nombres com 3, -2, 0,5 o 3/4.');
      if (v === Math.round(v)) return new Frac(Math.round(v));
      return decimalAFrac(String(v));
    }
    if (typeof v === 'string') return numTxtAFrac(v);
    throw Error('No entenc el número «' + v + '». Escriu un enter (3), un decimal amb coma (0,5) o una fracció (3/4).');
  }
  function decimalAFrac(s) {
    var neg = s.charAt(0) === '-';
    if (neg) s = s.slice(1);
    var p = s.split('.');
    var dec = p[1] || '';
    var den = 1n, i;
    for (i = 0; i < dec.length; i++) den = den * 10n;
    var num = BigInt(p[0] || '0') * den + BigInt(dec === '' ? '0' : dec);
    return new Frac(neg ? -num : num, den);
  }
  function numTxtAFrac(t) {
    var s = String(t).trim().replace(/\s+/g, '').replace(/[−–—]/g, '-').replace(',', '.');
    if (s === '') throw Error('Falta un nombre. Escriu per exemple 3, -2, 0,5 o 3/4.');
    var m = s.split('/');
    if (m.length > 2) throw Error('«' + t + '» té massa barres. Una fracció s\'escriu amb una sola barra, per exemple 3/4.');
    if (!/^-?\d+(\.\d+)?$/.test(m[0]) || (m[1] !== undefined && !/^-?\d+(\.\d+)?$/.test(m[1]))) {
      throw Error('No entenc el número «' + t + '». Escriu un enter (3), un decimal amb coma (0,5) o una fracció (3/4).');
    }
    var a = decimalAFrac(m[0]);
    if (m[1] === undefined) return a;
    var b = decimalAFrac(m[1]);
    if (b.n === 0n) throw Error('El denominador d\'una fracció no pot ser 0. Revisa «' + t + '».');
    return a.entre(b);
  }

  function cero(f) { return f.n === 0n; }
  function negat(f) { return f.n < 0n; }
  function pos(f) { return f.n > 0n; }
  function absF(f) { return negat(f) ? f.opuesto() : new Frac(f.n, f.d); }
  function igualF(a, b) { return a.cmp(b) === 0; }
  function numF(f) { return Number(f.n) / Number(f.d); }
  function fTex(f, inline) { return f.tex(inline === undefined ? true : inline); }

  /* Signo + cuerpo de un término, para escribir sumas bonitas en TeX. */
  function conSigno(f, primero) {
    if (primero) return fTex(f);
    return (negat(f) ? ' - ' : ' + ') + fTex(absF(f));
  }
  /* Coeficiente delante de una incógnita: 1x -> x, -1x -> -x */
  function coefVarTex(f, v, primero) {
    if (cero(f)) return '';
    var a = absF(f);
    var cuerpo = (a.n === 1n && a.d === 1n) ? v : fTex(a) + v;
    if (primero) return (negat(f) ? '-' : '') + cuerpo;
    return (negat(f) ? ' - ' : ' + ') + cuerpo;
  }
  /* ==================================================================
     2 · la clase Mat: matrices con entradas exactas
     ================================================================== */
  function Mat(filas) {
    if (!(this instanceof Mat)) return new Mat(filas);
    if (filas && filas.a && filas.f !== undefined) filas = filas.a;
    if (!filas || !filas.length) {
      throw Error('Una matriu necessita almenys una fila. Passa-li un array d\'arrays, per exemple S.matDe([[1,2],[3,4]]).');
    }
    var c = filas[0].length, i, j;
    var a = [];
    for (i = 0; i < filas.length; i++) {
      if (filas[i].length !== c) {
        throw Error('Totes les files de la matriu han de tenir el mateix nombre d\'elements: la fila 1 té ' +
          c + ' i la fila ' + (i + 1) + ' té ' + filas[i].length + '. ' +
          'Si una equació no porta una incògnita, escriu un 0 en el seu lloc.');
      }
      var fila = [];
      for (j = 0; j < c; j++) fila.push(F(filas[i][j]));
      a.push(fila);
    }
    this.a = a; this.f = a.length; this.c = c;
  }
  Mat.prototype.get = function (i, j) { return this.a[i][j]; };
  Mat.prototype.set = function (i, j, v) { this.a[i][j] = F(v); return this; };
  Mat.prototype.copia = function () {
    return new Mat(this.a.map(function (fila) {
      return fila.map(function (x) { return new Frac(x.n, x.d); });
    }));
  };
  Mat.prototype.fila = function (i) { return this.a[i].slice(); };
  Mat.prototype.col = function (j) {
    return this.a.map(function (fila) { return fila[j]; });
  };
  Mat.prototype.esNula = function () {
    var i, j;
    for (i = 0; i < this.f; i++) for (j = 0; j < this.c; j++) if (!cero(this.a[i][j])) return false;
    return true;
  };
  Mat.prototype.igual = function (N) {
    if (this.f !== N.f || this.c !== N.c) return false;
    var i, j;
    for (i = 0; i < this.f; i++) for (j = 0; j < this.c; j++) if (!igualF(this.a[i][j], N.a[i][j])) return false;
    return true;
  };
  Mat.prototype.nums = function () {
    return this.a.map(function (fila) { return fila.map(numF); });
  };
  Mat.prototype.tex = function (opts) { return matTex(this, opts); };

  function matDe(nums) { return new Mat(nums); }
  function matIdent(n) {
    var a = [], i, j;
    for (i = 0; i < n; i++) { a.push([]); for (j = 0; j < n; j++) a[i].push(new Frac(i === j ? 1 : 0)); }
    return new Mat(a);
  }
  function matAmpliada(A, b) {
    var M = (A && A.a) ? A : Mat(A);
    if (!b || b.length !== M.f) {
      throw Error('La columna de termes independents ha de tenir tants nombres com equacions (' +
        M.f + '). Revisa les dades del sistema.');
    }
    var a = [], i, j;
    for (i = 0; i < M.f; i++) {
      var fila = [];
      for (j = 0; j < M.c; j++) fila.push(M.a[i][j]);
      fila.push(F(b[i]));
      a.push(fila);
    }
    return new Mat(a);
  }
  function matTraspuesta(M) {
    M = (M && M.a) ? M : Mat(M);
    var a = [], i, j;
    for (j = 0; j < M.c; j++) { a.push([]); for (i = 0; i < M.f; i++) a[j].push(M.a[i][j]); }
    return new Mat(a);
  }
  function matPor(M, N) {
    M = (M && M.a) ? M : Mat(M); N = (N && N.a) ? N : Mat(N);
    if (M.c !== N.f) {
      throw Error('Per a multiplicar dues matrius, el nombre de columnes de la primera (' + M.c +
        ') ha de coincidir amb el nombre de files de la segona (' + N.f + ').');
    }
    var a = [], i, j, k;
    for (i = 0; i < M.f; i++) {
      a.push([]);
      for (j = 0; j < N.c; j++) {
        var s = F0();
        for (k = 0; k < M.c; k++) s = s.mas(M.a[i][k].por(N.a[k][j]));
        a[i].push(s);
      }
    }
    return new Mat(a);
  }
  function matPorVector(M, v) {
    M = (M && M.a) ? M : Mat(M);
    if (v.length !== M.c) {
      throw Error('El vector ha de tenir tantes components (' + v.length + ') com a columnes la matriu (' + M.c + ').');
    }
    var r = [], i, k;
    for (i = 0; i < M.f; i++) {
      var s = F0();
      for (k = 0; k < M.c; k++) s = s.mas(M.a[i][k].por(F(v[k])));
      r.push(s);
    }
    return r;
  }

  function matTex(M, opts) {
    M = (M && M.a) ? M : Mat(M);
    opts = opts || {};
    var aug = opts.aug || 0;
    var colspec = '', j, i;
    for (j = 0; j < M.c; j++) {
      if (aug > 0 && j === M.c - aug) colspec += '|';
      colspec += (opts.alin || 'c');
    }
    var marca = {};
    (opts.marca || []).forEach(function (p) { marca[p[0] + '-' + p[1]] = true; });
    var filas = [];
    for (i = 0; i < M.f; i++) {
      var cel = [];
      for (j = 0; j < M.c; j++) {
        var t = fTex(M.a[i][j]);
        if (marca[i + '-' + j]) t = '\\boxed{' + t + '}';
        cel.push(t);
      }
      filas.push(cel.join(' & '));
    }
    var abre = opts.corchete ? '\\left[' : '\\left(';
    var cierra = opts.corchete ? '\\right]' : '\\right)';
    return abre + '\\begin{array}{' + colspec + '}' + filas.join(' \\\\ ') + '\\end{array}' + cierra;
  }

  /* ==================================================================
     3 · método de Gauss, rango y determinantes
     ================================================================== */
  function opTex(i, j, k) {                    /* F_i -> F_i - k F_j  */
    var sgn = negat(k) ? ' + ' : ' - ';
    var a = absF(k);
    var cuerpo = (a.n === 1n && a.d === 1n) ? '' : fTex(a);
    return 'F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '}' + sgn + cuerpo + 'F_{' + (j + 1) + '}';
  }

  function gauss(M, opts) {
    M = (M && M.a) ? M : Mat(M);
    opts = opts || {};
    var aug = opts.aug || 0;
    var jordan = !!opts.jordan;
    var A = M.copia();
    var ncols = A.c - aug;
    var pasos = [{ M: A.copia(), op: '', desc: 'Matriu de partida.' }];
    var piv = [], r = 0, j, i, k;
    var orden = A.a.map(function (_, q) { return q; });   /* fila original en cada posición */
    for (j = 0; j < ncols && r < A.f; j++) {
      k = -1;
      for (i = r; i < A.f; i++) if (!cero(A.a[i][j])) { k = i; break; }
      /* preferimos un pivote entero para que las cuentas salgan limpias */
      for (i = r; i < A.f; i++) {
        if (!cero(A.a[i][j]) && A.a[i][j].d === 1n) { k = i; break; }
      }
      if (k < 0) continue;
      if (k !== r) {
        var eraCero = cero(A.a[r][j]);
        var tmp = A.a[r]; A.a[r] = A.a[k]; A.a[k] = tmp;
        tmp = orden[r]; orden[r] = orden[k]; orden[k] = tmp;
        pasos.push({
          M: A.copia(),
          op: 'F_{' + (r + 1) + '} \\leftrightarrow F_{' + (k + 1) + '}',
          desc: 'Intercanviem les files ' + (r + 1) + ' i ' + (k + 1) + (eraCero ? ' per a tenir un pivot no nul.' : ' per a treballar amb un pivot enter.')
        });
      }
      for (i = r + 1; i < A.f; i++) {
        if (cero(A.a[i][j])) continue;
        var f = A.a[i][j].entre(A.a[r][j]);
        for (var c2 = 0; c2 < A.c; c2++) A.a[i][c2] = A.a[i][c2].menos(f.por(A.a[r][c2]));
        pasos.push({
          M: A.copia(), op: opTex(i, r, f),
          desc: 'Fem zero l\'element de la fila ' + (i + 1) + ', columna ' + (j + 1) + '.'
        });
      }
      piv.push([r, j]);
      r++;
    }
    if (jordan) {
      for (k = piv.length - 1; k >= 0; k--) {
        var pr = piv[k][0], pc = piv[k][1];
        var p = A.a[pr][pc];
        if (!igualF(p, F1())) {
          var inv = F1().entre(p);
          for (i = 0; i < A.c; i++) A.a[pr][i] = A.a[pr][i].por(inv);
          pasos.push({
            M: A.copia(),
            op: 'F_{' + (pr + 1) + '} \\to ' + fTex(inv) + 'F_{' + (pr + 1) + '}',
            desc: 'Dividim la fila ' + (pr + 1) + ' entre el seu pivot perquè valgui 1.'
          });
        }
        for (i = pr - 1; i >= 0; i--) {
          if (cero(A.a[i][pc])) continue;
          var f2 = A.a[i][pc].entre(A.a[pr][pc]);
          for (var c3 = 0; c3 < A.c; c3++) A.a[i][c3] = A.a[i][c3].menos(f2.por(A.a[pr][c3]));
          pasos.push({
            M: A.copia(), op: opTex(i, pr, f2),
            desc: 'Fem zero l\'element de la fila ' + (i + 1) + ' per sobre del pivot.'
          });
        }
      }
    }
    /* ¿alguna fila del tipo 0 0 0 | k con k distinto de 0? */
    var incompat = -1;
    if (aug > 0) {
      for (i = 0; i < A.f; i++) {
        var nulos = true, resto = false;
        for (j = 0; j < ncols; j++) if (!cero(A.a[i][j])) nulos = false;
        for (j = ncols; j < A.c; j++) if (!cero(A.a[i][j])) resto = true;
        if (nulos && resto) { incompat = i; break; }
      }
    }
    return {
      pasos: pasos, fin: A, escalonada: A, pivotes: piv, rango: piv.length, orden: orden,
      filaIncompatible: incompat, aug: aug, jordan: jordan
    };
  }

  function rango(M) {
    M = (M && M.a) ? M : Mat(M);
    return gauss(M, { aug: 0 }).rango;
  }

  function det(M) {
    M = (M && M.a) ? M : Mat(M);
    if (M.f !== M.c) {
      throw Error('Només tenen determinant les matrius quadrades: aquesta és ' + M.f + '×' + M.c +
        '. Per discutir un sistema amb diferent nombre d\'equacions i incògnites usa el rang.');
    }
    var n = M.f, a = M.a;
    if (n === 1) return a[0][0];
    if (n === 2) return a[0][0].por(a[1][1]).menos(a[0][1].por(a[1][0]));
    if (n === 3) {
      return a[0][0].por(a[1][1]).por(a[2][2])
        .mas(a[0][1].por(a[1][2]).por(a[2][0]))
        .mas(a[0][2].por(a[1][0]).por(a[2][1]))
        .menos(a[0][2].por(a[1][1]).por(a[2][0]))
        .menos(a[0][0].por(a[1][2]).por(a[2][1]))
        .menos(a[0][1].por(a[1][0]).por(a[2][2]));
    }
    /* orden mayor: desarrollo por la primera fila */
    var tot = F0(), j;
    for (j = 0; j < n; j++) {
      if (cero(a[0][j])) continue;
      var men = det(menor(M, 0, j));
      var t = a[0][j].por(men);
      tot = (j % 2 === 0) ? tot.mas(t) : tot.menos(t);
    }
    return tot;
  }
  function menor(M, fi, cj) {
    var a = [], i, j;
    for (i = 0; i < M.f; i++) {
      if (i === fi) continue;
      var fila = [];
      for (j = 0; j < M.c; j++) { if (j === cj) continue; fila.push(M.a[i][j]); }
      a.push(fila);
    }
    return new Mat(a);
  }

  function detPasos(M) {
    M = (M && M.a) ? M : Mat(M);
    if (M.f !== M.c) {
      throw Error('Només es calcula el determinant de matrius quadrades. Aquesta és de ' + M.f + '×' + M.c + '.');
    }
    var a = M.a, v = det(M), tex;
    if (M.f === 1) {
      tex = fTex(a[0][0]);
      return { tex: tex, valor: v, tipo: 'orden1' };
    }
    if (M.f === 2) {
      tex = matTex(M) + ' = ' + prodTex([a[0][0], a[1][1]]) + ' - ' + prodTex([a[0][1], a[1][0]]) +
        ' = ' + fTex(a[0][0].por(a[1][1])) + ' - ' + fTex(a[0][1].por(a[1][0])) + ' = ' + fTex(v);
      return { tex: tex, valor: v, tipo: 'orden2' };
    }
    if (M.f === 3) {
      var pos3 = [[a[0][0], a[1][1], a[2][2]], [a[0][1], a[1][2], a[2][0]], [a[0][2], a[1][0], a[2][1]]];
      var neg3 = [[a[0][2], a[1][1], a[2][0]], [a[0][0], a[1][2], a[2][1]], [a[0][1], a[1][0], a[2][2]]];
      var sp = pos3.map(prodTex).join(' + ');
      var sn = neg3.map(prodTex).join(' + ');
      var vp = pos3.map(function (t) { return t[0].por(t[1]).por(t[2]); });
      var vn = neg3.map(function (t) { return t[0].por(t[1]).por(t[2]); });
      var sumaP = vp[0].mas(vp[1]).mas(vp[2]);
      var sumaN = vn[0].mas(vn[1]).mas(vn[2]);
      tex = '\\begin{aligned}' +
        '\\det(A) &= ' + sp + ' - \\left(' + sn + '\\right) \\\\' +
        '&= \\left(' + vp.map(fTex).join(' + ') + '\\right) - \\left(' + vn.map(fTex).join(' + ') + '\\right) \\\\' +
        '&= ' + fTex(sumaP) + ' - \\left(' + fTex(sumaN) + '\\right) = ' + fTex(v) +
        '\\end{aligned}';
      return {
        tex: tex, valor: v, tipo: 'sarrus',
        positivos: vp, negativos: vn, sumaPositivos: sumaP, sumaNegativos: sumaN
      };
    }
    /* orden > 3: desarrollo por la primera fila */
    var trozos = [], j;
    for (j = 0; j < M.c; j++) {
      var s = (j % 2 === 0 ? '+' : '-');
      trozos.push((j === 0 ? '' : ' ' + s + ' ') + (j === 0 ? '' : '') + fTex(absF(a[0][j])) + '\\cdot' + matTex(menor(M, 0, j)));
    }
    return { tex: trozos.join('') + ' = ' + fTex(v), valor: v, tipo: 'laplace' };
  }
  function prodTex(l) {
    return l.map(function (f) {
      return (f.d === 1n && f.n >= 0n) ? fTex(f) : '\\left(' + fTex(f) + '\\right)';
    }).join(' \\cdot ');
  }
  /* ==================================================================
     4 · geometría del plano: rectas y cortes (applet «transforma»)
     ================================================================== */
  function rectaDe(a, b, c) {
    if (a && typeof a === 'object' && a.a !== undefined) { c = a.c; b = a.b; a = a.a; }
    var A = F(a), B = F(b), C = F(c === undefined ? 0 : c);
    if (cero(A) && cero(B)) {
      throw Error('Una recta a·x + b·y = c necessita que a o b no sigui 0. ' +
        'Si escrius 0x+0y=c no estàs descrivint una recta: revisa els coeficients.');
    }
    return { a: A, b: B, c: C };
  }

  function puntoTex(x, y) {
    return '\\left(' + fTex(F(x)) + ',\\ ' + fTex(F(y)) + '\\right)';
  }

  function corte(r1, r2) {
    var A = rectaDe(r1), B = rectaDe(r2);
    var d = A.a.por(B.b).menos(B.a.por(A.b));
    if (!cero(d)) {
      var x = A.c.por(B.b).menos(B.c.por(A.b)).entre(d);
      var y = A.a.por(B.c).menos(B.a.por(A.c)).entre(d);
      return {
        tipo: 'punto', x: x, y: y, det: d,
        tex: puntoTex(x, y),
        texto: 'Les rectes són secants: es tallen en un únic punt.'
      };
    }
    var e1 = A.a.por(B.c).menos(B.a.por(A.c));
    var e2 = A.b.por(B.c).menos(B.b.por(A.c));
    if (cero(e1) && cero(e2)) {
      return {
        tipo: 'coincidentes', x: null, y: null, det: d,
        texto: 'Les dues equacions representen la mateixa recta: hi ha infinits punts comuns.'
      };
    }
    return {
      tipo: 'paralelas', x: null, y: null, det: d,
      texto: 'Les rectes són paral·leles i diferents: no tenen cap punt comú.'
    };
  }

  function normInec(q) {
    if (typeof q === 'string') {
      throw Error('En aquest tema les inequacions es descriuen amb objectes {a, b, c, rel}, ' +
        'per exemple {a:2, b:1, c:8, rel:"<="} per a 2x + y <= 8. No es llegeixen escrites en text.');
    }
    if (!q || q.a === undefined || q.b === undefined) {
      throw Error('Una inequació es descriu com {a, b, c, rel}, per exemple {a:2, b:1, c:8, rel:"<="} ' +
        'per a 2x + y <= 8 (la relació pot ser "<=", "<", ">=", ">" o "=").');
    }
    var rel = q.rel || '<=';
    rel = String(rel).replace('≤', '<=').replace('≥', '>=').replace('=<', '<=').replace('=>', '>=');
    if (['<=', '<', '>=', '>', '='].indexOf(rel) < 0) {
      throw Error('La relació "' + q.rel + '" no val. Usa "<=", "<", ">=", ">" o "=".');
    }
    var a = F(q.a), b = F(q.b), c = F(q.c === undefined ? 0 : q.c);
    if (cero(a) && cero(b)) {
      throw Error('En la inequació han desaparegut les dues incògnites (a = b = 0). ' +
        'Escriu alguna cosa com x>=0, i>=0 o 2x+3y<=12.');
    }
    return { a: a, b: b, c: c, rel: rel, txt: q.txt };
  }
  /* Forma canónica  a x + b y <= c  (o < c) para clipping y test */
  function canon(q) {
    var I = normInec(q);
    if (I.rel === '>=' || I.rel === '>') {
      return { a: I.a.opuesto(), b: I.b.opuesto(), c: I.c.opuesto(), estricta: I.rel === '>', igualdad: false, orig: I };
    }
    if (I.rel === '=') return { a: I.a, b: I.b, c: I.c, estricta: false, igualdad: true, orig: I };
    return { a: I.a, b: I.b, c: I.c, estricta: I.rel === '<', igualdad: false, orig: I };
  }

  function cumple(inec, x, y) {
    var I = normInec(inec);
    var v = I.a.por(F(x)).mas(I.b.por(F(y)));
    var s = v.cmp(I.c);
    switch (I.rel) {
      case '<=': return s <= 0;
      case '<': return s < 0;
      case '>=': return s >= 0;
      case '>': return s > 0;
      default: return s === 0;
    }
  }
  /* Igual que cumple, pero la frontera siempre cuenta (para los vértices) */
  function cumpleCerrada(inec, x, y) {
    var I = normInec(inec);
    var v = I.a.por(F(x)).mas(I.b.por(F(y)));
    var s = v.cmp(I.c);
    if (I.rel === '<=' || I.rel === '<') return s <= 0;
    if (I.rel === '>=' || I.rel === '>') return s >= 0;
    return s === 0;
  }

  /* ==================================================================
     5 · S.plano(opts): la figura del plano
     ================================================================== */
  function numV(v) {
    if (v === undefined || v === null) return NaN;
    if (esFrac(v)) return Number(v.n) / Number(v.d);
    if (v && typeof v.val === 'function') return v.val();
    return Number(v);
  }
  function pasoBonito(span) {
    if (!(span > 0)) return 1;
    var raw = span / 10;
    var e = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var f = raw / e;
    var m = f < 1.5 ? 1 : (f < 3 ? 2 : (f < 7 ? 5 : 10));
    return m * e;
  }
  /* Recorte de un segmento al rectángulo de la ventana (Liang–Barsky) */
  function clipSeg(x1, y1, x2, y2, w) {
    var t0 = 0, t1 = 1, dx = x2 - x1, dy = y2 - y1;
    var pr = [-dx, dx, -dy, dy];
    var qr = [x1 - w.xmin, w.xmax - x1, y1 - w.ymin, w.ymax - y1];
    for (var i = 0; i < 4; i++) {
      if (pr[i] === 0) { if (qr[i] < 0) return null; continue; }
      var r = qr[i] / pr[i];
      if (pr[i] < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
      else { if (r < t0) return null; if (r < t1) t1 = r; }
    }
    return [[x1 + t0 * dx, y1 + t0 * dy], [x1 + t1 * dx, y1 + t1 * dy]];
  }
  function clipRecta(r, w) {
    var a = numV(r.a), b = numV(r.b), c = numV(r.c);
    if (b === 0) {
      var xv = c / a;
      if (xv < w.xmin || xv > w.xmax) return null;
      return [[xv, w.ymin], [xv, w.ymax]];
    }
    var y1 = (c - a * w.xmin) / b, y2 = (c - a * w.xmax) / b;
    return clipSeg(w.xmin, y1, w.xmax, y2, w);
  }
  /* Sutherland–Hodgman: recorta un polígono con el semiplano a x + b y <= c */
  function clipPoly(poli, a, b, c) {
    if (!poli.length) return poli;
    var out = [], i;
    function dentro(p) { return a * p[0] + b * p[1] <= c + 1e-9; }
    for (i = 0; i < poli.length; i++) {
      var P = poli[i], Q = poli[(i + 1) % poli.length];
      var dP = dentro(P), dQ = dentro(Q);
      if (dP) out.push(P);
      if (dP !== dQ) {
        var vp = a * P[0] + b * P[1], vq = a * Q[0] + b * Q[1];
        var t = (c - vp) / (vq - vp);
        out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]);
      }
    }
    return out;
  }
  /* ------------------------------------------------------------------
     Rótulos de figura: dentro de un <svg> NO existe KaTeX, así que todo
     lo que se escriba en un <text> tiene que ser texto llano legible.
     `textoPlano` convierte cualquier resto de TeX que llegue por error
     (\frac, \left(, r_{1}, \operatorname{...}, $...$) en texto normal,
     con el signo menos tipográfico U+2212 y coma decimal española.
     La fórmula bonita, si hace falta, se pone FUERA del SVG con S.K.
     ------------------------------------------------------------------ */
  var SUPER = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };
  function aSuper(s) {
    var out = '', k;
    for (k = 0; k < s.length; k++) out += (SUPER[s.charAt(k)] || s.charAt(k));
    return out;
  }
  function textoPlano(s) {
    if (s === undefined || s === null) return '';
    var t = String(s);
    if (/[\\${}_^]/.test(t)) t = quitaTex(t);
    /* convenio español y signo menos tipográfico, también en los
       rótulos que ya venían en texto llano */
    t = t.replace(/(\d)\.(\d)/g, '$1,$2');
    t = t.replace(/-(?=\s*[\d(a-zA-Z])/g, '−');
    t = t.replace(/\s{2,}/g, ' ').trim();
    return S.esc(t);
  }
  function quitaTex(t) {
    t = t.replace(/\$\$?/g, '');
    t = t.replace(/\{,\}/g, ',');
    t = t.replace(/\\left\s*\\?([([|{])/g, '$1').replace(/\\right\s*\\?([)\]|}])/g, '$1');
    t = t.replace(/\\left\.?|\\right\.?/g, '');
    /* la fracción se escribe a/b, y solo lleva paréntesis si hace falta
       para que no se lea mal (junto a otra letra o con operaciones) */
    function frac(m, a, c, off, str) {
      var antes = str.charAt(off - 1), despues = str.charAt(off + m.length);
      var duda = /[0-9a-zA-Z)]/.test(antes) || /[0-9a-zA-Z(]/.test(despues) ||
        /[+\-\/ ]/.test(a) || /[+\-\/ ]/.test(c);
      return duda ? '(' + a + '/' + c + ')' : a + '/' + c;
    }
    t = t.replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, frac);
    t = t.replace(/\\(?:d|t)?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, frac);
    t = t.replace(/\\operatorname\s*\{([^{}]*)\}/g, '$1');
    t = t.replace(/\\(?:text|mathrm|mathbf|boxed)\s*\{([^{}]*)\}/g, '$1');
    t = t.replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
    t = t.replace(/\\cdot|\\times/g, '·');
    t = t.replace(/\\le(?![a-zA-Z])/g, '≤').replace(/\\ge(?![a-zA-Z])/g, '≥');
    t = t.replace(/\\neq?(?![a-zA-Z])/g, '≠');
    t = t.replace(/\\Rightarrow|\\rightarrow|\\to(?![a-zA-Z])/g, '⇒');
    t = t.replace(/\\pm(?![a-zA-Z])/g, '±').replace(/\\infty(?![a-zA-Z])/g, '∞');
    t = t.replace(/\\lambda(?![a-zA-Z])/g, 'λ').replace(/\\alpha(?![a-zA-Z])/g, 'α');
    t = t.replace(/\\quad|\\qquad|\\,|\\;|\\!|\\ /g, ' ');
    t = t.replace(/\^\s*\{([^{}]*)\}/g, function (m, e) { return aSuper(e); });
    t = t.replace(/\^\s*([0-9+-])/g, function (m, e) { return aSuper(e); });
    t = t.replace(/_\s*\{([^{}]*)\}/g, '$1');
    t = t.replace(/_\s*([0-9a-zA-Z])/g, '$1');
    t = t.replace(/\\[a-zA-Z]+/g, '');
    t = t.replace(/[\\{}]/g, '');
    return t;
  }

  /* Caja aproximada que ocupa un rótulo, para poder separar los que chocan */
  function cajaTexto(x, y, s, size, anchor) {
    var n = String(s).replace(/&[a-z]+;/g, 'x').length;
    var w = Math.max(12, n * size * 0.56), h = size * 1.12;
    var x0 = anchor === 'end' ? x - w : (anchor === 'start' ? x : x - w / 2);
    return { x0: x0, x1: x0 + w, y0: y - size * 0.82, y1: y - size * 0.82 + h };
  }
  function chocanCajas(A, B) {
    return A.x0 < B.x1 - 1 && B.x0 < A.x1 - 1 && A.y0 < B.y1 - 1 && B.y0 < A.y1 - 1;
  }

  /* texto con halo blanco: se lee siempre, aunque caiga sobre la rejilla */
  function tHalo(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || 'middle') +
      '" font-size="' + (o.size || 17) + '" font-weight="' + (o.weight || '700') +
      '" fill="' + (o.fill || COL.texto) + '" stroke="#ffffff" stroke-width="' + (o.halo || 4) +
      '" stroke-linejoin="round" paint-order="stroke"' +
      (o.style ? ' font-style="' + o.style + '"' : '') + '>' + s + '</text>';
  }

  function plano(o) {
    o = o || {};
    var W = o.W || 720, H = o.H || 520;
    var mL = o.mL === undefined ? 64 : o.mL;
    var mR = o.mR === undefined ? 30 : o.mR;
    /* Con titulo hacen falta 60 px de margen superior, no 50: el nombre
       del eje «y» se coloca en mT + 4 y con 50 rozaba por abajo la caja
       del titulo, que se pinta con cuerpo 20 en la linea de base 30. */
    var mT = o.mT === undefined ? (o.titulo ? 60 : 26) : o.mT;
    var mB = o.mB === undefined ? 52 : o.mB;

    var rectas = (o.rectas || []).map(function (r) {
      var q = rectaDe(r.a, r.b, r.c);
      q.color = r.color || COL.azul;
      q.etiqueta = r.etiqueta ? textoPlano(r.etiqueta) : r.etiqueta;
      q.dash = r.dash;
      q.ancho = r.ancho || 3.2;
      q.pos = r.pos === undefined ? 0.72 : r.pos;
      return q;
    });
    var regiones = (o.regiones || []).map(function (g) {
      if (typeof g.inecs === 'string') {
        throw Error('En aquest tema les regions es descriuen amb objectes: ' +
          '{inecs:[{a:1, b:0, c:0, rel:">="}, ...]}. No es llegeixen inequacions escrites en text.');
      }
      var ins = (g.inecs || []).map(normInec);
      return {
        inecs: ins, color: g.color || COL.azul,
        alfa: g.alfa === undefined ? 0.20 : g.alfa,
        borde: g.borde, etiqueta: g.etiqueta ? textoPlano(g.etiqueta) : g.etiqueta
      };
    });
    var puntos = (o.puntos || []).map(function (p) {
      return {
        x: numV(p.x), y: numV(p.y), etiqueta: p.etiqueta ? textoPlano(p.etiqueta) : p.etiqueta,
        color: p.color || COL.rojo, hueco: !!p.hueco,
        dx: p.dx === undefined ? 12 : p.dx, dy: p.dy === undefined ? -14 : p.dy,
        r: p.r || 6.5, anchor: p.anchor || 'start'
      };
    });
    var segmentos = (o.segmentos || []).map(function (s) {
      return {
        x1: numV(s.x1), y1: numV(s.y1), x2: numV(s.x2), y2: numV(s.y2),
        color: s.color || COL.morado, dash: s.dash, ancho: s.ancho || 3
      };
    });
    var curvas = (o.curvas || []).map(function (c) {
      var cu = c.curva || null;
      if (!cu || typeof cu.dibuja !== 'function') {
        throw Error('En aquest tema «corbes» només admet objectes amb el seu propi mètode dibuixa(): ' +
          '{curva: miCurva}. Per a dibuixar rectes usa «rectas» i per a trams poligonals «segmentos».');
      }
      return {
        curva: cu, color: c.color || COL.verde,
        etiqueta: c.etiqueta ? textoPlano(c.etiqueta) : c.etiqueta,
        dash: c.dash, ancho: c.ancho || 3.2
      };
    });

    /* ---------- autoajuste de la ventana ---------- */
    var xs = [], ys = [], i, j;
    puntos.forEach(function (p) { if (isFinite(p.x) && isFinite(p.y)) { xs.push(p.x); ys.push(p.y); } });
    segmentos.forEach(function (s) { xs.push(s.x1, s.x2); ys.push(s.y1, s.y2); });
    regiones.forEach(function (g) {
      /* Los cortes de las fronteras de la región orientan la ventana. */
      var k1, k2;
      for (k1 = 0; k1 < g.inecs.length; k1++) {
        for (k2 = k1 + 1; k2 < g.inecs.length; k2++) {
          try {
            var cr = corte(g.inecs[k1], g.inecs[k2]);
            if (cr.tipo === 'punto') { xs.push(numF(cr.x)); ys.push(numF(cr.y)); }
          } catch (e) { /* fronteras paralelas: no aportan un punto */ }
        }
      }
    });
    for (i = 0; i < rectas.length; i++) {
      for (j = i + 1; j < rectas.length; j++) {
        var cc = corte(rectas[i], rectas[j]);
        if (cc.tipo === 'punto') { xs.push(numF(cc.x)); ys.push(numF(cc.y)); }
      }
      var R = rectas[i];
      if (!cero(R.a)) { xs.push(numF(R.c.entre(R.a))); ys.push(0); }
      if (!cero(R.b)) { ys.push(numF(R.c.entre(R.b))); xs.push(0); }
    }
    curvas.forEach(function (c) {
      var p = c.curva.param;
      if (p && p.cx !== undefined) {
        xs.push(p.cx - p.r, p.cx + p.r);
        ys.push(p.cy - p.r, p.cy + p.r);
      }
      if (c.curva.tipo === 'parabola' && p && p.vx !== undefined) { xs.push(p.vx); ys.push(p.vy); }
    });
    xs = xs.filter(function (v) { return isFinite(v); });
    ys = ys.filter(function (v) { return isFinite(v); });

    var xmin = o.xmin, xmax = o.xmax, ymin = o.ymin, ymax = o.ymax;
    if (xmin === undefined || xmax === undefined) {
      if (!xs.length) { xmin = -6; xmax = 6; }
      else {
        var x0 = Math.min.apply(null, xs.concat([0])), x1 = Math.max.apply(null, xs.concat([0]));
        var px = Math.max(0.6, (x1 - x0) * 0.12);
        xmin = Math.floor(x0 - px); xmax = Math.ceil(x1 + px);
      }
    }
    if (ymin === undefined || ymax === undefined) {
      if (!ys.length) { ymin = -6; ymax = 6; }
      else {
        var y0 = Math.min.apply(null, ys.concat([0])), y1 = Math.max.apply(null, ys.concat([0]));
        var py = Math.max(0.6, (y1 - y0) * 0.12);
        ymin = Math.floor(y0 - py); ymax = Math.ceil(y1 + py);
      }
    }
    if (xmax - xmin < 4) { var cxm = (xmax + xmin) / 2; xmin = cxm - 2; xmax = cxm + 2; }
    if (ymax - ymin < 4) { var cym = (ymax + ymin) / 2; ymin = cym - 2; ymax = cym + 2; }
    var win = { xmin: xmin, xmax: xmax, ymin: ymin, ymax: ymax };

    var IW = W - mL - mR, IH = H - mT - mB;
    function X(v) { return mL + (v - xmin) / (xmax - xmin) * IW; }
    function Y(v) { return H - mB - (v - ymin) / (ymax - ymin) * IH; }
    function r1(v) { return Math.round(v * 10) / 10; }

    var px2 = o.ticks || pasoBonito(xmax - xmin);
    var py2 = o.ticksY || o.ticks || pasoBonito(ymax - ymin);
    var b = '';

    /* ---------------------------------------------------------------
       Colocación de rótulos sin solapes.
       Los rótulos «fijos» (números de los ejes, nombres de los ejes,
       leyenda) reservan su caja; los «flotantes» (rectas, curvas,
       puntos, regiones) se dibujan al final y, si chocan con una caja
       ya ocupada, se desplazan verticalmente unos píxeles hasta
       encontrar hueco. Así ningún texto queda ilegible.
       --------------------------------------------------------------- */
    var cajasFijas = [], etqsFlot = [];
    function reserva(x, y, s, size, anchor) {
      cajasFijas.push(cajaTexto(x, y, s, size, anchor));
    }
    function rotulo(x, y, s, op) {
      etqsFlot.push({ x: x, y: y, s: s, o: op || {} });
    }
    function pintaRotulos() {
      var puestas = cajasFijas.slice(), salida = '';
      etqsFlot.forEach(function (e) {
        var size = e.o.size || 17, anchor = e.o.anchor || 'middle';
        var salto = Math.max(12, Math.round(size * 1.2));
        var ancho = cajaTexto(0, 0, e.s, size, 'middle').x1;
        var lado = Math.round(ancho + 10);
        var k, j2, d, dx2, xx, yy, caja, elegida = null, i2, libre;
        /* primero se prueba a subir o bajar; si no cabe, también a los
           lados, y siempre dentro del rectángulo de la figura */
        var desplazamientos = [0, -lado, lado];
        for (j2 = 0; j2 < desplazamientos.length && !elegida; j2++) {
          dx2 = desplazamientos[j2];
          for (k = 0; k < 13; k++) {
            d = (k === 0) ? 0 : (k % 2 ? 1 : -1) * Math.ceil(k / 2) * salto;
            yy = e.y + d; xx = e.x + dx2;
            if (yy - size < mT || yy > H - mB) continue;
            caja = cajaTexto(xx, yy, e.s, size, anchor);
            if (caja.x0 < mL - 8 || caja.x1 > W - mR + 8) continue;
            libre = true;
            for (i2 = 0; i2 < puestas.length; i2++) {
              if (chocanCajas(caja, puestas[i2])) { libre = false; break; }
            }
            if (libre) { elegida = { x: xx, y: yy, caja: caja }; break; }
          }
        }
        if (!elegida) elegida = { x: e.x, y: e.y, caja: cajaTexto(e.x, e.y, e.s, size, anchor) };
        puestas.push(elegida.caja);
        salida += tHalo(r1(elegida.x), r1(elegida.y), e.s, e.o);
      });
      return salida;
    }

    /* La leyenda se sitúa antes de dibujar nada: así su caja queda
       reservada y ni las marcas de los ejes ni los rótulos se le
       meten debajo. Se pinta después, en su sitio de siempre. */
    var leg = (o.leyenda || []).map(function (it) {
      if (Array.isArray(it)) return { color: it[0], texto: textoPlano(it.texto === undefined ? it[1] : it.texto), dash: it.dash };
      return { color: it.color, texto: textoPlano(it.texto), dash: it.dash };
    });
    var cajaLeyenda = null;
    if (leg.length) {
      var lw = 0;
      leg.forEach(function (it) { lw = Math.max(lw, String(it.texto).length); });
      var bw = Math.min(IW - 20, 52 + lw * 9), bh = 12 + leg.length * 24;
      cajaLeyenda = { x0: W - mR - bw - 12, y0: mT + 12, x1: W - mR - 12, y1: mT + 12 + bh, w: bw, h: bh };
      cajasFijas.push(cajaLeyenda);
    }

    /* fondo */
    b += S.rect(mL, mT, IW, IH, '#ffffff', '#d6e0ea', { r: 6, sw: 1.4 });

    /* rejilla clara */
    var v, xt = [], yt = [];
    if (o.rejilla !== false) {
      for (v = Math.ceil(xmin / px2) * px2; v <= xmax + 1e-9; v += px2) {
        xt.push(v);
        b += S.line(r1(X(v)), mT, r1(X(v)), H - mB, COL.guia, Math.abs(v) < 1e-9 ? 1.4 : 1);
      }
      for (v = Math.ceil(ymin / py2) * py2; v <= ymax + 1e-9; v += py2) {
        yt.push(v);
        b += S.line(mL, r1(Y(v)), W - mR, r1(Y(v)), COL.guia, Math.abs(v) < 1e-9 ? 1.4 : 1);
      }
    } else {
      for (v = Math.ceil(xmin / px2) * px2; v <= xmax + 1e-9; v += px2) xt.push(v);
      for (v = Math.ceil(ymin / py2) * py2; v <= ymax + 1e-9; v += py2) yt.push(v);
    }

    /* regiones sombreadas (debajo de las rectas) */
    regiones.forEach(function (g) {
      var poli = [[xmin, ymin], [xmax, ymin], [xmax, ymax], [xmin, ymax]];
      g.inecs.forEach(function (q) {
        var C = canon(q);
        poli = clipPoly(poli, numF(C.a), numF(C.b), numF(C.c));
      });
      if (poli.length < 3) return;
      var pts = poli.map(function (p) { return [r1(X(p[0])), r1(Y(p[1]))]; });
      b += '<polygon points="' + pts.map(function (p) { return p[0] + ',' + p[1]; }).join(' ') +
        '" fill="' + g.color + '" fill-opacity="' + g.alfa + '" stroke="' + (g.borde || g.color) +
        '" stroke-width="' + (g.borde === 'none' ? 0 : 2) + '" stroke-opacity="0.55"/>';
      if (g.etiqueta) {
        var gx = 0, gy = 0;
        poli.forEach(function (p) { gx += p[0]; gy += p[1]; });
        rotulo(r1(X(gx / poli.length)), r1(Y(gy / poli.length)) + 6, g.etiqueta,
          { size: 18, fill: g.color, anchor: 'middle' });
      }
    });

    /* ejes con flechas y numeración */
    if (o.ejes !== false) {
      var ejeY = (ymin <= 0 && ymax >= 0) ? Y(0) : (ymin > 0 ? H - mB : mT);
      var ejeX = (xmin <= 0 && xmax >= 0) ? X(0) : (xmin > 0 ? mL : W - mR);
      b += S.line(mL, r1(ejeY), W - mR - 6, r1(ejeY), COL.eje, 2.6);
      b += S.poly([[W - mR + 6, r1(ejeY)], [W - mR - 10, r1(ejeY) - 7], [W - mR - 10, r1(ejeY) + 7]], COL.eje, COL.eje);
      b += S.line(r1(ejeX), H - mB, r1(ejeX), mT + 6, COL.eje, 2.6);
      b += S.poly([[r1(ejeX), mT - 6], [r1(ejeX) - 7, mT + 10], [r1(ejeX) + 7, mT + 10]], COL.eje, COL.eje);
      /* Nombres de los ejes. Reservan sitio: la marca numérica que
         caiga dentro de su caja no se numera, para que no se lea
         «y7» ni «x6» pegados. */
      var etqX = { x: W - mR + 2, y: r1(ejeY) + 26, size: 19, anchor: 'end' };
      var etqY = { x: r1(ejeX) - 18, y: mT + 4, size: 19, anchor: 'end' };
      b += tHalo(etqX.x, etqX.y, 'x', { size: 19, fill: COL.eje, style: 'italic', anchor: 'end' });
      b += tHalo(etqY.x, etqY.y, 'y', { size: 19, fill: COL.eje, style: 'italic', anchor: 'end' });
      var cajaX = cajaTexto(etqX.x, etqX.y, 'x', etqX.size, 'end');
      var cajaY = cajaTexto(etqY.x, etqY.y, 'y', etqY.size, 'end');
      /* margen de respeto alrededor del nombre del eje */
      function holgura(c, m) {
        return { x0: c.x0 - m, x1: c.x1 + m, y0: c.y0 - m, y1: c.y1 + m };
      }
      cajasFijas.push(holgura(cajaX, 8), holgura(cajaY, 8));
      /* Una marca numérica solo se escribe si su caja está libre: si
         cae sobre el nombre del eje, sobre el 0, sobre otra marca o
         bajo la leyenda, se omite el número (la rayita sí se dibuja). */
      function libreFijo(c) {
        for (var q = 0; q < cajasFijas.length; q++) if (chocanCajas(c, cajasFijas[q])) return false;
        return true;
      }
      if (xmin <= 0 && xmax >= 0 && ymin <= 0 && ymax >= 0) {
        var c0 = cajaTexto(r1(X(0)) - 12, r1(Y(0)) + 26, '0', 16, 'end');
        if (libreFijo(c0)) {
          b += tHalo(r1(X(0)) - 12, r1(Y(0)) + 26, '0', { size: 16, fill: COL.eje, anchor: 'end' });
          cajasFijas.push(c0);
        }
      }
      xt.forEach(function (t) {
        if (Math.abs(t) < 1e-9) return;
        b += S.line(r1(X(t)), r1(ejeY) - 6, r1(X(t)), r1(ejeY) + 6, COL.eje, 1.8);
        var s = S.etq(t, 2), cx = r1(X(t)), cy = r1(ejeY) + 26;
        var c = cajaTexto(cx, cy, s, 16, 'middle');
        if (!libreFijo(c)) return;
        b += tHalo(cx, cy, s, { size: 16, fill: COL.eje });
        cajasFijas.push(c);
      });
      yt.forEach(function (t) {
        if (Math.abs(t) < 1e-9) return;
        b += S.line(r1(ejeX) - 6, r1(Y(t)), r1(ejeX) + 6, r1(Y(t)), COL.eje, 1.8);
        var s = S.etq(t, 2), cx = r1(ejeX) - 12, cy = r1(Y(t)) + 6;
        var c = cajaTexto(cx, cy, s, 16, 'end');
        if (!libreFijo(c)) return;
        b += tHalo(cx, cy, s, { size: 16, fill: COL.eje, anchor: 'end' });
        cajasFijas.push(c);
      });
    }

    /* curvas (cónicas) */
    curvas.forEach(function (c) {
      b += c.curva.dibuja({ win: win, X: X, Y: Y, color: c.color, ancho: c.ancho, dash: c.dash });
      if (c.etiqueta) {
        var pt = c.curva.puntoEtiqueta(win);
        if (pt) rotulo(r1(X(pt[0])), r1(Y(pt[1])) - 12, c.etiqueta, { size: 17, fill: c.color });
      }
    });

    /* rectas */
    rectas.forEach(function (R) {
      var seg = clipRecta(R, win);
      if (!seg) return;
      b += S.line(r1(X(seg[0][0])), r1(Y(seg[0][1])), r1(X(seg[1][0])), r1(Y(seg[1][1])),
        R.color, R.ancho, R.dash);
      if (R.etiqueta) {
        var t = R.pos;
        var lx = seg[0][0] + t * (seg[1][0] - seg[0][0]);
        var ly = seg[0][1] + t * (seg[1][1] - seg[0][1]);
        var qx = X(lx), qy = Y(ly);
        var dx = X(seg[1][0]) - X(seg[0][0]), dy = Y(seg[1][1]) - Y(seg[0][1]);
        var nn = Math.sqrt(dx * dx + dy * dy) || 1;
        var ox = -dy / nn * 16, oy = dx / nn * 16;
        if (qy + oy < mT + 16) oy = -oy;
        if (qy + oy > H - mB - 8) oy = -Math.abs(oy);
        rotulo(r1(Math.max(mL + 26, Math.min(W - mR - 26, qx + ox))), r1(qy + oy),
          R.etiqueta, { size: 17, fill: R.color });
      }
    });

    /* segmentos */
    segmentos.forEach(function (s) {
      var seg = clipSeg(s.x1, s.y1, s.x2, s.y2, win);
      if (!seg) return;
      b += S.line(r1(X(seg[0][0])), r1(Y(seg[0][1])), r1(X(seg[1][0])), r1(Y(seg[1][1])),
        s.color, s.ancho, s.dash);
    });

    /* puntos */
    puntos.forEach(function (p) {
      if (!isFinite(p.x) || !isFinite(p.y)) return;
      if (p.x < xmin || p.x > xmax || p.y < ymin || p.y > ymax) return;
      if (p.hueco) b += S.circle(r1(X(p.x)), r1(Y(p.y)), p.r, '#ffffff', p.color, 3);
      else b += S.circle(r1(X(p.x)), r1(Y(p.y)), p.r, p.color, '#ffffff', 2.2);
      /* el propio punto también ocupa sitio: ningún rótulo debe caer encima */
      cajasFijas.push({
        x0: X(p.x) - p.r - 3, x1: X(p.x) + p.r + 3,
        y0: Y(p.y) - p.r - 3, y1: Y(p.y) + p.r + 3
      });
      if (p.etiqueta) {
        rotulo(r1(X(p.x) + p.dx), r1(Y(p.y) + p.dy), p.etiqueta,
          { size: 17, fill: p.color, anchor: p.anchor });
      }
    });

    /* leyenda dentro del SVG, para que la figura sea autosuficiente */
    if (cajaLeyenda) {
      var bx = cajaLeyenda.x0, by = cajaLeyenda.y0;
      b += S.rect(bx, by, cajaLeyenda.w, cajaLeyenda.h, 'rgba(255,255,255,.92)', '#d6e0ea', { r: 8, sw: 1.2 });
      leg.forEach(function (it, k) {
        var yy = by + 18 + k * 24;
        b += S.line(bx + 12, yy, bx + 42, yy, it.color || COL.azul, 3.4, it.dash);
        b += S.txt(bx + 50, yy + 6, it.texto, { size: 15, weight: '600', anchor: 'start', fill: COL.texto });
      });
    }

    /* todos los rótulos flotantes, ya separados entre sí */
    b += pintaRotulos();

    if (o.titulo) {
      b = S.txt(W / 2, 30, S.esc(o.titulo), { size: 20, weight: '700', fill: COL.azulOsc }) + b;
    }

    var label = o.label || 'Representació en el pla cartesià';
    if (o.wrap === false) {
      return '<svg role="img" aria-label="' + S.esc(label) + '" viewBox="0 0 ' + W + ' ' + H +
        '" preserveAspectRatio="xMidYMid meet"><title>' + S.esc(label) + '</title>' + b + '</svg>';
    }
    return S.svgWrap(b, W, H, label, o.cap);
  }

  /* ==================================================================
     6 · lectura y construcción de matrices
     ================================================================== */
  var AYUDA_MAT = 'Escriu cada fila en una línia o separada per «;», i els elements ' +
    'amb espais: <code>1 2 3; 4 5 6</code>. S\'admeten sencers (3), negatius (-2), ' +
    'decimals amb coma o amb punt (0,5) i fraccions (3/4).';
  var AYUDA_TXT = 'Escriu cada fila en una línia o separada per «;», i els elements amb ' +
    'espais: 1 2 3; 4 5 6. S\'admeten sencers (3), negatius (-2), decimals amb coma ' +
    'o amb punt (0,5) i fraccions (3/4).';

  /* Acepta Mat, array de arrays o texto y devuelve siempre una Mat. */
  function mat(A, nombre) {
    nombre = nombre || 'la matriu';
    if (A instanceof Mat) return A;
    if (A && A.a && A.f !== undefined) return new Mat(A.a);
    if (typeof A === 'string') return parseMat(A);
    if (A && A.length) return new Mat(A);
    throw Error('Falta ' + nombre + '. ' + AYUDA_TXT);
  }
  function exigeCuadrada(A, para) {
    A = mat(A);
    if (A.f !== A.c) {
      throw Error('Aquesta operació (' + (para || 'la que has demanat') + ') només té sentit en ' +
        'matrius quadrades, i aquesta és de ' + A.f + '×' + A.c + '. Una matriu quadrada té el ' +
        'mateix nombre de files que de columnes: per exemple 1 2; 3 4.');
    }
    return A;
  }

  /* Corta el texto en filas y cada fila en elementos.
     Separadores de fila: «;» o salto de línea.
     Separadores de columna: espacios, tabuladores o comas.
     La coma también puede ser la coma decimal: si la fila usa espacios para
     separar los elementos, «0,5» se lee como el decimal 0,5; si la fila no
     tiene espacios («1,2,3»), la coma separa columnas. */
  function troceaFilas(txt, ejemplo) {
    var bruto = String(txt === undefined || txt === null ? '' : txt)
      .replace(/[−–—]/g, '-')
      .replace(/[\[\]\{\}\(\)]/g, ' ')
      .replace(/\|/g, ' ')
      .trim();
    if (bruto === '') {
      throw Error('No has escrit cap matriu. ' + (ejemplo || AYUDA_TXT));
    }
    var lineas = bruto.split(/[;\n\r]+/);
    var filas = [], i;
    for (i = 0; i < lineas.length; i++) {
      var l = lineas[i].trim();
      if (l === '') continue;
      var conEspacios = /[ \t]/.test(l);
      if (conEspacios) l = l.replace(/(\d)\s*,\s*(\d)/g, '$1.$2');
      var trozos = l.split(conEspacios ? /[\s,]+/ : /,+/);
      trozos = trozos.filter(function (t) { return t !== ''; });
      if (!trozos.length) continue;
      filas.push(trozos);
    }
    if (!filas.length) {
      throw Error('No s\'ha trobat cap fila amb números. ' + (ejemplo || AYUDA_TXT));
    }
    return filas;
  }
  function exigeRectangular(filas) {
    var c = filas[0].length, i;
    for (i = 1; i < filas.length; i++) {
      if (filas[i].length !== c) {
        throw Error('Totes les files tenen el mateix nombre d\'elements: la fila 1 té ' +
          c + ' i la fila ' + (i + 1) + ' té ' + filas[i].length + '. ' +
          'Si en una posició no hi ha res, escriu un 0. ' + AYUDA_TXT);
      }
    }
    return c;
  }

  /* "1 2 3; 4 5 6"  ->  Mat 2x3 con entradas exactas */
  function parseMat(txt) {
    var filas = troceaFilas(txt);
    exigeRectangular(filas);
    var a = [], i, j;
    for (i = 0; i < filas.length; i++) {
      var fila = [];
      for (j = 0; j < filas[i].length; j++) {
        var t = filas[i][j].replace(/^\+/, '');
        try {
          fila.push(numTxtAFrac(t));
        } catch (e) {
          throw Error('No entenc l\'element «' + filas[i][j] + '» (fila ' + (i + 1) +
            ', columna ' + (j + 1) + '). ' + AYUDA_TXT);
        }
      }
      a.push(fila);
    }
    return new Mat(a);
  }

  /* Matriz definida por una fórmula en i y j (índices desde 1).
     Ejemplos: "i+j", "i*j", "i-j", "(-1)^(i+j)", "2i-j", "i^2-j". */
  function evaluaFormula(expr, vi, vj) {
    var s = String(expr === undefined || expr === null ? '' : expr).toLowerCase();
    s = s.replace(/\s+/g, '').replace(/[·×]/g, '*').replace(/[−–—]/g, '-');
    s = s.replace(/[\[\{]/g, '(').replace(/[\]\}]/g, ')').replace(/(\d),(\d)/g, '$1.$2');
    if (s === '') {
      throw Error('Escriu la fórmula de l\'element general en funció d\'i i j. ' +
        'Exemples: i+j, i*j, i-j, 2i-j, (-1)^(i+j).');
    }
    if (!/^[0-9ij\+\-\*\^\(\)\.\/]*$/.test(s)) {
      var malo = s.split('').filter(function (c) { return !/[0-9ij\+\-\*\^\(\)\.\/]/.test(c); })[0];
      throw Error('A la fórmula no pot aparèixer «' + malo + '». Usa només les lletres i i j, ' +
        'números i els signes + - * / ^ ( ). Exemples: i+j, i*j, 2i-j, (-1)^(i+j).');
    }
    var p = 0;
    function fin() { return p >= s.length; }
    function ver() { return s.charAt(p); }
    function come(c) { if (ver() === c) { p++; return true; } return false; }

    function expresion() {
      var signo = come('-') ? -1 : (come('+') ? 1 : 1);
      var acc = termino();
      if (signo < 0) acc = acc.opuesto();
      for (;;) {
        if (come('+')) acc = acc.mas(termino());
        else if (come('-')) acc = acc.menos(termino());
        else break;
      }
      return acc;
    }
    function termino() {
      var acc = factor();
      for (;;) {
        if (come('*')) acc = acc.por(factor());
        else if (come('/')) {
          var d = factor();
          if (cero(d)) throw Error('La fórmula intenta dividir entre 0 en la posició i=' + vi + ', j=' + vj + '.');
          acc = acc.entre(d);
        } else if (/[0-9ij\(]/.test(ver())) acc = acc.por(factor());   /* producto implícito: 2i */
        else break;
      }
      return acc;
    }
    function factor() {
      var b = base();
      if (come('^')) {
        var e = base();
        if (!e.esEntero()) {
          throw Error('L\'exponent d\'una potència ha de ser un nombre enter. Escriu per exemple (-1)^(i+j).');
        }
        var n = Number(e.n), r = F1(), t;
        if (n < 0) {
          if (cero(b)) throw Error('No es pot elevar 0 a un exponent negatiu.');
          for (t = 0; t < -n; t++) r = r.entre(b);
        } else {
          for (t = 0; t < n; t++) r = r.por(b);
        }
        return r;
      }
      return b;
    }
    function base() {
      if (come('(')) {
        var v = expresion();
        if (!come(')')) throw Error('Falta un parèntesi de tancament a la fórmula «' + expr + '».');
        return v;
      }
      if (come('-')) return base().opuesto();
      if (come('+')) return base();
      if (come('i')) return new Frac(vi);
      if (come('j')) return new Frac(vj);
      var k = p;
      while (!fin() && /[0-9.]/.test(ver())) p++;
      var t2 = s.slice(k, p);
      if (t2 === '') {
        throw Error('No entenc la fórmula «' + expr + '» prop de la posició ' + (p + 1) +
          '. Exemples correctes: i+j, i*j, 2i-j, (-1)^(i+j).');
      }
      return numTxtAFrac(t2);
    }
    var res = expresion();
    if (!fin()) {
      throw Error('Sobra alguna cosa al final de la fórmula «' + expr + '». Exemples correctes: ' +
        'i+j, i*j, 2i-j, (-1)^(i+j).');
    }
    return res;
  }
  function matPorFormula(f, c, expr) {
    f = orden(f, 'el nombre de files');
    c = orden(c, 'el nombre de columnes');
    var a = [], i, j;
    for (i = 1; i <= f; i++) {
      var fila = [];
      for (j = 1; j <= c; j++) fila.push(evaluaFormula(expr, i, j));
      a.push(fila);
    }
    return new Mat(a);
  }
  function orden(n, nombre) {
    var v = Number(n);
    if (!isFinite(v) || v !== Math.round(v) || v < 1 || v > 12) {
      throw Error((nombre || 'L\'ordre') + ' ha de ser un nombre enter entre 1 i 12 (has escrit «' + n + '»).');
    }
    return v;
  }

  /* Matrices de referencia --------------------------------------------- */
  function matNula(f, c) {
    f = orden(f, 'el nombre de files');
    c = orden(c === undefined ? f : c, 'el nombre de columnes');
    var a = [], i, j;
    for (i = 0; i < f; i++) { a.push([]); for (j = 0; j < c; j++) a[i].push(F0()); }
    return new Mat(a);
  }
  function matIdentidad(n) { return matIdent(orden(n, 'l\'ordre de la identitat')); }
  function matDiagonal(lista) {
    if (!lista || !lista.length) {
      throw Error('Per a construir una matriu diagonal cal la llista dels elements de ' +
        'la diagonal, per exemple S.matDiagonal([2, -1, 5]).');
    }
    var n = lista.length, a = [], i, j;
    for (i = 0; i < n; i++) {
      a.push([]);
      for (j = 0; j < n; j++) a[i].push(i === j ? F(lista[i]) : F0());
    }
    return new Mat(a);
  }
  function matEscalarMat(n, k) {
    n = orden(n, 'l\'ordre de la matriu escalar');
    var f = F(k === undefined ? 1 : k), a = [], i, j;
    for (i = 0; i < n; i++) {
      a.push([]);
      for (j = 0; j < n; j++) a[i].push(i === j ? new Frac(f.n, f.d) : F0());
    }
    return new Mat(a);
  }

  /* Matriz aleatoria del tipo pedido ---------------------------------- */
  function azar(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function matAleatoria(f, c, opts) {
    opts = opts || {};
    f = orden(f, 'el nombre de files');
    c = orden(c === undefined ? f : c, 'el nombre de columnes');
    var min = opts.min === undefined ? -5 : Math.round(Number(opts.min));
    var max = opts.max === undefined ? 5 : Math.round(Number(opts.max));
    if (max < min) { var t = min; min = max; max = t; }
    var entera = opts.entera === undefined ? true : !!opts.entera;
    var tipo = opts.tipo || 'cualquiera';
    var CUAD = ['simetrica', 'antisimetrica', 'triangular', 'diagonal', 'regular', 'singular', 'escalar', 'identidad'];
    if (CUAD.indexOf(tipo) >= 0 && f !== c) {
      throw Error('Una matriu de tipus «' + tipo + '» és quadrada: demana el mateix nombre de files ' +
        'i de columnes (has demanat ' + f + '×' + c + ').');
    }
    function num() {
      var v = azar(min, max);
      if (entera) return new Frac(v);
      var d = azar(1, 4);
      return new Frac(v, d);
    }
    function numNoNulo() {
      var v = num(), intentos = 0;
      while (cero(v) && intentos++ < 20) v = num();
      if (cero(v)) v = F1();
      return v;
    }
    var a = [], i, j;
    for (i = 0; i < f; i++) { a.push([]); for (j = 0; j < c; j++) a[i].push(F0()); }

    if (tipo === 'cualquiera') {
      for (i = 0; i < f; i++) for (j = 0; j < c; j++) a[i][j] = num();
    } else if (tipo === 'simetrica') {
      for (i = 0; i < f; i++) for (j = i; j < c; j++) { a[i][j] = num(); a[j][i] = a[i][j]; }
    } else if (tipo === 'antisimetrica') {
      for (i = 0; i < f; i++) for (j = i + 1; j < c; j++) { a[i][j] = num(); a[j][i] = a[i][j].opuesto(); }
    } else if (tipo === 'triangular') {
      for (i = 0; i < f; i++) for (j = i; j < c; j++) a[i][j] = (i === j ? numNoNulo() : num());
    } else if (tipo === 'diagonal') {
      for (i = 0; i < f; i++) a[i][i] = numNoNulo();
    } else if (tipo === 'escalar') {
      var k0 = numNoNulo();
      for (i = 0; i < f; i++) a[i][i] = k0;
    } else if (tipo === 'identidad') {
      for (i = 0; i < f; i++) a[i][i] = F1();
    } else if (tipo === 'regular') {
      var intentos = 0, M0;
      do {
        for (i = 0; i < f; i++) for (j = 0; j < c; j++) a[i][j] = num();
        M0 = new Mat(a);
        intentos++;
      } while (cero(det(M0)) && intentos < 200);
      if (cero(det(M0))) return matIdent(f);
      return M0;
    } else if (tipo === 'singular') {
      for (i = 0; i < f - 1; i++) for (j = 0; j < c; j++) a[i][j] = num();
      var l1 = new Frac(azar(1, 3)), l2 = new Frac(azar(-2, 2));
      for (j = 0; j < c; j++) {
        a[f - 1][j] = a[0][j].por(l1).mas((f > 2 ? a[1][j] : F0()).por(l2));
      }
      var MS = new Mat(a);
      if (!cero(det(MS))) {                    /* por si acaso: fila repetida */
        for (j = 0; j < c; j++) a[f - 1][j] = a[0][j];
        MS = new Mat(a);
      }
      return MS;
    } else {
      throw Error('No conec el tipus de matriu «' + tipo + '». Els tipus vàlids són: ' +
        'qualsevol, simetrica, antisimetrica, triangular, diagonal, escalar, identitat, regular i singular.');
    }
    return new Mat(a);
  }

  /* Dimensión, texto, igualdad ---------------------------------------- */
  function dimTex(A) { A = mat(A); return A.f + ' \\times ' + A.c; }
  function dimTxt(A) { A = mat(A); return A.f + '×' + A.c; }
  function matTxt(A) {
    A = mat(A);
    return A.a.map(function (fila) {
      return fila.map(function (x) { return x.txt(); }).join(' ');
    }).join('; ');
  }
  function matIgual(A, B) {
    A = mat(A, 'la primera matriu'); B = mat(B, 'la segona matriu');
    return A.igual(B);
  }
  function difIguales(A, B) {
    A = mat(A, 'la primera matriu'); B = mat(B, 'la segona matriu');
    if (A.f !== B.f || A.c !== B.c) {
      throw Error('Per comparar l\'element a element, les dues matrius han de tenir la mateixa ' +
        'dimensió: la primera és ' + dimTxt(A) + ' i la segona ' + dimTxt(B) + '. ' +
        'Dues matrius de dimensions diferents mai no són iguals.');
    }
    var d = [], i, j;
    for (i = 0; i < A.f; i++) {
      for (j = 0; j < A.c; j++) if (!igualF(A.a[i][j], B.a[i][j])) d.push([i, j]);
    }
    return d;
  }

  /* ==================================================================
     7 · clasificación de matrices
     ================================================================== */
  function esNula(A) { return mat(A).esNula(); }
  function esCuadrada(A) { A = mat(A); return A.f === A.c; }
  function esTriangularSup(A) {
    A = mat(A);
    if (A.f !== A.c) return false;
    var i, j;
    for (i = 1; i < A.f; i++) for (j = 0; j < i; j++) if (!cero(A.a[i][j])) return false;
    return true;
  }
  function esTriangularInf(A) {
    A = mat(A);
    if (A.f !== A.c) return false;
    var i, j;
    for (i = 0; i < A.f; i++) for (j = i + 1; j < A.c; j++) if (!cero(A.a[i][j])) return false;
    return true;
  }
  function esDiagonal(A) { return esTriangularSup(A) && esTriangularInf(A); }
  function esEscalar(A) {
    A = mat(A);
    if (!esDiagonal(A)) return false;
    var i;
    for (i = 1; i < A.f; i++) if (!igualF(A.a[i][i], A.a[0][0])) return false;
    return true;
  }
  function esIdentidad(A) {
    A = mat(A);
    return esDiagonal(A) && (function () {
      var i;
      for (i = 0; i < A.f; i++) if (!igualF(A.a[i][i], F1())) return false;
      return true;
    })();
  }
  function falloSimetria(A, signo) {              /* signo = 1 simétrica, -1 antisimétrica */
    A = mat(A);
    if (A.f !== A.c) return { fuera: true };
    var i, j;
    for (i = 0; i < A.f; i++) {
      for (j = i; j < A.c; j++) {
        var esperado = signo > 0 ? A.a[j][i] : A.a[j][i].opuesto();
        if (!igualF(A.a[i][j], esperado)) return { i: i, j: j };
      }
    }
    return null;
  }
  function esSimetrica(A) { return falloSimetria(A, 1) === null; }
  function esAntisimetrica(A) { return falloSimetria(A, -1) === null; }
  function esRegular(A) {
    A = mat(A);
    if (A.f !== A.c) return false;
    return !cero(det(A));
  }
  function traza(A) {
    A = exigeCuadrada(A, 'la traça');
    var s = F0(), i;
    for (i = 0; i < A.f; i++) s = s.mas(A.a[i][i]);
    return s;
  }
  function diagPrincipal(A) {
    A = mat(A);
    var n = Math.min(A.f, A.c), d = [], i;
    for (i = 0; i < n; i++) d.push(A.a[i][i]);
    return d;
  }
  function diagSecundaria(A) {
    A = mat(A);
    var n = Math.min(A.f, A.c), d = [], i;
    for (i = 0; i < n; i++) d.push(A.a[i][A.c - 1 - i]);
    return d;
  }
  function elemTex(A, i, j) {
    return 'a_{' + (i + 1) + (j + 1) + '} = ' + fTex(A.a[i][j]);
  }

  /* Ficha completa de una matriz: booleanos, etiquetas y explicaciones. */
  function clasifica(A) {
    A = mat(A);
    var f = A.f, c = A.c, cuad = f === c;
    var r = {};
    r.f = f; r.c = c;
    r.cuadrada = cuad;
    r.orden = cuad ? f : null;
    r.fila = f === 1;
    r.columna = c === 1;
    r.rectangular = !cuad;
    r.nula = A.esNula();
    r.triangularSup = esTriangularSup(A);
    r.triangularInf = esTriangularInf(A);
    r.diagonal = esDiagonal(A);
    r.escalar = esEscalar(A);
    r.identidad = esIdentidad(A);
    r.simetrica = esSimetrica(A);
    r.antisimetrica = esAntisimetrica(A);
    r.traspuestaIgual = r.simetrica;
    r.rango = rango(A);
    r.regular = cuad && r.rango === f;
    r.singular = cuad && !r.regular;
    r.det = cuad ? det(A) : null;
    r.traza = cuad ? traza(A) : null;

    var n = [];
    if (r.fila) n.push('matriu fila');
    if (r.columna && !(f === 1 && c === 1)) n.push('matriu columna');
    if (r.rectangular) n.push('rectangular');
    if (cuad) n.push('quadrada d\'ordre ' + f);
    if (r.nula) n.push('matriu nul·la');
    if (r.triangularSup && !r.diagonal) n.push('triangular superior');
    if (r.triangularInf && !r.diagonal) n.push('triangular inferior');
    if (r.diagonal && !r.escalar) n.push('diagonal');
    if (r.escalar && !r.identidad) n.push('escalar');
    if (r.identidad) n.push('matriu identitat');
    if (r.simetrica && !r.nula) n.push('simètrica');
    if (r.antisimetrica && !r.nula) n.push('antisimètrica');
    if (r.regular) n.push('regular (té inversa)');
    if (r.singular) n.push('singular (no té inversa)');
    r.nombres = n;

    /* --- explicaciones: por qué sí y por qué no --- */
    var z = {};
    z.dimension = 'La matriu té ' + f + (f === 1 ? ' fila' : ' files') + ' i ' + c +
      (c === 1 ? ' columna' : ' columnes') + ', per tant és de dimensió $' + dimTex(A) +
      '$ i té $' + f + '\\cdot' + c + ' = ' + (f * c) + '$ elements.';
    z.cuadrada = cuad
      ? 'Sí: té tantes files com columnes ($' + f + ' = ' + c + '$), així que és quadrada d\'ordre $' + f + '$.'
      : 'No: té ' + f + ' files i ' + c + ' columnes, i $' + f + ' \\ne ' + c + '$.';
    z.fila = r.fila ? 'Sí: només té una fila, és una matriu de fila $1 \\times ' + c + '$.'
      : 'No: té ' + f + ' files, i una matriu fila té exactament una.';
    z.columna = r.columna ? 'Sí: només té una columna, és una matriu columna $' + f + ' \\times 1$.'
      : 'No: té ' + c + ' columnes, i una matriu columna té exactament una.';
    z.rectangular = r.rectangular ? 'Sí: el nombre de files i el de columnes no coincideixen.'
      : 'No: en ser quadrada no se l\'anomena rectangular (encara que tot rectangle amb costats iguals sigui un quadrat, aquí es reserven els noms).';
    z.nula = r.nula ? 'Sí: tots els seus elements valen $0$.'
      : (function () {
        var i, j;
        for (i = 0; i < f; i++) for (j = 0; j < c; j++) if (!cero(A.a[i][j])) {
          return 'No: hi ha elements diferents de zero, per exemple $' + elemTex(A, i, j) + '$.';
        }
        return 'No.';
      })();
    if (!cuad) {
      z.triangularSup = 'No té sentit: els triangles superior i inferior es defineixen respecte de la diagonal principal, i per això la matriu ha de ser quadrada.';
      z.triangularInf = z.triangularSup;
      z.diagonal = 'No: una matriu diagonal és quadrada, i aquesta és de $' + dimTex(A) + '$.';
      z.escalar = 'No: una matriu escalar és diagonal, i per tant quadrada.';
      z.identidad = 'No: la identitat $I_n$ és quadrada, i aquesta és de $' + dimTex(A) + '$.';
      z.simetrica = 'No: per a comparar $a_{ij}$ amb $a_{ji}$ la matriu ha de ser quadrada. Aquí $A^t$ és de $' + A.c + ' \\times ' + A.f + '$, diferent de $A$.';
      z.antisimetrica = z.simetrica;
      z.traspuestaIgual = z.simetrica;
      z.regular = 'No procedeix: només les matrius quadrades poden tenir inversa.';
      z.singular = z.regular;
      z.traza = 'No procedeix: la traça és la suma de la diagonal principal d\'una matriu quadrada.';
    } else {
      z.triangularSup = r.triangularSup
        ? 'Sí: tots els elements sota la diagonal principal són $0$.'
        : (function () {
          var i, j;
          for (i = 1; i < f; i++) for (j = 0; j < i; j++) if (!cero(A.a[i][j])) {
            return 'No: per sota de la diagonal apareix $' + elemTex(A, i, j) + ' \\ne 0$.';
          }
          return 'No.';
        })();
      z.triangularInf = r.triangularInf
        ? 'Sí: tots els elements per sobre de la diagonal principal són $0$.'
        : (function () {
          var i, j;
          for (i = 0; i < f; i++) for (j = i + 1; j < c; j++) if (!cero(A.a[i][j])) {
            return 'No: per sobre de la diagonal apareix $' + elemTex(A, i, j) + ' \\ne 0$.';
          }
          return 'No.';
        })();
      z.diagonal = r.diagonal
        ? 'Sí: és alhora triangular superior i inferior, és a dir, tot el que no està en la diagonal principal val $0$.'
        : 'No: per a ser diagonal s\'han d\'anul·lar tots els elements fora de la diagonal principal, i aquí no passa.';
      z.escalar = r.escalar
        ? 'Sí: és diagonal i tots els elements de la diagonal són iguals a $' + fTex(A.a[0][0]) + '$, és a dir, $A = ' + fTex(A.a[0][0]) + ' I_{' + f + '}$.'
        : (r.diagonal
          ? 'No: és diagonal, però els elements de la diagonal no són tots iguals ($' + fTex(A.a[0][0]) + '$ i $' + fTex(A.a[1][1]) + '$).'
          : 'No: una matriu escalar és diagonal amb tots els elements de la diagonal iguals.');
      z.identidad = r.identidad
        ? 'Sí: és diagonal i tots els elements de la diagonal valen $1$: és $I_{' + f + '}$.'
        : (r.escalar
          ? 'No: és escalar, però els elements de la diagonal valen $' + fTex(A.a[0][0]) + '$ i no $1$.'
          : 'No: la identitat té uns en la diagonal principal i zeros en tota la resta.');
      var fs = falloSimetria(A, 1);
      z.simetrica = r.simetrica
        ? 'Sí: $a_{ij} = a_{ji}$ en totes les posicions, és a dir, $A^t = A$.'
        : 'No: $a_{' + (fs.i + 1) + (fs.j + 1) + '} = ' + fTex(A.a[fs.i][fs.j]) + '$ però $a_{' +
          (fs.j + 1) + (fs.i + 1) + '} = ' + fTex(A.a[fs.j][fs.i]) + '$, i haurien de coincidir.';
      z.traspuestaIgual = z.simetrica;
      var fa = falloSimetria(A, -1);
      z.antisimetrica = r.antisimetrica
        ? 'Sí: $a_{ij} = -a_{ji}$ en totes les posicions (i per això la diagonal principal és de zeros): $A^t = -A$.'
        : (fa.i === fa.j
          ? 'No: en una matriu antisimètrica la diagonal és de zeros, i aquí $' + elemTex(A, fa.i, fa.i) + ' \\ne 0$.'
          : 'No: $a_{' + (fa.i + 1) + (fa.j + 1) + '} = ' + fTex(A.a[fa.i][fa.j]) + '$ i $a_{' +
            (fa.j + 1) + (fa.i + 1) + '} = ' + fTex(A.a[fa.j][fa.i]) + '$, però hauria de ser $a_{ij} = -a_{ji}$.');
      z.regular = r.regular
        ? 'Sí: $\\det(A) = ' + fTex(r.det) + ' \\ne 0$ i $\\operatorname{rg}(A) = ' + f + '$, l\'ordre de la matriu, així que existeix $A^{-1}$.'
        : 'No: $\\det(A) = 0$ i $\\operatorname{rg}(A) = ' + r.rango + ' < ' + f + '$, per tant no existeix $A^{-1}$.';
      z.singular = r.singular
        ? 'Sí: el seu determinant és $0$, de manera que no té inversa. Les seves files són linealment dependents.'
        : 'No: el seu determinant és $' + fTex(r.det) + ' \\ne 0$, per tant és regular i té inversa.';
      z.traza = 'La traça és la suma de la diagonal principal: $\\operatorname{tr}(A) = ' + fTex(r.traza) + '$.';
    }
    z.rango = 'El rang és $\\operatorname{rg}(A) = ' + r.rango + '$: és el nombre de files ' +
      'linealment independents, i sempre compleix $\\operatorname{rg}(A) \\le \\min(' + f + ',\\ ' + c + ') = ' +
      Math.min(f, c) + '$.';
    r.razones = z;
    return r;
  }

  /* ==================================================================
     8 · transposición y descomposición simétrica
     ================================================================== */
  function matTrans(A) { return matTraspuesta(mat(A)); }

  /* A = S + H con S simétrica y H antisimétrica (A cuadrada). */
  function descomponSim(A) {
    A = exigeCuadrada(A, 'la descomposició en part simètrica i part antisimètrica');
    var T = matTrans(A);
    var med = new Frac(1, 2);
    var S1 = matEscalar(matSuma(A, T), med);
    var H1 = matEscalar(matResta(A, T), med);
    var pasos = [
      { desc: 'Partim de la matriu $A$ i calculem la seva transposada $A^t$.',
        tex: 'A = ' + matTex(A) + ' \\qquad A^t = ' + matTex(T) },
      { desc: 'La <strong>part simètrica</strong> és la semisuma de $A$ i $A^t$.',
        tex: 'S = \\tfrac{1}{2}\\left(A + A^t\\right) = \\tfrac{1}{2}' + matTex(matSuma(A, T)) + ' = ' + matTex(S1) },
      { desc: 'La <strong>part antisimètrica</strong> és la semidiferència.',
        tex: 'H = \\tfrac{1}{2}\\left(A - A^t\\right) = \\tfrac{1}{2}' + matTex(matResta(A, T)) + ' = ' + matTex(H1) },
      { desc: 'En sumar-les es recupera $A$, perquè $\\tfrac{1}{2}(A+A^t) + \\tfrac{1}{2}(A-A^t) = A$.',
        tex: 'S + H = ' + matTex(matSuma(S1, H1)) + ' = A' }
    ];
    return {
      S: S1, H: H1, pasos: pasos, transpuesta: T,
      simetricaOk: esSimetrica(S1), antisimetricaOk: esAntisimetrica(H1),
      sumaOk: matIgual(matSuma(S1, H1), A)
    };
  }

  /* ==================================================================
     9 · operaciones: suma, resta, escalar, producto y potencias
     ================================================================== */
  function exigeMismaDim(A, B, op) {
    if (A.f !== B.f || A.c !== B.c) {
      throw Error('No es pot ' + (op || 'sumar') + ': la primera matriu és de ' + dimTxt(A) +
        ' i la segona de ' + dimTxt(B) + '. Per a ' + (op || 'sumar') + ' dues matrius fa falta ' +
        'que tinguin la mateixa dimensió, perquè s\'opera element a element. ' +
        'Escriu les dues amb ' + A.f + ' files i ' + A.c + ' columnes, per exemple ' +
        matTxt(A) + ' i una altra igual de gran.');
    }
  }
  function porElementos(A, B, fn) {
    var a = [], i, j;
    for (i = 0; i < A.f; i++) {
      a.push([]);
      for (j = 0; j < A.c; j++) a[i].push(fn(A.a[i][j], B.a[i][j]));
    }
    return new Mat(a);
  }
  function matSuma(A, B) {
    A = mat(A, 'la primera matriu'); B = mat(B, 'la segona matriu');
    exigeMismaDim(A, B, 'sumar');
    return porElementos(A, B, function (x, y) { return x.mas(y); });
  }
  function matResta(A, B) {
    A = mat(A, 'la primera matriu'); B = mat(B, 'la segona matriu');
    exigeMismaDim(A, B, 'restar');
    return porElementos(A, B, function (x, y) { return x.menos(y); });
  }
  function matEscalar(A, k) {
    A = mat(A);
    var f = F(k === undefined ? 1 : k), a = [], i, j;
    for (i = 0; i < A.f; i++) {
      a.push([]);
      for (j = 0; j < A.c; j++) a[i].push(A.a[i][j].por(f));
    }
    return new Mat(a);
  }
  function opuesta(A) { return matEscalar(A, new Frac(-1)); }
  function matCombina(al, A, be, B) {
    A = mat(A, 'la primera matriu'); B = mat(B, 'la segona matriu');
    exigeMismaDim(A, B, 'combinar linealment');
    return matSuma(matEscalar(A, F(al === undefined ? 1 : al)), matEscalar(B, F(be === undefined ? 1 : be)));
  }

  /* Vector fila o columna a partir de arrays, texto o matrices 1xn / nx1 */
  function vectorDe(v, nombre) {
    nombre = nombre || 'el vector';
    if (typeof v === 'string') v = parseMat(v);
    if (v && v.a && v.f !== undefined) {
      if (v.f === 1) return v.a[0].slice();
      if (v.c === 1) return v.col(0).slice();
      throw Error(nombre + ' ha de ser una matriu fila ($1 \\times n$) o una matriu columna ' +
        '($n \\times 1$), i la que has escrit és de ' + dimTxt(v) + '.');
    }
    if (v && v.length) return v.map(function (x) { return F(x); });
    throw Error('Falta ' + nombre + '. Escriu els elements separats per espais: 1 2 3.');
  }
  /* Producto de una fila por una columna: el ladrillo del producto de matrices */
  function filaPorColumna(fila, col) {
    var u = vectorDe(fila, 'la fila'), v = vectorDe(col, 'la columna');
    if (u.length !== v.length) {
      throw Error('La fila té ' + u.length + ' element' + (u.length === 1 ? '' : 's') +
        ' i la columna ' + v.length + ': no es poden aparellar. El producte d\'una matriu fila ' +
        '$1 \\times n$ per una matriu columna $n \\times 1$ exigeix el mateix número $n$ en les dues. ' +
        'Afegeix o treu elements fins a igualar les longituds.');
    }
    var pasos = [], total = F0(), i;
    for (i = 0; i < u.length; i++) {
      var pr = u[i].por(v[i]);
      pasos.push({ a: u[i], b: v[i], prod: pr, tex: prodTex([u[i], v[i]]) + ' = ' + fTex(pr) });
      total = total.mas(pr);
    }
    var sumandos = pasos.map(function (p) { return prodTex([p.a, p.b]); }).join(' + ');
    return {
      valor: total, pasos: pasos,
      /* Los productos negativos van entre paréntesis: «8 + (−5)» y no
         «8 + -5» (S.sumandosTex vive en el núcleo mtx-applets.js). */
      tex: sumandos + ' = ' + S.sumandosTex(pasos.map(function (p) { return fTex(p.prod); })) + ' = ' + fTex(total),
      texCorto: sumandos + ' = ' + fTex(total),
      n: u.length, fila: u, columna: v
    };
  }

  function matProd(A, B) {
    A = mat(A, 'la primera matriu'); B = mat(B, 'la segona matriu');
    if (A.c !== B.f) {
      throw Error('No es pot multiplicar ' + dimTxt(A) + ' per ' + dimTxt(B) + ': el nombre de ' +
        'COLUMNES de la primera (' + A.c + ') ha de coincidir amb el nombre de FILES de la segona (' +
        B.f + '). Recorda que $(m \\times n)\\cdot(n \\times p) = m \\times p$: prova amb una ' +
        'segona matriu de ' + A.c + ' files.');
    }
    return matPor(A, B);
  }
  function matProdPasos(A, B) {
    A = mat(A, 'la primera matriu'); B = mat(B, 'la segona matriu');
    var dimT = '(' + A.f + '\\times' + A.c + ')\\cdot(' + B.f + '\\times' + B.c + ')';
    if (A.c !== B.f) {
      return {
        P: null, celdas: [], compatible: false,
        dimTex: dimT,
        motivo: 'Les matrius no són multiplicables en aquest ordre: la primera té ' + A.c +
          ' columnes i la segona ' + B.f + ' files. Cal que coincideixin.'
      };
    }
    var P = matPor(A, B), celdas = [], i, j;
    for (i = 0; i < A.f; i++) {
      celdas.push([]);
      for (j = 0; j < B.c; j++) {
        var fc = filaPorColumna(A.a[i], B.col(j));
        celdas[i].push({
          valor: fc.valor, tex: fc.tex, texCorto: fc.texCorto,
          sumandos: fc.pasos,
          etiqueta: 'c_{' + (i + 1) + (j + 1) + '} = F_{' + (i + 1) + '} \\cdot C_{' + (j + 1) + '}'
        });
      }
    }
    return {
      P: P, celdas: celdas, compatible: true,
      dimTex: dimT + '=' + P.f + '\\times' + P.c,
      motivo: null
    };
  }

  function matPot(A, n) {
    A = exigeCuadrada(A, 'la potència d\'una matriu');
    var e = Number(n);
    if (!isFinite(e) || e !== Math.round(e) || e < 0) {
      throw Error('L\'exponent d\'una potència de matrius ha de ser un nombre natural ' +
        '(0, 1, 2, 3, …). Has escrit "' + n + '». Per definició $A^0 = I$ i $A^{k+1} = A^k \\cdot A$.');
    }
    if (e > 60) {
      throw Error('L\'exponent ' + e + ' és massa gran per a calcular-ho sencer. ' +
        'Prova amb un exponent menor que 60 i busca el patró de les potències.');
    }
    var R2 = matIdent(A.f), i;
    for (i = 0; i < e; i++) R2 = matPor(R2, A);
    return R2;
  }
  /* Número entre paréntesis si es negativo o fraccionario */
  function conParentesis(f) {
    return negat(f) || f.d !== 1n ? '\\left(' + fTex(f) + '\\right)' : fTex(f);
  }
  /* Potencia de una matriz diagonal, con el exponente simbólico */
  function diagPot(A, e) {
    var filas = [], i, j;
    for (i = 0; i < A.f; i++) {
      var c = [];
      for (j = 0; j < A.c; j++) c.push(i === j && !cero(A.a[i][i]) ? conParentesis(A.a[i][i]) + '^{' + e + '}' : '0');
      filas.push(c.join(' & '));
    }
    return '\\begin{pmatrix}' + filas.join(' \\\\ ') + '\\end{pmatrix}';
  }
  /* Tabla de potencias con detección de patrones didácticos */
  function matPotPasos(A, n) {
    A = exigeCuadrada(A, 'les potències d\'una matriu');
    var e = Number(n === undefined ? 4 : n);
    if (!isFinite(e) || e !== Math.round(e) || e < 1 || e > 20) {
      throw Error('Per a la taula de potències tria un exponent sencer entre 1 i 20 (has escrit «»' + n + '»).');
    }
    var lim = Math.max(e, 2 * A.f + 2, 6);
    if (lim > 20) lim = 20;
    var pot = [], lista = [], P = matIdent(A.f), k;
    for (k = 1; k <= lim; k++) {
      P = matPor(P, A);
      lista.push(P);
      if (k <= e) pot.push({ k: k, M: P, tex: 'A^{' + k + '} = ' + matTex(P) });
    }
    var I = matIdent(A.f), Z = matNula(A.f, A.f);
    var nilpotente = false, indice = null, idempotente = lista[1] ? lista[1].igual(A) : false;
    var periodo = null, desde = null, patron = null;
    for (k = 0; k < lista.length; k++) {
      if (lista[k].igual(Z)) { nilpotente = true; indice = k + 1; break; }
    }
    if (!nilpotente) {
      for (k = 0; k < lista.length; k++) {
        if (lista[k].igual(I)) { periodo = k + 1; desde = 0; break; }
      }
      if (periodo === null) {
        var s, p2, corta = false;
        for (s = 0; s < lista.length && !corta; s++) {
          for (p2 = 1; s + p2 < lista.length; p2++) {
            if (lista[s + p2].igual(lista[s])) { periodo = p2; desde = s + 1; corta = true; break; }
          }
        }
      }
    }
    /* Otras reglas frecuentes: matriz diagonal, (A - I)^2 = 0 y A^2 = kA */
    var diagonal = false, lineal = null, lambda = null;
    if (!nilpotente && !idempotente && periodo === null) {
      var i, j;
      diagonal = true;
      for (i = 0; i < A.f; i++) for (j = 0; j < A.c; j++) if (i !== j && !cero(A.a[i][j])) diagonal = false;
      if (!diagonal) {
        var Nm = matResta(A, I);
        if (matPor(Nm, Nm).esNula()) lineal = Nm;
        else if (lista[1]) {
          for (i = 0; i < A.f && lambda === null; i++) {
            for (j = 0; j < A.c && lambda === null; j++) {
              if (!cero(A.a[i][j])) lambda = lista[1].a[i][j].entre(A.a[i][j]);
            }
          }
          if (lambda !== null && !lista[1].igual(matEscalar(A, lambda))) lambda = null;
        }
      }
    }
    if (nilpotente) {
      patron = 'La matriu és nilpotent: $A^{' + indice + '} = 0$, i a partir d\'aquí totes les ' +
        'potències següents són la matriu nul·la.';
    } else if (idempotente) {
      patron = 'La matriu és idempotent: $A^2 = A$, de manera que $A^n = A$ per a tot $n \\ge 1$.';
    } else if (periodo !== null && desde === 0) {
      patron = 'Les potències són periòdiques de ' + periodo + ': $A^{' + periodo + '} = I$, ' +
        'per tant $A^{n}$ només depèn de la resta de dividir $n$ entre ' + periodo + '.';
    } else if (periodo !== null) {
      patron = 'Les potències es repeteixen a partir de $A^{' + desde + '}$ amb període ' + periodo +
        ': $A^{n+' + periodo + '} = A^{n}$ per a $n \\ge ' + desde + '$.';
    } else if (diagonal) {
      patron = 'La matriu és diagonal: per elevar-la n\'hi ha prou d\'elevar cada element de la diagonal, $A^n = ' +
        diagPot(A, 'n') + '$.';
    } else if (lineal) {
      patron = 'Com que $(A-I)^2 = 0$, es compleix $A^n = I + n(A-I)$. Demostració per inducció: si anomenem ' +
        '$N = A - I$ i $A^k = I + kN$, llavors $A^{k+1} = (I+kN)(I+N) = I + (k+1)N + kN^2 = I + (k+1)N$.';
    } else if (lambda !== null) {
      patron = 'Com que $A^2 = ' + conParentesis(lambda) + 'A$, cada potència nova torna a multiplicar per $' +
        fTex(lambda) + '$: $A^n = ' + conParentesis(lambda) + '^{\\,n-1}A$.';
    }
    return {
      pot: pot, patron: patron, periodo: periodo, desde: desde,
      nilpotente: nilpotente, indice: indice, idempotente: idempotente,
      diagonal: diagonal, lineal: lineal, lambda: lambda,
      identidadEn: periodo !== null && desde === 0 ? periodo : null
    };
  }

  /* ==================================================================
     10 · combinaciones lineales de filas, rango y operaciones elementales
     ================================================================== */
  /* Solución particular exacta de un sistema (matriz ampliada, 1 columna
     de términos independientes). Las incógnitas libres se ponen a 0.     */
  function solParticular(Amp) {
    var G = gauss(Amp, { aug: 1, jordan: true });
    var A = G.fin, n = A.c - 1;
    if (G.filaIncompatible >= 0) return { compatible: false, sol: null };
    var sol = [], i;
    for (i = 0; i < n; i++) sol.push(F0());
    G.pivotes.forEach(function (p) {
      var fi = p[0], co = p[1];
      var v = A.a[fi][n], j;
      for (j = co + 1; j < n; j++) v = v.menos(A.a[fi][j].por(sol[j]));
      sol[co] = v.entre(A.a[fi][co]);
    });
    return { compatible: true, sol: sol, rango: G.rango, gauss: G };
  }
  function filaTex(coefs, indices) {
    var s = '', primero = true, i;
    for (i = 0; i < coefs.length; i++) {
      if (coefs[i] === null || coefs[i] === undefined || cero(coefs[i])) continue;
      s += coefVarTex(coefs[i], 'F_{' + (indices[i] + 1) + '}', primero);
      primero = false;
    }
    return primero ? '0' : s;
  }
  /* ¿Es la fila i combinación lineal de las demás? */
  function combFilas(A, i) {
    A = mat(A);
    var idx = Number(i);
    if (!isFinite(idx) || idx !== Math.round(idx) || idx < 0 || idx >= A.f) {
      throw Error('La fila que vols estudiar s\'ha d\'indicar amb el nombre des de 0: ' +
        'de 0 a ' + (A.f - 1) + ' (la matriu té ' + A.f + ' files). Has escrit "' + i + '».');
    }
    var otras = [], k;
    for (k = 0; k < A.f; k++) if (k !== idx) otras.push(k);
    var coef = [], res;
    for (k = 0; k < A.f; k++) coef.push(null);
    if (!otras.length) {
      var nulaF = A.a[idx].every(function (x) { return cero(x); });
      return {
        dependiente: nulaF, coef: coef,
        tex: nulaF ? 'F_{1} = 0' : '',
        explicacion: nulaF
          ? 'La matriu té una sola fila i és la fila nul·la: és la combinació lineal buida, de coeficients tots nuls.'
          : 'La matriu té una sola fila i no és nul·la: no hi ha altres files amb les quals combinar-la, així que és independent.'
      };
    }
    /* Sistema: sum_r x_r * F_r = F_idx (una ecuación por columna) */
    var fil = [], c2, r2;
    for (c2 = 0; c2 < A.c; c2++) {
      var fila = [];
      for (r2 = 0; r2 < otras.length; r2++) fila.push(A.a[otras[r2]][c2]);
      fila.push(A.a[idx][c2]);
      fil.push(fila);
    }
    res = solParticular(new Mat(fil));
    if (!res.compatible) {
      return {
        dependiente: false, coef: coef, tex: '',
        explicacion: 'La fila $F_{' + (idx + 1) + '}$ <strong>no</strong> és combinació lineal de les altres: ' +
          'el sistema que planteja $x_1F_1 + \\dots = F_{' + (idx + 1) + '}$ és incompatible, ' +
          'no hi ha coeficients que funcionin. Aquesta fila aporta informació nova.'
      };
    }
    for (k = 0; k < otras.length; k++) coef[otras[k]] = res.sol[k];
    var tx = 'F_{' + (idx + 1) + '} = ' + filaTex(coef, coef.map(function (_, q) { return q; }));
    return {
      dependiente: true, coef: coef, tex: tx,
      explicacion: 'Sí: la fila $F_{' + (idx + 1) + '}$ és combinació lineal de les altres, amb ' +
        '$' + tx + '$. Com que no aporta informació nova, es pot eliminar sense que canviï el rang.'
    };
  }
  /* Filas independientes (por orden) y dependencias de las demás */
  function filasIndependientes(A) {
    A = mat(A);
    var base = [], i, j;
    for (i = 0; i < A.f; i++) {
      var prueba = base.concat([i]);
      var sub = prueba.map(function (k) { return A.a[k]; });
      if (rango(new Mat(sub)) === prueba.length) base = prueba;
    }
    var deps = [];
    for (i = 0; i < A.f; i++) {
      if (base.indexOf(i) >= 0) continue;
      var fil = [], c2, r2;
      for (c2 = 0; c2 < A.c; c2++) {
        var fila = [];
        for (r2 = 0; r2 < base.length; r2++) fila.push(A.a[base[r2]][c2]);
        fila.push(A.a[i][c2]);
        fil.push(fila);
      }
      var res = solParticular(new Mat(fil));
      if (res.compatible) {
        deps.push({
          fila: i, coef: res.sol, base: base.slice(),
          tex: 'F_{' + (i + 1) + '} = ' + filaTex(res.sol, base)
        });
      }
    }
    return { indices: base, rango: base.length, dependencias: deps };
  }
  function rangoPasos(M_) {
    var A = mat(M_);
    var G = gauss(A, { aug: 0 });
    var nulas = [], i, j;
    for (i = 0; i < G.fin.f; i++) {
      var todo = true;
      for (j = 0; j < G.fin.c; j++) if (!cero(G.fin.a[i][j])) { todo = false; break; }
      if (todo) nulas.push(i);
    }
    return {
      pasos: G.pasos, fin: G.fin, pivotes: G.pivotes, rango: G.rango, orden: G.orden,
      filasNulas: nulas,
      cota: Math.min(A.f, A.c),
      resumen: 'En esglaonar ' + (G.rango === 1 ? 'queda ' : 'queden ') + G.rango + (G.rango === 1 ? ' fila no nul·la' : ' files no nul·les') +
        ' i ' + nulas.length +
        (nulas.length === 1 ? ' fila nul·la' : ' files nul·les') +
        ', per tant $\\operatorname{rg}(A) = ' + G.rango + '$.'
    };
  }
  /* Una operación elemental de filas, validada.
     op = {tipo:'cambiar'|'multiplicar'|'sumar', i, j, k} (i, j desde 0)  */
  function opElemental(M_, op) {
    var A = mat(M_).copia();
    op = op || {};
    var tipo = String(op.tipo || '').toLowerCase();
    var i = Number(op.i), j = Number(op.j);
    function malo(msg) { return { M: A, tex: '', valida: false, error: msg }; }
    function existe(x) {
      return isFinite(x) && x === Math.round(x) && x >= 0 && x < A.f;
    }
    /* Los índices i, j son internos (desde 0), pero el alumno los ha
       escrito desde 1: en los avisos SIEMPRE se numera desde 1, igual
       que en la ayuda de los applets. */
    function humano(x) {
      var v = Number(x);
      return isFinite(v) ? String(Math.round(v) + 1) : String(x);
    }
    function noExiste(cual, x) {
      return cual + ' (' + humano(x) + ') no existeix: aquesta matriu té ' + A.f +
        (A.f === 1 ? ' fila' : ' files') + ', numerades d\'1 a ' + A.f + '.';
    }
    if (['cambiar', 'multiplicar', 'sumar'].indexOf(tipo) < 0) {
      return malo('No conec l\'operació «' + op.tipo + '». Les operacions elementals de files són ' +
        'tres: «canviar» dues files de lloc, «multiplicar» una fila per un número diferent de 0 i ' +
        '«sumar» a una fila un múltiple d\'una altra.');
    }
    if (!existe(i)) {
      return malo(noExiste('La fila Fi triada', op.i));
    }
    var k, c2;
    if (tipo === 'cambiar') {
      if (!existe(j)) return malo(noExiste('La segona fila Fj triada', op.j));
      if (i === j) return malo('Per canviar dues files de lloc han de ser dues files diferents.');
      var t = A.a[i]; A.a[i] = A.a[j]; A.a[j] = t;
      return {
        M: A, valida: true, error: null,
        tex: 'F_{' + (i + 1) + '} \\leftrightarrow F_{' + (j + 1) + '}',
        desc: 'Intercanviem les files ' + (i + 1) + ' i ' + (j + 1) + '. El rang no canvia.'
      };
    }
    if (tipo === 'multiplicar') {
      try { k = F(op.k); } catch (e) { return malo(e.message); }
      if (cero(k)) {
        return malo('Multiplica una fila per 0 no és una operació elemental: la fila es converteix en ' +
          'la fila nul·la i el rang pot baixar. El nombre pel qual multipliques ha de ser diferent de 0.');
      }
      for (c2 = 0; c2 < A.c; c2++) A.a[i][c2] = A.a[i][c2].por(k);
      return {
        M: A, valida: true, error: null,
        tex: 'F_{' + (i + 1) + '} \\to ' + (igualF(k, F1()) ? '' : fTex(k)) + 'F_{' + (i + 1) + '}',
        desc: 'Multipliquem la fila ' + (i + 1) + ' per $' + fTex(k) + ' \\ne 0$. El rang no canvia.'
      };
    }
    if (!existe(j)) return malo(noExiste('La fila Fj que se suma', op.j));
    if (i === j) {
      return malo('No es pot sumar a la fila ' + (i + 1) + ' un múltiple d\'ella mateixa: tria una altra fila. ' +
        'L\'operació vàlida és $F_i \\to F_i + kF_j$ amb $i \\ne j$.');
    }
    try { k = F(op.k === undefined ? 1 : op.k); } catch (e) { return malo(e.message); }
    for (c2 = 0; c2 < A.c; c2++) A.a[i][c2] = A.a[i][c2].mas(k.por(A.a[j][c2]));
    var sgn = negat(k) ? ' - ' : ' + ';
    var ab = absF(k);
    var cuerpo = (ab.n === 1n && ab.d === 1n) ? '' : fTex(ab);
    return {
      M: A, valida: true, error: null,
      tex: 'F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '}' + sgn + cuerpo + 'F_{' + (j + 1) + '}',
      desc: 'A la fila ' + (i + 1) + ' li sumem ' + (cero(k) ? '0 vegades' : '$' + fTex(k) + '$ vegades') +
        ' la fila ' + (j + 1) + '. El rang no canvia.'
    };
  }

  /* ==================================================================
     11 · matrices con un parámetro
     ================================================================== */
  var PCERO = function () { return [F0()]; };
  function pEsC(p) { return S.pEsCero(p); }
  function pDetPoly(P, n) {                       /* determinante de una matriz de polinomios */
    if (n === 1) return S.pCopia(P[0][0]);
    if (n === 2) return S.pResta(S.pMult(P[0][0], P[1][1]), S.pMult(P[0][1], P[1][0]));
    var tot = PCERO(), j;
    for (j = 0; j < n; j++) {
      if (pEsC(P[0][j])) continue;
      var sub = [], i, q;
      for (i = 1; i < n; i++) {
        var fila = [];
        for (q = 0; q < n; q++) { if (q === j) continue; fila.push(P[i][q]); }
        sub.push(fila);
      }
      var t = S.pMult(P[0][j], pDetPoly(sub, n - 1));
      tot = (j % 2 === 0) ? S.pSuma(tot, t) : S.pResta(tot, t);
    }
    return tot;
  }
  function parseMatParam(txt, letra) {
    letra = String(letra || 'k').toLowerCase();
    var filas = troceaFilas(txt, 'Escriu cada fila en una línia o separada per «;»: ' +
      '1 ' + letra + ' 0; ' + letra + ' 1 2. Els elements poden ser nombres o expressions ' +
      'en ' + letra + ' (per exemple ' + letra + '-1, 2' + letra + ', ' + letra + '^2).');
    var c = exigeRectangular(filas);
    var A = [], i, j;
    for (i = 0; i < filas.length; i++) {
      var fila = [];
      for (j = 0; j < filas[i].length; j++) {
        var t = filas[i][j].replace(/^\+/, '');
        try {
          fila.push(S.pRecorta(S.parsePol(t, letra)));
        } catch (e) {
          throw Error('No entenc l\'element «' + filas[i][j] + '» (fila ' + (i + 1) + ', columna ' +
            (j + 1) + '). Pot ser un número (3, -2, 1/2) o una expressió en ' + letra +
            ' com ' + letra + ', ' + letra + '-1, 2' + letra + '+3 o ' + letra + '^2.');
        }
      }
      A.push(fila);
    }
    return { A: A, f: A.length, c: c, letra: letra };
  }
  function polMat(P) {                             /* admite {A,f,c}, Mat o array */
    if (P && P.A) return { A: P.A, f: P.f, c: P.c, letra: P.letra || 'k' };
    if (P && P.a && P.f !== undefined) {
      return {
        A: P.a.map(function (fila) { return fila.map(function (x) { return [x]; }); }),
        f: P.f, c: P.c, letra: 'k'
      };
    }
    if (typeof P === 'string') return parseMatParam(P, 'k');
    throw Error('Per a estudiar el rang amb un paràmetre passa\'m la matriu llegida amb ' +
      'S.parseMatParam("1 k; k 1", "k").');
  }
  function evalMatParam(P, valor) {
    var Q = polMat(P), v = F(valor === undefined ? 0 : valor);
    var a = Q.A.map(function (fila) {
      return fila.map(function (p) { return S.pEval(p, v).valor; });
    });
    return new Mat(a);
  }
  function combina(n, r) {                         /* subconjuntos de tamaño r de 0..n-1 */
    var out = [];
    (function rec(inicio, acc) {
      if (acc.length === r) { out.push(acc.slice()); return; }
      var i;
      for (i = inicio; i < n; i++) { acc.push(i); rec(i + 1, acc); acc.pop(); }
    })(0, []);
    return out;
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

  /* «d'ordre 3» o «d'ordres 2 i 3»: els menors que s'anul·len si el rang baixa a r */
  function ordenesNulos(r, g) {
    var a = [], o;
    for (o = r + 1; o <= g; o++) a.push(o);
    return a.length > 1 ? 'd\'ordres ' + a.slice(0, -1).join(', ') + ' i ' + a[a.length - 1] : 'd\'ordre ' + g;
  }

  function rangoParam(A, letra) {
    var Q = polMat(A);
    if (letra) Q.letra = String(letra).toLowerCase();
    var L = Q.letra;
    var maxr = Math.min(Q.f, Q.c);
    /* 1 · rango genérico: se prueban valores «de prueba» y se toma el mayor */
    var prueba = [0, 1, -1, 2, -2, 3, 5, 7, 11, 13, 17], generico = 0, i;
    for (i = 0; i < prueba.length; i++) {
      var rg = rango(evalMatParam(Q, new Frac(prueba[i])));
      if (rg > generico) generico = rg;
      if (generico === maxr) break;
    }
    /* 2 · candidatos: raíces racionales de los menores de orden = rango genérico */
    var cands = [], vistos = {};
    if (generico > 0) {
      var filas = combina(Q.f, generico), cols = combina(Q.c, generico), a, b;
      for (a = 0; a < filas.length; a++) {
        for (b = 0; b < cols.length; b++) {
          var sub = filas[a].map(function (fi) {
            return cols[b].map(function (cj) { return Q.A[fi][cj]; });
          });
          var dp = S.pRecorta(pDetPoly(sub, generico));
          if (pEsC(dp)) continue;
          if (S.pGrado(dp) === 0) { cands = []; vistos = {}; a = filas.length; break; }
          raicesReales(dp).forEach(function (z) {
            var ya = cands.filter(function (c) { return Math.abs(c.val() - z.raiz.val()) < 1e-9; })[0];
            if (!ya) cands.push(z.raiz);
            else if (z.raiz.factor && ya.irracional && !ya.factor) cands[cands.indexOf(ya)] = z.raiz;
          });
        }
      }
    }
    /* 3 · los candidatos que de verdad bajan el rango son los valores críticos */
    var criticos = [];
    cands.sort(function (x, y) { return x.val() - y.val(); });
    cands.forEach(function (v) {
      var rg = v.irracional ? rangoNumerico(Q, v.val()) : rango(evalMatParam(Q, v));
      if (rg < generico) {
        criticos.push({
          valor: v, tex: L + ' = ' + fTex(v), rango: rg,
          matriz: v.irracional ? matrizEn(Q, v) : evalMatParam(Q, v)
        });
      }
    });
    /* 4 · tabla de casos */
    var tabla = [], cond;
    criticos.forEach(function (cr) {
      tabla.push({
        caso: '$' + cr.tex + '$',
        condicion: cr.tex,
        rango: cr.rango,
        explicacion: 'En substituir $' + cr.tex + '$ s\'anul·len tots els menors ' + ordenesNulos(cr.rango, generico) +
          ', i queda $\\operatorname{rg}(A) = ' + cr.rango + '$: alguna fila passa a ser combinació ' +
          'lineal de les altres.'
      });
    });
    if (criticos.length) {
      cond = criticos.map(function (cr) { return L + ' \\ne ' + fTex(cr.valor); }).join(' \\text{ i } ');
    } else {
      cond = L + ' \\in \\mathbb{R}';
    }
    tabla.push({
      caso: criticos.length ? '$' + cond + '$' : 'per a qualsevol valor de $' + L + '$',
      condicion: cond,
      rango: generico,
      explicacion: generico === 0 ? 'Tots els elements són zero, així que el rang és 0.' : 'En el cas general hi ha un menor d\'ordre ' + generico + ' diferent de zero, ' +
        'així que el rang és el màxim possible aquí: $\\operatorname{rg}(A) = ' + generico + '$.'
    });
    var tex = criticos.length
      ? '\\operatorname{rg}(A) = ' + generico + ' \\text{ si } ' + cond + '; \\quad ' +
        criticos.map(function (cr) {
          return '\\operatorname{rg}(A) = ' + cr.rango + ' \\text{ si } ' + cr.tex;
        }).join('; \\quad ')
      : '\\operatorname{rg}(A) = ' + generico + ' \\text{ per a tot } ' + L;
    return {
      criticos: criticos, generico: generico, tabla: tabla, tex: tex,
      letra: L, f: Q.f, c: Q.c, maximo: maxr,
      matTex: matParamTex(Q)
    };
  }
  function matParamTex(P) {
    var Q = polMat(P);
    var colspec = '', j, i;
    for (j = 0; j < Q.c; j++) colspec += 'c';
    var filas = [];
    for (i = 0; i < Q.f; i++) {
      var cel = [];
      for (j = 0; j < Q.c; j++) cel.push(S.pTex(Q.A[i][j], Q.letra));
      filas.push(cel.join(' & '));
    }
    return '\\left(\\begin{array}{' + colspec + '}' + filas.join(' \\\\ ') + '\\end{array}\\right)';
  }

  /* ==================================================================
     12 · matriz inversa
     ================================================================== */
  function inversa(A) {
    var B = mat(A);
    if (B.f !== B.c) {
      return {
        existe: false, inv: null, rango: rango(B), orden: null,
        motivo: 'Només les matrius quadrades poden tenir inversa, i aquesta és de ' + dimTxt(B) +
          '. La inversa ha de complir $A\\cdot A^{-1} = A^{-1}\\cdot A = I$, i això exigeix el mateix ' +
          'nombre de files que de columnes.'
      };
    }
    var n = B.f, r = rango(B);
    if (r < n) {
      return {
        existe: false, inv: null, rango: r, orden: n, det: det(B),
        motivo: 'La matriu és singular: $\\det(A) = 0$ i $\\operatorname{rg}(A) = ' + r + ' < ' + n +
          '$. Les seves files són linealment dependents, de manera que no existeix cap matriu $X$ amb ' +
          '$A\\cdot X = I$: no té inversa.'
      };
    }
    var G = gauss(matPegada(B, matIdent(n)), { aug: n, jordan: true });
    return {
      existe: true, inv: bloqueDerecho(G.fin, n), rango: r, orden: n,
      det: det(B), motivo: null
    };
  }
  function matPegada(A, B) {                        /* (A | B) por columnas */
    A = mat(A); B = mat(B);
    if (A.f !== B.f) {
      throw Error('Per a escriure la matriu ampliada $(A\\mid B)$ les dues matrius han de tenir el ' +
        'mateix nombre de files: $A$ té ' + A.f + ' i $B$ té ' + B.f + '.');
    }
    var a = [], i, j;
    for (i = 0; i < A.f; i++) {
      var fila = [];
      for (j = 0; j < A.c; j++) fila.push(A.a[i][j]);
      for (j = 0; j < B.c; j++) fila.push(B.a[i][j]);
      a.push(fila);
    }
    return new Mat(a);
  }
  function bloqueDerecho(M_, k) {
    var A = mat(M_), a = [], i, j;
    for (i = 0; i < A.f; i++) {
      var fila = [];
      for (j = A.c - k; j < A.c; j++) fila.push(A.a[i][j]);
      a.push(fila);
    }
    return new Mat(a);
  }
  function bloqueIzquierdo(M_, k) {
    var A = mat(M_), a = [], i, j;
    for (i = 0; i < A.f; i++) {
      var fila = [];
      for (j = 0; j < k; j++) fila.push(A.a[i][j]);
      a.push(fila);
    }
    return new Mat(a);
  }
  /* Gauss-Jordan sobre (A | I) con todos los pasos */
  function inversaPasos(A) {
    var B = exigeCuadrada(A, 'el càlcul de la inversa');
    var n = B.f;
    var amp = matPegada(B, matIdent(n));
    var G = gauss(amp, { aug: n, jordan: true });
    var izq = bloqueIzquierdo(G.fin, n);
    var existe = izq.igual(matIdent(n));
    var pasos = G.pasos.map(function (p, idx) {
      return {
        M: p.M, op: p.op,
        desc: idx === 0
          ? 'Escrivim la matriu ampliada $(A\\mid I)$: a l\'esquerra $A$ i a la dreta la identitat.'
          : p.desc
      };
    });
    if (!existe) {
      return {
        existe: false, inv: null, pasos: pasos, comprobacion: null,
        rango: rango(B), orden: n,
        motivo: 'Durant el procés ha aparegut una fila de zeros a la part esquerra: és ' +
          'impossible arribar a $(I\\mid A^{-1})$. La matriu és singular ($\\det(A) = 0$) i no té inversa.'
      };
    }
    var inv = bloqueDerecho(G.fin, n);
    return {
      existe: true, inv: inv, pasos: pasos, rango: n, orden: n, motivo: null,
      comprobacion: { AI: matPor(B, inv), IA: matPor(inv, B), correcta: matPor(B, inv).igual(matIdent(n)) }
    };
  }
  /* Fórmula rápida de orden 2 con la adjunta */
  function inversa2x2(A) {
    var B = mat(A);
    if (B.f !== 2 || B.c !== 2) {
      throw Error('Aquesta fórmula ràpida val només per a matrius d\'ordre 2, i la teva és de ' +
        dimTxt(B) + '. Per a ordres majors usa Gauss-Jordan (S.inversaPasos).');
    }
    var a = B.a[0][0], b = B.a[0][1], c = B.a[1][0], d = B.a[1][1];
    var D = a.por(d).menos(b.por(c));
    if (cero(D)) {
      return {
        existe: false, det: D, inv: null,
        tex: '\\det(A) = ' + prodTex([a, d]) + ' - ' + prodTex([b, c]) + ' = 0',
        motivo: 'El determinant $ad - bc$ val $0$, i la fórmula demana dividir entre ell: ' +
          'la matriu és singular i no té inversa.'
      };
    }
    var adj = new Mat([[d, b.opuesto()], [c.opuesto(), a]]);
    var inv = matEscalar(adj, F1().entre(D));
    return {
      existe: true, det: D, inv: inv, adjunta: adj, motivo: null,
      tex: 'A^{-1} = \\dfrac{1}{ad - bc}\\left(\\begin{array}{cc} d & -b \\\\ -c & a \\end{array}\\right)' +
        ' = \\dfrac{1}{' + fTex(D) + '}' + matTex(adj) + ' = ' + matTex(inv)
    };
  }

  /* ==================================================================
     13 · ecuaciones matriciales
     ================================================================== */
  var TIPOS_ECU = ['AX=B', 'XA=B', 'AX+B=C', 'XA+B=C', 'AXB=C', 'AX=B+X'];
  var AVISO_DIVISION = 'Recorda que <strong>les matrius no es divideixen</strong>: no existeix ' +
    '«$B/A$». L\'única cosa que es pot fer és multiplicar per la inversa $A^{-1}$, i com el ' +
    'producte de matrius no és commutatiu cal fer-ho <em>pel mateix costat</em> en els dos membres.';

  function ecuMatricial(tipo, A, B, C) {
    tipo = String(tipo || '').replace(/\s+/g, '').toUpperCase();
    if (TIPOS_ECU.indexOf(tipo) < 0) {
      throw Error('No conec l\'equació «' + tipo + '». Els tipus disponibles són: ' +
        TIPOS_ECU.join(', ') + '. Escriu-lo tal qual, per exemple "AX+B=C".');
    }
    var MA = mat(A, 'la matriu A');
    var MB = B === undefined || B === null ? null : mat(B, 'la matriu B');
    var MC = C === undefined || C === null ? null : mat(C, 'la matriu C');
    var pasos = [], lado = 'izquierda';
    function no(motivo) {
      return { ok: false, X: null, tipo: tipo, pasos: pasos, lado: lado, motivo: motivo, comprobacion: null };
    }
    function nota(desc, tx) { pasos.push({ desc: desc, tex: tx || '' }); }

    if (!MB) return no('Falta la matriu $B$ de l\'equació.');
    if ((tipo === 'AX+B=C' || tipo === 'XA+B=C' || tipo === 'AXB=C') && !MC) {
      return no('Aquesta equació també necessita la matriu $C$ del segon membre.');
    }
    var X, inv, invB, D, IA;
    nota('Escrivim l\'equació amb les dades.', ecuTexto(tipo, MA, MB, MC));
    nota('L\'objectiu és <strong>aïllar $X$</strong>. ' + AVISO_DIVISION);

    if (tipo === 'AX=B' || tipo === 'AX+B=C') {
      lado = 'izquierda';
      if (tipo === 'AX+B=C') {
        if (MB.f !== MC.f || MB.c !== MC.c) {
          return no('Per a passar $B$ a l\'altre membre, $B$ i $C$ han de tenir la mateixa dimensió: ' +
            'ara són ' + dimTxt(MB) + ' i ' + dimTxt(MC) + '.');
        }
        D = matResta(MC, MB);
        nota('Primer passem $B$ al segon membre <em>restant-la</em> en els dos costats: ' +
          'la suma de matrius sí que es comporta com la de números.',
          'A X = C - B = ' + matTex(D));
      } else {
        D = MB;
      }
      inv = inversa(MA);
      if (!inv.existe) return no(inv.motivo);
      if (MA.c !== D.f) {
        return no('Les dimensions no encaixen: $A$ és ' + dimTxt(MA) + ' i el segon membre ' +
          dimTxt(D) + '. A $AX = B$ cal que $A$ tingui tantes columnes com files té $X$, ' +
          'i $B$ ha de tenir tantes files com $A$.');
      }
      nota('$X$ està multiplicada per $A$ <strong>per l\'esquerra</strong>, així que multipliquem ' +
        'els dos membres per $A^{-1}$ <strong>per l\'esquerra</strong>: si ho féssim per la ' +
        'dreta, $A^{-1}$ no arribaria a tocar a $A$ i no se simplificaria res.',
        'A^{-1}\\,(A X) = A^{-1}\\,' + (tipo === 'AX=B' ? 'B' : '(C-B)'));
      nota('Per l\'associativitat, $A^{-1}A = I$ i $IX = X$.',
        '(A^{-1}A)X = I X = X');
      nota('Calculem la inversa per Gauss-Jordan.', 'A^{-1} = ' + matTex(inv.inv));
      X = matPor(inv.inv, D);
      nota('I fem el producte, cuidant l\'ordre dels factors.',
        'X = A^{-1}\\,' + (tipo === 'AX=B' ? 'B' : '(C-B)') + ' = ' + matTex(inv.inv) + matTex(D) + ' = ' + matTex(X));
    } else if (tipo === 'XA=B' || tipo === 'XA+B=C') {
      lado = 'derecha';
      if (tipo === 'XA+B=C') {
        if (MB.f !== MC.f || MB.c !== MC.c) {
          return no('Per a passar $B$ a l\'altre membre, $B$ i $C$ han de tenir la mateixa dimensió: ' +
            'ara són ' + dimTxt(MB) + ' i ' + dimTxt(MC) + '.');
        }
        D = matResta(MC, MB);
        nota('Passem $B$ al segon membre restant-la en els dos costats.',
          'X A = C - B = ' + matTex(D));
      } else {
        D = MB;
      }
      inv = inversa(MA);
      if (!inv.existe) return no(inv.motivo);
      if (D.c !== MA.f) {
        return no('Les dimensions no encaixen: el segon membre és ' + dimTxt(D) + ' i $A$ és ' +
          dimTxt(MA) + '. A $XA = B$ cal que $B$ tingui tantes columnes com files té $A$.');
      }
      nota('Ara $X$ està multiplicada per $A$ <strong>a la dreta</strong>, de manera que cal ' +
        'multiplicar els dos membres per $A^{-1}$ <strong>per la dreta</strong>. Multiplica per ' +
        'l\'esquerra seria un error clàssic: $A^{-1}XA$ no se simplifica.',
        '(X A)\\,A^{-1} = ' + (tipo === 'XA=B' ? 'B' : '(C-B)') + '\\,A^{-1}');
      nota('Per l\'associativitat, $AA^{-1} = I$ i $XI = X$.', 'X(AA^{-1}) = X I = X');
      nota('Calculem la inversa per Gauss-Jordan.', 'A^{-1} = ' + matTex(inv.inv));
      X = matPor(D, inv.inv);
      nota('I multipliquem, posant $A^{-1}$ a la dreta.',
        'X = ' + (tipo === 'XA=B' ? 'B' : '(C-B)') + '\\,A^{-1} = ' + matTex(D) + matTex(inv.inv) + ' = ' + matTex(X));
    } else if (tipo === 'AXB=C') {
      lado = 'ambos';
      inv = inversa(MA); invB = inversa(MB);
      if (!inv.existe) return no('No es pot aïllar: ' + inv.motivo);
      if (!invB.existe) return no('No es pot aïllar: la matriu $B$ tampoc no és invertible. ' + invB.motivo);
      if (MA.c !== MC.f || MB.f !== MC.c) {
        return no('Les dimensions no encaixen per a $AXB = C$: amb $A$ de ' + dimTxt(MA) + ', $B$ de ' +
          dimTxt(MB) + ' i $C$ de ' + dimTxt(MC) + ' el producte $AXB$ no pot donar $C$.');
      }
      nota('$X$ té un factor a cada costat, així que calen <strong>dues</strong> ' +
        'multiplicacions: per $A^{-1}$ per l\'esquerra i per $B^{-1}$ per la dreta.',
        'A^{-1}(A X B)B^{-1} = A^{-1} C B^{-1}');
      nota('Els factors es van simplificant de dins cap a fora: $A^{-1}A = I$ i $BB^{-1} = I$.',
        '(A^{-1}A)X(BB^{-1}) = I X I = X');
      nota('Calculem les dues inverses.', 'A^{-1} = ' + matTex(inv.inv) + ' \\qquad B^{-1} = ' + matTex(invB.inv));
      X = matPor(matPor(inv.inv, MC), invB.inv);
      nota('I multipliquem en l\'ordre correcte: $A^{-1}$ davant i $B^{-1}$ darrere.',
        'X = A^{-1} C B^{-1} = ' + matTex(X));
    } else {                                        /* AX = B + X */
      lado = 'izquierda';
      if (MA.f !== MA.c) return no('A $AX = B + X$ la matriu $A$ ha de ser quadrada, i és ' + dimTxt(MA) + '.');
      IA = matResta(MA, matIdent(MA.f));
      nota('Aquí la incògnita apareix en els dos membres. Agrupem: passem $X$ a l\'esquerra ' +
        'i traiem $X$ com a factor comú <strong>per la dreta</strong>, que és el costat pel qual ' +
        'està multiplicada.',
        'A X - X = B \\;\\Rightarrow\\; (A - I)X = B');
      nota('Ull: el factor comú no és $A - 1$ sinó $A - I$; l\'«u» de les matrius és la ' +
        'identitat, perquè $X = IX$.', 'A - I = ' + matTex(IA));
      inv = inversa(IA);
      if (!inv.existe) {
        return no('La matriu $A - I$ és singular ($\\det(A-I) = 0$), de manera que no es pot aïllar $X$ ' +
          'multiplicant per la seva inversa: l\'equació no té solució única.');
      }
      nota('Multipliquem per $(A-I)^{-1}$ per l\'esquerra.', '(A-I)^{-1}(A-I)X = (A-I)^{-1}B');
      nota('Calculem la inversa.', '(A-I)^{-1} = ' + matTex(inv.inv));
      X = matPor(inv.inv, MB);
      nota('I obtenim la solució.', 'X = (A-I)^{-1}B = ' + matTex(X));
    }

    var comp = compruebaEcu(tipo, MA, MB, MC, X);
    nota('<strong>Comprovació:</strong> substituïm la $X$ obtinguda en l\'equació de partida.', comp.tex);
    return {
      ok: true, X: X, tipo: tipo, pasos: pasos, lado: lado, motivo: null,
      comprobacion: comp
    };
  }
  function ecuTexto(tipo, A, B, C) {
    var t = {
      'AX=B': 'A X = B', 'XA=B': 'X A = B', 'AX+B=C': 'A X + B = C',
      'XA+B=C': 'X A + B = C', 'AXB=C': 'A X B = C', 'AX=B+X': 'A X = B + X'
    }[tipo];
    var s = t + ', \\quad A = ' + matTex(A) + ',\\; B = ' + matTex(B);
    if (C) s += ',\\; C = ' + matTex(C);
    return s;
  }
  function compruebaEcu(tipo, A, B, C, X) {
    var izq, der, tx;
    try {
      if (tipo === 'AX=B') { izq = matPor(A, X); der = B; tx = 'A X = ' + matTex(izq) + ' = B'; }
      else if (tipo === 'XA=B') { izq = matPor(X, A); der = B; tx = 'X A = ' + matTex(izq) + ' = B'; }
      else if (tipo === 'AX+B=C') { izq = matSuma(matPor(A, X), B); der = C; tx = 'A X + B = ' + matTex(izq) + ' = C'; }
      else if (tipo === 'XA+B=C') { izq = matSuma(matPor(X, A), B); der = C; tx = 'X A + B = ' + matTex(izq) + ' = C'; }
      else if (tipo === 'AXB=C') { izq = matPor(matPor(A, X), B); der = C; tx = 'A X B = ' + matTex(izq) + ' = C'; }
      else { izq = matPor(A, X); der = matSuma(B, X); tx = 'A X = ' + matTex(izq) + ' = B + X = ' + matTex(der); }
    } catch (e) {
      return { tex: '', correcta: false, motivo: e.message };
    }
    var ok2 = izq.igual(der);
    return {
      tex: tx + (ok2 ? ' \\quad \\checkmark' : ''), correcta: ok2,
      izquierda: izq, derecha: der,
      motivo: ok2 ? null : 'En substituir no s\'obté el segon membre: revisa l\'ordre dels productes.'
    };
  }

  /* Entrenador de despeje: preguntas de opción múltiple por tipo */
  function pasoDespeje(tipo) {
    tipo = String(tipo || '').replace(/\s+/g, '').toUpperCase();
    if (TIPOS_ECU.indexOf(tipo) < 0) {
      throw Error('No hi ha preguntes per a «' + tipo + '». Tria un d\'aquests tipus: ' + TIPOS_ECU.join(', ') + '.');
    }
    var NO_DIV = 'Les matrius no es divideixen: no existeix $B/A$. Només es pot multiplicar per $A^{-1}$.';
    var base = {
      'AX=B': [
        { enunciado: 'A $AX = B$ (amb $A$ regular), quin és el primer pas per a aïllar $X$?',
          opciones: ['Dividir els dos membres entre $A$', 'Multiplicar els dos membres per $A^{-1}$ per l\'esquerra',
            'Multiplicar els dos membres per $A^{-1}$ per la dreta', 'Restar $A$ als dos membres'],
          correcta: 1,
          porque: NO_DIV + ' Com que $A$ multiplica $X$ per l\'esquerra, cal multiplicar per $A^{-1}$ per l\'esquerra: $A^{-1}AX = A^{-1}B$.' },
        { enunciado: 'A què es redueix $A^{-1}(AX)$?',
          opciones: ['$X$', '$A^{-1}X$', '$I$', 'No es pot simplificar'],
          correcta: 0,
          porque: 'Per l\'associativitat, $A^{-1}(AX) = (A^{-1}A)X = IX = X$.' },
        { enunciado: 'Llavors la solució és...',
          opciones: ['$X = BA^{-1}$', '$X = A^{-1}B$', '$X = \\dfrac{B}{A}$', '$X = B - A$'],
          correcta: 1,
          porque: 'L\'ordre importa: $A^{-1}$ queda davant de $B$, perquè hem multiplicat per l\'esquerra. En general $A^{-1}B \\ne BA^{-1}$.' }
      ],
      'XA=B': [
        { enunciado: 'A $XA = B$ (amb $A$ regular), per on es multiplica per $A^{-1}$?',
          opciones: ['Per l\'esquerra', 'Per la dreta', 'Tant és, el producte és commutatiu', 'Es divideix entre $A$'],
          correcta: 1,
          porque: 'Ara $A$ està a la dreta de $X$, de manera que s\'ha de multiplicar per $A^{-1}$ per la dreta: $XAA^{-1} = BA^{-1}$. El producte de matrius no és commutatiu.' },
        { enunciado: 'Què queda en simplificar $X(AA^{-1})$?',
          opciones: ['$X$', '$A^{-1}X$', '$XA$', '$I$'],
          correcta: 0,
          porque: '$AA^{-1} = I$ i $XI = X$.' },
        { enunciado: 'La solució és...',
          opciones: ['$X = A^{-1}B$', '$X = BA^{-1}$', '$X = B/A$', '$X = AB^{-1}$'],
          correcta: 1,
          porque: 'Com que s\'ha multiplicat per la dreta, $A^{-1}$ queda darrere de $B$: $X = BA^{-1}$.' }
      ],
      'AX+B=C': [
        { enunciado: 'En $AX + B = C$, què es fa primer?',
          opciones: ['Multiplicar per $A^{-1}$', 'Restar $B$ als dos membres', 'Dividir entre $A$', 'Sumar $I$'],
          correcta: 1,
          porque: 'La suma de matrius es comporta com la de nombres: es passa $B$ a l\'altre membre restant, i queda $AX = C - B$.' },
        { enunciado: 'Després, a $AX = C - B$, es multiplica per $A^{-1}$...',
          opciones: ['per l\'esquerra', 'per la dreta', 'pels dos costats alhora', 'no fa falta'],
          correcta: 0,
          porque: '$A$ multiplica $X$ per l\'esquerra, així que $A^{-1}$ ha d\'entrar per l\'esquerra: $X = A^{-1}(C-B)$.' },
        { enunciado: 'És correcte escriure $X = (C-B)A^{-1}$?',
          opciones: ['Sí, és el mateix', 'No: el producte no és commutatiu', 'Només si $A$ és simètrica', 'Només si $B = 0$'],
          correcta: 1,
          porque: 'En general $A^{-1}(C-B) \\ne (C-B)A^{-1}$. El costat pel qual es multiplica forma part de la resposta.' }
      ],
      'XA+B=C': [
        { enunciado: 'A $XA + B = C$, quina és la seqüència correcta?',
          opciones: ['Restar $B$ i multiplicar per $A^{-1}$ per la dreta',
            'Restar $B$ i multiplicar per $A^{-1}$ per l\'esquerra',
            'Dividir entre $A$ i restar $B$', 'Multiplicar per $A^{-1}$ i després sumar $B$'],
          correcta: 0,
          porque: 'Primer $XA = C - B$; i com que $A$ està a la dreta de $X$, es multiplica per $A^{-1}$ per la dreta: $X = (C-B)A^{-1}$.' },
        { enunciado: 'Quin error es comet en escriure $X = A^{-1}(C-B)$?',
          opciones: ['Cap', 'S\'ha multiplicat pel costat equivocat', 'S\'ha oblidat de restar $B$', 'S\'ha dividit entre $A$'],
          correcta: 1,
          porque: 'Multiplicar per l\'esquerra donaria $A^{-1}XA$, que no se simplifica. Cal multiplicar pel costat en el qual està $A$.' }
      ],
      'AXB=C': [
        { enunciado: 'A $AXB = C$ (amb $A$ i $B$ regulars), quantes multiplicacions per inverses calen?',
          opciones: ['Una, per $A^{-1}$', 'Una, per $B^{-1}$', 'Dues: per $A^{-1}$ per l\'esquerra i per $B^{-1}$ per la dreta', 'Cap: es divideix entre $AB$'],
          correcta: 2,
          porque: 'Cada factor s\'elimina per la seva banda: $A^{-1}(AXB)B^{-1} = A^{-1}CB^{-1}$, i queda $X = A^{-1}CB^{-1}$.' },
        { enunciado: 'La solució correcta és...',
          opciones: ['$X = A^{-1}CB^{-1}$', '$X = B^{-1}CA^{-1}$', '$X = C A^{-1}B^{-1}$', '$X = (AB)^{-1}C$'],
          correcta: 0,
          porque: 'L\'ordre és obligatori: $A^{-1}$ davant (venia per l\'esquerra) i $B^{-1}$ darrere (venia per la dreta).' }
      ],
      'AX=B+X': [
        { enunciado: 'A $AX = B + X$, com s\'agrupa la incògnita?',
          opciones: ['$AX - X = B$ i després $(A - I)X = B$', '$AX - X = B$ i després $(A - 1)X = B$',
            'Es passa $X$ multiplicant', 'No es pot agrupar'],
          correcta: 0,
          porque: 'Es treu $X$ factor comú per la dreta usant $X = IX$: $AX - IX = (A - I)X = B$. L\'«u» de les matrius és la identitat $I$, no el número 1.' },
        { enunciado: 'Si $A - I$ és regular, llavors...',
          opciones: ['$X = B(A-I)^{-1}$', '$X = (A-I)^{-1}B$', '$X = B - A + I$', 'No hi ha solució'],
          correcta: 1,
          porque: 'La matriu $A - I$ multiplica $X$ per l\'esquerra, de manera que la inversa entra per l\'esquerra: $X = (A-I)^{-1}B$.' }
      ]
    };
    return base[tipo];
  }
  /* ==================================================================
     14 · publicación en window.MTX
     ================================================================== */
  /* lectura y construcción */
  S.Mat = Mat;
  S.matDe = matDe;
  S.parseMat = parseMat;
  S.matPorFormula = matPorFormula;
  S.matAleatoria = matAleatoria;
  S.matNula = matNula;
  S.matIdentidad = matIdentidad;
  S.matIdent = matIdent;
  S.matDiagonal = matDiagonal;
  S.matEscalarMat = matEscalarMat;
  S.matAmpliada = matAmpliada;
  S.matPegada = matPegada;
  S.matTex = matTex;
  S.matParamTex = matParamTex;
  S.dimTex = dimTex;
  S.dimTxt = dimTxt;
  S.matTxt = matTxt;
  S.matIgual = matIgual;
  S.difIguales = difIguales;

  /* clasificación */
  S.clasifica = clasifica;
  S.esNula = esNula;
  S.esCuadrada = esCuadrada;
  S.esDiagonal = esDiagonal;
  S.esEscalar = esEscalar;
  S.esIdentidad = esIdentidad;
  S.esTriangularSup = esTriangularSup;
  S.esTriangularInf = esTriangularInf;
  S.esSimetrica = esSimetrica;
  S.esAntisimetrica = esAntisimetrica;
  S.esRegular = esRegular;
  S.traza = traza;
  S.diagPrincipal = diagPrincipal;
  S.diagSecundaria = diagSecundaria;

  /* transposición y simetría */
  S.matTrans = matTrans;
  S.matTraspuesta = matTraspuesta;
  S.descomponSim = descomponSim;

  /* operaciones */
  S.matSuma = matSuma;
  S.matResta = matResta;
  S.matEscalar = matEscalar;
  S.opuesta = opuesta;
  S.matCombina = matCombina;
  S.filaPorColumna = filaPorColumna;
  S.matProd = matProd;
  S.matPor = matPor;
  S.matPorVector = matPorVector;
  S.matProdPasos = matProdPasos;
  S.matPot = matPot;
  S.diagPot = diagPot;
  S.conParentesis = conParentesis;
  S.matPotPasos = matPotPasos;

  /* combinaciones de filas, rango y operaciones elementales */
  S.combFilas = combFilas;
  S.filasIndependientes = filasIndependientes;
  S.gauss = gauss;
  S.rango = rango;
  S.rangoPasos = rangoPasos;
  S.opElemental = opElemental;
  S.det = det;
  S.detPasos = detPasos;
  S.menorMat = menor;

  /* parámetro */
  S.parseMatParam = parseMatParam;
  S.evalMatParam = evalMatParam;
  S.rangoParam = rangoParam;

  /* inversa */
  S.inversa = inversa;
  S.inversaPasos = inversaPasos;
  S.inversa2x2 = inversa2x2;

  /* ecuaciones matriciales */
  S.ecuMatricial = ecuMatricial;
  S.pasoDespeje = pasoDespeje;
  S.TIPOS_ECU = TIPOS_ECU;

  /* geometría del plano (applet «transforma») */
  S.plano = plano;
  S.corte = corte;
  S.rectaDe = rectaDe;
  S.puntoTex = puntoTex;
  S.cumple = cumple;
  S.textoPlano = textoPlano;

  /* utilidades de fracciones */
  S.fracDe = F;
  S.fracTex = fTex;

  S.matricial = true;
  if (S.monta) S.monta();
})();
