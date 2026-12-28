/* =====================================================================
   eq-applets-a.js · Módulo A del Tema 3 Ecuaciones e inecuaciones
   1.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales

   Applets de los apartados 3.1, 3.2 y 3.3:
     resolverLineal    resolución paso a paso de una ecuación lineal
     equivalentes      laboratorio de ecuaciones equivalentes
     clasificaLineal   única / identidad / incompatible, con la recta
     compruebaSol      comprobación de candidatos a solución
     despejaFormula    despeje de una letra en una fórmula
     problemaLineal    del enunciado al lenguaje algebraico
     incompletas       ecuaciones de segundo grado incompletas
     completarCuadrado deducción de la fórmula general
     discriminante     discriminante y número de soluciones, con parábola
     parabolaABC       deslizadores a, b, c sobre la parábola
     vieta             suma y producto de raíces, reconstrucción
     bicuadrada        cambio de variable en las bicuadradas
     bipotencial       ecuaciones ax^(2n) + bx^n + c = 0
     cambioAuxiliar    otros cambios de variable

   Depende de eq-applets.js (window.EQ). Se carga después.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EQ;
  if (!S) { console.error('[eq-applets-a.js without kernel]'); return; }

  var R = S.registry, K = S.K, KD = S.KD, F = S.Frac, T = S.pTex, esc = S.esc;
  var kf = S.kf, nc = S.nc, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales
     ================================================================== */

  /* El armazón registra los errores en una pila que no existe en este
     tema, así que cada applet atrapa sus propios avisos y los muestra
     como texto amable, sin romper la página. */
  function guarda(f) {
    return function (v, ctl, out, api) {
      try { return f(v, ctl, out, api); }
      catch (e) { return '<div class="mx-bad">' + esc(e && e.message ? e.message : String(e)) + '</div>'; }
    };
  }

  /* Lee una casilla que debe contener un número: 3, -2, 0,5 o 3/4. */
  function fr(txt, nombre) {
    var p = S.parsePol(String(txt), 'x', nombre);
    if (S.pGrado(p) > 0) throw Error(nombre + ' it has to be a number, not an expression with x. It is worth an integer (3), a decimal (0.5), or a fraction (3/4).');
    return p[0];
  }
  function ft(f) { return f.tex(true); }
  function fv(f) { return f.val(); }
  function esCero(f) { return f.n === 0n; }
  function FR(n, d) { return new F(BigInt(n), BigInt(d === undefined ? 1 : d)); }

  /* Rellena controles desde un botón de escenario. */
  function pon(ctl, obj) {
    Object.keys(obj).forEach(function (k) {
      var e = ctl[k];
      if (!e) return;
      if (e.type === 'checkbox') e.checked = !!obj[k];
      else e.value = String(obj[k]);
      if (e.type === 'range') { try { e.dispatchEvent(new window.Event('input')); } catch (x) { } }
    });
  }
  function escenarios(lista, etiqueta) {
    return {
      type: 'presets',
      label: etiqueta || 'Stages',
      list: lista.map(function (c) {
        return { label: c.txt, title: c.tit || '', apply: function (ctl) { pon(ctl, c.set); } };
      })
    };
  }

  /* Cadena de transformaciones equivalentes. */
  function cad(filas) {
    return '<div class="eq-cadena">' + filas.map(function (f) {
      return '<div class="eq-fila ' + (f.c || '') + '">' +
        '<div class="eq-rot">' + esc(f.rot) + '</div>' +
        '<div class="eq-mat">' + K(f.tex) + '</div></div>';
    }).join('') + '</div>';
  }
  function fila(rot, tex, c) { return { rot: rot, tex: tex, c: c || '' }; }

  function tarjeta(titulo, html, clase) {
    return '<div class="ap-card ' + (clase || '') + '"><div class="ap-card-tit">' + esc(titulo) + '</div>' + html + '</div>';
  }
  function rejilla(cartas) { return '<div class="ap-grid2">' + cartas.join('') + '</div>'; }
  function enun(html) { return '<div class="ap-enun">' + html + '</div>'; }
  function nota(html) { return '<p class="ap-note">' + html + '</p>'; }

  /* Tres cajas con el caso del discriminante activo. */
  function cajasDisc(estado) {
    var defs = [
      ['dos', '\\Delta > 0', 'Two different real solutions. The parabola cuts the OX axis in two points.'],
      ['doble', '\\Delta = 0', 'A double solution. The parabola is tangent to the OX axis: it touches it without crossing it.'],
      ['ninguna', '\\Delta < 0', 'No real solution. The parabola lies whole above or below the OX axis.']
    ];
    return '<div class="eq-disc">' + defs.map(function (d) {
      return '<div class="eq-disc-caja' + (d[0] === estado ? ' eq-on' : '') + '"><b>' + K(d[1]) + '</b>' + d[2] + '</div>';
    }).join('') + '</div>';
  }

  /* Ventana razonable para una gráfica a partir de puntos de interés. */
  function ventana(xs, f, opts) {
    opts = opts || {};
    var fin = xs.filter(function (x) { return isFinite(x); });
    var m = 3;
    if (fin.length) {
      fin.forEach(function (x) { m = Math.max(m, Math.abs(x) + 2); });
    }
    m = Math.min(20, Math.ceil(m));
    var ys = [], i, x, y;
    for (i = -60; i <= 60; i++) {
      x = m * i / 60;
      y = f(x);
      if (isFinite(y)) ys.push(y);
    }
    (opts.ys || []).forEach(function (v) { if (isFinite(v)) ys.push(v); });
    if (!ys.length) ys = [0];
    var yM = Math.max.apply(null, ys), ym = Math.min.apply(null, ys);
    if (yM > 60) yM = 60;
    if (ym < -60) ym = -60;
    yM = Math.max(2, Math.ceil(yM + 1));
    ym = Math.min(-2, Math.floor(ym - 1));
    return { xmin: -m, xmax: m, ymin: ym, ymax: yM };
  }

  /* Raíz n-ésima exacta de una fracción, si existe. */
  function raizExacta(f, n) {
    var p = Number(f.n), q = Number(f.d), s = p < 0 ? -1 : 1;
    p = Math.abs(p);
    var rp = Math.round(Math.pow(p, 1 / n)), rq = Math.round(Math.pow(q, 1 / n));
    if (Math.pow(rp, n) === p && Math.pow(rq, n) === q) return new F(BigInt(s * rp), BigInt(rq));
    return null;
  }
  /* Raíz cuadrada exacta en forma de radical simplificado: √(p/q). */
  function raizCuadTex(f) {
    var p = Number(f.n), q = Number(f.d);
    var sr = S.simplRaiz(p * q);
    var fuera = sr.fuera, dentro = sr.dentro;
    var g = S.mcd(fuera, q) || 1;
    fuera /= g; q /= g;
    var arriba = (dentro === 1) ? String(fuera) : (fuera === 1 ? '' : String(fuera)) + '\\sqrt{' + dentro + '}';
    return q === 1 ? arriba : '\\dfrac{' + arriba + '}{' + q + '}';
  }
  /* Texto exacto (o aproximado) de la raíz n-ésima de un valor de t. */
  function raizNTex(t, n) {
    /* t es un Irr del núcleo */
    if (t.esRacional()) {
      var f = t.frac();
      var ex = raizExacta(f, n);
      if (ex) return { tex: ft(ex), exacto: true, val: ex.val() };
      if (n === 2) return { tex: raizCuadTex(f), exacto: true, val: Math.sqrt(f.val()) };
      var cuerpo = f.d === 1n ? String(f.n) : '\\dfrac{' + f.n + '}{' + f.d + '}';
      return { tex: '\\sqrt[' + n + ']{' + cuerpo + '}', exacto: true, val: Math.pow(f.val(), 1 / n) };
    }
    var v = Math.pow(Math.abs(t.val()), 1 / n) * (t.val() < 0 ? -1 : 1);
    return { tex: kf(v, 4), exacto: false, val: v };
  }
  /* Logaritmo exacto: ¿t = base^k con k entero? */
  function logExacto(t, b) {
    if (!(t > 0) || !(b > 0) || b === 1) return null;
    var r = Math.round(Math.log(t) / Math.log(b));
    if (Math.abs(Math.pow(b, r) - t) < 1e-9 * Math.max(1, t)) return r;
    return null;
  }

  /* Resolución de A(x) = B(x) cuando queda de primer grado. */
  function resuelveLin(A, B) {
    var D = S.pResta(A, B);
    if (S.pEsCero(D)) return { tipo: 'identidad', tex: 'x \\in \\mathbb{R}', poli: D };
    var g = S.pGrado(D);
    if (g === 0) return { tipo: 'incompatible', tex: '\\varnothing', poli: D };
    if (g === 1) {
      var L = S.solLineal(D[1], D[0]);
      return { tipo: 'unica', x: L.x, tex: L.tex, poli: D };
    }
    return { tipo: 'grado', g: g, poli: D };
  }
  function textoTipo(Rl) {
    if (Rl.tipo === 'identidad') return S.badge('identity: infinite solutions', 'si');
    if (Rl.tipo === 'incompatible') return S.badge('inconsistent: no solution', 'no');
    if (Rl.tipo === 'unica') return S.badge('a single solution', 'si');
    return S.badge('it is not a first degree ' + Rl.g + ')', 'info');
  }

  /* Comprobación de una solución en las dos cajas grandes. */
  function comprobacionHTML(A, B, x) {
    var c = S.comprueba(A, B, x);
    return '<div class="eq-check">' +
      '<div class="eq-check-caja ' + (c.ok ? 'eq-ok' : 'eq-ko') + '">The first member in ' +
      K('x = ' + kf(x, 4)) + ': ' + K(kf(c.izq, 4)) + '</div>' +
      '<div class="eq-check-caja ' + (c.ok ? 'eq-ok' : 'eq-ko') + '">Second member in ' +
      K('x = ' + kf(x, 4)) + ': ' + K(kf(c.der, 4)) + '</div>' +
      '</div>' +
      (c.ok ? nota('The two members agree: the solution is correct.')
        : nota('The two members do not agree (they differ in ' + nc(c.dif, 4) + '): that value is not a solution.'));
  }

  /* ==================================================================
     1 · resolverLineal
     ================================================================== */
  R.resolverLineal = function (node) {
    S.shell(node, 'Solve your first-degree equation step by step',
      'Write each member separately, without the equal sign and without spaces: ' +
      '<code>2(x-3)+5</code>, <code>x/2+x/3</code>, <code>0,5x-1</code>, <code>3(x-1)-2(x+4)</code>. ' +
      'Use <code>^</code> for exponents and bar <code>/</code> to divide by a number. ' +
      'The applet passes everything to the first member, removes denominators by multiplying by the m.c.m. and solves for the unknown.',
      [
        { id: 'izq', label: 'First member', type: 'text', value: '2(x-3)+5', ancho: '15rem' },
        { id: 'der', label: 'Second member', type: 'text', value: 'x+1', ancho: '15rem' },
        escenarios([
          { txt: '2(x−3)+5 = x+1', set: { izq: '2(x-3)+5', der: 'x+1' } },
          { txt: 'x/2 + x/3 = 5', set: { izq: 'x/2+x/3', der: '5' } },
          { txt: '(x−1)/2 − (x+3)/5 = 1', set: { izq: '(x-1)/2-(x+3)/5', der: '1' } },
          { txt: 'identidad: 3(x−1)−2(x+4) = x−11', set: { izq: '3(x-1)-2(x+4)', der: 'x-11' } },
          { txt: 'incompatible: 2(x+1) = 2x+5', set: { izq: '2(x+1)', der: '2x+5' } },
          { txt: 'decimal coefficients', set: { izq: '0,5x-1,5', der: '0,2x+0,9' } },
          { txt: 'sorpresa: x(x−2) = x²−8', set: { izq: 'x(x-2)', der: 'x^2-8' } }
        ])
      ],
      guarda(function (v) {
        var A = S.parsePol(v.izq, 'x', 'the First Member');
        var B = S.parsePol(v.der, 'x', 'the Second Member');
        var P = S.resuelveLinealPaso(v.izq, v.der);
        var Rl = resuelveLin(A, B);
        var h = S.expr('Equation of departure', T(A) + ' = ' + T(B));
        var filas = [];
        P.pasos.forEach(function (p, i) {
          filas.push(fila(p.t, p.tex, i === 0 ? 'eq-clave' : ''));
        });
        if (Rl.tipo === 'identidad') {
          filas.push(fila('Everything is cancelled', '0 = 0', 'eq-bien'));
          h += cad(filas);
          h += S.expr('This is true for any value of x', 'x \\in \\mathbb{R}');
          h += textoTipo(Rl);
          h += nota('The two members were the same expression written differently. It is not an equation with an unknown to be solved, but an <b>identity</b>.');
          return h;
        }
        if (Rl.tipo === 'incompatible') {
          filas.push(fila('The x is gone', T(Rl.poli) + ' = 0', 'eq-mal'));
          h += cad(filas);
          h += S.expr('Solution Set', '\\varnothing');
          h += textoTipo(Rl);
          h += nota('When grouping, the terms in x are canceled and a false numerical equality remains. No number satisfies it: the equation is <b>incompatible</b>.');
          return h;
        }
        if (Rl.tipo === 'grado') {
          h += cad(filas.concat([fila('Degree remaining', T(Rl.poli) + ' = 0', 'eq-clave')]));
          h += textoTipo(Rl);
          if (Rl.g === 2) {
            var Q = S.solCuadratica(Rl.poli[2], Rl.poli[1], Rl.poli[0]);
            h += nota('It is a second degree equation. Its solution is studied in the following section: ' +
              K(S.raicesTex(Q)) + '.');
          } else {
            h += nota('This applet only solves for equations that end up being first-degree. Try writing two members whose grade is canceled.');
          }
          return h;
        }
        h += cad(filas);
        h += S.expr('Solution', 'x = ' + ft(Rl.x) +
          (Rl.x.esEntero() ? '' : ' \\approx ' + kf(fv(Rl.x), 4)));
        h += textoTipo(Rl);
        h += '<h5 class="ap-card-tit">Check</h5>' + comprobacionHTML(A, B, fv(Rl.x));
        return h;
      }));
  };

  /* ==================================================================
     2 · equivalentes
     ================================================================== */
  var OPS = [
    { value: 'mas', label: 'add the number k to the two members' },
    { value: 'menos', label: 'subtracting the number k from the two members' },
    { value: 'kx', label: 'add k·x to the two members' },
    { value: 'por', label: 'multiply the two numbers by k' },
    { value: 'entre', label: 'divide the two members by k' }
  ];
  R.equivalentes = function (node) {
    S.shell(node, 'Laboratory of Equivalent Equations',
      'Write an equation in two boxes (<code>2x-3</code> and <code>x+1</code>), choose an operation and a value of ' +
      '<code>k</code> (supports <code>-4</code>, <code>0,5</code> or <code>3/2</code>). The applet applies the operation to the ' +
      '<b>two members</b> and compare the solutions of the original equation and the transform. ' +
      'Also try <code>k = 0</code> when multiplying: it is the case that breaks the equivalence.',
      [
        { id: 'izq', label: 'First member', type: 'text', value: '2x-3', ancho: '12rem' },
        { id: 'der', label: 'Second member', type: 'text', value: 'x+1', ancho: '12rem' },
        { id: 'op', label: 'Operation', type: 'select', options: OPS, value: 'mas' },
        { id: 'k', label: 'Value of k', type: 'text', value: '3', ancho: '7rem' },
        escenarios([
          { txt: 'sumar 3', set: { izq: '2x-3', der: 'x+1', op: 'mas', k: '3' } },
          { txt: 'restar x', set: { izq: '2x-3', der: 'x+1', op: 'kx', k: '-1' } },
          { txt: 'multiply by 5', set: { izq: 'x/5-1', der: '2', op: 'por', k: '5' } },
          { txt: 'divide by 4', set: { izq: '4x', der: '20', op: 'entre', k: '4' } },
          { txt: 'multiply by 0 (Danger)', set: { izq: '2x-3', der: 'x+1', op: 'por', k: '0' } },
          { txt: 'multiply by −1', set: { izq: '-x+2', der: '5', op: 'por', k: '-1' } }
        ])
      ],
      guarda(function (v) {
        var A = S.parsePol(v.izq, 'x', 'the First Member');
        var B = S.parsePol(v.der, 'x', 'the Second Member');
        var k = fr(v.k, 'The value of k');
        var A2, B2, rot;
        if (v.op === 'mas') { A2 = S.pSuma(A, [k]); B2 = S.pSuma(B, [k]); rot = 'Sumo ' + k.txt() + ' to the two members'; }
        else if (v.op === 'menos') { A2 = S.pResta(A, [k]); B2 = S.pResta(B, [k]); rot = 'Rest ' + k.txt() + ' to the two members'; }
        else if (v.op === 'kx') {
          var m = S.pMono(k, 1);
          A2 = S.pSuma(A, m); B2 = S.pSuma(B, m); rot = 'Sumo ' + k.txt() + 'x to the two members';
        } else if (v.op === 'por') { A2 = S.pEscala(A, k); B2 = S.pEscala(B, k); rot = 'Multiply the two members by ' + k.txt(); }
        else {
          if (esCero(k)) throw Error('You cannot divide by 0: that operation is not allowed at any step of an equation.');
          A2 = S.pEscala(A, FR(1).entre(k)); B2 = S.pEscala(B, FR(1).entre(k));
          rot = 'I divide the two members between ' + k.txt();
        }
        var R1 = resuelveLin(A, B), R2 = resuelveLin(A2, B2);
        var mismo = R1.tipo === R2.tipo &&
          (R1.tipo !== 'unica' || R1.x.cmp(R2.x) === 0) &&
          (R1.tipo !== 'grado' || R1.g === R2.g);
        var h = cad([
          fila('Equation of departure', T(A) + ' = ' + T(B), 'eq-clave'),
          fila(rot, T(A2) + ' = ' + T(B2), mismo ? 'eq-bien' : 'eq-mal')
        ]);
        h += rejilla([
          tarjeta('Solution of the original', KD(R1.tipo === 'unica' ? 'x = ' + ft(R1.x) : R1.tipo === 'grado' ? '\\text{grade } ' + R1.g : R1.tex), 'ap-card-ok'),
          tarjeta('Solution of the transform', KD(R2.tipo === 'unica' ? 'x = ' + ft(R2.x) : R2.tipo === 'grado' ? '\\text{grade } ' + R2.g : R2.tex), mismo ? 'ap-card-ok' : 'ap-card-ko')
        ]);
        h += mismo ? S.badge('the two equations are equivalent', 'si')
          : S.badge('care: the transform is NOT equivalent', 'no');
        if (v.op === 'por' && esCero(k)) {
          h += nota('Multiplying by zero converts any equation into <b>0 = 0</b>, which is always true. All information is lost: that is why the product rule requires <b>k non-zero</b>.');
        } else if (mismo) {
          h += nota('Adding the same number (or expression) to the two members and multiplying the two members by a nonzero number produce equations <b>equivalents</b>: they have exactly the same solutions. Those two rules are the only ones you need to clear.');
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · clasificaLineal
     ================================================================== */
  R.clasificaLineal = function (node) {
    S.shell(node, 'Unique solution, identity or incompatible',
      'Move the sliders of <code>a</code> and <code>b</code> into equation <code>ax + b = 0</code> and observe the three ' +
      'possible cases. Look especially at what happens when <code>a = 0</code>: the line becomes horizontal and, according to ' +
      'if the value of <code>b</code>, the equation becomes infinite solutions or none at all.',
      [
        { id: 'a', label: 'Coefficient a', type: 'range', min: -5, max: 5, step: 0.5, value: 2 },
        { id: 'b', label: 'Constant term b', type: 'range', min: -10, max: 10, step: 1, value: -6 },
        escenarios([
          { txt: '3x − 12 = 0', set: { a: 3, b: -12 } },
          { txt: '−2x + 1 = 0', set: { a: -2, b: 1 } },
          { txt: '0,5x − 4 = 0', set: { a: 0.5, b: -4 } },
          { txt: 'identidad: 0x + 0 = 0', set: { a: 0, b: 0 } },
          { txt: 'incompatible: 0x + 5 = 0', set: { a: 0, b: 5 } },
          { txt: 'incompatible: 0x − 7 = 0', set: { a: 0, b: -7 } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The constant term b');
        var L = S.solLineal(a, b);
        var pol = S.pDe([b, a]);
        var h = S.expr('Equation', T(pol) + ' = 0');
        var estado = L.tipo;
        var defs = [
          ['unica', 'a \\neq 0', 'A single solution: ' + '<b>' + 'x = -b/a' + '</b>' + '. The line intersects the OX axis at one point.'],
          ['identidad', 'a = 0,\\; b = 0', 'There are 0 = 0, always true: infinite solutions. The line is the OX axis itself.'],
          ['incompatible', 'a = 0,\\; b \\neq 0', 'It remains b = 0, false: no solution. The line is horizontal and does not touch the OX axis.']
        ];
        h += '<div class="eq-disc">' + defs.map(function (d) {
          return '<div class="eq-disc-caja' + (d[0] === estado ? ' eq-on' : '') + '"><b>' + K(d[1]) + '</b>' + d[2] + '</div>';
        }).join('') + '</div>';
        if (L.tipo === 'unica') {
          h += cad([
            fila('I pass the constant term', ft(a) + 'x = ' + ft(b.opuesto())),
            fila('Divide by the coefficient of x', 'x = \\dfrac{' + b.opuesto().tex(true) + '}{' + ft(a) + '} = ' + ft(L.x), 'eq-bien')
          ]);
        } else if (L.tipo === 'identidad') {
          h += cad([fila('Substitute the coefficients', '0 \\cdot x + 0 = 0'), fila('Remains', '0 = 0', 'eq-bien')]);
        } else {
          h += cad([fila('Substitute the coefficients', '0 \\cdot x + ' + ft(b) + ' = 0'), fila('Remains', ft(b) + ' = 0 \\;\\text{(false)}', 'eq-mal')]);
        }
        h += S.expr('Solution Set', L.conj.tex());
        var av = fv(a), bv = fv(b);
        var raiz = av !== 0 ? -bv / av : 0;
        var W = ventana([raiz], function (x) { return av * x + bv; });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: function (x) { return av * x + bv; }, col: COL.azul, label: 'y = ' + T(pol), lx: 690, ly: 78 }],
          puntos: av !== 0 ? [{ x: raiz, y: 0, col: COL.rojo, tex: 'x = ' + ft(L.x) }] : [],
          cap: 'The solution of ' + K(T(pol) + ' = 0') + ' is the abscissa of the point where the line ' +
            K('y = ' + T(pol)) + ' cuts to the OX axis.'
        });
        return h;
      }));
  };

  /* ==================================================================
     4 · compruebaSol
     ================================================================== */
  R.compruebaSol = function (node) {
    S.shell(node, 'Checker of solutions',
      'Write the two members of the equation and, in the third box, the values you want to check separated by ' +
      'spaces: <code>2 -3 1/2</code>. The applet substitutes each candidate in the two members and tells you if equality is equal ' +
      'comply. Below is the true solution set, for you to compare.',
      [
        { id: 'izq', label: 'First member', type: 'text', value: 'x^2-5x', ancho: '12rem' },
        { id: 'der', label: 'Second member', type: 'text', value: '-6', ancho: '12rem' },
        { id: 'xs', label: 'Values to check', type: 'text', value: '1 2 3 -6', ancho: '12rem' },
        escenarios([
          { txt: 'x² − 5x = −6', set: { izq: 'x^2-5x', der: '-6', xs: '1 2 3 -6' } },
          { txt: '2x − 1 = x + 1', set: { izq: '2x-1', der: 'x+1', xs: '0 1 2 3' } },
          { txt: 'x/2 + x/3 = 5', set: { izq: 'x/2+x/3', der: '5', xs: '5 6 7' } },
          { txt: 'identidad 2(x+1) = 2x+2', set: { izq: '2(x+1)', der: '2x+2', xs: '-2 0 7' } },
          { txt: 'incompatible x+1 = x+2', set: { izq: 'x+1', der: 'x+2', xs: '-1 0 1' } },
          { txt: 'double Root (x−3)² = 0', set: { izq: '(x-3)^2', der: '0', xs: '3 -3 0' } }
        ])
      ],
      guarda(function (v) {
        var A = S.parsePol(v.izq, 'x', 'the First Member');
        var B = S.parsePol(v.der, 'x', 'the Second Member');
        var lista = S.listaReales(v.xs, 'values', 8);
        var filas = lista.map(function (o) {
          var c = S.comprueba(A, B, o.v);
          return {
            clase: c.ok ? 'ap-ok-row' : '',
            celdas: [K(o.tex), K(kf(c.izq, 4)), K(kf(c.der, 4)),
            c.ok ? S.badge('yes it is solution', 'si') : S.badge('it\'s not', 'no')]
          };
        });
        var h = S.expr('Equation', T(A) + ' = ' + T(B));
        h += S.tabla(['Value of x', 'First member', 'Second member', 'Is Equality Fulfilled?'], filas);
        var D = S.pResta(A, B);
        if (S.pEsCero(D)) {
          h += S.expr('True solution set', 'x \\in \\mathbb{R}');
          h += nota('The two members are equal term to term: any number fulfills it.');
        } else if (S.pGrado(D) === 0) {
          h += S.expr('True solution set', '\\varnothing');
          h += nota('When the members are subtracted, the unknown y remains a false numerical equality: there is no value that fulfills it.');
        } else {
          var P = S.solPolinomica(D);
          h += S.expr('True solution set', P.conj.esVacio() ? '\\varnothing' : P.conj.tex());
          h += nota('Checking is not the same as solving: the check only confirms or discards the candidates you propose. Even so, it is the habit that detects most of the calculation errors.');
        }
        return h;
      }));
  };

  /* ==================================================================
     5 · despejaFormula
     ================================================================== */
  var DESPEJES = [
    {
      txt: 'A = b·h (rectangle area) → solve for h',
      ec: 'A = b \\cdot h', obj: 'h',
      datos: [['A', '24'], ['b', '6']],
      pasos: [
        ['Starting formula', 'A = b \\cdot h'],
        ['The h is multiplied by b: step b by dividing', '\\dfrac{A}{b} = h'],
        ['I write the unknown in the first member', 'h = \\dfrac{A}{b}']
      ],
      calc: function (d) { if (d[1] === 0) throw Error('The base b cannot be 0.'); return d[0] / d[1]; }
    },
    {
      txt: 'P = 2(b+h) (perimeter of rectangle) → solve for h',
      ec: 'P = 2(b + h)', obj: 'h',
      datos: [['P', '30'], ['b', '9']],
      pasos: [
        ['Starting formula', 'P = 2(b + h)'],
        ['Divide the two members by 2', '\\dfrac{P}{2} = b + h'],
        ['Rest b in both members', '\\dfrac{P}{2} - b = h'],
        ['Solution', 'h = \\dfrac{P}{2} - b']
      ],
      calc: function (d) { return d[0] / 2 - d[1]; }
    },
    {
      txt: 'y = mx + n (line) → solve for x',
      ec: 'y = m x + n', obj: 'x',
      datos: [['y', '7'], ['m', '2'], ['n', '1']],
      pasos: [
        ['Starting formula', 'y = m x + n'],
        ['Remainder of the two members', 'y - n = m x'],
        ['Divide by m (which must be other than 0)', '\\dfrac{y - n}{m} = x'],
        ['Solution', 'x = \\dfrac{y - n}{m}']
      ],
      calc: function (d) { if (d[1] === 0) throw Error('If m = 0 the line is horizontal and x cannot be cleared.'); return (d[0] - d[2]) / d[1]; }
    },
    {
      txt: 'y = mx + n (line) → solve for slope m',
      ec: 'y = m x + n', obj: 'm',
      datos: [['y', '7'], ['n', '1'], ['x', '3']],
      pasos: [
        ['Starting formula', 'y = m x + n'],
        ['Remainder of the two members', 'y - n = m x'],
        ['Divide by x', '\\dfrac{y - n}{x} = m'],
        ['Solution', 'm = \\dfrac{y - n}{x}']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('With x = 0 you cannot solve for the slope: that point does not give information about m.'); return (d[0] - d[1]) / d[2]; }
    },
    {
      txt: 'F = (9/5)C + 32 (grados Fahrenheit) → despejar C',
      ec: 'F = \\dfrac{9}{5}\\,C + 32', obj: 'C',
      datos: [['F', '98,6']],
      pasos: [
        ['Starting formula', 'F = \\dfrac{9}{5}\\,C + 32'],
        ['Remainder 32 in the two members', 'F - 32 = \\dfrac{9}{5}\\,C'],
        ['Multiply the two members by 5', '5(F - 32) = 9C'],
        ['Divide by 9', 'C = \\dfrac{5(F - 32)}{9}']
      ],
      calc: function (d) { return 5 * (d[0] - 32) / 9; }
    },
    {
      txt: 'I = C·r·t (simple interest) → solve for time t',
      ec: 'I = C \\cdot r \\cdot t', obj: 't',
      datos: [['I', '300'], ['C', '5000'], ['r', '0,03']],
      pasos: [
        ['Starting formula', 'I = C \\cdot r \\cdot t'],
        ['C and r multiply to t: pass by dividing', '\\dfrac{I}{C \\cdot r} = t'],
        ['Solution', 't = \\dfrac{I}{C \\cdot r}']
      ],
      calc: function (d) { if (d[1] * d[2] === 0) throw Error('Neither capital C nor revenue r can be worth 0.'); return d[0] / (d[1] * d[2]); }
    },
    {
      txt: 'C = f + v·q (total cost) → solve for the quantity q',
      ec: 'C = f + v \\cdot q', obj: 'q',
      datos: [['C', '2100'], ['f', '1200'], ['v', '18']],
      pasos: [
        ['Starting formula', 'C = f + v \\cdot q'],
        ['The fixed cost f', 'C - f = v \\cdot q'],
        ['Divide by the unit variable cost v', 'q = \\dfrac{C - f}{v}']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('The variable unit cost v cannot be 0.'); return (d[0] - d[1]) / d[2]; }
    },
    {
      txt: 'e = e₀ + v·t (movimiento uniforme) → despejar t',
      ec: 'e = e_0 + v \\cdot t', obj: 't',
      datos: [['e', '250'], ['e_0', '40'], ['v', '70']],
      pasos: [
        ['Starting formula', 'e = e_0 + v \\cdot t'],
        ['Rest of the starting position', 'e - e_0 = v \\cdot t'],
        ['Divide by speed', 't = \\dfrac{e - e_0}{v}']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('With speed 0 the mobile does not advance: time cannot be cleared.'); return (d[0] - d[1]) / d[2]; }
    },
    {
      txt: 'A = (B+b)·h/2 (trapezium area) → solving for the larger base B',
      ec: 'A = \\dfrac{(B + b)\\,h}{2}', obj: 'B',
      datos: [['A', '48'], ['b', '5'], ['h', '6']],
      pasos: [
        ['Starting formula', 'A = \\dfrac{(B + b)\\,h}{2}'],
        ['Multiply the two members by 2', '2A = (B + b)\\,h'],
        ['Divide by h', '\\dfrac{2A}{h} = B + b'],
        ['Rest b', 'B = \\dfrac{2A}{h} - b']
      ],
      calc: function (d) { if (d[2] === 0) throw Error('The height h cannot be 0.'); return 2 * d[0] / d[2] - d[1]; }
    },
    {
      txt: 'V = πr²h (cylinder volume) → solve for height h',
      ec: 'V = \\pi r^{2} h', obj: 'h',
      datos: [['V', '500'], ['r', '4']],
      pasos: [
        ['Starting formula', 'V = \\pi r^{2} h'],
        ['Everything that multiplies to h happens by dividing', 'h = \\dfrac{V}{\\pi r^{2}}']
      ],
      calc: function (d) { if (d[1] === 0) throw Error('The radius r cannot be 0.'); return d[0] / (Math.PI * d[1] * d[1]); }
    }
  ];

  R.despejaFormula = function (node) {
    S.shell(node, 'Solve for a letter from a formula',
      'Choose the formula and letter you want to clear. The boxes <code>Date 1</code>, <code>Date 2</code> and ' +
      '<code>Fact 3</code> collect, in that order, the known values listed in the output; they support ' +
      'decimals with comma (<code>0.03</code>) and fractions (<code>9/5</code>). Solving for is applying the same two rules ' +
      'always, but with letters instead of numbers.',
      [
        {
          id: 'caso', label: 'Formula y letter', type: 'select', value: '0',
          options: DESPEJES.map(function (d, i) { return { value: String(i), label: d.txt }; })
        },
        { id: 'd1', label: 'Fact 1', type: 'text', value: '24', ancho: '6rem' },
        { id: 'd2', label: 'Fact 2', type: 'text', value: '6', ancho: '6rem' },
        { id: 'd3', label: 'Fact 3', type: 'text', value: '1', ancho: '6rem' },
        escenarios([
          { txt: 'area of the rectangle', set: { caso: '0', d1: '24', d2: '6', d3: '1' } },
          { txt: 'perimeter', set: { caso: '1', d1: '30', d2: '9', d3: '1' } },
          { txt: 'line: solve for x', set: { caso: '2', d1: '7', d2: '2', d3: '1' } },
          { txt: 'body temperature', set: { caso: '4', d1: '98,6', d2: '1', d3: '1' } },
          { txt: 'simple interest', set: { caso: '5', d1: '300', d2: '5000', d3: '0,03' } },
          { txt: 'total Cost', set: { caso: '6', d1: '2100', d2: '1200', d3: '18' } },
          { txt: 'cilindro', set: { caso: '9', d1: '500', d2: '4', d3: '1' } }
        ])
      ],
      guarda(function (v) {
        var D = DESPEJES[Number(v.caso)] || DESPEJES[0];
        var brutos = [v.d1, v.d2, v.d3];
        var vals = D.datos.map(function (p, i) { return fv(fr(brutos[i], 'The data ' + (i + 1))); });
        var h = S.expr('Formula', D.ec);
        h += S.kvs(D.datos.map(function (p, i) {
          return 'Data ' + (i + 1) + ': ' + K(p[0] + ' = ' + kf(vals[i], 4));
        }).concat(['Unknown: ' + K(D.obj)]));
        h += cad(D.pasos.map(function (p, i) {
          return fila(p[0], p[1], i === D.pasos.length - 1 ? 'eq-bien' : '');
        }));
        var res = D.calc(vals);
        if (!isFinite(res)) throw Error('With that data the clearance does not give a number: check that no divisor is worth 0.');
        h += S.resultado(K(D.obj + ' = ' + kf(res, 4)), 'value of the unknown with the written data');
        h += nota('Notice that the procedure is exactly the same as in a numerical equation: the desired letter is isolated by applying the sum rule and the product rule. The difference is that the result is an <b>formula</b>, valid for any data.');
        return h;
      }));
  };

  /* ==================================================================
     6 · problemaLineal
     ================================================================== */
  var PROBLEMAS = [
    {
      txt: 'Three consecutive numbers',
      pars: [['S', '84']],
      enun: function (p) {
        return 'The sum of three consecutive integers is <b>' + nc(fv(p[0]), 4) + '</b>. What are those numbers?';
      },
      trad: function () {
        return [['The first number', 'x'], ['The next', 'x + 1'], ['The third', 'x + 2'], ['Your sum is worth S', 'x + (x+1) + (x+2) = S']];
      },
      ec: function (p) { return { a: FR(3), b: FR(3).menos(p[0]), tex: '3x + 3 = ' + ft(p[0]) }; },
      interp: function (x, p) {
        if (!x.esEntero()) return 'The solution is not whole, so <b>do not exist</b> three consecutive integers with that sum. The statement would be impossible.';
        return 'The three numbers are ' + K(ft(x)) + ', ' + K(ft(x.mas(FR(1)))) + ' and ' + K(ft(x.mas(FR(2)))) + '.';
      }
    },
    {
      txt: 'Ages: father and son',
      pars: [['P', '45'], ['H', '15'], ['k', '2']],
      enun: function (p) {
        return 'A father has <b>' + nc(fv(p[0]), 4) + '</b> years and his son, <b>' + nc(fv(p[1]), 4) + '</b>. ' +
          'How old will the father be? <b>' + nc(fv(p[2]), 4) + '</b> sometimes the son\'s?';
      },
      trad: function () {
        return [['The years that must pass', 'x'], ['Age of the father within x years', 'P + x'],
        ['Age of the child within x years', 'H + x'], ['The condition of the statement', 'P + x = k\\,(H + x)']];
      },
      ec: function (p) {
        var a = FR(1).menos(p[2]);
        var b = p[0].menos(p[2].por(p[1]));
        return { a: a, b: b, tex: ft(p[0]) + ' + x = ' + ft(p[2]) + '(' + ft(p[1]) + ' + x)' };
      },
      interp: function (x) {
        if (fv(x) < 0) return 'The solution is negative: the situation described occurred ' + nc(-fv(x), 4) + ' years, will not happen in the future.';
        return 'They have to pass ' + K(ft(x)) + ' years.';
      }
    },
    {
      txt: 'Price before sale',
      pars: [['C', '68'], ['d', '15']],
      enun: function (p) {
        return 'An item costs <b>' + nc(fv(p[0]), 4) + ' €</b> after applying a discount to the <b>' +
          nc(fv(p[1]), 4) + ' %</b>. What was your price before the sale?';
      },
      trad: function () {
        return [['The original price', 'x'], ['The discount applied', '\\dfrac{d}{100}\\,x'],
        ['The final price', 'x - \\dfrac{d}{100}\\,x'], ['The condition of the statement', 'x\\left(1 - \\dfrac{d}{100}\\right) = C']];
      },
      ec: function (p) {
        var a = FR(1).menos(p[1].entre(FR(100)));
        return { a: a, b: p[0].opuesto(), tex: ft(a) + 'x = ' + ft(p[0]) };
      },
      interp: function (x, p) {
        return 'The original price was ' + K(ft(x) + '\\;\\text{€}') + ' (aproximadamente ' + nc(fv(x), 2) + ' €). ' +
          'The discount was from ' + nc(fv(x) - fv(p[0]), 2) + ' €.';
      }
    },
    {
      txt: 'Two mobiles that meet',
      pars: [['D', '300'], ['v_1', '90'], ['v_2', '110']],
      enun: function (p) {
        return 'Two cities apart <b>' + nc(fv(p[0]), 4) + ' km</b>. A car comes out of each one at the same time, towards each other, ' +
          'a <b>' + nc(fv(p[1]), 4) + ' km/h</b> and <b>' + nc(fv(p[2]), 4) + ' km/h</b>. How long does it take to meet?';
      },
      trad: function () {
        return [['The time until the meeting', 't'], ['The Road to the First Car', 'v_1 t'],
        ['Road of the second car', 'v_2 t'], ['Between the two they travel the entire distance', 'v_1 t + v_2 t = D']];
      },
      ec: function (p) {
        var a = p[1].mas(p[2]);
        return { a: a, b: p[0].opuesto(), tex: '(' + ft(p[1]) + ' + ' + ft(p[2]) + ')\\,t = ' + ft(p[0]) };
      },
      interp: function (x, p) {
        var horas = fv(x);
        return 'They meet at the ' + K(ft(x)) + ' hours, that is, ' + nc(horas, 3) + ' h = ' +
          nc(Math.round(horas * 60), 0) + ' minutes. The first car will have traveled ' + nc(horas * fv(p[1]), 2) + ' km.';
      }
    },
    {
      txt: 'Mixture of two coffees',
      pars: [['M', '20'], ['p_1', '6'], ['p_2', '9'], ['p', '7']],
      enun: function (p) {
        return 'They want to mix <b>' + nc(fv(p[0]), 4) + ' kg</b> coffee Factory <b>' + nc(fv(p[1]), 4) + ' €/kg</b> with a certain ' +
          'amount of another <b>' + nc(fv(p[2]), 4) + ' €/kg</b> so that the mixture comes out to <b>' + nc(fv(p[3]), 4) + ' €/kg</b>. ' +
          'How many kilos of the second do you have to throw?';
      },
      trad: function () {
        return [['Kilos of second coffee', 'x'], ['Cost of the first', 'M \\cdot p_1'],
        ['Cost of the second', 'x \\cdot p_2'], ['Cost of mixing', '(M + x)\\,p'],
        ['The condition of the statement', 'M p_1 + x p_2 = (M + x)\\,p']];
      },
      ec: function (p) {
        var a = p[2].menos(p[3]);
        var b = p[0].por(p[1].menos(p[3]));
        return { a: a, b: b, tex: ft(p[0]) + '\\cdot' + ft(p[1]) + ' + ' + ft(p[2]) + 'x = (' + ft(p[0]) + ' + x)\\cdot' + ft(p[3]) };
      },
      interp: function (x, p) {
        if (fv(x) < 0) return 'The solution is negative: with these prices it is impossible to obtain that average price, because it is outside the interval between the two prices.';
        return 'We must add ' + K(ft(x) + '\\;\\text{kg}') + ' the second coffee. The mixture will weigh ' +
          nc(fv(p[0]) + fv(x), 3) + ' kg.';
      }
    },
    {
      txt: 'Distribution of an amount',
      pars: [['R', '1000'], ['d', '200']],
      enun: function (p) {
        return 'They divide <b>' + nc(fv(p[0]), 4) + ' €</b> between three people: the second receives <b>' + nc(fv(p[1]), 4) +
          ' €</b> more than the first, and the third, twice as much as the first. How much do you each get?';
      },
      trad: function () {
        return [['What the First Receives', 'x'], ['What the second receives', 'x + d'],
        ['What the Third Receives', '2x'], ['The total distributed', 'x + (x + d) + 2x = R']];
      },
      ec: function (p) { return { a: FR(4), b: p[1].menos(p[0]), tex: '4x + ' + ft(p[1]) + ' = ' + ft(p[0]) }; },
      interp: function (x, p) {
        return 'Receive ' + K(ft(x)) + ' €, ' + K(ft(x.mas(p[1]))) + ' € y ' + K(ft(x.por(FR(2)))) + ' € respectivamente.';
      }
    }
  ];

  R.problemaLineal = function (node) {
    S.shell(node, 'From the statement to the equation',
      'Choose a problem and change its data in the boxes <code>Date 1</code> ... <code>Date 4</code>, which correspond to ' +
      'this is the order of the letters listed in the output (they admit <code>0.5</code> and <code>3/4</code>). ' +
      'The applet rewrites the statement, translates each sentence into algebraic language, poses the equation, solves it and ' +
      'it’s important to understand if the solution makes sense in context.',
      [
        {
          id: 'prob', label: 'Problem', type: 'select', value: '0',
          options: PROBLEMAS.map(function (p, i) { return { value: String(i), label: p.txt }; })
        },
        { id: 'p1', label: 'Fact 1', type: 'text', value: '84', ancho: '6rem' },
        { id: 'p2', label: 'Fact 2', type: 'text', value: '1', ancho: '6rem' },
        { id: 'p3', label: 'Fact 3', type: 'text', value: '1', ancho: '6rem' },
        { id: 'p4', label: 'Data 4', type: 'text', value: '1', ancho: '6rem' },
        escenarios([
          { txt: 'consecutively totaling 84', set: { prob: '0', p1: '84', p2: '1', p3: '1', p4: '1' } },
          { txt: 'consecutive that add up to 100', set: { prob: '0', p1: '100', p2: '1', p3: '1', p4: '1' } },
          { txt: 'ages 45 and 15, double', set: { prob: '1', p1: '45', p2: '15', p3: '2', p4: '1' } },
          { txt: '15% discount', set: { prob: '2', p1: '68', p2: '15', p3: '1', p4: '1' } },
          { txt: 'meeting of two cars', set: { prob: '3', p1: '300', p2: '90', p3: '110', p4: '1' } },
          { txt: 'mixture of coffees', set: { prob: '4', p1: '20', p2: '6', p3: '9', p4: '7' } },
          { txt: 'deal of 1000 €', set: { prob: '5', p1: '1000', p2: '200', p3: '1', p4: '1' } }
        ])
      ],
      guarda(function (v) {
        var P = PROBLEMAS[Number(v.prob)] || PROBLEMAS[0];
        var brutos = [v.p1, v.p2, v.p3, v.p4];
        var pars = P.pars.map(function (p, i) { return fr(brutos[i], 'The data ' + (i + 1)); });
        var h = enun(P.enun(pars));
        h += S.kvs(P.pars.map(function (p, i) { return 'Data ' + (i + 1) + ': ' + K(p[0] + ' = ' + ft(pars[i])); }));
        h += S.tabla(['In words', 'In algebraic language'],
          P.trad(pars).map(function (t) { return [t[0], K(t[1])]; }));
        var E = P.ec(pars);
        h += S.expr('Proposed equation', E.tex);
        var pol = S.pDe([E.b, E.a]);
        var L = S.solLineal(E.a, E.b);
        if (L.tipo !== 'unica') {
          h += S.expr('When reducing it remains', T(pol) + ' = 0');
          h += S.badge(L.tipo === 'identidad' ? 'with this data the equation is an identity' : 'with this data the problem has no solution', L.tipo === 'identidad' ? 'info' : 'no');
          h += nota('Change the data: you have chosen a combination in which the unknown coefficient is nullified. It is a valuable warning, because a poorly posed problem is detected just like that.');
          return h;
        }
        h += cad([
          fila('I reduce everything to the first member', T(pol) + ' = 0', 'eq-clave'),
          fila('Agrupo', ft(E.a) + 'x = ' + ft(E.b.opuesto())),
          fila('Clearing', 'x = ' + ft(L.x), 'eq-bien')
        ]);
        h += S.resultado(K('x = ' + ft(L.x) + (L.x.esEntero() ? '' : ' \\approx ' + kf(fv(L.x), 3))), 'solution of the equation');
        h += '<h5 class="ap-card-tit">Response to the problem</h5>' + enun(P.interp(L.x, pars));
        h += nota('Solving the equation is not the end: you have to <b> go back to the statement</b> and check that the solution makes sense (that it is not negative when it represents a quantity, that it is integer when it counts objects, that the units square).');
        return h;
      }));
  };

  /* ==================================================================
     7 · incompletas
     ================================================================== */
  R.incompletas = function (node) {
    S.shell(node, 'Incomplete second degree equations',
      'Write the three coefficients of <code>ax² + bx + c = 0</code>. They admit integers (<code>-3</code>), decimals ' +
      '(<code>0.5</code>) and fractions (<code>3/4</code>). If <code>b = 0</code> or <code>c = 0</code> the applet uses the ' +
      'if the equation is complete, it tells you and applies the general formula.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '0', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '-9', ancho: '5rem' },
        escenarios([
          { txt: 'x² − 9 = 0', set: { a: '1', b: '0', c: '-9' } },
          { txt: '2x² − 8 = 0', set: { a: '2', b: '0', c: '-8' } },
          { txt: 'x² + 4 = 0 (no solution)', set: { a: '1', b: '0', c: '4' } },
          { txt: '3x² − 12x = 0', set: { a: '3', b: '-12', c: '0' } },
          { txt: '5x² = 0', set: { a: '5', b: '0', c: '0' } },
          { txt: 'x² − 2 = 0 (irracional)', set: { a: '1', b: '0', c: '-2' } },
          { txt: 'completa: x² − 5x + 6 = 0', set: { a: '1', b: '-5', c: '6' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The coefficient b'), c = fr(v.c, 'The coefficient c');
        if (esCero(a)) throw Error('If a = 0 the equation is not second degree, but first degree. Writes a value other than 0.');
        var pol = S.pDe([c, b, a]);
        var Q = S.solCuadratica(a, b, c);
        var h = S.expr('Equation', T(pol) + ' = 0');
        var filas = [];
        if (esCero(b) && esCero(c)) {
          h += S.badge('incomplete with b = 0 and c = 0', 'info');
          filas = [
            fila('Divided by a', 'x^{2} = 0', 'eq-clave'),
            fila('The only number whose square is 0 is 0', 'x = 0', 'eq-bien')
          ];
          h += cad(filas);
          h += S.expr('Solution (double)', 'x_1 = x_2 = 0');
        } else if (esCero(b)) {
          h += S.badge('incomplete without a term in x', 'info');
          var r = c.opuesto().entre(a);
          filas = [
            fila('Isolate the square', ft(a) + 'x^{2} = ' + ft(c.opuesto()), 'eq-clave'),
            fila('Divided by a', 'x^{2} = ' + ft(r))
          ];
          if (fv(r) > 0) {
            var rz = raizNTex(new S.Irr(Number(r.n), 0, 1, Number(r.d)), 2);
            filas.push(fila('Square root in the two limbs, with the two signs', 'x = \\pm ' + rz.tex, 'eq-bien'));
            h += cad(filas);
            h += S.expr('Solutions', 'x_1 = -' + rz.tex + ', \\quad x_2 = ' + rz.tex);
          } else if (fv(r) === 0) {
            filas.push(fila('Unique null square', 'x = 0', 'eq-bien'));
            h += cad(filas);
            h += S.expr('Solution (double)', 'x_1 = x_2 = 0');
          } else {
            filas.push(fila('No real number has a negative square', '\\varnothing', 'eq-mal'));
            h += cad(filas);
            h += S.expr('Solution Set', '\\varnothing');
          }
        } else if (esCero(c)) {
          h += S.badge('incomplete with no constant term', 'info');
          var raiz2 = b.opuesto().entre(a);
          filas = [
            fila('Common factor bag x', 'x\\left(' + ft(a) + 'x + ' + ft(b) + '\\right) = 0', 'eq-clave'),
            fila('A product is 0 if it is one of its factors', 'x = 0 \\quad\\text{or}\\quad ' + ft(a) + 'x + ' + ft(b) + ' = 0'),
            fila('Resolve the second factor', 'x = ' + ft(raiz2), 'eq-bien')
          ];
          h += cad(filas);
          h += S.expr('Solutions', 'x_1 = 0, \\quad x_2 = ' + ft(raiz2));
          h += nota('An equation with <b>c = 0</b> always has 0 for solution: the constant term is just the value of the expression in ' + K('x = 0') + '. Never divide the two members by x: you would lose that solution.');
        } else {
          h += S.badge('full equation: there is no shortcut here', 'info');
          h += nota('The three coefficients are non-zero, so you can\'t isolate the square or take common factor x. You have to use the general formula.');
          h += cad([
            fila('General Formula', 'x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}', 'eq-clave'),
            fila('Substitute', 'x = \\dfrac{' + ft(b.opuesto()) + ' \\pm \\sqrt{' + ft(b.por(b).menos(FR(4).por(a).por(c))) + '}}{' + ft(FR(2).por(a)) + '}'),
            fila('Solutions', S.raicesTex(Q), Q.tipo === 'ninguna' ? 'eq-mal' : 'eq-bien')
          ]);
        }
        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var xs = Q.raices.map(function (r) { return r.val(); });
        xs.push(-bv / (2 * av));
        var W = ventana(xs, f, { ys: [cv - bv * bv / (4 * av)] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 680, ly: 74 }],
          puntos: Q.raices.map(function (r, i) {
            return { x: r.val(), y: 0, col: COL.rojo, tex: 'x_' + (i + 1) + ' = ' + r.tex() };
          }),
          cap: 'The solutions are the points where the parabola cuts to the OX axis.'
        });
        return h;
      }));
  };

  /* ==================================================================
     8 · completarCuadrado
     ================================================================== */
  R.completarCuadrado = function (node) {
    S.shell(node, 'Complete squares: where the general formula comes from',
      'Write the coefficients of <code>ax² + bx + c = 0</code> (valid <code>-3</code>, <code>0.5</code> or <code>3/4</code>) ' +
      'and follows the same transformations that lead, with letters, to the general formula. Check the box to see the ' +
      'complete symbolic demonstration next to the numerical case.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '-6', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '5', ancho: '5rem' },
        { id: 'gen', label: 'View the demo with letters', type: 'check', value: true },
        escenarios([
          { txt: 'x² − 6x + 5 = 0', set: { a: '1', b: '-6', c: '5' } },
          { txt: 'x² + 4x + 1 = 0', set: { a: '1', b: '4', c: '1' } },
          { txt: '2x² − 8x + 6 = 0', set: { a: '2', b: '-8', c: '6' } },
          { txt: 'x² − 4x + 4 = 0 (doble)', set: { a: '1', b: '-4', c: '4' } },
          { txt: 'x² + 2x + 5 = 0 (no solution)', set: { a: '1', b: '2', c: '5' } },
          { txt: '3x² + 5x − 2 = 0', set: { a: '3', b: '5', c: '-2' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The coefficient b'), c = fr(v.c, 'The coefficient c');
        if (esCero(a)) throw Error('If a = 0 there is no second degree term and no square can be completed.');
        var pol = S.pDe([c, b, a]);
        var Bc = b.entre(a), Cc = c.entre(a);
        var h2 = Bc.entre(FR(2));                    /* b / (2a) */
        var k = h2.por(h2).menos(Cc);                /* (b/2a)² − c/a = Δ/(4a²) */
        var Q = S.solCuadratica(a, b, c);
        var h = S.expr('Equation', T(pol) + ' = 0');
        var filas = [
          fila('I divide everything between a so that the square is left alone', 'x^{2} + ' + ft(Bc) + 'x + ' + ft(Cc) + ' = 0', 'eq-clave'),
          fila('I pass the constant term to the other member', 'x^{2} + ' + ft(Bc) + 'x = ' + ft(Cc.opuesto())),
          fila('Add to the two members the square of half the coefficient of x', 'x^{2} + ' + ft(Bc) + 'x + ' + ft(h2.por(h2)) + ' = ' + ft(Cc.opuesto()) + ' + ' + ft(h2.por(h2))),
          fila('The first member is already a perfect square', '\\left(x + ' + ft(h2) + '\\right)^{2} = ' + ft(k), 'eq-clave')
        ];
        if (fv(k) > 0) {
          var rz = raizNTex(new S.Irr(Number(k.n), 0, 1, Number(k.d)), 2);
          filas.push(fila('Square root with the two signs', 'x + ' + ft(h2) + ' = \\pm ' + rz.tex));
          filas.push(fila('Solving for the x', 'x = ' + ft(h2.opuesto()) + ' \\pm ' + rz.tex, 'eq-bien'));
        } else if (fv(k) === 0) {
          filas.push(fila('The square is 0: a single possibility', 'x + ' + ft(h2) + ' = 0'));
          filas.push(fila('Double solution', 'x = ' + ft(h2.opuesto()), 'eq-bien'));
        } else {
          filas.push(fila('No real square is negative', '\\varnothing', 'eq-mal'));
        }
        h += cad(filas);
        h += S.expr('Solutions', Q.tipo === 'ninguna' ? '\\varnothing' : S.raicesTex(Q));
        h += S.expr('Canonical form of the parable', 'y = ' + ft(a) + '\\left(x + ' + ft(h2) + '\\right)^{2} + ' + ft(a.por(k).opuesto()));
        h += nota('The number you have added to the two members is the square of half the coefficient of ' + K('x') +
          '. That’s the whole “complete the square” trick, and from there comes the canonical form, which shows the vertex to the naked eye.');
        if (v.gen === true || v.gen === 'true') {
          h += '<h5 class="ap-card-tit">The same chain, with letters</h5>';
          h += cad([
            fila('General equation', 'ax^{2} + bx + c = 0 \\quad (a \\neq 0)', 'eq-clave'),
            fila('I multiply the two members by 4a', '4a^{2}x^{2} + 4abx + 4ac = 0'),
            fila('I pass the constant term', '4a^{2}x^{2} + 4abx = -4ac'),
            fila('Sumo b² to the two members', '4a^{2}x^{2} + 4abx + b^{2} = b^{2} - 4ac'),
            fila('The first member is a perfect square', '\\left(2ax + b\\right)^{2} = b^{2} - 4ac', 'eq-clave'),
            fila('Square root with the two signs', '2ax + b = \\pm\\sqrt{b^{2} - 4ac}'),
            fila('Solving for the x', 'x = \\dfrac{-b \\pm \\sqrt{b^{2} - 4ac}}{2a}', 'eq-bien')
          ]);
          h += nota('Multiply by ' + K('4a') + ' instead of dividing between ' + K('a') +
            ' avoid fractions throughout the deduction: it is the classic version, which should be able to reproduce in an exam.');
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · discriminante
     ================================================================== */
  R.discriminante = function (node) {
    S.shell(node, 'Discriminant and the number of solutions',
      'Write the coefficients of <code>ax² + bx + c = 0</code> (e.g. <code>1</code>, <code>-5</code>, <code>6</code>). ' +
      'The applet calculates ' + '<code>Δ = b² − 4ac</code>' + ', lights the case to which it corresponds, gives the exact solutions and ' +
      'draw the parabola so you can see the cuts with the OX axis.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '-5', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '6', ancho: '5rem' },
        escenarios([
          { txt: 'x² − 5x + 6 = 0', set: { a: '1', b: '-5', c: '6' } },
          { txt: 'x² − 4x + 4 = 0', set: { a: '1', b: '-4', c: '4' } },
          { txt: 'x² + x + 1 = 0', set: { a: '1', b: '1', c: '1' } },
          { txt: 'x² − 2x − 1 = 0', set: { a: '1', b: '-2', c: '-1' } },
          { txt: '−x² + 4x − 3 = 0', set: { a: '-1', b: '4', c: '-3' } },
          { txt: '6x² − 5x + 1 = 0', set: { a: '6', b: '-5', c: '1' } },
          { txt: '0,5x² − x − 1,5 = 0', set: { a: '0,5', b: '-1', c: '-1,5' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The coefficient b'), c = fr(v.c, 'The coefficient c');
        if (esCero(a)) throw Error('With a = 0 there is no parabola or discriminant: the equation becomes first degree.');
        var pol = S.pDe([c, b, a]);
        var disc = b.por(b).menos(FR(4).por(a).por(c));
        var dv = fv(disc);
        var Q = S.solCuadratica(a, b, c);
        var estado = dv > 0 ? 'dos' : (dv === 0 ? 'doble' : 'ninguna');
        var h = S.expr('Equation', T(pol) + ' = 0');
        h += cad([
          fila('Discriminant', '\\Delta = b^{2} - 4ac = (' + ft(b) + ')^{2} - 4\\cdot(' + ft(a) + ')\\cdot(' + ft(c) + ') = ' + ft(disc), 'eq-clave')
        ]);
        h += cajasDisc(estado);
        if (estado !== 'ninguna') {
          h += cad([
            fila('General Formula', 'x = \\dfrac{' + ft(b.opuesto()) + ' \\pm \\sqrt{' + ft(disc) + '}}{' + ft(FR(2).por(a)) + '}'),
            fila('Exact solutions', S.raicesTex(Q), 'eq-bien')
          ]);
          h += S.kvs(Q.raices.map(function (r, i) {
            return 'x_' + (i + 1) + ' ' + (r.esRacional() ? '=' : '\\approx') + ' ' + nc(r.val(), 4);
          }).map(function (t) { return K(t); }));
        } else {
          h += S.expr('Solution Set', '\\varnothing');
          h += nota('The discriminant is negative, so the formula would ask for the square root of a negative number. In the set of real numbers that root does not exist: the equation has no real solution.');
        }
        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var xv = -bv / (2 * av), yv = f(xv);
        var W = ventana(Q.raices.map(function (r) { return r.val(); }).concat([xv]), f, { ys: [yv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 680, ly: 74 }],
          puntos: Q.raices.map(function (r) { return { x: r.val(), y: 0, col: COL.rojo, tex: 'x = ' + kf(r.val(), 3) }; })
            .concat([{ x: xv, y: yv, col: COL.verde, tex: 'V' }]),
          cap: 'In green, the vertex ' + K('V\\left(' + kf(xv, 3) + ',\\, ' + kf(yv, 3) + '\\right)') +
            '. The sign of ' + K('\\Delta') + ' it determines how many times the parabola cuts to the OX axis; the ' +
            K('a') + ' decide where it opens.'
        });
        return h;
      }));
  };

  /* ==================================================================
     10 · parabolaABC
     ================================================================== */
  R.parabolaABC = function (node) {
    S.shell(node, 'The coefficients a, b and c in the parabola',
      'Move the three sliders and see what changes on the graph of <code>y = ax² + bx + c</code>: ' +
      '<code>a</code> open or close the parable y decide whether to look up or down, <code>c</code> is the height of ' +
      'cutting with the OY axis, and <code>b</code> move the vertex diagonally. Check the box to see also the table of ' +
      'characteristic elements.',
      [
        { id: 'a', label: 'a', type: 'range', min: -3, max: 3, step: 0.5, value: 1 },
        { id: 'b', label: 'b', type: 'range', min: -8, max: 8, step: 0.5, value: -2 },
        { id: 'c', label: 'c', type: 'range', min: -8, max: 8, step: 0.5, value: -3 },
        { id: 'tab', label: 'View the table of elements', type: 'check', value: true },
        escenarios([
          { txt: 'x² − 2x − 3', set: { a: 1, b: -2, c: -3 } },
          { txt: 'parable Down', set: { a: -1, b: 2, c: 3 } },
          { txt: 'very narrow', set: { a: 3, b: 0, c: -4 } },
          { txt: 'very open', set: { a: 0.5, b: 0, c: -4 } },
          { txt: 'tangent to the OX axis', set: { a: 1, b: -4, c: 4 } },
          { txt: 'no cuts with OX', set: { a: 1, b: 1, c: 3 } },
          { txt: 'a = 0: stop being a parable', set: { a: 0, b: 2, c: -3 } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The coefficient b'), c = fr(v.c, 'The coefficient c');
        var pol = S.pDe([c, b, a]);
        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var h = S.expr('Function', 'y = ' + T(pol));
        if (esCero(a)) {
          h += S.badge('with a = 0 the graph is a straight line, not a parabola', 'no');
          var W0 = ventana(bv !== 0 ? [-cv / bv] : [0], f);
          h += S.ejes({
            xmin: W0.xmin, xmax: W0.xmax, ymin: W0.ymin, ymax: W0.ymax, W: 1000, H: 540,
            curvas: [{ f: f, col: COL.naranja, label: 'y = ' + T(pol), lx: 690, ly: 78 }],
            cap: 'Without a second degree term the curve becomes a straight line: that is why the definition of second degree equation requires ' + K('a \\neq 0') + '.'
          });
          return h;
        }
        var Q = S.solCuadratica(a, b, c);
        var xvF = b.opuesto().entre(FR(2).por(a));
        var yvF = c.menos(b.por(b).entre(FR(4).por(a)));
        var disc = b.por(b).menos(FR(4).por(a).por(c));
        var xv = fv(xvF), yv = fv(yvF);
        var W = ventana(Q.raices.map(function (r) { return r.val(); }).concat([xv]), f, { ys: [yv, cv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 680, ly: 74 }],
          puntos: Q.raices.map(function (r) { return { x: r.val(), y: 0, col: COL.rojo, tex: kf(r.val(), 2) }; })
            .concat([{ x: xv, y: yv, col: COL.verde, tex: 'V' }, { x: 0, y: cv, col: COL.morado, tex: '(0,\\, ' + kf(cv, 2) + ')' }]),
          cap: 'Red: cuts with the axis OX (the solutions of the equation). Green: vertex. Purple: cut with the axis OY, always at the height ' + K('c') + '.'
        });
        if (v.tab === true || v.tab === 'true') {
          h += S.tabla(['Element', 'Value'], [
            ['Open to', av > 0 ? 'top (a > 0): the vertex is a minimum' : 'below (a < 0): the vertex is a maximum'],
            ['Discriminant', K('\\Delta = ' + ft(disc)) + ' ' + (fv(disc) > 0 ? S.badge('two cuts', 'si') : fv(disc) === 0 ? S.badge('tangente', 'info') : S.badge('without cuts', 'no'))],
            ['Vertice', K('V\\left(' + ft(xvF) + ',\\; ' + ft(yvF) + '\\right)')],
            ['Axis of symmetry', K('x = ' + ft(xvF))],
            ['Cut with OY', K('(0,\\; ' + ft(c) + ')')],
            ['Cuts with OX', Q.tipo === 'ninguna' ? K('\\varnothing') : K(S.raicesTex(Q))]
          ]);
        }
        h += nota('Checks an important property: the axis of symmetry ' + K('x = -\\dfrac{b}{2a}') +
          ' always passes through the midpoint of the two cuts with the axis OX. Therefore, if you know one root and the vertex, the other root comes out unsolved.');
        return h;
      }));
  };

  /* ==================================================================
     11 · vieta
     ================================================================== */
  R.vieta = function (node) {
    S.shell(node, 'Sum and product of the roots (Cardano-Vieta)',
      'Choose the two roots with the sliders and the main coefficient <code>a</code>. The applet builds the ' +
      'equation that has them as solutions, first as <code>x² − Sx + P = 0</code> and then in its factorized form ' +
      '<code>a(x − x₁)(x − x₂) = 0</code>, and verify that the starting roots are recovered when resolving it.',
      [
        { id: 'x1', label: 'First Root x₁', type: 'range', min: -6, max: 6, step: 0.5, value: 2 },
        { id: 'x2', label: 'Second Root x₂', type: 'range', min: -6, max: 6, step: 0.5, value: 3 },
        { id: 'a', label: 'Principal coefficient a', type: 'range', min: -3, max: 3, step: 1, value: 1 },
        escenarios([
          { txt: 'roots 2 and 3', set: { x1: 2, x2: 3, a: 1 } },
          { txt: 'raíces −1 and 4', set: { x1: -1, x2: 4, a: 1 } },
          { txt: 'double root in 2', set: { x1: 2, x2: 2, a: 1 } },
          { txt: 'roots 0,5 y −3', set: { x1: 0.5, x2: -3, a: 1 } },
          { txt: 'with a = 2', set: { x1: 1, x2: -3, a: 2 } },
          { txt: 'with a = −1', set: { x1: -2, x2: 5, a: -1 } },
          { txt: 'opposed Roots', set: { x1: -3, x2: 3, a: 1 } }
        ])
      ],
      guarda(function (v) {
        var r1 = fr(v.x1, 'The Root x₁'), r2 = fr(v.x2, 'The Root x₂'), a = fr(v.a, 'The coefficient a');
        if (esCero(a)) throw Error('With a = 0 the expression ceases to be second degree: it chooses a non-zero main coefficient.');
        var Su = r1.mas(r2), Pr = r1.por(r2);
        var mon = S.pDe([Pr, Su.opuesto(), FR(1)]);          /* x² − Sx + P */
        var pol = S.pEscala(mon, a);                          /* a(x² − Sx + P) */
        var b = pol[1], c = pol[0];

        var h = S.expr('Elected Roots',
          'x_1 = ' + ft(r1) + ', \\qquad x_2 = ' + ft(r2));
        h += cad([
          fila('Suma', 'S = x_1 + x_2 = ' + ft(r1) + ' + \\left(' + ft(r2) + '\\right) = ' + ft(Su)),
          fila('Output', 'P = x_1 \\cdot x_2 = ' + ft(r1) + ' \\cdot \\left(' + ft(r2) + '\\right) = ' + ft(Pr)),
          fila('Monic equation', 'x^{2} - Sx + P = 0 \\;\\Longrightarrow\\; ' + T(mon) + ' = 0', 'eq-clave'),
          fila('Multiplying by a', T(pol) + ' = 0', 'eq-bien')
        ]);

        h += rejilla([
          tarjeta('Factorized form',
            KD(ft(a) + '\\left(x - \\left(' + ft(r1) + '\\right)\\right)\\left(x - \\left(' + ft(r2) + '\\right)\\right) = 0') +
            nota('A product is worth zero when any of its factors are nullified, and so the solutions are read directly in the parentheses.')),
          tarjeta('Form developed',
            KD(T(pol) + ' = 0') +
            nota('Here the roots are hidden: you have to solve the equation to see them.'))
        ]);

        /* comprobación: desarrollamos el producto de factores */
        var f1 = S.pDe([r1.opuesto(), FR(1)]), f2 = S.pDe([r2.opuesto(), FR(1)]);
        var desarrollo = S.pEscala(S.pMult(f1, f2), a);
        var coincide = S.pEsCero(S.pResta(desarrollo, pol));
        h += S.expr('Product development',
          ft(a) + '\\left(x - \\left(' + ft(r1) + '\\right)\\right)\\left(x - \\left(' + ft(r2) + '\\right)\\right) = ' + T(desarrollo));
        h += (coincide
          ? S.badge('development coincides with the constructed equation', 'si')
          : S.badge('development does not coincide', 'no'));

        var Q = S.solCuadratica(pol[2], b, c);
        h += cad([
          fila('Coefficients', 'a = ' + ft(pol[2]) + ',\\quad b = ' + ft(b) + ',\\quad c = ' + ft(c)),
          fila('Verification of Vieta', '-\\dfrac{b}{a} = ' + ft(b.opuesto().entre(pol[2])) +
            ' = S, \\qquad \\dfrac{c}{a} = ' + ft(c.entre(pol[2])) + ' = P', 'eq-clave'),
          fila('Solving', S.raicesTex(Q), 'eq-bien')
        ]);

        h += S.tabla(['Magnitude', 'Exact value', 'Rule'], [
          ['Sum of roots', K(ft(Su)), K('S = -\\dfrac{b}{a}')],
          ['Product of the roots', K(ft(Pr)), K('P = \\dfrac{c}{a}')],
          ['Associated Monic Equation', K(T(mon) + ' = 0'), K('x^{2} - Sx + P = 0')],
          ['Factorization', K(ft(a) + '(x - (' + ft(r1) + '))(x - (' + ft(r2) + '))'), K('a(x - x_1)(x - x_2)')]
        ]);

        var av = fv(pol[2]), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * x * x + bv * x + cv; };
        var xv = -bv / (2 * av), yv = f(xv);
        var W = ventana([fv(r1), fv(r2), xv], f, { ys: [yv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.azul, label: 'y = ' + T(pol), lx: 660, ly: 74 }],
          puntos: [
            { x: fv(r1), y: 0, col: COL.rojo, tex: 'x_1 = ' + ft(r1) },
            { x: fv(r2), y: 0, col: COL.rojo, tex: 'x_2 = ' + ft(r2) },
            { x: xv, y: yv, col: COL.verde, tex: 'V' }
          ],
          cap: 'The abscissa of the vertex is the mean of the two roots: ' + K('x_V = \\dfrac{x_1 + x_2}{2} = \\dfrac{S}{2}') +
            'which is fair ' + K('-\\dfrac{b}{2a}') + '.'
        });

        h += nota('These relationships serve two things: <b>build</b> an equation when you get its solutions ' +
          '(classic exam problem) and <b>control</b> a resolution, because if you add and multiply the roots you have ' +
          'obtained must come out exactly ' + K('-b/a') + ' and ' + K('c/a') + '.');
        return h;
      }));
  };

  /* ==================================================================
     12 · bicuadrada
     ================================================================== */
  R.bicuadrada = function (node) {
    S.shell(node, 'Bisquares: change x² = t step by step',
      'Write the coefficients of <code>ax⁴ + bx² + c = 0</code>. The applet makes the change <code>x² = t</code>, solves the ' +
      'the second-degree equation that appears and then <b> undoes the change</b> by analyzing each value of <code>t</code> by ' +
      'only positive values give two solutions, zero gives one and negative ones none.',
      [
        { id: 'a', label: 'a (coefficient of x)⁴)', type: 'text', value: '1', ancho: '6rem' },
        { id: 'b', label: 'b (coefficient of x²)', type: 'text', value: '-13', ancho: '6rem' },
        { id: 'c', label: 'c (constant term)', type: 'text', value: '36', ancho: '6rem' },
        escenarios([
          { txt: 'x⁴ − 13x² + 36 = 0', tit: 'four solutions', set: { a: '1', b: '-13', c: '36' } },
          { txt: 'x⁴ − 5x² + 4 = 0', set: { a: '1', b: '-5', c: '4' } },
          { txt: 'x⁴ − 5x² − 36 = 0', tit: 'only two solutions', set: { a: '1', b: '-5', c: '-36' } },
          { txt: 'x⁴ + 5x² + 4 = 0', tit: 'without real solutions', set: { a: '1', b: '5', c: '4' } },
          { txt: 'x⁴ − 8x² + 16 = 0', tit: 'double root in t', set: { a: '1', b: '-8', c: '16' } },
          { txt: 'x⁴ − 4x² = 0', tit: 'with t = 0', set: { a: '1', b: '-4', c: '0' } },
          { txt: '4x⁴ − 17x² + 4 = 0', set: { a: '4', b: '-17', c: '4' } },
          { txt: 'x⁴ − 3x² + 1 = 0', tit: 'irrational Roots', set: { a: '1', b: '-3', c: '1' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The coefficient b'), c = fr(v.c, 'The coefficient c');
        if (esCero(a)) throw Error('With a = 0 the equation is not bisquare: it stays in a second degree equation at x².');
        var cero = FR(0);
        var pol4 = S.pDe([c, cero, b, cero, a]);
        var polT = S.pDe([c, b, a]);
        var disc = b.por(b).menos(FR(4).por(a).por(c));

        var h = S.expr('Equation of departure', T(pol4) + ' = 0');
        h += cad([
          fila('Variable change', 'x^{2} = t \\quad\\Longrightarrow\\quad x^{4} = \\left(x^{2}\\right)^{2} = t^{2}', 'eq-clave'),
          fila('Equation in t', T(polT) + ' = 0'),
          fila('Discriminant', '\\Delta = ' + ft(b) + '^{2} - 4\\cdot' + ft(a) + '\\cdot' + ft(c) + ' = ' + ft(disc))
        ]);

        var Q = S.solCuadratica(a, b, c);
        var estado = fv(disc) > 0 ? 'dos' : (fv(disc) === 0 ? 'doble' : 'ninguna');
        h += cajasDisc(estado);

        if (Q.tipo === 'ninguna') {
          h += S.expr('Values of t', '\\varnothing');
          h += nota('If the auxiliary equation in ' + K('t') + ' there is no real solution, the bisquare cannot have it either: ' +
            'there is no real number whose square serves.');
          h += S.expr('Solution Set', '\\varnothing');
          return h;
        }

        h += S.expr('Values of t', S.raicesTex(Q).replace(/x_/g, 't_'));

        /* deshacer el cambio, raíz de t a raíz de x */
        var filas = [], sols = [];
        Q.raices.forEach(function (t, i) {
          var tv = t.val(), nom = 't_' + (i + 1) + ' = ' + t.tex();
          if (tv > 1e-12) {
            var rt = raizNTex(t, 2);
            filas.push([K(nom), K('x^{2} = ' + t.tex()), K('x = \\pm ' + rt.tex),
              S.badge('two solutions', 'si')]);
            sols.push({ tex: rt.tex, val: rt.val });
            sols.push({ tex: '-' + rt.tex, val: -rt.val });
          } else if (Math.abs(tv) <= 1e-12) {
            filas.push([K(nom), K('x^{2} = 0'), K('x = 0'), S.badge('a solution', 'info')]);
            sols.push({ tex: '0', val: 0 });
          } else {
            filas.push([K(nom), K('x^{2} = ' + t.tex()), K('\\varnothing'),
              S.badge('no real solution', 'no')]);
          }
        });
        h += S.tabla(['Value of t', 'The change is undone', 'Solutions in x', 'How many'], filas);

        sols.sort(function (u, w) { return u.val - w.val; });
        h += S.expr('Solution Set',
          sols.length ? 'x \\in \\left\\{' + sols.map(function (s) { return s.tex; }).join(',\\; ') + '\\right\\}' : '\\varnothing');
        if (sols.length) {
          h += S.kvs(sols.map(function (s) { return K('x \\approx ' + nc(s.val, 4)); }));
        }
        h += S.badge('the equation has ' + sols.length + (sols.length === 1 ? ' real Solution' : ' real Solutions'),
          sols.length ? 'si' : 'no');

        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * Math.pow(x, 4) + bv * x * x + cv; };
        var W = ventana(sols.map(function (s) { return s.val; }), f, { ys: [cv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.morado, label: 'y = ' + T(pol4), lx: 640, ly: 74 }],
          puntos: sols.map(function (s) { return { x: s.val, y: 0, col: COL.rojo, tex: nc(s.val, 3) }; }),
          cap: 'The curve of a bisquare is symmetrical with respect to the axis OY, because only even powers of ' +
            K('x') + '. That’s why solutions are always in pairs ' + K('\\pm r') + ' (Except the solution ' + K('x = 0') + ').'
        });

        h += nota('Quick Counting: Every Value <b>positive</b> of ' + K('t') + ' there are two solutions, the value ' +
          K('t = 0') + ' bring one and every value <b>negative</b> does not bring any. So a bisquare can have ' +
          '0, 1, 2, 3 or 4 real solutions, but never more than four.');
        return h;
      }));
  };

  /* ==================================================================
     13 · bipotencial
     ================================================================== */
  R.bipotencial = function (node) {
    S.shell(node, 'Bipotential Equations ax²ⁿ + bxⁿ + c = 0',
      'The bisquare is nothing more than the case <code>n = 2</code> of a much larger family. Move the slider ' +
      '<code>n</code> and observe the decisive difference: when <code>n</code> is <b>pair</b> every positive value of ' +
      '<code>t</code> two solutions and the negative ones none, whereas when <code>n</code> is <b>odd</b> each ' +
      'the value of <code>t</code>   positive or negative   gives exactly one.',
      [
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '19', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '-216', ancho: '5rem' },
        { id: 'n', label: 'Exponent n', type: 'range', min: 2, max: 5, step: 1, value: 3 },
        escenarios([
          { txt: 'x⁶ + 19x³ − 216 = 0', tit: 'n = 3', set: { a: '1', b: '19', c: '-216', n: 3 } },
          { txt: 'x⁴ − 13x² + 36 = 0', tit: 'n = 2', set: { a: '1', b: '-13', c: '36', n: 2 } },
          { txt: 'x⁶ − 9x³ + 8 = 0', set: { a: '1', b: '-9', c: '8', n: 3 } },
          { txt: 'x⁸ − 17x⁴ + 16 = 0', tit: 'n = 4', set: { a: '1', b: '-17', c: '16', n: 4 } },
          { txt: 'x¹⁰ − 33x⁵ + 32 = 0', tit: 'n = 5', set: { a: '1', b: '-33', c: '32', n: 5 } },
          { txt: 'x⁶ + 7x³ − 8 = 0', tit: 'a negative t', set: { a: '1', b: '7', c: '-8', n: 3 } },
          { txt: 'x⁸ + 5x⁴ + 4 = 0', tit: 'without solutions', set: { a: '1', b: '5', c: '4', n: 4 } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The coefficient b'), c = fr(v.c, 'The coefficient c');
        var n = Math.round(Number(String(v.n).replace(',', '.')));
        if (!(n >= 2 && n <= 5)) n = 2;
        if (esCero(a)) throw Error('With a = 0 the term of degree 2n disappears and the equation ceases to be bipotential.');

        var coef = [], i;
        for (i = 0; i <= 2 * n; i++) coef.push(FR(0));
        coef[0] = c; coef[n] = coef[n].mas(b); coef[2 * n] = coef[2 * n].mas(a);
        var polX = S.pDe(coef);
        var polT = S.pDe([c, b, a]);
        var disc = b.por(b).menos(FR(4).por(a).por(c));
        var par = (n % 2 === 0);

        var h = S.expr('Equation of departure', T(polX) + ' = 0');
        h += cad([
          fila('The Key', 'x^{' + (2 * n) + '} = \\left(x^{' + n + '}\\right)^{2}', 'eq-clave'),
          fila('Variable change', 'x^{' + n + '} = t'),
          fila('Equation in t', T(polT) + ' = 0'),
          fila('Discriminant', '\\Delta = ' + ft(disc))
        ]);
        h += cajasDisc(fv(disc) > 0 ? 'dos' : (fv(disc) === 0 ? 'doble' : 'ninguna'));

        var Q = S.solCuadratica(a, b, c);
        if (Q.tipo === 'ninguna') {
          h += S.expr('Values of t', '\\varnothing');
          h += S.expr('Solution Set', '\\varnothing');
          h += nota('No real values of ' + K('t') + ' there is nothing to undo: the original equation has no real solutions either.');
          return h;
        }
        h += S.expr('Values of t', S.raicesTex(Q).replace(/x_/g, 't_'));

        var filas = [], sols = [];
        Q.raices.forEach(function (t, k) {
          var tv = t.val(), nom = 't_' + (k + 1) + ' = ' + t.tex();
          var ec = 'x^{' + n + '} = ' + t.tex();
          if (par) {
            if (tv > 1e-12) {
              var rp = raizNTex(t, n);
              filas.push([K(nom), K(ec), K('x = \\pm ' + rp.tex), S.badge('two solutions', 'si')]);
              sols.push({ tex: rp.tex, val: rp.val });
              sols.push({ tex: '-' + rp.tex, val: -rp.val });
            } else if (Math.abs(tv) <= 1e-12) {
              filas.push([K(nom), K('x^{' + n + '} = 0'), K('x = 0'), S.badge('a solution', 'info')]);
              sols.push({ tex: '0', val: 0 });
            } else {
              filas.push([K(nom), K(ec), K('\\varnothing'),
                S.badge('n is even and an even power is never negative', 'no')]);
            }
          } else {
            var ri = raizNTex(t, n);
            filas.push([K(nom), K(ec), K('x = ' + ri.tex), S.badge('a solution', 'si')]);
            sols.push({ tex: ri.tex, val: ri.val });
          }
        });
        h += S.tabla(['Value of t', 'The change is undone', 'Solutions in x', 'How many'], filas);

        sols = sols.filter(function (s) { return isFinite(s.val); });
        sols.sort(function (u, w) { return u.val - w.val; });
        h += S.expr('Solution Set',
          sols.length ? 'x \\in \\left\\{' + sols.map(function (s) { return s.tex; }).join(',\\; ') + '\\right\\}' : '\\varnothing');
        if (sols.length) h += S.kvs(sols.map(function (s) { return K('x \\approx ' + nc(s.val, 4)); }));

        h += rejilla([
          tarjeta('If n is even', 'The Powers ' + K('x^{n}') + ' they only take values greater than or equal to zero. ' +
            'That\'s why we have to <b>discard</b> the negative values of ' + K('t') + ', and the positives give the couple ' +
            K('\\pm\\sqrt[n]{t}') + '. At most four solutions come out.',
            par ? 'ap-card-ok' : ''),
          tarjeta('If n is odd', 'The function ' + K('x^{n}') + ' it runs through all the real numbers, so ' +
            '<b>any</b> value of ' + K('t') + ' is useful and gives a single solution ' + K('x = \\sqrt[n]{t}') +
            '. At most two solutions come out.',
            par ? '' : 'ap-card-ok')
        ]);

        var av = fv(a), bv = fv(b), cv = fv(c);
        var f = function (x) { return av * Math.pow(x, 2 * n) + bv * Math.pow(x, n) + cv; };
        var W = ventana(sols.map(function (s) { return s.val; }), f, { ys: [cv] });
        h += S.ejes({
          xmin: W.xmin, xmax: W.xmax, ymin: W.ymin, ymax: W.ymax, W: 1000, H: 540,
          curvas: [{ f: f, col: COL.morado, label: 'y = ' + T(polX), lx: 620, ly: 74 }],
          puntos: sols.map(function (s) { return { x: s.val, y: 0, col: COL.rojo, tex: nc(s.val, 3) }; }),
          cap: 'The cuts with the OX axis are the real solutions. With ' + K('n') + ' the curve is symmetrical with respect to ' +
            'the OY axis; with ' + K('n') + ' this symmetry disappears.'
        });
        return h;
      }));
  };

  /* ==================================================================
     14 · cambioAuxiliar
     ================================================================== */
  var TIPOS = [
    { value: 'pol', label: 'Change t = g(x), with g a polynomial' },
    { value: 'raiz', label: 'Change t = √x' },
    { value: 'exp', label: 'Change t = kˣ (exponential)' }
  ];

  R.cambioAuxiliar = function (node) {
    S.shell(node, 'Other variable changes',
      'The change of variable is not a trick unique to bisquares: as long as an equation has the form ' +
      '<code>a·[algo]² + b·[algo] + c = 0</code>, this “something” can be called <code>t</code>. Choose the exchange rate, ' +
      'adjusts the coefficients and checks how the complicated equation becomes a second-degree one.',
      [
        { id: 'tipo', label: 'Exchange rate', type: 'select', options: TIPOS, value: 'pol' },
        { id: 'a', label: 'a', type: 'text', value: '1', ancho: '5rem' },
        { id: 'b', label: 'b', type: 'text', value: '-2', ancho: '5rem' },
        { id: 'c', label: 'c', type: 'text', value: '-8', ancho: '5rem' },
        { id: 'g', label: 'Expression g(x) (only for the first type)', type: 'text', value: 'x^2-3x', ancho: '14rem' },
        { id: 'k', label: 'Base k (only for exponential type)', type: 'text', value: '2', ancho: '6rem' },
        escenarios([
          { txt: '(x²−3x)² − 2(x²−3x) − 8 = 0', set: { tipo: 'pol', a: '1', b: '-2', c: '-8', g: 'x^2-3x' } },
          { txt: '(x²+x)² − 8(x²+x) + 12 = 0', set: { tipo: 'pol', a: '1', b: '-8', c: '12', g: 'x^2+x' } },
          { txt: '(x−1)² − 5(x−1) + 6 = 0', set: { tipo: 'pol', a: '1', b: '-5', c: '6', g: 'x-1' } },
          { txt: 'x − 5√x + 6 = 0', set: { tipo: 'raiz', a: '1', b: '-5', c: '6' } },
          { txt: 'x − √x − 6 = 0', tit: 'a negative root is discarded', set: { tipo: 'raiz', a: '1', b: '-1', c: '-6' } },
          { txt: '2²ˣ − 5·2ˣ + 4 = 0', set: { tipo: 'exp', a: '1', b: '-5', c: '4', k: '2' } },
          { txt: '3²ˣ − 4·3ˣ + 3 = 0', set: { tipo: 'exp', a: '1', b: '-4', c: '3', k: '3' } },
          { txt: '2²ˣ + 2ˣ − 6 = 0', tit: 'with a negative t', set: { tipo: 'exp', a: '1', b: '1', c: '-6', k: '2' } }
        ])
      ],
      guarda(function (v) {
        var a = fr(v.a, 'The coefficient a'), b = fr(v.b, 'The coefficient b'), c = fr(v.c, 'The coefficient c');
        if (esCero(a)) throw Error('With a = 0 there is no second degree equation left in t: the variable change loses its grace.');
        var tipo = String(v.tipo || 'pol');
        var polT = S.pDe([c, b, a]);
        var Q = S.solCuadratica(a, b, c);
        var h = '';

        /* ---- enunciado y descripción del cambio ---- */
        var G = null, tex0 = '', texT = 't';
        if (tipo === 'pol') {
          G = S.parsePol(String(v.g || 'x'), 'x', 'The expression g(x)');
          if (S.pGrado(G) < 1) throw Error('The expression g(x) has to depend on x: test with x^2-3x or with x-1.');
          var gp = '\\left(' + T(G) + '\\right)';
          tex0 = ft(a) + gp + '^{2} + \\left(' + ft(b) + '\\right)' + gp + ' + \\left(' + ft(c) + '\\right) = 0';
          texT = 'g(x) = ' + T(G);
        } else if (tipo === 'raiz') {
          tex0 = ft(a) + 'x + \\left(' + ft(b) + '\\right)\\sqrt{x} + \\left(' + ft(c) + '\\right) = 0';
          texT = '\\sqrt{x}';
        } else {
          var kb = fr(v.k, 'The base k');
          if (!(fv(kb) > 0) || fv(kb) === 1) throw Error('The basis of an exponential must be a positive number other than 1.');
          tex0 = ft(a) + ft(kb) + '^{2x} + \\left(' + ft(b) + '\\right)' + ft(kb) + '^{x} + \\left(' + ft(c) + '\\right) = 0';
          texT = ft(kb) + '^{x}';
        }

        h += S.expr('Equation of departure', tex0);
        h += cad([
          fila('Variable change', 't = ' + texT, 'eq-clave'),
          fila('The auxiliary equation', T(polT) + ' = 0'),
          fila('Solutions in t', Q.tipo === 'ninguna' ? '\\varnothing' : S.raicesTex(Q).replace(/x_/g, 't_'), 'eq-bien')
        ]);

        if (Q.tipo === 'ninguna') {
          h += S.expr('Solution Set', '\\varnothing');
          h += nota('The auxiliary equation has no real solutions, so there is no change to undo.');
          return h;
        }

        /* ---- deshacer el cambio ---- */
        var filas = [], sols = [], descartes = 0;
        Q.raices.forEach(function (t, i) {
          var nom = 't_' + (i + 1) + ' = ' + t.tex(), tv = t.val();
          if (tipo === 'pol') {
            if (!t.esRacional()) {
              filas.push([K(nom), K(T(G) + ' = ' + t.tex()),
                'Solve this equation with the general formula: the root is irrational.', S.badge('irrational Case', 'info')]);
              return;
            }
            var ec = S.pResta(G, S.pDe([t.frac()]));
            var P = S.solPolinomica(ec);
            if (!P.raices.length) {
              filas.push([K(nom), K(T(G) + ' = ' + t.tex()), K('\\varnothing'), S.badge('no solution', 'no')]);
              descartes++;
              return;
            }
            var lst = P.raices.map(function (r) {
              var tx = r.raiz ? r.raiz.tex(true) : r.irr.tex();
              var vl = r.raiz ? r.raiz.val() : r.irr.val();
              sols.push({ tex: tx, val: vl });
              return tx;
            });
            filas.push([K(nom), K(T(ec) + ' = 0'), K('x = ' + lst.join(',\\; ')),
              S.badge(lst.length === 1 ? 'a solution' : lst.length + ' solutions', 'si')]);
          } else if (tipo === 'raiz') {
            if (tv < -1e-12) {
              filas.push([K(nom), K('\\sqrt{x} = ' + t.tex()),
                K('\\varnothing'), S.badge('a square root is never negative', 'no')]);
              descartes++;
              return;
            }
            var x2 = t.esRacional() ? t.frac().por(t.frac()) : null;
            var tx2 = x2 ? ft(x2) : nc(tv * tv, 4);
            sols.push({ tex: tx2, val: tv * tv });
            filas.push([K(nom), K('\\sqrt{x} = ' + t.tex()), K('x = \\left(' + t.tex() + '\\right)^{2} = ' + tx2),
              S.badge('a solution', 'si')]);
          } else {
            var base = fv(fr(v.k, 'The base k'));
            if (tv <= 1e-12) {
              filas.push([K(nom), K(texT + ' = ' + t.tex()), K('\\varnothing'),
                S.badge('an exponential is always positive', 'no')]);
              descartes++;
              return;
            }
            var e = logExacto(tv, base);
            var xtex = (e !== null) ? String(e) : '\\log_{' + ft(fr(v.k, 'The base k')) + '}\\left(' + t.tex() + '\\right)';
            var xval = Math.log(tv) / Math.log(base);
            sols.push({ tex: xtex, val: xval });
            filas.push([K(nom), K(texT + ' = ' + t.tex()),
              K('x = ' + xtex) + (e !== null ? '' : ' ' + K('\\approx ' + nc(xval, 4))),
              S.badge('a solution', 'si')]);
          }
        });
        h += S.tabla(['Value of t', 'Equation when undoing change', 'Solutions in x', 'Result'], filas);

        sols = sols.filter(function (s) { return isFinite(s.val); });
        sols.sort(function (u, w) { return u.val - w.val; });
        h += S.expr('Solution Set',
          sols.length ? 'x \\in \\left\\{' + sols.map(function (s) { return s.tex; }).join(',\\; ') + '\\right\\}' : '\\varnothing');
        if (sols.length) h += S.kvs(sols.map(function (s) { return K('x \\approx ' + nc(s.val, 4)); }));
        if (descartes > 0) {
          h += S.badge('they have been disposing ' + descartes + (descartes === 1 ? ' value of t' : ' values of t') + ' because they are not admissible', 'info');
        }

        h += nota('The recipe is always the same at three times: <b>1)</b> recognize the repeated expression raised to ' +
          'square and baptize it as ' + K('t') + ';<b></b> solve the second degree equation in ' + K('t') + '; ' +
          '<b>3)</b> undo the change for each value obtained, <b>checking if it is admissible</b> ' +
          '(Square roots cannot be negative and exponential roots cannot be.)');
        return h;
      }));
  };

  S.extraA = true;
  if (S.monta) S.monta();
})();
