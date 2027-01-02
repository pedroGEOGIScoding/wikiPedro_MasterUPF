/* =====================================================================
   est4-applets-d.js · Tema 4 Probabilidad (parte 2) · 2.º Bachillerato
   Módulo D — Probabilidad condicional, teorema de la probabilidad
              total y teorema de Bayes (apartados 4.8, 4.9 y 4.10)

   Depende de window.EST4 (est4-applets.js), que aporta el armazón de
   applet, la aritmética exacta con fracciones, los diagramas de Venn,
   el árbol ponderado, la tabla de contingencia, las barras de Bayes y
   el pictograma de la tasa base.

   Applets registrados aquí (25):
     condicional · clase22 · condProb · contingenciaLab · hospital ·
     tecnologias · reglaProducto · biblioteca · independencia ·
     testIndependencia · incompatibleVsIndependiente · asimetria ·
     fiscal · sistemaCompleto · total · tresFactorias · urnasMoneda ·
     cincoPasos · bayes · bayesFactorias · testMedico · tasaBase ·
     montyHall · actualizaCreencias · mapaTema

   Todas las probabilidades se calculan con fracciones exactas: los
   caminos de un árbol suman exactamente 1 y las probabilidades a
   posteriori de Bayes suman exactamente 1, sin errores de redondeo.

   JavaScript plano (ES5), SVG propio, sin CDN ni dependencias externas.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST4;
  if (!S) { return; }
  var R = S.registry;

  /* atajos del núcleo */
  var K = S.K, KD = S.KD, esc = S.esc, nc = S.nc, pct = S.pct;
  var frac = S.frac, fSuma = S.fSuma, fResta = S.fResta, fProd = S.fProd,
      fDiv = S.fDiv, fVal = S.fVal, fIgual = S.fIgual;
  var fracTex = S.fracTex, fracTxt = S.fracTxt, fracFull = S.fracFull,
      leeProb = S.leeProb;
  var U = S.U, I = S.I, Co = S.Co, ordena = S.ordena, igual = S.igual;
  var setTxt = S.setTxt, setTex = S.setTex, incompatibles = S.incompatibles;
  var shell = S.shell, venn = S.venn, arbol = S.arbol, tabla = S.tabla, kvs = S.kvs;
  var contingencia = S.contingencia, barras = S.barras, barrasBayes = S.barrasBayes,
      pictograma = S.pictograma;
  var nota = S.nota, aviso = S.aviso, bien = S.bien, mal = S.mal, tarjeta = S.tarjeta;
  var insignia = S.insignia, resultado = S.resultado;
  var entero = S.entero, numero = S.numero, COL = S.COL, rng = S.rng;

  var UNO = frac(1, 1);
  var CERO = frac(0, 1);
  var PALETA = [COL.azul, COL.naranja, COL.morado, COL.teal, COL.verde, COL.rojo];

  /* ==================================================================
     0 · utilidades comunes del módulo
     ================================================================== */

  /* Lista numerada de pasos */
  function pasos(items) {
    var h = '<ol class="ap-pasos">';
    items.forEach(function (t) { h += '<li>' + t + '</li>'; });
    return h + '</ol>';
  }

  /* Espacio muestral escrito por el alumno */
  function leeE(txt) {
    var E = S.conjunto(txt, 24, 'The sample space E');
    if (E.length < 2)
      throw Error('The sample space needs at least 2 results. Write for example: 1 2 3 4 5 6');
    return E;
  }
  /* Suceso escrito por el alumno: subconjunto de E */
  function leeSub(txt, E, nombre) {
    var A = S.conjunto(txt, 24, nombre);
    A.forEach(function (x) {
      if (E.indexOf(x) < 0)
        throw Error('The element ' + x + ' of ' + nombre + ' is not in E = ' + setTxt(E, E) +
                    '. An event can only contain results from the sample space.');
    });
    return ordena(A, E);
  }
  /* Probabilidad de Laplace como fracción exacta */
  function pLap(A, E) { return frac(A.length, E.length); }

  /* Probabilidad escrita por el alumno: 0,25 · 1/4 · 25% */
  function leeP(txt, nombre) { return leeProb(txt, nombre); }

  /* Recuento entero no negativo con mensaje pedagógico */
  function cuenta(v, nombre, tope) {
    var x = entero(v, 0, tope === undefined ? 100000 : tope, nombre);
    return x;
  }

  /* Fracción a partir de un porcentaje leído de un deslizador */
  function pctFrac(v, nombre, min, max) {
    var x = numero(v, min === undefined ? 0 : min, max === undefined ? 100 : max, nombre);
    return S.fDiv(S.decFrac(x), frac(100, 1));
  }

  /* División de recuentos con aviso pedagógico si el denominador es 0 */
  function razon(n, d, quien) {
    if (d === 0)
      throw Error('I cannot condition on ' + quien + ': that group has no cases, ' +
                  'and conditioning on an event of zero probability is meaningless. ' +
                  'Increase one of the counts of that group.');
    return frac(n, d);
  }

  /* Suma de una lista de fracciones */
  function sumaF(lista) {
    var t = CERO;
    lista.forEach(function (f) { t = fSuma(t, f); });
    return t;
  }

  /* Instrucciones de sintaxis reutilizadas */
  var FORMATO_SET =
    'Write items separated by spaces or commas; keys are optional. ' +
    'Valid examples: <code>1 2 3 4 5 6</code>, <code>{2, 4, 6}</code>, <code>BB BG GB GG</code>.';
  var FORMATO_P =
    'Probabilities can be written in three ways: as a decimal <code>0.25</code>, ' +
    'fraction <code>1/4</code> or percentage <code>25%</code>.';
  var FORMATO_CAUSAS =
    'Write <b>one cause per line</b> with three values separated by semicolons: name, ' +
    'prior probability and conditional probability of the effect. ' +
    'Literal example: <code>Fact 1; 60%; 1%</code>. It also supports <code>0.6</code> and <code>3/5</code>.';

  /* --- lectura de un sistema de causas escrito en un área de texto --- */
  function leeCausas(txt, exigeUno) {
    var lineas = String(txt == null ? '' : txt).split(/\n+/);
    var out = [];
    lineas.forEach(function (ln) {
      var s = ln.trim();
      if (!s) return;
      var p = s.split(';');
      if (p.length < 3)
        throw Error('Each line needs three values separated by semicolons, like this: ' +
                    'Factory 1; 60%; 1%. The line “' + s + '” does not have them.');
      var nom = p[0].trim() || ('Cause ' + (out.length + 1));
      out.push({
        lab: nom,
        prior: leeP(p[1], 'The prior probability of ' + nom),
        cond: leeP(p[2], 'The conditional probability of ' + nom)
      });
    });
    if (out.length < 2)
      throw Error('Write at least two causes, one per line. Example: Factory 1; 60%; 1%');
    if (out.length > 6)
      throw Error('This applet works with a maximum of 6 causes: with more, the tree stops being read.');
    if (exigeUno !== false) {
      var s1 = sumaF(out.map(function (c) { return c.prior; }));
      if (!fIgual(s1, UNO))
        throw Error('The prior probabilities are ' + fracTxt(s1) + ' = ' + nc(fVal(s1), 4) +
                    ' and they must add up to exactly 1: the causes must cover all cases without overlapping. ' +
                    'Check the percentages of the statement.');
    }
    return out;
  }

  /* Aportación de cada causa (producto del camino) y probabilidad total */
  function aportaciones(causas) {
    var prods = causas.map(function (c) { return fProd(c.prior, c.cond); });
    return { prods: prods, total: sumaF(prods) };
  }

  /* Tabla canónica de Bayes: a priori · verosimilitud · producto · a posteriori */
  function tablaBayes(causas, efecto, resalta) {
    var ap = aportaciones(causas);
    var filas = [];
    causas.forEach(function (c, i) {
      var post = fIgual(ap.total, CERO) ? CERO : fDiv(ap.prods[i], ap.total);
      filas.push({
        celdas: [
          esc(c.lab),
          K(fracTex(c.prior) + ' = ' + S.kf(fVal(c.prior), 4)),
          K(fracTex(c.cond) + ' = ' + S.kf(fVal(c.cond), 4)),
          K(fracTex(ap.prods[i]) + ' = ' + S.kf(fVal(ap.prods[i]), 6)),
          K(fracTex(post) + ' = ' + S.kf(fVal(post), 4))
        ],
        clase: (resalta === i ? 'ap-hi' : '')
      });
    });
    var postTot = fIgual(ap.total, CERO) ? CERO : UNO;
    filas.push({
      celdas: ['Total', K('1'), '\u2014', K(fracTex(ap.total) + ' = ' + S.kf(fVal(ap.total), 6)),
               K(fracTex(postTot))],
      clase: 'ap-tot'
    });
    return {
      html: tabla(['Cause', 'A priori $P(A_i)$', 'Likelihood $P(' + efecto + '\\mid A_i)$',
                   'Product', 'A posteriori $P(A_i \\mid ' + efecto + ')$'], filas),
      prods: ap.prods, total: ap.total
    };
  }

  /* Árbol de dos niveles: causas arriba, efecto y su contrario abajo */
  function arbolCausas(causas, efecto, opts) {
    opts = opts || {};
    var noE = efecto + '\u2032';
    var hijos = causas.map(function (c, i) {
      var col = PALETA[i % PALETA.length];
      return {
        lab: c.lab.length > 22 ? c.lab.slice(0, 21) + '\u2026' : c.lab,
        p: c.prior, color: col,
        hijos: [
          { lab: efecto, p: c.cond, color: COL.rojo,
            camino: c.lab + ' \u2192 ' + efecto },
          { lab: noE, p: fResta(UNO, c.cond), color: COL.gris,
            camino: c.lab + ' \u2192 ' + noE }
        ]
      };
    });
    return arbol({ lab: '', hijos: hijos }, {
      cap: opts.cap || ('First level: the split into causes, whose probabilities add up to 1. ' +
        'Second level: the conditional $P(' + efecto + ' \\mid A_i)$. ' +
        'Each leaf is the product along its path.'),
      label: opts.label || 'Total probability tree',
      pasoY: opts.pasoY || 66
    });
  }

  /* Comprobación de la media ponderada: mín ≤ P(B) ≤ máx */
  function controlMedia(causas, total, efecto) {
    var vals = causas.map(function (c) { return fVal(c.cond); });
    var mn = Math.min.apply(null, vals), mx = Math.max.apply(null, vals);
    var t = fVal(total);
    var ok = t >= mn - 1e-12 && t <= mx + 1e-12;
    return (ok ? bien : mal)(
      '<b>Check of the weighted average.</b> ' +
      K('\\min_i P(' + efecto + ' \\mid A_i) \\le P(' + efecto + ') \\le \\max_i P(' + efecto + ' \\mid A_i)') +
      ': ' + K(S.kf(mn, 4) + ' \\le ' + S.kf(t, 4) + ' \\le ' + S.kf(mx, 4)) + ' ' +
      (ok ? '✓ The result is a weighted average of the conditional probabilities, so it must fall between the smallest and the largest.'
          : '✗ Something doesn’t add up: check the data.'));
  }

  /* Tabla de contingencia a partir de los cuatro recuentos.
     A = primera fila, B = primera columna. */
  function contDe(n11, n12, n21, n22, labA, labB, marca) {
    return contingencia({
      cols: [labB + ' yes', labB + ' no'],
      filas: [
        { lab: labA + ' yes', celdas: [n11, n12] },
        { lab: labA + ' no', celdas: [n21, n22] }
      ],
      capC: labB, capF: labA,
      resalta: marca,
      cap: 'Row and column totals are the denominators of the conditional ' +
           'probabilities: to condition is to choose a band of the table.'
    });
  }

  /* ==================================================================
     1) condicional — qué significa condicionar (4.8.1)
     ================================================================== */
  R.condicional = function (node) {
    shell(node,
      'What conditioning means',
      'Conditioning is not multiplying or dividing by a magic number: it is <b>changing the universe</b>. ' +
      'When you know that $A$ has happened, everything outside $A$ ceases to exist and the new sample space ' +
      'is $E\' = A$. Then Laplace’s rule is applied there: ' +
      '$P(B \\mid A) = \\dfrac{n(A \\cap B)}{n(A)}$. ' + FORMATO_SET + ' ' +
      'Change $E$, $A$ and $B$ and compare $P(B)$ with $P(B \\mid A)$.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A (what you already know)', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Event B (what you ask)', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Die: greater than 3 knowing it is even',
            title: 'A = even, B = greater than 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Family with two children: at least one girl',
            title: 'E = BB BG GB GG; A = at least one girl; B = two girls',
            apply: function (c) { c.E.value = 'BB BG GB GG   '; c.A.value = 'BG GB GG  '; c.B.value = '  GG  '; } },
          { label: 'Die: prime knowing it is odd',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 3 5'; } },
          { label: 'Balls 1 to 10: multiple of 3 knowing it is even',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10'; c.A.value = '2 4 6 8 10'; c.B.value = '3 6 9'; } },
          { label: 'Conditioning on something that changes nothing',
            title: 'A and B independent: P(B | A) = P(B)',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 4'; c.B.value = '2 4 6'; } },
          { label: 'Mutually exclusive events: P(B | A) = 0',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'Event A');
        var B = leeSub(v.B, E, 'Event B');
        if (!A.length)
          throw Error('Event A cannot be empty: you cannot condition on something impossible. ' +
                      'Write at least one result, for example 2 4 6.');
        var In = ordena(I(A, B), E);
        var pB = pLap(B, E), pA = pLap(A, E), pIn = pLap(In, E);
        var pBA = razon(In.length, A.length, 'A');
        var pAB = B.length ? frac(In.length, B.length) : null;

        var figIni = venn({
          n: 2, pinta: ['b', 'ab'], color: COL.azulClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Starting universe: the whole of $E$, with ' + E.length + ' results. The shaded area is $B$.',
          label: 'Venn diagram before conditioning'
        });
        var figCond = venn({
          n: 2, pinta: ['a', 'ab'], color: COL.naranjaClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'New universe: $E\' = A$, with ' + A.length + ' outcomes. Inside it, the favourable ones for ' +
               '$B$ are ' + In.length + ' of $A \\cap B$.',
          label: 'Venn diagram after conditioning to A'
        });

        var tab = tabla(['Event', 'Elements', 'Cases', 'Probability'], [
          [K('E'), K(setTex(E, E)), String(E.length), K('1')],
          [K('A'), K(setTex(A, E)), String(A.length), K(fracTex(pA))],
          [K('B'), K(setTex(B, E)), String(B.length), K(fracTex(pB))],
          { celdas: [K('A \\cap B'), K(setTex(In, E)), String(In.length), K(fracTex(pIn))], clase: 'ap-hi' }
        ]);

        var comp = barras({
          items: [
            { lab: 'P(B)', valor: fVal(pB), txt: fracTxt(pB) + ' = ' + nc(fVal(pB), 4), color: COL.azul,
              nota: B.length + ' of ' + E.length + ' results of E' },
            { lab: 'P(B | A)', valor: fVal(pBA), txt: fracTxt(pBA) + ' = ' + nc(fVal(pBA), 4), color: COL.naranja,
              nota: In.length + ' of ' + A.length + ' results of A' }
          ],
          max: 1,
          cap: 'The information changes the probability because it changes the <b>denominator</b>: ' +
               'you are no longer looking at $E$, but at $A$.'
        });

        var sube = fVal(pBA) - fVal(pB);
        var lectura = Math.abs(sube) < 1e-12
          ? bien('Here ' + K('P(B \\mid A) = P(B)') + ': knowing that $A$ has happened gives <b>no information</b> ' +
                 'over $B$. These two events are <b>independent</b>.')
          : (sube > 0
            ? nota('The probability <b>goes up</b>: from ' + K(fracTex(pB)) + ' to ' + K(fracTex(pBA)) +
                   '. Knowing that $A$ has happened makes $B$ more likely, so the events are <b>dependent</b>.')
            : nota('The probability <b>goes down</b>: from ' + K(fracTex(pB)) + ' to ' + K(fracTex(pBA)) +
                   '. Knowing that $A$ has happened makes $B$ less likely, so the events are <b>dependent</b>.'));

        return figIni + figCond + tab + comp +
          resultado(fracTxt(pBA) + '  =  ' + nc(fVal(pBA), 4), 'P(B | A), the probability of B given that A has occurred') +
          '<div class="mx-info"><b>Step-by-step calculation.</b>' +
          pasos([
            'Change of universe: ' + K('E\' = A = ' + setTex(A, E)) + ', which has ' + A.length + ' possible cases.',
            'Within that universe, the ones favourable to $B$ are ' + K('A \\cap B = ' + setTex(In, E)) +
              ', that is, ' + In.length + ' cases.',
            'I apply Laplace in the new universe: ' +
              KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{' + In.length + '}{' + A.length +
                 '} = ' + fracFull(pBA))
          ]) + '</div>' +
          lectura +
          (pAB
            ? nota('<b>Do not confuse the order.</b> ' + K('P(B \\mid A) = ' + fracTex(pBA)) + ' but ' +
                   K('P(A \\mid B) = ' + fracTex(pAB)) + '. Same numerator ' + K('n(A \\cap B) = ' + In.length) +
                   ', different denominator: conditioning <b>is not symmetric</b>.')
            : '') +
          aviso('<b>The denominator is in charge.</b> Conditioning on an event of zero probability is meaningless, ' +
                'just as it makes no sense to ask “knowing that something impossible has happened...” ' +
                'This is why the formula requires ' + K('P(A) > 0') + '.');
      });
  };

  /* ==================================================================
     2) clase22 — la clase de 22 estudiantes (4.8.2.1)
     ================================================================== */
  R.clase22 = function (node) {
    shell(node,
      'The class of 22 students',
      'In a class of 22 students, 7 play basketball, 12 play football and 6 play both sports. ' +
      'The mathematical convention is that <b>the 7 include the 6</b>: if you read it as “7 play only basketball”, then ' +
      '$7 + 12 + 6 = 25 > 22$ and the problem breaks down. ' +
      'Write the four data as integers, for example <code>22</code>, <code>7</code>, ' +
      '<code>12</code> and <code>6</code>, and the applet constructs the contingency table by differences.',
      [
        { id: 'tot', label: 'Total people', type: 'number', min: 2, max: 500, value: 22 },
        { id: 'nA', label: 'Satisfy A (basketball)', type: 'number', min: 0, max: 500, value: 7 },
        { id: 'nB', label: 'Satisfy B (football)', type: 'number', min: 0, max: 500, value: 12 },
        { id: 'nAB', label: 'They satisfy both', type: 'number', min: 0, max: 500, value: 6 },
        { id: 'labA', label: 'Name of A', type: 'text', value: 'Basketball' },
        { id: 'labB', label: 'Name of B', type: 'text', value: 'Football' },
        { type: 'presets', list: [
          { label: 'Class of 22: Basketball and Football',
            apply: function (c) {
              c.tot.value = 22; c.nA.value = 7; c.nB.value = 12; c.nAB.value = 6;
              c.labA.value = 'Basketball'; c.labB.value = 'Football';
            } },
          { label: 'Bus with 32 passengers',
            title: '18 going to work, 19 men, 10 men going to work',
            apply: function (c) {
              c.tot.value = 32; c.nA.value = 19; c.nB.value = 18; c.nAB.value = 10;
              c.labA.value = 'Man'; c.labB.value = 'Going to work';
            } },
          { label: 'Holidays: 30 people surveyed',
            title: '17 beach, 8 mountains, 5 both',
            apply: function (c) {
              c.tot.value = 30; c.nA.value = 8; c.nB.value = 17; c.nAB.value = 5;
              c.labA.value = 'Mountains'; c.labB.value = 'Beach';
            } },
          { label: 'Box of 16 balls',
            title: '6 red, 8 numbered with 1, 3 red numbered with 1',
            apply: function (c) {
              c.tot.value = 16; c.nA.value = 6; c.nB.value = 8; c.nAB.value = 3;
              c.labA.value = 'Red'; c.labB.value = 'Numbered with 1';
            } },
          { label: 'Languages: 33 people',
            title: '18 women, 10 speak two languages, 4 women speak them',
            apply: function (c) {
              c.tot.value = 33; c.nA.value = 18; c.nB.value = 10; c.nAB.value = 4;
              c.labA.value = 'Woman'; c.labB.value = 'Two languages';
            } }
        ] }
      ],
      function (v) {
        var tot = cuenta(v.tot, 'Total number of people', 500);
        var nA = cuenta(v.nA, 'The number of people who satisfy A', 500);
        var nB = cuenta(v.nB, 'The number of people who satisfy B', 500);
        var nAB = cuenta(v.nAB, 'The number of people who satisfy both', 500);
        var labA = String(v.labA || 'A').trim() || 'A';
        var labB = String(v.labB || 'B').trim() || 'B';
        if (tot < 2) throw Error('You need at least 2 people to choose one at random.');
        if (nAB > nA || nAB > nB)
          throw Error('Those who satisfy both (' + nAB + ') cannot be more than those in A (' + nA +
                      ') or those in B (' + nB + '): remember that the counts of A and B already include those in the intersection.');
        if (nA > tot || nB > tot)
          throw Error('Neither A nor B can have more cases than the total (' + tot + ').');
        var n11 = nAB, n12 = nA - nAB, n21 = nB - nAB, n22 = tot - nA - nB + nAB;
        if (n22 < 0)
          throw Error('With these data you would need at least ' + (nA + nB - nAB) + ' people and there are only ' + tot +
                      '. If you read “' + nA + ' only A”, remember that the convention is that the ' + nA +
                      ' include the ' + nAB + ' who satisfy both.');

        var tab = contingencia({
          cols: [labB + ' yes', labB + ' no'],
          filas: [
            { lab: labA + ' yes (A)', celdas: [n11, n12] },
            { lab: labA + ' no (A\u2032)', celdas: [n21, n22] }
          ],
          capC: labB, capF: labA,
          resalta: [{ fila: 0 }],
          cap: 'The cells are obtained by subtraction: ' + nA + ' \u2212 ' + nAB + ' = ' + n12 + ', ' +
               nB + ' \u2212 ' + nAB + ' = ' + n21 + ', ' + tot + ' \u2212 ' + nA + ' = ' + (tot - nA) + ', ' +
               (tot - nA) + ' \u2212 ' + n21 + ' = ' + n22 + '.'
        });

        var pB = frac(nB, tot), pA = frac(nA, tot), pIn = frac(nAB, tot);
        var pBA = razon(nAB, nA, 'A');
        var pBnoA = razon(n21, tot - nA, 'A\u2032');
        var indep = fIgual(pIn, fProd(pA, pB));

        var comp = barras({
          items: [
            { lab: 'P(B)', valor: fVal(pB), txt: fracTxt(pB) + ' = ' + nc(fVal(pB), 3), color: COL.azul,
              nota: 'without information: ' + nB + ' of ' + tot },
            { lab: 'P(B | A)', valor: fVal(pBA), txt: fracTxt(pBA) + ' = ' + nc(fVal(pBA), 3), color: COL.verde,
              nota: 'first row: ' + nAB + ' of ' + nA },
            { lab: 'P(B | A\u2032)', valor: fVal(pBnoA), txt: fracTxt(pBnoA) + ' = ' + nc(fVal(pBnoA), 3),
              color: COL.rojo, nota: 'second row: ' + n21 + ' of ' + (tot - nA) }
          ],
          max: 1,
          cap: 'Three probabilities of the same event $B$, calculated in three different universes.'
        });

        return tab + comp +
          '<div class="mx-info"><b>a) ' + esc(labB) + ' knowing that yes ' + esc(labA.toLowerCase()) + '.</b> ' +
          'Conditioning on $A$ means looking <b>only at the first row</b>, whose total is ' + nA + ':' +
          KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{' + nAB + '}{' + nA + '} = ' + fracFull(pBA)) +
          '</div>' +
          '<div class="mx-info"><b>b) ' + esc(labB) + ' knowing that no ' + esc(labA.toLowerCase()) + '.</b> ' +
          'Conditioning on $A\'$ means looking <b>only at the second row</b>, whose total is ' + (tot - nA) + ':' +
          KD('P(B \\mid A\') = \\frac{n(A\' \\cap B)}{n(A\')} = \\frac{' + n21 + '}{' + (tot - nA) +
             '} = ' + fracFull(pBnoA)) + '</div>' +
          resultado(fracTxt(pBA) + '  and  ' + fracTxt(pBnoA), 'P(B | A) and P(B | A\u2032)') +
          (indep
            ? bien('<b>Check for dependence.</b> ' +
                   K('P(A) \\cdot P(B) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pB) + ' = ' + fracTex(fProd(pA, pB))) +
                   ' and ' + K('P(A \\cap B) = ' + fracTex(pIn)) + '. They agree: with this data the events are ' +
                   '<b>independent</b>: the information changes nothing.')
            : mal('<b>Check for dependence.</b> ' +
                  K('P(A) \\cdot P(B) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pB) + ' = ' +
                    S.kf(fVal(fProd(pA, pB)), 4)) + ' compared with ' +
                  K('P(A \\cap B) = ' + fracTex(pIn) + ' = ' + S.kf(fVal(pIn), 4)) +
                  '. They do not coincide, so the events are <b>dependent</b>: the information does modify the result.')) +
          nota('<b>Why the table is a compulsory first step.</b> With the table in front of you, the statement is ' +
               'no longer ambiguous: you can see that the ' + nA + ' in A split into ' + n11 + ' and ' + n12 + ', and each ' +
               'question is read by choosing a row or a column. Without a table, most errors come from ' +
               'dividing by the grand total (' + tot + ') instead of by the total of the chosen band.');
      });
  };

  /* ==================================================================
     3) condProb — la fórmula general con probabilidades (4.8.2.2)
     ================================================================== */
  R.condProb = function (node) {
    shell(node,
      'The general formula with probabilities',
      'Dividing the numerator and denominator of the Laplace version by $n(E)$ gives the formula ' +
      'that <b>always</b> holds, whether or not there is equiprobability: ' +
      '$P(B \\mid A) = \\dfrac{P(A \\cap B)}{P(A)}$ with $P(A) > 0$. ' + FORMATO_P + ' ' +
      'Write for example <code>0.2</code> in $P(A)$ and <code>0.05</code> in $P(A \\cap B)$.',
      [
        { id: 'pA', label: 'P(A)', type: 'text', value: '0.2' },
        { id: 'pB', label: 'P(B)', type: 'text', value: '0.15' },
        { id: 'pAB', label: 'P(A \u2229 B)', type: 'text', value: '0.05' },
        { type: 'presets', list: [
          { label: 'Hypertension and heart disease',
            title: 'P(A) = 0.2 and P(A ∩ B) = 0.05',
            apply: function (c) { c.pA.value = '0.2'; c.pB.value = '0.15'; c.pAB.value = '0.05'; } },
          { label: 'Class of 22: Basketball and Football',
            apply: function (c) { c.pA.value = '7/22'; c.pB.value = '12/22'; c.pAB.value = '6/22'; } },
          { label: 'Hospital: boy and blue eyes',
            apply: function (c) { c.pA.value = '0.525'; c.pB.value = '0.295'; c.pAB.value = '0.105'; } },
          { label: 'Independent events',
            title: 'P(A) = 0.5, P(B) = 0.4, P(A ∩ B) = 0.2',
            apply: function (c) { c.pA.value = '0.5'; c.pB.value = '0.4'; c.pAB.value = '0.2'; } },
          { label: 'Mutually exclusive events',
            apply: function (c) { c.pA.value = '0.3'; c.pB.value = '0.45'; c.pAB.value = '0'; } },
          { label: 'Inclusion: B within A',
            apply: function (c) { c.pA.value = '0.6'; c.pB.value = '0.25'; c.pAB.value = '0.25'; } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pA, 'P(A)');
        var pB = leeP(v.pB, 'P(B)');
        var pAB = leeP(v.pAB, 'P(A \u2229 B)');
        if (fVal(pAB) > fVal(pA) + 1e-12 || fVal(pAB) > fVal(pB) + 1e-12)
          throw Error('The intersection cannot be more likely than the events that form it: you need to ' +
                      'P(A \u2229 B) \u2264 P(A) and P(A \u2229 B) \u2264 P(B). ' +
                      'lower P(A ∩ B) or raise P(A) and P(B).');
        if (fIgual(pA, CERO))
          throw Error('With P(A) = 0 you cannot condition on A: there is no point in asking “knowing that ' +
                      'something impossible has happened...” Write a value greater than 0 in P(A).');
        var pBA = fDiv(pAB, pA);
        var pAcondB = fIgual(pB, CERO) ? null : fDiv(pAB, pB);
        var pUn = fResta(fSuma(pA, pB), pAB);

        var tab = tabla(['Quantity', 'Exact value', 'Decimal', 'Percentage'], [
          [K('P(A)'), K(fracTex(pA)), nc(fVal(pA), 4), pct(fVal(pA), 2)],
          [K('P(B)'), K(fracTex(pB)), nc(fVal(pB), 4), pct(fVal(pB), 2)],
          [K('P(A \\cap B)'), K(fracTex(pAB)), nc(fVal(pAB), 4), pct(fVal(pAB), 2)],
          { celdas: [K('P(B \\mid A)'), K(fracTex(pBA)), nc(fVal(pBA), 4), pct(fVal(pBA), 2)], clase: 'ap-hi' },
          pAcondB
            ? [K('P(A \\mid B)'), K(fracTex(pAcondB)), nc(fVal(pAcondB), 4), pct(fVal(pAcondB), 2)]
            : [K('P(A \\mid B)'), 'not defined', '\u2014', '\u2014'],
          [K('P(A \\cup B)'), K(fracTex(pUn)), nc(fVal(pUn), 4), pct(fVal(pUn), 2)]
        ]);

        var fig = venn({
          n: 2, pinta: ['ab'], color: COL.verdeClaro,
          cap: 'The numerator of both conditional probabilities is the same: the common region $A \\cap B$. ' +
               'What changes is the <b>denominator</b>, that is, which circle is taken as the universe.',
          label: 'Venn diagram of the intersection'
        });

        var deriv =
          '<div class="mx-info"><b>From Laplace to the general formula.</b> Numerator and denominator are divided by $n(E)$:' +
          KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{n(A \\cap B)/n(E)}{n(A)/n(E)} = ' +
             '\\frac{P(A \\cap B)}{P(A)}') +
          'The Laplace version is only valid if the outcomes are equally likely; this second one is always valid. ' +
          'That is why it is the <b>definition</b> of conditional probability.</div>';

        return fig + tab +
          resultado(fracTxt(pBA) + '  =  ' + nc(fVal(pBA), 4) + '  =  ' + pct(fVal(pBA), 2), 'P(B | A)') +
          deriv +
          '<div class="mx-info"><b>Calculation with your data.</b>' +
          KD('P(B \\mid A) = \\frac{P(A \\cap B)}{P(A)} = \\frac{' + S.kf(fVal(pAB), 4) + '}{' +
             S.kf(fVal(pA), 4) + '} = ' + fracFull(pBA)) + '</div>' +
          (pAcondB
            ? nota('<b>And the other way round.</b> ' +
                   K('P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = ' + fracTex(pAcondB) + ' = ' + S.kf(fVal(pAcondB), 4)) +
                   '. Both quotients share the numerator, so ' +
                   K('P(B \\mid A) \\cdot P(A) = P(A \\mid B) \\cdot P(B) = P(A \\cap B)') +
                   ': this equality is the seed of Bayes’ theorem.')
            : aviso('With ' + K('P(B) = 0') + ' cannot be calculated ' + K('P(A \\mid B)') + '.')) +
          (fIgual(pAB, fProd(pA, pB))
            ? bien('In addition ' + K('P(A \\cap B) = P(A) \\cdot P(B)') + ', so that ' +
                   K('P(B \\mid A) = P(B)') + ': the events are <b>independent</b> ' +
                   insignia('independientes', 'si') + '.')
            : '') +
          (fIgual(pAB, CERO)
            ? aviso('With ' + K('P(A \\cap B) = 0') + ' the events are <b>mutually exclusive</b>, and then ' +
                    K('P(B \\mid A) = 0') + ': knowing that $A$ has happened guarantees that $B$ has not happened. ' +
                    'It is the strongest possible dependence, just the opposite of independence.')
            : '') +
          aviso('<b>Essential condition.</b> The formula requires ' + K('P(A) > 0') + '. ' +
                'The denominator of a conditional probability is the probability of the event you already know has happened; ' +
                'it cannot be zero.');
      });
  };

  /* ==================================================================
     4) contingenciaLab — laboratorio de tablas de contingencia (4.8.3)
     ================================================================== */
  R.contingenciaLab = function (node) {
    shell(node,
      'Contingency table lab',
      'The four counts inside the table are editable: write integers, for example ' +
      '<code>21</code>, <code>84</code>, <code>38</code> and <code>57</code>. ' +
      'The applet calculates the totals, the four conditional probabilities and, above all, compares ' +
      '$P(A \\mid B)$ with $P(B \\mid A)$: they share the numerator, but <b>they almost never coincide</b>. ' +
      'You can also change the names of the two characteristics to suit any problem.',
      [
        { id: 'n11', label: 'Yes and B yes', type: 'number', min: 0, max: 100000, value: 21 },
        { id: 'n12', label: 'Yes and B no', type: 'number', min: 0, max: 100000, value: 84 },
        { id: 'n21', label: 'A no and B yes', type: 'number', min: 0, max: 100000, value: 38 },
        { id: 'n22', label: 'A no and B no', type: 'number', min: 0, max: 100000, value: 57 },
        { id: 'labA', label: 'Characteristic A (rows)', type: 'text', value: 'Boy' },
        { id: 'labB', label: 'Characteristic B (columns)', type: 'text', value: 'Blue Eyes' },
        { type: 'presets', list: [
          { label: 'Hospital: 200 births',
            title: '21 boys with blue eyes, 84 boys with another colour, 38 girls with blue eyes, 57 girls with another colour',
            apply: function (c) {
              c.n11.value = 21; c.n12.value = 84; c.n21.value = 38; c.n22.value = 57;
              c.labA.value = 'Boy'; c.labB.value = 'Blue Eyes';
            } },
          { label: 'Technology: 100 young people',
            apply: function (c) {
              c.n11.value = 30; c.n12.value = 13; c.n21.value = 45; c.n22.value = 12;
              c.labA.value = 'Boy'; c.labB.value = 'Computer';
            } },
          { label: 'Class of 22 students',
            apply: function (c) {
              c.n11.value = 6; c.n12.value = 1; c.n21.value = 6; c.n22.value = 9;
              c.labA.value = 'Basketball'; c.labB.value = 'Football';
            } },
          { label: 'Bus with 32 passengers',
            apply: function (c) {
              c.n11.value = 10; c.n12.value = 9; c.n21.value = 8; c.n22.value = 5;
              c.labA.value = 'Man'; c.labB.value = 'Going to work';
            } },
          { label: 'Box of 16 balls: independent case',
            apply: function (c) {
              c.n11.value = 3; c.n12.value = 3; c.n21.value = 5; c.n22.value = 5;
              c.labA.value = 'Red'; c.labB.value = 'Numbered with 1';
            } },
          { label: 'Medical test on 10,000 people',
            apply: function (c) {
              c.n11.value = 99; c.n12.value = 1; c.n21.value = 495; c.n22.value = 9405;
              c.labA.value = 'Sick'; c.labB.value = 'Positive';
            } }
        ] }
      ],
      function (v) {
        var n11 = cuenta(v.n11, 'The “A yes and B yes” count');
        var n12 = cuenta(v.n12, 'The “A yes and B no” count');
        var n21 = cuenta(v.n21, 'The “A no and B yes” count');
        var n22 = cuenta(v.n22, 'The “A no and B no” count');
        var labA = String(v.labA || 'A').trim() || 'A';
        var labB = String(v.labB || 'B').trim() || 'B';
        var fA = n11 + n12, fnoA = n21 + n22, cB = n11 + n21, cnoB = n12 + n22;
        var tot = fA + fnoA;
        if (tot < 2)
          throw Error('The table needs at least 2 cases in total: with a single individual there is nothing to ' +
                      'condition on. Increase one of the four counts.');

        var tab = contingencia({
          cols: [labB + ' yes (B)', labB + ' no (B\u2032)'],
          filas: [
            { lab: labA + ' yes (A)', celdas: [n11, n12] },
            { lab: labA + ' no (A\u2032)', celdas: [n21, n22] }
          ],
          capC: labB, capF: labA,
          resalta: [{ f: 0, c: 0 }],
          cap: 'The yellow cell is ' + K('n(A \\cap B) = ' + n11) + ', the numerator <b>common</b> to ' +
               K('P(A \\mid B)') + ' and to ' + K('P(B \\mid A)') + '.'
        });

        var pA = frac(fA, tot), pB = frac(cB, tot), pAB = frac(n11, tot);
        var pBdA = razon(n11, fA, labA + ' yes');
        var pAdB = razon(n11, cB, labB + ' yes');
        var pBdnoA = razon(n21, fnoA, labA + ' no');
        var pAdnoB = razon(n12, cnoB, labB + ' no');

        var caras =
          '<div class="ap-grid2">' +
          tarjeta('P(B | A) = P(' + esc(labB) + ' | ' + esc(labA) + ')',
            resultado(fracTxt(pBdA) + '  =  ' + nc(fVal(pBdA), 4),
              'Universe: the row «' + esc(labA) + ' yes, with ' + fA + ' cases') +
            KD('P(B \\mid A) = \\frac{' + n11 + '}{' + fA + '}'), 'ap-card-ok') +
          tarjeta('P(A | B) = P(' + esc(labA) + ' | ' + esc(labB) + ')',
            resultado(fracTxt(pAdB) + '  =  ' + nc(fVal(pAdB), 4),
              'Universe: the column “' + esc(labB) + ' yes, with ' + cB + ' cases') +
            KD('P(A \\mid B) = \\frac{' + n11 + '}{' + cB + '}'), 'ap-card-avi') +
          '</div>';

        var comp = barras({
          items: [
            { lab: 'P(B | A)', valor: fVal(pBdA), txt: fracTxt(pBdA) + ' = ' + nc(fVal(pBdA), 4),
              color: COL.verde, nota: n11 + ' of ' + fA + ' (row)' },
            { lab: 'P(A | B)', valor: fVal(pAdB), txt: fracTxt(pAdB) + ' = ' + nc(fVal(pAdB), 4),
              color: COL.naranja, nota: n11 + ' of ' + cB + ' (column)' },
            { lab: 'P(B)', valor: fVal(pB), txt: fracTxt(pB) + ' = ' + nc(fVal(pB), 4),
              color: COL.azul, nota: cB + ' of ' + tot + ' (unconditioned)' },
            { lab: 'P(A)', valor: fVal(pA), txt: fracTxt(pA) + ' = ' + nc(fVal(pA), 4),
              color: COL.morado, nota: fA + ' of ' + tot + ' (unconditioned)' }
          ],
          max: 1,
          cap: 'Same numerator, different denominators: that is why swapping the two sides of the bar changes the result.'
        });

        var todas = tabla(['Conditional', 'Universe (denominator)', 'Favourable', 'Exact value', 'Decimal'], [
          { celdas: [K('P(B \\mid A)'), esc(labA) + ' yes: ' + fA, String(n11), K(fracTex(pBdA)), nc(fVal(pBdA), 4)], clase: 'ap-hi' },
          [K('P(B \\mid A\')'), esc(labA) + ' no: ' + fnoA, String(n21), K(fracTex(pBdnoA)), nc(fVal(pBdnoA), 4)],
          { celdas: [K('P(A \\mid B)'), esc(labB) + ' yes: ' + cB, String(n11), K(fracTex(pAdB)), nc(fVal(pAdB), 4)], clase: 'ap-hi' },
          [K('P(A \\mid B\')'), esc(labB) + ' no: ' + cnoB, String(n12), K(fracTex(pAdnoB)), nc(fVal(pAdnoB), 4)]
        ]);

        var indep = fIgual(pAB, fProd(pA, pB));
        var difer = Math.abs(fVal(pBdA) - fVal(pAdB));

        return tab + caras + comp + todas +
          '<div class="mx-info"><b>Why they do not match.</b> The two conditional probabilities are calculated with the same ' +
          'numerator ' + K('n(A \\cap B) = ' + n11) + ', but one divides by the total of the <b>row</b> (' + fA +
          '), and the other by the total of the <b>column</b> (' + cB + '). ' +
          (difer < 1e-12
            ? 'Here they coincide because both totals are equal; it is the exception, not the rule.'
            : 'The difference between the two is ' + nc(difer, 4) + ' in probability, that is ' +
              nc(100 * difer, 2) + ' percentage points.') + '</div>' +
          (indep
            ? bien('<b>Independence.</b> ' + K('P(A) \\cdot P(B) = ' + fracTex(fProd(pA, pB))) + ' coincides with ' +
                   K('P(A \\cap B) = ' + fracTex(pAB)) + ', so the two characteristics are <b>independent</b>: ' +
                   'notice that ' + K('P(B \\mid A) = P(B \\mid A\') = P(B)') + '.')
            : nota('<b>Dependence.</b> ' + K('P(A) \\cdot P(B) = ' + S.kf(fVal(fProd(pA, pB)), 4)) +
                   ' compared with ' + K('P(A \\cap B) = ' + S.kf(fVal(pAB), 4)) + ': they do not coincide, so the two ' +
                   'characteristics are <b>dependent</b>. You can also see it in the fact that ' +
                   K('P(B \\mid A) = ' + S.kf(fVal(pBdA), 4)) + ' and ' +
                   K('P(B \\mid A\') = ' + S.kf(fVal(pBdnoA), 4)) + ' are different.')) +
          aviso('<b>The costliest mistake in this topic.</b> Confusing ' + K('P(A \\mid B)') + ' with ' + K('P(B \\mid A)') +
                ' is the <b>inversion fallacy</b>. Always ask yourself: what do I already know? ' +
                'That is what goes behind the bar, and its total is the denominator.');
      });
  };

  /* ==================================================================
     5) hospital — los 200 nacimientos del hospital (4.8.3.1)
     ================================================================== */
  R.hospital = function (node) {
    shell(node,
      'The 200 births in the hospital',
      'Out of 200 births, 105 are boys and 95 girls; 21 of the boys and 38 of the girls have blue eyes. ' +
      'Write the four counts as integers, for example <code>105</code>, <code>21</code>, ' +
      '<code>95</code> and <code>38</code>. The applet completes the table and answers the four classic ' +
      'questions, including the inverse one $P(\\text{girl} \\mid \\text{blue})$, which anticipates ' +
      'Bayes’ theorem.',
      [
        { id: 'nn', label: 'Boys', type: 'number', min: 0, max: 5000, value: 105 },
        { id: 'na', label: 'Boys with blue eyes', type: 'number', min: 0, max: 5000, value: 21 },
        { id: 'mn', label: 'Girls', type: 'number', min: 0, max: 5000, value: 95 },
        { id: 'ma', label: 'Girls with blue eyes', type: 'number', min: 0, max: 5000, value: 38 },
        { id: 'preg', label: 'Question', type: 'select', value: 'noazul', options: [
          { value: 'noazul', label: 'a) Not having blue eyes' },
          { value: 'azulnino', label: 'b) Blue eyes given that it is a boy' },
          { value: 'azulnina', label: 'c) Blue eyes given that it is a girl' },
          { value: 'ninaazul', label: 'being a girl given that she has blue eyes' }
        ] },
        { type: 'presets', list: [
          { label: 'Hospital data: 200 births',
            apply: function (c) { c.nn.value = 105; c.na.value = 21; c.mn.value = 95; c.ma.value = 38; c.preg.value = 'noazul'; } },
          { label: 'The inverse: girl given blue eyes',
            title: 'The same data, question d)',
            apply: function (c) { c.nn.value = 105; c.na.value = 21; c.mn.value = 95; c.ma.value = 38; c.preg.value = 'ninaazul'; } },
          { label: 'If eye colour were independent of sex',
            title: 'Same proportion of blue eyes in both groups',
            apply: function (c) { c.nn.value = 100; c.na.value = 30; c.mn.value = 100; c.ma.value = 30; c.preg.value = 'azulnino'; } },
          { label: 'Groups of very different size',
            apply: function (c) { c.nn.value = 160; c.na.value = 32; c.mn.value = 40; c.ma.value = 20; c.preg.value = 'ninaazul'; } },
          { label: 'Rare trait',
            apply: function (c) { c.nn.value = 105; c.na.value = 3; c.mn.value = 95; c.ma.value = 7; c.preg.value = 'ninaazul'; } }
        ] }
      ],
      function (v) {
        var nn = cuenta(v.nn, 'The number of boys', 5000);
        var na = cuenta(v.na, 'The number of boys with blue eyes', 5000);
        var mn = cuenta(v.mn, 'The number of girls', 5000);
        var ma = cuenta(v.ma, 'The number of girls with blue eyes', 5000);
        if (na > nn) throw Error('Boys with blue eyes (' + na + ') cannot be more than the boys (' + nn + ').');
        if (ma > mn) throw Error('Girls with blue eyes (' + ma + ') cannot be more than the girls (' + mn + ').');
        var tot = nn + mn;
        if (tot < 2) throw Error('You need at least 2 births to choose one at random.');
        var azul = na + ma, otro = tot - azul;

        var tab = contingencia({
          cols: ['Blue eyes (B)', 'Other colour (B′)'],
          filas: [
            { lab: 'Boy (A)', celdas: [na, nn - na] },
            { lab: 'Girl (A′)', celdas: [ma, mn - ma] }
          ],
          capC: 'Eye color', capF: 'Sex',
          resalta: [{ f: 0, c: 0 }],
          cap: 'Each part is solved by choosing the right band: the row to condition on sex, ' +
               'the column to condition on eye colour.'
        });

        var pAzul = frac(azul, tot), pOtro = frac(otro, tot);
        var pNino = frac(nn, tot), pNina = frac(mn, tot);
        var pAzulNino = razon(na, nn, 'boys');
        var pAzulNina = razon(ma, mn, 'girls');
        var pNinaAzul = razon(ma, azul, 'the blue eyes');
        var pNinoAzul = razon(na, azul, 'the blue eyes');

        var arb = arbol({ lab: '', hijos: [
          { lab: 'N', p: pNino, color: COL.azul, hijos: [
            { lab: 'B', p: pAzulNino, color: COL.teal, camino: 'boy and blue eyes' },
            { lab: 'B\u2032', p: fResta(UNO, pAzulNino), color: COL.gris, camino: 'boy and another colour' }
          ] },
          { lab: 'Ñ', p: pNina, color: COL.rojo, hijos: [
            { lab: 'B', p: pAzulNina, color: COL.teal, camino: 'girl and blue eyes' },
            { lab: 'B\u2032', p: fResta(UNO, pAzulNina), color: COL.gris, camino: 'girl and another color' }
          ] }
        ] }, {
          cap: 'The same table read as a tree: first sex, then eye colour conditional on sex. ' +
               'The four leaves are the four inner cells of the table.',
          label: 'Hospital tree', pasoY: 70
        });

        var respuestas = {
          noazul: { tex: 'P(B\')', f: pOtro, txt: 'Not having blue eyes',
            desar: 'It can be done in two ways. Counting: ' +
              KD('P(B\') = \\frac{' + otro + '}{' + tot + '} = ' + fracFull(pOtro)) +
              'or with the probability of the opposite, which is faster: ' +
              KD('P(B\') = 1 - P(B) = 1 - ' + fracTex(pAzul) + ' = ' + fracFull(pOtro)) },
          azulnino: { tex: 'P(B \\mid A)', f: pAzulNino, txt: 'Blue eyes given that it is a boy',
            desar: 'The information “it is a boy” reduces the universe to the <b>first row</b>, with ' + nn + ' cases:' +
              KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{' + na + '}{' + nn + '} = ' + fracFull(pAzulNino)) },
          azulnina: { tex: 'P(B \\mid A\')', f: pAzulNina, txt: 'Blue eyes given that it is a girl',
            desar: 'Now the universe is the <b>second row</b>, with ' + mn + ' cases:' +
              KD('P(B \\mid A\') = \\frac{' + ma + '}{' + mn + '} = ' + fracFull(pAzulNina)) },
          ninaazul: { tex: 'P(A\' \\mid B)', f: pNinaAzul, txt: 'Being a girl given that she has blue eyes',
            desar: 'The information is now the eye colour, so the universe is the <b>first column</b>, ' +
              'with ' + azul + ' cases:' +
              KD('P(A\' \\mid B) = \\frac{' + ma + '}{' + azul + '} = ' + fracFull(pNinaAzul)) +
              'Look at the twist: we ask about the <b>cause</b> (sex) from the <b>clue</b> ' +
              '(the eye colour). That twist is exactly what Bayes’ theorem formalises.' }
        };
        var r = respuestas[v.preg] || respuestas.noazul;

        var todas = tabla(['Question', 'Expression', 'Exact value', 'Decimal', 'Percentage'], [
          [K('P(B\')') + ' other colour', 'of ' + otro + ' divided by ' + tot, K(fracTex(pOtro)), nc(fVal(pOtro), 4), pct(fVal(pOtro), 1)],
          [K('P(B \\mid A)') + ' blue given boy', 'of ' + na + ' divided by ' + nn, K(fracTex(pAzulNino)), nc(fVal(pAzulNino), 4), pct(fVal(pAzulNino), 1)],
          [K('P(B \\mid A\')') + ' blue given girl', 'of ' + ma + ' divided by ' + mn, K(fracTex(pAzulNina)), nc(fVal(pAzulNina), 4), pct(fVal(pAzulNina), 1)],
          [K('P(A\' \\mid B)') + ' girl given blue', 'of ' + ma + ' divided by ' + azul, K(fracTex(pNinaAzul)), nc(fVal(pNinaAzul), 4), pct(fVal(pNinaAzul), 1)],
          [K('P(A \\mid B)') + ' boy given blue', 'of ' + na + ' divided by ' + azul, K(fracTex(pNinoAzul)), nc(fVal(pNinoAzul), 4), pct(fVal(pNinoAzul), 1)]
        ]);

        var indep = fIgual(frac(na, tot), fProd(pNino, pAzul));

        return tab + arb +
          resultado(fracTxt(r.f) + '  =  ' + nc(fVal(r.f), 4) + '  =  ' + pct(fVal(r.f), 2), r.txt) +
          '<div class="mx-info"><b>Development of the chosen question.</b> ' + r.desar + '</div>' +
          todas +
          (indep
            ? bien('<b>Independence.</b> The proportion of blue eyes is the same in both groups, ' +
                   'so sex and eye color are <b>independent</b>: ' +
                   K('P(B \\mid A) = P(B \\mid A\') = P(B)') + '.')
            : mal('<b>Dependence.</b> ' +
                  K('P(A) \\cdot P(B) = ' + fracTex(pNino) + ' \\cdot ' + fracTex(pAzul) + ' = ' +
                    S.kf(fVal(fProd(pNino, pAzul)), 4)) + ' compared with ' +
                  K('P(A \\cap B) = ' + fracTex(frac(na, tot)) + ' = ' + S.kf(na / tot, 4)) +
                  '. They do not match: eye color and sex are <b>dependent</b> in this sample.')) +
          nota('<b>Two conditional probabilities that should never be confused.</b> ' +
               K('P(B \\mid A\') = ' + fracTex(pAzulNina)) + ' (of the girls, how many have blue eyes) and ' +
               K('P(A\' \\mid B) = ' + fracTex(pNinaAzul)) + ' (of those with blue eyes, how many are girls). ' +
               'They share the numerator ' + ma + ', but the denominator is ' + mn + ' in one case and ' + azul +
               ' in the other.');
      });
  };

  /* ==================================================================
     6) tecnologias — chicos, chicas, ordenador y tableta (4.8.3.2)
     ================================================================== */
  R.tecnologias = function (node) {
    shell(node,
      'Boys, girls, computer and tablet',
      'One hundred young people choose between computer and tablet. The four inner counts of the table are ' +
      'editable: write whole numbers, for example <code>45</code> (girls with computer), <code>12</code> ' +
      '(girls with tablet), <code>30</code> and <code>13</code>. ' +
      'Then choose one of the three questions in the statement and the applet solves it, pointing out the band ' +
      'of the table that serves as a universe.',
      [
        { id: 'co', label: 'Girls with computer', type: 'number', min: 0, max: 5000, value: 45 },
        { id: 'ct', label: 'Girls with tablet', type: 'number', min: 0, max: 5000, value: 12 },
        { id: 'ho', label: 'Boys with computer', type: 'number', min: 0, max: 5000, value: 30 },
        { id: 'ht', label: 'Boys with tablet', type: 'number', min: 0, max: 5000, value: 13 },
        { id: 'preg', label: 'Question', type: 'select', value: 'tableta', options: [
          { value: 'tableta', label: 'a) Prefer the tablet' },
          { value: 'chicaTab', label: 'being a girl given that she prefers the tablet' },
          { value: 'ordChico', label: 'c) Preferring the computer given that it is a boy' }
        ] },
        { type: 'presets', list: [
          { label: 'Study data: 100 young people',
            apply: function (c) { c.co.value = 45; c.ct.value = 12; c.ho.value = 30; c.ht.value = 13; c.preg.value = 'tableta'; } },
          { label: 'Part b): girl given tablet',
            apply: function (c) { c.co.value = 45; c.ct.value = 12; c.ho.value = 30; c.ht.value = 13; c.preg.value = 'chicaTab'; } },
          { label: 'Part c): computer given boy',
            apply: function (c) { c.co.value = 45; c.ct.value = 12; c.ho.value = 30; c.ht.value = 13; c.preg.value = 'ordChico'; } },
          { label: 'Identical preferences in both groups',
            title: 'Independent case',
            apply: function (c) { c.co.value = 45; c.ct.value = 15; c.ho.value = 30; c.ht.value = 10; c.preg.value = 'ordChico'; } },
          { label: 'Small sample: 24 people',
            apply: function (c) { c.co.value = 9; c.ct.value = 5; c.ho.value = 7; c.ht.value = 3; c.preg.value = 'chicaTab'; } }
        ] }
      ],
      function (v) {
        var co = cuenta(v.co, 'Girls with computer', 5000);
        var ct = cuenta(v.ct, 'Girls with tablet', 5000);
        var ho = cuenta(v.ho, 'Boys with computer', 5000);
        var ht = cuenta(v.ht, 'Boys with tablet', 5000);
        var chicas = co + ct, chicos = ho + ht;
        var ord = co + ho, tab2 = ct + ht, tot = chicas + chicos;
        if (tot < 2) throw Error('At least two people must be surveyed. Increase one of the four counts.');

        var marca = v.preg === 'tableta' ? [{ col: 1 }]
                  : v.preg === 'chicaTab' ? [{ col: 1 }]
                  : [{ fila: 1 }];
        var tabla2 = contingencia({
          cols: ['Computer (O)', 'Tablet (D)'],
          filas: [
            { lab: 'Girl (M)', celdas: [co, ct] },
            { lab: 'Boy (H)', celdas: [ho, ht] }
          ],
          capC: 'Preferred device', capF: 'Sex',
          resalta: marca,
          cap: 'The highlighted band is the universe of the chosen question: its total is the denominator.'
        });

        var pD = frac(tab2, tot), pO = frac(ord, tot);
        var pChicaD = razon(ct, tab2, 'those who prefer the tablet');
        var pOChico = razon(ho, chicos, 'the boys');
        var pChica = frac(chicas, tot);

        var respuestas = {
          tableta: { f: pD, lab: 'Prefer the tablet',
            desar: 'There is no condition: the universe is the ' + tot + ' people.' +
              KD('P(D) = \\frac{n(D)}{n(E)} = \\frac{' + tab2 + '}{' + tot + '} = ' + fracFull(pD)) },
          chicaTab: { f: pChicaD, lab: 'Being a girl given that she prefers the tablet',
            desar: 'The information reduces the universe to the tablet column, ' + tab2 + ' cases:' +
              KD('P(M \\mid D) = \\frac{n(M \\cap D)}{n(D)} = \\frac{' + ct + '}{' + tab2 + '} = ' + fracFull(pChicaD)) },
          ordChico: { f: pOChico, lab: 'Preferring the computer given that it is a boy',
            desar: 'The information reduces the universe to the row of boys, with ' + chicos + ' cases:' +
              KD('P(O \\mid H) = \\frac{n(O \\cap H)}{n(H)} = \\frac{' + ho + '}{' + chicos + '} = ' + fracFull(pOChico)) }
        };
        var r = respuestas[v.preg] || respuestas.tableta;

        var barr = barras({
          items: [
            { lab: 'P(D)', valor: fVal(pD), txt: fracTxt(pD) + ' = ' + nc(fVal(pD), 4), color: COL.azul,
              nota: 'the whole sample: ' + tab2 + ' of ' + tot },
            { lab: 'P(D | M)', valor: ct / (chicas || 1), txt: fracTxt(razon(ct, chicas, 'the girls')) +
              ' = ' + nc(ct / (chicas || 1), 4), color: COL.morado, nota: ct + ' of ' + chicas + ' girls' },
            { lab: 'P(D | H)', valor: ht / (chicos || 1), txt: fracTxt(razon(ht, chicos, 'the boys')) +
              ' = ' + nc(ht / (chicos || 1), 4), color: COL.teal, nota: ht + ' of ' + chicos + ' boys' },
            { lab: 'P(M | D)', valor: fVal(pChicaD), txt: fracTxt(pChicaD) + ' = ' + nc(fVal(pChicaD), 4),
              color: COL.naranja, nota: ct + ' of ' + tab2 + ' (column)' }
          ],
          max: 1,
          cap: 'The first three bars ask about the device; the fourth one inverts the question.'
        });

        return tabla2 + barr +
          resultado(fracTxt(r.f) + '  =  ' + nc(fVal(r.f), 4) + '  =  ' + pct(fVal(r.f), 2), r.lab) +
          '<div class="mx-info"><b>Development.</b> ' + r.desar + '</div>' +
          kvs([
            ['Girls', chicas + ' (' + pct(fVal(pChica), 1) + ')'],
            ['Boys', chicos + ' (' + pct(chicos / tot, 1) + ')'],
            ['They prefer computers', ord + ' (' + pct(fVal(pO), 1) + ')'],
            ['They prefer tablets', tab2 + ' (' + pct(fVal(pD), 1) + ')']
          ]) +
          nota('<b>Practical rule.</b> What goes <b>after</b> the bar is the information you already know, and its total ' +
               'is the denominator. In part b) the information is “prefers the tablet”, so you divide by ' +
               tab2 + '; in c) the information is “it is a boy”, so you divide by ' + chicos + '.') +
          aviso('With this data ' + K('P(M \\mid D) = ' + fracTex(pChicaD)) + ' and ' +
                K('P(D \\mid M) = ' + fracTex(razon(ct, chicas, 'the girls'))) +
                ': two different numbers for two different questions, even though they both talk about girls and tablets.');
      });
  };

  /* ==================================================================
     7) reglaProducto — la regla del producto (4.8.4)
     ================================================================== */
  R.reglaProducto = function (node) {
    shell(node,
      'The product rule',
      'Solving for the intersection in the definition of conditional probability gives the most useful ' +
      'tool of the topic: $P(A \\cap B) = P(A) \\cdot P(B \\mid A)$. ' +
      'Multiplying along a path of a tree is applying this rule. ' + FORMATO_P + ' ' +
      'Write for example <code>14/24</code> in $P(A)$ and <code>8/14</code> in $P(B \\mid A)$; ' +
      'tick the third stage to see the chained version.',
      [
        { id: 'pA', label: 'P(A), first stage', type: 'text', value: '14/24' },
        { id: 'pBA', label: 'P(B | A), second stage', type: 'text', value: '8/14' },
        { id: 'tres', label: 'Add a third stage', type: 'check', value: false },
        { id: 'pCAB', label: 'P(C | A ∩ B), third stage', type: 'text', value: '1/2' },
        { id: 'nomA', label: 'Name of the first stage', type: 'text', value: 'woman' },
        { id: 'nomB', label: 'Second stage name', type: 'text', value: 'reading' },
        { type: 'presets', list: [
          { label: 'Library: woman and reading',
            title: 'P(A) = 14/24 and P(B | A) = 8/14',
            apply: function (c) {
              c.pA.value = '14/24'; c.pBA.value = '8/14'; c.tres.checked = false;
              c.nomA.value = 'woman'; c.nomB.value = 'reading';
            } },
          { label: 'Café: woman and having coffee',
            title: 'P(A) = 10/22 and P(B | A) = 4/10',
            apply: function (c) {
              c.pA.value = '10/22'; c.pBA.value = '4/10'; c.tres.checked = false;
              c.nomA.value = 'woman'; c.nomB.value = 'having coffee';
            } },
          { label: 'Urn with 2 white and 2 blue, without replacement',
            apply: function (c) {
              c.pA.value = '2/4'; c.pBA.value = '1/3'; c.tres.checked = false;
              c.nomA.value = 'white'; c.nomB.value = 'white';
            } },
          { label: 'Three cards from a deck of 40, without replacement',
            apply: function (c) {
              c.pA.value = '10/40'; c.pBA.value = '9/39'; c.tres.checked = true; c.pCAB.value = '8/38';
              c.nomA.value = 'cups'; c.nomB.value = 'cups';
            } },
          { label: 'Independent stages: the product simplifies',
            apply: function (c) {
              c.pA.value = '0.3'; c.pBA.value = '0.3'; c.tres.checked = false;
              c.nomA.value = 'face card'; c.nomB.value = 'face card';
            } },
          { label: 'Languages: woman and speaks two languages',
            apply: function (c) {
              c.pA.value = '18/33'; c.pBA.value = '4/18'; c.tres.checked = false;
              c.nomA.value = 'woman'; c.nomB.value = 'two languages';
            } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pA, 'P(A)');
        var pBA = leeP(v.pBA, 'P(B | A)');
        var tres = v.tres === true || v.tres === 'true';
        var pCAB = tres ? leeP(v.pCAB, 'P(C | A \u2229 B)') : null;
        var nomA = String(v.nomA || 'A').trim() || 'A';
        var nomB = String(v.nomB || 'B').trim() || 'B';
        if (fIgual(pA, CERO))
          throw Error('With P(A) = 0 the second stage cannot exist: write a probability greater than 0 into P(A).');
        var pAB = fProd(pA, pBA);
        var pABC = tres ? fProd(pAB, pCAB) : null;

        var hijosA = tres
          ? [{ lab: 'B', p: pBA, color: COL.verde, hijos: [
                { lab: 'C', p: pCAB, color: COL.teal, camino: 'A and B and C' },
                { lab: 'C\u2032', p: fResta(UNO, pCAB), color: COL.gris, camino: 'A and B and not C' }
              ] },
              { lab: 'B\u2032', p: fResta(UNO, pBA), color: COL.gris, camino: 'A and not B' }]
          : [{ lab: 'B', p: pBA, color: COL.verde, camino: nomA + ' and ' + nomB },
             { lab: 'B\u2032', p: fResta(UNO, pBA), color: COL.gris, camino: nomA + ' and not ' + nomB }];

        var arb = arbol({ lab: '', hijos: [
          { lab: 'A', p: pA, color: COL.azul, hijos: hijosA },
          { lab: 'A\u2032', p: fResta(UNO, pA), color: COL.rojo,
            camino: 'not ' + nomA }
        ] }, {
          cap: 'The path is the one that goes down through $A$ and continues through $B$: you multiply their ' +
               'probabilities because the second is already conditional on the first.',
          label: 'Product rule tree', pasoY: 72
        });

        var desar = tres
          ? KD('P(A \\cap B \\cap C) = P(A) \\cdot P(B \\mid A) \\cdot P(C \\mid A \\cap B) = ' +
               fracTex(pA) + ' \\cdot ' + fracTex(pBA) + ' \\cdot ' + fracTex(pCAB) + ' = ' + fracFull(pABC))
          : KD('P(A \\cap B) = P(A) \\cdot P(B \\mid A) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pBA) +
               ' = ' + fracFull(pAB));
        var res = tres ? pABC : pAB;

        return arb +
          resultado(fracTxt(res) + '  =  ' + nc(fVal(res), 4) + '  =  ' + pct(fVal(res), 2),
            tres ? 'P(A \u2229 B \u2229 C)' : 'P(' + esc(nomA) + ' and ' + esc(nomB) + ')') +
          '<div class="mx-info"><b>From definition to rule.</b>' +
          pasos([
            'Definition: ' + K('P(B \\mid A) = \\dfrac{P(A \\cap B)}{P(A)}') + '.',
            'Both sides are multiplied by ' + K('P(A)') + ': ' +
              K('P(A) \\cdot P(B \\mid A) = P(A \\cap B)') + '.',
            'With your data: ' + desar
          ]) + '</div>' +
          tabla(['Path', 'Product', 'Exact value', 'Decimal'], [
            { celdas: ['A and B', K(fracTex(pA) + ' \\cdot ' + fracTex(pBA)), K(fracTex(pAB)), nc(fVal(pAB), 4)], clase: 'ap-hi' },
            ['A and not B', K(fracTex(pA) + ' \\cdot ' + fracTex(fResta(UNO, pBA))),
              K(fracTex(fProd(pA, fResta(UNO, pBA)))), nc(fVal(fProd(pA, fResta(UNO, pBA))), 4)],
            ['not A', K(fracTex(fResta(UNO, pA))), K(fracTex(fResta(UNO, pA))), nc(1 - fVal(pA), 4)]
          ]) +
          (fIgual(pBA, CERO)
            ? aviso('With ' + K('P(B \\mid A) = 0') + ' the intersection is impossible: ' + K('P(A \\cap B) = 0') + '.')
            : '') +
          nota('<b>The symmetric version.</b> It also holds that ' + K('P(A \\cap B) = P(B) \\cdot P(A \\mid B)') +
               ': choose the one that takes less work with the data of the statement. ' +
               'If the events are <b>independent</b>, ' + K('P(B \\mid A) = P(B)') + ' and the rule ' +
               'becomes the direct product ' + K('P(A \\cap B) = P(A) \\cdot P(B)') + '.') +
          aviso('<b>The typical mistake.</b> Multiplying ' + K('P(A) \\cdot P(B)') + ' when the stages are ' +
                'dependent. When drawing without replacement the second probability <b>changes</b>, and you must ' +
                'use the conditional one, not the initial one.');
      });
  };

  /* ==================================================================
     8) biblioteca — la biblioteca y la cafetería (4.8.4.1 y 4.8.4.2)
     ================================================================== */
  R.biblioteca = function (node) {
    shell(node,
      'The library and the café',
      'In a library there are 14 women and 10 men; 8 of the women and 5 of the men are reading. ' +
      'What is the probability that a person chosen at random is a <b>woman and reading</b>? ' +
      'Write the four counts as integers, for example <code>14</code>, <code>8</code>, ' +
      '<code>10</code> and <code>5</code>. The applet solves the problem by <b>both routes</b>: ' +
      'with the product rule and by counting directly, and checks that they match.',
      [
        { id: 'nM', label: 'Women', type: 'number', min: 0, max: 2000, value: 14 },
        { id: 'nML', label: 'Women who meet the condition', type: 'number', min: 0, max: 2000, value: 8 },
        { id: 'nH', label: 'Men', type: 'number', min: 0, max: 2000, value: 10 },
        { id: 'nHL', label: 'Men who meet the condition', type: 'number', min: 0, max: 2000, value: 5 },
        { id: 'cond', label: 'Name of the condition', type: 'text', value: 'reading' },
        { type: 'presets', list: [
          { label: 'Library: 14 women and 10 men',
            title: '8 women and 5 men are reading',
            apply: function (c) { c.nM.value = 14; c.nML.value = 8; c.nH.value = 10; c.nHL.value = 5; c.cond.value = 'reading'; } },
          { label: 'Café: 12 men and 10 women',
            title: '7 men and 4 women drink coffee',
            apply: function (c) { c.nM.value = 10; c.nML.value = 4; c.nH.value = 12; c.nHL.value = 7; c.cond.value = 'having coffee'; } },
          { label: 'Languages: 18 women and 15 men',
            apply: function (c) { c.nM.value = 18; c.nML.value = 4; c.nH.value = 15; c.nHL.value = 6; c.cond.value = 'speaks two languages'; } },
          { label: 'Bus with 32 passengers',
            apply: function (c) { c.nM.value = 13; c.nML.value = 8; c.nH.value = 19; c.nHL.value = 10; c.cond.value = 'goes to work'; } },
          { label: 'Same proportion in both groups',
            title: 'Independent case',
            apply: function (c) { c.nM.value = 14; c.nML.value = 7; c.nH.value = 10; c.nHL.value = 5; c.cond.value = 'reading'; } }
        ] }
      ],
      function (v) {
        var nM = cuenta(v.nM, 'The number of women', 2000);
        var nML = cuenta(v.nML, 'The number of women who meet the condition', 2000);
        var nH = cuenta(v.nH, 'The number of men', 2000);
        var nHL = cuenta(v.nHL, 'The number of men who meet the condition', 2000);
        var cond = String(v.cond || 'the condition').trim() || 'the condition';
        if (nML > nM) throw Error('Women who satisfy the condition (' + nML + ') cannot be more than the women (' + nM + ').');
        if (nHL > nH) throw Error('Men who satisfy the condition (' + nHL + ') cannot be more than the men (' + nH + ').');
        var tot = nM + nH;
        if (tot < 2) throw Error('You need at least 2 people to choose one at random.');
        var nL = nML + nHL;

        var tab = contingencia({
          cols: [cond.charAt(0).toUpperCase() + cond.slice(1) + ' (B)', 'No (B\u2032)'],
          filas: [
            { lab: 'Female (A)', celdas: [nML, nM - nML] },
            { lab: 'Man (A′)', celdas: [nHL, nH - nHL] }
          ],
          capC: 'Condition', capF: 'Sex',
          resalta: [{ f: 0, c: 0 }],
          cap: 'The highlighted cell is ' + K('n(A \\cap B) = ' + nML) +
               ': the number of cases that satisfy <b>both</b> things at once.'
        });

        var pA = frac(nM, tot);
        var pBA = razon(nML, nM, 'women');
        var pAB = fProd(pA, pBA);
        var directa = frac(nML, tot);
        var pB = frac(nL, tot);
        var pAdB = razon(nML, nL, 'those who satisfy the condition');

        var arb = arbol({ lab: '', hijos: [
          { lab: 'M', p: pA, color: COL.morado, hijos: [
            { lab: 'B', p: pBA, color: COL.verde, camino: 'woman and ' + cond },
            { lab: 'B\u2032', p: fResta(UNO, pBA), color: COL.gris, camino: 'woman and not' }
          ] },
          { lab: 'H', p: fResta(UNO, pA), color: COL.azul, hijos: [
            { lab: 'B', p: razon(nHL, nH, 'men'), color: COL.verde, camino: 'man and ' + cond },
            { lab: 'B\u2032', p: fResta(UNO, razon(nHL, nH, 'men')), color: COL.gris, camino: 'man and not' }
          ] }
        ] }, {
          cap: 'The first branch is ' + K('P(A) = ' + fracTex(pA)) + ' and the second, already conditioned, ' +
               K('P(B \\mid A) = ' + fracTex(pBA)) + '. Their product is the leaf above.',
          label: 'Library tree', pasoY: 70
        });

        var coincide = fIgual(pAB, directa);

        return tab + arb +
          resultado(fracTxt(pAB) + '  =  ' + nc(fVal(pAB), 4) + '  =  ' + pct(fVal(pAB), 2),
            'P(woman and ' + esc(cond) + ')') +
          '<div class="ap-grid2">' +
          tarjeta('Path 1: product rule',
            KD('P(A \\cap B) = P(A) \\cdot P(B \\mid A) = \\frac{' + nM + '}{' + tot + '} \\cdot \\frac{' +
               nML + '}{' + nM + '} = ' + fracFull(pAB)) +
            '<p>It simplifies ' + nM + ' and leaves directly ' + fracTxt(pAB) + '.</p>', 'ap-card-ok') +
          tarjeta('Path 2: Counting the Cell',
            KD('P(A \\cap B) = \\frac{n(A \\cap B)}{n(E)} = \\frac{' + nML + '}{' + tot + '} = ' + fracFull(directa)) +
            '<p>The ' + nML + ' cases of the cell between the ' + tot + ' people.</p>', 'ap-card-ok') +
          '</div>' +
          (coincide
            ? bien('<b>Both routes give the same result.</b> It is no coincidence: the product rule is nothing more ' +
                   'than the definition of conditional probability solved for the intersection, so it always leads to the same count.')
            : mal('Something is wrong with the counts: check the data.')) +
          kvs([
            ['P(A) to be a woman', fracTxt(pA) + ' = ' + nc(fVal(pA), 4)],
            ['P(B | A), satisfying the condition given that it is a woman', fracTxt(pBA) + ' = ' + nc(fVal(pBA), 4)],
            ['P(A \u2229 B)', fracTxt(pAB) + ' = ' + nc(fVal(pAB), 4)],
            ['P(B), meet the condition', fracTxt(pB) + ' = ' + nc(fVal(pB), 4)],
            ['P(A | B), being a woman given that the condition holds', fracTxt(pAdB) + ' = ' + nc(fVal(pAdB), 4)]
          ]) +
          nota('<b>When each route is convenient.</b> If the statement gives a complete table, counting the cell is ' +
               'immediate. If it gives probabilities by stages (first the group, then the condition ' +
               'within the group), the product rule is the only way: there are no cells to count.') +
          aviso('<b>“And” and “or” are not the same.</b> Here we are asked for “woman <b>and</b> ' + esc(cond) + '”, which is an ' +
                'intersection and is solved by multiplying. If the statement asked for “woman <b>or</b> ' + esc(cond) +
                '” you would have to add and subtract the intersection: ' + K('P(A \\cup B) = ' +
                fracTex(fResta(fSuma(pA, pB), directa)) + ' = ' + S.kf(fVal(fResta(fSuma(pA, pB), directa)), 4)) + '.');
      });
  };

  /* ==================================================================
     9) independencia — con devolución y sin devolución (4.8.5.1)
     ================================================================== */
  R.independencia = function (node) {
    shell(node,
      'With and without replacement',
      'Independence is not a matter of opinion: it is checked. Two items are drawn from a set of ' +
      '$N$ objects of which $F$ are favourable. Write whole numbers, for example <code>40</code> and ' +
      '<code>12</code> (the 12 face cards in a 40-card deck), and tick or untick replacement. ' +
      'The applet compares $P(A_2 \\mid A_1)$ with $P(A_2)$ and gives a verdict.',
      [
        { id: 'N', label: 'Total number of objects (N)', type: 'number', min: 2, max: 500, value: 40 },
        { id: 'F', label: 'Favourable objects (F)', type: 'number', min: 0, max: 500, value: 12 },
        { id: 'dev', label: 'With replacement', type: 'check', value: true },
        { id: 'nom', label: 'Name of the favorable event', type: 'text', value: 'face card' },
        { type: 'presets', list: [
          { label: 'Two face cards with replacement',
            title: 'Deck of 40, 12 face cards: 0.3 · 0.3 = 0.09',
            apply: function (c) { c.N.value = 40; c.F.value = 12; c.dev.checked = true; c.nom.value = 'face card'; } },
          { label: 'Two cups with replacement',
            title: 'Deck of 40, 10 cups: 0.25 · 0.25 = 0.0625',
            apply: function (c) { c.N.value = 40; c.F.value = 10; c.dev.checked = true; c.nom.value = 'cups'; } },
          { label: 'Two face cards without replacement',
            title: 'The stages are now dependent',
            apply: function (c) { c.N.value = 40; c.F.value = 12; c.dev.checked = false; c.nom.value = 'face card'; } },
          { label: 'Urn: 2 white and 2 blue, without replacement',
            apply: function (c) { c.N.value = 4; c.F.value = 2; c.dev.checked = false; c.nom.value = 'white'; } },
          { label: 'Urn: 4 red and 6 blue, without replacement',
            apply: function (c) { c.N.value = 10; c.F.value = 4; c.dev.checked = false; c.nom.value = 'red'; } },
          { label: 'Two tosses of a coin',
            title: 'Always independent: the coin has no memory',
            apply: function (c) { c.N.value = 2; c.F.value = 1; c.dev.checked = true; c.nom.value = 'heads'; } }
        ] }
      ],
      function (v) {
        var N = entero(v.N, 2, 500, 'The total number of objects');
        var F = entero(v.F, 0, 500, 'The number of favorable objects');
        var dev = v.dev === true || v.dev === 'true';
        var nom = String(v.nom || 'favorable').trim() || 'favorable';
        if (F > N) throw Error('The favourable ones (' + F + ') cannot be more than the total (' + N + ').');
        if (!dev && N < 2) throw Error('Without replacement you need at least 2 objects to make two draws.');

        var p1 = frac(F, N);
        var p2si = dev ? frac(F, N) : (F >= 1 ? frac(F - 1, N - 1) : frac(0, N - 1));
        var p2no = dev ? frac(F, N) : frac(F, N - 1);
        var pAmbas = fProd(p1, p2si);
        var pIndep = fProd(p1, p1);
        var p2marginal = fSuma(fProd(p1, p2si), fProd(fResta(UNO, p1), p2no));

        var arb = arbol({ lab: '', hijos: [
          { lab: 'F', p: p1, color: COL.azul, hijos: [
            { lab: 'F', p: p2si, color: COL.azulOsc, camino: 'both: ' + nom },
            { lab: 'F\u2032', p: fResta(UNO, p2si), color: COL.gris, camino: 'first yes, second no' }
          ] },
          { lab: 'F\u2032', p: fResta(UNO, p1), color: COL.rojo, hijos: [
            { lab: 'F', p: p2no, color: COL.naranja, camino: 'first no, second yes' },
            { lab: 'F\u2032', p: fResta(UNO, p2no), color: COL.gris, camino: 'neither of the two' }
          ] }
        ] }, {
          cap: dev
            ? 'With replacement the denominators of the second stage are still ' + N +
              ': the composition has not changed and the two branches of the second stage are equal.'
            : 'The denominators of the second stage are ' + (N - 1) +
              ' and the numerators change according to what came out before: that is the dependence.',
          label: 'Tree of two draws', pasoY: 68
        });

        var iguales = fIgual(p2si, p1);

        var comp = barras({
          items: [
            { lab: 'P(A\u2082)', valor: fVal(p2marginal), txt: fracTxt(p2marginal) + ' = ' + nc(fVal(p2marginal), 4),
              color: COL.azul, nota: 'second draw, not knowing the first' },
            { lab: 'P(A\u2082 | A\u2081)', valor: fVal(p2si), txt: fracTxt(p2si) + ' = ' + nc(fVal(p2si), 4),
              color: COL.verde, nota: 'knowing that the first was ' + nom },
            { lab: 'P(A\u2082 | A\u2081\u2032)', valor: fVal(p2no), txt: fracTxt(p2no) + ' = ' + nc(fVal(p2no), 4),
              color: COL.rojo, nota: 'knowing that the first one was not' }
          ],
          max: 1,
          cap: iguales
            ? 'The three bars measure the same: the first draw gives no information.'
            : 'The bars are different: the first draw does give information about the second.'
        });

        return arb + comp +
          resultado(fracTxt(pAmbas) + '  =  ' + nc(fVal(pAmbas), 4) + '  =  ' + pct(fVal(pAmbas), 2),
            'P(both: ' + esc(nom) + ')') +
          '<div class="mx-info"><b>Calculation of the favourable path.</b>' +
          KD('P(A_1 \\cap A_2) = P(A_1) \\cdot P(A_2 \\mid A_1) = ' + fracTex(p1) + ' \\cdot ' + fracTex(p2si) +
             ' = ' + fracFull(pAmbas)) +
          (dev
            ? 'As ' + K('P(A_2 \\mid A_1) = P(A_2) = ' + fracTex(p1)) + ', the product can be written ' +
              'directly as ' + K('P(A_1) \\cdot P(A_2)') + '.'
            : 'Here you <b>cannot</b> replace the conditional probability by ' + K('P(A_2)') + ': if you did ' +
              'you would get ' + K(fracTex(pIndep) + ' = ' + S.kf(fVal(pIndep), 4)) + ' instead of ' +
              K(S.kf(fVal(pAmbas), 4)) + '.') + '</div>' +
          tabla(['Path', 'Product', 'Probability', 'Decimal'], [
            { celdas: ['Both: ' + esc(nom), K(fracTex(p1) + ' \\cdot ' + fracTex(p2si)), K(fracTex(pAmbas)),
              nc(fVal(pAmbas), 4)], clase: 'ap-hi' },
            ['First yes, second no', K(fracTex(p1) + ' \\cdot ' + fracTex(fResta(UNO, p2si))),
              K(fracTex(fProd(p1, fResta(UNO, p2si)))), nc(fVal(fProd(p1, fResta(UNO, p2si))), 4)],
            ['First no, second yes', K(fracTex(fResta(UNO, p1)) + ' \\cdot ' + fracTex(p2no)),
              K(fracTex(fProd(fResta(UNO, p1), p2no))), nc(fVal(fProd(fResta(UNO, p1), p2no)), 4)],
            ['None', K(fracTex(fResta(UNO, p1)) + ' \\cdot ' + fracTex(fResta(UNO, p2no))),
              K(fracTex(fProd(fResta(UNO, p1), fResta(UNO, p2no)))),
              nc(fVal(fProd(fResta(UNO, p1), fResta(UNO, p2no))), 4)]
          ]) +
          (iguales
            ? bien('<b>Independent.</b> ' +
                   K('P(A_2 \\mid A_1) = P(A_2) = ' + fracTex(p1)) +
                   ': the result of the first draw does not change the probability of the second.')
            : mal('<b>Dependent.</b> ' +
                  K('P(A_2 \\mid A_1) = ' + fracTex(p2si)) + ' but ' +
                  K('P(A_2) = ' + fracTex(p2marginal)) +
                  ': the information from the first draw does change the probability of the second.')) +
          nota('<b>A surprising and very useful detail.</b> Although the stages are dependent, the probability ' +
               'of the <b>second</b> draw, without conditioning, is ' + K(fracTex(p2marginal)) +
               ', the same as that of the first. What replacement changes is not the ' +
               'marginal probability, but the <b>relationship</b> between the two draws.') +
          aviso('<b>How to decide in an exam.</b> With replacement (or with repeated tosses), independent. ' +
                'Without replacement, dependent. And if the statement gives a table, the only valid proof is to ' +
                'check if ' + K('P(A \\cap B) = P(A) \\cdot P(B)') + '.');
      });
  };

  /* ==================================================================
     10) testIndependencia — el test de las tres condiciones (4.8.5.2)
     ================================================================== */
  R.testIndependencia = function (node) {
    shell(node,
      'The test of the three equivalent conditions',
      'Two events are independent if <b>one</b> of these three conditions holds, and then all three ' +
      'hold: $P(A \\cap B) = P(A)P(B)$, $P(B \\mid A) = P(B)$, $P(A \\mid B) = P(A)$. ' + FORMATO_P + ' ' +
      'Write for example <code>0.525</code>, <code>0.295</code> and <code>0.105</code> and check all three ' +
      'at once: either all hold or none does.',
      [
        { id: 'pA', label: 'P(A)', type: 'text', value: '0.525' },
        { id: 'pB', label: 'P(B)', type: 'text', value: '0.295' },
        { id: 'pAB', label: 'P(A \u2229 B)', type: 'text', value: '0.105' },
        { type: 'presets', list: [
          { label: 'Hospital: boy and blue eyes',
            title: 'Dependent: 0.525 · 0.295 = 0.1549 ≠ 0.105',
            apply: function (c) { c.pA.value = '0.525'; c.pB.value = '0.295'; c.pAB.value = '0.105'; } },
          { label: 'Class of 22: Basketball and Football',
            apply: function (c) { c.pA.value = '7/22'; c.pB.value = '12/22'; c.pAB.value = '6/22'; } },
          { label: 'Box of 16 balls: red and numbered with 1',
            title: 'Independent: 6/16 · 8/16 = 3/16',
            apply: function (c) { c.pA.value = '6/16'; c.pB.value = '8/16'; c.pAB.value = '3/16'; } },
          { label: 'Die: A = less than 5, B = even',
            title: 'Independent: 2/3 · 1/2 = 1/3',
            apply: function (c) { c.pA.value = '4/6'; c.pB.value = '3/6'; c.pAB.value = '2/6'; } },
          { label: 'Two face cards with replacement',
            apply: function (c) { c.pA.value = '0.3'; c.pB.value = '0.3'; c.pAB.value = '0.09'; } },
          { label: 'Mutually exclusive: the intersection is empty',
            apply: function (c) { c.pA.value = '0.5'; c.pB.value = '0.5'; c.pAB.value = '0'; } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pA, 'P(A)');
        var pB = leeP(v.pB, 'P(B)');
        var pAB = leeP(v.pAB, 'P(A \u2229 B)');
        if (fVal(pAB) > fVal(pA) + 1e-12 || fVal(pAB) > fVal(pB) + 1e-12)
          throw Error('The intersection cannot exceed either of the two events: you need to ' +
                      'P(A \u2229 B) \u2264 P(A) and P(A \u2229 B) \u2264 P(B).');
        if (fVal(fResta(fSuma(pA, pB), pAB)) > 1 + 1e-12)
          throw Error('These three data are impossible: P(A ∪ B) = P(A) + P(B) − P(A ∩ B) would come out ' +
                      'greater than 1. Lower P(A) or P(B), or raise the intersection.');
        var prod = fProd(pA, pB);
        var c1 = fIgual(pAB, prod);
        var pBA = fIgual(pA, CERO) ? null : fDiv(pAB, pA);
        var pAB2 = fIgual(pB, CERO) ? null : fDiv(pAB, pB);
        var c2 = pBA ? fIgual(pBA, pB) : null;
        var c3 = pAB2 ? fIgual(pAB2, pA) : null;

        function ficha(tit, texi, izq, der, ok) {
          return tarjeta(tit,
            KD(texi) +
            kvs([['Left side', izq], ['Right side', der]]) +
            (ok === null
              ? aviso('Unable to check: the denominator would be 0.')
              : (ok ? bien('It is true ' + insignia('yes', 'si')) : mal('It does not hold ' + insignia('no', 'no')))),
            ok === null ? 'ap-card-avi' : (ok ? 'ap-card-ok' : 'ap-card-ko'));
        }

        var todas = (c1 ? 1 : 0) + (c2 === true ? 1 : 0) + (c3 === true ? 1 : 0);
        var definidas = 1 + (c2 === null ? 0 : 1) + (c3 === null ? 0 : 1);

        var fig = venn({
          n: 2, pinta: ['ab'], color: c1 ? COL.verdeClaro : COL.rojoClaro,
          cap: c1
            ? 'The intersection has <b>exactly</b> the size it would have by chance: ' +
              'the product of the two probabilities.'
            : 'The intersection is ' + (fVal(pAB) > fVal(prod) ? 'greater' : 'smaller') +
              ' of what chance would give, and that deviation is the dependence.',
          label: 'Venn diagram of the independence test'
        });

        return fig +
          tabla(['Quantity', 'Value', 'Decimal'], [
            [K('P(A)'), K(fracTex(pA)), nc(fVal(pA), 4)],
            [K('P(B)'), K(fracTex(pB)), nc(fVal(pB), 4)],
            [K('P(A) \\cdot P(B)'), K(fracTex(prod)), nc(fVal(prod), 6)],
            { celdas: [K('P(A \\cap B)'), K(fracTex(pAB)), nc(fVal(pAB), 6)], clase: 'ap-hi' }
          ]) +
          '<div class="ap-grid3">' +
          ficha('Condition 1', 'P(A \\cap B) = P(A) \\cdot P(B)',
            fracTxt(pAB) + ' = ' + nc(fVal(pAB), 6), fracTxt(prod) + ' = ' + nc(fVal(prod), 6), c1) +
          ficha('Condition 2', 'P(B \\mid A) = P(B)',
            pBA ? fracTxt(pBA) + ' = ' + nc(fVal(pBA), 6) : 'not defined',
            fracTxt(pB) + ' = ' + nc(fVal(pB), 6), c2) +
          ficha('Condition 3', 'P(A \\mid B) = P(A)',
            pAB2 ? fracTxt(pAB2) + ' = ' + nc(fVal(pAB2), 6) : 'not defined',
            fracTxt(pA) + ' = ' + nc(fVal(pA), 6), c3) +
          '</div>' +
          resultado(c1 ? 'INDEPENDIENTES' : 'DEPENDIENTES',
            'Verdict: ' + todas + ' of ' + definidas + ' conditions checked are met') +
          (c1
            ? bien('<b>The three conditions are equivalent.</b> Once one is checked, the others follow: ' +
                   'it is enough to divide the first one by ' + K('P(A)') + ' or between ' + K('P(B)') + '. ' +
                   'That is why in an exam you only check <b>the first one</b>, which needs no denominators.')
            : mal('<b>Dependent.</b> And if one condition fails, all three fail: they are equivalent. ' +
                  'The difference ' + K('P(A \\cap B) - P(A)P(B) = ' + S.kf(fVal(pAB) - fVal(prod), 6)) +
                  ' measures how much information one event gives about the other.')) +
          (fIgual(pAB, CERO) && !fIgual(pA, CERO) && !fIgual(pB, CERO)
            ? aviso('<b>Very important special case.</b> The events here are <b>mutually exclusive</b> and none is ' +
                    'impossible. Then ' + K('P(A \\cap B) = 0') + ' but ' + K('P(A)P(B) > 0') + ': ' +
                    'two mutually exclusive events of non-zero probability are <b>always dependent</b>.')
            : '') +
          nota('<b>Independence versus mutual exclusivity.</b> Mutual exclusivity can be seen in the Venn diagram ' +
               '(the circles do not touch). Independence <b>cannot be seen</b>: it depends on the sizes, not on the ' +
               'shape. They are different, almost opposite ideas.');
      });
  };

  /* ==================================================================
     11) incompatibleVsIndependiente — dos ideas que se confunden (4.8.5.4)
     ================================================================== */
  R.incompatibleVsIndependiente = function (node) {
    shell(node,
      'Mutually exclusive is not independent',
      'These are the two words most often confused in the topic. <b>Mutually exclusive</b> means they cannot ' +
      'happen at the same time: $A \\cap B = \\varnothing$. <b>Independent</b> means that one gives no ' +
      'information about the other: $P(A \\cap B) = P(A) \\cdot P(B)$. ' + FORMATO_SET + ' ' +
      'Write for example $E =$ <code>1 2 3 4 5 6 </code>, $A =$ <code>1 3 5</code> and $B =$<code>2 4 6</code>: ' +
      'you will see that they are incompatible and, precisely for that reason, dependent.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '1 3 5' },
        { id: 'B', label: 'Event B', type: 'text', value: '2 4 6' },
        { type: 'presets', list: [
          { label: 'Die: odd and even',
            title: 'Mutually exclusive and dependent',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } },
          { label: 'Die: less than 5 and even',
            title: 'Compatible and independent',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 4'; c.B.value = '2 4 6'; } },
          { label: 'Die: even and greater than 3',
            title: 'Compatible and dependent',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Two coins: first heads and both equal',
            apply: function (c) { c.E.value = 'CC CX XC XX'; c.A.value = 'CC CX'; c.B.value = 'CC XX'; } },
          { label: 'Mutually exclusive small events',
            apply: function (c) { c.E.value = '1 2 3 4'; c.A.value = '1'; c.B.value = '2 3'; } },
          { label: 'One contained in the other',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '2'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'Event A');
        var B = leeSub(v.B, E, 'Event B');
        var In = ordena(I(A, B), E);
        var pA = pLap(A, E), pB = pLap(B, E), pIn = pLap(In, E);
        var prod = fProd(pA, pB);
        var inc = incompatibles(A, B);
        var ind = fIgual(pIn, prod);

        var fig = venn({
          n: 2, pinta: inc ? ['a', 'b'] : ['ab'],
          color: inc ? COL.azulClaro : COL.moradoClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: inc
            ? 'The two events do not share any outcome: ' + K('A \\cap B = \\varnothing') + '. ' +
              'Mutual exclusivity <b>can</b> be seen in the diagram.'
            : 'The two events share ' + In.length + ' outcome(s). Independence, however, ' +
              'cannot be seen in the drawing: you have to calculate it.',
          label: 'Venn diagram of the two events'
        });

        var cuadro = tabla(['Concept', 'Is it true?', 'Check'], [
          { celdas: ['Mutually exclusive', inc ? insignia('yes', 'si') : insignia('no', 'no'),
            K('A \\cap B = ' + (In.length ? setTex(In, E) : '\\varnothing') + ', \\; P(A \\cap B) = ' + fracTex(pIn))],
            clase: inc ? 'ap-hi' : '' },
          { celdas: ['Independent', ind ? insignia('yes', 'si') : insignia('no', 'no'),
            K('P(A) \\cdot P(B) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pB) + ' = ' + fracTex(prod) +
              (ind ? ' = ' : ' \\ne ') + fracTex(pIn) + ' = P(A \\cap B)')],
            clase: ind ? 'ap-hi' : '' }
        ]);

        var cuatro =
          '<div class="ap-grid2">' +
          tarjeta('Mutually exclusive and dependent',
            '<p>The case of the die: ' + K('A = \\{1,3,5\\}') + ' and ' + K('B = \\{2,4,6\\}') + '. ' +
            K('P(A)P(B) = 0.25') + ' but ' + K('P(A \\cap B) = 0') + '.</p>' +
            '<p>Knowing that an odd number came up says a lot about “even”: it makes it impossible.</p>',
            (inc && !ind) ? 'ap-card-ok' : '') +
          tarjeta('Compatible and independent',
            '<p>The case ' + K('A = \\{1,2,3,4\\}') + ' and ' + K('B = \\{2,4,6\\}') + ': ' +
            K('\\frac{2}{3} \\cdot \\frac{1}{2} = \\frac{1}{3} = P(A \\cap B)') + '.</p>' +
            '<p>They overlap and yet neither gives information about the other.</p>',
            (!inc && ind) ? 'ap-card-ok' : '') +
          '</div>' +
          '<div class="ap-grid2">' +
          tarjeta('Compatible and dependent',
            '<p>The most frequent case in the problems: ' + K('A = \\{2,4,6\\}') + ' and ' + K('B = \\{4,5,6\\}') + '.</p>' +
            '<p>They overlap and one also gives information about the other.</p>',
            (!inc && !ind) ? 'ap-card-ok' : '') +
          tarjeta('Mutually exclusive and independent',
            '<p>It is only possible if one of the events has probability <b>zero</b>. ' +
            'With events of non-zero probability, this box is <b>empty</b>.</p>',
            (inc && ind) ? 'ap-card-avi' : '') +
          '</div>';

        var veredicto = inc
          ? (ind
            ? aviso('They are mutually exclusive and, formally, independent: this can only happen because one of the ' +
                    'two events has probability 0. It is a degenerate case with no practical interest.')
            : mal('<b>Mutually exclusive but dependent.</b> It is no coincidence: if ' + K('P(A) > 0') + ', ' +
                  K('P(B) > 0') + ' and ' + K('P(A \\cap B) = 0') + ', then ' +
                  K('P(A)P(B) > 0 = P(A \\cap B)') + ', so independence is <b>impossible</b>. ' +
                  'Two mutually exclusive events of non-zero probability are always dependent.'))
          : (ind
            ? bien('<b>Compatible and independent.</b> They overlap (they share ' + In.length + ' outcome(s)) ' +
                   ') and even so ' + K('P(B \\mid A) = P(B)') + ': the intersection has exactly the size that ' +
                   'chance would give.')
            : nota('<b>Compatible and dependent.</b> It is the most common case in the problems of the topic: ' +
                   'the events overlap and one gives information about the other.'));

        return fig + cuadro +
          resultado((inc ? 'Mutually exclusive' : 'Compatible') + '  ·  ' + (ind ? 'Independent' : 'Dependent'),
            'Double verdict') +
          cuatro + veredicto +
          '<div class="mx-info"><b>The proof worth remembering.</b>' +
          pasos([
            'Assume ' + K('A \\cap B = \\varnothing') + ' with ' + K('P(A) > 0') + ' and ' + K('P(B) > 0') + '.',
            'Then ' + K('P(A \\cap B) = 0') + ' but ' + K('P(A) \\cdot P(B) > 0') + '.',
            'The two numbers cannot be equal, so the independence condition fails: ' +
              'the events are <b>dependent</b>.'
          ]) + '</div>' +
          aviso('<b>A vocabulary trick.</b> “Mutually exclusive” is about <b>coexistence</b> (can they happen at the ' +
                'same time?) and is settled by looking at the drawing. “Independent” is about <b>information</b> ' +
                '(does knowing one change the other?) and is settled by calculating.');
      });
  };

  /* ==================================================================
     12) asimetria — P(A|B) no es P(B|A) (4.8.6.1)
     ================================================================== */
  R.asimetria = function (node) {
    shell(node,
      'The asymmetry of conditional probability',
      'The two conditional probabilities of a pair of events share the numerator and differ only in the ' +
      'denominator, so in general they <b>do not match</b>. Move the two group size sliders ' +
      'and the percentage of trait in each group, for example <code>105</code> and <code>95</code> people with ' +
      '<code>20</code>% and <code>40</code>%, and watch how $P(A \\mid B)$ and $P(B \\mid A)$ separate.',
      [
        { id: 'n1', label: 'Size of group A', type: 'range', min: 10, max: 400, step: 5, value: 105 },
        { id: 'n2', label: 'Size of group A′', type: 'range', min: 10, max: 400, step: 5, value: 95 },
        { id: 'r1', label: 'Trait B in group A (%)', type: 'range', min: 0, max: 100, step: 1, value: 20 },
        { id: 'r2', label: 'Trait B in group A′ (%)', type: 'range', min: 0, max: 100, step: 1, value: 40 },
        { type: 'presets', list: [
          { label: 'Hospital: children with blue eyes',
            title: '105 boys at 20% and 95 girls at 40%',
            apply: function (c) { c.n1.value = 105; c.n2.value = 95; c.r1.value = 20; c.r2.value = 40; } },
          { label: 'Very unequal groups',
            title: 'A large group with little of the trait dominates the column',
            apply: function (c) { c.n1.value = 400; c.n2.value = 20; c.r1.value = 10; c.r2.value = 90; } },
          { label: 'Medical test: rare trait',
            apply: function (c) { c.n1.value = 10; c.n2.value = 400; c.r1.value = 99; c.r2.value = 5; } },
          { label: 'Same percentage in both groups',
            title: 'Independence: the conditional probabilities coincide',
            apply: function (c) { c.n1.value = 200; c.n2.value = 100; c.r1.value = 30; c.r2.value = 30; } },
          { label: 'Equal groups: the two conditionals coincide',
            apply: function (c) { c.n1.value = 100; c.n2.value = 100; c.r1.value = 40; c.r2.value = 40; } }
        ] }
      ],
      function (v) {
        var n1 = entero(v.n1, 1, 400, 'The size of group A');
        var n2 = entero(v.n2, 1, 400, 'The size of group A′');
        var r1 = numero(v.r1, 0, 100, 'The percentage of the trait in A');
        var r2 = numero(v.r2, 0, 100, 'The percentage of the trait in A′');
        var b1 = Math.round(n1 * r1 / 100), b2 = Math.round(n2 * r2 / 100);
        var tot = n1 + n2, colB = b1 + b2;
        if (colB === 0)
          throw Error('With 0% of the trait in both groups nobody has it, and you cannot ' +
                      'condition on B. Increase one of the two percentages.');

        var tab = contingencia({
          cols: ['Trait B', 'No trait'],
          filas: [
            { lab: 'Group A', celdas: [b1, n1 - b1] },
            { lab: 'Group A′', celdas: [b2, n2 - b2] }
          ],
          capC: 'Trait', capF: 'Group',
          resalta: [{ f: 0, c: 0 }],
          cap: 'The common cell is worth ' + b1 + '. For ' + K('P(B \\mid A)') + ' we divide by the ' +
               'row total (' + n1 + '); for ' + K('P(A \\mid B)') + ', by the column total (' + colB + ').'
        });

        var pBA = razon(b1, n1, 'group A');
        var pAB = razon(b1, colB, 'the trait B');
        var pA = frac(n1, tot), pB = frac(colB, tot);

        var comp = barras({
          items: [
            { lab: 'P(B | A)', valor: fVal(pBA), txt: fracTxt(pBA) + ' = ' + pct(fVal(pBA), 1), color: COL.verde,
              nota: 'of group A, how many have the trait: ' + b1 + ' of ' + n1 },
            { lab: 'P(A | B)', valor: fVal(pAB), txt: fracTxt(pAB) + ' = ' + pct(fVal(pAB), 1), color: COL.naranja,
              nota: 'of those who have the trait, how many are from A: ' + b1 + ' of ' + colB }
          ],
          max: 1,
          cap: 'Two different questions about the same cell. They only coincide if the row and ' +
               'the column totals are equal.'
        });

        var dif = Math.abs(fVal(pBA) - fVal(pAB));

        return tab + comp +
          '<div class="ap-grid2">' +
          tarjeta('P(B | A)', KD('\\frac{' + b1 + '}{' + n1 + '} = ' + fracFull(pBA)) +
            '<p>Universe: group A.</p>', 'ap-card-ok') +
          tarjeta('P(A | B)', KD('\\frac{' + b1 + '}{' + colB + '} = ' + fracFull(pAB)) +
            '<p>Universe: those who have the trait.</p>', 'ap-card-avi') +
          '</div>' +
          resultado(pct(fVal(pBA), 1) + '   versus   ' + pct(fVal(pAB), 1),
            'P(B | A) and P(A | B): same cell, different universes') +
          '<div class="mx-info"><b>The exact relationship between the two.</b> From ' +
          K('P(A \\cap B) = P(A)P(B \\mid A) = P(B)P(A \\mid B)') + ' we get' +
          KD('P(A \\mid B) = P(B \\mid A) \\cdot \\frac{P(A)}{P(B)} = ' + S.kf(fVal(pBA), 4) +
             ' \\cdot \\frac{' + S.kf(fVal(pA), 4) + '}{' + S.kf(fVal(pB), 4) + '} = ' + S.kf(fVal(pAB), 4)) +
          'The correction factor is the ratio of the <b>prior</b> probabilities. ' +
          'This equality is literally Bayes\'s theorem with two events.</div>' +
          (dif < 1e-12
            ? bien('Here the two conditional probabilities coincide, and that happens exactly when ' + K('P(A) = P(B)') +
                   ', i.e. when the row and column totals are equal. It\'s the exception.')
            : nota('The two conditional probabilities differ by ' + nc(100 * dif, 1) + ' percentage points. ' +
                   'The more different the group sizes (' + K('P(A)') + ' and ' + K('P(B)') + '), the larger the gap.')) +
          aviso('<b>How to say it wrong and how to say it right.</b> “40% of those with blue eyes are girls” and ' +
                '“40% of girls have blue eyes” are <b>different</b> claims. Before calculating, ' +
                'locate in the statement what the reference set is: that\'s the denominator.');
      });
  };

  /* ==================================================================
     13) fiscal — la falacia del fiscal (4.8.6.2)
     ================================================================== */
  R.fiscal = function (node) {
    shell(node,
      'The prosecutor’s fallacy',
      'A trait appears in 1 out of every million people and matches that of the suspect. ' +
      'The prosecutor says: “The probability of this coincidence being innocent is one in a million, ' +
      'then he is guilty.” He confuses $P(\\text{evidence} \\mid \\text{innocent})$ with ' +
      '$P(\\text{innocent} \\mid \\text{test})$. ' +
      'Write the population size and frequency of the trait, for example <code>1000000</code> ' +
      'and <code>1000000</code> (one in a million), and compare the two odds.',
      [
        { id: 'N', label: 'People in the population', type: 'number', min: 100, max: 100000000, step: 100, value: 1000000 },
        { id: 'M', label: 'The trait appears in 1 out of every...', type: 'number', min: 2, max: 100000000, step: 1, value: 1000000 },
        { id: 'cul', label: 'Guilty (they always match)', type: 'number', min: 1, max: 10, value: 1 },
        { type: 'presets', list: [
          { label: 'Trait of 1 in a million, population of one million',
            title: 'P(guilty | match) ≈ 0.5',
            apply: function (c) { c.N.value = 1000000; c.M.value = 1000000; c.cul.value = 1; } },
          { label: 'City of 100,000 inhabitants',
            apply: function (c) { c.N.value = 100000; c.M.value = 1000000; c.cul.value = 1; } },
          { label: 'Less rare trait: 1 in 10,000',
            apply: function (c) { c.N.value = 1000000; c.M.value = 10000; c.cul.value = 1; } },
          { label: 'Very rare trait: 1 in 100 million',
            apply: function (c) { c.N.value = 1000000; c.M.value = 100000000; c.cul.value = 1; } },
          { label: 'Small population: a village of 2,000',
            apply: function (c) { c.N.value = 2000; c.M.value = 1000000; c.cul.value = 1; } }
        ] }
      ],
      function (v) {
        var N = entero(v.N, 100, 100000000, 'The number of people in the population');
        var M = entero(v.M, 2, 100000000, 'The rarity of the trait');
        var cul = entero(v.cul, 1, 10, 'The number of culprits');
        if (cul >= N) throw Error('The number of guilty people must be much smaller than the population.');
        var inocentes = N - cul;
        var coincIn = inocentes / M;
        var coincTot = cul + coincIn;
        var pCulpable = coincTot > 0 ? cul / coincTot : 0;
        var pPruebaInocente = 1 / M;

        var tab = tabla(['Group', 'People', 'They match the trait', 'Commentary'], [
          [K('\\text{Guilty}'), nc(cul, 0), nc(cul, 0), 'certainly matches'],
          [K('\\text{Not guilty}'), nc(inocentes, 0), nc(coincIn, 2),
            'one in every ' + nc(M, 0) + ' matches by chance'],
          { celdas: ['Total', nc(N, 0), nc(coincTot, 2), 'people consistent with the evidence'], clase: 'ap-tot' }
        ]);

        var escP = coincTot > 240 ? 240 / coincTot : 1;
        var celCul = Math.max(1, Math.round(cul * escP));
        var celIn = Math.max(0, Math.round(coincIn * escP));
        var pic = pictograma({
          grupos: [
            { lab: 'Guilty who match', n: celCul, color: COL.rojo },
            { lab: 'Innocent people who match by chance', n: celIn, color: COL.azulClaro }
          ],
          cols: 30,
          cap: 'Each box is a person <b>consistent with the evidence</b>' +
               (escP < 1 ? ' (drawing to scale: each square represents ' + nc(1 / escP, 1) + ' people)' : '') +
               '. The question at the trial is not how many innocent people there are in the country, but what fraction of ' +
               '<b>these</b> boxes is the guilty one.'
        });

        var comp = barras({
          items: [
            { lab: 'P(evidence | innocent)', valor: pPruebaInocente,
              txt: '1 / ' + nc(M, 0) + ' = ' + nc(pPruebaInocente, 8), color: COL.azul,
              nota: 'what the prosecutor says: it looks overwhelming' },
            { lab: 'P(guilty | evidence)', valor: pCulpable, txt: nc(pCulpable, 4) + ' = ' + pct(pCulpable, 2),
              color: COL.rojo, nota: 'what really matters at the trial' }
          ],
          max: 1,
          cap: 'Two numbers that the prosecutor\'s speech presents as if they were the same. They\'re not.'
        });

        return tab + pic + comp +
          resultado(pct(pCulpable, 2), 'P(guilty | the trait matches)') +
          '<div class="mx-info"><b>The calculations.</b>' +
          pasos([
            'Innocent: ' + nc(inocentes, 0) + '. Matching by chance: ' +
              K('\\frac{' + nc(inocentes, 0) + '}{' + nc(M, 0) + '} \\approx ' + nc(coincIn, 2)) + ' people.',
            'Guilty who match: ' + nc(cul, 0) + ' (they certainly match).',
            'Total number of people consistent with the evidence: ' + nc(coincTot, 2) + '.',
            'Therefore ' + K('P(\\text{guilty} \\mid \\text{matching}) = \\frac{' + nc(cul, 0) + '}{' +
              nc(coincTot, 2) + '} \\approx ' + S.kf(pCulpable, 4)) + '.'
          ]) + '</div>' +
          (pCulpable < 0.9
            ? mal('<b>The evidence alone is not enough.</b> It is true that ' +
                  K('P(\\text{matching} \\mid \\text{innocent}) = ' + S.kf(pPruebaInocente, 8)) +
                  ' is tiny, but that does <b>not</b> mean that the probability of innocence is tiny: ' +
                  'here ' + K('P(\\text{innocent} \\mid \\text{matching}) = ' + S.kf(1 - pCulpable, 4)) +
                  ' = ' + pct(1 - pCulpable, 2) + '.')
            : bien('With such a small population compared with the rarity of the trait, the evidence is very ' +
                   'conclusive: ' + pct(pCulpable, 2) + '. Try increasing the population and see how it falls.')) +
          nota('<b>Where is the trick.</b> If the trait appears in 1 out of every ' + nc(M, 0) + ' people and the ' +
               'the population has ' + nc(N, 0) + ', the expected number of innocents who agree is ' +
               nc(coincIn, 2) + '. The prosecutor calculates about <b>one</b> person; the jury has to calculate ' +
               'about <b>all</b> those who could have matched.') +
          aviso('<b>The same mistake, three disguises.</b> “Hardly anyone tests positive when healthy, so if you have tested ' +
                'positive you are ill”; “hardly any innocent person matches, so the one who matches is guilty”; ' +
                '“hardly any legitimate email says free, so one that says it is spam”. In all three cases the ' +
                '<b>base rate</b> is missing, and that is why Bayes’ theorem is needed.');
      });
  };

  /* ==================================================================
     14) sistemaCompleto — qué es un sistema completo de sucesos (4.9.1)
     ================================================================== */
  R.sistemaCompleto = function (node) {
    shell(node,
      'What is a complete system of events',
      'A complete system (or partition) is a list of events that <b>exhaust</b> all possibilities ' +
      'without <b>overlapping</b>: pairwise disjoint and with union equal to $E$. The immediate consequence is that ' +
      'their probabilities add up to 1. ' +
      'Write the probabilities separated by semicolons, for example <code>60%; 25%; 15%</code>; ' +
      '<code>0.6; 0.25; 0.15</code> or <code>3/5; 1/4; 3/20</code> are also accepted.',
      [
        { id: 'ps', label: 'Probabilities of events', type: 'text', value: '60%; 25%; 15%' },
        { id: 'nombres', label: 'Names (optional, separated by semicolons)', type: 'text',
          value: 'Factory 1; Factory 2; Factory 3' },
        { type: 'presets', list: [
          { label: 'Three factories: 60%, 25% and 15%',
            apply: function (c) { c.ps.value = '60%; 25%; 15%'; c.nombres.value = 'Factory 1; Factory 2; Factory 3'; } },
          { label: 'The minimum system: A and its opposite',
            apply: function (c) { c.ps.value = '0.3; 0.7'; c.nombres.value = 'A; not A'; } },
          { label: 'Three machines: 35%, 40% and 25%',
            apply: function (c) { c.ps.value = '35%; 40%; 25%'; c.nombres.value = 'Machine A; Machine B; Machine C'; } },
          { label: 'Two urns chosen with a coin',
            apply: function (c) { c.ps.value = '1/2; 1/2'; c.nombres.value = 'Green Urn; Red Urn'; } },
          { label: 'Die: 1 or 2 comes up, or it does not',
            apply: function (c) { c.ps.value = '1/3; 2/3'; c.nombres.value = '1 or 2 comes up; it does not'; } },
          { label: 'A list that is NOT a complete system',
            title: 'The probabilities do not add up to 1',
            apply: function (c) { c.ps.value = '0.4; 0.3; 0.2'; c.nombres.value = 'Group 1; Group 2; Group 3'; } }
        ] }
      ],
      function (v) {
        var trozos = String(v.ps == null ? '' : v.ps).split(';');
        var noms = String(v.nombres == null ? '' : v.nombres).split(';');
        var ps = [];
        trozos.forEach(function (t) {
          if (!t.trim()) return;
          ps.push(leeP(t, 'The probability “' + t.trim() + '»'));
        });
        if (ps.length < 2)
          throw Error('A complete system needs at least two events. Write something like 60%; 25%; 15%');
        if (ps.length > 8)
          throw Error('Work with a maximum of 8 events to keep the figure legible.');
        var suma = sumaF(ps);
        var ok = fIgual(suma, UNO);
        var nombres = ps.map(function (p, i) {
          var n = (noms[i] || '').trim();
          return n || ('A' + (i + 1));
        });

        var items = ps.map(function (p, i) {
          return { lab: nombres[i], valor: fVal(p), txt: fracTxt(p) + ' = ' + pct(fVal(p), 2),
            color: PALETA[i % PALETA.length] };
        });
        var fig = barras({
          items: items, max: 1,
          cap: 'If the events form a partition, these bars fit exactly into the 100% ' +
               'of the sample space: neither gaps nor overlaps.'
        });

        var filas = ps.map(function (p, i) {
          return [esc(nombres[i]), K(fracTex(p)), nc(fVal(p), 4), pct(fVal(p), 2)];
        });
        filas.push({ celdas: ['Sum', K(fracTex(suma)), nc(fVal(suma), 4), pct(fVal(suma), 2)],
          clase: ok ? 'ap-tot' : 'ap-tot ap-mark' });

        var falla = fVal(suma) > 1 ? 'go beyond 1' : 'do not reach 1';

        return fig +
          tabla(['Event', 'Exact probability', 'Decimal', 'Percentage'], filas) +
          resultado(fracTxt(suma) + '  =  ' + nc(fVal(suma), 4),
            'Sum of the probabilities ' + (ok ? '(correct: it is 1)' : '(it should be 1)')) +
          '<div class="mx-info"><b>The three conditions of the definition.</b>' +
          pasos([
            '<b>None is impossible</b>: ' + K('P(A_i) > 0') + ' for every $i$ ' +
              (ps.filter(function (p) { return fIgual(p, CERO); }).length
                ? insignia('none is zero', 'avi') : insignia('it holds', 'si')) + '.',
            '<b>Pairwise mutually exclusive</b>: ' + K('A_i \\cap A_j = \\varnothing') + ' if ' + K('i \\ne j') +
              '. This is not checked with numbers: it is read in the statement. ' +
              'Each manufactured part comes from <b>a single</b> factory, each person belongs to <b>a single</b> group.',
            '<b>Their union is the whole space</b> ' + K('E') + ': no case is left out of the list.'
          ]) +
          'From the last two we get the property used as a check: ' +
          KD('P(A_1) + P(A_2) + \\cdots + P(A_n) = P(E) = 1') + '</div>' +
          (ok
            ? bien('<b>It is a complete system.</b> The probabilities add up to exactly 1, so the list ' +
                   'can be used as a partition in the total probability theorem.')
            : mal('<b>It is not a complete system.</b> The probabilities ' + falla + ': they add up to ' +
                  fracTxt(suma) + ' = ' + nc(fVal(suma), 4) + '. ' +
                  (fVal(suma) < 1
                    ? 'At least one case is not covered; often the missing one is “none of the above”, ' +
                      'with probability ' + fracTxt(fResta(UNO, suma)) + '.'
                    : 'The events overlap, and then the common cases are counted twice.'))) +
          nota('<b>The most useful complete system of all.</b> The smallest possible: ' + K('\\{A, A\'\\}') +
               ' with ' + K('P(A) + P(A\') = 1') + '. Almost all total probability problems with two ' +
               'branches (ill or healthy, defective or correct, smoker or non-smoker) use exactly this one.') +
          aviso('<b>Why it matters so much.</b> Without a partition there is no total probability theorem and no Bayes’ ' +
                'theorem: both are proved by breaking the event $B$ into pieces that do not overlap. ' +
                'Before applying either, write the partition and check that it adds up to 1.');
      });
  };

  /* ==================================================================
     15) total — el teorema de la probabilidad total (4.9.2 y 4.9.3)
     ================================================================== */
  R.total = function (node) {
    shell(node,
      'The total probability theorem',
      'When an event $B$ can be reached by several mutually exclusive paths, its probability is the ' +
      '<b>weighted sum</b> of what each path contributes: ' +
      '$P(B) = \\sum_i P(A_i) \\cdot P(B \\mid A_i)$. ' + FORMATO_CAUSAS + ' ' +
      'Rename the effect and add or remove lines: the tree and table are redone.',
      [
        { id: 'causas', label: 'Complete system of causes', type: 'area', rows: 5,
          value: 'Factory 1; 60%; 1%\nFactory 2; 25%; 4%\nFactory 3; 15%; 2%' },
        { id: 'efecto', label: 'Short name of effect', type: 'text', value: 'D' },
        { type: 'presets', list: [
          { label: 'Three factories and defective parts',
            title: 'P(D) = 0.019',
            apply: function (c) {
              c.causas.value = 'Factory 1; 60%; 1%\nFactory 2; 25%; 4%\nFactory 3; 15%; 2%';
              c.efecto.value = 'D';
            } },
          { label: 'Three screw machines',
            title: 'P(defective) = 0.0285',
            apply: function (c) {
              c.causas.value = 'Machine A; 35%; 3%\nMachine B; 40%; 2%\nMachine C; 25%; 4%';
              c.efecto.value = 'D';
            } },
          { label: 'Secondary school: Science and Arts',
            title: 'P(pass) = 0.69',
            apply: function (c) {
              c.causas.value = 'Science; 45%; 80%\nArts; 55%; 60%';
              c.efecto.value = 'A';
            } },
          { label: 'Two urns chosen with a coin',
            title: 'P(white) = 0.70',
            apply: function (c) {
              c.causas.value = 'Green urn; 1/2; 3/5\nRed urn; 1/2; 4/5';
              c.efecto.value = 'B';
            } },
          { label: 'Three suppliers',
            title: 'P(defective) = 0.029',
            apply: function (c) {
              c.causas.value = 'Supplier 1; 50%; 2%\nSupplier 2; 30%; 3%\nSupplier 3; 20%; 5%';
              c.efecto.value = 'D';
            } },
          { label: 'Smokers and respiratory disease',
            title: 'P(disease) = 0.124',
            apply: function (c) {
              c.causas.value = 'Smoker; 30%; 25%\nNon-smoker; 70%; 7%';
              c.efecto.value = 'R';
            } }
        ] }
      ],
      function (v) {
        var causas = leeCausas(v.causas);
        var efecto = String(v.efecto || 'B').trim().slice(0, 3) || 'B';
        var ap = aportaciones(causas);

        var arb = arbolCausas(causas, efecto, {
          cap: 'The first-level branches are the causes and add up to 1. The second-level ones are conditional. ' +
               'The marked leaves with ' + esc(efecto) + ' are the ones you have to <b>add</b>.'
        });

        var filas = causas.map(function (c, i) {
          return { celdas: [esc(c.lab), K(fracTex(c.prior)), K(fracTex(c.cond)),
            K(fracTex(c.prior) + ' \\cdot ' + fracTex(c.cond) + ' = ' + fracTex(ap.prods[i])),
            nc(fVal(ap.prods[i]), 6), pct(fVal(ap.prods[i]) / (fVal(ap.total) || 1), 1)] };
        });
        filas.push({ celdas: ['Total', K('1'), '\u2014', K(fracTex(ap.total)), nc(fVal(ap.total), 6), '100 %'],
          clase: 'ap-tot' });

        var suma = causas.map(function (c, i) { return fracTex(c.prior) + ' \\cdot ' + fracTex(c.cond); }).join(' + ');

        var bb = barrasBayes({
          causas: causas.map(function (c, i) {
            return { lab: c.lab, prior: c.prior, cond: c.cond, color: PALETA[i % PALETA.length] };
          }),
          efecto: efecto,
          cap: 'Each bar is the contribution ' + K('P(A_i) \\cdot P(' + efecto + ' \\mid A_i)') +
               '. The sum of all of them is ' + K('P(' + efecto + ')') + '.'
        });

        return arb +
          tabla(['Cause', 'A priori', 'Conditional', 'Contribution', 'Decimal', 'Weight in the total'], filas) +
          bb +
          resultado(fracTxt(ap.total) + '  =  ' + nc(fVal(ap.total), 6) + '  =  ' + pct(fVal(ap.total), 3),
            'P(' + esc(efecto) + '), total probability of the effect') +
          '<div class="mx-info"><b>Application of the formula.</b>' +
          KD('P(' + efecto + ') = ' + suma + ' = ' + fracFull(ap.total)) +
          'Multiply along each path (product rule) and add the paths ' +
          '(they are mutually exclusive, so nothing has to be subtracted).</div>' +
          '<div class="mx-info"><b>Why the proof is so short.</b>' +
          pasos([
            'The partition splits ' + K(efecto) + ' into pieces that do not overlap: ' +
              K(efecto + ' = (A_1 \\cap ' + efecto + ') \\cup \\cdots \\cup (A_n \\cap ' + efecto + ')') + '.',
            'Since they are mutually exclusive, the probabilities add up: ' +
              K('P(' + efecto + ') = \\sum_i P(A_i \\cap ' + efecto + ')') + '.',
            'Each piece is calculated with the product rule: ' +
              K('P(A_i \\cap ' + efecto + ') = P(A_i) \\cdot P(' + efecto + ' \\mid A_i)') + '.'
          ]) + '</div>' +
          controlMedia(causas, ap.total, efecto) +
          nota('<b>Read the result as a weighted average.</b> ' + K('P(' + efecto + ')') + ' is the average of ' +
               'the conditional probabilities, weighted by the size of each cause. That is why a very bad but very ' +
               'small cause barely moves the total, and a medium but huge one dominates it.') +
          aviso('<b>Before applying the theorem, two checks.</b> That the causes form a complete ' +
                'system (their probabilities add up to 1) and that each conditional probability is written in the ' +
                'correct direction: ' + K('P(' + efecto + ' \\mid A_i)') + ', never the other way round.');
      });
  };

  /* ==================================================================
     16) tresFactorias — el problema de las tres factorías (4.9.3.1)
     ================================================================== */
  R.tresFactorias = function (node) {
    shell(node,
      'The three factories, step by step',
      'A company produces 60%, 25% and 15% of its output in three factories, with 1%, ' +
      '4% and 2% of defective parts. Move the sliders: the first two set the split of ' +
      'production and the third one adjusts itself so that they add up to 100%. The last three are the percentages ' +
      'of defective parts, for example <code>1</code>, <code>4</code> and <code>2</code>.',
      [
        { id: 'q1', label: 'Factory 1 production (%)', type: 'range', min: 0, max: 100, step: 1, value: 60 },
        { id: 'q2', label: 'Factory 2 production (%)', type: 'range', min: 0, max: 100, step: 1, value: 25 },
        { id: 'd1', label: 'Defective in factory 1 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 1 },
        { id: 'd2', label: 'Defective in factory 2 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 4 },
        { id: 'd3', label: 'Defective in factory 3 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 2 },
        { id: 'cierre', label: 'Close factory 2 and share out its production', type: 'check', value: false },
        { type: 'presets', list: [
          { label: 'Data from the statement',
            title: 'P(D) = 0.019',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'Closing factory 2',
            title: 'Its 25% is shared out proportionally: P(D) = 0.01275',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = true;
            } },
          { label: 'All production in the best factory',
            apply: function (c) {
              c.q1.value = 100; c.q2.value = 0; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'Uniform distribution among the three',
            apply: function (c) {
              c.q1.value = 34; c.q2.value = 33; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'The worst factory takes almost everything',
            apply: function (c) {
              c.q1.value = 10; c.q2.value = 80; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'Same percentage of failures in all three',
            title: 'Then P(D) equals that percentage',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 3; c.d2.value = 3; c.d3.value = 3;
              c.cierre.checked = false;
            } }
        ] }
      ],
      function (v) {
        var q1 = numero(v.q1, 0, 100, 'Production of Factory 1');
        var q2 = numero(v.q2, 0, 100, 'Production of Factory 2');
        if (q1 + q2 > 100)
          throw Error('The first two factories cannot produce more than 100% between them: right now they add up to ' +
                      nc(q1 + q2, 1) + ' %. Lower one of the two sliders.');
        var q3 = 100 - q1 - q2;
        var d1 = numero(v.d1, 0, 20, 'The percentage of defective parts in factory 1');
        var d2 = numero(v.d2, 0, 20, 'The percentage of defective parts in factory 2');
        var d3 = numero(v.d3, 0, 20, 'The percentage of defective parts in factory 3');
        var cierre = v.cierre === true || v.cierre === 'true';

        var prod = [q1, q2, q3], def = [d1, d2, d3];
        var nombres = ['Factory 1', 'Factory 2', 'Factory 3'];
        if (cierre) {
          var resto = q1 + q3;
          if (resto <= 0)
            throw Error('Factory 2 cannot be closed if the other two produce nothing: ' +
                        'increase the production of factory 1 or factory 3.');
          prod = [q1 + q2 * q1 / resto, 0, q3 + q2 * q3 / resto];
        }
        var causas = [];
        for (var i = 0; i < 3; i++) {
          if (prod[i] <= 0) continue;
          causas.push({ lab: nombres[i], prior: S.fDiv(S.decFrac(prod[i]), frac(100, 1)),
            cond: S.fDiv(S.decFrac(def[i]), frac(100, 1)) });
        }
        if (!causas.length)
          throw Error('Some factory has to produce something: increase one of the production sliders.');
        var ap = aportaciones(causas);

        var arb = arbolCausas(causas, 'D', {
          cap: 'First level: which factory the piece comes from. Second level: whether it is defective or not. ' +
               'Add the leaves with D.'
        });

        var filas = causas.map(function (c, i) {
          return [esc(c.lab), pct(fVal(c.prior), 1), pct(fVal(c.cond), 1),
            K(fracTex(c.prior) + ' \\cdot ' + fracTex(c.cond) + ' = ' + fracTex(ap.prods[i])),
            nc(fVal(ap.prods[i]), 5)];
        });
        filas.push({ celdas: ['Total', pct(1, 0), '\u2014', K(fracTex(ap.total)), nc(fVal(ap.total), 5)],
          clase: 'ap-tot' });

        var suma = causas.map(function (c, i) { return fracTex(c.prior) + ' \\cdot ' + fracTex(c.cond); }).join(' + ');

        var cincoPasosHtml =
          '<div class="mx-info"><b>The five steps of the method.</b>' +
          pasos([
            '<b>I identify the event B</b>: the part is defective, ' + K('D') + '.',
            '<b>I identify the partition</b>: ' + causas.map(function (c) { return esc(c.lab); }).join(', ') +
              '. Each part comes from a single factory, so they are mutually exclusive, and there are no others: ' +
              'their union is everything. Their probabilities add up to ' + fracTxt(sumaF(causas.map(function (c) { return c.prior; }))) + '.',
            '<b>I put each datum in its place</b>: the production percentages are the ' +
              K('P(A_i)') + ' and the defective ones are the ' + K('P(D \\mid A_i)') + '.',
            '<b>I apply the formula</b>: ' + K('P(D) = \\sum_i P(A_i) \\cdot P(D \\mid A_i)') + '.',
            '<b>Interpretation</b>: ' + pct(fVal(ap.total), 3) + ' of the total production is defective, ' +
              'i.e. some ' + nc(Math.round(fVal(ap.total) * 10000), 0) + ' parts in every 10,000.'
          ]) + '</div>';

        return arb +
          tabla(['Factory', 'Production', 'Defective', 'Contribution to P(D)', 'Decimal'], filas) +
          resultado(fracTxt(ap.total) + '  =  ' + nc(fVal(ap.total), 5) + '  =  ' + pct(fVal(ap.total), 3),
            'P(D), probability that a part is defective') +
          cincoPasosHtml +
          '<div class="mx-info"><b>The complete calculation.</b>' +
          KD('P(D) = ' + suma + ' = ' + fracFull(ap.total)) + '</div>' +
          controlMedia(causas, ap.total, 'D') +
          (cierre
            ? nota('<b>Closure scenario.</b> The ' + pct(q2 / 100, 0) + ' from factory 2 has been shared ' +
                   'between the other two <b>in proportion</b> to what they were already producing: now they make ' +
                   pct(prod[0] / 100, 2) + ' and the ' + pct(prod[2] / 100, 2) + '. ' +
                   'The probability of a defective part becomes ' + pct(fVal(ap.total), 3) +
                   'Removing the factory with the most defects from the system improves the overall quality.')
            : nota('<b>Try ticking the closure box.</b> You will see that when you share the ' + pct(q2 / 100, 0) +
                   ' of factory 2 between the other two, the probability of a defective part goes down: the worst branch ' +
                   'disappears and the better ones take its weight.')) +
          aviso('<b>Watch the percentages.</b> 60%, 25% and 15% are <b>weights</b> of the complete ' +
                'system and add up to 100%. 1%, 4% and 2% are <b>conditional within each factory</b> ' +
                'and do not have to add up to anything. Confusing the two roles is the most common mistake in the topic.');
      });
  };

  /* ==================================================================
     17) urnasMoneda — dos urnas y una moneda (4.9.3.2 y 4.9.3.3)
     ================================================================== */
  R.urnasMoneda = function (node) {
    shell(node,
      'Two urns and a coin',
      'A coin is tossed: if it lands heads a ball is drawn from the first urn and if it lands tails, from the second. ' +
      'Write the balls in each urn as whole numbers, for example <code>3</code> white and <code>2</code> ' +
      'black in the first and <code>4</code> and <code>1</code> in the second. ' +
      'The urn choice mechanism can also be changed. ' +
      'In the end, the applet compares the correct result with the <b>classical error</b> of adding all ' +
      'balls as if they were in one urn.',
      [
        { id: 'b1', label: 'White balls in the urn 1', type: 'number', min: 0, max: 60, value: 3 },
        { id: 'n1', label: 'Black balls in the urn 1', type: 'number', min: 0, max: 60, value: 2 },
        { id: 'b2', label: 'White balls in the urn 2', type: 'number', min: 0, max: 60, value: 4 },
        { id: 'n2', label: 'Black balls in urn 2', type: 'number', min: 0, max: 60, value: 1 },
        { id: 'mec', label: 'How the urn is chosen', type: 'select', value: 'moneda', options: [
          { value: 'moneda', label: 'Coin: 1/2 and 1/2' },
          { value: 'dado12', label: 'Die, 1 or 2 comes up: 1/3 and 2/3' },
          { value: 'dado6', label: 'Die, 6 comes up: 1/6 and 5/6' },
          { value: 'p70', label: 'Uneven draw: 70% and 30%' }
        ] },
        { id: 'color', label: 'Colour asked for', type: 'select', value: 'blanca', options: [
          { value: 'blanca', label: 'White ball' },
          { value: 'negra', label: 'Black ball' }
        ] },
        { type: 'presets', list: [
          { label: 'Urn 1 with 3W and 2B, urn 2 with 4W and 1B',
            title: 'P(white) = 0.70',
            apply: function (c) {
              c.b1.value = 3; c.n1.value = 2; c.b2.value = 4; c.n2.value = 1;
              c.mec.value = 'moneda'; c.color.value = 'blanca';
            } },
          { label: 'Urn 1 with 2W and 12B, urn 2 with 3W and 10B',
            title: 'P(black) ≈ 0.8132; classical error gives 22/27',
            apply: function (c) {
              c.b1.value = 2; c.n1.value = 12; c.b2.value = 3; c.n2.value = 10;
              c.mec.value = 'moneda'; c.color.value = 'negra';
            } },
          { label: 'The same question about the white ball',
            title: 'P(white) ≈ 0.1868; classical error gives 5/27 ≈ 0.185',
            apply: function (c) {
              c.b1.value = 2; c.n1.value = 12; c.b2.value = 3; c.n2.value = 10;
              c.mec.value = 'moneda'; c.color.value = 'blanca';
            } },
          { label: 'Choice with a die: 1 or 2 leads to urn 1',
            apply: function (c) {
              c.b1.value = 3; c.n1.value = 2; c.b2.value = 1; c.n2.value = 4;
              c.mec.value = 'dado12'; c.color.value = 'blanca';
            } },
          { label: 'Identical urns: the mechanism stops mattering',
            apply: function (c) {
              c.b1.value = 3; c.n1.value = 2; c.b2.value = 3; c.n2.value = 2;
              c.mec.value = 'p70'; c.color.value = 'blanca';
            } },
          { label: 'An urn without white balls',
            apply: function (c) {
              c.b1.value = 0; c.n1.value = 5; c.b2.value = 4; c.n2.value = 1;
              c.mec.value = 'moneda'; c.color.value = 'blanca';
            } }
        ] }
      ],
      function (v) {
        var b1 = cuenta(v.b1, 'The white balls in urn 1', 60);
        var n1 = cuenta(v.n1, 'The black balls in urn 1', 60);
        var b2 = cuenta(v.b2, 'The white balls in urn 2', 60);
        var n2 = cuenta(v.n2, 'The black balls in urn 2', 60);
        if (b1 + n1 === 0 || b2 + n2 === 0)
          throw Error('Both urns need at least one ball: if one is empty, no ball can be drawn from ' +
                      'it. Increase one of its two counts.');
        var mecs = {
          moneda: { p: frac(1, 2), txt: 'coin (heads or tails)' },
          dado12: { p: frac(1, 3), txt: 'die, 1 or 2 comes up' },
          dado6: { p: frac(1, 6), txt: 'die, 6 comes up' },
          p70: { p: frac(7, 10), txt: '70% unequal draw' }
        };
        var mec = mecs[v.mec] || mecs.moneda;
        var blanca = v.color !== 'negra';
        var t1 = b1 + n1, t2 = b2 + n2;
        var f1 = blanca ? b1 : n1, f2 = blanca ? b2 : n2;
        var color = blanca ? 'white' : 'black';

        var causas = [
          { lab: 'Urn 1', prior: mec.p, cond: frac(f1, t1) },
          { lab: 'Urn 2', prior: fResta(UNO, mec.p), cond: frac(f2, t2) }
        ];
        var ap = aportaciones(causas);

        var arb = arbol({ lab: '', hijos: [
          { lab: 'U1', p: causas[0].prior, color: COL.verde, hijos: [
            { lab: color.charAt(0).toUpperCase(), p: causas[0].cond, color: COL.azul,
              camino: 'urn 1 and ' + color },
            { lab: 'other', p: fResta(UNO, causas[0].cond), color: COL.gris, camino: 'urn 1, other colour' }
          ] },
          { lab: 'U2', p: causas[1].prior, color: COL.rojo, hijos: [
            { lab: color.charAt(0).toUpperCase(), p: causas[1].cond, color: COL.azul,
              camino: 'urn 2 and ' + color },
            { lab: 'other', p: fResta(UNO, causas[1].cond), color: COL.gris, camino: 'urn 2, other colour' }
          ] }
        ] }, {
          cap: 'First stage: the mechanism (' + esc(mec.txt) + '). Second stage: the draw, with the ' +
               'composition of the chosen urn. The two coloured leaves are added.',
          label: 'Tree of two urns', pasoY: 72
        });

        var errClasico = frac(f1 + f2, t1 + t2);
        var iguales = fIgual(errClasico, ap.total);

        var comp = barras({
          items: [
            { lab: 'Right', valor: fVal(ap.total), txt: fracTxt(ap.total) + ' = ' + nc(fVal(ap.total), 4),
              color: COL.verde, nota: 'weighted average of the two urns' },
            { lab: 'Classic Error', valor: fVal(errClasico),
              txt: fracTxt(errClasico) + ' = ' + nc(fVal(errClasico), 4), color: COL.rojo,
              nota: 'add all the balls: ' + (f1 + f2) + ' of ' + (t1 + t2) }
          ],
          max: 1,
          cap: 'Pooling the balls of both urns only gives the correct result if the probability of choosing each ' +
               'urn is proportional to its number of balls, or if both have the same proportion of balls of that colour.'
        });

        return arb +
          tabla(['Path', 'Probability of the urn', 'P(' + esc(color) + ' | urn)', 'Contribution', 'Decimal'], [
            ['Urn 1 (' + b1 + 'W, ' + n1 + 'B)', K(fracTex(causas[0].prior)), K(fracTex(causas[0].cond)),
              K(fracTex(ap.prods[0])), nc(fVal(ap.prods[0]), 4)],
            ['Urn 2 (' + b2 + 'W, ' + n2 + 'B)', K(fracTex(causas[1].prior)), K(fracTex(causas[1].cond)),
              K(fracTex(ap.prods[1])), nc(fVal(ap.prods[1]), 4)],
            { celdas: ['Total', K('1'), '\u2014', K(fracTex(ap.total)), nc(fVal(ap.total), 4)], clase: 'ap-tot' }
          ]) + comp +
          resultado(fracTxt(ap.total) + '  =  ' + nc(fVal(ap.total), 4) + '  =  ' + pct(fVal(ap.total), 2),
            'P(ball ' + esc(color) + ')') +
          '<div class="mx-info"><b>Application of the theorem.</b>' +
          KD('P(' + color.charAt(0).toUpperCase() + ') = P(U_1) \\cdot P(' + color.charAt(0).toUpperCase() +
             ' \\mid U_1) + P(U_2) \\cdot P(' + color.charAt(0).toUpperCase() + ' \\mid U_2) = ' +
             fracTex(causas[0].prior) + ' \\cdot ' + fracTex(causas[0].cond) + ' + ' +
             fracTex(causas[1].prior) + ' \\cdot ' + fracTex(causas[1].cond) + ' = ' + fracFull(ap.total)) +
          '</div>' +
          (iguales
            ? bien('With these data the classic mistake gives the same number, because both urns have the same ' +
                   'proportion of balls of that colour or because each one is chosen with probability proportional to its ' +
                   'number of balls. Break both conditions at once and the results separate.')
            : mal('<b>The classic mistake.</b> Adding all the balls and calculating ' +
                  K('\\frac{' + (f1 + f2) + '}{' + (t1 + t2) + '} = ' + fracTex(errClasico)) +
                  ' <b>is wrong</b>: that would answer a different experiment, the one of pouring both urns into a ' +
                  'single one. Here the urn is chosen first, and a ball from a small urn “weighs” more than one ' +
                  'from a large urn.')) +
          nota('<b>When a ball weighs more.</b> Urn 1 has ' + t1 + ' balls and is chosen with probability ' +
               fracTxt(causas[0].prior) + ', so each of your balls has probability ' +
               fracTxt(fDiv(causas[0].prior, frac(t1, 1))) + ' of coming out; in urn 2, ' +
               fracTxt(fDiv(causas[1].prior, frac(t2, 1))) + '. Only if these two numbers match can you ' +
               'put everything in a single box.') +
          aviso('<b>Quick check.</b> The result has to fall between ' +
                K(fracTex(causas[0].cond)) + ' and ' + K(fracTex(causas[1].cond)) +
                ', the proportions of the two urns. If it falls outside that range, there is a calculation error.');
      });
  };

  /* ==================================================================
     18) cincoPasos — el método de los cinco pasos (4.9.4)
     ================================================================== */
  R.cincoPasos = function (node) {
    shell(node,
      'The five-step method',
      'Almost all total probability and Bayes problems are solved with the same five-step ' +
      'script. Write the system of causes and the name of the effect, and the applet fills in the script with you. ' +
      FORMATO_CAUSAS + ' Choose whether the question is <b>direct</b> (total probability) or ' +
      '<b>inverse</b> (Bayes): step 4 changes formula, but the other four are identical.',
      [
        { id: 'causas', label: 'Complete system of causes', type: 'area', rows: 5,
          value: 'Machine A; 35%; 3%\nMachine B; 40%; 2%\nMachine C; 25%; 4%' },
        { id: 'efecto', label: 'Short name of the effect (event B)', type: 'text', value: 'D' },
        { id: 'exp', label: 'Experiment', type: 'text', value: 'A screw is chosen at random from the production' },
        { id: 'tipo', label: 'Type of question', type: 'select', value: 'directa', options: [
          { value: 'directa', label: 'Direct: what is P(B)?' },
          { value: 'inversa', label: 'Inverse: which cause does it come from, knowing B?' }
        ] },
        { id: 'cual', label: 'Cause of interest (for the inverse question)', type: 'number', min: 1, max: 6, value: 1 },
        { type: 'presets', list: [
          { label: 'Three screw machines',
            title: 'P(D) = 0.0285',
            apply: function (c) {
              c.causas.value = 'Machine A; 35%; 3%\nMachine B; 40%; 2%\nMachine C; 25%; 4%';
              c.efecto.value = 'D'; c.tipo.value = 'directa'; c.cual.value = 1;
              c.exp.value = 'A screw is chosen at random from the production';
            } },
          { label: 'Three factories: direct question',
            apply: function (c) {
              c.causas.value = 'Factory 1; 60%; 1%\nFactory 2; 25%; 4%\nFactory 3; 15%; 2%';
              c.efecto.value = 'D'; c.tipo.value = 'directa'; c.cual.value = 2;
              c.exp.value = 'A random piece is chosen from the total production';
            } },
          { label: 'Three factories: inverse question',
            title: 'P(F2 | D) = 0.5263',
            apply: function (c) {
              c.causas.value = 'Factory 1; 60%; 1%\nFactory 2; 25%; 4%\nFactory 3; 15%; 2%';
              c.efecto.value = 'D'; c.tipo.value = 'inversa'; c.cual.value = 2;
              c.exp.value = 'A defective part is chosen and we ask where it comes from';
            } },
          { label: 'Secondary school: Science and Arts',
            title: 'P(pass) = 0.69',
            apply: function (c) {
              c.causas.value = 'Science; 45%; 80%\nArts; 55%; 60%';
              c.efecto.value = 'A'; c.tipo.value = 'directa'; c.cual.value = 1;
              c.exp.value = 'A secondary school student is chosen at random';
            } },
          { label: 'Urn without replacement: the second ball',
            title: 'P(second red) = 0.4',
            apply: function (c) {
              c.causas.value = 'First red; 4/10; 3/9\nFirst blue; 6/10; 4/9';
              c.efecto.value = 'R'; c.tipo.value = 'directa'; c.cual.value = 1;
              c.exp.value = 'Urn with 4 red and 6 blue; two balls are drawn without replacement';
            } },
          { label: 'Smokers and respiratory disease',
            apply: function (c) {
              c.causas.value = 'Smoker; 30%; 25%\nNon-smoker; 70%; 7%';
              c.efecto.value = 'R'; c.tipo.value = 'inversa'; c.cual.value = 1;
              c.exp.value = 'A person with a respiratory disease is chosen';
            } }
        ] }
      ],
      function (v) {
        var causas = leeCausas(v.causas);
        var efecto = String(v.efecto || 'B').trim().slice(0, 3) || 'B';
        var expl = String(v.exp || '').trim() || 'Choose an item at random';
        var inversa = v.tipo === 'inversa';
        var idx = entero(v.cual, 1, causas.length, 'The number of the cause of interest') - 1;
        var ap = aportaciones(causas);
        if (inversa && fIgual(ap.total, CERO))
          throw Error('The inverse question makes no sense if the effect is impossible: P(' + efecto +
                      ') = 0. Raise some of the conditional probabilities.');
        var post = inversa ? fDiv(ap.prods[idx], ap.total) : null;

        var sumaTex = causas.map(function (c) { return fracTex(c.prior) + ' \\cdot ' + fracTex(c.cond); }).join(' + ');

        var guion = tabla(['Step', 'What to do', 'In this problem'], [
          ['1. The experiment', 'Describe it in two stages: first the cause, then the effect.', esc(expl)],
          ['2. The event B', 'Identify the event of which the probability is asked.',
            K(efecto) + ', the observable effect'],
          ['3. The partition', 'Check that the causes are mutually exclusive, cover everything and add up to 1.',
            causas.map(function (c) { return esc(c.lab); }).join(', ') + ' \u00b7 add up to ' +
            fracTxt(sumaF(causas.map(function (c) { return c.prior; })))],
          ['4. Each datum in its place', 'Distinguish prior from conditional probabilities.',
            'a priori: ' + causas.map(function (c) { return fracTxt(c.prior); }).join(', ') +
            ' \u00b7 conditional: ' + causas.map(function (c) { return fracTxt(c.cond); }).join(', ')],
          { celdas: ['5. The formula',
            inversa ? 'Bayes: product of the path between total probability.'
                    : 'Total probability: sum of the products of all the paths.',
            inversa
              ? K('P(A_' + (idx + 1) + ' \\mid ' + efecto + ') = ' + fracTex(post) + ' = ' + S.kf(fVal(post), 4))
              : K('P(' + efecto + ') = ' + fracTex(ap.total) + ' = ' + S.kf(fVal(ap.total), 5))],
            clase: 'ap-hi' }
        ]);

        var arb = arbolCausas(causas, efecto, {
          cap: inversa
            ? 'The inverse question goes through the tree <b>backwards</b>: the leaf is known and the branch is sought.'
            : 'The direct question goes through the tree forwards: you multiply along paths and add.'
        });

        var res = inversa ? post : ap.total;

        return guion + arb +
          resultado(fracTxt(res) + '  =  ' + nc(fVal(res), 5) + '  =  ' + pct(fVal(res), 2),
            inversa ? 'P(' + esc(causas[idx].lab) + ' | ' + esc(efecto) + ')' : 'P(' + esc(efecto) + ')') +
          '<div class="mx-info"><b>Step 5 in detail.</b>' +
          (inversa
            ? KD('P(A_' + (idx + 1) + ' \\mid ' + efecto + ') = \\frac{P(A_' + (idx + 1) + ') \\cdot P(' +
                 efecto + ' \\mid A_' + (idx + 1) + ')}{P(' + efecto + ')} = \\frac{' +
                 fracTex(ap.prods[idx]) + '}{' + fracTex(ap.total) + '} = ' + fracFull(post))
            : KD('P(' + efecto + ') = ' + sumaTex + ' = ' + fracFull(ap.total))) +
          'Note that, in both cases, the <b>denominator</b> of the problem is the total probability: ' +
          'it must always be calculated, even when the question is inverse.</div>' +
          tablaBayes(causas, efecto, inversa ? idx : -1).html +
          nota('<b>The script does not change.</b> Steps 1 to 4 are identical for the direct question and for the ' +
               'inverse one; only step 5 chooses the formula. The first four should be automatic: ' +
               'whoever identifies the partition well and places the data well already has the problem solved.') +
          aviso('<b>Signs that the question is inverse.</b> “Knowing that it was defective, ...”, ' +
                '“You have tested positive, what is the probability of being ill?”, ' +
                '“Which cause does it come from?” If the given information is the <b>effect</b> and the question is about the <b>cause</b>, ' +
                'it is Bayes.');
      });
  };

  /* ==================================================================
     19) bayes — el teorema de Bayes paso a paso (4.10.1 y 4.10.2)
     ================================================================== */
  R.bayes = function (node) {
    shell(node,
      'Bayes\' theorem step by step',
      'Bayes turns the tree around: he observes the effect and wonders about the cause. ' +
      'The formula is a quotient where the numerator is <b>one way</b> and the denominator is the ' +
      '<b>sum of all</b>: $P(A_i \\mid B) = \\dfrac{P(A_i)P(B \\mid A_i)}{\\sum_j P(A_j)P(B \\mid A_j)}$. ' +
      FORMATO_CAUSAS + ' Choose the cause of interest with the selector and compare its probability ' +
      '<b>a priori</b> with the <b>a posteriori</b>.',
      [
        { id: 'causas', label: 'Complete system of causes', type: 'area', rows: 5,
          value: 'Factory 1; 60%; 1%\nFactory 2; 25%; 4%\nFactory 3; 15%; 2%' },
        { id: 'efecto', label: 'Short name of effect', type: 'text', value: 'D' },
        { id: 'cual', label: 'Cause of interest (line number)', type: 'number', min: 1, max: 6, value: 2 },
        { type: 'presets', list: [
          { label: 'Three Factories: Does it come from 2?',
            title: 'P(F2 | D) = 0.5263',
            apply: function (c) {
              c.causas.value = 'Factory 1; 60%; 1%\nFactory 2; 25%; 4%\nFactory 3; 15%; 2%';
              c.efecto.value = 'D'; c.cual.value = 2;
            } },
          { label: 'Two urns: the black ball comes from urn 1',
            title: 'P(U1 | N) ≈ 0.527',
            apply: function (c) {
              c.causas.value = 'Urn 1; 1/2; 12/14\nUrn 2; 1/2; 10/13';
              c.efecto.value = 'N'; c.cual.value = 1;
            } },
          { label: 'Medical Test: Positive',
            title: 'P(ill | positive) = 1/6 ≈ 0.1667',
            apply: function (c) {
              c.causas.value = 'Ill; 1%; 99%\nHealthy; 99%; 5%';
              c.efecto.value = 'P'; c.cual.value = 1;
            } },
          { label: 'Email with the word “free”',
            title: 'P(spam | free) ≈ 0.930',
            apply: function (c) {
              c.causas.value = 'Spam; 40%; 60%\nLegitimate; 60%; 3%';
              c.efecto.value = 'G'; c.cual.value = 1;
            } },
          { label: 'Three screw machines',
            apply: function (c) {
              c.causas.value = 'Machine A; 35%; 3%\nMachine B; 40%; 2%\nMachine C; 25%; 4%';
              c.efecto.value = 'D'; c.cual.value = 3;
            } },
          { label: 'Smoker with respiratory disease',
            title: 'P(smoker | disease) ≈ 0.605',
            apply: function (c) {
              c.causas.value = 'Smoker; 30%; 25%\nNon-smoker; 70%; 7%';
              c.efecto.value = 'R'; c.cual.value = 1;
            } }
        ] }
      ],
      function (v) {
        var causas = leeCausas(v.causas);
        var efecto = String(v.efecto || 'B').trim().slice(0, 3) || 'B';
        var idx = entero(v.cual, 1, causas.length, 'The number of the cause of interest') - 1;
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('The effect ' + efecto + ' is impossible with this data (P(' + efecto + ') = 0), so ' +
                      'you cannot condition on it. Increase one of the conditional probabilities.');
        var post = ap.prods.map(function (p) { return fDiv(p, ap.total); });
        var elegida = causas[idx];

        var tb = tablaBayes(causas, efecto, idx);
        var bb = barrasBayes({
          causas: causas.map(function (c, i) {
            return { lab: c.lab, prior: c.prior, cond: c.cond, color: PALETA[i % PALETA.length] };
          }),
          efecto: efecto,
          cap: 'The length of each bar is the contribution of the path; the label below is the <b>posterior</b> ' +
               'probability, that is, the share of the total that corresponds to that cause.'
        });

        var comp = barras({
          items: causas.map(function (c, i) {
            return { lab: c.lab, valor: fVal(post[i]),
              txt: fracTxt(post[i]) + ' = ' + pct(fVal(post[i]), 2),
              color: PALETA[i % PALETA.length],
              nota: 'a priori ' + pct(fVal(c.prior), 1) + ' \u2192 a posteriori ' + pct(fVal(post[i]), 1) };
          }),
          max: 1,
          cap: 'Posterior probabilities: they add up to exactly 1, because the effect has to come from one ' +
               'of the causes.'
        });

        var subeBaja = fVal(post[idx]) - fVal(elegida.prior);

        return arbolCausas(causas, efecto, {
          cap: 'Bayes uses this same tree: the numerator is the path of the chosen cause and the denominator is ' +
               'the sum of all the paths leading to ' + esc(efecto) + '.'
        }) + tb.html + bb + comp +
          resultado(fracTxt(post[idx]) + '  =  ' + nc(fVal(post[idx]), 4) + '  =  ' + pct(fVal(post[idx]), 2),
            'P(' + esc(elegida.lab) + ' | ' + esc(efecto) + ')') +
          '<div class="mx-info"><b>Calculation in three steps.</b>' +
          pasos([
            'Numerator: the path of the chosen cause, ' +
              K('P(A_' + (idx + 1) + ') \\cdot P(' + efecto + ' \\mid A_' + (idx + 1) + ') = ' +
                fracTex(elegida.prior) + ' \\cdot ' + fracTex(elegida.cond) + ' = ' + fracTex(ap.prods[idx])) + '.',
            'Denominator: the total probability, ' + K('P(' + efecto + ') = ' + fracTex(ap.total) + ' = ' +
              S.kf(fVal(ap.total), 6)) + '.',
            'Ratio: ' + KD('P(A_' + (idx + 1) + ' \\mid ' + efecto + ') = \\frac{' + fracTex(ap.prods[idx]) +
              '}{' + fracTex(ap.total) + '} = ' + fracFull(post[idx]))
          ]) + '</div>' +
          (Math.abs(subeBaja) < 1e-12
            ? bien('The probability of this cause <b>does not change</b> when the effect is observed: ' +
                   'its likelihood matches the average, so the effect does not provide information about it.')
            : nota('<b>How you updated with the evidence.</b> The cause “' + esc(elegida.lab) + '” goes from ' +
                   pct(fVal(elegida.prior), 2) + ' to ' + pct(fVal(post[idx]), 2) + '. ' +
                   (subeBaja > 0
                     ? 'It goes up because its likelihood ' + K('P(' + efecto + ' \\mid A_' + (idx + 1) + ') = ' +
                       S.kf(fVal(elegida.cond), 4) + '') + ' is greater than the average ' +
                       K(S.kf(fVal(ap.total), 4)) + ': the effect is more typical of this cause.'
                     : 'It goes down because its likelihood ' + K(S.kf(fVal(elegida.cond), 4)) +
                       ' is smaller than the average ' + K(S.kf(fVal(ap.total), 4)) + ': the effect is not very typical ' +
                       'of this cause.'))) +
          bien('<b>Compulsory check.</b> The posterior probabilities add up to ' +
               K(fracTex(sumaF(post))) + ' = 1. If they do not add up to 1, there is an error in the denominator.') +
          aviso('<b>The two most frequent mistakes.</b> Putting only ' + K('P(' + efecto +
                ' \\mid A_i)') + ' in the numerator without multiplying by the prior; and using a conditional probability ' +
                'as denominator instead of the total probability.');
      });
  };

  /* ==================================================================
     20) bayesFactorias — las factorías vistas hacia atrás (4.10.3.1)
     ================================================================== */
  R.bayesFactorias = function (node) {
    shell(node,
      'Factories seen backwards',
      'A defective part has reached quality control. Which factory does it come from? ' +
      'Move the production sliders (the third one adjusts itself) and the percentages of defective parts, ' +
      'for example <code>60</code>, <code>25</code>, and <code>1</code>, <code>4</code>, <code>2</code>. ' +
      'The applet draws the direct tree, the complete Bayes table and the evidence bars, ' +
      'and compares the prior with the posterior probabilities.',
      [
        { id: 'q1', label: 'Factory 1 production (%)', type: 'range', min: 0, max: 100, step: 1, value: 60 },
        { id: 'q2', label: 'Factory 2 production (%)', type: 'range', min: 0, max: 100, step: 1, value: 25 },
        { id: 'd1', label: 'Defective in factory 1 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 1 },
        { id: 'd2', label: 'Defective in factory 2 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 4 },
        { id: 'd3', label: 'Defective in factory 3 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 2 },
        { type: 'presets', list: [
          { label: 'Data from the statement',
            title: 'Posterior: 0.3158, 0.5263 and 0.1579',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
            } },
          { label: 'The factory is also the worst',
            apply: function (c) {
              c.q1.value = 80; c.q2.value = 10; c.d1.value = 4; c.d2.value = 1; c.d3.value = 1;
            } },
          { label: 'A small and very bad factory',
            title: 'A rare cause may dominate the diagnosis',
            apply: function (c) {
              c.q1.value = 85; c.q2.value = 5; c.d1.value = 0.5; c.d2.value = 20; c.d3.value = 1;
            } },
          { label: 'They all fail equally',
            title: 'Then posterior = prior',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 3; c.d2.value = 3; c.d3.value = 3;
            } },
          { label: 'Uniform distribution of production',
            apply: function (c) {
              c.q1.value = 34; c.q2.value = 33; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
            } },
          { label: 'A factory without defects',
            apply: function (c) {
              c.q1.value = 50; c.q2.value = 25; c.d1.value = 0; c.d2.value = 4; c.d3.value = 2;
            } }
        ] }
      ],
      function (v) {
        var q1 = numero(v.q1, 0, 100, 'Production of Factory 1');
        var q2 = numero(v.q2, 0, 100, 'Production of Factory 2');
        if (q1 + q2 > 100)
          throw Error('The first two factories add up to ' + nc(q1 + q2, 1) +
                      ' % of production: it cannot exceed 100%. Lower one of the two sliders.');
        var q3 = 100 - q1 - q2;
        var ds = [numero(v.d1, 0, 20, 'Defects in factory 1'),
                  numero(v.d2, 0, 20, 'Defects in factory 2'),
                  numero(v.d3, 0, 20, 'Defects in factory 3')];
        var qs = [q1, q2, q3];
        var nombres = ['Factory 1', 'Factory 2', 'Factory 3'];
        var causas = [];
        for (var i = 0; i < 3; i++) {
          if (qs[i] <= 0) continue;
          causas.push({ lab: nombres[i], prior: fDiv(S.decFrac(qs[i]), frac(100, 1)),
            cond: fDiv(S.decFrac(ds[i]), frac(100, 1)) });
        }
        if (causas.length < 2)
          throw Error('You need at least two factories with positive production to be able to ask ' +
                      'which one the part comes from. Increase the production sliders.');
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('If no factory produces defective parts, a defective part cannot have reached ' +
                      'quality control. Increase one of the percentages of defective parts.');
        var post = ap.prods.map(function (p) { return fDiv(p, ap.total); });

        var mejor = 0;
        post.forEach(function (p, i) { if (fVal(p) > fVal(post[mejor])) mejor = i; });

        var arb = arbolCausas(causas, 'D', {
          cap: 'Direct tree: production first, then quality. The leaves with D are the ones that form the ' +
               'denominator of Bayes.'
        });
        var tb = tablaBayes(causas, 'D', mejor);
        var bb = barrasBayes({
          causas: causas.map(function (c, i) {
            return { lab: c.lab, prior: c.prior, cond: c.cond, color: PALETA[i % PALETA.length] };
          }),
          efecto: 'D',
          cap: 'The bars measure the contribution of each factory to the total of defective parts. ' +
               'The posterior probability is the ratio of each bar to the sum.'
        });

        var comp = barras({
          items: (function () {
            var it = [];
            causas.forEach(function (c, i) {
              it.push({ lab: c.lab + ' a priori', valor: fVal(c.prior), txt: pct(fVal(c.prior), 2),
                color: COL.azulClaro, nota: 'before knowing it is defective' });
              it.push({ lab: c.lab + ' a posteriori', valor: fVal(post[i]), txt: pct(fVal(post[i]), 2),
                color: PALETA[i % PALETA.length], nota: 'after knowing' });
            });
            return it;
          })(),
          max: 1,
          cap: 'The evidence “the piece is defective” redistributes the probability among the factories.'
        });

        var pico = pictograma({
          grupos: causas.map(function (c, i) {
            return { lab: c.lab, n: Math.max(0, Math.round(fVal(post[i]) * 100)),
              color: PALETA[i % PALETA.length] };
          }),
          cols: 20,
          cap: 'Out of every 100 defective parts arriving at quality control, this is their approximate ' +
               'factory of origin.'
        });

        return arb + tb.html + bb + comp + pico +
          resultado(fracTxt(post[mejor]) + '  =  ' + pct(fVal(post[mejor]), 2),
            'Most likely origin: ' + esc(causas[mejor].lab)) +
          '<div class="mx-info"><b>The three Bayes calculations.</b>' +
          causas.map(function (c, i) {
            return KD('P(\\text{' + esc(c.lab) + '} \\mid D) = \\frac{' + fracTex(c.prior) +
                      ' \\cdot ' + fracTex(c.cond) + '}{' + fracTex(ap.total) + '} = ' + fracFull(post[i]));
          }).join('') +
          'They all share the same denominator ' + K('P(D) = ' + fracTex(ap.total)) +
          ', which is exactly the total probability calculated in the previous section.</div>' +
          bien('<b>Check.</b> The posterior probabilities add up to ' + K(fracTex(sumaF(post))) +
               ' = 1: the defective part certainly comes from one of the factories.') +
          nota('<b>The lesson of the problem.</b> The factory ' + esc(causas[mejor].lab) + ' produces ' +
               pct(fVal(causas[mejor].prior), 1) + ' of the parts, but it accounts for ' +
               pct(fVal(post[mejor]), 1) + ' of the defective ones. A small cause with poor quality can ' +
               'be the most likely source of a defective part: what decides is not the size, ' +
               'but the <b>product</b> of size and likelihood.') +
          aviso('<b>Direction of the arrows.</b> The data go “forwards” (from factory to quality) ' +
                'and the question goes “backwards” (from quality to factory). That twist is Bayes’ theorem, ' +
                'and the denominator is always the total probability.');
      });
  };

  /* ==================================================================
     21) testMedico — la prueba médica y su interpretación (4.10.3.3)
     ================================================================== */
  R.testMedico = function (node) {
    shell(node,
      'Medical tests and their interpretation',
      'A disease affects 1% of the population. The test detects 99% of patients ' +
      '(sensitivity) and gives 5% false positives, i.e. it has 95% specificity. ' +
      'You have tested positive: what is the probability of being sick? ' +
      'Move the three sliders, for example prevalence <code>1</code>, sensitivity <code>99</code> ' +
      'and specificity <code>95</code>, and look at the base-rate pictogram.',
      [
        { id: 'prev', label: 'Prevalence of disease (%)', type: 'range', min: 0.1, max: 60, step: 0.1, value: 1 },
        { id: 'sens', label: 'Sensitivity: positive among patients (%)', type: 'range', min: 50, max: 100, step: 0.5, value: 99 },
        { id: 'espe', label: 'Specificity: negative among healthy (%)', type: 'range', min: 50, max: 100, step: 0.5, value: 95 },
        { type: 'presets', list: [
          { label: 'Data in the statement: prevalence of 1%',
            title: 'P(ill | positive) = 1/6 ≈ 16.7%',
            apply: function (c) { c.prev.value = 1; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Very rare disease: 0.1%',
            title: 'P(ill | positive) ≈ 1.9%',
            apply: function (c) { c.prev.value = 0.1; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Risk group: prevalence of 10%',
            title: 'P(ill | positive) ≈ 68.8%',
            apply: function (c) { c.prev.value = 10; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Highly affected population: 50%',
            title: 'P(ill | positive) ≈ 95.2%',
            apply: function (c) { c.prev.value = 50; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Improve the test: only 1% false positives',
            title: 'With 1% prevalence, P(ill | positive) = 50%',
            apply: function (c) { c.prev.value = 1; c.sens.value = 99; c.espe.value = 99; } },
          { label: 'Low-specific screening test',
            apply: function (c) { c.prev.value = 1; c.sens.value = 99; c.espe.value = 80; } }
        ] }
      ],
      function (v) {
        var prev = numero(v.prev, 0.1, 60, 'Prevalence');
        var sens = numero(v.sens, 50, 100, 'Sensitivity');
        var espe = numero(v.espe, 50, 100, 'Specificity');
        var p = fDiv(S.decFrac(prev), frac(100, 1));
        var s = fDiv(S.decFrac(sens), frac(100, 1));
        var e = fDiv(S.decFrac(espe), frac(100, 1));
        var noP = fResta(UNO, p), fp = fResta(UNO, e);
        var causas = [
          { lab: 'Sick', prior: p, cond: s },
          { lab: 'Healthy', prior: noP, cond: fp }
        ];
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('With these values no one would be positive and the question would not make sense. ' +
                      'Increase sensitivity or decrease specificity.');
        var vpp = fDiv(ap.prods[0], ap.total);
        var negTot = fResta(UNO, ap.total);
        var vpn = fIgual(negTot, CERO) ? UNO : fDiv(fProd(noP, e), negTot);

        var N = 10000;
        var enf = fVal(p) * N, san = N - enf;
        var vp = enf * fVal(s), fn = enf - vp;
        var fpos = san * fVal(fp), vn = san - fpos;

        var arb = arbolCausas(causas, 'P', {
          cap: 'First level: the base rate (being ill or healthy). Second level: the test result. ' +
               'The positives come from <b>two</b> paths, and that is the whole surprise.'
        });

        var tabFrec = contingencia({
          cols: ['Positive', 'Negative'],
          filas: [
            { lab: 'Sick', celdas: [nc(vp, 1), nc(fn, 1)], total: nc(enf, 1) },
            { lab: 'Healthy', celdas: [nc(fpos, 1), nc(vn, 1)], total: nc(san, 1) }
          ],
          capC: 'Natural frequencies out of ' + nc(N, 0) + ' people', capF: 'Actual status',
          resalta: { f: 0, c: 0 },
          cap: 'Of the ' + nc(vp + fpos, 1) + ' positives, only ' + nc(vp, 1) + ' are really ill. ' +
               'False positives come from a large group (' + nc(san, 1) + ' healthy people), ' +
               'and that is why they are so many.'
        });

        var mil = 1000;
        var cVP = Math.round(fVal(p) * fVal(s) * mil);
        var cFN = Math.max(0, Math.round(fVal(p) * mil) - cVP);
        var cFP = Math.round(fVal(noP) * fVal(fp) * mil);
        var cVN = Math.max(0, mil - cVP - cFN - cFP);
        var pic = pictograma({
          grupos: [
            { lab: 'Sick and positive (true positive)', n: cVP, color: COL.rojo },
            { lab: 'Sick and negative (false negative)', n: cFN, color: COL.naranja },
            { lab: 'Healthy and positive (false positive)', n: cFP, color: COL.morado },
            { lab: 'Healthy and negative (true negative)', n: cVN, color: COL.azulClaro }
          ],
          cols: 50,
          cap: 'A thousand people from the population. The red and purple boxes are <b>all</b> the positives: ' +
               'the probability you are looking for is the proportion of red among red and purple.'
        });

        var comp = barras({
          items: [
            { lab: 'Sensitivity', valor: fVal(s), txt: pct(fVal(s), 1), color: COL.verde,
              nota: 'P(positive | ill): test data' },
            { lab: 'P(ill | +)', valor: fVal(vpp), txt: fracTxt(vpp) + ' = ' + pct(fVal(vpp), 2),
              color: COL.rojo, nota: 'what you really care about' },
            { lab: 'P(healthy | \u2212)', valor: fVal(vpn), txt: pct(fVal(vpn), 3), color: COL.teal,
              nota: 'reliability of a negative result' },
            { lab: 'Prevalence', valor: fVal(p), txt: pct(fVal(p), 2), color: COL.azul,
              nota: 'the base rate, the data that intuition forgets' }
          ],
          max: 1,
          cap: 'The sensitivity and ' + K('P(\\text{sick} \\mid +)') + ' they are two numbers completely ' +
               'and confusing them is the classic mistake.'
        });

        var barrido = [0.1, 1, 10, 50].map(function (x) {
          var px = fDiv(S.decFrac(x), frac(100, 1));
          var tt = fSuma(fProd(px, s), fProd(fResta(UNO, px), fp));
          var vv = fIgual(tt, CERO) ? CERO : fDiv(fProd(px, s), tt);
          return { celdas: [pct(x / 100, 1), nc(fVal(tt), 4), pct(fVal(vv), 1)],
            clase: Math.abs(x - prev) < 1e-9 ? 'ap-hi' : '' };
        });

        return arb + tabFrec + pic + comp +
          resultado(fracTxt(vpp) + '  =  ' + nc(fVal(vpp), 4) + '  =  ' + pct(fVal(vpp), 2),
            'P(ill | positive), the positive predictive value') +
          '<div class="mx-info"><b>The full calculations.</b>' +
          pasos([
            'Total chance of testing positive: ' +
              KD('P(+) = P(E)P(+ \\mid E) + P(E\')P(+ \\mid E\') = ' + fracTex(p) + ' \\cdot ' + fracTex(s) +
                 ' + ' + fracTex(noP) + ' \\cdot ' + fracTex(fp) + ' = ' + fracFull(ap.total)),
            'Bayes: ' + KD('P(E \\mid +) = \\frac{P(E)P(+ \\mid E)}{P(+)} = \\frac{' + fracTex(ap.prods[0]) +
              '}{' + fracTex(ap.total) + '} = ' + fracFull(vpp)),
            'Interpretation with frequencies: out of every ' + nc(N, 0) + ' people, ' + nc(vp + fpos, 1) +
              ' test positive and only ' + nc(vp, 1) + ' of them are ill.'
          ]) + '</div>' +
          tabla(['Prevalence', 'P(positive)', 'P(ill | positive)'], barrido) +
          (fVal(vpp) < 0.5
            ? mal('<b>A positive is not a diagnosis.</b> With this prevalence, more than half of the ' +
                  'positives are <b>false</b>: ' + pct(1 - fVal(vpp), 2) + ' of those who test positive are ' +
                  'healthy. That is why screening tests are repeated or confirmed with a different test.')
            : bien('<b>The positive here is informative.</b> ' + pct(fVal(vpp), 2) +
                   ' of the positives correspond to people who are really ill. See what you had to change ' +
                   'to get here: increase the prevalence or increase the specificity.')) +
          nota('<b>Two routes to a positive.</b> Ill people who test positive: ' + nc(vp, 1) +
               ' people. Healthy people who test positive: ' + nc(fpos, 1) + '. ' +
               'The second group is large not because the test is bad, but because the group of healthy people is ' +
               'huge: ' + pct(1 - fVal(vpp), 1) + ' compared with ' + pct(fVal(vpp), 1) + '.') +
          aviso('<b>What you should always ask.</b> Sensitivity and specificity describe the test; ' +
                'the predictive value describes <b>your case</b>, and it also depends on the prevalence. ' +
                'Without the base rate, the reliability of the test says nothing about what’s happening to you.');
      });
  };

  /* ==================================================================
     22) tasaBase — el olvido de la tasa base (4.10.4)
     ================================================================== */
  R.tasaBase = function (node) {
    shell(node,
      'Forgetting the base rate',
      'Intuition usually answers with the <b>reliability of the test</b> when asked about the ' +
      '<b>probability of the cause</b>. First write your guess on the “your intuition” slider ' +
      '(e.g. <code>90</code>%), and then compare it to Bayes\' exact result. ' +
      'The base rate is prevalence: the rarer the cause, the more wrong the intuition.',
      [
        { id: 'base', label: 'Base rate of the cause (%)', type: 'range', min: 0.1, max: 60, step: 0.1, value: 1 },
        { id: 'acierto', label: 'Hit rate of the clue given the cause (%)', type: 'range', min: 50, max: 100, step: 0.5, value: 99 },
        { id: 'falso', label: 'False alarms otherwise (%)', type: 'range', min: 0, max: 50, step: 0.5, value: 5 },
        { id: 'intu', label: 'Your intuition: P(cause | clue) (%)', type: 'range', min: 0, max: 100, step: 1, value: 90 },
        { type: 'presets', list: [
          { label: '1% medical test',
            title: 'Intuition says 99%; Bayes says 16.7%',
            apply: function (c) { c.base.value = 1; c.acierto.value = 99; c.falso.value = 5; c.intu.value = 90; } },
          { label: 'Email with the word “free”',
            title: 'High Base Rate: Intuition Approaches',
            apply: function (c) { c.base.value = 40; c.acierto.value = 60; c.falso.value = 3; c.intu.value = 80; } },
          { label: 'Rare forensic coincidence',
            apply: function (c) { c.base.value = 0.1; c.acierto.value = 100; c.falso.value = 0.5; c.intu.value = 95; } },
          { label: 'Very sensitive security alarm',
            apply: function (c) { c.base.value = 0.5; c.acierto.value = 99; c.falso.value = 10; c.intu.value = 85; } },
          { label: 'Risk group: base rate of 20%',
            apply: function (c) { c.base.value = 20; c.acierto.value = 90; c.falso.value = 10; c.intu.value = 70; } },
          { label: 'Warning without false alarms',
            title: 'Only then does intuition succeed',
            apply: function (c) { c.base.value = 5; c.acierto.value = 90; c.falso.value = 0; c.intu.value = 90; } }
        ] }
      ],
      function (v) {
        var base = numero(v.base, 0.1, 60, 'The base rate');
        var acierto = numero(v.acierto, 50, 100, 'The hit rate of the clue');
        var falso = numero(v.falso, 0, 50, 'The percentage of false alarms');
        var intu = numero(v.intu, 0, 100, 'Your intuition');
        var p = fDiv(S.decFrac(base), frac(100, 1));
        var s = fDiv(S.decFrac(acierto), frac(100, 1));
        var f = fDiv(S.decFrac(falso), frac(100, 1));
        var causas = [
          { lab: 'Cause present', prior: p, cond: s },
          { lab: 'Cause absent', prior: fResta(UNO, p), cond: f }
        ];
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('With these values the clue would never appear, so you cannot condition on it. ' +
                      'Raise the hit rate or the percentage of false alarms.');
        var real = fDiv(ap.prods[0], ap.total);
        var mil = 1000;
        var cCausa = Math.round(fVal(p) * mil);
        var cIndCausa = Math.round(fVal(p) * fVal(s) * mil);
        var cIndResto = Math.round((1 - fVal(p)) * fVal(f) * mil);

        var pic = pictograma({
          grupos: [
            { lab: 'Cause present and clue', n: Math.max(0, cIndCausa), color: COL.rojo },
            { lab: 'Cause present without clue', n: Math.max(0, cCausa - cIndCausa), color: COL.naranjaClaro },
            { lab: 'Cause absent and clue (false alarm)', n: Math.max(0, cIndResto), color: COL.morado },
            { lab: 'Cause absent and no clue', n: Math.max(0, mil - cCausa - cIndResto), color: COL.azulClaro }
          ],
          cols: 50,
          cap: 'A thousand cases. The clue appears in the red and purple squares; only the red ones ' +
               'correspond to the cause. That is why the answer cannot be the ' +
               pct(fVal(s), 0) + '.'
        });

        var comp = barras({
          items: [
            { lab: 'Your intuition', valor: intu / 100, txt: pct(intu / 100, 0), color: COL.naranja,
              nota: 'what you bet' },
            { lab: 'Bayes', valor: fVal(real), txt: fracTxt(real) + ' = ' + pct(fVal(real), 2),
              color: COL.verde, nota: 'the exact value' },
            { lab: 'Reliability of the clue', valor: fVal(s), txt: pct(fVal(s), 1), color: COL.gris,
              nota: 'P(clue | cause): the misleading number' },
            { lab: 'Base rate', valor: fVal(p), txt: pct(fVal(p), 2), color: COL.azul,
              nota: 'the data that is forgotten' }
          ],
          max: 1,
          cap: 'Compare your bet to the exact value and to the two numbers that are often confused.'
        });

        var error = Math.abs(intu / 100 - fVal(real));
        var veredicto = error < 0.05
          ? bien('<b>Well done.</b> Your intuition is within ' + nc(100 * error, 1) +
                 ' percentage points of the exact value: you have taken into account the base rate.')
          : (intu / 100 > fVal(real)
            ? mal('<b>Base-rate neglect.</b> This guess is too high by ' +
                  nc(100 * error, 1) + ' percentage points: that is what happens when you reason with the reliability of the clue ' +
                  '(' + pct(fVal(s), 1) + ') rather than with the mix of causes.')
            : nota('Your guess is ' + nc(100 * error, 1) + ' percentage points below. ' +
                   'It is the opposite, less frequent error: you have underestimated the weight of the clue.'));

        return pic + comp +
          resultado(pct(fVal(real), 2) + '   versus   ' + pct(intu / 100, 0),
            'P(cause | clue): exact value versus intuition') +
          veredicto +
          '<div class="mx-info"><b>The calculations.</b>' +
          pasos([
            'With cause present and clue: ' + K(fracTex(p) + ' \\cdot ' + fracTex(s) + ' = ' +
              fracTex(ap.prods[0])) + '.',
            'With cause absent (false alarms): ' + K(fracTex(fResta(UNO, p)) + ' \\cdot ' +
              fracTex(f) + ' = ' + fracTex(ap.prods[1])) + '.',
            'Total cases with the clue: ' + K(fracTex(ap.total) + ' = ' + S.kf(fVal(ap.total), 5)) + '.',
            'Proportion corresponding to the cause: ' +
              KD('P(\\text{cause} \\mid \\text{clue}) = \\frac{' + fracTex(ap.prods[0]) + '}{' +
                 fracTex(ap.total) + '} = ' + fracFull(real))
          ]) + '</div>' +
          tabla(['Quantity', 'Symbol', 'Value'], [
            ['Base rate of the cause', K('P(A)'), pct(fVal(p), 2)],
            ['Reliability of the clue', K('P(B \\mid A)'), pct(fVal(s), 1)],
            ['False alarms', K('P(B \\mid A\')'), pct(fVal(f), 1)],
            ['Probability of the clue', K('P(B)'), nc(fVal(ap.total), 5)],
            { celdas: ['Probability of the cause given the clue', K('P(A \\mid B)'),
              fracTxt(real) + ' = ' + pct(fVal(real), 2)], clase: 'ap-hi' }
          ]) +
          nota('<b>The golden rule.</b> ' + K('P(A \\mid B)') + ' it depends on three things, not one: ' +
               'the reliability of the clue, the false alarms and the <b>base rate</b>. ' +
               'If the cause is very rare, you need extraordinarily specific clues for it to ' +
               K('P(A \\mid B)') + ' be high.') +
          aviso('<b>Try this experiment.</b> Leave the hit rate at ' + pct(fVal(s), 0) +
                ' and lower the base rate to 0.1%: you\'ll see that ' + K('P(A \\mid B)') +
                ' the test has not got any worse. The test is the same; ' +
                'what has changed is the world to which it applies.');
      });
  };

  /* ==================================================================
     23) montyHall — el problema de las tres puertas (4.10.5)
     ================================================================== */
  function dibujaPuertas(elegida, abierta, premio, mostrar) {
    var W = 1000, H = 330;
    var body = S.txt(W / 2, 40, mostrar ? 'End of game' : 'Choose and the presenter opens another door',
      { size: 22, weight: 700, fill: COL.texto });
    for (var i = 1; i <= 3; i++) {
      var x = 120 + (i - 1) * 300;
      var abiertaEsta = (abierta === i);
      var col = abiertaEsta ? '#f1f4f6' : COL.azulClaro;
      if (mostrar && premio === i) col = COL.verdeClaro;
      body += S.rect(x, 70, 220, 210, col, i === elegida ? COL.naranja : COL.azulOsc,
        { r: 10, sw: i === elegida ? 6 : 2.6 });
      body += S.circle(x + 190, 175, 8, COL.azulOsc, 'none', 0);
      body += S.txt(x + 110, 120, 'Door ' + i, { size: 22, weight: 700, fill: COL.texto });
      var estado = '';
      if (abiertaEsta) estado = 'opened: goat';
      else if (mostrar && premio === i) estado = 'premio';
      else if (mostrar) estado = 'cabra';
      else if (i === elegida) estado = 'your choice';
      else estado = 'cerrada';
      body += S.txt(x + 110, 175, estado, { size: 20, weight: 600, fill: COL.gris });
      if (i === elegida) body += S.txt(x + 110, 240, 'elegida', { size: 18, weight: 700, fill: COL.naranja });
    }
    return S.svgWrap(body, W, H, 'The Three Doors',
      mostrar ? 'The door with the prize appears in green.'
              : 'The door with orange border is yours; the gray door is what has opened the presenter, ' +
                'he always hides a goat.');
  }

  R.montyHall = function (node) {
    shell(node,
      'The three doors problem',
      'You choose one of three doors; the presenter, who knows where the prize is, opens another with a goat ' +
      'and offers you the chance to switch. Is it worth it? First play by hand: choose a door, press <b>Play a game</b> ' +
      'and then <b>Stick</b> or <b>Switch doors</b>. When you have a hunch, write a number of ' +
      'games (e.g. <code>5000</code>) and press <b>Simulate the games</b>: the applet plays thousands of games ' +
      'and compares the frequencies with the exact probabilities.',
      [
        { id: 'puerta', label: 'Door you choose', type: 'select', value: '1', options: [
          { value: '1', label: 'Door 1' }, { value: '2', label: 'Door 2' }, { value: '3', label: 'Door 3' }
        ] },
        { id: 'semilla', label: 'Random seed', type: 'number', min: 1, max: 99999, value: 7 },
        { id: 'n', label: 'Simulation games', type: 'number', min: 100, max: 200000, step: 100, value: 5000 },
        { id: 'bJugar', type: 'boton', label: 'Play a game',
          onClick: function (ctl, extra) {
            if (!extra.gen) extra.gen = rng(Number(ctl.semilla.value) || 7);
            var eleg = Number(ctl.puerta.value) || 1;
            var premio = 1 + Math.floor(extra.gen() * 3);
            if (premio > 3) premio = 3;
            var opciones = [];
            for (var i = 1; i <= 3; i++) if (i !== eleg && i !== premio) opciones.push(i);
            var abierta = opciones[Math.floor(extra.gen() * opciones.length)] || opciones[0];
            extra.ronda = { eleg: eleg, premio: premio, abierta: abierta, resuelta: false, decision: '' };
          } },
        { id: 'bQuedo', type: 'boton', label: 'Stick',
          onClick: function (ctl, extra) { resuelveRonda(extra, false); } },
        { id: 'bCambio', type: 'boton', label: 'Switch doors',
          onClick: function (ctl, extra) { resuelveRonda(extra, true); } },
        { id: 'bSim', type: 'boton', label: 'Simulate the games',
          onClick: function (ctl, extra) {
            var n = entero(ctl.n.value, 100, 200000, 'The number of games');
            var g = rng(Number(ctl.semilla.value) || 7);
            var ganaQ = 0, ganaC = 0;
            for (var k = 0; k < n; k++) {
              var eleg = 1 + Math.floor(g() * 3);
              if (eleg > 3) eleg = 3;
              var premio = 1 + Math.floor(g() * 3);
              if (premio > 3) premio = 3;
              if (eleg === premio) ganaQ++; else ganaC++;
            }
            extra.sim = { n: n, ganaQ: ganaQ, ganaC: ganaC };
          } },
        { id: 'bReset', type: 'boton', label: 'Reset the scoreboard',
          onClick: function (ctl, extra) {
            extra.hist = null; extra.ronda = null; extra.sim = null; extra.gen = null;
          } },
        { type: 'presets', list: [
          { label: 'Short simulation: 1,000 games',
            apply: function (c, extra) { c.n.value = 1000; c.semilla.value = 7; extra.sim = null; } },
          { label: 'Simulation from the notes: 5,000 games',
            apply: function (c, extra) { c.n.value = 5000; c.semilla.value = 7; extra.sim = null; } },
          { label: 'Long simulation: 50,000 games',
            apply: function (c, extra) { c.n.value = 50000; c.semilla.value = 21; extra.sim = null; } },
          { label: 'Another seed, same conclusion',
            apply: function (c, extra) { c.n.value = 5000; c.semilla.value = 1234; extra.sim = null; } },
          { label: 'Start from scratch',
            apply: function (c, extra) {
              c.n.value = 5000; c.semilla.value = 7; c.puerta.value = '1';
              extra.sim = null; extra.hist = null; extra.ronda = null; extra.gen = null;
            } }
        ] }
      ],
      function (v, ctl, extra) {
        if (!extra.hist) extra.hist = { qJug: 0, qGan: 0, cJug: 0, cGan: 0 };
        var h = extra.hist;
        var r = extra.ronda;

        var fig = r
          ? dibujaPuertas(r.resuelta ? r.finalEleg : r.eleg, r.abierta, r.premio, r.resuelta)
          : dibujaPuertas(Number(v.puerta) || 1, 0, 0, false);

        var manual = r
          ? (r.resuelta
            ? (r.gano
              ? bien('<b>You won.</b> Strategy: ' + (r.decision === 'cambio' ? 'switch' : 'stick') +
                     '. The prize was behind door ' + r.premio + '.')
              : mal('<b>You have lost.</b> Strategy: ' + (r.decision === 'cambio' ? 'switch' : 'stick') +
                    '. The prize was behind door ' + r.premio + '.'))
            : nota('You have chosen door ' + r.eleg + ' and the presenter has opened door ' + r.abierta +
                   'There was a goat behind it. Now decide: <b>Stick</b> or <b>Switch doors</b>.'))
          : nota('Choose a door in the selector and tap <b>Play a game</b> to start.');

        var marcador = tabla(['Strategy', 'Games played', 'Won', 'Relative frequency', 'Exact probability'], [
          ['Sticking', String(h.qJug), String(h.qGan),
            h.qJug ? nc(h.qGan / h.qJug, 4) : '\u2014', K('\\frac{1}{3} \\approx 0.3333')],
          ['Switching', String(h.cJug), String(h.cGan),
            h.cJug ? nc(h.cGan / h.cJug, 4) : '\u2014', K('\\frac{2}{3} \\approx 0.6667')]
        ]);

        var simHtml = '';
        if (extra.sim) {
          var sm = extra.sim;
          var fQ = sm.ganaQ / sm.n, fC = sm.ganaC / sm.n;
          simHtml = barras({
            items: [
              { lab: 'Sticking', valor: fQ, txt: nc(fQ, 4) + ' (' + nc(sm.ganaQ, 0) + ' of ' + nc(sm.n, 0) + ')',
                color: COL.rojo, nota: 'exact probability 1/3 = 0.3333' },
              { lab: 'Switching', valor: fC, txt: nc(fC, 4) + ' (' + nc(sm.ganaC, 0) + ' of ' + nc(sm.n, 0) + ')',
                color: COL.verde, nota: 'exact probability 2/3 = 0.6667' }
            ],
            max: 1,
            cap: 'Relative frequencies of winning in ' + nc(sm.n, 0) + ' simulated games with the seed ' +
                 esc(String(v.semilla)) + '. They approach 1/3 and 2/3 as the law of large numbers announces.'
          }) +
          resultado(nc(fC, 4) + '   versus   ' + nc(fQ, 4),
            'Frequency of winning when switching and sticking in ' + nc(sm.n, 0) + ' games') +
          kvs([
            ['Simulated games', nc(sm.n, 0)],
            ['Wins by sticking', nc(sm.ganaQ, 0) + ' (' + pct(fQ, 2) + ')'],
            ['Wins by switching', nc(sm.ganaC, 0) + ' (' + pct(fC, 2) + ')'],
            ['Deviation from 1/3', nc(Math.abs(fQ - 1 / 3), 4)],
            ['Deviation from 2/3', nc(Math.abs(fC - 2 / 3), 4)]
          ]);
        } else {
          simHtml = aviso('Type the number of games and press <b>Simulate the games</b>: you will see the ' +
                          'relative frequency of victory with each strategy.');
        }

        var bayes =
          '<div class="mx-info"><b>Bayes explains the paradox.</b> Let ' + K('C_i') +
          ' be “the prize is behind door $i$” and ' + K('B') +
          ' “the presenter opens door 3” (you having chosen door 1).' +
          pasos([
            'A priori: ' + K('P(C_1) = P(C_2) = P(C_3) = \\frac{1}{3}') + '.',
            'Likelihoods: ' + K('P(B \\mid C_1) = \\frac{1}{2}') + ' (you can open the 2 or the 3), ' +
              K('P(B \\mid C_2) = 1') + ' (they can only open door 3) and ' + K('P(B \\mid C_3) = 0') +
              ' (they do not open the prize door).',
            'Total probability: ' +
              KD('P(B) = \\frac{1}{3} \\cdot \\frac{1}{2} + \\frac{1}{3} \\cdot 1 + \\frac{1}{3} \\cdot 0 = \\frac{1}{2}'),
            'Bayes: ' + KD('P(C_1 \\mid B) = \\frac{\\frac{1}{3} \\cdot \\frac{1}{2}}{\\frac{1}{2}} = \\frac{1}{3}' +
              ' \\qquad P(C_2 \\mid B) = \\frac{\\frac{1}{3} \\cdot 1}{\\frac{1}{2}} = \\frac{2}{3}')
          ]) +
          'Switching <b>doubles</b> the probability of winning. The key is that the presenter ' +
          '<b>knows</b> where the prize is: their choice is not random and so it carries information ' +
          'towards the door they have not opened.</div>';

        var bb = barrasBayes({
          causas: [
            { lab: 'Prize in yours', prior: frac(1, 3), cond: frac(1, 2), color: COL.rojo },
            { lab: 'Prize in the other', prior: frac(1, 3), cond: frac(1, 1), color: COL.verde },
            { lab: 'Prize in the Open', prior: frac(1, 3), cond: frac(0, 1), color: COL.gris }
          ],
          efecto: 'B',
          cap: 'Contribution of each hypothesis to the event “the presenter opens that door”. ' +
               'The posterior labels are 1/3, 2/3 and 0.'
        });

        return fig + manual + marcador + simHtml + bayes + bb +
          nota('<b>Why intuition fails.</b> It seems that with two doors left each one has ' +
               'probability 1/2, but that would only be true if the opened door had been chosen at random. ' +
               'The presenter always avoids the prize, so the information they provide is not symmetric.') +
          aviso('<b>A variant that clears everything up.</b> With 100 doors: you choose one (1/100 chance), ' +
                'the presenter opens 98 with goats and yours and one other remain. Switching wins with probability ' +
                '99/100. Nobody doubts it in that case, and the reasoning is exactly the same.');
      });
  };

  function resuelveRonda(extra, cambia) {
    if (!extra.ronda || extra.ronda.resuelta) return;
    var r = extra.ronda;
    var finalEleg = r.eleg;
    if (cambia) {
      for (var i = 1; i <= 3; i++) if (i !== r.eleg && i !== r.abierta) finalEleg = i;
    }
    r.finalEleg = finalEleg;
    r.gano = (finalEleg === r.premio);
    r.resuelta = true;
    r.decision = cambia ? 'cambio' : 'quedo';
    if (!extra.hist) extra.hist = { qJug: 0, qGan: 0, cJug: 0, cGan: 0 };
    if (cambia) { extra.hist.cJug++; if (r.gano) extra.hist.cGan++; }
    else { extra.hist.qJug++; if (r.gano) extra.hist.qGan++; }
  }

  /* ==================================================================
     24) actualizaCreencias — Bayes en forma de odds (4.10.6)
     ================================================================== */
  R.actualizaCreencias = function (node) {
    shell(node,
      'Updating beliefs: Bayes in odds form',
      'Bayes can be written without the common denominator by comparing two hypotheses: ' +
      KD('\\frac{P(A_1 \\mid B)}{P(A_2 \\mid B)} = \\underbrace{\\frac{P(A_1)}{P(A_2)}}_{\\text{initial reason}} \\cdot ' +
         '\\underbrace{\\frac{P(B \\mid A_1)}{P(B \\mid A_2)}}_{\\text{Bayes factor}}') +
      'Write the four probabilities as fractions or decimals; ' +
      '<code>0.01</code> and <code>1/100</code> are the same. If the two hypotheses are complementary, ' +
      'the applet also converts the final ratio into probability.',
      [
        { id: 'p1', label: 'P(A₁): initial probability of the first hypothesis', type: 'text', value: '0.01' },
        { id: 'p2', label: 'P(A₂): initial probability of the second hypothesis', type: 'text', value: '0.99' },
        { id: 'v1', label: 'P(B | A₁): probability of the data with the first hypothesis', type: 'text', value: '0.99' },
        { id: 'v2', label: 'P(B | A₂): probability of the data with the second hypothesis', type: 'text', value: '0.05' },
        { id: 'n1', label: 'Name of the first hypothesis', type: 'text', value: 'Sick' },
        { id: 'n2', label: 'Name of the second hypothesis', type: 'text', value: 'Healthy' },
        { type: 'presets', list: [
          { label: 'Medical Test: Positive',
            title: 'Initial ratio 1/99, factor 19.8, final ratio 1/5',
            apply: function (c) {
              c.p1.value = '0.01'; c.p2.value = '0.99'; c.v1.value = '0.99'; c.v2.value = '0.05';
              c.n1.value = 'Sick'; c.n2.value = 'Healthy';
            } },
          { label: 'Medical test: negative',
            title: 'The same data against sinks the ratio',
            apply: function (c) {
              c.p1.value = '0.01'; c.p2.value = '0.99'; c.v1.value = '0.01'; c.v2.value = '0.95';
              c.n1.value = 'Sick'; c.n2.value = 'Healthy';
            } },
          { label: 'Two positive tests in a row',
            title: 'The Bayes factor is applied twice',
            apply: function (c) {
              c.p1.value = '1/5'; c.p2.value = '4/5'; c.v1.value = '0.99'; c.v2.value = '0.05';
              c.n1.value = 'Sick'; c.n2.value = 'Healthy';
            } },
          { label: 'Email with the word “free”',
            title: 'Moderate Bayes Factor',
            apply: function (c) {
              c.p1.value = '0.4'; c.p2.value = '0.6'; c.v1.value = '0.6'; c.v2.value = '0.03';
              c.n1.value = 'Spam'; c.n2.value = 'Legitimate email';
            } },
          { label: 'Very rare forensic match',
            title: 'Likelihood 1 against one in a million',
            apply: function (c) {
              c.p1.value = '1/1000000'; c.p2.value = '999999/1000000'; c.v1.value = '1'; c.v2.value = '1/1000000';
              c.n1.value = 'It\'s the person'; c.n2.value = 'It\'s not the person';
            } },
          { label: 'The second factory against another',
            title: 'Direct comparison of two causes of the same effect',
            apply: function (c) {
              c.p1.value = '0.35'; c.p2.value = '0.65'; c.v1.value = '0.04'; c.v2.value = '0.0246';
              c.n1.value = 'Factory 2'; c.n2.value = 'Another factory';
            } }
        ] }
      ],
      function (v) {
        var n1 = String(v.n1 || 'Hypothesis 1').trim() || 'Hypothesis 1';
        var n2 = String(v.n2 || 'Hypothesis 2').trim() || 'Hypothesis 2';
        var p1 = leeP(v.p1, 'P(A\u2081)');
        var p2 = leeP(v.p2, 'P(A\u2082)');
        var q1 = leeP(v.v1, 'P(B | A\u2081)');
        var q2 = leeP(v.v2, 'P(B | A\u2082)');
        if (fIgual(p2, CERO))
          throw Error('The initial probability of the second hypothesis cannot be 0: ' +
                      'this is the denominator of the initial ratio. Write a value greater than 0.');
        if (fIgual(q2, CERO))
          throw Error('The likelihood P(B | A₂) cannot be 0 in odds form, because ' +
                      'the Bayes factor would become infinite. Use a small value, such as 1/1000000, ' +
                      'or go back to the classic form of Bayes.');
        if (fIgual(fSuma(fProd(p1, q1), fProd(p2, q2)), CERO))
          throw Error('With these likelihoods the data B would never occur, so you cannot condition on it.');

        var razIni = fDiv(p1, p2);
        var factor = fDiv(q1, q2);
        var razFin = fProd(razIni, factor);
        var compl = fIgual(fSuma(p1, p2), UNO);
        var post1 = fDiv(razFin, fSuma(UNO, razFin));
        var post2 = fResta(UNO, post1);

        var comp = barras({
          items: [
            { lab: 'Initial ratio', valor: Math.min(1, fVal(razIni)), txt: fracTxt(razIni) + ' = ' + nc(fVal(razIni), 5),
              color: COL.azul, nota: 'how many times more likely ' + n1 + ' than ' + n2 + ' before the data' },
            { lab: 'Final ratio', valor: Math.min(1, fVal(razFin)), txt: fracTxt(razFin) + ' = ' + nc(fVal(razFin), 5),
              color: COL.verde, nota: 'the same comparison after the data' }
          ],
          max: 1,
          cap: 'The bars have been cut off at 1 so that they can be compared; the exact values are on the labels. ' +
               'Going from one to the other is a simple multiplication by the Bayes factor.'
        });

        var bb = barrasBayes({
          causas: [
            { lab: n1, prior: p1, cond: q1, color: COL.rojo },
            { lab: n2, prior: p2, cond: q2, color: COL.azul }
          ],
          efecto: 'B',
          cap: 'Contribution of each hypothesis to the observed data. The quotient of the two contributions ' +
               'is exactly the final ratio.'
        });

        var fuerza = fVal(factor);
        var lectura = fuerza >= 10
          ? bien('<b>The data strongly supports the first hypothesis:</b> Bayes factor ' +
                 nc(fuerza, 3) + ', that is, it is about ' + nc(fuerza, 1) + ' times more expected if ' +
                 esc(n1) + ' than if ' + esc(n2) + '.')
          : (fuerza > 1.0001
            ? nota('<b>The data moderately supports the first hypothesis:</b> Bayes factor ' +
                   nc(fuerza, 3) + '. The belief moves, but without a big jump.')
            : (fuerza < 0.9999
              ? mal('<b>The data supports the second hypothesis:</b> Bayes factor ' + nc(fuerza, 4) +
                    ', less than 1, so the initial ratio is reduced.')
              : aviso('<b>Bayes factor equal to 1:</b> the data is equally expected under both ' +
                      'hypotheses, it gives no information and the ratio does not change.')));

        return comp + bb +
          resultado(fracTxt(razIni) + '  \u00b7  ' + fracTxt(factor) + '  =  ' + fracTxt(razFin),
            'Initial ratio times Bayes factor equals final ratio') +
          lectura +
          '<div class="mx-info"><b>The three pieces.</b>' +
          pasos([
            'Initial ratio: ' + KD('\\frac{P(A_1)}{P(A_2)} = \\frac{' + fracTex(p1) + '}{' + fracTex(p2) +
              '} = ' + fracFull(razIni)),
            'Bayes factor: ' + KD('\\frac{P(B \\mid A_1)}{P(B \\mid A_2)} = \\frac{' + fracTex(q1) + '}{' +
              fracTex(q2) + '} = ' + fracFull(factor)),
            'Final ratio: ' + KD('\\frac{P(A_1 \\mid B)}{P(A_2 \\mid B)} = ' + fracTex(razIni) + ' \\cdot ' +
              fracTex(factor) + ' = ' + fracFull(razFin))
          ]) + '</div>' +
          tabla(['Quantity', 'Exact value', 'Decimal value'], [
            ['Initial probability of ' + esc(n1), fracTxt(p1), nc(fVal(p1), 6)],
            ['Initial probability of ' + esc(n2), fracTxt(p2), nc(fVal(p2), 6)],
            ['Likelihood with ' + esc(n1), fracTxt(q1), nc(fVal(q1), 6)],
            ['Likelihood with ' + esc(n2), fracTxt(q2), nc(fVal(q2), 6)],
            { celdas: ['Bayes factor', fracTxt(factor), nc(fVal(factor), 6)], clase: 'ap-hi' },
            { celdas: ['Final ratio', fracTxt(razFin), nc(fVal(razFin), 6)], clase: 'ap-hi' }
          ]) +
          (compl
            ? nota('<b>From ratio to probability.</b> Since the two hypotheses are complementary, ' +
                   KD('P(A_1 \\mid B) = \\frac{\\text{final ratio}}{1 + \\text{final ratio}} = \\frac{' +
                      fracTex(razFin) + '}{1 + ' + fracTex(razFin) + '} = ' + fracFull(post1)) +
                   'and therefore ' + K('P(A_2 \\mid B) = ' + fracTex(post2) + ' = ' + S.kf(fVal(post2), 4)) +
                   '. Check that it matches the result of the classic form of Bayes.')
            : aviso('<b>Careful:</b> the two initial probabilities add up to ' + fracTxt(fSuma(p1, p2)) +
                    ', not 1, so the hypotheses are not complementary. The final ratio is still ' +
                    'useful to compare them, but it cannot be turned into a probability without ' +
                    'knowing the rest of the system.')) +
          nota('<b>Why is this form so convenient?</b> There is no need to calculate the denominator: ' + K('P(B)') + ': ' +
               'the Bayes denominator is the same for both hypotheses and cancels when dividing. ' +
               'Moreover, with several independent pieces of data you multiply the factors one after another, ' +
               'and so you see the belief being updated step by step.');
      });
  };

  /* ==================================================================
     25) mapaTema — mapa-resumen navegable del tema (cierre)
     ================================================================== */
  var MAPA = [
    { id: '4.2', tit: 'Experiments and sample space',
      preg: 'What can happen?',
      idea: 'A random experiment has several possible outcomes and we don’t know which one will come out. ' +
            'The whole of them is the sample space ' + K('E') + '.',
      form: 'E = \\{\\, \\text{all possible outcomes} \\,\\}',
      ej: 'When rolling a die, ' + K('E = \\{1,2,3,4,5,6\\}') + '.',
      col: COL.azul },
    { id: '4.3', tit: 'Events',
      preg: 'What questions can I ask?',
      idea: 'An event is a subset of ' + K('E') + '. There are elementary and compound events, ' +
            'the certain event, the impossible event and the complement.',
      form: 'A \\subset E, \\qquad A\' = E \\setminus A',
      ej: '“Rolling an even number” is ' + K('A = \\{2,4,6\\}') + ' and its complement ' + K('A\' = \\{1,3,5\\}') + '.',
      col: COL.azulOsc },
    { id: '4.4', tit: 'Operations with events',
      preg: 'How do I combine events?',
      idea: 'Union (“or”), intersection (“and”) and complement (“not”), with De Morgan’s laws as a ' +
            'translation tool.',
      form: '(A \\cup B)\' = A\' \\cap B\', \\qquad (A \\cap B)\' = A\' \\cup B\'',
      ej: '“Neither A nor B” is written ' + K('A\' \\cap B\' = (A \\cup B)\'') + '.',
      col: COL.morado },
    { id: '4.5', tit: 'Compound experiments',
      preg: 'What if there are several stages?',
      idea: 'Tree diagrams organize the stages; each branch is a path and its probability ' +
            'is the product of its branches.',
      form: 'P(\\text{path}) = \\text{product of branches}',
      ej: 'Two draws without replacement: the tree has two levels and the branches of the second change.',
      col: COL.teal },
    { id: '4.6', tit: 'Laplace\'s Rule',
      preg: 'How much is a probability worth?',
      idea: 'If all outcomes are equally likely, counting is enough. If they are not, ' +
            'we have to resort to frequencies or to a model.',
      form: 'P(A) = \\dfrac{n(A)}{n(E)}',
      ej: 'Even number on a die: ' + K('P(A) = 3/6 = 1/2') + '.',
      col: COL.verde },
    { id: '4.7', tit: 'Properties of Probability',
      preg: 'What rules does it always follow?',
      idea: 'Probability of the complement and probability of the union. With these two you can solve ' +
            'almost any single-stage exercise.',
      form: 'P(A\') = 1 - P(A), \\qquad P(A \\cup B) = P(A) + P(B) - P(A \\cap B)',
      ej: 'If ' + K('P(A) = 0.6') + ', then ' + K('P(A\') = 0.4') + '.',
      col: COL.naranja },
    { id: '4.8', tit: 'Conditional probability',
      preg: 'How does it change when I get information?',
      idea: 'To condition is to reduce the sample space to the event that we already know has occurred. ' +
            'This gives the product rule and the definition of independence.',
      form: 'P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}, \\qquad P(A \\cap B) = P(B) \\cdot P(A \\mid B)',
      ej: 'In a class, knowing that the chosen person wears glasses changes the probability that they study music.',
      col: COL.rojo },
    { id: '4.9', tit: 'Total probability',
      preg: 'How do I join several paths?',
      idea: 'With a complete system of events, the probability of an effect is the weighted sum ' +
            'contributions from all causes.',
      form: 'P(B) = \\sum_{i} P(A_i) \\cdot P(B \\mid A_i)',
      ej: 'Three factories with different production percentages and defective parts.',
      col: COL.azul },
    { id: '4.10', tit: 'Bayes\' theorem',
      preg: 'And the other way round: which cause produced it?',
      idea: 'Bayes reverses the conditioning: it goes from ' + K('P(B \\mid A_i)') + ' to ' +
            K('P(A_i \\mid B)') + ' dividing the contribution of a cause by the total probability.',
      form: 'P(A_i \\mid B) = \\dfrac{P(A_i) \\cdot P(B \\mid A_i)}{\\sum_{j} P(A_j) \\cdot P(B \\mid A_j)}',
      ej: 'A positive medical test with rare disease: the likelihood of being sick remains low.',
      col: COL.morado }
  ];

  function dibujaMapa(sel) {
    var W = 1000, H = 430, body = '';
    var bw = 280, bh = 96;
    for (var i = 0; i < MAPA.length; i++) {
      var f = Math.floor(i / 3), c = i % 3;
      var x = 40 + c * 310, y = 30 + f * 132;
      var act = (i === sel);
      body += S.rect(x, y, bw, bh, act ? MAPA[i].col : '#f4f7f9', act ? MAPA[i].col : COL.marco,
        { r: 12, sw: act ? 4 : 2, op: act ? 0.18 : 1 });
      if (act) body += S.rect(x, y, bw, bh, 'none', MAPA[i].col, { r: 12, sw: 4 });
      body += S.txt(x + bw / 2, y + 34, 'Section ' + MAPA[i].id,
        { size: 19, weight: 700, fill: act ? MAPA[i].col : COL.gris });
      var pal = MAPA[i].tit.split(' ');
      var l1 = '', l2 = '';
      for (var k = 0; k < pal.length; k++) {
        if ((l1 + ' ' + pal[k]).length <= 24 && !l2) l1 = l1 ? l1 + ' ' + pal[k] : pal[k];
        else l2 = l2 ? l2 + ' ' + pal[k] : pal[k];
      }
      body += S.txt(x + bw / 2, y + 60, esc(l1), { size: 18, weight: 600, fill: COL.texto });
      if (l2) body += S.txt(x + bw / 2, y + 82, esc(l2), { size: 18, weight: 600, fill: COL.texto });
      if (c < 2) body += S.path('M ' + (x + bw) + ' ' + (y + bh / 2) + ' L ' + (x + bw + 28) + ' ' + (y + bh / 2),
        COL.eje, 2.4);
      else if (i < MAPA.length - 1)
        body += S.path('M ' + (x + bw / 2) + ' ' + (y + bh) + ' L ' + (x + bw / 2) + ' ' + (y + bh + 20) +
          ' L ' + (40 + bw / 2) + ' ' + (y + bh + 20) + ' L ' + (40 + bw / 2) + ' ' + (y + 132),
          COL.guia, 2.4, 'none', '7 6');
    }
    return S.svgWrap(body, W, H, 'Map of the probability theme',
      'Topic path: from the possible results to Bayes’s inverse question. ' +
      'The featured block is the one you are querying.');
  }

  R.mapaTema = function (node) {
    shell(node,
      'Summary map of the topic',
      'The whole topic in a single outline: each section answers <b>one</b> question and contributes ' +
      '<b>one</b> tool. Choose a section with the selector, for example <code>4.8</code>, ' +
      'to see its question, its key idea, its formula and an example; the presets take you to the ' +
      'four formulas you must know by heart for the exam.',
      [
        { id: 'ap', label: 'Part of the topic', type: 'select', value: '6', options: MAPA.map(function (m, i) {
          return { value: String(i), label: m.id + ' \u00b7 ' + m.tit };
        }) },
        { id: 'todo', label: 'See also the full summary in table', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Formula 1: Laplace\'s rule',
            title: 'P(A) = n(A)/n(E)',
            apply: function (c) { c.ap.value = '4'; c.todo.checked = false; } },
          { label: 'Formula 2: Opposite event and union',
            title: 'P(A\u2032) = 1 \u2212 P(A)',
            apply: function (c) { c.ap.value = '5'; c.todo.checked = false; } },
          { label: 'Formula 3: Conditional probability',
            title: 'P(A | B) = P(A \u2229 B) / P(B)',
            apply: function (c) { c.ap.value = '6'; c.todo.checked = false; } },
          { label: 'Formula 4: Total Probability and Bayes',
            title: 'The two formulas at the end of the topic',
            apply: function (c) { c.ap.value = '8'; c.todo.checked = false; } },
          { label: 'Complete review of the topic',
            apply: function (c) { c.ap.value = '0'; c.todo.checked = true; } },
          { label: 'Only part of this second half',
            apply: function (c) { c.ap.value = '7'; c.todo.checked = true; } }
        ] }
      ],
      function (v) {
        var i = entero(v.ap, 0, MAPA.length - 1, 'The paragraph');
        var m = MAPA[i];
        var tablaTodo = v.todo
          ? tabla(['Section', 'Question it answers', 'Tool'], MAPA.map(function (x, k) {
            return { celdas: [x.id + ' \u00b7 ' + esc(x.tit), esc(x.preg), K(x.form)],
              clase: k === i ? 'ap-hi' : '' };
          }))
          : '';

        return dibujaMapa(i) +
          tarjeta('Section ' + m.id + ' \u00b7 ' + esc(m.tit),
            '<p><b>Question it answers:</b> ' + esc(m.preg) + '</p>' +
            '<p>' + m.idea + '</p>' + KD(m.form) +
            '<p><b>Example:</b> ' + m.ej + '</p>') +
          kvs([
            ['Section', m.id],
            ['Previous', i > 0 ? MAPA[i - 1].id + ' \u00b7 ' + esc(MAPA[i - 1].tit) : 'this is the first one'],
            ['Next', i < MAPA.length - 1 ? MAPA[i + 1].id + ' \u00b7 ' + esc(MAPA[i + 1].tit) : 'it is the last one']
          ]) +
          tablaTodo +
          '<div class="mx-info"><b>The four formulas you must memorise.</b>' +
          pasos([
            'Laplace’s rule, only with equally likely outcomes: ' + K('P(A) = \\dfrac{n(A)}{n(E)}'),
            'Complementary event, the shortcut for “at least one”: ' + K('P(A\') = 1 - P(A)'),
            'Union of two events, without counting the intersection twice: ' +
              K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'),
            'Product rule, the gateway to conditional probability: ' + K('P(A \\cap B) = P(A) \\cdot P(B \\mid A)')
          ]) +
          'With these four and a well-drawn tree the vast majority of problems are solved ' +
          'of the subject. Total Probability and Bayes are reading the tree back and forth.</div>' +
          nota('<b>The thread of the topic in one sentence.</b> First we describe what can happen (' +
               K('E') + ' and events), then we learn to measure it (Laplace and properties), ' +
               'then to correct the measure when new information arrives (conditional), ' +
               'then to add up paths (total probability) and finally to go through them backwards (Bayes).') +
          aviso('<b>Self-check questions.</b> Could you say, without looking, what distinguishes ' +
                'mutually exclusive events from independent events? Why ' + K('P(A \\mid B)') +
                ' and ' + K('P(B \\mid A)') + ' are they different? What three conditions does a complete ' +
                'system of events satisfy? If you hesitate on any, go back to the corresponding section of the map.');
      });
  };

  S.extraD = true;
})();
