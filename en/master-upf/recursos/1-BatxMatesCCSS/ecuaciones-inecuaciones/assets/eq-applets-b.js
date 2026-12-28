/* =====================================================================
   eq-applets-b.js · Módulo B del Tema 3 Ecuaciones e inecuaciones
   Applets de ecuaciones racionales, radicales (irracionales),
   polinómicas por factorización (Ruffini, raíces racionales,
   producto nulo), logarítmicas y exponenciales.

   Claves registradas (14):
     racionalLab      laboratorio de ecuación racional con dominio
     racionalMcm      resolución por m.c.m. de tres fracciones
     elevarCuadrado   por qué elevar al cuadrado crea soluciones falsas
     radicalCheck     resolutor de √A = B con tabla de comprobación
     radicalDoble     ecuación con dos radicales, dos elevaciones
     productoNulo     principio del producto nulo, factor a factor
     ruffiniLab       Ruffini interactivo y teorema del resto
     raicesCandidatas divisores del término independiente
     factorizaTotal   factorización completa paso a paso
     logPropiedades   verificador de las propiedades del logaritmo
     logResolutor     ecuación logarítmica con dominio y descartes
     expoResolutor    exponencial: vía exacta y vía logarítmica
     expoCambioVar    cambio de variable t = a^x
     expoModelos      interés compuesto, población y desintegración

   Depende de eq-applets.js (window.EQ). Se carga después.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EQ;
  if (!S) { console.error('[eq-applets-b.js without kernel]'); return; }
  var R = S.registry, K = S.K, KD = S.KD, F = S.Frac, T = S.pTex, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Botones de escenario a partir de una lista { txt, tip, set } */
  function chips(list) {
    return {
      type: 'presets',
      list: list.map(function (p) {
        return {
          label: p.txt, title: p.tip || '',
          apply: function (ctl) {
            Object.keys(p.set).forEach(function (k) {
              var el = ctl[k];
              if (!el) return;
              if (el.type === 'checkbox') el.checked = !!p.set[k];
              else el.value = String(p.set[k]);
              var sig = el.nextSibling;
              if (sig && sig.className === 'mx-mono') sig.textContent = String(p.set[k]).replace('.', ',');
            });
          }
        };
      })
    };
  }

  /* Envoltorio: cualquier error se muestra como aviso, nunca rompe nada */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        return fn(v, ctl, out, api);
      } catch (e) {
        var m = (e && e.message) ? e.message : 'I could not calculate with this data.';
        return '<div class="mx-bad">' + S.esc(m) + '</div>';
      }
    };
  }

  /* Cadena de transformaciones equivalentes: filas [rótulo, tex, clase] */
  function cadena(filas) {
    var h = '<div class="eq-cadena">';
    filas.forEach(function (f) {
      if (!f) return;
      h += '<div class="eq-fila ' + (f[2] || '') + '">' +
        '<span class="eq-rot">' + S.esc(f[0]) + '</span>' +
        '<span class="eq-mat">' + K(f[1]) + '</span></div>';
    });
    return h + '</div>';
  }

  /* Números seguros: nunca imprimen NaN ni cosas raras */
  function num(x, d) {
    return Number.isFinite(x) ? S.kf(x, d === undefined ? 3 : d) : '\\text{undefined}';
  }
  function ntxt(x, d) {
    return Number.isFinite(x) ? S.nc(x, d === undefined ? 3 : d) : 'undefined';
  }

  /* Raíces devueltas por solPolinomica: valor y escritura exacta */
  function vr(r) { return r.raiz ? r.raiz.val() : r.irr.val(); }
  function tr(r) { return r.raiz ? r.raiz.tex(true) : r.irr.tex(); }

  /* Recta real con puntos marcados (dominio, soluciones y descartes) */
  function rectaPuntos(pts, titulo, cap) {
    var xs = pts.map(function (p) { return p.x; }).filter(function (x) { return Number.isFinite(x); });
    if (!xs.length) xs = [0];
    var mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs);
    if (mx - mn < 2) { var c = (mn + mx) / 2; mn = c - 3; mx = c + 3; }
    var pad = (mx - mn) * 0.25 + 1;
    mn = Math.floor(mn - pad); mx = Math.ceil(mx + pad);
    var paso = Math.max(1, Math.round((mx - mn) / 10));
    return S.rectaReal({
      min: mn, max: mx, W: 1000, H: 250, paso: paso, dec: 0,
      puntos: pts.filter(function (p) { return Number.isFinite(p.x); }),
      titulo: titulo, cap: cap, label: titulo || 'Actual line'
    });
  }

  /* Rango vertical razonable para un grupo de funciones */
  function rangoY(fs, xmin, xmax) {
    var lo = 0, hi = 0, hay = false;
    for (var i = 0; i <= 160; i++) {
      var x = xmin + (xmax - xmin) * i / 160;
      for (var j = 0; j < fs.length; j++) {
        var y;
        try { y = fs[j](x); } catch (e) { y = NaN; }
        if (Number.isFinite(y) && Math.abs(y) < 1e5) {
          if (!hay) { lo = y; hi = y; hay = true; }
          if (y < lo) lo = y;
          if (y > hi) hi = y;
        }
      }
    }
    if (!hay) { lo = -5; hi = 5; }
    if (hi - lo < 2) hi = lo + 2;
    var m = (hi - lo) * 0.15 + 0.5;
    lo = Math.floor(lo - m); hi = Math.ceil(hi + m);
    if (hi - lo > 60) hi = lo + 60;
    return { ymin: lo, ymax: hi };
  }

  /* Ventana horizontal a partir de unos puntos de interés */
  function rangoX(vals, ancho) {
    var xs = (vals || []).filter(function (x) { return Number.isFinite(x); });
    if (!xs.length) return { xmin: -6, xmax: 6 };
    var mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs);
    var a = ancho === undefined ? 4 : ancho;
    mn = Math.floor(mn - a); mx = Math.ceil(mx + a);
    if (mx - mn < 6) { mx = mn + 6; }
    if (mx - mn > 40) { mx = mn + 40; }
    return { xmin: mn, xmax: mx };
  }

  /* ¿valor = base^k con k entero (positivo o negativo)? */
  function potExacta(valor, base) {
    if (!(valor > 0) || !(base > 0) || base === 1) return null;
    for (var k = -14; k <= 14; k++) {
      if (Math.abs(Math.pow(base, k) - valor) < 1e-9 * Math.max(1, Math.abs(valor))) return k;
    }
    return null;
  }

  /* Resuelve en coma flotante  P(x) = t  para grado 1 o 2 */
  function resuelveFloat(p, t) {
    var g = S.pGrado(p);
    var c = function (i) { return p[i] ? p[i].val() : 0; };
    if (g === 1) return { tipo: 'lineal', xs: [(t - c(0)) / c(1)] };
    if (g === 2) {
      var a = c(2), b = c(1), cc = c(0) - t;
      var d = b * b - 4 * a * cc;
      if (d < 0) return { tipo: 'cuadratica', xs: [], disc: d };
      if (Math.abs(d) < 1e-12) return { tipo: 'cuadratica', xs: [-b / (2 * a)], disc: 0 };
      var r1 = (-b - Math.sqrt(d)) / (2 * a), r2 = (-b + Math.sqrt(d)) / (2 * a);
      return { tipo: 'cuadratica', xs: [r1, r2], disc: d };
    }
    if (g === 0 || g === -Infinity) return { tipo: 'constante', xs: [] };
    return { tipo: 'superior', xs: [] };
  }

  /* Logaritmo en cualquier base, ajustando el redondeo */
  function logb(x, b) { return S.casi(Math.log(x) / Math.log(b)); }

  /* Texto de una fracción algebraica */
  function fracTex(n, d) { return '\\dfrac{' + T(n) + '}{' + T(d) + '}'; }

  /* ==================================================================
     1 · Tema 3.4 · laboratorio de ecuación racional
     ================================================================== */
  R.racionalLab = function (node) {
    S.shell(node, 'Rational Equation: Dominance and Strange Solutions',
      'Write the four polynomials of the equation ' +
      '<code>N₁/D₁ = N₂/D₂</code> with <code>^</code> for exponents and without spaces: ' +
      '<code>x^2</code>, <code>x-3</code>, <code>2x+1</code>, <code>x^2-4</code>. ' +
      'It supports products such as <code>3x(x-1)</code> and fractional coefficients such as <code>x/2+1</code>. ' +
      'If a member is not a fraction, write <code>1</code> in its denominator.',
      [
        { id: 'n1', label: 'Left numerator N₁', type: 'text', value: 'x^2', ancho: '12rem' },
        { id: 'd1', label: 'Left denominator D₁', type: 'text', value: 'x-3', ancho: '12rem' },
        { id: 'n2', label: 'Right Numerator N₂', type: 'text', value: '9', ancho: '12rem' },
        { id: 'd2', label: 'Right name D₂', type: 'text', value: 'x-3', ancho: '12rem' },
        chips([
          { txt: 'x²/(x−3) = 9/(x−3)', tip: 'a strange solution appears', set: { n1: 'x^2', d1: 'x-3', n2: '9', d2: 'x-3' } },
          { txt: 'x/(x−1) = 2/(x+1)', tip: 'with no real solution', set: { n1: 'x', d1: 'x-1', n2: '2', d2: 'x+1' } },
          { txt: '1/(x−2) = 1/(x²−4)', tip: 'two prohibited values', set: { n1: '1', d1: 'x-2', n2: '1', d2: 'x^2-4' } },
          { txt: '(x+1)/(x−1) = 2', tip: 'a member without a denominator', set: { n1: 'x+1', d1: 'x-1', n2: '2', d2: '1' } },
          { txt: '6/x = x−1', tip: 'leads to a quadratic', set: { n1: '6', d1: 'x', n2: 'x-1', d2: '1' } },
          { txt: '(x²−1)/(x−1) = 2', tip: 'the numerator is factored', set: { n1: 'x^2-1', d1: 'x-1', n2: '2', d2: '1' } },
          { txt: '1/(x−2) = 1/(x−2)', tip: 'identity throughout the domain', set: { n1: '1', d1: 'x-2', n2: '1', d2: 'x-2' } }
        ])
      ],
      safe(function (v) {
        var n1 = S.parsePol(v.n1, 'x', 'the left numerator');
        var d1 = S.parsePol(v.d1, 'x', 'the left denominator');
        var n2 = S.parsePol(v.n2, 'x', 'the right numerator');
        var d2 = S.parsePol(v.d2, 'x', 'the right denominator');
        if (S.pEsCero(d1) || S.pEsCero(d2)) throw Error('No denominator can be 0. If a member is not a fraction, write 1 in its denominator.');

        var Rr = S.solRacional(n1, d1, n2, d2);
        var h = S.expr('Equation of departure', fracTex(n1, d1) + ' = ' + fracTex(n2, d2));

        /* dominio */
        var prohib = Rr.prohibidos.slice().sort(function (a, b) { return a.val() - b.val(); });
        var domTex = prohib.length
          ? '\\mathbb{R} \\setminus \\{' + prohib.map(function (p) { return p.tex(true); }).join(',\\; ') + '\\}'
          : '\\mathbb{R}';
        h += S.expr('Dominance of the equation', 'D = ' + domTex);
        if (prohib.length) {
          h += '<p class="ap-note">Values ' +
            prohib.map(function (p) { return K(p.tex(true)); }).join(', ') +
            ' cancel some denominator: they are prohibited before starting to calculate.</p>';
        } else {
          h += '<p class="ap-note">No real number nullifies the denominators: there can be no strange solutions here.</p>';
        }

        /* transformación */
        var filas = [
          ['Equation of departure', T(n1) + ' \\cdot \\left(' + T(d2) + '\\right) = ' + T(n2) + ' \\cdot \\left(' + T(d1) + '\\right)', 'eq-clave'],
          ['Crossed products, no longer fractions', T(S.pMult(n1, d2)) + ' = ' + T(S.pMult(n2, d1))],
          ['All to the first member', T(Rr.cruzada) + ' = 0']
        ];
        h += cadena(filas);

        if (S.pEsCero(Rr.cruzada)) {
          h += '<p class="ap-ok">The remaining polynomial equation is ' + K('0 = 0') +
            ': is true for any number. The equation is an <b>identity</b> and your solution is the whole domain ' +
            K('D = ' + domTex) + '. Prohibited values are still out.</p>';
          h += rectaPuntos(prohib.map(function (p) {
            return { x: p.val(), tex: p.tex(true), col: COL.rojo, hueco: true };
          }), 'Domain: Hollow points are excluded',
            'Every point on the line except for gaps is a solution.');
          return h;
        }

        /* candidatos y comprobación del dominio */
        var filasT = [];
        Rr.todas.forEach(function (r) {
          var x = vr(r);
          var e1 = S.pEvalNum(d1, x), e2 = S.pEvalNum(d2, x);
          var mal = Math.abs(e1) < 1e-9 || Math.abs(e2) < 1e-9;
          filasT.push({
            celdas: [
              K('x = ' + tr(r)) + (r.mult > 1 ? ' ' + S.badge('multiplicidad ' + r.mult, 'info') : ''),
              K('D_1 = ' + num(e1, 3)),
              K('D_2 = ' + num(e2, 3)),
              mal ? S.badge('strange solution: out of the domain', 'no')
                : S.badge('valid: is in the domain', 'si')
            ],
            clase: mal ? '' : 'ap-ok-row'
          });
        });
        if (!filasT.length) {
          h += '<p class="ap-warn">The polynomial equation ' + K(T(Rr.cruzada) + ' = 0') +
            ' has no real root, so the rational equation has no solution either.</p>';
        } else {
          h += '<h5>Mandatory check: is each candidate in the domain?</h5>';
          h += S.tabla(['Candidate', 'Value of ' + K('D_1'), 'Value of ' + K('D_2'), 'Verdict'], filasT);
        }

        /* resultado */
        var solTex = Rr.validas.length
          ? Rr.validas.map(function (r) { return tr(r); }).join(',\\; ')
          : null;
        h += S.resultado(K(solTex ? '\\{' + solTex + '\\}' : '\\varnothing'),
          Rr.validas.length === 1 ? 'set solution (one solution)'
            : (Rr.validas.length ? 'solution Set (' + Rr.validas.length + ' solutions)' : 'empty Solution Set'));
        if (Rr.descartadas.length) {
          h += '<p class="ap-warn">Has been discarded ' +
            Rr.descartadas.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
            ': when multiplying in cross it appeared as the root of the polynomial, but it cancels a denominator of the original equation. ' +
            'It is an <b>strange solution</b>, not a solution.</p>';
        }

        var pts = [];
        prohib.forEach(function (p) { pts.push({ x: p.val(), tex: p.tex(true), col: COL.rojo, hueco: true, arriba: false }); });
        Rr.validas.forEach(function (r) { pts.push({ x: vr(r), tex: tr(r), col: COL.verde }); });
        Rr.descartadas.forEach(function (r) { pts.push({ x: vr(r), tex: tr(r), col: COL.rojo }); });
        h += rectaPuntos(pts, 'Dominance, solutions and strange solutions',
          'In green, the solutions are valid. In red, prohibited values (holes, under the axis) and strange solutions.');
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 3.4 · resolución por m.c.m. de los denominadores
     ================================================================== */
  R.racionalMcm = function (node) {
    S.shell(node, 'Rational equation for the m.c.m. of denominators',
      'The equation has the form <code>N₁/D₁ + N₂/D₂ = N₃/D₃</code>. Write the six polynomials without spaces: ' +
      '<code>6</code>, <code>x</code>, <code>x+1</code>, <code>x-2</code>. ' +
      'If a term is not a fraction, put <code>1</code> as the denominator; if a term remains, write <code>0</code> in its numerator.',
      [
        { id: 'n1', label: 'N₁', type: 'text', value: '6', ancho: '8rem' },
        { id: 'd1', label: 'D₁', type: 'text', value: 'x', ancho: '8rem' },
        { id: 'n2', label: 'N₂', type: 'text', value: 'x+1', ancho: '8rem' },
        { id: 'd2', label: 'D₂', type: 'text', value: 'x-2', ancho: '8rem' },
        { id: 'n3', label: 'N₃', type: 'text', value: '6', ancho: '8rem' },
        { id: 'd3', label: 'D₃', type: 'text', value: '1', ancho: '8rem' },
        chips([
          { txt: '6/x + (x+1)/(x−2) = 6', tip: 'the m.c.m. is the product', set: { n1: '6', d1: 'x', n2: 'x+1', d2: 'x-2', n3: '6', d3: '1' } },
          { txt: '1/x + 1/(x+1) = 1/2', tip: 'joint work', set: { n1: '1', d1: 'x', n2: '1', d2: 'x+1', n3: '1', d3: '2' } },
          { txt: '1/(x−1) + 1/(x+1) = 2/(x²−1)', tip: 'm.c.m. with repeated factors', set: { n1: '1', d1: 'x-1', n2: '1', d2: 'x+1', n3: '2', d3: 'x^2-1' } },
          { txt: 'x/(x−2) − 4/(x²−4) = 1', tip: 'a strange solution appears', set: { n1: 'x', d1: 'x-2', n2: '-4', d2: 'x^2-4', n3: '1', d3: '1' } },
          { txt: '3/(x+2) + 0 = 1/(x−1)', tip: 'two simple fractions', set: { n1: '3', d1: 'x+2', n2: '0', d2: '1', n3: '1', d3: 'x-1' } },
          { txt: '1/x + 1/(x−3) = 0', tip: 'second null member', set: { n1: '1', d1: 'x', n2: '1', d2: 'x-3', n3: '0', d3: '1' } }
        ])
      ],
      safe(function (v) {
        var n1 = S.parsePol(v.n1, 'x', 'N₁'), d1 = S.parsePol(v.d1, 'x', 'D₁');
        var n2 = S.parsePol(v.n2, 'x', 'N₂'), d2 = S.parsePol(v.d2, 'x', 'D₂');
        var n3 = S.parsePol(v.n3, 'x', 'N₃'), d3 = S.parsePol(v.d3, 'x', 'D₃');
        [d1, d2, d3].forEach(function (d) {
          if (S.pEsCero(d)) throw Error('No denominator can be 0. Write 1 if that term is not a fraction.');
        });

        var M = S.mcmPol(S.mcmPol(d1, d2), d3);
        var f1 = S.pDiv(M, d1).q, f2 = S.pDiv(M, d2).q, f3 = S.pDiv(M, d3).q;
        var izq = S.pSuma(S.pMult(n1, f1), S.pMult(n2, f2));
        var der = S.pMult(n3, f3);
        var P = S.pResta(izq, der);

        var h = S.expr('Equation of departure',
          fracTex(n1, d1) + ' + ' + fracTex(n2, d2) + ' = ' + fracTex(n3, d3));

        /* dominio */
        var prohib = [];
        [d1, d2, d3].forEach(function (d) {
          if (S.pGrado(d) <= 0) return;
          S.raicesDe(d).forEach(function (r) {
            if (!prohib.some(function (q) { return q.cmp(r) === 0; })) prohib.push(r);
          });
        });
        prohib.sort(function (a, b) { return a.val() - b.val(); });
        var domTex = prohib.length
          ? '\\mathbb{R} \\setminus \\{' + prohib.map(function (p) { return p.tex(true); }).join(',\\; ') + '\\}'
          : '\\mathbb{R}';

        h += cadena([
          ['Factored denominators',
            [d1, d2, d3].map(function (d) { return S.factorizaTexPol(S.factorizaPol(d), 'x'); }).join(', \\quad ')],
          ['m.c.m. of denominators', 'm = ' + T(M) + ' = ' + S.factorizaTexPol(S.factorizaPol(M), 'x'), 'eq-clave'],
          ['Domain', 'D = ' + domTex],
          ['Multiply the two members by m.c.m.',
            T(n1) + '\\cdot' + S.pTexPar(f1) + ' + ' + T(n2) + '\\cdot' + S.pTexPar(f2) + ' = ' + T(n3) + '\\cdot' + S.pTexPar(f3)],
          ['Development', T(izq) + ' = ' + T(der)],
          ['Equivalent polynomial equation', T(P) + ' = 0', 'eq-clave']
        ]);

        if (S.pEsCero(P)) {
          h += '<p class="ap-ok">Remains ' + K('0 = 0') + ': equality is fulfilled throughout the domain ' +
            K(domTex) + '. It\'s an identity.</p>';
          return h;
        }
        if (S.pGrado(P) === 0) {
          h += '<p class="ap-warn">Remains ' + K(T(P) + ' = 0') +
            ', which is false: the equation has no solution.</p>';
          return h;
        }

        var Sol = S.solPolinomica(P);
        var filas = [];
        var validas = [], descart = [];
        Sol.raices.forEach(function (r) {
          var x = vr(r);
          var mal = prohib.some(function (q) { return Math.abs(q.val() - x) < 1e-9; });
          var e1 = S.pEvalNum(d1, x), e2 = S.pEvalNum(d2, x), e3 = S.pEvalNum(d3, x);
          var lhs = (Math.abs(e1) < 1e-12 || Math.abs(e2) < 1e-12) ? NaN
            : S.pEvalNum(n1, x) / e1 + S.pEvalNum(n2, x) / e2;
          var rhs = Math.abs(e3) < 1e-12 ? NaN : S.pEvalNum(n3, x) / e3;
          (mal ? descart : validas).push(r);
          filas.push({
            celdas: [
              K('x = ' + tr(r)),
              K(mal ? '\\text{override a denominator}' : num(lhs, 4)),
              K(mal ? '\\text{—}' : num(rhs, 4)),
              mal ? S.badge('discarded: not in the domain', 'no') : S.badge('valid Solution', 'si')
            ],
            clase: mal ? '' : 'ap-ok-row'
          });
        });

        h += '<h5>Check in the original equation</h5>';
        h += filas.length
          ? S.tabla(['Candidate', 'First member', 'Second member', 'Verdict'], filas)
          : '<p class="ap-warn">The polynomial equation has no real roots: the rational equation has no solution.</p>';

        h += S.resultado(K(validas.length
          ? '\\{' + validas.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution Set');
        if (descart.length) {
          h += '<p class="ap-warn">Multiplying by the m.c.m. has been filtered ' +
            descart.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
            '. Multiplying by an expression that can be zero is not an equivalent transformation: ' +
            'this is why you should always check the starting equation.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 3.5 · por qué elevar al cuadrado inventa soluciones
     ================================================================== */
  R.elevarCuadrado = function (node) {
    S.shell(node, 'Squared is not an equivalent transformation',
      'Write the radicand <code>A(x)</code> and the other member <code>B(x)</code> of the equation ' +
      K('\\sqrt{A(x)} = B(x)') + '. No spaces and with <code>^</code> for the exponents: ' +
      '<code>x+7</code>, <code>2x+3</code>, <code>x^2-1</code>. ' +
      'The first graph compares ' + K('\\sqrt{A}') + ' with ' + K('B') +
      'The second compares ' + K('A') + ' with ' + K('B^2') + '.',
      [
        { id: 'a', label: 'Radiating A(x)', type: 'text', value: 'x+7', ancho: '12rem' },
        { id: 'b', label: 'Other member B(x)', type: 'text', value: 'x+1', ancho: '12rem' },
        { id: 'ver', label: 'See the two graphs', type: 'check', value: true },
        chips([
          { txt: '√(x+7) = x+1', tip: 'a valid and a false', set: { a: 'x+7', b: 'x+1' } },
          { txt: '√(2x+3) = x', tip: 'a valid and a false', set: { a: '2x+3', b: 'x' } },
          { txt: '√(x−1) = −2', tip: 'none: the other member is negative', set: { a: 'x-1', b: '-2' } },
          { txt: '√(2x−3) = x−1', tip: 'double Solution', set: { a: '2x-3', b: 'x-1' } },
          { txt: '√(x+5) = x−1', tip: 'one of the two roots is false', set: { a: 'x+5', b: 'x-1' } },
          { txt: '√(4−x) = x−4', tip: 'border Case', set: { a: '4-x', b: 'x-4' } },
          { txt: '√(x²+3) = x+1', tip: 'always be positive', set: { a: 'x^2+3', b: 'x+1' } }
        ])
      ],
      safe(function (v) {
        var A = S.parsePol(v.a, 'x', 'the Radican'), B = S.parsePol(v.b, 'x', 'the Second Member');
        var Rd = S.solRadical(A, B);
        var h = S.expr('Radical equation', '\\sqrt{' + T(A) + '} = ' + T(B));
        h += cadena([
          ['I raise the two members squared', T(A) + ' = ' + S.pTexPar(B) + '^{2}'],
          ['Polynomial equation obtained', T(Rd.elevada) + ' = 0', 'eq-clave']
        ]);

        var vals = Rd.comprob.map(function (c) { return c.v; });
        var filas = Rd.comprob.map(function (c) {
          return {
            celdas: [
              K('x = ' + tr(c.r)),
              K(num(c.radicando, 3)),
              K(c.radicando >= 0 ? '\\sqrt{' + num(c.radicando, 3) + '} = ' + num(Math.sqrt(Math.max(c.radicando, 0)), 3) : '\\text{does not exist}'),
              K(num(c.miembro, 3)),
              c.ok ? S.badge('a real solution', 'si') : S.badge('false solution', 'no')
            ],
            clase: c.ok ? 'ap-ok-row' : ''
          };
        });
        if (filas.length) {
          h += '<h5>The roots of the elevated equation, one by one</h5>';
          h += S.tabla(['Candidate', 'A(x)', '√A(x)', 'B(x)', 'Does it fit the original equation?'], filas);
        } else {
          h += '<p class="ap-warn">The squared equation has no real roots, so neither does the radical.</p>';
        }

        h += '<div class="eq-check">' +
          '<div class="eq-check-caja eq-ok"><b>True solutions</b><br>' +
          (Rd.validas.length ? Rd.validas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') : 'ninguna') +
          '</div>' +
          '<div class="eq-check-caja eq-ko"><b>False solutions created by raising</b><br>' +
          (Rd.falsas.length ? Rd.falsas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') : 'ninguna') +
          '</div></div>';
        h += '<p class="ap-note">Elevating the square converts ' + K('\\sqrt{A} = B') + ' en ' + K('A = B^2') +
          'but ' + K('A = B^2') + ' it also includes the case ' + K('\\sqrt{A} = -B') +
          ': that is why solutions may appear that are not valid. The square root only returns non-negative values, ' +
          'so in addition to ' + K('A \\geq 0') + ' it\'s necessary ' + K('B \\geq 0') + '.</p>';

        if (v.ver) {
          var rx = rangoX(vals.concat([0]), 5);
          var fRaiz = function (x) { var a = S.pEvalNum(A, x); return a >= 0 ? Math.sqrt(a) : NaN; };
          var fB = function (x) { return S.pEvalNum(B, x); };
          var r1 = rangoY([fRaiz, fB], rx.xmin, rx.xmax);
          h += S.ejes({
            xmin: rx.xmin, xmax: rx.xmax, ymin: r1.ymin, ymax: r1.ymax, W: 1000, H: 520,
            curvas: [
              { f: fRaiz, col: COL.azul, label: '\\sqrt{A(x)}', lx: 660, ly: 70 },
              { f: fB, col: COL.verde, label: 'B(x)', lx: 660, ly: 120 }
            ],
            puntos: Rd.validas.map(function (c) {
              return { x: c.v, y: c.miembro, col: COL.verde, tex: 'x = ' + num(c.v, 2) };
            }),
            label: 'Graph of the root and second member',
            cap: 'Original equation: the solutions are the points where the blue curve ' + K('\\sqrt{A(x)}') +
              ' cut to the Green ' + K('B(x)') + '. Where ' + K('A(x) < 0') + ' the blue curve does not exist.'
          });
          var fA = function (x) { return S.pEvalNum(A, x); };
          var fB2 = function (x) { var t = S.pEvalNum(B, x); return t * t; };
          var r2 = rangoY([fA, fB2], rx.xmin, rx.xmax);
          h += S.ejes({
            xmin: rx.xmin, xmax: rx.xmax, ymin: r2.ymin, ymax: r2.ymax, W: 1000, H: 520,
            curvas: [
              { f: fA, col: COL.azul, label: 'A(x)', lx: 660, ly: 70 },
              { f: fB2, col: COL.naranja, label: 'B(x)^2', lx: 660, ly: 120 }
            ],
            puntos: Rd.comprob.map(function (c) {
              return { x: c.v, y: S.pEvalNum(A, c.v), col: c.ok ? COL.verde : COL.rojo, tex: 'x = ' + num(c.v, 2) };
            }),
            label: 'Graph of the radicand and square of the second member',
            cap: 'High equation: the cuts of ' + K('A(x)') + ' with ' + K('B(x)^2') +
              ' they are more numerous. Red dots are cuts from this second graph that are not from the first: false solutions.'
          });
        }
        return h;
      }));
  };

  /* ==================================================================
     4 · Tema 3.5 · resolutor de √A = B con comprobación
     ================================================================== */
  R.radicalCheck = function (node) {
    S.shell(node, 'Radical equations solver with check',
      'Write the radicand and the other member of ' + K('\\sqrt{A(x)} = B(x)') +
      ' without spaces: <code>x^2-x+1</code>, <code>2x+1</code>, <code>-2</code>. ' +
      'The applet isolates the root, squares, solves the polynomial equation and checks all candidates one by one.',
      [
        { id: 'a', label: 'Radiating A(x)', type: 'text', value: 'x^2-x+1', ancho: '13rem' },
        { id: 'b', label: 'Other member B(x)', type: 'text', value: '2x+1', ancho: '13rem' },
        chips([
          { txt: '√(x²−x+1) = 2x+1', tip: 'a valid, a false', set: { a: 'x^2-x+1', b: '2x+1' } },
          { txt: '√(2x−3) = x−1', tip: 'double Solution', set: { a: '2x-3', b: 'x-1' } },
          { txt: '√(x+7) = x+1', tip: 'the classic with a false solution', set: { a: 'x+7', b: 'x+1' } },
          { txt: '√(2x+3) = x', tip: 'x = 3', set: { a: '2x+3', b: 'x' } },
          { txt: '√(x−1) = −2', tip: 'impossible: the root is not negative', set: { a: 'x-1', b: '-2' } },
          { txt: '√(3x+1) = 4', tip: 'inmediata', set: { a: '3x+1', b: '4' } },
          { txt: '√(x²+9) = x+1', tip: 'grade 2 Cancelled', set: { a: 'x^2+9', b: 'x+1' } }
        ])
      ],
      safe(function (v) {
        var A = S.parsePol(v.a, 'x', 'the Radican'), B = S.parsePol(v.b, 'x', 'the Second Member');
        var Rd = S.solRadical(A, B);
        var h = S.expr('Equation', '\\sqrt{' + T(A) + '} = ' + T(B));

        h += S.paso(1, 'The square root is already isolated on the first member. ' +
          'Conditions of existence: the radicand cannot be negative and, as a square root is never negative, ' +
          'the second member does not: ' + K(T(A) + ' \\geq 0') + ' and ' + K(T(B) + ' \\geq 0') + '.', 'ap-paso-clave');
        h += S.paso(2, 'I square the two members: ' +
          K(T(A) + ' = ' + S.pTexPar(B) + '^{2}') + 'I mean ' + K(T(Rd.elevada) + ' = 0') + '.');
        var g = S.pGrado(Rd.elevada);
        h += S.paso(3, 'I solve that polynomial equation of degree ' +
          (g === -Infinity ? '0 (is an identity)' : g) + '.');

        if (S.pEsCero(Rd.elevada)) {
          h += '<p class="ap-note">By raising, it remains ' + K('0 = 0') +
            ': equality is fulfilled as long as there are both expressions. ' +
            'The solution is the set of ' + K('x') + ' with ' + K(T(A) + ' \\geq 0') + ' and ' + K(T(B) + ' \\geq 0') + '.</p>';
          return h;
        }

        var filas = Rd.comprob.map(function (c) {
          var razon = c.radicando < -1e-9 ? 'the radicand comes out negative'
            : (c.miembro < -1e-9 ? 'the second member comes out negative' : 'the two sides coincide');
          return {
            celdas: [
              K('x = ' + tr(c.r)),
              K(num(c.radicando, 3)),
              K(c.radicando >= 0 ? num(Math.sqrt(Math.max(c.radicando, 0)), 3) : '\\text{does not exist}'),
              K(num(c.miembro, 3)),
              (c.ok ? S.badge('valid', 'si') : S.badge('falsa', 'no')) + ' <span class="ap-key">' + S.esc(razon) + '</span>'
            ],
            clase: c.ok ? 'ap-ok-row' : ''
          };
        });
        if (filas.length) {
          h += '<h5>Step 4: Check each candidate in the original equation</h5>';
          h += S.tabla(['Candidate', 'A(x)', '√A(x)', 'B(x)', 'Verdict'], filas);
        }

        h += S.resultado(K(Rd.validas.length
          ? '\\{' + Rd.validas.map(function (c) { return tr(c.r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution Set');
        if (Rd.falsas.length) {
          h += '<p class="ap-warn">' + (Rd.falsas.length === 1 ? 'There is a false solution: ' : 'There are false solutions: ') +
            Rd.falsas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') +
            '. It is not a miscalculation: it is the consequence of squared, which does not retain equivalence.</p>';
        }
        h += rectaPuntos(
          Rd.validas.map(function (c) { return { x: c.v, tex: tr(c.r), col: COL.verde }; })
            .concat(Rd.falsas.map(function (c) { return { x: c.v, tex: tr(c.r), col: COL.rojo, arriba: false }; })),
          'Candidates on the royal line',
          'In green the valid solutions; in red, under the axis, the false ones.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Tema 3.5 · dos radicales: hay que elevar dos veces
     ================================================================== */
  R.radicalDoble = function (node) {
    S.shell(node, 'Equation with two radicals',
      'Solve ' + K('\\sqrt{ax+b} + \\sqrt{cx+d} = k') +
      ' with integer coefficients. Write each number in its box, with a sign if it is negative: ' +
      '<code>2</code>, <code>-3</code>, <code>1</code>, <code>7</code>, <code>4</code>. ' +
      'The applet isolates a radical, squares it, re-isolates the surviving radical, raises it again and checks.',
      [
        { id: 'a', label: 'a', type: 'number', value: 2, step: 1, ancho: '7rem' },
        { id: 'b', label: 'b', type: 'number', value: -3, step: 1, ancho: '7rem' },
        { id: 'c', label: 'c', type: 'number', value: 1, step: 1, ancho: '7rem' },
        { id: 'd', label: 'd', type: 'number', value: 7, step: 1, ancho: '7rem' },
        { id: 'k', label: 'k (second member)', type: 'number', value: 4, step: 1, ancho: '9rem' },
        chips([
          { txt: '√(2x−3)+√(x+7) = 4', tip: 'x = 2 valid, x = 114 false', set: { a: 2, b: -3, c: 1, d: 7, k: 4 } },
          { txt: '√(x+4)+√(x−1) = 5', tip: 'a solution', set: { a: 1, b: 4, c: 1, d: -1, k: 5 } },
          { txt: '√(x)+√(x+9) = 9', tip: 'simple Roots', set: { a: 1, b: 0, c: 1, d: 9, k: 9 } },
          { txt: '√(x−1)+√(x+4) = 1', tip: 'no solution: k is too small', set: { a: 1, b: -1, c: 1, d: 4, k: 1 } },
          { txt: '√(2x+1)+√(x) = 0', tip: 'k = 0: the two radians must be annulled', set: { a: 2, b: 1, c: 1, d: 0, k: 0 } },
          { txt: '√(3x+1)+√(x+1) = −2', tip: 'the sum of two roots is not negative', set: { a: 3, b: 1, c: 1, d: 1, k: -2 } }
        ])
      ],
      safe(function (v) {
        var a = S.entero(v.a, -50, 50, 'The coefficient a');
        var b = S.entero(v.b, -200, 200, 'The coefficient b');
        var c = S.entero(v.c, -50, 50, 'The coefficient c');
        var d = S.entero(v.d, -200, 200, 'The coefficient d');
        var k = S.entero(v.k, -100, 100, 'The number k');
        if (a === 0 && c === 0) throw Error('a = 0 and c = 0, there is no question about the roots. Change to o c.');

        var P = S.pDe([b, a]), Q = S.pDe([d, c]);
        var eqTex = '\\sqrt{' + T(P) + '} + \\sqrt{' + T(Q) + '} = ' + k;
        var h = S.expr('Equation of departure', eqTex);

        function comprobar(x) {
          var p = S.pEvalNum(P, x), q = S.pEvalNum(Q, x);
          var ok = p >= -1e-9 && q >= -1e-9 &&
            Math.abs(Math.sqrt(Math.max(p, 0)) + Math.sqrt(Math.max(q, 0)) - k) < 1e-6;
          return { x: x, p: p, q: q, ok: ok };
        }
        function tablaComp(lista) {
          return S.tabla(['Candidate', T(P), T(Q), 'Sum of roots', 'Verdict'],
            lista.map(function (t) {
              var suma = (t.p >= 0 && t.q >= 0) ? Math.sqrt(t.p) + Math.sqrt(t.q) : NaN;
              return {
                celdas: [
                  K('x = ' + num(t.x, 4)),
                  K(num(t.p, 3)),
                  K(num(t.q, 3)),
                  K(Number.isFinite(suma) ? num(suma, 3) : '\\text{some people are negative}'),
                  t.ok ? S.badge('valid', 'si') : S.badge('falsa', 'no')
                ],
                clase: t.ok ? 'ap-ok-row' : ''
              };
            }));
        }

        if (k < 0) {
          h += '<p class="ap-warn">A square root is never negative, so the sum of two roots cannot be worth ' +
            K(String(k)) + '. The equation has no solution and no calculation is needed.</p>';
          return h;
        }
        if (k === 0) {
          h += S.paso(1, 'With ' + K('k = 0') + ' the sum of two non-negative quantities is zero only if the two are zero. ' +
            'We have to solve at the same time ' + K(T(P) + ' = 0') + ' and ' + K(T(Q) + ' = 0') + '.', 'ap-paso-clave');
          var s1 = a !== 0 ? -b / a : null, s2 = c !== 0 ? -d / c : null;
          var cand = [];
          if (s1 !== null) cand.push(s1);
          if (s2 !== null) cand.push(s2);
          var buenos = cand.map(comprobar).filter(function (t) { return t.ok; });
          h += tablaComp(cand.map(comprobar));
          h += S.resultado(K(buenos.length
            ? '\\{' + buenos.map(function (t) { return num(t.x, 4); }).join(',\\; ') + '\\}'
            : '\\varnothing'), 'solution Set');
          return h;
        }

        /* k > 0: aislar, elevar, aislar, elevar */
        var Rp = S.pSuma(S.pDe([k * k]), S.pResta(Q, P));   /* k² + Q − P */
        var Rmed = S.pEscala(Rp, new F(1, 2 * k));          /* (k² + Q − P) / (2k) */
        h += cadena([
          ['Isolate a radical', '\\sqrt{' + T(P) + '} = ' + k + ' - \\sqrt{' + T(Q) + '}'],
          ['I square the two members',
            T(P) + ' = ' + (k * k) + ' - 2\\cdot' + k + '\\sqrt{' + T(Q) + '} + ' + S.pTexPar(Q)],
          ['Isolate the radical who has survived',
            (2 * k) + '\\sqrt{' + T(Q) + '} = ' + T(Rp), 'eq-clave'],
          ['Divided between ' + (2 * k), '\\sqrt{' + T(Q) + '} = ' + T(Rmed)]
        ]);

        var Rd = S.solRadical(Q, Rmed);
        h += cadena([
          ['Elevated squared for the second time', T(Q) + ' = ' + S.pTexPar(Rmed) + '^{2}'],
          ['Final polynomial equation', T(Rd.elevada) + ' = 0', 'eq-clave']
        ]);

        var candidatos = Rd.todas.map(function (r) { return vr(r); });
        if (!candidatos.length) {
          h += '<p class="ap-warn">The final polynomial equation has no real roots, so the equation with two radicals has no solution.</p>';
          return h;
        }
        var comp = candidatos.map(comprobar);
        h += '<h5>Check in the original equation (must be raised twice)</h5>';
        h += tablaComp(comp);
        var val = comp.filter(function (t) { return t.ok; });
        h += S.resultado(K(val.length
          ? '\\{' + val.map(function (t) { return num(t.x, 4); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution Set');
        if (comp.length > val.length) {
          h += '<p class="ap-warn">Every squared elevation can add false solutions, and here it has been raised twice: ' +
            'nothing guarantees that the roots of the final polynomial meet the starting equation.</p>';
        }
        h += rectaPuntos(comp.map(function (t) {
          return { x: t.x, tex: num(t.x, 3), col: t.ok ? COL.verde : COL.rojo, arriba: t.ok };
        }), 'Candidates and verdict', 'In green the valid solutions; in red, the false ones.');
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 3.6 · principio del producto nulo
     ================================================================== */
  R.productoNulo = function (node) {
    S.shell(node, 'Zero product principle, factor by factor',
      'Writes a factored or unfactored polynomial equation; the applet breaks it down into factors and ' +
      'each one solves separately. No spaces, with <code>^</code> for exponents: ' +
      '<code>x(x-2)(2x+3)</code>, <code>x^3-4x^2+5x-2</code>, <code>(x-1)^2(x^2+1)</code>. ' +
      'With the slider you choose which factor you want to open in detail.',
      [
        { id: 'p', label: 'First member P(x) (the equation is P(x) = 0)', type: 'text', value: 'x(x-2)(2x+3)', ancho: '20rem' },
        { id: 'k', label: 'Factor you want to open', type: 'range', min: 1, max: 6, step: 1, value: 1 },
        chips([
          { txt: 'x(x−2)(2x+3) = 0', tip: 'three linear factors', set: { p: 'x(x-2)(2x+3)', k: 1 } },
          { txt: '(x−1)²(x+3) = 0', tip: 'double Root', set: { p: '(x-1)^2(x+3)', k: 1 } },
          { txt: 'x³−4x²+5x−2 = 0', tip: 'we need to factor first', set: { p: 'x^3-4x^2+5x-2', k: 1 } },
          { txt: '(x²+1)(x−2) = 0', tip: 'a factor with no real roots', set: { p: '(x^2+1)(x-2)', k: 1 } },
          { txt: '3x³−12x = 0', tip: 'common factor and sum for difference', set: { p: '3x^3-12x', k: 1 } },
          { txt: 'x⁴−5x²+4 = 0', tip: 'four linear factors', set: { p: 'x^4-5x^2+4', k: 1 } },
          { txt: 'x²−3 = 0', tip: 'irrational Factors', set: { p: 'x^2-3', k: 1 } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the First Member');
        if (S.pEsCero(p)) throw Error('The first member is the null polynomial: equation 0 = 0 is always true.');
        if (S.pGrado(p) === 0) throw Error('The first member is a non-zero constant: the equation has no solution.');
        var kSel = Math.max(1, Math.round(S.real(v.k, 1, 12, 'The factor number')));

        var Fz = S.factorizaPol(p);
        var h = S.expr('Equation', T(p) + ' = 0');
        h += S.expr('First factored member', S.factorizaTexPol(Fz, 'x') + ' = 0');

        /* lista de factores con su resolución */
        var fac = [];
        if (Fz.xk) {
          fac.push({
            tex: Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}',
            eq: (Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}') + ' = 0',
            sol: ['x = 0'], nota: Fz.xk > 1 ? 'multiplicity Root ' + Fz.xk : 'a Root',
            grado: Fz.xk
          });
        }
        Fz.lineales.forEach(function (L) {
          var t = S.factorLinTex(L.raiz, 'x');
          fac.push({
            tex: L.mult === 1 ? t : t + '^{' + L.mult + '}',
            eq: t + ' = 0',
            sol: ['x = ' + L.raiz.tex(true)],
            nota: L.mult === 1 ? 'a Root' : 'multiplicity Root ' + L.mult,
            grado: L.mult
          });
        });
        Fz.cuads.forEach(function (C) {
          var t = '\\left(' + T(C.poly) + '\\right)';
          var info = { tex: C.mult === 1 ? t : t + '^{' + C.mult + '}', eq: T(C.poly) + ' = 0', grado: 2 * C.mult };
          if (S.pGrado(C.poly) === 2) {
            var Q = S.solCuadratica(C.poly[2], C.poly[1], C.poly[0]);
            if (Q.tipo === 'ninguna') {
              info.sol = [];
              info.nota = 'discriminante ' + S.nc(Q.disc, 0) + ' < 0: no real number cancels this factor';
            } else {
              info.sol = Q.raices.map(function (r) { return 'x = ' + r.tex(); });
              info.nota = Q.tipo === 'doble' ? 'a double root' : 'two roots (discriminant ' + S.nc(Q.disc, 0) + ')';
            }
          } else {
            info.sol = [];
            info.nota = 'degree factor ' + S.pGrado(C.poly) + ' without rational roots';
          }
          fac.push(info);
        });

        h += '<div class="ap-grid3">';
        fac.forEach(function (f, i) {
          var abierto = (i + 1) === kSel;
          h += '<div class="ap-card' + (abierto ? ' ap-card-ok' : '') + '">' +
            '<div class="ap-card-tit">Factor ' + (i + 1) + (abierto ? ' · abierto' : '') + '</div>' +
            KD(f.tex) +
            '<p>' + K(f.eq) + '</p>' +
            '<p>' + (f.sol.length ? f.sol.map(function (s) { return K(s); }).join(' , ') : '<i>no real root</i>') + '</p>' +
            '<p class="ap-key">' + S.esc(f.nota) + '</p></div>';
        });
        h += '</div>';

        if (kSel > fac.length) {
          h += '<p class="ap-note">This polynomial has only ' + fac.length +
            (fac.length === 1 ? ' factor' : ' factores') + ': lowers the slider to open one that exists.</p>';
        } else {
          var f = fac[kSel - 1];
          h += cadena([
            ['Null product', 'A \\cdot B = 0 \\iff A = 0 \\;\\text{ or }\\; B = 0', 'eq-clave'],
            ['I equal to zero factor ' + kSel, f.eq],
            ['Roots that this factor provides', f.sol.length ? f.sol.join(', \\quad ') : '\\varnothing',
              f.sol.length ? 'eq-bien' : 'eq-mal']
          ]);
        }

        var Sol = S.solPolinomica(p);
        h += S.resultado(K(Sol.raices.length
          ? '\\{' + Sol.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution of the complete equation');
        var sumaMult = Sol.raices.reduce(function (s, r) { return s + r.mult; }, 0);
        h += '<p class="ap-note">Grade ' + S.pGrado(p) + ' and ' + sumaMult +
          ' real roots counting multiplicities. The grade is the maximum number of solutions: ' +
          'each quadratic factor without real roots "takes" two units of degree without providing any solution.</p>';
        return h;
      }));
  };

  /* ==================================================================
     7 · Tema 3.6 · Ruffini interactivo y teorema del resto
     ================================================================== */
  R.ruffiniLab = function (node) {
    S.shell(node, 'Ruffini step by step and rest theorem',
      'Write the polynomial and the value you want to divide by. The polynomial, without spaces: ' +
      '<code>x^3-4x^2+5x-2</code>, <code>2x^4-x^2+3</code>. The value supports integers and fractions: ' +
      '<code>2</code>, <code>-1</code>, <code>1/2</code>, <code>-3/2</code>.',
      [
        { id: 'p', label: 'Polynomial P(x)', type: 'text', value: 'x^3-4x^2+5x-2', ancho: '18rem' },
        { id: 'r', label: 'Divide by (x − r), with r =', type: 'text', value: '1', ancho: '9rem' },
        { id: 'seguir', label: 'Seek multiplicity by repeating division', type: 'check', value: true },
        chips([
          { txt: 'x³−4x²+5x−2, r = 1', tip: 'double Root', set: { p: 'x^3-4x^2+5x-2', r: '1' } },
          { txt: 'x³−4x²+5x−2, r = 3', tip: 'non-zero remainder', set: { p: 'x^3-4x^2+5x-2', r: '3' } },
          { txt: 'x³−2x²−x+2, r = −1', tip: 'simple root', set: { p: 'x^3-2x^2-x+2', r: '-1' } },
          { txt: '2x³−3x²−3x+2, r = 1/2', tip: 'fractional Root', set: { p: '2x^3-3x^2-3x+2', r: '1/2' } },
          { txt: 'x⁴−1, r = 1', tip: 'missing terms: eye to zeros', set: { p: 'x^4-1', r: '1' } },
          { txt: 'x³+1, r = −1', tip: 'sum of cubes', set: { p: 'x^3+1', r: '-1' } },
          { txt: 'x³−3x+1, r = 1', tip: 'no Rational Root', set: { p: 'x^3-3x+1', r: '1' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the Polynomial');
        if (S.pGrado(p) < 1) throw Error('Type a polynomial of grade 1 or higher to apply Ruffini.');
        var r = S.fraccionTxt(v.r, 'The value of r');

        var h = S.expr('Polynomial', 'P(x) = ' + T(p));
        h += '<p class="ap-note">Coefficients ordered from highest to lowest, including zeroes for missing terms: ' +
          K('[' + (function () {
            var L = [];
            for (var i = p.length - 1; i >= 0; i--) L.push(p[i].tex(true));
            return L.join(',\\; ');
          })() + ']') + '</p>';

        var Rf = S.ruffini(p, r);
        h += S.ruffiniHTML(p, r);
        var Ev = S.pEval(p, r);
        h += cadena([
          ['Rest of the Division', 'R = ' + Rf.resto.tex(true), Rf.resto.n === 0n ? 'eq-bien' : 'eq-mal'],
          ['Theorem of the rest', 'P\\left(' + r.tex(true) + '\\right) = ' + Ev.valor.tex(true), 'eq-clave'],
          ['Quotient obtained', 'C(x) = ' + T(Rf.cociente)]
        ]);
        h += '<p class="ap-note">The rest of the divide between ' + K('x - ' + r.tex(true)) + ' and the numerical value ' +
          K('P\\left(' + r.tex(true) + '\\right)') + ' are the same number: that\'s the remainder theorem, ' +
          'and that is why Ruffini serves to evaluate and look for roots at the same time.</p>';

        if (Rf.resto.n === 0n) {
          h += '<p class="ap-ok">' + S.badge('resto 0', 'si') + ' Then ' + K('x = ' + r.tex(true)) +
            ' it is a root of ' + K('P(x)') + ' and ' + K('\\left(x - ' + r.tex(true) + '\\right)') +
            ' is a factor (factor theorem):</p>';
          h += S.expr('Partial factorization',
            'P(x) = \\left(x - ' + r.tex(true) + '\\right)\\left(' + T(Rf.cociente) + '\\right)');

          if (v.seguir) {
            var q = Rf.cociente, mult = 1, extra = '';
            while (S.pGrado(q) >= 1) {
              var rf2 = S.ruffini(q, r);
              if (rf2.resto.n !== 0n) break;
              mult++;
              extra += S.ruffiniHTML(q, r, { cap: 'Division number ' + mult + ' by the same value: the rest returns to 0.' });
              q = rf2.cociente;
              if (mult > 6) break;
            }
            if (mult > 1) {
              h += '<h5>The same root, again</h5>' + extra;
              h += S.expr('Multiplicity of the root',
                'P(x) = \\left(x - ' + r.tex(true) + '\\right)^{' + mult + '}\\left(' + T(q) + '\\right)');
              h += '<p class="ap-note">The Root ' + K('x = ' + r.tex(true)) + ' it has multiplicity ' + mult +
                ': the factor is repeated ' + mult + ' times.</p>';
            } else {
              h += '<p class="ap-note">By repeating the division with the same value the remainder is no longer 0: the root is simple (multiplicity 1).</p>';
            }
          }
        } else {
          h += '<p class="ap-warn">' + S.badge('resto ≠ 0', 'no') + ' As ' +
            K('P\\left(' + r.tex(true) + '\\right) = ' + Ev.valor.tex(true) + ' \\neq 0') + ', the value ' +
            K('x = ' + r.tex(true)) + ' it is not a root and ' + K('\\left(x - ' + r.tex(true) + '\\right)') +
            ' does not divide a ' + K('P(x)') + '. Try another candidate.</p>';
          h += S.expr('Identity of the Division',
            'P(x) = \\left(x - ' + r.tex(true) + '\\right)\\left(' + T(Rf.cociente) + '\\right) + ' + Rf.resto.tex(true));
        }

        var cand = S.candidatosRaiz(p);
        h += '<p class="ap-note">Rational candidates for this polynomial (constant term dividers between principal dividers): ' +
          cand.slice(0, 18).map(function (c) { return K(c.tex(true)); }).join(', ') +
          (cand.length > 18 ? ' and ' + (cand.length - 18) + ' plus' : '') + '.</p>';
        return h;
      }));
  };

  /* ==================================================================
     8 · Tema 3.6 · buscador de raíces racionales
     ================================================================== */
  R.raicesCandidatas = function (node) {
    S.shell(node, 'Rational Roots Search by Dividers',
      'Write the polynomial without spaces: <code>x^3-4x^2+x+6</code>, <code>2x^3-x^2-8x+4</code>, ' +
      '<code>6x^2-5x+1</code>. The applet integers the coefficients if needed, lists all candidates ' +
      K('\\pm\\dfrac{p}{q}') + ' and evaluates the polynomial in each.',
      [
        { id: 'p', label: 'Polynomial P(x)', type: 'text', value: 'x^3-4x^2+x+6', ancho: '18rem' },
        { id: 'todos', label: 'See also candidates who fail', type: 'check', value: true },
        chips([
          { txt: 'x³−4x²+x+6', tip: 'three whole roots', set: { p: 'x^3-4x^2+x+6' } },
          { txt: '2x³−x²−8x+4', tip: 'a Fractional Root', set: { p: '2x^3-x^2-8x+4' } },
          { txt: '6x²−5x+1', tip: 'candidates with denominator', set: { p: '6x^2-5x+1' } },
          { txt: 'x³−3x+1', tip: 'no candidate works', set: { p: 'x^3-3x+1' } },
          { txt: 'x⁴−5x²+4', tip: 'four whole roots', set: { p: 'x^4-5x^2+4' } },
          { txt: 'x³−x²/2−x+1/2', tip: 'fractional coefficients', set: { p: 'x^3-x^2/2-x+1/2' } },
          { txt: 'x³−6x²+11x−6', tip: 'splitters of 6', set: { p: 'x^3-6x^2+11x-6' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the Polynomial');
        if (S.pGrado(p) < 1) throw Error('Write a polynomial of grade 1 or higher.');
        var E = S.pEntero(p);
        var h = S.expr('Polynomial', 'P(x) = ' + T(p));
        var filas = [];
        if (E.factor.val() !== 1 || E.contenido !== 1) {
          h += cadena([
            ['Multiply by the m.c.m. of denominators', T(S.pEscala(p, E.factor)) + ' = 0'],
            ['Divide by the common factor ' + S.nc(E.contenido, 0),
              T(S.pEscala(S.pEscala(p, E.factor), new F(1, E.contenido))) + ' = 0', 'eq-clave']
          ]);
          h += '<p class="ap-note">The divisor rule needs integer coefficients. Multiply or divide the whole equation ' +
            'for a number other than zero, it does not change its solutions.</p>';
        }
        var Ent = S.pEscala(S.pEscala(p, E.factor), new F(1, E.contenido));
        var a0 = Ent[0], an = S.pLider(Ent);
        h += S.kvs([
          'constant term ' + K(a0.tex(true)),
          'main coefficient ' + K(an.tex(true)),
          'divisions of ' + K(S.nc(Math.abs(Number(a0.n)), 0)) + ': ' +
          (a0.n === 0n ? 'the 0 supports any' : S.divisores(Number(a0.n)).join(', ')),
          'divisions of ' + K(S.nc(Math.abs(Number(an.n)), 0)) + ': ' + S.divisores(Number(an.n)).join(', ')
        ]);
        h += '<p class="ap-note">Si ' + K('\\dfrac{p}{q}') + ' is a rational root in irreducible form, then ' +
          K('p') + ' divide the constant term and ' + K('q') + ' divide the main coefficient. ' +
          'Just try that list: any other rational number is discarded uncalculated.</p>';

        var cand = S.candidatosRaiz(p);
        var raices = [];
        cand.forEach(function (c) {
          var val = S.pEval(p, c).valor;
          var ok = val.n === 0n;
          if (ok) raices.push(c);
          if (ok || v.todos) {
            filas.push({
              celdas: [
                K(c.tex(true)),
                K('P\\left(' + c.tex(true) + '\\right) = ' + val.tex(true)),
                ok ? S.badge('it is Root', 'si') : S.badge('it is not a root', 'no')
              ],
              clase: ok ? 'ap-ok-row' : ''
            });
          }
        });
        var lim = 30, recortada = filas.length > lim;
        h += '<h5>Candidates and numerical value</h5>';
        h += S.tabla(['Candidate', 'Numerical value', 'Remainder 0?'], filas.slice(0, lim));
        if (recortada) h += '<p class="ap-note">Shown ' + lim + ' of the ' + filas.length +
          ' candidates. Uncheck the box to see only those that are roots.</p>';

        if (raices.length) {
          var Rr = S.raicesRacionales(p);
          h += S.expr('Rational roots found',
            Rr.raices.map(function (x) {
              return 'x = ' + x.raiz.tex(true) + (x.mult > 1 ? '\\;(\\text{multiplicity } ' + x.mult + ')' : '');
            }).join(', \\quad '));
          h += S.expr('What’s left after dividing by all of them', T(Rr.resto));
          if (S.pGrado(Rr.resto) >= 1) {
            h += '<p class="ap-note">That factor no longer has rational roots: if it is grade 2 you end up with the formula ' +
              'second degree, and if it is of a higher degree there may be no elementary roots.</p>';
          }
        } else {
          h += '<p class="ap-warn">No candidate gives remainder 0: this polynomial has no rational roots. ' +
            'It may have irrational roots (for example, resolving a second-degree factor) or no real roots.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · Tema 3.6 · factorización completa paso a paso
     ================================================================== */
  R.factorizaTotal = function (node) {
    S.shell(node, 'Complete factorization and resolution of the equation',
      'Write the polynomial of the equation ' + K('P(x) = 0') + ' without spaces: ' +
      '<code>x^4-x^3-7x^2+13x-6</code>, <code>2x^3-3x^2-3x+2</code>, <code>x^5-x^3</code>. ' +
      'The applet pulls out common factor, applies Ruffini as many times as it can, solves the quadratic factor ' +
      'the remaining y checks the identity by multiplying again.',
      [
        { id: 'p', label: 'Polynomial P(x)', type: 'text', value: 'x^4-x^3-7x^2+13x-6', ancho: '20rem' },
        { id: 'modo', label: 'Writing the factors', type: 'select', value: 'normal',
          options: [{ value: 'normal', label: 'monic: (x − p/q)' }, { value: 'entera', label: 'whole: (qx − p)' }] },
        chips([
          { txt: 'x⁴−x³−7x²+13x−6', tip: 'double root and quadratic factor', set: { p: 'x^4-x^3-7x^2+13x-6' } },
          { txt: '2x³−3x²−3x+2', tip: 'fractional Root', set: { p: '2x^3-3x^2-3x+2' } },
          { txt: 'x⁵−x³', tip: 'common factor x³', set: { p: 'x^5-x^3' } },
          { txt: 'x⁴−16', tip: 'sum by difference twice', set: { p: 'x^4-16' } },
          { txt: 'x³+2x²+x', tip: 'common factor and perfect square', set: { p: 'x^3+2x^2+x' } },
          { txt: 'x⁴+x²−2', tip: 'an irreducible factor', set: { p: 'x^4+x^2-2' } },
          { txt: 'x³−3x', tip: 'irrational Roots', set: { p: 'x^3-3x' } },
          { txt: 'x³−3x+1', tip: 'without rational roots', set: { p: 'x^3-3x+1' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the Polynomial');
        if (S.pEsCero(p)) throw Error('The null polynomial is not factored: equation 0 = 0 is met by any number.');
        if (S.pGrado(p) < 1) throw Error('Write a polynomial of grade 1 or higher.');
        var modo = v.modo === 'entera' ? 'entera' : undefined;

        var Fz = S.factorizaPol(p);
        var Sol = S.solPolinomica(p);
        var h = S.expr('Equation', T(p) + ' = 0');

        var filas = [];
        var E = S.pEntero(p);
        if (E.factor.val() !== 1) {
          filas.push(['Coefficients to integers (multiplied by ' + S.nc(E.factor.val(), 0) + ')',
            T(S.pEscala(p, E.factor)) + ' = 0']);
        }
        if (Fz.xk) {
          filas.push(['Common factor ' + (Fz.xk === 1 ? 'x' : 'x^' + Fz.xk),
            (Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}') + '\\left(' + T(S.pDiv(p, S.pMono(new F(1), Fz.xk)).q) + '\\right) = 0', 'eq-clave']);
        }
        if (Fz.lineales.length) {
          filas.push(['Rational Roots by Ruffini',
            Fz.lineales.map(function (L) {
              return 'x = ' + L.raiz.tex(true) + (L.mult > 1 ? '\\,(\\times ' + L.mult + ')' : '');
            }).join(', \\quad ')]);
        } else {
          filas.push(['Rational Roots by Ruffini', '\\text{none}', 'eq-mal']);
        }
        Fz.cuads.forEach(function (C) {
          if (S.pGrado(C.poly) !== 2) {
            filas.push(['Factor that is not factored', T(C.poly), 'eq-mal']);
            return;
          }
          var Q = S.solCuadratica(C.poly[2], C.poly[1], C.poly[0]);
          if (Q.tipo === 'ninguna') {
            filas.push(['Irreducible square factor: ' +
              'discriminante ' + S.nc(Q.disc, 0) + ' < 0',
              T(C.poly) + ' \\neq 0 \\;\\;\\forall x \\in \\mathbb{R}', 'eq-mal']);
          } else {
            filas.push(['Solve the remaining quadratic factor',
              Q.raices.map(function (r) { return 'x = ' + r.tex(); }).join(', \\quad '), 'eq-bien']);
          }
        });
        filas.push(['Complete factoring', S.factorizaTexPol(Fz, 'x', modo), 'eq-clave']);
        h += cadena(filas);

        var rehecho = S.factorRehacer(Fz);
        var vale = S.pIgual(rehecho, p);
        h += '<p class="' + (vale ? 'ap-ok' : 'ap-warn') + '">' +
          S.badge(vale ? 'proven Identity' : 'review the data', vale ? 'si' : 'no') +
          ' By multiplying the factors again, you recover ' + K(T(rehecho)) + '.</p>';

        if (Sol.raices.length) {
          h += S.tabla(['Root', 'Multiplication', 'Type'],
            Sol.raices.map(function (r) {
              return [K('x = ' + tr(r)), String(r.mult),
                r.tipo === 'racional' ? 'racional' : 'irrational (of a second degree factor)'];
            }));
        }
        h += S.resultado(K(Sol.raices.length
          ? '\\{' + Sol.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'joint Solution of ' + 'P(x) = 0');
        var suma = Sol.raices.reduce(function (s, r) { return s + r.mult; }, 0);
        h += '<p class="ap-note">Grade ' + S.pGrado(p) + ', y ' + suma +
          ' real roots counting multiplicities. A polynomial of degree ' + S.pGrado(p) +
          ' it cannot have more than ' + S.pGrado(p) + ' roots.</p>';
        h += rectaPuntos(Sol.raices.map(function (r) {
          return { x: vr(r), tex: tr(r), col: COL.verde };
        }), 'Solutions on the real line',
          'Each green dot is a root of the polynomial, i.e. a cut from the graph with the horizontal axis.');
        return h;
      }));
  };

  /* ==================================================================
     10 · Tema 3.7 · propiedades del logaritmo
     ================================================================== */
  R.logPropiedades = function (node) {
    S.shell(node, 'Logarithm properties checker',
      'Choose a base and two positive numbers and check, with specific values, each property of the logarithms. ' +
      'Decimals are written with comma or dot: <code>2</code>, <code>0.5</code>, <code>10</code>. ' +
      'The exponent ' + K('p') + ' it can be negative or fractional.',
      [
        { id: 'b', label: 'Base a', type: 'text', value: '2', ancho: '8rem' },
        { id: 'x', label: 'Number x > 0', type: 'text', value: '8', ancho: '8rem' },
        { id: 'y', label: 'Number y > 0', type: 'text', value: '32', ancho: '8rem' },
        { id: 'p', label: 'Exponent p', type: 'text', value: '3', ancho: '8rem' },
        { id: 'dec', label: 'Decimal figures', type: 'range', min: 0, max: 6, step: 1, value: 4 },
        chips([
          { txt: 'base 2 · x = 8 · y = 32', tip: 'everything comes out whole', set: { b: '2', x: '8', y: '32', p: '3' } },
          { txt: 'base 10 · x = 1000', tip: 'decimal logarithms', set: { b: '10', x: '1000', y: '100', p: '2' } },
          { txt: 'base e · x = 7,389', tip: 'neperian logarithms', set: { b: '2,718281828', x: '7,389056', y: '2,718282', p: '2' } },
          { txt: 'base 3 · x = 81 · y = 9', tip: 'exact quotient', set: { b: '3', x: '81', y: '9', p: '-2' } },
          { txt: 'base 0,5 · x = 8', tip: 'base less than 1: negative logarithms', set: { b: '0,5', x: '8', y: '2', p: '3' } },
          { txt: 'base 2 · x = 5 · y = 7', tip: 'inaccurate values', set: { b: '2', x: '5', y: '7', p: '0,5' } }
        ])
      ],
      safe(function (v) {
        var b = S.real(v.b, undefined, undefined, 'The base');
        var x = S.real(v.x, undefined, undefined, 'The number x');
        var y = S.real(v.y, undefined, undefined, 'The number and');
        var p = S.real(v.p, undefined, undefined, 'The exponent p');
        var d = Math.round(S.real(v.dec, 0, 6, 'Decimals'));
        if (!(b > 0) || Math.abs(b - 1) < 1e-12) throw Error('The base of a logarithm must be positive and distinct from 1.');
        if (!(x > 0) || !(y > 0)) throw Error('There is only the logarithm of positive numbers: x and y must be greater than 0.');

        var L = function (t) { return logb(t, b); };
        var bt = S.kf(b, 6);
        var h = S.expr('Definition of logarithm',
          '\\log_{' + bt + '} N = c \\iff ' + bt + '^{\\,c} = N');
        h += S.kvs([
          K('\\log_{' + bt + '} ' + S.kf(x, 6) + ' = ' + num(L(x), d)),
          K('\\log_{' + bt + '} ' + S.kf(y, 6) + ' = ' + num(L(y), d)),
          K(bt + '^{' + num(L(x), d) + '} \\approx ' + num(Math.pow(b, L(x)), d))
        ]);

        var props = [
          ['Output', '\\log_{' + bt + '}(x\\,y)', L(x * y), '\\log_{' + bt + '} x + \\log_{' + bt + '} y', L(x) + L(y)],
          ['Quotient', '\\log_{' + bt + '}\\dfrac{x}{y}', L(x / y), '\\log_{' + bt + '} x - \\log_{' + bt + '} y', L(x) - L(y)],
          ['Power', '\\log_{' + bt + '} x^{' + S.kf(p, 4) + '}', L(Math.pow(x, p)), S.kf(p, 4) + '\\log_{' + bt + '} x', p * L(x)],
          ['Base', '\\log_{' + bt + '} ' + bt, L(b), '1', 1],
          ['Unit', '\\log_{' + bt + '} 1', L(1), '0', 0],
          ['Reverse', bt + '^{\\log_{' + bt + '} x}', Math.pow(b, L(x)), 'x', x],
          ['Base change (Neperian)', '\\log_{' + bt + '} x', L(x), '\\dfrac{\\ln x}{\\ln ' + bt + '}', Math.log(x) / Math.log(b)],
          ['Base change (decimal)', '\\log_{' + bt + '} x', L(x), '\\dfrac{\\log x}{\\log ' + bt + '}', Math.log10(x) / Math.log10(b)],
          ['Reciprocal', '\\log_{' + bt + '} x', L(x), '\\dfrac{1}{\\log_{x} ' + bt + '}',
            Math.abs(x - 1) < 1e-12 ? Infinity : 1 / (Math.log(b) / Math.log(x))]
        ];
        var filas = props.map(function (pr) {
          var ok = Number.isFinite(pr[2]) && Number.isFinite(pr[4]) && Math.abs(pr[2] - pr[4]) < 1e-7;
          return {
            celdas: [pr[0], K(pr[1] + ' = ' + num(pr[2], d)), K(pr[3] + ' = ' + num(pr[4], d)),
              ok ? S.badge('coinciden', 'si') : S.badge('special Case', 'avi')],
            clase: ok ? 'ap-ok-row' : ''
          };
        });
        h += S.tabla(['Property', 'First member', 'Second member', 'Is it true?'], filas);

        h += '<div class="eq-check">' +
          '<div class="eq-check-caja"><b>Decimal logarithm</b><br>' + K('\\log ' + S.kf(x, 6) + ' = ' + num(Math.log10(x), d)) +
          '<br><span class="ap-key">base 10, is written without indicating the base</span></div>' +
          '<div class="eq-check-caja"><b>Neperian logarithm</b><br>' + K('\\ln ' + S.kf(x, 6) + ' = ' + num(Math.log(x), d)) +
          '<br><span class="ap-key">base ' + K('e \\approx 2{,}718281828') + '</span></div>' +
          '<div class="eq-check-caja"><b>Change of base</b><br>' +
          K('\\log_{' + bt + '} ' + S.kf(x, 6) + ' = \\dfrac{\\ln ' + S.kf(x, 6) + '}{\\ln ' + bt + '} = ' + num(L(x), d)) +
          '<br><span class="ap-key">this is how any basis is calculated with the calculator</span></div></div>';
        h += '<p class="ap-note">Look at what <b>no</b> there is in the table: no property exists for ' +
          K('\\log_a (x + y)') + '. The logarithm of a sum cannot be decomposed, and confused with ' +
          K('\\log_a x + \\log_a y') + ' this is the most frequent mistake on the subject.</p>';
        return h;
      }));
  };

  /* ==================================================================
     11 · Tema 3.7 · resolutor de ecuaciones logarítmicas
     ================================================================== */
  R.logResolutor = function (node) {
    S.shell(node, 'Logarithmic equation: Domain and discarded solutions',
      'Two ways. <b>Definition</b> resolves ' + K('\\log_a A(x) = c') + '; in <b>equality</b> resolves ' +
      K('\\log_a A(x) = \\log_a B(x)') + '. Write arguments without spaces: <code>x-3</code>, ' +
      '<code>x(x-3)</code>, <code>x^2-1</code>, <code>3x+3</code>. Base and value are integers.',
      [
        { id: 'modo', label: 'Technique', type: 'select', value: 'def',
          options: [{ value: 'def', label: 'definición: log_a A(x) = c' },
            { value: 'igual', label: 'igualar argumentos: log_a A(x) = log_a B(x)' }] },
        { id: 'b', label: 'Base a', type: 'number', value: 10, min: 2, max: 20, step: 1, ancho: '7rem' },
        { id: 'a1', label: 'Argument A(x)', type: 'text', value: 'x-3', ancho: '13rem' },
        { id: 'c', label: 'Value c (definition mode)', type: 'number', value: 2, min: -6, max: 8, step: 1, ancho: '9rem' },
        { id: 'a2', label: 'Argument B(x) (equality mode)', type: 'text', value: '3x+3', ancho: '13rem' },
        chips([
          { txt: 'log(x−3) = 2', tip: 'definition, base 10', set: { modo: 'def', b: 10, a1: 'x-3', c: 2 } },
          { txt: 'log₂(x²−3x) = 2', tip: 'two valid solutions', set: { modo: 'def', b: 2, a1: 'x^2-3x', c: 2 } },
          { txt: 'log x + log(x−3) = 1', tip: 'reduced to log(x(x−3)) = 1', set: { modo: 'def', b: 10, a1: 'x(x-3)', c: 1 } },
          { txt: 'log₃(x+2) = −1', tip: 'negative value of logarithm', set: { modo: 'def', b: 3, a1: 'x+2', c: -1 } },
          { txt: 'log(x²−1) = log(3x+3)', tip: 'a solution is discarded', set: { modo: 'igual', b: 10, a1: 'x^2-1', a2: '3x+3' } },
          { txt: 'log₂(x²) = log₂(4x)', tip: 'x = 0 it is outside the domain', set: { modo: 'igual', b: 2, a1: 'x^2', a2: '4x' } },
          { txt: 'log₅(2x−1) = log₅(x+4)', tip: 'first degree equation', set: { modo: 'igual', b: 5, a1: '2x-1', a2: 'x+4' } }
        ])
      ],
      safe(function (v) {
        var b = S.entero(v.b, 2, 20, 'The base');
        var A = S.parsePol(v.a1, 'x', 'the argument A(x)');
        var h = '';

        if (v.modo === 'igual') {
          var B = S.parsePol(v.a2, 'x', 'the argument B(x)');
          var P = S.pResta(A, B);
          h += S.expr('Equation', '\\log_{' + b + '}\\left(' + T(A) + '\\right) = \\log_{' + b + '}\\left(' + T(B) + '\\right)');
          h += cadena([
            ['Dominance: Both arguments must be positive', T(A) + ' > 0 \\;\\text{ and }\\; ' + T(B) + ' > 0', 'eq-clave'],
            ['The logarithm function is injective: equal or arguments', T(A) + ' = ' + T(B)],
            ['Polynomial equation', T(P) + ' = 0']
          ]);
          if (S.pEsCero(P)) {
            h += '<p class="ap-ok">The two arguments are the same polynomial: equality is true across the domain.</p>';
            return h;
          }
          if (S.pGrado(P) === 0) {
            h += '<p class="ap-warn">Remains ' + K(T(P) + ' = 0') + 'which is false: there is no solution.</p>';
            return h;
          }
          var Sp = S.solPolinomica(P);
          var val = [], des = [];
          var filas = Sp.raices.map(function (r) {
            var x = vr(r);
            var av = S.pEvalNum(A, x), bv = S.pEvalNum(B, x);
            var ok = av > 1e-9 && bv > 1e-9;
            (ok ? val : des).push(r);
            return {
              celdas: [K('x = ' + tr(r)), K('A = ' + num(av, 3)), K('B = ' + num(bv, 3)),
                ok ? S.badge('valid', 'si') : S.badge('dismissed: non-positive argument', 'no')],
              clase: ok ? 'ap-ok-row' : ''
            };
          });
          h += '<h5>Mandatory domain verification</h5>';
          h += filas.length ? S.tabla(['Candidate', 'Argument A(x)', 'Argument B(x)', 'Verdict'], filas)
            : '<p class="ap-warn">The polynomial equation has no real roots.</p>';
          h += S.resultado(K(val.length ? '\\{' + val.map(function (r) { return tr(r); }).join(',\\; ') + '\\}' : '\\varnothing'),
            'solution Set');
          if (des.length) {
            h += '<p class="ap-warn">It is discarded ' + des.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
              ': satisfies the polynomial equation, but there is no logarithm of a negative number or zero.</p>';
          }
          h += rectaPuntos(val.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.verde }; })
            .concat(des.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.rojo, arriba: false }; })),
            'Solutions and discards', 'In green the valid ones; in red the ones that leave the domain.');
          return h;
        }

        /* modo definición */
        var c = S.entero(v.c, -6, 8, 'The value c');
        var Lg = S.solLogaritmica(b, A, c);
        var obj = Math.pow(b, c);
        h += S.expr('Equation', '\\log_{' + b + '}\\left(' + T(A) + '\\right) = ' + c);
        h += cadena([
          ['Dominance: the argument must be positive', T(A) + ' > 0', 'eq-clave'],
          ['The definition of logarithm', T(A) + ' = ' + b + '^{' + c + '}'],
          ['Calculate the power', T(A) + ' = ' + S.kf(obj, 6)],
          ['Polynomial equation', T(Lg.reducida) + ' = 0']
        ]);
        if (Math.abs(obj - Math.round(obj)) > 1e-9) {
          h += '<p class="ap-note">With this value of ' + K('c') + ' the Power ' + K(b + '^{' + c + '}') +
            ' is not whole; the applet works with its approximate value ' + K(S.kf(obj, 6)) +
            ', so the solutions are also approximate.</p>';
        }
        var filas2 = Lg.validas.concat(Lg.descartadas).map(function (cc) {
          var ok = cc.arg > 1e-9;
          return {
            celdas: [K('x = ' + tr(cc.r)), K(T(A) + ' = ' + num(cc.arg, 3)),
              ok ? S.badge('valid', 'si') : S.badge('dismissed: The argument is not positive', 'no')],
            clase: ok ? 'ap-ok-row' : ''
          };
        });
        h += '<h5>Mandatory domain verification</h5>';
        h += filas2.length ? S.tabla(['Candidate', 'Value of the argument', 'Verdict'], filas2)
          : '<p class="ap-warn">The polynomial equation has no real roots: there is no solution.</p>';
        h += S.resultado(K(Lg.validas.length
          ? '\\{' + Lg.validas.map(function (cc) { return tr(cc.r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution Set');
        if (Lg.descartadas.length) {
          h += '<p class="ap-warn">It is discarded ' + Lg.descartadas.map(function (cc) { return K('x = ' + tr(cc.r)); }).join(', ') +
            ': that value makes the logarithm argument negative or zero.</p>';
        }
        h += rectaPuntos(Lg.validas.map(function (cc) { return { x: cc.v, tex: tr(cc.r), col: COL.verde }; })
          .concat(Lg.descartadas.map(function (cc) { return { x: cc.v, tex: tr(cc.r), col: COL.rojo, arriba: false }; })),
          'Solutions and discards', 'In green the valid ones; in red the ones that leave the domain of the logarithm.');
        return h;
      }));
  };

  /* ==================================================================
     12 · Tema 3.8 · exponencial: vía exacta y vía logarítmica
     ================================================================== */
  R.expoResolutor = function (node) {
    S.shell(node, 'Exponential equation: equal powers or logarithms',
      'Solve ' + K('a^{E(x)} = N') + '. Write the exponent as a polynomial without spaces: ' +
      '<code>x+1</code>, <code>x^2-1</code>, <code>2x-3</code>. The second member supports integers and fractions: ' +
      '<code>32</code>, <code>1/27</code>, <code>10</code>, <code>0,5</code>.',
      [
        { id: 'b', label: 'Base a', type: 'text', value: '2', ancho: '7rem' },
        { id: 'e', label: 'Exponent E(x)', type: 'text', value: 'x+1', ancho: '13rem' },
        { id: 'n', label: 'Second member N', type: 'text', value: '32', ancho: '9rem' },
        chips([
          { txt: '2^(x+1) = 32', tip: 'exact Power', set: { b: '2', e: 'x+1', n: '32' } },
          { txt: '3^(x²−1) = 81', tip: 'leads to a quadratic', set: { b: '3', e: 'x^2-1', n: '81' } },
          { txt: '3^(1−x²) = 1/27', tip: 'negative exponent', set: { b: '3', e: '1-x^2', n: '1/27' } },
          { txt: '5^(x²−5x+6) = 1', tip: 'every number raised to 0 is worth 1', set: { b: '5', e: 'x^2-5x+6', n: '1' } },
          { txt: '2^x = 10', tip: 'not exact power: logarithms', set: { b: '2', e: 'x', n: '10' } },
          { txt: '7^(2x−1) = 3', tip: 'via logarithmic', set: { b: '7', e: '2x-1', n: '3' } },
          { txt: '2^x = −4', tip: 'impossible: Exponential is positive', set: { b: '2', e: 'x', n: '-4' } },
          { txt: '(0,5)^x = 8', tip: 'base less than 1', set: { b: '0,5', e: 'x', n: '8' } }
        ])
      ],
      safe(function (v) {
        var b = S.valorSimbolico(v.b).v;
        var N = S.valorSimbolico(v.n).v;
        var Ex = S.parsePol(v.e, 'x', 'the Exponent');
        if (!(b > 0) || Math.abs(b - 1) < 1e-12) throw Error('The basis of an exponential must be positive and distinct from 1.');
        if (S.pGrado(Ex) < 1) throw Error('The exponent must contain the unknown: write something like x+1 or x^2-1.');
        var bt = S.kf(b, 6);
        var h = S.expr('Equation', bt + '^{\\,' + T(Ex) + '} = ' + S.kf(N, 6));

        if (!(N > 0)) {
          h += '<p class="ap-warn">A positive base power is always positive: ' +
            K(bt + '^{\\,E(x)} > 0') + ' for any ' + K('x') + '. As the second member is not positive, ' +
            'equation <b> has no solution </b>, and there is no need to calculate anything.</p>';
          return h;
        }

        var k = potExacta(N, b);
        if (k !== null) {
          var D = S.pResta(Ex, S.pDe([k]));
          h += cadena([
            ['I write the second member as base power', S.kf(N, 6) + ' = ' + bt + '^{' + k + '}', 'eq-clave'],
            ['Two powers of the same base are equal if their exponents are',
              bt + '^{\\,' + T(Ex) + '} = ' + bt + '^{' + k + '} \\iff ' + T(Ex) + ' = ' + k],
            ['Equation without exponentials', T(D) + ' = 0']
          ]);
          if (S.pGrado(D) === 1) {
            var SL = S.solLineal(D[1], D[0]);
            h += S.expr('Solve the equation of first degree', SL.tex);
            h += S.resultado(K(SL.conj.tex()), 'solution set (exact)');
          } else {
            var SP = S.solPolinomica(D);
            h += S.expr('Solve the polynomial equation',
              SP.raices.length ? SP.raices.map(function (r) { return 'x = ' + tr(r); }).join(', \\quad ') : '\\varnothing');
            h += S.resultado(K(SP.raices.length
              ? '\\{' + SP.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
              : '\\varnothing'), 'solution set (exact)');
          }
          h += '<p class="ap-note">This is the preferable way: no decimal appears and the solution is exact. ' +
            'It only works when the second member can be written as a power of the same base.</p>';
        } else {
          h += '<p class="ap-note">' + K(S.kf(N, 6)) + ' it is not a whole power of ' + K(bt) +
            'So the equality of exponents doesn\'t work. We have to take logarithms.</p>';
        }

        /* vía logarítmica, siempre */
        var t = logb(N, b);
        var res = resuelveFloat(Ex, t);
        var filasL = [
          ['I take logarithms in both members', '\\ln\\left(' + bt + '^{\\,' + T(Ex) + '}\\right) = \\ln ' + S.kf(N, 6)],
          ['Applico ' + '\\log(a^p) = p\\log a', '\\left(' + T(Ex) + '\\right)\\ln ' + bt + ' = \\ln ' + S.kf(N, 6)],
          ['Solve for the exponent',
            T(Ex) + ' = \\dfrac{\\ln ' + S.kf(N, 6) + '}{\\ln ' + bt + '} = \\log_{' + bt + '} ' + S.kf(N, 6) + ' \\approx ' + num(t, 6), 'eq-clave']
        ];
        h += '<h5>Logarithmic route (always available)</h5>' + cadena(filasL);
        if (res.xs.length) {
          h += S.tabla(['Approximate', 'Check: ' + K('a^{E(x)}')],
            res.xs.map(function (x) {
              var val = Math.pow(b, S.pEvalNum(Ex, x));
              return [K('x \\approx ' + num(x, 6)), K(num(val, 6) + (Math.abs(val - N) < 1e-6 ? '\\;\\checkmark' : ''))];
            }));
        } else if (res.tipo === 'cuadratica') {
          h += '<p class="ap-warn">The equation ' + K(T(Ex) + ' = ' + num(t, 4)) +
            ' has a negative discriminant: there is no real number that meets the exponential equation.</p>';
        } else if (res.tipo === 'superior') {
          h += '<p class="ap-note">The exponent is of degree ' + S.pGrado(Ex) +
            ': the equation ' + K(T(Ex) + ' = ' + num(t, 4)) + ' this will be done with the techniques in the factoring section.</p>';
        }
        h += '<p class="ap-note">Compare the two ways: the exact gives numbers such as ' + K('x = 4') +
          ' the logarithmic gives decimals. When both are possible, the exact one is the good one ' +
          'when there is no exact power, the logarithm is the only output.</p>';
        return h;
      }));
  };

  /* ==================================================================
     13 · Tema 3.8 · cambio de variable t = a^x
     ================================================================== */
  R.expoCambioVar = function (node) {
    S.shell(node, 'Variable change t = a^x',
      'Solve ' + K('p\\,a^{2x} + q\\,a^{x} + r = 0') + ' with the change ' + K('t = a^{x}') +
      '. Write the base and three integer coefficients: <code>2</code>, <code>1</code>, <code>-5</code>, <code>4</code> ' +
      'corresponds to ' + K('4^{x} - 5\\cdot 2^{x} + 4 = 0') + '. With ' + K('p = 0') +
      ' the equation in ' + K('t') + ' it\'s first grade.',
      [
        { id: 'a', label: 'Base a', type: 'number', value: 2, min: 2, max: 12, step: 1, ancho: '7rem' },
        { id: 'p', label: 'p (coefficient of a^{2x})', type: 'number', value: 1, step: 1, ancho: '9rem' },
        { id: 'q', label: 'q (coefficient of a^{x})', type: 'number', value: -5, step: 1, ancho: '9rem' },
        { id: 'r', label: 'r (constant term)', type: 'number', value: 4, step: 1, ancho: '9rem' },
        chips([
          { txt: '4^x − 5·2^x + 4 = 0', tip: 'two solutions', set: { a: 2, p: 1, q: -5, r: 4 } },
          { txt: '9^x − 4·3^x + 3 = 0', tip: 'two exact solutions', set: { a: 3, p: 1, q: -4, r: 3 } },
          { txt: '9^x − 3^x − 6 = 0', tip: 'a negative t value is discarded', set: { a: 3, p: 1, q: -1, r: -6 } },
          { txt: '2^x + 2^(x+1) = 12', tip: 'p = 0: first degree in t', set: { a: 2, p: 0, q: 3, r: -12 } },
          { txt: '4^x + 2^x + 1 = 0', tip: 'no t positive', set: { a: 2, p: 1, q: 1, r: 1 } },
          { txt: '4^x − 6·2^x + 8 = 0', tip: 'both whole solutions', set: { a: 2, p: 1, q: -6, r: 8 } },
          { txt: '25^x − 5^x = 0', tip: 'without an constant term', set: { a: 5, p: 1, q: -1, r: 0 } }
        ])
      ],
      safe(function (v) {
        var a = S.entero(v.a, 2, 12, 'The base');
        var p = S.entero(v.p, -200, 200, 'The coefficient p');
        var q = S.entero(v.q, -400, 400, 'The coefficient q');
        var r = S.entero(v.r, -2000, 2000, 'The coefficient r');
        if (p === 0 && q === 0) throw Error('p = 0 and q = 0 are not exponential. Change p or q.');

        var izq = (p ? (p === 1 ? '' : p) + (a * a) + '^{\\,x}' : '') +
          (q ? (q > 0 ? (p ? ' + ' : '') : ' - ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + a + '^{\\,x}' : '') +
          (r ? (r > 0 ? ' + ' : ' - ') + Math.abs(r) : '');
        var h = S.expr('Exponential equation', izq + ' = 0');
        h += cadena([
          ['I write everything on the same basis', (p ? (p === 1 ? '' : p) + '\\left(' + a + '^{\\,x}\\right)^{2}' : '') +
            (q ? (q > 0 ? (p ? ' + ' : '') : ' - ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + a + '^{\\,x}' : '') +
            (r ? (r > 0 ? ' + ' : ' - ') + Math.abs(r) : '') + ' = 0'],
          ['Variable change', 't = ' + a + '^{\\,x}, \\quad t > 0', 'eq-clave'],
          ['Equation in t', T(S.pDe([r, q, p])) + ' = 0']
        ]);

        var Q = S.solCuadratica(new F(p), new F(q), new F(r));
        if (p !== 0) {
          h += S.kvs([
            'discriminante ' + K('\\Delta = ' + S.nc(Q.disc, 0)),
            Q.tipo === 'dos' ? 'two values of t' : (Q.tipo === 'doble' ? 'a double value of t' : 'no real value of t')
          ]);
        }
        var ts = Q.raices || [];
        if (!ts.length) {
          h += '<p class="ap-warn">The equation in ' + K('t') +
            ' there are no real solutions, so exponential has no solution either.</p>';
          return h;
        }

        var filas = [], solucion = [];
        ts.forEach(function (tt) {
          var tv = tt.val();
          if (!(tv > 1e-12)) {
            filas.push({
              celdas: [K('t = ' + tt.tex()), K(num(tv, 4)),
                K('\\text{—}'),
                S.badge('descartado: ' + a + '^x it is never negative or 0', 'no')]
            });
            return;
          }
          var kk = potExacta(tv, a);
          var xTex, xVal;
          if (kk !== null) { xTex = 'x = ' + kk; xVal = kk; }
          else {
            xVal = logb(tv, a);
            xTex = 'x = \\log_{' + a + '} ' + num(tv, 4) + ' = \\dfrac{\\ln ' + num(tv, 4) + '}{\\ln ' + a + '} \\approx ' + num(xVal, 5);
          }
          solucion.push({ tex: kk !== null ? String(kk) : num(xVal, 5), val: xVal, exacta: kk !== null });
          filas.push({
            celdas: [K('t = ' + tt.tex()), K(num(tv, 4)), K(xTex),
              S.badge(kk !== null ? 'exact Solution' : 'approximate solution', 'si')],
            clase: 'ap-ok-row'
          });
        });
        h += '<h5>Undo the change: ' + K('a^{x} = t') + '</h5>';
        h += S.tabla(['Value of t', 'Approximation', 'Undo the change', 'Verdict'], filas);
        h += S.resultado(K(solucion.length
          ? '\\{' + solucion.map(function (s) { return s.tex; }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution Set');
        h += '<p class="ap-note">The condition ' + K('t > 0') +
          ' is not an ornament: it is the one that forces to discard the negative or null values of ' + K('t') +
          '. To forget it is to take for good a solution that does not exist.</p>';
        if (solucion.length) {
          h += rectaPuntos(solucion.map(function (s) {
            return { x: s.val, tex: num(s.val, 3), col: COL.verde };
          }), 'Solutions on the real line', 'Each green dot is a value of x that meets the equation.');
        }
        return h;
      }));
  };

  /* ==================================================================
     14 · Tema 3.8 · modelos exponenciales: despejar el tiempo
     ================================================================== */
  R.expoModelos = function (node) {
    S.shell(node, 'Compound Interest, Population and Disintegration',
      'Choose the model and the data; the applet poses the exponential equation and solves for time with logarithms. ' +
      'Decimals, comma or period: <code>3,5</code>. In the disintegration model, ' +
      'the half-life is the time it takes for the amount to be halved.',
      [
        { id: 'modelo', label: 'Model', type: 'select', value: 'interes',
          options: [
            { value: 'interes', label: 'compound interest' },
            { value: 'poblacion', label: 'continued growth' },
            { value: 'desint', label: 'radioactive decay' }
          ] },
        { id: 'c0', label: 'Initial amount', type: 'text', value: '1000', ancho: '9rem' },
        { id: 'obj', label: 'Final amount', type: 'text', value: '2000', ancho: '9rem' },
        { id: 'tasa', label: 'Annual rate in % (interest and population)', type: 'text', value: '3', ancho: '11rem' },
        { id: 'semi', label: 'Half-life T (disintegration)', type: 'text', value: '5730', ancho: '11rem' },
        { id: 'graf', label: 'View the model chart', type: 'check', value: true },
        chips([
          { txt: '1000 € to 3% until doubled', tip: 'compound interest', set: { modelo: 'interes', c0: '1000', obj: '2000', tasa: '3' } },
          { txt: '5000 € to 4.5% up to 7500 €', tip: 'compound interest', set: { modelo: 'interes', c0: '5000', obj: '7500', tasa: '4,5' } },
          { txt: '800 € to 1.2% up to 1000 €', tip: 'small rate, many years', set: { modelo: 'interes', c0: '800', obj: '1000', tasa: '1,2' } },
          { txt: '12000 € 6% up to 9000 €', tip: 'the final amount is less: time comes out negative', set: { modelo: 'interes', c0: '12000', obj: '9000', tasa: '6' } },
          { txt: 'Population 2500 → 10000 to 4 %', tip: 'continued growth', set: { modelo: 'poblacion', c0: '2500', obj: '10000', tasa: '4' } },
          { txt: 'Population 40000 → 55000 to 1.8%', tip: 'slow continuous growth', set: { modelo: 'poblacion', c0: '40000', obj: '55000', tasa: '1,8' } },
          { txt: 'Carbon 14: from 100% to 25%', tip: 'disintegration, two exact half-lives', set: { modelo: 'desint', c0: '100', obj: '25', semi: '5730' } },
          { txt: 'Carbon 14: from 100% to 31%', tip: 'date of a sample', set: { modelo: 'desint', c0: '100', obj: '31', semi: '5730' } },
          { txt: 'Iodine 131: 80 mg to 5 mg', tip: '8 day half-life', set: { modelo: 'desint', c0: '80', obj: '5', semi: '8' } }
        ])
      ],
      safe(function (v) {
        var c0 = S.real(v.c0, undefined, undefined, 'The initial amount');
        var cf = S.real(v.obj, undefined, undefined, 'The final amount');
        if (!(c0 > 0)) throw Error('The initial amount has to be positive: you cannot start from 0 or a negative amount.');
        if (!(cf > 0)) throw Error('The final quantity has to be positive: an exponential is never worth 0 or takes negative values.');
        var razon = cf / c0;
        var modelo = String(v.modelo || 'interes');
        var h = '';

        /* ---- datos comunes del modelo elegido ---- */
        var nombreT, unidad, ecTex, despTex, base, t, kTex, extra = '';
        if (modelo === 'interes') {
          var p = S.real(v.tasa, -99.999, 1000, 'The interest rate');
          if (Math.abs(p) < 1e-12) throw Error('At 0% interest the capital never changes: the equation has no solution unless you already start from the final amount.');
          var i = p / 100;
          base = 1 + i;
          nombreT = 'years'; unidad = 'years';
          h += S.expr('Compound interest model', 'C(t) = C_0\\,(1+i)^{t}', true);
          h += S.kvs([
            'initial capital ' + K('C_0 = ' + num(c0, 2)) + ' €',
            'final Capital ' + K('C = ' + num(cf, 2)) + ' €',
            'annual revenue ' + K('i = ' + num(p, 3) + '\\,\\% = ' + num(i, 5)),
            'capitalization factor ' + K('1+i = ' + num(base, 5))
          ]);
          ecTex = num(cf, 2) + ' = ' + num(c0, 2) + '\\cdot(' + num(base, 5) + ')^{t}';
          despTex = '(' + num(base, 5) + ')^{t} = \\dfrac{' + num(cf, 2) + '}{' + num(c0, 2) + '} = ' + num(razon, 6);
          t = Math.log(razon) / Math.log(base);
          kTex = 't = \\log_{' + num(base, 5) + '}\\left(' + num(razon, 6) + '\\right) = \\dfrac{\\ln ' + num(razon, 6) + '}{\\ln ' + num(base, 5) + '}';
          var tDob = Math.log(2) / Math.log(base);
          extra = 'With this return, capital takes ' + S.esc(ntxt(tDob, 2)) + ' years of doubling, ' +
            'in compound interest the doubling time does not depend on ' + K('C_0') + '.';
        } else if (modelo === 'poblacion') {
          var pp = S.real(v.tasa, -99.999, 1000, 'The rate of growth');
          if (Math.abs(pp) < 1e-12) throw Error('With a rate of 0% the population stays the same: there is no moment in which it reaches another amount.');
          var kk = pp / 100;
          base = Math.exp(kk);
          nombreT = 'years'; unidad = 'years';
          h += S.expr('Continuous growth model', 'P(t) = P_0\\,e^{k t}', true);
          h += S.kvs([
            'initial population ' + K('P_0 = ' + num(c0, 2)),
            'final Population ' + K('P = ' + num(cf, 2)),
            'continuous Rate ' + K('k = ' + num(pp, 3) + '\\,\\% = ' + num(kk, 5)),
            'equivalent annual factor ' + K('e^{k} = ' + num(base, 5))
          ]);
          ecTex = num(cf, 2) + ' = ' + num(c0, 2) + '\\cdot e^{' + num(kk, 5) + 't}';
          despTex = 'e^{' + num(kk, 5) + 't} = \\dfrac{' + num(cf, 2) + '}{' + num(c0, 2) + '} = ' + num(razon, 6);
          t = Math.log(razon) / kk;
          kTex = 't = \\dfrac{\\ln ' + num(razon, 6) + '}{' + num(kk, 5) + '}';
          extra = 'Here the natural logarithm is the obvious shortcut: as the basis of power is ' + K('e') +
            ', when taking the clean low exponent neperians and no base change is needed.';
        } else {
          var TT = S.real(v.semi, undefined, undefined, 'The Half-Life');
          if (!(TT > 0)) throw Error('The half-life has to be a positive time: it is what takes the sample to be reduced by half.');
          base = 0.5;
          nombreT = 'units of time'; unidad = 'units of time (same as half-life)';
          h += S.expr('Disintegration model', 'N(t) = N_0\\cdot\\left(\\dfrac{1}{2}\\right)^{t/T}', true);
          h += S.kvs([
            'initial Amount ' + K('N_0 = ' + num(c0, 3)),
            'final Quantity ' + K('N = ' + num(cf, 3)),
            'semivida ' + K('T = ' + num(TT, 3)),
            'fraction that remains ' + K('\\dfrac{N}{N_0} = ' + num(razon, 6))
          ]);
          ecTex = num(cf, 3) + ' = ' + num(c0, 3) + '\\cdot\\left(\\dfrac{1}{2}\\right)^{t/' + num(TT, 3) + '}';
          despTex = '\\left(\\dfrac{1}{2}\\right)^{t/' + num(TT, 3) + '} = ' + num(razon, 6);
          t = TT * Math.log(razon) / Math.log(0.5);
          kTex = '\\dfrac{t}{' + num(TT, 3) + '} = \\log_{1/2}\\left(' + num(razon, 6) + '\\right)' +
            ' = \\dfrac{\\ln ' + num(razon, 6) + '}{\\ln 0{,}5} \\quad\\Longrightarrow\\quad t = ' + num(TT, 3) + '\\cdot\\dfrac{\\ln ' + num(razon, 6) + '}{\\ln 0{,}5}';
          var nSemi = Math.log(razon) / Math.log(0.5);
          extra = 'The final amount is ' + K('' + num(razon, 6)) + ' the initial, that is, ' +
            S.esc(ntxt(nSemi, 3)) + ' half-lives. Note that this number does not depend on the units: only on the quotient ' + K('N/N_0') + '.';
        }

        /* ---- la cadena de transformaciones ---- */
        h += cadena([
          ['I put the equation with the data', ecTex],
          ['Isolate the power', despTex, 'eq-clave'],
          ['I take logarithms and solve for the exponent', kTex]
        ]);

        /* ---- resultado ---- */
        if (!Number.isFinite(t)) {
          h += '<p class="ap-warn">With this data the exponent cannot be cleared: check that the two quantities are positive and that the rate is not zero.</p>';
          return h;
        }
        h += S.resultado(K('t \\approx ' + num(t, 4)), 'time, in ' + unidad);
        if (t < 0) {
          h += '<p class="ap-warn">Time is negative. That is not a calculation error: it means that the final amount ' +
            'is prior to the initial within the model, i.e. that value was reached ' + S.esc(ntxt(-t, 3)) +
            ' units of time <em>before</em> of the moment you took as your origin. In a real problem there is ' +
            'interpret it or discard it, but the equation does not lie.</p>';
        }
        h += '<p class="ap-note">' + extra + '</p>';

        /* ---- comprobación numérica ---- */
        var recalculo;
        if (modelo === 'desint') {
          recalculo = c0 * Math.pow(0.5, t / S.real(v.semi, undefined, undefined, 'The Half-Life'));
        } else {
          recalculo = c0 * Math.pow(base, t);
        }
        h += S.tabla(['Check', 'Value'], [
          { celdas: [K('t'), K(num(t, 6))] },
          { celdas: ['How much the model predicts at that time', K(num(recalculo, 4))] },
          { celdas: ['The final amount you asked for', K(num(cf, 4))] },
          { celdas: ['Coincid?', Math.abs(recalculo - cf) < 1e-6 * Math.max(1, Math.abs(cf))
            ? S.badge('yes, the clearance is correct', 'si') : S.badge('there is rounding deviation', 'avi')] }
        ]);

        /* ---- gráfica ---- */
        if (v.graf) {
          var tmax = Math.max(1, Math.abs(t) * 1.6);
          var f;
          if (modelo === 'desint') {
            var Tg = S.real(v.semi, undefined, undefined, 'The Half-Life');
            f = function (x) { return c0 * Math.pow(0.5, x / Tg); };
          } else {
            f = function (x) { return c0 * Math.pow(base, x); };
          }
          var g = function () { return cf; };
          var ymin = 0, ymax = Math.max(f(0), f(tmax), cf) * 1.2;
          if (!Number.isFinite(ymax) || ymax <= 0) ymax = Math.max(1, cf * 2);
          h += S.ejes({
            xmin: Math.min(0, t * 1.3), xmax: tmax, ymin: ymin, ymax: ymax, W: 1000, H: 520,
            paso: Math.max(1, Math.round((tmax - Math.min(0, t * 1.3)) / 10)),
            pasoY: Math.max(1, Math.round(ymax / 8)),
            curvas: [
              { f: f, col: COL.azul, label: 'modelo', lx: 640, ly: 70 },
              { f: g, col: COL.naranja, label: 'final Quantity', lx: 640, ly: 120, dash: true }
            ],
            puntos: [{ x: t, y: cf, col: COL.verde, tex: 't = ' + num(t, 2) }],
            label: 'Graph of the exponential model and the quantity sought',
            cap: 'The blue curve is the quantity as a function of time; the orange line, the amount you want to reach. ' +
              'The green dot is the solution of the equation: the instant when both coincide.'
          });
        }

        h += '<div class="mx-info"><b>How the statement is translated.</b> In these cases, the question is almost always ' +
          'is in the exponent, so the script is always the same: I write the model, I substitute the data, ' +
          'i isolate the power by leaving it alone in a limb and only then take logarithms. ' +
          'Taking logarithms before isolating power is the most expensive error, because ' + K('\\log(a+b)') +
          ' it cannot be broken down.</div>';
        return h;
      }));
  };

  /* ==================================================================
     Registro terminado: aviso al núcleo de que el módulo B está listo
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
