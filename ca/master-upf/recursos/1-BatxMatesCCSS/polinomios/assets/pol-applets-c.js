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
  if (!S) { console.error('[polinomis] falta pol-applets.js'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, T = S.pTex, COL = S.COL, Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Lectura de un polinomio con mensaje de error propio del applet */
  function P(txt, nombre) { return S.parsePol(txt, 'x', nombre || 'el polinomi'); }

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
            nombre: 'Quadrat d\'una suma',
            izqTex: '\\left(' + T(S.pDe([Cp, A])) + '\\right)^{2}',
            comenta: 'El primer terme i l\'independent són quadrats perfectes i el terme central és just el doble producte: $a^{2} + 2ab + b^{2} = (a+b)^{2}$.'
          });
          if (b.cmp(dob.opuesto()) === 0) sal.push({
            nombre: 'Quadrat d\'una diferència',
            izqTex: '\\left(' + T(S.pDe([Cp.opuesto(), A])) + '\\right)^{2}',
            comenta: 'Els extrems són quadrats perfectes i el terme central és el doble producte amb signe menys: $a^{2} - 2ab + b^{2} = (a-b)^{2}$.'
          });
        }
        if (b.n === 0n && c.n < 0n) {
          var Cn = raizFrac(c.opuesto());
          if (Cn) sal.push({
            nombre: 'Suma per diferència',
            izqTex: '\\left(' + T(S.pDe([Cn, A])) + '\\right)\\left(' + T(S.pDe([Cn.opuesto(), A])) + '\\right)',
            comenta: 'És una diferència de quadrats: $a^{2} - b^{2} = (a+b)(a-b)$.'
          });
        }
      }
    }
    if (g === 3) {
      var A3 = cubicaFrac(p[3]), B3 = cubicaFrac(p[0]);
      if (A3 && B3) {
        var cand = S.pDe([B3, A3]);
        if (S.pIgual(S.pPot(cand, 3), p)) sal.push({
          nombre: B3.n < 0n ? 'Cub d\'una diferència' : 'Cub d\'una suma',
          izqTex: '\\left(' + T(cand) + '\\right)^{3}',
          comenta: 'Coincideix amb el desenvolupament $(a \\pm b)^{3} = a^{3} \\pm 3a^{2}b + 3ab^{2} \\pm b^{3}$.'
        });
      }
    }
    if (g === 4 && p[3].n === 0n && p[1].n === 0n) {
      sal.push({
        nombre: 'Polinomi biquadrat',
        izqTex: T(S.pDe([p[0], p[2], p[4]])).replace(/x\^\{2\}/g, 'z^{2}').replace(/([^\^])x/g, '$1z'),
        comenta: 'Només apareixen potències parelles: amb el canvi $z = x^{2}$ es converteix en un polinomi de segon grau en $z$.'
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
    if (!lista.length) return 'cap valor real anul·la el denominador: el domini és tot $\\mathbb{R}$.';
    return 'cal excloure ' + lista.slice().sort(function (a, b) { return a.val() - b.val(); }).map(function (r) {
      return K('x = ' + r.tex(true));
    }).join(', ') + '.';
  }

  /* ==================================================================
     1 · FACTORIZADOR PASO A PASO   (clave factorizaGuia)
     ================================================================== */
  R.factorizaGuia = function (node) {
    S.shell(node, 'Factorització pas a pas',
      'Escriu el polinomi amb <code>^</code> per als exponents i sense espais: <code>2x^3-5x+1</code>. ' +
      'També admet productes i potències com <code>2x(x-1)^2</code>. L\'applet aplica l\'estratègia completa ' +
      '(factor comú, identitats notables, equació de segon grau i Ruffini amb el criteri de l\'arrel racional) ' +
      'i comprova al final que el producte dels factors retorna el polinomi de partida.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^3-4x^2+5x-2', ancho: '24rem' },
      {
        id: 'modo', type: 'select', label: 'Forma dels factors', value: 'normal',
        options: [{ value: 'normal', label: 'amb arrels fraccionàries' }, { value: 'entera', label: 'amb coeficients enters' }]
      },
      {
        type: 'presets', list: [
          { label: 'x³−4x²+5x−2', title: 'Arrel doble x = 1', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; } },
          { label: '3x³−12x', title: 'Factor comú i suma per diferència', apply: function (c) { c.p.value = '3x^3-12x'; } },
          { label: 'x⁴−16', title: 'Diferència de quadrats dues vegades', apply: function (c) { c.p.value = 'x^4-16'; } },
          { label: '2x²+5x−3', title: 'Trinomi amb arrel fraccionària', apply: function (c) { c.p.value = '2x^2+5x-3'; c.modo.value = 'entera'; } },
          { label: 'x⁴−5x²+4', title: 'Biquadrat', apply: function (c) { c.p.value = 'x^4-5x^2+4'; } },
          { label: 'x³+x²+x+1', title: 'Queda un factor irreductible', apply: function (c) { c.p.value = 'x^3+x^2+x+1'; } },
          { label: 'x⁵−x⁴−2x³', title: 'Factor xᵏ', apply: function (c) { c.p.value = 'x^5-x^4-2x^3'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'el polinomi P(x)');
        if (S.pEsCero(p)) return '<div class="mx-info">El polinomi nul no es factoritza: qualsevol polinomi el divideix.</div>';
        var modo = v.modo === 'entera' ? 'entera' : undefined;
        var F = S.factorizaPol(p);
        var h = S.expr('Polinomi de partida', T(p));
        var n = 0;

        /* paso 1 · factor común numérico y factor x^k */
        n++;
        var t1 = '';
        if (!(F.k.n === 1n && F.k.d === 1n) || F.xk) {
          var piezas = [];
          if (!(F.k.n === 1n && F.k.d === 1n)) piezas.push('el factor numèric ' + K(F.k.tex(true)));
          if (F.xk) piezas.push('el factor ' + K(S.potTex('x', F.xk)) + ' (el terme independent és 0)');
          t1 = 'Traiem factor comú: ' + piezas.join(' i ') + '.';
        } else {
          t1 = 'No hi ha factor comú: els coeficients no tenen divisors comuns (diferents d\'1) i el terme independent no és 0.';
        }
        h += S.paso(n, t1);

        /* paso 2 · identidades notables */
        n++;
        var nots = notablesDe(p);
        h += S.paso(n, nots.length
          ? 'Reconeixes una identitat notable: <b>' + nots[0].nombre + '</b>, ' + KD(T(p) + ' = ' + nots[0].izqTex) +
          nots[0].comenta
          : 'Cap identitat notable encaixa directament amb aquest polinomi, així que seguim amb les arrels.');

        /* paso 3 · criterio de la raíz racional */
        n++;
        var cand = S.candidatosRaiz(p);
        h += S.paso(n, 'Criteri de l\'arrel racional: tota arrel $\\frac{p}{q}$ té $p$ divisor del terme independent ' +
          'i $q$ divisor del coeficient principal. Candidats: ' +
          S.kvs(cand.slice(0, 24).map(function (c) { return K(c.tex(true)); })) +
          (cand.length > 24 ? '<p class="ap-note">(es mostren els 24 primers)</p>' : ''));

        /* paso 4 · cadena de Ruffini */
        var ch = cadenaRuffini(p, F);
        ch.pasos.forEach(function (pa) {
          n++;
          h += S.paso(n, 'Com que ' + K('P\\left(' + pa.raiz.tex(true) + '\\right) = 0') + ', el binomi ' +
            K(S.factorLinTex(pa.raiz)) + ' divideix al polinomi. Dividim per Ruffini:' +
            S.ruffiniHTML(pa.dividendo, pa.raiz, { cap: 'El residu és 0, així que la divisió és exacta i el quocient és ' + K(T(pa.cociente)) + '.' }));
        });

        /* paso 5 · lo que queda */
        n++;
        if (F.cuads.length > 1 || (F.cuads.length && F.cuads[0].mult > 1)) {
          h += S.paso(n, 'Queda un factor de grau 4 sense arrels racionals, però és biquadrat: amb el canvi $z=x^{2}$ es descompon en ' +
            K(F.cuads.map(function (C) { return S.potTex('(' + T(C.poly) + ')', C.mult); }).join('')) + '.');
        } else if (F.cuads.length) {
          var q = F.cuads[0].poly;
          if (S.pGrado(q) === 2) {
            var D = discri(q);
            h += S.paso(n, 'Queda el factor de segon grau ' + K(T(q)) + '. El seu discriminant val ' +
              K('\\Delta = b^{2}-4ac = ' + D.tex(true)) + ', que és ' + (D.val() < 0 ? 'negatiu' : 'no negatiu') + ': ' +
              (D.val() < 0
                ? 'no té arrels reals, per tant és <b>irreductible</b> i es deixa tal qual.'
                : 'les seves arrels no són racionals, així que sobre els racionals el factor es deixa sense descompondre.'));
          } else {
            h += S.paso(n, 'Queda el factor ' + K(T(q)) + ', que ja no té arrels racionals: ' +
              'amb les eines del curs es deixa sense descompondre.');
          }
        } else {
          h += S.paso(n, 'Ja no queda res per descompondre: tots els factors són de grau 1.');
        }

        /* resultado y comprobación */
        h += S.expr('Factorització', T(p) + ' = ' + S.factorizaTexPol(F, 'x', modo));
        var ok = S.pIgual(S.factorRehacer(F), p);
        h += '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' +
          S.badge(ok ? 'identitat comprovada' : 'revisa les dades', ok ? 'si' : 'no') +
          ' En multiplicar de nou tots els factors es recupera ' + K(T(S.factorRehacer(F))) + '.</div>';

        var filas = [];
        if (F.xk) filas.push([K('x'), String(F.xk), K('x = 0')]);
        F.lineales.forEach(function (L) {
          filas.push([K(S.factorLinTex(L.raiz)), String(L.mult), K('x = ' + L.raiz.tex(true))]);
        });
        F.cuads.forEach(function (C) { filas.push([K('(' + T(C.poly) + ')'), String(C.mult), 'sense arrel racional']); });
        if (filas.length) h += S.tabla(['Factor', 'Multiplicitat', 'Arrel associada'], filas);
        return h;
      }));
  };

  /* ==================================================================
     2 · DETECTOR DE IDENTIDADES NOTABLES   (clave detectaNotable)
     ================================================================== */
  R.detectaNotable = function (node) {
    S.shell(node, 'Detector d\'identitats notables',
      'Escriu un polinomi desenvolupat, amb <code>^</code> per als exponents: <code>4x^2+12x+9</code>. ' +
      'L\'applet comprova si és el desenvolupament d\'un quadrat, d\'un cub o d\'una suma per diferència ' +
      'o si és biquadrat, i verifica la igualtat multiplicant.',
      [{ id: 'p', type: 'text', label: 'Polinomi', value: '4x^2+12x+9', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '4x²+12x+9', title: 'Quadrat d\'una suma', apply: function (c) { c.p.value = '4x^2+12x+9'; } },
          { label: 'x²−6x+9', title: 'Quadrat d\'una diferència', apply: function (c) { c.p.value = 'x^2-6x+9'; } },
          { label: '9x²−4', title: 'Suma per diferència', apply: function (c) { c.p.value = '9x^2-4'; } },
          { label: 'x³+3x²+3x+1', title: 'Cub d\'una suma', apply: function (c) { c.p.value = 'x^3+3x^2+3x+1'; } },
          { label: '8x³−12x²+6x−1', title: 'Cub d\'una diferència', apply: function (c) { c.p.value = '8x^3-12x^2+6x-1'; } },
          { label: 'x⁴−13x²+36', title: 'Biquadrat', apply: function (c) { c.p.value = 'x^4-13x^2+36'; } },
          { label: 'x²+5x+9', title: 'Cap identitat', apply: function (c) { c.p.value = 'x^2+5x+9'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'el polinomi');
        var lista = notablesDe(p);
        var h = S.expr('Polinomi', T(p));
        if (!lista.length) {
          h += '<div class="mx-info">' + S.badge('sense identitat notable', 'no') +
            ' Aquest polinomi no és el desenvolupament d\'un quadrat ni d\'un cub, i tampoc és biquadrat. ' +
            'Per factoritzar-lo cal buscar arrels (equació de segon grau o Ruffini).</div>';
        }
        lista.forEach(function (it, i) {
          h += S.paso(i + 1, '<b>' + it.nombre + '</b><br>' + KD(T(p) + ' = ' + it.izqTex) + it.comenta);
        });
        h += S.tabla(['Identitat', 'Desenvolupament'], [
          [K('(a+b)^{2}'), K('a^{2} + 2ab + b^{2}')],
          [K('(a-b)^{2}'), K('a^{2} - 2ab + b^{2}')],
          [K('(a+b)(a-b)'), K('a^{2} - b^{2}')],
          [K('(a+b)^{3}'), K('a^{3} + 3a^{2}b + 3ab^{2} + b^{3}')],
          [K('(a-b)^{3}'), K('a^{3} - 3a^{2}b + 3ab^{2} - b^{3}')]
        ]);
        var F = S.factorizaPol(p);
        h += '<p class="ap-note">Factorització completa sobre els racionals: ' +
          K(T(p) + ' = ' + S.factorizaTexPol(F)) + '.</p>';
        return h;
      }));
  };

  /* ==================================================================
     3 · FACTOR COMÚN GUIADO   (clave factorComun)
     ================================================================== */
  R.factorComun = function (node) {
    S.shell(node, 'Factor comú guiat',
      'Escriu el polinomi amb <code>^</code> per als exponents: <code>12x^3-16x^2+4x</code>. ' +
      'L\'applet cerca el factor comú més gran (nombre i potència de $x$), el treu i comprova el resultat ' +
      'multiplicant de nou.',
      [{ id: 'p', type: 'text', label: 'Polinomi', value: '12x^3-16x^2+4x', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '12x³−16x²+4x', title: 'Factor comú 4x', apply: function (c) { c.p.value = '12x^3-16x^2+4x'; } },
          { label: '6x⁵+8x⁴−12x³', title: 'Factor comú 2x³', apply: function (c) { c.p.value = '6x^5+8x^4-12x^3'; } },
          { label: '−15x⁶−6x⁴+9x²', title: 'Signe del factor comú', apply: function (c) { c.p.value = '-15x^6-6x^4+9x^2'; } },
          { label: '3x²+5x+7', title: 'No hi ha cap factor comú', apply: function (c) { c.p.value = '3x^2+5x+7'; } },
          { label: 'x/2+x^2', title: 'Coeficients fraccionaris', apply: function (c) { c.p.value = 'x/2+x^2'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'el polinomi');
        if (S.pEsCero(p)) return '<div class="mx-info">El polinomi nul no té factor comú útil.</div>';
        /* menor grado presente */
        var m = 0;
        while (m < p.length && p[m].n === 0n) m++;
        /* contenido entero de los coeficientes */
        var e = S.pEntero(p);
        var k = new Frac(e.contenido, 1).entre(e.factor);
        if (S.pLider(p).n < 0n) k = k.opuesto();
        var comun = S.pEscala(S.pMono(new Frac(1), m), k);
        var resto = S.pDiv(p, comun).q;
        var h = S.expr('Polinomi', T(p));
        var filas = [];
        for (var i = p.length - 1; i >= 0; i--) {
          if (p[i].n === 0n) continue;
          filas.push([K(T(S.pMono(p[i], i))), K(p[i].tex(true)), String(i)]);
        }
        h += S.tabla(['Terme', 'Coeficient', 'Grau'], filas);
        if ((k.n === 1n && k.d === 1n && m === 0)) {
          h += '<div class="mx-info">' + S.badge('sense factor comú', 'no') +
            ' Els coeficients no tenen divisor comú diferent d\'1 i el terme independent no és zero: ' +
            'no es pot treure factor comú. Prova amb les identitats notables o amb Ruffini.</div>';
          return h;
        }
        h += S.paso(1, 'Màxim comú divisor dels coeficients (amb el signe del terme principal): ' + K(k.tex(true)) + '.');
        h += S.paso(2, m ? 'Exponent més petit de $x$ present en tots els termes: ' + K(String(m)) +
          ', per tant es pot treure ' + K(S.potTex('x', m)) + '.'
          : 'El terme independent no és zero, així que no es pot treure cap potència de $x$.');
        h += S.paso(3, 'Es divideix cada terme entre el factor comú ' + K(T(comun)) + '.');
        h += S.expr('Resultat', T(p) + ' = ' + S.pTexPar(comun) + '\\left(' + T(resto) + '\\right)');
        var ok = S.pIgual(S.pMult(comun, resto), p);
        h += '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + S.badge(ok ? 'comprovat' : 'revisa', ok ? 'si' : 'no') +
          ' En desfer el parèntesi es recupera ' + K(T(S.pMult(comun, resto))) + '.</div>';
        return h;
      }));
  };

  /* ==================================================================
     4 · m.c.d. Y m.c.m. DE DOS POLINOMIOS   (clave mcdMcmPol)
     ================================================================== */
  R.mcdMcmPol = function (node) {
    S.shell(node, 'm.c.d. i m.c.m. de dos polinomis',
      'Escriu els dos polinomis amb <code>^</code> per als exponents, per exemple <code>x^2-1</code> i ' +
      '<code>x^2+2x+1</code>. L\'applet els factoritza i col·loca en una taula els factors comuns i no comuns ' +
      'amb els seus exponents: el m.c.d. pren els comuns amb l\'exponent més petit i el m.c.m., tots amb l\'exponent més gran.',
      [{ id: 'a', type: 'text', label: 'Polinomi P(x)', value: 'x^3-3x+2', ancho: '20rem' },
      { id: 'b', type: 'text', label: 'Polinomi Q(x)', value: '2x^2-2', ancho: '20rem' },
      {
        type: 'presets', list: [
          { label: 'x³−3x+2 i 2x²−2', title: 'Factor repetit', apply: function (c) { c.a.value = 'x^3-3x+2'; c.b.value = '2x^2-2'; } },
          { label: 'x²−1 i x²+2x+1', title: 'Comparteixen (x+1)', apply: function (c) { c.a.value = 'x^2-1'; c.b.value = 'x^2+2x+1'; } },
          { label: 'x³+x² i x³+2x²+x', title: 'Factor x comú', apply: function (c) { c.a.value = 'x^3+x^2'; c.b.value = 'x^3+2x^2+x'; } },
          { label: 'x³+2x²+2x+1 i x³−1', title: 'Comparteixen un irreductible', apply: function (c) { c.a.value = 'x^3+2x^2+2x+1'; c.b.value = 'x^3-1'; } },
          { label: 'x²−4x+4 i x³−4x', title: 'Multiplicitats diferents', apply: function (c) { c.a.value = 'x^2-4x+4'; c.b.value = 'x^3-4x'; } },
          { label: 'x²+x+1 i x−2', title: 'Primers entre si', apply: function (c) { c.a.value = 'x^2+x+1'; c.b.value = 'x-2'; } }
        ]
      }],
      seguro(function (v) {
        var A = P(v.a, 'el polinomi P(x)'), B = P(v.b, 'el polinomi Q(x)');
        if (S.pEsCero(A) || S.pEsCero(B)) return '<div class="mx-info">Els dos polinomis han de ser diferents del polinomi nul.</div>';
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
            comun ? S.badge('comú', 'si') : S.badge('no comú', 'info')]
          };
        });
        h += S.tabla(['Factor irreductible', 'exponent en P', 'exponent en Q', 'en el m.c.d.', 'en el m.c.m.', ''], filas);

        var D = S.mcdPol(A, B), M = S.mcmPol(A, B);
        h += S.expr('m.c.d.', '\\text{m.c.d.}\\left(P,Q\\right) = ' + S.factorizaTexPol(S.factorizaPol(D)));
        h += S.expr('m.c.m.', '\\text{m.c.m.}\\left(P,Q\\right) = ' + S.factorizaTexPol(S.factorizaPol(M)));
        if (S.pGrado(D) === 0) h += '<div class="mx-info">El m.c.d. és una constant: els dos polinomis són <b>primers entre si</b>.</div>';

        /* comprobación de la relación mcd · mcm = P · Q (salvo constante) */
        var izq = S.pMult(D, M), der = S.pMult(A, B);
        var kk = S.pLider(der).entre(S.pLider(izq));
        var ok = S.pIgual(S.pEscala(izq, kk), der);
        h += '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + S.badge(ok ? 'relació comprovada' : 'revisa', ok ? 'si' : 'no') +
          ' Es compleix ' + K('\\text{m.c.d.} \\cdot \\text{m.c.m.} = ' + (kk.n === 1n && kk.d === 1n ? '' : kk.tex(true) + '\\,') +
          '\\text{ vegades } P \\cdot Q') +
          ' (la constant apareix perquè el m.c.d. i el m.c.m. de polinomis estan definits excepte un factor numèric).</div>';
        h += '<p class="ap-note">Aplicació directa: el m.c.m. dels denominadors és el denominador comú que s\'usa ' +
          'en sumar fraccions algebraiques; el m.c.d. de numerador i denominador és el que es cancel·la en simplificar.</p>';
        return h;
      }));
  };

  /* ==================================================================
     5 · SIGNO DE UN POLINOMIO FACTORIZADO   (clave signoFactorizado)
     ================================================================== */
  R.signoFactorizado = function (node) {
    S.shell(node, 'Signe d\'un polinomi factoritzat',
      'Escriu el polinomi, per exemple <code>x^3-4x^2+5x-2</code> o <code>(x+2)(x-1)^2</code>. ' +
      'L\'applet el factoritza, marca les arrels reals sobre la recta i acoloreix cada interval segons el signe ' +
      'del producte dels factors: verd si $P(x)>0$ i vermell si $P(x)<0$.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^3-x', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x³−x', title: 'Tres arrels simples', apply: function (c) { c.p.value = 'x^3-x'; } },
          { label: '(x+2)(x−1)²', title: 'Arrel doble: no canvia de signe', apply: function (c) { c.p.value = '(x+2)(x-1)^2'; } },
          { label: 'x²+1', title: 'Sempre positiu', apply: function (c) { c.p.value = 'x^2+1'; } },
          { label: '−x²+4', title: 'Coeficient principal negatiu', apply: function (c) { c.p.value = '-x^2+4'; } },
          { label: 'x²−2', title: 'Arrels irracionals', apply: function (c) { c.p.value = 'x^2-2'; } },
          { label: 'x⁴−5x²+4', title: 'Quatre arrels', apply: function (c) { c.p.value = 'x^4-5x^2+4'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'el polinomi P(x)');
        if (S.pEsCero(p) || S.pGrado(p) === 0)
          return '<div class="mx-info">Escriu un polinomi de grau 1 o superior: una constant té el mateix signe en tota la recta.</div>';
        var F = S.factorizaPol(p);
        var raices = S.raicesDe(p).map(function (r) {
          return { x: r.val(), tex: r.tex(true), mult: S.multiplicidad(p, r.val()) };
        });

        var h = S.expr('Factorització', T(p) + ' = ' + S.factorizaTexPol(F));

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
          titulo: 'Signe de P(x) sobre la recta real',
          tramos: tramos,
          puntos: raices.map(function (r) { return { x: r.x, tex: 'x = ' + r.tex, hueco: false, col: COL.azulOsc }; }),
          label: 'Recta real amb les arrels i el signe de cada interval',
          cap: 'Verd: el polinomi és positiu. Vermell: és negatiu. Els punts blaus són les arrels, on val 0.'
        });
        h += S.leyenda([['rgba(46,125,50,.6)', 'intervals on $P(x)>0$'], ['rgba(198,40,40,.6)', 'intervals on $P(x)<0$']]);
        h += S.tabla(['Interval', 'Valor de prova', 'Signe'], filas);
        var multiples = raices.filter(function (r) { return r.mult > 1; });
        h += '<p class="ap-note">' + (multiples.length
          ? 'Les arrels de multiplicitat parella no canvien el signe (aquí ' +
          multiples.map(function (r) { return K('x = ' + r.tex) + ' amb multiplicitat ' + r.mult; }).join(', ') +
          '): el polinomi toca l\'eix i torna pel mateix costat.'
          : 'Totes les arrels són simples, així que el signe canvia en passar per cadascuna d\'elles.') + '</p>';
        return h;
      }));
  };

  /* ==================================================================
     6 · ECUACIONES POLINÓMICAS POR FACTORIZACIÓN   (clave ecuFactoriza)
     ================================================================== */
  R.ecuFactoriza = function (node) {
    S.shell(node, 'Resoldre equacions per factorització',
      'Escriu el polinomi del membre esquerre de l\'equació $P(x)=0$, per exemple <code>x^3-4x^2+x+6</code>. ' +
      'L\'applet factoritza, aplica la propietat del producte nul i comprova cada solució substituint.',
      [{ id: 'p', type: 'text', label: 'P(x) en P(x) = 0', value: 'x^3-4x^2+x+6', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x³−4x²+x+6 = 0', title: 'Tres solucions enteres', apply: function (c) { c.p.value = 'x^3-4x^2+x+6'; } },
          { label: 'x⁴−5x²+4 = 0', title: 'Biquadrada', apply: function (c) { c.p.value = 'x^4-5x^2+4'; } },
          { label: '2x³−3x²−2x+3 = 0', title: 'Amb solució fraccionària', apply: function (c) { c.p.value = '2x^3-3x^2-2x+3'; } },
          { label: 'x³+x²+x+1 = 0', title: 'Només una solució real', apply: function (c) { c.p.value = 'x^3+x^2+x+1'; } },
          { label: 'x³−2x²−4x+8 = 0', title: 'Solució doble', apply: function (c) { c.p.value = 'x^3-2x^2-4x+8'; } },
          { label: 'x²−2 = 0', title: 'Solucions irracionals', apply: function (c) { c.p.value = 'x^2-2'; } }
        ]
      }],
      seguro(function (v) {
        var p = P(v.p, 'el polinomi P(x)');
        if (S.pEsCero(p)) return '<div class="mx-info">L\'equació $0=0$ la compleix qualsevol nombre: no té interès.</div>';
        if (S.pGrado(p) === 0) return '<div class="mx-info">L\'equació ' + K(T(p) + ' = 0') + ' no té solució: el membre esquerre és una constant no nul·la.</div>';
        var F = S.factorizaPol(p);
        var h = S.expr('Equació', T(p) + ' = 0');
        h += S.paso(1, 'Es factoritza el polinomi: ' + KD(T(p) + ' = ' + S.factorizaTexPol(F)));
        h += S.paso(2, 'Propietat del producte nul: un producte és zero si i només si algun dels seus factors és zero. ' +
          'Cada factor de grau 1 dona una solució; el factor numèric mai no s\'anul·la.');
        var filas = [];
        if (F.xk) filas.push([K(S.potTex('x', F.xk) + ' = 0'), K('x = 0'), String(F.xk)]);
        F.lineales.forEach(function (L) {
          filas.push([K(S.factorLinTex(L.raiz) + ' = 0'), K('x = ' + L.raiz.tex(true)), String(L.mult)]);
        });
        F.cuads.forEach(function (C) {
          if (S.pGrado(C.poly) === 2) {
            var D = discri(C.poly);
            if (D.val() < 0) filas.push([K(T(C.poly) + ' = 0'), 'sense solució real ($\\Delta = ' + D.tex(true) + ' < 0$)', '—']);
            else {
              var rr = raicesCuad(C.poly);
              filas.push([K(T(C.poly) + ' = 0'),
              rr.map(function (r) { return K('x \\approx ' + S.kf(r, 4)); }).join(' i '), String(C.mult)]);
            }
          } else {
            filas.push([K(T(C.poly) + ' = 0'), 'no es resol amb les tècniques del curs', '—']);
          }
        });
        h += S.tabla(['Factor igualat a zero', 'Solució', 'Multiplicitat'], filas);
        var comp = [];
        if (F.xk) comp.push({ r: new Frac(0), mult: F.xk });
        F.lineales.forEach(function (L) { comp.push({ r: L.raiz, mult: L.mult }); });
        if (comp.length) {
          h += S.tabla(['Solució racional', 'Comprovació P(x)'], comp.map(function (c) {
            var val = S.pEval(p, c.r).valor;
            return [K('x = ' + c.r.tex(true)),
            K('P\\left(' + c.r.tex(true) + '\\right) = ' + val.tex(true)) + ' ' + S.badge(val.n === 0n ? 's\'anul·la' : 'no s\'anul·la', val.n === 0n ? 'si' : 'no')];
          }));
          h += S.expr('Solucions racionals', 'x = ' + comp.map(function (c) { return c.r.tex(true); }).join(',\\quad x = '));
        } else {
          h += '<div class="mx-info">Aquesta equació no té solucions racionals: el criteri de l\'arrel racional descarta tots els candidats.</div>';
        }
        h += '<p class="ap-note">Recorda que el nombre de solucions reals, comptades amb la seva multiplicitat, mai passa del grau: ' +
          'aquí el grau és ' + K(String(S.pGrado(p))) + '.</p>';
        return h;
      }));
  };

  /* ==================================================================
     7 · SIMPLIFICADOR DE FRACCIONES ALGEBRAICAS   (clave simplificaFrax)
     ================================================================== */
  R.simplificaFrax = function (node) {
    S.shell(node, 'Simplificar fraccions algebraiques',
      'Escriu el numerador i el denominador per separat, amb <code>^</code> per als exponents: ' +
      'numerador <code>x^2-1</code> i denominador <code>x^2+2x+1</code>. L\'applet factoritza els dos, ' +
      'cancel·la el màxim comú divisor i destaca els valors que queden exclosos del domini.',
      [{ id: 'n', type: 'text', label: 'Numerador', value: 'x^3-5x^2+7x-3', ancho: '20rem' },
      { id: 'd', type: 'text', label: 'Denominador', value: 'x^3-2x^2-5x+6', ancho: '20rem' },
      {
        type: 'presets', list: [
          { label: '(x³−5x²+7x−3)/(x³−2x²−5x+6)', title: 'S\'han cancel·lat dos factors', apply: function (c) { c.n.value = 'x^3-5x^2+7x-3'; c.d.value = 'x^3-2x^2-5x+6'; } },
          { label: '(x²−1)/(x²+2x+1)', title: 'Clàssic', apply: function (c) { c.n.value = 'x^2-1'; c.d.value = 'x^2+2x+1'; } },
          { label: '(x²−4)/(x²−4x+4)', title: 'Diferència de quadrats', apply: function (c) { c.n.value = 'x^2-4'; c.d.value = 'x^2-4x+4'; } },
          { label: '(2x²+4x)/(2x−4)', title: 'Factor comú', apply: function (c) { c.n.value = '2x^2+4x'; c.d.value = '2x-4'; } },
          { label: '(x⁴−1)/(x²+1)', title: 'Cancel·la un irreductible', apply: function (c) { c.n.value = 'x^4-1'; c.d.value = 'x^2+1'; } },
          { label: '(x+2)/(x²+3)', title: 'Ja és irreductible', apply: function (c) { c.n.value = 'x+2'; c.d.value = 'x^2+3'; } }
        ]
      }],
      seguro(function (v) {
        var n = P(v.n, 'el numerador'), d = P(v.d, 'el denominador');
        if (S.pEsCero(d)) return '<div class="mx-info">El denominador no pot ser el polinomi nul: no existeix la fracció.</div>';
        var Fx = new S.Frax(n, d);
        var res = S.fraxSimplifica(Fx);
        var h = S.expr('Fracció de partida', Fx.tex());
        h += S.paso(1, 'Es factoritzen numerador i denominador:' + KD(Fx.tex() + ' = ' + fraxFactTex(Fx)));
        h += S.paso(2, 'Valors que anul·len el denominador (cal excloure\'ls <b>abans</b> de simplificar): ' +
          restrTex(res.restricciones));
        h += S.paso(3, res.simplificable
          ? 'El màxim comú divisor de numerador i denominador és ' + K(S.pTexPar(res.comun)) +
          '. Es divideix a dalt i a baix entre aquest factor comú.'
          : 'El m.c.d. de numerador i denominador és una constant: la fracció ja està simplificada al màxim.');
        h += S.expr('Fracció simplificada', Fx.tex() + ' = ' + res.frax.tex());
        var nuevas = S.raicesDe(res.frax.d);
        var lista = function (rs) { return rs.map(function (r) { return K('x = ' + r.tex(true)); }).join(', '); };
        h += '<div class="ap-card"><b>Domini.</b> ' + (!res.restricciones.length
          ? 'Cap valor real no anul·la el denominador: les dues fraccions estan definides en tot $\\mathbb{R}$.'
          : 'La fracció inicial no està definida en ' + lista(res.restricciones) + '. ' +
            (nuevas.length ? 'La fracció simplificada només perd sentit en ' + lista(nuevas)
              : 'La fracció simplificada té sentit en tot $\\mathbb{R}$') +
            ', però les dues expressions són iguals <b>només</b> on ambdues tenen sentit: els valors cancel·lats segueixen fora del domini.') + '</div>';
        if (S.pGrado(res.frax.d) === 0) h += '<div class="mx-info">Després de simplificar el denominador és una constant: la fracció és en realitat un polinomi (excepte en els punts exclosos).</div>';
        return h;
      }));
  };

  /* ==================================================================
     8 · TACHAR MAL FRENTE A SIMPLIFICAR BIEN   (clave tacharMal)
     ================================================================== */
  R.tacharMal = function (node) {
    S.shell(node, 'Ratllar malament i simplificar bé',
      'L\'error més freqüent amb fraccions algebraiques és ratllar <b>sumants</b> en lloc de <b>factors</b>. ' +
      'Escriu numerador i denominador (p. ex. <code>x^2+3</code> i <code>x+3</code>) i un valor de prova; ' +
      'l\'applet fa el ratllat incorrecte i la simplificació correcta, i compara els resultats numèrics.',
      [{ id: 'n', type: 'text', label: 'Numerador', value: 'x^2+3', ancho: '18rem' },
      { id: 'd', type: 'text', label: 'Denominador', value: 'x+3', ancho: '18rem' },
      { id: 'x0', type: 'number', label: 'Valor de prova x', value: 2, min: -20, max: 20 },
      {
        type: 'presets', list: [
          { label: '(x²+3)/(x+3)', title: 'Ratllar el 3 és un error', apply: function (c) { c.n.value = 'x^2+3'; c.d.value = 'x+3'; c.x0.value = 2; } },
          { label: '(x²+2x)/(x²−4)', title: 'Aquí sí que hi ha factors comuns', apply: function (c) { c.n.value = 'x^2+2x'; c.d.value = 'x^2-4'; c.x0.value = 3; } },
          { label: '(2x+6)/(x+6)', title: 'El 6 no es pot ratllar', apply: function (c) { c.n.value = '2x+6'; c.d.value = 'x+6'; c.x0.value = 1; } },
          { label: '(x²−1)/(x−1)', title: 'Simplificació correcta', apply: function (c) { c.n.value = 'x^2-1'; c.d.value = 'x-1'; c.x0.value = 4; } },
          { label: '(x³+x)/(x²+x)', title: 'Factor comú x', apply: function (c) { c.n.value = 'x^3+x'; c.d.value = 'x^2+x'; c.x0.value = 2; } }
        ]
      }],
      seguro(function (v) {
        var n = P(v.n, 'el numerador'), d = P(v.d, 'el denominador');
        if (S.pEsCero(d)) return '<div class="mx-info">El denominador no pot ser el polinomi nul.</div>';
        var x0 = S.entero(v.x0, -20, 20, 'El valor de prova');
        var Fx = new S.Frax(n, d);
        var h = S.expr('Fracció', Fx.tex());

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
          h += '<div class="ap-card ap-card-ko"><span class="ap-card-tit">El que NO es pot fer</span>' +
            'Ratllar el sumand ' + K(termino) + ' a dalt i a baix: ' +
            (malTex ? KD(Fx.tex() + ' \\ne ' + malTex) : KD(Fx.tex() + ' \\ne \\text{(el denominador s\'anul}{\\cdot}\\text{laria)}')) +
            'Els sumands <b>no</b> es cancel·len. Només es cancel·len els factors d\'un producte, perquè cancel·lar és ' +
            'dividir numerador i denominador entre el mateix polinomi, i en dividir una suma s\'han de dividir <b>tots</b> els termes, no esborrar-ne només un.</div>';
          var vn = S.pEvalNum(n, x0), vd = S.pEvalNum(d, x0);
          var filas = [];
          if (vd !== 0) {
            filas.push(['expressió original', K('\\dfrac{' + S.kf(vn, 3) + '}{' + S.kf(vd, 3) + '} = ' + S.kf(vn / vd, 4))]);
            if (malTex) {
              var wn = S.pEvalNum(n2, x0), wd = S.pEvalNum(d2, x0);
              filas.push(['després del ratllat incorrecte', wd === 0 ? 'no es pot avaluar' : K('\\dfrac{' + S.kf(wn, 3) + '}{' + S.kf(wd, 3) + '} = ' + S.kf(wn / wd, 4))]);
            }
            var sn = S.pEvalNum(res.frax.n, x0), sd = S.pEvalNum(res.frax.d, x0);
            filas.push(['després de simplificar bé', sd === 0 ? 'no es pot avaluar' : K('\\dfrac{' + S.kf(sn, 3) + '}{' + S.kf(sd, 3) + '} = ' + S.kf(sn / sd, 4))]);
            h += S.tabla(['Expressió avaluada en x = ' + S.etq(x0, 0), 'Valor'], filas);
          } else {
            h += '<div class="mx-info">En ' + K('x = ' + S.kf(x0, 0)) + ' el denominador s\'anul·la: tria un altre valor de prova per a comparar.</div>';
          }
        }
        h += '<div class="ap-card ap-card-ok"><span class="ap-card-tit">El que sí que es pot fer</span>' +
          'Factoritzar i cancel·lar factors comuns:' + KD(Fx.tex() + ' = ' + fraxFactTex(Fx) + ' = ' + res.frax.tex()) +
          (res.simplificable
            ? 'El factor comú cancel·lat és ' + K(S.pTexPar(res.comun)) + '.'
            : 'Aquí numerador i denominador no tenen cap factor comú: la fracció ja estava simplificada, ' +
            'i per això qualsevol «ratllat» hauria estat un error.') +
          '<br>Restriccions del domini: ' + restrTex(res.restricciones) + '</div>';
        return h;
      }));
  };

  /* ==================================================================
     9 · SUMA Y RESTA DE FRACCIONES ALGEBRAICAS   (clave sumaFrax)
     ================================================================== */
  R.sumaFrax = function (node) {
    S.shell(node, 'Sumar i restar fraccions algebraiques',
      'Escriu els quatre polinomis (dos numeradors i dos denominadors), per exemple <code>1</code>, ' +
      '<code>x-1</code>, <code>1</code>, <code>x+1</code>. L\'applet calcula el m.c.m. dels denominadors, ' +
      'amplia cada fracció, suma o resta els numeradors i simplifica el resultat.',
      [{ id: 'n1', type: 'text', label: 'Numerador 1', value: 'x+3', ancho: '14rem' },
      { id: 'd1', type: 'text', label: 'Denominador 1', value: 'x^2-1', ancho: '14rem' },
      { id: 'op', type: 'select', label: 'Operació', value: '+', options: [{ value: '+', label: 'sumar' }, { value: '-', label: 'restar' }] },
      { id: 'n2', type: 'text', label: 'Numerador 2', value: '2x-5', ancho: '14rem' },
      { id: 'd2', type: 'text', label: 'Denominador 2', value: 'x+1', ancho: '14rem' },
      {
        type: 'presets', list: [
          { label: '(x+3)/(x²−1) + (2x−5)/(x+1)', title: 'El m.c.m. és x²−1', apply: function (c) { c.n1.value = 'x+3'; c.d1.value = 'x^2-1'; c.n2.value = '2x-5'; c.d2.value = 'x+1'; c.op.value = '+'; } },
          { label: '1/(x−1) + 1/(x+1)', title: 'Denominadors primers entre si', apply: function (c) { c.n1.value = '1'; c.d1.value = 'x-1'; c.n2.value = '1'; c.d2.value = 'x+1'; c.op.value = '+'; } },
          { label: '(x²−4x+4)/(x²−4) − 6x/(x+2)', title: 'Resta amb factorització', apply: function (c) { c.n1.value = 'x^2-4x+4'; c.d1.value = 'x^2-4'; c.n2.value = '6x'; c.d2.value = 'x+2'; c.op.value = '-'; } },
          { label: '(3x−2)/(x²+x) + 4/(x²−1)', title: 'm.c.m. amb tres factors', apply: function (c) { c.n1.value = '3x-2'; c.d1.value = 'x^2+x'; c.n2.value = '4'; c.d2.value = 'x^2-1'; c.op.value = '+'; } },
          { label: '2x/(x+1) − 3/x', title: 'Denominadors senzills', apply: function (c) { c.n1.value = '2x'; c.d1.value = 'x+1'; c.n2.value = '3'; c.d2.value = 'x'; c.op.value = '-'; } }
        ]
      }],
      seguro(function (v) {
        var A = new S.Frax(P(v.n1, 'el numerador de la primera fracció'), P(v.d1, 'el denominador de la primera fracció'));
        var B = new S.Frax(P(v.n2, 'el numerador de la segona fracció'), P(v.d2, 'el denominador de la segona fracció'));
        var signo = v.op === '-' ? -1 : 1;
        var SU = S.fraxSuma(A, B, signo);
        var op = signo > 0 ? ' + ' : ' - ';
        var h = S.expr('Operació', A.tex() + op + B.tex());
        h += S.paso(1, 'Es factoritzen els denominadors:' +
          KD(T(A.d) + ' = ' + S.factorizaTexPol(S.factorizaPol(A.d), 'x', 'entera') + ' \\qquad ' +
            T(B.d) + ' = ' + S.factorizaTexPol(S.factorizaPol(B.d), 'x', 'entera')));
        h += S.paso(2, 'El denominador comú és el m.c.m. dels dos: ' +
          KD('\\text{m.c.m.} = ' + S.factorizaTexPol(S.factorizaPol(SU.comun), 'x', 'entera') + ' = ' + T(SU.comun)));
        h += S.paso(3, 'Cada fracció s\'amplia multiplicant a dalt i a baix pel que li falta: la primera per ' +
          K(S.pTexPar(SU.fa)) + ' i la segona per ' + K(S.pTexPar(SU.fb)) + '.' +
          KD('\\dfrac{' + T(SU.na) + '}{' + T(SU.comun) + '}' + op + '\\dfrac{' + T(SU.nb) + '}{' + T(SU.comun) + '}'));
        h += S.paso(4, 'Amb el mateix denominador, s\'opera només amb els numeradors:' +
          KD('\\dfrac{\\left(' + T(SU.na) + '\\right)' + op + '\\left(' + T(SU.nb) + '\\right)}{' + T(SU.comun) + '} = ' + SU.bruto.tex()));
        var res = S.fraxSimplifica(SU.bruto);
        h += S.paso(5, res.simplificable
          ? 'El resultat encara es pot simplificar: es cancel·la el factor comú ' + K(S.pTexPar(res.comun)) + '.'
          : 'El resultat ja està simplificat: numerador i denominador no tenen factors comuns.');
        h += S.expr('Resultat', A.tex() + op + B.tex() + ' = ' + res.frax.tex());
        h += S.expr('Amb el denominador factoritzat', res.frax.tex() + ' = \\dfrac{' + T(res.frax.n) + '}{' +
          S.factorizaTexPol(S.factorizaPol(res.frax.d)) + '}');
        var todas = {};
        S.raicesDe(A.d).concat(S.raicesDe(B.d)).forEach(function (r) { todas[r.txt()] = r; });
        var lista = Object.keys(todas).map(function (k2) { return todas[k2]; });
        h += '<div class="ap-card"><b>Domini.</b> L\'operació només té sentit on cap dels denominadors ' +
          'de partida s\'anul·la: ' + restrTex(lista) + ' Deixa sempre el denominador factoritzat per a veure\'l d\'una ullada.</div>';
        return h;
      }));
  };

  /* ==================================================================
     10 · PRODUCTO, DIVISIÓN E INVERSA   (clave multiDivFrax)
     ================================================================== */
  R.multiDivFrax = function (node) {
    S.shell(node, 'Producte, divisió i inversa de fraccions algebraiques',
      'Escriu les dues fraccions i tria l\'operació. Exemple: numeradors <code>x^2-1</code> i <code>x</code>, ' +
      'denominadors <code>x</code> i <code>x+1</code>. En el producte es multipliquen numeradors i denominadors; ' +
      'en la divisió es multiplica la primera per la <b>inversa</b> de la segona.',
      [{ id: 'n1', type: 'text', label: 'Numerador 1', value: 'x^2-1', ancho: '14rem' },
      { id: 'd1', type: 'text', label: 'Denominador 1', value: 'x^2+x', ancho: '14rem' },
      { id: 'op', type: 'select', label: 'Operació', value: '*', options: [{ value: '*', label: 'multiplicar' }, { value: ':', label: 'dividir' }] },
      { id: 'n2', type: 'text', label: 'Numerador 2', value: 'x+1', ancho: '14rem' },
      { id: 'd2', type: 'text', label: 'Denominador 2', value: 'x-1', ancho: '14rem' },
      {
        type: 'presets', list: [
          { label: '(x²−1)/(x²+x) · (x+1)/(x−1)', title: 'Producte amb cancel·lacions', apply: function (c) { c.n1.value = 'x^2-1'; c.d1.value = 'x^2+x'; c.n2.value = 'x+1'; c.d2.value = 'x-1'; c.op.value = '*'; } },
          { label: '(x²−4)/(x+3) : (x−2)/(x+3)', title: 'Divisió senzilla', apply: function (c) { c.n1.value = 'x^2-4'; c.d1.value = 'x+3'; c.n2.value = 'x-2'; c.d2.value = 'x+3'; c.op.value = ':'; } },
          { label: '(x²+2x+1)/(x²−1) : (x+1)/x', title: 'Divisió amb factorització', apply: function (c) { c.n1.value = 'x^2+2x+1'; c.d1.value = 'x^2-1'; c.n2.value = 'x+1'; c.d2.value = 'x'; c.op.value = ':'; } },
          { label: '3x/(x−2) · (x²−4)/(9x²)', title: 'Coeficients numèrics', apply: function (c) { c.n1.value = '3x'; c.d1.value = 'x-2'; c.n2.value = 'x^2-4'; c.d2.value = '9x^2'; c.op.value = '*'; } },
          { label: '1/(x+1) : 1/(x−1)', title: 'Només inverses', apply: function (c) { c.n1.value = '1'; c.d1.value = 'x+1'; c.n2.value = '1'; c.d2.value = 'x-1'; c.op.value = ':'; } }
        ]
      }],
      seguro(function (v) {
        var A = new S.Frax(P(v.n1, 'el numerador de la primera fracció'), P(v.d1, 'el denominador de la primera fracció'));
        var B = new S.Frax(P(v.n2, 'el numerador de la segona fracció'), P(v.d2, 'el denominador de la segona fracció'));
        var divide = v.op === ':';
        if (divide && S.pEsCero(B.n))
          return '<div class="mx-info">No es pot dividir entre una fracció de numerador nul: seria dividir entre 0.</div>';
        var h = S.expr('Operació', A.tex() + (divide ? ' : ' : ' \\cdot ') + B.tex());
        if (divide) {
          h += S.paso(1, 'La inversa de la segona fracció s\'obté intercanviant numerador i denominador:' +
            KD('\\left(' + B.tex() + '\\right)^{-1} = \\dfrac{' + T(B.d) + '}{' + T(B.n) + '}'));
          h += S.paso(2, 'Dividir és multiplicar per la inversa:' +
            KD(A.tex() + ' : ' + B.tex() + ' = ' + A.tex() + ' \\cdot \\dfrac{' + T(B.d) + '}{' + T(B.n) + '}'));
        } else {
          h += S.paso(1, 'Es multipliquen numeradors entre si i denominadors entre si, sense desenvolupar encara res.');
        }
        var bruto = divide ? S.fraxDiv(A, B) : S.fraxMult(A, B);
        h += S.paso(divide ? 3 : 2, 'Abans de multiplicar convé factoritzar tot i cancel·lar:' +
          KD('\\dfrac{' + S.factorizaTexPol(S.factorizaPol(bruto.n)) + '}{' + S.factorizaTexPol(S.factorizaPol(bruto.d)) + '}'));
        var res = S.fraxSimplifica(bruto);
        h += S.paso(divide ? 4 : 3, res.simplificable
          ? 'S\'ha cancel·lat el factor comú ' + K(S.pTexPar(res.comun)) + '.'
          : 'No hi ha factors comuns que cancel·lar.');
        h += S.expr('Resultat', A.tex() + (divide ? ' : ' : ' \\cdot ') + B.tex() + ' = ' + res.frax.tex());
        var lista = {};
        S.raicesDe(A.d).concat(S.raicesDe(B.d)).forEach(function (r) { lista[r.txt()] = r; });
        if (divide) S.raicesDe(B.n).forEach(function (r) { lista[r.txt()] = r; });
        h += '<div class="ap-card"><b>Domini.</b> ' + enMayuscula(restrTex(Object.keys(lista).map(function (k2) { return lista[k2]; }))) +
          (divide ? ' En una divisió també cal excloure els valors que anul·len el <b>numerador</b> de la segona fracció, perquè aquest numerador passa al denominador.' : '') +
          '</div>';
        return h;
      }));
  };

  /* ==================================================================
     11 · FRACCIONES COMPLEJAS (DE DOS PISOS)   (clave fraxCompleja)
     ================================================================== */
  R.fraxCompleja = function (node) {
    S.shell(node, 'Fraccions de dos pisos',
      'Es calcula la fracció complexa $\\dfrac{\\;\\frac{A}{B} + \\frac{C}{D}\\;}{\\;\\frac{E}{F}\\;}$. ' +
      'Escriu els sis polinomis, per exemple <code>1</code>, <code>x</code>, <code>1</code>, <code>x+1</code>, ' +
      '<code>1</code>, <code>x</code>. Primer se suma el pis de dalt, després es divideix pel de baix.',
      [{ id: 'a', type: 'text', label: 'A', value: '1', ancho: '9rem' },
      { id: 'b', type: 'text', label: 'B', value: 'x', ancho: '9rem' },
      { id: 'c', type: 'text', label: 'C', value: '1', ancho: '9rem' },
      { id: 'd', type: 'text', label: 'D', value: 'x+1', ancho: '9rem' },
      { id: 'e', type: 'text', label: 'E', value: '1', ancho: '9rem' },
      { id: 'f', type: 'text', label: 'F', value: 'x^2+x', ancho: '9rem' },
      {
        type: 'presets', list: [
          { label: '(1/x + 1/(x+1)) : (1/(x²+x))', title: 'Es simplifica del tot', apply: function (c) { c.a.value = '1'; c.b.value = 'x'; c.c.value = '1'; c.d.value = 'x+1'; c.e.value = '1'; c.f.value = 'x^2+x'; } },
          { label: '(1 + 1/x) : (1 − 1/x)', title: 'La forma més habitual', apply: function (c) { c.a.value = '1'; c.b.value = '1'; c.c.value = '1'; c.d.value = 'x'; c.e.value = 'x-1'; c.f.value = 'x'; } },
          { label: '(x/(x−1) + 1/(x+1)) : (x/(x²−1))', title: 'Denominadors factorizables', apply: function (c) { c.a.value = 'x'; c.b.value = 'x-1'; c.c.value = '1'; c.d.value = 'x+1'; c.e.value = 'x'; c.f.value = 'x^2-1'; } },
          { label: '(2/x + 3/x²) : (1/x²)', title: 'Mateix denominador a dalt', apply: function (c) { c.a.value = '2'; c.b.value = 'x'; c.c.value = '3'; c.d.value = 'x^2'; c.e.value = '1'; c.f.value = 'x^2'; } }
        ]
      }],
      seguro(function (v) {
        var A = new S.Frax(P(v.a, 'el polinomi A'), P(v.b, 'el polinomi B'));
        var B2 = new S.Frax(P(v.c, 'el polinomi C'), P(v.d, 'el polinomi D'));
        var C2 = new S.Frax(P(v.e, 'el polinomi E'), P(v.f, 'el polinomi F'));
        if (S.pEsCero(C2.n)) return '<div class="mx-info">El pis de baix no pot ser zero: escriu un numerador E diferent del polinomi nul.</div>';
        var arriba = S.fraxSuma(A, B2, 1);
        var h = S.expr('Fracció complexa',
          '\\dfrac{\\;' + A.tex() + ' + ' + B2.tex() + '\\;}{\\;' + C2.tex() + '\\;}');
        h += S.paso(1, 'S\'opera el pis de dalt amb el m.c.m. dels seus denominadors, ' + K(T(arriba.comun)) + ':' +
          KD(A.tex() + ' + ' + B2.tex() + ' = ' + arriba.bruto.tex()));
        var arribaS = S.fraxSimplifica(arriba.bruto);
        if (arribaS.simplificable) h += S.paso(2, 'Aquest resultat se simplifica cancel·lant ' + K(S.pTexPar(arribaS.comun)) + ':' +
          KD(arriba.bruto.tex() + ' = ' + arribaS.frax.tex()));
        h += S.paso(arribaS.simplificable ? 3 : 2, 'Una fracció de dos pisos és una divisió: es multiplica el pis de dalt per la inversa del de baix.' +
          KD('\\dfrac{\\;' + arribaS.frax.tex() + '\\;}{\\;' + C2.tex() + '\\;} = ' + arribaS.frax.tex() + ' \\cdot \\dfrac{' + T(C2.d) + '}{' + T(C2.n) + '}'));
        var total = S.fraxSimplifica(S.fraxDiv(arribaS.frax, C2));
        h += S.expr('Resultat', total.frax.tex());
        var lista = {};
        [A.d, B2.d, C2.d, C2.n, arriba.comun].forEach(function (p2) {
          S.raicesDe(p2).forEach(function (r) { lista[r.txt()] = r; });
        });
        h += '<div class="ap-card"><b>Domini.</b> ' + enMayuscula(restrTex(Object.keys(lista).map(function (k2) { return lista[k2]; }))) +
          ' En una fracció de dos pisos cal vigilar els denominadors dels tres nivells, inclòs el numerador ' +
          'del pis de baix, que acaba sota de tot.</div>';
        h += '<p class="ap-note">Truc: també pots multiplicar numerador i denominador de la fracció gran pel ' +
          'm.c.m. de tots els denominadors petits; desapareixen de cop els dos pisos.</p>';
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
    return grupos.every(function (g) { return S.pGrado(S.parsePol(g, 'x', 'un factor')) <= 1; });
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
          e.pista = 'És una diferència de quadrats: $a^{2}-b^{2}=(a+b)(a-b)$.';
        } else {
          var r1 = elige([-4, -3, -2, -1, 1, 2, 3, 4]), r2 = elige([-3, -2, -1, 1, 2, 3]);
          p = S.pMult(S.pDe([-r1, 1]), S.pDe([-r2, 1]));
          e.pista = 'Resol l\'equació de segon grau i escriu $(x-x_1)(x-x_2)$.';
        }
      } else if (nivel === 'medio') {
        var s1 = elige([-3, -2, -1, 1, 2, 3]), s2 = elige([-3, -2, -1, 1, 2, 3]), s3 = elige([-2, -1, 1, 2, 3]);
        p = S.pMult(S.pMult(S.pDe([-s1, 1]), S.pDe([-s2, 1])), S.pDe([-s3, 1]));
        e.pista = 'Grau 3: cerca una arrel entre els divisors del terme independent i baixa el grau amb Ruffini.';
      } else {
        var t1 = elige([-3, -2, -1, 1, 2, 3]), t2 = elige([-2, -1, 1, 2]), t3 = elige([-2, -1, 1, 2, 3]);
        var q = elige([2, 3]);
        p = S.pMult(S.pMult(S.pDe([-t1, 1]), S.pDe([-t2, 1])), S.pDe([-t3, 1]));
        p = S.pMult(p, S.pDe([-1, q]));    /* factor (qx - 1): raíz fraccionaria */
        e.pista = 'El coeficient principal no és 1: els candidats a arrel són $\\frac{p}{q}$ amb $p$ divisor del terme independent i $q$ divisor del coeficient principal.';
        k = q;
      }
      e.p = p;
      e.enun = 'Factoritza el polinomi $P(x) = ' + T(p) + '$.';
      e.solTex = T(p) + ' = ' + S.factorizaTexPol(S.factorizaPol(p), 'x', 'entera');
      e.nivel = nivel;
      return e;
    }

    S.shell(node, 'Entrenador de factorització',
      'Tria el nivell, factoritza el polinomi que apareix i escriu la resposta com a producte: ' +
      '<code>(x-1)(x+2)</code>, <code>2(x-1)^2(x+3)</code> o <code>(2x-1)(x+1)</code>. ' +
      'L\'applet multiplica el teu producte i el compara amb el polinomi original, així que s\'accepta qualsevol factorització ' +
      'equivalent en factors de grau 1. El botó «Un altre polinomi» en genera un de nou.',
      [{
        id: 'nivel', type: 'select', label: 'Nivell', value: 'medio',
        options: [{ value: 'basico', label: 'bàsic (grau 2)' }, { value: 'medio', label: 'mitjà (grau 3, arrels enteres)' },
        { value: 'avanzado', label: 'avançat (grau 4, arrel fraccionària)' }]
      },
      { id: 'resp', type: 'text', label: 'La teva factorització', value: '', ancho: '20rem', place: 'per exemple (x-1)(x+2)' },
      { id: 'ver', type: 'check', label: 'Mostra la solució', value: false },
      {
        type: 'button', id: 'otro', label: 'Un altre polinomi', click: function (ctl) {
          est.ej = null;
          if (ctl.resp) ctl.resp.value = '';
          if (ctl.ver) ctl.ver.checked = false;
        }
      },
      {
        type: 'presets', list: [
          { label: 'nivell bàsic', apply: function (c) { c.nivel.value = 'basico'; est.ej = null; c.resp.value = ''; c.ver.checked = false; } },
          { label: 'nivell mitjà', apply: function (c) { c.nivel.value = 'medio'; est.ej = null; c.resp.value = ''; c.ver.checked = false; } },
          { label: 'nivell avançat', apply: function (c) { c.nivel.value = 'avanzado'; est.ej = null; c.resp.value = ''; c.ver.checked = false; } },
          { label: 'veure una solució d\'exemple', apply: function (c) { c.ver.checked = true; } }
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
          try { dado = S.parsePol(txt, 'x', 'la teva factorització'); }
          catch (x) { msg = x.message; }
          if (!dado) h += '<div class="ap-ko">No entenc la resposta. ' + S.esc(msg) + '</div>';
          else if (S.pIgual(dado, e.p) && !estaFactorizada(txt)) h += '<div class="ap-ko">' + S.badge('gairebé', 'info') +
            ' La teva expressió val el mateix que el polinomi, però encara no està factoritzada del tot: escriu-la com a producte de factors de grau 1, com <code>(x-1)(x+2)</code>. Pista: ' + e.pista + '</div>';
          else if (S.pIgual(dado, e.p)) h += '<div class="ap-ok">' + S.badge('correcte', 'si') +
            ' En multiplicar el teu producte surt exactament ' + K(T(e.p)) + '.</div>';
          else h += '<div class="ap-ko">' + S.badge('encara no', 'no') + ' El teu producte val ' + K(T(dado)) +
            ', i hauria de valer ' + K(T(e.p)) + '. Pista: ' + e.pista + '</div>';
        } else {
          h += '<div class="mx-info">Pista: ' + e.pista + '</div>';
        }
        if (v.ver === true || v.ver === 'true') h += S.expr('Solució', e.solTex);
        else h += '<div class="mx-info">Marca «Mostra la solució» només quan ho hagis intentat: l\'aprenentatge està en l\'intent.</div>';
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
        e.enun = 'Simplifica la fracció algebraica $' + e.frax.tex() + '$ i indica els valors exclosos del domini.';
        e.pista = 'Factoritza numerador i denominador i cancel·la el factor comú; els valors exclosos són les arrels del denominador <b>original</b>.';
        e.sol = S.fraxSimplifica(e.frax).frax;
      } else if (nivel === 'medio') {
        a = elige([-2, -1, 1, 2]); b = elige([-3, 3, 4]);
        var A = new S.Frax(S.pDe([1]), lin(a)), B = new S.Frax(S.pDe([1]), lin(b));
        var su = S.fraxSuma(A, B, 1);
        e.frax = null;
        e.enun = 'Efectua i simplifica $' + A.tex() + ' + ' + B.tex() + '$.';
        e.pista = 'El denominador comú és el producte dels dos, perquè són primers entre si.';
        e.sol = S.fraxSimplifica(su.bruto).frax;
      } else {
        a = elige([-2, -1, 1, 2]); b = elige([-3, -2, 2, 3]); c = elige([-1, 1, 2]);
        var A2 = new S.Frax(S.pMult(lin(a), lin(b)), lin(c));
        var B2 = new S.Frax(lin(a), S.pMult(lin(c), lin(c)));
        e.enun = 'Efectua i simplifica $' + A2.tex() + ' : ' + B2.tex() + '$.';
        e.pista = 'Dividir és multiplicar per la inversa; factoritza abans de multiplicar i cancel·la.';
        e.sol = S.fraxSimplifica(S.fraxDiv(A2, B2)).frax;
      }
      e.nivel = nivel;
      return e;
    }

    S.shell(node, 'Entrenador de fraccions algebraiques',
      'Tria el nivell, resol l\'exercici i escriu el teu resultat en dues caselles: numerador i denominador, ' +
      'per exemple <code>x-1</code> i <code>x+2</code>. L\'applet comprova l\'equivalència amb productes creuats, ' +
      'així que s\'accepta qualsevol fracció equivalent (per exemple $\\frac{2x-2}{2x+4}$).',
      [{
        id: 'nivel', type: 'select', label: 'Nivell', value: 'basico',
        options: [{ value: 'basico', label: 'bàsic (simplificar)' }, { value: 'medio', label: 'mitjà (sumar)' },
        { value: 'avanzado', label: 'avançat (dividir)' }]
      },
      { id: 'rn', type: 'text', label: 'Numerador de la teva resposta', value: '', ancho: '14rem', place: 'x-1' },
      { id: 'rd', type: 'text', label: 'Denominador de la teva resposta', value: '', ancho: '14rem', place: 'x+2' },
      { id: 'ver', type: 'check', label: 'Mostra la solució', value: false },
      {
        type: 'button', id: 'otro', label: 'Un altre exercici', click: function (ctl) {
          est.ej = null;
          if (ctl.rn) ctl.rn.value = '';
          if (ctl.rd) ctl.rd.value = '';
          if (ctl.ver) ctl.ver.checked = false;
        }
      },
      {
        type: 'presets', list: [
          { label: 'nivell bàsic', apply: function (c) { c.nivel.value = 'basico'; est.ej = null; c.rn.value = ''; c.rd.value = ''; c.ver.checked = false; } },
          { label: 'nivell mitjà', apply: function (c) { c.nivel.value = 'medio'; est.ej = null; c.rn.value = ''; c.rd.value = ''; c.ver.checked = false; } },
          { label: 'nivell avançat', apply: function (c) { c.nivel.value = 'avanzado'; est.ej = null; c.rn.value = ''; c.rd.value = ''; c.ver.checked = false; } },
          { label: 'veure una solució d\'exemple', apply: function (c) { c.ver.checked = true; } }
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
          try { n2 = S.parsePol(tn, 'x', 'el numerador de la teva resposta'); d2 = S.parsePol(td, 'x', 'el denominador de la teva resposta'); }
          catch (x) { msg = x.message; }
          if (!n2 || !d2) h += '<div class="ap-ko">No entenc la resposta. ' + S.esc(msg) + '</div>';
          else if (S.pEsCero(d2)) h += '<div class="ap-ko">El denominador d\'una fracció algebraica no pot ser 0.</div>';
          else if (S.pIgual(S.pMult(n2, e.sol.d), S.pMult(d2, e.sol.n)) && S.fraxSimplifica(new S.Frax(n2, d2)).simplificable)
            h += '<div class="ap-ko">' + S.badge('gairebé', 'info') +
              ' La teva fracció és equivalent, però encara es pot simplificar: numerador i denominador tenen un factor comú. Pista: ' + e.pista + '</div>';
          else if (S.pIgual(S.pMult(n2, e.sol.d), S.pMult(d2, e.sol.n)))
            h += '<div class="ap-ok">' + S.badge('correcte', 'si') + ' La teva fracció és equivalent a l\'esperada: ' +
              K(S.pTexPar(n2) + ' \\cdot \\left(' + T(e.sol.d) + '\\right) = ' + S.pTexPar(d2) + ' \\cdot \\left(' + T(e.sol.n) + '\\right)') + '.</div>';
          else h += '<div class="ap-ko">' + S.badge('encara no', 'no') +
            ' Els productes creuats no coincideixen. Pista: ' + e.pista + '</div>';
        } else {
          h += '<div class="mx-info">Emplena les dues caselles per a la correcció. Pista: ' + e.pista + '</div>';
        }
        if (v.ver === true || v.ver === 'true') h += S.expr('Solució', e.sol.tex());
        else h += '<div class="mx-info">Intenta l\'exercici en paper abans de mirar la solució.</div>';
        return h;
      }));
  };

  S.extraC = true;
})();
