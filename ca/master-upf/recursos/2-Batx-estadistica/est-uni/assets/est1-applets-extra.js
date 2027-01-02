/* =====================================================================
   est1-applets-extra.js · Estadística unidimensional · 2.º Bachillerato
   Versión 2 · visualización y manipulación

   Sustituye el módulo anterior. Depende de window.EST1 (est1-applets.js).

   Applets registrados aquí (16):
     clasificador · tabla · agrupador · centralizacion · atipicos
     cuantiles · interpolacion · dispersion · intervalo · empirica
     tipificacion · graficas · boxplot · laboratorio · entrenador
     diagnostico

   JavaScript plano, gráficos SVG propios, sin OJS, CDN ni dependencias
   de red. Los estilos de composición se inyectan desde este archivo,
   por lo que no es necesario modificar est1-applets.css.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST1;
  if (!S) return;

  var R = S.registry;

  /* ---------------------------------------------------------------
     0 · utilidades básicas
     --------------------------------------------------------------- */

  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var K = function (t) { return '<span data-tex="' + esc(t) + '"></span>'; };
  var KD = function (t) { return '<span data-tex="' + esc(t) + '" data-display="1"></span>'; };

  /* redondeo con punto decimal (uso interno y KaTeX) */
  var fmt = function (x, d) {
    d = d === undefined ? 3 : d;
    if (!Number.isFinite(x)) return '—';
    var y = Math.round(x * Math.pow(10, d)) / Math.pow(10, d);
    return String(Object.is(y, -0) ? 0 : y);
  };
  /* coma decimal para todo el texto visible en español */
  var nc = function (x, d) { return fmt(x, d).replace('.', ','); };
  /* coma decimal dentro de KaTeX */
  var kf = function (x, d) { return fmt(x, d).replace('.', '{,}'); };

  var ok = function (m) { return '<div class="mx-ok">' + m + '</div>'; };
  var info = function (m) { return '<div class="mx-info">' + m + '</div>'; };
  var warn = function (m) { return '<div class="mx-warn">' + m + '</div>'; };
  var bad = function (m) { return '<div class="mx-bad ap-err">' + m + '</div>'; };

  var COL = {
    dato: '#4e79a7',
    datoBorde: '#2f4f6f',
    media: '#e07b00',
    mediana: '#c62828',
    moda: '#6a3d9a',
    banda: '#76b7b2',
    pk: '#d81b60',
    eje: '#455a64',
    guia: '#cfd8dc',
    texto: '#263238'
  };

  /* ---------------------------------------------------------------
     1 · estilos de composición (inyectados una sola vez)
     --------------------------------------------------------------- */

  (function injectCss() {
    if (document.getElementById('est1-extra-css')) return;
    var css =
      '.ap-split{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);' +
      'gap:1rem;align-items:start;margin:.6rem 0}' +
      '.ap-pane{min-width:0}.ap-pane .ap-tbl{width:100%;margin-top:0}' +
      '.ap-fig{margin:.5rem 0}.ap-fig svg{display:block;max-width:100%;height:auto}' +
      '.ap-figcap{font-size:.78rem;color:#546e7a;margin:.25rem 0 0;line-height:1.35}' +
      '.ap-legend{list-style:none;padding:0;margin:.4rem 0 0;display:flex;' +
      'flex-wrap:wrap;gap:.35rem .95rem}' +
      '.ap-legend li{display:flex;align-items:center;gap:.35rem;font-size:.8rem;color:#37474f}' +
      '.ap-legend svg{display:block}' +
      '.mx-field.ap-off{opacity:.5}' +
      '.mx-in:disabled{background:#eceff1;cursor:not-allowed}' +
      '.ap-tbl td.ap-hl,.ap-tbl th.ap-hl{background:#eef3fa;font-weight:700}' +
      '.ap-chips{display:flex;flex-wrap:wrap;gap:.35rem;margin:.5rem 0}' +
      '.ap-chip{font-size:.78rem;border:1px solid #cfd8dc;background:#f6f8fa;' +
      'border-radius:999px;padding:.15rem .6rem;cursor:pointer;color:#37474f}' +
      '.ap-chip:hover{background:#e3ecf5;border-color:#90a4ae}' +
      '.ap-score{font-size:.8rem;font-weight:700;color:#37474f;align-self:flex-end}' +
      '@media(max-width:860px){.ap-split{grid-template-columns:1fr}}';
    var st = document.createElement('style');
    st.id = 'est1-extra-css';
    st.textContent = css;
    document.head.appendChild(st);
  })();

  /* ---------------------------------------------------------------
     2 · armazón de applets con controles
     --------------------------------------------------------------- */

  function shell(node, title, instructions, fields, compute) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">Applet · ' + title + '</h4>' +
      '<div class="mx-instr">' + instructions + '</div>' +
      '<div class="mx-inputs"></div><div class="mx-out ap-out"></div>';
    var inputs = node.querySelector('.mx-inputs');
    var out = node.querySelector('.mx-out');
    var ctl = {}, labs = {}, defs = {};

    fields.forEach(function (f) {
      defs[f.id] = f;
      var lab = document.createElement('label');
      lab.className = 'mx-field';
      var cap = document.createElement('span');
      cap.textContent = f.label;
      lab.appendChild(cap);
      var el;

      if (f.type === 'select') {
        el = document.createElement('select');
        f.options.forEach(function (o) {
          var op = document.createElement('option');
          op.value = o; op.textContent = ETQ[o] || o; el.appendChild(op);
        });
        el.value = f.value || f.options[0];
        el.className = 'mx-in';
        lab.appendChild(el);
      } else if (f.type === 'range') {
        el = document.createElement('input');
        el.type = 'range';
        el.min = f.min; el.max = f.max; el.step = f.step || 1; el.value = f.value;
        var live = document.createElement('span');
        live.className = 'mx-mono';
        live.style.fontSize = '.8rem';
        live.textContent = String(el.value).replace('.', ',');
        el.addEventListener('input', function () {
          live.textContent = String(el.value).replace('.', ',');
        });
        el.className = 'mx-in';
        lab.appendChild(el); lab.appendChild(live);
      } else if (f.type === 'check') {
        el = document.createElement('input');
        el.type = 'checkbox';
        el.checked = !!f.value;
        el.style.width = 'auto';
        el.style.minWidth = '0';
        el.className = 'mx-in';
        lab.appendChild(el);
      } else if (f.type === 'text') {
        el = document.createElement('input');
        el.type = 'text'; el.value = f.value || '';
        el.className = 'mx-in';
        lab.appendChild(el);
      } else {
        el = document.createElement('textarea');
        el.rows = f.rows || 3; el.value = f.value || ''; el.spellcheck = false;
        el.className = 'mx-in';
        lab.appendChild(el);
        if (f.hint) {
          var nota = document.createElement('small');
          nota.className = 'ap-hint';
          nota.textContent = f.hint;
          lab.appendChild(nota);
        }
      }

      inputs.appendChild(lab);
      ctl[f.id] = el; labs[f.id] = lab;
      el.addEventListener('input', run);
      el.addEventListener('change', run);
    });

    /* atajos para cargar conjuntos de ejemplo */
    if (fields.length && fields[0].presets) {
      var chips = document.createElement('div');
      chips.className = 'ap-chips';
      fields[0].presets.forEach(function (p) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'ap-chip';
        b.textContent = p.label;
        b.addEventListener('click', function () {
          ctl[fields[0].id].value = p.data;
          run();
        });
        chips.appendChild(b);
      });
      node.insertBefore(chips, out);
    }

    function values() {
      var v = {};
      Object.keys(ctl).forEach(function (x) {
        v[x] = ctl[x].type === 'checkbox' ? ctl[x].checked : ctl[x].value;
      });
      return v;
    }

    function run() {
      var v = values();
      /* activación condicional de controles */
      Object.keys(defs).forEach(function (id) {
        var f = defs[id];
        if (typeof f.enabledWhen !== 'function') return;
        var on = false;
        try { on = !!f.enabledWhen(v); } catch (e) { on = true; }
        ctl[id].disabled = !on;
        labs[id].classList.toggle('ap-off', !on);
        labs[id].title = on ? '' : (f.offNote || 'Aquest control no intervé amb l\'opció triada.');
      });
      try {
        out.innerHTML = compute(v);
        S.tex(out);
      } catch (e) {
        out.innerHTML = bad(e.message);
        S.log.push({ applet: title, error: e.message });
      }
    }
    run();
  }

  /* ---------------------------------------------------------------
     3 · biblioteca gráfica SVG
     --------------------------------------------------------------- */

  function fig(body, W, H, label, caption) {
    return '<div class="ap-fig"><svg role="img" aria-label="' + esc(label) +
      '" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H +
      '" style="background:#fff;border:1px solid #d9e0e4;border-radius:6px">' +
      '<title>' + esc(label) + '</title>' + body + '</svg>' +
      (caption ? '<p class="ap-figcap">' + caption + '</p>' : '') + '</div>';
  }

  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || 'middle') +
      '" font-size="' + (o.size || 11) + '" font-weight="' + (o.weight || 'normal') +
      '" fill="' + (o.fill || COL.texto) + '">' + s + '</text>';
  }

  /* título interior del gráfico */
  function head(W, s) {
    return txt(W / 2, 18, esc(s), { size: 12.5, weight: '700', fill: '#37474f' });
  }

  /* marcas de eje legibles y no duplicadas */
  function ticks(d0, d1, target) {
    var span = d1 - d0;
    if (!(span > 0)) return [d0];
    var raw = span / (target || 6);
    var mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var norm = raw / mag, step;
    if (norm < 1.5) step = mag; else if (norm < 3) step = 2 * mag;
    else if (norm < 7) step = 5 * mag; else step = 10 * mag;
    var t = [], first = Math.ceil(d0 / step) * step;
    for (var x = first; x <= d1 + step * 1e-9; x += step) t.push(Math.round(x / step) * step);
    return t;
  }

  /* símbolos de las medidas: distinguibles sin depender del color */
  function glyph(kind, x, y, color) {
    if (kind === 'tri') {
      return '<path d="M ' + x + ' ' + (y - 7) + ' L ' + (x + 6.5) + ' ' + (y + 5) +
        ' L ' + (x - 6.5) + ' ' + (y + 5) + ' Z" fill="' + color + '" stroke="#fff" stroke-width="1"/>';
    }
    if (kind === 'sq') {
      return '<rect x="' + (x - 5.5) + '" y="' + (y - 5.5) + '" width="11" height="11" fill="' +
        color + '" stroke="#fff" stroke-width="1"/>';
    }
    if (kind === 'dia') {
      return '<path d="M ' + x + ' ' + (y - 7) + ' L ' + (x + 7) + ' ' + y + ' L ' + x + ' ' +
        (y + 7) + ' L ' + (x - 7) + ' ' + y + ' Z" fill="' + color + '" stroke="#fff" stroke-width="1"/>';
    }
    return '<circle cx="' + x + '" cy="' + y + '" r="5" fill="' + color + '" stroke="#fff"/>';
  }

  function legend(items) {
    if (!items.length) return '';
    return '<ul class="ap-legend">' + items.map(function (it) {
      return '<li><svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">' +
        (it.kind === 'bar'
          ? '<rect x="2" y="3" width="14" height="12" fill="' + it.color + '" opacity=".8"/>'
          : it.kind === 'band'
            ? '<rect x="1" y="4" width="16" height="10" fill="' + it.color + '" opacity=".3" stroke="' + it.color + '"/>'
            : glyph(it.kind, 9, 9, it.color)) +
        '</svg><span>' + it.text + '</span></li>';
    }).join('') + '</ul>';
  }

  /* etiqueta de la media con barra superior real, sin depender de KaTeX.
     Se ancla a la izquierda para que la barra caiga exactamente sobre la x. */
  function meanLabel(x, y, value, color) {
    return '<g><line x1="' + (x + 0.5) + '" y1="' + (y - 9.5) + '" x2="' + (x + 6.5) + '" y2="' +
      (y - 9.5) + '" stroke="' + color + '" stroke-width="1.3"/>' +
      txt(x, y, 'x = ' + value, { size: 10.5, weight: '700', fill: color, anchor: 'start' }) + '</g>';
  }

  /* ---- diagrama de puntos sobre recta numérica -------------------- */
  /* opts: marks[{value,kind,color,text}], bands[{from,to,color,text}],
           height, title, caption, extra                              */
  function dotPlot(a, opts) {
    opts = opts || {};
    var W = 560, H = opts.height || 190;
    var ml = 26, mr = 26, axisY = H - 46;
    var marks = opts.marks || [], bands = opts.bands || [];
    var lo = Math.min.apply(null, a), hi = Math.max.apply(null, a);
    marks.forEach(function (m) { lo = Math.min(lo, m.value); hi = Math.max(hi, m.value); });
    bands.forEach(function (b) { lo = Math.min(lo, b.from); hi = Math.max(hi, b.to); });
    var span = (hi - lo) || Math.max(1, Math.abs(hi) || 1);
    var d0 = lo - span * 0.08, d1 = hi + span * 0.08;
    var sc = function (x) { return ml + (x - d0) / (d1 - d0) * (W - ml - mr); };

    var body = head(W, opts.title || 'Distribució de les dades');
    var bandIdx = 0;

    /* bandas de fondo */
    bands.forEach(function (b) {
      var x1 = sc(b.from), x2 = sc(b.to);
      body += '<rect x="' + x1 + '" y="34" width="' + Math.max(1, x2 - x1) + '" height="' +
        (axisY - 34) + '" fill="' + b.color + '" opacity=".16"/>' +
        '<line x1="' + x1 + '" y1="34" x2="' + x1 + '" y2="' + axisY + '" stroke="' + b.color +
        '" stroke-dasharray="3 3"/><line x1="' + x2 + '" y1="34" x2="' + x2 + '" y2="' + axisY +
        '" stroke="' + b.color + '" stroke-dasharray="3 3"/>';
      if (b.text) {
        body += txt(Math.min(W - 4, x2 - 4), 34 + (bandIdx++) * 13, esc(b.text),
          { size: 10, fill: '#00695c', anchor: 'end', weight: '600' });
      }
    });

    /* eje */
    var tk = ticks(d0, d1, 7);
    body += '<line x1="' + ml + '" y1="' + axisY + '" x2="' + (W - mr / 2) + '" y2="' + axisY +
      '" stroke="' + COL.eje + '" stroke-width="1.4"/>';
    tk.forEach(function (t) {
      var x = sc(t);
      body += '<line x1="' + x + '" y1="' + axisY + '" x2="' + x + '" y2="' + (axisY + 5) +
        '" stroke="' + COL.eje + '"/>' + txt(x, axisY + 17, nc(t, 2), { size: 10, fill: '#546e7a' });
    });

    /* puntos apilados */
    var f = {};
    a.forEach(function (x) { f[x] = (f[x] || 0) + 1; });
    var maxF = Math.max.apply(null, Object.keys(f).map(function (k) { return f[k]; }));
    var room = axisY - 56;
    var step = Math.min(14, Math.max(5, room / Math.max(maxF, 1)));
    var r = Math.min(5.5, step * 0.42);
    Object.keys(f).map(Number).sort(function (p, q) { return p - q; }).forEach(function (x) {
      for (var i = 0; i < f[x]; i++) {
        body += '<circle cx="' + sc(x) + '" cy="' + (axisY - 8 - i * step - r) + '" r="' + r +
          '" fill="' + COL.dato + '" opacity=".85" stroke="' + COL.datoBorde + '" stroke-width=".8"/>';
      }
    });

    /* medidas: solo línea y símbolo, escalonados; los valores van en la leyenda */
    var sorted = marks.slice().sort(function (p, q) { return p.value - q.value; });
    var lastX = -1e9, level = 0;
    sorted.forEach(function (m) {
      var x = sc(m.value);
      if (x - lastX < 18) level = (level + 1) % 3; else level = 0;
      lastX = x;
      var ly = 50 + level * 20;
      body += '<line x1="' + x + '" y1="' + (ly + 8) + '" x2="' + x + '" y2="' + axisY +
        '" stroke="' + m.color + '" stroke-width="1.6" stroke-dasharray="5 3"/>';
      body += glyph(m.kind, x, ly, m.color);
    });

    body += (opts.extra || '');
    return fig(body, W, H, opts.title || 'Diagrama de punts', opts.caption) +
      legend([{ kind: 'dot', color: COL.dato, text: 'cada dada observada' }].concat(
        marks.map(function (m) { return { kind: m.kind, color: m.color, text: m.legend || m.text }; }),
        bands.map(function (b) { return { kind: 'band', color: b.color, text: b.legend || b.text || 'intervalo' }; })
      ));
  }

  /* ---- diagrama de barras con etiquetas -------------------------- */
  function barChart(cats, vals, opts) {
    opts = opts || {};
    var W = 540, H = 290, ml = 46, mb = 46, mt = 32;
    var ymax = Math.max.apply(null, vals) || 1;
    var iw = W - ml - 18, ih = H - mb - mt;
    var bw = iw / cats.length;
    var body = head(W, opts.title || 'Diagrama de barres');
    /* rejilla */
    ticks(0, ymax, 4).forEach(function (t) {
      var y = H - mb - t / ymax * ih;
      body += '<line x1="' + ml + '" y1="' + y + '" x2="' + (W - 14) + '" y2="' + y +
        '" stroke="#eceff1"/>' + txt(ml - 6, y + 4, nc(t, 2), { size: 10, anchor: 'end', fill: '#546e7a' });
    });
    body += '<line x1="' + ml + '" y1="' + mt + '" x2="' + ml + '" y2="' + (H - mb) +
      '" stroke="' + COL.eje + '"/><line x1="' + ml + '" y1="' + (H - mb) + '" x2="' + (W - 14) +
      '" y2="' + (H - mb) + '" stroke="' + COL.eje + '"/>';
    cats.forEach(function (cat, i) {
      var ht = vals[i] / ymax * ih;
      var x = ml + i * bw + bw * (opts.touching ? 0 : 0.15);
      var w = bw * (opts.touching ? 1 : 0.7);
      body += '<rect x="' + x + '" y="' + (H - mb - ht) + '" width="' + w + '" height="' + ht +
        '" fill="' + (opts.color || COL.dato) + '" opacity=".82"' +
        (opts.touching ? ' stroke="#fff"' : '') + '/>';
      if (vals[i] > 0) {
        body += txt(x + w / 2, H - mb - ht - 5, nc(vals[i], 3), { size: 10, weight: '600', fill: '#37474f' });
      }
      body += txt(ml + (i + 0.5) * bw, H - mb + 16, esc(String(cat)), { size: 10.5 });
    });
    body += txt(ml + iw / 2, H - 8, esc(opts.xlab || 'valors de la variable'), { size: 10.5, fill: '#546e7a' });
    body += txt(14, mt + ih / 2, esc(opts.ylab || 'freqüència'), {
      size: 10.5, fill: '#546e7a'
    }).replace('<text', '<text transform="rotate(-90 14 ' + (mt + ih / 2) + ')"');
    return fig(body, W, H, opts.title || 'Diagrama de barres', opts.caption);
  }

  /* ---- histograma (y polígono) ----------------------------------- */
  function histogram(g, polygon, opts) {
    opts = opts || {};
    var W = 560, H = 300, ml = 48, mb = 48, mt = 32;
    var dens = g.bins.map(function (b) { return b.f / (b.hi - b.lo); });
    var maxD = Math.max.apply(null, dens) || 1;
    var xmin = g.bins[0].lo, xmax = g.bins[g.bins.length - 1].hi;
    var iw = W - ml - 18, ih = H - mb - mt;
    var sc = function (x) { return ml + (x - xmin) / (xmax - xmin) * iw; };
    var body = head(W, opts.title || (polygon ? 'Histograma i polígon de freqüències' : 'Histograma'));
    ticks(0, maxD, 4).forEach(function (t) {
      var y = H - mb - t / maxD * ih;
      body += '<line x1="' + ml + '" y1="' + y + '" x2="' + (W - 14) + '" y2="' + y +
        '" stroke="#eceff1"/>' + txt(ml - 6, y + 4, nc(t, 2), { size: 10, anchor: 'end', fill: '#546e7a' });
    });
    body += '<line x1="' + ml + '" y1="' + mt + '" x2="' + ml + '" y2="' + (H - mb) +
      '" stroke="' + COL.eje + '"/><line x1="' + ml + '" y1="' + (H - mb) + '" x2="' + (W - 14) +
      '" y2="' + (H - mb) + '" stroke="' + COL.eje + '"/>';
    var pts = [];
    g.bins.forEach(function (b, i) {
      var x = sc(b.lo), w = sc(b.hi) - sc(b.lo), ht = dens[i] / maxD * ih;
      body += '<rect x="' + x + '" y="' + (H - mb - ht) + '" width="' + w + '" height="' + ht +
        '" fill="' + COL.dato + '" opacity=".7" stroke="#fff"/>';
      if (b.f > 0) body += txt(x + w / 2, H - mb - ht - 5, String(b.f), { size: 10, weight: '600', fill: '#37474f' });
      pts.push((x + w / 2) + ',' + (H - mb - ht));
    });
    /* una sola escala de eje: los límites de clase */
    g.bins.forEach(function (b, i) {
      var x = sc(b.lo);
      body += '<line x1="' + x + '" y1="' + (H - mb) + '" x2="' + x + '" y2="' + (H - mb + 5) +
        '" stroke="' + COL.eje + '"/>';
      if (i % (g.bins.length > 7 ? 2 : 1) === 0) {
        body += txt(x, H - mb + 17, nc(b.lo, 1), { size: 9.5, fill: '#546e7a' });
      }
    });
    body += '<line x1="' + sc(xmax) + '" y1="' + (H - mb) + '" x2="' + sc(xmax) + '" y2="' +
      (H - mb + 5) + '" stroke="' + COL.eje + '"/>' +
      txt(sc(xmax), H - mb + 17, nc(xmax, 1), { size: 9.5, fill: '#546e7a' });
    if (polygon) {
      body += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + COL.mediana +
        '" stroke-width="2.4"/>';
      pts.forEach(function (p) {
        var c = p.split(',');
        body += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3.2" fill="' + COL.mediana + '"/>';
      });
    }
    body += txt(ml + iw / 2, H - 8, 'límits de classe', { size: 10.5, fill: '#546e7a' });
    body += txt(15, mt + ih / 2, 'densitat de freqüència', { size: 10.5, fill: '#546e7a' })
      .replace('<text', '<text transform="rotate(-90 15 ' + (mt + ih / 2) + ')"');
    return fig(body, W, H, opts.title || 'Histograma', opts.caption) +
      legend([{ kind: 'bar', color: COL.dato, text: 'densitat de cada classe' }].concat(
        polygon ? [{ kind: 'dot', color: COL.mediana, text: 'polígon sobre les marques de classe' }] : []));
  }

  /* ---- diagrama de sectores -------------------------------------- */
  function pie(cats, vals, opts) {
    opts = opts || {};
    var total = vals.reduce(function (s, x) { return s + x; }, 0) || 1;
    var colors = ['#4e79a7', '#f28e2b', '#e15759', '#76b7b2', '#59a14f', '#edc949', '#af7aa1', '#ff9da7', '#9c755f', '#bab0ab'];
    var W = 520, H = 300, cx = 165, cy = 165, r = 108, ang = -Math.PI / 2;
    var body = head(W, opts.title || 'Diagrama de sectors');
    cats.forEach(function (cat, i) {
      var da = 2 * Math.PI * vals[i] / total, a2 = ang + da, large = da > Math.PI ? 1 : 0;
      var col = colors[i % colors.length];
      if (da > 0) {
        if (da >= 2 * Math.PI - 1e-9) {
          body += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + col + '"/>';
        } else {
          body += '<path d="M ' + cx + ' ' + cy + ' L ' + (cx + r * Math.cos(ang)) + ' ' +
            (cy + r * Math.sin(ang)) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' +
            (cx + r * Math.cos(a2)) + ' ' + (cy + r * Math.sin(a2)) + ' Z" fill="' + col +
            '" stroke="#fff" stroke-width="1.2"/>';
        }
        var pc = 100 * vals[i] / total;
        if (pc >= 6) {
          var am = ang + da / 2;
          body += txt(cx + 0.62 * r * Math.cos(am), cy + 0.62 * r * Math.sin(am) + 4,
            nc(pc, 1) + ' %', { size: 11, weight: '700', fill: '#fff' });
        }
      }
      body += '<rect x="330" y="' + (44 + i * 21) + '" width="13" height="13" fill="' + col + '"/>' +
        txt(350, 55 + i * 21, esc(String(cat)) + ' · ' + nc(100 * vals[i] / total, 1) + ' %',
          { size: 10.5, anchor: 'start' });
      ang = a2;
    });
    return fig(body, W, H, opts.title || 'Diagrama de sectors', opts.caption);
  }

  /* ---- diagrama de caja con nube de puntos ----------------------- */
  function boxSvg(c, opts) {
    opts = opts || {};
    var W = 560, H = opts.dots ? 240 : 175, ml = 34, mr = 30;
    var yBox = 62, axisY = H - 40;
    var f1 = c.q1 - 1.5 * c.ric, f2 = c.q3 + 1.5 * c.ric;
    var raw = [];
    Object.keys(c.f).forEach(function (x) { for (var i = 0; i < c.f[x]; i++) raw.push(+x); });
    var inside = raw.filter(function (x) { return x >= f1 && x <= f2; });
    var lo = Math.min.apply(null, inside), hi = Math.max.apply(null, inside);
    var d0 = Math.min(c.min, lo), d1 = Math.max(c.max, hi);
    var span = (d1 - d0) || 1;
    d0 -= span * 0.06; d1 += span * 0.06;
    var sc = function (x) { return ml + (x - d0) / (d1 - d0) * (W - ml - mr); };
    var body = head(W, opts.title || 'Diagrama de caixa i bigotis');

    body += '<line x1="' + sc(lo) + '" y1="' + yBox + '" x2="' + sc(hi) + '" y2="' + yBox +
      '" stroke="' + COL.eje + '" stroke-width="1.6"/>' +
      '<line x1="' + sc(lo) + '" y1="' + (yBox - 14) + '" x2="' + sc(lo) + '" y2="' + (yBox + 14) +
      '" stroke="' + COL.eje + '" stroke-width="1.6"/>' +
      '<line x1="' + sc(hi) + '" y1="' + (yBox - 14) + '" x2="' + sc(hi) + '" y2="' + (yBox + 14) +
      '" stroke="' + COL.eje + '" stroke-width="1.6"/>' +
      '<rect x="' + sc(c.q1) + '" y="' + (yBox - 22) + '" width="' + Math.max(1, sc(c.q3) - sc(c.q1)) +
      '" height="44" fill="' + COL.banda + '" opacity=".45" stroke="#00695c"/>' +
      '<line x1="' + sc(c.med) + '" y1="' + (yBox - 22) + '" x2="' + sc(c.med) + '" y2="' + (yBox + 22) +
      '" stroke="' + COL.mediana + '" stroke-width="3"/>';
    /* media como triángulo naranja */
    body += glyph('tri', sc(c.m), yBox, COL.media);
    /* atípicos */
    raw.filter(function (x) { return x < f1 || x > f2; }).forEach(function (x) {
      body += '<circle cx="' + sc(x) + '" cy="' + yBox + '" r="4.5" fill="#fff" stroke="' +
        COL.mediana + '" stroke-width="2"/>';
    });
    /* etiquetas de los cinco números, en dos niveles alternos */
    var five = [
      { v: lo, t: 'mín' }, { v: c.q1, t: 'Q1' }, { v: c.med, t: 'Me' },
      { v: c.q3, t: 'Q3' }, { v: hi, t: 'màx' }
    ];
    var last = -1e9, lvl = 0;
    five.forEach(function (p) {
      var x = sc(p.v);
      if (x - last < 62) lvl = 1 - lvl; else lvl = 0;
      last = x;
      var y = 104 + lvl * 15;
      var anchor = x < 40 ? 'start' : x > W - 40 ? 'end' : 'middle';
      body += txt(x, y, p.t + ' = ' + nc(p.v, 2), { size: 10, weight: '600', anchor: anchor, fill: '#37474f' });
    });
    /* nube de puntos alineada bajo la caja */
    if (opts.dots) {
      var cnt = {};
      body += '<line x1="' + ml + '" y1="' + axisY + '" x2="' + (W - mr / 2) + '" y2="' + axisY +
        '" stroke="' + COL.eje + '"/>';
      ticks(d0, d1, 7).forEach(function (t) {
        var x = sc(t);
        body += '<line x1="' + x + '" y1="' + axisY + '" x2="' + x + '" y2="' + (axisY + 5) +
          '" stroke="' + COL.eje + '"/>' + txt(x, axisY + 17, nc(t, 2), { size: 10, fill: '#546e7a' });
      });
      raw.forEach(function (x) {
        cnt[x] = (cnt[x] || 0) + 1;
        var k = Math.min(cnt[x] - 1, 5);
        body += '<circle cx="' + sc(x) + '" cy="' + (axisY - 8 - k * 8) + '" r="3.4" fill="' +
          COL.dato + '" opacity=".8"/>';
      });
    }
    return fig(body, W, H, 'Diagrama de caixa i bigotis', opts.caption) +
      legend([
        { kind: 'band', color: '#00695c', text: 'caixa: 50% central (RIC)' },
        { kind: 'sq', color: COL.mediana, text: 'mediana' },
        { kind: 'tri', color: COL.media, text: 'mitjana' },
        { kind: 'dot', color: COL.dato, text: 'dades individuals' }
      ]);
  }

  /* ---- curva acumulada (ojiva) ----------------------------------- */
  /* pts: [{x, F}] con F en porcentaje. mark opcional {x, pct, label} */
  function ogive(pts, opts) {
    opts = opts || {};
    var W = 560, H = 300, ml = 48, mb = 46, mt = 32;
    var xs = pts.map(function (p) { return p.x; });
    var d0 = Math.min.apply(null, xs), d1 = Math.max.apply(null, xs);
    if (opts.mark) { d0 = Math.min(d0, opts.mark.x); d1 = Math.max(d1, opts.mark.x); }
    var span = (d1 - d0) || 1;
    var iw = W - ml - 18, ih = H - mb - mt;
    var sx = function (x) { return ml + (x - d0) / span * iw; };
    var sy = function (p) { return H - mb - p / 100 * ih; };
    var body = head(W, opts.title || 'Corba de freqüències acumulades');
    [0, 25, 50, 75, 100].forEach(function (p) {
      body += '<line x1="' + ml + '" y1="' + sy(p) + '" x2="' + (W - 14) + '" y2="' + sy(p) +
        '" stroke="#eceff1"/>' + txt(ml - 6, sy(p) + 4, p + ' %', { size: 10, anchor: 'end', fill: '#546e7a' });
    });
    body += '<line x1="' + ml + '" y1="' + mt + '" x2="' + ml + '" y2="' + (H - mb) + '" stroke="' +
      COL.eje + '"/><line x1="' + ml + '" y1="' + (H - mb) + '" x2="' + (W - 14) + '" y2="' +
      (H - mb) + '" stroke="' + COL.eje + '"/>';
    ticks(d0, d1, 6).forEach(function (t) {
      body += '<line x1="' + sx(t) + '" y1="' + (H - mb) + '" x2="' + sx(t) + '" y2="' + (H - mb + 5) +
        '" stroke="' + COL.eje + '"/>' + txt(sx(t), H - mb + 17, nc(t, 2), { size: 10, fill: '#546e7a' });
    });
    var camino = pts;
    if (opts.step) {
      camino = [pts[0]];
      for (var s = 1; s < pts.length; s++) camino.push({ x: pts[s].x, F: pts[s - 1].F }, pts[s]);
    }
    body += '<polyline points="' + camino.map(function (p) { return sx(p.x) + ',' + sy(p.F); }).join(' ') +
      '" fill="none" stroke="' + COL.dato + '" stroke-width="2.4"/>';
    pts.forEach(function (p) {
      body += '<circle cx="' + sx(p.x) + '" cy="' + sy(p.F) + '" r="3.4" fill="' + COL.dato + '"/>';
    });
    if (opts.mark) {
      var mx = sx(opts.mark.x), my = sy(opts.mark.pct);
      body += '<line x1="' + ml + '" y1="' + my + '" x2="' + mx + '" y2="' + my + '" stroke="' +
        COL.media + '" stroke-width="1.8" stroke-dasharray="5 3"/>' +
        '<line x1="' + mx + '" y1="' + my + '" x2="' + mx + '" y2="' + (H - mb) + '" stroke="' +
        COL.media + '" stroke-width="1.8" stroke-dasharray="5 3"/>' +
        glyph('dia', mx, my, COL.media) +
        txt(Math.min(mx, W - 60), my - 12, esc(opts.mark.label), { size: 10.5, weight: '700', fill: COL.media });
    }
    body += txt(ml + iw / 2, H - 8, esc(opts.xlab || 'valor de la variable'), { size: 10.5, fill: '#546e7a' });
    body += txt(15, mt + ih / 2, 'freqüència acumulada', { size: 10.5, fill: '#546e7a' })
      .replace('<text', '<text transform="rotate(-90 15 ' + (mt + ih / 2) + ')"');
    return fig(body, W, H, 'Corba de freqüències acumulades', opts.caption);
  }

  /* ---- doble escala: valores y puntuaciones z -------------------- */
  function zScale(c, x) {
    var W = 560, H = 210, ml = 34, mr = 30, yTop = 78, yBot = 138;
    var lo = Math.min(c.min, c.m - 3 * c.sd, x), hi = Math.max(c.max, c.m + 3 * c.sd, x);
    var span = (hi - lo) || 1;
    var d0 = lo - span * 0.05, d1 = hi + span * 0.05;
    var sc = function (v) { return ml + (v - d0) / (d1 - d0) * (W - ml - mr); };
    var body = head(W, 'Escala original i escala tipificada');
    /* bandas de una, dos y tres desviaciones típicas */
    [3, 2, 1].forEach(function (j, idx) {
      var op = [0.1, 0.16, 0.24][idx];
      body += '<rect x="' + sc(c.m - j * c.sd) + '" y="42" width="' +
        Math.max(1, sc(c.m + j * c.sd) - sc(c.m - j * c.sd)) + '" height="' + (yBot - 42) +
        '" fill="' + COL.banda + '" opacity="' + op + '"/>';
    });
    /* eje superior: valores */
    body += '<line x1="' + ml + '" y1="' + yTop + '" x2="' + (W - mr / 2) + '" y2="' + yTop +
      '" stroke="' + COL.eje + '" stroke-width="1.4"/>';
    ticks(d0, d1, 6).forEach(function (t) {
      body += '<line x1="' + sc(t) + '" y1="' + yTop + '" x2="' + sc(t) + '" y2="' + (yTop - 5) +
        '" stroke="' + COL.eje + '"/>' + txt(sc(t), yTop - 10, nc(t, 2), { size: 10, fill: '#546e7a' });
    });
    body += txt(ml, 38, 'escala original x', { size: 10.5, anchor: 'start', weight: '600', fill: '#37474f' });
    /* eje inferior: z */
    body += '<line x1="' + ml + '" y1="' + yBot + '" x2="' + (W - mr / 2) + '" y2="' + yBot +
      '" stroke="' + COL.eje + '" stroke-width="1.4"/>';
    [-3, -2, -1, 0, 1, 2, 3].forEach(function (z) {
      var v = c.m + z * c.sd;
      if (v < d0 || v > d1) return;
      body += '<line x1="' + sc(v) + '" y1="' + yBot + '" x2="' + sc(v) + '" y2="' + (yBot + 5) +
        '" stroke="' + COL.eje + '"/>' +
        txt(sc(v), yBot + 18, 'z = ' + nc(z, 0), { size: 10, fill: '#546e7a' });
    });
    /* media y valor tipificado */
    body += '<line x1="' + sc(c.m) + '" y1="42" x2="' + sc(c.m) + '" y2="' + yBot +
      '" stroke="' + COL.media + '" stroke-width="1.6" stroke-dasharray="5 3"/>' +
      meanLabel(Math.min(sc(c.m) + 4, W - 70), 34, nc(c.m, 2), COL.media);
    body += '<line x1="' + sc(x) + '" y1="' + (yTop - 20) + '" x2="' + sc(x) + '" y2="' + (yBot + 6) +
      '" stroke="' + COL.moda + '" stroke-width="2"/>' + glyph('dia', sc(x), yTop, COL.moda) +
      txt(Math.max(60, Math.min(sc(x), W - 60)), 176,
        'valor x = ' + nc(x, 2) + '   →   z = ' + nc((x - c.m) / c.sd, 2),
        { size: 11, weight: '700', fill: COL.moda });
    return fig(body, W, H, 'Escala original i escala tipificada') +
      legend([
        { kind: 'band', color: COL.banda, text: 'franges d\'una, dues i tres desviacions típiques' },
        { kind: 'dia', color: COL.moda, text: 'valor tipificat' },
        { kind: 'bar', color: COL.media, text: 'mitjana ' + K('\\bar x = ' + kf(c.m, 3)) }
      ]);
  }

  /* ---- desviaciones respecto de la media ------------------------- */
  function deviationPlot(a, c) {
    var W = 560, H = 280, ml = 40, mr = 24, mt = 34, mb = 46;
    var lo = Math.min(c.min, c.m - c.sd), hi = Math.max(c.max, c.m + c.sd);
    var span = (hi - lo) || 1;
    var d0 = lo - span * 0.06, d1 = hi + span * 0.06;
    var sc = function (v) { return ml + (v - d0) / (d1 - d0) * (W - ml - mr); };
    var rows = a.length, ih = H - mt - mb;
    var step = Math.max(4, Math.min(16, ih / rows));
    var body = head(W, 'Desviacions de cada dada respecte de la mitjana');
    body += '<rect x="' + sc(c.m - c.sd) + '" y="' + mt + '" width="' +
      Math.max(1, sc(c.m + c.sd) - sc(c.m - c.sd)) + '" height="' + ih +
      '" fill="' + COL.banda + '" opacity=".18"/>';
    body += '<line x1="' + sc(c.m) + '" y1="' + (mt - 4) + '" x2="' + sc(c.m) + '" y2="' +
      (mt + ih + 4) + '" stroke="' + COL.media + '" stroke-width="2"/>';
    a.forEach(function (x, i) {
      var y = mt + (i + 0.5) * step;
      body += '<line x1="' + sc(c.m) + '" y1="' + y + '" x2="' + sc(x) + '" y2="' + y +
        '" stroke="' + (x < c.m ? '#7b1fa2' : '#00695c') + '" stroke-width="1.6" opacity=".75"/>' +
        '<circle cx="' + sc(x) + '" cy="' + y + '" r="' + Math.min(3.6, step * 0.32) + '" fill="' +
        COL.dato + '"/>';
    });
    var axisY = H - mb + 12;
    body += '<line x1="' + ml + '" y1="' + axisY + '" x2="' + (W - mr / 2) + '" y2="' + axisY +
      '" stroke="' + COL.eje + '"/>';
    ticks(d0, d1, 6).forEach(function (t) {
      body += '<line x1="' + sc(t) + '" y1="' + axisY + '" x2="' + sc(t) + '" y2="' + (axisY + 5) +
        '" stroke="' + COL.eje + '"/>' + txt(sc(t), axisY + 17, nc(t, 2), { size: 10, fill: '#546e7a' });
    });
    return fig(body, W, H, 'Desviacions respecte de la mitjana') +
      legend([
        { kind: 'dot', color: COL.dato, text: 'cada dada' },
        { kind: 'tri', color: COL.media, text: 'mitjana ' + K('\\bar x = ' + kf(c.m, 3)) },
        { kind: 'bar', color: '#7b1fa2', text: 'desviació negativa' },
        { kind: 'bar', color: '#00695c', text: 'desviació positiva' },
        { kind: 'band', color: COL.banda, text: 'franja d\'una desviació típica' }
      ]);
  }

  /* ---- barras comparativas horizontales -------------------------- */
  function compareBars(items, opts) {
    opts = opts || {};
    var W = 440, H = 38 + items.length * 30, ml = 152, mr = 62;
    var max = Math.max.apply(null, items.map(function (i) { return Math.abs(i.value); }));
    if (!(max > 0)) max = 1;
    var body = head(W, opts.title || 'Comparació');
    items.forEach(function (it, i) {
      var y = 32 + i * 30;
      var w = Math.abs(it.value) / max * (W - ml - mr);
      body += txt(ml - 8, y + 13, esc(it.label), { size: 10.5, anchor: 'end', weight: '600' }) +
        '<rect x="' + ml + '" y="' + y + '" width="' + Math.max(2, w) + '" height="17" fill="' +
        (it.color || COL.dato) + '" opacity=".82" rx="2"/>' +
        txt(ml + Math.max(2, w) + 6, y + 13, nc(it.value, 2) + (opts.unit || ''),
          { size: 10.5, anchor: 'start', fill: '#37474f', weight: '600' });
    });
    return fig(body, W, H, opts.title || 'Comparació', opts.caption);
  }

  /* ---------------------------------------------------------------
     4 · agrupación de datos
     --------------------------------------------------------------- */

  function grouped(a, classes) {
    var min = Math.min.apply(null, a), max = Math.max.apply(null, a);
    if (max === min) {
      return { min: min, max: max, width: 1, bins: [{ lo: min - 0.5, hi: min + 0.5, mark: min, f: a.length }] };
    }
    var width = (max - min) / classes, bins = [];
    for (var i = 0; i < classes; i++) {
      bins.push({ lo: min + i * width, hi: min + (i + 1) * width, mark: min + (i + 0.5) * width, f: 0 });
    }
    a.forEach(function (x) {
      var j = Math.min(classes - 1, Math.floor((x - min) / width));
      bins[j].f++;
    });
    return { min: min, max: max, width: width, bins: bins };
  }

  function groupedTable(g, hl) {
    if (hl == null) hl = -1;
    var N = g.bins.reduce(function (s, b) { return s + b.f; }, 0), ac = 0;
    var h = '<table class="ap-tbl"><thead><tr><th>Classe</th><th>Marca ' + SUB('x') +
      '</th><th>' + SUB('f') + '</th><th>' + SUB('h') + '</th><th>' + SUB('F') + '</th></tr></thead><tbody>';
    g.bins.forEach(function (b, i) {
      ac += b.f;
      h += '<tr' + (i === hl ? ' class="ap-hl"' : '') + '><td>[' + nc(b.lo, 2) + '; ' + nc(b.hi, 2) + (i === g.bins.length - 1 ? ']' : ')') +
        '</td><td>' + nc(b.mark, 2) + '</td><td>' + b.f + '</td><td>' + nc(b.f / N, 3) +
        '</td><td>' + ac + '</td></tr>';
    });
    return h + '</tbody></table>';
  }

  function parseGrouped(s) {
    var rows = String(s).trim().split(/\n+/).map(function (r) { return r.trim(); }).filter(Boolean);
    var bins = [];
    rows.forEach(function (r, i) {
      var w = r.split(/[\s;:]+/).filter(Boolean);
      if (w.length !== 3) w = r.split(/[\s,;:]+/).filter(Boolean);
      var p = w.map(function (x) { return Number(x.replace(/,$/, '').replace(',', '.')); });
      if (p.length !== 3 || p.some(function (x) { return !Number.isFinite(x); })) {
        throw Error('Cada línia ha de contenir límit inferior, límit superior i freqüència. Exemple: 0 10 40. Error en la línia ' + (i + 1) + '.');
      }
      if (p[1] <= p[0] || p[2] < 0) throw Error('Interval o freqüència no vàlid a la línia ' + (i + 1) + '.');
      bins.push({ lo: p[0], hi: p[1], mark: (p[0] + p[1]) / 2, f: p[2] });
    });
    if (!bins.length) throw Error('Escriu almenys una classe.');
    return { bins: bins, width: null };
  }

  function quantileGrouped(g, pct) {
    var N = g.bins.reduce(function (s, b) { return s + b.f; }, 0), pos = pct * N / 100, ac = 0;
    for (var i = 0; i < g.bins.length; i++) {
      var prev = ac; ac += g.bins[i].f;
      if (ac >= pos) {
        var b = g.bins[i];
        return { value: b.lo + ((pos - prev) / b.f) * (b.hi - b.lo), bin: b, prev: prev, pos: pos, N: N, index: i };
      }
    }
    return null;
  }

  /* ---------------------------------------------------------------
     5 · piezas reutilizables de salida
     --------------------------------------------------------------- */

  var DEMO = '2, 0, 3, 4, 0, 1, 2, 3, 0, 2, 4, 0';
  var PRESETS = [
    { label: 'Germans (discreta)', data: '2, 0, 3, 4, 0, 1, 2, 3, 0, 2, 4, 0, 1, 1, 2' },
    { label: 'Notes de classe', data: '3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 9, 10, 2' },
    { label: 'Amb valor extrem', data: '4, 5, 5, 6, 6, 6, 7, 7, 8, 42' },
    { label: 'Estatures (continua)', data: '158, 161, 163, 165, 166, 168, 168, 170, 171, 173, 175, 176, 178, 181, 184' }
  ];

  function dataField(id, label, value, rows) {
    return {
      id: id || 'd', label: label || 'Dades', rows: rows || 3,
      value: value || DEMO, presets: PRESETS, hint: 'Separa les dades amb espais, «;» o coma i espai. Decimals: 2,5 o 2.5.'
    };
  }

  /* subíndice i en HTML: siempre legible, no depende de KaTeX */
  function SUB(letra) { return '<i>' + letra + '</i><sub>i</sub>'; }

  /* resumen numérico propio, con coma decimal y notación cuidada */
  function resumenTabla(c) {
    var cv = c.m ? nc(100 * c.sd / c.m, 2) + ' %' : 'no definit';
    return '<table class="ap-tbl"><tbody>' +
      '<tr><td>' + K('N') + '</td><td>' + c.n + '</td></tr>' +
      '<tr><td>mitjana ' + K('\\bar x') + '</td><td>' + nc(c.m, 3) + '</td></tr>' +
      '<tr><td>mediana (Me)</td><td>' + nc(c.med, 3) + '</td></tr>' +
      '<tr><td>moda (Mo)</td><td>' +
        (c.mo.length ? c.mo.map(function (x) { return nc(x, 3); }).join('; ') : 'no n’hi ha (totes es repeteixen igual)') + '</td></tr>' +
      '<tr><td>' + K('Q_1') + ' i ' + K('Q_3') + '</td><td>' + nc(c.q1, 3) + ' i ' + nc(c.q3, 3) + '</td></tr>' +
      '<tr><td>' + K('RIC = Q_3 - Q_1') + '</td><td>' + nc(c.ric, 3) + '</td></tr>' +
      '<tr><td>recorregut</td><td>' + nc(c.max - c.min, 3) + '</td></tr>' +
      '<tr><td>variància ' + K('\\sigma^2') + '</td><td>' + nc(c.v, 3) + '</td></tr>' +
      '<tr><td>desviació típica ' + K('\\sigma') + '</td><td>' + nc(c.sd, 3) + '</td></tr>' +
      '<tr><td>' + K('CV = \\sigma / \\bar x') + '</td><td>' + cv + '</td></tr>' +
      '</tbody></table>';
  }

  /* tabla de frecuencias propia: notación con subíndices y coma decimal.
     idx: columna resaltada (0=fi, 1=hi, 2=Fi, 3=Hi); -1 para ninguna.   */
  function freqTable(c, idx) {
    if (idx == null) idx = -1;
    var xs = Object.keys(c.f).map(Number).sort(function (p, q) { return p - q; });
    var ac = 0, fi = [], hi = [], Fi = [], Hi = [];
    xs.forEach(function (x) {
      ac += c.f[x];
      fi.push(c.f[x]); hi.push(c.f[x] / c.n); Fi.push(ac); Hi.push(ac / c.n);
    });
    var hd = ['<th>' + SUB('x') + '</th>', '<th>' + SUB('f') + '</th>', '<th>' + SUB('h') +
      '</th>', '<th>' + SUB('F') + '</th>', '<th>' + SUB('H') + '</th>'];
    if (idx >= 0) hd[idx + 1] = hd[idx + 1].replace('<th>', '<th class="ap-hl">');
    var h = '<table class="ap-tbl"><thead><tr>' + hd.join('') + '</tr></thead><tbody>';
    xs.forEach(function (x, i) {
      var cells = [nc(x, 3), String(fi[i]), nc(hi[i], 3), String(Fi[i]), nc(Hi[i], 3)];
      h += '<tr>' + cells.map(function (t, j) {
        return '<td' + (j === idx + 1 ? ' class="ap-hl"' : '') + '>' + t + '</td>';
      }).join('') + '</tr>';
    });
    h += '<tr><td><b>Σ</b></td><td><b>' + c.n + '</b></td><td><b>1</b></td><td>—</td><td>—</td></tr>';
    return h + '</tbody></table>';
  }

  function freqParts(c) {
    var xs = Object.keys(c.f).map(Number).sort(function (p, q) { return p - q; });
    var ac = 0, fi = [], hi = [], Fi = [], Hi = [];
    xs.forEach(function (x) {
      ac += c.f[x];
      fi.push(c.f[x]); hi.push(c.f[x] / c.n); Fi.push(ac); Hi.push(ac / c.n);
    });
    return { xs: xs, fi: fi, hi: hi, Fi: Fi, Hi: Hi };
  }

  function marksFor(c) {
    var m = [
      {
        value: c.m, kind: 'tri', color: COL.media, mean: true,
        legend: 'mitjana ' + K('\\bar x = ' + kf(c.m, 2))
      },
      {
        value: c.med, kind: 'sq', color: COL.mediana,
        legend: 'mediana Me = ' + nc(c.med, 2)
      }
    ];
    if (c.mo.length <= 2) {
      c.mo.forEach(function (mo) {
        m.push({
          value: mo, kind: 'dia', color: COL.moda,
          legend: 'moda Mo = ' + nc(mo, 2)
        });
      });
    }
    return m;
  }

  function split(left, right) {
    return '<div class="ap-split"><div class="ap-pane">' + left + '</div><div class="ap-pane">' +
      right + '</div></div>';
  }

  function ogivePoints(c) {
    var xs = Object.keys(c.f).map(Number).sort(function (a, b) { return a - b; });
    var ac = 0;
    var pts = [{ x: xs[0], F: 0 }];
    xs.forEach(function (x) { ac += c.f[x]; pts.push({ x: x, F: 100 * ac / c.n }); });
    return pts;
  }

  /* ---------------------------------------------------------------
     6 · applets
     --------------------------------------------------------------- */

  /* 6.1 clasificador de variables ---------------------------------- */
  var EJEMPLOS = [
    { t: 'Nombre de germans', k: 'discreta' },
    { t: 'Estatura en centímetres amb decimals', k: 'continua' },
    { t: 'Edat en anys complerts', k: 'discreta' },
    { t: 'Temps en segons d\'una cursa', k: 'continua' },
    { t: 'Color d\'ulls', k: 'nominal' },
    { t: 'Comunitat autònoma de naixement', k: 'nominal' },
    { t: 'Satisfacció: baixa, mitjana, alta', k: 'ordinal' },
    { t: 'Nivell d\'idioma: A1, A2, B1, B2, C1', k: 'ordinal' },
    { t: 'Nombre de missatges rebuts en un dia', k: 'discreta' },
    { t: 'Pes d\'una motxilla en quilograms', k: 'continua' }
  ];
  var TIPOS = {
    nominal: {
      nombre: 'qualitativa nominal',
      porque: 'Les categories nomenen qualitats i no admeten un ordre natural.',
      graficos: 'sectors o barres de categories',
      medidas: 'només la moda'
    },
    ordinal: {
      nombre: 'qualitativa ordinal',
      porque: 'Les categories es poden ordenar, però les distàncies entre elles no són mesurables.',
      graficos: 'barres ordenades',
      medidas: 'moda i mediana'
    },
    discreta: {
      nombre: 'quantitativa discreta',
      porque: 'Procedeix de comptar: entre dos valors consecutius no hi ha valors intermedis possibles.',
      graficos: 'diagrama de barres',
      medidas: 'totes: mitjana, mediana, moda i dispersió'
    },
    continua: {
      nombre: 'quantitativa contínua',
      porque: 'Procedeix de mesurar: entre dues mesures sempre pot haver-hi valors intermedis.',
      graficos: 'histograma i polígon de freqüències',
      medidas: 'totes, normalment amb dades agrupades en intervals'
    }
  };

  function tipoDiagram(activa) {
    var W = 560, H = 250;
    var celdas = [
      { k: 'nominal', x: 40, y: 128, w: 220, h: 46, t: 'Nominal', s: 'color d\'ulls' },
      { k: 'ordinal', x: 40, y: 184, w: 220, h: 46, t: 'Ordinal', s: 'baixa · mitjana · alta' },
      { k: 'discreta', x: 300, y: 128, w: 220, h: 46, t: 'Discreta', s: 'es compta' },
      { k: 'continua', x: 300, y: 184, w: 220, h: 46, t: 'Contínua', s: 'es mesura' }
    ];
    var body = head(W, 'Classificació de la variable');
    var cuali = activa === 'nominal' || activa === 'ordinal';
    var cuanti = activa === 'discreta' || activa === 'continua';
    /* raíz y ramas: se resalta el camino completo hasta el tipo elegido */
    body += '<rect x="230" y="30" width="100" height="24" rx="4" fill="#eceff1" stroke="#90a4ae"/>' +
      txt(280, 46, 'variable', { size: 10.5, weight: '700', fill: '#37474f' }) +
      '<path d="M280 54 V62 H150 V72" fill="none" stroke="' + (cuali ? '#2e7d32' : '#b0bec5') +
      '" stroke-width="' + (cuali ? 2 : 1) + '"/>' +
      '<path d="M280 54 V62 H410 V72" fill="none" stroke="' + (cuanti ? '#2e7d32' : '#b0bec5') +
      '" stroke-width="' + (cuanti ? 2 : 1) + '"/>' +
      '<path d="M150 106 V118" fill="none" stroke="#b0bec5"/>' +
      '<path d="M410 106 V118" fill="none" stroke="#b0bec5"/>';
    body += '<rect x="40" y="72" width="220" height="34" rx="4" fill="' +
      (cuali ? '#e8f5e9' : '#eceff1') + '" stroke="' + (cuali ? '#2e7d32' : '#90a4ae') +
      '" stroke-width="' + (cuali ? 2 : 1) + '"/>' +
      txt(150, 94, 'Qualitativa', { size: 11.5, weight: '700', fill: cuali ? '#1b5e20' : '#37474f' }) +
      '<rect x="300" y="72" width="220" height="34" rx="4" fill="' +
      (cuanti ? '#e8f5e9' : '#eceff1') + '" stroke="' + (cuanti ? '#2e7d32' : '#90a4ae') +
      '" stroke-width="' + (cuanti ? 2 : 1) + '"/>' +
      txt(410, 94, 'Quantitativa', { size: 11.5, weight: '700', fill: cuanti ? '#1b5e20' : '#37474f' });
    celdas.forEach(function (c) {
      var on = c.k === activa;
      body += '<rect x="' + c.x + '" y="' + c.y + '" width="' + c.w + '" height="' + c.h +
        '" rx="4" fill="' + (on ? '#dcefe0' : '#fafafa') + '" stroke="' + (on ? '#2e7d32' : '#cfd8dc') +
        '" stroke-width="' + (on ? 2.4 : 1) + '"/>' +
        txt(c.x + c.w / 2, c.y + 20, c.t + (on ? '  ✓' : ''), {
          size: 11.5, weight: on ? '700' : '600', fill: on ? '#1b5e20' : '#546e7a'
        }) +
        txt(c.x + c.w / 2, c.y + 36, c.s, { size: 9.5, fill: on ? '#2e7d32' : '#90a4ae' });
    });
    return fig(body, W, H, 'Esquema de classificació de variables');
  }

  var ETQ = {'fᵢ absoluta': 'fᵢ absoluta', 'hᵢ relativa': 'hᵢ relativa', 'Fᵢ acumulada': 'Fᵢ acumulada', 'Hᵢ acumulada relativa': 'Hᵢ relativa acumulada', 'Desviaciones': 'Desviacions', 'Puntos y franjas': 'Punts i franges', 'Comparar medidas': 'Compara les mesures', 'Barras': 'Barres', 'Sectores': 'Sectors', 'Histograma': 'Histograma', 'Histograma y polígono': 'Histograma i polígon', 'Caja y bigotes': 'Caixa i bigotis', 'Puntos': 'Punts', 'Acumulada': 'Acumulada'};

  R.clasificador = function (node) {
    shell(node, 'Classificador de variables',
      'Tria una descripció, decideix primer tu el tipus i després compara\'l amb l\'esquema. Fixa\'t a la paraula clau: <b>comptar</b> porta a discreta i <b>mesurar</b> porta a contínua.',
      [{ id: 'e', label: 'Variable', type: 'select', options: EJEMPLOS.map(function (x) { return x.t; }) }],
      function (v) {
        var e = EJEMPLOS.filter(function (x) { return x.t === v.e; })[0];
        var t = TIPOS[e.k];
        return tipoDiagram(e.k) +
          ok('<b>' + t.nombre + '</b>. ' + t.porque) +
          '<table class="ap-tbl"><tbody>' +
          '<tr><td>Gràfic adequat</td><td>' + t.graficos + '</td></tr>' +
          '<tr><td>Mesures que tenen sentit</td><td>' + t.medidas + '</td></tr>' +
          '</tbody></table>' +
          info('La classificació depèn de com es registra la dada, no del concepte. L\'edat és contínua si es mesura amb decimals i discreta si s\'anota en anys complerts.');
      });
  };

  /* 6.2 tabla de frecuencias --------------------------------------- */
  R.tabla = function (node) {
    shell(node, 'Taula de freqüències',
      'Escriu valors individuals. Tria quina columna vols representar i observa la diferència entre freqüències simples i acumulades.',
      [dataField('d', 'Dades', '2, 0, 3, 4, 0, 1, 2, 3, 0, 2, 4, 0, 1, 2, 2, 3', 3),
       { id: 'col', label: 'Columna representada', type: 'select', options: ['fᵢ absoluta', 'hᵢ relativa', 'Fᵢ acumulada', 'Hᵢ acumulada relativa'] }],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a);
        var P = freqParts(c), xs = P.xs;
        var idx = ['fᵢ absoluta', 'hᵢ relativa', 'Fᵢ acumulada', 'Hᵢ acumulada relativa'].indexOf(v.col);
        var series = [P.fi, P.hi, P.Fi, P.Hi][idx];
        var acum = idx >= 2;
        var Hi = P.Hi;
        var h = freqTable(c, idx);

        var graf = acum
          ? ogive([{ x: xs[0], F: 0 }].concat(xs.map(function (x, i) { return { x: x, F: 100 * Hi[i] }; })),
              { step: true, title: 'Freqüències acumulades', xlab: 'valors xi' })
          : barChart(xs, series, {
              title: ETQ[v.col] || v.col, ylab: idx === 0 ? 'freqüència absoluta' : 'freqüència relativa',
              xlab: 'valors de la variable'
            });

        return graf + h +
          ok('Comprovació: ' + K('\\sum f_i = ' + c.n) + ' i ' + K('\\sum h_i = 1') + '.') +
          info(acum
            ? 'La corba acumulada mai baixa: cada punt indica quantes dades són menors o iguals que aquest valor. Serveix per llegir quantils directament.'
            : 'Les freqüències relatives tenen la mateixa forma que les absolutes: només canvia l\'escala de l\'eix vertical.');
      });
  };

  /* 6.3 agrupar en intervalos -------------------------------------- */
  R.agrupador = function (node) {
    shell(node, 'Agrupa les dades en intervals',
      'Tria el nombre de classes i observa com canvia la forma de la distribució. Amb moltes classes es veu el detall; amb poques, la tendència.',
      [dataField('d', 'Dades', '23,14,6,7,25,6,17,34,26,18,39,11,31,6,2,19,33,5,6,22,18,8,31,28,3,26,12,8,15,7', 4),
       { id: 'k', label: 'Nombre de classes', type: 'range', min: 2, max: 12, value: 6 },
       { id: 'pol', label: 'Afegeix un polígon', type: 'check', value: true }],
      function (v) {
        var a = S.datos(v.d), g = grouped(a, +v.k);
        return histogram(g, !!v.pol) + groupedTable(g) +
          info('Amplitud de classe: ' + K(kf(g.width, 3)) + '. En agrupar, cada dada se substitueix per la seva marca de classe ' +
            K('x_i') + ', així que el resum resulta aproximat.') +
          warn('No existeix un únic agrupament correcte. Prova 2 classes i després 12: amb molt poques s\'amaga la forma i amb massa ja no es resumeix res.');
      });
  };

  /* 6.4 media, moda y mediana -------------------------------------- */
  R.centralizacion = function (node) {
    shell(node, 'Mitjana, moda i mediana',
      'Cada punt blau és una dada. Activa la dada extra i mou-la: comprovaràs que la mitjana la persegueix i la mediana amb prou feines es mou.',
      [dataField('d', 'Dades', '4, 5, 5, 6, 6, 6, 7, 7, 8, 9', 3),
       { id: 'on', label: 'Afegeix una dada extra', type: 'check', value: false },
       { id: 'x', label: 'Valor de la dada extra', type: 'range', min: 0, max: 60, value: 40,
         enabledWhen: function (v) { return !!v.on; },
         offNote: 'Activa primer la casella de la dada extra.' }],
      function (v) {
        var a = S.datos(v.d);
        var base = S.calc(a);
        var a2 = v.on ? a.concat(Number(v.x)).sort(function (p, q) { return p - q; }) : a;
        var c = S.calc(a2);
        /* con la casilla desactivada la segunda columna queda vacía: así se
           distingue el estado inicial del contraste real */
        var vc = function (t) { return v.on ? t : '—'; };
        var tabla = '<table class="ap-tbl"><thead><tr><th>Mesura</th><th>Sense dada extra</th><th>Amb dada extra</th></tr></thead><tbody>' +
          '<tr><td>mitjana ' + K('\\bar x') + '</td><td>' + nc(base.m, 3) + '</td><td>' + vc(nc(c.m, 3)) + '</td></tr>' +
          '<tr><td>mediana (Me)</td><td>' + nc(base.med, 3) + '</td><td>' + vc(nc(c.med, 3)) + '</td></tr>' +
          '<tr><td>moda (Mo)</td><td>' + (base.mo.map(function (x) { return nc(x, 2); }).join('; ') || '—') +
          '</td><td>' + vc(c.mo.map(function (x) { return nc(x, 2); }).join('; ') || '—') + '</td></tr>' +
          '<tr><td>' + K('\\sigma') + '</td><td>' + nc(base.sd, 3) + '</td><td>' + vc(nc(c.sd, 3)) + '</td></tr>' +
          '<tr><td>' + K('N') + '</td><td>' + base.n + '</td><td>' + vc(String(c.n)) + '</td></tr>' +
          '</tbody></table>';
        var dm = Math.abs(c.m - base.m), dme = Math.abs(c.med - base.med);
        return dotPlot(a2, {
          marks: marksFor(c),
          title: 'Distribució i mesures de centralització',
          caption: 'Les línies discontínues assenyalen cada mesura sobre la recta numèrica.'
        }) +
          split(tabla, compareBars([
            { label: 'Mitjana', value: dm, color: COL.media },
            { label: 'Mediana', value: dme, color: COL.mediana }
          ], { title: 'Efecte de la dada extra' })) +
          (v.on
            ? ok('Amb la dada extra la mitjana s\'ha mogut ' + K(kf(dm, 3)) + ' unitats i la mediana només ' + K(kf(dme, 3)) + '.')
            : info('Activa la casella de la dada extra per a veure el contrast entre mitjana i mediana.')) +
          info('La mitjana usa totes les dades, per això és sensible als extrems. La mediana només depèn de la posició central, per això és resistent.');
      });
  };

  /* 6.5 valores atípicos ------------------------------------------- */
  R.atipicos = function (node) {
    shell(node, 'Efecte de valors atípics',
      'El lliscador desplaça la dada major del conjunt. Observa alhora el diagrama de punts, la caixa i les mesures.',
      [dataField('d', 'Dades', '4, 5, 5, 6, 6, 6, 7, 7, 8, 9', 3),
       { id: 'des', label: 'Desplaçament de la dada major', type: 'range', min: 0, max: 60, value: 0 }],
      function (v) {
        var a = S.datos(v.d), base = S.calc(a), d = +v.des;
        var a2 = a.slice();
        a2[a2.length - 1] = a2[a2.length - 1] + d;
        a2.sort(function (p, q) { return p - q; });
        var c = S.calc(a2);
        var f1 = c.q1 - 1.5 * c.ric, f2 = c.q3 + 1.5 * c.ric;
        var atip = a2.filter(function (x) { return x < f1 || x > f2; });
        var tabla = '<table class="ap-tbl"><thead><tr><th>Mesura</th><th>Original</th><th>Modificat</th><th>Variació</th></tr></thead><tbody>' +
          [['\\bar x', base.m, c.m], ['Me', base.med, c.med], ['\\sigma', base.sd, c.sd],
           ['RIC', base.ric, c.ric], ['\\text{recorregut}', base.max - base.min, c.max - c.min]]
            .map(function (r) {
              return '<tr><td>' + K(r[0]) + '</td><td>' + nc(r[1], 2) + '</td><td>' + nc(r[2], 2) +
                '</td><td>' + (r[2] - r[1] >= 0 ? '+' : '') + nc(r[2] - r[1], 2) + '</td></tr>';
            }).join('') + '</tbody></table>';
        return dotPlot(a2, {
          marks: marksFor(c),
          title: 'Dades amb el valor més gran desplaçat ' + nc(d, 0) + ' unitats'
        }) +
          split(tabla, compareBars([
            { label: 'Mitjana', value: c.m - base.m, color: COL.media },
            { label: 'Mediana', value: c.med - base.med, color: COL.mediana },
            { label: 'σ', value: c.sd - base.sd, color: '#00695c' },
            { label: 'RIC', value: c.ric - base.ric, color: COL.banda }
          ], { title: 'Sensibilitat de cada mesura' })) +
          boxSvg(c, { dots: true }) +
          (atip.length
            ? warn('Amb aquest desplaçament hi ha ' + atip.length + ' possible valor atípic: ' +
                atip.map(function (x) { return nc(x, 2); }).join(', ') + '. El criteri usat és ' +
                K('Q_1-1{,}5\\,RIC') + ' i ' + K('Q_3+1{,}5\\,RIC') + '.')
            : info('Encara no hi ha valors atípics segons el criteri de 1,5·RIC. Continua apujant el lliscador.')) +
          info('Mitjana, desviació típica i recorregut es disparen; mediana i RIC es mantenen. Per això es diuen mesures robustes.');
      });
  };

  /* 6.6 cuantiles -------------------------------------------------- */
  R.cuantiles = function (node) {
    shell(node, 'Quartils, decils i percentils',
      'Mou el percentil i segueix la seva posició en la recta numèrica, en la corba acumulada i en el diagrama de caixa.',
      [dataField('d', 'Dades', '3, 4, 4, 5, 5, 5, 6, 6, 6, 6, 7, 7, 7, 8, 8, 9, 10, 2', 3),
       { id: 'p', label: 'Percentil Pk', type: 'range', min: 1, max: 99, value: 25 }],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a), p = +v.p;
        var pos = c.n * p / 100, entero = (c.n * p) % 100 === 0;
        var val = c.q(p / 100);
        var usados = entero ? [pos - 1, pos] : [Math.ceil(pos) - 1];
        var lista = '<p class="mx-info"><b>Dades ordenades:</b> ' + a.map(function (x, j) {
          var t = nc(x, 3);
          return usados.indexOf(j) >= 0 ? '<mark class="ap-dato-sel">' + t + '</mark>' : t;
        }).join(' · ') + '</p>';
        var calculo = '<div class="mx-info"><b>Com es calcula.</b> Posició ' +
          K('\\dfrac{kN}{100}=\\dfrac{' + p + '\\cdot ' + c.n + '}{100}=' + kf(pos, 2)) + '. ' +
          (entero ? 'És un nombre enter: es fa la mitjana de les dades que ocupen les posicions ' + pos + ' i ' + (pos + 1) + '.'
                  : 'No és un nombre enter: es pren la dada que ocupa la posició següent, ' + Math.ceil(pos) + '.') +
          ' ' + K('P_{' + p + '}=' + kf(val, 3)) + '</div>';
        var dentro = a.filter(function (x) { return x <= val; }).length;
        var tabla = '<table class="ap-tbl"><tbody>' +
          '<tr><td>' + K('P_{' + p + '}') + '</td><td><b>' + nc(val, 3) + '</b></td></tr>' +
          '<tr><td>' + K('Q_1 = P_{25}') + '</td><td>' + nc(c.q1, 3) + '</td></tr>' +
          '<tr><td>' + K('Q_2 = Me = P_{50}') + '</td><td>' + nc(c.med, 3) + '</td></tr>' +
          '<tr><td>' + K('Q_3 = P_{75}') + '</td><td>' + nc(c.q3, 3) + '</td></tr>' +
          '<tr><td>' + K('RIC = Q_3 - Q_1') + '</td><td>' + nc(c.ric, 3) + '</td></tr>' +
          '<tr><td>Dades no superiors a ' + K('P_{' + p + '}') + '</td><td>' + dentro + ' de ' + c.n + '</td></tr>' +
          '</tbody></table>';
        return calculo + lista + dotPlot(a, {
          marks: [{ value: val, kind: 'dia', color: COL.pk, legend: 'percentil triat ' + K('P_{' + p + '} = ' + kf(val, 2)) }]
            .concat(marksFor(c)),
          bands: [{ from: c.q1, to: c.q3, color: COL.banda, text: 'RIC', legend: '50% central (de Q1 a Q3)' }],
          title: 'Posició del percentil ' + p + ' sobre les dades'
        }) +
          ogive(ogivePoints(c), {
            step: true,
            mark: { x: val, pct: p, label: 'P' + p },
            title: 'Lectura gràfica del percentil'
          }) +
          split(tabla, compareBars([
            { label: 'P' + p, value: val, color: COL.pk },
            { label: 'Q₁', value: c.q1, color: COL.banda },
            { label: 'Me = Q₂', value: c.med, color: COL.mediana },
            { label: 'Q₃', value: c.q3, color: COL.banda },
            { label: 'RIC', value: c.ric, color: '#90a4ae' }
          ], { title: 'Valors de posició' })) +
          boxSvg(c, { dots: false }) +
          info('En la corba acumulada s\'entra per l\'eix vertical amb el percentatge i se surt per l\'eix horitzontal amb el valor. El RIC conté el 50% central de les dades.');
      });
  };

  /* 6.7 interpolación --------------------------------------------- */
  R.interpolacion = function (node) {
    shell(node, 'Interpolació lineal de percentils',
      'Escriu una classe per línia: límit inferior, límit superior i freqüència. Exemple: <code>0 10 40</code>. Mou el percentil i observa la construcció gràfica.',
      [{ id: 'g', label: 'Classes i freqüències', rows: 7, value: '0 10 40\n10 20 60\n20 30 75\n30 40 90\n40 50 105\n50 60 85' },
       { id: 'p', label: 'Percentil Pk', type: 'range', min: 1, max: 99, value: 73 }],
      function (v) {
        var g = parseGrouped(v.g), q = quantileGrouped(g, +v.p);
        if (!q || q.bin.f === 0) throw Error('No es pot interpolar dins d\'una classe de freqüència zero.');
        var pts = [{ x: g.bins[0].lo, F: 0 }], ac = 0;
        g.bins.forEach(function (b) { ac += b.f; pts.push({ x: b.hi, F: 100 * ac / q.N }); });
        return ogive(pts, {
          mark: { x: q.value, pct: +v.p, label: 'P' + v.p + ' = ' + nc(q.value, 2) },
          title: 'Interpolació sobre la corba acumulada',
          xlab: 'límits de classe'
        }) + groupedTable(g, g.bins.indexOf(q.bin)) +
          '<p>Posició buscada: ' + K('\\dfrac{' + v.p + 'N}{100}=' + kf(q.pos, 3)) +
          '. La primera freqüència acumulada que hi arriba correspon a la classe <b>' +
          nc(q.bin.lo, 2) + '; ' + nc(q.bin.hi, 2) + ')</b>.</p>' +
          KD('P_{' + v.p + '}=' + kf(q.bin.lo, 3) + '+\\frac{' + kf(q.pos, 3) + '-' + kf(q.prev, 3) +
            '}{' + q.bin.f + '}\\cdot' + kf(q.bin.hi - q.bin.lo, 3) + '=' + kf(q.value, 3)) +
          info('La interpolació equival a recórrer en línia recta el tram de la corba acumulada dins d\'aquesta classe: suposa que les dades es reparteixen uniformement. El resultat és una estimació.');
      });
  };

  /* 6.8 dispersión ------------------------------------------------- */
  R.dispersion = function (node) {
    shell(node, 'Laboratori de dispersió',
      'Cada segment mesura la distància d\'una dada a la mitjana. Canvia les dades i compara recorregut, RIC i desviació típica.',
      [dataField('d', 'Dades', '4, 5, 5, 6, 6, 6, 7, 7, 8, 9', 3),
       { id: 'vista', label: 'Vista', type: 'select', options: ['Desviaciones', 'Puntos y franjas', 'Comparar medidas'] }],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a);
        var graf;
        if (v.vista === 'Desviaciones') graf = deviationPlot(a, c);
        else if (v.vista === 'Puntos y franjas') {
          graf = dotPlot(a, {
            marks: marksFor(c),
            bands: [
              { from: c.min, to: c.max, color: '#90a4ae', text: 'recorregut', legend: 'recorregut total' },
              { from: c.q1, to: c.q3, color: COL.banda, text: 'RIC', legend: '50 % central' },
              { from: c.m - c.sd, to: c.m + c.sd, color: COL.media, text: 'mitjana ± σ', legend: 'una desviació típica' }
            ],
            title: 'Tres formes de mesurar la dispersió'
          });
        } else {
          graf = compareBars([
            { label: 'Recorregut', value: c.max - c.min, color: '#90a4ae' },
            { label: 'RIC', value: c.ric, color: COL.banda },
            { label: 'σ', value: c.sd, color: COL.media },
            { label: 'σ²', value: c.v, color: '#7b1fa2' }
          ], { title: 'Magnitud de cada mesura de dispersió' });
        }
        var tabla = '<table class="ap-tbl"><tbody>' +
          '<tr><td>Recorregut</td><td>' + nc(c.max - c.min, 3) + '</td></tr>' +
          '<tr><td>' + K('RIC') + '</td><td>' + nc(c.ric, 3) + '</td></tr>' +
          '<tr><td>' + K('\\sigma^2') + '</td><td>' + nc(c.v, 3) + '</td></tr>' +
          '<tr><td>' + K('\\sigma') + '</td><td>' + nc(c.sd, 3) + '</td></tr>' +
          '<tr><td>' + K('CV') + '</td><td>' + (c.m ? nc(100 * c.sd / c.m, 2) + ' %' : 'no definit') + '</td></tr>' +
          '</tbody></table>';
        return graf +
          (v.vista === 'Comparar medidas' ? tabla : split(tabla, compareBars([
            { label: 'Recorregut', value: c.max - c.min, color: '#90a4ae' },
            { label: 'RIC', value: c.ric, color: COL.banda },
            { label: 'σ', value: c.sd, color: COL.media },
            { label: 'σ²', value: c.v, color: '#7b1fa2' }
          ], { title: 'Magnitud de cada mesura' }))) +
          info('El recorregut només utilitza els extrems; el RIC ignora la meitat exterior; la variància i la desviació típica usen totes les dades, pesant més els allunyats perquè les desviacions s\'eleven al quadrat.');
      });
  };

  /* 6.9 intervalo central ------------------------------------------ */
  R.intervalo = function (node) {
    shell(node, 'Interval central',
      'Mou el nombre de desviacions típiques i compta quantes dades queden dins de l\'interval.',
      [dataField('d', 'Dades', '43,47,48,49,50,50,51,52,52,53,54,55,55,56,57', 3),
       { id: 'k', label: 'Desviacions típiques k', type: 'range', min: 0.5, max: 3, step: 0.5, value: 1 }],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a), k = +v.k;
        if (c.sd === 0) throw Error('La desviació típica és zero: totes les dades són iguals.');
        var lo = c.m - k * c.sd, hi = c.m + k * c.sd;
        var dentro = a.filter(function (x) { return x >= lo && x <= hi; }).length;
        var ref = { '1': 68, '2': 95, '3': 99.7 }[String(k)];
        return dotPlot(a, {
          marks: marksFor(c),
          bands: [{ from: lo, to: hi, color: COL.banda, text: 'mitjana ± ' + nc(k, 1) + 'σ', legend: 'interval central' }],
          title: 'Dades dins de l\'interval central'
        }) +
          KD('[\\bar x-' + kf(k, 1) + '\\sigma,\\;\\bar x+' + kf(k, 1) + '\\sigma]=[' + kf(lo, 2) + ',\\;' + kf(hi, 2) + ']') +
          ok('Dins de l\'interval: ' + dentro + ' de ' + c.n + ' dades (' + nc(100 * dentro / c.n, 1) + ' %).') +
          compareBars([
            { label: 'Real', value: 100 * dentro / c.n, color: COL.dato },
            { label: 'Normal', value: ref !== undefined ? ref : 100 * (1 - Math.exp(-k)), color: COL.media }
          ], { title: 'Comparació amb la distribució normal', unit: ' %' }) +
          info(ref !== undefined
            ? 'En una distribució aproximadament normal s\'espera un ' + nc(ref, 1) + ' % dins de ' + K('\\bar x\\pm' + kf(k, 1) + '\\sigma') + '.'
            : 'Els valors de referència 68%, 95 % i 99,7 % corresponen a k = 1, 2 i 3.');
      });
  };

  /* 6.10 regla empírica -------------------------------------------- */
  R.empirica = function (node) {
    shell(node, 'Regla empírica 68–95–99,7',
      'Compara el percentatge real de les teves dades dins d\'una, dues i tres desviacions típiques amb el d\'una distribució aproximadament normal.',
      [dataField('d', 'Dades', '43,47,48,49,50,50,51,52,52,53,54,55,55,56,57', 4)],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a);
        if (c.sd === 0) throw Error('La desviació típica és zero: totes les dades són iguals.');
        var teor = [68, 95, 99.7], reales = [];
        var h = '<table class="ap-tbl"><thead><tr><th>Interval</th><th>Dades dins</th><th>Real</th><th>Normal</th></tr></thead><tbody>';
        [1, 2, 3].forEach(function (j) {
          var lo = c.m - j * c.sd, hi = c.m + j * c.sd;
          var num = a.filter(function (x) { return x >= lo && x <= hi; }).length;
          reales.push(100 * num / c.n);
          h += '<tr><td>' + K('[\\bar x-' + j + '\\sigma,\\;\\bar x+' + j + '\\sigma]') + '</td><td>' +
            num + ' de ' + c.n + '</td><td>' + nc(100 * num / c.n, 1) + ' %</td><td>' +
            nc(teor[j - 1], 1) + ' %</td></tr>';
        });
        h += '</tbody></table>';
        var bandas = [3, 2, 1].map(function (j) {
          return {
            from: c.m - j * c.sd, to: c.m + j * c.sd, color: COL.banda,
            text: j + 'σ', legend: 'franja de ' + j + (j > 1 ? ' desviacions típiques' : ' desviació típica')
          };
        });
        return dotPlot(a, {
          marks: [{ value: c.m, kind: 'tri', color: COL.media, mean: true, legend: 'mitjana ' + K('\\bar x = ' + kf(c.m, 3)) }],
          bands: bandas,
          title: 'Franges d\'una, dues i tres desviacions típiques'
        }) +
          split(h, compareBars([
            { label: '±1σ real', value: reales[0], color: COL.dato },
            { label: '±1σ normal', value: 68, color: COL.media },
            { label: '±2σ real', value: reales[1], color: COL.dato },
            { label: '±2σ normal', value: 95, color: COL.media },
            { label: '±3σ real', value: reales[2], color: COL.dato },
            { label: '±3σ normal', value: 99.7, color: COL.media }
          ], { title: 'Real enfront de normal', unit: ' %' })) +
          warn('Les diferències no impliquen un error de càlcul. La regla 68–95–99,7 només és esperable en distribucions aproximadament normals i amb suficient nombre de dades.');
      });
  };

  /* 6.11 tipificación --------------------------------------------- */
  R.tipificacion = function (node) {
    shell(node, 'Tipificador de puntuacions',
      'Introdueix dades i un valor. L\'applet col·loca aquest valor alhora en l\'escala original i en l\'escala tipificada.',
      [dataField('d', 'Dades', '58,62,65,67,70,70,71,73,75,78,82', 3),
       { id: 'x', label: 'Valor que es tipifica', type: 'text', value: '82' }],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a), x = Number(String(v.x).replace(',', '.'));
        if (!Number.isFinite(x)) throw Error('Escriu un valor numèric en el camp del valor tipificat.');
        if (c.sd === 0) throw Error('La desviació típica és zero: totes les dades són iguals i no es pot tipificar.');
        var z = (x - c.m) / c.sd;
        var zs = a.map(function (q) { return (q - c.m) / c.sd; });
        var cz = S.calc(zs.slice().sort(function (p, q) { return p - q; }));
        var por = a.filter(function (q) { return q <= x; }).length;
        return zScale(c, x) +
          KD('z=\\frac{x-\\bar x}{\\sigma}=\\frac{' + kf(x, 3) + '-' + kf(c.m, 3) + '}{' + kf(c.sd, 3) + '}=' + kf(z, 3)) +
          ok('El valor està ' + K(kf(Math.abs(z), 3)) + ' desviacions típiques <b>' +
            (z > 0 ? 'per damunt' : z < 0 ? 'per sota' : 'exactament en') + '</b> de la mitjana. ' +
            'Supera o iguala ' + por + ' dels ' + c.n + ' dades.') +
          dotPlot(zs.slice().sort(function (p, q) { return p - q; }), {
            marks: [{ value: z, kind: 'dia', color: COL.moda, legend: 'valor tipificat ' + K('z = ' + kf(z, 2)) }],
            title: 'Distribució tipificada', height: 170
          }) +
          ('<table class="ap-tbl"><tbody>' +
            '<tr><td>' + K('\\bar x') + '</td><td>' + nc(c.m, 3) + '</td></tr>' +
            '<tr><td>' + K('\\sigma') + '</td><td>' + nc(c.sd, 3) + '</td></tr>' +
            '<tr><td>' + K('x') + '</td><td>' + nc(x, 3) + '</td></tr>' +
            '<tr><td>' + K('z') + '</td><td><b>' + nc(z, 3) + '</b></td></tr>' +
            '<tr><td>Mitjana dels z</td><td>' + nc(cz.m, 6) + '</td></tr>' +
            '<tr><td>Desviació típica dels z</td><td>' + nc(cz.sd, 6) + '</td></tr>' +
            '</tbody></table>') +
          info('Tipificar trasllada i reescala: la distribució conserva la seva forma, però la seva mitjana passa a ser 0 i la seva desviació típica a ser 1. Així es poden comparar valors de variables diferents.');
      });
  };

  /* 6.12 galería de gráficos --------------------------------------- */
  R.graficas = function (node) {
    shell(node, 'Galeria de diagrames',
      'Canvia el tipus de diagrama per a les mateixes dades. Barres i sectors usen els valors tal qual; histograma i polígon els agrupen en classes, i només llavors intervé el lliscador.',
      [dataField('d', 'Dades', '0,2,8,5,3,9,1,4,0,2,0,6,2,5,4,0,1,2,3,2,3,4,2,3,2,7,2,1,2,0', 4),
       { id: 'tipo', label: 'Gràfic', type: 'select', value: 'Barras',
         options: ['Barras', 'Sectores', 'Histograma', 'Histograma y polígono', 'Caja y bigotes', 'Puntos'] },
       { id: 'k', label: 'Classes (només histograma)', type: 'range', min: 2, max: 12, value: 6,
         enabledWhen: function (v) { return v.tipo.indexOf('Histograma') === 0; },
         offNote: 'El nombre de classes només intervé en els histogrames.' }],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a);
        var xs = Object.keys(c.f).map(Number).sort(function (p, q) { return p - q; });
        var vals = xs.map(function (x) { return c.f[x]; });
        var graf, nota;
        if (v.tipo === 'Barras') {
          graf = barChart(xs, vals, { title: 'Diagrama de barres', ylab: 'freqüència absoluta' });
          nota = 'En un diagrama de barres les columnes queden separades perquè cada valor és aïllat.';
        } else if (v.tipo === 'Sectores') {
          graf = pie(xs, vals, { title: 'Diagrama de sectors' });
          nota = 'Els sectors mostren el repartiment percentual. Amb moltes categories deixen de ser llegibles.';
        } else if (v.tipo === 'Caja y bigotes') {
          graf = boxSvg(c, { dots: true });
          nota = 'El diagrama de caixa resumeix posició i dispersió, i assenyala possibles valors atípics.';
        } else if (v.tipo === 'Puntos') {
          graf = dotPlot(a, { marks: marksFor(c), title: 'Diagrama de punts' });
          nota = 'El diagrama de punts conserva totes les dades: útil amb pocs valors.';
        } else {
          graf = histogram(grouped(a, +v.k), v.tipo.indexOf('polígono') >= 0);
          nota = 'L\'altura representa densitat de freqüència: si les amplituds fossin diferents, serien les àrees —i no les altures— les proporcionals a les freqüències.';
        }
        return graf + info(nota) +
          split(freqTable(c, -1), '<table class="ap-tbl"><tbody>' +
            '<tr><td>N</td><td>' + c.n + '</td></tr>' +
            '<tr><td>' + K('\\bar x') + '</td><td>' + nc(c.m, 3) + '</td></tr>' +
            '<tr><td>Me</td><td>' + nc(c.med, 3) + '</td></tr>' +
            '<tr><td>' + K('\\sigma') + '</td><td>' + nc(c.sd, 3) + '</td></tr>' +
            '</tbody></table>');
      });
  };

  /* 6.13 diagrama de caja ------------------------------------------ */
  R.boxplot = function (node) {
    shell(node, 'Diagrama de caixa i bigotis',
      'La caixa conté el 50% central, la línia vermella és la mediana i el triangle taronja la mitjana. Activa el núvol de punts per veure d\'on surt cada peça.',
      [dataField('d', 'Dades', '37,38,38,39,39,39,39,40,40,40,40,40,40,41,41,41,41,41,41,41,41,41,42,42,42,42,42,42,43,43,43,43,44,44', 4),
       { id: 'dots', label: 'Mostra les dades', type: 'check', value: true }],
      function (v) {
        var c = S.calc(S.datos(v.d));
        var f1 = c.q1 - 1.5 * c.ric, f2 = c.q3 + 1.5 * c.ric;
        var tabla = '<table class="ap-tbl"><tbody>' +
          '<tr><td>Mínim</td><td>' + nc(c.min, 2) + '</td></tr>' +
          '<tr><td>' + K('Q_1') + '</td><td>' + nc(c.q1, 2) + '</td></tr>' +
          '<tr><td>' + K('Me = Q_2') + '</td><td>' + nc(c.med, 2) + '</td></tr>' +
          '<tr><td>' + K('Q_3') + '</td><td>' + nc(c.q3, 2) + '</td></tr>' +
          '<tr><td>Màxim</td><td>' + nc(c.max, 2) + '</td></tr>' +
          '<tr><td>' + K('RIC') + '</td><td>' + nc(c.ric, 2) + '</td></tr>' +
          '<tr><td>' + K('\\bar x') + '</td><td>' + nc(c.m, 2) + '</td></tr>' +
          '</tbody></table>';
        return boxSvg(c, { dots: !!v.dots }) +
          split(tabla, compareBars([
            { label: 'Recorregut', value: c.max - c.min, color: '#90a4ae' },
            { label: 'RIC', value: c.ric, color: COL.banda },
            { label: 'σ', value: c.sd, color: COL.media }
          ], { title: 'Dispersió' })) +
          info('Criteri d\'atípics: menor que ' + K('Q_1-1{,}5\\,RIC=' + kf(f1, 2)) +
            ' o major que ' + K('Q_3+1{,}5\\,RIC=' + kf(f2, 2)) + '.') +
          warn('«Possible valor atípic» no significa dada falsa. Pot ser un error, un cas excepcional o l\'observació més interessant de l\'estudi. Cal investigar-ho, no esborrar-ho.');
      });
  };

  /* 6.14 laboratorio ---------------------------------------------- */
  R.laboratorio = function (node) {
    shell(node, 'Laboratori estadístic 1D',
      'Tots els paràmetres d\'una vegada, amb la representació que triïs. Fes-lo servir per a comprovar la tasca feta en paper.',
      [dataField('d', 'Dades', '2, 0, 3, 4, 0, 1, 2, 3, 0, 2, 4, 0', 4),
       { id: 'vista', label: 'Representació', type: 'select',
         options: ['Puntos', 'Barras', 'Caja y bigotes', 'Acumulada', 'Histograma'] },
       { id: 'k', label: 'Classes (només histograma)', type: 'range', min: 2, max: 12, value: 5,
         enabledWhen: function (v) { return v.vista === 'Histograma'; },
         offNote: 'El nombre de classes només intervé en l\'histograma.' }],
      function (v) {
        var a = S.datos(v.d), c = S.calc(a);
        var xs = Object.keys(c.f).map(Number).sort(function (p, q) { return p - q; });
        var graf;
        if (v.vista === 'Puntos') graf = dotPlot(a, { marks: marksFor(c), title: 'Diagrama de punts' });
        else if (v.vista === 'Barras') graf = barChart(xs, xs.map(function (x) { return c.f[x]; }),
          { title: 'Freqüències absolutes', ylab: 'freqüència' });
        else if (v.vista === 'Caja y bigotes') graf = boxSvg(c, { dots: true });
        else if (v.vista === 'Acumulada') graf = ogive(ogivePoints(c), { step: true, title: 'Freqüències acumulades' });
        else graf = histogram(grouped(a, +v.k), true);
        return graf + split(freqTable(c, -1), resumenTabla(c)) +
          info('Canvia la representació amb el mateix conjunt de dades: cada gràfic respon a una pregunta diferent sobre la mateixa distribució.');
      });
  };

  /* 6.15 entrenador ----------------------------------------------- */
  R.entrenador = function (node) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">Applet · Entrenador d\'estadística</h4>' +
      '<div class="mx-instr">Calcula en paper la mesura demanada i escriu el resultat. S\'admet un error d\'arrodoniment de 0,01. En comprovar apareix la representació amb la solució.</div>' +
      '<div class="mx-inputs">' +
      '<label class="mx-field"><span>Mesura</span><select class="mx-in">' +
      '<option value="Media">Mitjana</option><option value="Mediana">Mediana</option><option value="Moda">Moda</option><option value="Desviación típica">Desviació típica</option><option value="RIC">RIC</option><option value="Recorrido">Recorregut</option></select></label>' +
      '<label class="mx-field"><span>Mida del conjunt</span>' +
      '<select class="mx-in" data-n><option>7</option><option>9</option><option>12</option></select></label>' +
      '<label class="mx-field"><span>Resposta</span><input class="mx-in" type="text" inputmode="decimal"></label>' +
      '<button class="mx-btn" type="button">Comprova</button>' +
      '<button class="mx-btn mx-sec" type="button">Un altre exercici</button>' +
      '<span class="ap-score" data-score>Encerts: 0 de 0</span>' +
      '</div><div class="mx-out ap-out"></div>';

    var sel = node.querySelector('select');
    var selN = node.querySelector('[data-n]');
    var inp = node.querySelector('input');
    var btn = node.querySelectorAll('button');
    var out = node.querySelector('.mx-out');
    var score = node.querySelector('[data-score]');
    var actual, bien = 0, total = 0, corregido = false;

    function nombreMedida() {
      var t = sel.options[sel.selectedIndex].text;
      return /^(RIC|IQR)$/.test(t) ? t : t.toLowerCase();
    }

    function objetivo(c) {
      return sel.value === 'Media' ? c.m
        : sel.value === 'Mediana' ? c.med
        : sel.value === 'Moda' ? c.mo[0]
        : sel.value === 'RIC' ? c.ric
        : sel.value === 'Recorrido' ? c.max - c.min
        : c.sd;
    }

    function nuevo() {
      var n = +selN.value, a, c, modaPedida = sel.selectedIndex === 2;
      do {
        a = [];
        for (var i = 0; i < n; i++) a.push(Math.floor(Math.random() * 11));
        a.sort(function (x, y) { return x - y; });
        c = S.calc(a);
      } while (modaPedida && c.mo.length !== 1);
      actual = { a: a, c: c };
      corregido = false;
      inp.value = '';
      out.innerHTML = '<p><b>Dades:</b> <span class="mx-mono">' + a.join(', ') + '</span></p>' +
        info('Calcula ' + ['la ', 'la ', 'la ', 'la ', 'el ', 'el '][sel.selectedIndex] + nombreMedida() + ' i escriu el resultat. S\'admet un error de 0,01.');
      S.tex(out);
    }

    function comprobar() {
      if (!actual) return;
      var x = String(inp.value).trim() === '' ? NaN : Number(String(inp.value).replace(',', '.'));
      if (!Number.isFinite(x)) {
        out.innerHTML = '<p><b>Dades:</b> <span class="mx-mono">' + actual.a.join(', ') + '</span></p>' +
          bad('Escriu primer el teu resultat (per exemple 6,5) i prem Comprovar.');
        S.tex(out);
        return;
      }
      var target = objetivo(actual.c);
      var acierto = Number.isFinite(x) && Math.abs(x - target) <= 0.01;
      if (!corregido && Number.isFinite(x)) { total++; if (acierto) bien++; corregido = true; }
      score.textContent = 'Encerts: ' + bien + ' de ' + total;
      var c = actual.c;
      out.innerHTML = '<p><b>Dades:</b> <span class="mx-mono">' + actual.a.join(', ') + '</span></p>' +
        (acierto
            ? ok('Correcte: ' + nombreMedida() + ' = ' + nc(target, 3) + '.')
            : bad('No coincideix. La teva resposta: ' + nc(x, 3) + '. El valor correcte és ' + nc(target, 3) + '.')) +
        dotPlot(actual.a, {
          marks: marksFor(c).concat(
            sel.value === 'RIC' || sel.value === 'Recorrido' ? [] : []),
          bands: sel.value === 'RIC'
            ? [{ from: c.q1, to: c.q3, color: COL.banda, text: 'RIC', legend: 'de Q1 a Q3' }]
            : sel.value === 'Recorrido'
              ? [{ from: c.min, to: c.max, color: '#90a4ae', text: 'recorregut', legend: 'del mínim al màxim' }]
              : sel.value === 'Desviación típica'
                ? [{ from: c.m - c.sd, to: c.m + c.sd, color: COL.media, text: 'mitjana ± σ', legend: 'una desviació típica' }]
                : [],
          title: 'Solució representada'
        }) +
        '<table class="ap-tbl"><tbody>' +
        '<tr><td>' + K('\\bar x') + '</td><td>' + nc(c.m, 3) + '</td></tr>' +
        '<tr><td>Me</td><td>' + nc(c.med, 3) + '</td></tr>' +
        '<tr><td>Mo</td><td>' + (c.mo.map(function (z) { return nc(z, 2); }).join('; ') || '—') + '</td></tr>' +
        '<tr><td>' + K('\\sigma') + '</td><td>' + nc(c.sd, 3) + '</td></tr>' +
        '<tr><td>' + K('RIC') + '</td><td>' + nc(c.ric, 3) + '</td></tr>' +
        '<tr><td>Recorregut</td><td>' + nc(c.max - c.min, 3) + '</td></tr>' +
        '</tbody></table>';
      S.tex(out);
    }

    btn[0].onclick = comprobar;
    btn[1].onclick = nuevo;
    sel.onchange = nuevo;
    selN.onchange = nuevo;
    inp.addEventListener('keydown', function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); comprobar(); } });
    nuevo();
  };

  /* 6.16 diagnóstico ---------------------------------------------- */
  R.diagnostico = function (node) {
    node.classList.add('applet');
    var expected = ['clasificador', 'tabla', 'agrupador', 'centralizacion', 'atipicos', 'cuantiles',
      'interpolacion', 'dispersion', 'intervalo', 'empirica', 'tipificacion', 'graficas',
      'boxplot', 'laboratorio', 'entrenador', 'diagnostico'];
    var missing = expected.filter(function (x) { return !R[x]; });
    var c = S.calc([0, 1, 2, 3]);
    function row(a, b, good) {
      return '<tr><td>' + a + '</td><td style="color:' + (good ? '#1b5e20' : '#b71c1c') +
        ';font-weight:600">' + b + (good ? ' ✓' : ' ✗') + '</td></tr>';
    }
    node.innerHTML = '<h4 class="mx-title">Applet · Diagnòstic del motor</h4><table class="ap-tbl"><tbody>' +
      row('Nucli <code>window.EST1</code>', 'activo', !!window.EST1) +
      row('Mòdul de visualització', S.extra ? 'cargado' : 'ausente', !!S.extra) +
      row('KaTeX local', window.katex ? 'cargado' : 'ausente', !!window.katex) +
      row('Applets registrats', Object.keys(R).length + (missing.length ? ' · falten: ' + missing.join(', ') : ''), !missing.length) +
      row('Mitjana de 0, 1, 2, 3', nc(c.m, 1), Math.abs(c.m - 1.5) < 1e-12) +
      row('Desviació típica', nc(c.sd, 6), Math.abs(c.sd - Math.sqrt(1.25)) < 1e-9) +
      row('Quartils', 'Q1 = ' + nc(c.q1, 2) + ', Q3 = ' + nc(c.q3, 2), Number.isFinite(c.q1) && Number.isFinite(c.q3)) +
      '</tbody></table><p class="mx-mono" data-est-count>comptant applets…</p>';
    setTimeout(function () {
      var a = document.querySelectorAll('[data-applet-est1]').length;
      var b = document.querySelectorAll('[data-applet-est1][data-mounted="1"]').length;
      var g = document.querySelectorAll('.ap-fig svg').length;
      var e = node.querySelector('[data-est-count]');
      if (!e) return;
      e.textContent = 'applets a la pàgina: ' + a + ', muntats: ' + b + (a === b ? ' ✓' : ' ✗') +
        ' · gràfics dibuixats: ' + g;
      e.style.color = a === b ? '#1b5e20' : '#b71c1c';
      e.style.fontWeight = '600';
    }, 160);
  };

  S.extra = true;
})();
