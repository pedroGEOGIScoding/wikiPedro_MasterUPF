/* =====================================================================
   est4-applets-a.js · Tema 4 Probabilidad (parte 1) · 2.º Bachillerato
   Módulo A — Apartados 4.1 (azar y frecuencias), 4.2 (espacio muestral)
   y 4.3 (sucesos aleatorios)

   Depende de window.EST4 (est4-applets.js), que debe cargarse antes.

   Applets registrados aquí (17):
     4.1  deterministaAzar · clasificador · frecuencias · falacia
     4.2  espacioMuestral · arbolMuestral · tablaDoble · cuentaMuestral
          dalembert · tresMonedas · devolucion
     4.3  tiposSuceso · vennTipos · relaciones · partesE
          trampaElemental · traductor

   Todas las probabilidades se calculan con las fracciones exactas del
   núcleo (frac, fSuma, fProd): nunca se acumula coma flotante.
   JavaScript plano (ES5), gráficos SVG propios, sin dependencias.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST4;
  if (!S) { console.error('est4-applets-a.js: missing est4-applets.js kernel'); return; }
  var R = S.registry;

  /* Atajos a la API del núcleo */
  var K = S.K, KD = S.KD, esc = S.esc, nc = S.nc, kf = S.kf;
  var frac = S.frac, fSuma = S.fSuma, fResta = S.fResta, fProd = S.fProd,
      fVal = S.fVal, fIgual = S.fIgual, fracTex = S.fracTex, fracTxt = S.fracTxt,
      fracFull = S.fracFull;
  var shell = S.shell, tabla = S.tabla, fichas = S.fichas, nota = S.nota,
      aviso = S.aviso, bien = S.bien, kvs = S.kvs, resultado = S.resultado,
      tarjeta = S.tarjeta, insignia = S.insignia;
  var venn = S.venn, arbol = S.arbol, COL = S.COL, svgWrap = S.svgWrap,
      txt = S.txt, line = S.line, rect = S.rect, circle = S.circle,
      leyenda = S.leyenda;
  var conjunto = S.conjunto, lista = S.lista, entero = S.entero;
  var U = S.U, I = S.I, D = S.D, Co = S.Co, subset = S.subset, igual = S.igual,
      setTxt = S.setTxt, setTex = S.setTex, partes = S.partes;
  var C = S.C, V = S.V, VR = S.VR, fact = S.fact, bigTxt = S.bigTxt, bigTex = S.bigTex;
  var rng = S.rng;

  /* ------------------------------------------------------------------
     Utilidades locales del módulo
     ------------------------------------------------------------------ */

  /* Lee un espacio muestral escrito por el alumno y exige que no esté
     vacío: sin E no hay nada que calcular. */
  function leeE(texto, tope, nombre) {
    var E = conjunto(texto, tope || 40, nombre || 'The sample space');
    if (!E.length)
      throw Error('Write the elements of ' + (nombre || 'E') +
                  ' separated by commas. Example: 1, 2, 3, 4, 5, 6');
    return E;
  }

  /* Lee un suceso y comprueba que todos sus elementos estén en E: el
     error más frecuente del alumno es inventarse un resultado. */
  function leeSuceso(texto, E, nombre) {
    var A = conjunto(texto, 64, nombre || 'The event');
    var fuera = D(A, E);
    if (fuera.length)
      throw Error((nombre || 'The event') + ' contains elements that are not in E: ' +
                  fuera.join(', ') + '. An event is always a subset of E.');
    return S.ordena(A, E);
  }

  /* Producto cartesiano de listas de etiquetas: ['C','X'] x ['1','2'] */
  function producto(listas, sep) {
    sep = sep === undefined ? '' : sep;
    var out = [''];
    listas.forEach(function (L, i) {
      var nueva = [];
      out.forEach(function (pref) {
        L.forEach(function (x) { nueva.push(i === 0 ? x : pref + sep + x); });
      });
      out = nueva;
    });
    return out;
  }

  /* Divide un texto con etapas separadas por | y opciones por comas */
  function etapas(texto, maxEtapas, maxTotal) {
    var trozos = String(texto || '').split('|');
    var L = [];
    trozos.forEach(function (t) {
      var op = t.split(',').map(function (s) { return s.trim(); })
                .filter(function (s) { return s.length; });
      if (op.length) L.push(op);
    });
    if (!L.length)
      throw Error('Write the stages separated by the bar | and the options of each stage separated by commas. Example: C, X | 1, 2, 3, 4, 5, 6');
    if (L.length > (maxEtapas || 4))
      throw Error('This applet draws at most ' + (maxEtapas || 4) + ' stages. Remove a bar |.');
    var total = 1;
    L.forEach(function (op) { total *= op.length; });
    if (total > (maxTotal || 36))
      throw Error('The experiment would have ' + total + ' final results and they do not fit in the figure. Try a product of at most ' + (maxTotal || 36) + '.');
    return L;
  }

  /* Probabilidad exacta de un suceso con la regla de Laplace */
  function laplace(A, E) { return frac(A.length, E.length); }

  /* Fila de barras comparativas (frecuencia observada frente a teórica) */
  function barras(filas) {
    var h = '<div class="ap-bars">';
    filas.forEach(function (f) {
      var pc = Math.max(0, Math.min(100, 100 * f[1]));
      h += '<div class="ap-bar-row"><span class="ap-bar-lab">' + f[0] + '</span>' +
           '<span class="ap-bar-track"><span class="ap-bar-fill' + (f[3] ? ' ap-teo' : '') +
           '" style="width:' + nc(pc, 2).replace(',', '.') + '%"></span></span>' +
           '<span class="ap-bar-val">' + f[2] + '</span></div>';
    });
    return h + '</div>';
  }

  /* ==================================================================
     1) deterministaAzar — ¿determinista o aleatorio? (4.1)
     ================================================================== */
  var EXPERIMENTOS = [
    { id: 'ebullicion', t: 'Measure the boiling temperature of water at normal pressure',
      al: false, c: [true, true, false],
      m: 'Under the same conditions the result is always 100 °C. It is known before doing the experiment: it is deterministic.' },
    { id: 'fusion', t: 'Measure the melting temperature of ice at normal pressure',
      al: false, c: [true, true, false],
      m: 'Always 0 °C under the same conditions. The result is fixed by physics: deterministic.' },
    { id: 'dado', t: 'Roll a die and write down the number on the top face',
      al: true, c: [true, true, true],
      m: 'We know it will come out 1, 2, 3, 4, 5 or 6, but not which one. This is the canonical example of a random experiment.' },
    { id: 'moneda', t: 'Toss a coin and write down heads or tails',
      al: true, c: [true, true, true],
      m: 'The possible results are heads and tails; which one comes out is unpredictable. Random.' },
    { id: 'piedra', t: 'Drop a stone from a meter and see if it falls',
      al: false, c: [true, true, false],
      m: 'Gravity determines the outcome: it always falls. Deterministic.' },
    { id: 'urna', t: 'Take a ball out of an urn without looking and write down its color',
      al: true, c: [true, true, true],
      m: 'We know the colors inside, but the result depends on the concrete extraction. Random.' },
    { id: 'resto', t: 'Calculate the remainder of dividing 2 raised to 100 by 7',
      al: false, c: [true, true, false],
      m: 'It is a calculation with only one correct answer. Just because you don’t know it yet doesn’t make it random: deterministic.' },
    { id: 'altura', t: 'Ask the height of a randomly chosen person in the class',
      al: true, c: [true, true, true],
      m: 'Each classmate\'s height is a fixed datum; what is random is the selection mechanism. This is where the idea of sampling comes in.' },
    { id: 'lluvia', t: 'Predicting if it will rain in your city tomorrow',
      al: true, c: [false, true, true],
      m: 'The atmosphere is a chaotic system that we cannot fully measure: we treat it as random in practice, even if it is not repeatable under identical conditions.' },
    { id: 'suma', t: 'Add the points of two dice already thrown and lying on the table',
      al: false, c: [true, true, false],
      m: 'The dice have already fallen: the result exists and you only have to read it. Deterministic.' },
    { id: 'ruleta', t: 'Spin a casino roulette wheel and note the colour of the winning number',
      al: true, c: [true, true, true],
      m: 'We know the 37 possible numbers, but not which one will come out. Random.' },
    { id: 'gemelo', t: 'Turn on a new bulb and see if it melts in the first minute',
      al: true, c: [true, true, true],
      m: 'We know the two possible outcomes and we cannot anticipate which one happens: random (this is how quality control works).' }
  ];

  var COND = [
    'It can be repeated under essentially identical conditions',
    'All possible outcomes are known in advance',
    'You can’t predict what specific outcome will happen'
  ];

  function buscaExp(id) {
    for (var i = 0; i < EXPERIMENTOS.length; i++) if (EXPERIMENTOS[i].id === id) return EXPERIMENTOS[i];
    return EXPERIMENTOS[0];
  }

  R.deterministaAzar = function (n) {
    shell(n,
      'Deterministic or random',
      'An experiment is <b>random</b> when it meets the <b>three</b> conditions in the list; if the third fails, it is <b>deterministic</b>. ' +
      'Choose an experiment from the drop-down, tick the conditions you think are met and say whether you classify it as random or deterministic. ' +
      'The applet compares your answer to the correct one and explains the reason. ' +
      'Stage buttons take you straight to the most discussed cases in class.',
      [
        { id: 'exp', label: 'Experiment', type: 'select',
          options: EXPERIMENTOS.map(function (e) { return { value: e.id, label: e.t }; }), value: 'dado' },
        { id: 'c1', label: '1) Repeatable under the same conditions', type: 'check', value: true },
        { id: 'c2', label: '2) I know all the possible results', type: 'check', value: true },
        { id: 'c3', label: '3) I can\'t predict what will happen', type: 'check', value: true },
        { id: 'resp', label: 'Your classification', type: 'select',
          options: [{ value: 'al', label: 'Random' }, { value: 'det', label: 'Deterministic' }], value: 'al' },
        { type: 'presets', list: [
          { label: 'Rolling a die', title: 'The Random Reference Experiment',
            apply: function (c) { c.exp.value = 'dado'; } },
          { label: 'Boiling point', title: 'Deterministic: physics fixes the result',
            apply: function (c) { c.exp.value = 'ebullicion'; } },
          { label: 'Remainder of a division', title: 'Not knowing it does not make it random',
            apply: function (c) { c.exp.value = 'resto'; } },
          { label: 'Height of a classmate', title: 'The datum is fixed; the choice is what is random',
            apply: function (c) { c.exp.value = 'altura'; } },
          { label: 'It will rain tomorrow', title: 'Chance in practice: chaotic system',
            apply: function (c) { c.exp.value = 'lluvia'; } }
        ] }
      ],
      function (v) {
        var e = buscaExp(v.exp);
        var marcadas = [v.c1, v.c2, v.c3];
        var filas = COND.map(function (texto, i) {
          var tuya = !!marcadas[i], real = e.c[i];
          return [texto,
            insignia(tuya ? 'yes' : 'no', tuya ? 'si' : 'no'),
            insignia(real ? 'yes' : 'no', real ? 'si' : 'no'),
            insignia(tuya === real ? 'matches' : 'check it', tuya === real ? 'si' : 'avi')];
        });

        var acierto = (v.resp === 'al') === e.al;
        var cabecera = tarjeta('Experiment analyzed', '<p>' + esc(e.t) + '</p>',
          e.al ? 'ap-card-ok' : 'ap-card-avi');

        var veredicto = acierto
          ? bien('Correct, this experiment is <b>' + (e.al ? 'random' : 'deterministic') + '</b>.')
          : aviso('Not yet. This experiment is <b>' + (e.al ? 'random' : 'deterministic') +
                  '</b>, not ' + (e.al ? 'deterministic' : 'random') + '.');

        return cabecera +
          tabla(['Condition', 'You say', 'Reality', 'Comparison'], filas) +
          veredicto +
          nota('<b>Why?</b> ' + e.m) +
          nota('Chance is not “knowing nothing”: it is knowing everything <b>except</b> the particular result. ' +
               'That’s why condition 2 (knowing possible outcomes) is just as important as condition 3.') +
          nota('<b>For discussion.</b> A die obeys the laws of mechanics: with a perfect measurement of position, ' +
               'speed and friction we could predict the face. Is it true chance or just an inability to measure? ' +
               'Statistics takes a practical stance: we treat as random what we need to know ' +
               'it is inaccessible. That\'s called epistemic chance.');
      });
  };

  /* ==================================================================
     2) clasificador — clasifica tus propios experimentos (4.1.2)
     ================================================================== */
  var PISTAS_AZAR = ['bulb', 'wheel', 'spin', ' die', ' dice', 'coin', ' urn', 'ball', ' card', 'deck', 'draw', 'lotter', 'roulette', 'chance', 'random', 'choos', 'chosen', 'football pool', 'survey', 'rain', 'weather', 'born', 'birth', ' win', 'match'];
  var PISTAS_DET = ['add the', 'calculat', 'comput', ' sum', 'divid', 'remainder', 'boil', 'melt', 'gravity', 'fall', 'area', 'perimeter', 'speed of light', 'derivative', 'solve', 'equation', 'multipl'];

  function pista(texto) {
    var s = ' ' + texto.toLowerCase();
    var az = PISTAS_AZAR.some(function (p) { return s.indexOf(p) >= 0; });
    var de = PISTAS_DET.some(function (p) { return s.indexOf(p) >= 0; });
    if (az && !de) return 'al';
    if (de && !az) return 'det';
    return null;
  }

  var LOTES = {
    clase: 'Roll a six-sided die | A\n' +
           'Calculate the remainder of dividing 100 by 7 | D\n' +
           'Draw a ball from an urn without looking | A\n' +
           'Drop a stone and see whether it falls | D\n' +
           'Ask the height of a randomly chosen classmate | A',
    fisica: 'Measure the boiling point of water | D\n' +
            'Measure the melting point of ice | D\n' +
            'Switch on a new bulb and see if it blows in the first minute | A\n' +
            'Calculate the area of a circle of radius 3 | D',
    juegos: 'Spin a wheel and note the colour | A\n' +
            'Fill in a football pool at random and count the correct results | A\n' +
            'Add the points of two dice already on the table | D\n' +
            'Draw a card from a Spanish deck | A'
  };

  R.clasificador = function (n) {
    shell(n,
      'Classify your own experiments',
      'Write <b>one experiment per line</b> and, after a bar <code>|</code>, your classification: ' +
      '<code>A</code> for random (aleatory) and <code>D</code> for deterministic. ' +
      'Example of a line: <code>Roll a six-sided die | A</code>. ' +
      'The applet counts your answers, reminds you of the three conditions for each one and warns you when it detects ' +
      'words that point to the opposite classification. Then try to invent experiments that you think are doubtful.',
      [
        { id: 'lista', label: 'Your experiments (one per line, with | A or | D)', type: 'area', rows: 7,
          value: LOTES.clase },
        { id: 'ver', label: 'Show the reminder of the three conditions', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Class set', apply: function (c) { c.lista.value = LOTES.clase; } },
          { label: 'Physics set', apply: function (c) { c.lista.value = LOTES.fisica; } },
          { label: 'Games set', apply: function (c) { c.lista.value = LOTES.juegos; } },
          { label: 'Empty and write mine', apply: function (c) { c.lista.value = 'Write your experiment here | A'; } }
        ] }
      ],
      function (v) {
        var lineas = String(v.lista || '').split('\n')
          .map(function (s) { return s.trim(); })
          .filter(function (s) { return s.length; });
        if (!lineas.length)
          throw Error('You have not written any experiment. Format of each line: text of the experiment | A or | D');
        if (lineas.length > 20) throw Error('Maximum 20 lines so that the table can be read well in class.');

        var nAl = 0, nDet = 0, dudas = 0;
        var filas = lineas.map(function (l, i) {
          var partes2 = l.split('|');
          if (partes2.length < 2)
            throw Error('Missing bar on line ' + (i + 1) + ': «' + l + '». ' +
                        'Write the experiment first, then | and then A or D.');
          var texto = partes2[0].trim();
          var marca = partes2[1].trim().toLowerCase().charAt(0);
          if (marca === 'r') marca = 'a';
          if (!texto) throw Error('Line ' + (i + 1) + ' has no text before the bar.');
          if (marca !== 'a' && marca !== 'd')
            throw Error('On line ' + (i + 1) + ' the classification must be A (random) or D (deterministic), not “' +
                        partes2[1].trim() + '».');
          var tuya = marca === 'a' ? 'al' : 'det';
          if (tuya === 'al') nAl++; else nDet++;
          var p = pista(texto);
          var coment;
          if (p === null) coment = insignia('without automatic track', 'info') +
            ' Justify it with all three conditions.';
          else if (p === tuya) coment = insignia('consistent', 'si') + ' The words of the statement point in the same direction.';
          else { dudas++; coment = insignia('check it out', 'avi') + ' The statement sounds more like a ' +
            (p === 'al' ? 'random' : 'deterministic') + '. Can you predict the outcome before doing so?'; }
          return [String(i + 1), esc(texto),
                  insignia(tuya === 'al' ? 'random' : 'deterministic', tuya === 'al' ? 'si' : 'info'),
                  coment];
        });

        var recordatorio = v.ver
          ? nota('<b>Check each line with the three conditions:</b><ol class="ap-pasos">' +
                 '<li>' + COND[0] + '.</li><li>' + COND[1] + '.</li><li>' + COND[2] + '.</li></ol>' +
                 'If all three are true, the experiment is random. If the third fails, it is deterministic.')
          : '';

        return tabla(['#', 'Experiment', 'Your classification', 'Commentary'], filas) +
          kvs([['Total experiments', lineas.length],
               ['Classified as random', nAl],
               ['classified as determinists', nDet],
               ['Marked for review', dudas]]) +
          recordatorio +
          nota('<b>Watch out for a very subtle case.</b> “Ask the height of a randomly chosen classmate” is random, ' +
               'but each person\'s height is a fixed datum: what is random is the <b>selection mechanism</b>. ' +
               'That distinction is the seed of statistical sampling.');
      });
  };

  /* ==================================================================
     3) frecuencias — frecuencia relativa y ley de los grandes números
        (4.1.1)
     ================================================================== */
  var EXPS_FREC = {
    moneda:   { lab: 'Coin: heads comes up', p: frac(1, 2) },
    dado6:    { lab: 'Die: a 6 comes up', p: frac(1, 6) },
    dadoPar:  { lab: 'Die: an even number comes up', p: frac(1, 2) },
    urna:     { lab: 'Urn with 3 red and 5 blue: a red one comes out', p: frac(3, 8) },
    fabrica:  { lab: 'Quality control: defective part', p: frac(11, 100) },
    ruleta:   { lab: 'European roulette: red comes up', p: frac(18, 37) }
  };

  /* Gráfico de la frecuencia relativa frente al número de repeticiones,
     con el eje horizontal en escala logarítmica: así se ve el zigzag
     inicial y la estabilización posterior. */
  function graficoLGN(puntos, p, maxN) {
    var W = 940, H = 430, ml = 96, mr = 40, mt = 40, mb = 70;
    var body = '';
    var x0 = ml, x1 = W - mr, y0 = mt, y1 = H - mb;
    var lmax = Math.max(1, Math.log(Math.max(10, maxN)) / Math.LN10);
    var pv = fVal(p);
    var yTop = Math.min(1, Math.max(pv * 2, pv + 0.25));
    function X(nn) { return x0 + (x1 - x0) * (Math.log(Math.max(1, nn)) / Math.LN10) / lmax; }
    function Y(f) { return y1 - (y1 - y0) * Math.max(0, Math.min(1, f / yTop)); }

    body += rect(x0, y0, x1 - x0, y1 - y0, '#fbfdff', '#cfd8dc', { r: 6, sw: 1.4 });
    /* rejilla horizontal */
    var k;
    for (k = 0; k <= 4; k++) {
      var fv = yTop * k / 4;
      body += line(x0, Y(fv), x1, Y(fv), '#e3ecf5', 1.2);
      body += txt(x0 - 12, Y(fv) + 7, nc(fv, 3), { anchor: 'end', size: 17, fill: '#546e7a' });
    }
    /* marcas del eje horizontal en potencias de 10 */
    for (k = 0; k <= Math.ceil(lmax); k++) {
      var nn = Math.pow(10, k);
      if (nn > Math.max(10, maxN)) break;
      body += line(X(nn), y0, X(nn), y1, '#eef3f7', 1.2);
      body += txt(X(nn), y1 + 30, bigTxt(BigInt(nn)), { size: 17, fill: '#546e7a' });
    }
    /* recta teórica */
    body += line(x0, Y(pv), x1, Y(pv), COL.rojo, 2.6, '8 6');
    body += txt(x1 - 6, Y(pv) - 12, 'P = ' + esc(fracTxt(p)) + ' = ' + nc(pv, 4),
                { anchor: 'end', size: 19, weight: 700, fill: COL.rojo });
    /* poligonal de la frecuencia relativa */
    var d = '';
    puntos.forEach(function (pt, i) { d += (i ? ' L ' : 'M ') + nc(X(pt[0]), 2).replace(',', '.') + ' ' + nc(Y(pt[1]), 2).replace(',', '.'); });
    if (d) body += S.path(d, COL.azul, 2.8);
    puntos.slice(-1).forEach(function (pt) {
      body += circle(X(pt[0]), Y(pt[1]), 7, COL.azulOsc, '#fff', 2);
    });
    body += txt((x0 + x1) / 2, H - 16, 'Number of repetitions N (logarithmic scale)',
                { size: 19, weight: 700, fill: COL.texto });
    body += txt(24, (y0 + y1) / 2, 'f', { size: 20, weight: 700, fill: COL.texto });
    body += txt(24, (y0 + y1) / 2 + 22, 'rel.', { size: 15, fill: '#546e7a' });
    return svgWrap(body, W, H, 'Evolution of the relative frequency as the number of repetitions increases',
      'The blue line is the observed relative frequency; the red dashed, the theoretical probability.');
  }

  R.frecuencias = function (n) {
    var ctlRef = null, extraRef = null;

    function reinicia(extra) { extra.N = 0; extra.nA = 0; extra.pts = []; extra.gen = null; }

    function tanda(ctl, extra) {
      var cuantas = entero(ctl.tanda.value, 1, 200000, 'The number of repetitions per batch');
      var p = EXPS_FREC[ctl.exp.value].p;
      if (!extra.gen) {
        extra.gen = rng(entero(ctl.semilla.value, 1, 999999, 'The seed'));
        extra.N = 0; extra.nA = 0; extra.pts = [];
      }
      var umbral = fVal(p);
      var paso = Math.max(1, Math.floor(cuantas / 120));
      for (var i = 0; i < cuantas; i++) {
        extra.N++;
        if (extra.gen() < umbral) extra.nA++;
        if (extra.N <= 20 || extra.N % paso === 0) extra.pts.push([extra.N, extra.nA / extra.N]);
      }
      if (extra.pts.length > 600) {
        var red = [];
        for (var j = 0; j < extra.pts.length; j += 2) red.push(extra.pts[j]);
        extra.pts = red;
      }
      extra.pts.push([extra.N, extra.nA / extra.N]);
    }

    var ap = shell(n,
      'Relative frequency and law of large numbers',
      'The relative frequency of an event is ' + K('f_r(A) = \\dfrac{n_A}{N}') +
      ', where ' + K('n_A') + ' is the number of times it has happened and ' + K('N') + ' the number of repetitions. ' +
      'Choose an experiment, write down how many reps you want to do in each run (e.g. <code>100</code>) ' +
      'and press <b>Throw batch</b> as many times as you want: the batches are <b>cumulative</b>. ' +
      'The seed is an integer (e.g. <code>7</code>) that makes the simulation repeatable: ' +
      'with the same seed you will always get the same results, something very useful to compare in class.',
      [
        { id: 'exp', label: 'Experiment and observed event', type: 'select',
          options: Object.keys(EXPS_FREC).map(function (k2) { return { value: k2, label: EXPS_FREC[k2].lab }; }),
          value: 'moneda' },
        { id: 'tanda', label: 'Repetitions per batch', type: 'number', value: 100, min: 1, max: 200000 },
        { id: 'semilla', label: 'Random seed (integer)', type: 'number', value: 7, min: 1, max: 999999 },
        { type: 'boton', id: 'bLanza', label: 'Throw batch',
          onClick: function (ctl, extra) { tanda(ctl, extra); } },
        { type: 'boton', id: 'bMil', label: 'Add 1000 repetitions',
          onClick: function (ctl, extra) {
            var guarda = ctl.tanda.value; ctl.tanda.value = 1000;
            tanda(ctl, extra); ctl.tanda.value = guarda;
          } },
        { type: 'boton', id: 'bReset', label: 'Reset',
          onClick: function (ctl, extra) { reinicia(extra); } },
        { type: 'presets', list: [
          { label: 'Coin, batches of 10', apply: function (c, e) { c.exp.value = 'moneda'; c.tanda.value = 10; reinicia(e); } },
          { label: 'Die, a 6 comes up', apply: function (c, e) { c.exp.value = 'dado6'; c.tanda.value = 60; reinicia(e); } },
          { label: 'Quality control', apply: function (c, e) { c.exp.value = 'fabrica'; c.tanda.value = 100; reinicia(e); } },
          { label: 'European Roulette', apply: function (c, e) { c.exp.value = 'ruleta'; c.tanda.value = 370; reinicia(e); } }
        ] }
      ],
      function (v, ctl, extra) {
        ctlRef = ctl; extraRef = extra;
        var e = EXPS_FREC[v.exp];
        entero(v.tanda, 1, 200000, 'The number of repetitions per batch');
        entero(v.semilla, 1, 999999, 'The seed');
        if (extra.N === undefined) reinicia(extra);
        if (!extra.N) {
          return nota('You haven\'t done any repetitions yet. Tap <b>Throw batch</b> to start accumulating data. ' +
                      'The theoretical probability of this event is ' + K(fracTex(e.p)) + '.');
        }
        var fr = extra.nA / extra.N;
        var p = e.p, pv = fVal(p);
        var frExacta = frac(extra.nA, extra.N);
        var hitos = [10, 100, 1000, 10000, 100000];
        var filas = [];
        hitos.forEach(function (hN) {
          if (hN > extra.N) return;
          var mejor = null;
          extra.pts.forEach(function (pt) { if (pt[0] <= hN && (!mejor || pt[0] > mejor[0])) mejor = pt; });
          if (mejor) filas.push([bigTxt(BigInt(hN)), Math.round(mejor[1] * mejor[0]) + ' approx.', nc(mejor[1], 4)]);
        });
        filas.push({ celdas: ['N = ' + bigTxt(BigInt(extra.N)) + ' (now)', String(extra.nA), nc(fr, 4)], clase: 'ap-hi' });

        return graficoLGN(extra.pts, p, extra.N) +
          resultado(nc(fr, 4), 'relative frequency observed with N = ' + bigTxt(BigInt(extra.N))) +
          tabla(['Repetitions N', 'Favourable cases', 'Relative frequency'], filas) +
          kvs([['Observed fraction', fracTxt(frExacta)],
               ['Theoretical probability', fracTxt(p) + ' = ' + nc(pv, 4)],
               ['Variance', nc(Math.abs(fr - pv), 4)]]) +
          barras([['Observed', fr, nc(fr, 4), false], ['Theoretical', pv, nc(pv, 4), true]]) +
          nota('At first the relative frequency makes big jumps; as ' + K('N') +
               ' grows, it stabilises around a fixed value. That limiting value is what we call probability:' +
               KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N} = ' + fracTex(p)) +
               'This is the <b>Law of Large Numbers</b>.') +
          nota('<b>Critical thinking.</b> The law talks about <b>long</b> runs, not about the next repetition. ' +
               'A casino does not win because it wins every play, but because it plays a million times. ' +
               'Try restarting and doing runs of 10: you will see that with few repetitions the relative frequency can be very far from ' +
               K(fracTex(p)) + '.');
      });

    void ctlRef; void extraRef; return ap;
  };

  /* ==================================================================
     4) falacia — la ruleta no tiene memoria (4.1.2.1)
     ================================================================== */
  var JUEGOS_FAL = {
    ruleta: { lab: 'European roulette: red comes up', p: frac(18, 37), si: 'red', no: 'black or zero' },
    moneda: { lab: 'Coin: heads comes up', p: frac(1, 2), si: 'heads', no: 'tails' },
    dado:   { lab: 'Die: a 6 comes up', p: frac(1, 6), si: 'a 6', no: 'another number' },
    urna:   { lab: 'Urn with replacement: red comes out', p: frac(3, 10), si: 'red', no: 'not red' }
  };

  function potencia(p, k) {
    var r = frac(1, 1);
    for (var i = 0; i < k; i++) r = fProd(r, p);
    return r;
  }

  R.falacia = function (n) {
    shell(n,
      'The gambler\'s fallacy',
      'The same result has just come up several times in a row. Many people believe that the opposite one is “due”. ' +
      'Let\'s check it. Choose the game, write how many times in a row the result has come out (for example <code>5</code>) ' +
      'and how many repetitions you want to simulate (for example <code>20000</code>). ' +
      'The applet searches the simulation for all streaks of that length and looks at what happened <b> right after</b>.',
      [
        { id: 'juego', label: 'Game and event', type: 'select',
          options: Object.keys(JUEGOS_FAL).map(function (k2) { return { value: k2, label: JUEGOS_FAL[k2].lab }; }),
          value: 'ruleta' },
        { id: 'racha', label: 'Times in a row it has already come out', type: 'number', value: 5, min: 1, max: 12 },
        { id: 'sim', label: 'Simulated repetitions', type: 'number', value: 20000, min: 100, max: 500000 },
        { id: 'semilla', label: 'Random seed (integer)', type: 'number', value: 3, min: 1, max: 999999 },
        { type: 'presets', list: [
          { label: 'Five reds in a row', apply: function (c) { c.juego.value = 'ruleta'; c.racha.value = 5; c.sim.value = 50000; } },
          { label: 'Four heads in a row', apply: function (c) { c.juego.value = 'moneda'; c.racha.value = 4; c.sim.value = 20000; } },
          { label: 'Two sixes in a row', apply: function (c) { c.juego.value = 'dado'; c.racha.value = 2; c.sim.value = 60000; } },
          { label: 'Long streak: 8 heads', apply: function (c) { c.juego.value = 'moneda'; c.racha.value = 8; c.sim.value = 300000; } }
        ] }
      ],
      function (v) {
        var j = JUEGOS_FAL[v.juego];
        var k = entero(v.racha, 1, 12, 'The length of the streak');
        var N = entero(v.sim, 100, 500000, 'The number of simulated repetitions');
        var semilla = entero(v.semilla, 1, 999999, 'The seed');
        var p = j.p, pv = fVal(p);

        /* Simulación: contamos qué ocurre inmediatamente después de cada
           racha de k resultados iguales al suceso observado. */
        var g = rng(semilla), racha = 0, casos = 0, siguen = 0, ultimo;
        for (var i = 0; i < N; i++) {
          ultimo = g() < pv;
          if (racha >= k) { casos++; if (ultimo) siguen++; }
          racha = ultimo ? racha + 1 : 0;
        }
        var frCond = casos ? siguen / casos : 0;

        var antes = potencia(p, k + 1);
        var pk = potencia(p, k);

        var aviso1 = casos < 30
          ? aviso('Only ' + casos + ' streaks of length ' + k +
                  ' in the simulation: too few to trust the percentage. Increase the number of simulated repetitions.')
          : '';

        return kvs([['Streaks of ' + k + ' found', bigTxt(BigInt(casos))],
                    ['Next came ' + j.si, bigTxt(BigInt(siguen))],
                    ['Conditional relative frequency', nc(frCond, 4)],
                    ['Theoretical probability of each roll', fracTxt(p) + ' = ' + nc(pv, 4)]]) +
          barras([['After the streak came ' + esc(j.si), frCond, nc(frCond, 4), false],
                  ['Usual probability', pv, nc(pv, 4), true]]) +
          aviso1 +
          bien('The proportion after the streak matches the usual probability: the game <b>has no memory</b>.') +
          nota('<b>The two questions that get confused.</b>' +
               '<ol class="ap-pasos">' +
               '<li>“What is the probability, <b>before starting</b>, of getting ' + esc(j.si) + ' ' + (k + 1) +
               ' times in a row?” It is a product and it comes out small: ' + K('P = ' + fracTex(p) + '^{' + (k + 1) + '} = ' +
               fracTex(antes)) + ' ' + K('\\approx ' + kf(fVal(antes), 6)) + '.</li>' +
               '<li>“We have already had ' + k + ' in a row. And the next one?” The answer is ' + K(fracTex(p)) +
               ', exactly the same as ever.</li></ol>' +
               'The first question looks at ' + (k + 1) + ' spins <b>in the future</b>; the second looks at <b>just one</b>, ' +
               'and the ' + k + ' previous ones have already happened: their probability is no longer ' + K(fracTex(pk)) + ', is 1.') +
          nota('<b>For discussion.</b> If the same number came up 30 times in a row, would you still bet that the roulette wheel ' +
               'has no memory, or would you start to suspect that it is rigged? That reasonable doubt is precisely the idea ' +
               'of the hypothesis tests you will see in the third term.');
      });
  };

  /* ==================================================================
     5) espacioMuestral — constructor de E (4.2)
     ================================================================== */
  var BARAJA_PALOS = ['coins', 'cups', 'swords', 'clubs'];
  var BARAJA_VAL = ['1', '2', '3', '4', '5', '6', '7', 'jack', 'knight', 'king'];

  function urnaComposicion(texto) {
    /* "4 R, 1 N, 2 A" -> [{k:4,c:'R'}, ...] */
    var trozos = String(texto || '').split(',').map(function (s) { return s.trim(); })
      .filter(function (s) { return s.length; });
    if (!trozos.length)
      throw Error('Describe the urn with the number and color of each group, separated by commas. Example: 4 R, 1 N, 2 A');
    var out = [], total = 0;
    trozos.forEach(function (t) {
      var m = t.match(/^(\d+)\s*(.+)$/);
      if (!m) throw Error('I don\'t understand “' + t + '». Write first how many balls and then the color. Example: 4 R');
      var k = Number(m[1]), c = m[2].trim();
      if (k < 1) throw Error('The group “' + t + '” must have at least one ball.');
      out.push({ k: k, c: c });
      total += k;
    });
    if (total > 40) throw Error('Use at most 40 balls in total so that the figure can be read well.');
    return out;
  }

  R.espacioMuestral = function (n) {
    shell(n,
      'Sample Space Builder',
      'The sample space ' + K('E') + ' is the whole of <b>all</b> the possible results of a random experiment, ' +
      'and each simple result is an <b>elementary event</b>. ' +
      'Choose the experiment from the drop-down. For the urn, describe its contents with the quantity and color of each group ' +
      'separated by commas: <code>4 R, 1 N, 2 A</code> means 4 red, 1 black and 2 yellow. ' +
      'For the free experiment, write the results separated by commas: <code>1, 2, 3, 4, 5, 6</code>. ' +
      'Then change “what you note down” and observe something decisive: <b>the same material gives different sample spaces depending on the question you ask</b>.',
      [
        { id: 'tipo', label: 'Experiment', type: 'select', options: [
          { value: 'moneda', label: 'Tossing a coin' },
          { value: 'dado', label: 'Rolling a six-sided die' },
          { value: 'urna', label: 'Extracting a Ball from an Urn' },
          { value: 'baraja', label: 'Draw a card from the Spanish deck (40 cards)' },
          { value: 'quinielas', label: 'Rolling a football-pools die (3 faces 1, 2 faces X, 1 face 2)' },
          { value: 'libre', label: 'Free experiment (you write it)' }
        ], value: 'dado' },
        { id: 'urna', label: 'Contents of the urn (quantity and color)', type: 'text', value: '4 R, 1 N, 2 A' },
        { id: 'anota', label: 'What you write down', type: 'select', options: [
          { value: 'grupo', label: 'Only category (ball color, card suit)' },
          { value: 'todo', label: 'The specific object (numbered ball, full card)' }
        ], value: 'grupo' },
        { id: 'libre', label: 'Results of the Free Experiment', type: 'text', value: 'adopted, suspended' },
        { type: 'presets', list: [
          { label: 'Given', apply: function (c) { c.tipo.value = 'dado'; } },
          { label: 'Urn: colour only', apply: function (c) { c.tipo.value = 'urna'; c.urna.value = '4 R, 1 N, 2 A'; c.anota.value = 'grupo'; } },
          { label: 'Urn: specific ball', apply: function (c) { c.tipo.value = 'urna'; c.urna.value = '4 R, 1 N, 2 A'; c.anota.value = 'todo'; } },
          { label: 'Deck: suit', apply: function (c) { c.tipo.value = 'baraja'; c.anota.value = 'grupo'; } },
          { label: 'Pools die', apply: function (c) { c.tipo.value = 'quinielas'; } },
          { label: 'Balls numbered by color', apply: function (c) { c.tipo.value = 'urna'; c.urna.value = '3 B, 2 N'; c.anota.value = 'todo'; } }
        ] }
      ],
      function (v) {
        var E = [], pesos = null, comentario = '', equi = true, material = '';

        if (v.tipo === 'moneda') {
          E = ['C', 'X'];
          material = 'a currency';
          comentario = 'C is heads and X is tails. The two elementary events are equally likely if the coin is fair.';
        } else if (v.tipo === 'dado') {
          E = ['1', '2', '3', '4', '5', '6'];
          material = 'a six-sided die';
          comentario = 'The die is the reference random experiment: six equally likely elementary events.';
        } else if (v.tipo === 'quinielas') {
          E = ['1', 'X', '2'];
          pesos = [frac(3, 6), frac(2, 6), frac(1, 6)];
          equi = false;
          material = 'a pools die';
          comentario = 'Although the die has 6 faces, there are only 3 different results: a result is written once, ' +
                       'even if it is repeated on the object. But be careful: here the elementary events are <b>not</b> equally likely.';
        } else if (v.tipo === 'urna') {
          var comp = urnaComposicion(v.urna);
          var totalBolas = comp.reduce(function (a, g) { return a + g.k; }, 0);
          material = 'an urn with ' + totalBolas + ' balls';
          if (v.anota === 'grupo') {
            E = comp.map(function (g) { return g.c; });
            if (E.length !== conjunto(E.join(','), 40, 'The colors').length)
              throw Error('You repeated a color in the urn description. Put the balls of the same color together in one group.');
            pesos = comp.map(function (g) { return frac(g.k, totalBolas); });
            equi = comp.every(function (g) { return g.k === comp[0].k; });
            comentario = 'There are ' + totalBolas + ' balls, but only ' + E.length + ' elementary events, because we have decided ' +
                         'annotate <b>only the color</b>.';
          } else {
            comp.forEach(function (g) {
              for (var i = 1; i <= g.k; i++) E.push(g.c + i);
            });
            comentario = 'Now we distinguish each ball, so there are as many elementary events as balls: ' + totalBolas +
                         '. These are equally likely, and that is why they are suitable for applying Laplace\'s rule.';
          }
        } else if (v.tipo === 'baraja') {
          material = 'a Spanish deck of 40 cards';
          if (v.anota === 'grupo') {
            E = BARAJA_PALOS.slice();
            pesos = [frac(10, 40), frac(10, 40), frac(10, 40), frac(10, 40)];
            comentario = 'If we only write down the suit, there are 4 elementary events and each one groups 10 cards.';
          } else {
            BARAJA_PALOS.forEach(function (pl) {
              BARAJA_VAL.forEach(function (val) { E.push(val + ' of ' + pl); });
            });
            comentario = 'By writing down the full card, there are 40 equally likely elementary events.';
          }
        } else {
          E = leeE(v.libre, 40, 'The Free Experiment');
          material = 'your experiment';
          comentario = 'You have described the sample space yourself. Check two things: that no results are missing and that ' +
                       'none of them repeat.';
        }

        var nE = E.length;
        var subcon = Math.pow(2, nE);
        var filas = E.map(function (x, i) {
          var p = pesos ? pesos[i] : frac(1, nE);
          return [esc(x), K(fracTex(p)), nc(fVal(p), 4), S.pct ? S.pct(fVal(p), 2) : ''];
        });
        var suma = frac(0, 1);
        E.forEach(function (x, i) { suma = fSuma(suma, pesos ? pesos[i] : frac(1, nE)); });

        return fichas(E, 'ap-in') +
          resultado(String(nE), 'elementary events, i.e ' + K('|E| = ' + nE)) +
          KD('E = ' + setTex(E, E)) +
          tabla(['Elementary event', 'Probability', 'Decimal', 'Percentage'], filas) +
          kvs([['Material of the experiment', material],
               ['Cardinal of E', nE],
               ['Sum of probabilities', fracTxt(suma)],
               ['Total number of events', bigTxt(BigInt(subcon)) + '  (2 raised to ' + nE + ')']]) +
          nota(comentario) +
          (equi
            ? nota('Elementary events are <b>equally likely</b>: Laplace\'s rule can be applied and each one has probability ' +
                   K(fracTex(frac(1, nE))) + '.')
            : aviso('The elementary events are <b>not</b> equally likely. Probability cannot be shared out equally ' +
                    'or Laplace\'s rule applied directly: you have to use the actual composition of the experiment.')) +
          nota('<b>Conclusion to be recorded.</b> The sample space is not determined by the experiment material, ' +
               'but by the <b>question</b> we ask. Change “what you note down” and see for yourself.');
      });
  };

  /* ==================================================================
     6) arbolMuestral — el árbol como método de recuento (4.2.3.1)
     ================================================================== */
  var ESCEN_ARBOL = {
    ropa:   { et: 'R, A | V, L, C', cap: 'T-shirt (red or blue) and trousers (jeans, linen or tracksuit).' },
    menu:   { et: 'P, L | P, C, H', cap: 'First course (pasta or pulses) and second course (fish, meat or eggs).' },
    monedas:{ et: 'C, X | C, X | C, X', cap: 'Three coin tosses in a row.' },
    dado:   { et: 'C, X | 1, 2, 3, 4, 5, 6', cap: 'One coin and one die thrown at the same time.' },
    urna:   { et: 'B, N, R | B, N, R', cap: 'Two draws with replacement from an urn with white, black and red.' }
  };

  R.arbolMuestral = function (n) {
    shell(n,
      'Tree diagram to build E',
      'The tree diagram draws the stages of the experiment one after another: the sample space appears in the ' +
      '<b>final Branches</b>. Write the stages separated by the bar <code>|</code> and the options of each stage separated by commas. ' +
      'Example: <code>R, A | V, L, C</code> means first stage with two options (R and A) and second stage with three (V, L and C). ' +
      'Note that the number of final branches is always the <b>product</b> of the number of options at each stage.',
      [
        { id: 'et', label: 'Stages and options (stages with |, options with commas)', type: 'text', value: 'R, A | V, L, C' },
        { id: 'sep', label: 'Interstage separator when writing the result', type: 'select',
          options: [{ value: '', label: 'Nothing: RV' }, { value: '-', label: 'Script: R-V' }, { value: ' ', label: 'Space: R V' }],
          value: '' },
        { id: 'lista', label: 'Show also the full list of E', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'T-shirt and trousers', apply: function (c) { c.et.value = ESCEN_ARBOL.ropa.et; } },
          { label: 'Menu of the day', apply: function (c) { c.et.value = ESCEN_ARBOL.menu.et; } },
          { label: 'Three Coins', apply: function (c) { c.et.value = ESCEN_ARBOL.monedas.et; } },
          { label: 'Coin and die', apply: function (c) { c.et.value = ESCEN_ARBOL.dado.et; } },
          { label: 'Two balls with replacement', apply: function (c) { c.et.value = ESCEN_ARBOL.urna.et; } }
        ] }
      ],
      function (v) {
        var L = etapas(v.et, 3, 24);
        var sep = v.sep === undefined ? '' : v.sep;
        var E = producto(L, sep);
        var colores = [COL.azul, COL.rojo, COL.verde, COL.naranja];

        /* Construcción recursiva del árbol con ramas equiprobables */
        function rama(nivel, camino) {
          var nodo = { lab: nivel === 0 ? '' : camino[camino.length - 1] };
          if (nivel === L.length) { nodo.camino = camino.join(sep); return nodo; }
          nodo.hijos = L[nivel].map(function (op) {
            var hijo = rama(nivel + 1, camino.concat([op]));
            hijo.p = frac(1, L[nivel].length);
            hijo.lab = op;
            hijo.color = colores[nivel % colores.length];
            return hijo;
          });
          return nodo;
        }
        var raiz = rama(0, []);
        var fig = arbol(raiz, {
          cap: 'Each final branch is an elementary event. Below each result appears its probability, ' +
               'and at the foot it is verified that all the branches add up to 1.',
          label: 'Tree with ' + E.length + ' final branches',
          pasoX: 240, pasoY: L.length > 2 ? 54 : 64
        });

        var factores = L.map(function (op) { return op.length; });
        var totalTex = factores.join(' \\cdot ') + ' = ' + E.length;

        return fig +
          resultado(String(E.length), 'final branches, i.e ' + K('|E| = ' + E.length)) +
          (v.lista ? fichas(E, 'ap-in') + KD('E = ' + setTex(E, E)) : '') +
          nota('Product rule: if the experiment has ' + L.length + ' stages with ' + factores.join(', ') +
               ' options respectively, then' + KD('|E| = ' + totalTex) +
               'in general, for ' + K('k') + ' stages: ' + K('|E| = n_1 \\cdot n_2 \\cdots n_k') + '.') +
          nota('Every elementary event has a probability ' + K(fracTex(frac(1, E.length))) +
               ' for all the branches are equal. That\'s just the advantage of the tree: ' +
               'gives you a <b>reliable</b> sample space where Laplace\'s rule can be applied.');
      });
  };

  /* ==================================================================
     7) tablaDoble — tabla de doble entrada (4.2.3.2)
     ================================================================== */
  R.tablaDoble = function (n) {
    shell(n,
      'Double-entry table for building E',
      'When the experiment has <b>exactly two stages</b>, a table is more compact than a tree. ' +
      'Write the sample space of each stage with the elements separated by commas: ' +
      'for example <code>C, X</code> for the coin and <code>1, 2, 3, 4, 5, 6</code> for the die. ' +
      'In “highlight” you can type a piece of text (for example <code>C</code>) and the applet will mark and count ' +
      'all the boxes containing it, calculating its exact probability.',
      [
        { id: 'e1', label: 'First stage (rows)', type: 'text', value: 'C, X' },
        { id: 'e2', label: 'Second stage (columns)', type: 'text', value: '1, 2, 3, 4, 5, 6' },
        { id: 'sep', label: 'Separator when writing each box', type: 'select',
          options: [{ value: '', label: 'Nothing: C1' }, { value: '-', label: 'Script: C-1' }], value: '' },
        { id: 'marca', label: 'Highlight the boxes that contain', type: 'text', value: 'C', placeholder: 'C' },
        { type: 'presets', list: [
          { label: 'Coin and die', apply: function (c) { c.e1.value = 'C, X'; c.e2.value = '1, 2, 3, 4, 5, 6'; c.marca.value = 'C'; } },
          { label: 'Two dice', apply: function (c) { c.e1.value = '1, 2, 3, 4, 5, 6'; c.e2.value = '1, 2, 3, 4, 5, 6'; c.marca.value = '6'; c.sep.value = '-'; } },
          { label: 'Two Coins', apply: function (c) { c.e1.value = 'C, X'; c.e2.value = 'C, X'; c.marca.value = 'C'; } },
          { label: 'Dice and Ball', apply: function (c) { c.e1.value = '1, 2, 3, 4, 5, 6'; c.e2.value = 'R, N'; c.marca.value = 'R'; } }
        ] }
      ],
      function (v) {
        var E1 = leeE(v.e1, 12, 'The first stage');
        var E2 = leeE(v.e2, 12, 'The second stage');
        if (E1.length * E2.length > 120)
          throw Error('The table would have ' + (E1.length * E2.length) + ' boxes and would not be readable in class. Use shorter stages.');
        var sep = v.sep === undefined ? '' : v.sep;
        var marca = String(v.marca || '').trim();

        var E = [], marcadas = [];
        var filas = E1.map(function (a) {
          var celdas = [esc(a)];
          E2.forEach(function (b) {
            var cel = a + sep + b;
            E.push(cel);
            var hit = marca && cel.indexOf(marca) >= 0;
            if (hit) marcadas.push(cel);
            celdas.push(hit ? '<span class="ap-mark">' + esc(cel) + '</span>' : esc(cel));
          });
          return celdas;
        });

        var salida = '<div class="ap-tbl-wrap">' +
          tabla([''].concat(E2.map(function (b) { return esc(b); })), filas) + '</div>';

        var pMarca = '';
        if (marca) {
          var A = marcadas;
          var p = laplace(A, E);
          pMarca = fichas(A, 'ap-in2') +
            KD('P(\\\\text{squares with «' + esc(marca) + '»}) = \\dfrac{' + A.length + '}{' + E.length + '} = ' + fracFull(p)) +
            kvs([['Highlighted Boxes', A.length], ['Total boxes', E.length]]);
          if (!A.length) pMarca += aviso('No box contains «' + esc(marca) + '». It is an impossible event in this experiment: ' +
            K('A = \\varnothing') + ' and ' + K('P(A) = 0') + '.');
        }

        return salida +
          resultado(String(E.length), 'inner boxes, i.e ' + K('|E| = ' + E1.length + ' \\cdot ' + E2.length)) +
          pMarca +
          nota('The set of inner squares <b> is</b> the sample space: ' +
               KD('E = E_1 \\times E_2, \\qquad |E| = |E_1| \\cdot |E_2| = ' + E1.length + ' \\cdot ' + E2.length + ' = ' + E.length) +
               'This construction is called a <b>Cartesian product</b>, and it will reappear in compound experiments.') +
          nota('The margins of the table are the simple sample spaces ' + K('E_1') + ' and ' + K('E_2') +
               '. The interior is the sample space of the entire experiment. ' +
               'These same tables will reappear in conditional probability under the name of <b>contingency tables</b>.');
      });
  };

  /* ==================================================================
     8) cuentaMuestral — combinatoria cuando E no se puede dibujar
        (4.2.3.3)
     ================================================================== */
  var MODELOS = {
    VR: { lab: 'Variations with repetition: the order matters and can be repeated',
          tex: function (a, b) { return 'VR_{' + a + ',' + b + '} = ' + a + '^{' + b + '}'; },
          calc: function (a, b) { return VR(a, b); },
          crit: 'Order matters and items can be repeated.' },
    V:  { lab: 'Variations without repetition: order matters and they are not repeated',
          tex: function (a, b) { return 'V_{' + a + ',' + b + '} = \\dfrac{' + a + '!}{(' + a + '-' + b + ')!}'; },
          calc: function (a, b) { return V(a, b); },
          crit: 'Order matters and no element can be repeated.' },
    P:  { lab: 'Permutations: sort all elements',
          tex: function (a) { return 'P_{' + a + '} = ' + a + '!'; },
          calc: function (a) { return fact(a); },
          crit: 'All items are ordered, leaving none out.' },
    C:  { lab: 'Combinations: order does not matter and there is no repetition',
          tex: function (a, b) { return 'C_{' + a + ',' + b + '} = \\dbinom{' + a + '}{' + b + '} = \\dfrac{' + a + '!}{' + b + '!\\,(' + a + '-' + b + ')!}'; },
          calc: function (a, b) { return C(a, b); },
          crit: 'Order does not matter and no element is repeated.' },
    CR: { lab: 'Combinations with repetition: order does not matter and repetition is allowed',
          tex: function (a, b) { return 'CR_{' + a + ',' + b + '} = \\dbinom{' + a + '+' + b + '-1}{' + b + '}'; },
          calc: function (a, b) { return S.CR(a, b); },
          crit: 'No matter the order and the elements can be repeated.' }
  };

  R.cuentaMuestral = function (n) {
    shell(n,
      'Counting E with Combinatorics',
      'Sometimes ' + K('|E|') + ' it has millions of elements and we only need <b>count it</b>, not list it. ' +
      'Write down how many different items are available (<code>n</code>) and how many are chosen (<code>m</code>), ' +
      'and select the model. Football pool example: <code>n = 3</code> symbols, <code>m = 14</code> boxes, ' +
      'variations with repetition. Before looking at the result, you decide two things: does the order matter? Can they be repeated?',
      [
        { id: 'modelo', label: 'Combinatorial model', type: 'select',
          options: Object.keys(MODELOS).map(function (k2) { return { value: k2, label: MODELOS[k2].lab }; }),
          value: 'VR' },
        { id: 'n', label: 'n: available items', type: 'number', value: 3, min: 0, max: 400 },
        { id: 'm', label: 'm: elements that are chosen', type: 'number', value: 14, min: 0, max: 400 },
        { id: 'orden', label: 'Do you think order matters?', type: 'select',
          options: [{ value: 'si', label: 'Yes, the order matters' }, { value: 'no', label: 'Order does not matter' }], value: 'si' },
        { id: 'rep', label: 'Do you think they can be repeated?', type: 'select',
          options: [{ value: 'si', label: 'Yes, they can be repeated' }, { value: 'no', label: 'They cannot be repeated' }], value: 'si' },
        { type: 'presets', list: [
          { label: '14-match football pool', title: '3 symbols in 14 squares',
            apply: function (c) { c.modelo.value = 'VR'; c.n.value = 3; c.m.value = 14; c.orden.value = 'si'; c.rep.value = 'si'; } },
          { label: 'Lottery 6 of 49', title: 'Order does not matter and there is no repetition',
            apply: function (c) { c.modelo.value = 'C'; c.n.value = 49; c.m.value = 6; c.orden.value = 'no'; c.rep.value = 'no'; } },
          { label: '4-digit PIN', apply: function (c) { c.modelo.value = 'VR'; c.n.value = 10; c.m.value = 4; c.orden.value = 'si'; c.rep.value = 'si'; } },
          { label: '5-digit numbers without repeating', apply: function (c) { c.modelo.value = 'V'; c.n.value = 9; c.m.value = 5; c.orden.value = 'si'; c.rep.value = 'no'; } },
          { label: 'Ice cream of 3 flavors among 12', apply: function (c) { c.modelo.value = 'C'; c.n.value = 12; c.m.value = 3; c.orden.value = 'no'; c.rep.value = 'no'; } },
          { label: 'Podium of 8 runners', apply: function (c) { c.modelo.value = 'V'; c.n.value = 8; c.m.value = 3; c.orden.value = 'si'; c.rep.value = 'no'; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.n, 0, 400, 'The number of items available n');
        var mm = entero(v.m, 0, 400, 'The number of elements to be chosen m');
        var mod = MODELOS[v.modelo];
        if (v.modelo === 'V' && mm > nn)
          throw Error('In variations without repetition it is necessary m ≤ n: you can not choose ' + mm + ' elements other than solo ' + nn + '.');
        if (v.modelo === 'C' && mm > nn)
          throw Error('In the combinations you need m ≤ n: you can not choose ' + mm + ' elements other than solo ' + nn + '.');
        if (v.modelo === 'P' && nn > 170)
          throw Error('The factorial of ' + nn + ' it is a huge number. Use n ≤ 170 in this applet.');

        var total = mod.calc(nn, mm);
        if (total <= 0n) throw Error('With these values there is no possible case. Review n and m.');

        /* Modelo que corresponde a las respuestas del alumno */
        var suyo = v.orden === 'si' ? (v.rep === 'si' ? 'VR' : 'V') : (v.rep === 'si' ? 'CR' : 'C');
        var coincide = suyo === v.modelo || (v.modelo === 'P' && suyo === 'V' && mm === nn);

        var pUno = frac(1, 1);
        var esGrande = total > 9007199254740991n;
        var probaLinea = esGrande
          ? 'The probability of getting a particular result is ' + K('1 / ' + bigTex(total)) + ', a number so small that it does not fit on the screen.'
          : (function () {
              var f = frac(1, Number(total));
              pUno = f;
              return 'If all the results were equally likely, getting one right would have probability ' +
                     K(fracTex(f)) + K('\\approx ' + kf(fVal(f), 10)) + '.';
            })();

        var segundos = Number(total < 1000000000000n ? total : 1000000000000n);
        var escala = '';
        if (Number.isFinite(segundos) && segundos > 100) {
          var q = segundos, u = 'segundos';
          if (q > 60) { q /= 60; u = 'minutos'; }
          if (q > 60 && u === 'minutos') { q /= 60; u = 'horas'; }
          if (q > 24 && u === 'horas') { q /= 24; u = 'días'; }
          if (q > 365 && u === 'días') { q /= 365; u = 'years'; }
          escala = nota('<b>To put it in perspective.</b> If you filled in one result per second, without sleeping, it would take <b>' +
            nc(q, 2) + ' ' + ({ segundos: 'seconds', minutos: 'minutes', horas: 'hours', 'días': 'days' }[u] || u) + '</b> to exhaust the sample space. This is the most honest way to explain why ' +
            '“My turn will come” is not a financial strategy.');
        }

        var filasCrit = [
          ['Order matters, with repetition', 'Variations with repetition', K('VR_{n,m} = n^m')],
          ['Order matters, without repetition', 'Variations without repetition', K('V_{n,m} = \\dfrac{n!}{(n-m)!}')],
          ['All are ordered', 'Permutations', K('P_n = n!')],
          ['Order does not matter, without repetition', 'Combinations', K('C_{n,m} = \\dbinom{n}{m}')],
          ['Order does not matter, with repetition', 'Combinations with repetition', K('CR_{n,m} = \\dbinom{n+m-1}{m}')]
        ];

        return resultado(bigTxt(total), 'possible results: ' + K('|E| = ' + bigTex(total))) +
          KD('|E| = ' + mod.tex(nn, mm) + ' = ' + bigTex(total)) +
          (coincide
            ? bien('Your two answers (“' + (v.orden === 'si' ? 'the Order Matters' : 'order does not matter') + '» and «' +
                   (v.rep === 'si' ? 'repeat' : 'do not repeat') + '”) fit the chosen model.')
            : aviso('Careful: with your answers (“' + (v.orden === 'si' ? 'the Order Matters' : 'order does not matter') + '» and «' +
                    (v.rep === 'si' ? 'repeat' : 'do not repeat') + '”) the right model would be <b>' +
                    MODELOS[suyo].lab.split(':')[0] + '</b>, not the one you selected. Review the decision criteria.')) +
          nota('Criteria for the chosen model: ' + mod.crit) +
          tabla(['Criterion', 'Model', 'Formula'], filasCrit) +
          nota(probaLinea) + escala +
          nota('Remember the Convention ' + K('0! = 1') + ' and that these formulas only <b> count</b> the sample space: ' +
               'they say nothing about whether its elements are equally likely. That has to be checked separately.');
      });
  };

  /* ==================================================================
     9) dalembert — el error de D'Alembert (4.2.4.1)
     ================================================================== */
  R.dalembert = function (n) {
    shell(n,
      'D\'Alembert\'s Error',
      'We toss several coins at once and count the heads. A student writes ' +
      K('E_{\\text{bad}} = \\{0\\text{ heads}, 1\\text{ head}, 2\\text{ heads}\\}') +
      ' and concludes that ' + K('P(1\\text{ face}) = 1/3') + '. It is a classic mistake, and it was made by a great mathematician of the eighteenth century. ' +
      'Choose how many coins are tossed (start with <code>2</code>) and how many heads you are interested in (e.g. <code>1</code>). ' +
      'Compare the two answers and, if you like, simulate many tosses to see which one is right.',
      [
        { id: 'k', label: 'Number of coins', type: 'number', value: 2, min: 2, max: 5 },
        { id: 'r', label: 'Number of heads you are interested in', type: 'number', value: 1, min: 0, max: 5 },
        { id: 'sim', label: 'Simulated tosses', type: 'number', value: 5000, min: 0, max: 200000 },
        { id: 'semilla', label: 'Random seed (integer)', type: 'number', value: 11, min: 1, max: 999999 },
        { type: 'presets', list: [
          { label: 'The original case: 2 coins, 1 head', apply: function (c) { c.k.value = 2; c.r.value = 1; } },
          { label: '2 coins, 2 heads', apply: function (c) { c.k.value = 2; c.r.value = 2; } },
          { label: '3 coins, 2 heads', apply: function (c) { c.k.value = 3; c.r.value = 2; } },
          { label: '4 coins, 2 heads', apply: function (c) { c.k.value = 4; c.r.value = 2; } }
        ] }
      ],
      function (v) {
        var k = entero(v.k, 2, 5, 'The number of coins');
        var r = entero(v.r, 0, k, 'The number of heads');
        if (r > k) throw Error('You cannot ask for ' + r + ' heads if you only toss ' + k + ' coins.');
        var N = entero(v.sim, 0, 200000, 'The number of simulated tosses');
        var semilla = entero(v.semilla, 1, 999999, 'The seed');

        /* Espacio muestral correcto: todas las secuencias de C y X */
        var caras = [];
        for (var i = 0; i < k; i++) caras.push(['C', 'X']);
        var E = producto(caras, '');
        var A = E.filter(function (s) {
          var c = 0;
          for (var j = 0; j < s.length; j++) if (s.charAt(j) === 'C') c++;
          return c === r;
        });
        var pBien = laplace(A, E);
        var pMal = frac(1, k + 1);

        /* Árbol solo para 2 o 3 monedas: con más, la figura se satura */
        var fig = '';
        var ramaM = function (nivel, camino) {
            var nodo = { lab: nivel === 0 ? '' : camino[camino.length - 1] };
            if (nivel === k) {
              nodo.camino = camino.join('');
              nodo.color = camino.filter(function (x) { return x === 'C'; }).length === r ? COL.verde : COL.azul;
              return nodo;
            }
            nodo.hijos = ['C', 'X'].map(function (op) {
              var h = ramaM(nivel + 1, camino.concat([op]));
              h.p = frac(1, 2); h.lab = op;
              h.color = op === 'C' ? COL.azul : COL.gris;
              return h;
            });
          return nodo;
        };
        if (k <= 3) {
          fig = arbol(ramaM(0, []), {
            cap: 'Each final branch is equally likely: that is the reliable sample space.',
            label: 'Tree with ' + k + ' coins', pasoX: 210, pasoY: 58
          });
        }

        /* Simulación opcional */
        var simu = '';
        if (N > 0) {
          var g = rng(semilla), exitos = 0;
          for (var t = 0; t < N; t++) {
            var c2 = 0;
            for (var j2 = 0; j2 < k; j2++) if (g() < 0.5) c2++;
            if (c2 === r) exitos++;
          }
          var fr = exitos / N;
          simu = barras([
            ['Simulation (' + bigTxt(BigInt(N)) + ' tosses)', fr, nc(fr, 4), false],
            ['Correct answer ' + esc(fracTxt(pBien)), fVal(pBien), nc(fVal(pBien), 4), true],
            ['D\'Alembert\'s answer ' + esc(fracTxt(pMal)), fVal(pMal), nc(fVal(pMal), 4), false]
          ]) + kvs([['Simulated tosses', bigTxt(BigInt(N))],
                    ['Times with ' + r + ' heads', bigTxt(BigInt(exitos))],
                    ['Relative frequency', nc(fr, 4)]]);
        }

        var Emal = [];
        for (var q = 0; q <= k; q++) Emal.push(q + (q === 1 ? ' head' : ' heads'));

        return fig +
          '<div class="ap-grid2">' +
          tarjeta('Deceptive sample space', fichas(Emal, 'ap-dup') +
            KD('P(' + r + (r === 1 ? '\\text{ head}) = ' : '\\text{ heads}) = ') + '' + fracTex(pMal)) +
            '<p>It has ' + (k + 1) + ' elements, but <b>they are not equally likely</b>.</p>', 'ap-card-ko') +
          tarjeta('Reliable sample space', fichas(E, 'ap-in') +
            KD('P(' + r + (r === 1 ? '\\text{ head}) = ' : '\\text{ heads}) = ') + '\\dfrac{' + A.length + '}{' + E.length + '} = ' + fracTex(pBien)) +
            '<p>It has ' + K('2^{' + k + '} = ' + E.length) + ' equiprobable branches.</p>', 'ap-card-ok') +
          '</div>' +
          fichas(A, 'ap-in2') +
          resultado(fracTxt(pBien), 'the correct probability of obtaining ' + r + (r === 1 ? ' head' : ' heads')) +
          simu +
          nota('<b>Where is the mistake?</b> The set ' + K('\\{0, 1, \\ldots, ' + k + '\\}') +
               ' is not wrong as a <i>description</i> of the experiment, but its elements do not have the same probability: ' +
               'with ' + k + ' coins, “' + r + (r === 1 ? ' head' : ' heads') + '” can be obtained in ' + A.length +
               ' different ways, while “all heads” in only one.') +
          nota('Laplace\'s rule ' + K('P(A) = \\dfrac{\\text{favourable cases}}{\\text{possible cases}}') +
               ' can <b>only</b> be applied when all elementary events are equally likely. ' +
               'That is why, when an experiment is done in stages, the reliable sample space is always that of the ' +
               '<b>final branches of the tree</b>.');
      });
  };

  /* ==================================================================
     10) tresMonedas — tres monedas: E, sucesos y recuentos (4.2.4.2)
     ================================================================== */
  R.tresMonedas = function (n) {
    shell(n,
      'Three coins: counting by number of heads',
      'We toss several coins and write down the complete sequence of heads (C) and tails (X). ' +
      'Choose the number of coins (start with <code>3</code>) and the number of heads you want to study (e.g. <code>2</code>). ' +
      'Tick “group” to see how the branches are distributed according to the number of heads: that distribution is nothing but ' +
      'the combinatorial numbers.',
      [
        { id: 'k', label: 'Number of coins', type: 'range', value: 3, min: 1, max: 6, step: 1 },
        { id: 'r', label: 'Number of heads you are interested in', type: 'number', value: 2, min: 0, max: 6 },
        { id: 'agrupa', label: 'Group branches by number of heads', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Three coins, two heads', apply: function (c) { c.k.value = 3; c.r.value = 2; } },
          { label: 'Three coins, three heads', apply: function (c) { c.k.value = 3; c.r.value = 3; } },
          { label: 'Two coins, one head', apply: function (c) { c.k.value = 2; c.r.value = 1; } },
          { label: 'Five coins, three heads', apply: function (c) { c.k.value = 5; c.r.value = 3; } }
        ] }
      ],
      function (v) {
        var k = entero(v.k, 1, 6, 'The number of coins');
        var r = entero(v.r, 0, 6, 'The number of heads');
        if (r > k) throw Error('With ' + k + ' coins you cannot get ' + r + ' heads. Reduce the number of heads or increase the number of coins.');

        var listas = [];
        for (var i = 0; i < k; i++) listas.push(['C', 'X']);
        var E = producto(listas, '');
        function cuentaC(s) { var c = 0; for (var j = 0; j < s.length; j++) if (s.charAt(j) === 'C') c++; return c; }
        var A = E.filter(function (s) { return cuentaC(s) === r; });
        var p = laplace(A, E);

        var filas = [], suma = 0, sumaP = frac(0, 1);
        for (var q = 0; q <= k; q++) {
          var grupo = E.filter(function (s) { return cuentaC(s) === q; });
          var pq = laplace(grupo, E);
          suma += grupo.length;
          sumaP = fSuma(sumaP, pq);
          filas.push({
            celdas: [q + (q === 1 ? ' head' : ' heads'),
                     K('\\dbinom{' + k + '}{' + q + '} = ' + bigTxt(C(k, q))),
                     grupo.join(', '),
                     K(fracTex(pq))],
            clase: q === r ? 'ap-hi' : ''
          });
        }
        filas.push({ celdas: ['Total', K('2^{' + k + '} = ' + E.length), String(suma) + ' branches', K(fracTex(sumaP))], clase: 'ap-tot' });

        return fichas(E, 'ap-in') +
          KD('E = ' + setTex(E, E) + ', \\qquad |E| = 2^{' + k + '} = ' + E.length) +
          (v.agrupa ? tabla(['Description', 'Number of branches', 'Specific Branches', 'Probability'], filas) : '') +
          fichas(A, 'ap-in2') +
          resultado(fracTxt(p), 'probability of getting exactly ' + r + (r === 1 ? ' head' : ' heads')) +
          KD('P(' + r + (r === 1 ? '\\text{ head}) = ' : '\\text{ heads}) = ') + '\\dfrac{\\dbinom{' + k + '}{' + r + '}}{2^{' + k + '}} = \\dfrac{' +
             bigTxt(C(k, r)) + '}{' + E.length + '} = ' + fracFull(p)) +
          nota('The description “' + Array.apply(null, new Array(k + 1)).map(function (x, i2) {
                 return i2 + (i2 === 1 ? ' head' : ' heads'); }).join(', ') +
               '” is valid as a description, but it has only ' + (k + 1) + ' elements, which are <b>not equally likely</b>. ' +
               'The equally likely sample space has ' + K('2^{' + k + '} = ' + E.length) + ' elements.') +
          nota('Look at the column of the number of branches: ' +
               (function () { var L = []; for (var q3 = 0; q3 <= k; q3++) L.push(bigTxt(C(k, q3))); return L.join(' + '); })() +
               ' = ' + E.length + '. You have just reconstructed the <b>binomial coefficients</b> and a row of Pascal\'s triangle. ' +
               'With them you are just one step from the binomial distribution.');
      });
  };

  /* ==================================================================
     11) devolucion — con y sin devolución (4.2.4.3)
     ================================================================== */
  R.devolucion = function (n) {
    shell(n,
      'With and without replacement',
      'In a box there are different balls and we draw several, <b>noting the order</b>. ' +
      'Write the balls separated by commas (for example <code>B, N, R</code> for white, black and red) ' +
      'and how many draws you make (e.g. <code>2</code>). ' +
      'The applet builds <b>both</b> sample spaces at once so that you can see exactly which elements disappear ' +
      'when the ball is not replaced.',
      [
        { id: 'bolas', label: 'Balls in the urn (separated by commas)', type: 'text', value: 'B, N, R' },
        { id: 'm', label: 'Number of draws', type: 'number', value: 2, min: 1, max: 4 },
        { id: 'cual', label: 'Space you want to highlight', type: 'select', options: [
          { value: 'con', label: 'With replacement (the ball is returned)' },
          { value: 'sin', label: 'Without replacement (the ball is not returned)' }
        ], value: 'con' },
        { type: 'presets', list: [
          { label: 'Three balls, two draws', apply: function (c) { c.bolas.value = 'B, N, R'; c.m.value = 2; } },
          { label: 'Four balls, two draws', apply: function (c) { c.bolas.value = 'B, N, R, V'; c.m.value = 2; } },
          { label: 'Three balls, three draws', apply: function (c) { c.bolas.value = 'B, N, R'; c.m.value = 3; } },
          { label: 'Two balls, three draws', apply: function (c) { c.bolas.value = 'B, N'; c.m.value = 3; } }
        ] }
      ],
      function (v) {
        var B = leeE(v.bolas, 6, 'The balls of the urn');
        var m = entero(v.m, 1, 4, 'The number of draws');
        if (Math.pow(B.length, m) > 64)
          throw Error('With ' + B.length + ' balls and ' + m + ' draws would give ' + Math.pow(B.length, m) +
                      ' results: too many to list in class. Reduce the balls or the draws.');

        /* Generamos las tuplas como listas de bolas: así detectamos las
           repeticiones sin depender de cómo se escriba cada etiqueta. */
        var tuplas = [[]];
        for (var i = 0; i < m; i++) {
          var nuevas = [];
          tuplas.forEach(function (t) {
            B.forEach(function (b) { nuevas.push(t.concat([b])); });
          });
          tuplas = nuevas;
        }
        var Econ = tuplas.map(function (t) { return t.join(''); });
        var Esin = tuplas.filter(function (t) {
          var vistos = {}, ok = true;
          t.forEach(function (b) { if (vistos[b]) ok = false; vistos[b] = 1; });
          return ok;
        }).map(function (t) { return t.join(''); });
        var perdidos = D(Econ, Esin);

        var repetidos = m > B.length;
        var cardCon = Math.pow(B.length, m);
        var cardSin = repetidos ? 0 : Number(V(B.length, m));

        var destaca = v.cual === 'con';
        var pElemCon = frac(1, cardCon);
        var pElemSin = cardSin ? frac(1, cardSin) : null;

        return '<div class="ap-grid2">' +
          tarjeta('With replacement', fichas(Econ, destaca ? 'ap-in' : '') +
            KD('|E| = VR_{' + B.length + ',' + m + '} = ' + B.length + '^{' + m + '} = ' + cardCon) +
            '<p>Each result has probability ' + K(fracTex(pElemCon)) + '.</p>',
            destaca ? 'ap-card-ok' : '') +
          tarjeta('Without replacement', fichas(Esin, destaca ? '' : 'ap-in') +
            (repetidos
              ? '<p>It is impossible: you cannot draw ' + m + ' balls without replacement from an urn with ' + B.length + '.</p>'
              : KD('|E| = V_{' + B.length + ',' + m + '} = \\dfrac{' + B.length + '!}{(' + B.length + '-' + m + ')!} = ' + cardSin) +
                '<p>Each result has probability ' + K(fracTex(pElemSin)) + '.</p>'),
            destaca ? '' : 'ap-card-ok') +
          '</div>' +
          resultado(cardCon + ' compared with ' + cardSin, 'results with replacement compared with without replacement') +
          tarjeta('Results that disappear when the ball is not replaced',
            fichas(perdidos, 'ap-out') +
            '<p>They are exactly those that repeat some ball: ' + perdidos.length + ' of the ' + cardCon + '.</p>', 'ap-card-avi') +
          nota('The statement changes two words and the sample space loses ' + perdidos.length + ' elements. ' +
               '“With/without replacement” is the easiest piece of information to overlook when reading a problem, ' +
               'and it is exactly what will distinguish <b>independent</b> from <b>dependent</b> events.') +
          nota('Look at the detail: in both cases we write down the <b>order</b>, so BN and NB are different results. ' +
               'If the statement said “two balls are drawn at once”, order would no longer count and combinations would have to be used.');
      });
  };

  /* ==================================================================
     12) tiposSuceso — los cinco tipos fundamentales (4.3.1)
     ================================================================== */
  function clasificaSuceso(A, E) {
    if (!A.length) return 'imposible';
    if (A.length === E.length) return 'seguro';
    return A.length === 1 ? 'elemental' : 'compuesto';
  }
  var NOMBRE_TIPO = {
    elemental: 'Elemental', compuesto: 'Compound',
    seguro: 'Certain', imposible: 'Impossible'
  };

  R.tiposSuceso = function (n) {
    shell(n,
      'The five types of events',
      'An <b>event</b> is any subset of the sample space. Write first ' + K('E') +
      ' and then the event ' + K('A') + ', always with the elements separated by commas. ' +
      'Example: ' + K('E') + ' = <code>1, 2, 3, 4, 5, 6</code> and ' + K('A') + ' = <code>2, 4, 6</code>. ' +
      'To write the impossible event, leave the ' + K('A') + ' empty. ' +
      'Before looking at the result, choose in the drop-down what type you think it is.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1, 2, 3, 4, 5, 6' },
        { id: 'A', label: 'Event A (empty = impossible event)', type: 'text', value: '2, 4, 6' },
        { id: 'tipo', label: 'You think A is...', type: 'select', options: [
          { value: 'elemental', label: 'Elementary (a single element)' },
          { value: 'compuesto', label: 'Compound (two or more elements)' },
          { value: 'seguro', label: 'Certain (coincides with E)' },
          { value: 'imposible', label: 'Impossible (it is the empty set)' }
        ], value: 'compuesto' },
        { type: 'presets', list: [
          { label: 'Getting an even number', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '2, 4, 6'; } },
          { label: 'Getting a 4', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '4'; } },
          { label: 'Getting less than 7', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '1, 2, 3, 4, 5, 6'; } },
          { label: 'Getting a 9', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = ''; } },
          { label: 'Coin: heads comes up', apply: function (c) { c.E.value = 'C, X'; c.A.value = 'C'; } },
          { label: 'Last digit even', apply: function (c) { c.E.value = '0, 1, 2, 3, 4, 5, 6, 7, 8, 9'; c.A.value = '0, 2, 4, 6, 8'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E, 30, 'The sample space E');
        var A = leeSuceso(v.A, E, 'The Event A');
        var Ac = Co(E, A);
        var tipo = clasificaSuceso(A, E);
        var acierto = tipo === v.tipo;

        var union = U(A, Ac), inter = I(A, Ac), doble = Co(E, Ac);
        var pA = laplace(A, E), pAc = laplace(Ac, E);

        var filas = [
          ['Elemental', 'Formed by a single element of E', K('\\{x\\} \\subseteq E'),
            insignia(tipo === 'elemental' ? 'it is this one' : 'no', tipo === 'elemental' ? 'si' : 'info')],
          ['Compound', 'Formed by two or more elementary events', K('|A| \\ge 2'),
            insignia(tipo === 'compuesto' ? 'it is this one' : 'no', tipo === 'compuesto' ? 'si' : 'info')],
          ['Certain', 'It always happens; coincides with E', K('E'),
            insignia(tipo === 'seguro' ? 'it is this one' : 'no', tipo === 'seguro' ? 'si' : 'info')],
          ['Impossible', 'It never happens; it is the empty set', K('\\varnothing'),
            insignia(tipo === 'imposible' ? 'it is this one' : 'no', tipo === 'imposible' ? 'si' : 'info')],
          ['Opposite', 'All elements of E that are not in A', K('\\overline{A} = E - A'),
            K(setTex(Ac, E))]
        ];

        var fig = venn({ n: 2, pinta: ['a'], color: COL.azulClaro,
          A: A, B: Ac, E: E, nombres: ['A', '~A'],
          cap: 'The rectangle is always E. Event A and its opposite cover all E and do not overlap.',
          label: 'Venn diagram of A and its opposite' });

        return fig +
          (acierto
            ? bien('Correct: ' + K('A') + ' it is an event <b>' + NOMBRE_TIPO[tipo].toLowerCase() + '</b>.')
            : aviso('Not quite. With ' + A.length + (A.length === 1 ? ' element' : ' elements') + ' of the ' + E.length +
                    ' of ' + K('E') + ', the event ' + K('A') + ' is <b>' + NOMBRE_TIPO[tipo].toLowerCase() + '</b>.')) +
          tabla(['Type', 'Definition', 'Notation', 'Your event A'], filas) +
          KD('E = ' + setTex(E, E) + ', \\quad A = ' + setTex(A, E) + ', \\quad \\overline{A} = ' + setTex(Ac, E)) +
          kvs([['Cardinal of E', E.length], ['Cardinal of A', A.length],
               ['P(A)', fracTxt(pA)], ['P(contrary to A)', fracTxt(pAc)]]) +
          tabla(['Property of the opposite', 'Calculation with your data', 'Is it true?'], [
            [K('\\overline{A} = E - A'), K(setTex(Ac, E)), insignia('yes', 'si')],
            [K('A \\cup \\overline{A} = E'), K(setTex(union, E)), insignia(igual(union, E) ? 'yes' : 'no', igual(union, E) ? 'si' : 'no')],
            [K('A \\cap \\overline{A} = \\varnothing'), K(setTex(inter, E)), insignia(inter.length ? 'no' : 'yes', inter.length ? 'no' : 'si')],
            [K('\\overline{\\overline{A}} = A'), K(setTex(doble, E)), insignia(igual(doble, A) ? 'yes' : 'no', igual(doble, A) ? 'si' : 'no')],
            [K('P(A) + P(\\overline{A}) = 1'), K(fracTex(pA) + ' + ' + fracTex(pAc) + ' = ' + fracTex(fSuma(pA, pAc))),
              insignia(fIgual(fSuma(pA, pAc), frac(1, 1)) ? 'yes' : 'no', fIgual(fSuma(pA, pAc), frac(1, 1)) ? 'si' : 'no')]
          ]) +
          nota('An event and its opposite <b>cover the whole</b> sample space and <b>do not overlap</b> at all. ' +
               'That pair of properties is what will make the total probability theorem work.') +
          nota('The opposite event is written in four different ways and should be recognized all: ' +
               K('\\overline{A} = A^{c} = A\' = E - A') + '.');
      });
  };

  /* ==================================================================
     13) vennTipos — las cuatro imágenes que hay que grabar (4.3.2)
     ================================================================== */
  var SITUACIONES = {
    contrario:     { lab: 'An event and its opposite', E: '1, 2, 3, 4, 5, 6', A: '1, 5', B: '2, 3, 4, 6' },
    incompatibles: { lab: 'Mutually exclusive events (disjoint)', E: '1, 2, 3, 4, 5, 6', A: '1, 3', B: '2' },
    compatibles:   { lab: 'Consistent events', E: '1, 2, 3, 4, 5, 6', A: '1, 2, 3', B: '2, 4, 6' },
    inclusion:     { lab: 'Inclusion of events', E: '1, 2, 3, 4, 5, 6', A: '3, 6', B: '1, 3, 4, 6' }
  };
  var REGIONES = [
    { value: 'A', label: 'A', pinta: ['a', 'ab'] },
    { value: 'B', label: 'B', pinta: ['b', 'ab'] },
    { value: 'AB', label: 'A ∩ B (both at the same time)', pinta: ['ab'] },
    { value: 'AuB', label: 'A ∪ B (at least one)', pinta: ['a', 'ab', 'b'] },
    { value: 'noA', label: 'Contrary to A', pinta: ['b', 'out'] },
    { value: 'soloA', label: 'Only A (A but not B)', pinta: ['a'] },
    { value: 'nada', label: 'Without shading', pinta: [] }
  ];

  R.vennTipos = function (n) {
    shell(n,
      'The types of events in a Venn diagram',
      'The rectangle always represents the sample space ' + K('E') + ' and every event is an inner region. ' +
      'Write ' + K('E') + ', ' + K('A') + ' and ' + K('B') + ' with elements separated by commas ' +
      '(for example ' + K('E') + ' = <code>1, 2, 3, 4, 5, 6</code>, ' + K('A') + ' = <code>1, 2, 3</code>, ' +
      K('B') + ' = <code>2, 4, 6</code>) and choose which region you want to paint. ' +
      'The stage buttons load the four classic diagrams that you should remember.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1, 2, 3, 4, 5, 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '1, 2, 3' },
        { id: 'B', label: 'Event B', type: 'text', value: '2, 4, 6' },
        { id: 'reg', label: 'Region you want to paint', type: 'select',
          options: REGIONES.map(function (r) { return { value: r.value, label: r.label }; }), value: 'AB' },
        { id: 'nums', label: 'Write the elements within regions', type: 'check', value: true },
        { type: 'presets', list: Object.keys(SITUACIONES).map(function (k2) {
            return { label: SITUACIONES[k2].lab, apply: function (c) {
              c.E.value = SITUACIONES[k2].E; c.A.value = SITUACIONES[k2].A; c.B.value = SITUACIONES[k2].B;
            } };
          }) }
      ],
      function (v) {
        var E = leeE(v.E, 24, 'The sample space E');
        var A = leeSuceso(v.A, E, 'The Event A');
        var B = leeSuceso(v.B, E, 'The event B');
        var reg = REGIONES.filter(function (r) { return r.value === v.reg; })[0] || REGIONES[2];

        var inter = I(A, B), union = U(A, B);
        var disj = inter.length === 0;
        var compl = disj && igual(union, E);
        var incAB = subset(A, B), incBA = subset(B, A);

        var cual = compl ? 'contrario'
          : disj ? 'incompatibles'
          : (incAB || incBA) ? 'inclusion' : 'compatibles';

        var fig = venn({
          n: 2, pinta: reg.pinta, color: COL.azulClaro,
          A: A, B: B, E: v.nums ? E : null, nombres: ['A', 'B'],
          cap: 'Painted region: ' + esc(reg.label) + '. The whole rectangle is E.',
          label: 'Venn diagram of A and B with region ' + reg.label
        });

        var descripciones = {
          contrario: 'A and B are <b>complementary</b>: they do not overlap and together they cover all of E. Therefore ' +
                     K('B = \\overline{A}') + '.',
          incompatibles: 'A and B are <b>mutually exclusive</b> (disjoint): ' + K('A \\cap B = \\varnothing') +
                     '. They cannot happen at the same time, but they do <b>not</b> cover all of E, so they are not complementary.',
          compatibles: 'A and B are <b>compatible</b>: they share the elements ' + esc(inter.join(', ')) +
                     'So they can happen simultaneously.',
          inclusion: 'There is <b>inclusion</b>: ' + (incAB ? K('A \\subset B') : K('B \\subset A')) +
                     '. Whenever the smaller one happens, the larger one happens too.'
        };

        var filasP = [
          [K('P(A)'), K(fracTex(laplace(A, E))), String(A.length) + ' of ' + E.length],
          [K('P(B)'), K(fracTex(laplace(B, E))), String(B.length) + ' of ' + E.length],
          [K('P(A \\cap B)'), K(fracTex(laplace(inter, E))), String(inter.length) + ' of ' + E.length],
          [K('P(A \\cup B)'), K(fracTex(laplace(union, E))), String(union.length) + ' of ' + E.length]
        ];

        return fig +
          tarjeta('Situation detected: ' + SITUACIONES[cual].lab, '<p>' + descripciones[cual] + '</p>',
            cual === 'compatibles' ? '' : 'ap-card-ok') +
          KD('A = ' + setTex(A, E) + ', \\quad B = ' + setTex(B, E) + ', \\quad A \\cap B = ' + setTex(inter, E) +
             ', \\quad A \\cup B = ' + setTex(union, E)) +
          tabla(['Probability', 'Exact value', 'Cases'], filasP) +
          ((incAB || incBA)
            ? nota('Probabilistic Reading of Inclusion: Yes ' + (incAB ? K('A \\subset B') : K('B \\subset A')) +
                   ', then ' + (incAB ? K('P(A) \\le P(B)') : K('P(B) \\le P(A)')) +
                   '. The bigger event is “easier.”')
            : '') +
          nota('Change the shaded region and see which elements are left inside. The four classic diagrams are: ' +
               'an event and its opposite, two mutually exclusive events, two compatible events, and inclusion. ' +
               'Internalising now that “E = rectangle” and “event = inner region” will save you many mistakes later.');
      });
  };

  /* ==================================================================
     14) relaciones — compatibles, complementarios, inclusión (4.3.3)
     ================================================================== */
  R.relaciones = function (n) {
    shell(n,
      'Relationships between events',
      'Write ' + K('E') + ' and two or three events, always with the elements separated by commas. ' +
      'Example of the lottery draw in which we only look at the last figure: ' + K('E') + ' = <code>0, 1, 2, 3, 4, 5, 6, 7, 8, 9</code>, ' +
      K('A') + ' = <code>0, 1, 2, 3</code> (less than 4), ' + K('B') + ' = <code>0, 2, 4, 6, 8</code> (par) and ' +
      K('C') + ' = <code>6, 7, 8, 9</code> (greater than 5). ' +
      'Leave ' + K('C') + ' empty if you only want to study two events. ' +
      'The applet analyses all pairs and tells you whether they are compatible, mutually exclusive, complementary or whether there is inclusion.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '0, 1, 2, 3, 4, 5, 6, 7, 8, 9' },
        { id: 'A', label: 'Event A', type: 'text', value: '0, 1, 2, 3' },
        { id: 'B', label: 'Event B', type: 'text', value: '0, 2, 4, 6, 8' },
        { id: 'C', label: 'Event C (optional)', type: 'text', value: '6, 7, 8, 9' },
        { type: 'presets', list: [
          { label: 'Last digit of the lottery', apply: function (c) {
            c.E.value = '0, 1, 2, 3, 4, 5, 6, 7, 8, 9'; c.A.value = '0, 1, 2, 3'; c.B.value = '0, 2, 4, 6, 8'; c.C.value = '6, 7, 8, 9'; } },
          { label: 'Die: A, B and C from the book', apply: function (c) {
            c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '1, 2, 3'; c.B.value = '1, 3, 5'; c.C.value = '2, 4, 6'; } },
          { label: 'Complementary: even and odd', apply: function (c) {
            c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '2, 4, 6'; c.B.value = '1, 3, 5'; c.C.value = ''; } },
          { label: 'Inclusion: D within A', apply: function (c) {
            c.E.value = '1, 2, 3, 4, 5, 6'; c.A.value = '1, 2, 3'; c.B.value = '1, 3'; c.C.value = ''; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E, 24, 'The sample space E');
        var A = leeSuceso(v.A, E, 'The Event A');
        var B = leeSuceso(v.B, E, 'The event B');
        var Cs = String(v.C || '').trim() ? leeSuceso(v.C, E, 'The event C') : null;
        if (!A.length && !B.length) throw Error('Write at least one event with elements. Example of A: 1, 2, 3');

        var sucesos = [['A', A], ['B', B]];
        if (Cs) sucesos.push(['C', Cs]);

        var parejas = [];
        for (var i = 0; i < sucesos.length; i++) {
          for (var j = i + 1; j < sucesos.length; j++) parejas.push([sucesos[i], sucesos[j]]);
        }

        var filas = parejas.map(function (par) {
          var X = par[0], Y = par[1];
          var inter = I(X[1], Y[1]), union = U(X[1], Y[1]);
          var disj = inter.length === 0;
          var compl = disj && igual(union, E);
          var inc = subset(X[1], Y[1]) ? X[0] + ' ⊂ ' + Y[0]
                  : subset(Y[1], X[1]) ? Y[0] + ' ⊂ ' + X[0] : '—';
          var etiqueta = compl ? insignia('complementary', 'si')
            : disj ? insignia('mutually exclusive', 'avi') : insignia('compatible', 'info');
          return [X[0] + ' and ' + Y[0], K(setTex(inter, E)), K(setTex(union, E)), etiqueta, inc];
        });

        var filasTipo = sucesos.map(function (s) {
          var t = clasificaSuceso(s[1], E);
          return [s[0], K(setTex(s[1], E)), String(s[1].length), NOMBRE_TIPO[t],
                  K(fracTex(laplace(s[1], E))), K(setTex(Co(E, s[1]), E))];
        });

        var fig = venn({
          n: Cs ? 3 : 2, pinta: [], A: A, B: B, C: Cs || [], E: E,
          nombres: ['A', 'B', 'C'],
          cap: 'Each element of E is written in its own region.',
          label: 'Venn diagram with defined events'
        });

        var comentarios = [];
        parejas.forEach(function (par) {
          var X = par[0], Y = par[1];
          var inter = I(X[1], Y[1]);
          if (!inter.length && igual(U(X[1], Y[1]), E))
            comentarios.push(X[0] + ' and ' + Y[0] + ' are complementary: in addition to not overlapping, between the two cover everything ' + K('E') + '.');
          else if (!inter.length)
            comentarios.push(X[0] + ' and ' + Y[0] + ' are mutually exclusive, but <b>not</b> complementary: their union is ' +
              K(setTex(U(X[1], Y[1]), E)) + ', which is not ' + K('E') + '.');
          else
            comentarios.push(X[0] + ' and ' + Y[0] + ' are compatible: they share ' + K(setTex(inter, E)) + '.');
        });

        return fig +
          tabla(['Event', 'Set', 'Cardinal', 'Type', 'Probability', 'Opposite'], filasTipo) +
          tabla(['Couple', 'Intersection', 'Union', 'Relationship', 'Inclusion'], filas) +
          nota('<ul><li>' + comentarios.join('</li><li>') + '</li></ul>') +
          nota('<b>Mutually exclusive and complementary are not the same thing.</b> When rolling a die, ' + K('A = \\{1,3\\}') + ' and ' +
               K('B = \\{2\\}') + ' are mutually exclusive, but not complementary, because ' + K('A \\cup B = \\{1,2,3\\} \\ne E') + '. ' +
               'Complementary is a special, stronger case of mutually exclusive.') +
          nota('<b>And watch out for another confusion, the most costly one in this topic.</b> Mutually exclusive does not mean independent: ' +
               'mutually exclusive is a property of <b>sets</b> (they do not overlap), while independence is a property ' +
               'of <b>probability</b>. In fact, if A and B are mutually exclusive and A occurs, you know for sure that B has not occurred: ' +
               'this is the maximum possible dependency.');
      });
  };

  /* ==================================================================
     15) partesE — el espacio de sucesos y 2 elevado a n (4.3.4)
     ================================================================== */
  R.partesE = function (n) {
    shell(n,
      'Event space: why are 2 raised to n',
      'The set of <b>all</b> events in an experiment is called the event space and is written ' + K('\\mathcal{P}(E)') + '. ' +
      'Write the sample space with the elements separated by commas, for example <code>C, X</code> or <code>1, 2, 3, 4, 5, 6</code>. ' +
      'The applet lists all subsets grouped by size and checks the count with combinatorial numbers. ' +
      'With more than 10 elements they are no longer listed: only counted.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: 'C, X' },
        { id: 'ver', label: 'Show the complete list of subsets', type: 'check', value: true },
        { id: 'tam', label: 'Highlight the events with this number of elements (-1 = none)', type: 'number', value: -1, min: -1, max: 12 },
        { type: 'presets', list: [
          { label: 'Coin (n = 2)', apply: function (c) { c.E.value = 'C, X'; } },
          { label: 'Die (n = 6)', apply: function (c) { c.E.value = '1, 2, 3, 4, 5, 6'; } },
          { label: 'Greengrocer (n = 4)', apply: function (c) { c.E.value = 'N, M, P, C'; } },
          { label: 'Five colors (n = 5)', apply: function (c) { c.E.value = 'red, blue, green, white, black'; } },
          { label: 'Last digit (n = 10)', apply: function (c) { c.E.value = '0, 1, 2, 3, 4, 5, 6, 7, 8, 9'; c.ver.value = false; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E, 20, 'The sample space E');
        var nE = E.length;
        if (nE > 16) throw Error('With ' + nE + ' the count is no longer reasonable for class. Use at most 16.');
        var destaca = entero(v.tam, -1, 16, 'The Featured Size');
        var total = Math.pow(2, nE);

        var filas = [], sumaTex = [], suma = 0n;
        for (var k = 0; k <= nE; k++) {
          var cuantos = C(nE, k);
          suma += cuantos;
          sumaTex.push(bigTxt(cuantos));
          var nombre = k === 0 ? 'The Impossible Event'
            : k === 1 ? 'Elementary events'
            : k === nE ? 'The certain event (E)' : 'Events with ' + k + ' elements';
          filas.push({ celdas: [nombre, K('\\dbinom{' + nE + '}{' + k + '} = ' + bigTxt(cuantos)),
                                String(k) + ' element' + (k === 1 ? '' : 's')],
                       clase: k === destaca ? 'ap-hi' : '' });
        }
        filas.push({ celdas: ['Total', K('2^{' + nE + '} = ' + bigTxt(BigInt(total))), 'all events'], clase: 'ap-tot' });

        var listado = '';
        if (v.ver) {
          if (nE > 10) {
            listado = aviso('With ' + nE + ' elements would have ' + bigTxt(BigInt(total)) +
                            ' subsets: too many to list. Uncheck the box or use a smaller E.');
          } else {
            var P = partes(E, 1200);
            var bloques = '';
            for (var t = 0; t <= nE; t++) {
              var grupo = P.lista.filter(function (s) { return s.length === t; });
              if (!grupo.length) continue;
              bloques += '<p><b>' + grupo.length + ' event' + (grupo.length === 1 ? '' : 's') + ' with ' + t +
                ' element' + (t === 1 ? '' : 's') + ':</b></p>' +
                fichas(grupo.map(function (s) { return setTxt(s, E); }), t === destaca ? 'ap-in2' : 'ap-in');
            }
            listado = bloques;
          }
        }

        return resultado(bigTxt(BigInt(total)), 'different events, i.e ' + K('|\\mathcal{P}(E)| = 2^{' + nE + '}')) +
          KD('|\\mathcal{P}(E)| = 2^{|E|} = 2^{' + nE + '} = ' + bigTxt(BigInt(total))) +
          tabla(['Group', 'How many there are', 'Size'], filas) +
          listado +
          nota('<b>Why it comes out ' + K('2^n') + '.</b> To build a subset we go through the ' + nE +
               ' we take for each one a binary decision: “I put it in” or “I don’t put it in.” ' +
               'These are ' + nE + ' independent decisions with 2 options each, so by the product rule there are ' +
               K('2^{' + nE + '}') + ' subsets. And do not forget that among them there are always ' + K('\\varnothing') +
               ' and the whole ' + K('E') + '.') +
          nota('Check with Combinatorics: ' + KD('\\sum_{k=0}^{' + nE + '} \\dbinom{' + nE + '}{k} = ' +
               sumaTex.join(' + ') + ' = ' + bigTxt(suma) + ' = 2^{' + nE + '}')) +
          nota('It is surprising: with only ' + nE + ' possible outcomes can be formulated ' + bigTxt(BigInt(total)) +
               ' different questions about the experiment.');
      });
  };

  /* ==================================================================
     16) trampaElemental — el tipo no depende de la redacción (4.3.5)
     ================================================================== */
  var TRAMPAS = [
    { txt: 'Getting a 2', E: '1, 2, 3, 4, 5, 6', A: '2',
      m: 'Only one element: elementary. There is no trick here.' },
    { txt: 'Getting a multiple of 5', E: '1, 2, 3, 4, 5, 6', A: '5',
      m: 'It sounds compound because the phrase is elaborate, but in this sample space there is only a multiple of 5. The set has only one element: it is elementary.' },
    { txt: 'Getting a prime number', E: '1, 2, 3, 4, 5, 6', A: '2, 3, 5',
      m: 'Three elements: composite.' },
    { txt: 'Getting an odd number', E: '1, 2, 3, 4, 5, 6', A: '1, 3, 5',
      m: 'Three elements: composite.' },
    { txt: 'Getting an even and odd number at the same time', E: '1, 2, 3, 4, 5, 6', A: '',
      m: 'No number is even and odd at the same time: the set is empty and the event is impossible.' },
    { txt: 'Not getting a 7', E: '1, 2, 3, 4, 5, 6', A: '1, 2, 3, 4, 5, 6',
      m: 'On a die, a 7 never comes up, so all six results satisfy the condition: it is the certain event.' },
    { txt: 'Getting a one-digit number', E: '1, 2, 3, 4, 5, 6', A: '1, 2, 3, 4, 5, 6',
      m: 'All the results are one-digit numbers: it is the certain event disguised as a complicated phrase.' },
    { txt: 'Getting more than 4', E: '1, 2, 3, 4, 5, 6', A: '5, 6',
      m: 'Two elements: composite. Beware of “greater than”, which does not include 4.' },
    { txt: 'Getting a number greater than or equal to 6', E: '1, 2, 3, 4, 5, 6', A: '6',
      m: 'Only the 6 meets the condition: elementary, despite how long the phrase is.' },
    { txt: 'Getting heads', E: 'C, X', A: 'C',
      m: 'With the coin, “getting heads” is elementary: the sample space only has two elements.' },
    { txt: 'The last digit of the prize number is even', E: '0, 1, 2, 3, 4, 5, 6, 7, 8, 9', A: '0, 2, 4, 6, 8',
      m: 'Five elements: composite.' },
    { txt: 'The last digit of the prize number is greater than 8', E: '0, 1, 2, 3, 4, 5, 6, 7, 8, 9', A: '9',
      m: 'Only 9 is greater than 8: elementary.' }
  ];

  R.trampaElemental = function (n) {
    shell(n,
      'The trap of the elementary event',
      'Choose a statement, write down <b> you</b> the set that corresponds to it (items separated by commas, ' +
      'for example <code>2, 4, 6</code>; leave the box empty if you think it is the impossible event) and tell what type it is. ' +
      'The golden rule: <b> always translates the phrase into a set before classifying</b>, because the type does not depend on how ' +
      'the wording, but of how many elements of ' + K('E') + ' it contains.',
      [
        { id: 'idx', label: 'Question', type: 'select',
          options: TRAMPAS.map(function (t, i) { return { value: String(i), label: t.txt }; }), value: '1' },
        { id: 'resp', label: 'Your set (empty = impossible event)', type: 'text', value: '', placeholder: '5' },
        { id: 'tipo', label: 'You think it\'s...', type: 'select', options: [
          { value: 'elemental', label: 'Elemental' }, { value: 'compuesto', label: 'Compound' },
          { value: 'seguro', label: 'Certain' }, { value: 'imposible', label: 'Impossible' }
        ], value: 'compuesto' },
        { type: 'presets', list: [
          { label: 'Getting a multiple of 5', apply: function (c) { c.idx.value = '1'; c.resp.value = ''; } },
          { label: 'Getting a one-digit number', apply: function (c) { c.idx.value = '6'; c.resp.value = ''; } },
          { label: 'Getting even and odd', apply: function (c) { c.idx.value = '4'; c.resp.value = ''; } },
          { label: 'Last digit greater than 8', apply: function (c) { c.idx.value = '11'; c.resp.value = ''; } }
        ] }
      ],
      function (v) {
        var t = TRAMPAS[entero(v.idx, 0, TRAMPAS.length - 1, 'The statement')];
        var E = leeE(t.E, 20, 'The sample space E');
        var correcto = t.A ? leeSuceso(t.A, E, 'The solution') : [];
        var tipoOk = clasificaSuceso(correcto, E);
        var tuyo = leeSuceso(v.resp, E, 'Your set');
        var vacio = !String(v.resp || '').trim();

        var conjOk = igual(tuyo, correcto);
        var tipoAcierto = v.tipo === tipoOk;
        var pA = laplace(correcto, E);

        var descomposicion = correcto.length > 1
          ? nota('Every compound event can be written as a union of its elementary events: ' +
                 KD(setTex(correcto, E) + ' = ' + correcto.map(function (x) { return '\\{' + esc(x) + '\\}'; }).join(' \\cup ')) +
                 'This decomposition is what will allow us to add probabilities of elementary events.')
          : '';

        var aunSinResponder = (vacio && correcto.length)
          ? nota('You have left the box empty, so the applet interprets that you propose the impossible event.')
          : '';

        return tarjeta('Question', '<p>Experiment with ' + K('E = ' + setTex(E, E)) + '.</p><p><b>«' + esc(t.txt) + '»</b></p>') +
          aunSinResponder +
          (conjOk
            ? bien('Correct set: ' + K(setTex(correcto, E)) + '.')
            : aviso('Your set is ' + K(setTex(tuyo, E)) + ', but the correct one is ' + K(setTex(correcto, E)) + '.')) +
          (tipoAcierto
            ? bien('Correct type: <b>' + NOMBRE_TIPO[tipoOk].toLowerCase() + '</b>.')
            : aviso('That is not the type: with ' + correcto.length + (correcto.length === 1 ? ' element' : ' elements') +
                    ' of the ' + E.length + ' of ' + K('E') + ', the event is <b>' + NOMBRE_TIPO[tipoOk].toLowerCase() + '</b>.')) +
          kvs([['Correct Set', setTxt(correcto, E)],
               ['Number of elements', correcto.length],
               ['Type', NOMBRE_TIPO[tipoOk]],
               ['Probability', fracTxt(pA)]]) +
          nota('<b>Why?</b> ' + t.m) +
          descomposicion +
          nota('Conclusion: the type of an event does <b>not</b> depend on the wording, but on how many elements of ' + K('E') +
               ' contains. Long sentences can hide elementary events, and simple sentences can hide the certain event.');
      });
  };

  /* ==================================================================
     17) traductor — del lenguaje natural al de conjuntos (4.3.6)
     ================================================================== */
  /* Redacción natural del enunciado en los experimentos de monedas:
     «Salen al menos 2 caras», «No sale ninguna cara». */
  function fraseMonedas(cond, k) {
    if (cond.value === 'ningu' || (cond.value === 'exact' && k === 0)) return 'No heads come up';
    var t = (cond.value === 'menor' ? 'fewer than' : cond.label) + ' ' + k + (k === 1 ? ' head comes up' : ' heads come up');
    return t.charAt(0).toUpperCase() + t.slice(1);
  }

  var EXPS_TRAD = {
    monedas3: {
      lab: 'Throw three coins (heads are counted)',
      frase: fraseMonedas,
      construye: function () {
        var listas = [['C', 'X'], ['C', 'X'], ['C', 'X']];
        var E = producto(listas, '');
        return E.map(function (s) {
          var c = 0; for (var i = 0; i < s.length; i++) if (s.charAt(i) === 'C') c++;
          return { lab: s, val: c };
        });
      },
      max: 3
    },
    monedas4: {
      lab: 'Throw four coins (heads are counted)',
      frase: fraseMonedas,
      construye: function () {
        var listas = [['C', 'X'], ['C', 'X'], ['C', 'X'], ['C', 'X']];
        var E = producto(listas, '');
        return E.map(function (s) {
          var c = 0; for (var i = 0; i < s.length; i++) if (s.charAt(i) === 'C') c++;
          return { lab: s, val: c };
        });
      },
      max: 4
    },
    dado: {
      lab: 'Rolling a die (look at the number)',
      frase: function (cond, k) {
        if (cond.value === 'ningu') return 'A zero comes up (impossible on a die)';
        return 'A number comes up ' + cond.rel + ' ' + k;
      },
      construye: function () {
        var L = [];
        for (var i = 1; i <= 6; i++) L.push({ lab: String(i), val: i });
        return L;
      },
      max: 6
    },
    loteria: {
      lab: 'Last digit of the winning lottery number',
      frase: function (cond, k) {
        if (cond.value === 'ningu') return 'The last digit is a zero';
        return 'The last digit is ' + cond.rel + ' ' + k;
      },
      construye: function () {
        var L = [];
        for (var i = 0; i <= 9; i++) L.push({ lab: String(i), val: i });
        return L;
      },
      max: 9
    }
  };

  var CONDICIONES = [
    { value: 'exact', label: 'exactly', rel: 'equal to', test: function (x, k) { return x === k; }, tex: 'x = k' },
    { value: 'menos', label: 'at least', rel: 'greater than or equal to', test: function (x, k) { return x >= k; }, tex: 'x \\ge k' },
    { value: 'maxim', label: 'at most', rel: 'less than or equal to', test: function (x, k) { return x <= k; }, tex: 'x \\le k' },
    { value: 'mas', label: 'more than', rel: 'greater than', test: function (x, k) { return x > k; }, tex: 'x > k' },
    { value: 'menor', label: 'less than', rel: 'less than', test: function (x, k) { return x < k; }, tex: 'x < k' },
    { value: 'ningu', label: 'none', rel: 'equal to', test: function (x) { return x === 0; }, tex: 'x = 0' }
  ];

  R.traductor = function (n) {
    shell(n,
      'From natural language to set language',
      'Exam problems are written in everyday language, but they are solved with set theory. ' +
      'Choose the experiment and construct the statement with the condition and number dropdown. ' +
      'For example, “at least” + <code>1</code> in the three-coin experiment produces the statement ' +
      '“At least one head.” First write how many elements you think the event will have ' +
      '(in the “your count” box, for example <code>7</code>) and then compare with the applet response.',
      [
        { id: 'exp', label: 'Experiment', type: 'select',
          options: Object.keys(EXPS_TRAD).map(function (k2) { return { value: k2, label: EXPS_TRAD[k2].lab }; }),
          value: 'monedas3' },
        { id: 'cond', label: 'Condition of the statement', type: 'select',
          options: CONDICIONES.map(function (c) { return { value: c.value, label: c.label }; }), value: 'menos' },
        { id: 'k', label: 'Number k of the statement', type: 'number', value: 1, min: 0, max: 9 },
        { id: 'guess', label: 'Your count: how many elements will the event have?', type: 'number', value: 0, min: 0, max: 64 },
        { id: 'tablaCompleta', label: 'Display the full translation table', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'At least one head', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'menos'; c.k.value = 1; } },
          { label: 'Exactly two heads', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'exact'; c.k.value = 2; } },
          { label: 'At most two heads', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'maxim'; c.k.value = 2; } },
          { label: 'More than three heads (impossible)', apply: function (c) { c.exp.value = 'monedas3'; c.cond.value = 'mas'; c.k.value = 3; } },
          { label: 'Die: at least a 5', apply: function (c) { c.exp.value = 'dado'; c.cond.value = 'menos'; c.k.value = 5; } },
          { label: 'Lottery: less than 4', apply: function (c) { c.exp.value = 'loteria'; c.cond.value = 'menor'; c.k.value = 4; } }
        ] }
      ],
      function (v) {
        var exp = EXPS_TRAD[v.exp];
        var datos = exp.construye();
        var E = datos.map(function (d) { return d.lab; });
        var cond = CONDICIONES.filter(function (c) { return c.value === v.cond; })[0] || CONDICIONES[0];
        var k = entero(v.k, 0, 9, 'The number k of the statement');
        var guess = entero(v.guess, 0, 64, 'Your count');

        var A = datos.filter(function (d) { return cond.test(d.val, k); }).map(function (d) { return d.lab; });
        var Ac = Co(E, A);
        var pA = laplace(A, E), pAc = laplace(Ac, E);
        var enunciado = exp.frase(cond, k);

        var filas = [];
        if (v.tablaCompleta) {
          CONDICIONES.forEach(function (c) {
            for (var kk = 0; kk <= exp.max; kk++) {
              if (c.value === 'ningu' && kk > 0) continue;
              var B = datos.filter(function (d) { return c.test(d.val, kk); }).map(function (d) { return d.lab; });
              var esActual = c.value === cond.value && (kk === k || (c.value === 'ningu' && k === 0));
              filas.push({
                celdas: [exp.frase(c, kk),
                         B.length > 12 ? '(' + B.length + ' outcomes)' : setTxt(B, E),
                         String(B.length),
                         K(fracTex(laplace(B, E)))],
                clase: esActual ? 'ap-hi' : ''
              });
            }
          });
        }

        /* Con recuento 0 (valor inicial) entendemos que el alumno todavía no
           ha apostado, salvo que el suceso sea de verdad vacío. */
        var comparacion = (guess === 0 && A.length > 0)
          ? nota('Type your count in the “Your count” box before looking at the result: the comparison will appear here.')
          : guess === A.length
          ? bien('Your count matches: the event has <b>' + A.length + '</b> element' + (A.length === 1 ? '' : 's') + '.')
          : aviso('Your count was ' + guess + ', but the event has <b>' + A.length + '</b> element' +
                  (A.length === 1 ? '' : 's') + '. Count the highlighted boxes to see where you slipped.');

        var consejo = (cond.value === 'menos' || cond.value === 'maxim' || cond.value === 'mas' || cond.value === 'menor')
          ? nota('<b>Golden rule.</b> The expressions “at least” and “at most” are almost always an invitation to work with the world ' +
                 '<b>opposite Event</b>, because the opposite has far fewer cases to count. ' +
                 'Here: counting directly the ' + A.length + ' results of ' + K('A') + ' is tedious; counting ' + Ac.length +
                 ' of ' + K('\\overline{A}') + ' is immediate, and then applied' +
                 KD('P(A) = 1 - P(\\overline{A}) = 1 - ' + fracTex(pAc) + ' = ' + fracTex(pA)) +
                 'It is probably the formula that solves more exercises on its own.')
          : '';

        return tarjeta('Statement in everyday language', '<p><b>«' + esc(enunciado) + '»</b></p>') +
          fichas(E.map(function (x) { return x; }), 'ap-in') +
          fichas(A, 'ap-in2') +
          KD('E = ' + (E.length > 12 ? '\\{\\ldots\\},\\ |E| = ' + E.length : setTex(E, E)) +
             ' \\qquad A = ' + (A.length > 12 ? '\\{\\ldots\\}' : setTex(A, E))) +
          comparacion +
          kvs([['Mathematical condition', K(cond.tex.replace('k', String(k)))],
               ['Elements of A', A.length + ' of ' + E.length],
               ['P(A)', fracTxt(pA)],
               ['Opposite', setTxt(Ac, E).length > 40 ? '(' + Ac.length + ' outcomes)' : setTxt(Ac, E)],
               ['P(opposite)', fracTxt(pAc)]]) +
          (v.tablaCompleta ? tabla(['Statement in everyday language', 'Event as a set', 'Number of elements', 'Probability'], filas) : '') +
          consejo +
          (A.length === 0 ? aviso('This statement describes the <b>impossible event</b>: there is no result, so ' +
            K('A = \\varnothing') + ' and ' + K('P(A) = 0') + '.') : '') +
          (A.length === E.length ? nota('This statement describes the <b>certain event</b>: all results satisfy it, so ' +
            K('A = E') + ' and ' + K('P(A) = 1') + '.') : '');
      });
  };

  /* Módulo A cargado: el núcleo espera esta marca para montar los applets. */
  S.extraA = true;
})();
