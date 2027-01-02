/* =====================================================================
   der6-applets.js · Tema 6 Derivadas y aplicaciones · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/derivadas/assets/der6-applets.js

   Núcleo común (window.DER6) y applets de los apartados 6.1 a 6.5.
   Los de 6.6 a 6.10 están en der6-applets-b.js.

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
  var TVM = LANG === 'en' ? 'ARC' : 'TVM';   // tasa de variación media / average rate of change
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
    var id = 'dr6clip' + (++CLIP);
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
     6 · derivadas: utilidades comunes del Tema 6
     ------------------------------------------------------------------ */
  var SEP = COMA ? ';\\ ' : ',\\ ';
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
      o.dom = function (x) { return evn(P, x) >= 0; };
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

  /* ==================================================================
     APARTADO 6.1 · Tasa de variación media y derivada en un punto
     ================================================================== */
  R.tvm = function (node) {
    shell(node, t('Tasa de variación media', 'Taxa de variació mitjana', 'Average rate of change'), AYUDA, [
      { id: 'P', label: t('Coeficientes de $f(x)$', 'Coeficients de $f(x)$', 'Coefficients of $f(x)$'), value: '-1 2 0' },
      { id: 'a', label: '$a$', value: '0' },
      { id: 'b', label: '$b$', value: '1' },
      { type: 'presets', list: [
        { label: '−x² + 2x, [0, 1]', apply: preset({ P: '-1 2 0', a: '0', b: '1' }) },
        { label: 'x² + 1, [−2, −1]', apply: preset({ P: '1 0 1', a: '-2', b: '-1' }) },
        { label: 'x³ + 7, [0, 1]', apply: preset({ P: '1 0 0 7', a: '0', b: '1' }) },
        { label: '7x − 4, [2, 5]', apply: preset({ P: '7 -4', a: '2', b: '5' }) }] }
    ], function (v) {
      var P = poli(v.P, 'f'), a = fr(v.a, 'a'), b = fr(v.b, 'b');
      if (val(a) >= val(b)) throw Error(t('Hace falta que a sea menor que b.', 'Cal que a sigui més petit que b.', 'a must be smaller than b.'));
      var fa = ev(P, a), fb = ev(P, b), m = div(sub(fb, fa), sub(b, a));
      var f = function (x) { return evn(P, x); };
      var rec = function (x) { return val(fa) + val(m) * (x - val(a)); };
      var d = Math.max(1, (val(b) - val(a)) * 0.6), x0 = val(a) - d, x1 = val(b) + d;
      var y = muestras([f], x0, x1, 400);
      var h = pasos([
        K('f(a)=f(' + ft(a) + ')=' + ft(fa)) + ', ' + K('f(b)=f(' + ft(b) + ')=' + ft(fb)),
        KD('\\operatorname{' + TVM + '}[a,b]=\\dfrac{f(b)-f(a)}{b-a}=\\dfrac{' + ft(fb) + '-' + ftp(fa) + '}{' + ft(b) + '-' + ftp(a) + '}=' + ft(m))
      ]);
      var frase = sg(m) > 0 ? t('De media, la función <b>sube</b> ', 'De mitjana, la funció <b>puja</b> ', 'On average the function <b>rises</b> ') + K(ft(m)) + t(' por cada unidad de $x$.', ' per cada unitat de $x$.', ' per unit of $x$.')
        : sg(m) < 0 ? t('De media, la función <b>baja</b> ', 'De mitjana, la funció <b>baixa</b> ', 'On average the function <b>falls</b> ') + K(ft(neg(m))) + t(' por cada unidad de $x$.', ' per cada unitat de $x$.', ' per unit of $x$.')
          : t('De media no cambia: la secante es horizontal.', 'De mitjana no canvia: la secant és horitzontal.', 'On average there is no change: the secant is horizontal.');
      return h + resultado(K('\\operatorname{' + TVM + '}=' + ft(m)), t('pendiente de la recta secante', 'pendent de la recta secant', 'slope of the secant line')) + nota(frase) +
        grafica({ x0: x0, x1: x1, y0: y[0], y1: y[1], segs: [{ f: f }, { f: rec, color: COL.naranja, w: 2.2 }],
          pts: [{ x: val(a), y: val(fa), color: COL.naranja }, { x: val(b), y: val(fb), color: COL.naranja }],
          pie: t('Azul: la función. Naranja: la secante.', 'Blau: la funció. Taronja: la secant.', 'Blue: the function. Orange: the secant.') });
    });
  };

  R.secante = function (node) {
    var FS = {
      x2: { f: function (x) { return x * x; }, d: function (x) { return 2 * x; }, tex: 'x^{2}', x0: 2, dom: [-0.5, 3.5] },
      x3: { f: function (x) { return x * x * x; }, d: function (x) { return 3 * x * x; }, tex: 'x^{3}', x0: 1, dom: [-0.5, 2.4] },
      inv: { f: function (x) { return 1 / (3 * x * x - 2); }, d: function (x) { return -6 * x / Math.pow(3 * x * x - 2, 2); }, tex: '\\dfrac{1}{3x^{2}-2}', x0: 1, dom: [0.86, 2.3] },
      raiz: { f: function (x) { return Math.sqrt(x); }, d: function (x) { return 0.5 / Math.sqrt(x); }, tex: '\\sqrt{x}', x0: 4, dom: [0, 6] }
    };
    var HS = [1, 0.5, 0.2, 0.1, 0.05, 0.01, 0.001];
    shell(node, t('De la secante a la tangente', 'De la secant a la tangent', 'From the secant to the tangent'),
      t('Haz el paso $h$ cada vez más pequeño y mira cómo la recta secante se convierte en la tangente.',
        'Fes el pas $h$ cada cop més petit i mira com la recta secant es converteix en la tangent.',
        'Make the step $h$ smaller and smaller and watch the secant turn into the tangent.'),
      [
        { id: 'fn', label: t('Función y punto', 'Funció i punt', 'Function and point'), type: 'select', value: 'x2', options: [
          { value: 'x2', label: 'x²,  x₀ = 2' }, { value: 'x3', label: 'x³,  x₀ = 1' },
          { value: 'inv', label: '1/(3x² − 2),  x₀ = 1' }, { value: 'raiz', label: '√x,  x₀ = 4' }] },
        { id: 'n', label: t('Tamaño del paso (de grande a diminuto)', 'Mida del pas (de gran a diminut)', 'Step size (from large to tiny)'), type: 'range', min: 1, max: 7, step: 1, value: 1 }
      ],
      function (v) {
        var o = FS[v.fn], h = HS[Number(v.n) - 1], x0 = o.x0, y0 = o.f(x0), ms = (o.f(x0 + h) - y0) / h, mt = o.d(x0);
        var filas = HS.slice(0, Number(v.n)).map(function (hh) {
          return [nu(hh, 3), nu((o.f(x0 + hh) - y0) / hh, 5)];
        });
        var x1 = o.dom[0], x2 = o.dom[1], y = muestras([o.f], x1, x2, 60);
        return nota(K('f(x)=' + o.tex + ',\\quad x_0=' + k(x0) + ',\\quad h=' + k(h, 3))) +
          grafica({ x0: x1, x1: x2, y0: y[0], y1: y[1], segs: [
            { f: o.f, a: x1, b: x2 },
            { f: function (x) { return y0 + ms * (x - x0); }, color: COL.naranja, w: 2.2 },
            { f: function (x) { return y0 + mt * (x - x0); }, color: COL.verde, w: 2, dash: '7 5' }],
          pts: [{ x: x0, y: y0, color: COL.verde }, { x: x0 + h, y: o.f(x0 + h), color: COL.naranja }],
          pie: t('Naranja: secante. Verde discontinuo: tangente.', 'Taronja: secant. Verd discontinu: tangent.', 'Orange: secant. Dashed green: tangent.') }) +
          tabla([K('h'), K('\\operatorname{' + TVM + '}[x_0,\\,x_0+h]')], filas) +
          resultado(K('f\'(' + k(x0) + ')=' + k(mt, 4)), t('los valores de la tabla se acercan a este número', 'els valors de la taula s’acosten a aquest nombre', 'the values in the table approach this number'));
      });
  };

  R.definicion = function (node) {
    shell(node, t('La derivada con la definición, paso a paso', 'La derivada amb la definició, pas a pas', 'The derivative from first principles, step by step'),
      t('Elige la función y el punto. Para polinomios, escribe los coeficientes de mayor a menor grado.',
        'Tria la funció i el punt. Per a polinomis, escriu els coeficients de major a menor grau.',
        'Choose the function and the point. For polynomials, type the coefficients from highest to lowest degree.'),
      [
        { id: 'tipo', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'inv', options: [
          { value: 'pol', label: t('Polinomio (coeficientes)', 'Polinomi (coeficients)', 'Polynomial (coefficients)') },
          { value: 'inv', label: '1/(3x² − 2)' }, { value: 'raiz', label: '√x' }] },
        { id: 'P', label: t('Coeficientes', 'Coeficients', 'Coefficients'), value: '8 0 0 0' },
        { id: 'c', label: '$x_0$', value: '1' },
        { type: 'presets', list: [
          { label: '1/(3x² − 2), x₀ = 1', apply: preset({ tipo: 'inv', c: '1' }) },
          { label: '8x³, x₀ = 2', apply: preset({ tipo: 'pol', P: '8 0 0 0', c: '2' }) },
          { label: '7x + 1, x₀ = 2', apply: preset({ tipo: 'pol', P: '7 1', c: '2' }) },
          { label: '√x, x₀ = 2', apply: preset({ tipo: 'raiz', c: '2' }) },
          { label: '√x, x₀ = 0', apply: preset({ tipo: 'raiz', c: '0' }) }] }
      ],
      function (v, ctl) {
        ver(ctl, 'P', v.tipo === 'pol');
        var c = fr(v.c, 'x0'), L = [], d;
        var dd = '\\displaystyle f\'(x_0)=\\lim_{h\\to0}\\dfrac{f(x_0+h)-f(x_0)}{h}';
        if (v.tipo === 'pol') {
          var P = poli(v.P, 'f'), Dp = P, fact = 1, dif = [], q = [], i;
          if (grado(P) > 4) throw Error(t('Usa un polinomio de grado 4 como máximo.', 'Fes servir un polinomi de grau 4 com a màxim.', 'Use a polynomial of degree 4 at most.'));
          var coef = [];
          for (i = 1; i <= grado(P); i++) { Dp = deriv(Dp); fact *= i; coef[i] = mul(ev(Dp, c), F(1, fact)); }
          for (i = grado(P); i >= 1; i--) { dif.push(coef[i]); q.push(coef[i]); }
          dif.push(CERO);
          var pd = grado(P) ? trim(dif) : [CERO], pq = grado(P) ? trim(q) : [CERO];
          d = grado(P) ? coef[1] : CERO;
          L.push(K('f(x)=' + pt(P) + ',\\quad f(x_0)=f(' + ft(c) + ')=' + ft(ev(P, c))));
          L.push(t('Restamos: ', 'Restem: ', 'Subtract: ') + K('f(' + ft(c) + '+h)-f(' + ft(c) + ')=' + pt(pd, 'h')));
          L.push(t('Dividimos entre $h$ (vale porque $h\\neq0$): ', 'Dividim per $h$ (val perquè $h\\neq0$): ', 'Divide by $h$ (allowed because $h\\neq0$): ') + K(pt(pq, 'h')));
          L.push(t('Ahora $h\\to0$: ', 'Ara $h\\to0$: ', 'Now let $h\\to0$: ') + K('f\'(' + ft(c) + ')=' + ft(d)));
        } else if (v.tipo === 'inv') {
          var D0 = sub(mul(F(3), mul(c, c)), F(2));
          if (esCero(D0)) throw Error(t('La función no existe en ese punto.', 'La funció no existeix en aquest punt.', 'The function does not exist at that point.'));
          var Dh = [F(3), mul(F(6), c), D0], num = pneg([F(3), mul(F(6), c), CERO]), num2 = pneg([F(3), mul(F(6), c)]);
          d = div(mul(F(-6), c), mul(D0, D0));
          var ft0 = ft(D0);
          var con0 = function (x) { return D0.n === D0.d ? x : ft0 + '\\left(' + x + '\\right)'; };
          L.push(K('f(x_0)=' + ft(div(UNO, D0))) + ', ' + K('f(x_0+h)=\\dfrac{1}{' + pt(Dh, 'h') + '}'));
          L.push(t('Restamos con denominador común: ', 'Restem amb denominador comú: ', 'Subtract using a common denominator: ') + K('f(x_0+h)-f(x_0)=\\dfrac{' + pt(num, 'h') + '}{' + con0(pt(Dh, 'h')) + '}'));
          L.push(t('Dividimos entre $h$ y simplificamos: ', 'Dividim per $h$ i simplifiquem: ', 'Divide by $h$ and simplify: ') + K('\\dfrac{' + pt(num2, 'h') + '}{' + con0(pt(Dh, 'h')) + '}'));
          L.push(t('Ahora $h\\to0$: ', 'Ara $h\\to0$: ', 'Now let $h\\to0$: ') + K('f\'(' + ft(c) + ')=' + ft(d)));
        } else {
          if (val(c) < 0) throw Error(t('√x solo existe si x ≥ 0.', '√x només existeix si x ≥ 0.', '√x only exists if x ≥ 0.'));
          if (esCero(c)) {
            return KD(dd) + pasos([
              K('\\dfrac{f(0+h)-f(0)}{h}=\\dfrac{\\sqrt h}{h}=\\dfrac{1}{\\sqrt h}') + t(' (solo se puede $h>0$)', ' (només es pot $h>0$)', ' (only $h>0$ is possible)'),
              K('\\displaystyle\\lim_{h\\to0^+}\\dfrac{1}{\\sqrt h}=+\\infty')
            ]) + mal(t('El límite no es finito: <b>√x no es derivable en 0</b>. La gráfica tiene allí tangente vertical.',
              'El límit no és finit: <b>√x no és derivable en 0</b>. La gràfica hi té tangent vertical.',
              'The limit is not finite: <b>√x is not differentiable at 0</b>. The graph has a vertical tangent there.'));
          }
          var s = raizExacta(c), sc = s ? ft(s) : '\\sqrt{' + ft(c) + '}';
          L.push(K('\\dfrac{f(x_0+h)-f(x_0)}{h}=\\dfrac{\\sqrt{' + ft(c) + '+h}-' + sc + '}{h}'));
          L.push(t('Multiplicamos arriba y abajo por el conjugado: ', 'Multipliquem a dalt i a baix pel conjugat: ', 'Multiply top and bottom by the conjugate: ') + K('\\dfrac{h}{h\\left(\\sqrt{' + ft(c) + '+h}+' + sc + '\\right)}'));
          L.push(t('Simplificamos $h$: ', 'Simplifiquem $h$: ', 'Cancel $h$: ') + K('\\dfrac{1}{\\sqrt{' + ft(c) + '+h}+' + sc + '}'));
          var res = s ? ft(div(UNO, mul(F(2), s))) : '\\dfrac{1}{2\\sqrt{' + ft(c) + '}}';
          L.push(t('Ahora $h\\to0$: ', 'Ara $h\\to0$: ', 'Now let $h\\to0$: ') + K('f\'(' + ft(c) + ')=' + res));
          return KD(dd) + pasos(L) + resultado(K('f\'(' + ft(c) + ')=' + res), t('derivada en el punto', 'derivada en el punt', 'derivative at the point'));
        }
        return KD(dd) + pasos(L) + resultado(K('f\'(' + ft(c) + ')=' + ft(d)), t('derivada en el punto', 'derivada en el punt', 'derivative at the point')) +
          nota(sg(d) > 0 ? t('Positiva: en ese punto la función <b>sube</b>.', 'Positiva: en aquest punt la funció <b>puja</b>.', 'Positive: the function is <b>rising</b> there.')
            : sg(d) < 0 ? t('Negativa: en ese punto la función <b>baja</b>.', 'Negativa: en aquest punt la funció <b>baixa</b>.', 'Negative: the function is <b>falling</b> there.')
              : t('Vale 0: la tangente es horizontal.', 'Val 0: la tangent és horitzontal.', 'It is 0: the tangent is horizontal.'));
      });
  };

  /* ==================================================================
     APARTADO 6.2 · Recta tangente y recta normal
     ================================================================== */
  function recta(m, n) {  /* y = m x + n, con fracciones */
    var p = trim([m, n]);
    return 'y=' + pt(p);
  }
  function rectaNum(m, n) {
    var a = Math.abs(m) < 1e-9 ? '' : (Math.abs(m - 1) < 1e-9 ? 'x' : Math.abs(m + 1) < 1e-9 ? '-x' : k(m, 3) + 'x');
    var b = Math.abs(n) < 1e-9 ? '' : (a && n > 0 ? '+' : '') + k(n, 3);
    return 'y\\approx ' + (a + b || '0');
  }
  R.tangente = function (node) {
    var cs = campos(['pol', 'rac', 'pexp', 'ln', 'raiz'], 'pol', '1 -2 -3', '1 0');
    cs.push({ id: 'c', label: '$x_0$', value: '4' });
    cs.push({ type: 'presets', list: [
      { label: 'x² − 2x − 3, x₀ = 2', apply: preset({ tipo: 'pol', P: '1 -2 -3', c: '2' }) },
      { label: '6x² + 1, x₀ = 1', apply: preset({ tipo: 'pol', P: '6 0 1', c: '1' }) },
      { label: 'x·e^(x+2), x₀ = −2', apply: preset({ tipo: 'pexp', P: '1 0', Q: '1 2', c: '-2' }) },
      { label: 'ln(3x + 1), x₀ = 0', apply: preset({ tipo: 'ln', P: '3 1', c: '0' }) },
      { label: '(x − 2)/(x + 1), x₀ = 2', apply: preset({ tipo: 'rac', P: '1 -2', Q: '1 1', c: '2' }) }] });
    shell(node, t('Recta tangente y recta normal', 'Recta tangent i recta normal', 'Tangent and normal lines'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), c = fr(v.c, 'x0'), x0 = val(c);
      if (!fam.dom(x0) || (v.tipo === 'raiz' && !(evn(fam.P, x0) > 0))) {
        throw Error(t('En ese punto no existe la función o no es derivable. Cambia x₀ o los coeficientes, o pulsa uno de los ejemplos.', 'En aquest punt la funció no existeix o no és derivable. Canvia x₀ o els coeficients, o prem un dels exemples.', 'The function does not exist or is not differentiable at that point. Change x₀ or the coefficients, or press one of the examples.'));
      }
      var ce = { v: x0, ex: c }, y = vt(fam, ce), m = vt(fam, ce, 'd');
      var ey = fam.ex(c), em = fam.exd(c), tg, nm, n = y.v - m.v * x0;
      if (ey && em) tg = recta(em, sub(ey, mul(em, c))); else tg = rectaNum(m.v, n);
      if (Math.abs(m.v) < 1e-12) nm = 'x=' + ft(c);
      else if (ey && em) { var mm = neg(div(UNO, em)); nm = recta(mm, sub(ey, mul(mm, c))); }
      else nm = rectaNum(-1 / m.v, y.v + x0 / m.v);
      var L = [
        K('f(x)=' + fam.tex) + ', ' + K('f(' + ft(c) + ')' + y.igual + y.tex),
        K('f\'(x)=' + fam.d1) + ', ' + K('f\'(' + ft(c) + ')' + m.igual + m.tex),
        t('Tangente: ', 'Tangent: ', 'Tangent: ') + K('y-f(x_0)=f\'(x_0)\\,(x-x_0)') + ' → ' + K(tg),
        t('Normal: perpendicular, con pendiente ', 'Normal: perpendicular, amb pendent ', 'Normal: perpendicular, with slope ') + K('-\\dfrac{1}{f\'(x_0)}') + ' → ' + K(nm)
      ];
      var ft_ = function (x) { return y.v + m.v * (x - x0); };
      var x1 = x0 - 4, x2 = x0 + 4, alto = muestras([fam.f], x0 - 2.5, x0 + 2.5, Math.abs(y.v) + 12);
      var lo = Math.min(alto[0], y.v - 3), hi = Math.max(alto[1], y.v + 3);
      /* misma escala en los dos ejes para que la normal se vea perpendicular */
      var W = ancho(), H = Math.max(230, Math.min(360, Math.round(W * 0.6)));
      var medio = (hi - lo) / 2, yc = y.v, unidad = 2 * medio / (H - 20), dx = unidad * (W - 16) / 2;
      x1 = x0 - dx; x2 = x0 + dx;
      var segs = trozosDom(fam, x1, x2);
      segs.push({ f: ft_, color: COL.naranja, w: 2.3 });
      var vl = [];
      if (Math.abs(m.v) >= 1e-12) segs.push({ f: function (x) { return y.v - (x - x0) / m.v; }, color: COL.verde, w: 2, dash: '7 5' });
      else vl.push({ x: x0, color: COL.verde });
      return pasos(L) + kvs([[t('Tangente', 'Tangent', 'Tangent'), K(tg)], [t('Normal', 'Normal', 'Normal'), K(nm)]]) +
        grafica({ H: H, x0: x1, x1: x2, y0: yc - medio, y1: yc + medio, segs: segs, vlines: vl, pts: [{ x: x0, y: y.v, color: COL.naranja }],
          pie: t('Naranja: tangente. Verde discontinuo: normal.', 'Taronja: tangent. Verd discontinu: normal.', 'Orange: tangent. Dashed green: normal.') });
    });
  };

  R.paralela = function (node) {
    shell(node, t('¿Dónde es paralela la tangente a una recta?', 'On la tangent és paral·lela a una recta?', 'Where is the tangent parallel to a line?'),
      t('Escribe $f(x)$ (polinomio de grado 2 o 3) y la pendiente $m$ de la recta. Pendiente 0 significa tangente horizontal.',
        'Escriu $f(x)$ (polinomi de grau 2 o 3) i el pendent $m$ de la recta. Pendent 0 vol dir tangent horitzontal.',
        'Type $f(x)$ (a polynomial of degree 2 or 3) and the slope $m$ of the line. Slope 0 means a horizontal tangent.'),
      [
        { id: 'P', label: t('Coeficientes de $f(x)$', 'Coeficients de $f(x)$', 'Coefficients of $f(x)$'), value: '1 0 -1 4' },
        { id: 'm', label: '$m$', value: '2' },
        { type: 'presets', list: [
          { label: t('Paralela a y = 2x − 123', 'Paral·lela a y = 2x − 123', 'Parallel to y = 2x − 123'), apply: preset({ P: '1 0 -1 4', m: '2' }) },
          { label: t('Vértice de x² − 2x − 3', 'Vèrtex de x² − 2x − 3', 'Vertex of x² − 2x − 3'), apply: preset({ P: '1 -2 -3', m: '0' }) },
          { label: t('Sin solución', 'Sense solució', 'No solution'), apply: preset({ P: '1 0 1 0', m: '0' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'f'), m = fr(v.m, 'm');
        if (grado(P) < 2 || grado(P) > 3) throw Error(t('Usa un polinomio de grado 2 o 3.', 'Fes servir un polinomi de grau 2 o 3.', 'Use a polynomial of degree 2 or 3.'));
        var d = deriv(P), eq = psub(d, [m]), rs = ceros(eq);
        var L = [K('f\'(x)=' + pt(d)), t('Resolvemos ', 'Resolem ', 'Solve ') + K('f\'(x)=' + ft(m)) + ': ' + K(pt(eq) + '=0')];
        var pts = [], segs = [], filas = [];
        rs.forEach(function (c) {
          var y, n, txt;
          if (c.ex) { var ye = ev(P, c.ex); y = val(ye); n = y - val(m) * c.v; txt = recta(m, sub(ye, mul(m, c.ex))); filas.push([K(c.tex), K(ft(ye)), K(txt)]); }
          else { y = evn(P, c.v); n = y - val(m) * c.v; filas.push([K((c.aprox ? '\\approx ' : '') + c.tex), K('\\approx ' + k(y, 3)), K(rectaNum(val(m), n))]); }
          pts.push({ x: c.v, y: y, color: COL.naranja });
          segs.push({ f: function (x) { return val(m) * x + n; }, color: COL.naranja, w: 2 });
        });
        var X = rangoX(rs.map(function (c) { return c.v; }), 2);
        var f = function (x) { return evn(P, x); };
        var Y = muestras([f], rs.length ? rs[0].v - 1.5 : -3, rs.length ? rs[rs.length - 1].v + 1.5 : 3, 60);
        segs.unshift({ f: f });
        var h = pasos(L);
        if (!rs.length) h += mal(t('La ecuación no tiene solución real: ninguna tangente tiene esa pendiente.', 'L’equació no té solució real: cap tangent té aquest pendent.', 'The equation has no real solution: no tangent has that slope.'));
        else h += tabla(['x', 'f(x)', t('Recta tangente', 'Recta tangent', 'Tangent line')], filas);
        return h + grafica({ x0: X[0], x1: X[1], y0: Y[0], y1: Y[1], segs: segs, pts: pts });
      });
  };

  /* ==================================================================
     APARTADO 6.3 · Derivadas laterales y derivabilidad
     ================================================================== */
  function veredicto(cont, di, dd) {
    if (!cont) return mal(t('No es continua: <b>por tanto, tampoco es derivable</b>.', 'No és contínua: <b>per tant, tampoc no és derivable</b>.', 'It is not continuous: <b>therefore it is not differentiable</b>.'));
    if (Math.abs(di - dd) < 1e-9) return bien(t('Las laterales coinciden: <b>es derivable</b> en el punto.', 'Les laterals coincideixen: <b>és derivable</b> en el punt.', 'The one-sided derivatives agree: <b>it is differentiable</b> at the point.'));
    return mal(t('Las laterales son distintas: <b>continua pero no derivable</b> (punto anguloso).', 'Les laterals són diferents: <b>contínua però no derivable</b> (punt angulós).', 'The one-sided derivatives differ: <b>continuous but not differentiable</b> (a corner).'));
  }
  R.laterales = function (node) {
    shell(node, t('¿Es derivable en el punto de unión?', 'És derivable en el punt d’unió?', 'Is it differentiable at the join?'),
      t('Escribe cada trozo (coeficientes de mayor a menor grado) y el punto $c$ donde cambia la fórmula. El punto $c$ pertenece al trozo de la derecha.',
        'Escriu cada tros (coeficients de major a menor grau) i el punt $c$ on canvia la fórmula. El punt $c$ pertany al tros de la dreta.',
        'Type each piece (highest degree first) and the point $c$ where the formula changes. The point $c$ belongs to the right-hand piece.'),
      [
        { id: 'P', label: t('Trozo izquierdo ($x<c$)', 'Tros esquerre ($x<c$)', 'Left piece ($x<c$)'), value: '1 0 4' },
        { id: 'Q', label: t('Trozo derecho ($x\\ge c$)', 'Tros dret ($x\\ge c$)', 'Right piece ($x\\ge c$)'), value: '4 0' },
        { id: 'c', label: '$c$', value: '2' },
        { type: 'presets', list: [
          { label: t('Empalme suave', 'Enllaç suau', 'Smooth joint'), apply: preset({ P: '1 0 4', Q: '4 0', c: '2' }) },
          { label: t('El pico de |x|', 'La punxa de |x|', 'The corner of |x|'), apply: preset({ P: '-1 0', Q: '1 0', c: '0' }) },
          { label: t('Con salto', 'Amb salt', 'With a jump'), apply: preset({ P: '-1 0', Q: '1 0', c: '1' }) },
          { label: t('Parábola y recta', 'Paràbola i recta', 'Parabola and line'), apply: preset({ P: '1 0 0', Q: '2 -1', c: '1' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), Q = poli(v.Q, 'Q'), c = fr(v.c, 'c'), x = val(c);
        var li = ev(P, c), ld = ev(Q, c), cont = val(li) === val(ld);
        var dP = deriv(P), dQ = deriv(Q), di = ev(dP, c), dd = ev(dQ, c);
        var L = [
          t('Continuidad: ', 'Continuïtat: ', 'Continuity: ') + K('f(' + ft(c) + '^-)=' + ft(li) + ',\\quad f(' + ft(c) + '^+)=f(' + ft(c) + ')=' + ft(ld))
        ];
        if (cont) {
          L.push(t('Derivamos cada trozo: ', 'Derivem cada tros: ', 'Differentiate each piece: ') + K('f\'(x)=' + pt(dP) + '\\ (x<' + ft(c) + '),\\quad f\'(x)=' + pt(dQ) + '\\ (x>' + ft(c) + ')'));
          L.push(K('f\'(' + ft(c) + '^-)=' + ft(di) + ',\\qquad f\'(' + ft(c) + '^+)=' + ft(dd)));
        } else L.push(t('Hay un salto: no hace falta calcular las derivadas.', 'Hi ha un salt: no cal calcular les derivades.', 'There is a jump: no need to compute derivatives.'));
        var fi = function (z) { return evn(P, z); }, fd = function (z) { return evn(Q, z); };
        var x0 = x - 3, x1 = x + 3, y = muestras([function (z) { return z < x ? fi(z) : fd(z); }], x0, x1, Math.abs(val(ld)) + 15);
        var segs = [{ f: fi, a: x0, b: x, color: COL.azul }, { f: fd, a: x, b: x1, color: COL.naranja }];
        var pts = cont ? [{ x: x, y: val(ld), color: COL.texto }] : [{ x: x, y: val(li), open: true }, { x: x, y: val(ld), color: COL.naranja }];
        return pasos(L) + veredicto(cont, val(di), val(dd)) +
          grafica({ x0: x0, x1: x1, y0: y[0], y1: y[1], segs: segs, pts: pts,
            pie: t('Azul: trozo izquierdo. Naranja: trozo derecho.', 'Blau: tros esquerre. Taronja: tros dret.', 'Blue: left piece. Orange: right piece.') });
      });
  };

  R.valorAbs = function (node) {
    shell(node, t('Valor absoluto en 4 pasos', 'Valor absolut en 4 passos', 'Absolute value in 4 steps'),
      t('La función es $f(x)=\\alpha\\,|P(x)|+Q(x)$. Escribe los coeficientes de mayor a menor grado.',
        'La funció és $f(x)=\\alpha\\,|P(x)|+Q(x)$. Escriu els coeficients de major a menor grau.',
        'The function is $f(x)=\\alpha\\,|P(x)|+Q(x)$. Type the coefficients from highest to lowest degree.'),
      [
        { id: 'P', label: t('Dentro del valor absoluto, $P(x)$', 'Dins del valor absolut, $P(x)$', 'Inside the absolute value, $P(x)$'), value: '1 -1' },
        { id: 'al', label: '$\\alpha$', value: '1' },
        { id: 'Q', label: t('Fuera, $Q(x)$', 'Fora, $Q(x)$', 'Outside, $Q(x)$'), value: '0' },
        { type: 'presets', list: [
          { label: '|x|', apply: preset({ P: '1 0', al: '1', Q: '0' }) },
          { label: '|x − 1|', apply: preset({ P: '1 -1', al: '1', Q: '0' }) },
          { label: '|x − 3| − 1', apply: preset({ P: '1 -3', al: '1', Q: '-1' }) },
          { label: '4 − |2x − 6|', apply: preset({ P: '2 -6', al: '-1', Q: '4' }) },
          { label: 'x − |9 − x²|', apply: preset({ P: '-1 0 9', al: '-1', Q: '1 0' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), Q = poli(v.Q, 'Q'), al = fr(v.al, 'α');
        if (grado(P) > 2 || grado(Q) > 2) throw Error(t('Usa polinomios de grado 2 como máximo.', 'Fes servir polinomis de grau 2 com a màxim.', 'Use polynomials of degree 2 at most.'));
        if (nulo(P)) throw Error(t('Lo de dentro no puede ser siempre 0.', 'El de dins no pot ser sempre 0.', 'The inside cannot be identically 0.'));
        var rs = ceros(P), pos = padd(escala(P, al), Q), neg_ = padd(escala(P, neg(al)), Q);
        var tr = tramos(rs, function (x) { return Math.sign(evn(P, x)); });
        var expr = tr.map(function (x) { return x.s >= 0 ? pos : neg_; });
        var filas = tr.map(function (x, i) {
          var dom = !rs.length ? 'x\\in\\mathbb R' : !x.a ? 'x<' + x.b.tex : !x.b ? 'x\\ge ' + x.a.tex : x.a.tex + '\\le x<' + x.b.tex;
          return pt(expr[i]) + ' & \\text{' + t('si', 'si', 'if') + ' }' + dom;
        });
        var L = [
          rs.length ? t('Paso 1. Lo de dentro se anula en ', 'Pas 1. El de dins s’anul·la a ', 'Step 1. The inside is zero at ') + K(rs.map(xIgual).join(',\\ ')) + '.'
            : t('Paso 1. Lo de dentro nunca se anula.', 'Pas 1. El de dins no s’anul·la mai.', 'Step 1. The inside is never zero.'),
          t('Paso 2. Según el signo, a trozos: ', 'Pas 2. Segons el signe, a trossos: ', 'Step 2. By sign, piecewise: ') +
            KD('f(x)=' + (filas.length > 1 ? '\\begin{cases}' + filas.join('\\\\') + '\\end{cases}' : pt(expr[0]))),
          t('Paso 3. $f$ es continua: suma de funciones continuas y el valor absoluto de una continua.', 'Pas 3. $f$ és contínua: suma de funcions contínues i el valor absolut d’una de contínua.', 'Step 3. $f$ is continuous: sums of continuous functions and the absolute value of a continuous one.')
        ];
        var pts = [], malos = [];
        rs.forEach(function (c, i) {
          var di = evn(deriv(expr[i]), c.v), dd = evn(deriv(expr[i + 1]), c.v);
          var igual = Math.abs(di - dd) < 1e-7;
          if (!igual) malos.push(c);
          var aprox = c.ex ? '=' : '\\approx ';
          L.push(t('Paso 4. En ', 'Pas 4. A ', 'Step 4. At ') + K(xIgual(c)) + ': ' + K('f\'(x^-)' + aprox + k(di, 3) + ',\\quad f\'(x^+)' + aprox + k(dd, 3)) + ' → ' +
            (igual ? t('derivable', 'derivable', 'differentiable') : t('<b>no derivable</b> (punto anguloso)', '<b>no derivable</b> (punt angulós)', '<b>not differentiable</b> (corner)')));
          pts.push({ x: c.v, y: evn(Q, c.v), color: igual ? COL.verde : COL.rojo });
        });
        var f = function (x) { return val(al) * Math.abs(evn(P, x)) + evn(Q, x); };
        var X = rs.length ? [rs[0].v - 3, rs[rs.length - 1].v + 3] : [-5, 5];
        var Y = muestras([f], X[0], X[1], 60);
        var res = malos.length
          ? mal(t('No es derivable en ', 'No és derivable a ', 'Not differentiable at ') + K(malos.map(xIgual).join(',\\ ')) + '.')
          : bien(t('Es derivable en todos los puntos.', 'És derivable en tots els punts.', 'It is differentiable everywhere.'));
        return pasos(L) + res + grafica({ x0: X[0], x1: X[1], y0: Y[0], y1: Y[1], segs: [{ f: f }], pts: pts,
          pie: t('Rojo: puntos angulosos.', 'Vermell: punts angulosos.', 'Red: corners.') });
      });
  };

  R.quizDerivable = function (node) {
    var o = [t('Continua y derivable', 'Contínua i derivable', 'Continuous and differentiable'),
             t('Continua pero no derivable', 'Contínua però no derivable', 'Continuous but not differentiable'),
             t('No continua (y por tanto no derivable)', 'No contínua (i per tant no derivable)', 'Not continuous (so not differentiable)')];
    var en = t(' en ', ' a ', ' at ');
    quiz(node, t('¿Continua, derivable o ninguna?', 'Contínua, derivable o cap?', 'Continuous, differentiable or neither?'),
      t('Decide sin miedo: si fallas, prueba otra vez.', 'Decideix sense por: si falles, torna-hi.', 'Have a go: if you miss, try again.'), o, [
        { q: K('f(x)=\\begin{cases}x & x\\ge1\\\\ -x & x<1\\end{cases}') + en + K('x=1'), ok: 2, por: t('$f(1^-)=-1$ y $f(1^+)=1$: hay un salto.', '$f(1^-)=-1$ i $f(1^+)=1$: hi ha un salt.', '$f(1^-)=-1$ and $f(1^+)=1$: there is a jump.') },
        { q: K('f(x)=\\lvert x\\rvert') + en + K('x=0'), ok: 1, por: t('Las laterales valen $-1$ y $1$.', 'Les laterals valen $-1$ i $1$.', 'The one-sided derivatives are $-1$ and $1$.') },
        { q: K('f(x)=\\begin{cases}4x & x\\ge2\\\\ x^2+4 & x<2\\end{cases}') + en + K('x=2'), ok: 0, por: t('Empalma sin salto y las dos laterales valen 4.', 'Enllaça sense salt i les dues laterals valen 4.', 'No jump, and both one-sided derivatives are 4.') },
        { q: K('f(x)=x\\,\\lvert x\\rvert') + en + K('x=0'), ok: 0, por: t('Es $x^2$ a la derecha y $-x^2$ a la izquierda: las dos laterales valen 0.', 'És $x^2$ a la dreta i $-x^2$ a l’esquerra: les dues laterals valen 0.', 'It is $x^2$ on the right and $-x^2$ on the left: both one-sided derivatives are 0.') },
        { q: K('f(x)=\\sqrt[3]{x}') + en + K('x=0'), ok: 1, por: t('Es continua, pero la tangente es vertical: el límite de la definición es $+\\infty$.', 'És contínua, però la tangent és vertical: el límit de la definició és $+\\infty$.', 'It is continuous but the tangent is vertical: the limit in the definition is $+\\infty$.') },
        { q: K('f(x)=\\lvert x^2-4\\rvert') + en + K('x=2'), ok: 1, por: t('Las laterales valen $-4$ y $4$.', 'Les laterals valen $-4$ i $4$.', 'The one-sided derivatives are $-4$ and $4$.') }
      ]);
  };

  /* ==================================================================
     APARTADO 6.4 · Reglas de derivación
     ================================================================== */
  R.reglas = function (node) {
    shell(node, t('Producto y cociente, paso a paso', 'Producte i quocient, pas a pas', 'Product and quotient, step by step'), AYUDA.replace('<code>1 0 -3 0</code>', '<code>1 0 -3 0</code>'), [
      { id: 'op', label: t('Operación', 'Operació', 'Operation'), type: 'select', value: 'coc', options: [
        { value: 'pro', label: t('Producto u·v', 'Producte u·v', 'Product u·v') }, { value: 'coc', label: t('Cociente u/v', 'Quocient u/v', 'Quotient u/v') }] },
      { id: 'u', label: t('Coeficientes de $u(x)$', 'Coeficients de $u(x)$', 'Coefficients of $u(x)$'), value: '2 3' },
      { id: 'v', label: t('Coeficientes de $v(x)$', 'Coeficients de $v(x)$', 'Coefficients of $v(x)$'), value: '1 0 0' },
      { type: 'presets', list: [
        { label: '(3 + 2x)/x²', apply: preset({ op: 'coc', u: '2 3', v: '1 0 0' }) },
        { label: '(x − 2)/x⁵', apply: preset({ op: 'coc', u: '1 -2', v: '1 0 0 0 0 0' }) },
        { label: '8/(x² − 4)', apply: preset({ op: 'coc', u: '8', v: '1 0 -4' }) },
        { label: '(x² + 1)(3x − 2)', apply: preset({ op: 'pro', u: '1 0 1', v: '3 -2' }) }] }
    ], function (v) {
      var u = poli(v.u, 'u'), w = poli(v.v, 'v'), du = deriv(u), dw = deriv(w);
      var L = [K('u=' + pt(u) + ',\\ u\'=' + pt(du)), K('v=' + pt(w) + ',\\ v\'=' + pt(dw))];
      var res;
      if (v.op === 'pro') {
        var r = padd(pmul(du, w), pmul(u, dw));
        L.push(K('(u\\cdot v)\'=u\'v+uv\''));
        L.push(K('(' + pt(du) + ')(' + pt(w) + ')+(' + pt(u) + ')(' + pt(dw) + ')'));
        res = pt(r);
      } else {
        if (nulo(w)) throw Error(t('El denominador no puede ser 0.', 'El denominador no pot ser 0.', 'The denominator cannot be 0.'));
        var fam = familia('rac', u, w);
        L.push(K('\\left(\\dfrac uv\\right)\'=\\dfrac{u\'v-uv\'}{v^2}'));
        L.push(K('\\dfrac{(' + pt(du) + ')(' + pt(w) + ')-(' + pt(u) + ')(' + pt(dw) + ')}{(' + pt(w) + ')^{2}}'));
        res = fam.d1;
      }
      var error = v.op === 'pro' ? pt(pmul(du, dw)) : nulo(dw) ? '' : '\\dfrac{' + pt(du) + '}{' + pt(dw) + '}';
      return pasos(L) + resultado(K('f\'(x)=' + res), t('derivada simplificada', 'derivada simplificada', 'simplified derivative')) +
        (error && error !== res ? aviso(t('<b>Error típico:</b> hacer ', '<b>Error típic:</b> fer ', '<b>Common mistake:</b> doing ') + K(v.op === 'pro' ? 'u\'\\cdot v\'=' + error : '\\dfrac{u\'}{v\'}=' + error) + t(' no es correcto.', ' no és correcte.', ' is wrong.')) : '');
    });
  };

  R.cadena = function (node) {
    shell(node, t('Regla de la cadena: la capa de fuera y la de dentro', 'Regla de la cadena: la capa de fora i la de dins', 'Chain rule: outer and inner layer'),
      t('Elige la función de fuera y escribe la de dentro, $g(x)$, con sus coeficientes.',
        'Tria la funció de fora i escriu la de dins, $g(x)$, amb els seus coeficients.',
        'Choose the outer function and type the inner one, $g(x)$, with its coefficients.'),
      [
        { id: 'o', label: t('Función de fuera', 'Funció de fora', 'Outer function'), type: 'select', value: 'pot', options: [
          { value: 'pot', label: 'g(x)ⁿ' }, { value: 'raiz', label: '√g(x)' }, { value: 'exp', label: 'e^g(x)' },
          { value: 'aexp', label: 'a^g(x)' }, { value: 'ln', label: 'ln g(x)' }, { value: 'loga', label: 'logₐ g(x)' }] },
        { id: 'n', label: '$n$', value: '5' },
        { id: 'a', label: '$a$', value: '7' },
        { id: 'g', label: t('Coeficientes de $g(x)$', 'Coeficients de $g(x)$', 'Coefficients of $g(x)$'), value: '3 0 -2' },
        { type: 'presets', list: [
          { label: '(3x² − 2)⁵', apply: preset({ o: 'pot', n: '5', g: '3 0 -2' }) },
          { label: '7^(3x² − 4)', apply: preset({ o: 'aexp', a: '7', g: '3 0 -4' }) },
          { label: 'ln(5x³)', apply: preset({ o: 'ln', g: '5 0 0 0' }) },
          { label: 'log₃ x²', apply: preset({ o: 'loga', a: '3', g: '1 0 0' }) },
          { label: 'e^(x² − 7)', apply: preset({ o: 'exp', g: '1 0 -7' }) },
          { label: '√(x² + 1)', apply: preset({ o: 'raiz', g: '1 0 1' }) }] }
      ],
      function (v, ctl) {
        ver(ctl, 'n', v.o === 'pot'); ver(ctl, 'a', v.o === 'aexp' || v.o === 'loga');
        var g = poli(v.g, 'g'), dg = deriv(g), G = pt(g), PG = '\\left(' + G + '\\right)';
        var fuera, dfuera, tex, res, a;
        if (v.o === 'aexp' || v.o === 'loga') {
          a = num(v.a, 'a');
          if (!(a > 0) || a === 1) throw Error(t('La base debe ser positiva y distinta de 1.', 'La base ha de ser positiva i diferent d’1.', 'The base must be positive and not 1.'));
          a = k(a, 4);
        }
        if (v.o === 'pot') {
          var n = entero(v.n, -12, 12, 'n');
          if (n === 0 || n === 1) throw Error(t('Elige un exponente distinto de 0 y de 1.', 'Tria un exponent diferent de 0 i d’1.', 'Choose an exponent other than 0 and 1.'));
          tex = PG + '^{' + n + '}'; fuera = '\\square^{' + n + '}'; dfuera = n + '\\,\\square^{' + (n - 1) + '}';
          var c = escala(dg, F(n));
          if (n - 1 < 0) res = '\\dfrac{' + pt(c) + '}{' + PG + '^{' + (1 - n) + '}}';
          else res = (c.length === 1 ? ft(c[0]) : par_(c)) + '\\,' + PG + (n - 1 > 1 ? '^{' + (n - 1) + '}' : '');
        } else if (v.o === 'raiz') {
          var fam = familia('raiz', g, null);
          tex = fam.tex; fuera = '\\sqrt{\\square}'; dfuera = '\\dfrac{1}{2\\sqrt{\\square}}'; res = fam.d1;
        } else if (v.o === 'exp') {
          tex = 'e^{' + G + '}'; fuera = 'e^{\\square}'; dfuera = 'e^{\\square}';
          res = (dg.length === 1 ? (dg[0].n === dg[0].d ? '' : ft(dg[0])) : par_(dg)) + '\\,e^{' + G + '}';
        } else if (v.o === 'aexp') {
          tex = a + '^{' + G + '}'; fuera = a + '^{\\square}'; dfuera = a + '^{\\square}\\ln ' + a;
          res = par_(dg) + '\\cdot ' + a + '^{' + G + '}\\cdot\\ln ' + a;
        } else if (v.o === 'ln') {
          tex = '\\ln' + PG; fuera = '\\ln\\square'; dfuera = '\\dfrac{1}{\\square}';
          res = esMonomio(g) && grado(g) > 0 ? '\\dfrac{' + grado(g) + '}{x}' : '\\dfrac{' + pt(dg) + '}{' + G + '}';
        } else {
          tex = '\\log_{' + a + '}' + PG; fuera = '\\log_{' + a + '}\\square'; dfuera = '\\dfrac{1}{\\square\\,\\ln ' + a + '}';
          res = esMonomio(g) && grado(g) > 0 ? '\\dfrac{' + grado(g) + '}{x\\ln ' + a + '}' : '\\dfrac{' + pt(dg) + '}{' + par_(g) + '\\ln ' + a + '}';
        }
        if (nulo(dg)) res = '0';
        var L = [
          K('f(x)=' + tex),
          t('Capa de fuera: ', 'Capa de fora: ', 'Outer layer: ') + K(fuera) + t(', y lo de dentro: ', ', i la de dins: ', ', and inside: ') + K('g(x)=' + G),
          t('Derivada de fuera (dejando dentro lo que hay): ', 'Derivada de fora (deixant a dins el que hi ha): ', 'Derivative of the outer layer (keeping the inside): ') + K(dfuera),
          t('Por la derivada de dentro: ', 'Per la derivada de dins: ', 'Times the derivative of the inside: ') + K('g\'(x)=' + pt(dg))
        ];
        var extra = (v.o === 'ln' || v.o === 'loga') && esMonomio(g) && grado(g) > 1
          ? nota(t('Truco: con las propiedades de los logaritmos sale al momento, porque ', 'Truc: amb les propietats dels logaritmes surt al moment, perquè ', 'Shortcut: the log rules give it at once, since ') + K('\\ln(c\\,x^{n})=\\ln c+n\\ln x\\quad (c>0,\\ x>0)') + '.') : '';
        return pasos(L) + resultado(K('f\'(x)=' + res), t('regla de la cadena', 'regla de la cadena', 'chain rule')) + extra;
      });
  };

  R.quizReglas = function (node) {
    quiz(node, t('¿Cuál es la derivada correcta?', 'Quina és la derivada correcta?', 'Which derivative is correct?'),
      t('Cada opción equivocada es un error muy frecuente. Busca la buena.', 'Cada opció equivocada és un error molt freqüent. Busca la bona.', 'Each wrong option is a very common mistake. Find the right one.'), null, [
        { q: K('f(x)=x^2e^x'), ops: ['$2x\\,e^x$', '$x(x+2)\\,e^x$', '$x^2e^{x-1}$'], ok: 1, por: t('Regla del producto y factor común.', 'Regla del producte i factor comú.', 'Product rule and common factor.') },
        { q: K('f(x)=\\dfrac1x'), ops: ['$\\ln x$', '$\\dfrac{1}{x^2}$', '$-\\dfrac{1}{x^2}$'], ok: 2, por: t('$x^{-1}$ deriva a $-x^{-2}$.', '$x^{-1}$ es deriva com $-x^{-2}$.', '$x^{-1}$ differentiates to $-x^{-2}$.') },
        { q: K('f(x)=\\ln 3x'), ops: ['$\\dfrac1x$', '$\\dfrac{1}{3x}$', '$\\dfrac3x$'], ok: 0, por: t('$\\dfrac{g\'}{g}=\\dfrac{3}{3x}=\\dfrac1x$.', '$\\dfrac{g\'}{g}=\\dfrac{3}{3x}=\\dfrac1x$.', '$\\dfrac{g\'}{g}=\\dfrac{3}{3x}=\\dfrac1x$.') },
        { q: K('f(x)=e^{4x}'), ops: ['$e^{4x}$', '$4e^{4x}$', '$4x\\,e^{4x-1}$'], ok: 1, por: t('Exponencial por la derivada del exponente.', 'Exponencial per la derivada de l’exponent.', 'Exponential times the derivative of the exponent.') },
        { q: K('f(x)=\\sqrt{x^2+1}'), ops: ['$\\dfrac{1}{2\\sqrt{x^2+1}}$', '$\\dfrac{x}{\\sqrt{x^2+1}}$', '$\\sqrt{2x}$'], ok: 1, por: t('No olvides multiplicar por $g\'=2x$.', 'No oblidis multiplicar per $g\'=2x$.', 'Do not forget to multiply by $g\'=2x$.') },
        { q: K('f(x)=\\dfrac{3+2x}{x^2}'), ops: ['$\\dfrac{2}{2x}$', '$\\dfrac{2x+6}{x^3}$', '$-\\dfrac{2(x+3)}{x^3}$'], ok: 2, por: t('El orden en el numerador del cociente importa: $u\'v-uv\'$.', 'L’ordre al numerador del quocient importa: $u\'v-uv\'$.', 'Order matters in the quotient numerator: $u\'v-uv\'$.') }
      ]);
  };

  /* ==================================================================
     APARTADO 6.5 · Tabla de derivadas
     ================================================================== */
  R.tablaGraf = function (node) {
    var E = Math.E;
    var L = {
      pot: { tex: 'x^{3}', d: '3x^{2}', f: function (x) { return x * x * x; }, g: function (x) { return 3 * x * x; }, X: [-2.5, 2.5] },
      inv: { tex: '\\dfrac1x=x^{-1}', d: '-\\dfrac{1}{x^{2}}', f: function (x) { return 1 / x; }, g: function (x) { return -1 / (x * x); }, X: [-4, 4], corte: 0 },
      raiz: { tex: '\\sqrt x', d: '\\dfrac{1}{2\\sqrt x}', f: function (x) { return x >= 0 ? Math.sqrt(x) : NaN; }, g: function (x) { return x > 0 ? 0.5 / Math.sqrt(x) : NaN; }, X: [-1, 7] },
      exp: { tex: 'e^{x}', d: 'e^{x}', f: Math.exp, g: Math.exp, X: [-3, 2.5] },
      a2: { tex: '2^{x}', d: '2^{x}\\ln 2', f: function (x) { return Math.pow(2, x); }, g: function (x) { return Math.pow(2, x) * Math.LN2; }, X: [-3, 3] },
      ln: { tex: '\\ln x', d: '\\dfrac1x', f: function (x) { return x > 0 ? Math.log(x) : NaN; }, g: function (x) { return x > 0 ? 1 / x : NaN; }, X: [-1, 7] },
      log2: { tex: '\\log_2 x', d: '\\dfrac{1}{x\\ln 2}', f: function (x) { return x > 0 ? Math.log(x) / Math.LN2 : NaN; }, g: function (x) { return x > 0 ? 1 / (x * Math.LN2) : NaN; }, X: [-1, 7] },
      sen: { tex: '\\operatorname{sen}x', d: '\\cos x', f: Math.sin, g: Math.cos, X: [-6.3, 6.3] }
    };
    if (LANG === 'en') L.sen.tex = '\\sin x';
    shell(node, t('Función y derivada, juntas', 'Funció i derivada, juntes', 'Function and derivative together'),
      t('Elige una función y mueve el punto: la altura de la curva naranja es la pendiente de la azul.',
        'Tria una funció i mou el punt: l’altura de la corba taronja és el pendent de la blava.',
        'Choose a function and move the point: the height of the orange curve is the slope of the blue one.'),
      [
        { id: 'fn', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'pot', options: [
          { value: 'pot', label: 'x³' }, { value: 'inv', label: '1/x' }, { value: 'raiz', label: '√x' }, { value: 'exp', label: 'eˣ' },
          { value: 'a2', label: '2ˣ' }, { value: 'ln', label: 'ln x' }, { value: 'log2', label: 'log₂ x' }, { value: 'sen', label: t('sen x', 'sin x', 'sin x') }] },
        { id: 'p', label: t('Posición del punto (%)', 'Posició del punt (%)', 'Position of the point (%)'), type: 'range', min: 0, max: 100, step: 1, value: 70 }
      ],
      function (v) {
        var o = L[v.fn], x = o.X[0] + (o.X[1] - o.X[0]) * Number(v.p) / 100;
        x = Math.round(x * 100) / 100;
        var y = o.f(x), m = o.g(x);
        var segs = [];
        var cortes = o.corte === undefined ? [o.X[0], o.X[1]] : [o.X[0], o.corte, o.X[1]];
        for (var i = 0; i < cortes.length - 1; i++) {
          segs.push({ f: o.f, a: cortes[i], b: cortes[i + 1] });
          segs.push({ f: o.g, a: cortes[i], b: cortes[i + 1], color: COL.naranja });
        }
        var pts = [], vl = [];
        if (Number.isFinite(y) && Number.isFinite(m)) {
          segs.push({ f: function (z) { return y + m * (z - x); }, a: x - 0.9, b: x + 0.9, color: COL.verde, w: 2.2 });
          pts.push({ x: x, y: y }, { x: x, y: m, color: COL.naranja });
          vl.push({ x: x, color: COL.gris });
        }
        return kvs([[K('f(x)'), K(o.tex)], [K('f\'(x)'), K(o.d)]]) +
          (pts.length ? nota(K('x=' + k(x, 2) + ',\\quad f(x)\\approx ' + k(y, 3) + ',\\quad f\'(x)\\approx ' + k(m, 3)))
            : aviso(t('En ese punto no existe la función o la derivada.', 'En aquest punt no existeix la funció o la derivada.', 'The function or the derivative does not exist there.'))) +
          grafica({ x0: o.X[0], x1: o.X[1], y0: -4, y1: 6, segs: segs, pts: pts, vlines: vl,
            pie: t('Azul: f. Naranja: f′. Verde: tangente en el punto.', 'Blau: f. Taronja: f′. Verd: tangent en el punt.', 'Blue: f. Orange: f′. Green: tangent at the point.') });
      });
  };

  R.quizTabla = function (node) {
    quiz(node, t('Entrena la tabla con los ejemplos', 'Entrena la taula amb els exemples', 'Practice the table with the examples'),
      t('Seis derivadas de la tabla. Elige la correcta en cada caso.', 'Sis derivades de la taula. Tria la correcta en cada cas.', 'Six derivatives from the table. Choose the correct one in each case.'), null, [
        { q: K('f(x)=5x^3-\\sqrt[4]{x}'), ops: ['$15x^2-\\dfrac{1}{4\\sqrt[4]{x^3}}$', '$15x^2-\\dfrac14\\sqrt[4]{x^3}$', '$5x^2-\\dfrac{1}{4\\sqrt[4]{x}}$'], ok: 0, por: t('$\\sqrt[4]{x}=x^{1/4}$ y el exponente baja a $-\\dfrac34$.', '$\\sqrt[4]{x}=x^{1/4}$ i l’exponent baixa a $-\\dfrac34$.', '$\\sqrt[4]{x}=x^{1/4}$ and the exponent drops to $-\\dfrac34$.') },
        { q: K('f(x)=7^{3x^2-4}'), ops: ['$(3x^2-4)\\,7^{3x^2-5}$', '$6x\\cdot 7^{3x^2-4}$', '$6x\\cdot\\ln 7\\cdot 7^{3x^2-4}$'], ok: 2, por: t('$(a^g)\'=a^g\\ln a\\cdot g\'$.', '$(a^g)\'=a^g\\ln a\\cdot g\'$.', '$(a^g)\'=a^g\\ln a\\cdot g\'$.') },
        { q: K('f(x)=\\log_3 x^2'), ops: ['$\\dfrac{2}{x}$', '$\\dfrac{2}{x\\ln 3}$', '$\\dfrac{1}{x^2\\ln 3}$'], ok: 1, por: t('$\\dfrac{g\'}{g\\ln a}=\\dfrac{2x}{x^2\\ln 3}$.', '$\\dfrac{g\'}{g\\ln a}=\\dfrac{2x}{x^2\\ln 3}$.', '$\\dfrac{g\'}{g\\ln a}=\\dfrac{2x}{x^2\\ln 3}$.') },
        { q: K('f(x)=\\ln\\left[(3x^2-x)^{-7}\\right]'), ops: ['$\\dfrac{-7}{3x^2-x}$', '$\\dfrac{-7(6x-1)}{3x^2-x}$', '$-7(3x^2-x)^{-8}$'], ok: 1, por: t('Primero se baja el exponente: $-7\\ln(3x^2-x)$.', 'Primer es baixa l’exponent: $-7\\ln(3x^2-x)$.', 'Bring the exponent down first: $-7\\ln(3x^2-x)$.') },
        { q: K('y=\\dfrac{x^2+1}{e^x}'), ops: ['$\\dfrac{2x}{e^x}$', '$-\\dfrac{(x-1)^2}{e^x}$', '$\\dfrac{(x+1)^2}{e^x}$'], ok: 1, por: t('Regla del cociente y se simplifica $e^x$.', 'Regla del quocient i se simplifica $e^x$.', 'Quotient rule and then cancel $e^x$.') },
        { q: K('y=x^2e^{-x}'), ops: ['$x(2-x)\\,e^{-x}$', '$2x\\,e^{-x}$', '$x(x+2)\\,e^{-x}$'], ok: 0, por: t('La derivada de $e^{-x}$ es $-e^{-x}$.', 'La derivada de $e^{-x}$ és $-e^{-x}$.', 'The derivative of $e^{-x}$ is $-e^{-x}$.') }
      ]);
  };

  /* ------------------------------------------------------------------
     API y arranque
     ------------------------------------------------------------------ */
  window.DER6 = {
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
    ver: ver, quiz: quiz, ancho: ancho, par: par, deriv: deriv, escala: escala,
    colas: colas, esMonomio: esMonomio, nTerm: nTerm, par_: par_, raizEntera: raizEntera, raizExacta: raizExacta,
    ceros: ceros, xIgual: xIgual, unicos: unicos, tramos: tramos, intervalo: intervalo, tablaSignos: tablaSignos,
    familia: familia, campos: campos, lee: lee, vt: vt, trozosDom: trozosDom, rangoY: rangoY,
    rangoX: rangoX, muestras: muestras, recta: recta, rectaNum: rectaNum, veredicto: veredicto, LANG: LANG,
    COMA: COMA, CERO: CERO, UNO: UNO, COL: COL, ANCHO: ANCHO, CLIP: CLIP,
    SEP: SEP, TIPOS: TIPOS, AYUDA: AYUDA
  };

  function boot() {
    document.querySelectorAll('[data-applet-der6]').forEach(function (n) {
      if (n.dataset.mounted) return;
      n.dataset.mounted = 1;
      var f = R[n.dataset.appletDer6];
      try {
        if (!f) throw Error('applet: ' + n.dataset.appletDer6);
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
