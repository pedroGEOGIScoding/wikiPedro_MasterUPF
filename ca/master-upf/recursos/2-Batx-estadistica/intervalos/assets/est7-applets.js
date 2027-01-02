/* =====================================================================
   est7-applets.js · Tema 7 Intervalos de confianza · 2.º Batx
   Ruta: 2-Batx-estadistica/intervalos/assets/est7-applets.js

   Núcleo común (window.EST7), tomado del Tema 6, y applets de los
   apartados 7.1 a 7.5. Los de 7.6 a 7.9 están en est7-applets-b.js.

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
     6 · piezas propias del Tema 7: azar, histograma y retícula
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

  /* ------------------------------------------------------------------
     7 · piezas comunes del Tema 7: niveles, errores y recta de intervalos
     ------------------------------------------------------------------ */
  var PCT = COMA ? ' %' : '%';
  function enPct(x, d) { return nu(100 * x, d === undefined ? 2 : d) + PCT; }
  function positivo(txt, nombre) {
    var v = num(txt, nombre);
    if (!(v > 0)) throw Error(nombre + t(': debe ser mayor que 0.', ': ha de ser més gran que 0.', ': must be greater than 0.'));
    return v;
  }
  /* número con cuatro cifras significativas, para KaTeX y para texto */
  function cifras(x) { return x ? Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(x))))) : 0; }
  function sig(x) { return k(x, cifras(x)); }
  function corto(x) { return nu(x, cifras(x)); }
  function par(a, b, d) { return '(' + nu(a, d) + '; ' + nu(b, d) + ')'; }
  function parT(a, b, d) { return '\\left(' + k(a, d) + ';\\ ' + k(b, d) + '\\right)'; }

  /* valores críticos de clase (tabla N(0,1)) */
  var ZC = { '0.8': 1.28, '0.9': 1.645, '0.95': 1.96, '0.96': 2.05, '0.97': 2.17, '0.98': 2.33, '0.99': 2.575 };
  function zNivel(conf) {
    var key = String(red(conf, 6));
    return ZC[key] !== undefined ? ZC[key] : invTab(1 - (1 - conf) / 2);
  }
  function opNiveles(lista_) {
    return (lista_ || [0.8, 0.9, 0.95, 0.96, 0.97, 0.98, 0.99]).map(function (c) {
      return { value: String(c), label: nu(100 * c, 1) + PCT };
    });
  }
  function campoNivel(valor, lista_) {
    return { id: 'niv', label: t('Nivel de confianza', 'Nivell de confiança', 'Confidence level'), type: 'select', value: valor || '0.95', options: opNiveles(lista_) };
  }
  function ver(ctl, id, si) { if (ctl[id]) ctl[id].parentNode.style.display = si ? '' : 'none'; }

  function marcasEje(a, b, n) {
    var paso = (b - a) / (n || 5), base = Math.pow(10, Math.floor(Math.log10(paso))), m = paso / base;
    paso = base * (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10);
    var v = [], x = Math.ceil(a / paso - 1e-9) * paso;
    for (; x <= b + paso * 1e-6; x += paso) v.push(red(x, 8));
    return v;
  }

  /* recta con uno o varios intervalos.
     spec: {items:[{lo,hi,mid,color,l}], refs:[{x,l,color}], x0, x1, alt, pie, dec} */
  function recta(spec) {
    var W = ANCHO, L = 12, Rr = 12, T = spec.refs && spec.refs.length ? 30 : 8, fila = 50, B = 34;
    var H = T + spec.items.length * fila + B;
    var lo = spec.x0, hi = spec.x1;
    if (lo === undefined) {
      lo = Math.min.apply(null, spec.items.map(function (i) { return i.lo; }).concat((spec.refs || []).map(function (r) { return r.x; })));
      hi = Math.max.apply(null, spec.items.map(function (i) { return i.hi; }).concat((spec.refs || []).map(function (r) { return r.x; })));
      var m = (hi - lo) * 0.14 || 1;
      lo -= m; hi += m;
    }
    var X = function (v) { return L + (v - lo) / (hi - lo) * (W - L - Rr); };
    var dentro = function (px, texto, tam) {
      var medio = String(texto).length * tam * 0.29;
      return Math.max(medio + 2, Math.min(W - medio - 2, px));
    };
    var b = '';
    (spec.refs || []).forEach(function (r) {
      b += sl(X(r.x), 24, X(r.x), H - B, r.color || COL.rojo, 2, '6 5');
      b += sx(dentro(X(r.x), r.l, 15), 16, r.l, { size: 15, fill: r.color || COL.rojo, weight: 700 });
    });
    spec.items.forEach(function (it, i) {
      var y = T + i * fila + 34, c = it.color || COL.azul;
      var medioX = it.mid === undefined ? (it.lo + it.hi) / 2 : it.mid;
      var txt = it.l === undefined ? par(it.lo, it.hi, spec.dec) : it.l;
      var tx = dentro(X(medioX), txt, 15);
      b += sr(tx - txt.length * 4.2, y - 28, txt.length * 8.4, 18, '#ffffff');
      b += sx(tx, y - 14, txt, { size: 15, fill: c, weight: 700 });
      b += sl(X(it.lo), y, X(it.hi), y, c, 5);
      b += sl(X(it.lo), y - 8, X(it.lo), y + 8, c, 3) + sl(X(it.hi), y - 8, X(it.hi), y + 8, c, 3);
      b += '<circle cx="' + X(medioX).toFixed(1) + '" cy="' + y + '" r="5.5" fill="#fff" stroke="' + c + '" stroke-width="3"/>';
    });
    b += sl(L, H - B, W - Rr, H - B, COL.eje, 1.6);
    var usado = -1e9;
    marcasEje(lo, hi, W < 420 ? 4 : 6).forEach(function (v) {
      var s = nu(v, 4), medio = s.length * 4.1, px = X(v);
      if (px - medio < 1 || px + medio > W - 1 || px - medio < usado + 10) return;
      usado = px + medio;
      b += sl(px, H - B, px, H - B + 6, COL.eje, 1.4) + sx(px, H - B + 22, s, { size: 14 });
    });
    return figura(b, W, H, spec.alt || t('Intervalos sobre la recta real', 'Intervals sobre la recta real', 'Intervals on the number line'), spec.pie);
  }

  /* normal estándar con la zona central sombreada */
  function campanaZ(z, conf) {
    var f = function (x) { return dens(x, 0, 1); }, lim = Math.max(3.6, z + 0.5);
    return curva({ f: f, x0: -lim, x1: lim, H: 250, a: -z, b: z,
      ticks: [{ x: -z, l: '−' + nu(z, 3), linea: true, w: 700 }, { x: 0, l: '0' }, { x: z, l: nu(z, 3), linea: true, w: 700 }],
      alt: t('Normal estándar con la zona central sombreada', 'Normal estàndard amb la zona central ombrejada', 'Standard normal with the central region shaded'),
      pie: t('Zona azul: 1 − α = ', 'Zona blava: 1 − α = ', 'Blue region: 1 − α = ') + enPct(conf) + '. ' +
           t('Cada cola blanca: α/2 = ', 'Cada cua blanca: α/2 = ', 'Each white tail: α/2 = ') + nu((1 - conf) / 2, 4) + '.' });
  }

  /* muestra N(0,1) por Box–Muller a partir de un generador uniforme */
  function gauss(rnd) {
    var u = 1 - rnd(), v = rnd();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
  }

  /* ==================================================================
     7.1 · estimación puntual
     ================================================================== */
  R.puntual = function (node) {
    shell(node, t('Estimación puntual', 'Estimació puntual', 'Point estimation'),
      t('Escribe los datos de una muestra (separados por <code>;</code>) y un valor de corte. Verás la media, la proporción por encima del corte y las dos medidas de dispersión.',
        'Escriu les dades d’una mostra (separades per <code>;</code>) i un valor de tall. Veuràs la mitjana, la proporció per sobre del tall i les dues mesures de dispersió.',
        'Type the data of a sample (separated by <code>;</code>) and a cut-off value. You will see the mean, the proportion above the cut-off and both measures of spread.'),
      [
        { id: 'd', label: t('Datos de la muestra', 'Dades de la mostra', 'Sample data'), value: '18; 22; 25; 19; 31; 27; 16; 24; 29; 21; 33; 23' },
        { id: 'c', label: t('Proporción de datos mayores que', 'Proporció de dades més grans que', 'Proportion of data greater than'), value: '25' },
        { type: 'presets', list: [
          { label: t('Deberes (min)', 'Deures (min)', 'Homework (min)'), apply: preset({ d: '18; 22; 25; 19; 31; 27; 16; 24; 29; 21; 33; 23', c: 25 }) },
          { label: t('Paquetes (g)', 'Paquets (g)', 'Packets (g)'), apply: preset({ d: '498; 503; 497; 501; 505; 499; 502; 495; 500; 504', c: 500 }) },
          { label: t('Cinco datos', 'Cinc dades', 'Five values'), apply: preset({ d: '7; 9; 6; 10; 8', c: 8 }) }] }
      ],
      function (v) {
        var x = lista(v.d, t('Datos', 'Dades', 'Data')), c = num(v.c, t('Corte', 'Tall', 'Cut-off'));
        var n = x.length;
        if (n < 2 || n > 60) throw Error(t('Escribe entre 2 y 60 datos.', 'Escriu entre 2 i 60 dades.', 'Type between 2 and 60 values.'));
        var suma = x.reduce(function (s, y) { return s + y; }, 0), xm = suma / n;
        var sc = x.reduce(function (s, y) { return s + (y - xm) * (y - xm); }, 0);
        var fav = x.filter(function (y) { return y > c; }).length, p = fav / n;
        var h = '<div class="ap-grid2">' +
          tarjeta(t('Media muestral → estima μ', 'Mitjana mostral → estima μ', 'Sample mean → estimates μ'),
            KD('\\bar x=\\dfrac{\\sum x_i}{n}=\\dfrac{' + k(suma, 4) + '}{' + n + '}' + (red(xm, 4) === xm ? '=' : '\\approx ') + k(xm, 4)) + resultado(nu(xm, 4), 'x̄')) +
          tarjeta(t('Proporción muestral → estima p', 'Proporció mostral → estima p', 'Sample proportion → estimates p'),
            KD('\\hat p=\\dfrac{' + fav + '}{' + n + '}' + (red(p, 4) === p ? '=' : '\\approx ') + k(p, 4)) + resultado(enPct(p), t('mayores que ', 'més grans que ', 'greater than ') + nu(c, 4))) +
          '</div>';
        h += tarjeta(t('Dispersión', 'Dispersió', 'Spread'),
          KD('\\sigma_x^2=\\dfrac{\\sum(x_i-\\bar x)^2}{n}=\\dfrac{' + k(sc, 4) + '}{' + n + '}' + ig(sc / n, 4) + k(sc / n, 4) + '\\qquad \\sigma_x' + ig(Math.sqrt(sc / n), 4) + k(Math.sqrt(sc / n), 4)) +
          KD('s^2=\\dfrac{\\sum(x_i-\\bar x)^2}{n-1}=\\dfrac{' + k(sc, 4) + '}{' + (n - 1) + '}' + ig(sc / (n - 1), 4) + k(sc / (n - 1), 4) + '\\qquad s' + ig(Math.sqrt(sc / (n - 1)), 4) + k(Math.sqrt(sc / (n - 1)), 4)) +
          '<p>' + t('La cuasivarianza $s^2$ siempre es algo mayor que la varianza $\\sigma_x^2$.', 'La quasivariància $s^2$ sempre és una mica més gran que la variància $\\sigma_x^2$.', 'The quasi-variance $s^2$ is always slightly larger than the variance $\\sigma_x^2$.') + '</p>');
        var ok = n * p > 5 && n * (1 - p) > 5;
        h += (ok ? bien : aviso)(K('n\\hat p=' + fav + ',\\quad n\\hat q=' + (n - fav)) + '. ' +
          (ok ? t('La proporción muestral se podría tratar como normal.', 'La proporció mostral es podria tractar com a normal.', 'The sample proportion could be treated as normal.')
              : t('Con menos de 6 casos de algún tipo, la estimación de la proporción es muy poco fiable.', 'Amb menys de 6 casos d’algun tipus, l’estimació de la proporció és molt poc fiable.', 'With fewer than 6 cases of either kind, the estimate of the proportion is very unreliable.')));
        if (n <= 20) h += tabla(['$x_i$', '$x_i-\\bar x$', '$(x_i-\\bar x)^2$'], x.map(function (y) { return [nu(y, 4), nu(y - xm, 3), nu((y - xm) * (y - xm), 3)]; }));
        return h;
      });
  };

  /* ==================================================================
     7.2 · propiedades de los estimadores
     ================================================================== */
  R.dianas = function (node) {
    shell(node, t('Las cuatro dianas', 'Les quatre dianes', 'The four targets'),
      t('El centro de la diana es el parámetro. Cada punto es la estimación obtenida con una muestra distinta. Cambia el sesgo y la dispersión.',
        'El centre de la diana és el paràmetre. Cada punt és l’estimació obtinguda amb una mostra diferent. Canvia el biaix i la dispersió.',
        'The centre of the target is the parameter. Each dot is the estimate from a different sample. Change the bias and the spread.'),
      [
        { id: 'sg', label: t('Sesgo', 'Biaix', 'Bias'), type: 'select', value: '0', options: [{ value: '0', label: t('Nulo', 'Nul', 'None') }, { value: '1', label: t('Alto', 'Alt', 'High') }] },
        { id: 'dp', label: t('Dispersión', 'Dispersió', 'Spread'), type: 'select', value: '0', options: [{ value: '0', label: t('Pequeña (eficiente)', 'Petita (eficient)', 'Small (efficient)') }, { value: '1', label: t('Grande', 'Gran', 'Large') }] },
        { type: 'boton', label: t('Nuevos disparos', 'Nous trets', 'New shots'), onClick: function (c, ex) { ex.v = (ex.v || 0) + 1; } }
      ],
      function (v, ctl, ex) {
        var sg = Number(v.sg), dp = Number(v.dp), rnd = azar(7100 + 13 * (ex.v || 0) + 3 * sg + dp);
        var W = Math.min(ancho(), 340), c = W / 2, R0 = W * 0.46, g = '';
        [1, 0.75, 0.5, 0.25].forEach(function (f, i) { g += '<circle cx="' + c + '" cy="' + c + '" r="' + (R0 * f).toFixed(1) + '" fill="' + (i % 2 ? '#ffffff' : '#e8eef6') + '" stroke="#8a99ab" stroke-width="1.5"/>'; });
        g += sl(c - 9, c, c + 9, c, COL.texto, 2) + sl(c, c - 9, c, c + 9, COL.texto, 2);
        var mx = sg ? 0.45 : 0, my = sg ? -0.34 : 0, s = dp ? 0.23 : 0.07, sum = [0, 0], N = 40;
        for (var i = 0; i < N; i++) {
          var px = mx + s * gauss(rnd), py = my + s * gauss(rnd), d = Math.sqrt(px * px + py * py);
          if (d > 1.04) { px *= 1.04 / d; py *= 1.04 / d; }
          sum[0] += px; sum[1] += py;
          g += '<circle cx="' + (c + px * R0).toFixed(1) + '" cy="' + (c + py * R0).toFixed(1) + '" r="4" fill="' + COL.azul + '" fill-opacity=".85"/>';
        }
        var ax = sum[0] / N, ay = sum[1] / N, qx = c + ax * R0, qy = c + ay * R0;
        g += sl(qx - 10, qy - 10, qx + 10, qy + 10, COL.rojo, 4) + sl(qx - 10, qy + 10, qx + 10, qy - 10, COL.rojo, 4);
        var h = figura(g, W, W, t('Diana con las estimaciones', 'Diana amb les estimacions', 'Target with the estimates'),
          t('Cruz roja: promedio de todas las estimaciones.', 'Creu vermella: mitjana de totes les estimacions.', 'Red cross: average of all the estimates.'));
        var L = ['A', 'C', 'B', 'D'][dp * 2 + sg];
        var diag = {
          A: t('Estimador ideal: centrado y con poca dispersión.', 'Estimador ideal: centrat i amb poca dispersió.', 'Ideal estimator: unbiased with little spread.'),
          B: t('Centrado pero disperso. Se arregla aumentando n.', 'Centrat però dispers. S’arregla augmentant n.', 'Unbiased but spread out. It is fixed by increasing n.'),
          C: t('El más peligroso: resultados muy parecidos entre sí y todos equivocados.', 'El més perillós: resultats molt semblants entre si i tots equivocats.', 'The most dangerous: results very close to each other and all wrong.'),
          D: t('Sesgado y disperso: inservible.', 'Esbiaixat i dispers: inservible.', 'Biased and spread out: useless.')
        };
        h += resultado(t('Diana ', 'Diana ', 'Target ') + L, diag[L]);
        h += tabla([t('Diana', 'Diana', 'Target'), t('Sesgo', 'Biaix', 'Bias'), t('Dispersión', 'Dispersió', 'Spread')],
          [['A', t('nulo', 'nul', 'none'), t('pequeña', 'petita', 'small')], ['B', t('nulo', 'nul', 'none'), t('grande', 'gran', 'large')],
           ['C', t('alto', 'alt', 'high'), t('pequeña', 'petita', 'small')], ['D', t('alto', 'alt', 'high'), t('grande', 'gran', 'large')]]
            .map(function (f) { return { celdas: f, clase: f[0] === L ? 'ap-hi' : '' }; }));
        return h;
      });
  };

  /* lista de todas las muestras sin reemplazamiento (combinaciones) */
  function combinaciones(N, n) {
    var out = [];
    (function rec(ini, act) {
      if (act.length === n) { out.push(act.slice()); return; }
      for (var i = ini; i <= N - (n - act.length); i++) { act.push(i); rec(i + 1, act); act.pop(); }
    })(0, []);
    return out;
  }
  function puntos(vals, mu, alt, pie) {
    var W = ancho(), L = 22, Rr = 22, B = 36, T = 30;
    var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals), m = (hi - lo) * 0.08 || 1;
    lo -= m; hi += m;
    var X = function (v) { return L + (v - lo) / (hi - lo) * (W - L - Rr); };
    var pila = {}, alto = 0;
    vals.forEach(function (v) { var key = red(v, 6); pila[key] = (pila[key] || 0) + 1; alto = Math.max(alto, pila[key]); });
    var paso = Math.min(15, 150 / alto), H = T + alto * paso + B, g = '', r = Math.min(6, paso * 0.42);
    var cuenta = {};
    vals.forEach(function (v) {
      var key = red(v, 6); cuenta[key] = (cuenta[key] || 0) + 1;
      g += '<circle cx="' + X(v).toFixed(1) + '" cy="' + (H - B - (cuenta[key] - 0.5) * paso).toFixed(1) + '" r="' + r.toFixed(1) + '" fill="' + COL.azul + '"/>';
    });
    g += sl(X(mu), 24, X(mu), H - B, COL.rojo, 2, '6 5') + sx(Math.max(44, Math.min(W - 44, X(mu))), 16, 'μ = ' + nu(mu, 3), { size: 15, fill: COL.rojo, weight: 700 });
    g += sl(L, H - B, W - Rr, H - B, COL.eje, 1.6);
    marcasEje(lo, hi, W < 420 ? 4 : 7).forEach(function (v) {
      var px = X(v);
      if (px < 16 || px > W - 16) return;
      g += sl(px, H - B, px, H - B + 6, COL.eje, 1.4) + sx(px, H - B + 22, nu(v, 2), { size: 14 });
    });
    return figura(g, W, H, alt, pie);
  }

  R.centrado = function (node) {
    shell(node, t('¿Es centrada la media muestral?', 'És centrada la mitjana mostral?', 'Is the sample mean unbiased?'),
      t('Elige una población pequeña y un tamaño de muestra. El applet forma <b>todas</b> las muestras sin reemplazamiento y promedia sus medias.',
        'Tria una població petita i una mida de mostra. L’applet forma <b>totes</b> les mostres sense reemplaçament i fa la mitjana de les seves mitjanes.',
        'Choose a small population and a sample size. The applet builds <b>every</b> sample without replacement and averages their means.'),
      [
        { id: 'pob', label: t('Población (entre 3 y 7 valores)', 'Població (entre 3 i 7 valors)', 'Population (3 to 7 values)'), value: '2; 4; 6; 8; 13' },
        { id: 'n', label: '$n$', type: 'select', value: '3', options: [2, 3, 4].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { type: 'presets', list: [
          { label: t('Del 1 al 5', 'De l’1 al 5', '1 to 5'), apply: preset({ pob: '1; 2; 3; 4; 5' }) },
          { label: t('Con un dato extremo', 'Amb una dada extrema', 'With an outlier'), apply: preset({ pob: '3; 4; 5; 6; 32' }) },
          { label: t('Seis valores', 'Sis valors', 'Six values'), apply: preset({ pob: '10; 12; 15; 17; 20; 22' }) }] }
      ],
      function (v) {
        var P = lista(v.pob, t('Población', 'Població', 'Population')), n = Number(v.n);
        if (P.length < 3 || P.length > 7) throw Error(t('Escribe entre 3 y 7 valores.', 'Escriu entre 3 i 7 valors.', 'Type 3 to 7 values.'));
        if (n >= P.length) throw Error(t('n debe ser menor que el tamaño de la población.', 'n ha de ser més petita que la mida de la població.', 'n must be smaller than the population size.'));
        var mu = media(P), C = combinaciones(P.length, n);
        var M = C.map(function (c) { return media(c.map(function (i) { return P[i]; })); });
        var h = kvs([['μ', nu(mu, 4)], [t('Muestras posibles', 'Mostres possibles', 'Possible samples'), String(C.length)],
                     [t('Media de las medias', 'Mitjana de les mitjanes', 'Mean of the means'), nu(media(M), 4)]]);
        h += '<div class="ap-tuplas">' + C.map(function (c, j) {
          return '<span class="ap-tup' + (Math.abs(M[j] - mu) < 1e-9 ? ' ap-in3' : '') + '">{' + c.map(function (i) { return nu(P[i], 3); }).join('; ') + '} → ' + nu(M[j], 3) + '</span>';
        }).join('') + '</div>';
        h += puntos(M, mu, t('Medias de todas las muestras', 'Mitjanes de totes les mostres', 'Means of all samples'),
          t('Cada punto es la media de una muestra.', 'Cada punt és la mitjana d’una mostra.', 'Each dot is the mean of one sample.'));
        var exactas = M.filter(function (m) { return Math.abs(m - mu) < 1e-9; }).length;
        h += bien(K('E(\\bar X)=' + k(media(M), 4) + '=\\mu') + '. ' + t('Muestras que aciertan exactamente: ', 'Mostres que encerten exactament: ', 'Samples that hit exactly: ') + exactas + t(' de ', ' de ', ' out of ') + C.length + '. ' +
          t('Centrado no significa acertar: significa no desviarse siempre hacia el mismo lado.', 'Centrat no vol dir encertar: vol dir no desviar-se sempre cap al mateix costat.', 'Unbiased does not mean being right: it means not always missing on the same side.'));
        return h;
      });
  };

  R.cuasi = function (node) {
    shell(node, t('¿Por qué dividir entre n − 1?', 'Per què dividir entre n − 1?', 'Why divide by n − 1?'),
      t('Se forman todas las muestras <b>con reemplazamiento</b> y se promedian las dos varianzas. Compara cada promedio con $\\sigma^2$.',
        'Es formen totes les mostres <b>amb reemplaçament</b> i es fa la mitjana de les dues variàncies. Compara cada mitjana amb $\\sigma^2$.',
        'Every sample <b>with replacement</b> is built and both variances are averaged. Compare each average with $\\sigma^2$.'),
      [
        { id: 'pob', label: t('Población (entre 2 y 5 valores)', 'Població (entre 2 i 5 valors)', 'Population (2 to 5 values)'), value: '1; 2; 3' },
        { id: 'n', label: '$n$', type: 'select', value: '2', options: [2, 3].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { type: 'presets', list: [
          { label: '1; 2; 3', apply: preset({ pob: '1; 2; 3' }) },
          { label: '2; 6', apply: preset({ pob: '2; 6' }) },
          { label: '0; 4; 8; 12', apply: preset({ pob: '0; 4; 8; 12' }) }] }
      ],
      function (v) {
        var P = lista(v.pob, t('Población', 'Població', 'Population')), n = Number(v.n), N = P.length;
        if (N < 2 || N > 5) throw Error(t('Escribe entre 2 y 5 valores.', 'Escriu entre 2 i 5 valors.', 'Type 2 to 5 values.'));
        var mu = media(P), var_ = Math.pow(desv(P), 2), tot = Math.pow(N, n), filas = [], a = 0, b = 0, m = 0;
        for (var i = 0; i < tot; i++) {
          var x = [], q = i;
          for (var j = 0; j < n; j++) { x.unshift(P[q % N]); q = Math.floor(q / N); }
          var xm = media(x), sc = x.reduce(function (s, y) { return s + (y - xm) * (y - xm); }, 0);
          m += xm; a += sc / n; b += sc / (n - 1);
          if (tot <= 27) filas.push(['(' + x.map(function (y) { return nu(y, 3); }).join('; ') + ')', nu(xm, 3), nu(sc / n, 3), nu(sc / (n - 1), 3)]);
        }
        m /= tot; a /= tot; b /= tot;
        var h = kvs([['μ', nu(mu, 4)], ['σ²', nu(var_, 4)], [t('Muestras', 'Mostres', 'Samples'), String(tot)]]);
        if (tot <= 27) h += tabla([t('Muestra', 'Mostra', 'Sample'), '$\\bar x$', '$\\sigma_x^2$', '$s^2$'], filas);
        else h += nota(t('Hay demasiadas muestras para listarlas; se muestran solo los promedios.', 'Hi ha massa mostres per llistar-les; només es mostren les mitjanes.', 'There are too many samples to list; only the averages are shown.'));
        h += '<div class="ap-grid2">' +
          tarjeta(t('Varianza muestral (entre n)', 'Variància mostral (entre n)', 'Sample variance (divide by n)'),
            resultado(nu(a, 4), t('promedio: se queda corta', 'mitjana: es queda curta', 'average: it falls short')) +
            KD('E(\\sigma_x^2)=\\dfrac{n-1}{n}\\,\\sigma^2=\\dfrac{' + (n - 1) + '}{' + n + '}\\cdot ' + k(var_, 4) + '' + ig(var_ * (n - 1) / n, 4) + k(var_ * (n - 1) / n, 4)), 'ap-card-ko') +
          tarjeta(t('Cuasivarianza (entre n − 1)', 'Quasivariància (entre n − 1)', 'Quasi-variance (divide by n − 1)'),
            resultado(nu(b, 4), t('promedio: coincide con σ²', 'mitjana: coincideix amb σ²', 'average: it equals σ²')) +
            KD('E(s^2)=\\sigma^2=' + k(var_, 4)), 'ap-card-ok') + '</div>';
        h += nota(t('La media de las medias muestrales es ', 'La mitjana de les mitjanes mostrals és ', 'The mean of the sample means is ') + nu(m, 4) + ' = μ.');
        return h;
      });
  };

  R.eficiencia = function (node) {
    shell(node, t('Media contra mediana', 'Mitjana contra mediana', 'Mean versus median'),
      t('Se toman 1500 muestras de una población normal con $\\mu=50$ y $\\sigma=10$. En cada una se calculan la media y la mediana.',
        'Es prenen 1500 mostres d’una població normal amb $\\mu=50$ i $\\sigma=10$. A cadascuna es calculen la mitjana i la mediana.',
        '1500 samples are taken from a normal population with $\\mu=50$ and $\\sigma=10$. The mean and the median of each one are computed.'),
      [
        { id: 'n', label: t('Tamaño de cada muestra, $n$', 'Mida de cada mostra, $n$', 'Size of each sample, $n$'), type: 'select', value: '25', options: [5, 25, 100, 400].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { type: 'boton', label: t('Otras 1500 muestras', '1500 mostres més', 'Another 1500 samples'), onClick: function (c, ex) { ex.v = (ex.v || 0) + 1; } }
      ],
      function (v, ctl, ex) {
        var n = Number(v.n), rnd = azar(7201 + 31 * (ex.v || 0) + n), M = [], D = [], S = 1500, x = new Float64Array(n);
        for (var i = 0; i < S; i++) {
          var s = 0;
          for (var j = 0; j < n; j++) { x[j] = 50 + 10 * gauss(rnd); s += x[j]; }
          x.sort();
          M.push(s / n);
          D.push(n % 2 ? x[(n - 1) / 2] : (x[n / 2 - 1] + x[n / 2]) / 2);
        }
        var semi = 3.6 * 12.5 / Math.sqrt(n), w = semi * 2 / 40, x0 = 50 - semi + w / 2;
        var marcas = marcasEje(50 - semi, 50 + semi, ancho() < 420 ? 4 : 6);
        var h = histograma({ vals: M, x0: x0, x1: 50 + semi - w / 2, w: w, ticks: marcas, H: 210, alt: t('Histograma de las medias', 'Histograma de les mitjanes', 'Histogram of the means'),
          pie: t('Medias de las 1500 muestras.', 'Mitjanes de les 1500 mostres.', 'Means of the 1500 samples.') });
        h += histograma({ vals: D, x0: x0, x1: 50 + semi - w / 2, w: w, ticks: marcas, H: 210, color: COL.naranja, alt: t('Histograma de las medianas', 'Histograma de les medianes', 'Histogram of the medians'),
          pie: t('Medianas de las mismas muestras (misma escala horizontal).', 'Medianes de les mateixes mostres (mateixa escala horitzontal).', 'Medians of the same samples (same horizontal scale).') });
        var sm = desv(M), sd = desv(D);
        h += tabla([t('Estimador', 'Estimador', 'Estimator'), t('Promedio', 'Valor mitjà', 'Average'), t('Desviación típica observada', 'Desviació típica observada', 'Observed standard deviation')],
          [[t('Media', 'Mitjana', 'Mean'), nf(media(M), 3), nf(sm, 3)], [t('Mediana', 'Mediana', 'Median'), nf(media(D), 3), nf(sd, 3)]]);
        h += nota(t('Teoría para la media: ', 'Teoria per a la mitjana: ', 'Theory for the mean: ') + K('\\sigma/\\sqrt n=10/\\sqrt{' + n + '}' + ig(10 / Math.sqrt(n), 3) + k(10 / Math.sqrt(n), 3)) + '. ' +
          t('Las dos se centran en 50, pero la mediana se dispersa ', 'Totes dues se centren en 50, però la mediana es dispersa ', 'Both centre on 50, but the median is spread ') + nf(sd / sm, 2) + t(' veces más. Al crecer n, las dos se concentran (son consistentes).', ' vegades més. Quan n creix, totes dues es concentren (són consistents).', ' times as much. As n grows, both concentrate (they are consistent).'));
        return h;
      });
  };

  /* ==================================================================
     7.3 · intervalos de confianza
     ================================================================== */
  R.valorCritico = function (node) {
    shell(node, t('El valor crítico', 'El valor crític', 'The critical value'),
      t('Elige el nivel de confianza, o escribe otro, y sigue los pasos hasta $z_{\\alpha/2}$.',
        'Tria el nivell de confiança, o escriu-ne un altre, i segueix els passos fins a $z_{\\alpha/2}$.',
        'Choose the confidence level, or type another one, and follow the steps to $z_{\\alpha/2}$.'),
      [
        { id: 'niv', label: t('Nivel de confianza', 'Nivell de confiança', 'Confidence level'), type: 'select', value: '0.95',
          options: opNiveles().concat([{ value: 'otro', label: t('Otro…', 'Un altre…', 'Other…') }]) },
        { id: 'otro', label: t('Otro nivel (en %)', 'Un altre nivell (en %)', 'Other level (in %)'), value: '92' }
      ],
      function (v, ctl) {
        ver(ctl, 'otro', v.niv === 'otro');
        var conf = v.niv === 'otro' ? num(v.otro, t('Nivel', 'Nivell', 'Level')) / 100 : Number(v.niv);
        if (!(conf >= 0.5 && conf <= 0.999)) throw Error(t('Escribe un nivel entre 50 y 99,9.', 'Escriu un nivell entre 50 i 99,9.', 'Type a level between 50 and 99.9.'));
        var alfa = 1 - conf, a2 = alfa / 2, p = 1 - a2, z = zNivel(conf);
        var interp = Math.abs(z * 100 - Math.round(z * 100)) > 0.01;
        var h = pasos([
          K('1-\\alpha=' + k(conf, 4)) + ' ⇒ ' + K('\\alpha=' + k(alfa, 4)),
          t('El intervalo puede fallar por los dos lados: ', 'L’interval pot fallar pels dos costats: ', 'The interval can miss on both sides: ') + K('\\alpha/2=' + k(a2, 5)),
          t('En la tabla se busca ', 'A la taula es busca ', 'Look up in the table ') + K('P(Z<z_{\\alpha/2})=1-\\alpha/2=' + k(p, 5)),
          (interp
            ? t('Esa probabilidad queda entre dos valores de la tabla: se toma el punto medio, ', 'Aquesta probabilitat queda entre dos valors de la taula: es pren el punt mitjà, ', 'That probability falls between two table entries: take the midpoint, ') + K('z_{\\alpha/2}=' + k(z, 3))
            : t('El valor de la tabla más próximo es ', 'El valor de la taula més proper és ', 'The closest table entry is ') + K('z_{\\alpha/2}=' + k(z, 2)) + ' (' + K('\\Phi(' + k(z, 2) + ')=' + kf(tabZ(z), 4)) + ')')
        ]);
        h += resultado(nu(z, 3), K('z_{\\alpha/2}'));
        return h + campanaZ(z, conf);
      });
  };

  R.leerIntervalo = function (node) {
    shell(node, t('Leer un intervalo al revés', 'Llegir un interval al revés', 'Reading an interval backwards'),
      t('A partir de los extremos se recuperan la estimación puntual y el error máximo. Si además conoces el error típico, sale el nivel de confianza.',
        'A partir dels extrems es recuperen l’estimació puntual i l’error màxim. Si a més coneixes l’error típic, surt el nivell de confiança.',
        'From the end points you recover the point estimate and the maximum error. If you also know the standard error, you get the confidence level.'),
      [
        { id: 'a', label: t('Extremo inferior, $a$', 'Extrem inferior, $a$', 'Lower end, $a$'), value: '-1.5' },
        { id: 'b', label: t('Extremo superior, $b$', 'Extrem superior, $b$', 'Upper end, $b$'), value: '6.5' },
        { id: 'et', label: t('Error típico (opcional)', 'Error típic (opcional)', 'Standard error (optional)'), value: '' },
        { type: 'presets', list: [
          { label: t('Rentabilidad (%)', 'Rendibilitat (%)', 'Return (%)'), apply: preset({ a: -1.5, b: 6.5, et: '' }) },
          { label: t('Peso (kg)', 'Pes (kg)', 'Weight (kg)'), apply: preset({ a: 68.04, b: 71.96, et: 1 }) },
          { label: t('Proporción', 'Proporció', 'Proportion'), apply: preset({ a: 0.32, b: 0.4, et: 0.0243 }) }] }
      ],
      function (v) {
        var a = num(v.a, 'a'), b = num(v.b, 'b');
        if (!(b > a)) throw Error(t('b debe ser mayor que a.', 'b ha de ser més gran que a.', 'b must be greater than a.'));
        var c = (a + b) / 2, E = (b - a) / 2;
        var h = '<div class="ap-grid2">' +
          tarjeta(t('Estimación puntual (centro)', 'Estimació puntual (centre)', 'Point estimate (centre)'), KD('\\dfrac{a+b}{2}=\\dfrac{' + k(a, 4) + '+' + (b < 0 ? '(' + k(b, 4) + ')' : k(b, 4)) + '}{2}=' + k(c, 4))) +
          tarjeta(t('Error máximo (radio)', 'Error màxim (radi)', 'Maximum error (radius)'), KD('E=\\dfrac{b-a}{2}=' + k(E, 4)) + KD('L=b-a=' + k(2 * E, 4))) + '</div>';
        h += recta({ items: [{ lo: a, hi: b, l: par(a, b, 4) }] });
        if (String(v.et).trim() !== '') {
          var et = positivo(v.et, t('Error típico', 'Error típic', 'Standard error'));
          var z = red(E / et, 3);
          var z2 = Math.abs(z - 1.645) < 0.003 ? 1.645 : Math.abs(z - 2.575) < 0.003 ? 2.575 : red(z, 2);
          var conf = 2 * red(Phi(z2), 4) - 1;
          if (z2 === 1.645) conf = 0.9; else if (z2 === 2.575) conf = 0.99; else if (z2 === 1.96) conf = 0.95;
          h += tarjeta(t('Nivel de confianza', 'Nivell de confiança', 'Confidence level'),
            KD('z_{\\alpha/2}=\\dfrac{E}{\\text{' + t('error típico', 'error típic', 'standard error') + '}}=\\dfrac{' + k(E, 4) + '}{' + k(et, 4) + '}' + ig(z2, 3) + k(z2, 3)) +
            resultado(enPct(conf), '1 − α'));
        }
        if (a < 0 && b > 0) h += aviso(t('El intervalo contiene el 0: con estos datos no se puede asegurar ni el signo del parámetro.', 'L’interval conté el 0: amb aquestes dades no es pot assegurar ni el signe del paràmetre.', 'The interval contains 0: with these data not even the sign of the parameter can be asserted.'));
        return h;
      });
  };

  R.cobertura = function (node) {
    shell(node, t('¿Qué significa el 95 %?', 'Què vol dir el 95 %?', 'What does 95% mean?'),
      t('Aquí conocemos el valor verdadero, $\\mu=100$ (con $\\sigma=15$). Cada raya es el intervalo calculado con una muestra distinta. Las rojas no contienen a $\\mu$.',
        'Aquí coneixem el valor veritable, $\\mu=100$ (amb $\\sigma=15$). Cada ratlla és l’interval calculat amb una mostra diferent. Les vermelles no contenen $\\mu$.',
        'Here we know the true value, $\\mu=100$ (with $\\sigma=15$). Each line is the interval from a different sample. The red ones miss $\\mu$.'),
      [
        campoNivel('0.95', [0.8, 0.9, 0.95, 0.99]),
        { id: 'n', label: '$n$', type: 'select', value: '30', options: [10, 30, 100].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { type: 'boton', label: t('Otras 50 muestras', '50 mostres més', 'Another 50 samples'), onClick: function (c, ex) { ex.v = (ex.v || 0) + 1; } }
      ],
      function (v, ctl, ex) {
        var conf = Number(v.niv), n = Number(v.n), z = zNivel(conf), se = 15 / Math.sqrt(n), E = z * se;
        var key = v.niv + '/' + n;
        if (ex.key !== key) { ex.key = key; ex.v = 0; }
        var tot = 0, ac = 0, ultimas = [], acUlt = 0;
        for (var t_ = 0; t_ <= ex.v; t_++) {
          var rnd = azar(7301 + 101 * t_ + n + Math.round(conf * 1000));
          for (var i = 0; i < 50; i++) {
            var xm = 100 + se * gauss(rnd), ok = Math.abs(xm - 100) <= E;
            tot++; if (ok) ac++;
            if (t_ === ex.v) { ultimas.push([xm, ok]); if (ok) acUlt++; }
          }
        }
        var W = ancho(), L = 12, Rr = 12, T = 28, B = 32, paso = 7, H = T + 50 * paso + B;
        var semi = Math.max(4.4 * se, E + 3.4 * se), lo = 100 - semi, hi = 100 + semi;
        var X = function (x) { return L + (x - lo) / (hi - lo) * (W - L - Rr); };
        var g = sl(X(100), 22, X(100), H - B, COL.texto, 2, '6 5') + sx(X(100), 15, 'μ = 100', { size: 15, weight: 700 });
        ultimas.forEach(function (u, i) {
          var y = T + i * paso + 3, c = u[1] ? COL.azul : COL.rojo;
          g += sl(Math.max(L, X(u[0] - E)), y, Math.min(W - Rr, X(u[0] + E)), y, c, u[1] ? 2.4 : 3.6);
          g += '<circle cx="' + X(u[0]).toFixed(1) + '" cy="' + y + '" r="2.4" fill="' + c + '"/>';
        });
        g += sl(L, H - B, W - Rr, H - B, COL.eje, 1.6);
        marcasEje(lo, hi, W < 420 ? 4 : 6).forEach(function (m) {
          var px = X(m);
          if (px < 18 || px > W - 18) return;
          g += sl(px, H - B, px, H - B + 6, COL.eje, 1.4) + sx(px, H - B + 22, nu(m, 2), { size: 14 });
        });
        var h = kvs([[t('Aciertos en estas 50', 'Encerts en aquestes 50', 'Hits in these 50'), acUlt + ' / 50'],
                     [t('Acumulado', 'Acumulat', 'Running total'), ac + ' / ' + tot + ' (' + enPct(ac / tot, 1) + ')']]);
        h += figura(g, W, H, t('Cincuenta intervalos de confianza', 'Cinquanta intervals de confiança', 'Fifty confidence intervals'),
          t('Todos tienen la misma amplitud; lo que cambia de muestra a muestra es el centro.', 'Tots tenen la mateixa amplitud; el que canvia de mostra a mostra és el centre.', 'They all have the same width; what changes from sample to sample is the centre.'));
        h += nota(K('E=z_{\\alpha/2}\\dfrac{\\sigma}{\\sqrt n}=' + k(z, 3) + '\\cdot\\dfrac{15}{\\sqrt{' + n + '}}' + ig(E, 3) + k(E, 3)) + '. ' +
          t('A la larga, la proporción de aciertos se acerca a ', 'A la llarga, la proporció d’encerts s’acosta a ', 'In the long run the proportion of hits approaches ') + enPct(conf) + '.');
        return h;
      });
  };

  /* ==================================================================
     7.4 · intervalo de confianza para la media
     ================================================================== */
  R.icMedia = function (node) {
    shell(node, t('Intervalo para la media', 'Interval per a la mitjana', 'Interval for the mean'),
      t('Indica la media de la muestra, qué desviación típica te dan, el tamaño y el nivel de confianza.',
        'Indica la mitjana de la mostra, quina desviació típica et donen, la mida i el nivell de confiança.',
        'Give the sample mean, which standard deviation you have, the size and the confidence level.'),
      [
        { id: 'x', label: t('Media muestral, $\\bar x$', 'Mitjana mostral, $\\bar x$', 'Sample mean, $\\bar x$'), value: '32' },
        { id: 'tipo', label: t('La desviación típica es de…', 'La desviació típica és de…', 'The standard deviation is of…'), type: 'select', value: 'pob',
          options: [{ value: 'pob', label: t('la población (σ)', 'la població (σ)', 'the population (σ)') }, { value: 'mu', label: t('la muestra (σx)', 'la mostra (σx)', 'the sample (σx)') }] },
        { id: 's', label: t('Desviación típica', 'Desviació típica', 'Standard deviation'), value: '12' },
        { id: 'n', label: '$n$', value: '144', inputmode: 'numeric' },
        campoNivel('0.95'),
        { type: 'presets', list: [
          { label: t('Trayecto (min)', 'Trajecte (min)', 'Commute (min)'), apply: preset({ x: 32, tipo: 'pob', s: 12, n: 144, niv: '0.95' }) },
          { label: t('Sueño (h)', 'Son (h)', 'Sleep (h)'), apply: preset({ x: 7.1, tipo: 'pob', s: 1.1, n: 121, niv: '0.95' }) },
          { label: t('Mochilas (kg)', 'Motxilles (kg)', 'Backpacks (kg)'), apply: preset({ x: 4.8, tipo: 'mu', s: 1.2, n: 50, niv: '0.9' }) },
          { label: t('Atención (min)', 'Atenció (min)', 'Attention (min)'), apply: preset({ x: 18.5, tipo: 'pob', s: 4, n: 25, niv: '0.99' }) }] }
      ],
      function (v) {
        var x = num(v.x, 'x̄'), s = positivo(v.s, 'σ'), n = entero(v.n, 2, 10000000, 'n'), conf = Number(v.niv), z = zNivel(conf);
        var pob = v.tipo === 'pob', et = s / Math.sqrt(pob ? n : n - 1), E = z * et;
        var d = Math.max(2, cifras(E) + 1);
        var h = pasos([
          t('Datos: ', 'Dades: ', 'Data: ') + K('\\bar x=' + k(x, 4) + ',\\quad ' + (pob ? '\\sigma' : '\\sigma_x') + '=' + k(s, 4) + ',\\quad n=' + n),
          t('Valor crítico: ', 'Valor crític: ', 'Critical value: ') + K('z_{\\alpha/2}=' + k(z, 3)),
          t('Error típico: ', 'Error típic: ', 'Standard error: ') + K(pob ? '\\dfrac{\\sigma}{\\sqrt n}=\\dfrac{' + k(s, 4) + '}{\\sqrt{' + n + '}}' + ig(et, Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(et) || 1))))) + sig(et) : '\\dfrac{\\sigma_x}{\\sqrt{n-1}}=\\dfrac{' + k(s, 4) + '}{\\sqrt{' + (n - 1) + '}}' + ig(et, Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(et) || 1))))) + sig(et)),
          t('Error máximo: ', 'Error màxim: ', 'Maximum error: ') + K('E=' + k(z, 3) + '\\cdot ' + sig(et) + '' + ig(E, d) + k(E, d)),
          t('Intervalo: ', 'Interval: ', 'Interval: ') + K('(\\bar x-E;\\ \\bar x+E)=' + parT(x - E, x + E, d))
        ]);
        h += resultado(par(x - E, x + E, d), t('intervalo de confianza al ', 'interval de confiança al ', 'confidence interval at ') + enPct(conf));
        var otros = [0.9, 0.95, 0.99], cols = ['#2e7d32', '#1a6fc4', '#8e24aa'];
        h += recta({ items: otros.map(function (c, i) { var e = zNivel(c) * et; return { lo: x - e, hi: x + e, color: cols[i], l: enPct(c) + ': ' + par(x - e, x + e, d) }; }),
          pie: t('Misma muestra, tres niveles: más confianza, intervalo más ancho.', 'Mateixa mostra, tres nivells: més confiança, interval més ample.', 'Same sample, three levels: more confidence, wider interval.') });
        if (!pob && n <= 30) h += aviso(t('Con σ desconocida y $n\\le 30$ este cálculo no es fiable: se necesitaría la distribución t de Student, que queda fuera del curso.', 'Amb σ desconeguda i $n\\le 30$ aquest càlcul no és fiable: caldria la distribució t de Student, que queda fora del curs.', 'With σ unknown and $n\\le 30$ this calculation is not reliable: Student’s t distribution would be needed, which is beyond this course.'));
        else if (n <= 30) h += aviso(t('Con $n\\le 30$ solo es válido si la población es normal. El enunciado tiene que decirlo.', 'Amb $n\\le 30$ només és vàlid si la població és normal. L’enunciat ho ha de dir.', 'With $n\\le 30$ it is only valid if the population is normal. The question has to say so.'));
        else h += bien(K('n=' + n + '>30') + ': ' + t('la media muestral es aproximadamente normal.', 'la mitjana mostral és aproximadament normal.', 'the sample mean is approximately normal.'));
        return h;
      });
  };

  /* ==================================================================
     7.5 · error máximo y tamaño de la muestra
     ================================================================== */
  R.tamMedia = function (node) {
    shell(node, t('¿Cuántos datos necesito?', 'Quantes dades necessito?', 'How much data do I need?'),
      t('Fija el error máximo que admites y el nivel de confianza. El applet calcula el tamaño mínimo de la muestra.',
        'Fixa l’error màxim que admets i el nivell de confiança. L’applet calcula la mida mínima de la mostra.',
        'Set the largest error you accept and the confidence level. The applet computes the minimum sample size.'),
      [
        { id: 's', label: '$\\sigma$', value: '12' },
        { id: 'e', label: t('Error máximo, $E$', 'Error màxim, $E$', 'Maximum error, $E$'), value: '3' },
        campoNivel('0.95'),
        { type: 'presets', list: [
          { label: t('Trayecto (min)', 'Trajecte (min)', 'Commute (min)'), apply: preset({ s: 12, e: 3, niv: '0.95' }) },
          { label: t('Sueño (h)', 'Son (h)', 'Sleep (h)'), apply: preset({ s: 1.1, e: 0.15, niv: '0.9' }) },
          { label: t('Depósitos (ml)', 'Dipòsits (ml)', 'Containers (ml)'), apply: preset({ s: 35, e: 5, niv: '0.99' }) }] }
      ],
      function (v) {
        var s = positivo(v.s, 'σ'), e = positivo(v.e, 'E'), conf = Number(v.niv), z = zNivel(conf);
        var lim = Math.pow(z * s / e, 2);
        if (lim > 1e9) throw Error(t('El tamaño sale desorbitado: revisa los datos.', 'La mida surt desorbitada: revisa les dades.', 'The size is huge: check the data.'));
        var n = Math.max(1, Math.ceil(lim - 1e-9));
        var Ede = function (m) { return z * s / Math.sqrt(m); };
        var h = pasos([
          t('Condición: ', 'Condició: ', 'Condition: ') + K('z_{\\alpha/2}\\dfrac{\\sigma}{\\sqrt n}\\le E'),
          t('Se despeja $n$: ', 'S’aïlla $n$: ', 'Solve for $n$: ') + K('n\\ge\\left(\\dfrac{z_{\\alpha/2}\\,\\sigma}{E}\\right)^2=\\left(\\dfrac{' + k(z, 3) + '\\cdot ' + k(s, 4) + '}{' + k(e, 4) + '}\\right)^2' + ig(lim, 2) + k(lim, 2)),
          t('Se redondea <b>siempre hacia arriba</b>.', 'S’arrodoneix <b>sempre cap amunt</b>.', 'Always round <b>up</b>.')
        ]);
        h += resultado(String(n), t('tamaño mínimo de la muestra', 'mida mínima de la mostra', 'minimum sample size'));
        var filas = [{ celdas: [String(n), nf(Ede(n), 4), t('cumple', 'compleix', 'meets it')], clase: 'ap-hi' }];
        if (n > 1) filas.unshift([String(n - 1), nf(Ede(n - 1), 4), t('no cumple', 'no compleix', 'does not')]);
        h += tabla(['$n$', t('Error que se obtiene', 'Error que s’obté', 'Resulting error'), t('¿Error ≤ E?', 'Error ≤ E?', 'Error ≤ E?')], filas);
        return h;
      });
  };

  R.rendimientos = function (node) {
    shell(node, t('Cada vez cuesta más', 'Cada vegada costa més', 'Ever more expensive'),
      t('Mueve $n$ y observa cómo baja el error máximo. La curva se aplana enseguida.',
        'Mou $n$ i observa com baixa l’error màxim. La corba s’aplana de seguida.',
        'Move $n$ and watch the maximum error fall. The curve soon flattens.'),
      [
        { id: 's', label: '$\\sigma$', value: '12' },
        campoNivel('0.95'),
        { id: 'n', label: '$n$', type: 'range', min: 10, max: 1000, step: 10, value: 100 }
      ],
      function (v) {
        var s = positivo(v.s, 'σ'), z = zNivel(Number(v.niv)), n = Number(v.n);
        var f = function (m) { return z * s / Math.sqrt(m); };
        var h = resultado(corto(f(n)), K('E=' + k(z, 3) + '\\cdot\\dfrac{' + k(s, 4) + '}{\\sqrt{' + n + '}}'));
        h += curva({ f: f, x0: 10, x1: 1000, H: 250, ticks: [{ x: n, l: 'n = ' + n, linea: true, w: 700 }, { x: 10, l: '10' }, { x: 250, l: '250' }, { x: 500, l: '500' }, { x: 750, l: '750' }, { x: 1000, l: '1000' }],
          alt: t('Error máximo en función de n', 'Error màxim en funció de n', 'Maximum error as a function of n') });
        h += tabla(['$n$', '$E$', t('Coste relativo', 'Cost relatiu', 'Relative cost')], [25, 100, 400, 1600, 6400].map(function (m) { return [String(m), corto(f(m)), '×' + (m / 25)]; }));
        return h + nota(t('Cada vez que multiplicas $n$ por 4, el error solo se divide entre 2.', 'Cada vegada que multipliques $n$ per 4, l’error només es divideix entre 2.', 'Every time you multiply $n$ by 4, the error is only halved.'));
      });
  };

  R.nivelConfianza = function (node) {
    shell(node, t('¿Con qué confianza se ha hecho?', 'Amb quina confiança s’ha fet?', 'What confidence was used?'),
      t('Problema inverso: conocidos el error máximo, $\\sigma$ y $n$, hay que hallar $1-\\alpha$.',
        'Problema invers: coneguts l’error màxim, $\\sigma$ i $n$, cal trobar $1-\\alpha$.',
        'Inverse problem: given the maximum error, $\\sigma$ and $n$, find $1-\\alpha$.'),
      [
        { id: 'e', label: t('Error máximo, $E$', 'Error màxim, $E$', 'Maximum error, $E$'), value: '1.5' },
        { id: 's', label: '$\\sigma$', value: '9' },
        { id: 'n', label: '$n$', value: '144', inputmode: 'numeric' },
        { type: 'presets', list: [
          { label: t('Ejemplo A', 'Exemple A', 'Example A'), apply: preset({ e: 1.5, s: 9, n: 144 }) },
          { label: t('Ejemplo B', 'Exemple B', 'Example B'), apply: preset({ e: 0.5, s: 3, n: 100 }) },
          { label: t('Ejemplo C', 'Exemple C', 'Example C'), apply: preset({ e: 4, s: 20, n: 81 }) }] }
      ],
      function (v) {
        var e = positivo(v.e, 'E'), s = positivo(v.s, 'σ'), n = entero(v.n, 1, 10000000, 'n');
        var z0 = e * Math.sqrt(n) / s;
        var z = Math.abs(z0 - 1.645) < 0.003 ? 1.645 : Math.abs(z0 - 2.575) < 0.003 ? 2.575 : red(z0, 2);
        var p = z === 1.645 ? 0.95 : z === 2.575 ? 0.995 : tabZ(z);
        var conf = red(2 * p - 1, 4);
        var h = pasos([
          K('z_{\\alpha/2}=\\dfrac{E\\sqrt n}{\\sigma}=\\dfrac{' + k(e, 4) + '\\cdot\\sqrt{' + n + '}}{' + k(s, 4) + '}' + ig(z, 3) + k(z, 3)),
          t('Tabla: ', 'Taula: ', 'Table: ') + K('P(Z<' + k(z, 3) + ')=' + k(p, 4)),
          K('\\alpha/2=1-' + k(p, 4) + '=' + k(1 - p, 4) + '\\quad\\Rightarrow\\quad \\alpha=' + k(2 * (1 - p), 4)),
          K('1-\\alpha=1-' + k(2 * (1 - p), 4) + '=' + k(conf, 4))
        ]);
        h += resultado(enPct(conf), t('nivel de confianza', 'nivell de confiança', 'confidence level'));
        return h + campanaZ(z, conf);
      });
  };

  /* ------------------------------------------------------------------
     API y arranque
     ------------------------------------------------------------------ */
  function ancho() { return ANCHO; }
  window.EST7 = {
    registry: R, LANG: LANG, t: t, COMA: COMA, red: red, nu: nu, nf: nf, k: k, kf: kf, pct: pct,
    K: K, KD: KD, esc: esc, num: num, entero: entero, prob: prob, escribe: escribe,
    Phi: Phi, tabZ: tabZ, invTab: invTab, dens: dens,
    COL: COL, sx: sx, sl: sl, sr: sr, figura: figura, curva: curva,
    azar: azar, sortea: sortea, media: media, desv: desv, histograma: histograma,
    shell: shell, ancho: ancho, lista: lista, PCT: PCT, enPct: enPct, positivo: positivo, cifras: cifras, sig: sig, corto: corto, par: par, parT: parT, zNivel: zNivel, opNiveles: opNiveles, campoNivel: campoNivel, ver: ver, marcasEje: marcasEje, recta: recta, campanaZ: campanaZ, gauss: gauss, resultado: resultado, tarjeta: tarjeta, nota: nota, aviso: aviso, bien: bien,
    mal: mal, kvs: kvs, tabla: tabla, pasos: pasos, preset: preset, quiz: quiz
  };

  function boot() {
    document.querySelectorAll('[data-applet-est7]').forEach(function (n) {
      if (n.dataset.mounted) return;
      n.dataset.mounted = 1;
      var f = R[n.dataset.appletEst7];
      try {
        if (!f) throw Error('applet: ' + n.dataset.appletEst7);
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
