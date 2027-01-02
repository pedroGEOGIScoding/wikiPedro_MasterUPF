/* =====================================================================
   lim5-applets.js · Tema 5 Límites y continuidad · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/limites/assets/lim5-applets.js

   Núcleo común (window.LIM5) y applets de los apartados 5.1 a 5.5.
   Los de 5.6 a 5.10 están en lim5-applets-b.js.

   Los cálculos con polinomios se hacen con fracciones exactas: los
   resultados no dependen de redondeos.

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
    var id = 'lm5clip' + (++CLIP);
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
    return '<figure class="ap-fig lm-graf"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(spec.alt || t('Gráfica de la función', 'Gràfica de la funció', 'Graph of the function')) + '">' + b + '</svg>' +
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

  /* ==================================================================
     APARTADO 5.1 · Funciones y dominios
     ================================================================== */
  R.dominio = function (node) {
    shell(node, t('Calcula el dominio', 'Calcula el domini', 'Find the domain'),
      t('Elige el tipo de función y escribe los coeficientes **de mayor a menor grado**, separados por espacios. Ejemplo: `1 1 0` significa $x^2+x$.',
        'Tria el tipus de funció i escriu els coeficients **de major a menor grau**, separats per espais. Exemple: `1 1 0` vol dir $x^2+x$.',
        'Choose the type of function and type the coefficients **from highest to lowest degree**, separated by spaces. Example: `1 1 0` means $x^2+x$.')
        .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/`(.+?)`/g, '<code>$1</code>'),
      [
        { id: 'tipo', label: t('Tipo de función', 'Tipus de funció', 'Type of function'), type: 'select', value: 'rac', options: [
          { value: 'pol', label: t('Polinómica P(x)', 'Polinòmica P(x)', 'Polynomial P(x)') },
          { value: 'rac', label: t('Racional P(x)/Q(x)', 'Racional P(x)/Q(x)', 'Rational P(x)/Q(x)') },
          { value: 'raiz', label: t('Raíz cuadrada √P(x)', 'Arrel quadrada √P(x)', 'Square root √P(x)') },
          { value: 'log', label: t('Logaritmo ln P(x)', 'Logaritme ln P(x)', 'Logarithm ln P(x)') },
          { value: 'exp', label: t('Exponencial e^P(x)', 'Exponencial e^P(x)', 'Exponential e^P(x)') }] },
        { id: 'P', label: t('Coeficientes de $P(x)$', 'Coeficients de $P(x)$', 'Coefficients of $P(x)$'), value: '1 1' },
        { id: 'Q', label: t('Coeficientes de $Q(x)$', 'Coeficients de $Q(x)$', 'Coefficients of $Q(x)$'), value: '1 1 0' },
        { type: 'presets', list: [
          { label: t('Racional del ejemplo 1', 'Racional de l’exemple 1', 'Rational, example 1'), apply: preset({ tipo: 'rac', P: '1 1', Q: '1 1 0' }) },
          { label: 'ln(x − 1)', apply: preset({ tipo: 'log', P: '1 -1' }) },
          { label: '√(4 − x²)', apply: preset({ tipo: 'raiz', P: '-1 0 4' }) },
          { label: '1/(x² + 4)', apply: preset({ tipo: 'rac', P: '1', Q: '1 0 4' }) }] }
      ],
      function (v, ctl) {
        var tipo = v.tipo;
        ver(ctl, 'Q', tipo === 'rac');
        var P = poli(v.P, 'P');
        if (tipo === 'pol' || tipo === 'exp') {
          var fx_ = tipo === 'pol' ? pt(P) : 'e^{' + pt(P) + '}';
          return pasos([K('f(x)=' + fx_),
            t('Se puede calcular para cualquier número real.', 'Es pot calcular per a qualsevol nombre real.', 'It can be calculated for every real number.')]) +
            resultado(K('\\operatorname{Dom}f=\\mathbb{R}'), t('dominio', 'domini', 'domain'));
        }
        if (tipo === 'rac') {
          var Q = poli(v.Q, 'Q');
          if (nulo(Q)) throw Error(t('El denominador no puede ser 0.', 'El denominador no pot ser 0.', 'The denominator cannot be 0.'));
          var rr = raices(Q), nn = raicesNum(rr.resto);
          var malos = rr.rs.map(function (r) { return { v: val(r.c), s: ft(r.c) }; })
            .concat(nn.map(function (x) { return { v: x, s: k(x, 3) }; }))
            .sort(function (a, b) { return a.v - b.v; });
          var h = pasos([K('f(x)=\\dfrac{' + pt(P) + '}{' + pt(Q) + '}'),
            t('Racional: el denominador no puede valer 0. Resolvemos ', 'Racional: el denominador no pot valer 0. Resolem ', 'Rational: the denominator cannot be 0. We solve ') + K(pt(Q) + '=0'),
            malos.length ? t('Soluciones: ', 'Solucions: ', 'Solutions: ') + K(malos.map(function (m) { return 'x=' + m.s; }).join(',\\ '))
              : t('No tiene soluciones reales: el denominador nunca se anula.', 'No té solucions reals: el denominador no s’anul·la mai.', 'It has no real solutions: the denominator is never zero.')]);
          return h + resultado(K('\\operatorname{Dom}f=\\mathbb{R}' + (malos.length ? '-\\{' + malos.map(function (m) { return m.s; }).join(COMA ? ';\\ ' : ',\\ ') + '\\}' : '')), t('dominio', 'domini', 'domain'));
        }
        /* raíz y logaritmo: estudiar el signo de P */
        var estricto = tipo === 'log';
        if (nulo(P)) {
          return resultado(K('\\operatorname{Dom}f=' + (estricto ? '\\emptyset' : '\\mathbb{R}')), t('dominio', 'domini', 'domain'));
        }
        var r2 = raices(P), n2 = raicesNum(r2.resto);
        var cortes = r2.rs.map(function (r) { return { v: val(r.c), s: ft(r.c) }; })
          .concat(n2.map(function (x) { return { v: x, s: k(x, 3) }; })).sort(function (a, b) { return a.v - b.v; });
        var puntos = cortes.map(function (c) { return c.v; });
        var tramos = [];
        for (var i = 0; i <= cortes.length; i++) {
          var m = i === 0 ? (cortes.length ? puntos[0] - 1 : 0) : i === cortes.length ? puntos[i - 1] + 1 : (puntos[i - 1] + puntos[i]) / 2;
          tramos.push({ a: i ? cortes[i - 1] : null, b: i < cortes.length ? cortes[i] : null, m: m, pos: evn(P, m) > 0 });
        }
        var union = [], act = null;
        tramos.forEach(function (tr) {
          if (tr.pos) {
            if (act && !estricto) act.b = tr.b;
            else if (act && estricto) { union.push(act); act = { a: tr.a, b: tr.b }; }
            else act = { a: tr.a, b: tr.b };
          } else if (act) { union.push(act); act = null; }
        });
        if (act) union.push(act);
        /* puntos aislados donde P = 0 (solo raíz) */
        if (!estricto) cortes.forEach(function (c, i) {
          if (!tramos[i].pos && !tramos[i + 1].pos) union.push({ a: c, b: c, solo: true });
        });
        union.sort(function (p, q) { return (p.a ? p.a.v : -1e300) - (q.a ? q.a.v : -1e300); });
        var txt = union.length ? union.map(function (u) {
          if (u.solo) return '\\{' + u.a.s + '\\}';
          return (u.a ? (estricto ? '\\left(' : '\\left[') + u.a.s : '\\left(-\\infty') + ';\\ ' +
                 (u.b ? u.b.s + (estricto ? '\\right)' : '\\right]') : '+\\infty\\right)');
        }).join('\\cup') : '\\emptyset';
        if (union.length === 1 && !union[0].a && !union[0].b) txt = '\\mathbb{R}';
        var cond = K(pt(P) + (estricto ? '>0' : '\\ge 0'));
        var filas = tramos.map(function (tr) {
          var nom = K('(' + (tr.a ? tr.a.s : '-\\infty') + ';\\ ' + (tr.b ? tr.b.s : '+\\infty') + ')');
          return [nom, nu(tr.m, 3), nu(evn(P, tr.m), 3), '<span class="ap-badge ' + (tr.pos ? 'si">+' : 'no">−') + '</span>'];
        });
        return pasos([K('f(x)=' + (tipo === 'log' ? '\\ln(' + pt(P) + ')' : '\\sqrt{' + pt(P) + '}')),
          (tipo === 'log' ? t('Logaritmo: el argumento debe ser positivo. ', 'Logaritme: l’argument ha de ser positiu. ', 'Logarithm: the argument must be positive. ')
            : t('Raíz cuadrada: el radicando no puede ser negativo. ', 'Arrel quadrada: el radicand no pot ser negatiu. ', 'Square root: the radicand cannot be negative. ')) + cond,
          cortes.length ? t('Ceros: ', 'Zeros: ', 'Zeros: ') + K(cortes.map(function (c) { return 'x=' + c.s; }).join(',\\ '))
            : t('El polinomio no tiene ceros: su signo es siempre el mismo.', 'El polinomi no té zeros: el signe és sempre el mateix.', 'The polynomial has no zeros: its sign never changes.')]) +
          tabla([t('Intervalo', 'Interval', 'Interval'), t('x de prueba', 'x de prova', 'test x'), 'P(x)', t('signo', 'signe', 'sign')], filas) +
          resultado(K('\\operatorname{Dom}f=' + txt), t('dominio', 'domini', 'domain'));
      });
  };

  R.familias = function (node) {
    var FAM = {
      pol: { tex: 'f(x)=x^2-2x-1', f: function (x) { return x * x - 2 * x - 1; }, x0: -4, x1: 6, y0: -3, y1: 7,
        dom: '\\mathbb{R}', nota: t('Sin cortes ni saltos: se dibuja sin levantar el lápiz.', 'Sense talls ni salts: es dibuixa sense aixecar el llapis.', 'No breaks or jumps: drawn without lifting the pencil.') },
      rac: { tex: 'f(x)=\\dfrac{1}{x-1}', f: function (x) { return 1 / (x - 1); }, x0: -5, x1: 7, y0: -6, y1: 6, v: [{ x: 1, l: 'x = 1' }],
        dom: '\\mathbb{R}-\\{1\\}', nota: t('Se rompe donde el denominador vale 0.', 'Es trenca on el denominador val 0.', 'It breaks where the denominator is 0.') },
      exp: { tex: 'f(x)=2^x', f: function (x) { return Math.pow(2, x); }, x0: -5, x1: 4, y0: -1, y1: 10, p: [{ x: 0, y: 1 }],
        dom: '\\mathbb{R}', nota: t('Siempre positiva. Pasa por $(0;1)$.', 'Sempre positiva. Passa per $(0;1)$.', 'Always positive. It goes through $(0,1)$.') },
      log: { tex: 'f(x)=\\ln x', f: function (x) { return x > 0 ? Math.log(x) : NaN; }, a: 0, x0: -2, x1: 10, y0: -4, y1: 3, p: [{ x: 1, y: 0 }], v: [{ x: 0, l: 'x = 0' }],
        dom: COMA ? '(0;+\\infty)' : '(0,+\\infty)', nota: t('Solo existe si $x>0$. Pasa por $(1;0)$.', 'Només existeix si $x>0$. Passa per $(1;0)$.', 'It only exists if $x>0$. It goes through $(1,0)$.') },
      tro: { tex: 'f(x)=\\begin{cases}x+1 & x<1\\\\ 3 & x\\ge 1\\end{cases}', segs: [{ f: function (x) { return x + 1; }, b: 1 }, { f: function () { return 3; }, a: 1 }], x0: -4, x1: 5, y0: -3, y1: 5,
        p: [{ x: 1, y: 2, open: true }, { x: 1, y: 3 }], dom: '\\mathbb{R}', nota: t('Dos fórmulas. En $x=1$ hay un salto: ● pertenece a la función y ○ no.', 'Dues fórmules. En $x=1$ hi ha un salt: ● pertany a la funció i ○ no.', 'Two formulas. At $x=1$ there is a jump: ● belongs to the function and ○ does not.') },
      abs: { tex: 'f(x)=|x-1|', f: function (x) { return Math.abs(x - 1); }, x0: -4, x1: 6, y0: -1, y1: 6, p: [{ x: 1, y: 0 }], dom: '\\mathbb{R}',
        nota: t('Es una función a trozos «disfrazada»: $-x+1$ si $x<1$ y $x-1$ si $x\\ge1$.', 'És una funció a trossos «disfressada»: $-x+1$ si $x<1$ i $x-1$ si $x\\ge1$.', 'It is a piecewise function in disguise: $-x+1$ if $x<1$ and $x-1$ if $x\\ge1$.') }
    };
    shell(node, t('Las familias de funciones de la PAU', 'Les famílies de funcions de les PAU', 'The function families of the university entrance exam'),
      t('Elige una familia y observa su gráfica y su dominio.', 'Tria una família i observa la gràfica i el domini.', 'Choose a family and look at its graph and domain.'),
      [{ id: 'fam', label: t('Familia', 'Família', 'Family'), type: 'select', value: 'pol', options: [
        { value: 'pol', label: t('Polinómica', 'Polinòmica', 'Polynomial') }, { value: 'rac', label: t('Racional', 'Racional', 'Rational') },
        { value: 'exp', label: t('Exponencial', 'Exponencial', 'Exponential') }, { value: 'log', label: t('Logarítmica', 'Logarítmica', 'Logarithmic') },
        { value: 'tro', label: t('Definida a trozos', 'Definida a trossos', 'Piecewise') }, { value: 'abs', label: t('Valor absoluto', 'Valor absolut', 'Absolute value') }] }],
      function (v) {
        var f = FAM[v.fam];
        return kvs([[t('Fórmula', 'Fórmula', 'Formula'), K(f.tex)], [t('Dominio', 'Domini', 'Domain'), K(f.dom)]]) +
          grafica({ x0: f.x0, x1: f.x1, y0: f.y0, y1: f.y1, segs: f.segs || [{ f: f.f, a: f.a }], vlines: f.v, pts: f.p }) + nota(f.nota);
      });
  };

  /* ==================================================================
     APARTADO 5.2 · Límite en el infinito
     ================================================================== */
  var FINF = {
    a: { tex: '\\dfrac{x+2}{x}', f: function (x) { return (x + 2) / x; }, mas: 1, menos: 1, y0: -3, y1: 5 },
    b: { tex: '1-x^3', f: function (x) { return 1 - x * x * x; }, mas: -Infinity, menos: Infinity, y0: -20, y1: 20 },
    c: { tex: '\\dfrac{x^2-2}{x^2-1}', f: function (x) { return (x * x - 2) / (x * x - 1); }, mas: 1, menos: 1, y0: -4, y1: 6 },
    d: { tex: '\\dfrac{x^3-3x}{2}', f: function (x) { return (x * x * x - 3 * x) / 2; }, mas: Infinity, menos: -Infinity, y0: -10, y1: 10 },
    e: { tex: '\\dfrac{3x^2}{x^2+4}', f: function (x) { return 3 * x * x / (x * x + 4); }, mas: 3, menos: 3, y0: -1, y1: 5 },
    f: { tex: '2^x', f: function (x) { return Math.pow(2, x); }, mas: Infinity, menos: 0, y0: -2, y1: 10 },
    g: { tex: '4-\\dfrac{8}{x^2+1}', f: function (x) { return 4 - 8 / (x * x + 1); }, mas: 4, menos: 4, y0: -6, y1: 6 }
  };
  function grande(x) {
    if (!Number.isFinite(x)) return x > 0 ? '+∞' : '−∞';
    var a = Math.abs(x);
    if (a >= 1e9) return x.toExponential(2).replace('-', '−').replace('.', COMA ? ',' : '.');
    return nu(x, a < 1e-2 && a > 0 ? 6 : 4);
  }
  R.tablaInf = function (node) {
    shell(node, t('Acércate al infinito', 'Acosta’t a l’infinit', 'Approach infinity'),
      t('Elige una función y hacia dónde va $x$. Mira cómo cambian los valores de la tabla.',
        'Tria una funció i cap on va $x$. Mira com canvien els valors de la taula.',
        'Choose a function and the direction of $x$. Watch how the values in the table change.'),
      [
        { id: 'fn', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'a', options: [
          { value: 'a', label: '(x+2)/x' }, { value: 'b', label: '1 − x³' }, { value: 'c', label: '(x²−2)/(x²−1)' },
          { value: 'd', label: '(x³−3x)/2' }, { value: 'e', label: '3x²/(x²+4)' }, { value: 'f', label: '2^x' }, { value: 'g', label: '4 − 8/(x²+1)' }] },
        { id: 'dir', label: t('Dirección', 'Direcció', 'Direction'), type: 'select', value: '1', options: [
          { value: '1', label: 'x → +∞' }, { value: '-1', label: 'x → −∞' }] }
      ],
      function (v) {
        var f = FINF[v.fn], s = Number(v.dir), xs = [10, 100, 1000, 10000].map(function (x) { return s * x; });
        var L = s > 0 ? f.mas : f.menos;
        var h = tabla(['x'].concat(xs.map(function (x) { return nu(x, 0); })), [['f(x)'].concat(xs.map(function (x) { return grande(f.f(x)); }))]);
        h += resultado(K(limTex(s > 0 ? '+\\infty' : '-\\infty', f.tex) + '=' + k(L)),
          Number.isFinite(L) ? t('los valores se acercan a un número', 'els valors s’acosten a un nombre', 'the values approach a number')
            : L > 0 ? t('los valores superan cualquier número', 'els valors superen qualsevol nombre', 'the values exceed any number')
              : t('los valores bajan por debajo de cualquier número', 'els valors baixen per sota de qualsevol nombre', 'the values fall below any number'));
        return h + grafica({ x0: -12, x1: 12, y0: f.y0, y1: f.y1, segs: [{ f: f.f }], hlines: Number.isFinite(L) ? [{ y: L, l: 'y = ' + nu(L) }] : [] });
      });
  };

  R.leeGrafica = function (node) {
    function fig(fk) {
      return function () {
        var f = FINF[fk];
        return grafica({ x0: -10, x1: 10, y0: f.y0, y1: f.y1, segs: [{ f: f.f }], H: 220 }) +
          '<p>' + t('¿Cuánto valen los límites?', 'Quant valen els límits?', 'What are the limits?') + '</p>';
      };
    }
    function op(m, n) { return t('x→−∞: ', 'x→−∞: ', 'x→−∞: ') + m + ' · x→+∞: ' + n; }
    quiz(node, t('Lee los límites en la gráfica', 'Llegeix els límits a la gràfica', 'Read the limits from the graph'),
      t('Mira cada gráfica y elige los límites en $-\\infty$ y en $+\\infty$.', 'Mira cada gràfica i tria els límits en $-\\infty$ i en $+\\infty$.', 'Look at each graph and choose the limits at $-\\infty$ and $+\\infty$.'),
      [],
      [
        { q: fig('g'), ops: [op('4', '4'), op('−4', '4'), op('+∞', '+∞')], ok: 0, por: t('Las dos ramas se pegan a la recta $y=4$.', 'Les dues branques s’enganxen a la recta $y=4$.', 'Both branches hug the line $y=4$.') },
        { q: fig('d'), ops: [op('+∞', '−∞'), op('−∞', '+∞'), op('0', '0')], ok: 1, por: t('Por la izquierda baja sin parar y por la derecha sube sin parar.', 'Per l’esquerra baixa sense parar i per la dreta puja sense parar.', 'On the left it falls without bound and on the right it rises without bound.') },
        { q: fig('f'), ops: [op('−∞', '+∞'), op('0', '0'), op('0', '+∞')], ok: 2, por: t('A la izquierda se acerca al eje $OX$ ($y=0$); a la derecha crece sin límite.', 'A l’esquerra s’acosta a l’eix $OX$ ($y=0$); a la dreta creix sense límit.', 'On the left it approaches the $x$-axis ($y=0$); on the right it grows without bound.') },
        { q: fig('b'), ops: [op('+∞', '−∞'), op('−∞', '+∞'), op('+∞', '+∞')], ok: 0, por: t('A la izquierda sube y a la derecha baja.', 'A l’esquerra puja i a la dreta baixa.', 'On the left it rises and on the right it falls.') }
      ]);
  };

  /* ==================================================================
     APARTADO 5.3 · Operaciones e indeterminaciones
     ================================================================== */
  R.operaciones = function (node) {
    var VALS = [
      { value: 'mi', label: '−∞' }, { value: '-3', label: '−3' }, { value: '-1', label: '−1' }, { value: '0', label: '0' },
      { value: '0.5', label: COMA ? '0,5' : '0.5' }, { value: '1', label: '1' }, { value: '2', label: '2' }, { value: '5', label: '5' }, { value: 'pi', label: '+∞' }];
    function v2(s) { return s === 'mi' ? -Infinity : s === 'pi' ? Infinity : Number(s); }
    shell(node, t('Opera con límites', 'Opera amb límits', 'Operate with limits'),
      t('Elige a qué tiende cada función y la operación. El applet dice si el resultado está claro o es una **indeterminación**.',
        'Tria cap a què tendeix cada funció i l’operació. L’applet diu si el resultat és clar o és una **indeterminació**.',
        'Choose what each function tends to and the operation. The applet says whether the result is clear or an **indeterminate form**.').replace(/\*\*(.+?)\*\*/g, '<b>$1</b>'),
      [
        { id: 'A', label: t('$\\lim f(x)=A$', '$\\lim f(x)=A$', '$\\lim f(x)=A$'), type: 'select', value: 'pi', options: VALS },
        { id: 'op', label: t('Operación', 'Operació', 'Operation'), type: 'select', value: 'sub', options: [
          { value: 'add', label: 'f + g' }, { value: 'sub', label: 'f − g' }, { value: 'mul', label: 'f · g' }, { value: 'div', label: 'f / g' }, { value: 'pow', label: 'f ^ g' }] },
        { id: 'B', label: '$\\lim g(x)=B$', type: 'select', value: 'pi', options: VALS }
      ],
      function (v) {
        var A = v2(v.A), B = v2(v.B), op = v.op;
        var par = function (n) { return n < 0 || !Number.isFinite(n) ? '\\left(' + k(n) + '\\right)' : k(n); };
        var ta = Number.isFinite(A) ? k(A) : par(A), tb = par(B);
        var simb = { add: ta + '+' + tb, sub: ta + '-' + tb, mul: ta + '\\cdot ' + tb, div: '\\dfrac{' + k(A) + '}{' + k(B) + '}', pow: par(A) + '^{' + k(B) + '}' }[op];
        var ind = null, r = null, extraTxt = '';
        var fi = Number.isFinite;
        if (op === 'sub') B = -B;
        if (op === 'add' || op === 'sub') {
          if (!fi(A) && !fi(B) && A !== B) ind = '\\infty-\\infty';
          else r = A + B;
        } else if (op === 'mul') {
          if ((!fi(A) && B === 0) || (!fi(B) && A === 0)) ind = '0\\cdot\\infty';
          else r = A * B;
        } else if (op === 'div') {
          if (!fi(A) && !fi(B)) ind = '\\dfrac{\\infty}{\\infty}';
          else if (A === 0 && B === 0) ind = '\\dfrac{0}{0}';
          else if (B === 0) extraTxt = 'k0';
          else if (!fi(B)) r = 0;
          else r = A / B;
        } else {
          if (!fi(A) && B === 0) ind = '\\infty^0';
          else if (A < 0 || (A === 0 && B < 0 && fi(B))) {
            if (A === 0) extraTxt = 'k0';
            else if (fi(B) && Number.isInteger(B)) r = Math.pow(A, B);
            else extraTxt = 'neg';
          } else if (A === 0 && B === 0) ind = '0^0';
          else if (A === 1 && !fi(B)) ind = '1^\\infty';
          else if (A === 0 && B === -Infinity) r = Infinity;
          else if (A === 0) r = 0;
          else if (A === 1) r = 1;
          else if (!fi(B)) r = (A > 1) === (B > 0) ? Infinity : 0;
          else r = Math.pow(A, B);
        }
        var h = kvs([[t('Operación', 'Operació', 'Operation'), K(simb)]]);
        if (ind) {
          var pau = ind === '\\dfrac{\\infty}{\\infty}' || ind === '\\infty-\\infty' || ind === '\\dfrac{0}{0}';
          return h + mal(t('Indeterminación ', 'Indeterminació ', 'Indeterminate form ') + K(ind) + t('. El resultado no se puede saber sin transformar la expresión.', '. El resultat no es pot saber sense transformar l’expressió.', '. The result cannot be known without transforming the expression.')) +
            nota(ind === '1^\\infty' ? t('La indeterminación $1^\\infty$ no entra en la PAU (según las orientaciones vigentes).', 'La indeterminació $1^\\infty$ no entra a les PAU (segons les orientacions vigents).', 'The $1^\\infty$ form is not part of the university entrance exam under the current guidelines.')
              : pau ? t('Es una de las tres indeterminaciones que entran en la PAU.', 'És una de les tres indeterminacions que entren a les PAU.', 'It is one of the three indeterminate forms in the exam.')
                : t('Aparece en el libro, aunque en la PAU se ven poco.', 'Surt al llibre, tot i que a les PAU es veuen poc.', 'It is in the textbook, although it is rare in the exam.'));
        }
        if (extraTxt === 'k0') {
          return h + aviso(t('Es del tipo $\\dfrac{k}{0}$ con $k\\ne0$: el resultado es <b>infinito</b>, pero falta saber el signo de cada lado. Hay que mirar si el denominador se acerca a 0 con valores positivos ($0^+$) o negativos ($0^-$).',
            'És del tipus $\\dfrac{k}{0}$ amb $k\\ne0$: el resultat és <b>infinit</b>, però falta saber el signe de cada costat. Cal mirar si el denominador s’acosta a 0 amb valors positius ($0^+$) o negatius ($0^-$).',
            'It is of the type $\\dfrac{k}{0}$ with $k\\ne0$: the result is <b>infinite</b>, but the sign on each side is needed. Check whether the denominator approaches 0 through positive ($0^+$) or negative ($0^-$) values.'));
        }
        if (extraTxt === 'neg') {
          return h + aviso(t('Con una base que tiende a un número negativo, la potencia solo tiene sentido en casos especiales.', 'Amb una base que tendeix a un nombre negatiu, la potència només té sentit en casos especials.', 'With a base tending to a negative number, the power only makes sense in special cases.'));
        }
        return h + resultado(K(simb + '=' + k(r)), t('el resultado está claro', 'el resultat és clar', 'the result is clear'));
      });
  };

  R.clasifica = function (node) {
    var ops = [t('Resultado claro', 'Resultat clar', 'Clear result'), t('Indeterminación', 'Indeterminació', 'Indeterminate')];
    function c(s, ok, por) { return { q: K(s), ok: ok, por: por }; }
    quiz(node, t('¿Indeterminación o no?', 'Indeterminació o no?', 'Indeterminate or not?'),
      t('Decide si el resultado se sabe directamente o hay que seguir trabajando.', 'Decideix si el resultat se sap directament o cal continuar treballant.', 'Decide whether the result is known directly or more work is needed.'),
      ops, [
        c('(+\\infty)+(+\\infty)', 0, K('+\\infty')),
        c('(+\\infty)-(+\\infty)', 1, t('Puede dar cualquier cosa: hay que transformar.', 'Pot donar qualsevol cosa: cal transformar.', 'It can give anything: transform first.')),
        c('\\dfrac{7}{+\\infty}', 0, K('0') + t(': un número entre algo enorme.', ': un nombre entre una cosa enorme.', ': a number divided by something huge.')),
        c('\\dfrac{+\\infty}{+\\infty}', 1, t('Hay que comparar grados o dividir por el término dominante.', 'Cal comparar graus o dividir pel terme dominant.', 'Compare degrees or divide by the dominant term.')),
        c('\\dfrac{0}{+\\infty}', 0, K('0')),
        c('\\dfrac{0}{0}', 1, t('Factoriza y simplifica.', 'Factoritza i simplifica.', 'Factor and simplify.')),
        c('(-\\infty)\\cdot(-\\infty)', 0, K('+\\infty')),
        c('0\\cdot(+\\infty)', 1, t('Se transforma en $\\frac{0}{0}$ o en $\\frac{\\infty}{\\infty}$.', 'Es transforma en $\\frac{0}{0}$ o en $\\frac{\\infty}{\\infty}$.', 'Turn it into $\\frac{0}{0}$ or $\\frac{\\infty}{\\infty}$.'))
      ]);
  };

  /* ==================================================================
     APARTADO 5.4 · Potencias, polinomios, exponenciales y logaritmos
     ================================================================== */
  R.polinomio = function (node) {
    shell(node, t('En un polinomio manda el mayor grado', 'En un polinomi mana el grau més gran', 'In a polynomial the highest degree wins'),
      t('Escribe los coeficientes de mayor a menor grado. Compara el polinomio (azul) con su término principal (naranja).',
        'Escriu els coeficients de major a menor grau. Compara el polinomi (blau) amb el terme principal (taronja).',
        'Type the coefficients from highest to lowest degree. Compare the polynomial (blue) with its leading term (orange).'),
      [
        { id: 'P', label: t('Coeficientes de $P(x)$', 'Coeficients de $P(x)$', 'Coefficients of $P(x)$'), value: '-0.01 2 0' },
        { id: 'z', label: t('Alejar la vista: $x$ entre $-z$ y $z$', 'Allunyar la vista: $x$ entre $-z$ i $z$', 'Zoom out: $x$ from $-z$ to $z$'), type: 'range', min: 5, max: 500, step: 5, value: 20 },
        { type: 'presets', list: [
          { label: COMA ? '2x − 0,01x²' : '2x − 0.01x²', apply: preset({ P: '-0.01 2 0', z: 20 }) },
          { label: 'x³ − 10x²', apply: preset({ P: '1 -10 0 0', z: 15 }) },
          { label: '(x−2)² − x²', apply: preset({ P: '-4 4', z: 10 }) },
          { label: '1 − x³', apply: preset({ P: '-1 0 0 1', z: 10 }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), n = grado(P), z = Number(v.z);
        if (n === 0) return resultado(K(limTex('\\pm\\infty', ft(P[0])) + '=' + ft(P[0])), t('una constante', 'una constant', 'a constant'));
        var lead = [P[0]].concat(P.slice(1).map(function () { return CERO; }));
        var sm = sg(P[0]), sn = sm * (n % 2 ? -1 : 1);
        var h = pasos([K('P(x)=' + pt(P)),
          t('Término de mayor grado: ', 'Terme de grau més gran: ', 'Highest-degree term: ') + K(pt(lead)),
          K(limTex('+\\infty', 'P(x)') + '=' + inf(sm)),
          K(limTex('-\\infty', 'P(x)') + '=' + inf(sn))]);
        var m = 0, i;
        for (i = -100; i <= 100; i++) m = Math.max(m, Math.abs(evn(P, z * i / 100)));
        h += grafica({ x0: -z, x1: z, y0: -m * 1.05, y1: m * 1.05, segs: [
          { f: function (x) { return evn(lead, x); }, color: COL.naranja, dash: '9 6' }, { f: function (x) { return evn(P, x); } }],
          pie: t('Al alejar la vista, las dos curvas se parecen cada vez más.', 'En allunyar la vista, les dues corbes s’assemblen cada vegada més.', 'As you zoom out, the two curves look more and more alike.') });
        return h;
      });
  };

  R.crecimiento = function (node) {
    shell(node, t('¿Quién crece más deprisa?', 'Qui creix més de pressa?', 'Who grows faster?'),
      t('Compara un logaritmo, una potencia y una exponencial. Mueve $x$ y cambia la potencia y la base.',
        'Compara un logaritme, una potència i una exponencial. Mou $x$ i canvia la potència i la base.',
        'Compare a logarithm, a power and an exponential. Move $x$ and change the power and the base.'),
      [
        { id: 'x', label: '$x$', type: 'range', min: 1, max: 200, step: 1, value: 10 },
        { id: 'n', label: t('Potencia $x^n$', 'Potència $x^n$', 'Power $x^n$'), type: 'select', value: '3', options: [
          { value: '1', label: 'n = 1' }, { value: '2', label: 'n = 2' }, { value: '3', label: 'n = 3' }, { value: '5', label: 'n = 5' }, { value: '10', label: 'n = 10' }] },
        { id: 'a', label: t('Base $a^x$', 'Base $a^x$', 'Base $a^x$'), type: 'select', value: '2', options: [
          { value: '1.1', label: COMA ? 'a = 1,1' : 'a = 1.1' }, { value: '1.5', label: COMA ? 'a = 1,5' : 'a = 1.5' }, { value: '2', label: 'a = 2' }, { value: 'e', label: 'a = e' }] }
      ],
      function (v) {
        var x = Number(v.x), n = Number(v.n), a = v.a === 'e' ? Math.E : Number(v.a), at = v.a === 'e' ? 'e' : k(a);
        var l = Math.log(x), p = Math.pow(x, n), e = Math.pow(a, x);
        var h = tabla([t('Función', 'Funció', 'Function'), K('x=' + x)], [
          [K('\\ln x'), grande(l)], [K('x^{' + n + '}'), grande(p)], [K(at + '^x'), grande(e)]]);
        var gana = e > p ? K(at + '^x') : K('x^{' + n + '}');
        h += resultado(gana, t('es el mayor en este punto', 'és el més gran en aquest punt', 'is the largest at this point'));
        var lim = [[K(limTex('+\\infty', '\\dfrac{\\ln x}{x^{' + n + '}}') + '=0')], [K(limTex('+\\infty', '\\dfrac{x^{' + n + '}}{' + at + '^x}') + '=0')]];
        h += nota(t('A la larga, la exponencial con base mayor que 1 gana a cualquier potencia, y cualquier potencia gana al logaritmo: ',
          'A la llarga, l’exponencial amb base més gran que 1 guanya qualsevol potència, i qualsevol potència guanya el logaritme: ',
          'In the long run, an exponential with base greater than 1 beats any power, and any power beats the logarithm: ') + lim[0][0] + ', ' + lim[1][0] + '.');
        if (e <= p) h += aviso(t('Todavía gana la potencia. Sube $x$: la exponencial la acabará adelantando.', 'Encara guanya la potència. Apuja $x$: l’exponencial l’acabarà avançant.', 'The power still wins. Increase $x$: the exponential will overtake it.'));
        return h;
      });
  };

  /* ==================================================================
     APARTADO 5.5 · Cocientes (∞/∞) y diferencias (∞ − ∞)
     ================================================================== */
  R.racionalInf = function (node) {
    shell(node, t('Cocientes de polinomios en el infinito', 'Quocients de polinomis a l’infinit', 'Quotients of polynomials at infinity'),
      t('Escribe los coeficientes del numerador y del denominador y elige hacia dónde va $x$.',
        'Escriu els coeficients del numerador i del denominador i tria cap on va $x$.',
        'Type the coefficients of the numerator and denominator and choose the direction of $x$.'),
      [
        { id: 'P', label: t('Numerador $P(x)$', 'Numerador $P(x)$', 'Numerator $P(x)$'), value: '3 1 -2' },
        { id: 'Q', label: t('Denominador $Q(x)$', 'Denominador $Q(x)$', 'Denominator $Q(x)$'), value: '2 0 -1' },
        { id: 'dir', label: t('Dirección', 'Direcció', 'Direction'), type: 'select', value: '1', options: [{ value: '1', label: 'x → +∞' }, { value: '-1', label: 'x → −∞' }] },
        { type: 'presets', list: [
          { label: '(3x²+x−2)/(2x²−1)', apply: preset({ P: '3 1 -2', Q: '2 0 -1', dir: '1' }) },
          { label: '(3x−2)/(2x²−1)', apply: preset({ P: '3 -2', Q: '2 0 -1', dir: '1' }) },
          { label: '(3x²+x−2)/(2x−1)', apply: preset({ P: '3 1 -2', Q: '2 -1', dir: '1' }) },
          { label: '(3x²+x−2)/(−2x−1), −∞', apply: preset({ P: '3 1 -2', Q: '-2 -1', dir: '-1' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), Q = poli(v.Q, 'Q'), s = Number(v.dir);
        if (nulo(Q)) throw Error(t('El denominador no puede ser 0.', 'El denominador no pot ser 0.', 'The denominator cannot be 0.'));
        var r = limInf(P, Q, s), a = s > 0 ? '+\\infty' : '-\\infty';
        var frac = '\\dfrac{' + pt(P) + '}{' + pt(Q) + '}';
        var k_ = grado(P), p_ = grado(Q);
        var L = [K(limTex(a, frac))];
        if (k_ > 0 && p_ > 0) L.push(t('Tipo ', 'Tipus ', 'Type ') + K('\\dfrac{\\infty}{\\infty}') + t('. Miramos los grados: ', '. Mirem els graus: ', '. Compare the degrees: ') + K('k=' + k_ + ',\\quad p=' + p_));
        else L.push(t('Grados: ', 'Graus: ', 'Degrees: ') + K('k=' + k_ + ',\\quad p=' + p_));
        var res;
        if (k_ === p_) { L.push(K('k=p') + t(': el límite es el cociente de los coeficientes principales ', ': el límit és el quocient dels coeficients principals ', ': the limit is the ratio of the leading coefficients ') + K('\\dfrac{a}{b}=\\dfrac{' + ft(P[0]) + '}{' + ft(Q[0]) + '}')); res = ft(r.v); }
        else if (k_ < p_) { L.push(K('k<p') + t(': manda el denominador y el límite es 0.', ': mana el denominador i el límit és 0.', ': the denominator wins and the limit is 0.')); res = '0'; }
        else {
          var e = k_ - p_, coc = div(P[0], Q[0]);
          L.push(K('k>p') + t(': manda el numerador y el límite es infinito. El signo sale de los términos principales: ', ': mana el numerador i el límit és infinit. El signe surt dels termes principals: ', ': the numerator wins and the limit is infinite. The sign comes from the leading terms: ') +
            K('\\dfrac{' + pt([P[0]].concat(new Array(k_).fill(CERO))) + '}{' + pt([Q[0]].concat(new Array(p_).fill(CERO))) + '}=' + pt([coc].concat(new Array(e).fill(CERO)))));
          res = inf(r.s);
        }
        var xs = [10, 100, 1000].map(function (x) { return s * x; });
        return pasos(L) + resultado(K(limTex(a, frac) + '=' + res), t('límite', 'límit', 'limit')) +
          tabla(['x'].concat(xs.map(function (x) { return nu(x, 0); })), [[t('comprobación', 'comprovació', 'check')].concat(xs.map(function (x) { return grande(evn(P, x) / evn(Q, x)); }))]);
      });
  };

  R.restaFracciones = function (node) {
    shell(node, t('Resta de fracciones: de ∞ − ∞ a ∞/∞', 'Resta de fraccions: de ∞ − ∞ a ∞/∞', 'Subtracting fractions: from ∞ − ∞ to ∞/∞'),
      t('Calcula $\\lim\\limits_{x\\to\\pm\\infty}\\left(\\dfrac{P_1}{Q_1}-\\dfrac{P_2}{Q_2}\\right)$ paso a paso. Coeficientes de mayor a menor grado.',
        'Calcula $\\lim\\limits_{x\\to\\pm\\infty}\\left(\\dfrac{P_1}{Q_1}-\\dfrac{P_2}{Q_2}\\right)$ pas a pas. Coeficients de major a menor grau.',
        'Work out $\\lim\\limits_{x\\to\\pm\\infty}\\left(\\dfrac{P_1}{Q_1}-\\dfrac{P_2}{Q_2}\\right)$ step by step. Coefficients from highest to lowest degree.'),
      [
        { id: 'P1', label: '$P_1(x)$', value: '1 0 -3' }, { id: 'Q1', label: '$Q_1(x)$', value: '1 -5' },
        { id: 'P2', label: '$P_2(x)$', value: '1 0 0 0' }, { id: 'Q2', label: '$Q_2(x)$', value: '1 0 1' },
        { id: 'dir', label: t('Dirección', 'Direcció', 'Direction'), type: 'select', value: '1', options: [{ value: '1', label: 'x → +∞' }, { value: '-1', label: 'x → −∞' }] },
        { type: 'presets', list: [
          { label: t('Actividad resuelta', 'Activitat resolta', 'Solved activity'), apply: preset({ P1: '1 0 -3', Q1: '1 -5', P2: '1 0 0 0', Q2: '1 0 1', dir: '1' }) },
          { label: t('Ejemplo 2', 'Exemple 2', 'Example 2'), apply: preset({ P1: '1 0', Q1: '1 1', P2: '1 0', Q2: '1 -1', dir: '1' }) },
          { label: t('Ejemplo 3', 'Exemple 3', 'Example 3'), apply: preset({ P1: '1 0 0', Q1: '1 -1', P2: '1 0 0', Q2: '1 1', dir: '1' }) }] }
      ],
      function (v) {
        var P1 = poli(v.P1, 'P1'), Q1 = poli(v.Q1, 'Q1'), P2 = poli(v.P2, 'P2'), Q2 = poli(v.Q2, 'Q2'), s = Number(v.dir);
        if (nulo(Q1) || nulo(Q2)) throw Error(t('Un denominador no puede ser 0.', 'Un denominador no pot ser 0.', 'A denominator cannot be 0.'));
        var a = s > 0 ? '+\\infty' : '-\\infty';
        var A = pmul(P1, Q2), B = pmul(P2, Q1), N = psub(A, B), D = pmul(Q1, Q2);
        var f1 = '\\dfrac{' + pt(P1) + '}{' + pt(Q1) + '}', f2 = '\\dfrac{' + pt(P2) + '}{' + pt(Q2) + '}';
        var l1 = limInf(P1, Q1, s), l2 = limInf(P2, Q2, s);
        var lt = function (l) { return l.tipo === 'inf' ? inf(l.s) : ft(l.v); };
        var r = limInf(N, D, s), res = r.tipo === 'inf' ? inf(r.s) : ft(r.v);
        var L = [t('Cada fracción por separado: ', 'Cada fracció per separat: ', 'Each fraction on its own: ') + K(limTex(a, f1) + '=' + lt(l1)) + ', ' + K(limTex(a, f2) + '=' + lt(l2))];
        if (l1.tipo === 'inf' && l2.tipo === 'inf' && l1.s === l2.s) L.push(t('Es una indeterminación ', 'És una indeterminació ', 'This is an indeterminate form ') + K('\\infty-\\infty') + '.');
        else L.push(t('Aquí no hace falta: no es $\\infty-\\infty$. Aun así, podemos hacer la resta.', 'Aquí no cal: no és $\\infty-\\infty$. Tot i això, podem fer la resta.', 'Not needed here: it is not $\\infty-\\infty$. We can still subtract.'));
        L.push(t('Denominador común: ', 'Denominador comú: ', 'Common denominator: ') + K('(' + pt(Q1) + ')(' + pt(Q2) + ')=' + pt(D)));
        L.push(t('Numerador: ', 'Numerador: ', 'Numerator: ') + K('(' + pt(P1) + ')(' + pt(Q2) + ')-(' + pt(P2) + ')(' + pt(Q1) + ')') + ' ' + K('=(' + pt(A) + ')-(' + pt(B) + ')=' + pt(N)));
        L.push(t('Queda una sola fracción: ', 'Queda una sola fracció: ', 'A single fraction remains: ') + K('\\dfrac{' + pt(N) + '}{' + pt(D) + '}'));
        if (nulo(N)) L.push(t('El numerador es 0.', 'El numerador és 0.', 'The numerator is 0.'));
        else L.push(t('Comparamos grados: ', 'Comparem graus: ', 'Compare degrees: ') + K('k=' + grado(N) + ',\\ p=' + grado(D)));
        return pasos(L) + resultado(K(limTex(a, '\\left(' + f1 + '-' + f2 + '\\right)') + '=' + res), t('límite', 'límit', 'limit'));
      });
  };

  R.conjugado = function (node) {
    shell(node, t('Raíces: multiplica y divide por el conjugado', 'Arrels: multiplica i divideix pel conjugat', 'Square roots: multiply and divide by the conjugate'),
      t('Para $x\\to+\\infty$ calcula $\\sqrt{a x^2+b x+c}-(d x+e)$ o $\\sqrt{a x^2+b x+c}-\\sqrt{a\' x^2+b\' x+c\'}$.',
        'Per a $x\\to+\\infty$ calcula $\\sqrt{a x^2+b x+c}-(d x+e)$ o $\\sqrt{a x^2+b x+c}-\\sqrt{a\' x^2+b\' x+c\'}$.',
        'For $x\\to+\\infty$ work out $\\sqrt{a x^2+b x+c}-(d x+e)$ or $\\sqrt{a x^2+b x+c}-\\sqrt{a\' x^2+b\' x+c\'}$.'),
      [
        { id: 'tipo', label: t('Tipo', 'Tipus', 'Type'), type: 'select', value: 'rr', options: [
          { value: 'rr', label: t('raíz − recta', 'arrel − recta', 'root − line') }, { value: 'rz', label: t('raíz − raíz', 'arrel − arrel', 'root − root') }] },
        { id: 'A', label: t('Radicando: $a\\;b\\;c$', 'Radicand: $a\\;b\\;c$', 'Radicand: $a\\;b\\;c$'), value: '1 2 0' },
        { id: 'B', label: t('Lo que se resta: $d\\;e$ (o $a\'\\,b\'\\,c\'$)', 'El que es resta: $d\\;e$ (o $a\'\\,b\'\\,c\'$)', 'What is subtracted: $d\\;e$ (or $a\'\\,b\'\\,c\'$)'), value: '1 0' },
        { type: 'presets', list: [
          { label: '√(x²+2x) − x', apply: preset({ tipo: 'rr', A: '1 2 0', B: '1 0' }) },
          { label: '√(4x²+x) − 2x', apply: preset({ tipo: 'rr', A: '4 1 0', B: '2 0' }) },
          { label: '√(x²+8x+2) − x − 1', apply: preset({ tipo: 'rr', A: '1 8 2', B: '1 1' }) },
          { label: '√(x²+3x) − √(x²−x)', apply: preset({ tipo: 'rz', A: '1 3 0', B: '1 -1 0' }) },
          { label: '√(9x²+1) − 2x', apply: preset({ tipo: 'rr', A: '9 0 1', B: '2 0' }) }] }
      ],
      function (v, ctl, extra) {
        var rz = v.tipo === 'rz';
        /* al cambiar de tipo, si lo que se resta no encaja, se carga un ejemplo válido */
        if (extra.tipo && extra.tipo !== v.tipo && String(v.B).trim().split(/[;\s]+|,\s+/).length !== (rz ? 3 : 2)) {
          v.B = ctl.B.value = rz ? '1 -1 0' : '1 0';
        }
        extra.tipo = v.tipo;
        var A = String(v.A).trim().split(/[;\s]+|,\s+/).map(function (x) { return fr(x, t('Radicando', 'Radicand', 'Radicand')); });
        var B = String(v.B).trim().split(/[;\s]+|,\s+/).map(function (x) { return fr(x, t('Lo que se resta', 'El que es resta', 'Subtracted part')); });
        if (A.length !== 3) throw Error(t('El radicando necesita 3 coeficientes: a b c.', 'El radicand necessita 3 coeficients: a b c.', 'The radicand needs 3 coefficients: a b c.'));
        if (B.length !== (rz ? 3 : 2)) throw Error(rz ? t('La segunda raíz necesita 3 coeficientes: a′ b′ c′.', 'La segona arrel necessita 3 coeficients: a′ b′ c′.', 'The second root needs 3 coefficients: a′ b′ c′.') : t('La recta necesita 2 números: d e.', 'La recta necessita 2 nombres: d e.', 'The line needs 2 numbers: d e.'));
        if (sg(A[0]) <= 0 || (rz && sg(B[0]) <= 0) || (!rz && sg(B[0]) <= 0)) throw Error(t('En este applet, $a$, $a′$ y $d$ deben ser positivos.', 'En aquest applet, $a$, $a′$ i $d$ han de ser positius.', 'In this applet, $a$, $a′$ and $d$ must be positive.').replace(/\$/g, ''));
        var rad = '\\sqrt{' + pt(trim(A)) + '}';
        var B2 = rz ? B : pmul(B, B);
        var otro = rz ? '\\sqrt{' + pt(trim(B)) + '}' : pt(trim(B));
        var otroP = rz ? otro : '(' + otro + ')';
        var expr = rad + '-' + otroP;
        var raiz = function (q) { var n = Math.sqrt(q.n), d = Math.sqrt(q.d); return Number.isInteger(n) && Number.isInteger(d) ? F(n, d) : null; };
        var N = psub(A, B2), res, L = [];
        var d1 = val(A[0]), d2 = rz ? val(B[0]) : val(B[0]) * val(B[0]);
        L.push(t('Las dos partes tienden a $+\\infty$: es una indeterminación $\\infty-\\infty$.', 'Les dues parts tendeixen a $+\\infty$: és una indeterminació $\\infty-\\infty$.', 'Both parts tend to $+\\infty$: this is an $\\infty-\\infty$ form.'));
        L.push(t('Multiplicamos y dividimos por el conjugado: ', 'Multipliquem i dividim pel conjugat: ', 'Multiply and divide by the conjugate: ') +
          KD('\\left(' + expr + '\\right)\\cdot\\dfrac{' + rad + '+' + otroP + '}{' + rad + '+' + otroP + '}'));
        L.push(t('Arriba queda «suma por diferencia», $(a-b)(a+b)=a^2-b^2$: ', 'A dalt queda «suma per diferència», $(a-b)(a+b)=a^2-b^2$: ', 'The numerator becomes a difference of squares, $(a-b)(a+b)=a^2-b^2$: ') + K(pt(N)));
        L.push(t('La expresión queda ', 'L’expressió queda ', 'The expression becomes ') + K('\\dfrac{' + pt(N) + '}{' + rad + '+' + otroP + '}'));
        if (Math.abs(d1 - d2) > 1e-12) {
          res = inf(d1 > d2 ? 1 : -1);
          L.push(t('El numerador tiene grado 2 y el denominador grado 1: el límite es infinito, con el signo del coeficiente de $x^2$.', 'El numerador té grau 2 i el denominador grau 1: el límit és infinit, amb el signe del coeficient de $x^2$.', 'The numerator has degree 2 and the denominator degree 1: the limit is infinite, with the sign of the $x^2$ coefficient.'));
        } else {
          var bb = N.length === 2 ? N[0] : CERO;
          var ra = raiz(A[0]);
          var den = ra ? ft(add(ra, ra)) : '2\\sqrt{' + ft(A[0]) + '}';
          var v_ = val(bb) / (2 * Math.sqrt(val(A[0])));
          res = ra ? ft(div(bb, add(ra, ra))) : (esCero(bb) ? '0' : '\\dfrac{' + ft(bb) + '}{' + den + '}\\approx ' + k(v_, 4));
          L.push(t('Dividimos arriba y abajo entre $x$ (dentro de la raíz, entre $x^2$): el numerador tiende a ', 'Dividim dalt i baix per $x$ (dins l’arrel, per $x^2$): el numerador tendeix a ', 'Divide top and bottom by $x$ (inside the root, by $x^2$): the numerator tends to ') + K(ft(bb)) +
            t(' y el denominador a ', ' i el denominador a ', ' and the denominator to ') + K(den) + '.');
        }
        var chk = function (x) {
          var r1 = Math.sqrt(evn(A, x)), r2 = rz ? Math.sqrt(evn(B, x)) : evn(B, x);
          return evn(N, x) / (r1 + r2);
        };
        return pasos(L) + resultado(K(limTex('+\\infty', '\\left(' + expr + '\\right)') + '=' + res), t('límite', 'límit', 'limit')) +
          tabla(['x', '100', '10 000', '1 000 000'], [[t('comprobación', 'comprovació', 'check'), grande(chk(100)), grande(chk(1e4)), grande(chk(1e6))]]);
      });
  };

  /* ------------------------------------------------------------------
     API y arranque
     ------------------------------------------------------------------ */
  function ancho() { return ANCHO; }
  window.LIM5 = {
    registry: R, LANG: LANG, t: t, COMA: COMA, red: red, nu: nu, k: k, K: K, KD: KD, esc: esc, num: num, entero: entero, escribe: escribe,
    F: F, fr: fr, add: add, sub: sub, mul: mul, div: div, neg: neg, val: val, sg: sg, esCero: esCero, ft: ft, ftp: ftp, fx: fx, CERO: CERO, UNO: UNO,
    trim: trim, poli: poli, grado: grado, nulo: nulo, ev: ev, evn: evn, padd: padd, psub: psub, pmul: pmul, ruffini: ruffini, pt: pt, binomio: binomio,
    raices: raices, raicesNum: raicesNum, limInf: limInf, limPunto: limPunto, inf: inf, limTex: limTex, grande: grande,
    COL: COL, sx: sx, sl: sl, grafica: grafica, ancho: ancho, shell: shell, resultado: resultado, tarjeta: tarjeta, nota: nota,
    aviso: aviso, bien: bien, mal: mal, kvs: kvs, tabla: tabla, pasos: pasos, preset: preset, ver: ver, quiz: quiz
  };

  function boot() {
    document.querySelectorAll('[data-applet-lim5]').forEach(function (n) {
      if (n.dataset.mounted) return;
      n.dataset.mounted = 1;
      var f = R[n.dataset.appletLim5];
      try {
        if (!f) throw Error('applet: ' + n.dataset.appletLim5);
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
