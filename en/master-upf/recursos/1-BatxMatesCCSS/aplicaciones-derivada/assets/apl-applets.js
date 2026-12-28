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
     Se carga con defer. With readyState 'loading' espera el evento; en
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

  function parsePoly(s) {
    s = String(s).replace(/\s+/g, '').replace(/\u2212/g, '-').replace(/\*/g, '');
    if (!s) return null;
    if (s.charAt(0) !== '-' && s.charAt(0) !== '+') s = '+' + s;
    var re = /([+-])([^+-]+)/g, m, c = [], usado = 0;
    while ((m = re.exec(s)) !== null) {
      usado += m[0].length;
      var sg = (m[1] === '-') ? -1 : 1, t = m[2], coef, pw;
      var i = t.indexOf('x');
      if (i < 0) {
        coef = parseFloat(t); pw = 0;
      } else {
        var a = t.slice(0, i), b = t.slice(i + 1);
        coef = (a === '') ? 1 : parseFloat(a);
        if (b === '') pw = 1;
        else if (b.charAt(0) === '^') pw = parseInt(b.slice(1), 10);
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

  /* Raices reales por muestreo y biseccion. Robusto y suficiente. */
  function polyRaices(c, xmin, xmax) {
    if (polyGrado(c) < 1) return [];
    xmin = (xmin === undefined) ? -40 : xmin;
    xmax = (xmax === undefined) ? 40 : xmax;
    var paso = (xmax - xmin) / 8000, res = [], x, y0, y1, a, b, ym, j;
    y0 = polyEval(c, xmin);
    if (Math.abs(y0) < 1e-12) res.push(xmin);
    for (x = xmin; x < xmax; x += paso) {
      y1 = polyEval(c, x + paso);
      if (Math.abs(y1) < 1e-12) { res.push(x + paso); y0 = y1; continue; }
      if (y0 * y1 < 0) {
        a = x; b = x + paso;
        for (j = 0; j < 80; j++) {
          ym = (a + b) / 2;
          if (polyEval(c, a) * polyEval(c, ym) <= 0) b = ym; else a = ym;
        }
        res.push((a + b) / 2);
      }
      y0 = y1;
    }
    /* Redondeo suave y eliminacion de duplicados. */
    var lim = [], i;
    res.sort(function (p, q2) { return p - q2; });
    for (i = 0; i < res.length; i++) {
      var v = res[i];
      var rr = Math.round(v);
      if (Math.abs(v - rr) < 1e-6) v = rr;
      if (!lim.length || Math.abs(v - lim[lim.length - 1]) > 1e-6) lim.push(v);
    }
    return lim;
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
    node.innerHTML = '';
    var caja = el('div', 'applet');
    var cab = el('div', 'ap-head');
    cab.appendChild(el('div', 'ap-title', titulo));
    if (ayudas && ayudas.length) {
      var ul = el('ul', 'ap-help'), i;
      for (i = 0; i < ayudas.length; i++) ul.appendChild(el('li', null, ayudas[i]));
      cab.appendChild(ul);
    }
    caja.appendChild(cab);
    var ctr = el('div', null);
    var salida = el('div', 'ap-out');
    caja.appendChild(ctr);
    caja.appendChild(salida);
    node.appendChild(caja);
    return { caja: caja, ctr: ctr, out: salida };
  }

  function fila(padre, etiqueta, control) {
    var f = el('div', 'ap-row');
    f.appendChild(el('span', 'ap-lab', etiqueta));
    f.appendChild(control);
    padre.appendChild(f);
    return f;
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

  /* Ejecuta fn cada vez que el usuario cambia algo. */
  function vivo(controles, fn) {
    var i;
    for (i = 0; i < controles.length; i++) {
      controles[i].addEventListener('input', fn);
      controles[i].addEventListener('change', fn);
    }
    fn();
  }

  /* ---------------------------------------------------------------- */
  /* 6. GRAFICA sobre canvas                                          */
  /* ---------------------------------------------------------------- */

  function lienzo(ancho, alto) {
    var c = el('canvas');
    c.width = ancho; c.height = alto;
    c.style.maxWidth = '100%';
    c.style.height = 'auto';
    c.style.display = 'block';
    c.style.margin = '0.6rem auto';
    return c;
  }

  /* opts: {xmin,xmax,ymin,ymax, curvas:[{f,color,grosor}], puntos:[{x,y,color,etiqueta}],
            vlineas:[{x,color}], hlineas:[{y,color}], rectas:[{m,b,color}] } */
  function dibuja(cv, opts) {
    var g = cv.getContext('2d');
    var W = cv.width, H = cv.height;
    var xmin = opts.xmin, xmax = opts.xmax, ymin = opts.ymin, ymax = opts.ymax;
    var X = function (x) { return (x - xmin) / (xmax - xmin) * W; };
    var Y = function (y) { return H - (y - ymin) / (ymax - ymin) * H; };

    g.clearRect(0, 0, W, H);
    g.fillStyle = '#fff';
    g.fillRect(0, 0, W, H);

    /* Rejilla en pasos enteros. */
    g.strokeStyle = '#eee'; g.lineWidth = 1;
    var i;
    for (i = Math.ceil(xmin); i <= Math.floor(xmax); i++) {
      g.beginPath(); g.moveTo(X(i), 0); g.lineTo(X(i), H); g.stroke();
    }
    for (i = Math.ceil(ymin); i <= Math.floor(ymax); i++) {
      g.beginPath(); g.moveTo(0, Y(i)); g.lineTo(W, Y(i)); g.stroke();
    }

    /* Ejes. */
    g.strokeStyle = '#666'; g.lineWidth = 1.5;
    if (ymin < 0 && ymax > 0) { g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(W, Y(0)); g.stroke(); }
    if (xmin < 0 && xmax > 0) { g.beginPath(); g.moveTo(X(0), 0); g.lineTo(X(0), H); g.stroke(); }

    /* Asintotas verticales. */
    var j;
    if (opts.vlineas) for (j = 0; j < opts.vlineas.length; j++) {
      g.strokeStyle = opts.vlineas[j].color || '#c0392b';
      g.lineWidth = 1.5;
      g.setLineDash([6, 4]);
      g.beginPath(); g.moveTo(X(opts.vlineas[j].x), 0); g.lineTo(X(opts.vlineas[j].x), H); g.stroke();
      g.setLineDash([]);
    }
    if (opts.hlineas) for (j = 0; j < opts.hlineas.length; j++) {
      g.strokeStyle = opts.hlineas[j].color || '#2980b9';
      g.lineWidth = 1.5;
      g.setLineDash([6, 4]);
      g.beginPath(); g.moveTo(0, Y(opts.hlineas[j].y)); g.lineTo(W, Y(opts.hlineas[j].y)); g.stroke();
      g.setLineDash([]);
    }
    if (opts.rectas) for (j = 0; j < opts.rectas.length; j++) {
      var R = opts.rectas[j];
      g.strokeStyle = R.color || '#8e44ad';
      g.lineWidth = 1.5;
      g.setLineDash([6, 4]);
      g.beginPath();
      g.moveTo(X(xmin), Y(R.m * xmin + R.b));
      g.lineTo(X(xmax), Y(R.m * xmax + R.b));
      g.stroke();
      g.setLineDash([]);
    }

    /* Curvas, con corte del trazo en los saltos grandes. */
    var N = 1400;
    if (opts.curvas) for (j = 0; j < opts.curvas.length; j++) {
      var C = opts.curvas[j];
      g.strokeStyle = C.color || '#1f6feb';
      g.lineWidth = C.grosor || 2.2;
      g.beginPath();
      var arranca = true, xp = 0, yp = 0, k, x, y;
      for (k = 0; k <= N; k++) {
        x = xmin + (xmax - xmin) * k / N;
        y = C.f(x);
        if (!isFinite(y) || y < ymin - (ymax - ymin) * 4 || y > ymax + (ymax - ymin) * 4) {
          arranca = true; continue;
        }
        if (!arranca && Math.abs(Y(y) - yp) > H * 0.6) arranca = true;
        if (arranca) { g.moveTo(X(x), Y(y)); arranca = false; }
        else g.lineTo(X(x), Y(y));
        xp = X(x); yp = Y(y);
      }
      g.stroke();
    }

    /* Puntos destacados. */
    if (opts.puntos) for (j = 0; j < opts.puntos.length; j++) {
      var P = opts.puntos[j];
      if (!isFinite(P.y)) continue;
      g.fillStyle = P.color || '#c0392b';
      g.beginPath(); g.arc(X(P.x), Y(P.y), 4.5, 0, Math.PI * 2); g.fill();
      if (P.etiqueta) {
        g.fillStyle = '#333';
        g.font = '12px sans-serif';
        g.fillText(P.etiqueta, X(P.x) + 7, Y(P.y) - 7);
      }
    }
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
    'Write the power with the circumflex accent: <code>x^3</code> is ' + T('x^{3}') + '.',
    'The product by a number is glued: <code>3x^2</code>, <code>-2x</code>, <code>5</code>.',
    'Add and subtract the terms without spaces or parentheses: <code>x^3-3x^2+2</code>',
    'For a rational function use the bar: <code>(x^2-1)/(x-2)</code>.',
    'If you write something you don\'t understand, the applet notifies you and doesn\'t change the graph.'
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
    var o = shell(node, 'Applet · Monotonia and sign of the derivative', [
      'Writes a polynomial function and the applet calculates ' + T("f'(x)") +
        ', finds where it cancels y constructs the ' + key('table of signs') + '.',
      'The graph paints on ' + ok('verde') + ' the growing and in ' +
        bad('rojo') + ' the degressors, so that you can see the relationship of a blow.',
      'It starts with <code>x^3-3x</code>: the derivative is ' + T("3x^{2}-3") +
        ', which is cancelled in ' + T('x=-1') + ' and ' + T('x=1') + '.',
      'Proof <code>x^3</code>: the derivative is nullified in ' + T('x=0') +
        ' but the function does not stop growing. That case matters.',
      'Test <code>x^2</code>, <code>-x^2+4x</code> and <code>x^4-2x^2</code>.'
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
        paso(o.out, 'The derivative is not nullified at any point, so ' +
          'keep the sign on everything ' + T('\\mathbb{R}') + '.');
      } else {
        var lista = raices.map(function (r) { return T('x=' + num(r)); }).join(', ');
        paso(o.out, 'The derivative is annulled in ' + lista +
          '. These are the ' + key('critical Points') + '.');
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
        else tipo = 'not extreme, just horizontal tangent';
        cls.push(T('x=' + num(r)) + ': ' + key(tipo) +
          'with ' + T('f(' + num(r) + ')=' + num(polyEval(c, r))));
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
    var o = shell(node, 'Applet · Ends with the second derivative', [
      'The second derivative criterion avoids constructing the sign table: ' +
        'it is enough to evaluate ' + T("f''") + ' at every critical point.',
      'Si ' + T("f''(a)>0") + ' there are ' + key('minimo') + '. If ' + T("f''(a)<0") +
        ' there are ' + key('maximo') + '. If ' + T("f''(a)=0") + ' the criterion does not decide.',
      'Try <code>x^3-3x</code> and compare with the previous applet.',
      'Test <code>x^4</code>: here ' + T("f''(0)=0") + ' and the criterion fails, ' +
        'although there is a minimum. This is the case that needs to be known.',
      'Test <code>x^3-6x^2+9x</code> and <code>-x^3+3x^2</code>.'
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
        paso(o.out, 'No critical points: the function is monotonous and has no relative ends.');
      }
      var i, pts = [];
      for (i = 0; i < crit.length; i++) {
        var a = crit[i], v2 = polyEval(d2, a), y = polyEval(c, a);
        var txt = T("f''(" + num(a) + ')=' + num(v2)) + ' \u2192 ';
        var color = '#c0392b';
        if (Math.abs(v2) < 1e-9) {
          var iz = polyEval(d1, a - 0.01), de = polyEval(d1, a + 0.01);
          txt += 'the Criterion ' + bad('does not decide') + '. Returning to the sign of ' + T("f'") + ': ';
          if (iz > 0 && de < 0) txt += key('maximo');
          else if (iz < 0 && de > 0) txt += key('minimo');
          else txt += key('there is no extreme');
        } else if (v2 > 0) { txt += key('relative minimum'); color = '#1e8449'; }
        else { txt += key('relative maximum'); }
        txt += ' en ' + T('(' + num(a) + ',\\ ' + num(y) + ')');
        paso(o.out, txt);
        pts.push({ x: a, y: y, color: color, etiqueta: 'x=' + num(a) });
      }

      var rg = rangoY(function (x) { return polyEval(c, x); }, -5, 6);
      dibuja(cv, {
        xmin: -5, xmax: 6, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: function (x) { return polyEval(c, x); }, color: '#1f6feb' }],
        puntos: pts
      });
    });
  });

  reg('trescurvas', function (node) {
    var o = shell(node, 'Applet · Comparison of f, f prime and f second', [
      'The three graphs share the horizontal axis, so you can read ' +
        'vertical, which happens to each of them at the same value of ' + T('x') + '.',
      'Look at the key rule: where ' + T("f'") + ' crossing the zero, ' + T('f') +
        ' it has a peak or a valley.',
      'In the second: where ' + T("f''") + ' crossing the zero, ' + T('f') +
        ' change the curvature.',
      'The test is the following: <code>x^3-3x</code>, <code>x^4-2x^2</code> and <code>x^3</code>.'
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
        dibuja(cv, {
          xmin: -xr, xmax: xr, ymin: rg.ymin, ymax: rg.ymax,
          curvas: [{ f: function (x) { return polyEval(coef, x); }, color: color }],
          puntos: polyRaices(coef, -xr, xr).map(function (r) {
            return { x: r, y: 0, color: color, etiqueta: '' };
          })
        });
        paso(o.out, etiqueta);
      };

      paso(o.out, 'Top ' + chip('f') + 'In the middle ' + chip("f'") +
        ', abajo ' + chip("f''") + '. The points mark the zeros of each.');
      pinta(c1, c, '#1f6feb', T('f(x)=' + polyTex(c)));
      pinta(c2, d1, '#1e8449', T("f'(x)=" + polyTex(d1)));
      pinta(c3, d2, '#8e44ad', T("f''(x)=" + polyTex(d2)));
    });
  });

  reg('partes', function (node) {
    var o = shell(node, 'Applet · Monotonia of a function defined by parts', [
      'Write two polynomial branches and the point where they separate. The applet ' +
        'study the monotony in each piece separately.',
      'Also check if the two branches ' + key('empalman') +
        ', comparing the lateral values at the cutoff point.',
      'Try left branch <code>x^2</code>, right branch <code>2x-1</code> and cut <code>1</code>: ' +
        'they also match the earrings.',
      'Test <code>x^2</code> and <code>-x+3</code> with cutting <code>1</code>: ' +
        'they splice in value but not in slope, and there\'s no derivative.'
    ].concat(SINTAXIS));

    var ci = entrada('x^2', true), cd = entrada('2x-1', true), cc = entrada('1', true);
    fila(o.ctr, 'left branch, for x < c', ci);
    fila(o.ctr, 'right branch, for x ≥ c', cd);
    fila(o.ctr, 'cutting point c =', cc);
    var cv = lienzo(720, 360);
    o.caja.insertBefore(cv, o.out);

    vivo([ci, cd, cc], function () {
      o.out.innerHTML = '';
      var pi = leePoly(ci, o.out); if (!pi) return;
      var pd = leePoly(cd, o.out); if (!pd) return;
      var c0 = parseFloat(cc.value);
      if (!isFinite(c0)) { paso(o.out, 'The cut-off point should be a number.', true); return; }

      var vi = polyEval(pi, c0), vd = polyEval(pd, c0);
      var di = polyDeriv(pi), dd = polyDeriv(pd);
      var mi = polyEval(di, c0), md = polyEval(dd, c0);

      paso(o.out, 'Left branch: ' + T('f(x)=' + polyTex(pi)) +
        ', with derivative ' + T(polyTex(di)));
      paso(o.out, 'Right branch: ' + T('f(x)=' + polyTex(pd)) +
        ', with derivative ' + T(polyTex(dd)));

      if (Math.abs(vi - vd) < 1e-9) {
        paso(o.out, ok('Branches are spliced') + 'The two values in ' +
          T('x=' + num(c0)) + ' match y valen ' + T(num(vi)) + '.');
        if (Math.abs(mi - md) < 1e-9) {
          paso(o.out, ok('And the earrings also coincide') + ', ' +
            T(num(mi)) + ' on both sides, so the function ' +
            key('is derivable') + ' at the cutting point.');
        } else {
          paso(o.out, bad('But the earrings don\'t match') + ': ' +
            T(num(mi)) + ' on the left and ' + T(num(md)) + ' on the right. ' +
            'The function is continuous but ' + key('non-derivable') +
            ' there\'s a pickaxe.', true);
        }
      } else {
        paso(o.out, bad('Branches do not splice') + ': ' + T(num(vi)) +
          ' on the left and ' + T(num(vd)) + ' on the right. ' +
          'There is a ' + key('salto') + ', so it is not continuous or derivable.', true);
      }

      var rzi = polyRaices(di, -8, c0), rzd = polyRaices(dd, c0, 8);
      paso(o.out, 'On the left side, ' + T("f'") + ' is cancelled in ' +
        (rzi.length ? rzi.map(function (r) { return T('x=' + num(r)); }).join(', ') : 'any point of the section') + '.');
      paso(o.out, 'On the right side, ' + T("f'") + ' is cancelled in ' +
        (rzd.length ? rzd.map(function (r) { return T('x=' + num(r)); }).join(', ') : 'any point of the section') + '.');

      var F = function (x) { return x < c0 ? polyEval(pi, x) : polyEval(pd, x); };
      var rg = rangoY(F, -4, 4);
      dibuja(cv, {
        xmin: -4, xmax: 4, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [
          { f: function (x) { return x < c0 ? polyEval(pi, x) : NaN; }, color: '#1f6feb' },
          { f: function (x) { return x >= c0 ? polyEval(pd, x) : NaN; }, color: '#e67e22' }
        ],
        vlineas: [{ x: c0, color: '#999' }],
        puntos: [{ x: c0, y: vd, etiqueta: 'corte' }]
      });
    });
  });

  reg('optimiza', function (node) {
    var o = shell(node, 'Applet · Optimization issues', [
      'An optimization problem is solved in three steps: ' +
        key('objective function') + ', derive, and search where it is nullified.',
      'Choose a problem and move the data from the statement. The applet raises the ' +
        'function, drift and locate the optimal.',
      'Note that the point where the derivative cancels is always the same ' +
        'type of point: the maximum or minimum that the statement asks for.'
    ]);

    var sel = selector([
      ['cerca', 'Maximum area rectangle with fixed perimeter'],
      ['caja', 'Box without lid of maximum volume from a square cardboard'],
      ['coste', 'Minimum cost of production'],
      ['suma', 'Two fixed sum numbers and maximum product']
    ]);
    var dato = entrada('20', true);
    fila(o.ctr, 'problema', sel);
    fila(o.ctr, 'data of the statement', dato);
    var cv = lienzo(720, 360);
    o.caja.insertBefore(cv, o.out);

    vivo([sel, dato], function () {
      o.out.innerHTML = '';
      var p = parseFloat(dato.value);
      if (!isFinite(p) || p <= 0) { paso(o.out, 'The number must be a positive number.', true); return; }
      var tipo = sel.value, coef, enun, varn, xmin = 0, xmax = p, extra = '';

      if (tipo === 'cerca') {
        enun = 'A rectangle has a perimeter ' + T('P=' + num(p)) +
          '. If one side measures ' + T('x') + 'The other measures ' + T('\\dfrac{' + num(p) + '}{2}-x') + '.';
        coef = [0, p / 2, -1];
        varn = 'A(x)';
        xmax = p / 2;
        extra = 'The optimal always comes out in the square: when the two sides are equal.';
      } else if (tipo === 'caja') {
        enun = 'From a square cardboard side ' + T(num(p)) +
          ' side corners are trimmed ' + T('x') + ' and it doubles. The base measures ' +
          T(num(p) + '-2x') + ' and the height ' + T('x') + '.';
        coef = [0, p * p, -4 * p, 4];
        varn = 'V(x)';
        xmax = p / 2;
        extra = 'The optimum is always in ' + T('x=\\dfrac{L}{6}') + 'A sixth on the side.';
      } else if (tipo === 'coste') {
        enun = 'The cost of manufacturing ' + T('x') + ' units is ' +
          T('C(x)=x^{2}-' + num(p) + 'x+' + num(p * p / 2)) + '. We are looking for the minimum.';
        coef = [p * p / 2, -p, 1];
        varn = 'C(x)';
        xmax = p * 1.5;
        extra = 'Here we look for a minimum, not a maximum, but the method is identical.';
      } else {
        enun = 'Two numbers add up ' + T(num(p)) + '. If one is ' + T('x') +
          'The other is ' + T(num(p) + '-x') + ' and its product is ' + T('x(' + num(p) + '-x)') + '.';
        coef = [0, p, -1];
        varn = 'P(x)';
        extra = 'The maximum product is always given when the two numbers are equal.';
      }

      var d1 = polyDeriv(coef), d2 = polyDeriv(d1);
      var crit = polyRaices(d1, xmin - 1, xmax + 1).filter(function (r) {
        return r > xmin - 1e-9 && r < xmax + 1e-9;
      });

      paso(o.out, enun);
      paso(o.out, 'Objective Function: ' + T(varn + '=' + polyTex(coef)));
      paso(o.out, 'We derive: ' + T(varn.charAt(0) + "'(x)=" + polyTex(d1)));

      var pts = [];
      if (!crit.length) {
        paso(o.out, 'The derivative is not annulled within the range with physical sense.', true);
      } else {
        var i;
        for (i = 0; i < crit.length; i++) {
          var a = crit[i], y = polyEval(coef, a), v2 = polyEval(d2, a);
          paso(o.out, 'It is cancelled in ' + T('x=' + num(a)) + '. As ' +
            T(varn.charAt(0) + "''=" + num(v2)) + ', it is a ' +
            key(v2 < 0 ? 'maximo' : 'minimo') + ', with optimal value ' +
            T(num(y)) + '.');
          pts.push({ x: a, y: y, etiqueta: 'optimo' });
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
    var o = shell(node, 'Applet · Curvature and inflection points', [
      'The second derivative measures how the tangent rotates. If ' + T("f''>0") +
        ' the curve is ' + key('convexa') + ', shaped like a valley. If ' + T("f''<0") +
        ' is ' + key('concava') + ', in the shape of a hill.',
      'Where ' + T("f''") + ' change of sign there is a ' + key('point of inflection') + '.',
      'Test <code>x^3</code>: inflection on ' + T('x=0') + 'The cleanest case.',
      'Test <code>x^4-6x^2</code>: two points of inflection.',
      'Test <code>x^4</code>: here ' + T("f''(0)=0") + ' but ' + bad('no') +
        ' there is inflection, because it does not change sign. Cancelling the second derivative is not enough.'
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
        paso(o.out, 'The second derivative is not nullified: the curvature does not change at all ' +
          T('\\mathbb{R}') + '.');
      }
      paso(o.out, tablaSignos(cand, function (x) { return polyEval(d2, x); },
        T("f''(x)"), ['forma', ok('convexa'), bad('concava')]));

      var i, pts = [];
      for (i = 0; i < cand.length; i++) {
        var a = cand[i];
        var iz = polyEval(d2, a - 0.01), de = polyEval(d2, a + 0.01);
        if (iz * de < 0) {
          paso(o.out, T('x=' + num(a)) + ' is ' + key('point of inflection') +
            'because the second derivative changes sign. The point is ' +
            T('(' + num(a) + ',\\ ' + num(polyEval(c, a)) + ')') +
            ' and the slope there is worth ' + T(num(polyEval(d1, a))) + '.');
          pts.push({ x: a, y: polyEval(c, a), color: '#8e44ad', etiqueta: 'inflexion' });
        } else {
          paso(o.out, 'En ' + T('x=' + num(a)) + ' the second derivative is nullified ' +
            'but ' + bad('does not change sign') + ', so ' + key('no') +
            ' it is a point of inflection.', true);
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
    var o = shell(node, 'Applet · The tangent above or below', [
      'Here you can see why the words concave and convex mean what they mean ' +
        'they mean. Move the point and see where the tangent line is.',
      'If the curve is ' + key('convexa') + 'The tangent remains ' + ok('below') + '.',
      'If it is ' + key('concava') + 'The tangent remains ' + bad('above') + '.',
      'At a point of inflection the tangent ' + key('atraviesa') + ' the curve.',
      'Test <code>x^3</code> with the point at <code>0</code>: this is the case of the tangent that crosses.'
    ].concat(SINTAXIS));

    var cf = entrada('x^3-3x', true), ca = entrada('1', true);
    fila(o.ctr, 'f(x) =', cf);
    fila(o.ctr, 'period a =', ca);
    var cv = lienzo(720, 380);
    o.caja.insertBefore(cv, o.out);

    vivo([cf, ca], function () {
      o.out.innerHTML = '';
      var c = leePoly(cf, o.out); if (!c) return;
      var a = parseFloat(ca.value);
      if (!isFinite(a)) { paso(o.out, 'The point must be a number.', true); return; }
      var d1 = polyDeriv(c), d2 = polyDeriv(d1);
      var y0 = polyEval(c, a), m = polyEval(d1, a), v2 = polyEval(d2, a);

      paso(o.out, 'Tangency point: ' + T('(' + num(a) + ',\\ ' + num(y0) + ')') +
        ', pendiente ' + T("f'(" + num(a) + ')=' + num(m)) + '.');
      paso(o.out, 'Line tangent: ' + T('y=' + num(y0) + (m >= 0 ? '+' : '') + num(m) +
        '(x-' + num(a) + ')'));
      if (Math.abs(v2) < 1e-9) {
        paso(o.out, T("f''(" + num(a) + ')=0') + '. If you change your sign, ' +
          'you are in an ' + key('point of inflection') + ' and the tangent crosses the curve.');
      } else if (v2 > 0) {
        paso(o.out, T("f''(" + num(a) + ')=' + num(v2)) + ' is positive: the curve is ' +
          key('convexa') + ' here and the tangent remains ' + ok('below') + '.');
      } else {
        paso(o.out, T("f''(" + num(a) + ')=' + num(v2)) + ' is negative: the curve is ' +
          key('concava') + ' here and the tangent remains ' + bad('above') + '.');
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
    var o = shell(node, 'Applet · The full rendering script', [
      'This applet runs through the entire script over the function you write, ' +
        'in the same order that you must follow in the exam.',
      'Accepts polynomials and rational functions:<code>x^3-3x</code> or ' +
        '<code>(x^2+1)/(x-1)</code>.',
      'Go mark the sections and compare them with what you had deduced.',
      'Test <code>(x^2)/(x^2-1)</code>, which has even symmetry, two asymptotes ' +
        'vertical and a horizontal.'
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

      paso(o.out, '<b>It works.</b> ' + T('f(x)=' + racTex(f)));

      /* 1. Dominio. */
      if (esPoli) {
        paso(o.out, '<b>1. Dominion.</b> It\'s a polynomial, so ' +
          T('\\mathrm{Dom}(f)=\\mathbb{R}') + '.');
      } else if (!polos.length) {
        paso(o.out, '<b>1. Dominion.</b> The denominator is never annulled ' +
          T('\\mathrm{Dom}(f)=\\mathbb{R}') + '.');
      } else {
        paso(o.out, '<b>1. Dominion.</b> The denominator is nullified in ' +
          polos.map(function (r) { return T('x=' + num(r)); }).join(', ') +
          ', so those values should be excluded.');
      }

      /* 2. Cortes con los ejes. */
      var ceros = polyRaices(f.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      var y0 = F(0);
      paso(o.out, '<b>2. Cuts.</b> With the axis ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',0)'); }).join(', ')
                      : 'does not cut') +
        '. With the axis ' + T('Y') + ': ' +
        (isFinite(y0) ? T('(0,\\ ' + num(y0) + ')') : 'does not cut, because 0 is not in the domain') + '.');

      /* 3. Simetria. */
      var par = true, impar = true, i, xs = [0.7, 1.3, 2.1, 3.4];
      for (i = 0; i < xs.length; i++) {
        var v1 = F(xs[i]), v2 = F(-xs[i]);
        if (!isFinite(v1) || !isFinite(v2)) continue;
        if (Math.abs(v1 - v2) > 1e-7) par = false;
        if (Math.abs(v1 + v2) > 1e-7) impar = false;
      }
      paso(o.out, '<b>3. Simetria.</b> ' +
        (par ? 'Es ' + key('par') + ', symmetrical about the axis ' + T('Y') + '.'
             : (impar ? 'Es ' + key('impar') + ', symmetrical with respect to the origin.'
                      : 'It has no even or odd symmetry.')));

      /* 4. Asintotas. */
      var asin = [], vl = [], hl = [], rc = [];
      if (!esPoli) {
        for (i = 0; i < polos.length; i++) {
          if (Math.abs(polyEval(f.n, polos[i])) > 1e-9) {
            asin.push('vertical in ' + T('x=' + num(polos[i])));
            vl.push({ x: polos[i] });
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
          asin.push('oblicua ' + T('y=' + num(m) + 'x' + (b >= 0 ? '+' : '') + num(b)));
          rc.push({ m: m, b: b });
        } else {
          asin.push('without horizontal or oblique assymptote, because the numerator ' +
            'exceeds the denominator by more than one degree');
        }
      }
      paso(o.out, '<b>4. Asintotas.</b> ' + (asin.length ? asin.join('; ') + '.'
        : 'A polynomial has no asymptotes.'));

      /* 5. Monotonia. */
      var df = racDeriv(f);
      var crit = polyRaices(df.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      paso(o.out, '<b>5. Monotonia.</b> ' + T("f'(x)=" + racTex(df)) +
        '. It is cancelled in ' + (crit.length ? crit.map(function (r) { return T('x=' + num(r)); }).join(', ')
                                        : 'no point') + '.');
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
        var tp = (iz > 0 && de < 0) ? 'maximo' : ((iz < 0 && de > 0) ? 'minimo' : 'neither maximum nor minimum');
        paso(o.out, '&nbsp;&nbsp;En ' + T('x=' + num(a2)) + ' there are ' + key(tp) +
          'with ' + T('f(' + num(a2) + ')=' + num(F(a2))));
        pts.push({ x: a2, y: F(a2), etiqueta: tp });
      }

      /* 6. Curvatura, solo si es polinomio, para no cargar la salida. */
      if (esPoli) {
        var d2 = polyDeriv(polyDeriv(f.n));
        var infl = polyRaices(d2, -30, 30).filter(function (r) {
          return polyEval(d2, r - 0.01) * polyEval(d2, r + 0.01) < 0;
        });
        paso(o.out, '<b>6. Curvatura.</b> ' + T("f''(x)=" + polyTex(d2)) +
          '. Points of inflection: ' +
          (infl.length ? infl.map(function (r) { return T('x=' + num(r)); }).join(', ') : 'none') + '.');
        for (i = 0; i < infl.length; i++) {
          pts.push({ x: infl[i], y: F(infl[i]), color: '#8e44ad', etiqueta: 'inflexion' });
        }
      }

      paso(o.out, '<b>7. Graphic.</b> With all the above you can already draw. ' +
        'Compare your sketch to the one below.');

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
    var o = shell(node, 'Applet · Draw from the features', [
      'Here the exercise is reversed: not parts of the formula, but ' +
        'list of conditions, and you have to imagine the graph.',
      'Choose a challenge, think of your sketch on paper, and only then press ' +
        chip('mostrar') + ' to compare.',
      'It is the exercise that most appears in the exams with the statement ' +
        '"draw a function that fulfills...".'
    ]);

    var retos = [
      { n: 'Always growing, without extremes', f: 'x^3+2x',
        c: ['The domain is everything ' + T('\\mathbb{R}'),
            T("f'(x)>0") + ' for everything ' + T('x'),
            'Cut to axes at origin'] },
      { n: 'A maximum and a minimum', f: 'x^3-3x',
        c: ['Relative Maximus ' + T('x=-1'),
            'Relative minimum in ' + T('x=1'),
            'Point of inflection in ' + T('x=0'),
            'Symmetrical to origin'] },
      { n: 'Two vertical and one horizontal asymptotes', f: '(x^2)/(x^2-4)',
        c: ['Vertical asymptotes in ' + T('x=-2') + ' and ' + T('x=2'),
            'Horizontal asymptote ' + T('y=1'),
            'Minimum at the origin',
            'Symmetrical to the axis ' + T('Y')] },
      { n: 'With oblique asymptote', f: '(x^2+1)/x',
        c: ['Domain ' + T('\\mathbb{R}-\\{0\\}'),
            'Vertical asymptote ' + T('x=0'),
            'Oblique Asymptote ' + T('y=x'),
            'Minimum in ' + T('x=1') + ' and maximum in ' + T('x=-1'),
            'Does not cut to axes'] }
    ];

    var sel = selector(retos.map(function (r, i) { return [String(i), r.n]; }));
    var btn = boton('show graph');
    fila(o.ctr, 'reto', sel);
    fila(o.ctr, '', btn);
    var cv = lienzo(720, 380);
    cv.style.display = 'none';
    o.caja.insertBefore(cv, o.out);

    var pinta = function (mostrar) {
      o.out.innerHTML = '';
      var R = retos[parseInt(sel.value, 10)];
      paso(o.out, '<b>Conditions you must meet.</b>');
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
        vlineas: polos.map(function (p) { return { x: p }; })
      });
      paso(o.out, 'A function that fulfills them is ' + T('f(x)=' + racTex(f)) +
        '. It is not the only one: any graph with those characteristics is worth.');
    };

    sel.addEventListener('change', function () { pinta(false); });
    btn.addEventListener('click', function () { pinta(true); });
    pinta(false);
  });

  /* ================================================================ */
  /* APPLETS DEL APARTADO 4: FUNCIONES POLINOMICAS                    */
  /* ================================================================ */

  reg('repoli', function (node) {
    var o = shell(node, 'Applet · Representation of polynomial functions', [
      'A polynomial has no asymptotes or points excluded from the domain, ' +
        'so the script boils down to four things: cuts, infinite branches, ' +
        'extremes and curvature.',
      'The applet solves all four and explains them in order.',
      'Test <code>x^3-3x^2+2</code>, <code>x^4-2x^2</code>, <code>-x^3+3x</code>.',
      'Look at how he ' + key('grado') + ' and the ' + key('main coefficient sign') +
        ' they decide for themselves where the branches go.'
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
        ' and main coefficient ' + key(num(ap)) + '.');

      var ceros = polyRaices(c, -30, 30);
      paso(o.out, '<b>Cuts with axes.</b> With ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',0)'); }).join(', ')
                      : 'does not cut') + '. With ' + T('Y') + ': ' + T('(0,\\ ' + num(c[0]) + ')') + '.');

      var izq, der;
      if (g % 2 === 0) { izq = der = (ap > 0 ? '+\\infty' : '-\\infty'); }
      else { izq = (ap > 0 ? '-\\infty' : '+\\infty'); der = (ap > 0 ? '+\\infty' : '-\\infty'); }
      paso(o.out, '<b>Infinite branches.</b> As the degree is ' +
        (g % 2 === 0 ? 'par' : 'odd') + ' and the main coefficient is ' +
        (ap > 0 ? 'positive' : 'negative') + ': ' +
        T('\\lim_{x\\to-\\infty}f(x)=' + izq) + ' and ' +
        T('\\lim_{x\\to+\\infty}f(x)=' + der) + '.');

      var crit = polyRaices(d1, -30, 30);
      paso(o.out, '<b>Extremes.</b> ' + T("f'(x)=" + polyTex(d1)) + '.');
      var pts = [], i;
      for (i = 0; i < crit.length; i++) {
        var a = crit[i], v2 = polyEval(d2, a);
        var tp = Math.abs(v2) < 1e-9
          ? (polyEval(d1, a - 0.01) * polyEval(d1, a + 0.01) < 0 ? 'extremo' : 'horizontal tangent without end')
          : (v2 > 0 ? 'minimo' : 'maximo');
        paso(o.out, '&nbsp;&nbsp;' + T('x=' + num(a)) + ': ' + key(tp) + ', ' +
          T('f(' + num(a) + ')=' + num(polyEval(c, a))));
        pts.push({ x: a, y: polyEval(c, a), etiqueta: tp });
      }
      if (!crit.length) paso(o.out, '&nbsp;&nbsp;There are no extremes: the function is monotonous.');

      var infl = polyRaices(d2, -30, 30).filter(function (r) {
        return polyEval(d2, r - 0.01) * polyEval(d2, r + 0.01) < 0;
      });
      paso(o.out, '<b>Curvature.</b> ' + T("f''(x)=" + polyTex(d2)) + '.');
      paso(o.out, tablaSignos(infl, function (x) { return polyEval(d2, x); },
        T("f''(x)"), ['forma', ok('convexa'), bad('concava')]));
      for (i = 0; i < infl.length; i++) {
        pts.push({ x: infl[i], y: polyEval(c, infl[i]), color: '#8e44ad', etiqueta: 'inflexion' });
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
    var o = shell(node, 'Applet · Family of cubes', [
      'Move the coefficients of ' + T('f(x)=ax^{3}+bx^{2}+cx+d') +
        ' see how the shape changes.',
      'Go up and down ' + T('a') + ': the sign decides where the branches are going.',
      'With ' + T('b=c=0') + ' the cube is symmetrical about the origin.',
      'Look for values where the cube goes from having two extremes to not having ' +
        'none. It happens when ' + T('b^{2}-3ac') + ' change the sign.'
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
      var a = parseFloat(ca.value), b = parseFloat(cb.value),
          c2 = parseFloat(cc.value), d = parseFloat(cd.value);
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
        paso(o.out, 'With ' + T('a=0') + ' it is no longer a cube.', true);
      } else if (disc > 1e-9) {
        paso(o.out, T('b^{2}-3ac=' + num(disc)) + ' is positive: there are ' +
          key('two extremes') + 'A maximum and a minimum.');
      } else if (Math.abs(disc) < 1e-9) {
        paso(o.out, T('b^{2}-3ac=0') + 'the two ends come together in one, ' +
          'with ' + key('horizontal tangent') + ' no change in growth.');
      } else {
        paso(o.out, T('b^{2}-3ac=' + num(disc)) + ' is negative: ' +
          key('there are no extremes') + ' the function is monotonous.');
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
      'Write a rational function and the applet locates all three classes ' +
        'asymptote, explaining where each comes from.',
      'The ' + key('verticales') + ' from the zeros of the denominator ' +
        'it also does not cancel the numerator.',
      'La ' + key('horizontal') + ' or the ' + key('oblicua') +
        ' are decided by comparing the numerator and denominator degrees.',
      'Test <code>(x^2-1)/(x-2)</code>: grade 2 over grade 1, comes out oblique.',
      'Test <code>(2x+1)/(x-3)</code>: equal degrees, horizontal in quotient ' +
        'of the main coefficients.',
      'Test <code>(x-1)/(x^2-1)</code>: care, in ' + T('x=1') +
        ' they cancel both and ' + bad('no') + ' there\'s no asymptote, just a hole.'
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
      var vl = [], hl = [], rc = [], i;

      paso(o.out, T('f(x)=' + racTex(f)) + ', with degree numerator ' + key(String(gn)) +
        ' and degree denominator ' + key(String(gd)) + '.');

      if (!polos.length) {
        paso(o.out, '<b>Vertical.</b> The denominator is never annulled, then there is no.');
      } else {
        for (i = 0; i < polos.length; i++) {
          var p = polos[i];
          if (Math.abs(polyEval(f.n, p)) > 1e-9) {
            var izq = F(p - 0.001), der = F(p + 0.001);
            paso(o.out, '<b>Vertical</b> in ' + T('x=' + num(p)) +
              '. On the left the function is ' +
              T(izq > 0 ? '+\\infty' : '-\\infty') + ' and to the right ' +
              T(der > 0 ? '+\\infty' : '-\\infty') + '.');
            vl.push({ x: p });
          } else {
            paso(o.out, 'En ' + T('x=' + num(p)) + ' the numerator and ' +
              'denominator at the same time: there is no asymptote, only a ' + key('hueco') +
              ' in the graph.', true);
          }
        }
      }

      if (gn < gd) {
        paso(o.out, '<b>Horizontal.</b> The degree above is lower, so the ' +
          'function tends to zero: ' + T('y=0') + '.');
        hl.push({ y: 0 });
      } else if (gn === gd) {
        var L = f.n[gn] / f.d[gd];
        paso(o.out, '<b>Horizontal.</b> The grades are the same, so the asymptote ' +
          'is the ratio of the main coefficients: ' + T('y=' + num(L)) + '.');
        hl.push({ y: L });
      } else if (gn === gd + 1) {
        var dv = polyDiv(f.n, f.d);
        var m = dv.q[1] || 0, b2 = dv.q[0] || 0;
        paso(o.out, '<b>Oblique.</b> The numerator exceeds the denominator by one degree. ' +
          'Dividing is obtained ' + T('y=' + num(m) + 'x' + (b2 >= 0 ? '+' : '') + num(b2)) +
          'and the rest ' + T(polyTex(dv.r)) + ' it becomes despicable when you walk away.');
        rc.push({ m: m, b: b2 });
      } else {
        paso(o.out, '<b>Neither horizontal nor oblique.</b> The numerator exceeds the ' +
          'denominator in ' + key(String(gn - gd)) + ' degrees, and the branches grow ' +
          'faster than any straight line.');
      }

      var rg = rangoY(F, -6, 6);
      dibuja(cv, {
        xmin: -6, xmax: 6, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        vlineas: vl, hlineas: hl, rectas: rc
      });
    });
  });

  reg('reprac', function (node) {
    var o = shell(node, 'Applet · Rational Function Representation', [
      'The complete script applied to a polynomial ratio, which is the type ' +
        'of function that appears most in the examinations of this subject.',
      'It follows the order: domain, cuts, symmetry, asymptotes, monotony and graph.',
      'Test <code>(x^2+1)/x</code>, the most classic: vertical asymptote at zero, ' +
        'oblicua ' + T('y=x') + 'A maximum and a minimum.',
      'Test <code>1/(x^2-4)</code>, <code>(x)/(x^2+1)</code> and ' +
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
        paso(o.out, 'This is a polynomial, not a rational function. Use a bar, ' +
          'for example <code>(x^2+1)/x</code>.', true);
      }
      var F = function (x) { return racEval(f, x); };
      var polos = polyRaices(f.d, -30, 30);
      var gn = polyGrado(f.n), gd = polyGrado(f.d);

      paso(o.out, '<b>Dominion.</b> ' + (polos.length
        ? T('\\mathbb{R}-\\{' + polos.map(num).join(',\\ ') + '\\}')
        : T('\\mathbb{R}')));

      var ceros = polyRaices(f.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      var v0 = F(0);
      paso(o.out, '<b>Cuts.</b> Axis ' + T('X') + ': ' +
        (ceros.length ? ceros.map(function (r) { return T('(' + num(r) + ',0)'); }).join(', ') : 'none') +
        '. Eje ' + T('Y') + ': ' + (isFinite(v0) ? T('(0,\\ ' + num(v0) + ')') : 'none') + '.');

      var par = true, impar = true, i, xs = [0.6, 1.7, 2.9];
      for (i = 0; i < xs.length; i++) {
        var A = F(xs[i]), B = F(-xs[i]);
        if (!isFinite(A) || !isFinite(B)) continue;
        if (Math.abs(A - B) > 1e-7) par = false;
        if (Math.abs(A + B) > 1e-7) impar = false;
      }
      paso(o.out, '<b>Simmetry.</b> ' + (par ? key('par') : (impar ? key('impar') : 'none')));

      var vl = [], hl = [], rc = [], txt = [];
      for (i = 0; i < polos.length; i++) {
        if (Math.abs(polyEval(f.n, polos[i])) > 1e-9) {
          txt.push('vertical ' + T('x=' + num(polos[i])));
          vl.push({ x: polos[i] });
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
        txt.push('oblicua ' + T('y=' + num(m) + 'x' + (b2 >= 0 ? '+' : '') + num(b2)));
        rc.push({ m: m, b: b2 });
      }
      paso(o.out, '<b>Asymptotes.</b> ' + (txt.length ? txt.join('; ') : 'none'));

      var df = racDeriv(f);
      var crit = polyRaices(df.n, -30, 30).filter(function (r) {
        return Math.abs(polyEval(f.d, r)) > 1e-9;
      });
      paso(o.out, '<b>Monotonia.</b> ' + T("f'(x)=" + racTex(df)) +
        '. As the denominator is squared, ' + key('it is never negative') +
        ', so the sign of the derivative is decided by only the numerator.');
      paso(o.out, tablaSignos(crit.concat(polos), function (x) {
        var dd = polyEval(df.d, x);
        return Math.abs(dd) < 1e-14 ? 0 : polyEval(df.n, x) / dd;
      }, T("f'(x)"), ['f(x)', ok('increases'), bad('decreases')]));

      var pts = [];
      for (i = 0; i < crit.length; i++) {
        var a = crit[i];
        var iz = polyEval(df.n, a - 0.01) / polyEval(df.d, a - 0.01);
        var de = polyEval(df.n, a + 0.01) / polyEval(df.d, a + 0.01);
        var tp = (iz > 0 && de < 0) ? 'maximo' : ((iz < 0 && de > 0) ? 'minimo' : 'without extreme');
        paso(o.out, '&nbsp;&nbsp;' + T('x=' + num(a)) + ': ' + key(tp) + ', ' +
          T('f(' + num(a) + ')=' + num(F(a))));
        pts.push({ x: a, y: F(a), etiqueta: tp });
      }

      var rg = rangoY(F, -6, 6);
      dibuja(cv, {
        xmin: -6, xmax: 6, ymin: rg.ymin, ymax: rg.ymax,
        curvas: [{ f: F, color: '#1f6feb' }],
        vlineas: vl, hlineas: hl, rectas: rc, puntos: pts
      });
    });
  });

  reg('huecos', function (node) {
    var o = shell(node, 'Applet · Asymptote or hollow', [
      'A zero of the denominator does not always produce an asymptote. If the ' +
        'numerator cancels at the same point, what there is is a ' + key('hueco') + '.',
      'Change the numerator and see the difference between ' +
        '<code>(x-1)/(x^2-1)</code> y <code>(x+1)/(x^2-1)</code>.',
      'In the first, ' + T('x=1') + ' the Gap and ' + T('x=-1') + ' it\'s asymptote.',
      'It is the most frequent error of the subject: to asymptote all zero of the denominator.'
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
        paso(o.out, 'The denominator is not nullified: neither vertical nor hollow asymptotes.');
      }
      var vl = [], pts = [];
      for (i = 0; i < polos.length; i++) {
        var p = polos[i], vn = polyEval(f.n, p);
        if (Math.abs(vn) > 1e-9) {
          paso(o.out, T('x=' + num(p)) + ': the numerator is worth ' + T(num(vn)) +
            ', other than zero, then there are ' + key('vertical asymptote') + '.');
          vl.push({ x: p });
        } else {
          var lim = racEval(f, p + 1e-6);
          paso(o.out, T('x=' + num(p)) + 'They both fall apart, and then there are ' +
            key('hueco') + '. The function is close to value ' + T(num(lim)) +
            ' but it\'s not defined there.');
          pts.push({ x: p, y: lim, color: '#8e44ad', etiqueta: 'hueco' });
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
          'Check the key in the .qmd or registry in apl-applets.js.</div></div>';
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
    console.info('[applications] applets on page: ' + total + ', montados: ' + montados + '.');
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
