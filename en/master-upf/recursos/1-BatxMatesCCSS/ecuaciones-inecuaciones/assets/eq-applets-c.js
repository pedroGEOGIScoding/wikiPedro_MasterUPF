/* =====================================================================
   eq-applets-c.js · Módulo C del Tema 3 Ecuaciones e inecuaciones
   Applets de:
     - circunferencia goniométrica y razones de los ángulos notables
     - ecuaciones trigonométricas elementales (familias y primer giro)
     - ecuaciones trigonométricas reducibles a una cuadrática
     - ecuaciones trigonométricas resueltas con identidades
     - laboratorio de propiedades de las desigualdades
     - inecuaciones de primer grado, dobles desigualdades y sistemas
     - signo de la parábola, tabla de signos, inecuaciones racionales
     - inecuaciones con valor absoluto
     - generador de ejercicios con corrección y autoevaluación final
   Depende de eq-applets.js (window.EQ). Se carga después.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EQ;
  if (!S) { console.error('[equations] eq-applets-c.js without core'); return; }
  var R = S.registry, K = S.K, KD = S.KD, F = S.Frac;
  /* Red de seguridad: el armazón anota los avisos en window.RE.log. */
  if (!window.RE) window.RE = { log: [] };

  var COL = S.COL, Conj = S.Conj, RELS = S.RELS, PI = Math.PI;
  var TXT = { sen: '\\operatorname{sin}', cos: '\\cos', tg: '\\operatorname{tan}' };
  var FUN = { sen: Math.sin, cos: Math.cos, tg: Math.tan };

  /* ==================================================================
     0 · utilidades comunes del módulo
     ================================================================== */
  function fr(n, d) { return new F(n, d === undefined ? 1 : d); }

  /* Cadena de transformaciones equivalentes. */
  function cadena(filas) {
    return '<div class="eq-cadena">' + filas.map(function (f) {
      var cuerpo = f.html !== undefined ? f.html : KD(f.tex);
      return '<div class="eq-fila' + (f.clase ? ' ' + f.clase : '') + '">' +
        '<div class="eq-rot">' + S.esc(f.rot) + '</div>' +
        '<div class="eq-mat">' + cuerpo + '</div></div>';
    }).join('') + '</div>';
  }

  function cajas(items) {                       /* rejilla de fichas */
    return '<div class="eq-check">' + items.map(function (i) {
      return '<div class="eq-check-caja' + (i.clase ? ' ' + i.clase : '') + '">' + i.html + '</div>';
    }).join('') + '</div>';
  }

  function aviso(t) { return '<div class="mx-info">' + t + '</div>'; }

  /* Recta real con varios conjuntos apilados y una escala común. */
  function rectaMulti(list, opts) {
    opts = opts || {};
    var pts = [];
    list.forEach(function (it) {
      it.C.t.forEach(function (i) {
        if (isFinite(i.a)) pts.push(i.a);
        if (isFinite(i.b)) pts.push(i.b);
      });
    });
    (opts.marcas || []).forEach(function (v) { if (isFinite(v)) pts.push(v); });
    if (!pts.length) pts = [0];
    var min = Math.min.apply(null, pts), max = Math.max.apply(null, pts);
    if (max - min < 2) { var c0 = (min + max) / 2; min = c0 - 2.5; max = c0 + 2.5; }
    var pad = (max - min) * 0.28 + 0.5;
    min = Math.floor(min - pad); max = Math.ceil(max + pad);
    var W = S.anchoLienzo(1000), alto = 98, top = opts.titulo ? 52 : 22;
    var H = top + alto * list.length + 20, mx = 210;
    if (W < 1000) {
      var largo = Math.max.apply(null, list.map(function (it) { return String(it.rot || '').length; }));
      mx = Math.min(210, Math.round(largo * 10.5) + 48);
    }
    function X(v) {
      var w = Math.min(Math.max(v, min), max);
      return mx + (w - min) / (max - min) * (W - mx - 56);
    }
    var anchoNum = Math.max(String(min).length, String(max).length) * 10 + 10;
    var pasoE = Math.max(1, Math.round((max - min) / 12), Math.ceil(anchoNum / ((W - mx - 56) / (max - min))));
    var b = '';
    list.forEach(function (it, idx) {
      var yy = top + alto * idx + alto / 2;
      var col = it.col || COL.azul;
      it.C.t.forEach(function (i) {
        if (i.a === i.b) return;
        var x1 = X(i.a), x2 = X(i.b);
        b += S.rect(x1, yy - 15, Math.max(x2 - x1, 1), 30, 'rgba(25,118,210,.17)', 'none', { r: 5 });
        b += S.line(x1, yy, x2, yy, col, 7);
      });
      b += S.line(mx - 26, yy, W - 34, yy, '#455a64', 2.2);
      b += S.poly([[W - 34, yy], [W - 50, yy - 8], [W - 50, yy + 8]], '#455a64', '#455a64');
      b += S.poly([[mx - 26, yy], [mx - 10, yy - 8], [mx - 10, yy + 8]], '#455a64', '#455a64');
      for (var v = Math.ceil(min); v <= max; v += pasoE) {
        b += S.line(X(v), yy - 7, X(v), yy + 7, '#90a4ae', 1.4);
        b += S.txt(X(v), yy + 30, S.etq(v, 0), { size: 17, fill: '#546e7a' });
      }
      /* cada extremo se dibuja una sola vez; si dos rótulos quedan muy juntos, el segundo sube */
      var ext = [];
      it.C.t.forEach(function (i) {
        [[i.a, i.ai], [i.b, i.bi]].forEach(function (par) {
          if (isFinite(par[0]) && !ext.some(function (e) { return Math.abs(e[0] - par[0]) < 1e-9; })) ext.push(par);
        });
      });
      var finX = -1e9;
      ext.sort(function (a, c) { return a[0] - c[0]; }).forEach(function (par) {
        b += par[1] ? S.circle(X(par[0]), yy, 10, col, '#fff', 3)
          : S.circle(X(par[0]), yy, 10, '#fff', col, 3.2);
        var et = S.etq(par[0], 2), medio = String(et).length * 5.2, x = X(par[0]);
        var alto = x - medio < finX + 4;
        if (!alto) finX = x + medio;
        b += S.txt(x, yy - (alto ? 43 : 22), et, { size: 18, fill: col, weight: '700' });
      });
      if (it.C.esVacio()) b += S.txt((mx + W) / 2, yy - 24, 'empty set', { size: 19, fill: COL.rojo, weight: '700' });
      else if (it.C.esTodo()) b += S.txt((mx + W) / 2, yy - 26, 'the whole real line', { size: 18, fill: COL.verde, weight: '700' });
      b += S.txt(mx - 42, yy + 7, S.esc(it.rot || ''), { size: 19, anchor: 'end', fill: '#263238', weight: '600' });
    });
    if (opts.titulo) b = S.txt(W / 2, 32, S.esc(opts.titulo), { size: Math.max(13, Math.min(21, Math.floor((W - 16) / (String(opts.titulo).length * 0.55)))), weight: '700', fill: COL.azulOsc }) + b;
    return S.svgWrap(b, W, H, opts.label || 'Solution sets on the real line', opts.cap);
  }

  /* Ejes con rango vertical automático. */
  function ejesAuto(curvas, xmin, xmax, opts) {
    opts = opts || {};
    var lo = Infinity, hi = -Infinity;
    for (var i = 0; i <= 240; i++) {
      var x = xmin + (xmax - xmin) * i / 240;
      curvas.forEach(function (c) {
        var y;
        try { y = c.f(x); } catch (e) { y = NaN; }
        if (isFinite(y)) { if (y < lo) lo = y; if (y > hi) hi = y; }
      });
    }
    if (!isFinite(lo) || !isFinite(hi)) { lo = -5; hi = 5; }
    var tope = opts.tope === undefined ? 1e9 : opts.tope;
    lo = Math.max(lo, -tope); hi = Math.min(hi, tope);
    lo = Math.min(lo, -1); hi = Math.max(hi, 1);
    var m = (hi - lo) * 0.14 + 0.6;
    return S.ejes({
      xmin: xmin, xmax: xmax,
      ymin: Math.floor(lo - m), ymax: Math.ceil(hi + m),
      W: 1000, H: opts.H || 520, curvas: curvas,
      puntos: opts.puntos || [], paso: opts.paso, pasoY: opts.pasoY,
      label: opts.label || 'Graph', cap: opts.cap
    });
  }

  /* Lectura de una inecuación escrita en una línea: 2x-1>3 */
  function leeInec(t, nombre) {
    var s = String(t || '').trim()
      .replace(/≥/g, '>=').replace(/≤/g, '<=')
      .replace(/=>/g, '>=').replace(/=</g, '<=');
    if (!s) throw Error('Write a complete inequality, for example 2x-1>3.');
    var rel = null, pos = -1;
    ['>=', '<=', '>', '<'].some(function (r) {
      var k = s.indexOf(r);
      if (k > 0) { rel = r; pos = k; return true; }
      return false;
    });
    if (!rel) throw Error('The inequality sign is missing in “' + s + '”. Write >, <, >= or <=.');
    var izq = S.parsePol(s.slice(0, pos), 'x', (nombre || 'the left-hand side'));
    var der = S.parsePol(s.slice(pos + rel.length), 'x', (nombre || 'the right-hand side'));
    return { izq: izq, der: der, rel: rel, txt: s };
  }

  /* Inecuación de primer grado a partir de los dos miembros. */
  function inecDe(izq, der, rel) {
    var D = S.pRecorta(S.pResta(izq, der));
    var g = S.pGrado(D);
    if (g > 1) throw Error('Moving everything to one side leaves a polynomial of degree ' + g +
      '. This inequality is not first-degree: use the sign-table applet.');
    var a = g === 1 ? D[1] : fr(0);
    var b = D[0];
    return { D: D, a: a, b: b, grado: g, I: S.inecLineal(a, b, rel) };
  }

  function relTex(rel) { return RELS[rel].tex; }
  function relGira(rel) { return { '>': '<', '<': '>', '>=': '<=', '<=': '>=' }[rel]; }

  /* --- razones exactas de los ángulos notables ---------------------- */
  var BASE = {
    0: ['0', '1', '0'],
    30: ['\\dfrac{1}{2}', '\\dfrac{\\sqrt{3}}{2}', '\\dfrac{\\sqrt{3}}{3}'],
    45: ['\\dfrac{\\sqrt{2}}{2}', '\\dfrac{\\sqrt{2}}{2}', '1'],
    60: ['\\dfrac{\\sqrt{3}}{2}', '\\dfrac{1}{2}', '\\sqrt{3}'],
    90: ['1', '0', null]
  };
  function razonesTex(deg) {
    var d = ((deg % 360) + 360) % 360;
    if (Math.abs(d - Math.round(d)) > 1e-9) return null;
    d = Math.round(d);
    var ref, ss, sc;
    if (d <= 90) { ref = d; ss = 1; sc = 1; }
    else if (d <= 180) { ref = 180 - d; ss = 1; sc = -1; }
    else if (d <= 270) { ref = d - 180; ss = -1; sc = -1; }
    else { ref = 360 - d; ss = -1; sc = 1; }
    var b = BASE[ref];
    if (!b) return null;
    function sg(s, sign) { return (s === null || s === '0') ? s : (sign < 0 ? '-' + s : s); }
    var st = sg(b[0], ss), ct = sg(b[1], sc);
    var tt = (b[2] === null || ct === '0') ? null : sg(b[2], ss * sc);
    return { sen: st, cos: ct, tg: tt, ref: ref, cuad: d === 0 ? 0 : Math.floor(d / 90) + (d % 90 === 0 ? 0 : 1) };
  }
  function cuadranteTxt(deg) {
    var d = ((deg % 360) + 360) % 360;
    if (Math.abs(d % 90) < 1e-9) return 'on an axis';
    if (d < 90) return 'first quadrant';
    if (d < 180) return 'second quadrant';
    if (d < 270) return 'third quadrant';
    return 'fourth quadrant';
  }

  /* --- circunferencia goniométrica ---------------------------------- */
  function circulo(angs, opts) {
    opts = opts || {};
    var W = 1000, H = 560, cx = W / 2, cy = H / 2, Rr = 198;
    var chico = S.anchoLienzo(W) < 900, kf = chico ? 1.3 : 1;
    var puestos = [];
    function T(x, y, t, o) {
      if (chico) {
        o.size = Math.round(o.size * kf);
        var medio = String(t).length * o.size * 0.27;
        if (!o.anchor || o.anchor === 'middle') x = Math.max(174 + medio, Math.min(x, 846 - medio));
      }
      /* un mismo rótulo en el mismo sitio (ángulos simétricos) solo se escribe una vez */
      if (puestos.some(function (q) { return q[2] === t && Math.abs(q[0] - x) < 2 && Math.abs(q[1] - y) < 2; })) return '';
      puestos.push([x, y, t]);
      return S.txt(x, y, t, o);
    }
    function PX(t) { return cx + Rr * Math.cos(t); }
    function PY(t) { return cy - Rr * Math.sin(t); }
    var b = '';
    b += S.line(cx - Rr - 96, cy, cx + Rr + 96, cy, '#607d8b', 2);
    b += S.line(cx, cy + Rr + 74, cx, cy - Rr - 74, '#607d8b', 2);
    b += T(cx + Rr + 78, chico ? cy - 30 : cy - 14, 'cosine axis', { size: 17, fill: '#78909c', anchor: 'middle' });
    b += T(cx + 104, cy - Rr - 56, 'sine axis', { size: 17, fill: '#78909c' });
    b += S.circle(cx, cy, Rr, 'none', '#90a4ae', 2.2);
    b += T(cx + Rr + 4, cy + 26, '1', { size: 17, fill: '#78909c' });
    b += T(cx - Rr - 4, cy + 26, '−1', { size: 17, fill: '#78909c' });
    b += T(cx - 22, cy - Rr - 6, '1', { size: 17, fill: '#78909c' });
    b += T(cx - 26, cy + Rr + 22, '−1', { size: 17, fill: '#78909c' });

    if (opts.notables !== false) {
      S.NOTABLES.forEach(function (n) {
        var t = n.rad;
        b += S.line(cx + 0.955 * Rr * Math.cos(t), cy - 0.955 * Rr * Math.sin(t),
          cx + 1.045 * Rr * Math.cos(t), cy - 1.045 * Rr * Math.sin(t), '#b0bec5', 1.8);
        var g = Math.round(n.v * 180);
        if ((g % 30 === 0 || g % 45 === 0) && !angs.some(function (A) { return A.rot === g + '°'; })) {
          b += T(cx + (Rr + 26) * Math.cos(t), cy - (Rr + 26) * Math.sin(t) + 6,
            g + '°', { size: 14, fill: '#90a4ae' });
        }
      });
    }
    if (opts.tg) {
      b += S.line(cx + Rr, cy - Rr - 64, cx + Rr, cy + Rr + 64, '#cfd8dc', 2, '6 5');
      b += T(cx + Rr + 66, cy + Rr + 56, 'tangent line', { size: 15, fill: '#90a4ae' });
    }

    angs.forEach(function (A, idx) {
      var t2 = ((A.rad % (2 * PI)) + 2 * PI) % (2 * PI);
      var col = A.col || COL.azul;
      var px = PX(t2), py = PY(t2);
      var rr = 58 + idx * 20;
      if (t2 > 0.02) {
        var grande = t2 > PI ? 1 : 0;
        b += S.path('M ' + (cx + rr) + ' ' + cy + ' A ' + rr + ' ' + rr + ' 0 ' + grande + ' 0 ' +
          (cx + rr * Math.cos(t2)).toFixed(1) + ' ' + (cy - rr * Math.sin(t2)).toFixed(1), col, 2.6, 'none', '7 5');
      }
      if (opts.proy) {
        b += S.line(px, py, px, cy, col, 1.8, '5 5');
        b += S.line(px, py, cx, py, col, 1.8, '5 5');
        b += S.line(cx, cy + 4, px, cy + 4, COL.naranja, 7);
        b += S.line(cx - 4, cy, cx - 4, py, COL.verde, 7);
        /* El rótulo del coseno se aparta al lado libre: si el seno es
           negativo el punto está abajo, así que el rótulo sube. Y se
           separa del eje vertical para no pisar el segmento del seno. */
        var yCos = Math.sin(t2) < 0 ? cy - 20 : cy + 36;
        var xCos = (cx + px) / 2 + (px >= cx ? 44 : -44);
        b += T(xCos, yCos, 'cos = ' + S.etq(Math.cos(t2), 3), { size: 18, fill: COL.naranja, weight: '700' });
        var yLab = (cy + py) / 2 + (Math.abs(py - cy) < 34 ? (py <= cy ? -26 : 26) : 6);
        b += T(cx - 74, yLab, 'sin = ' + S.etq(Math.sin(t2), 3), { size: 18, fill: COL.verde, weight: '700' });
      }
      if (opts.tg && Math.abs(Math.cos(t2)) > 0.045) {
        var tv = Math.tan(t2);
        if (Math.abs(tv) <= 2.1) {
          var yt = cy - Rr * tv;
          b += S.line(cx, cy, cx + Rr, yt, col, 1.8, '4 4');
          b += S.circle(cx + Rr, yt, 8, COL.morado, '#fff', 2.4);
          b += T(cx + Rr + 78, yt + 6, 'tan = ' + S.etq(tv, 3), { size: 17, fill: COL.morado, weight: '700' });
        }
      }
      b += S.line(cx, cy, px, py, col, 3.4);
      b += S.circle(px, py, 9.5, col, '#fff', 2.6);
      if (A.rot) {
        b += T(cx + (Rr + 62) * Math.cos(t2), cy - (Rr + 62) * Math.sin(t2) + 7,
          S.esc(A.rot), { size: 20, fill: col, weight: '700' });
      }
    });
    if (chico) { b = '<g transform="translate(-170,0)">' + b + '</g>'; W = 680; }
    return S.svgWrap(b, W, H, opts.label || 'Unit circle', opts.cap);
  }

  /* --- familias y soluciones de una ecuación elemental -------------- */
  function famHTML(Tr) {
    return '<div class="eq-fam">' + Tr.familia.map(function (f) {
      return '<span class="eq-fam-item">' + K('x = ' + f.tex) + '</span>';
    }).join('') + '</div>';
  }
  function solsTabla(Tr, fn) {
    var filas = Tr.enRango.map(function (a, i) {
      return ['x_{' + (i + 1) + '}', K(S.anguloTex(a)), K(S.gradTex(a)),
        K(TXT[fn] + ' x = ' + S.kf(FUN[fn](a), 3))];
    }).map(function (f) { return [K(f[0]), f[1], f[2], f[3]]; });
    return S.tabla(['Solution', 'In radians', 'In degrees', 'Check'], filas);
  }

  /* Resuelve  razón = valor  y devuelve el bloque completo de salida. */
  function bloqueElemental(fn, valorTex, valor, opts) {
    opts = opts || {};
    var Tr = S.solTrig(fn, valor);
    var h = '';
    if (Tr.imposible) {
      h += cadena([
        { rot: 'Equation', tex: TXT[fn] + ' x = ' + valorTex },
        { rot: 'Range of the ratio', tex: '-1 \\leq ' + TXT[fn] + ' x \\leq 1', clase: 'eq-clave' },
        { rot: 'Conclusion', tex: '\\left|' + valorTex + '\\right| > 1 \\;\\Longrightarrow\\; \\text{no solution}', clase: 'eq-mal' }
      ]);
      h += '<p>' + S.badge('no solution', 'no') + ' The sine and cosine of an angle are the coordinates of a point on the ' +
        'circle of radius 1, so they never leave the interval $[-1,1]$. The horizontal line ' +
        'at height ' + K(valorTex) + ' does not meet the curve.</p>';
      h += ejesAuto([
        { f: FUN[fn], col: COL.azul, label: 'y = \\operatorname{' + (fn === 'cos' ? 'cos' : 'sin') + '} x' },
        { f: function () { return valor; }, col: COL.rojo, dash: '7 5', label: 'y = ' + valorTex }
      ], 0, 2 * PI, { paso: 1, cap: 'The line and the curve do not meet: no x-value satisfies the equation.' });
      return h;
    }
    var base = Tr.base[0];
    var pasos = [{ rot: 'Elementary equation', tex: TXT[fn] + ' x = ' + valorTex }];
    if (fn === 'tg') {
      pasos.push({ rot: 'Base angle (arctangent)', tex: '\\alpha = \\operatorname{arctan}\\left(' + valorTex + '\\right) = ' + S.anguloTex(base) + ' = ' + S.gradTex(base) });
      pasos.push({ rot: 'The tangent repeats every half turn', tex: 'x = ' + S.anguloTex(base) + ' + k\\pi, \\quad k \\in \\mathbb{Z}', clase: 'eq-clave' });
    } else if (fn === 'sen') {
      pasos.push({ rot: 'Base angle (arcsine)', tex: '\\alpha = \\operatorname{arcsin}\\left(' + valorTex + '\\right) = ' + S.anguloTex(base) + ' = ' + S.gradTex(base) });
      pasos.push({ rot: 'Symmetry about the vertical axis', tex: '\\sin(\\pi - \\alpha) = \\sin\\alpha \\;\\Longrightarrow\\; x = ' + S.anguloTex(Tr.base[1]) });
      pasos.push({ rot: 'Two families, period $2\\pi$', tex: 'x = ' + Tr.familia[0].tex + ' \\quad\\text{or}\\quad x = ' + Tr.familia[1].tex, clase: 'eq-clave' });
    } else {
      pasos.push({ rot: 'Base angle (arccosine)', tex: '\\alpha = \\arccos\\left(' + valorTex + '\\right) = ' + S.anguloTex(base) + ' = ' + S.gradTex(base) });
      pasos.push({ rot: 'Symmetry about the horizontal axis', tex: '\\cos(2\\pi - \\alpha) = \\cos\\alpha \\;\\Longrightarrow\\; x = ' + S.anguloTex(Tr.base[1]) });
      pasos.push({ rot: 'Two families, period $2\\pi$', tex: 'x = ' + Tr.familia[0].tex + ' \\quad\\text{or}\\quad x = ' + Tr.familia[1].tex, clase: 'eq-clave' });
    }
    pasos.push({
      rot: 'Solutions in the first turn',
      tex: Tr.enRango.map(function (a) { return S.anguloTex(a); }).join(', \\quad ') || '\\varnothing',
      clase: 'eq-bien'
    });
    h += cadena(pasos);
    h += '<p><b>Families (all solutions):</b></p>' + famHTML(Tr);
    h += solsTabla(Tr, fn);
    h += circulo(Tr.enRango.map(function (a, i) {
      return { rad: a, rot: S.gradTex(a).replace('^{\\circ}', '°'), col: i === 0 ? COL.azul : COL.rojo };
    }), {
      proy: opts.proy !== false, tg: fn === 'tg',
      cap: 'The solutions in the first turn, marked on the circle. Each one brings infinitely many more, ' +
        'by adding full turns.'
    });
    if (fn !== 'tg') {
      h += ejesAuto([
        { f: FUN[fn], col: COL.azul, label: 'y = ' + TXT[fn] + ' x' },
        { f: function () { return valor; }, col: COL.rojo, dash: '7 5', label: 'y = ' + valorTex }
      ], 0, 2 * PI, {
        paso: 1,
        puntos: Tr.enRango.map(function (a) { return { x: a, y: valor, col: COL.verde }; }),
        cap: 'Solving the equation means intersecting the curve with the horizontal line at height ' + S.nc(valor, 3) + '.'
      });
    }
    return h;
  }

  /* Resuelve una cuadrática en t = razón trigonométrica. */
  /* suma de términos [coeficiente, factor]: sin «1x», sin «+ -» y sin términos nulos */
  function sumaTex(ts) {
    var s = '';
    ts.forEach(function (t) {
      var c = t[0], f = t[1] || '';
      if (c.n === 0n) return;
      var neg = c.n < 0n, ab = neg ? c.opuesto() : c;
      var cuerpo = f && ab.n === 1n && ab.d === 1n ? '' : ab.tex(true);
      s += (s ? (neg ? ' - ' : ' + ') : (neg ? '-' : '')) + cuerpo + f;
    });
    return s || '0';
  }

  function bloqueCuadEnT(a, b, c, fn, cabecera) {
    var Q = S.solCuadratica(a, b, c);
    var vt = fn === 'sen' ? 'sin x' : (fn === 'cos' ? '\\cos x' : '\\operatorname{tan} x');
    var h = cadena(cabecera.concat([
      { rot: 'Change of variable', tex: 't = ' + TXT[fn] + ' x \\;\\Longrightarrow\\; ' + S.pTex(S.pDe([c, b, a]), 't') + ' = 0' },
      {
        rot: 'Discriminant', tex: '\\Delta = ' + (Q.b < 0 ? '(' + Q.b + ')' : Q.b) + '^2 - 4\\cdot' + (Q.a < 0 ? '(' + Q.a + ')' : Q.a) + '\\cdot' + (Q.c < 0 ? '(' + Q.c + ')' : Q.c) + ' = ' + Q.disc,
        clase: Q.disc < 0 ? 'eq-mal' : 'eq-clave'
      }
    ]));
    if (Q.tipo === 'none') {
      return h + '<p>' + S.badge('no solution', 'no') + ' The auxiliary quadratic has no real roots, ' +
        'so there is no possible value of ' + K(vt) + ' and the trigonometric equation has no solution.</p>';
    }
    if (Q.tipo === 'lineal') {
      if (Q.sol.tipo !== 'unica') {
        return h + '<p>' + S.badge('degenerate case', 'avi') + ' With ' + K('a = 0') + ' and ' + K('b = 0') +
          ' we do not get an equation in ' + K('t') + ': check the coefficients.</p>';
      }
      Q.raices = [new S.Irr(Number(Q.sol.x.n), 0, 1, Number(Q.sol.x.d))];
    }
    var filas = [], validas = [];
    Q.raices.forEach(function (r, i) {
      var v = r.val();
      var fuera = fn !== 'tg' && Math.abs(v) > 1 + 1e-12;
      filas.push([
        K('t_{' + (i + 1) + '} = ' + r.tex()),
        K(S.kf(v, 4)),
        fuera ? S.badge('is discarded', 'no') : S.badge('valid', 'si'),
        fuera ? 'It is outside the interval $[-1,1]$: no angle has that ratio.'
          : 'It gives an elementary equation ' + K(TXT[fn] + ' x = ' + r.tex()) + '.'
      ]);
      if (!fuera) validas.push(r);
    });
    h += S.tabla(['auxiliary root', 'Approximate value', 'Filter $-1 \\leq t \\leq 1$', 'Consequence'], filas);
    if (!validas.length) {
      return h + '<p>' + S.badge('no solution', 'no') + ' Both auxiliary roots lie outside the range ' +
        'of the trigonometric ratio: the equation has no solution.</p>';
    }
    var todas = [];
    validas.forEach(function (r, i) {
      var Tr = S.solTrig(fn, r.val());
      h += '<h5 class="eq-expr-lab">Elementary equation ' + (i + 1) + ': ' + K(TXT[fn] + ' x = ' + r.tex()) + '</h5>';
      h += famHTML(Tr);
      h += solsTabla(Tr, fn);
      Tr.enRango.forEach(function (a) { todas.push(a); });
    });
    todas = todas.filter(function (v, i, A) {
      return A.findIndex(function (w) { return Math.abs(w - v) < 1e-9; }) === i;
    }).sort(function (u, v) { return u - v; });
    h += S.expr('All the solutions in the first turn',
      todas.map(function (a) { return S.anguloTex(a); }).join(', \\quad ') || '\\varnothing');
    h += circulo(todas.map(function (a, i) {
      return { rad: a, rot: S.gradTex(a).replace('^{\\circ}', '°'), col: [COL.azul, COL.rojo, COL.verde, COL.morado][i % 4] };
    }), { proy: false, cap: 'The ' + todas.length + ' solutions in the interval $[0,2\\pi)$ on the circle.' });
    return h;
  }

  /* ==================================================================
     1 · circunferencia goniométrica interactiva
     ================================================================== */
  R.circunGonio = function (node) {
    S.shell(node, 'Unit circle and the ratios of the angle',
      'Move the angle slider (in degrees) and watch the point travel around the circle of radius 1. ' +
      'The x-coordinate of the point is the <code>cosine</code>, the y-coordinate is the <code>sine</code>, and the tangent is read ' +
      'on the vertical line <code>x = 1</code>. The example buttons jump straight to special angles ' +
      'such as <code>30</code>, <code>135</code> or <code>240</code>.',
      [
        { id: 'g', label: 'Angle in degrees', type: 'range', min: 0, max: 360, step: 1, value: 30 },
        { id: 'proy', label: 'Show the projections', type: 'check', value: true },
        { id: 'tg', label: 'Show the tangent', type: 'check', value: true },
        {
          type: 'presets', list: [
            { label: '30°', apply: function (c) { c.g.value = 30; } },
            { label: '45°', apply: function (c) { c.g.value = 45; } },
            { label: '90°', apply: function (c) { c.g.value = 90; } },
            { label: '135°', apply: function (c) { c.g.value = 135; } },
            { label: '180°', apply: function (c) { c.g.value = 180; } },
            { label: '240°', apply: function (c) { c.g.value = 240; } },
            { label: '315°', apply: function (c) { c.g.value = 315; } }
          ]
        }
      ],
      function (v) {
        var g = S.real(v.g, 0, 360, 'The angle');
        var rad = g * PI / 180;
        var ex = razonesTex(g);
        var sn = Math.sin(rad), cs = Math.cos(rad), tg = Math.cos(rad) === 0 ? null : Math.tan(rad);
        if (Math.abs(Math.cos(rad)) < 1e-12) tg = null;
        var h = '';
        h += S.kvs([
          'Angle: ' + K(S.etq(g, 0).replace('−', '-') + '^{\\circ}'),
          'In radians: ' + K(ex ? S.anguloTex(rad) : S.kf(rad, 4) + '\\ \\text{rad}'),
          'Position: ' + cuadranteTxt(g),
          'Point: ' + K('P\\left(' + S.kf(cs, 3) + ',\\; ' + S.kf(sn, 3) + '\\right)')
        ]);
        h += S.tabla(['Ratio', 'Exact value', 'Approximate value', 'Sign'], [
          [K(TXT.sen + ' ' + (ex ? S.anguloTex(rad) : 'x')), K(ex ? ex.sen : S.kf(sn, 4)), K(S.kf(sn, 4)),
            sn > 1e-12 ? S.badge('positive', 'si') : (sn < -1e-12 ? S.badge('negative', 'no') : S.badge('zero', 'info'))],
          [K(TXT.cos + ' ' + (ex ? S.anguloTex(rad) : 'x')), K(ex ? ex.cos : S.kf(cs, 4)), K(S.kf(cs, 4)),
            cs > 1e-12 ? S.badge('positive', 'si') : (cs < -1e-12 ? S.badge('negative', 'no') : S.badge('zero', 'info'))],
          [K(TXT.tg + ' ' + (ex ? S.anguloTex(rad) : 'x')),
            tg === null ? 'does not exist' : K(ex && ex.tg ? ex.tg : S.kf(tg, 4)),
            tg === null ? 'does not exist' : K(S.kf(tg, 4)),
            tg === null ? S.badge('not defined', 'avi')
              : (tg > 0 ? S.badge('positive', 'si') : (tg < 0 ? S.badge('negative', 'no') : S.badge('zero', 'info')))]
        ]);
        if (tg === null) {
          h += aviso('At ' + K('90^{\\circ}') + ' and ' + K('270^{\\circ}') + ' the cosine is $0$, and the tangent, ' +
            'which is the quotient $\\dfrac{\\sin x}{\\cos x}$, is not defined. The line containing the radius ' +
            'is parallel to the tangent line and does not meet it.');
        }
        h += S.expr('Fundamental identity, checked with these values',
          '\\sin^2 x + \\cos^2 x = ' + S.kf(sn * sn, 4) + ' + ' + S.kf(cs * cs, 4) + ' = ' + S.kf(sn * sn + cs * cs, 4));
        h += circulo([{ rad: rad, rot: S.etq(g, 0) + '°', col: COL.azul }], {
          proy: v.proy, tg: v.tg,
          cap: 'The radius of the circle is 1. That is why sine and cosine are directly the coordinates of the point, ' +
            'and why neither of them can go above 1 or below −1.'
        });
        h += S.leyenda([[COL.naranja, 'cosine: projection onto the horizontal axis'],
          [COL.verde, 'sine: projection onto the vertical axis'],
          [COL.morado, 'tangent: measured on the line x = 1']]);
        return h;
      });
  };

  /* ==================================================================
     2 · resolutor de sen x = k, cos x = k, tg x = k
     ================================================================== */
  R.trigElemental = function (node) {
    S.shell(node, 'Elementary equations: sin x = k, cos x = k, tan x = k',
      'Choose the ratio and write the value of <code>k</code>. It accepts integers, decimals (<code>0.5</code>), ' +
      'fractions (<code>1/2</code>), roots (<code>sqrt3/2</code>, <code>sqrt(2)/2</code>) and impossible values ' +
      'such as <code>2</code> so you can see what happens when <code>|k| &gt; 1</code>.',
      [
        {
          id: 'fn', label: 'Trigonometric ratio', type: 'select', value: 'sen',
          options: [{ value: 'sen', label: 'sine' }, { value: 'cos', label: 'cosine' }, { value: 'tg', label: 'tangent' }]
        },
        { id: 'k', label: 'Value of k', type: 'text', value: '1/2', ancho: '10rem' },
        {
          type: 'presets', list: [
            { label: 'sin x = 1/2', apply: function (c) { c.fn.value = 'sen'; c.k.value = '1/2'; } },
            { label: 'cos x = √3/2', apply: function (c) { c.fn.value = 'cos'; c.k.value = 'sqrt3/2'; } },
            { label: 'sin x = −1', apply: function (c) { c.fn.value = 'sen'; c.k.value = '-1'; } },
            { label: 'cos x = 0', apply: function (c) { c.fn.value = 'cos'; c.k.value = '0'; } },
            { label: 'tan x = 1', apply: function (c) { c.fn.value = 'tg'; c.k.value = '1'; } },
            { label: 'tan x = −√3', apply: function (c) { c.fn.value = 'tg'; c.k.value = '-sqrt3'; } },
            { label: 'sin x = 2 (impossible)', apply: function (c) { c.fn.value = 'sen'; c.k.value = '2'; } },
            { label: 'cos x = 0.4', apply: function (c) { c.fn.value = 'cos'; c.k.value = '0.4'; } }
          ]
        }
      ],
      function (v) {
        var fn = v.fn === 'cos' ? 'cos' : (v.fn === 'tg' ? 'tg' : 'sen');
        var kk = S.valorSimbolico(v.k);
        return bloqueElemental(fn, kk.tex, kk.v, {});
      });
  };

  /* ==================================================================
     3 · ecuación trigonométrica reducible a una cuadrática
     ================================================================== */
  R.trigCuadratica = function (node) {
    S.shell(node, 'Trigonometric equation reducible to a quadratic',
      'Solves <code>a·r² + b·r + c = 0</code>, where <code>r</code> is the chosen ratio. Write the coefficients ' +
      'as integers or fractions: <code>2</code>, <code>-1</code>, <code>3/2</code>. Try also the cases where ' +
      'a root falls outside the interval <code>[-1,1]</code> and must be discarded.',
      [
        {
          id: 'fn', label: 'Ratio', type: 'select', value: 'sen',
          options: [{ value: 'sen', label: 'sine' }, { value: 'cos', label: 'cosine' }]
        },
        { id: 'a', label: 'Coefficient a', type: 'text', value: '2', ancho: '8rem' },
        { id: 'b', label: 'Coefficient b', type: 'text', value: '-1', ancho: '8rem' },
        { id: 'c', label: 'Coefficient c', type: 'text', value: '-1', ancho: '8rem' },
        {
          type: 'presets', list: [
            { label: '2sin²x − sin x − 1 = 0', apply: function (c) { c.fn.value = 'sen'; c.a.value = '2'; c.b.value = '-1'; c.c.value = '-1'; } },
            { label: '2cos²x − 3cos x + 1 = 0', apply: function (c) { c.fn.value = 'cos'; c.a.value = '2'; c.b.value = '-3'; c.c.value = '1'; } },
            { label: 'sin²x − 1 = 0', apply: function (c) { c.fn.value = 'sen'; c.a.value = '1'; c.b.value = '0'; c.c.value = '-1'; } },
            { label: 'cos²x + cos x = 0', apply: function (c) { c.fn.value = 'cos'; c.a.value = '1'; c.b.value = '1'; c.c.value = '0'; } },
            { label: 'sin²x − 4 = 0 (roots outside)', apply: function (c) { c.fn.value = 'sen'; c.a.value = '1'; c.b.value = '0'; c.c.value = '-4'; } },
            { label: '2cos²x + 3cos x + 4 = 0 (Δ < 0)', apply: function (c) { c.fn.value = 'cos'; c.a.value = '2'; c.b.value = '3'; c.c.value = '4'; } },
            { label: '4sin²x − 3 = 0', apply: function (c) { c.fn.value = 'sen'; c.a.value = '4'; c.b.value = '0'; c.c.value = '-3'; } }
          ]
        }
      ],
      function (v) {
        var fn = v.fn === 'cos' ? 'cos' : 'sen';
        var a = S.fraccionTxt(v.a, 'The coefficient a');
        var b = S.fraccionTxt(v.b, 'The coefficient b');
        var c = S.fraccionTxt(v.c, 'The coefficient c');
        if (a.n === 0n && b.n === 0n) throw Error('With a = 0 and b = 0 there is no equation: give some coefficient a nonzero value.');
        var pot = TXT[fn] + '^{2} x';
        var izq = S.pTex(S.pDe([c, b, a]), 't')
          .replace(/t\^\{2\}/g, pot).replace(/([^a-zA-Z])t/g, '$1' + TXT[fn] + ' x').replace(/^t/, TXT[fn] + ' x');
        return bloqueCuadEnT(a, b, c, fn, [{ rot: 'Starting equation', tex: izq + ' = 0' }]);
      });
  };

  /* ==================================================================
     4 · ecuaciones que se reducen con identidades
     ================================================================== */
  R.trigIdentidad = function (node) {
    S.shell(node, 'Reducing with identities: sin² + cos² = 1 and the double angle',
      'Each type mixes two different ratios, which must be unified with an identity before solving. ' +
      'Write the coefficients as integers or fractions (<code>2</code>, <code>-3</code>, <code>1/2</code>) ' +
      'and use the examples to see the typical exam cases.',
      [
        {
          id: 'tipo', label: 'Type of equation', type: 'select', value: 'sen2',
          options: [
            { value: 'sen2', label: 'a·sin²x + b·cos x + c = 0' },
            { value: 'cos2', label: 'a·cos²x + b·sin x + c = 0' },
            { value: 'dobleCos', label: 'a·cos 2x + b·cos x + c = 0' },
            { value: 'dobleSen', label: 'a·sin 2x + b·sin x = 0' }
          ]
        },
        { id: 'a', label: 'Coefficient a', type: 'text', value: '2', ancho: '8rem' },
        { id: 'b', label: 'Coefficient b', type: 'text', value: '1', ancho: '8rem' },
        { id: 'c', label: 'Coefficient c', type: 'text', value: '-1', ancho: '8rem' },
        {
          type: 'presets', list: [
            { label: '2sin²x + cos x − 1 = 0', apply: function (c) { c.tipo.value = 'sen2'; c.a.value = '2'; c.b.value = '1'; c.c.value = '-1'; } },
            { label: 'sin²x − cos x − 1 = 0', apply: function (c) { c.tipo.value = 'sen2'; c.a.value = '1'; c.b.value = '-1'; c.c.value = '-1'; } },
            { label: '2cos²x + sin x − 2 = 0', apply: function (c) { c.tipo.value = 'cos2'; c.a.value = '2'; c.b.value = '1'; c.c.value = '-2'; } },
            { label: 'cos 2x + cos x = 0', apply: function (c) { c.tipo.value = 'dobleCos'; c.a.value = '1'; c.b.value = '1'; c.c.value = '0'; } },
            { label: 'cos 2x + 3cos x + 2 = 0', apply: function (c) { c.tipo.value = 'dobleCos'; c.a.value = '1'; c.b.value = '3'; c.c.value = '2'; } },
            { label: 'sin 2x − sin x = 0', apply: function (c) { c.tipo.value = 'dobleSen'; c.a.value = '1'; c.b.value = '-1'; c.c.value = '0'; } },
            { label: 'sin 2x = 0', apply: function (c) { c.tipo.value = 'dobleSen'; c.a.value = '1'; c.b.value = '0'; c.c.value = '0'; } }
          ]
        }
      ],
      function (v) {
        var a = S.fraccionTxt(v.a, 'The coefficient a');
        var b = S.fraccionTxt(v.b, 'The coefficient b');
        var c = S.fraccionTxt(v.c, 'The coefficient c');
        var uno = fr(1), h = '';
        if (v.tipo === 'sen2' || v.tipo === 'cos2') {
          var esSen = v.tipo === 'sen2';
          var cuadrada = esSen ? 'sen' : 'cos';       /* la que está al cuadrado */
          var lineal = esSen ? 'cos' : 'sen';         /* la que aparece en grado 1 */
          if (a.n === 0n) throw Error('With a = 0 there is no squared term: the equation is already elementary, use the previous applet.');
          /* a(1 - u²) + b·u + c = 0  ->  -a u² + b u + (a+c) = 0 */
          var A2 = a.opuesto(), B2 = b, C2 = a.mas(c);
          var cab = [
            { rot: 'Starting equation', tex: sumaTex([[a, TXT[cuadrada] + '^{2} x'], [b, TXT[lineal] + ' x'], [c]]) + ' = 0' },
            { rot: 'Fundamental identity', tex: '\\sin^{2} x + \\cos^{2} x = 1 \\;\\Longrightarrow\\; ' + TXT[cuadrada] + '^{2} x = 1 - ' + TXT[lineal] + '^{2} x', clase: 'eq-clave' },
            { rot: 'Substituting, everything is in terms of ' + (lineal === 'sen' ? 'sine' : 'cosine'), tex: sumaTex([[A2, TXT[lineal] + '^{2} x'], [B2, TXT[lineal] + ' x'], [C2]]) + ' = 0' }
          ];
          h += bloqueCuadEnT(A2, B2, C2, lineal, cab);
          h += aviso('Notice the order: <b>first</b> the ratios are unified with the identity and <b>then</b> ' +
            'comes the substitution. If you try to solve with two different ratios at once, there is no ' +
            'quadratic to solve.');
          return h;
        }
        if (v.tipo === 'dobleCos') {
          if (a.n === 0n) throw Error('With a = 0 the double angle disappears: choose another coefficient or another type.');
          /* a(2cos²x - 1) + b cos x + c = 0  ->  2a cos² + b cos + (c - a) = 0 */
          var A3 = a.por(fr(2)), B3 = b, C3 = c.menos(a);
          var cab3 = [
            { rot: 'Starting equation', tex: sumaTex([[a, '\\cos 2x'], [b, '\\cos x'], [c]]) + ' = 0' },
            { rot: 'Double-angle formula', tex: '\\cos 2x = \\cos^{2} x - \\sin^{2} x = 2\\cos^{2} x - 1', clase: 'eq-clave' },
            { rot: 'Substituting, everything is in terms of cosine', tex: sumaTex([[A3, '\\cos^{2} x'], [B3, '\\cos x'], [C3]]) + ' = 0' }
          ];
          h += bloqueCuadEnT(A3, B3, C3, 'cos', cab3);
          h += aviso('The formula $\\cos 2x = 2\\cos^{2}x - 1$ is the version of the double-angle identity that leaves ' +
            'everything in cosines; the version $\\cos 2x = 1 - 2\\sin^{2}x$ leaves everything in sines. We choose the one that ' +
            'matches the other ratio in the equation.');
          return h;
        }
        /* dobleSen:  a·sen 2x + b·sen x = 0  ->  sen x (2a cos x + b) = 0 */
        if (a.n === 0n) throw Error('With a = 0 there is no double angle to transform.');
        h += cadena([
          { rot: 'Starting equation', tex: sumaTex([[a, '\\sin 2x'], [b, '\\sin x']]) + ' = 0' },
          { rot: 'Double angle of the sine', tex: '\\sin 2x = 2\\sin x \\cos x', clase: 'eq-clave' },
          { rot: 'Substituting', tex: sumaTex([[a.por(fr(2)), '\\sin x \\cos x'], [b, '\\sin x']]) + ' = 0' },
          { rot: 'Common factor (never divide by sin x)', tex: '\\sin x \\left(' + sumaTex([[a.por(fr(2)), '\\cos x'], [b]]) + '\\right) = 0', clase: 'eq-clave' }
        ]);
        h += aviso('<b>Here is the classic mistake:</b> dividing both sides by $\\sin x$. ' +
          'Doing so loses all the solutions with $\\sin x = 0$, because you can only divide ' +
          'by a nonzero quantity. We take out the common factor and set each factor equal to zero separately.');
        var todas = [];
        h += '<h5 class="eq-expr-lab">First factor: ' + K('\\sin x = 0') + '</h5>';
        var T1 = S.solTrig('sen', 0);
        h += famHTML(T1) + solsTabla(T1, 'sen');
        T1.enRango.forEach(function (x) { todas.push(x); });
        var kc = b.opuesto().entre(a.por(fr(2)));
        h += '<h5 class="eq-expr-lab">Second factor: ' + K('\\cos x = ' + kc.tex(true)) + '</h5>';
        if (Math.abs(kc.val()) > 1) {
          h += '<p>' + S.badge('no solution', 'no') + ' The Value ' + K(kc.tex(true)) + ' is outside $[-1,1]$: ' +
            'this factor contributes no solution.</p>';
        } else {
          var T2 = S.solTrig('cos', kc.val());
          h += famHTML(T2) + solsTabla(T2, 'cos');
          T2.enRango.forEach(function (x) { todas.push(x); });
        }
        todas = todas.filter(function (x, i, A) {
          return A.findIndex(function (y) { return Math.abs(x - y) < 1e-9; }) === i;
        }).sort(function (u, v2) { return u - v2; });
        h += S.expr('All the solutions in the first turn',
          todas.map(function (x) { return S.anguloTex(x); }).join(', \\quad ') || '\\varnothing');
        h += circulo(todas.map(function (x, i) {
          return { rad: x, rot: S.gradTex(x).replace('^{\\circ}', '°'), col: [COL.azul, COL.rojo, COL.verde, COL.morado, COL.naranja][i % 5] };
        }), { proy: false, cap: 'Putting together the solutions of both factors.' });
        return h;
      });
  };

  /* ==================================================================
     5 · laboratorio de propiedades de las desigualdades
     ================================================================== */
  R.desigLab = function (node) {
    var OPS = {
      mas: { et: 'add c to both sides', f: function (x, c) { return x + c; }, giro: false, regla: 'a < b \\;\\Longrightarrow\\; a + c < b + c' },
      menos: { et: 'subtract c from both sides', f: function (x, c) { return x - c; }, giro: false, regla: 'a < b \\;\\Longrightarrow\\; a - c < b - c' },
      por: { et: 'multiply both sides by c', f: function (x, c) { return x * c; }, giro: null, regla: 'a < b,\\; c > 0 \\;\\Longrightarrow\\; ac < bc \\\\ a < b,\\; c < 0 \\;\\Longrightarrow\\; ac > bc' },
      entre: { et: 'divide both sides by c', f: function (x, c) { return x / c; }, giro: null, regla: 'a < b,\\; c > 0 \\;\\Longrightarrow\\; \\dfrac{a}{c} < \\dfrac{b}{c} \\\\[4pt] a < b,\\; c < 0 \\;\\Longrightarrow\\; \\dfrac{a}{c} > \\dfrac{b}{c}' },
      opuesto: { et: 'change sign (multiply by −1)', f: function (x) { return -x; }, giro: true, regla: 'a < b \\;\\Longrightarrow\\; -a > -b' },
      inverso: { et: 'take the reciprocal of each side', f: function (x) { return 1 / x; }, giro: null, regla: '0 < a < b \\;\\Longrightarrow\\; \\dfrac{1}{a} > \\dfrac{1}{b}' },
      cuadrado: { et: 'square each side', f: function (x) { return x * x; }, giro: null, regla: '0 \\leq a < b \\;\\Longrightarrow\\; a^{2} < b^{2}' }
    };
    S.shell(node, 'Inequality properties lab',
      'Choose two numbers with <code>a &lt; b</code>, apply an operation to both sides and see whether the ' +
      'inequality stays true or whether its direction has flipped. Numbers can have decimals: ' +
      '<code>-2.5</code>, <code>3</code>, <code>0.5</code>.',
      [
        { id: 'a', label: 'First number a', type: 'text', value: '-3', ancho: '8rem' },
        { id: 'b', label: 'Second number b', type: 'text', value: '5', ancho: '8rem' },
        {
          id: 'op', label: 'Operation', type: 'select', value: 'por',
          options: Object.keys(OPS).map(function (k) { return { value: k, label: OPS[k].et }; })
        },
        { id: 'c', label: 'Value of c', type: 'text', value: '-2', ancho: '8rem' },
        {
          type: 'presets', list: [
            { label: 'multiply by −2', apply: function (c) { c.a.value = '-3'; c.b.value = '5'; c.op.value = 'por'; c.c.value = '-2'; } },
            { label: 'multiply by 3', apply: function (c) { c.a.value = '-3'; c.b.value = '5'; c.op.value = 'por'; c.c.value = '3'; } },
            { label: 'divide by −4', apply: function (c) { c.a.value = '-8'; c.b.value = '12'; c.op.value = 'entre'; c.c.value = '-4'; } },
            { label: 'add −7', apply: function (c) { c.a.value = '2'; c.b.value = '6'; c.op.value = 'mas'; c.c.value = '-7'; } },
            { label: 'change sign', apply: function (c) { c.a.value = '1'; c.b.value = '4'; c.op.value = 'opuesto'; c.c.value = '1'; } },
            { label: 'square with negatives', apply: function (c) { c.a.value = '-5'; c.b.value = '2'; c.op.value = 'cuadrado'; c.c.value = '1'; } },
            { label: 'reciprocals of positives', apply: function (c) { c.a.value = '2'; c.b.value = '5'; c.op.value = 'inverso'; c.c.value = '1'; } },
            { label: 'multiply by 0', apply: function (c) { c.a.value = '-3'; c.b.value = '5'; c.op.value = 'por'; c.c.value = '0'; } }
          ]
        }
      ],
      function (v) {
        var a = S.real(v.a, undefined, undefined, 'The number a');
        var b = S.real(v.b, undefined, undefined, 'The number b');
        var c = S.real(v.c, undefined, undefined, 'The value of c');
        var op = OPS[v.op] ? v.op : 'por';
        if (a === b) throw Error('Choose two different numbers: with a = b there is no inequality to study.');
        var lo = Math.min(a, b), hi = Math.max(a, b);
        if (op === 'entre' && c === 0) throw Error('You cannot divide by 0. Choose another value of c.');
        if (op === 'inverso' && (lo === 0 || hi === 0)) throw Error('0 has no reciprocal. Choose nonzero numbers.');
        var A = OPS[op].f(lo, c), B = OPS[op].f(hi, c);
        var h = '';
        h += cadena([
          { rot: 'Starting inequality', tex: S.kf(lo, 3) + ' < ' + S.kf(hi, 3) + ' \\quad\\text{(true)}' },
          { rot: 'Operation applied to both sides', tex: '\\text{' + {mas: 'add', menos: 'subtract', por: 'multiply by', entre: 'divide by', opuesto: 'change sign', inverso: 'take the reciprocal', cuadrado: 'square'}[op] + '}' +
              (op === 'opuesto' ? '\\;(\\cdot(-1))' : '') + (['mas', 'menos', 'por', 'entre'].indexOf(op) >= 0 ? '\\; ' + (c < 0 ? '(' + S.kf(c, 3) + ')' : S.kf(c, 3)) : ''), clase: 'eq-clave' },
          {
            rot: 'Result', tex: S.kf(A, 4) + (A < B ? ' < ' : (A > B ? ' > ' : ' = ')) + S.kf(B, 4),
            clase: A < B ? 'eq-bien' : (A > B ? 'eq-mal' : 'eq-clave')
          }
        ]);
        var estado;
        if (A === B) estado = S.badge('the inequality has been destroyed', 'avi') +
          ' Both sides have become equal: multiplying by $0$ turns any inequality into an equality, ' +
          'and that is why you can <b>never</b> multiply an inequality by an expression that could be zero.';
        else if (A < B) estado = S.badge('same direction', 'si') + ' The order is preserved: the operation is increasing in this case.';
        else estado = S.badge('the direction has flipped', 'no') + ' The order is reversed: the operation is decreasing in this case.';
        h += cajas([
          { clase: A < B ? 'eq-ok' : (A > B ? 'eq-ko' : ''), html: '<b>Reading the experiment</b><br>' + estado },
          { html: '<b>General rule</b><br>' + KD('\\begin{gathered}' + OPS[op].regla + '\\end{gathered}') }
        ]);
        if (op === 'cuadrado' && lo < 0) {
          h += aviso('Squaring only preserves the order when both numbers are positive. With negatives ' +
            'involved there is no fixed rule: that is why an inequality <b>cannot</b> be squared without checking signs.');
        }
        if (op === 'inverso' && lo * hi < 0) {
          h += aviso('When $a$ and $b$ have different signs, taking reciprocals neither reverses nor preserves the order ' +
            'predictably: there is a jump at $0$. It is the same reason why in rational inequalities ' +
            'you cannot cross-multiply.');
        }
        h += rectaMulti([
          { C: Conj.puntos([lo, hi]), rot: 'antes', col: COL.gris },
          { C: Conj.puntos([A, B]), rot: 'after', col: A < B ? COL.verde : COL.rojo }
        ], {
          marcas: [0], titulo: 'Position of the two numbers before and after the operation',
          cap: 'If the point that was on the left moves to the right, the direction of the inequality has flipped.'
        });
        h += S.expr('Justification of the negative-sign rule',
          '\\begin{gathered} a < b \\iff b - a > 0 \\\\ \\overset{c<0}{\\iff} c\\,(b-a) < 0 \\\\ \\iff cb - ca < 0 \\iff ca > cb \\end{gathered}');
        return h;
      });
  };

  /* ==================================================================
     6 · resolutor de inecuaciones de primer grado
     ================================================================== */
  R.inecPrimerGrado = function (node) {
    S.shell(node, 'First-degree inequality step by step',
      'Write the whole inequality in a single box, with <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code> ' +
      'or <code>&lt;=</code>. Parentheses and denominators are allowed: <code>3x-5&gt;x+7</code>, ' +
      '<code>2(x-1)&lt;=5x+4</code>, <code>x/2-1&gt;=x/3</code>.',
      [
        { id: 'ine', label: 'Inequality', type: 'text', value: '3x-5>x+7', ancho: '22rem' },
        { id: 'graf', label: 'Show the graphical interpretation', type: 'check', value: true },
        {
          type: 'presets', list: [
            { label: '3x−5 > x+7', apply: function (c) { c.ine.value = '3x-5>x+7'; } },
            { label: '2(x−1) ≤ 5x+4', apply: function (c) { c.ine.value = '2(x-1)<=5x+4'; } },
            { label: '−2x+6 > 0 (flip)', apply: function (c) { c.ine.value = '-2x+6>0'; } },
            { label: 'x/2−1 ≥ x/3', apply: function (c) { c.ine.value = 'x/2-1>=x/3'; } },
            { label: '2x+1 > 2x (always)', apply: function (c) { c.ine.value = '2x+1>2x'; } },
            { label: '2x+1 < 2x (never)', apply: function (c) { c.ine.value = '2x+1<2x'; } },
            { label: '5(x−2) ≤ 5x−10', apply: function (c) { c.ine.value = '5(x-2)<=5x-10'; } }
          ]
        }
      ],
      function (v) {
        var L = leeInec(v.ine);
        var E = inecDe(L.izq, L.der, L.rel);
        var I = E.I, h = '';
        var pasos = [
          { rot: 'Starting inequality', tex: S.pTex(L.izq) + ' ' + relTex(L.rel) + ' ' + S.pTex(L.der) },
          { rot: 'Everything to one side (transposition)', tex: S.pTex(E.D) + ' ' + relTex(L.rel) + ' 0' }
        ];
        if (E.grado <= 0) {
          pasos.push({
            rot: 'The unknown has disappeared', tex: S.pTex(E.D) + ' ' + relTex(L.rel) + ' 0',
            clase: 'eq-clave'
          });
          pasos.push({
            rot: 'Solution set', tex: I.conj.esTodo() ? 'x \\in \\mathbb{R}' : '\\varnothing',
            clase: I.conj.esTodo() ? 'eq-bien' : 'eq-mal'
          });
          h += cadena(pasos);
          h += '<p>' + (I.conj.esTodo()
            ? S.badge('it is always true', 'si') + ' The remaining numerical inequality is true and does not depend on $x$: ' +
              'every real number is a solution. The solution set is the whole line.'
            : S.badge('it is never true', 'no') + ' The remaining numerical inequality is false, and it does not depend on $x$ either: ' +
              'no value satisfies it. The solution set is empty.') + '</p>';
          h += rectaMulti([{ C: I.conj, rot: 'solution', col: I.conj.esTodo() ? COL.verde : COL.rojo }],
            { marcas: [-3, 3], cap: 'Degenerate case: the inequality does not split the line into two parts.' });
          return h;
        }
        var a = E.a, b = E.b;
        pasos.push({ rot: 'Coefficient of the unknown', tex: 'a = ' + a.tex(true) + ', \\quad b = ' + b.tex(true) });
        if (I.giro) {
          pasos.push({
            rot: 'Dividing by a negative number reverses the direction',
            tex: 'x ' + relTex(I.relFinal) + ' \\dfrac{' + b.opuesto().tex(true) + '}{' + a.tex(true) + '} = ' + I.x.tex(true),
            clase: 'eq-clave'
          });
        } else {
          pasos.push({
            rot: 'We divide by a positive number: the direction is kept',
            tex: 'x ' + relTex(I.relFinal) + ' ' + I.x.tex(true)
          });
        }
        pasos.push({ rot: 'Solution set', tex: I.conj.tex(), clase: 'eq-bien' });
        h += cadena(pasos);
        h += S.kvs([
          'With inequalities: ' + K(I.conj.desig('x')),
          'With intervals: ' + K(I.conj.tex()),
          'Boundary: ' + K('x = ' + I.x.tex(true)),
          I.giro ? S.badge('the direction flips', 'no') : S.badge('the direction is kept', 'si'),
          RELS[L.rel].cerrada ? 'Endpoint ' + S.badge('included', 'si') : 'Endpoint ' + S.badge('excluded', 'no')
        ]);
        var xv = I.frontera;
        var muestra = [xv - 2, xv - 0.5, xv, xv + 0.5, xv + 2];
        h += S.tabla(['Test value', 'Left-hand side', 'Right-hand side', 'Does it hold?'],
          muestra.map(function (x) {
            var li = S.pEvalNum(L.izq, x), ld = S.pEvalNum(L.der, x);
            var ok = RELS[L.rel].ok(li - ld) || (RELS[L.rel].cerrada && Math.abs(li - ld) < 1e-12);
            return [K('x = ' + S.kf(x, 3)), K(S.kf(li, 3)), K(S.kf(ld, 3)), ok ? S.badge('yes', 'si') : S.badge('no', 'no')];
          }));
        h += rectaMulti([{ C: I.conj, rot: 'solution', col: COL.azul }], {
          marcas: [0], cap: 'Filled circle: the endpoint belongs to the set. Hollow circle: it does not.'
        });
        if (v.graf) {
          var af = a.val(), bf = b.val();
          h += ejesAuto([
            { f: function (x) { return af * x + bf; }, col: COL.azul, label: 'y = ' + S.pTex(E.D) },
            { f: function () { return 0; }, col: COL.gris, dash: '6 5' }
          ], Math.floor(xv - 5), Math.ceil(xv + 5), {
            puntos: [{ x: xv, y: 0, col: COL.rojo, tex: 'x = ' + I.x.tex(true) }],
            cap: 'Solving the inequality means asking where the line is above (or below) the horizontal axis. ' +
              'The point where it crosses the axis separates the two regions.'
          });
        }
        return h;
      });
  };

  /* ==================================================================
     7 · dobles desigualdades
     ================================================================== */
  R.dobleDesigualdad = function (node) {
    S.shell(node, 'Chained double inequalities',
      'Write both ends and the first-degree central expression. Examples of the expression: ' +
      '<code>2x-1</code>, <code>3-x</code>, <code>x/2+1</code>. The ends accept integers, decimals ' +
      'and fractions: <code>-3</code>, <code>0.5</code>, <code>7/2</code>.',
      [
        { id: 'lo', label: 'Left end', type: 'text', value: '-3', ancho: '7rem' },
        {
          id: 'r1', label: 'First relation', type: 'select', value: '<',
          options: [{ value: '<', label: 'less than' }, { value: '<=', label: 'less than or equal to' }]
        },
        { id: 'ex', label: 'Central expression', type: 'text', value: '2x-1', ancho: '10rem' },
        {
          id: 'r2', label: 'Second relation', type: 'select', value: '<=',
          options: [{ value: '<', label: 'less than' }, { value: '<=', label: 'less than or equal to' }]
        },
        { id: 'hi', label: 'Right end', type: 'text', value: '5', ancho: '7rem' },
        {
          type: 'presets', list: [
            { label: '−3 < 2x−1 ≤ 5', apply: function (c) { c.lo.value = '-3'; c.r1.value = '<'; c.ex.value = '2x-1'; c.r2.value = '<='; c.hi.value = '5'; } },
            { label: '1 ≤ 3−x < 4 (flip)', apply: function (c) { c.lo.value = '1'; c.r1.value = '<='; c.ex.value = '3-x'; c.r2.value = '<'; c.hi.value = '4'; } },
            { label: '0 < x/2+1 < 2', apply: function (c) { c.lo.value = '0'; c.r1.value = '<'; c.ex.value = 'x/2+1'; c.r2.value = '<'; c.hi.value = '2'; } },
            { label: '5 < 2x < 3 (empty)', apply: function (c) { c.lo.value = '5'; c.r1.value = '<'; c.ex.value = '2x'; c.r2.value = '<'; c.hi.value = '3'; } },
            { label: '−1 ≤ −3x+2 ≤ 8', apply: function (c) { c.lo.value = '-1'; c.r1.value = '<='; c.ex.value = '-3x+2'; c.r2.value = '<='; c.hi.value = '8'; } },
            { label: '2 < 4 (no unknown)', apply: function (c) { c.lo.value = '2'; c.r1.value = '<'; c.ex.value = '3'; c.r2.value = '<'; c.hi.value = '4'; } }
          ]
        }
      ],
      function (v) {
        var lo = S.valorSimbolico(v.lo), hi = S.valorSimbolico(v.hi);
        var P = S.parsePol(v.ex, 'x', 'the central expression');
        if (S.pGrado(P) > 1) throw Error('The central expression must be of degree at most one.');
        var r1 = v.r1 === '<=' ? '<=' : '<', r2 = v.r2 === '<=' ? '<=' : '<';
        /* lo r1 P  <=>  P - lo (>= o >) 0 ;  P r2 hi  <=>  P - hi (<= o <) 0 */
        var rel1 = r1 === '<=' ? '>=' : '>', rel2 = r2;
        var E1 = inecDe(P, S.pDe([lo.v]), rel1);
        var E2 = inecDe(P, S.pDe([hi.v]), rel2);
        var C1 = E1.I.conj, C2 = E2.I.conj, CF = C1.inter(C2);
        var h = '';
        var izqTex = lo.tex + ' ' + relTex(r1) + ' ' + S.pTex(P) + ' ' + relTex(r2) + ' ' + hi.tex;
        var pasos = [{ rot: 'Double inequality', tex: izqTex }];
        if (lo.v > hi.v) {
          pasos.push({ rot: 'The ends are the wrong way around', tex: lo.tex + ' > ' + hi.tex, clase: 'eq-mal' });
        }
        pasos.push({
          rot: 'It is equivalent to a system of two inequalities',
          tex: '\\begin{cases} ' + S.pTex(P) + ' ' + relTex(rel1) + ' ' + lo.tex + ' \\\\ ' +
            S.pTex(P) + ' ' + relTex(rel2) + ' ' + hi.tex + ' \\end{cases}', clase: 'eq-clave'
        });
        pasos.push({ rot: 'First condition', tex: C1.esVacio() ? '\\varnothing' : C1.desig('x') });
        pasos.push({ rot: 'Second condition', tex: C2.esVacio() ? '\\varnothing' : C2.desig('x') });
        pasos.push({
          rot: 'Intersection of the two sets', tex: CF.tex(),
          clase: CF.esVacio() ? 'eq-mal' : 'eq-bien'
        });
        h += cadena(pasos);
        if (E1.grado === 1 && E1.I.giro) {
          h += aviso('The coefficient of $x$ is negative: when solving for it you must <b>flip both signs at once</b>. ' +
            'If you work with the whole chain without splitting it, the inequality ' + K('a < P(x) < b') +
            ' becomes ' + K('a\' > x > b\'') + ', which we rewrite by reading it from right to left.');
        }
        h += rectaMulti([
          { C: C1, rot: 'condition 1', col: COL.azul },
          { C: C2, rot: 'condition 2', col: COL.naranja },
          { C: CF, rot: 'intersection', col: CF.esVacio() ? COL.rojo : COL.verde }
        ], {
          titulo: 'The two conditions and their common part',
          cap: 'The solution of a double inequality is the region where the two conditions overlap.'
        });
        h += S.kvs([
          'Solution: ' + K(CF.esVacio() ? '\\varnothing' : CF.tex()),
          CF.esVacio() ? S.badge('no solution', 'no') : 'With inequalities: ' + K(CF.desig('x'))
        ]);
        if (CF.esVacio()) {
          h += aviso('The two conditions are incompatible: no number satisfies both at once. ' +
            'Check that the ends are in the right order, because a chain like $5 < 2x < 3$ requires ' +
            'that $2x$ be greater than 5 and less than 3 at the same time.');
        }
        return h;
      });
  };

  /* ==================================================================
     8 · sistemas de inecuaciones con una incógnita
     ================================================================== */
  R.sistemaInec = function (node) {
    S.shell(node, 'System of inequalities in one unknown',
      'Write between two and four inequalities separated by semicolons: ' +
      '<code>3x-6&gt;0; x-5&lt;0</code>. Each one is solved separately and the system is solved ' +
      'by taking the <b>intersection</b> of all the sets.',
      [
        { id: 'sis', label: 'Inequalities (separated by ;)', type: 'text', value: '3x-6>0; x-5<0', ancho: '26rem' },
        {
          type: 'presets', list: [
            { label: '3x−6>0 ; x−5<0', apply: function (c) { c.sis.value = '3x-6>0; x-5<0'; } },
            { label: 'x>2 ; x<0 (empty)', apply: function (c) { c.sis.value = 'x>2; x<0'; } },
            { label: '2x+1≥3 ; x≤4', apply: function (c) { c.sis.value = '2x+1>=3; x<=4'; } },
            { label: 'three conditions', apply: function (c) { c.sis.value = 'x+1>0; 2x-8<0; x-1>=0'; } },
            { label: 'with denominators', apply: function (c) { c.sis.value = 'x/2-1<3; -x+2<0'; } },
            { label: 'a ray', apply: function (c) { c.sis.value = 'x-1>0; x-4>0'; } },
            { label: 'with a sign flip', apply: function (c) { c.sis.value = '-2x+6>0; -x-4<0'; } }
          ]
        }
      ],
      function (v) {
        var partes = String(v.sis || '').split(/[;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (partes.length < 2) throw Error('Write at least two inequalities separated by semicolons.');
        if (partes.length > 4) throw Error('At most four inequalities, so that the figure stays readable.');
        var filas = [], lista = [], CF = Conj.todo();
        partes.forEach(function (p, i) {
          var L = leeInec(p, 'the inequality ' + (i + 1));
          var E = inecDe(L.izq, L.der, L.rel);
          var C = E.I.conj;
          CF = CF.inter(C);
          filas.push([
            K(S.pTex(L.izq) + ' ' + relTex(L.rel) + ' ' + S.pTex(L.der)),
            K(S.pTex(E.D) + ' ' + relTex(L.rel) + ' 0'),
            E.grado === 1 ? (E.I.giro ? S.badge('flips', 'no') : S.badge('no flip', 'si')) : S.badge('no unknown', 'avi'),
            K(C.esVacio() ? '\\varnothing' : C.tex())
          ]);
          lista.push({ C: C, rot: 'condition ' + (i + 1), col: [COL.azul, COL.naranja, COL.morado, COL.teal][i % 4] });
        });
        var h = S.tabla(['Inequality', 'Simplified', 'Does the sign flip?', 'Solution set'], filas);
        lista.push({ C: CF, rot: 'sistema', col: CF.esVacio() ? COL.rojo : COL.verde });
        h += rectaMulti(lista, {
          titulo: 'Every condition and the final intersection',
          cap: 'The solution of the system is the part common to all the bands. It only takes one condition to fail ' +
            'for the number to be left out.'
        });
        h += S.expr('Solution of the system', CF.esVacio() ? '\\varnothing' : CF.tex());
        if (!CF.esVacio()) h += S.expr('The same solution with inequalities', CF.desig('x'));
        else h += '<p>' + S.badge('inconsistent system', 'no') + ' The sets do not overlap: there is no number ' +
          'that satisfies all the conditions at once.</p>';
        var pr = [];
        if (!CF.esVacio()) {
          var t0 = CF.t[0];
          var centro = isFinite(t0.a) && isFinite(t0.b) ? (t0.a + t0.b) / 2 : (isFinite(t0.a) ? t0.a + 1 : t0.b - 1);
          pr.push(centro);
          pr.push(isFinite(t0.a) ? t0.a - 1 : t0.b + 1);
        } else { pr.push(0); pr.push(1); }
        h += S.tabla(['Test number', 'Is it in the system solution?'],
          pr.map(function (x) {
            return [K('x = ' + S.kf(x, 3)), CF.contiene(x) ? S.badge('yes', 'si') : S.badge('no', 'no')];
          }));
        return h;
      });
  };

  /* ==================================================================
     9 · el signo de la parábola
     ================================================================== */
  R.signoParabola = function (node) {
    S.shell(node, 'The sign of the parabola: the six cases',
      'Move the sliders for <code>a</code>, <code>b</code> and <code>c</code> and choose the relation. ' +
      'Combining the <b>sign of a</b> with the <b>sign of the discriminant</b> gives the six possible cases, ' +
      'and the applet highlights which one you are in.',
      [
        { id: 'a', label: 'Coefficient a', type: 'range', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'b', label: 'Coefficient b', type: 'range', min: -8, max: 8, step: 1, value: -5 },
        { id: 'c', label: 'Coefficient c', type: 'range', min: -9, max: 9, step: 1, value: 6 },
        {
          id: 'rel', label: 'Relation', type: 'select', value: '>',
          options: [{ value: '>', label: 'greater than 0' }, { value: '>=', label: 'greater than or equal to 0' },
            { value: '<', label: 'less than 0' }, { value: '<=', label: 'less than or equal to 0' }]
        },
        {
          type: 'presets', list: [
            { label: 'x²−5x+6>0', apply: function (c) { c.a.value = 1; c.b.value = -5; c.c.value = 6; c.rel.value = '>'; } },
            { label: 'x²−5x+6≤0', apply: function (c) { c.a.value = 1; c.b.value = -5; c.c.value = 6; c.rel.value = '<='; } },
            { label: 'x²−4x+4>0 (Δ=0)', apply: function (c) { c.a.value = 1; c.b.value = -4; c.c.value = 4; c.rel.value = '>'; } },
            { label: 'x²+x+3>0 (Δ<0)', apply: function (c) { c.a.value = 1; c.b.value = 1; c.c.value = 3; c.rel.value = '>'; } },
            { label: 'x²+x+3<0 (empty)', apply: function (c) { c.a.value = 1; c.b.value = 1; c.c.value = 3; c.rel.value = '<'; } },
            { label: '−x²+4≥0', apply: function (c) { c.a.value = -1; c.b.value = 0; c.c.value = 4; c.rel.value = '>='; } },
            { label: '−x²−1<0 (always)', apply: function (c) { c.a.value = -1; c.b.value = 0; c.c.value = -1; c.rel.value = '<'; } }
          ]
        }
      ],
      function (v) {
        var av = S.real(v.a, -3, 3, 'The coefficient a');
        var bv = S.real(v.b, -8, 8, 'The coefficient b');
        var cv = S.real(v.c, -9, 9, 'The coefficient c');
        var rel = RELS[v.rel] ? v.rel : '>';
        var a = fr(Math.round(av * 2), 2), b = fr(Math.round(bv), 1), c = fr(Math.round(cv), 1);
        var p = S.pDe([c, b, a]);
        var h = '';
        if (a.n === 0n) {
          var E = inecDe(p, S.pDe([0]), rel);
          h += aviso('With $a = 0$ the second-degree term disappears and there is no parabola any more, but a line: ' +
            'the inequality is first-degree. Move the slider for $a$ to go back to the quadratic case.');
          h += S.expr('Inequality (first-degree)', S.pTex(p) + ' ' + relTex(rel) + ' 0');
          h += S.expr('Solution set', E.I.conj.esVacio() ? '\\varnothing' : E.I.conj.tex());
          h += rectaMulti([{ C: E.I.conj, rot: 'solution', col: COL.azul }], { marcas: [0] });
          return h;
        }
        var Q = S.solCuadratica(a, b, c);
        var T = S.tablaSignos(p, rel);
        var pos = a.val() > 0;
        var caso = (Q.disc > 0 ? 0 : (Q.disc === 0 ? 1 : 2)) + (pos ? 0 : 3);
        var TXTCASO = [
          ['a > 0 and Δ > 0', 'Upward parabola that crosses the axis at two points: it is negative <b>between</b> the roots and positive outside.'],
          ['a > 0 and Δ = 0', 'Upward parabola tangent to the axis: it is positive everywhere except at the double root, where it is 0.'],
          ['a > 0 and Δ < 0', 'Upward parabola that does not meet the axis: it is positive for every value of x.'],
          ['a < 0 y Δ > 0', 'Downward parabola that crosses the axis at two points: it is positive <b>between</b> the roots and negative outside.'],
          ['a < 0 and Δ = 0', 'Downward parabola tangent to the axis: it is negative everywhere except at the double root, where it is 0.'],
          ['a < 0 and Δ < 0', 'Downward parabola that does not meet the axis: it is negative for every value of x.']
        ];
        h += S.expr('Inequality', S.pTex(p) + ' ' + relTex(rel) + ' 0');
        h += S.kvs([
          'Discriminant: ' + K('\\Delta = ' + (Q.b < 0 ? '(' + Q.b + ')' : Q.b) + '^2 - 4\\cdot' + (Q.a < 0 ? '(' + Q.a + ')' : Q.a) + '\\cdot' + (Q.c < 0 ? '(' + Q.c + ')' : Q.c) + ' = ' + Q.disc),
          'Opens: ' + (pos ? 'upward' : 'downward'),
          'Vertex: ' + K('\\left(' + S.kf(Q.vertice.x, 3) + ',\\; ' + S.kf(Q.vertice.y, 3) + '\\right)'),
          Q.tipo === 'dos' ? 'Two roots' : (Q.tipo === 'doble' ? 'Double root' : 'No real roots')
        ]);
        h += '<div class="eq-disc">' + TXTCASO.map(function (t, i) {
          return '<div class="eq-disc-caja' + (i === caso ? ' eq-on' : '') + '"><b>' + t[0] + '</b>' + t[1] + '</div>';
        }).join('') + '</div>';
        if (Q.raices.length) {
          h += S.expr('Roots (where the sign can change)',
            Q.raices.map(function (r, i) { return 'x_' + (i + 1) + ' = ' + r.tex(); }).join(', \\quad '));
        }
        h += S.tablaSignosHTML(T, S.pTex(p));
        h += S.expr('Solution set', T.conj.esVacio() ? '\\varnothing' : T.conj.tex());
        if (!T.conj.esVacio() && !T.conj.esTodo()) h += S.expr('With inequalities', T.conj.desig('x'));
        var af = a.val(), bf = b.val(), cf = c.val();
        var centro = Q.vertice.x;
        h += ejesAuto([{ f: function (x) { return af * x * x + bf * x + cf; }, col: COL.azul, label: 'y = ' + S.pTex(p) }],
          Math.floor(centro - 6), Math.ceil(centro + 6), {
            puntos: Q.raices.map(function (r) { return { x: r.val(), y: 0, col: COL.rojo, tex: 'x = ' + r.aprox(2) }; }),
            tope: 40,
            cap: 'The inequality asks for the parts of the horizontal axis where the parabola is above ' +
              '(positive values) or below (negative values).'
          });
        h += rectaMulti([{ C: T.conj, rot: 'solution', col: COL.azul }], { marcas: [0] });
        return h;
      });
  };

  /* ==================================================================
     10 · tabla de signos de grado cualquiera
     ================================================================== */
  R.tablaSignosPol = function (node) {
    S.shell(node, 'Sign table and higher-degree inequalities',
      'Enter the polynomial, expanded or factored, and choose the relation. Valid examples: ' +
      '<code>x^3-x</code>, <code>(x-1)(x+2)(x-3)</code>, <code>x^4-5x^2+4</code>, <code>(x-2)^2(x+1)</code>. ' +
      'The comparison is always with 0: if your inequality does not have zero on one side, move everything to one side first.',
      [
        { id: 'p', label: 'Polynomial', type: 'text', value: 'x^3-x', ancho: '18rem' },
        {
          id: 'rel', label: 'Relation', type: 'select', value: '>',
          options: [{ value: '>', label: 'greater than 0' }, { value: '>=', label: 'greater than or equal to 0' },
            { value: '<', label: 'less than 0' }, { value: '<=', label: 'less than or equal to 0' }]
        },
        {
          type: 'presets', list: [
            { label: 'x³−x > 0', apply: function (c) { c.p.value = 'x^3-x'; c.rel.value = '>'; } },
            { label: '(x−1)(x+2)(x−3) ≤ 0', apply: function (c) { c.p.value = '(x-1)(x+2)(x-3)'; c.rel.value = '<='; } },
            { label: 'x²−4x+4 ≥ 0', apply: function (c) { c.p.value = 'x^2-4x+4'; c.rel.value = '>='; } },
            { label: '(x−2)²(x+1) > 0', apply: function (c) { c.p.value = '(x-2)^2(x+1)'; c.rel.value = '>'; } },
            { label: 'x⁴−5x²+4 < 0', apply: function (c) { c.p.value = 'x^4-5x^2+4'; c.rel.value = '<'; } },
            { label: '−x³+x < 0', apply: function (c) { c.p.value = '-x^3+x'; c.rel.value = '<'; } },
            { label: 'x²+1 < 0 (empty)', apply: function (c) { c.p.value = 'x^2+1'; c.rel.value = '<'; } }
          ]
        }
      ],
      function (v) {
        var p = S.parsePol(v.p, 'x', 'the polynomial');
        if (S.pEsCero(p)) throw Error('The zero polynomial does not work here: enter a nonzero polynomial.');
        var g = S.pGrado(p);
        if (g > 5) throw Error('At most degree 5 in this applet.');
        var rel = RELS[v.rel] ? v.rel : '>';
        var Fz = S.factorizaPol(p);
        var T = S.tablaSignos(p, rel);
        var h = '';
        h += S.expr('Inequality', S.pTex(p) + ' ' + relTex(rel) + ' 0');
        h += S.expr('Factorization', S.factorizaTexPol(Fz) + (Fz.cuads.length ? '' : ''));
        if (!T.ceros.length) {
          h += aviso('The polynomial has no real roots: it does not change sign at any point, so its sign ' +
            'is the same on the whole line. Evaluating it at a single number is enough to decide.');
        } else {
          h += S.tabla(['Root', 'Multiplicity', 'Does the sign change across it?'],
            T.ceros.map(function (z) {
              var m = 1;
              Fz.lineales.forEach(function (L) { if (Math.abs(L.raiz.val() - z.v) < 1e-9) m = L.mult; });
              return [K('x = ' + z.tex), String(m),
                m % 2 === 1 ? S.badge('yes, it changes', 'si') : S.badge('no, it stays the same', 'no')];
            }));
        }
        h += S.tablaSignosHTML(T, S.pTex(p));
        h += S.tabla(['Interval', 'Test number', 'Value of the polynomial', 'Sign'],
          T.trozos.map(function (t) {
            return [K(S.intervTex(t)), K(S.kf(t.muestra, 3)), K(S.kf(t.valor, 4)),
              t.signo === '+' ? S.badge('positive', 'si') : S.badge('negative', 'no')];
          }));
        h += S.expr('Solution set', T.conj.esVacio() ? '\\varnothing' : T.conj.tex());
        h += rectaMulti([{ C: T.conj, rot: 'solution', col: COL.azul }], {
          marcas: [0], cap: 'Endpoints are filled in only when the inequality allows equality.'
        });
        var lo = Math.floor(Math.min.apply(null, [-2].concat(T.ceros.map(function (z) { return z.v; }))) - 2);
        var hi = Math.ceil(Math.max.apply(null, [2].concat(T.ceros.map(function (z) { return z.v; }))) + 2);
        h += ejesAuto([{ f: function (x) { return S.pEvalNum(p, x); }, col: COL.azul, label: 'y = ' + S.pTex(p) }],
          lo, hi, {
            tope: 60,
            puntos: T.ceros.map(function (z) { return { x: z.v, y: 0, col: COL.rojo }; }),
            cap: 'Between two consecutive roots the polynomial cannot change sign: that is why just one ' +
              'test number per interval is enough.'
          });
        return h;
      });
  };

  /* ==================================================================
     11 · inecuaciones racionales
     ================================================================== */
  R.inecRacionalPolos = function (node) {
    S.shell(node, 'Rational inequalities and excluded values',
      'Enter the numerator, the denominator and the number the fraction is compared with. Examples: ' +
      'numerator <code>x-1</code>, denominator <code>x+2</code>, comparison <code>0</code>; or ' +
      '<code>1</code> / <code>x-3</code> compared with <code>2</code>. The comparison value can be an integer or a fraction.',
      [
        { id: 'n', label: 'Numerator', type: 'text', value: 'x-1', ancho: '10rem' },
        { id: 'd', label: 'Denominator', type: 'text', value: 'x+2', ancho: '10rem' },
        {
          id: 'rel', label: 'Relation', type: 'select', value: '>',
          options: [{ value: '>', label: 'greater than' }, { value: '>=', label: 'greater than or equal to' },
            { value: '<', label: 'less than' }, { value: '<=', label: 'less than or equal to' }]
        },
        { id: 'k', label: 'Compared with', type: 'text', value: '0', ancho: '7rem' },
        {
          type: 'presets', list: [
            { label: '(x−1)/(x+2) > 0', apply: function (c) { c.n.value = 'x-1'; c.d.value = 'x+2'; c.rel.value = '>'; c.k.value = '0'; } },
            { label: '(x−1)/(x+2) ≤ 0', apply: function (c) { c.n.value = 'x-1'; c.d.value = 'x+2'; c.rel.value = '<='; c.k.value = '0'; } },
            { label: '1/(x−3) < 2', apply: function (c) { c.n.value = '1'; c.d.value = 'x-3'; c.rel.value = '<'; c.k.value = '2'; } },
            { label: '(x+1)/(x−2) ≥ 1', apply: function (c) { c.n.value = 'x+1'; c.d.value = 'x-2'; c.rel.value = '>='; c.k.value = '1'; } },
            { label: '(x²−1)/x ≤ 0', apply: function (c) { c.n.value = 'x^2-1'; c.d.value = 'x'; c.rel.value = '<='; c.k.value = '0'; } },
            { label: 'x/(x²−4) > 0', apply: function (c) { c.n.value = 'x'; c.d.value = 'x^2-4'; c.rel.value = '>'; c.k.value = '0'; } },
            { label: '(x²+1)/(x−1) > 0', apply: function (c) { c.n.value = 'x^2+1'; c.d.value = 'x-1'; c.rel.value = '>'; c.k.value = '0'; } }
          ]
        }
      ],
      function (v) {
        var N0 = S.parsePol(v.n, 'x', 'the numerator');
        var D = S.parsePol(v.d, 'x', 'the denominator');
        if (S.pGrado(D) < 1) throw Error('The denominator must contain the unknown; otherwise, the inequality is polynomial.');
        var k = S.fraccionTxt(v.k, 'The comparison number');
        var rel = RELS[v.rel] ? v.rel : '>';
        var N = k.n === 0n ? N0 : S.pResta(N0, S.pEscala(D, k));
        var Tr = S.inecRacional(N, D, rel);
        var polos = S.raicesDe(D);
        var h = '';
        h += S.expr('Starting inequality', '\\dfrac{' + S.pTex(N0) + '}{' + S.pTex(D) + '} ' + relTex(rel) + ' ' + k.tex(true));
        var pasos = [];
        pasos.push({
          rot: 'Values to exclude from the domain',
          tex: polos.length ? polos.map(function (r) { return 'x \\neq ' + r.tex(true); }).join(', \\quad ') : '\\text{none}',
          clase: 'eq-clave'
        });
        if (k.n !== 0n) {
          pasos.push({ rot: 'Move everything to one side (never cross-multiply)', tex: '\\dfrac{' + S.pTex(N0) + '}{' + S.pTex(D) + '} - ' + k.tex(true) + ' ' + relTex(rel) + ' 0' });
          pasos.push({ rot: 'A single fraction, with a common denominator', tex: '\\dfrac{' + S.pTex(N) + '}{' + S.pTex(D) + '} ' + relTex(rel) + ' 0', clase: 'eq-clave' });
        }
        pasos.push({
          rot: 'Study the sign of the quotient',
          html: 'Zeros of the numerator and poles of the denominator'
        });
        h += cadena(pasos);
        h += aviso('<b>Why you cannot cross-multiply:</b> multiplying both sides by ' +
          K(S.pTex(D)) + ' requires knowing its sign, and that sign changes with the value of $x$. If the denominator ' +
          'is negative, the inequality would flip; if it is positive, it would not. Since we do not know which, the step is not justified: ' +
          'the right approach is to compare the fraction with zero and study the sign of the quotient.');
        var filas = Tr.ceros.map(function (z) {
          return [K('x = ' + z.tex), z.tipo === 'polo' ? S.badge('pole (denominator = 0)', 'no') : S.badge('zero (numerator = 0)', 'si'),
            z.tipo === 'polo' ? 'It can never belong to the solution: the fraction does not exist there.'
              : (RELS[rel].cerrada ? 'It belongs to the solution, because the inequality allows equality.'
                : 'It does not belong, because the inequality is strict.')];
        });
        h += S.tabla(['Boundary value', 'Type', 'What happens to it'], filas);
        h += S.tablaSignosHTML(Tr, '\\dfrac{' + S.pTex(N) + '}{' + S.pTex(D) + '}');
        h += S.expr('Solution set', Tr.conj.esVacio() ? '\\varnothing' : Tr.conj.tex());
        h += rectaMulti([{ C: Tr.conj, rot: 'solution', col: COL.azul }], {
          marcas: polos.map(function (r) { return r.val(); }),
          cap: 'Poles always appear as open endpoints, even when the inequality is not strict.'
        });
        var pruebas = Tr.trozos.map(function (t) { return t.muestra; });
        h += S.tabla(['Test number', 'Value of the fraction', 'Does it satisfy the inequality?'],
          pruebas.map(function (x) {
            var dv = S.pEvalNum(D, x);
            var val = dv === 0 ? null : S.pEvalNum(N0, x) / dv;
            var ok = Tr.conj.contiene(x);
            return [K('x = ' + S.kf(x, 3)), val === null ? 'does not exist' : K(S.kf(val, 4)),
              ok ? S.badge('yes', 'si') : S.badge('no', 'no')];
          }));
        return h;
      });
  };

  /* ==================================================================
     12 · inecuaciones con valor absoluto
     ================================================================== */

  /* --- utilidades de lectura y comparación de conjuntos -------------
     Se usan para corregir las respuestas del generador de ejercicios. */
  function leeConj(txt) {
    var s = String(txt || '').trim().toLowerCase()
      .replace(/\s+/g, '')
      .replace(/≥/g, '>=').replace(/≤/g, '<=')
      .replace(/=>/g, '>=').replace(/=</g, '<=')
      .replace(/∪/g, 'u').replace(/∞/g, 'inf')
      .replace(/\[/g, '[').replace(/\]/g, ']');
    if (!s) return null;
    /* Palabras admitidas en los tres idiomas (ya sin espacios). */
    if (/^(r|ℝ|todor|todos|totr|tots|allr|all|allreals)$/.test(s)) return Conj.todo();
    if (/^(vac[ií]o|conjuntovac[ií]o|0conjunto|sinsoluci[oó]n|nohaysoluci[oó]n|buit|conjuntbuit|sensesoluci[oó]|not[eé]soluci[oó]|empty|emptyset|nosolution|none|\{\}|∅)$/.test(s)) {
      return Conj.vacio();
    }

    var partes = s.split(/u(?![a-z])/).filter(Boolean);
    var total = Conj.vacio(), alguno = false;
    for (var i = 0; i < partes.length; i++) {
      var C = leeTrozo(partes[i]);
      if (!C) return null;
      total = total.union(C);
      alguno = true;
    }
    return alguno ? total : null;
  }
  function leeNum(t) {
    var s = String(t).trim();
    if (/^[+-]?inf(inito)?$/.test(s)) return s.charAt(0) === '-' ? -Infinity : Infinity;
    try { return S.valorSimbolico(s).v; } catch (e) { return null; }
  }
  function leeTrozo(s) {
    /* intervalo: (a,b)  [a,b)  ]a,b]  con , o ;  */
    var mi = s.match(/^([\[\]\(])([^,;]+)[,;]([^,;]+)([\[\]\)])$/);
    if (mi) {
      var a = leeNum(mi[2]), b = leeNum(mi[3]);
      if (a === null || b === null || !(a < b)) return null;
      var ai = mi[1] === '[' && isFinite(a);
      var bi = mi[4] === ']' && isFinite(b);
      return Conj.intervalo(a, b, ai, bi);
    }
    /* desigualdad: x>3, x<=-1/2, 3<x  */
    var md = s.match(/^x(>=|<=|>|<|=)(.+)$/);
    if (md) {
      var v = leeNum(md[2]);
      if (v === null) return null;
      if (md[1] === '=') return Conj.punto(v);
      if (md[1] === '>') return Conj.intervalo(v, Infinity, false, false);
      if (md[1] === '>=') return Conj.intervalo(v, Infinity, true, false);
      if (md[1] === '<') return Conj.intervalo(-Infinity, v, false, false);
      return Conj.intervalo(-Infinity, v, false, true);
    }
    var mr = s.match(/^(.+?)(>=|<=|>|<)x$/);
    if (mr) {
      var w = leeNum(mr[1]);
      if (w === null) return null;
      if (mr[2] === '>') return Conj.intervalo(-Infinity, w, false, false);
      if (mr[2] === '>=') return Conj.intervalo(-Infinity, w, false, true);
      if (mr[2] === '<') return Conj.intervalo(w, Infinity, false, false);
      return Conj.intervalo(w, Infinity, true, false);
    }
    /* doble desigualdad: -2<x<=5 */
    var mm = s.match(/^(.+?)(>=|<=|<|>)x(>=|<=|<|>)(.+)$/);
    if (mm) {
      var p = leeNum(mm[1]), q = leeNum(mm[4]);
      if (p === null || q === null) return null;
      var izqMenor = mm[2] === '<' || mm[2] === '<=';
      var lo = izqMenor ? p : q, hi = izqMenor ? q : p;
      var li = izqMenor ? mm[2] === '<=' : mm[3] === '>=';
      var hi2 = izqMenor ? mm[3] === '<=' : mm[2] === '>=';
      if (!(lo < hi)) return null;
      return Conj.intervalo(lo, hi, li && isFinite(lo), hi2 && isFinite(hi));
    }
    return null;
  }
  function mismoConj(A, B) {
    if (!A || !B) return false;
    if (A.t.length !== B.t.length) return false;
    for (var i = 0; i < A.t.length; i++) {
      var u = A.t[i], w = B.t[i];
      if (!casiIgual(u.a, w.a) || !casiIgual(u.b, w.b)) return false;
      if (!!u.ai !== !!w.ai || !!u.bi !== !!w.bi) return false;
    }
    return true;
  }
  function casiIgual(x, y) {
    if (x === y) return true;
    if (!isFinite(x) || !isFinite(y)) return false;
    return Math.abs(x - y) < 1e-7 * Math.max(1, Math.abs(x), Math.abs(y));
  }

  R.inecAbsoluto = function (node) {
    S.shell(node, 'Inequalities with absolute value',
      'Solve <code>|P(x)|</code> compared with a number. Inside the bars, enter a ' +
      'first-degree expression: <code>2x-1</code>, <code>x+3</code>, <code>3-x</code>. The comparison number can be ' +
      'an integer, a decimal or a fraction, and also a negative value or zero to see the degenerate cases.',
      [
        { id: 'p', label: 'Inside the absolute value', type: 'text', value: '2x-1', ancho: '11rem' },
        {
          id: 'rel', label: 'Relation', type: 'select', value: '<',
          options: [{ value: '<', label: 'less than' }, { value: '<=', label: 'less than or equal to' },
            { value: '>', label: 'greater than' }, { value: '>=', label: 'greater than or equal to' }]
        },
        { id: 'k', label: 'Compared with', type: 'text', value: '3', ancho: '7rem' },
        {
          type: 'presets', list: [
            { label: '|2x−1| < 3', apply: function (c) { c.p.value = '2x-1'; c.rel.value = '<'; c.k.value = '3'; } },
            { label: '|2x−1| ≥ 3', apply: function (c) { c.p.value = '2x-1'; c.rel.value = '>='; c.k.value = '3'; } },
            { label: '|x+2| ≤ 1/2', apply: function (c) { c.p.value = 'x+2'; c.rel.value = '<='; c.k.value = '1/2'; } },
            { label: '|3−x| > 4', apply: function (c) { c.p.value = '3-x'; c.rel.value = '>'; c.k.value = '4'; } },
            { label: '|x−1| < −2 (impossible)', apply: function (c) { c.p.value = 'x-1'; c.rel.value = '<'; c.k.value = '-2'; } },
            { label: '|x−1| > −2 (always)', apply: function (c) { c.p.value = 'x-1'; c.rel.value = '>'; c.k.value = '-2'; } },
            { label: '|x−4| > 0', apply: function (c) { c.p.value = 'x-4'; c.rel.value = '>'; c.k.value = '0'; } },
            { label: '|x−4| ≤ 0', apply: function (c) { c.p.value = 'x-4'; c.rel.value = '<='; c.k.value = '0'; } }
          ]
        }
      ],
      function (v) {
        var P = S.parsePol(v.p, 'x', 'the expression inside the absolute value');
        var g = S.pGrado(P);
        if (g !== 1) throw Error('Enter a first-degree expression inside the absolute value, ' +
          'such as 2x-1 or 3-x. Right now the degree is ' + (isFinite(g) ? g : 0) + '.');
        var k = S.fraccionTxt(v.k, 'The comparison number');
        var rel = RELS[v.rel] ? v.rel : '<';
        var kv = k.val(), cerrada = RELS[rel].cerrada;
        var menor = rel === '<' || rel === '<=';
        var af = P[1].val(), bf = P[0].val(), centro = -bf / af;
        var Ptex = S.pTex(P), absTex = '\\left|' + Ptex + '\\right|';

        var h = S.expr('Inequality', absTex + ' ' + relTex(rel) + ' ' + k.tex(true));
        h += aviso('Remember the geometric meaning: ' + K(absTex) + ' is the <b>distance</b> from the number ' +
          K(Ptex) + ' to zero. That is why an absolute value inequality always translates into a condition ' +
          'about distances, and that condition splits into two inequalities without bars.');

        var pasos = [], C, tipo;
        if (kv < 0) {
          tipo = menor ? 'vacio' : 'todo';
          C = menor ? Conj.vacio() : Conj.todo();
          pasos.push({ rot: 'The right-hand side is negative', tex: k.tex(true) + ' < 0', clase: 'eq-clave' });
          pasos.push({
            rot: 'An absolute value is never negative',
            tex: absTex + ' \\geq 0 > ' + k.tex(true)
          });
          pasos.push({
            rot: menor ? 'No distance can be less than a negative number'
              : 'Every distance is greater than a negative number',
            tex: menor ? '\\text{there is no solution}' : 'x \\in \\mathbb{R}',
            clase: menor ? 'eq-mal' : 'eq-bien'
          });
          h += cadena(pasos);
        } else if (kv === 0) {
          var raiz = P[0].opuesto().entre(P[1]);
          pasos.push({ rot: 'The right-hand side is zero', tex: absTex + ' ' + relTex(rel) + ' 0', clase: 'eq-clave' });
          pasos.push({ rot: 'The absolute value is 0 only at the root', tex: Ptex + ' = 0 \\iff x = ' + raiz.tex(true) });
          if (rel === '<') { C = Conj.vacio(); tipo = 'vacio'; pasos.push({ rot: 'No distance is less than zero', tex: '\\text{there is no solution}', clase: 'eq-mal' }); }
          else if (rel === '<=') { C = Conj.punto(raiz.val()); tipo = 'punto'; pasos.push({ rot: 'Only the value that makes the inside zero works', tex: 'x = ' + raiz.tex(true), clase: 'eq-bien' }); }
          else if (rel === '>') { C = Conj.todo().quita([raiz.val()]); tipo = 'agujero'; pasos.push({ rot: 'Every value except the root works', tex: 'x \\neq ' + raiz.tex(true), clase: 'eq-bien' }); }
          else { C = Conj.todo(); tipo = 'todo'; pasos.push({ rot: 'Every distance is greater than or equal to zero', tex: 'x \\in \\mathbb{R}', clase: 'eq-bien' }); }
          h += cadena(pasos);
        } else if (menor) {
          tipo = 'intervalo';
          var D1 = inecDe(P, S.pDe([k.opuesto()]), cerrada ? '>=' : '>').I.conj;
          var D2 = inecDe(P, S.pDe([k]), cerrada ? '<=' : '<').I.conj;
          C = D1.inter(D2);
          pasos.push({
            rot: 'Small distance: a single double inequality',
            tex: '-' + k.tex(true) + ' ' + relTex(rel) + ' ' + Ptex + ' ' + relTex(rel) + ' ' + k.tex(true),
            clase: 'eq-clave'
          });
          pasos.push({ rot: 'The two conditions are solved at the same time', tex: D1.desig('x') + ' \\quad\\text{and}\\quad ' + D2.desig('x') });
          pasos.push({ rot: 'Intersection', tex: C.esVacio() ? '\\varnothing' : C.tex(), clase: 'eq-bien' });
          h += cadena(pasos);
          h += rectaMulti([
            { C: D1, rot: 'condition 1', col: COL.azul },
            { C: D2, rot: 'condition 2', col: COL.naranja },
            { C: C, rot: 'solution', col: COL.verde }
          ], { titulo: 'Intersection of the two conditions' });
        } else {
          tipo = 'union';
          var E1 = inecDe(P, S.pDe([k.opuesto()]), cerrada ? '<=' : '<').I.conj;
          var E2 = inecDe(P, S.pDe([k]), cerrada ? '>=' : '>').I.conj;
          C = E1.union(E2);
          pasos.push({
            rot: 'Large distance: two cases joined by “or”',
            tex: Ptex + ' ' + relTex(relGira(rel)) + ' -' + k.tex(true) + ' \\quad\\text{or}\\quad ' +
              Ptex + ' ' + relTex(rel) + ' ' + k.tex(true),
            clase: 'eq-clave'
          });
          pasos.push({ rot: 'Each case is solved separately', tex: E1.desig('x') + ' \\quad\\text{or}\\quad ' + E2.desig('x') });
          pasos.push({ rot: 'Union', tex: C.esVacio() ? '\\varnothing' : C.tex(), clase: 'eq-bien' });
          h += cadena(pasos);
          h += rectaMulti([
            { C: E1, rot: 'case 1', col: COL.azul },
            { C: E2, rot: 'case 2', col: COL.naranja },
            { C: C, rot: 'solution', col: COL.verde }
          ], { titulo: 'Union of the two cases' });
        }

        h += S.expr('Solution set', C.esVacio() ? '\\varnothing' : C.tex());
        if (tipo === 'vacio' || tipo === 'todo' || tipo === 'punto' || tipo === 'agujero') {
          h += rectaMulti([{ C: C, rot: 'solution', col: COL.verde }], {
            marcas: [centro],
            cap: 'Degenerate case: the answer is not an ordinary interval, but the empty set, ' +
              'the whole line, a single point or the line with a hole.'
          });
        }
        h += cajas([
          { html: '<b>Center</b><br>' + K('x = ' + S.kf(centro, 4)) + '<br><span class="ap-nota">value that makes the inside zero</span>' },
          { html: '<b>Radius</b><br>' + K(k.tex(true) + ' / \\left|' + S.fmt(af, 4).replace('.', '.') + '\\right|') +
              '<br><span class="ap-nota">radius of the neighborhood</span>' },
          { html: '<b>Form of the solution</b><br>' + S.badge(
            tipo === 'intervalo' ? 'an interval' : tipo === 'union' ? 'two rays' :
              tipo === 'todo' ? 'the whole line' : tipo === 'vacio' ? 'empty set' :
                tipo === 'punto' ? 'a single point' : 'the line minus one point',
            tipo === 'vacio' ? 'no' : 'si') }
        ]);
        h += ejesAuto([
          { f: function (x) { return Math.abs(af * x + bf); }, col: COL.azul, label: 'y = ' + absTex },
          { f: function () { return kv; }, col: COL.rojo, dash: '7 5', label: 'y = ' + k.tex(true) }
        ], Math.floor(centro - 6), Math.ceil(centro + 6), {
          tope: 30,
          cap: 'The graph of ' + S.esc('|ax+b|') + ' is a V shape with its vertex at the root. The solution of the ' +
            'inequality is the set of x-values where the V lies below (or above) the horizontal line.'
        });
        return h;
      });
  };

  /* ==================================================================
     13 · generador de ejercicios con corrección automática
     ================================================================== */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rsig() { return Math.random() < 0.5 ? -1 : 1; }
  function elige(L) { return L[Math.floor(Math.random() * L.length)]; }
  function noCero(a, b) { var v = ri(a, b); return v === 0 ? (b > 0 ? 1 : -1) : v; }

  var TIPOS = {
    lin: 'First-degree equation',
    cuad: 'Second-degree equation',
    trig: 'Elementary trigonometric equation',
    i1: 'First-degree inequality',
    i2: 'Second-degree inequality'
  };

  /* Genera un enunciado del tipo y nivel pedidos.
     Devuelve { tipo, nivel, tex, modo, conj, lista, pista, resuelve() }   */
  function generaEj(tipo, nivel) {
    if (tipo === 'lin') return genLin(nivel);
    if (tipo === 'cuad') return genCuad(nivel);
    if (tipo === 'trig') return genTrig(nivel);
    if (tipo === 'i1') return genI1(nivel);
    return genI2(nivel);
  }

  function genLin(nivel) {
    var a = noCero(-6, 6), c = noCero(-6, 6);
    while (a === c) c = noCero(-6, 6);
    var x0 = nivel === 1 ? ri(-6, 6) : ri(-9, 9);
    var b = ri(-9, 9);
    var d = (a - c) * x0 + b;                       /* fuerza la solución x0 */
    var Iz = S.pDe([fr(b), fr(a)]), De = S.pDe([fr(d), fr(c)]);
    var izqTxt = S.pTex(Iz), derTxt = S.pTex(De);
    if (nivel === 3) {                              /* con denominadores */
      var m = elige([2, 3, 4, 6]);
      Iz = S.pEscala(Iz, fr(1, m));
      izqTxt = '\\dfrac{' + S.pTex(S.pEscala(Iz, fr(m))) + '}{' + m + '}';
    }
    var Dif = S.pRecorta(S.pResta(Iz, De));
    var sol = S.solLineal(Dif[1] || fr(0), Dif[0]);
    return {
      tipo: 'lin', nivel: nivel, modo: 'num',
      tex: izqTxt + ' = ' + derTxt,
      lista: sol.x ? [sol.x.val()] : [],
      conj: sol.conj,
      pista: 'Move the unknowns to one side and the numbers to the other, then solve by dividing by the coefficient of $x$.',
      resuelve: function () {
        var P = S.pRecorta(S.pResta(Iz, De));
        var h = S.expr('Equation', izqTxt + ' = ' + derTxt);
        var pasos = [{ rot: 'Everything to the left-hand side', tex: S.pTex(P) + ' = 0' }];
        if (S.pGrado(P) === 1) {
          pasos.push({ rot: 'Unknowns on one side, numbers on the other', tex: P[1].tex(true) + 'x = ' + P[0].opuesto().tex(true) });
          pasos.push({ rot: 'I solve by dividing', tex: 'x = \\dfrac{' + P[0].opuesto().tex(true) + '}{' + P[1].tex(true) + '} = ' + sol.x.tex(true), clase: 'eq-bien' });
        }
        h += cadena(pasos);
        if (sol.x) {
          var xv = sol.x.val(), cm = S.comprueba(Iz, De, xv);
          h += cajas([{
            clase: cm.ok ? 'eq-ok' : 'eq-ko',
            html: '<b>Check</b><br>' + K('x = ' + sol.x.tex(true)) + '<br>' +
              'left-hand side: ' + K(S.kf(cm.izq, 4)) + '<br>right-hand side: ' + K(S.kf(cm.der, 4)) +
              '<br>' + S.badge(cm.ok ? 'both sides match' : 'do not match', cm.ok ? 'si' : 'no')
          }]);
        }
        return h;
      }
    };
  }

  function genCuad(nivel) {
    var a = nivel === 3 ? elige([1, 1, 2, -1]) : 1;
    var P, r1, r2, sinSol = false;
    if (nivel === 3 && Math.random() < 0.25) {       /* sin solución real */
      var b3 = ri(-4, 4), c3 = ri(3, 9);
      P = S.pDe([fr(c3 + b3 * b3), fr(b3), fr(1)]);
      sinSol = true;
    } else {
      r1 = ri(-6, 6);
      r2 = nivel === 1 ? ri(-6, 6) : (Math.random() < 0.2 ? r1 : ri(-8, 8));
      P = S.pMult(S.pDe([fr(-r1), fr(1)]), S.pDe([fr(-r2), fr(1)]));
      if (a !== 1) P = S.pEscala(P, fr(a));
    }
    var Q = S.solCuadratica(P[2], P[1] || fr(0), P[0]);
    var raices = Q.raices ? Q.raices.map(function (r) { return r.val(); }) : [];
    return {
      tipo: 'cuad', nivel: nivel, modo: 'num',
      tex: S.pTex(P) + ' = 0',
      lista: sinSol ? [] : raices,
      conj: Q.conj,
      pista: 'Calculate the discriminant ' + K('\\Delta = b^2 - 4ac') + ' and apply the formula. If ' +
        K('\\Delta < 0') + ', the equation has no real solution.',
      resuelve: function () {
        var h = S.expr('Equation', S.pTex(P) + ' = 0');
        h += cadena([
          { rot: 'Coefficients', tex: 'a = ' + Q.a + ', \\quad b = ' + Q.b + ', \\quad c = ' + Q.c },
          { rot: 'Discriminant', tex: '\\Delta = (' + Q.b + ')^2 - 4\\cdot(' + Q.a + ')\\cdot(' + Q.c + ') = ' + Q.disc, clase: 'eq-clave' },
          {
            rot: Q.disc > 0 ? 'Two distinct solutions' : Q.disc === 0 ? 'A double solution' : 'No real solution',
            tex: S.raicesTex(Q), clase: Q.disc < 0 ? 'eq-mal' : 'eq-bien'
          }
        ]);
        h += ejesAuto([{ f: function (x) { return S.pEvalNum(P, x); }, col: COL.azul, label: 'y = ' + S.pTex(P) }],
          Math.floor(Math.min.apply(null, raices.concat([0])) - 3),
          Math.ceil(Math.max.apply(null, raices.concat([0])) + 3),
          { tope: 60, cap: 'The solutions of the equation are the points where the parabola meets the horizontal axis.' });
        return h;
      }
    };
  }

  function genTrig(nivel) {
    var fn = elige(nivel === 1 ? ['sen', 'cos'] : ['sen', 'cos', 'tg']);
    var opciones = nivel === 1
      ? [{ k: 0.5, tex: '\\dfrac{1}{2}' }, { k: 0, tex: '0' }, { k: 1, tex: '1' }, { k: -1, tex: '-1' }]
      : [{ k: 0.5, tex: '\\dfrac{1}{2}' }, { k: -0.5, tex: '-\\dfrac{1}{2}' },
        { k: Math.sqrt(2) / 2, tex: '\\dfrac{\\sqrt{2}}{2}' }, { k: -Math.sqrt(3) / 2, tex: '-\\dfrac{\\sqrt{3}}{2}' },
        { k: Math.sqrt(3), tex: '\\sqrt{3}' }, { k: 0, tex: '0' }];
    var o = elige(opciones);
    if (nivel === 3 && fn !== 'tg' && Math.random() < 0.25) o = { k: 2, tex: '2' };  /* imposible */
    var Tr = S.solTrig(fn, o.k);
    var grados = Tr.enRango ? Tr.enRango.map(function (r) { return Math.round(r * 180 / PI * 100) / 100; }) : [];
    return {
      tipo: 'trig', nivel: nivel, modo: 'grados',
      tex: TXT[fn] + ' x = ' + o.tex,
      lista: Tr.imposible ? [] : grados,
      pista: 'Find the first-quadrant angle and then the other angles with the same ratio. ' +
        'Give the solutions in the first turn, in degrees.',
      resuelve: function () {
        var h = S.expr('Equation', TXT[fn] + ' x = ' + o.tex);
        if (Tr.imposible) {
          h += cadena([
            { rot: 'Range of the function', tex: '-1 \\leq ' + TXT[fn] + ' x \\leq 1', clase: 'eq-clave' },
            { rot: 'The requested value is outside the range', tex: '\\left|' + o.tex + '\\right| > 1' },
            { rot: 'Conclusion', tex: '\\text{there is no solution}', clase: 'eq-mal' }
          ]);
          return h;
        }
        h += famHTML(Tr);
        h += solsTabla(Tr, fn);
        h += circulo(Tr.enRango.map(function (a, i) {
          return { rad: a, col: i === 0 ? COL.azul : COL.naranja, rot: 'x_' + (i + 1) };
        }), { label: 'Solutions in the first turn', cap: 'Each solution in the first turn is a point on the unit circle.' });
        return h;
      }
    };
  }

  function genI1(nivel) {
    var a = noCero(nivel === 1 ? 1 : -6, 6), b = ri(-8, 8);
    var c = nivel === 1 ? 0 : noCero(-4, 4), d = ri(-8, 8);
    while (a === c) c = noCero(-5, 5);
    var rel = elige(['>', '<', '>=', '<=']);
    var Iz = S.pDe([fr(b), fr(a)]), De = S.pDe([fr(d), fr(c)]);
    var In = inecDe(Iz, De, rel);
    return {
      tipo: 'i1', nivel: nivel, modo: 'conj',
      tex: S.pTex(Iz) + ' ' + relTex(rel) + ' ' + S.pTex(De),
      conj: In.I.conj,
      pista: 'Move everything to one side and solve. If you divide by a negative number, flip the direction of the inequality.',
      resuelve: function () {
        var h = S.expr('Inequality', S.pTex(Iz) + ' ' + relTex(rel) + ' ' + S.pTex(De));
        var P = In.D, I = In.I;
        var pasos = [{ rot: 'Everything to the left-hand side', tex: S.pTex(P) + ' ' + relTex(rel) + ' 0' }];
        if (I.grado === 1) {
          pasos.push({ rot: 'I isolate the term with the unknown', tex: P[1].tex(true) + 'x ' + relTex(rel) + ' ' + P[0].opuesto().tex(true) });
          pasos.push({
            rot: I.giro ? 'I divide by a negative number: the direction flips' : 'I divide by a positive number: the direction is kept',
            tex: 'x ' + relTex(I.relFinal) + ' ' + I.x.tex(true), clase: I.giro ? 'eq-clave' : ''
          });
        } else {
          pasos.push({ rot: 'The unknown disappears', tex: I.conj.esTodo() ? '\\text{inequality always true}' : '\\text{inequality never true}', clase: 'eq-clave' });
        }
        pasos.push({ rot: 'Solution set', tex: I.conj.esVacio() ? '\\varnothing' : I.conj.tex(), clase: 'eq-bien' });
        h += cadena(pasos);
        h += rectaMulti([{ C: I.conj, rot: 'solution', col: COL.azul }], {});
        return h;
      }
    };
  }

  function genI2(nivel) {
    var r1 = ri(-5, 5), r2 = nivel === 1 ? ri(-5, 5) : ri(-7, 7);
    if (r1 > r2) { var t = r1; r1 = r2; r2 = t; }
    var a = nivel === 3 ? elige([1, 1, -1, 2]) : 1;
    var P = S.pEscala(S.pMult(S.pDe([fr(-r1), fr(1)]), S.pDe([fr(-r2), fr(1)])), fr(a));
    var rel = elige(['>', '<', '>=', '<=']);
    var T = S.tablaSignos(P, rel);
    return {
      tipo: 'i2', nivel: nivel, modo: 'conj',
      tex: S.pTex(P) + ' ' + relTex(rel) + ' 0',
      conj: T.conj,
      pista: 'Find the roots, draw the parabola taking into account the sign of $a$ and read off on which intervals ' +
        'the graph lies above or below the axis.',
      resuelve: function () {
        var h = S.expr('Inequality', S.pTex(P) + ' ' + relTex(rel) + ' 0');
        h += cadena([
          { rot: 'Roots of the polynomial', tex: T.ceros.length ? T.ceros.map(function (z) { return 'x = ' + z.tex; }).join(', \\quad ') : '\\text{has no real roots}' },
          { rot: 'Sign of the leading coefficient', tex: 'a = ' + S.pLider(P).tex(true) + (S.pLider(P).val() > 0 ? ' > 0 \\;\\text{(parabola opens upward)}' : ' < 0 \\;\\text{(parabola opens downward)}'), clase: 'eq-clave' },
          { rot: 'Solution set', tex: T.conj.esVacio() ? '\\varnothing' : T.conj.tex(), clase: 'eq-bien' }
        ]);
        h += S.tablaSignosHTML(T, S.pTex(P));
        h += rectaMulti([{ C: T.conj, rot: 'solution', col: COL.azul }], {});
        h += ejesAuto([{ f: function (x) { return S.pEvalNum(P, x); }, col: COL.azul, label: 'y = ' + S.pTex(P) }],
          r1 - 3, r2 + 3, { tope: 60 });
        return h;
      }
    };
  }

  /* Corrección de la respuesta escrita por el alumno. */
  function corrige(ej, txt) {
    var s = String(txt || '').trim();
    if (!s) return null;
    var vacio = /^((conjunto\s*)?vac[ií]o|sin\s*soluci[oó]n|no\s*tiene|ninguna|nada|(conjunt\s*)?buit|sense\s*soluci[oó]|no\s*t[eé]\s*soluci[oó]|cap|empty(\s*set)?|no\s*solution|none|\{\}|∅)$/i.test(s);
    if (ej.modo === 'conj') {
      var C = vacio ? Conj.vacio() : leeConj(s);
      if (!C) {
        return { ok: false, leido: null, msg: 'I couldn\'t read your answer. Write it as an interval, ' +
          'for example <code>(2,+inf)</code>, <code>[-1,3)</code>, <code>(-inf,0)u(4,+inf)</code>, or as ' +
          'inequality, <code>x&gt;2</code>. If there is no solution, write <code>empty</code>.' };
      }
      return { ok: mismoConj(C, ej.conj), leido: C.esVacio() ? '\\varnothing' : C.tex() };
    }
    if (vacio) return { ok: ej.lista.length === 0, leido: '\\varnothing' };
    var nums;
    try {
      nums = S.listaReales(s, 'your answer', 8).map(function (r) { return r.v; });
    } catch (e) {
      return { ok: false, leido: null, msg: 'I couldn\'t read your answer. Enter the values separated ' +
        'by spaces or commas, for example <code>-2 3</code> or <code>1/2</code>. If there is no solution, write <code>empty</code>.' };
    }
    var esperados = ej.lista.slice().sort(function (u, w) { return u - w; });
    var dados = nums.slice().sort(function (u, w) { return u - w; });
    var tol = ej.modo === 'grados' ? 0.6 : 1e-6;
    var ok = esperados.length === dados.length;
    if (ok) for (var i = 0; i < esperados.length; i++) if (Math.abs(esperados[i] - dados[i]) > tol) ok = false;
    return { ok: ok, leido: dados.length ? dados.map(function (x) { return S.kf(x, 4); }).join(',\\; ') : '\\varnothing' };
  }

  R.generaEjercicio = function (node) {
    var est = null, verSol = false, marcador = { bien: 0, total: 0 }, corregido = null;
    S.shell(node, 'Equation and inequality trainer',
      'Choose the type of exercise and the level, press <b>New exercise</b> and type your answer. ' +
      'Write numerical solutions separated by spaces (<code>-2 3</code>) and sets ' +
      'as intervals (<code>(2,+inf)</code>, <code>[-1,3)</code>, <code>(-inf,0)u(4,+inf)</code>) or as ' +
      'inequalities (<code>x&gt;2</code>). If there is no solution, write <code>empty</code>. ' +
      'For trigonometric equations, give the angles of the first turn in degrees.',
      [
        {
          id: 'tipo', label: 'Type', type: 'select', value: 'lin',
          options: Object.keys(TIPOS).map(function (k) { return { value: k, label: TIPOS[k] }; })
        },
        {
          id: 'nivel', label: 'Level', type: 'select', value: '1',
          options: [{ value: '1', label: '1 · basic' }, { value: '2', label: '2 · medium' }, { value: '3', label: '3 · advanced' }]
        },
        { id: 'resp', label: 'Your answer', type: 'text', value: '', place: 'type here', ancho: '13rem' },
        { id: 'bNuevo', type: 'button', label: 'New exercise', click: function (c) { est = null; verSol = false; corregido = null; c.resp.value = ''; } },
        { id: 'bVer', type: 'button', label: 'Show the solution', click: function () { verSol = true; } },
        {
          type: 'presets', list: [
            { label: 'First degree · level 1', apply: function (c) { c.tipo.value = 'lin'; c.nivel.value = '1'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Second degree · level 2', apply: function (c) { c.tipo.value = 'cuad'; c.nivel.value = '2'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Trigonometric · level 2', apply: function (c) { c.tipo.value = 'trig'; c.nivel.value = '2'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: '1st-degree inequality · level 2', apply: function (c) { c.tipo.value = 'i1'; c.nivel.value = '2'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: '2nd-degree inequality · level 3', apply: function (c) { c.tipo.value = 'i2'; c.nivel.value = '3'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Reset the score', apply: function (c) { marcador = { bien: 0, total: 0 }; est = null; verSol = false; corregido = null; c.resp.value = ''; } }
          ]
        }
      ],
      function (v) {
        var nivel = Number(v.nivel) || 1;
        var tipo = TIPOS[v.tipo] ? v.tipo : 'lin';
        if (!est || est.tipo !== tipo || est.nivel !== nivel) {
          est = generaEj(tipo, nivel);
          verSol = false; corregido = null;
        }
        var h = '<div class="ap-enun"><b>' + TIPOS[tipo] + ' · level ' + nivel + '</b><br>' +
          'Solve: ' + KD(est.tex) + '</div>';
        h += aviso('<b>What to find:</b> ' +
          (est.modo === 'conj' ? 'the solution set, written as an interval or as an inequality.'
            : est.modo === 'grados' ? 'the solutions in the first turn, in degrees and separated by spaces.'
              : 'all solutions, separated by spaces.'));

        var res = corrige(est, v.resp);
        if (res) {
          if (res.msg) {
            h += '<div class="eq-check"><div class="eq-check-caja eq-ko">' + res.msg + '</div></div>';
          } else {
            if (corregido !== res.ok) { marcador.total++; if (res.ok) marcador.bien++; corregido = res.ok; }
            h += cajas([{
              clase: res.ok ? 'eq-ok' : 'eq-ko',
              html: '<b>' + (res.ok ? 'Correct' : 'Not yet') + '</b><br>I have read ' + K(res.leido) + '<br>' +
                '<span class="ap-nota">' + (res.ok ? 'It matches the solution set.'
                  : 'Check the sign, the open or closed endpoints and whether any solution is missing.') + '</span>'
            }]);
          }
        } else {
          corregido = null;
          h += aviso('Type your answer in the box and it will be checked automatically. ' +
            '<b>Hint:</b> ' + est.pista);
        }
        if (verSol) {
          h += '<h5 class="ap-sub">Step-by-step solution</h5>';
          h += est.resuelve();
        }
        h += S.kvs(['Attempts: ' + marcador.total, 'Correct: ' + marcador.bien,
          'Percentage: ' + (marcador.total ? Math.round(100 * marcador.bien / marcador.total) : 0) + ' %']);
        return h;
      });
  };

  /* ==================================================================
     14 · autoevaluación final del tema
     ================================================================== */
  var QUIZ = [
    {
      p: 'Over all real numbers, the equation $\\sin x = \\dfrac{1}{2}$ has…',
      ops: ['two solutions', 'four solutions', 'infinitely many solutions'],
      ok: 2,
      expl: 'Trigonometric ratios are periodic: each solution in the first turn generates a whole family ' +
        'by adding $2k\\pi$. There are infinitely many solutions, although only two lie in $[0,2\\pi)$.'
    },
    {
      p: 'The equation $\\cos x = \\dfrac{3}{2}$...',
      ops: ['has two solutions', 'has no solution', 'has only one solution'],
      ok: 1,
      expl: 'The cosine of an angle is the x-coordinate of a point on the circle of radius 1, so ' +
        'it is always between $-1$ and $1$. Since $\\dfrac{3}{2} > 1$, no angle is possible.'
    },
    {
      p: 'The solutions of $\\cos x = 0$ in the first turn $[0,2\\pi)$ are...',
      ops: ['\\(0\\) and \\(\\pi\\)', '\\(\\pi/2\\) and \\(3\\pi/2\\)', 'only \\(\\pi/2\\)'],
      ok: 1,
      expl: 'The cosine is zero at the two points of the circle that lie on the vertical axis: ' +
        '$x = \\dfrac{\\pi}{2}$ and $x = \\dfrac{3\\pi}{2}$.'
    },
    {
      p: 'The family of solutions of $\\tan x = 1$ is…',
      ops: ['\\(\\pi/4 + 2k\\pi\\)', '\\(\\pi/4 + k\\pi\\)', '\\(\\pi/4 + 2k\\pi\\) and \\(3\\pi/4 + 2k\\pi\\)'],
      ok: 1,
      expl: 'The tangent has period $\\pi$, not $2\\pi$: that is why the solutions group into a single ' +
        'family with $+k\\pi$.'
    },
    {
      p: 'If $-2x > 6$, then...',
      ops: ['\\(x > -3\\)', '\\(x < -3\\)', '\\(x > 3\\)'],
      ok: 1,
      expl: 'Dividing both sides by $-2$, which is negative, flips the direction of the inequality: ' +
        'we get $x < -3$.'
    },
    {
      p: 'The solution set of $0\\cdot x > 5$ is...',
      ops: ['\\(\\mathbb{R}\\)', 'the empty set', '\\(x > 5\\)'],
      ok: 1,
      expl: 'When the unknown cancels we get $0 > 5$, which is false: no number satisfies it.'
    },
    {
      p: 'In the inequality $\\dfrac{x-1}{x+2} \\geq 0$, the value $x = -2$...',
      ops: ['belongs to the solution', 'does not belong, because it makes the denominator zero', 'belongs only if the inequality is not strict'],
      ok: 1,
      expl: 'At $x=-2$ the fraction does not exist. Poles are always excluded, even if the inequality allows ' +
        'equality; that is why they appear as open endpoints.'
    },
    {
      p: 'The solution set of $x^2 + 1 > 0$ is...',
      ops: ['\\(\\mathbb{R}\\)', 'the empty set', '\\((-1,1)\\)'],
      ok: 0,
      expl: 'The discriminant is negative and $a>0$: the parabola lies entirely above the axis, so the ' +
        'inequality always holds.'
    },
    {
      p: 'The solution set of $x^2 - 4 \\leq 0$ is...',
      ops: ['\\((-\\infty,-2] \\cup [2,+\\infty)\\)', '\\([-2,2]\\)', '\\((-2,2)\\)'],
      ok: 1,
      expl: 'The roots are $-2$ and $2$, and the parabola is below the axis between them. Since the ' +
        'inequality allows equality, the endpoints are included: $[-2,2]$.'
    },
    {
      p: 'The solution set of $|x-3| < 2$ is...',
      ops: ['\\((1,5)\\)', '\\((-\\infty,1) \\cup (5,+\\infty)\\)', '\\([1,5]\\)'],
      ok: 0,
      expl: 'It reads as a distance: the numbers whose distance from $3$ is less than $2$ form the ' +
        'open interval $(1,5)$, that is, $1 < x < 5$.'
    }
  ];

  /* Texto plano de cada opción, para los desplegables y para el enunciado. */
  function opcionTxt(t) {
    return t.replace(/\\\(|\\\)/g, '')
      .replace(/\\dfrac/g, '').replace(/\\pi/g, 'π').replace(/\\infty/g, '∞')
      .replace(/\\cup/g, '∪').replace(/\\mathbb/g, '').replace(/\\leq/g, '≤').replace(/\\geq/g, '≥')
      .replace(/[{}]/g, '').replace(/-/g, '−').replace(/\s+/g, ' ').trim();
  }
  QUIZ.forEach(function (q) { q.limpio = q.ops.map(opcionTxt); });

  R.autoevaluacion = function (node) {
    var verTodo = false;
    var campos = QUIZ.map(function (q, i) {
      var ops = [{ value: '', label: '— choose —' }];
      q.limpio.forEach(function (t, j) {
        ops.push({ value: String(j), label: String.fromCharCode(97 + j) + ') ' + t });
      });
      return { id: 'q' + i, label: 'Question ' + (i + 1), type: 'select', value: '', options: ops, ancho: '13rem' };
    });
    campos.push({ id: 'bVer', type: 'button', label: 'Show all answers with comments', click: function () { verTodo = true; } });
    campos.push({
      type: 'presets', list: [
        { label: 'Clear answers', apply: function (c) { verTodo = false; QUIZ.forEach(function (q, i) { c['q' + i].value = ''; }); } },
        { label: 'Hide comments', apply: function () { verTodo = false; } }
      ]
    });

    S.shell(node, 'Topic self-assessment',
      'Ten review questions on trigonometric equations and inequalities. Choose an answer in each ' +
      'drop-down list: feedback appears instantly. The button below shows all the comments; ' +
      'use it only after you have tried.',
      campos,
      function (v) {
        var bien = 0, contestadas = 0;
        var h = '';
        var filas = QUIZ.map(function (q, i) {
          var sel = v['q' + i];
          var elegida = sel === '' || sel === undefined ? null : Number(sel);
          var acierto = elegida === q.ok;
          if (elegida !== null) { contestadas++; if (acierto) bien++; }
          var enun = '<b>' + (i + 1) + '.</b> ' + q.p +
            '<div class="ap-nota">' + q.limpio.map(function (t, j) {
              return String.fromCharCode(97 + j) + ') ' + S.esc(t);
            }).join(' &nbsp;·&nbsp; ') + '</div>';
          var estado = elegida === null ? S.badge('unanswered', 'info')
            : acierto ? S.badge('correcta', 'si') : S.badge('incorrecta', 'no');
          var coment = (verTodo || (elegida !== null && !acierto))
            ? '<div class="ap-nota">' + (elegida !== null && !acierto
              ? 'The correct answer is <b>' + String.fromCharCode(97 + q.ok) + '</b>. ' : '') + q.expl + '</div>'
            : (elegida !== null && acierto ? '<div class="ap-nota">' + q.expl + '</div>' : '');
          return [enun, estado + coment];
        });
        h += S.tabla(['Question', 'Feedback'], filas, { thPrimera: false });
        var pct = contestadas ? Math.round(100 * bien / contestadas) : 0;
        h += S.resultado(bien + ' / ' + QUIZ.length, 'correct answers');
        h += S.kvs(['Answered: ' + contestadas + ' of ' + QUIZ.length, 'Correct: ' + bien,
          'Percentage of those answered: ' + pct + ' %']);
        h += aviso(contestadas < QUIZ.length
          ? 'You still have unanswered questions. No question needs long calculations: all of them can be ' +
            'answered by reasoning about the type of equation or inequality.'
          : (bien === QUIZ.length
            ? 'Test completed with no mistakes. Go to the exercise trainer and work on level 3.'
            : 'Review the sections for the questions you got wrong before moving on to the proposed exercises.'));
        return h;
      });
  };

  S.extraC = true;
  if (S.monta) S.monta();
})();
