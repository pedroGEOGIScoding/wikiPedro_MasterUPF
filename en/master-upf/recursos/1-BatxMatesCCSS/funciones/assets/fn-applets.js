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

  function errBox(m) { return '<div class="ap-err">Warning: ' + m + '</div>'; }
  function step(h) { return '<div class="ap-step">' + h + '</div>'; }
  function warnStep(h) { return '<div class="ap-step ap-warn">' + h + '</div>'; }
  function key(t) { return '<span class="ap-key">' + t + '</span>'; }
  /* resultado destacado, con el mismo formato que los applets de 2.º */
  function destaca(valor, etiqueta) {
    return '<div class="ap-res"><span class="ap-res-num">' + valor + '</span><span class="ap-res-lab">' + etiqueta + '</span></div>';
  }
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
    return Number.isInteger(r) ? String(r) : String(r).replace('.', '.');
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
    var bueno = window.MX && MX.texExpr(src);
    if (bueno) return bueno;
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

  /* TOL solo es positiva al evaluar en un extremo calculado numéricamente (p. ej. ±√2):
     allí un resultado como 4·10⁻¹⁶ es en realidad un cero */
  var TOL = 0;
  function cero(v) { return TOL && Math.abs(v) < TOL ? 0 : v; }
  function uno(v) { return TOL && Math.abs(Math.abs(v) - 1) < TOL ? Math.sign(v) : v; }

  var FUNCS = {
    sqrt: function (v) { v = cero(v); return v < 0 ? NaN : Math.sqrt(v); },
    cbrt: function (v) { return Math.cbrt(cero(v)); },
    abs: Math.abs,
    ln: function (v) { v = cero(v); return v <= 0 ? NaN : Math.log(v); },
    log: function (v) { v = cero(v); return v <= 0 ? NaN : Math.log10(v); },
    log2: function (v) { v = cero(v); return v <= 0 ? NaN : Math.log2(v); },
    exp: Math.exp,
    sin: Math.sin, cos: Math.cos,
    tan: function (v) { return TOL && Math.abs(Math.cos(v)) < TOL ? NaN : Math.tan(v); },
    asin: function (v) { return Math.asin(uno(v)); }, acos: function (v) { return Math.acos(uno(v)); }, atan: Math.atan,
    floor: Math.floor, round: Math.round, sign: Math.sign
  };

  /* Con ex = true responde a «¿existe f(x)?»: un resultado enorme (desbordamiento) o diminuto
     sigue siendo un valor. f.ex es esa versión y f.dens, los denominadores de la expresión. */
  function compile(src, ex) {
    var s = window.mxAlias(src).replace(/\s+/g, '').replace(/,/g, '.');
    if (!s) throw new Error('the expression is empty.');
    var i = 0, dens = [];
    function sat(v) { return !ex ? v : v === Infinity ? 1e300 : v === -Infinity ? -1e300 : v; }
    function suma(a, b) { return a + b; }
    function resta(a, b) { return a - b; }
    function por(a, b) { var r = a * b; return ex && r === 0 && a && b ? 1e-300 : r; }
    function entre(a, b) { return (ex ? b === 0 || (TOL && Math.abs(b) < TOL) : Math.abs(b) < Math.max(1e-14, TOL)) ? NaN : a / b; }

    function expr() {
      var v = term();
      for (;;) {
        if (s[i] === '+') { i++; v = bin(v, term(), suma); }
        else if (s[i] === '-') { i++; v = bin(v, term(), resta); }
        else return v;
      }
    }
    function term() {
      var v = unary();
      for (;;) {
        if (s[i] === '*') { i++; v = bin(v, unary(), por); }
        else if (s[i] === '/') {
          i++;
          var d = unary();
          dens.push(d);
          v = bin(v, d, entre);
        }
        else if (i < s.length && /[0-9x(a-z]/i.test(s[i]) && s[i] !== 'e' || (s[i] === 'e' && !/[0-9]/.test(s[i - 1] || ''))) {
          /* producto implicito: 2x, 3(x+1), xsqrt(x) */
          if (/[0-9x(a-z]/i.test(s[i])) { v = bin(v, unary(), por); }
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
        if (e(0.5) < 0) dens.push(b);              /* x^(-1), (x-1)^(-2)… */
        return function (x) {
          var bb = cero(b(x)), ee = e(x), r;
          if (bb < 0 && !Number.isInteger(ee)) return NaN;
          if (bb === 0 && ee < 0) return NaN;
          r = Math.pow(bb, ee);
          return ex && r === 0 && bb ? 1e-300 : sat(r);
        };
      }
      return b;
    }
    function atom() {
      if (s[i] === '(') {
        i++;
        var v = expr();
        if (s[i] !== ')') throw new Error('a closing parenthesis is missing.');
        i++;
        return v;
      }
      if (s[i] === '|') {
        i++;
        var w = expr();
        if (s[i] !== '|') throw new Error('the closing absolute value bar is missing.');
        i++;
        return function (x) { return Math.abs(w(x)); };
      }
      /* nombre: funcion, constante o variable */
      if (s[i] === 'x') { i += 1; return function (x) { return x; }; }
      if (s.substr(i, 2) === 'pi') { i += 2; return function () { return Math.PI; }; }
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
          if (s[i] !== ')') throw new Error('a closing parenthesis is missing for <code>' + name + '</code>.');
          i++;
          var g = FUNCS[name], esExp = name === 'exp';
          if (name === 'tan') dens.push(function (x) { return Math.cos(arg(x)); });
          return function (x) { var r = g(arg(x)); return ex && esExp && r === 0 ? 1e-300 : sat(r); };
        }
        if (name === 'e') { i += 1; return function () { return Math.E; }; }
        throw new Error('I don\'t recognize <code>' + name + '</code>. Use <code>sqrt</code>, <code>cbrt</code>, <code>abs</code>, <code>ln</code>, <code>log</code>, <code>exp</code>.');
      }
      var num = /^\d+(\.\d+)?/.exec(s.slice(i));
      if (num) { i += num[0].length; var val = parseFloat(num[0]); return function () { return val; }; }
      throw new Error('I don\'t understand the character “' + (s[i] || 'final') + '” at position ' + (i + 1) + '.');
    }
    function bin(a, b, op) { return function (x) { return sat(op(a(x), b(x))); }; }

    var f = expr();
    if (i < s.length) throw new Error('there is an extra character “' + s[i] + '” at position ' + (i + 1) + '.');
    /* prueba de humo */
    try { f(1); } catch (e) { throw new Error('the expression cannot be evaluated.'); }
    if (ex) f.dens = dens;
    else { f.ex = compile(src, true); f.dens = f.ex.dens; }
    return f;
  }

  function safe(f, x) {
    var v;
    try { v = f(x); } catch (e) { return NaN; }
    return (typeof v === 'number' && isFinite(v)) ? v : NaN;
  }

  function enFrontera(f, x) {
    TOL = 1e-9;
    var v = safe(f, x);
    TOL = 0;
    return v;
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

  /* raíces en [a,b]: cambios de signo, muestras exactas y raíces dobles */
  function zeros(f, a, b) {
    var out = [], n = 4000, ys = [], k;
    function X(k) { return a + (b - a) * k / n; }
    for (k = 0; k <= n; k++) ys.push(safe(f, X(k)));
    function mete(r) {
      r = snap(r);
      if (Math.abs(r) < 1e-9) r = 0;
      if (out.length < 15 && !out.some(function (o) { return Math.abs(o - r) < (b - a) / n * 1.5; })) out.push(r);
    }
    for (k = 0; k <= n; k++) {
      var y = ys[k], lo, hi, j, m;
      if (isNaN(y)) continue;
      if (Math.abs(y) < 1e-10) { mete(X(k)); continue; }
      [k - 1, k + 1].forEach(function (i) {      /* cero en un extremo, como √(x²−2) en ±√2 */
        if (i < 0 || i > n || !isNaN(ys[i])) return;
        var d = X(k), u = X(i), t, c;
        for (t = 0; t < 60; t++) { c = (d + u) / 2; if (isNaN(safe(f, c))) u = c; else d = c; }
        if (Math.abs(enFrontera(f, (d + u) / 2)) < 1e-7) mete((d + u) / 2);
      });
      if (k > 0 && !isNaN(ys[k - 1]) && ys[k - 1] * y < 0) {
        lo = X(k - 1); hi = X(k);
        for (j = 0; j < 60; j++) { m = (lo + hi) / 2; if (safe(f, lo) * safe(f, m) <= 0) hi = m; else lo = m; }
        if (Math.abs(safe(f, (lo + hi) / 2)) < 1e-6) mete((lo + hi) / 2);  /* no son raíces los saltos ni los polos */
        continue;
      }
      if (k > 0 && k < n && Math.abs(y) < 0.05 && Math.abs(y) <= Math.abs(ys[k - 1]) && Math.abs(y) <= Math.abs(ys[k + 1])) {
        lo = X(k - 1); hi = X(k + 1);
        for (j = 0; j < 80; j++) {
          var m1 = lo + (hi - lo) / 3, m2 = hi - (hi - lo) / 3;
          if (Math.abs(safe(f, m1)) < Math.abs(safe(f, m2))) hi = m2; else lo = m1;
        }
        if (Math.abs(safe(f, (lo + hi) / 2)) < 1e-7) mete((lo + hi) / 2);
      }
    }
    return out;
  }

  /* dominio observado en [a,b]: tramos con extremos afinados */
  function afina(x) {
    var r = Math.round(x * 1e4) / 1e4;
    if (Math.abs(r - x) < 2e-6) return r === 0 ? 0 : r;
    var c = snap(x);
    return Math.abs(c - x) < 1e-7 ? c : x;
  }
  function huecosDe(f, a, b) {
    var h = [];
    (f.dens || []).forEach(function (g) {
      MX.ceros(g, a, b).forEach(function (c) { if (!h.some(function (o) { return Math.abs(o - c) < 1e-9; })) h.push(c); });
    });
    return h;
  }
  /* denominadores de funciones construidas a partir de otras (composición, traslación…) */
  function densDe(dens, u) {
    return (dens || []).map(function (d) { return function (x) { var v = u(x); return isNaN(v) ? NaN : d(v); }; });
  }
  function tramos(f, a, b, N) {
    N = N || 4000;
    var xs = [], y = [], k, j, m, cortes = {}, ex = f.ex || f, huecos = huecosDe(f, a, b);
    function esHueco(x, tol) { return huecos.some(function (h) { return Math.abs(h - x) < tol; }); }
    function vale(x) { return esHueco(x, 1e-12) ? NaN : safe(ex, x); }
    for (k = 0; k <= N; k++) xs.push(a + (b - a) * k / N);
    /* puntos "de libro" (enteros, medios, tercios…) que no existen: huecos aislados */
    [1, 2, 3, 4, 5, 10].forEach(function (d) {
      if ((b - a) * d > 2000) return;
      for (var q = Math.ceil(a * d); q <= b * d; q++) {
        var c = q / d;
        if (isNaN(vale(c)) && !isNaN(vale(c - 1e-6)) && !isNaN(vale(c + 1e-6))) xs.push(c);
      }
    });
    /* los ceros de los denominadores son siempre muestras: allí f no existe */
    xs = xs.filter(function (v) { return !esHueco(v, 1e-9); }).concat(huecos.filter(function (h) { return h >= a && h <= b; }));
    xs.sort(function (u, v) { return u - v; });
    xs = xs.filter(function (v, i) { return !i || v - xs[i - 1] > 1e-9; });
    var n = xs.length - 1;
    function X(k) { return xs[k]; }
    for (k = 0; k <= n; k++) y.push(vale(X(k)));
    function borde(xd, xu) {
      for (var j = 0; j < 60; j++) { var m = (xd + xu) / 2; if (isNaN(vale(m))) xu = m; else xd = m; }
      var m0 = (xd + xu) / 2;
      return { x: afina(m0), x0: m0, cerrado: !esHueco(m0, 1e-6) && !isNaN(enFrontera(ex, m0)) };
    }
    for (k = 1; k <= n; k++) {          /* polos que caen entre dos muestras */
      if (isNaN(y[k - 1]) || isNaN(y[k])) continue;
      var l = X(k - 1), h = X(k);
      if (y[k - 1] * y[k] < 0) {
        for (j = 0; j < 60; j++) {
          m = (l + h) / 2;
          var ym = vale(m);
          if (isNaN(ym)) break;
          if (ym * vale(l) <= 0) h = m; else l = m;
        }
        var c = (l + h) / 2, vc = vale(c);
        if (isNaN(vc) || Math.abs(vc) > 1e3 * (1 + Math.max(Math.abs(y[k - 1]), Math.abs(y[k])))) cortes[k] = afina(c);
      } else if (k < n && !isNaN(y[k + 1]) && Math.abs(y[k]) > 200 && Math.abs(y[k]) < 1e299 && Math.abs(y[k]) >= Math.abs(y[k - 1]) && Math.abs(y[k]) >= Math.abs(y[k + 1])) {
        l = X(k - 1); h = X(k + 1);
        for (j = 0; j < 80; j++) {
          var m1 = l + (h - l) / 3, m2 = h - (h - l) / 3;
          if (Math.abs(vale(m1)) < Math.abs(vale(m2))) l = m1; else h = m2;
        }
        var q = (l + h) / 2;
        if (isNaN(vale(q)) || Math.abs(vale(q)) > 1e8) cortes[q > X(k) ? k + 1 : k] = afina(q);
      }
    }
    var out = [], cur = null;
    for (k = 0; k <= n; k++) {
      if (cortes[k] !== undefined && cur) {
        cur.hi = { x: cortes[k], cerrado: false }; out.push(cur); cur = null;
        if (!isNaN(y[k])) cur = { lo: { x: cortes[k], cerrado: false }, ys: [] };
      }
      if (!isNaN(y[k])) {
        if (!cur) cur = { lo: k === 0 ? { x: a, cerrado: true, borde: true } : borde(X(k), X(k - 1)), ys: [] };
        cur.ys.push(y[k]);
      } else if (cur) {
        cur.hi = borde(X(k - 1), X(k)); out.push(cur); cur = null;
      }
    }
    if (cur) { cur.hi = { x: b, cerrado: true, borde: true }; out.push(cur); }
    return out;
  }
  /* ¿existe f en todos los puntos que hay más allá de la ventana por un lado (s = −1 o 1)? */
  function sigueHasta(f, s, desde) {
    var ex = f.ex || f;
    for (var k = 1; k <= 400; k++) {
      var v = ex(s * (desde + 0.4937 * k));
      if (Number.isNaN(v)) return false;
    }
    return !huecosDe(f, s < 0 ? -desde - 200 : desde, s < 0 ? -desde : desde + 200).length;
  }
  /* inf = { izq, der }: lados en los que el tramo que llega al borde de la ventana sigue hasta ∞ */
  function texTramos(L, inf) {
    inf = inf || {};
    if (!L.length) return '\\varnothing';
    if (inf.izq && inf.der && L.length === 1 && L[0].lo.borde && L[0].hi.borde) return '\\mathbb{R}';
    return L.map(function (r) {
      var sinIzq = inf.izq && r.lo.borde, sinDer = inf.der && r.hi.borde;
      if (!sinIzq && !sinDer && r.hi.x - r.lo.x < 1e-9) return '\\left\\{' + nt(r.lo.x) + '\\right\\}';
      var izq = sinIzq ? '\\left(-\\infty' : (r.lo.cerrado ? '\\left[' : '\\left(') + nt(r.lo.x);
      var der = sinDer ? '+\\infty\\right)' : nt(r.hi.x) + (r.hi.cerrado ? '\\right]' : '\\right)');
      return izq + ',\\ ' + der;
    }).join('\\cup ');
  }
  /* recorrido observado: une los valores de cada tramo y detecta las ramas infinitas */
  function infinito(v) { return v >= 1e299 ? Infinity : v <= -1e299 ? -Infinity : v; }
  function limiteLateral(f, x, s) {
    var ex = f.ex || f;
    var v1 = safe(ex, x + s * 1e-2), v2 = safe(ex, x + s * 1e-4), v3 = safe(ex, x + s * 1e-6);
    if (isNaN(v1) || isNaN(v2) || isNaN(v3)) return NaN;
    if (infinito(v3) !== v3) return infinito(v3);
    var d1 = Math.abs(v2 - v1), d2 = Math.abs(v3 - v2);
    if (d2 > 0.5 && d2 >= 0.5 * d1) return v3 > v2 ? Infinity : -Infinity;
    var v4 = safe(ex, x + s * 1e-8);
    return !isNaN(v4) && Math.abs(v4 - v3) <= Math.max(d2, 1e-9) ? v4 : v3;
  }
  function recorridoDe(f, L) {
    var I = L.map(function (r) {
      var min = infinito(Math.min.apply(null, r.ys)), max = infinito(Math.max.apply(null, r.ys)), minI = true, maxI = true;
      [[r.lo, 1], [r.hi, -1]].forEach(function (e) {
        var q = e[0], v;
        if (q.borde) return;
        if (q.cerrado) {
          v = enFrontera(f, q.x0 === undefined ? q.x : q.x0);
          if (Math.abs(v - afina(v)) < 1e-5) v = afina(v);
        }
        else {
          v = limiteLateral(f, q.x, e[1]);
          if (isNaN(v)) return;
          if (v === Infinity) { max = v; return; }
          if (v === -Infinity) { min = v; return; }
          if (Math.abs(v - afina(v)) < 1e-5) v = afina(v);
        }
        if (v < min - 1e-9) { min = v; minI = !!q.cerrado; }
        else if (v > max + 1e-9) { max = v; maxI = !!q.cerrado; }
        else if (!q.cerrado) {
          if (Math.abs(v - min) < 2e-2 && r.ys.every(function (y) { return y >= v - 1e-6; })) { min = v; minI = false; }
          else if (Math.abs(v - max) < 2e-2 && r.ys.every(function (y) { return y <= v + 1e-6; })) { max = v; maxI = false; }
        }
      });
      /* un valor minúsculo pero no nulo en el borde de la ventana (colas de e^x, e^{-x²}…) no es 0 */
      var minT = null, maxT = null, n = r.ys.length;
      [[r.lo, 0, 1], [r.hi, n - 1, n - 2]].forEach(function (e) {
        var v = r.ys[e[1]], w = r.ys[e[2]];
        if (!e[0].borde || !v || !w || Math.abs(v) >= 5e-5 || v * w < 0 || Math.abs(w / v) > 1e3) return;
        if (v === min) minT = v;
        if (v === max) maxT = v;
      });
      return { min: min, max: max, minI: minI && isFinite(min), maxI: maxI && isFinite(max), minT: minT, maxT: maxT };
    }).sort(function (p, q) { return p.min - q.min; });
    var u = [];
    I.forEach(function (r) {
      var t = u[u.length - 1];
      if (t && (r.min < t.max - 1e-6 || (Math.abs(r.min - t.max) <= 1e-6 && (r.minI || t.maxI)))) {
        if (r.max > t.max) { t.max = r.max; t.maxI = r.maxI; t.maxT = r.maxT; }
        if (Math.abs(r.min - t.min) <= 1e-6) t.minI = t.minI || r.minI;
      } else u.push({ min: r.min, max: r.max, minI: r.minI, maxI: r.maxI, minT: r.minT, maxT: r.maxT });
    });
    return u;
  }
  function cientifica(v) {
    var e = Math.floor(Math.log10(Math.abs(v))), m = Math.round(v / Math.pow(10, e) * 10) / 10;
    if (Math.abs(m) === 10) { m /= 10; e += 1; }
    var pot = '10^{' + e + '}';
    return m === 1 ? pot : m === -1 ? '-' + pot : String(m).replace('.', '.') + '\\cdot ' + pot;
  }
  function texRec(R) {
    if (R.length === 1 && R[0].min === -Infinity && R[0].max === Infinity) return '\\mathbb{R}';
    return R.map(function (r) {
      if (!r.minT && !r.maxT && r.min !== -Infinity && Math.abs(r.max - r.min) < 1e-9) return '\\left\\{' + nt(afina(r.min)) + '\\right\\}';
      return (r.minI ? '\\left[' : '\\left(') + (r.min === -Infinity ? '-\\infty' : r.minT ? cientifica(r.minT) : nt(afina(r.min))) + ',\\ ' +
        (r.max === Infinity ? '+\\infty' : r.maxT ? cientifica(r.maxT) : nt(afina(r.max))) + (r.maxI ? '\\right]' : '\\right)');
    }).join('\\cup ');
  }
  /* ventana vertical legible aunque la función se dispare */
  function ventanaY(L) {
    var v = [];
    L.forEach(function (r) { v = v.concat(r.ys); });
    v = v.filter(function (y) { return Math.abs(y) < 1e299; });
    if (!v.length) return [-6, 6];
    v.sort(function (a, b) { return a - b; });
    var lo = v[Math.floor(v.length * 0.03)], hi = v[Math.floor(v.length * 0.97)];
    if (v[v.length - 1] - v[0] < 3 * (hi - lo) + 4) { lo = v[0]; hi = v[v.length - 1]; }
    lo = Math.min(lo, -0.5); hi = Math.max(hi, 0.5);
    var m = (hi - lo) * 0.1;
    return [lo - m, hi + m];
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
    if (!tested) return 'no data';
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
    var g = { x0: w.xmin, x1: w.xmax, y0: w.ymin, y1: w.ymax, curvas: [], vlines: [], hlines: [], segs: [], pts: [],
      alt: opts.alt || 'graph of the function', iguales: !!opts.iguales };
    items.forEach(function (it) {
      if (!it) return;
      var c = it.color === '#cbd5e1' ? '#a3afbd' : it.color;
      if (it.type === 'fn') {
        g.curvas.push({ f: function (x) { return safe(it.f, x); }, color: c, w: it.width, dash: it.dash ? '7 5' : null });
        /* huecos evitables (p. ej. x²·(1/x) en 0): el punto no pertenece y se dibuja hueco */
        huecosDe(it.f, w.xmin, w.xmax).forEach(function (h) {
          var l = safe(it.f, h - 1e-6), r = safe(it.f, h + 1e-6);
          if (Math.abs(l) < 1e5 && Math.abs(l - r) < 1e-3 * (1 + Math.abs(l))) g.pts.push({ x: h, y: (l + r) / 2, color: c, open: true });
        });
      }
      if (it.type === 'vline') g.vlines.push({ x: it.x, color: c });
      if (it.type === 'hline') g.hlines.push({ y: it.y, color: c });
      if (it.type === 'seg') g.segs.push({ x1: it.x1, y1: it.y1, x2: it.x2, y2: it.y2, color: c || '#2a9d8f', w: it.width || 9,
        op: it.opacity === undefined ? 0.6 : it.opacity, dash: it.dash ? '5 4' : null });
      if (it.type === 'points') (it.pts || []).forEach(function (q) {
        g.pts.push({ x: q[0], y: q[1], color: it.fill, open: !!it.open, label: it.labels ? '(' + nice(q[0]) + (MX.COMA ? '; ' : ', ') + nice(q[1]) + ')' : null });
      });
    });
    g.W = MX.ancho(ZONA);
    g.H = Math.max(230, Math.min(420, Math.round(g.W * (opts.iguales ? 0.8 : 0.66))));
    return MX.grafica(g);
  }

  function nice(v) { return String(Math.round(v * 100) / 100).replace('.', '.'); }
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
  function nv(r, role) { return MX.lee(get(r, role)); }

  var ZONA = null;
  function live(root, out, fn) {
    MX.live(root, out, function () { ZONA = out; return fn(); }, errBox);
  }

  function shell(root, title, bullets, controls) {
    ZONA = MX.shell(root, { title: title, bullets: bullets, controls: controls });
    return ZONA;
  }

  var SINTAXIS = 'Syntax: <code>x^2</code>, <code>3x</code>, <code>1/x</code>, <code>sqrt(x)</code>, <code>cbrt(x)</code>, <code>abs(x)</code> or <code>|x|</code>, <code>ln(x)</code>, <code>log(x)</code>, <code>exp(x)</code>, <code>pi</code>, <code>e</code>.';

  /* =================================================================
     6. APPLETS · CONCEPTO, DOMINIO Y RECORRIDO
     ================================================================= */

  FN.maquina = function (root) {
    var out = shell(root, 'Applet · Function machine', [
      'A function is a machine: a value $x$ goes in, the independent variable, and a single value $y=f(x)$ comes out, the dependent variable.',
      'Enter the expression and the input value. The applet builds the table of values and marks the point on the graph.',
      'Examples: <code>7.5x</code> for the price of fabric at $7.50$ euros per meter; <code>2x-1</code>; <code>x^2-3</code>; <code>1/x</code>.',
      SINTAXIS
    ], rowText('f', 'f(x) =', '2x-1') +
       '<div class="ap-row">' + mini('x0', 'input x', 3) + mini('paso', 'table step', 1) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src), x0 = nv(root, 'x0'), p = nv(root, 'paso') || 1;
      var y0 = safe(f, x0);
      var h = step('Function: ' + T('f(x)=' + toTex(src)));
      h += step(key('Input ') + T('x=' + nt(x0)) + ' ' + T('\\longrightarrow') + ' ' +
        key('output ') + (isNaN(y0) ? bad('does not exist: $x$ is not in the domain')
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
      'Vertical line test: a graph represents a function if <b>no</b> vertical line crosses it at more than one point.',
      'Choose a relation and move the vertical line. The applet counts how many points of the curve it meets.',
      'The circle and the relation $\\pm\\sqrt{x}$ are not functions; the parabola $y=x^{2}$ and the cubic are.',
      'Think: is the relation between the amount of fruit a family buys and the price of the purchase a function? And the relation between the amount of fruit and the price of one kilo?'
    ],
      '<div class="ap-row"><label class="ap-lab">Relation</label><select class="ap-sel" data-role="rel">' +
      '<option value="par">y = x^2 (parabola)</option>' +
      '<option value="cir">x^2 + y^2 = 9 (circle)</option>' +
      '<option value="rai">y = \u00b1\u221ax</option>' +
      '<option value="cub">y = x^3 - 3x</option></select></div>' +
      range('a', 'line x =', -4, 4, 1, 0.25));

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
      var h = step('Relation: ' + T(txt));
      h += step('The line ' + T('x=' + nt(a)) + ' crosses the graph at ' + key(cuenta) +
        ' point' + (cuenta === 1 ? '' : 's') + '.');
      h += step(esF ? ok('It is a function') + ': no vertical line crosses it twice.'
                    : bad('It is not a function') + ': some vertical lines cross it twice, so one $x$ would have two images.');
      h += plot(items, { xmin: -5, xmax: 5, ymin: -5, ymax: 5 }, { iguales: true });
      return h;
    });
  };

  FN.dominio = function (root) {
    var out = shell(root, 'Applet · Domain of an expression', [
      'The domain is the set of values for which the function <b>exists</b>. We study it by looking at which operations appear.',
      'Rules: polynomials are defined on all of $\\mathbb{R}$; denominators cannot be zero; even-index roots require a radicand greater than or equal to zero; logarithms require a strictly positive argument.',
      'Examples: <code>3x^2+2x-7</code>, <code>3/(x+1)</code>, <code>sqrt(x-1)</code>, <code>log(x+1)</code>, <code>1/ln(x)</code>, <code>(x^4+4)/(x^2-4)</code>, <code>sqrt(x^2-1)</code>, <code>cbrt(x)</code>.',
      SINTAXIS
    ], rowText('f', 'f(x) =', '3/(x+1)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src);
      var w = { xmin: -10, xmax: 10, ymin: -8, ymax: 8 };
      var L = tramos(f, w.xmin, w.xmax), lim = w.xmax;
      var izq = sigueHasta(f, -1, lim), der = sigueHasta(f, 1, lim);
      var seCorta = function () { return (L[0].lo.borde && !izq) || (L[L.length - 1].hi.borde && !der); };
      if (!L.length || !izq || !der) {       /* hay fronteras o puntos excluidos lejos: se amplía la exploración */
        var L2 = tramos(f, -200, 200, 40000);
        if (L2.length && (L2.length <= 6 || !L.length)) {
          L = L2; lim = 200;
          izq = sigueHasta(f, -1, lim); der = sigueHasta(f, 1, lim);
        }
      }
      /* si todo el dominio queda fuera de la gráfica, se desplaza la ventana hasta él */
      if (L.length && !L.some(function (r) { return r.hi.x > w.xmin && r.lo.x < w.xmax; })) {
        var centro = Math.round(L[0].lo.borde ? L[0].hi.x : L[0].lo.x);
        w = { xmin: centro - 10, xmax: centro + 10, ymin: -8, ymax: 8 };
      }
      var h = step('Function: ' + T('f(x)=' + toTex(src)));
      h += step(key('Clues in the expression: ') +
        [/\//.test(src) ? 'there is a quotient: find where the denominator is zero' : null,
         /sqrt/.test(src) ? 'there is a square root: it requires a non-negative radicand' : null,
         /cbrt/.test(src) ? 'there is a cube root, of odd index, which restricts nothing' : null,
         /ln|log/.test(src) ? 'there is a logarithm: it requires a positive argument' : null,
         /abs|\|/.test(src) ? 'there is an absolute value, which restricts nothing' : null]
          .filter(Boolean).join('; ') || 'polynomial operations only');
      if (!L.length) {
        h += warnStep(key('Domain: ') + 'no value was found between ' + T('-200') + ' and ' + T('200') + ' for which it exists.');
      } else {
        /* si solo se conoce lo que hay dentro de la ventana, no se escribe «Dom f =» sino la intersección */
        var parcial = seCorta();
        h += destaca(T(parcial
          ? '\\mathrm{Dom}\\,f\\cap\\left[' + nt(-lim) + ',\\ ' + nt(lim) + '\\right]=' + texTramos(L)
          : '\\mathrm{Dom}\\,f=' + texTramos(L, { izq: izq, der: der })),
          parcial ? 'domain within the window studied' : 'domain');
        if (parcial) {
          h += warnStep('Outside the window the domain is interrupted again (for example, because it repeats periodically): the only intervals shown here are those between ' +
            T(nt(-lim)) + ' and ' + T(nt(lim)) + '.');
        }
        h += step(note('The applet explores numerically between ' + T(nt(-lim)) + ' and ' + T(nt(lim)) +
          ': use the result as a guide and justify it by solving the exact condition.'));
      }
      h += plot([{ type: 'fn', f: f }], w);
      return h;
    });
  };

  FN.recorrido = function (root) {
    var out = shell(root, 'Applet · Domain and range on the graph', [
      'The domain is read by projecting the graph onto the horizontal axis; the range, by projecting it onto the vertical axis.',
      'Examples to compare: <code>x^2</code> has range $[0,+\\infty)$; so does <code>sqrt(x)</code>, but its domain is $[0,+\\infty)$; <code>1/x</code> excludes zero from both.',
      'Try <code>exp(x)</code>: domain all of $\\mathbb{R}$ and range $(0,+\\infty)$. And <code>ln(x)</code>, which is just the opposite.',
      'Adjust the window to see whether the range grows without bound or levels off.'
    ], rowText('f', 'f(x) =', 'x^2-3') +
       '<div class="ap-row">' + mini('a', 'from x', -6) + mini('b', 'to x', 6) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src), a = nv(root, 'a'), b = nv(root, 'b');
      if (!(b > a)) throw new Error('the right endpoint must be greater than the left one.');
      var L = tramos(f, a, b);
      var h = step('Function: ' + T('f(x)=' + toTex(src)) + ' on ' + T('\\left[' + nt(a) + ',\\ ' + nt(b) + '\\right]'));
      if (!L.length) throw new Error('the function is not defined at any point of the interval.');
      h += step(key('Observed domain: ') + T(texTramos(L)));
      h += step(key('Observed range: ') + T(texRec(recorridoDe(f, L))));
      var z = zeros(f, a, b);
      h += step(key('Intercepts with the horizontal axis: ') + (z.length
        ? z.map(function (v) { return chip(T('\\left(' + nt(v) + ',0\\right)')); }).join('') : 'none in this interval'));
      var y0 = safe(f, 0);
      h += step(key('Intercept with the vertical axis: ') + (isNaN(y0) ? 'none, because $x=0$ is not in the domain'
        : chip(T('\\left(0,' + nt(y0) + '\\right)'))));
      var vy = ventanaY(L);
      h += plot([{ type: 'fn', f: f }], { xmin: a, xmax: b, ymin: vy[0], ymax: vy[1] });
      return h;
    });
  };

/* =====================================================================
   [2] APPLET COMPLETO  —  pegar junto a los demas applets
   ===================================================================== */

  /* ---------- Applet · Proyecciones: dominio y recorrido ---------- */
  FN.proyecciones = function (root) {
    var CAT = {
      par:  { src: 'x^2',        tex: 'x^{2}',            nota: 'Domain all of $\\mathbb{R}$, range $[0,+\\infty)$.' },
      rai:  { src: 'sqrt(x)',    tex: '\\sqrt{x}',        nota: 'Domain and range coincide: $[0,+\\infty)$.' },
      inv:  { src: '1/x',        tex: '\\dfrac{1}{x}',    nota: 'Zero is excluded from both the domain and the range.' },
      abso: { src: 'abs(x)',     tex: '\\left|x\\right|', nota: 'Domain $\\mathbb{R}$, range $[0,+\\infty)$.' },
      cub:  { src: 'x^3',        tex: 'x^{3}',            nota: 'Domain and range are all of $\\mathbb{R}$.' },
      semi: { src: 'sqrt(4-x^2)', tex: '\\sqrt{4-x^{2}}', nota: 'Semicircle: domain $[-2,2]$, range $[0,2]$.' },
      par4: { src: 'x^2-4',      tex: 'x^{2}-4',          nota: 'The range starts at the minimum, not at zero.' },
      lg:   { src: 'ln(x)',      tex: '\\ln x',           nota: 'Domain $(0,+\\infty)$, range $\\mathbb{R}$.' },
      ex:   { src: 'exp(x)',     tex: 'e^{x}',            nota: 'Just the opposite of the logarithm.' },
      hip:  { src: 'sqrt(x^2-1)', tex: '\\sqrt{x^{2}-1}', nota: 'Domain split into two intervals.' }
    };

    var out = shell(root, 'Applet · Projections: domain and range', [
      'The <b>domain</b> is the shadow of the graph on the horizontal axis; the <b>range</b>, its shadow on the vertical axis. Here you can see them drawn.',
      'Choose a curve from the list or enter your own. Turn each projection on and off to see them separately.',
      'Start with $\\sqrt{4-x^{2}}$: the domain is a short segment and so is the range. Then try $\\dfrac{1}{x}$, where both projections appear split into two pieces.',
      'Compare $e^{x}$ with $\\ln x$: their projections are swapped, because they are inverse functions.',
      SINTAXIS
    ],
      '<div class="ap-row"><label class="ap-lab">Curve</label><select class="ap-sel" data-role="c">' +
      '<option value="semi">√(4-x²), semicircle</option>' +
      '<option value="par">x\u00b2</option>' +
      '<option value="rai">\u221ax</option>' +
      '<option value="inv">1/x</option>' +
      '<option value="abso">|x|</option>' +
      '<option value="cub">x\u00b3</option>' +
      '<option value="par4">x\u00b2-4</option>' +
      '<option value="lg">ln x</option>' +
      '<option value="ex">e^x</option>' +
      '<option value="hip">\u221a(x\u00b2-1)</option>' +
      '<option value="libre">enter my own expression</option></select></div>' +
      rowText('f', 'expression', 'sqrt(4-x^2)') +
      '<div class="ap-row">' + mini('a', 'from x', -6) + mini('b', 'to x', 6) + '</div>' +
      '<div class="ap-row">' +
      '<label class="ap-lab"><input type="checkbox" data-role="vd" checked> domain</label>' +
      '<label class="ap-lab"><input type="checkbox" data-role="vr" checked> range</label>' +
      '<label class="ap-lab"><input type="checkbox" data-role="vg" checked> guide lines</label>' +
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
      if (!(b > a)) throw new Error('the right endpoint must be greater than the left one.');
      var verD = get(root, 'vd').checked, verR = get(root, 'vr').checked, verG = get(root, 'vg').checked;

      var L = tramos(f, a, b);
      if (!L.length) throw new Error('the function is not defined at any point in the chosen interval.');
      var runs = L.map(function (r) {
        return { a: r.lo.x, b: r.hi.x, ac: r.lo.cerrado, bc: r.hi.cerrado, min: Math.max(-1e4, Math.min.apply(null, r.ys)), max: Math.min(1e4, Math.max.apply(null, r.ys)) };
      });

      /* Ventana vertical ajustada al recorrido observado, con tope. */
      var vy = ventanaY(L);
      var w = { xmin: a, xmax: b, ymin: Math.max(-40, vy[0]), ymax: Math.min(40, vy[1]) };

      var h = step('Function: ' + T('f(x)=' + (c !== 'libre' && CAT[c] ? CAT[c].tex : toTex(src))) +
        ' in the window ' + T('\\left[' + nt(a) + ',\\ ' + nt(b) + '\\right]'));
      if (c !== 'libre' && CAT[c]) h += step(note(CAT[c].nota));

      h += step(key('Observed domain: ') + T(texTramos(L)) + ' ' +
        note('(projection on the horizontal axis, green)'));

      h += step(key('Observed range: ') + T(texRec(recorridoDe(f, L))) + ' ' +
        note('(projection on the vertical axis, in purple)'));

      if (runs.length > 1) {
        h += warnStep('The domain is ' + key('split into ' + runs.length + ' pieces') +
          '. This happens when the expression rules out a middle region, because a denominator is zero or a radicand is negative.');
      }

      /* Elementos graficos */
      var items = [{ type: 'fn', f: f, color: '#2a76dd' }];

      runs.forEach(function (r) {
        if (verD) items.push({ type: 'seg', x1: r.a, y1: 0, x2: r.b, y2: 0, color: '#2e7d32', width: 10 });
        if (verR) items.push({ type: 'seg', x1: 0, y1: r.min, x2: 0, y2: r.max, color: '#8e44ad', width: 10 });
        if (verG) {
          [[r.a, safe(f, r.a)], [r.b, safe(f, r.b)]].forEach(function (p) {
            if (isNaN(p[1])) return;
            items.push({ type: 'seg', x1: p[0], y1: 0, x2: p[0], y2: p[1], color: '#cbd5e1', width: 2, dash: true, opacity: 1 });
            items.push({ type: 'seg', x1: 0, y1: p[1], x2: p[0], y2: p[1], color: '#cbd5e1', width: 2, dash: true, opacity: 1 });
          });
        }
      });

      /* Extremos del dominio sobre el eje horizontal: punto relleno si pertenece y hueco si no. */
      var llenas = [], huecas = [];
      runs.forEach(function (r) { (r.ac ? llenas : huecas).push([r.a, 0]); (r.bc ? llenas : huecas).push([r.b, 0]); });
      items.push({ type: 'points', pts: llenas, fill: '#2e7d32' });
      items.push({ type: 'points', pts: huecas, fill: '#2e7d32', open: true });

      h += plot(items, w, { alt: 'projections of the domain and range' });

      h += step(note('In green, the shadow on the horizontal axis, which is the domain. In purple, the shadow on the vertical axis, which is the range. The gray lines join the ends of the curve to the two shadows.'));
      h += step(key('A note on method: ') + 'the applet explores numerically within the chosen window. If the range grows without bound, widen the window and check that the purple shadow gets longer: that shows the range is unbounded.');
      return h;
    });
  };

  FN.simetria = function (root) {
    var out = shell(root, 'Applet · Even and odd symmetry', [
      'A function is <b>even</b> if $f(-x)=f(x)$, and is then symmetric about the vertical axis. It is <b>odd</b> if $f(-x)=-f(x)$, and is then symmetric about the origin.',
      'The applet draws $f(x)$ in blue and $f(-x)$ dashed, so you can see whether they coincide or are opposites.',
      'Examples: <code>1/x</code> is odd; <code>sqrt(x^2-1)</code> is even; <code>x-1</code> has neither of the two symmetries.',
      'Also try <code>x^2-6x-7</code>, <code>3/x^2</code> and <code>2x^3-5x</code>. Pay attention to the exponents.'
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
        s === 'par' ? ok('even function') + '. It holds that ' + T('f(-x)=f(x)') + ', symmetry with respect to the vertical axis.'
        : s === 'impar' ? ok('odd function') + '. It holds that ' + T('f(-x)=-f(x)') + ', symmetry with respect to the origin.'
        : s === 'nula' ? note('the function is identically zero: it satisfies both conditions at once.')
        : bad('neither of the two') + '. Ni ' + T('f(-x)=f(x)') + ' ni ' + T('f(-x)=-f(x)') + '.'));
      h += step(note('Many functions are neither even nor odd. That is not a flaw: most have no symmetry.'));
      var fop = function (x) { return safe(f, -x); };
      fop.dens = densDe(f.dens, function (x) { return -x; });
      h += plot([{ type: 'fn', f: f, color: '#2a76dd' },
                 { type: 'fn', f: fop, color: '#e63946', dash: true }], W0);
      return h;
    });
  };

  /* =================================================================
     7. APPLETS · POLINOMICAS, LINEAL, CUADRATICA, INTERPOLACION
     ================================================================= */

  FN.polinomica = function (root) {
    var out = shell(root, 'Applet · Polynomial functions', [
      'Their domain is always $\\mathbb{R}$. The degree determines the general shape of the graph and the maximum number of intercepts with the horizontal axis.',
      'Move the coefficients of $f(x)=ax^{3}+bx^{2}+cx+d$. With $a=0$ you get a parabola; with $a=b=0$, a straight line.',
      'Count the intercepts with the horizontal axis: they never exceed the degree. Try $a=1$, $b=0$, $c=-3$, $d=0$.',
      'Look at the ends of the graph: for odd degree they go in opposite directions; for even degree, in the same direction.'
    ],
      '<div class="ap-row">' + mini('a', 'a', 1) + mini('b', 'b', 0) + mini('c', 'c', -3) + mini('d', 'd', 0) + '</div>');

    live(root, out, function () {
      var a = nv(root, 'a'), b = nv(root, 'b'), c = nv(root, 'c'), d = nv(root, 'd');
      var f = function (x) { return a * x * x * x + b * x * x + c * x + d; };
      var gr = Math.abs(a) > 1e-12 ? 3 : Math.abs(b) > 1e-12 ? 2 : Math.abs(c) > 1e-12 ? 1 : 0;
      var z = zeros(f, -8, 8);
      var h = step('Function: ' + T('f(x)=' + qt(a) + 'x^{3}+' + qt(b) + 'x^{2}+' + qt(c) + 'x+' + qt(d)));
      h += step(key('Degree: ') + gr + ' \u00b7 ' + key('Domain: ') + T('\\mathbb{R}'));
      h += step(key('Intercepts with the horizontal axis: ') + (z.length
        ? z.map(function (v) { return chip(T(nt(v))); }).join('') : 'none visible') +
        ' ' + note('(at most ' + gr + ')'));
      h += step(key('Intercept with the vertical axis: ') + chip(T('\\left(0,' + qt(d) + '\\right)')) +
        ' ' + note('is always the constant term'));
      h += plot([{ type: 'fn', f: f }], W0);
      return h;
    });
  };

  FN.afin = function (root) {
    var out = shell(root, 'Applet · Affine function: slope and y-intercept', [
      'First-degree polynomial functions are called <b>affine</b> and have the form $f(x)=mx+n$. Their graph is a straight line with slope $m$ that passes through $(0,n)$.',
      'The number $n$ is the <b>y-intercept</b>. If $n=0$ the function is called <b>linear</b> and passes through the origin. If $m=0$ it is called <b>constant</b>.',
      'The slope is how much $y$ goes up or down when $x$ advances one unit. Move $m$ and check the slope triangle.',
      'Try $m=3$, $n=-1$; then $m=0$, $n=2$; then $m=-2$, $n=0$.'
    ], range('m', 'slope m', -5, 5, 3, 0.25) + range('n', 'y-intercept n', -5, 5, -1, 0.5));

    live(root, out, function () {
      var m = nv(root, 'm'), n = nv(root, 'n');
      var f = function (x) { return m * x + n; };
      var tipo = Math.abs(m) < 1e-12 ? 'constant' : Math.abs(n) < 1e-12 ? 'linear' : 'affine';
      var h = step('Function: ' + T('f(x)=' + qt(m) + 'x+' + qt(n)) + ' \u00b7 ' + key('type ' + tipo));
      h += step(key('Slope: ') + T('m=' + qt(m)) + ' ' + note('(for every unit $x$ advances, $y$ ' +
        (m > 0 ? 'rises ' : m < 0 ? 'falls ' : 'does not change') + (m !== 0 ? qt(Math.abs(m)) : '') + ')'));
      h += step(key('Crosses the vertical axis at ') + chip(T('\\left(0,' + qt(n) + '\\right)')));
      h += step(key('Crosses the horizontal axis at ') + (Math.abs(m) > 1e-12
        ? chip(T('\\left(' + qt(-n / m) + ',0\\right)')) : (Math.abs(n) < 1e-12 ? 'the whole axis' : 'no point')));
      h += step(m > 0 ? 'It is ' + ok('increasing') : m < 0 ? 'It is ' + bad('decreasing') : 'It is constant');
      h += step('Angle with the horizontal axis: ' + T('\\alpha=\\arctan(' + nt(m) + ')\\approx ' +
        nt(Math.atan(m) * 180 / Math.PI) + '^{\\circ}'));
      h += plot([{ type: 'fn', f: f }, { type: 'points', pts: [[0, n]], labels: true }], W0);
      return h;
    });
  };

  FN.rectados = function (root) {
    var out = shell(root, 'Applet · Line through two points', [
      'Given two points, the slope is $m=\\dfrac{y_{2}-y_{1}}{x_{2}-x_{1}}$, and from it we get the equation of the line.',
      'Examples: $(0,-1)$ and $(1,2)$ give slope $3$; $(-1,0)$ and $(0,2)$ give slope $2$.',
      'Give both points the same x-coordinate. The applet warns you: the line would be vertical and is not a function.',
      'Give them the same y-coordinate and you get a horizontal line, with zero slope.'
    ],
      '<div class="ap-row">' + mini('x1', 'x\u2081', 0) + mini('y1', 'y\u2081', -1) + mini('x2', 'x\u2082', 1) + mini('y2', 'y\u2082', 2) + '</div>');

    live(root, out, function () {
      var x1 = nv(root, 'x1'), y1 = nv(root, 'y1'), x2 = nv(root, 'x2'), y2 = nv(root, 'y2');
      var h = step('Points: ' + T('P_{1}\\left(' + nt(x1) + ',' + nt(y1) + '\\right)') + ' and ' +
        T('P_{2}\\left(' + nt(x2) + ',' + nt(y2) + '\\right)'));
      if (Math.abs(x2 - x1) < 1e-12) {
        return h + warnStep(bad('Vertical line') + ': ' + T('x=' + nt(x1)) +
          '. It is not a function, because that single value of $x$ corresponds to infinitely many values of $y$.');
      }
      var m = snap((y2 - y1) / (x2 - x1)), n = snap(y1 - m * x1);
      h += step(key('Slope: ') + T('m=\\dfrac{' + nt(y2) + '-' + nt(y1) + '}{' + nt(x2) + '-' + nt(x1) + '}=' + qt(m)));
      h += step(key('Equation: ') + T('y=' + qt(m) + 'x+' + qt(n)));
      h += step('Distance between the points: ' + T('d=\\sqrt{\\left(' + nt(x2 - x1) + '\\right)^{2}+\\left(' +
        nt(y2 - y1) + '\\right)^{2}}=' + nt(Math.sqrt((x2 - x1) * (x2 - x1) + (y2 - y1) * (y2 - y1)))));
      h += plot([{ type: 'fn', f: function (x) { return m * x + n; } },
                 { type: 'points', pts: [[x1, y1], [x2, y2]], labels: true }], W0);
      return h;
    });
  };

  FN.cuadratica = function (root) {
    var out = shell(root, 'Applet · Quadratic function and vertex', [
      'Second-degree polynomial functions, $f(x)=ax^{2}+bx+c$ with $a\\neq 0$, are called <b>quadratic</b> and their graph is a parabola.',
      'The vertex is at $x=-\\dfrac{b}{2a}$. If $a>0$ it is a minimum; if $a<0$, a maximum. The larger $|a|$ is, the narrower the parabola.',
      'Example from the book: $f(x)=-x^{2}+4x-1$ has its vertex at $(2,3)$, which is a maximum.',
      'Move $a$ through positive and negative values, and watch the vertex change from minimum to maximum.'
    ],
      '<div class="ap-row">' + mini('a', 'a', -1, 0.5) + mini('b', 'b', 4, 0.5) + mini('c', 'c', -1, 0.5) + '</div>');

    live(root, out, function () {
      var a = nv(root, 'a'), b = nv(root, 'b'), c = nv(root, 'c');
      if (Math.abs(a) < 1e-12) throw new Error('with $a=0$ it is not a quadratic function, but an affine one.');
      var f = function (x) { return a * x * x + b * x + c; };
      var vx = snap(-b / (2 * a)), vy = snap(f(vx)), D = b * b - 4 * a * c;
      var h = step('Function: ' + T('f(x)=' + qt(a) + 'x^{2}+' + qt(b) + 'x+' + qt(c)) + ' \u00b7 ' +
        key('Domain ') + T('\\mathbb{R}'));
      h += step(key('Vertex: ') + T('V\\left(-\\dfrac{b}{2a},\\ f\\left(-\\dfrac{b}{2a}\\right)\\right)=\\left(' +
        qt(vx) + ',\\ ' + qt(vy) + '\\right)') + ' \u00b7 ' + (a > 0 ? ok('minimum') : bad('maximum')));
      h += step(key('Range: ') + T(a > 0 ? '\\left[' + qt(vy) + ',+\\infty\\right)' : '\\left(-\\infty,' + qt(vy) + '\\right]'));
      h += step(key('Discriminant: ') + T('\\Delta=' + nt(D)) + ' ' + T('\\Rightarrow') + ' ' +
        (D > 1e-9 ? 'two intercepts with the horizontal axis' : Math.abs(D) <= 1e-9 ? 'tangent to the axis' : 'no intercept'));
      if (D > 1e-9) {
        var r1 = snap((-b - Math.sqrt(D)) / (2 * a)), r2 = snap((-b + Math.sqrt(D)) / (2 * a));
        h += step('Intercepts: ' + chip(T(nt(Math.min(r1, r2)))) + chip(T(nt(Math.max(r1, r2)))));
      }
      h += step('Axis of symmetry: the vertical line ' + T('x=' + qt(vx)) +
        '. Every parabola is symmetric about that axis.');
      h += plot([{ type: 'fn', f: f }, { type: 'vline', x: vx, color: '#8e44ad' },
                 { type: 'points', pts: [[vx, vy]], labels: true }], W0);
      return h;
    });
  };

  FN.canonica = function (root) {
    var out = shell(root, 'Applet · Vertex form of the parabola', [
      'Every parabola can be written as $f(x)=a\\left(x-h\\right)^{2}+k$, where $(h,k)$ is the vertex itself.',
      'Move $h$ and $k$: the shape does not change, it only shifts. Move $a$: the width and orientation change.',
      'Check that it matches the expanded form shown by the applet.',
      'This way of writing it anticipates function transformations: $h$ shifts horizontally and $k$ vertically.'
    ], range('a', 'a', -3, 3, 1, 0.25) + range('h', 'h', -5, 5, 2, 0.5) + range('k', 'k', -5, 5, -3, 0.5));

    live(root, out, function () {
      var a = nv(root, 'a'), hh = nv(root, 'h'), k = nv(root, 'k');
      if (Math.abs(a) < 1e-12) throw new Error('with $a=0$ there is no parabola.');
      var f = function (x) { return a * (x - hh) * (x - hh) + k; };
      var b = snap(-2 * a * hh), c = snap(a * hh * hh + k);
      var h = step(key('Vertex form: ') + T('f(x)=' + qt(a) + '\\left(x-' + qt(hh) + '\\right)^{2}+' + qt(k)));
      h += step(key('Expanded form: ') + T('f(x)=' + qt(a) + 'x^{2}+' + qt(b) + 'x+' + qt(c)));
      h += step(key('Vertex: ') + chip(T('\\left(' + qt(hh) + ',\\ ' + qt(k) + '\\right)')) +
        ' ' + note('read off directly, with no calculation'));
      h += step('Intercepts with the horizontal axis: ' + (a * k < 0
        ? chip(T(nt(snap(hh - Math.sqrt(-k / a))))) + chip(T(nt(snap(hh + Math.sqrt(-k / a)))))
        : Math.abs(k) < 1e-12 ? chip(T(qt(hh))) + ' ' + note('(double)') : bad('none')));
      h += plot([{ type: 'fn', f: f }, { type: 'points', pts: [[hh, k]], labels: true }], W0);
      return h;
    });
  };

  FN.interlineal = function (root) {
    var out = shell(root, 'Applet · Linear Interpolation', [
      'If we know two points of a function whose expression is unknown, we can estimate intermediate values with $f(x)=y_{0}+\\dfrac{y_{1}-y_{0}}{x_{1}-x_{0}}\\left(x-x_{0}\\right)$.',
      'Example from the book using the Spanish population: in 1900 there were $18\\,617$ thousand inhabitants and in 1920, $21\\,389$. Interpolating, in 1910 there would be $20\\,003$.',
      'If the requested point falls <b>outside</b> the known interval, it is no longer interpolation but <b>extrapolation</b>, and the applet warns you.',
      'Try to estimate $\\sqrt{10}$ from $\\sqrt{9}=3$ and $\\sqrt{16}=4$, and compare with the actual value.'
    ],
      '<div class="ap-row">' + mini('x0', 'x\u2080', 1900) + mini('y0', 'y\u2080', 18617) + '</div>' +
      '<div class="ap-row">' + mini('x1', 'x\u2081', 1920) + mini('y1', 'y\u2081', 21389) + '</div>' +
      '<div class="ap-row">' + mini('x', 'estimate at x', 1910) + '</div>');

    live(root, out, function () {
      var x0 = nv(root, 'x0'), y0 = nv(root, 'y0'), x1 = nv(root, 'x1'), y1 = nv(root, 'y1'), x = nv(root, 'x');
      if (Math.abs(x1 - x0) < 1e-12) throw new Error('the two values of $x$ must be different.');
      var m = (y1 - y0) / (x1 - x0), y = y0 + m * (x - x0);
      var dentro = (x >= Math.min(x0, x1) && x <= Math.max(x0, x1));
      var h = step(key('Interpolation line: ') +
        T('f(x)=' + nt(y0) + '+\\dfrac{' + nt(y1) + '-' + nt(y0) + '}{' + nt(x1) + '-' + nt(x0) + '}\\left(x-' + nt(x0) + '\\right)'));
      h += step('Slope: ' + T('m=' + nt(m)) + ' ' + note('(average variation per unit)'));
      h += step(key('Estimate: ') + T('f(' + nt(x) + ')=' + nt(y)));
      h += step(dentro ? ok('It is interpolation') + ': the point lies within the known interval.'
        : bad('It is extrapolation') + ': the point lies outside the interval, so the estimate is less reliable.');
      h += step(note('The closer the two known points are, the smaller the error made by assuming that the function is a straight line.'));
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
      'With <b>three</b> non-collinear points we can fit a parabola $f(x)=ax^{2}+bx+c$ by requiring it to pass through all three.',
      'This means solving a system of three equations in three unknowns, exactly what you learned with Gauss\'s method.',
      'Try it with a company\'s profits: $(2017,12315)$, $(2019,16240)$, $(2021,23230)$, and estimate the year 2018.',
      'Compare the result with linear interpolation between the two closest points: they almost never coincide.'
    ],
      '<div class="ap-row">' + mini('x0', 'x\u2080', 2017) + mini('y0', 'y\u2080', 12315) + '</div>' +
      '<div class="ap-row">' + mini('x1', 'x\u2081', 2019) + mini('y1', 'y\u2081', 16240) + '</div>' +
      '<div class="ap-row">' + mini('x2', 'x\u2082', 2021) + mini('y2', 'y\u2082', 23230) + '</div>' +
      '<div class="ap-row">' + mini('x', 'estimate at x', 2018) + '</div>');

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
      h += step(key('Interpolating parabola: ') + T('f(x)=' + nt(a) + 'x^{2}+' + nt(b) + 'x+' + nt(c)));
      h += step(key('Estimate: ') + T('f(' + nt(x) + ')=' + nt(f(x))));
      h += step('Check at the three given points: ' + X.map(function (xi, i) {
        return T(nt(f(xi))) + ' versus ' + T(nt(Y[i]));
      }).join(' \u00b7 ') + ' ' + ok('(they coincide)'));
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
    var out = shell(root, 'Applet · Rational functions and asymptotes', [
      'A rational function is a quotient of polynomials. The basic case is <b>inverse proportionality</b>, $f(x)=\\dfrac{k}{x}$, whose graph is a hyperbola.',
      'Its domain is $\\mathbb{R}-\\{0\\}$: at $x=0$ there is a <b>vertical asymptote</b>. And as $|x|$ grows, the function approaches $y=0$: there is a <b>horizontal asymptote</b>.',
      'With $k>0$ the graph occupies the first and third quadrants; with $k<0$, the second and fourth. It is also an odd function.',
      'With the sliders $p$ and $q$ you work with $f(x)=\\dfrac{k}{x-p}+q$: the vertical asymptote moves to $x=p$ and the horizontal one to $y=q$.'
    ], range('k', 'k', -6, 6, 2, 0.5) + range('p', 'p', -5, 5, 0, 0.5) + range('q', 'q', -5, 5, 0, 0.5));

    live(root, out, function () {
      var k = nv(root, 'k'), p = nv(root, 'p'), q = nv(root, 'q');
      if (Math.abs(k) < 1e-12) throw new Error('with $k=0$ the function is constant and there is no hyperbola.');
      var f = function (x) { return Math.abs(x - p) < 1e-12 ? NaN : k / (x - p) + q; };
      var h = step('Function: ' + T('f(x)=\\dfrac{' + qt(k) + '}{x-' + qt(p) + '}+' + qt(q)));
      h += step(key('Domain: ') + T('\\mathbb{R}-\\left\\{' + qt(p) + '\\right\\}'));
      h += step(key('Vertical asymptote: ') + T('x=' + qt(p)) + ' \u00b7 ' +
        key('Horizontal asymptote: ') + T('y=' + qt(q)));
      h += step(key('Range: ') + T('\\mathbb{R}-\\left\\{' + qt(q) + '\\right\\}'));
      h += step('Monotonicity: ' + (k > 0 ? bad('decreasing') + ' on each branch' : ok('increasing') + ' on each branch') +
        '. ' + note('It is never increasing or decreasing on the whole domain, because the domain is split.'));
      if (Math.abs(p) < 1e-12 && Math.abs(q) < 1e-12) {
        h += step('With ' + T('p=q=0') + ' the function is ' + ok('odd') + ', symmetric about the origin, and it does not cross the axes.');
      }
      h += plot([{ type: 'fn', f: f }, { type: 'vline', x: p }, { type: 'hline', y: q }], W0);
      return h;
    });
  };

  FN.radical = function (root) {
    var out = shell(root, 'Applet · Functions with radicals', [
      'In $f(x)=\\sqrt[n]{g(x)}$ the domain depends on the parity of the index: if $n$ is <b>even</b>, we must require $g(x)\\geq 0$; if it is <b>odd</b>, the domain is that of $g$.',
      'Examples with even index: <code>x-1</code> gives domain $[1,+\\infty)$; <code>x^2-1</code> gives $(-\\infty,-1]\\cup[1,+\\infty)$; <code>x^2+1</code> gives all of $\\mathbb{R}$.',
      'Change the index to odd with the same radicand and observe that the domain widens to all $\\mathbb{R}$.',
      'Remember: with an even index only the <b>positive</b> root is taken. If both were taken, each $x$ would have two images and it would not be a function.'
    ], rowText('g', 'radicand g(x) =', 'x^2-1') +
       '<div class="ap-row"><label class="ap-lab">index</label><select class="ap-sel" data-role="n">' +
       '<option value="2">2, even</option><option value="3">3, odd</option></select></div>');

    live(root, out, function () {
      var src = val(root, 'g'), g = compile(src), n = parseInt(val(root, 'n'), 10);
      var f = n === 2
        ? function (x) { var v = safe(g, x); return (isNaN(v) || v < 0) ? NaN : Math.sqrt(v); }
        : function (x) { var v = safe(g, x); return isNaN(v) ? NaN : Math.cbrt(v); };
      var w = { xmin: -8, xmax: 8, ymin: -4, ymax: 6 };
      var pts = scan(f, w.xmin, w.xmax, 2000), gp = gaps(pts);
      var h = step('Function: ' + T('f(x)=' + (n === 2 ? '\\sqrt{' : '\\sqrt[3]{') + toTex(src) + '}'));
      h += step(key('Condition: ') + (n === 2
        ? 'the index is even, so we must solve ' + T(toTex(src) + '\\geq 0')
        : 'the index is odd, so there is no new restriction'));
      h += step(key('Undefined regions detected: ') + (gp.length
        ? gp.map(function (r) { return T('\\left(' + nt(snap(r.a)) + ',\\ ' + nt(snap(r.b)) + '\\right)'); }).join(' \u00b7 ')
        : ok('none: the domain is the whole explored interval')));
      var r = rangeOf(pts);
      if (r) h += step(key('Observed range: ') + T('\\left[' + nt(snap(r.min)) + ',\\ ' + nt(snap(r.max)) + '\\right]'));
      h += plot([{ type: 'fn', f: f, color: '#2a9d8f' },
                 { type: 'fn', f: g, color: '#78909c', dash: true }], w);
      h += step(note('In dashed gray, the radicand. Where it lies below the axis and the index is even, the function disappears.'));
      return h;
    });
  };

  FN.inversa = function (root) {
    var out = shell(root, 'Applet · Inverse function', [
      'The inverse $f^{-1}$ undoes what $f$ does: if $f(a)=b$, then $f^{-1}(b)=a$.',
      'It is found by writing $y=f(x)$, swapping $x$ and $y$ and solving for $y$. The graphs of $f$ and $f^{-1}$ are symmetric about the line $y=x$.',
      'Ready-made cases: $3x+9$, whose inverse is $\\tfrac{1}{3}x-3$; $\\sqrt{x+2}$, whose inverse is $x^{2}-2$ (with $x\\geq 0$); $\\dfrac{5x}{2x-1}$, whose inverse is $\\dfrac{x}{2x-5}$.',
      'Key detail: the domain of $f^{-1}$ is the range of $f$. Check it with the square root.'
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
        dom = 'Domain and range of both: ' + T('\\mathbb{R}');
      } else if (c === 'rai') {
        f = function (x) { return x < -2 ? NaN : Math.sqrt(x + 2); };
        fi = function (x) { return x < 0 ? NaN : x * x - 2; };
        tf = '\\sqrt{x+2}'; ti = 'x^{2}-2';
        pasos = ['y=\\sqrt{x+2}', 'x=\\sqrt{y+2}', 'x^{2}=y+2', 'y=x^{2}-2'];
        dom = T('\\text{Dom}(f)=\\left[-2,+\\infty\\right)') + ' and ' + T('\\text{Im}(f)=\\left[0,+\\infty\\right)') +
          ', which is exactly the domain of the inverse.';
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
          ' would not be one-to-one and would have no inverse.';
      }
      var h = step('Function: ' + T('f(x)=' + tf));
      h += step(key('Process: ') + pasos.map(function (p) { return T(p); }).join(' ' + T('\\longrightarrow') + ' '));
      h += step(key('Inverse: ') + T('f^{-1}(x)=' + ti));
      h += step(dom);
      h += step('Check at a point: ' + T('f(2)=' + nt(safe(f, 2))) + ' and ' +
        T('f^{-1}\\left(' + nt(safe(f, 2)) + '\\right)=' + nt(safe(fi, safe(f, 2)))) + ' ' + ok('(back to 2)'));
      h += plot([{ type: 'fn', f: f, color: '#2a76dd' }, { type: 'fn', f: fi, color: '#2e7d32' },
                 { type: 'fn', f: function (x) { return x; }, color: '#78909c', dash: true }],
        { xmin: -6, xmax: 8, ymin: -6, ymax: 8 }, { iguales: true });
      h += step(note('In blue $f$, in green its inverse and in gray the line $y=x$, which acts as a mirror.'));
      return h;
    });
  };

  FN.trozos = function (root) {
    var out = shell(root, 'Applet · Piecewise functions', [
      'Many real situations need different expressions depending on the interval $x$ lies in: fares, taxes, shipping costs.',
      'Define three pieces and the two breakpoints. The applet evaluates each piece and checks whether the function <b>matches up</b> at the boundaries.',
      'Example from the book: $x^{2}$ if $x\\leq 1$, $0.5x$ if $1\\lt x\\leq 4$, and $\\log_{2}x$ if $x>4$. Try <code>x^2</code>, <code>0.5x</code>, <code>log(x)/log(2)</code>.',
      'Another one: $2$ if $x<-2$, <code>x^2-7</code> if $-2\\leq x\\leq 0$, and <code>-7-x</code> if $x>0$.'
    ],
      rowText('f1', 'piece 1', 'x^2') +
      '<div class="ap-row">' + mini('c1', 'to x =', 1, 0.5) + '</div>' +
      rowText('f2', 'piece 2', '0.5x') +
      '<div class="ap-row">' + mini('c2', 'to x =', 4, 0.5) + '</div>' +
      rowText('f3', 'piece 3', 'log(x)/log(2)'));

    live(root, out, function () {
      var f1 = compile(val(root, 'f1')), f2 = compile(val(root, 'f2')), f3 = compile(val(root, 'f3'));
      var c1 = nv(root, 'c1'), c2 = nv(root, 'c2');
      if (!(c2 > c1)) throw new Error('the second breakpoint must be greater than the first.');
      var F = function (x) { return x <= c1 ? safe(f1, x) : x <= c2 ? safe(f2, x) : safe(f3, x); };
      var h = step(TD('f(x)=\\left\\{\\begin{array}{ll}' +
        toTex(val(root, 'f1')) + ' & \\text{if } x\\leq ' + nt(c1) + '\\\\' +
        toTex(val(root, 'f2')) + ' & \\text{if } ' + nt(c1) + '\\lt x\\leq ' + nt(c2) + '\\\\' +
        toTex(val(root, 'f3')) + ' & \\text{if } x>' + nt(c2) + '\\end{array}\\right.'));
      [[c1, f1, f2], [c2, f2, f3]].forEach(function (p) {
        var izq = safe(p[1], p[0]), der = safe(p[2], p[0]);
        h += step('At the boundary ' + T('x=' + nt(p[0])) + ': the left piece is ' + T(nt(izq)) +
          ' and the right one is ' + T(nt(der)) + ' ' + T('\\Rightarrow') + ' ' +
          (Math.abs(izq - der) < 1e-6 ? ok('they match, the graph does not jump') : bad('there is a jump')));
      });
      var xs = [c1 - 1, c1, (c1 + c2) / 2, c2, c2 + 1];
      h += '<table class="ap-tbl"><tr><th>' + T('x') + '</th>' + xs.map(function (x) { return '<th>' + T(nt(x)) + '</th>'; }).join('') + '</tr>' +
        '<tr><td>' + T('f(x)') + '</td>' + xs.map(function (x) {
          var y = F(x); return '<td>' + (isNaN(y) ? bad('\u2014') : T(nt(y))) + '</td>';
        }).join('') + '</tr></table>';
      /* extremos de cada tramo: relleno si pertenece a la función, hueco si no */
      var marcas = [];
      [[c1, f1, f2], [c2, f2, f3]].forEach(function (p) {
        var izq = safe(p[1], p[0]), der = safe(p[2], p[0]);
        if (isFinite(izq)) marcas.push({ type: 'points', pts: [[p[0], izq]], fill: '#1a6fc4' });
        if (isFinite(der) && !(Math.abs(izq - der) < 1e-6)) marcas.push({ type: 'points', pts: [[p[0], der]], fill: '#1a6fc4', open: true });
      });
      h += plot([{ type: 'fn', f: F }, { type: 'vline', x: c1, color: '#cbd5e1' }, { type: 'vline', x: c2, color: '#cbd5e1' }].concat(marcas),
        { xmin: -6, xmax: 10, ymin: -6, ymax: 8 });
      return h;
    });
  };

  FN.absoluto = function (root) {
    var out = shell(root, 'Applet · Absolute value function', [
      'The absolute value is a piecewise function: $|x|=x$ if $x\\geq 0$ and $|x|=-x$ if $x<0$. Its graph consists of two rays that meet at the origin.',
      'Compare two different transformations. $|f(x)|$ reflects the negative part upwards. $f(|x|)$ copies the right-hand side onto the left.',
      'Try <code>x-2</code>, <code>x^2-4</code> and <code>x^3</code>. With the cubic, the difference between the two transformations is striking.',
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
      h += step(T('\\left|f(x)\\right|') + ' is obtained by reflecting in the horizontal axis the part of the graph that was below it.');
      h += step(T('f\\left(|x|\\right)') + ' is obtained by erasing the left side and replacing it with the mirror image of the right side. That is why it is always ' + ok('even') + '.');
      h += plot([{ type: 'fn', f: f, color: '#2a76dd', dash: true },
                 { type: 'fn', f: g1, color: '#e63946' },
                 { type: 'fn', f: g2, color: '#2a9d8f' }], W0);
      return h;
    });
  };

  FN.parteentera = function (root) {
    var out = shell(root, 'Applet · Integer part (floor) function', [
      'The integer part assigns to each number the greatest integer less than or equal to it. It is a piecewise function with infinitely many constant pieces.',
      'It appears in tiered pricing. Example from the book: a supermarket gives a $5$-euro voucher for every $40$ euros spent, which is modeled by $f(x)=5\\left[\\dfrac{x}{40}\\right]$.',
      'Change the voucher and the tier and check how much a customer gets depending on the purchase.',
      'The fractional part is obtained as $x-[x]$, and it is a periodic function with period $1$.',
      'A <b>fixed fee</b> models pricing schemes such as postage: $f(x)=c+v\\left[\\dfrac{x}{t}\\right]$.'
    ],
      '<div class="ap-row">' + mini('v', 'per step', 5) + mini('t', 'every', 40) + mini('c', 'fixed fee', 0) + mini('x', 'x =', 95) + '</div>');

    live(root, out, function () {
      var v = nv(root, 'v'), t = nv(root, 't'), c = nv(root, 'c'), x = nv(root, 'x');
      if (!(t > 0)) throw new Error('the tier must be positive.');
      var f = function (u) { return c + v * Math.floor(u / t); };
      var h = step('Model: ' + T('f(x)=' + (c ? nt(c) + '+' : '') + nt(v) + '\\left[\\dfrac{x}{' + nt(t) + '}\\right]'));
      h += step('For ' + T('x=' + nt(x)) + ': ' + T('\\left[\\dfrac{' + nt(x) + '}{' + nt(t) + '}\\right]=' +
        nt(Math.floor(x / t))) + ', so ' + chip(T('f(' + nt(x) + ')=' + nt(f(x)))));
      h += step(note('Notice the jump: the value does not change until ' + T('x=' + nt((Math.floor(x / t) + 1) * t)) +
        '. Increasing the variable a little may change nothing, or change everything.'));
      h += plot([{ type: 'fn', f: f, color: '#8e44ad' }],
        { xmin: 0, xmax: Math.max(4 * t, x * 1.3), ymin: Math.min(0, c) - Math.abs(v), ymax: Math.max(c, f(Math.max(4 * t, x * 1.3))) + 2 * Math.abs(v) });
      return h;
    });
  };

  /* =================================================================
     9. APPLETS · OPERACIONES, COMPOSICION, TRANSFORMACIONES
     ================================================================= */

  FN.operaciones = function (root) {
    var out = shell(root, 'Applet · Operations with functions', [
      'Functions can be added, subtracted, multiplied and divided point by point. The domain of the result is the <b>intersection</b> of the domains.',
      'In the quotient there is an extra condition: we must also remove the points where the divisor is zero.',
      'Example of the book: $f(x)=x^{2}-2x$ and $g(x)=\\dfrac{3}{x}$. Check that $(f\\cdot g)(x)=3x-6$ for $x\\neq 0$ and that $(f\\cdot g)(2)=0$.',
      'Also try <code>sqrt(x)</code> with <code>x/(x+1)</code> and look for the problem points.'
    ], rowText('f', 'f(x) =', 'x^2-2x') + rowText('g', 'g(x) =', '3/x') +
       '<div class="ap-row">' + mini('x0', 'evaluate at x', 2, 0.5) +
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
      H.dens = (f.dens || []).concat(g.dens || [], op === '/' ? [g] : []);
      var simb = op === '+' ? '+' : op === '-' ? '-' : op === '*' ? '\\cdot ' : '/';
      var h = step('Functions: ' + T('f(x)=' + toTex(val(root, 'f'))) + ' and ' + T('g(x)=' + toTex(val(root, 'g'))));
      h += step(key('Operation: ') + T('\\left(f' + simb + 'g\\right)(x)=f(x)' + simb + 'g(x)'));
      var a0 = safe(f, x0), b0 = safe(g, x0), y0 = H(x0);
      h += step('At ' + T('x=' + nt(x0)) + ': ' + T('f=' + nt(a0)) + ', ' + T('g=' + nt(b0)) + ' ' +
        T('\\Rightarrow') + ' ' + (isNaN(y0) ? bad('does not exist') : chip(T(nt(y0)))));
      h += step(key('Domain of the result: ') + T('\\text{Dom}(f)\\cap\\text{Dom}(g)') +
        (op === '/' ? ', also removing the points where ' + T('g(x)=0') : ''));
      if (op === '/') {
        var zg = zeros(g, -8, 8);
        h += step('Zeros of ' + T('g') + ' detected: ' + (zg.length
          ? zg.map(function (v) { return chip(T(nt(v)), true); }).join('') : 'none in the window'));
      }
      h += plot([{ type: 'fn', f: f, color: '#90a4ae', dash: true },
                 { type: 'fn', f: g, color: '#607d8b', dash: true },
                 { type: 'fn', f: H, color: '#2a76dd' },
                 isNaN(y0) ? null : { type: 'points', pts: [[x0, y0]], labels: true }], W0);
      h += step(note('In gray, the two starting functions; in blue, the result of the operation.'));
      return h;
    });
  };

  FN.composicion = function (root) {
    var out = shell(root, 'Applet · Composition of functions', [
      'To compose is to apply one function to the result of another: $\\left(g\\circ f\\right)(x)=g\\left(f(x)\\right)$. First $f$ acts and then $g$.',
      'Order matters, and the two compositions almost never coincide. Check it with <code>x+1</code> and <code>x^2</code>.',
      'Try $f(x)=$<code>x-3</code> with $g(x)=$<code>sqrt(x)</code>. The composition $g\\circ f$ only exists where $f(x)\\geq 0$.',
      'A special case: if $g$ is the inverse of $f$, then $\\left(g\\circ f\\right)(x)=x$. Try <code>3x+9</code> with <code>x/3-3</code>.'
    ], rowText('f', 'f(x) =', 'x-3') + rowText('g', 'g(x) =', 'sqrt(x)') +
       '<div class="ap-row">' + mini('x0', 'follow the value x', 7, 0.5) + '</div>');

    live(root, out, function () {
      var f = compile(val(root, 'f')), g = compile(val(root, 'g')), x0 = nv(root, 'x0');
      var gf = function (x) { var v = safe(f, x); return isNaN(v) ? NaN : safe(g, v); };
      var fg = function (x) { var v = safe(g, x); return isNaN(v) ? NaN : safe(f, v); };
      gf.dens = (f.dens || []).concat(densDe(g.dens, function (x) { return safe(f, x); }));
      fg.dens = (g.dens || []).concat(densDe(f.dens, function (x) { return safe(g, x); }));
      var a = safe(f, x0), b = isNaN(a) ? NaN : safe(g, a);
      var h = step('Functions: ' + T('f(x)=' + toTex(val(root, 'f'))) + ' and ' + T('g(x)=' + toTex(val(root, 'g'))));
      h += step(key('Path of the value: ') + T(nt(x0)) + ' ' + T('\\xrightarrow{\\ f\\ }') + ' ' +
        (isNaN(a) ? bad('does not exist') : T(nt(a))) + ' ' + T('\\xrightarrow{\\ g\\ }') + ' ' +
        (isNaN(b) ? bad('does not exist') : chip(T(nt(b)))));
      h += step(key('Existence condition: ') + 'for it to exist ' + T('\\left(g\\circ f\\right)(x)') +
        ', the value ' + T('f(x)') + ' must belong to the domain of ' + T('g') + '.');
      var c1 = gf(x0), c2 = fg(x0);
      h += step('Comparing the order at ' + T('x=' + nt(x0)) + ': ' + T('\\left(g\\circ f\\right)(' + nt(x0) + ')=' + nt(c1)) +
        ' versus ' + T('\\left(f\\circ g\\right)(' + nt(x0) + ')=' + nt(c2)) + ' ' +
        (isNaN(c1) && isNaN(c2) ? note('(none of them exists at ' + T('x=' + nt(x0)) + ')')
          : Math.abs(c1 - c2) < 1e-9 ? note('(they coincide at this point, but this need not always happen)')
          : ok('(different: order matters)')));
      h += plot([{ type: 'fn', f: f, color: '#90a4ae', dash: true },
                 { type: 'fn', f: g, color: '#607d8b', dash: true },
                 { type: 'fn', f: gf, color: '#2a76dd' },
                 { type: 'fn', f: fg, color: '#e63946' }], W0);
      h += step(note('In blue ' + T('g\\circ f') + ' and in red ' + T('f\\circ g') + '. In gray, the original functions.'));
      return h;
    });
  };

  FN.transformaciones = function (root) {
    var out = shell(root, 'Applet · Elementary transformations', [
      'Once the graph of $f$ is known, others are obtained without making tables: $f(x)+k$ shifts it vertically, $f(x-h)$ shifts it horizontally, $-f(x)$ reflects it in the horizontal axis and $f(-x)$ in the vertical axis.',
      'Watch out for the horizontal sign: $f(x-h)$ with $h>0$ shifts to the <b>right</b>, even though the sign is minus. It is the most common mistake in this topic.',
      'The factor $a$ multiplies the height: with $|a|>1$ it stretches, with $0<|a|<1$ it flattens, and with $a<0$ it reflects.',
      'Example from the book: starting from $f(x)=x^{2}-2x+1$, obtain $x^{2}-2x+3$, $x^{2}-2x-2$ and $\\left(x-1\\right)^{2}-2\\left(x-1\\right)+1$.'
    ], rowText('f', 'f(x) =', 'x^2') +
       range('a', 'factor a', -3, 3, 1, 0.25) +
       range('h', 'shift h', -5, 5, 0, 0.5) +
       range('k', 'shift k', -5, 5, 0, 0.5) +
       '<div class="ap-row"><label class="ap-lab">reflect x</label><select class="ap-sel" data-role="rx">' +
       '<option value="1">no</option><option value="-1">yes, f(-x)</option></select></div>');

    live(root, out, function () {
      var f = compile(val(root, 'f')), a = nv(root, 'a'), hh = nv(root, 'h'), k = nv(root, 'k');
      var rx = parseFloat(val(root, 'rx'));
      var G = function (x) { var v = safe(f, rx * (x - hh)); return isNaN(v) ? NaN : a * v + k; };
      G.dens = densDe(f.dens, function (x) { return rx * (x - hh); });
      var h = step(key('Base: ') + T('f(x)=' + toTex(val(root, 'f'))));
      var arg = Math.abs(hh) < 1e-9 ? (rx < 0 ? '-x' : 'x')
        : (rx < 0 ? '-\\left(x-' + nt(hh) + '\\right)' : 'x-' + nt(hh));
      var coef = Math.abs(a - 1) < 1e-9 ? '' : Math.abs(a + 1) < 1e-9 ? '-' : nt(a) + '\\,';
      h += step(key('Transformed: ') + T('g(x)=' + (Math.abs(a) < 1e-9 ? nt(k)
        : coef + 'f\\left(' + arg + '\\right)' + (Math.abs(k) < 1e-9 ? '' : '+' + nt(k)))));
      var desc = [];
      if (Math.abs(hh) > 1e-9) desc.push('horizontal shift of ' + nt(Math.abs(hh)) + ' units to the ' + (hh > 0 ? 'right' : 'left'));
      if (Math.abs(k) > 1e-9) desc.push('vertical shift of ' + nt(Math.abs(k)) + ' units ' + (k > 0 ? 'up' : 'down'));
      if (Math.abs(a - 1) > 1e-9) desc.push((a < 0 ? 'reflection in the horizontal axis and ' : '') +
        (Math.abs(a) > 1 ? 'vertical stretch' : 'vertical compression') + ' by a factor of ' + nt(Math.abs(a)));
      if (rx < 0) desc.push('reflection in the vertical axis');
      h += step(key('Reading: ') + (desc.length ? desc.join('; ') + '.' : 'no transformation, ' + T('g=f') + '.'));
      h += step('Check at a point: ' + T('f(1)=' + nt(safe(f, 1))) + ' and ' + T('g(' + nt(hh + rx) + ')=' + nt(G(hh + rx))));
      h += plot([{ type: 'fn', f: f, color: '#78909c', dash: true }, { type: 'fn', f: G, color: '#2a76dd' }], W0);
      h += step(note('In dashed gray, the original function; in blue, the transformed one.'));
      return h;
    });
  };

  FN.diagnostico = function (root) {
    var out = shell(root, 'Applet · Module diagnostics', [
      'Service applet: checks KaTeX, the expression compiler and the drawing.',
      'Enter any expression to see how the engine reads it.'
    ], rowText('f', 'test', 'sqrt(x^2-1)/(x-3)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = compile(src);
      var h = step('KaTeX: ' + (window.katex ? ok('loaded') : bad('not loaded')) + ' · auto-render: ' +
        (window.renderMathInElement ? ok('available') : bad('not available')));
      h += step('Compiler: ' + ok('correct') + ' · LaTeX translation: ' + T(toTex(src)));
      h += step('Values: ' + [-2, 0, 2, 4].map(function (x) {
        var y = safe(f, x);
        return T('f(' + x + ')=' + (isNaN(y) ? '\\text{does not exist}' : nt(y)));
      }).join(' \u00b7 '));
      h += step('Notation test: ' + T('\\dfrac{-b\\pm\\sqrt{b^{2}-4ac}}{2a}') + ', ' +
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
          node.innerHTML = errBox('the applet “' + k + '” could not start: ' + (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = errBox('there is no applet with the key “' + k + '\u00bb.');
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
