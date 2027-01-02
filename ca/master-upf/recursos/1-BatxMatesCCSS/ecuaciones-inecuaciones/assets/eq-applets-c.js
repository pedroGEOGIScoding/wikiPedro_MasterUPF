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
  if (!S) { console.error('[equacions] eq-applets-c.js sense nucli'); return; }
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
      if (it.C.esVacio()) b += S.txt((mx + W) / 2, yy - 24, 'conjunt buit', { size: 19, fill: COL.rojo, weight: '700' });
      else if (it.C.esTodo()) b += S.txt((mx + W) / 2, yy - 26, 'tota la recta real', { size: 18, fill: COL.verde, weight: '700' });
      b += S.txt(mx - 42, yy + 7, S.esc(it.rot || ''), { size: 19, anchor: 'end', fill: '#263238', weight: '600' });
    });
    if (opts.titulo) b = S.txt(W / 2, 32, S.esc(opts.titulo), { size: Math.max(13, Math.min(21, Math.floor((W - 16) / (String(opts.titulo).length * 0.55)))), weight: '700', fill: COL.azulOsc }) + b;
    return S.svgWrap(b, W, H, opts.label || 'Conjunts solució sobre la recta real', opts.cap);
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
      label: opts.label || 'Gràfica', cap: opts.cap
    });
  }

  /* Lectura de una inecuación escrita en una línea: 2x-1>3 */
  function leeInec(t, nombre) {
    var s = String(t || '').trim()
      .replace(/≥/g, '>=').replace(/≤/g, '<=')
      .replace(/=>/g, '>=').replace(/=</g, '<=');
    if (!s) throw Error('Escriu una inequació completa, per exemple 2x-1>3.');
    var rel = null, pos = -1;
    ['>=', '<=', '>', '<'].some(function (r) {
      var k = s.indexOf(r);
      if (k > 0) { rel = r; pos = k; return true; }
      return false;
    });
    if (!rel) throw Error('Falta el signe de desigualtat a «' + s + '». Escriu >, <, >= o <=.');
    var izq = S.parsePol(s.slice(0, pos), 'x', (nombre || 'el primer membre'));
    var der = S.parsePol(s.slice(pos + rel.length), 'x', (nombre || 'el segon membre'));
    return { izq: izq, der: der, rel: rel, txt: s };
  }

  /* Inecuación de primer grado a partir de los dos miembros. */
  function inecDe(izq, der, rel) {
    var D = S.pRecorta(S.pResta(izq, der));
    var g = S.pGrado(D);
    if (g > 1) throw Error('En passar-ho tot a un membre queda un polinomi de grau ' + g +
      '. Aquesta inequació no és de primer grau: usa l\'applet de la taula de signes.');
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
    if (Math.abs(d % 90) < 1e-9) return 'sobre un eix';
    if (d < 90) return 'primer quadrant';
    if (d < 180) return 'segon quadrant';
    if (d < 270) return 'tercer quadrant';
    return 'quart quadrant';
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
    b += T(cx + Rr + 78, chico ? cy - 30 : cy - 14, 'eix del cosinus', { size: 17, fill: '#78909c', anchor: 'middle' });
    b += T(cx + 104, cy - Rr - 56, 'eix del sinus', { size: 17, fill: '#78909c' });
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
      b += T(cx + Rr + 66, cy + Rr + 56, 'recta tangent', { size: 15, fill: '#90a4ae' });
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
    return S.svgWrap(b, W, H, opts.label || 'Circumferència goniomètrica', opts.cap);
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
    return S.tabla(['Solució', 'En radians', 'En graus', 'Comprovació'], filas);
  }

  /* Resuelve  razón = valor  y devuelve el bloque completo de salida. */
  function bloqueElemental(fn, valorTex, valor, opts) {
    opts = opts || {};
    var Tr = S.solTrig(fn, valor);
    var h = '';
    if (Tr.imposible) {
      h += cadena([
        { rot: 'Equació', tex: TXT[fn] + ' x = ' + valorTex },
        { rot: 'Recorregut de la raó', tex: '-1 \\leq ' + TXT[fn] + ' x \\leq 1', clase: 'eq-clave' },
        { rot: 'Conclusió', tex: '\\left|' + valorTex + '\\right| > 1 \\;\\Longrightarrow\\; \\text{sense solució}', clase: 'eq-mal' }
      ]);
      h += '<p>' + S.badge('sense solució', 'no') + ' El sinus i el cosinus d\'un angle són coordenades d\'un punt de la ' +
        'circumferència de radi 1, així que mai no surten de l\'interval $[-1,1]$. La recta horitzontal ' +
        'd\'altura ' + K(valorTex) + ' no talla la corba.</p>';
      h += ejesAuto([
        { f: FUN[fn], col: COL.azul, label: 'y = \\operatorname{' + (fn === 'cos' ? 'cos' : 'sin') + '} x' },
        { f: function () { return valor; }, col: COL.rojo, dash: '7 5', label: 'y = ' + valorTex }
      ], 0, 2 * PI, { paso: 1, cap: 'La recta i la corba no es tallen: cap abscissa no compleix l\'equació.' });
      return h;
    }
    var base = Tr.base[0];
    var pasos = [{ rot: 'Equació elemental', tex: TXT[fn] + ' x = ' + valorTex }];
    if (fn === 'tg') {
      pasos.push({ rot: 'Angle base (arctangent)', tex: '\\alpha = \\operatorname{arctan}\\left(' + valorTex + '\\right) = ' + S.anguloTex(base) + ' = ' + S.gradTex(base) });
      pasos.push({ rot: 'La tangent es repeteix cada mitja volta', tex: 'x = ' + S.anguloTex(base) + ' + k\\pi, \\quad k \\in \\mathbb{Z}', clase: 'eq-clave' });
    } else if (fn === 'sen') {
      pasos.push({ rot: 'Angle base (arcsinus)', tex: '\\alpha = \\operatorname{arcsin}\\left(' + valorTex + '\\right) = ' + S.anguloTex(base) + ' = ' + S.gradTex(base) });
      pasos.push({ rot: 'Simetria respecte de l\'eix vertical', tex: '\\sin(\\pi - \\alpha) = \\sin\\alpha \\;\\Longrightarrow\\; x = ' + S.anguloTex(Tr.base[1]) });
      pasos.push({ rot: 'Dues famílies, període $2\\pi$', tex: 'x = ' + Tr.familia[0].tex + ' \\quad\\text{o}\\quad x = ' + Tr.familia[1].tex, clase: 'eq-clave' });
    } else {
      pasos.push({ rot: 'Angle base (arccosinus)', tex: '\\alpha = \\arccos\\left(' + valorTex + '\\right) = ' + S.anguloTex(base) + ' = ' + S.gradTex(base) });
      pasos.push({ rot: 'Simetria respecte de l\'eix horitzontal', tex: '\\cos(2\\pi - \\alpha) = \\cos\\alpha \\;\\Longrightarrow\\; x = ' + S.anguloTex(Tr.base[1]) });
      pasos.push({ rot: 'Dues famílies, període $2\\pi$', tex: 'x = ' + Tr.familia[0].tex + ' \\quad\\text{o}\\quad x = ' + Tr.familia[1].tex, clase: 'eq-clave' });
    }
    pasos.push({
      rot: 'Solucions del primer gir',
      tex: Tr.enRango.map(function (a) { return S.anguloTex(a); }).join(', \\quad ') || '\\varnothing',
      clase: 'eq-bien'
    });
    h += cadena(pasos);
    h += '<p><b>Famílies (totes les solucions):</b></p>' + famHTML(Tr);
    h += solsTabla(Tr, fn);
    h += circulo(Tr.enRango.map(function (a, i) {
      return { rad: a, rot: S.gradTex(a).replace('^{\\circ}', '°'), col: i === 0 ? COL.azul : COL.rojo };
    }), {
      proy: opts.proy !== false, tg: fn === 'tg',
      cap: 'Les solucions del primer gir, marcades sobre la circumferència. Cadascuna n\'arrossega infinites més, ' +
        'sumant voltes completes.'
    });
    if (fn !== 'tg') {
      h += ejesAuto([
        { f: FUN[fn], col: COL.azul, label: 'y = ' + TXT[fn] + ' x' },
        { f: function () { return valor; }, col: COL.rojo, dash: '7 5', label: 'y = ' + valorTex }
      ], 0, 2 * PI, {
        paso: 1,
        puntos: Tr.enRango.map(function (a) { return { x: a, y: valor, col: COL.verde }; }),
        cap: 'Resoldre l\'equació és tallar la corba amb la recta horitzontal d\'alçada ' + S.nc(valor, 3) + '.'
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
      { rot: 'Canvi de variable', tex: 't = ' + TXT[fn] + ' x \\;\\Longrightarrow\\; ' + S.pTex(S.pDe([c, b, a]), 't') + ' = 0' },
      {
        rot: 'Discriminant', tex: '\\Delta = ' + (Q.b < 0 ? '(' + Q.b + ')' : Q.b) + '^2 - 4\\cdot' + (Q.a < 0 ? '(' + Q.a + ')' : Q.a) + '\\cdot' + (Q.c < 0 ? '(' + Q.c + ')' : Q.c) + ' = ' + Q.disc,
        clase: Q.disc < 0 ? 'eq-mal' : 'eq-clave'
      }
    ]));
    if (Q.tipo === 'cap') {
      return h + '<p>' + S.badge('sense solució', 'no') + ' La quadràtica auxiliar no té arrels reals, ' +
        'així que no hi ha cap valor possible de ' + K(vt) + ' i l\'equació trigonomètrica no té solució.</p>';
    }
    if (Q.tipo === 'lineal') {
      if (Q.sol.tipo !== 'unica') {
        return h + '<p>' + S.badge('cas degenerat', 'avi') + ' Amb ' + K('a = 0') + ' i ' + K('b = 0') +
          ' no queda una equació en ' + K('t') + ': revisa els coeficients.</p>';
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
        fuera ? S.badge('es descarta', 'no') : S.badge('vàlida', 'si'),
        fuera ? 'És fora de l\'interval $[-1,1]$: cap angle no té aquesta raó.'
          : 'Dona lloc a una equació elemental ' + K(TXT[fn] + ' x = ' + r.tex()) + '.'
      ]);
      if (!fuera) validas.push(r);
    });
    h += S.tabla(['Arrel auxiliar', 'Valor aproximat', 'Filtre $-1 \\leq t \\leq 1$', 'Conseqüència'], filas);
    if (!validas.length) {
      return h + '<p>' + S.badge('sense solució', 'no') + ' Les dues arrels auxiliars queden fora del recorregut ' +
        'de la raó trigonomètrica: l\'equació no té solució.</p>';
    }
    var todas = [];
    validas.forEach(function (r, i) {
      var Tr = S.solTrig(fn, r.val());
      h += '<h5 class="eq-expr-lab">Equació elemental ' + (i + 1) + ': ' + K(TXT[fn] + ' x = ' + r.tex()) + '</h5>';
      h += famHTML(Tr);
      h += solsTabla(Tr, fn);
      Tr.enRango.forEach(function (a) { todas.push(a); });
    });
    todas = todas.filter(function (v, i, A) {
      return A.findIndex(function (w) { return Math.abs(w - v) < 1e-9; }) === i;
    }).sort(function (u, v) { return u - v; });
    h += S.expr('Totes les solucions del primer gir',
      todas.map(function (a) { return S.anguloTex(a); }).join(', \\quad ') || '\\varnothing');
    h += circulo(todas.map(function (a, i) {
      return { rad: a, rot: S.gradTex(a).replace('^{\\circ}', '°'), col: [COL.azul, COL.rojo, COL.verde, COL.morado][i % 4] };
    }), { proy: false, cap: 'Les ' + todas.length + ' solucions de l\'interval $[0,2\\pi)$ sobre la circumferència.' });
    return h;
  }

  /* ==================================================================
     1 · circunferencia goniométrica interactiva
     ================================================================== */
  R.circunGonio = function (node) {
    S.shell(node, 'Circumferència goniomètrica i raons de l\'angle',
      'Mou el lliscador de l\'angle (en graus) i observa el punt que recorre la circumferència de radi 1. ' +
      'L\'abscissa del punt és el <code>cosinus</code>, l\'ordenada és el <code>sinus</code> i la tangent es llegeix ' +
      'sobre la recta vertical <code>x = 1</code>. Els botons d\'escenari porten directament a angles notables ' +
      'com <code>30</code>, <code>135</code> o <code>240</code>.',
      [
        { id: 'g', label: 'Angle en graus', type: 'range', min: 0, max: 360, step: 1, value: 30 },
        { id: 'proy', label: 'Mostra les projeccions', type: 'check', value: true },
        { id: 'tg', label: 'Mostra la tangent', type: 'check', value: true },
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
        var g = S.real(v.g, 0, 360, 'L\'angle');
        var rad = g * PI / 180;
        var ex = razonesTex(g);
        var sn = Math.sin(rad), cs = Math.cos(rad), tg = Math.cos(rad) === 0 ? null : Math.tan(rad);
        if (Math.abs(Math.cos(rad)) < 1e-12) tg = null;
        var h = '';
        h += S.kvs([
          'Angle: ' + K(S.etq(g, 0).replace('−', '-') + '^{\\circ}'),
          'En radians: ' + K(ex ? S.anguloTex(rad) : S.kf(rad, 4) + '\\ \\text{rad}'),
          'Posició: ' + cuadranteTxt(g),
          'Punt: ' + K('P\\left(' + S.kf(cs, 3) + ',\\; ' + S.kf(sn, 3) + '\\right)')
        ]);
        h += S.tabla(['Raó', 'Valor exacte', 'Valor aproximat', 'Signe'], [
          [K(TXT.sen + ' ' + (ex ? S.anguloTex(rad) : 'x')), K(ex ? ex.sen : S.kf(sn, 4)), K(S.kf(sn, 4)),
            sn > 1e-12 ? S.badge('positiu', 'si') : (sn < -1e-12 ? S.badge('negatiu', 'no') : S.badge('nul', 'info'))],
          [K(TXT.cos + ' ' + (ex ? S.anguloTex(rad) : 'x')), K(ex ? ex.cos : S.kf(cs, 4)), K(S.kf(cs, 4)),
            cs > 1e-12 ? S.badge('positiu', 'si') : (cs < -1e-12 ? S.badge('negatiu', 'no') : S.badge('nul', 'info'))],
          [K(TXT.tg + ' ' + (ex ? S.anguloTex(rad) : 'x')),
            tg === null ? 'no existeix' : K(ex && ex.tg ? ex.tg : S.kf(tg, 4)),
            tg === null ? 'no existeix' : K(S.kf(tg, 4)),
            tg === null ? S.badge('no definida', 'avi')
              : (tg > 0 ? S.badge('positiu', 'si') : (tg < 0 ? S.badge('negatiu', 'no') : S.badge('nul', 'info')))]
        ]);
        if (tg === null) {
          h += aviso('A ' + K('90^{\\circ}') + ' i en ' + K('270^{\\circ}') + ' el cosinus val $0$, i la tangent, ' +
            'que és el quocient $\\dfrac{\\sin x}{\\cos x}$, no està definida. La recta que conté el radi ' +
            'és paral·lela a la recta tangent i no la talla.');
        }
        h += S.expr('Relació fonamental, comprovada amb aquests valors',
          '\\sin^2 x + \\cos^2 x = ' + S.kf(sn * sn, 4) + ' + ' + S.kf(cs * cs, 4) + ' = ' + S.kf(sn * sn + cs * cs, 4));
        h += circulo([{ rad: rad, rot: S.etq(g, 0) + '°', col: COL.azul }], {
          proy: v.proy, tg: v.tg,
          cap: 'El radi de la circumferència val 1. Per això el sinus i el cosinus són directament les coordenades del punt, ' +
            'i per això cap dels dos pot passar d\'1 ni baixar de −1.'
        });
        h += S.leyenda([[COL.naranja, 'cosinus: projecció sobre l\'eix horitzontal'],
          [COL.verde, 'sinus: projecció sobre l\'eix vertical'],
          [COL.morado, 'tangent: mesura sobre la recta x = 1']]);
        return h;
      });
  };

  /* ==================================================================
     2 · resolutor de sen x = k, cos x = k, tg x = k
     ================================================================== */
  R.trigElemental = function (node) {
    S.shell(node, 'Equacions elementals: sin x = k, cos x = k, tan x = k',
      'Tria la raó i escriu el valor de <code>k</code>. Admet enters, decimals amb coma (<code>0,5</code>), ' +
      'fraccions (<code>1/2</code>), arrels (<code>sqrt3/2</code>, <code>raiz(2)/2</code>) i valors impossibles ' +
      'com <code>2</code> perquè vegis què passa quan <code>|k| &gt; 1</code>.',
      [
        {
          id: 'fn', label: 'Raó trigonomètrica', type: 'select', value: 'sen',
          options: [{ value: 'sen', label: 'sinus' }, { value: 'cos', label: 'cosinus' }, { value: 'tg', label: 'tangent' }]
        },
        { id: 'k', label: 'Valor de k', type: 'text', value: '1/2', ancho: '10rem' },
        {
          type: 'presets', list: [
            { label: 'sin x = 1/2', apply: function (c) { c.fn.value = 'sen'; c.k.value = '1/2'; } },
            { label: 'cos x = √3/2', apply: function (c) { c.fn.value = 'cos'; c.k.value = 'sqrt3/2'; } },
            { label: 'sin x = −1', apply: function (c) { c.fn.value = 'sen'; c.k.value = '-1'; } },
            { label: 'cos x = 0', apply: function (c) { c.fn.value = 'cos'; c.k.value = '0'; } },
            { label: 'tan x = 1', apply: function (c) { c.fn.value = 'tg'; c.k.value = '1'; } },
            { label: 'tan x = −√3', apply: function (c) { c.fn.value = 'tg'; c.k.value = '-sqrt3'; } },
            { label: 'sin x = 2 (impossible)', apply: function (c) { c.fn.value = 'sen'; c.k.value = '2'; } },
            { label: 'cos x = 0,4', apply: function (c) { c.fn.value = 'cos'; c.k.value = '0,4'; } }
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
    S.shell(node, 'Equació trigonomètrica reduïble a una quadràtica',
      'Resol <code>a·r² + b·r + c = 0</code>, on <code>r</code> és la raó triada. Escriu els coeficients ' +
      'com a enters o fraccions: <code>2</code>, <code>-1</code>, <code>3/2</code>. Prova també els casos en els quals ' +
      'una arrel surt de l\'interval <code>[-1,1]</code> i cal descartar-la.',
      [
        {
          id: 'fn', label: 'Raó', type: 'select', value: 'sen',
          options: [{ value: 'sen', label: 'sinus' }, { value: 'cos', label: 'cosinus' }]
        },
        { id: 'a', label: 'Coeficient a', type: 'text', value: '2', ancho: '8rem' },
        { id: 'b', label: 'Coeficient b', type: 'text', value: '-1', ancho: '8rem' },
        { id: 'c', label: 'Coeficient c', type: 'text', value: '-1', ancho: '8rem' },
        {
          type: 'presets', list: [
            { label: '2sin²x − sin x − 1 = 0', apply: function (c) { c.fn.value = 'sen'; c.a.value = '2'; c.b.value = '-1'; c.c.value = '-1'; } },
            { label: '2cos²x − 3cos x + 1 = 0', apply: function (c) { c.fn.value = 'cos'; c.a.value = '2'; c.b.value = '-3'; c.c.value = '1'; } },
            { label: 'sin²x − 1 = 0', apply: function (c) { c.fn.value = 'sen'; c.a.value = '1'; c.b.value = '0'; c.c.value = '-1'; } },
            { label: 'cos²x + cos x = 0', apply: function (c) { c.fn.value = 'cos'; c.a.value = '1'; c.b.value = '1'; c.c.value = '0'; } },
            { label: 'sin²x − 4 = 0 (arrels fora)', apply: function (c) { c.fn.value = 'sen'; c.a.value = '1'; c.b.value = '0'; c.c.value = '-4'; } },
            { label: '2cos²x + 3cos x + 4 = 0 (Δ < 0)', apply: function (c) { c.fn.value = 'cos'; c.a.value = '2'; c.b.value = '3'; c.c.value = '4'; } },
            { label: '4sin²x − 3 = 0', apply: function (c) { c.fn.value = 'sen'; c.a.value = '4'; c.b.value = '0'; c.c.value = '-3'; } }
          ]
        }
      ],
      function (v) {
        var fn = v.fn === 'cos' ? 'cos' : 'sen';
        var a = S.fraccionTxt(v.a, 'El coeficient a');
        var b = S.fraccionTxt(v.b, 'El coeficient b');
        var c = S.fraccionTxt(v.c, 'El coeficient c');
        if (a.n === 0n && b.n === 0n) throw Error('Amb a = 0 i b = 0 no hi ha equació: posa algun coeficient diferent de 0.');
        var pot = TXT[fn] + '^{2} x';
        var izq = S.pTex(S.pDe([c, b, a]), 't')
          .replace(/t\^\{2\}/g, pot).replace(/([^a-zA-Z])t/g, '$1' + TXT[fn] + ' x').replace(/^t/, TXT[fn] + ' x');
        return bloqueCuadEnT(a, b, c, fn, [{ rot: 'Equació de partida', tex: izq + ' = 0' }]);
      });
  };

  /* ==================================================================
     4 · ecuaciones que se reducen con identidades
     ================================================================== */
  R.trigIdentidad = function (node) {
    S.shell(node, 'Reduir amb identitats: sin² + cos² = 1 i l\'angle doble',
      'Cada tipus barreja dues raons diferents i cal unificar-les amb una identitat abans de resoldre. ' +
      'Escriu els coeficients com a enters o fraccions (<code>2</code>, <code>-3</code>, <code>1/2</code>) ' +
      'i usa els escenaris per veure els casos típics d\'examen.',
      [
        {
          id: 'tipo', label: 'Tipus d\'equació', type: 'select', value: 'sen2',
          options: [
            { value: 'sen2', label: 'a·sin²x + b·cos x + c = 0' },
            { value: 'cos2', label: 'a·cos²x + b·sin x + c = 0' },
            { value: 'dobleCos', label: 'a·cos 2x + b·cos x + c = 0' },
            { value: 'dobleSen', label: 'a·sin 2x + b·sin x = 0' }
          ]
        },
        { id: 'a', label: 'Coeficient a', type: 'text', value: '2', ancho: '8rem' },
        { id: 'b', label: 'Coeficient b', type: 'text', value: '1', ancho: '8rem' },
        { id: 'c', label: 'Coeficient c', type: 'text', value: '-1', ancho: '8rem' },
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
        var a = S.fraccionTxt(v.a, 'El coeficient a');
        var b = S.fraccionTxt(v.b, 'El coeficient b');
        var c = S.fraccionTxt(v.c, 'El coeficient c');
        var uno = fr(1), h = '';
        if (v.tipo === 'sen2' || v.tipo === 'cos2') {
          var esSen = v.tipo === 'sen2';
          var cuadrada = esSen ? 'sen' : 'cos';       /* la que está al cuadrado */
          var lineal = esSen ? 'cos' : 'sen';         /* la que aparece en grado 1 */
          if (a.n === 0n) throw Error('Amb a = 0 no hi ha terme al quadrat: l\'equació ja és elemental, usa l\'applet anterior.');
          /* a(1 - u²) + b·u + c = 0  ->  -a u² + b u + (a+c) = 0 */
          var A2 = a.opuesto(), B2 = b, C2 = a.mas(c);
          var cab = [
            { rot: 'Equació de partida', tex: sumaTex([[a, TXT[cuadrada] + '^{2} x'], [b, TXT[lineal] + ' x'], [c]]) + ' = 0' },
            { rot: 'Identitat fonamental', tex: '\\sin^{2} x + \\cos^{2} x = 1 \\;\\Longrightarrow\\; ' + TXT[cuadrada] + '^{2} x = 1 - ' + TXT[lineal] + '^{2} x', clase: 'eq-clave' },
            { rot: 'Substituint, tot queda en ' + (lineal === 'sen' ? 'sinus' : 'cosinus'), tex: sumaTex([[A2, TXT[lineal] + '^{2} x'], [B2, TXT[lineal] + ' x'], [C2]]) + ' = 0' }
          ];
          h += bloqueCuadEnT(A2, B2, C2, lineal, cab);
          h += aviso('Fixa\'t en l\'ordre: <b>primer</b> s\'unifiquen les raons amb la identitat i <b>després</b> ' +
            'es fa el canvi de variable. Si intentes resoldre amb dues raons diferents alhora, no hi ha cap ' +
            'quadràtica que resoldre.');
          return h;
        }
        if (v.tipo === 'dobleCos') {
          if (a.n === 0n) throw Error('Amb a = 0 desapareix l\'angle doble: tria un altre coeficient o un altre tipus.');
          /* a(2cos²x - 1) + b cos x + c = 0  ->  2a cos² + b cos + (c - a) = 0 */
          var A3 = a.por(fr(2)), B3 = b, C3 = c.menos(a);
          var cab3 = [
            { rot: 'Equació de partida', tex: sumaTex([[a, '\\cos 2x'], [b, '\\cos x'], [c]]) + ' = 0' },
            { rot: 'Fórmula de l\'angle doble', tex: '\\cos 2x = \\cos^{2} x - \\sin^{2} x = 2\\cos^{2} x - 1', clase: 'eq-clave' },
            { rot: 'Substituint, tot queda en cosinus', tex: sumaTex([[A3, '\\cos^{2} x'], [B3, '\\cos x'], [C3]]) + ' = 0' }
          ];
          h += bloqueCuadEnT(A3, B3, C3, 'cos', cab3);
          h += aviso('La fórmula $\\cos 2x = 2\\cos^{2}x - 1$ és la versió de la identitat de l\'angle doble que deixa ' +
            'tot en cosinus; la versió $\\cos 2x = 1 - 2\\sin^{2}x$ ho deixa tot en sinus. Es tria la que ' +
            'coincideix amb l\'altra raó de l\'equació.');
          return h;
        }
        /* dobleSen:  a·sen 2x + b·sen x = 0  ->  sen x (2a cos x + b) = 0 */
        if (a.n === 0n) throw Error('Amb a = 0 no hi ha cap angle doble que transformar.');
        h += cadena([
          { rot: 'Equació de partida', tex: sumaTex([[a, '\\sin 2x'], [b, '\\sin x']]) + ' = 0' },
          { rot: 'Angle doble del sinus', tex: '\\sin 2x = 2\\sin x \\cos x', clase: 'eq-clave' },
          { rot: 'Substituint', tex: sumaTex([[a.por(fr(2)), '\\sin x \\cos x'], [b, '\\sin x']]) + ' = 0' },
          { rot: 'Factor comú (no divideixis mai per sin x)', tex: '\\sin x \\left(' + sumaTex([[a.por(fr(2)), '\\cos x'], [b]]) + '\\right) = 0', clase: 'eq-clave' }
        ]);
        h += aviso('<b>Aquí hi ha l\'error clàssic:</b> dividir els dos membres entre $\\sin x$. ' +
          'En fer-ho es perden totes les solucions amb $\\sin x = 0$, perquè només es pot dividir ' +
          'entre una quantitat diferent de zero. Es treu factor comú i s\'iguala a zero cada factor per separat.');
        var todas = [];
        h += '<h5 class="eq-expr-lab">Primer factor: ' + K('\\sin x = 0') + '</h5>';
        var T1 = S.solTrig('sen', 0);
        h += famHTML(T1) + solsTabla(T1, 'sen');
        T1.enRango.forEach(function (x) { todas.push(x); });
        var kc = b.opuesto().entre(a.por(fr(2)));
        h += '<h5 class="eq-expr-lab">Segon factor: ' + K('\\cos x = ' + kc.tex(true)) + '</h5>';
        if (Math.abs(kc.val()) > 1) {
          h += '<p>' + S.badge('sense solució', 'no') + ' El valor ' + K(kc.tex(true)) + ' és fora de $[-1,1]$: ' +
            'aquest factor no aporta cap solució.</p>';
        } else {
          var T2 = S.solTrig('cos', kc.val());
          h += famHTML(T2) + solsTabla(T2, 'cos');
          T2.enRango.forEach(function (x) { todas.push(x); });
        }
        todas = todas.filter(function (x, i, A) {
          return A.findIndex(function (y) { return Math.abs(x - y) < 1e-9; }) === i;
        }).sort(function (u, v2) { return u - v2; });
        h += S.expr('Totes les solucions del primer gir',
          todas.map(function (x) { return S.anguloTex(x); }).join(', \\quad ') || '\\varnothing');
        h += circulo(todas.map(function (x, i) {
          return { rad: x, rot: S.gradTex(x).replace('^{\\circ}', '°'), col: [COL.azul, COL.rojo, COL.verde, COL.morado, COL.naranja][i % 5] };
        }), { proy: false, cap: 'Reunió de les solucions dels dos factors.' });
        return h;
      });
  };

  /* ==================================================================
     5 · laboratorio de propiedades de las desigualdades
     ================================================================== */
  R.desigLab = function (node) {
    var OPS = {
      mas: { et: 'sumar c als dos membres', f: function (x, c) { return x + c; }, giro: false, regla: 'a < b \\;\\Longrightarrow\\; a + c < b + c' },
      menos: { et: 'restar c als dos membres', f: function (x, c) { return x - c; }, giro: false, regla: 'a < b \\;\\Longrightarrow\\; a - c < b - c' },
      por: { et: 'multiplicar els dos membres per c', f: function (x, c) { return x * c; }, giro: null, regla: 'a < b,\\; c > 0 \\;\\Longrightarrow\\; ac < bc \\\\ a < b,\\; c < 0 \\;\\Longrightarrow\\; ac > bc' },
      entre: { et: 'dividir els dos membres entre c', f: function (x, c) { return x / c; }, giro: null, regla: 'a < b,\\; c > 0 \\;\\Longrightarrow\\; \\dfrac{a}{c} < \\dfrac{b}{c} \\\\[4pt] a < b,\\; c < 0 \\;\\Longrightarrow\\; \\dfrac{a}{c} > \\dfrac{b}{c}' },
      opuesto: { et: 'canviar de signe (multiplicar per −1)', f: function (x) { return -x; }, giro: true, regla: 'a < b \\;\\Longrightarrow\\; -a > -b' },
      inverso: { et: 'prendre l\'invers de cada membre', f: function (x) { return 1 / x; }, giro: null, regla: '0 < a < b \\;\\Longrightarrow\\; \\dfrac{1}{a} > \\dfrac{1}{b}' },
      cuadrado: { et: 'elevar al quadrat cada membre', f: function (x) { return x * x; }, giro: null, regla: '0 \\leq a < b \\;\\Longrightarrow\\; a^{2} < b^{2}' }
    };
    S.shell(node, 'Laboratori de propietats de les desigualtats',
      'Tria dos nombres amb <code>a &lt; b</code>, aplica una operació als dos membres i observa si la ' +
      'desigualtat continua sent certa o si el sentit ha canviat. Els nombres s\'escriuen amb coma decimal: ' +
      '<code>-2,5</code>, <code>3</code>, <code>0,5</code>.',
      [
        { id: 'a', label: 'Primer nombre a', type: 'text', value: '-3', ancho: '8rem' },
        { id: 'b', label: 'Segon nombre b', type: 'text', value: '5', ancho: '8rem' },
        {
          id: 'op', label: 'Operació', type: 'select', value: 'por',
          options: Object.keys(OPS).map(function (k) { return { value: k, label: OPS[k].et }; })
        },
        { id: 'c', label: 'Valor de c', type: 'text', value: '-2', ancho: '8rem' },
        {
          type: 'presets', list: [
            { label: 'multiplicar per −2', apply: function (c) { c.a.value = '-3'; c.b.value = '5'; c.op.value = 'por'; c.c.value = '-2'; } },
            { label: 'multiplicar per 3', apply: function (c) { c.a.value = '-3'; c.b.value = '5'; c.op.value = 'por'; c.c.value = '3'; } },
            { label: 'dividir entre −4', apply: function (c) { c.a.value = '-8'; c.b.value = '12'; c.op.value = 'entre'; c.c.value = '-4'; } },
            { label: 'sumar −7', apply: function (c) { c.a.value = '2'; c.b.value = '6'; c.op.value = 'mas'; c.c.value = '-7'; } },
            { label: 'canviar de signe', apply: function (c) { c.a.value = '1'; c.b.value = '4'; c.op.value = 'opuesto'; c.c.value = '1'; } },
            { label: 'quadrat amb negatius', apply: function (c) { c.a.value = '-5'; c.b.value = '2'; c.op.value = 'cuadrado'; c.c.value = '1'; } },
            { label: 'inversos de positius', apply: function (c) { c.a.value = '2'; c.b.value = '5'; c.op.value = 'inverso'; c.c.value = '1'; } },
            { label: 'multiplicar per 0', apply: function (c) { c.a.value = '-3'; c.b.value = '5'; c.op.value = 'por'; c.c.value = '0'; } }
          ]
        }
      ],
      function (v) {
        var a = S.real(v.a, undefined, undefined, 'El nombre a');
        var b = S.real(v.b, undefined, undefined, 'El nombre b');
        var c = S.real(v.c, undefined, undefined, 'El valor de c');
        var op = OPS[v.op] ? v.op : 'por';
        if (a === b) throw Error('Tria dos nombres diferents: amb a = b no hi ha desigualtat que estudiar.');
        var lo = Math.min(a, b), hi = Math.max(a, b);
        if (op === 'entre' && c === 0) throw Error('No es pot dividir entre 0. Tria un altre valor de c.');
        if (op === 'inverso' && (lo === 0 || hi === 0)) throw Error('L\'invers de 0 no existeix. Tria nombres diferents de 0.');
        var A = OPS[op].f(lo, c), B = OPS[op].f(hi, c);
        var h = '';
        h += cadena([
          { rot: 'Desigualtat de partida', tex: S.kf(lo, 3) + ' < ' + S.kf(hi, 3) + ' \\quad\\text{(CERTA)}' },
          { rot: 'Operació aplicada als dos membres', tex: '\\text{' + {mas: 'sumar', menos: 'restar', por: 'multiplicar per', entre: 'dividir entre', opuesto: 'canviar de signe', inverso: 'calcular l’invers', cuadrado: 'elevar al quadrat'}[op] + '}' +
              (op === 'opuesto' ? '\\;(\\cdot(-1))' : '') + (['mas', 'menos', 'por', 'entre'].indexOf(op) >= 0 ? '\\; ' + (c < 0 ? '(' + S.kf(c, 3) + ')' : S.kf(c, 3)) : ''), clase: 'eq-clave' },
          {
            rot: 'Resultat', tex: S.kf(A, 4) + (A < B ? ' < ' : (A > B ? ' > ' : ' = ')) + S.kf(B, 4),
            clase: A < B ? 'eq-bien' : (A > B ? 'eq-mal' : 'eq-clave')
          }
        ]);
        var estado;
        if (A === B) estado = S.badge('la desigualtat s\'ha destruït', 'avi') +
          ' Els dos membres han quedat iguals: multiplicar per $0$ converteix qualsevol desigualtat en una igualtat, ' +
          'i per això <b>mai</b> es pot multiplicar una inequació per una expressió que pugui valer zero.';
        else if (A < B) estado = S.badge('mateix sentit', 'si') + ' L\'ordre es conserva: l\'operació és creixent en aquest cas.';
        else estado = S.badge('el sentit ha girat', 'no') + ' L\'ordre s\'inverteix: l\'operació és decreixent en aquest cas.';
        h += cajas([
          { clase: A < B ? 'eq-ok' : (A > B ? 'eq-ko' : ''), html: '<b>Lectura de l\'experiment</b><br>' + estado },
          { html: '<b>Regla general</b><br>' + KD('\\begin{gathered}' + OPS[op].regla + '\\end{gathered}') }
        ]);
        if (op === 'cuadrado' && lo < 0) {
          h += aviso('El quadrat només respecta l\'ordre quan els dos nombres són positius. Amb negatius ' +
            'pel mig no hi ha regla fixa: per això una inequació <b>no</b> es pot elevar al quadrat sense discutir signes.');
        }
        if (op === 'inverso' && lo * hi < 0) {
          h += aviso('Quan $a$ i $b$ tenen signes diferents, passar a l\'invers no inverteix ni conserva l\'ordre ' +
            'de manera previsible: hi ha un salt en $0$. És el mateix motiu pel qual en les inequacions racionals ' +
            'no es pot multiplicar en creu.');
        }
        h += rectaMulti([
          { C: Conj.puntos([lo, hi]), rot: 'antes', col: COL.gris },
          { C: Conj.puntos([A, B]), rot: 'després', col: A < B ? COL.verde : COL.rojo }
        ], {
          marcas: [0], titulo: 'Posició dels dos números abans i després de l\'operació',
          cap: 'Si el punt que estava a l\'esquerra passa a estar a la dreta, el sentit de la desigualtat ha girat.'
        });
        h += S.expr('Justificació de la regla del signe negatiu',
          '\\begin{gathered} a < b \\iff b - a > 0 \\\\ \\overset{c<0}{\\iff} c\\,(b-a) < 0 \\\\ \\iff cb - ca < 0 \\iff ca > cb \\end{gathered}');
        return h;
      });
  };

  /* ==================================================================
     6 · resolutor de inecuaciones de primer grado
     ================================================================== */
  R.inecPrimerGrado = function (node) {
    S.shell(node, 'Inequació de primer grau pas a pas',
      'Escriu la inequació completa en una sola casella, amb <code>&gt;</code>, <code>&lt;</code>, <code>&gt;=</code> ' +
      'o <code>&lt;=</code>. S\'admeten parèntesis i denominadors: <code>3x-5&gt;x+7</code>, ' +
      '<code>2(x-1)&lt;=5x+4</code>, <code>x/2-1&gt;=x/3</code>.',
      [
        { id: 'ine', label: 'Inequació', type: 'text', value: '3x-5>x+7', ancho: '22rem' },
        { id: 'graf', label: 'Mostra la interpretació gràfica', type: 'check', value: true },
        {
          type: 'presets', list: [
            { label: '3x−5 > x+7', apply: function (c) { c.ine.value = '3x-5>x+7'; } },
            { label: '2(x−1) ≤ 5x+4', apply: function (c) { c.ine.value = '2(x-1)<=5x+4'; } },
            { label: '−2x+6 > 0 (canvi de sentit)', apply: function (c) { c.ine.value = '-2x+6>0'; } },
            { label: 'x/2−1 ≥ x/3', apply: function (c) { c.ine.value = 'x/2-1>=x/3'; } },
            { label: '2x+1 > 2x (sempre)', apply: function (c) { c.ine.value = '2x+1>2x'; } },
            { label: '2x+1 < 2x (mai)', apply: function (c) { c.ine.value = '2x+1<2x'; } },
            { label: '5(x−2) ≤ 5x−10', apply: function (c) { c.ine.value = '5(x-2)<=5x-10'; } }
          ]
        }
      ],
      function (v) {
        var L = leeInec(v.ine);
        var E = inecDe(L.izq, L.der, L.rel);
        var I = E.I, h = '';
        var pasos = [
          { rot: 'Inequació de partida', tex: S.pTex(L.izq) + ' ' + relTex(L.rel) + ' ' + S.pTex(L.der) },
          { rot: 'Tot a un membre (transposició)', tex: S.pTex(E.D) + ' ' + relTex(L.rel) + ' 0' }
        ];
        if (E.grado <= 0) {
          pasos.push({
            rot: 'Ha desaparegut la incògnita', tex: S.pTex(E.D) + ' ' + relTex(L.rel) + ' 0',
            clase: 'eq-clave'
          });
          pasos.push({
            rot: 'Conjunt solució', tex: I.conj.esTodo() ? 'x \\in \\mathbb{R}' : '\\varnothing',
            clase: I.conj.esTodo() ? 'eq-bien' : 'eq-mal'
          });
          h += cadena(pasos);
          h += '<p>' + (I.conj.esTodo()
            ? S.badge('es compleix sempre', 'si') + ' La desigualtat numèrica que queda és certa, i no depèn de $x$: ' +
              'qualsevol nombre real és solució. El conjunt solució és tota la recta.'
            : S.badge('no es compleix mai', 'no') + ' La desigualtat numèrica que queda és falsa, i tampoc no depèn de $x$: ' +
              'no hi ha cap valor que la compleixi. El conjunt solució és buit.') + '</p>';
          h += rectaMulti([{ C: I.conj, rot: 'solució', col: I.conj.esTodo() ? COL.verde : COL.rojo }],
            { marcas: [-3, 3], cap: 'Cas degenerat: la inequació no separa la recta en dues parts.' });
          return h;
        }
        var a = E.a, b = E.b;
        pasos.push({ rot: 'Coeficient de la incògnita', tex: 'a = ' + a.tex(true) + ', \\quad b = ' + b.tex(true) });
        if (I.giro) {
          pasos.push({
            rot: 'En dividir entre un nombre negatiu, el sentit s\'inverteix',
            tex: 'x ' + relTex(I.relFinal) + ' \\dfrac{' + b.opuesto().tex(true) + '}{' + a.tex(true) + '} = ' + I.x.tex(true),
            clase: 'eq-clave'
          });
        } else {
          pasos.push({
            rot: 'Es divideix entre un nombre positiu: el sentit es manté',
            tex: 'x ' + relTex(I.relFinal) + ' ' + I.x.tex(true)
          });
        }
        pasos.push({ rot: 'Conjunt solució', tex: I.conj.tex(), clase: 'eq-bien' });
        h += cadena(pasos);
        h += S.kvs([
          'Amb desigualtats: ' + K(I.conj.desig('x')),
          'Amb intervals: ' + K(I.conj.tex()),
          'Frontera: ' + K('x = ' + I.x.tex(true)),
          I.giro ? S.badge('el sentit gira', 'no') : S.badge('el sentit es manté', 'si'),
          RELS[L.rel].cerrada ? 'Extrem ' + S.badge('inclòs', 'si') : 'Extrem ' + S.badge('exclòs', 'no')
        ]);
        var xv = I.frontera;
        var muestra = [xv - 2, xv - 0.5, xv, xv + 0.5, xv + 2];
        h += S.tabla(['Valor de prova', 'Primer membre', 'Segon membre', 'Es compleix?'],
          muestra.map(function (x) {
            var li = S.pEvalNum(L.izq, x), ld = S.pEvalNum(L.der, x);
            var ok = RELS[L.rel].ok(li - ld) || (RELS[L.rel].cerrada && Math.abs(li - ld) < 1e-12);
            return [K('x = ' + S.kf(x, 3)), K(S.kf(li, 3)), K(S.kf(ld, 3)), ok ? S.badge('sí', 'si') : S.badge('no', 'no')];
          }));
        h += rectaMulti([{ C: I.conj, rot: 'solució', col: COL.azul }], {
          marcas: [0], cap: 'Cercle ple: l\'extrem pertany al conjunt. Cercle buit: no hi pertany.'
        });
        if (v.graf) {
          var af = a.val(), bf = b.val();
          h += ejesAuto([
            { f: function (x) { return af * x + bf; }, col: COL.azul, label: 'y = ' + S.pTex(E.D) },
            { f: function () { return 0; }, col: COL.gris, dash: '6 5' }
          ], Math.floor(xv - 5), Math.ceil(xv + 5), {
            puntos: [{ x: xv, y: 0, col: COL.rojo, tex: 'x = ' + I.x.tex(true) }],
            cap: 'Resoldre la inequació és preguntar on és la recta per sobre (o per sota) de l\'eix horitzontal. ' +
              'El punt de tall amb l\'eix separa les dues zones.'
          });
        }
        return h;
      });
  };

  /* ==================================================================
     7 · dobles desigualdades
     ================================================================== */
  R.dobleDesigualdad = function (node) {
    S.shell(node, 'Dobles desigualtats encadenades',
      'Escriu els dos extrems i l\'expressió central de primer grau. Exemples de l\'expressió: ' +
      '<code>2x-1</code>, <code>3-x</code>, <code>x/2+1</code>. Els extrems admeten enters, decimals amb coma ' +
      'i fraccions: <code>-3</code>, <code>0,5</code>, <code>7/2</code>.',
      [
        { id: 'lo', label: 'Extrem esquerre', type: 'text', value: '-3', ancho: '7rem' },
        {
          id: 'r1', label: 'Primera relació', type: 'select', value: '<',
          options: [{ value: '<', label: 'menor que' }, { value: '<=', label: 'menor o igual que' }]
        },
        { id: 'ex', label: 'Expressió central', type: 'text', value: '2x-1', ancho: '10rem' },
        {
          id: 'r2', label: 'Segona relació', type: 'select', value: '<=',
          options: [{ value: '<', label: 'menor que' }, { value: '<=', label: 'menor o igual que' }]
        },
        { id: 'hi', label: 'Extrem dret', type: 'text', value: '5', ancho: '7rem' },
        {
          type: 'presets', list: [
            { label: '−3 < 2x−1 ≤ 5', apply: function (c) { c.lo.value = '-3'; c.r1.value = '<'; c.ex.value = '2x-1'; c.r2.value = '<='; c.hi.value = '5'; } },
            { label: '1 ≤ 3−x < 4 (canvi de sentit)', apply: function (c) { c.lo.value = '1'; c.r1.value = '<='; c.ex.value = '3-x'; c.r2.value = '<'; c.hi.value = '4'; } },
            { label: '0 < x/2+1 < 2', apply: function (c) { c.lo.value = '0'; c.r1.value = '<'; c.ex.value = 'x/2+1'; c.r2.value = '<'; c.hi.value = '2'; } },
            { label: '5 < 2x < 3 (buit)', apply: function (c) { c.lo.value = '5'; c.r1.value = '<'; c.ex.value = '2x'; c.r2.value = '<'; c.hi.value = '3'; } },
            { label: '−1 ≤ −3x+2 ≤ 8', apply: function (c) { c.lo.value = '-1'; c.r1.value = '<='; c.ex.value = '-3x+2'; c.r2.value = '<='; c.hi.value = '8'; } },
            { label: '2 < 4 (sense incògnita)', apply: function (c) { c.lo.value = '2'; c.r1.value = '<'; c.ex.value = '3'; c.r2.value = '<'; c.hi.value = '4'; } }
          ]
        }
      ],
      function (v) {
        var lo = S.valorSimbolico(v.lo), hi = S.valorSimbolico(v.hi);
        var P = S.parsePol(v.ex, 'x', 'l\'expressió central');
        if (S.pGrado(P) > 1) throw Error('L\'expressió central ha de ser de primer grau com a màxim.');
        var r1 = v.r1 === '<=' ? '<=' : '<', r2 = v.r2 === '<=' ? '<=' : '<';
        /* lo r1 P  <=>  P - lo (>= o >) 0 ;  P r2 hi  <=>  P - hi (<= o <) 0 */
        var rel1 = r1 === '<=' ? '>=' : '>', rel2 = r2;
        var E1 = inecDe(P, S.pDe([lo.v]), rel1);
        var E2 = inecDe(P, S.pDe([hi.v]), rel2);
        var C1 = E1.I.conj, C2 = E2.I.conj, CF = C1.inter(C2);
        var h = '';
        var izqTex = lo.tex + ' ' + relTex(r1) + ' ' + S.pTex(P) + ' ' + relTex(r2) + ' ' + hi.tex;
        var pasos = [{ rot: 'Doble desigualtat', tex: izqTex }];
        if (lo.v > hi.v) {
          pasos.push({ rot: 'Els extrems estan al revés', tex: lo.tex + ' > ' + hi.tex, clase: 'eq-mal' });
        }
        pasos.push({
          rot: 'Equival a un sistema de dues inequacions',
          tex: '\\begin{cases} ' + S.pTex(P) + ' ' + relTex(rel1) + ' ' + lo.tex + ' \\\\ ' +
            S.pTex(P) + ' ' + relTex(rel2) + ' ' + hi.tex + ' \\end{cases}', clase: 'eq-clave'
        });
        pasos.push({ rot: 'Primera condició', tex: C1.esVacio() ? '\\varnothing' : C1.desig('x') });
        pasos.push({ rot: 'Segona condició', tex: C2.esVacio() ? '\\varnothing' : C2.desig('x') });
        pasos.push({
          rot: 'Intersecció dels dos conjunts', tex: CF.tex(),
          clase: CF.esVacio() ? 'eq-mal' : 'eq-bien'
        });
        h += cadena(pasos);
        if (E1.grado === 1 && E1.I.giro) {
          h += aviso('El coeficient de $x$ és negatiu: en aïllar cal <b>girar els dos signes alhora</b>. ' +
            'Si treballes amb la cadena sencera sense separar-la, la desigualtat ' + K('a < P(x) < b') +
            ' es converteix en ' + K('a\' > x > b\'') + ', que es reescriu llegint-la de dreta a esquerra.');
        }
        h += rectaMulti([
          { C: C1, rot: 'condició 1', col: COL.azul },
          { C: C2, rot: 'condició 2', col: COL.naranja },
          { C: CF, rot: 'intersecció', col: CF.esVacio() ? COL.rojo : COL.verde }
        ], {
          titulo: 'Les dues condicions i la seva part comuna',
          cap: 'La solució d\'una doble desigualtat és la zona on se solapen les dues condicions.'
        });
        h += S.kvs([
          'Solució: ' + K(CF.esVacio() ? '\\varnothing' : CF.tex()),
          CF.esVacio() ? S.badge('sense solució', 'no') : 'Amb desigualtats: ' + K(CF.desig('x'))
        ]);
        if (CF.esVacio()) {
          h += aviso('Les dues condicions són incompatibles: no hi ha cap nombre que compleixi totes dues alhora. ' +
            'Comprova si els extrems estan en l\'ordre correcte, perquè una cadena com $5 < 2x < 3$ exigeix ' +
            'que $2x$ sigui alhora més gran que 5 i més petit que 3.');
        }
        return h;
      });
  };

  /* ==================================================================
     8 · sistemas de inecuaciones con una incógnita
     ================================================================== */
  R.sistemaInec = function (node) {
    S.shell(node, 'Sistema d\'inequacions amb una incògnita',
      'Escriu entre dues i quatre inequacions separades per punt i coma: ' +
      '<code>3x-6&gt;0; x-5&lt;0</code>. Cadascuna es resol per separat i el sistema es resol ' +
      'quedant-se amb la <b>intersecció</b> de tots els conjunts.',
      [
        { id: 'sis', label: 'Inequacions (separades per ;)', type: 'text', value: '3x-6>0; x-5<0', ancho: '26rem' },
        {
          type: 'presets', list: [
            { label: '3x−6>0 ; x−5<0', apply: function (c) { c.sis.value = '3x-6>0; x-5<0'; } },
            { label: 'x>2 ; x<0 (buit)', apply: function (c) { c.sis.value = 'x>2; x<0'; } },
            { label: '2x+1≥3 ; x≤4', apply: function (c) { c.sis.value = '2x+1>=3; x<=4'; } },
            { label: 'tres condicions', apply: function (c) { c.sis.value = 'x+1>0; 2x-8<0; x-1>=0'; } },
            { label: 'amb denominadors', apply: function (c) { c.sis.value = 'x/2-1<3; -x+2<0'; } },
            { label: 'una semirecta', apply: function (c) { c.sis.value = 'x-1>0; x-4>0'; } },
            { label: 'amb canvi de sentit', apply: function (c) { c.sis.value = '-2x+6>0; -x-4<0'; } }
          ]
        }
      ],
      function (v) {
        var partes = String(v.sis || '').split(/[;\n]+/).map(function (s) { return s.trim(); }).filter(Boolean);
        if (partes.length < 2) throw Error('Escriu almenys dues inequacions separades per punt i coma.');
        if (partes.length > 4) throw Error('Com a màxim quatre inequacions, perquè la figura es llegeixi bé.');
        var filas = [], lista = [], CF = Conj.todo();
        partes.forEach(function (p, i) {
          var L = leeInec(p, 'la inequació ' + (i + 1));
          var E = inecDe(L.izq, L.der, L.rel);
          var C = E.I.conj;
          CF = CF.inter(C);
          filas.push([
            K(S.pTex(L.izq) + ' ' + relTex(L.rel) + ' ' + S.pTex(L.der)),
            K(S.pTex(E.D) + ' ' + relTex(L.rel) + ' 0'),
            E.grado === 1 ? (E.I.giro ? S.badge('s’inverteix', 'no') : S.badge('no gira', 'si')) : S.badge('sense incògnita', 'avi'),
            K(C.esVacio() ? '\\varnothing' : C.tex())
          ]);
          lista.push({ C: C, rot: 'condició ' + (i + 1), col: [COL.azul, COL.naranja, COL.morado, COL.teal][i % 4] });
        });
        var h = S.tabla(['Inequació', 'Reduïda', 'Es gira el signe?', 'Conjunt solució'], filas);
        lista.push({ C: CF, rot: 'sistema', col: CF.esVacio() ? COL.rojo : COL.verde });
        h += rectaMulti(lista, {
          titulo: 'Cada condició i la intersecció final',
          cap: 'La solució del sistema és la part comuna a totes les bandes. N\'hi ha prou que una condició falli ' +
            'perquè el nombre quedi fora.'
        });
        h += S.expr('Solució del sistema', CF.esVacio() ? '\\varnothing' : CF.tex());
        if (!CF.esVacio()) h += S.expr('La mateixa solució amb desigualtats', CF.desig('x'));
        else h += '<p>' + S.badge('sistema incompatible', 'no') + ' Els conjunts no se solapen: no hi ha cap nombre ' +
          'que compleixi totes les condicions alhora.</p>';
        var pr = [];
        if (!CF.esVacio()) {
          var t0 = CF.t[0];
          var centro = isFinite(t0.a) && isFinite(t0.b) ? (t0.a + t0.b) / 2 : (isFinite(t0.a) ? t0.a + 1 : t0.b - 1);
          pr.push(centro);
          pr.push(isFinite(t0.a) ? t0.a - 1 : t0.b + 1);
        } else { pr.push(0); pr.push(1); }
        h += S.tabla(['Nombre de prova', 'Està en la solució del sistema?'],
          pr.map(function (x) {
            return [K('x = ' + S.kf(x, 3)), CF.contiene(x) ? S.badge('sí', 'si') : S.badge('no', 'no')];
          }));
        return h;
      });
  };

  /* ==================================================================
     9 · el signo de la parábola
     ================================================================== */
  R.signoParabola = function (node) {
    S.shell(node, 'El signe de la paràbola: els sis casos',
      'Mou els lliscadors de <code>a</code>, <code>b</code> i <code>c</code> i tria la relació. ' +
      'La combinació del <b>signe de a</b> amb el <b>signe del discriminant</b> dóna els sis casos possibles, ' +
      'i l\'applet ressalta en quin et trobes.',
      [
        { id: 'a', label: 'Coeficient a', type: 'range', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'b', label: 'Coeficient b', type: 'range', min: -8, max: 8, step: 1, value: -5 },
        { id: 'c', label: 'Coeficient c', type: 'range', min: -9, max: 9, step: 1, value: 6 },
        {
          id: 'rel', label: 'Relació', type: 'select', value: '>',
          options: [{ value: '>', label: 'major que 0' }, { value: '>=', label: 'major o igual que 0' },
            { value: '<', label: 'menor que 0' }, { value: '<=', label: 'menor o igual que 0' }]
        },
        {
          type: 'presets', list: [
            { label: 'x²−5x+6>0', apply: function (c) { c.a.value = 1; c.b.value = -5; c.c.value = 6; c.rel.value = '>'; } },
            { label: 'x²−5x+6≤0', apply: function (c) { c.a.value = 1; c.b.value = -5; c.c.value = 6; c.rel.value = '<='; } },
            { label: 'x²−4x+4>0 (Δ=0)', apply: function (c) { c.a.value = 1; c.b.value = -4; c.c.value = 4; c.rel.value = '>'; } },
            { label: 'x²+x+3>0 (Δ<0)', apply: function (c) { c.a.value = 1; c.b.value = 1; c.c.value = 3; c.rel.value = '>'; } },
            { label: 'x²+x+3<0 (buit)', apply: function (c) { c.a.value = 1; c.b.value = 1; c.c.value = 3; c.rel.value = '<'; } },
            { label: '−x²+4≥0', apply: function (c) { c.a.value = -1; c.b.value = 0; c.c.value = 4; c.rel.value = '>='; } },
            { label: '−x²−1<0 (sempre)', apply: function (c) { c.a.value = -1; c.b.value = 0; c.c.value = -1; c.rel.value = '<'; } }
          ]
        }
      ],
      function (v) {
        var av = S.real(v.a, -3, 3, 'El coeficient a');
        var bv = S.real(v.b, -8, 8, 'El coeficient b');
        var cv = S.real(v.c, -9, 9, 'El coeficient c');
        var rel = RELS[v.rel] ? v.rel : '>';
        var a = fr(Math.round(av * 2), 2), b = fr(Math.round(bv), 1), c = fr(Math.round(cv), 1);
        var p = S.pDe([c, b, a]);
        var h = '';
        if (a.n === 0n) {
          var E = inecDe(p, S.pDe([0]), rel);
          h += aviso('Amb $a = 0$ el terme de segon grau desapareix i ja no hi ha paràbola, sinó una recta: ' +
            'la inequació és de primer grau. Mou el lliscador de $a$ per tornar al cas quadràtic.');
          h += S.expr('Inequació (de primer grau)', S.pTex(p) + ' ' + relTex(rel) + ' 0');
          h += S.expr('Conjunt solució', E.I.conj.esVacio() ? '\\varnothing' : E.I.conj.tex());
          h += rectaMulti([{ C: E.I.conj, rot: 'solució', col: COL.azul }], { marcas: [0] });
          return h;
        }
        var Q = S.solCuadratica(a, b, c);
        var T = S.tablaSignos(p, rel);
        var pos = a.val() > 0;
        var caso = (Q.disc > 0 ? 0 : (Q.disc === 0 ? 1 : 2)) + (pos ? 0 : 3);
        var TXTCASO = [
          ['a > 0 i Δ > 0', 'Paràbola cap amunt que talla l\'eix en dos punts: és negativa <b>entre</b> les arrels i positiva fora.'],
          ['a > 0 i Δ = 0', 'Paràbola cap amunt tangent a l\'eix: és positiva a tot arreu excepte a l\'arrel doble, on val 0.'],
          ['a > 0 i Δ < 0', 'Paràbola cap amunt que no talla l\'eix: és positiva per a tot valor de x.'],
          ['a < 0 y Δ > 0', 'Paràbola cap avall que talla l\'eix en dos punts: és positiva <b>entre</b> les arrels i negativa fora.'],
          ['a < 0 i Δ = 0', 'Paràbola cap avall tangent a l\'eix: és negativa a tot arreu excepte a l\'arrel doble, on val 0.'],
          ['a < 0 i Δ < 0', 'Paràbola cap avall que no talla l\'eix: és negativa per a tot valor de x.']
        ];
        h += S.expr('Inequació', S.pTex(p) + ' ' + relTex(rel) + ' 0');
        h += S.kvs([
          'Discriminant: ' + K('\\Delta = ' + (Q.b < 0 ? '(' + Q.b + ')' : Q.b) + '^2 - 4\\cdot' + (Q.a < 0 ? '(' + Q.a + ')' : Q.a) + '\\cdot' + (Q.c < 0 ? '(' + Q.c + ')' : Q.c) + ' = ' + Q.disc),
          'Branques: ' + (pos ? 'cap amunt' : 'cap avall'),
          'Vèrtex: ' + K('\\left(' + S.kf(Q.vertice.x, 3) + ',\\; ' + S.kf(Q.vertice.y, 3) + '\\right)'),
          Q.tipo === 'dos' ? 'Dues arrels' : (Q.tipo === 'doble' ? 'Arrel doble' : 'Sense arrels reals')
        ]);
        h += '<div class="eq-disc">' + TXTCASO.map(function (t, i) {
          return '<div class="eq-disc-caja' + (i === caso ? ' eq-on' : '') + '"><b>' + t[0] + '</b>' + t[1] + '</div>';
        }).join('') + '</div>';
        if (Q.raices.length) {
          h += S.expr('Arrels (fronteres del signe)',
            Q.raices.map(function (r, i) { return 'x_' + (i + 1) + ' = ' + r.tex(); }).join(', \\quad '));
        }
        h += S.tablaSignosHTML(T, S.pTex(p));
        h += S.expr('Conjunt solució', T.conj.esVacio() ? '\\varnothing' : T.conj.tex());
        if (!T.conj.esVacio() && !T.conj.esTodo()) h += S.expr('Amb desigualtats', T.conj.desig('x'));
        var af = a.val(), bf = b.val(), cf = c.val();
        var centro = Q.vertice.x;
        h += ejesAuto([{ f: function (x) { return af * x * x + bf * x + cf; }, col: COL.azul, label: 'y = ' + S.pTex(p) }],
          Math.floor(centro - 6), Math.ceil(centro + 6), {
            puntos: Q.raices.map(function (r) { return { x: r.val(), y: 0, col: COL.rojo, tex: 'x = ' + r.aprox(2) }; }),
            tope: 40,
            cap: 'La inequació pregunta pels trams de l\'eix horitzontal on la paràbola està per damunt ' +
              '(valors positius) o per sota (valors negatius).'
          });
        h += rectaMulti([{ C: T.conj, rot: 'solució', col: COL.azul }], { marcas: [0] });
        return h;
      });
  };

  /* ==================================================================
     10 · tabla de signos de grado cualquiera
     ================================================================== */
  R.tablaSignosPol = function (node) {
    S.shell(node, 'Taula de signes i inequacions de grau superior',
      'Escriu el polinomi, desenvolupat o factoritzat, i tria la relació. Exemples vàlids: ' +
      '<code>x^3-x</code>, <code>(x-1)(x+2)(x-3)</code>, <code>x^4-5x^2+4</code>, <code>(x-2)^2(x+1)</code>. ' +
      'Es compara sempre amb 0: si la teva inequació no està igualada a zero, passa-ho tot a un membre abans.',
      [
        { id: 'p', label: 'Polinomi', type: 'text', value: 'x^3-x', ancho: '18rem' },
        {
          id: 'rel', label: 'Relació', type: 'select', value: '>',
          options: [{ value: '>', label: 'major que 0' }, { value: '>=', label: 'major o igual que 0' },
            { value: '<', label: 'menor que 0' }, { value: '<=', label: 'menor o igual que 0' }]
        },
        {
          type: 'presets', list: [
            { label: 'x³−x > 0', apply: function (c) { c.p.value = 'x^3-x'; c.rel.value = '>'; } },
            { label: '(x−1)(x+2)(x−3) ≤ 0', apply: function (c) { c.p.value = '(x-1)(x+2)(x-3)'; c.rel.value = '<='; } },
            { label: 'x²−4x+4 ≥ 0', apply: function (c) { c.p.value = 'x^2-4x+4'; c.rel.value = '>='; } },
            { label: '(x−2)²(x+1) > 0', apply: function (c) { c.p.value = '(x-2)^2(x+1)'; c.rel.value = '>'; } },
            { label: 'x⁴−5x²+4 < 0', apply: function (c) { c.p.value = 'x^4-5x^2+4'; c.rel.value = '<'; } },
            { label: '−x³+x < 0', apply: function (c) { c.p.value = '-x^3+x'; c.rel.value = '<'; } },
            { label: 'x²+1 < 0 (buit)', apply: function (c) { c.p.value = 'x^2+1'; c.rel.value = '<'; } }
          ]
        }
      ],
      function (v) {
        var p = S.parsePol(v.p, 'x', 'el polinomi');
        if (S.pEsCero(p)) throw Error('El polinomi nul no serveix aquí: escriu un polinomi no nul.');
        var g = S.pGrado(p);
        if (g > 5) throw Error('Com a màxim grau 5 en aquest applet.');
        var rel = RELS[v.rel] ? v.rel : '>';
        var Fz = S.factorizaPol(p);
        var T = S.tablaSignos(p, rel);
        var h = '';
        h += S.expr('Inequació', S.pTex(p) + ' ' + relTex(rel) + ' 0');
        h += S.expr('Factorització', S.factorizaTexPol(Fz) + (Fz.cuads.length ? '' : ''));
        if (!T.ceros.length) {
          h += aviso('El polinomi no té arrels reals: no canvia de signe en cap punt, així que el seu signe ' +
            'és el mateix a tota la recta. N\'hi ha prou d\'avaluar-lo en un sol nombre per decidir-ho.');
        } else {
          h += S.tabla(['Arrel', 'Multiplicitat', 'Canvia el signe en passar?'],
            T.ceros.map(function (z) {
              var m = 1;
              Fz.lineales.forEach(function (L) { if (Math.abs(L.raiz.val() - z.v) < 1e-9) m = L.mult; });
              return [K('x = ' + z.tex), String(m),
                m % 2 === 1 ? S.badge('sí, canvia', 'si') : S.badge('no, es manté', 'no')];
            }));
        }
        h += S.tablaSignosHTML(T, S.pTex(p));
        h += S.tabla(['Interval', 'Nombre de prova', 'Valor del polinomi', 'Signe'],
          T.trozos.map(function (t) {
            return [K(S.intervTex(t)), K(S.kf(t.muestra, 3)), K(S.kf(t.valor, 4)),
              t.signo === '+' ? S.badge('positiu', 'si') : S.badge('negatiu', 'no')];
          }));
        h += S.expr('Conjunt solució', T.conj.esVacio() ? '\\varnothing' : T.conj.tex());
        h += rectaMulti([{ C: T.conj, rot: 'solució', col: COL.azul }], {
          marcas: [0], cap: 'Els extrems s\'omplen només quan la desigualtat admet la igualtat.'
        });
        var lo = Math.floor(Math.min.apply(null, [-2].concat(T.ceros.map(function (z) { return z.v; }))) - 2);
        var hi = Math.ceil(Math.max.apply(null, [2].concat(T.ceros.map(function (z) { return z.v; }))) + 2);
        h += ejesAuto([{ f: function (x) { return S.pEvalNum(p, x); }, col: COL.azul, label: 'y = ' + S.pTex(p) }],
          lo, hi, {
            tope: 60,
            puntos: T.ceros.map(function (z) { return { x: z.v, y: 0, col: COL.rojo }; }),
            cap: 'Entre dues arrels consecutives el polinomi no pot canviar de signe: per això n\'hi ha prou amb un únic ' +
              'nombre de prova per interval.'
          });
        return h;
      });
  };

  /* ==================================================================
     11 · inecuaciones racionales
     ================================================================== */
  R.inecRacionalPolos = function (node) {
    S.shell(node, 'Inequacions racionals i valors exclosos',
      'Escriu el numerador, el denominador i el nombre amb el qual es compara la fracció. Exemples: ' +
      'numerador <code>x-1</code>, denominador <code>x+2</code>, comparació <code>0</code>; o bé ' +
      '<code>1</code> / <code>x-3</code> comparat amb <code>2</code>. La comparació admet enters i fraccions.',
      [
        { id: 'n', label: 'Numerador', type: 'text', value: 'x-1', ancho: '10rem' },
        { id: 'd', label: 'Denominador', type: 'text', value: 'x+2', ancho: '10rem' },
        {
          id: 'rel', label: 'Relació', type: 'select', value: '>',
          options: [{ value: '>', label: 'més gran que' }, { value: '>=', label: 'més gran o igual que' },
            { value: '<', label: 'menor que' }, { value: '<=', label: 'menor o igual que' }]
        },
        { id: 'k', label: 'Es compara amb', type: 'text', value: '0', ancho: '7rem' },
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
        var N0 = S.parsePol(v.n, 'x', 'el numerador');
        var D = S.parsePol(v.d, 'x', 'el denominador');
        if (S.pGrado(D) < 1) throw Error('El denominador ha de contenir la incògnita: si no, la inequació és polinòmica.');
        var k = S.fraccionTxt(v.k, 'El nombre de comparació');
        var rel = RELS[v.rel] ? v.rel : '>';
        var N = k.n === 0n ? N0 : S.pResta(N0, S.pEscala(D, k));
        var Tr = S.inecRacional(N, D, rel);
        var polos = S.raicesDe(D);
        var h = '';
        h += S.expr('Inequació de partida', '\\dfrac{' + S.pTex(N0) + '}{' + S.pTex(D) + '} ' + relTex(rel) + ' ' + k.tex(true));
        var pasos = [];
        pasos.push({
          rot: 'Valors que cal excloure del domini',
          tex: polos.length ? polos.map(function (r) { return 'x \\neq ' + r.tex(true); }).join(', \\quad ') : '\\text{cap}',
          clase: 'eq-clave'
        });
        if (k.n !== 0n) {
          pasos.push({ rot: 'Es passa tot a un membre (mai no es multiplica en creu)', tex: '\\dfrac{' + S.pTex(N0) + '}{' + S.pTex(D) + '} - ' + k.tex(true) + ' ' + relTex(rel) + ' 0' });
          pasos.push({ rot: 'Una sola fracció, amb denominador comú', tex: '\\dfrac{' + S.pTex(N) + '}{' + S.pTex(D) + '} ' + relTex(rel) + ' 0', clase: 'eq-clave' });
        }
        pasos.push({
          rot: 'S\'estudia el signe del quocient',
          html: 'Zeros del numerador i pols del denominador'
        });
        h += cadena(pasos);
        h += aviso('<b>Per què no es pot multiplicar en creu:</b> multiplicar els dos membres per ' +
          K(S.pTex(D)) + ' exigeix conèixer el seu signe, i aquest signe canvia segons el valor de $x$. Si el denominador ' +
          'és negatiu, la desigualtat canviaria de sentit; si és positiu, no. Com que no ho sabem, el pas no està justificat: ' +
          'el que és correcte és deixar la fracció comparada amb zero i estudiar el signe del quocient.');
        var filas = Tr.ceros.map(function (z) {
          return [K('x = ' + z.tex), z.tipo === 'polo' ? S.badge('pol (denominador nul)', 'no') : S.badge('zero (numerador nul)', 'si'),
            z.tipo === 'polo' ? 'Mai no pot pertànyer a la solució: la fracció no hi està definida.'
              : (RELS[rel].cerrada ? 'Pertany a la solució, perquè la desigualtat admet la igualtat.'
                : 'No pertany, perquè la desigualtat és estricta.')];
        });
        h += S.tabla(['Valor frontera', 'Tipus', 'Què passa amb aquest valor'], filas);
        h += S.tablaSignosHTML(Tr, '\\dfrac{' + S.pTex(N) + '}{' + S.pTex(D) + '}');
        h += S.expr('Conjunt solució', Tr.conj.esVacio() ? '\\varnothing' : Tr.conj.tex());
        h += rectaMulti([{ C: Tr.conj, rot: 'solució', col: COL.azul }], {
          marcas: polos.map(function (r) { return r.val(); }),
          cap: 'Els pols apareixen sempre com a extrems oberts, fins i tot quan la desigualtat no és estricta.'
        });
        var pruebas = Tr.trozos.map(function (t) { return t.muestra; });
        h += S.tabla(['Nombre de prova', 'Valor de la fracció', 'Compleix la desigualtat?'],
          pruebas.map(function (x) {
            var dv = S.pEvalNum(D, x);
            var val = dv === 0 ? null : S.pEvalNum(N0, x) / dv;
            var ok = Tr.conj.contiene(x);
            return [K('x = ' + S.kf(x, 3)), val === null ? 'no existeix' : K(S.kf(val, 4)),
              ok ? S.badge('sí', 'si') : S.badge('no', 'no')];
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
    S.shell(node, 'Inequacions amb valor absolut',
      'Resol <code>|P(x)|</code> comparat amb un nombre. Dins de les barres escriu una expressió de ' +
      'primer grau: <code>2x-1</code>, <code>x+3</code>, <code>3-x</code>. El nombre de comparació admet ' +
      'enters, decimals amb coma i fraccions, i també valors negatius o zero per veure els casos degenerats.',
      [
        { id: 'p', label: 'Dins del valor absolut', type: 'text', value: '2x-1', ancho: '11rem' },
        {
          id: 'rel', label: 'Relació', type: 'select', value: '<',
          options: [{ value: '<', label: 'menor que' }, { value: '<=', label: 'menor o igual que' },
            { value: '>', label: 'més gran que' }, { value: '>=', label: 'més gran o igual que' }]
        },
        { id: 'k', label: 'Es compara amb', type: 'text', value: '3', ancho: '7rem' },
        {
          type: 'presets', list: [
            { label: '|2x−1| < 3', apply: function (c) { c.p.value = '2x-1'; c.rel.value = '<'; c.k.value = '3'; } },
            { label: '|2x−1| ≥ 3', apply: function (c) { c.p.value = '2x-1'; c.rel.value = '>='; c.k.value = '3'; } },
            { label: '|x+2| ≤ 1/2', apply: function (c) { c.p.value = 'x+2'; c.rel.value = '<='; c.k.value = '1/2'; } },
            { label: '|3−x| > 4', apply: function (c) { c.p.value = '3-x'; c.rel.value = '>'; c.k.value = '4'; } },
            { label: '|x−1| < −2 (impossible)', apply: function (c) { c.p.value = 'x-1'; c.rel.value = '<'; c.k.value = '-2'; } },
            { label: '|x−1| > −2 (sempre)', apply: function (c) { c.p.value = 'x-1'; c.rel.value = '>'; c.k.value = '-2'; } },
            { label: '|x−4| > 0', apply: function (c) { c.p.value = 'x-4'; c.rel.value = '>'; c.k.value = '0'; } },
            { label: '|x−4| ≤ 0', apply: function (c) { c.p.value = 'x-4'; c.rel.value = '<='; c.k.value = '0'; } }
          ]
        }
      ],
      function (v) {
        var P = S.parsePol(v.p, 'x', 'l\'expressió de dins del valor absolut');
        var g = S.pGrado(P);
        if (g !== 1) throw Error('Escriu dins del valor absolut una expressió de primer grau, ' +
          'del tipus 2x-1 o 3-x. Ara mateix el grau és ' + (isFinite(g) ? g : 0) + '.');
        var k = S.fraccionTxt(v.k, 'El nombre de comparació');
        var rel = RELS[v.rel] ? v.rel : '<';
        var kv = k.val(), cerrada = RELS[rel].cerrada;
        var menor = rel === '<' || rel === '<=';
        var af = P[1].val(), bf = P[0].val(), centro = -bf / af;
        var Ptex = S.pTex(P), absTex = '\\left|' + Ptex + '\\right|';

        var h = S.expr('Inequació', absTex + ' ' + relTex(rel) + ' ' + k.tex(true));
        h += aviso('Recorda la lectura geomètrica: ' + K(absTex) + ' és la <b>distància</b> del nombre ' +
          K(Ptex) + ' al zero. Per això una inequació amb valor absolut sempre es tradueix a una condició ' +
          'sobre distàncies, i aquesta condició es desdobla en dues desigualtats sense barres.');

        var pasos = [], C, tipo;
        if (kv < 0) {
          tipo = menor ? 'vacio' : 'todo';
          C = menor ? Conj.vacio() : Conj.todo();
          pasos.push({ rot: 'El segon membre és negatiu', tex: k.tex(true) + ' < 0', clase: 'eq-clave' });
          pasos.push({
            rot: 'Un valor absolut mai no és negatiu',
            tex: absTex + ' \\geq 0 > ' + k.tex(true)
          });
          pasos.push({
            rot: menor ? 'Cap distància no pot ser menor que un nombre negatiu'
              : 'Tota distància és més gran que un nombre negatiu',
            tex: menor ? '\\text{no hi ha solució}' : 'x \\in \\mathbb{R}',
            clase: menor ? 'eq-mal' : 'eq-bien'
          });
          h += cadena(pasos);
        } else if (kv === 0) {
          var raiz = P[0].opuesto().entre(P[1]);
          pasos.push({ rot: 'El segon membre és zero', tex: absTex + ' ' + relTex(rel) + ' 0', clase: 'eq-clave' });
          pasos.push({ rot: 'El valor absolut val 0 només a l\'arrel', tex: Ptex + ' = 0 \\iff x = ' + raiz.tex(true) });
          if (rel === '<') { C = Conj.vacio(); tipo = 'vacio'; pasos.push({ rot: 'Cap distància no és menor que zero', tex: '\\text{no hi ha solució}', clase: 'eq-mal' }); }
          else if (rel === '<=') { C = Conj.punto(raiz.val()); tipo = 'punto'; pasos.push({ rot: 'Només serveix el valor que anul·la l\'interior', tex: 'x = ' + raiz.tex(true), clase: 'eq-bien' }); }
          else if (rel === '>') { C = Conj.todo().quita([raiz.val()]); tipo = 'agujero'; pasos.push({ rot: 'Val tot excepte l\'arrel', tex: 'x \\neq ' + raiz.tex(true), clase: 'eq-bien' }); }
          else { C = Conj.todo(); tipo = 'todo'; pasos.push({ rot: 'Tota distància és més gran o igual que zero', tex: 'x \\in \\mathbb{R}', clase: 'eq-bien' }); }
          h += cadena(pasos);
        } else if (menor) {
          tipo = 'intervalo';
          var D1 = inecDe(P, S.pDe([k.opuesto()]), cerrada ? '>=' : '>').I.conj;
          var D2 = inecDe(P, S.pDe([k]), cerrada ? '<=' : '<').I.conj;
          C = D1.inter(D2);
          pasos.push({
            rot: 'Distància petita: una sola doble desigualtat',
            tex: '-' + k.tex(true) + ' ' + relTex(rel) + ' ' + Ptex + ' ' + relTex(rel) + ' ' + k.tex(true),
            clase: 'eq-clave'
          });
          pasos.push({ rot: 'Es resolen les dues condicions alhora', tex: D1.desig('x') + ' \\quad\\text{i}\\quad ' + D2.desig('x') });
          pasos.push({ rot: 'Intersecció', tex: C.esVacio() ? '\\varnothing' : C.tex(), clase: 'eq-bien' });
          h += cadena(pasos);
          h += rectaMulti([
            { C: D1, rot: 'condició 1', col: COL.azul },
            { C: D2, rot: 'condició 2', col: COL.naranja },
            { C: C, rot: 'solució', col: COL.verde }
          ], { titulo: 'Intersecció de les dues condicions' });
        } else {
          tipo = 'union';
          var E1 = inecDe(P, S.pDe([k.opuesto()]), cerrada ? '<=' : '<').I.conj;
          var E2 = inecDe(P, S.pDe([k]), cerrada ? '>=' : '>').I.conj;
          C = E1.union(E2);
          pasos.push({
            rot: 'Distància gran: dos casos units per «o»',
            tex: Ptex + ' ' + relTex(relGira(rel)) + ' -' + k.tex(true) + ' \\quad\\text{o}\\quad ' +
              Ptex + ' ' + relTex(rel) + ' ' + k.tex(true),
            clase: 'eq-clave'
          });
          pasos.push({ rot: 'Es resol cada cas per separat', tex: E1.desig('x') + ' \\quad\\text{o}\\quad ' + E2.desig('x') });
          pasos.push({ rot: 'Unió', tex: C.esVacio() ? '\\varnothing' : C.tex(), clase: 'eq-bien' });
          h += cadena(pasos);
          h += rectaMulti([
            { C: E1, rot: 'cas 1', col: COL.azul },
            { C: E2, rot: 'cas 2', col: COL.naranja },
            { C: C, rot: 'solució', col: COL.verde }
          ], { titulo: 'Unió dels dos casos' });
        }

        h += S.expr('Conjunt solució', C.esVacio() ? '\\varnothing' : C.tex());
        if (tipo === 'vacio' || tipo === 'todo' || tipo === 'punto' || tipo === 'agujero') {
          h += rectaMulti([{ C: C, rot: 'solució', col: COL.verde }], {
            marcas: [centro],
            cap: 'Cas degenerat: la resposta no és un interval qualsevol, sinó el conjunt buit, ' +
              'tota la recta, un únic punt o la recta amb un forat.'
          });
        }
        h += cajas([
          { html: '<b>Centre</b><br>' + K('x = ' + S.kf(centro, 4)) + '<br><span class="ap-nota">valor que anul·la l\'interior</span>' },
          { html: '<b>Radi</b><br>' + K(k.tex(true) + ' / \\left|' + S.fmt(af, 4).replace('.', '{,}') + '\\right|') +
              '<br><span class="ap-nota">semiamplitud de l\'entorn</span>' },
          { html: '<b>Forma de la solució</b><br>' + S.badge(
            tipo === 'intervalo' ? 'un interval' : tipo === 'union' ? 'dues semirectes' :
              tipo === 'todo' ? 'tota la recta' : tipo === 'vacio' ? 'conjunt buit' :
                tipo === 'punto' ? 'un sol punt' : 'la recta sense un punt',
            tipo === 'vacio' ? 'no' : 'si') }
        ]);
        h += ejesAuto([
          { f: function (x) { return Math.abs(af * x + bf); }, col: COL.azul, label: 'y = ' + absTex },
          { f: function () { return kv; }, col: COL.rojo, dash: '7 5', label: 'y = ' + k.tex(true) }
        ], Math.floor(centro - 6), Math.ceil(centro + 6), {
          tope: 30,
          cap: 'La gràfica de ' + S.esc('|ax+b|') + ' és una V amb el vèrtex a l\'arrel. La solució de la ' +
            'inequació és el conjunt d\'abscisses on la V queda per sota (o per damunt) de la recta horitzontal.'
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
    lin: 'Equació de primer grau',
    cuad: 'Equació de segon grau',
    trig: 'Equació trigonomètrica elemental',
    i1: 'Inequació de primer grau',
    i2: 'Inequació de segon grau'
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
      pista: 'Passa les incògnites a un membre i els nombres a l\'altre, i aïlla la x dividint pel coeficient de $x$.',
      resuelve: function () {
        var P = S.pRecorta(S.pResta(Iz, De));
        var h = S.expr('Equació', izqTxt + ' = ' + derTxt);
        var pasos = [{ rot: 'Tot al primer membre', tex: S.pTex(P) + ' = 0' }];
        if (S.pGrado(P) === 1) {
          pasos.push({ rot: 'Incògnites a un costat, nombres a l\'altre', tex: P[1].tex(true) + 'x = ' + P[0].opuesto().tex(true) });
          pasos.push({ rot: 'Aïllo dividint', tex: 'x = \\dfrac{' + P[0].opuesto().tex(true) + '}{' + P[1].tex(true) + '} = ' + sol.x.tex(true), clase: 'eq-bien' });
        }
        h += cadena(pasos);
        if (sol.x) {
          var xv = sol.x.val(), cm = S.comprueba(Iz, De, xv);
          h += cajas([{
            clase: cm.ok ? 'eq-ok' : 'eq-ko',
            html: '<b>Comprovació</b><br>' + K('x = ' + sol.x.tex(true)) + '<br>' +
              'primer membre: ' + K(S.kf(cm.izq, 4)) + '<br>segon membre: ' + K(S.kf(cm.der, 4)) +
              '<br>' + S.badge(cm.ok ? 'els dos membres coincideixen' : 'no coincideixen', cm.ok ? 'si' : 'no')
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
      pista: 'Calcula el discriminant ' + K('\\Delta = b^2 - 4ac') + ' i aplica la fórmula. Si ' +
        K('\\Delta < 0') + ', l\'equació no té solució real.',
      resuelve: function () {
        var h = S.expr('Equació', S.pTex(P) + ' = 0');
        h += cadena([
          { rot: 'Coeficients', tex: 'a = ' + Q.a + ', \\quad b = ' + Q.b + ', \\quad c = ' + Q.c },
          { rot: 'Discriminant', tex: '\\Delta = (' + Q.b + ')^2 - 4\\cdot(' + Q.a + ')\\cdot(' + Q.c + ') = ' + Q.disc, clase: 'eq-clave' },
          {
            rot: Q.disc > 0 ? 'Dues solucions diferents' : Q.disc === 0 ? 'Una solució doble' : 'Cap solució real',
            tex: S.raicesTex(Q), clase: Q.disc < 0 ? 'eq-mal' : 'eq-bien'
          }
        ]);
        h += ejesAuto([{ f: function (x) { return S.pEvalNum(P, x); }, col: COL.azul, label: 'y = ' + S.pTex(P) }],
          Math.floor(Math.min.apply(null, raices.concat([0])) - 3),
          Math.ceil(Math.max.apply(null, raices.concat([0])) + 3),
          { tope: 60, cap: 'Les solucions de l\'equació són els punts de tall de la paràbola amb l\'eix horitzontal.' });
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
      pista: 'Busca l\'angle del primer quadrant i després els altres angles amb la mateixa raó. ' +
        'Es demanen les solucions del primer gir, en graus.',
      resuelve: function () {
        var h = S.expr('Equació', TXT[fn] + ' x = ' + o.tex);
        if (Tr.imposible) {
          h += cadena([
            { rot: 'Recorregut de la funció', tex: '-1 \\leq ' + TXT[fn] + ' x \\leq 1', clase: 'eq-clave' },
            { rot: 'El valor demanat queda fora del recorregut', tex: '\\left|' + o.tex + '\\right| > 1' },
            { rot: 'Conclusió', tex: '\\text{no hi ha solució}', clase: 'eq-mal' }
          ]);
          return h;
        }
        h += famHTML(Tr);
        h += solsTabla(Tr, fn);
        h += circulo(Tr.enRango.map(function (a, i) {
          return { rad: a, col: i === 0 ? COL.azul : COL.naranja, rot: 'x_' + (i + 1) };
        }), { label: 'Solucions del primer gir', cap: 'Cada solució del primer gir és un punt de la circumferència goniomètrica.' });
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
      pista: 'Passa-ho tot a un membre i aïlla. Si divideixes per un nombre negatiu, canvia el sentit de la desigualtat.',
      resuelve: function () {
        var h = S.expr('Inequació', S.pTex(Iz) + ' ' + relTex(rel) + ' ' + S.pTex(De));
        var P = In.D, I = In.I;
        var pasos = [{ rot: 'Tot al primer membre', tex: S.pTex(P) + ' ' + relTex(rel) + ' 0' }];
        if (I.grado === 1) {
          pasos.push({ rot: 'Aïllo el terme amb la incògnita', tex: P[1].tex(true) + 'x ' + relTex(rel) + ' ' + P[0].opuesto().tex(true) });
          pasos.push({
            rot: I.giro ? 'Divideixo per un nombre negatiu: el sentit canvia' : 'Divideixo per un nombre positiu: el sentit es conserva',
            tex: 'x ' + relTex(I.relFinal) + ' ' + I.x.tex(true), clase: I.giro ? 'eq-clave' : ''
          });
        } else {
          pasos.push({ rot: 'La incògnita desapareix', tex: I.conj.esTodo() ? '\\text{desigualtat sempre certa}' : '\\text{desigualtat mai certa}', clase: 'eq-clave' });
        }
        pasos.push({ rot: 'Conjunt solució', tex: I.conj.esVacio() ? '\\varnothing' : I.conj.tex(), clase: 'eq-bien' });
        h += cadena(pasos);
        h += rectaMulti([{ C: I.conj, rot: 'solució', col: COL.azul }], {});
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
      pista: 'Troba les arrels, dibuixa la paràbola tenint en compte el signe de $a$ i llegeix en quins intervals ' +
        'la gràfica queda per damunt o per sota de l\'eix.',
      resuelve: function () {
        var h = S.expr('Inequació', S.pTex(P) + ' ' + relTex(rel) + ' 0');
        h += cadena([
          { rot: 'Arrels del polinomi', tex: T.ceros.length ? T.ceros.map(function (z) { return 'x = ' + z.tex; }).join(', \\quad ') : '\\text{no té arrels reals}' },
          { rot: 'Signe del coeficient principal', tex: 'a = ' + S.pLider(P).tex(true) + (S.pLider(P).val() > 0 ? ' > 0 \\;\\text{(paràbola cap amunt)}' : ' < 0 \\;\\text{(paràbola cap avall)}'), clase: 'eq-clave' },
          { rot: 'Conjunt solució', tex: T.conj.esVacio() ? '\\varnothing' : T.conj.tex(), clase: 'eq-bien' }
        ]);
        h += S.tablaSignosHTML(T, S.pTex(P));
        h += rectaMulti([{ C: T.conj, rot: 'solució', col: COL.azul }], {});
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
        return { ok: false, leido: null, msg: 'No he sabut llegir la teva resposta. Escriu-la com a interval, ' +
          'per exemple <code>(2,+inf)</code>, <code>[-1,3)</code>, <code>(-inf,0)u(4,+inf)</code>, o com a ' +
          'desigualtat, <code>x&gt;2</code>. Si no hi ha solució, escriu <code>buit</code>.' };
      }
      return { ok: mismoConj(C, ej.conj), leido: C.esVacio() ? '\\varnothing' : C.tex() };
    }
    if (vacio) return { ok: ej.lista.length === 0, leido: '\\varnothing' };
    var nums;
    try {
      nums = S.listaReales(s, 'la teva resposta', 8).map(function (r) { return r.v; });
    } catch (e) {
      return { ok: false, leido: null, msg: 'No he sabut llegir la teva resposta. Escriu els valors separats ' +
        'per espais o comes, per exemple <code>-2 3</code> o <code>1/2</code>. Si no hi ha solució, escriu <code>buit</code>.' };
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
    S.shell(node, 'Entrenador d\'equacions i inequacions',
      'Tria el tipus d\'exercici i el nivell, prem <b>Nou exercici</b> i escriu la teva resposta. ' +
      'Les solucions numèriques s\'escriuen separades per espais (<code>-2 3</code>); els conjunts, ' +
      'com a intervals (<code>(2,+inf)</code>, <code>[-1,3)</code>, <code>(-inf,0)u(4,+inf)</code>) o com a ' +
      'desigualtats (<code>x&gt;2</code>). Si no hi ha solució, escriu <code>buit</code>. ' +
      'En les trigonomètriques es demanen els angles del primer gir en graus.',
      [
        {
          id: 'tipo', label: 'Tipus', type: 'select', value: 'lin',
          options: Object.keys(TIPOS).map(function (k) { return { value: k, label: TIPOS[k] }; })
        },
        {
          id: 'nivel', label: 'Nivell', type: 'select', value: '1',
          options: [{ value: '1', label: '1 · bàsic' }, { value: '2', label: '2 · mitjà' }, { value: '3', label: '3 · avançat' }]
        },
        { id: 'resp', label: 'La teva resposta', type: 'text', value: '', place: 'escriu aquí', ancho: '13rem' },
        { id: 'bNuevo', type: 'button', label: 'Nou exercici', click: function (c) { est = null; verSol = false; corregido = null; c.resp.value = ''; } },
        { id: 'bVer', type: 'button', label: 'Mostra la solució', click: function () { verSol = true; } },
        {
          type: 'presets', list: [
            { label: 'Primer grau · nivell 1', apply: function (c) { c.tipo.value = 'lin'; c.nivel.value = '1'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Segon grau · nivell 2', apply: function (c) { c.tipo.value = 'cuad'; c.nivel.value = '2'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Trigonomètrica · nivell 2', apply: function (c) { c.tipo.value = 'trig'; c.nivel.value = '2'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Inequació de 1r grau · nivell 2', apply: function (c) { c.tipo.value = 'i1'; c.nivel.value = '2'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Inequació de 2n grau · nivell 3', apply: function (c) { c.tipo.value = 'i2'; c.nivel.value = '3'; c.resp.value = ''; est = null; verSol = false; corregido = null; } },
            { label: 'Reinicia el marcador', apply: function (c) { marcador = { bien: 0, total: 0 }; est = null; verSol = false; corregido = null; c.resp.value = ''; } }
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
        var h = '<div class="ap-enun"><b>' + TIPOS[tipo] + ' · nivell ' + nivel + '</b><br>' +
          'Resol: ' + KD(est.tex) + '</div>';
        h += aviso('<b>Què es demana:</b> ' +
          (est.modo === 'conj' ? 'el conjunt solució, escrit com a interval o com a desigualtat.'
            : est.modo === 'grados' ? 'les solucions del primer gir, en graus i separades per espais.'
              : 'totes les solucions, separades per espais.'));

        var res = corrige(est, v.resp);
        if (res) {
          if (res.msg) {
            h += '<div class="eq-check"><div class="eq-check-caja eq-ko">' + res.msg + '</div></div>';
          } else {
            if (corregido !== res.ok) { marcador.total++; if (res.ok) marcador.bien++; corregido = res.ok; }
            h += cajas([{
              clase: res.ok ? 'eq-ok' : 'eq-ko',
              html: '<b>' + (res.ok ? 'Correcte' : 'Encara no') + '</b><br>He llegit ' + K(res.leido) + '<br>' +
                '<span class="ap-nota">' + (res.ok ? 'Coincideix amb el conjunt solució.'
                  : 'Revisa el signe, els extrems oberts o tancats i si manca alguna solució.') + '</span>'
            }]);
          }
        } else {
          corregido = null;
          h += aviso('Escriu la teva resposta a la casella i es corregirà sola. ' +
            '<b>Pista:</b> ' + est.pista);
        }
        if (verSol) {
          h += '<h5 class="ap-sub">Solució pas a pas</h5>';
          h += est.resuelve();
        }
        h += S.kvs(['Intents: ' + marcador.total, 'Encerts: ' + marcador.bien,
          'Percentatge: ' + (marcador.total ? Math.round(100 * marcador.bien / marcador.total) : 0) + ' %']);
        return h;
      });
  };

  /* ==================================================================
     14 · autoevaluación final del tema
     ================================================================== */
  var QUIZ = [
    {
      p: 'L\'equació $\\sin x = \\dfrac{1}{2}$, en tots els nombres reals, té…',
      ops: ['dues solucions', 'quatre solucions', 'infinites solucions'],
      ok: 2,
      expl: 'Les raons trigonomètriques són periòdiques: cada solució del primer gir genera una família ' +
        'sencera en sumar-li $2k\\pi$. Hi ha infinites solucions, encara que només dues siguin a $[0,2\\pi)$.'
    },
    {
      p: 'L\'equació $\\cos x = \\dfrac{3}{2}$…',
      ops: ['té dues solucions', 'no té solució', 'té una sola solució'],
      ok: 1,
      expl: 'El cosinus d\'un angle és l\'abscissa d\'un punt de la circumferència de ràdio 1, així que ' +
        'sempre està entre $-1$ i $1$. Com que $\\dfrac{3}{2} > 1$, no hi ha cap angle possible.'
    },
    {
      p: 'Les solucions de $\\cos x = 0$ en el primer gir $[0,2\\pi)$ són...',
      ops: ['\\(0\\) i \\(\\pi\\)', '\\(\\pi/2\\) i \\(3\\pi/2\\)', 'només \\(\\pi/2\\)'],
      ok: 1,
      expl: 'El cosinus s\'anul·la en els dos punts de la circumferència que estan sobre l\'eix vertical: ' +
        '$x = \\dfrac{\\pi}{2}$ i $x = \\dfrac{3\\pi}{2}$.'
    },
    {
      p: 'La família de solucions de $\\tan x = 1$ és…',
      ops: ['\\(\\pi/4 + 2k\\pi\\)', '\\(\\pi/4 + k\\pi\\)', '\\(\\pi/4 + 2k\\pi\\) i \\(3\\pi/4 + 2k\\pi\\)'],
      ok: 1,
      expl: 'La tangent té període $\\pi$, no $2\\pi$: per això les solucions s\'agrupen en una sola ' +
        'família amb $+k\\pi$.'
    },
    {
      p: 'Si $-2x > 6$, llavors...',
      ops: ['\\(x > -3\\)', '\\(x < -3\\)', '\\(x > 3\\)'],
      ok: 1,
      expl: 'En dividir els dos membres entre $-2$, que és negatiu, el sentit de la desigualtat canvia: ' +
        'queda $x < -3$.'
    },
    {
      p: 'El conjunt solució de $0\\cdot x > 5$ és...',
      ops: ['\\(\\mathbb{R}\\)', 'el conjunt buit', '\\(x > 5\\)'],
      ok: 1,
      expl: 'En desaparèixer la incògnita queda $0 > 5$, que és fals: cap nombre la compleix.'
    },
    {
      p: 'A la inequació $\\dfrac{x-1}{x+2} \\geq 0$, el valor $x = -2$...',
      ops: ['pertany a la solució', 'no pertany, perquè anul·la el denominador', 'pertany només si la desigualtat no és estricta'],
      ok: 1,
      expl: 'A $x=-2$ la fracció no existeix. Els pols s\'exclouen sempre, encara que la desigualtat admeti ' +
        'la igualtat; per això apareixen com a extrems oberts.'
    },
    {
      p: 'El conjunt solució de $x^2 + 1 > 0$ és...',
      ops: ['\\(\\mathbb{R}\\)', 'el conjunt buit', '\\((-1,1)\\)'],
      ok: 0,
      expl: 'El discriminant és negatiu i $a>0$: la paràbola queda sencera per sobre de l\'eix, així que la ' +
        'desigualtat es compleix sempre.'
    },
    {
      p: 'El conjunt solució de $x^2 - 4 \\leq 0$ és...',
      ops: ['\\((-\\infty,-2] \\cup [2,+\\infty)\\)', '\\([-2,2]\\)', '\\((-2,2)\\)'],
      ok: 1,
      expl: 'Les arrels són $-2$ i $2$, i la paràbola està per sota de l\'eix entre elles. Com que la ' +
        'desigualtat admet la igualtat, els extrems entren: $[-2,2]$.'
    },
    {
      p: 'El conjunt solució de $|x-3| < 2$ és...',
      ops: ['\\((1,5)\\)', '\\((-\\infty,1) \\cup (5,+\\infty)\\)', '\\([1,5]\\)'],
      ok: 0,
      expl: 'Es llegeix com una distància: els nombres que disten de $3$ menys de $2$ formen l\'interval ' +
        'obert $(1,5)$, és a dir, $1 < x < 5$.'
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
      var ops = [{ value: '', label: '— tria —' }];
      q.limpio.forEach(function (t, j) {
        ops.push({ value: String(j), label: String.fromCharCode(97 + j) + ') ' + t });
      });
      return { id: 'q' + i, label: 'Pregunta ' + (i + 1), type: 'select', value: '', options: ops, ancho: '13rem' };
    });
    campos.push({ id: 'bVer', type: 'button', label: 'Mostra totes les respostes comentades', click: function () { verTodo = true; } });
    campos.push({
      type: 'presets', list: [
        { label: 'Buida les respostes', apply: function (c) { verTodo = false; QUIZ.forEach(function (q, i) { c['q' + i].value = ''; }); } },
        { label: 'Oculta els comentaris', apply: function () { verTodo = false; } }
      ]
    });

    S.shell(node, 'Autoavaluació del tema',
      'Deu preguntes de repàs sobre equacions trigonomètriques i inequacions. Tria una resposta a cada ' +
      'desplegable: la correcció apareix a l\'instant. El botó de sota mostra tots els comentaris, ' +
      'fes-lo servir només després d\'haver-ho intentat.',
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
          var estado = elegida === null ? S.badge('sense contestar', 'info')
            : acierto ? S.badge('correcta', 'si') : S.badge('incorrecta', 'no');
          var coment = (verTodo || (elegida !== null && !acierto))
            ? '<div class="ap-nota">' + (elegida !== null && !acierto
              ? 'La resposta correcta és la <b>' + String.fromCharCode(97 + q.ok) + '</b>. ' : '') + q.expl + '</div>'
            : (elegida !== null && acierto ? '<div class="ap-nota">' + q.expl + '</div>' : '');
          return [enun, estado + coment];
        });
        h += S.tabla(['Pregunta', 'Correcció'], filas, { thPrimera: false });
        var pct = contestadas ? Math.round(100 * bien / contestadas) : 0;
        h += S.resultado(bien + ' / ' + QUIZ.length, 'respostes correctes');
        h += S.kvs(['Contestades: ' + contestadas + ' de ' + QUIZ.length, 'Encerts: ' + bien,
          'Percentatge sobre les contestades: ' + pct + ' %']);
        h += aviso(contestadas < QUIZ.length
          ? 'Encara et queden preguntes per contestar. Cap pregunta no demana càlculs llargs: totes es ' +
            'responen raonant sobre el tipus d\'equació o d\'inequació.'
          : (bien === QUIZ.length
            ? 'Test complet i sense errors. Passa a l\'entrenador d\'exercicis i treballa el nivell 3.'
            : 'Repassa els apartats de les preguntes fallades abans de seguir amb els exercicis proposats.'));
        return h;
      });
  };

  S.extraC = true;
  if (S.monta) S.monta();
})();
