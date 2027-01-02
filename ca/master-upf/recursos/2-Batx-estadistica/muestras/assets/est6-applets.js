/* =====================================================================
   est6-applets.js · Tema 6 Teoría de muestras · 2.º Batx
   Ruta: 2-Batx-estadistica/muestras/assets/est6-applets.js

   Núcleo común (window.EST6), tomado del Tema 5, y applets de los
   apartados 6.1 y 6.2. Los de 6.3 a 6.8 están en est6-applets-b.js.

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
            : mal(t('No. Vuelve a pensarlo y prueba con otra respuesta.',
                    'No. Torna-hi i prova amb una altra resposta.',
                    'No. Think again and try another answer.'));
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

  /* ------------------------------------------------------------------
     6 · piezas propias del Tema 6: azar, histograma y retícula
     ------------------------------------------------------------------ */
  function azar(semilla) {                       /* mulberry32 */
    var a = semilla >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      var x = Math.imul(a ^ (a >>> 15), 1 | a);
      x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }
  /* k índices distintos de 0..N-1 (muestra aleatoria simple) */
  function sortea(N, k, rnd) {
    var v = [], i, j, x;
    for (i = 0; i < N; i++) v[i] = i;
    for (i = 0; i < k; i++) { j = i + Math.floor(rnd() * (N - i)); x = v[i]; v[i] = v[j]; v[j] = x; }
    return v.slice(0, k);
  }
  function media(v) { return v.reduce(function (s, x) { return s + x; }, 0) / v.length; }
  function desv(v) {
    var m = media(v);
    return Math.sqrt(v.reduce(function (s, x) { return s + (x - m) * (x - m); }, 0) / v.length);
  }
  /* histograma de valores. spec: {vals, x0, x1, w, lineas:[{x,color,l,dash}], curva(x) densidad,
     ticks:[...], dec, alt, pie, H, color} ; las barras se centran en x0 + i·w */
  function histograma(spec) {
    var W = ANCHO, H = spec.H || 260, L = 42, Rr = 14, T = spec.lineas ? 46 : 16, B = 36;
    var x0 = spec.x0, w = spec.w, m = Math.max(1, Math.round((spec.x1 - x0) / w) + 1);
    var c = [], i;
    for (i = 0; i < m; i++) c[i] = 0;
    spec.vals.forEach(function (v) { var j = Math.floor((v - x0) / w + 0.5 + 1e-9); if (j >= 0 && j < m) c[j]++; });
    var lo = x0 - w / 2, hi = x0 + (m - 0.5) * w;
    var max = Math.max.apply(null, c);
    if (spec.curva) for (i = 0; i <= 200; i++) max = Math.max(max, spec.curva(lo + (hi - lo) * i / 200) * spec.vals.length * w);
    max = Math.max(1, max) * 1.08;
    var X = function (v) { return L + (v - lo) / (hi - lo) * (W - L - Rr); };
    var Y = function (v) { return H - B - v / max * (H - T - B); };
    var b = '';
    var previo = 0;
    for (var g = 1; g <= 3; g++) {
      var val = Math.round(max / 1.08 * g / 3);
      if (!val || val === previo) continue;
      previo = val;
      b += sl(L, Y(val), W - Rr, Y(val), '#e3e8ee', 1) + sx(L - 6, Y(val) + 5, val, { size: 13, anchor: 'end', fill: COL.eje });
    }
    var bw = (W - L - Rr) / m;
    for (i = 0; i < m; i++) if (c[i]) b += sr(X(x0 + i * w) - bw / 2 + (bw > 4 ? 0.6 : 0), Y(c[i]), Math.max(1, bw - (bw > 4 ? 1.2 : 0)), H - B - Y(c[i]), spec.color || COL.azul);
    if (spec.curva) {
      var pts = [];
      for (i = 0; i <= 300; i++) {
        var x = lo + (hi - lo) * i / 300;
        pts.push(X(x).toFixed(1) + ',' + Y(spec.curva(x) * spec.vals.length * w).toFixed(1));
      }
      b += '<polyline fill="none" stroke="' + COL.rojo + '" stroke-width="3" points="' + pts.join(' ') + '"/>';
    }
    b += sl(L, H - B, W - Rr, H - B, COL.eje, 1.8);
    var usados = -1e9;
    (spec.ticks || []).forEach(function (tk) {
      if (tk < lo - 1e-9 || tk > hi + 1e-9) return;
      var s = nu(tk, spec.dec === undefined ? 2 : spec.dec), medio = s.length * 4.2;
      var px = Math.max(medio + 1, Math.min(W - medio - 1, X(tk)));
      if (px - medio < usados + 8) return;
      usados = px + medio;
      b += sl(X(tk), H - B, X(tk), H - B + 6, COL.eje, 1.4) + sx(px, H - B + 22, s, { size: 14 });
    });
    (spec.lineas || []).forEach(function (l, q) {
      if (l.x < lo || l.x > hi) return;
      var px = X(l.x), medio = l.l.length * 4.1;
      var tx = Math.max(medio + 2, Math.min(W - medio - 2, px));
      var ty = 16 + q * 18;
      b += sl(px, ty + 4, px, H - B, l.color, 2.4, l.dash);
      b += sx(tx, ty, l.l, { size: 14, fill: l.color, weight: 700 });
    });
    return figura(b, W, H, spec.alt, spec.pie);
  }

  /* ==================================================================
     6.1 · población y muestra
     ================================================================== */
  R.poblacionMuestra = function (node) {
    var N = 400;
    shell(node, t('Población y muestra', 'Població i mostra', 'Population and sample'),
      t('Cada punto es una persona del barrio; las azules usan el transporte público. Toma muestras y observa: $p$ (población) no cambia, pero $\\hat p$ (muestra) cambia cada vez.',
        'Cada punt és una persona del barri; les blaves fan servir el transport públic. Pren mostres i observa-ho: $p$ (població) no canvia, però $\\hat p$ (mostra) canvia cada vegada.',
        'Each dot is a person in the neighbourhood; blue ones use public transport. Take samples and watch: $p$ (population) does not change, but $\\hat p$ (sample) changes every time.'),
      [
        { id: 'p', label: t('Proporción real en la población, $p$', 'Proporció real a la població, $p$', 'True population proportion, $p$'), type: 'select', value: '0.35',
          options: [0.2, 0.35, 0.5, 0.7].map(function (x) { return { value: String(x), label: pct(x, 0) }; }) },
        { id: 'n', label: t('Tamaño de la muestra, $n$', 'Mida de la mostra, $n$', 'Sample size, $n$'), type: 'select', value: '25',
          options: [10, 25, 50, 100].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { type: 'boton', label: t('Tomar una muestra', 'Prendre una mostra', 'Take one sample'), onClick: function (c, ex) { ex.veces = 1; } },
        { type: 'boton', label: t('Tomar 20 muestras', 'Prendre 20 mostres', 'Take 20 samples'), onClick: function (c, ex) { ex.veces = 20; } },
        { type: 'boton', label: t('Empezar de nuevo', 'Torna a començar', 'Start again'), onClick: function (c, ex) { ex.clave = ''; } }
      ],
      function (v, ctl, ex) {
        var p = Number(v.p), n = Number(v.n), si = [], i;
        sortea(N, Math.round(p * N), azar(11)).forEach(function (j) { si[j] = 1; });
        if (ex.clave !== v.p + '|' + v.n) { ex.clave = v.p + '|' + v.n; ex.rnd = azar(2027 + n); ex.hist = []; ex.veces = 1; }
        for (i = 0; i < (ex.veces || 0); i++) {
          var m = sortea(N, n, ex.rnd);
          ex.ult = m;
          ex.hist.push(m.filter(function (j) { return si[j]; }).length / n);
        }
        ex.veces = 0;
        var en = []; ex.ult.forEach(function (j) { en[j] = 1; });
        var W = S6ancho(), cols = W >= 520 ? 40 : 20, cel = (W - 4) / cols, H = cel * (N / cols) + 4, g = '';
        for (i = 0; i < N; i++) {
          var x = 2 + (i % cols + 0.5) * cel, y = 2 + (Math.floor(i / cols) + 0.5) * cel;
          g += '<circle data-i="' + i + '" cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (cel * (en[i] ? 0.36 : 0.27)).toFixed(1) + '" fill="' + (si[i] ? COL.azul : COL.gris) + '"' +
            (en[i] ? ' stroke="' + COL.naranja + '" stroke-width="' + Math.max(2, cel * 0.16).toFixed(1) + '"' : ' fill-opacity="0.55"') + '/>';
        }
        var ult = ex.hist[ex.hist.length - 1], casos = Math.round(ult * n);
        var h = figura(g, W, Math.round(H), t('Retícula de 400 personas con la muestra rodeada en naranja', 'Retícula de 400 persones amb la mostra encerclada en taronja', 'Grid of 400 people with the sample circled in orange'),
          t('Con borde naranja: la última muestra.', 'Amb la vora taronja: l’última mostra.', 'Orange outline: the latest sample.'));
        h += kvs([[t('Población', 'Població', 'Population'), 'N = 400'],
                  [t('Parámetro (fijo)', 'Paràmetre (fix)', 'Parameter (fixed)'), 'p = ' + nf(p, 2)],
                  [t('Muestra', 'Mostra', 'Sample'), 'n = ' + n],
                  [t('Estadístico (última)', 'Estadístic (última)', 'Statistic (latest)'), 'p̂ = ' + casos + '/' + n + ' = ' + nu(ult, 3)],
                  [t('Muestras tomadas', 'Mostres preses', 'Samples taken'), String(ex.hist.length)]]);
        if (ex.hist.length > 1) {
          var w = n <= 25 ? 1 / n : 0.02;
          h += histograma({ vals: ex.hist, x0: 0, x1: 1, w: w, ticks: [0, 0.2, 0.4, 0.6, 0.8, 1], H: 220,
            lineas: [{ x: p, color: COL.verde, l: 'p = ' + nf(p, 2) }],
            alt: t('Histograma de las proporciones muestrales obtenidas', 'Histograma de les proporcions mostrals obtingudes', 'Histogram of the sample proportions obtained'),
            pie: t('Cada barra cuenta cuántas muestras han dado ese valor de p̂.', 'Cada barra compta quantes mostres han donat aquest valor de p̂.', 'Each bar counts how many samples gave that value of p̂.') });
          h += nota(t('Media de los $\\hat p$: <b>', 'Mitjana dels $\\hat p$: <b>', 'Mean of the $\\hat p$: <b>') + nu(media(ex.hist), 3) + '</b>. ' +
            t('Ninguna muestra tiene por qué acertar, pero el conjunto se centra en $p$.', 'Cap mostra no té per què encertar, però el conjunt se centra en $p$.', 'No single sample has to be exact, but together they centre on $p$.'));
        }
        return h;
      });
  };

  R.parametroEstadistico = function (node) {
    var P = 0, E = 1;
    quiz(node, t('¿Parámetro o estadístico?', 'Paràmetre o estadístic?', 'Parameter or statistic?'),
      t('La pregunta que decide es: <b>¿se ha calculado con toda la población o solo con una muestra?</b>',
        'La pregunta que ho decideix és: <b>s’ha calculat amb tota la població o només amb una mostra?</b>',
        'The deciding question is: <b>was it computed from the whole population or only from a sample?</b>'),
      [t('Parámetro', 'Paràmetre', 'Parameter'), t('Estadístico', 'Estadístic', 'Statistic')],
      [
        { q: t('La nota media de matemáticas de los 240 alumnos de 2.º de un instituto, calculada con las 240 notas. La población es ese alumnado.', 'La nota mitjana de matemàtiques dels 240 alumnes de 2n d’un institut, calculada amb les 240 notes. La població és aquest alumnat.', 'The mean maths mark of the 240 final-year students of a school, computed from all 240 marks. The population is those students.'),
          ok: P, por: t('Se ha usado toda la población.', 'S’ha fet servir tota la població.', 'The whole population was used.') },
        { q: t('El porcentaje de alumnado que desayuna en casa, entre 60 alumnos sorteados de ese instituto.', 'El percentatge d’alumnat que esmorza a casa, entre 60 alumnes sortejats d’aquest institut.', 'The percentage who have breakfast at home, among 60 students of that school picked at random.'),
          ok: E, por: t('Sale de una muestra: otra muestra daría otro porcentaje.', 'Surt d’una mostra: una altra mostra donaria un altre percentatge.', 'It comes from a sample: another sample would give another percentage.') },
        { q: t('La altura media de 50 pinos elegidos al azar en un bosque.', 'L’alçària mitjana de 50 pins triats a l’atzar en un bosc.', 'The mean height of 50 pines picked at random in a forest.'),
          ok: E, por: t('Solo se han medido 50 árboles del bosque.', 'Només s’han mesurat 50 arbres del bosc.', 'Only 50 trees of the forest were measured.') },
        { q: t('La proporción de votos de una candidatura en el recuento oficial completo.', 'La proporció de vots d’una candidatura en el recompte oficial complet.', 'A party’s share of the vote in the complete official count.'),
          ok: P, por: t('El recuento completo es un censo de los votos emitidos.', 'El recompte complet és un cens dels vots emesos.', 'The full count is a census of the votes cast.') },
        { q: t('La desviación típica del peso de los paquetes fabricados hoy, después de pesarlos todos (la población es la producción de hoy).', 'La desviació típica del pes dels paquets fabricats avui, després de pesar-los tots (la població és la producció d’avui).', 'The standard deviation of the weight of the packets made today, after weighing all of them (the population is today’s output).'),
          ok: P, por: t('Es la $\\sigma$ de la población definida.', 'És la $\\sigma$ de la població definida.', 'It is the $\\sigma$ of the population as defined.') },
        { q: t('$\\bar x=6{,}4$ horas de sueño, obtenido al preguntar a 35 personas para estimar la media de un municipio.', '$\\bar x=6{,}4$ hores de son, obtingut en preguntar a 35 persones per estimar la mitjana d’un municipi.', '$\\bar x=6.4$ hours of sleep, obtained by asking 35 people to estimate the mean of a town.'),
          ok: E, por: t('$\\bar x$ es el estadístico; el parámetro que se quiere conocer es $\\mu$.', '$\\bar x$ és l’estadístic; el paràmetre que es vol conèixer és $\\mu$.', '$\\bar x$ is the statistic; the unknown parameter is $\\mu$.') }
      ]);
  };

  /* ==================================================================
     6.2 · error muestral y sesgo
     ================================================================== */
  R.sesgoError = function (node) {
    var p = 0.4, M = 200;
    shell(node, t('Error muestral y sesgo', 'Error mostral i biaix', 'Sampling error and bias'),
      t('En la población, $p=0{,}40$. Se repite la misma encuesta 200 veces. Cambia $n$ y el sesgo y observa qué se corrige y qué no.',
        'A la població, $p=0{,}40$. Es repeteix la mateixa enquesta 200 vegades. Canvia $n$ i el biaix i observa què es corregeix i què no.',
        'In the population, $p=0.40$. The same survey is repeated 200 times. Change $n$ and the bias and see what gets fixed and what does not.'),
      [
        { id: 'n', label: t('Tamaño de cada encuesta, $n$', 'Mida de cada enquesta, $n$', 'Size of each survey, $n$'), type: 'select', value: '100',
          options: [25, 100, 400, 1600].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { id: 's', label: t('Forma de seleccionar', 'Manera de seleccionar', 'Selection method'), type: 'select', value: '0', options: [
          { value: '0', label: t('Al azar (sin sesgo)', 'A l’atzar (sense biaix)', 'Random (no bias)') },
          { value: '0.08', label: t('Sesgo moderado', 'Biaix moderat', 'Moderate bias') },
          { value: '0.2', label: t('Sesgo fuerte', 'Biaix fort', 'Strong bias') }] },
        { type: 'boton', label: t('Repetir las 200 encuestas', 'Repetir les 200 enquestes', 'Run the 200 surveys again'), onClick: function (c, ex) { ex.v = (ex.v || 0) + 1; } }
      ],
      function (v, ctl, ex) {
        var n = Number(v.n), s = Number(v.s), rnd = azar(7 + n + 100 * s + 977 * (ex.v || 0)), vals = [], i, j, c;
        for (i = 0; i < M; i++) {
          for (c = 0, j = 0; j < n; j++) if (rnd() < p + s) c++;
          vals.push(c / n);
        }
        var m = media(vals), d = desv(vals);
        var h = histograma({ vals: vals, x0: 0.1, x1: 0.9, w: 0.01, ticks: [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], dec: 1,
          lineas: [{ x: p, color: COL.verde, l: t('verdad: p = 0,40', 'veritat: p = 0,40', 'truth: p = 0.40') },
                   { x: m, color: COL.rojo, l: t('centro de las encuestas: ', 'centre de les enquestes: ', 'centre of the surveys: ') + nf(m, 3), dash: '7 5' }],
          alt: t('Histograma de 200 encuestas repetidas', 'Histograma de 200 enquestes repetides', 'Histogram of 200 repeated surveys') });
        h += kvs([[t('Error muestral (dispersión)', 'Error mostral (dispersió)', 'Sampling error (spread)'), nf(d, 3)],
                  [t('Sesgo (centro − verdad)', 'Biaix (centre − veritat)', 'Bias (centre − truth)'), nf(m - p, 3)]]);
        h += s === 0
          ? bien(t('Sin sesgo, las encuestas se reparten alrededor de la verdad y, al crecer $n$, se aprietan alrededor de ella.',
                   'Sense biaix, les enquestes es reparteixen al voltant de la veritat i, en créixer $n$, s’hi estrenyen.',
                   'With no bias, the surveys spread around the truth and, as $n$ grows, tighten around it.'))
          : aviso(t('Con sesgo, al crecer $n$ las encuestas se aprietan, pero alrededor de un valor <b>equivocado</b>. Más muestra no arregla una mala selección.',
                    'Amb biaix, en créixer $n$ les enquestes s’estrenyen, però al voltant d’un valor <b>equivocat</b>. Més mostra no arregla una mala selecció.',
                    'With bias, as $n$ grows the surveys tighten, but around the <b>wrong</b> value. A bigger sample does not fix poor selection.'));
        return h;
      });
  };

  /* ==================================================================
     6.3 · listar todas las muestras; muestreo sistemático
     ================================================================== */
  R.listaMuestras = function (node) {
    shell(node, t('Todas las muestras posibles', 'Totes les mostres possibles', 'All possible samples'),
      t('Escribe una población pequeña (de 2 a 8 números) y genera todas sus muestras con sus medias.',
        'Escriu una població petita (de 2 a 8 nombres) i genera’n totes les mostres amb les seves mitjanes.',
        'Type a small population (2 to 8 numbers) and generate all its samples with their means.'),
      [
        { id: 'pob', label: t('Población (separa con punto y coma)', 'Població (separa amb punt i coma)', 'Population (separate with semicolons)'), value: '1; 3; 5; 7' },
        { id: 'n', label: t('Tamaño de la muestra, $n$', 'Mida de la mostra, $n$', 'Sample size, $n$'), type: 'select', value: '2',
          options: [2, 3, 4].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { id: 'tipo', label: t('Tipo de extracción', 'Tipus d’extracció', 'Type of drawing'), type: 'select', value: 'sin', options: [
          { value: 'sin', label: t('Sin reemplazamiento', 'Sense reemplaçament', 'Without replacement') },
          { value: 'ord', label: t('Con reemplazamiento, contando el orden', 'Amb reemplaçament, comptant l’ordre', 'With replacement, order counts') },
          { value: 'comb', label: t('Con reemplazamiento, sin contar el orden', 'Amb reemplaçament, sense comptar l’ordre', 'With replacement, order ignored') }] },
        { type: 'presets', list: [
          { label: '{1, 3, 5, 7}', apply: function (c) { c.pob.value = '1; 3; 5; 7'; c.n.value = '2'; } },
          { label: '{1, 2, 3, 4, 5}, n = 4', apply: function (c) { c.pob.value = '1; 2; 3; 4; 5'; c.n.value = '4'; c.tipo.value = 'sin'; } },
          { label: '{2, 4, 6, 8, 10, 12}', apply: function (c) { c.pob.value = '2; 4; 6; 8; 10; 12'; c.n.value = '2'; } }] }
      ],
      function (v) {
        var pob = lista(v.pob, t('Población', 'Població', 'Population')), N = pob.length, n = Number(v.n), tipo = v.tipo;
        if (N < 2 || N > 8) throw Error(t('Escribe entre 2 y 8 números.', 'Escriu entre 2 i 8 nombres.', 'Type between 2 and 8 numbers.'));
        if (tipo === 'sin' && n > N) throw Error(t('Sin reemplazamiento, n no puede superar N.', 'Sense reemplaçament, n no pot superar N.', 'Without replacement, n cannot exceed N.'));
        var muestras = [];
        (function gen(pref, desde) {
          if (pref.length === n) { muestras.push(pref); return; }
          for (var i = tipo === 'ord' ? 0 : desde; i < N; i++) gen(pref.concat(i), tipo === 'sin' ? i + 1 : i);
        })([], 0);
        var total = Math.pow(N, n);
        var peso = muestras.map(function (m) {
          if (tipo !== 'comb') return 1 / muestras.length;
          var rep = {}, f = Math.round(Math.exp(lfact(n)));
          m.forEach(function (i) { rep[i] = (rep[i] || 0) + 1; });
          Object.keys(rep).forEach(function (i) { f /= Math.round(Math.exp(lfact(rep[i]))); });
          return f / total;
        });
        var medias = muestras.map(function (m) { return media(m.map(function (i) { return pob[i]; })); });
        var mu = media(pob), sig = desv(pob), Em = 0, Vm = 0;
        medias.forEach(function (x, i) { Em += peso[i] * x; });
        medias.forEach(function (x, i) { Vm += peso[i] * (x - Em) * (x - Em); });
        var formula = tipo === 'sin' ? '\\binom{' + N + '}{' + n + '}=' + muestras.length
          : tipo === 'ord' ? N + '^{' + n + '}=' + muestras.length
          : '\\binom{' + N + '+' + n + '-1}{' + n + '}=' + muestras.length;
        var h = resultado(String(muestras.length), t('muestras posibles · ', 'mostres possibles · ', 'possible samples · ') + K(formula));
        var verLimite = 120;
        h += '<div class="ap-tuplas">' + muestras.slice(0, verLimite).map(function (m, i) {
          var el = m.map(function (j) { return nu(pob[j], 2); }).join(COMA ? '; ' : ', ');
          return '<span class="ap-tup">{' + el + '} → ' + nu(medias[i], 3) + (tipo === 'comb' ? ' · ' + t('prob. ', 'prob. ', 'prob. ') + Math.round(peso[i] * total) + '/' + total : '') + '</span>';
        }).join('') + (muestras.length > verLimite ? '<span class="ap-tup ap-vacio">… ' + t('y ', 'i ', 'and ') + (muestras.length - verLimite) + t(' más', ' més', ' more') + '</span>' : '') + '</div>';
        h += tabla(['', t('Población', 'Població', 'Population'), t('Medias muestrales', 'Mitjanes mostrals', 'Sample means')], [
          [t('Media', 'Mitjana', 'Mean'), K('\\mu=' + k(mu, 3)), K('E(\\bar X)=' + k(Em, 3))],
          [t('Desviación típica', 'Desviació típica', 'Standard deviation'), K('\\sigma=' + k(sig, 3)), K('\\sigma_{\\bar X}=' + k(Math.sqrt(Vm), 3))]
        ]);
        h += nota(K('\\sigma/\\sqrt{n}=' + k(sig / Math.sqrt(n), 3)) + '. ' + (tipo === 'sin'
          ? t('Sin reemplazamiento y en una población tan pequeña, la desviación real es menor que $\\sigma/\\sqrt n$.', 'Sense reemplaçament i en una població tan petita, la desviació real és menor que $\\sigma/\\sqrt n$.', 'Without replacement in such a small population, the real deviation is smaller than $\\sigma/\\sqrt n$.')
          : t('Con reemplazamiento, la desviación de las medias es exactamente $\\sigma/\\sqrt n$.', 'Amb reemplaçament, la desviació de les mitjanes és exactament $\\sigma/\\sqrt n$.', 'With replacement, the deviation of the means is exactly $\\sigma/\\sqrt n$.')));
        if (tipo === 'comb') h += aviso(t('Al no contar el orden, las muestras <b>no son igual de probables</b>: por eso cada una lleva su probabilidad.',
          'Si no es compta l’ordre, les mostres <b>no són igual de probables</b>: per això cadascuna porta la seva probabilitat.',
          'When order is ignored the samples are <b>not equally likely</b>, so each one carries its probability.'));
        return h;
      });
  };

  R.sistematico = function (node) {
    var api = shell(node, t('Muestreo sistemático', 'Mostreig sistemàtic', 'Systematic sampling'),
      t('Calcula el salto $h$ (parte entera de $N/n$), elige el arranque $a$ y mira qué números salen.',
        'Calcula el salt $h$ (part entera de $N/n$), tria l’inici $a$ i mira quins nombres surten.',
        'Compute the step $h$ (integer part of $N/n$), choose the start $a$ and see which numbers come out.'),
      [
        { id: 'N', label: t('Población, $N$', 'Població, $N$', 'Population, $N$'), value: '1300', inputmode: 'numeric' },
        { id: 'n', label: t('Muestra, $n$', 'Mostra, $n$', 'Sample, $n$'), value: '90', inputmode: 'numeric' },
        { id: 'a', label: t('Arranque, $a$', 'Inici, $a$', 'Start, $a$'), value: '9', inputmode: 'numeric' },
        { id: 'modo', label: t('Variante', 'Variant', 'Variant'), type: 'select', value: 'lin', options: [
          { value: 'lin', label: t('Habitual: a entre 1 y h', 'Habitual: a entre 1 i h', 'Usual: a from 1 to h') },
          { value: 'cir', label: t('Circular: a entre 1 y N', 'Circular: a entre 1 i N', 'Circular: a from 1 to N') }] },
        { type: 'boton', label: t('Sortear el arranque', 'Sortejar l’inici', 'Draw the start'), onClick: function (c, ex) { ex.sortear = true; } },
        { type: 'presets', list: [
          { label: '1300 / 90', apply: preset({ N: 1300, n: 90, a: 9, modo: 'lin' }) },
          { label: '7300 / 73', apply: preset({ N: 7300, n: 73, a: 4, modo: 'lin' }) },
          { label: '7300 / 100', apply: preset({ N: 7300, n: 100, a: 4, modo: 'lin' }) },
          { label: '5000 / 125', apply: preset({ N: 5000, n: 125, a: 17, modo: 'lin' }) }] }
      ],
      function (v, ctl, ex) {
        var N = entero(v.N, 2, 1000000, 'N'), n = entero(v.n, 1, 100000, 'n');
        if (n > N) throw Error(t('La muestra no puede ser mayor que la población.', 'La mostra no pot ser més gran que la població.', 'The sample cannot be larger than the population.'));
        var h = Math.floor(N / n), cir = v.modo === 'cir';
        if (ex.sortear) { ex.sortear = false; v.a = String(1 + Math.floor(Math.random() * (cir ? N : h))); ctl.a.value = v.a; }
        var a = entero(v.a, 1, cir ? N : h, 'a');
        var T = function (i) { return ((a - 1 + i * h) % N) + 1; };
        var ver = [];
        for (var i = 0; i < n; i++) {
          if (n <= 16 || i < 8 || i >= n - 3) ver.push('<span class="ap-tup' + (i === 0 ? ' ap-in' : '') + '">' + T(i) + '</span>');
          else if (i === 8) ver.push('<span class="ap-tup ap-vacio">…</span>');
        }
        var out = resultado('h = ' + h, K('N/n=' + N + '/' + n + (N % n ? '' + ig(N / n, 2) + k(N / n, 2) : '=' + h)));
        out += pasos([
          t('Se numeran los individuos de 1 a ', 'Es numeren els individus de l’1 al ', 'Number the individuals from 1 to ') + N + '.',
          t('Se toma $h=$ ', 'Es pren $h=$ ', 'Take $h=$ ') + h + t(' (parte entera de $N/n$).', ' (part entera de $N/n$).', ' (integer part of $N/n$).'),
          cir ? t('Se sortea $a$ entre 1 y $N$: ', 'Se sorteja $a$ entre 1 i $N$: ', 'Draw $a$ from 1 to $N$: ') + '$a=' + a + '$.'
              : t('Se sortea $a$ entre 1 y $h$: ', 'Se sorteja $a$ entre 1 i $h$: ', 'Draw $a$ from 1 to $h$: ') + '$a=' + a + '$.',
          t('Se toman $a,\\ a+h,\\ a+2h,\\dots$ hasta completar ', 'Es prenen $a,\\ a+h,\\ a+2h,\\dots$ fins a completar ', 'Take $a,\\ a+h,\\ a+2h,\\dots$ until you have ') + n + t(' individuos', ' individus', ' individuals') +
            (cir ? t(', volviendo al 1 al pasar de $N$.', ', tornant a l’1 en passar de $N$.', ', going back to 1 after $N$.') : '.')
        ]);
        out += '<div class="ap-tuplas">' + ver.join('') + '</div>';
        var fuera = N - n * h;
        if (!cir && fuera > 0) out += aviso(t('Como $N/n$ no es exacto, los números del ', 'Com que $N/n$ no és exacte, els nombres del ', 'Since $N/n$ is not exact, numbers ') + (n * h + 1) + t(' al ', ' al ', ' to ') + N +
          t(' <b>no pueden salir nunca</b> (', ' <b>no poden sortir mai</b> (', ' <b>can never be chosen</b> (') + fuera + t(' individuos). La variante circular lo arregla.', ' individus). La variant circular ho arregla.', ' individuals). The circular variant fixes this.'));
        return out;
      });
    return api;
  };

  /* ==================================================================
     6.4 · estratificado, conglomerados y clasificación
     ================================================================== */
  R.metodosMuestreo = function (node) {
    var CURSO = [t('1.º ESO', '1r ESO', 'Year 7'), t('2.º ESO', '2n ESO', 'Year 8'), t('3.º ESO', '3r ESO', 'Year 9'), t('4.º ESO', '4t ESO', 'Year 10')];
    var AULA = [[0, 'A'], [0, 'B'], [0, 'C'], [1, 'A'], [1, 'B'], [2, 'A'], [2, 'B'], [3, 'A']];
    var COLOR = ['#1a6fc4', '#e07b00', '#2e7d32', '#7b3fa0'];
    shell(node, t('Cuatro formas de elegir 24', 'Quatre maneres de triar-ne 24', 'Four ways to choose 24'),
      t('Un instituto con 192 alumnos en 8 aulas de 24. Elige un método y compara quién entra en la muestra.',
        'Un institut amb 192 alumnes en 8 aules de 24. Tria un mètode i compara qui entra a la mostra.',
        'A school with 192 students in 8 classrooms of 24. Choose a method and compare who gets into the sample.'),
      [
        { id: 'm', label: t('Método', 'Mètode', 'Method'), type: 'select', value: 'mas', options: [
          { value: 'mas', label: t('Aleatorio simple', 'Aleatori simple', 'Simple random') },
          { value: 'sis', label: t('Sistemático', 'Sistemàtic', 'Systematic') },
          { value: 'est', label: t('Estratificado proporcional', 'Estratificat proporcional', 'Proportional stratified') },
          { value: 'con', label: t('Por conglomerados (un aula)', 'Per conglomerats (una aula)', 'Cluster (one classroom)') }] },
        { type: 'boton', label: t('Otra muestra', 'Una altra mostra', 'Another sample'), onClick: function (c, ex) { ex.v = (ex.v || 0) + 1; } }
      ],
      function (v, ctl, ex) {
        var rnd = azar(31 + 53 * (ex.v || 0) + v.m.charCodeAt(1)), sel = [], i, expl;
        if (v.m === 'mas') {
          sortea(192, 24, rnd).forEach(function (j) { sel[j] = 1; });
          expl = t('Se sortean 24 números entre 1 y 192. El azar puede dejar algún curso casi sin representación.', 'Se sortegen 24 nombres entre l’1 i el 192. L’atzar pot deixar algun curs gairebé sense representació.', 'Draw 24 numbers from 1 to 192. Chance may leave a year group almost unrepresented.');
        } else if (v.m === 'sis') {
          var a = 1 + Math.floor(rnd() * 8);
          for (i = 0; i < 24; i++) sel[a - 1 + 8 * i] = 1;
          expl = t('$h=192/24=8$ y arranque $a=$ ', '$h=192/24=8$ i inici $a=$ ', '$h=192/24=8$ and start $a=$ ') + a + t(': salen 3 de cada aula porque la lista está ordenada por aulas.', ': en surten 3 de cada aula perquè la llista està ordenada per aules.', ': 3 come from each classroom because the list is ordered by classroom.');
        } else if (v.m === 'est') {
          [[0, 72, 9], [72, 48, 6], [120, 48, 6], [168, 24, 3]].forEach(function (e) {
            sortea(e[1], e[2], rnd).forEach(function (j) { sel[e[0] + j] = 1; });
          });
          expl = t('Cada curso es un estrato y aporta según su tamaño: $9+6+6+3=24$.', 'Cada curs és un estrat i aporta segons la seva mida: $9+6+6+3=24$.', 'Each year group is a stratum and contributes by size: $9+6+6+3=24$.');
        } else {
          var au = Math.floor(rnd() * 8);
          for (i = 0; i < 24; i++) sel[au * 24 + i] = 1;
          expl = t('Se sortea un aula y entra entera. Es cómodo, pero todo el alumnado es del mismo curso.', 'Se sorteja una aula i hi entra sencera. És còmode, però tot l’alumnat és del mateix curs.', 'One classroom is drawn and taken whole. Convenient, but everyone is in the same year.');
        }
        var W = S6ancho(), nc = W >= 520 ? 4 : 2, hueco = 10, bw = (W - hueco * (nc - 1)) / nc, cel = (bw - 10) / 6, bh = cel * 4 + 30, g = '';
        AULA.forEach(function (au, q) {
          var x = (q % nc) * (bw + hueco), y = Math.floor(q / nc) * (bh + hueco);
          g += sr(x + 1, y + 1, bw - 2, bh - 2, '#f6f8fa', 'rx="8" stroke="' + COLOR[au[0]] + '" stroke-width="1.6"');
          g += sx(x + bw / 2, y + 18, CURSO[au[0]] + ' ' + au[1], { size: 14, weight: 700, fill: COLOR[au[0]] });
          for (var j = 0; j < 24; j++) {
            var id = q * 24 + j, on = sel[id];
            g += '<circle data-i="' + id + '" cx="' + (x + 5 + (j % 6 + 0.5) * cel).toFixed(1) + '" cy="' + (y + 26 + (Math.floor(j / 6) + 0.5) * cel).toFixed(1) + '" r="' + (cel * 0.36).toFixed(1) +
              '" fill="' + (on ? COLOR[au[0]] : '#fff') + '" stroke="' + (on ? '#111' : '#9aa7b4') + '" stroke-width="' + (on ? 2 : 1) + '"/>';
          }
        });
        var H = Math.ceil(8 / nc) * (bh + hueco) - hueco + 2;
        var cuenta = [0, 0, 0, 0], tam = [72, 48, 48, 24];
        for (i = 0; i < 192; i++) if (sel[i]) cuenta[AULA[Math.floor(i / 24)][0]]++;
        return figura(g, W, Math.round(H), t('Ocho aulas con el alumnado elegido relleno', 'Vuit aules amb l’alumnat triat omplert', 'Eight classrooms with the chosen students filled in'),
            t('Punto relleno: entra en la muestra.', 'Punt ple: entra a la mostra.', 'Filled dot: in the sample.')) +
          tabla([t('Curso', 'Curs', 'Year'), t('En el centro', 'Al centre', 'In the school'), t('En la muestra', 'A la mostra', 'In the sample')], CURSO.map(function (c, j) {
            return [c, tam[j] + ' (' + pct(tam[j] / 192, 1) + ')', cuenta[j] + ' (' + pct(cuenta[j] / 24, 1) + ')'];
          })) + nota(expl);
      });
  };

  R.estratificado = function (node) {
    shell(node, t('Reparto estratificado', 'Repartiment estratificat', 'Stratified allocation'),
      t('Escribe el tamaño de cada estrato y el de la muestra. El reparto redondea de forma que la suma sea exactamente $n$.',
        'Escriu la mida de cada estrat i la de la mostra. El repartiment arrodoneix de manera que la suma sigui exactament $n$.',
        'Type the size of each stratum and of the sample. Rounding is done so that the total is exactly $n$.'),
      [
        { id: 'Ni', label: t('Tamaños de los estratos, $N_i$', 'Mides dels estrats, $N_i$', 'Stratum sizes, $N_i$'), value: '426; 359; 267; 133; 115' },
        { id: 'n', label: t('Muestra, $n$', 'Mostra, $n$', 'Sample, $n$'), value: '100', inputmode: 'numeric' },
        { id: 'tipo', label: t('Afijación', 'Afixació', 'Allocation'), type: 'select', value: 'prop', options: [
          { value: 'prop', label: t('Proporcional', 'Proporcional', 'Proportional') },
          { value: 'igual', label: t('Igual (uniforme)', 'Igual (uniforme)', 'Equal') }] },
        { type: 'presets', list: [
          { label: t('Instituto', 'Institut', 'School'), apply: function (c) { c.Ni.value = '426; 359; 267; 133; 115'; c.n.value = '100'; } },
          { label: t('Baloncesto', 'Bàsquet', 'Basketball'), apply: function (c) { c.Ni.value = '1200; 600; 200'; c.n.value = '120'; } },
          { label: t('Empresa', 'Empresa', 'Company'), apply: function (c) { c.Ni.value = '350; 280; 210'; c.n.value = '120'; } }] }
      ],
      function (v) {
        var Ni = lista(v.Ni, t('Estratos', 'Estrats', 'Strata'));
        if (Ni.length < 2 || Ni.length > 8 || Ni.some(function (x) { return !Number.isInteger(x) || x < 1; }))
          throw Error(t('Escribe entre 2 y 8 tamaños enteros positivos.', 'Escriu entre 2 i 8 mides enteres positives.', 'Type 2 to 8 positive whole sizes.'));
        var N = Ni.reduce(function (s, x) { return s + x; }, 0), n = entero(v.n, 1, N, 'n'), prop = v.tipo === 'prop';
        var cuota = Ni.map(function (x) { return prop ? n * x / N : n / Ni.length; });
        var ni = cuota.map(function (c) { return Math.floor(c + 1e-9); });
        var faltan = n - ni.reduce(function (s, x) { return s + x; }, 0), extra = [];
        cuota.map(function (c, i) { return [c - ni[i], i]; }).sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; })
          .slice(0, faltan).forEach(function (r) { ni[r[1]]++; extra[r[1]] = 1; });
        var filas = Ni.map(function (x, i) {
          return [t('Estrato ', 'Estrat ', 'Stratum ') + (i + 1), String(x), nf(cuota[i], 2), '<b>' + ni[i] + '</b>' + (extra[i] ? ' (+1)' : '')];
        });
        filas.push({ celdas: ['Total', String(N), String(n), String(n)], clase: 'ap-tot' });
        var h = (prop ? KD('n_i=\\dfrac{N_i}{N}\\cdot n\\qquad \\dfrac{n}{N}=\\dfrac{' + n + '}{' + N + '}' + ig(n / N, 4) + k(n / N, 4))
                      : KD('n_i=\\dfrac{n}{k}=\\dfrac{' + n + '}{' + Ni.length + '}' + (n % Ni.length ? '' + ig(n / Ni.length, 2) + k(n / Ni.length, 2) : '=' + n / Ni.length))) +
          tabla([t('Estrato', 'Estrat', 'Stratum'), '$N_i$', t('Cuota exacta', 'Quota exacta', 'Exact share'), '$n_i$'], filas);
        if (faltan) h += nota(t('Las partes enteras suman ', 'Les parts enteres sumen ', 'The integer parts add up to ') + (n - faltan) + t('; los ', '; els ', '; the other ') + faltan +
          t(' que faltan van a las cuotas con mayor parte decimal (+1).', ' que falten van a les quotes amb més part decimal (+1).', ' go to the shares with the largest decimal part (+1).'));
        if (ni.some(function (x, i) { return x > Ni[i]; })) h += aviso(t('Algún estrato no tiene tantos individuos como se piden.', 'Algun estrat no té tants individus com es demanen.', 'Some stratum does not have as many individuals as required.'));
        return h;
      });
  };

  R.tipoMuestreo = function (node) {
    quiz(node, t('¿Qué muestreo es?', 'Quin mostreig és?', 'Which sampling is it?'),
      t('Pregúntate primero: <b>¿decide el azar?</b> Si decide el azar, mira cómo se organiza.',
        'Pregunta’t primer: <b>decideix l’atzar?</b> Si decideix l’atzar, mira com s’organitza.',
        'Ask first: <b>does chance decide?</b> If it does, look at how it is organised.'),
      [t('Simple', 'Simple', 'Simple'), t('Sistemático', 'Sistemàtic', 'Systematic'), t('Estratificado', 'Estratificat', 'Stratified'), t('Conglomerados', 'Conglomerats', 'Cluster'), t('No aleatorio', 'No aleatori', 'Non-random')],
      [
        { q: t('Se numeran los 900 socios de un club y un ordenador elige 60 números al azar.', 'Es numeren els 900 socis d’un club i un ordinador tria 60 nombres a l’atzar.', 'A club numbers its 900 members and a computer picks 60 numbers at random.'),
          ok: 0, por: t('Todos tienen la misma probabilidad y no hay grupos.', 'Tots tenen la mateixa probabilitat i no hi ha grups.', 'Everyone has the same probability and there are no groups.') },
        { q: t('En una cadena de montaje se revisa la pieza 7 y, a partir de ella, una de cada 50.', 'En una cadena de muntatge es revisa la peça 7 i, a partir d’aquesta, una de cada 50.', 'On an assembly line, item 7 is checked and then every 50th one after it.'),
          ok: 1, por: t('Arranque y salto fijo.', 'Inici i salt fix.', 'A start and a fixed step.') },
        { q: t('Un ayuntamiento reparte la muestra según la población de cada barrio y sortea dentro de todos los barrios.', 'Un ajuntament reparteix la mostra segons la població de cada barri i sorteja dins de tots els barris.', 'A council splits the sample by district population and draws at random inside every district.'),
          ok: 2, por: t('Se eligen individuos de todos los grupos.', 'Es trien individus de tots els grups.', 'Individuals are chosen from every group.') },
        { q: t('Se sortean 5 institutos de la comarca y se encuesta a todo su alumnado.', 'Se sortegen 5 instituts de la comarca i s’enquesta tot l’alumnat.', 'Five schools of the county are drawn and all their students are surveyed.'),
          ok: 3, por: t('Se eligen al azar algunos grupos completos.', 'Es trien a l’atzar alguns grups complets.', 'Some whole groups are chosen at random.') },
        { q: t('Una periodista pregunta a las primeras personas que salen del metro junto a su redacción.', 'Una periodista pregunta a les primeres persones que surten del metro al costat de la redacció.', 'A journalist asks the first people coming out of the metro next to her office.'),
          ok: 4, por: t('Es de conveniencia: pregunta a quien tiene a mano.', 'És de conveniència: pregunta a qui té a mà.', 'It is a convenience sample: whoever is at hand.') },
        { q: t('Una web pregunta «¿Debe peatonalizarse el centro?» y responde quien quiere.', 'Un web pregunta «S’ha de fer per a vianants el centre?» i respon qui vol.', 'A website asks «Should the centre be pedestrianised?» and whoever wants to answers.'),
          ok: 4, por: t('Voluntario: se autoseleccionan los más interesados.', 'Voluntari: s’autoseleccionen els més interessats.', 'Voluntary response: the most interested select themselves.') },
        { q: t('Se divide el censo en tres grupos de edad y se sortea en cada grupo la misma cantidad de personas.', 'Es divideix el cens en tres grups d’edat i se sorteja en cada grup la mateixa quantitat de persones.', 'The register is split into three age groups and the same number of people is drawn from each.'),
          ok: 2, por: t('Estratificado con afijación igual.', 'Estratificat amb afixació igual.', 'Stratified with equal allocation.') },
        { q: t('Para controlar un almacén, se sortean 12 cajas y se revisan todos los huevos de esas cajas.', 'Per controlar un magatzem, se sortegen 12 caixes i es revisen tots els ous d’aquestes caixes.', 'To check a warehouse, 12 boxes are drawn and every egg in them is inspected.'),
          ok: 3, por: t('Cada caja es un conglomerado.', 'Cada caixa és un conglomerat.', 'Each box is a cluster.') }
      ]);
  };

  /* ------------------------------------------------------------------
     API y arranque
     ------------------------------------------------------------------ */
  function S6ancho() { return ANCHO; }
  window.EST6 = {
    registry: R, LANG: LANG, t: t, COMA: COMA, red: red, nu: nu, nf: nf, k: k, kf: kf, pct: pct,
    K: K, KD: KD, esc: esc, num: num, entero: entero, prob: prob, escribe: escribe,
    Phi: Phi, tabZ: tabZ, invTab: invTab, dens: dens,
    COL: COL, sx: sx, sl: sl, sr: sr, figura: figura, curva: curva,
    azar: azar, sortea: sortea, media: media, desv: desv, histograma: histograma,
    shell: shell, ancho: S6ancho, resultado: resultado, tarjeta: tarjeta, nota: nota, aviso: aviso, bien: bien,
    mal: mal, kvs: kvs, tabla: tabla, pasos: pasos, preset: preset, quiz: quiz
  };

  function boot() {
    document.querySelectorAll('[data-applet-est6]').forEach(function (n) {
      if (n.dataset.mounted) return;
      n.dataset.mounted = 1;
      var f = R[n.dataset.appletEst6];
      try {
        if (!f) throw Error('applet: ' + n.dataset.appletEst6);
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
