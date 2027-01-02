/* =====================================================================
   int8-applets.js · Tema 8 Integrales · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/integrales/assets/int8-applets.js

   Núcleo común (window.INT8) y applets de los apartados 8.1 a 8.5.
   Los de 8.6 a 8.11 están en int8-applets-b.js.

   Los cálculos con polinomios se hacen con fracciones exactas.

   El mismo archivo sirve para los tres idiomas: el texto se elige con
   t(castellano, catalán, inglés) según <html lang>. Si se cambia algo,
   hay que copiar el archivo a las tres carpetas (es, ca, en).

   Sin OJS, sin CDN y sin dependencias externas. KaTeX local.
   ===================================================================== */
(function () {
  'use strict';

  var LANG = (document.documentElement.lang || 'es').slice(0, 2).toLowerCase();
  if (LANG !== 'ca' && LANG !== 'en') LANG = 'es';
  function t(es, ca, en) { return LANG === 'ca' ? ca : LANG === 'en' ? en : es; }
  var COMA = LANG !== 'en';
  var R = {};

  /* ------------------------------------------------------------------
     0 · texto, números y KaTeX
     ------------------------------------------------------------------ */
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function red(x, d) {
    var p = Math.pow(10, d);
    var y = Math.round(x * p + (x >= 0 ? 1e-7 : -1e-7)) / p;
    return Object.is(y, -0) ? 0 : y;
  }
  function nu(x, d) {
    if (x === Infinity) return '+∞';
    if (x === -Infinity) return '−∞';
    if (!Number.isFinite(x)) return '—';
    var s = String(red(x, d === undefined ? 4 : d)).replace('-', '−');
    return COMA ? s.replace('.', ',') : s;
  }
  /* número para KaTeX */
  function k(x, d) {
    if (x === Infinity) return '+\\infty';
    if (x === -Infinity) return '-\\infty';
    return nu(x, d).replace('−', '-').replace(',', '{,}');
  }
  function K(s)  { return '<span data-tex="' + esc(s) + '"></span>'; }
  function KD(s) { return '<span data-tex="' + esc(s) + '" data-display="1"></span>'; }
  function tex(root) {
    if (!window.katex) return;
    root.querySelectorAll('[data-tex]').forEach(function (e) {
      if (e.dataset.done) return;
      try {
        window.katex.render(e.dataset.tex, e, { throwOnError: false, displayMode: e.hasAttribute('data-display') });
        e.dataset.done = 1;
      } catch (x) { e.textContent = e.dataset.tex; }
    });
  }
  function texifica(s) {
    if (typeof s !== 'string') return s;
    s = s.replace(/\$\$([\s\S]+?)\$\$/g, function (_, m) {
      return '<span data-tex="' + esc(m.trim()) + '" data-display="1"></span>';
    });
    return s.replace(/\$([^$\n]+?)\$/g, function (_, m) {
      return '<span data-tex="' + esc(m.trim()) + '"></span>';
    });
  }

  /* ------------------------------------------------------------------
     1 · lectura de lo que escribe el alumno
     ------------------------------------------------------------------ */
  function num(txt, nombre) {
    var s = String(txt == null ? '' : txt).trim().replace(/\s/g, '').replace(/−/g, '-');
    var fail = function () {
      throw Error(nombre + t(': escribe un número válido (por ejemplo 2, −0,5 o 3/4).',
                             ': escriu un nombre vàlid (per exemple 2, −0,5 o 3/4).',
                             ': type a valid number (for example 2, −0.5 or 3/4).'));
    };
    if (!s) fail();
    s = s.replace(',', '.').replace(/^\+/, '');
    var m = s.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/);
    var v;
    if (m) v = Number(m[1]) / Number(m[2]);
    else if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) v = Number(s);
    else fail();
    if (!Number.isFinite(v)) fail();
    return v;
  }
  function entero(txt, min, max, nombre) {
    var v = num(txt, nombre);
    if (!Number.isInteger(v) || v < min || v > max) {
      throw Error(nombre + t(': debe ser un número entero entre ', ': ha de ser un nombre enter entre ', ': must be a whole number from ') +
        min + t(' y ', ' i ', ' to ') + max + '.');
    }
    return v;
  }
  function escribe(x) { return COMA ? String(x).replace(/\./g, ',') : String(x); }

  /* ------------------------------------------------------------------
     2 · fracciones exactas y polinomios (de mayor a menor grado)
     ------------------------------------------------------------------ */
  function mcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var x = a % b; a = b; b = x; } return a || 1; }
  function F(n, d) {
    d = d === undefined ? 1 : d;
    if (d === 0) throw Error(t('División entre cero.', 'Divisió entre zero.', 'Division by zero.'));
    if (d < 0) { n = -n; d = -d; }
    var g = mcd(n, d);
    n /= g; d /= g;
    if (!Number.isSafeInteger(n) || !Number.isSafeInteger(d)) {
      throw Error(t('Los números son demasiado grandes. Usa valores más sencillos.',
                    'Els nombres són massa grans. Fes servir valors més senzills.',
                    'The numbers are too large. Use simpler values.'));
    }
    return { n: n === 0 ? 0 : n, d: d };
  }
  function fr(txt, nombre) {
    var s = String(txt).trim().replace(/−/g, '-').replace(',', '.').replace(/^\+/, '');
    var m = s.match(/^(-?\d+)\/(-?\d+)$/);
    if (m) return F(Number(m[1]), Number(m[2]));
    var v = num(s, nombre || '');
    var dec = (s.split('.')[1] || '').length;
    if (dec > 4) throw Error((nombre || '') + t(': usa como máximo 4 decimales.', ': fes servir com a màxim 4 decimals.', ': use at most 4 decimals.'));
    var p = Math.pow(10, dec);
    return F(Math.round(v * p), p);
  }
  var CERO = { n: 0, d: 1 }, UNO = { n: 1, d: 1 };
  function add(a, b) { return F(a.n * b.d + b.n * a.d, a.d * b.d); }
  function neg(a) { return F(-a.n, a.d); }
  function sub(a, b) { return add(a, neg(b)); }
  function mul(a, b) { return F(a.n * b.n, a.d * b.d); }
  function div(a, b) { return F(a.n * b.d, a.d * b.n); }
  function val(a) { return a.n / a.d; }
  function sg(a) { return Math.sign(a.n); }
  function esCero(a) { return a.n === 0; }
  /* fracción en KaTeX: decimal si el denominador es 10, 100…; si no, fracción */
  function ft(a) {
    if (a.d === 1) return String(a.n);
    if (a.d === 10 || a.d === 100 || a.d === 1000 || a.d === 10000) return k(val(a), 4);
    return (a.n < 0 ? '-' : '') + '\\dfrac{' + Math.abs(a.n) + '}{' + a.d + '}';
  }
  function ftp(a) { return sg(a) < 0 ? '\\left(' + ft(a) + '\\right)' : ft(a); }
  function fx(a) {  /* texto plano */
    if (a.d === 1) return String(a.n).replace('-', '−');
    if (a.d === 10 || a.d === 100 || a.d === 1000 || a.d === 10000) return nu(val(a), 4);
    return String(a.n).replace('-', '−') + '/' + a.d;
  }

  function trim(p) { var i = 0; while (i < p.length - 1 && esCero(p[i])) i++; return p.slice(i); }
  function poli(txt, nombre) {
    var s = String(txt || '').trim();
    var trozos = (COMA ? s.split(/\s*;\s*|,\s+|\s+/) : s.split(/[;,\s]+/)).filter(function (x) { return x !== ''; });
    if (!trozos.length) throw Error(nombre + t(': escribe los coeficientes.', ': escriu els coeficients.', ': type the coefficients.'));
    if (trozos.length > 6) throw Error(nombre + t(': como máximo grado 5.', ': com a màxim grau 5.', ': degree 5 at most.'));
    return trim(trozos.map(function (x) { return fr(x, nombre); }));
  }
  function grado(p) { return p.length - 1; }
  function nulo(p) { return p.length === 1 && esCero(p[0]); }
  function ev(p, c) { return p.reduce(function (s, a) { return add(mul(s, c), a); }, CERO); }
  function evn(p, x) { return p.reduce(function (s, a) { return s * x + a.n / a.d; }, 0); }
  function padd(a, b) {
    var n = Math.max(a.length, b.length), r = [], i;
    for (i = 0; i < n; i++) r[i] = add(a[i - n + a.length] || CERO, b[i - n + b.length] || CERO);
    return trim(r);
  }
  function pneg(a) { return a.map(neg); }
  function psub(a, b) { return padd(a, pneg(b)); }
  function pmul(a, b) {
    var r = [], i, j;
    for (i = 0; i < a.length + b.length - 1; i++) r[i] = CERO;
    for (i = 0; i < a.length; i++) for (j = 0; j < b.length; j++) r[i + j] = add(r[i + j], mul(a[i], b[j]));
    return trim(r);
  }
  /* Ruffini: divide p entre (x − c) */
  function ruffini(p, c) {
    var baja = [p[0]], prod = [null], i;
    for (i = 1; i < p.length; i++) { prod[i] = mul(baja[i - 1], c); baja[i] = add(p[i], prod[i]); }
    return { coef: p, prod: prod, baja: baja, resto: baja[baja.length - 1], q: p.length > 1 ? baja.slice(0, -1) : [CERO] };
  }
  /* polinomio en KaTeX */
  function pt(p, x) {
    x = x || 'x';
    if (nulo(p)) return '0';
    var s = '', n = p.length - 1;
    p.forEach(function (a, i) {
      if (esCero(a)) return;
      var e = n - i, abs = F(Math.abs(a.n), a.d);
      s += s ? (a.n < 0 ? '-' : '+') : (a.n < 0 ? '-' : '');
      var coef = (e > 0 && abs.n === 1 && abs.d === 1) ? '' : ft(abs);
      s += coef + (e > 0 ? x + (e > 1 ? '^{' + e + '}' : '') : '');
    });
    return s;
  }
  /* (x − c) en KaTeX */
  function binomio(c, x) {
    x = x || 'x';
    if (esCero(c)) return x;
    return '(' + x + (sg(c) > 0 ? '-' : '+') + ft(F(Math.abs(c.n), c.d)) + ')';
  }
  /* raíces racionales con su multiplicidad, y factor que queda */
  function raices(p) {
    var rs = [], q = p.slice();
    var den = q.reduce(function (m, a) { return m * a.d / mcd(m, a.d); }, 1);
    function divisores(n) { var d = [], i; n = Math.abs(n); for (i = 1; i * i <= n && i <= 100000; i++) if (n % i === 0) { d.push(i); if (i !== n / i) d.push(n / i); } return d; }
    var seguir = true;
    while (seguir && grado(q) > 0) {
      seguir = false;
      var ent = q.map(function (a) { return a.n * den / a.d; });
      var cands = [];
      if (ent[ent.length - 1] === 0) cands.push(CERO);
      else divisores(ent[ent.length - 1]).forEach(function (a) {
        divisores(ent[0]).forEach(function (b) { cands.push(F(a, b)); cands.push(F(-a, b)); });
      });
      for (var i = 0; i < cands.length; i++) {
        if (esCero(ev(q, cands[i]))) {
          var c = cands[i];
          q = ruffini(q, c).q;
          var ya = rs.filter(function (r) { return r.c.n === c.n && r.c.d === c.d; })[0];
          if (ya) ya.m++; else rs.push({ c: c, m: 1 });
          seguir = true;
          break;
        }
      }
    }
    return { rs: rs.sort(function (a, b) { return val(a.c) - val(b.c); }), resto: q };
  }
  /* raíces reales (no racionales) del factor que queda */
  function raicesNum(p) {
    var r = [];
    if (grado(p) < 1) return r;
    var a = val(p[0]);
    var cota = 1 + Math.max.apply(null, p.map(function (c) { return Math.abs(val(c) / a); }));
    var N = 4000, x0 = -cota, h = 2 * cota / N, prev = evn(p, x0), i;
    for (i = 1; i <= N; i++) {
      var x = x0 + i * h, y = evn(p, x);
      if (prev * y < 0) {
        var lo = x - h, hi = x, j;
        for (j = 0; j < 60; j++) { var m = (lo + hi) / 2; if (evn(p, lo) * evn(p, m) <= 0) hi = m; else lo = m; }
        r.push((lo + hi) / 2);
      }
      prev = y;
    }
    return r;
  }

  /* ------------------------------------------------------------------
     3 · límites exactos de funciones racionales
     ------------------------------------------------------------------ */
  /* lado: +1 → x→+∞ ; −1 → x→−∞ */
  function limInf(P, Q, lado) {
    if (nulo(P)) return { tipo: 'num', v: CERO, k: 0, p: grado(Q) };
    var kk = grado(P), p = grado(Q);
    if (kk < p) return { tipo: 'num', v: CERO, k: kk, p: p };
    if (kk === p) return { tipo: 'num', v: div(P[0], Q[0]), k: kk, p: p };
    var s = sg(P[0]) * sg(Q[0]) * (lado < 0 && (kk - p) % 2 ? -1 : 1);
    return { tipo: 'inf', s: s, k: kk, p: p };
  }
  /* límite de P/Q en c: simplifica (x − c) y, si queda k/0, da los laterales */
  function limPunto(P, Q, c) {
    var p = P, q = Q, veces = 0;
    while (grado(q) > 0 && esCero(ev(p, c)) && esCero(ev(q, c))) {
      p = ruffini(p, c).q; q = ruffini(q, c).q; veces++;
    }
    var pc = ev(p, c), qc = ev(q, c);
    if (!esCero(qc)) return { tipo: 'num', v: div(pc, qc), veces: veces, p: p, q: q, pc: pc, qc: qc };
    var m = 0, r = q;
    while (grado(r) > 0 && esCero(ev(r, c))) { r = ruffini(r, c).q; m++; }
    var base = sg(pc) * sg(ev(r, c));
    var der = base, izq = base * (m % 2 ? -1 : 1);
    return { tipo: 'inf', izq: izq, der: der, m: m, veces: veces, p: p, q: q, pc: pc, qc: qc };
  }
  function inf(s) { return s > 0 ? '+\\infty' : '-\\infty'; }
  function limTex(x, cuerpo) { return '\\displaystyle\\lim_{x\\to ' + x + '}' + cuerpo; }

  /* ------------------------------------------------------------------
     4 · gráficas de funciones
     ------------------------------------------------------------------ */
  var COL = { azul: '#1a6fc4', naranja: '#e07b00', verde: '#2e7d32', rojo: '#c0392b',
              gris: '#aab6c3', eje: '#5b6774', texto: '#26313d', suave: '#dbe8f6' };
  var ANCHO = 680, CLIP = 0;
  function sx(x, y, s, o) {
    o = o || {};
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (o.size || 14) +
      '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || COL.texto) + '"' +
      (o.weight ? ' font-weight="' + o.weight + '"' : '') + '>' + s + '</text>';
  }
  function sl(x1, y1, x2, y2, c, w, dash) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
      '" stroke="' + (c || COL.eje) + '" stroke-width="' + (w || 1.5) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }
  function marcas(a, b, n) {
    var paso = (b - a) / (n || 8), base = Math.pow(10, Math.floor(Math.log10(paso))), m = paso / base;
    paso = base * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10);
    var v = [], x = Math.ceil(a / paso - 1e-9) * paso;
    for (; x <= b + paso * 1e-6; x += paso) v.push(red(x, 8));
    return v;
  }
  /* spec: {x0,x1,y0,y1, segs:[{f,a,b,color,w,dash}], vlines:[{x,l,color}],
     hlines:[{y,l,color}], pts:[{x,y,open,color,l}], H, alt, pie} */
  function grafica(spec) {
    var W = ANCHO, H = spec.H || Math.max(230, Math.min(360, Math.round(W * 0.6)));
    var L = 8, Rr = 8, T = 10, B = 10;
    var x0 = spec.x0, x1 = spec.x1, y0 = spec.y0, y1 = spec.y1;
    var X = function (v) { return L + (v - x0) / (x1 - x0) * (W - L - Rr); };
    var Y = function (v) { return H - B - (v - y0) / (y1 - y0) * (H - T - B); };
    var id = 'int8clip' + (++CLIP);
    var b = '<defs><clipPath id="' + id + '"><rect x="' + L + '" y="' + T + '" width="' + (W - L - Rr) + '" height="' + (H - T - B) + '"/></clipPath></defs>';
    var ejeY = x0 <= 0 && x1 >= 0 ? X(0) : X(x0), ejeX = y0 <= 0 && y1 >= 0 ? Y(0) : Y(y0);
    var nx = Math.max(4, Math.floor(W / 70));
    marcas(x0, x1, nx).forEach(function (v) {
      b += sl(X(v), T, X(v), H - B, '#eef1f5', 1);
      if (Math.abs(v) > 1e-9 && X(v) > L + 10 && X(v) < W - Rr - 10) b += sx(X(v), Math.min(H - 3, ejeX + 15), nu(v, 3), { size: 13, fill: COL.eje });
    });
    marcas(y0, y1, 7).forEach(function (v) {
      b += sl(L, Y(v), W - Rr, Y(v), '#eef1f5', 1);
      if (Math.abs(v) > 1e-9 && Y(v) > T + 8 && Y(v) < H - B - 6) b += sx(Math.max(L + 2, ejeY - 5), Y(v) + 4, nu(v, 3), { size: 13, fill: COL.eje, anchor: ejeY - 5 < L + 20 ? 'start' : 'end' });
    });
    b += sl(L, ejeX, W - Rr, ejeX, COL.eje, 1.5) + sl(ejeY, T, ejeY, H - B, COL.eje, 1.5);
    b += sx(W - Rr - 6, ejeX - 6, 'x', { size: 14, fill: COL.eje }) + sx(ejeY + 9, T + 11, 'y', { size: 14, fill: COL.eje });
    var g = '<g clip-path="url(#' + id + ')">';
    (spec.rects || []).forEach(function (r) {
      g += '<rect x="' + X(r.a).toFixed(1) + '" y="' + Y(Math.max(r.h, 0)).toFixed(1) + '" width="' + (X(r.b) - X(r.a)).toFixed(1) +
        '" height="' + Math.abs(Y(0) - Y(r.h)).toFixed(1) + '" fill="' + r.fill + '" stroke="#5b6774" stroke-width=".7"/>';
    });
    (spec.areas || []).forEach(function (z) {
      var a = Math.max(x0, z.a), c = Math.min(x1, z.b), N = 400, alto_ = y1 - y0;
      if (!(c > a)) return;
      var abajo = z.g || function () { return 0; };
      var tope = function (y) { return Math.max(y0 - alto_, Math.min(y1 + alto_, y)); };
      var poligono = function (fa, fb, color) {
        var d = '', i, x;
        for (i = 0; i <= N; i++) { x = a + (c - a) * i / N; d += (i ? 'L' : 'M') + X(x).toFixed(1) + ' ' + Y(tope(fa(x))).toFixed(1); }
        for (i = N; i >= 0; i--) { x = a + (c - a) * i / N; d += 'L' + X(x).toFixed(1) + ' ' + Y(tope(fb(x))).toFixed(1); }
        return '<path class="int-area" d="' + d + 'Z" fill="' + color + '" opacity=".7"/>';
      };
      if (z.signo) g += poligono(function (x) { return Math.max(z.f(x), 0); }, abajo, '#9cc3ea') + poligono(function (x) { return Math.min(z.f(x), 0); }, abajo, '#f0a8a0');
      else g += poligono(z.f, abajo, z.color || '#9cc3ea');
    });
    (spec.hlines || []).forEach(function (h) { g += sl(L, Y(h.y), W - Rr, Y(h.y), h.color || COL.naranja, 2, '8 5'); });
    (spec.vlines || []).forEach(function (v) { g += sl(X(v.x), T, X(v.x), H - B, v.color || COL.rojo, 2, '8 5'); });
    var alto = y1 - y0;
    (spec.segs || []).forEach(function (s) {
      var lo = Math.max(x0, s.a === undefined ? x0 : s.a), hi = Math.min(x1, s.b === undefined ? x1 : s.b);
      if (!(hi > lo)) return;
      var N = 600, d = '', prev = null, i;
      for (i = 0; i <= N; i++) {
        var x = lo + (hi - lo) * i / N;
        if (i === 0 && s.a !== undefined) x = lo + (hi - lo) * 1e-7;
        if (i === N && s.b !== undefined) x = hi - (hi - lo) * 1e-7;
        var y = s.f(x);
        if (!Number.isFinite(y)) { prev = null; continue; }
        var salto = prev !== null && ((prev > y1 && y < y0) || (prev < y0 && y > y1) ||
          (Math.abs(y - prev) > alto * 0.6 && (y - prev) * (s.f((x + lo + (hi - lo) * (i - 1) / N) / 2) - prev) < 0));
        var cy = Math.max(y0 - alto, Math.min(y1 + alto, y));
        d += (prev === null || salto ? 'M' : 'L') + X(x).toFixed(1) + ' ' + Y(cy).toFixed(1);
        prev = y;
      }
      g += '<path d="' + d + '" fill="none" stroke="' + (s.color || COL.azul) + '" stroke-width="' + (s.w || 2.8) + '"' +
        (s.dash ? ' stroke-dasharray="' + s.dash + '"' : '') + ' stroke-linejoin="round"/>';
    });
    g += '</g>';
    b += g;
    (spec.pts || []).forEach(function (p) {
      if (p.x < x0 || p.x > x1 || p.y < y0 || p.y > y1) return;
      var c = p.color || COL.azul;
      b += '<circle cx="' + X(p.x).toFixed(1) + '" cy="' + Y(p.y).toFixed(1) + '" r="5" fill="' + (p.open ? '#fff' : c) + '" stroke="' + c + '" stroke-width="2.4"/>';
    });
    (spec.hlines || []).forEach(function (h) {
      if (h.l && h.y > y0 && h.y < y1) b += sx(W - Rr - 4, Y(h.y) - 5, h.l, { size: 14, anchor: 'end', fill: h.color || COL.naranja, weight: 700 });
    });
    (spec.vlines || []).forEach(function (v, i) {
      if (v.l && v.x > x0 && v.x < x1) {
        var der = X(v.x) < W - 80;
        b += sx(X(v.x) + (der ? 5 : -5), H - B - 6 - (i % 2) * 16, v.l, { size: 14, anchor: der ? 'start' : 'end', fill: v.color || COL.rojo, weight: 700 });
      }
    });
    return '<figure class="ap-fig dr-graf"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(spec.alt || t('Gráfica de la función', 'Gràfica de la funció', 'Graph of the function')) + '">' + b + '</svg>' +
      (spec.pie ? '<figcaption class="ap-figcap">' + spec.pie + '</figcaption>' : '') + '</figure>';
  }

  /* ------------------------------------------------------------------
     5 · armazón común de los applets
     ------------------------------------------------------------------ */
  function shell(node, title, instr, fields, compute) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">Applet · ' + esc(title) + '</h4>' +
      '<div class="mx-instr">' + texifica(instr) + '</div>' +
      '<div class="mx-inputs"></div><div class="ap-chips"></div>' +
      '<div class="mx-out ap-out" aria-live="polite"></div>';
    tex(node);
    var inp = node.querySelector('.mx-inputs');
    var chips = node.querySelector('.ap-chips');
    var out = node.querySelector('.mx-out');
    var ctl = {}, extra = {};

    (fields || []).forEach(function (f) {
      if (f.type === 'presets') {
        f.list.forEach(function (p) {
          var b = document.createElement('button');
          b.type = 'button'; b.className = 'ap-chip'; b.textContent = p.label;
          b.addEventListener('click', function () { if (p.apply) p.apply(ctl, extra); run(); });
          chips.appendChild(b);
        });
        return;
      }
      if (f.type === 'boton') {
        var bb = document.createElement('button');
        bb.type = 'button'; bb.className = 'ap-chip ap-chip-accion'; bb.textContent = f.label;
        bb.addEventListener('click', function () { if (f.onClick) f.onClick(ctl, extra); run(); });
        chips.appendChild(bb);
        return;
      }
      var lab = document.createElement('label');
      lab.className = 'mx-field';
      var cap = document.createElement('span');
      cap.innerHTML = texifica(f.label);
      lab.appendChild(cap);
      var el;
      if (f.type === 'select') {
        el = document.createElement('select');
        f.options.forEach(function (o) {
          var op = document.createElement('option');
          op.value = o.value; op.textContent = o.label;
          el.appendChild(op);
        });
        if (f.value !== undefined) el.value = f.value;
        lab.appendChild(el);
      } else if (f.type === 'range') {
        el = document.createElement('input');
        el.type = 'range'; el.min = f.min; el.max = f.max; el.step = f.step || 1; el.value = f.value;
        var live = document.createElement('span');
        live.className = 'mx-mono';
        var pinta = function () { live.textContent = escribe(el.value).replace('-', '−'); };
        el.addEventListener('input', pinta);
        lab.appendChild(el); lab.appendChild(live);
        el._pinta = pinta; pinta();
      } else {
        el = document.createElement('input');
        el.type = 'text';
        el.value = f.value === undefined ? '' : escribe(f.value);
        el.setAttribute('autocomplete', 'off');
        lab.appendChild(el);
      }
      el.className = 'mx-in';
      el.setAttribute('data-campo', f.id);
      ctl[f.id] = el;
      inp.appendChild(lab);
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });
    if (!chips.children.length) chips.style.display = 'none';
    if (!inp.children.length) inp.style.display = 'none';
    tex(inp);

    var ultimo = 0;
    function medir() {
      var w = out.clientWidth;
      ultimo = w;
      ANCHO = w ? Math.max(260, Math.min(720, w - 30)) : 680;
    }
    function run() {
      medir();
      var v = {};
      Object.keys(ctl).forEach(function (key) {
        if (ctl[key]._pinta) ctl[key]._pinta();
        v[key] = ctl[key].value;
      });
      try {
        var h = compute(v, ctl, extra);
        out.innerHTML = texifica(h === undefined ? '' : h);
        tex(out);
      } catch (e) {
        out.innerHTML = '<div class="mx-bad ap-err">' + esc(e.message) + '</div>';
      }
    }
    run();
    if (window.ResizeObserver) {
      new ResizeObserver(function () {
        var w = out.clientWidth;
        if (w && Math.abs(w - ultimo) > 24) run();
      }).observe(out);
    }
    return { run: run, ctl: ctl, out: out, extra: extra, node: node };
  }

  function resultado(valor, etiqueta) {
    return '<div class="ap-res"><span class="ap-res-num">' + valor + '</span><span class="ap-res-lab">' + etiqueta + '</span></div>';
  }
  function tarjeta(tit, cuerpo, clase) {
    return '<div class="ap-card ' + (clase || '') + '"><div class="ap-card-tit">' + tit + '</div>' + cuerpo + '</div>';
  }
  function nota(s)  { return '<div class="mx-info">' + s + '</div>'; }
  function aviso(s) { return '<div class="ap-warn">' + s + '</div>'; }
  function bien(s)  { return '<div class="ap-ok">' + s + '</div>'; }
  function mal(s)   { return '<div class="mx-bad">' + s + '</div>'; }
  function kvs(pares) {
    return '<div class="ap-kvs">' + pares.map(function (p) {
      return '<span class="ap-kv">' + p[0] + ': <b>' + p[1] + '</b></span>';
    }).join('') + '</div>';
  }
  function tabla(cab, filas) {
    var h = '<div class="ap-tblwrap"><table class="ap-tbl ap-prob"><thead><tr>';
    cab.forEach(function (c) { h += '<th>' + c + '</th>'; });
    h += '</tr></thead><tbody>';
    filas.forEach(function (f) {
      h += '<tr' + (f.clase ? ' class="' + f.clase + '"' : '') + '>';
      (f.celdas || f).forEach(function (c, i) { h += i === 0 ? '<th>' + c + '</th>' : '<td>' + c + '</td>'; });
      h += '</tr>';
    });
    return h + '</tbody></table></div>';
  }
  function pasos(L) { return '<ol class="ap-pasos">' + L.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>'; }
  function preset(valores) {
    return function (ctl) {
      Object.keys(valores).forEach(function (key) {
        if (!ctl[key]) return;
        ctl[key].value = ctl[key].tagName === 'SELECT' || ctl[key].type === 'range' ? valores[key] : escribe(valores[key]);
      });
    };
  }
  function ver(ctl, id, si) { if (ctl[id]) ctl[id].parentNode.style.display = si ? '' : 'none'; }

  /* cuestionario: cada caso con sus propias opciones o con las comunes */
  function quiz(node, title, instr, opciones, casos) {
    var api = shell(node, title, instr, [
      { type: 'boton', label: t('Empezar de nuevo', 'Torna a començar', 'Start again'),
        onClick: function (c, extra) { extra.r = {}; } }
    ], function (v, ctl, extra) {
      extra.r = extra.r || {};
      var hechas = Object.keys(extra.r).length;
      var bienN = Object.keys(extra.r).filter(function (i) { return extra.r[i] === casos[i].ok; }).length;
      var h = kvs([[t('Respondidas', 'Respostes', 'Answered'), hechas + ' / ' + casos.length],
                   [t('Aciertos', 'Encerts', 'Correct'), String(bienN)]]);
      casos.forEach(function (c, i) {
        var r = extra.r[i], ops = c.ops || opciones;
        var cuerpo = (typeof c.q === 'function' ? c.q() : '<p>' + c.q + '</p>') + '<div class="ap-quiz-botones">' + ops.map(function (o, j) {
          var cls = 'ap-chip' + (r === j ? (j === c.ok ? ' ap-bien' : ' ap-mal') : '');
          return '<button type="button" class="' + cls + '" data-caso="' + i + '" data-op="' + j + '" aria-pressed="' + (r === j) + '">' + o + '</button>';
        }).join('') + '</div>';
        if (r !== undefined) {
          cuerpo += r === c.ok
            ? bien('<b>' + t('Correcto.', 'Correcte.', 'Correct.') + '</b> ' + c.por)
            : mal(t('No. Vuelve a pensarlo y prueba con otra respuesta.',
                    'No. Torna-hi i prova amb una altra resposta.',
                    'No. Think again and try another answer.'));
        }
        h += tarjeta(t('Caso ', 'Cas ', 'Case ') + (i + 1), cuerpo);
      });
      return h;
    });
    api.out.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-caso]');
      if (!b) return;
      var i = b.getAttribute('data-caso'), j = b.getAttribute('data-op');
      api.extra.r[i] = Number(j);
      api.run();
      var nuevo = api.out.querySelector('button[data-caso="' + i + '"][data-op="' + j + '"]');
      if (nuevo) nuevo.focus({ preventScroll: true });
    });
  }

  /* ------------------------------------------------------------------
     7 · integrales: utilidades comunes del Tema 8
     ------------------------------------------------------------------ */
  var SEP = COMA ? ';\\ ' : ',\\ ';
  function par(a, b) { return '(' + a + SEP + b + ')'; }
  function deriv(p) {
    var n = p.length - 1;
    if (n < 1) return [CERO];
    return trim(p.slice(0, n).map(function (a, i) { return mul(a, F(n - i)); }));
  }
  /* primitiva (con constante 0) de un polinomio, con fracciones exactas */
  function prim(p) {
    var n = p.length - 1;
    var r = p.map(function (a, i) { return div(a, F(n - i + 1)); });
    r.push(CERO);
    return trim(r);
  }
  function integralEx(p, a, b) { var P = prim(p); return sub(ev(P, b), ev(P, a)); }
  function nTerm(p) { return p.filter(function (a) { return !esCero(a); }).length; }
  function par_(p) { return nTerm(p) > 1 ? '\\left(' + pt(p) + '\\right)' : pt(p); }

  function raizEntera(n) { var r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; }
  /* ceros reales distintos de un polinomio, ordenados */
  function xIgual(c) { return c.aprox ? 'x\\approx ' + c.tex : 'x=' + c.tex; }
  function ceros(p) {
    var out = [];
    if (grado(p) < 1) return out;
    var rr = raices(p), q = rr.resto;
    rr.rs.forEach(function (r) { out.push({ v: val(r.c), tex: ft(r.c), ex: r.c }); });
    function mete(v, tex, aprox) {
      if (!out.some(function (o) { return Math.abs(o.v - v) < 1e-7; })) out.push({ v: v, tex: tex, ex: null, aprox: aprox });
    }
    if (grado(q) === 2) {
      var a = q[0], b = q[1], c = q[2], D = sub(mul(b, b), mul(F(4), mul(a, c)));
      if (val(D) > 0) {
        [-1, 1].forEach(function (s) {
          var v = (-val(b) + s * Math.sqrt(val(D))) / (2 * val(a));
          if (esCero(b)) {
            var u = neg(div(c, a));
            mete(v, (v < 0 ? '-' : '') + '\\sqrt{' + ft(u) + '}', false);
          } else mete(v, k(v, 3), true);
        });
      }
    } else if (grado(q) > 2) {
      raicesNum(q).forEach(function (v) { mete(v, k(v, 3), true); });
    }
    return out.sort(function (x, y) { return x.v - y.v; });
  }
  function punto_(c) { return { v: val(c), tex: ft(c), ex: c }; }

  /* parte [a,b] por los ceros de p y calcula la integral de cada tramo */
  function recintos(p, a, b) {
    var P = prim(p);
    var cortes = nulo(p) ? [] : ceros(p).filter(function (c) { return c.v > a.v + 1e-9 && c.v < b.v - 1e-9; });
    var pts = [a].concat(cortes, [b]), partes = [], total = 0, totalEx = CERO, neto = 0, i;
    for (i = 0; i + 1 < pts.length; i++) {
      var u = pts[i], w = pts[i + 1], ex = null, v;
      if (u.ex && w.ex) { ex = sub(ev(P, w.ex), ev(P, u.ex)); v = val(ex); }
      else v = evn(P, w.v) - evn(P, u.v);
      partes.push({ a: u, b: w, v: v, ex: ex, tex: ex ? ft(ex) : k(v, 4) });
      total += Math.abs(v); neto += v;
      totalEx = totalEx && ex ? add(totalEx, F(Math.abs(ex.n), ex.d)) : null;
    }
    return { P: P, cortes: cortes, pts: pts, partes: partes, total: total, totalEx: totalEx, neto: neto };
  }
  /* «= 34/3» si es exacto, «≈ 11,3333» si no */
  function igualA(ex, v) { return ex ? '=' + ft(ex) : '\\approx ' + k(v, 4); }
  function conAprox(ex, v) { return ex ? ft(ex) + (ex.d > 1 ? (Math.abs(v * 1e4 - Math.round(v * 1e4)) < 1e-7 ? '=' : '\\approx ') + k(v, 4) : '') : k(v, 4); }

  function simpson(f, a, b, n) {
    n = n || 2000;
    var h = (b - a) / n, s = f(a) + f(b), i;
    for (i = 1; i < n; i++) s += f(a + i * h) * (i % 2 ? 4 : 2);
    return s * h / 3;
  }
  function rangoVals(fs, a, b) {
    var lo = 0, hi = 0, i;
    fs.forEach(function (f) {
      for (i = 0; i <= 200; i++) {
        var y = f(a + (b - a) * i / 200);
        if (Number.isFinite(y)) { lo = Math.min(lo, y); hi = Math.max(hi, y); }
      }
    });
    var m = (hi - lo) * 0.12 || 1;
    return [lo - m, hi + m];
  }

  /* ------------------------------------------------------------------
     8 · lectura de una expresión en x escrita por el alumno
     ------------------------------------------------------------------ */
  var FUNS = {
    ln: Math.log, log: Math.log10, sqrt: Math.sqrt, raiz: Math.sqrt, arrel: Math.sqrt, cbrt: Math.cbrt,
    sin: Math.sin, sen: Math.sin, sinus: Math.sin, cos: Math.cos, tan: Math.tan, tg: Math.tan,
    arctg: Math.atan, arctan: Math.atan, atan: Math.atan, arcsin: Math.asin, arcsen: Math.asin, asin: Math.asin,
    arccos: Math.acos, acos: Math.acos, abs: Math.abs, exp: Math.exp
  };
  var NOMBRES = Object.keys(FUNS).concat(['pi', 'x', 'e']).sort(function (a, b) { return b.length - a.length; });
  function compila(txt) {
    var mala = function () {
      throw Error(t('No entiendo la expresión. Escribe, por ejemplo: x^3 + 2x, ln|x|, e^(2x)/2, -cos(3x)/3 o sqrt(x^2+1). Revisa los paréntesis.',
        'No entenc l’expressió. Escriu, per exemple: x^3 + 2x, ln|x|, e^(2x)/2, -cos(3x)/3 o sqrt(x^2+1). Revisa els parèntesis.',
        'I cannot read the expression. Type, for example: x^3 + 2x, ln|x|, e^(2x)/2, -cos(3x)/3 or sqrt(x^2+1). Check the brackets.'));
    };
    var s = String(txt || '').toLowerCase().replace(/−/g, '-').replace(/[·×]/g, '*').replace(/²/g, '^2').replace(/³/g, '^3')
      .replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/∛/g, 'cbrt').replace(/(\d),(\d)/g, '$1.$2')
      .replace(/\+\s*[kc]\s*$/, '');
    var tk = [], i = 0;
    while (i < s.length) {
      var ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      var m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)/);
      if (m) { tk.push({ n: Number(m[0]) }); i += m[0].length; continue; }
      if ('+-*/^()|'.indexOf(ch) >= 0) { tk.push({ o: ch }); i++; continue; }
      var nom = null, j;
      for (j = 0; j < NOMBRES.length; j++) if (s.startsWith(NOMBRES[j], i)) { nom = NOMBRES[j]; break; }
      if (!nom) mala();
      tk.push({ w: nom }); i += nom.length;
    }
    if (!tk.length || tk.length > 120) mala();
    var p = 0;
    function es(o) { return tk[p] && tk[p].o === o; }
    function come(o) { if (!es(o)) mala(); p++; }
    function empiezaFactor() { var z = tk[p]; return !!z && (z.n !== undefined || z.w !== undefined || z.o === '('); }
    function expr() {
      var a = term();
      while (es('+') || es('-')) {
        var op = tk[p++].o;
        a = (function (u, v, o) { return o === '+' ? function (x) { return u(x) + v(x); } : function (x) { return u(x) - v(x); }; })(a, term(), op);
      }
      return a;
    }
    function term() {
      var a = unario();
      for (;;) {
        if (es('*') || es('/')) {
          var op = tk[p++].o;
          a = (function (u, v, o) { return o === '*' ? function (x) { return u(x) * v(x); } : function (x) { return u(x) / v(x); }; })(a, unario(), op);
        } else if (empiezaFactor()) {
          a = (function (u, v) { return function (x) { return u(x) * v(x); }; })(a, potencia());
        } else return a;
      }
    }
    function unario() {
      if (es('-')) { p++; var u = unario(); return function (x) { return -u(x); }; }
      if (es('+')) { p++; return unario(); }
      return potencia();
    }
    function potencia() {
      var base = atomo();
      if (es('^')) {
        p++;
        var ex = unario();
        return function (x) {
          var b = base(x), e = ex(x);
          if (b < 0 && !Number.isInteger(e)) {
            /* exponente fraccionario de denominador impar: x^(2/3), x^(5/3)… */
            var q;
            for (q = 3; q <= 9; q += 2) {
              var n = e * q;
              if (Math.abs(n - Math.round(n)) < 1e-9) return (Math.round(n) % 2 ? -1 : 1) * Math.pow(-b, e);
            }
          }
          return Math.pow(b, e);
        };
      }
      return base;
    }
    function atomo() {
      var z = tk[p];
      if (!z) mala();
      if (z.n !== undefined) { p++; return function () { return z.n; }; }
      if (z.o === '(') { p++; var a = expr(); come(')'); return a; }
      if (z.o === '|') { p++; var b = expr(); come('|'); return function (x) { return Math.abs(b(x)); }; }
      if (z.w === 'x') { p++; return function (x) { return x; }; }
      if (z.w === 'e') { p++; return function () { return Math.E; }; }
      if (z.w === 'pi') { p++; return function () { return Math.PI; }; }
      if (z.w) {
        p++;
        var f = FUNS[z.w], exp = null;
        if (es('^')) { p++; exp = atomo(); }            /* cos^2(x) */
        var arg;
        if (es('(') || es('|')) arg = atomo();
        else {                                           /* sen 2x, ln x */
          arg = potencia();
          while (tk[p] && (tk[p].w === 'x')) arg = (function (u, v) { return function (x) { return u(x) * v(x); }; })(arg, potencia());
        }
        var g = function (x) { return f(arg(x)); };
        return exp ? function (x) { return Math.pow(g(x), exp(x)); } : g;
      }
      mala();
    }
    var r = expr();
    if (p !== tk.length) mala();
    return r;
  }
  /* ¿la derivada de G coincide con f? */
  function SEN() { return t('\\operatorname{sen}', '\\sin', '\\sin'); }
  function TG() { return t('\\operatorname{tg}', '\\operatorname{tg}', '\\tan'); }
  var MUESTRA = [0.72, 1.31, -0.65, 0.31, -1.45, 1.87, 0.93, -0.28, 0.13, -0.11, 2.63, -2.35, 3.41, -3.3, 4.72, -4.3, 6.1];
  function esPrimitiva(G, f) {
    var h = 1e-5, n = 0, falta = 0, mal_ = null, i;
    for (i = 0; i < MUESTRA.length; i++) {
      var x = MUESTRA[i], y = f(x);
      if (!Number.isFinite(y) || Math.abs(y) > 1e5) continue;
      var d = (G(x + h) - G(x - h)) / (2 * h);
      if (!Number.isFinite(d)) { falta++; continue; }
      n++;
      if (Math.abs(d - y) > 2e-4 * Math.max(1, Math.abs(y))) { mal_ = { x: x, d: d, y: y }; break; }
    }
    return { ok: !mal_ && n >= 3, n: n, falta: falta, mal: mal_ };
  }

  /* ==================================================================
     Utilidades de presentación de los applets 8.1 - 8.5
     ================================================================== */
  function chips(L) {
    return { type: 'presets', list: L.map(function (o) { return { label: o.l, apply: function (ctl) { preset(o.v)(ctl); } }; }) };
  }
  function coef(C) { return C.n === C.d ? '' : (C.n === -C.d ? '-' : ft(C) + '\\,'); }
  /* c·x^e  (e entero ≥ 0) */
  function xm(c, e) {
    var x = e === 0 ? '' : e === 1 ? 'x' : 'x^{' + e + '}';
    if (!x) return ft(c);
    return c.n === c.d ? x : c.n === -c.d ? '-' + x : ft(c) + x;
  }
  /* f(x) = a·x^m + b */
  function fTex(a, b, m) {
    var s = xm(a, m);
    return s + (esCero(b) ? '' : (sg(b) > 0 ? '+' : '-') + ft(F(Math.abs(b.n), b.d)));
  }
  function derivada(expr) { return '\\left(' + expr + '\\right)\''; }
  function comprobado(sinCadena) {
    return bien('<b>' + t('Comprueba siempre:', 'Comprova sempre:', 'Always check:') + '</b> ' +
      t('deriva el resultado' + (sinCadena ? '' : ' (regla de la cadena)') + ' y tiene que salir el integrando.',
        'deriva el resultat' + (sinCadena ? '' : ' (regla de la cadena)') + ' i ha de sortir l’integrand.',
        'differentiate the result (chain rule) and you must get the integrand back.'));
  }
  function datos(v) {
    var a = fr(v.a, 'a'), b = fr(v.b, 'b'), c = fr(v.c, 'c'), m = Number(v.m);
    if (esCero(a)) throw Error(t('a no puede ser 0.', 'a no pot ser 0.', 'a cannot be 0.'));
    if (esCero(c)) throw Error(t('c no puede ser 0.', 'c no pot ser 0.', 'c cannot be 0.'));
    return { a: a, b: b, c: c, m: m, f: fTex(a, b, m), df: xm(mul(a, F(m)), m - 1), num: xm(c, m - 1), fac: div(c, mul(a, F(m))) };
  }
  function camposF(def, extra) {
    return [
      { id: 'c', label: 'c', type: 'text', value: def.c },
      { id: 'm', label: t('$m$ (grado de $f$)', '$m$ (grau de $f$)', '$m$ (degree of $f$)'), type: 'select', value: def.m,
        options: [1, 2, 3].map(function (x) { return { value: x, label: String(x) }; }) },
      { id: 'a', label: 'a', type: 'text', value: def.a },
      { id: 'b', label: 'b', type: 'text', value: def.b }
    ].concat(extra || []);
  }
  function pasoFactor(d, cuerpoAntes, cuerpoDespues) {
    var igual = d.fac.n === d.fac.d;
    return '<b>' + t('Completar la derivada.', 'Completar la derivada.', 'Complete the derivative.') + '</b> ' +
      t('Necesitamos ', 'Necessitem ', 'We need ') + K('f\'(x)=' + d.df) + t(' y tenemos ', ' i tenim ', ' and we have ') + K(d.num) + '. ' +
      (igual ? t('Ya está completa: no hace falta ningún número.', 'Ja és completa: no cal cap nombre.', 'It is already complete: no number is needed.')
        : t('Multiplicamos y dividimos por el número que falta:', 'Multipliquem i dividim pel nombre que falta:', 'We multiply and divide by the missing number:') +
          KD(cuerpoAntes + '=' + coef(d.fac) + cuerpoDespues));
  }

  /* ==================================================================
     8.1 · De la velocidad a la distancia y familia de primitivas
     ================================================================== */
  R.coche = function (node) {
    shell(node, t('Del velocímetro a la distancia', 'Del velocímetre a la distància', 'From speed to distance'),
      t('La distancia recorrida es el <b>área</b> que queda bajo la gráfica velocidad–tiempo. Cambia el tipo de movimiento y la duración.',
        'La distància recorreguda és l’<b>àrea</b> que queda sota la gràfica velocitat–temps. Canvia el tipus de moviment i la durada.',
        'The distance travelled is the <b>area</b> under the speed–time graph. Change the type of motion and the duration.'), [
      { id: 'tipo', label: t('Movimiento', 'Moviment', 'Motion'), type: 'select', value: 'cte', options: [
        { value: 'cte', label: t('Velocidad constante', 'Velocitat constant', 'Constant speed') },
        { value: 'lin', label: t('Acelera poco a poco', 'Accelera a poc a poc', 'Speeds up steadily') },
        { value: 'par', label: t('Arranca y frena', 'Arrenca i frena', 'Starts and brakes') }] },
      { id: 'v', label: t('Velocidad (km/h)', 'Velocitat (km/h)', 'Speed (km/h)'), type: 'range', min: 40, max: 120, step: 10, value: 90 },
      { id: 'T', label: t('Horas', 'Hores', 'Hours'), type: 'range', min: 1, max: 6, step: 1, value: 4 }
    ], function (v, ctl) {
      var V = Number(v.v), T = Number(v.T), f, d, formula;
      ver(ctl, 'v', v.tipo === 'cte');
      if (v.tipo === 'cte') {
        f = function () { return V; };
        d = V * T;
        formula = 'd=v\\cdot t=' + V + '\\cdot ' + T + '=' + d + '\\text{ km}';
      } else if (v.tipo === 'lin') {
        f = function (x) { return 30 + 15 * x; };
        d = 30 * T + 7.5 * T * T;
        formula = 'd=\\int_0^{' + T + '}(30+15t)\\,dt=\\left[30t+\\dfrac{15t^2}{2}\\right]_0^{' + T + '}=' + k(d, 2) + '\\text{ km}';
      } else {
        f = function (x) { return 400 * x * (T - x) / (T * T); };
        d = 200 * T / 3;
        formula = 'd=\\int_0^{' + T + '}\\dfrac{400}{' + (T * T) + '}\\,t\\,(' + T + '-t)\\,dt=' + conAprox(F(200 * T, 3), d) + '\\text{ km}';
      }
      return kvs([[t('Distancia = área', 'Distància = àrea', 'Distance = area'), nu(d, 2) + ' km']]) + KD(formula) +
        grafica({ x0: -0.3, x1: 6.4, y0: -10, y1: 145, segs: [{ f: f, a: 0, b: T }], areas: [{ f: f, a: 0, b: T }],
          alt: t('Velocidad frente a tiempo con el área sombreada', 'Velocitat davant del temps amb l’àrea ombrejada', 'Speed against time with the area shaded'),
          pie: t('Eje X: horas. Eje Y: km/h. Área sombreada: kilómetros.', 'Eix X: hores. Eix Y: km/h. Àrea ombrejada: quilòmetres.', 'X axis: hours. Y axis: km/h. Shaded area: kilometres.') });
    });
  };

  var FAMILIAS = {
    x2: { f: '3x^2', F: 'x^3', df: function (x) { return 3 * x * x; }, G: function (x) { return x * x * x; } },
    x1: { f: '2x', F: 'x^2', df: function (x) { return 2 * x; }, G: function (x) { return x * x; } },
    lin: { f: 'x-1', F: '\\dfrac{x^2}{2}-x', df: function (x) { return x - 1; }, G: function (x) { return x * x / 2 - x; } },
    cos: { f: '\\cos x', get F() { return t('\\operatorname{sen}x', '\\sin x', '\\sin x'); }, df: Math.cos, G: Math.sin },
    exp: { f: 'e^x', F: 'e^x', df: Math.exp, G: Math.exp }
  };
  R.familia = function (node) {
    shell(node, t('Infinitas primitivas', 'Infinites primitives', 'Infinitely many primitives'),
      t('Mueve $k$: la gráfica sube o baja, pero en cada $x_0$ la <b>pendiente</b> de la tangente no cambia, porque todas tienen la misma derivada.',
        'Mou $k$: la gràfica puja o baixa, però a cada $x_0$ el <b>pendent</b> de la tangent no canvia, perquè totes tenen la mateixa derivada.',
        'Move $k$: the graph goes up or down, but at every $x_0$ the <b>slope</b> of the tangent stays the same, because they all have the same derivative.'), [
      { id: 'fam', label: t('Función $f$', 'Funció $f$', 'Function $f$'), type: 'select', value: 'x1', options: [
        { value: 'x1', label: '2x' }, { value: 'x2', label: '3x²' }, { value: 'lin', label: 'x − 1' }, { value: 'cos', label: 'cos x' }, { value: 'exp', label: 'eˣ' }] },
      { id: 'kk', label: '$k$', type: 'range', min: -4, max: 4, step: 1, value: 1 },
      { id: 'x0', label: '$x_0$', type: 'range', min: -2, max: 2, step: 0.5, value: 1 }
    ], function (v) {
      var D = FAMILIAS[v.fam], kk = Number(v.kk), x0 = Number(v.x0), m = D.df(x0), segs = [], pts = [];
      [-4, -2, 0, 2, 4].forEach(function (j) {
        segs.push({ f: function (x) { return D.G(x) + j; }, color: '#c5cfda', w: 1.4 });
      });
      segs.push({ f: function (x) { return D.G(x) + kk; }, w: 3 });
      [kk, kk >= 0 ? kk - 4 : kk + 4].forEach(function (j) {
        var y = D.G(x0) + j;
        segs.push({ f: function (x) { return y + m * (x - x0); }, a: x0 - 0.7, b: x0 + 0.7, color: COL.naranja, w: 2.4 });
        pts.push({ x: x0, y: y, color: COL.naranja });
      });
      var F_ = D.F + (kk === 0 ? '' : (kk > 0 ? '+' : '-') + Math.abs(kk));
      return KD('F(x)=' + F_ + '\\quad\\Rightarrow\\quad F\'(x)=' + D.f + '=f(x)') +
        kvs([[t('Pendiente en ', 'Pendent a ', 'Slope at ') + 'x₀ = ' + nu(x0, 1), nu(m, 3)]]) +
        grafica({ x0: -3, x1: 3, y0: -6, y1: 8, segs: segs, pts: pts,
          pie: t('Azul: la primitiva elegida. Gris: otras. Naranja: tangentes paralelas.', 'Blau: la primitiva triada. Gris: altres. Taronja: tangents paral·leles.', 'Blue: the chosen primitive. Grey: others. Orange: parallel tangents.') });
    });
  };

  /* ==================================================================
     8.2 · Comprobar una primitiva derivándola
     ================================================================== */
  R.comprueba = function (node) {
    shell(node, t('¿Está bien mi primitiva?', 'Està bé la meva primitiva?', 'Is my primitive right?'),
      t('Escribe una función $f(x)$ y la primitiva $F(x)$ que hayas encontrado. El applet <b>deriva</b> tu respuesta y la compara con $f$. Puedes escribir: <code>x^3</code>, <code>ln|x|</code>, <code>e^(2x)/2</code>, <code>-cos(3x)/3</code>, <code>sqrt(x^2+1)</code>, <code>arctg(x)</code>.',
        'Escriu una funció $f(x)$ i la primitiva $F(x)$ que hagis trobat. L’applet <b>deriva</b> la teva resposta i la compara amb $f$. Pots escriure: <code>x^3</code>, <code>ln|x|</code>, <code>e^(2x)/2</code>, <code>-cos(3x)/3</code>, <code>sqrt(x^2+1)</code>, <code>arctg(x)</code>.',
        'Type a function $f(x)$ and the primitive $F(x)$ you have found. The applet <b>differentiates</b> your answer and compares it with $f$. You can type: <code>x^3</code>, <code>ln|x|</code>, <code>e^(2x)/2</code>, <code>-cos(3x)/3</code>, <code>sqrt(x^2+1)</code>, <code>arctg(x)</code>.'), [
      { id: 'f', label: 'f(x)', type: 'text', value: '4x^3+2x' },
      { id: 'G', label: 'F(x)', type: 'text', value: 'x^4+x^2' },
      chips([
        { l: '4x³ + 2x', v: { f: '4x^3+2x', G: 'x^4+x^2' } },
        { l: '2x/(x²+1)', v: { f: '2x/(x^2+1)', G: 'ln(x^2+1)' } },
        { l: 'e^(3x)', v: { f: 'e^(3x)', G: 'e^(3x)' } },
        { l: '1/x', v: { f: '1/x', G: 'ln(x)' } }])
    ], function (v) {
      var f = compila(v.f), G = compila(v.G), r = esPrimitiva(G, f);
      var h = '';
      if (r.mal) {
        h += mal('<b>' + t('Todavía no.', 'Encara no.', 'Not yet.') + '</b> ' +
          t('En $x=', 'A $x=', 'At $x=') + k(r.mal.x, 2) + '$' + t(' la derivada de tu respuesta vale ', ' la derivada de la teva resposta val ', ' the derivative of your answer is ') +
          nu(r.mal.d, 3) + t(' y $f$ vale ', ' i $f$ val ', ' but $f$ is ') + nu(r.mal.y, 3) + '.');
      } else if (!r.ok) {
        h += aviso(t('No hay suficientes puntos donde comparar. Revisa el dominio de las dos expresiones.',
          'No hi ha prou punts on comparar. Revisa el domini de les dues expressions.', 'Not enough points to compare. Check the domain of both expressions.'));
      } else if (r.falta > 1) {
        h += aviso(t('La derivada coincide donde tu respuesta existe, pero $f$ está definida en más sitios. ¿Falta un valor absoluto, como en $\\ln|x|$?',
          'La derivada coincideix on la teva resposta existeix, però $f$ està definida en més llocs. Falta un valor absolut, com a $\\ln|x|$?',
          'The derivative matches where your answer exists, but $f$ is defined in more places. Is an absolute value missing, as in $\\ln|x|$?'));
      } else {
        h += bien('<b>' + t('Correcto.', 'Correcte.', 'Correct.') + '</b> ' +
          t('Al derivar tu respuesta sale $f$. Todas las primitivas son $F(x)+k$.', 'En derivar la teva resposta surt $f$. Totes les primitives són $F(x)+k$.', 'Differentiating your answer gives $f$. All primitives are $F(x)+k$.'));
      }
      return h;
    });
  };

  R.quizPrim = function (node) {
    var ops = function (a, b, c) { return [K(a), K(b), K(c)]; };
    quiz(node, t('Elige la primitiva', 'Tria la primitiva', 'Choose the primitive'),
      t('En cada caso, deriva mentalmente las tres opciones y quédate con la que devuelve $f$.', 'En cada cas, deriva mentalment les tres opcions i queda’t amb la que torna $f$.', 'In each case, differentiate the three options in your head and keep the one that gives $f$.'),
      [], [
        { q: K('\\displaystyle\\int 4x^3\\,dx'), ops: ops('12x^2+k', 'x^4+k', '4x^4+k'), ok: 1, por: K('(x^4)\'=4x^3') + '.' },
        { q: K('\\displaystyle\\int 5\\cos x\\,dx'), ops: ops('5' + SEN() + ' x+k', '-5' + SEN() + ' x+k', '5\\cos x+k'), ok: 0, por: t('El 5 sale fuera y ', 'El 5 surt fora i ', 'The 5 comes out and ') + K('(' + SEN() + ' x)\'=\\cos x') + '.' },
        { q: K('\\displaystyle\\int e^{2x}\\,dx'), ops: ops('2e^{2x}+k', 'e^{2x}+k', '\\dfrac{e^{2x}}{2}+k'), ok: 2, por: t('Falta un 2, que se compensa dividiendo entre 2.', 'Falta un 2, que es compensa dividint entre 2.', 'A 2 is missing and is compensated by dividing by 2.') },
        { q: K('\\displaystyle\\int \\dfrac{1}{x^2}\\,dx'), ops: ops('\\ln(x^2)+k', '-\\dfrac{1}{x}+k', '\\dfrac{1}{x}+k'), ok: 1, por: K('x^{-2}\\to\\dfrac{x^{-1}}{-1}=-\\dfrac1x') + '. ' + t('No es un logaritmo.', 'No és un logaritme.', 'It is not a logarithm.') },
        { q: K('\\displaystyle\\int (3x+1)^2\\,dx'), ops: ops('\\dfrac{(3x+1)^3}{9}+k', '\\dfrac{(3x+1)^3}{3}+k', '(3x+1)^3+k'), ok: 0, por: t('Hay que dividir entre el exponente 3 y entre la derivada 3.', 'Cal dividir entre l’exponent 3 i entre la derivada 3.', 'Divide by the exponent 3 and by the derivative 3.') }
      ]);
  };

  /* ==================================================================
     8.3 · Potencias y falta un factor numérico
     ================================================================== */
  function potTex(f, n) {
    /* f^n con f ya escrita */
    if (n.n === n.d) return '\\left(' + f + '\\right)';
    return '\\left(' + f + '\\right)^{' + (n.d === 1 ? n.n : (n.n < 0 ? '-' : '') + '\\frac{' + Math.abs(n.n) + '}{' + n.d + '}') + '}';
  }
  function integrandoPot(d, n) {
    if (sg(n) > 0) {
      var pot = n.n === 1 && n.d === 2 ? '\\sqrt{' + d.f + '}' : potTex(d.f, n);
      return coefX(d.c, d.m - 1) + pot;
    }
    var m = neg(n), den = m.n === 1 && m.d === 2 ? '\\sqrt{' + d.f + '}' : (m.n === m.d ? d.f : potTex(d.f, m));
    return '\\dfrac{' + d.num + '}{' + den + '}';
  }
  function coefX(c, e) {
    var x = e === 0 ? '' : e === 1 ? 'x' : 'x^{' + e + '}';
    return coef(c) + x + (x ? '\\,' : '');
  }
  function resultadoPot(C, f, n1) {
    var s = sg(C) < 0 ? '-' : '', a = Math.abs(C.n), q = C.d, arriba, abajo = [];
    if (sg(n1) > 0) {
      var pot = n1.n === 1 && n1.d === 2 ? '\\sqrt{' + f + '}' : potTex(f, n1);
      if (q === 1) return s + (a === 1 ? '' : a) + pot;
      return s + '\\dfrac{' + (a === 1 ? '' : a) + pot + '}{' + q + '}';
    }
    var m = neg(n1), den = m.n === 1 && m.d === 2 ? '\\sqrt{' + f + '}' : (m.n === m.d ? '\\left(' + f + '\\right)' : potTex(f, m));
    arriba = String(a);
    if (q !== 1) abajo.push(q);
    abajo.push(den);
    return s + '\\dfrac{' + arriba + '}{' + abajo.join('') + '}';
  }
  function motorPot(node, titulo, instr, def, lista, fijo) {
    var cs = camposF(def, fijo ? [] : [{ id: 'n', label: t('$n$ (exponente)', '$n$ (exponent)', '$n$ (exponent)'), type: 'text', value: def.n }]);
    cs.push(chips(lista));
    shell(node, titulo, instr, cs, function (v) {
      var d = datos(v), n = fijo ? F(-1) : fr(v.n, 'n');
      if (esCero(n)) throw Error(t('Con n = 0 solo queda integrar una potencia de x. Elige otro exponente.', 'Amb n = 0 només queda integrar una potència de x. Tria un altre exponent.', 'With n = 0 you only integrate a power of x. Choose another exponent.'));
      if (Math.abs(val(n)) > 12) throw Error(t('Usa un exponente entre −12 y 12.', 'Fes servir un exponent entre −12 i 12.', 'Use an exponent between −12 and 12.'));
      var log = n.n === -1 && n.d === 1, I = integrandoPot(d, n);
      var antes = '\\int ' + I + '\\,dx';
      var nucleo = log ? '\\int \\dfrac{' + d.df + '}{' + d.f + '}\\,dx' : '\\int ' + potTex(d.f, n) + '\\cdot ' + (sg(mul(d.a, F(d.m))) < 0 ? '\\left(' + d.df + '\\right)' : d.df) + '\\,dx';
      var res, regla;
      if (log) {
        res = coef(d.fac) + '\\ln\\left|' + d.f + '\\right|';
        regla = '\\int\\dfrac{f\'}{f}\\,dx=\\ln|f|+k';
      } else {
        var n1 = add(n, UNO), C = div(d.fac, n1);
        res = resultadoPot(C, d.f, n1);
        regla = '\\int f^{\\,n}\\cdot f\'\\,dx=\\dfrac{f^{\\,n+1}}{n+1}+k';
      }
      var L = [
        '<b>' + t('Identificar.', 'Identificar.', 'Identify.') + '</b> ' + K('f(x)=' + d.f) + ', ' + K('f\'(x)=' + d.df) + (log ? '. ' + t('La derivada del denominador está arriba (salvo un número): tipo logarítmico.', 'La derivada del denominador és a dalt (llevat d’un nombre): tipus logarítmic.', 'The derivative of the denominator is on top (up to a number): logarithmic type.')
          : '. ' + t('Tipo potencial con ', 'Tipus potencial amb ', 'Power type with ') + K('n=' + ft(n)) + '.'),
        pasoFactor(d, antes, nucleo),
        '<b>' + t('Integrar con la fórmula.', 'Integrar amb la fórmula.', 'Integrate with the formula.') + '</b> ' + K(regla) + KD(antes + '=' + res + '+k')
      ];
      var aviso_ = (n.d % 2 === 0 ? nota(t('Con raíces de índice par, el resultado solo vale donde ', 'Amb arrels d’índex parell, el resultat només val on ', 'With even roots the result only holds where ') + K(d.f + (sg(n) < 0 ? '>0' : '\\geq 0')) + '.') : '');
      return pasos(L) + aviso_ + comprobado();
    });
  }
  R.potencia = function (node) {
    motorPot(node, t('Potencias: completar la derivada', 'Potències: completar la derivada', 'Powers: completing the derivative'),
      t('Resuelve $\\displaystyle\\int c\\,x^{m-1}(a x^m+b)^n\\,dx$ paso a paso. Puedes usar fracciones como $1/2$ o $-3$ en el exponente.',
        'Resol $\\displaystyle\\int c\\,x^{m-1}(a x^m+b)^n\\,dx$ pas a pas. Pots fer servir fraccions com $1/2$ o $-3$ a l’exponent.',
        'Solve $\\displaystyle\\int c\\,x^{m-1}(a x^m+b)^n\\,dx$ step by step. You can use fractions such as $1/2$ or $-3$ as exponent.'),
      { c: 1, m: 2, a: -3, b: 2, n: '5' }, [
        { l: 'x(2−3x²)⁵', v: { c: 1, m: 2, a: -3, b: 2, n: '5' } },
        { l: '√(5x−1)', v: { c: 1, m: 1, a: 5, b: -1, n: '1/2' } },
        { l: 'x(1+2x²)³', v: { c: 1, m: 2, a: 2, b: 1, n: '3' } },
        { l: '5x/(1−2x²)³', v: { c: 5, m: 2, a: -2, b: 1, n: '-3' } },
        { l: '3/(2x+1)²', v: { c: 3, m: 1, a: 2, b: 1, n: '-2' } },
        { l: 'x/√(x²+1)', v: { c: 1, m: 2, a: 1, b: 1, n: '-1/2' } }], false);
  };
  R.logaritmo = function (node) {
    motorPot(node, t('Tipo logarítmico', 'Tipus logarítmic', 'Logarithmic type'),
      t('Resuelve $\\displaystyle\\int \\dfrac{c\\,x^{m-1}}{a x^m+b}\\,dx$: arriba está la derivada de abajo, salvo un número.',
        'Resol $\\displaystyle\\int \\dfrac{c\\,x^{m-1}}{a x^m+b}\\,dx$: a dalt hi ha la derivada de sota, llevat d’un nombre.',
        'Solve $\\displaystyle\\int \\dfrac{c\\,x^{m-1}}{a x^m+b}\\,dx$: the top is the derivative of the bottom, up to a number.'),
      { c: 5, m: 2, a: -2, b: 1 }, [
        { l: '2/(2x+3)', v: { c: 2, m: 1, a: 2, b: 3 } },
        { l: '5x/(1−2x²)', v: { c: 5, m: 2, a: -2, b: 1 } },
        { l: 'x²/(x³+1)', v: { c: 1, m: 3, a: 1, b: 1 } },
        { l: '7/(x+3)', v: { c: 7, m: 1, a: 1, b: 3 } }], true);
  };

  /* c·x^e con e entero (puede ser negativo), con su signo */
  function monTex(c, e) {
    var a = F(Math.abs(c.n), c.d), s = sg(c) < 0 ? '-' : '+';
    if (e >= 0) {
      var x = e === 0 ? '' : e === 1 ? 'x' : 'x^{' + e + '}';
      return s + (x && a.n === 1 && a.d === 1 ? '' : ft(a)) + x;
    }
    var den = (a.d === 1 ? '' : a.d) + (e === -1 ? 'x' : 'x^{' + (-e) + '}');
    return s + '\\dfrac{' + a.n + '}{' + den + '}';
  }
  function une(L) { var s = L.join(''); return s.charAt(0) === '+' ? s.slice(1) : s; }
  R.dividir = function (node) {
    shell(node, t('Polinomio entre una potencia de x', 'Polinomi entre una potència de x', 'Polynomial over a power of x'),
      t('Resuelve $\\displaystyle\\int\\dfrac{P(x)}{x^n}\\,dx$ separando la fracción. Coeficientes de $P$ de <b>mayor a menor grado</b>, separados por espacios.',
        'Resol $\\displaystyle\\int\\dfrac{P(x)}{x^n}\\,dx$ separant la fracció. Coeficients de $P$ de <b>major a menor grau</b>, separats per espais.',
        'Solve $\\displaystyle\\int\\dfrac{P(x)}{x^n}\\,dx$ by splitting the fraction. Coefficients of $P$ from <b>highest to lowest degree</b>, separated by spaces.'), [
      { id: 'P', label: 'P(x)', type: 'text', value: '1 2 0 1' },
      { id: 'n', label: 'n', type: 'select', value: 2, options: [1, 2, 3, 4].map(function (x) { return { value: x, label: String(x) }; }) },
      chips([
        { l: '(x³+2x²+1)/x²', v: { P: '1 2 0 1', n: 2 } },
        { l: '(x³−2x²+1)/x', v: { P: '1 -2 0 1', n: 1 } },
        { l: '(2x²−3x+4)/x³', v: { P: '2 -3 4', n: 3 } }])
    ], function (v) {
      var P = poli(v.P, 'P'), n = Number(v.n), g = grado(P), sep = [], res = [];
      if (nulo(P)) return nota('P(x)=0');
      P.forEach(function (a, i) {
        if (esCero(a)) return;
        var e = g - i - n;
        sep.push(monTex(a, e));
        if (e === -1) res.push((sg(a) < 0 ? '-' : '+') + (Math.abs(a.n) === a.d ? '' : ft(F(Math.abs(a.n), a.d))) + '\\ln|x|');
        else res.push(monTex(div(a, F(e + 1)), e + 1));
      });
      var xn = n === 1 ? 'x' : 'x^{' + n + '}', I = '\\int\\dfrac{' + pt(P) + '}{' + xn + '}\\,dx';
      return pasos([
        '<b>' + t('Separar: cada término de arriba entre el denominador.', 'Separar: cada terme de dalt entre el denominador.', 'Split: divide each term on top by the denominator.') + '</b>' + KD(I + '=\\int\\left(' + une(sep) + '\\right)dx'),
        '<b>' + t('Integrar término a término.', 'Integrar terme a terme.', 'Integrate term by term.') + '</b> ' +
          t('Si queda $\\dfrac1x$, sale un logaritmo; las demás son potencias.', 'Si queda $\\dfrac1x$, surt un logaritme; les altres són potències.', 'A $\\dfrac1x$ term gives a logarithm; the others are powers.') + KD(I + '=' + une(res) + '+k')
      ]) + comprobado(true);
    });
  };

  /* ==================================================================
     8.4 · Exponenciales y reconocimiento del tipo
     ================================================================== */
  R.expo = function (node) {
    var cs = camposF({ c: 5, m: 3, a: 1, b: 0 }, [{ id: 'B', label: t('Base', 'Base', 'Base'), type: 'select', value: 'e',
      options: ['e', '2', '3', '7', '10'].map(function (x) { return { value: x, label: x }; }) }]);
    cs.push(chips([
      { l: 'e^(3x)', v: { c: 1, m: 1, a: 3, b: 0, B: 'e' } },
      { l: '5x²·e^(x³)', v: { c: 5, m: 3, a: 1, b: 0, B: 'e' } },
      { l: '7^(−x/2)', v: { c: 1, m: 1, a: '-1/2', b: 0, B: '7' } },
      { l: '6x·2^(3x²−2)', v: { c: 6, m: 2, a: 3, b: -2, B: '2' } }]));
    shell(node, t('Exponenciales', 'Exponencials', 'Exponentials'),
      t('Resuelve $\\displaystyle\\int c\\,x^{m-1}\\,\\beta^{\\,a x^m+b}\\,dx$, donde $\\beta$ es la base.',
        'Resol $\\displaystyle\\int c\\,x^{m-1}\\,\\beta^{\\,a x^m+b}\\,dx$, on $\\beta$ és la base.',
        'Solve $\\displaystyle\\int c\\,x^{m-1}\\,\\beta^{\\,a x^m+b}\\,dx$, where $\\beta$ is the base.'), cs, function (v) {
      var d = datos(v), B = v.B, pot = B + '^{' + d.f.replace(/\\dfrac/g, '\\frac') + '}', I = '\\int ' + coefX(d.c, d.m - 1) + pot + '\\,dx';
      var nucleo = '\\int ' + pot + '\\cdot ' + (sg(mul(d.a, F(d.m))) < 0 ? '\\left(' + d.df + '\\right)' : d.df) + '\\,dx';
      var res, s = sg(d.fac) < 0 ? '-' : '', p = Math.abs(d.fac.n), q = d.fac.d;
      if (B === 'e') res = s + (q === 1 ? (p === 1 ? '' : p) + pot : '\\dfrac{' + (p === 1 ? '' : p) + pot + '}{' + q + '}');
      else res = s + '\\dfrac{' + (p === 1 ? pot : p + '\\cdot ' + pot) + '}{' + (q === 1 ? '' : q) + '\\ln ' + B + '}';
      return pasos([
        '<b>' + t('Identificar.', 'Identificar.', 'Identify.') + '</b> ' + t('El exponente es ', 'L’exponent és ', 'The exponent is ') + K('f(x)=' + d.f) + t(' y su derivada ', ' i la seva derivada ', ' and its derivative ') + K('f\'(x)=' + d.df) + '.',
        pasoFactor(d, I, nucleo),
        '<b>' + t('Integrar con la fórmula.', 'Integrar amb la fórmula.', 'Integrate with the formula.') + '</b> ' +
          K(B === 'e' ? '\\int e^{f}f\'\\,dx=e^{f}+k' : '\\int a^{f}f\'\\,dx=\\dfrac{a^{f}}{\\ln a}+k') + KD(I + '=' + res + '+k')
      ]) + comprobado();
    });
  };

  R.quizTipo = function (node) {
    quiz(node, t('¿De qué tipo es?', 'De quin tipus és?', 'Which type is it?'),
      t('No hace falta calcular: solo decide qué fórmula usarías.', 'No cal calcular: només decideix quina fórmula faries servir.', 'No need to calculate: just decide which formula you would use.'),
      [t('Potencial', 'Potencial', 'Power'), t('Logarítmica', 'Logarítmica', 'Logarithmic'), t('Exponencial', 'Exponencial', 'Exponential'), t('Arco tangente', 'Arctangent', 'Arc tangent'), t('Arco seno', 'Arc sinus', 'Arc sine')], [
        { q: K('\\displaystyle\\int\\dfrac{2x}{x^2+1}\\,dx'), ok: 1, por: t('Arriba está la derivada de abajo.', 'A dalt hi ha la derivada de sota.', 'The top is the derivative of the bottom.') },
        { q: K('\\displaystyle\\int\\dfrac{2x}{(x^2+1)^2}\\,dx'), ok: 0, por: t('El denominador está elevado a 2: es ', 'El denominador està elevat a 2: és ', 'The denominator is squared: it is ') + K('f^{-2}f\'') + '.' },
        { q: K('\\displaystyle\\int\\dfrac{1}{x^2+1}\\,dx'), ok: 3, por: t('No hay $x$ arriba, así que no es logarítmica.', 'No hi ha $x$ a dalt, així que no és logarítmica.', 'There is no $x$ on top, so it is not logarithmic.') },
        { q: K('\\displaystyle\\int x^2e^{x^3}\\,dx'), ok: 2, por: t('La derivada del exponente está delante, salvo un 3.', 'La derivada de l’exponent és al davant, llevat d’un 3.', 'The derivative of the exponent is in front, up to a 3.') },
        { q: K('\\displaystyle\\int\\dfrac{x}{\\sqrt{x^2+1}}\\,dx'), ok: 0, por: K('(x^2+1)^{-1/2}\\cdot x') + '.' },
        { q: K('\\displaystyle\\int\\dfrac{dx}{\\sqrt{1-x^2}}'), ok: 4, por: t('Es la fórmula del arco seno.', 'És la fórmula de l’arcsinus.', 'It is the arc sine formula.') },
        { q: K('\\displaystyle\\int\\dfrac{\\ln x}{x}\\,dx'), ok: 0, por: t('Es ', 'És ', 'It is ') + K('f\\cdot f\'') + t(' con ', ' amb ', ' with ') + K('f=\\ln x') + '.' },
        { q: K('\\displaystyle\\int\\dfrac{1}{x\\,\\ln x}\\,dx'), ok: 1, por: K('\\dfrac{1/x}{\\ln x}=\\dfrac{f\'}{f}') + '.' }
      ]);
  };

  /* ==================================================================
     8.5 · Trigonométricas y de tipo arco
     ================================================================== */
  R.trig = function (node) {
    var cs = camposF({ c: 3, m: 1, a: 2, b: 1 }, [{ id: 'T', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'sen',
      options: [{ value: 'sen', label: t('sen f', 'sin f', 'sin f') }, { value: 'cos', label: 'cos f' }, { value: 'sec', label: '1/cos² f' }] }]);
    cs.push(chips([
      { l: t('3 sen(2x+1)', '3 sin(2x+1)', '3 sin(2x+1)'), v: { c: 3, m: 1, a: 2, b: 1, T: 'sen' } },
      { l: 'cos 2x', v: { c: 1, m: 1, a: 2, b: 0, T: 'cos' } },
      { l: 'x·cos x²', v: { c: 1, m: 2, a: 1, b: 0, T: 'cos' } },
      { l: '1/cos²(2−x)', v: { c: 1, m: 1, a: -1, b: 2, T: 'sec' } }]));
    shell(node, t('Trigonométricas', 'Trigonomètriques', 'Trigonometric'),
      t('Resuelve integrales de la forma $\\displaystyle\\int c\\,x^{m-1}\\,T(a x^m+b)\\,dx$.', 'Resol integrals de la forma $\\displaystyle\\int c\\,x^{m-1}\\,T(a x^m+b)\\,dx$.', 'Solve integrals of the form $\\displaystyle\\int c\\,x^{m-1}\\,T(a x^m+b)\\,dx$.'), cs, function (v) {
      var d = datos(v), S = t('\\operatorname{sen}', '\\sin', '\\sin'), arg = '\\left(' + d.f + '\\right)';
      var I, nucleo, regla, prim_, signo = d.fac, ff = (sg(mul(d.a, F(d.m))) < 0 ? '\\left(' + d.df + '\\right)' : d.df);
      if (v.T === 'sen') { I = S + arg; regla = '\\int ' + S + ' f\\cdot f\'\\,dx=-\\cos f+k'; prim_ = '\\cos' + arg; signo = neg(d.fac); }
      else if (v.T === 'cos') { I = '\\cos' + arg; regla = '\\int\\cos f\\cdot f\'\\,dx=' + S + ' f+k'; prim_ = S + arg; }
      else { I = '\\dfrac{1}{\\cos^2' + arg + '}'; regla = '\\int\\dfrac{f\'}{\\cos^2 f}\\,dx=' + TG() + ' f+k'; prim_ = TG() + arg; }
      var antes = '\\int ' + coefX(d.c, d.m - 1) + I + '\\,dx';
      nucleo = '\\int ' + I + '\\cdot ' + ff + '\\,dx';
      return pasos([
        '<b>' + t('Identificar.', 'Identificar.', 'Identify.') + '</b> ' + K('f(x)=' + d.f) + ', ' + K('f\'(x)=' + d.df) + '.',
        pasoFactor(d, antes, nucleo),
        '<b>' + t('Integrar con la fórmula.', 'Integrar amb la fórmula.', 'Integrate with the formula.') + '</b> ' + K(regla) + KD(antes + '=' + coef(signo) + prim_ + '+k')
      ]) + comprobado();
    });
  };

  R.arco = function (node) {
    shell(node, t('Arco tangente y arco seno', 'Arctangent i arcsinus', 'Arc tangent and arc sine'),
      t('Lo primero es conseguir un «$1+$» o un «$1-$» en el denominador. Elige el tipo y los números ($r>0$).',
        'El primer és aconseguir un «$1+$» o un «$1-$» al denominador. Tria el tipus i els nombres ($r>0$).',
        'The first step is to get a “$1+$” or a “$1-$” in the denominator. Choose the type and the numbers ($r>0$).'), [
      { id: 'T', label: t('Tipo', 'Tipus', 'Type'), type: 'select', value: 'tg', options: [
        { value: 'tg', label: 'c / (r² + (px+q)²)' }, { value: 'sen', label: 'c / √(r² − (px+q)²)' }] },
      { id: 'c', label: 'c', type: 'text', value: 1 }, { id: 'r', label: 'r', type: 'text', value: 2 },
      { id: 'p', label: 'p', type: 'text', value: 1 }, { id: 'q', label: 'q', type: 'text', value: 0 },
      chips([
        { l: '1/(4+x²)', v: { T: 'tg', c: 1, r: 2, p: 1, q: 0 } },
        { l: '1/(1+9x²)', v: { T: 'tg', c: 1, r: 1, p: 3, q: 0 } },
        { l: '3/√(1−4x²)', v: { T: 'sen', c: 3, r: 1, p: 2, q: 0 } },
        { l: '1/√(9−(x−1)²)', v: { T: 'sen', c: 1, r: 3, p: 1, q: -1 } }])
    ], function (v) {
      var c = fr(v.c, 'c'), r = fr(v.r, 'r'), p = fr(v.p, 'p'), q = fr(v.q, 'q');
      if (sg(r) <= 0) throw Error(t('r tiene que ser positivo.', 'r ha de ser positiu.', 'r must be positive.'));
      if (esCero(p) || esCero(c)) throw Error(t('p y c no pueden ser 0.', 'p i c no poden ser 0.', 'p and c cannot be 0.'));
      var u = fTex(p, q, 1), r2 = mul(r, r);
      var ff = div(p, r), gg = div(q, r), f = fTex(ff, gg, 1), tg = v.T === 'tg';
      var u2 = esCero(q) ? (p.n === p.d ? 'x^2' : '\\left(' + u + '\\right)^2') : '\\left(' + u + '\\right)^2';
      var f2 = esCero(gg) && ff.n === ff.d ? 'x^2' : '\\left(' + f + '\\right)^2';
      var I = tg ? '\\int\\dfrac{' + ft(c) + '}{' + ft(r2) + '+' + u2 + '}\\,dx' : '\\int\\dfrac{' + ft(c) + '}{\\sqrt{' + ft(r2) + '-' + u2 + '}}\\,dx';
      var fuera = tg ? div(c, r2) : div(c, r);
      var unoF = tg ? '\\dfrac{1}{1+' + f2 + '}' : '\\dfrac{1}{\\sqrt{1-' + f2 + '}}';
      var C = div(fuera, ff), S = t('\\operatorname{arcsen}', '\\arcsin', '\\arcsin'), fn = tg ? t('\\operatorname{arctg}', '\\operatorname{arctg}', '\\arctan') : S;
      var signo = tg ? '«1+»' : '«1−»';
      var primero = r2.n === r2.d ?
        t('El denominador ya tiene el ', 'El denominador ja té l’', 'The denominator already has the ') + signo +
          (c.n === c.d ? '.' : t('; solo sacamos fuera la constante:', '; només traiem fora la constant:', '; we only take the constant out:') + KD(I + '=' + coef(fuera) + '\\int' + unoF + '\\,dx')) :
        t('Sacamos factor común ', 'Traiem factor comú ', 'We take out the common factor ') + K('r^2=' + ft(r2)) + t(' en el denominador:', ' al denominador:', ' in the denominator:') +
          KD(I + '=' + coef(fuera) + '\\int' + unoF + '\\,dx');
      return pasos([
        '<b>' + t('Conseguir el ', 'Aconseguir l’', 'Get the ') + signo + '.</b> ' + primero,
        '<b>' + t('Identificar.', 'Identificar.', 'Identify.') + '</b> ' + K('f(x)=' + f) + ', ' + K('f\'(x)=' + ft(ff)) + '.' +
          (ff.n === ff.d ? '' : ' ' + t('Falta ese número: se multiplica y se divide por él.', 'Falta aquest nombre: es multiplica i es divideix per ell.', 'That number is missing: multiply and divide by it.')),
        '<b>' + t('Integrar.', 'Integrar.', 'Integrate.') + '</b>' + KD(I + '=' + coef(C) + fn + '\\left(' + f + '\\right)+k')
      ]) + comprobado();
    });
  };

  /* ------------------------------------------------------------------
     API y arranque
     ------------------------------------------------------------------ */
  window.INT8 = {
    registry: R,
    t: t, esc: esc, red: red, nu: nu, k: k, K: K,
    KD: KD, tex: tex, texifica: texifica, num: num, entero: entero, escribe: escribe,
    mcd: mcd, F: F, fr: fr, add: add, neg: neg, sub: sub,
    mul: mul, div: div, val: val, sg: sg, esCero: esCero, ft: ft,
    ftp: ftp, fx: fx, trim: trim, poli: poli, grado: grado, nulo: nulo,
    ev: ev, evn: evn, padd: padd, pneg: pneg, psub: psub, pmul: pmul,
    ruffini: ruffini, pt: pt, binomio: binomio, raices: raices, raicesNum: raicesNum, limInf: limInf,
    limPunto: limPunto, inf: inf, limTex: limTex, sx: sx, sl: sl, marcas: marcas,
    grafica: grafica, shell: shell, resultado: resultado, tarjeta: tarjeta, nota: nota, aviso: aviso,
    bien: bien, mal: mal, kvs: kvs, tabla: tabla, pasos: pasos, preset: preset,
    ver: ver, quiz: quiz, par: par, deriv: deriv, prim: prim, integralEx: integralEx,
    nTerm: nTerm, par_: par_, raizEntera: raizEntera, xIgual: xIgual, ceros: ceros, punto_: punto_,
    recintos: recintos, igualA: igualA, conAprox: conAprox, simpson: simpson, rangoVals: rangoVals, compila: compila,
    SEN: SEN, TG: TG, esPrimitiva: esPrimitiva, chips: chips, coef: coef, xm: xm,
    fTex: fTex, derivada: derivada, comprobado: comprobado, datos: datos, camposF: camposF, pasoFactor: pasoFactor,
    potTex: potTex, integrandoPot: integrandoPot, coefX: coefX, resultadoPot: resultadoPot, motorPot: motorPot, monTex: monTex,
    une: une, LANG: LANG, COMA: COMA, CERO: CERO, UNO: UNO, COL: COL,
    ANCHO: ANCHO, CLIP: CLIP, SEP: SEP, FUNS: FUNS, NOMBRES: NOMBRES, MUESTRA: MUESTRA,
    FAMILIAS: FAMILIAS
  };

  function boot() {
    document.querySelectorAll('[data-applet-int8]').forEach(function (n) {
      if (n.dataset.mounted) return;
      n.dataset.mounted = 1;
      var f = R[n.dataset.appletInt8];
      try {
        if (!f) throw Error('applet: ' + n.dataset.appletInt8);
        f(n);
      } catch (e) {
        n.innerHTML = '<div class="mx-bad ap-err">' + esc(e.message) + '</div>';
      }
    });
  }
  /* los dos módulos se cargan con defer: se monta cuando ambos están */
  if (document.readyState === 'complete') setTimeout(boot, 0);
  else document.addEventListener('DOMContentLoaded', boot);
})();
