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
    if (!isFinite(x)) return '\\text{undefined}';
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
    'Write powers with the caret: <code>x^3</code> is ' + T('x^{3}') + '.',
    'Multiplication by a number is written with no sign: <code>3x^2</code>, <code>-2x</code>, <code>5</code>.',
    'Add and subtract terms with no spaces or brackets: <code>x^3-3x^2+2</code>.',
    'For a rational function use the slash: <code>(x^2-1)/(x-2)</code>.',
    'If you type something it does not understand, the applet warns you and leaves the graph unchanged.'
  ];

  function leePoly(campo, salida) {
    var c = parsePoly(campo.value);
    if (!c) {
      paso(salida, 'I don\'t understand <code>' + campo.value + '</code>. Check the syntax.', true);
      return null;
    }
    return c;
  }

  function leeRac(campo, salida) {
    var f = parseRac(campo.value);
    if (!f) {
      paso(salida, 'I don\'t understand <code>' + campo.value + '</code>. Check the syntax.', true);
      return null;
    }
    return f;
  }

  /* ================================================================ */
  /* APPLETS DEL APARTADO 1: CRECIMIENTO Y DECRECIMIENTO              */
  /* ================================================================ */

  reg('monotonia', function (node) {
    var o = shell(node, 'Applet · Monotonicity and sign of the derivative', [
      'Type a polynomial function and the applet computes ' + T("f'(x)") +
        ', finds where it is zero and builds the ' + key('sign table') + '.',
      'The graph colors in ' + ok('green') + ' the increasing intervals and in ' +
        bad('red') + ' the decreasing ones, so you can see the link at a glance.',
      'Start with <code>x^3-3x</code>: the derivative is ' + T("3x^{2}-3") +
        ', which is zero at ' + T('x=-1') + ' and ' + T('x=1') + '.',
      'Try <code>x^3</code>: the derivative is zero at ' + T('x=0') +
        ' but the function does not stop increasing. That case matters.',
      'Try <code>x^2</code>, <code>-x^2+4x</code> and <code>x^4-2x^2</code>.'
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

      paso(o.out, 'Function: ' + T('f(x)=' + polyTex(c)));
      paso(o.out, 'Derivative: ' + T("f'(x)=" + polyTex(d)));

      if (!raices.length) {
        paso(o.out, 'The derivative is never zero, so ' +
          'keeps the same sign on all of ' + T('\\mathbb{R}') + '.');
      } else {
        var lista = raices.map(function (r) { return T('x=' + num(r)); }).join(', ');
        paso(o.out, 'The derivative is zero at ' + lista +
          '. These are the ' + key('critical points') + '.');
      }

      paso(o.out, tablaSignos(raices, function (x) { return polyEval(d, x); },
        T("f'(x)"), ['f(x)', ok('increases'), bad('decreases')]));

      /* Clasificacion por cambio de signo. */
      var i, cls = [];
      for (i = 0; i < raices.length; i++) {
        var r = raices[i];
        var iz = polyEval(d, r - 0.01), de = polyEval(d, r + 0.01);
        var tipo;
        if (iz > 0 && de < 0) tipo = 'relative maximum';
        else if (iz < 0 && de > 0) tipo = 'relative minimum';
        else tipo = 'not an extremum, only a horizontal tangent';
        cls.push(T('x=' + num(r)) + ': ' + key(tipo) +
          ', with ' + T('f(' + num(r) + ')=' + num(polyEval(c, r))));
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
    var o = shell(node, 'Applet · Extrema with the second derivative', [
      'The second derivative test avoids building the sign table: ' +
        'it is enough to evaluate ' + T("f''") + ' at every critical point.',
      'If ' + T("f''(a)>0") + ' there is a ' + key('minimum') + '. If ' + T("f''(a)<0") +
        ' there is a ' + key('maximum') + '. If ' + T("f''(a)=0") + ' the test is inconclusive.',
      'Try <code>x^3-3x</code> and compare with the previous applet.',
      'Try <code>x^4</code>: here ' + T("f''(0)=0") + ' and the test fails, ' +
        'even though there is a minimum. This is the case you need to know.',
      'Try <code>x^3-6x^2+9x</code> and <code>-x^3+3x^2</code>.'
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
        paso(o.out, 'No critical points: the function is monotonic and has no relative extrema.');
      }
      var i, pts = [], claves = [];
      for (i = 0; i < crit.length; i++) {
        var a = crit[i], v2 = polyEval(d2, a), y = polyEval(c, a);
        var txt = T("f''(" + num(a) + ')=' + num(v2)) + ' \u2192 ';
        var color = '#c0392b';
        if (Math.abs(v2) < 1e-9) {
          var iz = polyEval(d1, a - 0.01), de = polyEval(d1, a + 0.01);
          txt += 'the test ' + bad('is inconclusive') + '. Going back to the sign of ' + T("f'") + ': ';
          if (iz > 0 && de < 0) txt += key('maximum');
          else if (iz < 0 && de > 0) txt += key('minimum');
          else txt += key('there is no extremum');
        } else if (v2 > 0) { txt += key('relative minimum'); color = '#1e8449'; }
        else { txt += key('relative maximum'); }
        txt += ' at ' + T('(' + num(a) + ',\\ ' + num(y) + ')');
        paso(o.out, txt);
        var tipoE = Math.abs(v2) >= 1e-9 ? (v2 > 0 ? 'relative minimum' : 'relative maximum')
          : (iz > 0 && de < 0 ? 'relative maximum' : iz < 0 && de > 0 ? 'relative minimum' : '');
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
    var o = shell(node, 'Applet · Comparing f, f prime and f double prime', [
      'The three graphs share the horizontal axis, so you can read ' +
        'vertically what happens to each one at the same value of ' + T('x') + '.',
      'Notice the key rule: where ' + T("f'") + ' crosses zero, ' + T('f') +
        ' has a peak or a trough.',
      'And in the second one: where ' + T("f''") + ' crosses zero, ' + T('f') +
        ' changes concavity.',
      'Try <code>x^3-3x</code>, <code>x^4-2x^2</code> and <code>x^3</code>.'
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

      o.out.appendChild(el('p', 'ap-note', 'Top ' + chip('f') + ', in the middle ' + chip("f'") +
        ', bottom ' + chip("f''") + '. The points mark the zeros of each one.'));
      pinta(c1, c, '#1f6feb', T('f(x)=' + polyTex(c)));
      pinta(c2, d1, '#1e8449', T("f'(x)=" + polyTex(d1)));
      pinta(c3, d2, '#8e44ad', T("f''(x)=" + polyTex(d2)));
    });
  });

  reg('partes', function (node) {
    var o = shell(node, 'Applet · Monotonicity of a piecewise function', [
      'Write two polynomial branches and the point where they split. The applet ' +
        'studies the monotonicity on each piece separately.',
      'It also checks whether the two branches ' + key('join') +
        ', comparing the side values at the breakpoint.',
      'Try left branch <code>x^2</code>, right branch <code>2x-1</code> and breakpoint <code>1</code>: ' +
        'join up and the slopes also match.',
      'Try <code>x^2</code> and <code>-x+2</code> with breakpoint <code>1</code>: ' +
        'join in value but not in slope, so there is no derivative there.'
    ].concat(SINTAXIS));

    var ci = entrada('x^2', true), cd = entrada('2x-1', true), cc = entrada('1', true);
    fila(o.ctr, 'left branch, for x < c', ci);
    fila(o.ctr, 'right branch, for x ≥ c', cd);
    fila(o.ctr, 'breakpoint c =', cc);
    var cv = lienzo(720, 360);
    o.caja.insertBefore(cv, o.out);

    vivo([ci, cd, cc], function () {
      o.out.innerHTML = '';
      var pi = leePoly(ci, o.out); if (!pi) return;
      var pd = leePoly(cd, o.out); if (!pd) return;
      var c0 = MX.lee(cc);
      if (!isFinite(c0)) { paso(o.out, 'The breakpoint must be a number.', true); return; }

      var vi = polyEval(pi, c0), vd = polyEval(pd, c0);
      var di = polyDeriv(pi), dd = polyDeriv(pd);
      var mi = polyEval(di, c0), md = polyEval(dd, c0);

      paso(o.out, 'Left branch: ' + T('f(x)=' + polyTex(pi)) +
        ', with derivative ' + T(polyTex(di)));
      paso(o.out, 'Right branch: ' + T('f(x)=' + polyTex(pd)) +
        ', with derivative ' + T(polyTex(dd)));

      if (Math.abs(vi - vd) < 1e-9) {
        paso(o.out, ok('The branches join up') + ': both values at ' +
          T('x=' + num(c0)) + ' match and equal ' + T(num(vi)) + '.');
        if (Math.abs(mi - md) < 1e-9) {
          paso(o.out, ok('And the slopes also match') + ', ' +
            T(num(mi)) + ' from both sides, so the function ' +
            key('is differentiable') + ' at the breakpoint.');
        } else {
          paso(o.out, bad('But the slopes do not match') + ': ' +
            T(num(mi)) + ' from the left and ' + T(num(md)) + ' from the right. ' +
            'The function is continuous but ' + key('not differentiable') +
            ' there: there is a corner.', true);
        }
      } else {
        paso(o.out, bad('The branches do not join') + ': ' + T(num(vi)) +
          ' from the left and ' + T(num(vd)) + ' from the right. ' +
          'There is a ' + key('jump') + ', so it is neither continuous nor differentiable.', true);
      }

      [['left', di, function (r) { return r < c0 - 1e-9; }],
       ['right', dd, function (r) { return r > c0 - 1e-9; }]].forEach(function (rama) {
        var d = rama[1];
        var nula = d.every(function (v) { return Math.abs(v) < 1e-12; });
        var rz = nula ? [] : polyRaices(d, -40, 40).filter(rama[2]);
        paso(o.out, 'On the branch ' + rama[0] + ', ' + T("f'") +
          (nula ? ' is always ' + T('0') + ': the function is constant on that piece.'
            : rz.length ? ' is zero at ' + rz.map(function (r) { return T('x=' + num(r)); }).join(', ') + '.'
              : ' does not vanish at any point of the piece.'));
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
        puntos: Math.abs(vi - vd) < 1e-9 ? [{ x: c0, y: vd, etiqueta: 'intersection' }]
          : [{ x: c0, y: vd, color: '#e67e22', etiqueta: 'intersection' }, { x: c0, y: vi, color: '#1f6feb', abierto: true, etiqueta: '' }]
      });
    });
  });

  reg('optimiza', function (node) {
    var o = shell(node, 'Applet · Optimization problems', [
      'An optimization problem is solved in three steps: write the ' +
        key('objective function') + ', differentiate, and find where it is zero.',
      'Choose a problem and change the value in the statement. The applet sets up the ' +
        'function, differentiates it and locates the optimum.',
      'Notice that the point where the derivative is zero is always the same ' +
        'type of point: the maximum or minimum the problem asks for.'
    ]);

    var sel = selector([
      ['cerca', 'Maximum-area rectangle with a fixed perimeter'],
      ['caja', 'Open box of maximum volume from a square piece of cardboard'],
      ['coste', 'Minimum production cost'],
      ['suma', 'Two numbers with a fixed sum and maximum product']
    ]);
    var dato = entrada('20', true);
    fila(o.ctr, 'problem', sel);
    fila(o.ctr, 'value from the statement', dato);
    var cv = lienzo(720, 360);
    o.caja.insertBefore(cv, o.out);

    vivo([sel, dato], function () {
      o.out.innerHTML = '';
      var p = MX.lee(dato);
      if (!isFinite(p) || p <= 0) { paso(o.out, 'The value must be a positive number.', true); return; }
      var tipo = sel.value, coef, enun, varn, xmin = 0, xmax = p, extra = '';

      if (tipo === 'cerca') {
        enun = 'A rectangle has perimeter ' + T('P=' + num(p)) +
          '. If one side measures ' + T('x') + ', the other measures ' + T('\\dfrac{' + num(p) + '}{2}-x') + '.';
        coef = [0, p / 2, -1];
        varn = 'A(x)';
        xmax = p / 2;
        extra = 'The optimum is always the square: when both sides are equal.';
      } else if (tipo === 'caja') {
        enun = 'From a square piece of card of side ' + T(num(p)) +
          ' you cut out corner squares of side ' + T('x') + ' and fold it up. The base measures ' +
          T(num(p) + '-2x') + ' and the height ' + T('x') + '.';
        coef = [0, p * p, -4 * p, 4];
        varn = 'V(x)';
        xmax = p / 2;
        extra = 'The optimum is always at ' + T('x=\\dfrac{L}{6}') + ', one sixth of the side. The derivative also vanishes at ' +
          T('x=\\dfrac{L}{2}') + ', but there the box would have no base: it lies outside the domain of the problem.';
      } else if (tipo === 'coste') {
        enun = 'The cost of producing ' + T('x') + ' units is ' +
          T('C(x)=x^{2}-' + num(p) + 'x+' + num(p * p / 2)) + '. We are looking for the minimum.';
        coef = [p * p / 2, -p, 1];
        varn = 'C(x)';
        xmax = p * 1.5;
        extra = 'Here we look for a minimum, not a maximum, but the method is the same.';
      } else {
        enun = 'Two numbers add up to ' + T(num(p)) + '. If one is ' + T('x') +
          ', the other is ' + T(num(p) + '-x') + ' and their product is ' + T('x(' + num(p) + '-x)') + '.';
        coef = [0, p, -1];
        varn = 'P(x)';
        extra = 'The maximum product is always reached when the two numbers are equal.';
      }

      var d1 = polyDeriv(coef), d2 = polyDeriv(d1);
      var crit = polyRaices(d1, xmin - 1, xmax + 1).filter(function (r) {
        return r > xmin + 1e-6 && r < xmax - 1e-6;
      });

      paso(o.out, enun);
      paso(o.out, 'Objective function: ' + T(varn + '=' + polyTex(coef)));
      paso(o.out, 'Differentiate: ' + T(varn.charAt(0) + "'(x)=" + polyTex(d1)));

      var pts = [];
      if (!crit.length) {
        paso(o.out, 'The derivative is never zero inside the physically meaningful interval.', true);
      } else {
        var i;
        for (i = 0; i < crit.length; i++) {
          var a = crit[i], y = polyEval(coef, a), v2 = polyEval(d2, a);
          paso(o.out, 'It is zero at ' + T('x=' + num(a)) + '. Since ' +
            T(varn.charAt(0) + "''=" + num(v2)) + ', this is a ' +
            key(v2 < 0 ? 'maximum' : 'minimum') + ', with optimal value ' +
            T(num(y)) + '.');
          destaca(o.out, T('x=' + num(a)), (v2 < 0 ? 'maximum' : 'minimum') + ', with optimal value ' + T(num(y)));
          pts.push({ x: a, y: y, etiqueta: 'optimum' });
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
    var o = shell(node, 'Applet · Concavity and inflection points', [
      'The second derivative measures how the tangent turns. If ' + T("f''>0") +
        ', the curve is ' + key('convex') + ', shaped like a valley. If ' + T("f''<0") +
        ', it is ' + key('concave') + ', shaped like a hill.',
      'Where ' + T("f''") + ' changes sign there is a ' + key('point of inflection') + '.',
      'Try <code>x^3</code>: inflection at ' + T('x=0') + ', the cleanest case.',
      'Try <code>x^4-6x^2</code>: two points of inflection.',
      'Try <code>x^4</code>: here ' + T("f''(0)=0") + ' but there is ' + bad('no') +
        ' inflection, because the sign does not change. A zero second derivative is not enough.'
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
        paso(o.out, 'The second derivative is never zero: the concavity does not change anywhere on ' +
          T('\\mathbb{R}') + '.');
      }
      paso(o.out, tablaSignos(cand, function (x) { return polyEval(d2, x); },
        T("f''(x)"), ['shape', ok('convex'), bad('concave')]));

      var i, pts = [];
      for (i = 0; i < cand.length; i++) {
        var a = cand[i];
        var iz = polyEval(d2, a - 0.01), de = polyEval(d2, a + 0.01);
        if (iz * de < 0) {
          paso(o.out, T('x=' + num(a)) + ' is a ' + key('point of inflection') +
            ', because the second derivative changes sign. The point is ' +
            T('(' + num(a) + ',\\ ' + num(polyEval(c, a)) + ')') +
            ' and the slope there is ' + T(num(polyEval(d1, a))) + '.');
          pts.push({ x: a, y: polyEval(c, a), color: '#8e44ad', etiqueta: 'inflection' });
        } else {
          paso(o.out, 'At ' + T('x=' + num(a)) + ' the second derivative is zero ' +
            'but ' + bad('does not change sign') + ', so it is ' + key('not') +
            ' a point of inflection.', true);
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
    var o = shell(node, 'Applet · The tangent above or below the curve', [
      'Here you can see why the words concave and convex mean what they ' +
        'mean. Move the point and see where the tangent line lies.',
      'If the curve is ' + key('convex') + ', the tangent lies ' + ok('below') + '.',
      'If it is ' + key('concave') + ', the tangent lies ' + bad('above') + '.',
      'At a point of inflection the tangent ' + key('crosses') + ' the curve.',
      'Try <code>x^3</code> with the point at <code>0</code>: this is where the tangent crosses the curve.'
    ].concat(SINTAXIS));

    var cf = entrada('x^3-3x', true), ca = entrada('1', true);
    fila(o.ctr, 'f(x) =', cf);
    fila(o.ctr, 'point a =', ca);
    var cv = lienzo(720, 380);
    o.caja.insertBefore(cv, o.out);

    vivo([cf, ca], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out); if (!c) return;
      var a = MX.lee(ca);
      if (!isFinite(a)) { paso(o.out, 'The point must be a number.', true); return; }
      var d1 = polyDeriv(c), d2 = polyDeriv(d1);
      var y0 = polyEval(c, a), m = polyEval(d1, a), v2 = polyEval(d2, a);

      paso(o.out, 'Point of tangency: ' + T('(' + num(a) + ',\\ ' + num(y0) + ')') +
        ', slope ' + T("f'(" + num(a) + ')=' + num(m)) + '.');
      var factor = Math.abs(a) < 1e-9 ? 'x' : '(x-' + num(a) + ')';
      var pend = Math.abs(m - 1) < 1e-9 ? '' : Math.abs(m + 1) < 1e-9 ? '-' : num(m);
      var punto = Math.abs(m) < 1e-9 ? num(y0)
        : (Math.abs(y0) < 1e-9 ? '' : num(y0) + (m > 0 ? '+' : '')) + pend + factor;
      var reducida = polyTex([y0 - m * a, m]);
      paso(o.out, 'Tangent line: ' + T('y=' + punto + (punto === reducida ? '' : '=' + reducida)));
      if (Math.abs(v2) < 1e-9) {
        paso(o.out, T("f''(" + num(a) + ')=0') + '. If it also changes sign, ' +
          'you are at a ' + key('point of inflection') + ' and the tangent crosses the curve.');
      } else if (v2 > 0) {
        paso(o.out, T("f''(" + num(a) + ')=' + num(v2)) + ' is positive: the curve is ' +
          key('convex') + ' here and the tangent is ' + ok('below') + '.');
      } else {
        paso(o.out, T("f''(" + num(a) + ')=' + num(v2)) + ' is negative: the curve is ' +
          key('concave') + ' here and the tangent is ' + bad('above') + '.');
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
    var o = shell(node, 'Applet · The full graph-sketching checklist', [
      'This applet goes through the whole checklist for the function you type, ' +
        'in the same order you must follow in the exam.',
      'It accepts polynomials and rational functions: <code>x^3-3x</code> or ' +
        '<code>(x^2+1)/(x-1)</code>.',
      'Tick off the sections and compare them with what you had worked out.',
      'Try <code>(x^2)/(x^2-1)</code>, which has even symmetry, two ' +
        'vertical asymptotes and a horizontal one.'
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
      paso(o.out, '<b>Function.</b> ' + T('f(x)=' + racTex(f)) +
        (sf.cambia ? '. Simplifying, ' + T('f(x)=' + racTex(sf)) + ' at every point of the domain.' : ''));

      /* 1. Dominio. */
      if (esPoli) {
        paso(o.out, '<b>1. Domain.</b> It is a polynomial, so ' +
          T('\\mathrm{Dom}(f)=\\mathbb{R}') + '.');
      } else if (!polos.length) {
        paso(o.out, '<b>1. Domain.</b> The denominator is never zero, so ' +
          T('\\mathrm{Dom}(f)=\\mathbb{R}') + '.');
      } else {
        paso(o.out, '<b>1. Domain.</b> The denominator is zero at ' +
          polos.map(function (r) { return T('x=' + num(r)); }).join(', ') +
          ', so those values must be excluded.');
      }

      /* 2. Cortes con los ejes. */
      var ceros = polyRaices(f.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      var y0 = F(0);
      paso(o.out, '<b>2. Intercepts.</b> Axis ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',\\ 0)'); }).join(', ')
                      : 'does not cross') +
        '. Axis ' + T('Y') + ': ' +
        (isFinite(y0) ? T('(0,\\ ' + num(y0) + ')') : 'does not cross, because 0 is not in the domain') + '.');

      /* 3. Simetria. */
      var par = dominioSimetrico(polos), impar = par, i, xs = [0.7, 1.3, 2.1, 3.4];
      for (i = 0; i < xs.length; i++) {
        var v1 = F(xs[i]), v2 = F(-xs[i]);
        if (!isFinite(v1) || !isFinite(v2)) continue;
        if (Math.abs(v1 - v2) > 1e-7) par = false;
        if (Math.abs(v1 + v2) > 1e-7) impar = false;
      }
      paso(o.out, '<b>3. Symmetry.</b> ' +
        (par ? 'It is ' + key('even') + ', symmetric about the axis ' + T('Y') + '.'
             : (impar ? 'It is ' + key('odd') + ', symmetric about the origin.'
                      : 'It has neither even nor odd symmetry.')));

      /* 4. Asintotas. */
      var asin = [], vl = [], hl = [], rc = [], huecos = [];
      if (!esPoli) {
        for (i = 0; i < polos.length; i++) {
          var h = enPolo(f, polos[i]);
          if (!h.hueco) {
            asin.push('vertical at ' + T('x=' + num(polos[i])));
            vl.push({ x: polos[i] });
          } else {
            huecos.push({ x: polos[i], y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'hole' });
            asin.push('at ' + T('x=' + num(polos[i])) + ' there is no asymptote but a ' + key('hole') + ' of height ' + T(num(h.y)));
          }
        }
        var gn = polyGrado(f.n), gd = polyGrado(f.d);
        if (gn < gd) {
          asin.push('horizontal ' + T('y=0'));
          hl.push({ y: 0 });
        } else if (gn === gd) {
          var L = f.n[gn] / f.d[gd];
          asin.push('horizontal ' + T('y=' + num(L)));
          hl.push({ y: L });
        } else if (gn === gd + 1) {
          var dv = polyDiv(f.n, f.d);
          var m = dv.q[1] || 0, b = dv.q[0] || 0;
          asin.push('oblique ' + T('y=' + polyTex([b, m])));
          rc.push({ m: m, b: b });
        } else {
          asin.push('without a horizontal or oblique asymptote, because the numerator ' +
            'exceeds the denominator by more than one degree');
        }
      }
      if (!esPoli && sf.d.length === 1) {
        hl = []; rc = [];
        asin = ['None. Except at ' + (huecos.length > 1 ? 'the holes' : 'the hole') + ' ' +
          huecos.map(function (q) { return T('(' + num(q.x) + ',\\ ' + num(q.y) + ')'); }).join(', ') +
          ', the graph is the same as that of ' + T('y=' + polyTex(sf.n))];
      }
      paso(o.out, '<b>4. Asymptotes.</b> ' + (asin.length ? asin.join('; ') + '.'
        : 'A polynomial has no asymptotes.'));

      /* 5. Monotonia. */
      var df = racDeriv(sf);
      var crit = polyRaices(df.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      paso(o.out, '<b>5. Monotonicity.</b> ' + T("f'(x)=" + racTex(df)) +
        (crit.length ? '. It is zero at ' + crit.map(function (r) { return T('x=' + num(r)); }).join(', ') + '.'
                     : '. It does not vanish anywhere.'));
      var partes1 = crit.concat(polos);
      paso(o.out, tablaSignos(partes1, function (x) {
        var dd = polyEval(df.d, x);
        return Math.abs(dd) < 1e-14 ? 0 : polyEval(df.n, x) / dd;
      }, T("f'(x)"), ['f(x)', ok('increases'), bad('decreases')]));

      var pts = [];
      for (i = 0; i < crit.length; i++) {
        var a2 = crit[i];
        var iz = polyEval(df.n, a2 - 0.01) / polyEval(df.d, a2 - 0.01);
        var de = polyEval(df.n, a2 + 0.01) / polyEval(df.d, a2 + 0.01);
        var tp = (iz > 0 && de < 0) ? 'maximum' : ((iz < 0 && de > 0) ? 'minimum' : 'neither maximum nor minimum');
        paso(o.out, '&nbsp;&nbsp;At ' + T('x=' + num(a2)) +
          (tp === 'neither maximum nor minimum' ? ' there is neither a maximum nor a minimum' : ' there is a ' + key(tp)) +
          ', with ' + T('f(' + num(a2) + ')=' + num(F(a2))) + '.');
        pts.push({ x: a2, y: F(a2), etiqueta: tp });
      }

      /* 6. Curvatura, solo si es polinomio, para no cargar la salida. */
      if (esPoli) {
        var d2 = polyDeriv(polyDeriv(f.n));
        var infl = polyRaices(d2, -30, 30).filter(function (r) {
          return polyEval(d2, r - 0.01) * polyEval(d2, r + 0.01) < 0;
        });
        paso(o.out, '<b>6. Concavity.</b> ' + T("f''(x)=" + polyTex(d2)) +
          '. Points of inflection: ' +
          (infl.length ? infl.map(function (r) { return T('x=' + num(r)); }).join(', ') : 'none') + '.');
        for (i = 0; i < infl.length; i++) {
          pts.push({ x: infl[i], y: F(infl[i]), color: '#8e44ad', etiqueta: 'inflection' });
        }
      }

      pts = pts.concat(huecos);
      paso(o.out, '<b>' + (esPoli ? '7' : '6') + '. Graph.</b> With all of the above we can now sketch it. ' +
        'Compare your sketch with the one below.');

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
    var o = shell(node, 'Applet · Sketching from the features', [
      'Here the exercise is reversed: you do not start from the formula, but from a ' +
        'list of conditions, and you have to picture the graph.',
      'Choose a challenge, plan your sketch on paper, and only then press ' +
        chip('show') + ' to compare.',
      'It is the most frequent exam exercise, with the wording ' +
        '“sketch a function that satisfies...”.'
    ]);

    var retos = [
      { n: 'Always increasing, with no extrema', f: 'x^3+2x',
        c: ['The domain is all of ' + T('\\mathbb{R}'),
            T("f'(x)>0") + ' for all ' + T('x'),
            'Crosses the axes at the origin'] },
      { n: 'One maximum and one minimum', f: 'x^3-3x',
        c: ['Relative maximum at ' + T('x=-1'),
            'Relative minimum at ' + T('x=1'),
            'Inflection point at ' + T('x=0'),
            'Symmetric about the origin'] },
      { n: 'Two vertical asymptotes and one horizontal', f: '(x^2)/(x^2-4)',
        c: ['Vertical asymptotes at ' + T('x=-2') + ' and ' + T('x=2'),
            'Horizontal asymptote ' + T('y=1'),
            'Relative maximum at the origin',
            'Symmetric about the axis ' + T('Y')], h: 1 },
      { n: 'With an oblique asymptote', f: '(x^2+1)/x',
        c: ['Domain ' + T('\\mathbb{R}-\\{0\\}'),
            'Vertical asymptote ' + T('x=0'),
            'Oblique asymptote ' + T('y=x'),
            'Minimum at ' + T('x=1') + ' and maximum at ' + T('x=-1'),
            'Does not cross the axes'], r: { m: 1, b: 0 } }
    ];

    var sel = selector(retos.map(function (r, i) { return [String(i), r.n]; }));
    var btn = boton('show the graph');
    fila(o.ctr, 'challenge', sel);
    fila(o.ctr, '', btn);
    var cv = lienzo(720, 380);
    cv.style.display = 'none';
    o.caja.insertBefore(cv, o.out);

    var pinta = function (mostrar) {
      o.out.innerHTML = '';
      var R = retos[parseInt(sel.value, 10)];
      paso(o.out, '<b>Conditions it must satisfy.</b>');
      var i;
      for (i = 0; i < R.c.length; i++) paso(o.out, '&nbsp;&nbsp;\u2022 ' + R.c[i]);
      if (!mostrar) {
        cv.style.display = 'none';
        paso(o.out, '<span class="ap-note">Draw your sketch on paper before pressing the button.</span>');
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
      paso(o.out, 'A function that satisfies them is ' + T('f(x)=' + racTex(f)) +
        '. It is not the only one: any graph with these features is valid.');
    };

    sel.addEventListener('change', function () { pinta(false); });
    btn.addEventListener('click', function () { pinta(true); });
    pinta(false);
  });

  /* ================================================================ */
  /* APPLETS DEL APARTADO 4: FUNCIONES POLINOMICAS                    */
  /* ================================================================ */

  reg('repoli', function (node) {
    var o = shell(node, 'Applet · Graphing polynomial functions', [
      'A polynomial has no asymptotes and no points excluded from its domain, ' +
        'so the checklist boils down to four things: intercepts, end behavior, ' +
        'extrema and concavity.',
      'The applet solves all four and explains them in order.',
      'Try <code>x^3-3x^2+2</code>, <code>x^4-2x^2</code>, <code>-x^3+3x</code>.',
      'Notice how the ' + key('degree') + ' and the ' + key('sign of the leading coefficient') +
        ' alone decide which way the ends of the graph go.'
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

      paso(o.out, T('f(x)=' + polyTex(c)) + ', of degree ' + key(String(g)) +
        ' and leading coefficient ' + key(num(ap)) + '.');

      var ceros = polyRaices(c, -30, 30);
      paso(o.out, '<b>Axis intercepts.</b> With ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',\\ 0)'); }).join(', ')
                      : 'does not cross') + '. With ' + T('Y') + ': ' + T('(0,\\ ' + num(c[0]) + ')') + '.');

      var izq, der;
      if (g % 2 === 0) { izq = der = (ap > 0 ? '+\\infty' : '-\\infty'); }
      else { izq = (ap > 0 ? '-\\infty' : '+\\infty'); der = (ap > 0 ? '+\\infty' : '-\\infty'); }
      paso(o.out, '<b>End behavior.</b> Since the degree is ' +
        (g % 2 === 0 ? 'even' : 'odd') + ' and the leading coefficient is ' +
        (ap > 0 ? 'positive' : 'negative') + ': ' +
        T('\\lim_{x\\to-\\infty}f(x)=' + izq) + ' and ' +
        T('\\lim_{x\\to+\\infty}f(x)=' + der) + '.');

      var crit = polyRaices(d1, -30, 30);
      paso(o.out, '<b>Extrema.</b> ' + T("f'(x)=" + polyTex(d1)) + '.');
      var pts = [], i;
      for (i = 0; i < crit.length; i++) {
        var a = crit[i], v2 = polyEval(d2, a);
        var iz1 = polyEval(d1, a - 1e-3), de1 = polyEval(d1, a + 1e-3);
        var tp = Math.abs(v2) < 1e-9
          ? (iz1 > 0 && de1 < 0 ? 'maximum' : iz1 < 0 && de1 > 0 ? 'minimum' : 'horizontal tangent, no extremum')
          : (v2 > 0 ? 'minimum' : 'maximum');
        paso(o.out, '&nbsp;&nbsp;' + T('x=' + num(a)) + ': ' + key(tp) + ', ' +
          T('f(' + num(a) + ')=' + num(polyEval(c, a))));
        pts.push({ x: a, y: polyEval(c, a), etiqueta: tp });
      }
      if (!crit.length) paso(o.out, '&nbsp;&nbsp;There are no extrema: the function is monotonic.');

      var infl = polyRaices(d2, -30, 30).filter(function (r) {
        return polyEval(d2, r - 0.01) * polyEval(d2, r + 0.01) < 0;
      });
      paso(o.out, '<b>Curvature.</b> ' + T("f''(x)=" + polyTex(d2)) + '.');
      paso(o.out, tablaSignos(infl, function (x) { return polyEval(d2, x); },
        T("f''(x)"), ['shape', ok('convex'), bad('concave')]));
      for (i = 0; i < infl.length; i++) {
        pts.push({ x: infl[i], y: polyEval(c, infl[i]), color: '#8e44ad', etiqueta: 'inflection' });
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
    var o = shell(node, 'Applet · Family of cubics', [
      'Move the coefficients of ' + T('f(x)=ax^{3}+bx^{2}+cx+d') +
        ' and see how the shape changes.',
      'Moves it up and down ' + T('a') + ': its sign decides which way the ends go.',
      'With ' + T('b=0') + ' and ' + T('d=0') + ' the cubic is an odd function: symmetric about the origin.',
      'Look for values where the cubic goes from having two extrema to having ' +
        'none. This happens when ' + T('b^{2}-3ac') + ' changes sign.'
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
        paso(o.out, 'The four coefficients must be numbers.', true); return;
      }
      var P = [d, c2, b, a];
      while (P.length > 1 && P[P.length - 1] === 0) P.pop();
      var d1 = polyDeriv(P);
      var disc = b * b - 3 * a * c2;

      paso(o.out, T('f(x)=' + polyTex(P)));
      paso(o.out, T("f'(x)=" + polyTex(d1)));
      if (a === 0) {
        paso(o.out, 'With ' + T('a=0') + ' it is no longer a cubic.', true);
      } else if (disc > 1e-9) {
        paso(o.out, T('b^{2}-3ac=' + num(disc)) + ' is positive: there are ' +
          key('two extrema') + ', a maximum and a minimum.');
      } else if (Math.abs(disc) < 1e-9) {
        paso(o.out, T('b^{2}-3ac=0') + ': the two extrema merge into one, ' +
          'with ' + key('horizontal tangent') + ' but with no change of monotonicity.');
      } else {
        paso(o.out, T('b^{2}-3ac=' + num(disc)) + ' is negative: ' +
          key('there are no extrema') + ' and the function is monotonic.');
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
    var o = shell(node, 'Applet · Asymptote Finder', [
      'Type a rational function and the applet locates the three kinds ' +
        'of asymptote, explaining where each one comes from.',
      'The ' + key('vertical') + ' come from the zeros of the denominator that ' +
        'do not also make the numerator zero.',
      'The ' + key('horizontal') + ' or the ' + key('oblique') +
        ' are decided by comparing the numerator and denominator degrees.',
      'Try <code>(x^2-1)/(x-2)</code>: degree 2 over degree 1, so it is oblique.',
      'Try <code>(2x+1)/(x-3)</code>: equal degrees, horizontal asymptote at the ratio ' +
        'of the leading coefficients.',
      'Try <code>(x-1)/(x^2-1)</code>: careful, at ' + T('x=1') +
        ' both vanish and there is ' + bad('no') + ' asymptote, only a hole.'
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

      paso(o.out, T('f(x)=' + racTex(f)) + ', with a numerator of degree ' + key(String(gn)) +
        ' and a denominator of degree ' + key(String(gd)) + '.');

      if (!polos.length) {
        paso(o.out, '<b>Vertical.</b> The denominator is never zero, so there are none.');
      } else {
        for (i = 0; i < polos.length; i++) {
          var p = polos[i], h = enPolo(f, p);
          if (!h.hueco) {
            paso(o.out, '<b>Vertical</b> at ' + T('x=' + num(p)) +
              (h.mn ? '. Although the numerator also vanishes, after canceling the factor is still in the denominator' : '') +
              '. From the left the function tends to ' +
              T(h.izq ? '+\\infty' : '-\\infty') + ' and from the right to ' +
              T(h.der ? '+\\infty' : '-\\infty') + '.');
            vl.push({ x: p });
          } else {
            paso(o.out, 'At ' + T('x=' + num(p)) + ' vanish: numerator and ' +
              'denominator at the same time and the factor cancels completely: there is no asymptote, only a ' + key('hole') +
              ' at ' + T('(' + num(p) + ',\\ ' + num(h.y) + ')') + '.', true);
            vacios.push({ x: p, y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'hole' });
          }
        }
      }

      if (gn < gd) {
        paso(o.out, '<b>Horizontal.</b> The degree of the numerator is smaller, so the ' +
          'function tends to zero: ' + T('y=0') + '.');
        hl.push({ y: 0 });
      } else if (gn === gd) {
        var L = f.n[gn] / f.d[gd];
        paso(o.out, '<b>Horizontal.</b> The degrees are equal, so the asymptote ' +
          'is the ratio of the leading coefficients: ' + T('y=' + num(L)) + '.');
        hl.push({ y: L });
      } else if (gn === gd + 1) {
        var dv = polyDiv(f.n, f.d);
        var m = dv.q[1] || 0, b2 = dv.q[0] || 0;
        paso(o.out, '<b>Oblique.</b> The numerator\'s degree exceeds the denominator\'s by one. ' +
          'Dividing gives ' + T('y=' + polyTex([b2, m])) +
          (dv.r.every(function (v) { return Math.abs(v) < 1e-9; })
            ? ' with remainder ' + T('0') + ': the function coincides with that line except at the holes.'
            : ', and the remainder term, ' + T('\\dfrac{' + polyTex(dv.r) + '}{' + polyTex(f.d) + '}') + ', tends to ' + T('0') + ' as we move away.'));
        rc.push({ m: m, b: b2 });
      } else {
        paso(o.out, '<b>Neither horizontal nor oblique.</b> The numerator exceeds the ' +
          'denominator by ' + key(String(gn - gd)) + ' degrees, and the branches grow ' +
          'faster than any straight line.');
      }
      var asin = vl.map(function (v) { return T('x=' + num(v.x)); })
        .concat(hl.map(function (v) { return T('y=' + num(v.y)); }))
        .concat(gn === gd + 1 && dv.r.every(function (v) { return Math.abs(v) < 1e-9; }) ? []
          : rc.map(function (r) { return T('y=' + polyTex([r.b, r.m])); }));
      if (asin.length) destaca(o.out, asin.map(function (t) { return '<span class="ap-res-item">' + t + '</span>'; }).join(' '), asin.length > 1 ? 'asymptotes' : 'asymptote');


      var rg = rangoY(F, -6, 6);
      dibuja(cv, {
        xmin: -6, xmax: 6, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        puntos: vacios, vlineas: vl, hlineas: hl, rectas: rc
      });
    });
  });

  reg('reprac', function (node) {
    var o = shell(node, 'Applet · Graphing rational functions', [
      'The full checklist applied to a quotient of polynomials, which is the kind ' +
        'of function that appears most often in exams on this topic.',
      'Follow the order: domain, intercepts, symmetry, asymptotes, monotonicity and graph.',
      'Try <code>(x^2+1)/x</code>, the most classic one: vertical asymptote at zero, ' +
        'oblique ' + T('y=x') + ', a maximum and a minimum.',
      'Try <code>1/(x^2-4)</code>, <code>(x)/(x^2+1)</code> and ' +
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
        paso(o.out, 'That is a polynomial, not a rational function. Use a slash, ' +
          'for example <code>(x^2+1)/x</code>.', true);
      }
      var F = function (x) { return racEval(f, x); };
      var sf = simplifica(f);
      var polos = polyRaices(f.d, -30, 30);
      var gn = polyGrado(f.n), gd = polyGrado(f.d);

      paso(o.out, '<b>Domain.</b> ' + (polos.length
        ? T('\\mathbb{R}-\\{' + polos.map(num).join(',\\ ') + '\\}')
        : T('\\mathbb{R}')));

      var ceros = polyRaices(f.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      var v0 = F(0);
      paso(o.out, '<b>Intercepts.</b> Axis ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',\\ 0)'); }).join(', ') : 'none') +
        '. Axis ' + T('Y') + ': ' + (isFinite(v0) ? T('(0,\\ ' + num(v0) + ')') : 'none') + '.');

      var par = dominioSimetrico(polos), impar = par, i, xs = [0.6, 1.7, 2.9, 3.35];
      for (i = 0; i < xs.length; i++) {
        var A = F(xs[i]), B = F(-xs[i]);
        if (!isFinite(A) || !isFinite(B)) continue;
        if (Math.abs(A - B) > 1e-7) par = false;
        if (Math.abs(A + B) > 1e-7) impar = false;
      }
      paso(o.out, '<b>Symmetry.</b> ' + (par ? key('even') : (impar ? key('odd') : 'none')));

      if (sf.cambia) paso(o.out, '<b>Simplification.</b> On the domain, ' + T('f(x)=' + racTex(sf)) + '.');

      var vl = [], hl = [], rc = [], txt = [], huecos = [];
      for (i = 0; i < polos.length; i++) {
        var h = enPolo(f, polos[i]);
        if (!h.hueco) {
          txt.push('vertical ' + T('x=' + num(polos[i])));
          vl.push({ x: polos[i] });
        } else {
          paso(o.out, '<b>Hole</b> at ' + T('(' + num(polos[i]) + ',\\ ' + num(h.y) + ')') +
            ': the factor cancels and there is no asymptote.', true);
          huecos.push({ x: polos[i], y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'hole' });
        }
      }
      if (gn < gd) { txt.push('horizontal ' + T('y=0')); hl.push({ y: 0 }); }
      else if (gn === gd) {
        var L = f.n[gn] / f.d[gd];
        txt.push('horizontal ' + T('y=' + num(L)));
        hl.push({ y: L });
      } else if (gn === gd + 1) {
        var dv = polyDiv(f.n, f.d);
        var m = dv.q[1] || 0, b2 = dv.q[0] || 0;
        txt.push('oblique ' + T('y=' + polyTex([b2, m])));
        rc.push({ m: m, b: b2 });
      }
      if (f.d.length > 1 && sf.d.length === 1) { txt = []; hl = []; rc = []; }
      paso(o.out, '<b>Asymptotes.</b> ' + (txt.length ? txt.join('; ') : 'none'));

      var df = racDeriv(sf);
      var crit = polyRaices(df.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      paso(o.out, '<b>Monotonicity.</b> ' + T("f'(x)=" + racTex(df)) +
        (df.d.length > 1 ? '. Since the denominator is squared, ' + key('it is never negative') +
        ', so the sign of the derivative is decided by the numerator alone.' : '.'));
      paso(o.out, tablaSignos(crit.concat(polos), function (x) {
        var dd = polyEval(df.d, x);
        return Math.abs(dd) < 1e-14 ? 0 : polyEval(df.n, x) / dd;
      }, T("f'(x)"), ['f(x)', ok('increases'), bad('decreases')]));

      var pts = [];
      for (i = 0; i < crit.length; i++) {
        var a = crit[i];
        var iz = polyEval(df.n, a - 0.01) / polyEval(df.d, a - 0.01);
        var de = polyEval(df.n, a + 0.01) / polyEval(df.d, a + 0.01);
        var tp = (iz > 0 && de < 0) ? 'maximum' : ((iz < 0 && de > 0) ? 'minimum' : 'no extremum');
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
    var o = shell(node, 'Applet · Asymptote or hole', [
      'A zero of the denominator does not always give an asymptote. If the ' +
        'numerator also vanishes at that point, what you get is a ' + key('hole') + '.',
      'Change the numerator and see the difference between ' +
        '<code>(x-1)/(x^2-1)</code> and <code>(x+1)/(x^2-1)</code>.',
      'In the first, ' + T('x=1') + ' gives a hole and ' + T('x=-1') + ' gives an asymptote.',
      'It is the most common mistake in this topic: treating every zero of the denominator as an asymptote.'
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
        paso(o.out, 'The denominator is never zero: no vertical asymptotes and no holes.');
      }
      var vl = [], pts = [];
      for (i = 0; i < polos.length; i++) {
        var p = polos[i], vn = polyEval(f.n, p), h = enPolo(f, p);
        if (!h.mn) {
          paso(o.out, T('x=' + num(p)) + ': the numerator equals ' + T(num(vn)) +
            ', which is not zero, so there is a ' + key('vertical asymptote') + '.');
          vl.push({ x: p });
        } else if (!h.hueco) {
          paso(o.out, T('x=' + num(p)) + ': both vanish, but the factor appears more times in the denominator than in the numerator; ' +
            'after canceling it still remains in the denominator, so there is a ' + key('vertical asymptote') + '.', true);
          vl.push({ x: p });
        } else {
          paso(o.out, T('x=' + num(p)) + ': both vanish and the factor cancels completely, so there is a ' +
            key('hole') + '. The function approaches the value ' + T(num(h.y)) +
            ' but it is not defined there.');
          pts.push({ x: p, y: h.y, color: '#8e44ad', abierto: true, etiqueta: 'hole' });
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
          'There is no applet <code>' + k + '</code>. ' +
          'Check the key in the .qmd or in the registry in apl-applets.js.</div></div>';
        node.setAttribute('data-apl-listo', '1');
        return;
      }
      try {
        fn(node);
        node.setAttribute('data-apl-listo', '1');
        montados++;
      } catch (e) {
        node.innerHTML = '<div class="applet"><div class="ap-err">' +
          'The applet <code>' + k + '</code> failed to mount: ' +
          e.message + '</div></div>';
        node.setAttribute('data-apl-listo', '1');
      }
    });
    console.info('[applications] applets on the page: ' + total + ', mounted: ' + montados + '.');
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

  console.info('[applications] apl-applets.js loaded: ' +
    Object.keys(REG).length + ' registered applets.');

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 0);
  }
})();
