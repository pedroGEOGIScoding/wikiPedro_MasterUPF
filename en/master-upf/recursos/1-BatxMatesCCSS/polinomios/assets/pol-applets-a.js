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
    if (n === 0) return 'null polynomial';
    if (n === 1) return 'monomio';
    if (n === 2) return 'binomio';
    if (n === 3) return 'trinomio';
    if (n === 4) return 'cuatrinomio';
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
    S.shell(node, 'Anatomy of a Polynomial',
      'Write the polynomial with <code>^</code> for exponents and without spaces: <code>1-7x^3+4x+8x^4+6x^5</code>. ' +
      'It also supports products such as <code>2x(x-1)^2</code>, fractional coefficients (<code>x/2+3</code>), and decimals with comma (<code>0,5x^2</code>). ' +
      'The applet sorts the polynomial, reduces the like terms, and analyzes each piece.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '1-7x^3+4x+8x^4+6x^5', ancho: '26rem' },
      { id: 'tab', type: 'check', label: 'View the coefficient table', value: true },
      {
        type: 'presets', list: [
          { label: '1−7x³+4x+8x⁴+6x⁵', title: 'Unordered and with a gap in x²', apply: function (c) { c.p.value = '1-7x^3+4x+8x^4+6x^5'; } },
          { label: '7x³−4x²+1+8x−5x⁴', title: 'The same polynomial, messy', apply: function (c) { c.p.value = '7x^3-4x^2+1+8x-5x^4'; } },
          { label: '4x⁶−2x⁴−3x²−2x+1', title: 'Orderly but incomplete', apply: function (c) { c.p.value = '4x^6-2x^4-3x^2-2x+1'; } },
          { label: 'x³−4x²+5x−2', title: 'Monica and complete', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; } },
          { label: '7x³−6x³+4x²', title: 'Similar terms should be reduced', apply: function (c) { c.p.value = '4x^5-2x^4+7x^3-6x^3+4x^2'; } },
          { label: '−5', title: 'Constant polynomial', apply: function (c) { c.p.value = '-5'; } },
          { label: 'x−x', title: 'Null polynomial', apply: function (c) { c.p.value = 'x-x'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the polynomial P(x)');
        var nulo = S.pEsCero(p);
        var g = S.pGrado(p);
        var L = terminos(p);
        var h = S.expr('Orderly and reduced writing', T(p) + (nulo ? '\\quad\\text{(polynomial null)}' : ''));

        h += S.terminosHTML(p);

        var completo = true;
        if (!nulo) for (var i = 0; i <= g; i++) if (coef(p, i).n === 0n) completo = false;
        var monico = !nulo && S.pLider(p).n === 1n && S.pLider(p).d === 1n;

        h += S.kvs([
          'Grade: <b>' + S.pGradoTxt(p) + '</b>',
          'Main coefficient: <b>' + (nulo ? '—' : K(S.pLider(p).tex(true))) + '</b>',
          'Constant term: <b>' + K(S.pIndep(p).tex(true)) + '</b>',
          'Non-null terms: <b>' + L.length + '</b> (' + nombrePorTerminos(L.length) + ')',
          'Monica: ' + S.badge(monico ? 'yes' : 'no', monico ? 'si' : 'no'),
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
            '$a_k$ go with $x^k$. When a coefficient is worth $0$ the term is not written, but the gap exists.</div>';
        }

        h += S.paso(1, 'It <b>reduce</b> the like terms (those of the same degree) taking common factor the power: ' +
          '$7x^3 - 6x^3 = (7-6)x^3 = x^3$.');
        h += S.paso(2, 'It <b>ordenan</b> powers from highest to lowest. The commutative property of the sum ensures that the polynomial does not change, ' +
          'but this is how you read the degree and the main coefficient in one stroke.', 'ap-paso-clave');
        h += S.paso(3, nulo
          ? 'All coefficients are $0$: is the <b>null polynomial</b> $0(x)$, the only one who is not assigned a degree.'
          : (g === 0
            ? 'Only the constant term remains, so the degree is $0$: the zero degree polynomials are the non-zero real numbers.'
            : 'The greatest exponent with non-zero coefficient is $' + g + '$, then $\\\\text{deg}(P) = ' + g +
            '$ and the main coefficient is $' + S.pLider(p).tex(true) + '$, it can never be zero.'), 'ap-paso-clave');
        return h;
      });
  };

  /* ---------------- 2 · valorHorner ------------------------------- */
  R.valorHorner = function (node) {
    S.shell(node, 'Numerical value: direct substitution and horner',
      'Write the polynomial with <code>^</code> (e.g. <code>3x^4-5x^2+2x-7</code>) and the value of the indeterminate as an integer or fraction: ' +
      '<code>2</code>, <code>-3</code>, <code>1/2</code>. The applet calculates $P(a)$ by the two paths and compares the number of operations.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '3x^4-5x^2+2x-7', ancho: '24rem' },
      { id: 'a', type: 'text', label: 'Value of x', value: '2', ancho: '9rem' },
      { id: 'dir', type: 'check', label: 'See the direct substitution', value: true },
      {
        type: 'presets', list: [
          { label: '3x⁴−5x²+2x−7 in x=2', apply: function (c) { c.p.value = '3x^4-5x^2+2x-7'; c.a.value = '2'; } },
          { label: 'x³−4x²+5x−2 in x=1', title: 'The result is 0: x=1 is root', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = '1'; } },
          { label: '4y³−3y+7 en −1', apply: function (c) { c.p.value = '4x^3-3x+7'; c.a.value = '-1'; } },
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
        var cab = ['Coefficients'], filaC = ['of $P$'], filaH = ['acumulado'];
        for (var j = g; j >= 0; j--) { cab.push(K('a_{' + j + '}')); filaC.push(K(coef(p, j).tex(true))); }
        E.pasos.forEach(function (x) { filaH.push(K(x.tex(true))); });
        h += S.tabla(cab, [filaC, filaH]);

        var lista = E.pasos, det = '';
        for (var m = 1; m < lista.length; m++) {
          det += (m > 1 ? '<br>' : '') + '$' + lista[m - 1].tex(true) + ' \\cdot ' + at + ' + ' +
            coef(p, g - m).tex(true) + ' = ' + lista[m].tex(true) + '$';
        }
        h += S.paso(1, 'Accumulated starts at the main coefficient $' + coef(p, g).tex(true) +
          '$ and in each box <b>multiply by ' + at + ' and the following coefficient is added</b>:' +
          (det ? '<br>' + det : ''), 'ap-paso-clave');
        h += S.paso(2, 'The last accumulated value is the numeric value: $P(' + at + ') = ' + E.valor.tex(true) + '$.');
        h += S.paso(3, 'Why it works: just pull out common factor $x$ repeatedly,' +
          KD('P(x) = \\Bigl(\\cdots\\bigl((a_n x + a_{n-1})x + a_{n-2}\\bigr)x + \\cdots\\Bigr)x + a_0,') +
          'and that nested script is exactly the chain of multiplications and sums of the table.');

        h += S.kvs([
          'Grade: <b>' + g + '</b>',
          'Direct substitution: <b>' + (2 * g - 1 > 0 ? 2 * g - 1 : g) + '</b> products approx. and <b>' + g + '</b> sumas',
          'Horner: <b>' + g + '</b> products and <b>' + g + '</b> sumas',
          E.valor.n === 0n ? 'How $P(' + at + ') = 0$, the Number ' + K(at) + ' is <b>root</b> of $P$' : 'It is not root: value is not zero'
        ]);
        h += '<div class="mx-info">The two paths give the same number, and so it must be: the numerical value does not depend on the method. ' +
          'The advantage of Horner is that you never have to calculate large powers, so fewer errors are made and the calculation is shorter.</div>';
        return h;
      });
  };

  /* ---------------- 3 · graficaValor ------------------------------ */
  R.graficaValor = function (node) {
    S.shell(node, 'The numerical value in the graph',
      'Write the polynomial (e.g. <code>x^3-4x^2+5x-2</code>) and move the slider of $a$. ' +
      'The applet draws the curve $y = P(x)$ and marks the point $\\left(a, P(a)\\right)$: the height of the point <b> is</b> the numerical value.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^3-4x^2+5x-2', ancho: '22rem' },
      { id: 'a', type: 'range', label: 'a', value: 2, min: -4, max: 4, step: 0.5 },
      { id: 'lim', type: 'number', label: 'x from −L to L', value: 4, min: 2, max: 10 },
      {
        type: 'presets', list: [
          { label: 'x³−4x²+5x−2', title: 'It has roots in 1 and 2', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = 2; c.lim.value = 4; } },
          { label: 'x²−4', apply: function (c) { c.p.value = 'x^2-4'; c.a.value = -2; c.lim.value = 4; } },
          { label: 'x²+1', title: 'Does not cut to axis: no real roots', apply: function (c) { c.p.value = 'x^2+1'; c.a.value = 0; c.lim.value = 3; } },
          { label: '−x²+6x−5', apply: function (c) { c.p.value = '-x^2+6x-5'; c.a.value = 3; c.lim.value = 6; } },
          { label: 'x⁴−5x²+4', apply: function (c) { c.p.value = 'x^4-5x^2+4'; c.a.value = 1.5; c.lim.value = 3; } },
          { label: '2x+3', title: 'Grade 1: A straight line', apply: function (c) { c.p.value = '2x+3'; c.a.value = -1.5; c.lim.value = 4; } }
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
          cap: 'Each numerical value is the height of the curve over the point $x = a$. Where the curve crosses the horizontal axis the numerical value is zero: there are the roots.'
        });

        var h = S.resultado(K(S.kf(ya, 4)), 'height of the curve in $x = ' + S.kf(a, 2) + '$');
        h += fig;
        h += S.kvs([
          '$P(' + S.kf(a, 2) + ') = ' + Ex.valor.tex(true) + '$ (exact value)',
          'Sign: ' + S.badge(ya > 1e-9 ? 'positive' : (ya < -1e-9 ? 'negative' : 'zero'), ya === 0 ? 'si' : 'info'),
          'Degree of polynomial: <b>' + S.pGradoTxt(p) + '</b>',
          'Constant term $P(0) = ' + S.pIndep(p).tex(true) + '$'
        ]);
        h += '<div class="mx-info">Observe two facts that will be used throughout the subject: the constant term is always $P(0)$, ' +
          'and the points where the graph intersects the horizontal axis are exactly the values of $x$ with $P(x) = 0$.</div>';
        return h;
      });
  };

  /* ---------------- 4 · igualdadPol ------------------------------- */
  R.igualdadPol = function (node) {
    S.shell(node, 'Equality of polynomials',
      'Write two polynomials (it supports parentheses and products: <code>(x-1)(x+1)</code>) and the applet compares its coefficients one by one. ' +
      'Two polynomials are the same when they match <b>all</b> coefficients of the same degree.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '7x^3-5x^4-4x^2+8x+1', ancho: '20rem' },
      { id: 'q', type: 'text', label: 'Polynomial Q(x)', value: '7x^3-4x^2+1+8x-5x^4', ancho: '20rem' },
      {
        type: 'presets', list: [
          { label: 'Unordered vs. orderly', apply: function (c) { c.p.value = '7x^3-5x^4-4x^2+8x+1'; c.q.value = '7x^3-4x^2+1+8x-5x^4'; } },
          { label: 'x²−1 vs (x−1)(x+1)', apply: function (c) { c.p.value = 'x^2-1'; c.q.value = '(x-1)(x+1)'; } },
          { label: '(x+3)² vs x²+9', title: 'Classic Error', apply: function (c) { c.p.value = '(x+3)^2'; c.q.value = 'x^2+9'; } },
          { label: '(x+3)² vs x²+6x+9', apply: function (c) { c.p.value = '(x+3)^2'; c.q.value = 'x^2+6x+9'; } },
          { label: 'x/2+3 vs 0,5x+3', apply: function (c) { c.p.value = 'x/2+3'; c.q.value = '0,5x+3'; } },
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
              S.badge(ok ? 'match' : 'different', ok ? 'si' : 'no')]
          });
        }
        h += S.tabla(['Grade', 'Coefficient of P', 'coefficient of Q', 'Equal?'], filas);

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
            : 'There is at least one degree to which the coefficients do not match. A value of $x$ where the numerical values differ is sufficient to ensure that $P \\neq Q$.') +
          '</div>';
        h += S.paso(1, 'The <b> equality of polynomials</b> is checked coefficient by coefficient, not by testing values: ' +
          'two different polynomials can coincide on a few points.', 'ap-paso-clave');
        h += S.paso(2, 'The rest is decided at once: $P(x) - Q(x) = ' + T(S.pResta(p, q)) + '$, what is the null polynomial ' +
          (iguales ? 'yes' : 'no') + '.');
        return h;
      });
  };

  /* ---------------- 5 · modeloPol --------------------------------- */
  R.modeloPol = function (node) {
    var MODELOS = {
      coste: {
        txt: '0,5x^2+8x+120', nombre: 'Total cost of production x units',
        ud: '€', min: 0, max: 40,
        expl: 'The Independent Term $120$ is the <b>fixed Cost</b> (rent, insurance): it is paid even if nothing occurs, and coincides with $C(0)$. ' +
          'The term $8x$ is the proportional variable cost and the term $0{,}5x^2$ indicates that producing more expensive each extra unit.'
      },
      ingreso: {
        txt: '25x-0,1x^2', nombre: 'Revenue when selling x units',
        ud: '€', min: 0, max: 40,
        expl: 'If the price goes down when selling more units, the income is no longer proportional: the term appears $-0{,}1x^2$. ' +
          'As $I(0) = 0$, the polynomial has no constant term.'
      },
      beneficio: {
        txt: '25x-0,1x^2-(0,5x^2+8x+120)', nombre: 'Benefit = ingreso − coste',
        ud: '€', min: 0, max: 40,
        expl: 'The benefit is obtained <b>subtracting Polynomials</b>: $B(x) = I(x) - C(x)$. With few units it is negative (fixed costs are not covered) ' +
          'from a certain point on, it becomes positive.'
      },
      area: {
        txt: '(x+4)(x+2)', nombre: 'Area of a rectangle of sides x+4 and x+2',
        ud: 'cm²', min: 0, max: 20,
        expl: 'Multiply the two binomials da $x^2 + 6x + 8$: grade 2 is consistent with an area being a product of two lengths.'
      },
      caja: {
        txt: 'x(20-2x)(12-2x)', nombre: 'Volume of a box without lid (carton 20 × 12 with x-side corners)',
        ud: 'cm³', min: 0, max: 6,
        expl: 'When trimming side squares $x$ at the corners and lifting the lashes, the base measures $20-2x$ by $12-2x$ and the height $x$. ' +
          'Volume is a grade 3 polynomial, and it only makes sense for $0 < x < 6$.'
      }
    };
    S.shell(node, 'Polynomials that model situations',
      'Choose a model and the number of units (or the measure) and the applet develops the polynomial, calculates its numerical value and interprets it. ' +
      'The value of $x$ is written as an integer or decimal point: <code>12</code>, <code>3,5</code>.',
      [{
        id: 'm', type: 'select', label: 'Model', value: 'coste', options: [
          { value: 'coste', label: 'Total cost C(x)' },
          { value: 'ingreso', label: 'Income I(x)' },
          { value: 'beneficio', label: 'Benefit B(x)' },
          { value: 'area', label: 'Area of a rectangle' },
          { value: 'caja', label: 'Volume of a box' }
        ]
      },
      { id: 'x', type: 'text', label: 'Value of x', value: '12', ancho: '9rem' },
      {
        type: 'presets', list: [
          { label: 'Cost of 12 units', apply: function (c) { c.m.value = 'coste'; c.x.value = '12'; } },
          { label: 'Fixed cost (x=0)', apply: function (c) { c.m.value = 'coste'; c.x.value = '0'; } },
          { label: 'Entry of 30 units', apply: function (c) { c.m.value = 'ingreso'; c.x.value = '30'; } },
          { label: 'Benefit with 5 units', title: 'Comes out negative', apply: function (c) { c.m.value = 'beneficio'; c.x.value = '5'; } },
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
        h += S.resultado(K(E.valor.tex(true) + '\\;\\text{' + M.ud + '}'), 'value for $x = ' + x.tex(true) + '$');
        h += '<div class="mx-info">' + M.expl + '</div>';

        var filas = [];
        var paso = (M.max - M.min) / 5;
        for (var i = 0; i <= 5; i++) {
          var xi = new F(Math.round((M.min + i * paso) * 2), 2);
          filas.push({ celdas: [K(xi.tex(true)), K(S.pEval(p, xi).valor.tex(true))] });
        }
        h += S.tabla(['$x$', 'value of the model (' + M.ud + ')'], filas);
        h += S.kvs([
          'Grade: <b>' + S.pGradoTxt(p) + '</b>',
          'Main coefficient: <b>' + K(S.pLider(p).tex(true)) + '</b>',
          'Constant term: <b>' + K(S.pIndep(p).tex(true)) + '</b> (value in $x = 0$)'
        ]);
        h += S.paso(1, 'Modeling consists of translating the statement into a polynomial; from there, answering “how much is it worth for such a quantity?” ' +
          'is simply to calculate a <b>numerical value</b>.', 'ap-paso-clave');
        h += S.paso(2, 'Beware of the domain: although the polynomial is defined for every real number, the problem only admits meaningful values ' +
          '(do not occur $-3$ units are not cut corners of $8$ cm in a carton of $12$ cm wide).');
        return h;
      });
  };

  /* ==================================================================
     2.2 · SUMA, RESTA Y MULTIPLICACIÓN
     ================================================================== */

  /* ---------------- 6 · sumaRestaPol ------------------------------ */
  R.sumaRestaPol = function (node) {
    S.shell(node, 'Add and subtract with the terms aligned',
      'Write the two polynomials with <code>^</code> for the exponents: <code>2x^4-3x^3+2x^2+4x-1</code>. ' +
      'The applet places them one below the other, aligned by degrees, and adds or subtracts column by column.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '2x^4-3x^3+2x^2+4x-1', ancho: '20rem' },
      { id: 'q', type: 'text', label: 'Polynomial Q(x)', value: '7x^4-4x^3-5x+6', ancho: '20rem' },
      {
        id: 'op', type: 'select', label: 'Operation', value: 'mas', options: [
          { value: 'mas', label: 'P(x) + Q(x)' }, { value: 'menos', label: 'P(x) − Q(x)' }]
      },
      {
        type: 'presets', list: [
          { label: 'Classical sum', apply: function (c) { c.p.value = '2x^4-3x^3+2x^2+4x-1'; c.q.value = '7x^4-4x^3-5x+6'; c.op.value = 'mas'; } },
          { label: 'With holes', apply: function (c) { c.p.value = 'x^8-x^7-x^6-2x^3+5x^2-1'; c.q.value = '8x^4-6x^3-2x+1'; c.op.value = 'mas'; } },
          { label: 'Subtract', apply: function (c) { c.p.value = 'x^8-x^7-x^6-2x^3+5x^2-1'; c.q.value = '8x^4-6x^3-2x+1'; c.op.value = 'menos'; } },
          { label: 'Loss of degree', title: 'The main coefficients are opposites', apply: function (c) { c.p.value = '3x^3+4x^2-1'; c.q.value = '-3x^3+5x-3'; c.op.value = 'mas'; } },
          { label: 'The null polynomial comes out', apply: function (c) { c.p.value = 'x^2+3x-4'; c.q.value = 'x^2+3x-4'; c.op.value = 'menos'; } },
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
        if (g > 9) throw Error('Use polynomials of grade 9 at most so that the column table reads well.');

        var cab = [''], f1 = ['P(x)'], f2 = [(resta ? '−Q(x)' : '+Q(x)')], f3 = ['Result'];
        for (var k = g; k >= 0; k--) {
          cab.push(K(k === 0 ? '\\text{indep.}' : (k === 1 ? 'x' : 'x^{' + k + '}')));
          f1.push(coef(p, k).n === 0n ? '<span class="ap-cif-mudo">—</span>' : K(monoTex(coef(p, k), k)));
          f2.push(coef(q, k).n === 0n ? '<span class="ap-cif-mudo">—</span>' : K(monoTex(coef(q, k), k)));
          f3.push(coef(res, k).n === 0n ? '<span class="ap-cif-mudo">0</span>' : K(monoTex(coef(res, k), k)));
        }
        var h = S.tabla(cab, [f1, f2, { clase: 'ap-hi', celdas: f3 }]);
        h += S.expr(resta ? 'P(x) − Q(x)' : 'P(x) + Q(x)', T(res));

        if (resta) h += S.expr('Opposite of Subtracting', '-Q(x) = ' + T(S.pOpuesto(q0)));

        var gr = S.pGrado(res);
        h += S.kvs([
          'Grade of P: <b>' + S.pGradoTxt(p) + '</b>',
          'Grade of Q: <b>' + S.pGradoTxt(q0) + '</b>',
          'Degree of result: <b>' + S.pGradoTxt(res) + '</b>',
          gr === g ? S.badge('the higher degree is preserved', 'si') : S.badge('the grade has gone down', 'no')
        ]);
        h += S.paso(1, 'They add (or subtract) only the coefficients of <b>the same power</b>: like terms. ' +
          'Where one polynomial has no term, the coefficient is $0$ and the column is filled with the other.', 'ap-paso-clave');
        if (resta) h += S.paso(2, 'Subtract is to add the <b>opposite</b>: $P - Q = P + (-Q)$, and $-Q$ you get by changing sign <b>all</b> the coefficients of $Q$. ' +
          'Here most fail: only the first sign is changed.', 'ap-paso-avi');
        h += S.paso(resta ? 3 : 2, gr === g
          ? 'The sum degree is the higher of the two degrees, because the main coefficients have not been cancelled.'
          : 'The degree coefficients $' + g + '$ were opposites and have been nullified: the degree has <b>down</b>. ' +
          'When adding polynomials the degree never increases, but it can decrease.', 'ap-paso-clave');
        return h;
      });
  };

  /* ---------------- 7 · productoCruzado --------------------------- */
  R.productoCruzado = function (node) {
    S.shell(node, 'Multiply with cross product table',
      'Write the two factors (<code>3x^4-2x^2+x-1</code>, <code>-2x^5-3x^3+2</code>). The applet multiplies <b>all</b> terms of one ' +
      'by all of the other, shows the table y then groups equal powers.',
      [{ id: 'p', type: 'text', label: 'Factor P(x)', value: '3x^4-2x^2+x-1', ancho: '19rem' },
      { id: 'q', type: 'text', label: 'Factor Q(x)', value: '-2x^5-3x^3+2', ancho: '19rem' },
      {
        type: 'presets', list: [
          { label: '(3x⁴−2x²+x−1)(−2x⁵−3x³+2)', apply: function (c) { c.p.value = '3x^4-2x^2+x-1'; c.q.value = '-2x^5-3x^3+2'; } },
          { label: '(x+3)(x²−2x+4)', apply: function (c) { c.p.value = 'x+3'; c.q.value = 'x^2-2x+4'; } },
          { label: '(x+1)(x−1)', title: 'Sum for difference', apply: function (c) { c.p.value = 'x+1'; c.q.value = 'x-1'; } },
          { label: '3x²(2x²−4x+6)', title: 'Monomial by polynomial', apply: function (c) { c.p.value = '3x^2'; c.q.value = '2x^2-4x+6'; } },
          { label: '(x⁴+x³+x²+x+1)(x−1)', apply: function (c) { c.p.value = 'x^4+x^3+x^2+x+1'; c.q.value = 'x-1'; } },
          { label: '(2x−1)(2x−1)', title: 'Square of a Difference', apply: function (c) { c.p.value = '2x-1'; c.q.value = '2x-1'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the factor P(x)');
        var q = P(v.q, 'x', 'the factor Q(x)');
        if (S.pEsCero(p) || S.pEsCero(q))
          return S.expr('Output', '0') + '<div class="mx-info">If one factor is the null polynomial, the product is the null polynomial.</div>';
        var TP1 = terminos(p), TQ = terminos(q);
        if (TP1.length > 6 || TQ.length > 6) throw Error('Use factors with a maximum of 6 terms to make the table read well.');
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
        h += '<div class="mx-info">Each square applies the monomial rule ' +
          '$\\left(a x^{n}\\right)\\left(b x^{m}\\right) = a\\,b\\;x^{n+m}$: the coefficients are multiplied and <b>suman</b> the exponents.</div>';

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
        h += S.expr('Output', T(p) === '' ? '' : TP(p) + ' \\cdot ' + TP(q) + ' = ' + T(prod));
        h += S.kvs([
          'Grades: <b>' + S.pGradoTxt(p) + '</b> y <b>' + S.pGradoTxt(q) + '</b>',
          'Product Grade: <b>' + S.pGradoTxt(prod) + '</b> (the <b>sum</b> of the grades)',
          'Calculated outputs: <b>' + (TP1.length * TQ.length) + '</b>',
          'Terms that remain: <b>' + terminos(prod).length + '</b>'
        ]);
        h += S.paso(1, 'The property <b>distributive</b> is the one that authorizes to multiply all by all: $A(B+C) = AB + AC$, applied as many times as necessary.', 'ap-paso-clave');
        h += S.paso(2, 'The product degree is the sum of the degrees because the higher degree term can only come out of multiplying the two ' +
          'coefficients, and its product may not be zero.');
        h += S.paso(3, 'In the beginning there are $' + TP1.length + ' \\cdot ' + TQ.length + ' = ' + (TP1.length * TQ.length) +
          '$ summands; after grouping equal powers $' + terminos(prod).length + '$, always less or the same.');
        return h;
      });
  };

  /* ---------------- 8 · notablesPol ------------------------------- */
  R.notablesPol = function (node) {
    S.shell(node, 'Notable identities with numerical verification',
      'Choose the identity and write the two pieces $A$ and $B$ (usually monomials: <code>3x</code>, <code>2</code>, <code>x^2</code>). ' +
      'The applet develops, shows where each term comes from and checks the equality with a specific value of $x$.',
      [{
        id: 't', type: 'select', label: 'Identity', value: 'suma2', options: [
          { value: 'suma2', label: '(A + B)²' }, { value: 'resta2', label: '(A − B)²' },
          { value: 'sumapordif', label: '(A + B)(A − B)' }, { value: 'suma3', label: '(A + B)³' },
          { value: 'resta3', label: '(A − B)³' }]
      },
      { id: 'a', type: 'text', label: 'A', value: 'x', ancho: '8rem' },
      { id: 'b', type: 'text', label: 'B', value: '3', ancho: '8rem' },
      { id: 'x', type: 'number', label: 'Check in x =', value: 2, min: -9, max: 9 },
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
        var A = P(v.a, 'x', 'part A');
        var B = P(v.b, 'x', 'the B piece');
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
        h += S.tabla(['Part of the formula', 'A and B are worth'], piezas.map(function (t) {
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
        h += S.tabla(['$x$', '$A(x)$', '$B(x)$', 'Left side', 'Right side', 'Coincid?'],
          [{
            celdas: [K(String(x)), K(a.tex(true)), K(b.tex(true)), K(izq.tex(true)), K(der.tex(true)),
              S.badge(ok ? 'yes' : 'no', ok ? 'si' : 'no')]
          }]);

        h += S.paso(1, 'A remarkable identity is not a magic formula: it is the result of multiplying and grouping. ' +
          'The two terms $AB$ of the square appear because $A \\cdot B$ and $B \\cdot A$ are similar terms and are added together.', 'ap-paso-clave');
        h += S.paso(2, 'Checking with a particular value does not prove identity, but <b>detects errors</b>: if the two sides do not match, ' +
          'i\'m sure the development is wrong.');
        h += '<div class="mx-info">Very common mistake: $\\left(A+B\\right)^2 \\neq A^2 + B^2$. It lacks the double product, which here is worth ' +
          '$' + T(S.pEscala(AB, new F(2))) + '$.</div>';
        return h;
      });
  };

  /* ---------------- 9 · cuadradoGeom ----------------------------- */
  R.cuadradoGeom = function (node) {
    S.shell(node, 'Geometric proof of the square of a sum',
      'Choose two lengths $a$ and $b$ (integers from 1 to 10) and the applet breaks down the side square $a+b$ into four pieces. ' +
      'By adding their areas, identity is obtained.',
      [{ id: 'a', type: 'number', label: 'a', value: 5, min: 1, max: 10 },
      { id: 'b', type: 'number', label: 'b', value: 3, min: 1, max: 10 },
      { id: 'dif', type: 'check', label: 'See also the square of the difference', value: false },
      {
        type: 'presets', list: [
          { label: 'a=5, b=3', apply: function (c) { c.a.value = 5; c.b.value = 3; c.dif.checked = false; } },
          { label: 'a=7, b=2', apply: function (c) { c.a.value = 7; c.b.value = 2; c.dif.checked = false; } },
          { label: 'a=b=4', title: 'The four pieces are the same', apply: function (c) { c.a.value = 4; c.b.value = 4; c.dif.checked = false; } },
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
        body += S.txt(W / 2, 46, 'The square on the side a + b = ' + (a + b) + ' it is divided into four pieces',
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
        body += S.txt(xr, y0 + 30, 'Large square area', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 62, '(a + b)² = ' + (a + b) + '² = ' + Math.pow(a + b, 2), { size: 20, fill: COL.azulOsc, anchor: 'start' });
        body += S.txt(xr, y0 + 116, 'Sum of the four pieces', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 148, 'a² + a·b + a·b + b²', { size: 20, fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 178, '= ' + (a * a) + ' + ' + (a * b) + ' + ' + (a * b) + ' + ' + (b * b) + ' = ' + Math.pow(a + b, 2),
          { size: 20, fill: COL.verde, anchor: 'start' });
        body += S.txt(xr, y0 + 232, 'The two equal rectangles', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 262, 'explain the double product 2ab', { size: 19, fill: COL.naranja, anchor: 'start' });

        var h = S.svgWrap(body, W, H, 'Side square a+b divided into four pieces',
          'The area of the large square can be counted in two ways: as $(a+b)^2$ or by adding the four pieces together. The two accounts have to do the same.');
        h += S.expr('Identity read in the figure', '\\left(a + b\\right)^{2} = a^{2} + 2ab + b^{2}');
        h += S.expr('With these numbers', '\\left(' + a + ' + ' + b + '\\right)^{2} = ' + (a * a) + ' + 2 \\cdot ' + a + ' \\cdot ' + b +
          ' + ' + (b * b) + ' = ' + Math.pow(a + b, 2));
        if (v.dif) {
          if (b >= a) h += '<div class="mx-info">To see the square of the difference you need $a > b$; test with $a = 8$ and $b = 3$.</div>';
          else {
            h += S.expr('Square of the difference', '\\left(a - b\\right)^{2} = a^{2} - 2ab + b^{2}');
            h += '<div class="mx-info">It reads in the same figure: to the side square $a$ are removed the two rectangles $ab$, ' +
              'but in doing so it has been taken away <b>twice</b> el Cuadradito $b^2$, so it has to be returned. With $a = ' + a + '$ y $b = ' + b +
              '$: $' + (a * a) + ' - 2 \\cdot ' + (a * b) + ' + ' + (b * b) + ' = ' + Math.pow(a - b, 2) + ' = ' + (a - b) + '^2$.</div>';
          }
        }
        h += S.paso(1, 'Counting the same area in two different ways is a complete demonstration for positive lengths.', 'ap-paso-clave');
        h += S.paso(2, 'Algebraic identity goes further than the figure: it also applies to negative numbers and to any polynomials in the place of $a$ and $b$.');
        return h;
      });
  };

  /* ---------------- 10 · trianguloPascal ------------------------- */
  R.trianguloPascal = function (node) {
    S.shell(node, 'Tartaglia triangle and Newton binomial',
      'Choose the exponent $n$ (from 0 to 10) and, if you want, the pieces $A$ and $B$ of the binomial (<code>x</code>, <code>2</code>, <code>3x</code>...). ' +
      'The row $n$ of the triangle gives the coefficients of the development of $\\left(A+B\\right)^n$.',
      [{ id: 'n', type: 'range', label: 'n', value: 4, min: 0, max: 10, step: 1 },
      { id: 'a', type: 'text', label: 'A', value: 'x', ancho: '8rem' },
      { id: 'b', type: 'text', label: 'B', value: '2', ancho: '8rem' },
      {
        id: 'sg', type: 'select', label: 'Binomio', value: 'mas', options: [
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
        var A = P(v.a, 'x', 'part A');
        var B = P(v.b, 'x', 'the B piece');
        var neg = (v.sg === 'menos');

        /* figura del triángulo */
        var W = 1000, H = 120 + (n + 1) * 40, filas = [];
        for (var i = 0; i <= n; i++) {
          var f = [];
          for (var k = 0; k <= i; k++) f.push(comb(i, k));
          filas.push(f);
        }
        var body = S.txt(W / 2, 44, 'Tartaglia (or Pascal\'s) triangle to the row ' + n,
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
        var h = S.svgWrap(body, W, Math.max(380, Math.min(620, H + 30)), 'Tartaglia Triangle',
          'The row $n$ has $n+1$ numbers, starts and ends at $1$ and is symmetrical. Each inner number is the sum of the two above.');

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
          [['coeficiente'].concat(filaN.map(function (c) { return K(String(c)); })),
          ['term'].concat(filaN.map(function (c, k) {
            return K(((c === 1) ? '' : String(c)) + letraPot('a', n - k) + letraPot('b', k) || '1');
          }))]);
        h += S.kvs([
          'Number of terms: <b>' + (n + 1) + '</b>',
          'Sum of the row: <b>' + Math.pow(2, n) + ' = 2^' + n + '</b>',
          'Degree of development: <b>' + S.pGradoTxt(pot) + '</b>',
          neg ? 'The signs alternate: $+,-,+,-\\ldots$' : 'All signs are $+$'
        ]);
        h += S.paso(1, 'In each term the exponents of $a$ and $b$ always add $' + n + '$: hence the degree of development is $n$ times the degree of binomial.', 'ap-paso-clave');
        h += S.paso(2, 'The row $n$ is constructed by adding the two numbers above, or with the combinatorial numbers ' +
          '$\\binom{n}{k} = \\dfrac{n!}{k!\\,(n-k)!}$. For $n = 2$ and $n = 3$ the usual notable identities are obtained.');
        h += S.paso(3, 'If the binomial is a difference, write $A - B = A + (-B)$: the odd powers of $-B$ are negative and therefore the signs alternate.');
        return h;
      });
  };

  /* ==================================================================
     2.3 · DIVISIÓN DE POLINOMIOS
     ================================================================== */

  /* ---------------- 11 · divisionLargaPaso ----------------------- */
  R.divisionLargaPaso = function (node) {
    S.shell(node, 'Long division step by step',
      'Write the dividend and divisor with <code>^</code> (e.g. <code>6x^4+11x^3-9x^2-25x+10</code> between <code>2x^2+x-3</code>). ' +
      'The applet makes the division in the usual box and explains each stage.',
      [{ id: 'a', type: 'text', label: 'Dividend D(x)', value: '6x^4+11x^3-9x^2-25x+10', ancho: '20rem' },
      { id: 'b', type: 'text', label: 'Divider d(x)', value: '2x^2+x-3', ancho: '16rem' },
      {
        type: 'presets', list: [
          { label: '(6x⁴+11x³−9x²−25x+10) : (2x²+x−3)', apply: function (c) { c.a.value = '6x^4+11x^3-9x^2-25x+10'; c.b.value = '2x^2+x-3'; } },
          { label: '(x³+4x²−2x+1) : (x+5)', apply: function (c) { c.a.value = 'x^3+4x^2-2x+1'; c.b.value = 'x+5'; } },
          { label: '(x⁶−2x⁴+3x³−2x+6) : (x−1)', apply: function (c) { c.a.value = 'x^6-2x^4+3x^3-2x+6'; c.b.value = 'x-1'; } },
          { label: 'Exact division', title: 'The rest comes out 0', apply: function (c) { c.a.value = 'x^3-4x^2+5x-2'; c.b.value = 'x-2'; } },
          { label: 'Fractional coefficients', apply: function (c) { c.a.value = '2x^3+x-1'; c.b.value = '2x-1'; } },
          { label: 'Major grade divider', title: 'It cannot be divided', apply: function (c) { c.a.value = '3x^2+2x-1'; c.b.value = '5x^4+1'; } }
        ]
      }],
      function (v) {
        var A = P(v.a, 'x', 'the dividend D(x)');
        var B = P(v.b, 'x', 'the divisor d(x)');
        if (S.pEsCero(B)) throw Error('The divisor cannot be the null polynomial: it cannot be divided by zero.');
        var gA = S.pGrado(A), gB = S.pGrado(B);
        var D = S.pDiv(A, B);
        var h = '';

        if (gA < gB) {
          h += S.expr('Quotient', '0') + S.expr('Rest', T(A));
          h += '<div class="ap-card ap-card-ko"><span class="ap-card-tit">The divisor has a degree greater than the dividend</span>' +
            'Here $\\\\text{deg}(D) = ' + S.pGradoTxt(A) + '$ and $\\\\text{deg}(d) = ' + S.pGradoTxt(B) + '$. ' +
            'The division cannot be started: the quotient is the null polynomial and the rest is the dividend itself, ' +
            'just as when dividing $3$ between $7$ in the whole. And it fits the identity: $' + T(A) + ' = ' + TP(B) + ' \\cdot 0 + ' + T(A) + '$.</div>';
          return h;
        }

        h += S.divisionLargaHTML(A, B);
        h += S.expr('Ratio c(x)', T(D.q)) + S.expr('Rest r(x)', T(D.r));

        D.pasos.forEach(function (s, i) {
          var texto = 'Partial dividend $' + s.dividendoTex + '$. His term of greatest degree between that of the divisor $' + s.monoTex +
            '$, which is the next term of quotient. It multiplies throughout the divider, $' + s.productoTex +
            '$, and subtracts: remains $' + s.restoTex + '$.';
          h += S.paso(i + 1, texto, i === D.pasos.length - 1 ? 'ap-paso-clave' : '');
        });
        h += S.paso(D.pasos.length + 1, 'The degree of $' + T(D.r) + '$ is already less than the divisor degree, so the process ends: that is the <b>rest</b>.',
          'ap-paso-clave');

        var exacta = S.pEsCero(D.r);
        h += S.kvs([
          'Degree of dividend: <b>' + S.pGradoTxt(A) + '</b>',
          'Divisor Grade: <b>' + S.pGradoTxt(B) + '</b>',
          'Quotient Grade: <b>' + S.pGradoTxt(D.q) + '</b>',
          'Degree of rest: <b>' + S.pGradoTxt(D.r) + '</b>',
          'Stages: <b>' + D.pasos.length + '</b>',
          exacta ? S.badge('exact division', 'si') : S.badge('division with rest', 'info')
        ]);
        h += S.expr('Identity of the Division', T(A) + ' = ' + TP(B) + ' \\cdot ' + TP(D.q) + (exacta ? '' : ' + ' + TP(D.r)));
        h += '<div class="mx-info">' + (exacta
          ? 'As the remainder is null, $d(x)$ it is a <b>divider</b> of $D(x)$ and $D(x)$ is multiple of $d(x)$.'
          : 'The remainder is not null: the division is not exact and $d(x)$ does not divide $D(x)$.') +
          ' Note that the ratio is always $\\text{grade}(D) - \\text{grade}(d)$.</div>';
        return h;
      });
  };

  /* ---------------- 12 · divisionMonomio ------------------------- */
  R.divisionMonomio = function (node) {
    S.shell(node, 'Divide by a monomial, term to term',
      'Writes the dividend and the divisor monomial by its coefficient and degree. For example, dividend ' +
      '<code>8x^4-2x^3-2x^2-x+4</code> and divider $4x$ (coefficient <code>4</code>, grade <code>1</code>).',
      [{ id: 'p', type: 'text', label: 'Dividend D(x)', value: '8x^4-2x^3-2x^2-x+4', ancho: '20rem' },
      { id: 'k', type: 'text', label: 'Monomial coefficient', value: '4', ancho: '9rem' },
      { id: 'g', type: 'number', label: 'Degree of monomial', value: 1, min: 0, max: 5 },
      {
        type: 'presets', list: [
          { label: '(8x⁴−2x³−2x²−x+4) : 4x', apply: function (c) { c.p.value = '8x^4-2x^3-2x^2-x+4'; c.k.value = '4'; c.g.value = 1; } },
          { label: '(6x⁵−9x³+3x²) : 3x²', title: 'Exact division', apply: function (c) { c.p.value = '6x^5-9x^3+3x^2'; c.k.value = '3'; c.g.value = 2; } },
          { label: '(x⁴+x²+1) : x³', apply: function (c) { c.p.value = 'x^4+x^2+1'; c.k.value = '1'; c.g.value = 3; } },
          { label: '(12x³−4x²+8x) : 4', title: 'Grade 0: product to be scaled', apply: function (c) { c.p.value = '12x^3-4x^2+8x'; c.k.value = '4'; c.g.value = 0; } },
          { label: '(5x³+2x) : 2x²', apply: function (c) { c.p.value = '5x^3+2x'; c.k.value = '2'; c.g.value = 2; } },
          { label: '(x²+1) : x⁵', title: 'The divisor has a higher degree', apply: function (c) { c.p.value = 'x^2+1'; c.k.value = '1'; c.g.value = 5; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'the dividend D(x)');
        var k = S.fraccionTxt(v.k, 'The coefficient of the monomial');
        if (k.n === 0n) throw Error('The coefficient of the monomial cannot be 0: the divisor cannot be the null polynomial. Write for example 4.');
        var g = S.entero(v.g, 0, 5, 'The degree of monomial');
        var B = S.pMono(k, g);
        var filas = [], q = S.CERO(), r = S.CERO();
        terminos(p).forEach(function (t) {
          var reparto;
          if (t.g >= g) {
            var c2 = t.c.entre(k);
            q = S.pSuma(q, S.pMono(c2, t.g - g));
            reparto = ['the Quotient', K(monoTex(c2, t.g - g))];
          } else {
            r = S.pSuma(r, S.pMono(t.c, t.g));
            reparto = ['to the rest', K(monoTex(t.c, t.g))];
          }
          filas.push({
            clase: t.g >= g ? '' : 'ap-ko',
            celdas: [K(monoTex(t.c, t.g)), K('\\dfrac{' + monoTex(t.c, t.g) + '}{' + monoTex(k, g) + '}'), reparto[0], reparto[1]]
          });
        });
        var h = S.expr('Proposed division', '\\dfrac{' + T(p) + '}{' + monoTex(k, g) + '}');
        h += S.tabla(['Dividend term', 'Divided by monomial', 'Va', 'Result'], filas);
        h += S.expr('Ratio c(x)', T(q)) + S.expr('Rest r(x)', T(r));

        var D = S.pDiv(p, B);
        var ok = S.pIgual(D.q, q) && S.pIgual(D.r, r);
        h += S.kvs([
          'Splitter: <b>' + K(monoTex(k, g)) + '</b> (degree ' + g + ')',
          'Degree of rest: <b>' + S.pGradoTxt(r) + '</b>',
          S.pEsCero(r) ? S.badge('exact division', 'si') : S.badge('remains', 'info'),
          'Matches the general algorithm: ' + S.badge(ok ? 'yes' : 'no', ok ? 'si' : 'no')
        ]);
        h += S.paso(1, 'Dividing by a monomial is pure division: each term of the dividend is divided by the monomial using ' +
          '$\\dfrac{a x^{n}}{b x^{m}} = \\dfrac{a}{b} x^{n-m}$.', 'ap-paso-clave');
        h += S.paso(2, 'The terms of degree<b> less</b> than the divisor cannot be divided without negative exponents appearing ' +
          '(and that is no longer a polynomial: those terms stay as they are in the <b>rest</b>.', 'ap-paso-avi');
        h += S.paso(3, 'Check: $' + TP(B) + ' \\cdot ' + TP(q) + (S.pEsCero(r) ? '' : ' + ' + TP(r)) + ' = ' +
          T(S.pSuma(S.pMult(B, q), r)) + '$, this is the starting dividend.');
        if (g === 0) h += '<div class="mx-info">With degree $0$ the divisor is a number: dividing between it is multiplying by its inverse, ' +
          'that is, a product to scale. The rest is always nil.</div>';
        return h;
      });
  };

  /* ---------------- 13 · pruebaDivision -------------------------- */
  R.pruebaDivision = function (node) {
    S.shell(node, 'Identity checker D = d · c + r',
      'Write the dividend, divisor and <b>your</b> quotient and remainder (leave the remainder at <code>0</code> if you think the division is accurate). ' +
      'The applet checks the two conditions: that the identity is fulfilled and that the degree of the rest is less than that of the divisor.',
      [{ id: 'd', type: 'text', label: 'Dividend D(x)', value: 'x^4-3x^2+2x-1', ancho: '17rem' },
      { id: 'v', type: 'text', label: 'Divider d(x)', value: 'x^2-2x+1', ancho: '14rem' },
      { id: 'c', type: 'text', label: 'Your quotient c(x)', value: 'x^2+2x', ancho: '14rem' },
      { id: 'r', type: 'text', label: 'Your remainder r(x)', value: '-1', ancho: '11rem' },
      {
        type: 'presets', list: [
          { label: 'Right', apply: function (c) { c.d.value = 'x^4-3x^2+2x-1'; c.v.value = 'x^2-2x+1'; c.c.value = 'x^2+2x'; c.r.value = '-1'; } },
          { label: 'Rest of degree too high', apply: function (c) { c.d.value = 'x^4-3x^2+2x-1'; c.v.value = 'x^2-2x+1'; c.c.value = 'x^2'; c.r.value = '2x^3-4x^2+2x-1'; } },
          { label: 'Wrong ratio', apply: function (c) { c.d.value = 'x^3+4x^2-2x+1'; c.v.value = 'x+5'; c.c.value = 'x^2-x+3'; c.r.value = '14'; } },
          { label: 'The same, well done', apply: function (c) { c.d.value = 'x^3+4x^2-2x+1'; c.v.value = 'x+5'; c.c.value = 'x^2-x+3'; c.r.value = '-14'; } },
          { label: 'Exacta', apply: function (c) { c.d.value = 'x^3-4x^2+5x-2'; c.v.value = 'x-1'; c.c.value = 'x^2-3x+2'; c.r.value = '0'; } },
          { label: 'With fractions', apply: function (c) { c.d.value = '2x^3+x-1'; c.v.value = '2x-1'; c.c.value = 'x^2+x/2+3/4'; c.r.value = '-1/4'; } }
        ]
      }],
      function (vv) {
        var D = P(vv.d, 'x', 'the dividend D(x)');
        var d = P(vv.v, 'x', 'the divisor d(x)');
        if (S.pEsCero(d)) throw Error('The divisor cannot be the null polynomial: the identity of the division requires d(x) other than zero.');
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
          (okId ? 'It is true: when reconstructing, the dividend comes out exactly.'
            : 'It doesn\'t work. The difference is $' + T(S.pResta(D, recon)) + '$, which should be the null polynomial.') + '</div>' +
          '<div class="ap-card ' + (okGrado ? 'ap-card-ok' : 'ap-card-ko') + '"><span class="ap-card-tit">Condition of degree of the rest</span>' +
          'deg($r$) = ' + S.pGradoTxt(r) + ' and grade($d$) = ' + S.pGradoTxt(d) + '. ' +
          (okGrado ? 'Correct: the remainder has a degree less than the divisor (or is null).'
            : 'Failure: with this remainder the division <b> has not ended</b>, it can still be further divided.') + '</div></div>';

        var buena = S.pDiv(D, d);
        h += S.tabla(['', 'Your answer', 'The right one'], [
          ['Quotient', K(T(c)), K(T(buena.q))],
          ['Rest', K(T(r)), K(T(buena.r))],
          ['Verdict', S.badge(okId && okGrado ? 'valid' : 'invalid', okId && okGrado ? 'si' : 'no'),
            S.badge(S.pEsCero(buena.r) ? 'exact division' : 'with rest', 'info')]
        ]);
        h += S.paso(1, 'The identity $D = d \\cdot c + r$ is the <b>proof of Division</b>, the same as in whole numbers: ' +
          '$672 = 12 \\cdot 56 + 0$, or $672 = 12 \\cdot 48 + 96$ if the quotient is chosen wrong.', 'ap-paso-clave');
        h += S.paso(2, 'But identity alone is not enough. Without the condition $\\text{grade}(r) < \\text{grade}(d)$ there are infinite pairs ' +
          '$(c, r)$ and they are the ones who do it, and the rest of it <b>single</b>.', 'ap-paso-avi');
        h += S.paso(3, 'Another quick check: if the identity is met, it is also met for any numerical value. ' +
          'With $x = 1$:$D(1) = ' + S.pEval(D, new F(1)).valor.txt() + '$ and $d(1) \\cdot c(1) + r(1) = ' +
          S.pEval(recon, new F(1)).valor.txt() + '$.');
        return h;
      });
  };

  S.extraA = true;
})();
