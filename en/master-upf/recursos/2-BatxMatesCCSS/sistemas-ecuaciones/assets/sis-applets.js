/* =====================================================================
   sis-applets.js — MOTOR DEL TEMA 3 SISTEMAS · 2.º Batx Mates CCSS
   Ubicación: 2-BatxMatesCCSS/sistemas/assets/sis-applets.js

   QUÉ ES
     Motor propio en JavaScript plano, sin OJS y sin dependencias de red.
     Expone window.SIS con aritmética EXACTA de fracciones. Aquí es
     imprescindible: la solución de un sistema sale fraccionaria casi
     siempre, y con decimales el alumno no reconocería su resultado.

     El núcleo numérico es el mismo, ya probado, de los temas 1 y 2,
     ampliado con lo propio de este tema: análisis de compatibilidad
     por rangos, forma reducida, solución paramétrica y Cramer.

   DEPENDENCIAS (vía assets/_scripts.html)
     ../assets/applets.css · assets/sis-applets.css
     ../assets/katex/katex.min.css · ../assets/katex/katex.min.js

   INSERCIÓN EN EL .qmd
     <div data-applet-sis="clave"></div>

   CLAVES DE ESTE ARCHIVO (partes 1, 2 y 3)
     ecuacionlineal · clasifica · grafico2 · escalonado
     matricial · inversamat
     gauss · gaussdisc · gaussparam

   ARRANQUE
     DOMContentLoaded + setTimeout(boot, 0), con guarda data-mounted.
   ===================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------
     1. FRACCIONES EXACTAS
     ------------------------------------------------------------------ */

  function gcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }

  function R(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) return { n: 0, d: 1, bad: true };
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  var F = {
    add: function (a, b) { return R(a.n * b.d + b.n * a.d, a.d * b.d); },
    sub: function (a, b) { return R(a.n * b.d - b.n * a.d, a.d * b.d); },
    mul: function (a, b) { return R(a.n * b.n, a.d * b.d); },
    div: function (a, b) { return b.n === 0 ? R(0, 0) : R(a.n * b.d, a.d * b.n); },
    neg: function (a) { return R(-a.n, a.d); },
    isZero: function (a) { return a.n === 0; },
    eq: function (a, b) { return a.n * b.d === b.n * a.d; },
    num: function (a) { return a.n / a.d; },
    str: function (a) { return a.d === 1 ? String(a.n) : a.n + '/' + a.d; },
    tex: function (a) {
      if (a.d === 1) return String(a.n);
      return (a.n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(a.n) + '}{' + a.d + '}';
    }
  };

  function parseEntry(s) {
    s = String(s).trim();
    if (!s.length) return null;
    if (/^[+-]?\d+$/.test(s)) return R(parseInt(s, 10), 1);
    var fr = s.match(/^([+-]?\d+)\s*\/\s*([+-]?\d+)$/);
    if (fr) { var d = parseInt(fr[2], 10); return d === 0 ? null : R(parseInt(fr[1], 10), d); }
    var de = s.match(/^([+-]?)(\d*)\.(\d+)$/);
    if (de) {
      var den = Math.pow(10, de[3].length);
      var num = (de[2] === '' ? 0 : parseInt(de[2], 10)) * den + parseInt(de[3], 10);
      return R(de[1] === '-' ? -num : num, den);
    }
    return null;
  }

  /* ------------------------------------------------------------------
     2. LECTURA DE SISTEMAS
     Formato: una ecuación por línea, coeficientes y término
     independiente separados por espacios. La última cifra de cada
     línea es el término independiente.
     ------------------------------------------------------------------ */

  function parseSis(txt) {
    var rows = String(txt == null ? '' : txt)
      .trim().split(/[\n;]+/)
      .map(function (r) { return r.trim(); })
      .filter(function (r) { return r.length > 0; });
    if (!rows.length) return { err: 'Write a system: one equation per line.' };
    var M = [], cols = null;
    for (var i = 0; i < rows.length; i++) {
      var cells = rows[i].split(/[\s,]+/).filter(function (c) { return c.length > 0; });
      var row = [];
      for (var j = 0; j < cells.length; j++) {
        var v = parseEntry(cells[j]);
        if (!v) {
          return { err: 'I don\'t understand."' + cells[j] + '» in the equation ' + (i + 1) +
            '. Write integers (3, -5), decimals with dot (2.5) or fractions (3/4).' };
        }
        row.push(v);
      }
      if (row.length < 2) return { err: 'The equation ' + (i + 1) + ' needs at least one coefficient and the constant term.' };
      if (cols === null) cols = row.length;
      else if (row.length !== cols) {
        return { err: 'All equations must have the same number of numbers: ' +
          (i + 1) + ' tiene ' + row.length + ' and the first has ' + cols +
          '. If an unknown does not appear, write a 0 on your site.' };
      }
      M.push(row);
    }
    var n = cols - 1;
    var A = M.map(function (r) { return r.slice(0, n); });
    var b = M.map(function (r) { return r[n]; });
    return { A: A, b: b, amp: M, m: M.length, n: n };
  }

  /* Solo la matriz, sin término independiente */
  function parseM(txt) {
    var p = parseSis(txt + ' 0');
    return p;
  }

  var NOM = ['x', 'y', 'z', 't', 'u', 'v'];
  function nombre(j, n) {
    if (n <= 4) return NOM[j];
    return 'x_{' + (j + 1) + '}';
  }

  /* ------------------------------------------------------------------
     3. ÁLGEBRA EXACTA
     ------------------------------------------------------------------ */

  function clone(A) { return A.map(function (r) { return r.slice(); }); }
  function ident(n) {
    var I = [];
    for (var i = 0; i < n; i++) { I.push([]); for (var j = 0; j < n; j++) I[i].push(i === j ? R(1) : R(0)); }
    return I;
  }
  function mulM(A, B) {
    var m = A.length, p = B.length, n = B[0].length, C = [];
    for (var i = 0; i < m; i++) {
      C.push([]);
      for (var j = 0; j < n; j++) {
        var s = R(0);
        for (var k = 0; k < p; k++) s = F.add(s, F.mul(A[i][k], B[k][j]));
        C[i].push(s);
      }
    }
    return C;
  }
  function transM(A) {
    var T = [];
    for (var j = 0; j < A[0].length; j++) { T.push([]); for (var i = 0; i < A.length; i++) T[j].push(A[i][j]); }
    return T;
  }
  function eqM(A, B) {
    if (!A || !B || A.length !== B.length || A[0].length !== B[0].length) return false;
    for (var i = 0; i < A.length; i++) for (var j = 0; j < A[0].length; j++) if (!F.eq(A[i][j], B[i][j])) return false;
    return true;
  }
  function minor(A, i, j) {
    var S = [];
    for (var a = 0; a < A.length; a++) {
      if (a === i) continue;
      var row = [];
      for (var b = 0; b < A[0].length; b++) { if (b === j) continue; row.push(A[a][b]); }
      S.push(row);
    }
    return S;
  }
  function det(A) {
    var n = A.length;
    if (n === 0) return R(1);
    if (n === 1) return A[0][0];
    if (n === 2) return F.sub(F.mul(A[0][0], A[1][1]), F.mul(A[0][1], A[1][0]));
    var s = R(0);
    for (var j = 0; j < n; j++) {
      if (F.isZero(A[0][j])) continue;
      var t = F.mul(A[0][j], det(minor(A, 0, j)));
      s = (j % 2 === 0) ? F.add(s, t) : F.sub(s, t);
    }
    return s;
  }
  function invAdj(A) {
    var d = det(A), n = A.length;
    if (F.isZero(d)) return null;
    var C = [];
    for (var i = 0; i < n; i++) {
      C.push([]);
      for (var j = 0; j < n; j++) {
        var m = det(minor(A, i, j));
        C[i].push(((i + j) % 2 === 0) ? m : F.neg(m));
      }
    }
    var T = transM(C);
    return T.map(function (r) { return r.map(function (x) { return F.div(x, d); }); });
  }

  /* Escalonamiento con registro de pasos, sobre la matriz ampliada */
  function gauss(M0, nCoef) {
    var A = clone(M0), m = A.length, total = A[0].length;
    var lim = (nCoef === undefined) ? total : nCoef;
    var steps = [{ lab: 'Extended starting matrix', M: clone(A) }], r = 0;
    for (var c = 0; c < lim && r < m; c++) {
      var p = -1;
      for (var i = r; i < m; i++) if (!F.isZero(A[i][c])) { p = i; break; }
      if (p < 0) continue;
      if (p !== r) {
        var t = A[r]; A[r] = A[p]; A[p] = t;
        steps.push({ lab: 'E_{' + (r + 1) + '}\\leftrightarrow E_{' + (p + 1) + '}', M: clone(A) });
      }
      for (var i2 = r + 1; i2 < m; i2++) {
        if (F.isZero(A[i2][c])) continue;
        var f = F.div(A[i2][c], A[r][c]);
        for (var k = 0; k < total; k++) A[i2][k] = F.sub(A[i2][k], F.mul(f, A[r][k]));
        steps.push({
          lab: 'E_{' + (i2 + 1) + '}\\to E_{' + (i2 + 1) + '}-\\left(' + F.tex(f) + '\\right)E_{' + (r + 1) + '}',
          M: clone(A)
        });
      }
      r++;
    }
    return { M: A, steps: steps, rank: r };
  }

  function rango(A) {
    if (!A.length || !A[0].length) return 0;
    return gauss(A).rank;
  }

  /* Forma reducida por filas de la ampliada, para la solución paramétrica */
  function rref(M0, nCoef) {
    var A = clone(M0), m = A.length, total = A[0].length, r = 0, piv = [];
    for (var c = 0; c < nCoef && r < m; c++) {
      var p = -1;
      for (var i = r; i < m; i++) if (!F.isZero(A[i][c])) { p = i; break; }
      if (p < 0) continue;
      var t = A[r]; A[r] = A[p]; A[p] = t;
      var inv = F.div(R(1), A[r][c]);
      for (var k = 0; k < total; k++) A[r][k] = F.mul(inv, A[r][k]);
      for (var i2 = 0; i2 < m; i2++) {
        if (i2 === r || F.isZero(A[i2][c])) continue;
        var f = A[i2][c];
        for (var k2 = 0; k2 < total; k2++) A[i2][k2] = F.sub(A[i2][k2], F.mul(f, A[r][k2]));
      }
      piv.push(c); r++;
    }
    return { M: A, rank: r, piv: piv };
  }

  /* ANÁLISIS COMPLETO: Rouché-Frobenius + solución */
  function analiza(A, b) {
    var m = A.length, n = A[0].length;
    var amp = A.map(function (r, i) { return r.concat([b[i]]); });
    var rA = rango(A), rAmp = rango(amp);
    var res = { rA: rA, rAmp: rAmp, n: n, m: m, amp: amp };
    if (rA !== rAmp) { res.tipo = 'SI'; return res; }
    res.tipo = (rA === n) ? 'SCD' : 'SCI';
    res.libertad = n - rA;
    var rr = rref(amp, n);
    res.rref = rr;
    var libres = [];
    for (var c = 0; c < n; c++) if (rr.piv.indexOf(c) < 0) libres.push(c);
    res.libres = libres;
    /* Solución: para cada pivote, valor y coeficientes de las libres */
    var sol = [];
    for (var k = 0; k < rr.piv.length; k++) {
      var fila = rr.M[k], col = rr.piv[k];
      var term = { col: col, cte: fila[n], coef: [] };
      libres.forEach(function (lc) { term.coef.push({ col: lc, val: F.neg(fila[lc]) }); });
      sol.push(term);
    }
    res.sol = sol;
    return res;
  }

  /* Cramer: devuelve determinantes y solución si es aplicable */
  function cramer(A, b) {
    var n = A.length;
    if (A[0].length !== n) return { err: 'To apply Cramer directly you need the same number of equations as unknowns.' };
    var d = det(A);
    if (F.isZero(d)) return { err: 'The determinant of the coefficient matrix is zero, so Cramer\'s rule cannot be applied in its direct form.', det: d };
    var dets = [], sol = [];
    for (var j = 0; j < n; j++) {
      var Aj = A.map(function (r, i) {
        var c = r.slice(); c[j] = b[i]; return c;
      });
      var dj = det(Aj);
      dets.push({ M: Aj, val: dj });
      sol.push(F.div(dj, d));
    }
    return { det: d, dets: dets, sol: sol };
  }

  /* ------------------------------------------------------------------
     4. SALIDA CON KaTeX, SIN AUTO-RENDER
     ------------------------------------------------------------------ */

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function k(tex) { return '<span data-tex="' + esc(tex) + '"></span>'; }
  function kd(tex) { return '<span data-tex="' + esc(tex) + '" data-display="1"></span>'; }

  function renderTex(root) {
    if (!window.katex) return;
    var nodes = root.querySelectorAll('[data-tex]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (el.getAttribute('data-done') === '1') continue;
      try {
        window.katex.render(el.getAttribute('data-tex'), el, {
          throwOnError: false, displayMode: el.hasAttribute('data-display'), output: 'html'
        });
        el.setAttribute('data-done', '1');
      } catch (e) { el.textContent = el.getAttribute('data-tex'); }
    }
  }

  function texM(A, opts) {
    opts = opts || {};
    var body = A.map(function (row, i) {
      return row.map(function (x, j) {
        var s = F.tex(x);
        var hot = (opts.hi && opts.hi[0] === i && opts.hi[1] === j) || (opts.hiCol === j) || (opts.hiRow === i);
        return hot ? '\\boxed{' + s + '}' : s;
      }).join(' & ');
    }).join(' \\\\ ');
    if (opts.split !== undefined) {
      var spec = '';
      for (var j = 0; j < A[0].length; j++) spec += (j === opts.split ? '|c' : 'c');
      return (opts.name ? opts.name + ' = ' : '') + '\\left(\\begin{array}{' + spec + '}' + body + '\\end{array}\\right)';
    }
    var env = opts.bars ? 'vmatrix' : 'pmatrix';
    return (opts.name ? opts.name + ' = ' : '') + '\\begin{' + env + '}' + body + '\\end{' + env + '}';
  }
  function view(A, opts) { return k(texM(A, opts)); }
  function viewDet(A, opts) { opts = opts || {}; opts.bars = true; return k(texM(A, opts)); }
  function viewAmp(amp, n, opts) {
    opts = opts || {}; opts.split = n;
    return k(texM(amp, opts));
  }

  /* Sistema escrito como ecuaciones, en LaTeX */
  function texSistema(A, b) {
    var n = A[0].length;
    var filas = A.map(function (row, i) {
      var t = '';
      for (var j = 0; j < n; j++) {
        var c = row[j];
        if (F.isZero(c)) continue;
        var signo = (F.num(c) < 0) ? '-' : (t === '' ? '' : '+');
        var abs = F.num(c) < 0 ? F.neg(c) : c;
        var coef = F.eq(abs, R(1)) ? '' : F.tex(abs);
        t += signo + coef + nombre(j, n);
      }
      if (t === '') t = '0';
      return t + ' &= ' + F.tex(b[i]);
    });
    return '\\left\\{\\begin{aligned}' + filas.join(' \\\\ ') + '\\end{aligned}\\right.';
  }

  function ok(m) { return '<div class="mx-ok">' + m + '</div>'; }
  function info(m) { return '<div class="mx-info">' + m + '</div>'; }
  function warn(m) { return '<div class="mx-warn">' + m + '</div>'; }
  function err(m) { return '<div class="mx-bad ap-err">' + m + '</div>'; }

  function stepsView(steps, n) {
    var h = '<div class="mx-steps">';
    steps.forEach(function (s) {
      h += '<div class="mx-step"><span class="mx-step-lab">' +
        (/[\\_]/.test(s.lab) ? k(s.lab) : s.lab) + '</span>' +
        viewAmp(s.M, n) + '</div>';
    });
    return h + '</div>';
  }

  /* Solución en forma paramétrica, legible */
  function texSolucion(res) {
    var n = res.n, letras = ['\\lambda', '\\mu', '\\nu'];
    if (res.tipo === 'SI') return '\\text{without solution}';
    var lineas = [];
    res.sol.forEach(function (t) {
      var s = nombre(t.col, n) + ' &= ' + F.tex(t.cte);
      t.coef.forEach(function (c) {
        if (F.isZero(c.val)) return;
        var pos = res.libres.indexOf(c.col);
        var signo = F.num(c.val) < 0 ? ' - ' : ' + ';
        var abs = F.num(c.val) < 0 ? F.neg(c.val) : c.val;
        var coef = F.eq(abs, R(1)) ? '' : F.tex(abs);
        s += signo + coef + letras[pos];
      });
      lineas.push(s);
    });
    res.libres.forEach(function (lc, idx) {
      lineas.push(nombre(lc, n) + ' &= ' + letras[idx]);
    });
    return '\\left\\{\\begin{aligned}' + lineas.join(' \\\\ ') + '\\end{aligned}\\right.';
  }

  function etiqueta(tipo) {
    if (tipo === 'SCD') return '<span class="mx-badge">SCD</span> determined consistent';
    if (tipo === 'SCI') return '<span class="mx-badge">SCI</span> consistent indeterminate';
    return '<span class="mx-badge">YES</span> inconsistent';
  }

  /* ------------------------------------------------------------------
     5. CONSTRUCTOR DE APPLETS
     ------------------------------------------------------------------ */

  var registry = {};
  function reg(key, fn) { registry[key] = fn; }

  function build(node, title, instr, fields, compute) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">' + title + '</h4>' +
      (instr ? '<div class="mx-instr">' + instr + '</div>' : '') +
      '<div class="mx-inputs"></div><div class="mx-out ap-out"></div>';
    var box = node.querySelector('.mx-inputs');
    var out = node.querySelector('.mx-out');
    var ctl = {};

    fields.forEach(function (f) {
      var wrap = document.createElement('label');
      wrap.className = 'mx-field';
      var cap = document.createElement('span');
      cap.textContent = f.label;
      wrap.appendChild(cap);
      var el;
      if (f.type === 'select') {
        el = document.createElement('select');
        f.options.forEach(function (o) {
          var op = document.createElement('option');
          op.value = o; op.textContent = o; el.appendChild(op);
        });
        if (f.value) el.value = f.value;
      } else if (f.type === 'range') {
        el = document.createElement('input');
        el.type = 'range'; el.min = f.min; el.max = f.max;
        el.step = f.step || 1; el.value = f.value;
      } else if (f.type === 'text') {
        el = document.createElement('input');
        el.type = 'text'; el.value = f.value || '';
      } else {
        el = document.createElement('textarea');
        el.rows = f.rows || 3; el.value = f.value || ''; el.spellcheck = false;
      }
      el.className = 'mx-in';
      wrap.appendChild(el);
      if (f.type === 'range') {
        var live = document.createElement('span');
        live.className = 'mx-mono';
        live.textContent = f.value;
        el.addEventListener('input', function () { live.textContent = el.value; });
        wrap.appendChild(live);
      }
      box.appendChild(wrap);
      ctl[f.id] = el;
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });

    function run() {
      var v = {};
      for (var key in ctl) v[key] = ctl[key].value;
      var html;
      try { html = compute(v); }
      catch (e) { html = err('Unexpected applet error: ' + e.message); }
      out.innerHTML = html;
      renderTex(out);
    }
    run();
    return { out: out, ctl: ctl, run: run };
  }

  function need(txt) {
    var p = parseSis(txt);
    if (p.err) return { err: p.err };
    return p;
  }

  /* Texto de ayuda del formato, reutilizado en casi todos los applets */
  var FORMATO = 'Write <b> an equation per line </b>. In each line go the coefficients and, at the end, ' +
    'the constant term, all separated by spaces. If an unknown does not appear in an equation, ' +
    'write <code>0</code> on your site. It supports integers, decimals with periods and fractions such as <code>3/4</code>.<br>' +
    'Example: the system ' + k('\\begin{cases} x+y-z=1 \\\\ 2x-y=3 \\\\ x+2z=0\\end{cases}') +
    ' se escribe <code>1 1 -1 1<br>2 -1 0 3<br>1 0 2 0</code>.';

  /* ==================================================================
     PARTE 1 · SISTEMAS DE ECUACIONES LINEALES
     ================================================================== */

  reg('ecuacionlineal', function (node) {
    build(node, 'Applet · A linear equation',
      'A single equation with several unknowns has <b> infinite solutions</b>. Write the coefficients ' +
      'and the constant term in a line, and the applet generates concrete solutions. ' +
      'Example of the book: ' + k('2x_1-x_2+x_3-3x_4=6') + ' is written <code>2 -1 1 -3 6</code>.',
      [{ id: 'E', label: 'An equation', rows: 2, value: '2 -1 1 -3 6' }],
      function (v) {
        var p = need(v.E);
        if (p.err) return err(p.err);
        if (p.m !== 1) return err('This applet works with <b>a single</b> equation. You have written ' + p.m + '.');
        var a = p.A[0], b = p.b[0], n = p.n;
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>Coefficients: ' + a.map(function (x, j) { return k('a_' + (j + 1) + ' = ' + F.tex(x)); }).join(' \u00b7 ') +
          '. Constant term: ' + k('b = ' + F.tex(b)) + '.</p>';
        var primero = -1;
        for (var j = 0; j < n; j++) if (!F.isZero(a[j])) { primero = j; break; }
        if (primero < 0) {
          return h + (F.isZero(b)
            ? warn('All coefficients are zero and the constant term is also: the equation ' +
              k('0 = 0') + ' is <b>trivial</b> and meets any value.')
            : err('All coefficients are zero but the constant term is not: the equation ' +
              k('0 = ' + F.tex(b)) + ' is <b>impossible</b> and has no solution.'));
        }
        h += '<p><b>Three concrete solutions</b>, giving arbitrary values to all unknowns except ' +
          k(nombre(primero, n)) + ', which is cleared:</p><ul>';
        for (var t = 0; t < 3; t++) {
          var vals = [], suma = R(0);
          for (var j2 = 0; j2 < n; j2++) {
            if (j2 === primero) { vals.push(null); continue; }
            var val = R(t - 1 + j2);
            vals.push(val);
            suma = F.add(suma, F.mul(a[j2], val));
          }
          vals[primero] = F.div(F.sub(b, suma), a[primero]);
          h += '<li>' + vals.map(function (x, j3) { return k(nombre(j3, n) + ' = ' + F.tex(x)); }).join(', ') + '</li>';
        }
        h += '</ul>';
        h += info('A linear equation with more than one unknown <b>infinite Solutions</b>. ' +
          'With two unknowns are the points of a straight line; with three, those of a plane; with more, ' +
          'a hyperplane that we can no longer draw.');
        h += warn('Remember that<b></b> is not linear: an unknown can appear squared, ' +
          'neither a product of two unknowns, nor functions such as the sinus or logarithm.');
        return h;
      });
  });

  reg('clasifica', function (node) {
    build(node, 'Applet · System Sorter',
      FORMATO + '<br>Examples of the book: <code>1 1 2<br>2 -1 -2</code> (the only solution) · ' +
      '<code>1 1 2<br>-2 -2 -4</code> (infinitas) \u00b7 <code>1 1 2<br>-1 -1 -2</code>\u2026 ' +
      'test also <code>1 1 2<br>1 1 3</code>, which has no solution.',
      [{ id: 'S', label: 'System', rows: 4, value: '1 1 2\n2 -1 -2' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>' + p.m + ' equation' + (p.m === 1 ? '' : 'es') + ' with ' + p.n +
          ' unknown' + (p.n === 1 ? '' : 's') + '.</p>';
        h += '<p><b>Classification:</b> ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err('There\'s no solution. On the scale, an equation of the type ' + k('0 = b') +
            ' with ' + k('b \\neq 0') + 'which is impossible.');
        } else if (res.tipo === 'SCD') {
          h += ok('It has one <b>single</b> solution:');
          h += kd(texSolucion(res));
        } else {
          h += ok('It has <b> infinite</b> solutions, with ' + res.libertad +
            ' degree' + (res.libertad === 1 ? '' : 's') + ' of freedom:');
          h += kd(texSolucion(res));
          h += info('By giving values to the parameter, concrete solutions are obtained. They are all valid, ' +
            'the correct answer in an exam is <b>full parametric expression</b>, not an example.');
        }
        h += info('The classification scheme of the topic: a system is <b>consistent</b> if it has a solution, ' +
          'and then <b>determined</b> if it is unique or <b>indeterminate</b> if there are infinite; ' +
          'and is <b>incompatible</b> if it has none.');
        return h;
      });
  });

  reg('grafico2', function (node) {
    build(node, 'Applet · Graphic interpretation',
      'With <b> two unknowns</b> each equation is a straight line, and solving the system is to look for the cutoff point. ' +
      'Write two equations of two unknowns and the applet describes the relative position of the lines. ' +
      'Test: <code>1 1 3<br>1 -1 1</code> (are cut) · <code>1 1 3<br>2 2 6</code> (coincidentes) · ' +
      '<code>1 1 3<br>2 2 5</code> (paralelas).',
      [{ id: 'S', label: 'Two equations, two unknowns', rows: 3, value: '1 1 3\n1 -1 1' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        if (p.n !== 2) return err('For graphic interpretation, it is necessary <b>two</b> unknowns. ' +
          'Your system has ' + p.n + '.');
        if (p.m !== 2) return err('Write exactly <b> two</b> equations. You have written ' + p.m + '.');
        var res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        var tabla = [
          ['Two straight lines <b>drying </b>', 'cut in one point', 'SCD', 'a solution'],
          ['Two straight lines <b> coincidentally</b>', 'they are the same line', 'SCI', 'infinite Solutions'],
          ['Two straight lines <b>parallel </b>', 'they never cut', 'SI', 'no solution']
        ];
        h += '<table class="ap-tbl"><thead><tr><th>Position</th><th>Meaning</th><th>Type</th><th>Solutions</th></tr></thead><tbody>';
        tabla.forEach(function (f) {
          var activa = (f[2] === res.tipo);
          h += '<tr' + (activa ? ' class="mx-pivot"' : '') + '><td>' + f[0] + '</td><td>' + f[1] +
            '</td><td>' + f[2] + '</td><td>' + f[3] + '</td></tr>';
        });
        h += '</tbody></table>';
        h += '<p>Your system is in the marked row: ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SCD') {
          h += ok('The lines are cut at the point ' +
            k('\\left(' + F.tex(res.sol[0].cte) + ',\\; ' + F.tex(res.sol[1].cte) + '\\right)') + '.');
        } else if (res.tipo === 'SCI') {
          h += ok('The two equations represent the <b>itself</b> one is a multiple of the other ' +
            'so the second does not provide new information.');
        } else {
          h += err('The coefficients are proportional but the independent terms are not: ' +
            'line <b>parallels</b> different. The system contradicts itself.');
        }
        h += info('This geometric reading is lost with three unknowns, where each equation is a ' +
          '<b>flat</b>, and with more than three there is no drawing possible anymore. But algebra still works the same way, ' +
          'and that\'s what the rest of the topic is about.');
        return h;
      });
  });

  reg('escalonado', function (node) {
    build(node, 'Applet · Staged systems',
      'A system is <b>stepped</b> when each equation has at least one unknown less than the ' +
      'earlier. Then it resolves from the bottom up, without any special method. ' +
      'Example of the book: <code>3 -1 2 0<br>0 1 -1 1<br>0 0 1 1</code>, that gives ' + k('x=0, y=2, z=1') + '.',
      [{ id: 'S', label: 'Stepped system', rows: 4, value: '3 -1 2 0\n0 1 -1 1\n0 0 1 1' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        /* ¿Es escalonado? */
        var esc2 = true, ant = -1;
        for (var i = 0; i < p.m; i++) {
          var pri = -1;
          for (var j = 0; j < p.n; j++) if (!F.isZero(p.A[i][j])) { pri = j; break; }
          if (pri >= 0 && pri <= ant) esc2 = false;
          if (pri >= 0) ant = pri;
        }
        h += esc2
          ? ok('Yes it is in echelon form: each equation starts further to the right than the previous one.')
          : warn('This system <b> is not</b> row-reduced. You can row-reduce it with the Gauss applet from part 3. ' +
            'However, the applet solves it.');
        var res = analiza(p.A, p.b);
        h += '<p><b>Resolution from the bottom up:</b></p>';
        if (res.tipo === 'SI') {
          h += err('The last non-zero equation is impossible: system <b>inconsistent</b>.');
          return h;
        }
        var pasos = '';
        for (var q = res.sol.length - 1; q >= 0; q--) {
          var t = res.sol[q];
          pasos += '<li>From the equation ' + (q + 1) + ' it clears ' + k(nombre(t.col, p.n)) + ' and comes out ' +
            k(nombre(t.col, p.n) + ' = ' + F.tex(t.cte) +
              (t.coef.length && t.coef.some(function (c) { return !F.isZero(c.val); }) ? '\\;(\\text{with parameter})' : '')) + '</li>';
        }
        h += '<ul>' + pasos + '</ul>';
        h += kd(texSolucion(res));
        h += '<p>' + etiqueta(res.tipo) + '</p>';
        h += info('Gauss\'s whole method is to come to this situation: to convert a system ' +
          'anyone in a row-reduced <b>equivalent</b>, in other words, with the same solutions.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 2 · EXPRESIÓN MATRICIAL
     ================================================================== */

  reg('matricial', function (node) {
    build(node, 'Applet · Matrix expression',
      FORMATO + '<br>The applet breaks down the system into its three matrices and displays the extended matrix. ' +
      'Book Example: <code>1 1 -1 0<br>-2 -1 1 -1<br>1 -1 2 0</code>.',
      [{ id: 'S', label: 'System', rows: 4, value: '1 1 -1 0\n-2 -1 1 -1\n1 -1 2 0' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var X = [];
        for (var j = 0; j < n; j++) X.push([{ n: 0, d: 1, sym: nombre(j, n) }]);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        var incog = '\\begin{pmatrix}' + [].concat.apply([], (function () {
          var a = [];
          for (var j = 0; j < n; j++) a.push(nombre(j, n));
          return a;
        })()).join(' \\\\ ') + '\\end{pmatrix}';
        h += kd(texM(p.A) + '\\cdot ' + incog + ' = ' + texM(p.b.map(function (x) { return [x]; })));
        h += '<div class="mx-grid">' + view(p.A, { name: 'A' }) +
          view(p.b.map(function (x) { return [x]; }), { name: 'B' }) + '</div>';
        h += '<p><b>Expanded Matrix</b>, which is used in Gauss and Rouche-Frobenius:</p>';
        h += '<div class="mx-flex">' + viewAmp(p.amp, n, { name: 'A^{*}' }) + '</div>';
        h += info('The three names to handle: <b>matrix of coefficients</b> ' + k('A') +
          ', <b> matrix of unknowns</b> ' + k('X') + ' and <b> matrix of independent terms</b> ' + k('B') +
          '. The system is summarized in ' + k('A\\cdot X = B') + '.');
        var cuad = (p.m === n);
        if (cuad) {
          var d = det(p.A);
          h += '<p>The Matrix ' + k('A') + ' is square of order ' + n + ' and ' + k('|A| = ' + F.tex(d)) + '.</p>';
          h += F.isZero(d)
            ? warn('As ' + k('|A| = 0') + ', <b>no</b> exists ' + k('A^{-1}') +
              ' and the system cannot be solved by the inverse matrix method. We\'ll have to use Gauss.')
            : ok('As ' + k('|A| \\neq 0') + ', existe ' + k('A^{-1}') + ' and the system can be solved as ' +
              k('X = A^{-1}B') + '. Try it in the next applet.');
        } else {
          h += warn('The number of equations (' + p.m + ') does not match the unknowns (' + n +
            '), so ' + k('A') + ' is not square, has no inverse and this system <b>no</b> can be ' +
            'solve by the matrix method. Gauss and Rouche-Frobenius do serve.');
        }
        return h;
      });
  });

  reg('inversamat', function (node) {
    build(node, 'Applet · Solve with the inverse matrix',
      'Si ' + k('A') + ' is square and ' + k('|A| \\neq 0') + ', the system is solved by clearing: ' +
      k('X = A^{-1}B') + '. ' + FORMATO + '<br>Examples: <code>6 1 15<br>2 -3 8</code> · ' +
      '<code>1 1 -1 0<br>-2 -1 1 -1<br>1 -1 2 0</code> · <code>1 1 2<br>2 2 5</code> (this flaw, see why).',
      [{ id: 'S', label: 'System', rows: 4, value: '6 1 15\n2 -3 8' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        if (p.m !== n) {
          return err('This method requires <b> as many equations as unknowns</b>. ' +
            'Your system has ' + p.m + ' equations and ' + n + ' unknowns, so ' + k('A') +
            ' it is not square and cannot be inverse.');
        }
        var d = det(p.A);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<div class="mx-flex">' + viewDet(p.A, { name: '|A|' }) + k('= ' + F.tex(d)) + '</div>';
        if (F.isZero(d)) {
          h += err('The determinant is <b>zero</b>, then ' + k('A^{-1}') + ' does not exist and this method ' +
            '<b>cannot be applied</b>. That does not mean that the system has no solution: it can be ' +
            'inconsistent or indeterminate consistent, and to find out you have to use Gauss or Rouche-Frobenius.');
          var res0 = analiza(p.A, p.b);
          h += info('In fact, this system is ' + etiqueta(res0.tipo) + '.');
          return h;
        }
        var Inv = invAdj(p.A);
        var B = p.b.map(function (x) { return [x]; });
        var X = mulM(Inv, B);
        h += kd('A^{-1}AX = A^{-1}B \\;\\Rightarrow\\; IX = A^{-1}B \\;\\Rightarrow\\; X = A^{-1}B');
        h += '<div class="mx-flex">' + view(Inv, { name: 'A^{-1}' }) + '</div>';
        h += '<div class="mx-flex">' + view(Inv) + k('\\cdot') + view(B) + k('=') + view(X, { name: 'X' }) + '</div>';
        h += ok('Solution: ' + X.map(function (r, j) { return k(nombre(j, n) + ' = ' + F.tex(r[0])); }).join(', ') + '.');
        /* Comprobación */
        var comp = mulM(p.A, X);
        h += '<div class="mx-flex"><span>Check ' + k('A\\cdot X') + ':</span>' + view(comp) +
          '<span>should be</span>' + view(B) + '</div>';
        h += eqM(comp, B)
          ? ok('Matches ' + k('B') + '. Always substitute the solution in the original system ' +
            'this is the cheapest check that exists.')
          : err('It does not match: check the data.');
        h += warn('Eye to order: it is ' + k('X = A^{-1}B') + ', with the inverse <b>to the left</b>. ' +
          'Write ' + k('BA^{-1}') + ' it would be something else, or it wouldn’t exist.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 3 · MÉTODO DE GAUSS
     ================================================================== */

  reg('gauss', function (node) {
    build(node, 'Applet · Gaussian method',
      FORMATO + '<br>The applet steps the <b> enlarged matrix</b> showing each transformation with its ' +
      'notation, and then resolves from the bottom up. The vertical line separates the coefficients of the ' +
      'independent terms. Examples of the book: <code>1 -3 2 -1<br>-2 0 4 -6<br>1 -2 1 0</code> · ' +
      '<code>1 2 -2 1<br>0 1 -1 1<br>3 0 -2 7</code>.',
      [{ id: 'S', label: 'System', rows: 5, value: '1 -3 2 -1\n-2 0 4 -6\n1 -2 1 0' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var g = gauss(p.amp, n);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>We write the <b>expanded Matrix</b> and row-reduced:</p>';
        h += stepsView(g.steps, n);
        var res = analiza(p.A, p.b);
        h += '<p>Rank of the coefficient matrix: <b>' + res.rA + '</b>. Rank of the extended: <b>' +
          res.rAmp + '</b>. Unknowns: <b>' + n + '</b>.</p>';
        h += '<p>' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err('On the scale, an equation of the type ' + k('0 = b') + ' with ' + k('b \\neq 0') +
            ', that is <b>impossible</b>. The system has no solution.');
        } else {
          h += '<p><b>Solution:</b></p>' + kd(texSolucion(res));
          if (res.tipo === 'SCI') {
            h += info('There are ' + res.libertad + ' parameter' + (res.libertad === 1 ? '' : 's') +' (free). The correct answer is this complete expression: ' +
              'just one example of a solution is not worth it.');
          }
        }
        h += info('The three transformations allowed are to exchange two equations, multiply one ' +
          'equation by a non-zero number, and substitute one equation for its sum with another ' +
          'multiplied by a number. No solution changes: the resulting system is <b>equivalent</b>.');
        h += warn('If you row-reduce a line <b>whole of zeros</b>, including the constant term, ' +
          'that equation is trivial and can be suppressed: it was a combination of the others and contributed nothing.');
        return h;
      });
  });

  reg('gaussdisc', function (node) {
    build(node, 'Applet · Discuss with Gauss',
      'To discuss a system is to classify it according to the number of solutions. With Gauss, he makes himself look at the ' +
      '<b>last non-zero row</b>. ' + FORMATO + '<br>Examples of the book: ' +
      '<code>1 1 -1 2<br>2 -1 2 -2<br>3 0 1 0</code> (indeterminate) and the same with the last ' +
      'term changed to 1:<code>1 1 -1 2<br>2 -1 2 -2<br>3 0 1 1</code> (incompatible).',
      [{ id: 'S', label: 'System', rows: 5, value: '1 1 -1 2\n2 -1 2 -2\n3 0 1 0' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, g = gauss(p.amp, n);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += stepsView([g.steps[0], g.steps[g.steps.length - 1]], n);
        /* Última fila no nula */
        var ult = -1;
        for (var i = g.M.length - 1; i >= 0; i--) {
          var todo0 = true;
          for (var j = 0; j <= n; j++) if (!F.isZero(g.M[i][j])) { todo0 = false; break; }
          if (!todo0) { ult = i; break; }
        }
        var res = analiza(p.A, p.b);
        h += '<p><b>Reading the last non-zero row</b>, the Number ' + (ult + 1) + ':</p>';
        h += '<div class="mx-flex">' + viewAmp([g.M[ult]], n) + '</div>';
        var coefs = 0;
        for (var j2 = 0; j2 < n; j2++) if (!F.isZero(g.M[ult][j2])) coefs++;
        h += '<table class="ap-tbl"><thead><tr><th>Shape of row</th><th>What it means</th><th>Type</th></tr></thead><tbody>';
        h += '<tr' + (res.tipo === 'SCD' ? ' class="mx-pivot"' : '') +
          '><td>So many valid equations as unknowns</td><td>everything is cleared</td><td>SCD</td></tr>';
        h += '<tr' + (res.tipo === 'SCI' ? ' class="mx-pivot"' : '') +
          '><td>More unknowns than valid equations</td><td>there are free parameters</td><td>SCI</td></tr>';
        h += '<tr' + (res.tipo === 'SI' ? ' class="mx-pivot"' : '') +
          '><td>Null coefficients and non-null constant term</td><td>' + k('0 = b') +
          ' is impossible</td><td>SI</td></tr>';
        h += '</tbody></table>';
        h += '<p>Valid equations, i.e. not null: <b>' + res.rAmp + '</b>. Unknowns: <b>' + n + '</b>.</p>';
        h += '<p>' + etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SI') h += kd(texSolucion(res));
        h += info('Compare the two examples of the instructions: just change <b>a Number</b>, the Last ' +
          'the system goes from having infinite solutions to having none. ' +
          'Compatibility does not depend only on the coefficients.');
        return h;
      });
  });

  reg('gaussparam', function (node) {
    build(node, 'Applet · Gauss with a parameter',
      'Coefficients or independent terms can now contain the letter <code>k</code>. ' +
      'Supported forms: <code>k</code>, <code>-k</code>, <code>2k</code>, <code>k+1</code>, <code>k-6</code>, ' +
      '<code>3k-2</code>. Move the slider and see where the rating changes. ' +
      'Book Example: <code>2 -1 2 2<br>2 0 -4 -4<br>0 -1 k 1</code>, critical in ' + k('k = 6') + '.',
      [
        { id: 'S', label: 'System with parameter k', rows: 5, value: '2 -1 2 2\n2 0 -4 -4\n0 -1 k 1' },
        { id: 'k', label: 'Value of k', type: 'range', min: -8, max: 8, step: 0.5, value: 2 }
      ],
      function (v) {
        function ev(s, kv) {
          s = String(s).trim().replace(/\s+/g, '');
          if (!/^[-+0-9k.\/]+$/.test(s)) return null;
          var a = s.match(/^([+-]?)(\d*(?:\.\d+)?)k([+-]\d+(?:\.\d+)?)?$/);
          if (a) {
            var co = a[2] === '' ? 1 : parseFloat(a[2]);
            if (a[1] === '-') co = -co;
            return co * kv + (a[3] ? parseFloat(a[3]) : 0);
          }
          var b = s.match(/^([+-]?\d+(?:\.\d+)?)([+-])k$/);
          if (b) return parseFloat(b[1]) + (b[2] === '-' ? -kv : kv);
          var num = parseFloat(s);
          return isNaN(num) ? null : num;
        }
        function grid(txt, kv) {
          var rows = String(txt).trim().split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(function (r) { return r.length; });
          var G = [], c = null;
          for (var i = 0; i < rows.length; i++) {
            var cells = rows[i].split(/[\s,]+/).filter(function (s) { return s.length; });
            var row = [];
            for (var j = 0; j < cells.length; j++) {
              var x = ev(cells[j], kv);
              if (x === null) return { err: 'I don\'t understand."' + cells[j] + '». Use numbers or expressions with k.' };
              row.push(x);
            }
            if (c === null) c = row.length; else if (row.length !== c) return { err: 'All equations must have the same number of numbers.' };
            G.push(row);
          }
          if (!G.length) return { err: 'Write a system.' };
          return { M: G, m: G.length, n: c - 1 };
        }
        function rankN(A0) {
          var A = A0.map(function (r) { return r.slice(); });
          var m = A.length, n = A[0].length, r = 0;
          for (var c = 0; c < n && r < m; c++) {
            var p = -1, best = 1e-9;
            for (var i = r; i < m; i++) if (Math.abs(A[i][c]) > best) { best = Math.abs(A[i][c]); p = i; }
            if (p < 0) continue;
            var t = A[r]; A[r] = A[p]; A[p] = t;
            for (var i2 = r + 1; i2 < m; i2++) {
              var f = A[i2][c] / A[r][c];
              for (var kk = c; kk < n; kk++) A[i2][kk] -= f * A[r][kk];
            }
            r++;
          }
          return r;
        }
        function tipoN(G, n) {
          var A = G.map(function (r) { return r.slice(0, n); });
          var rA = rankN(A), rAmp = rankN(G);
          if (rA !== rAmp) return 'SI';
          return (rA === n) ? 'SCD' : 'SCI';
        }
        var kv = parseFloat(v.k);
        var g = grid(v.S, kv);
        if (g.err) return err(g.err);
        var n = g.n;
        var fmt = function (x) { return String(Math.round(x * 10000) / 10000); };
        var Q = g.M.map(function (r) { return r.map(function (x) { return parseEntry(fmt(x)) || R(0); }); });
        var A = Q.map(function (r) { return r.slice(0, n); });
        var b = Q.map(function (r) { return r[n]; });
        var h = '<div class="mx-flex"><span>To ' + k('k = ' + fmt(kv)) + '</span></div>';
        h += '<div class="mx-flex">' + kd(texSistema(A, b)) + '</div>';
        var res = analiza(A, b);
        h += '<p>' + etiqueta(res.tipo) + ' \u2014 rangos ' + res.rA + ' and ' + res.rAmp + 'with ' + n + ' unknowns.</p>';
        if (res.tipo !== 'SI') h += kd(texSolucion(res));
        /* Barrido de valores críticos: aquellos donde cambia el tipo */
        var previo = null, cambios = [];
        for (var x = -8; x <= 8.0001; x += 0.5) {
          var gx = grid(v.S, x);
          if (gx.err) break;
          var t = tipoN(gx.M, n);
          if (previo !== null && t !== previo) cambios.push({ k: x, de: previo, a: t });
          previo = t;
        }
        if (cambios.length) {
          h += '<table class="ap-tbl"><thead><tr><th>Around</th><th>Pasa de</th><th>a</th></tr></thead><tbody>';
          cambios.forEach(function (c) {
            h += '<tr><td>' + k('k \\approx ' + fmt(c.k)) + '</td><td>' + c.de + '</td><td>' + c.a + '</td></tr>';
          });
          h += '</tbody></table>';
          h += ok('There are the <b>critical values</b>: the points where the ranking changes. ' +
            'Locate them exactly by row-reducing by hand and seeing what overrides the pivot of the last row.');
        } else {
          h += info('In the scanned interval the classification does not change. Try the example of the ' +
            'instructions, which is critical in ' + k('k = 6') + '.');
        }
        h += warn('The error that invalidates the whole discussion: <b> never divide by an expression with the ' +
          'parameter</b> without checking before it is not cancelled. If you do ' +
          k('E_2 \\to E_2 - \\tfrac{3}{k-6}E_1') + ' you are silently assuming that ' + k('k \\neq 6') +
          ', and that\'s just the case the exercise wanted you to study.');
        h += info('The slider only goes between −8 and 8, so it would not detect a value ' +
          'critically as ' + k('k = 1/3') + '. It serves to <b>see</b> the phenomenon, not to substitute algebra.');
        return h;
      });
  });

  /* ------------------------------------------------------------------
     6. API PÚBLICA Y ARRANQUE
     ------------------------------------------------------------------ */

  window.SIS = {
    F: F, R: R, parseEntry: parseEntry, parseSis: parseSis, parseM: parseM,
    NOM: NOM, nombre: nombre, FORMATO: FORMATO,
    clone: clone, ident: ident, mulM: mulM, transM: transM, eqM: eqM,
    minor: minor, det: det, invAdj: invAdj,
    gauss: gauss, rango: rango, rref: rref, analiza: analiza, cramer: cramer,
    k: k, kd: kd, texM: texM, view: view, viewDet: viewDet, viewAmp: viewAmp,
    texSistema: texSistema, texSolucion: texSolucion, etiqueta: etiqueta,
    renderTex: renderTex, stepsView: stepsView,
    ok: ok, info: info, warn: warn, err: err, esc: esc,
    build: build, need: need,
    reg: reg, registry: registry, log: []
  };

  var booted = false;
  function boot() {
    if (booted) return;
    booted = true;
    var nodes = document.querySelectorAll('[data-applet-sis]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.getAttribute('data-mounted') === '1') continue;
      var key = node.getAttribute('data-applet-sis');
      var fn = registry[key];
      node.setAttribute('data-mounted', '1');
      if (!fn) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">There is no applet with the key <code>' +
          esc(key) + '</code>. Available keys: <code>' +
          Object.keys(registry).sort().join('</code>, <code>') + '</code>.</div>';
        window.SIS.log.push({ clave: key, error: 'non-existent key' });
        continue;
      }
      try { fn(node); }
      catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">The applet <code>' + esc(key) +
          '</code> could not be mounted: ' + esc(e.message) + '</div>';
        window.SIS.log.push({ clave: key, error: e.message, stack: e.stack });
      }
    }
  }

  window.SIS.boot = boot;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(boot, 0); });
  } else {
    setTimeout(boot, 0);
  }
})();
