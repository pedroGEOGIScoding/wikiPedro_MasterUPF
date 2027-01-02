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
    if (x === undefined || x === null || (typeof x === 'number' && isNaN(x))) return 'no definido';
    return window.MX.nu(x, d === undefined ? 4 : d);
  }

  /* Sintaxis KaTeX, con la coma entre llaves. Solo dentro de T() o TD(). */
  function nt(x, d) {
    if (x === undefined || x === null || (typeof x === 'number' && isNaN(x))) return '\\text{no definido}';
    if (!isFinite(x)) return x > 0 ? '+\\infty' : '-\\infty';
    return String(nz(rd(x, d))).replace('.', '{,}');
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
        throw new Error('el carácter «' + c + '» no se admite. Usa solo cifras, x, + − * / ^ ( ) y nombres de función.');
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
      if (!eat(t)) throw new Error('falta «' + t + '» en la expresión.');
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
      if (!q) throw new Error('la expresión acaba antes de tiempo.');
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
        throw new Error('no reconozco «' + q.v + '». Escribe la variable como x y usa * para multiplicar, por ejemplo x*sen(x).');
      }
      throw new Error('no esperaba «' + q.t + '» aquí.');
    }

    var out = expr();
    if (p < toks.length) throw new Error('sobra algo al final de la expresión.');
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
        throw new Error('este applet no aplica reglas de derivación al valor absoluto.');
    }
    throw new Error('no se sabe derivar «' + n + '».');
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
    throw new Error('expresión no derivable.');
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
      throw new Error('escribe una función en el campo' + (nombre ? ' «' + nombre + '»' : '') + '.');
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
      return { ok: false, fa: fa, motivo: 'salto' };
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
      case 'nodef': return T('f') + ' no está definida en ' + x + ', así que no se puede derivar ahí.';
      case 'salto': return T('f') + ' no es continua en ' + x + ', así que no es derivable.';
      case 'borde': return x + ' está en el borde del dominio (la función solo existe por un lado): ' +
        T('f') + ' no es derivable ahí.';
      case 'vertical': return 'la pendiente se hace infinita en ' + x + ' (tangente vertical): ' +
        T('f') + ' no es derivable ahí.';
      default: return 'las pendientes laterales no coinciden en ' + x + ' (por la izquierda ' +
        T(nt(P.izq, 3)) + ', por la derecha ' + T(nt(P.der, 3)) + '): hay un pico y ' + T('f') + ' no es derivable.';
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
      pie: o.caption, alt: plain(o.caption || 'figura del applet')
    });
  }

  /* ===================================================================
     5. ESQUELETO DE APPLET
     =================================================================== */

  function errBox(m) { return '<div class="ap-err">Aviso: ' + m + '</div>'; }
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
      return errBox(m || 'revisa los datos introducidos.');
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
      return window.MX.num(t.replace(/,$/, ''), 'dato «' + t + '»');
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
      if (!REG[k]) { node.innerHTML = errBox('no existe el applet "' + k + '".'); return; }
      try { REG[k](node); } catch (e) {
        node.innerHTML = errBox('no se pudo montar "' + k + '": ' + (e.message || e));
      }
    });
  }

  /* ===================================================================
     7. APARTADO 1 · TASA DE VARIACION MEDIA
     =================================================================== */

  var SINTAXIS = [
    'Escribe la función con la variable ' + T('x') + '. El producto se puede omitir: ' +
    '<code>2x</code> y <code>3(x+1)</code> se entienden bien.',
    'Potencias con <code>^</code>: <code>x^2</code>, <code>x^3-2x</code>. ' +
    'Raíces con <code>sqrt(x)</code>. Cocientes con <code>/</code>: <code>1/x</code>, <code>(x+1)/(x-2)</code>.',
    'También admite <code>ln(x)</code>, <code>log(x)</code>, <code>exp(x)</code>, ' +
    '<code>sen(x)</code> (o <code>sin(x)</code>), <code>cos(x)</code>, <code>tg(x)</code> (o <code>tan(x)</code>), y las constantes <code>pi</code> y <code>e</code>.',
    'Si mezclas una letra con una función, pon el asterisco: <code>x*sen(x)</code>, no <code>xsen(x)</code>.'
  ];

  function intervalo(u, v) { return '(' + nt(u) + ',\\ ' + nt(v) + ')'; }
  function valor(y, d) { return isFinite(y) ? T(nt(y, d)) : bad('no existe'); }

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
    var out = shell(node, 'Applet \u00b7 Tasa de variación media', [
      'Escribe una función y un intervalo ' + T('[a,b]') + '. El applet calcula ' +
      T('\\mathrm{TVM}([a,b])') + ' y dibuja la recta secante.',
      'Prueba primero ' + T('f(x)=3x^{2}-2') + ' en ' + T('[-1,2]') +
      ': debe salir ' + T('3') + '. Escribe <code>3x^2-2</code>, <code>a = -1</code>, <code>b = 2</code>.',
      'Prueba luego ' + T('f(x)=x^{2}+3x') + ' en ' + T('[1,3]') + ': sale ' + T('7') +
      ', y la secante es ' + T('y=7x-3') + '.',
      'Con una recta como <code>3x-4</code> la TVM sale igual en todos los intervalos. ' +
      'Compruébalo: es la propiedad que distingue a las funciones de primer grado.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', '3x^2-2') +
      row(mini('a', 'a', -1, 0.5) + mini('b', 'b', 2, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', '3x^2-2');
      var a = readN(node, 'a', -1), b = readN(node, 'b', 2);
      if (Math.abs(b - a) < 1e-12) return errBox('el intervalo no puede ser un solo punto: pon ' + T('a\\neq b') + '.');
      if (a > b) return errBox('en el intervalo ' + T('[a,b]') + ' tiene que ser ' + T('a\\lt b') + '.');

      var fa = F.f(a), fb = F.f(b);
      if (!isFinite(fa) || !isFinite(fb)) {
        return errBox('la función no está definida en un extremo del intervalo. Cambia ' + T('a') + ' o ' + T('b') + '.');
      }
      var tvm = (fb - fa) / (b - a);

      var h = step('Función: ' + TD('f(x)=' + F.tx));
      h += step('Valores en los extremos: ' + T('f(' + qt(a) + ')=' + nt(fa)) +
        ' y ' + T('f(' + qt(b) + ')=' + nt(fb)) + '.');
      h += step('Variación total (tasa de variación): ' +
        TD('\\mathrm{TV}([' + qt(a) + ',' + qt(b) + '])=f(' + qt(b) + ')-f(' + qt(a) + ')=' +
        nt(fb) + '-' + par(fa) + '=' + nt(fb - fa)));
      h += step('Tasa de variación media: ' +
        TD('\\mathrm{TVM}([' + qt(a) + ',' + qt(b) + '])=\\dfrac{f(' + qt(b) + ')-f(' + qt(a) + ')}{' +
        qt(b) + '-' + par(a) + '}=\\dfrac{' + nt(fb - fa) + '}{' + nt(b - a) + '}=' + nt(tvm)));

      var n0 = fa - tvm * a;
      h += step(key('Recta secante: ') + T('y=' + lineT(tvm, n0)) +
        '. Su pendiente es exactamente la TVM.');
      h += destaca(T('\\mathrm{TVM}=' + nt(tvm)), 'pendiente de la recta secante');
      h += step(note('Lectura: entre ' + T('x=' + qt(a)) + ' y ' + T('x=' + qt(b)) +
        (Math.abs(tvm) < 1e-9 ? ' la función, en promedio, no varía (la secante es horizontal).'
          : ' la función ' + (tvm > 0 ? 'aumenta' : 'disminuye') + ', en promedio, ' + num(Math.abs(tvm)) +
          (Math.abs(Math.abs(tvm) - 1) < 1e-9 ? ' unidad de ' : ' unidades de ') + T('y') + ' por cada unidad de ' + T('x') + '.')));
      if (cortesDominio(F.f, a, b).length) {
        h += warnStep('Cuidado: la función no está definida en todo ' + T('[a,b]') +
          '. La TVM solo compara los extremos y aquí no describe cómo cambia la función.');
      }

      var sp = (b - a) || 1;
      h += plot({
        xmin: a - sp * 0.6, xmax: b + sp * 0.6,
        curves: [{ f: F.f, color: '#2563eb' }],
        segs: [{ x1: a, y1: fa, x2: b, y2: fb, color: '#dc2626', width: 2 },
        { x1: a, y1: fa, x2: b, y2: fa, color: '#059669', dash: '4 3' },
        { x1: b, y1: fa, x2: b, y2: fb, color: '#059669', dash: '4 3' }],
        pts: [{ x: a, y: fa, label: 'A' }, { x: b, y: fb, label: 'B' }],
        caption: 'En azul la función; en rojo la secante por ' + T('A') + ' y ' + T('B') +
          '; en verde el avance horizontal ' + T(nt(b - a)) + ' y la variación vertical ' + T(nt(fb - fa)) + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · La TVM no es constante ---------- */

  reg('tvmtramos', function (node) {
    var out = shell(node, 'Applet \u00b7 La TVM tramo a tramo', [
      'Parte el intervalo ' + T('[a,b]') + ' en ' + T('n') + ' tramos iguales y compara la TVM de cada tramo.',
      'Con una recta, <code>3x-4</code>, todas las filas dan el mismo valor. ' +
      'Con <code>x^2-1</code> cada tramo da un valor distinto: la TVM depende del tramo.',
      'Valores de partida sugeridos: <code>x^2-1</code>, <code>a = -3</code>, <code>b = 2</code>, <code>n = 5</code>.',
      'Fíjate en la última columna: en una parábola la TVM de cada tramo coincide con la pendiente de la tangente ' +
      'en su punto medio. Con <code>x^3</code> no coinciden, pero se parecen cada vez más al aumentar ' + T('n') + '.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2-1') +
      row(mini('a', 'a', -3, 0.5) + mini('b', 'b', 2, 0.5) + mini('n', 'tramos n', 5, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2-1');
      var a = readN(node, 'a', -3), b = readN(node, 'b', 2);
      var n = readInt(node, 'n', 1, 24);
      if (a >= b) return errBox('en el intervalo ' + T('[a,b]') + ' tiene que ser ' + T('a\\lt b') + '.');

      var dxv = (b - a) / n, rows = [], vals = [], centro = true, i, x1, x2, y1, y2, t, md;
      for (i = 0; i < n; i++) {
        x1 = a + i * dxv; x2 = i === n - 1 ? b : x1 + dxv;
        y1 = F.f(x1); y2 = F.f(x2);
        t = (y2 - y1) / (x2 - x1);
        md = F.df((x1 + x2) / 2);
        if (isFinite(t)) vals.push(t);
        if (!isFinite(t) || !isFinite(md) || Math.abs(t - md) > 1e-6 * (1 + Math.abs(t))) centro = false;
        rows.push([T('[' + nt(x1) + ',\\ ' + nt(x2) + ']'), valor(y1), valor(y2),
          isFinite(t) ? key(T(nt(t))) : bad('no existe'), valor(md)]);
      }
      if (!vals.length) return errBox('la función no está definida en los extremos de ningún tramo.');

      var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
      var h = step('Función: ' + TD('f(x)=' + F.tx));
      h += step('Cada tramo mide ' + T('h=\\dfrac{b-a}{n}=' + nt(dxv)) + '.');
      h += tbl(['Tramo', T('f') + ' al empezar', T('f') + ' al acabar',
        T('\\mathrm{TVM}'), T("f'") + ' en el punto medio'], rows);

      if (cortesDominio(F.f, a, b).length) {
        h += warnStep('La función no está definida en todo ' + T('[a,b]') + ': los tramos que la atraviesan no tienen sentido.');
      } else if (esAfin(F.f, a, b)) {
        h += step(ok('Todas las TVM coinciden: ' + T(nt(mn)) + '.') +
          ' Ocurre siempre en las rectas (funciones de primer grado o constantes): su pendiente no cambia.');
      } else if (mx - mn < 1e-9) {
        h += step('En este reparto las TVM coinciden (' + T(nt(mn)) + '), pero la función no es una recta: ' +
          'cambia ' + T('n') + ' y verás valores distintos.');
      } else {
        h += warnStep('Las TVM van de ' + T(nt(mn)) + ' a ' + T(nt(mx)) +
          '. No son constantes, así que un solo número no describe bien cómo varía la función en todo el intervalo. ' +
          'Esa es la limitación que obliga a inventar la derivada.');
      }
      h += step(note(centro ? 'Aquí la TVM de cada tramo coincide exactamente con la derivada en su punto medio.'
        : 'Cuanto más estrechos son los tramos, más se parece cada TVM a la derivada en el punto medio.'));

      var sp = (b - a) || 1, segs = [];
      for (i = 0; i < n; i++) {
        x1 = a + i * dxv; x2 = x1 + dxv;
        segs.push({ x1: x1, y1: F.f(x1), x2: x2, y2: F.f(x2), color: '#dc2626', width: 1.8 });
      }
      h += plot({
        xmin: a - sp * 0.15, xmax: b + sp * 0.15,
        curves: [{ f: F.f, color: '#2563eb' }],
        segs: segs,
        caption: 'La poligonal roja es la cadena de secantes. Cuantos más tramos, más se pega a la curva azul.'
      });
      return h;
    });
  });

  /* ---------- Applet · Velocidad media con datos de tabla ---------- */

  reg('velocidad', function (node) {
    var out = shell(node, 'Applet \u00b7 Velocidad media a partir de una tabla', [
      'Aquí no hay fórmula: solo una tabla de medidas, como las que toma un radar o una caja negra.',
      'Escribe los tiempos (en orden creciente) y las distancias separados por comas, con el mismo número de datos ' +
      'en las dos filas. Si usas coma decimal, separa los datos con «;».',
      'Datos de partida: el aterrizaje de un avión, con el tiempo en segundos y la distancia recorrida en metros.',
      'Cambia los extremos ' + T('t_{1}') + ' y ' + T('t_{2}') +
      ' para ver la velocidad media en cada tramo. Deben ser valores que aparezcan en la fila de tiempos.',
      'Pregunta guiada: la velocidad media entre ' + T('0') + ' y ' + T('14') +
      ' segundos, ¿coincide con la velocidad media entre ' + T('0') + ' y ' + T('6') + '? ¿Por qué no?'
    ],
      rowText('t', 'tiempos', '0, 2, 4, 6, 8, 10, 12, 14') +
      rowText('d', 'distancias', '0, 100, 175, 230, 270, 300, 325, 340') +
      row(mini('t1', 't\u2081', 0, 1) + mini('t2', 't\u2082', 14, 1) +
        sel('u', 'unidades', [['m/s', 'metros y segundos'], ['km/min', 'kilómetros y minutos']], 'm/s'))
    );

    live(node, out, function () {
      var ts = readList(node, 't', '0'), ds = readList(node, 'd', '0'), i;
      if (ts.length < 2) return errBox('hacen falta al menos dos tiempos.');
      if (ts.length !== ds.length) {
        return errBox('hay ' + ts.length + ' tiempos y ' + ds.length +
          ' distancias. Las dos filas deben tener el mismo número de datos.');
      }
      for (i = 1; i < ts.length; i++) {
        if (!(ts[i] > ts[i - 1])) return errBox('los tiempos tienen que estar en orden creciente y sin repetirse.');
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
          aviso.push(T(p[2] + '=' + nt(p[0])) + ' no está en la tabla: uso el dato más cercano, ' + T(nt(ts[p[1]])) + '.');
        }
      });
      if (i1 === i2) return errBox('los dos extremos caen en el mismo dato. Sepáralos.');
      if (i1 > i2) { var tmp = i1; i1 = i2; i2 = tmp; }

      var hrow = ['Tiempo'], drow = ['Distancia'];
      for (i = 0; i < ts.length; i++) {
        hrow.push((i >= i1 && i <= i2) ? key(T(nt(ts[i]))) : T(nt(ts[i])));
        drow.push((i >= i1 && i <= i2) ? key(T(nt(ds[i]))) : T(nt(ds[i])));
      }

      var dt = ts[i2] - ts[i1], dd = ds[i2] - ds[i1], vm = dd / dt;
      var h = aviso.length ? warnStep(aviso.join(' ')) : '';
      h += tbl(hrow, [drow]);
      h += step('Tramo elegido: de ' + T('t=' + nt(ts[i1])) + ' a ' + T('t=' + nt(ts[i2])) + '.');
      h += step('Velocidad media: ' +
        TD('v_{m}=\\dfrac{d(' + nt(ts[i2]) + ')-d(' + nt(ts[i1]) + ')}{' + nt(ts[i2]) + '-' + par(ts[i1]) +
          '}=\\dfrac{' + nt(dd) + '}{' + nt(dt) + '}=' + nt(vm) + '\\ \\mathrm{' + un + '}'));
      h += destaca(T('v_{m}=' + nt(vm) + '\\ \\mathrm{' + un + '}'), 'velocidad media en el tramo elegido');

      var tramos = [], vs = [], j;
      for (j = 0; j + 1 < ts.length; j++) {
        var v = (ds[j + 1] - ds[j]) / (ts[j + 1] - ts[j]);
        vs.push(v);
        tramos.push([T('[' + nt(ts[j]) + ',\\ ' + nt(ts[j + 1]) + ']'), T(nt(ds[j + 1] - ds[j])), key(T(nt(v)))]);
      }
      h += step('Velocidad media en cada tramo consecutivo:');
      h += tbl(['Tramo', 'Distancia recorrida', 'Velocidad media (' + un + ')'], tramos);

      var vmin = Math.min.apply(null, vs), vmax = Math.max.apply(null, vs);
      h += vmax - vmin < 1e-9
        ? step('En todos los tramos la velocidad media es ' + num(vmin) + ' ' + un + ': el movimiento es uniforme.')
        : warnStep('La velocidad media de los tramos va de ' + num(vmin) + ' a ' + num(vmax) + ' ' + un +
          '. Una sola velocidad media esconde toda esa variación: por eso la ' + key('TVM') +
          ' informa del promedio, pero no de lo que pasa en un instante concreto.');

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
        caption: 'Los puntos azules son las medidas. La recta roja une los dos extremos del tramo elegido: su pendiente es la velocidad media.'
      });
      return h;
    });
  });

  /* ===================================================================
     8. APARTADO 2 · DERIVADA EN UN PUNTO
     =================================================================== */

  /* ---------- Applet · Cociente incremental ---------- */

  reg('cociente', function (node) {
    var out = shell(node, 'Applet \u00b7 El cociente incremental cuando ' + T('h\\to 0'), [
      'Este applet calcula ' + T('\\dfrac{f(a+h)-f(a)}{h}') + ' para valores de ' + T('h') +
      ' cada vez más pequeños, por los dos lados.',
      'Empieza con ' + T('f(x)=0{,}1x^{2}+118x-143{,}3') + ' en ' + T('a=4') +
      ', el coche multado de los apuntes. Escribe <code>0.1x^2+118x-143.3</code> y <code>a = 4</code>. ' +
      'Los valores se acercan a ' + T('118{,}8') + '.',
      'Prueba también <code>x^2</code> en <code>a = 3</code>: el cociente tiende a ' + T('6') + '.',
      'Prueba <code>abs(x)</code> en <code>a = 0</code>: por la izquierda sale ' + T('-1') + ' y por la derecha ' +
      T('+1') + '. Piensa por qué: en ' + T('x=0') + ' la función tiene un pico y los dos lados no se ponen de acuerdo.',
      'Los decimales se pueden escribir con coma o con punto.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', '0.1x^2+118x-143.3') +
      row(mini('a', 'a', 4, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', '0.1x^2+118x-143.3');
      var a = readN(node, 'a', 4);
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('la función no está definida en ' + T('x=' + qt(a)) + '.');

      var hs = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
      var rows = [], i, hv;
      for (i = 0; i < hs.length; i++) {
        hv = hs[i];
        rows.push([T(nt(hv, 6)),
          valor((F.f(a - hv) - fa) / (-hv), 6),
          valor((F.f(a + hv) - fa) / hv, 6)]);
      }

      var h = step('Función: ' + TD('f(x)=' + F.tx) + ' y punto ' + T('a=' + qt(a)) +
        ', con ' + T('f(' + qt(a) + ')=' + nt(fa)) + '.');
      h += step('Cociente incremental: ' +
        TD('\\dfrac{f(' + qt(a) + '+h)-f(' + qt(a) + ')}{h}'));
      h += tbl([T('h'), 'por la izquierda (' + T('-h') + ')', 'por la derecha (' + T('+h') + ')'], rows);

      var P = analizaPunto(F, a);
      if (P.ok) {
        h += step(P.exacta
          ? key('Límite exacto: ') + TD("f'(" + qt(a) + ')=' + nt(P.m)) + ' calculado con las reglas de derivación, no con la tabla.'
          : key('Límite: ') + TD("f'(" + qt(a) + ')\\approx ' + nt(P.m)) + ' según la tabla.');
        h += destaca(T("f'(" + qt(a) + ')' + (P.exacta ? '=' : '\\approx ') + nt(P.m)), 'derivada en el punto');
        h += step(note('La tabla se acerca a ese número, pero nunca lo alcanza. La derivada no es un valor de la tabla: es el límite al que la tabla apunta.'));
      } else {
        h += warnStep(bad('No existe la derivada: ') + porQueNo(P, a));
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
        caption: 'Tres secantes desde ' + T('P') + ' con ' + T('h') +
          ' cada vez menor. Van girando alrededor de ' + T('P') + ' hacia la tangente.'
      });
      return h;
    });
  });

  /* ---------- Applet · Derivada por definicion, paso a paso ---------- */

  reg('definicion', function (node) {
    var out = shell(node, 'Applet \u00b7 Derivada por definición, paso a paso', [
      'Sigue el esquema de cuatro pasos de los apuntes: ' + T('f(a+h)') + ', el incremento, el cociente y el límite.',
      'Empieza con <code>x^2+x</code> en <code>a = 3</code>: sale ' + T("f'(3)=7") + '.',
      'Prueba <code>sqrt(x)</code> en <code>a = 4</code>: sale ' + T('\\tfrac{1}{4}') +
      '. Ese es el caso que se resuelve multiplicando por el conjugado.',
      'Prueba <code>2/(x-1)</code> en <code>a = -1</code> y en <code>a = 0</code>, los dos ejemplos del libro de texto.',
      'El paso 4 muestra el resultado exacto obtenido con reglas, para que compruebes que tu límite a mano coincide.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2+x') +
      row(mini('a', 'a', 3, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2+x');
      var a = readN(node, 'a', 3);
      var fa = F.f(a);
      if (!isFinite(fa)) {
        return errBox('la función no está definida en ' + T('x=' + qt(a)) +
          ', así que no se puede hablar de su derivada ahí. Antes de derivar hay que comprobar la continuidad.');
      }

      /* f(a+h) se compone sustituyendo x por (a+h) en el arbol. */
      var H = { k: 'n', v: NaN, s: 'h' };     /* h como símbolo, sin valor */
      var texAH = tex(subst(F.ast, add(N(a), H)));

      var h = step(key('Paso 0. ') + 'Comprobamos que la función existe en el punto: ' +
        T('f(' + qt(a) + ')=' + nt(fa)) + '. ' +
        note('Sin continuidad en el punto no hay derivada.'));
      h += step(key('Paso 1. ') + 'Sustituimos ' + T('x') + ' por ' + T(qt(a) + '+h') + ': ' +
        TD('f(' + qt(a) + '+h)=' + texAH));
      /* f(a) exacto (e^{-2}) si no es un decimal corto */
      var faTx = Math.abs(fa * 1e4 - Math.round(fa * 1e4)) < 1e-6 ? par(fa) : tex(subst(F.ast, N(a)));
      h += step(key('Paso 2. ') + 'Restamos el valor en el punto: ' +
        TD('f(' + qt(a) + '+h)-f(' + qt(a) + ')=' + texAH + '-' + faTx));
      h += step(key('Paso 3. ') + 'Dividimos entre ' + T('h') + ': ' +
        TD('\\dfrac{f(' + qt(a) + '+h)-f(' + qt(a) + ')}{h}'));

      var hs = [0.1, 0.01, 0.001, 0.0001, 0.00001], rows = [], i, hv;
      for (i = 0; i < hs.length; i++) {
        hv = hs[i];
        rows.push([T(nt(hv, 7)), valor((F.f(a + hv) - fa) / hv, 6), valor((F.f(a - hv) - fa) / (-hv), 6)]);
      }
      h += step(key('Paso 4. ') + 'Hacemos ' + T('h\\to 0') + '. Aparece la indeterminación ' +
        T('\\tfrac{0}{0}') + ', que hay que resolver simplificando. Numéricamente:');
      h += tbl([T('h'), 'cociente con ' + T('+h'), 'cociente con ' + T('-h')], rows);

      var P = analizaPunto(F, a);
      if (!P.ok) {
        h += warnStep(bad('El límite no existe: ') + porQueNo(P, a));
      } else if (P.exacta) {
        h += step('Con reglas de derivación: ' + TD("f'(x)=" + F.dtx) +
          ' y por tanto ' + TD("f'(" + qt(a) + ')=' + nt(P.m)));
        h += step(ok('Los dos caminos coinciden.') + ' El límite de la definición y la sustitución en ' +
          T("f'(x)") + ' dan el mismo número, como tenía que ser.');
        h += destaca(T("f'(" + qt(a) + ')=' + nt(P.m)), 'derivada en el punto');
      }

      h += step(note('Truco de cálculo según el tipo de función: si es polinómica, saca ' + T('h') +
        ' factor común; si es una fracción, haz denominador común; si hay una raíz, multiplica arriba y abajo por el conjugado.'));

      var sp = Math.max(1, Math.abs(a) * 0.6);
      var curvas = [{ f: F.f, color: '#2563eb' }];
      if (P.ok) curvas.push({ f: function (x) { return fa + P.m * (x - a); }, color: '#dc2626', dash: '6 4' });
      h += plot({
        xmin: a - sp * 1.5, xmax: a + sp * 1.5,
        curves: curvas,
        pts: [{ x: a, y: fa, label: 'P' }],
        caption: P.ok ? 'En rojo discontinuo, la recta tangente: su pendiente es el límite calculado.'
          : 'En azul la función. En ' + T('P') + ' no hay tangente con pendiente finita.'
      });
      return h;
    });
  });

  /* ---------- Applet · Continuidad y derivabilidad a trozos ---------- */

  reg('derivabilidad', function (node) {
    var out = shell(node, 'Applet \u00b7 ¿Continua? ¿Derivable?', [
      'Una función definida a trozos. El applet comprueba primero la continuidad en el punto de cambio y después las dos derivadas laterales.',
      'Valores de partida: ' + T('f(x)=4x-4') + ' si ' + T('x<2') + ' y ' + T('f(x)=x^{2}') +
      ' si ' + T('x\\ge 2') + '. Es continua y derivable: el caso ' + T('a=-4') + ', ' + T('b=1') + ' del libro.',
      'Cambia el trozo izquierdo a <code>4x</code>: sigue teniendo la misma pendiente lateral, pero ya no es continua. Sin continuidad no hay derivada.',
      'Cambia el trozo izquierdo a <code>x^2-4x+8</code>: es continua en ' + T('x=2') +
      ' pero las pendientes laterales no coinciden. Ahí hay un ' + key('pico') + '.',
      'Prueba también <code>x^2</code> y <code>sqrt(x)</code> con <code>c = 1</code>, o cualquier pareja que se te ocurra.'
    ].concat(SINTAXIS),
      rowText('f1', 'si x < c, f(x) =', '4x-4') +
      rowText('f2', 'si x \u2265 c, f(x) =', 'x^2') +
      row(mini('c', 'punto de cambio c', 2, 0.5))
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
      var h = step('Función a trozos: ' +
        TD('f(x)=\\left\\{\\begin{array}{ll}' + A.tx + ' & \\text{si } x\\lt ' + qt(c) +
          ' \\\\ ' + B.tx + ' & \\text{si } x\\ge ' + qt(c) + '\\end{array}\\right.'));

      h += step(key('Primero, la continuidad. ') +
        (!isNaN(li) ? 'Límite por la izquierda ' + T(texLim(li)) : 'Por la izquierda la función no existe') +
        (!isNaN(ld) ? ', límite por la derecha ' + T(texLim(ld)) : ', por la derecha no existe') +
        ', valor en el punto ' + (isFinite(fc) ? T('f(' + qt(c) + ')=' + nt(fc, 4)) : T('f(' + qt(c) + ')') + ' no definido') + '.');

      var tol = 1e-4 * (1 + Math.abs(fc));
      var cont = isFinite(li) && isFinite(ld) && isFinite(fc) && Math.abs(li - fc) < tol && Math.abs(ld - fc) < tol;
      var mi, md;
      if (!cont) {
        h += warnStep(bad('No es continua en ') + T('x=' + qt(c)) +
          ', así que ' + bad('no es derivable') + ' ahí. Y no hace falta mirar las pendientes: ' +
          'la continuidad es condición necesaria. Una función discontinua no tiene recta tangente en ese punto.');
      } else {
        h += step(ok('Es continua en ') + T('x=' + qt(c)) + '. Podemos seguir.');
        var lateral = function (F, s) {
          function q(e) { return (F.f(c + s * e) - fc) / (s * e); }
          var q1 = q(1e-6), q2 = q(1e-8);
          if (Math.abs(q2) > 50 && Math.abs(q2) > 2 * Math.abs(q1)) return q2 > 0 ? Infinity : -Infinity;
          var ex = F.dast ? F.df(c) : NaN;
          return isFinite(ex) && Math.abs(ex - q1) < 1e-2 * (1 + Math.abs(ex)) ? ex : Math.round(q1 * 1e4) / 1e4;
        };
        mi = lateral(A, -1); md = lateral(B, 1);
        h += step(key('Ahora, las derivadas laterales. ') +
          (A.dtx ? 'A la izquierda ' + T("f'(x)=" + A.dtx) + ', que en ' + T('x=' + qt(c)) + ' vale ' : 'A la izquierda, numéricamente, ') +
          T(nt(mi, 4)) + '. ' +
          (B.dtx ? 'A la derecha ' + T("f'(x)=" + B.dtx) + ', que vale ' : 'A la derecha, numéricamente, ') +
          T(nt(md, 4)) + '.');
        if (isFinite(mi) && isFinite(md) && Math.abs(mi - md) < 1e-3 * (1 + Math.abs(md))) {
          h += step(ok('Las dos pendientes coinciden') + ': ' + T("f'(" + qt(c) + ')=' + nt(md, 4)) +
            '. La función es ' + ok('derivable') + ' en ' + T('x=' + qt(c)) +
            ' y la gráfica pasa por ahí sin pico.');
          h += destaca(T("f'(" + qt(c) + ')=' + nt(md, 4)), 'derivada en el punto');
        } else if (!isFinite(mi) || !isFinite(md)) {
          h += warnStep('Es continua pero ' + bad('no derivable') + ': una de las pendientes laterales es infinita (tangente vertical).');
        } else {
          h += warnStep('Es continua pero ' + bad('no derivable') + ': la pendiente por la izquierda es ' +
            num(mi, 4) + ' y por la derecha ' + num(md, 4) + '. Hay un ' + key('pico') +
            ', y en un pico caben infinitas rectas: ninguna es la tangente.');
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
        caption: 'En azul el trozo izquierdo, en verde el derecho. Mira si se juntan y si lo hacen con la misma inclinación.'
      });
      return h;
    });
  });

  /* ===================================================================
     9. APARTADO 3 · INTERPRETACION GEOMETRICA
     =================================================================== */

  /* ---------- Applet · De las secantes a la tangente ---------- */

  reg('secantes', function (node) {
    var out = shell(node, 'Applet \u00b7 De las secantes a la tangente', [
      'Mueve el deslizador de ' + T('h') + ' y observa cómo la secante gira hasta apoyarse en la curva.',
      'Empieza con <code>x^2</code> en <code>a = 1</code>. Con ' + T('h=1') + ' la secante tiene pendiente ' +
      T('3') + '; al reducir ' + T('h') + ' se acerca a ' + T('2') + ', que es ' + T("f'(1)") + '.',
      'Prueba con <code>sen(x)</code> en <code>a = 0</code>: la pendiente tiende a ' + T('1') + '. Sorprendente y cierto.',
      'Ponle a ' + T('h') + ' un valor negativo: la secante llega desde el otro lado y acaba en la misma recta. Eso es que el límite existe.',
      'Pregunta: ¿puede la tangente volver a cortar la curva? Prueba <code>x^3-3x</code> en <code>a = 1</code>: la tangente es ' +
      T('y=-2') + ' y corta otra vez a la curva en ' + T('x=-2') + ' (compruébalo: ' + T('f(-2)=-2') + ').'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2') +
      row(mini('a', 'a', 1, 0.25)) +
      rng('h', 'h', -2, 2, 0.01, 1)
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2');
      var a = readN(node, 'a', 1), hv = readN(node, 'h', 1);
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('la función no está definida en ' + T('x=' + qt(a)) + '.');
      var P = analizaPunto(F, a), fb = NaN, msec = NaN, h = '';

      if (Math.abs(hv) < 1e-9) {
        h += warnStep('Con ' + T('h=0') + ' el punto ' + T('Q') + ' coincide con ' + T('P') +
          ' y no hay secante: por un solo punto pasan infinitas rectas. Mueve el deslizador.');
        hv = 0;
      } else {
        fb = F.f(a + hv);
        if (!isFinite(fb)) {
          h += warnStep('Con este ' + T('h') + ' el punto ' + T('Q') + ' queda fuera del dominio de la función.');
        } else {
          msec = (fb - fa) / hv;
          h += step('Punto fijo ' + T('P(' + nt(a) + ',\\ ' + nt(fa) + ')') +
            ' y punto móvil ' + T('Q(' + nt(a + hv) + ',\\ ' + nt(fb) + ')') + ', con ' + T('h=' + nt(hv)) + '.');
          h += step('Pendiente de la secante ' + T('PQ') + ': ' +
            TD('m_{\\text{sec}}=\\dfrac{f(' + qt(a) + '+h)-f(' + qt(a) + ')}{h}=\\dfrac{' +
              nt(fb - fa) + '}{' + nt(hv) + '}=' + nt(msec)));
        }
      }
      if (P.ok) {
        h += step(key('Pendiente de la tangente: ') + T("f'(" + qt(a) + ')=' + nt(P.m)) +
          (isFinite(msec) ? '. Diferencia actual: ' + T(nt(Math.abs(msec - P.m), 5)) : '') + '.');
        h += destaca(T("f'(" + qt(a) + ')=' + nt(P.m)), 'pendiente de la recta tangente');
        if (isFinite(msec) && Math.abs(msec - P.m) < 0.01) {
          h += step(ok('Con este ') + T('h') + ok(' la secante y la tangente ya casi no se distinguen.') +
            ' Pero ojo: ' + T('h') + ' no vale cero. Si ' + T('h=0') + ', ' + T('Q') + ' y ' + T('P') +
            ' son el mismo punto y por un solo punto pasan infinitas rectas.');
        }
        h += step(note('Ecuación de la tangente: ') + T('y=' + lineT(P.m, fa - P.m * a)) +
          ', o en la forma punto-pendiente ' + T('y-' + par(fa) + '=' + par(P.m) + '\\,(x-' + par(a) + ')') + '.');
      } else {
        h += warnStep(bad('No hay recta tangente con pendiente finita: ') + porQueNo(P, a));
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
        caption: 'Azul: la función' + (P.ok ? '. Verde: la tangente en ' + T('P') : '') +
          (isFinite(msec) ? '. Rojo discontinuo: la secante ' + T('PQ') : '') + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Recta tangente y recta normal ---------- */

  reg('tangente', function (node) {
    var out = shell(node, 'Applet \u00b7 Recta tangente y recta normal', [
      'Escribe la función y la abscisa ' + T('a') + '. El applet deriva, calcula la pendiente y compone las dos rectas.',
      'Empieza con <code>x-x^2</code> en <code>a = 2</code>, el ejercicio del libro: sale ' + T('y=-3x+4') + '.',
      'Prueba <code>4/(x-2)</code> en <code>a = 3</code>: sale ' + T('y=-4x+16') + '.',
      'Prueba <code>x^2/(x^2+1)</code> y busca dónde la tangente es horizontal. ' +
      'Pista: pon ' + T('a=0') + ' y mira el valor de ' + T("f'(a)") + '.',
      'El error más repetido es confundir ' + T('f(a)') + ' con ' + T("f'(a)") +
      '. El primero es la altura del punto; el segundo, la inclinación. Aquí los ves separados.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x-x^2') +
      row(mini('a', 'a', 2, 0.5) + sel('n', 'dibujar', [['t', 'solo la tangente'], ['tn', 'tangente y normal']], 't'))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x-x^2');
      var a = readN(node, 'a', 2), quiere = readS(node, 'n', 't');
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('la función no está definida en ' + T('x=' + qt(a)) + '. Elige otra abscisa.');
      var P = analizaPunto(F, a);
      if (!P.ok) {
        var av = warnStep(bad('No se puede derivar: ') + porQueNo(P, a));
        var sp0 = Math.max(2.5, Math.abs(a) * 1.2);
        return av + plot({
          xmin: a - sp0, xmax: a + sp0, curves: [{ f: F.f, color: '#2563eb' }],
          pts: [{ x: a, y: fa, label: 'P(' + num(a) + '; ' + num(fa) + ')' }],
          vlines: P.motivo === 'vertical' ? [{ x: a, color: '#dc2626' }] : [],
          caption: P.motivo === 'vertical' ? 'La tangente existe, pero es vertical: ' + T('x=' + qt(a)) + '.' : 'Azul: la función.'
        });
      }
      var m = P.m;

      var h = step('Función: ' + TD('f(x)=' + F.tx));
      if (F.dtx) h += step('Función derivada: ' + TD("f'(x)=" + F.dtx));
      else h += warnStep('No aplico reglas a esta expresión; uso una aproximación numérica de ' + T("f'(a)") + '.');

      h += step('Punto de tangencia: ' + T('a=' + qt(a)) + ', ' +
        key(T('f(' + qt(a) + ')=' + nt(fa))) + '. Es la ' + key('altura') + '.');
      h += step('Pendiente: ' + key(T("f'(" + qt(a) + ')=' + nt(m))) + '. Es la ' + key('inclinación') + '.');
      h += step('Forma punto-pendiente: ' +
        TD('y-' + par(fa) + '=' + par(m) + '\\left(x-' + par(a) + '\\right)'));
      h += step(key('Recta tangente: ') + TD('y=' + lineT(m, fa - m * a)) +
        note('Se escribe en la forma ' + T('y=mx+n') + ', con la pendiente delante.'));
      h += destaca(T('y=' + lineT(m, fa - m * a)), 'recta tangente en ' + T('x=' + qt(a)));
      h += step(note('Comprobación: sustituye ' + T('x=' + qt(a)) + ' en la tangente y debe salir ' +
        T(nt(fa)) + ', que es ' + T('f(' + qt(a) + ')') + '. Si no sale, hay un error de signo.'));

      if (Math.abs(m) < 1e-9) {
        h += step(ok('La pendiente es cero') + ', así que la tangente es la recta horizontal ' +
          T('y=' + qt(fa)) + ', paralela al eje ' + T('x') + '. Esos puntos son los candidatos a máximo o mínimo.');
      }

      var curves = [{ f: F.f, color: '#2563eb' },
      { f: function (x) { return fa + m * (x - a); }, color: '#dc2626', width: 2 }];
      var vl = [];
      if (quiere === 'tn') {
        if (Math.abs(m) < 1e-9) {
          h += step(key('Recta normal: ') + T('x=' + qt(a)) +
            ', vertical, porque es perpendicular a una tangente horizontal.');
          vl.push({ x: a, color: '#7c3aed' });
        } else {
          var mn = -1 / m;
          h += step(key('Recta normal: ') + 'su pendiente es ' + T('m_{n}=-\\dfrac{1}{f\'(' + qt(a) + ')}=' + qt(mn)) + '. ' +
            TD('y=' + lineT(mn, fa - mn * a)));
          curves.push({ f: function (x) { return fa + mn * (x - a); }, color: '#7c3aed', dash: '5 4' });
        }
      }

      var sp = Math.max(2.5, Math.abs(a) * 1.2);
      h += plot({
        xmin: a - sp, xmax: a + sp, curves: curves, vlines: vl, iguales: quiere === 'tn',
        pts: [{ x: a, y: fa, label: 'P(' + num(a) + '; ' + num(fa) + ')' }],
        caption: 'Azul: la función. Rojo: la tangente' +
          (quiere === 'tn' ? '. Violeta: la normal (ejes a la misma escala para que se vea el ángulo recto)' : '') + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Signo de la derivada y crecimiento ---------- */

  reg('signo', function (node) {
    var out = shell(node, 'Applet \u00b7 El signo de ' + T("f'") + ' y el crecimiento', [
      'Dos gráficas alineadas: arriba ' + T('f') + ', abajo ' + T("f'") +
      '. Compara dónde ' + T("f'") + ' está por encima del eje y dónde ' + T('f') + ' sube.',
      'Empieza con <code>x^3-3x</code> en ' + T('[-3,3]') + '. La derivada se anula en ' +
      T('x=-1') + ' y ' + T('x=1') + ', justo donde ' + T('f') + ' cambia de sentido.',
      'Prueba <code>x^2-4x+3</code>: la derivada es una recta y solo cambia de signo una vez.',
      'Prueba <code>1/x</code> en ' + T('[-3,3]') + ': la derivada es siempre negativa, y sin embargo la función no es decreciente en todo el conjunto. ' +
      'Piensa por qué: el intervalo se rompe en ' + T('x=0') + '.',
      'Las raíces de ' + T("f'") + ' se buscan numéricamente, así que pueden salir con decimales aunque sean exactas.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^3-3x') +
      row(mini('a', 'desde', -3, 0.5) + mini('b', 'hasta', 3, 0.5))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^3-3x');
      var a = readN(node, 'a', -3), b = readN(node, 'b', 3);
      if (b - a < 1e-9) return errBox('el extremo derecho debe ser mayor que el izquierdo.');

      var h = step('Función: ' + TD('f(x)=' + F.tx));
      if (F.dtx) h += step('Derivada: ' + TD("f'(x)=" + F.dtx));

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
          if (picos.length > n0) motivos.push(P.motivo === 'pico' ? 'pico' : 'tangente vertical');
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
        if (!isFinite(s)) { rows.push([I, 'no existe', 'fuera del dominio']); signos.push(null); continue; }
        signos.push(Math.abs(s) < 1e-12 ? 0 : s > 0 ? 1 : -1);
        rows.push([I,
          Math.abs(s) < 1e-12 ? 'nula' : s > 0 ? ok('positiva') : bad('negativa'),
          Math.abs(s) < 1e-12 ? 'f constante' : s > 0 ? ok('f crece') : bad('f decrece')]);
      }

      if (constante) h += step('La derivada es cero en todo el intervalo: la función es constante.');
      else if (raices.length) {
        h += step('La derivada se anula en: ' + raices.map(function (r) { return T('x=' + nt(r, 4)); }).join(', ') +
          '. ' + note('Ahí la tangente es horizontal.'));
      } else {
        h += step('La derivada no se anula en este intervalo.');
      }
      if (cortes.length) {
        h += step('La función no está definida o se rompe en ' + cortes.map(function (c) { return T('x=' + nt(c, 4)); }).join(', ') +
          ': ahí se parte el intervalo.');
      }
      if (picos.length) {
        h += step('No es derivable en ' + picos.map(function (c, i) { return T('x=' + nt(c, 4)) + ' (' + motivos[i] + ')'; }).join(', ') +
          ': también ahí puede cambiar el crecimiento.');
      }
      h += tbl(['Intervalo', 'Signo de ' + T("f'"), 'Comportamiento de ' + T('f')], rows);

      raices.forEach(function (r) {
        var izq = F.df(r - 1e-4), der = F.df(r + 1e-4);
        if (izq * der > 0) {
          h += step(note('En ') + T('x=' + nt(r, 4)) + note(' la derivada se anula sin cambiar de signo: la tangente es horizontal, pero no hay máximo ni mínimo.'));
        }
      });
      h += step(note('Regla: el signo de ') + T("f'") + note(' no dice si la función es grande o pequeña, sino si sube o baja. ') +
        'Una función puede tomar valores enormes y estar decreciendo.');

      var vl = cortes.filter(function (c) { return Math.abs(F.f(c + 1e-7)) > 1e4 || Math.abs(F.f(c - 1e-7)) > 1e4; })
        .map(function (c) { return { x: c, color: '#6b7280' }; });
      h += plot({
        h: 260, xmin: a, xmax: b,
        curves: [{ f: F.f, color: '#2563eb' }],
        pts: raices.map(function (r) { return { x: r, y: F.f(r), color: '#dc2626' }; }),
        vlines: vl,
        caption: 'Arriba, ' + T('f') + '. Los puntos rojos son los de tangente horizontal.'
      });
      h += plot({
        h: 260, xmin: a, xmax: b, cero: true,
        curves: [{ f: function (x) { return isFinite(F.f(x)) ? F.df(x) : NaN; }, color: '#059669' }],
        pts: raices.map(function (r) { return { x: r, y: 0, color: '#dc2626' }; }),
        vlines: vl,
        ny: "f'",
        caption: 'Abajo, ' + T("f'") + '. Donde está por encima del eje, la de arriba sube.'
      });
      return h;
    });
  });

  /* ---------- Applet · Aproximación lineal ---------- */

  reg('aproxima', function (node) {
    var out = shell(node, 'Applet \u00b7 La tangente como aproximación', [
      'La tangente sirve para estimar valores de la función cerca del punto. Aquí se mide el error de esa estimación.',
      'Empieza con <code>sqrt(x)</code>, <code>a = 4</code> y <code>x = 4.2</code>: la tangente da ' +
      T('2{,}05') + ' y el valor real es casi el mismo.',
      'Aleja ' + T('x') + ' del punto, por ejemplo <code>x = 9</code>, y mira cómo el error crece. ' +
      'La aproximación solo es buena ' + key('cerca') + '.',
      'Prueba con <code>exp(x)</code> en <code>a = 0</code>: la tangente es ' + T('y=1+x') +
      ', la aproximación más usada en economía para intereses pequeños.',
      'Pensamiento crítico: si tu modelo de ventas es lineal porque has usado una tangente, ¿hasta dónde puedes extrapolar sin decir tonterías?'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'sqrt(x)') +
      row(mini('a', 'punto a', 4, 0.5) + mini('x', 'estimar en x', 4.2, 0.1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'sqrt(x)');
      var a = readN(node, 'a', 4), x = readN(node, 'x', 4.2);
      var fa = F.f(a);
      if (!isFinite(fa)) return errBox('la función no está definida en ' + T('x=' + qt(a)) + '.');
      var P = analizaPunto(F, a);
      if (!P.ok) return errBox('no hay tangente en la que apoyarse: ' + porQueNo(P, a));
      var m = P.m;

      var apr = fa + m * (x - a), real = F.f(x);
      var err = real - apr;
      var rel = Math.abs(real) > 1e-12 ? Math.abs(err / real) * 100 : NaN;

      var h = step('Tangente en ' + T('a=' + qt(a)) + ': ' + TD('y=' + lineT(m, fa - m * a)));
      h += step('Aproximación lineal ' + T('f(x)\\approx f(a)+f\'(a)\\,(x-a)') + ' en ' + T('x=' + nt(x)) + ': ' +
        TD('f(' + nt(x) + ')\\approx ' + nt(fa) + '+' + par(m) + '\\cdot\\left(' + nt(x) + '-' + par(a) + '\\right)=' + nt(apr, 6)));
      h += destaca(T('f(' + nt(x) + ')\\approx ' + nt(apr, 6)), 'aproximación lineal');
      if (!isFinite(real)) {
        h += warnStep('La función no está definida en ' + T('x=' + nt(x)) + ': no hay valor real con el que comparar.');
      } else {
        h += step('Valor verdadero: ' + T('f(' + qt(x) + ')=' + nt(real, 6)) +
          '. Error absoluto ' + key(T(nt(Math.abs(err), 6))) +
          (isFinite(rel) ? ', error relativo ' + key(num(rel, 3) + ' %') : '') + '.');
        if (Math.abs(err) < 1e-3 * (1 + Math.abs(real))) {
          h += step(ok('La aproximación es excelente.') + ' Estás muy cerca del punto de tangencia.');
        } else if (isFinite(rel) && rel > 10) {
          h += warnStep(bad('Error superior al 10 %.') + ' Te has alejado demasiado de ' +
            T('x=' + qt(a)) + '. La tangente es una recta y la función no lo es: la distancia entre las dos crece.');
        }
      }

      h += tbl(['Distancia ' + T('x-a'), 'Aproximación', 'Valor real', 'Error'],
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
        caption: 'El segmento naranja es el error: la distancia vertical entre la curva y la tangente.'
      });
      return h;
    });
  });

  /* ---------- Applet de diagnostico ---------- */

  reg('diagnostico', function (node) {
    var out = shell(node, 'Applet \u00b7 Diagnóstico técnico', [
      'Este applet no enseña matemáticas: comprueba que la página ha cargado bien lo que necesitan los demás.',
      'Si algo sale en rojo, revisa las rutas de <code>assets/_scripts.html</code> antes de seguir.'
    ], '');

    var rows = [
      ['KaTeX (<code>window.katex</code>)', window.katex ? ok('cargado') : bad('no cargado')],
      ['auto-render (<code>renderMathInElement</code>)', window.renderMathInElement ? ok('disponible') : bad('ausente')],
      ['Motor del tema (<code>window.DER</code>)', window.DER ? ok('activo') : bad('ausente')],
      ['Hoja <code>applets.css</code>', getComputedStyle(node).paddingTop !== '0px' ? ok('aplicada') : bad('no aplicada')]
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
        txt = (bien ? ok('correcto') : bad('da ' + num(v, 6))) + ', esperado ' + num(p[2], 6);
      } catch (e) { txt = bad('error: ' + e.message); }
      rows.push(['Derivada de <code>' + p[0] + '</code> en ' + T('x=' + p[1]), txt]);
    });

    out.innerHTML = tbl(['Comprobación', 'Resultado'], rows) +
      step(note('Notación de prueba: ') + TD('\\dfrac{d}{dx}\\left(x^{2}+x\\right)=2x+1'));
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
