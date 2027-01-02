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
  function errBox(m) { return '<div class="ap-err">Aviso: ' + m + '</div>'; }
  function step(h) { return '<div class="ap-step">' + h + '</div>'; }
  /* resultado destacado, con el mismo formato que los applets de 2.º */
  function destaca(valor, etiqueta) {
    valor = valor.split('\\lim_').join('\\lim\\limits_'); /* la variable, debajo de «lim»: ocupa menos en el móvil */
    return '<div class="ap-res"><span class="ap-res-num">' + valor + '</span><span class="ap-res-lab">' + etiqueta + '</span></div>';
  }
  /* límite de un cálculo: destacado si hay valor; si no, como paso normal */
  function destacaLim(L) { return hay(L) ? destaca(T(lt(L)), 'valor del límite') : step(key('Resultado: ') + desc(L)); }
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
    return String(parseFloat(p[0])).replace('.', '{,}') + '\\cdot 10^{' + parseInt(p[1], 10) + '}';
  }
  var SUP = { '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };

  function nt(x, d) {
    if (x === null || x === undefined) return '\\text{no definido}';
    if (x === Infinity) return '+' + INF;
    if (x === -Infinity) return '-' + INF;
    if (typeof x === 'number' && !isFinite(x)) return '\\text{no existe}';
    var k = (d === undefined ? 6 : d);
    if (Math.abs(x) >= 1e15) return cient(x);
    var r = Math.round(nz(x) * Math.pow(10, k)) / Math.pow(10, k);
    return Number.isInteger(r) ? String(r) : String(r).replace('.', '{,}');
  }
  function num(x, d) {
    if (x === Infinity) return '+\u221E';
    if (x === -Infinity) return '\u2212\u221E';
    if (x === null || x === undefined || (typeof x === 'number' && !isFinite(x))) return 'no existe';
    if (Math.abs(x) >= 1e15) {
      var p = x.toExponential(3).split('e');
      return String(parseFloat(p[0])).replace('.', ',').replace(/^-/, '\u2212') + '·10' +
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
    if (d === 0) return '\\text{no definido}';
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
    if (!parts.length) throw new Error('escribe los coeficientes separados por comas, por ejemplo <code>3,-5,3</code>.');
    var c = parts.map(function (t) {
      var v = parseFloat(t.replace(',', '.'));
      if (!isFinite(v)) throw new Error('el coeficiente <code>' + t + '</code> no es un n\u00famero.');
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
      throw new Error('no entiendo el carácter <code>' + c + '</code>. Usa <code>x</code> o <code>n</code>, números y las funciones <code>sqrt</code>, <code>cbrt</code>, <code>ln</code>, <code>log</code>, <code>exp</code>, <code>abs</code>.');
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
      if (b.n.length > 1 || b.d.length > 1) throw new Error('no racional');
      var k = b.n[0] / b.d[0];
      if (k !== Math.round(k) || Math.abs(k) > 8) throw new Error('no racional');
      var r = { n: [1], d: [1] }, i;
      for (i = 0; i < Math.abs(k); i++) r = RACIONAL.mul(r, a);
      return k < 0 ? { n: r.d, d: r.n } : r;
    },
    fun: function () { throw new Error('no racional'); }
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
      if (!k) throw new Error('la expresión está incompleta.');
      if (k.t === 'n') { p++; return alg.num(k.v); }
      if (k.t === 'x') { p++; return alg.x(); }
      if (k.t === 'c') { p++; return alg.num(k.v === 'e' ? Math.E : Math.PI); }
      if (k.t === 'f') {
        p++;
        if (!eat('(')) throw new Error('falta el paréntesis tras <code>' + k.v + '</code>.');
        var a = expr();
        if (!eat(')')) throw new Error('falta cerrar un paréntesis.');
        return alg.fun(k.v, a);
      }
      if (k.t === '(') {
        p++;
        var v2 = expr();
        if (!eat(')')) throw new Error('falta cerrar un paréntesis.');
        return v2;
      }
      throw new Error('no esperaba ese símbolo en la expresión.');
    }

    var f = expr();
    if (p < t.length) throw new Error('sobra algo al final de la expresión. Revisa los paréntesis y los operadores.');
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
      W: W, H: 250, x0: 0, x1: n + 1, y0: lo, y1: hi, enteroX: true, nx: 'n', ny: 'aₙ',
      hlines: isFinite(lim) && lim !== null ? [{ y: lim, color: '#2e7d32', l: 'límite ' + plain(num(lim, 4)) }] : [],
      pts: terms.map(function (v, i) {
        return isFinite(v) ? { x: i + 1, y: v, color: '#1f6feb', r: 4 } : null;
      }).filter(function (q) { return q; }),
      alt: 'términos de la sucesión'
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
    if (isNaN(y)) return '\\text{no definido}';
    if (y === Infinity) return '\\gt 10^{308}';
    if (y === -Infinity) return '\\lt -10^{308}';
    var a = Math.abs(y);
    if (a >= 1e-12 && a < 0.5 * Math.pow(10, -(d === undefined ? 6 : d))) return cient(y);
    return nt(y, d);
  }
  /* valores calculados exactamente: los muy pequeños no son cero */
  function vx(y) { return y !== 0 && Math.abs(y) < 5e-7 ? cient(y) : vt(y, 6); }
  function chipv(v) {
    return chip(isNaN(v) ? 'no definido' : v === Infinity ? 'muy grande' : v === -Infinity ? '−muy grande' : num(v, 4));
  }
  /* resultado de un límite, como etiqueta o dentro de una fórmula */
  function desc(L) {
    if (L.kind === 'fin' || L.kind === 'inf') return chip(num(L.v, 6));
    if (L.kind === 'osc') return chip('no existe', true);
    return note('no se puede estimar numéricamente');
  }
  function lt(L) { return L.kind === 'fin' || L.kind === 'inf' ? nt(L.v, 6) : L.kind === 'osc' ? '\\text{no existe}' : '\\text{?}'; }
  function hay(L) { return L.kind === 'fin' || L.kind === 'inf'; }
  /* número como fracción sencilla (3/2, 9/2, 2/3) */
  function gtex(g) {
    var d, n = g;
    for (d = 1; d <= 6; d++) { n = Math.round(g * d); if (Math.abs(g * d - n) < 1e-4) break; }
    if (d > 6) return nt(g, 4);
    return d === 1 ? String(n) : (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
  }

  LI.sucesion = function (root) {
    var out = shell(root, 'Applet · Términos y término general', [
      'Una sucesión es una lista ordenada e infinita de números reales: a cada número natural $n$ le corresponde un término. El <b>término general</b> $a_{n}$ permite calcular cualquier término sabiendo el lugar que ocupa.',
      'Escribe el término general usando <code>n</code>: por ejemplo <code>3*n</code>, <code>1/n</code>, <code>n^2-1</code>, <code>(-1)^n*n</code>, <code>(3*n-1)/(2*n+5)</code>.',
      'Ejemplo del libro: la sucesión 3, 6, 9, 12, 15, 18, ... tiene $a_{n}=3n$, luego $a_{10}=30$ y $a_{62}=186$.',
      'Cambia el término que quieres consultar y observa la lista y el diagrama de puntos.'
    ],
      rowText('an', 'aₙ en función de n', '3*n') +
      '<div class="ap-row">' + mini('k', 'consultar aₖ con k =', 10) + mini('N', 'cuántos mostrar', 12) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var k = MX.leeEntero(get(root, 'k'), 1, 100000), N = MX.leeEntero(get(root, 'N'), 3, 40);
      var terms = [], i;
      for (i = 1; i <= N; i++) terms.push(f(i));
      var h = step(key('Término general: ') + T('a_{n}=' + texify(src)));
      h += step(key('Primeros términos: ') + terms.slice(0, 10).map(chipv).join(''));
      h += step(key('Término pedido: ') + T('a_{' + k + '}=' + vt(f(k), 6)) + ' ' + note('sustituyendo n por ' + k));
      h += step(note('Una sucesión se puede ver como una función que asocia a cada natural $n$ un número real $a_{n}$. Por eso todo lo que aprendas aquí servirá luego para funciones.'));
      h += seqSVG(terms, NaN);
      return h;
    });
  };

  LI.monotonia = function (root) {
    var out = shell(root, 'Applet · Monotonía y acotación', [
      'Si cada término es mayor que el anterior, $a_{n}\\lt a_{n+1}$, la sucesión es <b>monótona creciente</b>. Si $a_{n}>a_{n+1}$, es <b>monótona decreciente</b>.',
      'Si todos los términos son menores que un número y a la vez mayores que otro, la sucesión está <b>acotada</b>.',
      'Prueba <code>n</code> creciente y acotada solo inferiormente; <code>(-1)^n</code> no monótona y acotada; <code>1/n</code> decreciente y acotada; <code>n^2</code> creciente y no acotada.',
      'El applet analiza los primeros términos y el comportamiento para $n$ grande. Pregunta clave: ¿toda sucesión acotada tiene límite?'
    ], rowText('an', 'aₙ', '(-1)^n*3/n'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var terms = [], i;
      for (i = 1; i <= 1000; i++) terms.push(f(i));
      var vals = terms.filter(isFinite);
      if (vals.length < 5) throw new Error('la sucesión no toma valores finitos suficientes.');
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
      var h = step(key('Término general: ') + T('a_{n}=' + texify(src)));
      h += step(key('Primeros términos: ') + terms.slice(0, 8).map(chipv).join(''));
      h += step(key('Monotonía: ') + (cre && !dec ? ok('monótona creciente')
        : dec && !cre ? ok('monótona decreciente')
        : cre && dec ? note('constante (no crece ni decrece)')
        : bad('no es monótona')) + ' ' + note('(comprobando los 1000 primeros términos)'));
      h += step(key('Acotación: ') + (!sinSup && !sinInf
        ? ok('está acotada') + ': ' + T(nt(lo, 4) + '\\le a_{n}\\le ' + nt(hi, 4))
        : sinSup && sinInf ? bad('no está acotada') + ' ni superior ni inferiormente'
        : sinSup ? 'acotada inferiormente, ' + T('a_{n}\\ge ' + nt(lo, 4)) + ', pero ' + bad('no superiormente')
        : 'acotada superiormente, ' + T('a_{n}\\le ' + nt(hi, 4)) + ', pero ' + bad('no inferiormente')));
      if ((cre || dec) && !sinSup && !sinInf) {
        h += step(ok('Es monótona y está acotada') + ', así que tiene límite' + (L.kind === 'fin' ? ': ' + chip(num(L.v, 6)) : '') + '.');
      } else if (!sinSup && !sinInf && L.kind === 'osc') {
        h += step(key('Respuesta a la pregunta: ') + 'no toda sucesión acotada tiene límite. Esta está acotada y ' + bad('no lo tiene') + '.');
      }
      h += step(note('Cuidado: el applet solo mira una parte de la sucesión. Comprobar los primeros términos <b>no es una demostración</b>. Es una conjetura que después hay que justificar con álgebra.'));
      h += seqSVG(terms.slice(0, 40), L.kind === 'fin' ? L.v : NaN);
      return h;
    });
  };

  LI.limsuc = function (root) {
    var out = shell(root, 'Applet · Límite de una sucesión', [
      'El límite de una sucesión es el número real al que se aproximan sus términos cuando $n$ toma valores muy grandes. Se escribe $\\lim_{n \\to \\infty} a_{n}=a$.',
      'Prueba los cuatro casos del libro: <code>1/n</code> tiende a 0; <code>n^2-1</code> tiende a infinito; <code>-2^n</code> tiende a menos infinito; <code>(-1)^n*n</code> no tiene límite.',
      'También <code>(1+1/n)^n</code>, que tiende al número $e$, y <code>(3*n-1)/(2*n+5)</code>, que tiende a $3/2$.',
      'Observa la tabla: el límite no tiene por qué ser un término de la sucesión; es el valor al que se acercan.'
    ], rowText('an', 'aₙ', '(3*n-1)/(2*n+5)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var rows = [1, 5, 10, 50, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(vt(f(n), 8))], mark: n >= 100000 };
      });
      var lim = limitSeq(f);
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));

      var h = step(key('Sucesión: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'aₙ'], rows);
      if (lim.kind === 'osc') {
        var alterna = true;
        for (i = 20; i < 39; i++) if (!(terms[i] * terms[i + 1] < 0)) alterna = false;
        h += step(key('Conclusión: ') + bad('la sucesión no tiene límite') + '. Los términos ' +
          (alterna ? 'alternan de signo' : 'oscilan') + ' sin acercarse a ningún valor.');
        if (alterna) h += step(note('Es lo que ocurre con $(-1)^{n}$ o con $(-1)^{n}n$: los términos pares y los impares se comportan de forma distinta, así que la sucesión no se acerca a un único valor.'));
      } else if (lim.kind === 'inf') {
        h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (lim.v > 0 ? '+' : '-') + INF), lim.v > 0 ? 'la sucesión crece indefinidamente' : 'la sucesión decrece indefinidamente');
        h += step(note('Como el infinito no es un número real, también se dice que en este caso el límite no existe, aunque conozcamos perfectamente el comportamiento.'));
      } else if (lim.kind === 'fin') {
        h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + nt(lim.v, 6)), 'límite de la sucesión');
        h += step(note('El límite de una sucesión, si existe, es único.'));
      } else {
        h += step(bad('No se puede estimar el límite') + ' numéricamente: la sucesión converge muy despacio o deja de estar definida. Hay que estudiarla operando la expresión.');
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
      '<svg viewBox="0 0 480 416" role="img" aria-label="' + 'triángulo de Sierpinski' + '">' +
      '<path d="' + d + '" fill="#2e7d32"/></svg><figcaption class="ap-figcap">' +
      'En verde, lo que queda del triángulo en la iteración ' + Math.min(k, 7) + '.' +
      (k > 7 ? ' El dibujo se detiene en la 7.ª: a partir de ahí los triángulos son tan pequeños que no se distinguen.' : '') +
      '</figcaption></figure>';
  }

  LI.sierpinski = function (root) {
    var out = shell(root, 'Applet · Triángulos infinitos de Sierpinski', [
      'El triángulo de Sierpinski se construye partiendo de un triángulo equilátero, uniendo los puntos medios de sus lados y quitando el color al triángulo central. El proceso se repite en cada triángulo coloreado.',
      'En cada iteración quedan <b>3 de cada 4</b> triángulos, luego el área coloreada se multiplica por $3/4$.',
      'Mueve el número de iteraciones y observa qué le ocurre al área. Este es el reto de apertura del tema.',
      'Pregunta final: si el proceso se repite infinitas veces, ¿cuánto mide el área coloreada?'
    ], '<div class="ap-row">' + mini('k', 'iteraciones', 5) + '</div>');

    live(root, out, function () {
      var k = MX.leeEntero(get(root, 'k'), 0, 30);
      var fila = function (i) {
        return { cells: [String(i), String(Math.pow(3, i)), T(nt(Math.pow(0.75, i), 8)), T(nt(1 - Math.pow(0.75, i), 8))], mark: i === k };
      };
      var rows = [], i;
      for (i = 0; i <= Math.min(k, 12); i++) rows.push(fila(i));
      if (k > 12) rows.push(fila(k));
      var A = Math.pow(0.75, k);
      var h = step(key('Modelo: ') + 'si el área inicial es 1, tras $n$ iteraciones el área coloreada es ' +
        T('A_{n}=\\left(\\dfrac{3}{4}\\right)^{n}') + '.');
      h += sierpSVG(k);
      h += tbl(['Iteración', 'Triángulos', 'Área coloreada', 'Área blanca'], rows);
      h += step('Con ' + key(String(k)) + ' iteraciones el área coloreada es ' + chip(num(A, 8)) +
        ', es decir un ' + chip(num(A * 100, 4) + ' %') + ' del triángulo inicial.');
      h += step(key('Límite: ') + T(LIMT('n', '+' + INF, '\\left(\\dfrac{3}{4}\\right)^{n}') + '=0') +
        ' ' + note('porque la base cumple $0\\lt 3/4\\lt 1$'));
      h += step(key('Conclusión sorprendente: ') + 'el triángulo de Sierpinski tiene área ' + ok('cero') +
        ', y sin embargo contiene infinitos puntos. ' +
        note('El infinito obliga a revisar la intuición: es el aviso con el que arranca este tema.'));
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
    var out = shell(root, 'Applet · Límite de potencias', [
      'Dos familias muy distintas. Con la <b>base variable</b>: $\\lim_{n \\to \\infty} n^{k}$ vale $+\\infty$ si $k>0$, vale $1$ si $k=0$ y vale $0$ si $k<0$.',
      'Con el <b>exponente variable</b>: $\\lim_{n \\to \\infty} k^{n}$ vale $+\\infty$ si $k>1$, vale $1$ si $k=1$, vale $0$ si $-1\\lt k\\lt 1$ y no existe si $k\\leq-1$.',
      'Prueba $n^{2}$, $n^{-2}$, $2^{n}$, $\\left(\\tfrac{1}{2}\\right)^{n}$ y $(-2)^{n}$.',
      'El caso $k\\leq-1$ es el más interesante: los términos alternan de signo y no hay límite.'
    ],
      '<div class="ap-row">' + sel('t', 'tipo', [['nk', 'n elevado a k'], ['kn', 'k elevado a n']], 'kn') +
      mini('k', 'valor de k', 2, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), k = nv(root, 'k');
      var f = t === 'nk' ? function (n) { return Math.pow(n, k); } : function (n) { return Math.pow(k, n); };
      var rows = [1, 2, 5, 10, 20, 50].map(function (n) {
        return { cells: [String(n), T(vx(f(n)))], mark: n === 50 };
      });
      var base = k < 0 ? '\\left(' + nt(k) + '\\right)' : nt(k);
      var h = step(key('Límite estudiado: ') +
        TD(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : base + '^{n}')));
      h += tbl(['n', 'aₙ'], rows);
      var res, why;
      if (t === 'nk') {
        if (k > 0) { res = '+' + INF; why = 'porque el exponente es positivo y la base crece sin límite'; }
        else if (k === 0) { res = '1'; why = 'porque cualquier número distinto de cero elevado a cero vale uno'; }
        else { res = '0'; why = 'porque $n^{k}=\\dfrac{1}{n^{-k}}$ y el denominador crece sin límite'; }
      } else {
        if (k > 1) { res = '+' + INF; why = 'porque la base es mayor que uno y al multiplicarla por sí misma crece'; }
        else if (k === 1) { res = '1'; why = 'porque uno elevado a cualquier exponente vale uno'; }
        else if (k > -1) { res = '0'; why = 'porque la base está entre menos uno y uno, y las potencias se hacen cada vez más pequeñas en valor absoluto'; }
        else if (k === -1) { res = '\\text{no existe}'; why = 'porque la sucesión es $-1,1,-1,1,\\ldots$ y no se acerca a ningún valor'; }
        else { res = '\\text{no existe}'; why = 'porque los términos alternan de signo y crecen en valor absoluto'; }
      }
      h += step(key('Resultado: ') + T(res) + ', ' + why + '.');
      if (res.indexOf('text') < 0) h += destaca(T(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : base + '^{n}') + '=' + res), 'límite de la sucesión');
      h += step(note('Estas dos familias son la base de todo el cálculo de límites del tema. Merece la pena entenderlas en lugar de memorizarlas.'));
      var terms = [], i;
      for (i = 1; i <= 25; i++) terms.push(f(i));
      h += seqSVG(terms, res === '0' ? 0 : (res === '1' ? 1 : NaN));
      return h;
    });
  };

  LI.limpoli = function (root) {
    var out = shell(root, 'Applet · Límite de un polinomio', [
      'El límite de un polinomio en el infinito coincide con el límite de su <b>monomio de mayor grado</b>. Los demás términos son despreciables.',
      'Escribe los coeficientes en orden descendente separados por comas. Por ejemplo <code>3,-5,3</code> significa $3n^{2}-5n+3$.',
      'Ejemplos del libro: $3n^{2}-5n+3$ tiende a $+\\infty$; $-2n^{2}-5n+3$ tiende a $-\\infty$.',
      'Cambia el signo del coeficiente principal y observa que él solo decide el signo del resultado.'
    ], rowText('p', 'coeficientes', '3,-5,3'));

    live(root, out, function () {
      var c = polParse(val(root, 'p')), n = polDeg(c), a = polLead(c);
      var rows = [1, 10, 100, 1000].map(function (x) {
        return {
          cells: [String(x), T(nt(polEval(c, x), 4)), T(nt(a * Math.pow(x, n), 4)),
                  a === 0 ? '—' : T(nt(polEval(c, x) / (a * Math.pow(x, n)), 6))],
          mark: x === 1000
        };
      });
      var h = step(key('Polinomio: ') + T('P(n)=' + polTex(c, 'n')) + ' · grado ' + key(String(n)) +
        ' · coeficiente principal ' + key(num(a)));
      var mm = mon(a, n, 'n');
      if (mm.charAt(0) === '-') mm = '\\left(' + mm + '\\right)';
      h += step(key('Regla: ') + TD(LIMT('n', '+' + INF, 'P(n)') + '=' + LIMT('n', '+' + INF, mm)));
      h += tbl(['n', 'P(n)', 'monomio principal', 'cociente'], rows);
      h += step(note('Mira la última columna: el cociente entre el polinomio y su monomio principal tiende a uno. Eso es exactamente lo que significa que los demás términos sean despreciables.'));
      var res = n === 0 ? nt(a) : (a > 0 ? '+' + INF : '-' + INF);
      h += destaca(T(LIMT('n', '+' + INF, 'P(n)') + '=' + res), 'límite del polinomio');
      return h;
    });
  };

  LI.limcoc = function (root) {
    var out = shell(root, 'Applet · Cociente de polinomios en el infinito', [
      'Todo depende de <b>comparar los grados</b>. Si el grado de arriba es mayor, el límite es infinito. Si es menor, el límite es cero. Si son iguales, el límite es el cociente de los coeficientes principales.',
      'Escribe cada polinomio con sus coeficientes en orden descendente. Por ejemplo <code>3,-5,0</code> y <code>4,-5</code>.',
      'Ejemplos del libro: $\\dfrac{3n^{2}-5n}{4n-5}$ tiende a $+\\infty$; $\\dfrac{3n^{2}-5}{4n^{2}}$ tiende a $\\tfrac{3}{4}$; $\\dfrac{3n-4}{4n^{2}-5}$ tiende a $0$.',
      'Prueba a igualar los grados y a cambiar el signo de un coeficiente principal.'
    ],
      rowText('P', 'numerador', '3,-5,0') + rowText('Q', 'denominador', '4,-5'));

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q'));
      var m = polDeg(P), k = polDeg(Q), a = polLead(P), b = polLead(Q);
      if (Math.abs(b) < 1e-12) throw new Error('el denominador no puede ser el polinomio cero.');
      var f = function (x) { var d = polEval(Q, x); return d === 0 ? NaN : polEval(P, x) / d; };
      var rows = [1, 10, 100, 1000, 10000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 6))], mark: x === 10000 };
      });
      var h = step(key('Cociente: ') + TD('\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}'));
      h += step('Grado del numerador ' + key(String(m)) + ' · grado del denominador ' + key(String(k)) + '.');
      var c = fracTex(a, b), pot = function (e) { return e === 1 ? 'n' : 'n^{' + e + '}'; };
      var simple;
      if (m === k) simple = c;
      else if (m > k) simple = (c === '1' ? '' : c === '-1' ? '-' : c) + pot(m - k);
      else {
        var fr = /^(-?)\\dfrac\{(\d+)\}\{(\d+)\}$/.exec(c);
        simple = fr ? fr[1] + '\\dfrac{' + fr[2] + '}{' + fr[3] + pot(k - m) + '}'
          : (c.charAt(0) === '-' ? '-\\dfrac{' + c.slice(1) : '\\dfrac{' + c) + '}{' + pot(k - m) + '}';
      }
      h += step(key('Nos quedamos con los monomios principales: ') +
        T('\\dfrac{' + mon(a, m) + '}{' + mon(b, k) + '}=' + simple));
      if (m > k) {
        h += step(key('Caso grado mayor arriba: ') + 'el límite es ' + chip(T((a / b > 0 ? '+' : '-') + INF)) +
          ', con el signo del cociente de los coeficientes principales, ' + T(c) + '.');
      } else if (m === k) {
        h += step(key('Caso grados iguales: ') + 'el límite es el cociente de los coeficientes principales, ' +
          chip(T(c)) + ' ' + note('valor aproximado ' + num(a / b, 6)));
      } else {
        h += step(key('Caso grado mayor abajo: ') + 'el límite es ' + chip(T('0')) +
          ', porque el denominador crece mucho más deprisa.');
      }
      h += destaca(T(LIMT('n', '+' + INF, '\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}') + '=' + (m > k ? (a / b > 0 ? '+' : '-') + INF : m === k ? c : '0')), 'límite del cociente');
      h += tbl(['n', 'valor'], rows);
      h += step(note(m < k
        ? 'Fíjate en la tabla: la convergencia puede ser lenta. Que un límite valga cero no significa que los términos sean pequeños desde el principio.'
        : 'Fíjate en la tabla: la convergencia puede ser lenta, así que la tabla solo sugiere el resultado; quien lo demuestra es la comparación de grados.'));
      return h;
    });
  };

  LI.operlim = function (root) {
    var out = shell(root, 'Applet · Operaciones con límites', [
      'Si los dos límites existen y la operación entre ellos está definida, el límite de la suma es la suma de los límites, y lo mismo con la resta, el producto, el cociente y la potencia.',
      'Escribe dos sucesiones con <code>n</code>, por ejemplo <code>(4*n+1)/(2*n)</code> y <code>3*n^2/(n^2-3)</code>.',
      'Ejemplo del libro: la suma de esas dos vale $2+3=5$.',
      'Cuidado: si alguno de los límites es infinito, la operación puede ser una indeterminación. El applet te avisa cuando eso ocurre.'
    ],
      rowText('a', 'primera sucesión aₙ', '(4*n+1)/(2*n)') +
      rowText('b', 'segunda sucesión bₙ', '3*n^2/(n^2-3)') +
      '<div class="ap-row">' + sel('op', 'operación', [['+', 'suma'], ['-', 'resta'], ['*', 'producto'], ['/', 'cociente'], ['^', 'potencia']], '+') + '</div>');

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
      var h = step(key('Sucesiones: ') + T('a_{n}=' + texify(val(root, 'a'))) + ' y ' + T('b_{n}=' + texify(val(root, 'b'))));
      h += step(key('Límites por separado: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + lt(La)) + ' y ' +
        T(LIMT('n', '+' + INF, 'b_{n}') + '=' + lt(Lb)));
      if (!hay(La) || !hay(Lb)) {
        h += warnStep(key('Atención: ') + 'alguna de las dos sucesiones no tiene límite (o no se puede estimar), así que no se puede aplicar la propiedad.');
        h += step(key('Estudio directo de la operación: ') + desc(Lc));
      } else {
        var indet = isIndet(La.v, Lb.v, op);
        if (indet) {
          h += warnStep(key('Atención: ') + 'la operación entre los dos límites da ' + bad(indet) +
            ', que es una ' + key('indeterminación') + '. No se puede aplicar la regla directamente.');
          h += step('Pero el límite puede existir. Estimado numéricamente: ' + desc(Lc) + ' ' +
            note('para justificarlo hay que operar antes, como en el apartado de resolución de indeterminaciones'));
        } else {
          var r = operaLim(La.v, Lb.v, op);
          if (r === 'signo') {
            h += step(key('Caso especial: ') + 'algo que no tiende a cero queda dividido entre algo que tiende a cero, así que su valor absoluto crece sin límite. El signo depende de cómo se acerque a cero: ' + desc(Lc));
          } else if (r === 'alterna') {
            h += step(key('Caso especial: ') + 'la base es negativa y su valor absoluto no es menor que 1: la potencia cambia de signo según el exponente sea par o impar, así que ' + bad('no tiene límite') + '.');
          } else if (r === null) {
            h += step(bad('La operación no está definida') + ' en los números reales: por ejemplo, una potencia de base negativa con exponente que no es entero.');
          } else {
            var expr = op === '^' ? par(La.v) + '^{' + nt(Lb.v, 6) + '}'
              : nt(La.v, 6) + (op === '*' ? '\\cdot ' : op === '/' ? ':' : op) + par(Lb.v);
            h += step(key('Aplicando la propiedad: ') + T(expr + '=' + nt(r, 6)));
            var coincide = Lc.kind === 'inf' ? Lc.v === r : Lc.kind === 'fin' && isFinite(r) && Math.abs(Lc.v - r) < 1e-3 * Math.max(1, Math.abs(r));
            h += step(key('Comprobación numérica de la operación: ') + desc(Lc) + ' ' +
              (coincide ? ok('coincide') : note('la convergencia es lenta y la estimación todavía no ha llegado al valor exacto')));
          }
        }
      }
      h += tbl(['n', 'aₙ', 'bₙ', 'resultado'],
        [10, 100, 1000, 10000].map(function (x) {
          return { cells: [String(x), T(vt(fa(x), 5)), T(vt(fb(x), 5)), T(vt(comb(x), 5))], mark: x === 10000 };
        }));
      h += step(note('También vale para el logaritmo y la raíz: $\\lim \\ln a_{n}=\\ln \\lim a_{n}$ y $\\lim \\sqrt{a_{n}}=\\sqrt{\\lim a_{n}}$, siempre que el resultado tenga sentido.'));
      return h;
    });
  };

  function isIndet(A, B, op) {
    var iA = !isFinite(A), iB = !isFinite(B), zA = Math.abs(A) < 1e-9, zB = Math.abs(B) < 1e-9;
    if (op === '+' && iA && iB && A !== B) return '∞ − ∞';
    if (op === '-' && iA && iB && A === B) return '∞ − ∞';
    if (op === '*' && ((iA && zB) || (iB && zA))) return '0 · ∞';
    if (op === '/' && iA && iB) return '∞ / ∞';
    if (op === '/' && zA && zB) return '0 / 0';
    if (op === '^' && Math.abs(A - 1) < 1e-9 && iB) return '1 elevado a ∞';
    if (op === '^' && zA && zB) return '0 elevado a 0';
    if (op === '^' && iA && zB) return '∞ elevado a 0';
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
    var out = shell(root, 'Applet · Operaciones con infinito y con cero', [
      'Con números reales no hay problema, pero con el infinito algunas operaciones sí tienen resultado y otras no.',
      'Elige la operación y los dos valores. El applet dice si el resultado está determinado o si es una indeterminación.',
      'Recuerda: indeterminado <b>no</b> significa que el límite no exista. Significa que hace falta trabajar más para saberlo.',
      'Recorre las siete indeterminaciones del tema y comprueba cuándo aparece cada una.'
    ],
      '<div class="ap-row">' + sel('A', 'primer valor', [['inf', '+∞'], ['minf', '−∞'], ['cero', 'tiende a 0'], ['k', 'un número k distinto de 0 y de 1'], ['uno', 'tiende a 1']], 'inf') +
      sel('op', 'operación', [['+', 'suma'], ['-', 'resta'], ['*', 'producto'], ['/', 'cociente'], ['^', 'potencia']], '-') +
      sel('B', 'segundo valor', [['inf', '+∞'], ['minf', '−∞'], ['cero', 'tiende a 0'], ['k', 'un número k distinto de 0 y de 1'], ['uno', 'tiende a 1']], 'inf') + '</div>');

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
      var h = step(key('Operación: ') + TD(expr));
      var r = decide(A, op, B);
      h += step(r.ind
        ? bad('Es una indeterminación') + ' del tipo ' + chip(r.ind) + '. ' + r.why
        : ok('Resultado determinado') + ': ' + chip(T(r.res)) + '. ' + r.why);
      if (!r.ind && r.res.indexOf('\\text') < 0) h += destaca(T(expr + '=' + r.res), 'el resultado está claro');
      h += step(note('Las siete indeterminaciones del curso son: $\\infty-\\infty$, $0\\cdot\\infty$, $\\dfrac{0}{0}$, $\\dfrac{\\infty}{\\infty}$, $1^{\\infty}$, $0^{0}$ y $\\infty^{0}$.'));
      h += '<table class="ap-tbl"><tr><th>Sí está determinado</th><th>Es indeterminación</th></tr>' +
        '<tr><td>' + T('k+' + INF + '=+' + INF) + '</td><td>' + T('+' + INF + '-(+' + INF + ')') + '</td></tr>' +
        '<tr><td>' + T('k\\cdot' + INF + '=\\pm' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('0\\cdot' + INF) + '</td></tr>' +
        '<tr><td>' + T('\\dfrac{k}{' + INF + '}=0') + '</td><td>' + T('\\dfrac{' + INF + '}{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('\\left|\\dfrac{k}{0}\\right|=+' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('\\dfrac{0}{0}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=+' + INF + '\\ (k>1)') + '</td><td>' + T('1^{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=0\\ (0\\lt k\\lt 1)') + '</td><td>' + T('0^{0}') + ' y ' + T(INF + '^{0}') + '</td></tr></table>';
      return h;
    });

    function decide(A, op, B) {
      var iA = A === 'inf' || A === 'minf', iB = B === 'inf' || B === 'minf';
      var sA = A === 'inf' ? 1 : -1, sB = B === 'inf' ? 1 : -1;
      var inf = function (s) { return (s > 0 ? '+' : '-') + INF; };
      var nom = function (s, segundo) { return s === 'cero' ? '0' : s === 'uno' ? '1' : segundo ? "k'" : 'k'; };
      var a = nom(A), b = nom(B, true);
      var IND = { ind: '∞ − ∞', why: 'Los dos infinitos compiten: el resultado depende de lo deprisa que crezca cada uno.' };
      var segunSigno = function (s, letra) {
        return inf(s) + '\\ \\text{si } ' + letra + '\\gt 0;\\quad ' + inf(-s) + '\\ \\text{si } ' + letra + '\\lt 0';
      };
      if (op === '+' || op === '-') {
        var sg = op === '+' ? 1 : -1;
        if (iA && iB) {
          return sA === sg * sB ? { res: inf(sA), why: op === '+' ? 'Dos infinitos del mismo signo se suman sin conflicto.' : 'Restar un infinito de signo contrario equivale a sumarlo.' } : IND;
        }
        if (iA) return { res: inf(sA), why: 'Sumar o restar un número al infinito no lo cambia.' };
        if (iB) return { res: inf(sg * sB), why: op === '+' ? 'Sumar un número al infinito no lo cambia.' : 'Al restar un infinito el resultado es el infinito de signo contrario.' };
        var r;
        if (B === 'cero') r = a;
        else if (A === 'cero') r = op === '+' ? b : '-' + b;
        else if (A === 'uno' && B === 'uno') r = op === '+' ? '2' : '0';
        else r = a + op + b;
        return { res: r, why: 'Es una operación con números, sin ninguna dificultad.' };
      }
      if (op === '*') {
        if ((iA && B === 'cero') || (iB && A === 'cero')) {
          return { ind: '0 · ∞', why: 'El cero tira hacia abajo y el infinito hacia arriba: gana quien lo haga más deprisa.' };
        }
        if (iA && iB) return { res: inf(sA * sB), why: 'El producto de dos infinitos es infinito, con la regla de los signos.' };
        if (iA) return { res: B === 'uno' ? inf(sA) : segunSigno(sA, "k'"), why: 'Un número distinto de cero por infinito da infinito, con la regla de los signos.' };
        if (iB) return { res: A === 'uno' ? inf(sB) : segunSigno(sB, 'k'), why: 'Un número distinto de cero por infinito da infinito, con la regla de los signos.' };
        if (A === 'cero' || B === 'cero') return { res: '0', why: 'Cualquier número por cero da cero.' };
        return { res: A === 'uno' ? b : B === 'uno' ? a : a + '\\cdot ' + b, why: 'Es un producto de números.' };
      }
      if (op === '/') {
        if (iA && iB) return { ind: '∞ / ∞', why: 'Los dos crecen sin límite: hay que comparar a qué velocidad.' };
        if (A === 'cero' && B === 'cero') return { ind: '0 / 0', why: 'Los dos se acercan a cero: hay que comparar a qué velocidad.' };
        if (iB) return { res: '0', why: 'Dividir entre algo que crece sin límite da cero.' };
        if (B === 'cero') return { res: '\\pm' + INF, why: 'Algo que no se acerca a cero, dividido entre algo que tiende a cero, crece sin límite en valor absoluto. El signo se decide viendo con qué signo se acerca el denominador a cero.' };
        if (iA) return { res: B === 'uno' ? inf(sA) : segunSigno(sA, "k'"), why: 'El infinito dividido entre un número sigue siendo infinito, con la regla de los signos.' };
        if (A === 'cero') return { res: '0', why: 'Cero dividido entre un número distinto de cero es cero.' };
        return { res: B === 'uno' ? a : A === 'uno' ? '\\dfrac{1}{' + b + '}' : '\\dfrac{' + a + '}{' + b + '}', why: 'Es un cociente de números con denominador distinto de cero.' };
      }
      /* potencia */
      if (A === 'uno' && iB) return { ind: '1 elevado a ∞', why: 'La base se acerca a uno pero no es uno, y el exponente crece: aquí nace el número $e$.' };
      if (A === 'cero' && B === 'cero') return { ind: '0 elevado a 0', why: 'Se resuelve tomando logaritmos.' };
      if (A === 'inf' && B === 'cero') return { ind: '∞ elevado a 0', why: 'Se resuelve tomando logaritmos.' };
      if (A === 'minf') {
        if (B === 'minf') return { res: '0', why: 'Cuando está definida, su valor absoluto se acerca a cero.' };
        return { res: '\\text{no definido en general}', why: 'Con base negativa la potencia solo existe para algunos exponentes. Si el exponente es un entero fijo $m$ positivo, el resultado es $+\\infty$ si $m$ es par y $-\\infty$ si es impar.' };
      }
      if (A === 'uno') return { res: '1', why: 'Una base que tiende a uno, elevada a un exponente que no crece, tiende a uno.' };
      if (A === 'inf') {
        if (B === 'inf' || B === 'uno') return { res: '+' + INF, why: 'Una base muy grande con exponente positivo crece sin límite.' };
        if (B === 'minf') return { res: '0', why: 'Es la inversa de una potencia que crece sin límite.' };
        return { res: '+' + INF + "\\ \\text{si } k'\\gt 0;\\quad 0\\ \\text{si } k'\\lt 0", why: 'El signo del exponente decide.' };
      }
      if (A === 'cero') {
        if (B === 'inf') return { res: '0', why: 'Números cada vez más pequeños elevados a exponentes cada vez más grandes.' };
        if (B === 'minf') return { res: '+' + INF, why: 'Con base positiva, $0^{-\\infty}$ es la inversa de $0^{+\\infty}$.' };
        if (B === 'uno') return { res: '0', why: 'La base manda: tiende a cero.' };
        return { res: "0\\ \\text{si } k'\\gt 0;\\quad +" + INF + "\\ \\text{si } k'\\lt 0", why: 'Se supone la base positiva.' };
      }
      /* A = k */
      if (B === 'cero') return { res: '1', why: 'Cualquier base distinta de cero elevada a un exponente que tiende a cero tiende a uno.' };
      if (B === 'uno') return { res: 'k', why: 'Elevar a un exponente que tiende a uno no cambia el valor.' };
      if (B === 'inf') return { res: '+' + INF + '\\ \\text{si } k\\gt 1;\\quad 0\\ \\text{si } -1\\lt k\\lt 1', why: 'Si $k\\le -1$, no existe porque el signo alterna.' };
      if (B === 'minf') return { res: '0\\ \\text{si } k\\gt 1;\\quad +' + INF + '\\ \\text{si } 0\\lt k\\lt 1', why: 'Es la inversa de $k^{+\\infty}$.' };
      return { res: "k^{k'}", why: 'Potencia de números, con base positiva.' };
    }
  };

  var ESTRATEGIA = {
    '∞ − ∞': 'se restan las fracciones o se multiplica y divide por el conjugado.',
    '0 · ∞': 'se escribe como un cociente y se simplifica: queda una indeterminación $\\dfrac{0}{0}$ o $\\dfrac{\\infty}{\\infty}$.',
    '∞ / ∞': 'se divide numerador y denominador entre la mayor potencia de $n$ del denominador, o se comparan los órdenes de crecimiento.',
    '0 / 0': 'se factoriza y se simplifica.',
    '1 elevado a ∞': 'se transforma para que aparezca el número $e$: $\\lim a_{n}^{\\,b_{n}}=e^{\\lim b_{n}(a_{n}-1)}$.',
    '0 elevado a 0': 'se toman logaritmos.',
    '∞ elevado a 0': 'se toman logaritmos.'
  };

  LI.clasifind = function (root) {
    var out = shell(root, 'Applet · ¿Es una indeterminación?', [
      'Escribe una sucesión con <code>n</code>. El applet calcula el límite de cada parte, dice si aparece una indeterminación, la clasifica y estima el límite.',
      'Prueba el ejemplo del libro <code>n^2/(2*n)+(1-2*n^3)/(n^2+2)</code>, del tipo infinito menos infinito.',
      'Otros: <code>(1/2)^n*(2*n+1)</code> del tipo cero por infinito; <code>2^n/n</code> del tipo infinito partido infinito; <code>((n+1)/n)^n</code> del tipo uno elevado a infinito.',
      'Comprueba la idea esencial: indeterminado significa <b>todavía no determinado</b>, no que el límite no exista.'
    ], rowText('an', 'aₙ', '(1/2)^n*(2*n+1)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var L = limitSeq(f);
      var h = step(key('Sucesión: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'aₙ'], [1, 5, 10, 50, 100, 1000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      var p = partir(src), ind = null;
      if (!p) {
        h += step('No hay dos partes que se sumen, multipliquen, dividan o formen una potencia: basta con sustituir.');
      } else {
        var La = limitSeq(parse(p.a)), Lb = limitSeq(parse(p.b));
        if (!hay(La) || !hay(Lb)) {
          h += step(note('Alguna de las partes no tiene límite (o no se puede estimar): no se puede clasificar mirando cada parte por separado.'));
        } else {
          h += step(key('Sustituimos parte por parte: ') + T(texify(p.a) + '\\to ' + nt(La.v)) + ' y ' +
            T(texify(p.b) + '\\to ' + nt(Lb.v)) + '.');
          ind = isIndet(La.v, Lb.v, p.op);
          h += step(ind ? bad('Es una indeterminación') + ' del tipo ' + chip(ind) + '.'
            : ok('No es una indeterminación') + ': el resultado se deduce directamente de los dos límites.');
        }
      }
      h += step(key('Límite: ') + desc(L));
      if (ind) h += step(key('Cómo resolverla con rigor: ') + ESTRATEGIA[ind]);
      h += step(note('Indeterminado significa <b>todavía no determinado</b>: el límite puede existir, pero hay que operar para hallarlo.'));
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
    var out = shell(root, 'Applet · Indeterminación infinito partido infinito', [
      'Aparece en cocientes de polinomios y, sobre todo, cuando hay <b>radicales</b>. Se resuelve dividiendo numerador y denominador entre la <b>mayor potencia de $n$ del denominador</b>.',
      'Truco imprescindible: el exponente de las $n$ que están bajo una raíz queda dividido entre el índice. Así, $\\sqrt{n^{3}}$ tiene grado $\\tfrac{3}{2}$.',
      'Ejemplos del libro: <code>(2*n-1)/cbrt(n^2-3*n+1)</code> tiende a $+\\infty$; <code>sqrt(n^3+5*n^2)/(n^2+3)</code> tiende a $0$.',
      'Escribe tú el grado de cada parte (puedes usar fracciones como <code>3/2</code>) y el applet lo corrige.'
    ],
      rowText('an', 'expresión con n', 'sqrt(n^3+5*n^2)/(n^2+3)') +
      '<div class="ap-row">' + mini('gp', 'grado del numerador', '3/2') +
      mini('gq', 'grado del denominador', '2') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), sp = nv(root, 'gp'), sq = nv(root, 'gq');
      var f = parse(src), p = partir(src);
      if (!p || p.op !== '/') throw new Error('escribe un cociente, por ejemplo <code>sqrt(n^3+5*n^2)/(n^2+3)</code>.');
      var fn = parse(p.a), fd = parse(p.b);
      var Ln = limitSeq(fn), Ld = limitSeq(fd), L = limitSeq(f);
      var h = step(key('Límite: ') + TD(LIMT('n', '+' + INF, texify(src))));
      if (!(Ln.kind === 'inf' && Ld.kind === 'inf')) {
        h += step(note('Este cociente no es del tipo infinito partido infinito: el numerador tiende a ' + num(Ln.v) + ' y el denominador a ' + num(Ld.v) + '.'));
        h += step(key('Límite: ') + desc(L));
        return h;
      }
      h += step(key('Paso 1. ') + 'Al sustituir se obtiene ' + T('\\dfrac{' + INF + '}{' + INF + '}') + ', que es indeterminado.');
      var gp = grado(fn), gq = grado(fd);
      if (gp === null || gq === null) {
        h += step(key('Paso 2. ') + 'Alguna parte no crece como una potencia de $n$ (hay exponenciales o logaritmos). Se comparan los órdenes de crecimiento: las exponenciales crecen más deprisa que cualquier potencia, y los logaritmos, más despacio.');
        h += destacaLim(L);
      } else {
        var bienP = Math.abs(sp - gp) < 0.01, bienQ = Math.abs(sq - gq) < 0.01;
        h += step(key('Paso 2. ') + 'El numerador tiene grado ' + T(gtex(gp)) + ' y el denominador ' + T(gtex(gq)) + '. ' +
          (bienP && bienQ ? ok('Tus dos grados son correctos.')
            : bad('Revisa ' + (bienP ? 'el grado del denominador' : bienQ ? 'el grado del numerador' : 'los dos grados') + (/sqrt|cbrt/.test(src)
              ? ': recuerda dividir el exponente entre el índice de la raíz.'
              : ': el grado es el mayor exponente de n.'))));
        var pot = 'n^{' + gtex(gq) + '}';
        h += step(key('Paso 3. ') + 'Dividimos numerador y denominador entre ' + T(pot) + ' y pasamos al límite:' +
          TD('\\dfrac{\\left(' + texify(p.a) + '\\right):' + pot + '}{\\left(' + texify(p.b) + '\\right):' + pot + '}'));
        h += step(key('Conclusión: ') + (gp > gq
          ? 'gana el numerador, luego el límite es infinito: ' + desc(L)
          : gp === gq
            ? 'empatan, luego el límite es el cociente de los coeficientes principales: ' + desc(L)
            : 'gana el denominador, luego el límite es ' + chip(T('0')) + '.'));
      }
      if (gp !== null && gq !== null && hay(L)) h += destaca(T(lt(L)), 'valor del límite');
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(note('Con radicales conviene escribir el grado como fracción: $\\sqrt{n^{3}}=n^{3/2}$ y $\\sqrt[3]{n^{2}}=n^{2/3}$. Todo el apartado se reduce a comparar dos fracciones.'));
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
    var out = shell(root, 'Applet · Indeterminación infinito menos infinito', [
      'Aparece en dos situaciones. Con <b>diferencia de cocientes</b> se hace la resta de fracciones. Con <b>diferencia de radicales</b> se multiplica y divide por el <b>conjugado</b>.',
      'Escribe la expresión con <code>n</code>. Ejemplos: <code>2*n^2/(2*n+1)-n^3/(n^2+1)</code>; <code>sqrt(n^2+4)-sqrt(n^2-3)</code>; <code>2*n-sqrt(n^2-1)</code>.',
      'Resultados del libro: el primero tiende a $-\\tfrac{1}{2}$ y el segundo tiende a $0$.',
      'Aviso importante: la indeterminación solo aparece si las dos expresiones tienden a infinito y, al restarlas, compiten entre sí.'
    ],
      rowText('an', 'expresión con n', 'sqrt(n^2+4)-sqrt(n^2-3)') +
      '<div class="ap-row">' + sel('m', 'método', [['conj', 'multiplicar por el conjugado'], ['frac', 'restar fracciones']], 'conj') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), m = val(root, 'm'), f = parse(src);
      var L = limitSeq(f);
      var h = step(key('Límite: ') + TD(LIMT('n', '+' + INF, texify(src))));
      var p = partir(src);
      if (!p || (p.op !== '-' && p.op !== '+')) throw new Error('escribe una resta de dos expresiones, por ejemplo <code>sqrt(n^2+4)-sqrt(n^2-3)</code>.');
      var La = limitSeq(parse(p.a)), Lb = limitSeq(parse(p.b));
      if (!(La.kind === 'inf' && Lb.kind === 'inf' && La.v === (p.op === '-' ? Lb.v : -Lb.v))) {
        h += step(ok('Aquí no hay indeterminación ∞ − ∞') + ': la primera parte tiende a ' + desc(La) + ' y la segunda a ' + desc(Lb) + '.');
        h += destacaLim(L);
        return h;
      }
      h += step(key('Paso 1. ') + 'Al sustituir se obtiene ' + T(INF + '-' + INF) + ', indeterminado.');
      var ta = termino(p.a), tb = termino(p.b), conj = m === 'conj';
      var polinomio = ta.rac && tb.rac && recorta(ta.rac.d.slice().reverse()).length === 1 && recorta(tb.rac.d.slice().reverse()).length === 1;
      if (polinomio) {
        h += step(key('Paso 2. ') + 'Es un polinomio: manda el término de mayor grado.' +
          TD(texify(src) + '=' + racTex(p.op === '-' ? RACIONAL.sub(ta.rac, tb.rac) : RACIONAL.add(ta.rac, tb.rac), 'n')));
        h += destacaLim(L);
        return h;
      }
      if (conj && !ta.root && !tb.root) { h += warnStep('Aquí no hay raíces, así que no hace falta el conjugado: restamos las fracciones.'); conj = false; }
      if (!conj && (ta.root || tb.root)) { h += warnStep('Con raíces no basta restar fracciones: usamos el conjugado.'); conj = true; }
      if (conj) {
        if (!ta.sq || !tb.sq) {
          h += step(note('Para hacer el conjugado paso a paso, usa raíces cuadradas de polinomios, por ejemplo <code>sqrt(n^2+n)-n</code>.'));
        } else {
          var N = RACIONAL.sub(ta.sq, tb.sq);
          var b = texify(p.b), bp = b.charAt(0) === '-' ? '\\left(' + b + '\\right)' : b;
          var den = texify(p.a) + (p.op === '-' ? '+' : '-') + bp;
          h += step(key('Paso 2. ') + 'Multiplicamos y dividimos por el conjugado, es decir, cambiando el signo que une los dos términos. Arriba queda una diferencia de cuadrados y desaparecen las raíces:' +
            TD('\\dfrac{\\left(' + texify(p.a) + '\\right)^{2}-\\left(' + b + '\\right)^{2}}{' + den + '}=\\dfrac{' + racTex(N, 'n') + '}{' + den + '}'));
          var fa = parse(p.a), fb = parse(p.b), signo = p.op === '-' ? 1 : -1;
          var gD = grado(function (x) { return fa(x) + signo * fb(x); }), gN = gradoR(N);
          var cero = recorta(N.n.slice().reverse()).every(function (v) { return Math.abs(v) < 1e-12; });
          h += step(key('Paso 3. ') + (cero ? 'El numerador es cero.'
            : gD === null ? 'Comparamos numerador y denominador.'
            : 'El numerador tiene grado ' + T(gtex(gN)) + ' y el denominador grado ' + T(gtex(gD)) + ': ' +
              (gN < gD ? 'gana el denominador.' : gN > gD ? 'gana el numerador.' : 'empatan y manda el cociente de los coeficientes principales.')));
        }
      } else {
        if (!ta.rac || !tb.rac) {
          h += step(note('Para restar fracciones paso a paso, las dos partes deben ser cocientes de polinomios.'));
        } else {
          var R = p.op === '-' ? RACIONAL.sub(ta.rac, tb.rac) : RACIONAL.add(ta.rac, tb.rac);
          var lhs = texify(p.a) + p.op + texify(p.b);
          h += step(key('Paso 2. ') + 'Hacemos la operación con denominador común y reducimos términos:' +
            TD(lhs + '=' + racTex(R, 'n')));
          var gn = recorta(R.n.slice().reverse()).length - 1, gd = recorta(R.d.slice().reverse()).length - 1;
          h += step(key('Paso 3. ') + 'Ahora es un cociente: numerador de grado ' + key(String(gn)) + ' y denominador de grado ' + key(String(gd)) + ', ' +
            (gn < gd ? 'así que el límite es cero.' : gn > gd ? 'así que el límite es infinito.' : 'así que el límite es el cociente de los coeficientes principales.'));
        }
      }
      h += destacaLim(L);
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      h += warnStep('Ojo con la aritmética del ordenador: en estas restas se pierden cifras significativas, y para $n$ muy grande la tabla puede dar valores extraños. Es un ejemplo real de por qué el cálculo simbólico es más fiable que el numérico.');
      return h;
    });
  };

  LI.indcero = function (root) {
    var out = shell(root, 'Applet · Indeterminación cero partido cero', [
      'Aparece en cocientes de polinomios $\\dfrac{P(x)}{Q(x)}$ en un punto $c$ donde $P(c)=0$ y $Q(c)=0$. Se resuelve <b>factorizando y simplificando</b>.',
      'La clave es un resultado del tema de polinomios: si $P(c)=0$, entonces $P(x)$ es divisible entre $x-c$.',
      'Escribe los coeficientes de cada polinomio y el punto. Ejemplo del libro: $\\dfrac{x^{2}-1}{x^{3}-1}$ en $x=1$, cuyo límite es $\\tfrac{2}{3}$.',
      'Prueba también <code>1,-2,-3</code> entre <code>1,3,2</code> en $x=-1$, o <code>1,-2,1</code> entre <code>1,-3,3,-1</code>, donde el factor se repite.'
    ],
      rowText('P', 'numerador', '1,0,-1') + rowText('Q', 'denominador', '1,0,0,-1') +
      '<div class="ap-row">' + mini('c', 'punto c', 1, 0.5) + '</div>');

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q')), c = nv(root, 'c');
      if (Q.length === 1 && Q[0] === 0) throw new Error('el denominador no puede ser el polinomio cero.');
      var fx = function (a, b) { return b.length === 1 && b[0] === 1 ? polTex(a) : '\\dfrac{' + polTex(a) + '}{' + polTex(b) + '}'; };
      var fac = c === 0 ? 'x' : 'x' + (c > 0 ? '-' : '+') + nt(Math.abs(c));
      var facP = c === 0 ? 'x' : '\\left(' + fac + '\\right)';
      var pc = polEval(P, c), qc = polEval(Q, c);
      var h = step(key('Límite: ') + TD(LIMT('x', nt(c), fx(P, Q))));
      h += step(key('Paso 1. ') + 'Sustituimos: ' + T('\\dfrac{P(' + nt(c) + ')}{Q(' + nt(c) + ')}=\\dfrac{' +
        (anula(P, c) ? '0' : nt(pc, 6)) + '}{' + (anula(Q, c) ? '0' : nt(qc, 6)) + '}'));
      if (!anula(Q, c)) {
        var pn = anula(P, c) ? 0 : pc;
        h += step(ok('No hay indeterminación') + ': el límite es directamente ' + chip(T(fracTex(pn, qc))) + ' ' + note('valor aproximado ' + num(pn / qc, 6)) + '.');
        return h;
      }
      var p = P, q = Q, paso = 2, veces = 0;
      if (anula(P, c)) {
        h += step(bad('Es la indeterminación cero partido cero') + '. Los dos polinomios se anulan en ' + T('x=' + nt(c)) +
          ', luego los dos son divisibles entre ' + T(fac) + '.');
        while (anula(p, c) && anula(q, c) && p.length > 1 && q.length > 1 && veces < 10) {
          var dp = polDiv(p, [1, -c]).q, dq = polDiv(q, [1, -c]).q;
          var por = function (a) {
            return a.length === 1 ? (a[0] === 1 ? facP : a[0] === -1 ? '-' + facP : nt(a[0]) + facP) : facP + '\\left(' + polTex(a) + '\\right)';
          };
          h += step(key('Paso ' + (paso++) + '. ') + (veces ? 'Sigue saliendo cero partido cero: dividimos otra vez. ' : 'Dividimos los dos entre el factor común, con la regla de Ruffini: ') +
            TD(fx(p, q) + '=\\dfrac{' + por(dp) + '}{' + por(dq) + '}=' + fx(dp, dq)));
          p = dp; q = dq; veces++;
        }
      } else {
        h += step(key('Caso distinto: ') + 'el numerador no se anula y el denominador sí: no es una indeterminación, es un límite infinito.');
      }
      if (p.length === 1 && p[0] === 0) {
        h += destaca(T('0'), 'valor del límite');
      } else if (!anula(q, c)) {
        var a2 = anula(p, c) ? 0 : polEval(p, c), b2 = polEval(q, c);
        var sust = '\\dfrac{' + nt(a2, 6) + '}{' + nt(b2, 6) + '}', fin = fracTex(a2, b2);
        h += step(key('Paso ' + (paso++) + '. ') + 'Sustituimos en la expresión simplificada: ' +
          T(LIMT('x', nt(c), fx(p, q)) + (q.length === 1 && q[0] === 1 ? '' : '=' + sust) + (sust === fin ? '' : '=' + fin)) + ' ' +
          note('valor aproximado ' + num(a2 / b2, 6)));
        h += destaca(T(fin), 'valor del límite');
      } else {
        var g = function (x) { return polEval(p, x) / polEval(q, x); };
        var izq = g(c - 1e-5) > 0 ? '+' : '-', der = g(c + 1e-5) > 0 ? '+' : '-';
        h += step(key('Estudiamos los laterales: ') + T(LIMT('x', nt(c) + '^{-}', fx(p, q)) + '=' + izq + INF) + ' y ' +
          T(LIMT('x', nt(c) + '^{+}', fx(p, q)) + '=' + der + INF) + '.');
        h += izq === der
          ? destaca(T(izq + INF), 'valor del límite; en x = ' + num(c) + ' hay una asíntota vertical')
          : step(key('Resultado: ') + bad('no existe el límite') + ', porque los laterales son distintos' + ' ' + note('en x = ' + num(c) + ' hay una asíntota vertical'));
      }
      var f = function (x) { var d = polEval(Q, x); return d === 0 ? NaN : polEval(P, x) / d; };
      h += tbl(['x', 'valor'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 4), T(vt(f(x), 8))], mark: Math.abs(x - c) < 0.002 };
      }));
      h += step(note('Fundamental: la función <b>no existe</b> en ' + T('x=' + nt(c)) + ', pero el límite habla de los alrededores del punto, nunca del punto mismo. Por eso se puede simplificar el factor común.'));
      return h;
    });
  };

  LI.indceroinf = function (root) {
    var out = shell(root, 'Applet · Indeterminación cero por infinito', [
      'Suele darse en productos $f(x)\\cdot g(x)$ donde uno tiende a cero y el otro a infinito. Se resuelve <b>operando y simplificando</b> hasta convertirla en otra indeterminación conocida.',
      'Escribe el producto con <code>x</code> o con <code>n</code>. Ejemplo del libro: <code>(x^2+6*x+9)*(1/(3*x+9))</code> cuando $x$ tiende a $-3$.',
      'Otro caso frecuente: <code>(1/2)^n*(2*n+1)</code> cuando $n$ tiende a infinito, que vale $0$.',
      'La estrategia es siempre la misma: escribirlo como cociente y ver quién gana, el que tira hacia cero o el que tira hacia infinito.'
    ],
      rowText('an', 'expresión', '(x^2+6*x+9)*(1/(3*x+9))') +
      '<div class="ap-row">' + sel('modo', 'tiende a', [['pt', 'un punto'], ['inf', 'infinito']], 'pt') +
      mini('c', 'punto c', -3, 0.5) + '</div>');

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
      var h = step(key('Límite: ') + TD(LIMT(v, to, texify(src))));
      var tablaV = modo === 'inf' ? [10, 100, 1000, 10000] : [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1];
      var tabla = tbl([v, 'valor'], tablaV.map(function (x) {
        return { cells: [num(x, 4), T(vt(f(x), 8))], mark: modo === 'inf' ? x === 10000 : Math.abs(x - c) < 0.002 };
      }));
      var p = partir(src);
      if (!p || p.op !== '*') {
        h += step(note('Para estudiar la forma cero por infinito, escribe la expresión como producto de dos factores, por ejemplo <code>(x^2+6*x+9)*(1/(3*x+9))</code>.'));
        return h + tabla + step(key('Límite estimado: ') + desc(L));
      }
      var A = parse(p.a), B = parse(p.b), tA = tipo(A), tB = tipo(B);
      var dice = function (t) { return t === '∞' ? 'infinito' : t === '0' ? 'cero' : t === 'num' ? 'un número distinto de cero' : 'algo que no se puede decidir'; };
      h += step(key('Paso 1. ') + 'Factor por factor: ' + T(texify(p.a)) + ' tiende a ' + dice(tA) + ' y ' + T(texify(p.b)) + ' a ' + dice(tB) + '.');
      if (!((tA === '0' && tB === '∞') || (tA === '∞' && tB === '0'))) {
        h += step(ok('No es del tipo cero por infinito') + ', así que no hay que transformar nada.');
        return h + destacaLim(L) + tabla;
      }
      h += step(bad('Es la indeterminación') + ' ' + T('0\\cdot' + INF) + '.');
      var ra = A.rac, rb = B.rac;
      if (ra && rb) {
        var N = recorta(aProd(ra.P.slice().reverse(), rb.P.slice().reverse()).reverse());
        var D = recorta(aProd(ra.Q.slice().reverse(), rb.Q.slice().reverse()).reverse());
        var fx = function (a, b) { return b.length === 1 && b[0] === 1 ? polTex(a, v) : '\\dfrac{' + polTex(a, v) + '}{' + polTex(b, v) + '}'; };
        h += step(key('Paso 2. ') + 'Operamos: convertimos el producto en un solo cociente' + TD(texify(src) + '=' + fx(N, D)));
        if (modo === 'pt') {
          var k = 0;
          while (anula(N, c) && anula(D, c) && N.length > 1 && D.length > 1 && k < 8) {
            N = polDiv(N, [1, -c]).q; D = polDiv(D, [1, -c]).q; k++;
          }
          var fac = c === 0 ? v : v + (c > 0 ? '-' : '+') + nt(Math.abs(c));
          if (k) h += step(key('Paso 3. ') + 'Queda cero partido cero: simplificamos el factor ' + T(fac) + (k > 1 ? ' ' + k + ' veces' : '') + ':' + TD(fx(N, D)));
        } else {
          h += step(key('Paso 3. ') + 'Comparamos grados: numerador de grado ' + key(String(polDeg(N))) + ' y denominador de grado ' + key(String(polDeg(D))) + '.');
        }
      } else {
        var cero = tA === '0' ? p.a : p.b, grande = tA === '0' ? p.b : p.a;
        var t0 = String(cero).replace(/\s/g, ''), den;
        while (envuelta(t0)) t0 = t0.slice(1, -1);
        var pot = /^\(1\/(\d+(?:\.\d+)?)\)\^([nx])$/.exec(t0), inv = /^1\/(.+)$/.exec(t0);
        if (pot) den = texify(pot[1] + '^' + pot[2]);
        else if (inv && (envuelta(inv[1]) || /^[nx](\^\d+)?$|^\d+$/.test(inv[1]))) den = texify(envuelta(inv[1]) ? inv[1].slice(1, -1) : inv[1]);
        else den = '\\dfrac{1}{' + texify(cero) + '}';
        h += step(key('Paso 2. ') + 'Lo escribimos como cociente, pasando el factor que tiende a cero al denominador. Queda del tipo ' + T('\\dfrac{' + INF + '}{' + INF + '}') + ':' +
          TD(texify(src) + '=\\dfrac{' + texify(grande) + '}{' + den + '}'));
        h += step(key('Paso 3. ') + 'Comparamos los órdenes de crecimiento: las exponenciales crecen más deprisa que las potencias, y las potencias más que los logaritmos.');
      }
      h += tabla;
      h += L.kind === 'osc' && modo === 'pt' ? step(key('Resultado: ') + bad('no existe el límite') + ', los laterales no coinciden') : destacaLim(L);
      h += step(note('Una forma útil de verlo: $0\\cdot\\infty$ siempre se puede reescribir como $\\dfrac{0}{0}$ o como $\\dfrac{\\infty}{\\infty}$, pasando uno de los factores al denominador.'));
      return h;
    });
  };

  LI.numeroe = function (root) {
    var out = shell(root, 'Applet · El número e', [
      'El número $e$ se define precisamente como un límite del tipo uno elevado a infinito:',
      'Definición: $e=\\lim_{n \\to \\infty}\\left(1+\\dfrac{1}{n}\\right)^{n}\\approx 2{,}718282$.',
      'Observa la tabla: la base se acerca a uno y el exponente crece, y el resultado no es uno ni infinito, sino un número irracional muy concreto.',
      'Comprueba también que $\\lim_{n \\to \\infty}\\left(1-\\dfrac{1}{n}\\right)^{n}=e^{-1}$, y que cambiar el $1$ del numerador por una $k$ da $e^{k}$.'
    ],
      '<div class="ap-row">' + mini('k', 'numerador k', 1, 0.5) + sel('s', 'signo', [['1', '+'], ['-1', '−']], '1') + '</div>');

    live(root, out, function () {
      var k = nv(root, 'k'), s = parseInt(val(root, 's'), 10), a = s * k;
      var f = function (n) { return Math.pow(1 + a / n, n); };
      var rows = [1, 2, 10, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(nt(1 + a / n, 8)), T(vt(f(n), 8))], mark: n === 1000000 };
      });
      var signo = a < 0 ? '-' : '+';
      var h = step(key('Sucesión: ') + TD('a_{n}=\\left(1' + signo + '\\dfrac{' + nt(Math.abs(k)) + '}{n}\\right)^{n}'));
      h += tbl(['n', 'base', 'aₙ'], rows);
      h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (a === 0 ? '1' : a === 1 ? 'e' : 'e^{' + gtex(a) + '}')), 'valor aproximado ' + num(Math.exp(a), 8));
      var aprox = f(1e6), cerca = Math.abs(aprox - Math.exp(a)) < 1e-3 * Math.max(1, Math.exp(a));
      h += step('Estimación numérica con ' + T('n=10^{6}') + ': ' + chip(num(aprox, 8)) + ' ' +
        (cerca ? ok('coherente') : note('la convergencia es más lenta para este valor de k')));
      h += a === 0
        ? step('Aquí la base vale exactamente uno, así que la sucesión vale siempre ' + T('1') + ': no hay indeterminación.')
        : step(key('Por qué no vale uno: ') + 'la base ' + key('no es') + ' uno, solo se acerca. Y el exponente crece tan deprisa que compensa esa pequeña diferencia. De ese equilibrio nace ' + T('e') + '.');
      h += step(note('La sucesión $\\left(1+\\dfrac{1}{n}\\right)^{n}$ es creciente y acotada, y por eso tiene límite. Su valor, $e=2{,}718281828\\ldots$, es irracional y además trascendente.'));
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));
      h += seqSVG(terms, Math.exp(a));
      return h;
    });
  };

  LI.ind1inf = function (root) {
    var out = shell(root, 'Applet · Indeterminación uno elevado a infinito', [
      'Se reconoce porque la <b>base tiende a uno</b> y el <b>exponente tiende a infinito</b>. Se resuelve transformando la expresión hasta que aparezca la definición del número $e$.',
      'Fórmula rápida, muy útil en los exámenes: $\\lim f(x)^{g(x)}=e^{\\lim g(x)\\left[f(x)-1\\right]}$ cuando la base tiende a uno.',
      'Escribe la base y el exponente por separado. Ejemplo del libro: base <code>(2*x+3)/(2*x)</code> y exponente <code>3*x-2</code>, cuyo resultado es $e^{9/2}$.',
      'Otro clásico: base <code>(x+3)/(x+1)</code> y exponente <code>x-2</code>, que da $e^{2}$.'
    ],
      rowText('b', 'base f(x)', '(2*x+3)/(2*x)') + rowText('e', 'exponente g(x)', '3*x-2'));

    live(root, out, function () {
      var sb = val(root, 'b'), se = val(root, 'e');
      var fb = parse(sb), fe = parse(se);
      var Lb = limitInf(fb, 1), Le = limitInf(fe, 1);
      var direct = function (x) { return Math.pow(fb(x), fe(x)); };
      var h = step(key('Límite: ') + TD(LIMT('x', '+' + INF, '\\left(' + texify(sb) + '\\right)^{' + texify(se) + '}')));
      h += step(key('Paso 1. ') + 'La base tiende a ' + T(lt(Lb)) + ' y el exponente tiende a ' + T(lt(Le)) + '.');
      var base1 = Lb.kind === 'fin' && Math.abs(Lb.v - 1) < 1e-6;
      if (!base1 || Le.kind !== 'inf') {
        h += step(note('No es del tipo uno elevado a infinito' + (base1 ? ': el exponente no tiende a infinito, y uno elevado a un número es uno.' : ', porque la base no tiende a uno.')));
        h += destacaLim(limitInf(direct, 1));
        return h;
      }
      h += step(bad('Es la indeterminación uno elevado a infinito') + '.');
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
      h += step(key('Paso 2. ') + 'Aplicamos la fórmula: el límite es ' + T('e^{L}') + ', con ' +
        TD('L=' + LIMT('x', '+' + INF, '\\left(' + texify(se) + '\\right)\\left(' + tb + '-1\\right)') +
          (X ? '=' + LIMT('x', '+' + INF, racTex(X, 'x')) : '') + '=' + lt(E)));
      h += tbl(['x', 'base', 'g(x)·[f(x)−1]'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(fb(x), 8)), T(vt(expo(x), 8))], mark: x === 100000 };
      }));
      var res = E.kind === 'inf' ? (E.v > 0 ? '+' + INF : '0') : E.kind === 'fin' ? (E.v === 0 ? '1' : E.v === 1 ? 'e' : 'e^{' + gtex(E.v) + '}') : null;
      if (res === null) {
        h += step(key('Paso 3. ') + 'No se puede estimar el exponente numéricamente.');
        return h;
      }
      h += step(key('Paso 3. ') + 'Como el exponente tiende a ' + T(lt(E)) + ', el límite es ' +
        chip(T(res)) + (E.kind === 'fin' ? ' ' + note('valor aproximado ' + num(Math.exp(E.v), 6)) : ''));
      h += destaca(T(res), 'valor del límite');
      var d5 = direct(1e5), bien = E.kind === 'fin' && Math.abs(d5 - Math.exp(E.v)) < 1e-2 * Math.max(1, Math.exp(E.v));
      if (bien) h += step(key('Comprobación directa con ') + T('x=10^{5}') + ': ' + chip(num(d5, 6)) + ' ' + ok('coincide'));
      h += step(note('El método largo consiste en escribir la base como $1+\\dfrac{1}{\\text{algo}}$ y forzar que el exponente sea igual a ese algo. Multiplicar y dividir por lo mismo: no cambias nada, pero lo cambias todo.'));
      return h;
    });
  };

  /* =================================================================
     9. DIAGNÓSTICO Y ARRANQUE
     ================================================================= */

  LI.diagnostico = function (root) {
    var out = shell(root, 'Applet · Diagnóstico del módulo', [
      'Applet de servicio: comprueba KaTeX, el símbolo de infinito, la flecha de límite, el analizador de expresiones y las dos figuras.',
      'Si todas las líneas salen en verde, el tema está listo para el aula.'
    ], rowText('f', 'función de prueba', '(x^2-1)/(x^3-1)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var h = step('KaTeX: ' + (window.katex ? ok('cargado') : bad('no cargado')) + ' · autorenderizado: ' +
        (window.renderMathInElement ? ok('disponible') : bad('no disponible')));
      h += step('Módulo de ampliación: ' + (window.LIMX ? ok('cargado') : note('no cargado en esta página')));
      h += step('Símbolos del tema: ' + T(LIMT('x', '+' + INF, 'f(x)') + '=L') + ' · ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=-' + INF) + ' · ' +
        T(LIMT('x', '2^{-}', 'f(x)') + '\\neq' + LIMT('x', '2^{+}', 'f(x)')) + ' ' + ok('correcto'));
      h += step('Texto plano, sin llaves: ' + chip(num(2 / 3, 4)) + chip(num(-1.5, 2)) + chip(num(Infinity)) +
        chip(num(-Infinity)) + ' ' + ok('correcto'));
      h += step('Analizador: ' + T('f(x)=' + texify(src)) + ' · ' + T('f(2)=' + nt(f(2), 6)) + ' · ' +
        T(LIMT('x', '1', 'f(x)') + '\\approx ' + nt(limitAt(f, 1, '+').v, 6)) + ' ' + ok('correcto'));
      h += step('Polinomios: ' + T('P(x)=' + polTex([1, 0, -1])) + ' entre ' + T('Q(x)=' + polTex([1, 0, 0, -1])) +
        ' · cociente ' + T(polTex(polDiv([1, 0, -1], [1, -1]).q)) + ' entre ' +
        T(polTex(polDiv([1, 0, 0, -1], [1, -1]).q)));
      h += step('Gráfica con asíntotas:');
      h += plotSVG({
        x0: -4, x1: 4, y0: -6, y1: 6,
        vasym: [1], hasym: [0],
        curves: [{ f: function (x) { return 1 / (x - 1); } }],
        points: [{ x: 0, y: -1, lbl: 'f(0) = −1' }]
      });
      h += step('Diagrama de sucesión:');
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
          node.innerHTML = errBox('el applet \u00ab' + k + '\u00bb no ha podido iniciarse: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = errBox('no existe ning\u00fan applet con la clave \u00ab' + k + '\u00bb en este m\u00f3dulo.');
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
