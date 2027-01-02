/* =====================================================================
   re-applets-b.js · Tema 1 Números reales · 1.º Bachillerato Mates CCSS
   Ruta: 1-BatxMatesCCSS/numeros-reales/assets/re-applets-b.js

   MÓDULO B · apartados 5, 6 y 7:
     5 · Notación científica y sus operaciones
     6 · Aproximaciones y errores
     7 · Limitación de errores

   Claves registradas:
     notacion · operaNotacion · ordenMagnitud
     aproxima · errores · cifrasSignificativas
     cotas · propagacion

   Se carga DESPUÉS de re-applets.js y usa su API pública window.RE.
   Sin dependencias externas, ES5 conservador.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.RE;
  if (!S) { console.error('[reals] re-applets.js not loaded'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, nc = S.nc, kf = S.kf, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Repite un carácter n veces (los ceros de relleno de un desarrollo). */
  function rep(c, n) {
    var s = '';
    for (var i = 0; i < n; i++) s += c;
    return s;
  }

  /* Número con d decimales fijos, en texto español (coma decimal). */
  function nFix(v, d) { return Number(v).toFixed(d).replace('.', '.'); }

  /* Lo mismo, pero listo para KaTeX (la coma se escribe .). */
  function tFix(v, d) { return Number(v).toFixed(d).replace('.', '.'); }

  /* Notación científica en LaTeX con la mantisa a dec decimales. */
  function ncTex(x, dec) {
    if (x === 0) return '0';
    var n = S.notCient(x, dec);
    return kf(n.m, dec === undefined ? 6 : dec) + ' \\cdot 10^{' + n.e + '}';
  }

  /* Desarrollo decimal completo de x, sin depender del formato flotante:
     se toman las cifras de la mantisa y se coloca la coma en su sitio.
     Devuelve null si el número tiene tantas cifras que no cabe. */
  function expande(x) {
    if (x === 0) return '0';
    var neg = x < 0;
    x = Math.abs(x);
    var e = Math.floor(Math.log10(x));
    var m = x / Math.pow(10, e);
    if (m >= 10) { m /= 10; e++; }
    if (m < 1) { m *= 10; e--; }
    var pr = m.toPrecision(12);
    if (Number(pr) >= 10) { m /= 10; e++; pr = m.toPrecision(12); }
    if (e > 24 || e < -24) return null;
    var s = pr.replace('.', '').replace(/0+$/, '');
    if (!s) s = '0';
    var ent, dec;
    if (e >= 0) {
      if (s.length <= e + 1) { ent = s + rep('0', e + 1 - s.length); dec = ''; }
      else { ent = s.slice(0, e + 1); dec = s.slice(e + 1); }
    } else {
      ent = '0';
      dec = rep('0', -e - 1) + s;
    }
    return (neg ? '-' : '') + S.mil(ent) + (dec ? '.' + dec : '');
  }

  /* Lectura de un número en cualquiera de los formatos admitidos:
     3,45e8   3,45*10^8   384400000   0,00072
     Se analiza aquí, con una expresión regular propia, para admitir sin
     ambigüedad mantisas que contienen las cifras 1 y 0 seguidas.        */
  function leeNC(txt, nombre) {
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    var aviso = (nombre || 'The number') + ' it is written like this: 3.45e8 (mantissa, the letter e and the exponent), ' +
      '3.45*10^8, or as an ordinary decimal, 0.00072.';
    if (!t) throw Error((nombre || 'The number') + ' it cannot be empty. ' + aviso);
    var s = t.toLowerCase().replace(/[\s\u202F·×]/g, '').replace(/,/g, '.');
    var m = s.match(/^([+-]?\d*\.?\d+)(?:(?:e|\*?x?10\^?)([+-]?\d+))?$/);
    if (!m) throw Error('I don\'t understand “' + t + '”. ' + aviso);
    var mant = Number(m[1]);
    var exp = m[2] ? Number(m[2]) : 0;
    if (!Number.isFinite(mant) || Math.abs(exp) > 300) throw Error('I don\'t understand “' + t + '”. ' + aviso);
    var x = mant * Math.pow(10, exp);
    if (!Number.isFinite(x)) throw Error((nombre || 'The number') + ' is too big for the applet.');
    return { x: x, mant: mant, exp: exp, nc: S.notCient(x) };
  }

  /* Número de decimales adecuado para rotular una recta cuyo paso es p. */
  function decSegun(p) {
    if (!Number.isFinite(p) || p <= 0) return 2;
    return Math.max(0, Math.min(8, 1 - Math.floor(Math.log10(p))));
  }

  /* Lista de números, uno por línea, con etiqueta opcional:
     «Población mundial = 8,1e9»                                        */
  function leeLista(txt, max) {
    var brutas = String(txt || '').split(/[\n;]+/);
    var lineas = [];
    brutas.forEach(function (l) { if (String(l).trim()) lineas.push(String(l).trim()); });
    if (lineas.length < 2) {
      throw Error('Write at least two numbers, one per line. Format: ' +
        'label = value, for example World population = 8.1e9');
    }
    if (max && lineas.length > max) throw Error('At most ' + max + ' numbers, so that the figure stays readable.');
    return lineas.map(function (L) {
      var et = '', v = L, i = L.indexOf('=');
      if (i >= 0) { et = L.slice(0, i).trim(); v = L.slice(i + 1).trim(); }
      var n = leeNC(v, 'The value “' + v + '”');
      if (n.x === 0) throw Error('0 has no order of magnitude: remove it from the list.');
      return { et: et, txt: v, x: n.x, nc: S.notCient(n.x, 4), e: S.notCient(n.x).e };
    });
  }

  /* Cifras significativas de una expresión decimal escrita a mano.
     Reglas del apartado 6:
       · toda cifra distinta de 0 es significativa;
       · los ceros intermedios son significativos;
       · los ceros a la izquierda nunca lo son;
       · los ceros finales son significativos si hay parte decimal
         (indican precisión) y ambiguos en un entero como 30 000.
     Devuelve {cifras, marcas:[{c,clase}], ambiguo}                    */
  function analizaSig(txtBruto) {
    var t = String(txtBruto || '').trim().replace(/\s|\u202F/g, '').replace('.', ',');
    if (t.charAt(0) === '+' || t.charAt(0) === '-') t = t.slice(1);
    if (!/^\d*(,\d*)?$/.test(t) || !/\d/.test(t)) {
      throw Error('Write a decimal number, using a decimal point and no other symbols. Examples: 0.004070 · 65.00 · 30000 · 7.42');
    }
    var hayComa = t.indexOf(',') >= 0;
    var i, ch;
    var primera = -1;                      /* primera cifra distinta de 0 */
    for (i = 0; i < t.length; i++) { if (/[1-9]/.test(t.charAt(i))) { primera = i; break; } }
    if (primera < 0) {                     /* el número es 0 o 0,000     */
      return { cifras: 1, ambiguo: false, marcas: t.split('').map(function (c) {
        return { c: c, clase: c === ',' ? 'ap-cif-sep' : 'ap-cif-mudo' };
      }) };
    }
    var ultima = t.length - 1;             /* última cifra significativa  */
    var ambiguo = false;
    if (!hayComa) {
      while (ultima > primera && t.charAt(ultima) === '0') { ultima--; ambiguo = true; }
    }
    var marcas = [], cuenta = 0;
    for (i = 0; i < t.length; i++) {
      ch = t.charAt(i);
      if (ch === ',') { marcas.push({ c: ch, clase: 'ap-cif-sep' }); continue; }
      if (i >= primera && i <= ultima) { marcas.push({ c: ch, clase: 'ap-cif-sig' }); cuenta++; }
      else marcas.push({ c: ch, clase: 'ap-cif-mudo' });
    }
    return { cifras: cuenta, ambiguo: ambiguo, marcas: marcas };
  }

  function pintaCifras(an) {
    var h = '<div class="ap-cifras">';
    an.marcas.forEach(function (m) {
      h += '<span class="ap-cif ' + m.clase + '">' + S.esc(m.c === ',' ? '.' : m.c) + '</span>';
    });
    return h + '</div>';
  }

  /* ==================================================================
     1 · APARTADO 5 · notación científica
     ================================================================== */

  /* ---------- 1.1 · paso de decimal a notación científica ---------- */
  R.notacion = function (node) {
    return S.shell(node, 'From decimal writing to scientific notation',
      'Write a number in any of these formats: ordinary decimal (<code>384400000</code> or ' +
      '<code>0.00072</code>), or already in scientific notation with the letter e (<code>6.022e23</code>) or with a ' +
      'power of ten (<code>6.022*10^23</code>). The applet finds the mantissa and the exponent, counts ' +
      'how many places the decimal point moves and returns the full decimal expansion. ' +
      'Sample input: <code>0.000000091</code>.',
      [ { id: 'x', label: 'Number', type: 'text', value: '384400000', place: '384400000 · 0.00072 · 6.022e23', ancho: '260px' },
        { id: 'dec', label: 'Decimal places in the mantissa', type: 'number', value: 4, min: 0, max: 8 },
        { type: 'presets', list: [
          { label: 'Distance to the Moon (m)', title: '384 400 000 m', apply: function (c) { c.x.value = '384400000'; } },
          { label: 'World population', title: '8 100 000 000 people', apply: function (c) { c.x.value = '8100000000'; } },
          { label: 'GDP of Spain (€)', title: '1 460 000 000 000 €', apply: function (c) { c.x.value = '1460000000000'; } },
          { label: 'Electron mass (kg)', title: '0.000…9109 kg', apply: function (c) { c.x.value = '9.109e-31'; } },
          { label: 'Size of an atom (m)', title: '0.0000000001 m', apply: function (c) { c.x.value = '0.0000000001'; } },
          { label: 'Avogadro\'s number', title: '6.022·10^23', apply: function (c) { c.x.value = '6.022e23'; } }
        ] } ],
      function (v) {
        var dec = S.entero(v.dec, 0, 8, 'The number of decimal places in the mantissa');
        var r = leeNC(v.x, 'The number');
        var x = r.x;
        if (x === 0) throw Error('0 cannot be written in scientific notation: it has no mantissa or exponent.');
        var n = S.notCient(x, dec);
        var grande = n.e >= 0;

        var h = S.resultado(K(ncTex(x, dec)), 'scientific notation for <span class="mx-mono">' + S.esc(String(v.x).trim()) + '</span>');

        h += S.kvs([
          'Mantissa: <b>' + nc(n.m, dec) + '</b>',
          'Exponent: <b>' + n.e + '</b>',
          'Order of magnitude: ' + K('10^{' + n.e + '}'),
          S.badge(grande ? 'large number' : 'small number', grande ? 'info' : 'avi')
        ]);

        /* La coma se desplaza tantos lugares como indica el exponente. */
        var lugares = Math.abs(n.e);
        h += S.paso(1, 'Find the <b>first non-zero digit</b> and put the decimal point right after it: ' +
          'the mantissa must satisfy ' + K('1 \\le |m| < 10') + '. Here the mantissa is ' + K(tFix(n.m, dec)) + '.');
        h += S.paso(2, 'Count how many places the decimal point has moved: <b>' + lugares + '</b> ' +
          (lugares === 1 ? 'place' : 'places') + ' to the <b>' + (grande ? 'left' : 'right') + '</b>. ' +
          'That number is the exponent, ' + (grande ? 'positive' : 'negative') + ': ' + K('10^{' + n.e + '}') + '.');
        h += S.paso(3, 'Write the product of the mantissa and the power of ten: ' + KD(ncTex(x, dec)));

        var des = expande(x);
        h += '<div class="mx-info">Decimal expansion: ' +
          (des ? '<b class="mx-mono">' + S.esc(des) + '</b>' : 'has ' + (Math.abs(n.e) + 1) +
            ' digits, too many to write out here') +
          '. Check by going backwards: multiply the mantissa by ' + K('10^{' + n.e + '}') +
          ', that is, the decimal point moves ' + lugares + ' ' + (lugares === 1 ? 'place' : 'places') +
          ' to the ' + (grande ? 'right' : 'left') + '.</div>';

        /* Tabla con órdenes vecinos, para ver la escala. */
        var filas = [];
        [-2, -1, 0, 1, 2].forEach(function (k) {
          var e2 = n.e + k;
          filas.push({
            celdas: [K('10^{' + e2 + '}'), K(tFix(n.m, dec) + ' \\cdot 10^{' + e2 + '}'),
              (k === 0 ? '<b>your number</b>' : (k < 0 ? Math.pow(10, -k) + ' times smaller' : Math.pow(10, k) + ' times larger'))],
            clase: k === 0 ? 'ap-hi' : ''
          });
        });
        h += S.tabla(['Order', 'Number', 'Comparison'], filas, { thPrimera: true });
        return h;
      });
  };

  /* ---------- 1.2 · operaciones en notación científica ---------- */
  R.operaNotacion = function (node) {
    return S.shell(node, 'Operations in scientific notation',
      'Write the two numbers with the letter e: mantissa, <code>e</code>, exponent. ' +
      'For example <code>5.24e6</code> means ' + K('5.24 \\cdot 10^{6}') + '. ' +
      'You can also use <code>6.3*10^8</code> or the decimal form <code>0.00072</code>. ' +
      'Choose the operation and follow the steps: for products and quotients, work with mantissas and exponents ' +
      'separately; for addition and subtraction you must <b>make the exponents match first</b>.',
      [ { id: 'a', label: 'First number', type: 'text', value: '5.24e6', place: '5.24e6', ancho: '170px' },
        { id: 'op', label: 'Operation', type: 'select', value: '*', options: [
          { value: '+', label: '+  sum' }, { value: '-', label: '−  difference' },
          { value: '*', label: '·  product' }, { value: '/', label: ':  quotient' } ] },
        { id: 'b', label: 'Second number', type: 'text', value: '6.3e8', place: '6.3e8', ancho: '170px' },
        { id: 'dec', label: 'Decimal places in the result', type: 'number', value: 4, min: 0, max: 8 },
        { type: 'presets', list: [
          { label: '(5.24·10⁶)·(6.3·10⁸)', apply: function (c) { c.a.value = '5.24e6'; c.b.value = '6.3e8'; c.op.value = '*'; } },
          { label: '(5.24·10⁶):(6.3·10⁻⁸)', apply: function (c) { c.a.value = '5.24e6'; c.b.value = '6.3e-8'; c.op.value = '/'; } },
          { label: '5.83·10⁹ + 6.932·10¹²', apply: function (c) { c.a.value = '5.83e9'; c.b.value = '6.932e12'; c.op.value = '+'; } },
          { label: 'Debt : population', title: 'public debt divided by population', apply: function (c) { c.a.value = '1.57e12'; c.b.value = '4.85e7'; c.op.value = '/'; } },
          { label: 'Atoms: 3.2·10⁻¹⁰ − 8·10⁻¹¹', apply: function (c) { c.a.value = '3.2e-10'; c.b.value = '8e-11'; c.op.value = '-'; } }
        ] } ],
      function (v) {
        var dec = S.entero(v.dec, 0, 8, 'The number of decimals in the result');
        var A = leeNC(v.a, 'The first number').x;
        var B = leeNC(v.b, 'The second number').x;
        var op = String(v.op);
        if (op === '/' && B === 0) throw Error('You cannot divide by 0: change the second number.');

        var na = S.notCient(A, dec), nb = S.notCient(B, dec);
        var r = S.opNC(A, B, op, dec);
        var simb = op === '*' ? '\\cdot' : (op === '/' ? ':' : op);

        var h = S.resultado(K(r.res.tex), 'result in scientific notation');
        h += '<div class="mx-info">Set-up: ' +
          KD('(' + kf(na.m, dec) + ' \\cdot 10^{' + na.e + '}) \\;' + simb + '\\; (' +
             kf(nb.m, dec) + ' \\cdot 10^{' + nb.e + '})') + '</div>';

        r.pasos.forEach(function (p, i) { h += S.paso(i + 1, p); });

        h += S.kvs([
          'Mantissa of the result: <b>' + nc(r.res.m, dec) + '</b>',
          'Exponent: <b>' + r.res.e + '</b>',
          'Approximate value: <b>' + nc(r.x, Math.max(0, dec - r.res.e > 12 ? 12 : Math.max(0, dec - r.res.e))) + '</b>'
        ]);

        var aviso = (op === '+' || op === '-')
          ? 'When adding or subtracting, the term with the smallest exponent almost disappears if the difference between exponents is large: ' +
            'compare ' + K(kf(na.m, dec) + ' \\cdot 10^{' + na.e + '}') + ' with ' +
            K(kf(nb.m, dec) + ' \\cdot 10^{' + nb.e + '}') + ' and look at how much each one weighs.'
          : 'In the product and the quotient the final exponent is obtained by adding or subtracting exponents; ' +
            'if the mantissa leaves the interval ' + K('[1,10)') + ' it has to be readjusted by changing the exponent by one.';
        h += '<div class="mx-info">' + aviso + '</div>';
        return h;
      });
  };

  /* ---------- 1.3 · orden de magnitud y comparación ---------- */
  R.ordenMagnitud = function (node) {
    return S.shell(node, 'Order of magnitude and comparison of quantities',
      'Write one number per line, with an optional label before an equals sign. ' +
      'Format: <code>World population = 8.1e9</code>. You can also write just the number, ' +
      'like <code>9.109e-31</code> or <code>0.00072</code>. Maximum 8 lines. ' +
      'The applet sorts the quantities, calculates their order of magnitude and puts them on a scale ' +
      'logarithmic, where each step equals multiplying by 10.',
      [ { id: 'lista', label: 'Quantities', type: 'textarea', rows: 6, ancho: '100%',
          value: 'Population of Spain = 4.85e7\nWorld population = 8.1e9\nGDP of Spain (€) = 1.46e12\nWorld public debt (€) = 8.7e13\nElectron mass (kg) = 9.109e-31\nSize of an atom (m) = 1e-10',
          place: 'Label = value, one number per line' },
        { type: 'presets', list: [
          { label: 'Economy', apply: function (c) { c.lista.value =
            'Average annual salary (€) = 2.7e4\nCity council budget (€) = 3.5e8\nGDP of Spain (€) = 1.46e12\nWorld GDP (€) = 9.8e13'; } },
          { label: 'Astronomy', apply: function (c) { c.lista.value =
            'Earth radius (m) = 6.37e6\nDistance to the Moon (m) = 3.844e8\nDistance to the Sun (m) = 1.496e11\nLight year (m) = 9.46e15'; } },
          { label: 'The very small', apply: function (c) { c.lista.value =
            'Size of an atom (m) = 1e-10\nWater molecule (m) = 2.8e-10\nChromosome (m) = 4e-6\nElectron mass (kg) = 9.109e-31'; } }
        ] } ],
      function (v) {
        var L = leeLista(v.lista, 8);
        var orden = L.slice().sort(function (p, q) { return Math.abs(p.x) - Math.abs(q.x); });
        var menor = orden[0], mayor = orden[orden.length - 1];
        var razon = Math.abs(mayor.x) / Math.abs(menor.x);

        var filas = orden.map(function (p) {
          var cif = p.e >= 0 ? String(p.e + 1) : '—';
          return [ S.esc(p.et || p.txt), K(ncTex(p.x, 3)), K('10^{' + p.e + '}'), cif ];
        });
        var h = S.tabla(['Amount', 'Scientific notation', 'Order of magnitude', 'Integer digits'], filas, { thPrimera: true });

        h += S.resultado(K(ncTex(razon, 2)),
          'sometimes it’s bigger.”' + S.esc(mayor.et || mayor.txt) + '” than “' + S.esc(menor.et || menor.txt) + '”');

        /* Escala logarítmica: cada unidad de la recta es un factor 10. */
        var exps = orden.map(function (p) { return Math.log10(Math.abs(p.x)); });
        var mn = Math.floor(Math.min.apply(null, exps)) - 1;
        var mx = Math.ceil(Math.max.apply(null, exps)) + 1;
        var paso = Math.max(1, Math.ceil((mx - mn) / 12));
        var puntos = orden.map(function (p, i) {
          return { x: Math.log10(Math.abs(p.x)), tex: '10^{' + p.e + '}',
            col: i % 2 ? COL.morado : COL.rojo, arriba: i % 2 === 0 };
        });
        h += S.rectaReal({
          min: mn, max: mx, W: 1050, H: 300, paso: paso, dec: 0, puntos: puntos,
          titulo: 'Logarithmic scale: the axis shows the exponent of 10',
          label: 'Order-of-magnitude scale',
          cap: 'Moving one unit to the right means multiplying by 10. That’s why they fit in the same drawing ' +
               'the size of an atom and world GDP: what is represented is not the quantity, but its exponent.'
        });

        h += '<div class="mx-info">Comparing orders of magnitude is more useful than comparing digit by digit: ' +
          'two quantities of the same order are comparable, and a difference of three orders means that one is ' +
          'about a thousand times larger than the other. Difference in orders between the ends of your list: <b>' +
          (mayor.e - menor.e) + '</b>.</div>';
        return h;
      });
  };

  /* ==================================================================
     2 · APARTADO 6 · aproximaciones y errores
     ================================================================== */

  /* ---------- 2.1 · redondeo y truncamiento ---------- */
  R.aproxima = function (node) {
    return S.shell(node, 'Rounding and truncation',
      'Type the number you want to approximate: decimals are accepted (<code>3.14159265</code>), ' +
      'fractions (<code>7/3</code>), the constant <code>pi</code> and roots such as <code>sqrt2</code> or ' +
      '<code>sqrt(3)</code>. Then choose how many decimals you want to keep. ' +
      'You will see in parallel the rounding and truncation, with their errors. Example: write <code>pi</code> with 4 decimal places.',
      [ { id: 'x', label: 'Number', type: 'text', value: 'pi', place: 'pi · 3.14159265 · 7/3 · sqrt2', ancho: '190px' },
        { id: 'd', label: 'Decimals', type: 'range', value: 2, min: 0, max: 6, step: 1 },
        { type: 'presets', list: [
          { label: 'π with 4 decimals', apply: function (c) { c.x.value = 'pi'; c.d.value = 4; } },
          { label: '√2 with 2 decimal places', apply: function (c) { c.x.value = 'sqrt2'; c.d.value = 2; } },
          { label: '1/3 with 3 decimal places', apply: function (c) { c.x.value = '1/3'; c.d.value = 3; } },
          { label: 'Mark 5.5555… to 1 decimal place', apply: function (c) { c.x.value = '5.5555555'; c.d.value = 1; } },
          { label: 'Price €1.399 to 2 decimal places', apply: function (c) { c.x.value = '1.399'; c.d.value = 2; } }
        ] } ],
      function (v) {
        var d = S.entero(v.d, 0, 6, 'The number of decimals');
        var sv = S.valorSimbolico(String(v.x).trim());
        var x = sv.v;
        if (!Number.isFinite(x)) throw Error('I don\'t understand that number. Type for example 3.14159265, 7/3, pi or sqrt2.');
        if (Math.abs(x) > 1e9) throw Error('Use a number below one billion so that the figure stays readable.');

        var u = Math.pow(10, -d);
        var xr = S.redondea(x, d);
        var xt = S.trunca(x, d);
        var eaR = Math.abs(x - xr), eaT = Math.abs(x - xt);
        var erR = x !== 0 ? eaR / Math.abs(x) : 0, erT = x !== 0 ? eaT / Math.abs(x) : 0;

        var h = S.resultado(K(tFix(xr, d)), 'rounding of ' + K(sv.tex) + ' to ' + d + ' ' + (d === 1 ? 'decimal' : 'decimals'));

        h += S.tabla(
          ['Approximation', 'Value', 'Absolute error', 'Relative error', 'Error bound'],
          [ { celdas: ['Rounding', K(tFix(xr, d)), nc(eaR, d + 4), nc(erR * 100, 4) + ' %', K('\\le ' + tFix(u / 2, d + 1)) ], clase: 'ap-ok-row' },
            ['Truncation', K(tFix(xt, d)), nc(eaT, d + 4), nc(erT * 100, 4) + ' %', K('\\le ' + tFix(u, d))] ],
          { thPrimera: true });

        h += S.paso(1, 'The exact number is ' + K(sv.tex + ' = ' + kf(x, Math.min(10, d + 6)) + '\\ldots') + '.');
        h += S.paso(2, '<b>Truncating</b> means cutting off: we delete all the digits ' +
          (d === 0 ? 'after the decimal point' : 'after decimal place ' + d) + ', ' +
          'without looking at anything else. You get ' + K(tFix(xt, d)) + ', which never exceeds the exact value ' +
          '(for positive numbers).');
        h += S.paso(3, '<b>Rounding</b> means picking the nearest neighbor: look <b>only</b> at the next digit; ' +
          'if it is less than 5 the digit stays the same, and if it is 5 or more, add one unit to the last digit kept. ' +
          'Here you get ' + K(tFix(xr, d)) + '.', eaR <= eaT ? 'ap-paso-clave' : '');
        h += S.paso(4, 'That is why rounding is never worse than truncation: its error does not exceed <b>half a unit</b> ' +
          'of the last place kept, while that of truncation can be almost <b>a whole unit</b>.');

        /* Recta ampliada entre los dos vecinos de la malla de paso u. */
        var lo = Math.floor(x / u) * u, hi = lo + u;
        var med = (lo + hi) / 2;
        var mn = lo - u * 0.55, mx2 = hi + u * 0.55;
        h += S.rectaReal({
          min: mn, max: mx2, W: 1050, H: 320, paso: u / 2, dec: d + 1,
          tramos: [{ a: lo, b: med, col: 'rgba(46,125,50,.20)', alto: 22 },
                   { a: med, b: hi, col: 'rgba(224,123,0,.20)', alto: 22 }],
          puntos: [
            { x: x, tex: sv.tex, col: COL.rojo, arriba: true }
            ].concat(Math.abs(xr - xt) < u / 2
              ? [{ x: xr, tex: '\\text{rounding = truncation}', col: COL.verde, arriba: false }]
              : [{ x: xt, tex: '\\text{truncation}', col: COL.naranja, arriba: false },
                 { x: xr, tex: '\\text{rounding}', col: COL.verde, arriba: false }]),
          titulo: 'Zoom between the two neighboring values with ' + d + ' ' + (d === 1 ? 'decimal' : 'decimals'),
          label: 'Zoomed-in number line with rounding and truncation',
          cap: 'Truncation always lands on the left end of the cell; rounding jumps to the nearest end. ' +
               'The midpoint of the cell (the green or orange zone) decides which way.'
        });
        return h;
      });
  };

  /* ---------- 2.2 · error absoluto y error relativo ---------- */
  R.errores = function (node) {
    return S.shell(node, 'Absolute error and relative error',
      'Write the exact value (it accepts <code>pi</code>, <code>sqrt2</code>, <code>sqrt(3)</code>, fractions such as ' +
      '<code>7/3</code> and decimals) and one or two approximations. ' +
      'Example: exact value <code>sqrt(3)</code>, approximation <code>1.73</code>. ' +
      'Leave the second box empty if you just want to study an approximation.',
      [ { id: 'ex', label: 'Exact value', type: 'text', value: 'sqrt(3)', place: 'sqrt(3) · pi · 7/3', ancho: '160px' },
        { id: 'ap', label: 'Approximation 1', type: 'text', value: '1.73', place: '1.73', ancho: '150px' },
        { id: 'ap2', label: 'Approximation 2 (optional)', type: 'text', value: '1.7', place: '1.7', ancho: '150px' },
        { type: 'presets', list: [
          { label: 'π ≈ 3.1416', apply: function (c) { c.ex.value = 'pi'; c.ap.value = '3.1416'; c.ap2.value = '3.14'; } },
          { label: '√3 ≈ 1.73', apply: function (c) { c.ex.value = 'sqrt(3)'; c.ap.value = '1.73'; c.ap2.value = '1.7'; } },
          { label: '1/3 ≈ 0.33', apply: function (c) { c.ex.value = '1/3'; c.ap.value = '0.33'; c.ap2.value = '0.333'; } },
          { label: 'Unemployment: 2 785 400 ≈ 2 800 000', apply: function (c) { c.ex.value = '2785400'; c.ap.value = '2800000'; c.ap2.value = '2790000'; } },
          { label: 'Population: 47 615 034 ≈ 47.6 million.', apply: function (c) { c.ex.value = '47615034'; c.ap.value = '47600000'; c.ap2.value = '48000000'; } }
        ] } ],
      function (v) {
        var sx = S.valorSimbolico(String(v.ex).trim());
        var X = sx.v;
        if (X === 0) throw Error('The relative error is not defined if the exact value is 0: choose another value.');
        var lista = [];
        [v.ap, v.ap2].forEach(function (t, i) {
          if (String(t || '').trim() === '') return;
          var s = S.valorSimbolico(String(t).trim());
          lista.push({ n: i + 1, tex: s.tex, val: s.v });
        });
        if (!lista.length) throw Error('Write at least one approximation, for example 1.73.');

        lista.forEach(function (p) {
          p.ea = S.errAbs(X, p.val);
          p.er = S.errRel(X, p.val);
          p.pct = p.er * 100;
          p.porDefecto = p.val < X;
        });
        var mejor = lista.slice().sort(function (a, b) { return a.ea - b.ea; })[0];

        var dprec = Math.max(4, 8 - Math.max(0, S.notCient(X).e));
        var h = S.resultado(nc(lista[0].ea, dprec), 'absolute error of approximation 1') +
          S.resultado(nc(lista[0].pct, 4) + ' %', 'relative error of approximation 1');

        h += S.tabla(
          ['Approximation', 'Value', 'Absolute error', 'Relative error', 'In %', 'Type'],
          lista.map(function (p) {
            return { celdas: [ 'Approximation ' + p.n, K(kf(p.val, 8)), nc(p.ea, dprec),
              nc(p.er, dprec + 2), nc(p.pct, 4) + ' %',
              S.badge(p.porDefecto ? 'underestimate' : 'overestimate', p.porDefecto ? 'info' : 'avi') ],
              clase: p === mejor && lista.length > 1 ? 'ap-ok-row' : '' };
          }), { thPrimera: true });

        h += S.paso(1, 'Definition of <b>absolute error</b>: ' +
          KD('E_a = |\\text{exact value} - \\text{approximate value}| = |' + kf(X, 8) + ' - ' +
             kf(lista[0].val, 8) + '| = ' + kf(lista[0].ea, dprec)) +
          'It is measured in the same units as the number: it says <b>how much</b> we have deviated.');
        h += S.paso(2, 'Definition of <b>relative error</b>: ' +
          KD('E_r = \\dfrac{E_a}{|\\text{exact value}|} = \\dfrac{' + kf(lista[0].ea, dprec) + '}{' +
             kf(Math.abs(X), 8) + '} = ' + kf(lista[0].er, dprec + 2) + ' = ' + kf(lista[0].pct, 4) + '\\,\\%') +
          'It has no units: it tells you <b>what fraction</b> of the number the error represents, so it can be used to compare ' +
          'errors of very different magnitudes.');
        if (lista.length > 1) {
          h += S.paso(3, 'Comparison: the <b>approximation ' + mejor.n + '</b> is better, because its absolute error ' +
            'is smaller (' + nc(mejor.ea, dprec) + ' versus ' +
            nc(lista.filter(function (p) { return p !== mejor; })[0].ea, dprec) + ').', 'ap-paso-clave');
        }

        var mn = Math.min(X, lista[0].val), mx2 = Math.max(X, lista[0].val);
        lista.forEach(function (p) { mn = Math.min(mn, p.val); mx2 = Math.max(mx2, p.val); });
        var margen = Math.max((mx2 - mn) * 1.6, Math.abs(X) * 0.02, 1e-9);
        var paso = margen / 4;
        var puntos = [{ x: X, tex: sx.tex, col: COL.azulOsc, arriba: true }];
        lista.forEach(function (p, i) {
          puntos.push({ x: p.val, tex: 'a_' + p.n, col: i ? COL.morado : COL.rojo, arriba: false });
        });
        h += S.rectaReal({
          min: mn - margen, max: mx2 + margen, W: 1050, H: 300,
          paso: paso, dec: decSegun(paso), puntos: puntos,
          titulo: 'Distance between exact value and approximations',
          label: 'Number line with the exact value and its approximations',
          cap: 'Absolute error is literally the distance on the real line between the exact point and the approximate point.'
        });

        h += '<div class="mx-info">Key idea: being off by 1 meter when measuring a football field and being off by ' +
          '1 meter when measuring the distance from Madrid to Barcelona are the same absolute error, but their relative errors are ' +
          'completely different. That is why, to decide whether a measurement is good, we look at the relative error.</div>';
        return h;
      });
  };

  /* ---------- 2.3 · cifras significativas ---------- */
  R.cifrasSignificativas = function (node) {
    return S.shell(node, 'Significant figures',
      'Write the number exactly as it is given, with a decimal point and no thousands separator: ' +
      '<code>0.004070</code>, <code>65.00</code>, <code>30000</code> or <code>7.42</code>. ' +
      'The applet marks in color the significant figures and rounds to the number of significant figures you choose.',
      [ { id: 'n', label: 'Written number', type: 'text', value: '0.004070', place: '0.004070', ancho: '190px' },
        { id: 'k', label: 'Round to ... significant figures', type: 'number', value: 2, min: 1, max: 8 },
        { type: 'presets', list: [
          { label: '7.42', apply: function (c) { c.n.value = '7.42'; c.k.value = 2; } },
          { label: '89.053', apply: function (c) { c.n.value = '89.053'; c.k.value = 3; } },
          { label: '65.00', apply: function (c) { c.n.value = '65.00'; c.k.value = 3; } },
          { label: '2004', apply: function (c) { c.n.value = '2004'; c.k.value = 3; } },
          { label: '30000 (ambiguous)', apply: function (c) { c.n.value = '30000'; c.k.value = 2; } },
          { label: '0.0002', apply: function (c) { c.n.value = '0.0002'; c.k.value = 1; } }
        ] } ],
      function (v) {
        var k = S.entero(v.k, 1, 8, 'The number of significant figures');
        var an = analizaSig(v.n);
        var x = Number(String(v.n).trim().replace(/\s|\u202F/g, '').replace(',', '.'));
        if (!Number.isFinite(x)) throw Error('That number cannot be read. Write it like this: 0.004070');

        var h = S.resultado('<b>' + an.cifras + '</b>', 'significant figures of ' + S.esc(String(v.n).trim()));
        h += pintaCifras(an);
        h += '<div class="mx-info">In green, the significant figures; in gray, the zeros that only place the decimal point.</div>';

        h += S.paso(1, '<b>Non-zero</b> digits are always significant.');
        h += S.paso(2, '<b>Zeros between non-zero digits</b> are significant too: in ' + K('2004') + ' there are four significant figures.');
        h += S.paso(3, '<b>Leading zeros are never</b> significant: they only show where the decimal point goes. ' +
          'That\'s why ' + K('0.0002') + ' has only one significant figure.');
        h += S.paso(4, '<b>Trailing zeros after the decimal point are</b> significant, because they show how precise ' +
          'the measurement is: ' + K('65.00') + ' has 4 significant figures and is not the same as ' + K('65') + '.');
        if (an.ambiguo) {
          h += S.paso(5, 'Careful: in a whole number ending in zeros, like yours, <b>there is no way to tell</b> how many ' +
            'digits are significant. Scientific notation removes the ambiguity: ' +
            K(ncTex(x, 0)) + ' has 1 significant figure, ' + K(ncTex(x, 1)) + ' has 2, and so on.',
            'ap-paso-avi');
        }

        if (x !== 0) {
          var red = S.redondeaCifras(x, k);
          var nk = S.notCient(red, k - 1);
          h += S.tabla(['Significant figures', 'Rounding', 'In scientific notation'],
            [1, 2, 3, 4].filter(function (j) { return j <= 8; }).map(function (j) {
              var y = S.redondeaCifras(x, j);
              return { celdas: [String(j), nc(y, 10), K(ncTex(y, j - 1))], clase: j === k ? 'ap-hi' : '' };
            }), { thPrimera: true });
          h += S.resultado(K(ncTex(red, k - 1)), 'your number rounded to ' + k + ' ' +
            (k === 1 ? 'significant figure' : 'significant figures'));
          h += '<div class="mx-info">The precision of an approximation is better measured by the number of significant ' +
            'digits than by the number of decimal places: ' + K('0.0002') + ' has four decimal places but only one ' +
            'significant figure, so it is known with very little precision. Mantissa of the result: ' +
            nc(nk.m, k - 1) + '; exponent: ' + nk.e + '.</div>';
        }
        return h;
      });
  };

  /* ==================================================================
     3 · APARTADO 7 · limitación de errores
     ================================================================== */

  /* ---------- 3.1 · cotas de error ---------- */
  R.cotas = function (node) {
    return S.shell(node, 'Bounds for the absolute and relative errors',
      'Write the approximation as you were given it (e.g. <code>3.14</code> or <code>300</code>), ' +
      'state to which place it was approximated and whether it was rounded or truncated. ' +
      'You can add the exact value (<code>pi</code>, <code>sqrt2</code>, <code>sqrt(3)</code>, a decimal…) ' +
      'to check that the actual error is within the bound. Example: approximation <code>3.14</code>, ' +
      'order "hundredths", exact value <code>pi</code>.',
      [ { id: 'a', label: 'Approximation', type: 'text', value: '3.14', place: '3.14', ancho: '140px' },
        { id: 'd', label: 'Order of approximation', type: 'select', value: '2', options: [
          { value: '-3', label: 'thousands' }, { value: '-2', label: 'hundreds' }, { value: '-1', label: 'tens' },
          { value: '0', label: 'unidades' }, { value: '1', label: 'tenths' }, { value: '2', label: 'hundredths' },
          { value: '3', label: 'thousandths' }, { value: '4', label: 'ten-thousandths' }, { value: '5', label: 'hundred-thousandths' } ] },
        { id: 'modo', label: 'Method', type: 'select', value: 'redondea', options: [
          { value: 'redondea', label: 'rounding' }, { value: 'trunca', label: 'truncation' } ] },
        { id: 'ex', label: 'Exact value (optional)', type: 'text', value: 'pi', place: 'pi · sqrt2 · 2.718', ancho: '150px' },
        { type: 'presets', list: [
          { label: 'π ≈ 3.14', apply: function (c) { c.a.value = '3.14'; c.d.value = '2'; c.ex.value = 'pi'; c.modo.value = 'redondea'; } },
          { label: 'π ≈ 3.1416', apply: function (c) { c.a.value = '3.1416'; c.d.value = '4'; c.ex.value = 'pi'; c.modo.value = 'redondea'; } },
          { label: '√2 ≈ 1.41', apply: function (c) { c.a.value = '1.41'; c.d.value = '2'; c.ex.value = 'sqrt2'; c.modo.value = 'trunca'; } },
          { label: 'N ≈ 300 (hundreds)', apply: function (c) { c.a.value = '300'; c.d.value = '-2'; c.ex.value = ''; c.modo.value = 'redondea'; } },
          { label: 'A = 7.4 with bound 0.05', apply: function (c) { c.a.value = '7.4'; c.d.value = '1'; c.ex.value = ''; c.modo.value = 'redondea'; } }
        ] } ],
      function (v) {
        var d = S.entero(v.d, -3, 5, 'The order of approximation');
        var modo = String(v.modo) === 'trunca' ? 'trunca' : 'redondea';
        var a = S.real(String(v.a).trim(), -1e9, 1e9, 'The approximation');
        if (a === 0) throw Error('Use an approximation other than 0 to calculate the relative error.');
        var u = a * Math.pow(10, d);
        if (Math.abs(u - Math.round(u)) > 1e-7 * Math.max(1, Math.abs(u)))
          throw Error(String(v.a).trim() + ' has digits below the chosen order: an approximation to that order cannot have them. Change the order or the approximation.');
        var c = S.cotaErr(d, modo);
        var dl = Math.max(0, d);
        var crel = c / Math.abs(a);

        var izq = modo === 'trunca' ? a : a - c;
        var der = modo === 'trunca' ? a + c : a + c;

        var h = S.resultado(K('E_a \\le ' + tFix(c, Math.max(0, d + 1))), 'bound on the absolute error') +
          S.resultado(K('E_r \\le ' + kf(crel * 100, 3) + '\\,\\%'), 'bound on the relative error');

        h += S.paso(1, modo === 'redondea'
          ? 'When <b>rounding</b> to the chosen order, the exact value cannot be more than <b>half a unit</b> ' +
            'of that order: ' + KD('E_a \\le \\dfrac{10^{' + (-d) + '}}{2} = ' + tFix(c, Math.max(0, d + 1)))
          : 'When <b>truncating</b> we lose everything that came after, so the error can be almost <b>one unit</b> ' +
            'of that order: ' + KD('E_a \\le 10^{' + (-d) + '} = ' + tFix(c, Math.max(0, d))));
        h += S.paso(2, 'The relative error bound is obtained by dividing by the value: ' +
          KD('E_r \\le \\dfrac{' + tFix(c, Math.max(0, d + 1)) + '}{' + tFix(Math.abs(a), dl) + '} = ' +
             kf(crel, 6) + ' = ' + kf(crel * 100, 3) + '\\,\\%'));
        h += S.paso(3, 'Therefore the exact value is guaranteed to lie in the interval ' +
          KD(modo === 'trunca'
            ? '\\left[' + tFix(izq, dl) + ',\\; ' + tFix(der, Math.max(0, d + 1)) + '\\right)'
            : '\\left[' + tFix(izq, Math.max(0, d + 1)) + ',\\; ' + tFix(der, Math.max(0, d + 1)) + '\\right]') +
          'and is written in short form ' + K(tFix(a, dl) + ' \\pm ' + tFix(c, Math.max(0, d + 1))) + '.',
          'ap-paso-clave');

        /* ¿El error real cabe dentro de la cota? */
        var texto = String(v.ex || '').trim();
        if (texto) {
          var sx = S.valorSimbolico(texto);
          var ea = Math.abs(sx.v - a);
          var dentro = ea <= c + 1e-12;
          h += S.kvs([
            'Exact value: ' + K(sx.tex + ' = ' + kf(sx.v, Math.max(6, d + 4))),
            'Real error: <b>' + nc(ea, Math.max(6, d + 4)) + '</b>',
            'Bound: <b>' + nc(c, Math.max(0, d + 1)) + '</b>',
            S.badge(dentro ? 'the actual error respects the bound' : 'the bound is not met: check the order',
              dentro ? 'si' : 'no')
          ]);
        }

        /* Intervalo de incertidumbre dibujado en la recta real. */
        var pasoR = c / 2;
        var puntos = [{ x: a, tex: tFix(a, dl), col: COL.rojo, arriba: true }];
        if (texto) {
          var sx2 = S.valorSimbolico(texto);
          if (Math.abs(sx2.v - a) < 3 * c) puntos.push({ x: sx2.v, tex: sx2.tex, col: COL.azulOsc, arriba: false });
        }
        h += S.rectaReal({
          min: a - 2.2 * c, max: a + 2.2 * c, W: 1050, H: 320, paso: pasoR, dec: decSegun(pasoR),
          tramos: [{ a: izq, b: der, col: 'rgba(25,118,210,.22)', alto: 26, borde: COL.azul }],
          puntos: puntos,
          titulo: 'Interval where exact value is guaranteed',
          label: 'Error bound on the real line',
          cap: 'The blue band has width ' + (modo === 'trunca' ? 'one unit' : 'two half units') +
               ' of the last place kept. The more decimals are kept, the narrower the band: ' +
               'each extra decimal divides the bound by 10.'
        });

        /* Relación entre número de decimales y cota. */
        h += S.tabla(['Decimals kept', 'Bound with rounding', 'Bound with truncation'],
          [0, 1, 2, 3, 4, 5].map(function (j) {
            return { celdas: [String(j), K(tFix(S.cotaErr(j, 'redondea'), j + 1)),
              K(tFix(S.cotaErr(j, 'trunca'), j))], clase: j === d ? 'ap-hi' : '' };
          }), { thPrimera: true });
        return h;
      });
  };

  /* ---------- 3.2 · propagación de errores ---------- */
  R.propagacion = function (node) {
    return S.shell(node, 'Error propagation when operating',
      'Write two approximate quantities with their error bounds, using decimals. ' +
      'Example: <code>7.4</code> with bound <code>0.05</code> and <code>970</code> with bound <code>5</code>. ' +
      'Choose the operation and see how the error propagates: for addition and subtraction, add the absolute ' +
      'bounds; for products and quotients, add the relative errors.',
      [ { id: 'a', label: 'Value a', type: 'text', value: '7.4', place: '7.4', ancho: '110px' },
        { id: 'ea', label: 'Bound for a', type: 'text', value: '0.05', place: '0.05', ancho: '110px' },
        { id: 'op', label: 'Operation', type: 'select', value: '*', options: [
          { value: '+', label: '+  sum' }, { value: '-', label: '−  difference' },
          { value: '*', label: '·  product' }, { value: '/', label: ':  quotient' } ] },
        { id: 'b', label: 'Value b', type: 'text', value: '970', place: '970', ancho: '110px' },
        { id: 'eb', label: 'Bound for b', type: 'text', value: '5', place: '5', ancho: '110px' },
        { type: 'presets', list: [
          { label: 'Radius 7.0 ± 0.05 (cm)', apply: function (c) { c.a.value = '7'; c.ea.value = '0.05'; c.b.value = '7'; c.eb.value = '0.05'; c.op.value = '*'; } },
          { label: 'Sum of 5 packages', title: 'half a kilo on a 50 g scale', apply: function (c) { c.a.value = '2'; c.ea.value = '0.2'; c.b.value = '0.5'; c.eb.value = '0.05'; c.op.value = '+'; } },
          { label: 'Subtraction of populations', apply: function (c) { c.a.value = '47600000'; c.ea.value = '50000'; c.b.value = '46700000'; c.eb.value = '50000'; c.op.value = '-'; } },
          { label: 'GDP per capita', apply: function (c) { c.a.value = '1460000'; c.ea.value = '5000'; c.b.value = '47.6'; c.eb.value = '0.05'; c.op.value = '/'; } }
        ] } ],
      function (v) {
        var a = S.real(v.a, -1e12, 1e12, 'The value of a');
        var b = S.real(v.b, -1e12, 1e12, 'The value of b');
        var ea = S.real(v.ea, 0, 1e12, 'The error bound of a');
        var eb = S.real(v.eb, 0, 1e12, 'The error bound of b');
        var op = String(v.op);
        if (op === '/' && Math.abs(b) <= eb) throw Error('With that bound the divisor could be 0: reduce the error bound of b or change b.');
        if (op === '/' && b === 0) throw Error('You cannot divide by 0.');

        var p = S.propaga(a, ea, b, eb, op);
        var simb = op === '*' ? '\\cdot' : (op === '/' ? ':' : op);
        var dprec = Math.max(2, decSegun(p.cota));
        var era = Math.abs(a) > 0 ? ea / Math.abs(a) : Infinity;
        var erb = Math.abs(b) > 0 ? eb / Math.abs(b) : Infinity;
        var err = Math.abs(p.val) > 0 ? p.cota / Math.abs(p.val) : Infinity;

        var h = S.resultado(K(kf(p.val, dprec) + ' \\pm ' + kf(p.cota, dprec)), 'result with its error bound');

        h += S.paso(1, 'Given data: ' +
          KD(tFix(a, decSegun(ea)) + ' \\pm ' + kf(ea, decSegun(ea)) + ' \\qquad ' +
             tFix(b, decSegun(eb)) + ' \\pm ' + kf(eb, decSegun(eb))) +
          'That is, ' + K('a \\in [' + kf(a - ea, decSegun(ea)) + ',\\, ' + kf(a + ea, decSegun(ea)) + ']') + ' and ' +
          K('b \\in [' + kf(b - eb, decSegun(eb)) + ',\\, ' + kf(b + eb, decSegun(eb)) + ']') + '.');
        h += S.paso(2, p.regla);
        h += S.paso(3, 'Operation and bound: ' +
          KD(kf(a, 6) + ' \\;' + simb + '\\; ' + kf(b, 6) + ' = ' + kf(p.val, dprec) +
             ' \\qquad E_a \\le ' + kf(p.cota, dprec)), 'ap-paso-clave');
        h += S.paso(4, 'The result is written with the precision that the bound allows: there is no point giving more digits ' +
          'than the bound guarantees. Here it is enough to use ' +
          K(kf(p.val, dprec) + ' \\pm ' + kf(p.cota, dprec)) + '.');

        h += S.tabla(['Quantity', 'Value', 'Absolute bound', 'Relative bound'],
          [ ['a', nc(a, 6), nc(ea, 8), nc(era * 100, 3) + ' %'],
            ['b', nc(b, 6), nc(eb, 8), nc(erb * 100, 3) + ' %'],
            { celdas: ['result', nc(p.val, dprec), nc(p.cota, dprec), nc(err * 100, 3) + ' %'],
              clase: err > Math.max(era, erb) ? 'ap-paso-avi' : 'ap-ok-row' } ],
          { thPrimera: true });

        h += '<div class="mx-info">' +
          (err > Math.max(era, erb)
            ? 'Note: the relative bound of the result (' + nc(err * 100, 3) + ' %) is <b>larger</b> than that of the data. ' +
              'Operating has <b>lost precision</b>, and chaining many operations can make the error unacceptable.'
            : 'In this case the relative bound of the result does not exceed that of the data, but in general, operating ' +
              'can make precision worse, especially when subtracting similar quantities.') +
          '</div>';

        var pasoR = p.cota / 2 || 1;
        h += S.rectaReal({
          min: p.val - 2.2 * p.cota - (p.cota ? 0 : 1), max: p.val + 2.2 * p.cota + (p.cota ? 0 : 1),
          W: 1050, H: 320, paso: pasoR, dec: decSegun(pasoR),
          tramos: [{ a: p.val - p.cota, b: p.val + p.cota, col: 'rgba(106,61,154,.20)', alto: 26, borde: COL.morado }],
          puntos: [{ x: p.val, tex: kf(p.val, dprec), col: COL.morado, arriba: true }],
          titulo: 'Uncertainty interval of the result',
          label: 'Error propagation on the real line',
          cap: 'Any point in the purple band is a possible result consistent with the data. ' +
               'The width of the band is twice the absolute error bound.'
        });
        return h;
      });
  };

  S.extraB = true;
})();
