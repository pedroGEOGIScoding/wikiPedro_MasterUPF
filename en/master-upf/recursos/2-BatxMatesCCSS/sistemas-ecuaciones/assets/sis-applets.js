/* =====================================================================
   sis-applets.js · Tema 3 Sistemas de ecuaciones · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/sistemas-ecuaciones/assets/sis-applets.js

   Núcleo común (window.SIS): fracciones exactas, lectura de sistemas,
   rangos, Gauss, Cramer, discusión exacta con un parámetro y armazón de
   los applets. Incluye los applets de los apartados 3.1 a 3.3:
     ecuacionlineal · clasifica · grafico2 · escalonado
     matricial · inversamat · gauss · gaussdisc · gaussparam
   Los de 3.4 a 3.9 están en sis-applets-extra.js.

   El mismo archivo sirve para los tres idiomas: el texto se elige con
   t(castellano, catalán, inglés) según <html lang>. Si se cambia algo,
   hay que copiar el archivo a las tres carpetas (es, ca, en).

   Sin OJS, sin CDN y sin dependencias externas. KaTeX local.
   ===================================================================== */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase();
  if (LANG !== 'ca' && LANG !== 'en') LANG = 'es';
  function t(es, ca, en) { return LANG === 'ca' ? ca : LANG === 'en' ? en : es; }
  var COMA = LANG !== 'en';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function pl(n, uno, varios) { return n + ' ' + (n === 1 ? uno : varios); }
  function nEc(n) { return pl(n, t('ecuación', 'equació', 'equation'), t('ecuaciones', 'equacions', 'equations')); }
  function nInc(n) { return pl(n, t('incógnita', 'incògnita', 'unknown'), t('incógnitas', 'incògnites', 'unknowns')); }
  function nPar(n) { return pl(n, t('parámetro', 'paràmetre', 'parameter'), t('parámetros', 'paràmetres', 'parameters')); }
  function nGrados(n) {
    return pl(n, t('grado de libertad', 'grau de llibertat', 'degree of freedom'),
      t('grados de libertad', 'graus de llibertat', 'degrees of freedom'));
  }

  /* ------------------------------------------------------------------
     1 · Fracciones exactas
     ------------------------------------------------------------------ */
  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var r = a % b; a = b; b = r; }
    return a || 1;
  }
  function R(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) return { n: 0, d: 1, bad: true };
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g || 0, d: d / g };
  }
  var F = {
    add: function (a, b) { return R(a.n * b.d + b.n * a.d, a.d * b.d); },
    sub: function (a, b) { return R(a.n * b.d - b.n * a.d, a.d * b.d); },
    mul: function (a, b) { return R(a.n * b.n, a.d * b.d); },
    div: function (a, b) { return b.n === 0 ? R(0, 0) : R(a.n * b.d, a.d * b.n); },
    neg: function (a) { return R(-a.n, a.d); },
    abs: function (a) { return R(Math.abs(a.n), a.d); },
    sign: function (a) { return a.n > 0 ? 1 : a.n < 0 ? -1 : 0; },
    isZero: function (a) { return a.n === 0; },
    eq: function (a, b) { return a.n * b.d === b.n * a.d; },
    num: function (a) { return a.n / a.d; },
    str: function (a) { var s = a.d === 1 ? String(a.n) : a.n + '/' + a.d; return s.replace('-', '−'); },
    tex: function (a) {
      if (a.d === 1) return String(a.n);
      return (a.n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(a.n) + '}{' + a.d + '}';
    }
  };
  var CERO = R(0), UNO = R(1);

  /* ------------------------------------------------------------------
     2 · Lectura de lo que escribe el alumno
     ------------------------------------------------------------------ */
  var MAXNUM = 1e5;

  function decimal(s) {
    var m = s.match(/^([+-]?)(\d*)(?:\.(\d+))?$/);
    if (!m || (m[2] === '' && m[3] === undefined)) return null;
    var dec = m[3] || '';
    if (dec.length > 6 || m[2].length > 7) return null;
    var den = Math.pow(10, dec.length);
    var num = (m[2] === '' ? 0 : parseInt(m[2], 10)) * den + (dec ? parseInt(dec, 10) : 0);
    return R(m[1] === '-' ? -num : num, den);
  }

  /* Entero, decimal (coma o punto) o fracción */
  function parseEntry(s) {
    s = String(s == null ? '' : s).replace(/[−–]/g, '-').replace(/\s+/g, '');
    if (!s) return null;
    if (COMA) s = s.replace(/,/g, '.');
    else if (/^[+-]?\d{1,3}(,\d{3})+(\.\d+)?$/.test(s)) s = s.replace(/,/g, '');
    var m = s.match(/^([+-]?(?:\d+(?:\.\d+)?|\.\d+))(?:\/([+-]?\d+(?:\.\d+)?))?$/);
    if (!m) return null;
    var a = decimal(m[1]), b = m[2] === undefined ? UNO : decimal(m[2]);
    if (!a || !b || b.n === 0) return null;
    var q = F.div(a, b);
    if (Math.abs(F.num(q)) > MAXNUM || q.d > 1e7) return null;
    return q;
  }

  /* Trocea una línea en números. Con espacios, «2,5» es un decimal (es/ca) */
  function celdas(linea) {
    var s = String(linea).replace(/[−–]/g, '-').replace(/[|=]/g, ' ').trim();
    if (COMA && /\s/.test(s)) s = s.replace(/(\d),(?=\d)/g, '$1.');
    return s.split(/[\s,]+/).filter(Boolean);
  }
  function lineas(txt) {
    return String(txt == null ? '' : txt).split(/[\n;]+/)
      .map(function (r) { return r.trim(); }).filter(Boolean);
  }

  function malFormato(celda, i) {
    return t('No entiendo «' + esc(celda) + '» en la ecuación ' + i + '. Escribe enteros (3, −5), decimales (2,5) o fracciones (3/4).',
      'No entenc «' + esc(celda) + '» a l’equació ' + i + '. Escriu enters (3, −5), decimals (2,5) o fraccions (3/4).',
      'I can’t read “' + esc(celda) + '” in equation ' + i + '. Use integers (3, −5), decimals (2.5) or fractions (3/4).');
  }

  function parseSis(txt) {
    var rows = lineas(txt);
    if (!rows.length) return { err: t('Escribe un sistema: una ecuación por línea.',
      'Escriu un sistema: una equació per línia.', 'Type a system: one equation per line.') };
    if (rows.length > 8) return { err: t('Como máximo 8 ecuaciones.', 'Com a màxim 8 equacions.', 'At most 8 equations.') };
    var M = [], cols = null;
    for (var i = 0; i < rows.length; i++) {
      var cs = celdas(rows[i]), row = [];
      for (var j = 0; j < cs.length; j++) {
        var v = parseEntry(cs[j]);
        if (!v) return { err: malFormato(cs[j], i + 1) };
        row.push(v);
      }
      if (row.length < 2) return { err: t(
        'La ecuación ' + (i + 1) + ' necesita al menos un coeficiente y el término independiente.',
        'L’equació ' + (i + 1) + ' necessita almenys un coeficient i el terme independent.',
        'Equation ' + (i + 1) + ' needs at least one coefficient and the constant term.') };
      if (row.length > 9) return { err: t('Como máximo 8 incógnitas.', 'Com a màxim 8 incògnites.', 'At most 8 unknowns.') };
      if (cols === null) cols = row.length;
      else if (row.length !== cols) return { err: t(
        'Todas las líneas deben tener la misma cantidad de números: la ' + (i + 1) + ' tiene ' + row.length +
          ' y la primera tiene ' + cols + '. Si una incógnita no aparece, escribe un 0.',
        'Totes les línies han de tenir la mateixa quantitat de nombres: la ' + (i + 1) + ' en té ' + row.length +
          ' i la primera, ' + cols + '. Si una incògnita no apareix, escriu un 0.',
        'Every line needs the same amount of numbers: line ' + (i + 1) + ' has ' + row.length +
          ' and the first one has ' + cols + '. If an unknown is missing, type 0.') };
      M.push(row);
    }
    var n = cols - 1;
    return {
      A: M.map(function (r) { return r.slice(0, n); }),
      b: M.map(function (r) { return r[n]; }),
      amp: M, m: M.length, n: n
    };
  }
  function parseM(txt) { return parseSis(lineas(txt).map(function (l) { return celdas(l).join(' ') + ' 0'; }).join('\n')); }
  function need(txt) { return parseSis(txt); }

  var NOM = ['x', 'y', 'z', 't'];
  function nombre(j, n) { return n <= 4 ? NOM[j] : 'x_{' + (j + 1) + '}'; }

  /* ------------------------------------------------------------------
     3 · Álgebra exacta
     ------------------------------------------------------------------ */
  function clone(A) { return A.map(function (r) { return r.slice(); }); }
  function transM(A) {
    return A[0].map(function (_, j) { return A.map(function (r) { return r[j]; }); });
  }
  function mulM(A, B) {
    return A.map(function (fila) {
      return B[0].map(function (_, j) {
        return fila.reduce(function (s, a, k2) { return F.add(s, F.mul(a, B[k2][j])); }, CERO);
      });
    });
  }
  function eqM(A, B) {
    if (!A || !B || A.length !== B.length || A[0].length !== B[0].length) return false;
    return A.every(function (r, i) { return r.every(function (x, j) { return F.eq(x, B[i][j]); }); });
  }
  function minor(A, i, j) {
    return A.filter(function (_, a) { return a !== i; })
      .map(function (r) { return r.filter(function (_, b) { return b !== j; }); });
  }
  function det(A) {
    var n = A.length, M = clone(A), d = UNO;
    for (var c = 0; c < n; c++) {
      var p = -1;
      for (var i = c; i < n; i++) if (!F.isZero(M[i][c])) { p = i; break; }
      if (p < 0) return CERO;
      if (p !== c) { var tmp = M[c]; M[c] = M[p]; M[p] = tmp; d = F.neg(d); }
      d = F.mul(d, M[c][c]);
      for (i = c + 1; i < n; i++) {
        var f = F.div(M[i][c], M[c][c]);
        for (var q = c; q < n; q++) M[i][q] = F.sub(M[i][q], F.mul(f, M[c][q]));
      }
    }
    return d;
  }
  /* Matriz de los adjuntos */
  function adj(A) {
    var n = A.length;
    return A.map(function (r, i) {
      return r.map(function (_, j) {
        var m = n === 1 ? UNO : det(minor(A, i, j));
        return (i + j) % 2 === 0 ? m : F.neg(m);
      });
    });
  }
  function invAdj(A) {
    var d = det(A);
    if (F.isZero(d)) return null;
    return transM(adj(A)).map(function (r) { return r.map(function (x) { return F.div(x, d); }); });
  }

  /* Escalonado con registro de pasos. Prefiere pivotes ±1 y, si hace
     falta, combina las filas con números enteros para evitar fracciones. */
  function esEntera(f) { return f.every(function (x) { return x.d === 1; }); }
  function gauss(M0, nCoef) {
    var A = clone(M0), m = A.length, total = A[0].length;
    var lim = nCoef === undefined ? total : nCoef;
    var steps = [{ lab: t('Matriz ampliada de partida', 'Matriu ampliada de partida', 'Starting augmented matrix'), M: clone(A) }];
    var r = 0;
    for (var c = 0; c < lim && r < m; c++) {
      var p = -1, i;
      for (i = r; i < m; i++) if (A[i][c].d === 1 && Math.abs(A[i][c].n) === 1) { p = i; break; }
      if (p < 0) for (i = r; i < m; i++) if (!F.isZero(A[i][c])) { p = i; break; }
      if (p < 0) continue;
      if (p !== r) {
        var tmp = A[r]; A[r] = A[p]; A[p] = tmp;
        steps.push({ lab: 'E_{' + (r + 1) + '}\\leftrightarrow E_{' + (p + 1) + '}', tex: true, M: clone(A) });
      }
      var ops = [];
      for (var i2 = r + 1; i2 < m; i2++) {
        if (F.isZero(A[i2][c])) continue;
        var f = F.div(A[i2][c], A[r][c]);
        var Ei = 'E_{' + (i2 + 1) + '}', Er = 'E_{' + (r + 1) + '}';
        if (f.d !== 1 && esEntera(A[i2]) && esEntera(A[r])) {
          var piv = A[r][c].n, val = A[i2][c].n, g = gcd(piv, val);
          var a = piv / g, b = val / g;
          if (a < 0) { a = -a; b = -b; }
          A[i2] = A[i2].map(function (x, q) { return F.sub(F.mul(R(a), x), F.mul(R(b), A[r][q])); });
          ops.push(Ei + '\\to ' + (a === 1 ? '' : a) + Ei + (b < 0 ? '+' : '-') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + Er);
        } else {
          A[i2] = A[i2].map(function (x, q) { return F.sub(x, F.mul(f, A[r][q])); });
          var af = F.abs(f);
          ops.push(Ei + '\\to ' + Ei + (F.sign(f) < 0 ? '+' : '-') + (F.eq(af, UNO) ? '' : F.tex(af)) + Er);
        }
      }
      if (ops.length) steps.push({ lab: ops.join(',\\quad '), tex: true, M: clone(A) });
      r++;
    }
    return { M: A, steps: steps, rank: r };
  }

  /* Forma reducida por filas */
  function rref(M0, nCoef) {
    var A = clone(M0), m = A.length, total = A[0].length, r = 0, piv = [];
    for (var c = 0; c < nCoef && r < m; c++) {
      var p = -1;
      for (var i = r; i < m; i++) if (!F.isZero(A[i][c])) { p = i; break; }
      if (p < 0) continue;
      var tmp = A[r]; A[r] = A[p]; A[p] = tmp;
      var inv = F.div(UNO, A[r][c]);
      A[r] = A[r].map(function (x) { return F.mul(inv, x); });
      for (var i2 = 0; i2 < m; i2++) {
        if (i2 === r || F.isZero(A[i2][c])) continue;
        var f = A[i2][c];
        A[i2] = A[i2].map(function (x, q) { return F.sub(x, F.mul(f, A[r][q])); });
      }
      piv.push(c); r++;
    }
    return { M: A, rank: r, piv: piv };
  }
  function rango(A) {
    if (!A.length || !A[0].length) return 0;
    return rref(A, A[0].length).rank;
  }

  /* Rouché-Frobenius y solución (paramétrica si hace falta) */
  function tipoDe(rA, rAmp, n) { return rA !== rAmp ? 'SI' : (rA === n ? 'SCD' : 'SCI'); }
  function analiza(A, b) {
    var m = A.length, n = A[0].length;
    var amp = A.map(function (r, i) { return r.concat([b[i]]); });
    var rA = rango(A), rAmp = rango(amp);
    var res = { rA: rA, rAmp: rAmp, n: n, m: m, amp: amp, tipo: tipoDe(rA, rAmp, n) };
    if (res.tipo === 'SI') return res;
    res.libertad = n - rA;
    var rr = rref(amp, n);
    res.rref = rr;
    res.libres = [];
    for (var c = 0; c < n; c++) if (rr.piv.indexOf(c) < 0) res.libres.push(c);
    res.sol = rr.piv.map(function (col, q) {
      var fila = rr.M[q];
      return {
        col: col, cte: fila[n],
        coef: res.libres.map(function (lc) { return { col: lc, val: F.neg(fila[lc]) }; })
      };
    });
    return res;
  }

  function cramer(A, b) {
    var n = A.length;
    if (A[0].length !== n) return { err: t(
      'Para aplicar Cramer directamente hacen falta tantas ecuaciones como incógnitas.',
      'Per aplicar Cramer directament calen tantes equacions com incògnites.',
      'Applying Cramer directly needs as many equations as unknowns.') };
    var d = det(A);
    if (F.isZero(d)) return { det: d, err: t(
      'El determinante de la matriz de coeficientes es 0: no se puede aplicar la regla de Cramer directamente.',
      'El determinant de la matriu de coeficients és 0: no es pot aplicar la regla de Cramer directament.',
      'The determinant of the coefficient matrix is 0: Cramer’s rule cannot be applied directly.') };
    var dets = [], sol = [];
    for (var j = 0; j < n; j++) {
      var Aj = A.map(function (r, i) { var c = r.slice(); c[j] = b[i]; return c; });
      var dj = det(Aj);
      dets.push({ M: Aj, val: dj });
      sol.push(F.div(dj, d));
    }
    return { det: d, dets: dets, sol: sol };
  }

  /* ------------------------------------------------------------------
     4 · Discusión exacta con un parámetro (coeficientes a·k + b)
     ------------------------------------------------------------------ */
  function parseAfin(s) {
    s = String(s).replace(/[−–]/g, '-').replace(/[\s·*]+/g, '');
    s = s.replace(/\(([+-]?\d+(?:\/\d+)?)\)/g, '$1');
    if (COMA) s = s.replace(/,/g, '.');
    if (!s) return null;
    var re = /^([+-]?)(\d+(?:\.\d+)?(?:\/\d+)?)?([km])?(?:\/(\d+))?/;
    var a = CERO, b = CERO, letra = null, pos = 0;
    while (pos < s.length) {
      var m = s.slice(pos).match(re);
      if (!m[0] || (!m[2] && !m[3]) || (pos > 0 && !m[1])) return null;
      var c = m[2] ? parseEntry(m[2]) : UNO;
      if (!c) return null;
      if (m[4] !== undefined) {
        var den = parseInt(m[4], 10);
        if (!den) return null;
        c = F.div(c, R(den));
      }
      if (m[1] === '-') c = F.neg(c);
      if (m[3]) {
        if (letra && letra !== m[3]) return null;
        letra = m[3]; a = F.add(a, c);
      } else b = F.add(b, c);
      pos += m[0].length;
    }
    return { a: a, b: b, letra: letra };
  }

  function gridK(txt) {
    var rows = lineas(txt);
    if (!rows.length) return { err: t('Escribe un sistema: una ecuación por línea.',
      'Escriu un sistema: una equació per línia.', 'Type a system: one equation per line.') };
    if (rows.length > 5) return { err: t('Como máximo 5 ecuaciones.', 'Com a màxim 5 equacions.', 'At most 5 equations.') };
    var G = [], cols = null, letra = null;
    for (var i = 0; i < rows.length; i++) {
      var cs = celdas(rows[i]), row = [];
      for (var j = 0; j < cs.length; j++) {
        var c = parseAfin(cs[j]);
        if (!c || Math.abs(F.num(c.a)) > 1000 || Math.abs(F.num(c.b)) > 1000 || c.a.d > 1000 || c.b.d > 1000) {
          return { err: t('No entiendo «' + esc(cs[j]) + '». Usa números o expresiones de primer grado en k o m, como 2k−1, k/2 o 3.',
            'No entenc «' + esc(cs[j]) + '». Fes servir nombres o expressions de primer grau en k o m, com 2k−1, k/2 o 3.',
            'I can’t read “' + esc(cs[j]) + '”. Use numbers or linear expressions in k or m, such as 2k−1, k/2 or 3.') };
        }
        if (c.letra) {
          if (letra && letra !== c.letra) return { err: t('Usa una sola letra como parámetro: k o m.',
            'Fes servir una sola lletra com a paràmetre: k o m.', 'Use a single letter as parameter: k or m.') };
          letra = c.letra;
        }
        row.push(c);
      }
      if (row.length < 2 || row.length > 6) return { err: t('Cada ecuación necesita entre 1 y 5 coeficientes, más el término independiente.',
        'Cada equació necessita entre 1 i 5 coeficients, més el terme independent.',
        'Each equation needs 1 to 5 coefficients plus the constant term.') };
      if (cols === null) cols = row.length;
      else if (row.length !== cols) return { err: t('Todas las líneas deben tener la misma cantidad de números.',
        'Totes les línies han de tenir la mateixa quantitat de nombres.', 'Every line needs the same amount of numbers.') };
      G.push(row);
    }
    return { G: G, m: G.length, n: cols - 1, letra: letra || 'k', hayPar: !!letra };
  }
  function evalG(gk, kv) {
    var amp = gk.G.map(function (r) { return r.map(function (c) { return F.add(F.mul(c.a, kv), c.b); }); });
    return {
      A: amp.map(function (r) { return r.slice(0, gk.n); }),
      b: amp.map(function (r) { return r[gk.n]; }),
      amp: amp
    };
  }

  /* Polinomios en k: p[i] es el coeficiente de grado i */
  function pTrim(p) { var q = p.slice(); while (q.length && F.isZero(q[q.length - 1])) q.pop(); return q; }
  function pAdd(p, q) {
    var r = [];
    for (var i = 0; i < Math.max(p.length, q.length); i++) r.push(F.add(p[i] || CERO, q[i] || CERO));
    return pTrim(r);
  }
  function pNeg(p) { return p.map(F.neg); }
  function pMul(p, q) {
    if (!p.length || !q.length) return [];
    var r = [];
    for (var i = 0; i < p.length + q.length - 1; i++) r.push(CERO);
    p.forEach(function (a, i) { q.forEach(function (b, j) { r[i + j] = F.add(r[i + j], F.mul(a, b)); }); });
    return pTrim(r);
  }
  function pDivMod(p, q) {
    var r = pTrim(p), quo = [];
    while (r.length >= q.length && r.length) {
      var f = F.div(r[r.length - 1], q[q.length - 1]), s = r.length - q.length;
      quo[s] = f;
      for (var i = 0; i < q.length; i++) r[s + i] = F.sub(r[s + i], F.mul(f, q[i]));
      r.pop(); r = pTrim(r);
    }
    for (var j = 0; j < quo.length; j++) if (!quo[j]) quo[j] = CERO;
    return { q: quo, r: r };
  }
  function pMonico(p) { var l = p[p.length - 1]; return p.map(function (c) { return F.div(c, l); }); }
  function pGcd(p, q) {
    var a = pTrim(p), b = pTrim(q);
    while (b.length) { var r = pDivMod(a, b).r; a = b; b = r; }
    return a.length ? pMonico(a) : [];
  }
  function pEvalNum(p, x) { var s = 0; for (var i = p.length - 1; i >= 0; i--) s = s * x + F.num(p[i]); return s; }
  function pDet(M) {
    var n = M.length;
    if (n === 0) return [UNO];
    if (n === 1) return M[0][0];
    var s = [];
    for (var j = 0; j < n; j++) {
      if (!M[0][j].length) continue;
      var term = pMul(M[0][j], pDet(minor(M, 0, j)));
      s = pAdd(s, j % 2 === 0 ? term : pNeg(term));
    }
    return s;
  }
  function combos(n, s) {
    var out = [];
    (function rec(ini, sel) {
      if (sel.length === s) { out.push(sel); return; }
      for (var i = ini; i <= n - (s - sel.length); i++) rec(i + 1, sel.concat(i));
    })(0, []);
    return out;
  }
  function menores(M, s) {
    var res = [];
    combos(M.length, s).forEach(function (fs) {
      combos(M[0].length, s).forEach(function (cs) {
        res.push(pDet(fs.map(function (i) { return cs.map(function (j) { return M[i][j]; }); })));
      });
    });
    return res;
  }
  /* Rango genérico y mcd de los menores de ese orden (se anulan a la vez en los valores críticos) */
  function rangoGen(M) {
    for (var s = Math.min(M.length, M[0].length); s > 0; s--) {
      var ms = menores(M, s).filter(function (p) { return p.length; });
      if (ms.length) return { r: s, g: ms.reduce(function (a, b) { return pGcd(a, b); }) };
    }
    return { r: 0, g: [UNO] };
  }

  function divisores(n) {
    var d = [];
    for (var i = 1; i * i <= n; i++) if (n % i === 0) { d.push(i); if (i * i !== n) d.push(n / i); }
    return d;
  }
  function raizRacional(p) {
    if (F.isZero(p[0])) return CERO;
    var den = p.reduce(function (l, c) { return l * c.d / gcd(l, c.d); }, 1);
    var ent = p.map(function (c) { return c.n * (den / c.d); });
    var a0 = Math.abs(ent[0]), an = Math.abs(ent[ent.length - 1]);
    if (a0 > 1e10 || an > 1e10) return null;
    var P = divisores(a0), Q = divisores(an);
    for (var i = 0; i < P.length; i++) for (var j = 0; j < Q.length; j++) {
      for (var s = -1; s <= 1; s += 2) {
        var x = R(s * P[i], Q[j]);
        if (!pDivMod(p, [F.neg(x), UNO]).r.length) return x;
      }
    }
    return null;
  }
  /* Descompone en raíces racionales (con multiplicidad) y un resto sin ellas */
  function descompon(p) {
    var resto = pTrim(p), raices = [];
    while (resto.length > 1) {
      var x = raizRacional(resto);
      if (x === null) break;
      var ya = raices.filter(function (r) { return F.eq(r.x, x); })[0];
      if (ya) ya.m++; else raices.push({ x: x, m: 1 });
      resto = pDivMod(resto, [F.neg(x), UNO]).q;
    }
    return { raices: raices, resto: resto };
  }
  function cuadrado(n) { /* n = s²·m */
    var s = 1, m = n;
    for (var i = 2; i * i <= m; i++) while (m % (i * i) === 0) { m /= i * i; s *= i; }
    return { s: s, m: m };
  }
  /* Raíces reales de un polinomio, con el factor irreducible de cada una */
  function raicesDe(p) {
    if (p.length < 2) return [];
    var d = descompon(p), out = [];
    d.raices.forEach(function (r) {
      out.push({ valor: F.num(r.x), tex: F.tex(r.x), exacto: r.x, f: [F.neg(r.x), UNO] });
    });
    var q = d.resto;
    if (q.length === 3) {
      var c = q[0], b = q[1], a = q[2];
      var disc = F.sub(F.mul(b, b), F.mul(R(4), F.mul(a, c)));
      if (F.sign(disc) > 0) {
        var sq = cuadrado(disc.n * disc.d);
        var p0 = F.div(F.neg(b), F.mul(R(2), a));
        var q0 = F.abs(F.div(R(sq.s, disc.d), F.mul(R(2), a)));
        var rad = '\\sqrt{' + sq.m + '}';
        var coef = q0.d === 1 ? (q0.n === 1 ? '' : String(q0.n)) + rad
          : '\\tfrac{' + (q0.n === 1 ? '' : q0.n) + rad + '}{' + q0.d + '}';
        [-1, 1].forEach(function (s) {
          out.push({
            valor: F.num(p0) + s * F.num(q0) * Math.sqrt(sq.m),
            tex: F.isZero(p0) ? (s < 0 ? '-' : '') + coef : F.tex(p0) + (s < 0 ? '-' : '+') + coef,
            exacto: null, f: q
          });
        });
      }
    } else if (q.length > 3) {
      var cota = 1 + Math.max.apply(null, q.map(function (x) { return Math.abs(F.num(x) / F.num(q[q.length - 1])); }));
      var N = 4000, prev = pEvalNum(q, -cota);
      for (var i = 1; i <= N; i++) {
        var x1 = -cota + 2 * cota * i / N, y1 = pEvalNum(q, x1);
        if (prev * y1 < 0) {
          var lo = x1 - 2 * cota / N, hi = x1;
          for (var it = 0; it < 60; it++) { var mid = (lo + hi) / 2; if (pEvalNum(q, lo) * pEvalNum(q, mid) <= 0) hi = mid; else lo = mid; }
          var s2 = String(Math.round(lo * 1000) / 1000);
          out.push({ valor: lo, tex: '\\approx ' + (COMA ? s2.replace('.', '{,}') : s2), exacto: null, f: null });
        }
        prev = y1;
      }
    }
    return out;
  }
  function rangoNum(M, x) {
    var A = M.map(function (r) { return r.map(function (p) { return pEvalNum(p, x); }); });
    var m = A.length, n = A[0].length, r = 0;
    for (var c = 0; c < n && r < m; c++) {
      var p = -1, best = 1e-7;
      for (var i = r; i < m; i++) if (Math.abs(A[i][c]) > best) { best = Math.abs(A[i][c]); p = i; }
      if (p < 0) continue;
      var tmp = A[r]; A[r] = A[p]; A[p] = tmp;
      for (var i2 = r + 1; i2 < m; i2++) {
        var f = A[i2][c] / A[r][c];
        for (var q = c; q < n; q++) A[i2][q] -= f * A[r][q];
      }
      r++;
    }
    return r;
  }
  /* Rango en una raíz del factor f: mayor orden con un menor no divisible por f */
  function rangoEn(M, raiz) {
    if (!raiz.f) return rangoNum(M, raiz.valor);
    for (var s = Math.min(M.length, M[0].length); s > 0; s--) {
      if (menores(M, s).some(function (p) { return pDivMod(p, raiz.f).r.length; })) return s;
    }
    return 0;
  }
  function discute(gk) {
    var n = gk.n;
    var Ap = gk.G.map(function (r) { return r.slice(0, n).map(function (c) { return pTrim([c.b, c.a]); }); });
    var Bp = gk.G.map(function (r) { return r.map(function (c) { return pTrim([c.b, c.a]); }); });
    var ga = rangoGen(Ap), gb = rangoGen(Bp);
    var lista = raicesDe(ga.g);
    raicesDe(gb.g).forEach(function (x) {
      if (!lista.some(function (y) { return Math.abs(x.valor - y.valor) < 1e-9; })) lista.push(x);
    });
    lista.sort(function (x, y) { return x.valor - y.valor; });
    lista.forEach(function (c) {
      c.rA = rangoEn(Ap, c);
      c.rAmp = rangoEn(Bp, c);
      c.tipo = tipoDe(c.rA, c.rAmp, n);
    });
    return {
      n: n, m: gk.m, letra: gk.letra, rA: ga.r, rAmp: gb.r, tipo: tipoDe(ga.r, gb.r, n),
      criticos: lista, detA: gk.m === n ? pDet(Ap) : null
    };
  }

  /* Polinomio en LaTeX, de mayor a menor grado */
  function polTex(p, l) {
    if (!p.length) return '0';
    var s = '';
    for (var i = p.length - 1; i >= 0; i--) {
      var c = p[i];
      if (F.isZero(c)) continue;
      var neg = F.sign(c) < 0, a = F.abs(c);
      var mon = i === 0 ? '' : (i === 1 ? l : l + '^{' + i + '}');
      var cf = (i > 0 && F.eq(a, UNO)) ? '' : F.tex(a);
      s += (s === '' ? (neg ? '-' : '') : (neg ? '-' : '+')) + cf + mon;
    }
    return s;
  }
  /* Forma factorizada cuando hay raíces racionales; si no, null */
  function factTex(p, l) {
    if (p.length < 3) return null;
    var d = descompon(p);
    if (!d.raices.length) return null;
    var lead = d.resto[d.resto.length - 1], resto = pMonico(d.resto), factores = [];
    d.raices.sort(function (a, b) { return F.num(a.x) - F.num(b.x); }).forEach(function (r) {
      var q = r.x.d, num = r.x.n;
      for (var i = 0; i < r.m; i++) lead = F.div(lead, R(q));
      var f = num === 0 ? l : '(' + (q === 1 ? '' : q) + l + (num > 0 ? '-' : '+') + Math.abs(num) + ')';
      factores.push(f + (r.m > 1 ? '^{' + r.m + '}' : ''));
    });
    var pref = F.eq(lead, UNO) ? '' : F.eq(lead, R(-1)) ? '-' : F.tex(lead);
    return pref + factores.join('') + (resto.length > 1 ? '(' + polTex(resto, l) + ')' : '');
  }

  /* ------------------------------------------------------------------
     5 · Salida con KaTeX (sin auto-render)
     ------------------------------------------------------------------ */
  function k(tex) { return '<span data-tex="' + esc(tex) + '"></span>'; }
  function kd(tex) { return '<span data-tex="' + esc(tex) + '" data-display="1"></span>'; }
  function renderTex(root) {
    if (!window.katex) return;
    var nodes = root.querySelectorAll('[data-tex]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute('data-done') === '1') continue;
      try {
        var tex = el.getAttribute('data-tex');
        if (LANG === 'en') tex = tex.replace(/\\operatorname\{rg\}/g, '\\operatorname{rank}');
        window.katex.render(tex, el, {
          throwOnError: false, displayMode: el.hasAttribute('data-display'), output: 'html'
        });
        el.setAttribute('data-done', '1');
      } catch (e) { el.textContent = el.getAttribute('data-tex'); }
    }
  }
  function celdaTex(x) { return typeof x === 'string' ? x : F.tex(x); }
  function texM(A, opts) {
    opts = opts || {};
    var body = A.map(function (row, i) {
      return row.map(function (x, j) {
        var s = celdaTex(x);
        var hot = (opts.hi && opts.hi[0] === i && opts.hi[1] === j) || opts.hiCol === j || opts.hiRow === i;
        return hot ? '\\boxed{' + s + '}' : s;
      }).join(' & ');
    }).join(' \\\\ ');
    var nom = opts.name ? opts.name + ' = ' : '';
    if (opts.split !== undefined) {
      var spec = '';
      for (var j = 0; j < A[0].length; j++) spec += (j === opts.split ? '|c' : 'c');
      return nom + '\\left(\\begin{array}{' + spec + '}' + body + '\\end{array}\\right)';
    }
    var env = opts.bars ? 'vmatrix' : 'pmatrix';
    return nom + '\\begin{' + env + '}' + body + '\\end{' + env + '}';
  }
  function view(A, opts) { return k(texM(A, opts)); }
  function viewDet(A, opts) { var o = Object.assign({}, opts || {}, { bars: true }); return k(texM(A, o)); }
  function viewAmp(amp, n, opts) { var o = Object.assign({}, opts || {}, { split: n }); return k(texM(amp, o)); }
  function vec(b) { return b.map(function (x) { return [x]; }); }

  /* «+ 2x», «− y»… para escribir combinaciones */
  function termino(c, nom, primero) {
    var neg = F.sign(c) < 0, a = F.abs(c);
    return (primero ? (neg ? '-' : '') : (neg ? ' - ' : ' + ')) + (F.eq(a, UNO) ? '' : F.tex(a)) + nom;
  }
  function ladoIzq(row, n) {
    var s = '';
    for (var j = 0; j < n; j++) if (!F.isZero(row[j])) s += termino(row[j], nombre(j, n), s === '');
    return s || '0';
  }
  function texSistema(A, b) {
    var n = A[0].length;
    var filas = A.map(function (row, i) { return ladoIzq(row, n) + ' &= ' + F.tex(b[i]); });
    return '\\left\\{\\begin{aligned}' + filas.join(' \\\\ ') + '\\end{aligned}\\right.';
  }

  var LETRAS = ['\\lambda', '\\mu', '\\nu', '\\rho', '\\sigma', '\\tau', '\\varphi', '\\omega'];
  /* Expresión afín cte + Σ coef·letra */
  function afinTex(cte, coefs) {
    var s = F.isZero(cte) ? '' : F.tex(cte);
    coefs.forEach(function (c, i) { if (c && !F.isZero(c)) s += termino(c, LETRAS[i], s === ''); });
    return s || '0';
  }
  function texSolucion(res) {
    var n = res.n;
    if (res.tipo === 'SI') return t('\\text{sin solución}', '\\text{sense solució}', '\\text{no solution}');
    var filas = [];
    for (var j = 0; j < n; j++) {
      var pos = res.libres.indexOf(j);
      if (pos >= 0) { filas.push(nombre(j, n) + ' &= ' + LETRAS[pos]); continue; }
      var term = res.sol.filter(function (s) { return s.col === j; })[0];
      filas.push(nombre(j, n) + ' &= ' + afinTex(term.cte, term.coef.map(function (c) { return c.val; })));
    }
    return '\\left\\{\\begin{aligned}' + filas.join(' \\\\ ') + '\\end{aligned}\\right.';
  }

  function tipoTexto(tipo) {
    if (tipo === 'SCD') return t('compatible determinado', 'compatible determinat', 'consistent, determinate');
    if (tipo === 'SCI') return t('compatible indeterminado', 'compatible indeterminat', 'consistent, indeterminate');
    return t('incompatible', 'incompatible', 'inconsistent');
  }
  function etiqueta(tipo) { return '<span class="mx-badge">' + tipo + '</span> ' + tipoTexto(tipo); }

  function ok(m) { return '<div class="mx-ok">' + m + '</div>'; }
  function info(m) { return '<div class="mx-info">' + m + '</div>'; }
  function warn(m) { return '<div class="mx-warn">' + m + '</div>'; }
  function err(m) { return '<div class="mx-bad ap-err">' + m + '</div>'; }

  function stepsView(steps, n) {
    return '<div class="mx-steps">' + steps.map(function (s) {
      return '<div class="mx-step"><span class="mx-step-lab">' + (s.tex ? k(s.lab) : s.lab) + '</span>' +
        viewAmp(s.M, n) + '</div>';
    }).join('') + '</div>';
  }

  /* Botones para fijar un valor exacto del parámetro */
  function botonesK(d, letra) {
    var ex = d.criticos.filter(function (c) { return c.exacto; });
    if (!ex.length) return '';
    return '<div class="ap-chips">' + ex.map(function (c) {
      var s = F.str(c.exacto);
      return '<button type="button" class="ap-chip" data-kx="' + s.replace('−', '-') + '">' +
        t('Estudiar ', 'Estudia ', 'Study ') + letra + ' = ' + s + '</button>';
    }).join('') + '</div>';
  }
  function valorCritico(d, c) { return d.letra + (c.exacto || c.tex.indexOf('\\approx') < 0 ? ' = ' : ' ') + c.tex; }
  function genericoTex(d) {
    return d.criticos.map(function (c) {
      return d.letra + (c.tex.indexOf('\\approx') < 0 ? '\\neq ' : '\\not') + c.tex;
    }).join(',\\;\\; ');
  }
  function tipoConPar(tipo, rA, n) {
    return '<b>' + tipo + '</b>' + (tipo === 'SCI' ? ' (' + nPar(n - rA) + ')' : '');
  }
  function tablaDisc(d, kAct) {
    var l = d.letra;
    var marcado = kAct ? d.criticos.filter(function (c) { return c.exacto && F.eq(c.exacto, kAct); })[0] : null;
    var h = '<table class="ap-tbl"><thead><tr><th>' + t('Valor de ', 'Valor de ', 'Value of ') + k(l) + '</th><th>' +
      k('\\operatorname{rg}(A)') + '</th><th>' + k('\\operatorname{rg}(A^{*})') + '</th><th>' + t('Tipo', 'Tipus', 'Type') + '</th></tr></thead><tbody>';
    h += '<tr' + (kAct && !marcado ? ' class="mx-pivot"' : '') + '><td>' +
      (d.criticos.length ? k(genericoTex(d)) : t('cualquier ', 'qualsevol ', 'any ') + k(l)) +
      '</td><td>' + d.rA + '</td><td>' + d.rAmp + '</td><td>' + tipoConPar(d.tipo, d.rA, d.n) + '</td></tr>';
    d.criticos.forEach(function (c) {
      h += '<tr' + (c === marcado ? ' class="mx-pivot"' : '') + '><td>' + k(valorCritico(d, c)) + '</td><td>' + c.rA +
        '</td><td>' + c.rAmp + '</td><td>' + tipoConPar(c.tipo, c.rA, d.n) + '</td></tr>';
    });
    return h + '</tbody></table>';
  }
  function fraseCaso(rA, rAmp, n, tipo) {
    if (tipo === 'SI') return k('\\operatorname{rg}(A) = ' + rA) + ' ≠ ' + k('\\operatorname{rg}(A^{*}) = ' + rAmp) + ' → <b>SI</b>';
    var rg = k('\\operatorname{rg}(A) = \\operatorname{rg}(A^{*}) = ' + rA);
    return rg + (tipo === 'SCD'
      ? t(' = número de incógnitas → <b>SCD</b>', ' = nombre d’incògnites → <b>SCD</b>', ' = number of unknowns → <b>SCD</b>')
      : ' &lt; ' + nInc(n) + t(' → <b>SCI</b>, con ', ' → <b>SCI</b>, amb ', ' → <b>SCI</b>, with ') + nPar(n - rA));
  }
  function redaccion(d) {
    var l = d.letra, h = '<ul>';
    var si = t('Si ', 'Si ', 'If ');
    if (d.criticos.length) {
      h += '<li>' + si + k(genericoTex(d).replace(/,\\;\\; /g, t('\\text{ y }', '\\text{ i }', '\\text{ and }'))) + ': ' +
        fraseCaso(d.rA, d.rAmp, d.n, d.tipo) + '.</li>';
    } else {
      h += '<li>' + t('Para cualquier valor de ', 'Per a qualsevol valor de ', 'For every value of ') + k(l) + ': ' +
        fraseCaso(d.rA, d.rAmp, d.n, d.tipo) + '.</li>';
    }
    d.criticos.forEach(function (c) {
      h += '<li>' + si + k(valorCritico(d, c)) + ': ' + fraseCaso(c.rA, c.rAmp, d.n, c.tipo) + '.</li>';
    });
    return h + '</ul>';
  }

  /* ------------------------------------------------------------------
     6 · Armazón común de los applets
     ------------------------------------------------------------------ */
  var registry = {};
  function reg(key, fn) { registry[key] = fn; }

  function build(node, title, instr, fields, compute) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">Applet · ' + title + '</h4>' +
      (instr ? '<div class="mx-instr">' + instr + '</div>' : '') +
      '<div class="mx-inputs"></div><div class="ap-chips"></div><div class="mx-out ap-out" aria-live="polite"></div>';
    var box = node.querySelector('.mx-inputs'), chips = node.querySelector('.ap-chips');
    var out = node.querySelector('.mx-out');
    var ctl = {}, extra = {}, vivos = [];

    function chip(html, cls, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.innerHTML = html;
      b.addEventListener('click', function () { fn(); run(); });
      chips.appendChild(b);
      return b;
    }
    function sync() { vivos.forEach(function (f) { f(); }); }

    fields.forEach(function (f) {
      if (f.type === 'presets') {
        f.list.forEach(function (p) {
          chip(p.l, 'ap-chip', function () {
            extra.kx = null;
            Object.keys(p.v).forEach(function (key) { if (ctl[key]) ctl[key].value = p.v[key]; });
            sync();
          });
        });
        return;
      }
      if (f.type === 'boton') {
        chip(f.label, 'ap-chip ap-chip-accion', function () { f.onClick(ctl, extra); sync(); });
        return;
      }
      var wrap = document.createElement('label');
      wrap.className = 'mx-field';
      var cap = document.createElement('span');
      cap.innerHTML = f.label;
      wrap.appendChild(cap);
      var el;
      if (f.type === 'select') {
        el = document.createElement('select');
        f.options.forEach(function (o) {
          var op = document.createElement('option');
          op.value = o.value; op.textContent = o.label; el.appendChild(op);
        });
        if (f.value !== undefined) el.value = f.value;
      } else if (f.type === 'range') {
        el = document.createElement('input');
        el.type = 'range'; el.min = f.min; el.max = f.max; el.step = f.step || 1; el.value = f.value;
      } else if (f.type === 'text') {
        el = document.createElement('input');
        el.type = 'text'; el.value = f.value || ''; el.setAttribute('autocomplete', 'off');
      } else {
        el = document.createElement('textarea');
        el.rows = f.rows || 3; el.value = f.value || ''; el.spellcheck = false;
        if (f.ph) el.placeholder = f.ph;
      }
      el.className = 'mx-in';
      wrap.appendChild(el);
      if (f.type === 'range') {
        var live = document.createElement('span');
        live.className = 'mx-mono';
        var pinta = function () {
          var s = String(el.value).replace('-', '−');
          live.textContent = COMA ? s.replace('.', ',') : s;
        };
        el.addEventListener('input', function () { extra.kx = null; pinta(); });
        vivos.push(pinta); pinta();
        wrap.appendChild(live);
      }
      box.appendChild(wrap);
      ctl[f.id] = el;
      el.addEventListener('input', function () { if (f.onInput) f.onInput(ctl, extra); run(); });
      if (f.type === 'select') el.addEventListener('change', function () { if (f.onInput) f.onInput(ctl, extra); run(); });
    });
    if (!chips.children.length) chips.style.display = 'none';
    if (!box.children.length) box.style.display = 'none';
    renderTex(node);

    out.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-kx]') : null;
      if (!b) return;
      var val = b.getAttribute('data-kx');
      extra.kx = parseEntry(val);
      run();
      var nb = out.querySelector('button[data-kx="' + val + '"]');
      if (nb) nb.focus({ preventScroll: true });
    });

    function run() {
      var v = {};
      Object.keys(ctl).forEach(function (key) { v[key] = ctl[key].value; });
      var html;
      try { html = compute(v, extra, ctl); }
      catch (e) {
        html = err(t('Error inesperado en el applet: ', 'Error inesperat a l’applet: ', 'Unexpected error in the applet: ') + esc(e.message));
        if (window.console) console.error(e);
      }
      out.innerHTML = html;
      renderTex(out);
    }
    run();
    return { out: out, ctl: ctl, run: run, extra: extra };
  }

  /* Ayuda de formato compartida */
  function ejemploTxt(s) { return '<code style="white-space:nowrap">' + s + '</code>'; }
  var FORMATO = t(
    'Escribe <b>una ecuación por línea</b>: los coeficientes y, al final, el término independiente, separados por espacios; si falta una incógnita, escribe 0. ' +
      'Valen enteros, decimales (2,5) y fracciones (3/4). Por ejemplo, con tres incógnitas, ' + k('x - z = 4') + ' se escribe ' + ejemploTxt('1 0 -1 4') + '.',
    'Escriu <b>una equació per línia</b>: els coeficients i, al final, el terme independent, separats per espais; si falta una incògnita, escriu 0. ' +
      'Valen enters, decimals (2,5) i fraccions (3/4). Per exemple, amb tres incògnites, ' + k('x - z = 4') + ' s’escriu ' + ejemploTxt('1 0 -1 4') + '.',
    'Type <b>one equation per line</b>: the coefficients and then the constant term, separated by spaces; if an unknown is missing, type 0. ' +
      'Integers, decimals (2.5) and fractions (3/4) are allowed. For example, with three unknowns, ' + k('x - z = 4') + ' is typed as ' + ejemploTxt('1 0 -1 4') + '.');
  function pasos(L) { return '<ol class="ap-pasos">' + L.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
  var SIST = t('Sistema', 'Sistema', 'System');

  function ps(lista) { return { type: 'presets', list: lista.map(function (p) { return { l: p[0], v: { S: p[1] } }; }) }; }

  /* ==================================================================
     3.1 · Ecuaciones y sistemas lineales
     ================================================================== */
  reg('ecuacionlineal', function (node) {
    build(node, t('Una ecuación lineal', 'Una equació lineal', 'One linear equation'),
      t('Una sola ecuación con varias incógnitas tiene <b>infinitas soluciones</b>. Escribe en una línea los coeficientes y, al final, el término independiente. Por ejemplo, ',
        'Una sola equació amb diverses incògnites té <b>infinites solucions</b>. Escriu en una línia els coeficients i, al final, el terme independent. Per exemple, ',
        'A single equation with several unknowns has <b>infinitely many solutions</b>. Type the coefficients and then the constant term on one line. For example, ') +
        k('2x-y+z-3t=6') + t(' se escribe ', ' s’escriu ', ' is typed as ') + '<code>2 -1 1 -3 6</code>.',
      [
        { id: 'E', label: t('Coeficientes y término independiente', 'Coeficients i terme independent', 'Coefficients and constant term'), rows: 2, value: '2 -1 1 -3 6' },
        { type: 'presets', list: [
          { l: t('Ejemplo del libro', 'Exemple del llibre', 'Textbook example'), v: { E: '2 -1 1 -3 6' } },
          { l: t('Actividad 1', 'Activitat 1', 'Activity 1'), v: { E: '4 -1 1 -2' } },
          { l: t('Trivial', 'Trivial', 'Trivial'), v: { E: '0 0 0 0' } },
          { l: t('Imposible', 'Impossible', 'Impossible'), v: { E: '0 0 0 5' } }
        ] }
      ],
      function (v) {
        var p = need(v.E);
        if (p.err) return err(p.err);
        if (p.m !== 1) return err(t('Este applet trabaja con <b>una sola</b> ecuación. Has escrito ',
          'Aquest applet treballa amb <b>una sola</b> equació. N’has escrit ', 'This applet works with <b>just one</b> equation. You typed ') + p.m + '.');
        var a = p.A[0], b = p.b[0], n = p.n;
        var h = kd(ladoIzq(a, n) + ' = ' + F.tex(b));
        h += '<p>' + t('Coeficientes: ', 'Coeficients: ', 'Coefficients: ') +
          a.map(function (x, j) { return k('a_{' + (j + 1) + '} = ' + F.tex(x)); }).join(', ') +
          '. ' + t('Término independiente: ', 'Terme independent: ', 'Constant term: ') + k('b = ' + F.tex(b)) + '.</p>';
        var primero = -1;
        for (var j = 0; j < n; j++) if (!F.isZero(a[j])) { primero = j; break; }
        if (primero < 0) {
          return h + (F.isZero(b)
            ? warn(t('Todos los coeficientes y el término independiente son cero: ', 'Tots els coeficients i el terme independent són zero: ', 'All coefficients and the constant term are zero: ') +
              k('0 = 0') + t(' se cumple para cualquier valor de las incógnitas.', ' es compleix per a qualsevol valor de les incògnites.', ' holds for any values of the unknowns.'))
            : err(t('Todos los coeficientes son cero pero el término independiente no: ', 'Tots els coeficients són zero però el terme independent no: ', 'All coefficients are zero but the constant term is not: ') +
              k('0 = ' + F.tex(b)) + t(' es imposible; no hay ninguna solución.', ' és impossible; no hi ha cap solució.', ' is impossible; there is no solution.')));
        }
        h += '<p><b>' + t('Tres soluciones concretas.', 'Tres solucions concretes.', 'Three particular solutions.') + '</b> ' +
          t('Damos valores a todas las incógnitas salvo ', 'Donem valors a totes les incògnites excepte ', 'We give values to every unknown except ') +
          k(nombre(primero, n)) + t(', que se despeja:', ', que s’aïlla:', ', which we solve for:') + '</p><ul>';
        for (var s = 0; s < 3; s++) {
          var vals = [], suma = CERO;
          for (var j2 = 0; j2 < n; j2++) {
            if (j2 === primero) { vals.push(null); continue; }
            var val = R(s - 1 + j2);
            vals.push(val);
            suma = F.add(suma, F.mul(a[j2], val));
          }
          vals[primero] = F.div(F.sub(b, suma), a[primero]);
          h += '<li>' + vals.map(function (x, j3) { return k(nombre(j3, n) + ' = ' + F.tex(x)); }).join(', ') + '</li>';
        }
        h += '</ul>';
        h += info(t('Con dos incógnitas, las soluciones son los puntos de una recta; con tres, los de un plano; con más, forman un hiperplano que ya no podemos dibujar.',
          'Amb dues incògnites, les solucions són els punts d’una recta; amb tres, els d’un pla; amb més, formen un hiperplà que ja no podem dibuixar.',
          'With two unknowns the solutions are the points of a line; with three, the points of a plane; with more, they form a hyperplane we can no longer draw.'));
        h += warn(t('Recuerda qué <b>no</b> es lineal: una incógnita al cuadrado, un producto de incógnitas o funciones como el seno o el logaritmo.',
          'Recorda què <b>no</b> és lineal: una incògnita al quadrat, un producte d’incògnites o funcions com el sinus o el logaritme.',
          'Remember what is <b>not</b> linear: a squared unknown, a product of unknowns, or functions such as sine or logarithm.'));
        return h;
      });
  });

  reg('clasifica', function (node) {
    build(node, t('Clasificador de sistemas', 'Classificador de sistemes', 'System classifier'), FORMATO,
      [
        { id: 'S', label: SIST, rows: 4, value: '1 1 2\n2 -1 -2' },
        ps([
          [t('Solución única', 'Solució única', 'One solution'), '1 1 2\n2 -1 -2'],
          [t('Infinitas', 'Infinites', 'Infinitely many'), '1 1 2\n-2 -2 -4'],
          [t('Sin solución', 'Sense solució', 'No solution'), '1 1 2\n1 1 3']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>' + nEc(p.m) + t(' con ', ' amb ', ' with ') + nInc(p.n) + '.</p>';
        h += '<p><b>' + t('Clasificación:', 'Classificació:', 'Classification:') + '</b> ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err(t('No tiene solución: al escalonar aparece una ecuación ', 'No té solució: en esglaonar apareix una equació ', 'No solution: after row reduction there is an equation ') +
            k('0 = b') + t(' con ', ' amb ', ' with ') + k('b \\neq 0') + t(', que es imposible.', ', que és impossible.', ', which is impossible.'));
        } else if (res.tipo === 'SCD') {
          h += ok(t('Tiene una <b>única</b> solución:', 'Té una <b>única</b> solució:', 'It has a <b>single</b> solution:'));
          h += kd(texSolucion(res));
        } else {
          h += ok(t('Tiene <b>infinitas</b> soluciones, con ', 'Té <b>infinites</b> solucions, amb ', 'It has <b>infinitely many</b> solutions, with ') + nGrados(res.libertad) + ':');
          h += kd(texSolucion(res));
          h += info(t('Cada valor de los parámetros da una solución. En un examen hay que escribir la <b>expresión paramétrica completa</b>, no un ejemplo.',
            'Cada valor dels paràmetres dona una solució. En un examen cal escriure l’<b>expressió paramètrica completa</b>, no un exemple.',
            'Each value of the parameters gives a solution. In an exam you must write the <b>full parametric expression</b>, not just one example.'));
        }
        h += info(t('Un sistema es <b>compatible</b> si tiene solución: <b>determinado</b> (SCD) si es única e <b>indeterminado</b> (SCI) si hay infinitas. Es <b>incompatible</b> (SI) si no tiene ninguna.',
          'Un sistema és <b>compatible</b> si té solució: <b>determinat</b> (SCD) si és única i <b>indeterminat</b> (SCI) si n’hi ha infinites. És <b>incompatible</b> (SI) si no en té cap.',
          'A system is <b>consistent</b> if it has a solution: <b>determinate</b> (SCD) if it is unique and <b>indeterminate</b> (SCI) if there are infinitely many. It is <b>inconsistent</b> (SI) if it has none.'));
        return h;
      });
  });

  /* Dibujo de dos rectas a·x + b·y = c */
  var nGraf = 0;
  function numTxt(x) {
    var s = String(Math.round(x * 1000) / 1000).replace('-', '−');
    return COMA ? s.replace('.', ',') : s;
  }
  function pasoBonito(r) {
    var p = Math.pow(10, Math.floor(Math.log10(r))), f = r / p;
    return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p;
  }
  function graficaRectas(E, P, rotuloP, alt) {
    var W = 340, m = 16, h = 6;
    E.forEach(function (e) { var nor = Math.sqrt(e[0] * e[0] + e[1] * e[1]); if (nor) h = Math.max(h, 1.35 * Math.abs(e[2]) / nor); });
    if (P) h = Math.max(h, 1.25 * Math.abs(P[0]) + 1, 1.25 * Math.abs(P[1]) + 1);
    h = Math.ceil(h);
    function X(x) { return m + (x + h) / (2 * h) * (W - 2 * m); }
    function Y(y) { return W - m - (y + h) / (2 * h) * (W - 2 * m); }
    var st = pasoBonito(h / 3), id = 'sisclip' + (++nGraf), s = '';
    for (var i = -Math.floor(h / st); i <= Math.floor(h / st); i++) {
      var v = i * st;
      s += '<path d="M' + X(v) + ' ' + m + 'V' + (W - m) + 'M' + m + ' ' + Y(v) + 'H' + (W - m) + '" stroke="#e5eaf0" fill="none"/>';
      if (i !== 0) {
        s += '<text x="' + X(v) + '" y="' + (Y(0) + 12) + '" font-size="10" text-anchor="middle" fill="#64748b">' + numTxt(v) + '</text>';
        s += '<text x="' + (X(0) - 4) + '" y="' + (Y(v) + 3) + '" font-size="10" text-anchor="end" fill="#64748b">' + numTxt(v) + '</text>';
      }
    }
    s += '<path d="M' + m + ' ' + Y(0) + 'H' + (W - m) + 'M' + X(0) + ' ' + (W - m) + 'V' + m + '" stroke="#475569" stroke-width="1.2" fill="none"/>';
    s += '<text x="' + (W - m + 2) + '" y="' + (Y(0) - 4) + '" font-size="11" fill="#475569" text-anchor="end">x</text>';
    s += '<text x="' + (X(0) + 5) + '" y="' + (m + 8) + '" font-size="11" fill="#475569">y</text>';
    s += '<defs><clipPath id="' + id + '"><rect x="' + m + '" y="' + m + '" width="' + (W - 2 * m) + '" height="' + (W - 2 * m) + '"/></clipPath></defs>';
    var col = ['#0d47a1', '#e65100'];
    E.forEach(function (e, n) {
      var a = e[0], b = e[1], c = e[2], p1, p2;
      if (b !== 0 && Math.abs(b) >= Math.abs(a)) { p1 = [-h, (c + a * h) / b]; p2 = [h, (c - a * h) / b]; }
      else if (a !== 0) { p1 = [(c + b * h) / a, -h]; p2 = [(c - b * h) / a, h]; }
      else return;
      s += '<line clip-path="url(#' + id + ')" x1="' + X(p1[0]) + '" y1="' + Y(p1[1]) + '" x2="' + X(p2[0]) + '" y2="' + Y(p2[1]) +
        '" stroke="' + col[n] + '" stroke-width="2.6"' + (n === 1 ? ' stroke-dasharray="8 5"' : '') + '/>';
    });
    if (P) {
      s += '<circle cx="' + X(P[0]) + '" cy="' + Y(P[1]) + '" r="4.5" fill="#2e7d32" stroke="#fff" stroke-width="1.5"/>';
      var izq = X(P[0]) > W * 0.62;
      s += '<text x="' + (X(P[0]) + (izq ? -8 : 8)) + '" y="' + (Y(P[1]) - 8) + '" font-size="12" font-weight="700" fill="#1b5e20" text-anchor="' +
        (izq ? 'end' : 'start') + '" paint-order="stroke" stroke="#fff" stroke-width="3">' + rotuloP + '</text>';
    }
    return '<figure style="margin:.4rem 0;max-width:360px"><svg viewBox="0 0 ' + W + ' ' + W + '" width="100%" role="img" aria-label="' + esc(alt) + '">' + s + '</svg></figure>';
  }

  reg('grafico2', function (node) {
    build(node, t('Interpretación gráfica', 'Interpretació gràfica', 'Graphical interpretation'),
      t('Con <b>dos incógnitas</b> cada ecuación es una recta y resolver el sistema es buscar los puntos comunes. Escribe dos ecuaciones con dos incógnitas (cada línea: coeficiente de x, coeficiente de y y término independiente).',
        'Amb <b>dues incògnites</b> cada equació és una recta i resoldre el sistema és buscar els punts comuns. Escriu dues equacions amb dues incògnites (cada línia: coeficient de x, coeficient de y i terme independent).',
        'With <b>two unknowns</b> each equation is a line, and solving the system means finding the common points. Type two equations in two unknowns (each line: coefficient of x, coefficient of y and constant term).'),
      [
        { id: 'S', label: t('Dos ecuaciones', 'Dues equacions', 'Two equations'), rows: 3, value: '1 1 3\n1 -1 1' },
        ps([
          [t('Secantes', 'Secants', 'Intersecting'), '1 1 3\n1 -1 1'],
          [t('Coincidentes', 'Coincidents', 'Coincident'), '1 1 3\n2 2 6'],
          [t('Paralelas', 'Paral·leles', 'Parallel'), '1 1 3\n2 2 5']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        if (p.n !== 2 || p.m !== 2) return err(t('Escribe exactamente <b>dos</b> ecuaciones con <b>dos</b> incógnitas (tres números por línea).',
          'Escriu exactament <b>dues</b> equacions amb <b>dues</b> incògnites (tres nombres per línia).',
          'Type exactly <b>two</b> equations in <b>two</b> unknowns (three numbers per line).'));
        var res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        var sinRecta = p.A.some(function (r) { return F.isZero(r[0]) && F.isZero(r[1]); });
        if (sinRecta) {
          return h + warn(t('Alguna ecuación tiene los dos coeficientes a cero, así que no representa una recta. Aun así, el sistema es ',
            'Alguna equació té els dos coeficients iguals a zero, així que no representa cap recta. Tot i això, el sistema és ',
            'One equation has both coefficients equal to zero, so it is not a line. Even so, the system is ') + etiqueta(res.tipo) + '.');
        }
        var E = p.amp.map(function (r) { return r.map(F.num); });
        var P = null, rot = '';
        if (res.tipo === 'SCD') {
          var x = res.sol[0].cte, y = res.sol[1].cte;
          P = [F.num(x), F.num(y)];
          rot = '(' + F.str(x) + ', ' + F.str(y) + ')';
        }
        h += graficaRectas(E, P, rot, t('Gráfica de las dos rectas del sistema', 'Gràfica de les dues rectes del sistema', 'Graph of the two lines of the system'));
        h += '<p><span style="color:#0d47a1;font-weight:700">━</span> ' + k(ladoIzq(p.A[0], 2) + ' = ' + F.tex(p.b[0])) +
          ' &nbsp; <span style="color:#e65100;font-weight:700">╌╌</span> ' + k(ladoIzq(p.A[1], 2) + ' = ' + F.tex(p.b[1])) + '</p>';
        var tabla = [
          [t('Rectas <b>secantes</b>', 'Rectes <b>secants</b>', '<b>Intersecting</b> lines'), t('un punto común', 'un punt comú', 'one common point'), 'SCD'],
          [t('Rectas <b>coincidentes</b>', 'Rectes <b>coincidents</b>', '<b>Coincident</b> lines'), t('todos los puntos comunes', 'tots els punts comuns', 'all points in common'), 'SCI'],
          [t('Rectas <b>paralelas</b> distintas', 'Rectes <b>paral·leles</b> diferents', 'Distinct <b>parallel</b> lines'), t('ningún punto común', 'cap punt comú', 'no common point'), 'SI']
        ];
        h += '<table class="ap-tbl"><thead><tr><th>' + t('Posición', 'Posició', 'Position') + '</th><th>' + t('Puntos comunes', 'Punts comuns', 'Common points') +
          '</th><th>' + t('Tipo', 'Tipus', 'Type') + '</th></tr></thead><tbody>';
        tabla.forEach(function (f) {
          h += '<tr' + (f[2] === res.tipo ? ' class="mx-pivot"' : '') + '><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + f[2] + '</td></tr>';
        });
        h += '</tbody></table>';
        if (res.tipo === 'SCD') {
          h += ok(t('Las rectas se cortan en ', 'Les rectes es tallen a ', 'The lines meet at ') +
            k('\\left(' + F.tex(res.sol[0].cte) + ',\\, ' + F.tex(res.sol[1].cte) + '\\right)') + ': ' + etiqueta('SCD') + '.');
        } else if (res.tipo === 'SCI') {
          h += ok(t('Las dos ecuaciones representan la <b>misma</b> recta (una es múltiplo de la otra): ', 'Les dues equacions representen la <b>mateixa</b> recta (una és múltiple de l’altra): ',
            'Both equations represent the <b>same</b> line (one is a multiple of the other): ') + etiqueta('SCI') + '.');
        } else {
          h += err(t('Los coeficientes son proporcionales pero los términos independientes no: rectas paralelas, ', 'Els coeficients són proporcionals però els termes independents no: rectes paral·leles, ',
            'The coefficients are proportional but the constant terms are not: parallel lines, ') + etiqueta('SI') + '.');
        }
        h += info(t('Con tres incógnitas cada ecuación es un <b>plano</b>, y con más de tres ya no hay dibujo. El álgebra, en cambio, funciona igual.',
          'Amb tres incògnites cada equació és un <b>pla</b>, i amb més de tres ja no hi ha dibuix. L’àlgebra, en canvi, funciona igual.',
          'With three unknowns each equation is a <b>plane</b>, and with more than three there is no picture. Algebra, however, works the same way.'));
        return h;
      });
  });

  /* ---------- Resolución de un sistema escalonado, de abajo arriba ---------- */
  function pivote(row, n) { for (var j = 0; j < n; j++) if (!F.isZero(row[j])) return j; return -1; }
  function esEscalonado(amp, n) {
    var ant = -1, nulas = false;
    for (var i = 0; i < amp.length; i++) {
      var p = pivote(amp[i], n);
      if (p < 0) { nulas = true; continue; }
      if (nulas || p <= ant) return false;
      ant = p;
    }
    return true;
  }
  function abajoArriba(amp, n) {
    var lista = [], i;
    for (i = 0; i < amp.length; i++) {
      if (pivote(amp[i], n) < 0 && !F.isZero(amp[i][n])) {
        return err(t('La ecuación ' + (i + 1) + ' dice ', 'L’equació ' + (i + 1) + ' diu ', 'Equation ' + (i + 1) + ' says ') + k('0 = ' + F.tex(amp[i][n])) +
          t(', que es imposible: sistema ', ', que és impossible: sistema ', ', which is impossible: the system is ') + etiqueta('SI') + '.');
      }
    }
    var filaDe = {};
    amp.forEach(function (row, q) { var p = pivote(row, n); if (p >= 0) filaDe[p] = q; });
    var libres = [];
    for (var j = 0; j < n; j++) if (filaDe[j] === undefined) libres.push(j);
    var expr = [];
    libres.forEach(function (lc, idx) {
      var cf = libres.map(function (_, q) { return q === idx ? UNO : CERO; });
      expr[lc] = { cte: CERO, cf: cf };
    });
    if (libres.length) {
      lista.push((libres.length === 1
        ? t('La incógnita sin ecuación propia queda libre: ', 'La incògnita sense equació pròpia queda lliure: ', 'The unknown without its own equation is free: ')
        : t('Las incógnitas sin ecuación propia quedan libres: ', 'Les incògnites sense equació pròpia queden lliures: ', 'Unknowns without their own equation are free: ')) +
        libres.map(function (c, q) { return k(nombre(c, n) + ' = ' + LETRAS[q]); }).join(', ') + '.');
    }
    for (var c = n - 1; c >= 0; c--) {
      if (filaDe[c] === undefined) continue;
      var row = amp[filaDe[c]], a = row[c];
      var cte = row[n], cf = libres.map(function () { return CERO; });
      var num = F.tex(row[n]), hay = false;
      for (var q = c + 1; q < n; q++) {
        if (F.isZero(row[q])) continue;
        hay = true;
        var e = expr[q];
        cte = F.sub(cte, F.mul(row[q], e.cte));
        cf = cf.map(function (x, r) { return F.sub(x, F.mul(row[q], e.cf[r])); });
        var val = afinTex(e.cte, e.cf);
        var negado = F.neg(row[q]);
        var coef = F.eq(F.abs(negado), UNO) ? '' : F.tex(F.abs(negado)) + '\\cdot ';
        num += (F.sign(negado) < 0 ? ' - ' : ' + ') + coef + (/^[0-9]|^\\lambda|^\\mu|^\\nu/.test(val) && !/[+\-]/.test(val) ? val : '\\left(' + val + '\\right)');
      }
      cte = F.div(cte, a);
      cf = cf.map(function (x) { return F.div(x, a); });
      expr[c] = { cte: cte, cf: cf };
      var fin = afinTex(cte, cf);
      var medio = '';
      if (hay || !F.eq(a, UNO)) {
        medio = F.eq(a, UNO) ? num : '\\dfrac{' + num + '}{' + F.tex(a) + '}';
        if (medio === fin) medio = '';
      }
      lista.push(t('De la ecuación ' + (filaDe[c] + 1), 'De l’equació ' + (filaDe[c] + 1), 'From equation ' + (filaDe[c] + 1)) +
        (hay || !F.eq(a, UNO) ? ', ' + k(ladoIzq(row, n) + ' = ' + F.tex(row[n])) + ':<br>' : ': ') +
        k(nombre(c, n) + ' = ' + (medio ? medio + ' = ' : '') + fin));
    }
    return pasos(lista);
  }

  reg('escalonado', function (node) {
    build(node, t('Sistemas escalonados', 'Sistemes esglaonats', 'Echelon systems'),
      t('Un sistema está <b>escalonado</b> cuando cada ecuación empieza con una incógnita posterior a la de la ecuación anterior. Se resuelve de abajo arriba, sin ningún método especial.',
        'Un sistema està <b>esglaonat</b> quan cada equació comença amb una incògnita posterior a la de l’equació anterior. Es resol de baix a dalt, sense cap mètode especial.',
        'A system is in <b>echelon form</b> when each equation starts with a later unknown than the equation above it. It is solved from the bottom up, with no special method.') + ' ' + FORMATO,
      [
        { id: 'S', label: t('Sistema escalonado', 'Sistema esglaonat', 'Echelon system'), rows: 4, value: '3 -1 2 0\n0 1 -1 1\n0 0 1 1' },
        ps([
          [t('Ejemplo del libro', 'Exemple del llibre', 'Textbook example'), '3 -1 2 0\n0 1 -1 1\n0 0 1 1'],
          [t('Con un parámetro', 'Amb un paràmetre', 'With a parameter'), '1 2 -1 4\n0 1 1 1'],
          [t('Incompatible', 'Incompatible', 'Inconsistent'), '1 1 1 2\n0 1 1 1\n0 0 0 3'],
          [t('Sin escalonar', 'Sense esglaonar', 'Not in echelon form'), '1 1 1 6\n2 1 0 4\n1 0 0 1']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        var amp = p.amp;
        if (esEscalonado(amp, p.n)) {
          h += ok(t('Está escalonado: cada ecuación empieza más a la derecha que la anterior.',
            'Està esglaonat: cada equació comença més a la dreta que l’anterior.',
            'It is in echelon form: each equation starts further to the right than the one above.'));
        } else {
          h += warn(t('Este sistema <b>no</b> está escalonado. Primero lo escalonamos con transformaciones elementales:',
            'Aquest sistema <b>no</b> està esglaonat. Primer l’esglaonem amb transformacions elementals:',
            'This system is <b>not</b> in echelon form. First we reduce it with elementary operations:'));
          var g = gauss(amp, p.n);
          h += stepsView(g.steps.slice(1), p.n);
          amp = g.M;
        }
        h += '<p><b>' + t('Resolución de abajo arriba:', 'Resolució de baix a dalt:', 'Back substitution:') + '</b></p>';
        h += abajoArriba(amp, p.n);
        var res = analiza(p.A, p.b);
        if (res.tipo !== 'SI') {
          h += kd(texSolucion(res)) + '<p>' + etiqueta(res.tipo) + '</p>';
          h += info(t('El método de Gauss consiste en llegar a esta situación: convertir cualquier sistema en uno escalonado <b>equivalente</b>, es decir, con las mismas soluciones.',
            'El mètode de Gauss consisteix a arribar a aquesta situació: convertir qualsevol sistema en un d’esglaonat <b>equivalent</b>, és a dir, amb les mateixes solucions.',
            'Gaussian elimination is exactly about getting here: turning any system into an <b>equivalent</b> echelon system, with the same solutions.'));
        }
        return h;
      });
  });

  /* ==================================================================
     3.2 · Expresión matricial
     ================================================================== */
  function incognitas(n) {
    var a = [];
    for (var j = 0; j < n; j++) a.push([nombre(j, n)]);
    return a;
  }
  reg('matricial', function (node) {
    build(node, t('Expresión matricial', 'Expressió matricial', 'Matrix form'),
      t('El applet separa el sistema en sus matrices y muestra la matriz ampliada. ',
        'L’applet separa el sistema en les seves matrius i mostra la matriu ampliada. ',
        'The applet splits the system into its matrices and shows the augmented matrix. ') + FORMATO,
      [
        { id: 'S', label: SIST, rows: 4, value: '1 1 -1 0\n-2 -1 1 -1\n1 -1 2 0' },
        ps([
          [t('Ejemplo del libro', 'Exemple del llibre', 'Textbook example'), '1 1 -1 0\n-2 -1 1 -1\n1 -1 2 0'],
          [t('2 ecuaciones, 3 incógnitas', '2 equacions, 3 incògnites', '2 equations, 3 unknowns'), '1 1 1 3\n1 -1 0 1']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += kd(texM(p.A) + '\\cdot ' + texM(incognitas(n)) + ' = ' + texM(vec(p.b)));
        h += '<div class="mx-grid">' + view(p.A, { name: 'A' }) + view(incognitas(n), { name: 'X' }) + view(vec(p.b), { name: 'B' }) + '</div>';
        h += '<p><b>' + t('Matriz ampliada', 'Matriu ampliada', 'Augmented matrix') + '</b>' +
          t(', la que se usa en Gauss y en Rouché-Frobenius:', ', la que s’usa a Gauss i a Rouché-Frobenius:', ', the one used in Gaussian elimination and in the Rouché-Frobenius theorem:') + '</p>';
        h += '<div class="mx-flex">' + viewAmp(p.amp, n, { name: 'A^{*}' }) + '</div>';
        h += info(k('A') + t(' es la <b>matriz de coeficientes</b>, ', ' és la <b>matriu de coeficients</b>, ', ' is the <b>coefficient matrix</b>, ') +
          k('X') + t(' la de <b>incógnitas</b> y ', ' la d’<b>incògnites</b> i ', ' the matrix of <b>unknowns</b> and ') +
          k('B') + t(' la de <b>términos independientes</b>. El sistema se resume en ', ' la de <b>termes independents</b>. El sistema es resumeix en ',
            ' the matrix of <b>constant terms</b>. The system becomes ') + k('A\\cdot X = B') + '.');
        if (p.m === n) {
          var d = det(p.A);
          h += '<p>' + k('A') + t(' es cuadrada de orden ', ' és quadrada d’ordre ', ' is square of order ') + n + t(' y ', ' i ', ' and ') + k('|A| = ' + F.tex(d)) + '.</p>';
          h += F.isZero(d)
            ? warn(t('Como ', 'Com que ', 'Since ') + k('|A| = 0') + t(', <b>no</b> existe ', ', <b>no</b> existeix ', ', there is <b>no</b> ') + k('A^{-1}') +
              t(' y no se puede usar el método de la matriz inversa. Habrá que usar Gauss.', ' i no es pot fer servir el mètode de la matriu inversa. Caldrà fer servir Gauss.',
                ' and the inverse matrix method cannot be used. Use Gaussian elimination.'))
            : ok(t('Como ', 'Com que ', 'Since ') + k('|A| \\neq 0') + t(', existe ', ', existeix ', ', ') + k('A^{-1}') +
              t(' y ', ' i ', ' exists and ') + k('X = A^{-1}B') + t('. Compruébalo en el applet siguiente.', '. Comprova-ho a l’applet següent.', '. Check it in the next applet.'));
        } else {
          h += warn(t('Hay ' + nEc(p.m) + ' y ' + nInc(n) + ', así que ', 'Hi ha ' + nEc(p.m) + ' i ' + nInc(n) + ', així que ', 'There are ' + nEc(p.m) + ' and ' + nInc(n) + ', so ') +
            k('A') + t(' no es cuadrada y no tiene inversa: el método matricial no sirve. Gauss y Rouché-Frobenius sí.',
              ' no és quadrada i no té inversa: el mètode matricial no serveix. Gauss i Rouché-Frobenius sí.',
              ' is not square and has no inverse: the matrix method does not apply. Gaussian elimination and Rouché-Frobenius do.'));
        }
        return h;
      });
  });

  reg('inversamat', function (node) {
    build(node, t('Resolver con la matriz inversa', 'Resoldre amb la matriu inversa', 'Solving with the inverse matrix'),
      t('Si ', 'Si ', 'If ') + k('A') + t(' es cuadrada y ', ' és quadrada i ', ' is square and ') + k('|A| \\neq 0') +
        t(', el sistema se resuelve como ', ', el sistema es resol com ', ', the system is solved as ') + k('X = A^{-1}B') + '. ' + FORMATO,
      [
        { id: 'S', label: SIST, rows: 4, value: '6 1 15\n2 -3 8' },
        ps([
          ['2×2', '6 1 15\n2 -3 8'],
          ['3×3', '1 1 -1 0\n-2 -1 1 -1\n1 -1 2 0'],
          [t('Caso que falla', 'Cas que falla', 'A failing case'), '1 1 2\n2 2 5']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        if (p.m !== n) {
          return err(t('Este método necesita <b>tantas ecuaciones como incógnitas</b>. Tienes ' + nEc(p.m) + ' y ' + nInc(n) + ': ',
            'Aquest mètode necessita <b>tantes equacions com incògnites</b>. Tens ' + nEc(p.m) + ' i ' + nInc(n) + ': ',
            'This method needs <b>as many equations as unknowns</b>. You have ' + nEc(p.m) + ' and ' + nInc(n) + ': ') +
            k('A') + t(' no es cuadrada y no puede tener inversa.', ' no és quadrada i no pot tenir inversa.', ' is not square and cannot have an inverse.'));
        }
        var d = det(p.A);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        var paso1 = '<b>' + t('Determinante.', 'Determinant.', 'Determinant.') + '</b><div class="mx-flex">' + viewDet(p.A, { name: '|A|' }) + k('= ' + F.tex(d)) + '</div>';
        if (F.isZero(d)) {
          h += pasos([paso1]);
          h += err(t('El determinante es <b>cero</b>: no existe ', 'El determinant és <b>zero</b>: no existeix ', 'The determinant is <b>zero</b>: there is no ') + k('A^{-1}') +
            t(' y este método <b>no se puede aplicar</b>. El sistema puede ser incompatible o compatible indeterminado; se averigua con Gauss o Rouché-Frobenius.',
              ' i aquest mètode <b>no es pot aplicar</b>. El sistema pot ser incompatible o compatible indeterminat; s’esbrina amb Gauss o Rouché-Frobenius.',
              ' and this method <b>cannot be used</b>. The system may be inconsistent or indeterminate; Gaussian elimination or Rouché-Frobenius will tell.'));
          h += info(t('De hecho, este sistema es ', 'De fet, aquest sistema és ', 'In fact, this system is ') + etiqueta(analiza(p.A, p.b).tipo) + '.');
          return h;
        }
        var Ad = adj(p.A), Inv = invAdj(p.A), B = vec(p.b), X = mulM(Inv, B);
        h += pasos([paso1,
          '<b>' + t('Matriz de los adjuntos y su transpuesta.', 'Matriu dels adjunts i la seva transposada.', 'Cofactor matrix and its transpose.') + '</b>' +
            '<div class="mx-grid">' + view(Ad, { name: '\\operatorname{Adj}(A)' }) + view(transM(Ad), { name: '\\operatorname{Adj}(A)^t' }) + '</div>',
          '<b>' + t('Inversa: ', 'Inversa: ', 'Inverse: ') + '</b>' + k('A^{-1} = \\dfrac{1}{|A|}\\operatorname{Adj}(A)^t') +
            '<div class="mx-flex">' + view(Inv, { name: 'A^{-1}' }) + '</div>',
          '<b>' + t('Multiplicar: ', 'Multiplicar: ', 'Multiply: ') + '</b>' + k('AX = B \\;\\Rightarrow\\; A^{-1}AX = A^{-1}B \\;\\Rightarrow\\; X = A^{-1}B') +
            '<div class="mx-flex">' + view(Inv) + k('\\cdot') + view(B) + k('=') + view(X, { name: 'X' }) + '</div>'
        ]);
        h += ok(t('Solución: ', 'Solució: ', 'Solution: ') + X.map(function (r, j) { return k(nombre(j, n) + ' = ' + F.tex(r[0])); }).join(', ') + '.');
        h += '<div class="mx-flex"><span>' + t('Comprobación:', 'Comprovació:', 'Check:') + '</span>' + view(mulM(p.A, X), { name: 'A\\cdot X' }) +
          '<span>' + t('coincide con', 'coincideix amb', 'equals') + '</span>' + view(B, { name: 'B' }) + '</div>';
        h += warn(t('Cuidado con el orden: es ', 'Compte amb l’ordre: és ', 'Mind the order: it is ') + k('X = A^{-1}B') +
          t(', con la inversa <b>a la izquierda</b>. ', ', amb la inversa <b>a l’esquerra</b>. ', ', with the inverse <b>on the left</b>. ') + k('BA^{-1}') +
          t(' daría otra cosa o ni siquiera existiría.', ' donaria una altra cosa o ni tan sols existiria.', ' would give something else, or might not even exist.'));
        return h;
      });
  });

  /* ==================================================================
     3.3 · Método de Gauss
     ================================================================== */
  reg('gauss', function (node) {
    build(node, t('Método de Gauss', 'Mètode de Gauss', 'Gaussian elimination'),
      t('El applet escalona la <b>matriz ampliada</b> paso a paso (con un 1 como pivote siempre que puede) y después resuelve de abajo arriba. ',
        'L’applet esglaona la <b>matriu ampliada</b> pas a pas (amb un 1 com a pivot sempre que pot) i després resol de baix a dalt. ',
        'The applet reduces the <b>augmented matrix</b> step by step (using a 1 as pivot whenever it can) and then back-substitutes. ') + FORMATO,
      [
        { id: 'S', label: SIST, rows: 5, value: '1 -3 2 -1\n-2 0 4 -6\n1 -2 1 0' },
        ps([
          [t('Ejemplo del libro', 'Exemple del llibre', 'Textbook example'), '1 -3 2 -1\n-2 0 4 -6\n1 -2 1 0'],
          [t('Actividad 1a', 'Activitat 1a', 'Activity 1a'), '1 2 -2 1\n0 1 -1 1\n3 0 -2 7'],
          [t('Con fracciones', 'Amb fraccions', 'With fractions'), '2 3 1\n3 -1 7']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, g = gauss(p.amp, n), res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += stepsView(g.steps, n);
        h += '<p>' + k('\\operatorname{rg}(A) = ' + res.rA) + ', ' + k('\\operatorname{rg}(A^{*}) = ' + res.rAmp) + ', ' + nInc(n) + ' → ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err(t('Aparece una ecuación ', 'Apareix una equació ', 'An equation ') + k('0 = b') + t(' con ', ' amb ', ' with ') + k('b \\neq 0') +
            t(', que es <b>imposible</b>: no hay solución.', ', que és <b>impossible</b>: no hi ha solució.', ' appears, which is <b>impossible</b>: there is no solution.'));
        } else {
          h += '<p><b>' + t('Resolución de abajo arriba:', 'Resolució de baix a dalt:', 'Back substitution:') + '</b></p>';
          h += abajoArriba(g.M, n);
          h += kd(texSolucion(res));
          if (res.tipo === 'SCI') {
            h += info(t('Hay ', 'Hi ha ', 'There are ') + nPar(res.libertad) + t(' libres. La respuesta es la expresión completa: un ejemplo suelto no basta.',
              ' lliures. La resposta és l’expressió completa: un exemple solt no n’hi ha prou.', ' free. The answer is the full expression: a single example is not enough.'));
          }
        }
        h += info(t('Las transformaciones permitidas (intercambiar ecuaciones, multiplicar por un número distinto de 0 y sumar a una ecuación un múltiplo de otra) <b>no cambian las soluciones</b>.',
          'Les transformacions permeses (intercanviar equacions, multiplicar per un nombre diferent de 0 i sumar a una equació un múltiple d’una altra) <b>no canvien les solucions</b>.',
          'The allowed operations (swapping equations, multiplying by a non-zero number and adding a multiple of one equation to another) <b>do not change the solutions</b>.'));
        h += warn(t('Una fila <b>entera de ceros</b>, término independiente incluido, es una ecuación trivial y se puede suprimir: era combinación de las otras.',
          'Una fila <b>sencera de zeros</b>, terme independent inclòs, és una equació trivial i es pot suprimir: era combinació de les altres.',
          'A row made <b>entirely of zeros</b>, constant term included, is a trivial equation and can be removed: it was a combination of the others.'));
        return h;
      });
  });

  reg('gaussdisc', function (node) {
    build(node, t('Discutir con Gauss', 'Discutir amb Gauss', 'Discussing with Gauss'),
      t('Discutir un sistema es clasificarlo según cuántas soluciones tiene. Con Gauss se mira la matriz escalonada. ',
        'Discutir un sistema és classificar-lo segons quantes solucions té. Amb Gauss es mira la matriu esglaonada. ',
        'Discussing a system means classifying it by its number of solutions. With Gauss you read the echelon matrix. ') + FORMATO,
      [
        { id: 'S', label: SIST, rows: 5, value: '1 1 -1 2\n2 -1 2 -2\n3 0 1 0' },
        ps([
          [t('Libro: indeterminado', 'Llibre: indeterminat', 'Textbook: indeterminate'), '1 1 -1 2\n2 -1 2 -2\n3 0 1 0'],
          [t('Libro: incompatible', 'Llibre: incompatible', 'Textbook: inconsistent'), '1 1 -1 2\n2 -1 2 -2\n3 0 1 1'],
          [t('Determinado', 'Determinat', 'Determinate'), '1 1 1 6\n1 -1 1 2\n2 1 -1 1']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, g = gauss(p.amp, n), res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>' + t('Matriz escalonada:', 'Matriu esglaonada:', 'Echelon matrix:') + '</p><div class="mx-flex">' + viewAmp(g.M, n) + '</div>';
        var noNulas = g.M.filter(function (row) { return row.some(function (x) { return !F.isZero(x); }); }).length;
        var absurda = g.M.some(function (row) { return pivote(row, n) < 0 && !F.isZero(row[n]); });
        var filas = [
          [t('Una fila con coeficientes nulos y término independiente no nulo', 'Una fila amb coeficients nuls i terme independent no nul', 'A row with zero coefficients and a non-zero constant term'), k('0 = b') + t(', imposible', ', impossible', ', impossible'), 'SI'],
          [t('Si no, tantas filas no nulas como incógnitas', 'Si no, tantes files no nul·les com incògnites', 'Otherwise, as many non-zero rows as unknowns'), t('se despejan todas', 's’aïllen totes', 'every unknown is solved'), 'SCD'],
          [t('Si no, menos filas no nulas que incógnitas', 'Si no, menys files no nul·les que incògnites', 'Otherwise, fewer non-zero rows than unknowns'), t('quedan parámetros libres', 'queden paràmetres lliures', 'free parameters remain'), 'SCI']
        ];
        h += '<table class="ap-tbl"><thead><tr><th>' + t('Qué aparece al escalonar', 'Què apareix en esglaonar', 'What the echelon form shows') + '</th><th>' +
          t('Qué significa', 'Què significa', 'Meaning') + '</th><th>' + t('Tipo', 'Tipus', 'Type') + '</th></tr></thead><tbody>';
        filas.forEach(function (f) {
          h += '<tr' + (f[2] === res.tipo ? ' class="mx-pivot"' : '') + '><td>' + f[0] + '</td><td>' + f[1] + '</td><td>' + f[2] + '</td></tr>';
        });
        h += '</tbody></table>';
        h += '<p>' + (absurda ? t('Hay una fila imposible', 'Hi ha una fila impossible', 'There is an impossible row') :
          t('Filas no nulas: ', 'Files no nul·les: ', 'Non-zero rows: ') + noNulas) + '; ' + nInc(n) + ' → ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SI') h += kd(texSolucion(res));
        h += info(t('Compara los dos ejemplos del libro: solo cambia <b>un número</b>, el último término independiente, y el sistema pasa de infinitas soluciones a ninguna. La compatibilidad no depende solo de los coeficientes.',
          'Compara els dos exemples del llibre: només canvia <b>un nombre</b>, l’últim terme independent, i el sistema passa d’infinites solucions a cap. La compatibilitat no depèn només dels coeficients.',
          'Compare the two textbook examples: only <b>one number</b> changes, the last constant term, and the system goes from infinitely many solutions to none. Consistency does not depend on the coefficients alone.'));
        return h;
      });
  });

  reg('gaussparam', function (node) {
    build(node, t('Gauss con un parámetro', 'Gauss amb un paràmetre', 'Gauss with a parameter'),
      t('Los coeficientes o los términos independientes pueden llevar un parámetro, <code>k</code> o <code>m</code>, con expresiones como <code>k</code>, <code>2k-1</code>, <code>k+3</code> o <code>k/2</code>. Mueve el deslizador para ver el escalonado con un valor concreto. Los <b>valores críticos</b> se calculan de forma exacta.',
        'Els coeficients o els termes independents poden portar un paràmetre, <code>k</code> o <code>m</code>, amb expressions com <code>k</code>, <code>2k-1</code>, <code>k+3</code> o <code>k/2</code>. Mou el control lliscant per veure l’esglaonament amb un valor concret. Els <b>valors crítics</b> es calculen de manera exacta.',
        'Coefficients or constant terms may contain a parameter, <code>k</code> or <code>m</code>, with expressions such as <code>k</code>, <code>2k-1</code>, <code>k+3</code> or <code>k/2</code>. Move the slider to see the reduction for one value. The <b>critical values</b> are computed exactly.'),
      [
        { id: 'S', label: t('Sistema con parámetro', 'Sistema amb paràmetre', 'System with a parameter'), rows: 5, value: '2 -1 2 2\n2 0 -4 -4\n0 -1 k 1' },
        { id: 'k', label: t('Valor del parámetro', 'Valor del paràmetre', 'Parameter value'), type: 'range', min: -8, max: 8, step: 0.5, value: 2 },
        ps([
          [t('Ejemplo del libro', 'Exemple del llibre', 'Textbook example'), '2 -1 2 2\n2 0 -4 -4\n0 -1 k 1'],
          [t('Dos valores críticos', 'Dos valors crítics', 'Two critical values'), 'k 1 1 1\n1 k 1 1\n1 1 k 1'],
          [t('Crítico en 1/3', 'Crític en 1/3', 'Critical at 1/3'), '3 1 1\n1 k 0']
        ])
      ],
      function (v, extra) {
        var gk = gridK(v.S);
        if (gk.err) return err(gk.err);
        var kv = extra.kx || parseEntry(v.k);
        var ev = evalG(gk, kv), n = gk.n;
        var h = '<p><b>' + t('Para ', 'Per a ', 'For ') + k(gk.letra + ' = ' + F.tex(kv)) + '</b></p>';
        h += '<div class="mx-flex">' + kd(texSistema(ev.A, ev.b)) + '</div>';
        var g = gauss(ev.amp, n), res = analiza(ev.A, ev.b);
        h += stepsView(g.steps, n);
        h += '<p>' + k('\\operatorname{rg}(A) = ' + res.rA) + ', ' + k('\\operatorname{rg}(A^{*}) = ' + res.rAmp) + ', ' + nInc(n) + ' → ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SI') h += kd(texSolucion(res));
        if (!gk.hayPar) {
          return h + info(t('Este sistema no tiene parámetro. Escribe <code>k</code> en algún coeficiente.',
            'Aquest sistema no té paràmetre. Escriu <code>k</code> en algun coeficient.', 'This system has no parameter. Type <code>k</code> in some coefficient.'));
        }
        var d = discute(gk);
        h += '<div class="ap-card"><div class="ap-card-tit">' + t('Discusión completa', 'Discussió completa', 'Complete discussion') + '</div>';
        h += tablaDisc(d, kv);
        h += botonesK(d, gk.letra) + '</div>';
        var cr = d.criticos.filter(function (c) { return c.exacto; })[0];
        var aviso = t('El error que invalida la discusión: <b>dividir por una expresión con parámetro</b> sin comprobar antes que no se anula.',
          'L’error que invalida la discussió: <b>dividir per una expressió amb paràmetre</b> sense comprovar abans que no s’anul·la.',
          'The mistake that ruins a discussion: <b>dividing by an expression containing the parameter</b> without first checking it is not zero.');
        if (cr) {
          var factor = gk.letra + (F.isZero(cr.exacto) ? '' : (F.sign(cr.exacto) < 0 ? '+' : '-') + F.tex(F.abs(cr.exacto)));
          aviso += ' ' + t('Por ejemplo, si al escalonar divides por ', 'Per exemple, si en esglaonar divideixes per ', 'For example, if you divide by ') + k(factor) +
            t(' estás suponiendo que ', ' estàs suposant que ', ' during the reduction, you are assuming ') + k(gk.letra + ' \\neq ' + cr.tex) +
            t(', que es justo uno de los casos que había que estudiar.', ', que és justament un dels casos que calia estudiar.', ', which is precisely one of the cases you had to study.');
        }
        h += warn(aviso);
        return h;
      });
  });

  /* ------------------------------------------------------------------
     API pública y arranque
     ------------------------------------------------------------------ */
  window.SIS = {
    LANG: LANG, t: t, COMA: COMA, F: F, R: R, CERO: CERO, UNO: UNO,
    parseEntry: parseEntry, parseSis: parseSis, parseM: parseM, celdas: celdas, lineas: lineas,
    NOM: NOM, nombre: nombre, FORMATO: FORMATO, LETRAS: LETRAS,
    nEc: nEc, nInc: nInc, nPar: nPar, nGrados: nGrados,
    transM: transM, mulM: mulM, eqM: eqM, minor: minor, det: det, adj: adj, invAdj: invAdj,
    gauss: gauss, rango: rango, rref: rref, analiza: analiza, cramer: cramer,
    gridK: gridK, evalG: evalG, discute: discute, polTex: polTex, factTex: factTex,
    tablaDisc: tablaDisc, redaccion: redaccion, botonesK: botonesK,
    k: k, kd: kd, texM: texM, view: view, viewDet: viewDet, viewAmp: viewAmp, vec: vec,
    ladoIzq: ladoIzq, afinTex: afinTex, texSistema: texSistema, texSolucion: texSolucion,
    etiqueta: etiqueta, tipoTexto: tipoTexto, renderTex: renderTex, stepsView: stepsView, ps: ps, pasos: pasos,
    ok: ok, info: info, warn: warn, err: err, esc: esc,
    build: build, need: need, reg: reg, registry: registry, log: []
  };

  function boot() {
    var nodes = document.querySelectorAll('[data-applet-sis]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.getAttribute('data-mounted') === '1') continue;
      var key = node.getAttribute('data-applet-sis'), fn = registry[key];
      node.setAttribute('data-mounted', '1');
      try {
        if (!fn) throw new Error(t('no existe ningún applet con esa clave', 'no existeix cap applet amb aquesta clau', 'there is no applet with that key'));
        fn(node);
      } catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">' + t('El applet no se ha podido cargar: ', 'L’applet no s’ha pogut carregar: ', 'The applet could not be loaded: ') +
          '<code>' + esc(key) + '</code> (' + esc(e.message) + ').</div>';
        window.SIS.log.push({ clave: key, error: e.message, stack: e.stack });
      }
    }
  }
  window.SIS.boot = boot;
  /* Con «defer», DOMContentLoaded llega cuando sis-applets-extra.js ya ha registrado los suyos */
  if (document.readyState === 'complete') setTimeout(boot, 0);
  else {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
    window.addEventListener('load', boot);
  }
})();
