/* =====================================================================
   fn-applets.js — FUNCIONES · 1r Batx Mates CCSS
   Notacion LaTeX compuesta por KaTeX. Sin OJS, sin MathJax.

   INSERCION EN EL .qmd
     <div data-applet-fn="clave"></div>

   CLAVES
     maquina · esfuncion · dominio · recorrido · simetria
     polinomica · afin · rectados · cuadratica · canonica
     interlineal · intercuadratica · racional · radical · inversa
     trozos · absoluto · parteentera · operaciones · composicion
     transformaciones · diagnostico

   MOTOR PROPIO
   A diferencia de los temas de algebra, aqui no basta window.POLY:
   necesitamos evaluar expresiones cualesquiera (raices, logaritmos,
   valor absoluto, cocientes). Por eso este archivo incluye un
   compilador de expresiones que devuelve una funcion JavaScript, mas
   utilidades de dominio, recorrido y dibujo con deteccion de asintotas.

   DEPENDENCIAS (via assets/_scripts.html)
     applets.css  ·  katex.min.css  ·  katex.min.js  ·  auto-render
   ===================================================================== */

(function () {
  'use strict';

  var FN = {};

  /* =================================================================
     0. KATEX Y PRESENTACION
     ================================================================= */

  var KATEX_OPTS = {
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
      try { window.renderMathInElement(node, KATEX_OPTS); } catch (e) { }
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

  /* =================================================================
     1. NUMEROS
     ================================================================= */

  function nz(x) { return Math.abs(x) < 1e-11 ? 0 : x; }

  function nt(x) {
    if (x === null || x === undefined || !isFinite(x)) return '\\text{undefined}';
    var y = nz(x), r = Math.round(y * 1e4) / 1e4;
    return Number.isInteger(r) ? String(r) : String(r).replace('.', '{,}');
  }

  function qt(x) {
    var y = nz(x);
    if (Number.isInteger(y)) return String(y);
    for (var d = 2; d <= 24; d++) {
      var p = y * d;
      if (Math.abs(p - Math.round(p)) < 1e-9) {
        p = Math.round(p);
        return (p < 0 ? '-' : '') + '\\dfrac{' + Math.abs(p) + '}{' + d + '}';
      }
    }
    return nt(y);
  }

  function snap(x) {
    for (var d = 1; d <= 24; d++) {
      var p = x * d;
      if (Math.abs(p - Math.round(p)) < 1e-8) return Math.round(p) / d;
    }
    return x;
  }

  /* Expresion de usuario a LaTeX aproximado, para mostrarla bonita. */
  function toTex(src) {
    var s = String(src);
    s = s.replace(/\bsqrt\(([^()]*)\)/g, '\\sqrt{$1}');
    s = s.replace(/\bcbrt\(([^()]*)\)/g, '\\sqrt[3]{$1}');
    s = s.replace(/\babs\(([^()]*)\)/g, '\\left|$1\\right|');
    s = s.replace(/\bln\(/g, '\\ln(').replace(/\blog\(/g, '\\log(');
    s = s.replace(/\bexp\(/g, '\\exp(');
    s = s.replace(/\bpi\b/g, '\\pi');
    s = s.replace(/\*/g, '\\cdot ');
    s = s.replace(/\^\(([^()]*)\)/g, '^{$1}');
    s = s.replace(/\^(-?\d+(?:\.\d+)?)/g, '^{$1}');
    s = s.replace(/(\d)\/(\d)/g, '\\dfrac{$1}{$2}');
    return s;
  }

  /* =================================================================
     2. COMPILADOR DE EXPRESIONES
     Devuelve una funcion f(x). Lanza error con mensaje didactico.
     ================================================================= */

  var FUNCS = {
    sqrt: function (v) { return v < 0 ? NaN : Math.sqrt(v); },
    cbrt: function (v) { return Math.cbrt(v); },
    abs: Math.abs,
    ln: function (v) { return v <= 0 ? NaN : Math.log(v); },
    log: function (v) { return v <= 0 ? NaN : Math.log10(v); },
    log2: function (v) { return v <= 0 ? NaN : Math.log2(v); },
    exp: Math.exp,
    sin: Math.sin, cos: Math.cos, tan: Math.tan,
    floor: Math.floor, round: Math.round, sign: Math.sign
  };

  function compile(src) {
    var s = String(src).replace(/\s+/g, '').replace(/,/g, '.');
    if (!s) throw new Error('the expression is empty.');
    var i = 0;

    function expr() {
      var v = term();
      for (;;) {
        if (s[i] === '+') { i++; v = bin(v, term(), function (a, b) { return a + b; }); }
        else if (s[i] === '-') { i++; v = bin(v, term(), function (a, b) { return a - b; }); }
        else return v;
      }
    }
    function term() {
      var v = unary();
      for (;;) {
        if (s[i] === '*') { i++; v = bin(v, unary(), function (a, b) { return a * b; }); }
        else if (s[i] === '/') {
          i++;
          v = bin(v, unary(), function (a, b) { return Math.abs(b) < 1e-14 ? NaN : a / b; });
        }
        else if (i < s.length && /[0-9x(a-z]/i.test(s[i]) && s[i] !== 'e' || (s[i] === 'e' && !/[0-9]/.test(s[i - 1] || ''))) {
          /* producto implicito: 2x, 3(x+1), xsqrt(x) */
          if (/[0-9x(a-z]/i.test(s[i])) { v = bin(v, unary(), function (a, b) { return a * b; }); }
          else return v;
        }
        else return v;
      }
    }
    function unary() {
      if (s[i] === '-') { i++; var u = unary(); return function (x) { return -u(x); }; }
      if (s[i] === '+') { i++; return unary(); }
      return power();
    }
    function power() {
      var b = atom();
      if (s[i] === '^') {
        i++;
        var e = unary();
        return function (x) {
          var bb = b(x), ee = e(x);
          if (bb < 0 && !Number.isInteger(ee)) return NaN;
          return Math.pow(bb, ee);
        };
      }
      return b;
    }
    function atom() {
      if (s[i] === '(') {
        i++;
        var v = expr();
        if (s[i] !== ')') throw new Error('close a parenthesis.');
        i++;
        return v;
      }
      if (s[i] === '|') {
        i++;
        var w = expr();
        if (s[i] !== '|') throw new Error('it is necessary to close the absolute value bar.');
        i++;
        return function (x) { return Math.abs(w(x)); };
      }
      /* nombre: funcion, constante o variable */
      var m = /^[a-zA-Z][a-zA-Z0-9]*/.exec(s.slice(i));
      if (m) {
        var name = m[0];
        if (name === 'x') { i += 1; return function (x) { return x; }; }
        if (name === 'pi') { i += 2; return function () { return Math.PI; }; }
        if (name === 'e' && s[i + 1] !== '^') { i += 1; return function () { return Math.E; }; }
        if (FUNCS[name]) {
          i += name.length;
          if (s[i] !== '(') throw new Error('after <code>' + name + '</code> a parenthesis is needed.');
          i++;
          var arg = expr();
          if (s[i] !== ')') throw new Error('the parenthesis of <code>' + name + '</code>.');
          i++;
          var g = FUNCS[name];
          return function (x) { return g(arg(x)); };
        }
        if (name === 'e') { i += 1; return function () { return Math.E; }; }
        throw new Error('i don\'t know <code>' + name + '</code>. Usa <code>sqrt</code>, <code>cbrt</code>, <code>abs</code>, <code>ln</code>, <code>log</code>, <code>exp</code>.');
      }
      var num = /^\d+(\.\d+)?/.exec(s.slice(i));
      if (num) { i += num[0].length; var val = parseFloat(num[0]); return function () { return val; }; }
      throw new Error('i don\'t understand the character."' + (s[i] || 'final') + '» in the position ' + (i + 1) + '.');
    }
    function bin(a, b, op) { return function (x) { return op(a(x), b(x)); }; }

    var f = expr();
    if (i < s.length) throw new Error('there is more character »' + s[i] + '» in the position ' + (i + 1) + '.');
    /* prueba de humo */
    try { f(1); } catch (e) { throw new Error('the expression cannot be evaluated.'); }
    return f;
  }

  function safe(f, x) {
    var v;
    try { v = f(x); } catch (e) { return NaN; }
    return (typeof v === 'number' && isFinite(v)) ? v : NaN;
  }

  /* =================================================================
     3. DOMINIO, RECORRIDO, CORTES, SIMETRIA
     ================================================================= */

  function scan(f, a, b, n) {
    n = n || 1200;
    var pts = [];
    for (var k = 0; k <= n; k++) {
      var x = a + (b - a) * k / n;
      pts.push({ x: x, y: safe(f, x) });
    }
    return pts;
  }

  /* Intervalos donde la funcion NO esta definida, aproximados. */
  function gaps(pts) {
    var out = [], run = null;
    pts.forEach(function (p) {
      if (isNaN(p.y)) { if (!run) run = { a: p.x, b: p.x }; else run.b = p.x; }
      else if (run) { out.push(run); run = null; }
    });
    if (run) out.push(run);
    return out;
  }

  function rangeOf(pts) {
    var vals = pts.filter(function (p) { return !isNaN(p.y); }).map(function (p) { return p.y; });
    if (!vals.length) return null;
    return { min: Math.min.apply(null, vals), max: Math.max.apply(null, vals) };
  }

  function zeros(f, a, b) {
    var out = [], prev = safe(f, a), n = 2000;
    for (var k = 1; k <= n; k++) {
      var x = a + (b - a) * k / n, cur = safe(f, x);
      if (!isNaN(prev) && !isNaN(cur) && prev * cur < 0) {
        var lo = a + (b - a) * (k - 1) / n, hi = x;
        for (var j = 0; j < 60; j++) {
          var m = (lo + hi) / 2;
          if (safe(f, lo) * safe(f, m) <= 0) hi = m; else lo = m;
        }
        out.push(snap((lo + hi) / 2));
      }
      prev = cur;
    }
    return out;
  }

  function symmetry(f) {
    var par = true, impar = true, tested = 0;
    [0.37, 0.9, 1.4, 2.1, 3.3, 4.7].forEach(function (x) {
      var a = safe(f, x), b = safe(f, -x);
      if (isNaN(a) || isNaN(b)) return;
      tested++;
      if (Math.abs(a - b) > 1e-6) par = false;
      if (Math.abs(a + b) > 1e-6) impar = false;
    });
    if (!tested) return 'without data';
    if (par && impar) return 'nula';
    if (par) return 'par';
    if (impar) return 'impar';
    return 'none';
  }

  /* =================================================================
     4. DIBUJO
     ================================================================= */

  var W0 = { xmin: -8, xmax: 8, ymin: -6, ymax: 6 };

  function plot(items, w, opts) {
    w = w || W0; opts = opts || {};
    var W = 520, H = 380, pad = 30;
    function sx(x) { return pad + (x - w.xmin) / (w.xmax - w.xmin) * (W - 2 * pad); }
    function sy(y) { return H - pad - (y - w.ymin) / (w.ymax - w.ymin) * (H - 2 * pad); }
    var g = '', t;

    var stepX = niceStep(w.xmax - w.xmin), stepY = niceStep(w.ymax - w.ymin);
    for (t = Math.ceil(w.xmin / stepX) * stepX; t <= w.xmax; t += stepX)
      g += '<line x1="' + sx(t).toFixed(1) + '" y1="' + pad + '" x2="' + sx(t).toFixed(1) + '" y2="' + (H - pad) + '" stroke="#eef2f7"/>';
    for (t = Math.ceil(w.ymin / stepY) * stepY; t <= w.ymax; t += stepY)
      g += '<line x1="' + pad + '" y1="' + sy(t).toFixed(1) + '" x2="' + (W - pad) + '" y2="' + sy(t).toFixed(1) + '" stroke="#eef2f7"/>';

    g += '<line x1="' + pad + '" y1="' + sy(0).toFixed(1) + '" x2="' + (W - pad) + '" y2="' + sy(0).toFixed(1) + '" stroke="#94a3b8" stroke-width="1.6"/>';
    g += '<line x1="' + sx(0).toFixed(1) + '" y1="' + pad + '" x2="' + sx(0).toFixed(1) + '" y2="' + (H - pad) + '" stroke="#94a3b8" stroke-width="1.6"/>';

    items.forEach(function (it) {
      if (!it) return;
      if (it.type === 'fn') {
        var d = '', pen = false, prevY = null, N = 700;
        for (var k = 0; k <= N; k++) {
          var x = w.xmin + (w.xmax - w.xmin) * k / N;
          var y = safe(it.f, x);
          var outOf = isNaN(y) || y < w.ymin - (w.ymax - w.ymin) || y > w.ymax + (w.ymax - w.ymin);
          var jump = (prevY !== null && !isNaN(y) && Math.abs(y - prevY) > (w.ymax - w.ymin) * 0.6);
          if (outOf || jump) { pen = false; prevY = isNaN(y) ? null : y; continue; }
          d += (pen ? 'L' : 'M') + sx(x).toFixed(1) + ',' + sy(y).toFixed(1) + ' ';
          pen = true; prevY = y;
        }
        g += '<path d="' + d + '" fill="none" stroke="' + (it.color || '#2a76dd') +
          '" stroke-width="' + (it.width || 2.5) + '"' + (it.dash ? ' stroke-dasharray="6 4"' : '') + '/>';
      }
      if (it.type === 'vline') {
        g += '<line x1="' + sx(it.x).toFixed(1) + '" y1="' + pad + '" x2="' + sx(it.x).toFixed(1) +
          '" y2="' + (H - pad) + '" stroke="' + (it.color || '#e63946') + '" stroke-width="1.6" stroke-dasharray="5 4"/>';
      }
      if (it.type === 'hline') {
        g += '<line x1="' + pad + '" y1="' + sy(it.y).toFixed(1) + '" x2="' + (W - pad) +
          '" y2="' + sy(it.y).toFixed(1) + '" stroke="' + (it.color || '#e63946') + '" stroke-width="1.6" stroke-dasharray="5 4"/>';
      }
      if (it.type === 'seg') {
        g += '<line x1="' + sx(it.x1).toFixed(1) + '" y1="' + sy(it.y1).toFixed(1) +
          '" x2="' + sx(it.x2).toFixed(1) + '" y2="' + sy(it.y2).toFixed(1) +
          '" stroke="' + (it.color || '#2a9d8f') + '" stroke-width="' + (it.width || 9) +
          '" opacity="' + (it.opacity === undefined ? 0.85 : it.opacity) + '"' +
          (it.dash ? ' stroke-dasharray="5 4"' : '') + ' stroke-linecap="butt"/>';
      }
      if (it.type === 'points') {
        (it.pts || []).forEach(function (p) {
          g += '<circle cx="' + sx(p[0]).toFixed(1) + '" cy="' + sy(p[1]).toFixed(1) + '" r="5" fill="' +
            (it.fill || '#e63946') + '" stroke="#fff" stroke-width="1.4"/>';
          if (it.labels) {
            g += '<text x="' + (sx(p[0]) + 7).toFixed(1) + '" y="' + (sy(p[1]) - 7).toFixed(1) +
              '" font-size="11.5" fill="#334155">(' + nice(p[0]) + ', ' + nice(p[1]) + ')</text>';
          }
        });
      }
    });
    return '<svg class="ap-fig" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      (opts.alt || 'graph of the function') + '">' + g + '</svg>';
  }

  function nice(v) { return String(Math.round(v * 100) / 100).replace('.', ','); }
  function niceStep(r) {
    var raw = r / 10, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), n = raw / mag;
    return (n < 1.5 ? 1 : n < 3 ? 2 : n < 7 ? 5 : 10) * mag;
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
      '<input class="ap-in ap-mini" type="number" data-role="' + role + '" value="' + value + '" step="' + (stp || 1) + '">';
  }
  function range(role, label, min, max, value, stp) {
    return '<div class="ap-row"><label class="ap-lab">' + label + '</label>' +
      '<input class="ap-in ap-range" type="range" data-role="' + role + '" min="' + min + '" max="' + max +
      '" step="' + (stp || 1) + '" value="' + value + '"></div>';
  }
  function get(r, role) { return r.querySelector('[data-role="' + role + '"]'); }
  function val(r, role) { return get(r, role).value; }
  function nv(r, role) { return parseFloat(get(r, role).value); }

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

  var SINTAXIS = 'Syntax: <code>x^2</code>, <code>3x</code>, <code>1/x</code>, <code>sqrt(x)</code>, <code>cbrt(x)</code>, <code>abs(x)</code> or <code>|x|</code>, <code>ln(x)</code>, <code>log(x)</code>, <code>exp(x)</code>, <code>pi</code>, <code>e</code>.';

  /* =================================================================
     6. APPLETS · CONCEPTO, DOMINIO Y RECORRIDO
     ================================================================= */

  FN.maquina = function (root) {
    var out = shell(root, 'Applet · Function machine', [
      'A function is a machine: enter a value $x$, the independent variable, and exit a single value $y=f(x)$, the dependent variable.',
      'Write the expression and the input value. The applet constructs the table of values and marks the point on the graph.',
      'Examples: <code>7.5x</code> for fabric price at $7{,}50$ euros per meter; <code>2x-1</code>; <code>x^2-3</code>; <code>1/x</code>.',
      SINTAXIS
    ], rowText('f', 'f(x) =', '2x-1') +
       '<div class="ap-row">' + mini('x0', 'entrada x', 3) + mini('paso', 'step Table', 1) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src), x0 = nv(root, 'x0'), p = nv(root, 'paso') || 1;
      var y0 = safe(f, x0);
      var h = step('Function: ' + T('f(x)=' + toTex(src)));
      h += step(key('Entry ') + T('x=' + nt(x0)) + ' ' + T('\\longrightarrow') + ' ' +
        key('salida ') + (isNaN(y0) ? bad('does not exist: $x$ is not in the domain')
                                    : T('f(' + nt(x0) + ')=' + nt(y0))));
      var rows = '';
      for (var k = -3; k <= 3; k++) {
        var x = snap(x0 + k * p), y = safe(f, x);
        rows += '<tr class="' + (k === 0 ? 'ap-sel-row' : '') + '"><td>' + T(nt(x)) + '</td><td>' +
          (isNaN(y) ? bad('does not exist') : T(nt(y))) + '</td></tr>';
      }
      h += '<table class="ap-tbl"><tr><th>' + T('x') + '</th><th>' + T('y=f(x)') + '</th></tr>' + rows + '</table>';
      h += step(note('A table of values is only an approximation: we do not know what happens between two consecutive points.'));
      h += plot([{ type: 'fn', f: f }, isNaN(y0) ? null : { type: 'points', pts: [[x0, y0]], labels: true }], W0);
      return h;
    });
  };

  FN.esfuncion = function (root) {
    var out = shell(root, 'Applet · Is it a function?', [
      'Vertical line criterion: a graph represents a function if <b>none</b> the vertical line cuts it in more than one point.',
      'Choose a relationship and move the vertical line. The applet counts how many points of the curve it finds.',
      'Circumference and relation $\\pm\\sqrt{x}$ are not functions; the parable $y=x^{2}$ the cubic is.',
      'Think: Is the amount of fruit a family buys and the price of the purchase a function? What about the amount of fruit and the price of a kilo?'
    ],
      '<div class="ap-row"><label class="ap-lab">Relationship</label><select class="ap-sel" data-role="rel">' +
      '<option value="par">y = x^2 (parable)</option>' +
      '<option value="cir">x^2 + y^2 = 9 (circumference)</option>' +
      '<option value="rai">y = \u00b1\u221ax</option>' +
      '<option value="cub">y = x^3 - 3x</option></select></div>' +
      range('a', 'recta x =', -4, 4, 1, 0.25));

    live(root, out, function () {
      var rel = val(root, 'rel'), a = nv(root, 'a');
      var items = [{ type: 'vline', x: a, color: '#8e44ad' }], cuenta = 0, pts = [], esF = true, txt = '';
      if (rel === 'par') {
        items.push({ type: 'fn', f: function (x) { return x * x; } });
        pts = [[a, a * a]]; cuenta = 1; txt = 'y=x^{2}';
      } else if (rel === 'cir') {
        items.push({ type: 'fn', f: function (x) { var q = 9 - x * x; return q < 0 ? NaN : Math.sqrt(q); } });
        items.push({ type: 'fn', f: function (x) { var q = 9 - x * x; return q < 0 ? NaN : -Math.sqrt(q); } });
        var q = 9 - a * a;
        if (q > 1e-9) { pts = [[a, Math.sqrt(q)], [a, -Math.sqrt(q)]]; cuenta = 2; }
        else if (Math.abs(q) <= 1e-9) { pts = [[a, 0]]; cuenta = 1; }
        else cuenta = 0;
        esF = false; txt = 'x^{2}+y^{2}=9';
      } else if (rel === 'rai') {
        items.push({ type: 'fn', f: function (x) { return x < 0 ? NaN : Math.sqrt(x); } });
        items.push({ type: 'fn', f: function (x) { return x < 0 ? NaN : -Math.sqrt(x); } });
        if (a > 1e-9) { pts = [[a, Math.sqrt(a)], [a, -Math.sqrt(a)]]; cuenta = 2; }
        else if (Math.abs(a) <= 1e-9) { pts = [[0, 0]]; cuenta = 1; }
        esF = false; txt = 'y=\\pm\\sqrt{x}';
      } else {
        items.push({ type: 'fn', f: function (x) { return x * x * x - 3 * x; } });
        pts = [[a, a * a * a - 3 * a]]; cuenta = 1; txt = 'y=x^{3}-3x';
      }
      items.push({ type: 'points', pts: pts });
      var h = step('Relationship: ' + T(txt));
      h += step('The Line Line ' + T('x=' + nt(a)) + ' cut the graph in ' + key(cuenta) +
        ' point' + (cuenta === 1 ? '' : 's') + '.');
      h += step(esF ? ok('It is a function') + ': no vertical cuts it twice.'
                    : bad('It is not a function') + ': there are verticals that cut it twice, then one $x$ would have two images.');
      h += plot(items, { xmin: -5, xmax: 5, ymin: -5, ymax: 5 });
      return h;
    });
  };

  FN.dominio = function (root) {
    var out = shell(root, 'Applet · Domain of an expression', [
      'The domain is the set of values for which the function <b> exists</b>. It is studied by looking at what operations appear.',
      'Rules: polynomials are defined in everything $\\mathbb{R}$; denominators cannot be annulled; even-index roots require radix greater than or equal to zero; logarithms demand strictly positive argument.',
      'Examples: <code>3x^2+2x-7</code>, <code>3/(x+1)</code>, <code>sqrt(x-1)</code>, <code>log(x+1)</code>, <code>1/ln(x)</code>, <code>(x^4+4)/(x^2-4)</code>, <code>sqrt(x^2-1)</code>, <code>cbrt(x)</code>.',
      SINTAXIS
    ], rowText('f', 'f(x) =', '3/(x+1)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src);
      var w = { xmin: -10, xmax: 10, ymin: -8, ymax: 8 };
      var pts = scan(f, w.xmin, w.xmax, 2400), g = gaps(pts);
      var h = step('Function: ' + T('f(x)=' + toTex(src)));
      h += step(key('Hints of the expression: ') +
        [/\//.test(src) ? 'there is a quotient, find where the denominator is nullified' : null,
         /sqrt/.test(src) ? 'there is a square root, it demands non-negative radicand' : null,
         /cbrt/.test(src) ? 'there is an odd-indexed cube root, and it restricts nothing' : null,
         /ln|log/.test(src) ? 'there is a logarithm, it demands a positive argument' : null,
         /abs|\|/.test(src) ? 'there is an absolute value, which does not restrict' : null]
          .filter(Boolean).join('; ') || 'polynomial operations only');
      if (!g.length) {
        h += step(key('Domain: ') + T('\\mathbb{R}') + ' ' + ok('(no excluded points detected)'));
      } else {
        h += step(key('Undefined areas detected in ') + T('[-10,10]') + ':');
        g.forEach(function (r) {
          var pun = Math.abs(r.b - r.a) < 0.05;
          h += step(pun ? 'Excluded point around ' + T('x\\approx ' + nt(snap((r.a + r.b) / 2)))
                        : 'Interval without images ' + T('\\left(' + nt(snap(r.a)) + ',\\ ' + nt(snap(r.b)) + '\\right)'));
        });
        h += step(note('The applet scans numerically: it uses its prompts as a guide and then justifies the domain by solving the exact condition.'));
      }
      h += plot([{ type: 'fn', f: f }], w);
      return h;
    });
  };

  FN.recorrido = function (root) {
    var out = shell(root, 'Applet · Domain and chart path', [
      'The domain is read by projecting the graph on the horizontal axis; the path, projecting on the vertical axis.',
      'Examples to compare: <code>x^2</code> has path $[0,+\\infty)$; <code>sqrt(x)</code> as well, but its domain is $[0,+\\infty)$; <code>1/x</code> excludes zero in both.',
      'The test <code>exp(x)</code>: domain all $\\mathbb{R}$ and path $(0,+\\infty)$. And <code>ln(x)</code>, which is just the opposite.',
      'Adjust the window to see if the path grows without limit or stalls.'
    ], rowText('f', 'f(x) =', 'x^2-3') +
       '<div class="ap-row">' + mini('a', 'from x', -6) + mini('b', 'up to x', 6) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src), a = nv(root, 'a'), b = nv(root, 'b');
      if (!(b > a)) throw new Error('the right end should be larger than the left.');
      var pts = scan(f, a, b, 2000), r = rangeOf(pts), g = gaps(pts);
      var h = step('Function: ' + T('f(x)=' + toTex(src)) + ' en ' + T('\\left[' + nt(a) + ',\\ ' + nt(b) + '\\right]'));
      h += step(key('Observed domain: ') + (g.length
        ? 'the interval minus ' + g.length + ' zone' + (g.length === 1 ? '' : 's') + ' undefined'
        : 'the entire interval'));
      h += step(key('Observed route: ') + (r
        ? T('\\left[' + nt(snap(r.min)) + ',\\ ' + nt(snap(r.max)) + '\\right]')
        : bad('the function is not defined at any point in the interval')));
      var z = zeros(f, a, b);
      h += step(key('Cuts with horizontal axis: ') + (z.length
        ? z.map(function (v) { return chip(T('\\left(' + nt(v) + ',0\\right)')); }).join('') : 'none in this interval'));
      var y0 = safe(f, 0);
      h += step(key('Cut with vertical axis: ') + (isNaN(y0) ? 'there is not, because $x=0$ it is not in the domain'
        : chip(T('\\left(0,' + nt(y0) + '\\right)'))));
      h += plot([{ type: 'fn', f: f }], { xmin: a, xmax: b, ymin: r ? Math.min(-1, r.min - 1) : -6, ymax: r ? Math.max(1, r.max + 1) : 6 });
      return h;
    });
  };

/* =====================================================================
   [2] APPLET COMPLETO  —  pegar junto a los demas applets
   ===================================================================== */

  /* ---------- Applet · Proyecciones: dominio y recorrido ---------- */
  FN.proyecciones = function (root) {
    var CAT = {
      par:  { src: 'x^2',        tex: 'x^{2}',            nota: 'All domain $\\mathbb{R}$, path $[0,+\\infty)$.' },
      rai:  { src: 'sqrt(x)',    tex: '\\sqrt{x}',        nota: 'Domain and route match: $[0,+\\infty)$.' },
      inv:  { src: '1/x',        tex: '\\dfrac{1}{x}',    nota: 'Zero is excluded in the domain and in the path.' },
      abso: { src: 'abs(x)',     tex: '\\left|x\\right|', nota: 'Domain $\\mathbb{R}$, path $[0,+\\infty)$.' },
      cub:  { src: 'x^3',        tex: 'x^{3}',            nota: 'Domain and course are everything $\\mathbb{R}$.' },
      semi: { src: 'sqrt(4-x^2)', tex: '\\sqrt{4-x^{2}}', nota: 'Semicircumference: domain $[-2,2]$, path $[0,2]$.' },
      par4: { src: 'x^2-4',      tex: 'x^{2}-4',          nota: 'The journey begins at the minimum, not at zero.' },
      lg:   { src: 'ln(x)',      tex: '\\ln x',           nota: 'Domain $(0,+\\infty)$, path $\\mathbb{R}$.' },
      ex:   { src: 'exp(x)',     tex: 'e^{x}',            nota: 'The opposite of the logarithm.' },
      hip:  { src: 'sqrt(x^2-1)', tex: '\\sqrt{x^{2}-1}', nota: 'Dominion split in two intervals.' }
    };

    var out = shell(root, 'Applet · Projections: domain and route', [
      'The <b>domain</b> is the shadow of the graph on the horizontal axis; the <b>tour</b>, his shadow on the vertical axis. Here you see them drawn.',
      'Choose a curve from the catalog or write your own. Turn each projection on and off to see them separately.',
      'It starts with $\\sqrt{4-x^{2}}$: the domain is a short segment and the path too. Continue with $\\dfrac{1}{x}$, where the two projections appear split into two pieces.',
      'Compare $e^{x}$ with $\\ln x$: their projections are interchanged, because they are inverse functions.',
      SINTAXIS
    ],
      '<div class="ap-row"><label class="ap-lab">Curve</label><select class="ap-sel" data-role="c">' +
      '<option value="semi">\u221a(4-x\u00b2), semicircunferencia</option>' +
      '<option value="par">x\u00b2</option>' +
      '<option value="rai">\u221ax</option>' +
      '<option value="inv">1/x</option>' +
      '<option value="abso">|x|</option>' +
      '<option value="cub">x\u00b3</option>' +
      '<option value="par4">x\u00b2-4</option>' +
      '<option value="lg">ln x</option>' +
      '<option value="ex">e^x</option>' +
      '<option value="hip">\u221a(x\u00b2-1)</option>' +
      '<option value="libre">write my expression</option></select></div>' +
      rowText('f', 'expression', 'sqrt(4-x^2)') +
      '<div class="ap-row">' + mini('a', 'from x', -6) + mini('b', 'up to x', 6) + '</div>' +
      '<div class="ap-row">' +
      '<label class="ap-lab"><input type="checkbox" data-role="vd" checked> dominio</label>' +
      '<label class="ap-lab"><input type="checkbox" data-role="vr" checked> recorrido</label>' +
      '<label class="ap-lab"><input type="checkbox" data-role="vg" checked> guide Lines</label>' +
      '</div>');

    /* Al cambiar el catalogo, se escribe la expresion en el campo. */
    get(root, 'c').addEventListener('change', function () {
      var c = val(root, 'c');
      if (c !== 'libre' && CAT[c]) {
        get(root, 'f').value = CAT[c].src;
        get(root, 'f').dispatchEvent(new Event('input', { bubbles: true }));
      }
    });

    live(root, out, function () {
      var c = val(root, 'c');
      var src = val(root, 'f');
      var f = compile(src);
      var a = nv(root, 'a'), b = nv(root, 'b');
      if (!(b > a)) throw new Error('the right end should be larger than the left.');
      var verD = get(root, 'vd').checked, verR = get(root, 'vr').checked, verG = get(root, 'vg').checked;

      var pts = scan(f, a, b, 2400);

      /* Tramos del dominio: rachas de puntos definidos. */
      var runs = [], cur = null;
      pts.forEach(function (p) {
        if (!isNaN(p.y)) { if (!cur) cur = { a: p.x, b: p.x, min: p.y, max: p.y }; else { cur.b = p.x; cur.min = Math.min(cur.min, p.y); cur.max = Math.max(cur.max, p.y); } }
        else if (cur) { runs.push(cur); cur = null; }
      });
      if (cur) runs.push(cur);

      if (!runs.length) throw new Error('the function is not defined at any point in the chosen interval.');

      /* Ventana vertical ajustada al recorrido observado, con tope. */
      var lo = Math.max(-40, Math.min.apply(null, runs.map(function (r) { return r.min; })));
      var hi = Math.min(40, Math.max.apply(null, runs.map(function (r) { return r.max; })));
      if (hi - lo < 2) { lo -= 1; hi += 1; }
      var w = { xmin: a, xmax: b, ymin: lo - (hi - lo) * 0.12, ymax: hi + (hi - lo) * 0.12 };

      var h = step('Function: ' + T('f(x)=' + (c !== 'libre' && CAT[c] ? CAT[c].tex : toTex(src))) +
        ' in the window ' + T('\\left[' + nt(a) + ',\\ ' + nt(b) + '\\right]'));
      if (c !== 'libre' && CAT[c]) h += step(note(CAT[c].nota));

      h += step(key('Observed domain: ') + runs.map(function (r) {
        return T('\\left[' + nt(snap(r.a)) + ',\\ ' + nt(snap(r.b)) + '\\right]');
      }).join(' ' + T('\\cup') + ' ') + ' ' + note('(projection on the horizontal axis, green)'));

      h += step(key('Observed route: ') + runs.map(function (r) {
        return T('\\left[' + nt(snap(r.min)) + ',\\ ' + nt(snap(r.max)) + '\\right]');
      }).join(' ' + T('\\cup') + ' ') + ' ' + note('(projection on the vertical axis, in purple)'));

      if (runs.length > 1) {
        h += step(warnStep('') || '', '');
        h += warnStep('The domain is ' + key('party in ' + runs.length + ' tramos') +
          '. This occurs when the expression prohibits an intermediate zone, by a denominator that is nullified or by a negative radicand.');
      }

      /* Elementos graficos */
      var items = [{ type: 'fn', f: f, color: '#2a76dd' }];

      runs.forEach(function (r) {
        if (verD) items.push({ type: 'seg', x1: r.a, y1: 0, x2: r.b, y2: 0, color: '#2a9d8f', width: 10 });
        if (verR) items.push({ type: 'seg', x1: 0, y1: r.min, x2: 0, y2: r.max, color: '#8e44ad', width: 10 });
        if (verG) {
          [[r.a, safe(f, r.a)], [r.b, safe(f, r.b)]].forEach(function (p) {
            if (isNaN(p[1])) return;
            items.push({ type: 'seg', x1: p[0], y1: 0, x2: p[0], y2: p[1], color: '#cbd5e1', width: 2, dash: true, opacity: 1 });
            items.push({ type: 'seg', x1: 0, y1: p[1], x2: p[0], y2: p[1], color: '#cbd5e1', width: 2, dash: true, opacity: 1 });
          });
        }
      });

      /* Extremos del dominio marcados sobre el eje horizontal. */
      var marcas = [];
      runs.forEach(function (r) { marcas.push([r.a, 0], [r.b, 0]); });
      items.push({ type: 'points', pts: marcas, fill: '#2a9d8f' });

      h += plot(items, w, { alt: 'domain and route projections' });

      h += step(note('In green, the shadow on the horizontal axis, which is the domain. In purple, the shadow on the vertical axis, which is the path. The gray lines connect the ends of the curve to the two shadows.'));
      h += step(key('Methodological notice: ') + 'the applet scans numerically within the chosen window. If the route grows without limit, expand the window and check that the purple shadow is extended: that indicates that the route is not limited.');
      return h;
    });
  };

  FN.simetria = function (root) {
    var out = shell(root, 'Applet · Even and odd symmetry', [
      'A function is <b>par</b> if $f(-x)=f(x)$, and is then symmetrical about the vertical axis. It <b>odd</b> if $f(-x)=-f(x)$, and then it is symmetrical about the origin.',
      'The applet draws $f(x)$ in blue and $f(-x)$ in strokes, so you can see if they match or if they are opposite.',
      'Examples: <code>1/x</code> is odd; <code>sqrt(x^2-1)</code> is even; <code>x-1</code> has neither of the two symmetries.',
      'Test also <code>x^2-6x-7</code>, <code>3/x^2</code> and <code>2x^3-5x</code>. Pay attention to the exponents.'
    ], rowText('f', 'f(x) =', '1/x'));

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src);
      var s = symmetry(f);
      var h = step('Function: ' + T('f(x)=' + toTex(src)));
      var tabla = [-3, -2, -1, 1, 2, 3].map(function (x) {
        var y = safe(f, x);
        return '<td>' + (isNaN(y) ? bad('\u2014') : T(nt(y))) + '</td>';
      }).join('');
      h += '<table class="ap-tbl"><tr><th>' + T('x') + '</th><th>-3</th><th>-2</th><th>-1</th><th>1</th><th>2</th><th>3</th></tr>' +
        '<tr><td>' + T('f(x)') + '</td>' + tabla + '</tr></table>';
      h += step(key('Diagnosis: ') + (
        s === 'par' ? ok('pair Function') + '. It is true ' + T('f(-x)=f(x)') + ', symmetry with respect to the vertical axis.'
        : s === 'impar' ? ok('odd function') + '. It is true ' + T('f(-x)=-f(x)') + 'Symmetry with respect to origin.'
        : s === 'nula' ? note('function is identically null: it satisfies both conditions at the same time.')
        : bad('none of the two') + '. Ni ' + T('f(-x)=f(x)') + ' ni ' + T('f(-x)=-f(x)') + '.'));
      h += step(note('Many functions are neither even nor odd. It is not a defect: most have no symmetry.'));
      h += plot([{ type: 'fn', f: f, color: '#2a76dd' },
                 { type: 'fn', f: function (x) { return safe(f, -x); }, color: '#e63946', dash: true }], W0);
      return h;
    });
  };

  /* =================================================================
     7. APPLETS · POLINOMICAS, LINEAL, CUADRATICA, INTERPOLACION
     ================================================================= */

  FN.polinomica = function (root) {
    var out = shell(root, 'Applet · Polynomial functions', [
      'Your domain is always $\\mathbb{R}$. The degree determines the overall shape of the graph and the maximum number of cuts with the horizontal axis.',
      'Move the coefficients of $f(x)=ax^{3}+bx^{2}+cx+d$. With $a=0$ you get a parable; with $a=b=0$ a straight line.',
      'Count the cuts with the horizontal axis: never exceed the grade. Test $a=1$, $b=0$, $c=-3$, $d=0$.',
      'Observe the branches: in odd degree they come out in opposite directions; in even degree, in the same direction.'
    ],
      '<div class="ap-row">' + mini('a', 'a', 1) + mini('b', 'b', 0) + mini('c', 'c', -3) + mini('d', 'd', 0) + '</div>');

    live(root, out, function () {
      var a = nv(root, 'a'), b = nv(root, 'b'), c = nv(root, 'c'), d = nv(root, 'd');
      var f = function (x) { return a * x * x * x + b * x * x + c * x + d; };
      var gr = Math.abs(a) > 1e-12 ? 3 : Math.abs(b) > 1e-12 ? 2 : Math.abs(c) > 1e-12 ? 1 : 0;
      var z = zeros(f, -8, 8);
      var h = step('Function: ' + T('f(x)=' + qt(a) + 'x^{3}+' + qt(b) + 'x^{2}+' + qt(c) + 'x+' + qt(d)));
      h += step(key('Grade: ') + gr + ' \u00b7 ' + key('Domain: ') + T('\\mathbb{R}'));
      h += step(key('Cuts with horizontal axis: ') + (z.length
        ? z.map(function (v) { return chip(T(nt(v))); }).join('') : 'none Visible') +
        ' ' + note('(maximum ' + gr + ')'));
      h += step(key('Cut with vertical axis: ') + chip(T('\\left(0,' + qt(d) + '\\right)')) +
        ' ' + note('it is always the constant term'));
      h += plot([{ type: 'fn', f: f }], W0);
      return h;
    });
  };

  FN.afin = function (root) {
    var out = shell(root, 'Applet · Related function: slope and orderly', [
      'The polynomials of the first degree are called <b>affines</b> and are of the type $f(x)=mx+n$. Its graph is a slope line $m$ that passes through $(0,n)$.',
      'The number $n$ is the <b> ordered in the origin </b>. If $n=0$ the function is called <b>linear</b> and passes through the source. If $m=0$ it is called <b>constant</b>.',
      'The slope is what goes up or down $y$ when $x$ a unit advances. Move $m$ and check the variation triangle.',
      'Test $m=3$, $n=-1$; then $m=0$, $n=2$; then $m=-2$, $n=0$.'
    ], range('m', 'pendiente m', -5, 5, 3, 0.25) + range('n', 'ordenada n', -5, 5, -1, 0.5));

    live(root, out, function () {
      var m = nv(root, 'm'), n = nv(root, 'n');
      var f = function (x) { return m * x + n; };
      var tipo = Math.abs(m) < 1e-12 ? 'constante' : Math.abs(n) < 1e-12 ? 'lineal' : 'affine';
      var h = step('Function: ' + T('f(x)=' + qt(m) + 'x+' + qt(n)) + ' \u00b7 ' + key('tipo ' + tipo));
      h += step(key('Pending: ') + T('m=' + qt(m)) + ' ' + note('(for every unit that moves forward $x$, the $y$ ' +
        (m > 0 ? 'rises ' : m < 0 ? 'falls ' : 'does not change') + (m !== 0 ? qt(Math.abs(m)) : '') + ')'));
      h += step(key('Cut the vertical axis into ') + chip(T('\\left(0,' + qt(n) + '\\right)')));
      h += step(key('Cut the horizontal axis into ') + (Math.abs(m) > 1e-12
        ? chip(T('\\left(' + qt(-n / m) + ',0\\right)')) : (Math.abs(n) < 1e-12 ? 'the whole axis' : 'no point')));
      h += step(m > 0 ? 'Es ' + ok('creciente') : m < 0 ? 'Es ' + bad('decreciente') : 'It is constant');
      h += step('Angle with horizontal axis: ' + T('\\alpha=\\arctan(' + nt(m) + ')\\approx ' +
        nt(Math.atan(m) * 180 / Math.PI) + '^{\\circ}'));
      h += plot([{ type: 'fn', f: f }, { type: 'points', pts: [[0, n]], labels: true }], W0);
      return h;
    });
  };

  FN.rectados = function (root) {
    var out = shell(root, 'Applet · Line by two points', [
      'Given two points, the slope is $m=\\dfrac{y_{2}-y_{1}}{x_{2}-x_{1}}$, and with it you get the equation of the line.',
      'Examples: $(0,-1)$ and $(1,2)$ dan Pending $3$; $(-1,0)$ and $(0,2)$ dan Pending $2$.',
      'Make the two points the same abscissa. The applet warns: the line would be vertical and is not a function.',
      'Make them have the same ordered and you will get a horizontal line, zero slope.'
    ],
      '<div class="ap-row">' + mini('x1', 'x\u2081', 0) + mini('y1', 'y\u2081', -1) + mini('x2', 'x\u2082', 1) + mini('y2', 'y\u2082', 2) + '</div>');

    live(root, out, function () {
      var x1 = nv(root, 'x1'), y1 = nv(root, 'y1'), x2 = nv(root, 'x2'), y2 = nv(root, 'y2');
      var h = step('Points: ' + T('P_{1}\\left(' + nt(x1) + ',' + nt(y1) + '\\right)') + ' and ' +
        T('P_{2}\\left(' + nt(x2) + ',' + nt(y2) + '\\right)'));
      if (Math.abs(x2 - x1) < 1e-12) {
        return h + warnStep(bad('Vertical line') + ': ' + T('x=' + nt(x1)) +
          '. It is not a function, because to that single value of $x$ correspond infinite $y$.');
      }
      var m = snap((y2 - y1) / (x2 - x1)), n = snap(y1 - m * x1);
      h += step(key('Pending: ') + T('m=\\dfrac{' + nt(y2) + '-' + nt(y1) + '}{' + nt(x2) + '-' + nt(x1) + '}=' + qt(m)));
      h += step(key('Equation: ') + T('y=' + qt(m) + 'x+' + qt(n)));
      h += step('Distance between points: ' + T('d=\\sqrt{\\left(' + nt(x2 - x1) + '\\right)^{2}+\\left(' +
        nt(y2 - y1) + '\\right)^{2}}=' + nt(Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)))));
      h += plot([{ type: 'fn', f: function (x) { return m * x + n; } },
                 { type: 'points', pts: [[x1, y1], [x2, y2]], labels: true }], W0);
      return h;
    });
  };

  FN.cuadratica = function (root) {
    var out = shell(root, 'Applet · Quadratic function and vertex', [
      'The second degree polynomials, $f(x)=ax^{2}+bx+c$ with $a\\neq 0$, they are called <b>quadratic</b> and its graph is a parable.',
      'The vertex is in $x=-\\dfrac{b}{2a}$. If $a>0$ this is a minimum; yes $a<0$, a maximum. The larger the $|a|$, the more closed the branches.',
      'Example of the book: $f(x)=-x^{2}+4x-1$ has vertex in $(2,3)$, which is a maximum.',
      'Move $a$ past positive and negative values, and observe how the vertex changes from minimum to maximum.'
    ],
      '<div class="ap-row">' + mini('a', 'a', -1, 0.5) + mini('b', 'b', 4, 0.5) + mini('c', 'c', -1, 0.5) + '</div>');

    live(root, out, function () {
      var a = nv(root, 'a'), b = nv(root, 'b'), c = nv(root, 'c');
      if (Math.abs(a) < 1e-12) throw new Error('$a=0$ is not a quadratic function, but affine.');
      var f = function (x) { return a * x * x + b * x + c; };
      var vx = snap(-b / (2 * a)), vy = snap(f(vx)), D = b * b - 4 * a * c;
      var h = step('Function: ' + T('f(x)=' + qt(a) + 'x^{2}+' + qt(b) + 'x+' + qt(c)) + ' \u00b7 ' +
        key('Domain ') + T('\\mathbb{R}'));
      h += step(key('Vertex: ') + T('V\\left(-\\dfrac{b}{2a},\\ f\\left(-\\dfrac{b}{2a}\\right)\\right)=\\left(' +
        qt(vx) + ',\\ ' + qt(vy) + '\\right)') + ' \u00b7 ' + (a > 0 ? ok('minimum') : bad('maximum')));
      h += step(key('Route: ') + T(a > 0 ? '\\left[' + qt(vy) + ',+\\infty\\right)' : '\\left(-\\infty,' + qt(vy) + '\\right]'));
      h += step(key('Discriminant: ') + T('\\Delta=' + nt(D)) + ' ' + T('\\Rightarrow') + ' ' +
        (D > 1e-9 ? 'two cuts with horizontal axis' : Math.abs(D) <= 1e-9 ? 'tangent to the axis' : 'no cut'));
      if (D > 1e-9) {
        var r1 = snap((-b - Math.sqrt(D)) / (2 * a)), r2 = snap((-b + Math.sqrt(D)) / (2 * a));
        h += step('Cuts: ' + chip(T(nt(Math.min(r1, r2)))) + chip(T(nt(Math.max(r1, r2)))));
      }
      h += step('Axis of symmetry: the vertical line ' + T('x=' + qt(vx)) +
        '. Every parabola is symmetrical about that axis.');
      h += plot([{ type: 'fn', f: f }, { type: 'vline', x: vx, color: '#8e44ad' },
                 { type: 'points', pts: [[vx, vy]], labels: true }], W0);
      return h;
    });
  };

  FN.canonica = function (root) {
    var out = shell(root, 'Applet · Canonical form of the parable', [
      'Every parabola can be written as $f(x)=a\\left(x-h\\right)^{2}+k$, where $(h,k)$ is directly the vertex.',
      'Move $h$ and $k$: the shape does not change, it only moves. Move $a$: change the opening and orientation.',
      'Check the equivalence with the developed form shown by the applet.',
      'This script anticipates the transformations of functions: $h$ moves horizontally and $k$ vertically.'
    ], range('a', 'a', -3, 3, 1, 0.25) + range('h', 'h', -5, 5, 2, 0.5) + range('k', 'k', -5, 5, -3, 0.5));

    live(root, out, function () {
      var a = nv(root, 'a'), hh = nv(root, 'h'), k = nv(root, 'k');
      if (Math.abs(a) < 1e-12) throw new Error('with $a=0$ there is no parable.');
      var f = function (x) { return a * (x - hh) * (x - hh) + k; };
      var b = snap(-2 * a * hh), c = snap(a * hh * hh + k);
      var h = step(key('Canonical form: ') + T('f(x)=' + qt(a) + '\\left(x-' + qt(hh) + '\\right)^{2}+' + qt(k)));
      h += step(key('Developed form: ') + T('f(x)=' + qt(a) + 'x^{2}+' + qt(b) + 'x+' + qt(c)));
      h += step(key('Vertex: ') + chip(T('\\left(' + qt(hh) + ',\\ ' + qt(k) + '\\right)')) +
        ' ' + note('read directly, without calculating anything'));
      h += step('Cuts with horizontal axis: ' + (a * k < 0
        ? chip(T(nt(snap(hh - Math.sqrt(-k / a))))) + chip(T(nt(snap(hh + Math.sqrt(-k / a)))))
        : Math.abs(k) < 1e-12 ? chip(T(qt(hh))) + ' ' + note('(doble)') : bad('ninguno')));
      h += plot([{ type: 'fn', f: f }, { type: 'points', pts: [[hh, k]], labels: true }], W0);
      return h;
    });
  };

  FN.interlineal = function (root) {
    var out = shell(root, 'Applet · Linear Interpolation', [
      'If we know two points of a function whose expression we do not know, we can estimate intermediate values with $f(x)=y_{0}+\\dfrac{y_{1}-y_{0}}{x_{1}-x_{0}}\\left(x-x_{0}\\right)$.',
      'Example of the book with the Spanish population: in 1900 there were $18\\,617$ thousands of inhabitants and in 1920, $21\\,389$. Interpolating, in 1910 there would be $20\\,003$.',
      'If the order point falls <b>out</b> of the known interval, is no longer interpolation but <b>extrapolation</b>, and the applet warns.',
      'Try to estimate $\\sqrt{10}$ from $\\sqrt{9}=3$ and $\\sqrt{16}=4$, and compare with the actual value.'
    ],
      '<div class="ap-row">' + mini('x0', 'x\u2080', 1900) + mini('y0', 'y\u2080', 18617) + '</div>' +
      '<div class="ap-row">' + mini('x1', 'x\u2081', 1920) + mini('y1', 'y\u2081', 21389) + '</div>' +
      '<div class="ap-row">' + mini('x', 'estimated at x', 1910) + '</div>');

    live(root, out, function () {
      var x0 = nv(root, 'x0'), y0 = nv(root, 'y0'), x1 = nv(root, 'x1'), y1 = nv(root, 'y1'), x = nv(root, 'x');
      if (Math.abs(x1 - x0) < 1e-12) throw new Error('the two values of $x$ must be different.');
      var m = (y1 - y0) / (x1 - x0), y = y0 + m * (x - x0);
      var dentro = (x >= Math.min(x0, x1) && x <= Math.max(x0, x1));
      var h = step(key('Interpolation line: ') +
        T('f(x)=' + nt(y0) + '+\\dfrac{' + nt(y1) + '-' + nt(y0) + '}{' + nt(x1) + '-' + nt(x0) + '}\\left(x-' + nt(x0) + '\\right)'));
      h += step('Pending: ' + T('m=' + nt(m)) + ' ' + note('(average variation per unit)'));
      h += step(key('Estimate: ') + T('f(' + nt(x) + ')=' + nt(y)));
      h += step(dentro ? ok('It is interpolation') + ': the point is within the known range.'
        : warnStep('') && bad('It is extrapolation') + ': the point is outside the range, so the estimate is less reliable.');
      h += step(note('The closer the two known points are, the less error it is to assume that the function is a line.'));
      var w = { xmin: Math.min(x0, x1, x) - Math.abs(x1 - x0) * 0.3, xmax: Math.max(x0, x1, x) + Math.abs(x1 - x0) * 0.3,
                ymin: Math.min(y0, y1, y) - Math.abs(y1 - y0) * 0.3, ymax: Math.max(y0, y1, y) + Math.abs(y1 - y0) * 0.3 };
      h += plot([{ type: 'fn', f: function (t) { return y0 + m * (t - x0); } },
                 { type: 'points', pts: [[x0, y0], [x1, y1]], fill: '#2a76dd' },
                 { type: 'points', pts: [[x, y]], labels: true }], w);
      return h;
    });
  };

  FN.intercuadratica = function (root) {
    var out = shell(root, 'Applet · Quadratic interpolation', [
      'With <b>three</b> non-aligned points can be adjusted a parabola $f(x)=ax^{2}+bx+c$, imposing it to go through all three.',
      'That forces you to solve a system of three equations with three unknowns, just what you learned with Gauss’ method.',
      'Try a company’s profits: $(2017,12315)$, $(2019,16240)$, $(2021,23230)$, and estimate 2018.',
      'Compare the result with the linear interpolation between the two closest points: they almost never match.'
    ],
      '<div class="ap-row">' + mini('x0', 'x\u2080', 2017) + mini('y0', 'y\u2080', 12315) + '</div>' +
      '<div class="ap-row">' + mini('x1', 'x\u2081', 2019) + mini('y1', 'y\u2081', 16240) + '</div>' +
      '<div class="ap-row">' + mini('x2', 'x\u2082', 2021) + mini('y2', 'y\u2082', 23230) + '</div>' +
      '<div class="ap-row">' + mini('x', 'estimated at x', 2018) + '</div>');

    live(root, out, function () {
      var X = [nv(root, 'x0'), nv(root, 'x1'), nv(root, 'x2')];
      var Y = [nv(root, 'y0'), nv(root, 'y1'), nv(root, 'y2')];
      var x = nv(root, 'x');
      var d = (X[0] - X[1]) * (X[0] - X[2]) * (X[1] - X[2]);
      if (Math.abs(d) < 1e-9) throw new Error('the three values of $x$ must be different.');
      /* Lagrange desarrollado */
      function L(i) {
        var j = (i + 1) % 3, k = (i + 2) % 3;
        return Y[i] / ((X[i] - X[j]) * (X[i] - X[k]));
      }
      var a = L(0) + L(1) + L(2);
      var b = -(L(0) * (X[1] + X[2]) + L(1) * (X[2] + X[0]) + L(2) * (X[0] + X[1]));
      var c = L(0) * X[1] * X[2] + L(1) * X[2] * X[0] + L(2) * X[0] * X[1];
      var f = function (t) { return a * t * t + b * t + c; };
      var h = step(key('System to be solved: ') + TD('\\left\\{\\begin{array}{l}' +
        X.map(function (xi, i) {
          return nt(Y[i]) + '=a\\cdot ' + nt(xi) + '^{2}+b\\cdot ' + nt(xi) + '+c';
        }).join('\\\\') + '\\end{array}\\right.'));
      h += step(key('Solution: ') + T('a=' + nt(a)) + ', ' + T('b=' + nt(b)) + ', ' + T('c=' + nt(c)));
      h += step(key('Interpolation Parable: ') + T('f(x)=' + nt(a) + 'x^{2}+' + nt(b) + 'x+' + nt(c)));
      h += step(key('Estimate: ') + T('f(' + nt(x) + ')=' + nt(f(x))));
      h += step('Check on the three given points: ' + X.map(function (xi, i) {
        return T(nt(f(xi))) + ' in front of ' + T(nt(Y[i]));
      }).join(' \u00b7 ') + ' ' + ok('(coinciden)'));
      var xs = X.concat([x]), ys = Y.concat([f(x)]);
      var w = { xmin: Math.min.apply(null, xs) - 1, xmax: Math.max.apply(null, xs) + 1,
                ymin: Math.min.apply(null, ys) * 0.9, ymax: Math.max.apply(null, ys) * 1.1 };
      h += plot([{ type: 'fn', f: f }, { type: 'points', pts: X.map(function (xi, i) { return [xi, Y[i]]; }), fill: '#2a76dd' },
                 { type: 'points', pts: [[x, f(x)]], labels: true }], w);
      return h;
    });
  };

  /* =================================================================
     8. APPLETS · RACIONALES, RADICALES, INVERSA, TROZOS, ABSOLUTO
     ================================================================= */

  FN.racional = function (root) {
    var out = shell(root, 'Applet · Rational and asymptote functions', [
      'A rational function is a ratio of polynomials. The basic case is the <b>inverse proportionality</b>, $f(x)=\\dfrac{k}{x}$, whose graph is a hyperbola.',
      'His domain is $\\mathbb{R}-\\{0\\}$: in $x=0$ there is a <b> vertical asymptote </b>. And growing up $|x|$ the function approaches $y=0$: there is one <b>horizontal asymptote</b>.',
      'With $k>0$ the graph occupies the first and third quadrant; with $k<0$, the second and the fourth. It is also an odd function.',
      'With the sliders $p$ and $q$ work $f(x)=\\dfrac{k}{x-p}+q$: the vertical asymptote passes to $x=p$ and the horizontal a $y=q$.'
    ], range('k', 'k', -6, 6, 2, 0.5) + range('p', 'p', -5, 5, 0, 0.5) + range('q', 'q', -5, 5, 0, 0.5));

    live(root, out, function () {
      var k = nv(root, 'k'), p = nv(root, 'p'), q = nv(root, 'q');
      if (Math.abs(k) < 1e-12) throw new Error('with $k=0$ the function is constant and there is no hyperbola.');
      var f = function (x) { return Math.abs(x - p) < 1e-12 ? NaN : k / (x - p) + q; };
      var h = step('Function: ' + T('f(x)=\\dfrac{' + qt(k) + '}{x-' + qt(p) + '}+' + qt(q)));
      h += step(key('Domain: ') + T('\\mathbb{R}-\\left\\{' + qt(p) + '\\right\\}'));
      h += step(key('Vertical asymptote: ') + T('x=' + qt(p)) + ' \u00b7 ' +
        key('Horizontal asymptote: ') + T('y=' + qt(q)));
      h += step(key('Route: ') + T('\\mathbb{R}-\\left\\{' + qt(q) + '\\right\\}'));
      h += step('Monotony: ' + (k > 0 ? bad('decreciente') + ' in each branch' : ok('creciente') + ' in each branch') +
        '. ' + note('It is never increasing or decreasing in the whole domain, because the domain is split.'));
      if (Math.abs(p) < 1e-12 && Math.abs(q) < 1e-12) {
        h += step('With ' + T('p=q=0') + ' the function is ' + ok('impar') + ', symmetrical with respect to the origin, and does not cut the axes.');
      }
      h += plot([{ type: 'fn', f: f }, { type: 'vline', x: p }, { type: 'hline', y: q }], W0);
      return h;
    });
  };

  FN.radical = function (root) {
    var out = shell(root, 'Applet · Functions with radicals', [
      'In $f(x)=\\sqrt[n]{g(x)}$ the domain depends on the parity of the index: yes $n$ is <b>pair</b>, we must demand $g(x)\\geq 0$; if it is <b>odd</b>, the domain is of $g$.',
      'Examples with even index: <code>x - 1</code> domain Name $[1,+\\infty)$; <code>x^2-1</code> da $(-\\infty,-1]\\cup[1,+\\infty)$; <code>x^2+1</code> give it all $\\mathbb{R}$.',
      'Change the index to odd with the same radicand and observe that the domain widens to all $\\mathbb{R}$.',
      'Remember: with even index only the root is taken <b>positive</b>. If both were taken, each $x$ would have two images and would not be a function.'
    ], rowText('g', 'radicando g(x) =', 'x^2-1') +
       '<div class="ap-row"><label class="ap-lab">index</label><select class="ap-sel" data-role="n">' +
       '<option value="2">2, par</option><option value="3">3, impar</option></select></div>');

    live(root, out, function () {
      var src = val(root, 'g'), g = compile(src), n = parseInt(val(root, 'n'), 10);
      var f = n === 2
        ? function (x) { var v = safe(g, x); return (isNaN(v) || v < 0) ? NaN : Math.sqrt(v); }
        : function (x) { var v = safe(g, x); return isNaN(v) ? NaN : Math.cbrt(v); };
      var w = { xmin: -8, xmax: 8, ymin: -4, ymax: 6 };
      var pts = scan(f, w.xmin, w.xmax, 2000), gp = gaps(pts);
      var h = step('Function: ' + T('f(x)=' + (n === 2 ? '\\sqrt{' : '\\sqrt[3]{') + toTex(src) + '}'));
      h += step(key('Condition: ') + (n === 2
        ? 'the index is even, then you have to solve ' + T(toTex(src) + '\\geq 0')
        : 'the index is odd, so there is no new restriction'));
      h += step(key('Undefined areas detected: ') + (gp.length
        ? gp.map(function (r) { return T('\\left(' + nt(snap(r.a)) + ',\\ ' + nt(snap(r.b)) + '\\right)'); }).join(' \u00b7 ')
        : ok('none, the domain is the whole range explored')));
      var r = rangeOf(pts);
      if (r) h += step(key('Observed route: ') + T('\\left[' + nt(snap(r.min)) + ',\\ ' + nt(snap(r.max)) + '\\right]'));
      h += plot([{ type: 'fn', f: f, color: '#2a9d8f' },
                 { type: 'fn', f: g, color: '#cbd5e1', dash: true }], w);
      h += step(note('In discontinuous gray, the radicand. Where it lies below the axis and the index is even, the function disappears.'));
      return h;
    });
  };

  FN.inversa = function (root) {
    var out = shell(root, 'Applet · Inverse function', [
      'The reverse $f^{-1}$ undoes what it does $f$: if $f(a)=b$, then $f^{-1}(b)=a$.',
      'It is calculated by writing $y=f(x)$, exchanging $x$ for $y$ and clearing. The graphs of $f$ and $f^{-1}$ are symmetrical with respect to the line $y=x$.',
      'Prepared cases: $3x+9$, whose inverse is $\\tfrac{1}{3}x-3$; $\\sqrt{x+2}$, whose inverse is $x^{2}-2$; $\\dfrac{5x}{2x-1}$, whose inverse is $\\dfrac{x}{2x-5}$.',
      'In the end, the domain of $f^{-1}$ is the path of $f$. Check it with the square root.'
    ],
      '<div class="ap-row"><label class="ap-lab">Function</label><select class="ap-sel" data-role="c">' +
      '<option value="lin">f(x) = 3x + 9</option>' +
      '<option value="rai">f(x) = \u221a(x+2)</option>' +
      '<option value="rac">f(x) = 5x / (2x-1)</option>' +
      '<option value="cua">f(x) = x^2, with x ≥ 0</option></select></div>');

    live(root, out, function () {
      var c = val(root, 'c'), f, fi, tf, ti, pasos, dom;
      if (c === 'lin') {
        f = function (x) { return 3 * x + 9; };
        fi = function (x) { return x / 3 - 3; };
        tf = '3x+9'; ti = '\\dfrac{1}{3}x-3';
        pasos = ['y=3x+9', 'x=3y+9', 'y=\\dfrac{x-9}{3}=\\dfrac{1}{3}x-3'];
        dom = 'Domain and route of the two: ' + T('\\mathbb{R}');
      } else if (c === 'rai') {
        f = function (x) { return x < -2 ? NaN : Math.sqrt(x + 2); };
        fi = function (x) { return x < 0 ? NaN : x * x - 2; };
        tf = '\\sqrt{x+2}'; ti = 'x^{2}-2';
        pasos = ['y=\\sqrt{x+2}', 'x=\\sqrt{y+2}', 'x^{2}=y+2', 'y=x^{2}-2'];
        dom = T('\\text{Dom}(f)=\\left[-2,+\\infty\\right)') + ' and ' + T('\\text{Im}(f)=\\left[0,+\\infty\\right)') +
          'which is exactly the domain of the inverse.';
      } else if (c === 'rac') {
        f = function (x) { return Math.abs(2 * x - 1) < 1e-12 ? NaN : 5 * x / (2 * x - 1); };
        fi = function (x) { return Math.abs(2 * x - 5) < 1e-12 ? NaN : x / (2 * x - 5); };
        tf = '\\dfrac{5x}{2x-1}'; ti = '\\dfrac{x}{2x-5}';
        pasos = ['y=\\dfrac{5x}{2x-1}', 'x=\\dfrac{5y}{2y-1}', 'x\\left(2y-1\\right)=5y', 'y\\left(2x-5\\right)=x', 'y=\\dfrac{x}{2x-5}'];
        dom = T('\\text{Dom}(f)=\\mathbb{R}-\\left\\{\\tfrac{1}{2}\\right\\}') + ' and ' +
          T('\\text{Dom}(f^{-1})=\\mathbb{R}-\\left\\{\\tfrac{5}{2}\\right\\}');
      } else {
        f = function (x) { return x < 0 ? NaN : x * x; };
        fi = function (x) { return x < 0 ? NaN : Math.sqrt(x); };
        tf = 'x^{2}'; ti = '\\sqrt{x}';
        pasos = ['y=x^{2}', 'x=y^{2}', 'y=\\sqrt{x}'];
        dom = 'Without the restriction ' + T('x\\geq 0') + ', the function ' + T('x^{2}') +
          ' would not be injective and would not have inverse.';
      }
      var h = step('Function: ' + T('f(x)=' + tf));
      h += step(key('Process: ') + pasos.map(function (p) { return T(p); }).join(' ' + T('\\longrightarrow') + ' '));
      h += step(key('Reverse: ') + T('f^{-1}(x)=' + ti));
      h += step(dom);
      h += step('Check at a point: ' + T('f(2)=' + nt(safe(f, 2))) + ' and ' +
        T('f^{-1}\\left(' + nt(safe(f, 2)) + '\\right)=' + nt(safe(fi, safe(f, 2)))) + ' ' + ok('(back to 2)'));
      h += plot([{ type: 'fn', f: f, color: '#2a76dd' }, { type: 'fn', f: fi, color: '#2a9d8f' },
                 { type: 'fn', f: function (x) { return x; }, color: '#cbd5e1', dash: true }],
        { xmin: -6, xmax: 8, ymin: -6, ymax: 8 });
      h += step(note('In blue $f$, in green its inverse and in gray the line $y=x$, which acts as a mirror.'));
      return h;
    });
  };

  FN.trozos = function (root) {
    var out = shell(root, 'Applet · Part-defined functions', [
      'Many real situations need several expressions depending on the interval you are in $x$: fees, taxes, shipping.',
      'Define three sections and the two cut points. The applet evaluates each slice and checks whether the function <b> fits</b> at the borders.',
      'Book Example: $x^{2}$ if $x\\leq 1$, $0{,}5x$ if $1\\lt x\\leq 4$, and $\\log_{2}x$ if $x>4$. Test <code>x^2</code>, <code>0.5x</code>, <code>log(x)/log(2)</code>.',
      'Other: $2$ if $x<-2$, <code>x^2-7</code> if $-2\\leq x\\leq 0$, and <code>-7-x</code> if $x>0$.'
    ],
      rowText('f1', 'tramo 1', 'x^2') +
      '<div class="ap-row">' + mini('c1', 'up to x =', 1, 0.5) + '</div>' +
      rowText('f2', 'tramo 2', '0.5x') +
      '<div class="ap-row">' + mini('c2', 'up to x =', 4, 0.5) + '</div>' +
      rowText('f3', 'tramo 3', 'log(x)/log(2)'));

    live(root, out, function () {
      var f1 = compile(val(root, 'f1')), f2 = compile(val(root, 'f2')), f3 = compile(val(root, 'f3'));
      var c1 = nv(root, 'c1'), c2 = nv(root, 'c2');
      if (!(c2 > c1)) throw new Error('the second cut-off point should be greater than the first.');
      var F = function (x) { return x <= c1 ? safe(f1, x) : x <= c2 ? safe(f2, x) : safe(f3, x); };
      var h = step(TD('f(x)=\\left\\{\\begin{array}{ll}' +
        toTex(val(root, 'f1')) + ' & \\text{if } x\\leq ' + nt(c1) + '\\\\' +
        toTex(val(root, 'f2')) + ' & \\text{if } ' + nt(c1) + '\\lt x\\leq ' + nt(c2) + '\\\\' +
        toTex(val(root, 'f3')) + ' & \\text{if } x>' + nt(c2) + '\\end{array}\\right.'));
      [[c1, f1, f2], [c2, f2, f3]].forEach(function (p) {
        var izq = safe(p[1], p[0]), der = safe(p[2], p[0]);
        h += step('At the Border ' + T('x=' + nt(p[0])) + ': the left section is worth ' + T(nt(izq)) +
          ' and the law is worth ' + T(nt(der)) + ' ' + T('\\Rightarrow') + ' ' +
          (Math.abs(izq - der) < 1e-6 ? ok('fit, the graph doesn\'t jump') : bad('there\'s a jump')));
      });
      var xs = [c1 - 1, c1, (c1 + c2) / 2, c2, c2 + 1];
      h += '<table class="ap-tbl"><tr><th>' + T('x') + '</th>' + xs.map(function (x) { return '<th>' + T(nt(x)) + '</th>'; }).join('') + '</tr>' +
        '<tr><td>' + T('f(x)') + '</td>' + xs.map(function (x) {
          var y = F(x); return '<td>' + (isNaN(y) ? bad('\u2014') : T(nt(y))) + '</td>';
        }).join('') + '</tr></table>';
      h += plot([{ type: 'fn', f: F }, { type: 'vline', x: c1, color: '#cbd5e1' }, { type: 'vline', x: c2, color: '#cbd5e1' }],
        { xmin: -6, xmax: 10, ymin: -6, ymax: 8 });
      return h;
    });
  };

  FN.absoluto = function (root) {
    var out = shell(root, 'Applet · Absolute value function', [
      'The absolute value is a piecewise function: $|x|=x$ if $x\\geq 0$ and $|x|=-x$ if $x<0$. Its graph is two ray lines that meet at the origin.',
      'Compare two different transformations. $|f(x)|$ reflects up the negative part. $f(|x|)$ copies the right side to the left.',
      'Try <code>x-2</code>, <code>x^2-4</code> and <code>x^3</code>. With the cubic, the difference between the two transformations is spectacular.',
      'Conclusion: $|f(x)|$ is never negative, and $f(|x|)$ is always an even function.'
    ], rowText('f', 'f(x) =', 'x^2-4'));

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src);
      var g1 = function (x) { var v = safe(f, x); return isNaN(v) ? NaN : Math.abs(v); };
      var g2 = function (x) { return safe(f, Math.abs(x)); };
      var h = step('Base function: ' + T('f(x)=' + toTex(src)));
      h += step(key('In blue ') + T('f(x)') + ', ' + key('in red ') + T('\\left|f(x)\\right|') + ', ' +
        key('in green ') + T('f\\left(|x|\\right)'));
      var tabla = [-3, -1, 1, 3].map(function (x) {
        return '<tr><td>' + nt(x) + '</td><td>' + nt(safe(f, x)) + '</td><td>' + nt(g1(x)) + '</td><td>' + nt(g2(x)) + '</td></tr>';
      }).join('');
      h += '<table class="ap-tbl"><tr><th>' + T('x') + '</th><th>' + T('f(x)') + '</th><th>' +
        T('|f(x)|') + '</th><th>' + T('f(|x|)') + '</th></tr>' + tabla + '</table>';
      h += step(T('\\left|f(x)\\right|') + ' is obtained by reflecting with respect to the horizontal axis the part of the graph that was below.');
      h += step(T('f\\left(|x|\\right)') + ' is obtained by erasing the left side and substituting it with the reflection of the right. That is why it always turns out ' + ok('par') + '.');
      h += plot([{ type: 'fn', f: f, color: '#2a76dd', dash: true },
                 { type: 'fn', f: g1, color: '#e63946' },
                 { type: 'fn', f: g2, color: '#2a9d8f' }], W0);
      return h;
    });
  };

  FN.parteentera = function (root) {
    var out = shell(root, 'Applet · Whole part function', [
      'The whole part assigns to each number the greater integer less than or equal to it. It is a piecewise function with infinite constant spans.',
      'Appears in tranche fees. Example of the book: a supermarket gives a voucher of $5$ euros for each $40$ purchase, which is modeled on $f(x)=5\\left[\\dfrac{x}{40}\\right]$.',
      'Change the voucher and tranche and check how much a customer receives based on their purchase.',
      'The decimal part is obtained as $x-[x]$, and is a periodic period function $1$.'
    ],
      '<div class="ap-row">' + mini('v', 'vale', 5) + mini('t', 'for each', 40) + mini('x', 'compra', 95) + '</div>');

    live(root, out, function () {
      var v = nv(root, 'v'), t = nv(root, 't'), x = nv(root, 'x');
      if (!(t > 0)) throw new Error('the tranche must be positive.');
      var f = function (u) { return v * Math.floor(u / t); };
      var h = step('Model: ' + T('f(x)=' + nt(v) + '\\left[\\dfrac{x}{' + nt(t) + '}\\right]'));
      h += step('With a purchase of ' + T(nt(x)) + ': ' + T('\\left[\\dfrac{' + nt(x) + '}{' + nt(t) + '}\\right]=' +
        nt(Math.floor(x / t))) + ', then receive ' + chip(T(nt(f(x)))));
      h += step(note('Look at the jump: until ' + T(nt(Math.ceil(x / t) * t)) +
        ' does not increase the voucher. Buying one more euro may not change anything, or change everything.'));
      h += plot([{ type: 'fn', f: f, color: '#8e44ad' }],
        { xmin: 0, xmax: Math.max(4 * t, x * 1.3), ymin: -v, ymax: f(Math.max(4 * t, x * 1.3)) + 2 * v });
      return h;
    });
  };

  /* =================================================================
     9. APPLETS · OPERACIONES, COMPOSICION, TRANSFORMACIONES
     ================================================================= */

  FN.operaciones = function (root) {
    var out = shell(root, 'Applet · Function operations', [
      'You can add, subtract, multiply, and divide functions point by point. The result domain is the <b>intersection</b> of the domains.',
      'In the quotient there is an extra condition: you also have to remove the points where the divisor cancels.',
      'Example of the book: $f(x)=x^{2}-2x$ and $g(x)=\\dfrac{3}{x}$. Check that $(f\\cdot g)(x)=3x-6$ and that $(f\\cdot g)(2)=0$.',
      'Also try <code>sqrt(x)</code> with <code>x/(x+1)</code> and look for trouble spots.'
    ], rowText('f', 'f(x) =', 'x^2-2x') + rowText('g', 'g(x) =', '3/x') +
       '<div class="ap-row">' + mini('x0', 'evaluate in x', 2, 0.5) +
       '<label class="ap-lab">operation</label><select class="ap-sel" data-role="op">' +
       '<option value="+">f + g</option><option value="-">f - g</option>' +
       '<option value="*">f \u00b7 g</option><option value="/">f / g</option></select></div>');

    live(root, out, function () {
      var f = compile(val(root, 'f')), g = compile(val(root, 'g')), op = val(root, 'op'), x0 = nv(root, 'x0');
      var H = function (x) {
        var a = safe(f, x), b = safe(g, x);
        if (isNaN(a) || isNaN(b)) return NaN;
        return op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b
          : (Math.abs(b) < 1e-12 ? NaN : a / b);
      };
      var simb = op === '+' ? '+' : op === '-' ? '-' : op === '*' ? '\\cdot' : '/';
      var h = step('Functions: ' + T('f(x)=' + toTex(val(root, 'f'))) + ' and ' + T('g(x)=' + toTex(val(root, 'g'))));
      h += step(key('Operation: ') + T('\\left(f' + simb + 'g\\right)(x)=f(x)' + simb + 'g(x)'));
      var a0 = safe(f, x0), b0 = safe(g, x0), y0 = H(x0);
      h += step('En ' + T('x=' + nt(x0)) + ': ' + T('f=' + nt(a0)) + ', ' + T('g=' + nt(b0)) + ' ' +
        T('\\Rightarrow') + ' ' + (isNaN(y0) ? bad('does not exist') : chip(T(nt(y0)))));
      h += step(key('Domain of the result: ') + T('\\text{Dom}(f)\\cap\\text{Dom}(g)') +
        (op === '/' ? ', also removing the points where ' + T('g(x)=0') : ''));
      if (op === '/') {
        var zg = zeros(g, -8, 8);
        h += step('Zeros ' + T('g') + ' detectados: ' + (zg.length
          ? zg.map(function (v) { return chip(T(nt(v)), true); }).join('') : 'none in the window'));
      }
      h += plot([{ type: 'fn', f: f, color: '#cbd5e1', dash: true },
                 { type: 'fn', f: g, color: '#94a3b8', dash: true },
                 { type: 'fn', f: H, color: '#2a76dd' },
                 isNaN(y0) ? null : { type: 'points', pts: [[x0, y0]], labels: true }], W0);
      h += step(note('In gray, the two starting functions; in blue, the result of the operation.'));
      return h;
    });
  };

  FN.composicion = function (root) {
    var out = shell(root, 'Applet · Composition of functions', [
      'To compose is to apply one function to the result of another: $\\left(g\\circ f\\right)(x)=g\\left(f(x)\\right)$. First act $f$ and then $g$.',
      'Order matters, and the two compositions almost never coincide. Check it out with <code>x+1</code> and <code>x^2</code>.',
      'Test $f(x)=$<code>x-3</code> with $g(x)=$<code>sqrt(x)</code>. The composition $g\\circ f$ only exists where $f(x)\\geq 0$.',
      'A special case: if $g$ is the inverse of $f$, then $\\left(g\\circ f\\right)(x)=x$. Test <code>3x+9</code> with <code>x/3-3</code>.'
    ], rowText('f', 'f(x) =', 'x-3') + rowText('g', 'g(x) =', 'sqrt(x)') +
       '<div class="ap-row">' + mini('x0', 'follow the value x', 7, 0.5) + '</div>');

    live(root, out, function () {
      var f = compile(val(root, 'f')), g = compile(val(root, 'g')), x0 = nv(root, 'x0');
      var gf = function (x) { var v = safe(f, x); return isNaN(v) ? NaN : safe(g, v); };
      var fg = function (x) { var v = safe(g, x); return isNaN(v) ? NaN : safe(f, v); };
      var a = safe(f, x0), b = isNaN(a) ? NaN : safe(g, a);
      var h = step('Functions: ' + T('f(x)=' + toTex(val(root, 'f'))) + ' and ' + T('g(x)=' + toTex(val(root, 'g'))));
      h += step(key('Tour of value: ') + T(nt(x0)) + ' ' + T('\\xrightarrow{\\ f\\ }') + ' ' +
        (isNaN(a) ? bad('does not exist') : T(nt(a))) + ' ' + T('\\xrightarrow{\\ g\\ }') + ' ' +
        (isNaN(b) ? bad('does not exist') : chip(T(nt(b)))));
      h += step(key('Condition of existence: ') + 'for it to exist ' + T('\\left(g\\circ f\\right)(x)') +
        ', the value ' + T('f(x)') + ' it belongs to the domain of ' + T('g') + '.');
      var c1 = gf(2), c2 = fg(2);
      h += step('Comparison of order in ' + T('x=2') + ': ' + T('\\left(g\\circ f\\right)(2)=' + nt(c1)) +
        ' in front of ' + T('\\left(f\\circ g\\right)(2)=' + nt(c2)) + ' ' +
        (Math.abs(c1 - c2) < 1e-9 ? note('(They agree on this point, but it doesn’t always have to happen)')
                                  : ok('(other: order matters)')));
      h += plot([{ type: 'fn', f: f, color: '#cbd5e1', dash: true },
                 { type: 'fn', f: g, color: '#94a3b8', dash: true },
                 { type: 'fn', f: gf, color: '#2a76dd' },
                 { type: 'fn', f: fg, color: '#e63946' }], W0);
      h += step(note('In blue ' + T('g\\circ f') + ' and in red ' + T('f\\circ g') + '. In gray, the original functions.'));
      return h;
    });
  };

  FN.transformaciones = function (root) {
    var out = shell(root, 'Applet · Elementary transformations', [
      'The graph of $f$ is obtained without calculating tables: $f(x)+k$ translates vertically, $f(x-h)$ translates horizontally, $-f(x)$ reflects with respect to the horizontal axis and $f(-x)$ with respect to the vertical.',
      'Beware of the horizontal sign: $f(x-h)$ with $h>0$ move to LA <b>right</b>, even if the sign is less. This is the most repeated mistake on the subject.',
      'The factor $a$ multiplies the height: with $|a|>1$ it stretches, with $0<|a|<1$ it achata, and with $a<0$ it reflects.',
      'Book Example: from $f(x)=x^{2}-2x+1$ get $x^{2}-2x+3$, $x^{2}-2x-2$ and $\\left(x-1\\right)^{2}-2\\left(x-1\\right)+1$.'
    ], rowText('f', 'f(x) =', 'x^2') +
       range('a', 'factor a', -3, 3, 1, 0.25) +
       range('h', 'translation h', -5, 5, 0, 0.5) +
       range('k', 'translation k', -5, 5, 0, 0.5) +
       '<div class="ap-row"><label class="ap-lab">reflejar x</label><select class="ap-sel" data-role="rx">' +
       '<option value="1">no</option><option value="-1">yes, f(-x)</option></select></div>');

    live(root, out, function () {
      var f = compile(val(root, 'f')), a = nv(root, 'a'), hh = nv(root, 'h'), k = nv(root, 'k');
      var rx = parseFloat(val(root, 'rx'));
      var G = function (x) { var v = safe(f, rx * (x - hh)); return isNaN(v) ? NaN : a * v + k; };
      var h = step(key('Base: ') + T('f(x)=' + toTex(val(root, 'f'))));
      h += step(key('Transformed: ') + T('g(x)=' + qt(a) + '\\,f\\left(' + (rx < 0 ? '-' : '') +
        '\\left(x-' + qt(hh) + '\\right)\\right)+' + qt(k)));
      var desc = [];
      if (Math.abs(hh) > 1e-9) desc.push('horizontal Translation of ' + nt(Math.abs(hh)) + ' units towards the ' + (hh > 0 ? 'right' : 'left'));
      if (Math.abs(k) > 1e-9) desc.push('vertical Translation of ' + nt(Math.abs(k)) + ' units to ' + (k > 0 ? 'up' : 'down'));
      if (Math.abs(a - 1) > 1e-9) desc.push((a < 0 ? 'the horizontal axis and ' : '') +
        (Math.abs(a) > 1 ? 'estiramiento' : 'achatamiento') + ' vertical Factor ' + nt(Math.abs(a)));
      if (rx < 0) desc.push('reflection on the vertical axis');
      h += step(key('Reading: ') + (desc.length ? desc.join('; ') + '.' : 'no transformation, ' + T('g=f') + '.'));
      h += step('Control at a point: ' + T('f(1)=' + nt(safe(f, 1))) + ' and ' + T('g(' + nt(1 + hh) + ')=' + nt(G(1 + hh))));
      h += plot([{ type: 'fn', f: f, color: '#cbd5e1', dash: true }, { type: 'fn', f: G, color: '#2a76dd' }], W0);
      h += step(note('In discontinuous gray the original function, in blue the transform.'));
      return h;
    });
  };

  FN.diagnostico = function (root) {
    var out = shell(root, 'Applet · Module diagnostics', [
      'Applet Service: Checks KaTeX, the expression compiler and the drawing.',
      'Write any expression to see how the engine interprets it.'
    ], rowText('f', 'prueba', 'sqrt(x^2-1)/(x-3)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src);
      var h = step('KaTeX: ' + (window.katex ? ok('cargado') : bad('not loaded')) + ' \u00b7 autorenderizado: ' +
        (window.renderMathInElement ? ok('disponible') : bad('not available')));
      h += step('Compiler: ' + ok('correcto') + ' · translation to LaTeX: ' + T(toTex(src)));
      h += step('Values: ' + [-2, 0, 2, 4].map(function (x) {
        var y = safe(f, x);
        return T('f(' + x + ')=' + (isNaN(y) ? '\\text{does not exist}' : nt(y)));
      }).join(' \u00b7 '));
      h += step('Proof of Notation: ' + T('\\dfrac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}') + ', ' +
        T('\\left(-\\infty,-1\\right]\\cup\\left[1,+\\infty\\right)') + ', ' + T('f^{-1}(x)') + ', ' +
        T('\\left(g\\circ f\\right)(x)'));
      h += plot([{ type: 'fn', f: f }], W0);
      return h;
    });
  };

  /* =================================================================
     10. ARRANQUE
     ================================================================= */

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-fn]'), function (node) {
      var k = node.getAttribute('data-applet-fn');
      if (typeof FN[k] === 'function') {
        try { FN[k](node); }
        catch (e) {
          node.classList.add('applet');
          node.innerHTML = errBox('the applet «' + k + '» could not start: ' + (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = errBox('there is no applet with the key «' + k + '\u00bb.');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 0);
  }

  window.FNAPP = {
    compile: compile, eval: safe, gaps: gaps, range: rangeOf,
    zeros: zeros, symmetry: symmetry, plot: plot, applets: FN
  };
})();
