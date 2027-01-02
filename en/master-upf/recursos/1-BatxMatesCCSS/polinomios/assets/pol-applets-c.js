/* =====================================================================
   pol-applets-c.js · Tema 2 «Polinomios y fracciones algebraicas»
   1.º Bachillerato · Matemáticas Aplicadas a las CCSS
   Ruta: 1-BatxMatesCCSS/polinomios/assets/pol-applets-c.js

   MÓDULO C · apartados 6 (factorización), 7 (fracciones algebraicas)
   y 8 (hoja de práctica).

   Claves registradas
     factorizaGuia · detectaNotable · factorComun · mcdMcmPol ·
     signoFactorizado · ecuFactoriza · simplificaFrax · tacharMal ·
     sumaFrax · multiDivFrax · fraxCompleja · entrenaFactoriza ·
     entrenaFrax

   Depende del núcleo window.POL (pol-applets.js). ES5 conservador,
   sin librerías externas y sin módulos.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.POL;
  if (!S) { console.error('[polynomials] missing pol-applets.js'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, T = S.pTex, COL = S.COL, Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Lectura de un polinomio con mensaje de error propio del applet */
  function P(txt, nombre) { return S.parsePol(txt, 'x', nombre || 'the polynomial'); }

  /* Envoltorio de seguridad: ningún applet debe lanzar una excepción
     hacia fuera; los errores se muestran como aviso dentro del panel. */
  function seguro(f) {
    return function (v, ctl, out, api) {
      try { return f(v, ctl, out, api); }
      catch (e) { return '<div class="mx-bad">' + S.esc(e.message) + '</div>'; }
    };
  }

  /* Raíz cuadrada entera exacta de un BigInt (o null si no es exacta) */
  function isqrt(b) {
    if (b < 0n) return null;
    if (b < 2n) return b;
    var x = b, y = (x + 1n) / 2n;
    while (y < x) { x = y; y = (x + b / x) / 2n; }
    return x * x === b ? x : null;
  }
  /* Raíz cúbica entera exacta de un BigInt (o null) */
  function icbrt(b) {
    var neg = b < 0n;
    if (neg) b = -b;
    var r = BigInt(Math.round(Math.cbrt(Number(b))));
    for (var d = -2n; d <= 2n; d++) {
      var c = r + d;
      if (c >= 0n && c * c * c === b) return neg ? -c : c;
    }
    return null;
  }
  /* Raíz cuadrada / cúbica exacta de una fracción (o null) */
  function raizFrac(f) {
    if (f.n < 0n) return null;
    var a = isqrt(f.n), b = isqrt(f.d);
    return (a === null || b === null) ? null : new Frac(a, b);
  }
  function cubicaFrac(f) {
    var a = icbrt(f.n), b = icbrt(f.d);
    return (a === null || b === null) ? null : new Frac(a, b);
  }

  /* Monomio de coeficiente c (Frac) y grado g, en TeX y con paréntesis
     solo cuando hace falta: se usa dentro de las identidades notables. */
  function monTex(c, g) {
    var t = S.pTex(S.pMono(c, g));
    return (c.d === 1n && c.n >= 0n) ? t : '\\left(' + t + '\\right)';
  }

  /* Detección de identidades notables en un polinomio.
     Devuelve una lista de {nombre, izqTex, comenta}. */
  function notablesDe(p) {
    var g = S.pGrado(p), sal = [];
    if (g === 2) {
      var a = p[2], b = p[1], c = p[0];
      var A = raizFrac(a);
      if (A) {
        var Cp = raizFrac(c);
        if (Cp) {
          var dob = new Frac(2).por(A).por(Cp);
          if (b.cmp(dob) === 0) sal.push({
            nombre: 'Square of a sum',
            izqTex: '\\left(' + T(S.pDe([Cp, A])) + '\\right)^{2}',
            comenta: 'The first and last terms are perfect squares and the middle term is exactly twice their product: $a^{2} + 2ab + b^{2} = (a+b)^{2}$.'
          });
          if (b.cmp(dob.opuesto()) === 0) sal.push({
            nombre: 'Square of a difference',
            izqTex: '\\left(' + T(S.pDe([Cp.opuesto(), A])) + '\\right)^{2}',
            comenta: 'The first and last terms are perfect squares and the middle term is twice their product with a minus sign: $a^{2} - 2ab + b^{2} = (a-b)^{2}$.'
          });
        }
        if (b.n === 0n && c.n < 0n) {
          var Cn = raizFrac(c.opuesto());
          if (Cn) sal.push({
            nombre: 'Sum times difference',
            izqTex: '\\left(' + T(S.pDe([Cn, A])) + '\\right)\\left(' + T(S.pDe([Cn.opuesto(), A])) + '\\right)',
            comenta: 'It is a difference of squares: $a^{2} - b^{2} = (a+b)(a-b)$.'
          });
        }
      }
    }
    if (g === 3) {
      var A3 = cubicaFrac(p[3]), B3 = cubicaFrac(p[0]);
      if (A3 && B3) {
        var cand = S.pDe([B3, A3]);
        if (S.pIgual(S.pPot(cand, 3), p)) sal.push({
          nombre: B3.n < 0n ? 'Cube of a difference' : 'Cube of a sum',
          izqTex: '\\left(' + T(cand) + '\\right)^{3}',
          comenta: 'It matches the expansion $(a \\pm b)^{3} = a^{3} \\pm 3a^{2}b + 3ab^{2} \\pm b^{3}$.'
        });
      }
    }
    if (g === 4 && p[3].n === 0n && p[1].n === 0n) {
      sal.push({
        nombre: 'Biquadratic polynomial',
        izqTex: T(S.pDe([p[0], p[2], p[4]])).replace(/x\^\{2\}/g, 'z^{2}').replace(/([^\^])x/g, '$1z'),
        comenta: 'Only even powers appear: with the substitution $z = x^{2}$ it becomes a second-degree polynomial in $z$.'
      });
    }
    return sal;
  }

  /* Discriminante de un polinomio de grado 2 (como Frac) */
  function discri(q) {
    return q[1].por(q[1]).menos(new Frac(4).por(q[2]).por(q[0]));
  }

  /* Lista de raíces reales aproximadas de un factor cuadrático */
  function raicesCuad(q) {
    var D = discri(q).val();
    if (D < 0) return [];
    var a = q[2].val(), b = q[1].val(), r = Math.sqrt(D);
    var x1 = (-b - r) / (2 * a), x2 = (-b + r) / (2 * a);
    return D === 0 ? [x1] : [x1, x2];
  }

  /* Cadena de divisiones por Ruffini que reproduce una factorización */
  function cadenaRuffini(p, F) {
    var actual = S.pCopia(p), pasos = [];
    /* la constante k y el factor x^m salen antes de aplicar Ruffini */
    if (!(F.k.n === 1n && F.k.d === 1n)) actual = S.pEscala(actual, new Frac(F.k.d, F.k.n));
    for (var i = 0; i < (F.xk || 0); i++) actual = actual.slice(1);
    F.lineales.forEach(function (L) {
      for (var m = 0; m < L.mult; m++) {
        var rf = S.ruffini(actual, L.raiz);
        pasos.push({ dividendo: actual, raiz: L.raiz, cociente: rf.cociente });
        actual = rf.cociente;
      }
    });
    return { pasos: pasos, resto: actual };
  }

  /* Etiqueta de una fracción algebraica ya factorizada */
  function fraxFactTex(F) {
    var fn = S.factorizaPol(F.n), fd = S.factorizaPol(F.d);
    return '\\dfrac{' + S.factorizaTexPol(fn) + '}{' + S.factorizaTexPol(fd) + '}';
  }

  function enMayuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }

  /* Lista de restricciones del dominio en TeX */
  function restrTex(lista) {
    if (!lista.length) return 'no real value makes the denominator zero: the domain is all of $\\mathbb{R}$.';
    return 'we must exclude ' + lista.slice().sort(function (a, b) { return a.val() - b.val(); }).map(function (r) {
      return K('x = ' + r.tex(true));
    }).join(', ') + '.';
  }

  /* ==================================================================
     1 · FACTORIZADOR PASO A PASO   (clave factorizaGuia)
     ================================================================== */
  R.factorizaGuia = function (node) {
    S.shell(node, 'Step-by-step factorization',
      'Write the polynomial with <code>^</code> for exponents and without spaces: <code>2x^3-5x+1</code>. ' +
      'It also supports products and powers such as <code>2x(x-1)^2</code>. The applet applies the full strategy ' +
      '(common factor, notable identities, quadratic equation and Ruffini\'s rule with the rational root test) ' +
      'and checks at the end that the product of the factors returns the starting polynomial.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^3-4x^2+5x-2', ancho: '24rem' },
      {
        id: 'modo', type: 'select', label: 'Form of the factors', value: 'normal',
        options: [{ value: 'normal', label: 'with fractional roots' }, { value: 'entera', label: 'with integer coefficients' }]
      },
      {
        type: 'presets', list: [
          { label: 'x³−4x²+5x−2', title: 'Double root x = 1', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; } },
          { label: '3x³−12x', title: 'Common factor and sum times difference', apply: function (c) { c.p.value = '3x^3-12x'; } },
          { label: 'x⁴−16', title: 'Difference of squares twice', apply: function (c) { c.p.value = 'x^4-16'; } },
          { label: '2x²+5x−3', title: 'Trinomial with fractional root', apply: function (c) { c.p.value = '2x^2+5x-3'; c.modo.value = 'entera'; } },
          { label: 'x⁴−5x²+4', title: 'Biquadratic', apply: function (c) { c.p.value = 'x^4-5x^2+4'; } },
          { label: 'x³+x²+x+1', title: 'An irreducible factor remains', apply: function (c) { c.p.value = 'x^3+x^2+x+1'; } },
          { label: 'x⁵−x⁴−2x³', title: 'Factor xᵏ', apply: function (c) { c.p.value = 'x^5-x^4-2x^3'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'the polynomial P(x)');
        if (S.pEsCero(p)) return '<div class="mx-info">The zero polynomial is not factorized: any polynomial divides it.</div>';
        var modo = v.modo === 'entera' ? 'entera' : undefined;
        var F = S.factorizaPol(p);
        var h = S.expr('Starting Polynomial', T(p));
        var n = 0;

        /* paso 1 · factor común numérico y factor x^k */
        n++;
        var t1 = '';
        if (!(F.k.n === 1n && F.k.d === 1n) || F.xk) {
          var piezas = [];
          if (!(F.k.n === 1n && F.k.d === 1n)) piezas.push('the numerical factor ' + K(F.k.tex(true)));
          if (F.xk) piezas.push('the factor ' + K(S.potTex('x', F.xk)) + ' (the constant term is 0)');
          t1 = 'We take out the common factor: ' + piezas.join(' and ') + '.';
        } else {
          t1 = 'There is no common factor: the coefficients have no common divisor (other than 1) and the constant term is not 0.';
        }
        h += S.paso(n, t1);

        /* paso 2 · identidades notables */
        n++;
        var nots = notablesDe(p);
        h += S.paso(n, nots.length
          ? 'You recognize a notable identity: <b>' + nots[0].nombre + '</b>, ' + KD(T(p) + ' = ' + nots[0].izqTex) +
          nots[0].comenta
          : 'No notable identity fits directly with this polynomial, so we continue with the roots.');

        /* paso 3 · criterio de la raíz racional */
        n++;
        var cand = S.candidatosRaiz(p);
        h += S.paso(n, 'Rational root test: in every rational root $\\frac{p}{q}$, $p$ is a divisor of the constant term ' +
          'and $q$ is a divisor of the leading coefficient. Candidates: ' +
          S.kvs(cand.slice(0, 24).map(function (c) { return K(c.tex(true)); })) +
          (cand.length > 24 ? '<p class="ap-note">(only the first 24 are shown)</p>' : ''));

        /* paso 4 · cadena de Ruffini */
        var ch = cadenaRuffini(p, F);
        ch.pasos.forEach(function (pa) {
          n++;
          h += S.paso(n, 'Since ' + K('P\\left(' + pa.raiz.tex(true) + '\\right) = 0') + ', the binomial ' +
            K(S.factorLinTex(pa.raiz)) + ' divides the polynomial. We divide using Ruffini\'s rule:' +
            S.ruffiniHTML(pa.dividendo, pa.raiz, { cap: 'The remainder is 0, so the division is exact and the quotient is ' + K(T(pa.cociente)) + '.' }));
        });

        /* paso 5 · lo que queda */
        n++;
        if (F.cuads.length > 1 || (F.cuads.length && F.cuads[0].mult > 1)) {
          h += S.paso(n, 'A degree-4 factor with no rational roots remains, but it is biquadratic: the substitution $z=x^{2}$ splits it into ' +
            K(F.cuads.map(function (C) { return S.potTex('(' + T(C.poly) + ')', C.mult); }).join('')) + '.');
        } else if (F.cuads.length) {
          var q = F.cuads[0].poly;
          if (S.pGrado(q) === 2) {
            var D = discri(q);
            h += S.paso(n, 'The second-degree factor remains ' + K(T(q)) + '. Its discriminant is ' +
              K('\\Delta = b^{2}-4ac = ' + D.tex(true)) + ', which is ' + (D.val() < 0 ? 'negative' : 'non-negative') + ': ' +
              (D.val() < 0
                ? 'has no real roots, so it is <b>irreducible</b> and we leave it as it is.'
                : 'its roots are not rational, so over the rationals the factor is left unfactorized.'));
          } else {
            h += S.paso(n, 'The factor that remains is ' + K(T(q)) + ', which has no rational roots: ' +
              'with the tools of this course it is left unfactorized.');
          }
        } else {
          h += S.paso(n, 'There is nothing left to factorize: all the factors have degree 1.');
        }

        /* resultado y comprobación */
        h += S.expr('Factorization', T(p) + ' = ' + S.factorizaTexPol(F, 'x', modo));
        var ok = S.pIgual(S.factorRehacer(F), p);
        h += '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' +
          S.badge(ok ? 'identity checked' : 'check your data', ok ? 'si' : 'no') +
          ' Multiplying all the factors again gives back ' + K(T(S.factorRehacer(F))) + '.</div>';

        var filas = [];
        if (F.xk) filas.push([K('x'), String(F.xk), K('x = 0')]);
        F.lineales.forEach(function (L) {
          filas.push([K(S.factorLinTex(L.raiz)), String(L.mult), K('x = ' + L.raiz.tex(true))]);
        });
        F.cuads.forEach(function (C) { filas.push([K('(' + T(C.poly) + ')'), String(C.mult), 'without a rational root']); });
        if (filas.length) h += S.tabla(['Factor', 'Multiplicity', 'Associated root'], filas);
        return h;
      }));
  };

  /* ==================================================================
     2 · DETECTOR DE IDENTIDADES NOTABLES   (clave detectaNotable)
     ================================================================== */
  R.detectaNotable = function (node) {
    S.shell(node, 'Algebraic identity detector',
      'Write an expanded polynomial, with <code>^</code> for exponents: <code>4x^2+12x+9</code>. ' +
      'The applet checks whether it is the expansion of a square, a cube or a sum times difference ' +
      'or whether it is biquadratic, and verifies the equality by multiplying.',
      [{ id: 'p', type: 'text', label: 'Polynomial', value: '4x^2+12x+9', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '4x²+12x+9', title: 'Square of a sum', apply: function (c) { c.p.value = '4x^2+12x+9'; } },
          { label: 'x²−6x+9', title: 'Square of a difference', apply: function (c) { c.p.value = 'x^2-6x+9'; } },
          { label: '9x²−4', title: 'Sum times difference', apply: function (c) { c.p.value = '9x^2-4'; } },
          { label: 'x³+3x²+3x+1', title: 'Cube of a sum', apply: function (c) { c.p.value = 'x^3+3x^2+3x+1'; } },
          { label: '8x³−12x²+6x−1', title: 'Cube of a difference', apply: function (c) { c.p.value = '8x^3-12x^2+6x-1'; } },
          { label: 'x⁴−13x²+36', title: 'Biquadratic', apply: function (c) { c.p.value = 'x^4-13x^2+36'; } },
          { label: 'x²+5x+9', title: 'No identity', apply: function (c) { c.p.value = 'x^2+5x+9'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'the polynomial');
        var lista = notablesDe(p);
        var h = S.expr('Polynomial', T(p));
        if (!lista.length) {
          h += '<div class="mx-info">' + S.badge('no notable identity', 'no') +
            ' This polynomial is not the expansion of a square or a cube, and it is not biquadratic either. ' +
            'To factorize it you have to look for roots (quadratic equation or Ruffini\'s rule).</div>';
        }
        lista.forEach(function (it, i) {
          h += S.paso(i + 1, '<b>' + it.nombre + '</b><br>' + KD(T(p) + ' = ' + it.izqTex) + it.comenta);
        });
        h += S.tabla(['Identity', 'Expansion'], [
          [K('(a+b)^{2}'), K('a^{2} + 2ab + b^{2}')],
          [K('(a-b)^{2}'), K('a^{2} - 2ab + b^{2}')],
          [K('(a+b)(a-b)'), K('a^{2} - b^{2}')],
          [K('(a+b)^{3}'), K('a^{3} + 3a^{2}b + 3ab^{2} + b^{3}')],
          [K('(a-b)^{3}'), K('a^{3} - 3a^{2}b + 3ab^{2} - b^{3}')]
        ]);
        var F = S.factorizaPol(p);
        h += '<p class="ap-note">Complete factorization over the rationals: ' +
          K(T(p) + ' = ' + S.factorizaTexPol(F)) + '.</p>';
        return h;
      }));
  };

  /* ==================================================================
     3 · FACTOR COMÚN GUIADO   (clave factorComun)
     ================================================================== */
  R.factorComun = function (node) {
    S.shell(node, 'Guided common factor',
      'Write the polynomial with <code>^</code> for the exponents: <code>12x^3-16x^2+4x</code>. ' +
      'The applet finds the greatest common factor (number and power of $x$), takes it out and checks the result ' +
      'by multiplying again.',
      [{ id: 'p', type: 'text', label: 'Polynomial', value: '12x^3-16x^2+4x', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '12x³−16x²+4x', title: 'Common factor 4x', apply: function (c) { c.p.value = '12x^3-16x^2+4x'; } },
          { label: '6x⁵+8x⁴−12x³', title: 'Common factor 2x³', apply: function (c) { c.p.value = '6x^5+8x^4-12x^3'; } },
          { label: '−15x⁶−6x⁴+9x²', title: 'Sign of the common factor', apply: function (c) { c.p.value = '-15x^6-6x^4+9x^2'; } },
          { label: '3x²+5x+7', title: 'No common factor', apply: function (c) { c.p.value = '3x^2+5x+7'; } },
          { label: 'x/2+x^2', title: 'Fractional coefficients', apply: function (c) { c.p.value = 'x/2+x^2'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'the polynomial');
        if (S.pEsCero(p)) return '<div class="mx-info">The zero polynomial has no useful common factor.</div>';
        /* menor grado presente */
        var m = 0;
        while (m < p.length && p[m].n === 0n) m++;
        /* contenido entero de los coeficientes */
        var e = S.pEntero(p);
        var k = new Frac(e.contenido, 1).entre(e.factor);
        if (S.pLider(p).n < 0n) k = k.opuesto();
        var comun = S.pEscala(S.pMono(new Frac(1), m), k);
        var resto = S.pDiv(p, comun).q;
        var h = S.expr('Polynomial', T(p));
        var filas = [];
        for (var i = p.length - 1; i >= 0; i--) {
          if (p[i].n === 0n) continue;
          filas.push([K(T(S.pMono(p[i], i))), K(p[i].tex(true)), String(i)]);
        }
        h += S.tabla(['Term', 'Coefficient', 'Degree'], filas);
        if ((k.n === 1n && k.d === 1n && m === 0)) {
          h += '<div class="mx-info">' + S.badge('no common factor', 'no') +
            ' The coefficients have no common divisor other than 1 and the constant term is not zero: ' +
            'no common factor can be taken out. Try the notable identities or Ruffini\'s rule.</div>';
          return h;
        }
        h += S.paso(1, 'Greatest common divisor of the coefficients (with the sign of the leading term): ' + K(k.tex(true)) + '.');
        h += S.paso(2, m ? 'Smallest exponent of $x$ present in all the terms: ' + K(String(m)) +
          ', so we can take out ' + K(S.potTex('x', m)) + '.'
          : 'The constant term is not zero, so no power of $x$ can be taken out.');
        h += S.paso(3, 'We divide each term by the common factor ' + K(T(comun)) + '.');
        h += S.expr('Result', T(p) + ' = ' + S.pTexPar(comun) + '\\left(' + T(resto) + '\\right)');
        var ok = S.pIgual(S.pMult(comun, resto), p);
        h += '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + S.badge(ok ? 'checked' : 'check it', ok ? 'si' : 'no') +
          ' Expanding the brackets gives back ' + K(T(S.pMult(comun, resto))) + '.</div>';
        return h;
      }));
  };

  /* ==================================================================
     4 · m.c.d. Y m.c.m. DE DOS POLINOMIOS   (clave mcdMcmPol)
     ================================================================== */
  R.mcdMcmPol = function (node) {
    S.shell(node, 'GCD and LCM of two polynomials',
      'Write the two polynomials with <code>^</code> for exponents, for example <code>x^2-1</code> and ' +
      '<code>x^2+2x+1</code>. The applet factorizes them and places the common and non-common factors in a table ' +
      'with their exponents: the GCD takes the common factors with the smallest exponent and the LCM takes all the factors with the greatest one.',
      [{ id: 'a', type: 'text', label: 'Polynomial P(x)', value: 'x^3-3x+2', ancho: '20rem' },
      { id: 'b', type: 'text', label: 'Polynomial Q(x)', value: '2x^2-2', ancho: '20rem' },
      {
        type: 'presets', list: [
          { label: 'x³−3x+2 and 2x²−2', title: 'Repeated factor', apply: function (c) { c.a.value = 'x^3-3x+2'; c.b.value = '2x^2-2'; } },
          { label: 'x²−1 and x²+2x+1', title: 'They share (x+1)', apply: function (c) { c.a.value = 'x^2-1'; c.b.value = 'x^2+2x+1'; } },
          { label: 'x³+x² and x³+2x²+x', title: 'Common factor x', apply: function (c) { c.a.value = 'x^3+x^2'; c.b.value = 'x^3+2x^2+x'; } },
          { label: 'x³+2x²+2x+1 and x³−1', title: 'They share an irreducible factor', apply: function (c) { c.a.value = 'x^3+2x^2+2x+1'; c.b.value = 'x^3-1'; } },
          { label: 'x²−4x+4 and x³−4x', title: 'Different multiplicities', apply: function (c) { c.a.value = 'x^2-4x+4'; c.b.value = 'x^3-4x'; } },
          { label: 'x²+x+1 and x−2', title: 'Coprime', apply: function (c) { c.a.value = 'x^2+x+1'; c.b.value = 'x-2'; } }
        ]
      }],
      seguro(function (v) {
        var A = P(v.a, 'the polynomial P(x)'), B = P(v.b, 'the polynomial Q(x)');
        if (S.pEsCero(A) || S.pEsCero(B)) return '<div class="mx-info">Both polynomials must be different from the zero polynomial.</div>';
        var FA = S.factorizaPol(A), FB = S.factorizaPol(B);
        var LA = S.factoresLista(A), LB = S.factoresLista(B);
        var h = S.expr('P(x)', T(A) + ' = ' + S.factorizaTexPol(FA));
        h += S.expr('Q(x)', T(B) + ' = ' + S.factorizaTexPol(FB));

        var mapa = {}, orden = [];
        function anota(L, campo) {
          L.factores.forEach(function (f) {
            if (!mapa[f.clave]) { mapa[f.clave] = { tex: S.pTexPar(f.poly), a: 0, b: 0 }; orden.push(f.clave); }
            mapa[f.clave][campo] = f.mult;
          });
        }
        anota(LA, 'a'); anota(LB, 'b');
        var filas = orden.map(function (c) {
          var f = mapa[c];
          var comun = f.a > 0 && f.b > 0;
          return {
            clase: comun ? 'ap-ok-row' : '',
            celdas: [K(f.tex), f.a ? String(f.a) : '—', f.b ? String(f.b) : '—',
            comun ? String(Math.min(f.a, f.b)) : '—', String(Math.max(f.a, f.b)),
            comun ? S.badge('common', 'si') : S.badge('not common', 'info')]
          };
        });
        h += S.tabla(['Irreducible factor', 'exponent in P', 'exponent in Q', 'in the M.C.D.', 'in the M.C.M.', ''], filas);

        var D = S.mcdPol(A, B), M = S.mcmPol(A, B);
        h += S.expr('m.c.d.', '\\text{GCD}\\left(P,Q\\right) = ' + S.factorizaTexPol(S.factorizaPol(D)));
        h += S.expr('m.c.m.', '\\text{LCM}\\left(P,Q\\right) = ' + S.factorizaTexPol(S.factorizaPol(M)));
        if (S.pGrado(D) === 0) h += '<div class="mx-info">The GCD is a constant: the two polynomials are <b>coprime</b>.</div>';

        /* comprobación de la relación mcd · mcm = P · Q (salvo constante) */
        var izq = S.pMult(D, M), der = S.pMult(A, B);
        var kk = S.pLider(der).entre(S.pLider(izq));
        var ok = S.pIgual(S.pEscala(izq, kk), der);
        h += '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + S.badge(ok ? 'relation verified' : 'check it', ok ? 'si' : 'no') +
          ' The following holds ' + K('\\text{GCD} \\cdot \\text{LCM} = ' + (kk.n === 1n && kk.d === 1n ? '' : kk.tex(true) + '\\,') +
          '\\text{ times } P \\cdot Q') +
          ' (the constant appears because the GCD and LCM of polynomials are only defined up to a numerical factor).</div>';
        h += '<p class="ap-note">Direct application: the LCM of the denominators is the common denominator used ' +
          'when adding algebraic fractions; the GCD of numerator and denominator is what cancels when simplifying.</p>';
        return h;
      }));
  };

  /* ==================================================================
     5 · SIGNO DE UN POLINOMIO FACTORIZADO   (clave signoFactorizado)
     ================================================================== */
  R.signoFactorizado = function (node) {
    S.shell(node, 'Sign of a factorized polynomial',
      'Write the polynomial, for example <code>x^3-4x^2+5x-2</code> or <code>(x+2)(x-1)^2</code>. ' +
      'The applet factorizes it, marks its real roots on the number line and colors each interval according to the sign ' +
      'of the product of the factors: green if $P(x)>0$ and red if $P(x)<0$.',
      [{ id: 'p', type: 'text', label: 'Polynomial P(x)', value: 'x^3-x', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x³−x', title: 'Three simple roots', apply: function (c) { c.p.value = 'x^3-x'; } },
          { label: '(x+2)(x−1)²', title: 'Double root: does not change sign', apply: function (c) { c.p.value = '(x+2)(x-1)^2'; } },
          { label: 'x²+1', title: 'Always positive', apply: function (c) { c.p.value = 'x^2+1'; } },
          { label: '−x²+4', title: 'Negative leading coefficient', apply: function (c) { c.p.value = '-x^2+4'; } },
          { label: 'x²−2', title: 'Irrational roots', apply: function (c) { c.p.value = 'x^2-2'; } },
          { label: 'x⁴−5x²+4', title: 'Four roots', apply: function (c) { c.p.value = 'x^4-5x^2+4'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'the polynomial P(x)');
        if (S.pEsCero(p) || S.pGrado(p) === 0)
          return '<div class="mx-info">Write a polynomial of degree 1 or higher: a constant has the same sign throughout the line.</div>';
        var F = S.factorizaPol(p);
        var raices = S.raicesDe(p).map(function (r) {
          return { x: r.val(), tex: r.tex(true), mult: S.multiplicidad(p, r.val()) };
        });

        var h = S.expr('Factorization', T(p) + ' = ' + S.factorizaTexPol(F));

        var min, max;
        if (!raices.length) { min = -3; max = 3; }
        else {
          min = raices[0].x - 2; max = raices[raices.length - 1].x + 2;
          if (max - min < 4) { var c0 = (min + max) / 2; min = c0 - 2; max = c0 + 2; }
        }
        var cortes = [min].concat(raices.map(function (r) { return r.x; })).concat([max]);
        var tramos = [], filas = [];
        for (var i = 0; i < cortes.length - 1; i++) {
          var a = cortes[i], b = cortes[i + 1];
          if (b - a < 1e-9) continue;
          var med = (a + b) / 2;
          var val = S.pEvalNum(p, med);
          var pos = val > 0;
          tramos.push({ a: a, b: b, col: pos ? 'rgba(46,125,50,.26)' : 'rgba(198,40,40,.24)', alto: 22 });
          filas.push([
            K('\\left(' + (i === 0 ? '-\\infty' : raices[i - 1].tex) + ',\\; ' + (i === cortes.length - 2 ? '+\\infty' : raices[i].tex) + '\\right)'),
            K('P\\left(' + S.kf(med, 2) + '\\right) = ' + S.kf(val, 3)),
            pos ? S.badge('P(x) > 0', 'si') : S.badge('P(x) < 0', 'no')
          ]);
        }
        h += S.rectaReal({
          min: min, max: max, W: 1000, H: 300,
          paso: Math.max(1, Math.round((max - min) / 10)),
          dec: 0,
          titulo: 'Sign of P(x) on the number line',
          tramos: tramos,
          puntos: raices.map(function (r) { return { x: r.x, tex: 'x = ' + r.tex, hueco: false, col: COL.azulOsc }; }),
          label: 'Number line with the roots and the sign of each interval',
          cap: 'Green: the polynomial is positive. Red: it is negative. The blue dots are the roots, where it equals 0.'
        });
        h += S.leyenda([['rgba(46,125,50,.6)', 'intervals where $P(x)>0$'], ['rgba(198,40,40,.6)', 'intervals where $P(x)<0$']]);
        h += S.tabla(['Interval', 'Test value', 'Sign'], filas);
        var multiples = raices.filter(function (r) { return r.mult > 1; });
        h += '<p class="ap-note">' + (multiples.length
          ? 'Roots of even multiplicity do not change the sign (here ' +
          multiples.map(function (r) { return K('x = ' + r.tex) + ' with multiplicity ' + r.mult; }).join(', ') +
          '): the polynomial touches the axis and goes back on the same side.'
          : 'All the roots are simple, so the sign changes as you go through each of them.') + '</p>';
        return h;
      }));
  };

  /* ==================================================================
     6 · ECUACIONES POLINÓMICAS POR FACTORIZACIÓN   (clave ecuFactoriza)
     ================================================================== */
  R.ecuFactoriza = function (node) {
    S.shell(node, 'Solve equations by factoring',
      'Write the polynomial on the left-hand side of the equation $P(x)=0$, for example <code>x^3-4x^2+x+6</code>. ' +
      'The applet factorizes, applies the zero product property and checks each solution by substituting.',
      [{ id: 'p', type: 'text', label: 'P(x) in P(x) = 0', value: 'x^3-4x^2+x+6', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x³−4x²+x+6 = 0', title: 'Three integer solutions', apply: function (c) { c.p.value = 'x^3-4x^2+x+6'; } },
          { label: 'x⁴−5x²+4 = 0', title: 'Biquadratic', apply: function (c) { c.p.value = 'x^4-5x^2+4'; } },
          { label: '2x³−3x²−2x+3 = 0', title: 'With a fractional solution', apply: function (c) { c.p.value = '2x^3-3x^2-2x+3'; } },
          { label: 'x³+x²+x+1 = 0', title: 'Only one real solution', apply: function (c) { c.p.value = 'x^3+x^2+x+1'; } },
          { label: 'x³−2x²−4x+8 = 0', title: 'Double solution', apply: function (c) { c.p.value = 'x^3-2x^2-4x+8'; } },
          { label: 'x²−2 = 0', title: 'Irrational solutions', apply: function (c) { c.p.value = 'x^2-2'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'the polynomial P(x)');
        if (S.pEsCero(p)) return '<div class="mx-info">The equation $0=0$ is satisfied by any number: it is not interesting.</div>';
        if (S.pGrado(p) === 0) return '<div class="mx-info">The equation ' + K(T(p) + ' = 0') + ' has no solution: the left-hand side is a non-zero constant.</div>';
        var F = S.factorizaPol(p);
        var h = S.expr('Equation', T(p) + ' = 0');
        h += S.paso(1, 'The polynomial is factored: ' + KD(T(p) + ' = ' + S.factorizaTexPol(F)));
        h += S.paso(2, 'Zero product property: a product is zero if and only if at least one of its factors is zero. ' +
          'Each factor of degree 1 gives one solution; the numerical factor is never zero.');
        var filas = [];
        if (F.xk) filas.push([K(S.potTex('x', F.xk) + ' = 0'), K('x = 0'), String(F.xk)]);
        F.lineales.forEach(function (L) {
          filas.push([K(S.factorLinTex(L.raiz) + ' = 0'), K('x = ' + L.raiz.tex(true)), String(L.mult)]);
        });
        F.cuads.forEach(function (C) {
          if (S.pGrado(C.poly) === 2) {
            var D = discri(C.poly);
            if (D.val() < 0) filas.push([K(T(C.poly) + ' = 0'), 'with no real solution ($\\Delta = ' + D.tex(true) + ' < 0$)', '—']);
            else {
              var rr = raicesCuad(C.poly);
              filas.push([K(T(C.poly) + ' = 0'),
              rr.map(function (r) { return K('x \\approx ' + S.kf(r, 4)); }).join(' and '), String(C.mult)]);
            }
          } else {
            filas.push([K(T(C.poly) + ' = 0'), 'it cannot be solved with the techniques of this course', '—']);
          }
        });
        h += S.tabla(['Factor equal to zero', 'Solution', 'Multiplicity'], filas);
        var comp = [];
        if (F.xk) comp.push({ r: new Frac(0), mult: F.xk });
        F.lineales.forEach(function (L) { comp.push({ r: L.raiz, mult: L.mult }); });
        if (comp.length) {
          h += S.tabla(['Rational solution', 'Check: P(x)'], comp.map(function (c) {
            var val = S.pEval(p, c.r).valor;
            return [K('x = ' + c.r.tex(true)),
            K('P\\left(' + c.r.tex(true) + '\\right) = ' + val.tex(true)) + ' ' + S.badge(val.n === 0n ? 'is zero' : 'is not zero', val.n === 0n ? 'si' : 'no')];
          }));
          h += S.expr('Rational solutions', 'x = ' + comp.map(function (c) { return c.r.tex(true); }).join(',\\quad x = '));
        } else {
          h += '<div class="mx-info">This equation has no rational solutions: the rational root test rules out all the candidates.</div>';
        }
        h += '<p class="ap-note">Remember that the number of real solutions, counted with their multiplicity, never exceeds the degree: ' +
          'here the degree is ' + K(String(S.pGrado(p))) + '.</p>';
        return h;
      }));
  };

  /* ==================================================================
     7 · SIMPLIFICADOR DE FRACCIONES ALGEBRAICAS   (clave simplificaFrax)
     ================================================================== */
  R.simplificaFrax = function (node) {
    S.shell(node, 'Simplify algebraic fractions',
      'Write the numerator and denominator separately, with <code>^</code> for exponents: ' +
      'numerator <code>x^2-1</code> and denominator <code>x^2+2x+1</code>. The applet factorizes both, ' +
      'cancels the greatest common divisor and highlights the values excluded from the domain.',
      [{ id: 'n', type: 'text', label: 'Numerator', value: 'x^3-5x^2+7x-3', ancho: '20rem' },
      { id: 'd', type: 'text', label: 'Denominator', value: 'x^3-2x^2-5x+6', ancho: '20rem' },
      {
        type: 'presets', list: [
          { label: '(x³−5x²+7x−3)/(x³−2x²−5x+6)', title: 'Two factors are canceled', apply: function (c) { c.n.value = 'x^3-5x^2+7x-3'; c.d.value = 'x^3-2x^2-5x+6'; } },
          { label: '(x²−1)/(x²+2x+1)', title: 'Classic', apply: function (c) { c.n.value = 'x^2-1'; c.d.value = 'x^2+2x+1'; } },
          { label: '(x²−4)/(x²−4x+4)', title: 'Difference of squares', apply: function (c) { c.n.value = 'x^2-4'; c.d.value = 'x^2-4x+4'; } },
          { label: '(2x²+4x)/(2x−4)', title: 'Common factor', apply: function (c) { c.n.value = '2x^2+4x'; c.d.value = '2x-4'; } },
          { label: '(x⁴−1)/(x²+1)', title: 'An irreducible factor cancels', apply: function (c) { c.n.value = 'x^4-1'; c.d.value = 'x^2+1'; } },
          { label: '(x+2)/(x²+3)', title: 'Already irreducible', apply: function (c) { c.n.value = 'x+2'; c.d.value = 'x^2+3'; } }
        ]
      }],
      seguro(function (v) {
        var n = P(v.n, 'the numerator'), d = P(v.d, 'the denominator');
        if (S.pEsCero(d)) return '<div class="mx-info">The denominator cannot be the zero polynomial: the fraction does not exist.</div>';
        var Fx = new S.Frax(n, d);
        var res = S.fraxSimplifica(Fx);
        var h = S.expr('Starting fraction', Fx.tex());
        h += S.paso(1, 'The numerator and denominator are factored:' + KD(Fx.tex() + ' = ' + fraxFactTex(Fx)));
        h += S.paso(2, 'Values that make the denominator zero (they must be excluded <b>before</b> simplifying): ' +
          restrTex(res.restricciones));
        h += S.paso(3, res.simplificable
          ? 'The greatest common divisor of numerator and denominator is ' + K(S.pTexPar(res.comun)) +
          '. We divide the numerator and the denominator by that common factor.'
          : 'The GCD of numerator and denominator is a constant: the fraction is already fully simplified.');
        h += S.expr('Simplified fraction', Fx.tex() + ' = ' + res.frax.tex());
        var nuevas = S.raicesDe(res.frax.d);
        var lista = function (rs) { return rs.map(function (r) { return K('x = ' + r.tex(true)); }).join(', '); };
        h += '<div class="ap-card"><b>Domain.</b> ' + (!res.restricciones.length
          ? 'No real value makes the denominator zero: both fractions are defined on all of $\\mathbb{R}$.'
          : 'The original fraction is not defined at ' + lista(res.restricciones) + '. ' +
            (nuevas.length ? 'The simplified fraction is only undefined at ' + lista(nuevas)
              : 'The simplified fraction is defined on all of $\\mathbb{R}$') +
            ', but the two expressions are equal <b>only</b> where both are defined: the canceled values remain outside the domain.') + '</div>';
        if (S.pGrado(res.frax.d) === 0) h += '<div class="mx-info">After simplifying, the denominator is a constant: the fraction is actually a polynomial (except at the excluded points).</div>';
        return h;
      }));
  };

  /* ==================================================================
     8 · TACHAR MAL FRENTE A SIMPLIFICAR BIEN   (clave tacharMal)
     ================================================================== */
  R.tacharMal = function (node) {
    S.shell(node, 'Wrong canceling versus correct simplification',
      'The most common error with algebraic fractions is to cross out <b>terms of a sum</b> instead of <b>factors</b>. ' +
      'Write numerator and denominator (e.g. <code>x^2+3</code> and <code>x+3</code>) and a test value; ' +
      'the applet does the wrong cancellation and the correct simplification, and compares the numerical results.',
      [{ id: 'n', type: 'text', label: 'Numerator', value: 'x^2+3', ancho: '18rem' },
      { id: 'd', type: 'text', label: 'Denominator', value: 'x+3', ancho: '18rem' },
      { id: 'x0', type: 'number', label: 'Test value x', value: 2, min: -20, max: 20 },
      {
        type: 'presets', list: [
          { label: '(x²+3)/(x+3)', title: 'Canceling the 3 is a mistake', apply: function (c) { c.n.value = 'x^2+3'; c.d.value = 'x+3'; c.x0.value = 2; } },
          { label: '(x²+2x)/(x²−4)', title: 'There are common factors here', apply: function (c) { c.n.value = 'x^2+2x'; c.d.value = 'x^2-4'; c.x0.value = 3; } },
          { label: '(2x+6)/(x+6)', title: 'The 6 cannot be canceled', apply: function (c) { c.n.value = '2x+6'; c.d.value = 'x+6'; c.x0.value = 1; } },
          { label: '(x²−1)/(x−1)', title: 'Correct simplification', apply: function (c) { c.n.value = 'x^2-1'; c.d.value = 'x-1'; c.x0.value = 4; } },
          { label: '(x³+x)/(x²+x)', title: 'Common factor x', apply: function (c) { c.n.value = 'x^3+x'; c.d.value = 'x^2+x'; c.x0.value = 2; } }
        ]
      }],
      seguro(function (v) {
        var n = P(v.n, 'the numerator'), d = P(v.d, 'the denominator');
        if (S.pEsCero(d)) return '<div class="mx-info">The denominator cannot be the zero polynomial.</div>';
        var x0 = S.entero(v.x0, -20, 20, 'The test value');
        var Fx = new S.Frax(n, d);
        var h = S.expr('Fraction', Fx.tex());

        /* tachado incorrecto: buscar un término del mismo grado en los dos */
        var grado = -1;
        for (var i = 0; i < Math.min(n.length, d.length); i++) {
          if (n[i].n !== 0n && d[i].n !== 0n && n[i].cmp(d[i]) === 0) { grado = i; break; }
        }
        if (grado < 0) {
          for (var j = 0; j < Math.min(n.length, d.length); j++) {
            if (n[j].n !== 0n && d[j].n !== 0n) { grado = j; break; }
          }
        }
        var res = S.fraxSimplifica(Fx);
        if (grado >= 0) {
          var n2 = S.pCopia(n), d2 = S.pCopia(d);
          n2[grado] = new Frac(0); d2[grado] = new Frac(0);
          n2 = S.pRecorta(n2); d2 = S.pRecorta(d2);
          var termino = T(S.pMono(n[grado], grado));
          var malTex = S.pEsCero(d2) ? null : '\\dfrac{' + T(n2) + '}{' + T(d2) + '}';
          h += '<div class="ap-card ap-card-ko"><span class="ap-card-tit">What can\'t be done</span>' +
            'Canceling the term ' + K(termino) + ' top and bottom: ' +
            (malTex ? KD(Fx.tex() + ' \\ne ' + malTex) : KD(Fx.tex() + ' \\ne \\text{(the denominator would be zero)}')) +
            'The terms of a sum are <b>not</b> canceled. Only the factors of a product are canceled, because canceling means ' +
            'dividing the numerator and denominator by the same polynomial, and when you divide a sum you must divide <b>all</b> its terms, not delete just one.</div>';
          var vn = S.pEvalNum(n, x0), vd = S.pEvalNum(d, x0);
          var filas = [];
          if (vd !== 0) {
            filas.push(['original expression', K('\\dfrac{' + S.kf(vn, 3) + '}{' + S.kf(vd, 3) + '} = ' + S.kf(vn / vd, 4))]);
            if (malTex) {
              var wn = S.pEvalNum(n2, x0), wd = S.pEvalNum(d2, x0);
              filas.push(['after the wrong strikeout', wd === 0 ? 'cannot be evaluated' : K('\\dfrac{' + S.kf(wn, 3) + '}{' + S.kf(wd, 3) + '} = ' + S.kf(wn / wd, 4))]);
            }
            var sn = S.pEvalNum(res.frax.n, x0), sd = S.pEvalNum(res.frax.d, x0);
            filas.push(['after simplifying well', sd === 0 ? 'cannot be evaluated' : K('\\dfrac{' + S.kf(sn, 3) + '}{' + S.kf(sd, 3) + '} = ' + S.kf(sn / sd, 4))]);
            h += S.tabla(['Expression evaluated in x = ' + S.etq(x0, 0), 'Value'], filas);
          } else {
            h += '<div class="mx-info">At ' + K('x = ' + S.kf(x0, 0)) + ' the denominator is zero: choose another test value to compare.</div>';
          }
        }
        h += '<div class="ap-card ap-card-ok"><span class="ap-card-tit">What can be done</span>' +
          'Factorize and cancel common factors:' + KD(Fx.tex() + ' = ' + fraxFactTex(Fx) + ' = ' + res.frax.tex()) +
          (res.simplificable
            ? 'The canceled common factor is ' + K(S.pTexPar(res.comun)) + '.'
            : 'Here numerator and denominator have no common factor: the fraction was already simplified, ' +
            'and so any “crossing out” would have been a mistake.') +
          '<br>Domain restrictions: ' + restrTex(res.restricciones) + '</div>';
        return h;
      }));
  };

  /* ==================================================================
     9 · SUMA Y RESTA DE FRACCIONES ALGEBRAICAS   (clave sumaFrax)
     ================================================================== */
  R.sumaFrax = function (node) {
    S.shell(node, 'Add and subtract algebraic fractions',
      'Write the four polynomials (two numerators and two denominators), for example <code>1</code>, ' +
      '<code>x-1</code>, <code>1</code>, <code>x+1</code>. The applet calculates the LCM of the denominators, ' +
      'it expands each fraction, adds or subtracts the numerators and simplifies the result.',
      [{ id: 'n1', type: 'text', label: 'Numerator 1', value: 'x+3', ancho: '14rem' },
      { id: 'd1', type: 'text', label: 'Denominator 1', value: 'x^2-1', ancho: '14rem' },
      { id: 'op', type: 'select', label: 'Operation', value: '+', options: [{ value: '+', label: 'add' }, { value: '-', label: 'subtract' }] },
      { id: 'n2', type: 'text', label: 'Numerator 2', value: '2x-5', ancho: '14rem' },
      { id: 'd2', type: 'text', label: 'Denominator 2', value: 'x+1', ancho: '14rem' },
      {
        type: 'presets', list: [
          { label: '(x+3)/(x²−1) + (2x−5)/(x+1)', title: 'The m.c.m. is x²−1', apply: function (c) { c.n1.value = 'x+3'; c.d1.value = 'x^2-1'; c.n2.value = '2x-5'; c.d2.value = 'x+1'; c.op.value = '+'; } },
          { label: '1/(x−1) + 1/(x+1)', title: 'Coprime denominators', apply: function (c) { c.n1.value = '1'; c.d1.value = 'x-1'; c.n2.value = '1'; c.d2.value = 'x+1'; c.op.value = '+'; } },
          { label: '(x²−4x+4)/(x²−4) − 6x/(x+2)', title: 'Subtraction with factorization', apply: function (c) { c.n1.value = 'x^2-4x+4'; c.d1.value = 'x^2-4'; c.n2.value = '6x'; c.d2.value = 'x+2'; c.op.value = '-'; } },
          { label: '(3x−2)/(x²+x) + 4/(x²−1)', title: 'LCM with three factors', apply: function (c) { c.n1.value = '3x-2'; c.d1.value = 'x^2+x'; c.n2.value = '4'; c.d2.value = 'x^2-1'; c.op.value = '+'; } },
          { label: '2x/(x+1) − 3/x', title: 'Simple denominators', apply: function (c) { c.n1.value = '2x'; c.d1.value = 'x+1'; c.n2.value = '3'; c.d2.value = 'x'; c.op.value = '-'; } }
        ]
      }],
      seguro(function (v) {
        var A = new S.Frax(P(v.n1, 'the numerator of the first fraction'), P(v.d1, 'the denominator of the first fraction'));
        var B = new S.Frax(P(v.n2, 'the numerator of the second fraction'), P(v.d2, 'the denominator of the second fraction'));
        var signo = v.op === '-' ? -1 : 1;
        var SU = S.fraxSuma(A, B, signo);
        var op = signo > 0 ? ' + ' : ' - ';
        var h = S.expr('Operation', A.tex() + op + B.tex());
        h += S.paso(1, 'We factorize the denominators:' +
          KD(T(A.d) + ' = ' + S.factorizaTexPol(S.factorizaPol(A.d), 'x', 'entera') + ' \\qquad ' +
            T(B.d) + ' = ' + S.factorizaTexPol(S.factorizaPol(B.d), 'x', 'entera')));
        h += S.paso(2, 'The common denominator is the LCM of the two: ' +
          KD('\\text{LCM} = ' + S.factorizaTexPol(S.factorizaPol(SU.comun), 'x', 'entera') + ' = ' + T(SU.comun)));
        h += S.paso(3, 'Each fraction is expanded by multiplying the numerator and denominator by what it is missing: the first by ' +
          K(S.pTexPar(SU.fa)) + ' and the second by ' + K(S.pTexPar(SU.fb)) + '.' +
          KD('\\dfrac{' + T(SU.na) + '}{' + T(SU.comun) + '}' + op + '\\dfrac{' + T(SU.nb) + '}{' + T(SU.comun) + '}'));
        h += S.paso(4, 'With the same denominator, we only operate on the numerators:' +
          KD('\\dfrac{\\left(' + T(SU.na) + '\\right)' + op + '\\left(' + T(SU.nb) + '\\right)}{' + T(SU.comun) + '} = ' + SU.bruto.tex()));
        var res = S.fraxSimplifica(SU.bruto);
        h += S.paso(5, res.simplificable
          ? 'The result can still be simplified: the common factor is canceled ' + K(S.pTexPar(res.comun)) + '.'
          : 'The result is already simplified: numerator and denominator do not have common factors.');
        h += S.expr('Result', A.tex() + op + B.tex() + ' = ' + res.frax.tex());
        h += S.expr('With the denominator factorized', res.frax.tex() + ' = \\dfrac{' + T(res.frax.n) + '}{' +
          S.factorizaTexPol(S.factorizaPol(res.frax.d)) + '}');
        var todas = {};
        S.raicesDe(A.d).concat(S.raicesDe(B.d)).forEach(function (r) { todas[r.txt()] = r; });
        var lista = Object.keys(todas).map(function (k2) { return todas[k2]; });
        h += '<div class="ap-card"><b>Domain.</b> The operation is only defined where none of the original denominators ' +
          'is zero: ' + restrTex(lista) + ' Always leave the denominator factorized so you can see it at a glance.</div>';
        return h;
      }));
  };

  /* ==================================================================
     10 · PRODUCTO, DIVISIÓN E INVERSA   (clave multiDivFrax)
     ================================================================== */
  R.multiDivFrax = function (node) {
    S.shell(node, 'Product, division and inverse of algebraic fractions',
      'Type the two fractions and choose the operation. Example: numerators <code>x^2-1</code> and <code>x</code>, ' +
      'denominators <code>x</code> and <code>x+1</code>. In the product, numerators and denominators are multiplied; ' +
      'in the division the first is multiplied by the <b>inverse</b> of the second.',
      [{ id: 'n1', type: 'text', label: 'Numerator 1', value: 'x^2-1', ancho: '14rem' },
      { id: 'd1', type: 'text', label: 'Denominator 1', value: 'x^2+x', ancho: '14rem' },
      { id: 'op', type: 'select', label: 'Operation', value: '*', options: [{ value: '*', label: 'multiply' }, { value: ':', label: 'divide' }] },
      { id: 'n2', type: 'text', label: 'Numerator 2', value: 'x+1', ancho: '14rem' },
      { id: 'd2', type: 'text', label: 'Denominator 2', value: 'x-1', ancho: '14rem' },
      {
        type: 'presets', list: [
          { label: '(x²−1)/(x²+x) · (x+1)/(x−1)', title: 'Product with cancellations', apply: function (c) { c.n1.value = 'x^2-1'; c.d1.value = 'x^2+x'; c.n2.value = 'x+1'; c.d2.value = 'x-1'; c.op.value = '*'; } },
          { label: '(x²−4)/(x+3) : (x−2)/(x+3)', title: 'Simple division', apply: function (c) { c.n1.value = 'x^2-4'; c.d1.value = 'x+3'; c.n2.value = 'x-2'; c.d2.value = 'x+3'; c.op.value = ':'; } },
          { label: '(x²+2x+1)/(x²−1) : (x+1)/x', title: 'Division with factorization', apply: function (c) { c.n1.value = 'x^2+2x+1'; c.d1.value = 'x^2-1'; c.n2.value = 'x+1'; c.d2.value = 'x'; c.op.value = ':'; } },
          { label: '3x/(x−2) · (x²−4)/(9x²)', title: 'Numerical coefficients', apply: function (c) { c.n1.value = '3x'; c.d1.value = 'x-2'; c.n2.value = 'x^2-4'; c.d2.value = '9x^2'; c.op.value = '*'; } },
          { label: '1/(x+1) : 1/(x−1)', title: 'Only inverses', apply: function (c) { c.n1.value = '1'; c.d1.value = 'x+1'; c.n2.value = '1'; c.d2.value = 'x-1'; c.op.value = ':'; } }
        ]
      }],
      seguro(function (v) {
        var A = new S.Frax(P(v.n1, 'the numerator of the first fraction'), P(v.d1, 'the denominator of the first fraction'));
        var B = new S.Frax(P(v.n2, 'the numerator of the second fraction'), P(v.d2, 'the denominator of the second fraction'));
        var divide = v.op === ':';
        if (divide && S.pEsCero(B.n))
          return '<div class="mx-info">You cannot divide by a fraction with zero numerator: that would be dividing by 0.</div>';
        var h = S.expr('Operation', A.tex() + (divide ? ' : ' : ' \\cdot ') + B.tex());
        if (divide) {
          h += S.paso(1, 'The inverse of the second fraction is obtained by swapping numerator and denominator:' +
            KD('\\left(' + B.tex() + '\\right)^{-1} = \\dfrac{' + T(B.d) + '}{' + T(B.n) + '}'));
          h += S.paso(2, 'Dividing is multiplying by the inverse:' +
            KD(A.tex() + ' : ' + B.tex() + ' = ' + A.tex() + ' \\cdot \\dfrac{' + T(B.d) + '}{' + T(B.n) + '}'));
        } else {
          h += S.paso(1, 'We multiply the numerators together and the denominators together, without expanding anything yet.');
        }
        var bruto = divide ? S.fraxDiv(A, B) : S.fraxMult(A, B);
        h += S.paso(divide ? 3 : 2, 'Before multiplying it is advisable to factor everything and cancel:' +
          KD('\\dfrac{' + S.factorizaTexPol(S.factorizaPol(bruto.n)) + '}{' + S.factorizaTexPol(S.factorizaPol(bruto.d)) + '}'));
        var res = S.fraxSimplifica(bruto);
        h += S.paso(divide ? 4 : 3, res.simplificable
          ? 'The common factor is canceled ' + K(S.pTexPar(res.comun)) + '.'
          : 'There are no common factors to cancel.');
        h += S.expr('Result', A.tex() + (divide ? ' : ' : ' \\cdot ') + B.tex() + ' = ' + res.frax.tex());
        var lista = {};
        S.raicesDe(A.d).concat(S.raicesDe(B.d)).forEach(function (r) { lista[r.txt()] = r; });
        if (divide) S.raicesDe(B.n).forEach(function (r) { lista[r.txt()] = r; });
        h += '<div class="ap-card"><b>Domain.</b> ' + enMayuscula(restrTex(Object.keys(lista).map(function (k2) { return lista[k2]; }))) +
          (divide ? ' In a division we must also exclude the values that make the <b>numerator</b> of the second fraction zero, because that numerator moves to the denominator.' : '') +
          '</div>';
        return h;
      }));
  };

  /* ==================================================================
     11 · FRACCIONES COMPLEJAS (DE DOS PISOS)   (clave fraxCompleja)
     ================================================================== */
  R.fraxCompleja = function (node) {
    S.shell(node, 'Two-story (complex) fractions',
      'We calculate the complex fraction $\\dfrac{\\;\\frac{A}{B} + \\frac{C}{D}\\;}{\\;\\frac{E}{F}\\;}$. ' +
      'Write the six polynomials; for example <code>1</code>, <code>x</code>, <code>1</code>, <code>x+1</code>, ' +
      '<code>1</code>, <code>x</code>. First we add the fractions on top, then we divide by the bottom one.',
      [{ id: 'a', type: 'text', label: 'A', value: '1', ancho: '9rem' },
      { id: 'b', type: 'text', label: 'B', value: 'x', ancho: '9rem' },
      { id: 'c', type: 'text', label: 'C', value: '1', ancho: '9rem' },
      { id: 'd', type: 'text', label: 'D', value: 'x+1', ancho: '9rem' },
      { id: 'e', type: 'text', label: 'E', value: '1', ancho: '9rem' },
      { id: 'f', type: 'text', label: 'F', value: 'x^2+x', ancho: '9rem' },
      {
        type: 'presets', list: [
          { label: '(1/x + 1/(x+1)) : (1/(x²+x))', title: 'It simplifies completely', apply: function (c) { c.a.value = '1'; c.b.value = 'x'; c.c.value = '1'; c.d.value = 'x+1'; c.e.value = '1'; c.f.value = 'x^2+x'; } },
          { label: '(1 + 1/x) : (1 − 1/x)', title: 'The most common way', apply: function (c) { c.a.value = '1'; c.b.value = '1'; c.c.value = '1'; c.d.value = 'x'; c.e.value = 'x-1'; c.f.value = 'x'; } },
          { label: '(x/(x−1) + 1/(x+1)) : (x/(x²−1))', title: 'Factorizable denominators', apply: function (c) { c.a.value = 'x'; c.b.value = 'x-1'; c.c.value = '1'; c.d.value = 'x+1'; c.e.value = 'x'; c.f.value = 'x^2-1'; } },
          { label: '(2/x + 3/x²) : (1/x²)', title: 'Same denominator on top', apply: function (c) { c.a.value = '2'; c.b.value = 'x'; c.c.value = '3'; c.d.value = 'x^2'; c.e.value = '1'; c.f.value = 'x^2'; } }
        ]
      }],
      seguro(function (v) {
        var A = new S.Frax(P(v.a, 'polynomial A'), P(v.b, 'polynomial B'));
        var B2 = new S.Frax(P(v.c, 'polynomial C'), P(v.d, 'polynomial D'));
        var C2 = new S.Frax(P(v.e, 'polynomial E'), P(v.f, 'polynomial F'));
        if (S.pEsCero(C2.n)) return '<div class="mx-info">The bottom fraction cannot be zero: write a numerator E other than the zero polynomial.</div>';
        var arriba = S.fraxSuma(A, B2, 1);
        var h = S.expr('Complex fraction',
          '\\dfrac{\\;' + A.tex() + ' + ' + B2.tex() + '\\;}{\\;' + C2.tex() + '\\;}');
        h += S.paso(1, 'We work out the top using the LCM of its denominators, ' + K(T(arriba.comun)) + ':' +
          KD(A.tex() + ' + ' + B2.tex() + ' = ' + arriba.bruto.tex()));
        var arribaS = S.fraxSimplifica(arriba.bruto);
        if (arribaS.simplificable) h += S.paso(2, 'That result is simplified by canceling ' + K(S.pTexPar(arribaS.comun)) + ':' +
          KD(arriba.bruto.tex() + ' = ' + arribaS.frax.tex()));
        h += S.paso(arribaS.simplificable ? 3 : 2, 'A two-story fraction is a division: we multiply the top by the inverse of the bottom.' +
          KD('\\dfrac{\\;' + arribaS.frax.tex() + '\\;}{\\;' + C2.tex() + '\\;} = ' + arribaS.frax.tex() + ' \\cdot \\dfrac{' + T(C2.d) + '}{' + T(C2.n) + '}'));
        var total = S.fraxSimplifica(S.fraxDiv(arribaS.frax, C2));
        h += S.expr('Result', total.frax.tex());
        var lista = {};
        [A.d, B2.d, C2.d, C2.n, arriba.comun].forEach(function (p2) {
          S.raicesDe(p2).forEach(function (r) { lista[r.txt()] = r; });
        });
        h += '<div class="ap-card"><b>Domain.</b> ' + enMayuscula(restrTex(Object.keys(lista).map(function (k2) { return lista[k2]; }))) +
          ' In a two-story fraction you have to watch the denominators at all three levels, including the numerator ' +
          'of the bottom fraction, which ends up at the very bottom.</div>';
        h += '<p class="ap-note">Trick: you can also multiply the numerator and denominator of the large fraction by the ' +
          'LCM of all the small denominators; both floors disappear at once.</p>';
        return h;
      }));
  };

  /* ==================================================================
     12 · ENTRENADOR DE FACTORIZACIÓN   (clave entrenaFactoriza)
     ================================================================== */
  /* ¿La respuesta está escrita como producto de factores de grado 1?
     (solo se llama después de que S.parsePol haya entendido la expresión) */
  function estaFactorizada(txt) {
    var t = String(txt).toLowerCase().replace(/\s+/g, '').replace(/[−–—]/g, '-')
      .replace(/[\[{]/g, '(').replace(/[\]}]/g, ')');
    var nivel = 0, grupos = [], ini = 0;
    for (var i = 0; i < t.length; i++) {
      var c = t.charAt(i);
      if (c === '(') { if (nivel === 0) ini = i; nivel++; }
      else if (c === ')') { nivel--; if (nivel === 0) grupos.push(t.slice(ini + 1, i)); }
      else if (nivel === 0 && i > 0 && (c === '+' || c === '-') && t.charAt(i - 1) !== '*') return false;
    }
    return grupos.every(function (g) { return S.pGrado(S.parsePol(g, 'x', 'a factor')) <= 1; });
  }

  R.entrenaFactoriza = function (node) {
    var est = { ej: null, nivel: null };
    function ale(n) { return Math.floor(Math.random() * n); }
    function elige(L) { return L[ale(L.length)]; }

    function nuevo(nivel) {
      var raices, k = 1, p, e = {};
      if (nivel === 'basico') {
        /* grado 2 con dos raíces enteras pequeñas, o identidad notable */
        if (ale(2) === 0) {
          var a = elige([1, 2, 3, 4, 5]);
          p = S.pMult(S.pDe([a, 1]), S.pDe([-a, 1]));
          e.pista = 'It is a difference of squares: $a^{2}-b^{2}=(a+b)(a-b)$.';
        } else {
          var r1 = elige([-4, -3, -2, -1, 1, 2, 3, 4]), r2 = elige([-3, -2, -1, 1, 2, 3]);
          p = S.pMult(S.pDe([-r1, 1]), S.pDe([-r2, 1]));
          e.pista = 'Solve the quadratic equation and write $(x-x_1)(x-x_2)$.';
        }
      } else if (nivel === 'medio') {
        var s1 = elige([-3, -2, -1, 1, 2, 3]), s2 = elige([-3, -2, -1, 1, 2, 3]), s3 = elige([-2, -1, 1, 2, 3]);
        p = S.pMult(S.pMult(S.pDe([-s1, 1]), S.pDe([-s2, 1])), S.pDe([-s3, 1]));
        e.pista = 'Degree 3: look for a root among the divisors of the constant term and reduce the degree with Ruffini\'s rule.';
      } else {
        var t1 = elige([-3, -2, -1, 1, 2, 3]), t2 = elige([-2, -1, 1, 2]), t3 = elige([-2, -1, 1, 2, 3]);
        var q = elige([2, 3]);
        p = S.pMult(S.pMult(S.pDe([-t1, 1]), S.pDe([-t2, 1])), S.pDe([-t3, 1]));
        p = S.pMult(p, S.pDe([-1, q]));    /* factor (qx - 1): raíz fraccionaria */
        e.pista = 'The leading coefficient is not 1: the candidate roots are $\\frac{p}{q}$ with $p$ a divisor of the constant term and $q$ a divisor of the leading coefficient.';
        k = q;
      }
      e.p = p;
      e.enun = 'Factor the polynomial $P(x) = ' + T(p) + '$.';
      e.solTex = T(p) + ' = ' + S.factorizaTexPol(S.factorizaPol(p), 'x', 'entera');
      e.nivel = nivel;
      return e;
    }

    S.shell(node, 'Factoring trainer',
      'Choose the level, factor the polynomial that appears and write your answer as a product: ' +
      '<code>(x-1)(x+2)</code>, <code>2(x-1)^2(x+3)</code> or <code>(2x-1)(x+1)</code>. ' +
      'The applet multiplies out your product and compares it with the original polynomial, so any equivalent factorization ' +
      'into degree-1 factors is accepted. The “Another polynomial” button generates a new one.',
      [{
        id: 'nivel', type: 'select', label: 'Level', value: 'medio',
        options: [{ value: 'basico', label: 'basic (degree 2)' }, { value: 'medio', label: 'intermediate (degree 3, integer roots)' },
        { value: 'avanzado', label: 'advanced (degree 4, fractional root)' }]
      },
      { id: 'resp', type: 'text', label: 'Your factorization', value: '', ancho: '20rem', place: 'for example (x-1)(x+2)' },
      { id: 'ver', type: 'check', label: 'Show the solution', value: false },
      {
        type: 'button', id: 'otro', label: 'Another polynomial', click: function (ctl) {
          est.ej = null;
          if (ctl.resp) ctl.resp.value = '';
          if (ctl.ver) ctl.ver.checked = false;
        }
      },
      {
        type: 'presets', list: [
          { label: 'basic level', apply: function (c) { c.nivel.value = 'basico'; est.ej = null; c.resp.value = ''; c.ver.checked = false; } },
          { label: 'intermediate level', apply: function (c) { c.nivel.value = 'medio'; est.ej = null; c.resp.value = ''; c.ver.checked = false; } },
          { label: 'advanced level', apply: function (c) { c.nivel.value = 'avanzado'; est.ej = null; c.resp.value = ''; c.ver.checked = false; } },
          { label: 'see an example solution', apply: function (c) { c.ver.checked = true; } }
        ]
      }],
      seguro(function (v) {
        var nivel = String(v.nivel);
        if (!est.ej || est.nivel !== nivel) { est.ej = nuevo(nivel); est.nivel = nivel; }
        var e = est.ej;
        var h = '<div class="ap-enun">' + e.enun + '</div>';
        var txt = String(v.resp || '').trim();
        if (txt) {
          var dado = null, msg = '';
          try { dado = S.parsePol(txt, 'x', 'your factorization'); }
          catch (x) { msg = x.message; }
          if (!dado) h += '<div class="ap-ko">I don\'t understand the answer. ' + S.esc(msg) + '</div>';
          else if (S.pIgual(dado, e.p) && !estaFactorizada(txt)) h += '<div class="ap-ko">' + S.badge('almost', 'info') +
            ' Your expression is equal to the polynomial, but it is not fully factorized yet: write it as a product of degree-1 factors, such as <code>(x-1)(x+2)</code>. Hint: ' + e.pista + '</div>';
          else if (S.pIgual(dado, e.p)) h += '<div class="ap-ok">' + S.badge('correct', 'si') +
            ' When you multiply your product, it comes out exactly ' + K(T(e.p)) + '.</div>';
          else h += '<div class="ap-ko">' + S.badge('not yet', 'no') + ' Your product equals ' + K(T(dado)) +
            ', but it should equal ' + K(T(e.p)) + '. Hint: ' + e.pista + '</div>';
        } else {
          h += '<div class="mx-info">Hint: ' + e.pista + '</div>';
        }
        if (v.ver === true || v.ver === 'true') h += S.expr('Solution', e.solTex);
        else h += '<div class="mx-info">Check “Show the solution” only once you have tried: the learning is in the attempt.</div>';
        return h;
      }));
  };

  /* ==================================================================
     13 · ENTRENADOR DE FRACCIONES ALGEBRAICAS   (clave entrenaFrax)
     ================================================================== */
  R.entrenaFrax = function (node) {
    var est = { ej: null, nivel: null };
    function ale(n) { return Math.floor(Math.random() * n); }
    function elige(L) { return L[ale(L.length)]; }
    function lin(r) { return S.pDe([-r, 1]); }      /* (x - r) */

    function nuevo(nivel) {
      var e = {}, a, b, c;
      if (nivel === 'basico') {
        a = elige([-3, -2, -1, 1, 2, 3]);
        b = elige([-3, -2, -1, 1, 2, 3]);
        c = elige([-4, -2, 2, 4]);
        var N = S.pMult(lin(a), lin(b)), D = S.pMult(lin(a), lin(c));
        e.frax = new S.Frax(N, D);
        e.enun = 'Simplify the algebraic fraction $' + e.frax.tex() + '$ and state the values excluded from the domain.';
        e.pista = 'Factorize numerator and denominator and cancel the common factor; the excluded values are the roots of the <b>original</b> denominator.';
        e.sol = S.fraxSimplifica(e.frax).frax;
      } else if (nivel === 'medio') {
        a = elige([-2, -1, 1, 2]); b = elige([-3, 3, 4]);
        var A = new S.Frax(S.pDe([1]), lin(a)), B = new S.Frax(S.pDe([1]), lin(b));
        var su = S.fraxSuma(A, B, 1);
        e.frax = null;
        e.enun = 'Work out and simplify $' + A.tex() + ' + ' + B.tex() + '$.';
        e.pista = 'The common denominator is the product of the two, because they are coprime.';
        e.sol = S.fraxSimplifica(su.bruto).frax;
      } else {
        a = elige([-2, -1, 1, 2]); b = elige([-3, -2, 2, 3]); c = elige([-1, 1, 2]);
        var A2 = new S.Frax(S.pMult(lin(a), lin(b)), lin(c));
        var B2 = new S.Frax(lin(a), S.pMult(lin(c), lin(c)));
        e.enun = 'Work out and simplify $' + A2.tex() + ' : ' + B2.tex() + '$.';
        e.pista = 'Dividing is multiplying by the inverse; factorize before multiplying and cancel.';
        e.sol = S.fraxSimplifica(S.fraxDiv(A2, B2)).frax;
      }
      e.nivel = nivel;
      return e;
    }

    S.shell(node, 'Algebraic fractions trainer',
      'Choose the level, solve the exercise and write your result in two boxes: numerator and denominator, ' +
      'for example <code>x-1</code> and <code>x+2</code>. The applet checks the equivalence with cross products, ' +
      'so any equivalent fraction is accepted (e.g. $\\frac{2x-2}{2x+4}$).',
      [{
        id: 'nivel', type: 'select', label: 'Level', value: 'basico',
        options: [{ value: 'basico', label: 'basic (simplify)' }, { value: 'medio', label: 'intermediate (add)' },
        { value: 'avanzado', label: 'advanced (divide)' }]
      },
      { id: 'rn', type: 'text', label: 'Numerator of your answer', value: '', ancho: '14rem', place: 'x-1' },
      { id: 'rd', type: 'text', label: 'Denominator of your answer', value: '', ancho: '14rem', place: 'x+2' },
      { id: 'ver', type: 'check', label: 'Show the solution', value: false },
      {
        type: 'button', id: 'otro', label: 'Another exercise', click: function (ctl) {
          est.ej = null;
          if (ctl.rn) ctl.rn.value = '';
          if (ctl.rd) ctl.rd.value = '';
          if (ctl.ver) ctl.ver.checked = false;
        }
      },
      {
        type: 'presets', list: [
          { label: 'basic level', apply: function (c) { c.nivel.value = 'basico'; est.ej = null; c.rn.value = ''; c.rd.value = ''; c.ver.checked = false; } },
          { label: 'intermediate level', apply: function (c) { c.nivel.value = 'medio'; est.ej = null; c.rn.value = ''; c.rd.value = ''; c.ver.checked = false; } },
          { label: 'advanced level', apply: function (c) { c.nivel.value = 'avanzado'; est.ej = null; c.rn.value = ''; c.rd.value = ''; c.ver.checked = false; } },
          { label: 'see an example solution', apply: function (c) { c.ver.checked = true; } }
        ]
      }],
      seguro(function (v) {
        var nivel = String(v.nivel);
        if (!est.ej || est.nivel !== nivel) { est.ej = nuevo(nivel); est.nivel = nivel; }
        var e = est.ej;
        var h = '<div class="ap-enun">' + e.enun + '</div>';
        var tn = String(v.rn || '').trim(), td = String(v.rd || '').trim();
        if (tn && td) {
          var n2 = null, d2 = null, msg = '';
          try { n2 = S.parsePol(tn, 'x', 'the numerator of your answer'); d2 = S.parsePol(td, 'x', 'the denominator of your answer'); }
          catch (x) { msg = x.message; }
          if (!n2 || !d2) h += '<div class="ap-ko">I don\'t understand the answer. ' + S.esc(msg) + '</div>';
          else if (S.pEsCero(d2)) h += '<div class="ap-ko">The denominator of an algebraic fraction cannot be 0.</div>';
          else if (S.pIgual(S.pMult(n2, e.sol.d), S.pMult(d2, e.sol.n)) && S.fraxSimplifica(new S.Frax(n2, d2)).simplificable)
            h += '<div class="ap-ko">' + S.badge('almost', 'info') +
              ' Your fraction is equivalent, but it can still be simplified: numerator and denominator have a common factor. Hint: ' + e.pista + '</div>';
          else if (S.pIgual(S.pMult(n2, e.sol.d), S.pMult(d2, e.sol.n)))
            h += '<div class="ap-ok">' + S.badge('correct', 'si') + ' Your fraction is equivalent to the expected one: ' +
              K(S.pTexPar(n2) + ' \\cdot \\left(' + T(e.sol.d) + '\\right) = ' + S.pTexPar(d2) + ' \\cdot \\left(' + T(e.sol.n) + '\\right)') + '.</div>';
          else h += '<div class="ap-ko">' + S.badge('not yet', 'no') +
            ' The cross products do not match. Hint: ' + e.pista + '</div>';
        } else {
          h += '<div class="mx-info">Fill in both boxes so your answer can be checked. Hint: ' + e.pista + '</div>';
        }
        if (v.ver === true || v.ver === 'true') h += S.expr('Solution', e.sol.tex());
        else h += '<div class="mx-info">Try the exercise on paper before looking at the solution.</div>';
        return h;
      }));
  };

  S.extraC = true;
})();
