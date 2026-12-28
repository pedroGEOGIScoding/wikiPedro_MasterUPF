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
    if (!rows.length) return { err: 'Escriu un sistema: una equació per línia.' };
    var M = [], cols = null;
    for (var i = 0; i < rows.length; i++) {
      var cells = rows[i].split(/[\s,]+/).filter(function (c) { return c.length > 0; });
      var row = [];
      for (var j = 0; j < cells.length; j++) {
        var v = parseEntry(cells[j]);
        if (!v) {
          return { err: 'No entenc «' + cells[j] + '" en l\'equació ' + (i + 1) +
            '. Escriu sencers (3, -5), decimals amb punt (2.5) o fraccions (3/4).' };
        }
        row.push(v);
      }
      if (row.length < 2) return { err: 'L\'equació ' + (i + 1) + ' necessita almenys un coeficient i el terme independent.' };
      if (cols === null) cols = row.length;
      else if (row.length !== cols) {
        return { err: 'Totes les equacions han de tenir el mateix nombre de nombres: la ' +
          (i + 1) + ' té ' + row.length + ' i la primera té ' + cols +
          '. Si una incògnita no apareix, escriu un 0 en el seu lloc.' };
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
    var steps = [{ lab: 'Matriu ampliada de la partida', M: clone(A) }], r = 0;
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
    if (A[0].length !== n) return { err: 'Per aplicar Cramer directament cal el mateix nombre d\'equacions que d\'incògnites.' };
    var d = det(A);
    if (F.isZero(d)) return { err: 'El determinant de la matriu de coeficients és zero, així que no es pot aplicar la regla de Cramer en la seva forma directa.', det: d };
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
    if (res.tipo === 'SI') return '\\text{sense solució}';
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
    if (tipo === 'SCD') return '<span class="mx-badge">SCD</span> compatible determinat';
    if (tipo === 'SCI') return '<span class="mx-badge">SCI</span> compatible indeterminat';
    return '<span class="mx-badge">SI</span> incompatible';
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
      catch (e) { html = err('Error inesperat a l\'applet: ' + e.message); }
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
  var FORMATO = 'Escriu <b>una equació per línia</b>. En cada línia van els coeficients i, al final, ' +
    'el terme independent, tots separats per espais. Si una incògnita no apareix en una equació, ' +
    'escriu <code>0</code> en el seu lloc. Admet enters, decimals amb punt i fraccions com <code>3/4</code>.<br>' +
    'Exemple: el sistema ' + k('\\begin{cases} x+y-z=1 \\\\ 2x-y=3 \\\\ x+2z=0\\end{cases}') +
    ' se escribe <code>1 1 -1 1<br>2 -1 0 3<br>1 0 2 0</code>.';

  /* ==================================================================
     PARTE 1 · SISTEMAS DE ECUACIONES LINEALES
     ================================================================== */

  reg('ecuacionlineal', function (node) {
    build(node, 'Applet · Una equació lineal',
      'Una sola equació amb diverses incògnites té <b>infinites solucions</b>. Escriu els coeficients ' +
      'i el terme independent en una línia, i la miniaplicació genera solucions concretes. ' +
      'Exemple del llibre: ' + k('2x_1-x_2+x_3-3x_4=6') + ' s\'escriu <code>2 -1 1 -3 6</code>.',
      [{ id: 'E', label: 'Una equació', rows: 2, value: '2 -1 1 -3 6' }],
      function (v) {
        var p = need(v.E);
        if (p.err) return err(p.err);
        if (p.m !== 1) return err('Aquest applet treballa amb <b>una sola</b> equació. Has escrit ' + p.m + '.');
        var a = p.A[0], b = p.b[0], n = p.n;
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>Coeficients: ' + a.map(function (x, j) { return k('a_' + (j + 1) + ' = ' + F.tex(x)); }).join(' \u00b7 ') +
          '. Terme independent: ' + k('b = ' + F.tex(b)) + '.</p>';
        var primero = -1;
        for (var j = 0; j < n; j++) if (!F.isZero(a[j])) { primero = j; break; }
        if (primero < 0) {
          return h + (F.isZero(b)
            ? warn('Tots els coeficients són zero i el terme independent també: ' +
              k('0 = 0') + ' és <b>trivial</b> i la compleix qualsevol valor.')
            : err('Tots els coeficients són zero però el terme independent no: l\'equació ' +
              k('0 = ' + F.tex(b)) + ' és <b>impossible</b> i no té cap solució.'));
        }
        h += '<p><b>Tres solucions concretes</b>, donant valors arbitraris a totes les incògnites menys a ' +
          k(nombre(primero, n)) + ', que es buida:</p><ul>';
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
        h += info('Una equació lineal amb més d\'una incògnita té <b>infinites solucions</b>. ' +
          'Amb dues incògnites són els punts d\'una recta; amb tres, els d\'un pla; amb més, ' +
          'un hiperplano que ja no podem dibuixar.');
        h += warn('Recorda què <b>no</b> és lineal: no podeu aparèixer una incògnita al quadrat, ' +
          'ni un producte de dues incògnites, ni funcions com el si o el logaritme.');
        return h;
      });
  });

  reg('clasifica', function (node) {
    build(node, 'Applet · Classificador de sistemes',
      FORMATO + '<br>Exemples del llibre: <code>1 1 2<br>2 -1 -2</code> (única solució) · ' +
      '<code>1 1 2<br>-2 -2 -4</code> (infinitas) \u00b7 <code>1 1 2<br>-1 -1 -2</code>\u2026 ' +
      'prova també <code>1 1 2<br>1 1 3</code>, que no té solució.',
      [{ id: 'S', label: 'Sistema', rows: 4, value: '1 1 2\n2 -1 -2' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>' + p.m + ' equació' + (p.m === 1 ? '' : 'es') + ' amb ' + p.n +
          ' incògnita' + (p.n === 1 ? '' : 's') + '.</p>';
        h += '<p><b>Classificació:</b> ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err('No té solució. En esglaonar apareix una equació del tipus ' + k('0 = b') +
            ' amb ' + k('b \\neq 0') + ', que és impossible.');
        } else if (res.tipo === 'SCD') {
          h += ok('Té una <b>única</b> solució:');
          h += kd(texSolucion(res));
        } else {
          h += ok('Té <b>infinites</b> solucions, amb ' + res.libertad +
            ' grado' + (res.libertad === 1 ? '' : 's') + ' de llibertat:');
          h += kd(texSolucion(res));
          h += info('Donant valors al paràmetre s\'obtenen solucions concretes. Totes són vàlides, ' +
            'i la resposta correcta en un examen és la <b>expressió paramètrica completa</b>, no un exemple.');
        }
        h += info('L\'esquema de classificació del tema: un sistema és <b>compatible</b> si teniu solució, ' +
          'i llavors <b>determinat</b> si és única o <b>indeterminat</b> si hi ha infinites; ' +
          'i és <b>incompatible</b> si no té cap.');
        return h;
      });
  });

  reg('grafico2', function (node) {
    build(node, 'Applet · Interpretació gràfica',
      'Amb <b>dos incògnites</b> cada equació és una recta, i resoldre el sistema és buscar el punt de tall. ' +
      'Escriu dues equacions de dues incògnites i l\'applet descriu la posició relativa de les rectes. ' +
      'Prova: <code>1 1 3<br>1 -1 1</code> (es tallen) · <code>1 1 3<br>2 2 6</code> (coincidentes) · ' +
      '<code>1 1 3<br>2 2 5</code> (paralelas).',
      [{ id: 'S', label: 'Dues equacions, dues incògnites', rows: 3, value: '1 1 3\n1 -1 1' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        if (p.n !== 2) return err('Per a la interpretació gràfica cal exactament <b>dos</b> incògnites. ' +
          'El vostre sistema té ' + p.n + '.');
        if (p.m !== 2) return err('Escriu exactament <b>dos</b> equacions. Has escrit ' + p.m + '.');
        var res = analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        var tabla = [
          ['Dues rectes <b>secants</b>', 'es tallen en un punt', 'SCD', 'una solució'],
          ['Dues rectes <b>coincidents</b>', 'són la mateixa recta', 'SCI', 'infinites solucions'],
          ['Dues rectes <b>paral·leles</b>', 'no es tallen mai', 'SI', 'cap solució']
        ];
        h += '<table class="ap-tbl"><thead><tr><th>Posició</th><th>Significat</th><th>Tipus</th><th>Solucions</th></tr></thead><tbody>';
        tabla.forEach(function (f) {
          var activa = (f[2] === res.tipo);
          h += '<tr' + (activa ? ' class="mx-pivot"' : '') + '><td>' + f[0] + '</td><td>' + f[1] +
            '</td><td>' + f[2] + '</td><td>' + f[3] + '</td></tr>';
        });
        h += '</tbody></table>';
        h += '<p>El vostre sistema és a la fila marcada: ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SCD') {
          h += ok('Les rectes es tallen en el punt ' +
            k('\\left(' + F.tex(res.sol[0].cte) + ',\\; ' + F.tex(res.sol[1].cte) + '\\right)') + '.');
        } else if (res.tipo === 'SCI') {
          h += ok('Les dues equacions representen la <b>misma</b> recta: una és múltiple de l\'altra, ' +
            'així que la segona no aporta informació nova.');
        } else {
          h += err('Els coeficients són proporcionals però els termes independents no: ' +
            'rectes <b>paral·leles</b> diferents. El sistema es contradiu.');
        }
        h += info('Aquesta lectura geomètrica es perd amb tres incògnites, on cada equació és un ' +
          '<b>pla</b>, i amb més de tres ja no hi ha dibuix possible. Però l\'àlgebra segueix funcionant igual, ' +
          'i d\'això tracta la resta del tema.');
        return h;
      });
  });

  reg('escalonado', function (node) {
    build(node, 'Applet · Sistemes esglaonats',
      'Un sistema està <b>escalonat</b> quan cada equació té almenys una incògnita menys que la ' +
      'anterior. Llavors es resol de baix a dalt, sense cap mètode especial. ' +
      'Exemple del llibre: <code>3 -1 2 0<br>0 1 -1 1<br>0 0 1 1</code>, que dóna ' + k('x=0, y=2, z=1') + '.',
      [{ id: 'S', label: 'Sistema escalonat', rows: 4, value: '3 -1 2 0\n0 1 -1 1\n0 0 1 1' }],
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
          ? ok('Sí que està escalonat: cada equació comença més a la dreta que l\'anterior.')
          : warn('Aquest sistema <b>no</b> està escalonat. Pots escalonar-ho amb l\'applet de Gauss de la part 3. ' +
            'Tot i així, l\'applet el resol.');
        var res = analiza(p.A, p.b);
        h += '<p><b>Resolució de baix a dalt:</b></p>';
        if (res.tipo === 'SI') {
          h += err('L\'última equació no nul·la és impossible: sistema <b>incompatible</b>.');
          return h;
        }
        var pasos = '';
        for (var q = res.sol.length - 1; q >= 0; q--) {
          var t = res.sol[q];
          pasos += '<li>De l\'equació ' + (q + 1) + ' es buida ' + k(nombre(t.col, p.n)) + ' i surt ' +
            k(nombre(t.col, p.n) + ' = ' + F.tex(t.cte) +
              (t.coef.length && t.coef.some(function (c) { return !F.isZero(c.val); }) ? '\\;(\\text{amb paràmetre})' : '')) + '</li>';
        }
        h += '<ul>' + pasos + '</ul>';
        h += kd(texSolucion(res));
        h += '<p>' + etiqueta(res.tipo) + '</p>';
        h += info('Tot el mètode de Gauss consisteix a arribar a aquesta situació: convertir un sistema ' +
          'qualsevol en un escalonat <b>equivalent</b>, és a dir, amb les mateixes solucions.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 2 · EXPRESIÓN MATRICIAL
     ================================================================== */

  reg('matricial', function (node) {
    build(node, 'Applet · Expressió matricial',
      FORMATO + '<br>L\'applet descompon el sistema en les seves tres matrius i mostra la matriu ampliada. ' +
      'Exemple del llibre: <code>1 1 -1 0<br>-2 -1 1 -1<br>1 -1 2 0</code>.',
      [{ id: 'S', label: 'Sistema', rows: 4, value: '1 1 -1 0\n-2 -1 1 -1\n1 -1 2 0' }],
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
        h += '<p><b>Matriu ampliada</b>, que és la que s\'usa en Gauss i en Rouché-Frobenius:</p>';
        h += '<div class="mx-flex">' + viewAmp(p.amp, n, { name: 'A^{*}' }) + '</div>';
        h += info('Els tres noms que s\'han de gestionar: <b>matriu de coeficients</b> ' + k('A') +
          ', <b>matriu d\'incògnites</b> ' + k('X') + ' i <b>matriu de termes independents</b> ' + k('B') +
          '. El sistema es resumeix en ' + k('A\\cdot X = B') + '.');
        var cuad = (p.m === n);
        if (cuad) {
          var d = det(p.A);
          h += '<p>La matriu ' + k('A') + ' és quadrada d\'ordre ' + n + ' i ' + k('|A| = ' + F.tex(d)) + '.</p>';
          h += F.isZero(d)
            ? warn('Com a ' + k('|A| = 0') + ', <b>no</b> existeix ' + k('A^{-1}') +
              ' i el sistema no es pot resoldre pel mètode de la matriu inversa. Caldrà usar Gauss.')
            : ok('Com a ' + k('|A| \\neq 0') + ', existe ' + k('A^{-1}') + ' i el sistema es pot resoldre com ' +
              k('X = A^{-1}B') + '. Torneu-ho a l\'applet següent.');
        } else {
          h += warn('El nombre d\'equacions (' + p.m + ') no coincideix amb el d\'incògnites (' + n +
            '), així que ' + k('A') + ' no és quadrada, no té inversa i aquest sistema <b>no</b> es pot ' +
            'resoldre pel mètode matricial. Gauss i Rouché-Frobenius sí que serveixen.');
        }
        return h;
      });
  });

  reg('inversamat', function (node) {
    build(node, 'Applet · Resol amb la matriu inversa',
      'Si ' + k('A') + ' és quadrada i ' + k('|A| \\neq 0') + ', el sistema es resol aïllant: ' +
      k('X = A^{-1}B') + '. ' + FORMATO + '<br>Exemples: <code>6 1 15<br>2 -3 8</code> · ' +
      '<code>1 1 -1 0<br>-2 -1 1 -1<br>1 -1 2 0</code> · <code>1 1 2<br>2 2 5</code> (aquesta falla, observa per què).',
      [{ id: 'S', label: 'Sistema', rows: 4, value: '6 1 15\n2 -3 8' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        if (p.m !== n) {
          return err('Per a aquest mètode calen <b>tantes equacions com incògnites</b>. ' +
            'El vostre sistema té ' + p.m + ' equacions i ' + n + ' incògnites, així que ' + k('A') +
            ' no és quadrada i no pot tenir inversa.');
        }
        var d = det(p.A);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<div class="mx-flex">' + viewDet(p.A, { name: '|A|' }) + k('= ' + F.tex(d)) + '</div>';
        if (F.isZero(d)) {
          h += err('El determinant és <b>zero</b>, després ' + k('A^{-1}') + ' no existeix i aquest mètode ' +
            '<b>no es pot aplicar</b>. Això no significa que el sistema no tingui solució: ' +
            'incompatible o compatible indeterminat, i per a esbrinar-lo cal usar Gauss o Rouché-Frobenius.');
          var res0 = analiza(p.A, p.b);
          h += info('De fet, aquest sistema és ' + etiqueta(res0.tipo) + '.');
          return h;
        }
        var Inv = invAdj(p.A);
        var B = p.b.map(function (x) { return [x]; });
        var X = mulM(Inv, B);
        h += kd('A^{-1}AX = A^{-1}B \\;\\Rightarrow\\; IX = A^{-1}B \\;\\Rightarrow\\; X = A^{-1}B');
        h += '<div class="mx-flex">' + view(Inv, { name: 'A^{-1}' }) + '</div>';
        h += '<div class="mx-flex">' + view(Inv) + k('\\cdot') + view(B) + k('=') + view(X, { name: 'X' }) + '</div>';
        h += ok('Solució: ' + X.map(function (r, j) { return k(nombre(j, n) + ' = ' + F.tex(r[0])); }).join(', ') + '.');
        /* Comprobación */
        var comp = mulM(p.A, X);
        h += '<div class="mx-flex"><span>Comprovació ' + k('A\\cdot X') + ':</span>' + view(comp) +
          '<span>ha de ser</span>' + view(B) + '</div>';
        h += eqM(comp, B)
          ? ok('Coincideix amb ' + k('B') + '. Substituir sempre la solució en el sistema original ' +
            'és la comprovació més barata que existeix.')
          : err('No coincideix: revisa les dades.');
        h += warn('Ull a l\'ordre: és ' + k('X = A^{-1}B') + ', amb la inversa <b>a l\'esquerra</b>. ' +
          'Escriu ' + k('BA^{-1}') + ' donaria una altra cosa, o directament no existiria.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 3 · MÉTODO DE GAUSS
     ================================================================== */

  reg('gauss', function (node) {
    build(node, 'Applet · Mètode de Gauss',
      FORMATO + '<br>L\'applet escalona la <b>matriu ampliada</b> mostrant cada transformació amb la vostra ' +
      'notació, i després resol de baix a dalt. La línia vertical separa els coeficients dels ' +
      'termes independents. Exemples del llibre: <code>1 -3 2 -1<br>-2 0 4 -6<br>1 -2 1 0</code> · ' +
      '<code>1 2 -2 1<br>0 1 -1 1<br>3 0 -2 7</code>.',
      [{ id: 'S', label: 'Sistema', rows: 5, value: '1 -3 2 -1\n-2 0 4 -6\n1 -2 1 0' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var g = gauss(p.amp, n);
        var h = '<div class="mx-flex">' + kd(texSistema(p.A, p.b)) + '</div>';
        h += '<p>Escrivim la <b>matriu ampliada</b> i esglaonem:</p>';
        h += stepsView(g.steps, n);
        var res = analiza(p.A, p.b);
        h += '<p>Rang de la matriu de coeficients: <b>' + res.rA + '</b>. Rang de l\'ampliada: <b>' +
          res.rAmp + '</b>. Incògnites: <b>' + n + '</b>.</p>';
        h += '<p>' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err('En esglaonar apareix una equació del tipus ' + k('0 = b') + ' amb ' + k('b \\neq 0') +
            ', que és <b>impossible</b>. El sistema no té solució.');
        } else {
          h += '<p><b>Solució:</b></p>' + kd(texSolucion(res));
          if (res.tipo === 'SCI') {
            h += info('Hi ha ' + res.libertad + ' paràmetre' + (res.libertad === 1 ? '' : 's') +
              ' libre' + (res.libertad === 1 ? '' : 's') + '. La resposta correcta és aquesta expressió completa: ' +
              'donar un sol exemple de solució no val.');
          }
        }
        h += info('Les tres transformacions permeses són intercanviar dues equacions, multiplicar una ' +
          'equació per un número diferent de zero, i substituir una equació per la seva suma amb una altra ' +
          'multiplicada per un número. Cap canvi de les solucions: el sistema resultant és <b>equivalent</b>.');
        h += warn('Si en esglaonar us surt una fila <b>entera de zeros</b>, inclòs el terme independent, ' +
          'aquesta equació és trivial i es pot suprimir: era combinació de les altres i no aportava res.');
        return h;
      });
  });

  reg('gaussdisc', function (node) {
    build(node, 'Applet · Discutir amb Gauss',
      'Discutir un sistema és classificar-lo segons el nombre de solucions. Amb Gauss es fa mirant la ' +
      '<b>última fila no nul·la</b>. ' + FORMATO + '<br>Exemples del llibre: ' +
      '<code>1 1 -1 2<br>2 -1 2 -2<br>3 0 1 0</code> (indeterminat) i el mateix amb l\'últim ' +
      'terme canviat a 1: <code>1 1 -1 2<br>2 -1 2 -2<br>3 0 1 1</code> (incompatible).',
      [{ id: 'S', label: 'Sistema', rows: 5, value: '1 1 -1 2\n2 -1 2 -2\n3 0 1 0' }],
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
        h += '<p><b>Lectura de l\'última fila no nul·la</b>, la número ' + (ult + 1) + ':</p>';
        h += '<div class="mx-flex">' + viewAmp([g.M[ult]], n) + '</div>';
        var coefs = 0;
        for (var j2 = 0; j2 < n; j2++) if (!F.isZero(g.M[ult][j2])) coefs++;
        h += '<table class="ap-tbl"><thead><tr><th>Forma de la fila</th><th>Què significa</th><th>Tipus</th></tr></thead><tbody>';
        h += '<tr' + (res.tipo === 'SCD' ? ' class="mx-pivot"' : '') +
          '><td>Tantes equacions vàlides com incògnites</td><td>es buida tot</td><td>SCD</td></tr>';
        h += '<tr' + (res.tipo === 'SCI' ? ' class="mx-pivot"' : '') +
          '><td>Més incògnites que equacions vàlides</td><td>queden paràmetres lliures</td><td>SCI</td></tr>';
        h += '<tr' + (res.tipo === 'SI' ? ' class="mx-pivot"' : '') +
          '><td>Coeficients nuls i terme independent no nul</td><td>' + k('0 = b') +
          ' és impossible</td><td>SI</td></tr>';
        h += '</tbody></table>';
        h += '<p>Equacions vàlides, és a dir, no nul·les: <b>' + res.rAmp + '</b>. Incògnites: <b>' + n + '</b>.</p>';
        h += '<p>' + etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SI') h += kd(texSolucion(res));
        h += info('Compara els dos exemples de les instruccions: només canvia <b>un número</b>, l\'últim ' +
          'terme independent, i el sistema passa de tenir infinites solucions a no tenir cap. ' +
          'Aquí es veu que la compatibilitat no depèn només dels coeficients.');
        return h;
      });
  });

  reg('gaussparam', function (node) {
    build(node, 'Applet · Gauss amb un paràmetre',
      'Ara els coeficients o els termes independents poden contenir la lletra <code>k</code>. ' +
      'Formes admeses: <code>k</code>, <code>-k</code>, <code>2k</code>, <code>k+1</code>, <code>k-6</code>, ' +
      '<code>3k-2</code>. Mou el control lliscant i observa on canvia la classificació. ' +
      'Exemple del llibre: <code>2 -1 2 2<br>2 0 -4 -4<br>0 -1 k 1</code>, crític en ' + k('k = 6') + '.',
      [
        { id: 'S', label: 'Sistema amb paràmetre k', rows: 5, value: '2 -1 2 2\n2 0 -4 -4\n0 -1 k 1' },
        { id: 'k', label: 'Valor de k', type: 'range', min: -8, max: 8, step: 0.5, value: 2 }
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
              if (x === null) return { err: 'No entenc «' + cells[j] + '». Usa nombres o expressions amb k.' };
              row.push(x);
            }
            if (c === null) c = row.length; else if (row.length !== c) return { err: 'Totes les equacions han de tenir el mateix nombre de nombres.' };
            G.push(row);
          }
          if (!G.length) return { err: 'Escriu un sistema.' };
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
        var h = '<div class="mx-flex"><span>Per a ' + k('k = ' + fmt(kv)) + '</span></div>';
        h += '<div class="mx-flex">' + kd(texSistema(A, b)) + '</div>';
        var res = analiza(A, b);
        h += '<p>' + etiqueta(res.tipo) + ' \u2014 rangos ' + res.rA + ' i ' + res.rAmp + ', ' + n + ' incògnites.</p>';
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
          h += '<table class="ap-tbl"><thead><tr><th>Al voltant de</th><th>Passada de</th><th>a</th></tr></thead><tbody>';
          cambios.forEach(function (c) {
            h += '<tr><td>' + k('k \\approx ' + fmt(c.k)) + '</td><td>' + c.de + '</td><td>' + c.a + '</td></tr>';
          });
          h += '</tbody></table>';
          h += ok('Aquí hi ha <b>valors crítics</b>: els punts on la classificació canvia. ' +
            'Locàl·lics exactament escalonant a mà i veient què anul·la el pivot de l\'última fila.');
        } else {
          h += info('En l\'interval explorat la classificació no canvia. Prova l\'exemple de les ' +
            'instruccions, que és crític en ' + k('k = 6') + '.');
        }
        h += warn('L\'error que invalida tota la discussió: <b>mai dividides per una expressió amb l\'expressió ' +
          'paràmetre</b> sense comprovar abans que no s\'anul·la. Si fas ' +
          k('E_2 \\to E_2 - \\tfrac{3}{k-6}E_1') + ' estàs suposant en silenci que ' + k('k \\neq 6') +
          ', i aquest és just el cas que l\'exercici volia que estudiessin.');
        h += info('El control lliscant va de mitjana en mitjana entre −8 i 8, així que no detectaria un valor ' +
          'crític com ' + k('k = 1/3') + '. Serveix per a <b>vegeu</b> el fenomen, no per a substituir l\'àlgebra.');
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
        node.innerHTML = '<div class="mx-bad ap-err">No existeix cap applet amb la clau <code>' +
          esc(key) + '</code>. Claus disponibles: <code>' +
          Object.keys(registry).sort().join('</code>, <code>') + '</code>.</div>';
        window.SIS.log.push({ clave: key, error: 'clau inexistent' });
        continue;
      }
      try { fn(node); }
      catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">L\'applet <code>' + esc(key) +
          '</code> no ha pogut muntar-se: ' + esc(e.message) + '</div>';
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
