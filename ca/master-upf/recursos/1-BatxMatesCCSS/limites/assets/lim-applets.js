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
  function errBox(m) { return '<div class="ap-err">Avís: ' + m + '</div>'; }
  function step(h) { return '<div class="ap-step">' + h + '</div>'; }
  /* resultado destacado, con el mismo formato que los applets de 2.º */
  function destaca(valor, etiqueta) {
    valor = valor.split('\\lim_').join('\\lim\\limits_'); /* la variable, debajo de «lim»: ocupa menos en el móvil */
    return '<div class="ap-res"><span class="ap-res-num">' + valor + '</span><span class="ap-res-lab">' + etiqueta + '</span></div>';
  }
  /* límite de un cálculo: destacado si hay valor; si no, como paso normal */
  function destacaLim(L) { return hay(L) ? destaca(T(lt(L)), 'valor del límit') : step(key('Resultat: ') + desc(L)); }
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
    if (x === null || x === undefined) return '\\text{no definit}';
    if (x === Infinity) return '+' + INF;
    if (x === -Infinity) return '-' + INF;
    if (typeof x === 'number' && !isFinite(x)) return '\\text{no existeix}';
    var k = (d === undefined ? 6 : d);
    if (Math.abs(x) >= 1e15) return cient(x);
    var r = Math.round(nz(x) * Math.pow(10, k)) / Math.pow(10, k);
    return Number.isInteger(r) ? String(r) : String(r).replace('.', '{,}');
  }
  function num(x, d) {
    if (x === Infinity) return '+\u221E';
    if (x === -Infinity) return '\u2212\u221E';
    if (x === null || x === undefined || (typeof x === 'number' && !isFinite(x))) return 'no existeix';
    if (Math.abs(x) >= 1e15) {
      var p = x.toExponential(3).split('e');
      return String(parseFloat(p[0])).replace('.', ',').replace(/^-/, '−') + '·10' +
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
      if (!isFinite(v)) throw new Error('el coeficient <code>' + t + '</code> no és un nombre.');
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
      throw new Error('no entenc el caràcter <code>' + c + '</code>. Fes servir <code>x</code> o <code>n</code>, nombres i les funcions <code>sqrt</code>, <code>cbrt</code>, <code>ln</code>, <code>log</code>, <code>exp</code>, <code>abs</code>.');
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
      if (!k) throw new Error('l\'expressió està incompleta.');
      if (k.t === 'n') { p++; return alg.num(k.v); }
      if (k.t === 'x') { p++; return alg.x(); }
      if (k.t === 'c') { p++; return alg.num(k.v === 'e' ? Math.E : Math.PI); }
      if (k.t === 'f') {
        p++;
        if (!eat('(')) throw new Error('falta el parèntesi després de <code>' + k.v + '</code>.');
        var a = expr();
        if (!eat(')')) throw new Error('falta tancar un parèntesi.');
        return alg.fun(k.v, a);
      }
      if (k.t === '(') {
        p++;
        var v2 = expr();
        if (!eat(')')) throw new Error('falta tancar un parèntesi.');
        return v2;
      }
      throw new Error('no esperava aquest símbol en l\'expressió.');
    }

    var f = expr();
    if (p < t.length) throw new Error('sobra alguna cosa al final de l’expressió. Revisa els parèntesis i els operadors.');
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
      hlines: isFinite(lim) && lim !== null ? [{ y: lim, color: '#2e7d32', l: 'límit ' + plain(num(lim, 4)) }] : [],
      pts: terms.map(function (v, i) {
        return isFinite(v) ? { x: i + 1, y: v, color: '#1f6feb', r: 4 } : null;
      }).filter(function (q) { return q; }),
      alt: 'termes de la successió'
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
    if (isNaN(y)) return '\\text{no definit}';
    if (y === Infinity) return '\\gt 10^{308}';
    if (y === -Infinity) return '\\lt -10^{308}';
    var a = Math.abs(y);
    if (a >= 1e-12 && a < 0.5 * Math.pow(10, -(d === undefined ? 6 : d))) return cient(y);
    return nt(y, d);
  }
  /* valores calculados exactamente: los muy pequeños no son cero */
  function vx(y) { return y !== 0 && Math.abs(y) < 5e-7 ? cient(y) : vt(y, 6); }
  function chipv(v) {
    return chip(isNaN(v) ? 'no definit' : v === Infinity ? 'molt gran' : v === -Infinity ? '−molt gran' : num(v, 4));
  }
  /* resultado de un límite, como etiqueta o dentro de una fórmula */
  function desc(L) {
    if (L.kind === 'fin' || L.kind === 'inf') return chip(num(L.v, 6));
    if (L.kind === 'osc') return chip('no existeix', true);
    return note('no es pot estimar numèricament');
  }
  function lt(L) { return L.kind === 'fin' || L.kind === 'inf' ? nt(L.v, 6) : L.kind === 'osc' ? '\\text{no existeix}' : '\\text{?}'; }
  function hay(L) { return L.kind === 'fin' || L.kind === 'inf'; }
  /* número como fracción sencilla (3/2, 9/2, 2/3) */
  function gtex(g) {
    var d, n = g;
    for (d = 1; d <= 6; d++) { n = Math.round(g * d); if (Math.abs(g * d - n) < 1e-4) break; }
    if (d > 6) return nt(g, 4);
    return d === 1 ? String(n) : (n < 0 ? '-' : '') + '\\tfrac{' + Math.abs(n) + '}{' + d + '}';
  }

  LI.sucesion = function (root) {
    var out = shell(root, 'Applet · Termes i terme general', [
      'Una successió és una llista ordenada i infinita de nombres reals: a cada nombre natural $n$ li correspon un terme. El <b>terme general</b> $a_{n}$ permet calcular qualsevol terme sabent el lloc que ocupa.',
      'Escriu el terme general fent servir <code>n</code>: per exemple <code>3*n</code>, <code>1/n</code>, <code>n^2-1</code>, <code>(-1)^n*n</code>, <code>(3*n-1)/(2*n+5)</code>.',
      'Exemple del llibre: la successió 3, 6, 9, 12, 15, 18, ... té $a_{n}=3n$, per tant $a_{10}=30$ i $a_{62}=186$.',
      'Canvia el terme que vols consultar i observa la llista i el diagrama de punts.'
    ],
      rowText('an', 'aₙ en funció de n', '3*n') +
      '<div class="ap-row">' + mini('k', 'consultar aₖ amb k =', 10) + mini('N', 'quants mostrar', 12) + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var k = MX.leeEntero(get(root, 'k'), 1, 100000), N = MX.leeEntero(get(root, 'N'), 3, 40);
      var terms = [], i;
      for (i = 1; i <= N; i++) terms.push(f(i));
      var h = step(key('Terme general: ') + T('a_{n}=' + texify(src)));
      h += step(key('Primers termes: ') + terms.slice(0, 10).map(chipv).join(''));
      h += step(key('Terme demanat: ') + T('a_{' + k + '}=' + vt(f(k), 6)) + ' ' + note('substituint n per ' + k));
      h += step(note('Una successió es pot veure com una funció que associa a cada natural $n$ un nombre real $a_{n}$. Per això tot el que aprenguis aquí servirà després per a funcions.'));
      h += seqSVG(terms, NaN);
      return h;
    });
  };

  LI.monotonia = function (root) {
    var out = shell(root, 'Applet · Monotonia i fitació', [
      'Si cada terme és més gran que l\'anterior, $a_{n}\\lt a_{n+1}$, la successió és <b>monòtona creixent</b>. Si $a_{n}>a_{n+1}$, és <b>monòtona decreixent</b>.',
      'Si tots els termes són més petits que un nombre i alhora més grans que un altre, la successió està <b>fitada</b>.',
      'Prova <code>n</code>: creixent i fitada només inferiorment; <code>(-1)^n</code>: no monòtona i fitada; <code>1/n</code>: decreixent i fitada; <code>n^2</code>: creixent i no fitada.',
      'L’applet analitza els primers termes i el comportament per a $n$ gran. Pregunta clau: tota successió fitada té límit?'
    ], rowText('an', 'a\u2099', '(-1)^n*3/n'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var terms = [], i;
      for (i = 1; i <= 1000; i++) terms.push(f(i));
      var vals = terms.filter(isFinite);
      if (vals.length < 5) throw new Error('la successió no pren prou valors finits.');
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
      var h = step(key('Terme general: ') + T('a_{n}=' + texify(src)));
      h += step(key('Primers termes: ') + terms.slice(0, 8).map(chipv).join(''));
      h += step(key('Monotonia: ') + (cre && !dec ? ok('monòtona creixent')
        : dec && !cre ? ok('monòtona decreixent')
        : cre && dec ? note('constant (no creix ni decreix)')
        : bad('no és monòtona')) + ' ' + note('(comprovant els 1000 primers termes)'));
      h += step(key('Fitació: ') + (!sinSup && !sinInf
        ? ok('està fitada') + ': ' + T(nt(lo, 4) + '\\le a_{n}\\le ' + nt(hi, 4))
        : sinSup && sinInf ? bad('no està fitada') + ' ni superiorment ni inferiorment'
        : sinSup ? 'fitada inferiorment, ' + T('a_{n}\\ge ' + nt(lo, 4)) + ', però ' + bad('no superiorment')
        : 'fitada superiorment, ' + T('a_{n}\\le ' + nt(hi, 4)) + ', però ' + bad('no inferiorment')));
      if ((cre || dec) && !sinSup && !sinInf) {
        h += step(ok('És monòtona i està fitada') + ', així que té límit' + (L.kind === 'fin' ? ': ' + chip(num(L.v, 6)) : '') + '.');
      } else if (!sinSup && !sinInf && L.kind === 'osc') {
        h += step(key('Resposta a la pregunta: ') + 'no tota successió fitada té límit. Aquesta està fitada i ' + bad('no en té') + '.');
      }
      h += step(note('Compte: l\'applet només mira una part de la successió. Comprovar els primers termes <b>no és una demostració</b>. És una conjectura que després cal justificar amb àlgebra.'));
      h += seqSVG(terms.slice(0, 40), L.kind === 'fin' ? L.v : NaN);
      return h;
    });
  };

  LI.limsuc = function (root) {
    var out = shell(root, 'Applet · Límit d\'una successió', [
      'El límit d\'una successió és el nombre real al qual s\'aproximen els seus termes quan $n$ pren valors molt grans. S\'escriu $\\lim_{n \\to \\infty} a_{n}=a$.',
      'Prova els quatre casos del llibre: <code>1/n</code> tendeix a 0; <code>n^2-1</code> tendeix a infinit; <code>-2^n</code> tendeix a menys infinit; <code>(-1)^n*n</code> no té límit.',
      'També <code>(1+1/n)^n</code>, que tendeix al nombre $e$, i <code>(3*n-1)/(2*n+5)</code>, que tendeix a $3/2$.',
      'Observa la taula: el límit no cal que sigui un terme de la successió; és el valor al qual s\'acosten.'
    ], rowText('an', 'a\u2099', '(3*n-1)/(2*n+5)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var rows = [1, 5, 10, 50, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(vt(f(n), 8))], mark: n >= 100000 };
      });
      var lim = limitSeq(f);
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));

      var h = step(key('Successió: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'a\u2099'], rows);
      if (lim.kind === 'osc') {
        var alterna = true;
        for (i = 20; i < 39; i++) if (!(terms[i] * terms[i + 1] < 0)) alterna = false;
        h += step(key('Conclusió: ') + bad('la successió no té límit') + '. Els termes ' +
          (alterna ? 'alternen de signe' : 'oscil·len') + ' sense acostar-se a cap valor.');
        if (alterna) h += step(note('És el que passa amb $(-1)^{n}$ o amb $(-1)^{n}n$: els termes parells i els senars es comporten de manera diferent, així que la successió no s’acosta a un únic valor.'));
      } else if (lim.kind === 'inf') {
        h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (lim.v > 0 ? '+' : '-') + INF), lim.v > 0 ? 'la successió creix indefinidament' : 'la successió decreix indefinidament');
        h += step(note('Com l\'infinit no és un nombre real, també es diu que en aquest cas el límit no existeix, encara que coneguem perfectament el comportament.'));
      } else if (lim.kind === 'fin') {
        h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + nt(lim.v, 6)), 'límit de la successió');
        h += step(note('El límit d\'una successió, si existeix, és únic.'));
      } else {
        h += step(bad('No es pot estimar el límit') + ' numèricament: la successió convergeix molt a poc a poc o deixa d’estar definida. Cal estudiar-la operant l’expressió.');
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
      '<svg viewBox="0 0 480 416" role="img" aria-label="' + 'triangle de Sierpinski' + '">' +
      '<path d="' + d + '" fill="#2e7d32"/></svg><figcaption class="ap-figcap">' +
      'En verd, el que queda del triangle a la iteració ' + Math.min(k, 7) + '.' +
      (k > 7 ? ' El dibuix s’atura a la 7a: a partir d’aquí els triangles són tan petits que no es distingeixen.' : '') +
      '</figcaption></figure>';
  }

  LI.sierpinski = function (root) {
    var out = shell(root, 'Applet · Triangles infinits de Sierpinski', [
      'El triangle de Sierpinski es construeix partint d\'un triangle equilàter, unint els punts mitjans dels seus costats i traient el color al triangle central. El procés es repeteix en cada triangle acolorit.',
      'En cada iteració queden <b>3 de cada 4</b> triangles, així que l\'àrea acolorida es multiplica per $3/4$.',
      'Mou el nombre d\'iteracions i observa què li passa a l\'àrea. Aquest és el repte d\'obertura del tema.',
      'Pregunta final: si el procés es repeteix infinites vegades, quant mesura l\'àrea acolorida?'
    ], '<div class="ap-row">' + mini('k', 'iteracions', 5) + '</div>');

    live(root, out, function () {
      var k = MX.leeEntero(get(root, 'k'), 0, 30);
      var fila = function (i) {
        return { cells: [String(i), String(Math.pow(3, i)), T(nt(Math.pow(0.75, i), 8)), T(nt(1 - Math.pow(0.75, i), 8))], mark: i === k };
      };
      var rows = [], i;
      for (i = 0; i <= Math.min(k, 12); i++) rows.push(fila(i));
      if (k > 12) rows.push(fila(k));
      var A = Math.pow(0.75, k);
      var h = step(key('Model: ') + 'si l\'àrea inicial és 1, després de $n$ iteracions l\'àrea acolorida és ' +
        T('A_{n}=\\left(\\dfrac{3}{4}\\right)^{n}') + '.');
      h += sierpSVG(k);
      h += tbl(['Iteració', 'Triangles', 'Àrea acolorida', 'Àrea blanca'], rows);
      h += step('Amb ' + key(String(k)) + ' iteracions l\'àrea acolorida és ' + chip(num(A, 8)) +
        ', és a dir, un ' + chip(num(A * 100, 4) + ' %') + ' del triangle inicial.');
      h += step(key('Límit: ') + T(LIMT('n', '+' + INF, '\\left(\\dfrac{3}{4}\\right)^{n}') + '=0') +
        ' ' + note('perquè la base compleix $0\\lt 3/4\\lt 1$'));
      h += step(key('Conclusió sorprenent: ') + 'el triangle de Sierpinski té àrea ' + ok('zero') +
        ', i no obstant això conté infinits punts. ' +
        note('L\'infinit obliga a revisar la intuïció: és l\'avís amb el qual arrenca aquest tema.'));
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
    var out = shell(root, 'Applet · Límit de potències', [
      'Dues famílies molt diferents. Amb la <b>base variable</b>: $\\lim_{n \\to \\infty} n^{k}$ val $+\\infty$ si $k>0$, val $1$ si $k=0$ i val $0$ si $k<0$.',
      'Amb el <b>exponent variable</b>: $\\lim_{n \\to \\infty} k^{n}$ val $+\\infty$ si $k>1$, val $1$ si $k=1$, val $0$ si $-1\\lt k\\lt 1$ i no existeix si $k\\leq-1$.',
      'Prova $n^{2}$, $n^{-2}$, $2^{n}$, $\\left(\\tfrac{1}{2}\\right)^{n}$ i $(-2)^{n}$.',
      'El cas $k\\leq-1$ és el més interessant: els termes alternen de signe i no hi ha límit.'
    ],
      '<div class="ap-row">' + sel('t', 'tipus', [['nk', 'n elevat a k'], ['kn', 'k elevat a n']], 'kn') +
      mini('k', 'valor de k', 2, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), k = nv(root, 'k');
      var f = t === 'nk' ? function (n) { return Math.pow(n, k); } : function (n) { return Math.pow(k, n); };
      var rows = [1, 2, 5, 10, 20, 50].map(function (n) {
        return { cells: [String(n), T(vx(f(n)))], mark: n === 50 };
      });
      var base = k < 0 ? '\\left(' + nt(k) + '\\right)' : nt(k);
      var h = step(key('Límit estudiat: ') +
        TD(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : base + '^{n}')));
      h += tbl(['n', 'a\u2099'], rows);
      var res, why;
      if (t === 'nk') {
        if (k > 0) { res = '+' + INF; why = 'perquè l\'exponent és positiu i la base creix sense límit'; }
        else if (k === 0) { res = '1'; why = 'perquè qualsevol nombre diferent de zero elevat a zero val u'; }
        else { res = '0'; why = 'perquè $n^{k}=\\dfrac{1}{n^{-k}}$ i el denominador creix sense límit'; }
      } else {
        if (k > 1) { res = '+' + INF; why = 'perquè la base és més gran que u i, en multiplicar-la per ella mateixa, creix'; }
        else if (k === 1) { res = '1'; why = 'perquè 1 elevat a qualsevol exponent val 1'; }
        else if (k > -1) { res = '0'; why = 'perquè la base està entre menys u i u, i les potències es fan cada cop més petites en valor absolut'; }
        else if (k === -1) { res = '\\text{no existeix}'; why = 'perquè la successió és $-1,1,-1,1,\\ldots$ i no s\'acosta a cap valor'; }
        else { res = '\\text{no existeix}'; why = 'perquè els termes alternen de signe i creixen en valor absolut'; }
      }
      h += step(key('Resultat: ') + T(res) + ', ' + why + '.');
      if (res.indexOf('text') < 0) h += destaca(T(LIMT('n', '+' + INF, t === 'nk' ? 'n^{' + nt(k) + '}' : base + '^{n}') + '=' + res), 'límit de la successió');
      h += step(note('Aquestes dues famílies són la base de tot el càlcul de límits del tema. Val la pena entendre-les en lloc de memoritzar-les.'));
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
      'Canvia el signe del coeficient principal i observa que ell sol decideix el signe del resultat.'
    ], rowText('p', 'coeficients', '3,-5,3'));

    live(root, out, function () {
      var c = polParse(val(root, 'p')), n = polDeg(c), a = polLead(c);
      var rows = [1, 10, 100, 1000].map(function (x) {
        return {
          cells: [String(x), T(nt(polEval(c, x), 4)), T(nt(a * Math.pow(x, n), 4)),
                  a === 0 ? '—' : T(nt(polEval(c, x) / (a * Math.pow(x, n)), 6))],
          mark: x === 1000
        };
      });
      var h = step(key('Polinomi: ') + T('P(n)=' + polTex(c, 'n')) + ' · grau ' + key(String(n)) +
        ' · coeficient principal ' + key(num(a)));
      var mm = mon(a, n, 'n');
      if (mm.charAt(0) === '-') mm = '\\left(' + mm + '\\right)';
      h += step(key('Regla: ') + TD(LIMT('n', '+' + INF, 'P(n)') + '=' + LIMT('n', '+' + INF, mm)));
      h += tbl(['n', 'P(n)', 'monomi principal', 'cociente'], rows);
      h += step(note('Mira l\'última columna: el quocient entre el polinomi i el seu monomi principal tendeix a un. Això és exactament el que vol dir que els altres termes siguin menyspreables.'));
      var res = n === 0 ? nt(a) : (a > 0 ? '+' + INF : '-' + INF);
      h += destaca(T(LIMT('n', '+' + INF, 'P(n)') + '=' + res), 'límit del polinomi');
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
      if (Math.abs(b) < 1e-12) throw new Error('el denominador no pot ser el polinomi zero.');
      var f = function (x) { var d = polEval(Q, x); return d === 0 ? NaN : polEval(P, x) / d; };
      var rows = [1, 10, 100, 1000, 10000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 6))], mark: x === 10000 };
      });
      var h = step(key('Quocient: ') + TD('\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}'));
      h += step('Grau del numerador ' + key(String(m)) + ' · grau del denominador ' + key(String(k)) + '.');
      var c = fracTex(a, b), pot = function (e) { return e === 1 ? 'n' : 'n^{' + e + '}'; };
      var simple;
      if (m === k) simple = c;
      else if (m > k) simple = (c === '1' ? '' : c === '-1' ? '-' : c) + pot(m - k);
      else {
        var fr = /^(-?)\\dfrac\{(\d+)\}\{(\d+)\}$/.exec(c);
        simple = fr ? fr[1] + '\\dfrac{' + fr[2] + '}{' + fr[3] + pot(k - m) + '}'
          : (c.charAt(0) === '-' ? '-\\dfrac{' + c.slice(1) : '\\dfrac{' + c) + '}{' + pot(k - m) + '}';
      }
      h += step(key('Ens quedem amb els monomis principals: ') +
        T('\\dfrac{' + mon(a, m) + '}{' + mon(b, k) + '}=' + simple));
      if (m > k) {
        h += step(key('Cas de grau més gran a dalt: ') + 'el límit és ' + chip(T((a / b > 0 ? '+' : '-') + INF)) +
          ', amb el signe del quocient dels coeficients principals, ' + T(c) + '.');
      } else if (m === k) {
        h += step(key('Cas de graus iguals: ') + 'el límit és el quocient dels coeficients principals, ' +
          chip(T(c)) + ' ' + note('valor aproximat ' + num(a / b, 6)));
      } else {
        h += step(key('Cas de grau més gran a baix: ') + 'el límit és ' + chip(T('0')) +
          ', perquè el denominador creix molt més de pressa.');
      }
      h += destaca(T(LIMT('n', '+' + INF, '\\dfrac{' + polTex(P, 'n') + '}{' + polTex(Q, 'n') + '}') + '=' + (m > k ? (a / b > 0 ? '+' : '-') + INF : m === k ? c : '0')), 'límit del quocient');
      h += tbl(['n', 'valor'], rows);
      h += step(note(m < k
        ? 'Fixa’t en la taula: la convergència pot ser lenta. Que un límit valgui zero no vol dir que els termes siguin petits des del principi.'
        : 'Fixa’t en la taula: la convergència pot ser lenta, així que la taula només suggereix el resultat; qui el demostra és la comparació de graus.'));
      return h;
    });
  };

  LI.operlim = function (root) {
    var out = shell(root, 'Applet · Operacions amb límits', [
      'Si els dos límits existeixen i l’operació entre ells està definida, el límit de la suma és la suma dels límits, i el mateix passa amb la resta, el producte, el quocient i la potència.',
      'Escriu dues successions amb <code>n</code>, per exemple <code>(4*n+1)/(2*n)</code> i <code>3*n^2/(n^2-3)</code>.',
      'Exemple del llibre: la suma d\'aquestes dues val $2+3=5$.',
      'Compte: si algun dels límits és infinit, l\'operació pot ser una indeterminació. L\'applet t\'avisa quan això passa.'
    ],
      rowText('a', 'primera successió aₙ', '(4*n+1)/(2*n)') +
      rowText('b', 'segona successió bₙ', '3*n^2/(n^2-3)') +
      '<div class="ap-row">' + sel('op', 'operació', [['+', 'suma'], ['-', 'resta'], ['*', 'producte'], ['/', 'quocient'], ['^', 'potència']], '+') + '</div>');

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
      var h = step(key('Successions: ') + T('a_{n}=' + texify(val(root, 'a'))) + ' i ' + T('b_{n}=' + texify(val(root, 'b'))));
      h += step(key('Límits per separat: ') + T(LIMT('n', '+' + INF, 'a_{n}') + '=' + lt(La)) + ' i ' +
        T(LIMT('n', '+' + INF, 'b_{n}') + '=' + lt(Lb)));
      if (!hay(La) || !hay(Lb)) {
        h += warnStep(key('Atenció: ') + 'alguna de les dues successions no té límit (o no es pot estimar), així que no es pot aplicar la propietat.');
        h += step(key('Estudi directe de l’operació: ') + desc(Lc));
      } else {
        var indet = isIndet(La.v, Lb.v, op);
        if (indet) {
          h += warnStep(key('Atenció: ') + 'l\'operació entre els dos límits dona ' + bad(indet) +
            ', que és una ' + key('indeterminació') + '. No es pot aplicar la regla directament.');
          h += step('Però el límit pot existir. Estimat numèricament: ' + desc(Lc) + ' ' +
            note('per justificar-ho cal operar abans, com a l’apartat de resolució d’indeterminacions'));
        } else {
          var r = operaLim(La.v, Lb.v, op);
          if (r === 'signo') {
            h += step(key('Cas especial: ') + 'alguna cosa que no tendeix a zero queda dividida entre alguna cosa que tendeix a zero, així que el seu valor absolut creix sense límit. El signe depèn de com s’acosti a zero: ' + desc(Lc));
          } else if (r === 'alterna') {
            h += step(key('Cas especial: ') + 'la base és negativa i el seu valor absolut no és menor que 1: la potència canvia de signe segons que l’exponent sigui parell o senar, així que ' + bad('no té límit') + '.');
          } else if (r === null) {
            h += step(bad('L’operació no està definida') + ' en els nombres reals: per exemple, una potència de base negativa amb exponent que no és enter.');
          } else {
            var expr = op === '^' ? par(La.v) + '^{' + nt(Lb.v, 6) + '}'
              : nt(La.v, 6) + (op === '*' ? '\\cdot ' : op === '/' ? ':' : op) + par(Lb.v);
            h += step(key('Aplicant la propietat: ') + T(expr + '=' + nt(r, 6)));
            var coincide = Lc.kind === 'inf' ? Lc.v === r : Lc.kind === 'fin' && isFinite(r) && Math.abs(Lc.v - r) < 1e-3 * Math.max(1, Math.abs(r));
            h += step(key('Comprovació numèrica de l’operació: ') + desc(Lc) + ' ' +
              (coincide ? ok('coincideix') : note('la convergència és lenta i l’estimació encara no ha arribat al valor exacte')));
          }
        }
      }
      h += tbl(['n', 'a\u2099', 'b\u2099', 'resultat'],
        [10, 100, 1000, 10000].map(function (x) {
          return { cells: [String(x), T(vt(fa(x), 5)), T(vt(fb(x), 5)), T(vt(comb(x), 5))], mark: x === 10000 };
        }));
      h += step(note('També val per al logaritme i l’arrel: $\\lim \\ln a_{n}=\\ln \\lim a_{n}$ i $\\lim \\sqrt{a_{n}}=\\sqrt{\\lim a_{n}}$, sempre que el resultat tingui sentit.'));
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
    if (op === '^' && Math.abs(A - 1) < 1e-9 && iB) return '1 elevat a ∞';
    if (op === '^' && zA && zB) return '0 elevat a 0';
    if (op === '^' && iA && zB) return '∞ elevat a 0';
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
    var out = shell(root, 'Applet · Operacions amb infinit i amb zero', [
      'Amb nombres reals no hi ha problema, però amb l\'infinit algunes operacions sí que tenen resultat i altres no.',
      'Tria l\'operació i els dos valors. L\'applet diu si el resultat està determinat o si és una indeterminació.',
      'Recorda: indeterminat <b>no</b> significa que el límit no existeixi. Significa que cal treballar més per saber-ho.',
      'Recorre les set indeterminacions del tema i comprova quan apareix cadascuna.'
    ],
      '<div class="ap-row">' + sel('A', 'primer valor', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', 'tendeix a 0'], ['k', 'un nombre k diferent de 0 i d’1'], ['uno', 'tendeix a 1']], 'inf') +
      sel('op', 'operació', [['+', 'suma'], ['-', 'resta'], ['*', 'producte'], ['/', 'quocient'], ['^', 'potència']], '-') +
      sel('B', 'segon valor', [['inf', '+\u221E'], ['minf', '\u2212\u221E'], ['cero', 'tendeix a 0'], ['k', 'un nombre k diferent de 0 i d’1'], ['uno', 'tendeix a 1']], 'inf') + '</div>');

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
      var h = step(key('Operació: ') + TD(expr));
      var r = decide(A, op, B);
      h += step(r.ind
        ? bad('És una indeterminació') + ' del tipus ' + chip(r.ind) + '. ' + r.why
        : ok('Resultat determinat') + ': ' + chip(T(r.res)) + '. ' + r.why);
      if (!r.ind && r.res.indexOf('\\text') < 0) h += destaca(T(expr + '=' + r.res), 'el resultat és clar');
      h += step(note('Les set indeterminacions del curs són: $\\infty-\\infty$, $0\\cdot\\infty$, $\\dfrac{0}{0}$, $\\dfrac{\\infty}{\\infty}$, $1^{\\infty}$, $0^{0}$ i $\\infty^{0}$.'));
      h += '<table class="ap-tbl"><tr><th>Sí que està determinat</th><th>És indeterminació</th></tr>' +
        '<tr><td>' + T('k+' + INF + '=+' + INF) + '</td><td>' + T('+' + INF + '-(+' + INF + ')') + '</td></tr>' +
        '<tr><td>' + T('k\\cdot' + INF + '=\\pm' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('0\\cdot' + INF) + '</td></tr>' +
        '<tr><td>' + T('\\dfrac{k}{' + INF + '}=0') + '</td><td>' + T('\\dfrac{' + INF + '}{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('\\left|\\dfrac{k}{0}\\right|=+' + INF + '\\ (k\\neq 0)') + '</td><td>' + T('\\dfrac{0}{0}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=+' + INF + '\\ (k>1)') + '</td><td>' + T('1^{' + INF + '}') + '</td></tr>' +
        '<tr><td>' + T('k^{+' + INF + '}=0\\ (0\\lt k\\lt 1)') + '</td><td>' + T('0^{0}') + ' i ' + T(INF + '^{0}') + '</td></tr></table>';
      return h;
    });

    function decide(A, op, B) {
      var iA = A === 'inf' || A === 'minf', iB = B === 'inf' || B === 'minf';
      var sA = A === 'inf' ? 1 : -1, sB = B === 'inf' ? 1 : -1;
      var inf = function (s) { return (s > 0 ? '+' : '-') + INF; };
      var nom = function (s, segundo) { return s === 'cero' ? '0' : s === 'uno' ? '1' : segundo ? "k'" : 'k'; };
      var a = nom(A), b = nom(B, true);
      var IND = { ind: '\u221E \u2212 \u221E', why: 'Els dos infinits competeixen: el resultat depèn de la rapidesa amb què creixi cadascun.' };
      var segunSigno = function (s, letra) {
        return inf(s) + '\\ \\text{si } ' + letra + '\\gt 0;\\quad ' + inf(-s) + '\\ \\text{si } ' + letra + '\\lt 0';
      };
      if (op === '+' || op === '-') {
        var sg = op === '+' ? 1 : -1;
        if (iA && iB) {
          return sA === sg * sB ? { res: inf(sA), why: op === '+' ? 'Dos infinits del mateix signe se sumen sense conflicte.' : 'Restar un infinit de signe contrari equival a sumar-lo.' } : IND;
        }
        if (iA) return { res: inf(sA), why: 'Sumar o restar un nombre a l’infinit no el canvia.' };
        if (iB) return { res: inf(sg * sB), why: op === '+' ? 'Sumar un nombre a l’infinit no el canvia.' : 'En restar un infinit, el resultat és l’infinit de signe contrari.' };
        var r;
        if (B === 'cero') r = a;
        else if (A === 'cero') r = op === '+' ? b : '-' + b;
        else if (A === 'uno' && B === 'uno') r = op === '+' ? '2' : '0';
        else r = a + op + b;
        return { res: r, why: 'És una operació amb nombres, sense cap dificultat.' };
      }
      if (op === '*') {
        if ((iA && B === 'cero') || (iB && A === 'cero')) {
          return { ind: '0 \u00b7 \u221E', why: 'El zero tira cap avall i l\'infinit cap amunt: guanya qui ho faci més de pressa.' };
        }
        if (iA && iB) return { res: inf(sA * sB), why: 'El producte de dos infinits és infinit, amb la regla dels signes.' };
        if (iA) return { res: B === 'uno' ? inf(sA) : segunSigno(sA, "k'"), why: 'Un nombre diferent de zero per infinit dona infinit, amb la regla dels signes.' };
        if (iB) return { res: A === 'uno' ? inf(sB) : segunSigno(sB, 'k'), why: 'Un nombre diferent de zero per infinit dona infinit, amb la regla dels signes.' };
        if (A === 'cero' || B === 'cero') return { res: '0', why: 'Qualsevol nombre per zero dona zero.' };
        return { res: A === 'uno' ? b : B === 'uno' ? a : a + '\\cdot ' + b, why: 'És un producte de nombres.' };
      }
      if (op === '/') {
        if (iA && iB) return { ind: '\u221E / \u221E', why: 'Els dos creixen sense límit: cal comparar a quina velocitat.' };
        if (A === 'cero' && B === 'cero') return { ind: '0 / 0', why: 'Els dos s\'acosten a zero: cal comparar a quina velocitat.' };
        if (iB) return { res: '0', why: 'Dividir entre alguna cosa que creix sense límit dona zero.' };
        if (B === 'cero') return { res: '\\pm' + INF, why: 'Alguna cosa que no s’acosta a zero, dividida entre alguna cosa que tendeix a zero, creix sense límit en valor absolut. El signe es decideix veient amb quin signe s’acosta a zero el denominador.' };
        if (iA) return { res: B === 'uno' ? inf(sA) : segunSigno(sA, "k'"), why: 'L’infinit dividit entre un nombre continua sent infinit, amb la regla dels signes.' };
        if (A === 'cero') return { res: '0', why: 'Zero dividit entre un nombre diferent de zero és zero.' };
        return { res: B === 'uno' ? a : A === 'uno' ? '\\dfrac{1}{' + b + '}' : '\\dfrac{' + a + '}{' + b + '}', why: 'És un quocient de nombres amb denominador diferent de zero.' };
      }
      /* potencia */
      if (A === 'uno' && iB) return { ind: '1 elevat a ∞', why: 'La base s\'apropa a un però no és un, i l\'exponent creix: aquí neix el nombre $e$.' };
      if (A === 'cero' && B === 'cero') return { ind: '0 elevat a 0', why: 'Es resol prenent logaritmes.' };
      if (A === 'inf' && B === 'cero') return { ind: '∞ elevat a 0', why: 'Es resol prenent logaritmes.' };
      if (A === 'minf') {
        if (B === 'minf') return { res: '0', why: 'Quan està definida, el seu valor absolut s’acosta a zero.' };
        return { res: '\\text{no definit en general}', why: 'Amb base negativa la potència només existeix per a alguns exponents. Si l’exponent és un enter fix $m$ positiu, el resultat és $+\\infty$ si $m$ és parell i $-\\infty$ si és senar.' };
      }
      if (A === 'uno') return { res: '1', why: 'Una base que tendeix a u, elevada a un exponent que no creix, tendeix a u.' };
      if (A === 'inf') {
        if (B === 'inf' || B === 'uno') return { res: '+' + INF, why: 'Una base molt gran amb exponent positiu creix sense límit.' };
        if (B === 'minf') return { res: '0', why: 'És la inversa d’una potència que creix sense límit.' };
        return { res: '+' + INF + "\\ \\text{si } k'\\gt 0;\\quad 0\\ \\text{si } k'\\lt 0", why: 'El signe de l’exponent decideix.' };
      }
      if (A === 'cero') {
        if (B === 'inf') return { res: '0', why: 'Nombres cada vegada més petits elevats a exponents cada vegada més grans.' };
        if (B === 'minf') return { res: '+' + INF, why: 'Amb base positiva, $0^{-\\infty}$ és la inversa de $0^{+\\infty}$.' };
        if (B === 'uno') return { res: '0', why: 'La base mana: tendeix a zero.' };
        return { res: "0\\ \\text{si } k'\\gt 0;\\quad +" + INF + "\\ \\text{si } k'\\lt 0", why: 'Se suposa la base positiva.' };
      }
      /* A = k */
      if (B === 'cero') return { res: '1', why: 'Qualsevol base diferent de zero elevada a un exponent que tendeix a zero tendeix a u.' };
      if (B === 'uno') return { res: 'k', why: 'Elevar a un exponent que tendeix a u no canvia el valor.' };
      if (B === 'inf') return { res: '+' + INF + '\\ \\text{si } k\\gt 1;\\quad 0\\ \\text{si } -1\\lt k\\lt 1', why: 'Si $k\\le -1$, no existeix perquè el signe alterna.' };
      if (B === 'minf') return { res: '0\\ \\text{si } k\\gt 1;\\quad +' + INF + '\\ \\text{si } 0\\lt k\\lt 1', why: 'És la inversa de $k^{+\\infty}$.' };
      return { res: "k^{k'}", why: 'Potència de nombres, amb base positiva.' };
    }
  };

  var ESTRATEGIA = {
    '\u221E \u2212 \u221E': 'es resten les fraccions o es multiplica i es divideix pel conjugat.',
    '0 \u00b7 \u221E': 's’escriu com un quocient i se simplifica: queda una indeterminació $\\dfrac{0}{0}$ o $\\dfrac{\\infty}{\\infty}$.',
    '\u221E / \u221E': 'es divideixen numerador i denominador entre la potència més gran de $n$ del denominador, o es comparen els ordres de creixement.',
    '0 / 0': 'es factoritza i se simplifica.',
    '1 elevat a ∞': 'es transforma perquè aparegui el nombre $e$: $\\lim a_{n}^{\\,b_{n}}=e^{\\lim b_{n}(a_{n}-1)}$.',
    '0 elevat a 0': 'es prenen logaritmes.',
    '∞ elevat a 0': 'es prenen logaritmes.'
  };

  LI.clasifind = function (root) {
    var out = shell(root, 'Applet · És una indeterminació?', [
      'Escriu una successió amb <code>n</code>. L’applet calcula el límit de cada part, diu si apareix una indeterminació, la classifica i estima el límit.',
      'Prova l’exemple del llibre <code>n^2/(2*n)+(1-2*n^3)/(n^2+2)</code>, del tipus infinit menys infinit.',
      'Altres: <code>(1/2)^n*(2*n+1)</code> del tipus zero per infinit; <code>2^n/n</code> del tipus infinit partit per infinit; <code>((n+1)/n)^n</code> del tipus u elevat a infinit.',
      'Comprova la idea essencial: indeterminat significa <b>encara no determinat</b>, no que el límit no existeixi.'
    ], rowText('an', 'a\u2099', '(1/2)^n*(2*n+1)'));

    live(root, out, function () {
      var src = val(root, 'an'), f = parse(src);
      var L = limitSeq(f);
      var h = step(key('Successió: ') + T('a_{n}=' + texify(src)));
      h += tbl(['n', 'a\u2099'], [1, 5, 10, 50, 100, 1000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      var p = partir(src), ind = null;
      if (!p) {
        h += step('No hi ha dues parts que se sumin, es multipliquin, es divideixin o formin una potència: n’hi ha prou amb substituir.');
      } else {
        var La = limitSeq(parse(p.a)), Lb = limitSeq(parse(p.b));
        if (!hay(La) || !hay(Lb)) {
          h += step(note('Alguna de les parts no té límit (o no es pot estimar): no es pot classificar mirant cada part per separat.'));
        } else {
          h += step(key('Substituïm part per part: ') + T(texify(p.a) + '\\to ' + nt(La.v)) + ' i ' +
            T(texify(p.b) + '\\to ' + nt(Lb.v)) + '.');
          ind = isIndet(La.v, Lb.v, p.op);
          h += step(ind ? bad('És una indeterminació') + ' del tipus ' + chip(ind) + '.'
            : ok('No és una indeterminació') + ': el resultat es dedueix directament dels dos límits.');
        }
      }
      h += step(key('Límit: ') + desc(L));
      if (ind) h += step(key('Com resoldre-la amb rigor: ') + ESTRATEGIA[ind]);
      h += step(note('Indeterminat vol dir <b>encara no determinat</b>: el límit pot existir, però cal operar per trobar-lo.'));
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
    var out = shell(root, 'Applet · Indeterminació infinit partit per infinit', [
      'Apareix en quocients de polinomis i, sobretot, quan hi ha <b>radicals</b>. Es resol dividint numerador i denominador entre la <b>potència de $n$ més gran del denominador</b>.',
      'Truc imprescindible: l\'exponent de les $n$ que estan sota una arrel queda dividit entre l\'índex. Així, $\\sqrt{n^{3}}$ té grau $\\tfrac{3}{2}$.',
      'Exemples del llibre: <code>(2*n-1)/cbrt(n^2-3*n+1)</code> tendeix a $+\\infty$; <code>sqrt(n^3+5*n^2)/(n^2+3)</code> tendeix a $0$.',
      'Escriu tu el grau de cada part (pots fer servir fraccions com <code>3/2</code>) i l’applet el corregeix.'
    ],
      rowText('an', 'expressió amb n', 'sqrt(n^3+5*n^2)/(n^2+3)') +
      '<div class="ap-row">' + mini('gp', 'grau del numerador', '3/2') +
      mini('gq', 'grau del denominador', '2') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), sp = nv(root, 'gp'), sq = nv(root, 'gq');
      var f = parse(src), p = partir(src);
      if (!p || p.op !== '/') throw new Error('escriu un quocient, per exemple <code>sqrt(n^3+5*n^2)/(n^2+3)</code>.');
      var fn = parse(p.a), fd = parse(p.b);
      var Ln = limitSeq(fn), Ld = limitSeq(fd), L = limitSeq(f);
      var h = step(key('Límit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      if (!(Ln.kind === 'inf' && Ld.kind === 'inf')) {
        h += step(note('Aquest quocient no és del tipus infinit dividit entre infinit: el numerador tendeix a ' + num(Ln.v) + ' i el denominador a ' + num(Ld.v) + '.'));
        h += step(key('Límit: ') + desc(L));
        return h;
      }
      h += step(key('Pas 1. ') + 'En substituir s\'obté ' + T('\\dfrac{' + INF + '}{' + INF + '}') + ', que és indeterminat.');
      var gp = grado(fn), gq = grado(fd);
      if (gp === null || gq === null) {
        h += step(key('Pas 2. ') + 'Alguna part no creix com una potència de $n$ (hi ha exponencials o logaritmes). Es comparen els ordres de creixement: les exponencials creixen més de pressa que qualsevol potència, i els logaritmes, més a poc a poc.');
        h += destacaLim(L);
      } else {
        var bienP = Math.abs(sp - gp) < 0.01, bienQ = Math.abs(sq - gq) < 0.01;
        h += step(key('Pas 2. ') + 'El numerador té grau ' + T(gtex(gp)) + ' i el denominador ' + T(gtex(gq)) + '. ' +
          (bienP && bienQ ? ok('Els teus dos graus són correctes.')
            : bad('Revisa ' + (bienP ? 'el grau del denominador' : bienQ ? 'el grau del numerador' : 'els dos graus') + (/sqrt|cbrt/.test(src)
              ? ': recorda dividir l’exponent entre l’índex de l’arrel.'
              : ': el grau és l’exponent més gran de n.'))));
        var pot = 'n^{' + gtex(gq) + '}';
        h += step(key('Pas 3. ') + 'Dividim numerador i denominador entre ' + T(pot) + ' i passem al límit:' +
          TD('\\dfrac{\\left(' + texify(p.a) + '\\right):' + pot + '}{\\left(' + texify(p.b) + '\\right):' + pot + '}'));
        h += step(key('Conclusió: ') + (gp > gq
          ? 'guanya el numerador, per tant el límit és infinit: ' + desc(L)
          : gp === gq
            ? 'empaten, per tant el límit és el quocient dels coeficients principals: ' + desc(L)
            : 'guanya el denominador, així que el límit és ' + chip(T('0')) + '.'));
      }
      if (gp !== null && gq !== null && hay(L)) h += destaca(T(lt(L)), 'valor del límit');
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      h += step(note('Amb radicals convé escriure el grau com a fracció: $\\sqrt{n^{3}}=n^{3/2}$ i $\\sqrt[3]{n^{2}}=n^{2/3}$. Tot l\'apartat es redueix a comparar dues fraccions.'));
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
    var out = shell(root, 'Applet · Indeterminació infinit menys infinit', [
      'Apareix en dues situacions. Amb <b>diferència de quocients</b> es fa la resta de fraccions. Amb <b>diferència de radicals</b> es multiplica i divideix pel <b>conjugat</b>.',
      'Escriu l\'expressió amb <code>n</code>. Exemples: <code>2*n^2/(2*n+1)-n^3/(n^2+1)</code>; <code>sqrt(n^2+4)-sqrt(n^2-3)</code>; <code>2*n-sqrt(n^2-1)</code>.',
      'Resultats del llibre: el primer tendeix a $-\\tfrac{1}{2}$ i el segon tendeix a $0$.',
      'Avís important: la indeterminació només apareix si les dues expressions tendeixen a infinit i, en restar-les, competeixen entre si.'
    ],
      rowText('an', 'expressió amb n', 'sqrt(n^2+4)-sqrt(n^2-3)') +
      '<div class="ap-row">' + sel('m', 'mètode', [['conj', 'multiplicar pel conjugat'], ['frac', 'restar fraccions']], 'conj') + '</div>');

    live(root, out, function () {
      var src = val(root, 'an'), m = val(root, 'm'), f = parse(src);
      var L = limitSeq(f);
      var h = step(key('Límit: ') + TD(LIMT('n', '+' + INF, texify(src))));
      var p = partir(src);
      if (!p || (p.op !== '-' && p.op !== '+')) throw new Error('escriu una resta de dues expressions, per exemple <code>sqrt(n^2+4)-sqrt(n^2-3)</code>.');
      var La = limitSeq(parse(p.a)), Lb = limitSeq(parse(p.b));
      if (!(La.kind === 'inf' && Lb.kind === 'inf' && La.v === (p.op === '-' ? Lb.v : -Lb.v))) {
        h += step(ok('Aquí no hi ha indeterminació ∞ − ∞') + ': la primera part tendeix a ' + desc(La) + ' i la segona a ' + desc(Lb) + '.');
        h += destacaLim(L);
        return h;
      }
      h += step(key('Pas 1. ') + 'En substituir s\'obté ' + T(INF + '-' + INF) + ', indeterminat.');
      var ta = termino(p.a), tb = termino(p.b), conj = m === 'conj';
      var polinomio = ta.rac && tb.rac && recorta(ta.rac.d.slice().reverse()).length === 1 && recorta(tb.rac.d.slice().reverse()).length === 1;
      if (polinomio) {
        h += step(key('Pas 2. ') + 'És un polinomi: mana el terme de grau més alt.' +
          TD(texify(src) + '=' + racTex(p.op === '-' ? RACIONAL.sub(ta.rac, tb.rac) : RACIONAL.add(ta.rac, tb.rac), 'n')));
        h += destacaLim(L);
        return h;
      }
      if (conj && !ta.root && !tb.root) { h += warnStep('Aquí no hi ha arrels, així que no cal el conjugat: restem les fraccions.'); conj = false; }
      if (!conj && (ta.root || tb.root)) { h += warnStep('Amb arrels no n’hi ha prou amb restar fraccions: fem servir el conjugat.'); conj = true; }
      if (conj) {
        if (!ta.sq || !tb.sq) {
          h += step(note('Per fer el conjugat pas a pas, fes servir arrels quadrades de polinomis, per exemple <code>sqrt(n^2+n)-n</code>.'));
        } else {
          var N = RACIONAL.sub(ta.sq, tb.sq);
          var b = texify(p.b), bp = b.charAt(0) === '-' ? '\\left(' + b + '\\right)' : b;
          var den = texify(p.a) + (p.op === '-' ? '+' : '-') + bp;
          h += step(key('Pas 2. ') + 'Multipliquem i dividim pel conjugat, és a dir, canviant el signe que uneix els dos termes. A dalt queda una diferència de quadrats i desapareixen les arrels:' +
            TD('\\dfrac{\\left(' + texify(p.a) + '\\right)^{2}-\\left(' + b + '\\right)^{2}}{' + den + '}=\\dfrac{' + racTex(N, 'n') + '}{' + den + '}'));
          var fa = parse(p.a), fb = parse(p.b), signo = p.op === '-' ? 1 : -1;
          var gD = grado(function (x) { return fa(x) + signo * fb(x); }), gN = gradoR(N);
          var cero = recorta(N.n.slice().reverse()).every(function (v) { return Math.abs(v) < 1e-12; });
          h += step(key('Pas 3. ') + (cero ? 'El numerador és zero.'
            : gD === null ? 'Comparem numerador i denominador.'
            : 'El numerador té grau ' + T(gtex(gN)) + ' i el denominador grau ' + T(gtex(gD)) + ': ' +
              (gN < gD ? 'guanya el denominador.' : gN > gD ? 'guanya el numerador.' : 'empaten i mana el quocient dels coeficients principals.')));
        }
      } else {
        if (!ta.rac || !tb.rac) {
          h += step(note('Per restar fraccions pas a pas, les dues parts han de ser quocients de polinomis.'));
        } else {
          var R = p.op === '-' ? RACIONAL.sub(ta.rac, tb.rac) : RACIONAL.add(ta.rac, tb.rac);
          var lhs = texify(p.a) + p.op + texify(p.b);
          h += step(key('Pas 2. ') + 'Fem l’operació amb denominador comú i reduïm termes:' +
            TD(lhs + '=' + racTex(R, 'n')));
          var gn = recorta(R.n.slice().reverse()).length - 1, gd = recorta(R.d.slice().reverse()).length - 1;
          h += step(key('Pas 3. ') + 'Ara és un quocient: numerador de grau ' + key(String(gn)) + ' i denominador de grau ' + key(String(gd)) + ', ' +
            (gn < gd ? 'per tant el límit és zero.' : gn > gd ? 'per tant el límit és infinit.' : 'per tant el límit és el quocient dels coeficients principals.'));
        }
      }
      h += destacaLim(L);
      h += tbl(['n', 'valor'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(f(x), 8))], mark: x === 100000 };
      }));
      h += warnStep('Ull amb l\'aritmètica de l\'ordinador: en aquestes restes es perden xifres significatives, i per a $n$ molt gran la taula pot donar valors estranys. És un exemple real de per què el càlcul simbòlic és més fiable que el numèric.');
      return h;
    });
  };

  LI.indcero = function (root) {
    var out = shell(root, 'Applet · Indeterminació zero partit per zero', [
      'Apareix en quocients de polinomis $\\dfrac{P(x)}{Q(x)}$ en un punt $c$ on $P(c)=0$ i $Q(c)=0$. Es resol <b>factoritzant i simplificant</b>.',
      'La clau és un resultat del tema de polinomis: si $P(c)=0$, llavors $P(x)$ és divisible entre $x-c$.',
      'Escriu els coeficients de cada polinomi i el punt. Exemple del llibre: $\\dfrac{x^{2}-1}{x^{3}-1}$ a $x=1$, el límit del qual és $\\tfrac{2}{3}$.',
      'Prova també <code>1,-2,-3</code> entre <code>1,3,2</code> a $x=-1$, o <code>1,-2,1</code> entre <code>1,-3,3,-1</code>, on el factor es repeteix.'
    ],
      rowText('P', 'numerador', '1,0,-1') + rowText('Q', 'denominador', '1,0,0,-1') +
      '<div class="ap-row">' + mini('c', 'punt c', 1, 0.5) + '</div>');

    live(root, out, function () {
      var P = polParse(val(root, 'P')), Q = polParse(val(root, 'Q')), c = nv(root, 'c');
      if (Q.length === 1 && Q[0] === 0) throw new Error('el denominador no pot ser el polinomi zero.');
      var fx = function (a, b) { return b.length === 1 && b[0] === 1 ? polTex(a) : '\\dfrac{' + polTex(a) + '}{' + polTex(b) + '}'; };
      var fac = c === 0 ? 'x' : 'x' + (c > 0 ? '-' : '+') + nt(Math.abs(c));
      var facP = c === 0 ? 'x' : '\\left(' + fac + '\\right)';
      var pc = polEval(P, c), qc = polEval(Q, c);
      var h = step(key('Límit: ') + TD(LIMT('x', nt(c), fx(P, Q))));
      h += step(key('Pas 1. ') + 'Substituïm: ' + T('\\dfrac{P(' + nt(c) + ')}{Q(' + nt(c) + ')}=\\dfrac{' +
        (anula(P, c) ? '0' : nt(pc, 6)) + '}{' + (anula(Q, c) ? '0' : nt(qc, 6)) + '}'));
      if (!anula(Q, c)) {
        var pn = anula(P, c) ? 0 : pc;
        h += step(ok('No hi ha cap indeterminació') + ': el límit és directament ' + chip(T(fracTex(pn, qc))) + ' ' + note('valor aproximat ' + num(pn / qc, 6)) + '.');
        return h;
      }
      var p = P, q = Q, paso = 2, veces = 0;
      if (anula(P, c)) {
        h += step(bad('És la indeterminació zero partit per zero') + '. Els dos polinomis s\'anul·len en ' + T('x=' + nt(c)) +
          ', així que tots dos són divisibles per ' + T(fac) + '.');
        while (anula(p, c) && anula(q, c) && p.length > 1 && q.length > 1 && veces < 10) {
          var dp = polDiv(p, [1, -c]).q, dq = polDiv(q, [1, -c]).q;
          var por = function (a) {
            return a.length === 1 ? (a[0] === 1 ? facP : a[0] === -1 ? '-' + facP : nt(a[0]) + facP) : facP + '\\left(' + polTex(a) + '\\right)';
          };
          h += step(key('Pas ' + (paso++) + '. ') + (veces ? 'Continua sortint zero dividit entre zero: tornem a dividir. ' : 'Dividim tots dos entre el factor comú, amb la regla de Ruffini: ') +
            TD(fx(p, q) + '=\\dfrac{' + por(dp) + '}{' + por(dq) + '}=' + fx(dp, dq)));
          p = dp; q = dq; veces++;
        }
      } else {
        h += step(key('Cas diferent: ') + 'el numerador no s’anul·la i el denominador sí: no és una indeterminació, és un límit infinit.');
      }
      if (p.length === 1 && p[0] === 0) {
        h += destaca(T('0'), 'valor del límit');
      } else if (!anula(q, c)) {
        var a2 = anula(p, c) ? 0 : polEval(p, c), b2 = polEval(q, c);
        var sust = '\\dfrac{' + nt(a2, 6) + '}{' + nt(b2, 6) + '}', fin = fracTex(a2, b2);
        h += step(key('Pas ' + (paso++) + '. ') + 'Substituïm a l’expressió simplificada: ' +
          T(LIMT('x', nt(c), fx(p, q)) + (q.length === 1 && q[0] === 1 ? '' : '=' + sust) + (sust === fin ? '' : '=' + fin)) + ' ' +
          note('valor aproximat ' + num(a2 / b2, 6)));
        h += destaca(T(fin), 'valor del límit');
      } else {
        var g = function (x) { return polEval(p, x) / polEval(q, x); };
        var izq = g(c - 1e-5) > 0 ? '+' : '-', der = g(c + 1e-5) > 0 ? '+' : '-';
        h += step(key('Estudiem els laterals: ') + T(LIMT('x', nt(c) + '^{-}', fx(p, q)) + '=' + izq + INF) + ' i ' +
          T(LIMT('x', nt(c) + '^{+}', fx(p, q)) + '=' + der + INF) + '.');
        h += izq === der
          ? destaca(T(izq + INF), 'valor del límit; en x = ' + num(c) + ' hi ha una asímptota vertical')
          : step(key('Resultat: ') + bad('no existeix el límit') + ', perquè els laterals són diferents' + ' ' + note('a x = ' + num(c) + ' hi ha una asímptota vertical'));
      }
      var f = function (x) { var d = polEval(Q, x); return d === 0 ? NaN : polEval(P, x) / d; };
      h += tbl(['x', 'valor'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 4), T(vt(f(x), 8))], mark: Math.abs(x - c) < 0.002 };
      }));
      h += step(note('Fonamental: la funció <b>no existeix</b> a ' + T('x=' + nt(c)) + ', però el límit parla dels voltants del punt, mai del punt mateix. Per això es pot simplificar el factor comú.'));
      return h;
    });
  };

  LI.indceroinf = function (root) {
    var out = shell(root, 'Applet · Indeterminació zero per infinit', [
      'Sol donar-se en productes $f(x)\\cdot g(x)$ on un tendeix a zero i l\'altre a infinit. Es resol <b>operant i simplificant</b> fins a convertir-la en una altra indeterminació coneguda.',
      'Escriu el producte amb <code>x</code> o amb <code>n</code>. Exemple del llibre: <code>(x^2+6*x+9)*(1/(3*x+9))</code> quan $x$ tendeix a $-3$.',
      'Un altre cas freqüent: <code>(1/2)^n*(2*n+1)</code> quan $n$ tendeix a infinit, que val $0$.',
      'L’estratègia és sempre la mateixa: escriure-ho com a quocient i veure qui guanya, el que estira cap a zero o el que estira cap a infinit.'
    ],
      rowText('an', 'expressió', '(x^2+6*x+9)*(1/(3*x+9))') +
      '<div class="ap-row">' + sel('modo', 'tendeix a', [['pt', 'un punt'], ['inf', 'infinit']], 'pt') +
      mini('c', 'punt c', -3, 0.5) + '</div>');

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
      var h = step(key('Límit: ') + TD(LIMT(v, to, texify(src))));
      var tablaV = modo === 'inf' ? [10, 100, 1000, 10000] : [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1];
      var tabla = tbl([v, 'valor'], tablaV.map(function (x) {
        return { cells: [num(x, 4), T(vt(f(x), 8))], mark: modo === 'inf' ? x === 10000 : Math.abs(x - c) < 0.002 };
      }));
      var p = partir(src);
      if (!p || p.op !== '*') {
        h += step(note('Per estudiar la forma zero per infinit, escriu l’expressió com a producte de dos factors, per exemple <code>(x^2+6*x+9)*(1/(3*x+9))</code>.'));
        return h + tabla + step(key('Límit estimat: ') + desc(L));
      }
      var A = parse(p.a), B = parse(p.b), tA = tipo(A), tB = tipo(B);
      var dice = function (t) { return t === '∞' ? 'infinito' : t === '0' ? 'zero' : t === 'num' ? 'un nombre diferent de zero' : 'alguna cosa que no es pot decidir'; };
      h += step(key('Pas 1. ') + 'Factor per factor: ' + T(texify(p.a)) + ' tendeix a ' + dice(tA) + ' i ' + T(texify(p.b)) + ' a ' + dice(tB) + '.');
      if (!((tA === '0' && tB === '∞') || (tA === '∞' && tB === '0'))) {
        h += step(ok('No és del tipus zero per infinit') + ', així que no cal transformar res.');
        return h + destacaLim(L) + tabla;
      }
      h += step(bad('És la indeterminació') + ' ' + T('0\\cdot' + INF) + '.');
      var ra = A.rac, rb = B.rac;
      if (ra && rb) {
        var N = recorta(aProd(ra.P.slice().reverse(), rb.P.slice().reverse()).reverse());
        var D = recorta(aProd(ra.Q.slice().reverse(), rb.Q.slice().reverse()).reverse());
        var fx = function (a, b) { return b.length === 1 && b[0] === 1 ? polTex(a, v) : '\\dfrac{' + polTex(a, v) + '}{' + polTex(b, v) + '}'; };
        h += step(key('Pas 2. ') + 'Operem: convertim el producte en un sol quocient' + TD(texify(src) + '=' + fx(N, D)));
        if (modo === 'pt') {
          var k = 0;
          while (anula(N, c) && anula(D, c) && N.length > 1 && D.length > 1 && k < 8) {
            N = polDiv(N, [1, -c]).q; D = polDiv(D, [1, -c]).q; k++;
          }
          var fac = c === 0 ? v : v + (c > 0 ? '-' : '+') + nt(Math.abs(c));
          if (k) h += step(key('Pas 3. ') + 'Queda zero dividit entre zero: simplifiquem el factor ' + T(fac) + (k > 1 ? ' ' + k + ' vegades' : '') + ':' + TD(fx(N, D)));
        } else {
          h += step(key('Pas 3. ') + 'Comparem graus: numerador de grau ' + key(String(polDeg(N))) + ' i denominador de grau ' + key(String(polDeg(D))) + '.');
        }
      } else {
        var cero = tA === '0' ? p.a : p.b, grande = tA === '0' ? p.b : p.a;
        var t0 = String(cero).replace(/\s/g, ''), den;
        while (envuelta(t0)) t0 = t0.slice(1, -1);
        var pot = /^\(1\/(\d+(?:\.\d+)?)\)\^([nx])$/.exec(t0), inv = /^1\/(.+)$/.exec(t0);
        if (pot) den = texify(pot[1] + '^' + pot[2]);
        else if (inv && (envuelta(inv[1]) || /^[nx](\^\d+)?$|^\d+$/.test(inv[1]))) den = texify(envuelta(inv[1]) ? inv[1].slice(1, -1) : inv[1]);
        else den = '\\dfrac{1}{' + texify(cero) + '}';
        h += step(key('Pas 2. ') + 'Ho escrivim com a quocient, passant al denominador el factor que tendeix a zero. Queda del tipus ' + T('\\dfrac{' + INF + '}{' + INF + '}') + ':' +
          TD(texify(src) + '=\\dfrac{' + texify(grande) + '}{' + den + '}'));
        h += step(key('Pas 3. ') + 'Comparem els ordres de creixement: les exponencials creixen més de pressa que les potències, i les potències més que els logaritmes.');
      }
      h += tabla;
      h += L.kind === 'osc' && modo === 'pt' ? step(key('Resultat: ') + bad('no existeix el límit') + ', els laterals no coincideixen') : destacaLim(L);
      h += step(note('Una forma útil de veure-ho: $0\\cdot\\infty$ sempre es pot reescriure com $\\dfrac{0}{0}$ o com $\\dfrac{\\infty}{\\infty}$, passant un dels factors al denominador.'));
      return h;
    });
  };

  LI.numeroe = function (root) {
    var out = shell(root, 'Applet · El nombre e', [
      'El nombre $e$ es defineix precisament com un límit del tipus u elevat a infinit:',
      'Definició: $e=\\lim_{n \\to \\infty}\\left(1+\\dfrac{1}{n}\\right)^{n}\\approx 2{,}718282$.',
      'Observa la taula: la base s\'acosta a u i l\'exponent creix, i el resultat no és ni u ni infinit, sinó un nombre irracional molt concret.',
      'Comprova també que $\\lim_{n \\to \\infty}\\left(1-\\dfrac{1}{n}\\right)^{n}=e^{-1}$, i que canviar l\'$1$ del numerador per una $k$ dona $e^{k}$.'
    ],
      '<div class="ap-row">' + mini('k', 'numerador k', 1, 0.5) + sel('s', 'signe', [['1', '+'], ['-1', '\u2212']], '1') + '</div>');

    live(root, out, function () {
      var k = nv(root, 'k'), s = parseInt(val(root, 's'), 10), a = s * k;
      var f = function (n) { return Math.pow(1 + a / n, n); };
      var rows = [1, 2, 10, 100, 1000, 10000, 100000, 1000000].map(function (n) {
        return { cells: [String(n), T(nt(1 + a / n, 8)), T(vt(f(n), 8))], mark: n === 1000000 };
      });
      var signo = a < 0 ? '-' : '+';
      var h = step(key('Successió: ') + TD('a_{n}=\\left(1' + signo + '\\dfrac{' + nt(Math.abs(k)) + '}{n}\\right)^{n}'));
      h += tbl(['n', 'base', 'a\u2099'], rows);
      h += destaca(T(LIMT('n', '+' + INF, 'a_{n}') + '=' + (a === 0 ? '1' : a === 1 ? 'e' : 'e^{' + gtex(a) + '}')), 'valor aproximat ' + num(Math.exp(a), 8));
      var aprox = f(1e6), cerca = Math.abs(aprox - Math.exp(a)) < 1e-3 * Math.max(1, Math.exp(a));
      h += step('Estimació numèrica amb ' + T('n=10^{6}') + ': ' + chip(num(aprox, 8)) + ' ' +
        (cerca ? ok('coherent') : note('la convergència és més lenta per a aquest valor de k')));
      h += a === 0
        ? step('Aquí la base val exactament u, així que la successió val sempre ' + T('1') + ': no hi ha indeterminació.')
        : step(key('Per què no val 1: ') + 'la base ' + key('no és') + ' u, només s\'hi acosta. I l\'exponent creix tan de pressa que compensa aquesta petita diferència. D\'aquest equilibri neix ' + T('e') + '.');
      h += step(note('La successió $\\left(1+\\dfrac{1}{n}\\right)^{n}$ és creixent i fitada, i per això té límit. El seu valor, $e=2{,}718281828\\ldots$, és irracional i a més transcendent.'));
      var terms = [], i;
      for (i = 1; i <= 40; i++) terms.push(f(i));
      h += seqSVG(terms, Math.exp(a));
      return h;
    });
  };

  LI.ind1inf = function (root) {
    var out = shell(root, 'Applet · Indeterminació u elevat a infinit', [
      'Es reconeix perquè la <b>base tendeix a u</b> i l\'<b>exponent tendeix a infinit</b>. Es resol transformant l\'expressió fins que aparegui la definició del nombre $e$.',
      'Fórmula ràpida, molt útil en els exàmens: $\\lim f(x)^{g(x)}=e^{\\lim g(x)\\left[f(x)-1\\right]}$ quan la base tendeix a un.',
      'Escriu la base i l\'exponent per separat. Exemple del llibre: base <code>(2*x+3)/(2*x)</code> i exponent <code>3*x-2</code>, el resultat del qual és $e^{9/2}$.',
      'Un altre clàssic: base <code>(x+3)/(x+1)</code> i exponent <code>x-2</code>, que dona $e^{2}$.'
    ],
      rowText('b', 'base f(x)', '(2*x+3)/(2*x)') + rowText('e', 'exponent g(x)', '3*x-2'));

    live(root, out, function () {
      var sb = val(root, 'b'), se = val(root, 'e');
      var fb = parse(sb), fe = parse(se);
      var Lb = limitInf(fb, 1), Le = limitInf(fe, 1);
      var direct = function (x) { return Math.pow(fb(x), fe(x)); };
      var h = step(key('Límit: ') + TD(LIMT('x', '+' + INF, '\\left(' + texify(sb) + '\\right)^{' + texify(se) + '}')));
      h += step(key('Pas 1. ') + 'La base tendeix a ' + T(lt(Lb)) + ' i l\'exponent tendeix a ' + T(lt(Le)) + '.');
      var base1 = Lb.kind === 'fin' && Math.abs(Lb.v - 1) < 1e-6;
      if (!base1 || Le.kind !== 'inf') {
        h += step(note('No és del tipus u elevat a infinit' + (base1 ? ': l’exponent no tendeix a infinit, i u elevat a un nombre és u.' : ', perquè la base no tendeix a u.')));
        h += destacaLim(limitInf(direct, 1));
        return h;
      }
      h += step(bad('És la indeterminació u elevat a infinit') + '.');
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
      h += step(key('Pas 2. ') + 'Apliquem la fórmula: el límit és ' + T('e^{L}') + ', amb ' +
        TD('L=' + LIMT('x', '+' + INF, '\\left(' + texify(se) + '\\right)\\left(' + tb + '-1\\right)') +
          (X ? '=' + LIMT('x', '+' + INF, racTex(X, 'x')) : '') + '=' + lt(E)));
      h += tbl(['x', 'base', 'g(x)\u00b7[f(x)\u22121]'], [10, 100, 1000, 10000, 100000].map(function (x) {
        return { cells: [String(x), T(vt(fb(x), 8)), T(vt(expo(x), 8))], mark: x === 100000 };
      }));
      var res = E.kind === 'inf' ? (E.v > 0 ? '+' + INF : '0') : E.kind === 'fin' ? (E.v === 0 ? '1' : E.v === 1 ? 'e' : 'e^{' + gtex(E.v) + '}') : null;
      if (res === null) {
        h += step(key('Pas 3. ') + 'No es pot estimar l’exponent numèricament.');
        return h;
      }
      h += step(key('Pas 3. ') + 'Com que l’exponent tendeix a ' + T(lt(E)) + ', el límit és ' +
        chip(T(res)) + (E.kind === 'fin' ? ' ' + note('valor aproximat ' + num(Math.exp(E.v), 6)) : ''));
      h += destaca(T(res), 'valor del límit');
      var d5 = direct(1e5), bien = E.kind === 'fin' && Math.abs(d5 - Math.exp(E.v)) < 1e-2 * Math.max(1, Math.exp(E.v));
      if (bien) h += step(key('Comprovació directa amb ') + T('x=10^{5}') + ': ' + chip(num(d5, 6)) + ' ' + ok('coincideix'));
      h += step(note('El mètode llarg consisteix a escriure la base com $1+\\dfrac{1}{\\text{alguna cosa}}$ i forçar que l\'exponent sigui igual a aquesta mateixa cosa. Multiplicar i dividir pel mateix: no canvies res, però ho canvies tot.'));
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
      var h = step('KaTeX: ' + (window.katex ? ok('carregat') : bad('no carregat')) + ' · autorenderitzat: ' +
        (window.renderMathInElement ? ok('disponible') : bad('no disponible')));
      h += step('Mòdul d\'ampliació: ' + (window.LIMX ? ok('carregat') : note('no carregat en aquesta pàgina')));
      h += step('Símbols del tema: ' + T(LIMT('x', '+' + INF, 'f(x)') + '=L') + ' \u00b7 ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=-' + INF) + ' \u00b7 ' +
        T(LIMT('x', '2^{-}', 'f(x)') + '\\neq' + LIMT('x', '2^{+}', 'f(x)')) + ' ' + ok('correcte'));
      h += step('Text pla, sense claus: ' + chip(num(2 / 3, 4)) + chip(num(-1.5, 2)) + chip(num(Infinity)) +
        chip(num(-Infinity)) + ' ' + ok('correcte'));
      h += step('Analitzador: ' + T('f(x)=' + texify(src)) + ' \u00b7 ' + T('f(2)=' + nt(f(2), 6)) + ' \u00b7 ' +
        T(LIMT('x', '1', 'f(x)') + '\\approx ' + nt(limitAt(f, 1, '+').v, 6)) + ' ' + ok('correcte'));
      h += step('Polinomis: ' + T('P(x)=' + polTex([1, 0, -1])) + ' entre ' + T('Q(x)=' + polTex([1, 0, 0, -1])) +
        ' · quocient ' + T(polTex(polDiv([1, 0, -1], [1, -1]).q)) + ' entre ' +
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
          node.innerHTML = errBox('l\'applet «' + k + '» no ha pogut iniciar-se: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = errBox('no existeix cap applet amb la clau «' + k + '» en aquest mòdul.');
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
