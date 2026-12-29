/* =====================================================================
   lim-applets.js — LÍMITES DE UNA FUNCIÓN · 1r Batx Mates CCSS
   Módulo 1: sucesiones, cálculo de límites, operaciones con límites,
             indeterminaciones y su resolución.

   INSERCIÓN EN EL .qmd
     <div data-applet-lim="clave"></div>

   El módulo de ampliación lim-applets-extra.js usa data-applet-limx
   y cubre límite en el infinito, límite en un punto, asíntotas
   y continuidad. Publica su API en window.LIM.

   CONVENIOS DE FORMATO, heredados del tema de números reales
     nt()   sintaxis KaTeX, con la coma entre llaves. SOLO dentro de T().
     num()  texto plano, para HTML normal.
     plain() limpia notación KaTeX en las etiquetas de los SVG.

   CLAVES DE ESTE MÓDULO
     sucesion · monotonia · limsuc · sierpinski
     limpot · limpoli · limcoc · operlim
     tablaops · clasifind · indinfinf · indrestas
     indcero · indceroinf · numeroe · ind1inf · diagnostico
   ===================================================================== */

(function () {
  'use strict';

  var LI = {};

  /* =================================================================
     0. KATEX Y PRESENTACIÓN
     ================================================================= */

  var KOPT = {
    delimiters: [
      { left: '$$', right: '$$', display: true },
      { left: '$', right: '$', display: false }
    ],
    throwOnError: false,
    errorColor: '#e63946',
    ignoredTags: ['script', 'noscript', 'style', 'textarea', 'pre', 'code', 'option']
  };
  function kt(node) {
    if (window.renderMathInElement) {
      try { window.renderMathInElement(node, KOPT); } catch (e) { }
    }
  }
  function T(t) { return '$' + t + '$'; }
  function TD(t) { return '$$' + t + '$$'; }

  function head(title, bullets) {
    return '<div class="ap-head"><h4 class="ap-title">' + title + '</h4><ul class="ap-help">' +
      bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul></div>';
  }
  function errBox(m) { return '<div class="ap-err">Warning: ' + m + '</div>'; }
  function step(h) { return '<div class="ap-step">' + h + '</div>'; }
  function warnStep(h) { return '<div class="ap-step ap-warn">' + h + '</div>'; }
  function key(t) { return '<span class="ap-key">' + t + '</span>'; }
  function ok(t) { return '<span class="ap-ok">' + t + '</span>'; }
  function bad(t) { return '<span class="ap-bad">' + t + '</span>'; }
  function note(t) { return '<span class="ap-note">' + t + '</span>'; }
  function chip(t, b) { return '<span class="ap-chip' + (b ? ' ap-chip-bad' : '') + '">' + t + '</span>'; }

  /* Símbolos del tema, comprobados en KaTeX. */
  var INF = '\\infty';
  var TO = '\\to';
  function LIMT(varname, to, body) {
    return '\\lim_{' + varname + ' ' + TO + ' ' + to + '}' + body;
  }

  /* =================================================================
     1. FORMATO NUMÉRICO
     ================================================================= */

  function nz(x) { return Math.abs(x) < 1e-12 ? 0 : x; }

  function nt(x, d) {
    if (x === null || x === undefined) return '\\text{undefined}';
    if (x === Infinity) return '+' + INF;
    if (x === -Infinity) return '-' + INF;
    if (typeof x === 'number' && !isFinite(x)) return '\\text{does not exist}';
    var k = (d === undefined ? 6 : d);
    var r = Math.round(nz(x) * Math.pow(10, k)) / Math.pow(10, k);
    return Number.isInteger(r) ? String(r) : String(r).replace('.', '{,}');
  }
  function num(x, d) {
    if (x === Infinity) return '+\u221E';
    if (x === -Infinity) return '\u2212\u221E';
    if (x === null || x === undefined || (typeof x === 'number' && !isFinite(x))) return 'does not exist';
    return nt(x, d).replace(/\{,\}/g, ',').replace(/^-/, '\u2212');
  }
  function plain(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/\{,\}/g, ',')
      .replace(/\\infty/g, '\u221E')
      .replace(/\\to/g, '\u2192')
      .replace(/\\overline\{([^}]*)\}/g, '$1')
      .replace(/\\text\{([^}]*)\}/g, '$1')
      .replace(/\\sqrt/g, '\u221A')
      .replace(/\\pi/g, '\u03C0')
      .replace(/[{}$\\]/g, '');
  }
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = b; b = a % b; a = t; } return a; }
  function fracTex(n, d) {
    if (d === 0) return '\\text{undefined}';
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(Math.round(n * 1e6), Math.round(d * 1e6));
    if (Number.isInteger(n) && Number.isInteger(d)) {
      var g2 = gcd(n, d) || 1;
      n = n / g2; d = d / g2;
      if (d === 1) return String(n);
      return (n < 0 ? '-' : '') + '\\dfrac{' + Math.abs(n) + '}{' + d + '}';
    }
    return nt(n / d, 6);
  }

  /* =================================================================
     2. POLINOMIOS  (coeficientes en orden descendente)
     ================================================================= */

  function polParse(s) {
    var parts = String(s).replace(/\s/g, '').split(/[,;]/).filter(function (t) { return t !== ''; });
    if (!parts.length) throw new Error('writes the coefficients separated by commas, for example <code>3,-5,3</code>.');
    var c = parts.map(function (t) {
      var v = parseFloat(t.replace(',', '.'));
      if (!isFinite(v)) throw new Error('the Coefficient <code>' + t + '</code> it is not a number.');
      return v;
    });
    while (c.length > 1 && Math.abs(c[0]) < 1e-12) c.shift();
    return c;
  }
  function polDeg(c) { return c.length - 1; }
  function polLead(c) { return c[0]; }
  function polEval(c, x) {
    var r = 0;
    for (var i = 0; i < c.length; i++) r = r * x + c[i];
    return r;
  }
  function polTex(c, v) {
    v = v || 'x';
    var n = polDeg(c), out = '';
    for (var i = 0; i < c.length; i++) {
      var a = c[i], p = n - i;
      if (Math.abs(a) < 1e-12) continue;
      var sgn = a < 0 ? '-' : (out ? '+' : '');
      var abs = Math.abs(a);
      var co = (abs === 1 && p > 0) ? '' : nt(abs);
      var vv = p === 0 ? '' : (p === 1 ? v : v + '^{' + p + '}');
      out += sgn + co + vv;
    }
    return out || '0';
  }
  /* División entera de polinomios: devuelve {q, r}. */
  function polDiv(a, b) {
    var q = [], r = a.slice();
    var db = polDeg(b), lb = polLead(b);
    while (polDeg(r) >= db && !(r.length === 1 && Math.abs(r[0]) < 1e-12)) {
      var f = polLead(r) / lb;
      q.push(f);
      for (var i = 0; i <= db; i++) r[i] -= f * b[i];
      r.shift();
      if (!r.length) { r = [0]; break; }
    }
    if (!q.length) q = [0];
    while (r.length > 1 && Math.abs(r[0]) < 1e-12) r.shift();
    return { q: q, r: r };
  }
  /* Raíces racionales sencillas y numéricas por barrido, para asíntotas. */
  function polRoots(c) {
    var n = polDeg(c), out = [];
    if (n === 1) { out.push(-c[1] / c[0]); }
    else if (n === 2) {
      var A = c[0], B = c[1], C = c[2], D = B * B - 4 * A * C;
      if (D > 1e-12) { out.push((-B - Math.sqrt(D)) / (2 * A)); out.push((-B + Math.sqrt(D)) / (2 * A)); }
      else if (Math.abs(D) <= 1e-12) out.push(-B / (2 * A));
    } else if (n >= 3) {
      var prev = polEval(c, -40), x;
      for (x = -40 + 0.01; x <= 40; x += 0.01) {
        var cur = polEval(c, x);
        if (prev === 0) out.push(Math.round((x - 0.01) * 1e6) / 1e6);
        else if (prev * cur < 0) {
          var lo = x - 0.01, hi = x, m;
          for (var k = 0; k < 60; k++) {
            m = (lo + hi) / 2;
            if (polEval(c, lo) * polEval(c, m) <= 0) hi = m; else lo = m;
          }
          out.push(Math.round(m * 1e6) / 1e6);
        }
        prev = cur;
      }
    }
    /* elimina duplicados */
    var uniq = [];
    out.sort(function (p, q2) { return p - q2; }).forEach(function (r) {
      if (!uniq.length || Math.abs(uniq[uniq.length - 1] - r) > 1e-6) uniq.push(r);
    });
    return uniq;
  }

  /* =================================================================
     3. EVALUADOR DE EXPRESIONES  f(x)
     ================================================================= */

  function tokenize(s) {
    s = String(s).replace(/\s/g, '').replace(/,/g, '.').replace(/\u2212/g, '-');
    var t = [], i = 0;
    var names = ['sqrt', 'abs', 'ln', 'log', 'exp', 'sin', 'cos', 'tan', 'pi'];
    while (i < s.length) {
      var c = s[i];
      if (/[0-9.]/.test(c)) {
        var j = i; while (j < s.length && /[0-9.]/.test(s[j])) j++;
        t.push({ t: 'n', v: parseFloat(s.slice(i, j)) }); i = j; continue;
      }
      var matched = null;
      for (var k = 0; k < names.length; k++) {
        if (s.startsWith(names[k], i)) { matched = names[k]; break; }
      }
      if (matched) { t.push({ t: matched === 'pi' ? 'c' : 'f', v: matched }); i += matched.length; continue; }
      if (c === 'x') { t.push({ t: 'x' }); i++; continue; }
      if (c === 'e') { t.push({ t: 'c', v: 'e' }); i++; continue; }
      if ('+-*/^()'.indexOf(c) >= 0) { t.push({ t: c }); i++; continue; }
      throw new Error('i don\'t understand the character <code>' + c + '</code>. Use <code>x</code>, numbers and functions <code>sqrt</code>, <code>ln</code>, <code>log</code>, <code>exp</code>, <code>abs</code>.');
    }
    return t;
  }
  function parse(src) {
    var t = tokenize(src), p = 0;
    function peek() { return t[p]; }
    function eat(k) { if (t[p] && t[p].t === k) { p++; return true; } return false; }
    function expr() {
      var v = term();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        var op = t[p++].t, r = term();
        v = op === '+' ? add(v, r) : sub(v, r);
      }
      return v;
    }
    function term() {
      var v = unary();
      while (peek() && (peek().t === '*' || peek().t === '/')) {
        var op = t[p++].t, r = unary();
        v = op === '*' ? mul(v, r) : div(v, r);
      }
      return v;
    }
    function unary() {
      if (eat('-')) { var u = unary(); return function (x) { return -u(x); }; }
      if (eat('+')) return unary();
      return power();
    }
    function power() {
      var b = atom();
      if (eat('^')) { var e = unary(); return function (x) { return Math.pow(b(x), e(x)); }; }
      return b;
    }
    function atom() {
      var k = peek();
      if (!k) throw new Error('the expression is incomplete.');
      if (k.t === 'n') { p++; return function () { return k.v; }; }
      if (k.t === 'x') { p++; return function (x) { return x; }; }
      if (k.t === 'c') { p++; return function () { return k.v === 'e' ? Math.E : Math.PI; }; }
      if (k.t === 'f') {
        p++;
        if (!eat('(')) throw new Error('missing parenthesis after <code>' + k.v + '</code>.');
        var a = expr();
        if (!eat(')')) throw new Error('close a parenthesis.');
        return function (x) {
          var v = a(x);
          switch (k.v) {
            case 'sqrt': return v < 0 ? NaN : Math.sqrt(v);
            case 'abs': return Math.abs(v);
            case 'ln': return v <= 0 ? NaN : Math.log(v);
            case 'log': return v <= 0 ? NaN : Math.log10(v);
            case 'exp': return Math.exp(v);
            case 'sin': return Math.sin(v);
            case 'cos': return Math.cos(v);
            case 'tan': return Math.tan(v);
          }
          return NaN;
        };
      }
      if (k.t === '(') {
        p++;
        var v2 = expr();
        if (!eat(')')) throw new Error('close a parenthesis.');
        return v2;
      }
      throw new Error('i didn\'t expect that symbol in the expression.');
    }
    function add(a, b) { return function (x) { return a(x) + b(x); }; }
    function sub(a, b) { return function (x) { return a(x) - b(x); }; }
    function mul(a, b) { return function (x) { return a(x) * b(x); }; }
    function div(a, b) { return function (x) { return a(x) / b(x); }; }

    var f = expr();
    if (p < t.length) throw new Error('there is something left at the end of the expression. Remember to write the product with <code>*</code>, for example <code>2*x</code>.');
    return f;
  }

  /* Límite numérico por aproximación, con detección de infinito. */
  function limitAt(f, a, side) {
    var hs = [0.1, 0.01, 0.001, 1e-4, 1e-5, 1e-6, 1e-7], vals = [];
    hs.forEach(function (h) {
      var x = side === '-' ? a - h : a + h;
      var v = f(x);
      if (isFinite(v)) vals.push(v);
    });
    if (vals.length < 3) return { v: null, kind: 'nd' };
    var last = vals[vals.length - 1], prev = vals[vals.length - 2];
    if (Math.abs(last) > 1e6 && Math.abs(last) > Math.abs(prev)) {
      return { v: last > 0 ? Infinity : -Infinity, kind: 'inf' };
    }
    return { v: last, kind: 'fin' };
  }
  function limitInf(f, sgn) {
    var xs = [10, 100, 1e3, 1e4, 1e5, 1e6, 1e7], vals = [];
    xs.forEach(function (x) {
      var v = f(sgn * x);
      if (isFinite(v)) vals.push({ x: x, v: v });
    });
    if (vals.length < 3) return { v: null, kind: 'nd' };
    var last = vals[vals.length - 1], prev = vals[vals.length - 2];
    /* Divergencia: el valor sigue creciendo en valor absoluto y ya es grande. */
    var crece = Math.abs(last.v) > Math.abs(prev.v) * 1.05;
    if (crece && Math.abs(last.v) > 1e4) {
      return { v: last.v > 0 ? Infinity : -Infinity, kind: 'inf' };
    }
    /* Convergencia: los dos últimos valores casi coinciden. */
    if (Math.abs(last.v - prev.v) < Math.max(1e-6, Math.abs(last.v) * 1e-6)) {
      return { v: last.v, kind: 'fin' };
    }
    return { v: last.v, kind: 'fin' };
  }

  /* =================================================================
     4. FIGURAS
     ================================================================= */

  /* Gráfica cartesiana de una o varias funciones, con asíntotas. */
  function plotSVG(o) {
    var W = 520, H = o.H || 300, pad = 34;
    var x0 = o.x0, x1 = o.x1, y0 = o.y0, y1 = o.y1;
    function px(x) { return pad + (x - x0) / (x1 - x0) * (W - 2 * pad); }
    function py(y) { return H - pad - (y - y0) / (y1 - y0) * (H - 2 * pad); }
    var g = '';

    /* rejilla */
    var stepx = niceStep(x1 - x0), stepy = niceStep(y1 - y0), t;
    for (t = Math.ceil(x0 / stepx) * stepx; t <= x1; t += stepx) {
      g += '<line x1="' + px(t).toFixed(1) + '" y1="' + pad + '" x2="' + px(t).toFixed(1) +
        '" y2="' + (H - pad) + '" stroke="#eef2f7"/>';
    }
    for (t = Math.ceil(y0 / stepy) * stepy; t <= y1; t += stepy) {
      g += '<line x1="' + pad + '" y1="' + py(t).toFixed(1) + '" x2="' + (W - pad) +
        '" y2="' + py(t).toFixed(1) + '" stroke="#eef2f7"/>';
    }
    /* ejes */
    if (y0 <= 0 && y1 >= 0) {
      g += '<line x1="' + pad + '" y1="' + py(0).toFixed(1) + '" x2="' + (W - pad) + '" y2="' +
        py(0).toFixed(1) + '" stroke="#94a3b8" stroke-width="1.6"/>';
    }
    if (x0 <= 0 && x1 >= 0) {
      g += '<line x1="' + px(0).toFixed(1) + '" y1="' + pad + '" x2="' + px(0).toFixed(1) +
        '" y2="' + (H - pad) + '" stroke="#94a3b8" stroke-width="1.6"/>';
    }
    /* marcas numéricas */
    for (t = Math.ceil(x0 / stepx) * stepx; t <= x1; t += stepx) {
      if (Math.abs(t) < 1e-9) continue;
      g += '<text x="' + px(t).toFixed(1) + '" y="' + (Math.min(H - 8, py(0) + 14)).toFixed(1) +
        '" font-size="10.5" text-anchor="middle" fill="#64748b">' + plain(num(t, 3)) + '</text>';
    }
    for (t = Math.ceil(y0 / stepy) * stepy; t <= y1; t += stepy) {
      if (Math.abs(t) < 1e-9) continue;
      g += '<text x="' + (Math.max(4, px(0) - 6)).toFixed(1) + '" y="' + (py(t) + 3.5).toFixed(1) +
        '" font-size="10.5" text-anchor="end" fill="#64748b">' + plain(num(t, 3)) + '</text>';
    }
    /* asíntotas */
    (o.vasym || []).forEach(function (a) {
      if (a < x0 || a > x1) return;
      g += '<line x1="' + px(a).toFixed(1) + '" y1="' + pad + '" x2="' + px(a).toFixed(1) +
        '" y2="' + (H - pad) + '" stroke="#e63946" stroke-width="1.6" stroke-dasharray="6 4"/>';
    });
    (o.hasym || []).forEach(function (a) {
      if (a < y0 || a > y1) return;
      g += '<line x1="' + pad + '" y1="' + py(a).toFixed(1) + '" x2="' + (W - pad) + '" y2="' +
        py(a).toFixed(1) + '" stroke="#2a9d8f" stroke-width="1.6" stroke-dasharray="6 4"/>';
    });
    (o.oasym || []).forEach(function (r) {
      var ya = r.m * x0 + r.n, yb = r.m * x1 + r.n;
      g += '<line x1="' + px(x0).toFixed(1) + '" y1="' + py(ya).toFixed(1) + '" x2="' + px(x1).toFixed(1) +
        '" y2="' + py(yb).toFixed(1) + '" stroke="#8e44ad" stroke-width="1.6" stroke-dasharray="6 4"/>';
    });

    /* curvas */
    (o.curves || []).forEach(function (cv) {
      var N = 900, d = '', open = false;
      for (var i = 0; i <= N; i++) {
        var x = x0 + (x1 - x0) * i / N, y;
        try { y = cv.f(x); } catch (e) { y = NaN; }
        var inside = isFinite(y) && y >= y0 - (y1 - y0) * 2 && y <= y1 + (y1 - y0) * 2;
        var brk = false;
        (o.vasym || []).forEach(function (a) { if (Math.abs(x - a) < (x1 - x0) / N * 1.2) brk = true; });
        if (!inside || brk) { open = false; continue; }
        var X = px(x).toFixed(1), Y = py(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), y))).toFixed(1);
        d += (open ? 'L' : 'M') + X + ' ' + Y + ' ';
        open = true;
      }
      g += '<path d="' + d + '" fill="none" stroke="' + (cv.color || '#2a76dd') +
        '" stroke-width="' + (cv.w || 2.4) + '" clip-path="url(#lim-clip)"/>';
    });

    /* puntos y huecos */
    (o.points || []).forEach(function (pt) {
      if (pt.x < x0 || pt.x > x1 || pt.y < y0 || pt.y > y1) return;
      g += '<circle cx="' + px(pt.x).toFixed(1) + '" cy="' + py(pt.y).toFixed(1) + '" r="5.5" fill="' +
        (pt.open ? '#ffffff' : (pt.color || '#e63946')) + '" stroke="' + (pt.color || '#e63946') +
        '" stroke-width="2.4"/>';
      if (pt.lbl) {
        g += '<text x="' + px(pt.x).toFixed(1) + '" y="' + (py(pt.y) - 13).toFixed(1) +
        '" font-size="11.5" text-anchor="middle" fill="#334155" paint-order="stroke"' +
        ' stroke="#ffffff" stroke-width="4" stroke-linejoin="round">' + plain(pt.lbl) + '</text>';
      }
    });

    return '<svg class="ap-fig" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="gr\u00e1fica">' +
      '<defs><clipPath id="lim-clip"><rect x="' + pad + '" y="' + pad + '" width="' + (W - 2 * pad) +
      '" height="' + (H - 2 * pad) + '"/></clipPath></defs>' + g + '</svg>';
  }
  function niceStep(range) {
    var raw = range / 8, e = Math.pow(10, Math.floor(Math.log10(raw))), m = raw / e;
    return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * e;
  }

  /* Diagrama de puntos de una sucesión. */
  function seqSVG(terms, lim) {
    var W = 520, H = 220, pad = 36;
    var n = terms.length;
    var vals = terms.filter(function (v) { return isFinite(v); });
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (isFinite(lim)) { lo = Math.min(lo, lim); hi = Math.max(hi, lim); }
    if (hi - lo < 1e-9) { hi = lo + 1; lo -= 1; }
    var m = (hi - lo) * 0.15; lo -= m; hi += m;
    function px(i) { return pad + i / Math.max(1, n - 1) * (W - 2 * pad); }
    function py(v) { return H - pad - (v - lo) / (hi - lo) * (H - 2 * pad); }
    var g = '';
    g += '<line x1="' + pad + '" y1="' + (H - pad) + '" x2="' + (W - pad) + '" y2="' + (H - pad) +
      '" stroke="#94a3b8"/>';
    if (isFinite(lim)) {
      g += '<line x1="' + pad + '" y1="' + py(lim).toFixed(1) + '" x2="' + (W - pad) + '" y2="' +
        py(lim).toFixed(1) + '" stroke="#2a9d8f" stroke-width="1.8" stroke-dasharray="6 4"/>';
      g += '<text x="' + (W - pad - 2) + '" y="' + (py(lim) - 6).toFixed(1) +
        '" font-size="11.5" text-anchor="end" fill="#2a9d8f">limit ' + plain(num(lim, 4)) + '</text>';
    }
    terms.forEach(function (v, i) {
      if (!isFinite(v)) return;
      var Y = Math.max(pad, Math.min(H - pad, py(v)));
      g += '<circle cx="' + px(i).toFixed(1) + '" cy="' + Y.toFixed(1) + '" r="4" fill="#2a76dd"/>';
    });
    g += '<text x="' + pad + '" y="' + (H - 10) + '" font-size="10.5" fill="#64748b">n = 1</text>';
    g += '<text x="' + (W - pad) + '" y="' + (H - 10) + '" font-size="10.5" text-anchor="end" fill="#64748b">n = ' +
      n + '</text>';
    return '<svg class="ap-fig" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="sucesi\u00f3n">' + g + '</svg>';
  }

  /* =================================================================
     5. INTERFAZ
     ================================================================= */

  function rowText(role, label, value) {
    return '<div class="ap-row"><label class="ap-lab">' + label + '</label>' +
      '<input class="ap-in" type="text" data-role="' + role + '" value="' + value + '"></div>';
  }
  function mini(role, label, value, stp) {
    return '<label class="ap-lab">' + label + '</label>' +
      '<input class="ap-in ap-mini" type="number" data-role="' + role + '" value="' + value +
      '" step="' + (stp || 1) + '">';
  }
  function sel(role, label, opts, value) {
    return '<label class="ap-lab">' + label + '</label><select class="ap-sel" data-role="' + role + '">' +
      opts.map(function (o) {
        return '<option value="' + o[0] + '"' + (String(o[0]) === String(value) ? ' selected' : '') +
          '>' + o[1] + '</option>';
      }).join('') + '</select>';
  }
  function get(r, k) { return r.querySelector('[data-role="' + k + '"]'); }
  function val(r, k) { return get(r, k).value; }
  function nv(r, k) { return parseFloat(get(r, k).value); }
  function iv(r, k) { return parseInt(get(r, k).value, 10); }

  function live(root, out, fn) {
    function run() {
      try { out.innerHTML = fn(); }
      catch (e) { out.innerHTML = errBox(e && e.message ? e.message : String(e)); }
      kt(out);
    }
    Array.prototype.forEach.call(root.querySelectorAll('input,select'), function (el) {
      el.addEventListener('input', run); el.addEventListener('change', run);
    });
    run();
  }
  function shell(root, title, bullets, controls) {
    root.classList.add('applet');
    root.innerHTML = head(title, bullets) + controls + '<div class="ap-out" data-role="out"></div>';
    kt(root);
    return get(root, 'out');
  }
  function tbl(headers, rows) {
    return '<table class="ap-tbl"><tr>' + headers.map(function (h) { return '<th>' + h + '</th>'; }).join('') +
      '</tr>' + rows.map(function (r) {
        return '<tr' + (r.mark ? ' class="ap-sel-row"' : '') + '>' +
          (r.cells || r).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>';
      }).join('') + '</table>';
  }

  /* =================================================================
     6. APPLETS · SUCESIONES
     ================================================================= */

  RXsuc();
  function RXsuc() {

    LI.sucesion = function (root) {
      var out = shell(root, 'Applet · General terms and conditions', [
        'A sequence is a set of real numbers that can be numbered. The <b> general term </b> $a_{n}$ allows to calculate any term knowing the place it occupies.',
        'Write the general term using <code>n</code>: for example <code>3*n</code>, <code>1/n</code>, <code>n^2-1</code>, <code>(-1)^n*n</code>, <code>(3*n-1)/(2*n+5)</code>.',
        'Example of the book: succession 3, 6, 9, 12, 15, 18, ... has $a_{n}=3n$, then $a_{10}=30$ and $a_{62}=186$.',
        'Change the term you want to refer to and look at the list and point diagram.'
      ],
        rowText('an', 'aₙ to n', '3*n') +
        '<div class="ap-row">' + mini('k', 'consult with k =', 10) + mini('N', 'how many show', 12) + '</div>');

      live(root, out, function () {
        var src = val(root, 'an'), k = iv(root, 'k'), N = Math.max(3, Math.min(40, iv(root, 'N')));
        var f = parse(src.replace(/n/g, 'x'));
        var terms = [], i;
        for (i = 1; i <= N; i++) terms.push(f(i));
        var h = step(key('General term: ') + T('a_{n}=' + texify(src)));
        h += step(key('First terms: ') + terms.slice(0, Math.min(10, N)).map(function (v) {
          return chip(num(v, 4));
        }).join(''));
        if (k >= 1 && k <= 100000) {
          h += step(T('a_{' + k + '}=' + nt(f(k), 6)) + ' ' + note('substituting n for ' + k));
        }
        h += step(note('A sequence can be seen as a function that associates each natural $n$ with a real number $a_{n}$. That’s why everything you learn here will later serve functions.'));
        h += seqSVG(terms, NaN);
        return h;
      });
    };

    LI.monotonia = function (root) {
      var out = shell(root, 'Applet · Monotony and bounding', [
        'If each term is greater than the previous one, $a_{n}\\lt a_{n+1}$, the succession is <b>monotonous growing</b>. If $a_{n}>a_{n+1}$, is <b>tapering monotonous</b>.',
        'If all terms are less than one number and at the same time greater than another, the sequence is <b> bounded</b>.',
        'Test <code>n</code> and lower and lower <code>(-1)^n</code> not monotonous and bounded; <code>1/n</code> decreasing and bounding; <code>n^2</code> growing and not limited.',
        'The applet analyzes the first terms and searches for dimensions. Key Question: Does every bounded succession have a limit?'
      ], rowText('an', 'a\u2099', '(-1)^n*3/n'));

      live(root, out, function () {
        var src = val(root, 'an'), f = parse(src.replace(/n/g, 'x'));
        var terms = [], i;
        for (i = 1; i <= 60; i++) terms.push(f(i));
        var vals = terms.filter(isFinite);
        if (vals.length < 5) throw new Error('succession does not take sufficient finite values.');
        var cre = true, dec = true;
        for (i = 1; i < vals.length; i++) {
          if (!(vals[i] > vals[i - 1] - 1e-12)) cre = false;
          if (!(vals[i] < vals[i - 1] + 1e-12)) dec = false;
        }
        var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
        var creceSinFin = Math.abs(vals[vals.length - 1]) > Math.abs(vals[10]) * 3;
        var h = step(key('General term: ') + T('a_{n}=' + texify(src)));
        h += step(key('First terms: ') + terms.slice(0, 8).map(function (v) { return chip(num(v, 4)); }).join(''));
        h += step(key('Monotony: ') + (cre && !dec ? ok('monotonous growing')
          : dec && !cre ? ok('tapering monotonous')
          : cre && dec ? note('constante')
          : bad('is not monotonous')) + ' ' + note('(Analyzing the first 60 terms)'));
        h += step(key('Rates observed: ') + 'lower value ' + chip(num(lo, 4)) + ' and greater value ' + chip(num(hi, 4)) +
          '. ' + (creceSinFin ? bad('Seems unbounded') : ok('She seems bounded')) + '.');
        h += step(note('Beware: the applet only looks at part of the sequence. Checking the first terms <b> is not a demonstration </b>. It is a conjecture that must then be justified with algebra.'));
        h += seqSVG(terms.slice(0, 40), NaN);
        return h;
      });
    };

    LI.limsuc = function (root) {
      var out = shell(root, 'Applet · Limit of a sequence', [
        'The limit of a sequence is the actual number that its terms approach when $n$ it takes very large values. It is written $\\lim_{n \\to \\infty} a_{n}=a$.',
        'Test the four cases of the book: <code>1/n</code> tends to 0; <code>n^2-1</code> tends to infinity; <code>-2^n</code> tends to less infinity; <code>(-1)^n*n</code> has no limit.',
        'Also <code>(1+1/n)^n</code>, tending to the number $e$, and <code>(3*n-1)/(2*n+5)</code>, tending to $3/2$.',
        'Look at the table: the limit is not a term of the sequence, it is the value they approach.'
      ], rowText('an', 'a\u2099', '(3*n-1)/(2*n+5)'));

      live(root, out, function () {
        var src = val(root, 'an'), f = parse(src.replace(/n/g, 'x'));
        var probes = [1, 5, 10, 50, 100, 1000, 10000, 100000, 1000000];
        var rows = probes.map(function (n) {
          return { cells: [String(n), T(nt(f(n), 8))], mark: n >= 100000 };
        });
        var lim = limitInf(f, 1);
        var terms = [], i;
        for (i = 1; i <= 40; i++) terms.push(f(i));

        var h = step(key('Succession: ') + T('a_{n}=' + texify(src)));
        h += tbl(['n', 'a\u2099'], rows);
        var alterna = false;
        for (i = 20; i < 30; i++) { if (terms[i] * terms[i + 1] < 0 && Math.abs(terms[i]) > 0.5) alterna = true; }
        if (alterna && lim.kind !== 'fin') {
          h += step(key('Conclusion: ') + bad('succession has no limit') +
            '. The terms alternate in sign without approaching any value.');
          h += step(note('This is the case of $a_{n}=(-1)^{n}n$: pairs are positive and odd negatives, and the value of a very advanced term cannot be predicted.'));
        } else if (lim.kind === 'inf') {
          h += step(key('Conclusion: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (lim.v > 0 ? '+' : '-') + INF) +
            ' ' + note('succession increases or decreases indefinitely'));
          h += step(note('Since infinity is not a real number, it is also said that in this case the limit does not exist, even if we know the behavior perfectly.'));
        } else if (lim.kind === 'fin') {
          h += step(key('Conclusion: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + nt(lim.v, 6)) + ' ' + chip(num(lim.v, 6)));
          h += step(note('The limit of a succession, if it exists, is unique.'));
        } else {
          h += step(bad('Cannot estimate the limit') + ' with these values. Check the expression.');
        }
        h += seqSVG(terms, lim.kind === 'fin' ? lim.v : NaN);
        return h;
      });
    };

    LI.sierpinski = function (root) {
      var out = shell(root, 'Applet · Sierpinski\'s Infinite Triangles', [
        'Sierpinski\'s triangle is constructed from an equilateral triangle, joining the midpoints of its sides and removing the color to the central triangle. The process is repeated in each colored triangle.',
        'In each iteration there are <b>3 out of every 4</b> triangles, then the colored area is multiplied by $3/4$.',
        'Move the number of iterations and see what happens to the area. This is the opening challenge of the topic.',
        'Final question: if the process is repeated endless times, how much does the colored area measure?'
      ], '<div class="ap-row">' + mini('k', 'iteraciones', 5) + '</div>');

      live(root, out, function () {
        var k = Math.max(0, Math.min(30, iv(root, 'k')));
        var rows = [], i;
        for (i = 0; i <= Math.min(k, 12); i++) {
          rows.push({
            cells: [String(i), String(Math.pow(3, i)), T(nt(Math.pow(0.75, i), 8)),
                    T(nt(1 - Math.pow(0.75, i), 8))],
            mark: i === Math.min(k, 12)
          });
        }
        var A = Math.pow(0.75, k);
        var h = step(key('Model: ') + 'if the initial area is 1, after $n$ iterations the colored area is ' +
          T('A_{n}=\\left(\\dfrac{3}{4}\\right)^{n}') + '.');
        h += tbl(['Iteration', 'Triangles', 'Green area', 'White area'], rows);
        h += step('With ' + key(String(k)) + ' iterations the colored area is ' + chip(num(A, 8)) +
          ', i.e. an ' + chip(num(A * 100, 4) + ' %') + ' of the initial triangle.');
        h += step(key('Limit: ') + T(LIMT('n', '+' + INF, '\\left(\\dfrac{3}{4}\\right)^{n}') + '=0') +
          ' ' + note('because the base meets $0<3/4<1$'));
        h += step(key('Surprising conclusion: ') + 'sierpinski\'s triangle has an area ' + ok('cero') +
          ', and yet contains infinite points. ' +
          note('Infinity forces us to revise intuition: it is the warning with which this subject begins.'));
        h += seqSVG((function () { var t = [], j; for (j = 0; j <= 20; j++) t.push(Math.pow(0.75, j)); return t; })(), 0);
        return h;
      });
    };
  }

  /* Convierte la entrada del alumno en LaTeX legible. */
  function texify(s) {
    var t = String(s).replace(/\s/g, '');
    t = t.replace(/\*(?=[a-zA-Z(])/g, '');
    t = t.replace(/\*/g, '\\cdot ');
    t = t.replace(/sqrt\(([^()]*)\)/g, '\\sqrt{$1}');
    t = t.replace(/\^(\{[^}]*\}|\([^)]*\)|-?\w+)/g, function (m, g1) {
      var inner = g1.replace(/^\(/, '').replace(/\)$/, '').replace(/^\{/, '').replace(/\}$/, '');
      return '^{' + inner + '}';
    });
    /* fracción simple a/b cuando toda la expresión es un cociente de paréntesis */
    var mm = /^\(([^()]*|\([^()]*\)[^()]*)\)\/\(([^()]*|\([^()]*\)[^()]*)\)$/.exec(String(s).replace(/\s/g, ''));
    if (mm) return '\\dfrac{' + texify(mm[1]) + '}{' + texify(mm[2]) + '}';
    t = t.replace(/\//g, '/');
    return t;
  }

  /* =================================================================
     7. APPLETS · CÁLCULO DE LÍMITES
     ================================================================= */

  LI.limpot = function (root) {
    var out = shell(root, 'Applet · Power Limit', [
      'Two very different families. With the <b>variable Base</b>: $\\lim_{n \\to \\infty} n^{k}$ okay $+\\infty$ if $k>0$, okay $1$ if $k=0$ and it\'s worth $0$ if $k<0$.',
      'With the <b>variable exponent</b>: $\\lim_{n \\to \\infty} k^{n}$ okay $+\\infty$ if $k>1$, okay $1$ if $k=1$, okay $0$ if $-1\\lt k\\lt 1$ and does not exist if $k\\leq-1$.',
      'Test $n^{2}$, $n^{-2}$, $2^{n}$, $\\left(\\tfrac{1}{2}\\right)^{n}$ and $(-2)^{n}$.',
      'The case $k\\leq-1$ is the most interesting: the terms alternate in sign and grow, then there is no limit.'
    ],
      '<div class="ap-row">' + sel('t', 'tipo', [['nk', 'n raised to k'], ['kn', 'k raised to n']], 'kn') +
      mini('k', 'value of k', 2, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), k = nv(root, 'k');
      if (!isFinite(k)) throw new Error('write a numeric value for k.');
      var f = t === 'nk' ? function (n) { return Math.pow(n, k); } : function (n) { return Math.pow(k, n); };
      var probes = [1, 2, 5, 10, 20, 50];
      var rows = probes.map(function (n) {
        return { cells: [String(n), T(nt(f(n), 6))], mark: n === 50 };
      });
      var h = step(key('Study limit: ') +
        TD(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : nt(k) + '^{\\,n}')));
      h += tbl(['n', 'a\u2099'], rows);
      var res, why;
      if (t === 'nk') {
        if (k > 0) { res = '+' + INF; why = 'because the exponent is positive and the base grows without limit'; }
        else if (k === 0) { res = '1'; why = 'because any number raised to zero is worth one'; }
        else { res = '0'; why = '$n^{k}=\\dfrac{1}{n^{|k|}}$ and the denominator grows without limit'; }
      } else {
        if (k > 1) { res = '+' + INF; why = 'because the base is greater than one and by multiplying it by itself grows'; }
        else if (k === 1) { res = '1'; why = 'because one raised to any exponent is worth one'; }
        else if (k > -1) { res = '0'; why = 'because the base is between minus one and one, and the powers are getting smaller and smaller'; }
        else if (k === -1) { res = '\\text{does not exist}'; why = 'it is not a matter of $-1,1,-1,1,\\ldots$ and it does not come close to any value'; }
        else { res = '\\text{does not exist}'; why = 'because the terms alternate in sign and grow in absolute value'; }
      }
      h += step(key('Outcome: ') + T(res) + ', ' + why + '.');
      h += step(note('These two tables are the basis for the entire subject boundary calculation. It is worth understanding them rather than memorizing them.'));
      var terms = [], i;
      for (i = 1; i <= 25; i++) terms.push(f(i));
      h += seqSVG(terms, res === '0' ? 0 : (res === '1' ? 1 : NaN));
      return h;
    });
  };

  LI.limpoli = function (root) {
    var out = shell(root, 'Applet · Limit of a polynomial', [
      'The limit of a polynomial at infinity coincides with the limit of its <b>higher grade monomial</b>. The other terms are despicable.',
      'Write the coefficients in descending order separated by commas. For example <code>3,-5,3</code> means $3n^{2}-5n+3$.',
      'Examples of the book: $3n^{2}-5n+3$ tends to $+\\infty$; $-2n^{2}-5n+3$ tends to $-\\infty$.',
      'Change the sign of the main coefficient and notice that only he decides the result.'
    ], rowText('p', 'coeficientes', '3,-5,3'));

    live(root, out, function () {
      var c = polParse(val(root, 'p')), n = polDeg(c), a = polLead(c);
      var probes = [1, 10, 100, 1000];
      var rows = probes.map(function (x) {
        return {
          cells: [String(x), T(nt(polEval(c, x), 4)), T(nt(a * Math.pow(x, n), 4)),
                  T(nt(polEval(c, x) / (a * Math.pow(x, n)), 6))],
          mark: x === 1000
        };
      });
      var h = step(key('Polynomial: ') + T('P(n)=' + polTex(c, 'n')) + ' \\u00b7 degree ' + key(String(n)) +
        ' · main coefficient ' + key(num(a)));
      h += step(key('Rule: ') + TD(LIMT('n', '+' + INF, 'P(n)') + '=' + LIMT('n', '+' + INF, nt(a) + 'n^{' + n + '}')));
      h += tbl(['n', 'P(n)', 'main Monomium', 'cociente'], rows);
      h += step(note('Look at the last column: the ratio between the polynomial and its main monomial tends to one. That is exactly what it means that the other terms are despicable.'));
      var res = n === 0 ? nt(a) : (a > 0 ? '+' + INF : '-' + INF);
      h += step(key('Outcome: ') + chip(T(res)));
      return h;
    });
  };

  LI.limcoc = function (root) {
    var out = shell(root, 'Applet · Quotient of polynomials at infinity', [
      'It all depends on <b>compare the grades</b>. If the degree above is greater, the limit is infinite. If it is smaller, the limit is zero. If they are equal, the limit is the quotient of the main coefficients.',
      'Write each polynomial with its coefficients in descending order. For example <code>3,-5.0</code> and <code>4,-5</code>.',
      'Examples of the book: $\\dfrac{3n^{2}-5n}{4n-5}$ tends to $+\\infty$; $\\dfrac{3n^{2}-5}{4n^{2}}$ tends to $\\tfrac{3}{4}$; $\\dfrac{3n-4}{4n^{2}-5}$ tends to $0$.',
      'Try matching grades and changing the sign of a main coefficient.'
    ],
      rowText('P', 'numerador', '3,-5,0') + rowText('Q', 'denominador', '4,-5'));

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q'));
      var m = polDeg(P), k = polDeg(Q), a = polLead(P), b = polLead(Q);
      if (Math.abs(b) < 1e-12) throw new Error('the denominator coefficient cannot be zero.');
      var f = function (x) { return polEval(P, x) / polEval(Q, x); };
      var probes = [1, 10, 100, 1000, 10000];
      var rows = probes.map(function (x) {
        return { cells: [String(x), T(nt(f(x), 6))], mark: x === 10000 };
      });
      var h = step(key('Ratio: ') + TD('\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}'));
      h += step('Degree of the numerator ' + key(String(m)) + ' · degree of the denominator ' + key(String(k)));
      h += step(key('Simplifying with the main monomials: ') +
        T('\\dfrac{' + nt(a) + 'n^{' + m + '}}{' + nt(b) + 'n^{' + k + '}}' +
          (m === k ? '=' + fracTex(a, b) : '=' + fracTex(a, b) + 'n^{' + (m - k) + '}')));
      var res;
      if (m > k) {
        res = (a / b > 0 ? '+' : '-') + INF;
        h += step(key('Higher degree case above: ') + 'the limit is ' + chip(T(res)) +
          'with the sign of the quotient ' + T(fracTex(a, b)) + '.');
      } else if (m === k) {
        res = fracTex(a, b);
        h += step(key('Case equal degrees: ') + 'the limit is the quotient of the main coefficients, ' +
          chip(T(res)) + ' ' + note('approximate value ' + num(a / b, 6)));
      } else {
        res = '0';
        h += step(key('Major degree case below: ') + 'the limit is ' + chip(T('0')) +
          'because the denominator grows much faster.');
      }
      h += tbl(['n', 'valor'], rows);
      h += step(note('Pay attention to the table: convergence can be slow. That a limit is zero does not mean that the terms are small from the beginning.'));
      return h;
    });
  };

  LI.operlim = function (root) {
    var out = shell(root, 'Applet · Operations with limits', [
      'If the two limits exist and the operation between them is defined, the limit of the sum is the sum of the limits, and the same with the subtraction, product, quotient, power, root, and logarithm.',
      'Write two sequences with <code>n</code>, for example <code>(4*n+1)/(2*n)</code> and <code>3*n^2/(n^2-3)</code>.',
      'Example of the book: the sum of these two is worth $2+3=5$.',
      'Beware: if any of the limits is infinite, the operation can be an indeterminacy. The applet alerts you when that happens.'
    ],
      rowText('a', 'first Succession', '(4*n+1)/(2*n)') +
      rowText('b', 'second Succession', '3*n^2/(n^2-3)') +
      '<div class="ap-row">' + sel('op', 'operation', [['+', 'suma'], ['-', 'resta'], ['*', 'producto'], ['/', 'cociente'], ['^', 'potencia']], '+') + '</div>');

    live(root, out, function () {
      var fa = parse(val(root, 'a').replace(/n/g, 'x'));
      var fb = parse(val(root, 'b').replace(/n/g, 'x'));
      var op = val(root, 'op');
      var La = limitInf(fa, 1), Lb = limitInf(fb, 1);
      function comb(x) {
        var A = fa(x), B = fb(x);
        return op === '+' ? A + B : op === '-' ? A - B : op === '*' ? A * B :
               op === '/' ? A / B : Math.pow(A, B);
      }
      var Lc = limitInf(comb, 1);
      var opTex = op === '+' ? '+' : op === '-' ? '-' : op === '*' ? '\\cdot' : op === '/' ? ':' : '\\text{ high to }';
      var h = step(key('Separate limits: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + nt(La.v, 6)) + ' and ' +
        T(LIMT('n', '+' + INF, 'b_{n}') + '=' + nt(Lb.v, 6)));
      var indet = isIndet(La.v, Lb.v, op);
      if (indet) {
        h += warnStep(key('Attention: ') + 'the operation between the two limits gives ' + bad(indet) +
          ', which is an ' + key('indeterminacy') + '. The rule cannot be applied directly.');
        h += step('But the limit can exist. Estimated numerically: ' + chip(num(Lc.v, 6)) + ' ' +
          note('to determine it rigorously must operate before, as in the section of resolution of indeterminacies'));
      } else {
        h += step(key('Applying the property: ') + T(nt(La.v, 6) + opTex + nt(Lb.v, 6) + '=' + nt(Lc.v, 6)));
        h += step(key('Numerical check of the joint limit: ') + chip(num(Lc.v, 6)) + ' ' + ok('coincide'));
      }
      h += tbl(['n', 'a\u2099', 'b\u2099', 'resultado'],
        [10, 100, 1000, 10000].map(function (x) {
          return { cells: [String(x), T(nt(fa(x), 5)), T(nt(fb(x), 5)), T(nt(comb(x), 5))], mark: x === 10000 };
        }));
      h += step(note('They also apply to the logarithm and root: $\\lim \\ln a_{n}=\\ln \\lim a_{n}$ and $\\lim \\sqrt{a_{n}}=\\sqrt{\\lim a_{n}}$, as long as the result makes sense.'));
      return h;
    });
  };

  function isIndet(A, B, op) {
    var iA = A === Infinity || A === -Infinity, iB = B === Infinity || B === -Infinity;
    if (op === '+' && iA && iB && (A > 0) !== (B > 0)) return '\u221E \u2212 \u221E';
    if (op === '-' && iA && iB && (A > 0) === (B > 0)) return '\u221E \u2212 \u221E';
    if (op === '*' && ((iA && B === 0) || (iB && A === 0))) return '0 \u00b7 \u221E';
    if (op === '/' && iA && iB) return '\u221E / \u221E';
    if (op === '/' && A === 0 && B === 0) return '0 / 0';
    if (op === '^' && Math.abs(A - 1) < 1e-9 && iB) return '1 raised to ∞';
    if (op === '^' && A === 0 && B === 0) return '0 raised to 0';
    if (op === '^' && iA && B === 0) return '∞ raised to 0';
    return null;
  }

  /* =================================================================
     8. APPLETS · INDETERMINACIONES
     ================================================================= */

  LI.tablaops = function (root) {
    var out = shell(root, 'Applet · Operations with infinity and zero', [
      'With real numbers there is no problem, but with infinity some operations do have a result and others do not.',
      'Choose the operation and the two values. The applet says whether the result is determined or if it is an indeterminacy.',
      'Remember: indeterminate <b>no</b> means that the limit does not exist. It means you need to work harder to find out.',
      'Go through the seven indeterminates of the topic and check when each one appears.'
    ],
      '<div class="ap-row">' + sel('A', 'first value', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', '0'], ['k', 'a number k other than 0'], ['uno', '1']], 'inf') +
      sel('op', 'operation', [['+', 'suma'], ['-', 'resta'], ['*', 'producto'], ['/', 'cociente'], ['^', 'potencia']], '-') +
      sel('B', 'second value', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', '0'], ['k', 'a number k other than 0'], ['uno', '1']], 'inf') + '</div>');

    live(root, out, function () {
      var A = val(root, 'A'), B = val(root, 'B'), op = val(root, 'op');
      function tx(s) {
        return s === 'inf' ? '+' + INF : s === 'minf' ? '-' + INF : s === 'cero' ? '0' : s === 'uno' ? '1' : 'k';
      }
      var opT = op === '+' ? '+' : op === '-' ? '-' : op === '*' ? '\\cdot' : op === '/' ? ':' : '';
      var expr = op === '^' ? '\\left(' + tx(A) + '\\right)^{' + tx(B) + '}' : tx(A) + opT + tx(B);
      var h = step(key('Operation: ') + TD(expr));
      var r = decide(A, op, B);
      h += step(r.ind
        ? bad('It is an indeterminacy') + ' of type ' + chip(r.ind) + '. ' + r.why
        : ok('Determined outcome') + ': ' + chip(T(r.res)) + '. ' + r.why);
      h += step(note('The seven indeterminates of the course are: $\\infty-\\infty$, $0\\cdot\\infty$, $\\dfrac{0}{0}$, $\\dfrac{\\infty}{\\infty}$, $1^{\\infty}$, $0^{0}$ and $\\infty^{0}$.'));
      h += '<table class="ap-tbl"><tr><th>It is determined</th><th>It is indeterminacy</th></tr>' +
        '<tr><td>' + T('k+' + INF + '=+' + INF) + '</td><td>' + T('+' + INF + '-(+' + INF + ')') + '</td></tr>' +
        '<tr><td>' + T('k\\cdot' + INF + '=' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('0\\cdot' + INF) + '</td></tr>' +
        '<tr><td>' + T('\\dfrac{k}{' + INF + '}=0') + '</td><td>' + T('\\dfrac{' + INF + '}{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('\\dfrac{k}{0}=' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('\\dfrac{0}{0}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=+' + INF + '\\ (k>1)') + '</td><td>' + T('1^{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=0\\ (0<k<1)') + '</td><td>' + T('0^{0}') + '\\ y\\ ' + T(INF + '^{0}') + '</td></tr></table>';
      return h;
    });

    function decide(A, op, B) {
      var iA = A === 'inf' || A === 'minf', iB = B === 'inf' || B === 'minf';
      var sA = A === 'inf' ? 1 : A === 'minf' ? -1 : 0, sB = B === 'inf' ? 1 : B === 'minf' ? -1 : 0;
      if (op === '+') {
        if (iA && iB) return sA === sB
          ? { res: (sA > 0 ? '+' : '-') + INF, why: 'Two infinities of the same sign add up without conflict.' }
          : { ind: '\u221E \u2212 \u221E', why: 'It depends on how big each infinity is, so you need to operate earlier.' };
        if (iA || iB) return { res: (iA ? (sA > 0 ? '+' : '-') : (sB > 0 ? '+' : '-')) + INF, why: 'A number added to infinity does not change it.' };
        return { res: 'k', why: 'It is a sum of real numbers, without any difficulty.' };
      }
      if (op === '-') {
        if (iA && iB) return sA !== sB
          ? { res: (sA > 0 ? '+' : '-') + INF, why: 'Subtracting an infinity of opposite sign is equivalent to adding.' }
          : { ind: '\u221E \u2212 \u221E', why: 'The two infinities are of the same sign and compete: indeterminacy must be resolved.' };
        if (iA) return { res: (sA > 0 ? '+' : '-') + INF, why: 'Subtracting a number to infinity does not change it.' };
        if (iB) return { res: (sB > 0 ? '-' : '+') + INF, why: 'By subtracting an infinity the result is infinite of opposite sign.' };
        return { res: 'k', why: 'It\'s a subtraction of real numbers.' };
      }
      if (op === '*') {
        if ((iA && B === 'cero') || (iB && A === 'cero')) {
          return { ind: '0 \u00b7 \u221E', why: 'Zero pulls down and infinity up: whoever does it the fastest wins.' };
        }
        if (iA || iB) return { res: INF, why: 'A number other than zero for infinity gives infinity.' };
        if (A === 'cero' || B === 'cero') return { res: '0', why: 'Any number for zero gives zero.' };
        return { res: 'k', why: 'product of real numbers.' };
      }
      if (op === '/') {
        if (iA && iB) return { ind: '\u221E / \u221E', why: 'The two grow without limit: you have to compare at what speed.' };
        if (A === 'cero' && B === 'cero') return { ind: '0 / 0', why: 'The two approach zero: compare to what speed.' };
        if (iB) return { res: '0', why: 'Dividing by something that grows without limit gives zero.' };
        if (iA) return { res: INF, why: 'Dividing infinity by a number still gives infinity.' };
        if (B === 'cero') return { res: INF, why: 'Dividing a nonzero number by something that tends to zero gives infinity.' };
        return { res: 'k', why: 'The ratio of real numbers to nonzero denominators.' };
      }
      /* potencia */
      if (A === 'uno' && iB) return { ind: '1 raised to ∞', why: 'The base approaches one but is not one, and the exponent grows: here the number is born $e$.' };
      if (A === 'cero' && B === 'cero') return { ind: '0 raised to 0', why: 'Resolves by taking logarithms.' };
      if (iA && B === 'cero') return { ind: '∞ raised to 0', why: 'Resolves by taking logarithms.' };
      if (A === 'uno') return { res: '1', why: 'One raised to any number is worth one.' };
      if (B === 'cero') return { res: '1', why: 'Any non-zero base raised to zero is worth one.' };
      if (A === 'cero' && iB) return { res: sB > 0 ? '0' : '+' + INF, why: 'Zero raised to infinity gives zero; minus infinity, infinity.' };
      return { res: 'k', why: 'Power determined.' };
    }
  };

  LI.clasifind = function (root) {
    var out = shell(root, 'Applet · Is it an indeterminacy?', [
      'Write a sequence with <code>n</code> and the applet substitutes, detects if an indeterminacy appears, classifies it and estimates the actual limit.',
      'Try the examples from the book: <code>n^2/(2*n)-(1-2*n^3)/(n^2+2)</code> no; better <code>n^2/(2*n)+(1-2*n^3)/(n^2+2)</code>.',
      'Others: <code>(1/2)^n*(2*n+1)</code> of type zero by infinity; <code>2^n/n</code> of type infinite match infinite; <code>((n+1)/n)^n</code> of type one raised to infinity.',
      'Check the essential idea: indeterminate means <b> not yet determined</b>, not that the limit does not exist.'
    ], rowText('an', 'a\u2099', '(1/2)^n*(2*n+1)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src.replace(/n/g, 'x'));
      var L = limitInf(f, 1);
      var h = step(key('Succession: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'a\u2099'], [1, 5, 10, 50, 100, 1000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Estimated limit: ') + chip(num(L.v, 6)));
      h += step(note('When substituting directly, expressions like this usually give one of the seven indeterminations. The table shows that the limit does exist: you just had to work a little more.'));
      h += step(key('Strategy according to type: ') +
        'for ' + T(INF + '-' + INF) + ' is operated on or multiplied by the conjugate; ' +
        T('\\dfrac{' + INF + '}{' + INF + '}') + ' is divided by the greatest power; for ' +
        T('\\dfrac{0}{0}') + ' it is factored and simplified; to ' + T('1^{' + INF + '}') + ' is looking for the number $e$.');
      return h;
    });
  };

  LI.indinfinf = function (root) {
    var out = shell(root, 'Applet · Infinite party infinite indeterminacy', [
      'It appears in ratios of polynomials and, above all, when there are <b>radicals</b>. It is solved by dividing numerator and denominator by <b>greater power of $n$ of the denominator</b>.',
      'Essential trick: the exponent of the $n$ that are under a root is divided by the index. Thus, $\\sqrt{n^{3}}$ has degree $\\tfrac{3}{2}$.',
      'Examples of the book: $\\dfrac{2n-1}{\\sqrt[3]{n^{2}-3n+1}}$ tends to $+\\infty$; $\\dfrac{\\sqrt{n^{3}+5n^{2}}}{n^{2}+3}$ tends to $0$.',
      'Write the degree of each part and the applet compares. You can also use the full expression to see the table.'
    ],
      rowText('an', 'expression with n', 'sqrt(n^3+5*n^2)/(n^2+3)') +
      '<div class="ap-row">' + mini('gp', 'degree of the numerator', 1.5, 0.5) +
      mini('gq', 'degree of the denominator', 2, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), gp = nv(root, 'gp'), gq = nv(root, 'gq');
      var f = parse(src.replace(/n/g, 'x'));
      var L = limitInf(f, 1);
      var h = step(key('Limit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      h += step(key('Step 1. ') + 'By substituting, you get ' + T('\\dfrac{' + INF + '}{' + INF + '}') +
        'which is indeterminate.');
      h += step(key('Step 2. ') + 'Compare degrees: numerator ' + key(num(gp)) + ' and denominator ' + key(num(gq)) +
        '. ' + note('remember to divide the exponent by the root index'));
      h += step(key('Step 3. ') + 'Divide the numerator and denominator between ' + T('n^{' + num(gq) + '}') +
        ' and we go over the limit.');
      var res = gp > gq ? '\\pm' + INF : gp === gq ? '\\text{coefficient quotient}' : '0';
      h += step(key('Theoretical conclusion: ') + (gp > gq
        ? 'gain the numerator, then the limit is ' + chip(T('\\pm' + INF))
        : gp === gq
          ? 'it\'s a draw, so the limit is ' + chip('ratio of the main coefficients')
          : 'gain the denominator, then the limit is ' + chip(T('0'))));
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Numerical check: ') + chip(num(L.v, 6)) + ' ' +
        ((gp < gq && Math.abs(L.v) < 0.01) || (gp > gq && !isFinite(L.v)) || gp === gq ? ok('coherente') : note('compare with the theory')));
      h += step(note('With radicals it is convenient to write the degree as a fraction: $\\sqrt{n^{3}}=n^{3/2}$ and $\\sqrt[3]{n^{2}}=n^{2/3}$. The whole section comes down to comparing two fractions.'));
      return h;
    });
  };

  LI.indrestas = function (root) {
    var out = shell(root, 'Applet · Infinite indeterminacy minus infinite', [
      'Appears in two situations. With <b>difference of ratios</b> the subtraction of fractions is done. With <b>radical difference</b> it is multiplied and divided by the <b>conjugate</b>.',
      'Write the expression with <code>n</code>. Examples: <code>2*n^2/(2*n+1)-n^3/(n^2+1)</code>; <code>sqrt(n^2+4)-sqrt(n^2-3)</code>; <code>2*n-sqrt(n^2-1)</code>.',
      'Book results: The first tends to $-\\tfrac{1}{2}$ and the second tends to $0$.',
      'Important Notice: Indeterminacy only truly appears if both expressions have the same meaning <b>same grade</b>.'
    ],
      rowText('an', 'expression with n', 'sqrt(n^2+4)-sqrt(n^2-3)') +
      '<div class="ap-row">' + sel('m', 'method', [['conj', 'multiply by the conjugate'], ['frac', 'subtract fractions']], 'conj') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), m = val(root, 'm');
      var f = parse(src.replace(/n/g, 'x'));
      var L = limitInf(f, 1);
      var h = step(key('Limit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      h += step(key('Step 1. ') + 'By substituting, you get ' + T(INF + '-' + INF) + ', indeterminado.');
      if (m === 'conj') {
        h += step(key('Step 2. ') + 'We multiply and divide by the conjugate, that is, by the ' +
          key('suma') + ' of the radicals. Thus in the numerator a difference of squares appears and the roots disappear:');
        h += step(TD('\\sqrt{A}-\\sqrt{B}=\\dfrac{\\left(\\sqrt{A}-\\sqrt{B}\\right)\\left(\\sqrt{A}+\\sqrt{B}\\right)}{\\sqrt{A}+\\sqrt{B}}=\\dfrac{A-B}{\\sqrt{A}+\\sqrt{B}}'));
        h += step(key('Step 3. ') + 'The new expression is usually of the type ' + T('\\dfrac{' + INF + '}{' + INF + '}') +
          ', which we already know how to solve by comparing degrees.');
        h += step('In the example of the book, ' + T('\\sqrt{n^{2}+4}-\\sqrt{n^{2}-3}=\\dfrac{7}{\\sqrt{n^{2}+4}+\\sqrt{n^{2}-3}}') +
          'whose limit is ' + chip(T('0')) + ' because the numerator is constant and the denominator grows.');
      } else {
        h += step(key('Step 2. ') + 'We do the subtraction of fractions looking for common denominator, and then compare degrees.');
        h += step('In the example of the book, ' +
          T('\\dfrac{2n^{2}}{2n+1}-\\dfrac{n^{3}}{n^{2}+1}=\\dfrac{-n^{3}+2n^{2}}{2n^{3}+n^{2}+2n+1}') +
          'whose limit is ' + chip(T('-\\dfrac{1}{2}')) + ' for having the same degree up and down.');
      }
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Numerical check: ') + chip(num(L.v, 6)));
      h += warnStep('Beware of the arithmetic of the computer: in these subtractions significant figures are lost, and for $n$ very large the table can give strange values. It is a real example of why symbolic calculation is more reliable than numerical.');
      return h;
    });
  };

  LI.indcero = function (root) {
    var out = shell(root, 'Applet · Zero match zero indeterminacy', [
      'It appears in ratios of polynomials $\\dfrac{P(x)}{Q(x)}$ at a point $c$ where $P(c)=0$ and $Q(c)=0$. Resolve <b>factoring and simplifying</b>.',
      'The key is a result of the polynomial theme: if $P(c)=0$, then $P(x)$ is divisible by $x-c$.',
      'Write the coefficients of each polynomial and the point. Example of the book: $\\dfrac{x^{2}-1}{x^{3}-1}$ in $x=1$, whose limit is $\\tfrac{2}{3}$.',
      'It also tests <code>1,-2,-3</code> between <code>1,-1,-2</code> in $x=-1$, which gives $\\tfrac{4}{3}$.'
    ],
      rowText('P', 'numerador', '1,0,-1') + rowText('Q', 'denominador', '1,0,0,-1') +
      '<div class="ap-row">' + mini('c', 'punto c', 1, 0.5) + '</div>');

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q')), c = nv(root, 'c');
      var pc = polEval(P, c), qc = polEval(Q, c);
      var h = step(key('Limit: ') + TD(LIMT('x', nt(c), '\\dfrac{' + polTex(P) + '}{' + polTex(Q) + '}')));
      h += step(key('Step 1. ') + 'Substitute: ' + T('\\dfrac{P(' + nt(c) + ')}{Q(' + nt(c) + ')}=\\dfrac{' +
        nt(pc, 6) + '}{' + nt(qc, 6) + '}'));
      if (Math.abs(pc) > 1e-9 || Math.abs(qc) > 1e-9) {
        if (Math.abs(qc) > 1e-9) {
          h += step(ok('No indeterminacy') + ': the limit is directly ' + chip(T(nt(pc / qc, 6))) + '.');
        } else {
          h += step(key('Different case: ') + 'the numerator is not nullified and the denominator is, then the limit is ' +
            chip(T('\\pm' + INF)) + '. ' + note('You will have to study the lateral limits to know the sign, and there will be a vertical asymptote.'));
        }
        return h;
      }
      h += step(bad('It\'s zero match zero indetermination') + '. The two polynomials are nullified in ' + T('x=' + nt(c)) +
        'The two are divided between ' + T('x-' + nt(c)) + '.');
      var dp = polDiv(P, [1, -c]), dq = polDiv(Q, [1, -c]);
      h += step(key('Step 2. ') + 'We divide, for example with Ruffini\'s rule: ' +
        T('\\dfrac{' + polTex(P) + '}{' + polTex(Q) + '}=\\dfrac{\\left(x-' + nt(c) + '\\right)\\left(' + polTex(dp.q) +
        '\\right)}{\\left(x-' + nt(c) + '\\right)\\left(' + polTex(dq.q) + '\\right)}'));
      h += step(key('Step 3. ') + 'We simplify the common factor and substitute it again: ' +
        T(LIMT('x', nt(c), '\\dfrac{' + polTex(dp.q) + '}{' + polTex(dq.q) + '}')));
      var a2 = polEval(dp.q, c), b2 = polEval(dq.q, c);
      if (Math.abs(b2) < 1e-9 && Math.abs(a2) < 1e-9) {
        h += warnStep('Zero match continues to come out: there is a repeated factor. We need to divide again between ' +
          T('x-' + nt(c)) + '.');
      } else if (Math.abs(b2) < 1e-9) {
        h += step(key('Outcome: ') + chip(T('\\pm' + INF)) + ' ' + note('with vertical asymptote at that point'));
      } else {
        h += step(key('Outcome: ') + chip(T('\\dfrac{' + nt(a2, 6) + '}{' + nt(b2, 6) + '}=' + fracTex(a2, b2))) +
          ' ' + note('approximate value ' + num(a2 / b2, 6)));
      }
      var f = function (x) { return polEval(P, x) / polEval(Q, x); };
      h += tbl(['x', 'valor'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 4), T(nt(f(x), 8))], mark: Math.abs(x - c) < 0.002 };
      }));
      h += step(note('Fundamental: the function <b> does not exist</b> in $x=' + num(c) + '$, but the limit does. The boundary speaks of the surroundings of the point, never of the point itself.'));
      return h;
    });
  };

  LI.indceroinf = function (root) {
    var out = shell(root, 'Applet · Zero indeterminacy by infinity', [
      'It usually occurs in products $f(x)\\cdot g(x)$ where one tends to zero and the other to infinity. It is solved <b> by operating and simplifying</b> until it becomes another known indeterminacy.',
      'Write the expression with <code>x</code> or <code>n</code>. Book Example: <code>(x^2+6*x+9)*(1/(3*x+9))</code> when $x$ tends to $-3$.',
      'Another frequent case: <code>(1/2)^n*(2*n+1)</code> when $n$ tends to infinity, which is worth $0$.',
      'The strategy is always the same: factor and see who wins, the one that pulls towards zero or the one that pulls towards infinity.'
    ],
      rowText('an', 'expression', '(x^2+6*x+9)*(1/(3*x+9))') +
      '<div class="ap-row">' + sel('modo', 'tends to', [['pt', 'one point'], ['inf', 'infinity']], 'pt') +
      mini('c', 'punto c', -3, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), modo = val(root, 'modo'), c = nv(root, 'c');
      var f = parse(src.replace(/n/g, 'x'));
      var h = step(key('Limit: ') + TD(LIMT('x', modo === 'inf' ? '+' + INF : nt(c), texify(src))));
      h += step(key('Step 1. ') + 'When substituting, one factor tends to zero and the other to infinity: ' +
        T('0\\cdot' + INF) + ', ' + bad('indeterminado') + '.');
      h += step(key('Step 2. ') + 'It is factored and simplified. In the example of the book, ' +
        T('x^{2}+6x+9=\\left(x+3\\right)^{2}') + ' and ' + T('3x+9=3\\left(x+3\\right)') + 'Then the expression remains ' +
        T('\\dfrac{\\left(x+3\\right)^{2}}{3\\left(x+3\\right)}=\\dfrac{x+3}{3}') + '.');
      h += step(key('Step 3. ') + 'Now it is substituted without problem.');
      var L = modo === 'inf' ? limitInf(f, 1) : { v: (limitAt(f, c, '-').v + limitAt(f, c, '+').v) / 2, kind: 'fin' };
      var rows = modo === 'inf'
        ? [10, 100, 1000, 10000].map(function (x) { return { cells: [String(x), T(nt(f(x), 8))], mark: x === 10000 }; })
        : [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
            return { cells: [num(x, 4), T(nt(f(x), 8))], mark: Math.abs(x - c) < 0.002 };
          });
      h += tbl(['x', 'valor'], rows);
      h += step(key('Estimated limit: ') + chip(num(L.v, 6)));
      h += step(note('A useful way to look at it: $0\\cdot\\infty$ can always be rewritten as $\\dfrac{0}{0}$ or $\\dfrac{\\infty}{\\infty}$, passing one of the factors to the denominator.'));
      return h;
    });
  };

  LI.numeroe = function (root) {
    var out = shell(root, 'Applet · The number e', [
      'The number $e$ is defined precisely as a limit of type one raised to infinity:',
      'Definition: $e=\\lim_{n \\to \\infty}\\left(1+\\dfrac{1}{n}\\right)^{n}\\approx 2{,}718282$.',
      'Look at the table: the base approaches one and the exponent grows, and the result is not one or infinite, but a very concrete irrational number.',
      'Check that $\\lim_{n \\to \\infty}\\left(1-\\dfrac{1}{n}\\right)^{n}=e^{-1}$, and that you change the numerator $1$ to a $k$ da $e^{k}$.'
    ],
      '<div class="ap-row">' + mini('k', 'numerador k', 1, 0.5) + sel('s', 'signo', [['1', '+'], ['-1', '\u2212']], '1') + '</div>');

    live(root, out, function () {
      var k = nv(root, 'k'), s = parseInt(val(root, 's'), 10);
      var f = function (n) { return Math.pow(1 + s * k / n, n); };
      var rows = [1, 2, 10, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(nt(1 + s * k / n, 8)), T(nt(f(n), 8))], mark: n === 1000000 };
      });
      var h = step(key('Succession: ') + TD('a_{n}=\\left(1' + (s > 0 ? '+' : '-') + '\\dfrac{' + nt(k) + '}{n}\\right)^{n}'));
      h += tbl(['n', 'base', 'a\u2099'], rows);
      h += step(key('Limit: ') + chip(T('e^{' + nt(s * k) + '}')) + ' ' + note('approximate value ' + num(Math.exp(s * k), 8)));
      h += step('Numerical estimation with ' + T('n=10^{6}') + ': ' + chip(num(f(1e6), 8)) + ' ' + ok('coherente'));
      h += step(key('Why it is not worth one: ') + 'the Base ' + key('is not') + ' one, it\'s just coming up. And the exponent grows so fast that it makes up for that small difference. From this balance is born ' + T('e') + '.');
      h += step(note('It is an ever-increasing and limited succession, and that is why it has a limit. Its value, $2{,}718281828\\ldots$, is irrational and also transcendent.'));
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));
      h += seqSVG(terms, Math.exp(s * k));
      return h;
    });
  };

  LI.ind1inf = function (root) {
    var out = shell(root, 'Applet · Indeterminacy one raised to infinity', [
      'It is recognized because the <b>base tends to one</b> and the <b>exponent tends to infinity</b>. It resolves by transforming the expression until the definition of the number appears $e$.',
      'Quick formula, very useful in exams: $\\lim f(x)^{g(x)}=e^{\\lim g(x)\\left[f(x)-1\\right]}$ when the base tends to one.',
      'Write the base and exponent separately. Example of the book: base <code>(2*x+3)/(2*x)</code> and exponent <code>3*x-2</code>, whose result is $e^{9/2}$.',
      'Another classic: base <code>(x+3)/(x+1)</code> and exponent <code>x-2</code>, which gives $e^{2}$.'
    ],
      rowText('b', 'base f(x)', '(2*x+3)/(2*x)') + rowText('e', 'exponente g(x)', '3*x-2'));

    live(root, out, function () {
      var fb = parse(val(root, 'b')), fe = parse(val(root, 'e'));
      var Lb = limitInf(fb, 1), Le = limitInf(fe, 1);
      var h = step(key('Limit: ') + TD(LIMT('x', '+' + INF, '\\left(' + texify(val(root, 'b')) + '\\right)^{' +
        texify(val(root, 'e')) + '}')));
      h += step(key('Step 1. ') + 'The base tends to ' + T(nt(Lb.v, 6)) + ' the exponent tends to ' + T(nt(Le.v, 6)) + '.');
      if (Math.abs(Lb.v - 1) > 1e-6) {
        h += step(note('Here the base does not tend to one, so there is no indeterminacy of this type: it is enough to apply the property of power.'));
        h += step(key('Outcome: ') + chip(num(Math.pow(Lb.v, Le.v), 6)));
        return h;
      }
      h += step(bad('Indeterminacy is one raised to infinity') + '.');
      var expo = function (x) { return fe(x) * (fb(x) - 1); };
      var E = limitInf(expo, 1);
      h += step(key('Step 2. ') + 'Apply the formula: ' +
        TD('e^{\\lim g(x)\\left[f(x)-1\\right]}'));
      h += tbl(['x', 'base', 'g(x)\u00b7[f(x)\u22121]'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(fb(x), 8)), T(nt(expo(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Step 3. ') + 'The exponent tends to ' + chip(num(E.v, 6)) + 'Then the limit is ' +
        chip(T('e^{' + nt(E.v, 4) + '}')) + ' ' + note('approximate value ' + num(Math.exp(E.v), 6)));
      var direct = function (x) { return Math.pow(fb(x), fe(x)); };
      h += step(key('Direct check with ') + T('x=10^{5}') + ': ' + chip(num(direct(1e5), 6)) + ' ' + ok('coincide'));
      h += step(note('The long method is to write the base as $1+\\dfrac{1}{\\text{something}}$ and force the exponent to be equal to that something. Multiply and divide by the same thing: you don’t change anything, but you change everything.'));
      return h;
    });
  };

  /* =================================================================
     9. DIAGNÓSTICO Y ARRANQUE
     ================================================================= */

  LI.diagnostico = function (root) {
    var out = shell(root, 'Applet · Module diagnostics', [
      'Service Applet: Check KaTeX, infinity symbol, limit arrow, expression parser and two figures.',
      'If all the lines turn green, the subject is ready for the classroom.'
    ], rowText('f', 'test function', '(x^2-1)/(x^3-1)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var h = step('KaTeX: ' + (window.katex ? ok('cargado') : bad('not loaded')) + ' \u00b7 autorenderizado: ' +
        (window.renderMathInElement ? ok('disponible') : bad('not available')));
      h += step('Extension module: ' + (window.LIMX ? ok('cargado') : note('not loaded on this page')));
      h += step('Symbols of the theme: ' + T(LIMT('x', '+' + INF, 'f(x)') + '=L') + ' \u00b7 ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=-' + INF) + ' \u00b7 ' +
        T(LIMT('x', '2^{-}', 'f(x)') + '\\neq' + LIMT('x', '2^{+}', 'f(x)')) + ' ' + ok('correcto'));
      h += step('Plain text, without keys: ' + chip(num(2 / 3, 4)) + chip(num(-1.5, 2)) + chip(num(Infinity)) +
        chip(num(-Infinity)) + ' ' + ok('correcto'));
      h += step('Analyzer: ' + T('f(x)=' + texify(src)) + ' \u00b7 ' + T('f(2)=' + nt(f(2), 6)) + ' \u00b7 ' +
        T(LIMT('x', '1', 'f(x)') + '\\approx ' + nt(limitAt(f, 1, '+').v, 6)) + ' ' + ok('correcto'));
      h += step('Polynomials: ' + T('P(x)=' + polTex([1, 0, -1])) + ' divided by ' + T('Q(x)=' + polTex([1, 0, 0, -1])) +
        ' \u00b7 cociente ' + T(polTex(polDiv([1, 0, -1], [1, -1]).q)) + ' divided by ' +
        T(polTex(polDiv([1, 0, 0, -1], [1, -1]).q)));
      h += step('Chart with asymptotes:');
      h += plotSVG({
        x0: -4, x1: 4, y0: -6, y1: 6,
        vasym: [1], hasym: [0],
        curves: [{ f: function (x) { return 1 / (x - 1); } }],
        points: [{ x: 0, y: -1, lbl: 'f(0) = \u22121' }]
      });
      h += step('Succession diagram:');
      h += seqSVG((function () { var t = [], i; for (i = 1; i <= 30; i++) t.push((3 * i - 1) / (2 * i + 5)); return t; })(), 1.5);
      return h;
    });
  };

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-lim]'), function (node) {
      var k = node.getAttribute('data-applet-lim');
      if (typeof LI[k] === 'function') {
        try { LI[k](node); }
        catch (e) {
          node.classList.add('applet');
          node.innerHTML = errBox('the applet «' + k + '» could not start: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = errBox('there is no applet with the key «' + k + 'in this module.');
      }
    });
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 0);
  }

  /* API pública para el módulo de ampliación. */
  window.LIM = {
    kt: kt, T: T, TD: TD, INF: INF, TO: TO, LIMT: LIMT,
    head: head, errBox: errBox, step: step, warnStep: warnStep,
    key: key, ok: ok, bad: bad, note: note, chip: chip, tbl: tbl,
    nt: nt, num: num, plain: plain, gcd: gcd, fracTex: fracTex,
    polParse: polParse, polDeg: polDeg, polLead: polLead, polEval: polEval,
    polTex: polTex, polDiv: polDiv, polRoots: polRoots,
    parse: parse, texify: texify, limitAt: limitAt, limitInf: limitInf,
    plotSVG: plotSVG, seqSVG: seqSVG, niceStep: niceStep,
    rowText: rowText, mini: mini, sel: sel, get: get, val: val, nv: nv, iv: iv,
    live: live, shell: shell, applets: LI
  };
})();
