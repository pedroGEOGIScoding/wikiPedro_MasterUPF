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

  var kt = MX.kt;
  function T(t) { return '$' + t + '$'; }
  function TD(t) { return '$$' + t + '$$'; }

  function head(title, bullets) {
    return '<div class="ap-head"><h4 class="ap-title">' + title + '</h4><ul class="ap-help">' +
      bullets.map(function (b) { return '<li>' + b + '</li>'; }).join('') + '</ul></div>';
  }
  function errBox(m) { return '<div class="ap-err">Warning: ' + m + '</div>'; }
  function step(h) { return '<div class="ap-step">' + h + '</div>'; }
  /* resultado destacado, con el mismo formato que los applets de 2.º */
  function destaca(valor, etiqueta) {
    valor = valor.split('\\lim_').join('\\lim\\limits_'); /* la variable, debajo de «lim»: ocupa menos en el móvil */
    return '<div class="ap-res"><span class="ap-res-num">' + valor + '</span><span class="ap-res-lab">' + etiqueta + '</span></div>';
  }
  /* límite de un cálculo: destacado si hay valor; si no, como paso normal */
  function destacaLim(L) { return hay(L) ? destaca(T(lt(L)), 'value of the limit') : step(key('Result: ') + desc(L)); }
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

  /* Notación científica para números enormes o diminutos. */
  function cient(x) {
    var p = x.toExponential(4).split('e');
    return String(parseFloat(p[0])).replace('.', '.') + '\\cdot 10^{' + parseInt(p[1], 10) + '}';
  }
  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

  function nt(x, d) {
    if (x === null || x === undefined) return '\\text{undefined}';
    if (x === Infinity) return '+' + INF;
    if (x === -Infinity) return '-' + INF;
    if (typeof x === 'number' && !isFinite(x)) return '\\text{does not exist}';
    var k = (d === undefined ? 6 : d);
    if (Math.abs(x) >= 1e15) return cient(x);
    var r = Math.round(nz(x) * Math.pow(10, k)) / Math.pow(10, k);
    return Number.isInteger(r) ? String(r) : String(r).replace('.', '.');
  }
  function num(x, d) {
    if (x === Infinity) return '+\u221E';
    if (x === -Infinity) return '\u2212\u221E';
    if (x === null || x === undefined || (typeof x === 'number' && !isFinite(x))) return 'does not exist';
    if (Math.abs(x) >= 1e15) {
      var p = x.toExponential(3).split('e');
      return String(parseFloat(p[0])).replace('.', '.').replace(/^-/, '−') + '·10' +
        String(parseInt(p[1], 10)).split('').map(function (c) { return SUP[c]; }).join('');
    }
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
    if (!parts.length) throw new Error('enter the coefficients separated by commas, for example <code>3,-5,3</code>.');
    var c = parts.map(function (t) {
      var v = parseFloat(t.replace(',', '.'));
      if (!isFinite(v)) throw new Error('the Coefficient <code>' + t + '</code> is not a number.');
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
  function escalaPol(c, x) {
    var t = 0, i, n = c.length - 1;
    for (i = 0; i < c.length; i++) t += Math.abs(c[i] * Math.pow(x, n - i));
    return Math.max(1, t);
  }
  function anula(c, x) { return Math.abs(polEval(c, x)) <= 1e-9 * escalaPol(c, x); }
  function polDer(c) {
    var n = polDeg(c), d = [], i;
    for (i = 0; i < n; i++) d.push(c[i] * (n - i));
    return d.length ? d : [0];
  }
  /* Raíces reales, también las múltiples: entre dos puntos críticos seguidos
     un polinomio es monótono. */
  function polRoots(c) {
    if (polDeg(c) < 1) return [];
    var B = 0, i;
    for (i = 1; i < c.length; i++) B = Math.max(B, Math.abs(c[i] / c[0]));
    B += 1;
    function todas(p) {
      var res = [], j, k, a, b, m;
      if (polDeg(p) < 1) return res;
      if (polDeg(p) === 1) return [-p[1] / p[0]];
      var pts = [-B].concat(todas(polDer(p)).filter(function (x) { return x > -B && x < B; }), [B]);
      for (j = 0; j < pts.length; j++) if (anula(p, pts[j])) res.push(pts[j]);
      for (j = 0; j < pts.length - 1; j++) {
        a = pts[j]; b = pts[j + 1];
        if (anula(p, a) || anula(p, b) || polEval(p, a) * polEval(p, b) > 0) continue;
        for (k = 0; k < 90; k++) { m = (a + b) / 2; if (polEval(p, a) * polEval(p, m) <= 0) b = m; else a = m; }
        res.push((a + b) / 2);
      }
      res.sort(function (u, v) { return u - v; });
      return res.filter(function (v, q) { return !q || v - res[q - 1] > 1e-6; });
    }
    return todas(c).map(function (v) {
      var r = Math.round(v * 1e6) / 1e6;
      if (Math.abs(v - r) < 1e-7) v = r;
      return v === 0 ? 0 : v;
    });
  }
  function mult(c, r) {
    var m = 0, p = c;
    while (m < 12 && anula(p, r)) { m++; if (p.length === 1) break; p = polDer(p); }
    return m;
  }
  /* En un cero del denominador: ¿hueco (evitable) o asíntota vertical? */
  function enPolo(P, Q, r) {
    var mp = mult(P, r), mq = mult(Q, r);
    if (mp >= mq) {
      var y = 0, a = P, b = Q, k;
      if (mp === mq) {
        for (k = 0; k < mq; k++) { a = polDer(a); b = polDer(b); }
        y = polEval(a, r) / polEval(b, r);
      }
      return { hueco: true, y: y, mp: mp, mq: mq };
    }
    var f = function (x) { return polEval(P, x) / polEval(Q, x); };
    return { hueco: false, mp: mp, mq: mq, izq: f(r - 1e-5) > 0 ? Infinity : -Infinity, der: f(r + 1e-5) > 0 ? Infinity : -Infinity };
  }
  /* Monomio c·vⁿ sin coeficientes 1 escritos. */
  function mon(c, n, v) {
    v = v || 'n';
    if (n === 0) return nt(c);
    var co = c === 1 ? '' : (c === -1 ? '-' : nt(c));
    return co + v + (n === 1 ? '' : '^{' + nt(n) + '}');
  }


  /* =================================================================
     3. EVALUADOR DE EXPRESIONES  f(x)
     ================================================================= */

  function tokenize(s) {
    s = window.mxAlias(s).replace(/\s/g, '').replace(/,/g, '.').replace(/−/g, '-').replace(/²/g, '^2').replace(/³/g, '^3');
    var t = [], i = 0;
    var names = ['sqrt', 'cbrt', 'abs', 'ln', 'log', 'exp', 'sin', 'sen', 'cos', 'tan', 'pi'];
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
      if (matched) { t.push({ t: matched === 'pi' ? 'c' : 'f', v: matched === 'sen' ? 'sin' : matched }); i += matched.length; continue; }
      if (c === 'x' || c === 'n') { t.push({ t: 'x' }); i++; continue; }
      if (c === 'e') { t.push({ t: 'c', v: 'e' }); i++; continue; }
      if ('+-*/^()'.indexOf(c) >= 0) { t.push({ t: c }); i++; continue; }
      throw new Error('I cannot read the character <code>' + c + '</code>. Use <code>x</code> or <code>n</code>, numbers and the functions <code>sqrt</code>, <code>cbrt</code>, <code>ln</code>, <code>log</code>, <code>exp</code>, <code>abs</code>.');
    }
    return t;
  }

  /* Dos «álgebras» para el mismo analizador: numérica y de cocientes de polinomios.
     Dividir entre cero no está definido (NaN), de modo que un valor infinito solo
     aparece cuando el número es demasiado grande para el ordenador. */
  var NUMERICA = {
    num: function (v) { return function () { return v; }; },
    x: function () { return function (x) { return x; }; },
    add: function (a, b) { return function (x) { return a(x) + b(x); }; },
    sub: function (a, b) { return function (x) { return a(x) - b(x); }; },
    mul: function (a, b) { return function (x) { return a(x) * b(x); }; },
    div: function (a, b) { return function (x) { var d = b(x); return d === 0 ? NaN : a(x) / d; }; },
    neg: function (a) { return function (x) { return -a(x); }; },
    pow: function (a, b) {
      return function (x) { var u = a(x), v = b(x); return u === 0 && v < 0 ? NaN : Math.pow(u, v); };
    },
    fun: function (n, a) {
      var F = {
        sqrt: function (v) { return v < 0 ? NaN : Math.sqrt(v); },
        cbrt: Math.cbrt, abs: Math.abs,
        ln: function (v) { return v <= 0 ? NaN : Math.log(v); },
        log: function (v) { return v <= 0 ? NaN : Math.log10(v); },
        exp: Math.exp, sin: Math.sin, cos: Math.cos, tan: Math.tan
      }[n];
      return function (x) { return F(a(x)); };
    }
  };

  /* Polinomios con coeficientes en orden ascendente. */
  function aSum(a, b, s) {
    var r = [], i;
    for (i = 0; i < Math.max(a.length, b.length); i++) r.push((a[i] || 0) + (s || 1) * (b[i] || 0));
    while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12) r.pop();
    return r;
  }
  function aProd(a, b) {
    var r = [], i, j;
    for (i = 0; i < a.length + b.length - 1; i++) r.push(0);
    for (i = 0; i < a.length; i++) for (j = 0; j < b.length; j++) r[i + j] += a[i] * b[j];
    return aSum(r, [0]);
  }
  function aIgual(a, b) { return a.length === b.length && a.every(function (v, i) { return Math.abs(v - b[i]) < 1e-12; }); }
  function suma(a, b, s) {
    if (aIgual(a.d, b.d)) return { n: aSum(a.n, b.n, s), d: a.d };
    return { n: aSum(aProd(a.n, b.d), aProd(b.n, a.d), s), d: aProd(a.d, b.d) };
  }
  var RACIONAL = {
    num: function (v) { return { n: [v], d: [1] }; },
    x: function () { return { n: [0, 1], d: [1] }; },
    add: function (a, b) { return suma(a, b, 1); },
    sub: function (a, b) { return suma(a, b, -1); },
    mul: function (a, b) { return { n: aProd(a.n, b.n), d: aProd(a.d, b.d) }; },
    div: function (a, b) { return { n: aProd(a.n, b.d), d: aProd(a.d, b.n) }; },
    neg: function (a) { return { n: aProd(a.n, [-1]), d: a.d }; },
    pow: function (a, b) {
      if (b.n.length > 1 || b.d.length > 1) throw new Error('not rational');
      var k = b.n[0] / b.d[0];
      if (k !== Math.round(k) || Math.abs(k) > 8) throw new Error('not rational');
      var r = { n: [1], d: [1] }, i;
      for (i = 0; i < Math.abs(k); i++) r = RACIONAL.mul(r, a);
      return k < 0 ? { n: r.d, d: r.n } : r;
    },
    fun: function () { throw new Error('not rational'); }
  };
  function recorta(c) { c = c.slice(); while (c.length > 1 && Math.abs(c[0]) < 1e-12) c.shift(); return c; }
  /* Cociente de polinomios (coeficientes en orden descendente) o null. */
  function racDe(src) {
    try {
      var r = parse(src, RACIONAL);
      return { P: recorta(r.n.slice().reverse()), Q: recorta(r.d.slice().reverse()) };
    } catch (e) { return null; }
  }

  function parse(src, alg) {
    alg = alg || NUMERICA;
    var t = tokenize(src), p = 0;
    function peek() { return t[p]; }
    function eat(k) { if (t[p] && t[p].t === k) { p++; return true; } return false; }
    function expr() {
      var v = term();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        var op = t[p++].t, r = term();
        v = op === '+' ? alg.add(v, r) : alg.sub(v, r);
      }
      return v;
    }
    function term() {
      var v = unary();
      while (peek() && ['*', '/', 'x', 'c', 'f', '('].indexOf(peek().t) >= 0) {
        if (peek().t === '*' || peek().t === '/') {
          var op = t[p++].t, r = unary();
          v = op === '*' ? alg.mul(v, r) : alg.div(v, r);
        } else v = alg.mul(v, power());   /* producto sin signo: 2x, 3(x+1) */
      }
      return v;
    }
    function unary() {
      if (eat('-')) return alg.neg(unary());
      if (eat('+')) return unary();
      return power();
    }
    function power() {
      var b = atom();
      if (eat('^')) return alg.pow(b, unary());
      return b;
    }
    function atom() {
      var k = peek();
      if (!k) throw new Error('the expression is incomplete.');
      if (k.t === 'n') { p++; return alg.num(k.v); }
      if (k.t === 'x') { p++; return alg.x(); }
      if (k.t === 'c') { p++; return alg.num(k.v === 'e' ? Math.E : Math.PI); }
      if (k.t === 'f') {
        p++;
        if (!eat('(')) throw new Error('the parenthesis is missing after <code>' + k.v + '</code>.');
        var a = expr();
        if (!eat(')')) throw new Error('a closing parenthesis is missing.');
        return alg.fun(k.v, a);
      }
      if (k.t === '(') {
        p++;
        var v2 = expr();
        if (!eat(')')) throw new Error('a closing parenthesis is missing.');
        return v2;
      }
      throw new Error('I did not expect that symbol in the expression.');
    }

    var f = expr();
    if (p < t.length) throw new Error('there is something extra at the end of the expression. Check the brackets and operators.');
    if (alg === NUMERICA) { var r = racDe(src); if (r) f.rac = r; }
    return f;
  }

  /* Parte la expresión por su operación principal: {op, a, b} o null. */
  function envuelta(t) {
    if (t.charAt(0) !== '(' || t.charAt(t.length - 1) !== ')') return false;
    var d = 0, i;
    for (i = 0; i < t.length; i++) {
      if (t[i] === '(') d++; else if (t[i] === ')') d--;
      if (d === 0 && i < t.length - 1) return false;
    }
    return true;
  }
  function partir(src) {
    var s = String(src).replace(/\s/g, '').replace(/−/g, '-');
    while (envuelta(s)) s = s.slice(1, -1);
    var d = 0, i, c, mul = -1;
    for (i = s.length - 1; i > 0; i--) {
      c = s[i];
      if (c === ')') d++;
      else if (c === '(') d--;
      else if (d === 0) {
        if ((c === '+' || c === '-') && '+-*/^('.indexOf(s[i - 1]) < 0) return { op: c, a: s.slice(0, i), b: s.slice(i + 1) };
        if ((c === '*' || c === '/') && mul < 0) mul = i;
      }
    }
    if (mul > 0) return { op: s[mul], a: s.slice(0, mul), b: s.slice(mul + 1) };
    d = 0;
    for (i = 0; i < s.length; i++) {
      c = s[i];
      if (c === '(') d++;
      else if (c === ')') d--;
      else if (d === 0 && c === '^') return { op: '^', a: s.slice(0, i), b: s.slice(i + 1) };
    }
    return null;
  }

  /* ---- Límites ----
     Con cocientes de polinomios el resultado es exacto (grados y
     simplificación de factores). En los demás casos se estima con valores cada
     vez más cercanos al punto (o más grandes) y se distingue: convergencia
     (con extrapolación de Aitken), divergencia a infinito, oscilación y casos
     que no se pueden decidir. */
  function limRacInf(r, sgn) {
    var P = r.P, Q = r.Q;
    if (Q.length === 1 && Q[0] === 0) return { v: null, kind: 'nd' };
    if (P.length === 1 && P[0] === 0) return { v: 0, kind: 'fin' };
    var m = P.length - 1, k = Q.length - 1, c = P[0] / Q[0];
    if (m < k) return { v: 0, kind: 'fin' };
    if (m === k) return { v: c, kind: 'fin' };
    return { v: (c > 0 ? 1 : -1) * (sgn < 0 && (m - k) % 2 ? -1 : 1) * Infinity, kind: 'inf' };
  }
  function limRacAt(r, a, side) {
    var P = r.P, Q = r.Q;
    if (Q.length === 1 && Q[0] === 0) return { v: null, kind: 'nd' };
    if (!anula(Q, a)) {
      var y = polEval(P, a) / polEval(Q, a);
      return { v: y === 0 ? 0 : y, kind: 'fin' };
    }
    var e = enPolo(P, Q, a);
    if (e.hueco) return { v: e.y, kind: 'fin' };
    return { v: side === '-' ? e.izq : e.der, kind: 'inf' };
  }
  function etapa(f, xs) {
    var v = [], i, y, s = 0;
    for (i = 0; i < xs.length; i++) {
      y = f(xs[i]);
      if (!isNaN(y)) v.push(y);
    }
    if (v.length < 2) return null;
    var mx = Math.max.apply(null, v), mn = Math.min.apply(null, v);
    for (i = 0; i < v.length; i++) s += v[i];
    return { m: s / v.length, mx: mx, mn: mn, d: mx - mn };
  }
  function estima(f, etapas) {
    var e = etapas.map(function (xs) { return etapa(f, xs); }).filter(function (x) { return x; });
    if (e.length < 3) return { v: null, kind: 'nd' };
    var q = e[e.length - 3], p = e[e.length - 2], u = e[e.length - 1];
    if (u.mn === Infinity) return { v: Infinity, kind: 'inf' };
    if (u.mx === -Infinity) return { v: -Infinity, kind: 'inf' };
    if (!isFinite(u.mx) || !isFinite(u.mn)) return { v: NaN, kind: 'osc' };
    var pos = q.mn > 0 && p.mn > 0 && u.mn > 0, neg = q.mx < 0 && p.mx < 0 && u.mx < 0;
    var d1 = Math.abs(p.m) - Math.abs(q.m), d2 = Math.abs(u.m) - Math.abs(p.m);
    if ((pos || neg) && d1 > 0 && d2 > 0.05 && d2 >= 0.5 * d1) return { v: pos ? Infinity : -Infinity, kind: 'inf' };
    if (u.d > 1e-3 * Math.max(1, Math.abs(u.m)) && u.d > 0.5 * p.d) return { v: NaN, kind: 'osc' };
    var a = q.m, b = p.m, c = u.m, den = (c - b) - (b - a), L = c;
    /* convergencia demasiado lenta para estimarla */
    if (Math.abs(c - b) > 0.5 * Math.abs(b - a) && Math.abs(c - b) > 1e-3) return { v: undefined, kind: 'nd' };
    if (Math.abs(den) > 1e-13 * Math.max(1, Math.abs(c))) {
      var t = c - (c - b) * (c - b) / den;
      if (isFinite(t) && Math.abs(t - c) <= 3 * Math.abs(c - b) + 1e-12) L = t;
    }
    var r = Math.round(L * 1e5) / 1e5;
    if (Math.abs(L - r) < 5e-7 * Math.max(1, Math.abs(L))) L = r;
    var r4 = Math.round(L * 1e4) / 1e4;
    if (Math.abs(L - r4) < 2e-6) L = r4;
    if (Math.abs(L) < 1e-5 && Math.abs(c) < 0.02) L = 0;
    if (Math.abs(L) < 1e-4 && Math.abs(c) < 0.02 && Math.abs(c) < 0.4 * Math.abs(b)) L = 0;
    return { v: L === 0 ? 0 : L, kind: 'fin' };
  }
  function limitAt(f, a, side) {
    if (f.rac) return limRacAt(f.rac, a, side);
    var s = side === '-' ? -1 : 1;
    return estima(f, [1e-2, 1e-3, 1e-4, 1e-5].map(function (h) {
      return [1, 1.31, 1.77, 2.2, 3.1, 4.7].map(function (k) { return a + s * h * k; });
    }));
  }
  function limitInf(f, sgn) {
    if (f.rac) return limRacInf(f.rac, sgn);
    return estima(f, [1e3, 1e4, 1e5, 1e6].map(function (M) {
      return [0, 0.31, 1, 1.77, 2, 3, 4, 5].map(function (k) { return sgn * (M + k); });
    }));
  }
  /* Sucesiones: solo n natural. */
  function limitSeq(f) {
    if (f.rac) return limRacInf(f.rac, 1);
    function etapas(Ms) {
      return Ms.map(function (M) { return [0, 1, 2, 3, 4, 5, 6, 7].map(function (k) { return M + k; }); });
    }
    var L = estima(f, etapas([1e3, 1e4, 1e5, 1e6]));
    /* si los números se desbordan, se prueba con valores más pequeños */
    if (L.v === null) L = estima(f, etapas([20, 40, 80, 160]));
    return L;
  }

  /* =================================================================
     4. FIGURAS
     ================================================================= */

  /* Las figuras usan el núcleo común (MX.grafica), como en 2.º. */
  var ZONA = null;
  /* Huecos evitables de una curva: la función no existe pero el límite sí; se marcan con un punto vacío. */
  function huecosCurva(f, x0, x1) {
    var xs = [], k;
    if (f.rac) xs = polRoots(f.rac.Q);
    else for (k = Math.ceil(x0 * 12); k <= x1 * 12; k++) if (!isFinite(f(k / 12))) xs.push(k / 12);
    return xs.filter(function (h) { return h > x0 && h < x1; }).reduce(function (res, h) {
      if (f.rac) {
        var A = limRacAt(f.rac, h, '-'), B = limRacAt(f.rac, h, '+');
        if (A.kind === 'fin' && B.kind === 'fin') res.push({ x: h, y: A.v });
      } else {
        var l = f(h - 1e-6), r = f(h + 1e-6);
        if (isFinite(l) && isFinite(r) && Math.abs(l) < 1e5 && Math.abs(l - r) < 1e-3 * (1 + Math.abs(l)) &&
            Math.abs(l - f(h - 1e-4)) < 1e-2 * (1 + Math.abs(l))) res.push({ x: h, y: (l + r) / 2 });
      }
      return res;
    }, []);
  }
  function plotSVG(o) {
    var W = MX.ancho(ZONA);
    var propios = (o.points || []).filter(function (q) { return q; });
    var vacios = [];
    (o.curves || []).forEach(function (c) {
      huecosCurva(c.f, o.x0, o.x1).forEach(function (h) {
        if (propios.some(function (q) { return Math.abs(q.x - h.x) < 1e-6 && Math.abs(q.y - h.y) < 1e-4; })) return;
        vacios.push({ x: h.x, y: h.y, open: true, color: c.color || '#1a6fc4' });
      });
    });
    return MX.grafica({
      W: W, H: Math.max(230, Math.min(o.H ? o.H + 40 : 360, Math.round(W * 0.62))),
      x0: o.x0, x1: o.x1, y0: o.y0, y1: o.y1,
      curvas: (o.curves || []).map(function (c) { return { f: c.f, color: c.color, w: c.w }; }),
      vlines: (o.vasym || []).map(function (x) { return { x: x, color: '#e63946' }; }),
      hlines: (o.hasym || []).map(function (y) { return { y: y, color: '#2e7d32' }; }),
      rectas: (o.oasym || []).map(function (r) { return { m: r.m, n: r.n, color: '#8e44ad' }; }),
      pts: vacios.concat(propios.map(function (q) {
        return { x: q.x, y: q.y, open: q.open, color: q.color, label: q.lbl ? plain(q.lbl) : null };
      })),
      pie: o.pie
    });
  }

  /* Diagrama de puntos de una sucesión. */
  function seqSVG(terms, lim) {
    var n = terms.length;
    var vals = terms.filter(function (v) { return isFinite(v); });
    if (!vals.length) return '';
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
    if (isFinite(lim) && lim !== null) { lo = Math.min(lo, lim); hi = Math.max(hi, lim); }
    if (hi - lo < 1e-9) { hi = lo + 1; lo -= 1; }
    var m = (hi - lo) * 0.15; lo -= m; hi += m;
    var W = MX.ancho(ZONA);
    return MX.grafica({
      W: W, H: 250, x0: 0, x1: n + 1, y0: lo, y1: hi, enteroX: true, nx: 'n', ny: 'a\u2099',
      hlines: isFinite(lim) && lim !== null ? [{ y: lim, color: '#2e7d32', l: 'limit ' + plain(num(lim, 4)) }] : [],
      pts: terms.map(function (v, i) {
        return isFinite(v) ? { x: i + 1, y: v, color: '#1f6feb', r: 4 } : null;
      }).filter(function (q) { return q; }),
      alt: 'terms of the sequence'
    });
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
      '<input class="ap-in ap-mini" type="' + (/^-?\d+(\.\d+)?$/.test(String(value)) ? 'number' : 'text') + '" data-role="' + role + '" value="' + value +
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
  function nv(r, k) { return MX.lee(get(r, k)); }
  function iv(r, k) { return MX.leeEntero(get(r, k)); }

  function live(root, out, fn) {
    MX.live(root, out, function () { ZONA = out; return fn(); }, errBox);
  }
  function shell(root, title, bullets, controls) {
    return MX.shell(root, { title: title, bullets: bullets, controls: controls });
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

  /* valor dentro de una fórmula de una tabla */
  function vt(y, d) {
    if (isNaN(y)) return '\\text{undefined}';
    if (y === Infinity) return '\\gt 10^{308}';
    if (y === -Infinity) return '\\lt -10^{308}';
    var a = Math.abs(y);
    if (a >= 1e-12 && a < 0.5 * Math.pow(10, -(d === undefined ? 6 : d))) return cient(y);
    return nt(y, d);
  }
  /* valores calculados exactamente: los muy pequeños no son cero */
  function vx(y) { return y !== 0 && Math.abs(y) < 5e-7 ? cient(y) : vt(y, 6); }
  function chipv(v) {
    return chip(isNaN(v) ? 'undefined' : v === Infinity ? 'very large' : v === -Infinity ? '−very large' : num(v, 4));
  }
  /* resultado de un límite, como etiqueta o dentro de una fórmula */
  function desc(L) {
    if (L.kind === 'fin' || L.kind === 'inf') return chip(num(L.v, 6));
    if (L.kind === 'osc') return chip('does not exist', true);
    return note('cannot be estimated numerically');
  }
  function lt(L) { return L.kind === 'fin' || L.kind === 'inf' ? nt(L.v, 6) : L.kind === 'osc' ? '\\text{does not exist}' : '\\text{?}'; }
  function hay(L) { return L.kind === 'fin' || L.kind === 'inf'; }
  /* número como fracción sencilla (3/2, 9/2, 2/3) */
  function gtex(g) {
    var d, n = g;
    for (d = 1; d <= 6; d++) { n = Math.round(g * d); if (Math.abs(g * d - n) < 1e-4) break; }
    if (d > 6) return nt(g, 4);
    return d === 1 ? String(n) : (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
  }

  LI.sucesion = function (root) {
    var out = shell(root, 'Applet · Terms and general term', [
      'A sequence is an ordered, infinite list of real numbers: each natural number $n$ has its own term. The <b>general term</b> $a_{n}$ lets us calculate any term just by knowing its position.',
      'Enter the general term using <code>n</code>: for example <code>3*n</code>, <code>1/n</code>, <code>n^2-1</code>, <code>(-1)^n*n</code>, <code>(3*n-1)/(2*n+5)</code>.',
      'Example from the book: the sequence 3, 6, 9, 12, 15, 18, ... has $a_{n}=3n$, so $a_{10}=30$ and $a_{62}=186$.',
      'Change the term you want to look up and watch the list and the dot plot.'
    ],
      rowText('an', 'aₙ as a function of n', '3*n') +
      '<div class="ap-row">' + mini('k', 'look up aₖ with k =', 10) + mini('N', 'how many to show', 12) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var k = MX.leeEntero(get(root, 'k'), 1, 100000), N = MX.leeEntero(get(root, 'N'), 3, 40);
      var terms = [], i;
      for (i = 1; i <= N; i++) terms.push(f(i));
      var h = step(key('General term: ') + T('a_{n}=' + texify(src)));
      h += step(key('First terms: ') + terms.slice(0, 10).map(chipv).join(''));
      h += step(key('Requested term: ') + T('a_{' + k + '}=' + vt(f(k), 6)) + ' ' + note('replacing n with ' + k));
      h += step(note('A sequence can be seen as a function that assigns to each natural number $n$ a real number $a_{n}$. That is why everything you learn here will be useful later for functions.'));
      h += seqSVG(terms, NaN);
      return h;
    });
  };

  LI.monotonia = function (root) {
    var out = shell(root, 'Applet · Monotonicity and boundedness', [
      'If each term is greater than the previous one, $a_{n}\\lt a_{n+1}$, the sequence is <b>monotonically increasing</b>. If $a_{n}>a_{n+1}$, it is <b>monotonically decreasing</b>.',
      'If all the terms are less than one number and at the same time greater than another, the sequence is <b>bounded</b>.',
      'Try <code>n</code>: increasing and bounded only below; <code>(-1)^n</code>: not monotonic and bounded; <code>1/n</code>: decreasing and bounded; <code>n^2</code>: increasing and unbounded.',
      'The applet analyses the first terms and the behavior for large $n$. Key question: does every bounded sequence have a limit?'
    ], rowText('an', 'a\u2099', '(-1)^n*3/n'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var terms = [], i;
      for (i = 1; i <= 1000; i++) terms.push(f(i));
      var vals = terms.filter(isFinite);
      if (vals.length < 5) throw new Error('the sequence does not take enough finite values.');
      var cre = true, dec = true;
      for (i = 1; i < vals.length; i++) {
        var tol = 1e-12 * Math.max(1, Math.abs(vals[i]));
        if (vals[i] < vals[i - 1] - tol) cre = false;
        if (vals[i] > vals[i - 1] + tol) dec = false;
      }
      var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
      var L = limitSeq(f), sinSup = false, sinInf = false;
      if (L.kind === 'inf') { if (L.v > 0) sinSup = true; else sinInf = true; }
      else if (L.kind === 'fin') { lo = Math.min(lo, L.v); hi = Math.max(hi, L.v); }
      else {
        /* sin límite: se comparan los extremos de dos ventanas lejanas */
        var ventana = function (n0) {
          var v = [], j;
          for (j = 0; j < 60; j++) { var y = f(n0 + j); if (!isNaN(y)) v.push(y); }
          return v.length ? { max: Math.max.apply(null, v), min: Math.min.apply(null, v) } : { max: 0, min: 0 };
        };
        var A = ventana(1000), B = ventana(100000);
        sinSup = A.max === Infinity || B.max === Infinity || B.max > 1.2 * Math.max(A.max, 0) + 0.1;
        sinInf = A.min === -Infinity || B.min === -Infinity || B.min < 1.2 * Math.min(A.min, 0) - 0.1;
      }
      var h = step(key('General term: ') + T('a_{n}=' + texify(src)));
      h += step(key('First terms: ') + terms.slice(0, 8).map(chipv).join(''));
      h += step(key('Monotonicity: ') + (cre && !dec ? ok('monotonically increasing')
        : dec && !cre ? ok('monotonically decreasing')
        : cre && dec ? note('constant (neither increases nor decreases)')
        : bad('not monotonic')) + ' ' + note('(checking the first 1000 terms)'));
      h += step(key('Boundedness: ') + (!sinSup && !sinInf
        ? ok('is bounded') + ': ' + T(nt(lo, 4) + '\\le a_{n}\\le ' + nt(hi, 4))
        : sinSup && sinInf ? bad('is not bounded') + ' either above or below'
        : sinSup ? 'bounded below, ' + T('a_{n}\\ge ' + nt(lo, 4)) + ', but ' + bad('not above')
        : 'bounded above, ' + T('a_{n}\\le ' + nt(hi, 4)) + ', but ' + bad('not below')));
      if ((cre || dec) && !sinSup && !sinInf) {
        h += step(ok('It is monotonic and bounded') + ', so it has a limit' + (L.kind === 'fin' ? ': ' + chip(num(L.v, 6)) : '') + '.');
      } else if (!sinSup && !sinInf && L.kind === 'osc') {
        h += step(key('Answer to the question: ') + 'not every bounded sequence has a limit. This one is bounded and ' + bad('does not have one') + '.');
      }
      h += step(note('Careful: the applet only looks at part of the sequence. Checking the first terms <b>is not a proof</b>. It is a conjecture that must then be justified with algebra.'));
      h += seqSVG(terms.slice(0, 40), L.kind === 'fin' ? L.v : NaN);
      return h;
    });
  };

  LI.limsuc = function (root) {
    var out = shell(root, 'Applet · Limit of a sequence', [
      'The limit of a sequence is the real number its terms approach as $n$ takes very large values. It is written $\\lim_{n \\to \\infty} a_{n}=a$.',
      'Try the four cases from the book: <code>1/n</code> tends to 0; <code>n^2-1</code> tends to infinity; <code>-2^n</code> tends to minus infinity; <code>(-1)^n*n</code> has no limit.',
      'Also <code>(1+1/n)^n</code>, which tends to the number $e$, and <code>(3*n-1)/(2*n+5)</code>, which tends to $3/2$.',
      'Look at the table: the limit does not have to be a term of the sequence; it is the value the terms approach.'
    ], rowText('an', 'a\u2099', '(3*n-1)/(2*n+5)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var rows = [1, 5, 10, 50, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(vt(f(n), 8))], mark: n >= 100000 };
      });
      var lim = limitSeq(f);
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));

      var h = step(key('Sequence: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'a\u2099'], rows);
      if (lim.kind === 'osc') {
        var alterna = true;
        for (i = 20; i < 39; i++) if (!(terms[i] * terms[i + 1] < 0)) alterna = false;
        h += step(key('Conclusion: ') + bad('the sequence has no limit') + '. The terms ' +
          (alterna ? 'alternate in sign' : 'oscillate') + ' without approaching any value.');
        if (alterna) h += step(note('This is what happens with $(-1)^{n}$ or $(-1)^{n}n$: even and odd terms behave differently, so the sequence does not approach a single value.'));
      } else if (lim.kind === 'inf') {
        h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (lim.v > 0 ? '+' : '-') + INF), lim.v > 0 ? 'the sequence grows without bound' : 'the sequence decreases without bound');
        h += step(note('Since infinity is not a real number, we also say that in this case the limit does not exist, even though we know the behavior perfectly.'));
      } else if (lim.kind === 'fin') {
        h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + nt(lim.v, 6)), 'limit of the sequence');
        h += step(note('The limit of a sequence, if it exists, is unique.'));
      } else {
        h += step(bad('The limit cannot be estimated') + ' numerically: the sequence converges very slowly or stops being defined. It has to be studied by working with the expression.');
      }
      h += seqSVG(terms, lim.kind === 'fin' ? lim.v : NaN);
      return h;
    });
  };

  /* Dibujo del triángulo de Sierpinski (como máximo 7 iteraciones: más ya no se distingue) */
  function sierpSVG(k) {
    var d = '', R3 = Math.sqrt(3) / 2;
    function r(v) { return v.toFixed(2); }
    (function tri(x, y, l, n) {
      if (!n) { d += 'M' + r(x) + ' ' + r(y) + 'h' + r(l) + 'L' + r(x + l / 2) + ' ' + r(y - l * R3) + 'z'; return; }
      var m = l / 2;
      tri(x, y, m, n - 1);
      tri(x + m, y, m, n - 1);
      tri(x + m / 2, y - m * R3, m, n - 1);
    })(8, 408, 464, Math.min(k, 7));
    return '<figure class="ap-fig mx-fig" style="max-width:28rem;margin-inline:auto">' +
      '<svg viewBox="0 0 480 416" role="img" aria-label="' + 'Sierpinski triangle' + '">' +
      '<path d="' + d + '" fill="#2e7d32"/></svg><figcaption class="ap-figcap">' +
      'In green, what remains of the triangle at iteration ' + Math.min(k, 7) + '.' +
      (k > 7 ? ' The drawing stops at the 7th: beyond that the triangles are too small to tell apart.' : '') +
      '</figcaption></figure>';
  }

  LI.sierpinski = function (root) {
    var out = shell(root, 'Applet · Sierpinski\'s Infinite Triangles', [
      'The Sierpinski triangle is built from an equilateral triangle by joining the midpoints of its sides and removing the color from the central triangle. The process is repeated in each colored triangle.',
      'In each iteration <b>3 out of every 4</b> triangles remain, so the colored area is multiplied by $3/4$.',
      'Move the number of iterations and see what happens to the area. This is the opening challenge of the topic.',
      'Final question: if the process is repeated infinitely many times, what is the colored area?'
    ], '<div class="ap-row">' + mini('k', 'iterations', 5) + '</div>');

    live(root, out, function () {
      var k = MX.leeEntero(get(root, 'k'), 0, 30);
      var fila = function (i) {
        return { cells: [String(i), String(Math.pow(3, i)), T(nt(Math.pow(0.75, i), 8)), T(nt(1 - Math.pow(0.75, i), 8))], mark: i === k };
      };
      var rows = [], i;
      for (i = 0; i <= Math.min(k, 12); i++) rows.push(fila(i));
      if (k > 12) rows.push(fila(k));
      var A = Math.pow(0.75, k);
      var h = step(key('Model: ') + 'if the initial area is 1, after $n$ iterations the colored area is ' +
        T('A_{n}=\\left(\\dfrac{3}{4}\\right)^{n}') + '.');
      h += sierpSVG(k);
      h += tbl(['Iteration', 'Triangles', 'Coloured area', 'White area'], rows);
      h += step('With ' + key(String(k)) + ' iterations the colored area is ' + chip(num(A, 8)) +
        ', that is, ' + chip(num(A * 100, 4) + ' %') + ' of the initial triangle.');
      h += step(key('Limit: ') + T(LIMT('n', '+' + INF, '\\left(\\dfrac{3}{4}\\right)^{n}') + '=0') +
        ' ' + note('because the base satisfies $0\\lt 3/4\\lt 1$'));
      h += step(key('Surprising conclusion: ') + 'the Sierpinski triangle has area ' + ok('zero') +
        ', and yet it contains infinitely many points. ' +
        note('Infinity forces us to revise our intuition: it is the warning this topic begins with.'));
      h += seqSVG((function () { var t = [], j; for (j = 1; j <= 20; j++) t.push(Math.pow(0.75, j)); return t; })(), 0);
      return h;
    });
  };

  /* Expresión del alumno → LaTeX (mismo conversor que el resto del curso). */
  function texify(s) {
    var limpio = String(s).replace(/\*(?=[a-z(])/gi, '');
    return MX.texExpr(limpio) || MX.texExpr(s) || String(s).replace(/\*/g, '\\cdot ');
  }

  /* =================================================================
     7. APPLETS · CÁLCULO DE LÍMITES
     ================================================================= */

  LI.limpot = function (root) {
    var out = shell(root, 'Applet · Limit of powers', [
      'Two very different families. With a <b>variable base</b>: $\\lim_{n \\to \\infty} n^{k}$ equals $+\\infty$ if $k>0$, $1$ if $k=0$ and $0$ if $k<0$.',
      'With a <b>variable exponent</b>: $\\lim_{n \\to \\infty} k^{n}$ equals $+\\infty$ if $k>1$, $1$ if $k=1$, $0$ if $-1\\lt k\\lt 1$ and does not exist if $k\\leq-1$.',
      'Try $n^{2}$, $n^{-2}$, $2^{n}$, $\\left(\\tfrac{1}{2}\\right)^{n}$ and $(-2)^{n}$.',
      'The case $k\\leq-1$ is the most interesting: the terms alternate in sign and there is no limit.'
    ],
      '<div class="ap-row">' + sel('t', 'type', [['nk', 'n to the power k'], ['kn', 'k to the power n']], 'kn') +
      mini('k', 'value of k', 2, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), k = nv(root, 'k');
      var f = t === 'nk' ? function (n) { return Math.pow(n, k); } : function (n) { return Math.pow(k, n); };
      var rows = [1, 2, 5, 10, 20, 50].map(function (n) {
        return { cells: [String(n), T(vx(f(n)))], mark: n === 50 };
      });
      var base = k < 0 ? '\\left(' + nt(k) + '\\right)' : nt(k);
      var h = step(key('Limit studied: ') +
        TD(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : base + '^{n}')));
      h += tbl(['n', 'a\u2099'], rows);
      var res, why;
      if (t === 'nk') {
        if (k > 0) { res = '+' + INF; why = 'because the exponent is positive and the base grows without bound'; }
        else if (k === 0) { res = '1'; why = 'because any non-zero number raised to zero is one'; }
        else { res = '0'; why = 'because $n^{k}=\\dfrac{1}{n^{-k}}$ and the denominator grows without bound'; }
      } else {
        if (k > 1) { res = '+' + INF; why = 'because the base is greater than one, and multiplying it by itself makes it grow'; }
        else if (k === 1) { res = '1'; why = 'because one raised to any exponent equals one'; }
        else if (k > -1) { res = '0'; why = 'because the base is between minus one and one, and the powers get smaller and smaller in absolute value'; }
        else if (k === -1) { res = '\\text{does not exist}'; why = 'because the sequence is $-1,1,-1,1,\\ldots$ and does not approach any value'; }
        else { res = '\\text{does not exist}'; why = 'because the terms alternate in sign and grow in absolute value'; }
      }
      h += step(key('Result: ') + T(res) + ', ' + why + '.');
      if (res.indexOf('text') < 0) h += destaca(T(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : base + '^{n}') + '=' + res), 'limit of the sequence');
      h += step(note('These two families are the basis of all the limit calculations in this unit. It is worth understanding them rather than memorising them.'));
      var terms = [], i;
      for (i = 1; i <= 25; i++) terms.push(f(i));
      h += seqSVG(terms, res === '0' ? 0 : (res === '1' ? 1 : NaN));
      return h;
    });
  };

  LI.limpoli = function (root) {
    var out = shell(root, 'Applet · Limit of a polynomial', [
      'The limit of a polynomial at infinity is the same as the limit of its <b>highest-degree monomial</b>. The other terms are negligible.',
      'Write the coefficients in descending order separated by commas. For example <code>3,-5,3</code> means $3n^{2}-5n+3$.',
      'Examples from the book: $3n^{2}-5n+3$ tends to $+\\infty$; $-2n^{2}-5n+3$ tends to $-\\infty$.',
      'Change the sign of the leading coefficient and see that it alone decides the sign of the result.'
    ], rowText('p', 'coefficients', '3,-5,3'));

    live(root, out, function () {
      var c = polParse(val(root, 'p')), n = polDeg(c), a = polLead(c);
      var rows = [1, 10, 100, 1000].map(function (x) {
        return {
          cells: [String(x), T(nt(polEval(c, x), 4)), T(nt(a * Math.pow(x, n), 4)),
                  a === 0 ? '—' : T(nt(polEval(c, x) / (a * Math.pow(x, n)), 6))],
          mark: x === 1000
        };
      });
      var h = step(key('Polynomial: ') + T('P(n)=' + polTex(c, 'n')) + ' · degree ' + key(String(n)) +
        ' · leading coefficient ' + key(num(a)));
      var mm = mon(a, n, 'n');
      if (mm.charAt(0) === '-') mm = '\\left(' + mm + '\\right)';
      h += step(key('Rule: ') + TD(LIMT('n', '+' + INF, 'P(n)') + '=' + LIMT('n', '+' + INF, mm)));
      h += tbl(['n', 'P(n)', 'leading monomial', 'cociente'], rows);
      h += step(note('Look at the last column: the ratio between the polynomial and its leading monomial tends to one. That is exactly what it means for the other terms to be negligible.'));
      var res = n === 0 ? nt(a) : (a > 0 ? '+' + INF : '-' + INF);
      h += destaca(T(LIMT('n', '+' + INF, 'P(n)') + '=' + res), 'limit of the polynomial');
      return h;
    });
  };

  LI.limcoc = function (root) {
    var out = shell(root, 'Applet · Quotient of polynomials at infinity', [
      'It all depends on <b>comparing the degrees</b>. If the degree on top is greater, the limit is infinite. If it is smaller, the limit is zero. If they are equal, the limit is the ratio of the leading coefficients.',
      'Enter each polynomial with its coefficients in descending order. For example <code>3,-5,0</code> and <code>4,-5</code>.',
      'Examples from the book: $\\dfrac{3n^{2}-5n}{4n-5}$ tends to $+\\infty$; $\\dfrac{3n^{2}-5}{4n^{2}}$ tends to $\\tfrac{3}{4}$; $\\dfrac{3n-4}{4n^{2}-5}$ tends to $0$.',
      'Try making the degrees equal and changing the sign of a leading coefficient.'
    ],
      rowText('P', 'numerator', '3,-5,0') + rowText('Q', 'denominator', '4,-5'));

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q'));
      var m = polDeg(P), k = polDeg(Q), a = polLead(P), b = polLead(Q);
      if (Math.abs(b) < 1e-12) throw new Error('the denominator cannot be the zero polynomial.');
      var f = function (x) { var d = polEval(Q, x); return d === 0 ? NaN : polEval(P, x) / d; };
      var rows = [1, 10, 100, 1000, 10000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 6))], mark: x === 10000 };
      });
      var h = step(key('Quotient: ') + TD('\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}'));
      h += step('Degree of the numerator ' + key(String(m)) + ' · degree of the denominator ' + key(String(k)) + '.');
      var c = fracTex(a, b), pot = function (e) { return e === 1 ? 'n' : 'n^{' + e + '}'; };
      var simple;
      if (m === k) simple = c;
      else if (m > k) simple = (c === '1' ? '' : c === '-1' ? '-' : c) + pot(m - k);
      else {
        var fr = /^(-?)\\dfrac\{(\d+)\}\{(\d+)\}$/.exec(c);
        simple = fr ? fr[1] + '\\dfrac{' + fr[2] + '}{' + fr[3] + pot(k - m) + '}'
          : (c.charAt(0) === '-' ? '-\\dfrac{' + c.slice(1) : '\\dfrac{' + c) + '}{' + pot(k - m) + '}';
      }
      h += step(key('Keep only the leading terms: ') +
        T('\\dfrac{' + mon(a, m) + '}{' + mon(b, k) + '}=' + simple));
      if (m > k) {
        h += step(key('Case: higher degree on top: ') + 'the limit is ' + chip(T((a / b > 0 ? '+' : '-') + INF)) +
          ', with the sign of the ratio of the leading coefficients, ' + T(c) + '.');
      } else if (m === k) {
        h += step(key('Case: equal degrees: ') + 'the limit is the ratio of the leading coefficients, ' +
          chip(T(c)) + ' ' + note('approximate value ' + num(a / b, 6)));
      } else {
        h += step(key('Case: higher degree on the bottom: ') + 'the limit is ' + chip(T('0')) +
          'because the denominator grows much faster.');
      }
      h += destaca(T(LIMT('n', '+' + INF, '\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}') + '=' + (m > k ? (a / b > 0 ? '+' : '-') + INF : m === k ? c : '0')), 'limit of the quotient');
      h += tbl(['n', 'value'], rows);
      h += step(note(m < k
        ? 'Look at the table: convergence can be slow. A limit of zero does not mean the terms are small from the start.'
        : 'Look at the table: convergence can be slow, so the table only suggests the result; it is the comparison of degrees that proves it.'));
      return h;
    });
  };

  LI.operlim = function (root) {
    var out = shell(root, 'Applet · Operations with limits', [
      'If both limits exist and the operation between them is defined, the limit of the sum is the sum of the limits, and the same holds for the difference, product, quotient and power.',
      'Write two sequences with <code>n</code>, for example <code>(4*n+1)/(2*n)</code> and <code>3*n^2/(n^2-3)</code>.',
      'Example from the book: the sum of these two equals $2+3=5$.',
      'Careful: if any of the limits is infinite, the operation may be an indeterminate form. The applet warns you when that happens.'
    ],
      rowText('a', 'first sequence aₙ', '(4*n+1)/(2*n)') +
      rowText('b', 'second sequence bₙ', '3*n^2/(n^2-3)') +
      '<div class="ap-row">' + sel('op', 'operation', [['+', 'sum'], ['-', 'difference'], ['*', 'product'], ['/', 'quotient'], ['^', 'power']], '+') + '</div>');

    live(root, out, function () {
      var fa = parse(val(root, 'a')), fb = parse(val(root, 'b'));
      var op = val(root, 'op');
      var La = limitSeq(fa), Lb = limitSeq(fb);
      function comb(x) {
        var A = fa(x), B = fb(x);
        return op === '+' ? A + B : op === '-' ? A - B : op === '*' ? A * B :
               op === '/' ? (B === 0 ? NaN : A / B) : Math.pow(A, B);
      }
      var Lc = limitSeq(comb);
      var par = function (v) { var s = nt(v, 6); return v < 0 ? '\\left(' + s + '\\right)' : s; };
      var h = step(key('Sequences: ') + T('a_{n}=' + texify(val(root, 'a'))) + ' and ' + T('b_{n}=' + texify(val(root, 'b'))));
      h += step(key('Limits taken separately: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + lt(La)) + ' and ' +
        T(LIMT('n', '+' + INF, 'b_{n}') + '=' + lt(Lb)));
      if (!hay(La) || !hay(Lb)) {
        h += warnStep(key('Attention: ') + 'one of the two sequences has no limit (or it cannot be estimated), so the property cannot be applied.');
        h += step(key('Direct study of the operation: ') + desc(Lc));
      } else {
        var indet = isIndet(La.v, Lb.v, op);
        if (indet) {
          h += warnStep(key('Attention: ') + 'the operation between the two limits gives ' + bad(indet) +
            ', which is an ' + key('indeterminate form') + '. The rule cannot be applied directly.');
          h += step('But the limit may exist. Numerical estimate: ' + desc(Lc) + ' ' +
            note('to justify it you must rewrite the expression first, as in the section on solving indeterminate forms'));
        } else {
          var r = operaLim(La.v, Lb.v, op);
          if (r === 'signo') {
            h += step(key('Special case: ') + 'something that does not tend to zero is divided by something that tends to zero, so its absolute value grows without bound. The sign depends on how it approaches zero: ' + desc(Lc));
          } else if (r === 'alterna') {
            h += step(key('Special case: ') + 'the base is negative and its absolute value is not less than 1: the power changes sign depending on whether the exponent is even or odd, so it ' + bad('has no limit') + '.');
          } else if (r === null) {
            h += step(bad('The operation is not defined') + ' in the real numbers: for example, a power with a negative base and a non-integer exponent.');
          } else {
            var expr = op === '^' ? par(La.v) + '^{' + nt(Lb.v, 6) + '}'
              : nt(La.v, 6) + (op === '*' ? '\\cdot ' : op === '/' ? ':' : op) + par(Lb.v);
            h += step(key('Applying the property: ') + T(expr + '=' + nt(r, 6)));
            var coincide = Lc.kind === 'inf' ? Lc.v === r : Lc.kind === 'fin' && isFinite(r) && Math.abs(Lc.v - r) < 1e-3 * Math.max(1, Math.abs(r));
            h += step(key('Numerical check of the operation: ') + desc(Lc) + ' ' +
              (coincide ? ok('matches') : note('convergence is slow and the estimate has not yet reached the exact value')));
          }
        }
      }
      h += tbl(['n', 'a\u2099', 'b\u2099', 'result'],
        [10, 100, 1000, 10000].map(function (x) {
          return { cells: [String(x), T(vt(fa(x), 5)), T(vt(fb(x), 5)), T(vt(comb(x), 5))], mark: x === 10000 };
        }));
      h += step(note('It also holds for the logarithm and the root: $\\lim \\ln a_{n}=\\ln \\lim a_{n}$ and $\\lim \\sqrt{a_{n}}=\\sqrt{\\lim a_{n}}$, provided the result makes sense.'));
      return h;
    });
  };

  function isIndet(A, B, op) {
    var iA = !isFinite(A), iB = !isFinite(B), zA = Math.abs(A) < 1e-9, zB = Math.abs(B) < 1e-9;
    if (op === '+' && iA && iB && A !== B) return '\u221E \u2212 \u221E';
    if (op === '-' && iA && iB && A === B) return '\u221E \u2212 \u221E';
    if (op === '*' && ((iA && zB) || (iB && zA))) return '0 \u00b7 \u221E';
    if (op === '/' && iA && iB) return '\u221E / \u221E';
    if (op === '/' && zA && zB) return '0 / 0';
    if (op === '^' && Math.abs(A - 1) < 1e-9 && iB) return '1 raised to ∞';
    if (op === '^' && zA && zB) return '0 raised to 0';
    if (op === '^' && iA && zB) return '∞ raised to 0';
    return null;
  }
  /* operación con límites cuando no hay indeterminación */
  function operaLim(A, B, op) {
    var zA = Math.abs(A) < 1e-9, zB = Math.abs(B) < 1e-9;
    if (op === '+') return A + B;
    if (op === '-') return A - B;
    if (op === '*') return A * B;
    if (op === '/') return zB ? 'signo' : A / B;
    if (zA && B < 0) return 'signo';
    if (A < 0 && !isFinite(B)) return Math.abs(A) < 1 ? (B > 0 ? 0 : 'signo') : (B > 0 ? 'alterna' : 0);
    if (A < 0 && B !== Math.round(B)) return null;
    var r = Math.pow(A, B);
    return isNaN(r) ? null : r;
  }

  /* =================================================================
     8. APPLETS · INDETERMINACIONES
     ================================================================= */

  LI.tablaops = function (root) {
    var out = shell(root, 'Applet · Operations with infinity and zero', [
      'With real numbers there is no problem, but with infinity some operations do have a result and others do not.',
      'Choose the operation and the two values. The applet says whether the result is determined or it is an indeterminate form.',
      'Remember: indeterminate does <b>not</b> mean that the limit does not exist. It means that more work is needed to find it.',
      'Go through the seven indeterminate forms of the topic and check when each one appears.'
    ],
      '<div class="ap-row">' + sel('A', 'first value', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', 'tends to 0'], ['k', 'a number k other than 0 and 1'], ['uno', 'tends to 1']], 'inf') +
      sel('op', 'operation', [['+', 'sum'], ['-', 'difference'], ['*', 'product'], ['/', 'quotient'], ['^', 'power']], '-') +
      sel('B', 'second value', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', 'tends to 0'], ['k', 'a number k other than 0 and 1'], ['uno', 'tends to 1']], 'inf') + '</div>');

    live(root, out, function () {
      var A = val(root, 'A'), B = val(root, 'B'), op = val(root, 'op');
      var tx = function (s, segundo) {
        return s === 'inf' ? '+' + INF : s === 'minf' ? '-' + INF : s === 'cero' ? '0' : s === 'uno' ? '1' : (segundo ? "k'" : 'k');
      };
      var a = tx(A), b = tx(B, true);
      var pa = A === 'inf' || A === 'minf' ? '\\left(' + a + '\\right)' : a;
      var pb = B === 'minf' || (B === 'inf' && op !== '^') ? '\\left(' + b + '\\right)' : b;
      var expr = op === '^' ? pa + '^{' + b + '}'
        : a + (op === '*' ? '\\cdot ' : op === '/' ? ':' : op) + pb;
      var h = step(key('Operation: ') + TD(expr));
      var r = decide(A, op, B);
      h += step(r.ind
        ? bad('It is an indeterminate form') + ' of type ' + chip(r.ind) + '. ' + r.why
        : ok('Determined result') + ': ' + chip(T(r.res)) + '. ' + r.why);
      if (!r.ind && r.res.indexOf('\\text') < 0) h += destaca(T(expr + '=' + r.res), 'the result is clear');
      h += step(note('The seven indeterminate forms of the course are: $\\infty-\\infty$, $0\\cdot\\infty$, $\\dfrac{0}{0}$, $\\dfrac{\\infty}{\\infty}$, $1^{\\infty}$, $0^{0}$ and $\\infty^{0}$.'));
      h += '<table class="ap-tbl"><tr><th>Determined</th><th>Indeterminate form</th></tr>' +
        '<tr><td>' + T('k+' + INF + '=+' + INF) + '</td><td>' + T('+' + INF + '-(+' + INF + ')') + '</td></tr>' +
        '<tr><td>' + T('k\\cdot' + INF + '=\\pm' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('0\\cdot' + INF) + '</td></tr>' +
        '<tr><td>' + T('\\dfrac{k}{' + INF + '}=0') + '</td><td>' + T('\\dfrac{' + INF + '}{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('\\left|\\dfrac{k}{0}\\right|=+' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('\\dfrac{0}{0}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=+' + INF + '\\ (k>1)') + '</td><td>' + T('1^{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=0\\ (0\\lt k\\lt 1)') + '</td><td>' + T('0^{0}') + ' and ' + T(INF + '^{0}') + '</td></tr></table>';
      return h;
    });

    function decide(A, op, B) {
      var iA = A === 'inf' || A === 'minf', iB = B === 'inf' || B === 'minf';
      var sA = A === 'inf' ? 1 : -1, sB = B === 'inf' ? 1 : -1;
      var inf = function (s) { return (s > 0 ? '+' : '-') + INF; };
      var nom = function (s, segundo) { return s === 'cero' ? '0' : s === 'uno' ? '1' : segundo ? "k'" : 'k'; };
      var a = nom(A), b = nom(B, true);
      var IND = { ind: '\u221E \u2212 \u221E', why: 'The two infinities compete: the result depends on how fast each one grows.' };
      var segunSigno = function (s, letra) {
        return inf(s) + '\\ \\text{if } ' + letra + '\\gt 0;\\quad ' + inf(-s) + '\\ \\text{if } ' + letra + '\\lt 0';
      };
      if (op === '+' || op === '-') {
        var sg = op === '+' ? 1 : -1;
        if (iA && iB) {
          return sA === sg * sB ? { res: inf(sA), why: op === '+' ? 'Two infinities of the same sign add up without conflict.' : 'Subtracting an infinity of the opposite sign is the same as adding it.' } : IND;
        }
        if (iA) return { res: inf(sA), why: 'Adding or subtracting a number does not change infinity.' };
        if (iB) return { res: inf(sg * sB), why: op === '+' ? 'Adding a number to infinity does not change it.' : 'Subtracting an infinity gives the infinity of the opposite sign.' };
        var r;
        if (B === 'cero') r = a;
        else if (A === 'cero') r = op === '+' ? b : '-' + b;
        else if (A === 'uno' && B === 'uno') r = op === '+' ? '2' : '0';
        else r = a + op + b;
        return { res: r, why: 'It is an operation with numbers, with no difficulty.' };
      }
      if (op === '*') {
        if ((iA && B === 'cero') || (iB && A === 'cero')) {
          return { ind: '0 \u00b7 \u221E', why: 'Zero pulls down and infinity pulls up: whichever does it faster wins.' };
        }
        if (iA && iB) return { res: inf(sA * sB), why: 'The product of two infinities is infinite, following the sign rule.' };
        if (iA) return { res: B === 'uno' ? inf(sA) : segunSigno(sA, "k'"), why: 'A non-zero number times infinity gives infinity, following the sign rule.' };
        if (iB) return { res: A === 'uno' ? inf(sB) : segunSigno(sB, 'k'), why: 'A non-zero number times infinity gives infinity, following the sign rule.' };
        if (A === 'cero' || B === 'cero') return { res: '0', why: 'Any number times zero gives zero.' };
        return { res: A === 'uno' ? b : B === 'uno' ? a : a + '\\cdot ' + b, why: 'It is a product of numbers.' };
      }
      if (op === '/') {
        if (iA && iB) return { ind: '\u221E / \u221E', why: 'Both grow without bound: we have to compare how fast.' };
        if (A === 'cero' && B === 'cero') return { ind: '0 / 0', why: 'Both approach zero: we have to compare how fast.' };
        if (iB) return { res: '0', why: 'Dividing by something that grows without bound gives zero.' };
        if (B === 'cero') return { res: '\\pm' + INF, why: 'Something that does not approach zero, divided by something that tends to zero, grows without bound in absolute value. The sign depends on the sign with which the denominator approaches zero.' };
        if (iA) return { res: B === 'uno' ? inf(sA) : segunSigno(sA, "k'"), why: 'Infinity divided by a number is still infinite, following the sign rule.' };
        if (A === 'cero') return { res: '0', why: 'Zero divided by a non-zero number is zero.' };
        return { res: B === 'uno' ? a : A === 'uno' ? '\\dfrac{1}{' + b + '}' : '\\dfrac{' + a + '}{' + b + '}', why: 'It is a quotient of numbers with a non-zero denominator.' };
      }
      /* potencia */
      if (A === 'uno' && iB) return { ind: '1 raised to ∞', why: 'The base approaches one but is not one, and the exponent grows: this is where the number $e$ is born.' };
      if (A === 'cero' && B === 'cero') return { ind: '0 raised to 0', why: 'It is solved by taking logarithms.' };
      if (A === 'inf' && B === 'cero') return { ind: '∞ raised to 0', why: 'It is solved by taking logarithms.' };
      if (A === 'minf') {
        if (B === 'minf') return { res: '0', why: 'Where it is defined, its absolute value approaches zero.' };
        return { res: '\\text{not defined in general}', why: 'With a negative base the power only exists for some exponents. If the exponent is a fixed positive integer $m$, the result is $+\\infty$ if $m$ is even and $-\\infty$ if it is odd.' };
      }
      if (A === 'uno') return { res: '1', why: 'A base tending to one, raised to an exponent that does not grow, tends to one.' };
      if (A === 'inf') {
        if (B === 'inf' || B === 'uno') return { res: '+' + INF, why: 'A very large base with a positive exponent grows without bound.' };
        if (B === 'minf') return { res: '0', why: 'It is the reciprocal of a power that grows without bound.' };
        return { res: '+' + INF + "\\ \\text{if } k'\\gt 0;\\quad 0\\ \\text{if } k'\\lt 0", why: 'The sign of the exponent decides.' };
      }
      if (A === 'cero') {
        if (B === 'inf') return { res: '0', why: 'Smaller and smaller numbers raised to larger and larger exponents.' };
        if (B === 'minf') return { res: '+' + INF, why: 'With a positive base, $0^{-\\infty}$ is the reciprocal of $0^{+\\infty}$.' };
        if (B === 'uno') return { res: '0', why: 'The base rules: it tends to zero.' };
        return { res: "0\\ \\text{if } k'\\gt 0;\\quad +" + INF + "\\ \\text{if } k'\\lt 0", why: 'The base is assumed positive.' };
      }
      /* A = k */
      if (B === 'cero') return { res: '1', why: 'Any non-zero base raised to an exponent that tends to zero tends to one.' };
      if (B === 'uno') return { res: 'k', why: 'Raising to an exponent that tends to one does not change the value.' };
      if (B === 'inf') return { res: '+' + INF + '\\ \\text{if } k\\gt 1;\\quad 0\\ \\text{if } -1\\lt k\\lt 1', why: 'If $k\\le -1$, it does not exist because the sign alternates.' };
      if (B === 'minf') return { res: '0\\ \\text{if } k\\gt 1;\\quad +' + INF + '\\ \\text{if } 0\\lt k\\lt 1', why: 'It is the reciprocal of $k^{+\\infty}$.' };
      return { res: "k^{k'}", why: 'A power of numbers, with a positive base.' };
    }
  };

  var ESTRATEGIA = {
    '\u221E \u2212 \u221E': 'subtract the fractions or multiply and divide by the conjugate.',
    '0 \u00b7 \u221E': 'write it as a quotient and simplify: we get an indeterminate form $\\dfrac{0}{0}$ or $\\dfrac{\\infty}{\\infty}$.',
    '\u221E / \u221E': 'divide numerator and denominator by the highest power of $n$ in the denominator, or compare orders of growth.',
    '0 / 0': 'factorize and simplify.',
    '1 raised to ∞': 'rewrite it so that the number $e$ appears: $\\lim a_{n}^{\\,b_{n}}=e^{\\lim b_{n}(a_{n}-1)}$.',
    '0 raised to 0': 'take logarithms.',
    '∞ raised to 0': 'take logarithms.'
  };

  LI.clasifind = function (root) {
    var out = shell(root, 'Applet · Is it an indeterminate form?', [
      'Type a sequence with <code>n</code>. The applet computes the limit of each part, says whether an indeterminate form appears, classifies it and estimates the limit.',
      'Try the textbook example <code>n^2/(2*n)+(1-2*n^3)/(n^2+2)</code>, of the type infinity minus infinity.',
      'Others: <code>(1/2)^n*(2*n+1)</code> of type zero times infinity; <code>2^n/n</code> of type infinity over infinity; <code>((n+1)/n)^n</code> of type one to the power of infinity.',
      'Check the key idea: indeterminate means <b>not yet determined</b>, not that the limit does not exist.'
    ], rowText('an', 'a\u2099', '(1/2)^n*(2*n+1)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var L = limitSeq(f);
      var h = step(key('Sequence: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'a\u2099'], [1, 5, 10, 50, 100, 1000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      var p = partir(src), ind = null;
      if (!p) {
        h += step('There are no two parts being added, multiplied, divided or forming a power: just substitute.');
      } else {
        var La = limitSeq(parse(p.a)), Lb = limitSeq(parse(p.b));
        if (!hay(La) || !hay(Lb)) {
          h += step(note('One of the parts has no limit (or it cannot be estimated): it cannot be classified by looking at each part separately.'));
        } else {
          h += step(key('Substitute part by part: ') + T(texify(p.a) + '\\to ' + nt(La.v)) + ' and ' +
            T(texify(p.b) + '\\to ' + nt(Lb.v)) + '.');
          ind = isIndet(La.v, Lb.v, p.op);
          h += step(ind ? bad('It is an indeterminate form') + ' of type ' + chip(ind) + '.'
            : ok('It is not an indeterminate form') + ': the result follows directly from the two limits.');
        }
      }
      h += step(key('Limit: ') + desc(L));
      if (ind) h += step(key('How to solve it rigorously: ') + ESTRATEGIA[ind]);
      h += step(note('Indeterminate means <b>not yet determined</b>: the limit may exist, but you have to work to find it.'));
      return h;
    });
  };

  /* grado de crecimiento: exacto en cocientes de polinomios */
  function grado(g) {
    if (g.rac) return polDeg(g.rac.P) - polDeg(g.rac.Q);
    var a = Math.abs(g(1e6)), b = Math.abs(g(1e7));
    if (!isFinite(a) || !isFinite(b) || a === 0 || b === 0) return null;
    var d = Math.log(b / a) / Math.LN10, s = Math.round(d * 6) / 6;
    return Math.abs(d - s) < 0.02 ? s : null;
  }

  LI.indinfinf = function (root) {
    var out = shell(root, 'Applet · Indeterminate form infinity over infinity', [
      'It appears in quotients of polynomials and, above all, when there are <b>radicals</b>. It is solved by dividing numerator and denominator by the <b>highest power of $n$ in the denominator</b>.',
      'An essential trick: the exponent of an $n$ inside a root is divided by the index. So $\\sqrt{n^{3}}$ has degree $\\tfrac{3}{2}$.',
      'Textbook examples: <code>(2*n-1)/cbrt(n^2-3*n+1)</code> tends to $+\\infty$; <code>sqrt(n^3+5*n^2)/(n^2+3)</code> tends to $0$.',
      'Write the degree of each part yourself (you can use fractions such as <code>3/2</code>) and the applet will check it.'
    ],
      rowText('an', 'expression with n', 'sqrt(n^3+5*n^2)/(n^2+3)') +
      '<div class="ap-row">' + mini('gp', 'degree of the numerator', '3/2') +
      mini('gq', 'degree of the denominator', '2') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), sp = nv(root, 'gp'), sq = nv(root, 'gq');
      var f = parse(src), p = partir(src);
      if (!p || p.op !== '/') throw new Error('type a quotient, for example <code>sqrt(n^3+5*n^2)/(n^2+3)</code>.');
      var fn = parse(p.a), fd = parse(p.b);
      var Ln = limitSeq(fn), Ld = limitSeq(fd), L = limitSeq(f);
      var h = step(key('Limit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      if (!(Ln.kind === 'inf' && Ld.kind === 'inf')) {
        h += step(note('This quotient is not of the type infinity over infinity: the numerator tends to ' + num(Ln.v) + ' and the denominator to ' + num(Ld.v) + '.'));
        h += step(key('Limit: ') + desc(L));
        return h;
      }
      h += step(key('Step 1. ') + 'Substituting gives ' + T('\\dfrac{' + INF + '}{' + INF + '}') + ', which is indeterminate.');
      var gp = grado(fn), gq = grado(fd);
      if (gp === null || gq === null) {
        h += step(key('Step 2. ') + 'Some part does not grow like a power of $n$ (there are exponentials or logarithms). Compare orders of growth: exponentials grow faster than any power, and logarithms more slowly.');
        h += destacaLim(L);
      } else {
        var bienP = Math.abs(sp - gp) < 0.01, bienQ = Math.abs(sq - gq) < 0.01;
        h += step(key('Step 2. ') + 'The numerator has degree ' + T(gtex(gp)) + ' and the denominator ' + T(gtex(gq)) + '. ' +
          (bienP && bienQ ? ok('Both your degrees are correct.')
            : bad('Check ' + (bienP ? 'the degree of the denominator' : bienQ ? 'the degree of the numerator' : 'both degrees') + (/sqrt|cbrt/.test(src)
              ? ': remember to divide the exponent by the index of the root.'
              : ': the degree is the highest exponent of n.'))));
        var pot = 'n^{' + gtex(gq) + '}';
        h += step(key('Step 3. ') + 'We divide numerator and denominator by ' + T(pot) + ' and take the limit:' +
          TD('\\dfrac{\\left(' + texify(p.a) + '\\right):' + pot + '}{\\left(' + texify(p.b) + '\\right):' + pot + '}'));
        h += step(key('Conclusion: ') + (gp > gq
          ? 'the numerator wins, so the limit is infinite: ' + desc(L)
          : gp === gq
            ? 'they tie, so the limit is the ratio of the leading coefficients: ' + desc(L)
            : 'the denominator wins, so the limit is ' + chip(T('0')) + '.'));
      }
      if (gp !== null && gq !== null && hay(L)) h += destaca(T(lt(L)), 'value of the limit');
      h += tbl(['n', 'value'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(note('With radicals it helps to write the degree as a fraction: $\\sqrt{n^{3}}=n^{3/2}$ and $\\sqrt[3]{n^{2}}=n^{2/3}$. The whole section comes down to comparing two fractions.'));
      return h;
    });
  };

  /* término de una resta: su cuadrado como cociente de polinomios */
  function termino(s) {
    var t = String(s).replace(/\s/g, '');
    while (envuelta(t)) t = t.slice(1, -1);
    var u = t.replace(/^[+-]/, '');
    var m = /^(\d+(?:\.\d+)?)?\*?(sqrt\(.*\))$/.exec(u);
    try {
      if (m && envuelta(m[2].slice(4))) {
        var c = m[1] ? parseFloat(m[1]) : 1;
        return { root: true, rac: null, sq: RACIONAL.mul(RACIONAL.num(c * c), parse(m[2].slice(5, -1), RACIONAL)) };
      }
      var r = parse(t, RACIONAL);
      return { root: false, rac: r, sq: RACIONAL.mul(r, r) };
    } catch (e) { return { root: /sqrt/.test(t), rac: null, sq: null }; }
  }
  function racTex(R, v) {
    var P = recorta(R.n.slice().reverse()), Q = recorta(R.d.slice().reverse());
    if (Q.length === 1) return polTex(P.map(function (x) { return x / Q[0]; }), v);
    return '\\dfrac{' + polTex(P, v) + '}{' + polTex(Q, v) + '}';
  }
  function gradoR(R) { return recorta(R.n.slice().reverse()).length - recorta(R.d.slice().reverse()).length; }

  LI.indrestas = function (root) {
    var out = shell(root, 'Applet · Indeterminate form infinity minus infinity', [
      'It appears in two situations. With a <b>difference of quotients</b> we subtract the fractions. With a <b>difference of radicals</b> we multiply and divide by the <b>conjugate</b>.',
      'Enter the expression using <code>n</code>. Examples: <code>2*n^2/(2*n+1)-n^3/(n^2+1)</code>; <code>sqrt(n^2+4)-sqrt(n^2-3)</code>; <code>2*n-sqrt(n^2-1)</code>.',
      'Results from the book: the first tends to $-\\tfrac{1}{2}$ and the second to $0$.',
      'Important: the indeterminate form only appears if both expressions tend to infinity and compete when subtracted.'
    ],
      rowText('an', 'expression with n', 'sqrt(n^2+4)-sqrt(n^2-3)') +
      '<div class="ap-row">' + sel('m', 'method', [['conj', 'multiply by the conjugate'], ['frac', 'subtract fractions']], 'conj') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), m = val(root, 'm'), f = parse(src);
      var L = limitSeq(f);
      var h = step(key('Limit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      var p = partir(src);
      if (!p || (p.op !== '-' && p.op !== '+')) throw new Error('type a difference of two expressions, for example <code>sqrt(n^2+4)-sqrt(n^2-3)</code>.');
      var La = limitSeq(parse(p.a)), Lb = limitSeq(parse(p.b));
      if (!(La.kind === 'inf' && Lb.kind === 'inf' && La.v === (p.op === '-' ? Lb.v : -Lb.v))) {
        h += step(ok('There is no ∞ − ∞ indeterminate form here') + ': the first part tends to ' + desc(La) + ' and the second to ' + desc(Lb) + '.');
        h += destacaLim(L);
        return h;
      }
      h += step(key('Step 1. ') + 'Substituting gives ' + T(INF + '-' + INF) + ', indeterminate.');
      var ta = termino(p.a), tb = termino(p.b), conj = m === 'conj';
      var polinomio = ta.rac && tb.rac && recorta(ta.rac.d.slice().reverse()).length === 1 && recorta(tb.rac.d.slice().reverse()).length === 1;
      if (polinomio) {
        h += step(key('Step 2. ') + 'It is a polynomial: the highest-degree term decides.' +
          TD(texify(src) + '=' + racTex(p.op === '-' ? RACIONAL.sub(ta.rac, tb.rac) : RACIONAL.add(ta.rac, tb.rac), 'n')));
        h += destacaLim(L);
        return h;
      }
      if (conj && !ta.root && !tb.root) { h += warnStep('There are no roots here, so the conjugate is not needed: we subtract the fractions.'); conj = false; }
      if (!conj && (ta.root || tb.root)) { h += warnStep('With roots, subtracting fractions is not enough: we use the conjugate.'); conj = true; }
      if (conj) {
        if (!ta.sq || !tb.sq) {
          h += step(note('To use the conjugate step by step, use square roots of polynomials, for example <code>sqrt(n^2+n)-n</code>.'));
        } else {
          var N = RACIONAL.sub(ta.sq, tb.sq);
          var b = texify(p.b), bp = b.charAt(0) === '-' ? '\\left(' + b + '\\right)' : b;
          var den = texify(p.a) + (p.op === '-' ? '+' : '-') + bp;
          h += step(key('Step 2. ') + 'We multiply and divide by the conjugate, that is, changing the sign that joins the two terms. The numerator becomes a difference of squares and the roots disappear:' +
            TD('\\dfrac{\\left(' + texify(p.a) + '\\right)^{2}-\\left(' + b + '\\right)^{2}}{' + den + '}=\\dfrac{' + racTex(N, 'n') + '}{' + den + '}'));
          var fa = parse(p.a), fb = parse(p.b), signo = p.op === '-' ? 1 : -1;
          var gD = grado(function (x) { return fa(x) + signo * fb(x); }), gN = gradoR(N);
          var cero = recorta(N.n.slice().reverse()).every(function (v) { return Math.abs(v) < 1e-12; });
          h += step(key('Step 3. ') + (cero ? 'The numerator is zero.'
            : gD === null ? 'We compare numerator and denominator.'
            : 'The numerator has degree ' + T(gtex(gN)) + ' and the denominator degree ' + T(gtex(gD)) + ': ' +
              (gN < gD ? 'the denominator wins.' : gN > gD ? 'the numerator wins.' : 'they tie and the ratio of the leading coefficients decides.')));
        }
      } else {
        if (!ta.rac || !tb.rac) {
          h += step(note('To subtract fractions step by step, both parts must be quotients of polynomials.'));
        } else {
          var R = p.op === '-' ? RACIONAL.sub(ta.rac, tb.rac) : RACIONAL.add(ta.rac, tb.rac);
          var lhs = texify(p.a) + p.op + texify(p.b);
          h += step(key('Step 2. ') + 'Combine over a common denominator and collect like terms:' +
            TD(lhs + '=' + racTex(R, 'n')));
          var gn = recorta(R.n.slice().reverse()).length - 1, gd = recorta(R.d.slice().reverse()).length - 1;
          h += step(key('Step 3. ') + 'Now it is a quotient: numerator of degree ' + key(String(gn)) + ' and a denominator of degree ' + key(String(gd)) + ', ' +
            (gn < gd ? 'so the limit is zero.' : gn > gd ? 'so the limit is infinite.' : 'so the limit is the ratio of the leading coefficients.'));
        }
      }
      h += destacaLim(L);
      h += tbl(['n', 'value'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      h += warnStep('Beware of computer arithmetic: significant figures are lost in these subtractions, and for very large $n$ the table may show strange values. It is a real example of why symbolic calculation is more reliable than numerical calculation.');
      return h;
    });
  };

  LI.indcero = function (root) {
    var out = shell(root, 'Applet · Indeterminate form zero over zero', [
      'It appears in quotients of polynomials $\\dfrac{P(x)}{Q(x)}$ at a point $c$ where $P(c)=0$ and $Q(c)=0$. It is solved by <b>factoring and simplifying</b>.',
      'The key is a result from the polynomials topic: if $P(c)=0$, then $P(x)$ is divisible by $x-c$.',
      'Enter the coefficients of each polynomial and the point. Example from the book: $\\dfrac{x^{2}-1}{x^{3}-1}$ at $x=1$, whose limit is $\\tfrac{2}{3}$.',
      'Also try <code>1,-2,-3</code> over <code>1,3,2</code> at $x=-1$, or <code>1,-2,1</code> over <code>1,-3,3,-1</code>, where the factor is repeated.'
    ],
      rowText('P', 'numerator', '1,0,-1') + rowText('Q', 'denominator', '1,0,0,-1') +
      '<div class="ap-row">' + mini('c', 'point c', 1, 0.5) + '</div>');

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q')), c = nv(root, 'c');
      if (Q.length === 1 && Q[0] === 0) throw new Error('the denominator cannot be the zero polynomial.');
      var fx = function (a, b) { return b.length === 1 && b[0] === 1 ? polTex(a) : '\\dfrac{' + polTex(a) + '}{' + polTex(b) + '}'; };
      var fac = c === 0 ? 'x' : 'x' + (c > 0 ? '-' : '+') + nt(Math.abs(c));
      var facP = c === 0 ? 'x' : '\\left(' + fac + '\\right)';
      var pc = polEval(P, c), qc = polEval(Q, c);
      var h = step(key('Limit: ') + TD(LIMT('x', nt(c), fx(P, Q))));
      h += step(key('Step 1. ') + 'We substitute: ' + T('\\dfrac{P(' + nt(c) + ')}{Q(' + nt(c) + ')}=\\dfrac{' +
        (anula(P, c) ? '0' : nt(pc, 6)) + '}{' + (anula(Q, c) ? '0' : nt(qc, 6)) + '}'));
      if (!anula(Q, c)) {
        var pn = anula(P, c) ? 0 : pc;
        h += step(ok('There is no indeterminate form') + ': the limit is simply ' + chip(T(fracTex(pn, qc))) + ' ' + note('approximate value ' + num(pn / qc, 6)) + '.');
        return h;
      }
      var p = P, q = Q, paso = 2, veces = 0;
      if (anula(P, c)) {
        h += step(bad('It is the indeterminate form zero over zero') + '. Both polynomials are zero at ' + T('x=' + nt(c)) +
          ', so both are divisible by ' + T(fac) + '.');
        while (anula(p, c) && anula(q, c) && p.length > 1 && q.length > 1 && veces < 10) {
          var dp = polDiv(p, [1, -c]).q, dq = polDiv(q, [1, -c]).q;
          var por = function (a) {
            return a.length === 1 ? (a[0] === 1 ? facP : a[0] === -1 ? '-' + facP : nt(a[0]) + facP) : facP + '\\left(' + polTex(a) + '\\right)';
          };
          h += step(key('Step ' + (paso++) + '. ') + (veces ? 'We still get zero over zero: divide again. ' : 'We divide both by the common factor using Ruffini’s rule: ') +
            TD(fx(p, q) + '=\\dfrac{' + por(dp) + '}{' + por(dq) + '}=' + fx(dp, dq)));
          p = dp; q = dq; veces++;
        }
      } else {
        h += step(key('Different case: ') + 'the numerator does not vanish but the denominator does: it is not an indeterminate form, it is an infinite limit.');
      }
      if (p.length === 1 && p[0] === 0) {
        h += destaca(T('0'), 'value of the limit');
      } else if (!anula(q, c)) {
        var a2 = anula(p, c) ? 0 : polEval(p, c), b2 = polEval(q, c);
        var sust = '\\dfrac{' + nt(a2, 6) + '}{' + nt(b2, 6) + '}', fin = fracTex(a2, b2);
        h += step(key('Step ' + (paso++) + '. ') + 'We substitute into the simplified expression: ' +
          T(LIMT('x', nt(c), fx(p, q)) + (q.length === 1 && q[0] === 1 ? '' : '=' + sust) + (sust === fin ? '' : '=' + fin)) + ' ' +
          note('approximate value ' + num(a2 / b2, 6)));
        h += destaca(T(fin), 'value of the limit');
      } else {
        var g = function (x) { return polEval(p, x) / polEval(q, x); };
        var izq = g(c - 1e-5) > 0 ? '+' : '-', der = g(c + 1e-5) > 0 ? '+' : '-';
        h += step(key('We study the one-sided limits: ') + T(LIMT('x', nt(c) + '^{-}', fx(p, q)) + '=' + izq + INF) + ' and ' +
          T(LIMT('x', nt(c) + '^{+}', fx(p, q)) + '=' + der + INF) + '.');
        h += izq === der
          ? destaca(T(izq + INF), 'value of the limit; at x = ' + num(c) + ' there is a vertical asymptote')
          : step(key('Result: ') + bad('the limit does not exist') + ', because the one-sided limits differ' + ' ' + note('at x = ' + num(c) + ' there is a vertical asymptote'));
      }
      var f = function (x) { var d = polEval(Q, x); return d === 0 ? NaN : polEval(P, x) / d; };
      h += tbl(['x', 'value'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 4), T(vt(f(x), 8))], mark: Math.abs(x - c) < 0.002 };
      }));
      h += step(note('Key point: the function <b>does not exist</b> at ' + T('x=' + nt(c)) + ', but the limit is about the neighborhood of the point, never the point itself. That is why the common factor can be canceled.'));
      return h;
    });
  };

  LI.indceroinf = function (root) {
    var out = shell(root, 'Applet · Indeterminate form zero times infinity', [
      'It usually appears in products $f(x)\\cdot g(x)$ where one factor tends to zero and the other to infinity. It is solved by <b>rearranging and simplifying</b> until it becomes another known indeterminate form.',
      'Type the product with <code>x</code> or with <code>n</code>. Textbook example: <code>(x^2+6*x+9)*(1/(3*x+9))</code> as $x$ tends to $-3$.',
      'Another common case: <code>(1/2)^n*(2*n+1)</code> when $n$ tends to infinity, which equals $0$.',
      'The strategy is always the same: write it as a quotient and see which wins, the factor pulling toward zero or the one pulling toward infinity.'
    ],
      rowText('an', 'expression', '(x^2+6*x+9)*(1/(3*x+9))') +
      '<div class="ap-row">' + sel('modo', 'tends to', [['pt', 'a point'], ['inf', 'infinity']], 'pt') +
      mini('c', 'point c', -3, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), modo = val(root, 'modo');
      var c = modo === 'pt' ? nv(root, 'c') : 0;
      var f = parse(src);
      var conN = /n/.test(window.mxAlias(src).replace(/sqrt|cbrt|ln|log|exp|abs|sin|sen|cos|tan|pi/g, ''));
      var v = conN ? 'n' : 'x';
      var lim = function (g) {
        if (modo === 'inf') return conN ? limitSeq(g) : limitInf(g, 1);
        var hay1 = function (sg) { return [1e-2, 1e-4, 1e-6].some(function (d) { return !isNaN(g(c + sg * d)); }); };
        if (!hay1(-1)) return limitAt(g, c, '+');
        if (!hay1(1)) return limitAt(g, c, '-');
        var Li = limitAt(g, c, '-'), Ld = limitAt(g, c, '+');
        if (Li.kind === Ld.kind && (Li.kind === 'inf' ? Li.v === Ld.v : Li.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4)) return Li;
        return { v: NaN, kind: 'osc' };
      };
      var tipo = function (g) {
        var z = lim(function (x) { return Math.abs(g(x)); });
        if (z.kind === 'inf') return '∞';
        if (z.kind === 'fin') return Math.abs(z.v) < 1e-6 ? '0' : 'num';
        return '?';
      };
      var to = modo === 'inf' ? '+' + INF : nt(c);
      var L = lim(f);
      var h = step(key('Limit: ') + TD(LIMT(v, to, texify(src))));
      var tablaV = modo === 'inf' ? [10, 100, 1000, 10000] : [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1];
      var tabla = tbl([v, 'value'], tablaV.map(function (x) {
        return { cells: [num(x, 4), T(vt(f(x), 8))], mark: modo === 'inf' ? x === 10000 : Math.abs(x - c) < 0.002 };
      }));
      var p = partir(src);
      if (!p || p.op !== '*') {
        h += step(note('To study the zero times infinity form, write the expression as a product of two factors, for example <code>(x^2+6*x+9)*(1/(3*x+9))</code>.'));
        return h + tabla + step(key('Estimated limit: ') + desc(L));
      }
      var A = parse(p.a), B = parse(p.b), tA = tipo(A), tB = tipo(B);
      var dice = function (t) { return t === '∞' ? 'infinity' : t === '0' ? 'zero' : t === 'num' ? 'a non-zero number' : 'something that cannot be decided'; };
      h += step(key('Step 1. ') + 'Factor by factor: ' + T(texify(p.a)) + ' tends to ' + dice(tA) + ' and ' + T(texify(p.b)) + ' to ' + dice(tB) + '.');
      if (!((tA === '0' && tB === '∞') || (tA === '∞' && tB === '0'))) {
        h += step(ok('It is not of the zero times infinity type') + ', so nothing needs to be transformed.');
        return h + destacaLim(L) + tabla;
      }
      h += step(bad('It is the indeterminate form') + ' ' + T('0\\cdot' + INF) + '.');
      var ra = A.rac, rb = B.rac;
      if (ra && rb) {
        var N = recorta(aProd(ra.P.slice().reverse(), rb.P.slice().reverse()).reverse());
        var D = recorta(aProd(ra.Q.slice().reverse(), rb.Q.slice().reverse()).reverse());
        var fx = function (a, b) { return b.length === 1 && b[0] === 1 ? polTex(a, v) : '\\dfrac{' + polTex(a, v) + '}{' + polTex(b, v) + '}'; };
        h += step(key('Step 2. ') + 'We work it out: turn the product into a single quotient' + TD(texify(src) + '=' + fx(N, D)));
        if (modo === 'pt') {
          var k = 0;
          while (anula(N, c) && anula(D, c) && N.length > 1 && D.length > 1 && k < 8) {
            N = polDiv(N, [1, -c]).q; D = polDiv(D, [1, -c]).q; k++;
          }
          var fac = c === 0 ? v : v + (c > 0 ? '-' : '+') + nt(Math.abs(c));
          if (k) h += step(key('Step 3. ') + 'We get zero over zero: cancel the factor ' + T(fac) + (k > 1 ? ' ' + k + ' times' : '') + ':' + TD(fx(N, D)));
        } else {
          h += step(key('Step 3. ') + 'We compare degrees: numerator of degree ' + key(String(polDeg(N))) + ' and a denominator of degree ' + key(String(polDeg(D))) + '.');
        }
      } else {
        var cero = tA === '0' ? p.a : p.b, grande = tA === '0' ? p.b : p.a;
        var t0 = String(cero).replace(/\s/g, ''), den;
        while (envuelta(t0)) t0 = t0.slice(1, -1);
        var pot = /^\(1\/(\d+(?:\.\d+)?)\)\^([nx])$/.exec(t0), inv = /^1\/(.+)$/.exec(t0);
        if (pot) den = texify(pot[1] + '^' + pot[2]);
        else if (inv && (envuelta(inv[1]) || /^[nx](\^\d+)?$|^\d+$/.test(inv[1]))) den = texify(envuelta(inv[1]) ? inv[1].slice(1, -1) : inv[1]);
        else den = '\\dfrac{1}{' + texify(cero) + '}';
        h += step(key('Step 2. ') + 'We write it as a quotient, moving the factor that tends to zero to the denominator. It becomes of the type ' + T('\\dfrac{' + INF + '}{' + INF + '}') + ':' +
          TD(texify(src) + '=\\dfrac{' + texify(grande) + '}{' + den + '}'));
        h += step(key('Step 3. ') + 'We compare orders of growth: exponentials grow faster than powers, and powers faster than logarithms.');
      }
      h += tabla;
      h += L.kind === 'osc' && modo === 'pt' ? step(key('Result: ') + bad('the limit does not exist') + ', the one-sided limits differ') : destacaLim(L);
      h += step(note('A useful way to see it: $0\\cdot\\infty$ can always be rewritten as $\\dfrac{0}{0}$ or as $\\dfrac{\\infty}{\\infty}$ by moving one of the factors to the denominator.'));
      return h;
    });
  };

  LI.numeroe = function (root) {
    var out = shell(root, 'Applet · The number e', [
      'The number $e$ is defined precisely as a limit of the type one to the power of infinity:',
      'Definition: $e=\\lim_{n \\to \\infty}\\left(1+\\dfrac{1}{n}\\right)^{n}\\approx 2.718282$.',
      'Look at the table: the base approaches one and the exponent grows, and the result is neither one nor infinity, but a very specific irrational number.',
      'Also check that $\\lim_{n \\to \\infty}\\left(1-\\dfrac{1}{n}\\right)^{n}=e^{-1}$, and that changing the $1$ in the numerator to $k$ gives $e^{k}$.'
    ],
      '<div class="ap-row">' + mini('k', 'numerator k', 1, 0.5) + sel('s', 'sign', [['1', '+'], ['-1', '\u2212']], '1') + '</div>');

    live(root, out, function () {
      var k = nv(root, 'k'), s = parseInt(val(root, 's'), 10), a = s * k;
      var f = function (n) { return Math.pow(1 + a / n, n); };
      var rows = [1, 2, 10, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(nt(1 + a / n, 8)), T(vt(f(n), 8))], mark: n === 1000000 };
      });
      var signo = a < 0 ? '-' : '+';
      var h = step(key('Sequence: ') + TD('a_{n}=\\left(1' + signo + '\\dfrac{' + nt(Math.abs(k)) + '}{n}\\right)^{n}'));
      h += tbl(['n', 'base', 'a\u2099'], rows);
      h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (a === 0 ? '1' : a === 1 ? 'e' : 'e^{' + gtex(a) + '}')), 'approximate value ' + num(Math.exp(a), 8));
      var aprox = f(1e6), cerca = Math.abs(aprox - Math.exp(a)) < 1e-3 * Math.max(1, Math.exp(a));
      h += step('Numerical estimation with ' + T('n=10^{6}') + ': ' + chip(num(aprox, 8)) + ' ' +
        (cerca ? ok('consistent') : note('convergence is slower for this value of k')));
      h += a === 0
        ? step('Here the base is exactly one, so the sequence is always ' + T('1') + ': there is no indeterminate form.')
        : step(key('Why it is not one: ') + 'the Base ' + key('is not') + ' one, it only approaches it. And the exponent grows so fast that it makes up for that small difference. From that balance comes ' + T('e') + '.');
      h += step(note('The sequence $\\left(1+\\dfrac{1}{n}\\right)^{n}$ is increasing and bounded, so it has a limit. Its value, $e=2.718281828\\ldots$, is irrational and even transcendental.'));
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));
      h += seqSVG(terms, Math.exp(a));
      return h;
    });
  };

  LI.ind1inf = function (root) {
    var out = shell(root, 'Applet · Indeterminate form one to the power of infinity', [
      'It is recognized because the <b>base tends to one</b> and the <b>exponent tends to infinity</b>. It is solved by transforming the expression until the definition of the number $e$ appears.',
      'A quick formula, very useful in exams: $\\lim f(x)^{g(x)}=e^{\\lim g(x)\\left[f(x)-1\\right]}$ when the base tends to one.',
      'Enter the base and the exponent separately. Example from the book: base <code>(2*x+3)/(2*x)</code> and exponent <code>3*x-2</code>, whose result is $e^{9/2}$.',
      'Another classic: base <code>(x+3)/(x+1)</code> and exponent <code>x-2</code>, which gives $e^{2}$.'
    ],
      rowText('b', 'base f(x)', '(2*x+3)/(2*x)') + rowText('e', 'exponent g(x)', '3*x-2'));

    live(root, out, function () {
      var sb = val(root, 'b'), se = val(root, 'e');
      var fb = parse(sb), fe = parse(se);
      var Lb = limitInf(fb, 1), Le = limitInf(fe, 1);
      var direct = function (x) { return Math.pow(fb(x), fe(x)); };
      var h = step(key('Limit: ') + TD(LIMT('x', '+' + INF, '\\left(' + texify(sb) + '\\right)^{' + texify(se) + '}')));
      h += step(key('Step 1. ') + 'The base tends to ' + T(lt(Lb)) + ' and the exponent tends to ' + T(lt(Le)) + '.');
      var base1 = Lb.kind === 'fin' && Math.abs(Lb.v - 1) < 1e-6;
      if (!base1 || Le.kind !== 'inf') {
        h += step(note('It is not of the type one to the power of infinity' + (base1 ? ': the exponent does not tend to infinity, and one raised to a number is one.' : ', because the base does not tend to one.')));
        h += destacaLim(limitInf(direct, 1));
        return h;
      }
      h += step(bad('It is the indeterminate form one to the power of infinity') + '.');
      var expo = function (x) { return fe(x) * (fb(x) - 1); };
      var X = null;
      if (fb.rac && fe.rac) {
        var B = { n: fb.rac.P.slice().reverse(), d: fb.rac.Q.slice().reverse() };
        var G = { n: fe.rac.P.slice().reverse(), d: fe.rac.Q.slice().reverse() };
        X = RACIONAL.mul(G, RACIONAL.sub(B, RACIONAL.num(1)));
        expo.rac = { P: recorta(X.n.slice().reverse()), Q: recorta(X.d.slice().reverse()) };
      }
      var E = limitInf(expo, 1);
      var tb = texify(sb);
      h += step(key('Step 2. ') + 'Apply the formula: the limit is ' + T('e^{L}') + ', with ' +
        TD('L=' + LIMT('x', '+' + INF, '\\left(' + texify(se) + '\\right)\\left(' + tb + '-1\\right)') +
          (X ? '=' + LIMT('x', '+' + INF, racTex(X, 'x')) : '') + '=' + lt(E)));
      h += tbl(['x', 'base', 'g(x)\u00b7[f(x)\u22121]'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(fb(x), 8)), T(vt(expo(x), 8))], mark: x === 100000 };
      }));
      var res = E.kind === 'inf' ? (E.v > 0 ? '+' + INF : '0') : E.kind === 'fin' ? (E.v === 0 ? '1' : E.v === 1 ? 'e' : 'e^{' + gtex(E.v) + '}') : null;
      if (res === null) {
        h += step(key('Step 3. ') + 'The exponent cannot be estimated numerically.');
        return h;
      }
      h += step(key('Step 3. ') + 'Since the exponent tends to ' + T(lt(E)) + ', the limit is ' +
        chip(T(res)) + (E.kind === 'fin' ? ' ' + note('approximate value ' + num(Math.exp(E.v), 6)) : ''));
      h += destaca(T(res), 'value of the limit');
      var d5 = direct(1e5), bien = E.kind === 'fin' && Math.abs(d5 - Math.exp(E.v)) < 1e-2 * Math.max(1, Math.exp(E.v));
      if (bien) h += step(key('Direct check with ') + T('x=10^{5}') + ': ' + chip(num(d5, 6)) + ' ' + ok('matches'));
      h += step(note('The long method is to write the base as $1+\\dfrac{1}{\\text{something}}$ and force the exponent to equal that same something. Multiply and divide by the same thing: you change nothing, yet you change everything.'));
      return h;
    });
  };

  /* =================================================================
     9. DIAGNÓSTICO Y ARRANQUE
     ================================================================= */

  LI.diagnostico = function (root) {
    var out = shell(root, 'Applet · Module diagnostics', [
      'Service applet: checks KaTeX, the infinity symbol, the limit arrow, the expression parser and the two figures.',
      'If all the lines turn green, the topic is ready for the classroom.'
    ], rowText('f', 'test function', '(x^2-1)/(x^3-1)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var h = step('KaTeX: ' + (window.katex ? ok('loaded') : bad('not loaded')) + ' · auto-render: ' +
        (window.renderMathInElement ? ok('available') : bad('not available')));
      h += step('Extension module: ' + (window.LIMX ? ok('loaded') : note('not loaded on this page')));
      h += step('Topic symbols: ' + T(LIMT('x', '+' + INF, 'f(x)') + '=L') + ' \u00b7 ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=-' + INF) + ' \u00b7 ' +
        T(LIMT('x', '2^{-}', 'f(x)') + '\\neq' + LIMT('x', '2^{+}', 'f(x)')) + ' ' + ok('correct'));
      h += step('Plain text, without braces: ' + chip(num(2 / 3, 4)) + chip(num(-1.5, 2)) + chip(num(Infinity)) +
        chip(num(-Infinity)) + ' ' + ok('correct'));
      h += step('Parser: ' + T('f(x)=' + texify(src)) + ' \u00b7 ' + T('f(2)=' + nt(f(2), 6)) + ' \u00b7 ' +
        T(LIMT('x', '1', 'f(x)') + '\\approx ' + nt(limitAt(f, 1, '+').v, 6)) + ' ' + ok('correct'));
      h += step('Polynomials: ' + T('P(x)=' + polTex([1, 0, -1])) + ' divided by ' + T('Q(x)=' + polTex([1, 0, 0, -1])) +
        ' · quotient ' + T(polTex(polDiv([1, 0, -1], [1, -1]).q)) + ' divided by ' +
        T(polTex(polDiv([1, 0, 0, -1], [1, -1]).q)));
      h += step('Graph with asymptotes:');
      h += plotSVG({
        x0: -4, x1: 4, y0: -6, y1: 6,
        vasym: [1], hasym: [0],
        curves: [{ f: function (x) { return 1 / (x - 1); } }],
        points: [{ x: 0, y: -1, lbl: 'f(0) = \u22121' }]
      });
      h += step('Sequence diagram:');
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
          node.innerHTML = errBox('the applet “' + k + '” could not start: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = errBox('there is no applet with the key “' + k + '” in this module.');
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
    head: head, errBox: errBox, step: step, warnStep: warnStep, destaca: destaca,
    key: key, ok: ok, bad: bad, note: note, chip: chip, tbl: tbl,
    nt: nt, num: num, plain: plain, gcd: gcd, fracTex: fracTex,
    polParse: polParse, polDeg: polDeg, polLead: polLead, polEval: polEval,
    polTex: polTex, polDiv: polDiv, polRoots: polRoots, anula: anula, enPolo: enPolo, mon: mon, partir: partir,
    parse: parse, texify: texify, limitAt: limitAt, limitInf: limitInf, limitSeq: limitSeq,
    plotSVG: plotSVG, seqSVG: seqSVG, vt: vt,
    rowText: rowText, mini: mini, sel: sel, get: get, val: val, nv: nv, iv: iv,
    live: live, shell: shell, applets: LI
  };
})();
