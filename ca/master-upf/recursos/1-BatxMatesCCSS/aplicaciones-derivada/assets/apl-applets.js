/* =====================================================================
   apl-applets.js — APLICACIONES DE LA DERIVADA · 1r Batx Mates CCSS
   Motor unico del tema. Apartados 1 a 5: crecimiento, curvatura,
   representacion de funciones, polinomicas y racionales.

   UBICACION
     es/master-upf/recursos/1-BatxMatesCCSS/aplicaciones-derivada/assets/apl-applets.js

   API PUBLICA
     window.APL.reg(clave, fn)   registra un applet nuevo
     window.APL.boot()           vuelve a barrer el documento
     window.APL.core             nucleo reutilizable por un modulo de ampliacion

   ARRANQUE
     Se carga con defer. Con readyState 'loading' espera el evento; en
     cualquier otro estado cede el turno con setTimeout(boot, 0) para que
     los demas scripts diferidos terminen de registrar sus applets antes
     del barrido. Es el criterio unificado de los siete motores del curso.

   ALCANCE MATEMATICO
     Polinomios de cualquier grado y funciones racionales cociente de dos
     polinomios. Cubre todo lo que pide el curriculo de 1 de bachillerato
     en este tema. Las raices se localizan por muestreo y biseccion, lo
     que es exacto a efectos practicos y evita depender de factorizacion.

   CONVENIOS DE FORMATO
     T()     envuelve TeX y lo pasa por KaTeX.
     key()   resalta un termino con .ap-key.
     Nunca se numeran los titulos de los applets: llevan nombre propio,
     por ejemplo «Applet · Monotonia y signo de la derivada».
   ===================================================================== */

(function () {
  'use strict';

  /* ---------------------------------------------------------------- */
  /* 1. REGISTRO                                                      */
  /* ---------------------------------------------------------------- */

  var REG = {};
  function reg(k, fn) { REG[k] = fn; }

  /* ---------------------------------------------------------------- */
  /* 2. FORMATO                                                       */
  /* ---------------------------------------------------------------- */

  function T(tex) {
    if (typeof window.katex === 'undefined') return '<code>' + tex + '</code>';
    try {
      if (window.MX) tex = window.MX.limpiaTex(tex);
      return window.katex.renderToString(tex, { throwOnError: false });
    } catch (e) {
      return '<code>' + tex + '</code>';
    }
  }

  function key(s) { return '<span class="ap-key">' + s + '</span>'; }
  function ok(s) { return '<span class="ap-ok">' + s + '</span>'; }
  function bad(s) { return '<span class="ap-bad">' + s + '</span>'; }
  function chip(s) { return '<span class="ap-chip">' + s + '</span>'; }

  /* Numero legible: entero si lo es, tres decimales si no. */
  function num(x) {
    if (!isFinite(x)) return '\\text{no definit}';
    var r = Math.round(x);
    if (Math.abs(x - r) < 1e-9) return String(r);
    return String(Math.round(x * 1000) / 1000);
  }

  /* ---------------------------------------------------------------- */
  /* 3. POLINOMIOS. Un polinomio es un array de coeficientes donde    */
  /*    el indice es el exponente: [2,0,1] representa x^2 + 2.        */
  /* ---------------------------------------------------------------- */

  /* 2 · 0.5 · 3/4 (y nada más) */
  function numero(t) {
    var m = /^(\d+(?:\.\d*)?|\.\d+)(?:\/(\d+(?:\.\d*)?))?$/.exec(t);
    return m ? parseFloat(m[1]) / (m[2] ? parseFloat(m[2]) : 1) : NaN;
  }

  function parsePoly(s) {
    s = String(s).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\*/g, '').replace(/,/g, '.')
      .replace(/²/g, '^2').replace(/³/g, '^3');
    if (!s) return null;
    if (s.charAt(0) !== '-' && s.charAt(0) !== '+') s = '+' + s;
    var re = /([+-])([^+-]+)/g, m, c = [], usado = 0;
    while ((m = re.exec(s)) !== null) {
      usado += m[0].length;
      var sg = (m[1] === '-') ? -1 : 1, t = m[2], coef, pw;
      var i = t.indexOf('x');
      if (i < 0) {
        coef = numero(t); pw = 0;
      } else {
        var a = t.slice(0, i), b = t.slice(i + 1);
        coef = (a === '') ? 1 : numero(a);
        if (b === '') pw = 1;
        else if (/^\^\d+$/.test(b)) pw = parseInt(b.slice(1), 10);
        else return null;
      }
      if (!isFinite(coef) || !isFinite(pw) || pw < 0 || pw > 12) return null;
      c[pw] = (c[pw] || 0) + sg * coef;
    }
    if (usado !== s.length) return null;
    for (var k = 0; k < c.length; k++) if (c[k] === undefined) c[k] = 0;
    while (c.length > 1 && c[c.length - 1] === 0) c.pop();
    return c.length ? c : null;
  }

  function polyEval(c, x) {
    var y = 0;
    for (var i = c.length - 1; i >= 0; i--) y = y * x + c[i];
    return y;
  }

  function polyDeriv(c) {
    if (c.length <= 1) return [0];
    var d = [];
    for (var i = 1; i < c.length; i++) d[i - 1] = c[i] * i;
    return d;
  }

  function polyTex(c) {
    var partes = [], i, a;
    for (i = c.length - 1; i >= 0; i--) {
      a = c[i];
      if (a === 0) continue;
      var sg = a < 0 ? '-' : '+';
      var abs = Math.abs(a);
      var co = (abs === 1 && i > 0) ? '' : num(abs);
      var vx = i === 0 ? '' : (i === 1 ? 'x' : 'x^{' + i + '}');
      partes.push((partes.length === 0 ? (a < 0 ? '-' : '') : sg) + co + vx);
    }
    if (!partes.length) return '0';
    return partes.join('');
  }

  function polyGrado(c) { return c.length - 1; }

  /* Division entera de polinomios, para la asintota oblicua. */
  function polyDiv(n, d) {
    var r = n.slice(), q = [], i, k, f;
    var gd = polyGrado(d);
    for (i = polyGrado(r) - gd; i >= 0; i--) {
      f = r[i + gd] / d[gd];
      q[i] = f;
      for (k = 0; k <= gd; k++) r[i + k] -= f * d[k];
    }
    for (i = 0; i < q.length; i++) if (q[i] === undefined) q[i] = 0;
    while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12) r.pop();
    return { q: q.length ? q : [0], r: r };
  }

  /* Raíces reales, incluidas las múltiples: entre dos puntos críticos
     consecutivos un polinomio es monótono, así que basta mirar esos
     intervalos y los propios puntos críticos. */
  function escala(p, x) {
    var t = 0, i;
    for (i = 0; i < p.length; i++) t += Math.abs(p[i] * Math.pow(x, i));
    return Math.max(1, t);
  }
  function anula(p, x) { return Math.abs(polyEval(p, x)) <= 1e-9 * escala(p, x); }

  function polyRaices(c, xmin, xmax) {
    if (polyGrado(c) < 1) return [];
    xmin = (xmin === undefined) ? -40 : xmin;
    xmax = (xmax === undefined) ? 40 : xmax;
    var n = polyGrado(c), B = 0, i;
    for (i = 0; i < n; i++) B = Math.max(B, Math.abs(c[i] / c[n]));
    B += 1;
    function todas(p) {
      var g = polyGrado(p), res = [], j, k, a, b, m;
      if (g < 1) return res;
      if (g === 1) return [-p[0] / p[1]];
      var pts = [-B].concat(todas(polyDeriv(p)).filter(function (x) { return x > -B && x < B; })).concat([B]);
      for (j = 0; j < pts.length; j++) if (anula(p, pts[j])) res.push(pts[j]);
      for (j = 0; j < pts.length - 1; j++) {
        a = pts[j]; b = pts[j + 1];
        if (anula(p, a) || anula(p, b) || polyEval(p, a) * polyEval(p, b) > 0) continue;
        for (k = 0; k < 90; k++) {
          m = (a + b) / 2;
          if (polyEval(p, a) * polyEval(p, m) <= 0) b = m; else a = m;
        }
        res.push((a + b) / 2);
      }
      res.sort(function (u, v) { return u - v; });
      return res.filter(function (v, q) { return !q || v - res[q - 1] > 1e-6; });
    }
    return todas(c).map(function (v) {
      var r = Math.round(v * 1e6) / 1e6;
      if (Math.abs(v - r) < 1e-7) v = r;
      return v === 0 ? 0 : v;
    }).filter(function (v) { return v >= xmin - 1e-9 && v <= xmax + 1e-9; });
  }

  function multiplicidad(c, r) {
    var m = 0, p = c;
    while (m < 12 && anula(p, r)) {
      m++;
      if (p.length === 1) break;
      p = polyDeriv(p);
    }
    return m;
  }

  /* Una función solo puede ser par o impar si su dominio es simétrico. */
  function dominioSimetrico(polos) {
    return polos.every(function (r) { return polos.some(function (q) { return Math.abs(q + r) < 1e-6; }); });
  }

  /* Cancela los factores (x − r) comunes a numerador y denominador. */
  function simplifica(f) {
    var n = f.n.slice(), d = f.d.slice(), cambia = false;
    polyRaices(f.d, -40, 40).forEach(function (r) {
      while (polyGrado(d) > 0 && anula(n, r) && anula(d, r)) {
        n = polyDiv(n, [-r, 1]).q; d = polyDiv(d, [-r, 1]).q; cambia = true;
      }
    });
    function limpio(v) { var q = Math.round(v); return Math.abs(v - q) < 1e-9 ? q : v; }
    if (cambia && polyGrado(d) === 0) { var k0 = d[0]; n = n.map(function (v) { return v / k0; }); d = [1]; }
    return { n: n.map(limpio), d: d.map(limpio), cambia: cambia };
  }

  /* Qué ocurre en un cero del denominador: hueco o asíntota vertical. */
  function enPolo(f, r) {
    var mn = multiplicidad(f.n, r), md = multiplicidad(f.d, r);
    if (mn >= md) {
      var y = 0, n = f.n, d = f.d, k;
      if (mn === md) {
        for (k = 0; k < md; k++) { n = polyDeriv(n); d = polyDeriv(d); }
        y = polyEval(n, r) / polyEval(d, r);
      }
      return { hueco: true, y: y, mn: mn, md: md };
    }
    return { hueco: false, mn: mn, md: md, izq: racEval(f, r - 1e-4) > 0, der: racEval(f, r + 1e-4) > 0 };
  }

  /* ---------------------------------------------------------------- */
  /* 4. FUNCIONES RACIONALES: cociente de dos polinomios.             */
  /* ---------------------------------------------------------------- */

  function parseRac(s) {
    s = String(s).replace(/\s+/g, '');
    var prof = 0, corte = -1, i, ch;
    for (i = 0; i < s.length; i++) {
      ch = s.charAt(i);
      if (ch === '(') prof++;
      else if (ch === ')') prof--;
      else if (ch === '/' && prof === 0) { corte = i; break; }
    }
    var quita = function (t) {
      t = t.replace(/\s+/g, '');
      while (t.charAt(0) === '(' && t.charAt(t.length - 1) === ')') t = t.slice(1, -1);
      return t;
    };
    if (corte < 0) {
      var p = parsePoly(s);
      return p ? { n: p, d: [1] } : null;
    }
    var n = parsePoly(quita(s.slice(0, corte)));
    var d = parsePoly(quita(s.slice(corte + 1)));
    if (!n || !d) return null;
    return { n: n, d: d };
  }

  function racEval(f, x) {
    var dd = polyEval(f.d, x);
    if (Math.abs(dd) < 1e-12) return NaN;
    return polyEval(f.n, x) / dd;
  }

  function racTex(f) {
    if (f.d.length === 1 && f.d[0] === 1) return polyTex(f.n);
    return '\\dfrac{' + polyTex(f.n) + '}{' + polyTex(f.d) + '}';
  }

  /* Derivada por la regla del cociente, devuelta como racional. */
  function racDeriv(f) {
    if (f.d.length === 1 && f.d[0] === 1) return { n: polyDeriv(f.n), d: [1] };
    var np = polyDeriv(f.n), dp = polyDeriv(f.d);
    var A = polyMul(np, f.d), B = polyMul(f.n, dp);
    return { n: polySub(A, B), d: polyMul(f.d, f.d) };
  }

  function polyMul(a, b) {
    var r = [], i, j;
    for (i = 0; i < a.length + b.length - 1; i++) r[i] = 0;
    for (i = 0; i < a.length; i++)
      for (j = 0; j < b.length; j++) r[i + j] += a[i] * b[j];
    while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12) r.pop();
    return r;
  }

  function polySub(a, b) {
    var n2 = Math.max(a.length, b.length), r = [], i;
    for (i = 0; i < n2; i++) r[i] = (a[i] || 0) - (b[i] || 0);
    while (r.length > 1 && Math.abs(r[r.length - 1]) < 1e-12) r.pop();
    return r;
  }

  /* ---------------------------------------------------------------- */
  /* 5. ESQUELETO DE UN APPLET                                        */
  /* ---------------------------------------------------------------- */

  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html !== undefined) e.innerHTML = html;
    return e;
  }

  function shell(node, titulo, ayudas) {
    var out = MX.shell(node, { title: titulo, bullets: ayudas });
    return { caja: node, ctr: node.querySelector('.mx-controls'), out: out };
  }

  function fila(padre, etiqueta, control) {
    if (control.tagName === 'BUTTON') {
      control.classList.add('ap-chip', 'ap-chip-accion');
      padre.parentNode.querySelector('.mx-presets').appendChild(control);
      return control;
    }
    var g = padre.querySelector('.mx-inputs');
    if (!g) { g = el('div', 'mx-inputs'); padre.appendChild(g); }
    var campo = MX.campo(etiqueta, control);
    g.appendChild(campo);
    MX.kt(campo);
    return campo;
  }

  function entrada(valor, mini) {
    var i = el('input', 'ap-in' + (mini ? ' ap-mini' : ''));
    i.type = 'text';
    i.value = valor;
    i.spellcheck = false;
    return i;
  }

  function boton(texto) {
    var b = el('button', 'ap-btn', texto);
    b.type = 'button';
    return b;
  }

  function selector(opciones) {
    var s = el('select', 'ap-sel'), i, o;
    for (i = 0; i < opciones.length; i++) {
      o = el('option', null, opciones[i][1]);
      o.value = opciones[i][0];
      s.appendChild(o);
    }
    return s;
  }

  function paso(padre, html, aviso) {
    padre.appendChild(el('div', 'ap-step' + (aviso ? ' ap-warn' : ''), html));
  }

  /* resultado destacado, con el mismo formato que los applets de 2.º */
  function destaca(padre, valor, etiqueta) {
    padre.appendChild(el('div', 'ap-res', '<span class="ap-res-num">' + valor + '</span><span class="ap-res-lab">' + etiqueta + '</span>'));
  }

  /* Ejecuta fn cada vez que el usuario cambia algo. */
  function vivo(controles, fn) {
    var root = controles[0].closest('.mx-applet');
    var out = root.querySelector('.mx-out');
    var lienzos = Array.prototype.filter.call(root.children, function (c) { return c.classList.contains('mx-lienzo'); });
    function run() {
      lienzos.forEach(function (c) { c.innerHTML = ''; root.appendChild(c); });
      try { fn(); }
      catch (e) {
        out.innerHTML = '';
        paso(out, MX.esc(e && e.message ? e.message : String(e)), true);
      }
      lienzos.forEach(function (c) { if (c.parentNode === root) out.appendChild(c); });
      MX.kt(out);
      MX.decora(out);
    }
    var i;
    for (i = 0; i < controles.length; i++) {
      controles[i].addEventListener('input', run);
      controles[i].addEventListener('change', run);
    }
    run();
    MX.observa(out, run);
  }

  /* ---------------------------------------------------------------- */
  /* 6. GRAFICA sobre canvas                                          */
  /* ---------------------------------------------------------------- */

  /* Las gráficas se dibujan en SVG con el núcleo común (MX.grafica). */
  function lienzo(ancho, alto) {
    var c = el('div', 'mx-lienzo');
    c._alto = alto / ancho;
    return c;
  }

  /* opts: {xmin,xmax,ymin,ymax, curvas:[{f,color,grosor}], puntos:[{x,y,color,etiqueta}],
            vlineas:[{x,color}], hlineas:[{y,color}], rectas:[{m,b,color}] } */
  function dibuja(cv, o) {
    var W = MX.ancho(cv.parentNode);
    cv.innerHTML = MX.grafica({
      W: W, H: Math.max(cv._alto < 0.3 ? 170 : 240, Math.min(400, Math.round(W * cv._alto * 1.15))),
      x0: o.xmin, x1: o.xmax, y0: o.ymin, y1: o.ymax,
      curvas: (o.curvas || []).map(function (c) { return { f: c.f, color: c.color, w: c.grosor }; }),
      pts: (o.puntos || []).map(function (q) {
        return { x: q.x, y: q.y, color: q.color, open: q.abierto, label: q.etiqueta ? MX.escribe(q.etiqueta).replace(/-(?=\d)/g, '−') : null };
      }),
      vlines: o.vlineas, hlines: o.hlineas,
      rectas: (o.rectas || []).map(function (r) { return { m: r.m, n: r.b, color: r.color }; })
    });
  }

  /* Rango vertical automatico a partir de una muestra. */
  function rangoY(f, xmin, xmax) {
    var vs = [], k, x, y;
    for (k = 0; k <= 400; k++) {
      x = xmin + (xmax - xmin) * k / 400;
      y = f(x);
      if (isFinite(y)) vs.push(y);
    }
    if (!vs.length) return { ymin: -5, ymax: 5 };
    vs.sort(function (a, b) { return a - b; });
    var lo = vs[Math.floor(vs.length * 0.04)], hi = vs[Math.floor(vs.length * 0.96)];
    if (!isFinite(lo) || !isFinite(hi) || hi - lo < 1e-6) { lo = lo - 3; hi = hi + 3; }
    var m = (hi - lo) * 0.18;
    return { ymin: lo - m, ymax: hi + m };
  }

  /* ---------------------------------------------------------------- */
  /* 7. TABLA DE SIGNOS                                               */
  /* ---------------------------------------------------------------- */

  /* puntos: valores que parten la recta. eval: funcion a evaluar.
     Devuelve HTML de tabla con el signo en cada intervalo. */
  function tablaSignos(puntos, evalF, etiquetaFn, etiquetaEfecto) {
    var ps = puntos.slice().sort(function (a, b) { return a - b; });
    var cortes = [-Infinity].concat(ps).concat([Infinity]);
    var filas1 = '<tr><th>Interval</th>';
    var filas2 = '<tr><td>' + etiquetaFn + '</td>';
    var filas3 = '<tr><td>' + etiquetaEfecto[0] + '</td>';
    var i, a, b, mid, s;
    for (i = 0; i < cortes.length - 1; i++) {
      a = cortes[i]; b = cortes[i + 1];
      if (a === -Infinity && b === Infinity) mid = 0;
      else if (a === -Infinity) mid = b - 1;
      else if (b === Infinity) mid = a + 1;
      else mid = (a + b) / 2;
      s = evalF(mid);
      var iv = '(' + (a === -Infinity ? '-\\infty' : num(a)) + ',\\ ' +
               (b === Infinity ? '+\\infty' : num(b)) + ')';
      filas1 += '<th>' + T(iv) + '</th>';
      filas2 += '<td>' + (s > 0 ? ok('+') : (s < 0 ? bad('-') : '0')) + '</td>';
      filas3 += '<td>' + (s > 0 ? etiquetaEfecto[1] : (s < 0 ? etiquetaEfecto[2] : '?')) + '</td>';
    }
    return '<table class="ap-tabla">' + filas1 + '</tr>' + filas2 + '</tr>' + filas3 + '</tr></table>';
  }

  /* ---------------------------------------------------------------- */
  /* 8. AYUDAS DE SINTAXIS, comunes a todos los applets               */
  /* ---------------------------------------------------------------- */

  var SINTAXIS = [
    'Escriu la potència amb l\'accent circumflex: <code>x^3</code> és ' + T('x^{3}') + '.',
    'El producte per un nombre va enganxat: <code>3x^2</code>, <code>-2x</code>, <code>5</code>.',
    'Suma i resta els termes sense espais ni parèntesis: <code>x^3-3x^2+2</code>.',
    'Per a una funció racional fes servir la barra: <code>(x^2-1)/(x-2)</code>.',
    'Si escrius alguna cosa que no entén, l\'applet t\'avisa i no canvia la gràfica.'
  ];

  function leePoly(campo, salida) {
    var c = parsePoly(campo.value);
    if (!c) {
      paso(salida, 'No entenc <code>' + campo.value + '</code>. Revisa la sintaxi.', true);
      return null;
    }
    return c;
  }

  function leeRac(campo, salida) {
    var f = parseRac(campo.value);
    if (!f) {
      paso(salida, 'No entenc <code>' + campo.value + '</code>. Revisa la sintaxi.', true);
      return null;
    }
    return f;
  }

  /* ================================================================ */
  /* APPLETS DEL APARTADO 1: CRECIMIENTO Y DECRECIMIENTO              */
  /* ================================================================ */

  reg('monotonia', function (node) {
    var o = shell(node, 'Applet · Monotonia i signe de la derivada', [
      'Escriu una funció polinòmica i l\'applet calcula ' + T("f'(x)") +
        ', cerca on s\'anul·la i construeix la ' + key('taula de signes') + '.',
      'La gràfica pinta en ' + ok('verd') + ' els trams creixents i en ' +
        bad('vermell') + ' els decreixents, perquè vegis la relació d\'un cop d\'ull.',
      'Comença amb <code>x^3-3x</code>: la derivada és ' + T("3x^{2}-3") +
        ', que s\'anul·la en ' + T('x=-1') + ' i ' + T('x=1') + '.',
      'Prova <code>x^3</code>: la derivada s\'anul·la en ' + T('x=0') +
        ' però la funció no deixa de créixer. Aquest cas és important.',
      'Prova <code>x^2</code>, <code>-x^2+4x</code> i <code>x^4-2x^2</code>.'
    ].concat(SINTAXIS));

    var cf = entrada('x^3-3x');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 380);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out);
      if (!c) return;
      var d = polyDeriv(c);
      var raices = polyRaices(d, -20, 20);

      paso(o.out, 'Funció: ' + T('f(x)=' + polyTex(c)));
      paso(o.out, 'Derivada: ' + T("f'(x)=" + polyTex(d)));

      if (!raices.length) {
        paso(o.out, 'La derivada no s\'anul·la en cap punt, així que ' +
          'manté el signe en tot ' + T('\\mathbb{R}') + '.');
      } else {
        var lista = raices.map(function (r) { return T('x=' + num(r)); }).join(', ');
        paso(o.out, 'La derivada s\'anul·la en ' + lista +
          '. Aquests són els ' + key('punts crítics') + '.');
      }

      paso(o.out, tablaSignos(raices, function (x) { return polyEval(d, x); },
        T("f'(x)"), ['f(x)', ok('creix'), bad('decreix')]));

      /* Clasificacion por cambio de signo. */
      var i, cls = [];
      for (i = 0; i < raices.length; i++) {
        var r = raices[i];
        var iz = polyEval(d, r - 0.01), de = polyEval(d, r + 0.01);
        var tipo;
        if (iz > 0 && de < 0) tipo = 'màxim relatiu';
        else if (iz < 0 && de > 0) tipo = 'mínim relatiu';
        else tipo = 'no és extrem, només tangent horitzontal';
        cls.push(T('x=' + num(r)) + ': ' + key(tipo) +
          ', amb ' + T('f(' + num(r) + ')=' + num(polyEval(c, r))));
      }
      if (cls.length) paso(o.out, cls.join('<br>'));

      var rg = rangoY(function (x) { return polyEval(c, x); }, -5, 5);
      var curvas = [];
      /* Un tramo por intervalo de signo constante, con su color. */
      var cortes = [-6].concat(raices).concat([6]);
      for (i = 0; i < cortes.length - 1; i++) {
        (function (a, b) {
          var mid = (a + b) / 2;
          var sg = polyEval(d, mid);
          curvas.push({
            color: sg >= 0 ? '#1e8449' : '#c0392b',
            grosor: 2.6,
            f: function (x) { return (x >= a && x <= b) ? polyEval(c, x) : NaN; }
          });
        })(cortes[i], cortes[i + 1]);
      }
      dibuja(cv, {
        xmin: -5, xmax: 5, ymin: rg.ymin, ymax: rg.ymax,
        curvas: curvas,
        puntos: raices.map(function (r) {
          return { x: r, y: polyEval(c, r), etiqueta: 'x=' + num(r) };
        })
      });
    });
  });

  reg('extremos2', function (node) {
    var o = shell(node, 'Applet · Extrems amb la segona derivada', [
      'El criteri de la segona derivada evita construir la taula de signes: ' +
        'n\'hi ha prou d\'avaluar ' + T("f''") + ' en cada punt crític.',
      'Si ' + T("f''(a)>0") + ' hi ha ' + key('mínim') + '. Si ' + T("f''(a)<0") +
        ' hi ha ' + key('màxim') + '. Si ' + T("f''(a)=0") + ' el criteri no decideix.',
      'Prova <code>x^3-3x</code> i compara amb l\'applet anterior.',
      'Prova <code>x^4</code>: aquí ' + T("f''(0)=0") + ' i el criteri falla, ' +
        'tot i que hi ha mínim. És el cas que cal conèixer.',
      'Prova <code>x^3-6x^2+9x</code> i <code>-x^3+3x^2</code>.'
    ].concat(SINTAXIS));

    var cf = entrada('x^3-6x^2+9x');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 380);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out);
      if (!c) return;
      var d1 = polyDeriv(c), d2 = polyDeriv(d1);
      var crit = polyRaices(d1, -20, 20);

      paso(o.out, T('f(x)=' + polyTex(c)) + '<br>' +
        T("f'(x)=" + polyTex(d1)) + '<br>' + T("f''(x)=" + polyTex(d2)));

      if (!crit.length) {
        paso(o.out, 'Sense punts crítics: la funció és monòtona i no té extrems relatius.');
      }
      var i, pts = [], claves = [];
      for (i = 0; i < crit.length; i++) {
        var a = crit[i], v2 = polyEval(d2, a), y = polyEval(c, a);
        var txt = T("f''(" + num(a) + ')=' + num(v2)) + ' \u2192 ';
        var color = '#c0392b';
        if (Math.abs(v2) < 1e-9) {
          var iz = polyEval(d1, a - 0.01), de = polyEval(d1, a + 0.01);
          txt += 'el criteri ' + bad('no decideix') + '. Tornant al signe de ' + T("f'") + ': ';
          if (iz > 0 && de < 0) txt += key('màxim');
          else if (iz < 0 && de > 0) txt += key('mínim');
          else txt += key('no hi ha extrem');
        } else if (v2 > 0) { txt += key('mínim relatiu'); color = '#1e8449'; }
        else { txt += key('màxim relatiu'); }
        txt += ' en ' + T('(' + num(a) + ',\\ ' + num(y) + ')');
        paso(o.out, txt);
        var tipoE = Math.abs(v2) >= 1e-9 ? (v2 > 0 ? 'mínim relatiu' : 'màxim relatiu')
          : (iz > 0 && de < 0 ? 'màxim relatiu' : iz < 0 && de > 0 ? 'mínim relatiu' : '');
        if (tipoE) claves.push([T('(' + num(a) + ',\\ ' + num(y) + ')'), tipoE]);
        pts.push({ x: a, y: y, color: color, etiqueta: 'x=' + num(a) });
      }
      claves.forEach(function (r) { destaca(o.out, r[0], r[1]); });

      var rg = rangoY(function (x) { return polyEval(c, x); }, -5, 6);
      dibuja(cv, {
        xmin: -5, xmax: 6, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: function (x) { return polyEval(c, x); }, color: '#1f6feb' }],
        puntos: pts
      });
    });
  });

  reg('trescurvas', function (node) {
    var o = shell(node, 'Applet · Comparador de f, f prima i f segona', [
      'Les tres gràfiques comparteixen l\'eix horitzontal, així que pots llegir ' +
        'en vertical què li passa a cadascuna en el mateix valor de ' + T('x') + '.',
      'Fixa\'t en la regla clau: on ' + T("f'") + ' creua el zero, ' + T('f') +
        ' té un pic o una vall.',
      'I en la segona: on ' + T("f''") + ' creua el zero, ' + T('f') +
        ' canvia de curvatura.',
      'Proveu <code>x^3-3x</code>, <code>x^4-2x^2</code> i <code>x^3</code>.'
    ].concat(SINTAXIS));

    var cf = entrada('x^4-2x^2');
    fila(o.ctr, 'f(x) =', cf);
    var c1 = lienzo(720, 200), c2 = lienzo(720, 200), c3 = lienzo(720, 200);
    o.caja.insertBefore(c1, o.out);
    o.caja.insertBefore(c2, o.out);
    o.caja.insertBefore(c3, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out);
      if (!c) return;
      var d1 = polyDeriv(c), d2 = polyDeriv(d1);
      var xr = 3;

      var pinta = function (cv, coef, color, etiqueta) {
        var rg = rangoY(function (x) { return polyEval(coef, x); }, -xr, xr);
        o.out.appendChild(el('div', 'mx-rotulo', etiqueta));
        o.out.appendChild(cv);
        dibuja(cv, {
          xmin: -xr, xmax: xr, ymin: rg.ymin, ymax: rg.ymax,
          curvas: [{ f: function (x) { return polyEval(coef, x); }, color: color }],
          puntos: polyRaices(coef, -xr, xr).map(function (r) {
            return { x: r, y: 0, color: color, etiqueta: '' };
          })
        });
      };

      o.out.appendChild(el('p', 'ap-note', 'A dalt ' + chip('f') + ', al mig ' + chip("f'") +
        ', a sota ' + chip("f''") + '. Els punts marquen els zeros de cadascuna.'));
      pinta(c1, c, '#1f6feb', T('f(x)=' + polyTex(c)));
      pinta(c2, d1, '#1e8449', T("f'(x)=" + polyTex(d1)));
      pinta(c3, d2, '#8e44ad', T("f''(x)=" + polyTex(d2)));
    });
  });

  reg('partes', function (node) {
    var o = shell(node, 'Applet · Monotonia d\'una funció definida a trossos', [
      'Escriu dues branques polinòmiques i el punt on se separen. L\'applet ' +
        'estudia la monotonia en cada tros per separat.',
      'A més, comprova si les dues branques ' + key('empalmen') +
        ', comparant els valors laterals en el punt de tall.',
      'Prova branca esquerra <code>x^2</code>, branca dreta <code>2x-1</code> i tall <code>1</code>: ' +
        'empalmen i també coincideixen els pendents.',
      'Prova <code>x^2</code> i <code>-x+2</code> amb tall <code>1</code>: ' +
        'empalmen en el valor però no en el pendent, i allà no hi ha derivada.'
    ].concat(SINTAXIS));

    var ci = entrada('x^2', true), cd = entrada('2x-1', true), cc = entrada('1', true);
    fila(o.ctr, 'branca esquerra, per a x < c', ci);
    fila(o.ctr, 'branca dreta, per a x ≥ c', cd);
    fila(o.ctr, 'punt de tall c =', cc);
    var cv = lienzo(720, 360);
    o.caja.insertBefore(cv, o.out);

    vivo([ci, cd, cc], function () {
      o.out.innerHTML = '';
      var pi = leePoly(ci, o.out); if (!pi) return;
      var pd = leePoly(cd, o.out); if (!pd) return;
      var c0 = MX.lee(cc);
      if (!isFinite(c0)) { paso(o.out, 'El punt de tall ha de ser un nombre.', true); return; }

      var vi = polyEval(pi, c0), vd = polyEval(pd, c0);
      var di = polyDeriv(pi), dd = polyDeriv(pd);
      var mi = polyEval(di, c0), md = polyEval(dd, c0);

      paso(o.out, 'Branca esquerra: ' + T('f(x)=' + polyTex(pi)) +
        ', amb derivada ' + T(polyTex(di)));
      paso(o.out, 'Branca dreta: ' + T('f(x)=' + polyTex(pd)) +
        ', amb derivada ' + T(polyTex(dd)));

      if (Math.abs(vi - vd) < 1e-9) {
        paso(o.out, ok('Les branques empalmen') + ': els dos valors en ' +
          T('x=' + num(c0)) + ' coincideixen i valen ' + T(num(vi)) + '.');
        if (Math.abs(mi - md) < 1e-9) {
          paso(o.out, ok('I els pendents també coincideixen') + ', ' +
            T(num(mi)) + ' pels dos costats, així que la funció ' +
            key('és derivable') + ' en el punt de tall.');
        } else {
          paso(o.out, bad('Però els pendents no coincideixen') + ': ' +
            T(num(mi)) + ' per l\'esquerra i ' + T(num(md)) + ' per la dreta. ' +
            'La funció és contínua però ' + key('no derivable') +
            ' allà: hi ha un pic.', true);
        }
      } else {
        paso(o.out, bad('Les branques no empalmen') + ': ' + T(num(vi)) +
          ' per l\'esquerra i ' + T(num(vd)) + ' per la dreta. ' +
          'Hi ha un ' + key('salt') + ', així que no és contínua ni derivable.', true);
      }

      [['esquerra', di, function (r) { return r < c0 - 1e-9; }],
       ['dreta', dd, function (r) { return r > c0 - 1e-9; }]].forEach(function (rama) {
        var d = rama[1];
        var nula = d.every(function (v) { return Math.abs(v) < 1e-12; });
        var rz = nula ? [] : polyRaices(d, -40, 40).filter(rama[2]);
        paso(o.out, 'A la branca ' + rama[0] + ', ' + T("f'") +
          (nula ? ' val sempre ' + T('0') + ': la funció és constant en aquest tram.'
            : rz.length ? ' s\'anul·la en ' + rz.map(function (r) { return T('x=' + num(r)); }).join(', ') + '.'
              : ' no s’anul·la en cap punt del tram.'));
      });

      var F = function (x) { return x < c0 ? polyEval(pi, x) : polyEval(pd, x); };
      var rg = rangoY(F, -4, 4);
      dibuja(cv, {
        xmin: -4, xmax: 4, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [
          { f: function (x) { return x < c0 ? polyEval(pi, x) : NaN; }, color: '#1f6feb' },
          { f: function (x) { return x >= c0 ? polyEval(pd, x) : NaN; }, color: '#e67e22' }
        ],
        vlineas: [{ x: c0, color: '#999' }],
        puntos: Math.abs(vi - vd) < 1e-9 ? [{ x: c0, y: vd, etiqueta: 'tall' }]
          : [{ x: c0, y: vd, color: '#e67e22', etiqueta: 'tall' }, { x: c0, y: vi, color: '#1f6feb', abierto: true, etiqueta: '' }]
      });
    });
  });

  reg('optimiza', function (node) {
    var o = shell(node, 'Applet · Problemes d\'optimització', [
      'Un problema d\'optimització es resol en tres passos: escriure la ' +
        key('funció objectiu') + ', derivar, i buscar on s\'anul·la.',
      'Tria un problema i mou la dada de l\'enunciat. L\'applet planteja la ' +
        'funció, la deriva i localitza l\'òptim.',
      'Observa que el punt on la derivada s\'anul·la és sempre el mateix ' +
        'tipus de punt: el màxim o el mínim que demana l\'enunciat.'
    ]);

    var sel = selector([
      ['cerca', 'Rectangle d\'àrea màxima amb perímetre fix'],
      ['caja', 'Capsa sense tapa de volum màxim a partir d’un cartó quadrat'],
      ['coste', 'Cost mínim de producció'],
      ['suma', 'Dos nombres de suma fixa i producte màxim']
    ]);
    var dato = entrada('20', true);
    fila(o.ctr, 'problema', sel);
    fila(o.ctr, 'dada de l\'enunciat', dato);
    var cv = lienzo(720, 360);
    o.caja.insertBefore(cv, o.out);

    vivo([sel, dato], function () {
      o.out.innerHTML = '';
      var p = MX.lee(dato);
      if (!isFinite(p) || p <= 0) { paso(o.out, 'La dada ha de ser un nombre positiu.', true); return; }
      var tipo = sel.value, coef, enun, varn, xmin = 0, xmax = p, extra = '';

      if (tipo === 'cerca') {
        enun = 'Un rectangle té perímetre ' + T('P=' + num(p)) +
          '. Si un costat mesura ' + T('x') + ', l\'altre mesura ' + T('\\dfrac{' + num(p) + '}{2}-x') + '.';
        coef = [0, p / 2, -1];
        varn = 'A(x)';
        xmax = p / 2;
        extra = 'L\'òptim surt sempre en el quadrat: quan els dos costats són iguals.';
      } else if (tipo === 'caja') {
        enun = 'D\'un cartró quadrat de costat ' + T(num(p)) +
          ' es retallen cantonades de costat ' + T('x') + ' i es doblega. La base mesura ' +
          T(num(p) + '-2x') + ' i l\'altura ' + T('x') + '.';
        coef = [0, p * p, -4 * p, 4];
        varn = 'V(x)';
        xmax = p / 2;
        extra = 'L\'òptim és sempre a ' + T('x=\\dfrac{L}{6}') + ', un sisè del costat. La derivada també s’anul·la a ' +
          T('x=\\dfrac{L}{2}') + ', però allà la capsa no tindria base: queda fora del domini del problema.';
      } else if (tipo === 'coste') {
        enun = 'El cost de fabricar ' + T('x') + ' unitats és ' +
          T('C(x)=x^{2}-' + num(p) + 'x+' + num(p * p / 2)) + '. Busquem el mínim.';
        coef = [p * p / 2, -p, 1];
        varn = 'C(x)';
        xmax = p * 1.5;
        extra = 'Aquí busquem un mínim, no un màxim, però el mètode és idèntic.';
      } else {
        enun = 'Dos nombres sumen ' + T(num(p)) + '. Si un és ' + T('x') +
          ', l\'altre és ' + T(num(p) + '-x') + ' i el seu producte és ' + T('x(' + num(p) + '-x)') + '.';
        coef = [0, p, -1];
        varn = 'P(x)';
        extra = 'El producte màxim s\'obté sempre quan els dos nombres són iguals.';
      }

      var d1 = polyDeriv(coef), d2 = polyDeriv(d1);
      var crit = polyRaices(d1, xmin - 1, xmax + 1).filter(function (r) {
        return r > xmin + 1e-6 && r < xmax - 1e-6;
      });

      paso(o.out, enun);
      paso(o.out, 'Funció objectiu: ' + T(varn + '=' + polyTex(coef)));
      paso(o.out, 'Derivem: ' + T(varn.charAt(0) + "'(x)=" + polyTex(d1)));

      var pts = [];
      if (!crit.length) {
        paso(o.out, 'La derivada no s\'anul·la dins de l\'interval amb sentit físic.', true);
      } else {
        var i;
        for (i = 0; i < crit.length; i++) {
          var a = crit[i], y = polyEval(coef, a), v2 = polyEval(d2, a);
          paso(o.out, 'S\'anul·la en ' + T('x=' + num(a)) + '. Com que ' +
            T(varn.charAt(0) + "''=" + num(v2)) + ', es tracta d\'un ' +
            key(v2 < 0 ? 'màxim' : 'mínim') + ', amb valor òptim ' +
            T(num(y)) + '.');
          destaca(o.out, T('x=' + num(a)), (v2 < 0 ? 'màxim' : 'mínim') + ', amb valor òptim ' + T(num(y)));
          pts.push({ x: a, y: y, etiqueta: 'òptim' });
        }
      }
      paso(o.out, '<span class="ap-note">' + extra + '</span>');

      var rg = rangoY(function (x) { return polyEval(coef, x); }, xmin, xmax);
      dibuja(cv, {
        xmin: xmin, xmax: xmax, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: function (x) { return polyEval(coef, x); }, color: '#1f6feb' }],
        puntos: pts
      });
    });
  });

  /* ================================================================ */
  /* APPLETS DEL APARTADO 2: CONCAVIDAD Y CONVEXIDAD                  */
  /* ================================================================ */

  reg('curvatura', function (node) {
    var o = shell(node, 'Applet · Curvatura i punts d\'inflexió', [
      'La segona derivada mesura com gira la tangent. Si ' + T("f''>0") +
        ' la corba és ' + key('convexa') + ', amb forma de vall. Si ' + T("f''<0") +
        ' és ' + key('còncava') + ', amb forma de lloma.',
      'On ' + T("f''") + ' canvia de signe hi ha un ' + key('punt d\'inflexió') + '.',
      'Prova <code>x^3</code>: inflexió a ' + T('x=0') + ', el cas més net.',
      'Prova <code>x^4-6x^2</code>: dos punts d\'inflexió.',
      'Prova <code>x^4</code>: aquí ' + T("f''(0)=0") + ' però ' + bad('no') +
        ' hi ha inflexió, perquè no canvia de signe. Que la segona derivada s\'anul·li no és suficient.'
    ].concat(SINTAXIS));

    var cf = entrada('x^4-6x^2');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 380);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out);
      if (!c) return;
      var d1 = polyDeriv(c), d2 = polyDeriv(d1);
      var cand = polyRaices(d2, -20, 20);

      paso(o.out, T('f(x)=' + polyTex(c)) + '<br>' + T("f''(x)=" + polyTex(d2)));

      if (!cand.length) {
        paso(o.out, 'La segona derivada no s\'anul·la: la curvatura no canvia en tot ' +
          T('\\mathbb{R}') + '.');
      }
      paso(o.out, tablaSignos(cand, function (x) { return polyEval(d2, x); },
        T("f''(x)"), ['forma', ok('convexa'), bad('còncava')]));

      var i, pts = [];
      for (i = 0; i < cand.length; i++) {
        var a = cand[i];
        var iz = polyEval(d2, a - 0.01), de = polyEval(d2, a + 0.01);
        if (iz * de < 0) {
          paso(o.out, T('x=' + num(a)) + ' és ' + key('punt d\'inflexió') +
            ', perquè la segona derivada canvia de signe. El punt és ' +
            T('(' + num(a) + ',\\ ' + num(polyEval(c, a)) + ')') +
            ' i el pendent allà val ' + T(num(polyEval(d1, a))) + '.');
          pts.push({ x: a, y: polyEval(c, a), color: '#8e44ad', etiqueta: 'inflexió' });
        } else {
          paso(o.out, 'A ' + T('x=' + num(a)) + ' la segona derivada s\'anul·la ' +
            'però ' + bad('no canvia de signe') + ', així que ' + key('no') +
            ' és punt d\'inflexió.', true);
        }
      }

      var rg = rangoY(function (x) { return polyEval(c, x); }, -4, 4);
      dibuja(cv, {
        xmin: -4, xmax: 4, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: function (x) { return polyEval(c, x); }, color: '#1f6feb' }],
        puntos: pts
      });
    });
  });

  reg('tangentecurva', function (node) {
    var o = shell(node, 'Applet · La tangent per damunt o per sota', [
      'Aquí es veu per què les paraules còncava i convexa signifiquen el que ' +
        'signifiquen. Mou el punt i observa on queda la recta tangent.',
      'Si la corba és ' + key('convexa') + ', la tangent queda ' + ok('per sota') + '.',
      'Si és ' + key('còncava') + ', la tangent queda ' + bad('per damunt') + '.',
      'En un punt d\'inflexió la tangent ' + key('travessa') + ' la corba.',
      'Prova <code>x^3</code> amb el punt a <code>0</code>: és el cas de la tangent que creua.'
    ].concat(SINTAXIS));

    var cf = entrada('x^3-3x', true), ca = entrada('1', true);
    fila(o.ctr, 'f(x) =', cf);
    fila(o.ctr, 'punt a =', ca);
    var cv = lienzo(720, 380);
    o.caja.insertBefore(cv, o.out);

    vivo([cf, ca], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out); if (!c) return;
      var a = MX.lee(ca);
      if (!isFinite(a)) { paso(o.out, 'El punt ha de ser un nombre.', true); return; }
      var d1 = polyDeriv(c), d2 = polyDeriv(d1);
      var y0 = polyEval(c, a), m = polyEval(d1, a), v2 = polyEval(d2, a);

      paso(o.out, 'Punt de tangència: ' + T('(' + num(a) + ',\\ ' + num(y0) + ')') +
        ', pendent ' + T("f'(" + num(a) + ')=' + num(m)) + '.');
      var factor = Math.abs(a) < 1e-9 ? 'x' : '(x-' + num(a) + ')';
      var pend = Math.abs(m - 1) < 1e-9 ? '' : Math.abs(m + 1) < 1e-9 ? '-' : num(m);
      var punto = Math.abs(m) < 1e-9 ? num(y0)
        : (Math.abs(y0) < 1e-9 ? '' : num(y0) + (m > 0 ? '+' : '')) + pend + factor;
      var reducida = polyTex([y0 - m * a, m]);
      paso(o.out, 'Recta tangent: ' + T('y=' + punto + (punto === reducida ? '' : '=' + reducida)));
      if (Math.abs(v2) < 1e-9) {
        paso(o.out, T("f''(" + num(a) + ')=0') + '. Si, a més, canvia de signe, ' +
          'ets en un ' + key('punt d\'inflexió') + ' i la tangent creua la corba.');
      } else if (v2 > 0) {
        paso(o.out, T("f''(" + num(a) + ')=' + num(v2)) + ' és positiva: la corba és ' +
          key('convexa') + ' aquí i la tangent queda ' + ok('per sota') + '.');
      } else {
        paso(o.out, T("f''(" + num(a) + ')=' + num(v2)) + ' és negativa: la corba és ' +
          key('còncava') + ' aquí i la tangent queda ' + bad('per damunt') + '.');
      }

      var rg = rangoY(function (x) { return polyEval(c, x); }, -4, 4);
      dibuja(cv, {
        xmin: -4, xmax: 4, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: function (x) { return polyEval(c, x); }, color: '#1f6feb' }],
        rectas: [{ m: m, b: y0 - m * a, color: '#e67e22' }],
        puntos: [{ x: a, y: y0, etiqueta: 'a=' + num(a) }]
      });
    });
  });

  /* ================================================================ */
  /* APPLETS DEL APARTADO 3: REPRESENTACION, PASO A PASO              */
  /* ================================================================ */

  reg('guion', function (node) {
    var o = shell(node, 'Applet · El guió complet de representació', [
      'Aquest applet recorre el guió sencer sobre la funció que escriguis, ' +
        'en el mateix ordre que has de seguir en l\'examen.',
      'Accepta polinomis i funcions racionals: <code>x^3-3x</code> o ' +
        '<code>(x^2+1)/(x-1)</code>.',
      'Ves marcant els apartats i compara\'ls amb el que havies deduït tu.',
      'Prova <code>(x^2)/(x^2-1)</code>, que té simetria parella, dues asímptotes ' +
        'verticals i una d\'horitzontal.'
    ].concat(SINTAXIS));

    var cf = entrada('(x^2)/(x^2-1)');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 400);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var f = leeRac(cf, o.out); if (!f) return;
      var F = function (x) { return racEval(f, x); };
      var polos = polyRaices(f.d, -30, 30);
      var esPoli = (f.d.length === 1);

      var sf = simplifica(f);
      paso(o.out, '<b>Funció.</b> ' + T('f(x)=' + racTex(f)) +
        (sf.cambia ? '. Simplificant, ' + T('f(x)=' + racTex(sf)) + ' en tots els punts del domini.' : ''));

      /* 1. Dominio. */
      if (esPoli) {
        paso(o.out, '<b>1. Domini.</b> És un polinomi, així que ' +
          T('\\mathrm{Dom}(f)=\\mathbb{R}') + '.');
      } else if (!polos.length) {
        paso(o.out, '<b>1. Domini.</b> El denominador no s\'anul·la mai, així que ' +
          T('\\mathrm{Dom}(f)=\\mathbb{R}') + '.');
      } else {
        paso(o.out, '<b>1. Domini.</b> El denominador s\'anul·la en ' +
          polos.map(function (r) { return T('x=' + num(r)); }).join(', ') +
          ', així que cal excloure aquests valors.');
      }

      /* 2. Cortes con los ejes. */
      var ceros = polyRaices(f.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      var y0 = F(0);
      paso(o.out, '<b>2. Talls.</b> Amb l\'eix ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',\\ 0)'); }).join(', ')
                      : 'no talla') +
        '. Amb l\'eix ' + T('Y') + ': ' +
        (isFinite(y0) ? T('(0,\\ ' + num(y0) + ')') : 'no talla, perquè 0 no és en el domini') + '.');

      /* 3. Simetria. */
      var par = dominioSimetrico(polos), impar = par, i, xs = [0.7, 1.3, 2.1, 3.4];
      for (i = 0; i < xs.length; i++) {
        var v1 = F(xs[i]), v2 = F(-xs[i]);
        if (!isFinite(v1) || !isFinite(v2)) continue;
        if (Math.abs(v1 - v2) > 1e-7) par = false;
        if (Math.abs(v1 + v2) > 1e-7) impar = false;
      }
      paso(o.out, '<b>3. Simetria.</b> ' +
        (par ? 'És ' + key('parella') + ', simètrica respecte de l\'eix ' + T('Y') + '.'
             : (impar ? 'És ' + key('senar') + ', simètrica respecte de l\'origen.'
                      : 'No té simetria parella ni senar.')));

      /* 4. Asintotas. */
      var asin = [], vl = [], hl = [], rc = [], huecos = [];
      if (!esPoli) {
        for (i = 0; i < polos.length; i++) {
          var h = enPolo(f, polos[i]);
          if (!h.hueco) {
            asin.push('vertical en ' + T('x=' + num(polos[i])));
            vl.push({ x: polos[i] });
          } else {
            huecos.push({ x: polos[i], y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'forat' });
            asin.push('en ' + T('x=' + num(polos[i])) + ' no hi ha asímptota sinó un ' + key('forat') + ' d’altura ' + T(num(h.y)));
          }
        }
        var gn = polyGrado(f.n), gd = polyGrado(f.d);
        if (gn < gd) {
          asin.push('horitzontal ' + T('y=0'));
          hl.push({ y: 0 });
        } else if (gn === gd) {
          var L = f.n[gn] / f.d[gd];
          asin.push('horitzontal ' + T('y=' + num(L)));
          hl.push({ y: L });
        } else if (gn === gd + 1) {
          var dv = polyDiv(f.n, f.d);
          var m = dv.q[1] || 0, b = dv.q[0] || 0;
          asin.push('obliqua ' + T('y=' + polyTex([b, m])));
          rc.push({ m: m, b: b });
        } else {
          asin.push('sense asímptota horitzontal ni obliqua, perquè el numerador ' +
            'supera el denominador en més d\'un grau');
        }
      }
      if (!esPoli && sf.d.length === 1) {
        hl = []; rc = [];
        asin = ['Cap. Excepte ' + (huecos.length > 1 ? 'als forats' : 'al forat') + ' ' +
          huecos.map(function (q) { return T('(' + num(q.x) + ',\\ ' + num(q.y) + ')'); }).join(', ') +
          ', la gràfica és la mateixa que la de ' + T('y=' + polyTex(sf.n))];
      }
      paso(o.out, '<b>4. Asímptotes.</b> ' + (asin.length ? asin.join('; ') + '.'
        : 'Un polinomi no té asímptotes.'));

      /* 5. Monotonia. */
      var df = racDeriv(sf);
      var crit = polyRaices(df.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      paso(o.out, '<b>5. Monotonia.</b> ' + T("f'(x)=" + racTex(df)) +
        (crit.length ? '. S\'anul·la en ' + crit.map(function (r) { return T('x=' + num(r)); }).join(', ') + '.'
                     : '. No s’anul·la en cap punt.'));
      var partes1 = crit.concat(polos);
      paso(o.out, tablaSignos(partes1, function (x) {
        var dd = polyEval(df.d, x);
        return Math.abs(dd) < 1e-14 ? 0 : polyEval(df.n, x) / dd;
      }, T("f'(x)"), ['f(x)', ok('creix'), bad('decreix')]));

      var pts = [];
      for (i = 0; i < crit.length; i++) {
        var a2 = crit[i];
        var iz = polyEval(df.n, a2 - 0.01) / polyEval(df.d, a2 - 0.01);
        var de = polyEval(df.n, a2 + 0.01) / polyEval(df.d, a2 + 0.01);
        var tp = (iz > 0 && de < 0) ? 'màxim' : ((iz < 0 && de > 0) ? 'mínim' : 'ni màxim ni mínim');
        paso(o.out, '&nbsp;&nbsp;En ' + T('x=' + num(a2)) +
          (tp === 'ni màxim ni mínim' ? ' no hi ha ni màxim ni mínim' : ' hi ha un ' + key(tp)) +
          ', amb ' + T('f(' + num(a2) + ')=' + num(F(a2))) + '.');
        pts.push({ x: a2, y: F(a2), etiqueta: tp });
      }

      /* 6. Curvatura, solo si es polinomio, para no cargar la salida. */
      if (esPoli) {
        var d2 = polyDeriv(polyDeriv(f.n));
        var infl = polyRaices(d2, -30, 30).filter(function (r) {
          return polyEval(d2, r - 0.01) * polyEval(d2, r + 0.01) < 0;
        });
        paso(o.out, '<b>6. Curvatura.</b> ' + T("f''(x)=" + polyTex(d2)) +
          '. Punts d\'inflexió: ' +
          (infl.length ? infl.map(function (r) { return T('x=' + num(r)); }).join(', ') : 'cap') + '.');
        for (i = 0; i < infl.length; i++) {
          pts.push({ x: infl[i], y: F(infl[i]), color: '#8e44ad', etiqueta: 'inflexió' });
        }
      }

      pts = pts.concat(huecos);
      paso(o.out, '<b>' + (esPoli ? '7' : '6') + '. Gràfica.</b> Amb tot l’anterior ja es pot dibuixar. ' +
        'Compara el teu esbós amb el de sota.');

      var xr = 5;
      var rg = rangoY(F, -xr, xr);
      dibuja(cv, {
        xmin: -xr, xmax: xr, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        vlineas: vl, hlineas: hl, rectas: rc, puntos: pts
      });
    });
  });

  reg('reconstruye', function (node) {
    var o = shell(node, 'Applet · Dibuixar a partir de les característiques', [
      'Aquí s\'inverteix l\'exercici: no parteixes de la fórmula, sinó d\'una ' +
        'llista de condicions, i has d\'imaginar la gràfica.',
      'Tria un repte, pensa el teu esbós en paper i només llavors prem ' +
        chip('mostrar') + ' per a comparar.',
      'És l\'exercici que més apareix als exàmens amb l\'enunciat ' +
        '«dibuixa una funció que compleixi...».'
    ]);

    var retos = [
      { n: 'Creixent sempre, sense extrems', f: 'x^3+2x',
        c: ['El domini és tot ' + T('\\mathbb{R}'),
            T("f'(x)>0") + ' per a tot ' + T('x'),
            'Talla els eixos a l\'origen'] },
      { n: 'Un màxim i un mínim', f: 'x^3-3x',
        c: ['Màxim relatiu a ' + T('x=-1'),
            'Mínim relatiu a ' + T('x=1'),
            'Punt d\'inflexió a ' + T('x=0'),
            'Simètrica respecte de l\'origen'] },
      { n: 'Dues asímptotes verticals i una d\'horitzontal', f: '(x^2)/(x^2-4)',
        c: ['Asímptotes verticals a ' + T('x=-2') + ' i ' + T('x=2'),
            'Asímptota horitzontal ' + T('y=1'),
            'Màxim relatiu a l’origen',
            'Simètrica respecte de l\'eix ' + T('Y')], h: 1 },
      { n: 'Amb asímptota obliqua', f: '(x^2+1)/x',
        c: ['Domini ' + T('\\mathbb{R}-\\{0\\}'),
            'Asímptota vertical ' + T('x=0'),
            'Asímptota obliqua ' + T('y=x'),
            'Mínim a ' + T('x=1') + ' i màxim a ' + T('x=-1'),
            'No talla els eixos'], r: { m: 1, b: 0 } }
    ];

    var sel = selector(retos.map(function (r, i) { return [String(i), r.n]; }));
    var btn = boton('mostrar la gràfica');
    fila(o.ctr, 'repte', sel);
    fila(o.ctr, '', btn);
    var cv = lienzo(720, 380);
    cv.style.display = 'none';
    o.caja.insertBefore(cv, o.out);

    var pinta = function (mostrar) {
      o.out.innerHTML = '';
      var R = retos[parseInt(sel.value, 10)];
      paso(o.out, '<b>Condicions que ha de complir.</b>');
      var i;
      for (i = 0; i < R.c.length; i++) paso(o.out, '&nbsp;&nbsp;\u2022 ' + R.c[i]);
      if (!mostrar) {
        cv.style.display = 'none';
        paso(o.out, '<span class="ap-note">Dibuixa el vostre esbós en paper abans de prémer el botó.</span>');
        return;
      }
      var f = parseRac(R.f);
      var F = function (x) { return racEval(f, x); };
      var rg = rangoY(F, -5, 5);
      var polos = polyRaices(f.d, -20, 20);
      cv.style.display = 'block';
      dibuja(cv, {
        xmin: -5, xmax: 5, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        vlineas: polos.map(function (p) { return { x: p }; }),
        hlineas: R.h !== undefined ? [{ y: R.h }] : [], rectas: R.r ? [R.r] : []
      });
      paso(o.out, 'Una funció que les compleix és ' + T('f(x)=' + racTex(f)) +
        '. No és l\'única: qualsevol gràfica amb aquestes característiques val.');
    };

    sel.addEventListener('change', function () { pinta(false); });
    btn.addEventListener('click', function () { pinta(true); });
    pinta(false);
  });

  /* ================================================================ */
  /* APPLETS DEL APARTADO 4: FUNCIONES POLINOMICAS                    */
  /* ================================================================ */

  reg('repoli', function (node) {
    var o = shell(node, 'Applet · Representació de funcions polinòmiques', [
      'Un polinomi no té asímptotes ni punts exclosos del domini, ' +
        'així que el guió es redueix a quatre coses: talls, branques infinites, ' +
        'extrems i curvatura.',
      'L\'applet resol les quatre i les explica en ordre.',
      'Prova <code>x^3-3x^2+2</code>, <code>x^4-2x^2</code>, <code>-x^3+3x</code>.',
      'Fixa\'t en com el ' + key('grau') + ' i el ' + key('signe del coeficient principal') +
        ' decideixen per si sols cap on van les branques.'
    ].concat(SINTAXIS));

    var cf = entrada('x^3-3x^2+2');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 400);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out); if (!c) return;
      var g = polyGrado(c), ap = c[g];
      var d1 = polyDeriv(c), d2 = polyDeriv(d1);

      paso(o.out, T('f(x)=' + polyTex(c)) + ', de grau ' + key(String(g)) +
        ' i coeficient principal ' + key(num(ap)) + '.');

      var ceros = polyRaices(c, -30, 30);
      paso(o.out, '<b>Corts amb els eixos.</b> Amb ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',\\ 0)'); }).join(', ')
                      : 'no talla') + '. Amb ' + T('Y') + ': ' + T('(0,\\ ' + num(c[0]) + ')') + '.');

      var izq, der;
      if (g % 2 === 0) { izq = der = (ap > 0 ? '+\\infty' : '-\\infty'); }
      else { izq = (ap > 0 ? '-\\infty' : '+\\infty'); der = (ap > 0 ? '+\\infty' : '-\\infty'); }
      paso(o.out, '<b>Branques infinites.</b> Com que el grau és ' +
        (g % 2 === 0 ? 'parell' : 'senar') + ' i el coeficient principal és ' +
        (ap > 0 ? 'positiu' : 'negatiu') + ': ' +
        T('\\lim_{x\\to-\\infty}f(x)=' + izq) + ' i ' +
        T('\\lim_{x\\to+\\infty}f(x)=' + der) + '.');

      var crit = polyRaices(d1, -30, 30);
      paso(o.out, '<b>Extrems.</b> ' + T("f'(x)=" + polyTex(d1)) + '.');
      var pts = [], i;
      for (i = 0; i < crit.length; i++) {
        var a = crit[i], v2 = polyEval(d2, a);
        var iz1 = polyEval(d1, a - 1e-3), de1 = polyEval(d1, a + 1e-3);
        var tp = Math.abs(v2) < 1e-9
          ? (iz1 > 0 && de1 < 0 ? 'màxim' : iz1 < 0 && de1 > 0 ? 'mínim' : 'tangent horitzontal sense extrem')
          : (v2 > 0 ? 'mínim' : 'màxim');
        paso(o.out, '&nbsp;&nbsp;' + T('x=' + num(a)) + ': ' + key(tp) + ', ' +
          T('f(' + num(a) + ')=' + num(polyEval(c, a))));
        pts.push({ x: a, y: polyEval(c, a), etiqueta: tp });
      }
      if (!crit.length) paso(o.out, '&nbsp;&nbsp;No hi ha extrems: la funció és monòtona.');

      var infl = polyRaices(d2, -30, 30).filter(function (r) {
        return polyEval(d2, r - 0.01) * polyEval(d2, r + 0.01) < 0;
      });
      paso(o.out, '<b>Curvatura.</b> ' + T("f''(x)=" + polyTex(d2)) + '.');
      paso(o.out, tablaSignos(infl, function (x) { return polyEval(d2, x); },
        T("f''(x)"), ['forma', ok('convexa'), bad('còncava')]));
      for (i = 0; i < infl.length; i++) {
        pts.push({ x: infl[i], y: polyEval(c, infl[i]), color: '#8e44ad', etiqueta: 'inflexió' });
      }

      var rg = rangoY(function (x) { return polyEval(c, x); }, -4, 4);
      dibuja(cv, {
        xmin: -4, xmax: 4, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: function (x) { return polyEval(c, x); }, color: '#1f6feb' }],
        puntos: pts
      });
    });
  });

  reg('familia', function (node) {
    var o = shell(node, 'Applet · Família de cúbiques', [
      'Mou els coeficients de ' + T('f(x)=ax^{3}+bx^{2}+cx+d') +
        ' i observa com canvia la forma.',
      'Puja i baixa ' + T('a') + ': el signe decideix cap on van les branques.',
      'Amb ' + T('b=0') + ' i ' + T('d=0') + ' la cúbica és una funció senar: simètrica respecte de l’origen.',
      'Busca valors on la cúbica passi de tenir dos extrems a no tenir-ne ' +
        'cap. Ocorre quan ' + T('b^{2}-3ac') + ' canvia de signe.'
    ]);

    var ca = entrada('1', true), cb = entrada('0', true),
        cc = entrada('-3', true), cd = entrada('0', true);
    fila(o.ctr, 'a =', ca);
    fila(o.ctr, 'b =', cb);
    fila(o.ctr, 'c =', cc);
    fila(o.ctr, 'd =', cd);
    var cv = lienzo(720, 380);
    o.caja.insertBefore(cv, o.out);

    vivo([ca, cb, cc, cd], function () {
      o.out.innerHTML = '';
      var a = MX.lee(ca), b = MX.lee(cb),
          c2 = MX.lee(cc), d = MX.lee(cd);
      if (!isFinite(a) || !isFinite(b) || !isFinite(c2) || !isFinite(d)) {
        paso(o.out, 'Els quatre coeficients han de ser nombres.', true); return;
      }
      var P = [d, c2, b, a];
      while (P.length > 1 && P[P.length - 1] === 0) P.pop();
      var d1 = polyDeriv(P);
      var disc = b * b - 3 * a * c2;

      paso(o.out, T('f(x)=' + polyTex(P)));
      paso(o.out, T("f'(x)=" + polyTex(d1)));
      if (a === 0) {
        paso(o.out, 'Amb ' + T('a=0') + ' ja no és una cúbica.', true);
      } else if (disc > 1e-9) {
        paso(o.out, T('b^{2}-3ac=' + num(disc)) + ' és positiu: hi ha ' +
          key('dos extrems') + ', un màxim i un mínim.');
      } else if (Math.abs(disc) < 1e-9) {
        paso(o.out, T('b^{2}-3ac=0') + ': els dos extrems s\'ajunten en un de sol, ' +
          'amb ' + key('tangent horitzontal') + ' però sense canvi de creixement.');
      } else {
        paso(o.out, T('b^{2}-3ac=' + num(disc)) + ' és negatiu: ' +
          key('no hi ha extrems') + ' i la funció és monòtona.');
      }
      var crit = polyRaices(d1, -20, 20);
      var rg = rangoY(function (x) { return polyEval(P, x); }, -4, 4);
      dibuja(cv, {
        xmin: -4, xmax: 4, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: function (x) { return polyEval(P, x); }, color: '#1f6feb' }],
        puntos: crit.map(function (r) { return { x: r, y: polyEval(P, r), etiqueta: '' }; })
      });
    });
  });

  /* ================================================================ */
  /* APPLETS DEL APARTADO 5: FUNCIONES RACIONALES                     */
  /* ================================================================ */

  reg('asintotas', function (node) {
    var o = shell(node, 'Applet · Cercador d\'asímptotes', [
      'Escriu una funció racional i l\'applet localitza les tres classes ' +
        'd\'asímptota, explicant d\'on surt cadascuna.',
      'Les ' + key('verticals') + ' surten dels zeros del denominador que ' +
        'no anul·len també el numerador.',
      'La ' + key('horitzontal') + ' o la ' + key('obliqua') +
        ' es decideixen comparant els graus del numerador i del denominador.',
      'Prova <code>(x^2-1)/(x-2)</code>: grau 2 sobre grau 1, surt obliqua.',
      'Prova <code>(2x+1)/(x-3)</code>: graus iguals, horitzontal en el quocient ' +
        'dels coeficients principals.',
      'Prova <code>(x-1)/(x^2-1)</code>: compte, a ' + T('x=1') +
        ' s\'anul·len els dos i ' + bad('no') + ' hi ha asímptota, només un forat.'
    ].concat(SINTAXIS));

    var cf = entrada('(x^2-1)/(x-2)');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 400);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var f = leeRac(cf, o.out); if (!f) return;
      var F = function (x) { return racEval(f, x); };
      var gn = polyGrado(f.n), gd = polyGrado(f.d);
      var polos = polyRaices(f.d, -30, 30);
      var vl = [], hl = [], rc = [], vacios = [], i;

      paso(o.out, T('f(x)=' + racTex(f)) + ', amb numerador de grau ' + key(String(gn)) +
        ' i denominador de grau ' + key(String(gd)) + '.');

      if (!polos.length) {
        paso(o.out, '<b>Verticals.</b> El denominador no s\'anul·la mai, així que no n\'hi ha.');
      } else {
        for (i = 0; i < polos.length; i++) {
          var p = polos[i], h = enPolo(f, p);
          if (!h.hueco) {
            paso(o.out, '<b>Vertical</b> en ' + T('x=' + num(p)) +
              (h.mn ? '. Tot i que el numerador també s’anul·la, després de simplificar el factor continua al denominador' : '') +
              '. Per l\'esquerra la funció tendeix a ' +
              T(h.izq ? '+\\infty' : '-\\infty') + ' i per la dreta a ' +
              T(h.der ? '+\\infty' : '-\\infty') + '.');
            vl.push({ x: p });
          } else {
            paso(o.out, 'A ' + T('x=' + num(p)) + ' s\'anul·len numerador i ' +
              'denominador alhora i el factor se simplifica del tot: no hi ha asímptota, només un ' + key('forat') +
              ' en ' + T('(' + num(p) + ',\\ ' + num(h.y) + ')') + '.', true);
            vacios.push({ x: p, y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'forat' });
          }
        }
      }

      if (gn < gd) {
        paso(o.out, '<b>Horitzontal.</b> El grau de dalt és menor, així que la ' +
          'funció tendeix a zero: ' + T('y=0') + '.');
        hl.push({ y: 0 });
      } else if (gn === gd) {
        var L = f.n[gn] / f.d[gd];
        paso(o.out, '<b>Horitzontal.</b> Els graus són iguals, així que l\'asímptota ' +
          'és el quocient dels coeficients principals: ' + T('y=' + num(L)) + '.');
        hl.push({ y: L });
      } else if (gn === gd + 1) {
        var dv = polyDiv(f.n, f.d);
        var m = dv.q[1] || 0, b2 = dv.q[0] || 0;
        paso(o.out, '<b>Obliqua.</b> El numerador supera el denominador en un grau. ' +
          'Dividint s\'obté ' + T('y=' + polyTex([b2, m])) +
          (dv.r.every(function (v) { return Math.abs(v) < 1e-9; })
            ? ' amb residu ' + T('0') + ': la funció coincideix amb aquesta recta excepte als forats.'
            : ', i el terme del residu, ' + T('\\dfrac{' + polyTex(dv.r) + '}{' + polyTex(f.d) + '}') + ', tendeix a ' + T('0') + ' en allunyar-se.'));
        rc.push({ m: m, b: b2 });
      } else {
        paso(o.out, '<b>Ni horitzontal ni obliqua.</b> El numerador supera el ' +
          'denominador en ' + key(String(gn - gd)) + ' graus, i les branques creixen ' +
          'més ràpid que qualsevol recta.');
      }
      var asin = vl.map(function (v) { return T('x=' + num(v.x)); })
        .concat(hl.map(function (v) { return T('y=' + num(v.y)); }))
        .concat(gn === gd + 1 && dv.r.every(function (v) { return Math.abs(v) < 1e-9; }) ? []
          : rc.map(function (r) { return T('y=' + polyTex([r.b, r.m])); }));
      if (asin.length) destaca(o.out, asin.map(function (t) { return '<span class="ap-res-item">' + t + '</span>'; }).join(' '), asin.length > 1 ? 'asímptotes' : 'asímptota');


      var rg = rangoY(F, -6, 6);
      dibuja(cv, {
        xmin: -6, xmax: 6, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        puntos: vacios, vlineas: vl, hlineas: hl, rectas: rc
      });
    });
  });

  reg('reprac', function (node) {
    var o = shell(node, 'Applet · Representació de funcions racionals', [
      'El guió complet aplicat a un quocient de polinomis, que és el tipus ' +
        'de funció que més apareix als exàmens d\'aquest tema.',
      'Segueix l\'ordre: domini, talls, simetria, asímptotes, monotonia i gràfica.',
      'Prova <code>(x^2+1)/x</code>, la més clàssica: asímptota vertical en zero, ' +
        'obliqua ' + T('y=x') + ', un màxim i un mínim.',
      'Prova <code>1/(x^2-4)</code>, <code>(x)/(x^2+1)</code> i ' +
        '<code>(x^2-4)/(x^2-1)</code>.'
    ].concat(SINTAXIS));

    var cf = entrada('(x^2+1)/x');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 400);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var f = leeRac(cf, o.out); if (!f) return;
      if (f.d.length === 1) {
        paso(o.out, 'Això és un polinomi, no una funció racional. Fes servir una barra, ' +
          'per exemple <code>(x^2+1)/x</code>.', true);
      }
      var F = function (x) { return racEval(f, x); };
      var sf = simplifica(f);
      var polos = polyRaices(f.d, -30, 30);
      var gn = polyGrado(f.n), gd = polyGrado(f.d);

      paso(o.out, '<b>Domini.</b> ' + (polos.length
        ? T('\\mathbb{R}-\\{' + polos.map(num).join(',\\ ') + '\\}')
        : T('\\mathbb{R}')));

      var ceros = polyRaices(f.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      var v0 = F(0);
      paso(o.out, '<b>Talls.</b> Eix ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',\\ 0)'); }).join(', ') : 'cap') +
        '. Eix ' + T('Y') + ': ' + (isFinite(v0) ? T('(0,\\ ' + num(v0) + ')') : 'cap') + '.');

      var par = dominioSimetrico(polos), impar = par, i, xs = [0.6, 1.7, 2.9, 3.35];
      for (i = 0; i < xs.length; i++) {
        var A = F(xs[i]), B = F(-xs[i]);
        if (!isFinite(A) || !isFinite(B)) continue;
        if (Math.abs(A - B) > 1e-7) par = false;
        if (Math.abs(A + B) > 1e-7) impar = false;
      }
      paso(o.out, '<b>Simetria.</b> ' + (par ? key('parella') : (impar ? key('senar') : 'cap')));

      if (sf.cambia) paso(o.out, '<b>Simplificació.</b> En el domini, ' + T('f(x)=' + racTex(sf)) + '.');

      var vl = [], hl = [], rc = [], txt = [], huecos = [];
      for (i = 0; i < polos.length; i++) {
        var h = enPolo(f, polos[i]);
        if (!h.hueco) {
          txt.push('vertical ' + T('x=' + num(polos[i])));
          vl.push({ x: polos[i] });
        } else {
          paso(o.out, '<b>Forat</b> a ' + T('(' + num(polos[i]) + ',\\ ' + num(h.y) + ')') +
            ': el factor se simplifica i no hi ha asímptota.', true);
          huecos.push({ x: polos[i], y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'forat' });
        }
      }
      if (gn < gd) { txt.push('horitzontal ' + T('y=0')); hl.push({ y: 0 }); }
      else if (gn === gd) {
        var L = f.n[gn] / f.d[gd];
        txt.push('horitzontal ' + T('y=' + num(L)));
        hl.push({ y: L });
      } else if (gn === gd + 1) {
        var dv = polyDiv(f.n, f.d);
        var m = dv.q[1] || 0, b2 = dv.q[0] || 0;
        txt.push('obliqua ' + T('y=' + polyTex([b2, m])));
        rc.push({ m: m, b: b2 });
      }
      if (f.d.length > 1 && sf.d.length === 1) { txt = []; hl = []; rc = []; }
      paso(o.out, '<b>Asímptotes.</b> ' + (txt.length ? txt.join('; ') : 'cap'));

      var df = racDeriv(sf);
      var crit = polyRaices(df.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      paso(o.out, '<b>Monotonia.</b> ' + T("f'(x)=" + racTex(df)) +
        (df.d.length > 1 ? '. Com que el denominador està al quadrat, ' + key('mai és negatiu') +
        ', així que el signe de la derivada el decideix només el numerador.' : '.'));
      paso(o.out, tablaSignos(crit.concat(polos), function (x) {
        var dd = polyEval(df.d, x);
        return Math.abs(dd) < 1e-14 ? 0 : polyEval(df.n, x) / dd;
      }, T("f'(x)"), ['f(x)', ok('creix'), bad('decreix')]));

      var pts = [];
      for (i = 0; i < crit.length; i++) {
        var a = crit[i];
        var iz = polyEval(df.n, a - 0.01) / polyEval(df.d, a - 0.01);
        var de = polyEval(df.n, a + 0.01) / polyEval(df.d, a + 0.01);
        var tp = (iz > 0 && de < 0) ? 'màxim' : ((iz < 0 && de > 0) ? 'mínim' : 'sense extrem');
        paso(o.out, '&nbsp;&nbsp;' + T('x=' + num(a)) + ': ' + key(tp) + ', ' +
          T('f(' + num(a) + ')=' + num(F(a))));
        pts.push({ x: a, y: F(a), etiqueta: tp });
      }
      pts = pts.concat(huecos);

      var rg = rangoY(F, -6, 6);
      dibuja(cv, {
        xmin: -6, xmax: 6, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        vlineas: vl, hlineas: hl, rectas: rc, puntos: pts
      });
    });
  });

  reg('huecos', function (node) {
    var o = shell(node, 'Applet · Asímptota o forat', [
      'Un zero del denominador no sempre produeix una asímptota. Si el ' +
        'numerador s\'anul·la en el mateix punt, el que hi ha és un ' + key('forat') + '.',
      'Canvia el numerador i observa la diferència entre ' +
        '<code>(x-1)/(x^2-1)</code> i <code>(x+1)/(x^2-1)</code>.',
      'En el primer, ' + T('x=1') + ' dona forat i ' + T('x=-1') + ' dona asímptota.',
      'És l\'error més freqüent del tema: donar per asímptota qualsevol zero del denominador.'
    ].concat(SINTAXIS));

    var cf = entrada('(x-1)/(x^2-1)');
    fila(o.ctr, 'f(x) =', cf);
    var cv = lienzo(720, 360);
    o.caja.insertBefore(cv, o.out);

    vivo([cf], function () {
      o.out.innerHTML = '';
      var f = leeRac(cf, o.out); if (!f) return;
      var polos = polyRaices(f.d, -20, 20), i;
      if (!polos.length) {
        paso(o.out, 'El denominador no s\'anul·la: ni asímptotes verticals ni forats.');
      }
      var vl = [], pts = [];
      for (i = 0; i < polos.length; i++) {
        var p = polos[i], vn = polyEval(f.n, p), h = enPolo(f, p);
        if (!h.mn) {
          paso(o.out, T('x=' + num(p)) + ': el numerador val ' + T(num(vn)) +
            ', diferent de zero, així que hi ha ' + key('asímptota vertical') + '.');
          vl.push({ x: p });
        } else if (!h.hueco) {
          paso(o.out, T('x=' + num(p)) + ': s’anul·len tots dos, però el factor apareix més vegades a baix que a dalt; ' +
            'en simplificar continua quedant al denominador, de manera que hi ha ' + key('asímptota vertical') + '.', true);
          vl.push({ x: p });
        } else {
          paso(o.out, T('x=' + num(p)) + ': s’anul·len tots dos i el factor se simplifica del tot, per tant hi ha un ' +
            key('forat') + '. La funció s\'apropa al valor ' + T(num(h.y)) +
            ' però no està definida allà.');
          pts.push({ x: p, y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'forat' });
        }
      }
      var F = function (x) { return racEval(f, x); };
      var rg = rangoY(F, -5, 5);
      dibuja(cv, {
        xmin: -5, xmax: 5, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        vlineas: vl, puntos: pts
      });
    });
  });

  /* ---------------------------------------------------------------- */
  /* 9. BARRIDO Y ARRANQUE                                            */
  /* ---------------------------------------------------------------- */

  function boot() {
    var nodos = document.querySelectorAll('[data-applet-apl]');
    var total = 0, montados = 0;
    Array.prototype.forEach.call(nodos, function (node) {
      total++;
      if (node.getAttribute('data-apl-listo') === '1') { montados++; return; }
      var k = node.getAttribute('data-applet-apl');
      var fn = REG[k];
      if (typeof fn !== 'function') {
        node.innerHTML = '<div class="applet"><div class="ap-err">' +
          'No existeix l\'applet <code>' + k + '</code>. ' +
          'Revisa la clau en el .qmd o el registre en apl-applets.js.</div></div>';
        node.setAttribute('data-apl-listo', '1');
        return;
      }
      try {
        fn(node);
        node.setAttribute('data-apl-listo', '1');
        montados++;
      } catch (e) {
        node.innerHTML = '<div class="applet"><div class="ap-err">' +
          'L\'applet <code>' + k + '</code> ha fallat en muntar-se: ' +
          e.message + '</div></div>';
        node.setAttribute('data-apl-listo', '1');
      }
    });
    console.info('[aplicacions] applets a la pàgina: ' + total + ', muntats: ' + montados + '.');
  }

  window.APL = {
    reg: reg,
    boot: boot,
    core: {
      T: T, key: key, ok: ok, bad: bad, chip: chip, num: num,
      shell: shell, fila: fila, entrada: entrada, boton: boton,
      selector: selector, paso: paso, vivo: vivo,
      lienzo: lienzo, dibuja: dibuja, rangoY: rangoY,
      parsePoly: parsePoly, polyEval: polyEval, polyDeriv: polyDeriv,
      polyTex: polyTex, polyRaices: polyRaices, polyGrado: polyGrado,
      polyDiv: polyDiv, polyMul: polyMul, polySub: polySub,
      parseRac: parseRac, racEval: racEval, racTex: racTex, racDeriv: racDeriv,
      tablaSignos: tablaSignos, SINTAXIS: SINTAXIS
    }
  };

  console.info('[aplicacions] apl-applets.js carregat: ' +
    Object.keys(REG).length + ' applets registrats.');

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 0);
  }
})();
