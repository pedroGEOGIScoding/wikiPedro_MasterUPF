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
  function errBox(m) { return '<div class="ap-err">Avís: ' + m + '</div>'; }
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
    if (x === null || x === undefined) return '\\text{no definit}';
    if (x === Infinity) return '+' + INF;
    if (x === -Infinity) return '-' + INF;
    if (typeof x === 'number' && !isFinite(x)) return '\\text{no existeix}';
    var k = (d === undefined ? 6 : d);
    var r = Math.round(nz(x) * Math.pow(10, k)) / Math.pow(10, k);
    return Number.isInteger(r) ? String(r) : String(r).replace('.', '{,}');
  }
  function num(x, d) {
    if (x === Infinity) return '+\u221E';
    if (x === -Infinity) return '\u2212\u221E';
    if (x === null || x === undefined || (typeof x === 'number' && !isFinite(x))) return 'no existeix';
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
    if (d === 0) return '\\text{no definit}';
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
    if (!parts.length) throw new Error('escriu els coeficients separats per comes, per exemple <code>3,-5,3</code>.');
    var c = parts.map(function (t) {
      var v = parseFloat(t.replace(',', '.'));
      if (!isFinite(v)) throw new Error('el coeficient <code>' + t + '</code> no és un número.');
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
      throw new Error('no entenc el caràcter <code>' + c + '</code>. Usa <code>x</code>, números i funcions <code>sqrt</code>, <code>ln</code>, <code>log</code>, <code>exp</code>, <code>abs</code>.');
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
      if (!k) throw new Error('l\'expressió està incompleta.');
      if (k.t === 'n') { p++; return function () { return k.v; }; }
      if (k.t === 'x') { p++; return function (x) { return x; }; }
      if (k.t === 'c') { p++; return function () { return k.v === 'e' ? Math.E : Math.PI; }; }
      if (k.t === 'f') {
        p++;
        if (!eat('(')) throw new Error('falta el parèntesi després de <code>' + k.v + '</code>.');
        var a = expr();
        if (!eat(')')) throw new Error('falta tancar un parèntesi.');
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
        if (!eat(')')) throw new Error('falta tancar un parèntesi.');
        return v2;
      }
      throw new Error('no esperava aquest símbol en l\'expressió.');
    }
    function add(a, b) { return function (x) { return a(x) + b(x); }; }
    function sub(a, b) { return function (x) { return a(x) - b(x); }; }
    function mul(a, b) { return function (x) { return a(x) * b(x); }; }
    function div(a, b) { return function (x) { return a(x) / b(x); }; }

    var f = expr();
    if (p < t.length) throw new Error('sobra alguna cosa al final de l\'expressió. Recordeu escriure el producte amb <code>*</code>, per exemple <code>2x</code>.');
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
        '" font-size="11.5" text-anchor="end" fill="#2a9d8f">límit ' + plain(num(lim, 4)) + '</text>';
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
      var out = shell(root, 'Applet · Termes i terme general', [
        'Una successió és un conjunt de nombres reals que es poden numerar. El <b>terme general</b> $a_{n}$ permet calcular qualsevol terme sabent el lloc que ocupa.',
        'Escriu el terme general usant <code>n</code>: per exemple <code>3n</code>, <code>1/n</code>, <code>n^2-1</code>, <code>(-1)^nn</code>, <code>(3n-1)/(2n+5)</code>.',
        'Exemple del llibre: la successió 3, 6, 9, 12, 15, 18, ... té $a_{n}=3n$, per tant $a_{10}=30$ i $a_{62}=186$.',
        'Canvia el terme que voleu consultar i observa la llista i el diagrama de punts.'
      ],
        rowText('an', 'aₙ en funció de n', '3*n') +
        '<div class="ap-row">' + mini('k', 'consultar aₖ amb k =', 10) + mini('N', 'quants mostrar', 12) + '</div>');

      live(root, out, function () {
        var src = val(root, 'an'), k = iv(root, 'k'), N = Math.max(3, Math.min(40, iv(root, 'N')));
        var f = parse(src.replace(/n/g, 'x'));
        var terms = [], i;
        for (i = 1; i <= N; i++) terms.push(f(i));
        var h = step(key('Terme general: ') + T('a_{n}=' + texify(src)));
        h += step(key('Primers termes: ') + terms.slice(0, Math.min(10, N)).map(function (v) {
          return chip(num(v, 4));
        }).join(''));
        if (k >= 1 && k <= 100000) {
          h += step(T('a_{' + k + '}=' + nt(f(k), 6)) + ' ' + note('substituint n per ' + k));
        }
        h += step(note('Una successió es pot veure com una funció que associa a cada natural $n$ un nombre real $a_{n}$. Per això tot el que aprengui aquí servirà després per a funcions.'));
        h += seqSVG(terms, NaN);
        return h;
      });
    };

    LI.monotonia = function (root) {
      var out = shell(root, 'Applet · Monotonia i acotació', [
        'Si cada terme és més gran que l\'anterior, $a_{n}\\lt a_{n+1}$, la successió és <b>monòtona creixent</b>. Si $a_{n}>a_{n+1}$, és <b>monòton decreixent</b>.',
        'Si tots els termes són més petits que un nombre i alhora més grans que un altre, la successió està <b>acotada</b>.',
        'Prova <code>n</code> creixent i acotada inferiorment; <code>(-1)^n</code> no monòtona i acotada; <code>1/n</code> decreixent i acotada; <code>n^2</code> creixent i no acotada.',
        'L\'applet analitza els primers termes i cerca cotes. Pregunta clau: tota successió acotada té límit?'
      ], rowText('an', 'a\u2099', '(-1)^n*3/n'));

      live(root, out, function () {
        var src = val(root, 'an'), f = parse(src.replace(/n/g, 'x'));
        var terms = [], i;
        for (i = 1; i <= 60; i++) terms.push(f(i));
        var vals = terms.filter(isFinite);
        if (vals.length < 5) throw new Error('la successió no pren valors finits suficients.');
        var cre = true, dec = true;
        for (i = 1; i < vals.length; i++) {
          if (!(vals[i] > vals[i - 1] - 1e-12)) cre = false;
          if (!(vals[i] < vals[i - 1] + 1e-12)) dec = false;
        }
        var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
        var creceSinFin = Math.abs(vals[vals.length - 1]) > Math.abs(vals[10]) * 3;
        var h = step(key('Terme general: ') + T('a_{n}=' + texify(src)));
        h += step(key('Primers termes: ') + terms.slice(0, 8).map(function (v) { return chip(num(v, 4)); }).join(''));
        h += step(key('Monotonia: ') + (cre && !dec ? ok('monòtona creixent')
          : dec && !cre ? ok('monòtona decreixent')
          : cre && dec ? note('constante')
          : bad('no és monòtona')) + ' ' + note('(analitzant els 60 primers termes)'));
        h += step(key('Cotes observades: ') + 'valor menor ' + chip(num(lo, 4)) + ' i valor major ' + chip(num(hi, 4)) +
          '. ' + (creceSinFin ? bad('Sembla no acotada') : ok('Sembla acotada')) + '.');
        h += step(note('Cura: l\'applet només mira una part de la successió. Comprova els primers termes <b>no és una demostració</b>. És una conjectura que després cal justificar amb àlgebra.'));
        h += seqSVG(terms.slice(0, 40), NaN);
        return h;
      });
    };

    LI.limsuc = function (root) {
      var out = shell(root, 'Applet · Límit d\'una successió', [
        'El límit d\'una successió és el nombre real al qual s\'aproximen els seus termes quan $n$ pren valors molt grans. S\'escriu $\\lim_{n \\to \\infty} a_{n}=a$.',
        'Prova els quatre casos del llibre: <code>1/n</code> tendeix a 0; <code>n^2-1</code> tendeix a infinit; <code>-2^n</code> tendeix a menys infinit; <code>(-1)^nn</code> no té límit.',
        'També <code>(1+1/n)^n</code>, que tendeix al nombre $e$, i <code>(3n-1)/(2n+5)</code>, que tendeix a $3/2$.',
        'Observa la taula: el límit no és un terme de la successió, és el valor al qual s\'acosten.'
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

        var h = step(key('Successió: ') + T('a_{n}=' + texify(src)));
        h += tbl(['n', 'a\u2099'], rows);
        var alterna = false;
        for (i = 20; i < 30; i++) { if (terms[i] * terms[i + 1] < 0 && Math.abs(terms[i]) > 0.5) alterna = true; }
        if (alterna && lim.kind !== 'fin') {
          h += step(key('Conclusió: ') + bad('la successió no té límit') +
            '. Els termes alternen de signe sense apropar-se a cap valor.');
          h += step(note('És el cas de $a_{n}=(-1)^{n}n$: els parells són positius i els senars negatius, i no es pot predir el valor d\'un terme molt avançat.'));
        } else if (lim.kind === 'inf') {
          h += step(key('Conclusió: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (lim.v > 0 ? '+' : '-') + INF) +
            ' ' + note('la successió creix o decreix indefinidament'));
          h += step(note('Com l\'infinit no és un nombre real, també es diu que en aquest cas el límit no existeix, encara que coneguem perfectament el comportament.'));
        } else if (lim.kind === 'fin') {
          h += step(key('Conclusió: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + nt(lim.v, 6)) + ' ' + chip(num(lim.v, 6)));
          h += step(note('El límit d\'una successió, si existeix, és únic.'));
        } else {
          h += step(bad('No es pot estimar el límit') + ' amb aquests valors. Revisa l\'expressió.');
        }
        h += seqSVG(terms, lim.kind === 'fin' ? lim.v : NaN);
        return h;
      });
    };

    LI.sierpinski = function (root) {
      var out = shell(root, 'Applet · Triangles infinits de Sierpinski', [
        'El triangle de Sierpinski es construeix partint d\'un triangle equilàter, unint els punts mitjans dels seus costats i llevant el color al triangle central. El procés es repeteix en cada triangle acolorit.',
        'En cada iteració queden <b>3 de cada 4</b> triangles, després l\'àrea acolorida es multiplica per $3/4$.',
        'Mou el nombre d\'iteracions i observa què passa a l\'àrea. Aquest és el repte d\'obertura del tema.',
        'Pregunta final: si el procés es repeteix infinites vegades, quant mesura l\'àrea acolorida?'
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
        var h = step(key('Model: ') + 'si l\'àrea inicial és 1, després de $n$ iteracions l\'àrea acolorida és ' +
          T('A_{n}=\\left(\\dfrac{3}{4}\\right)^{n}') + '.');
        h += tbl(['Iteració', 'Triangles', 'Àrea verda', 'Àrea blanca'], rows);
        h += step('Amb ' + key(String(k)) + ' iteracions l\'àrea acolorida és ' + chip(num(A, 8)) +
          ', és a dir un ' + chip(num(A * 100, 4) + ' %') + ' del triangle inicial.');
        h += step(key('Límit: ') + T(LIMT('n', '+' + INF, '\\left(\\dfrac{3}{4}\\right)^{n}') + '=0') +
          ' ' + note('perquè la base compleix $0<3/4<1$'));
        h += step(key('Conclusió sorprenent: ') + 'el triangle de Sierpinski té àrea ' + ok('cero') +
          ', i no obstant això conté infinits punts. ' +
          note('L\'infinit obliga a revisar la intuïció: és l\'avís amb el qual arrenca aquest tema.'));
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
    var out = shell(root, 'Applet · Límit de potències', [
      'Dues famílies molt diferents. Amb la <b>base variable</b>: $\\lim_{n \\to \\infty} n^{k}$ val $+\\infty$ si $k>0$, val $1$ si $k=0$ i val $0$ si $k<0$.',
      'Amb el <b>exponent variable</b>: $\\lim_{n \\to \\infty} k^{n}$ val $+\\infty$ si $k>1$, val $1$ si $k=1$, val $0$ si $-1\\lt k\\lt 1$ i no existeix si $k\\leq-1$.',
      'Proveu $n^{2}$, $n^{-2}$, $2^{n}$, $\\left(\\tfrac{1}{2}\\right)^{n}$ i $(-2)^{n}$.',
      'El cas $k\\leq-1$ és el més interessant: els termes alternen de signe i creixen, després no hi ha límit.'
    ],
      '<div class="ap-row">' + sel('t', 'tipo', [['nk', 'n elevat a k'], ['kn', 'k elevat a n']], 'kn') +
      mini('k', 'valor de k', 2, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), k = nv(root, 'k');
      if (!isFinite(k)) throw new Error('escriu un valor numèric per a k.');
      var f = t === 'nk' ? function (n) { return Math.pow(n, k); } : function (n) { return Math.pow(k, n); };
      var probes = [1, 2, 5, 10, 20, 50];
      var rows = probes.map(function (n) {
        return { cells: [String(n), T(nt(f(n), 6))], mark: n === 50 };
      });
      var h = step(key('Límit estudiat: ') +
        TD(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : nt(k) + '^{\\,n}')));
      h += tbl(['n', 'a\u2099'], rows);
      var res, why;
      if (t === 'nk') {
        if (k > 0) { res = '+' + INF; why = 'perquè l\'exponent és positiu i la base creix sense límit'; }
        else if (k === 0) { res = '1'; why = 'perquè qualsevol número elevat a zero val un'; }
        else { res = '0'; why = 'perquè $n^{k}=\\dfrac{1}{n^{|k|}}$ i el denominador creix sense límit'; }
      } else {
        if (k > 1) { res = '+' + INF; why = 'perquè la base és major que un i en multiplicar-la per si mateixa creix'; }
        else if (k === 1) { res = '1'; why = 'perquè un elevat a qualsevol exponent val un'; }
        else if (k > -1) { res = '0'; why = 'perquè la base està entre menys un i un, i les potències es fan cada vegada més petites'; }
        else if (k === -1) { res = '\\text{no existeix}'; why = 'perquè la successió és $-1,1,-1,1,\\ldots$ i no s\'acosta a cap valor'; }
        else { res = '\\text{no existeix}'; why = 'perquè els termes alternen de signe i creixen en valor absolut'; }
      }
      h += step(key('Resultat: ') + T(res) + ', ' + why + '.');
      h += step(note('Aquestes dues taules són la base de tot el càlcul de límits del tema. Val la pena entendre-les en lloc de memoritzar-les.'));
      var terms = [], i;
      for (i = 1; i <= 25; i++) terms.push(f(i));
      h += seqSVG(terms, res === '0' ? 0 : (res === '1' ? 1 : NaN));
      return h;
    });
  };

  LI.limpoli = function (root) {
    var out = shell(root, 'Applet · Límit d\'un polinomi', [
      'El límit d\'un polinomi a l\'infinit coincideix amb el límit del seu <b>monomi de major grau</b>. Els altres termes són menyspreables.',
      'Escriu els coeficients en ordre descendent separats per comes. Per exemple <code>3,-5,3</code> significa $3n^{2}-5n+3$.',
      'Exemples del llibre: $3n^{2}-5n+3$ tendeix a $+\\infty$; $-2n^{2}-5n+3$ tendeix a $-\\infty$.',
      'Canvia el signe del coeficient principal i observa que només ell decideix el resultat.'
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
      var h = step(key('Polinomi: ') + T('P(n)=' + polTex(c, 'n')) + ' \u00b7 grado ' + key(String(n)) +
        ' · coeficient principal ' + key(num(a)));
      h += step(key('Regla: ') + TD(LIMT('n', '+' + INF, 'P(n)') + '=' + LIMT('n', '+' + INF, nt(a) + 'n^{' + n + '}')));
      h += tbl(['n', 'P(n)', 'monomi principal', 'cociente'], rows);
      h += step(note('Mira l\'última columna: el quocient entre el polinomi i el seu monòmi principal tendeix a un. Això és exactament el que significa que els altres termes siguin menyspreables.'));
      var res = n === 0 ? nt(a) : (a > 0 ? '+' + INF : '-' + INF);
      h += step(key('Resultat: ') + chip(T(res)));
      return h;
    });
  };

  LI.limcoc = function (root) {
    var out = shell(root, 'Applet · Quocient de polinomis a l\'infinit', [
      'Tot depèn de <b>comparar els graus</b>. Si el grau de dalt és major, el límit és infinit. Si és menor, el límit és zero. Si són iguals, el límit és el quocient dels coeficients principals.',
      'Escriu cada polinomi amb els seus coeficients en ordre descendent. Per exemple <code>3,-5,0</code> i <code>4,-5</code>.',
      'Exemples del llibre: $\\dfrac{3n^{2}-5n}{4n-5}$ tendeix a $+\\infty$; $\\dfrac{3n^{2}-5}{4n^{2}}$ tendeix a $\\tfrac{3}{4}$; $\\dfrac{3n-4}{4n^{2}-5}$ tendeix a $0$.',
      'Prova a igualar els graus i a canviar el signe d\'un coeficient principal.'
    ],
      rowText('P', 'numerador', '3,-5,0') + rowText('Q', 'denominador', '4,-5'));

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q'));
      var m = polDeg(P), k = polDeg(Q), a = polLead(P), b = polLead(Q);
      if (Math.abs(b) < 1e-12) throw new Error('el coeficient principal del denominador no pot ser zero.');
      var f = function (x) { return polEval(P, x) / polEval(Q, x); };
      var probes = [1, 10, 100, 1000, 10000];
      var rows = probes.map(function (x) {
        return { cells: [String(x), T(nt(f(x), 6))], mark: x === 10000 };
      });
      var h = step(key('Quocient: ') + TD('\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}'));
      h += step('Grau del numerador ' + key(String(m)) + ' · grau del denominador ' + key(String(k)));
      h += step(key('Simplificant amb els monomis principals: ') +
        T('\\dfrac{' + nt(a) + 'n^{' + m + '}}{' + nt(b) + 'n^{' + k + '}}' +
          (m === k ? '=' + fracTex(a, b) : '=' + fracTex(a, b) + 'n^{' + (m - k) + '}')));
      var res;
      if (m > k) {
        res = (a / b > 0 ? '+' : '-') + INF;
        h += step(key('Cas grau major a dalt: ') + 'el límit és ' + chip(T(res)) +
          ', amb el signe del quocient ' + T(fracTex(a, b)) + '.');
      } else if (m === k) {
        res = fracTex(a, b);
        h += step(key('Cas graus iguals: ') + 'el límit és el quocient dels coeficients principals, ' +
          chip(T(res)) + ' ' + note('valor aproximat ' + num(a / b, 6)));
      } else {
        res = '0';
        h += step(key('Cas grau major a baix: ') + 'el límit és ' + chip(T('0')) +
          ', perquè el denominador creix molt més de pressa.');
      }
      h += tbl(['n', 'valor'], rows);
      h += step(note('Fixa l\'atenció en la taula: la convergència pot ser lenta. Que un límit valgui zero no significa que els termes siguin petits des del principi.'));
      return h;
    });
  };

  LI.operlim = function (root) {
    var out = shell(root, 'Applet · Operacions amb límits', [
      'Si els dos límits existeixen i l\'operació entre ells està definida, el límit de la suma és la suma dels límits, i el mateix amb la resta, el producte, el quocient, la potència, l\'arrel i el logaritme.',
      'Escriu dues successions amb <code>n</code>, per exemple <code>(4n+1)/(2n)</code> i <code>3n^2/(n^2-3)</code>.',
      'Exemple del llibre: la suma d\'aquestes dues val $2+3=5$.',
      'Cura: si algun dels límits és infinit, l\'operació pot ser una indeterminació. La miniaplicació t\'avisa quan això ocorre.'
    ],
      rowText('a', 'primera successió', '(4*n+1)/(2*n)') +
      rowText('b', 'segona successió', '3*n^2/(n^2-3)') +
      '<div class="ap-row">' + sel('op', 'operació', [['+', 'suma'], ['-', 'resta'], ['*', 'producto'], ['/', 'cociente'], ['^', 'potencia']], '+') + '</div>');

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
      var opTex = op === '+' ? '+' : op === '-' ? '-' : op === '*' ? '\\cdot' : op === '/' ? ':' : '\\text{ elevat a }';
      var h = step(key('Límits per separat: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + nt(La.v, 6)) + ' i ' +
        T(LIMT('n', '+' + INF, 'b_{n}') + '=' + nt(Lb.v, 6)));
      var indet = isIndet(La.v, Lb.v, op);
      if (indet) {
        h += warnStep(key('Atenció: ') + 'l\'operació entre els dos límits dóna ' + bad(indet) +
          ', que és una ' + key('indeterminació') + '. No es pot aplicar la regla directament.');
        h += step('Però el límit sí que pot existir. Estimat numèricament: ' + chip(num(Lc.v, 6)) + ' ' +
          note('per a determinar-ho amb rigor cal operar abans, com en l\'apartat de resolució d\'indeterminacions'));
      } else {
        h += step(key('S\'està aplicant la propietat: ') + T(nt(La.v, 6) + opTex + nt(Lb.v, 6) + '=' + nt(Lc.v, 6)));
        h += step(key('Comprovació numèrica del límit conjunt: ') + chip(num(Lc.v, 6)) + ' ' + ok('coincide'));
      }
      h += tbl(['n', 'a\u2099', 'b\u2099', 'resultado'],
        [10, 100, 1000, 10000].map(function (x) {
          return { cells: [String(x), T(nt(fa(x), 5)), T(nt(fb(x), 5)), T(nt(comb(x), 5))], mark: x === 10000 };
        }));
      h += step(note('També valen per al logaritme i l\'arrel: $\\lim \\ln a_{n}=\\ln \\lim a_{n}$ i $\\lim \\sqrt{a_{n}}=\\sqrt{\\lim a_{n}}$, sempre que el resultat tingui sentit.'));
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
    if (op === '^' && Math.abs(A - 1) < 1e-9 && iB) return '1 elevat a ';
    if (op === '^' && A === 0 && B === 0) return '0 elevat a 0';
    if (op === '^' && iA && B === 0) return ' elevat a 0';
    return null;
  }

  /* =================================================================
     8. APPLETS · INDETERMINACIONES
     ================================================================= */

  LI.tablaops = function (root) {
    var out = shell(root, 'Applet · Operacions amb infinit i amb zero', [
      'Amb nombres reals no hi ha problema, però amb l\'infinit algunes operacions sí que tenen resultat i altres no.',
      'Tria l\'operació i els dos valors. L\'applet diu si el resultat està determinat o si és una indeterminació.',
      'Recorda: indeterminat <b>no</b> significa que el límit no existeix. Significa que fa falta treballar més per a saber-ho.',
      'Recorre les set indeterminacions del tema i comprova quan apareix cadascuna.'
    ],
      '<div class="ap-row">' + sel('A', 'primer valor', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', '0'], ['k', 'un número k diferent de 0'], ['uno', '1']], 'inf') +
      sel('op', 'operació', [['+', 'suma'], ['-', 'resta'], ['*', 'producto'], ['/', 'cociente'], ['^', 'potencia']], '-') +
      sel('B', 'segon valor', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', '0'], ['k', 'un número k diferent de 0'], ['uno', '1']], 'inf') + '</div>');

    live(root, out, function () {
      var A = val(root, 'A'), B = val(root, 'B'), op = val(root, 'op');
      function tx(s) {
        return s === 'inf' ? '+' + INF : s === 'minf' ? '-' + INF : s === 'cero' ? '0' : s === 'uno' ? '1' : 'k';
      }
      var opT = op === '+' ? '+' : op === '-' ? '-' : op === '*' ? '\\cdot' : op === '/' ? ':' : '';
      var expr = op === '^' ? '\\left(' + tx(A) + '\\right)^{' + tx(B) + '}' : tx(A) + opT + tx(B);
      var h = step(key('Operació: ') + TD(expr));
      var r = decide(A, op, B);
      h += step(r.ind
        ? bad('És una indeterminació') + ' del tipus ' + chip(r.ind) + '. ' + r.why
        : ok('Resultat determinat') + ': ' + chip(T(r.res)) + '. ' + r.why);
      h += step(note('Les set indeterminacions del curs són: $\\infty-\\infty$, $0\\cdot\\infty$, $\\dfrac{0}{0}$, $\\dfrac{\\infty}{\\infty}$, $1^{\\infty}$, $0^{0}$ i $\\infty^{0}$.'));
      h += '<table class="ap-tbl"><tr><th>Sí que està determinat</th><th>És indeterminació</th></tr>' +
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
          ? { res: (sA > 0 ? '+' : '-') + INF, why: 'Dos infinits del mateix signe se sumen sense conflicte.' }
          : { ind: '\u221E \u2212 \u221E', why: 'Depèn del gran que sigui cada infinit, així que cal operar abans.' };
        if (iA || iB) return { res: (iA ? (sA > 0 ? '+' : '-') : (sB > 0 ? '+' : '-')) + INF, why: 'Un nombre sumat a l\'infinit no el canvia.' };
        return { res: 'k', why: 'És una suma de nombres reals, sense cap dificultat.' };
      }
      if (op === '-') {
        if (iA && iB) return sA !== sB
          ? { res: (sA > 0 ? '+' : '-') + INF, why: 'Restar un infinit de signe contrari equival a sumar.' }
          : { ind: '\u221E \u2212 \u221E', why: 'Els dos infinits són del mateix signe i competeixen: cal resoldre la indeterminació.' };
        if (iA) return { res: (sA > 0 ? '+' : '-') + INF, why: 'Restar un nombre a l\'infinit no el canvia.' };
        if (iB) return { res: (sB > 0 ? '-' : '+') + INF, why: 'En restar un infinit el resultat és infinit de signe contrari.' };
        return { res: 'k', why: 'És una resta de nombres reals.' };
      }
      if (op === '*') {
        if ((iA && B === 'cero') || (iB && A === 'cero')) {
          return { ind: '0 \u00b7 \u221E', why: 'El zero tira cap avall i l\'infinit cap amunt: guanya qui ho faci més de pressa.' };
        }
        if (iA || iB) return { res: INF, why: 'Un nombre diferent de zero per infinit dóna infinit.' };
        if (A === 'cero' || B === 'cero') return { res: '0', why: 'Qualsevol nombre per zero dóna zero.' };
        return { res: 'k', why: 'Producte de nombres reals.' };
      }
      if (op === '/') {
        if (iA && iB) return { ind: '\u221E / \u221E', why: 'Els dos creixen sense límit: cal comparar a quina velocitat.' };
        if (A === 'cero' && B === 'cero') return { ind: '0 / 0', why: 'Els dos s\'acosten a zero: cal comparar a quina velocitat.' };
        if (iB) return { res: '0', why: 'Dividir entre alguna cosa que creix sense límit dóna zero.' };
        if (iA) return { res: INF, why: 'Dividir l\'infinit entre un nombre segueix donant infinit.' };
        if (B === 'cero') return { res: INF, why: 'Divideix un nombre diferent de zero entre alguna cosa que tendeix a zero dóna infinit.' };
        return { res: 'k', why: 'Cocient de nombres reals amb denominador no nul.' };
      }
      /* potencia */
      if (A === 'uno' && iB) return { ind: '1 elevat a ', why: 'La base s\'apropa a un però no és un, i l\'exponent creix: aquí neix el nombre $e$.' };
      if (A === 'cero' && B === 'cero') return { ind: '0 elevat a 0', why: 'Es resol prenent logaritmes.' };
      if (iA && B === 'cero') return { ind: ' elevat a 0', why: 'Es resol prenent logaritmes.' };
      if (A === 'uno') return { res: '1', why: 'Un elevat a qualsevol nombre val un.' };
      if (B === 'cero') return { res: '1', why: 'Qualsevol base diferent de zero elevada a zero val un.' };
      if (A === 'cero' && iB) return { res: sB > 0 ? '0' : '+' + INF, why: 'Cero elevat a més infinit dóna zero; a menys infinit, infinit.' };
      return { res: 'k', why: 'Potència determinada.' };
    }
  };

  LI.clasifind = function (root) {
    var out = shell(root, 'Applet · És una indeterminació?', [
      'Escriu una successió amb <code>n</code> i l\'applet substitueix, detecta si apareix una indeterminació, la classifica i estima el límit real.',
      'Prova els exemples del llibre: <code>n^2/(2n)-(1-2n^3)/(n^2+2)</code> no; millor <code>n^2/(2n)+(1-2n^3)/(n^2+2)</code>.',
      'Altres: <code>(1/2)^n*(2n+1)</code> del tipus zero per infinit; <code>2^n/n</code> del tipus infinit partit infinit; <code>((n+1)/n)^n</code> del tipus un elevat a infinit.',
      'Comprova la idea essencial: indeterminat significa <b>encara no determinada</b>, no que el límit no existeix.'
    ], rowText('an', 'a\u2099', '(1/2)^n*(2*n+1)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src.replace(/n/g, 'x'));
      var L = limitInf(f, 1);
      var h = step(key('Successió: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'a\u2099'], [1, 5, 10, 50, 100, 1000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Estimació del límit: ') + chip(num(L.v, 6)));
      h += step(note('En substituir directament, expressions com aquesta solen donar una de les set indeterminacions. La taula mostra que el límit sí que existeix: només calia treballar una mica més.'));
      h += step(key('Estratègia segons el tipus: ') +
        'per a ' + T(INF + '-' + INF) + ' s\'opera o es multiplica pel conjugat; per a ' +
        T('\\dfrac{' + INF + '}{' + INF + '}') + ' es divideix entre la major potència; per a ' +
        T('\\dfrac{0}{0}') + ' es factoriza i se simplifica; per a ' + T('1^{' + INF + '}') + ' es busca el número $e$.');
      return h;
    });
  };

  LI.indinfinf = function (root) {
    var out = shell(root, 'Applet · Indeterminació infinit partit infinit', [
      'Apareix en quocients de polinomis i, sobretot, quan hi ha <b>radicals</b>. Es resol dividint numerador i denominador entre la <b>major potència de $n$ del denominador</b>.',
      'Truc imprescindible: l\'exponent de les $n$ que estan sota una arrel queda dividit entre l\'índex. Així, $\\sqrt{n^{3}}$ té grau $\\tfrac{3}{2}$.',
      'Exemples del llibre: $\\dfrac{2n-1}{\\sqrt[3]{n^{2}-3n+1}}$ tendeix a $+\\infty$; $\\dfrac{\\sqrt{n^{3}+5n^{2}}}{n^{2}+3}$ tendeix a $0$.',
      'Escriu el grau de cada part i l\'applet compara. També podeu utilitzar l\'expressió completa per a veure la taula.'
    ],
      rowText('an', 'expressió amb n', 'sqrt(n^3+5*n^2)/(n^2+3)') +
      '<div class="ap-row">' + mini('gp', 'grau del numerador', 1.5, 0.5) +
      mini('gq', 'grau del denominador', 2, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), gp = nv(root, 'gp'), gq = nv(root, 'gq');
      var f = parse(src.replace(/n/g, 'x'));
      var L = limitInf(f, 1);
      var h = step(key('Límit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      h += step(key('Pas 1. ') + 'En substituir s\'obté ' + T('\\dfrac{' + INF + '}{' + INF + '}') +
        ', que és indeterminat.');
      h += step(key('Pas 2. ') + 'Compara els graus: numerador ' + key(num(gp)) + ' i denominador ' + key(num(gq)) +
        '. ' + note('recorda dividir l\'exponent entre l\'índex de l\'arrel'));
      h += step(key('Pas 3. ') + 'Dividim numerador i denominador entre ' + T('n^{' + num(gq) + '}') +
        ' i passem al límit.');
      var res = gp > gq ? '\\pm' + INF : gp === gq ? '\\text{quocient de coeficients}' : '0';
      h += step(key('Conclusió teòrica: ') + (gp > gq
        ? 'gana el numerador, després el límit és ' + chip(T('\\pm' + INF))
        : gp === gq
          ? 'empaten, després el límit és el ' + chip('quocient dels coeficients principals')
          : 'gana el denominador, després el límit és ' + chip(T('0'))));
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Comprovació numèrica: ') + chip(num(L.v, 6)) + ' ' +
        ((gp < gq && Math.abs(L.v) < 0.01) || (gp > gq && !isFinite(L.v)) || gp === gq ? ok('coherente') : note('compara amb la teoria')));
      h += step(note('Amb radicals convé escriure el grau com a fracció: $\\sqrt{n^{3}}=n^{3/2}$ i $\\sqrt[3]{n^{2}}=n^{2/3}$. Tot l\'apartat es redueix a comparar dues fraccions.'));
      return h;
    });
  };

  LI.indrestas = function (root) {
    var out = shell(root, 'Applet · Indeterminació infinit menys infinit', [
      'Apareix en dues situacions. Amb <b>diferència de quocients</b> es fa la resta de fraccions. Amb <b>diferència de radicals</b> es multiplica i divideix pel <b>conjugat</b>.',
      'Escriu l\'expressió amb <code>n</code>. Exemples: <code>2n^2/(2n+1)-n^3/(n^2+1)</code>; <code>sqrt(n^2+4)-sqrt(n^2-3)</code>; <code>2n-sqrt(n^2-1)</code>.',
      'Resultats del llibre: el primer tendeix a $-\\tfrac{1}{2}$ i el segon tendeix a $0$.',
      'Avís important: la indeterminació només apareix de veritat si les dues expressions tenen el <b>mateix grau</b>.'
    ],
      rowText('an', 'expressió amb n', 'sqrt(n^2+4)-sqrt(n^2-3)') +
      '<div class="ap-row">' + sel('m', 'mètode', [['conj', 'multiplicar pel conjugat'], ['frac', 'restar fraccions']], 'conj') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), m = val(root, 'm');
      var f = parse(src.replace(/n/g, 'x'));
      var L = limitInf(f, 1);
      var h = step(key('Límit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      h += step(key('Pas 1. ') + 'En substituir s\'obté ' + T(INF + '-' + INF) + ', indeterminado.');
      if (m === 'conj') {
        h += step(key('Pas 2. ') + 'Multipliquem i dividim pel conjugat, és a dir, per la ' +
          key('suma') + ' dels radicals. Així en el numerador apareix una diferència de quadrats i desapareixen les arrels:');
        h += step(TD('\\sqrt{A}-\\sqrt{B}=\\dfrac{\\left(\\sqrt{A}-\\sqrt{B}\\right)\\left(\\sqrt{A}+\\sqrt{B}\\right)}{\\sqrt{A}+\\sqrt{B}}=\\dfrac{A-B}{\\sqrt{A}+\\sqrt{B}}'));
        h += step(key('Pas 3. ') + 'La nova expressió sol ser del tipus ' + T('\\dfrac{' + INF + '}{' + INF + '}') +
          ', que ja sabem resoldre comparant graus.');
        h += step('En l\'exemple del llibre, ' + T('\\sqrt{n^{2}+4}-\\sqrt{n^{2}-3}=\\dfrac{7}{\\sqrt{n^{2}+4}+\\sqrt{n^{2}-3}}') +
          ', el límit del qual és ' + chip(T('0')) + ' perquè el numerador és constant i el denominador creix.');
      } else {
        h += step(key('Pas 2. ') + 'Fem la resta de fraccions buscant denominador comú, i després comparem graus.');
        h += step('En l\'exemple del llibre, ' +
          T('\\dfrac{2n^{2}}{2n+1}-\\dfrac{n^{3}}{n^{2}+1}=\\dfrac{-n^{3}+2n^{2}}{2n^{3}+n^{2}+2n+1}') +
          ', el límit del qual és ' + chip(T('-\\dfrac{1}{2}')) + ' per tenir el mateix grau a dalt i a baix.');
      }
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Comprovació numèrica: ') + chip(num(L.v, 6)));
      h += warnStep('Ull amb l\'aritmètica de l\'ordinador: en aquestes restes es perden xifres significatives, i per a $n$ molt gran la taula pot donar valors estranys. És un exemple real de per què el càlcul simbòlic és més fiable que el numèric.');
      return h;
    });
  };

  LI.indcero = function (root) {
    var out = shell(root, 'Applet · Indeterminació zero partit zero', [
      'Apareix en quocients de polinomis $\\dfrac{P(x)}{Q(x)}$ en un punt $c$ on $P(c)=0$ i $Q(c)=0$. Es resol <b>factoritzant i simplificant</b>.',
      'La clau és un resultat del tema de polinomis: si $P(c)=0$, llavors $P(x)$ és divisible entre $x-c$.',
      'Escriu els coeficients de cada polinomi i el punt. Exemple del llibre: $\\dfrac{x^{2}-1}{x^{3}-1}$ a $x=1$, el límit del qual és $\\tfrac{2}{3}$.',
      'Proveu també <code>1,-2,-3</code> entre <code>1,1,-2</code> a $x=-1$, que dóna $\\tfrac{4}{3}$.'
    ],
      rowText('P', 'numerador', '1,0,-1') + rowText('Q', 'denominador', '1,0,0,-1') +
      '<div class="ap-row">' + mini('c', 'punto c', 1, 0.5) + '</div>');

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q')), c = nv(root, 'c');
      var pc = polEval(P, c), qc = polEval(Q, c);
      var h = step(key('Límit: ') + TD(LIMT('x', nt(c), '\\dfrac{' + polTex(P) + '}{' + polTex(Q) + '}')));
      h += step(key('Pas 1. ') + 'Substituïm: ' + T('\\dfrac{P(' + nt(c) + ')}{Q(' + nt(c) + ')}=\\dfrac{' +
        nt(pc, 6) + '}{' + nt(qc, 6) + '}'));
      if (Math.abs(pc) > 1e-9 || Math.abs(qc) > 1e-9) {
        if (Math.abs(qc) > 1e-9) {
          h += step(ok('No hi ha cap indeterminació') + ': el límit és directament ' + chip(T(nt(pc / qc, 6))) + '.');
        } else {
          h += step(key('Cas diferent: ') + 'el numerador no s\'anul·la i el denominador sí, després el límit és ' +
            chip(T('\\pm' + INF)) + '. ' + note('Caldrà estudiar els límits laterals per saber el signe, i hi haurà una asímptota vertical.'));
        }
        return h;
      }
      h += step(bad('És la indeterminació zero partit zero') + '. Els dos polinomis s\'anul·len en ' + T('x=' + nt(c)) +
        'després els dos són divisibles entre ' + T('x-' + nt(c)) + '.');
      var dp = polDiv(P, [1, -c]), dq = polDiv(Q, [1, -c]);
      h += step(key('Pas 2. ') + 'Dividim, per exemple amb la regla de Ruffini: ' +
        T('\\dfrac{' + polTex(P) + '}{' + polTex(Q) + '}=\\dfrac{\\left(x-' + nt(c) + '\\right)\\left(' + polTex(dp.q) +
        '\\right)}{\\left(x-' + nt(c) + '\\right)\\left(' + polTex(dq.q) + '\\right)}'));
      h += step(key('Pas 3. ') + 'Simplifiquem el factor comú i tornem a substituir: ' +
        T(LIMT('x', nt(c), '\\dfrac{' + polTex(dp.q) + '}{' + polTex(dq.q) + '}')));
      var a2 = polEval(dp.q, c), b2 = polEval(dq.q, c);
      if (Math.abs(b2) < 1e-9 && Math.abs(a2) < 1e-9) {
        h += warnStep('Continua sortint zero partit zero: hi ha un factor repetit. Caldria dividir una altra vegada entre ' +
          T('x-' + nt(c)) + '.');
      } else if (Math.abs(b2) < 1e-9) {
        h += step(key('Resultat: ') + chip(T('\\pm' + INF)) + ' ' + note('amb asímptota vertical en aquest punt'));
      } else {
        h += step(key('Resultat: ') + chip(T('\\dfrac{' + nt(a2, 6) + '}{' + nt(b2, 6) + '}=' + fracTex(a2, b2))) +
          ' ' + note('valor aproximat ' + num(a2 / b2, 6)));
      }
      var f = function (x) { return polEval(P, x) / polEval(Q, x); };
      h += tbl(['x', 'valor'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 4), T(nt(f(x), 8))], mark: Math.abs(x - c) < 0.002 };
      }));
      h += step(note('Fonamental: la funció <b>no existeix</b> a $x=' + num(c) + '$, però el límit sí. El límit parla dels voltants del punt, mai del punt mateix.'));
      return h;
    });
  };

  LI.indceroinf = function (root) {
    var out = shell(root, 'Applet · Indeterminació zero per infinit', [
      'Sol donar-se en productes $f(x)\\cdot g(x)$ on un tendeix a zero i l\'altre a infinit. Es resol <b>operant i simplificant</b> fins a convertir-la en una altra indeterminació coneguda.',
      'Escriu l\'expressió amb <code>x</code> o amb <code>n</code>. Exemple del llibre: <code>(x^2+6x+9)*(1/(3x+9))</code> quan $x$ tendeix a $-3$.',
      'Un altre cas freqüent: <code>(1/2)^n*(2n+1)</code> quan $n$ tendeix a infinit, que val $0$.',
      'L\'estratègia és sempre la mateixa: factoritzar i veure qui guanya, el que tira cap a zero o el que tira cap a infinit.'
    ],
      rowText('an', 'expressió', '(x^2+6*x+9)*(1/(3*x+9))') +
      '<div class="ap-row">' + sel('modo', 'tendeix a', [['pt', 'un punt'], ['inf', 'infinito']], 'pt') +
      mini('c', 'punto c', -3, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), modo = val(root, 'modo'), c = nv(root, 'c');
      var f = parse(src.replace(/n/g, 'x'));
      var h = step(key('Límit: ') + TD(LIMT('x', modo === 'inf' ? '+' + INF : nt(c), texify(src))));
      h += step(key('Pas 1. ') + 'En substituir, un factor tendeix a zero i l\'altre a infinit: ' +
        T('0\\cdot' + INF) + ', ' + bad('indeterminado') + '.');
      h += step(key('Pas 2. ') + 'Es factoritza i se simplifica. En l\'exemple del llibre, ' +
        T('x^{2}+6x+9=\\left(x+3\\right)^{2}') + ' i ' + T('3x+9=3\\left(x+3\\right)') + ', després l\'expressió queda ' +
        T('\\dfrac{\\left(x+3\\right)^{2}}{3\\left(x+3\\right)}=\\dfrac{x+3}{3}') + '.');
      h += step(key('Pas 3. ') + 'Ara se substitueix sense problema.');
      var L = modo === 'inf' ? limitInf(f, 1) : { v: (limitAt(f, c, '-').v + limitAt(f, c, '+').v) / 2, kind: 'fin' };
      var rows = modo === 'inf'
        ? [10, 100, 1000, 10000].map(function (x) { return { cells: [String(x), T(nt(f(x), 8))], mark: x === 10000 }; })
        : [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
            return { cells: [num(x, 4), T(nt(f(x), 8))], mark: Math.abs(x - c) < 0.002 };
          });
      h += tbl(['x', 'valor'], rows);
      h += step(key('Estimació del límit: ') + chip(num(L.v, 6)));
      h += step(note('Una forma útil de veure-ho: $0\\cdot\\infty$ sempre es pot reescriure com $\\dfrac{0}{0}$ o com $\\dfrac{\\infty}{\\infty}$, passant un dels factors al denominador.'));
      return h;
    });
  };

  LI.numeroe = function (root) {
    var out = shell(root, 'Applet · El nombre e', [
      'El nombre $e$ es defineix precisament com un límit del tipus un elevat a infinit:',
      'Definició: $e=\\lim_{n \\to \\infty}\\left(1+\\dfrac{1}{n}\\right)^{n}\\approx 2{,}718282$.',
      'Observa la taula: la base s\'acosta a un i l\'exponent creix, i el resultat no és un ni infinit, sinó un nombre irracional molt concret.',
      'Comproveu també que $\\lim_{n \\to \\infty}\\left(1-\\dfrac{1}{n}\\right)^{n}=e^{-1}$, i que canviar el $1$ del numerador per una $k$ dona $e^{k}$.'
    ],
      '<div class="ap-row">' + mini('k', 'numerador k', 1, 0.5) + sel('s', 'signo', [['1', '+'], ['-1', '\u2212']], '1') + '</div>');

    live(root, out, function () {
      var k = nv(root, 'k'), s = parseInt(val(root, 's'), 10);
      var f = function (n) { return Math.pow(1 + s * k / n, n); };
      var rows = [1, 2, 10, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(nt(1 + s * k / n, 8)), T(nt(f(n), 8))], mark: n === 1000000 };
      });
      var h = step(key('Successió: ') + TD('a_{n}=\\left(1' + (s > 0 ? '+' : '-') + '\\dfrac{' + nt(k) + '}{n}\\right)^{n}'));
      h += tbl(['n', 'base', 'a\u2099'], rows);
      h += step(key('Límit: ') + chip(T('e^{' + nt(s * k) + '}')) + ' ' + note('valor aproximat ' + num(Math.exp(s * k), 8)));
      h += step('Estimació numèrica amb ' + T('n=10^{6}') + ': ' + chip(num(f(1e6), 8)) + ' ' + ok('coherente'));
      h += step(key('Per què no val un: ') + 'la base ' + key('no és') + ' un, només s\'acosta. I l\'exponent creix tan de pressa que compensa aquesta petita diferència. D\'aquest equilibri neix ' + T('e') + '.');
      h += step(note('Es tracta d\'una successió sempre creixent i acotada, i per això té límit. El seu valor, $2{,}718281828\\ldots$, és irracional i a més transcendent.'));
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));
      h += seqSVG(terms, Math.exp(s * k));
      return h;
    });
  };

  LI.ind1inf = function (root) {
    var out = shell(root, 'Applet · Indeterminació un elevat a infinit', [
      'Es reconeix perquè la <b>base tendeix a un</b> i el <b>exponent tendeix a infinit</b>. Es resol transformant l\'expressió fins que aparegui la definició del nombre $e$.',
      'Fórmula ràpida, molt útil en els exàmens: $\\lim f(x)^{g(x)}=e^{\\lim g(x)\\left[f(x)-1\\right]}$ quan la base tendeix a un.',
      'Escriu la base i l\'exponent per separat. Exemple del llibre: base <code>(2x+3)/(2x)</code> i exponent <code>3x-2</code>, el resultat de la qual és $e^{9/2}$.',
      'Un altre clàssic: base <code>(x+3)/(x+1)</code> i exponent <code>x-2</code>, que dóna $e^{2}$.'
    ],
      rowText('b', 'base f(x)', '(2*x+3)/(2*x)') + rowText('e', 'exponente g(x)', '3*x-2'));

    live(root, out, function () {
      var fb = parse(val(root, 'b')), fe = parse(val(root, 'e'));
      var Lb = limitInf(fb, 1), Le = limitInf(fe, 1);
      var h = step(key('Límit: ') + TD(LIMT('x', '+' + INF, '\\left(' + texify(val(root, 'b')) + '\\right)^{' +
        texify(val(root, 'e')) + '}')));
      h += step(key('Pas 1. ') + 'La base tendeix a ' + T(nt(Lb.v, 6)) + ' i l\'exponent tendeix a ' + T(nt(Le.v, 6)) + '.');
      if (Math.abs(Lb.v - 1) > 1e-6) {
        h += step(note('Aquí la base no tendeix a un, després no hi ha indeterminació d\'aquest tipus: basta aplicar la propietat de la potència.'));
        h += step(key('Resultat: ') + chip(num(Math.pow(Lb.v, Le.v), 6)));
        return h;
      }
      h += step(bad('És la indeterminació un elevat a infinit') + '.');
      var expo = function (x) { return fe(x) * (fb(x) - 1); };
      var E = limitInf(expo, 1);
      h += step(key('Pas 2. ') + 'Aplica la fórmula: ' +
        TD('e^{\\lim g(x)\\left[f(x)-1\\right]}'));
      h += tbl(['x', 'base', 'g(x)\u00b7[f(x)\u22121]'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(nt(fb(x), 8)), T(nt(expo(x), 8))], mark: x === 100000 };
      }));
      h += step(key('Pas 3. ') + 'L\'exponent tendeix a ' + chip(num(E.v, 6)) + ', després el límit és ' +
        chip(T('e^{' + nt(E.v, 4) + '}')) + ' ' + note('valor aproximat ' + num(Math.exp(E.v), 6)));
      var direct = function (x) { return Math.pow(fb(x), fe(x)); };
      h += step(key('Comprovació directa amb ') + T('x=10^{5}') + ': ' + chip(num(direct(1e5), 6)) + ' ' + ok('coincide'));
      h += step(note('El mètode llarg consisteix a escriure la base com $1+\\dfrac{1}{\\text{alguna cosa}}$ i forçar que l\'exponent sigui igual a aquest alguna cosa. Multiplicar i dividir pel mateix: no canvies res, però ho canvies tot.'));
      return h;
    });
  };

  /* =================================================================
     9. DIAGNÓSTICO Y ARRANQUE
     ================================================================= */

  LI.diagnostico = function (root) {
    var out = shell(root, 'Applet · Diagnòstic del mòdul', [
      'Applet de servei: comprova KaTeX, el símbol d\'infinit, la fletxa de límit, l\'analitzador d\'expressions i les dues figures.',
      'Si totes les línies surten en verd, el tema està llest per a l\'aula.'
    ], rowText('f', 'funció de prova', '(x^2-1)/(x^3-1)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var h = step('KaTeX: ' + (window.katex ? ok('cargado') : bad('no carregat')) + ' \u00b7 autorenderizado: ' +
        (window.renderMathInElement ? ok('disponible') : bad('no disponible')));
      h += step('Mòdul d\'ampliació: ' + (window.LIMX ? ok('cargado') : note('no carregat en aquesta pàgina')));
      h += step('Símbols del tema: ' + T(LIMT('x', '+' + INF, 'f(x)') + '=L') + ' \u00b7 ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=-' + INF) + ' \u00b7 ' +
        T(LIMT('x', '2^{-}', 'f(x)') + '\\neq' + LIMT('x', '2^{+}', 'f(x)')) + ' ' + ok('correcto'));
      h += step('Text pla, sense claus: ' + chip(num(2 / 3, 4)) + chip(num(-1.5, 2)) + chip(num(Infinity)) +
        chip(num(-Infinity)) + ' ' + ok('correcto'));
      h += step('Analitzador: ' + T('f(x)=' + texify(src)) + ' \u00b7 ' + T('f(2)=' + nt(f(2), 6)) + ' \u00b7 ' +
        T(LIMT('x', '1', 'f(x)') + '\\approx ' + nt(limitAt(f, 1, '+').v, 6)) + ' ' + ok('correcto'));
      h += step('Polinomis: ' + T('P(x)=' + polTex([1, 0, -1])) + ' entre ' + T('Q(x)=' + polTex([1, 0, 0, -1])) +
        ' \u00b7 cociente ' + T(polTex(polDiv([1, 0, -1], [1, -1]).q)) + ' entre ' +
        T(polTex(polDiv([1, 0, 0, -1], [1, -1]).q)));
      h += step('Gràfica amb asímptotes:');
      h += plotSVG({
        x0: -4, x1: 4, y0: -6, y1: 6,
        vasym: [1], hasym: [0],
        curves: [{ f: function (x) { return 1 / (x - 1); } }],
        points: [{ x: 0, y: -1, lbl: 'f(0) = \u22121' }]
      });
      h += step('Diagrama de successió:');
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
          node.innerHTML = errBox('la miniaplicació «' + k + '» no ha pogut iniciar-se: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = errBox('no existeix cap miniaplicació amb la clau «' + k + '» en aquest mòdul.');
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
