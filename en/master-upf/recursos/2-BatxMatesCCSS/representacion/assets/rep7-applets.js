/* =====================================================================
   rep7-applets.js · Tema 7 Representación de funciones · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/representacion/assets/rep7-applets.js

   Núcleo común (window.REP7) y applets de los apartados 7.1 a 7.5.
   Los de 7.6 a 7.11 están en rep7-applets-b.js.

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
    var id = 'rp7clip' + (++CLIP);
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
    (spec.zonas || []).forEach(function (z) { var a = Math.max(x0, z.a), c = Math.min(x1, z.b); if (c > a) g += '<rect x="' + X(a).toFixed(1) + '" y="' + T + '" width="' + (X(c) - X(a)).toFixed(1) + '" height="' + (H - T - B) + '" fill="#f6dbe6" opacity=".65"/>'; });
    (spec.vsegs || []).forEach(function (s) { g += sl(X(s.x), Y(s.y1), X(s.x), Y(s.y2), s.color, s.w || 6); });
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
  function ancho() { return ANCHO; }

  /* ------------------------------------------------------------------
     7 · representación: utilidades comunes del Tema 7
     ------------------------------------------------------------------ */
  var SEP = COMA ? ';\\ ' : ',\\ ';
  /* recta y = mx + n escrita en LaTeX (aproximada si m o n no son exactos) */
  function rectaNum(m, n) {
    var exacto = function (v) { return Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-7; };
    var mt = Math.abs(m - 1) < 1e-9 ? '' : Math.abs(m + 1) < 1e-9 ? '-' : k(m, 3);
    var nt = Math.abs(n) < 1e-9 ? '' : (n > 0 ? '+' : '-') + k(Math.abs(n), 3);
    return 'y' + (exacto(m) && exacto(n) ? '=' : '\\approx ') + mt + 'x' + nt;
  }
  function par(a, b) { return '(' + a + SEP + b + ')'; }
  function deriv(p) {
    var n = p.length - 1;
    if (n < 1) return [CERO];
    return trim(p.slice(0, n).map(function (a, i) { return mul(a, F(n - i)); }));
  }
  function escala(p, q) { return trim(p.map(function (a) { return mul(a, q); })); }
  /* cuántos ceros finales tiene (potencia de x que divide) */
  function colas(p) { var j = 0; while (j < p.length - 1 && esCero(p[p.length - 1 - j])) j++; return j; }
  function esMonomio(p) { return !nulo(p) && p.slice(1).every(esCero); }
  function nTerm(p) { return p.filter(function (a) { return !esCero(a); }).length; }
  function par_(p) { return nTerm(p) > 1 ? '\\left(' + pt(p) + '\\right)' : pt(p); }

  function raizEntera(n) { var r = Math.round(Math.sqrt(n)); return r * r === n ? r : null; }
  function raizExacta(a) {
    if (a.n < 0) return null;
    var p = raizEntera(a.n), q = raizEntera(a.d);
    return p === null || q === null ? null : F(p, q);
  }

  /* ceros reales distintos de un polinomio, ordenados */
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
      raicesNum(deriv(q)).forEach(function (v) { if (Math.abs(evn(q, v)) < 1e-9) mete(v, k(v, 3), true); });
    }
    return out.sort(function (a_, b_) { return a_.v - b_.v; });
  }
  function xIgual(c) { return c.aprox ? 'x\\approx ' + c.tex : 'x=' + c.tex; }
  function unicos(L) {
    return L.slice().sort(function (a, b) { return a.v - b.v; })
      .filter(function (c, i, A) { return !i || Math.abs(c.v - A[i - 1].v) > 1e-7; });
  }

  /* tramos entre puntos de corte y signo en cada uno (null = no hay función) */
  function tramos(cortes, signo) {
    var r = [], n = cortes.length, i;
    for (i = 0; i <= n; i++) {
      var m = n === 0 ? 0.137 : i === 0 ? cortes[0].v - 1 : i === n ? cortes[n - 1].v + 1 : (cortes[i - 1].v + cortes[i].v) / 2;
      r.push({ a: i ? cortes[i - 1] : null, b: i < n ? cortes[i] : null, m: m, s: signo(m) });
    }
    return r;
  }
  function intervalo(tr) {
    return par(tr.a ? tr.a.tex : '-\\infty', tr.b ? tr.b.tex : '+\\infty');
  }
  function tablaSignos(tr, nombre, sube, baja) {
    var cab = [t('Intervalo', 'Interval', 'Interval')], s = [t('Signo de ', 'Signe de ', 'Sign of ') + K(nombre)], f = [K('f')];
    tr.forEach(function (x) {
      cab.push(K(intervalo(x)));
      s.push(x.s === null ? '—' : x.s > 0 ? '<b style="color:#1b5e20">+</b>' : x.s < 0 ? '<b style="color:#b71c1c">−</b>' : '0');
      f.push(x.s === null ? t('no existe', 'no existeix', 'not defined') : x.s > 0 ? sube : x.s < 0 ? baja : t('constante', 'constant', 'constant'));
    });
    return tabla(cab, [s, f]);
  }

  /* ------------------------------------------------------------------
     7 · familias de funciones: valor, derivadas y dominio
     ------------------------------------------------------------------ */
  var TIPOS = {
    pol: t('Polinómica P(x)', 'Polinòmica P(x)', 'Polynomial P(x)'),
    rac: t('Racional P(x)/Q(x)', 'Racional P(x)/Q(x)', 'Rational P(x)/Q(x)'),
    pexp: t('Exponencial P(x)·e^Q(x)', 'Exponencial P(x)·e^Q(x)', 'Exponential P(x)·e^Q(x)'),
    ln: t('Logaritmo ln P(x)', 'Logaritme ln P(x)', 'Logarithm ln P(x)'),
    raiz: t('Raíz √P(x)', 'Arrel √P(x)', 'Root √P(x)')
  };
  function familia(tipo, P, Q) {
    var o = { tipo: tipo, P: P, Q: Q }, dP = deriv(P), dQ = Q ? deriv(Q) : null;
    function signoN(p) { return function (x) { return o.dom(x) ? Math.sign(evn(p, x)) : null; }; }
    if (tipo === 'pol') {
      o.tex = pt(P);
      o.dom = function () { return true; };
      o.f = function (x) { return evn(P, x); };
      o.fp = function (x) { return evn(dP, x); };
      o.N = dP; o.d1 = pt(dP); o.signo1 = signoN(dP);
      o.M = deriv(dP); o.d2 = pt(o.M); o.signo2 = signoN(o.M);
      o.fuera = [];
      o.ex = function (c) { return ev(P, c); };
      o.exd = function (c) { return ev(dP, c); };
    } else if (tipo === 'rac') {
      if (nulo(Q)) throw Error(t('El denominador no puede ser 0.', 'El denominador no pot ser 0.', 'The denominator cannot be 0.'));
      var N = psub(pmul(dP, Q), pmul(P, dQ)), M = psub(pmul(deriv(N), Q), escala(pmul(N, dQ), F(2)));
      var k_ = grado(Q), mono = esMonomio(Q) && k_ > 0;
      var cancela = function (num, e) {
        var j = Math.min(colas(num), e * k_), nn = num.slice(0, num.length - j);
        var coef = UNO, i; for (i = 0; i < e; i++) coef = mul(coef, Q[0]);
        if (nulo(num)) return '0';
        var den = e * k_ - j;
        nn = escala(nn, div(UNO, coef));
        return den ? '\\dfrac{' + pt(nn) + '}{x' + (den > 1 ? '^{' + den + '}' : '') + '}' : pt(nn);
      };
      o.tex = '\\dfrac{' + pt(P) + '}{' + pt(Q) + '}';
      o.dom = function (x) { return Math.abs(evn(Q, x)) > 1e-12; };
      o.f = function (x) { return evn(P, x) / evn(Q, x); };
      o.fp = function (x) { var q = evn(Q, x); return evn(N, x) / (q * q); };
      o.N = N; o.signo1 = signoN(N);
      o.d1 = mono ? cancela(N, 2) : nulo(N) ? '0' : grado(Q) === 0 ? pt(escala(N, div(UNO, mul(Q[0], Q[0])))) : '\\dfrac{' + pt(N) + '}{\\left(' + pt(Q) + '\\right)^{2}}';
      o.M = M;
      o.d2 = mono ? cancela(M, 3) : nulo(M) ? '0' : grado(Q) === 0 ? pt(escala(M, div(UNO, mul(Q[0], mul(Q[0], Q[0]))))) : '\\dfrac{' + pt(M) + '}{\\left(' + pt(Q) + '\\right)^{3}}';
      o.signo2 = function (x) { return o.dom(x) ? Math.sign(evn(M, x)) * Math.sign(evn(Q, x)) : null; };
      o.fuera = ceros(Q);
      o.ex = function (c) { return div(ev(P, c), ev(Q, c)); };
      o.exd = function (c) { var q = ev(Q, c); return div(ev(N, c), mul(q, q)); };
    } else if (tipo === 'pexp') {
      var N1 = padd(dP, pmul(P, dQ)), M1 = padd(deriv(N1), pmul(N1, dQ));
      var eq = 'e^{' + pt(Q) + '}';
      var con = function (p) {
        if (nulo(p)) return '0';
        if (p.length === 1 && p[0].n === p[0].d) return eq;
        if (p.length === 1 && p[0].n === -p[0].d) return '-' + eq;
        return par_(p) + '\\,' + eq;
      };
      o.tex = con(P);
      o.dom = function () { return true; };
      o.f = function (x) { return evn(P, x) * Math.exp(evn(Q, x)); };
      o.fp = function (x) { return evn(N1, x) * Math.exp(evn(Q, x)); };
      o.N = N1; o.d1 = con(N1); o.signo1 = signoN(N1);
      o.M = M1; o.d2 = con(M1); o.signo2 = signoN(M1);
      o.fuera = [];
      o.ex = function (c) { return esCero(ev(Q, c)) ? ev(P, c) : null; };
      o.exd = function (c) { return esCero(ev(Q, c)) ? ev(N1, c) : null; };
    } else if (tipo === 'ln') {
      var M2 = psub(pmul(deriv(dP), P), pmul(dP, dP));
      o.tex = '\\ln\\left(' + pt(P) + '\\right)';
      o.dom = function (x) { return evn(P, x) > 1e-12; };
      o.f = function (x) { var v = evn(P, x); return v > 0 ? Math.log(v) : NaN; };
      o.fp = function (x) { var v = evn(P, x); return v > 0 ? evn(dP, x) / v : NaN; };
      o.N = dP; o.signo1 = signoN(dP);
      o.d1 = nulo(dP) ? '0' : '\\dfrac{' + pt(dP) + '}{' + pt(P) + '}';
      o.M = M2; o.signo2 = signoN(M2);
      o.d2 = nulo(M2) ? '0' : '\\dfrac{' + pt(M2) + '}{\\left(' + pt(P) + '\\right)^{2}}';
      o.fuera = ceros(P);
      o.ex = function (c) { var v = ev(P, c); return v.n === v.d ? CERO : null; };
      o.exd = function (c) { return div(ev(dP, c), ev(P, c)); };
    } else {
      o.tex = '\\sqrt{' + pt(P) + '}';
      o.dom = function (x) { return evn(P, x) >= -1e-9; };
      o.f = function (x) { var v = evn(P, x); return v >= 0 ? Math.sqrt(v) : NaN; };
      o.fp = function (x) { var v = evn(P, x); return v > 0 ? evn(dP, x) / (2 * Math.sqrt(v)) : NaN; };
      o.N = dP; o.signo1 = function (x) { return evn(P, x) > 0 ? Math.sign(evn(dP, x)) : null; };
      var todosPares = dP.every(function (a) { return a.d === 1 && a.n % 2 === 0; });
      o.d1 = nulo(dP) ? '0' : todosPares
        ? '\\dfrac{' + pt(escala(dP, F(1, 2))) + '}{\\sqrt{' + pt(P) + '}}'
        : '\\dfrac{' + pt(dP) + '}{2\\sqrt{' + pt(P) + '}}';
      o.fuera = ceros(P);
      o.ex = function (c) { return raizExacta(ev(P, c)); };
      o.exd = function (c) { var s = raizExacta(ev(P, c)); return s && !esCero(s) ? div(ev(dP, c), mul(F(2), s)) : null; };
    }
    return o;
  }
  /* controles para elegir una función */
  function campos(tipos, tipo, P, Q) {
    return [
      { id: 'tipo', label: t('Tipo de función', 'Tipus de funció', 'Type of function'), type: 'select', value: tipo,
        options: tipos.map(function (x) { return { value: x, label: TIPOS[x] }; }) },
      { id: 'P', label: t('Coeficientes de $P(x)$', 'Coeficients de $P(x)$', 'Coefficients of $P(x)$'), value: P },
      { id: 'Q', label: t('Coeficientes de $Q(x)$', 'Coeficients de $Q(x)$', 'Coefficients of $Q(x)$'), value: Q }
    ];
  }
  function lee(v, ctl) {
    var usaQ = v.tipo === 'rac' || v.tipo === 'pexp';
    ver(ctl, 'Q', usaQ);
    return familia(v.tipo, poli(v.P, 'P'), usaQ ? poli(v.Q, 'Q') : null);
  }
  var AYUDA = t('Escribe los coeficientes <b>de mayor a menor grado</b>, separados por espacios: <code>1 0 -3 0</code> significa $x^3-3x$.',
    'Escriu els coeficients <b>de major a menor grau</b>, separats per espais: <code>1 0 -3 0</code> vol dir $x^3-3x$.',
    'Type the coefficients <b>from highest to lowest degree</b>, separated by spaces: <code>1 0 -3 0</code> means $x^3-3x$.');

  /* número exacto si lo hay; si no, aproximado */
  function vt(fam, c, que) {
    var ex = null;
    if (c.ex) ex = que === 'd' ? fam.exd(c.ex) : fam.ex(c.ex);
    if (ex) return { tex: ft(ex), v: val(ex), igual: '=' };
    var v = que === 'd' ? fam.fp(c.v) : fam.f(c.v);
    if (Math.abs(v) < 1e-9) v = 0;
    var entero_ = Math.abs(v - Math.round(v * 1000) / 1000) < 1e-12;
    return { tex: k(v, 3), v: v, igual: entero_ ? '=' : '\\approx ' };
  }

  /* segmentos de la gráfica: solo donde la función existe */
  function trozosDom(fam, x0, x1, color) {
    var cortes = fam.fuera.map(function (c) { return c.v; }).filter(function (v) { return v > x0 && v < x1; });
    var L = [x0].concat(cortes, [x1]), segs = [], i;
    for (i = 0; i < L.length - 1; i++) {
      var m = (L[i] + L[i + 1]) / 2;
      if (fam.dom(m)) segs.push({ f: fam.f, a: L[i], b: L[i + 1], color: color || COL.azul });
    }
    return segs;
  }
  function rangoY(valores) {
    var v = valores.filter(function (x) { return Number.isFinite(x) && Math.abs(x) < 1e5; }).concat(0);
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), s = Math.max(hi - lo, 1.5);
    return [lo - s * 0.9, hi + s * 0.9];
  }
  function rangoX(claves, margen) {
    var v = claves.filter(Number.isFinite);
    if (!v.length) return [-5, 5];
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), m = margen || 3;
    return [Math.min(lo - m, -4), Math.max(hi + m, 4)];
  }
  /* rango vertical a partir de muestras de funciones, con tope */
  function muestras(fs, x0, x1, tope) {
    var v = [0], i;
    fs.forEach(function (f) {
      for (i = 0; i <= 80; i++) { var y = f(x0 + (x1 - x0) * i / 80); if (Number.isFinite(y)) v.push(Math.max(-tope, Math.min(tope, y))); }
    });
    var lo = Math.min.apply(null, v), hi = Math.max.apply(null, v), m = (hi - lo) * 0.1 || 1;
    return [lo - m, hi + m];
  }
  function recta(m, n) {  /* y = m x + n, con fracciones */
    var p = trim([m, n]);
    return 'y=' + pt(p);
  }
  function dominioTex(fam) {
    if (!fam.fuera.length) return fam.tipo === 'ln' && !fam.dom(0.137) ? '\\emptyset' : '\\mathbb{R}';
    if (fam.tipo === 'rac') return '\\mathbb{R}-\\{' + fam.fuera.map(function (c) { return c.tex; }).join(SEP) + '\\}';
    var tr = tramos(fam.fuera, function (x) { return fam.dom(x) ? 1 : null; }).filter(function (x) { return x.s; });
    if (fam.tipo === 'raiz') return dominioRaiz(tr);
    return tr.length ? tr.map(intervalo).join('\\cup ') : '\\emptyset';
  }
  /* en las raíces los extremos finitos pertenecen al dominio: intervalos cerrados */
  function dominioRaiz(tr) {
    var u = [];
    tr.forEach(function (x) {
      var z = u[u.length - 1];
      if (z && z.b && x.a && Math.abs(z.b.v - x.a.v) < 1e-7) z.b = x.b;
      else u.push({ a: x.a, b: x.b });
    });
    if (!u.length) return '\\emptyset';
    if (u.length === 1 && !u[0].a && !u[0].b) return '\\mathbb{R}';
    return u.map(function (x) {
      return (x.a ? '[' + x.a.tex : '(-\\infty') + SEP + (x.b ? x.b.tex + ']' : '+\\infty)');
    }).join('\\cup ');
  }
  function criticos(fam, N) {
    return nulo(N) ? [] : ceros(N).filter(function (c) { return fam.dom(c.v); });
  }
  function extremos(fam) {
    var cr = criticos(fam, fam.N), cortes = unicos(cr.concat(fam.fuera)), tr = tramos(cortes, fam.signo1), ext = [];
    cr.forEach(function (c) {
      var i = cortes.findIndex(function (z) { return Math.abs(z.v - c.v) < 1e-7; });
      var a = tr[i].s, b = tr[i + 1].s, tipo = a > 0 && b < 0 ? 'max' : a < 0 && b > 0 ? 'min' : 'no';
      ext.push({ c: c, tipo: tipo, y: vt(fam, c) });
    });
    return { cr: cr, cortes: cortes, tr: tr, ext: ext };
  }
  function nombreExt(x) {
    return x.tipo === 'max' ? t('máximo relativo', 'màxim relatiu', 'local maximum')
      : x.tipo === 'min' ? t('mínimo relativo', 'mínim relatiu', 'local minimum')
        : t('ni máximo ni mínimo', 'ni màxim ni mínim', 'neither maximum nor minimum');
  }
  function punto(x) {
    var pref = x.c.aprox || x.y.igual !== '=' ? '\\approx' : '';
    return pref + par(x.c.tex, x.y.tex);
  }
  function graficaFam(fam, claves, valores, pts, extra) {
    var X = rangoX(claves, 3), f0 = fam.dom(0) ? fam.f(0) : 0;
    var Y = rangoY(valores.concat(Math.abs(f0) < 40 ? [f0] : []));
    var vl = fam.fuera.filter(function () { return fam.tipo === 'rac' || fam.tipo === 'ln'; }).map(function (c) { return { x: c.v, color: COL.gris }; });
    var spec = { x0: X[0], x1: X[1], y0: Y[0], y1: Y[1], segs: trozosDom(fam, X[0], X[1]), pts: pts, vlines: vl };
    if (extra) Object.keys(extra).forEach(function (key) { spec[key] = key === 'vlines' ? vl.concat(extra[key]) : extra[key]; });
    return grafica(spec);
  }

  /* ==================================================================
     Utilidades propias del Tema 7
     ================================================================== */
  function fij(n) { return { n: n, d: 1 }; }
  function negx(p) { var n = p.length - 1; return p.map(function (a, i) { return (n - i) % 2 ? neg(a) : a; }); }
  function igualP(a, b) { return nulo(psub(a, b)); }
  function bonito(x, d) {
    if (!Number.isFinite(x)) return x > 0 ? '+∞' : x < 0 ? '−∞' : '—';
    if (Math.abs(x) >= 1e7) return x > 0 ? t('muy grande (+)', 'molt gran (+)', 'very large (+)') : t('muy grande (−)', 'molt gran (−)', 'very large (−)');
    return nu(x, d === undefined ? 5 : d);
  }

  /* simetría: 'par', 'impar' o 'no' */
  function simetria(fam) {
    var P = fam.P, Q = fam.Q;
    if (fam.tipo === 'pol') return igualP(negx(P), P) ? 'par' : igualP(negx(P), pneg(P)) ? 'impar' : 'no';
    if (fam.tipo === 'rac') {
      var f = fam.fuera.map(function (c) { return c.v; });
      if (!f.every(function (v) { return f.some(function (w) { return Math.abs(v + w) < 1e-7; }); })) return 'no';
      var A = pmul(negx(P), Q), B = pmul(P, negx(Q));
      return igualP(A, B) ? 'par' : igualP(A, pneg(B)) ? 'impar' : 'no';
    }
    if (fam.tipo === 'pexp') {
      if (nulo(P)) return 'par';
      if (!igualP(negx(Q), Q)) return 'no';
      return igualP(negx(P), P) ? 'par' : igualP(negx(P), pneg(P)) ? 'impar' : 'no';
    }
    return igualP(negx(P), P) ? 'par' : 'no';
  }
  function simTexto(s) {
    return s === 'par' ? t('<b>par</b>: simétrica respecto del eje $Y$', '<b>parella</b>: simètrica respecte de l’eix $Y$', '<b>even</b>: symmetric about the $Y$ axis')
      : s === 'impar' ? t('<b>impar</b>: simétrica respecto del origen', '<b>senar</b>: simètrica respecte de l’origen', '<b>odd</b>: symmetric about the origin')
        : t('<b>ni par ni impar</b>', '<b>ni parella ni senar</b>', '<b>neither even nor odd</b>');
  }

  function cerosF(fam) {
    var N = fam.tipo === 'ln' ? psub(fam.P, [UNO]) : fam.P;
    return nulo(N) ? [] : ceros(N).filter(function (c) { return fam.dom(c.v); });
  }

  /* asíntotas y ramas infinitas */
  function analizaRamas(fam) {
    var P = fam.P, Q = fam.Q, A = [], vl = [], hl = [], huecos = [];
    var H = t('Asíntota horizontal ', 'Asímptota horitzontal ', 'Horizontal asymptote ');
    var V = t('Asíntota vertical ', 'Asímptota vertical ', 'Vertical asymptote ');
    var RP = t('rama parabólica', 'branca parabòlica', 'parabolic branch');
    function hacia(s) { return s > 0 ? 'x\\to+\\infty' : 'x\\to-\\infty'; }
    function ramaInf(s, signo) { A.push(K('f(x)\\to' + (signo > 0 ? '+\\infty' : '-\\infty')) + t(' cuando ', ' quan ', ' as ') + K(hacia(s)) + ': ' + RP + '.'); }
    function sig(p, s) { return Math.sign(val(p[0])) * (s < 0 && grado(p) % 2 ? -1 : 1); }
    function posicion(k0, s) {
      var d = fam.f(s * (fam.tipo === 'pexp' ? 30 : 10000)) - k0;
      return Math.abs(d) < 1e-14 ? '' : d > 0 ? t(', por encima', ', per sobre', ', from above') : t(', por debajo', ', per sota', ', from below');
    }
    if (fam.tipo === 'rac') {
      var p = P, q = Q;
      ceros(Q).forEach(function (c) {
        if (c.ex) while (grado(q) > 0 && !nulo(p) && esCero(ev(q, c.ex)) && esCero(ev(p, c.ex))) { p = ruffini(p, c.ex).q; q = ruffini(q, c.ex).q; }
        var sigue = Math.abs(evn(q, c.v)) < 1e-7;
        if (!sigue || nulo(p)) {
          var y = nulo(p) ? 0 : evn(p, c.v) / evn(q, c.v);
          huecos.push({ x: c.v, y: y });
          A.push(t('Hueco en ', 'Forat a ', 'Hole at ') + K(xIgual(c)) + t(': el límite es finito, ', ': el límit és finit, ', ': the limit is finite, ') + '<b>' + t('no hay asíntota', 'no hi ha asímptota', 'no asymptote') + '</b>.');
          return;
        }
        vl.push(c);
        var lado = function (x) { return fam.f(x) > 0 ? '+\\infty' : '-\\infty'; };
        A.push(V + K(xIgual(c)) + ': ' + K('\\lim\\limits_{x\\to ' + c.tex + '^-}f=' + lado(c.v - 1e-5) + ',\\quad \\lim\\limits_{x\\to ' + c.tex + '^+}f=' + lado(c.v + 1e-5)) + '.');
      });
      var gp = grado(p), gq = grado(q);
      if (nulo(p) || gp <= gq) {
        var r = nulo(p) || gp < gq ? CERO : div(p[0], q[0]);
        hl.push({ y: val(r) });
        A.push(H + K('y=' + ft(r)) + t(' a los dos lados (derecha', ' als dos costats (dreta', ' on both sides (right') +
          posicion(val(r), 1) + t('; izquierda', '; esquerra', '; left') + posicion(val(r), -1) + ').');
      } else {
        if (gq === 0 && gp === 1) {
          A.push(t('Al simplificar queda una <b>recta</b>: no necesita asíntotas.', 'En simplificar queda una <b>recta</b>: no necessita asímptotes.', 'After simplifying it is a <b>straight line</b>: no asymptotes needed.'));
        } else if (gp === gq + 1) {
          [1, -1].forEach(function (s) { A.push(K('f(x)\\to' + (sig(p, s) * sig(q, s) > 0 ? '+\\infty' : '-\\infty')) + t(' cuando ', ' quan ', ' as ') + K(hacia(s)) + '.'); });
          A.push(t('Aquí aparece una asíntota oblicua: no entra en la PAU (mira la ampliación).', 'Aquí apareix una asímptota obliqua: no entra a les PAU (mira l’ampliació).', 'There is a slant asymptote here: it is not on the exam (see the extension).'));
        } else {
          [1, -1].forEach(function (s) { ramaInf(s, sig(p, s) * sig(q, s)); });
        }
      }
    } else if (fam.tipo === 'pexp') {
      [1, -1].forEach(function (s) {
        var e = grado(Q) > 0 ? sig(Q, s) : 0;
        if (nulo(P)) { if (!hl.length) hl.push({ y: 0 }); return; }
        if (e < 0) {
          if (!hl.length) hl.push({ y: 0 });
          A.push(H + K('y=0') + t(' cuando ', ' quan ', ' as ') + K(hacia(s)) + posicion(0, s) + '.');
        } else if (e > 0) ramaInf(s, sig(P, s));
        else if (grado(P) > 0) ramaInf(s, sig(P, s));
        else { var y0 = fam.f(0); if (!hl.length) hl.push({ y: y0 }); A.push(H + K('y\\approx ' + k(y0, 3)) + ' (' + K(hacia(s)) + ').'); }
      });
    } else if (fam.tipo === 'ln') {
      ceros(P).forEach(function (c) {
        var i = evn(P, c.v - 1e-4) > 0, d = evn(P, c.v + 1e-4) > 0;
        if (!i && !d) return;
        vl.push(c);
        var lim = i && d ? c.tex : c.tex + (d ? '^+' : '^-');
        A.push(V + K(xIgual(c)) + ': ' + K('\\lim\\limits_{x\\to ' + lim + '}f=-\\infty') + '.');
      });
      [1, -1].forEach(function (s) {
        if (grado(P) === 0) { if (val(P[0]) > 0 && !hl.length) { hl.push({ y: Math.log(val(P[0])) }); A.push(H + K('y\\approx ' + k(Math.log(val(P[0])), 3))); } }
        else if (sig(P, s) > 0) ramaInf(s, 1);
      });
    } else if (fam.tipo === 'raiz') {
      if (grado(P) === 2 && sg(P[0]) > 0) {
        var a = val(P[0]), b = val(P[1]), m = Math.sqrt(a), n = b / (2 * Math.sqrt(a));
        A.push(t('Asíntotas oblicuas: ', 'Asímptotes obliqües: ', 'Slant asymptotes: ') +
          K(rectaNum(m, n).replace('\\approx ', '\\approx ')) + ' (' + K('x\\to+\\infty') + '), ' + K(rectaNum(-m, -n)) + ' (' + K('x\\to-\\infty') + ').');
      } else if (grado(P) >= 1) {
        [1, -1].forEach(function (s) { if (sig(P, s) > 0) ramaInf(s, 1); });
        if (!A.length) A.push(t('No tiene ramas infinitas: el dominio está acotado.', 'No té branques infinites: el domini és fitat.', 'No infinite branches: the domain is bounded.'));
      }
    } else {
      if (grado(P) >= 2) [1, -1].forEach(function (s) { ramaInf(s, sig(P, s)); });
      else if (grado(P) === 1) A.push(t('Es una recta: no necesita asíntotas.', 'És una recta: no necessita asímptotes.', 'It is a straight line: no asymptotes needed.'));
      else { hl.push({ y: val(P[0]) }); A.push(t('Es una función constante.', 'És una funció constant.', 'It is a constant function.')); }
    }
    if (!A.length) A.push(t('No tiene asíntotas.', 'No té asímptotes.', 'No asymptotes.'));
    return { A: A, vl: vl, hl: hl, huecos: huecos };
  }

  /* ventana común de la gráfica */
  function ventana(fam, E, zeros, R_) {
    var claves = (E ? E.cortes.map(function (c) { return c.v; }) : []).concat(zeros.map(function (c) { return c.v; }), fam.fuera.map(function (c) { return c.v; }));
    var valores = (E ? E.ext.map(function (x) { return x.y.v; }) : []).concat(R_ ? R_.hl.map(function (h) { return h.y; }) : []);
    var X = rangoX(claves, 2.5), f0 = fam.dom(0) ? fam.f(0) : 0;
    var Y = rangoY(valores.concat(Math.abs(f0) < 40 ? [f0] : []));
    if (Y[1] - Y[0] < 6) { var mid = (Y[0] + Y[1]) / 2; Y = [mid - 3, mid + 3]; }
    return { X: X, Y: Y };
  }
  function presetsF(L) {
    return { type: 'presets', list: L.map(function (o) {
      return { label: o.l, apply: function (ctl, extra) { preset(o.v)(ctl); extra.paso = 1; } };
    }) };
  }

  /* ==================================================================
     7.1 · El reto de la fotografía y las familias
     ================================================================== */
  R.foto = function (node) {
    shell(node, t('Ampliar una fila de píxeles', 'Ampliar una fila de píxels', 'Enlarging a row of pixels'),
      t('Cada píxel guarda un número: aquí, un tono de gris de 0 (negro) a 255 (blanco). Elige los dos píxeles vecinos y cuánto amplías.',
        'Cada píxel guarda un nombre: aquí, un to de gris de 0 (negre) a 255 (blanc). Tria els dos píxels veïns i quant amplies.',
        'Each pixel stores a number: here, a shade of grey from 0 (black) to 255 (white). Choose two neighbouring pixels and the zoom factor.'),
      [
        { id: 'a', label: t('Píxel izquierdo', 'Píxel esquerre', 'Left pixel'), type: 'range', min: 0, max: 255, step: 5, value: 40 },
        { id: 'b', label: t('Píxel derecho', 'Píxel dret', 'Right pixel'), type: 'range', min: 0, max: 255, step: 5, value: 200 },
        { id: 'z', label: t('Ampliación', 'Ampliació', 'Zoom'), type: 'select', value: '4', options: [2, 4, 8, 32].map(function (z) { return { value: String(z), label: '× ' + z }; }) }
      ],
      function (v) {
        var a = Number(v.a), b = Number(v.b), z = Number(v.z), i;
        var f = function (x) { return a + (b - a) * (x - 1); };
        var fila = '<div style="display:flex;flex-wrap:wrap;gap:3px;margin:.5rem 0">';
        for (i = 0; i <= z; i++) {
          var g = Math.round(f(1 + i / z)), orig = i === 0 || i === z;
          fila += '<span title="' + g + '" style="display:inline-block;width:' + (z > 8 ? 15 : 34) + 'px;height:' + (z > 8 ? 30 : 34) + 'px;background:rgb(' + g + ',' + g + ',' + g + ');border:' + (orig ? '3px solid #e07b00' : '1px solid #aab6c3') + ';border-radius:3px"></span>';
        }
        fila += '</div>';
        var pts = [{ x: 1, y: a, color: COL.naranja }, { x: 2, y: b, color: COL.naranja }];
        if (z <= 8) for (i = 1; i < z; i++) pts.push({ x: 1 + i / z, y: f(1 + i / z), color: COL.verde });
        return nota(t('Borde naranja: píxeles fotografiados. El resto son ', 'Vora taronja: píxels fotografiats. La resta són ', 'Orange border: photographed pixels. The others are ') + '<b>' + (z - 1) + '</b>' + t(' píxeles inventados con una función.', ' píxels inventats amb una funció.', ' pixels made up with a function.')) + fila +
          pasos([t('Recta por los dos puntos $(1,\\,f(1))$ y $(2,\\,f(2))$: ', 'Recta que passa pels punts $(1,\\,f(1))$ i $(2,\\,f(2))$: ', 'Line through the points $(1,\\,f(1))$ and $(2,\\,f(2))$: ') + K('f(x)=' + pt(trim([fij(b - a), fij(2 * a - b)]))),
            t('Punto medio: ', 'Punt mitjà: ', 'Midpoint: ') + K('f(1{,}5)=' + k((a + b) / 2, 2))].map(function (s) { return COMA ? s : s.replace('1{,}5', '1.5'); })) +
          grafica({ H: 230, x0: 0.6, x1: 2.4, y0: -20, y1: 275, segs: [{ f: f, a: 1, b: 2 }], pts: pts, pie: t('Los puntos verdes son los colores nuevos.', 'Els punts verds són els colors nous.', 'The green points are the new colours.') });
      });
  };

  R.quizFamilias = function (node) {
    var ops = [t('Polinómica', 'Polinòmica', 'Polynomial'), t('Racional', 'Racional', 'Rational'), t('Exponencial', 'Exponencial', 'Exponential'), t('Logarítmica', 'Logarítmica', 'Logarithmic'), t('A trozos o valor absoluto', 'A trossos o valor absolut', 'Piecewise or absolute value')];
    function g(spec) { return function () { var a = ANCHO; ANCHO = Math.min(a, 380); var s = '<div style="max-width:380px">' + grafica(spec) + '</div>'; ANCHO = a; return s; }; }
    function base(o) { return Object.assign({ x0: -5, x1: 5, y0: -5, y1: 5, H: 220 }, o); }
    quiz(node, t('¿Qué familia es?', 'Quina família és?', 'Which family is it?'),
      t('Mira la forma de cada gráfica y reconoce la familia.', 'Mira la forma de cada gràfica i reconeix la família.', 'Look at the shape of each graph and recognise the family.'), ops, [
        { q: g(base({ segs: [{ f: function (x) { return 2 / (x + 2) + 1; }, b: -2 }, { f: function (x) { return 2 / (x + 2) + 1; }, a: -2 }], vlines: [{ x: -2, color: COL.gris }], hlines: [{ y: 1, color: COL.gris }] })), ok: 1, por: t('Dos ramas separadas por una asíntota vertical y una horizontal.', 'Dues branques separades per una asímptota vertical i una d’horitzontal.', 'Two branches separated by a vertical and a horizontal asymptote.') },
        { q: g(base({ segs: [{ f: function (x) { return Math.exp(-x) - 2; } }], hlines: [{ y: -2, color: COL.gris }] })), ok: 2, por: t('Se acerca a una horizontal solo por un lado y crece muy deprisa por el otro.', 'S’acosta a una horitzontal només per un costat i creix molt de pressa per l’altre.', 'It approaches a horizontal line on one side only and grows very fast on the other.') },
        { q: g(base({ segs: [{ f: function (x) { return Math.log(x + 3); }, a: -3 }], vlines: [{ x: -3, color: COL.gris }] })), ok: 3, por: t('Solo existe a la derecha de una asíntota vertical y crece cada vez más despacio.', 'Només existeix a la dreta d’una asímptota vertical i creix cada vegada més a poc a poc.', 'It only exists to the right of a vertical asymptote and grows more and more slowly.') },
        { q: g(base({ segs: [{ f: function (x) { return x * x * x / 4 - 2 * x; } }] })), ok: 0, por: t('Curva continua, sin cortes ni asíntotas, que sube, baja y sube.', 'Corba contínua, sense talls ni asímptotes, que puja, baixa i puja.', 'A continuous curve with no breaks or asymptotes: up, down, up.') },
        { q: g(base({ segs: [{ f: function (x) { return Math.abs(x * x - 4) - 2; } }] })), ok: 4, por: t('Tiene picos (puntos angulosos): aparece un valor absoluto.', 'Té punxes (punts angulosos): hi ha un valor absolut.', 'It has sharp corners: an absolute value is involved.') }
      ]);
  };

  /* ==================================================================
     7.2 · Dominio y recorrido
     ================================================================== */
  R.dominio = function (node) {
    var I = Infinity;
    function iv(a, b, l, r) { return l + (a === -I ? '-\\infty' : k(a)) + SEP + (b === I ? '+\\infty' : k(b)) + r; }
    var E = {
      trozos: { tex: 'f(x)=\\begin{cases}x-2 & x<-1\\\\ x^2+1 & -1\\le x\\le 1\\\\ -2 & x>2\\end{cases}', y: [-7, 5],
        segs: [{ f: function (x) { return x - 2; }, b: -1 }, { f: function (x) { return x * x + 1; }, a: -1, b: 1 }, { f: function () { return -2; }, a: 2 }],
        pts: [[-1, -3, 1], [-1, 2, 0], [1, 2, 0], [2, -2, 1]], D: [[-I, 1, '(', ']'], [2, I, '(', ')']], Im: [[-I, -3, '(', ')'], [-2, -2], [1, 2, '[', ']']] },
      rac: { tex: 'f(x)=\\dfrac{6}{x^2-1}', y: [-14, 12], v: [-1, 1],
        segs: [{ f: function (x) { return 6 / (x * x - 1); }, b: -1 }, { f: function (x) { return 6 / (x * x - 1); }, a: -1, b: 1 }, { f: function (x) { return 6 / (x * x - 1); }, a: 1 }],
        D: [[-I, -1, '(', ')'], [-1, 1, '(', ')'], [1, I, '(', ')']], Im: [[-I, -6, '(', ']'], [0, I, '(', ')']], domTex: '\\mathbb{R}-\\{-1' + SEP + '1\\}' },
      ln: { tex: 'f(x)=\\ln(x-3)', x: [-2, 10], y: [-5, 4], v: [3], segs: [{ f: function (x) { return Math.log(x - 3); }, a: 3 }], D: [[3, I, '(', ')']], Im: [[-I, I, '(', ')']], imTex: '\\mathbb{R}' },
      exp: { tex: 'f(x)=e^{-x^2}', x: [-4, 4], y: [-0.4, 1.6], segs: [{ f: function (x) { return Math.exp(-x * x); } }], pts: [[0, 1, 0]], D: [[-I, I, '(', ')']], Im: [[0, 1, '(', ']']], domTex: '\\mathbb{R}' },
      par: { tex: 'f(x)=x^2-2x-1', y: [-4, 8], segs: [{ f: function (x) { return x * x - 2 * x - 1; } }], pts: [[1, -2, 0]], D: [[-I, I, '(', ')']], Im: [[-2, I, '[', ')']], domTex: '\\mathbb{R}' },
      abs: { tex: 'f(x)=|x-1|', y: [-2, 6], segs: [{ f: function (x) { return Math.abs(x - 1); } }], pts: [[1, 0, 0]], D: [[-I, I, '(', ')']], Im: [[0, I, '[', ')']], domTex: '\\mathbb{R}' }
    };
    shell(node, t('Aplasta la gráfica: dominio y recorrido', 'Aixafa la gràfica: domini i recorregut', 'Squash the graph: domain and range'),
      t('Elige una función. Después proyéctala sobre el eje $X$ (dominio) o sobre el eje $Y$ (recorrido).',
        'Tria una funció. Després projecta-la sobre l’eix $X$ (domini) o sobre l’eix $Y$ (recorregut).',
        'Choose a function. Then project it onto the $X$ axis (domain) or the $Y$ axis (range).'),
      [
        { id: 'fn', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'trozos', options: [
          { value: 'trozos', label: t('A trozos', 'A trossos', 'Piecewise') }, { value: 'rac', label: '6/(x² − 1)' }, { value: 'ln', label: 'ln(x − 3)' },
          { value: 'exp', label: 'e^(−x²)' }, { value: 'par', label: 'x² − 2x − 1' }, { value: 'abs', label: '|x − 1|' }] },
        { id: 'p', label: t('Proyectar sobre', 'Projectar sobre', 'Project onto'), type: 'select', value: 'x', options: [
          { value: 'x', label: t('el eje X (dominio)', 'l’eix X (domini)', 'the X axis (domain)') },
          { value: 'y', label: t('el eje Y (recorrido)', 'l’eix Y (recorregut)', 'the Y axis (range)') },
          { value: 'xy', label: t('los dos', 'tots dos', 'both') }] }
      ],
      function (v) {
        var o = E[v.fn], X = o.x || [-6, 6], verX = v.p.indexOf('x') >= 0, verY = v.p.indexOf('y') >= 0;
        var segs = o.segs.map(function (s) { return { f: s.f, a: s.a, b: s.b }; }), vsegs = [];
        var pts = (o.pts || []).map(function (p) { return { x: p[0], y: p[1], open: !!p[2] }; });
        if (verX) o.D.forEach(function (d) {
          segs.push({ f: function () { return 0; }, a: Math.max(d[0], X[0]), b: Math.min(d[1], X[1]), color: COL.verde, w: 7 });
          if (d[0] > -I) pts.push({ x: d[0], y: 0, color: COL.verde, open: d[2] === '(' });
          if (d[1] < I) pts.push({ x: d[1], y: 0, color: COL.verde, open: d[3] === ')' });
        });
        if (verY) o.Im.forEach(function (d) {
          if (d[0] === d[1]) { pts.push({ x: 0, y: d[0], color: COL.naranja }); return; }
          vsegs.push({ x: 0, y1: Math.max(d[0], o.y[0]), y2: Math.min(d[1], o.y[1]), color: COL.naranja, w: 7 });
          if (d[0] > -I) pts.push({ x: 0, y: d[0], color: COL.naranja, open: d[2] === '(' });
          if (d[1] < I) pts.push({ x: 0, y: d[1], color: COL.naranja, open: d[3] === ')' });
        });
        var dom = o.domTex || o.D.map(function (d) { return iv(d[0], d[1], d[2], d[3]); }).join('\\cup ');
        var im = o.imTex || o.Im.map(function (d) { return d[0] === d[1] ? '\\{' + k(d[0]) + '\\}' : iv(d[0], d[1], d[2], d[3]); }).join('\\cup ');
        return nota(K(o.tex)) +
          grafica({ x0: X[0], x1: X[1], y0: o.y[0], y1: o.y[1], segs: segs, vsegs: vsegs, pts: pts, vlines: (o.v || []).map(function (c) { return { x: c, color: COL.gris }; }),
            pie: t('Verde: dominio. Naranja: recorrido.', 'Verd: domini. Taronja: recorregut.', 'Green: domain. Orange: range.') }) +
          (verX ? bien(K('\\operatorname{Dom}f=' + dom)) : '') + (verY ? aviso(K('\\operatorname{Im}f=' + im)) : '');
      });
  };

  R.quizDom = function (node) {
    function opsT(L) { return L.map(function (x) { return K(x); }); }
    function q(f) { return function () { return '<p>' + t('Dominio de ', 'Domini de ', 'Domain of ') + K(f) + '</p>'; }; }
    var Rm = '\\mathbb{R}';
    quiz(node, t('Elige el dominio correcto', 'Tria el domini correcte', 'Pick the correct domain'),
      t('Piensa qué puede estropear cada función.', 'Pensa què pot espatllar cada funció.', 'Think about what can break each function.'), null, [
        { q: q('f(x)=\\dfrac{x+2}{x^2-9}'), ops: opsT([Rm + '-\\{3\\}', Rm + '-\\{-3' + SEP + '3\\}', Rm + '-\\{-2\\}']), ok: 1, por: t('El denominador se anula en $-3$ y en $3$. El numerador no afecta al dominio.', 'El denominador s’anul·la a $-3$ i a $3$. El numerador no afecta el domini.', 'The denominator is zero at $-3$ and $3$. The numerator does not affect the domain.') },
        { q: q('f(x)=\\ln(5-x)'), ops: opsT(['(-\\infty' + SEP + '5)', '(-\\infty' + SEP + '5]', '(5' + SEP + '+\\infty)']), ok: 0, por: t('Hace falta $5-x>0$, es decir, $x<5$. El 5 no entra.', 'Cal $5-x>0$, és a dir, $x<5$. El 5 no hi entra.', 'We need $5-x>0$, that is, $x<5$. The 5 is not included.') },
        { q: q('f(x)=e^{1/(x-4)}'), ops: opsT([Rm, '(4' + SEP + '+\\infty)', Rm + '-\\{4\\}']), ok: 2, por: t('El exponente tiene un denominador: $x\\neq4$.', 'L’exponent té un denominador: $x\\neq4$.', 'The exponent has a denominator: $x\\neq4$.') },
        { q: q('f(x)=\\ln(x^2+4)'), ops: opsT(['(-2' + SEP + '+\\infty)', Rm, Rm + '-\\{-2' + SEP + '2\\}']), ok: 1, por: t('$x^2+4$ siempre es positivo.', '$x^2+4$ sempre és positiu.', '$x^2+4$ is always positive.') },
        { q: q('f(x)=\\begin{cases}x^2 & x\\le 0\\\\ \\dfrac1x & x>0\\end{cases}'), ops: opsT([Rm + '-\\{0\\}', Rm, '(0' + SEP + '+\\infty)']), ok: 1, por: t('El 0 pertenece al primer trozo, así que $f(0)=0$ existe; $\\frac1x$ solo se usa para $x>0$.', 'El 0 pertany al primer tros, així que $f(0)=0$ existeix; $\\frac1x$ només s’usa per a $x>0$.', '0 belongs to the first piece, so $f(0)=0$ exists; $\\frac1x$ is only used for $x>0$.') }
      ]);
  };

  /* ==================================================================
     7.3 · Cortes, signo y simetría
     ================================================================== */
  R.signo = function (node) {
    var cs = campos(['pol', 'rac', 'ln'], 'pol', '1 -4 4 0', '1 0 -1');
    cs.push(presetsF([
      { l: 'x³ − 4x² + 4x', v: { tipo: 'pol', P: '1 -4 4 0' } }, { l: 'x² + x − 2', v: { tipo: 'pol', P: '1 1 -2' } },
      { l: '(x − 2)/(x + 1)', v: { tipo: 'rac', P: '1 -2', Q: '1 1' } }, { l: 'ln(x − 1)', v: { tipo: 'ln', P: '1 -1' } },
      { l: '2x/(x² − 1)', v: { tipo: 'rac', P: '2 0', Q: '1 0 -1' } }]));
    shell(node, t('Cortes con los ejes y signo', 'Talls amb els eixos i signe', 'Intercepts and sign'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), dom = dominioTex(fam);
      if (dom === '\\emptyset') return mal(t('La función no existe en ningún punto.', 'La funció no existeix en cap punt.', 'The function does not exist anywhere.'));
      if (nulo(fam.P) && fam.tipo !== 'ln') return nota(t('La función vale siempre 0.', 'La funció val sempre 0.', 'The function is always 0.'));
      var zeros = cerosF(fam), cortes = unicos(zeros.concat(fam.fuera));
      var tr = tramos(cortes, function (x) { return fam.dom(x) ? Math.sign(fam.f(x)) : null; });
      var cy = fam.dom(0) ? vt(fam, { v: 0, ex: CERO }) : null;
      var L = [K('\\operatorname{Dom}f=' + dom),
        t('Eje $X$, $f(x)=0$: ', 'Eix $X$, $f(x)=0$: ', '$X$ axis, $f(x)=0$: ') + (zeros.length ? zeros.map(function (c) { return K((c.aprox ? '\\approx' : '') + par(c.tex, '0')); }).join(', ') : t('no lo corta', 'no el talla', 'it does not meet it')),
        t('Eje $Y$: ', 'Eix $Y$: ', '$Y$ axis: ') + (cy ? K((cy.igual === '=' ? '' : '\\approx') + par('0', cy.tex)) : t('no lo corta, porque 0 no está en el dominio', 'no el talla, perquè 0 no és al domini', 'it does not meet it, since 0 is not in the domain'))];
      var filas = tr.map(function (x) {
        return [K(intervalo(x)), x.s === null ? '—' : K(k(x.m, 3)), x.s === null ? t('no existe', 'no existeix', 'not defined') : K(k(fam.f(x.m), 3)),
          x.s === null ? '—' : x.s > 0 ? '<b style="color:#1b5e20">+</b>' : x.s < 0 ? '<b style="color:#b71c1c">−</b>' : '0'];
      });
      var w = ventana(fam, null, zeros, null), segs = [];
      tr.forEach(function (x) {
        if (x.s === null) return;
        var a = x.a ? Math.max(x.a.v, w.X[0]) : w.X[0], b = x.b ? Math.min(x.b.v, w.X[1]) : w.X[1];
        segs.push({ f: fam.f, a: a, b: b, color: x.s > 0 ? COL.verde : COL.rojo });
      });
      var pts = zeros.map(function (c) { return { x: c.v, y: 0, color: COL.texto }; });
      if (cy) pts.push({ x: 0, y: cy.v, color: COL.naranja });
      return pasos(L) + tabla([t('Intervalo', 'Interval', 'Interval'), t('Valor de prueba', 'Valor de prova', 'Test value'), K('f'), t('Signo', 'Signe', 'Sign')], filas) +
        grafica({ x0: w.X[0], x1: w.X[1], y0: w.Y[0], y1: w.Y[1], segs: segs, pts: pts, vlines: fam.fuera.map(function (c) { return { x: c.v, color: COL.gris }; }),
          pie: t('Verde: $f>0$. Rojo: $f<0$.', 'Verd: $f>0$. Vermell: $f<0$.', 'Green: $f>0$. Red: $f<0$.') });
    });
  };

  R.simetria = function (node) {
    var cs = campos(['pol', 'rac', 'pexp', 'ln'], 'rac', '2 0', '1 0 -1');
    cs.push({ id: 'x', label: '$x$', type: 'range', min: 0.2, max: 4, step: 0.2, value: 2 });
    cs.push(presetsF([
      { l: '2x/(x² − 1)', v: { tipo: 'rac', P: '2 0', Q: '1 0 -1' } }, { l: 'x⁴ − 2x²', v: { tipo: 'pol', P: '1 0 -2 0 0' } },
      { l: 'x³ − 4x', v: { tipo: 'pol', P: '1 0 -4 0' } }, { l: 'x² + x', v: { tipo: 'pol', P: '1 1 0' } },
      { l: 'e^(−x²)', v: { tipo: 'pexp', P: '1', Q: '-1 0 0' } }, { l: 'ln(x² − 1)', v: { tipo: 'ln', P: '1 0 -1' } }]));
    shell(node, t('¿Par, impar o nada?', 'Parella, senar o res?', 'Even, odd or neither?'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), x = Number(v.x), s = simetria(fam), dom = dominioTex(fam);
      var a = fam.dom(x) ? fam.f(x) : NaN, b = fam.dom(-x) ? fam.f(-x) : NaN;
      var val_ = function (y) { return Number.isFinite(y) ? k(y, 3) : '\\text{' + t('no existe', 'no existeix', 'not defined') + '}'; };
      var w = ventana(fam, null, [], null), segs = trozosDom(fam, w.X[0], w.X[1]), pts = [];
      var Y = w.Y;
      if (Number.isFinite(a) && Number.isFinite(b) && Math.max(Math.abs(a), Math.abs(b)) < 30) {
        pts = [{ x: x, y: a, color: COL.naranja }, { x: -x, y: b, color: COL.verde }];
        Y = [Math.min(Y[0], a - 1, b - 1), Math.max(Y[1], a + 1, b + 1)];
        var m = (a - b) / (2 * x), n = (a + b) / 2;
        segs.push({ f: function (z) { return m * z + n; }, a: -x, b: x, color: COL.gris, w: 2, dash: '6 5' });
      }
      return nota(K('f(x)=' + fam.tex) + ', ' + K('\\operatorname{Dom}f=' + dom)) +
        kvs([[K('f(' + k(x, 2) + ')'), K(val_(a))], [K('f(' + k(-x, 2) + ')'), K(val_(b))]]) +
        bien(t('La función es ', 'La funció és ', 'The function is ') + simTexto(s) + '.') +
        grafica({ x0: w.X[0], x1: w.X[1], y0: Y[0], y1: Y[1], segs: segs, pts: pts, vlines: fam.fuera.map(function (c) { return { x: c.v, color: COL.gris }; }),
          pie: t('Naranja: el punto en x. Verde: el punto en −x.', 'Taronja: el punt a x. Verd: el punt a −x.', 'Orange: the point at x. Green: the point at −x.') });
    });
  };

  /* ==================================================================
     7.4 · Ramas infinitas y asíntotas
     ================================================================== */
  R.ramas = function (node) {
    var cs = campos(['rac', 'pexp', 'ln', 'pol'], 'rac', '1 0', '1 0 -1');
    cs.push(presetsF([
      { l: 'x/(x² − 1)', v: { tipo: 'rac', P: '1 0', Q: '1 0 -1' } }, { l: 'x/(x² + 1)', v: { tipo: 'rac', P: '1 0', Q: '1 0 1' } },
      { l: '(x² − 4)/(x + 2)', v: { tipo: 'rac', P: '1 0 -4', Q: '1 2' } }, { l: '(2x + 1)/(x − 3)', v: { tipo: 'rac', P: '2 1', Q: '1 -3' } },
      { l: 'x·e^(−x)', v: { tipo: 'pexp', P: '1 0', Q: '-1 0' } }, { l: 'ln(x² − 9)', v: { tipo: 'ln', P: '1 0 -9' } }]));
    shell(node, t('Explorador de asíntotas', 'Explorador d’asímptotes', 'Asymptote explorer'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), dom = dominioTex(fam);
      if (dom === '\\emptyset') return mal(t('La función no existe en ningún punto.', 'La funció no existeix en cap punt.', 'The function does not exist anywhere.'));
      var R_ = analizaRamas(fam);
      var h = nota(K('f(x)=' + fam.tex) + ', ' + K('\\operatorname{Dom}f=' + dom)) + pasos(R_.A);
      R_.vl.slice(0, 2).forEach(function (c) {
        var xs = [-0.1, -0.01, -0.001, 0.001, 0.01, 0.1].map(function (d) { return c.v + d; });
        h += tabla([K('x'), ].concat(xs.map(function (x) { return nu(x, 4); })), [[K('f(x)')].concat(xs.map(function (x) { return fam.dom(x) ? bonito(fam.f(x), 2) : '—'; }))]);
      });
      var lejos = fam.tipo === 'pexp' ? [-20, -10, -5, 5, 10, 20] : [-1000, -100, -10, 10, 100, 1000];
      h += tabla([K('x')].concat(lejos.map(function (x) { return nu(x, 0); })), [[K('f(x)')].concat(lejos.map(function (x) { return fam.dom(x) ? bonito(fam.f(x), 5) : '—'; }))]);
      var E = nulo(fam.N) ? null : extremos(fam), w = ventana(fam, E, [], R_);
      return h + grafica({ x0: w.X[0], x1: w.X[1], y0: w.Y[0], y1: w.Y[1], segs: trozosDom(fam, w.X[0], w.X[1]),
        vlines: R_.vl.map(function (c) { return { x: c.v, color: COL.rojo }; }), hlines: R_.hl.map(function (h_) { return { y: h_.y, color: COL.naranja }; }),
        pts: R_.huecos.map(function (p) { return { x: p.x, y: p.y, open: true }; }),
        pie: t('Rojo: asíntotas verticales. Naranja: horizontales.', 'Vermell: asímptotes verticals. Taronja: horitzontals.', 'Red: vertical asymptotes. Orange: horizontal ones.') });
    });
  };

  /* ==================================================================
     7.5 · Monotonía y lectura de f′
     ================================================================== */
  R.mono7 = function (node) {
    var cs = campos(['pol', 'rac', 'pexp', 'ln'], 'pol', '1 0 -9 0', '1 0 -4');
    cs.push(presetsF([
      { l: 'x³ − 9x', v: { tipo: 'pol', P: '1 0 -9 0' } }, { l: 'x⁴ − 8x²', v: { tipo: 'pol', P: '1 0 -8 0 0' } },
      { l: '−x²/(x² − 4)', v: { tipo: 'rac', P: '-1 0 0', Q: '1 0 -4' } }, { l: '4x/(x² + 1)', v: { tipo: 'rac', P: '4 0', Q: '1 0 1' } },
      { l: 'x·e^(−x)', v: { tipo: 'pexp', P: '1 0', Q: '-1 0' } }, { l: 'ln(x² − 9)', v: { tipo: 'ln', P: '1 0 -9' } }]));
    shell(node, t('Crecimiento, decrecimiento y extremos', 'Creixement, decreixement i extrems', 'Increasing, decreasing and extrema'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), dom = dominioTex(fam);
      var L = [K('f(x)=' + fam.tex) + ', ' + K('\\operatorname{Dom}f=' + dom), K('f\'(x)=' + fam.d1)];
      if (dom === '\\emptyset') return pasos(L) + mal(t('La función no existe en ningún punto.', 'La funció no existeix en cap punt.', 'The function does not exist anywhere.'));
      if (nulo(fam.N)) return pasos(L) + nota(t('La derivada es siempre 0: la función es constante.', 'La derivada és sempre 0: la funció és constant.', 'The derivative is always 0: the function is constant.'));
      var E = extremos(fam);
      L.push(E.cr.length ? t('Puntos críticos: ', 'Punts crítics: ', 'Critical points: ') + K('f\'(x)=0\\Rightarrow ' + E.cr.map(xIgual).join(',\\ '))
        : t('$f\'(x)=0$ no tiene solución en el dominio.', '$f\'(x)=0$ no té solució al domini.', '$f\'(x)=0$ has no solution in the domain.'));
      var h = pasos(L) + tablaSignos(E.tr, 'f\'', t('crece ↗', 'creix ↗', 'rises ↗'), t('decrece ↘', 'decreix ↘', 'falls ↘'));
      E.ext.forEach(function (x) { var s = K(punto(x)) + ': <b>' + nombreExt(x) + '</b>'; h += x.tipo === 'no' ? aviso(s) : bien(s); });
      var pts = E.ext.filter(function (x) { return x.tipo !== 'no'; }).map(function (x) { return { x: x.c.v, y: x.y.v, color: x.tipo === 'max' ? COL.rojo : COL.verde }; });
      var w = ventana(fam, E, [], null);
      return h + grafica({ x0: w.X[0], x1: w.X[1], y0: w.Y[0], y1: w.Y[1], segs: trozosDom(fam, w.X[0], w.X[1]), pts: pts,
        vlines: fam.fuera.map(function (c) { return { x: c.v, color: COL.gris }; }), pie: t('Rojo: máximo. Verde: mínimo.', 'Vermell: màxim. Verd: mínim.', 'Red: maximum. Green: minimum.') });
    });
  };

  R.leefp = function (node) {
    var r3 = Math.sqrt(3);
    var E = {
      cub: { d: function (x) { return x * x * x - 3 * x; }, f: function (x) { return x * x * x * x / 4 - 1.5 * x * x; }, z: [[-r3, '-\\sqrt3'], [0, '0'], [r3, '\\sqrt3']] },
      par: { d: function (x) { return 4 - x * x; }, f: function (x) { return (4 * x - x * x * x / 3) / 2; }, z: [[-2, '-2'], [2, '2']] },
      rec: { d: function (x) { return 2 * x - 2; }, f: function (x) { return (x * x - 2 * x) / 2; }, z: [[1, '1']] },
      cua: { d: function (x) { return (x - 1) * (x - 1); }, f: function (x) { return (x - 1) * (x - 1) * (x - 1) / 3; }, z: [[1, '1']] }
    };
    shell(node, t('Te dan la gráfica de f′: ¿cómo es f?', 'Et donen la gràfica de f′: com és f?', 'You are given the graph of f′: what is f like?'),
      t('Mira primero solo $f\'$ e intenta decidir dónde crece $f$. Después comprueba.', 'Mira primer només $f\'$ i intenta decidir on creix $f$. Després comprova-ho.', 'First look only at $f\'$ and try to decide where $f$ increases. Then check.'),
      [
        { id: 'fn', label: t('Gráfica de f′', 'Gràfica de f′', 'Graph of f′'), type: 'select', value: 'cub', options: [
          { value: 'cub', label: t('Cúbica (3 ceros)', 'Cúbica (3 zeros)', 'Cubic (3 zeros)') }, { value: 'par', label: t('Parábola', 'Paràbola', 'Parabola') },
          { value: 'rec', label: t('Recta', 'Recta', 'Line') }, { value: 'cua', label: t('Toca el eje sin cruzarlo', 'Toca l’eix sense travessar-lo', 'Touches the axis without crossing') }] },
        { id: 'm', label: t('Mostrar', 'Mostrar', 'Show'), type: 'select', value: '1', options: [
          { value: '1', label: t('solo f′', 'només f′', 'only f′') }, { value: '2', label: t('signos de f′', 'signes de f′', 'signs of f′') },
          { value: '3', label: t('una posible f', 'una possible f', 'a possible f') }] },
        { id: 'c', label: t('Altura de f (no se sabe)', 'Alçada de f (no se sap)', 'Height of f (unknown)'), type: 'range', min: -2, max: 2, step: 0.5, value: 0 }
      ],
      function (v) {
        var o = E[v.fn], c = Number(v.c);
        var h = grafica({ H: 240, x0: -3.5, x1: 3.5, y0: -5, y1: 5, segs: [{ f: o.d, color: COL.naranja }], pts: o.z.map(function (z) { return { x: z[0], y: 0, color: COL.naranja }; }), pie: t('Esta es f′ (no es f).', 'Aquesta és f′ (no és f).', 'This is f′ (not f).') });
        if (v.m === '1') return h + nota(t('Fíjate solo en si la curva está <b>encima</b> o <b>debajo</b> del eje $X$.', 'Fixa’t només en si la corba és <b>per sobre</b> o <b>per sota</b> de l’eix $X$.', 'Just check whether the curve is <b>above</b> or <b>below</b> the $X$ axis.'));
        var cortes = o.z.map(function (z) { return { v: z[0], tex: z[1] }; });
        var tr = tramos(cortes, function (x) { return Math.sign(o.d(x)); });
        h += tablaSignos(tr, 'f\'', t('crece ↗', 'creix ↗', 'rises ↗'), t('decrece ↘', 'decreix ↘', 'falls ↘'));
        var ext = [];
        cortes.forEach(function (z, i) {
          var a = tr[i].s, b = tr[i + 1].s;
          ext.push(K('x=' + z.tex) + ': <b>' + (a > 0 && b < 0 ? t('máximo relativo', 'màxim relatiu', 'local maximum') : a < 0 && b > 0 ? t('mínimo relativo', 'mínim relatiu', 'local minimum') : t('no hay extremo', 'no hi ha extrem', 'no extremum')) + '</b>');
        });
        h += pasos(ext);
        if (v.m === '3') {
          var g = function (x) { return o.f(x) + c; };
          h += grafica({ H: 240, x0: -3.5, x1: 3.5, y0: -5, y1: 5, segs: [{ f: g }], pts: cortes.map(function (z) { return { x: z.v, y: g(z.v), color: COL.verde }; }), pie: t('Una f posible. Mueve la altura: sube y baja, pero la forma no cambia.', 'Una f possible. Mou l’alçada: puja i baixa, però la forma no canvia.', 'One possible f. Change the height: it moves up and down but keeps its shape.') });
        }
        return h;
      });
  };

  R.quizReconstruir = function (node) {
    function tres(L) {
      return '<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:.4rem">' + L.map(function (g, i) {
        var a = ANCHO; ANCHO = 260; var s = grafica(Object.assign({ x0: -6, x1: 6, y0: -6, y1: 7, H: 200, pie: '<b>' + 'ABC'.charAt(i) + '</b>' }, g)); ANCHO = a; return '<div>' + s + '</div>';
      }).join('') + '</div>';
    }
    function rac(k0, c) { return { segs: [{ f: function (x) { return 2 + k0 / (x - c); }, b: c }, { f: function (x) { return 2 + k0 / (x - c); }, a: c }], vlines: [{ x: c, color: COL.gris }], hlines: [{ y: 2, color: COL.gris }] }; }
    function fn(f) { return { segs: [{ f: f }] }; }
    function caso(cond, graf, ok, por) { return { q: function () { return cond + tres(graf); }, ops: ['A', 'B', 'C'], ok: ok, por: por }; }
    var li = function (L) { return '<ul>' + L.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; };
    quiz(node, t('¿Qué gráfica cumple las condiciones?', 'Quina gràfica compleix les condicions?', 'Which graph satisfies the conditions?'),
      t('Comprueba las condiciones una a una y descarta.', 'Comprova les condicions una a una i descarta.', 'Check the conditions one by one and rule graphs out.'), null, [
        caso(li([t('Asíntota vertical $x=-1$', 'Asímptota vertical $x=-1$', 'Vertical asymptote $x=-1$'), t('Asíntota horizontal $y=2$', 'Asímptota horitzontal $y=2$', 'Horizontal asymptote $y=2$'), t('Siempre creciente', 'Sempre creixent', 'Always increasing')]),
          [rac(3, -1), rac(-3, 1), rac(-3, -1)], 2, t('C tiene la vertical en $-1$ y sube en las dos ramas. A baja y B tiene la vertical en $1$.', 'C té la vertical a $-1$ i puja a les dues branques. A baixa i B té la vertical a $1$.', 'C has the vertical asymptote at $-1$ and rises on both branches. A falls and B has it at $1$.')),
        caso(li([t('Máximo relativo en $x=-1$', 'Màxim relatiu a $x=-1$', 'Local maximum at $x=-1$'), t('Mínimo relativo en $x=2$', 'Mínim relatiu a $x=2$', 'Local minimum at $x=2$'), '$f(0)=1$']),
          [fn(function (x) { return x * x * x / 3 - x * x / 2 - 2 * x + 1; }), fn(function (x) { return -(x * x * x / 3 - x * x / 2 - 2 * x) + 1; }), fn(function (x) { return x * x * x / 3 + x * x / 2 - 2 * x + 1; })], 0,
          t('A sube, tiene el máximo en $-1$, baja hasta $2$ y vuelve a subir.', 'A puja, té el màxim a $-1$, baixa fins a $2$ i torna a pujar.', 'A rises, peaks at $-1$, falls until $2$ and rises again.')),
        caso(li([t('Función par', 'Funció parella', 'Even function'), t('Asíntota horizontal $y=0$', 'Asímptota horitzontal $y=0$', 'Horizontal asymptote $y=0$'), t('Máximo en $(0;\\ 4)$', 'Màxim a $(0;\\ 4)$', 'Maximum at $(0,\\ 4)$')]),
          [fn(function (x) { return 8 * x / (x * x + 1); }), fn(function (x) { return 4 / (x * x + 1); }), fn(function (x) { return 4 * x * x / (x * x + 1); })], 1,
          t('Solo B es simétrica respecto del eje $Y$, llega a 4 en $x=0$ y se pega a $y=0$.', 'Només B és simètrica respecte de l’eix $Y$, arriba a 4 a $x=0$ i s’enganxa a $y=0$.', 'Only B is symmetric about the $Y$ axis, reaches 4 at $x=0$ and hugs $y=0$.'))
      ]);
  };

  /* ------------------------------------------------------------------
     API y arranque
     ------------------------------------------------------------------ */
  window.REP7 = {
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
    ver: ver, quiz: quiz, ancho: ancho, rectaNum: rectaNum, par: par, deriv: deriv,
    escala: escala, colas: colas, esMonomio: esMonomio, nTerm: nTerm, par_: par_, raizEntera: raizEntera,
    raizExacta: raizExacta, ceros: ceros, xIgual: xIgual, unicos: unicos, tramos: tramos, intervalo: intervalo,
    tablaSignos: tablaSignos, familia: familia, campos: campos, lee: lee, vt: vt, trozosDom: trozosDom,
    rangoY: rangoY, rangoX: rangoX, muestras: muestras, recta: recta, dominioTex: dominioTex, dominioRaiz: dominioRaiz,
    criticos: criticos, extremos: extremos, nombreExt: nombreExt, punto: punto, graficaFam: graficaFam, fij: fij,
    negx: negx, igualP: igualP, bonito: bonito, simetria: simetria, simTexto: simTexto, cerosF: cerosF,
    analizaRamas: analizaRamas, ventana: ventana, presetsF: presetsF, LANG: LANG, COMA: COMA, CERO: CERO,
    UNO: UNO, COL: COL, ANCHO: ANCHO, CLIP: CLIP, SEP: SEP, TIPOS: TIPOS,
    AYUDA: AYUDA
  };

  function boot() {
    document.querySelectorAll('[data-applet-rep7]').forEach(function (n) {
      if (n.dataset.mounted) return;
      n.dataset.mounted = 1;
      var f = R[n.dataset.appletRep7];
      try {
        if (!f) throw Error('applet: ' + n.dataset.appletRep7);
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
