/* =====================================================================
   pol-applets-b.js · Tema 2 «Polinomios y fracciones algebraicas»
   Ruta: 1-BatxMatesCCSS/polinomios/assets/pol-applets-b.js

   MÓDULO B · apartados 4 y 5:
     4 Ruffini y teorema del resto
         ruffiniPaso · ruffiniVsLarga · teoremaResto ·
         ruffiniEncadenado · ruffiniAxB
     5 Raíces de un polinomio. Propiedades
         raicesEnteras · raizRacionalPQ · multiplicidadGrafica ·
         constructorRaices · vieteNumerico

   Depende del núcleo window.POL (assets/pol-applets.js). Sin librerías
   externas, sin OJS, sin CDN: solo JS de navegador.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.POL;
  if (!S) { console.error('[polynomials] missing pol-applets.js'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, P = S.parsePol, T = S.pTex, COL = S.COL;
  var Frac = S.Frac, F0 = function (n, d) { return new Frac(n, d === undefined ? 1 : d); };

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Polinomio x - a a partir de una raíz a (Frac) */
  function binomio(a) { return S.pDe([a.opuesto(), F0(1)]); }

  /* Escritura bonita del divisor x - a: si a es negativo sale x + |a| */
  function divisorTex(a) {
    if (a.n === 0n) return 'x';
    var neg = a.n < 0n;
    var abs = new Frac(neg ? -a.n : a.n, a.d);
    return 'x ' + (neg ? '+' : '-') + ' ' + abs.tex(true);
  }

  /* Lee un polinomio y controla el grado, para que las tablas quepan */
  function leePol(txt, etiqueta, gmax) {
    var p = P(txt, 'x', etiqueta || 'the polynomial P(x)');
    if (S.pEsCero(p)) throw Error('You entered the zero polynomial. Enter a polynomial with at least one term, for example x^3-4x^2+5x-2.');
    if (S.pGrado(p) > (gmax || 8)) {
      throw Error('In this applet the degree cannot exceed ' + (gmax || 8) +
        ' so that the table is easy to read. Try something like x^4-1.');
    }
    return p;
  }

  /* Lee una lista de números racionales separados por espacios o comas */
  function leeRaices(txt, max) {
    var s = String(txt || '').trim();
    if (!s) throw Error('Enter the roots separated by spaces. Integers and fractions are allowed: 2 -1 1/2');
    var partes = s.split(/[\s;,]+/).filter(Boolean);
    if (!partes.length) throw Error('Write at least one root. Example: 2 -1 1/2');
    if (partes.length > (max || 6)) {
      throw Error('At most ' + (max || 6) + ' roots (repeat a root to give it multiplicity). Example: 1 1 -2');
    }
    return partes.map(function (t) { return S.fraccionTxt(t, 'The root “' + t + '”'); });
  }

  /* Escribe «a + b = c» con signos correctos cuando b es negativo */
  function sumaTex(a, b, c) {
    var neg = b.n < 0n;
    var abs = new Frac(neg ? -b.n : b.n, b.d);
    return a.tex(true) + (neg ? ' - ' : ' + ') + abs.tex(true) + ' = ' + c.tex(true);
  }

  /* Suma de fracciones de una lista */
  function sumaFrac(lista) {
    var s = F0(0);
    lista.forEach(function (f) { s = s.mas(f); });
    return s;
  }
  function prodFrac(lista) {
    var s = F0(1);
    lista.forEach(function (f) { s = s.por(f); });
    return s;
  }

  /* Rango vertical razonable para dibujar un polinomio en [xmin, xmax] */
  function rangoY(p, xmin, xmax) {
    var vals = [], i, y;
    for (i = 0; i <= 400; i++) {
      y = S.pEvalNum(p, xmin + (xmax - xmin) * i / 400);
      if (Number.isFinite(y)) vals.push(Math.abs(y));
    }
    if (!vals.length) return 5;
    vals.sort(function (a, b) { return a - b; });
    var m = vals[Math.floor(vals.length * 0.72)] * 1.8;
    if (!Number.isFinite(m) || m < 1.5) m = 1.5;
    if (m > 400) m = 400;
    return Math.ceil(m);
  }

  /* Gráfica de un polinomio con sus raíces marcadas.
     raices = [{raiz:Frac, mult:n}]                                    */
  function graficaPol(p, raices, cap) {
    var xs = raices.map(function (r) { return r.raiz.val(); });
    var lo = xs.length ? Math.min.apply(null, xs) : -2;
    var hi = xs.length ? Math.max.apply(null, xs) : 2;
    if (hi - lo < 3) { var c = (lo + hi) / 2; lo = c - 2; hi = c + 2; }
    else { lo -= 1; hi += 1; }
    lo = Math.floor(lo); hi = Math.ceil(hi);
    var M = rangoY(p, lo, hi);
    var puntos = raices.map(function (r) {
      return {
        x: r.raiz.val(), y: 0,
        col: r.mult % 2 === 0 ? COL.morado : COL.rojo,
        tex: 'x = ' + r.raiz.tex(true)
      };
    });
    return S.ejes({
      xmin: lo, xmax: hi, ymin: -M, ymax: M, W: 1000, H: 540,
      paso: Math.max(1, Math.round((hi - lo) / 10)),
      pasoY: Math.max(1, Math.round(2 * M / 8)),
      curvas: [{ f: function (x) { return S.pEvalNum(p, x); }, col: COL.azul, label: 'y = P(x)', lx: 700, ly: 70 }],
      puntos: puntos,
      label: 'Graph of a polynomial with its roots marked',
      cap: cap
    }) + S.leyenda([
      [COL.rojo, 'Multiplicity <b>odd</b>: the graph <b>crosses</b> the x-axis.'],
      [COL.morado, 'Multiplicity <b>even</b>: the graph <b>bounces</b> and does not change sign.']
    ]);
  }

  /* ==================================================================
     APARTADO 4 · RUFFINI Y TEOREMA DEL RESTO
     ================================================================== */

  /* ---------------- 4.1 ruffiniPaso -------------------------------- */
  R.ruffiniPaso = function (node) {
    S.shell(node, 'Ruffini step by step',
      'Write the polynomial with <code>^</code> for exponents and without spaces: <code>4x^3-x^2+3x+1</code>. ' +
      'It also accepts products such as <code>2x(x-1)^2</code>. In the divisor box type only the number <b>a</b> ' +
      'of the divisor $x - a$: if you want to divide by $x + 3$, type <code>-3</code>. Fractions are allowed: <code>1/2</code>.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '4x^3-x^2+3x+1', ancho: '22rem' },
      { id: 'a', type: 'text', label: 'Value of a (divisor x − a)', value: '-2', ancho: '10rem' },
      {
        type: 'presets', list: [
          { label: '4x³−x²+3x+1 ÷ (x+2)', apply: function (c) { c.p.value = '4x^3-x^2+3x+1'; c.a.value = '-2'; } },
          { label: 'x³−4x²+5x−2 ÷ (x−2)', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = '2'; } },
          { label: 'x⁴−1 ÷ (x+1) · with gaps', apply: function (c) { c.p.value = 'x^4-1'; c.a.value = '-1'; } },
          { label: '−x⁴+2x³+5x−4 ÷ (x−3)', apply: function (c) { c.p.value = '-x^4+2x^3+5x-4'; c.a.value = '3'; } },
          { label: '2x²−3x+1 ÷ (x−1/2)', apply: function (c) { c.p.value = '2x^2-3x+1'; c.a.value = '1/2'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var a = S.fraccionTxt(v.a, 'The value of a');
        var rf = S.ruffini(p, a);
        var n = rf.arriba.length;

        var h = S.expr('Division set up',
          '\\dfrac{' + T(p) + '}{' + divisorTex(a) + '}');

        h += '<p>The coefficients of $P(x)$, ordered from highest to lowest degree and with a <b>0</b> in each missing term, are ' +
          S.kvs(rf.arriba.map(function (c, i) {
            return K('a_{' + (n - 1 - i) + '} = ' + c.tex(true));
          })) + '</p>';

        h += S.ruffiniHTML(p, a);

        var filas = [];
        filas.push(['0', 'The leading coefficient is brought down', '—',
          K(rf.baja[0].tex(true))]);
        for (var j = 1; j < n; j++) {
          filas.push([
            String(j),
            K(rf.baja[j - 1].tex(true) + ' \\cdot ' + (a.n < 0n ? '\\left(' + a.tex(true) + '\\right)' : a.tex(true)) + ' = ' + rf.sube[j].tex(true)),
            K(sumaTex(rf.arriba[j], rf.sube[j], rf.baja[j])),
            K(rf.baja[j].tex(true)) + (j === n - 1 ? ' ' + S.badge('remainder', rf.resto.n === 0n ? 'si' : 'info') : '')
          ]);
        }
        h += S.tabla(['Step', 'You multiply by ' + K(a.tex(true)), 'You add the column', 'You write it below'], filas);

        h += S.expr('Quotient C(x)', T(rf.cociente));
        h += S.expr('Remainder R', rf.resto.tex(true));

        var ok = S.pIgual(S.pSuma(S.pMult(rf.cociente, binomio(a)), [rf.resto]), p);
        h += S.expr('Check',
          T(p) + ' = \\left(' + divisorTex(a) + '\\right)\\left(' + T(rf.cociente) + '\\right)' +
          (rf.resto.n === 0n ? '' : ' + \\left(' + rf.resto.tex(true) + '\\right)'));
        h += '<p>' + S.badge(ok ? 'The division identity holds' : 'check your data', ok ? 'si' : 'no') +
          ' The degree of the quotient is ' + K(String(S.pGrado(rf.cociente))) +
          ', one less than that of the dividend, and the remainder is always a number.</p>';
        if (rf.resto.n === 0n) {
          h += '<p>' + S.badge('exact division', 'si') + ' Since the remainder is 0, ' + K(divisorTex(a)) +
            ' is a factor of $P(x)$ and ' + K('x = ' + a.tex(true)) + ' it is a root.</p>';
        }
        return h;
      });
  };

  /* ---------------- 4.2 ruffiniVsLarga ----------------------------- */
  R.ruffiniVsLarga = function (node) {
    S.shell(node, 'Ruffini versus long division',
      'The same division done in both ways. Enter the polynomial with <code>^</code> and without spaces ' +
      '(<code>x^4+4x^2-2x+1</code>) and in the other box the number <b>a</b> of the divisor $x - a$ ' +
      '(to divide by $x + 5$ type <code>-5</code>).',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^3+4x^2-2x+1', ancho: '22rem' },
      { id: 'a', type: 'text', label: 'Value of a (divisor x − a)', value: '-5', ancho: '10rem' },
      {
        type: 'presets', list: [
          { label: 'x³+4x²−2x+1 ÷ (x+5)', apply: function (c) { c.p.value = 'x^3+4x^2-2x+1'; c.a.value = '-5'; } },
          { label: '4x³−x²+3x+1 ÷ (x+2)', apply: function (c) { c.p.value = '4x^3-x^2+3x+1'; c.a.value = '-2'; } },
          { label: 'x⁴+2x³−4x+1 ÷ (x−1)', apply: function (c) { c.p.value = 'x^4+2x^3-4x+1'; c.a.value = '1'; } },
          { label: '3x²+x−1 ÷ (x−1)', apply: function (c) { c.p.value = '3x^2+x-1'; c.a.value = '1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'the polynomial P(x)', 6);
        var a = S.fraccionTxt(v.a, 'The value of a');
        var d = binomio(a);
        var D = S.pDiv(p, d);
        var rf = S.ruffini(p, a);

        var h = S.expr('Divisor', divisorTex(a) + '\\quad\\Rightarrow\\quad a = ' + a.tex(true));
        h += '<h5>Long division, term by term</h5>';
        h += S.divisionLargaHTML(p, d);
        h += '<h5>The same division with Ruffini, using only the coefficients</h5>';
        h += S.ruffiniHTML(p, a);

        var filas = D.pasos.map(function (s, i) {
          return [
            String(i + 1),
            K(s.monoTex),
            K(s.productoTex),
            K(s.restoTex)
          ];
        });
        h += S.tabla(['Long division step', 'Monomial of the quotient', 'What is subtracted', 'New Dividend'], filas);

        h += '<p>Each monomial of the long-division quotient is exactly a number from Ruffini\'s bottom row: ' +
          S.kvs(S.pRecorta(rf.cociente).slice().reverse().map(function (c, i) {
            var g = S.pGrado(rf.cociente) - i;
            return K(c.tex(true) + (g > 0 ? 'x' + (g > 1 ? '^{' + g + '}' : '') : ''));
          })) + '</p>';

        var mismos = S.pIgual(D.q, rf.cociente) && D.r.length === 1 && S.pIgual(D.r, [rf.resto]);
        h += S.expr('Quotient', T(D.q));
        h += S.expr('Remainder', T(D.r));
        h += '<p>' + S.badge(mismos ? 'both methods give the same result' : 'attention: they do not match', mismos ? 'si' : 'no') +
          ' Ruffini is not a different method: it is long division written using only the coefficients, ' +
          'taking advantage of the fact that the divisor is monic and of degree 1, and replacing subtraction with adding the opposite.</p>';
        return h;
      });
  };

  /* ---------------- 4.3 teoremaResto ------------------------------- */
  R.teoremaResto = function (node) {
    S.shell(node, 'Remainder theorem',
      'Compare the value $P(a)$ with the remainder of dividing by $x - a$. Enter the polynomial with ' +
      '<code>^</code> and without spaces (<code>x^4-3x^3+5x-4</code>) and in the other box the number <b>a</b>. ' +
      'Remember: for the divisor $x + 3$ you have to type <code>-3</code>.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^4-3x^3+5x-4', ancho: '22rem' },
      { id: 'a', type: 'text', label: 'Value of a', value: '-3', ancho: '10rem' },
      {
        type: 'presets', list: [
          { label: 'x⁴−3x³+5x−4 in a = −3', apply: function (c) { c.p.value = 'x^4-3x^3+5x-4'; c.a.value = '-3'; } },
          { label: '−3x³+7x²+2x+4 in a = 5', apply: function (c) { c.p.value = '-3x^3+7x^2+2x+4'; c.a.value = '5'; } },
          { label: 'x³+2x−5 in a = 3', apply: function (c) { c.p.value = 'x^3+2x-5'; c.a.value = '3'; } },
          { label: '2x³−3x²−11x+6 in a = 1/2', apply: function (c) { c.p.value = '2x^3-3x^2-11x+6'; c.a.value = '1/2'; } },
          { label: 'x³−4x²+5x−2 in a = 1', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = '1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var a = S.fraccionTxt(v.a, 'The value of a');
        var ev = S.pEval(p, a);
        var rf = S.ruffini(p, a);

        var h = S.expr('Method 1 · substitute', 'P\\left(' + a.tex(true) + '\\right) = ' + ev.valor.tex(true));
        h += S.ruffiniHTML(p, a, {
          cap: 'Method 2: Ruffini. The last box of the bottom row is the remainder.'
        });
        h += S.expr('Method 2 · divide', 'R = ' + rf.resto.tex(true));

        var coincide = rf.resto.cmp(ev.valor) === 0;
        h += '<p>' + S.badge(coincide ? 'P(a) = R' : 'do not match', coincide ? 'si' : 'no') +
          ' This is no coincidence: from the identity ' +
          '$P(x) = \\left(' + divisorTex(a) + '\\right)\\cdot C(x) + R$, substituting $x = ' + a.tex(true) + '$ ' +
          'the first term vanishes because the bracket is 0, leaving $P\\left(' + a.tex(true) + '\\right) = R$.</p>';

        var filas = [], acu = [];
        ev.pasos.forEach(function (c, i) { acu.push([String(i), K(c.tex(true)), K(rf.baja[i].tex(true))]); });
        filas = acu;
        h += S.tabla(['Column', 'Running totals when substituting (Horner)', 'Ruffini\'s Bottom Row'], filas);
        h += '<p>The two columns are identical: Ruffini\'s rule <b>is</b> Horner\'s method for evaluating a ' +
          'polynomial. That is why a single table gives you the value, the remainder and the quotient all at once.</p>';

        h += S.expr('Consequence (factor theorem)',
          '\\left(' + divisorTex(a) + '\\right) \\text{ divides } P(x) \\iff P\\left(' + a.tex(true) + '\\right) = 0');
        h += '<p>' + S.badge(rf.resto.n === 0n ? 'x = ' + a.txt() + ' is a root of P(x)' : 'x = ' + a.txt() + ' is not a root of P(x)',
          rf.resto.n === 0n ? 'si' : 'no') +
          ' ' + (rf.resto.n === 0n
            ? 'The division is exact and $P(x) = \\left(' + divisorTex(a) + '\\right)\\left(' + T(rf.cociente) + '\\right)$.'
            : 'Since the remainder is ' + K(rf.resto.tex(true)) + ' and is not 0, the binomial is not a factor of $P(x)$.') + '</p>';
        return h;
      });
  };

  /* ---------------- 4.4 ruffiniEncadenado -------------------------- */
  R.ruffiniEncadenado = function (node) {
    S.shell(node, 'Chained Ruffini',
      'Apply Ruffini again and again to each new quotient until the rational roots run out. ' +
      'Enter the polynomial with <code>^</code> and without spaces: <code>x^4-2x^3-x^2+4x-2</code>. ' +
      'It also accepts products such as <code>(x-1)^2(x+3)</code>.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^4-2x^3-x^2+4x-2', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x⁴−2x³−x²+4x−2', apply: function (c) { c.p.value = 'x^4-2x^3-x^2+4x-2'; } },
          { label: 'x³−4x²+5x−2', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; } },
          { label: '2x³+3x²−11x−6', apply: function (c) { c.p.value = '2x^3+3x^2-11x-6'; } },
          { label: 'x⁴−1', apply: function (c) { c.p.value = 'x^4-1'; } },
          { label: 'x⁵−x⁴−2x³', apply: function (c) { c.p.value = 'x^5-x^4-2x^3'; } },
          { label: 'x²+x+1 · without roots', apply: function (c) { c.p.value = 'x^2+x+1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'the polynomial P(x)', 6);
        var q = p, tandas = 0, extraidas = [], h = '';
        h += S.expr('Starting Polynomial', T(p));

        while (S.pGrado(q) > 0 && tandas < 8) {
          var cand = S.candidatosRaiz(q), hallada = null;
          for (var i = 0; i < cand.length; i++) {
            if (S.ruffini(q, cand[i]).resto.n === 0n) { hallada = cand[i]; break; }
          }
          if (!hallada) break;
          var rf = S.ruffini(q, hallada);
          tandas++;
          h += S.paso(tandas, 'I try ' + K('x = ' + hallada.tex(true)) + ': the remainder is 0, so ' +
            K(divisorTex(hallada)) + ' it is a factor.' + S.ruffiniHTML(q, hallada, { cap: '' }) +
            '<p>New polynomial to continue with: ' + K(T(rf.cociente)) + '</p>');
          extraidas.push(hallada);
          q = rf.cociente;
        }

        if (!extraidas.length) {
          h += '<p>' + S.badge('no rational root', 'no') +
            ' No candidate $\\dfrac{p}{q}$ makes the polynomial zero, so Ruffini cannot even start: ' +
            'this polynomial has no degree-1 factors with rational coefficients.</p>';
          return h;
        }

        var factores = extraidas.map(function (a) { return '\\left(' + divisorTex(a) + '\\right)'; }).join('');
        var restoTex = S.pGrado(q) > 0 ? '\\left(' + T(q) + '\\right)' : (S.pIgual(q, S.UNO()) ? '' : T(q));
        h += S.expr('Factorization obtained', T(p) + ' = ' + factores + restoTex);
        h += '<p>We have extracted ' + K(String(extraidas.length)) + ' degree-1 factors, one for each rational root ' +
          'counted with its multiplicity: ' + S.kvs(extraidas.map(function (a) { return K('x = ' + a.tex(true)); })) + '</p>';
        if (S.pGrado(q) > 0) {
          h += '<p>What is left, ' + K(T(q)) + ', no longer has rational roots' +
            (S.pGrado(q) === 2 ? ': if you want to know whether it has real roots, solve the quadratic equation with the usual formula.' : '.') +
            ' That is where Ruffini stops.</p>';
        } else {
          h += '<p>The process ended with a constant quotient: the polynomial has been completely factored ' +
            'into degree-1 factors, so all its roots are rational.</p>';
        }
        return h;
      });
  };

  /* ---------------- 4.5 ruffiniAxB --------------------------------- */
  R.ruffiniAxB = function (node) {
    S.shell(node, 'Ruffini with divisor ax − b',
      'Ruffini only works directly for divisors $x - a$. Here we adapt it for degree-1 divisors ' +
      'of any kind. Enter the polynomial with <code>^</code> and without spaces (<code>x^4-5x^2-2x-1</code>) and the ' +
      'full divisor with its coefficient (<code>2x-5</code>, <code>3x+1</code>).',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^4-5x^2-2x-1', ancho: '22rem' },
      { id: 'd', type: 'text', label: 'Degree-1 divisor', value: '2x-5', ancho: '12rem' },
      {
        type: 'presets', list: [
          { label: 'x⁴−5x²−2x−1 ÷ (2x−5)', apply: function (c) { c.p.value = 'x^4-5x^2-2x-1'; c.d.value = '2x-5'; } },
          { label: '3x⁴−2x³+5x²+4x−1 ÷ (2x+1)', apply: function (c) { c.p.value = '3x^4-2x^3+5x^2+4x-1'; c.d.value = '2x+1'; } },
          { label: 'x³+2x²+5x+7 ÷ (2x+3)', apply: function (c) { c.p.value = 'x^3+2x^2+5x+7'; c.d.value = '2x+3'; } },
          { label: '2x²−3x+1 ÷ (2x−1) · exact', apply: function (c) { c.p.value = '2x^2-3x+1'; c.d.value = '2x-1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'the polynomial P(x)', 6);
        var d = P(v.d, 'x', 'the divisor');
        if (S.pGrado(d) !== 1) {
          throw Error('The divisor must have degree 1, of the form ax + b. Enter, for example, 2x-5 or 3x+1.');
        }
        var A = S.pLider(d), B = S.pIndep(d);
        var raiz = B.opuesto().entre(A);          /* raíz del divisor: ax + b = 0 */
        var Q = S.pEscala(p, F0(1).entre(A));     /* P(x)/a */
        var rf = S.ruffini(Q, raiz);
        var restoReal = rf.resto.por(A);
        var D = S.pDiv(p, d);

        var h = S.expr('Divisor', T(d) + ' = ' + A.tex(true) + '\\left(x ' +
          (raiz.n < 0n ? '+ ' + new Frac(-raiz.n, raiz.d).tex(true) : '- ' + raiz.tex(true)) + '\\right)');
        h += S.paso(1, 'I write the divisor as ' + K(A.tex(true) + '\\left(' + divisorTex(raiz) + '\\right)') +
          '. Its root is ' + K('x = ' + raiz.tex(true)) + '.');
        h += S.paso(2, 'I divide all the coefficients of $P(x)$ by ' + K(A.tex(true)) + ': ' +
          KD('\\dfrac{P(x)}{' + A.tex(true) + '} = ' + T(Q)));
        h += S.paso(3, 'I apply Ruffini to that polynomial with the root ' + K(raiz.tex(true)) + ':' +
          S.ruffiniHTML(Q, raiz, { cap: '' }));
        h += S.paso(4, 'The <b>quotient</b> that comes out is already the right one: ' + K(T(rf.cociente)) +
          '. The <b>remainder</b>, however, has come out divided by ' + K(A.tex(true)) +
          ', so we have to multiply it: ' + K(rf.resto.tex(true) + ' \\cdot ' + (A.n < 0n ? '\\left(' + A.tex(true) + '\\right)' : A.tex(true)) + ' = ' + restoReal.tex(true)));

        h += S.expr('Quotient', T(rf.cociente));
        h += S.expr('Remainder', restoReal.tex(true));

        var ok = S.pIgual(D.q, rf.cociente) && S.pIgual(D.r, [restoReal]);
        h += '<p>' + S.badge(ok ? 'matches long division' : 'check your data', ok ? 'si' : 'no') +
          ' Long division gives quotient ' + K(T(D.q)) + ' and remainder ' + K(T(D.r)) + '.</p>';
        h += '<p>Why it works: from $P(x) = C(x)\\left(' + T(d) + '\\right) + R$ it follows that ' +
          '$\\dfrac{P(x)}{' + A.tex(true) + '} = C(x)\\left(' + divisorTex(raiz) + '\\right) + \\dfrac{R}{' + A.tex(true) + '}$. ' +
          'Applying Ruffini on the left you get $C(x)$ intact and the remainder reduced to the ' +
          (A.txt() === '2' ? 'mitad' : 'fraction $\\dfrac{R}{' + A.tex(true) + '}$') + '.</p>';
        h += '<p>To find out whether ' + K(T(d)) + ' is a factor of $P(x)$ the value of the polynomial is all you need: ' +
          K('P\\left(' + raiz.tex(true) + '\\right) = ' + S.pEval(p, raiz).valor.tex(true)) +
          '. ' + (restoReal.n === 0n ? 'It is 0, so the division is exact.' : 'It is not 0, so the division is not exact.') + '</p>';
        return h;
      });
  };

  /* ==================================================================
     APARTADO 5 · RAÍCES DE UN POLINOMIO
     ================================================================== */

  /* ---------------- 5.1 raicesEnteras ------------------------------ */
  R.raicesEnteras = function (node) {
    S.shell(node, 'Integer root finder',
      'Try the divisors of the constant term, which are the only candidates for an integer root. ' +
      'Write the polynomial with <code>^</code> and without spaces: <code>2x^3+3x^2-11x-6</code>. ' +
      'It also supports products such as <code>x(x-2)^2</code>.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '2x^3+3x^2-11x-6', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '2x³+3x²−11x−6', apply: function (c) { c.p.value = '2x^3+3x^2-11x-6'; } },
          { label: '7x³−23x²+2x+6', apply: function (c) { c.p.value = '7x^3-23x^2+2x+6'; } },
          { label: 'x³−x²−2x+2', apply: function (c) { c.p.value = 'x^3-x^2-2x+2'; } },
          { label: 'x⁴−4x³+4x²−4x+3', apply: function (c) { c.p.value = 'x^4-4x^3+4x^2-4x+3'; } },
          { label: 'x⁴+2x³−3x²−6x', apply: function (c) { c.p.value = 'x^4+2x^3-3x^2-6x'; } },
          { label: 'x²+4 · without real roots', apply: function (c) { c.p.value = 'x^2+4'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var E = S.pEntero(p).p;                 /* versión de coeficientes enteros */
        var a0 = S.pIndep(E), an = S.pLider(E);
        var h = S.expr('Polynomial', T(p));

        var kx = 0, tmp = E;
        while (tmp.length > 1 && tmp[kx] && tmp[kx].n === 0n) { kx++; }
        var indepNoNulo = kx > 0 ? E[kx] : a0;

        h += S.kvs([
          K('\\text{degree} = ' + S.pGradoTxt(p)),
          K('a_0 = ' + a0.tex(true)),
          K('a_n = ' + an.tex(true))
        ]);

        if (kx > 0) {
          h += '<p>The constant term is 0, so we can take out the common factor ' + K(kx === 1 ? 'x' : 'x^{' + kx + '}') +
            ' and ' + K('x = 0') + ' is already a root (with multiplicity ' + K(String(kx)) + '). The other candidates come from the ' +
            'next non-zero coefficient, ' + K(indepNoNulo.tex(true)) + '.</p>';
        }

        var divs = S.divisores(Number(indepNoNulo.n));
        h += '<p>Positive divisors of ' + K(String(indepNoNulo.n < 0n ? -indepNoNulo.n : indepNoNulo.n)) + ': ' +
          S.kvs(divs.map(function (d) { return K(String(d)); })) +
          ' With both signs, the integer candidates are ' +
          divs.map(function (d) { return K('\\pm ' + d); }).join(', ') + '.</p>';

        var cand = S.candidatosRaiz(p).filter(function (c) { return c.esEntero(); });
        /* se prueban todos; en la tabla se muestran los primeros y las raíces */
        var ocultos = Math.max(0, cand.length - 24);
        if (ocultos) cand.sort(function (a, b) { return Math.abs(a.val()) - Math.abs(b.val()) || b.val() - a.val(); });
        if (ocultos) cand = cand.slice(0, 24).concat(cand.slice(24).filter(function (c) { return S.pEval(p, c).valor.n === 0n; }));
        var filas = [], raices = [];
        cand.forEach(function (c) {
          var val = S.pEval(p, c).valor;
          var esRaiz = val.n === 0n;
          if (esRaiz) raices.push(c);
          filas.push({
            clase: esRaiz ? 'pol-fila-si' : '',
            celdas: [K('x = ' + c.tex(true)),
              K('P\\left(' + c.tex(true) + '\\right) = ' + val.tex(true)),
              S.badge(esRaiz ? 'is a root' : 'it is not a root', esRaiz ? 'si' : 'no'),
              esRaiz ? K('\\left(' + divisorTex(c) + '\\right) \\text{ is a factor}') : '—']
          });
        });
        h += S.tabla(['Candidate', 'Numerical value', 'Does it make the polynomial zero?', 'Consequence'], filas);
        if (ocultos) h += '<p class="ap-note">' + 'Every candidate has been tested; the table lists the first ones and those that are roots.' + '</p>';

        raices.sort(function (a, b) { return a.val() - b.val(); });
        if (raices.length) {
          h += '<p>' + S.badge('integer roots found', 'si') + ' ' +
            S.kvs(raices.map(function (r) { return K('x = ' + r.tex(true)); })) + '</p>';
        } else {
          h += '<p>' + S.badge('no integer root', 'no') +
            ' No divisor of the constant term makes the polynomial zero. It may have ' +
            'fractional, irrational or no real roots.</p>';
        }
        h += '<p>Note that the list of candidates is <b>finite</b>: that is what makes the criterion useful. ' +
          'Every integer root $r$ divides the constant term (writing $P(r)=0$ and solving for $a_0$ shows that $a_0$ ' +
          'is a multiple of $r$), so there can be none outside the list.</p>';
        return h;
      });
  };

  /* ---------------- 5.2 raizRacionalPQ ----------------------------- */
  R.raizRacionalPQ = function (node) {
    S.shell(node, 'Rational root test',
      'When the leading coefficient is not $\\pm 1$, fractional candidates $\\dfrac{p}{q}$ appear: ' +
      '$p$ a divisor of the constant term and $q$ a divisor of the leading coefficient. Enter the polynomial with ' +
      '<code>^</code> and without spaces: <code>2x^4-7x^3+11x^2-4x-3</code>.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '2x^4-7x^3+11x^2-4x-3', ancho: '26rem' },
      {
        type: 'presets', list: [
          { label: '2x⁴−7x³+11x²−4x−3', apply: function (c) { c.p.value = '2x^4-7x^3+11x^2-4x-3'; } },
          { label: '2x³−3x²−11x+6', apply: function (c) { c.p.value = '2x^3-3x^2-11x+6'; } },
          { label: '6x²−x−2', apply: function (c) { c.p.value = '6x^2-x-2'; } },
          { label: '5x⁴−3x²+2x+2', apply: function (c) { c.p.value = '5x^4-3x^2+2x+2'; } },
          { label: '4x²−1', apply: function (c) { c.p.value = '4x^2-1'; } },
          { label: 'x³−2 · irrational root', apply: function (c) { c.p.value = 'x^3-2'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var E = S.pEntero(p).p;
        var a0 = S.pIndep(E), an = S.pLider(E);
        var n0 = Number(a0.n < 0n ? -a0.n : a0.n), nn = Number(an.n < 0n ? -an.n : an.n);
        var h = S.expr('Polynomial with integer coefficients', T(E));
        if (!S.pIgual(E, p)) {
          h += '<p>The original coefficients were not integers, so we multiplied by the least common multiple of the ' +
            'denominators. That doesn’t change the roots, because multiplying by a nonzero number doesn’t create or destroy zeros.</p>';
        }
        var Dp = n0 === 0 ? [1] : S.divisores(n0);
        var Dq = S.divisores(nn);
        h += S.tabla(['Role', 'Coefficient', 'Positive divisors'], [
          ['Numerator p', K('a_0 = ' + a0.tex(true)), S.kvs(Dp.map(function (d) { return K(String(d)); }))],
          ['Denominator q', K('a_n = ' + an.tex(true)), S.kvs(Dq.map(function (d) { return K(String(d)); }))]
        ]);
        h += S.expr('Candidates', 'x = \\pm\\dfrac{p}{q},\\quad p \\mid ' + n0 + ',\\quad q \\mid ' + nn);

        var cand = S.candidatosRaiz(p);
        var recorte = false;
        if (cand.length > 26) { cand = cand.slice(0, 26); recorte = true; }
        var filas = [], raices = [];
        cand.forEach(function (c) {
          var val = S.pEval(p, c).valor;
          var esRaiz = val.n === 0n;
          if (esRaiz) raices.push(c);
          filas.push([K(c.tex(true)),
            c.esEntero() ? 'integer' : 'fraccionario',
            K('P\\left(' + c.tex(true) + '\\right) = ' + val.tex(true)),
            S.badge(esRaiz ? 'root' : 'no', esRaiz ? 'si' : 'no')]);
        });
        h += S.tabla(['Candidate ' + K('\\frac{p}{q}'), 'Type', 'Numerical value', 'Root?'], filas);
        if (recorte) h += '<p>The first 26 candidates are listed in order from lowest to highest.</p>';

        if (raices.length) {
          h += '<p>' + S.badge('rational roots', 'si') + ' ' +
            S.kvs(raices.map(function (r) { return K('x = ' + r.tex(true)); })) +
            ' Each one provides a factor: ' +
            K(raices.map(function (r) { return '\\left(' + divisorTex(r) + '\\right)'; }).join('')) + '</p>';
        } else {
          h += '<p>' + S.badge('no rational root', 'no') +
            ' The polynomial may have real roots, but then they will be irrational: no fraction makes it zero.</p>';
        }
        h += '<p>Look at the role of the leading coefficient: if it equals ' + K('\\pm 1') + ', the only option is $q = 1$ ' +
          '(or $-1$) and all rational roots are necessarily integers. As $a_n$ grows, the list of candidates gets longer.</p>';
        return h;
      });
  };

  /* ---------------- 5.3 multiplicidadGrafica ----------------------- */
  R.multiplicidadGrafica = function (node) {
    S.shell(node, 'Multiplicity and shape of the graph',
      'Enter the polynomial in factored or expanded form, with <code>^</code> and without spaces: ' +
      '<code>(x-1)^2(x+2)</code> or <code>x^3-3x+2</code>. The applet detects each rational root, its ' +
      'multiplicity and draws the curve.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: '(x-1)^2(x+2)', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '(x−1)²(x+2) · bounce and crossing', apply: function (c) { c.p.value = '(x-1)^2(x+2)'; } },
          { label: '(x+1)(x−1)(x−2) · three crossings', apply: function (c) { c.p.value = '(x+1)(x-1)(x-2)'; } },
          { label: '(x−1)³ · flat crossing', apply: function (c) { c.p.value = '(x-1)^3'; } },
          { label: 'x²(x−2)² · two bounces', apply: function (c) { c.p.value = 'x^2(x-2)^2'; } },
          { label: '−(x+2)(x−1)² · negative leading coefficient', apply: function (c) { c.p.value = '-(x+2)(x-1)^2'; } },
          { label: 'x²+1 · no crossings', apply: function (c) { c.p.value = 'x^2+1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'the polynomial P(x)', 6);
        var Fz = S.factorizaPol(p);
        var lista = [];
        if (Fz.xk) lista.push({ raiz: F0(0), mult: Fz.xk });
        (Fz.lineales || []).forEach(function (L) { lista.push({ raiz: L.raiz, mult: L.mult }); });
        lista.sort(function (a, b) { return a.raiz.val() - b.raiz.val(); });

        var h = S.expr('Expanded polynomial', T(p));
        h += S.expr('Factored form', S.factorizaTexPol(Fz));

        if (!lista.length) {
          h += '<p>' + S.badge('no rational roots', 'no') +
            ' The graph of this polynomial does not cross the x-axis at any point with a rational coordinate.</p>';
          h += graficaPol(p, [], 'The curve does not touch the x-axis at any rational root.');
          return h;
        }

        var filas = lista.map(function (L) {
          var par = L.mult % 2 === 0;
          return [K('x = ' + L.raiz.tex(true)),
            K(S.potTex(S.factorLinTex(L.raiz), L.mult)),
            String(L.mult),
            par ? 'even' : 'odd',
            S.badge(par ? 'bounce (touches and comes back)' : 'crossing (goes through)', par ? 'info' : 'si'),
            par ? 'does not change sign' : 'changes sign'];
        });
        h += S.tabla(['Root', 'Factor', 'Multiplicity', 'Parity', 'Behavior', 'Sign of P(x)'], filas);

        var suma = lista.reduce(function (s, L) { return s + L.mult; }, 0);
        h += '<p>The sum of the multiplicities of the rational roots is ' + K(String(suma)) +
          ' and the degree of the polynomial is ' + K(String(S.pGrado(p))) + '. ' +
          (suma === S.pGrado(p)
            ? 'They agree: all roots are rational and the polynomial breaks down completely into factors of degree 1.'
            : 'The difference, ' + K(String(S.pGrado(p) - suma)) + ', corresponds to factors without rational roots.') + '</p>';

        h += graficaPol(p, lista,
          'Each root is marked on the X-axis. Notice the difference between crossing and bouncing.');
        h += '<p>Reason: near a root $a$ of multiplicity $m$ we can write $P(x) = (x-a)^m\\,Q(x)$ with ' +
          '$Q(a) \\neq 0$. The factor $(x-a)^m$ changes sign as $x$ passes through $a$ only if $m$ is odd; if $m$ is even ' +
          'it is never negative and the curve stays on the same side of the axis.</p>';
        return h;
      });
  };

  /* ---------------- 5.4 constructorRaices -------------------------- */
  R.constructorRaices = function (node) {
    S.shell(node, 'Build a polynomial from its roots',
      'Enter the roots separated by spaces; repeat a root to give it multiplicity. Integers ' +
      'and fractions are allowed: <code>2 -1 1/2</code> or <code>1 1 -3</code>. In the other box, choose the leading ' +
      'coefficient $k$ (a nonzero integer).',
      [{ id: 'r', type: 'text', label: 'Roots', value: '2 -1 1/2', ancho: '18rem' },
      { id: 'k', type: 'number', label: 'Leading coefficient k', value: 1, min: -6, max: 6, step: 1 },
      {
        type: 'presets', list: [
          { label: 'roots 2, −1, 1/2', apply: function (c) { c.r.value = '2 -1 1/2'; c.k.value = 1; } },
          { label: 'double root: 1, 1, −3', apply: function (c) { c.r.value = '1 1 -3'; c.k.value = 1; } },
          { label: '0, 2, −2 with k = 3', apply: function (c) { c.r.value = '0 2 -2'; c.k.value = 3; } },
          { label: 'triple root: −1, −1, −1', apply: function (c) { c.r.value = '-1 -1 -1'; c.k.value = 1; } },
          { label: '1/2, 1/2 with k = 4', apply: function (c) { c.r.value = '1/2 1/2'; c.k.value = 4; } },
          { label: 'negative k: 3, −1 with k = −2', apply: function (c) { c.r.value = '3 -1'; c.k.value = -2; } }
        ]
      }],
      function (v) {
        var raices = leeRaices(v.r, 5);
        var k = S.entero(v.k, -6, 6, 'The leading coefficient');
        if (k === 0) throw Error('The leading coefficient cannot be 0: we would get nothing but the zero polynomial.');

        var p = S.pDe([F0(k)]);
        raices.forEach(function (a) { p = S.pMult(p, binomio(a)); });

        /* recuento de multiplicidades */
        var mapa = [];
        raices.forEach(function (a) {
          var y = null;
          mapa.forEach(function (m) { if (m.raiz.cmp(a) === 0) y = m; });
          if (y) y.mult++; else mapa.push({ raiz: a, mult: 1 });
        });
        mapa.sort(function (a, b) { return a.raiz.val() - b.raiz.val(); });

        var factores = mapa.map(function (m) {
          return S.potTex('\\left(' + divisorTex(m.raiz) + '\\right)', m.mult);
        }).join('');
        var h = S.expr('Factored form', 'P(x) = ' + (k === 1 ? '' : (k === -1 ? '-' : k + '\\,')) + factores);
        h += S.expr('Expanded form', 'P(x) = ' + T(p));

        var filas = mapa.map(function (m) {
          return [K('x = ' + m.raiz.tex(true)), String(m.mult),
            K('P\\left(' + m.raiz.tex(true) + '\\right) = ' + S.pEval(p, m.raiz).valor.tex(true)),
            m.mult % 2 === 0 ? 'rebote' : 'corte'];
        });
        h += S.tabla(['Root', 'Multiplicity', 'Check', 'On the graph'], filas);

        h += S.kvs([
          K('\\text{degree} = ' + S.pGrado(p)),
          K('a_n = ' + S.pLider(p).tex(true)),
          K('a_0 = ' + S.pIndep(p).tex(true))
        ]);
        h += '<p>The degree equals the number of roots counted with multiplicity, and the constant term is ' +
          K('P(0) = ' + S.pIndep(p).tex(true)) + '. Changing $k$ stretches or reflects the curve, but it <b>does not move the roots</b>: ' +
          'the x-intercepts stay the same.</p>';

        h += graficaPol(p, mapa, 'Red and purple dots are the roots you have chosen.');
        h += '<p>Any other polynomial <b>of the same degree</b> with these roots and multiplicities is this one multiplied ' +
          'by a number: the roots determine the polynomial up to its leading coefficient.</p>';
        return h;
      });
  };

  /* ---------------- 5.5 vieteNumerico ------------------------------ */
  R.vieteNumerico = function (node) {
    S.shell(node, 'Cardano-Viète relations',
      'Check numerically that the sum and product of the roots can be read from the coefficients. ' +
      'Enter the polynomial with <code>^</code> and without spaces: <code>x^3-6x^2+11x-6</code>. ' +
      'It also accepts products such as <code>(x-1)(x-2)(x-3)</code>.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^3-6x^2+11x-6', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x³−6x²+11x−6', apply: function (c) { c.p.value = 'x^3-6x^2+11x-6'; } },
          { label: 'x²−5x+6', apply: function (c) { c.p.value = 'x^2-5x+6'; } },
          { label: '2x²−8x+6 · leading coefficient 2', apply: function (c) { c.p.value = '2x^2-8x+6'; } },
          { label: '(x−1)²(x+2) · double root', apply: function (c) { c.p.value = '(x-1)^2(x+2)'; } },
          { label: 'x²−2 · irrational roots', apply: function (c) { c.p.value = 'x^2-2'; } },
          { label: 'x²+x+1 · non-real roots', apply: function (c) { c.p.value = 'x^2+x+1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'the polynomial P(x)', 6);
        var n = S.pGrado(p);
        if (n < 1) throw Error('Enter a polynomial of degree 1 or higher: a number on its own has no roots. Example: x^2-5x+6');
        var an = S.pLider(p), an1 = p[n - 1] || F0(0), a0 = S.pIndep(p);

        var teoSuma = an1.entre(an).opuesto();
        var teoProd = a0.entre(an);
        if (n % 2 === 1) teoProd = teoProd.opuesto();

        var h = S.expr('Polynomial', T(p) + '\\quad (\\text{degree } ' + n + ')');
        h += S.expr('What the relations predict',
          '\\sum x_i = -\\dfrac{a_{n-1}}{a_n} = ' + teoSuma.tex(true) +
          '\\qquad \\prod x_i = (-1)^{' + n + '}\\dfrac{a_0}{a_n} = ' + teoProd.tex(true));

        var RR = S.raicesRacionales(p), lista = [], filas = [];
        RR.raices.forEach(function (r) {
          for (var i = 0; i < r.mult; i++) lista.push(r.raiz);
          filas.push([K('x = ' + r.raiz.tex(true)), 'rational', String(r.mult)]);
        });
        var resto = RR.resto, exacto = true, sumaRes = F0(0), prodRes = F0(1), aviso = '';

        if (S.pGrado(resto) === 1) {
          var rr = S.pIndep(resto).entre(S.pLider(resto)).opuesto();
          lista.push(rr);
          filas.push([K('x = ' + rr.tex(true)), 'rational', '1']);
        } else if (S.pGrado(resto) === 2) {
          var A = S.pLider(resto), Bc = resto[1], Cc = S.pIndep(resto);
          sumaRes = Bc.entre(A).opuesto();
          prodRes = Cc.entre(A);
          var disc = Bc.por(Bc).menos(F0(4).por(A).por(Cc));
          var tipo = disc.val() > 0 ? 'irrational conjugates' : (disc.val() === 0 ? 'rational double root' : 'non-real (complex conjugates)');
          filas.push([K('\\text{roots of } ' + T(resto)), tipo, '2']);
          aviso = 'From the factor ' + K(T(resto)) + ' there is no need to find the roots one by one: their sum is ' +
            K(sumaRes.tex(true)) + ' and their product ' + K(prodRes.tex(true)) +
            ', because the relations also apply to that degree-2 factor. They are ' + tipo + '.';
        } else if (S.pGrado(resto) > 2) {
          exacto = false;
        }

        h += S.tabla(['Root or factor', 'Type', 'Multiplicity'], filas);
        if (aviso) h += '<p>' + aviso + '</p>';

        if (!exacto) {
          h += '<p>' + S.badge('partial check', 'info') +
            ' The remaining factor is ' + K(T(resto)) + ', of degree greater than 2, whose roots we cannot calculate by hand. ' +
            'The relations are still true: they involve <b>all</b> the roots, including the non-real ones.</p>';
          return h;
        }

        var suma = sumaFrac(lista).mas(sumaRes);
        var prod = prodFrac(lista).por(prodRes);
        var okS = suma.cmp(teoSuma) === 0, okP = prod.cmp(teoProd) === 0;

        h += S.tabla(['Relation', 'Computed from the roots', 'Read from the coefficients', 'Coincide?'], [
          ['Sum', K(suma.tex(true)), K('-\\dfrac{a_{n-1}}{a_n} = ' + teoSuma.tex(true)), S.badge(okS ? 'yes' : 'no', okS ? 'si' : 'no')],
          ['Product', K(prod.tex(true)), K('(-1)^{' + n + '}\\dfrac{a_0}{a_n} = ' + teoProd.tex(true)), S.badge(okP ? 'yes' : 'no', okP ? 'si' : 'no')]
        ]);
        h += '<p>Where it comes from: if $x_1, \\ldots, x_n$ are all the roots, then ' +
          '$P(x) = a_n (x - x_1)\\cdots(x - x_n)$. Expanding that product, the coefficient of $x^{n-1}$ is ' +
          '$-a_n(x_1 + \\cdots + x_n)$ and the constant term is $a_n(-1)^n x_1 \\cdots x_n$. Matching them with the ' +
          'coefficients of $P(x)$ gives the two relations.</p>';
        h += '<p>Practical use: they work as an <b>error check</b>. If you were looking for two numbers that add up to ' +
          K(teoSuma.tex(true)) + ' and multiply to ' + K(teoProd.tex(true)) + ' and your roots don\'t satisfy that, ' +
          'the factorization is wrong.</p>';
        return h;
      });
  };

  S.extraB = true;
})();
