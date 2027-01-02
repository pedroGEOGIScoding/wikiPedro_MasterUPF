/* =====================================================================
   est5-applets.js · Tema 5 Distribuciones binomial y normal · 2.º Batx
   Ruta: 2-Batx-estadistica/dist-bi-norm/assets/est5-applets.js

   Núcleo común (window.EST5) y applets de los apartados 5.1 a 5.4.
   Los applets de 5.5 a 5.7 están en est5-applets-b.js.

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
  /* «=» si el valor mostrado es exacto; «≈» solo si está redondeado */
  function ig(x, d) {
    var p = Math.pow(10, d === undefined ? 4 : d);
    return Math.abs(x * p - Math.round(x * p)) < 1e-7 * Math.max(1, Math.abs(x)) ? '=' : '\\approx ';
  }
  /* número con d decimales como máximo (sin ceros sobrantes) */
  function nu(x, d) {
    if (!Number.isFinite(x)) return '—';
    var s = String(red(x, d === undefined ? 4 : d));
    return COMA ? s.replace('.', ',') : s;
  }
  /* número con d decimales fijos */
  function nf(x, d) {
    if (!Number.isFinite(x)) return '—';
    var s = red(x, d === undefined ? 4 : d).toFixed(d === undefined ? 4 : d);
    return COMA ? s.replace('.', ',') : s;
  }
  /* las mismas dos funciones para dentro de KaTeX */
  function k(x, d) { return nu(x, d).replace(',', '{,}'); }
  function kf(x, d) { return nf(x, d).replace(',', '{,}'); }
  function pct(x, d) { return nu(100 * x, d === undefined ? 2 : d) + (LANG === 'en' ? '%' : ' %'); }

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
    var s = String(txt == null ? '' : txt).trim().replace(/\s/g, '').replace('−', '-');
    var fail = function () {
      throw Error(nombre + t(': escribe un número válido (por ejemplo 0,25 o 1/4).',
                             ': escriu un nombre vàlid (per exemple 0,25 o 1/4).',
                             ': type a valid number (for example 0.25 or 1/4).'));
    };
    if (!s) fail();
    var porc = /%$/.test(s);
    if (porc) s = s.slice(0, -1);
    s = s.replace(',', '.');
    var m = s.match(/^(-?\d*\.?\d+)\/(\d*\.?\d+)$/);
    var v;
    if (m) v = Number(m[1]) / Number(m[2]);
    else if (/^-?(\d+\.?\d*|\.\d+)$/.test(s)) v = Number(s);
    else fail();
    if (!Number.isFinite(v)) fail();
    return porc ? v / 100 : v;
  }
  function entero(txt, min, max, nombre) {
    var v = num(txt, nombre);
    if (!Number.isInteger(v) || v < min || v > max) {
      throw Error(nombre + t(': debe ser un número entero entre ', ': ha de ser un nombre enter entre ', ': must be a whole number from ') +
        min + t(' y ', ' i ', ' to ') + max + '.');
    }
    return v;
  }
  function prob(txt, nombre) {
    var v = num(txt, nombre);
    if (v < 0 || v > 1) {
      throw Error(nombre + t(': una probabilidad está entre 0 y 1.', ': una probabilitat està entre 0 i 1.', ': a probability is between 0 and 1.'));
    }
    return v;
  }
  function lista(txt, nombre) {
    var s = String(txt || '').trim();
    var trozos = COMA ? s.split(/\s*;\s*|,\s+|\s+/) : s.split(/[;,\s]+/);
    trozos = trozos.filter(function (x) { return x !== ''; });
    if (!trozos.length) throw Error(nombre + t(': la lista está vacía.', ': la llista és buida.', ': the list is empty.'));
    return trozos.map(function (x) { return num(x, nombre); });
  }
  /* escribe un número en un control, con el separador del idioma */
  function escribe(x) { return COMA ? String(x).replace(/\./g, ',') : String(x); }

  /* ------------------------------------------------------------------
     2 · matemáticas: binomial y normal
     ------------------------------------------------------------------ */
  var LF = [0, 0];
  function lfact(n) {
    for (var i = LF.length; i <= n; i++) LF[i] = LF[i - 1] + Math.log(i);
    return LF[n];
  }
  function comb(n, r) {
    if (r < 0 || r > n) return 0;
    if (r > n - r) r = n - r;
    var c = 1;
    for (var i = 1; i <= r; i++) c = c * (n - r + i) / i;
    return Math.round(c);
  }
  function binom(n, r, p) {
    if (r < 0 || r > n) return 0;
    if (p === 0) return r === 0 ? 1 : 0;
    if (p === 1) return r === n ? 1 : 0;
    return Math.exp(lfact(n) - lfact(r) - lfact(n - r) + r * Math.log(p) + (n - r) * Math.log(1 - p));
  }
  function binomSuma(n, p, a, b) {
    var s = 0;
    for (var i = Math.max(0, a); i <= Math.min(n, b); i++) s += binom(n, i, p);
    return Math.min(1, s);
  }
  /* función de distribución de N(0,1), algoritmo de West (precisión de máquina) */
  function Phi(x) {
    var z = Math.abs(x), c = 0, e, n, d, f;
    if (z <= 37) {
      e = Math.exp(-z * z / 2);
      if (z < 7.07106781186547) {
        n = 3.52624965998911e-2 * z + 0.700383064443688;
        n = n * z + 6.37396220353165; n = n * z + 33.912866078383; n = n * z + 112.079291497871;
        n = n * z + 221.213596169931; n = n * z + 220.206867912376;
        d = 8.83883476483184e-2 * z + 1.75566716318264;
        d = d * z + 16.064177579207; d = d * z + 86.7807322029461; d = d * z + 296.564248779674;
        d = d * z + 637.333633378831; d = d * z + 793.826512519948; d = d * z + 440.413735824752;
        c = e * n / d;
      } else {
        f = z + 0.65; f = z + 4 / f; f = z + 3 / f; f = z + 2 / f; f = z + 1 / f;
        c = e / (f * 2.506628274631);
      }
    }
    return x > 0 ? 1 - c : c;
  }
  /* valor que da la tabla: z con dos decimales, resultado con cuatro */
  function tabZ(z) {
    var a = red(Math.abs(z), 2), v = red(Phi(a), 4);
    return z < 0 && a !== 0 ? red(1 - v, 4) : v;
  }
  /* búsqueda inversa en la tabla para p >= 0,5 */
  function invTab(p) {
    var best = 9, zs = [];
    for (var i = 0; i <= 399; i++) {
      var d = Math.abs(red(Phi(i / 100), 4) - p);
      if (d < best - 1e-9) { best = d; zs = [i]; }
      else if (Math.abs(d - best) <= 1e-9) zs.push(i);
    }
    var a = zs[0], b = zs[zs.length - 1];
    /* dos valores vecinos igual de cerca: se toma el punto medio (1,645) */
    if (zs.length > 1 && b - a === 1 && red(Phi(a / 100), 4) !== red(Phi(b / 100), 4)) return (a + b) / 200;
    return a / 100;
  }
  function dens(x, mu, s) {
    var z = (x - mu) / s;
    return Math.exp(-z * z / 2) / (s * Math.sqrt(2 * Math.PI));
  }

  /* ------------------------------------------------------------------
     3 · dibujo SVG
     ------------------------------------------------------------------ */
  var COL = { azul: '#1a6fc4', naranja: '#e07b00', verde: '#2e7d32', rojo: '#c0392b',
              gris: '#aab6c3', eje: '#5b6774', texto: '#26313d', suave: '#dbe8f6' };
  function sx(x, y, s, o) {
    o = o || {};
    return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (o.size || 18) +
      '" text-anchor="' + (o.anchor || 'middle') + '" fill="' + (o.fill || COL.texto) + '"' +
      (o.weight ? ' font-weight="' + o.weight + '"' : '') + '>' + s + '</text>';
  }
  function sl(x1, y1, x2, y2, c, w, dash) {
    return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) +
      '" stroke="' + (c || COL.eje) + '" stroke-width="' + (w || 1.5) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + '/>';
  }
  function sr(x, y, w, h, fill, extra) {
    return '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + Math.max(0, w).toFixed(1) +
      '" height="' + Math.max(0, h).toFixed(1) + '" fill="' + fill + '" ' + (extra || '') + '/>';
  }
  /* Ancho (en píxeles) con el que se dibujan las figuras: lo fija shell() antes
     de cada cálculo, para que el texto del SVG se lea igual en móvil y en PC. */
  var ANCHO = 760;
  function figura(cuerpo, W, H, alt, pie) {
    return '<figure class="ap-fig ap-fig-ancha"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' +
      esc(alt) + '">' + cuerpo + '</svg>' + (pie ? '<figcaption class="ap-figcap">' + pie + '</figcaption>' : '') + '</figure>';
  }

  /* diagrama de barras. spec: {xs, ys, mark(i) -> bool, series2, curve, mu, alt, pie} */
  function barras(spec) {
    var W = ANCHO, H = 360, L = 58, Rr = 16, T = 22, B = 48;
    var xs = spec.xs, ys = spec.ys, n = xs.length;
    var max = Math.max.apply(null, ys.concat(spec.series2 || []));
    if (spec.curve) xs.forEach(function (x) { max = Math.max(max, spec.curve(x)); });
    max = max > 0 ? max * 1.12 : 1;
    var paso = (W - L - Rr) / n;
    var X = function (i) { return L + paso * (i + 0.5); };
    var Y = function (v) { return H - B - v / max * (H - T - B); };
    var b = '';
    for (var g = 0; g <= 4; g++) {
      var v = max * g / 4;
      b += sl(L, Y(v), W - Rr, Y(v), '#e3e8ee', 1);
      b += sx(L - 8, Y(v) + 5, nu(v, max < 0.05 ? 3 : 2), { size: 15, anchor: 'end', fill: COL.eje });
    }
    var bw = Math.max(1, Math.min(56, paso * (spec.series2 ? 0.36 : 0.66)));
    var largo = Math.max.apply(null, xs.map(function (x) { return String(nu(x, 2)).length; }));
    var cada = Math.max(1, Math.ceil(n / Math.max(4, Math.floor((W - L - Rr) / (largo * 9 + 9)))));
    for (var i = 0; i < n; i++) {
      var on = spec.mark ? spec.mark(i) : true;
      var dx = spec.series2 ? -bw : -bw / 2;
      b += sr(X(i) + dx, Y(ys[i]), bw, H - B - Y(ys[i]), on ? COL.azul : COL.gris);
      if (spec.series2) b += sr(X(i), Y(spec.series2[i]), bw, H - B - Y(spec.series2[i]), COL.naranja);
      if (n <= 11 && !spec.series2 && paso >= 34) b += sx(X(i), Y(ys[i]) - 6, nu(ys[i], paso >= 46 ? 4 : 3), { size: paso >= 46 ? 15 : 12 });
      if (i % cada === 0) b += sx(X(i), H - B + 22, nu(xs[i], 2), { size: 16 });
    }
    if (spec.curve) {
      var pts = [];
      for (var j = 0; j <= 240; j++) {
        var idx = -0.5 + n * j / 240;
        var x = xs[0] + idx;
        pts.push((L + paso * (idx + 0.5)).toFixed(1) + ',' + Y(spec.curve(x)).toFixed(1));
      }
      b += '<polyline fill="none" stroke="' + COL.rojo + '" stroke-width="3" points="' + pts.join(' ') + '"/>';
    }
    if (spec.mu !== undefined && spec.mu >= xs[0] && spec.mu <= xs[n - 1]) {
      var i0 = 0;
      while (i0 < n - 2 && xs[i0 + 1] <= spec.mu) i0++;
      var pos = n > 1 ? X(i0) + (spec.mu - xs[i0]) / (xs[i0 + 1] - xs[i0]) * paso : X(0);
      b += sl(pos, T, pos, H - B, COL.rojo, 2, '7 5');
      b += sx(Math.max(L + 34, Math.min(W - 38, pos)), T - 6, 'μ = ' + nu(spec.mu, 2), { size: 16, fill: COL.rojo, weight: 700 });
    }
    b += sl(L, H - B, W - Rr, H - B, COL.eje, 1.8);
    b += sx((L + W - Rr) / 2, H - 6, spec.ejeX || 'x', { size: 16, fill: COL.eje });
    return figura(b, W, H, spec.alt, spec.pie);
  }

  /* curva continua con un área sombreada.
     spec: {f, x0, x1, a, b, ticks:[{x,l,l2}], alt, pie, curvas:[{f,color}], ymax, vlineas} */
  function curva(spec) {
    var W = ANCHO, H = spec.H || 320, L = 24, Rr = 24, T = 22, B = spec.ticks2 ? 66 : 46;
    var x0 = spec.x0, x1 = spec.x1, N = 300, max = 0, i, x;
    var todas = [{ f: spec.f, color: COL.azul }].concat(spec.curvas || []);
    todas.forEach(function (c) {
      for (var j = 0; j <= N; j++) max = Math.max(max, c.f(x0 + (x1 - x0) * j / N));
    });
    if (spec.ymax) max = spec.ymax;
    max *= 1.12;
    var X = function (v) { return L + (v - x0) / (x1 - x0) * (W - L - Rr); };
    var Y = function (v) { return H - B - v / max * (H - T - B); };
    var b = '';
    (spec.areas || (spec.a !== undefined ? [[spec.a, spec.b]] : [])).forEach(function (ar, q) {
      var a = Math.max(x0, ar[0]), z = Math.min(x1, ar[1]);
      if (z <= a) return;
      var p = X(a).toFixed(1) + ',' + Y(0).toFixed(1) + ' ';
      for (var j = 0; j <= 160; j++) {
        var v = a + (z - a) * j / 160;
        p += X(v).toFixed(1) + ',' + Y(spec.f(v)).toFixed(1) + ' ';
      }
      p += X(z).toFixed(1) + ',' + Y(0).toFixed(1);
      b += '<polygon fill="' + (ar[2] || (q ? '#f6c98a' : '#9cc3ee')) + '" points="' + p + '"/>';
    });
    todas.forEach(function (c) {
      var pts = [];
      for (i = 0; i <= N; i++) { x = x0 + (x1 - x0) * i / N; pts.push(X(x).toFixed(1) + ',' + Y(c.f(x)).toFixed(1)); }
      b += '<polyline fill="none" stroke="' + c.color + '" stroke-width="3" points="' + pts.join(' ') + '"/>';
    });
    b += sl(L, Y(0), W - Rr, Y(0), COL.eje, 1.8);
    var previos = [];
    (spec.ticks || []).forEach(function (tk) {
      if (tk.x < x0 - 1e-9 || tk.x > x1 + 1e-9) return;
      var px = X(tk.x);
      /* media anchura aproximada de la etiqueta, para no solaparlas ni cortarlas */
      var medio = String(tk.l).length * 4.3;
      var tx = Math.max(medio + 1, Math.min(W - medio - 1, px));
      b += sl(px, Y(0), px, Y(0) + 7, COL.eje, 1.5);
      if (tk.linea) b += sl(px, Y(0), px, Y(spec.f(tk.x)), COL.eje, 1.2, '5 4');
      var bajo = previos.some(function (q) { return Math.abs(q.x - tx) < q.m + medio + 6; });
      b += sx(tx, Y(0) + (bajo ? 42 : 24), tk.l, { size: 16, weight: tk.w });
      if (tk.l2) b += sx(px, Y(0) + 44, tk.l2, { size: 15, fill: COL.naranja, weight: 700 });
      if (!bajo) previos.push({ x: tx, m: medio });
    });
    return figura(b, W, H, spec.alt, spec.pie);
  }

  /* ------------------------------------------------------------------
     4 · armazón común de los applets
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
        var pinta = function () { live.textContent = escribe(el.value); };
        el.addEventListener('input', pinta);
        lab.appendChild(el); lab.appendChild(live);
        el._pinta = pinta; pinta();
      } else {
        el = document.createElement('input');
        el.type = 'text';
        el.value = f.value === undefined ? '' : escribe(f.value);
        if (f.inputmode) el.setAttribute('inputmode', f.inputmode);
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
      ANCHO = w ? Math.max(240, Math.min(760, w - 42)) : 760;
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
    /* si cambia el ancho (giro del móvil, bloque que se despliega) se redibuja */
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
  function tabla(cab, filas, clase) {
    var h = '<div class="ap-tblwrap"><table class="ap-tbl ap-prob ' + (clase || '') + '"><thead><tr>';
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

  /* ------------------------------------------------------------------
     5 · cuestionario genérico: cada caso con sus botones de respuesta
     ------------------------------------------------------------------ */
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
        var r = extra.r[i];
        var cuerpo = '<p>' + c.q + '</p><div class="ap-quiz-botones">' + opciones.map(function (o, j) {
          var cls = 'ap-chip' + (r === j ? (j === c.ok ? ' ap-bien' : ' ap-mal') : '');
          return '<button type="button" class="' + cls + '" data-caso="' + i + '" data-op="' + j + '" aria-pressed="' + (r === j) + '">' + o + '</button>';
        }).join('') + '</div>';
        if (r !== undefined) {
          cuerpo += r === c.ok
            ? bien('<b>' + t('Correcto.', 'Correcte.', 'Correct.') + '</b> ' + c.por)
            : mal(t('No. Vuelve a pensarlo y prueba la otra respuesta.',
                    'No. Torna-hi i prova l’altra resposta.',
                    'No. Think again and try the other answer.'));
        }
        h += tarjeta(t('Caso ', 'Cas ', 'Case ') + (i + 1), cuerpo);
      });
      return h;
    });
    api.out.addEventListener('click', function (ev) {
      var b = ev.target.closest('button[data-caso]');
      if (!b) return;
      var i = b.getAttribute('data-caso'), j = b.getAttribute('data-op');
      api.extra.r[i] = Number(j);
      api.run();
      var nuevo = api.out.querySelector('button[data-caso="' + i + '"][data-op="' + j + '"]');
      if (nuevo) nuevo.focus({ preventScroll: true });
    });
  }

  /* ==================================================================
     5.1 · ¿discreta o continua?
     ================================================================== */
  R.tipoVariable = function (node) {
    var D = 0, C = 1;
    quiz(node, t('¿Discreta o continua?', 'Discreta o contínua?', 'Discrete or continuous?'),
      t('Lee cada variable y decide. La pregunta que ayuda siempre es: <b>¿se cuenta o se mide?</b>',
        'Llegeix cada variable i decideix. La pregunta que sempre ajuda és: <b>es compta o es mesura?</b>',
        'Read each variable and decide. The question that always helps is: <b>do you count it or measure it?</b>'),
      [t('Discreta', 'Discreta', 'Discrete'), t('Continua', 'Contínua', 'Continuous')],
      [
        { q: t('Número de mensajes que recibes en una hora.', 'Nombre de missatges que reps en una hora.', 'Number of messages you get in one hour.'),
          ok: D, por: t('Se cuentan: 0, 1, 2, …', 'Es compten: 0, 1, 2, …', 'You count them: 0, 1, 2, …') },
        { q: t('Tiempo que esperas el autobús.', 'Temps que esperes l’autobús.', 'Time you wait for the bus.'),
          ok: C, por: t('Se mide y puede tomar cualquier valor de un intervalo.', 'Es mesura i pot prendre qualsevol valor d’un interval.', 'It is measured and can take any value in an interval.') },
        { q: t('Número de lanzamientos de un dado hasta sacar un 6.', 'Nombre de llançaments d’un dau fins a treure un 6.', 'Number of die rolls until you get a 6.'),
          ok: D, por: t('Puede tomar infinitos valores (1, 2, 3, …), pero son valores separados que se cuentan.', 'Pot prendre infinits valors (1, 2, 3, …), però són valors separats que es compten.', 'It can take infinitely many values (1, 2, 3, …), but they are separate values you can count.') },
        { q: t('Peso de un recién nacido.', 'Pes d’un nadó.', 'Weight of a newborn baby.'),
          ok: C, por: t('Se mide.', 'Es mesura.', 'It is measured.') },
        { q: t('Suma de los pesos de 3 estudiantes.', 'Suma dels pesos de 3 estudiants.', 'Total weight of 3 students.'),
          ok: C, por: t('Sumar medidas sigue dando cualquier valor de un intervalo.', 'La suma de mesures continua podent ser qualsevol valor d’un interval.', 'A sum of measurements can still be any value in an interval.') },
        { q: t('Media de asignaturas aprobadas por 3 estudiantes.', 'Mitjana d’assignatures aprovades per 3 estudiants.', 'Mean number of subjects passed by 3 students.'),
          ok: D, por: t('Solo puede tomar un número finito de valores: 0, 1/3, 2/3, 1, … Tener decimales no la hace continua.', 'Només pot prendre un nombre finit de valors: 0, 1/3, 2/3, 1, … Que tingui decimals no la fa contínua.', 'It can only take finitely many values: 0, 1/3, 2/3, 1, … Having decimals does not make it continuous.') },
        { q: t('Nota de un examen con dos decimales.', 'Nota d’un examen amb dos decimals.', 'Exam mark given to two decimal places.'),
          ok: D, por: t('En rigor es discreta (de 0,00 a 10,00 hay 1001 valores), aunque en la práctica se suele tratar como continua.', 'En rigor és discreta (de 0,00 a 10,00 hi ha 1001 valors), tot i que a la pràctica se sol tractar com a contínua.', 'Strictly speaking it is discrete (there are 1001 values from 0.00 to 10.00), although in practice it is often treated as continuous.') },
        { q: t('Perímetro craneal de una persona.', 'Perímetre cranial d’una persona.', 'Head circumference of a person.'),
          ok: C, por: t('Se mide: entre dos medidas siempre cabe otra.', 'Es mesura: entre dues mesures sempre n’hi cap una altra.', 'It is measured: between two measurements there is always another one.') }
      ]);
  };

  /* ==================================================================
     5.2 · función de probabilidad, F, media y desviación típica
     ================================================================== */
  R.funcionProbabilidad = function (node) {
    var E = [
      [t('Tres monedas', 'Tres monedes', 'Three coins'), '0; 1; 2; 3', '1/8; 3/8; 3/8; 1/8', 1, 2],
      [t('Un dado', 'Un dau', 'One die'), '1; 2; 3; 4; 5; 6', '1/6; 1/6; 1/6; 1/6; 1/6; 1/6', 2, 4],
      [t('Ejercicio 1, 3, 4', 'Exercici 1, 3, 4', 'Exercise 1, 3, 4'), '1; 3; 4', '0.3; 0.4; 0.3', 3, 4],
      [t('Averías de una máquina', 'Avaries d’una màquina', 'Machine breakdowns'), '0; 1; 2; 3; 4', '0.35; 0.30; 0.20; 0.10; 0.05', 2, 4],
      [t('Juego A', 'Joc A', 'Game A'), '4; 5; 6', '0.25; 0.5; 0.25', 5, 6],
      [t('Juego B', 'Joc B', 'Game B'), '1; 5; 9', '0.25; 0.5; 0.25', 5, 9],
      [t('Tabla con un error', 'Taula amb un error', 'Table with a mistake'), '0; 1; 2; 3', '0.2; 0.3; 0.5; 0.1', 1, 2]
    ];
    function pon(e) {
      return function (ctl) {
        ctl.x.value = escribe(e[1]); ctl.p.value = escribe(e[2]); ctl.a.value = e[3]; ctl.b.value = e[4];
      };
    }
    shell(node, t('Función de probabilidad paso a paso', 'Funció de probabilitat pas a pas', 'Probability function step by step'),
      t('Escribe los valores $x_i$ y sus probabilidades $p_i$ separados por punto y coma. El applet comprueba que la suma es 1, dibuja las barras y la función de distribución y calcula $\\mu$, $\\sigma$ y $P(a\\le X\\le b)$.',
        'Escriu els valors $x_i$ i les probabilitats $p_i$ separats per punt i coma. L’applet comprova que la suma és 1, dibuixa les barres i la funció de distribució i calcula $\\mu$, $\\sigma$ i $P(a\\le X\\le b)$.',
        'Type the values $x_i$ and their probabilities $p_i$ separated by semicolons. The applet checks that they add up to 1, draws the bars and the cumulative distribution function, and works out $\\mu$, $\\sigma$ and $P(a\\le X\\le b)$.'),
      [
        { id: 'x', label: t('Valores', 'Valors', 'Values') + ' $x_i$', value: E[0][1] },
        { id: 'p', label: t('Probabilidades', 'Probabilitats', 'Probabilities') + ' $p_i$', value: E[0][2] },
        { id: 'a', label: '$a$', value: 1 },
        { id: 'b', label: '$b$', value: 2 },
        { type: 'presets', list: E.map(function (e) { return { label: e[0], apply: pon(e) }; }) }
      ],
      function (v) {
        var x = lista(v.x, t('Valores', 'Valors', 'Values'));
        var p = lista(v.p, t('Probabilidades', 'Probabilitats', 'Probabilities'));
        if (x.length !== p.length) throw Error(t('Tiene que haber tantas probabilidades como valores.', 'Hi ha d’haver tantes probabilitats com valors.', 'There must be as many probabilities as values.'));
        if (x.length > 14) throw Error(t('Usa como máximo 14 valores.', 'Fes servir com a màxim 14 valors.', 'Use at most 14 values.'));
        for (var i = 0; i < x.length; i++) {
          if (i && x[i] <= x[i - 1]) throw Error(t('Escribe los valores de menor a mayor y sin repetirlos.', 'Escriu els valors de menor a major i sense repetir-los.', 'Type the values from smallest to largest, without repeats.'));
          if (p[i] < 0 || p[i] > 1) throw Error(t('Cada probabilidad debe estar entre 0 y 1.', 'Cada probabilitat ha d’estar entre 0 i 1.', 'Each probability must be between 0 and 1.'));
        }
        var S = p.reduce(function (s, q) { return s + q; }, 0);
        if (Math.abs(S - 1) > 0.0015) {
          return mal('$\\sum p_i = ' + k(S, 4) + ' \\neq 1$. ' +
            t('Esto no es una función de probabilidad: antes de calcular nada hay que corregir la tabla.',
              'Això no és una funció de probabilitat: abans de calcular res cal corregir la taula.',
              'This is not a probability function: fix the table before calculating anything.'));
        }
        var mu = 0, s2 = 0, F = 0, Fs = [], filas = [];
        x.forEach(function (xi, i) { mu += xi * p[i]; s2 += xi * xi * p[i]; });
        var sum2 = s2;
        s2 = Math.max(0, sum2 - mu * mu);
        x.forEach(function (xi, i) {
          F += p[i]; Fs.push(F);
          filas.push([nu(xi, 4), nu(p[i], 4), nu(F, 4), nu(xi * p[i], 4), nu(xi * xi * p[i], 4)]);
        });
        filas.push({ clase: 'ap-tot', celdas: ['Σ', nu(S, 3), '—', nu(mu, 4), nu(sum2, 4)] });
        var a = num(v.a, 'a'), b = num(v.b, 'b');
        if (a > b) throw Error(t('Hace falta que a ≤ b.', 'Cal que a ≤ b.', 'You need a ≤ b.'));
        var pab = 0, terminos = [];
        x.forEach(function (xi, i) { if (xi >= a && xi <= b) { pab += p[i]; terminos.push(k(p[i], 4)); } });

        /* escalera de F */
        var W = ANCHO, H = 260, L = 58, Rr = 16, T = 16, B = 36;
        var min = x[0], max = x[x.length - 1], m = Math.max(1, (max - min) * 0.12);
        var X = function (q) { return L + (q - (min - m)) / (max - min + 2 * m) * (W - L - Rr); };
        var Y = function (q) { return H - B - q * (H - T - B); };
        var g = '';
        [0, 0.25, 0.5, 0.75, 1].forEach(function (q) {
          g += sl(L, Y(q), W - Rr, Y(q), '#e3e8ee', 1) + sx(L - 8, Y(q) + 5, nu(q, 2), { size: 15, anchor: 'end', fill: COL.eje });
        });
        g += sl(L, Y(0), X(x[0]), Y(0), COL.azul, 4);
        x.forEach(function (xi, i) {
          var fin = i + 1 < x.length ? X(x[i + 1]) : W - Rr;
          var antes = i ? Fs[i - 1] : 0;
          g += sl(X(xi), Y(antes), X(xi), Y(Fs[i]), COL.gris, 1.5, '5 4');
          g += sl(X(xi), Y(Fs[i]), fin, Y(Fs[i]), COL.azul, 4);
          g += '<circle cx="' + X(xi) + '" cy="' + Y(antes) + '" r="5" fill="#fff" stroke="' + COL.azul + '" stroke-width="2"/>';
          g += '<circle cx="' + X(xi) + '" cy="' + Y(Fs[i]) + '" r="5" fill="' + COL.azul + '"/>';
          g += sx(X(xi), H - 10, nu(xi, 2), { size: 16 });
        });
        g += sl(L, Y(0), W - Rr, Y(0), COL.eje, 1.5);

        return bien('$\\sum p_i = 1$: ' + t('es una función de probabilidad válida.', 'és una funció de probabilitat vàlida.', 'this is a valid probability function.')) +
          tabla(['$x_i$', '$p_i$', '$F(x_i)$', '$x_i\\,p_i$', '$x_i^2\\,p_i$'], filas) +
          KD('\\mu=\\sum x_i p_i=' + k(mu, 4) + '\\qquad \\sigma^2=\\sum x_i^2p_i-\\mu^2=' + k(sum2, 4) + '-' + k(mu, 4) + '^2=' + k(s2, 4) + '\\qquad\\sigma=' + k(Math.sqrt(s2), 4)) +
          resultado(nu(pab, 4), 'P(' + nu(a) + ' ≤ X ≤ ' + nu(b) + ')') +
          nota(terminos.length
            ? t('Se suman las probabilidades de los valores que están en el intervalo: ', 'Se sumen les probabilitats dels valors que són a l’interval: ', 'Add the probabilities of the values inside the interval: ') + '$' + terminos.join('+') + '=' + k(pab, 4) + '$.'
            : t('Ningún valor de la variable está en ese intervalo.', 'Cap valor de la variable no és en aquest interval.', 'No value of the variable lies in that interval.')) +
          barras({ xs: x, ys: p, mark: function (i) { return x[i] >= a && x[i] <= b; }, mu: mu,
            alt: t('Diagrama de barras de la función de probabilidad', 'Diagrama de barres de la funció de probabilitat', 'Bar chart of the probability function'),
            pie: t('Función de probabilidad. En azul, los valores entre a y b; la línea roja marca la media.', 'Funció de probabilitat. En blau, els valors entre a i b; la línia vermella marca la mitjana.', 'Probability function. In blue, the values from a to b; the red line marks the mean.') }) +
          figura(g, W, H, t('Gráfica escalonada de la función de distribución', 'Gràfica esglaonada de la funció de distribució', 'Step graph of the cumulative distribution function'),
            t('Función de distribución F(x) = P(X ≤ x): sube un escalón de altura pᵢ en cada valor.', 'Funció de distribució F(x) = P(X ≤ x): puja un esglaó d’alçada pᵢ a cada valor.', 'Cumulative distribution function F(x) = P(X ≤ x): it climbs a step of height pᵢ at each value.'));
      });
  };

  /* ==================================================================
     5.2 · ley de los grandes números
     ================================================================== */
  R.grandesNumeros = function (node) {
    var EXP = {
      moneda: { xs: [0, 1], ps: [0.5, 0.5], tira: function () { return Math.random() < 0.5 ? 0 : 1; },
                eje: t('número de caras en una tirada', 'nombre de cares en un llançament', 'number of heads in one toss') },
      dado: { xs: [1, 2, 3, 4, 5, 6], ps: [1, 1, 1, 1, 1, 1].map(function (q) { return q / 6; }),
              tira: function () { return 1 + Math.floor(Math.random() * 6); },
              eje: t('puntuación', 'puntuació', 'score') },
      dos: { xs: [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12], ps: [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1].map(function (q) { return q / 36; }),
             tira: function () { return 2 + Math.floor(Math.random() * 6) + Math.floor(Math.random() * 6); },
             eje: t('suma de los dos dados', 'suma dels dos daus', 'sum of the two dice') }
    };
    function tirar(n) {
      return function (ctl, extra) {
        var e = EXP[ctl.exp.value];
        if ((extra.N || 0) + n > 1000000) return;
        for (var i = 0; i < n; i++) extra.f[e.tira() - e.xs[0]]++;
        extra.N += n;
      };
    }
    shell(node, t('La ley de los grandes números', 'La llei dels grans nombres', 'The law of large numbers'),
      t('Lanza muchas veces y compara la frecuencia relativa (azul) con la probabilidad teórica (naranja). Empieza con 10 lanzamientos y ve añadiendo.',
        'Llança moltes vegades i compara la freqüència relativa (blau) amb la probabilitat teòrica (taronja). Comença amb 10 llançaments i ves-ne afegint.',
        'Toss or roll many times and compare the relative frequency (blue) with the theoretical probability (orange). Start with 10 trials and keep adding.'),
      [
        { id: 'exp', label: t('Experimento', 'Experiment', 'Experiment'), type: 'select', value: 'dado', options: [
          { value: 'moneda', label: t('Lanzar una moneda', 'Llançar una moneda', 'Toss a coin') },
          { value: 'dado', label: t('Lanzar un dado', 'Llançar un dau', 'Roll a die') },
          { value: 'dos', label: t('Sumar dos dados', 'Sumar dos daus', 'Add two dice') }] },
        { type: 'boton', label: '+10', onClick: tirar(10) },
        { type: 'boton', label: '+100', onClick: tirar(100) },
        { type: 'boton', label: '+1000', onClick: tirar(1000) },
        { type: 'boton', label: '+10000', onClick: tirar(10000) },
        { type: 'boton', label: t('Reiniciar', 'Reinicia', 'Reset'), onClick: function (c, extra) { extra.exp = null; } }
      ],
      function (v, ctl, extra) {
        var e = EXP[v.exp];
        if (extra.exp !== v.exp) { extra.exp = v.exp; extra.f = e.xs.map(function () { return 0; }); extra.N = 0; }
        var h = e.xs.map(function (x, i) { return extra.N ? extra.f[i] / extra.N : 0; });
        var dif = extra.N ? Math.max.apply(null, h.map(function (q, i) { return Math.abs(q - e.ps[i]); })) : null;
        var mh = 0; e.xs.forEach(function (x, i) { mh += x * h[i]; });
        var mp = 0; e.xs.forEach(function (x, i) { mp += x * e.ps[i]; });
        return kvs([[t('Lanzamientos', 'Llançaments', 'Trials'), String(extra.N)],
                    [t('Media observada', 'Mitjana observada', 'Observed mean'), extra.N ? nf(mh, 3) : '—'],
                    [t('Media teórica μ', 'Mitjana teòrica μ', 'Theoretical mean μ'), nf(mp, 3)],
                    [t('Mayor diferencia', 'Diferència més gran', 'Largest gap'), dif === null ? '—' : nf(dif, 4)]]) +
          barras({ xs: e.xs, ys: h, series2: e.ps, ejeX: e.eje,
            alt: t('Frecuencias relativas frente a probabilidades', 'Freqüències relatives davant de probabilitats', 'Relative frequencies against probabilities'),
            pie: '<span class="ap-sw" style="background:#1a6fc4"></span>' + t('frecuencia relativa', 'freqüència relativa', 'relative frequency') +
                 ' &nbsp; <span class="ap-sw" style="background:#e07b00"></span>' + t('probabilidad', 'probabilitat', 'probability') }) +
          tabla([t('Valor', 'Valor', 'Value'), t('Veces', 'Vegades', 'Count'), '$h_i$', '$p_i$'],
            e.xs.map(function (x, i) { return [String(x), String(extra.f[i]), nf(h[i], 4), nf(e.ps[i], 4)]; }));
      });
  };

  /* ==================================================================
     5.3 · ¿es binomial?
     ================================================================== */
  R.binomialCheck = function (node) {
    var SI = 0, NO = 1;
    quiz(node, t('¿Es binomial?', 'És binomial?', 'Is it binomial?'),
      t('Antes de usar la fórmula hay que comprobar las cuatro condiciones: dos resultados, $n$ fijado, $p$ constante e independencia.',
        'Abans de fer servir la fórmula cal comprovar les quatre condicions: dos resultats, $n$ fixat, $p$ constant i independència.',
        'Before using the formula, check the four conditions: two outcomes, fixed $n$, constant $p$ and independence.'),
      [t('Sí, es binomial', 'Sí, és binomial', 'Yes, binomial'), t('No lo es', 'No ho és', 'Not binomial')],
      [
        { q: t('Lanzar una moneda 10 veces y contar las caras.', 'Llançar una moneda 10 vegades i comptar les cares.', 'Toss a coin 10 times and count the heads.'),
          ok: SI, por: '$B(10;\\,' + k(0.5) + ')$: ' + t('cumple las cuatro condiciones.', 'compleix les quatre condicions.', 'all four conditions hold.') },
        { q: t('Lanzar 15 veces un dado y contar los cuatros.', 'Llançar 15 vegades un dau i comptar els quatres.', 'Roll a die 15 times and count the fours.'),
          ok: SI, por: '$B(15;\\,1/6)$: ' + t('las tiradas son independientes.', 'les tirades són independents.', 'the rolls are independent.') },
        { q: t('Sacar 5 cartas <b>con</b> devolución y contar los oros.', 'Treure 5 cartes <b>amb</b> devolució i comptar els oros.', 'Draw 5 cards <b>with</b> replacement from a Spanish deck and count the coins suit.'),
          ok: SI, por: '$B(5;\\,' + k(0.25) + ')$: ' + t('al devolver la carta, $p$ no cambia.', 'en tornar la carta, $p$ no canvia.', 'as the card goes back, $p$ does not change.') },
        { q: t('Sacar 5 cartas <b>sin</b> devolución y contar los oros.', 'Treure 5 cartes <b>sense</b> devolució i comptar els oros.', 'Draw 5 cards <b>without</b> replacement and count the coins suit.'),
          ok: NO, por: t('$p$ cambia en cada extracción y las pruebas no son independientes.', '$p$ canvia a cada extracció i les proves no són independents.', '$p$ changes with every draw and the trials are not independent.') },
        { q: t('Lanzar un dado hasta que salga un 6.', 'Llançar un dau fins que surti un 6.', 'Roll a die until a 6 comes up.'),
          ok: NO, por: t('El número de pruebas $n$ no está fijado.', 'El nombre de proves $n$ no està fixat.', 'The number of trials $n$ is not fixed.') },
        { q: t('Elegir 20 piezas de un lote muy grande con un 3 % de defectuosas y contar las defectuosas.', 'Triar 20 peces d’un lot molt gran amb un 3 % de defectuoses i comptar les defectuoses.', 'Pick 20 parts from a very large batch with 3% faulty ones and count the faulty parts.'),
          ok: SI, por: t('Sí, de forma aproximada: $B(20;\\,0{,}03)$. Como el lote es muy grande, $p$ casi no cambia.', 'Sí, de manera aproximada: $B(20;\\,0{,}03)$. Com que el lot és molt gran, $p$ gairebé no canvia.', 'Yes, approximately: $B(20;\\,0.03)$. The batch is so large that $p$ hardly changes.') },
        { q: t('El 35 % de una ciudad fuma. Se elige al azar una muestra de 10 personas y se cuentan las que fuman.', 'El 35 % d’una ciutat fuma. Es tria a l’atzar una mostra de 10 persones i es compten les que fumen.', '35% of a city smokes. A random sample of 10 people is chosen and the smokers are counted.'),
          ok: SI, por: '$B(10;\\,' + k(0.35) + ')$: ' + t('en una ciudad, sacar 10 personas apenas cambia la proporción.', 'en una ciutat, treure 10 persones gairebé no canvia la proporció.', 'in a whole city, taking 10 people barely changes the proportion.') }
      ]);
  };

  /* ==================================================================
     5.3 · de dónde sale la fórmula: todos los caminos
     ================================================================== */
  R.arbolBinomial = function (node) {
    var EX = t('E', 'E', 'S'), FR = 'F';
    shell(node, t('Todos los caminos de la binomial', 'Tots els camins de la binomial', 'Every path in a binomial'),
      t('Elige el número de pruebas $n$, los éxitos $k$ que buscas y la probabilidad de éxito $p$. Verás todos los órdenes posibles de éxitos (<b>E</b>) y fracasos (<b>F</b>).',
        'Tria el nombre de proves $n$, els èxits $k$ que busques i la probabilitat d’èxit $p$. Veuràs tots els ordres possibles d’èxits (<b>E</b>) i fracassos (<b>F</b>).',
        'Choose the number of trials $n$, the number of successes $k$ you want and the success probability $p$. You will see every possible order of successes (<b>S</b>) and failures (<b>F</b>).'),
      [
        { id: 'n', label: '$n$', type: 'range', min: 1, max: 6, value: 5 },
        { id: 'k', label: '$k$', type: 'range', min: 0, max: 6, value: 3 },
        { id: 'p', label: '$p$', value: '1/6' },
        { type: 'presets', list: [
          { label: t('Tres seises en 5 tiradas', 'Tres sisos en 5 tirades', 'Three sixes in 5 rolls'), apply: preset({ n: 5, k: 3, p: '1/6' }) },
          { label: t('2 caras en 4 monedas', '2 cares en 4 monedes', '2 heads in 4 coins'), apply: preset({ n: 4, k: 2, p: '0.5' }) }] }
      ],
      function (v, ctl) {
        var n = Number(v.n), r = Number(v.k), p = prob(v.p, 'p'), q = 1 - p;
        ctl.k.max = n;
        if (r > n) { r = n; ctl.k.value = n; ctl.k._pinta(); }
        var chips = '';
        for (var m = 0; m < Math.pow(2, n); m++) {
          var s = '', c = 0;
          for (var i = n - 1; i >= 0; i--) { var fallo = (m >> i) & 1; s += fallo ? FR : EX; if (!fallo) c++; }
          chips += '<span class="ap-tup' + (c === r ? ' ap-sel' : ' ap-out') + '">' + s + '</span>';
        }
        var cam = comb(n, r), uno = Math.pow(p, r) * Math.pow(q, n - r);
        return '<div class="ap-tuplas">' + chips + '</div>' +
          kvs([[t('Órdenes posibles en total', 'Ordres possibles en total', 'Possible orders in total'), String(Math.pow(2, n))],
               [t('Órdenes con k éxitos', 'Ordres amb k èxits', 'Orders with k successes'), String(cam)]]) +
          pasos([
            t('Hay tantos caminos como combinaciones:', 'Hi ha tants camins com combinacions:', 'The number of paths is a number of combinations:') + ' $\\displaystyle\\binom{' + n + '}{' + r + '}=' + cam + '$',
            t('Cada uno tiene la misma probabilidad:', 'Cadascun té la mateixa probabilitat:', 'Each one has the same probability:') + ' $p^{' + r + '}q^{' + (n - r) + '}=' + k(uno, 6) + '$',
            t('Se multiplica el número de caminos por la probabilidad de uno:', 'Es multiplica el nombre de camins per la probabilitat d’un:', 'Multiply the number of paths by the probability of one:')
          ]) +
          KD('P(X=' + r + ')=\\binom{' + n + '}{' + r + '}p^{' + r + '}q^{' + (n - r) + '}=' + cam + '\\cdot ' + k(uno, 6) + '' + ig(cam * uno, 4) + k(cam * uno, 4));
      });
  };

  /* ==================================================================
     5.3 · forma de la binomial
     ================================================================== */
  R.formaBinomial = function (node) {
    shell(node, t('La forma de la binomial', 'La forma de la binomial', 'The shape of the binomial'),
      t('Mueve $n$ y $p$ y observa dónde está la barra más alta y hacia qué lado se alarga la cola.',
        'Mou $n$ i $p$ i observa on és la barra més alta i cap a quin costat s’allarga la cua.',
        'Move $n$ and $p$ and watch where the tallest bar is and which side the tail stretches to.'),
      [
        { id: 'n', label: '$n$', type: 'range', min: 2, max: 60, value: 20 },
        { id: 'p', label: '$p$', type: 'range', min: 0.05, max: 0.95, step: 0.05, value: 0.1 },
        { type: 'presets', list: [
          { label: t('B(20; 0,1)', 'B(20; 0,1)', 'B(20, 0.1)'), apply: preset({ n: 20, p: 0.1 }) },
          { label: t('B(20; 0,5)', 'B(20; 0,5)', 'B(20, 0.5)'), apply: preset({ n: 20, p: 0.5 }) },
          { label: t('B(20; 0,9)', 'B(20; 0,9)', 'B(20, 0.9)'), apply: preset({ n: 20, p: 0.9 }) }] }
      ],
      function (v) {
        var n = Number(v.n), p = red(Number(v.p), 2), xs = [], ys = [], moda = 0;
        for (var i = 0; i <= n; i++) { xs.push(i); ys.push(binom(n, i, p)); if (ys[i] > ys[moda] + 1e-12) moda = i; }
        var forma = p === 0.5 ? t('Simétrica respecto del centro.', 'Simètrica respecte del centre.', 'Symmetric about the centre.')
          : p < 0.5 ? t('Asimétrica: la cola se alarga hacia la derecha (valores grandes).', 'Asimètrica: la cua s’allarga cap a la dreta (valors grans).', 'Skewed: the tail stretches to the right (large values).')
          : t('Asimétrica: la cola se alarga hacia la izquierda (valores pequeños).', 'Asimètrica: la cua s’allarga cap a l’esquerra (valors petits).', 'Skewed: the tail stretches to the left (small values).');
        return kvs([['μ = n·p', nu(n * p, 2)], ['σ', nf(Math.sqrt(n * p * (1 - p)), 2)],
                    [t('Valor más probable', 'Valor més probable', 'Most likely value'), String(moda)]]) +
          barras({ xs: xs, ys: ys, mu: n * p, mark: function (j) { return j === moda; },
            ejeX: t('número de éxitos', 'nombre d’èxits', 'number of successes'),
            alt: t('Diagrama de barras de la binomial', 'Diagrama de barres de la binomial', 'Bar chart of the binomial'),
            pie: t('En azul, la barra más alta.', 'En blau, la barra més alta.', 'The tallest bar is in blue.') }) +
          nota(forma);
      });
  };

  /* ==================================================================
     5.3 · calculadora binomial
     ================================================================== */
  R.binomial = function (node) {
    var E = [
      [t('Ausencias: nadie falta', 'Absències: no falta ningú', 'Absences: nobody is away'), 10, '0.05', 'eq', 0, 0],
      [t('Test de 8 preguntas: aprobar', 'Test de 8 preguntes: aprovar', '8-question test: pass'), 8, '0.2', 'ge', 4, 0],
      [t('Dardos: exactamente 3', 'Dards: exactament 3', 'Darts: exactly 3'), 8, '0.4', 'eq', 3, 0],
      [t('Menos de 8 en B(10; 0,6)', 'Menys de 8 en B(10; 0,6)', 'Fewer than 8 in B(10, 0.6)'), 10, '0.6', 'lt', 8, 0],
      [t('Bombillas: paquete devuelto', 'Bombetes: paquet retornat', 'Bulbs: pack returned'), 10, '0.01', 'ge', 2, 0],
      [t('B(100; 0,4) entre 35 y 45', 'B(100; 0,4) entre 35 i 45', 'B(100, 0.4) from 35 to 45'), 100, '0.4', 'between', 35, 45]
    ];
    function pon(e) { return preset({ n: e[1], p: e[2], tipo: e[3], a: e[4], b: e[5] }); }
    shell(node, t('Calculadora binomial', 'Calculadora binomial', 'Binomial calculator'),
      t('Escribe $n$ y $p$, elige cómo dice el enunciado la pregunta y observa qué barras se suman.',
        'Escriu $n$ i $p$, tria com fa la pregunta l’enunciat i observa quines barres se sumen.',
        'Type $n$ and $p$, choose how the question is worded and watch which bars are added up.'),
      [
        { id: 'n', label: '$n$', value: 8, inputmode: 'numeric' },
        { id: 'p', label: '$p$', value: '0.2' },
        { id: 'tipo', label: t('Pregunta', 'Pregunta', 'Question'), type: 'select', value: 'ge', options: [
          { value: 'eq', label: t('exactamente a  (X = a)', 'exactament a  (X = a)', 'exactly a  (X = a)') },
          { value: 'le', label: t('como máximo a  (X ≤ a)', 'com a màxim a  (X ≤ a)', 'at most a  (X ≤ a)') },
          { value: 'lt', label: t('menos de a  (X < a)', 'menys de a  (X < a)', 'fewer than a  (X < a)') },
          { value: 'ge', label: t('al menos a  (X ≥ a)', 'com a mínim a  (X ≥ a)', 'at least a  (X ≥ a)') },
          { value: 'gt', label: t('más de a  (X > a)', 'més de a  (X > a)', 'more than a  (X > a)') },
          { value: 'between', label: t('entre a y b, incluidos  (a ≤ X ≤ b)', 'entre a i b, inclosos  (a ≤ X ≤ b)', 'from a to b inclusive  (a ≤ X ≤ b)') }] },
        { id: 'a', label: '$a$', value: 4, inputmode: 'numeric' },
        { id: 'b', label: t('$b$ (solo «entre»)', '$b$ (només «entre»)', '$b$ (only “from … to”)'), value: 6, inputmode: 'numeric' },
        { type: 'presets', list: E.map(function (e) { return { label: e[0], apply: pon(e) }; }) }
      ],
      function (v, ctl) {
        var n = entero(v.n, 1, 1000, 'n'), p = prob(v.p, 'p');
        var a = entero(v.a, 0, n, 'a'), b = a;
        ctl.b.parentNode.style.display = v.tipo === 'between' ? '' : 'none';
        if (v.tipo === 'between') { b = entero(v.b, 0, n, 'b'); if (b < a) throw Error(t('Hace falta que a ≤ b.', 'Cal que a ≤ b.', 'You need a ≤ b.')); }
        var lo = { eq: a, le: 0, lt: 0, ge: a, gt: a + 1, between: a }[v.tipo];
        var hi = { eq: a, le: a, lt: a - 1, ge: n, gt: n, between: b }[v.tipo];
        var suceso = { eq: 'X=' + a, le: 'X\\le ' + a, lt: 'X<' + a, ge: 'X\\ge ' + a, gt: 'X>' + a, between: a + '\\le X\\le ' + b }[v.tipo];
        var val = hi < lo ? 0 : binomSuma(n, p, lo, hi);
        var cuantos = Math.max(0, Math.min(n, hi) - lo + 1);
        var como;
        var lineas = function (x0, x1) {
          var L = [];
          for (var i = x0; i <= x1; i++) L.push('P(X=' + i + ')');
          return L.join('+');
        };
        var valores = function (x0, x1) {
          var L = [];
          for (var i = x0; i <= x1; i++) L.push(k(binom(n, i, p), 4));
          return L.join('+');
        };
        if (cuantos === 0) como = nota(t('Ningún valor de X cumple la condición: la probabilidad es 0.', 'Cap valor de X no compleix la condició: la probabilitat és 0.', 'No value of X satisfies the condition: the probability is 0.'));
        else if (cuantos === 1) como = KD('P(X=' + lo + ')=\\binom{' + n + '}{' + lo + '}\\cdot ' + k(p, 4) + '^{' + lo + '}\\cdot ' + k(1 - p, 4) + '^{' + (n - lo) + '}' + ig(val, 4) + kf(val, 4));
        else {
          var fuera = n + 1 - cuantos;
          if (fuera < cuantos && fuera >= 0) {
            var partes = [];
            if (lo > 0) partes.push([0, lo - 1]);
            if (hi < n) partes.push([hi + 1, n]);
            if (!partes.length) como = nota(t('Son todos los valores posibles: la probabilidad es 1.', 'Són tots els valors possibles: la probabilitat és 1.', 'These are all the possible values: the probability is 1.'));
            else {
              como = nota(t('Conviene el <b>suceso contrario</b>, porque tiene menos sumandos.', 'Convé el <b>succés contrari</b>, perquè té menys sumands.', 'The <b>complementary event</b> is quicker: it has fewer terms.')) +
                KD('P(' + suceso + ')=1-\\left[' + (fuera <= 6 ? partes.map(function (s) { return lineas(s[0], s[1]); }).join('+') : 'P(' + t('\\text{contrario}', '\\text{contrari}', '\\text{complement}') + ')') + '\\right]' + ig(val, 4) + kf(val, 4));
            }
          } else {
            como = KD('P(' + suceso + ')=' + (cuantos <= 6 ? lineas(lo, hi) + '' + ig(val, 4) + kf(val, 4) : '\\sum_{i=' + lo + '}^{' + hi + '}P(X=i)' + ig(val, 4) + kf(val, 4))) +
              (cuantos <= 6 ? KD('=' + valores(lo, hi)) : '');
          }
        }
        var mu = n * p, sig = Math.sqrt(n * p * (1 - p));
        var d0 = 0, d1 = n;
        if (n > 40) { d0 = Math.max(0, Math.floor(Math.min(mu - 4 * sig, a))); d1 = Math.min(n, Math.ceil(Math.max(mu + 4 * sig, hi < n ? hi : a))); }
        var xs = [], ys = [];
        for (var i = d0; i <= d1; i++) { xs.push(i); ys.push(binom(n, i, p)); }
        return resultado(nf(val, 4), 'P(' + suceso.replace('\\le ', '≤ ').replace('\\le', '≤').replace('\\ge ', '≥ ') + ') = ' + pct(val)) +
          como +
          kvs([['X', 'B(' + n + '; ' + nu(p, 4) + ')'], ['μ = n·p', nu(mu, 4)], ['σ = √(n·p·q)', nf(sig, 4)]]) +
          barras({ xs: xs, ys: ys, mark: function (j) { return xs[j] >= lo && xs[j] <= hi; }, mu: mu, ejeX: t('número de éxitos', 'nombre d’èxits', 'number of successes'),
            alt: t('Diagrama de barras de la distribución binomial', 'Diagrama de barres de la distribució binomial', 'Bar chart of the binomial distribution'),
            pie: t('En azul, las barras que se suman.', 'En blau, les barres que se sumen.', 'The bars being added are in blue.') });
      });
  };

  /* ==================================================================
     5.4 · del histograma a la densidad
     ================================================================== */
  R.histograma = function (node) {
    var MU = 170, SIG = 8;
    function muestra(extra, N) {
      extra.d = [];
      for (var i = 0; i < N; i++) {
        var u = 1 - Math.random(), w = Math.random();
        extra.d.push(MU + SIG * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w));
      }
    }
    shell(node, t('Del histograma a la curva', 'De l’histograma a la corba', 'From histogram to curve'),
      t('Son estaturas simuladas (en cm). Aumenta las personas y estrecha los intervalos: el histograma se parece cada vez más a una curva. En este dibujo el <b>área</b> de cada rectángulo es su frecuencia relativa.',
        'Són alçades simulades (en cm). Augmenta les persones i estreny els intervals: l’histograma s’assembla cada vegada més a una corba. En aquest dibuix l’<b>àrea</b> de cada rectangle és la seva freqüència relativa.',
        'These are simulated heights (in cm). Add more people and make the intervals narrower: the histogram looks more and more like a curve. In this drawing the <b>area</b> of each rectangle is its relative frequency.'),
      [
        { id: 'N', label: t('Personas medidas', 'Persones mesurades', 'People measured'), type: 'select', value: '100', options: ['100', '1000', '10000', '100000'].map(function (x) { return { value: x, label: x }; }) },
        { id: 'w', label: t('Anchura del intervalo (cm)', 'Amplada de l’interval (cm)', 'Interval width (cm)'), type: 'select', value: '8', options: ['8', '4', '2', '1'].map(function (x) { return { value: x, label: x }; }) },
        { type: 'boton', label: t('Otra muestra', 'Una altra mostra', 'New sample'), onClick: function (c, extra) { extra.N = null; } }
      ],
      function (v, ctl, extra) {
        var N = Number(v.N), w = Number(v.w);
        if (extra.N !== N) { muestra(extra, N); extra.N = N; }
        var x0 = 138, x1 = 202, m = (x1 - x0) / w, f = [];
        for (var i = 0; i < m; i++) f[i] = 0;
        extra.d.forEach(function (x) { var j = Math.floor((x - x0) / w); if (j >= 0 && j < m) f[j]++; });
        var W = ANCHO, H = 320, L = 24, Rr = 24, T = 16, B = 40;
        var max = 0.07;
        f.forEach(function (q) { max = Math.max(max, q / N / w * 1.08); });
        var X = function (q) { return L + (q - x0) / (x1 - x0) * (W - L - Rr); };
        var Y = function (q) { return H - B - q / max * (H - T - B); };
        var g = '';
        f.forEach(function (q, j) {
          var h = q / N / w;
          g += sr(X(x0 + j * w), Y(h), X(x0 + w) - X(x0), Y(0) - Y(h), '#9cc3ee', 'stroke="#1a6fc4" stroke-width="1"');
        });
        var pts = [];
        for (var s = 0; s <= 300; s++) { var x = x0 + (x1 - x0) * s / 300; pts.push(X(x).toFixed(1) + ',' + Y(dens(x, MU, SIG)).toFixed(1)); }
        g += '<polyline fill="none" stroke="#c0392b" stroke-width="3" points="' + pts.join(' ') + '"/>';
        g += sl(L, Y(0), W - Rr, Y(0), COL.eje, 1.8);
        for (var tk = 146; tk <= 194; tk += W < 360 ? 16 : 8) g += sx(X(tk), H - 14, String(tk), { size: 16 });
        var dentro = extra.d.filter(function (x) { return x >= 162 && x <= 178; }).length / N;
        return figura(g, W, H, t('Histograma de estaturas y curva de densidad', 'Histograma d’alçades i corba de densitat', 'Histogram of heights and density curve'),
            t('En rojo, la función de densidad a la que se acerca el histograma.', 'En vermell, la funció de densitat a què s’acosta l’histograma.', 'In red, the density function the histogram gets closer to.')) +
          kvs([[t('Proporción entre 162 y 178 cm (muestra)', 'Proporció entre 162 i 178 cm (mostra)', 'Proportion between 162 and 178 cm (sample)'), nf(dentro, 4)],
               [t('Área bajo la curva (modelo)', 'Àrea sota la corba (model)', 'Area under the curve (model)'), nf(Phi(1) - Phi(-1), 4)]]);
      });
  };

  /* ==================================================================
     5.4 · la probabilidad es un área
     ================================================================== */
  R.densidad = function (node) {
    var D = {
      bus: { a: 0, b: 20, c: 5, d: 12, f: function (x) { return x >= 0 && x <= 20 ? 0.05 : 0; },
             F: function (x) { return Math.min(1, Math.max(0, x / 20)); }, tex: 'f(x)=\\dfrac{1}{20},\\ 0\\le x\\le 20', ymax: 0.075, ticks: [0, 5, 10, 15, 20] },
      botella: { a: 498, b: 502, c: 500, d: 502, f: function (x) { return x >= 498 && x <= 502 ? 0.25 : 0; },
             F: function (x) { return Math.min(1, Math.max(0, (x - 498) / 4)); }, tex: 'f(x)=\\dfrac{1}{4},\\ 498\\le x\\le 502', ymax: 0.38, ticks: [498, 499, 500, 501, 502] },
      cte: { a: 0, b: 4, c: 1, d: 3.5, f: function (x) { return x >= 0 && x <= 4 ? 0.25 : 0; },
             F: function (x) { return Math.min(1, Math.max(0, x / 4)); }, tex: 'f(x)=\\dfrac14,\\ 0\\le x\\le 4', ymax: 0.38, ticks: [0, 1, 2, 3, 4] },
      tri: { a: 0, b: 1, c: 0.2, d: 0.7, f: function (x) { return x >= 0 && x <= 1 ? 2 * x : 0; },
             F: function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x; }, tex: 'f(x)=2x,\\ 0\\le x\\le 1', ymax: 2.1, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1] }
    };
    shell(node, t('La probabilidad es un área', 'La probabilitat és una àrea', 'Probability is an area'),
      t('Elige una función de densidad y los extremos $c$ y $d$. La probabilidad $P(c\\le X\\le d)$ es el área sombreada. Prueba a poner $c=d$.',
        'Tria una funció de densitat i els extrems $c$ i $d$. La probabilitat $P(c\\le X\\le d)$ és l’àrea ombrejada. Prova de posar $c=d$.',
        'Choose a density function and the end points $c$ and $d$. The probability $P(c\\le X\\le d)$ is the shaded area. Try setting $c=d$.'),
      [
        { id: 'f', label: t('Densidad', 'Densitat', 'Density'), type: 'select', value: 'bus', options: [
          { value: 'bus', label: t('Autobús: uniforme en [0, 20] min', 'Autobús: uniforme a [0, 20] min', 'Bus: uniform on [0, 20] min') },
          { value: 'botella', label: t('Botella: uniforme en [498, 502] ml', 'Ampolla: uniforme a [498, 502] ml', 'Bottle: uniform on [498, 502] ml') },
          { value: 'cte', label: t('f(x) = k en [0, 4]', 'f(x) = k a [0, 4]', 'f(x) = k on [0, 4]') },
          { value: 'tri', label: t('Triangular: f(x) = 2x en [0, 1]', 'Triangular: f(x) = 2x a [0, 1]', 'Triangular: f(x) = 2x on [0, 1]') }] },
        { id: 'c', label: '$c$', value: 5 },
        { id: 'd', label: '$d$', value: 12 }
      ],
      function (v, ctl, extra) {
        var d = D[v.f];
        if (extra.f && extra.f !== v.f) { ctl.c.value = escribe(d.c); ctl.d.value = escribe(d.d); v.c = ctl.c.value; v.d = ctl.d.value; }
        extra.f = v.f;
        var c = num(v.c, 'c'), e = num(v.d, 'd');
        if (c > e) throw Error(t('Hace falta que c ≤ d.', 'Cal que c ≤ d.', 'You need c ≤ d.'));
        var p = d.F(e) - d.F(c), m = (d.b - d.a) * 0.12;
        return KD(d.tex) +
          curva({ f: d.f, x0: d.a - m, x1: d.b + m, a: Math.max(d.a, c), b: Math.min(d.b, e), ymax: d.ymax,
            ticks: d.ticks.map(function (x) { return { x: x, l: nu(x, 2) }; }),
            alt: t('Área bajo la función de densidad', 'Àrea sota la funció de densitat', 'Area under the density function'),
            pie: t('El área total bajo la curva vale siempre 1.', 'L’àrea total sota la corba sempre val 1.', 'The total area under the curve is always 1.') }) +
          resultado(nf(p, 4), 'P(' + nu(c) + ' ≤ X ≤ ' + nu(e) + ')') +
          (c === e
            ? aviso(t('Una sola abscisa no encierra área: $P(X=c)=0$. Por eso en las variables continuas da igual escribir $<$ que $\\le$.',
                      'Una sola abscissa no tanca cap àrea: $P(X=c)=0$. Per això en les variables contínues és igual escriure $<$ que $\\le$.',
                      'A single point encloses no area: $P(X=c)=0$. That is why, for continuous variables, $<$ and $\\le$ give the same result.'))
            : nota(t('En una variable continua, $P(c\\le X\\le d)=P(c<X<d)$.', 'En una variable contínua, $P(c\\le X\\le d)=P(c<X<d)$.', 'For a continuous variable, $P(c\\le X\\le d)=P(c<X<d)$.')));
      });
  };

  /* ------------------------------------------------------------------
     API y arranque
     ------------------------------------------------------------------ */
  window.EST5 = {
    registry: R, LANG: LANG, t: t, COMA: COMA, red: red, nu: nu, nf: nf, k: k, kf: kf, pct: pct,
    K: K, KD: KD, esc: esc, num: num, entero: entero, prob: prob, escribe: escribe,
    Phi: Phi, tabZ: tabZ, invTab: invTab, binom: binom, binomSuma: binomSuma, dens: dens,
    COL: COL, sx: sx, sl: sl, sr: sr, figura: figura, barras: barras, curva: curva,
    shell: shell, ancho: function () { return ANCHO; }, resultado: resultado, tarjeta: tarjeta, nota: nota, aviso: aviso, bien: bien,
    mal: mal, kvs: kvs, tabla: tabla, pasos: pasos, preset: preset, quiz: quiz
  };

  function boot() {
    document.querySelectorAll('[data-applet-est5]').forEach(function (n) {
      if (n.dataset.mounted) return;
      n.dataset.mounted = 1;
      var f = R[n.dataset.appletEst5];
      try {
        if (!f) throw Error('applet: ' + n.dataset.appletEst5);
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
