/* =====================================================================
   est7-applets-b.js · Tema 7 Intervalos de confianza · 2.º Batx
   Ruta: 2-Batx-estadistica/intervalos/assets/est7-applets-b.js

   Applets de los apartados 7.6 a 7.9. Necesita est7-applets.js
   (window.EST7), que se carga antes.

   El mismo archivo sirve para los tres idiomas: el texto se elige con
   t(castellano, catalán, inglés) según <html lang>. Si se cambia algo,
   hay que copiar el archivo a las tres carpetas (es, ca, en).
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EST7;
  if (!S) return;
  var R = S.registry, t = S.t, red = S.red, nu = S.nu, nf = S.nf, k = S.k, kf = S.kf,
      K = S.K, KD = S.KD, num = S.num, entero = S.entero,
      tabZ = S.tabZ, COL = S.COL, sx = S.sx, sl = S.sl,
      figura = S.figura, curva = S.curva, shell = S.shell, resultado = S.resultado, tarjeta = S.tarjeta,
      nota = S.nota, aviso = S.aviso, bien = S.bien, tabla = S.tabla, preset = S.preset,
      pasos = S.pasos, quiz = S.quiz, azar = S.azar,
      PCT = S.PCT, enPct = S.enPct, positivo = S.positivo, sig = S.sig, cifras = S.cifras,
      par = S.par, parT = S.parT, zNivel = S.zNivel, campoNivel = S.campoNivel,
      recta = S.recta, ver = S.ver;
  /* «=» si el valor mostrado es exacto; «≈» solo si está redondeado */
  function ig(x, d) {
    var p = Math.pow(10, d === undefined ? 4 : d);
    return Math.abs(x * p - Math.round(x * p)) < 1e-7 * Math.max(1, Math.abs(x)) ? '=' : '\\approx ';
  }

  var COLN = ['#2e7d32', '#1a6fc4', '#8e24aa'];

  /* ==================================================================
     7.6 · intervalo para la proporción
     ================================================================== */
  R.icProporcion = function (node) {
    shell(node, t('Intervalo para la proporción', 'Interval per a la proporció', 'Interval for a proportion'),
      t('Indica cuántos casos favorables hay en la muestra, su tamaño y el nivel de confianza.',
        'Indica quants casos favorables hi ha a la mostra, la seva mida i el nivell de confiança.',
        'Give the number of successes in the sample, its size and the confidence level.'),
      [
        { id: 'x', label: t('Casos favorables', 'Casos favorables', 'Successes'), value: '84', inputmode: 'numeric' },
        { id: 'n', label: '$n$', value: '350', inputmode: 'numeric' },
        campoNivel('0.95'),
        { type: 'presets', list: [
          { label: t('Bicicleta', 'Bicicleta', 'Bicycle'), apply: preset({ x: 84, n: 350, niv: '0.95' }) },
          { label: t('Compostaje', 'Compostatge', 'Composting'), apply: preset({ x: 312, n: 480, niv: '0.99' }) },
          { label: t('Envases', 'Envasos', 'Packaging'), apply: preset({ x: 27, n: 900, niv: '0.9' }) },
          { label: t('Pocos casos', 'Pocs casos', 'Few cases'), apply: preset({ x: 3, n: 40, niv: '0.95' }) }] }
      ],
      function (v) {
        var n = entero(v.n, 1, 10000000, 'n'), x = entero(v.x, 0, n, t('Favorables', 'Favorables', 'Successes'));
        var conf = Number(v.niv), z = zNivel(conf), p = x / n, q = 1 - p;
        var ex = red(p, 4) === p, P = k(p, 4), Q = k(q, 4);
        var L = [
          K('\\hat p=\\dfrac{' + x + '}{' + n + '}' + (ex ? '=' : '\\approx ') + P + ',\\qquad \\hat q=1-\\hat p' + (ex ? '=' : '\\approx ') + Q),
          t('Condiciones: ', 'Condicions: ', 'Conditions: ') + K('n\\hat p=' + x + ',\\quad n\\hat q=' + (n - x))
        ];
        if (x <= 5 || n - x <= 5) {
          return pasos(L) + aviso(t('Algún producto no pasa de 5: la aproximación normal no es fiable y no se debe construir el intervalo.', 'Algun producte no passa de 5: l’aproximació normal no és fiable i no s’ha de construir l’interval.', 'One of the products is not above 5: the normal approximation is unreliable and the interval should not be built.'));
        }
        var et = Math.sqrt(p * q / n), E = z * et;
        var h = pasos(L.concat([
          t('Valor crítico: ', 'Valor crític: ', 'Critical value: ') + K('z_{\\alpha/2}=' + k(z, 3)),
          t('Error típico: ', 'Error típic: ', 'Standard error: ') + K('\\sqrt{\\dfrac{\\hat p\\,\\hat q}{n}}=\\sqrt{\\dfrac{' + P + '\\cdot ' + Q + '}{' + n + '}}' + ig(et, 4) + k(et, 4)),
          t('Error máximo: ', 'Error màxim: ', 'Maximum error: ') + K('E=' + k(z, 3) + '\\cdot ' + k(et, 4) + '' + ig(E, 4) + k(E, 4)),
          t('Intervalo: ', 'Interval: ', 'Interval: ') + K('(\\hat p-E;\\ \\hat p+E)\\approx ' + parT(p - E, p + E, 4))
        ]));
        h += resultado(par(p - E, p + E, 4), t('entre el ', 'entre el ', 'between ') + nu(100 * (p - E), 2) + PCT + t(' y el ', ' i el ', ' and ') + nu(100 * (p + E), 2) + PCT);
        h += recta({ items: [0.9, 0.95, 0.99].map(function (c, i) { var e = zNivel(c) * et; return { lo: p - e, hi: p + e, color: COLN[i], l: enPct(c) + ': ' + par(p - e, p + e, 3) }; }),
          pie: t('Misma muestra, tres niveles de confianza.', 'Mateixa mostra, tres nivells de confiança.', 'Same sample, three confidence levels.') });
        return h;
      });
  };

  /* ==================================================================
     7.7 · tamaño de la muestra para una proporción
     ================================================================== */
  R.tamProporcion = function (node) {
    shell(node, t('Tamaño de muestra para una proporción', 'Mida de la mostra per a una proporció', 'Sample size for a proportion'),
      t('Fija el error máximo en <b>puntos porcentuales</b> y el nivel de confianza. Si tienes una estimación previa de $p$, úsala.',
        'Fixa l’error màxim en <b>punts percentuals</b> i el nivell de confiança. Si tens una estimació prèvia de $p$, fes-la servir.',
        'Set the maximum error in <b>percentage points</b> and the confidence level. If you have a previous estimate of $p$, use it.'),
      [
        { id: 'e', label: t('Error máximo (puntos)', 'Error màxim (punts)', 'Maximum error (points)'), value: '3' },
        campoNivel('0.95'),
        { id: 'prev', label: t('Estimación previa', 'Estimació prèvia', 'Previous estimate'), type: 'select', value: 'no',
          options: [{ value: 'no', label: t('No hay (caso peor)', 'No n’hi ha (cas pitjor)', 'None (worst case)') }, { value: 'si', label: t('Sí, la escribo', 'Sí, l’escric', 'Yes, I type it') }] },
        { id: 'p', label: '$\\hat p$', value: '0.24' },
        { type: 'presets', list: [
          { label: t('Sin información', 'Sense informació', 'No information'), apply: preset({ e: 3, niv: '0.95', prev: 'no' }) },
          { label: t('Con sondeo piloto', 'Amb sondeig pilot', 'With a pilot survey'), apply: preset({ e: 2, niv: '0.95', prev: 'si', p: 0.24 }) },
          { label: t('Muy exigente', 'Molt exigent', 'Very demanding'), apply: preset({ e: 1, niv: '0.99', prev: 'no' }) }] }
      ],
      function (v, ctl) {
        ver(ctl, 'p', v.prev === 'si');
        var e = positivo(v.e, 'E') / 100, conf = Number(v.niv), z = zNivel(conf);
        if (e >= 0.5 || e < 0.001) throw Error(t('El error debe estar entre 0,1 y 50 puntos.', 'L’error ha d’estar entre 0,1 i 50 punts.', 'The error must be between 0.1 and 50 points.'));
        var p = v.prev === 'si' ? num(v.p, 'p') : 0.5;
        if (!(p > 0 && p < 1)) throw Error(t('La proporción previa debe estar entre 0 y 1.', 'La proporció prèvia ha d’estar entre 0 i 1.', 'The previous proportion must be between 0 and 1.'));
        var lim = z * z * p * (1 - p) / (e * e), n = Math.ceil(lim - 1e-9);
        var h = pasos([
          K('n\\ge\\dfrac{z_{\\alpha/2}^2\\,\\hat p\\,\\hat q}{E^2}=\\dfrac{' + k(z, 3) + '^2\\cdot ' + k(p, 4) + '\\cdot ' + k(1 - p, 4) + '}{' + k(e, 4) + '^2}' + ig(lim, 2) + k(lim, 2)),
          t('Se redondea hacia arriba.', 'S’arrodoneix cap amunt.', 'Round up.')
        ]);
        h += resultado(String(n), t('personas como mínimo', 'persones com a mínim', 'people at least'));
        var f = function (x) { return x * (1 - x); };
        h += curva({ f: f, x0: 0, x1: 1, H: 230, ymax: 0.25,
          ticks: [{ x: p, l: nu(p, 3), linea: true, w: 700 }].concat([0, 0.5, 1].filter(function (m) { return Math.abs(m - p) > 0.06; }).map(function (m) { return { x: m, l: nu(m, 1) }; })),
          alt: t('Gráfica del producto p por q', 'Gràfica del producte p per q', 'Graph of the product p times q'),
          pie: t('El producto p·q es máximo (0,25) cuando p = 0,5: por eso es el caso peor.', 'El producte p·q és màxim (0,25) quan p = 0,5: per això és el cas pitjor.', 'The product p·q is largest (0.25) when p = 0.5: that is why it is the worst case.') });
        h += tabla([t('Si $\\hat p$ fuera…', 'Si $\\hat p$ fos…', 'If $\\hat p$ were…'), '$n$'], [0.05, 0.1, 0.25, 0.5].map(function (q) { return [nu(q, 2), String(Math.ceil(z * z * q * (1 - q) / (e * e) - 1e-9))]; }));
        return h;
      });
  };

  R.fichaTecnica = function (node) {
    shell(node, t('La ficha técnica de una encuesta', 'La fitxa tècnica d’una enquesta', 'The small print of a poll'),
      t('Los sondeos publican un margen de error calculado en el caso peor, $p=0{,}5$. Mueve el tamaño de la muestra.',
        'Els sondejos publiquen un marge d’error calculat en el cas pitjor, $p=0{,}5$. Mou la mida de la mostra.',
        'Polls publish a margin of error worked out for the worst case, $p=0.5$. Move the sample size.'),
      [
        { id: 'n', label: '$n$', type: 'range', min: 100, max: 5000, step: 100, value: 1100 },
        campoNivel('0.95', [0.9, 0.95, 0.99])
      ],
      function (v) {
        var n = Number(v.n), z = zNivel(Number(v.niv));
        var f = function (m) { return 100 * z * 0.5 / Math.sqrt(m); };
        var h = resultado('±' + nu(f(n), 2), t('puntos porcentuales como máximo', 'punts percentuals com a màxim', 'percentage points at most'));
        h += KD('E=\\dfrac{z_{\\alpha/2}}{2\\sqrt n}=\\dfrac{' + k(z, 3) + '}{2\\sqrt{' + n + '}}' + ig(f(n) / 100, 4) + k(f(n) / 100, 4));
        h += curva({ f: f, x0: 100, x1: 5000, H: 240, ticks: [{ x: n, l: 'n = ' + n, linea: true, w: 700 }].concat([100, 1000, 2500, 5000].filter(function (m) { return Math.abs(m - n) > 350; }).map(function (m) { return { x: m, l: String(m) }; })),
          alt: t('Margen de error según el tamaño de la muestra', 'Marge d’error segons la mida de la mostra', 'Margin of error against sample size') });
        h += tabla(['$n$', t('Margen (puntos)', 'Marge (punts)', 'Margin (points)')], [100, 400, 1000, 2500, 10000].map(function (m) { return [String(m), '±' + nu(f(m), 2)]; }));
        return h;
      });
  };

  /* ==================================================================
     7.8 · diferencia de medias
     ================================================================== */
  function camposDos(d) {
    return [
      { id: 'x1', label: '$\\bar x_1$', value: d[0] }, { id: 's1', label: '$\\sigma_1$', value: d[1] }, { id: 'n1', label: '$n_1$', value: d[2], inputmode: 'numeric' },
      { id: 'x2', label: '$\\bar x_2$', value: d[3] }, { id: 's2', label: '$\\sigma_2$', value: d[4] }, { id: 'n2', label: '$n_2$', value: d[5], inputmode: 'numeric' },
      campoNivel('0.95')
    ];
  }
  function datosDos(v) {
    var o = { x1: num(v.x1, 'x̄1'), s1: positivo(v.s1, 'σ1'), n1: entero(v.n1, 2, 10000000, 'n1'),
              x2: num(v.x2, 'x̄2'), s2: positivo(v.s2, 'σ2'), n2: entero(v.n2, 2, 10000000, 'n2') };
    o.conf = Number(v.niv); o.z = zNivel(o.conf);
    o.d = red(o.x1 - o.x2, 10); o.et = Math.sqrt(o.s1 * o.s1 / o.n1 + o.s2 * o.s2 / o.n2); o.E = o.z * o.et;
    return o;
  }
  function pres2(a) { return preset({ x1: a[0], s1: a[1], n1: a[2], x2: a[3], s2: a[4], n2: a[5], niv: a[6] || '0.95' }); }

  R.icDiferencia = function (node) {
    shell(node, t('Intervalo para la diferencia de medias', 'Interval per a la diferència de mitjanes', 'Interval for a difference of means'),
      t('Datos de las dos muestras independientes. El grupo 1 es el que se resta primero.',
        'Dades de les dues mostres independents. El grup 1 és el que es resta primer.',
        'Data of two independent samples. Group 1 is the one subtracted first.'),
      camposDos([6.4, 1.6, 80, 5.9, 1.8, 70].map(String)).concat([
        { type: 'presets', list: [
          { label: t('Dos grupos (nota)', 'Dos grups (nota)', 'Two groups (mark)'), apply: pres2([6.4, 1.6, 80, 5.9, 1.8, 70]) },
          { label: t('Muestras ×10', 'Mostres ×10', 'Samples ×10'), apply: pres2([6.4, 1.6, 800, 5.9, 1.8, 700]) },
          { label: t('Baterías (h)', 'Bateries (h)', 'Batteries (h)'), apply: pres2([31.5, 4, 60, 29.4, 3.5, 50]) },
          { label: t('Trayecto (min)', 'Trajecte (min)', 'Commute (min)'), apply: pres2([22, 6, 40, 27, 7, 45]) }] }
      ]),
      function (v) {
        var o = datosDos(v), d = Math.max(2, cifras(o.E) + 1), lo = o.d - o.E, hi = o.d + o.E;
        var h = pasos([
          K('\\bar x_1-\\bar x_2=' + k(o.x1, 4) + '-' + k(o.x2, 4) + '=' + k(o.d, 4)),
          t('Error típico: ', 'Error típic: ', 'Standard error: ') + K('\\sqrt{\\dfrac{\\sigma_1^2}{n_1}+\\dfrac{\\sigma_2^2}{n_2}}=\\sqrt{\\dfrac{' + k(o.s1, 4) + '^2}{' + o.n1 + '}+\\dfrac{' + k(o.s2, 4) + '^2}{' + o.n2 + '}}' + ig(o.et, Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(o.et) || 1))))) + sig(o.et)),
          t('Error máximo: ', 'Error màxim: ', 'Maximum error: ') + K('E=' + k(o.z, 3) + '\\cdot ' + sig(o.et) + '' + ig(o.E, d) + k(o.E, d)),
          t('Intervalo: ', 'Interval: ', 'Interval: ') + K(parT(lo, hi, d))
        ]);
        h += resultado(par(lo, hi, d), t('intervalo para μ1 − μ2 al ', 'interval per a μ1 − μ2 al ', 'interval for μ1 − μ2 at ') + enPct(o.conf));
        var m = Math.max(o.E, Math.abs(o.d)) * 1.5;
        h += recta({ items: [{ lo: lo, hi: hi, l: par(lo, hi, d), color: lo > 0 ? COLN[0] : hi < 0 ? COLN[2] : COL.naranja }],
          refs: [{ x: 0, l: '0', color: COL.rojo }], x0: Math.min(-0.25 * m, o.d - m), x1: Math.max(0.25 * m, o.d + m) });
        if (lo > 0) h += bien('<b>' + t('Caso A.', 'Cas A.', 'Case A.') + '</b> ' + t('Todo el intervalo es positivo: con esta confianza, la media del grupo 1 es mayor que la del grupo 2.', 'Tot l’interval és positiu: amb aquesta confiança, la mitjana del grup 1 és més gran que la del grup 2.', 'The whole interval is positive: at this confidence level, the mean of group 1 is greater than that of group 2.'));
        else if (hi < 0) h += bien('<b>' + t('Caso C.', 'Cas C.', 'Case C.') + '</b> ' + t('Todo el intervalo es negativo: con esta confianza, la media del grupo 1 es menor que la del grupo 2.', 'Tot l’interval és negatiu: amb aquesta confiança, la mitjana del grup 1 és més petita que la del grup 2.', 'The whole interval is negative: at this confidence level, the mean of group 1 is less than that of group 2.'));
        else h += aviso('<b>' + t('Caso B.', 'Cas B.', 'Case B.') + '</b> ' + t('El intervalo contiene el 0: no hay evidencia suficiente de que las medias sean distintas. Eso no demuestra que sean iguales.', 'L’interval conté el 0: no hi ha prou evidència que les mitjanes siguin diferents. Això no demostra que siguin iguals.', 'The interval contains 0: there is not enough evidence that the means differ. That does not prove they are equal.'));
        if (o.n1 <= 30 || o.n2 <= 30) h += aviso(t('Con alguna muestra de 30 o menos, las dos poblaciones tienen que ser normales y las σ, conocidas.', 'Amb alguna mostra de 30 o menys, les dues poblacions han de ser normals i les σ, conegudes.', 'With a sample of 30 or fewer, both populations must be normal and the σ known.'));
        return h;
      });
  };

  R.solapamiento = function (node) {
    shell(node, t('¿Comparar dos intervalos o uno?', 'Comparar dos intervals o un?', 'Compare two intervals or one?'),
      t('Arriba, un intervalo para cada grupo. Abajo, el intervalo de la diferencia, que es el que hay que mirar.',
        'A dalt, un interval per a cada grup. A baix, l’interval de la diferència, que és el que s’ha de mirar.',
        'Top: one interval for each group. Bottom: the interval for the difference, which is the one to look at.'),
      camposDos([252, 18, 60, 244, 20, 60].map(String)).concat([
        { type: 'presets', list: [
          { label: t('Se solapan y hay diferencia', 'Se superposen i hi ha diferència', 'Overlap, yet different'), apply: pres2([252, 18, 60, 244, 20, 60]) },
          { label: t('Se solapan y no', 'Se superposen i no', 'Overlap, no difference'), apply: pres2([248, 18, 60, 244, 20, 60]) },
          { label: t('No se solapan', 'No se superposen', 'No overlap'), apply: pres2([258, 18, 60, 244, 20, 60]) }] }
      ]),
      function (v) {
        var o = datosDos(v), E1 = o.z * o.s1 / Math.sqrt(o.n1), E2 = o.z * o.s2 / Math.sqrt(o.n2);
        var d = Math.max(2, cifras(o.E) + 1), lo = o.d - o.E, hi = o.d + o.E;
        var h = recta({ items: [
          { lo: o.x1 - E1, hi: o.x1 + E1, color: COLN[1], l: t('Grupo 1: ', 'Grup 1: ', 'Group 1: ') + par(o.x1 - E1, o.x1 + E1, d) },
          { lo: o.x2 - E2, hi: o.x2 + E2, color: COLN[2], l: t('Grupo 2: ', 'Grup 2: ', 'Group 2: ') + par(o.x2 - E2, o.x2 + E2, d) }] });
        var m = Math.max(o.E, Math.abs(o.d)) * 1.5;
        h += recta({ items: [{ lo: lo, hi: hi, color: COL.naranja, l: 'μ1 − μ2: ' + par(lo, hi, d) }], refs: [{ x: 0, l: '0', color: COL.rojo }],
          x0: Math.min(-0.25 * m, o.d - m), x1: Math.max(0.25 * m, o.d + m) });
        var solapan = Math.max(o.x1 - E1, o.x2 - E2) <= Math.min(o.x1 + E1, o.x2 + E2), cero = lo <= 0 && hi >= 0;
        h += tabla([t('Pregunta', 'Pregunta', 'Question'), t('Respuesta', 'Resposta', 'Answer')], [
          [t('¿Se solapan los dos intervalos?', 'Se superposen els dos intervals?', 'Do the two intervals overlap?'), solapan ? t('Sí', 'Sí', 'Yes') : t('No', 'No', 'No')],
          [t('¿Contiene el 0 el intervalo de la diferencia?', 'L’interval de la diferència conté el 0?', 'Does the difference interval contain 0?'), cero ? t('Sí', 'Sí', 'Yes') : t('No', 'No', 'No')]]);
        h += KD('E_1+E_2' + ig(E1 + E2, d) + k(E1 + E2, d) + '\\qquad\\text{' + t('frente a', 'davant de', 'versus') + '}\\qquad E' + ig(o.E, d) + k(o.E, d));
        h += (solapan && !cero)
          ? aviso(t('Mirando el solapamiento dirías que no hay diferencia, y te equivocarías: el intervalo de la diferencia no contiene el 0.', 'Mirant la superposició diries que no hi ha diferència, i t’equivocaries: l’interval de la diferència no conté el 0.', 'Looking at the overlap you would say there is no difference, and you would be wrong: the difference interval does not contain 0.'))
          : nota(t('La conclusión se toma siempre con el intervalo de la diferencia.', 'La conclusió es treu sempre amb l’interval de la diferència.', 'The conclusion is always drawn from the difference interval.'));
        return h;
      });
  };

  R.tamDiferencia = function (node) {
    shell(node, t('Tamaño de cada muestra', 'Mida de cada mostra', 'Size of each sample'),
      t('Con dos muestras del mismo tamaño $n$: ¿cuánto debe valer para que el error de la diferencia no pase de $E$?',
        'Amb dues mostres de la mateixa mida $n$: quant ha de valer perquè l’error de la diferència no passi de $E$?',
        'With two samples of the same size $n$: how large must it be so that the error of the difference does not exceed $E$?'),
      [ { id: 's1', label: '$\\sigma_1$', value: '1.6' }, { id: 's2', label: '$\\sigma_2$', value: '1.8' },
        { id: 'e', label: t('Error máximo, $E$', 'Error màxim, $E$', 'Maximum error, $E$'), value: '0.3' }, campoNivel('0.95') ],
      function (v) {
        var s1 = positivo(v.s1, 'σ1'), s2 = positivo(v.s2, 'σ2'), e = positivo(v.e, 'E'), z = zNivel(Number(v.niv));
        var lim = z * z * (s1 * s1 + s2 * s2) / (e * e);
        if (lim > 1e9) throw Error(t('El tamaño sale desorbitado: revisa los datos.', 'La mida surt desorbitada: revisa les dades.', 'The size is huge: check the data.'));
        var n = Math.max(1, Math.ceil(lim - 1e-9));
        return KD('n\\ge\\dfrac{z_{\\alpha/2}^2\\left(\\sigma_1^2+\\sigma_2^2\\right)}{E^2}=\\dfrac{' + k(z, 3) + '^2\\left(' + k(s1, 4) + '^2+' + k(s2, 4) + '^2\\right)}{' + k(e, 4) + '^2}' + ig(lim, 2) + k(lim, 2)) +
          resultado(String(n), t('individuos en cada muestra', 'individus a cada mostra', 'individuals in each sample'));
      });
  };

  /* ==================================================================
     7.9 · repaso: qué fórmula, entrenador y mapa
     ================================================================== */
  R.queFormula = function (node) {
    quiz(node, t('¿Qué fórmula toca?', 'Quina fórmula toca?', 'Which formula is it?'),
      t('Lee el enunciado y decide antes de calcular.', 'Llegeix l’enunciat i decideix abans de calcular.', 'Read the question and decide before calculating.'),
      [t('Media, σ conocida', 'Mitjana, σ coneguda', 'Mean, σ known'), t('Media, σ de la muestra', 'Mitjana, σ de la mostra', 'Mean, sample σ'),
       t('Proporción', 'Proporció', 'Proportion'), t('Diferencia de medias', 'Diferència de mitjanes', 'Difference of means'), t('Tamaño de muestra', 'Mida de la mostra', 'Sample size')],
      [
        { q: t('De 700 hogares, 203 tienen bomba de calor. Estima qué parte de todos los hogares la tiene.', 'De 700 llars, 203 tenen bomba de calor. Estima quina part de totes les llars en té.', '203 out of 700 homes have a heat pump. Estimate the share of all homes that have one.'),
          ok: 2, por: t('Cada hogar es un sí o un no: se estima una proporción.', 'Cada llar és un sí o un no: s’estima una proporció.', 'Each home is a yes or a no: a proportion is estimated.') },
        { q: t('La desviación típica de la población es 6 g. Se pesan 90 piezas y la media es 152 g.', 'La desviació típica de la població és 6 g. Es pesen 90 peces i la mitjana és 152 g.', 'The population standard deviation is 6 g. 90 items are weighed and the mean is 152 g.'),
          ok: 0, por: t('σ es de la población: se divide entre √n.', 'σ és de la població: es divideix entre √n.', 'σ belongs to the population: divide by √n.') },
        { q: t('En 65 llamadas, la media es 4,2 min y la desviación típica <b>de esas llamadas</b>, 1,6 min.', 'En 65 trucades, la mitjana és 4,2 min i la desviació típica <b>d’aquestes trucades</b>, 1,6 min.', 'In 65 calls the mean is 4.2 min and the standard deviation <b>of those calls</b> is 1.6 min.'),
          ok: 1, por: t('La desviación es de la muestra: se divide entre √(n − 1).', 'La desviació és de la mostra: es divideix entre √(n − 1).', 'The deviation is from the sample: divide by √(n − 1).') },
        { q: t('¿Cuántas personas hay que entrevistar para que el error no pase de 2 puntos?', 'Quantes persones cal entrevistar perquè l’error no passi de 2 punts?', 'How many people must be interviewed so the error does not exceed 2 points?'),
          ok: 4, por: t('Se pide n: se despeja de la fórmula del error.', 'Es demana n: s’aïlla de la fórmula de l’error.', 'n is asked for: solve the error formula for it.') },
        { q: t('Se comparan los minutos de sueño de 100 jóvenes que usan el móvil en la cama y 90 que no.', 'Es comparen els minuts de son de 100 joves que fan servir el mòbil al llit i 90 que no.', 'Sleep minutes of 100 young people who use phones in bed are compared with 90 who do not.'),
          ok: 3, por: t('Dos grupos independientes y una variable cuantitativa.', 'Dos grups independents i una variable quantitativa.', 'Two independent groups and a quantitative variable.') },
        { q: t('El 18 % de 450 clientes paga en efectivo. Da un intervalo al 95 %.', 'El 18 % de 450 clients paga en efectiu. Dona un interval al 95 %.', '18% of 450 customers pay in cash. Give a 95% interval.'),
          ok: 2, por: t('El dato es un porcentaje de casos.', 'La dada és un percentatge de casos.', 'The figure is a percentage of cases.') },
        { q: t('Se conoce σ = 30 h. ¿Cuántas lámparas hay que ensayar para que el error sea menor que 5 h?', 'Es coneix σ = 30 h. Quantes làmpades cal assajar perquè l’error sigui menor que 5 h?', 'σ = 30 h is known. How many lamps must be tested so the error is below 5 h?'),
          ok: 4, por: t('Otra vez se pide n.', 'Un altre cop es demana n.', 'Again n is asked for.') }
      ]);
  };

  R.entrenadorPAU7 = function (node) {
    function elige(r, L) { return L[Math.floor(r() * L.length)]; }
    function entre(r, a, b) { return a + Math.floor(r() * (b - a + 1)); }
    var NIV = [0.9, 0.95, 0.99];
    var lbl = function (c) { return nu(100 * c, 1) + PCT; };
    var GEN = {
      media: function (r) {
        var C = elige(r, [
          [48, 'min', 9, t('el tiempo diario de lectura', 'el temps diari de lectura', 'daily reading time')],
          [240, 'g', 15, t('el peso de un aguacate de una cooperativa', 'el pes d’un alvocat d’una cooperativa', 'the weight of an avocado from a cooperative')],
          [12, 'km', 4, t('la distancia al centro de trabajo', 'la distància al centre de treball', 'the distance to work')]]);
        var n = elige(r, [64, 81, 100, 144, 225]), s = C[2], xm = C[0] + entre(r, -3, 3), c = elige(r, NIV), z = zNivel(c), et = s / Math.sqrt(n), E = z * et, d = Math.max(2, cifras(E) + 1);
        return { enun: t('La desviación típica de ' + C[3] + ' es ' + s + ' ' + C[1] + '. En una muestra aleatoria de ' + n + ' casos la media es ' + xm + ' ' + C[1] + '. Halla el intervalo de confianza al ' + lbl(c) + ' para la media.',
                         'La desviació típica de ' + C[3] + ' és ' + s + ' ' + C[1] + '. En una mostra aleatòria de ' + n + ' casos la mitjana és ' + xm + ' ' + C[1] + '. Troba l’interval de confiança al ' + lbl(c) + ' per a la mitjana.',
                         'The standard deviation of ' + C[3] + ' is ' + s + ' ' + C[1] + '. In a random sample of ' + n + ' cases the mean is ' + xm + ' ' + C[1] + '. Find the ' + lbl(c) + ' confidence interval for the mean.'),
          pas: [K('z_{\\alpha/2}=' + k(z, 3)), K('E=' + k(z, 3) + '\\cdot\\dfrac{' + s + '}{\\sqrt{' + n + '}}' + ig(E, d) + k(E, d)), K('IC=' + parT(xm - E, xm + E, d))],
          res: par(xm - E, xm + E, d), lab: t('intervalo', 'interval', 'interval') };
      },
      prop: function (r) {
        var n = elige(r, [200, 300, 400, 500, 800]), x = Math.round(n * elige(r, [0.15, 0.2, 0.35, 0.45, 0.6, 0.72])) + entre(r, -6, 6), c = elige(r, NIV), z = zNivel(c);
        var p = x / n, et = Math.sqrt(p * (1 - p) / n), E = z * et;
        var que = elige(r, [t('usan transporte público', 'fan servir el transport públic', 'use public transport'), t('tienen huerto en casa', 'tenen hort a casa', 'grow vegetables at home'), t('tocan un instrumento', 'toquen un instrument', 'play an instrument')]);
        return { enun: t('De ' + n + ' personas elegidas al azar, ' + x + ' declaran que ' + que + '. Halla el intervalo de confianza al ' + lbl(c) + ' para la proporción.',
                         'De ' + n + ' persones triades a l’atzar, ' + x + ' declaren que ' + que + '. Troba l’interval de confiança al ' + lbl(c) + ' per a la proporció.',
                         'Out of ' + n + ' people chosen at random, ' + x + ' say they ' + que + '. Find the ' + lbl(c) + ' confidence interval for the proportion.'),
          pas: [K('\\hat p=\\dfrac{' + x + '}{' + n + '}' + ig(p, 4) + k(p, 4)), t('Condiciones: ', 'Condicions: ', 'Conditions: ') + K('n\\hat p=' + x + '>5,\\ n\\hat q=' + (n - x) + '>5'),
                K('E=' + k(z, 3) + '\\sqrt{\\dfrac{' + k(p, 4) + '\\cdot ' + k(1 - p, 4) + '}{' + n + '}}' + ig(E, 4) + k(E, 4)), K('IC=' + parT(p - E, p + E, 4))],
          res: par(p - E, p + E, 4), lab: t('intervalo', 'interval', 'interval') };
      },
      tmed: function (r) {
        var s = elige(r, [5, 8, 12, 14, 20, 25]), e = elige(r, [0.5, 1, 1.5, 2, 3]), c = elige(r, NIV), z = zNivel(c), lim = Math.pow(z * s / e, 2), n = Math.ceil(lim - 1e-9);
        return { enun: t('Una variable tiene σ = ' + s + '. ¿Qué tamaño mínimo de muestra garantiza un error máximo de ' + nu(e, 2) + ' al ' + lbl(c) + '?',
                         'Una variable té σ = ' + s + '. Quina mida mínima de mostra garanteix un error màxim de ' + nu(e, 2) + ' al ' + lbl(c) + '?',
                         'A variable has σ = ' + s + '. What minimum sample size guarantees a maximum error of ' + nu(e, 2) + ' at ' + lbl(c) + '?'),
          pas: [K('z_{\\alpha/2}=' + k(z, 3)), K('n\\ge\\left(\\dfrac{' + k(z, 3) + '\\cdot ' + s + '}{' + k(e, 2) + '}\\right)^2' + ig(lim, 2) + k(lim, 2)), t('Se redondea hacia arriba.', 'S’arrodoneix cap amunt.', 'Round up.')],
          res: String(n), lab: t('tamaño mínimo', 'mida mínima', 'minimum size') };
      },
      tpro: function (r) {
        var e = elige(r, [0.02, 0.03, 0.04, 0.05]), c = elige(r, NIV), z = zNivel(c), p = elige(r, [0.5, 0.1, 0.2, 0.3]), lim = z * z * p * (1 - p) / (e * e), n = Math.ceil(lim - 1e-9);
        var prev = p === 0.5 ? t('No hay ninguna estimación previa.', 'No hi ha cap estimació prèvia.', 'There is no previous estimate.')
          : t('Un estudio previo dio una proporción de ' + nu(p, 2) + '.', 'Un estudi previ va donar una proporció de ' + nu(p, 2) + '.', 'A previous study gave a proportion of ' + nu(p, 2) + '.');
        return { enun: t('Se quiere estimar una proporción con un error máximo de ' + nu(100 * e, 0) + ' puntos y una confianza del ' + lbl(c) + '. ', 'Es vol estimar una proporció amb un error màxim de ' + nu(100 * e, 0) + ' punts i una confiança del ' + lbl(c) + '. ', 'A proportion is to be estimated with a maximum error of ' + nu(100 * e, 0) + ' points and ' + lbl(c) + ' confidence. ') + prev + ' ' + t('¿Cuál es el tamaño mínimo?', 'Quina és la mida mínima?', 'What is the minimum size?'),
          pas: [K('z_{\\alpha/2}=' + k(z, 3)), K('n\\ge\\dfrac{' + k(z, 3) + '^2\\cdot ' + k(p, 2) + '\\cdot ' + k(1 - p, 2) + '}{' + k(e, 2) + '^2}' + ig(lim, 2) + k(lim, 2)), t('Se redondea hacia arriba.', 'S’arrodoneix cap amunt.', 'Round up.')],
          res: String(n), lab: t('tamaño mínimo', 'mida mínima', 'minimum size') };
      },
      dif: function (r) {
        var x2 = elige(r, [52, 60, 74, 88]), x1 = x2 + entre(r, 1, 6), s1 = elige(r, [6, 8, 9]), s2 = elige(r, [7, 10, 11]), n1 = elige(r, [50, 64, 100]), n2 = elige(r, [45, 60, 80]), c = elige(r, [0.95, 0.99]), z = zNivel(c);
        var d = x1 - x2, et = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2), E = z * et, lo = d - E, hi = d + E;
        var concl = lo > 0 ? t('El intervalo no contiene el 0: la media del primer grupo es mayor.', 'L’interval no conté el 0: la mitjana del primer grup és més gran.', 'The interval does not contain 0: the mean of the first group is greater.')
          : t('El intervalo contiene el 0: no se puede afirmar que las medias difieran.', 'L’interval conté el 0: no es pot afirmar que les mitjanes difereixin.', 'The interval contains 0: it cannot be claimed that the means differ.');
        return { enun: t('Dos grupos: media ' + x1 + ', σ = ' + s1 + ', n = ' + n1 + '; y media ' + x2 + ', σ = ' + s2 + ', n = ' + n2 + '. Halla el intervalo al ' + lbl(c) + ' para la diferencia de medias y concluye.',
                         'Dos grups: mitjana ' + x1 + ', σ = ' + s1 + ', n = ' + n1 + '; i mitjana ' + x2 + ', σ = ' + s2 + ', n = ' + n2 + '. Troba l’interval al ' + lbl(c) + ' per a la diferència de mitjanes i conclou.',
                         'Two groups: mean ' + x1 + ', σ = ' + s1 + ', n = ' + n1 + '; and mean ' + x2 + ', σ = ' + s2 + ', n = ' + n2 + '. Find the ' + lbl(c) + ' interval for the difference of means and draw a conclusion.'),
          pas: [K('\\bar x_1-\\bar x_2=' + d), K('E=' + k(z, 3) + '\\sqrt{\\dfrac{' + s1 + '^2}{' + n1 + '}+\\dfrac{' + s2 + '^2}{' + n2 + '}}' + ig(E, 2) + k(E, 2)), K('IC=' + parT(lo, hi, 2)), concl],
          res: par(lo, hi, 2), lab: t('intervalo', 'interval', 'interval') };
      },
      niv: function (r) {
        var n = elige(r, [64, 100, 144, 225]), s = elige(r, [6, 10, 12, 20]), z = elige(r, [1.25, 1.5, 1.75, 2, 2.2, 2.4]);
        var E = red(z * s / Math.sqrt(n), 4), xm = elige(r, [50, 80, 120, 200]), p = tabZ(z), conf = red(2 * p - 1, 4);
        return { enun: t('Con σ = ' + s + ' y una muestra de ' + n + ' datos se ha dado el intervalo ' + par(xm - E, xm + E, 4) + '. ¿Con qué nivel de confianza?',
                         'Amb σ = ' + s + ' i una mostra de ' + n + ' dades s’ha donat l’interval ' + par(xm - E, xm + E, 4) + '. Amb quin nivell de confiança?',
                         'With σ = ' + s + ' and a sample of ' + n + ' values the interval ' + par(xm - E, xm + E, 4) + ' was given. At what confidence level?'),
          pas: [K('E=\\dfrac{b-a}{2}=' + k(E, 4)), K('z_{\\alpha/2}=\\dfrac{E\\sqrt n}{\\sigma}' + ig(z, 2) + k(z, 2)), K('1-\\alpha=2\\cdot ' + kf(p, 4) + '-1=' + k(conf, 4))],
          res: enPct(conf), lab: t('nivel de confianza', 'nivell de confiança', 'confidence level') };
      }
    };
    var TIP = Object.keys(GEN);
    shell(node, t('Entrenador de problemas', 'Entrenador de problemes', 'Problem trainer'),
      t('Resuelve el problema en el cuaderno y despliega la solución para comprobarlo.',
        'Resol el problema a la llibreta i desplega la solució per comprovar-lo.',
        'Solve the problem on paper and open the solution to check it.'),
      [
        { id: 'tipo', label: t('Tipo de problema', 'Tipus de problema', 'Type of problem'), type: 'select', value: 'azar', options: [
          { value: 'azar', label: t('Cualquiera', 'Qualsevol', 'Any') }, { value: 'media', label: t('Intervalo para la media', 'Interval per a la mitjana', 'Interval for the mean') },
          { value: 'prop', label: t('Intervalo para la proporción', 'Interval per a la proporció', 'Interval for a proportion') }, { value: 'tmed', label: t('Tamaño (media)', 'Mida (mitjana)', 'Size (mean)') },
          { value: 'tpro', label: t('Tamaño (proporción)', 'Mida (proporció)', 'Size (proportion)') }, { value: 'dif', label: t('Diferencia de medias', 'Diferència de mitjanes', 'Difference of means') },
          { value: 'niv', label: t('Nivel de confianza', 'Nivell de confiança', 'Confidence level') }] },
        { type: 'boton', label: t('Nuevo problema', 'Nou problema', 'New problem'), onClick: function (c, ex) { ex.i = (ex.i || 0) + 1; ex.ver = false; } },
        { type: 'boton', label: t('Ver u ocultar la solución', 'Veure o amagar la solució', 'Show or hide the solution'), onClick: function (c, ex) { ex.ver = !ex.ver; } }
      ],
      function (v, ctl, ex) {
        var i = ex.i || 0;
        if (ex.ant !== v.tipo) { ex.ant = v.tipo; ex.ver = false; }
        var r = azar(7901 + 97 * i), tipo = v.tipo === 'azar' ? TIP[Math.floor(r() * TIP.length)] : v.tipo;
        var P = GEN[tipo](r);
        var h = tarjeta(t('Problema ', 'Problema ', 'Problem ') + (i + 1), '<p>' + P.enun + '</p>');
        if (ex.ver) h += pasos(P.pas) + resultado(P.res, P.lab);
        return h;
      });
  };

  R.mapaTema7 = function (node) {
    var M = [
      { id: '7.1', pag: '01-estimacion-puntual', col: '#1a6fc4',
        tit: t('Estimación puntual', 'Estimació puntual', 'Point estimation'),
        preg: t('¿Qué número único doy como estimación?', 'Quin número únic dono com a estimació?', 'Which single number do I give as an estimate?'),
        idea: t('La media y la proporción de la muestra estiman las de la población.', 'La mitjana i la proporció de la mostra estimen les de la població.', 'The sample mean and proportion estimate those of the population.'),
        form: '\\hat\\mu=\\bar x\\qquad \\hat p=\\tfrac{\\text{x}}{n}',
        ej: t('12 alumnos: media 24 min de deberes.', '12 alumnes: mitjana de 24 min de deures.', '12 pupils: mean homework time 24 min.') },
      { id: '7.2', pag: '02-propiedades-estimadores', col: '#00796b',
        tit: t('Buenos estimadores', 'Bons estimadors', 'Good estimators'),
        preg: t('¿Por qué la media y no otra cosa?', 'Per què la mitjana i no una altra cosa?', 'Why the mean and not something else?'),
        idea: t('Centrado, eficiente y consistente.', 'Centrat, eficient i consistent.', 'Unbiased, efficient and consistent.'),
        form: 'E(\\bar X)=\\mu\\qquad E(s^2)=\\sigma^2',
        ej: t('Con 1, 2, 3 y muestras de 2, la varianza muestral promedia la mitad de σ².', 'Amb 1, 2, 3 i mostres de 2, la variància mostral és de mitjana la meitat de σ².', 'With 1, 2, 3 and samples of 2, the sample variance averages half of σ².') },
      { id: '7.3', pag: '03-intervalo-confianza', col: '#e07b00',
        tit: t('Intervalo de confianza', 'Interval de confiança', 'Confidence interval'),
        preg: t('¿Qué margen acompaña a la estimación?', 'Quin marge acompanya l’estimació?', 'What margin goes with the estimate?'),
        idea: t('Estimación ± valor crítico por error típico.', 'Estimació ± valor crític per error típic.', 'Estimate ± critical value times standard error.'),
        form: 'E=z_{\\alpha/2}\\cdot\\text{ET}',
        ej: t('90 %, 95 %, 99 %: z = 1,645; 1,96; 2,575.', '90 %, 95 %, 99 %: z = 1,645; 1,96; 2,575.', '90%, 95%, 99%: z = 1.645, 1.96, 2.575.') },
      { id: '7.4', pag: '04-intervalo-media', col: '#8e24aa',
        tit: t('Intervalo para la media', 'Interval per a la mitjana', 'Interval for the mean'),
        preg: t('¿Entre qué valores está μ?', 'Entre quins valors és μ?', 'Between which values is μ?'),
        idea: t('Con σ de la población se divide entre √n; con la de la muestra, entre √(n − 1).', 'Amb σ de la població es divideix entre √n; amb la de la mostra, entre √(n − 1).', 'With the population σ divide by √n; with the sample one, by √(n − 1).'),
        form: '\\bar x\\pm z_{\\alpha/2}\\tfrac{\\sigma}{\\sqrt n}',
        ej: t('144 trayectos: (30,04; 33,96) al 95 %.', '144 trajectes: (30,04; 33,96) al 95 %.', '144 commutes: (30.04; 33.96) at 95%.') },
      { id: '7.5', pag: '05-error-tamano-muestra', col: '#c0392b',
        tit: t('Error y tamaño', 'Error i mida', 'Error and size'),
        preg: t('¿Cuántos datos necesito?', 'Quantes dades necessito?', 'How much data do I need?'),
        idea: t('Se despeja n de la fórmula del error y se redondea hacia arriba.', 'S’aïlla n de la fórmula de l’error i s’arrodoneix cap amunt.', 'Solve the error formula for n and round up.'),
        form: 'n\\ge\\left(\\tfrac{z_{\\alpha/2}\\,\\sigma}{E}\\right)^2',
        ej: t('σ = 12 y E = 3 al 95 %: n = 62.', 'σ = 12 i E = 3 al 95 %: n = 62.', 'σ = 12 and E = 3 at 95%: n = 62.') },
      { id: '7.6', pag: '06-intervalo-proporcion', col: '#5d4037',
        tit: t('Intervalo para la proporción', 'Interval per a la proporció', 'Interval for a proportion'),
        caja: t('IC proporción', 'IC proporció', 'CI proportion'),
        preg: t('¿Qué porcentaje hay en la población?', 'Quin percentatge hi ha a la població?', 'What percentage is there in the population?'),
        idea: t('Igual que la media, cambiando el error típico.', 'Igual que la mitjana, canviant l’error típic.', 'Like the mean, with a different standard error.'),
        form: '\\hat p\\pm z_{\\alpha/2}\\sqrt{\\tfrac{\\hat p\\hat q}{n}}',
        ej: t('84 de 350 al 95 %: entre 19,53 % y 28,47 %.', '84 de 350 al 95 %: entre 19,53 % i 28,47 %.', '84 out of 350 at 95%: between 19.53% and 28.47%.') },
      { id: '7.7', pag: '07-tamano-proporcion', col: '#37474f',
        tit: t('Tamaño para una proporción', 'Mida per a una proporció', 'Size for a proportion'),
        caja: t('Tamaño (p)', 'Mida (p)', 'Size (p)'),
        preg: t('¿A cuántas personas encuesto?', 'A quantes persones enquesto?', 'How many people do I survey?'),
        idea: t('Sin estimación previa se usa p = 0,5.', 'Sense estimació prèvia es fa servir p = 0,5.', 'With no previous estimate use p = 0.5.'),
        form: 'n\\ge\\tfrac{z_{\\alpha/2}^2\\,\\hat p\\hat q}{E^2}',
        ej: t('±3 puntos al 95 %: 1068 personas.', '±3 punts al 95 %: 1068 persones.', '±3 points at 95%: 1068 people.') },
      { id: '7.8', pag: '08-diferencia-medias', col: '#1565c0',
        tit: t('Diferencia de medias', 'Diferència de mitjanes', 'Difference of means'),
        preg: t('¿Son distintos dos grupos?', 'Són diferents dos grups?', 'Are two groups different?'),
        idea: t('Se mira si el intervalo de la diferencia contiene el 0.', 'Es mira si l’interval de la diferència conté el 0.', 'Check whether the difference interval contains 0.'),
        form: '(\\bar x_1-\\bar x_2)\\pm z_{\\alpha/2}\\sqrt{\\tfrac{\\sigma_1^2}{n_1}+\\tfrac{\\sigma_2^2}{n_2}}',
        ej: t('252 frente a 244: (1,19; 14,81), hay diferencia.', '252 davant de 244: (1,19; 14,81), hi ha diferència.', '252 versus 244: (1.19; 14.81), they differ.') }
    ];
    var ap = t('Apartado', 'Apartat', 'Section');

    function lineas(txt, max) {
      var pal = txt.split(' '), l1 = '', l2 = '';
      pal.forEach(function (w) {
        if (!l2 && (!l1 || (l1 + ' ' + w).trim().length <= max)) l1 = (l1 + ' ' + w).trim();
        else l2 = (l2 + ' ' + w).trim();
      });
      return [l1, l2];
    }
    function mapa(sel) {
      var W = S.ancho(), nc = W >= 660 ? 4 : W >= 420 ? 3 : 2, hueco = W < 340 ? 12 : 18, bh = 92, paso = bh + 18;
      var bw = (W - 8 - hueco * (nc - 1)) / nc, filas = Math.ceil(M.length / nc), H = filas * paso + 6, g = '';
      var tam = bw >= 170 ? 16 : bw >= 130 ? 14 : 13, max = Math.min(19, Math.floor(bw / (tam * 0.52)));
      M.forEach(function (m, i) {
        var fila = Math.floor(i / nc), col = i % nc;
        var enFila = fila === filas - 1 ? M.length - nc * fila : nc;
        var x = 4 + col * (bw + hueco) + (nc - enFila) * (bw + hueco) / 2, y = 8 + fila * paso;
        var on = i === sel, l = lineas(m.caja || m.tit, max);
        g += '<g data-bloque="' + i + '" style="cursor:pointer">' +
          '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="12" fill="' + (on ? m.col : '#f4f7f9') + '" stroke="' + m.col + '" stroke-width="' + (on ? 4 : 2) + '"/>' +
          sx(x + bw / 2, y + 30, m.id, { size: 21, weight: 700, fill: on ? '#fff' : m.col }) +
          sx(x + bw / 2, y + 56, l[0], { size: tam, weight: 600, fill: on ? '#fff' : COL.texto }) +
          (l[1] ? sx(x + bw / 2, y + 76, l[1], { size: tam, weight: 600, fill: on ? '#fff' : COL.texto }) : '') + '</g>';
        if (col < enFila - 1) g += sl(x + bw, y + bh / 2, x + bw + hueco, y + bh / 2, COL.eje, 2.4);
      });
      return figura(g, W, H, t('Mapa del tema', 'Mapa del tema', 'Topic map'),
        t('Pulsa un bloque o elígelo en el selector.', 'Prem un bloc o tria’l al selector.', 'Click a block or choose it from the menu.'));
    }

    var api = shell(node, t('Mapa del tema', 'Mapa del tema', 'Topic map'),
      t('Cada apartado responde a una pregunta y aporta una herramienta.',
        'Cada apartat respon una pregunta i aporta una eina.',
        'Each section answers one question and gives you one tool.'),
      [ { id: 'ap', label: ap, type: 'select', value: '0', options: M.map(function (m, i) { return { value: String(i), label: m.id + ' · ' + m.tit }; }) } ],
      function (v) {
        var i = Number(v.ap), m = M[i];
        return mapa(i) +
          tarjeta(ap + ' ' + m.id + ' · ' + m.tit,
            '<p><b>' + t('Pregunta que responde:', 'Pregunta que respon:', 'Question it answers:') + '</b> ' + m.preg + '</p>' +
            '<p>' + m.idea + '</p>' + KD(m.form) +
            '<p><b>' + t('Ejemplo:', 'Exemple:', 'Example:') + '</b> ' + m.ej + '</p>' +
            '<p><a href="' + m.pag + '.html">' + t('Ir al apartado ', 'Ves a l’apartat ', 'Go to section ') + m.id + '</a></p>') +
          tabla([ap, t('Pregunta', 'Pregunta', 'Question')], M.map(function (x, j) {
            return { celdas: [x.id + ' · ' + x.tit, x.preg], clase: j === i ? 'ap-hi' : '' };
          }));
      });
    api.out.addEventListener('click', function (ev) {
      var g = ev.target.closest('[data-bloque]');
      if (!g) return;
      api.ctl.ap.value = g.getAttribute('data-bloque');
      api.run();
    });
  };
})();
