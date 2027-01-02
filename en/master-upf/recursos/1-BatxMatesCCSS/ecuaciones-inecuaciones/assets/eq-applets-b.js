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
  if (!S) { console.error('[equations] eq-applets-b.js without core'); return; }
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
              if (sig && sig.className === 'mx-mono') sig.textContent = String(p.set[k]).replace('.', '.');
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
        var m = (e && e.message) ? e.message : 'I could not compute anything with these values.';
        return '<div class="mx-bad">' + S.esc(m) + '</div>';
      }
    };
  }

  /* Cadena de transformaciones equivalentes: filas [rótulo, tex, clase] */
  function cadena(filas) {
    var h = '<div class="eq-cadena">';
    filas.forEach(function (f) {
      if (!f) return;
      /* si el rótulo lleva una fórmula (empieza en la primera barra invertida), se compone con KaTeX */
      var m = String(f[0]).match(/^([^\\]*)(\\.*)$/);
      h += '<div class="eq-fila ' + (f[2] || '') + '">' +
        '<span class="eq-rot">' + (m ? S.esc(m[1]) + K(m[2]) : S.esc(f[0])) + '</span>' +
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
      titulo: titulo, cap: cap, label: titulo || 'Real line'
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
  function fracTex(n, d) {                       /* con denominador 1 basta el numerador */
    if (S.pGrado(d) <= 0 && d[0] && d[0].n === 1n && d[0].d === 1n) return T(n);
    return '\\dfrac{' + T(n) + '}{' + T(d) + '}';
  }
  /* factor de un producto: entre paréntesis si tiene varios términos o es negativo */
  function par(p) {
    var t = T(p), varios = p.filter(function (c) { return c.n !== 0n; }).length > 1;
    return varios || t.charAt(0) === '-' ? '\\left(' + t + '\\right)' : t;
  }

  /* mcmPol multiplica factores mónicos; con denominadores como 2 o 2x−1 falta el
     coeficiente numérico del m.c.m. que se usa en clase */
  function conCoeficientes(M, dens) {
    var C = 1n, primos = {};
    function mcmB(a, b) {
      a = a < 0n ? -a : a; b = b < 0n ? -b : b;
      var x = a, y = b; while (y) { var t = x % y; x = y; y = t; }
      return a / x * b;
    }
    dens.forEach(function (d) {
      var L = S.factoresLista(d), c = L.k;
      L.factores.forEach(function (f) {
        var s = f.poly.reduce(function (a, q) { return mcmB(a, q.d); }, 1n);
        for (var i = 0; i < f.mult; i++) c = c.entre(new S.Frac(s, 1n));
        var p = primos[f.clave] || (primos[f.clave] = { s: s, m: 0 });
        p.m = Math.max(p.m, f.mult);
      });
      C = mcmB(C, c.n);
    });
    Object.keys(primos).forEach(function (k) { for (var i = 0; i < primos[k].m; i++) C *= primos[k].s; });
    return S.pEscala(M, new S.Frac(C, 1n));
  }

  /* ==================================================================
     1 · Tema 3.4 · laboratorio de ecuación racional
     ================================================================== */
  R.racionalLab = function (node) {
    S.shell(node, 'Rational equation: domain and extraneous solutions',
      'Write the four polynomials of the equation ' +
      '<code>N₁/D₁ = N₂/D₂</code> with <code>^</code> for exponents and without spaces: ' +
      '<code>x^2</code>, <code>x-3</code>, <code>2x+1</code>, <code>x^2-4</code>. ' +
      'Products such as <code>3x(x-1)</code> and fractional coefficients such as <code>x/2+1</code> are accepted. ' +
      'If a side is not a fraction, write <code>1</code> as its denominator.',
      [
        { id: 'n1', label: 'Left numerator N₁', type: 'text', value: 'x^2', ancho: '12rem' },
        { id: 'd1', label: 'Left denominator D₁', type: 'text', value: 'x-3', ancho: '12rem' },
        { id: 'n2', label: 'Right numerator N₂', type: 'text', value: '9', ancho: '12rem' },
        { id: 'd2', label: 'Right denominator D₂', type: 'text', value: 'x-3', ancho: '12rem' },
        chips([
          { txt: 'x²/(x−3) = 9/(x−3)', tip: 'an extraneous solution appears', set: { n1: 'x^2', d1: 'x-3', n2: '9', d2: 'x-3' } },
          { txt: 'x/(x−1) = 2/(x+1)', tip: 'no real solution', set: { n1: 'x', d1: 'x-1', n2: '2', d2: 'x+1' } },
          { txt: '1/(x−2) = 1/(x²−4)', tip: 'two excluded values', set: { n1: '1', d1: 'x-2', n2: '1', d2: 'x^2-4' } },
          { txt: '(x+1)/(x−1) = 2', tip: 'a side without a denominator', set: { n1: 'x+1', d1: 'x-1', n2: '2', d2: '1' } },
          { txt: '6/x = x−1', tip: 'leads to a quadratic', set: { n1: '6', d1: 'x', n2: 'x-1', d2: '1' } },
          { txt: '(x²−1)/(x−1) = 2', tip: 'the numerator is factored', set: { n1: 'x^2-1', d1: 'x-1', n2: '2', d2: '1' } },
          { txt: '1/(x−2) = 1/(x−2)', tip: 'identity on the whole domain', set: { n1: '1', d1: 'x-2', n2: '1', d2: 'x-2' } }
        ])
      ],
      safe(function (v) {
        var n1 = S.parsePol(v.n1, 'x', 'the left numerator');
        var d1 = S.parsePol(v.d1, 'x', 'the left denominator');
        var n2 = S.parsePol(v.n2, 'x', 'the right numerator');
        var d2 = S.parsePol(v.d2, 'x', 'the right denominator');
        if (S.pEsCero(d1) || S.pEsCero(d2)) throw Error('No denominator can be 0. If a side is not a fraction, write 1 as its denominator.');

        var Rr = S.solRacional(n1, d1, n2, d2);
        var h = S.expr('Starting equation', fracTex(n1, d1) + ' = ' + fracTex(n2, d2));

        /* dominio */
        var prohib = Rr.prohibidos.slice().sort(function (a, b) { return a.val() - b.val(); });
        var domTex = prohib.length
          ? '\\mathbb{R} \\setminus \\{' + prohib.map(function (p) { return p.tex(true); }).join(',\\; ') + '\\}'
          : '\\mathbb{R}';
        h += S.expr('Domain of the equation', 'D = ' + domTex);
        if (prohib.length) {
          h += '<p class="ap-note">The values ' +
            prohib.map(function (p) { return K(p.tex(true)); }).join(', ') +
            ' make some denominator zero: they are excluded before we start calculating.</p>';
        } else {
          h += '<p class="ap-note">No real number makes the denominators zero: there can be no extraneous solutions here.</p>';
        }

        /* transformación */
        var filas = [
          ['Starting equation', par(n1) + ' \\cdot ' + par(d2) + ' = ' + par(n2) + ' \\cdot ' + par(d1), 'eq-clave'],
          ['Cross-multiplying, now without fractions', T(S.pMult(n1, d2)) + ' = ' + T(S.pMult(n2, d1))],
          ['Everything to the left-hand side', T(Rr.cruzada) + ' = 0']
        ];
        h += cadena(filas);

        if (S.pEsCero(Rr.cruzada)) {
          h += '<p class="ap-ok">The remaining polynomial equation is ' + K('0 = 0') +
            ': it holds for every number. The equation is an <b>identity</b> and its solution is the whole domain ' +
            K('D = ' + domTex) + '. The excluded values are still left out.</p>';
          h += rectaPuntos(prohib.map(function (p) {
            return { x: p.val(), tex: p.tex(true), col: COL.rojo, hueco: true };
          }), 'Domain: the hollow points are excluded',
            'Every point on the line except the holes is a solution.');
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
              K('x = ' + tr(r)) + (r.mult > 1 ? ' ' + S.badge('multiplicity ' + r.mult, 'info') : ''),
              K('D_1 = ' + num(e1, 3)),
              K('D_2 = ' + num(e2, 3)),
              mal ? S.badge('extraneous solution: outside the domain', 'no')
                : S.badge('valid: it is in the domain', 'si')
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
          Rr.validas.length === 1 ? 'solution set (one solution)'
            : (Rr.validas.length ? 'solution set (' + Rr.validas.length + ' solutions)' : 'empty solution set'));
        if (Rr.descartadas.length) {
          h += '<p class="ap-warn">We have discarded ' +
            Rr.descartadas.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
            ': it appeared as a root of the polynomial when cross-multiplying, but it makes a denominator of the original equation zero. ' +
            'It is an <b>extraneous solution</b>, not a solution.</p>';
        }

        var pts = [];
        prohib.forEach(function (p) { pts.push({ x: p.val(), tex: p.tex(true), col: COL.rojo, hueco: true, arriba: false }); });
        Rr.validas.forEach(function (r) { pts.push({ x: vr(r), tex: tr(r), col: COL.verde }); });
        Rr.descartadas.forEach(function (r) { pts.push({ x: vr(r), tex: tr(r), col: COL.rojo }); });
        h += rectaPuntos(pts, 'Domain, solutions and extraneous solutions',
          'In green, the valid solutions. In red, the excluded values (holes, below the axis) and the extraneous solutions.');
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 3.4 · resolución por m.c.m. de los denominadores
     ================================================================== */
  R.racionalMcm = function (node) {
    S.shell(node, 'Rational equation using the LCM of the denominators',
      'The equation has the form <code>N₁/D₁ + N₂/D₂ = N₃/D₃</code>. Write the six polynomials without spaces: ' +
      '<code>6</code>, <code>x</code>, <code>x+1</code>, <code>x-2</code>. ' +
      'If a term is not a fraction, use <code>1</code> as its denominator; if there is a term you do not need, write <code>0</code> in its numerator.',
      [
        { id: 'n1', label: 'N₁', type: 'text', value: '6', ancho: '8rem' },
        { id: 'd1', label: 'D₁', type: 'text', value: 'x', ancho: '8rem' },
        { id: 'n2', label: 'N₂', type: 'text', value: 'x+1', ancho: '8rem' },
        { id: 'd2', label: 'D₂', type: 'text', value: 'x-2', ancho: '8rem' },
        { id: 'n3', label: 'N₃', type: 'text', value: '6', ancho: '8rem' },
        { id: 'd3', label: 'D₃', type: 'text', value: '1', ancho: '8rem' },
        chips([
          { txt: '6/x + (x+1)/(x−2) = 6', tip: 'the LCM is the product', set: { n1: '6', d1: 'x', n2: 'x+1', d2: 'x-2', n3: '6', d3: '1' } },
          { txt: '1/x + 1/(x+1) = 1/2', tip: 'joint work', set: { n1: '1', d1: 'x', n2: '1', d2: 'x+1', n3: '1', d3: '2' } },
          { txt: '1/(x−1) + 1/(x+1) = 2/(x²−1)', tip: 'LCM with repeated factors', set: { n1: '1', d1: 'x-1', n2: '1', d2: 'x+1', n3: '2', d3: 'x^2-1' } },
          { txt: 'x/(x−2) + 1/(x+2) = 8/(x²−4)', tip: 'an extraneous solution appears', set: { n1: 'x', d1: 'x-2', n2: '1', d2: 'x+2', n3: '8', d3: 'x^2-4' } },
          { txt: '3/(x+2) = 1/(x−1)', tip: 'two simple fractions', set: { n1: '3', d1: 'x+2', n2: '0', d2: '1', n3: '1', d3: 'x-1' } },
          { txt: '1/x + 1/(x−3) = 0', tip: 'zero right-hand side', set: { n1: '1', d1: 'x', n2: '1', d2: 'x-3', n3: '0', d3: '1' } }
        ])
      ],
      safe(function (v) {
        var n1 = S.parsePol(v.n1, 'x', 'N₁'), d1 = S.parsePol(v.d1, 'x', 'D₁');
        var n2 = S.parsePol(v.n2, 'x', 'N₂'), d2 = S.parsePol(v.d2, 'x', 'D₂');
        var n3 = S.parsePol(v.n3, 'x', 'N₃'), d3 = S.parsePol(v.d3, 'x', 'D₃');
        [d1, d2, d3].forEach(function (d) {
          if (S.pEsCero(d)) throw Error('No denominator can be 0. Write 1 if that term is not a fraction.');
        });

        /* un término 0/1 sobra: no se escribe ni en el enunciado ni en los pasos */
        var nulo = [[n1, d1], [n2, d2], [n3, d3]].map(function (t) { return S.pEsCero(t[0]) && S.pGrado(t[1]) <= 0; });
        var M = conCoeficientes(S.mcmPol(S.mcmPol(d1, d2), d3), [d1, d2, d3].filter(function (d, i) { return !nulo[i]; }));
        var f1 = S.pDiv(M, d1).q, f2 = S.pDiv(M, d2).q, f3 = S.pDiv(M, d3).q;
        var izq = S.pSuma(S.pMult(n1, f1), S.pMult(n2, f2));
        var der = S.pMult(n3, f3);
        var P = S.pResta(izq, der);

        var suma = function (a, b) {
          return [a, b].filter(function (t, i) { return !nulo[i]; })
            .reduce(function (s, t) { return s ? s + (t.charAt(0) === '-' ? ' ' : ' + ') + t : t; }, '') || '0';
        };

        var h = S.expr('Starting equation',
          suma(fracTex(n1, d1), fracTex(n2, d2)) + ' = ' + (nulo[2] ? '0' : fracTex(n3, d3)));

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
            [d1, d2, d3].filter(function (d, i) { return !nulo[i]; }).map(function (d) { return S.factorizaTexPol(S.factorizaPol(d), 'x', 'entera'); }).join(', \\quad ')],
          ['LCM of the denominators', 'm = ' + T(M) + ' = ' + S.factorizaTexPol(S.factorizaPol(M), 'x', 'entera'), 'eq-clave'],
          ['Domain', 'D = ' + domTex],
          ['I multiply both sides by the LCM',
            suma(par(n1) + ' \\cdot ' + par(f1), par(n2) + ' \\cdot ' + par(f2)) + ' = ' + (nulo[2] ? '0' : par(n3) + ' \\cdot ' + par(f3))],
          ['Expansion', T(izq) + ' = ' + T(der)],
          ['Equivalent polynomial equation', T(P) + ' = 0', 'eq-clave']
        ]);

        if (S.pEsCero(P)) {
          h += '<p class="ap-ok">We get ' + K('0 = 0') + ': the equality holds on the whole domain ' +
            K(domTex) + '. It is an identity.</p>';
          return h;
        }
        if (S.pGrado(P) === 0) {
          h += '<p class="ap-warn">We get ' + K(T(P) + ' = 0') +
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
              K(mal ? '\\text{makes a denominator zero}' : num(lhs, 4)),
              K(mal ? '\\text{—}' : num(rhs, 4)),
              mal ? S.badge('discarded: not in the domain', 'no') : S.badge('valid solution', 'si')
            ],
            clase: mal ? '' : 'ap-ok-row'
          });
        });

        h += '<h5>Check in the original equation</h5>';
        h += filas.length
          ? S.tabla(['Candidate', 'Left-hand side', 'Right-hand side', 'Verdict'], filas)
          : '<p class="ap-warn">The polynomial equation has no real roots: the rational equation has no solution.</p>';

        h += S.resultado(K(validas.length
          ? '\\{' + validas.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution set');
        if (descart.length) {
          h += '<p class="ap-warn">Multiplying by the LCM has let in ' +
            descart.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
            '. Multiplying by an expression that can be zero is not an equivalent transformation: ' +
            'that is why you must always check in the original equation.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 3.5 · por qué elevar al cuadrado inventa soluciones
     ================================================================== */
  R.elevarCuadrado = function (node) {
    S.shell(node, 'Squaring is not an equivalent transformation',
      'Write the radicand <code>A(x)</code> and the other side <code>B(x)</code> of the equation ' +
      K('\\sqrt{A(x)} = B(x)') + '. No spaces, and with <code>^</code> for exponents: ' +
      '<code>x+7</code>, <code>2x+3</code>, <code>x^2-1</code>. ' +
      'The first graph compares ' + K('\\sqrt{A}') + ' with ' + K('B') +
      '; the second compares ' + K('A') + ' with ' + K('B^2') + '.',
      [
        { id: 'a', label: 'Radicand A(x)', type: 'text', value: 'x+7', ancho: '12rem' },
        { id: 'b', label: 'Other side B(x)', type: 'text', value: 'x+1', ancho: '12rem' },
        { id: 'ver', label: 'Show both graphs', type: 'check', value: true },
        chips([
          { txt: '√(x+7) = x+1', tip: 'one valid and one false', set: { a: 'x+7', b: 'x+1' } },
          { txt: '√(2x+3) = x', tip: 'one valid and one false', set: { a: '2x+3', b: 'x' } },
          { txt: '√(x−1) = −2', tip: 'none: the other side is negative', set: { a: 'x-1', b: '-2' } },
          { txt: '√(2x−3) = x−1', tip: 'double solution', set: { a: '2x-3', b: 'x-1' } },
          { txt: '√(x+5) = x−1', tip: 'one of the two roots is false', set: { a: 'x+5', b: 'x-1' } },
          { txt: '√(4−x) = x−4', tip: 'boundary case', set: { a: '4-x', b: 'x-4' } },
          { txt: '√(x²+3) = x+1', tip: 'radicand always positive', set: { a: 'x^2+3', b: 'x+1' } }
        ])
      ],
      safe(function (v) {
        var A = S.parsePol(v.a, 'x', 'the radicand'), B = S.parsePol(v.b, 'x', 'the right-hand side');
        var Rd = S.solRadical(A, B);
        var h = S.expr('Radical equation', '\\sqrt{' + T(A) + '} = ' + T(B));
        h += cadena([
          ['I square both sides', T(A) + ' = ' + S.pTexPar(B) + '^{2}'],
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
              c.ok ? S.badge('a genuine solution', 'si') : S.badge('false solution', 'no')
            ],
            clase: c.ok ? 'ap-ok-row' : ''
          };
        });
        if (filas.length) {
          h += '<h5>The roots of the squared equation, one by one</h5>';
          h += S.tabla(['Candidate', 'A(x)', '√A(x)', 'B(x)', 'Does it satisfy the original equation?'], filas);
        } else {
          h += '<p class="ap-warn">The squared equation has no real roots, so neither does the radical one.</p>';
        }

        h += '<div class="eq-check">' +
          '<div class="eq-check-caja eq-ok"><b>True solutions</b><br>' +
          (Rd.validas.length ? Rd.validas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') : 'none') +
          '</div>' +
          '<div class="eq-check-caja eq-ko"><b>False solutions created by squaring</b><br>' +
          (Rd.falsas.length ? Rd.falsas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') : 'none') +
          '</div></div>';
        h += '<p class="ap-note">Squaring turns ' + K('\\sqrt{A} = B') + ' into ' + K('A = B^2') +
          ', but ' + K('A = B^2') + ' it also includes the case ' + K('\\sqrt{A} = -B') +
          ': that is why solutions that are not valid may appear. The square root only returns non-negative values, ' +
          'so in addition to ' + K('A \\geq 0') + ' we need ' + K('B \\geq 0') + '.</p>';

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
            label: 'Graph of the root and the right-hand side',
            cap: 'Original equation: the solutions are the points where the blue curve ' + K('\\sqrt{A(x)}') +
              ' crosses the green one ' + K('B(x)') + '. Where ' + K('A(x) < 0') + ' the blue curve does not exist.'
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
            label: 'Graph of the radicand and of the square of the right-hand side',
            cap: 'Squared equation: the intersections of ' + K('A(x)') + ' with ' + K('B(x)^2') +
              ' may be more numerous. The red points, if there are any, are intersections of this second graph that are not intersections of the first one: false solutions.'
          });
        }
        return h;
      }));
  };

  /* ==================================================================
     4 · Tema 3.5 · resolutor de √A = B con comprobación
     ================================================================== */
  R.radicalCheck = function (node) {
    S.shell(node, 'Radical equation solver with a check',
      'Write the radicand and the other side of ' + K('\\sqrt{A(x)} = B(x)') +
      ' without spaces: <code>x^2-x+1</code>, <code>2x+1</code>, <code>-2</code>. ' +
      'The applet isolates the root, squares, solves the polynomial equation and checks all the candidates one by one.',
      [
        { id: 'a', label: 'Radicand A(x)', type: 'text', value: 'x^2-x+1', ancho: '13rem' },
        { id: 'b', label: 'Other side B(x)', type: 'text', value: '2x+1', ancho: '13rem' },
        chips([
          { txt: '√(x²−x+1) = 2x+1', tip: 'one valid, one false', set: { a: 'x^2-x+1', b: '2x+1' } },
          { txt: '√(2x−3) = x−1', tip: 'double solution', set: { a: '2x-3', b: 'x-1' } },
          { txt: '√(x+7) = x+1', tip: 'the classic one with a false solution', set: { a: 'x+7', b: 'x+1' } },
          { txt: '√(3x−2) = x', tip: 'both roots are valid', set: { a: '3x-2', b: 'x' } },
          { txt: '√(2x+3) = x', tip: 'x = 3', set: { a: '2x+3', b: 'x' } },
          { txt: '√(x−1) = −2', tip: 'impossible: a root is never negative', set: { a: 'x-1', b: '-2' } },
          { txt: '√(3x+1) = 4', tip: 'immediate', set: { a: '3x+1', b: '4' } },
          { txt: '√(x²+9) = x+1', tip: 'degree 2 that cancels out', set: { a: 'x^2+9', b: 'x+1' } }
        ])
      ],
      safe(function (v) {
        var A = S.parsePol(v.a, 'x', 'the radicand'), B = S.parsePol(v.b, 'x', 'the right-hand side');
        var Rd = S.solRadical(A, B);
        var h = S.expr('Equation', '\\sqrt{' + T(A) + '} = ' + T(B));

        h += S.paso(1, 'The square root is already isolated on the left-hand side. ' +
          'Existence conditions: the radicand cannot be negative and, since a square root is never negative, ' +
          'neither can the right-hand side: ' + K(T(A) + ' \\geq 0') + ' and ' + K(T(B) + ' \\geq 0') + '.', 'ap-paso-clave');
        h += S.paso(2, 'I square both sides: ' +
          K(T(A) + ' = ' + S.pTexPar(B) + '^{2}') + ', that is, ' + K(T(Rd.elevada) + ' = 0') + '.');
        var g = S.pGrado(Rd.elevada);
        h += S.paso(3, 'I solve that polynomial equation of degree ' +
          (g === -Infinity ? '0 (is an identity)' : g) + '.');

        if (S.pEsCero(Rd.elevada)) {
          h += '<p class="ap-note">Squaring gives ' + K('0 = 0') +
            ': the equality holds whenever both expressions exist. ' +
            'The solution is the set of ' + K('x') + ' with ' + K(T(A) + ' \\geq 0') + ' and ' + K(T(B) + ' \\geq 0') + '.</p>';
          return h;
        }

        var filas = Rd.comprob.map(function (c) {
          var razon = c.radicando < -1e-9 ? 'the radicand is negative'
            : (c.miembro < -1e-9 ? 'the right-hand side is negative' : 'the two sides match');
          return {
            celdas: [
              K('x = ' + tr(c.r)),
              K(num(c.radicando, 3)),
              K(c.radicando >= 0 ? num(Math.sqrt(Math.max(c.radicando, 0)), 3) : '\\text{does not exist}'),
              K(num(c.miembro, 3)),
              (c.ok ? S.badge('valid', 'si') : S.badge('false', 'no')) + ' <span class="ap-key">' + S.esc(razon) + '</span>'
            ],
            clase: c.ok ? 'ap-ok-row' : ''
          };
        });
        if (filas.length) {
          h += '<h5>Step 4: check each candidate in the original equation</h5>';
          h += S.tabla(['Candidate', 'A(x)', '√A(x)', 'B(x)', 'Verdict'], filas);
        }

        h += S.resultado(K(Rd.validas.length
          ? '\\{' + Rd.validas.map(function (c) { return tr(c.r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution set');
        if (Rd.falsas.length) {
          h += '<p class="ap-warn">' + (Rd.falsas.length === 1 ? 'There is a false solution: ' : 'There are false solutions: ') +
            Rd.falsas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') +
            '. It is not a miscalculation: it comes from squaring, which does not preserve equivalence.</p>';
        }
        h += rectaPuntos(
          Rd.validas.map(function (c) { return { x: c.v, tex: tr(c.r), col: COL.verde }; })
            .concat(Rd.falsas.map(function (c) { return { x: c.v, tex: tr(c.r), col: COL.rojo, arriba: false }; })),
          'Candidates on the real line',
          'In green, the valid solutions; in red, below the axis, the false ones.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Tema 3.5 · dos radicales: hay que elevar dos veces
     ================================================================== */
  R.radicalDoble = function (node) {
    S.shell(node, 'Equation with two radicals',
      'Solve ' + K('\\sqrt{ax+b} + \\sqrt{cx+d} = k') +
      ' with integer coefficients. Write each number in its box, with its sign if negative: ' +
      '<code>2</code>, <code>-3</code>, <code>1</code>, <code>7</code>, <code>4</code>. ' +
      'The applet isolates one radical, squares, isolates the remaining radical, squares once more and checks.',
      [
        { id: 'a', label: 'a', type: 'number', value: 2, step: 1, ancho: '7rem' },
        { id: 'b', label: 'b', type: 'number', value: -3, step: 1, ancho: '7rem' },
        { id: 'c', label: 'c', type: 'number', value: 1, step: 1, ancho: '7rem' },
        { id: 'd', label: 'd', type: 'number', value: 7, step: 1, ancho: '7rem' },
        { id: 'k', label: 'k (right-hand side)', type: 'number', value: 4, step: 1, ancho: '9rem' },
        chips([
          { txt: '√(2x−3)+√(x+7) = 4', tip: 'x = 2 valid, x = 114 false', set: { a: 2, b: -3, c: 1, d: 7, k: 4 } },
          { txt: '√(x+4)+√(x−1) = 5', tip: 'one solution', set: { a: 1, b: 4, c: 1, d: -1, k: 5 } },
          { txt: '√(x)+√(x+9) = 9', tip: 'simple roots', set: { a: 1, b: 0, c: 1, d: 9, k: 9 } },
          { txt: '√(x−1)+√(x+4) = 1', tip: 'no solution: k is too small', set: { a: 1, b: -1, c: 1, d: 4, k: 1 } },
          { txt: '√(2x+1)+√(x) = 0', tip: 'k = 0: both radicands must be zero', set: { a: 2, b: 1, c: 1, d: 0, k: 0 } },
          { txt: '√(3x+1)+√(x+1) = −2', tip: 'impossible: a sum of two roots is never negative', set: { a: 3, b: 1, c: 1, d: 1, k: -2 } }
        ])
      ],
      safe(function (v) {
        var a = S.entero(v.a, -50, 50, 'The coefficient a');
        var b = S.entero(v.b, -200, 200, 'The coefficient b');
        var c = S.entero(v.c, -50, 50, 'The coefficient c');
        var d = S.entero(v.d, -200, 200, 'The coefficient d');
        var k = S.entero(v.k, -100, 100, 'The number k');
        if (a === 0 && c === 0) throw Error('With a = 0 and c = 0 there is no unknown left under the roots. Change a or c.');

        var P = S.pDe([b, a]), Q = S.pDe([d, c]);
        var eqTex = '\\sqrt{' + T(P) + '} + \\sqrt{' + T(Q) + '} = ' + k;
        var h = S.expr('Starting equation', eqTex);

        function comprobar(x) {
          var p = S.pEvalNum(P, x), q = S.pEvalNum(Q, x);
          var ok = p >= -1e-9 && q >= -1e-9 &&
            Math.abs(Math.sqrt(Math.max(p, 0)) + Math.sqrt(Math.max(q, 0)) - k) < 1e-6;
          return { x: x, p: p, q: q, ok: ok };
        }
        function tablaComp(lista) {
          return S.tabla(['Candidate', T(P), T(Q), 'Sum of the roots', 'Verdict'],
            lista.map(function (t) {
              var suma = (t.p >= 0 && t.q >= 0) ? Math.sqrt(t.p) + Math.sqrt(t.q) : NaN;
              return {
                celdas: [
                  K('x = ' + num(t.x, 4)),
                  K(num(t.p, 3)),
                  K(num(t.q, 3)),
                  K(Number.isFinite(suma) ? num(suma, 3) : '\\text{some radicand is negative}'),
                  t.ok ? S.badge('valid', 'si') : S.badge('false', 'no')
                ],
                clase: t.ok ? 'ap-ok-row' : ''
              };
            }));
        }

        if (k < 0) {
          h += '<p class="ap-warn">A square root is never negative, so the sum of two roots cannot equal ' +
            K(String(k)) + '. The equation has no solution and no calculation is needed.</p>';
          return h;
        }
        if (k === 0) {
          h += S.paso(1, 'With ' + K('k = 0') + ' the sum of two non-negative quantities is zero only if both are zero. ' +
            'We have to solve simultaneously ' + K(T(P) + ' = 0') + ' and ' + K(T(Q) + ' = 0') + '.', 'ap-paso-clave');
          var s1 = a !== 0 ? -b / a : null, s2 = c !== 0 ? -d / c : null;
          var cand = [];
          if (s1 !== null) cand.push(s1);
          if (s2 !== null) cand.push(s2);
          var buenos = cand.map(comprobar).filter(function (t) { return t.ok; });
          h += tablaComp(cand.map(comprobar));
          h += S.resultado(K(buenos.length
            ? '\\{' + buenos.map(function (t) { return num(t.x, 4); }).join(',\\; ') + '\\}'
            : '\\varnothing'), 'solution set');
          return h;
        }

        /* k > 0: aislar, elevar, aislar, elevar */
        var Rp = S.pSuma(S.pDe([k * k]), S.pResta(Q, P));   /* k² + Q − P */
        var Rmed = S.pEscala(Rp, new F(1, 2 * k));          /* (k² + Q − P) / (2k) */
        h += cadena([
          ['I isolate one radical', '\\sqrt{' + T(P) + '} = ' + k + ' - \\sqrt{' + T(Q) + '}'],
          ['I square both sides',
            T(P) + ' = ' + (k * k) + ' - 2\\cdot' + k + '\\sqrt{' + T(Q) + '} + ' + S.pTexPar(Q)],
          ['I isolate the remaining radical',
            (2 * k) + '\\sqrt{' + T(Q) + '} = ' + T(Rp), 'eq-clave'],
          ['I divide by ' + (2 * k), '\\sqrt{' + T(Q) + '} = ' + T(Rmed)]
        ]);

        var Rd = S.solRadical(Q, Rmed);
        h += cadena([
          ['I square for the second time', T(Q) + ' = ' + S.pTexPar(Rmed) + '^{2}'],
          ['Final polynomial equation', T(Rd.elevada) + ' = 0', 'eq-clave']
        ]);

        var candidatos = Rd.todas.map(function (r) { return vr(r); });
        if (!candidatos.length) {
          h += '<p class="ap-warn">The final polynomial equation has no real roots, so the equation with two radicals has no solution.</p>';
          return h;
        }
        var comp = candidatos.map(comprobar);
        h += '<h5>Check in the original equation (essential: we have squared twice)</h5>';
        h += tablaComp(comp);
        var val = comp.filter(function (t) { return t.ok; });
        h += S.resultado(K(val.length
          ? '\\{' + val.map(function (t) { return num(t.x, 4); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution set');
        if (comp.length > val.length) {
          h += '<p class="ap-warn">Each squaring can add false solutions, and here we have squared twice: ' +
            'nothing guarantees that the roots of the final polynomial satisfy the original equation.</p>';
        }
        h += rectaPuntos(comp.map(function (t) {
          return { x: t.x, tex: num(t.x, 3), col: t.ok ? COL.verde : COL.rojo, arriba: t.ok };
        }), 'Candidates and verdict', 'In green, the valid solutions; in red, the false ones.');
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 3.6 · principio del producto nulo
     ================================================================== */
  R.productoNulo = function (node) {
    S.shell(node, 'Zero-product property, factor by factor',
      'Write a polynomial equation, factored or not; the applet breaks it into factors and ' +
      'solves each one separately. No spaces, with <code>^</code> for exponents: ' +
      '<code>x(x-2)(2x+3)</code>, <code>x^3-4x^2+5x-2</code>, <code>(x-1)^2(x^2+1)</code>. ' +
      'With the slider you choose which factor you want to see in full detail.',
      [
        { id: 'p', label: 'Left-hand side P(x) (the equation is P(x) = 0)', type: 'text', value: 'x(x-2)(2x+3)', ancho: '20rem' },
        { id: 'k', label: 'Factor you want to open', type: 'range', min: 1, max: 6, step: 1, value: 1 },
        chips([
          { txt: 'x(x−2)(2x+3) = 0', tip: 'three linear factors', set: { p: 'x(x-2)(2x+3)', k: 1 } },
          { txt: '(x−1)²(x+3) = 0', tip: 'double Root', set: { p: '(x-1)^2(x+3)', k: 1 } },
          { txt: 'x³−4x²+5x−2 = 0', tip: 'factor first', set: { p: 'x^3-4x^2+5x-2', k: 1 } },
          { txt: '(x²+1)(x−2) = 0', tip: 'a factor with no real roots', set: { p: '(x^2+1)(x-2)', k: 1 } },
          { txt: '3x³−12x = 0', tip: 'common factor and difference of squares', set: { p: '3x^3-12x', k: 1 } },
          { txt: 'x⁴−5x²+4 = 0', tip: 'four linear factors', set: { p: 'x^4-5x^2+4', k: 1 } },
          { txt: 'x²−3 = 0', tip: 'irrational factors', set: { p: 'x^2-3', k: 1 } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the left-hand side');
        if (S.pEsCero(p)) throw Error('The left-hand side is the zero polynomial: the equation 0 = 0 is always true.');
        if (S.pGrado(p) === 0) throw Error('The left-hand side is a nonzero constant: the equation has no solution.');
        var kSel = Math.max(1, Math.round(S.real(v.k, 1, 12, 'The factor number')));

        var Fz = S.factorizaPol(p);
        var h = S.expr('Equation', T(p) + ' = 0');
        h += S.expr('Factored left-hand side', S.factorizaTexPol(Fz, 'x') + ' = 0');

        /* lista de factores con su resolución */
        var fac = [];
        if (Fz.xk) {
          fac.push({
            tex: Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}',
            eq: (Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}') + ' = 0',
            sol: ['x = 0'], nota: Fz.xk > 1 ? 'root of multiplicity ' + Fz.xk : 'one root',
            grado: Fz.xk
          });
        }
        Fz.lineales.forEach(function (L) {
          var t = S.factorLinTex(L.raiz, 'x');
          fac.push({
            tex: L.mult === 1 ? t : t + '^{' + L.mult + '}',
            eq: t + ' = 0',
            sol: ['x = ' + L.raiz.tex(true)],
            nota: L.mult === 1 ? 'one root' : 'root of multiplicity ' + L.mult,
            grado: L.mult
          });
        });
        Fz.cuads.forEach(function (C) {
          var t = '\\left(' + T(C.poly) + '\\right)';
          var info = { tex: C.mult === 1 ? t : t + '^{' + C.mult + '}', eq: T(C.poly) + ' = 0', grado: S.pGrado(C.poly) * C.mult };
          if (S.pGrado(C.poly) === 2) {
            var Q = S.solCuadratica(C.poly[2], C.poly[1], C.poly[0]);
            if (Q.tipo === 'none') {
              info.sol = [];
              info.nota = 'discriminant ' + S.nc(Q.disc, 0) + ' < 0: no real number makes this factor zero';
            } else {
              info.sol = Q.raices.map(function (r) { return 'x = ' + r.tex(); });
              info.nota = Q.tipo === 'doble' ? 'a double root' : 'two roots (discriminant ' + S.nc(Q.disc, 0) + ')';
            }
          } else {
            info.sol = S.raicesDe(C.poly).map(function (r) { return 'x = ' + r.tex(true); });
            info.nota = 'factor of degree ' + S.pGrado(C.poly) + ' with no rational roots';
          }
          fac.push(info);
        });

        h += '<div class="ap-grid3">';
        fac.forEach(function (f, i) {
          var abierto = (i + 1) === kSel;
          h += '<div class="ap-card' + (abierto ? ' ap-card-ok' : '') + '">' +
            '<div class="ap-card-tit">Factor ' + (i + 1) + (abierto ? ' · open' : '') + '</div>' +
            KD(f.tex) +
            '<p>' + K(f.eq) + '</p>' +
            '<p>' + (f.sol.length ? f.sol.map(function (s) { return K(s); }).join(' , ') : '<i>no real root</i>') + '</p>' +
            '<p class="ap-key">' + S.esc(f.nota) + '</p></div>';
        });
        h += '</div>';

        if (kSel > fac.length) {
          h += '<p class="ap-note">This polynomial has only ' + fac.length +
            (fac.length === 1 ? ' factor' : ' factors') + ': move the slider down to open one that exists.</p>';
        } else {
          var f = fac[kSel - 1];
          h += cadena([
            ['Zero product', 'A \\cdot B = 0 \\iff A = 0 \\;\\text{ or }\\; B = 0', 'eq-clave'],
            ['I set the factor equal to zero ' + kSel, f.eq],
            ['Roots from this factor', f.sol.length ? f.sol.join(', \\quad ') : '\\varnothing',
              f.sol.length ? 'eq-bien' : 'eq-mal']
          ]);
        }

        var Sol = S.solPolinomica(p);
        h += S.resultado(K(Sol.raices.length
          ? '\\{' + Sol.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution set of the whole equation');
        var sumaMult = Sol.raices.reduce(function (s, r) { return s + r.mult; }, 0);
        h += '<p class="ap-note">Degree ' + S.pGrado(p) + '. Real roots counting multiplicity: ' + sumaMult +
          '. The degree is the maximum number of solutions: ' +
          'each quadratic factor without real roots “takes away” two degrees without providing any solution.</p>';
        return h;
      }));
  };

  /* ==================================================================
     7 · Tema 3.6 · Ruffini interactivo y teorema del resto
     ================================================================== */
  R.ruffiniLab = function (node) {
    S.shell(node, 'Ruffini step by step and the remainder theorem',
      'Write the polynomial and the value you want to divide by. The polynomial, without spaces: ' +
      '<code>x^3-4x^2+5x-2</code>, <code>2x^4-x^2+3</code>. The value accepts integers and fractions: ' +
      '<code>2</code>, <code>-1</code>, <code>1/2</code>, <code>-3/2</code>.',
      [
        { id: 'p', label: 'Polynomial P(x)', type: 'text', value: 'x^3-4x^2+5x-2', ancho: '18rem' },
        { id: 'r', label: 'I divide by (x − r), with r =', type: 'text', value: '1', ancho: '9rem' },
        { id: 'seguir', label: 'Find the multiplicity by repeating the division', type: 'check', value: true },
        chips([
          { txt: 'x³−4x²+5x−2, r = 1', tip: 'double Root', set: { p: 'x^3-4x^2+5x-2', r: '1' } },
          { txt: 'x³−4x²+5x−2, r = 3', tip: 'nonzero remainder', set: { p: 'x^3-4x^2+5x-2', r: '3' } },
          { txt: 'x³−2x²−x+2, r = −1', tip: 'simple root', set: { p: 'x^3-2x^2-x+2', r: '-1' } },
          { txt: '2x³−3x²−3x+2, r = 1/2', tip: 'fractional root', set: { p: '2x^3-3x^2-3x+2', r: '1/2' } },
          { txt: 'x⁴−1, r = 1', tip: 'missing terms: watch the zeros', set: { p: 'x^4-1', r: '1' } },
          { txt: 'x³+1, r = −1', tip: 'sum of cubes', set: { p: 'x^3+1', r: '-1' } },
          { txt: 'x³−3x+1, r = 1', tip: 'no rational root', set: { p: 'x^3-3x+1', r: '1' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the polynomial');
        if (S.pGrado(p) < 1) throw Error('Write a polynomial of degree 1 or higher so that Ruffini can be applied.');
        var r = S.fraccionTxt(v.r, 'The value of r');

        var h = S.expr('Polynomial', 'P(x) = ' + T(p));
        h += '<p class="ap-note">Coefficients ordered from highest to lowest degree, including zeros for the missing terms: ' +
          K('[' + (function () {
            var L = [];
            for (var i = p.length - 1; i >= 0; i--) L.push(p[i].tex(true));
            return L.join(',\\; ');
          })() + ']') + '</p>';

        var Rf = S.ruffini(p, r);
        h += S.ruffiniHTML(p, r);
        var Ev = S.pEval(p, r);
        h += cadena([
          ['Remainder of the division', 'R = ' + Rf.resto.tex(true), Rf.resto.n === 0n ? 'eq-bien' : 'eq-mal'],
          ['Remainder theorem', 'P\\left(' + r.tex(true) + '\\right) = ' + Ev.valor.tex(true), 'eq-clave'],
          ['Quotient obtained', 'C(x) = ' + T(Rf.cociente)]
        ]);
        h += '<p class="ap-note">The remainder of dividing by ' + K('x - ' + r.tex(true)) + ' and the numerical value ' +
          K('P\\left(' + r.tex(true) + '\\right)') + ' are the same number: that\'s the remainder theorem, ' +
          'and that is why Ruffini serves to evaluate and look for roots at the same time.</p>';

        if (Rf.resto.n === 0n) {
          h += '<p class="ap-ok">' + S.badge('remainder 0', 'si') + ' So ' + K('x = ' + r.tex(true)) +
            ' is a root of ' + K('P(x)') + ' and ' + K('\\left(x - ' + r.tex(true) + '\\right)') +
            ' is a factor (factor theorem):</p>';
          h += S.expr('Partial factorization',
            'P(x) = \\left(x - ' + r.tex(true) + '\\right)\\left(' + T(Rf.cociente) + '\\right)');

          if (v.seguir) {
            var q = Rf.cociente, mult = 1, extra = '';
            while (S.pGrado(q) >= 1) {
              var rf2 = S.ruffini(q, r);
              if (rf2.resto.n !== 0n) break;
              mult++;
              extra += S.ruffiniHTML(q, r, { cap: 'Division number ' + mult + ' by the same value: the remainder is 0 again.' });
              q = rf2.cociente;
              if (mult > 6) break;
            }
            if (mult > 1) {
              h += '<h5>The same root, again</h5>' + extra;
              h += S.expr('Multiplicity of the root',
                'P(x) = \\left(x - ' + r.tex(true) + '\\right)^{' + mult + '}\\left(' + T(q) + '\\right)');
              h += '<p class="ap-note">The root ' + K('x = ' + r.tex(true)) + ' has multiplicity ' + mult +
                ': the factor appears repeated ' + mult + ' times.</p>';
            } else {
              h += '<p class="ap-note">When the division is repeated with the same value, the remainder is no longer 0: the root is simple (multiplicity 1).</p>';
            }
          }
        } else {
          h += '<p class="ap-warn">' + S.badge('remainder ≠ 0', 'no') + ' Since ' +
            K('P\\left(' + r.tex(true) + '\\right) = ' + Ev.valor.tex(true) + ' \\neq 0') + ', the value ' +
            K('x = ' + r.tex(true)) + ' is not a root and ' + K('\\left(x - ' + r.tex(true) + '\\right)') +
            ' does not divide ' + K('P(x)') + '. Try another candidate.</p>';
          h += S.expr('Division identity',
            'P(x) = \\left(x - ' + r.tex(true) + '\\right)\\left(' + T(Rf.cociente) + '\\right) + ' + Rf.resto.tex(true));
        }

        var cand = S.candidatosRaiz(p);
        h += '<p class="ap-note">Rational candidates for this polynomial (divisors of the constant term over divisors of the leading coefficient): ' +
          cand.slice(0, 18).map(function (c) { return K(c.tex(true)); }).join(', ') +
          (cand.length > 18 ? ' and ' + (cand.length - 18) + ' more' : '') + '.</p>';
        return h;
      }));
  };

  /* ==================================================================
     8 · Tema 3.6 · buscador de raíces racionales
     ================================================================== */
  R.raicesCandidatas = function (node) {
    S.shell(node, 'Rational root finder using divisors',
      'Write the polynomial without spaces: <code>x^3-4x^2+x+6</code>, <code>2x^3-x^2-8x+4</code>, ' +
      '<code>6x^2-5x+1</code>. The applet clears denominators if needed, lists all the candidates ' +
      K('\\pm\\dfrac{p}{q}') + ' and evaluates the polynomial at each one.',
      [
        { id: 'p', label: 'Polynomial P(x)', type: 'text', value: 'x^3-4x^2+x+6', ancho: '18rem' },
        { id: 'todos', label: 'Show also the candidates that fail', type: 'check', value: true },
        chips([
          { txt: 'x³−4x²+x+6', tip: 'three integer roots', set: { p: 'x^3-4x^2+x+6' } },
          { txt: '2x³−x²−8x+4', tip: 'a fractional root', set: { p: '2x^3-x^2-8x+4' } },
          { txt: '6x²−5x+1', tip: 'candidates with a denominator', set: { p: '6x^2-5x+1' } },
          { txt: 'x³−3x+1', tip: 'no candidate works', set: { p: 'x^3-3x+1' } },
          { txt: 'x⁴−5x²+4', tip: 'four integer roots', set: { p: 'x^4-5x^2+4' } },
          { txt: 'x³−x²/2−x+1/2', tip: 'fractional coefficients', set: { p: 'x^3-x^2/2-x+1/2' } },
          { txt: 'x³−6x²+11x−6', tip: 'divisors of 6', set: { p: 'x^3-6x^2+11x-6' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the polynomial');
        if (S.pGrado(p) < 1) throw Error('Write a polynomial of degree 1 or higher.');
        var E = S.pEntero(p);
        var h = S.expr('Polynomial', 'P(x) = ' + T(p));
        var filas = [];
        if (E.factor.val() !== 1 || E.contenido !== 1) {
          h += cadena([
            ['I multiply by the LCM of the denominators', T(S.pEscala(p, E.factor)) + ' = 0'],
            ['I divide by the common factor ' + S.nc(E.contenido, 0),
              T(S.pEscala(S.pEscala(p, E.factor), new F(1, E.contenido))) + ' = 0', 'eq-clave']
          ]);
          h += '<p class="ap-note">The divisor rule needs integer coefficients. Multiplying or dividing the whole equation ' +
            'by a nonzero number does not change its solutions.</p>';
        }
        var Ent = S.pEscala(S.pEscala(p, E.factor), new F(1, E.contenido));
        var a0 = Ent[0], an = S.pLider(Ent);
        h += S.kvs([
          'constant term ' + K(a0.tex(true)),
          'leading coefficient ' + K(an.tex(true)),
          'divisors of ' + K(S.nc(Math.abs(Number(a0.n)), 0)) + ': ' +
          (a0.n === 0n ? 'any number divides 0' : S.divisores(Number(a0.n)).join(', ')),
          'divisors of ' + K(S.nc(Math.abs(Number(an.n)), 0)) + ': ' + S.divisores(Number(an.n)).join(', ')
        ]);
        h += '<p class="ap-note">Si ' + K('\\dfrac{p}{q}') + ' is a rational root in lowest terms, then ' +
          K('p') + ' divides the constant term and ' + K('q') + ' divides the leading coefficient. ' +
          'You only need to test that list: any other rational number is ruled out without calculating.</p>';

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
                ok ? S.badge('is a root', 'si') : S.badge('it is not a root', 'no')
              ],
              clase: ok ? 'ap-ok-row' : ''
            });
          }
        });
        var lim = 30, recortada = filas.length > lim;
        h += '<h5>Candidates and numerical value</h5>';
        h += S.tabla(['Candidate', 'Numerical value', 'Remainder 0?'], filas.slice(0, lim));
        if (recortada) h += '<p class="ap-note">Showing ' + lim + ' of the ' + filas.length +
          ' candidates. Uncheck the box to see only the ones that are roots.</p>';

        if (raices.length) {
          var Rr = S.raicesRacionales(p);
          h += S.expr('Rational roots found',
            Rr.raices.map(function (x) {
              return 'x = ' + x.raiz.tex(true) + (x.mult > 1 ? '\\;(\\text{multiplicity } ' + x.mult + ')' : '');
            }).join(', \\quad '));
          h += S.expr('What is left after dividing by all of them', T(Rr.resto));
          if (S.pGrado(Rr.resto) >= 1) {
            h += '<p class="ap-note">That factor has no more rational roots: if its degree is 2 you finish it with the quadratic formula ' +
              'for second-degree equations, and if the degree is higher it may not be solvable with the methods of this course.</p>';
          }
        } else {
          h += '<p class="ap-warn">No candidate gives remainder 0: this polynomial has no rational roots. ' +
            'It may have irrational roots (for example, found by solving a quadratic factor) or no real roots at all.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · Tema 3.6 · factorización completa paso a paso
     ================================================================== */
  R.factorizaTotal = function (node) {
    S.shell(node, 'Complete factorization and solution of the equation',
      'Write the polynomial of the equation ' + K('P(x) = 0') + ' without spaces: ' +
      '<code>x^4-x^3-7x^2+13x-6</code>, <code>2x^3-3x^2-3x+2</code>, <code>x^5-x^3</code>. ' +
      'The applet takes out the common factor, applies Ruffini as many times as it can, solves the quadratic factor ' +
      'that remains and checks the identity by multiplying again.',
      [
        { id: 'p', label: 'Polynomial P(x)', type: 'text', value: 'x^4-x^3-7x^2+13x-6', ancho: '20rem' },
        { id: 'modo', label: 'How the factors are written', type: 'select', value: 'normal',
          options: [{ value: 'normal', label: 'monic: (x − p/q)' }, { value: 'entera', label: 'integer: (qx − p)' }] },
        chips([
          { txt: 'x⁴−x³−7x²+13x−6', tip: 'includes a double root', set: { p: 'x^4-x^3-7x^2+13x-6' } },
          { txt: '2x³−3x²−3x+2', tip: 'fractional root', set: { p: '2x^3-3x^2-3x+2' } },
          { txt: 'x⁵−x³', tip: 'common factor x³', set: { p: 'x^5-x^3' } },
          { txt: 'x⁴−16', tip: 'difference of squares twice', set: { p: 'x^4-16' } },
          { txt: 'x³+2x²+x', tip: 'common factor and perfect square', set: { p: 'x^3+2x^2+x' } },
          { txt: 'x⁴+x²−2', tip: 'an irreducible factor', set: { p: 'x^4+x^2-2' } },
          { txt: 'x³−3x', tip: 'irrational roots', set: { p: 'x^3-3x' } },
          { txt: 'x³−3x+1', tip: 'no rational roots', set: { p: 'x^3-3x+1' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'the polynomial');
        if (S.pEsCero(p)) throw Error('The zero polynomial cannot be factored: every number satisfies the equation 0 = 0.');
        if (S.pGrado(p) < 1) throw Error('Write a polynomial of degree 1 or higher.');
        var modo = v.modo === 'entera' ? 'entera' : undefined;

        var Fz = S.factorizaPol(p);
        var Sol = S.solPolinomica(p);
        var h = S.expr('Equation', T(p) + ' = 0');

        var filas = [];
        var E = S.pEntero(p);
        if (E.factor.val() !== 1) {
          filas.push(['Making the coefficients integers (multiplying by ' + S.nc(E.factor.val(), 0) + ')',
            T(S.pEscala(p, E.factor)) + ' = 0']);
        }
        if (Fz.xk) {
          filas.push(['Common factor ' + (Fz.xk === 1 ? 'x' : 'x^' + Fz.xk),
            (Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}') + '\\left(' + T(S.pDiv(p, S.pMono(new F(1), Fz.xk)).q) + '\\right) = 0', 'eq-clave']);
        }
        if (Fz.lineales.length) {
          filas.push(['Rational roots using Ruffini',
            Fz.lineales.map(function (L) {
              return 'x = ' + L.raiz.tex(true) + (L.mult > 1 ? '\\,(\\times ' + L.mult + ')' : '');
            }).join(', \\quad ')]);
        } else {
          filas.push(['Rational roots using Ruffini', '\\text{none}', 'eq-mal']);
        }
        Fz.cuads.forEach(function (C) {
          if (S.pGrado(C.poly) !== 2) {
            filas.push(['Factor with no rational roots: it cannot be factorized further with the techniques of this course', T(C.poly), 'eq-mal']);
            var rr = S.raicesDe(C.poly);
            if (rr.length) {
              filas.push(['Its real roots',
                rr.map(function (r) { return 'x = ' + r.tex(true); }).join(', \\quad '), 'eq-bien']);
            }
            return;
          }
          var Q = S.solCuadratica(C.poly[2], C.poly[1], C.poly[0]);
          if (Q.tipo === 'none') {
            filas.push(['Irreducible quadratic factor: ' +
              'discriminant ' + S.nc(Q.disc, 0) + ' < 0',
              T(C.poly) + ' \\neq 0 \\;\\;\\forall x \\in \\mathbb{R}', 'eq-mal']);
          } else {
            filas.push(['I solve the remaining quadratic factor',
              Q.raices.map(function (r) { return 'x = ' + r.tex(); }).join(', \\quad '), 'eq-bien']);
          }
        });
        filas.push(['Complete factorization', S.factorizaTexPol(Fz, 'x', modo), 'eq-clave']);
        h += cadena(filas);

        var rehecho = S.factorRehacer(Fz);
        var vale = S.pIgual(rehecho, p);
        h += '<p class="' + (vale ? 'ap-ok' : 'ap-warn') + '">' +
          S.badge(vale ? 'identity checked' : 'check your data', vale ? 'si' : 'no') +
          ' Multiplying the factors again gives back ' + K(T(rehecho)) + '.</p>';

        if (Sol.raices.length) {
          h += S.tabla(['Root', 'Multiplicity', 'Type'],
            Sol.raices.map(function (r) {
              return [K('x = ' + tr(r)), String(r.mult),
                r.tipo === 'racional' ? 'rational' : 'irrational'];
            }));
        }
        h += S.resultado(K(Sol.raices.length
          ? '\\{' + Sol.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution set of ' + 'P(x) = 0');
        var suma = Sol.raices.reduce(function (s, r) { return s + r.mult; }, 0);
        h += '<p class="ap-note">Degree ' + S.pGrado(p) + '. Real roots counting multiplicity: ' + suma +
          '. A polynomial of degree ' + S.pGrado(p) +
          ' cannot have more than ' + S.pGrado(p) + ' roots.</p>';
        h += rectaPuntos(Sol.raices.map(function (r) {
          return { x: vr(r), tex: tr(r), col: COL.verde };
        }), 'Solutions on the real line',
          'Each green point is a root of the polynomial, that is, a point where the graph meets the horizontal axis.');
        return h;
      }));
  };

  /* ==================================================================
     10 · Tema 3.7 · propiedades del logaritmo
     ================================================================== */
  R.logPropiedades = function (node) {
    S.shell(node, 'Logarithm properties checker',
      'Choose a base and two positive numbers and check, with specific values, each property of the logarithms. ' +
      'Decimals can be written with a comma or a point: <code>2</code>, <code>0.5</code>, <code>10</code>. ' +
      'The exponent ' + K('p') + ' can be negative or fractional.',
      [
        { id: 'b', label: 'Base a', type: 'text', value: '2', ancho: '8rem' },
        { id: 'x', label: 'Number x > 0', type: 'text', value: '8', ancho: '8rem' },
        { id: 'y', label: 'Number y > 0', type: 'text', value: '32', ancho: '8rem' },
        { id: 'p', label: 'Exponent p', type: 'text', value: '3', ancho: '8rem' },
        { id: 'dec', label: 'Decimal places', type: 'range', min: 0, max: 6, step: 1, value: 4 },
        chips([
          { txt: 'base 2 · x = 8 · y = 32', tip: 'all values come out as integers', set: { b: '2', x: '8', y: '32', p: '3' } },
          { txt: 'base 10 · x = 1000', tip: 'common logarithms', set: { b: '10', x: '1000', y: '100', p: '2' } },
          { txt: 'base e · x = 7.389', tip: 'natural logarithms', set: { b: '2.718281828', x: '7.389056', y: '2.718282', p: '2' } },
          { txt: 'base 3 · x = 81 · y = 9', tip: 'exact quotient', set: { b: '3', x: '81', y: '9', p: '-2' } },
          { txt: 'base 0.5 · x = 8', tip: 'base below 1: both come out negative', set: { b: '0.5', x: '8', y: '2', p: '3' } },
          { txt: 'base 2 · x = 5 · y = 7', tip: 'inexact values', set: { b: '2', x: '5', y: '7', p: '0.5' } }
        ])
      ],
      safe(function (v) {
        var b = S.real(v.b, undefined, undefined, 'The base');
        var x = S.real(v.x, undefined, undefined, 'The number x');
        var y = S.real(v.y, undefined, undefined, 'The number y');
        var p = S.real(v.p, undefined, undefined, 'The exponent p');
        var d = Math.round(S.real(v.dec, 0, 6, 'The number of decimal places'));
        if (!(b > 0) || Math.abs(b - 1) < 1e-12) throw Error('The base of a logarithm must be positive and different from 1.');
        if (!(x > 0) || !(y > 0)) throw Error('Only positive numbers have a logarithm: x and y must be greater than 0.');

        var L = function (t) { return logb(t, b); };
        var esE = Math.abs(b - Math.E) < 1e-6;
        var bt = esE ? 'e' : S.kf(b, 6);
        var lg = esE ? '\\ln ' : '\\log_{' + bt + '} ';
        var h = S.expr('Definition of logarithm',
          lg + 'N = c \\iff ' + bt + '^{\\,c} = N');
        h += S.kvs([
          K(lg + S.kf(x, 6) + ' = ' + num(L(x), d)),
          K(lg + S.kf(y, 6) + ' = ' + num(L(y), d)),
          K(bt + '^{' + num(L(x), d) + '} \\approx ' + num(Math.pow(b, L(x)), d))
        ]);

        var props = [
          ['Product', lg + '(x\\,y)', L(x * y), lg + 'x + ' + lg + 'y', L(x) + L(y)],
          ['Quotient', lg + '\\dfrac{x}{y}', L(x / y), lg + 'x - ' + lg + 'y', L(x) - L(y)],
          ['Power', lg + 'x^{' + S.kf(p, 4) + '}', L(Math.pow(x, p)), S.kf(p, 4) + lg + 'x', p * L(x)],
          ['Base', lg + bt, L(b), '1', 1],
          ['Unit', lg + '1', L(1), '0', 0],
          ['Inverse', bt + '^{' + lg + 'x}', Math.pow(b, L(x)), 'x', x],
          ['Change of base (natural logs)', lg + 'x', L(x), '\\dfrac{\\ln x}{\\ln ' + bt + '}', Math.log(x) / Math.log(b)],
          ['Change of base (common logs)', lg + 'x', L(x), '\\dfrac{\\log x}{\\log ' + bt + '}', Math.log10(x) / Math.log10(b)],
          ['Reciprocal', lg + 'x', L(x), '\\dfrac{1}{\\log_{x} ' + bt + '}',
            Math.abs(x - 1) < 1e-12 ? Infinity : 1 / (Math.log(b) / Math.log(x))]
        ];
        var filas = props.map(function (pr) {
          var ok = Number.isFinite(pr[2]) && Number.isFinite(pr[4]) && Math.abs(pr[2] - pr[4]) < 1e-7;
          return {
            celdas: [pr[0], K(pr[1] + ' = ' + num(pr[2], d)), K(pr[3] + ' = ' + num(pr[4], d)),
              ok ? S.badge('they match', 'si') : S.badge('special Case', 'avi')],
            clase: ok ? 'ap-ok-row' : ''
          };
        });
        h += S.tabla(['Property', 'Left-hand side', 'Right-hand side', 'Does it hold?'], filas);

        h += '<div class="eq-check">' +
          '<div class="eq-check-caja"><b>Common logarithm</b><br>' + K('\\log ' + S.kf(x, 6) + ' = ' + num(Math.log10(x), d)) +
          '<br><span class="ap-key">base 10, written without showing the base</span></div>' +
          '<div class="eq-check-caja"><b>Natural logarithm</b><br>' + K('\\ln ' + S.kf(x, 6) + ' = ' + num(Math.log(x), d)) +
          '<br><span class="ap-key">base ' + K('e \\approx 2.718281828') + '</span></div>' +
          '<div class="eq-check-caja"><b>Change of base</b><br>' +
          K(lg + S.kf(x, 6) + ' = \\dfrac{\\ln ' + S.kf(x, 6) + '}{\\ln ' + bt + '} = ' + num(L(x), d)) +
          '<br><span class="ap-key">this is how to compute any base with a calculator</span></div></div>';
        h += '<p class="ap-note">Notice what is <b>not</b> in the table: there is no property for ' +
          K('\\log_a (x + y)') + '. The logarithm of a sum cannot be split, and confusing it with ' +
          K('\\log_a x + \\log_a y') + ' is the most common mistake in this topic.</p>';
        return h;
      }));
  };

  /* ==================================================================
     11 · Tema 3.7 · resolutor de ecuaciones logarítmicas
     ================================================================== */
  R.logResolutor = function (node) {
    S.shell(node, 'Logarithmic equation: domain and discarded solutions',
      'Three modes. In <b>definition</b> mode it solves ' + K('\\log_a A(x) = c') + '; in <b>sum</b> mode it solves ' +
      K('\\log_a A(x) + \\log_a B(x) = c') + '; in <b>equality</b> mode it solves ' +
      K('\\log_a A(x) = \\log_a B(x)') + '. Write the arguments without spaces: <code>x-3</code>, ' +
      '<code>x^2-3x</code>, <code>x^2-1</code>, <code>3x+3</code>. The base and the value are integers.',
      [
        { id: 'modo', label: 'Method', type: 'select', value: 'def',
          options: [{ value: 'def', label: 'definition: log_a A(x) = c' },
            { value: 'suma', label: 'sum of logarithms: log_a A(x) + log_a B(x) = c' },
            { value: 'igual', label: 'equate arguments: log_a A(x) = log_a B(x)' }] },
        { id: 'b', label: 'Base a', type: 'number', value: 10, min: 2, max: 20, step: 1, ancho: '7rem' },
        { id: 'a1', label: 'Argument A(x)', type: 'text', value: 'x-3', ancho: '13rem' },
        { id: 'c', label: 'Value c (definition and sum modes)', type: 'number', value: 2, min: -6, max: 8, step: 1, ancho: '9rem' },
        { id: 'a2', label: 'Argument B(x) (sum and equality modes)', type: 'text', value: '3x+3', ancho: '13rem' },
        chips([
          { txt: 'log(x−3) = 2', tip: 'definition, base 10', set: { modo: 'def', b: 10, a1: 'x-3', c: 2 } },
          { txt: 'log₂(x²−3x) = 2', tip: 'two valid solutions', set: { modo: 'def', b: 2, a1: 'x^2-3x', c: 2 } },
          { txt: 'log x + log(x−3) = 1', tip: 'sum of logarithms: we need x > 0 and x − 3 > 0', set: { modo: 'suma', b: 10, a1: 'x', a2: 'x-3', c: 1 } },
          { txt: 'log₃(x+2) = −1', tip: 'negative value of logarithm', set: { modo: 'def', b: 3, a1: 'x+2', c: -1 } },
          { txt: 'log(x²−1) = log(3x+3)', tip: 'one solution is discarded', set: { modo: 'igual', b: 10, a1: 'x^2-1', a2: '3x+3' } },
          { txt: 'log₂(x²) = log₂(4x)', tip: 'x = 0 is outside the domain', set: { modo: 'igual', b: 2, a1: 'x^2', a2: '4x' } },
          { txt: 'log₅(2x−1) = log₅(x+4)', tip: 'first-degree equation', set: { modo: 'igual', b: 5, a1: '2x-1', a2: 'x+4' } }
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
            ['Domain: both arguments must be positive', T(A) + ' > 0 \\;\\text{ and }\\; ' + T(B) + ' > 0', 'eq-clave'],
            ['The logarithm function is one-to-one: I equate the arguments', T(A) + ' = ' + T(B)],
            ['Polynomial equation', T(P) + ' = 0']
          ]);
          if (S.pEsCero(P)) {
            h += '<p class="ap-ok">Both arguments are the same polynomial: the equality holds on the whole domain.</p>';
            return h;
          }
          if (S.pGrado(P) === 0) {
            h += '<p class="ap-warn">We get ' + K(T(P) + ' = 0') + ', which is false: there is no solution.</p>';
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
                ok ? S.badge('valid', 'si') : S.badge('discarded: non-positive argument', 'no')],
              clase: ok ? 'ap-ok-row' : ''
            };
          });
          h += '<h5>Mandatory domain check</h5>';
          h += filas.length ? S.tabla(['Candidate', 'Argument A(x)', 'Argument B(x)', 'Verdict'], filas)
            : '<p class="ap-warn">The polynomial equation has no real roots.</p>';
          h += S.resultado(K(val.length ? '\\{' + val.map(function (r) { return tr(r); }).join(',\\; ') + '\\}' : '\\varnothing'),
            'solution set');
          if (des.length) {
            h += '<p class="ap-warn">We discard ' + des.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
              ': it satisfies the polynomial equation, but there is no logarithm of a negative number or of zero.</p>';
          }
          h += rectaPuntos(val.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.verde }; })
            .concat(des.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.rojo, arriba: false }; })),
            'Solutions and discarded values', 'In green the valid ones; in red those outside the domain.');
          return h;
        }

        if (v.modo === 'suma') {
          var B2 = S.parsePol(v.a2, 'x', 'the argument B(x)');
          var c2 = S.entero(v.c, -6, 8, 'The value c');
          var pot2 = BigInt(b) ** BigInt(Math.abs(c2));
          var val2 = c2 < 0 ? new F(1n, pot2) : new F(pot2);
          var P2 = S.pResta(S.pMult(A, B2), S.pDe([val2]));
          var par = function (p) {
            var t = T(p);
            return /^-|.[+\-]/.test(t) ? '\\left(' + t + '\\right)' : t;
          };
          var prod = par(A) + ' \\cdot ' + par(B2);
          h += S.expr('Equation', '\\log_{' + b + '}\\left(' + T(A) + '\\right) + \\log_{' + b + '}\\left(' + T(B2) + '\\right) = ' + c2);
          h += cadena([
            ['Domain: both arguments must be positive', T(A) + ' > 0 \\;\\text{ and }\\; ' + T(B2) + ' > 0', 'eq-clave'],
            ['Product rule: a single logarithm', '\\log_{' + b + '}\\left(' + prod + '\\right) = ' + c2],
            ['I apply the definition of logarithm', prod + ' = ' + b + '^{' + c2 + '} = ' + val2.tex()],
            ['Polynomial equation', T(P2) + ' = 0']
          ]);
          if (S.pGrado(P2) < 1) {
            h += '<p class="ap-warn">We get an equality with no unknown: check the arguments.</p>';
            return h;
          }
          var Sp2 = S.solPolinomica(P2);
          var val3 = [], des3 = [];
          var filas3 = Sp2.raices.map(function (r) {
            var x = vr(r);
            var av = S.pEvalNum(A, x), bv = S.pEvalNum(B2, x);
            var ok = av > 1e-9 && bv > 1e-9;
            (ok ? val3 : des3).push(r);
            return {
              celdas: [K('x = ' + tr(r)), K('A = ' + num(av, 3)), K('B = ' + num(bv, 3)),
                ok ? S.badge('valid', 'si') : S.badge('discarded: non-positive argument', 'no')],
              clase: ok ? 'ap-ok-row' : ''
            };
          });
          h += '<h5>Mandatory domain check</h5>';
          h += filas3.length ? S.tabla(['Candidate', 'Argument A(x)', 'Argument B(x)', 'Verdict'], filas3)
            : '<p class="ap-warn">The polynomial equation has no real roots: there is no solution.</p>';
          h += S.resultado(K(val3.length ? '\\{' + val3.map(function (r) { return tr(r); }).join(',\\; ') + '\\}' : '\\varnothing'),
            'solution set');
          if (des3.length) {
            h += '<p class="ap-warn">We discard ' + des3.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
              ': it satisfies the polynomial equation, but in the original equation it makes some argument negative or zero. ' +
              'Combining into a single logarithm can enlarge the domain.</p>';
          }
          h += rectaPuntos(val3.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.verde }; })
            .concat(des3.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.rojo, arriba: false }; })),
            'Solutions and discarded values', 'In green the valid ones; in red those outside the domain.');
          return h;
        }

        /* modo definición */
        var c = S.entero(v.c, -6, 8, 'The value c');
        var Lg = S.solLogaritmica(b, A, c);
        var obj = Math.pow(b, c);
        h += S.expr('Equation', '\\log_{' + b + '}\\left(' + T(A) + '\\right) = ' + c);
        h += cadena([
          ['Domain: the argument must be positive', T(A) + ' > 0', 'eq-clave'],
          ['I apply the definition of logarithm', T(A) + ' = ' + b + '^{' + c + '}'],
          ['I calculate the power', T(A) + ' = ' + (c < 0 ? '\\dfrac{1}{' + Math.pow(b, -c) + '}' : S.kf(obj, 6))],
          ['Polynomial equation', T(Lg.reducida) + ' = 0']
        ]);
        if (c < 0) {
          h += '<p class="ap-note">With a negative exponent, the power ' + K(b + '^{' + c + '}') +
            ' is a fraction, and the calculation remains exact.</p>';
        }
        var filas2 = Lg.validas.concat(Lg.descartadas).map(function (cc) {
          var ok = cc.arg > 1e-9;
          return {
            celdas: [K('x = ' + tr(cc.r)), K(T(A) + ' = ' + num(cc.arg, 3)),
              ok ? S.badge('valid', 'si') : S.badge('discarded: the argument is not positive', 'no')],
            clase: ok ? 'ap-ok-row' : ''
          };
        });
        h += '<h5>Mandatory domain check</h5>';
        h += filas2.length ? S.tabla(['Candidate', 'Value of the argument', 'Verdict'], filas2)
          : '<p class="ap-warn">The polynomial equation has no real roots: there is no solution.</p>';
        h += S.resultado(K(Lg.validas.length
          ? '\\{' + Lg.validas.map(function (cc) { return tr(cc.r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution set');
        if (Lg.descartadas.length) {
          h += '<p class="ap-warn">We discard ' + Lg.descartadas.map(function (cc) { return K('x = ' + tr(cc.r)); }).join(', ') +
            ': that value makes the argument of the logarithm negative or zero.</p>';
        }
        h += rectaPuntos(Lg.validas.map(function (cc) { return { x: cc.v, tex: tr(cc.r), col: COL.verde }; })
          .concat(Lg.descartadas.map(function (cc) { return { x: cc.v, tex: tr(cc.r), col: COL.rojo, arriba: false }; })),
          'Solutions and discarded values', 'In green the valid ones; in red those outside the domain of the logarithm.');
        return h;
      }));
  };

  /* ==================================================================
     12 · Tema 3.8 · exponencial: vía exacta y vía logarítmica
     ================================================================== */
  R.expoResolutor = function (node) {
    S.shell(node, 'Exponential equation: equal powers or logarithms',
      'Solve ' + K('a^{E(x)} = N') + '. Write the exponent as a polynomial without spaces: ' +
      '<code>x+1</code>, <code>x^2-1</code>, <code>2x-3</code>. The right-hand side accepts integers and fractions: ' +
      '<code>32</code>, <code>1/27</code>, <code>10</code>, <code>0.5</code>.',
      [
        { id: 'b', label: 'Base a', type: 'text', value: '2', ancho: '7rem' },
        { id: 'e', label: 'Exponent E(x)', type: 'text', value: 'x+1', ancho: '13rem' },
        { id: 'n', label: 'Right-hand side N', type: 'text', value: '32', ancho: '9rem' },
        chips([
          { txt: '2^(x+1) = 32', tip: 'exact power', set: { b: '2', e: 'x+1', n: '32' } },
          { txt: '3^(x²−1) = 81', tip: 'leads to a quadratic', set: { b: '3', e: 'x^2-1', n: '81' } },
          { txt: '3^(1−x²) = 1/27', tip: 'negative exponent', set: { b: '3', e: '1-x^2', n: '1/27' } },
          { txt: '5^(x²−5x+6) = 1', tip: 'any positive base raised to 0 is 1', set: { b: '5', e: 'x^2-5x+6', n: '1' } },
          { txt: '2^x = 10', tip: 'not an exact power: logarithms', set: { b: '2', e: 'x', n: '10' } },
          { txt: '7^(2x−1) = 3', tip: 'logarithmic route', set: { b: '7', e: '2x-1', n: '3' } },
          { txt: '2^x = −4', tip: 'impossible: an exponential is positive', set: { b: '2', e: 'x', n: '-4' } },
          { txt: '(0.5)^x = 8', tip: 'base less than 1', set: { b: '0.5', e: 'x', n: '8' } }
        ])
      ],
      safe(function (v) {
        var b = S.valorSimbolico(v.b).v;
        var N = S.valorSimbolico(v.n).v;
        var Ex = S.parsePol(v.e, 'x', 'the exponent');
        if (!(b > 0) || Math.abs(b - 1) < 1e-12) throw Error('The base of an exponential must be positive and different from 1.');
        if (S.pGrado(Ex) < 1) throw Error('The exponent must contain the unknown: write something like x+1 or x^2-1.');
        var bt = S.kf(b, 6);
        var h = S.expr('Equation', bt + '^{\\,' + T(Ex) + '} = ' + S.kf(N, 6));

        if (!(N > 0)) {
          h += '<p class="ap-warn">A power with a positive base is always positive: ' +
            K(bt + '^{\\,E(x)} > 0') + ' for any ' + K('x') + '. Since the right-hand side is not positive, ' +
            'the equation <b>has no solution</b>, and there is nothing to calculate.</p>';
          return h;
        }

        var k = potExacta(N, b);
        if (k !== null) {
          var D = S.pResta(Ex, S.pDe([k]));
          h += cadena([
            ['I write the right-hand side as a power of the base', S.kf(N, 6) + ' = ' + bt + '^{' + k + '}', 'eq-clave'],
            ['Two powers with the same base are equal if their exponents are equal',
              bt + '^{\\,' + T(Ex) + '} = ' + bt + '^{' + k + '} \\iff ' + T(Ex) + ' = ' + k],
            ['Equation now without exponentials', T(D) + ' = 0']
          ]);
          if (S.pGrado(D) === 1) {
            var SL = S.solLineal(D[1], D[0]);
            h += S.expr('I solve the first-degree equation', SL.tex);
            h += S.resultado(K(SL.conj.tex()), 'solution set (exact)');
          } else {
            var SP = S.solPolinomica(D);
            h += S.expr('I solve the polynomial equation',
              SP.raices.length ? SP.raices.map(function (r) { return 'x = ' + tr(r); }).join(', \\quad ') : '\\varnothing');
            h += S.resultado(K(SP.raices.length
              ? '\\{' + SP.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
              : '\\varnothing'), 'solution set (exact)');
          }
          h += '<p class="ap-note">This is the preferred method: no decimals appear and the solution is exact. ' +
            'It only works when the right-hand side can be written as a power of the same base.</p>';
        } else {
          h += '<p class="ap-note">' + K(S.kf(N, 6)) + ' is not an integer power of ' + K(bt) +
            ', so equating exponents does not work. We have to take logarithms.</p>';
        }

        /* vía logarítmica, siempre */
        var t = logb(N, b);
        var res = resuelveFloat(Ex, t);
        var filasL = [
          ['I take logarithms of both sides', '\\ln\\left(' + bt + '^{\\,' + T(Ex) + '}\\right) = \\ln ' + S.kf(N, 6)],
          ['I apply ' + '\\log(a^p) = p\\log a', '\\left(' + T(Ex) + '\\right)\\ln ' + bt + ' = \\ln ' + S.kf(N, 6)],
          ['I solve for the exponent',
            T(Ex) + ' = \\dfrac{\\ln ' + S.kf(N, 6) + '}{\\ln ' + bt + '} = \\log_{' + bt + '} ' + S.kf(N, 6) + ' \\approx ' + num(t, 6), 'eq-clave']
        ];
        h += '<h5>Logarithmic route (always available)</h5>' + cadena(filasL);
        if (res.xs.length) {
          h += S.tabla(['Approximate solution', 'Check: ' + K('a^{E(x)}')],
            res.xs.map(function (x) {
              var val = Math.pow(b, S.pEvalNum(Ex, x));
              return [K('x \\approx ' + num(x, 6)), K(num(val, 6) + (Math.abs(val - N) < 1e-6 ? '\\;\\checkmark' : ''))];
            }));
        } else if (res.tipo === 'cuadratica') {
          h += '<p class="ap-warn">The equation ' + K(T(Ex) + ' = ' + num(t, 4)) +
            ' has a negative discriminant: no real number satisfies the exponential equation.</p>';
        } else if (res.tipo === 'superior') {
          h += '<p class="ap-note">The exponent is of degree ' + S.pGrado(Ex) +
            ': the equation ' + K(T(Ex) + ' = ' + num(t, 4)) + ' would be solved with the techniques of the factorization section.</p>';
        }
        h += '<p class="ap-note">Compare the two methods: the exact one gives numbers such as ' + K('x = 4') +
          ' and the logarithmic one gives decimals. When both are possible, the exact one is better; ' +
          'when there is no exact power, the logarithm is the only way.</p>';
        return h;
      }));
  };

  /* ==================================================================
     13 · Tema 3.8 · cambio de variable t = a^x
     ================================================================== */
  R.expoCambioVar = function (node) {
    S.shell(node, 'Variable change t = a^x',
      'Solve ' + K('p\\,a^{2x} + q\\,a^{x} + r = 0') + ' with the substitution ' + K('t = a^{x}') +
      '. Write the base and three integer coefficients: <code>2</code>, <code>1</code>, <code>-5</code>, <code>4</code> ' +
      'corresponds to ' + K('4^{x} - 5\\cdot 2^{x} + 4 = 0') + '. With ' + K('p = 0') +
      ' the equation in ' + K('t') + ' is first-degree.',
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
          { txt: '4^x + 2^x + 1 = 0', tip: 'no positive t', set: { a: 2, p: 1, q: 1, r: 1 } },
          { txt: '4^x − 6·2^x + 8 = 0', tip: 'both solutions integers', set: { a: 2, p: 1, q: -6, r: 8 } },
          { txt: '25^x − 5^x = 0', tip: 'no constant term', set: { a: 5, p: 1, q: -1, r: 0 } }
        ])
      ],
      safe(function (v) {
        var a = S.entero(v.a, 2, 12, 'The base');
        var p = S.entero(v.p, -200, 200, 'The coefficient p');
        var q = S.entero(v.q, -400, 400, 'The coefficient q');
        var r = S.entero(v.r, -2000, 2000, 'The coefficient r');
        if (p === 0 && q === 0) throw Error('With p = 0 and q = 0 there is no exponential left. Change p or q.');

        var izq = (p ? (p === 1 ? '' : p) + (a * a) + '^{\\,x}' : '') +
          (q ? (q > 0 ? (p ? ' + ' : '') : ' - ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + a + '^{\\,x}' : '') +
          (r ? (r > 0 ? ' + ' : ' - ') + Math.abs(r) : '');
        var h = S.expr('Exponential equation', izq + ' = 0');
        h += cadena([
          ['I write everything with the same base', (p ? (p === 1 ? '' : p) + '\\left(' + a + '^{\\,x}\\right)^{2}' : '') +
            (q ? (q > 0 ? (p ? ' + ' : '') : ' - ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + a + '^{\\,x}' : '') +
            (r ? (r > 0 ? ' + ' : ' - ') + Math.abs(r) : '') + ' = 0'],
          ['Change of variable', 't = ' + a + '^{\\,x}, \\quad t > 0', 'eq-clave'],
          ['Equation in t', T(S.pDe([r, q, p])) + ' = 0']
        ]);

        var Q = S.solCuadratica(new F(p), new F(q), new F(r));
        if (p !== 0) {
          h += S.kvs([
            'discriminant ' + K('\\Delta = ' + S.nc(Q.disc, 0)),
            Q.tipo === 'dos' ? 'two values of t' : (Q.tipo === 'doble' ? 'a double value of t' : 'no real value of t')
          ]);
        }
        var ts = Q.raices || [];
        if (!ts.length) {
          h += '<p class="ap-warn">The equation in ' + K('t') +
            ' has no real solutions, so the exponential one has no solution either.</p>';
          return h;
        }

        var filas = [], solucion = [];
        ts.forEach(function (tt) {
          var tv = tt.val();
          if (!(tv > 1e-12)) {
            filas.push({
              celdas: [K('t = ' + tt.tex()), K(num(tv, 4)),
                K('\\text{—}'),
                S.badge('rejected: ' + a + '^x is never negative or 0', 'no')]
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
              S.badge(kk !== null ? 'exact solution' : 'approximate solution', 'si')],
            clase: 'ap-ok-row'
          });
        });
        h += '<h5>Undoing the substitution: ' + K('a^{x} = t') + '</h5>';
        h += S.tabla(['Value of t', 'Approximation', 'I undo the substitution', 'Verdict'], filas);
        h += S.resultado(K(solucion.length
          ? '\\{' + solucion.map(function (s) { return s.tex; }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'solution set');
        h += '<p class="ap-note">The condition ' + K('t > 0') +
          ' is not decoration: it is what forces us to discard the negative or zero values of ' + K('t') +
          '. Forgetting it means accepting a solution that does not exist.</p>';
        if (solucion.length) {
          h += rectaPuntos(solucion.map(function (s) {
            return { x: s.val, tex: num(s.val, 3), col: COL.verde };
          }), 'Solutions on the real line', 'Each green point is a value of x that satisfies the equation.');
        }
        return h;
      }));
  };

  /* ==================================================================
     14 · Tema 3.8 · modelos exponenciales: despejar el tiempo
     ================================================================== */
  R.expoModelos = function (node) {
    S.shell(node, 'Compound interest, population and decay',
      'Choose the model and the data; the applet sets up the exponential equation and solves for the time using logarithms. ' +
      'Decimals with a comma or a point: <code>3.5</code>. In the decay model, ' +
      'the “half-life” is the time it takes the amount to fall to half.',
      [
        { id: 'modelo', label: 'Model', type: 'select', value: 'interes',
          options: [
            { value: 'interes', label: 'compound interest' },
            { value: 'poblacion', label: 'continuous growth' },
            { value: 'desint', label: 'radioactive decay' }
          ] },
        { id: 'c0', label: 'Initial amount', type: 'text', value: '1000', ancho: '9rem' },
        { id: 'obj', label: 'Final amount', type: 'text', value: '2000', ancho: '9rem' },
        { id: 'tasa', label: 'Annual rate in % (interest and population)', type: 'text', value: '3', ancho: '11rem' },
        { id: 'semi', label: 'Half-life T (decay)', type: 'text', value: '5730', ancho: '11rem' },
        { id: 'graf', label: 'Show the model graph', type: 'check', value: true },
        chips([
          { txt: '€1000 at 3% until it doubles', tip: 'compound interest', set: { modelo: 'interes', c0: '1000', obj: '2000', tasa: '3' } },
          { txt: '€5000 at 4.5% up to €7500', tip: 'compound interest', set: { modelo: 'interes', c0: '5000', obj: '7500', tasa: '4.5' } },
          { txt: '€800 at 1.2% up to €1000', tip: 'small rate, many years', set: { modelo: 'interes', c0: '800', obj: '1000', tasa: '1.2' } },
          { txt: '€12000 at 6% down to €9000', tip: 'the final amount is smaller: the time comes out negative', set: { modelo: 'interes', c0: '12000', obj: '9000', tasa: '6' } },
          { txt: 'Population 2500 → 10000 at 4%', tip: 'continuous growth', set: { modelo: 'poblacion', c0: '2500', obj: '10000', tasa: '4' } },
          { txt: 'Population 40000 → 55000 at 1.8%', tip: 'slow continuous growth', set: { modelo: 'poblacion', c0: '40000', obj: '55000', tasa: '1.8' } },
          { txt: 'Carbon-14: from 100% to 25%', tip: 'decay, exactly two half-lives', set: { modelo: 'desint', c0: '100', obj: '25', semi: '5730' } },
          { txt: 'Carbon-14: from 100% to 31%', tip: 'dating a sample', set: { modelo: 'desint', c0: '100', obj: '31', semi: '5730' } },
          { txt: 'Iodine-131: from 80 mg to 5 mg', tip: '8-day half-life', set: { modelo: 'desint', c0: '80', obj: '5', semi: '8' } }
        ])
      ],
      safe(function (v) {
        var c0 = S.real(v.c0, undefined, undefined, 'The initial amount');
        var cf = S.real(v.obj, undefined, undefined, 'The final amount');
        if (!(c0 > 0)) throw Error('The initial amount must be positive: you cannot start from 0 or from a negative amount.');
        if (!(cf > 0)) throw Error('The final amount must be positive: an exponential is never 0 and never takes negative values.');
        var razon = cf / c0;
        var modelo = String(v.modelo || 'interes');
        var h = '';

        /* ---- datos comunes del modelo elegido ---- */
        var nombreT, unidad, ecTex, despTex, base, t, kTex, extra = '';
        if (modelo === 'interes') {
          var p = S.real(v.tasa, -99.999, 1000, 'The interest rate');
          if (Math.abs(p) < 1e-12) throw Error('At 0% interest the capital never changes: the equation has no solution unless you already start at the final amount.');
          var i = p / 100;
          base = 1 + i;
          nombreT = 'years'; unidad = 'years';
          h += S.expr('Compound interest model', 'C(t) = C_0\\,(1+i)^{t}', true);
          h += S.kvs([
            'initial capital ' + K('C_0 = ' + num(c0, 2)) + ' €',
            'final capital ' + K('C = ' + num(cf, 2)) + ' €',
            'annual interest rate ' + K('i = ' + num(p, 3) + '\\,\\% = ' + num(i, 5)),
            'capitalization factor ' + K('1+i = ' + num(base, 5))
          ]);
          ecTex = num(cf, 2) + ' = ' + num(c0, 2) + '\\cdot(' + num(base, 5) + ')^{t}';
          despTex = '(' + num(base, 5) + ')^{t} = \\dfrac{' + num(cf, 2) + '}{' + num(c0, 2) + '} = ' + num(razon, 6);
          t = Math.log(razon) / Math.log(base);
          kTex = 't = \\log_{' + num(base, 5) + '}\\left(' + num(razon, 6) + '\\right) = \\dfrac{\\ln ' + num(razon, 6) + '}{\\ln ' + num(base, 5) + '}';
          var tDob = Math.log(2) / Math.log(base);
          extra = 'At this rate, the capital takes ' + S.esc(ntxt(tDob, 2)) + ' years to double, ' +
            'whatever the starting amount: with compound interest the doubling time does not depend on ' + K('C_0') + '.';
        } else if (modelo === 'poblacion') {
          var pp = S.real(v.tasa, -99.999, 1000, 'The growth rate');
          if (Math.abs(pp) < 1e-12) throw Error('With a 0% rate the population stays the same: it never reaches a different amount.');
          var kk = pp / 100;
          base = Math.exp(kk);
          nombreT = 'years'; unidad = 'years';
          h += S.expr('Continuous growth model', 'P(t) = P_0\\,e^{k t}', true);
          h += S.kvs([
            'initial population ' + K('P_0 = ' + num(c0, 2)),
            'final population ' + K('P = ' + num(cf, 2)),
            'continuous rate ' + K('k = ' + num(pp, 3) + '\\,\\% = ' + num(kk, 5)),
            'equivalent annual factor ' + K('e^{k} = ' + num(base, 5))
          ]);
          ecTex = num(cf, 2) + ' = ' + num(c0, 2) + '\\cdot e^{' + num(kk, 5) + 't}';
          despTex = 'e^{' + num(kk, 5) + 't} = \\dfrac{' + num(cf, 2) + '}{' + num(c0, 2) + '} = ' + num(razon, 6);
          t = Math.log(razon) / kk;
          kTex = 't = \\dfrac{\\ln ' + num(razon, 6) + '}{' + num(kk, 5) + '}';
          extra = 'Here the natural logarithm is the obvious shortcut: since the base of the power is ' + K('e') +
            ', taking natural logs brings the exponent straight down with no change of base.';
        } else {
          var TT = S.real(v.semi, undefined, undefined, 'The half-life');
          if (!(TT > 0)) throw Error('The half-life must be a positive time: it is how long the sample takes to halve.');
          base = 0.5;
          nombreT = 'units of time'; unidad = 'units of time (same as half-life)';
          h += S.expr('Decay model', 'N(t) = N_0\\cdot\\left(\\dfrac{1}{2}\\right)^{t/T}', true);
          h += S.kvs([
            'initial amount ' + K('N_0 = ' + num(c0, 3)),
            'final amount ' + K('N = ' + num(cf, 3)),
            'half-life ' + K('T = ' + num(TT, 3)),
            'fraction remaining ' + K('\\dfrac{N}{N_0} = ' + num(razon, 6))
          ]);
          ecTex = num(cf, 3) + ' = ' + num(c0, 3) + '\\cdot\\left(\\dfrac{1}{2}\\right)^{t/' + num(TT, 3) + '}';
          despTex = '\\left(\\dfrac{1}{2}\\right)^{t/' + num(TT, 3) + '} = ' + num(razon, 6);
          t = TT * Math.log(razon) / Math.log(0.5);
          kTex = '\\dfrac{t}{' + num(TT, 3) + '} = \\log_{1/2}\\left(' + num(razon, 6) + '\\right)' +
            ' = \\dfrac{\\ln ' + num(razon, 6) + '}{\\ln 0.5} \\quad\\Longrightarrow\\quad t = ' + num(TT, 3) + '\\cdot\\dfrac{\\ln ' + num(razon, 6) + '}{\\ln 0.5}';
          var nSemi = Math.log(razon) / Math.log(0.5);
          extra = 'The final amount is ' + K('' + num(razon, 6)) + ' times the initial one, that is, ' +
            S.esc(ntxt(nSemi, 3)) + ' half-lives. Notice that this number does not depend on the units: only on the ratio ' + K('N/N_0') + '.';
        }

        /* ---- la cadena de transformaciones ---- */
        h += cadena([
          ['I set up the equation with the data', ecTex],
          ['I isolate the power', despTex, 'eq-clave'],
          ['I take logarithms and solve for the exponent', kTex]
        ]);

        /* ---- resultado ---- */
        if (!Number.isFinite(t)) {
          h += '<p class="ap-warn">With these values the exponent cannot be solved for: check that both amounts are positive and that the rate is not zero.</p>';
          return h;
        }
        h += S.resultado(K('t \\approx ' + num(t, 4)), 'time, in ' + unidad);
        if (t < 0) {
          h += '<p class="ap-warn">The time comes out negative. This is not a calculation error: it means that the final amount ' +
            'is earlier than the initial time in the model, that is, that value was reached ' + S.esc(ntxt(-t, 3)) +
            ' units of time <em>before</em> the instant you took as the origin. In a real problem you must ' +
            'interpret it or discard it, but the equation does not lie.</p>';
        }
        h += '<p class="ap-note">' + extra + '</p>';

        /* ---- comprobación numérica ---- */
        var recalculo;
        if (modelo === 'desint') {
          recalculo = c0 * Math.pow(0.5, t / S.real(v.semi, undefined, undefined, 'The half-life'));
        } else {
          recalculo = c0 * Math.pow(base, t);
        }
        h += S.tabla(['Check', 'Value'], [
          { celdas: [K('t'), K(num(t, 6))] },
          { celdas: ['Amount predicted by the model at that instant', K(num(recalculo, 4))] },
          { celdas: ['Final amount you asked for', K(num(cf, 4))] },
          { celdas: ['Do they match?', Math.abs(recalculo - cf) < 1e-6 * Math.max(1, Math.abs(cf))
            ? S.badge('yes, the rearrangement is correct', 'si') : S.badge('there is a rounding deviation', 'avi')] }
        ]);

        /* ---- gráfica ---- */
        if (v.graf) {
          var tmax = Math.max(1, Math.abs(t) * 1.6);
          var f;
          if (modelo === 'desint') {
            var Tg = S.real(v.semi, undefined, undefined, 'The half-life');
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
              { f: f, col: COL.azul, label: 'model', lx: 640, ly: 70 },
              { f: g, col: COL.naranja, label: 'final amount', lx: 640, ly: 120, dash: true }
            ],
            puntos: [{ x: t, y: cf, col: COL.verde, tex: 't = ' + num(t, 2) }],
            label: 'Graph of the exponential model and of the target amount',
            cap: 'The blue curve is the amount as a function of time; the orange line, the amount you want to reach. ' +
              'The green dot is the solution of the equation: the instant when both coincide.'
          });
        }

        h += '<div class="mx-info"><b>How to translate the problem.</b> In these problems the unknown is almost always ' +
          'in the exponent, so the steps are always the same: I write the model, substitute the data, ' +
          'isolate the power on one side and only then take logarithms. ' +
          'Taking logarithms before isolating the power is the most costly mistake, because ' + K('\\log(a+b)') +
          ' cannot be split.</div>';
        return h;
      }));
  };

  /* ==================================================================
     Registro terminado: aviso al núcleo de que el módulo B está listo
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
