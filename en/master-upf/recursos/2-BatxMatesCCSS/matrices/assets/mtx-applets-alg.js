/* =====================================================================
   mtx-applets-alg.js · Tema 1 “Matrices”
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
     4 · geometría del plano que necesita el applet “transforma”:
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
                                 separadores de fila: “;” o salto de línea.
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
                                 para el applet-entrenador “despeja”

   GEOMETRÍA DEL PLANO (para el applet “transforma”)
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
   bien la entrada, con un ejemplo copiable (“Escribe cada fila en una
   línea o separada por ";", y los elementos con espacios: 1 2 3; 4 5 6”).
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
      console.warn('mtx-applets-lin.js needs mtx-applets.js loaded before.');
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

  /* Convierte números, cadenas (“3/4”, “0,5”, “-2”) y Frac en Frac. */
  function F(v) {
    if (v instanceof Frac) return v;
    if (esFrac(v)) return new Frac(v.n, v.d);
    if (typeof v === 'number') {
      if (!isFinite(v)) throw Error('Attempted to use an invalid number (' + v + '). Write numbers like 3, -2, 0.5, or 3/4.');
      if (v === Math.round(v)) return new Frac(Math.round(v));
      return decimalAFrac(String(v));
    }
    if (typeof v === 'string') return numTxtAFrac(v);
    throw Error('I don’t understand the number “' + v + '”. Write an integer (3), a decimal (0.5) or a fraction (3/4).');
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
    if (s === '') throw Error('A number is missing. Write for example 3, -2, 0.5 or 3/4.');
    var m = s.split('/');
    if (m.length > 2) throw Error('“' + t + '” has too many slashes. A fraction is written with a single slash, for example 3/4.');
    if (!/^-?\d+(\.\d+)?$/.test(m[0]) || (m[1] !== undefined && !/^-?\d+(\.\d+)?$/.test(m[1]))) {
      throw Error('I don’t understand the number “' + t + '”. Write an integer (3), a decimal (0.5) or a fraction (3/4).');
    }
    var a = decimalAFrac(m[0]);
    if (m[1] === undefined) return a;
    var b = decimalAFrac(m[1]);
    if (b.n === 0n) throw Error('The denominator of a fraction cannot be 0. Check “' + t + '”.');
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
      throw Error('A matrix needs at least one row. Pass it an array of arrays, for example S.matDe([[1,2],[3,4]]).');
    }
    var c = filas[0].length, i, j;
    var a = [];
    for (i = 0; i < filas.length; i++) {
      if (filas[i].length !== c) {
        throw Error('All rows in the matrix must have the same number of elements: row 1 has ' +
          c + ' and row ' + (i + 1) + ' has ' + filas[i].length + '. ' +
          'If an equation does not have an unknown, write a 0 instead.');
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
      throw Error('The column of independent terms must have as many numbers as equations (' +
        M.f + '). Check the system data.');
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
      throw Error('To multiply two matrices, the number of columns in the first matrix (' + M.c +
        ') must match the number of rows in the second (' + N.f + ').');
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
      throw Error('The vector must have as many components (' + v.length + ') as the matrix has columns (' + M.c + ').');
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
    var pasos = [{ M: A.copia(), op: '', desc: 'Starting matrix.' }];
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
          desc: 'Swap rows ' + (r + 1) + ' and ' + (k + 1) + (eraCero ? ' to have a non-zero pivot.' : ' to work with an integer pivot.')
        });
      }
      for (i = r + 1; i < A.f; i++) {
        if (cero(A.a[i][j])) continue;
        var f = A.a[i][j].entre(A.a[r][j]);
        for (var c2 = 0; c2 < A.c; c2++) A.a[i][c2] = A.a[i][c2].menos(f.por(A.a[r][c2]));
        pasos.push({
          M: A.copia(), op: opTex(i, r, f),
          desc: 'We make the element in row ' + (i + 1) + ', column ' + (j + 1) + ' zero.'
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
            desc: 'Divide row ' + (pr + 1) + ' by its pivot so that it equals 1.'
          });
        }
        for (i = pr - 1; i >= 0; i--) {
          if (cero(A.a[i][pc])) continue;
          var f2 = A.a[i][pc].entre(A.a[pr][pc]);
          for (var c3 = 0; c3 < A.c; c3++) A.a[i][c3] = A.a[i][c3].menos(f2.por(A.a[pr][c3]));
          pasos.push({
            M: A.copia(), op: opTex(i, pr, f2),
            desc: 'We make the element above the pivot in row ' + (i + 1) + ' zero.'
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
      throw Error('Only square matrices have a determinant: this one is ' + M.f + '×' + M.c +
        '. To discuss a system with different number of equations and unknowns use the rank.');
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
      throw Error('The determinant is only calculated for square matrices. This one is ' + M.f + '×' + M.c + '.');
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
     4 · geometría del plano: rectas y cortes (applet “transforma”)
     ================================================================== */
  function rectaDe(a, b, c) {
    if (a && typeof a === 'object' && a.a !== undefined) { c = a.c; b = a.b; a = a.a; }
    var A = F(a), B = F(b), C = F(c === undefined ? 0 : c);
    if (cero(A) && cero(B)) {
      throw Error('A straight line a·x + b·y = c needs either a or b not to be 0. ' +
        'If you write 0x+0y=c you are not describing a line: check the coefficients.');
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
        texto: 'The lines intersect: they meet at a single point.'
      };
    }
    var e1 = A.a.por(B.c).menos(B.a.por(A.c));
    var e2 = A.b.por(B.c).menos(B.b.por(A.c));
    if (cero(e1) && cero(e2)) {
      return {
        tipo: 'coincidentes', x: null, y: null, det: d,
        texto: 'The two equations represent the same line: there are infinitely many common points.'
      };
    }
    return {
      tipo: 'paralelas', x: null, y: null, det: d,
      texto: 'The lines are parallel and distinct: they have no common point.'
    };
  }

  function normInec(q) {
    if (typeof q === 'string') {
      throw Error('In this unit inequalities are described with objects {a, b, c, rel}, ' +
        'for example {a:2, b:1, c:8, rel:"<="} for 2x + y <= 8. They are not read from typed text.');
    }
    if (!q || q.a === undefined || q.b === undefined) {
      throw Error('An inequality is described as {a, b, c, rel}, for example {a:2, b:1, c:8, rel:"<="} ' +
        'for 2x + y <= 8 (the relation can be "<=", "<", ">=", ">" or "=").');
    }
    var rel = q.rel || '<=';
    rel = String(rel).replace('≤', '<=').replace('≥', '>=').replace('=<', '<=').replace('=>', '>=');
    if (['<=', '<', '>=', '>', '='].indexOf(rel) < 0) {
      throw Error('The relation “' + q.rel + '” is not valid. Use "<=", "<", ">=", ">" or "=".');
    }
    var a = F(q.a), b = F(q.b), c = F(q.c === undefined ? 0 : q.c);
    if (cero(a) && cero(b)) {
      throw Error('In the inequality, both unknowns have disappeared (a = b = 0). ' +
        'Write something like x>=0, y>=0 or 2x+3y<=12.');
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
    t = t.replace(/-(?=\s*[\d(a-zA-Z])/g, '−');
    t = t.replace(/\s{2,}/g, ' ').trim();
    return S.esc(t);
  }
  function quitaTex(t) {
    t = t.replace(/\$\$?/g, '');
    t = t.replace(/\{,\}/g, '.');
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
       del eje “y” se coloca en mT + 4 y con 50 rozaba por abajo la caja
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
        throw Error('In this topic the regions are described with objects: ' +
          '{inecs:[{a:1, b:0, c:0, rel:">="}, ...]}. Inequalities written as text are not read.');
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
        throw Error('In this topic “curves” only accepts objects with their own dibuja() method: ' +
          '{curva: miCurva}. To draw straight lines use “rectas” and for polygonal segments “segmentos”.');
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
       Los rótulos “fijos” (números de los ejes, nombres de los ejes,
       leyenda) reservan su caja; los “flotantes” (rectas, curvas,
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
         “y7” ni “x6” pegados. */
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

    var label = o.label || 'Representation on the Cartesian plane';
    if (o.wrap === false) {
      return '<svg role="img" aria-label="' + S.esc(label) + '" viewBox="0 0 ' + W + ' ' + H +
        '" preserveAspectRatio="xMidYMid meet"><title>' + S.esc(label) + '</title>' + b + '</svg>';
    }
    return S.svgWrap(b, W, H, label, o.cap);
  }

  /* ==================================================================
     6 · lectura y construcción de matrices
     ================================================================== */
  var AYUDA_MAT = 'Write each row on a line, or separate rows with “;”, and separate the elements ' +
    'with spaces: <code>1 2 3; 4 5 6</code>. Integers (3), negative numbers (-2), ' +
    'decimals (0.5) and fractions (3/4) are allowed.';
  var AYUDA_TXT = 'Write each row on a line, or separate rows with “;”, and separate elements with ' +
    'spaces: 1 2 3; 4 5 6. Integers (3), negative numbers (-2), decimals ' +
    '(0.5) and fractions (3/4) are allowed.';

  /* Acepta Mat, array de arrays o texto y devuelve siempre una Mat. */
  function mat(A, nombre) {
    nombre = nombre || 'the matrix';
    if (A instanceof Mat) return A;
    if (A && A.a && A.f !== undefined) return new Mat(A.a);
    if (typeof A === 'string') return parseMat(A);
    if (A && A.length) return new Mat(A);
    throw Error('Missing ' + nombre + '. ' + AYUDA_TXT);
  }
  function exigeCuadrada(A, para) {
    A = mat(A);
    if (A.f !== A.c) {
      throw Error('This operation (' + (para || 'the one you asked for') + ') only makes sense for ' +
        'square matrices, and this is ' + A.f + '×' + A.c + '. A square matrix has ' +
        'the same number of rows as columns: for example 1 2; 3 4.');
    }
    return A;
  }

  /* Corta el texto en filas y cada fila en elementos.
     Separadores de fila: “;” o salto de línea.
     Separadores de columna: espacios, tabuladores o comas.
     La coma también puede ser la coma decimal: si la fila usa espacios para
     separar los elementos, “0,5” se lee como el decimal 0,5; si la fila no
     tiene espacios (“1,2,3”), la coma separa columnas. */
  function troceaFilas(txt, ejemplo) {
    var bruto = String(txt === undefined || txt === null ? '' : txt)
      .replace(/[−–—]/g, '-')
      .replace(/[\[\]\{\}\(\)]/g, ' ')
      .replace(/\|/g, ' ')
      .trim();
    if (bruto === '') {
      throw Error('You haven\'t written a matrix. ' + (ejemplo || AYUDA_TXT));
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
      throw Error('I haven\'t found any rows with numbers. ' + (ejemplo || AYUDA_TXT));
    }
    return filas;
  }
  function exigeRectangular(filas) {
    var c = filas[0].length, i;
    for (i = 1; i < filas.length; i++) {
      if (filas[i].length !== c) {
        throw Error('All rows must have the same number of elements: row 1 has ' +
          c + ' and row ' + (i + 1) + ' has ' + filas[i].length + '. ' +
          'If there is nothing in a position, write a 0. ' + AYUDA_TXT);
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
          throw Error('I don’t understand the element “' + filas[i][j] + '” (row ' + (i + 1) +
            ', column ' + (j + 1) + '). ' + AYUDA_TXT);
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
      throw Error('Write the formula of the general element as a function of i and j. ' +
        'Examples: i+j, i*j, i-j, 2i-j, (-1)^(i+j).');
    }
    if (!/^[0-9ij\+\-\*\^\(\)\.\/]*$/.test(s)) {
      var malo = s.split('').filter(function (c) { return !/[0-9ij\+\-\*\^\(\)\.\/]/.test(c); })[0];
      throw Error('The formula cannot contain “' + malo + '”. Use only the letters i and j, ' +
        'numbers and the symbols + - * / ^ ( ). Examples: i+j, i*j, 2i-j, (-1)^(i+j).');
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
          if (cero(d)) throw Error('The formula tries to divide by 0 at position i=' + vi + ', j=' + vj + '.');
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
          throw Error('The exponent of a power must be an integer. Write, for example, (-1)^(i+j).');
        }
        var n = Number(e.n), r = F1(), t;
        if (n < 0) {
          if (cero(b)) throw Error('You cannot raise 0 to a negative exponent.');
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
        if (!come(')')) throw Error('A closing parenthesis is missing in the formula “' + expr + '”.');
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
        throw Error('I don\'t understand the formula “' + expr + '” near position ' + (p + 1) +
          '. Correct examples: i+j, i*j, 2i-j, (-1)^(i+j).');
      }
      return numTxtAFrac(t2);
    }
    var res = expresion();
    if (!fin()) {
      throw Error('There is something extra at the end of the formula “' + expr + '”. Correct examples: ' +
        'i+j, i*j, 2i-j, (-1)^(i+j).');
    }
    return res;
  }
  function matPorFormula(f, c, expr) {
    f = orden(f, 'the number of rows');
    c = orden(c, 'the number of columns');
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
      throw Error((nombre || 'The order') + ' must be a whole number between 1 and 12 (you have written “' + n + '”).');
    }
    return v;
  }

  /* Matrices de referencia --------------------------------------------- */
  function matNula(f, c) {
    f = orden(f, 'the number of rows');
    c = orden(c === undefined ? f : c, 'the number of columns');
    var a = [], i, j;
    for (i = 0; i < f; i++) { a.push([]); for (j = 0; j < c; j++) a[i].push(F0()); }
    return new Mat(a);
  }
  function matIdentidad(n) { return matIdent(orden(n, 'the order of the identity')); }
  function matDiagonal(lista) {
    if (!lista || !lista.length) {
      throw Error('To build a diagonal matrix you need the list of elements on ' +
        'the diagonal, for example S.matDiagonal([2, -1, 5]).');
    }
    var n = lista.length, a = [], i, j;
    for (i = 0; i < n; i++) {
      a.push([]);
      for (j = 0; j < n; j++) a[i].push(i === j ? F(lista[i]) : F0());
    }
    return new Mat(a);
  }
  function matEscalarMat(n, k) {
    n = orden(n, 'the order of the scalar matrix');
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
    f = orden(f, 'the number of rows');
    c = orden(c === undefined ? f : c, 'the number of columns');
    var min = opts.min === undefined ? -5 : Math.round(Number(opts.min));
    var max = opts.max === undefined ? 5 : Math.round(Number(opts.max));
    if (max < min) { var t = min; min = max; max = t; }
    var entera = opts.entera === undefined ? true : !!opts.entera;
    var tipo = opts.tipo || 'cualquiera';
    var CUAD = ['simetrica', 'antisimetrica', 'triangular', 'diagonal', 'regular', 'singular', 'escalar', 'identidad'];
    if (CUAD.indexOf(tipo) >= 0 && f !== c) {
      throw Error('A matrix of type “' + tipo + '” is square: ask for the same number of rows ' +
        'and columns (you have requested ' + f + '×' + c + ').');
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
      throw Error('I don’t know the matrix type “' + tipo + '”. The valid types are: ' +
        'cualquiera, simetrica, antisimetrica, triangular, diagonal, escalar, identidad, regular and singular.');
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
    A = mat(A, 'the first matrix'); B = mat(B, 'the second matrix');
    return A.igual(B);
  }
  function difIguales(A, B) {
    A = mat(A, 'the first matrix'); B = mat(B, 'the second matrix');
    if (A.f !== B.f || A.c !== B.c) {
      throw Error('To compare them element by element, both matrices must have the same ' +
        'dimension: the first is ' + dimTxt(A) + ' and the second ' + dimTxt(B) + '. ' +
        'Two matrices of different dimensions are never equal.');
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
    A = exigeCuadrada(A, 'the trace');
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
    if (r.fila) n.push('row matrix');
    if (r.columna && !(f === 1 && c === 1)) n.push('column matrix');
    if (r.rectangular) n.push('rectangular');
    if (cuad) n.push('square of order ' + f);
    if (r.nula) n.push('zero matrix');
    if (r.triangularSup && !r.diagonal) n.push('upper triangular');
    if (r.triangularInf && !r.diagonal) n.push('lower triangular');
    if (r.diagonal && !r.escalar) n.push('diagonal');
    if (r.escalar && !r.identidad) n.push('scalar');
    if (r.identidad) n.push('identity matrix');
    if (r.simetrica && !r.nula) n.push('symmetric');
    if (r.antisimetrica && !r.nula) n.push('antisymmetric');
    if (r.regular) n.push('regular (has an inverse)');
    if (r.singular) n.push('singular (has no inverse)');
    r.nombres = n;

    /* --- explicaciones: por qué sí y por qué no --- */
    var z = {};
    z.dimension = 'The matrix has ' + f + (f === 1 ? ' row' : ' rows') + ' and ' + c +
      (c === 1 ? ' column' : ' columns') + ', so its dimension is $' + dimTex(A) +
      '$ and has $' + f + '\\cdot' + c + ' = ' + (f * c) + '$ elements.';
    z.cuadrada = cuad
      ? 'Yes: it has as many rows as columns ($' + f + ' = ' + c + '$), so it is square of order $' + f + '$.'
      : 'No: it has ' + f + ' rows and ' + c + ' columns, and $' + f + ' \\ne ' + c + '$.';
    z.fila = r.fila ? 'Yes: it has only one row, so it is a row matrix $1 \\times ' + c + '$.'
      : 'No: it has ' + f + ' rows, and a row matrix has exactly one.';
    z.columna = r.columna ? 'Yes: it has only one column, so it is a column matrix $' + f + ' \\times 1$.'
      : 'No: it has ' + c + ' columns, and a column matrix has exactly one.';
    z.rectangular = r.rectangular ? 'Yes: the number of rows and the number of columns are different.'
      : 'No: since it is square, it is not called rectangular (a square is also a rectangle in geometry, but here the two names are kept separate).';
    z.nula = r.nula ? 'Yes: all its elements are $0$.'
      : (function () {
        var i, j;
        for (i = 0; i < f; i++) for (j = 0; j < c; j++) if (!cero(A.a[i][j])) {
          return 'No: some elements are not zero, for example $' + elemTex(A, i, j) + '$.';
        }
        return 'No.';
      })();
    if (!cuad) {
      z.triangularSup = 'It does not make sense: the upper and lower triangles are defined with respect to the main diagonal, and for that the matrix must be square.';
      z.triangularInf = z.triangularSup;
      z.diagonal = 'No: a diagonal matrix is square, and this one is $' + dimTex(A) + '$.';
      z.escalar = 'No: a scalar matrix is diagonal, and therefore square.';
      z.identidad = 'No: the identity $I_n$ is square, and this one is $' + dimTex(A) + '$.';
      z.simetrica = 'No: to compare $a_{ij}$ with $a_{ji}$ the matrix must be square. Here $A^t$ is $' + A.c + ' \\times ' + A.f + '$, not the same as $A$.';
      z.antisimetrica = z.simetrica;
      z.traspuestaIgual = z.simetrica;
      z.regular = 'Not applicable: only square matrices can have an inverse.';
      z.singular = z.regular;
      z.traza = 'Not applicable: the trace is the sum of the main diagonal of a square matrix.';
    } else {
      z.triangularSup = r.triangularSup
        ? 'Yes: all elements below the main diagonal are $0$.'
        : (function () {
          var i, j;
          for (i = 1; i < f; i++) for (j = 0; j < i; j++) if (!cero(A.a[i][j])) {
            return 'No: below the diagonal we find $' + elemTex(A, i, j) + ' \\ne 0$.';
          }
          return 'No.';
        })();
      z.triangularInf = r.triangularInf
        ? 'Yes: all elements above the main diagonal are $0$.'
        : (function () {
          var i, j;
          for (i = 0; i < f; i++) for (j = i + 1; j < c; j++) if (!cero(A.a[i][j])) {
            return 'No: above the diagonal we find $' + elemTex(A, i, j) + ' \\ne 0$.';
          }
          return 'No.';
        })();
      z.diagonal = r.diagonal
        ? 'Yes: it is both upper and lower triangular, that is, every element off the main diagonal is $0$.'
        : 'No: to be diagonal, every element off the main diagonal must be zero, and that is not the case here.';
      z.escalar = r.escalar
        ? 'Yes: it is diagonal and all the diagonal elements are equal to $' + fTex(A.a[0][0]) + '$, i.e. $A = ' + fTex(A.a[0][0]) + ' I_{' + f + '}$.'
        : (r.diagonal
          ? 'No: it is diagonal, but the diagonal elements are not all equal ($' + fTex(A.a[0][0]) + '$ and $' + fTex(A.a[1][1]) + '$).'
          : 'No: a scalar matrix is diagonal with all diagonal elements equal.');
      z.identidad = r.identidad
        ? 'Yes: it is diagonal and all the diagonal elements are $1$: it is $I_{' + f + '}$.'
        : (r.escalar
          ? 'No: it is scalar, but the diagonal elements are $' + fTex(A.a[0][0]) + '$, not $1$.'
          : 'No: the identity has ones on the main diagonal and zeros everywhere else.');
      var fs = falloSimetria(A, 1);
      z.simetrica = r.simetrica
        ? 'Yes: $a_{ij} = a_{ji}$ in every position, that is, $A^t = A$.'
        : 'No: $a_{' + (fs.i + 1) + (fs.j + 1) + '} = ' + fTex(A.a[fs.i][fs.j]) + '$ but $a_{' +
          (fs.j + 1) + (fs.i + 1) + '} = ' + fTex(A.a[fs.j][fs.i]) + '$, and they should be equal.';
      z.traspuestaIgual = z.simetrica;
      var fa = falloSimetria(A, -1);
      z.antisimetrica = r.antisimetrica
        ? 'Yes: $a_{ij} = -a_{ji}$ in every position (so the main diagonal is all zeros): $A^t = -A$.'
        : (fa.i === fa.j
          ? 'No: in an antisymmetric matrix the diagonal is all zeros, but here $' + elemTex(A, fa.i, fa.i) + ' \\ne 0$.'
          : 'No: $a_{' + (fa.i + 1) + (fa.j + 1) + '} = ' + fTex(A.a[fa.i][fa.j]) + '$ and $a_{' +
            (fa.j + 1) + (fa.i + 1) + '} = ' + fTex(A.a[fa.j][fa.i]) + '$, but it should be $a_{ij} = -a_{ji}$.');
      z.regular = r.regular
        ? 'Yes: $\\det(A) = ' + fTex(r.det) + ' \\ne 0$ and $\\operatorname{rank}(A) = ' + f + '$, the order of the matrix, so $A^{-1}$ exists.'
        : 'No: $\\det(A) = 0$ and $\\operatorname{rank}(A) = ' + r.rango + ' < ' + f + '$, so $A^{-1}$ does not exist.';
      z.singular = r.singular
        ? 'Yes, its determinant is $0$, so it has no inverse. Its rows are linearly dependent.'
        : 'No, its determinant is $' + fTex(r.det) + ' \\ne 0$, so it is regular and has an inverse.';
      z.traza = 'The trace is the sum of the main diagonal: $\\operatorname{tr}(A) = ' + fTex(r.traza) + '$.';
    }
    z.rango = 'The rank is $\\operatorname{rank}(A) = ' + r.rango + '$: it is the number of ' +
      'linearly independent rows, and it always satisfies $\\operatorname{rank}(A) \\le \\min(' + f + ',\\ ' + c + ') = ' +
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
    A = exigeCuadrada(A, 'decomposition into symmetric and antisymmetric parts');
    var T = matTrans(A);
    var med = new Frac(1, 2);
    var S1 = matEscalar(matSuma(A, T), med);
    var H1 = matEscalar(matResta(A, T), med);
    var pasos = [
      { desc: 'We start with the matrix $A$ and calculate its transpose $A^t$.',
        tex: 'A = ' + matTex(A) + ' \\qquad A^t = ' + matTex(T) },
      { desc: 'The <strong>symmetric part</strong> is the half-sum of $A$ and $A^t$.',
        tex: 'S = \\tfrac{1}{2}\\left(A + A^t\\right) = \\tfrac{1}{2}' + matTex(matSuma(A, T)) + ' = ' + matTex(S1) },
      { desc: 'The <strong>antisymmetric part</strong> is the half-difference.',
        tex: 'H = \\tfrac{1}{2}\\left(A - A^t\\right) = \\tfrac{1}{2}' + matTex(matResta(A, T)) + ' = ' + matTex(H1) },
      { desc: 'Adding them gives back $A$, because $\\tfrac{1}{2}(A+A^t) + \\tfrac{1}{2}(A-A^t) = A$.',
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
      throw Error('You can\'t ' + (op || 'add') + ': the first matrix is ' + dimTxt(A) +
        ' and the second is ' + dimTxt(B) + '. To ' + (op || 'add') + ' two matrices, both must ' +
        'have the SAME dimension, because the operation is done element by element. ' +
        'Write both with ' + A.f + ' rows and ' + A.c + ' columns, for example ' +
        matTxt(A) + ' and another just as big.');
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
    A = mat(A, 'the first matrix'); B = mat(B, 'the second matrix');
    exigeMismaDim(A, B, 'add');
    return porElementos(A, B, function (x, y) { return x.mas(y); });
  }
  function matResta(A, B) {
    A = mat(A, 'the first matrix'); B = mat(B, 'the second matrix');
    exigeMismaDim(A, B, 'subtract');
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
    A = mat(A, 'the first matrix'); B = mat(B, 'the second matrix');
    exigeMismaDim(A, B, 'combine linearly');
    return matSuma(matEscalar(A, F(al === undefined ? 1 : al)), matEscalar(B, F(be === undefined ? 1 : be)));
  }

  /* Vector fila o columna a partir de arrays, texto o matrices 1xn / nx1 */
  function vectorDe(v, nombre) {
    nombre = nombre || 'the vector';
    if (typeof v === 'string') v = parseMat(v);
    if (v && v.a && v.f !== undefined) {
      if (v.f === 1) return v.a[0].slice();
      if (v.c === 1) return v.col(0).slice();
      throw Error(nombre + ' must be a row matrix ($1 \\times n$) or a column matrix ' +
        '($n \\times 1$), and the one you wrote is ' + dimTxt(v) + '.');
    }
    if (v && v.length) return v.map(function (x) { return F(x); });
    throw Error('Missing ' + nombre + '. Write your elements separated by spaces: 1 2 3.');
  }
  /* Producto de una fila por una columna: el ladrillo del producto de matrices */
  function filaPorColumna(fila, col) {
    var u = vectorDe(fila, 'the row'), v = vectorDe(col, 'the column');
    if (u.length !== v.length) {
      throw Error('The row has ' + u.length + ' element' + (u.length === 1 ? '' : 's') +
        ' and column ' + v.length + ': they cannot be paired. The product of a row matrix ' +
        '$1 \\times n$ by a column matrix $n \\times 1$ needs the SAME number $n$ in both. ' +
        'Add or remove items until the lengths match.');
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
      /* Los productos negativos van entre paréntesis: “8 + (−5)” y no
         “8 + -5” (S.sumandosTex vive en el núcleo mtx-applets.js). */
      tex: sumandos + ' = ' + S.sumandosTex(pasos.map(function (p) { return fTex(p.prod); })) + ' = ' + fTex(total),
      texCorto: sumandos + ' = ' + fTex(total),
      n: u.length, fila: u, columna: v
    };
  }

  function matProd(A, B) {
    A = mat(A, 'the first matrix'); B = mat(B, 'the second matrix');
    if (A.c !== B.f) {
      throw Error('Cannot multiply ' + dimTxt(A) + ' by ' + dimTxt(B) + ': the number of ' +
        'COLUMNS of the first (' + A.c + ') must match the number of rows in the second (' +
        B.f + ') must match the number of ROWS of the second. Remember $(m \\times n)\\cdot(n \\times p) = m \\times p$: try a ' +
        'second matrix with ' + A.c + ' rows.');
    }
    return matPor(A, B);
  }
  function matProdPasos(A, B) {
    A = mat(A, 'the first matrix'); B = mat(B, 'the second matrix');
    var dimT = '(' + A.f + '\\times' + A.c + ')\\cdot(' + B.f + '\\times' + B.c + ')';
    if (A.c !== B.f) {
      return {
        P: null, celdas: [], compatible: false,
        dimTex: dimT,
        motivo: 'These matrices cannot be multiplied in that order: the first has ' + A.c +
          ' columns and the second ' + B.f + ' rows. They need to match.'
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
    A = exigeCuadrada(A, 'the power of a matrix');
    var e = Number(n);
    if (!isFinite(e) || e !== Math.round(e) || e < 0) {
      throw Error('The exponent of a power of matrices must be a natural number ' +
        '(0, 1, 2, 3, …). You have written ”' + n + '”. By definition $A^0 = I$ and $A^{k+1} = A^k \\cdot A$.');
    }
    if (e > 60) {
      throw Error('The exponent ' + e + ' is too large to calculate. ' +
        'Try an exponent less than 60 and look for the power pattern.');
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
    A = exigeCuadrada(A, 'the powers of a matrix');
    var e = Number(n === undefined ? 4 : n);
    if (!isFinite(e) || e !== Math.round(e) || e < 1 || e > 20) {
      throw Error('For the power table choose an integer exponent between 1 and 20 (you have written “' + n + '”).');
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
      patron = 'The matrix is nilpotent: $A^{' + indice + '} = 0$, and from then on all ' +
        'the following powers are the zero matrix.';
    } else if (idempotente) {
      patron = 'The matrix is idempotent: $A^2 = A$, so $A^n = A$ for every $n \\ge 1$.';
    } else if (periodo !== null && desde === 0) {
      patron = 'The powers are periodic with period ' + periodo + ': $A^{' + periodo + '} = I$, ' +
        'so $A^{n}$ depends only on the remainder when $n$ is divided by ' + periodo + '.';
    } else if (periodo !== null) {
      patron = 'The powers repeat from $A^{' + desde + '}$ with period ' + periodo +
        ': $A^{n+' + periodo + '} = A^{n}$ for $n \\ge ' + desde + '$.';
    } else if (diagonal) {
      patron = 'The matrix is diagonal: to raise it to a power, raise each diagonal entry, $A^n = ' +
        diagPot(A, 'n') + '$.';
    } else if (lineal) {
      patron = 'Since $(A-I)^2 = 0$, we have $A^n = I + n(A-I)$. Proof by induction: writing ' +
        '$N = A - I$, if $A^k = I + kN$, then $A^{k+1} = (I+kN)(I+N) = I + (k+1)N + kN^2 = I + (k+1)N$.';
    } else if (lambda !== null) {
      patron = 'Since $A^2 = ' + conParentesis(lambda) + 'A$, every new power multiplies by $' +
        fTex(lambda) + '$ once more: $A^n = ' + conParentesis(lambda) + '^{\\,n-1}A$.';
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
      throw Error('Indicate the row you want to study by its number, counting from 0: ' +
        'from 0 to ' + (A.f - 1) + ' (The matrix has ' + A.f + ' rows). You have written “' + i + '”.');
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
          ? 'The matrix has a single row and it is the zero row: it is the empty linear combination, with all coefficients zero.'
          : 'The matrix has a single row and it is not zero: there are no other rows to combine it with, so it is independent.'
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
        explicacion: 'Row $F_{' + (idx + 1) + '}$ is <strong>not</strong> a linear combination of the others: ' +
          'the system it sets up, $x_1F_1 + \\dots = F_{' + (idx + 1) + '}$, is inconsistent, ' +
          'so there are no coefficients that work. That row provides new information.'
      };
    }
    for (k = 0; k < otras.length; k++) coef[otras[k]] = res.sol[k];
    var tx = 'F_{' + (idx + 1) + '} = ' + filaTex(coef, coef.map(function (_, q) { return q; }));
    return {
      dependiente: true, coef: coef, tex: tx,
      explicacion: 'Yes: the row $F_{' + (idx + 1) + '}$ is a linear combination of the others, with ' +
        '$' + tx + '$. Since it provides no new information, it can be removed without changing the rank.'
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
      resumen: 'Row reduction leaves ' + G.rango + ' non-zero row' + (G.rango === 1 ? '' : 's') +
        ' and ' + nulas.length + ' zero row' +
        (nulas.length === 1 ? '' : 's') +
        ', so $\\operatorname{rank}(A) = ' + G.rango + '$.'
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
      return cual + ' (' + humano(x) + ') does not exist: this matrix has ' + A.f +
        ' row' + (A.f === 1 ? '' : 's') + ', numbered from 1 to ' + A.f + '.';
    }
    if (['cambiar', 'multiplicar', 'sumar'].indexOf(tipo) < 0) {
      return malo('I don’t know the operation “' + op.tipo + '”. The elementary row operations are ' +
        'three: "cambiar" (swap two rows), "multiplicar" (multiply a row by a non-zero number) and ' +
        '"sumar" (add to a row a multiple of another).');
    }
    if (!existe(i)) {
      return malo(noExiste('The chosen row Fi', op.i));
    }
    var k, c2;
    if (tipo === 'cambiar') {
      if (!existe(j)) return malo(noExiste('The chosen second row Fj', op.j));
      if (i === j) return malo('To swap two rows, they must be two different rows.');
      var t = A.a[i]; A.a[i] = A.a[j]; A.a[j] = t;
      return {
        M: A, valida: true, error: null,
        tex: 'F_{' + (i + 1) + '} \\leftrightarrow F_{' + (j + 1) + '}',
        desc: 'Swap rows ' + (i + 1) + ' and ' + (j + 1) + '. The rank does not change.'
      };
    }
    if (tipo === 'multiplicar') {
      try { k = F(op.k); } catch (e) { return malo(e.message); }
      if (cero(k)) {
        return malo('Multiplying a row by 0 is NOT an elementary operation: the row becomes ' +
          'the zero row and the rank may decrease. The number you multiply by must not be 0.');
      }
      for (c2 = 0; c2 < A.c; c2++) A.a[i][c2] = A.a[i][c2].por(k);
      return {
        M: A, valida: true, error: null,
        tex: 'F_{' + (i + 1) + '} \\to ' + (igualF(k, F1()) ? '' : fTex(k)) + 'F_{' + (i + 1) + '}',
        desc: 'Multiply row ' + (i + 1) + ' by $' + fTex(k) + ' \\ne 0$. The rank does not change.'
      };
    }
    if (!existe(j)) return malo(noExiste('The row Fj being added', op.j));
    if (i === j) {
      return malo('You can\'t add to row ' + (i + 1) + ' a multiple of itself: choose another row. ' +
        'The valid operation is $F_i \\to F_i + kF_j$ with $i \\ne j$.');
    }
    try { k = F(op.k === undefined ? 1 : op.k); } catch (e) { return malo(e.message); }
    for (c2 = 0; c2 < A.c; c2++) A.a[i][c2] = A.a[i][c2].mas(k.por(A.a[j][c2]));
    var sgn = negat(k) ? ' - ' : ' + ';
    var ab = absF(k);
    var cuerpo = (ab.n === 1n && ab.d === 1n) ? '' : fTex(ab);
    return {
      M: A, valida: true, error: null,
      tex: 'F_{' + (i + 1) + '} \\to F_{' + (i + 1) + '}' + sgn + cuerpo + 'F_{' + (j + 1) + '}',
      desc: 'To row ' + (i + 1) + ' we add ' + (cero(k) ? '0 times' : '$' + fTex(k) + '$ times') +
        ' row ' + (j + 1) + '. The rank does not change.'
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
    var filas = troceaFilas(txt, 'Write each row in a line or separated by ‘;’: ' +
      '1 ' + letra + ' 0; ' + letra + ' 1 2. Elements can be numbers or expressions ' +
      'in ' + letra + ' (for example ' + letra + '-1, 2' + letra + ', ' + letra + '^2).');
    var c = exigeRectangular(filas);
    var A = [], i, j;
    for (i = 0; i < filas.length; i++) {
      var fila = [];
      for (j = 0; j < filas[i].length; j++) {
        var t = filas[i][j].replace(/^\+/, '');
        try {
          fila.push(S.pRecorta(S.parsePol(t, letra)));
        } catch (e) {
          throw Error('I don’t understand the element “' + filas[i][j] + '” (row ' + (i + 1) + ', column ' +
            (j + 1) + '). It can be a number (3, -2, 1/2) or an expression in ' + letra +
            ' such as ' + letra + ', ' + letra + '-1, 2' + letra + '+3 or ' + letra + '^2.');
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
    throw Error('To study the rank with a parameter, give me the matrix read with ' +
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
      tex: function () { return t + '\\ldots'; },
      txt: function () { return t.replace('-', '\u2212') + '…'; },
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

  /* "of order 3" or "of orders 2 and 3": the minors that vanish if the rank drops to r */
  function ordenesNulos(r, g) {
    var a = [], o;
    for (o = r + 1; o <= g; o++) a.push(o);
    return a.length > 1 ? 'of orders ' + a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : 'of order ' + g;
  }

  function rangoParam(A, letra) {
    var Q = polMat(A);
    if (letra) Q.letra = String(letra).toLowerCase();
    var L = Q.letra;
    var maxr = Math.min(Q.f, Q.c);
    /* 1 · rango genérico: se prueban valores “de prueba” y se toma el mayor */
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
        explicacion: 'Substituting $' + cr.tex + '$, the minors that vanish are all those ' + ordenesNulos(cr.rango, generico) +
          ', so $\\operatorname{rank}(A) = ' + cr.rango + '$: some row becomes a ' +
          'linear combination of the others.'
      });
    });
    if (criticos.length) {
      cond = criticos.map(function (cr) { return L + ' \\ne ' + fTex(cr.valor); }).join(' \\text{ and } ');
    } else {
      cond = L + ' \\in \\mathbb{R}';
    }
    tabla.push({
      caso: criticos.length ? '$' + cond + '$' : 'for any value of $' + L + '$',
      condicion: cond,
      rango: generico,
      explicacion: generico === 0 ? 'All the entries are zero, so the rank is 0.' : 'In the general case there is a minor of order ' + generico + ' other than zero, ' +
        'so the rank is the maximum possible here: $\\operatorname{rank}(A) = ' + generico + '$.'
    });
    var tex = criticos.length
      ? '\\operatorname{rank}(A) = ' + generico + ' \\text{ if } ' + cond + '; \\quad ' +
        criticos.map(function (cr) {
          return '\\operatorname{rank}(A) = ' + cr.rango + ' \\text{ if } ' + cr.tex;
        }).join('; \\quad ')
      : '\\operatorname{rank}(A) = ' + generico + ' \\text{ for all } ' + L;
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
        motivo: 'Only square matrices can have an inverse, and this one is ' + dimTxt(B) +
          '. The inverse must satisfy $A\\cdot A^{-1} = A^{-1}\\cdot A = I$, and that requires the same ' +
          'number of rows as columns.'
      };
    }
    var n = B.f, r = rango(B);
    if (r < n) {
      return {
        existe: false, inv: null, rango: r, orden: n, det: det(B),
        motivo: 'The matrix is singular: $\\det(A) = 0$ and $\\operatorname{rank}(A) = ' + r + ' < ' + n +
          '$. Its rows are linearly dependent, so there is no matrix $X$ with ' +
          '$A\\cdot X = I$: it has no inverse.'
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
      throw Error('To write the augmented matrix $(A\\mid B)$ both matrices must have the ' +
        'same number of rows: $A$ has ' + A.f + ' and $B$ has ' + B.f + '.');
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
    var B = exigeCuadrada(A, 'the calculation of the inverse');
    var n = B.f;
    var amp = matPegada(B, matIdent(n));
    var G = gauss(amp, { aug: n, jordan: true });
    var izq = bloqueIzquierdo(G.fin, n);
    var existe = izq.igual(matIdent(n));
    var pasos = G.pasos.map(function (p, idx) {
      return {
        M: p.M, op: p.op,
        desc: idx === 0
          ? 'We write the augmented matrix $(A\\mid I)$: $A$ on the left and the identity on the right.'
          : p.desc
      };
    });
    if (!existe) {
      return {
        existe: false, inv: null, pasos: pasos, comprobacion: null,
        rango: rango(B), orden: n,
        motivo: 'A row of zeros has appeared on the left side during the process: it is ' +
          'impossible to reach $(I\\mid A^{-1})$. The matrix is singular ($\\det(A) = 0$) and has no inverse.'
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
      throw Error('This quick formula is valid ONLY for matrices of order 2, and yours is ' +
        dimTxt(B) + '. For larger orders use Gauss-Jordan (S.inversaPasos).');
    }
    var a = B.a[0][0], b = B.a[0][1], c = B.a[1][0], d = B.a[1][1];
    var D = a.por(d).menos(b.por(c));
    if (cero(D)) {
      return {
        existe: false, det: D, inv: null,
        tex: '\\det(A) = ' + prodTex([a, d]) + ' - ' + prodTex([b, c]) + ' = 0',
        motivo: 'The determinant $ad - bc$ equals $0$, and the formula asks you to divide by it: ' +
          'the matrix is singular and has no inverse.'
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
  var AVISO_DIVISION = 'Remember that <strong>matrices cannot be divided</strong>: there is no ' +
    '“$B/A$”. The only thing you can do is multiply by the inverse $A^{-1}$, and since the ' +
    'matrix product is not commutative, you must do it <em>on the same side</em> of both members.';

  function ecuMatricial(tipo, A, B, C) {
    tipo = String(tipo || '').replace(/\s+/g, '').toUpperCase();
    if (TIPOS_ECU.indexOf(tipo) < 0) {
      throw Error('I don’t know the equation “' + tipo + '”. The types available are: ' +
        TIPOS_ECU.join(', ') + '. Write it as it is, for example "AX+B=C".');
    }
    var MA = mat(A, 'matrix A');
    var MB = B === undefined || B === null ? null : mat(B, 'matrix B');
    var MC = C === undefined || C === null ? null : mat(C, 'matrix C');
    var pasos = [], lado = 'izquierda';
    function no(motivo) {
      return { ok: false, X: null, tipo: tipo, pasos: pasos, lado: lado, motivo: motivo, comprobacion: null };
    }
    function nota(desc, tx) { pasos.push({ desc: desc, tex: tx || '' }); }

    if (!MB) return no('The matrix $B$ of the equation is missing.');
    if ((tipo === 'AX+B=C' || tipo === 'XA+B=C' || tipo === 'AXB=C') && !MC) {
      return no('This equation also needs the matrix $C$ on the right-hand side.');
    }
    var X, inv, invB, D, IA;
    nota('Write the equation with the data.', ecuTexto(tipo, MA, MB, MC));
    nota('The goal is <strong>to solve for $X$</strong>. ' + AVISO_DIVISION);

    if (tipo === 'AX=B' || tipo === 'AX+B=C') {
      lado = 'izquierda';
      if (tipo === 'AX+B=C') {
        if (MB.f !== MC.f || MB.c !== MC.c) {
          return no('To move $B$ to the other side, $B$ and $C$ must have the same dimension: ' +
            'they are now ' + dimTxt(MB) + ' and ' + dimTxt(MC) + '.');
        }
        D = matResta(MC, MB);
        nota('First we move $B$ to the right-hand side by <em>subtracting it</em> from both sides: ' +
          'matrix addition behaves like addition of numbers.',
          'A X = C - B = ' + matTex(D));
      } else {
        D = MB;
      }
      inv = inversa(MA);
      if (!inv.existe) return no(inv.motivo);
      if (MA.c !== D.f) {
        return no('The dimensions don\'t fit: $A$ is ' + dimTxt(MA) + ' and the right-hand side is ' +
          dimTxt(D) + '. In $AX = B$, $A$ must have as many columns as $X$ has rows, ' +
          'and $B$ must have as many rows as $A$.');
      }
      nota('$X$ is multiplied by $A$ <strong>on the left</strong>, so we multiply ' +
        'both sides by $A^{-1}$ <strong>on the left</strong>: if we did it on the ' +
        'right, $A^{-1}$ would not be next to $A$ and nothing would simplify.',
        'A^{-1}\\,(A X) = A^{-1}\\,' + (tipo === 'AX=B' ? 'B' : '(C-B)'));
      nota('By associativity, $A^{-1}A = I$ and $IX = X$.',
        '(A^{-1}A)X = I X = X');
      nota('We calculate the inverse by Gauss-Jordan.', 'A^{-1} = ' + matTex(inv.inv));
      X = matPor(inv.inv, D);
      nota('And we multiply, keeping the factors in the right order.',
        'X = A^{-1}\\,' + (tipo === 'AX=B' ? 'B' : '(C-B)') + ' = ' + matTex(inv.inv) + matTex(D) + ' = ' + matTex(X));
    } else if (tipo === 'XA=B' || tipo === 'XA+B=C') {
      lado = 'derecha';
      if (tipo === 'XA+B=C') {
        if (MB.f !== MC.f || MB.c !== MC.c) {
          return no('To move $B$ to the other side, $B$ and $C$ must have the same dimension: ' +
            'they are now ' + dimTxt(MB) + ' and ' + dimTxt(MC) + '.');
        }
        D = matResta(MC, MB);
        nota('We move $B$ to the right-hand side by subtracting it from both sides.',
          'X A = C - B = ' + matTex(D));
      } else {
        D = MB;
      }
      inv = inversa(MA);
      if (!inv.existe) return no(inv.motivo);
      if (D.c !== MA.f) {
        return no('The dimensions don\'t fit: the right-hand side is ' + dimTxt(D) + ' and $A$ is ' +
          dimTxt(MA) + '. In $XA = B$, $B$ must have as many columns as $A$ has rows.');
      }
      nota('Now $X$ is multiplied by $A$ <strong>on the right</strong>, so we have to ' +
        'multiply both sides by $A^{-1}$ <strong>on the right</strong>. Multiplying on ' +
        'the left would be a classic mistake: $A^{-1}XA$ does not simplify.',
        '(X A)\\,A^{-1} = ' + (tipo === 'XA=B' ? 'B' : '(C-B)') + '\\,A^{-1}');
      nota('By associativity, $AA^{-1} = I$ and $XI = X$.', 'X(AA^{-1}) = X I = X');
      nota('We calculate the inverse by Gauss-Jordan.', 'A^{-1} = ' + matTex(inv.inv));
      X = matPor(D, inv.inv);
      nota('And we multiply, putting $A^{-1}$ on the right.',
        'X = ' + (tipo === 'XA=B' ? 'B' : '(C-B)') + '\\,A^{-1} = ' + matTex(D) + matTex(inv.inv) + ' = ' + matTex(X));
    } else if (tipo === 'AXB=C') {
      lado = 'ambos';
      inv = inversa(MA); invB = inversa(MB);
      if (!inv.existe) return no('We cannot solve for $X$: ' + inv.motivo);
      if (!invB.existe) return no('We cannot solve for $X$: the matrix $B$ is not invertible either. ' + invB.motivo);
      if (MA.c !== MC.f || MB.f !== MC.c) {
        return no('The dimensions don\'t fit in $AXB = C$: with $A$ of size ' + dimTxt(MA) + ', $B$ ' +
          dimTxt(MB) + ' and $C$ of size ' + dimTxt(MC) + ' the product $AXB$ cannot give $C$.');
      }
      nota('$X$ has a factor on each side, so we need <strong>two</strong> ' +
        'multiplications: by $A^{-1}$ on the left and by $B^{-1}$ on the right.',
        'A^{-1}(A X B)B^{-1} = A^{-1} C B^{-1}');
      nota('The factors are simplified from the inside out: $A^{-1}A = I$ and $BB^{-1} = I$.',
        '(A^{-1}A)X(BB^{-1}) = I X I = X');
      nota('We calculate the two inverses.', 'A^{-1} = ' + matTex(inv.inv) + ' \\qquad B^{-1} = ' + matTex(invB.inv));
      X = matPor(matPor(inv.inv, MC), invB.inv);
      nota('And we multiply in the right order: $A^{-1}$ in front and $B^{-1}$ behind.',
        'X = A^{-1} C B^{-1} = ' + matTex(X));
    } else {                                        /* AX = B + X */
      lado = 'izquierda';
      if (MA.f !== MA.c) return no('In $AX = B + X$ the matrix $A$ must be square, but it is ' + dimTxt(MA) + '.');
      IA = matResta(MA, matIdent(MA.f));
      nota('Here the unknown appears on both sides. Group the terms: move $X$ to the left ' +
        'and take $X$ out as a common factor <strong>on the right</strong>, which is the side on which it ' +
        'is multiplied.',
        'A X - X = B \\;\\Rightarrow\\; (A - I)X = B');
      nota('Careful: the common factor is not $A - 1$ but $A - I$; the “one” for matrices is the ' +
        'identity, because $X = IX$.', 'A - I = ' + matTex(IA));
      inv = inversa(IA);
      if (!inv.existe) {
        return no('The matrix $A - I$ is singular ($\\det(A-I) = 0$), so we cannot solve for $X$ ' +
          'by multiplying by its inverse: the equation does not have a unique solution.');
      }
      nota('We multiply by $(A-I)^{-1}$ on the left.', '(A-I)^{-1}(A-I)X = (A-I)^{-1}B');
      nota('We calculate the inverse.', '(A-I)^{-1} = ' + matTex(inv.inv));
      X = matPor(inv.inv, MB);
      nota('And we get the solution.', 'X = (A-I)^{-1}B = ' + matTex(X));
    }

    var comp = compruebaEcu(tipo, MA, MB, MC, X);
    nota('<strong>Check:</strong> we substitute the $X$ we obtained into the original equation.', comp.tex);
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
      motivo: ok2 ? null : 'Substituting does not give the right-hand side: check the order of the products.'
    };
  }

  /* Entrenador de despeje: preguntas de opción múltiple por tipo */
  function pasoDespeje(tipo) {
    tipo = String(tipo || '').replace(/\s+/g, '').toUpperCase();
    if (TIPOS_ECU.indexOf(tipo) < 0) {
      throw Error('There are no questions for “' + tipo + '”. Choose one of these types: ' + TIPOS_ECU.join(', ') + '.');
    }
    var NO_DIV = 'Matrices cannot be divided: $B/A$ does not exist. You can only multiply by $A^{-1}$.';
    var base = {
      'AX=B': [
        { enunciado: 'In $AX = B$ (with $A$ regular), what is the first step to solve for $X$?',
          opciones: ['Divide both sides by $A$', 'Multiply both sides by $A^{-1}$ on the left',
            'Multiply both sides by $A^{-1}$ on the right', 'Subtract $A$ from both sides'],
          correcta: 1,
          porque: NO_DIV + ' As $A$ multiplies $X$ on the left, we have to multiply by $A^{-1}$ on the left: $A^{-1}AX = A^{-1}B$.' },
        { enunciado: 'What does $A^{-1}(AX)$ simplify to?',
          opciones: ['$X$', '$A^{-1}X$', '$I$', 'It cannot be simplified'],
          correcta: 0,
          porque: 'By associativity, $A^{-1}(AX) = (A^{-1}A)X = IX = X$.' },
        { enunciado: 'So the solution is...',
          opciones: ['$X = BA^{-1}$', '$X = A^{-1}B$', '$X = \\dfrac{B}{A}$', '$X = B - A$'],
          correcta: 1,
          porque: 'The order matters: $A^{-1}$ goes in front of $B$, because we multiplied on the left. In general $A^{-1}B \\ne BA^{-1}$.' }
      ],
      'XA=B': [
        { enunciado: 'In $XA = B$ (with $A$ regular), on which side do we multiply by $A^{-1}$?',
          opciones: ['On the left', 'On the right', 'The product is commutative', 'You divide by $A$'],
          correcta: 1,
          porque: 'Now $A$ is to the right of $X$, so we must multiply by $A^{-1}$ on the right: $XAA^{-1} = BA^{-1}$. The matrix product is NOT commutative.' },
        { enunciado: 'What does $X(AA^{-1})$ simplify to?',
          opciones: ['$X$', '$A^{-1}X$', '$XA$', '$I$'],
          correcta: 0,
          porque: '$AA^{-1} = I$ and $XI = X$.' },
        { enunciado: 'The solution is...',
          opciones: ['$X = A^{-1}B$', '$X = BA^{-1}$', '$X = B/A$', '$X = AB^{-1}$'],
          correcta: 1,
          porque: 'Since we multiplied on the right, $A^{-1}$ goes after $B$: $X = BA^{-1}$.' }
      ],
      'AX+B=C': [
        { enunciado: 'In $AX + B = C$, what do we do first?',
          opciones: ['Multiply by $A^{-1}$', 'Subtract $B$ from both sides', 'Divide by $A$', 'Add $I$'],
          correcta: 1,
          porque: 'Matrix addition behaves like addition of numbers: $B$ moves to the other side by subtracting, leaving $AX = C - B$.' },
        { enunciado: 'Then, in $AX = C - B$, we multiply by $A^{-1}$…',
          opciones: ['on the left', 'on the right', 'on both sides at the same time', 'there is no need'],
          correcta: 0,
          porque: '$A$ multiplies $X$ on the left, so $A^{-1}$ must come in on the left: $X = A^{-1}(C-B)$.' },
        { enunciado: 'Is it right to write $X = (C-B)A^{-1}$?',
          opciones: ['Yes, it\'s the same', 'No: the product is not commutative', 'Only if $A$ is symmetric', 'Only if $B = 0$'],
          correcta: 1,
          porque: 'In general $A^{-1}(C-B) \\ne (C-B)A^{-1}$. The side on which you multiply is part of the answer.' }
      ],
      'XA+B=C': [
        { enunciado: 'In $XA + B = C$, what is the correct sequence?',
          opciones: ['Subtract $B$ and multiply by $A^{-1}$ on the right',
            'Subtract $B$ and multiply by $A^{-1}$ on the left',
            'Divide by $A$ and subtract $B$', 'Multiply by $A^{-1}$ and then add $B$'],
          correcta: 0,
          porque: 'First $XA = C - B$; and since $A$ is to the right of $X$, we multiply by $A^{-1}$ on the right: $X = (C-B)A^{-1}$.' },
        { enunciado: 'What is the mistake in writing $X = A^{-1}(C-B)$?',
          opciones: ['None', 'Multiplying on the wrong side', 'Forgetting to subtract $B$', 'You divide by $A$'],
          correcta: 1,
          porque: 'Multiplying on the left would give $A^{-1}XA$, which does not simplify. You must multiply on the side where $A$ is.' }
      ],
      'AXB=C': [
        { enunciado: 'In $AXB = C$ (with $A$ and $B$ regular), how many multiplications by inverses are needed?',
          opciones: ['One, by $A^{-1}$', 'One, by $B^{-1}$', 'Two: by $A^{-1}$ on the left and by $B^{-1}$ on the right', 'None: you divide by $AB$'],
          correcta: 2,
          porque: 'Each factor is removed on its own side: $A^{-1}(AXB)B^{-1} = A^{-1}CB^{-1}$, leaving $X = A^{-1}CB^{-1}$.' },
        { enunciado: 'The correct solution is...',
          opciones: ['$X = A^{-1}CB^{-1}$', '$X = B^{-1}CA^{-1}$', '$X = C A^{-1}B^{-1}$', '$X = (AB)^{-1}C$'],
          correcta: 0,
          porque: 'The order is compulsory: $A^{-1}$ in front (it came from the left) and $B^{-1}$ behind (it came from the right).' }
      ],
      'AX=B+X': [
        { enunciado: 'In $AX = B + X$, how do we group the unknown?',
          opciones: ['$AX - X = B$ and then $(A - I)X = B$', '$AX - X = B$ and then $(A - 1)X = B$',
            '$X$ is moved across as a factor', 'It cannot be grouped'],
          correcta: 0,
          porque: 'Take $X$ out as a common factor on the right, using $X = IX$: $AX - IX = (A - I)X = B$. The “one” for matrices is the identity $I$, not the number 1.' },
        { enunciado: 'If $A - I$ is regular, then...',
          opciones: ['$X = B(A-I)^{-1}$', '$X = (A-I)^{-1}B$', '$X = B - A + I$', 'There is no solution'],
          correcta: 1,
          porque: 'The matrix $A - I$ multiplies $X$ on the left, so its inverse goes on the left: $X = (A-I)^{-1}B$.' }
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

  /* geometría del plano (applet “transforma”) */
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
