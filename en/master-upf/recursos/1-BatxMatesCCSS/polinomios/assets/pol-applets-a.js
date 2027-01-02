/* =====================================================================
   pol-applets-a.js · Tema 2 «Polinomios y fracciones algebraicas»
   1.º Bachillerato · Matemáticas Aplicadas a las CCSS
   Ruta: 1-BatxMatesCCSS/polinomios/assets/pol-applets-a.js

   MÓDULO A · apartados 2.1 a 2.3
     2.1 Términos, grado y valor numérico
         anatomiaPol · valorHorner · graficaValor · igualdadPol · modeloPol
     2.2 Suma, resta y multiplicación
         sumaRestaPol · productoCruzado · notablesPol · cuadradoGeom ·
         trianguloPascal
     2.3 División de polinomios
         divisionLargaPaso · divisionMonomio · pruebaDivision

   Depende del núcleo window.POL (assets/pol-applets.js). Sin librerías
   externas, sin OJS, sin CDN: solo JS de navegador.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.POL;
  if (!S) { console.error('[polynomials] missing pol-applets.js'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, P = S.parsePol, T = S.pTex, TP = S.pTexPar;
  var F = S.Frac, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Monomio suelto en LaTeX, con su propio signo: coef · x^grado */
  function monoTex(c, g, v) {
    v = v || 'x';
    if (c.n === 0n) return '0';
    var neg = c.n < 0n;
    var abs = neg ? c.opuesto() : c;
    var uno = (abs.n === 1n && abs.d === 1n);
    var cuerpo = (g > 0 && uno) ? '' : abs.tex(true);
    var pot = g === 0 ? '' : (g === 1 ? v : v + '^{' + g + '}');
    return (neg ? '-' : '') + cuerpo + pot;
  }

  /* Lista de términos no nulos, de mayor a menor grado */
  function terminos(p) {
    var L = [];
    for (var i = p.length - 1; i >= 0; i--) if (p[i].n !== 0n) L.push({ g: i, c: p[i] });
    return L;
  }

  /* Coeficiente de grado g (Frac), tanto si el hueco existe como si no */
  function coef(p, g) { return (g < p.length && p[g]) ? p[g] : new F(0); }

  /* Nombre según el número de términos */
  function nombrePorTerminos(n) {
    if (n === 0) return 'zero polynomial';
    if (n === 1) return 'monomial';
    if (n === 2) return 'binomial';
    if (n === 3) return 'trinomial';
    if (n === 4) return 'four-term polynomial';
    return 'polynomial of ' + n + ' terms';
  }

  /* Número combinatorio (n sobre k) con enteros pequeños */
  function comb(n, k) {
    var r = 1;
    for (var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }

  /* Potencia entera de una letra en LaTeX: a^3, a, «» */
  function letraPot(l, e) {
    if (e === 0) return '';
    if (e === 1) return l;
    return l + '^{' + e + '}';
  }

  /* Límites verticales razonables para dibujar un polinomio */
  function rangoY(p, xmin, xmax, extra) {
    var lo = Infinity, hi = -Infinity, i, y;
    for (i = 0; i <= 240; i++) {
      y = S.pEvalNum(p, xmin + (xmax - xmin) * i / 240);
      if (!Number.isFinite(y)) continue;
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) { lo = -1; hi = 1; }
    if (lo > 0) lo = 0;
    if (hi < 0) hi = 0;
    if (extra !== undefined && Number.isFinite(extra)) {
      lo = Math.min(lo, extra);
      hi = Math.max(hi, extra);
    }
    /* recorte para que la curva no aplaste la escala */
    var tope = 120;
    lo = Math.max(lo, -tope); hi = Math.min(hi, tope);
    var pad = Math.max(1, (hi - lo) * 0.14);
    lo = Math.floor(lo - pad); hi = Math.ceil(hi + pad);
    if (hi - lo < 4) { lo -= 2; hi += 2; }
    return { lo: lo, hi: hi };
  }

  /* ==================================================================
     2.1 · TÉRMINOS, GRADO Y VALOR NUMÉRICO
     ================================================================== */

  /* ---------------- 1 · anatomiaPol ------------------------------- */
  R.anatomiaPol = function (node) {
    S.shell(node, 'Anatomy of a polynomial',
      'Write the polynomial with <code>^</code> for exponents and without spaces: <code>1-7x^3+4x+8x^4+6x^5</code>. ' +
      'It also accepts products such as <code>2x(x-1)^2</code>, fractional coefficients (<code>x/2+3</code>) and decimals (<code>0.5x^2</code>). ' +
      'The applet sorts the polynomial, combines like terms and analyzes each part.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '1-7x^3+4x+8x^4+6x^5', ancho: '26rem' },
      { id: 'tab', type: 'check', label: 'Show the coefficient table', value: true },
      {
        type: 'presets', list: [
          { label: '1−7x³+4x+8x⁴+6x⁵', title: 'Out of order and with no x² term', apply: function (c) { c.p.value = '1-7x^3+4x+8x^4+6x^5'; } },
          { label: '7x³−4x²+1+8x−5x⁴', title: 'The same polynomial, out of order', apply: function (c) { c.p.value = '7x^3-4x^2+1+8x-5x^4'; } },
          { label: '4x⁶−2x⁴−3x²−2x+1', title: 'In order but incomplete', apply: function (c) { c.p.value = '4x^6-2x^4-3x^2-2x+1'; } },
          { label: 'x³−4x²+5x−2', title: 'Monic and complete', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; } },
          { label: '7x³−6x³+4x²', title: 'Like terms must be combined', apply: function (c) { c.p.value = '4x^5-2x^4+7x^3-6x^3+4x^2'; } },
          { label: '−5', title: 'Constant polynomial', apply: function (c) { c.p.value = '-5'; } },
          { label: 'x−x', title: 'Zero polynomial', apply: function (c) { c.p.value = 'x-x'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the polynomial P(x)');
        var nulo = S.pEsCero(p);
        var g = S.pGrado(p);
        var L = terminos(p);
        var h = S.expr('In standard form', T(p) + (nulo ? '\\quad\\text{(zero polynomial)}' : ''));

        h += S.terminosHTML(p);

        var completo = true;
        if (!nulo) for (var i = 0; i <= g; i++) if (coef(p, i).n === 0n) completo = false;
        var monico = !nulo && S.pLider(p).n === 1n && S.pLider(p).d === 1n;

        h += S.kvs([
          'Degree: <b>' + S.pGradoTxt(p) + '</b>',
          'Leading coefficient: <b>' + (nulo ? '—' : K(S.pLider(p).tex(true))) + '</b>',
          'Constant term: <b>' + K(S.pIndep(p).tex(true)) + '</b>',
          'Non-null terms: <b>' + L.length + '</b> (' + nombrePorTerminos(L.length) + ')',
          'Monic: ' + S.badge(monico ? 'yes' : 'no', monico ? 'si' : 'no'),
          'Complete: ' + S.badge(nulo ? 'not applicable' : (completo ? 'yes' : 'no'), completo && !nulo ? 'si' : 'info')
        ]);

        if (v.tab && !nulo) {
          var cab = ['Coefficient'], fila1 = ['Value'], fila2 = ['Term'];
          for (var k = g; k >= 0; k--) {
            cab.push(K('a_{' + k + '}'));
            fila1.push(K(coef(p, k).tex(true)));
            fila2.push(coef(p, k).n === 0n ? '<span class="ap-cif-mudo">does not appear</span>' : K(monoTex(coef(p, k), k)));
          }
          h += S.tabla(cab, [fila1, fila2]);
          h += '<div class="mx-info">The subscript of the coefficient always coincides with the exponent of the accompanying $x$: ' +
            '$a_k$ goes with $x^k$. When a coefficient is $0$ the term is not written, but the place is still there.</div>';
        }

        h += S.paso(1, 'We <b>combine</b> like terms (those of the same degree) by factoring out the power: ' +
          '$7x^3 - 6x^3 = (7-6)x^3 = x^3$.');
        h += S.paso(2, 'We <b>order</b> the powers from highest to lowest. The commutative property of addition guarantees that the polynomial does not change, ' +
          'but this way the degree and the leading coefficient can be read at a glance.', 'ap-paso-clave');
        h += S.paso(3, nulo
          ? 'All the coefficients are $0$: it is the <b>zero polynomial</b> $0(x)$, the only one that is not assigned a degree.'
          : (g === 0
            ? 'Only the constant term remains, so the degree is $0$: the polynomials of degree zero are the nonzero real numbers.'
            : 'The greatest exponent with non-zero coefficient is $' + g + '$, so $\\text{degree}(P) = ' + g +
            '$ and the leading coefficient is $' + S.pLider(p).tex(true) + '$, which can never be zero.'), 'ap-paso-clave');
        return h;
      });
  };

  /* ---------------- 2 · valorHorner ------------------------------- */
  R.valorHorner = function (node) {
    S.shell(node, 'Value of a polynomial: direct substitution and Horner',
      'Enter the polynomial with <code>^</code> (e.g. <code>3x^4-5x^2+2x-7</code>) and the value of the variable as an integer or a fraction: ' +
      '<code>2</code>, <code>-3</code>, <code>1/2</code>. The applet calculates $P(a)$ in both ways and compares the number of operations.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '3x^4-5x^2+2x-7', ancho: '24rem' },
      { id: 'a', type: 'text', label: 'Value of x', value: '2', ancho: '9rem' },
      { id: 'dir', type: 'check', label: 'Show the direct substitution', value: true },
      {
        type: 'presets', list: [
          { label: '3x⁴−5x²+2x−7 in x=2', apply: function (c) { c.p.value = '3x^4-5x^2+2x-7'; c.a.value = '2'; } },
          { label: 'x³−4x²+5x−2 in x=1', title: 'The result is 0: x=1 is a root', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = '1'; } },
          { label: '4y³−3y+7 at −1', apply: function (c) { c.p.value = '4x^3-3x+7'; c.a.value = '-1'; } },
          { label: '4x²−1 in x=1/2', title: 'Fractional value, exact calculation', apply: function (c) { c.p.value = '4x^2-1'; c.a.value = '1/2'; } },
          { label: '3x⁴+x²/5−2 in x=5', apply: function (c) { c.p.value = '3x^4+x^2/5-2'; c.a.value = '5'; } },
          { label: 'x⁶−1 in x=−2', apply: function (c) { c.p.value = 'x^6-1'; c.a.value = '-2'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the polynomial P(x)');
        var a = S.fraccionTxt(v.a, 'The value of x');
        var g = Math.max(0, S.pGrado(p) === -Infinity ? 0 : S.pGrado(p));
        var E = S.pEval(p, a);
        var at = a.tex(true);

        var h = S.resultado(K(E.valor.tex(true)), 'numerical value $P(' + at + ')$');

        /* sustitución directa */
        if (v.dir) {
          var trozos = [], sum = new F(0), pot = new F(1), potencias = [];
          for (var i = 0; i <= g; i++) {
            potencias.push(pot);
            pot = pot.por(a);
          }
          for (var k = g; k >= 0; k--) {
            var c = coef(p, k);
            if (c.n === 0n) continue;
            var val = c.por(potencias[k]);
            sum = sum.mas(val);
            trozos.push({ k: k, c: c, pot: potencias[k], val: val });
          }
          var izq = trozos.map(function (t) {
            return t.c.tex(true) + (t.k === 0 ? '' : ' \\cdot \\left(' + at + '\\right)^{' + t.k + '}');
          }).join(' + ') || '0';
          var der = trozos.map(function (t) { return t.val.tex(true); }).join(' + ') || '0';
          h += S.expr('Direct substitution', 'P\\left(' + at + '\\right) = ' + izq + ' = ' + der + ' = ' + sum.tex(true));
        }

        /* Horner */
        var cab = ['Coefficients'], filaC = ['of $P$'], filaH = ['running total'];
        for (var j = g; j >= 0; j--) { cab.push(K('a_{' + j + '}')); filaC.push(K(coef(p, j).tex(true))); }
        E.pasos.forEach(function (x) { filaH.push(K(x.tex(true))); });
        h += S.tabla(cab, [filaC, filaH]);

        var lista = E.pasos, det = '';
        for (var m = 1; m < lista.length; m++) {
          var ck = coef(p, g - m), neg = ck.n < 0n;
          det += (m > 1 ? '<br>' : '') + '$' + lista[m - 1].tex(true) + ' \\cdot ' + (a.n < 0n ? '\\left(' + at + '\\right)' : at) +
            (neg ? ' - ' + ck.opuesto().tex(true) : ' + ' + ck.tex(true)) + ' = ' + lista[m].tex(true) + '$';
        }
        h += S.paso(1, 'The running total starts with the leading coefficient $' + coef(p, g).tex(true) +
          '$ and in each box we <b>multiply by $' + at + '$ and add the next coefficient</b>:' +
          (det ? '<br>' + det : ''), 'ap-paso-clave');
        h += S.paso(2, 'The last running total is the value: $P(' + at + ') = ' + E.valor.tex(true) + '$.');
        h += S.paso(3, 'Why it works: just factor out $x$ repeatedly,' +
          KD('P(x) = \\Bigl(\\cdots\\bigl((a_n x + a_{n-1})x + a_{n-2}\\bigr)x + \\cdots\\Bigr)x + a_0,') +
          'and that nested form is exactly the chain of multiplications and additions in the table.');

        h += S.kvs([
          'Degree: <b>' + g + '</b>',
          'Direct substitution: <b>' + (2 * g - 1 > 0 ? 2 * g - 1 : g) + '</b> multiplications (approx.) and <b>' + g + '</b> additions',
          'Horner: <b>' + g + '</b> multiplications and <b>' + g + '</b> additions',
          E.valor.n === 0n ? 'Since $P(' + at + ') = 0$, the number ' + K(at) + ' is a <b>root</b> of $P$' : 'It is not a root: the value is not zero'
        ]);
        h += '<div class="mx-info">Both methods give the same number, as they must: the value does not depend on the method. ' +
          'The advantage of Horner\'s method is that you never have to compute large powers, so there are fewer errors and the calculation is shorter.</div>';
        return h;
      });
  };

  /* ---------------- 3 · graficaValor ------------------------------ */
  R.graficaValor = function (node) {
    S.shell(node, 'The value of a polynomial on the graph',
      'Enter the polynomial (e.g. <code>x^3-4x^2+5x-2</code>) and move the slider for $a$. ' +
      'The applet draws the curve $y = P(x)$ and marks the point $\\left(a, P(a)\\right)$: the height of the point <b>is</b> the value of the polynomial.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^3-4x^2+5x-2', ancho: '22rem' },
      { id: 'a', type: 'range', label: 'a', value: 2, min: -4, max: 4, step: 0.5 },
      { id: 'lim', type: 'number', label: 'x from −L to L', value: 4, min: 2, max: 10 },
      {
        type: 'presets', list: [
          { label: 'x³−4x²+5x−2', title: 'It has roots in 1 and 2', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = 2; c.lim.value = 4; } },
          { label: 'x²−4', apply: function (c) { c.p.value = 'x^2-4'; c.a.value = -2; c.lim.value = 4; } },
          { label: 'x²+1', title: 'Does not cross the axis: no real roots', apply: function (c) { c.p.value = 'x^2+1'; c.a.value = 0; c.lim.value = 3; } },
          { label: '−x²+6x−5', apply: function (c) { c.p.value = '-x^2+6x-5'; c.a.value = 3; c.lim.value = 6; } },
          { label: 'x⁴−5x²+4', apply: function (c) { c.p.value = 'x^4-5x^2+4'; c.a.value = 1.5; c.lim.value = 3; } },
          { label: '2x+3', title: 'Degree 1: a straight line', apply: function (c) { c.p.value = '2x+3'; c.a.value = -1.5; c.lim.value = 4; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the polynomial P(x)');
        var L = S.entero(v.lim, 2, 10, 'The limit L');
        var a = S.real(v.a, -L, L, 'The value of a');
        var ya = S.pEvalNum(p, a);
        var Ex = S.pEval(p, new F(Math.round(a * 2), 2));
        var rg = rangoY(p, -L, L, ya);

        var fig = S.ejes({
          xmin: -L, xmax: L, ymin: rg.lo, ymax: rg.hi, W: 1000, H: 560,
          curvas: [{ f: function (x) { return S.pEvalNum(p, x); }, col: COL.azul, label: 'y = P(x)', lx: 700, ly: 70 }],
          puntos: [{ x: a, y: Math.max(rg.lo, Math.min(rg.hi, ya)), col: COL.rojo, tex: 'P(' + S.kf(a, 2) + ') = ' + S.kf(ya, 3) }],
          label: 'Graph of P(x) with numerical value marked',
          cap: 'Each value of the polynomial is the height of the curve over the point $x = a$. Where the curve crosses the horizontal axis the value is zero: that is where the roots are.'
        });

        var h = S.resultado(K(S.kf(ya, 4)), 'height of the curve in $x = ' + S.kf(a, 2) + '$');
        h += fig;
        h += S.kvs([
          '$P(' + S.kf(a, 2) + ') = ' + Ex.valor.tex(true) + '$ (exact value)',
          'Sign: ' + S.badge(ya > 1e-9 ? 'positive' : (ya < -1e-9 ? 'negative' : 'zero'), ya === 0 ? 'si' : 'info'),
          'Degree of polynomial: <b>' + S.pGradoTxt(p) + '</b>',
          'Constant term $P(0) = ' + S.pIndep(p).tex(true) + '$'
        ]);
        h += '<div class="mx-info">Note two facts that will be used throughout the unit: the constant term is always $P(0)$, ' +
          'and the points where the graph intersects the horizontal axis are exactly the values of $x$ with $P(x) = 0$.</div>';
        return h;
      });
  };

  /* ---------------- 4 · igualdadPol ------------------------------- */
  R.igualdadPol = function (node) {
    S.shell(node, 'Equality of polynomials',
      'Enter two polynomials (parentheses and products are allowed: <code>(x-1)(x+1)</code>) and the applet compares their coefficients one by one. ' +
      'Two polynomials are equal when <b>all</b> coefficients of the same degree match.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '7x^3-5x^4-4x^2+8x+1', ancho: '20rem' },
      { id: 'q', type: 'text', label: 'Polynomial Q(x)', value: '7x^3-4x^2+1+8x-5x^4', ancho: '20rem' },
      {
        type: 'presets', list: [
          { label: 'Unordered vs. ordered', apply: function (c) { c.p.value = '7x^3-5x^4-4x^2+8x+1'; c.q.value = '7x^3-4x^2+1+8x-5x^4'; } },
          { label: 'x²−1 vs (x−1)(x+1)', apply: function (c) { c.p.value = 'x^2-1'; c.q.value = '(x-1)(x+1)'; } },
          { label: '(x+3)² vs x²+9', title: 'Classic mistake', apply: function (c) { c.p.value = '(x+3)^2'; c.q.value = 'x^2+9'; } },
          { label: '(x+3)² vs x²+6x+9', apply: function (c) { c.p.value = '(x+3)^2'; c.q.value = 'x^2+6x+9'; } },
          { label: 'x/2+3 vs 0.5x+3', apply: function (c) { c.p.value = 'x/2+3'; c.q.value = '0.5x+3'; } },
          { label: 'x³−x vs x(x−1)(x+1)', apply: function (c) { c.p.value = 'x^3-x'; c.q.value = 'x(x-1)(x+1)'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the polynomial P(x)');
        var q = P(v.q, 'x', 'the polynomial Q(x)');
        var g = Math.max(S.pGrado(p) === -Infinity ? 0 : S.pGrado(p), S.pGrado(q) === -Infinity ? 0 : S.pGrado(q));
        var iguales = S.pIgual(p, q);

        var h = S.expr('P(x)', T(p)) + S.expr('Q(x)', T(q));
        var filas = [];
        for (var k = g; k >= 0; k--) {
          var cp = coef(p, k), cq = coef(q, k), ok = cp.cmp(cq) === 0;
          filas.push({
            clase: ok ? '' : 'ap-ko',
            celdas: [K('x^{' + k + '}'), K(cp.tex(true)), K(cq.tex(true)),
              S.badge(ok ? 'they match' : 'differ', ok ? 'si' : 'no')]
          });
        }
        h += S.tabla(['Degree', 'Coefficient of P', 'Coefficient of Q', 'Equal?'], filas);

        var vals = [];
        [-2, -1, 0, 1, 2].forEach(function (x) {
          var A = S.pEval(p, new F(x)).valor, B = S.pEval(q, new F(x)).valor;
          vals.push({ celdas: [K(String(x)), K(A.tex(true)), K(B.tex(true)), S.badge(A.cmp(B) === 0 ? 'yes' : 'no', A.cmp(B) === 0 ? 'si' : 'no')] });
        });
        h += S.tabla(['$x$', '$P(x)$', '$Q(x)$', 'Does it match the value?'], vals);

        h += '<div class="' + (iguales ? 'ap-card ap-card-ok' : 'ap-card ap-card-ko') + '">' +
          '<span class="ap-card-tit">' + (iguales ? 'They are the same polynomial' : 'They are not the same polynomial') + '</span>' +
          (iguales
            ? 'All coefficients of the same degree match, so $P(x) = Q(x)$ and take the same numerical value for any $x$. ' +
            'Writing the terms in another order does not change the polynomial.'
            : 'There is at least one degree where the coefficients do not match. One value of $x$ where the values differ is enough to show that $P \\neq Q$.') +
          '</div>';
        h += S.paso(1, 'The <b> equality of polynomials</b> is checked coefficient by coefficient, not by testing values: ' +
          'two different polynomials can coincide on a few points.', 'ap-paso-clave');
        h += S.paso(2, 'The subtraction settles it at once: $P(x) - Q(x) = ' + T(S.pResta(p, q)) + '$, which is the zero polynomial ' +
          (iguales ? 'yes' : 'no') + '.');
        return h;
      });
  };

  /* ---------------- 5 · modeloPol --------------------------------- */
  R.modeloPol = function (node) {
    var MODELOS = {
      coste: {
        txt: '0.5x^2+8x+120', nombre: 'Total cost of production x units',
        ud: '€', min: 0, max: 40,
        expl: 'The constant term $120$ is the <b>fixed cost</b> (rent, insurance): it is paid even if nothing is produced, and it equals $C(0)$. ' +
          'The term $8x$ is the proportional variable cost and the term $0.5x^2$ reflects that producing more makes each extra unit more expensive.'
      },
      ingreso: {
        txt: '30x-0.1x^2', nombre: 'Revenue when selling x units',
        ud: '€', min: 0, max: 40,
        expl: 'If the price drops as more units are sold, revenue is no longer proportional: the term $-0.1x^2$ appears. ' +
          'Since $I(0) = 0$, the polynomial has no constant term.'
      },
      beneficio: {
        txt: '30x-0.1x^2-(0.5x^2+8x+120)', nombre: 'Profit = revenue − cost',
        ud: '€', min: 0, max: 40,
        expl: 'Profit is obtained by <b>subtracting polynomials</b>: $B(x) = I(x) - C(x)$. With few units it is negative (the fixed costs are not covered), ' +
          'between about $7$ and $30$ units it is positive and, if too much is produced, it becomes negative again because the cost grows faster than the income.'
      },
      area: {
        txt: '(x+4)(x+2)', nombre: 'Area of a rectangle of sides x+4 and x+2',
        ud: 'cm²', min: 0, max: 20,
        expl: 'Multiplying the two binomials gives $x^2 + 6x + 8$: degree 2 is consistent with an area being a product of two lengths.'
      },
      caja: {
        txt: 'x(20-2x)(12-2x)', nombre: 'Volume of a box without a lid (20 × 12 cardboard with corner squares of side x)',
        ud: 'cm³', min: 0, max: 6,
        expl: 'Cutting squares of side $x$ at the corners and folding up the flaps, the base measures $20-2x$ by $12-2x$ and the height is $x$. ' +
          'The volume is a degree-3 polynomial, and it only makes sense for $0 < x < 6$.'
      }
    };
    S.shell(node, 'Polynomials that model situations',
      'Choose a model and the number of units (or the measurement) and the applet expands the polynomial, calculates its value and interprets it. ' +
      'The value of $x$ is entered as an integer or a decimal: <code>12</code>, <code>3.5</code>.',
      [{
        id: 'm', type: 'select', label: 'Model', value: 'coste', options: [
          { value: 'coste', label: 'Total cost C(x)' },
          { value: 'ingreso', label: 'Revenue I(x)' },
          { value: 'beneficio', label: 'Profit B(x)' },
          { value: 'area', label: 'Area of a rectangle' },
          { value: 'caja', label: 'Volume of a box' }
        ]
      },
      { id: 'x', type: 'text', label: 'Value of x', value: '12', ancho: '9rem' },
      {
        type: 'presets', list: [
          { label: 'Cost of 12 units', apply: function (c) { c.m.value = 'coste'; c.x.value = '12'; } },
          { label: 'Fixed cost (x=0)', apply: function (c) { c.m.value = 'coste'; c.x.value = '0'; } },
          { label: 'Revenue for 30 units', apply: function (c) { c.m.value = 'ingreso'; c.x.value = '30'; } },
          { label: 'Profit with 5 units', title: 'Comes out negative', apply: function (c) { c.m.value = 'beneficio'; c.x.value = '5'; } },
          { label: 'Profit with 20 units', apply: function (c) { c.m.value = 'beneficio'; c.x.value = '20'; } },
          { label: 'Area with x=3', apply: function (c) { c.m.value = 'area'; c.x.value = '3'; } },
          { label: 'Box with x=2', apply: function (c) { c.m.value = 'caja'; c.x.value = '2'; } }
        ]
      }],
      function (v) {
        var M = MODELOS[v.m] || MODELOS.coste;
        var p = P(M.txt, 'x', 'the Model');
        /* admitimos decimales con coma (o punto) y también fracciones a/b */
        var bruto = String(v.x).trim().replace(/\s/g, '').replace('.', ',');
        var x;
        var md = /^([+-]?)(\d+),(\d+)$/.exec(bruto);
        if (md) {
          x = new F(Number(md[2] + md[3]), Math.pow(10, md[3].length));
          if (md[1] === '-') x = x.opuesto();
        } else {
          x = S.fraccionTxt(v.x, 'The value of x');
        }
        if (x.val() < M.min || x.val() > M.max)
          throw Error('In this model the value of x makes sense between ' + M.min + ' and ' + M.max + '. Try another number.');
        var E = S.pEval(p, x);
        var h = S.expr(M.nombre, 'P(x) = ' + T(p));
        h += S.resultado(K(E.valor.tex(true)) + ' ' + M.ud, 'value for $x = ' + x.tex(true) + '$');
        h += '<div class="mx-info">' + M.expl + '</div>';

        var filas = [];
        var paso = (M.max - M.min) / 5;
        for (var i = 0; i <= 5; i++) {
          var xi = new F(Math.round((M.min + i * paso) * 2), 2);
          filas.push({ celdas: [K(xi.tex(true)), K(S.pEval(p, xi).valor.tex(true))] });
        }
        h += S.tabla(['$x$', 'value of the model (' + M.ud + ')'], filas);
        h += S.kvs([
          'Degree: <b>' + S.pGradoTxt(p) + '</b>',
          'Leading coefficient: <b>' + K(S.pLider(p).tex(true)) + '</b>',
          'Constant term: <b>' + K(S.pIndep(p).tex(true)) + '</b> (value at $x = 0$)'
        ]);
        h += S.paso(1, 'Modeling means translating the problem statement into a polynomial; from there, answering “what is its value for a given quantity?” ' +
          'is simply calculating a <b>value of the polynomial</b>.', 'ap-paso-clave');
        h += S.paso(2, 'Beware of the domain: although the polynomial is defined for every real number, the problem only admits meaningful values ' +
          '(you cannot produce $-3$ units or cut $8$ cm corners out of cardboard $12$ cm wide).');
        return h;
      });
  };

  /* ==================================================================
     2.2 · SUMA, RESTA Y MULTIPLICACIÓN
     ================================================================== */

  /* ---------------- 6 · sumaRestaPol ------------------------------ */
  R.sumaRestaPol = function (node) {
    S.shell(node, 'Adding and subtracting with aligned terms',
      'Enter the two polynomials with <code>^</code> for the exponents: <code>2x^4-3x^3+2x^2+4x-1</code>. ' +
      'The applet places them one below the other, aligned by degrees, and adds or subtracts column by column.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '2x^4-3x^3+2x^2+4x-1', ancho: '20rem' },
      { id: 'q', type: 'text', label: 'Polynomial Q(x)', value: '7x^4-4x^3-5x+6', ancho: '20rem' },
      {
        id: 'op', type: 'select', label: 'Operation', value: 'mas', options: [
          { value: 'mas', label: 'P(x) + Q(x)' }, { value: 'menos', label: 'P(x) − Q(x)' }]
      },
      {
        type: 'presets', list: [
          { label: 'Classic addition', apply: function (c) { c.p.value = '2x^4-3x^3+2x^2+4x-1'; c.q.value = '7x^4-4x^3-5x+6'; c.op.value = 'mas'; } },
          { label: 'With gaps', apply: function (c) { c.p.value = 'x^8-x^7-x^6-2x^3+5x^2-1'; c.q.value = '8x^4-6x^3-2x+1'; c.op.value = 'mas'; } },
          { label: 'Subtraction', apply: function (c) { c.p.value = 'x^8-x^7-x^6-2x^3+5x^2-1'; c.q.value = '8x^4-6x^3-2x+1'; c.op.value = 'menos'; } },
          { label: 'The degree drops', title: 'The leading coefficients are opposites', apply: function (c) { c.p.value = '3x^3+4x^2-1'; c.q.value = '-3x^3+5x-3'; c.op.value = 'mas'; } },
          { label: 'You get the zero polynomial', apply: function (c) { c.p.value = 'x^2+3x-4'; c.q.value = 'x^2+3x-4'; c.op.value = 'menos'; } },
          { label: 'Fractions', apply: function (c) { c.p.value = 'x/2+3'; c.q.value = 'x/3-1'; c.op.value = 'mas'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the polynomial P(x)');
        var q0 = P(v.q, 'x', 'the polynomial Q(x)');
        var resta = (v.op === 'menos');
        var q = resta ? S.pOpuesto(q0) : q0;
        var res = S.pSuma(p, q);
        var gp = S.pGrado(p) === -Infinity ? 0 : S.pGrado(p);
        var gq = S.pGrado(q0) === -Infinity ? 0 : S.pGrado(q0);
        var g = Math.max(gp, gq);
        if (g > 9) throw Error('Use polynomials of degree 9 at most so that the column table is easy to read.');

        var cab = [''], f1 = ['P(x)'], f2 = [(resta ? '−Q(x)' : '+Q(x)')], f3 = ['Result'];
        for (var k = g; k >= 0; k--) {
          cab.push(K(k === 0 ? '\\text{indep.}' : (k === 1 ? 'x' : 'x^{' + k + '}')));
          f1.push(coef(p, k).n === 0n ? '<span class="ap-cif-mudo">—</span>' : K(monoTex(coef(p, k), k)));
          f2.push(coef(q, k).n === 0n ? '<span class="ap-cif-mudo">—</span>' : K(monoTex(coef(q, k), k)));
          f3.push(coef(res, k).n === 0n ? '<span class="ap-cif-mudo">0</span>' : K(monoTex(coef(res, k), k)));
        }
        var h = S.tabla(cab, [f1, f2, { clase: 'ap-hi', celdas: f3 }]);
        h += S.expr(resta ? 'P(x) − Q(x)' : 'P(x) + Q(x)', T(res));

        if (resta) h += S.expr('Opposite of the subtrahend', '-Q(x) = ' + T(S.pOpuesto(q0)));

        var gr = S.pGrado(res);
        h += S.kvs([
          'Degree of P: <b>' + S.pGradoTxt(p) + '</b>',
          'Degree of Q: <b>' + S.pGradoTxt(q0) + '</b>',
          'Degree of result: <b>' + S.pGradoTxt(res) + '</b>',
          gr === g ? S.badge('the higher degree is kept', 'si') : S.badge('the degree has gone down', 'no')
        ]);
        h += S.paso(1, 'We add (or subtract) only the coefficients of <b>the same power</b>: like terms. ' +
          'Where one polynomial has no term, the coefficient is $0$ and the column is filled with the other.', 'ap-paso-clave');
        if (resta) h += S.paso(2, 'Subtracting means adding the <b>opposite</b>: $P - Q = P + (-Q)$, and $-Q$ is obtained by changing the sign of <b>all</b> the coefficients of $Q$. ' +
          'This is where most mistakes happen: only the first sign gets changed.', 'ap-paso-avi');
        h += S.paso(resta ? 3 : 2, gr === g
          ? 'The degree of the sum is the higher of the two degrees, because the leading coefficients have not canceled out.'
          : 'The coefficients of degree $' + g + '$ were opposites and have canceled out: the degree has <b>dropped</b>. ' +
          'The degree of the sum never exceeds the larger of the two, but it can be smaller.', 'ap-paso-clave');
        return h;
      });
  };

  /* ---------------- 7 · productoCruzado --------------------------- */
  R.productoCruzado = function (node) {
    S.shell(node, 'Multiplying with the cross-product table',
      'Enter the two factors (<code>3x^4-2x^2+x-1</code>, <code>-2x^5-3x^3+2</code>). The applet multiplies <b>all</b> the terms of one ' +
      'by all those of the other, shows the table and then groups equal powers.',
      [{ id: 'p', type: 'text', label: 'Factor P(x)', value: '3x^4-2x^2+x-1', ancho: '19rem' },
      { id: 'q', type: 'text', label: 'Factor Q(x)', value: '-2x^5-3x^3+2', ancho: '19rem' },
      {
        type: 'presets', list: [
          { label: '(3x⁴−2x²+x−1)(−2x⁵−3x³+2)', apply: function (c) { c.p.value = '3x^4-2x^2+x-1'; c.q.value = '-2x^5-3x^3+2'; } },
          { label: '(x+3)(x²−2x+4)', apply: function (c) { c.p.value = 'x+3'; c.q.value = 'x^2-2x+4'; } },
          { label: '(x+1)(x−1)', title: 'Sum times difference', apply: function (c) { c.p.value = 'x+1'; c.q.value = 'x-1'; } },
          { label: '3x²(2x²−4x+6)', title: 'Monomial by polynomial', apply: function (c) { c.p.value = '3x^2'; c.q.value = '2x^2-4x+6'; } },
          { label: '(x⁴+x³+x²+x+1)(x−1)', apply: function (c) { c.p.value = 'x^4+x^3+x^2+x+1'; c.q.value = 'x-1'; } },
          { label: '(2x−1)(2x−1)', title: 'Square of a difference', apply: function (c) { c.p.value = '2x-1'; c.q.value = '2x-1'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the factor P(x)');
        var q = P(v.q, 'x', 'the factor Q(x)');
        if (S.pEsCero(p) || S.pEsCero(q))
          return S.expr('Product', '0') + '<div class="mx-info">If one factor is the zero polynomial, the product is the zero polynomial.</div>';
        var TP1 = terminos(p), TQ = terminos(q);
        if (TP1.length > 6 || TQ.length > 6) throw Error('Use factors with at most 6 terms so that the table is easy to read.');
        var prod = S.pMult(p, q);

        var cab = ['$\\times$'];
        TP1.forEach(function (t) { cab.push(K(monoTex(t.c, t.g))); });
        var filas = [];
        TQ.forEach(function (u) {
          var fila = [K(monoTex(u.c, u.g))];
          TP1.forEach(function (t) {
            fila.push(K(monoTex(t.c.por(u.c), t.g + u.g)));
          });
          filas.push(fila);
        });
        var h = S.tabla(cab, filas);
        h += '<div class="mx-info">Each cell applies the monomial rule ' +
          '$\\left(a x^{n}\\right)\\left(b x^{m}\\right) = a\\,b\\;x^{n+m}$: the coefficients are multiplied and the exponents are <b>added</b>.</div>';

        /* agrupación por grados */
        var mapa = {};
        TQ.forEach(function (u) {
          TP1.forEach(function (t) {
            var gg = t.g + u.g;
            (mapa[gg] = mapa[gg] || []).push(t.c.por(u.c));
          });
        });
        var grados = Object.keys(mapa).map(Number).sort(function (a, b) { return b - a; });
        var fg = grados.map(function (gg) {
          var suma = mapa[gg].reduce(function (a, b) { return a.mas(b); }, new F(0));
          return {
            clase: suma.n === 0n ? 'ap-ko' : '',
            celdas: [K(gg === 0 ? '\\text{indep.}' : (gg === 1 ? 'x' : 'x^{' + gg + '}')),
              mapa[gg].map(function (c) { return K(c.tex(true)); }).join(' , '),
              K(suma.n === 0n ? '0' : monoTex(suma, gg))]
          };
        });
        h += S.tabla(['Power', 'The coefficients that fall there', 'Product term'], fg);
        h += S.expr('Product', T(p) === '' ? '' : TP(p) + ' \\cdot ' + TP(q) + ' = ' + T(prod));
        h += S.kvs([
          'Degrees: <b>' + S.pGradoTxt(p) + '</b> and <b>' + S.pGradoTxt(q) + '</b>',
          'Degree of the product: <b>' + S.pGradoTxt(prod) + '</b> (the <b>sum</b> of the degrees)',
          'Products calculated: <b>' + (TP1.length * TQ.length) + '</b>',
          'Terms that remain: <b>' + terminos(prod).length + '</b>'
        ]);
        h += S.paso(1, 'The <b>distributive</b> property is what allows us to multiply each term by each term: $A(B+C) = AB + AC$, applied as many times as needed.', 'ap-paso-clave');
        h += S.paso(2, 'The degree of the product is the sum of the degrees because the highest-degree term can only come from multiplying the two ' +
          'leading coefficients, and their product cannot be zero.');
        h += S.paso(3, 'At first there are $' + TP1.length + ' \\cdot ' + TQ.length + ' = ' + (TP1.length * TQ.length) +
          '$ terms; after grouping equal powers there are $' + terminos(prod).length + '$, always fewer or the same number.');
        return h;
      });
  };

  /* ---------------- 8 · notablesPol ------------------------------- */
  R.notablesPol = function (node) {
    S.shell(node, 'Algebraic identities with numerical check',
      'Choose the identity and enter the two pieces $A$ and $B$ (usually monomials: <code>3x</code>, <code>2</code>, <code>x^2</code>). ' +
      'The applet expands, shows where each term comes from and checks the equality with a specific value of $x$.',
      [{
        id: 't', type: 'select', label: 'Identity', value: 'suma2', options: [
          { value: 'suma2', label: '(A + B)²' }, { value: 'resta2', label: '(A − B)²' },
          { value: 'sumapordif', label: '(A + B)(A − B)' }, { value: 'suma3', label: '(A + B)³' },
          { value: 'resta3', label: '(A − B)³' }]
      },
      { id: 'a', type: 'text', label: 'A', value: 'x', ancho: '8rem' },
      { id: 'b', type: 'text', label: 'B', value: '3', ancho: '8rem' },
      { id: 'x', type: 'number', label: 'Check at x =', value: 2, min: -9, max: 9 },
      {
        type: 'presets', list: [
          { label: '(x+3)²', apply: function (c) { c.t.value = 'suma2'; c.a.value = 'x'; c.b.value = '3'; c.x.value = 2; } },
          { label: '(7x−5)²', apply: function (c) { c.t.value = 'resta2'; c.a.value = '7x'; c.b.value = '5'; c.x.value = 1; } },
          { label: '(3x+4)(3x−4)', apply: function (c) { c.t.value = 'sumapordif'; c.a.value = '3x'; c.b.value = '4'; c.x.value = 2; } },
          { label: '(4x+5)³', apply: function (c) { c.t.value = 'suma3'; c.a.value = '4x'; c.b.value = '5'; c.x.value = 1; } },
          { label: '(2x−1)³', apply: function (c) { c.t.value = 'resta3'; c.a.value = '2x'; c.b.value = '1'; c.x.value = -1; } },
          { label: '(x²+2)²', apply: function (c) { c.t.value = 'suma2'; c.a.value = 'x^2'; c.b.value = '2'; c.x.value = 3; } }
        ]
      }],
      function (v) {
        var A = P(v.a, 'x', 'piece A');
        var B = P(v.b, 'x', 'piece B');
        var x = S.entero(v.x, -9, 9, 'The value of x');
        var N = S.notable(v.t, A, B);
        var h = S.expr(N.nombre, N.izq + ' = ' + N.derTex);

        var A2 = S.pMult(A, A), B2 = S.pMult(B, B), AB = S.pMult(A, B);
        var piezas;
        if (v.t === 'suma2') piezas = [['A^2', T(A2)], ['2AB', T(S.pEscala(AB, new F(2)))], ['B^2', T(B2)]];
        else if (v.t === 'resta2') piezas = [['A^2', T(A2)], ['-2AB', T(S.pEscala(AB, new F(-2)))], ['B^2', T(B2)]];
        else if (v.t === 'sumapordif') piezas = [['A^2', T(A2)], ['-B^2', T(S.pOpuesto(B2))]];
        else if (v.t === 'suma3') piezas = [['A^3', T(S.pPot(A, 3))], ['3A^2B', T(S.pEscala(S.pMult(A2, B), new F(3)))],
          ['3AB^2', T(S.pEscala(S.pMult(A, B2), new F(3)))], ['B^3', T(S.pPot(B, 3))]];
        else piezas = [['A^3', T(S.pPot(A, 3))], ['-3A^2B', T(S.pEscala(S.pMult(A2, B), new F(-3)))],
          ['3AB^2', T(S.pEscala(S.pMult(A, B2), new F(3)))], ['-B^3', T(S.pOpuesto(S.pPot(B, 3)))]];
        h += S.tabla(['Piece of the formula', 'With these A and B it equals'], piezas.map(function (t) {
          return { celdas: [K(t[0]), K(t[1])] };
        }));

        /* comprobación numérica */
        var a = S.pEval(A, new F(x)).valor, b = S.pEval(B, new F(x)).valor, izq;
        if (v.t === 'suma2') izq = a.mas(b).por(a.mas(b));
        else if (v.t === 'resta2') izq = a.menos(b).por(a.menos(b));
        else if (v.t === 'sumapordif') izq = a.mas(b).por(a.menos(b));
        else if (v.t === 'suma3') izq = a.mas(b).por(a.mas(b)).por(a.mas(b));
        else izq = a.menos(b).por(a.menos(b)).por(a.menos(b));
        var der = S.pEval(N.der, new F(x)).valor;
        var ok = izq.cmp(der) === 0;
        h += S.tabla(['$x$', '$A(x)$', '$B(x)$', 'Left side', 'Right side', 'Do they match?'],
          [{
            celdas: [K(String(x)), K(a.tex(true)), K(b.tex(true)), K(izq.tex(true)), K(der.tex(true)),
              S.badge(ok ? 'yes' : 'no', ok ? 'si' : 'no')]
          }]);

        h += S.paso(1, 'An algebraic identity is not a magic formula: it is the result of multiplying and grouping like terms. ' +
          'The two $AB$ terms of the square appear because $A \\cdot B$ and $B \\cdot A$ are like terms and are added together.', 'ap-paso-clave');
        h += S.paso(2, 'Checking with one particular value does not prove the identity, but it <b>detects errors</b>: if the two sides do not match, ' +
          'the expansion is certainly wrong.');
        h += '<div class="mx-info">Very common mistake: $\\left(A+B\\right)^2 \\neq A^2 + B^2$. The double product is missing; here it equals ' +
          '$' + T(S.pEscala(AB, new F(2))) + '$.</div>';
        return h;
      });
  };

  /* ---------------- 9 · cuadradoGeom ----------------------------- */
  R.cuadradoGeom = function (node) {
    S.shell(node, 'Geometric proof of the square of a sum',
      'Choose two lengths $a$ and $b$ (integers from 1 to 10) and the applet splits the square of side $a+b$ into four pieces. ' +
      'Adding their areas gives the identity.',
      [{ id: 'a', type: 'number', label: 'a', value: 5, min: 1, max: 10 },
      { id: 'b', type: 'number', label: 'b', value: 3, min: 1, max: 10 },
      { id: 'dif', type: 'check', label: 'Also show the square of the difference', value: false },
      {
        type: 'presets', list: [
          { label: 'a=5, b=3', apply: function (c) { c.a.value = 5; c.b.value = 3; c.dif.checked = false; } },
          { label: 'a=7, b=2', apply: function (c) { c.a.value = 7; c.b.value = 2; c.dif.checked = false; } },
          { label: 'a=b=4', title: 'The four pieces are equal', apply: function (c) { c.a.value = 4; c.b.value = 4; c.dif.checked = false; } },
          { label: 'a=10, b=1', apply: function (c) { c.a.value = 10; c.b.value = 1; c.dif.checked = false; } },
          { label: 'With the difference', apply: function (c) { c.a.value = 8; c.b.value = 3; c.dif.checked = true; } }
        ]
      }],
      function (v) {
        var a = S.entero(v.a, 1, 10, 'The length a');
        var b = S.entero(v.b, 1, 10, 'The length b');
        var W = 1000, H = 560;
        var lado = 380, esc = lado / (a + b);
        var x0 = 120, y0 = 95;
        var la = a * esc, lb = b * esc;
        var body = '';
        body += S.txt(W / 2, 46, 'The square of side a + b = ' + (a + b) + ' is split into four pieces',
          { size: 21, weight: '700', fill: COL.azulOsc });
        /* piezas */
        body += S.rect(x0, y0, la, la, 'rgba(25,118,210,.20)', COL.azul, { r: 2 });
        body += S.rect(x0 + la, y0, lb, la, 'rgba(224,123,0,.22)', COL.naranja, { r: 2 });
        body += S.rect(x0, y0 + la, la, lb, 'rgba(224,123,0,.22)', COL.naranja, { r: 2 });
        body += S.rect(x0 + la, y0 + la, lb, lb, 'rgba(46,125,50,.22)', COL.verde, { r: 2 });
        /* rótulos internos */
        body += S.txt(x0 + la / 2, y0 + la / 2 + 8, 'a² = ' + (a * a), { size: 22, weight: '700', fill: COL.azulOsc });
        body += S.txt(x0 + la + lb / 2, y0 + la / 2 + 8, 'a·b', { size: Math.min(20, Math.max(15, lb / 2)), weight: '700', fill: COL.naranja });
        body += S.txt(x0 + la / 2, y0 + la + lb / 2 + 7, 'a·b = ' + (a * b), { size: Math.min(20, Math.max(15, lb / 2 + 6)), weight: '700', fill: COL.naranja });
        body += S.txt(x0 + la + lb / 2, y0 + la + lb / 2 + 7, 'b²', { size: Math.min(20, Math.max(14, lb / 2)), weight: '700', fill: COL.verde });
        /* medidas */
        body += S.txt(x0 + la / 2, y0 - 16, 'a = ' + a, { size: 19, fill: COL.azulOsc });
        body += S.txt(x0 + la + lb / 2, y0 - 16, 'b = ' + b, { size: 19, fill: COL.verde });
        body += S.txt(x0 - 20, y0 + la / 2 + 6, 'a = ' + a, { size: 19, fill: COL.azulOsc, anchor: 'end' });
        body += S.txt(x0 - 20, y0 + la + lb / 2 + 6, 'b = ' + b, { size: 19, fill: COL.verde, anchor: 'end' });
        body += S.line(x0, y0 + lado + 26, x0 + lado, y0 + lado + 26, COL.gris, 2);
        body += S.txt(x0 + lado / 2, y0 + lado + 50, 'total side: a + b = ' + (a + b), { size: 19, fill: COL.gris });
        /* cuentas a la derecha */
        var xr = x0 + lado + 80;
        body += S.txt(xr, y0 + 30, 'Area of the large square', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 62, '(a + b)² = ' + (a + b) + '² = ' + Math.pow(a + b, 2), { size: 20, fill: COL.azulOsc, anchor: 'start' });
        body += S.txt(xr, y0 + 116, 'Sum of the four pieces', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 148, 'a² + a·b + a·b + b²', { size: 20, fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 178, '= ' + (a * a) + ' + ' + (a * b) + ' + ' + (a * b) + ' + ' + (b * b) + ' = ' + Math.pow(a + b, 2),
          { size: 20, fill: COL.verde, anchor: 'start' });
        body += S.txt(xr, y0 + 232, 'The two equal rectangles', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 262, 'explain the double product 2ab', { size: 19, fill: COL.naranja, anchor: 'start' });

        var h = S.svgWrap(body, W, H, 'Square of side a+b divided into four pieces',
          'The area of the large square can be counted in two ways: as $(a+b)^2$ or by adding the four pieces. The two calculations must give the same result.');
        h += S.expr('Identity read from the figure', '\\left(a + b\\right)^{2} = a^{2} + 2ab + b^{2}');
        h += S.expr('With these numbers', '\\left(' + a + ' + ' + b + '\\right)^{2} = ' + (a * a) + ' + 2 \\cdot ' + a + ' \\cdot ' + b +
          ' + ' + (b * b) + ' = ' + Math.pow(a + b, 2));
        if (v.dif) {
          if (b >= a) h += '<div class="mx-info">To see the square of the difference you need $a > b$; try $a = 8$ and $b = 3$.</div>';
          else {
            h += S.expr('Square of the difference', '\\left(a - b\\right)^{2} = a^{2} - 2ab + b^{2}');
            h += '<div class="mx-info">It can be read from the same figure: from the square of side $a$ we remove the two rectangles $ab$, ' +
              'but in doing so the small square $b^2$ has been removed <b>twice</b>, so it must be added back. With $a = ' + a + '$ and $b = ' + b +
              '$: $' + (a * a) + ' - 2 \\cdot ' + (a * b) + ' + ' + (b * b) + ' = ' + Math.pow(a - b, 2) + ' = ' + (a - b) + '^2$.</div>';
          }
        }
        h += S.paso(1, 'Counting the same area in two different ways is a complete proof for positive lengths.', 'ap-paso-clave');
        h += S.paso(2, 'The algebraic identity goes further than the figure: it also holds for negative numbers and for any polynomials in place of $a$ and $b$.');
        return h;
      });
  };

  /* ---------------- 10 · trianguloPascal ------------------------- */
  R.trianguloPascal = function (node) {
    S.shell(node, 'Pascal’s (Tartaglia’s) triangle and the binomial theorem',
      'Choose the exponent $n$ (from 0 to 10) and, if you like, the pieces $A$ and $B$ of the binomial (<code>x</code>, <code>2</code>, <code>3x</code>…). ' +
      'Row $n$ of the triangle gives the coefficients of the expansion of $\\left(A+B\\right)^n$.',
      [{ id: 'n', type: 'range', label: 'n', value: 4, min: 0, max: 10, step: 1 },
      { id: 'a', type: 'text', label: 'A', value: 'x', ancho: '8rem' },
      { id: 'b', type: 'text', label: 'B', value: '2', ancho: '8rem' },
      {
        id: 'sg', type: 'select', label: 'Binomial', value: 'mas', options: [
          { value: 'mas', label: '(A + B)ⁿ' }, { value: 'menos', label: '(A − B)ⁿ' }]
      },
      {
        type: 'presets', list: [
          { label: '(x+2)⁴', apply: function (c) { c.n.value = 4; c.a.value = 'x'; c.b.value = '2'; c.sg.value = 'mas'; } },
          { label: '(x−1)⁵', apply: function (c) { c.n.value = 5; c.a.value = 'x'; c.b.value = '1'; c.sg.value = 'menos'; } },
          { label: '(2x+1)³', apply: function (c) { c.n.value = 3; c.a.value = '2x'; c.b.value = '1'; c.sg.value = 'mas'; } },
          { label: '(x+1)⁷', apply: function (c) { c.n.value = 7; c.a.value = 'x'; c.b.value = '1'; c.sg.value = 'mas'; } },
          { label: '(x²−3)⁴', apply: function (c) { c.n.value = 4; c.a.value = 'x^2'; c.b.value = '3'; c.sg.value = 'menos'; } },
          { label: 'Row 10 Complete', apply: function (c) { c.n.value = 10; c.a.value = 'x'; c.b.value = '1'; c.sg.value = 'mas'; } }
        ]
      }],
      function (v) {
        var n = S.entero(v.n, 0, 10, 'The exponent n');
        var A = P(v.a, 'x', 'piece A');
        var B = P(v.b, 'x', 'piece B');
        var neg = (v.sg === 'menos');

        /* figura del triángulo */
        var W = 1000, H = 120 + (n + 1) * 40, filas = [];
        for (var i = 0; i <= n; i++) {
          var f = [];
          for (var k = 0; k <= i; k++) f.push(comb(i, k));
          filas.push(f);
        }
        var body = S.txt(W / 2, 44, 'Pascal’s (Tartaglia’s) triangle up to row ' + n,
          { size: 21, weight: '700', fill: COL.azulOsc });
        var dx = Math.min(74, (W - 200) / (n + 1));
        filas.forEach(function (f, i) {
          var y = 90 + i * 40;
          f.forEach(function (c, k) {
            var x = W / 2 + (k - i / 2) * dx;
            var ultima = (i === n);
            body += S.circle(x, y - 6, 17, ultima ? 'rgba(25,118,210,.18)' : '#f7f9fc', ultima ? COL.azul : '#dfe6ee', ultima ? 2.2 : 1.4);
            body += S.txt(x, y, String(c), { size: c > 99 ? 15 : 17, weight: ultima ? '700' : 'normal', fill: ultima ? COL.azulOsc : COL.texto });
          });
        });
        body += S.txt(W / 2, 90 + (n + 1) * 40 + 4, 'each number is the sum of the two above it',
          { size: 17, fill: COL.gris });
        var h = S.svgWrap(body, W, Math.max(380, Math.min(620, H + 30)), 'Pascal’s triangle',
          'Row $n$ has $n+1$ numbers, starts and ends with $1$ and is symmetrical. Each inner number is the sum of the two above it.');

        /* desarrollo simbólico con letras */
        var sim = '';
        for (var k2 = 0; k2 <= n; k2++) {
          var c2 = comb(n, k2);
          var signo = (neg && k2 % 2 === 1) ? ' - ' : ' + ';
          var cuerpo = (c2 === 1 ? '' : String(c2)) + letraPot('a', n - k2) + letraPot('b', k2);
          if (cuerpo === '') cuerpo = '1';
          sim += (k2 === 0 ? '' : signo) + cuerpo;
        }
        h += S.expr('Binomial formula', '\\left(a ' + (neg ? '-' : '+') + ' b\\right)^{' + n + '} = ' + sim);

        /* desarrollo real */
        var base = neg ? S.pResta(A, B) : S.pSuma(A, B);
        var pot = S.pPot(base, n);
        h += S.expr('Substituting your A and B', '\\left(' + T(A) + (neg ? ' - ' : ' + ') + T(B) + '\\right)^{' + n + '} = ' + T(pot));

        var filaN = filas[n];
        h += S.tabla(['k'].concat(filaN.map(function (_, k) { return String(k); })),
          [['coefficient'].concat(filaN.map(function (c) { return K(String(c)); })),
          ['term'].concat(filaN.map(function (c, k) {
            return K(((c === 1) ? '' : String(c)) + letraPot('a', n - k) + letraPot('b', k) || '1');
          }))]);
        h += S.kvs([
          'Number of terms: <b>' + (n + 1) + '</b>',
          'Sum of the row: <b>' + Math.pow(2, n) + ' = 2^' + n + '</b>',
          'Degree of the expansion: <b>' + S.pGradoTxt(pot) + '</b>',
          neg ? 'The signs alternate: $+,-,+,-\\ldots$' : 'All signs are $+$'
        ]);
        h += S.paso(1, 'In each term the exponents of $a$ and $b$ always add $' + n + '$: that is why the degree of the expansion is $n$ times the degree of the binomial.', 'ap-paso-clave');
        h += S.paso(2, 'Row $n$ is built by adding the two numbers above, or with the binomial coefficients ' +
          '$\\binom{n}{k} = \\dfrac{n!}{k!\\,(n-k)!}$. For $n = 2$ and $n = 3$ we get the familiar algebraic identities.');
        h += S.paso(3, 'If the binomial is a difference, write $A - B = A + (-B)$: the odd powers of $-B$ are negative, and that is why the signs alternate.');
        return h;
      });
  };

  /* ==================================================================
     2.3 · DIVISIÓN DE POLINOMIOS
     ================================================================== */

  /* ---------------- 11 · divisionLargaPaso ----------------------- */
  R.divisionLargaPaso = function (node) {
    S.shell(node, 'Long division step by step',
      'Enter the dividend and divisor with <code>^</code> (e.g. <code>6x^4+11x^3-9x^2-25x+10</code> divided by <code>2x^2+x-3</code>). ' +
      'The applet sets out the long division in the usual layout and explains each stage.',
      [{ id: 'a', type: 'text', label: 'Dividend D(x)', value: '6x^4+11x^3-9x^2-25x+10', ancho: '20rem' },
      { id: 'b', type: 'text', label: 'Divisor d(x)', value: '2x^2+x-3', ancho: '16rem' },
      {
        type: 'presets', list: [
          { label: '(6x⁴+11x³−9x²−25x+10) : (2x²+x−3)', apply: function (c) { c.a.value = '6x^4+11x^3-9x^2-25x+10'; c.b.value = '2x^2+x-3'; } },
          { label: '(x³+4x²−2x+1) : (x+5)', apply: function (c) { c.a.value = 'x^3+4x^2-2x+1'; c.b.value = 'x+5'; } },
          { label: '(x⁶−2x⁴+3x³−2x+6) : (x−1)', apply: function (c) { c.a.value = 'x^6-2x^4+3x^3-2x+6'; c.b.value = 'x-1'; } },
          { label: 'Exact division', title: 'The remainder comes out 0', apply: function (c) { c.a.value = 'x^3-4x^2+5x-2'; c.b.value = 'x-2'; } },
          { label: 'Fractional coefficients', apply: function (c) { c.a.value = '2x^3+x-1'; c.b.value = '2x-1'; } },
          { label: 'Divisor of higher degree', title: 'The quotient is 0', apply: function (c) { c.a.value = '3x^2+2x-1'; c.b.value = '5x^4+1'; } }
        ]
      }],
      function (v) {
        var A = P(v.a, 'x', 'the dividend D(x)');
        var B = P(v.b, 'x', 'the divisor d(x)');
        if (S.pEsCero(B)) throw Error('The divisor cannot be the zero polynomial: you cannot divide by zero.');
        var gA = S.pGrado(A), gB = S.pGrado(B);
        var D = S.pDiv(A, B);
        var h = '';

        if (gA < gB) {
          h += S.expr('Quotient', '0') + S.expr('Remainder', T(A));
          h += '<div class="ap-card ap-card-ko"><span class="ap-card-tit">The divisor has a higher degree than the dividend</span>' +
            'Here $\\text{deg}(D) = ' + S.pGradoTxt(A) + '$ and $\\text{deg}(d) = ' + S.pGradoTxt(B) + '$. ' +
            'The division cannot be started: the quotient is the zero polynomial and the remainder is the dividend itself, ' +
            'just as when dividing $3$ by $7$ in the integers. And it fits the identity: $' + T(A) + ' = ' + TP(B) + ' \\cdot 0 + ' + T(A) + '$.</div>';
          return h;
        }

        h += S.divisionLargaHTML(A, B);
        h += S.expr('Quotient c(x)', T(D.q)) + S.expr('Remainder r(x)', T(D.r));

        D.pasos.forEach(function (s, i) {
          var texto = 'Partial dividend $' + s.dividendoTex + '$. Its highest-degree term divided by that of the divisor gives $' + s.monoTex +
            '$, which is the next term of the quotient. It is multiplied by the whole divisor, $' + s.productoTex +
            '$, and subtracted: we are left with $' + s.restoTex + '$.';
          h += S.paso(i + 1, texto, i === D.pasos.length - 1 ? 'ap-paso-clave' : '');
        });
        h += S.paso(D.pasos.length + 1, 'The degree of $' + T(D.r) + '$ is now lower than the degree of the divisor, so the process ends: that is the <b>remainder</b>.',
          'ap-paso-clave');

        var exacta = S.pEsCero(D.r);
        h += S.kvs([
          'Degree of dividend: <b>' + S.pGradoTxt(A) + '</b>',
          'Degree of the divisor: <b>' + S.pGradoTxt(B) + '</b>',
          'Degree of the quotient: <b>' + S.pGradoTxt(D.q) + '</b>',
          'Degree of the remainder: <b>' + S.pGradoTxt(D.r) + '</b>',
          'Stages: <b>' + D.pasos.length + '</b>',
          exacta ? S.badge('exact division', 'si') : S.badge('division with remainder', 'info')
        ]);
        h += S.expr('Division identity', T(A) + ' = ' + TP(B) + ' \\cdot ' + TP(D.q) + (exacta ? '' : ' + ' + TP(D.r)));
        h += '<div class="mx-info">' + (exacta
          ? 'Since the remainder is zero, $d(x)$ is a <b>divisor</b> of $D(x)$ and $D(x)$ is a multiple of $d(x)$.'
          : 'The remainder is not zero: the division is not exact and $d(x)$ does not divide $D(x)$.') +
          ' Note that the degree of the quotient is always $\\text{deg}(D) - \\text{deg}(d)$.</div>';
        return h;
      });
  };

  /* ---------------- 12 · divisionMonomio ------------------------- */
  R.divisionMonomio = function (node) {
    S.shell(node, 'Dividing by a monomial, term by term',
      'Enter the dividend and the monomial divisor through its coefficient and degree. For example, dividend ' +
      '<code>8x^4-2x^3-2x^2-x+4</code> and divisor $4x$ (coefficient <code>4</code>, degree <code>1</code>).',
      [{ id: 'p', type: 'text', label: 'Dividend D(x)', value: '8x^4-2x^3-2x^2-x+4', ancho: '20rem' },
      { id: 'k', type: 'text', label: 'Monomial coefficient', value: '4', ancho: '9rem' },
      { id: 'g', type: 'number', label: 'Degree of the monomial', value: 1, min: 0, max: 5 },
      {
        type: 'presets', list: [
          { label: '(8x⁴−2x³−2x²−x+4) : 4x', apply: function (c) { c.p.value = '8x^4-2x^3-2x^2-x+4'; c.k.value = '4'; c.g.value = 1; } },
          { label: '(6x⁵−9x³+3x²) : 3x²', title: 'Exact division', apply: function (c) { c.p.value = '6x^5-9x^3+3x^2'; c.k.value = '3'; c.g.value = 2; } },
          { label: '(x⁴+x²+1) : x³', apply: function (c) { c.p.value = 'x^4+x^2+1'; c.k.value = '1'; c.g.value = 3; } },
          { label: '(12x³−4x²+8x) : 4', title: 'Degree 0: product by a scalar', apply: function (c) { c.p.value = '12x^3-4x^2+8x'; c.k.value = '4'; c.g.value = 0; } },
          { label: '(5x³+2x) : 2x²', apply: function (c) { c.p.value = '5x^3+2x'; c.k.value = '2'; c.g.value = 2; } },
          { label: '(x²+1) : x⁵', title: 'The divisor has a higher degree', apply: function (c) { c.p.value = 'x^2+1'; c.k.value = '1'; c.g.value = 5; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the dividend D(x)');
        var k = S.fraccionTxt(v.k, 'The coefficient of the monomial');
        if (k.n === 0n) throw Error('The coefficient of the monomial cannot be 0: the divisor cannot be the zero polynomial. Enter, for example, 4.');
        var g = S.entero(v.g, 0, 5, 'The degree of the monomial');
        var B = S.pMono(k, g);
        var filas = [], q = S.CERO(), r = S.CERO();
        terminos(p).forEach(function (t) {
          var reparto;
          if (t.g >= g) {
            var c2 = t.c.entre(k);
            q = S.pSuma(q, S.pMono(c2, t.g - g));
            reparto = ['to the quotient', K(monoTex(c2, t.g - g))];
          } else {
            r = S.pSuma(r, S.pMono(t.c, t.g));
            reparto = ['to the remainder', K(monoTex(t.c, t.g))];
          }
          filas.push({
            clase: t.g >= g ? '' : 'ap-ko',
            celdas: [K(monoTex(t.c, t.g)), K('\\dfrac{' + monoTex(t.c, t.g) + '}{' + monoTex(k, g) + '}'), reparto[0], reparto[1]]
          });
        });
        var h = S.expr('Division set up', '\\dfrac{' + T(p) + '}{' + monoTex(k, g) + '}');
        h += S.tabla(['Dividend term', 'Divided by the monomial', 'Va', 'Result'], filas);
        h += S.expr('Quotient c(x)', T(q)) + S.expr('Remainder r(x)', T(r));

        var D = S.pDiv(p, B);
        var ok = S.pIgual(D.q, q) && S.pIgual(D.r, r);
        h += S.kvs([
          'Divisor: <b>' + K(monoTex(k, g)) + '</b> (degree ' + g + ')',
          'Degree of the remainder: <b>' + S.pGradoTxt(r) + '</b>',
          S.pEsCero(r) ? S.badge('exact division', 'si') : S.badge('there is a remainder', 'info'),
          'Matches the general algorithm: ' + S.badge(ok ? 'yes' : 'no', ok ? 'si' : 'no')
        ]);
        h += S.paso(1, 'Dividing by a monomial is just sharing out: each term of the dividend is divided by the monomial using ' +
          '$\\dfrac{a x^{n}}{b x^{m}} = \\dfrac{a}{b} x^{n-m}$.', 'ap-paso-clave');
        h += S.paso(2, 'The terms of degree <b>lower</b> than that of the divisor cannot be divided without negative exponents appearing ' +
          '(and that is no longer a polynomial): those terms stay as they are in the <b>remainder</b>.', 'ap-paso-avi');
        h += S.paso(3, 'Check: $' + TP(B) + ' \\cdot ' + TP(q) + (S.pEsCero(r) ? '' : ' + ' + TP(r)) + ' = ' +
          T(S.pSuma(S.pMult(B, q), r)) + '$, which is the original dividend.');
        if (g === 0) h += '<div class="mx-info">With degree $0$ the divisor is a number: dividing by it means multiplying by its reciprocal, ' +
          'that is, multiplication by a scalar. The remainder is always zero.</div>';
        return h;
      });
  };

  /* ---------------- 13 · pruebaDivision -------------------------- */
  R.pruebaDivision = function (node) {
    S.shell(node, 'Identity checker D = d · c + r',
      'Enter the dividend, the divisor and <b>your</b> quotient and remainder (leave the remainder as <code>0</code> if you think the division is exact). ' +
      'The applet checks both conditions: that the identity holds and that the degree of the remainder is lower than that of the divisor.',
      [{ id: 'd', type: 'text', label: 'Dividend D(x)', value: 'x^4-3x^2+2x-1', ancho: '17rem' },
      { id: 'v', type: 'text', label: 'Divisor d(x)', value: 'x^2-2x+1', ancho: '14rem' },
      { id: 'c', type: 'text', label: 'Your quotient c(x)', value: 'x^2+2x', ancho: '14rem' },
      { id: 'r', type: 'text', label: 'Your remainder r(x)', value: '-1', ancho: '11rem' },
      {
        type: 'presets', list: [
          { label: 'Correct', apply: function (c) { c.d.value = 'x^4-3x^2+2x-1'; c.v.value = 'x^2-2x+1'; c.c.value = 'x^2+2x'; c.r.value = '-1'; } },
          { label: 'Remainder of too high a degree', apply: function (c) { c.d.value = 'x^4-3x^2+2x-1'; c.v.value = 'x^2-2x+1'; c.c.value = 'x^2'; c.r.value = '2x^3-4x^2+2x-1'; } },
          { label: 'Wrong quotient', apply: function (c) { c.d.value = 'x^3+4x^2-2x+1'; c.v.value = 'x+5'; c.c.value = 'x^2-x+3'; c.r.value = '14'; } },
          { label: 'The same one, done right', apply: function (c) { c.d.value = 'x^3+4x^2-2x+1'; c.v.value = 'x+5'; c.c.value = 'x^2-x+3'; c.r.value = '-14'; } },
          { label: 'Exact', apply: function (c) { c.d.value = 'x^3-4x^2+5x-2'; c.v.value = 'x-1'; c.c.value = 'x^2-3x+2'; c.r.value = '0'; } },
          { label: 'With fractions', apply: function (c) { c.d.value = '2x^3+x-1'; c.v.value = '2x-1'; c.c.value = 'x^2+x/2+3/4'; c.r.value = '-1/4'; } }
        ]
      }],
      function (vv) {
        var D = P(vv.d, 'x', 'the dividend D(x)');
        var d = P(vv.v, 'x', 'the divisor d(x)');
        if (S.pEsCero(d)) throw Error('The divisor cannot be the zero polynomial: the division identity requires d(x) to be nonzero.');
        var c = P(vv.c, 'x', 'your quotient c(x)');
        var r = P(vv.r, 'x', 'your remainder r(x)');
        var recon = S.pSuma(S.pMult(d, c), r);
        var okId = S.pIgual(recon, D);
        var gr = S.pGrado(r), gd = S.pGrado(d);
        var okGrado = S.pEsCero(r) || gr < gd;

        var h = S.expr('What you propose', T(D) + ' \\overset{?}{=} ' + TP(d) + ' \\cdot ' + TP(c) + ' + ' + TP(r));
        h += S.expr('Product d(x) · c(x)', T(S.pMult(d, c)));
        h += S.expr('d(x) · c(x) + r(x)', T(recon));

        h += '<div class="ap-grid2">' +
          '<div class="ap-card ' + (okId ? 'ap-card-ok' : 'ap-card-ko') + '"><span class="ap-card-tit">Identity D = d · c + r</span>' +
          (okId ? 'It holds: rebuilding gives exactly the dividend.'
            : 'It does not hold. The difference is $' + T(S.pResta(D, recon)) + '$, which should be the zero polynomial.') + '</div>' +
          '<div class="ap-card ' + (okGrado ? 'ap-card-ok' : 'ap-card-ko') + '"><span class="ap-card-tit">Condition on the degree of the remainder</span>' +
          'degree($r$) = ' + S.pGradoTxt(r) + ' and degree($d$) = ' + S.pGradoTxt(d) + '. ' +
          (okGrado ? 'Correct: the remainder has a lower degree than the divisor (or is zero).'
            : 'It fails: with this remainder the division <b>is not finished</b>; you can still keep dividing.') + '</div></div>';

        var buena = S.pDiv(D, d);
        h += S.tabla(['', 'Your answer', 'The correct one'], [
          ['Quotient', K(T(c)), K(T(buena.q))],
          ['Remainder', K(T(r)), K(T(buena.r))],
          ['Verdict', S.badge(okId && okGrado ? 'valid' : 'invalid', okId && okGrado ? 'si' : 'no'),
            S.badge(S.pEsCero(buena.r) ? 'exact division' : 'with remainder', 'info')]
        ]);
        h += S.paso(1, 'The identity $D = d \\cdot c + r$ is the <b>check of the division</b>, the same as with whole numbers: ' +
          '$672 = 12 \\cdot 56 + 0$, or $672 = 12 \\cdot 48 + 96$ if the quotient is badly chosen.', 'ap-paso-clave');
        h += S.paso(2, 'Note: the identity alone is not enough. Without the condition $\\text{deg}(r) < \\text{deg}(d)$ there are infinitely many pairs ' +
          '$(c, r)$ that satisfy it; with it, the quotient and remainder are <b>unique</b>.', 'ap-paso-avi');
        h += S.paso(3, 'Another quick check: if the identity holds, it also holds for any numerical value. ' +
          'With $x = 1$:$D(1) = ' + S.pEval(D, new F(1)).valor.txt() + '$ and $d(1) \\cdot c(1) + r(1) = ' +
          S.pEval(recon, new F(1)).valor.txt() + '$.');
        return h;
      });
  };

  S.extraA = true;
})();
