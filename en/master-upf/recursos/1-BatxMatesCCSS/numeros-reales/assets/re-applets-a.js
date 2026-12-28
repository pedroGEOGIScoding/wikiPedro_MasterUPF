/* =====================================================================
   re-applets-a.js · Tema 1 «Números reales» · 1.º Bachillerato CCSS
   Ruta: 1-BatxMatesCCSS/numeros-reales/assets/re-applets-a.js

   MÓDULO A · apartados 1 a 4:
     1 Números racionales      clasifica, fracDecimal, generatriz, densidad
     2 Números irracionales    irracionales, raizDos, aureo
     3 Reales y recta real     rectaZoom, valorAbsoluto, raicesPitagoras
     4 Intervalos y entornos   intervalos, operaIntervalos, entornos

   Depende del núcleo window.RE (assets/re-applets.js). Sin librerías
   externas, sin OJS, sin CDN: solo JS de navegador.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.RE;
  if (!S) { console.error('[real] unloaded re-applets.js'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, nc = S.nc, kf = S.kf, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales compartidas por los applets del módulo
     ================================================================== */

  /* Detecta si una tira de cifras decimales acaba con un bloque
     repetido al menos tres veces: así distinguimos 0,464646… (que es
     racional) de 0,1010010001… (que no lo es).                        */
  function bloqueRepetido(dec) {
    for (var L = 1; L <= 6; L++) {
      if (dec.length < 3 * L) break;
      var b1 = dec.slice(dec.length - L);
      var b2 = dec.slice(dec.length - 2 * L, dec.length - L);
      var b3 = dec.slice(dec.length - 3 * L, dec.length - 2 * L);
      if (b1 === b2 && b2 === b3) return b1;
    }
    return null;
  }

  /* Pinta una expresión decimal cifra a cifra, marcando el
     anteperiodo y el periodo con las clases del CSS del tema. */
  function cifrasHTML(signo, ent, antip, per, repes) {
    repes = repes || 3;
    var h = '<div class="ap-cifras">';
    h += '<span class="ap-cif">' + (signo < 0 ? '-' : '') + ent + '</span>';
    h += '<span class="ap-cif-sep">,</span>';
    var i;
    for (i = 0; i < antip.length; i++) {
      h += '<span class="ap-cif ap-cif-ante">' + antip.charAt(i) + '</span>';
    }
    if (per) {
      for (var r = 0; r < repes; r++) {
        for (i = 0; i < per.length; i++) {
          h += '<span class="ap-cif ap-cif-per">' + per.charAt(i) + '</span>';
        }
      }
      h += '<span class="ap-cif ap-cif-mudo">…</span>';
    }
    return h + '</div>';
  }

  /* Conjunto numérico mínimo al que pertenece un número escrito por el
     alumno. Devuelve { tex, val, conj, razon, dec }.
     Formatos admitidos: -7 · 24/36 · 0,25 · 1,272727… · 0,1010010001…
     pi · e · phi · sqrt2 · raiz(3)                                    */
  function analiza(t) {
    var bruto = String(t).trim();
    var s = bruto.toLowerCase().replace(/\s/g, '');
    if (!s) throw Error('There is an empty number on the list.');

    /* ¿acaba en puntos suspensivos? */
    var susp = /(\.\.\.|…)$/.test(s);
    if (susp) s = s.replace(/(\.\.\.|…)$/, '');

    var m;

    /* entero */
    if (/^[+-]?\d+$/.test(s)) {
      var z = Number(s);
      return {
        tex: String(z), val: z,
        conj: z >= 0 ? 'N' : 'Z',
        razon: z >= 0 ? 'It\'s a positive integer or zero, so it\'s already in $\\mathbb{N}$.'
          : 'It is a negative integer: it belongs to $\\mathbb{Z}$ but not to $\\mathbb{N}$.'
      };
    }

    /* fracción de enteros */
    if ((m = s.match(/^([+-]?\d+)\/(\d+)$/))) {
      if (Number(m[2]) === 0) throw Error('The denominator of «' + bruto + 'It\'s 0 and that doesn\'t define a number.');
      var f = new S.Frac(Number(m[1]), Number(m[2]));
      var d = S.decimalDeFraccion(Number(m[1]), Number(m[2]));
      if (f.esEntero()) {
        return {
          tex: '\\dfrac{' + m[1] + '}{' + m[2] + '} = ' + f.txt(), val: f.val(),
          conj: f.val() >= 0 ? 'N' : 'Z',
          razon: 'The fraction is simplified to an integer, and every integer is a very particular rational.'
        };
      }
      return {
        tex: f.tex(), val: f.val(), dec: d,
        conj: 'Q',
        razon: 'It is a quotient of integers with denominator other than 1: its decimal expression is ' +
          (d.tipo === 'exacto' ? 'exacta' : 'regular') + '.'
      };
    }

    /* decimal escrito con coma o punto */
    if ((m = s.match(/^([+-]?)(\d+)[.,](\d+)$/))) {
      var sg = m[1] === '-' ? -1 : 1, ente = m[2], deci = m[3];
      if (susp) {
        var blo = bloqueRepetido(deci);
        if (blo) {
          return {
            tex: (sg < 0 ? '-' : '') + ente + '{,}' + deci.slice(0, deci.length - 3 * blo.length) +
              '\\overline{' + blo + '}', val: sg * Number(ente + '.' + deci),
            conj: 'Q',
            razon: 'Decimals are repeated with period $' + blo + '$, and every periodic decimal can be written as a fraction.'
          };
        }
        return {
          tex: (sg < 0 ? '-' : '') + ente + '{,}' + deci + '\\ldots', val: sg * Number(ente + '.' + deci),
          conj: 'I',
          razon: 'It has infinite decimal places that do not form any period, so it cannot be written as a fraction.'
        };
      }
      var frx = new S.Frac(Number((sg < 0 ? '-' : '') + ente + deci), Math.pow(10, deci.length));
      return {
        tex: (sg < 0 ? '-' : '') + ente + '{,}' + deci, val: sg * Number(ente + '.' + deci),
        conj: 'Q',
        razon: 'Exact decimal: equals the fraction $' + frx.tex(true) + '$.'
      };
    }

    /* raíces cuadradas */
    if ((m = s.match(/^([+-]?)(?:sqrt|raiz|raíz|r)\(?(\d+)\)?$/))) {
      var n = Number(m[2]), neg = m[1] === '-' ? -1 : 1;
      var texr = (neg < 0 ? '-' : '') + '\\sqrt{' + n + '}';
      if (S.esCuadradoPerfecto(n)) {
        var raiz = neg * Math.round(Math.sqrt(n));
        return {
          tex: texr + ' = ' + raiz, val: raiz,
          conj: raiz >= 0 ? 'N' : 'Z',
          razon: 'Careful: $' + n + '$ is a perfect square, so the root is exact and the number is integer.'
        };
      }
      return {
        tex: texr, val: neg * Math.sqrt(n),
        conj: 'I',
        razon: 'As $' + n + '$ is not a perfect square, $\\sqrt{' + n + '}$ it\'s irrational.'
      };
    }

    /* constantes célebres */
    if (s === 'pi' || s === 'π') {
      return { tex: '\\pi', val: Math.PI, conj: 'I', razon: 'It is irrational (and also transcendent): it is not the root of any polynomial equation of integer coefficients.' };
    }
    if (s === 'e') {
      return { tex: 'e', val: Math.E, conj: 'I', razon: 'It is irrational and transcendent; it is the basis of the Neperian logarithms.' };
    }
    if (s === 'phi' || s === 'φ' || s === 'aureo' || s === 'áureo') {
      return { tex: '\\varphi', val: (1 + Math.sqrt(5)) / 2, conj: 'I', razon: 'The gold number is worth $\\dfrac{1+\\sqrt{5}}{2}$: it is irrational, though algebraic, because an exact radical appears.' };
    }

    throw Error('I don\'t understand."' + bruto + '». Write integers (-7), fractions with bar (24/36), ' +
      'decimals with comma (0.25), decimals with ellipsis (1.272727... or 0.1010001001...) ' +
      'or the words pi, e, phi, sqrt2, root(3).');
  }

  var NOMBRE = { N: 'naturales', Z: 'enteros', Q: 'racionales', I: 'irracionales' };
  var SIMB = { N: '\\mathbb{N}', Z: '\\mathbb{Z}', Q: '\\mathbb{Q}', I: '\\mathbb{I}' };

  /* ==================================================================
     APARTADO 1 · NÚMEROS RACIONALES
     ================================================================== */

  /* ---------------- 1.1 clasifica ---------------------------------- */
  R.clasifica = function (node) {
    S.shell(node, 'Classify real numbers',
      'Write several numbers separated by spaces and the applet tells which set each belongs to. ' +
      'Supported formats: integers <code>-7</code>, fractions with bar <code>24/36</code>, decimals with comma <code>0.25</code>, ' +
      'decimals with ellipsis points <code>1,272727...</code> or <code>0,1010010001...</code> and the words <code>pi</code>, <code>e</code>, <code>phi</code>, <code>sqrt2</code>, <code>raiz(3)</code>. ' +
      'Example input: <code>-7 24/36 0.25 sqrt2 pi</code>.',
      [{ id: 'lista', label: 'Numbers', type: 'text', value: '-7 24/36 0.25 sqrt2 pi', ancho: '340px' },
      {
        type: 'presets', list: [
          { label: '5 0/4 raiz(9) 1,5', apply: function (c) { c.lista.value = '5 0/4 raiz(9) 1,5'; } },
          { label: '1,272727… y 0,1010010001…', apply: function (c) { c.lista.value = '1,272727… 0,1010010001...'; } },
          { label: 'pi e phi', apply: function (c) { c.lista.value = 'pi e phi'; } },
          { label: 'roots', apply: function (c) { c.lista.value = 'sqrt2 root(3) root(16) root(50)'; } }
        ]
      }],
      function (v) {
        var partes = String(v.lista).trim().split(/\s+/).filter(Boolean);
        if (!partes.length) throw Error('Write at least one number. Example: -7 24/36 0.25 sqrt2 pi');
        if (partes.length > 8) throw Error('At most 8 numbers, so that the table and the figure are read well.');

        var filas = [], puntos = [], cuenta = { N: 0, Z: 0, Q: 0, I: 0 };
        partes.forEach(function (t) {
          var a = analiza(t);
          cuenta[a.conj]++;
          var cadena = a.conj === 'N' ? '\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}'
            : a.conj === 'Z' ? '\\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}'
              : a.conj === 'Q' ? '\\mathbb{Q} \\subset \\mathbb{R}' : '\\mathbb{I} \\subset \\mathbb{R}';
          filas.push([
            K(a.tex),
            '<span class="ap-conj"><span class="ap-num-chip n-' + a.conj + '">' + SIMB[a.conj].replace('\\mathbb{', '').replace('}', '') + '</span></span> ' + NOMBRE[a.conj],
            K(cadena),
            nc(a.val, 6),
            a.razon
          ]);
          if (Number.isFinite(a.val) && Math.abs(a.val) < 50) puntos.push({ x: a.val, tex: a.tex, col: a.conj === 'I' ? COL.morado : COL.azul });
        });

        var vals = puntos.map(function (p) { return p.x; });
        var fig = '';
        if (vals.length) {
          var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
          if (hi - lo < 1) { lo -= 1; hi += 1; }
          var marg = (hi - lo) * 0.15;
          fig = S.rectaReal({
            min: lo - marg, max: hi + marg, W: 1000, H: 250, paso: (hi - lo + 2 * marg) / 10, dec: 2,
            puntos: puntos, titulo: 'They are all real numbers: they occupy a point on the line',
            cap: 'Rationals appear in blue and irrationals in purple, but in the real line there is no visible difference between them: the two types of number fill the line without leaving gaps.'
          });
        }

        return S.tabla(['Number', 'Minimum set', 'Chain of inclusions', 'Approximate value', 'Why'], filas) +
          S.kvs(['Natural: <b>' + cuenta.N + '</b>', 'Non-natural integers: <b>' + cuenta.Z + '</b>',
            'Rationals not integers: <b>' + cuenta.Q + '</b>', 'Irrational: <b>' + cuenta.I + '</b>']) +
          fig +
          '<div class="mx-info">Remember the chain $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}$ and that $\\mathbb{I} = \\mathbb{R} - \\mathbb{Q}$. ' +
          'An irrational number is never rational, but it is real.</div>';
      });
  };

  /* ---------------- 1.2 fracDecimal ------------------------------- */
  R.fracDecimal = function (node) {
    S.shell(node, 'From fraction to decimal',
      'Write the numerator and denominator and the applet does the whole division step by step, detects the period and classifies the decimal expression. ' +
      'Input format: two whole numbers, one in each box. Example: numerator <code>7</code> and denominator <code>12</code> give $0{,}58\\overline{3}$.',
      [{ id: 'a', label: 'Numberer', type: 'number', value: 7, min: -9999, max: 9999 },
      { id: 'b', label: 'Denominator', type: 'number', value: 12, min: 1, max: 9999 },
      { id: 'ver', label: 'See the long division', type: 'check', value: true },
      {
        type: 'presets', list: [
          { label: '3/8 exacto', title: 'Denominator with only factors 2', apply: function (c) { c.a.value = 3; c.b.value = 8; } },
          { label: '1/7 pure newspaper', apply: function (c) { c.a.value = 1; c.b.value = 7; } },
          { label: '7/12 mixed periodic', apply: function (c) { c.a.value = 7; c.b.value = 12; } },
          { label: '1/11', apply: function (c) { c.a.value = 1; c.b.value = 11; } },
          { label: '11/400', apply: function (c) { c.a.value = 11; c.b.value = 400; } },
          { label: '1/47', title: 'Very long period', apply: function (c) { c.a.value = 1; c.b.value = 47; } }
        ]
      }],
      function (v) {
        var a = S.entero(v.a, -99999, 99999, 'The numerator');
        var b = S.entero(v.b, 1, 99999, 'The denominator');
        var f = new S.Frac(a, b);                      /* representante canónico */
        var num = Number(f.n), den = Number(f.d);
        var d = S.decimalDeFraccion(a, b, 60);

        /* Criterio de clasificación: se mira el denominador YA simplificado */
        var fac = S.factoriza(den);
        var soloDosCinco = fac.every(function (p) { return p[0] === 2 || p[0] === 5; });
        var otros = fac.filter(function (p) { return p[0] !== 2 && p[0] !== 5; })
          .map(function (p) { return p[0]; });

        var etiqueta = d.tipo === 'entero' ? 'whole number'
          : d.tipo === 'exacto' ? 'decimal Accurate'
            : d.tipo === 'puro' ? 'pure periodic decimal'
              : d.tipo === 'mixto' ? 'decimal periodic mixed' : 'decimal with a lot of numbers';
        var clase = d.tipo === 'exacto' || d.tipo === 'entero' ? 'si' : 'info';

        var h = S.resultado(K(S.decimalTex(d)), 'decimal expression of $' + f.tex(true) + '$');
        h += S.kvs([
          'Canonical Representative: $' + f.tex(true) + '$',
          'Type: ' + S.badge(etiqueta, clase),
          'Anteperiod: <b>' + (d.antip || '—') + '</b>',
          'Period: <b>' + (d.per || '—') + '</b>',
          'Length of period: <b>' + (d.per ? d.per.length : 0) + '</b>'
        ]);
        h += cifrasHTML(d.signo, d.ent, d.antip, d.per, d.per ? Math.max(2, Math.ceil(6 / d.per.length)) : 0);

        h += S.paso(1, 'The fraction is simplified to <b>canonical Representative</b>: $\\dfrac{' + a + '}{' + b +
          '} = ' + f.tex(true) + '$. The type of decimal depends only on this irreducible denominator.', 'ap-paso-clave');
        h += S.paso(2, 'The denominator is factored: $' + den + ' = ' + (fac.length ? S.factorizaTex(den) : '1') + '$.');
        h += S.paso(3, soloDosCinco
          ? 'Only the factors $2$ and $5$, which form $10$, appear. That is why the division ends: the decimal expression is <b>exact</b>.'
          : 'The prime factor appears ' + otros.join(' and ') + 'which does not divide any power from $10$. That is why the division never ends: the decimal expression is <b>periodic</b>.',
          'ap-paso-clave');
        if (d.per) {
          h += S.paso(4, d.tipo === 'puro'
            ? 'The period starts right behind the coma, so it\'s <b>pure Newspaper</b>: $' + S.decimalTex(d) + '$.'
            : 'In front of the period are the figures $' + d.antip + '$ (the <b> antecedent</b>), so it is <b> a mixed periodic</b>: $' + S.decimalTex(d) + '$.');
          h += S.paso(5, 'The period has a maximum $' + (den - 1) + '$ figures: the possible remains when dividing between $' + den +
            '$ are $1, 2, \\ldots, ' + (den - 1) + '$, and as soon as a rest is repeated the whole block of figures is repeated.');
        }

        if (v.ver && d.pasos.length) {
          var filas = d.pasos.slice(0, 14).map(function (p, i) {
            return { celdas: [String(i + 1), K(String(p.resto)), K(p.resto + ' \\cdot 10 = ' + p.num), K(String(p.cifra)), K(String(p.nuevo))] };
          });
          h += '<div class="mx-info">Long division: in each row a zero is added to the rest, divided by ' + den +
            ' and the rest moves to the next row. When a remainder is repeated, the period is repeated.</div>';
          h += S.tabla(['Step', 'Rest', 'It goes down a zero', 'Decimal figure', 'New Rest'], filas);
          if (d.pasos.length > 14) h += '<div class="mx-info">The first 14 rows of ' + d.pasos.length + '.</div>';
        }
        return h;
      });
  };

  /* ---------------- 1.3 generatriz -------------------------------- */
  R.generatriz = function (node) {
    S.shell(node, 'Generating fraction',
      'Break the decimal expression into three pieces and the applet reconstructs the fraction with the general rule. ' +
      'Input format: the <b> integer part</b> is a number; the <b> antecedent period</b> and the <b>period</b> are strips of digits (leave them empty if there are none). ' +
      'Example: for $2{,}58\\overline{3}$ write whole part <code>2</code>, anteperiod <code>58</code> and period <code>3</code>.',
      [{ id: 'sg', label: 'Sign', type: 'select', value: '1', options: [{ value: '1', label: '+' }, { value: '-1', label: '−' }] },
      { id: 'ent', label: 'Whole part', type: 'number', value: 2, min: 0, max: 99999 },
      { id: 'ant', label: 'Anteperiod', type: 'text', value: '58', place: 'figures or empty', ancho: '130px' },
      { id: 'per', label: 'Period', type: 'text', value: '3', place: 'figures or empty', ancho: '130px' },
      {
        type: 'presets', list: [
          { label: '0,4747…', apply: function (c) { c.sg.value = '1'; c.ent.value = 0; c.ant.value = ''; c.per.value = '47'; } },
          { label: '8,35 exacto', apply: function (c) { c.sg.value = '1'; c.ent.value = 8; c.ant.value = '35'; c.per.value = ''; } },
          { label: '9,464646…', apply: function (c) { c.sg.value = '1'; c.ent.value = 9; c.ant.value = ''; c.per.value = '46'; } },
          { label: '0,999…', title: 'The result is surprising', apply: function (c) { c.sg.value = '1'; c.ent.value = 0; c.ant.value = ''; c.per.value = '9'; } },
          { label: '3,267123123…', apply: function (c) { c.sg.value = '1'; c.ent.value = 3; c.ant.value = '267'; c.per.value = '123'; } },
          { label: '−1,5999…', apply: function (c) { c.sg.value = '-1'; c.ent.value = 1; c.ant.value = '5'; c.per.value = '9'; } }
        ]
      }],
      function (v) {
        var sg = Number(v.sg) < 0 ? -1 : 1;
        var ent = S.entero(v.ent, 0, 999999, 'The whole part');
        var ant = String(v.ant || '').replace(/\s/g, '');
        var per = String(v.per || '').replace(/\s/g, '');
        if (!/^\d*$/.test(ant)) throw Error('The preperiod can only contain figures from 0 to 9, without coma or signs. Example: 58');
        if (!/^\d*$/.test(per)) throw Error('The period can only contain figures from 0 to 9, without coma or signs. Example: 3');
        if (ant.length + per.length > 9) throw Error('Use a maximum of 9 digits between the preperiod and the period.');

        var h, sig = sg < 0 ? '-' : '';
        var texNum = sig + ent + (ant || per ? '{,}' + ant + (per ? '\\overline{' + per + '}' : '') : '');
        h = S.resultado(K(texNum), 'starting decimal expression');
        h += cifrasHTML(sg, ent, ant, per, per ? 3 : 0);

        if (!per) {
          /* decimal exacto: se multiplica por la potencia de 10 justa */
          if (!ant) {
            var fe = new S.Frac(sg * ent, 1);
            return h + S.paso(1, 'There is no decimal part: the number is already integer, $' + fe.tex(true) + '$.') +
              '<div class="mx-info">Everything is rational: it is written with denominator $1$.</div>';
          }
          var p10 = Math.pow(10, ant.length);
          var fx = new S.Frac(Number(sig + String(ent) + ant), p10);
          h += S.paso(1, 'It is called $x = ' + texNum + '$. As there is $' + ant.length + '$ decimal places, multiplied by $10^{' + ant.length + '} = ' + p10 + '$:');
          h += S.paso(2, '$' + p10 + 'x = ' + sig + ent + ant + '$, from where $x = \\dfrac{' + sig + ent + ant + '}{' + p10 + '}$.');
          h += S.paso(3, 'It is simplified by dividing by the greatest common divisor: ' +
            '$\\text{m.c.d.}(' + Math.abs(Number(String(ent) + ant)) + ', ' + p10 + ') = ' + S.mcd(Number(String(ent) + ant), p10) + '$.', 'ap-paso-clave');
          h += KD('x = ' + fx.tex() + (fx.esEntero() ? '' : ' = ' + kf(fx.val(), 8)));
          return h + '<div class="mx-info">Fast rule for exact decimals: in the numerator goes the number without the comma; in the denominator, a $1$ followed by as many zeros as there are decimal places.</div>';
        }

        /* periódico puro o mixto: fórmula general */
        var g = S.fraccionDeDecimal(sg, ent, ant, per);
        var nueves = '9'.repeat(per.length), ceros = '0'.repeat(ant.length);
        var k1 = ant.length + per.length, k2 = ant.length;

        h += S.paso(1, 'It is called $x = ' + texNum + '$ it seeks to multiply by two powers of $10$ let them leave <b>the same decimal tail</b>.');
        h += S.paso(2, 'Multiplying by $10^{' + k1 + '}$ the period is just behind the coma: $10^{' + k1 + '}x = ' +
          sig + g.todo + '{,}\\overline{' + per + '}$.');
        h += S.paso(3, ant.length
          ? 'Multiplying by $10^{' + k2 + '}$ only the numbers from the pre-period are left out: $10^{' + k2 + '}x = ' + sig + g.sin + '{,}\\overline{' + per + '}$.'
          : 'Multiplying by $10^{0} = 1$ leaves the number as it is: $x = ' + sig + g.sin + '{,}\\overline{' + per + '}$.');
        h += S.paso(4, 'When subtracting, the infinite decimal places are canceled because they are identical:', 'ap-paso-clave');
        h += KD('(10^{' + k1 + '} - 10^{' + k2 + '})\\,x = ' + sig + g.todo + ' - ' + (sg < 0 ? '(' + sig + g.sin + ')' : g.sin) +
          ' = ' + sig + g.num);
        h += S.paso(5, 'And as $10^{' + k1 + '} - 10^{' + k2 + '} = ' + nueves + ceros + '$, it is directly the <b>generating fraction</b>:');
        h += KD('x = \\dfrac{' + sig + g.todo + ' - ' + g.sin + '}{' + nueves + ceros + '} = \\dfrac{' + sig + g.num + '}{' + g.den + '} = ' + g.frac.tex());
        h += S.paso(6, 'Check: Splitting again retrieves the starting decimal expression.');

        var comp = S.decimalDeFraccion(Number(g.frac.n), Number(g.frac.d), 40);
        /* Comprobación numérica: se reconstruye el decimal con el periodo
           repetido varias veces y se compara con el valor de la fracción. */
        var esperado = sg * (ent + Number('0.' + ant + per + per + per + per));
        var iguales = Math.abs(g.frac.val() - esperado) < 1e-5;
        h += S.resultado(K(g.frac.tex()), 'irreducible generating fraction') +
          S.kvs(['Return to decimal: $' + S.decimalTex(comp) + '$',
            'Value: <b>' + nc(g.frac.val(), 8) + '</b>',
            iguales ? S.badge('coincide', 'si') : S.badge('review the figures', 'avi')]);
        h += '<div class="mx-info">General rule: <b>numerator</b> = (all figures up to the end of the period) − (the figures up to the end of the pre-period); ' +
          '<b>denominator</b> = tantos $9$ as figures have the period, followed by $0$ as figures have the foreperiod.</div>';
        if (per === '9' && !ant) h += '<div class="mx-info">Test with $0{,}\\overline{9}$: the fraction gives exactly $1$. It is not a mistake or an approximation: ' +
          'the two decimal expressions name the same point on the line.</div>';
        return h;
      });
  };

  /* ---------------- 1.4 densidad ---------------------------------- */
  R.densidad = function (node) {
    S.shell(node, 'Density of Rationals',
      'Choose two numbers and the applet makes as many numbers as you want between them, first with the midpoint and then with the repeated arithmetic mean. ' +
      'Input format: in each box, an integer, a decimal with comma or a fraction with bar. They are also valid <code>pi</code>, <code>e</code>, <code>sqrt2</code>. ' +
      'Example: <code>1/3</code> and <code>2/5</code>.',
      [{ id: 'a', label: 'First issue', type: 'text', value: '1/3', ancho: '150px' },
      { id: 'b', label: 'Second issue', type: 'text', value: '2/5', ancho: '150px' },
      { id: 'n', label: 'How many intermediate', type: 'range', value: 4, min: 1, max: 7 },
      {
        type: 'presets', list: [
          { label: '0 y 1', apply: function (c) { c.a.value = '0'; c.b.value = '1'; } },
          { label: '1.41 and sqrt2', apply: function (c) { c.a.value = '1,41'; c.b.value = 'sqrt2'; } },
          { label: '3,14 and pi', apply: function (c) { c.a.value = '3,14'; c.b.value = 'pi'; } },
          { label: '7/10 y 71/100', apply: function (c) { c.a.value = '7/10'; c.b.value = '71/100'; } }
        ]
      }],
      function (v) {
        var A = S.valorSimbolico(v.a), B = S.valorSimbolico(v.b);
        if (A.v === B.v) throw Error('The two numbers are the same: between a number and itself there is nothing. Change one of the two, for example 1/3 and 2/5.');
        var a = Math.min(A.v, B.v), b = Math.max(A.v, B.v);
        var n = S.entero(v.n, 1, 7, 'The number of intermediate numbers');

        /* Método de la media reiterada: cada paso vuelve a partir por la mitad */
        var lista = [], izq = a, der = b;
        for (var i = 0; i < n; i++) {
          var m = (izq + der) / 2;
          lista.push(m);
          der = m;                                    /* nos acercamos a a */
        }

        var filas = lista.map(function (m, i) {
          return [String(i + 1), K(kf(m, 10)), K(kf(m - a, 10)), i === 0 ? 'midpoint of the two extremes' : 'midpoint between the previous number and the far left'];
        });

        var puntos = [{ x: a, tex: 'a', col: COL.azulOsc }, { x: b, tex: 'b', col: COL.azulOsc }];
        lista.forEach(function (m, i) { puntos.push({ x: m, tex: 'm_{' + (i + 1) + '}', col: COL.rojo, arriba: i % 2 === 0 }); });

        var fig = S.rectaReal({
          min: a - (b - a) * 0.25, max: b + (b - a) * 0.25, W: 1050, H: 300,
          paso: (b - a) * 1.5 / 10, dec: Math.max(2, Math.min(8, Math.ceil(-Math.log10(b - a)) + 3)),
          tramos: [{ a: a, b: b, col: 'rgba(25,118,210,.18)', alto: 22 }],
          puntos: puntos,
          titulo: 'Between two different real numbers fit infinite numbers',
          cap: 'Each red dot is the arithmetic mean of the previous one with the far left. The process never ends: that is why it is said that $\\mathbb{Q}$ and $\\mathbb{R}$ son <b>dense</b>.'
        });

        /* Un racional y un irracional concretos entre a y b */
        var rac = null, den = 1;
        for (var d = 1; d <= 100000 && rac === null; d *= 10) {
          var cand = Math.ceil(a * d + 1) / d;
          if (cand > a && cand < b) { rac = new S.Frac(Math.ceil(a * d + 1), d); den = d; }
        }
        var irr = a + (b - a) / Math.SQRT2;

        return S.resultado(K(kf((a + b) / 2, 10)), 'midpoint $\\dfrac{a+b}{2}$ of $' + A.tex + '$ y $' + B.tex + '$') +
          S.kvs(['$a = ' + A.tex + ' \\approx ' + kf(a, 8) + '$', '$b = ' + B.tex + ' \\approx ' + kf(b, 8) + '$',
            'Distance: $b - a\\approx ' + kf(b - a, 10) + '$']) +
          S.tabla(['Step', 'Intermediate number', 'Distance to the far left', 'How it was obtained'], filas) +
          fig +
          S.paso(1, 'If $a < b$, the mean always follows $a < \\dfrac{a+b}{2} < b$: it is enough to add $a$ and $b$ to the two parts of the inequality and divide by 2.', 'ap-paso-clave') +
          S.paso(2, 'The process can be repeated over either of the two pieces, so <b> no two real numbers are pasted </b>: between any two there are infinites.') +
          S.paso(3, (rac ? 'A rational of the interval: $' + rac.tex(true) + ' \\approx ' + kf(rac.val(), 8) + '$. ' : '') +
            'An irrational interval: $a + \\dfrac{b-a}{\\sqrt{2}} \\approx ' + kf(irr, 10) + '$, because by adding a rational to a small irrational the result is still irrational.') +
          '<div class="mx-info">Important consequence: there is no "next number" to $\\dfrac{1}{2}$ in $\\mathbb{Q}$ or $\\mathbb{R}$. In $\\mathbb{Z}$ yes, it is the $\\ldots$ good, the next of $3$ is $4$; in $\\mathbb{R}$ the question has no answer.</div>';
      });
  };

  /* ==================================================================
     APARTADO 2 · NÚMEROS IRRACIONALES
     ================================================================== */

  var BASES = [
    { value: 'sqrt2', label: '√2', tex: '\\sqrt{2}', val: Math.SQRT2 },
    { value: 'sqrt3', label: '√3', tex: '\\sqrt{3}', val: Math.sqrt(3) },
    { value: 'sqrt5', label: '√5', tex: '\\sqrt{5}', val: Math.sqrt(5) },
    { value: 'pi', label: 'π', tex: '\\pi', val: Math.PI },
    { value: 'e', label: 'e', tex: 'e', val: Math.E },
    { value: 'phi', label: 'φ', tex: '\\varphi', val: (1 + Math.sqrt(5)) / 2 }
  ];
  function baseDe(v) {
    for (var i = 0; i < BASES.length; i++) if (BASES[i].value === v) return BASES[i];
    return BASES[0];
  }

  /* Reglas de formación: fabrican decimales infinitos no periódicos */
  function cifrasRegla(regla, cuantas) {
    var s = '', k = 1;
    if (regla === 'naturales') { while (s.length < cuantas) { s += String(k); k++; } }
    else if (regla === 'pares') { while (s.length < cuantas) { s += String(2 * k); k++; } }
    else if (regla === 'impares') { while (s.length < cuantas) { s += String(2 * k - 1); k++; } }
    else if (regla === 'unos') { while (s.length < cuantas) { s += '1' + '0'.repeat(k); k++; } }
    else { /* cuadrados */ while (s.length < cuantas) { s += String(k * k); k++; } }
    return s.slice(0, cuantas);
  }
  var TEXTOREGLA = {
    naturales: 'behind the comma all followed natural numbers are written',
    pares: 'behind the comma all even numbers are written in a row',
    impares: 'behind the comma all odd numbers are written in a row',
    unos: 'behind the comma goes a 1, then a 1 with a zero, then a 1 with two zeros...',
    cuadrados: 'the squares 1, 4, 9, 16, 25... are written behind the comma.'
  };

  /* ---------------- 2.1 irracionales ------------------------------ */
  R.irracionales = function (node) {
    S.shell(node, 'Making irrational numbers',
      'Choose a method and the applet builds an irrational number and explains why it is. ' +
      'Input format: the <b>rational number</b> is written as integer, decimal with comma or fraction with bar (<code>3</code>, <code>-1.5</code>, <code>7/4</code>); ' +
      'the <b>radicating</b> it is a natural number. Example: "add" method, rational <code>1</code> and base <code>√5</code> give $1+\\sqrt{5}$.',
      [{
        id: 'modo', label: 'Method', type: 'select', value: 'suma', options: [
          { value: 'suma', label: 'racional + irracionto the' },
          { value: 'producto', label: 'rational · irrational' },
          { value: 'raiz', label: 'square root not exact' },
          { value: 'regla', label: 'number formation rule' }]
      },
      { id: 'a', label: 'Rational number', type: 'text', value: '1', ancho: '120px' },
      {
        id: 'base', label: 'Irrational starting', type: 'select', value: 'sqrt5',
        options: BASES.map(function (b) { return { value: b.value, label: b.label }; })
      },
      { id: 'n', label: 'Radicando', type: 'number', value: 50, min: 2, max: 9999 },
      {
        id: 'regla', label: 'Rule', type: 'select', value: 'naturales', options: [
          { value: 'naturales', label: 'all natural' },
          { value: 'pares', label: 'all Pairs' },
          { value: 'impares', label: 'all the odd' },
          { value: 'unos', label: 'some separated by zeros' },
          { value: 'cuadrados', label: 'perfect Squares' }]
      },
      {
        type: 'presets', list: [
          { label: '(1+√5)/2', apply: function (c) { c.modo.value = 'suma'; c.a.value = '1'; c.base.value = 'sqrt5'; } },
          { label: '3·√5', apply: function (c) { c.modo.value = 'producto'; c.a.value = '3'; c.base.value = 'sqrt5'; } },
          { label: '2 − π', apply: function (c) { c.modo.value = 'suma'; c.a.value = '2'; c.base.value = 'pi'; } },
          { label: '√50', apply: function (c) { c.modo.value = 'raiz'; c.n.value = 50; } },
          { label: '√49 (trampa)', apply: function (c) { c.modo.value = 'raiz'; c.n.value = 49; } },
          { label: '0,1234567891011…', apply: function (c) { c.modo.value = 'regla'; c.regla.value = 'naturales'; } }
        ]
      }],
      function (v) {
        var h = '';
        if (v.modo === 'raiz') {
          var n = S.entero(v.n, 2, 999999, 'El radicando');
          var perf = S.esCuadradoPerfecto(n);
          h += S.resultado(K('\\sqrt{' + n + '}'), perf ? 'exact root: is an integer' : 'inaccurate root: irrational number');
          h += S.kvs(['Approximate value: <b>' + nc(Math.sqrt(n), 10) + '</b>',
            'Factoring: $' + n + ' = ' + S.factorizaTex(n) + '$',
          perf ? S.badge('racional', 'no') : S.badge('irracional', 'si')]);
          if (perf) {
            h += S.paso(1, 'When factoring, <b>all</b> exponents are pairs, so the root is exact: $\\sqrt{' + n + '} = ' + Math.round(Math.sqrt(n)) + '$, a whole number.', 'ap-paso-avi');
            h += '<div class="mx-info">Frequent error: Irrationalize any number with the root symbol.$\\sqrt{49}$,$\\sqrt{0{,}25}$ or $\\sqrt{\\dfrac{9}{16}}$ are rational.</div>';
          } else {
            var impar = S.factoriza(n).filter(function (p) { return p[1] % 2 === 1; });
            h += S.paso(1, 'The radicand is factored: $' + n + ' = ' + S.factorizaTex(n) + '$.');
            h += S.paso(2, 'The cousin $' + impar[0][0] + '$ appears with exponent <b>odd</b> ($' + impar[0][1] +
              '$), so you can\'t divide it into two equal halves: the root is not exact.', 'ap-paso-clave');
            h += S.paso(3, 'General rule: if $n$ is a natural number that <b> is not </b> is perfect square, then $\\sqrt{n}$ is irrational.');
            var sr = S.simplificaRadical(n, 2, 1);
            if (sr.fuera !== 1) h += S.paso(4, 'Factors can be extracted: $\\sqrt{' + n + '} = ' + S.radTex(sr.fuera, 2, sr.dentro) +
              '$, but there\'s still an exact root inside.');
          }
          return h;
        }

        if (v.modo === 'regla') {
          var cif = cifrasRegla(v.regla, 40);
          h += S.resultado(K('0{,}' + cif.slice(0, 26) + '\\ldots'), 'irrational number built with a rule');
          h += cifrasHTML(1, 0, cif.slice(0, 30), '', 0);
          h += S.paso(1, 'Rule used: ' + TEXTOREGLA[v.regla] + '.');
          h += S.paso(2, 'The figures go on forever and <b>never</b> a fixed block is repeated, because the numbers that are written are increasingly longer.', 'ap-paso-clave');
          h += S.paso(3, 'Since there is no period, the number cannot be written as a fraction: it is irrational.');
          h += S.tabla(['Rule', 'Number', 'First figures'],
            Object.keys(TEXTOREGLA).map(function (k2) {
              return [k2, K('0{,}' + cifrasRegla(k2, 18) + '\\ldots'), TEXTOREGLA[k2]];
            }));
          h += '<div class="mx-info">With this method you build as many irrationals as you want: just invent a rule that does not end up repeating itself.</div>';
          return h;
        }

        /* suma y producto de racional por irracional */
        var A = S.valorSimbolico(v.a);
        var b = baseDe(v.base);
        var suma = v.modo === 'suma';
        var val = suma ? A.v + b.val : A.v * b.val;
        var texop = suma ? A.tex + ' + ' + b.tex : (A.tex === '1' ? b.tex : A.tex + ' \\cdot ' + b.tex);
        var cero = !suma && A.v === 0;

        h += S.resultado(K(texop + ' \\approx ' + kf(val, 10)), cero ? 'attention: the product by 0 is rational' : 'irrational number');
        h += S.kvs(['Rational: $' + A.tex + '$', 'Irrational: $' + b.tex + ' \\approx ' + kf(b.val, 10) + '$',
        cero ? S.badge('racional', 'no') : S.badge('irracional', 'si')]);
        if (cero) {
          h += S.paso(1, 'Careful with the case $0 \\cdot ' + b.tex + ' = 0$: $0$ is rational. The product rule requires that the rational be <b> other than zero</b>.', 'ap-paso-avi');
          return h;
        }
        h += S.paso(1, 'We assume the opposite: that $' + texop + '$ rational, say equal to a number $r \\in \\mathbb{Q}$.');
        h += S.paso(2, suma
          ? 'Then $' + b.tex + ' = r - ' + A.tex + '$, and the remainder of two rationals is rational.'
          : 'Then $' + b.tex + ' = \\dfrac{r}{' + A.tex + '}$, and the quotient of two rationals (with nonzero denominator) is rational.');
        h += S.paso(3, 'But $' + b.tex + '$ it is irrational: contradiction. Therefore $' + texop + '$ <b>no</b> it is rational.', 'ap-paso-clave');
        h += S.paso(4, 'Training rules that are constantly used: yes $a \\in \\mathbb{Q}$ and $b \\in \\mathbb{I}$, then $a + b \\in \\mathbb{I}$, $a - b \\in \\mathbb{I}$, ' +
          'and if so $a \\neq 0$, also $a \\cdot b \\in \\mathbb{I}$ and $\\dfrac{b}{a} \\in \\mathbb{I}$.');
        h += S.tabla(['Operation', 'Result', 'Example'],
          [['racional + irracionto the', S.badge('always irrational', 'si'), K('2 + \\sqrt{3}')],
          ['rational (not null) · irrational', S.badge('always irrational', 'si'), K('3\\sqrt{5}')],
          ['irrational + irracional', S.badge('it can be anyone', 'avi'), K('\\sqrt{2} + (-\\sqrt{2}) = 0')],
          ['irrational · irrational', S.badge('it can be anyone', 'avi'), K('\\sqrt{2} \\cdot \\sqrt{2} = 2')],
          ['irrational squared', S.badge('it can be anyone', 'avi'), K('(\\sqrt[4]{2})^{2} = \\sqrt{2}')]]);
        h += '<div class="mx-info">Note the asymmetry: mixing a rational with an irrational always gives irrational, but mixing two irrationals does not guarantee anything.</div>';
        return h;
      });
  };

  /* ---------------- 2.2 raizDos ----------------------------------- */
  R.raizDos = function (node) {
    S.shell(node, 'The irrationality of the root of 2',
      'The applet reconstructs the proof by reduction to absurdity and lets you try to find a fraction that gives the exact root. ' +
      'Input format: the <b>radicando</b> is a natural number greater than 1 and the <b>test denominator</b> is a natural. ' +
      'Example: radicando <code>2</code> and denominator <code>70</code> give the Fraction $99/70$, almost right but not right.',
      [{ id: 'n', label: 'Radicando', type: 'number', value: 2, min: 2, max: 999 },
      { id: 'q', label: 'Test denominator', type: 'number', value: 70, min: 1, max: 100000 },
      {
        type: 'presets', list: [
          { label: '√2 with q = 5', apply: function (c) { c.n.value = 2; c.q.value = 5; } },
          { label: '√2 with q = 408', apply: function (c) { c.n.value = 2; c.q.value = 408; } },
          { label: '√3', apply: function (c) { c.n.value = 3; c.q.value = 71; } },
          { label: '√7', apply: function (c) { c.n.value = 7; c.q.value = 100; } },
          { label: '√9 (this is accurate)', apply: function (c) { c.n.value = 9; c.q.value = 1; } }
        ]
      },
      {
        type: 'button', id: 'otro', label: 'another denominator', click: function (ctl) {
          ctl.q.value = 2 + Math.floor(Math.random() * 900);
        }
      }],
      function (v) {
        var n = S.entero(v.n, 2, 999999, 'El radicando');
        var q = S.entero(v.q, 1, 1000000, 'The test denominator');
        var perf = S.esCuadradoPerfecto(n);
        var raiz = Math.sqrt(n);
        var h = '';

        /* Intento del alumno: la mejor fracción con ese denominador */
        var p = Math.round(raiz * q);
        var izq = p * p, der = n * q * q;
        h += S.resultado(K('\\sqrt{' + n + '} \\approx \\dfrac{' + p + '}{' + q + '} = ' + kf(p / q, 10)),
          'best denominator fraction $' + q + '$');
        h += S.kvs(['$p^2 = ' + S.milTex(izq) + '$', '$' + n + 'q^2 = ' + S.milTex(der) + '$',
          'Difference: $' + S.milTex(Math.abs(izq - der)) + '$',
        izq === der ? S.badge('Exact equality!', 'si') : S.badge('they are never the same', 'no'),
          'Error: $' + kf(Math.abs(p / q - raiz), 12) + '$']);

        if (perf) {
          h += S.paso(1, '$' + n + '$ is a perfect square, so $\\sqrt{' + n + '} = ' + Math.round(raiz) +
            '$ is a whole number and can be written as a fraction. Change the radicand for one that is not perfect square (2, 3, 5, 6, 7, 8, 10...) to see the demonstration.', 'ap-paso-avi');
          return h;
        }

        /* Aproximaciones racionales cada vez mejores */
        var apr = S.raizContinua(raiz, 7);
        h += S.tabla(['Fraction', 'Value', 'Square of fraction', 'Error'],
          apr.map(function (a) {
            return [K('\\dfrac{' + a.p + '}{' + a.q + '}'), K(kf(a.val, 10)),
              K('\\dfrac{' + S.milTex(a.p * a.p) + '}{' + S.milTex(a.q * a.q) + '} = ' + kf(a.p * a.p / (a.q * a.q), 10)),
              K(kf(a.err, 12))];
          }));
        h += '<div class="mx-info">The fractions get as close as you want, but none is right: the square always stays a little above or a little below $' + n + '$.</div>';

        if (n === 2) {
          h += S.paso(1, 'It is supposed to be the opposite of what you want to prove: that $\\sqrt{2}$ <b> yes </b> is rational. Then it can be written $\\sqrt{2} = \\dfrac{p}{q}$ with $p$ and $q$ integers, $q \\neq 0$ and the fraction <b> irreducible</b> (already simplified).');
          h += S.paso(2, 'Raising to the square: $2 = \\dfrac{p^2}{q^2}$, that is $p^2 = 2q^2$.');
          h += S.paso(3, 'Then $p^2$ is even. And if the square of a number is even, so is the number (the square of an odd is odd). So $p$ is par: $p = 2k$.', 'ap-paso-clave');
          h += S.paso(4, 'Substituting: $(2k)^2 = 2q^2 \\Rightarrow 4k^2 = 2q^2 \\Rightarrow q^2 = 2k^2$. With the same reasoning, $q$ is also even.');
          h += S.paso(5, 'Contradiction: $p$ and $q$ are the two pairs, so the fraction $\\dfrac{p}{q}$ could be simplified by $2$, and we had assumed that it was irreducible.', 'ap-paso-clave');
          h += S.paso(6, 'The initial assumption is impossible. Therefore $\\sqrt{2}$<b></b> is not rational: it is irrational.');
        } else {
          var impares = S.factoriza(n).filter(function (x) { return x[1] % 2 === 1; });
          var t = impares[0][0], et = impares[0][1];
          h += S.paso(1, 'It\'s supposed to $\\sqrt{' + n + '} = \\dfrac{p}{q}$ with the irreducible fraction. Elevating the square, $p^2 = ' + n + 'q^2$.');
          h += S.paso(2, 'The radicand is factored: $' + n + ' = ' + S.factorizaTex(n) + '$. The cousin $' + t + '$ appears with odd exponent $' + et + '$.');
          h += S.paso(3, 'In a square such as $p^2$ or $q^2$, <b>all</b> of the exponents of factorization are pairs.', 'ap-paso-clave');
          h += S.paso(4, 'But in $' + n + 'q^2$ the exponent of $' + t + '$ is odd more even, i.e <b>odd</b>. And in $p^2$ it is even. Two factorizations of the same number cannot disagree: contradiction.');
          h += S.paso(5, 'Therefore $\\sqrt{' + n + '}$ it\'s irrational. The same argument holds for the root of any natural that is not perfect square.');
        }

        /* Figura: el cuadrado unidad y su diagonal llevada a la recta */
        var W = 1020, H = 420, x0 = 90, y0 = 330, u = 230;
        var b = '';
        b += S.line(x0 - 60, y0, W - 40, y0, COL.eje, 2.6);
        b += S.poly([[W - 40, y0], [W - 58, y0 - 8], [W - 58, y0 + 8]], COL.eje, COL.eje);
        for (var i = 0; i <= 3; i++) {
          b += S.line(x0 + i * u, y0 - 8, x0 + i * u, y0 + 8, COL.gris, 2);
          b += S.txt(x0 + i * u, y0 + 34, String(i), { size: 18, fill: COL.gris });
        }
        b += S.rect(x0, y0 - u, u, u, 'rgba(25,118,210,.10)', COL.azul, { r: 0, sw: 2.4 });
        b += S.line(x0, y0, x0 + u, y0 - u, COL.rojo, 3);
        b += S.txt(x0 + u / 2, y0 + 60, '1', { size: 19, fill: COL.azul, weight: '700' });
        b += S.txt(x0 - 26, y0 - u / 2, '1', { size: 19, fill: COL.azul, weight: '700' });
        b += S.txt(x0 + u / 2 - 34, y0 - u / 2 - 6, 'd', { size: 20, fill: COL.rojo, weight: '700', style: 'italic' });
        /* arco de radio la diagonal */
        var xd = x0 + u * Math.SQRT2;
        b += S.path('M ' + (x0 + u) + ' ' + (y0 - u) + ' A ' + (u * Math.SQRT2) + ' ' + (u * Math.SQRT2) + ' 0 0 1 ' + xd + ' ' + y0,
          COL.rojo, 2, 'none', '6 5');
        b += S.circle(xd, y0, 9, COL.rojo, '#fff', 2.4);
        b += S.txt(xd, y0 - 20, '√2 ≈ 1,4142…', { size: 19, fill: COL.rojo, weight: '700' });
        b += S.txt(W / 2, 40, 'The diagonal of the square of side 1 measures √2', { size: 21, weight: '700', fill: COL.azulOsc });
        h += S.svgWrap(b, W, H, 'Square side 1 and its diagonal brought to the real line',
          'The diagonal exists, can be drawn and can be carried with the compass to the line line: it is a perfectly real number. What does not exist is the fraction that measures it.');
        h += '<div class="mx-info">This discovery was a scandal in the school of Pythagoras, who argued that everything could be measured with ratios of whole numbers. The diagonal of the simplest possible square proved no.</div>';
        return h;
      });
  };

  /* ---------------- 2.3 aureo ------------------------------------- */
  R.aureo = function (node) {
    S.shell(node, 'The number of gold',
      'Divide a segment in golden ratio and observe how the ratios of the Fibonacci sequence approach $\\varphi$. ' +
      'Input format: The <b>length of the segment</b> is a positive number (allows comma: <code>12,5</code>) and the <b>Fibonacci terms</b> are chosen with the slider. ' +
      'Example: length <code>10</code> and <code>12</code> terms.',
      [{ id: 'L', label: 'Length of segment', type: 'number', value: 10, min: 1, max: 1000, step: 0.5 },
      { id: 'k', label: 'Fibonacci Terms', type: 'range', value: 12, min: 4, max: 20 },
      {
        type: 'presets', list: [
          { label: 'segment of 1', apply: function (c) { c.L.value = 1; } },
          { label: 'ID: 85 × 53 mm', title: 'Almost a Golden Rectangle', apply: function (c) { c.L.value = 85; c.k.value = 10; } },
          { label: '20 terms', apply: function (c) { c.k.value = 20; } }
        ]
      }],
      function (v) {
        var L = S.real(v.L, 0.1, 100000, 'The length of the segment');
        var k = S.entero(v.k, 4, 20, 'The number of terms');
        var phi = (1 + Math.sqrt(5)) / 2;
        var a = L / phi, b = L - a;                  /* parte mayor y parte menor */

        var h = S.resultado(K('\\varphi = \\dfrac{1+\\sqrt{5}}{2} \\approx ' + kf(phi, 12)), 'number of gold or divine proportion');
        h += S.kvs(['Total segment: $' + kf(L, 4) + '$', 'Major part $a \\approx ' + kf(a, 6) + '$',
          'Minor part $b \\approx ' + kf(b, 6) + '$',
          '$\\dfrac{a+b}{a} \\approx ' + kf(L / a, 10) + '$', '$\\dfrac{a}{b} \\approx ' + kf(a / b, 10) + '$']);

        h += S.paso(1, 'The golden ratio consists of splitting a segment of length $a+b$ into two pieces so that <b>the total is to the larger piece what the larger piece is to the smaller one</b>:', 'ap-paso-clave');
        h += KD('\\dfrac{a+b}{a} = \\dfrac{a}{b} = \\varphi');
        h += S.paso(2, 'By calling $x = \\dfrac{a}{b}$ and dividing everything by $b$ we arrive at $\\dfrac{x+1}{x} = x$, i.e. the second degree equation');
        h += KD('x^2 - x - 1 = 0 \\quad \\Longrightarrow \\quad x = \\dfrac{1 \\pm \\sqrt{5}}{2}');
        h += S.paso(3, 'The positive solution is $\\varphi = \\dfrac{1+\\sqrt{5}}{2}$. As it appears $\\sqrt{5}$, it is irrational, and $1$ and $2$ are rational, ' +
          '$\\varphi$ it is irrational because of training rules.');
        h += S.paso(4, 'From $\\varphi^2 = \\varphi + 1$ two very elegant identities emerge: $\\varphi^2 \\approx ' + kf(phi * phi, 8) +
          '$ and $\\dfrac{1}{\\varphi} = \\varphi - 1 \\approx ' + kf(1 / phi, 8) + '$.');

        /* Figura: el segmento partido en proporción áurea + rectángulo áureo */
        /* Altura 470: deja sitio al pie de figura que va bajo el rectángulo áureo. */
        var W = 1040, H = 470, x0 = 70, ancho = 900, yS = 130;
        var xc = x0 + ancho / phi;
        var bd = '';
        bd += S.txt(W / 2, 44, 'Division of a segment in Golden Ratio', { size: 21, weight: '700', fill: COL.azulOsc });
        bd += S.line(x0, yS, x0 + ancho, yS, COL.azulOsc, 7);
        bd += S.line(x0, yS - 18, x0, yS + 18, COL.azulOsc, 3);
        bd += S.line(x0 + ancho, yS - 18, x0 + ancho, yS + 18, COL.azulOsc, 3);
        bd += S.line(xc, yS - 22, xc, yS + 22, COL.rojo, 3.4);
        bd += S.line(x0, yS - 40, xc, yS - 40, COL.rojo, 3);
        bd += S.line(xc, yS - 40, x0 + ancho, yS - 40, COL.verde, 3);
        bd += S.txt((x0 + xc) / 2, yS - 52, 'a = ' + nc(a, 4), { size: 19, fill: COL.rojo, weight: '700' });
        bd += S.txt((xc + x0 + ancho) / 2, yS - 52, 'b = ' + nc(b, 4), { size: 19, fill: COL.verde, weight: '700' });
        bd += S.txt(x0 + ancho / 2, yS + 46, 'a + b = ' + nc(L, 4), { size: 19, fill: COL.azulOsc, weight: '700' });
        /* rectángulo áureo con el cuadrado dentro */
        var hR = 190, wR = hR * phi, xR = (W - wR) / 2, yR = 210;
        bd += S.rect(xR, yR, wR, hR, 'rgba(25,118,210,.08)', COL.azul, { r: 0, sw: 2.4 });
        bd += S.rect(xR, yR, hR, hR, 'rgba(46,125,50,.10)', COL.verde, { r: 0, sw: 2.2 });
        bd += S.txt(xR + hR / 2, yR + hR / 2 + 8, 'cuadrado', { size: 18, fill: COL.verde, weight: '700' });
        bd += S.txt(xR + hR + (wR - hR) / 2, yR + hR / 2 + 8, 'áureo', { size: 17, fill: COL.azul, weight: '700' });
        bd += S.txt(xR + wR / 2, yR + hR + 34, 'Golden rectangle: removing one square leaves another golden rectangle', { size: 17, fill: COL.gris });
        h += S.svgWrap(bd, W, H, 'Segment divided into golden ratio and golden rectangle',
          'The golden rectangle can be disassembled into a square plus another golden rectangle, and so on endlessly: hence the golden spiral.');

        /* Fibonacci */
        var F = [1, 1];
        while (F.length < k) F.push(F[F.length - 1] + F[F.length - 2]);
        var filas = [];
        for (var i = 1; i < F.length; i++) {
          var c = F[i] / F[i - 1];
          filas.push({
            celdas: [K('\\dfrac{' + S.milTex(F[i]) + '}{' + S.milTex(F[i - 1]) + '}'), K(kf(c, 12)), K(kf(Math.abs(c - phi), 12))],
            clase: i === F.length - 1 ? 'ap-ok-row' : ''
          });
        }
        h += S.tabla(['Fibonacci Ratio', 'Value', 'Distance to $\\varphi$'], filas, { thPrimera: true });
        h += '<div class="mx-info">The sequence $1, 1, 2, 3, 5, 8, 13, 21, \\ldots$ is formed by adding the two previous terms together. ' +
          'The ratios of two consecutive terms approach $\\varphi$ alternating above and below, and with ' + (k > 12 ? 'this amount of' : 'a few') +
          ' several decimal places are already correct.</div>';
        h += '<div class="mx-info">Curiosity: $\\varphi$ is the irrational “hardest to approximate” by fractions, because its development in continuous fraction is $1 + \\dfrac{1}{1 + \\dfrac{1}{1 + \\ldots}}$, all some.</div>';
        return h;
      });
  };

  /* ==================================================================
     APARTADO 3 · NÚMEROS REALES Y RECTA REAL
     ================================================================== */

  /* ---------------- 3.1 rectaZoom --------------------------------- */
  R.rectaZoom = function (node) {
    S.shell(node, 'Zoom in on the real line',
      'Extend the line around a number and watch as smaller and smaller intervals of rational ends wrap it in. ' +
      'Input format: the <b>center</b> supports integers, decimals with comma, fractions with bar and the words <code>pi</code>, <code>e</code>, <code>phi</code>, <code>sqrt2</code>, <code>root(3)</code>; ' +
      '<b>Zoom </b> moves with the slider. Example: center <code>sqrt2</code> with zoom <code>3</code>.',
      [{ id: 'c', label: 'Centre', type: 'text', value: 'sqrt2', ancho: '150px' },
      { id: 'k', label: 'Zoom level', type: 'range', value: 2, min: 0, max: 6 },
      {
        type: 'presets', list: [
          { label: '√2', apply: function (c) { c.c.value = 'sqrt2'; c.k.value = 3; } },
          { label: 'π', apply: function (c) { c.c.value = 'pi'; c.k.value = 4; } },
          { label: 'φ', apply: function (c) { c.c.value = 'phi'; c.k.value = 3; } },
          { label: '1/3', apply: function (c) { c.c.value = '1/3'; c.k.value = 4; } },
          { label: '−7/4', apply: function (c) { c.c.value = '-7/4'; c.k.value = 2; } }
        ]
      }],
      function (v) {
        var C = S.valorSimbolico(v.c);
        var k = S.entero(v.k, 0, 6, 'The zoom level');
        var c = C.v;
        if (Math.abs(c) > 1e6) throw Error('Choose a center with an absolute value less than one million to make sense of the figure.');

        var u = Math.pow(10, -k);                    /* unidad del nivel actual */
        var izq = Math.floor(c / u) * u, der = izq + u;
        var semi = 5 * u * (k === 0 ? 1 : 1);
        var lo = c - semi, hi = c + semi;

        var fig = S.rectaReal({
          min: lo, max: hi, W: 1050, H: 300, paso: (hi - lo) / 10, dec: k + 2,
          tramos: [{ a: izq, b: der, col: 'rgba(46,125,50,.20)', alto: 26 }],
          puntos: [{ x: c, tex: C.tex, col: COL.rojo },
          { x: izq, tex: kf(izq, k + 1), col: COL.verde, arriba: false },
          { x: der, tex: kf(der, k + 1), col: COL.verde, arriba: false }],
          titulo: 'Zoom ' + (k === 0 ? '×1' : '×10^' + k) + ' around ' + C.txt,
          cap: 'The green stripe is the amplitude range $10^{-' + k + '}$ with rational extremes that catches the number. ' +
            'No matter how small the zoom, there is always a smaller one: the number occupies a dot, not a bit.'
        });

        /* Intervalos encajados: cada nivel añade una cifra decimal */
        var filas = [];
        for (var j = 0; j <= k + 1; j++) {
          var uj = Math.pow(10, -j);
          var aj = Math.floor(c / uj) * uj;
          filas.push({
            celdas: [K('10^{-' + j + '}'),
              K('\\left[\\,' + kf(aj, j) + ' \\; , \\; ' + kf(aj + uj, j) + '\\,\\right]'),
              K(kf(uj, 8)), j === k ? S.badge('drawn Level', 'info') : ''],
            clase: j === k ? 'ap-ok-row' : ''
          });
        }

        var d = null;
        try { d = /^[+-]?\d+(\/\d+)?$/.test(String(v.c).replace(/\s/g, '')) ? S.decimalDeFraccion(Number(String(v.c).split('/')[0]), Number(String(v.c).split('/')[1] || 1), 30) : null; }
        catch (e) { d = null; }

        return S.resultado(K(C.tex + ' \\approx ' + kf(c, Math.min(12, k + 6))), 'expanded Number') +
          S.kvs(['Width of window: $' + kf(hi - lo, 8) + '$',
            'And it will catch you: $' + kf(izq, k + 1) + ',\\, ' + kf(der, k + 1) + ']$',
            'Amplitude: $10^{-' + k + '} = ' + kf(u, 8) + '$',
          d ? 'Decimal expression: $' + S.decimalTex(d) + '$' : 'Non-periodic infinite decimal figures']) +
          fig +
          S.tabla(['Amplitude', 'Range of rational extremes', 'Length', ''], filas) +
          S.paso(1, 'Each decimal place that is added divides the previous interval into $10$ parts and chooses one: the intervals are <b> fitted </b>, each within the previous one.', 'ap-paso-clave') +
          S.paso(2, 'The lengths $1, 0{,}1, 0{,}01, 0{,}001, \\ldots$ tend to $0$, so there is only one point left within all of them. That point is the number.') +
          S.paso(3, 'The <b>completeness</b> of $\\mathbb{R}$ says exactly this: every sequence of nested intervals whose amplitude tends to zero determines a single real number. ' +
            'In $\\mathbb{Q}$ this fails: the intervals $[1{,}4;\\,1{,}5]$, $[1{,}41;\\,1{,}42]$, ... do not enclose any common rational, because the point they seek is $\\sqrt{2}$.') +
          '<div class="mx-info">That is why it is said that $\\mathbb{Q}$ has “holes” and that $\\mathbb{R}$ does not: the real ones fill the line line completely, without leaving a hole.</div>';
      });
  };

  /* ---------------- 3.2 valorAbsoluto ----------------------------- */
  R.valorAbsoluto = function (node) {
    S.shell(node, 'Absolute value and distance',
      'Calculate absolute values, the distance between two numbers and solve an inequality with absolute value. ' +
      'Input format: both numbers support integers, decimals with commas and fractions with bars (<code>-2,3</code>, <code>-1/5</code>); the <b>radio</b> it\'s positive. ' +
      'Example: <code>-9</code> and <code>5</code> are at a distance $14$.',
      [{ id: 'x', label: 'First number x', type: 'text', value: '-9', ancho: '120px' },
      { id: 'y', label: 'Second number and', type: 'text', value: '5', ancho: '120px' },
      { id: 'r', label: 'Radio R', type: 'number', value: 4, min: 0.1, max: 100, step: 0.5 },
      {
        id: 'sen', label: 'Inequality', type: 'select', value: 'menor', options: [
          { value: 'menor', label: '|t − x| < r' }, { value: 'mayor', label: '|t − x| > r' }]
      },
      {
        type: 'presets', list: [
          { label: '3 y 8', apply: function (c) { c.x.value = '3'; c.y.value = '8'; } },
          { label: '−2,3 y −4,5', apply: function (c) { c.x.value = '-2,3'; c.y.value = '-4,5'; } },
          { label: '−1/5 y 9/5', apply: function (c) { c.x.value = '-1/5'; c.y.value = '9/5'; } },
          { label: 'sótano −9 and 5th floor', apply: function (c) { c.x.value = '-9'; c.y.value = '5'; } }
        ]
      }],
      function (v) {
        var X = S.valorSimbolico(v.x), Y = S.valorSimbolico(v.y);
        var r = S.real(v.r, 0.01, 1000, 'The Radio');
        var x = X.v, y = Y.v;
        var dist = Math.abs(x - y);

        var h = S.resultado(K('\\mathrm{d}(x,y) = |x - y| = ' + kf(dist, 6)), 'distance Between $' + X.tex + '$ y $' + Y.tex + '$');
        h += S.kvs(['$|x| = |' + X.tex + '| = ' + kf(Math.abs(x), 6) + '$',
          '$|y| = |' + Y.tex + '| = ' + kf(Math.abs(y), 6) + '$',
          '$|x + y| = ' + kf(Math.abs(x + y), 6) + '$',
          '$|x| + |y| = ' + kf(Math.abs(x) + Math.abs(y), 6) + '$',
        Math.abs(x + y) <= Math.abs(x) + Math.abs(y) ? S.badge('triangle inequality correct', 'si') : S.badge('imposible', 'no')]);

        var lo = Math.min(x, y, x - r) - 1, hi = Math.max(x, y, x + r) + 1;
        h += S.rectaReal({
          min: lo, max: hi, W: 1050, H: 300, paso: (hi - lo) / 10, dec: 2,
          tramos: [{ a: Math.min(x, y), b: Math.max(x, y), col: 'rgba(198,40,40,.18)', alto: 24 }],
          puntos: [{ x: x, tex: 'x = ' + X.tex, col: COL.azulOsc }, { x: y, tex: 'y = ' + Y.tex, col: COL.verde }],
          titulo: 'Distance is the length of the line piece between the two points',
          cap: 'The distance does not depend on the order: $|x-y| = |y-x|$. That\'s why it always comes out positive or zero.'
        });

        h += S.paso(1, 'It is defined by pieces: $|a| = a$ if $a \\ge 0$ and $|a| = -a$ if $a < 0$. The absolute value <b> is never</b> negative.', 'ap-paso-clave');
        h += S.paso(2, 'Here: $|' + X.tex + ' - (' + Y.tex + ')| = |' + kf(x - y, 6) + '| = ' + kf(dist, 6) + '$.');
        h += S.paso(3, 'Interpretation: if $x = -9$ is the basement 9 and $y = 5$ the floor 5, the distance $14$ is the floors that the elevator goes up, not the difference of labels.');

        /* Desigualdad con valor absoluto */
        var menor = v.sen === 'menor';
        var sol = menor
          ? '(' + kf(x - r, 4) + ',\\, ' + kf(x + r, 4) + ')'
          : '(-\\infty,\\, ' + kf(x - r, 4) + ') \\cup (' + kf(x + r, 4) + ',\\, +\\infty)';
        h += S.paso(4, menor
          ? 'Inequality $|t - x| < r$ says “numbers that are $x$ at a distance less than $r$”. It is divided into $-r < t - x < r$ and, adding $x$, into $x - r < t < x + r$.'
          : 'Inequality $|t - x| > r$ says “numbers that are $x$ at a distance greater than $r$”. It is split into two cases: $t - x > r$ or $t - x < -r$.', 'ap-paso-clave');
        h += S.resultado(K(sol), 'solution of $|t - (' + kf(x, 4) + ')| ' + (menor ? '<' : '>') + ' ' + kf(r, 4) + '$');

        var yl = Math.max(r * 2, 4);
        h += S.ejes({
          xmin: x - 3 * r, xmax: x + 3 * r, ymin: -0.5, ymax: yl, W: 980, H: 520,
          paso: Math.max(1, Math.round(6 * r / 10)), pasoY: Math.max(1, Math.round(yl / 8)),
          curvas: [{ f: function (t) { return Math.abs(t - x); }, col: COL.azul, label: 'y = |t - x|', lx: 700, ly: 90 },
          { f: function () { return r; }, col: COL.verde, dash: '7 5', label: 'y = r', lx: 700, ly: 140 }],
          puntos: [{ x: x - r, y: r, tex: 'x-r', col: COL.rojo }, { x: x + r, y: r, tex: 'x+r', col: COL.rojo },
          { x: x, y: 0, tex: 'x', col: COL.azulOsc }],
          cap: 'The graph of $y = |t-x|$ is a "V" with the vertex at $x$. The points where the V lies below the line $y = r$ are the solution of $|t-x| < r$; those above, that of $|t-x| > r$.'
        });

        h += '<div class="mx-info">Properties to be memorized: $|a| \\ge 0$; $|a| = |-a|$; $|a| = 0 \\Leftrightarrow a = 0$; ' +
          '$|a \\cdot b| = |a| \\cdot |b|$; $|a + b| \\le |a| + |b|$ (desigualdad triangular).</div>';
        return h;
      });
  };

  /* ---------------- 3.3 raicesPitagoras --------------------------- */
  /* Descompone n como suma de cuadrados por el método voraz:
     12 = 3² + 1² + 1² + 1².  Sirve para construir la raíz con
     triángulos rectángulos encadenados.                              */
  function sumaCuadrados(n) {
    var out = [], r = n, guardia = 0;
    while (r > 0 && guardia++ < 200) {
      var a = Math.floor(Math.sqrt(r));
      if (a < 1) a = 1;
      out.push(a);
      r -= a * a;
    }
    return out;
  }

  R.raicesPitagoras = function (node) {
    S.shell(node, 'Represent roots and fractions on the line',
      'Two constructions with ruler y compass: Pythagoras\' theorem for roots and Thales\' theorem for fractions. ' +
      'Input format: for the root, the <b>radicando</b> is a natural (<code>12</code>); for the fraction, <b>numerator</b> and <b>denominator</b> integers (<code>7</code> and <code>5</code>).',
      [{
        id: 'modo', label: 'Construction', type: 'select', value: 'pitagoras', options: [
          { value: 'pitagoras', label: 'root with Pythagoras' }, { value: 'tales', label: 'fraction with Thales' }]
      },
      { id: 'n', label: 'Radicando', type: 'number', value: 12, min: 2, max: 200 },
      { id: 'p', label: 'Numberer', type: 'number', value: 7, min: -60, max: 60 },
      { id: 'q', label: 'Denominator', type: 'number', value: 5, min: 1, max: 24 },
      {
        type: 'presets', list: [
          { label: '√2', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 2; } },
          { label: '√10', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 10; } },
          { label: '√12', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 12; } },
          { label: '√27', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 27; } },
          { label: '7/5 with Thales', apply: function (c) { c.modo.value = 'tales'; c.p.value = 7; c.q.value = 5; } },
          { label: '−13/4', apply: function (c) { c.modo.value = 'tales'; c.p.value = -13; c.q.value = 4; } }
        ]
      }],
      function (v) {
        if (v.modo === 'tales') {
          var p = S.entero(v.p, -999, 999, 'The numerator');
          var q = S.entero(v.q, 1, 30, 'The denominator');
          var f = new S.Frac(p, q);
          var val = f.val();
          var m = Math.floor(val), rest = val - m;    /* parte entera y sobrante */
          var qq = Number(f.d), pp = Number(f.n);
          var trozos = qq === 1 ? 1 : qq;
          var kSel = Math.round(rest * trozos);

          /* Figura de Tales */
          var W = 1040, H = 480, x0 = 110, u = 220, yEje = 380;
          var b = '';
          b += S.txt(W / 2, 42, 'Theorem of Thales: Divide the unit into ' + trozos + ' equal parts', { size: 21, weight: '700', fill: COL.azulOsc });
          var base = x0;                              /* pantalla del entero m */
          b += S.line(base - 70, yEje, W - 40, yEje, COL.eje, 2.6);
          b += S.poly([[W - 40, yEje], [W - 58, yEje - 8], [W - 58, yEje + 8]], COL.eje, COL.eje);
          var i;
          for (i = 0; i <= 3; i++) {
            b += S.line(base + i * u, yEje - 9, base + i * u, yEje + 9, COL.gris, 2);
            b += S.txt(base + i * u, yEje + 34, String(m + i), { size: 18, fill: COL.gris });
          }
          /* semirrecta auxiliar con q marcas iguales */
          /* paso de la semirrecta auxiliar: se reparte el mismo ángulo
             en «trozos» segmentos iguales, con longitud constante */
          var pasoX = (u * 0.95) / trozos, pasoY = -(210 / trozos);
          for (i = 1; i <= trozos; i++) {
            var mx = base + pasoX * i;
            var my = yEje + pasoY * i;
            b += S.line(base, yEje, mx, my, COL.naranja, i === trozos ? 2.6 : 1.4, i === trozos ? null : '4 4');
            b += S.circle(mx, my, 7, i === kSel ? COL.rojo : COL.naranja, '#fff', 2);
            /* paralela hasta el eje */
            var xd = base + (i / trozos) * u;
            b += S.line(mx, my, xd, yEje, i === kSel ? COL.rojo : COL.guia, i === kSel ? 2.6 : 1.4, i === kSel ? '6 4' : '3 4');
            if (i === trozos) b += S.txt(mx + 26, my - 6, 'q = ' + trozos, { size: 18, fill: COL.naranja, weight: '700', anchor: 'start' });
          }
          b += S.circle(base + rest * u, yEje, 9, COL.rojo, '#fff', 2.4);
          b += '<foreignObject x="' + (base + rest * u - 90) + '" y="' + (yEje + 52) + '" width="180" height="46">' +
            '<div xmlns="http://www.w3.org/1999/xhtml" style="text-align:center;font-size:20px;color:' + COL.rojo + '">' +
            '<span data-tex="' + S.esc(f.tex(true)) + '"></span></div></foreignObject>';
          var figT = S.svgWrap(b, W, H, 'Construction of a fraction with Thales\' theorem',
            'An auxiliary ray is drawn from the whole point, marked on it $' + trozos + '$ equal segments, the last mark is joined with the next point on the axis and they are drawn parallel: the unit is divided into $' + trozos + '$ equal parts.');

          return S.resultado(K(f.tex() + ' = ' + kf(val, 6)), 'fraction represented') +
            S.kvs(['Canonical Representative: $' + f.tex(true) + '$',
              'Whole part: <b>' + m + '</b>', 'Pieces of the unit: <b>' + trozos + '</b>',
              'Taken <b>' + kSel + '</b> of those pieces']) +
            figT +
            S.paso(1, 'The whole part is located: the number is between $' + m + '$ y $' + (m + 1) + '$.', 'ap-paso-clave') +
            S.paso(2, 'From the point $' + m + '$ a ray line is drawn any (no matter the angle) and on it they are carried with the compass $' + trozos + '$ equal segments.') +
            S.paso(3, 'Join the last mark with the dot $' + (m + 1) + '$ of the axis and are drawn parallel to that line by the other marks.') +
            S.paso(4, 'By Thales\' theorem, these parallels cut the unit into $' + trozos + '$ equal parts. Counting $' + kSel + '$ from them is obtained $' + f.tex(true) + '$.') +
            '<div class="mx-info">This construction demonstrates that<b> any</b> fraction can be represented with ruler y compass, with exact precision and without using the decimal expression.</div>';
        }

        /* --- modo Pitágoras --- */
        var n = S.entero(v.n, 2, 400, 'El radicando');
        var L = sumaCuadrados(n);
        var raiz = Math.sqrt(n);
        var perf = S.esCuadradoPerfecto(n);

        /* cadena de triángulos rectángulos */
        var A = { x: 0, y: 0 }, cur = { x: L[0], y: 0 }, tri = [], j;
        for (j = 1; j < L.length; j++) {
          var mod = Math.sqrt(cur.x * cur.x + cur.y * cur.y);
          var px = -cur.y / mod, py = cur.x / mod;
          var nx = { x: cur.x + px * L[j], y: cur.y + py * L[j] };
          tri.push({ base: cur, punta: nx, cat: L[j], hip: Math.sqrt(nx.x * nx.x + nx.y * nx.y) });
          cur = nx;
        }

        /* escala y dibujo */
        var Wp = 1040, Hp = 520, mL = 80, mB = 90, mT = 70;
        var xs = [0, raiz + 0.6, cur.x], ys = [0, cur.y];
        tri.forEach(function (t) { xs.push(t.punta.x); ys.push(t.punta.y); });
        xs.push(L[0]);
        var xmin = Math.min.apply(null, xs) - 0.4, xmax = Math.max.apply(null, xs) + 0.6;
        var ymax = Math.max.apply(null, ys) + 0.6;
        var esc = Math.min((Wp - mL - 60) / (xmax - xmin), (Hp - mB - mT) / Math.max(1, ymax));
        function PX(x) { return mL + (x - xmin) * esc; }
        function PY(y) { return Hp - mB - y * esc; }

        var g = '';
        g += S.txt(Wp / 2, 40, 'Construction of √' + n + ' with right triangles', { size: 21, weight: '700', fill: COL.azulOsc });
        g += S.line(PX(xmin), PY(0), PX(xmax), PY(0), COL.eje, 2.6);
        g += S.poly([[PX(xmax), PY(0)], [PX(xmax) - 16, PY(0) - 8], [PX(xmax) - 16, PY(0) + 8]], COL.eje, COL.eje);
        for (j = Math.ceil(xmin); j <= xmax; j++) {
          g += S.line(PX(j), PY(0) - 8, PX(j), PY(0) + 8, COL.gris, 1.8);
          g += S.txt(PX(j), PY(0) + 32, String(j), { size: 17, fill: COL.gris });
        }
        /* primer triángulo */
        if (L.length > 1) {
          g += S.poly([[PX(0), PY(0)], [PX(L[0]), PY(0)], [PX(tri[0].punta.x), PY(tri[0].punta.y)]],
            'rgba(25,118,210,.10)', COL.azul, 2.4);
        }
        tri.forEach(function (t, i2) {
          g += S.line(PX(0), PY(0), PX(t.punta.x), PY(t.punta.y), COL.azulOsc, 2.6);
          g += S.line(PX(t.base.x), PY(t.base.y), PX(t.punta.x), PY(t.punta.y), COL.verde, 2.6);
          g += S.circle(PX(t.punta.x), PY(t.punta.y), 7, COL.verde, '#fff', 2);
          if (i2 === tri.length - 1) {
            g += '<foreignObject x="' + (PX(t.punta.x) - 60) + '" y="' + (PY(t.punta.y) - 54) + '" width="140" height="44">' +
              '<div xmlns="http://www.w3.org/1999/xhtml" style="font-size:19px;color:' + COL.azulOsc + '">' +
              '<span data-tex="' + S.esc('\\sqrt{' + n + '}') + '"></span></div></foreignObject>';
          }
        });
        /* arco final hasta el eje */
        var rp = raiz * esc;
        g += S.path('M ' + PX(cur.x) + ' ' + PY(cur.y) + ' A ' + rp + ' ' + rp + ' 0 0 1 ' + PX(raiz) + ' ' + PY(0),
          COL.rojo, 2, 'none', '6 5');
        g += S.circle(PX(raiz), PY(0), 9, COL.rojo, '#fff', 2.4);
        g += S.txt(PX(raiz), PY(0) - 22, '√' + n + ' ≈ ' + nc(raiz, 4), { size: 19, fill: COL.rojo, weight: '700' });

        var pasosTex = L.map(function (a) { return a + '^2'; }).join(' + ');
        var h2 = S.resultado(K('\\sqrt{' + n + '} \\approx ' + kf(raiz, 8)), perf ? 'exact root' : 'irrational root, but constructible with ruler y compass');
        h2 += S.kvs(['Decomposition: $' + n + ' = ' + pasosTex + '$',
          'Triangles needed: <b>' + Math.max(1, L.length - 1) + '</b>',
        perf ? S.badge('whole number', 'no') : S.badge('irracional', 'si')]);
        h2 += S.svgWrap(g, Wp, Hp, 'A chain of right triangles that builds the root of ' + n,
          'Each triangle uses the hypotenuse of the previous one as its base; the final arc carries the last hypotenuse to the real line.');
        h2 += S.paso(1, 'The radicand is decomposed into sum of squares: $' + n + ' = ' + pasosTex + '$.', 'ap-paso-clave');
        h2 += S.paso(2, 'With the first two squares a right triangle of cathetes is built $' + L[0] + '$ y $' + (L[1] || 0) +
          '$ leaning on the line. By the Pythagorean theorem its hypotenuse measures $\\sqrt{' + (L[0] * L[0] + (L[1] ? L[1] * L[1] : 0)) + '}$.');
        if (L.length > 2) h2 += S.paso(3, 'Each remaining square is used as a footplate for a new triangle raised over the previous hypotenuse. In the end the hypotenuse measures exactly $\\sqrt{' + n + '}$.');
        h2 += S.paso(L.length > 2 ? 4 : 3, 'With the compass centered on the origin y radius that hypotenuse takes the measurement line: the cutoff point is $\\sqrt{' + n + '}$, located exactly, not approximately.');
        h2 += S.tabla(['Triangle', 'Catets', 'Hypotenuse'],
          tri.map(function (t, i3) {
            var hipAnt = i3 === 0 ? L[0] : tri[i3 - 1].hip;
            return [String(i3 + 1),
              K((i3 === 0 ? String(L[0]) : '\\sqrt{' + Math.round(hipAnt * hipAnt) + '}') + ' \\text{ and } ' + t.cat),
              K('\\sqrt{' + Math.round(t.hip * t.hip) + '} \\approx ' + kf(t.hip, 6))];
          }));
        h2 += '<div class="mx-info">Important conclusion: irrationals are not “approximate numbers.” $\\sqrt{' + n + '}$ has an exact place on the line, and that place can be found with ruler y compass.</div>';
        return h2;
      });
  };

  /* ==================================================================
     APARTADO 4 · INTERVALOS, SEMIRRECTAS Y ENTORNOS
     ================================================================== */

  var INF = Infinity;

  /* Lee un extremo de intervalo: número, fracción, constante o infinito */
  function extremo(t, nombre) {
    var s = String(t).trim().toLowerCase().replace(/\s/g, '').replace(/−/g, '-');
    if (/^[+]?(inf|infinito|∞)$/.test(s)) return INF;
    if (/^-(inf|infinito|∞)$/.test(s)) return -INF;
    return S.valorSimbolico(s).v;
  }

  /* Lee un intervalo escrito como [a,b], (a,b), (a,b], [a,b), con
     -inf y +inf admitidos. Devuelve {a,b,ai,bi} donde ai/bi indican
     si el extremo está incluido.                                     */
  function intervaloTxt(s, nombre) {
    var t = String(s).trim().replace(/\s/g, '').replace(/−/g, '-');
    var m = t.match(/^([\[\(\]])(.+)[;,](.+)([\]\)\[])$/);
    if (!m) throw Error((nombre || 'The Interval') + ' is written with brackets or parentheses, the two ends and a comma: ' +
      '[-2,3) · (0,5] · [1;7] · (-inf,4). If you use decimals, write them with a period or separate them with a semicolon: (1.5,2.5) or (1.5;2.5).');
    var a = extremo(m[2]), b = extremo(m[3]);
    var ai = m[1] === '[', bi = m[4] === ']';
    if (!Number.isFinite(a) && ai) throw Error('Infinity is never included: write $(-\\infty$ with parentheses, not brackets.');
    if (!Number.isFinite(b) && bi) throw Error('Infinity is never included: write $+\\infty)$ with parentheses, not brackets.');
    if (a > b) throw Error((nombre || 'The Interval') + ' the left end is larger than the right. Write the minor first: [-2,3], not [3,2].');
    if (a === b && !(ai && bi)) throw Error('If the two ends are equal, the interval can only be $[a,a] = \\{a\\}$; written in parentheses is the empty set.');
    return { a: a, b: b, ai: ai, bi: bi };
  }

  function intTex(I) {
    if (!I) return '\\varnothing';
    var iz = Number.isFinite(I.a) ? (I.ai ? '[' : '(') + kf(I.a, 6) : '(-\\infty';
    var de = Number.isFinite(I.b) ? kf(I.b, 6) + (I.bi ? ']' : ')') : '+\\infty)';
    return iz + ',\\, ' + de;
  }
  function conjTex(I) {
    if (!I) return '\\varnothing';
    if (!Number.isFinite(I.a) && !Number.isFinite(I.b)) return '\\mathbb{R}';
    if (!Number.isFinite(I.a)) return '\\{x \\in \\mathbb{R} \\;:\\; x ' + (I.bi ? '\\le' : '<') + ' ' + kf(I.b, 6) + '\\}';
    if (!Number.isFinite(I.b)) return '\\{x \\in \\mathbb{R} \\;:\\; x ' + (I.ai ? '\\ge' : '>') + ' ' + kf(I.a, 6) + '\\}';
    return '\\{x \\in \\mathbb{R} \\;:\\; ' + kf(I.a, 6) + ' ' + (I.ai ? '\\le' : '<') + ' x ' +
      (I.bi ? '\\le' : '<') + ' ' + kf(I.b, 6) + '\\}';
  }
  function pertenece(I, x) {
    if (!I) return false;
    var ok1 = Number.isFinite(I.a) ? (I.ai ? x >= I.a : x > I.a) : true;
    var ok2 = Number.isFinite(I.b) ? (I.bi ? x <= I.b : x < I.b) : true;
    return ok1 && ok2;
  }
  /* Ventana de dibujo razonable cuando hay infinitos */
  function ventana(lista) {
    var vs = [];
    lista.forEach(function (I) {
      if (!I) return;
      if (Number.isFinite(I.a)) vs.push(I.a);
      if (Number.isFinite(I.b)) vs.push(I.b);
    });
    if (!vs.length) vs = [-5, 5];
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
    if (hi - lo < 1) { lo -= 2; hi += 2; }
    var m = (hi - lo) * 0.35;
    return { lo: lo - m, hi: hi + m };
  }
  /* Tramos y puntos para pintar un intervalo en la recta real */
  function dibuja(I, col, alto, ven) {
    if (!I) return { tramos: [], puntos: [] };
    var a = Number.isFinite(I.a) ? I.a : ven.lo, b = Number.isFinite(I.b) ? I.b : ven.hi;
    var pt = [];
    if (Number.isFinite(I.a)) pt.push({ x: I.a, tex: kf(I.a, 4), col: col, hueco: !I.ai });
    if (Number.isFinite(I.b)) pt.push({ x: I.b, tex: kf(I.b, 4), col: col, hueco: !I.bi, arriba: false });
    return { tramos: [{ a: a, b: b, col: col === COL.azul ? 'rgba(25,118,210,.22)' : 'rgba(46,125,50,.22)', alto: alto || 20 }], puntos: pt };
  }

  /* ---------------- 4.1 intervalos -------------------------------- */
  R.intervalos = function (node) {
    S.shell(node, 'Intervals and ray lines',
      'Choose the type of interval, its ends and a test point: the applet writes the three notations and draws the set on the line. ' +
      'Input format: the <b>ends</b> and the <b>testpoint</b> are numbers (allow decimal comma, for example <code>2,5</code>). ' +
      'Example: type "semi-open from the left" with ends <code>-1</code> and <code>4</code> gives $(-1, 4]$.',
      [{
        id: 'tipo', label: 'Type', type: 'select', value: 'semiIzq', options: [
          { value: 'abierto', label: 'open (a, b)' },
          { value: 'cerrado', label: 'closed [a, b]' },
          { value: 'semiIzq', label: 'semi-open on the left (a, b)' },
          { value: 'semiDer', label: 'semi-open on the right [a, b]' },
          { value: 'menor', label: 'ray (−∞, b)' },
          { value: 'menorIg', label: 'ray (−∞, b]' },
          { value: 'mayor', label: 'ray (a, +∞)' },
          { value: 'mayorIg', label: 'ray [a, +∞)' }]
      },
      { id: 'a', label: 'End to End', type: 'number', value: -1, min: -100, max: 100, step: 0.5 },
      { id: 'b', label: 'End b', type: 'number', value: 4, min: -100, max: 100, step: 0.5 },
      { id: 'x', label: 'Test point', type: 'number', value: 4, min: -100, max: 100, step: 0.5 },
      {
        type: 'presets', list: [
          { label: '[1, 7)', apply: function (c) { c.tipo.value = 'semiDer'; c.a.value = 1; c.b.value = 7; c.x.value = 7; } },
          { label: '(−3, 5)', apply: function (c) { c.tipo.value = 'abierto'; c.a.value = -3; c.b.value = 5; c.x.value = 0; } },
          { label: '(2, 8]', apply: function (c) { c.tipo.value = 'semiIzq'; c.a.value = 2; c.b.value = 8; c.x.value = 8; } },
          { label: '(−∞, 6)', apply: function (c) { c.tipo.value = 'menor'; c.a.value = 0; c.b.value = 6; c.x.value = 6; } },
          { label: 'edad ≤ 18', apply: function (c) { c.tipo.value = 'menorIg'; c.a.value = 0; c.b.value = 18; c.x.value = 18; } },
          { label: 'porcentaje > 26 %', apply: function (c) { c.tipo.value = 'mayor'; c.a.value = 26; c.b.value = 100; c.x.value = 26; } }
        ]
      }],
      function (v) {
        var a = S.real(v.a, -1000, 1000, 'The extreme a');
        var b = S.real(v.b, -1000, 1000, 'The end b');
        var x = S.real(v.x, -1000, 1000, 'The Test Point');
        var t = v.tipo, I;
        if (t === 'menor') I = { a: -INF, b: b, ai: false, bi: false };
        else if (t === 'menorIg') I = { a: -INF, b: b, ai: false, bi: true };
        else if (t === 'mayor') I = { a: a, b: INF, ai: false, bi: false };
        else if (t === 'mayorIg') I = { a: a, b: INF, ai: true, bi: false };
        else {
          if (a >= b) throw Error('For a limited interval it is necessary that the end a be less than b. Try a = -1 and b = 4.');
          I = { a: a, b: b, ai: (t === 'cerrado' || t === 'semiDer'), bi: (t === 'cerrado' || t === 'semiIzq') };
        }

        var ven = ventana([I]);
        var d = dibuja(I, COL.azul, 24, ven);
        var dentro = pertenece(I, x);
        var acotado = Number.isFinite(I.a) && Number.isFinite(I.b);

        var h = S.resultado(K(intTex(I)), 'interval notation');
        h += S.kvs(['Overall notation: $' + conjTex(I) + '$',
          'End left: ' + (Number.isFinite(I.a) ? (I.ai ? 'included' : 'excluded') : 'there is no'),
          'Right end: ' + (Number.isFinite(I.b) ? (I.bi ? 'included' : 'excluded') : 'there is no'),
          acotado ? 'Amplitude: $' + kf(I.b - I.a, 6) + '$' : 'Amplitude: infinite']);

        d.puntos.push({ x: x, tex: 'x = ' + kf(x, 4), col: dentro ? COL.verde : COL.rojo });
        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 320, paso: (ven.hi - ven.lo) / 10, dec: 1,
          tramos: d.tramos, puntos: d.puntos,
          titulo: 'Interval ' + (t === 'abierto' ? 'abierto' : t === 'cerrado' ? 'cerrado' : t.indexOf('semi') === 0 ? 'semiabierto' : 'semirrecta'),
          cap: 'The point <b>fill</b> indicates end included and the point <b>hollow</b> excluded. ' +
            'The rays are drawn with the arrow: infinity is not a number, so it is never included.'
        });

        h += S.resultado(S.badge(dentro ? 'yes it belongs' : 'does not belong', dentro ? 'si' : 'no'),
          'is it $x = ' + kf(x, 4) + '$ in $' + intTex(I) + '$?');
        h += S.paso(1, 'To check membership is to check inequalities: ' +
          (Number.isFinite(I.a) ? '$' + kf(x, 4) + ' ' + (I.ai ? '\\ge' : '>') + ' ' + kf(I.a, 4) + '$ is ' + (Number.isFinite(I.a) ? ((I.ai ? x >= I.a : x > I.a) ? '<b>cierto</b>' : '<b>falso</b>') : '') + '. ' : '') +
          (Number.isFinite(I.b) ? '$' + kf(x, 4) + ' ' + (I.bi ? '\\le' : '<') + ' ' + kf(I.b, 4) + '$ is ' + ((I.bi ? x <= I.b : x < I.b) ? '<b>cierto</b>' : '<b>falso</b>') + '.' : ''), 'ap-paso-clave');
        if (acotado) {
          var c0 = (I.a + I.b) / 2, r0 = (I.b - I.a) / 2;
          h += S.paso(2, 'Midpoint: $\\dfrac{' + kf(I.a, 4) + ' + ' + kf(I.b, 4) + '}{2} = ' + kf(c0, 6) +
            '$; semiamplitud: $\\dfrac{' + kf(I.b, 4) + ' - ' + kf(I.a, 4) + '}{2} = ' + kf(r0, 6) + '$.');
          h += S.paso(3, (I.ai || I.bi)
            ? 'Only open intervals <b></b> can be written as an environment. This is not, because some extreme is included.'
            : 'As it is open, it can be written as environment: $' + intTex(I) + ' = E(' + kf(c0, 6) + ',\\, ' + kf(r0, 6) + ')$, ' +
            'and also with absolute value: $|x - ' + kf(c0, 6) + '| < ' + kf(r0, 6) + '$.');
        } else {
          h += S.paso(2, 'A ray is not bounded on one side, so it has no midpoint or finite amplitude. Inequalities are written $' + conjTex(I) + '$.');
        }
        h += '<div class="mx-info">The entire line is written $\\mathbb{R} = (-\\infty, +\\infty)$, and decomposes into $\\mathbb{R} = (-\\infty, 0) \\cup \\{0\\} \\cup (0, +\\infty)$.</div>';
        return h;
      });
  };

  /* ---------------- 4.2 operaIntervalos --------------------------- */
  R.operaIntervalos = function (node) {
    S.shell(node, 'Intersection and Intersection of intervals',
      'Write two intervals and the applet calculates its intersection and union, with drawing and explanation. ' +
      'Input format: bracket or parentheses, the two ends separated by comma and closure: <code>[-2,3)</code>, <code>(0.5]</code>, <code>(-inf,4]</code>. ' +
      'For decimals, use period or separate with semicolon: <code>(1.5,2.5)</code>. Example: <code>[-2,3)</code> and <code>(1,5)</code>.',
      [{ id: 'A', label: 'Interval A', type: 'text', value: '[-2,3)', ancho: '150px' },
      { id: 'B', label: 'Interval B', type: 'text', value: '(1,5]', ancho: '150px' },
      {
        type: 'presets', list: [
          { label: '[-2,3) y (1,5]', apply: function (c) { c.A.value = '[-2,3)'; c.B.value = '(1,5]'; } },
          { label: 'disjuntos', apply: function (c) { c.A.value = '[-4,-1)'; c.B.value = '(2,6]'; } },
          { label: 'encajados', apply: function (c) { c.A.value = '[0,10]'; c.B.value = '(2,4)'; } },
          { label: 'pegados', apply: function (c) { c.A.value = '[0,2)'; c.B.value = '[2,5)'; } },
          { label: 'with ray lines', apply: function (c) { c.A.value = '(-inf,1]'; c.B.value = '(-3,inf)'; } }
        ]
      }],
      function (v) {
        var A = intervaloTxt(v.A, 'The interval A'), B = intervaloTxt(v.B, 'The interval B');

        /* intersección: se queda el mayor de los extremos izquierdos y
           el menor de los derechos, con el criterio más restrictivo   */
        var li, lic;
        if (A.a > B.a) { li = A.a; lic = A.ai; }
        else if (B.a > A.a) { li = B.a; lic = B.ai; }
        else { li = A.a; lic = A.ai && B.ai; }
        var ld, ldc;
        if (A.b < B.b) { ld = A.b; ldc = A.bi; }
        else if (B.b < A.b) { ld = B.b; ldc = B.bi; }
        else { ld = A.b; ldc = A.bi && B.bi; }
        var inter = null;
        if (li < ld || (li === ld && lic && ldc)) inter = { a: li, b: ld, ai: lic, bi: ldc };

        /* unión: un solo trozo si se solapan o se tocan cerrando */
        var solapan = !!inter || (A.b === B.a && (A.bi || B.ai)) || (B.b === A.a && (B.bi || A.ai));
        var uni = null, dos = null;
        if (solapan) {
          var ui, uic;
          if (A.a < B.a) { ui = A.a; uic = A.ai; }
          else if (B.a < A.a) { ui = B.a; uic = B.ai; }
          else { ui = A.a; uic = A.ai || B.ai; }
          var ud, udc;
          if (A.b > B.b) { ud = A.b; udc = A.bi; }
          else if (B.b > A.b) { ud = B.b; udc = B.bi; }
          else { ud = A.b; udc = A.bi || B.bi; }
          uni = { a: ui, b: ud, ai: uic, bi: udc };
        } else {
          dos = A.a < B.a ? [A, B] : [B, A];
        }

        var ven = ventana([A, B]);
        var dA = dibuja(A, COL.azul, 22, ven), dB = dibuja(B, COL.verde, 22, ven);

        var h = S.kvs(['$A = ' + intTex(A) + '$', '$B = ' + intTex(B) + '$',
          '$A \\cap B = ' + intTex(inter) + '$',
          '$A \\cup B = ' + (uni ? intTex(uni) : intTex(dos[0]) + ' \\cup ' + intTex(dos[1])) + '$']);

        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 330, paso: (ven.hi - ven.lo) / 10, dec: 1,
          tramos: [{ a: dA.tramos[0].a, b: dA.tramos[0].b, col: 'rgba(25,118,210,.28)', alto: 30 },
          { a: dB.tramos[0].a, b: dB.tramos[0].b, col: 'rgba(46,125,50,.30)', alto: 14 }],
          puntos: dA.puntos.concat(dB.puntos),
          titulo: 'A in blue (wide band) and B in green (narrow band)',
          cap: 'Where the two bands overlap is the <b>intersection</b>; all that covers at least one of them is the <b>union</b>.'
        });

        var tramosRes = [];
        if (inter) tramosRes.push({ a: Number.isFinite(inter.a) ? inter.a : ven.lo, b: Number.isFinite(inter.b) ? inter.b : ven.hi, col: 'rgba(198,40,40,.30)', alto: 30 });
        (uni ? [uni] : dos).forEach(function (P) {
          tramosRes.push({ a: Number.isFinite(P.a) ? P.a : ven.lo, b: Number.isFinite(P.b) ? P.b : ven.hi, col: 'rgba(224,123,0,.22)', alto: 14 });
        });
        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 320, paso: (ven.hi - ven.lo) / 10, dec: 1,
          tramos: tramosRes,
          puntos: (inter ? dibuja(inter, COL.rojo, 20, ven).puntos : []),
          titulo: 'Result: intersection (red) and union (orange)',
          cap: inter ? 'The Intersection $' + intTex(inter) + '$ these are the numbers that meet <b>the two</b> conditions at the same time.'
            : 'The intersection is empty: no number meets both conditions at once.'
        });

        h += S.paso(1, 'For the <b> intersection</b> the largest of the left ends and the smallest of the right ends are taken. ' +
          'If one end coincides in the two ranges, it is only included when both are included.', 'ap-paso-clave');
        h += S.paso(2, inter
          ? 'Here: left $= \\max(' + kf(A.a, 4) + ', ' + kf(B.a, 4) + ')$ and right $= \\min(' + kf(A.b, 4) + ', ' + kf(B.b, 4) +
          ')$, then $A \\cap B = ' + intTex(inter) + '$.'
          : 'Here the largest of the left ends is to the right of the smallest of the rights, so there is no common number: $A \\cap B = \\varnothing$.');
        h += S.paso(3, 'For the <b> junction</b> it is first checked whether the intervals overlap or touch. ' +
          (uni ? 'Here yes, so the union is a single interval: $' + intTex(uni) + '$.'
            : 'Not here, so the union remains as two separate pieces and must be written with the symbol $\\cup$: $' +
            intTex(dos[0]) + ' \\cup ' + intTex(dos[1]) + '$.'), 'ap-paso-clave');
        h += S.tabla(['Test number', 'Is it in A?', 'Is it in B?', '? $A \\cap B$?', '? $A \\cup B$?'],
          [A.a, B.a, inter ? (Number.isFinite(inter.a) && Number.isFinite(inter.b) ? (inter.a + inter.b) / 2 : inter.a) : (Number.isFinite(A.b) ? A.b : 0), B.b]
            .filter(function (z) { return Number.isFinite(z); })
            .map(function (z) {
              var eA = pertenece(A, z), eB = pertenece(B, z);
              return [K(kf(z, 4)), S.badge(eA ? 'yes' : 'no', eA ? 'si' : 'no'), S.badge(eB ? 'yes' : 'no', eB ? 'si' : 'no'),
                S.badge(eA && eB ? 'yes' : 'no', eA && eB ? 'si' : 'no'), S.badge(eA || eB ? 'yes' : 'no', eA || eB ? 'si' : 'no')];
            }));
        h += '<div class="mx-info">Reading trick: <b>intersection</b> is translated as “and” (both things at once) and <b>union</b> as “or” (at least one of the two). ' +
          'The extremes are the ones that cause more failures: always look at whether the point enters or not.</div>';
        return h;
      });
  };

  /* ---------------- 4.3 entornos ---------------------------------- */
  R.entornos = function (node) {
    S.shell(node, 'Reduced environments and environments',
      'It goes from environment to interval and from interval to environment, and checks if a number is in the environment. ' +
      'Input format: the <b>center</b> supports integers, decimals with commas and fractions (<code>6.5</code>, <code>-7/2</code>); the <b>radius</b> is positive. ' +
      '<b>Interval</b> is written with parentheses: <code>(3,10)</code>. Example: center <code>5</code> and radius <code>2</code> dan $(3, 7)$.',
      [{ id: 'a', label: 'Centre a', type: 'text', value: '5', ancho: '120px' },
      { id: 'r', label: 'Radio R', type: 'number', value: 2, min: 0.1, max: 500, step: 0.5 },
      { id: 'red', label: 'Reduced environment', type: 'check', value: false },
      { id: 'x', label: 'Test number', type: 'number', value: 5, min: -1000, max: 1000, step: 0.25 },
      { id: 'iv', label: 'Interval to convert', type: 'text', value: '(3,10)', ancho: '150px' },
      {
        type: 'presets', list: [
          { label: 'E(5, 2)', apply: function (c) { c.a.value = '5'; c.r.value = 2; c.x.value = 6; } },
          { label: 'E(2, 4)', apply: function (c) { c.a.value = '2'; c.r.value = 4; c.x.value = -2; } },
          { label: 'E(−10; 0,001)', apply: function (c) { c.a.value = '-10'; c.r.value = 0.001; c.x.value = -10; } },
          { label: 'reduced by 5', apply: function (c) { c.a.value = '5'; c.r.value = 2; c.red.checked = true; c.x.value = 5; } },
          { label: 'intervalo (−8,1)', apply: function (c) { c.iv.value = '(-8,1)'; } }
        ]
      }],
      function (v) {
        var A = S.valorSimbolico(v.a);
        var a = A.v;
        var r = S.real(v.r, 0.0001, 10000, 'The Radio');
        var x = S.real(v.x, -100000, 100000, 'The test number');
        var red = !!v.red;

        var I = { a: a - r, b: a + r, ai: false, bi: false };
        var dentro = pertenece(I, x) && !(red && x === a);

        var h = S.resultado(K((red ? 'E^{*}(' : 'E(') + kf(a, 6) + ',\\, ' + kf(r, 6) + ') = ' +
          (red ? '(' + kf(a - r, 6) + ',\\, ' + kf(a, 6) + ') \\cup (' + kf(a, 6) + ',\\, ' + kf(a + r, 6) + ')' : intTex(I))),
          'entorno ' + (red ? 'reducido ' : '') + 'centre $' + kf(a, 6) + '$ and radio $' + kf(r, 6) + '$');
        h += S.kvs(['With inequalities: $' + (red ? '0 < |x - ' + kf(a, 6) + '| < ' + kf(r, 6) : '|x - ' + kf(a, 6) + '| < ' + kf(r, 6)) + '$',
          'Overall notation: $' + (red ? '\\{x \\in \\mathbb{R} : 0 < |x - ' + kf(a, 6) + '| < ' + kf(r, 6) + '\\}' : conjTex(I)) + '$',
          'Amplitude: $2r = ' + kf(2 * r, 6) + '$',
          'Extremes: $a - r = ' + kf(a - r, 6) + '$ y $a + r = ' + kf(a + r, 6) + '$']);

        var ven = ventana([I]);
        var puntos = [{ x: a - r, tex: 'a-r', col: COL.azul, hueco: true, arriba: false },
        { x: a + r, tex: 'a+r', col: COL.azul, hueco: true, arriba: false },
        { x: a, tex: 'a = ' + kf(a, 4), col: red ? COL.rojo : COL.azulOsc, hueco: red },
        { x: x, tex: 'x = ' + kf(x, 4), col: dentro ? COL.verde : COL.rojo, arriba: false }];
        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 330, paso: (ven.hi - ven.lo) / 10, dec: 2,
          tramos: red
            ? [{ a: a - r, b: a, col: 'rgba(25,118,210,.22)', alto: 24 }, { a: a, b: a + r, col: 'rgba(25,118,210,.22)', alto: 24 }]
            : [{ a: a - r, b: a + r, col: 'rgba(25,118,210,.22)', alto: 24 }],
          puntos: puntos,
          titulo: (red ? 'Reduced environment' : 'Environment') + ' centre ' + nc(a, 4) + ' and radio ' + nc(r, 4),
          cap: 'The environment is the compass: click in the center and open the radio. ' + (red ? 'In the reduced environment the center itself is removed: the point remains hollow.' : 'The ends remain hollow because the environment is an open gap.')
        });
        h += S.resultado(S.badge(dentro ? 'it is in the environment' : 'is not in the environment', dentro ? 'si' : 'no'),
          'complejo $x = ' + kf(x, 4) + '$ the distance condition?');
        h += S.paso(1, 'Definition: $E(a, r)$ are the numbers that are from $a$ to a <b>distance less than </b> $r$, i.e. $|x - a| < r$.', 'ap-paso-clave');
        h += S.paso(2, 'When you remove the absolute value: $-r < x - a < r$, and adding $a$ it remains $a - r < x < a + r$, that is the open interval $' + intTex(I) + '$.');
        h += S.paso(3, 'Here $|' + kf(x, 4) + ' - ' + kf(a, 4) + '| = ' + kf(Math.abs(x - a), 6) + '$, that ' +
          (Math.abs(x - a) < r ? 'yes' : 'no') + ' is less than the radius $' + kf(r, 4) + '$.' +
          (red ? ' In a reduced environment, it is necessary to $x \\neq a$.' : ''));
        h += S.paso(4, 'The <b>reduced environment</b> $E^{*}(a, r)$ is the environment without its center: $E(a,r) - \\{a\\}$. It\'s used a lot at the limits, ' +
          'where it matters what happens <b>search</b> one point but no <b>in</b> the point.');

        /* Camino inverso: de intervalo a entorno */
        var J = intervaloTxt(v.iv, 'The interval to be converted');
        if (!Number.isFinite(J.a) || !Number.isFinite(J.b)) {
          h += '<div class="mx-info">A ray cannot be written as an environment: environments are always bounded and open intervals.</div>';
          return h;
        }
        var c2 = (J.a + J.b) / 2, r2 = (J.b - J.a) / 2;
        h += S.resultado(K('E\\left(' + kf(c2, 6) + ',\\, ' + kf(r2, 6) + '\\right)'), 'the Interval $' + intTex(J) + '$ written as an environment');
        h += S.paso(5, 'Center: the midpoint, $\\dfrac{' + kf(J.a, 4) + ' + ' + kf(J.b, 4) + '}{2} = ' + kf(c2, 6) + '$.');
        h += S.paso(6, 'Radius: half the amplitude, $\\dfrac{' + kf(J.b, 4) + ' - ' + kf(J.a, 4) + '}{2} = ' + kf(r2, 6) + '$.');
        if (J.ai || J.bi) h += S.paso(7, 'Note: the interval you have written has some closed end, so strictly speaking it is not an environment. ' +
          'Environments correspond only to open intervals.', 'ap-paso-avi');
        h += '<div class="mx-info">Translation summary: $E(a,r) = (a-r,\\, a+r) = \\{x : |x-a| < r\\}$ and, conversely, $(b,c) = E\\left(\\dfrac{b+c}{2},\\, \\dfrac{c-b}{2}\\right)$.</div>';
        return h;
      });
  };

  S.extraA = true;
})();
