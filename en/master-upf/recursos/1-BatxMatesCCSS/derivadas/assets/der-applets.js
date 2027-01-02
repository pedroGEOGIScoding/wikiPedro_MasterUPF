/* =====================================================================
   der-applets.js — DERIVADA DE UNA FUNCION · 1r Batx Mates CCSS
   Notación LaTeX compuesta por KaTeX. Sin OJS, sin MathJax.

   UBICACION
     es/master-upf/recursos/1-BatxMatesCCSS/derivadas/assets/der-applets.js

   DEPENDENCIAS (via assets/_scripts.html)
     ../assets/applets.css
     ../assets/katex/katex.min.css
     ../assets/katex/katex.min.js
     ../assets/katex/contrib/auto-render.min.js

   ATRIBUTO DE INSERCION, propio del tema
     <div data-applet-der="clave"></div>

   API PUBLICA
     window.DER.reg(clave, fn)   registra un applet nuevo
     window.DER.boot()           vuelve a barrer el documento
     window.DER.core             nucleo reutilizable por der-applets-extra.js

   CONVENIOS DE FORMATO, heredados de los temas anteriores
     nt()    sintaxis KaTeX, con la coma entre llaves. SOLO dentro de T().
     num()   texto plano, para HTML normal y para etiquetas de SVG.
     plain() limpia notación KaTeX en las etiquetas de las figuras.
     qt()    fraccion exacta cuando el decimal es racional sencillo.
     par()   envuelve los negativos en paréntesis al sustituir en formulas.
     coefV() omite el coeficiente 1 y compone -x en lugar de -1x.
     binT()  compone c+kx ordenado, sin +- ni terminos con coeficiente 1.
   ===================================================================== */

(function () {
  'use strict';

  /* ===================================================================
     1. KATEX
     =================================================================== */

  function kt(node) { window.MX.kt(node); }

  function T(t) { return '$' + t + '$'; }
  function TD(t) { return '$$' + t + '$$'; }

  /* ===================================================================
     2. NUMEROS Y COMPOSICION ALGEBRAICA
     =================================================================== */

  function nz(x) { return Math.abs(x) < 1e-12 ? 0 : x; }

  function rd(x, d) {
    var p = Math.pow(10, d === undefined ? 4 : d);
    return Math.round(x * p) / p;
  }

  /* Texto plano, con coma decimal. Para HTML y para SVG. */
  function num(x, d) {
    if (x === undefined || x === null || (typeof x === 'number' && isNaN(x))) return 'undefined';
    return window.MX.nu(x, d === undefined ? 4 : d);
  }

  /* Sintaxis KaTeX, con la coma entre llaves. Solo dentro de T() o TD(). */
  function nt(x, d) {
    if (x === undefined || x === null || (typeof x === 'number' && isNaN(x))) return '\\text{undefined}';
    if (!isFinite(x)) return x > 0 ? '+\\infty' : '-\\infty';
    return String(nz(rd(x, d))).replace('.', '.');
  }

  /* Valor exacto: fraccion sencilla (1/2, 2/3, 1/8…) o decimal corto (0,1 · 118,8). */
  function qt(x) {
    var y = nz(x);
    if (!isFinite(y)) return nt(y);
    if (Math.abs(y - Math.round(y)) < 1e-9) return String(Math.round(y));
    var corto = Math.abs(y * 100 - Math.round(y * 100)) < 1e-9;
    for (var d = 2; d <= 48; d++) {
      var p = y * d;
      if (Math.abs(p - Math.round(p)) < 1e-9) {
        if (corto && d !== 2 && d !== 4) return nt(y);
        p = Math.round(p);
        return (p < 0 ? '-' : '') + '\\dfrac{' + Math.abs(p) + '}{' + d + '}';
      }
    }
    return nt(y);
  }

  /* Envuelve los negativos en paréntesis, para sustituir en formulas. */
  function par(x) { return x < 0 ? '\\left(' + qt(x) + '\\right)' : qt(x); }

  function sgnT(x) { return x < 0 ? '-' : '+'; }

  /* Coeficiente por variable: omite el 1 y compone -x, no -1x. */
  function coefV(k, v) {
    k = nz(k);
    if (k === 0) return '0';
    if (k === 1) return v;
    if (k === -1) return '-' + v;
    return qt(k) + v;
  }

  /* Expresion c + k*v ordenada para que el primer termino sea positivo. */
  function binT(c, k, v) {
    v = v || 'x';
    c = nz(c); k = nz(k);
    if (k === 0) return qt(c);
    if (c === 0) return coefV(k, v);
    if (c < 0 && k > 0) return coefV(k, v) + '-' + qt(-c);
    return qt(c) + (k > 0 ? '+' : '-') + coefV(Math.abs(k), v);
  }

  /* Recta y=mx+n con el termino en x DELANTE, como en la teoria del tema. */
  function lineT(m, n) {
    m = nz(m); n = nz(n);
    if (m === 0) return qt(n);
    if (n === 0) return coefV(m, 'x');
    return coefV(m, 'x') + (n > 0 ? '+' : '-') + qt(Math.abs(n));
  }

  /* Limpia notación KaTeX en las etiquetas de los SVG. */
  function plain(s) {
    return window.mxNota(s)
      .replace(/\\d?frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2')
      .replace(/\\left|\\right/g, '')
      .replace(/\{,\}/g, ',')
      .replace(/\\cdot/g, '·')
      .replace(/\\circ/g, '∘')
      .replace(/\\sin/g, 'sin ').replace(/\\cos/g, 'cos ').replace(/\\ln/g, 'ln ')
      .replace(/\\[a-zA-Z]+/g, '')
      .replace(/[{}$^_]/g, '');
  }

  /* ===================================================================
     3. ARBOL DE EXPRESIONES
     Nodos: {k:'n',v[,s]} {k:'x'} {k:'neg',a} {k:'+',a,b} {k:'-',a,b}
            {k:'*',a,b} {k:'/',a,b} {k:'^',a,b} {k:'f',n,a}
     Las constantes e y pi son {k:'n'} con simbolo s: se calculan como
     numeros, pero se escriben como e y \pi.
     =================================================================== */

  function N(v) { return { k: 'n', v: v }; }
  function XV() { return { k: 'x' }; }
  function esNum(a) { return a.k === 'n' && !a.s; }
  function isN(a, v) {
    return !!a && esNum(a) && (v === undefined || Math.abs(a.v - v) < 1e-12);
  }

  function neg(a) {
    if (esNum(a)) return N(-a.v);
    if (a.k === 'neg') return a.a;
    return { k: 'neg', a: a };
  }
  function add(a, b) {
    if (isN(a, 0)) return b;
    if (isN(b, 0)) return a;
    if (esNum(a) && esNum(b)) return N(a.v + b.v);
    if (b.k === 'neg') return sub(a, b.a);
    return { k: '+', a: a, b: b };
  }
  function sub(a, b) {
    if (isN(b, 0)) return a;
    if (esNum(a) && esNum(b)) return N(a.v - b.v);
    if (isN(a, 0)) return neg(b);
    if (b.k === 'neg') return add(a, b.a);
    return { k: '-', a: a, b: b };
  }
  function mul(a, b) {
    if (isN(a, 0) || isN(b, 0)) return N(0);
    if (isN(a, 1)) return b;
    if (isN(b, 1)) return a;
    if (esNum(a) && esNum(b)) return N(a.v * b.v);
    if (isN(a, -1)) return neg(b);
    if (isN(b, -1)) return neg(a);
    if ((esNum(b) && !esNum(a)) || (b.s && !a.s && a.k !== 'n')) return { k: '*', a: b, b: a };
    return { k: '*', a: a, b: b };
  }
  function dv(a, b) {
    if (isN(a, 0) && !isN(b, 0)) return N(0);
    if (isN(b, 1)) return a;
    if (esNum(a) && esNum(b) && Math.abs(b.v) > 1e-12) return N(a.v / b.v);
    return { k: '/', a: a, b: b };
  }
  function pw(a, b) {
    if (isN(b, 0)) return N(1);
    if (isN(b, 1)) return a;
    if (esNum(a) && esNum(b) && isFinite(Math.pow(a.v, b.v))) return N(Math.pow(a.v, b.v));
    return { k: '^', a: a, b: b };
  }
  function fnode(n, a) { return { k: 'f', n: n, a: a }; }

  /* ---------- funciones elementales admitidas ---------- */

  var FUNCS = {
    sqrt: 1, raiz: 1, ln: 1, log: 1, log10: 1, exp: 1,
    sin: 1, sen: 1, cos: 1, tan: 1, tg: 1,
    asin: 1, acos: 1, atan: 1, arctg: 1, abs: 1
  };

  var FTEX = {
    sqrt: '\\sqrt', raiz: '\\sqrt', ln: '\\ln', log: '\\log', log10: '\\log',
    exp: 'e^', sin: '\\sin', sen: '\\sin', cos: '\\cos', tan: '\\tan', tg: '\\tan',
    asin: '\\arcsin', acos: '\\arccos', atan: '\\arctan', arctg: '\\arctan', abs: '\\operatorname{abs}'
  };

  function applyF(n, v) {
    switch (n) {
      case 'sqrt': case 'raiz': return Math.sqrt(v);
      case 'ln': return Math.log(v);
      case 'log': case 'log10': return Math.log(v) / Math.LN10;
      case 'exp': return Math.exp(v);
      case 'sin': case 'sen': return Math.sin(v);
      case 'cos': return Math.cos(v);
      case 'tan': case 'tg': return Math.tan(v);
      case 'asin': return Math.asin(v);
      case 'acos': return Math.acos(v);
      case 'atan': case 'arctg': return Math.atan(v);
      case 'abs': return Math.abs(v);
    }
    return NaN;
  }

  /* ---------- analizador lexico ---------- */

  function tokenize(src) {
    var s = window.mxAlias(src).replace(/\s+/g, '').replace(/−/g, '-').replace(/[·×]/g, '*')
      .replace(/²/g, '^2').replace(/³/g, '^3').replace(/π/g, 'pi').replace(/√\(/g, 'sqrt(');
    /* La coma decimal se admite, pero solo entre digitos. */
    s = s.replace(/(\d),(\d)/g, '$1.$2');
    var toks = [], i = 0, c, j;
    while (i < s.length) {
      c = s.charAt(i);
      if (c >= '0' && c <= '9' || c === '.') {
        j = i;
        while (j < s.length && (s.charAt(j) >= '0' && s.charAt(j) <= '9' || s.charAt(j) === '.')) j++;
        toks.push({ t: 'num', v: parseFloat(s.slice(i, j)) });
        i = j;
      } else if (/[a-zA-Z]/.test(c)) {
        j = i;
        while (j < s.length && /[a-zA-Z0-9]/.test(s.charAt(j))) j++;
        toks.push({ t: 'id', v: s.slice(i, j).toLowerCase() });
        i = j;
      } else if ('+-*/^()'.indexOf(c) >= 0) {
        toks.push({ t: c });
        i++;
      } else {
        throw new Error('the character “' + c + '” is not allowed. Use only digits, x, + − * / ^ ( ) and function names.');
      }
    }
    return toks;
  }

  /* ---------- analizador sintactico descendente ---------- */

  function parse(src) {
    var toks = tokenize(src), p = 0;

    function peek() { return toks[p]; }
    function eat(t) {
      if (toks[p] && toks[p].t === t) { p++; return true; }
      return false;
    }
    function need(t) {
      if (!eat(t)) throw new Error('missing “' + t + '” in the expression.');
    }
    function startsAtom() {
      var q = peek();
      return !!q && (q.t === 'num' || q.t === 'id' || q.t === '(');
    }

    function expr() {
      var a = term();
      for (;;) {
        if (eat('+')) a = add(a, term());
        else if (eat('-')) a = sub(a, term());
        else return a;
      }
    }
    function term() {
      var a = unary();
      for (;;) {
        if (eat('*')) a = mul(a, unary());
        else if (eat('/')) a = dv(a, unary());
        else if (startsAtom()) a = mul(a, unary());   /* producto implicito: 2x, 3(x+1) */
        else return a;
      }
    }
    function unary() {
      if (eat('-')) return neg(unary());
      if (eat('+')) return unary();
      return power();
    }
    function power() {
      var a = atom();
      if (eat('^')) return pw(a, unary());
      return a;
    }
    function atom() {
      var q = peek();
      if (!q) throw new Error('the expression ends prematurely.');
      if (eat('(')) { var e = expr(); need(')'); return e; }
      if (q.t === 'num') { p++; return N(q.v); }
      if (q.t === 'id') {
        p++;
        if (q.v === 'x') return XV();
        if (q.v === 'pi') return { k: 'n', v: Math.PI, s: '\\pi' };
        if (q.v === 'e') return { k: 'n', v: Math.E, s: 'e' };
        if (FUNCS[q.v]) {
          need('(');
          var arg = expr();
          need(')');
          return fnode(q.v, arg);
        }
        throw new Error('unknown symbol “' + q.v + '”. Write the variable as x and use * to multiply, for example x*sin(x).');
      }
      throw new Error('unexpected “' + q.t + '” here.');
    }

    var out = expr();
    if (p < toks.length) throw new Error('there is something extra at the end of the expression.');
    return out;
  }

  /* ---------- evaluacion ---------- */

  function ev(a, x) {
    switch (a.k) {
      case 'n': return a.v;
      case 'x': return x;
      case 'neg': return -ev(a.a, x);
      case '+': return ev(a.a, x) + ev(a.b, x);
      case '-': return ev(a.a, x) - ev(a.b, x);
      case '*': return ev(a.a, x) * ev(a.b, x);
      case '/': return ev(a.a, x) / ev(a.b, x);
      case '^': return Math.pow(ev(a.a, x), ev(a.b, x));
      case 'f': return applyF(a.n, ev(a.a, x));
    }
    return NaN;
  }

  /* ---------- sustitución de x por otro arbol ---------- */

  function subst(a, r) {
    switch (a.k) {
      case 'n': return a;
      case 'x': return r;
      case 'neg': return neg(subst(a.a, r));
      case '+': return add(subst(a.a, r), subst(a.b, r));
      case '-': return sub(subst(a.a, r), subst(a.b, r));
      case '*': return mul(subst(a.a, r), subst(a.b, r));
      case '/': return dv(subst(a.a, r), subst(a.b, r));
      case '^': return pw(subst(a.a, r), subst(a.b, r));
      case 'f': return fnode(a.n, subst(a.a, r));
    }
    return a;
  }

  /* ---------- derivada simbolica ---------- */

  function dfun(n, u) {
    switch (n) {
      case 'sqrt': case 'raiz': return dv(N(1), mul(N(2), fnode('sqrt', u)));
      case 'ln': return dv(N(1), u);
      case 'log': case 'log10': return dv(N(1), mul(u, fnode('ln', N(10))));
      case 'exp': return fnode('exp', u);
      case 'sin': case 'sen': return fnode('cos', u);
      case 'cos': return neg(fnode('sin', u));
      case 'tan': case 'tg': return dv(N(1), pw(fnode('cos', u), N(2)));
      case 'asin': return dv(N(1), fnode('sqrt', sub(N(1), pw(u, N(2)))));
      case 'acos': return neg(dv(N(1), fnode('sqrt', sub(N(1), pw(u, N(2))))));
      case 'atan': case 'arctg': return dv(N(1), add(N(1), pw(u, N(2))));
      case 'abs':
        throw new Error('this applet does not apply differentiation rules to the absolute value.');
    }
    throw new Error('cannot differentiate “' + n + '”.');
  }

  function D(a) {
    switch (a.k) {
      case 'n': return N(0);
      case 'x': return N(1);
      case 'neg': return neg(D(a.a));
      case '+': return add(D(a.a), D(a.b));
      case '-': return sub(D(a.a), D(a.b));
      case '*': return add(mul(D(a.a), a.b), mul(a.a, D(a.b)));
      case '/': return dv(sub(mul(D(a.a), a.b), mul(a.a, D(a.b))), pw(a.b, N(2)));
      case 'f': return mul(dfun(a.n, a.a), D(a.a));
      case '^':
        if (a.b.k === 'n') {
          /* potencial: n * u^(n-1) * u' */
          return mul(mul(a.b.s ? a.b : N(a.b.v), pw(a.a, a.b.s ? sub(a.b, N(1)) : N(a.b.v - 1))), D(a.a));
        }
        if (a.a.k === 'n') {
          /* exponencial: a^u * ln a * u'  (con base e no aparece ln e) */
          if (a.a.s === 'e') return mul(a, D(a.b));
          return mul(mul(a, fnode('ln', a.a.s ? a.a : N(a.a.v))), D(a.b));
        }
        /* general: u^v * (v' ln u + v u'/u) */
        return mul(pw(a.a, a.b),
          add(mul(D(a.b), fnode('ln', a.a)), dv(mul(a.b, D(a.a)), a.a)));
    }
    throw new Error('non-derivable expression.');
  }

  /* ---------- simplificacion por reconstruccion ---------- */

  function simp(a) {
    var r;
    switch (a.k) {
      case '+': r = add(simp(a.a), simp(a.b)); break;
      case '-': r = sub(simp(a.a), simp(a.b)); break;
      case '*': r = mul(simp(a.a), simp(a.b)); break;
      case '/': r = dv(simp(a.a), simp(a.b)); break;
      case '^': r = pw(simp(a.a), simp(a.b)); break;
      case 'neg': r = neg(simp(a.a)); break;
      case 'f': r = fnode(a.n, simp(a.a)); break;
      default: return a;
    }
    return r;
  }

  function simpN(a, veces) {
    var n = veces || 3;
    for (var i = 0; i < n; i++) a = simp(a);
    return a;
  }

  /* ---------- forma reducida (para ESCRIBIR derivadas) ----------
     Agrupa coeficientes numéricos, junta potencias de la misma base,
     simplifica fracciones y reúne términos semejantes. Así la derivada
     de 3x² se escribe 6x (y no «3·2x»), y la de √(3x+1), 3/(2√(3x+1)). */

  function mcd(a, b) {
    a = Math.abs(a); b = Math.abs(b);
    while (b) { var t = a % b; a = b; b = t; }
    return a || 1;
  }
  function rango(b) { return b.s ? 0 : b.k === 'x' ? 1 : 2; }

  function factores(a, lado, acc) {
    if (a.k === 'neg') { acc.c = -acc.c; factores(a.a, lado, acc); return; }
    if (a.k === '*') { factores(a.a, lado, acc); factores(a.b, lado, acc); return; }
    if (a.k === '/') { factores(a.a, lado, acc); factores(a.b, -lado, acc); return; }
    if (esNum(a)) { if (lado > 0) acc.c *= a.v; else acc.d *= a.v; return; }
    var base = a, e = 1;
    if (a.k === '^' && esNum(a.b)) { base = a.a; e = a.b.v; }
    base = bonito(base);
    if (e === 1 && (base.k === '*' || base.k === '/' || base.k === 'neg')) { factores(base, lado, acc); return; }
    if (Number.isInteger(e) && (base.k === '*' || base.k === '/' || base.k === 'neg')) {
      var sub2 = { c: 1, d: 1, f: {}, orden: [] };      /* (2x)^2 = 4x^2 */
      factores(base, 1, sub2);
      var cc = Math.pow(sub2.c, e), cd = Math.pow(sub2.d, e);
      if (lado > 0) { acc.c *= cc; acc.d *= cd; } else { acc.c *= cd; acc.d *= cc; }
      sub2.orden.forEach(function (k2) {
        if (!acc.f[k2]) { acc.f[k2] = { b: sub2.f[k2].b, e: 0 }; acc.orden.push(k2); }
        acc.f[k2].e += lado * e * sub2.f[k2].e;
      });
      return;
    }
    if (base.k === '^' && esNum(base.b) && Number.isInteger(e)) { e *= base.b.v; base = base.a; }
    if (base.k === 'f' && (base.n === 'sqrt' || base.n === 'raiz') && Number.isInteger(e)) { e *= 0.5; base = base.a; }
    if (esNum(base)) {
      var v = Math.pow(base.v, e);
      if (lado > 0) acc.c *= v; else acc.d *= v;
      return;
    }
    var k = tex(base);
    if (!acc.f[k]) { acc.f[k] = { b: base, e: 0 }; acc.orden.push(k); }
    acc.f[k].e += lado * e;
  }
  function potFactor(base, e) {
    if (e === 1) return base;
    if (e === 0.5) return fnode('sqrt', base);
    return { k: '^', a: base, b: N(e) };
  }
  function encadena(lista) {
    var r = lista[0];
    for (var i = 1; i < lista.length; i++) r = { k: '*', a: r, b: lista[i] };
    return r;
  }
  function producto(a) {
    var acc = { c: 1, d: 1, f: {}, orden: [] };
    factores(a, 1, acc);
    if (acc.c === 0) return N(0);
    var c = acc.c, d = acc.d, num = [], den = [];
    acc.orden.slice().sort(function (p, q) { return rango(acc.f[p].b) - rango(acc.f[q].b); })
      .forEach(function (k) {
        var it = acc.f[k];
        if (Math.abs(it.e) < 1e-12) return;
        (it.e > 0 ? num : den).push(potFactor(it.b, Math.abs(it.e)));
      });
    /* coeficiente como fracción irreducible si hay denominador */
    if ((den.length || d !== 1) && !Number.isInteger(c)) {
      for (var q = 2; q <= 48; q++) {
        if (Math.abs(c * q - Math.round(c * q)) < 1e-9) { c = Math.round(c * q); d *= q; break; }
      }
    }
    if (Number.isInteger(c) && Number.isInteger(d)) { var g = mcd(c, d); c /= g; d /= g; }
    else { c = c / d; d = 1; }
    if (d < 0) { c = -c; d = -d; }
    var signo = c < 0 ? -1 : 1; c = Math.abs(c);
    var np = num.length ? encadena(num) : null;
    var arriba = np ? (c === 1 ? np : { k: '*', a: N(c), b: np }) : N(c);
    var r = arriba;
    if (den.length || d !== 1) {
      var dp = den.length ? encadena(den) : null;
      r = { k: '/', a: arriba, b: dp ? (d === 1 ? dp : { k: '*', a: N(d), b: dp }) : N(d) };
    }
    return signo < 0 ? { k: 'neg', a: r } : r;
  }
  function terminos(a, s, out) {
    if (a.k === '+') { terminos(a.a, s, out); terminos(a.b, s, out); return; }
    if (a.k === '-') { terminos(a.a, s, out); terminos(a.b, -s, out); return; }
    if (a.k === 'neg') { terminos(a.a, -s, out); return; }
    var t = bonito(a);
    if (t.k === 'neg') { s = -s; t = t.a; }
    if (t.k === '+' || t.k === '-') { terminos(t, s, out); return; }
    var c = s, nodo = t;
    if (esNum(t)) { c = s * t.v; nodo = N(1); }
    else if (t.k === '*' && esNum(t.a)) { c = s * t.a.v; nodo = t.b; }
    else if (t.k === '/' && esNum(t.a)) { c = s * t.a.v; nodo = { k: '/', a: N(1), b: t.b }; }
    else if (t.k === '/' && t.a.k === '*' && esNum(t.a.a)) { c = s * t.a.a.v; nodo = { k: '/', a: t.a.b, b: t.b }; }
    var k = esNum(nodo) ? '' : tex(nodo);
    var it = out.mapa[k];
    if (!it) { it = out.mapa[k] = { c: 0, nodo: nodo }; out.lista.push(it); }
    it.c += c;
  }
  function suma(a) {
    var out = { mapa: {}, lista: [] };
    terminos(a, 1, out);
    var r = null;
    out.lista.forEach(function (it) {
      var c = nz(it.c);
      if (!c) return;
      var m = Math.abs(c), t;
      if (esNum(it.nodo)) t = N(m);
      else if (m === 1) t = it.nodo;
      else if (it.nodo.k === '/') t = { k: '/', a: isN(it.nodo.a, 1) ? N(m) : { k: '*', a: N(m), b: it.nodo.a }, b: it.nodo.b };
      else t = { k: '*', a: N(m), b: it.nodo };
      if (!r) r = c < 0 ? { k: 'neg', a: t } : t;
      else r = { k: c < 0 ? '-' : '+', a: r, b: t };
    });
    return r || N(0);
  }
  function bonito(a) {
    switch (a.k) {
      case '+': case '-': return suma(a);
      case 'neg': case '*': case '/': return producto(a);
      case '^':
        var b = bonito(a.a), e = bonito(a.b);
        if (esNum(e)) return producto({ k: '^', a: b, b: e });
        return { k: '^', a: b, b: e };
      case 'f': return fnode(a.n, bonito(a.a));
    }
    return a;
  }

  /* polinomios: se desarrollan para escribir la derivada como en clase */
  function conv(p, q) {
    var r = [], i, j;
    for (i = 0; i < p.length + q.length - 1; i++) r.push(0);
    for (i = 0; i < p.length; i++) for (j = 0; j < q.length; j++) r[i + j] += p[i] * q[j];
    return r;
  }
  function poli(a) {
    var p, q, r, i, s;
    switch (a.k) {
      case 'n': return a.s ? null : [a.v];
      case 'x': return [0, 1];
      case 'neg': p = poli(a.a); return p && p.map(function (v) { return -v; });
      case '+': case '-':
        p = poli(a.a); q = poli(a.b);
        if (!p || !q) return null;
        s = a.k === '+' ? 1 : -1; r = [];
        for (i = 0; i < Math.max(p.length, q.length); i++) r.push((p[i] || 0) + s * (q[i] || 0));
        return r;
      case '*':
        p = poli(a.a); q = poli(a.b);
        return p && q && p.length + q.length < 16 ? conv(p, q) : null;
      case '/':
        p = poli(a.a); q = poli(a.b);
        return p && q && q.length === 1 && q[0] ? p.map(function (v) { return v / q[0]; }) : null;
      case '^':
        if (!esNum(a.b) || !Number.isInteger(a.b.v) || a.b.v < 0 || a.b.v > 8) return null;
        p = poli(a.a); r = [1];
        for (i = 0; p && i < a.b.v && r.length < 16; i++) r = conv(r, p);
        return p && r.length < 16 ? r : null;
    }
    return null;
  }
  function dePoli(c) {
    var r = null, grados = [];
    for (var g = c.length - 1; g >= 0; g--) if (nz(Math.round(c[g] * 1e10) / 1e10)) grados.push(g);
    /* «1 − x²» mejor que «−x² + 1» */
    if (grados.length === 2 && c[grados[0]] < 0 && c[grados[1]] > 0) grados.reverse();
    for (var j = 0; j < grados.length; j++) {
      var i = grados[j], v = Math.round(c[i] * 1e10) / 1e10;
      var m = Math.abs(v), mon = i === 0 ? null : i === 1 ? XV() : { k: '^', a: XV(), b: N(i) };
      var t = !mon ? N(m) : m === 1 ? mon : { k: '*', a: N(m), b: mon };
      if (!r) r = v < 0 ? { k: 'neg', a: t } : t;
      else r = { k: v < 0 ? '-' : '+', a: r, b: t };
    }
    return r || N(0);
  }
  /* ¿hay productos o potencias de sumas que desarrollar? Si no, se respeta
     el orden de los sumandos de la función original. */
  function porDesarrollar(a) {
    var suma = function (t) { return t.k === '+' || t.k === '-'; };
    switch (a.k) {
      case '*': return suma(a.a) || suma(a.b) || porDesarrollar(a.a) || porDesarrollar(a.b);
      case '^': return suma(a.a) || porDesarrollar(a.a);
      case '+': case '-': return porDesarrollar(a.a) || porDesarrollar(a.b);
      case '/': return porDesarrollar(a.a);
      case 'neg': return porDesarrollar(a.a);
    }
    return false;
  }
  function desarrolla(a) {
    var p;
    if (a.k === '+' || a.k === '-') { p = porDesarrollar(a) && poli(a); return p ? dePoli(p) : a; }
    if (a.k === 'neg') { var d = desarrolla(a.a); return d.k === 'neg' ? d.a : { k: 'neg', a: d }; }
    if (a.k === '/' && (a.a.k === '+' || a.a.k === '-' || a.a.k === '*')) {
      p = poli(a.a);
      if (p) {
        var n = dePoli(p);
        if (isN(n, 0)) return N(0);
        return n.k === 'neg' ? { k: 'neg', a: { k: '/', a: n.a, b: a.b } } : { k: '/', a: n, b: a.b };
      }
    }
    return a;
  }

  /* ---------- salida en LaTeX ---------- */

  function pr(a) {
    if (a.k === '+' || a.k === '-' || a.k === 'neg') return 1;
    if (a.k === '*') return 2;
    if (a.k === '/') return 3;
    if (a.k === '^') return 4;
    return 5;
  }

  function wrap(a, p) {
    var s = tex(a);
    return pr(a) < p ? '\\left(' + s + '\\right)' : s;
  }

  function baseTex(a) {
    if (a.k === 'x') return 'x';
    if (a.k === 'n' && a.s) return a.s;
    if (a.k === 'n' && a.v >= 0 && qt(a.v).indexOf('frac') < 0) return qt(a.v);
    return '\\left(' + tex(a) + '\\right)';
  }

  function mulTex(a) {
    var L = a.a, R = a.b;
    if (esNum(L) && R.k === '/') return tex({ k: '/', a: mul(L, R.a), b: R.b });
    var r = wrap(R, 2);
    if (isN(L, -1)) return '-' + r;
    var l = wrap(L, 2);
    var potX = L.k === 'x' || (L.k === '^' && L.a.k === 'x');
    var expo = (L.k === '^' && L.a.s === 'e') || (L.k === 'f' && L.n === 'exp');
    var izq = esNum(L) || !!L.s || potX || (expo && R.k === 'f') || (L.k === '^' && R.k === 'f' && R.n === 'ln' && R.a.k === 'n');
    var bien = /^(x|e\^|e(?![a-z])|\\pi|\\sqrt|\\left\(|\\sin|\\cos|\\tan|\\ln|\\log|\\arc|\\operatorname)/.test(r);
    if (izq && bien && !(potX && r.charAt(0) === 'x')) {
      return l + (/\\[a-zA-Z]+$/.test(l) ? ' ' : '') + r;
    }
    return l + '\\cdot ' + r;
  }

  function fTex(a) {
    var n = a.n, inner = tex(a.a);
    if (n === 'sqrt' || n === 'raiz') return '\\sqrt{' + inner + '}';
    if (n === 'exp') return 'e^{' + inner + '}';
    if (n === 'abs') return '\\left|' + inner + '\\right|';
    if (a.a.k === 'x') return FTEX[n] + ' x';
    if (a.a.k === 'n' && (a.a.s || a.a.v > 0) && tex(a.a).indexOf('frac') < 0) return FTEX[n] + ' ' + tex(a.a);
    return FTEX[n] + '\\left(' + inner + '\\right)';
  }

  function tex(a) {
    switch (a.k) {
      case 'n': return a.s ? a.s : qt(a.v);
      case 'x': return 'x';
      case 'neg': return '-' + wrap(a.a, 2);
      case '+':
        if (esNum(a.b) && a.b.v < 0) return tex(a.a) + '-' + qt(-a.b.v);
        return tex(a.a) + '+' + wrap(a.b, 1);
      case '-':
        if (esNum(a.b) && a.b.v < 0) return tex(a.a) + '+' + qt(-a.b.v);
        return tex(a.a) + '-' + wrap(a.b, 2);
      case '*': return mulTex(a);
      case '/': return '\\dfrac{' + tex(a.a) + '}{' + tex(a.b) + '}';
      case '^':
        if (a.a.k === 'f' && /^(sin|sen|cos|tan|tg)$/.test(a.a.n) && esNum(a.b) && Number.isInteger(a.b.v) && a.b.v > 1) {
          return FTEX[a.a.n] + '^{' + a.b.v + '}' + (a.a.a.k === 'x' ? ' x' : '\\left(' + tex(a.a.a) + '\\right)');
        }
        return baseTex(a.a) + '^{' + tex(a.b).replace(/\\dfrac/g, '\\tfrac') + '}';
      case 'f': return fTex(a);
    }
    return '?';
  }
  /* derivadas y funciones compuestas: primero se reducen */
  function dtex(a) { return tex(desarrolla(bonito(a))); }

  /* ---------- utilidades de analisis numerico ---------- */

  function dnum(f, x, h) {
    h = h || 1e-6;
    return (f(x + h) - f(x - h)) / (2 * h);
  }

  function fnOf(ast) { return function (x) { return ev(ast, x); }; }

  /* Lee una función del campo y devuelve {ast, f, tx, dast, df, dtx}. */
  function readF(root, role, def) {
    var src = readS(root, role, def);
    var el = root.querySelector('[data-role="' + role + '"]');
    var nombre = el && el.getAttribute('data-nombre');
    if (!String(src).replace(/\s/g, '')) {
      throw new Error('type a function in the box' + (nombre ? ' “' + nombre + '”' : '') + '.');
    }
    var ast = simpN(parse(src));
    var out = { src: src, ast: ast, f: fnOf(ast), tx: tex(ast) };
    try {
      out.dast = simpN(D(ast));
      out.df = fnOf(out.dast);
      out.dtx = dtex(out.dast);
    } catch (e) {
      out.dast = null;
      out.df = function (x) { return dnum(out.f, x); };
      out.dtx = null;
      out.derr = e.message;
    }
    return out;
  }

  /* ---------- derivabilidad en un punto ----------
     Devuelve {ok, fa, m, izq, der, motivo}. motivo: 'nodef', 'salto',
     'borde', 'vertical' o 'pico'. */
  function analizaPunto(F, a) {
    var fa = F.f(a);
    if (!isFinite(fa)) return { ok: false, fa: fa, motivo: 'nodef' };
    /* a 10^-12: así una tangente vertical (raíz cúbica) no parece un salto */
    var fi = F.f(a - 1e-12), fd = F.f(a + 1e-12), tol = 1e-3 * (1 + Math.abs(fa));
    if ((isFinite(fi) && Math.abs(fi - fa) > tol) || (isFinite(fd) && Math.abs(fd - fa) > tol)) {
      return { ok: false, fa: fa, motivo: 'jump' };
    }
    function lateral(s) {
      function q(h) { var v = F.f(a + s * h); return isFinite(v) ? (v - fa) / (s * h) : NaN; }
      var v1 = q(1e-4), v2 = q(1e-6), v3 = q(1e-8);
      if (isNaN(v2)) return NaN;
      if (Math.abs(v3) > 50 && Math.abs(v3) > 2 * Math.abs(v2) && Math.abs(v2) > 2 * Math.abs(v1)) {
        return v3 > 0 ? Infinity : -Infinity;
      }
      return v2;
    }
    var izq = lateral(-1), der = lateral(1);
    var r = { ok: false, fa: fa, izq: izq, der: der };
    if (isNaN(izq) || isNaN(der)) { r.motivo = 'borde'; return r; }
    if (!isFinite(izq) || !isFinite(der)) { r.motivo = 'vertical'; return r; }
    if (Math.abs(izq - der) > 1e-3 * (1 + Math.abs(der))) { r.motivo = 'pico'; return r; }
    var m = F.dast ? F.df(a) : NaN;
    r.ok = true;
    r.m = isFinite(m) && Math.abs(m - der) < 1e-2 * (1 + Math.abs(m)) ? m : Math.round((izq + der) / 2 * 1e4) / 1e4;
    r.exacta = isFinite(m);
    return r;
  }
  function porQueNo(P, a) {
    var x = T('x=' + qt(a));
    switch (P.motivo) {
      case 'nodef': return T('f') + ' is not defined at ' + x + ', so it cannot be differentiated there.';
      case 'jump': return T('f') + ' is not continuous at ' + x + ', so it is not differentiable.';
      case 'borde': return x + ' is at the edge of the domain (the function only exists on one side): ' +
        T('f') + ' is not differentiable there.';
      case 'vertical': return 'the slope becomes infinite at ' + x + ' (vertical tangent): ' +
        T('f') + ' is not differentiable there.';
      default: return 'the one-sided slopes do not match at ' + x + ' (from the left ' +
        T(nt(P.izq, 3)) + ', from the right ' + T(nt(P.der, 3)) + '): there is a corner and ' + T('f') + ' is not differentiable.';
    }
  }

  /* Puntos de (a,b) donde la función se rompe: polos, huecos y bordes del dominio. */
  function cortesDominio(f, a, b) {
    var xs = [], i, d, q;
    for (i = 0; i <= 2000; i++) xs.push(a + (b - a) * i / 2000);
    for (d = 1; d <= 10; d++) {
      if ((b - a) * d > 400) break;
      for (q = Math.ceil(a * d); q <= b * d; q++) xs.push(q / d);
    }
    xs.sort(function (u, v) { return u - v; });
    var ys = xs.map(f), cortes = [];
    function mete(c) {
      var r = Math.round(c * 1e6) / 1e6;
      if (Math.abs(r - c) < 2e-6) c = r === 0 ? 0 : r;
      if (c > a + 1e-9 && c < b - 1e-9 && !cortes.some(function (z) { return Math.abs(z - c) < (b - a) / 900; })) cortes.push(c);
    }
    for (i = 0; i < xs.length; i++) {
      if (!isFinite(ys[i]) && i > 0 && i < xs.length - 1 && isFinite(ys[i - 1]) && isFinite(ys[i + 1])) mete(xs[i]);
    }
    for (i = 1; i < xs.length; i++) {
      var u = xs[i - 1], v = xs[i], fu = ys[i - 1], fv = ys[i], j, m;
      if (v - u < 1e-12) continue;
      if (isFinite(fu) !== isFinite(fv)) {
        var dentro = isFinite(fu) ? u : v, fuera = isFinite(fu) ? v : u;
        for (j = 0; j < 60; j++) { m = (dentro + fuera) / 2; if (isFinite(f(m))) dentro = m; else fuera = m; }
        mete((dentro + fuera) / 2);
      } else if (isFinite(fu) && fu * fv < 0) {
        var lo = u, hi = v;
        for (j = 0; j < 60; j++) {
          m = (lo + hi) / 2;
          var fm = f(m);
          if (!isFinite(fm)) break;
          if (fm * f(lo) <= 0) hi = m; else lo = m;
        }
        m = (lo + hi) / 2;
        if (!isFinite(f(m)) || Math.abs(f(m)) > 1e6) mete(m);
      }
    }
    return cortes.sort(function (u, v) { return u - v; });
  }

  /* ===================================================================
     4. FIGURAS SVG (núcleo común MX.grafica)
     =================================================================== */

  var COLORES = { '#059669': '#2e7d32', '#b45309': '#e07b00', '#7c3aed': '#7b3fa0', '#93c5fd': '#90b8e8' };
  function color(c) { return c && COLORES[c] ? COLORES[c] : c; }

  /* plot({h,xmin,xmax,ymin,ymax,curves,segs,pts,caption,cero,iguales,nx,ny}) */
  function plot(o) {
    var xmin = o.xmin, xmax = o.xmax;
    var curves = o.curves || [], segs = o.segs || [], pts = o.pts || [];
    var ymin = o.ymin, ymax = o.ymax, i, c, t, v;

    if (ymin === undefined || ymax === undefined) {
      var vals = [];
      for (i = 0; i <= 240; i++) {
        t = xmin + (xmax - xmin) * i / 240;
        for (c = 0; c < curves.length; c++) {
          v = curves[c].f(t);
          if (isFinite(v) && Math.abs(v) < 1e6) vals.push(v);
        }
      }
      vals.sort(function (u, w) { return u - w; });
      var lo = vals.length ? vals[0] : Infinity, hi = vals.length ? vals[vals.length - 1] : -Infinity;
      if (vals.length > 20) {
        /* si hay una asíntota, los valores enormes no deben aplastar la figura */
        var q1 = vals[Math.floor(0.1 * (vals.length - 1))], q9 = vals[Math.floor(0.9 * (vals.length - 1))], r = q9 - q1;
        if (r > 0 && hi - lo > 5 * r) { lo = Math.max(lo, q1 - r); hi = Math.min(hi, q9 + r); }
      }
      pts.forEach(function (p) {
        if (isFinite(p.y) && Math.abs(p.y) < 1e6) { if (p.y < lo) lo = p.y; if (p.y > hi) hi = p.y; }
      });
      segs.forEach(function (g) {
        [g.y1, g.y2].forEach(function (y) {
          if (isFinite(y) && Math.abs(y) < 1e6 && vals.length === 0) { if (y < lo) lo = y; if (y > hi) hi = y; }
        });
      });
      if (!isFinite(lo) || !isFinite(hi)) { lo = -1; hi = 1; }
      if (o.cero) { lo = Math.min(lo, 0); hi = Math.max(hi, 0); }
      if (hi - lo < 1e-9) { lo -= 1; hi += 1; }
      var pad = (hi - lo) * 0.12;
      ymin = lo - pad; ymax = hi + pad;
    }

    /* huecos evitables: la función no existe pero el límite sí; se marcan con un punto vacío */
    var vacios = [];
    curves.forEach(function (cu) {
      var k, x, l, r;
      for (k = Math.ceil(xmin * 12); k <= xmax * 12; k++) {
        x = k / 12;
        if (isFinite(cu.f(x))) continue;
        l = cu.f(x - 1e-6); r = cu.f(x + 1e-6);
        if (isFinite(l) && isFinite(r) && Math.abs(l) < 1e5 && Math.abs(l - r) < 1e-3 * (1 + Math.abs(l)) &&
            Math.abs(l - cu.f(x - 1e-4)) < 1e-2 * (1 + Math.abs(l)) &&
            !pts.some(function (p) { return Math.abs(p.x - x) < 1e-6 && Math.abs(p.y - (l + r) / 2) < 1e-3; })) {
          vacios.push({ x: x, y: (l + r) / 2, color: color(cu.color), open: true });
        }
      }
    });

    return window.MX.grafica({
      H: o.h, x0: xmin, x1: xmax, y0: ymin, y1: ymax, iguales: o.iguales, nx: o.nx, ny: o.ny,
      curvas: curves.map(function (cu) { return { f: cu.f, color: color(cu.color), w: cu.width, dash: cu.dash }; }),
      segs: segs.map(function (g) { return { x1: g.x1, y1: g.y1, x2: g.x2, y2: g.y2, color: color(g.color), w: g.width, dash: g.dash }; }),
      vlines: (o.vlines || []).map(function (v) { return { x: v.x, color: color(v.color) }; }),
      pts: vacios.concat(pts.map(function (p) {
        return { x: p.x, y: p.y, color: color(p.color), r: p.r, open: p.open, label: p.label ? plain(p.label) : null };
      })),
      pie: o.caption, alt: plain(o.caption || 'applet figure')
    });
  }

  /* ===================================================================
     5. ESQUELETO DE APPLET
     =================================================================== */

  function errBox(m) { return '<div class="ap-err">Warning: ' + m + '</div>'; }
  function step(h) { return '<div class="ap-step">' + h + '</div>'; }
  /* resultado destacado, con el mismo formato que los applets de 2.º */
  function destaca(valor, etiqueta) {
    return '<div class="ap-res"><span class="ap-res-num">' + valor + '</span><span class="ap-res-lab">' + etiqueta + '</span></div>';
  }
  function warnStep(h) { return '<div class="ap-step ap-warn">' + h + '</div>'; }
  function key(t) { return '<span class="ap-key">' + t + '</span>'; }
  function ok(t) { return '<span class="ap-ok">' + t + '</span>'; }
  function bad(t) { return '<span class="ap-bad">' + t + '</span>'; }
  function note(t) { return '<span class="ap-note">' + t + '</span>'; }
  function chip(t) { return '<span class="ap-chip">' + t + '</span>'; }

  function rowText(role, label, value) {
    return '<div class="ap-row"><label class="ap-lab">' + label + '</label>' +
      '<input class="ap-in" type="text" data-role="' + role + '" value="' + value + '"></div>';
  }
  function mini(role, label, value, stp) {
    return '<label class="ap-lab">' + label + '</label>' +
      '<input class="ap-in ap-mini" type="number" data-role="' + role + '" value="' + value +
      '" step="' + (stp === undefined ? 1 : stp) + '">';
  }
  function rng(role, label, min, max, stp, value) {
    return '<div class="ap-row"><label class="ap-lab">' + label + '</label>' +
      '<input type="range" data-role="' + role + '" min="' + min + '" max="' + max +
      '" step="' + stp + '" value="' + value + '"></div>';
  }
  function sel(role, label, opts, def) {
    var o = opts.map(function (p) {
      return '<option value="' + p[0] + '"' + (p[0] === def ? ' selected' : '') + '>' + p[1] + '</option>';
    }).join('');
    return (label ? '<label class="ap-lab">' + label + '</label>' : '') +
      '<select class="ap-sel" data-role="' + role + '">' + o + '</select>';
  }
  function row(inner) { return '<div class="ap-row">' + inner + '</div>'; }

  function shell(node, title, bullets, controls) {
    return window.MX.shell(node, { title: title, bullets: bullets, controls: controls });
  }

  function live(root, out, render) {
    var run = window.MX.live(root, out, render, function (m) {
      return errBox(m || 'please review the data entered.');
    });
    /* los botones de acción (no los ejemplos) vuelven a calcular */
    Array.prototype.forEach.call(root.querySelectorAll('button.ap-chip-accion'), function (el) {
      el.addEventListener('click', function (e) { e.preventDefault(); run(); });
    });
    return run;
  }

  function readS(root, role, def) {
    var el = root.querySelector('[data-role="' + role + '"]');
    return el ? String(el.value) : def;
  }
  /* un campo vacío o mal escrito da un aviso claro, nunca NaN */
  function readN(root, role, def) {
    var el = root.querySelector('[data-role="' + role + '"]');
    return el ? window.MX.lee(el) : def;
  }
  function readInt(root, role, min, max) {
    return window.MX.leeEntero(root.querySelector('[data-role="' + role + '"]'), min, max);
  }
  /* lista de datos: separados por «;», por coma y espacio, o solo por comas */
  function readList(root, role, def) {
    var s = readS(root, role, def).trim();
    var sep = s.indexOf(';') >= 0 ? /\s*;\s*/ : /\s/.test(s) ? /,?\s+/ : /,/;
    return s.split(sep).filter(function (t) { return t !== ''; }).map(function (t) {
      return window.MX.num(t.replace(/,$/, ''), 'value “' + t + '”');
    });
  }

  function tbl(headers, rows) {
    var s = '<table class="ap-tbl"><thead><tr>';
    headers.forEach(function (x) { s += '<th>' + x + '</th>'; });
    s += '</tr></thead><tbody>';
    rows.forEach(function (r) {
      s += '<tr' + (r.mark ? ' class="ap-sel-row"' : '') + '>';
      (r.c || r).forEach(function (x) { s += '<td>' + x + '</td>'; });
      s += '</tr>';
    });
    return s + '</tbody></table>';
  }

  /* ===================================================================
     6. REGISTRO Y ARRANQUE
     =================================================================== */

  var REG = {};
  function reg(k, fn) { REG[k] = fn; }

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-der]'), function (node) {
      if (node.getAttribute('data-der-listo') === '1') return;
      var k = node.getAttribute('data-applet-der');
      node.setAttribute('data-der-listo', '1');
      if (!REG[k]) { node.innerHTML = errBox('there is no applet "' + k + '".'); return; }
      try { REG[k](node); } catch (e) {
        node.innerHTML = errBox('could not mount "' + k + '": ' + (e.message || e));
      }
    });
  }

  /* ===================================================================
     7. APARTADO 1 · TASA DE VARIACION MEDIA
     =================================================================== */

  var SINTAXIS = [
    'Write the function with the variable ' + T('x') + '. The product can be omitted: ' +
    '<code>2x</code> and <code>3(x+1)</code> are both understood.',
    'Powers with <code>^</code>: <code>x^2</code>, <code>x^3-2x</code>. ' +
    'Roots with <code>sqrt(x)</code>. Quotients with <code>/</code>: <code>1/x</code>, <code>(x+1)/(x-2)</code>.',
    'It also accepts <code>ln(x)</code>, <code>log(x)</code>, <code>exp(x)</code>, ' +
    '<code>sin(x)</code>, <code>cos(x)</code>, <code>tan(x)</code>, and the constants <code>pi</code> and <code>e</code>.',
    'If you mix a letter with a function, enter the asterisk: <code>x*sin(x)</code>, not <code>xsin(x)</code>.'
  ];

  function intervalo(u, v) { return '(' + nt(u) + ',\\ ' + nt(v) + ')'; }
  function valor(y, d) { return isFinite(y) ? T(nt(y, d)) : bad('does not exist'); }

  /* ¿es una recta en [a,b]? */
  function esAfin(f, a, b) {
    var ya = f(a), yb = f(b), i;
    if (!isFinite(ya) || !isFinite(yb)) return false;
    for (i = 1; i < 12; i++) {
      var y = f(a + (b - a) * i / 12), r = ya + (yb - ya) * i / 12;
      if (!isFinite(y) || Math.abs(y - r) > 1e-9 * (1 + Math.abs(r))) return false;
    }
    return true;
  }

  /* ---------- Applet · Tasa de variación media ---------- */

  reg('tvm', function (node) {
    var out = shell(node, 'Applet · Average rate of change', [
      'Write a function and an interval ' + T('[a,b]') + '. The applet calculates ' +
      T('\\mathrm{ARC}([a,b])') + ' and draws the secant line.',
      'Try first ' + T('f(x)=3x^{2}-2') + ' on ' + T('[-1,2]') +
      ': you should get ' + T('3') + '. Type <code>3x^2-2</code>, <code>a = -1</code>, <code>b = 2</code>.',
      'Then try ' + T('f(x)=x^{2}+3x') + ' on ' + T('[1,3]') + ': gives ' + T('7') +
      'and the secant is ' + T('y=7x-3') + '.',
      'With a straight line such as <code>3x-4</code> the ARC is the same on every interval. ' +
      'Check it: it is the property that distinguishes first-degree functions.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', '3x^2-2') +
      row(mini('a', 'a', -1, 0.5) + mini('b', 'b', 2, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', '3x^2-2');
      var a = readN(node, 'a', -1), b = readN(node, 'b', 2);
      if (Math.abs(b - a) < 1e-12) return errBox('the interval cannot be a single point: set ' + T('a\\neq b') + '.');
      if (a > b) return errBox('in the interval ' + T('[a,b]') + ' we need ' + T('a\\lt b') + '.');

      var fa = F.f(a), fb = F.f(b);
      if (!isFinite(fa) || !isFinite(fb)) {
        return errBox('the function is not defined at one endpoint of the interval. Change ' + T('a') + ' or ' + T('b') + '.');
      }
      var tvm = (fb - fa) / (b - a);

      var h = step('Function: ' + TD('f(x)=' + F.tx));
      h += step('Values at the endpoints: ' + T('f(' + qt(a) + ')=' + nt(fa)) +
        ' and ' + T('f(' + qt(b) + ')=' + nt(fb)) + '.');
      h += step('Total change (variation): ' +
        TD('\\mathrm{TV}([' + qt(a) + ',' + qt(b) + '])=f(' + qt(b) + ')-f(' + qt(a) + ')=' +
        nt(fb) + '-' + par(fa) + '=' + nt(fb - fa)));
      h += step('Average variation rate: ' +
        TD('\\mathrm{ARC}([' + qt(a) + ',' + qt(b) + '])=\\dfrac{f(' + qt(b) + ')-f(' + qt(a) + ')}{' +
        qt(b) + '-' + par(a) + '}=\\dfrac{' + nt(fb - fa) + '}{' + nt(b - a) + '}=' + nt(tvm)));

      var n0 = fa - tvm * a;
      h += step(key('Secant line: ') + T('y=' + lineT(tvm, n0)) +
        '. Its slope is exactly the ARC.');
      h += destaca(T('\\mathrm{ARC}=' + nt(tvm)), 'slope of the secant line');
      h += step(note('Reading: between ' + T('x=' + qt(a)) + ' and ' + T('x=' + qt(b)) +
        (Math.abs(tvm) < 1e-9 ? ' the function, on average, does not change (the secant is horizontal).'
          : ' the function ' + (tvm > 0 ? 'increases' : 'decreases') + ', on average, ' + num(Math.abs(tvm)) +
          (Math.abs(Math.abs(tvm) - 1) < 1e-9 ? ' unit of ' : ' units of ') + T('y') + ' for each unit of ' + T('x') + '.')));
      if (cortesDominio(F.f, a, b).length) {
        h += warnStep('Careful: the function is not defined on the whole of ' + T('[a,b]') +
          '. The average rate of change only compares the endpoints, and here it does not describe how the function changes.');
      }

      var sp = (b - a) || 1;
      h += plot({
        xmin: a - sp * 0.6, xmax: b + sp * 0.6,
        curves: [{ f: F.f, color: '#2563eb' }],
        segs: [{ x1: a, y1: fa, x2: b, y2: fb, color: '#dc2626', width: 2 },
        { x1: a, y1: fa, x2: b, y2: fa, color: '#059669', dash: '4 3' },
        { x1: b, y1: fa, x2: b, y2: fb, color: '#059669', dash: '4 3' }],
        pts: [{ x: a, y: fa, label: 'A' }, { x: b, y: fb, label: 'B' }],
        caption: 'In blue the function; in red the secant through ' + T('A') + ' and ' + T('B') +
          '; in green the horizontal step ' + T(nt(b - a)) + ' and the vertical change ' + T(nt(fb - fa)) + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · La TVM no es constante ---------- */

  reg('tvmtramos', function (node) {
    var out = shell(node, 'Applet · The ARC interval by interval', [
      'Split the interval ' + T('[a,b]') + ' into ' + T('n') + ' equal subintervals and compare the ARC on each one.',
      'With a straight line, <code>3x-4</code>, every row gives the same value. ' +
      'With <code>x^2-1</code> each subinterval gives a different value: the ARC depends on the subinterval.',
      'Suggested starting values: <code>x^2-1</code>, <code>a = -3</code>, <code>b = 2</code>, <code>n = 5</code>.',
      'Look at the last column: on a parabola the average rate of change of each piece equals the slope of the tangent ' +
      'at its midpoint. With <code>x^3</code> they do not coincide, but they get closer as we increase ' + T('n') + '.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2-1') +
      row(mini('a', 'a', -3, 0.5) + mini('b', 'b', 2, 0.5) + mini('n', 'subintervals n', 5, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2-1');
      var a = readN(node, 'a', -3), b = readN(node, 'b', 2);
      var n = readInt(node, 'n', 1, 24);
      if (a >= b) return errBox('in the interval ' + T('[a,b]') + ' we need ' + T('a\\lt b') + '.');

      var dxv = (b - a) / n, rows = [], vals = [], centro = true, i, x1, x2, y1, y2, t, md;
      for (i = 0; i < n; i++) {
        x1 = a + i * dxv; x2 = i === n - 1 ? b : x1 + dxv;
        y1 = F.f(x1); y2 = F.f(x2);
        t = (y2 - y1) / (x2 - x1);
        md = F.df((x1 + x2) / 2);
        if (isFinite(t)) vals.push(t);
        if (!isFinite(t) || !isFinite(md) || Math.abs(t - md) > 1e-6 * (1 + Math.abs(t))) centro = false;
        rows.push([T('[' + nt(x1) + ',\\ ' + nt(x2) + ']'), valor(y1), valor(y2),
          isFinite(t) ? key(T(nt(t))) : bad('does not exist'), valor(md)]);
      }
      if (!vals.length) return errBox('the function is not defined at the endpoints of any piece.');

      var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
      var h = step('Function: ' + TD('f(x)=' + F.tx));
      h += step('Each subinterval has length ' + T('h=\\dfrac{b-a}{n}=' + nt(dxv)) + '.');
      h += tbl(['Subinterval', T('f') + ' at the start', T('f') + ' at the end',
        T('\\mathrm{ARC}'), T("f'") + ' at the midpoint'], rows);

      if (cortesDominio(F.f, a, b).length) {
        h += warnStep('The function is not defined on the whole of ' + T('[a,b]') + ': the pieces that cross the gap make no sense.');
      } else if (esAfin(F.f, a, b)) {
        h += step(ok('All the ARC values are equal: ' + T(nt(mn)) + '.') +
          ' This always happens with straight lines (linear or constant functions): their slope does not change.');
      } else if (mx - mn < 1e-9) {
        h += step('In this partition the average rates coincide (' + T(nt(mn)) + '), but the function is not a straight line: ' +
          'change ' + T('n') + ' and you will see different values.');
      } else {
        h += warnStep('The ARC values range from ' + T(nt(mn)) + ' to ' + T(nt(mx)) +
          '. They are not constant, so a single number does not describe how the function varies over the whole interval. ' +
          'That is the limitation that forces us to invent the derivative.');
      }
      h += step(note(centro ? 'Here the average rate of change of each piece equals exactly the derivative at its midpoint.'
        : 'The narrower the pieces, the closer each average rate gets to the derivative at the midpoint.'));

      var sp = (b - a) || 1, segs = [];
      for (i = 0; i < n; i++) {
        x1 = a + i * dxv; x2 = x1 + dxv;
        segs.push({ x1: x1, y1: F.f(x1), x2: x2, y2: F.f(x2), color: '#dc2626', width: 1.8 });
      }
      h += plot({
        xmin: a - sp * 0.15, xmax: b + sp * 0.15,
        curves: [{ f: F.f, color: '#2563eb' }],
        segs: segs,
        caption: 'The red polygonal line is the chain of secants. The more pieces, the closer it hugs the blue curve.'
      });
      return h;
    });
  });

  /* ---------- Applet · Velocidad media con datos de tabla ---------- */

  reg('velocidad', function (node) {
    var out = shell(node, 'Applet · Average speed from a table', [
      'There is no formula here: just a table of measurements, like the ones taken by a speed camera or a flight recorder.',
      'Enter the times (in increasing order) and the distances separated by commas, with the same number of values ' +
      'in both rows. If you use a decimal comma, separate the values with “;”.',
      'Starting data: the landing of an aircraft, with time in seconds and distance traveled in meters.',
      'Change the endpoints ' + T('t_{1}') + ' and ' + T('t_{2}') +
      ' to see the average speed on each subinterval. They must be values that appear in the time row.',
      'Guided question: the average speed between ' + T('0') + ' and ' + T('14') +
      ' seconds, does it match the average speed between ' + T('0') + ' and ' + T('6') + '? Why not?'
    ],
      rowText('t', 'times', '0, 2, 4, 6, 8, 10, 12, 14') +
      rowText('d', 'distances', '0, 100, 175, 230, 270, 300, 325, 340') +
      row(mini('t1', 't\u2081', 0, 1) + mini('t2', 't\u2082', 14, 1) +
        sel('u', 'units', [['m/s', 'meters and seconds'], ['km/min', 'kilometers and minutes']], 'm/s'))
    );

    live(node, out, function () {
      var ts = readList(node, 't', '0'), ds = readList(node, 'd', '0'), i;
      if (ts.length < 2) return errBox('at least two times are needed.');
      if (ts.length !== ds.length) {
        return errBox('there are ' + ts.length + ' times and ' + ds.length +
          ' distances. The two rows must have the same number of values.');
      }
      for (i = 1; i < ts.length; i++) {
        if (!(ts[i] > ts[i - 1])) return errBox('the times must be in increasing order, with no repeats.');
      }
      var un = readS(node, 'u', 'm/s') === 'm/s' ? 'm/s' : 'km/min';
      var t1 = readN(node, 't1', ts[0]), t2 = readN(node, 't2', ts[ts.length - 1]);

      function idx(t) {
        var best = 0;
        for (var i = 1; i < ts.length; i++) if (Math.abs(ts[i] - t) < Math.abs(ts[best] - t)) best = i;
        return best;
      }
      var i1 = idx(t1), i2 = idx(t2), aviso = [];
      [[t1, i1, 't_{1}'], [t2, i2, 't_{2}']].forEach(function (p) {
        if (Math.abs(ts[p[1]] - p[0]) > 1e-9) {
          aviso.push(T(p[2] + '=' + nt(p[0])) + ' is not in the table: using the nearest value, ' + T(nt(ts[p[1]])) + '.');
        }
      });
      if (i1 === i2) return errBox('both endpoints fall on the same data point. Separate them.');
      if (i1 > i2) { var tmp = i1; i1 = i2; i2 = tmp; }

      var hrow = ['Time'], drow = ['Distance'];
      for (i = 0; i < ts.length; i++) {
        hrow.push((i >= i1 && i <= i2) ? key(T(nt(ts[i]))) : T(nt(ts[i])));
        drow.push((i >= i1 && i <= i2) ? key(T(nt(ds[i]))) : T(nt(ds[i])));
      }

      var dt = ts[i2] - ts[i1], dd = ds[i2] - ds[i1], vm = dd / dt;
      var h = aviso.length ? warnStep(aviso.join(' ')) : '';
      h += tbl(hrow, [drow]);
      h += step('Chosen interval: from ' + T('t=' + nt(ts[i1])) + ' to ' + T('t=' + nt(ts[i2])) + '.');
      h += step('Average speed: ' +
        TD('v_{m}=\\dfrac{d(' + nt(ts[i2]) + ')-d(' + nt(ts[i1]) + ')}{' + nt(ts[i2]) + '-' + par(ts[i1]) +
          '}=\\dfrac{' + nt(dd) + '}{' + nt(dt) + '}=' + nt(vm) + '\\ \\mathrm{' + un + '}'));
      h += destaca(T('v_{m}=' + nt(vm) + '\\ \\mathrm{' + un + '}'), 'average velocity over the chosen interval');

      var tramos = [], vs = [], j;
      for (j = 0; j + 1 < ts.length; j++) {
        var v = (ds[j + 1] - ds[j]) / (ts[j + 1] - ts[j]);
        vs.push(v);
        tramos.push([T('[' + nt(ts[j]) + ',\\ ' + nt(ts[j + 1]) + ']'), T(nt(ds[j + 1] - ds[j])), key(T(nt(v)))]);
      }
      h += step('Average speed on each consecutive subinterval:');
      h += tbl(['Subinterval', 'Distance traveled', 'Average speed (' + un + ')'], tramos);

      var vmin = Math.min.apply(null, vs), vmax = Math.max.apply(null, vs);
      h += vmax - vmin < 1e-9
        ? step('In every piece the average velocity is ' + num(vmin) + ' ' + un + ': the motion is uniform.')
        : warnStep('The average speed over the subintervals ranges from ' + num(vmin) + ' to ' + num(vmax) + ' ' + un +
          '. A single average speed hides all that variation: that is why the ' + key('ARC') +
          ' tells you the average, but not what happens at a particular instant.');

      var pts = [], segs = [];
      for (i = 0; i < ts.length; i++) {
        pts.push({ x: ts[i], y: ds[i], color: '#2563eb', r: 3.5 });
        if (i + 1 < ts.length) {
          segs.push({ x1: ts[i], y1: ds[i], x2: ts[i + 1], y2: ds[i + 1], color: '#93c5fd', width: 1.6 });
        }
      }
      segs.push({ x1: ts[i1], y1: ds[i1], x2: ts[i2], y2: ds[i2], color: '#dc2626', width: 2.2 });
      var spx = ts[ts.length - 1] - ts[0];
      h += plot({
        xmin: ts[0] - spx * 0.08, xmax: ts[ts.length - 1] + spx * 0.08,
        curves: [], segs: segs, pts: pts, nx: 't', ny: 'd',
        caption: 'The blue dots are the measurements. The red line joins the two endpoints of the chosen interval: its slope is the average speed.'
      });
      return h;
    });
  });

  /* ===================================================================
     8. APARTADO 2 · DERIVADA EN UN PUNTO
     =================================================================== */

  /* ---------- Applet · Cociente incremental ---------- */

  reg('cociente', function (node) {
    var out = shell(node, 'Applet · The difference quotient when ' + T('h\\to 0'), [
      'This applet calculates ' + T('\\dfrac{f(a+h)-f(a)}{h}') + ' for values of ' + T('h') +
      ' smaller and smaller, from both sides.',
      'Start with ' + T('f(x)=0.1x^{2}+118x-143.3') + ' at ' + T('a=4') +
      ', the fined car from the notes. Type <code>0.1x^2+118x-143.3</code> and <code>a = 4</code>. ' +
      'The values approach ' + T('118.8') + '.',
      'Try also <code>x^2</code> at <code>a = 3</code>: the quotient tends to ' + T('6') + '.',
      'Try <code>abs(x)</code> at <code>a = 0</code>: from the left you get ' + T('-1') + ' and from the right ' +
      T('+1') + '. Think about why: at ' + T('x=0') + ' the function has a corner and the two sides do not agree.',
      'Decimals can be written with a comma or a point.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', '0.1x^2+118x-143.3') +
      row(mini('a', 'a', 4, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', '0.1x^2+118x-143.3');
      var a = readN(node, 'a', 4);
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('the function is not defined at ' + T('x=' + qt(a)) + '.');

      var hs = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
      var rows = [], i, hv;
      for (i = 0; i < hs.length; i++) {
        hv = hs[i];
        rows.push([T(nt(hv, 6)),
          valor((F.f(a - hv) - fa) / (-hv), 6),
          valor((F.f(a + hv) - fa) / hv, 6)]);
      }

      var h = step('Function: ' + TD('f(x)=' + F.tx) + ' and point ' + T('a=' + qt(a)) +
        ', with ' + T('f(' + qt(a) + ')=' + nt(fa)) + '.');
      h += step('Difference quotient: ' +
        TD('\\dfrac{f(' + qt(a) + '+h)-f(' + qt(a) + ')}{h}'));
      h += tbl([T('h'), 'from the left (' + T('-h') + ')', 'from the right (' + T('+h') + ')'], rows);

      var P = analizaPunto(F, a);
      if (P.ok) {
        h += step(P.exacta
          ? key('Exact limit: ') + TD("f'(" + qt(a) + ')=' + nt(P.m)) + ' computed with the differentiation rules, not with the table.'
          : key('Limit: ') + TD("f'(" + qt(a) + ')\\approx ' + nt(P.m)) + ' according to the table.');
        h += destaca(T("f'(" + qt(a) + ')' + (P.exacta ? '=' : '\\approx ') + nt(P.m)), 'derivative at the point');
        h += step(note('The table gets closer to that number but never reaches it. The derivative is not a value in the table: it is the limit the table points to.'));
      } else {
        h += warnStep(bad('The derivative does not exist: ') + porQueNo(P, a));
      }

      var sp = Math.max(1, Math.abs(a) * 0.5);
      var segs = [];
      [1, 0.5, 0.1].forEach(function (hv2, kk) {
        var yb = F.f(a + hv2 * sp);
        if (isFinite(yb)) segs.push({ x1: a, y1: fa, x2: a + hv2 * sp, y2: yb, color: ['#fca5a5', '#f87171', '#dc2626'][kk], width: 1.6 });
      });
      h += plot({
        xmin: a - sp * 1.3, xmax: a + sp * 1.6,
        curves: [{ f: F.f, color: '#2563eb' }],
        segs: segs,
        pts: [{ x: a, y: fa, label: 'P' }],
        caption: 'Three secants from ' + T('P') + ' with ' + T('h') +
          ' smaller and smaller. They rotate around ' + T('P') + ' toward the tangent.'
      });
      return h;
    });
  });

  /* ---------- Applet · Derivada por definicion, paso a paso ---------- */

  reg('definicion', function (node) {
    var out = shell(node, 'Applet · Derivative from the definition, step by step', [
      'Follow the four-step scheme from the notes: ' + T('f(a+h)') + ', the increment, the quotient and the limit.',
      'Start with <code>x^2+x</code> at <code>a = 3</code>: you get ' + T("f'(3)=7") + '.',
      'Try <code>sqrt(x)</code> at <code>a = 4</code>: you get ' + T('\\tfrac{1}{4}') +
      '. That is the case solved by multiplying by the conjugate.',
      'Try <code>2/(x-1)</code> at <code>a = -1</code> and at <code>a = 0</code>, the two textbook examples.',
      'Step 4 shows the exact result obtained with the rules, so you can check that your limit worked by hand matches.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2+x') +
      row(mini('a', 'a', 3, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2+x');
      var a = readN(node, 'a', 3);
      var fa = F.f(a);
      if (!isFinite(fa)) {
        return errBox('the function is not defined at ' + T('x=' + qt(a)) +
          ', so we cannot talk about its derivative there. Check continuity before differentiating.');
      }

      /* f(a+h) se compone sustituyendo x por (a+h) en el arbol. */
      var H = { k: 'n', v: NaN, s: 'h' };     /* h como símbolo, sin valor */
      var texAH = tex(subst(F.ast, add(N(a), H)));

      var h = step(key('Step 0. ') + 'We check that the function exists at the point: ' +
        T('f(' + qt(a) + ')=' + nt(fa)) + '. ' +
        note('Without continuity at the point there is no derivative.'));
      h += step(key('Step 1. ') + 'Substitute ' + T('x') + ' by ' + T(qt(a) + '+h') + ': ' +
        TD('f(' + qt(a) + '+h)=' + texAH));
      /* f(a) exacto (e^{-2}) si no es un decimal corto */
      var faTx = Math.abs(fa * 1e4 - Math.round(fa * 1e4)) < 1e-6 ? par(fa) : tex(subst(F.ast, N(a)));
      h += step(key('Step 2. ') + 'We subtract the value at the point: ' +
        TD('f(' + qt(a) + '+h)-f(' + qt(a) + ')=' + texAH + '-' + faTx));
      h += step(key('Step 3. ') + 'We divide by ' + T('h') + ': ' +
        TD('\\dfrac{f(' + qt(a) + '+h)-f(' + qt(a) + ')}{h}'));

      var hs = [0.1, 0.01, 0.001, 0.0001, 0.00001], rows = [], i, hv;
      for (i = 0; i < hs.length; i++) {
        hv = hs[i];
        rows.push([T(nt(hv, 7)), valor((F.f(a + hv) - fa) / hv, 6), valor((F.f(a - hv) - fa) / (-hv), 6)]);
      }
      h += step(key('Step 4. ') + 'We let ' + T('h\\to 0') + '. We get the indeterminate form ' +
        T('\\tfrac{0}{0}') + ', which must be solved by simplifying. Numerically:');
      h += tbl([T('h'), 'quotient with ' + T('+h'), 'quotient with ' + T('-h')], rows);

      var P = analizaPunto(F, a);
      if (!P.ok) {
        h += warnStep(bad('The limit does not exist: ') + porQueNo(P, a));
      } else if (P.exacta) {
        h += step('With the differentiation rules: ' + TD("f'(x)=" + F.dtx) +
          ' and therefore ' + TD("f'(" + qt(a) + ')=' + nt(P.m)));
        h += step(ok('The two routes agree.') + ' The limit from the definition and substituting into ' +
          T("f'(x)") + ' give the same number, as they should.');
        h += destaca(T("f'(" + qt(a) + ')=' + nt(P.m)), 'derivative at the point');
      }

      h += step(note('Calculation tip for each type of function: if it is a polynomial, factor out ' + T('h') +
        ' common factor; if it is a fraction, use a common denominator; if there is a root, multiply top and bottom by the conjugate.'));

      var sp = Math.max(1, Math.abs(a) * 0.6);
      var curvas = [{ f: F.f, color: '#2563eb' }];
      if (P.ok) curvas.push({ f: function (x) { return fa + P.m * (x - a); }, color: '#dc2626', dash: '6 4' });
      h += plot({
        xmin: a - sp * 1.5, xmax: a + sp * 1.5,
        curves: curvas,
        pts: [{ x: a, y: fa, label: 'P' }],
        caption: P.ok ? 'In dashed red, the tangent line: its slope is the limit computed.'
          : 'In blue, the function. At ' + T('P') + ' there is no tangent with finite slope.'
      });
      return h;
    });
  });

  /* ---------- Applet · Continuidad y derivabilidad a trozos ---------- */

  reg('derivabilidad', function (node) {
    var out = shell(node, 'Applet · Continuous? Differentiable?', [
      'A piecewise function. The applet first checks continuity at the breakpoint and then the two one-sided derivatives.',
      'Starting values: ' + T('f(x)=4x-4') + ' if ' + T('x<2') + ' and ' + T('f(x)=x^{2}') +
      ' if ' + T('x\\ge 2') + '. It is continuous and differentiable: the case ' + T('a=-4') + ', ' + T('b=1') + ' from the book.',
      'Change the left piece to <code>4x</code>: it still has the same one-sided slope, but it is no longer continuous. Without continuity there is no derivative.',
      'Change the left piece to <code>x^2-4x+8</code>: it is continuous at ' + T('x=2') +
      ' but the one-sided slopes do not match. There is a ' + key('corner') + '.',
      'Try also <code>x^2</code> and <code>sqrt(x)</code> with <code>c = 1</code>, or any pair you can think of.'
    ].concat(SINTAXIS),
      rowText('f1', 'if x < c, f(x) =', '4x-4') +
      rowText('f2', 'if x ≥ c, f(x) =', 'x^2') +
      row(mini('c', 'breakpoint c', 2, 0.5))
    );

    function texLim(v) { return !isFinite(v) ? (v > 0 ? '+\\infty' : '-\\infty') : nt(v, 4); }

    /* límite lateral de un trozo en c (s = -1 izquierda, +1 derecha) */
    function limLat(G, c, s) {
      var v0 = G.f(c), v1 = G.f(c + s * 1e-6), v2 = G.f(c + s * 1e-9), v3 = G.f(c + s * 1e-12);
      if (!isFinite(v2)) return NaN;
      var d12 = Math.abs(v2 - v1), d23 = Math.abs(v3 - v2);
      if ((Math.abs(v2) > 1e7 || (d12 > 1e-2 && d23 > 0.5 * d12)) && Math.abs(v2) > Math.abs(v1)) {
        return v2 > 0 ? Infinity : -Infinity;
      }
      if (isFinite(v0) && Math.abs(v3 - v0) < 1e-3 * (1 + Math.abs(v0))) return v0;
      return Math.round(v2 * 1e5) / 1e5;
    }

    live(node, out, function () {
      var A = readF(node, 'f1', '4x-4'), B = readF(node, 'f2', 'x^2');
      var c = readN(node, 'c', 2);

      var li = limLat(A, c, -1), ld = limLat(B, c, 1), fc = B.f(c);
      var h = step('Piecewise function: ' +
        TD('f(x)=\\left\\{\\begin{array}{ll}' + A.tx + ' & \\text{if } x\\lt ' + qt(c) +
          ' \\\\ ' + B.tx + ' & \\text{if } x\\ge ' + qt(c) + '\\end{array}\\right.'));

      h += step(key('First, continuity. ') +
        (!isNaN(li) ? 'Left-hand limit ' + T(texLim(li)) : 'From the left the function does not exist') +
        (!isNaN(ld) ? ', right-hand limit ' + T(texLim(ld)) : ', from the right it does not exist') +
        ', value at the point ' + (isFinite(fc) ? T('f(' + qt(c) + ')=' + nt(fc, 4)) : T('f(' + qt(c) + ')') + ' not defined') + '.');

      var tol = 1e-4 * (1 + Math.abs(fc));
      var cont = isFinite(li) && isFinite(ld) && isFinite(fc) && Math.abs(li - fc) < tol && Math.abs(ld - fc) < tol;
      var mi, md;
      if (!cont) {
        h += warnStep(bad('It is not continuous at ') + T('x=' + qt(c)) +
          ', so ' + bad('is not differentiable') + ' there. No need to look at the slopes: ' +
          'continuity is a necessary condition. A discontinuous function has no tangent line at that point.');
      } else {
        h += step(ok('It is continuous at ') + T('x=' + qt(c)) + '. We can go on.');
        var lateral = function (F, s) {
          function q(e) { return (F.f(c + s * e) - fc) / (s * e); }
          var q1 = q(1e-6), q2 = q(1e-8);
          if (Math.abs(q2) > 50 && Math.abs(q2) > 2 * Math.abs(q1)) return q2 > 0 ? Infinity : -Infinity;
          var ex = F.dast ? F.df(c) : NaN;
          return isFinite(ex) && Math.abs(ex - q1) < 1e-2 * (1 + Math.abs(ex)) ? ex : Math.round(q1 * 1e4) / 1e4;
        };
        mi = lateral(A, -1); md = lateral(B, 1);
        h += step(key('Now, the one-sided derivatives. ') +
          (A.dtx ? 'On the left ' + T("f'(x)=" + A.dtx) + ', which at ' + T('x=' + qt(c)) + ' equals ' : 'On the left, numerically, ') +
          T(nt(mi, 4)) + '. ' +
          (B.dtx ? 'On the right ' + T("f'(x)=" + B.dtx) + ', which equals ' : 'On the right, numerically, ') +
          T(nt(md, 4)) + '.');
        if (isFinite(mi) && isFinite(md) && Math.abs(mi - md) < 1e-3 * (1 + Math.abs(md))) {
          h += step(ok('The two slopes match') + ': ' + T("f'(" + qt(c) + ')=' + nt(md, 4)) +
            '. The function is ' + ok('differentiable') + ' at ' + T('x=' + qt(c)) +
            ' and the graph goes through there with no corner.');
          h += destaca(T("f'(" + qt(c) + ')=' + nt(md, 4)), 'derivative at the point');
        } else if (!isFinite(mi) || !isFinite(md)) {
          h += warnStep('It is continuous but ' + bad('not differentiable') + ': one of the one-sided slopes is infinite (vertical tangent).');
        } else {
          h += warnStep('It is continuous but ' + bad('not differentiable') + ': the slope from the left is ' +
            num(mi, 4) + ' and from the right ' + num(md, 4) + '. There is a ' + key('corner') +
            ', and infinitely many lines fit at a corner: none of them is the tangent.');
        }
      }

      var sp = Math.max(1.5, Math.abs(c));
      var pts = [];
      if (isFinite(li) && !cont) pts.push({ x: c, y: li, color: '#2563eb', open: true });
      if (isFinite(fc)) pts.push({ x: c, y: fc, label: 'x=' + num(c), color: cont ? '#dc2626' : '#059669' });
      h += plot({
        xmin: c - sp, xmax: c + sp,
        curves: [{ f: function (x) { return x < c ? A.f(x) : NaN; }, color: '#2563eb' },
        { f: function (x) { return x >= c ? B.f(x) : NaN; }, color: '#059669' }],
        pts: pts,
        caption: 'The left piece in blue, the right one in green. See whether they meet, and whether they do so with the same slope.'
      });
      return h;
    });
  });

  /* ===================================================================
     9. APARTADO 3 · INTERPRETACION GEOMETRICA
     =================================================================== */

  /* ---------- Applet · De las secantes a la tangente ---------- */

  reg('secantes', function (node) {
    var out = shell(node, 'Applet · From secants to tangent', [
      'Move the slider for ' + T('h') + ' and watch the secant rotate until it rests on the curve.',
      'Start with <code>x^2</code> at <code>a = 1</code>. With ' + T('h=1') + ' the secant has slope ' +
      T('3') + '; as you reduce ' + T('h') + ' it approaches ' + T('2') + ', which is ' + T("f'(1)") + '.',
      'Try <code>sin(x)</code> at <code>a = 0</code>: the slope tends to ' + T('1') + '. Surprising but true.',
      'Give ' + T('h') + ' a negative value: the secant comes from the other side and ends up on the same line. That means the limit exists.',
      'Question: can the tangent cut the curve again? Try <code>x^3-3x</code> at <code>a = 1</code>: the tangent is ' +
      T('y=-2') + ' and it cuts the curve again at ' + T('x=-2') + ' (check it: ' + T('f(-2)=-2') + ').'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2') +
      row(mini('a', 'a', 1, 0.25)) +
      rng('h', 'h', -2, 2, 0.01, 1)
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2');
      var a = readN(node, 'a', 1), hv = readN(node, 'h', 1);
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('the function is not defined at ' + T('x=' + qt(a)) + '.');
      var P = analizaPunto(F, a), fb = NaN, msec = NaN, h = '';

      if (Math.abs(hv) < 1e-9) {
        h += warnStep('With ' + T('h=0') + ' the point ' + T('Q') + ' coincides with ' + T('P') +
          ' and there is no secant: infinitely many lines pass through a single point. Move the slider.');
        hv = 0;
      } else {
        fb = F.f(a + hv);
        if (!isFinite(fb)) {
          h += warnStep('With this ' + T('h') + ' the point ' + T('Q') + ' falls outside the domain of the function.');
        } else {
          msec = (fb - fa) / hv;
          h += step('Fixed point ' + T('P(' + nt(a) + ',\\ ' + nt(fa) + ')') +
            ' and moving point ' + T('Q(' + nt(a + hv) + ',\\ ' + nt(fb) + ')') + ', with ' + T('h=' + nt(hv)) + '.');
          h += step('Slope of the secant ' + T('PQ') + ': ' +
            TD('m_{\\text{sec}}=\\dfrac{f(' + qt(a) + '+h)-f(' + qt(a) + ')}{h}=\\dfrac{' +
              nt(fb - fa) + '}{' + nt(hv) + '}=' + nt(msec)));
        }
      }
      if (P.ok) {
        h += step(key('Slope of the tangent: ') + T("f'(" + qt(a) + ')=' + nt(P.m)) +
          (isFinite(msec) ? '. Current difference: ' + T(nt(Math.abs(msec - P.m), 5)) : '') + '.');
        h += destaca(T("f'(" + qt(a) + ')=' + nt(P.m)), 'slope of the tangent line');
        if (isFinite(msec) && Math.abs(msec - P.m) < 0.01) {
          h += step(ok('With this ') + T('h') + ok(' the secant and the tangent are now almost indistinguishable.') +
            ' But watch out: ' + T('h') + ' is not zero. If ' + T('h=0') + ', ' + T('Q') + ' and ' + T('P') +
            ' are the same point, and infinitely many lines pass through a single point.');
        }
        h += step(note('Equation of the tangent: ') + T('y=' + lineT(P.m, fa - P.m * a)) +
          ', or in the point-slope form ' + T('y-' + par(fa) + '=' + par(P.m) + '\\,(x-' + par(a) + ')') + '.');
      } else {
        h += warnStep(bad('There is no tangent line with finite slope: ') + porQueNo(P, a));
      }

      var sp = Math.max(2, Math.abs(hv) * 1.8, Math.abs(a) * 0.8);
      var curvas = [{ f: F.f, color: '#2563eb' }], pts = [{ x: a, y: fa, label: 'P' }];
      if (P.ok) curvas.push({ f: function (x) { return fa + P.m * (x - a); }, color: '#059669', width: 2 });
      if (isFinite(msec)) {
        curvas.push({ f: function (x) { return fa + msec * (x - a); }, color: '#dc2626', dash: '6 4' });
        pts.push({ x: a + hv, y: fb, label: 'Q', color: '#b45309' });
      }
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: curvas,
        pts: pts,
        caption: 'Blue: the function' + (P.ok ? '. Green: the tangent at ' + T('P') : '') +
          (isFinite(msec) ? '. Dashed red: the secant ' + T('PQ') : '') + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Recta tangente y recta normal ---------- */

  reg('tangente', function (node) {
    var out = shell(node, 'Applet · Tangent line and normal line', [
      'Write the function and the abscissa ' + T('a') + '. The applet differentiates, computes the slope and builds both lines.',
      'Start with <code>x-x^2</code> at <code>a = 2</code>, the exercise from the book: you get ' + T('y=-3x+4') + '.',
      'Try <code>4/(x-2)</code> at <code>a = 3</code>: you get ' + T('y=-4x+16') + '.',
      'Test <code>x^2/(x^2+1)</code> and find where the tangent is horizontal. ' +
      'Hint: set ' + T('a=0') + ' and look at the value of ' + T("f'(a)") + '.',
      'The most common mistake is to confuse ' + T('f(a)') + ' with ' + T("f'(a)") +
      '. The first is the height of the point; the second, its steepness. Here you see them separately.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x-x^2') +
      row(mini('a', 'a', 2, 0.5) + sel('n', 'draw', [['t', 'only the tangent'], ['tn', 'tangent and normal']], 't'))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x-x^2');
      var a = readN(node, 'a', 2), quiere = readS(node, 'n', 't');
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('the function is not defined at ' + T('x=' + qt(a)) + '. Choose another x-coordinate.');
      var P = analizaPunto(F, a);
      if (!P.ok) {
        var av = warnStep(bad('It cannot be differentiated: ') + porQueNo(P, a));
        var sp0 = Math.max(2.5, Math.abs(a) * 1.2);
        return av + plot({
          xmin: a - sp0, xmax: a + sp0, curves: [{ f: F.f, color: '#2563eb' }],
          pts: [{ x: a, y: fa, label: 'P(' + num(a) + '; ' + num(fa) + ')' }],
          vlines: P.motivo === 'vertical' ? [{ x: a, color: '#dc2626' }] : [],
          caption: P.motivo === 'vertical' ? 'The tangent exists, but it is vertical: ' + T('x=' + qt(a)) + '.' : 'Blue: the function.'
        });
      }
      var m = P.m;

      var h = step('Function: ' + TD('f(x)=' + F.tx));
      if (F.dtx) h += step('Derivative function: ' + TD("f'(x)=" + F.dtx));
      else h += warnStep('I do not apply rules to this expression; I use a numerical approximation of ' + T("f'(a)") + '.');

      h += step('Point of tangency: ' + T('a=' + qt(a)) + ', ' +
        key(T('f(' + qt(a) + ')=' + nt(fa))) + '. It is the ' + key('height') + '.');
      h += step('Slope: ' + key(T("f'(" + qt(a) + ')=' + nt(m))) + '. It is the ' + key('inclination') + '.');
      h += step('Point-slope form: ' +
        TD('y-' + par(fa) + '=' + par(m) + '\\left(x-' + par(a) + '\\right)'));
      h += step(key('Tangent line: ') + TD('y=' + lineT(m, fa - m * a)) +
        note('It is written in the form ' + T('y=mx+n') + ', with the slope in front.'));
      h += destaca(T('y=' + lineT(m, fa - m * a)), 'tangent line at ' + T('x=' + qt(a)));
      h += step(note('Check: substitute ' + T('x=' + qt(a)) + ' in the tangent and it must come out ' +
        T(nt(fa)) + ', which is ' + T('f(' + qt(a) + ')') + '. If it doesn\'t come out, there is a sign error.'));

      if (Math.abs(m) < 1e-9) {
        h += step(ok('The slope is zero') + ', so the tangent is the horizontal line ' +
          T('y=' + qt(fa)) + 'parallel to the axis ' + T('x') + '. Those points are the candidates for maximum or minimum.');
      }

      var curves = [{ f: F.f, color: '#2563eb' },
      { f: function (x) { return fa + m * (x - a); }, color: '#dc2626', width: 2 }];
      var vl = [];
      if (quiere === 'tn') {
        if (Math.abs(m) < 1e-9) {
          h += step(key('Normal line: ') + T('x=' + qt(a)) +
            ', vertical, because it is perpendicular to a horizontal tangent.');
          vl.push({ x: a, color: '#7c3aed' });
        } else {
          var mn = -1 / m;
          h += step(key('Normal line: ') + 'its slope is ' + T('m_{n}=-\\dfrac{1}{f\'(' + qt(a) + ')}=' + qt(mn)) + '. ' +
            TD('y=' + lineT(mn, fa - mn * a)));
          curves.push({ f: function (x) { return fa + mn * (x - a); }, color: '#7c3aed', dash: '5 4' });
        }
      }

      var sp = Math.max(2.5, Math.abs(a) * 1.2);
      h += plot({
        xmin: a - sp, xmax: a + sp, curves: curves, vlines: vl, iguales: quiere === 'tn',
        pts: [{ x: a, y: fa, label: 'P(' + num(a) + '; ' + num(fa) + ')' }],
        caption: 'Blue: the function. Red: the tangent' +
          (quiere === 'tn' ? '. Purple: the normal line (axes on the same scale so that the right angle shows)' : '') + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Signo de la derivada y crecimiento ---------- */

  reg('signo', function (node) {
    var out = shell(node, 'Applet · The sign of ' + T("f'") + ' and monotonicity', [
      'Two aligned graphs: on top ' + T('f') + ', bottom ' + T("f'") +
      '. Compare where ' + T("f'") + ' is above the axis and where ' + T('f') + ' rises.',
      'Start with <code>x^3-3x</code> on ' + T('[-3,3]') + '. The derivative is zero at ' +
      T('x=-1') + ' and ' + T('x=1') + ', exactly where ' + T('f') + ' changes direction.',
      'Try <code>x^2-4x+3</code>: the derivative is a straight line and changes sign only once.',
      'Try <code>1/x</code> on ' + T('[-3,3]') + ': the derivative is always negative, and yet the function is not decreasing throughout the whole set. ' +
      'Think about why: the interval breaks at ' + T('x=0') + '.',
      'The roots of ' + T("f'") + ' are found numerically, so they may appear as decimals even when they are exact.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^3-3x') +
      row(mini('a', 'from', -3, 0.5) + mini('b', 'to', 3, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^3-3x');
      var a = readN(node, 'a', -3), b = readN(node, 'b', 3);
      if (b - a < 1e-9) return errBox('the right endpoint must be greater than the left one.');

      var h = step('Function: ' + TD('f(x)=' + F.tx));
      if (F.dtx) h += step('Derivative: ' + TD("f'(x)=" + F.dtx));

      /* puntos donde la función se rompe y raíces de f' */
      var cortes = cortesDominio(F.f, a, b), picos = [], raices = [];
      var Nn = 1200, xs = [], i, d;
      for (i = 0; i <= Nn; i++) xs.push(a + (b - a) * i / Nn);
      for (d = 1; d <= 4; d++) {
        if ((b - a) * d > 300) break;
        for (var q = Math.ceil(a * d); q <= b * d; q++) xs.push(q / d);
      }
      xs.sort(function (u, v) { return u - v; });
      var ys = xs.map(function (x) { return isFinite(F.f(x)) ? F.df(x) : NaN; });
      var rompe = function (u, v) { return cortes.some(function (c) { return c > u - 1e-12 && c < v + 1e-12; }); };
      var mete = function (L, r) {
        r = Math.round(r * 1e8) / 1e8;
        if (r > a + 1e-9 && r < b - 1e-9 && !L.some(function (z) { return Math.abs(z - r) < (b - a) / 600; })) L.push(r);
      };
      var motivos = [];
      var candidato = function (r) {
        r = Math.round(r * 1e8) / 1e8;
        var P = analizaPunto(F, r);
        if (P.ok) mete(raices, r);
        else if (P.motivo === 'pico' || P.motivo === 'vertical') {
          var n0 = picos.length;
          mete(picos, r);
          if (picos.length > n0) motivos.push(P.motivo === 'pico' ? 'corner' : 'vertical tangent');
        }
      };
      var definidos = ys.filter(isFinite);
      var constante = definidos.length && definidos.every(function (v) { return Math.abs(v) < 1e-12; });
      for (i = 0; !constante && i < xs.length; i++) {
        if (isFinite(ys[i]) && Math.abs(ys[i]) < 1e-12 && !cortes.some(function (c) { return Math.abs(c - xs[i]) < 1e-9; })) {
          if (!(i > 0 && Math.abs(ys[i - 1]) < 1e-12) || !(i < xs.length - 1 && Math.abs(ys[i + 1]) < 1e-12)) candidato(xs[i]);
          continue;
        }
        if (i === 0 || !isFinite(ys[i - 1]) || !isFinite(ys[i]) || ys[i - 1] * ys[i] >= 0 || rompe(xs[i - 1], xs[i])) continue;
        var lo = xs[i - 1], hi = xs[i], mid;
        for (var j = 0; j < 60; j++) {
          mid = (lo + hi) / 2;
          if (F.df(lo) * F.df(mid) <= 0) hi = mid; else lo = mid;
        }
        mid = Math.round((lo + hi) / 2 * 1e8) / 1e8;
        if (!analizaPunto(F, mid).ok || Math.abs(F.df(mid)) < 1e-3 * (1 + Math.abs(ys[i]))) candidato(mid);
      }
      raices.sort(function (u, v) { return u - v; });

      var marcas = [a].concat(raices, cortes, picos, [b]).sort(function (u, v) { return u - v; });
      var rows = [], signos = [];
      for (i = 0; i + 1 < marcas.length; i++) {
        if (marcas[i + 1] - marcas[i] < 1e-7) continue;
        var xm = (marcas[i] + marcas[i + 1]) / 2, s = isFinite(F.f(xm)) ? F.df(xm) : NaN;
        var I = T(intervalo(marcas[i], marcas[i + 1]));
        if (!isFinite(s)) { rows.push([I, 'does not exist', 'outside the domain']); signos.push(null); continue; }
        signos.push(Math.abs(s) < 1e-12 ? 0 : s > 0 ? 1 : -1);
        rows.push([I,
          Math.abs(s) < 1e-12 ? 'zero' : s > 0 ? ok('positive') : bad('negative'),
          Math.abs(s) < 1e-12 ? 'f constant' : s > 0 ? ok('f increases') : bad('f decreases')]);
      }

      if (constante) h += step('The derivative is zero on the whole interval: the function is constant.');
      else if (raices.length) {
        h += step('The derivative is zero at: ' + raices.map(function (r) { return T('x=' + nt(r, 4)); }).join(', ') +
          '. ' + note('There the tangent is horizontal.'));
      } else {
        h += step('The derivative does not vanish on this interval.');
      }
      if (cortes.length) {
        h += step('The function is undefined or breaks at ' + cortes.map(function (c) { return T('x=' + nt(c, 4)); }).join(', ') +
          ': the interval is split there.');
      }
      if (picos.length) {
        h += step('It is not differentiable at ' + picos.map(function (c, i) { return T('x=' + nt(c, 4)) + ' (' + motivos[i] + ')'; }).join(', ') +
          ': the monotonicity may also change there.');
      }
      h += tbl(['Interval', 'Sign of ' + T("f'"), 'Behavior of ' + T('f')], rows);

      raices.forEach(function (r) {
        var izq = F.df(r - 1e-4), der = F.df(r + 1e-4);
        if (izq * der > 0) {
          h += step(note('At ') + T('x=' + nt(r, 4)) + note(' the derivative vanishes without changing sign: the tangent is horizontal, but there is no maximum or minimum.'));
        }
      });
      h += step(note('Rule: the sign of ') + T("f'") + note(' it does not say whether the function is large or small, but whether it goes up or down. ') +
        'A function can take huge values and still be decreasing.');

      var vl = cortes.filter(function (c) { return Math.abs(F.f(c + 1e-7)) > 1e4 || Math.abs(F.f(c - 1e-7)) > 1e4; })
        .map(function (c) { return { x: c, color: '#6b7280' }; });
      h += plot({
        h: 260, xmin: a, xmax: b,
        curves: [{ f: F.f, color: '#2563eb' }],
        pts: raices.map(function (r) { return { x: r, y: F.f(r), color: '#dc2626' }; }),
        vlines: vl,
        caption: 'At the top, ' + T('f') + '. The red dots are the ones with horizontal tangent.'
      });
      h += plot({
        h: 260, xmin: a, xmax: b, cero: true,
        curves: [{ f: function (x) { return isFinite(F.f(x)) ? F.df(x) : NaN; }, color: '#059669' }],
        pts: raices.map(function (r) { return { x: r, y: 0, color: '#dc2626' }; }),
        vlines: vl,
        ny: "f'",
        caption: 'At the bottom, ' + T("f'") + '. Where it is above the axis, the graph at the top goes up.'
      });
      return h;
    });
  });

  /* ---------- Applet · Aproximación lineal ---------- */

  reg('aproxima', function (node) {
    var out = shell(node, 'Applet · The tangent as an approximation', [
      'The tangent is used to estimate values of the function near the point. Here we measure the error of that estimate.',
      'Start with <code>sqrt(x)</code>, <code>a = 4</code> and <code>x = 4.2</code>: the tangent gives ' +
      T('2.05') + ' and the real value is almost the same.',
      'Move ' + T('x') + ' away from the point, for example <code>x = 9</code>, and see how the error grows. ' +
      'The approximation is only good ' + key('near') + '.',
      'Try <code>exp(x)</code> at <code>a = 0</code>: the tangent is ' + T('y=1+x') +
      ', the most widely used approximation in economics for small interest rates.',
      'Critical thinking: if your sales model is linear because you’ve used a tangent, how far can you extrapolate without saying nonsense?'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'sqrt(x)') +
      row(mini('a', 'point a', 4, 0.5) + mini('x', 'estimate at x', 4.2, 0.1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'sqrt(x)');
      var a = readN(node, 'a', 4), x = readN(node, 'x', 4.2);
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('the function is not defined at ' + T('x=' + qt(a)) + '.');
      var P = analizaPunto(F, a);
      if (!P.ok) return errBox('there is no tangent to rely on: ' + porQueNo(P, a));
      var m = P.m;

      var apr = fa + m * (x - a), real = F.f(x);
      var err = real - apr;
      var rel = Math.abs(real) > 1e-12 ? Math.abs(err / real) * 100 : NaN;

      var h = step('Tangent at ' + T('a=' + qt(a)) + ': ' + TD('y=' + lineT(m, fa - m * a)));
      h += step('Linear approximation ' + T('f(x)\\approx f(a)+f\'(a)\\,(x-a)') + ' at ' + T('x=' + nt(x)) + ': ' +
        TD('f(' + nt(x) + ')\\approx ' + nt(fa) + '+' + par(m) + '\\cdot\\left(' + nt(x) + '-' + par(a) + '\\right)=' + nt(apr, 6)));
      h += destaca(T('f(' + nt(x) + ')\\approx ' + nt(apr, 6)), 'linear approximation');
      if (!isFinite(real)) {
        h += warnStep('The function is not defined at ' + T('x=' + nt(x)) + ': there is no actual value to compare with.');
      } else {
        h += step('True value: ' + T('f(' + qt(x) + ')=' + nt(real, 6)) +
          '. Absolute error ' + key(T(nt(Math.abs(err), 6))) +
          (isFinite(rel) ? ', relative error ' + key(num(rel, 3) + ' %') : '') + '.');
        if (Math.abs(err) < 1e-3 * (1 + Math.abs(real))) {
          h += step(ok('The approximation is excellent.') + ' You are very close to the point of tangency.');
        } else if (isFinite(rel) && rel > 10) {
          h += warnStep(bad('Error greater than 10%.') + ' You\'ve moved too far away from ' +
            T('x=' + qt(a)) + '. The tangent is a straight line and the function is not: the distance between the two grows.');
        }
      }

      h += tbl(['Distance ' + T('x-a'), 'Approximation', 'Actual value', 'Error'],
        [0.1, 0.5, 1, 2, 5].map(function (d) {
          var ap = fa + m * d, rr = F.f(a + d);
          return [T(nt(d)), T(nt(ap, 5)), valor(rr, 5), valor(rr - ap, 5)];
        }));

      var sp = Math.max(Math.abs(x - a) * 2, 2);
      h += plot({
        xmin: Math.min(a, x) - sp * 0.5, xmax: Math.max(a, x) + sp * 0.5,
        curves: [{ f: F.f, color: '#2563eb' },
        { f: function (t) { return fa + m * (t - a); }, color: '#dc2626', dash: '6 4' }],
        segs: [{ x1: x, y1: apr, x2: x, y2: real, color: '#b45309', width: 2 }],
        pts: [{ x: a, y: fa, label: 'P' }, { x: x, y: real, color: '#2563eb' },
        { x: x, y: apr, color: '#dc2626' }],
        caption: 'The orange segment is the error: the vertical distance between the curve and the tangent.'
      });
      return h;
    });
  });

  /* ---------- Applet de diagnostico ---------- */

  reg('diagnostico', function (node) {
    var out = shell(node, 'Applet · Technical diagnosis', [
      'This applet does not teach math: it checks that the page has correctly loaded what the other applets need.',
      'If anything shows in red, check the paths in <code>assets/_scripts.html</code> before going on.'
    ], '');

    var rows = [
      ['KaTeX (<code>window.katex</code>)', window.katex ? ok('loaded') : bad('not loaded')],
      ['auto-render (<code>renderMathInElement</code>)', window.renderMathInElement ? ok('available') : bad('missing')],
      ['Theme engine (<code>window.DER</code>)', window.DER ? ok('active') : bad('missing')],
      ['Stylesheet <code>applets.css</code>', getComputedStyle(node).paddingTop !== '0px' ? ok('applied') : bad('not applied')]
    ];
    var pruebas = [
      ['x^2+x', 3, 7], ['sqrt(x)', 4, 0.25], ['1/x', 2, -0.25],
      ['sin(x)', 0, 1], ['exp(x)', 0, 1], ['ln(x)', 1, 1], ['x^3-3x', 2, 9]
    ];
    pruebas.forEach(function (p) {
      var txt, bien = false;
      try {
        var A = simpN(parse(p[0]));
        var v = ev(simpN(D(A)), p[1]);
        bien = Math.abs(v - p[2]) < 1e-6;
        txt = (bien ? ok('correct') : bad('da ' + num(v, 6))) + ', expected ' + num(p[2], 6);
      } catch (e) { txt = bad('error: ' + e.message); }
      rows.push(['Derivative of <code>' + p[0] + '</code> at ' + T('x=' + p[1]), txt]);
    });

    out.innerHTML = tbl(['Check', 'Result'], rows) +
      step(note('Test notation: ') + TD('\\dfrac{d}{dx}\\left(x^{2}+x\\right)=2x+1'));
    kt(out);
    window.MX.decora(out);
  });

  /* ===================================================================
     10. PUBLICACION
     =================================================================== */

  window.DER = {
    reg: reg,
    boot: boot,
    core: {
      kt: kt, T: T, TD: TD,
      nz: nz, rd: rd, num: num, nt: nt, qt: qt, par: par, sgnT: sgnT,
      coefV: coefV, binT: binT, lineT: lineT, plain: plain,
      parse: parse, ev: ev, D: D, simp: simp, simpN: simpN, tex: tex, subst: subst,
      N: N, XV: XV, add: add, sub: sub, mul: mul, dv: dv, pw: pw, neg: neg, fnode: fnode,
      bonito: bonito, dtex: dtex, poli: poli, esNum: esNum,
      dnum: dnum, fnOf: fnOf, readF: readF, analizaPunto: analizaPunto, porQueNo: porQueNo,
      cortesDominio: cortesDominio, readInt: readInt,
      plot: plot, tbl: tbl,
      errBox: errBox, step: step, warnStep: warnStep, destaca: destaca,
      key: key, ok: ok, bad: bad, note: note, chip: chip,
      rowText: rowText, mini: mini, rng: rng, sel: sel, row: row,
      shell: shell, live: live, readS: readS, readN: readN, readList: readList,
      SINTAXIS: SINTAXIS
    }
  };

  /* DOMContentLoaded llega después de TODOS los scripts diferidos, así que
     el motor 2 ya ha registrado sus applets cuando se montan. */
  if (document.readyState === 'complete') setTimeout(boot, 0);
  else document.addEventListener('DOMContentLoaded', boot);
})();
