/* =====================================================================
   est4-applets-c.js · Tema 4 Probabilidad (parte 2) · 2.º Bachillerato
   Módulo C — La regla de Laplace y las propiedades de la probabilidad
              (apartados 4.6 y 4.7)

   Depende de window.EST4 (est4-applets.js), que aporta el armazón de
   applet, las fracciones exactas, la combinatoria con BigInt, los
   diagramas de Venn por regiones, el árbol ponderado, las tablas de
   contingencia, las barras y el pictograma.

   Applets registrados aquí (20):
     equiprobable · laplace · urnaTresColores · barajaLaplace ·
     ambiguedad · quiniela · primitiva · dosEtapas · dadoCargado ·
     quinielaAsimetrica · frecuentista · razonInsuficiente ·
     rango · sumaElementales · alMenos · sumaIncompatibles ·
     sumaGeneral · cuatroRegiones · haciaAtras · consecuencias

   Toda probabilidad se calcula con fracciones exactas del núcleo y todo
   recuento grande con BigInt: 3^14 y C(49,6) salen al dígito.

   JavaScript plano (ES5), SVG propio, sin CDN ni dependencias externas.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST4;
  if (!S) { return; }
  var R = S.registry;

  /* atajos del núcleo */
  var K = S.K, KD = S.KD, esc = S.esc, nc = S.nc, kf = S.kf, pct = S.pct;
  var frac = S.frac, fSuma = S.fSuma, fResta = S.fResta, fProd = S.fProd,
      fDiv = S.fDiv, fVal = S.fVal, fIgual = S.fIgual,
      fracTex = S.fracTex, fracTxt = S.fracTxt, fracFull = S.fracFull,
      leeProb = S.leeProb, decFrac = S.decFrac;
  var U = S.U, I = S.I, D = S.D, Co = S.Co, ordena = S.ordena,
      setTex = S.setTex, setTxt = S.setTxt, igual = S.igual, subset = S.subset;
  var shell = S.shell, tabla = S.tabla, kvs = S.kvs, contingencia = S.contingencia;
  var nota = S.nota, aviso = S.aviso, bien = S.bien, mal = S.mal,
      tarjeta = S.tarjeta, insignia = S.insignia, resultado = S.resultado,
      fichas = S.fichas;
  var venn = S.venn, arbol = S.arbol, barras = S.barras,
      pictograma = S.pictograma, leyenda = S.leyenda;
  var svgWrap = S.svgWrap, txt = S.txt, line = S.line, rect = S.rect, circle = S.circle;
  var entero = S.entero, numero = S.numero, lista = S.lista, COL = S.COL;
  var C = S.C, V = S.V, VR = S.VR, bigTxt = S.bigTxt, rng = S.rng;

  /* ==================================================================
     0 · utilidades comunes del módulo
     ================================================================== */

  /* Lista numerada de pasos (el guion de tres pasos de Laplace vive aquí) */
  function pasos(items) {
    var h = '<ol class="ap-pasos">';
    items.forEach(function (t) { h += '<li>' + t + '</li>'; });
    return h + '</ol>';
  }

  /* Escritura de una probabilidad dentro de KaTeX: decimal exacto cuando
     el denominador lo permite (0,28 se lee mejor que 7/25) y fracción en
     los demás casos (1/3 nunca debe salir como 0,3333). */
  function pTex(f) {
    if (f.d === 1) return String(f.n);
    if (10000 % f.d === 0) return kf(fVal(f), 4);
    return fracTex(f);
  }
  function pTxt(f) {
    if (f.d === 1) return String(f.n);
    if (10000 % f.d === 0) return nc(fVal(f), 4);
    return fracTxt(f);
  }

  /* Decimal en notación fija: para probabilidades diminutas (1/4782969),
     String() daría 2.1e-7, que en clase no se puede leer. */
  function fija(x, d) { return Number(x).toFixed(d).replace('.', ','); }
  function fijaTex(x, d) { return Number(x).toFixed(d).replace('.', '{,}'); }

  /* Probabilidad escrita por el alumno, con mensaje pedagógico propio. */
  function leeP(t, nombre) {
    return leeProb(t, nombre);
  }

  /* Igual que leeProb, pero SIN exigir que el valor esté entre 0 y 1:
     el applet del rango necesita poder leer 1,4 o -0,2 para explicar
     por qué son imposibles. */
  function leeLibre(t, nombre) {
    var s = String(t == null ? '' : t).trim().replace(/\s/g, '');
    if (!s) throw Error((nombre || 'The Value') + ' it is empty. Write for example 0.25 or 1/4.');
    var porc = /%$/.test(s);
    if (porc) s = s.slice(0, -1);
    s = s.replace(',', '.');
    var m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    var f;
    if (m) {
      if (Number(m[2]) === 0) throw Error('You cannot divide by 0: check the number of possible cases.');
      f = fDiv(decFrac(Number(m[1])), decFrac(Number(m[2])));
    } else {
      if (!/^-?\d+(\.\d+)?$/.test(s))
        throw Error((nombre || 'The Value') + ' not understood. Valid formats: 0.25 · 1/4 · 25%');
      f = decFrac(Number(s));
    }
    if (porc) f = fProd(f, frac(1, 100));
    return f;
  }

  /* Pares «etiqueta: valor» separados por comas, punto y coma o saltos de
     línea. El valor puede faltar (entonces vale null) o ser «?». */
  function leePares(t, nombre, tope, ejemplo) {
    var s = String(t == null ? '' : t).trim().replace(/^\{|\}$/g, '').trim();
    if (!s) throw Error('Missing ' + (nombre || 'the List') + '. For example: ' + (ejemplo || 'red:3, blue:5'));
    var brutos = s.split(/[,;\n]+/).filter(function (x) { return String(x).trim() !== ''; });
    /* Un decimal escrito con coma (0,3) se ha partido en dos: se vuelve a pegar. */
    var trozos = [];
    brutos.forEach(function (x) {
      if (x.indexOf(':') < 0 && trozos.length) trozos[trozos.length - 1] += ',' + x;
      else trozos.push(x);
    });
    if (trozos.length < 2)
      throw Error((nombre || 'The list') + ' you need at least two elements separated by commas. Example: ' + (ejemplo || 'red:3, blue:5'));
    if (trozos.length > (tope || 12))
      throw Error((nombre || 'The list') + ' cannot pass from ' + (tope || 12) + ' elements in this applet.');
    return trozos.map(function (tr, i) {
      var p = String(tr).split(':');
      var lab = String(p[0]).trim();
      var val = p.length > 1 ? String(p[1]).trim() : null;
      if (!lab) throw Error('The element ' + (i + 1) + ' of ' + (nombre || 'the List') + ' it has no name. Type name:value, for example ' + (ejemplo || 'roja:3') + '.');
      return { lab: lab, val: val };
    });
  }

  /* Figura del cociente de Laplace: casillas para los casos posibles, en
     color las favorables. Es la imagen mental del apartado 4.6.2:
     «qué fracción del espacio muestral ocupa el suceso». */
  function figFraccion(fav, pos, cap) {
    if (pos <= 0) throw Error('The number of possible cases should be greater than 0.');
    if (pos <= 120) {
      var cols = pos <= 12 ? pos : (pos <= 24 ? 12 : (pos <= 60 ? 20 : 30));
      return pictograma({
        grupos: [
          { lab: 'Favourable cases', n: fav, color: COL.azul },
          { lab: 'Unfavourable cases', n: Math.max(0, pos - fav), color: COL.guia }
        ],
        cols: cols,
        cap: cap,
        label: 'Favourable cases on possible cases'
      });
    }
    return barras({
      items: [
        { lab: 'Favorable', valor: fav / pos, txt: nc(100 * fav / pos, 3) + ' %', nota: bigTxt(BigInt(fav)) + ' of ' + bigTxt(BigInt(pos)) },
        { lab: 'Unfavourable', valor: (pos - fav) / pos, txt: nc(100 * (pos - fav) / pos, 3) + ' %' }
      ],
      max: 1, cap: cap, label: 'Proportion of favourable cases'
    });
  }

  /* Escala 0-1 con marcas: la recta donde vive toda probabilidad. */
  function escalaProb(marcas, cap) {
    var W = 1000, H = 286, x0 = 90, x1 = 910, y = 126;
    var body = rect(20, 20, W - 40, H - 40, '#ffffff', COL.marco, { r: 12, sw: 1.6 });
    body += rect(x0, y - 16, x1 - x0, 32, '#f1f5f7', COL.guia, { r: 8, sw: 1.4 });
    var refs = [[0, '0'], [0.25, '0,25'], [0.5, '0,5'], [0.75, '0,75'], [1, '1']];
    refs.forEach(function (r) {
      var x = x0 + (x1 - x0) * r[0];
      body += line(x, y - 22, x, y + 22, COL.guia, 1.6);
      body += txt(x, y + 48, r[1], { size: 18, weight: 600, fill: COL.gris });
    });
    body += txt(x0, y - 40, 'imposible', { size: 17, weight: 600, fill: COL.gris, anchor: 'start' });
    body += txt(x1, y - 40, 'seguro', { size: 17, weight: 600, fill: COL.gris, anchor: 'end' });
    (marcas || []).forEach(function (m, i) {
      var v = Number(m.v);
      var dentro = v >= 0 && v <= 1;
      var x = x0 + (x1 - x0) * Math.max(-0.08, Math.min(1.08, v));
      var col = m.color || (dentro ? COL.azul : COL.rojo);
      var dy = i % 2 ? 86 : -74;
      body += line(x, y, x, y + (dy > 0 ? 26 : -26), col, 2.6);
      body += circle(x, y, 11, col, '#ffffff', 2.4);
      body += txt(x, y + dy + (dy > 0 ? 10 : 0), esc(m.lab), { size: 19, weight: 700, fill: col });
      if (!dentro) body += txt(x, y + dy + (dy > 0 ? 32 : 22), 'out of scale', { size: 16, weight: 600, fill: COL.rojo });
    });
    return svgWrap(body, W, H, 'Probability scale from 0 to 1', cap);
  }

  /* Tabla 2x2 de las cuatro regiones, con marginales y total 1.
     Se construyen las columnas y la fila de totales a mano para que las
     celdas puedan ser fracciones exactas y aun así cuadren. */
  function tabla4(pAB, pAnB, pnAB, pnAnB, opts) {
    opts = opts || {};
    var nA = opts.nA || 'A', nB = opts.nB || 'B';
    var pA = fSuma(pAB, pAnB), pnA = fSuma(pnAB, pnAnB);
    var pB = fSuma(pAB, pnAB), pnB = fSuma(pAnB, pnAnB);
    return contingencia({
      cols: [K(nB), K('\\overline{' + nB + '}'), '<b>Total</b>'],
      filas: [
        { lab: K(nA), celdas: [K(pTex(pAB)), K(pTex(pAnB)), '<b>' + K(pTex(pA)) + '</b>'] },
        { lab: K('\\overline{' + nA + '}'), celdas: [K(pTex(pnAB)), K(pTex(pnAnB)), '<b>' + K(pTex(pnA)) + '</b>'] },
        { lab: '<b>Total</b>', celdas: ['<b>' + K(pTex(pB)) + '</b>', '<b>' + K(pTex(pnB)) + '</b>', '<b>' + K(pTex(fSuma(pB, pnB))) + '</b>'] }
      ],
      totales: false, tex: true,
      capC: opts.capC || 'Table of the four regions: the four inner squares add up to 1',
      capF: opts.capF || '',
      cap: opts.cap
    });
  }

  /* Comprobación de que tres datos de probabilidad son compatibles */
  function coherente(pA, pB, pI) {
    if (fVal(pI) > fVal(pA) + 1e-12)
      throw Error('Impossible: $P(A \\cap B)$ = ' + pTxt(pI) + ' it cannot be greater than $P(A)$ = ' + pTxt(pA) +
                  '$A \\cap B$ is within $A$.');
    if (fVal(pI) > fVal(pB) + 1e-12)
      throw Error('Impossible: $P(A \\cap B)$ = ' + pTxt(pI) + ' it cannot be greater than $P(B)$ = ' + pTxt(pB) +
                  '$A \\cap B$ is within $B$.');
    var un = fResta(fSuma(pA, pB), pI);
    if (fVal(un) > 1 + 1e-12)
      throw Error('Impossible: with this data $P(A \\cup B)$ = ' + pTxt(un) + ' > 1. ' +
                  'Upload $P(A \\cap B)$ or low $P(A)$ and $P(B)$: two events can occupy nothing but everything $E$.');
    return un;
  }

  /* Instrucción de formato reutilizada */
  var FORMATO_P =
    'Probabilities can be written in three equivalent ways: ' +
    'decimal with comma <code>0.25</code>, fraction <code>1/4</code> or percentage <code>25%</code>.';

  /* ==================================================================
     1) equiprobable — detector de equiprobabilidad (4.6.1)
     ================================================================== */
  R.equiprobable = function (node) {
    shell(node,
      'Equipability detector',
      'An experiment is <b>regular</b> when all of its elementary events are <b>equilibrium</b>. ' +
      'Write the results with the "physical weight" that gives them the symmetry of the artifact, separated by commas and ' +
      'with two dots: <code>red:3, blue:5, green:1</code>. If there is no symmetry that tells you the weight, ' +
      'write a question: <code>point up:?, point down:?</code>. ' +
      'The applet decides whether you can apply the Laplace rule or not.',
      [
        { id: 'pesos', label: 'Results and your physical weight', type: 'text',
          value: '1:1, 2:1, 3:1, 4:1, 5:1, 6:1',
          placeholder: '1:1, 2:1, 3:1 · red:3, blue:5, green:1 · point up:?' },
        { id: 'sim', label: 'Is there a physical symmetry that guarantees those weights?', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Uncalled Dice', title: 'Six faces geometrically indistinguishable',
            apply: function (c) { c.pesos.value = '1:1, 2:1, 3:1, 4:1, 5:1, 6:1'; c.sim.checked = true; } },
          { label: 'Balanced currency',
            apply: function (c) { c.pesos.value = 'face:1, cross:1'; c.sim.checked = true; } },
          { label: 'Urn: 3 red, 5 blue, 1 green',
            apply: function (c) { c.pesos.value = 'red:3, blue:5, green:1'; c.sim.checked = true; } },
          { label: '3-2-1 quiniel dice',
            apply: function (c) { c.pesos.value = '1:3, X:2, 2:1'; c.sim.checked = true; } },
          { label: 'Given charged proportional to the value',
            apply: function (c) { c.pesos.value = '1:1, 2:2, 3:3, 4:4, 5:5, 6:6'; c.sim.checked = true; } },
          { label: 'Bracket: no symmetry',
            apply: function (c) { c.pesos.value = 'tip up:?, tip down:?'; c.sim.checked = false; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.pesos, 'the list of results', 12, '1:1, 2:1, 3:1');
        var hayIncognita = false, i;
        var pesos = pares.map(function (p) {
          if (p.val === null || p.val === '?' || p.val === '') { hayIncognita = true; return null; }
          var x = numero(p.val, 0, 1000000, 'The weight of "' + p.lab + '»');
          return decFrac(x);
        });

        var filasNombres = pares.map(function (p) { return p.lab; });
        var repetido = '';
        for (i = 0; i < filasNombres.length; i++) {
          if (filasNombres.indexOf(filasNombres[i]) !== i) repetido = filasNombres[i];
        }
        if (repetido)
          throw Error('The result »' + repetido + '“It appears twice. In the sample space each result ' +
                      'is written only once: if there are three faces marked with 1, that\'s a weight 3, not three results.');

        if (hayIncognita) {
          return aviso('<b>Step 1 Failed: No recognizable symmetry.</b> You have left undetermined weights, ' +
                       'so you don’t know if the results are fair. ' +
                       'Laplace\'s rule <b> cannot be applied</b>.') +
            tabla(['Result', 'Physical weight', 'Probability'],
              pares.map(function (p) { return [esc(p.lab), '?', K('\\text{unknown}')]; })) +
            '<div class="mx-info"><b>So what do you do?</b>' +
            pasos([
              'Repeat the experiment many times and note the relative frequency ' + K('n_A / N') + '.',
              'By the law of large numbers, that frequency comes close to probability: ' +
                KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N}'),
              'The value thus obtained is called probability <b>a posteriori</b>, versus the priori <b>a</b> ' +
                'which is calculated with Laplace, combinatorics or trees.'
            ]) + '</div>' +
            nota('<b>Classical examples without symmetry:</b> throw a pin and see if it falls with the tip towards ' +
                 'up, ask someone if they like football, or take a grain from a sack where there is ' +
                 'barley and wheat mixed. The shape of the pin favors a falling position, and the ' +
                 'answers or the mix we know nothing in advance.');
        }

        var total = pesos.reduce(function (a, p) { return fSuma(a, p); }, frac(0, 1));
        if (fVal(total) <= 0)
          throw Error('The sum of the weights is 0. At least one result has to have positive weight.');
        var probs = pesos.map(function (p) { return fDiv(p, total); });
        var eq = true;
        for (i = 1; i < probs.length; i++) if (!fIgual(probs[i], probs[0])) eq = false;

        var filas = pares.map(function (p, j) {
          return { celdas: [esc(p.lab), pTxt(pesos[j]), K(fracTex(probs[j])), K(kf(fVal(probs[j]), 4))],
                   clase: (!eq && fIgual(probs[j], probs[0])) ? '' : '' };
        });
        var fig = barras({
          items: pares.map(function (p, j) {
            return { lab: p.lab, valor: fVal(probs[j]), txt: fracTxt(probs[j]),
                     nota: 'weight ' + pTxt(pesos[j]) + ' of ' + pTxt(total) };
          }),
          max: Math.max.apply(null, probs.map(fVal)),
          cap: eq ? 'All bars measure the same: the experiment is <b>regular</b>.'
                  : 'Bars measure differently: there are more likely results than others.',
          label: 'Probability of each outcome'
        });

        var veredicto = eq
          ? bien('<b>Regular experiment.</b> The ' + probs.length + ' elementary events are equiprobable, ' +
                 'each with probability ' + K(fracTex(probs[0])) + '. ' + insignia('Laplace', 'si') +
                 ' You can count favorable cases among possible cases.')
          : mal('<b>Non-regular experiment.</b> Elementary events do not have the same probability ' +
                'so <b>counting cases would give a false result </b>. ' + insignia('Laplace Inapplicable', 'no') +
                ' If you applied the rule you would say that every result is worth ' + K(fracTex(frac(1, probs.length))) +
                'And you see in the table that it\'s not true.');

        var rescate = eq ? '' :
          nota('<b>Universal rescue maneuver.</b> When the results that interest you are not ' +
               'equivalent, look for a sample space <b>finest</b> where they are, and then they will come together. ' +
               'Here the fine space is the ' + pTxt(total) + ' and the weights are great, and they are great ' +
               'and the probabilities of the table are precisely the result of grouping.');

        return fig +
          tabla(['Result', 'Weight', 'Probability', 'Value'], filas) +
          veredicto +
          '<div class="mx-info"><b>Mandatory verification.</b> The sum of the probabilities of all ' +
          'elementary events must be 1: ' +
          KD(probs.map(function (p) { return fracTex(p); }).join(' + ') + ' = ' +
             fracTex(probs.reduce(function (a, p) { return fSuma(a, p); }, frac(0, 1)))) + '</div>' +
          rescate +
          (v.sim ? '' : aviso('You have marked that <b>no</b> there is physical symmetry that guarantees these weights. ' +
                              'So the numbers you have written are a hypothesis of yours, not a fact: ' +
                              'the key word of the paragraph is <b>physical symmetry</b>, and without it the weights ' +
                              'they need to be measured by experimenting.')) +
          nota('<b>The distinction to be mastered.</b> "Experiment is regular" and "the events that ' +
               '“They’re different” are different things. In a class of 30 students of which 18 are ' +
               'for girls, choosing a random delegate <b>yes</b> is regular (all 30 have the same probability), and without ' +
               'however, the “girl” and “boy” events are not equiprobable: ' +
               K('P(\\text{boy}) = ' + fracFull(frac(12, 30))) + '.');
      });
  };

  /* ==================================================================
     2) laplace — la regla de Laplace paso a paso (4.6.2)
     ================================================================== */
  R.laplace = function (node) {
    shell(node,
      'Laplace\'s rule step by step',
      'The rule says ' + K('P(A) = \\dfrac{n(A)}{n(E)} = \\dfrac{|A|}{|E|}') + ', but only <b>if the ' +
      'the experiment is regular</b>. It works in two ways: in the <b>list</b> mode you write the results ' +
      'separated by spaces or commas (<code>1 2 3 4 5 6</code> and event <code>2 3 5</code>); in the ' +
      '<b>counts</b> you write directly how many favorable and possible cases there are. ' +
      'Uncheck the box in Step 1 to see what happens when the experiment is not regular.',
      [
        { id: 'modo', label: 'Working mode', type: 'select', value: 'lista', options: [
          { value: 'lista', label: 'List: I write E and A result to result' },
          { value: 'num', label: 'Recuentos: escribo |A| y |E|' }
        ] },
        { id: 'E', label: 'Sample space E (ready mode)', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A (ready mode)', type: 'text', value: '2 3 5' },
        { id: 'fav', label: 'Casos favorables |A| (modo recuentos)', type: 'number', value: 12, min: 0, max: 100000 },
        { id: 'pos', label: 'Casos posibles |E| (modo recuentos)', type: 'number', value: 30, min: 1, max: 100000 },
        { id: 'reg', label: 'Step 1: The experiment is regular', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Given: prime number', title: 'A = {2, 3, 5}',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '2 3 5'; c.reg.checked = true; } },
          { label: 'Dice: Multiple of 3',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '3 6'; c.reg.checked = true; } },
          { label: 'Since: other than 4',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 5 6'; c.reg.checked = true; } },
          { label: 'Urn: 3 red, 5 blue, 1 green',
            apply: function (c) {
              c.modo.value = 'lista';
              c.E.value = 'R1 R2 R3 A1 A2 A3 A4 A5 V1'; c.A.value = 'R1 R2 R3'; c.reg.checked = true;
            } },
          { label: 'Urn of 5: white ball',
            apply: function (c) {
              c.modo.value = 'lista';
              c.E.value = 'B1 B2 B3 N4 N5'; c.A.value = 'B1 B2 B3'; c.reg.checked = true;
            } },
          { label: 'Class of 30 with 18 girls: out guy',
            apply: function (c) { c.modo.value = 'num'; c.fav.value = 12; c.pos.value = 30; c.reg.checked = true; } }
        ] }
      ],
      function (v) {
        var lista_ = v.modo === 'lista';
        var E = [], A = [], fav, pos;
        if (lista_) {
          E = S.conjunto(v.E, 24, 'The sample space E');
          if (E.length < 2)
            throw Error('The sample space needs at least 2 results. Write for example: 1 2 3 4 5 6');
          A = S.conjunto(v.A, 24, 'The Event A');
          A.forEach(function (x) {
            if (E.indexOf(x) < 0)
              throw Error('The result ' + x + ' the event A is not in E = ' + setTxt(E, E) +
                          '. An event can only contain results from the sample space.');
          });
          A = ordena(A, E);
          fav = A.length; pos = E.length;
        } else {
          pos = entero(v.pos, 1, 100000, 'The number of possible cases |E|');
          fav = entero(v.fav, 0, 100000, 'The number of favourable cases |A|');
          if (fav > pos)
            throw Error('There can be no more favorable cases (' + fav + 'What is possible (' + pos + '): ' +
                        'A is always inside E, so the probability never exceeds 1.');
        }
        var p = frac(fav, pos);

        var cabecera = v.reg
          ? bien('<b>Step 1 Passed.</b> The experiment is regular: ' + pos + ' elementary events are ' +
                 'likely, each with probability ' + K(fracTex(frac(1, pos))) + '. ' +
                 'Now it can be counted.')
          : mal('<b>Step 1 failed.</b> If the experiment is not regular, Laplace\'s rule <b> does not apply</b>: ' +
                'the number below would be wrong. Elementary events would have different "sizes" and ' +
                'the fraction of cases would cease to measure probability.');

        var guion = pasos([
          '<b>Check that the experiment is regular.</b> ' +
            (v.reg ? 'Fact: There is symmetry and all results weigh the same.'
                   : 'It is not fulfilled, and therefore we should look for another way (relative frequencies or a finer space).'),
          '<b>Count.</b> Possible cases ' + K('|E| = ' + pos) + ' and favourable cases ' + K('|A| = ' + fav) +
            (lista_ ? ', reading the sets directly ' + K('E = ' + setTex(E, E)) + ' and ' +
                      K('A = ' + setTex(A, E)) + '.' : 'As you have counted them.'),
          '<b>Apply the formula</b> and give the result on all three scales: ' +
            KD('P(A) = \\dfrac{|A|}{|E|} = \\dfrac{' + fav + '}{' + pos + '} = ' + fracFull(p))
        ]);

        var fig = figFraccion(fav, pos,
          'Each box is an elementary event. The probability is the <b>fraction of Sample Space</b> ' +
          'what occupies the event: ' + K(fracTex(p)) + '.');

        var complementario = fResta(frac(1, 1), p);
        var tab = tabla(['Concept', 'Symbol', 'Value'], [
          ['Possible cases', K('|E| = n(E)'), String(pos)],
          ['Favourable cases', K('|A| = n(A)'), String(fav)],
          { celdas: ['Probability of A', K('P(A)'), K(fracTex(p) + ' = ' + kf(fVal(p), 4) + ' = ' + kf(100 * fVal(p), 2) + '\\,\\%')], clase: 'ap-hi' },
          ['Unfavourable cases', K('|\\overline{A}|'), String(pos - fav)],
          ['Probability of Opposite', K('P(\\overline{A})'), K(fracTex(complementario))]
        ]);

        return cabecera + fig + tab +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(A), the fraction of E that occupies the event') +
          '<div class="mx-info"><b>The three-step script.</b>' + guion + '</div>' +
          (lista_ && A.length === 0
            ? nota('You have written the event <b>impossible</b> ' + K('A = \\varnothing') + ', and for that ' +
                   K('P(A) = 0') + '. It is the lower end of the scale.')
            : '') +
          (lista_ && A.length === E.length
            ? nota('You have written the event <b>secure</b> ' + K('A = E') + ', and for that ' + K('P(A) = 1') + '. ' +
                   'It is the top end of the scale.')
            : '') +
          nota('<b>The right mental picture.</b> Probability measures what fraction of the sample space occupies ' +
               'event. If the elementary events are not all the same “size,” the fraction ceases to have the same size ' +
               'this is why Step 1 is not a formalism, it is the condition that gives validity to everything else.') +
          aviso('<b>The most frequent mistake.</b> Skip Step 1. Before writing the fraction, ' +
                'always ask yourself: is there a physical symmetry that guarantees that all results are correct? ' +
                'just as likely?');
      });
  };

  /* ==================================================================
     3) urnaTresColores — urna de tres colores (4.6.2.1 y 4.6.2.2)
     ================================================================== */
  R.urnaTresColores = function (node) {
    shell(node,
      'Urn of three colors',
      'Change the number of balls in each color with the sliders and choose which color you want to calculate the ' +
      'probability. The applet counts the balls, applies Laplace and checks that the three probabilities add up to 1. ' +
      'The two scenarios of the paper are <code>3 red, 5 blue, 1 green</code> and ' +
      '<code>2 red, 5 blue, 3 green</code>.',
      [
        { id: 'r', label: 'Red balls', type: 'range', min: 0, max: 12, step: 1, value: 3 },
        { id: 'a', label: 'Blue Balls', type: 'range', min: 0, max: 12, step: 1, value: 5 },
        { id: 've', label: 'Green balls', type: 'range', min: 0, max: 12, step: 1, value: 1 },
        { id: 'col', label: 'Favorable color', type: 'select', value: 'r', options: [
          { value: 'r', label: 'Red' },
          { value: 'a', label: 'Blue' },
          { value: 've', label: 'Green' },
          { value: 'nr', label: 'Non-red (counter event)' }
        ] },
        { type: 'presets', list: [
          { label: '3 red, 5 blue, 1 green: P(red)',
            apply: function (c) { c.r.value = 3; c.a.value = 5; c.ve.value = 1; c.col.value = 'r'; } },
          { label: '2 red, 5 blue, 3 green: P(green)',
            apply: function (c) { c.r.value = 2; c.a.value = 5; c.ve.value = 3; c.col.value = 've'; } },
          { label: 'Balanced Urn 4-4-4',
            apply: function (c) { c.r.value = 4; c.a.value = 4; c.ve.value = 4; c.col.value = 'r'; } },
          { label: 'Only blues: sure event',
            apply: function (c) { c.r.value = 0; c.a.value = 7; c.ve.value = 0; c.col.value = 'a'; } },
          { label: 'Without greens: impossible event',
            apply: function (c) { c.r.value = 4; c.a.value = 6; c.ve.value = 0; c.col.value = 've'; } },
          { label: 'P(not red) with 3-5-1',
            apply: function (c) { c.r.value = 3; c.a.value = 5; c.ve.value = 1; c.col.value = 'nr'; } }
        ] }
      ],
      function (v) {
        var r = entero(v.r, 0, 12, 'The number of red balls');
        var a = entero(v.a, 0, 12, 'The number of blue balls');
        var ve = entero(v.ve, 0, 12, 'The number of green balls');
        var tot = r + a + ve;
        if (tot < 1) throw Error('The urn is empty: put at least one ball to be able to extract.');

        var pR = frac(r, tot), pA = frac(a, tot), pV = frac(ve, tot);
        var elegido = { r: { p: pR, n: r, lab: 'roja', tex: 'R' },
                        a: { p: pA, n: a, lab: 'azul', tex: 'A' },
                        've': { p: pV, n: ve, lab: 'verde', tex: 'V' },
                        nr: { p: fResta(frac(1, 1), pR), n: tot - r, lab: 'not red', tex: '\\overline{R}' } }[v.col];

        var fig = pictograma({
          grupos: [
            { lab: 'Rojas', n: r, color: COL.rojo },
            { lab: 'Azules', n: a, color: COL.azul },
            { lab: 'Greens', n: ve, color: COL.verde }
          ],
          cols: tot <= 12 ? Math.max(1, tot) : 12,
          cap: 'The ' + tot + ' balls from the urn. They all have the same probability of being extracted: ' +
               'the experiment is <b>regular</b>, and therefore worth Laplace.',
          label: 'Urn Balls by Colors'
        });

        var tab = tabla(['Color', 'Favourable cases', 'Probability', 'Decimal', 'Percentage'], [
          { celdas: ['Red', String(r), K(fracTex(pR)), K(kf(fVal(pR), 4)), pct(fVal(pR), 1)], clase: v.col === 'r' ? 'ap-hi' : '' },
          { celdas: ['Blue', String(a), K(fracTex(pA)), K(kf(fVal(pA), 4)), pct(fVal(pA), 1)], clase: v.col === 'a' ? 'ap-hi' : '' },
          { celdas: ['Green', String(ve), K(fracTex(pV)), K(kf(fVal(pV), 4)), pct(fVal(pV), 1)], clase: v.col === 've' ? 'ap-hi' : '' },
          { celdas: ['<b>Total</b>', '<b>' + tot + '</b>', '<b>' + K(fracTex(fSuma(fSuma(pR, pA), pV))) + '</b>', '<b>1</b>', '<b>100 %</b>'], clase: 'ap-tot' }
        ]);

        var guion = pasos([
          'The experiment is regular: it is extracted without looking, so the ' + tot + ' balls are equiprobable.',
          'Possible cases ' + K('|E| = ' + r + ' + ' + a + ' + ' + ve + ' = ' + tot) +
            ' and favorable cases to the chosen color ' + K('|A| = ' + elegido.n) + '.',
          'Laplace\'s Rule: ' + KD('P(\\text{' + elegido.lab + '}) = \\dfrac{' + elegido.n + '}{' + tot + '} = ' + fracFull(elegido.p))
        ]);

        var extremo = '';
        if (elegido.n === 0)
          extremo = nota('There is no ball of that color: the event is <b>impossible</b> and ' + K('P = 0') + '.');
        else if (elegido.n === tot)
          extremo = nota('All balls are of that color: the event is <b>secure</b> and ' + K('P = 1') + '.');

        return fig + tab +
          resultado(fracTxt(elegido.p) + ' = ' + nc(fVal(elegido.p), 4), 'P(' + elegido.lab + ')') +
          '<div class="mx-info"><b>Resolution step by step.</b>' + guion + '</div>' +
          extremo +
          bien('<b>Control of errors.</b> The probabilities of the three colors are mutually exclusive events that ' +
               'cover the entire urn, so your sum has to give 1: ' +
               K(fracTex(pR) + ' + ' + fracTex(pA) + ' + ' + fracTex(pV) + ' = ' + fracTex(fSuma(fSuma(pR, pA), pV))) +
               '. If I didn\'t give 1, there would be a count error.') +
          nota('<b>On the contrary.</b> No need to add blues and greens for “not red”: ' +
               K('P(\\overline{R}) = 1 - P(R) = 1 - ' + fracTex(pR) + ' = ' + fracTex(fResta(frac(1, 1), pR))) +
               '. It’s the same number, but with a subtraction instead of two counts.') +
          aviso('<b>Look at the sample space.</b> Here ' + K('E') + ' are the <b>balls</b> (' + tot + ' resultados ' +
                'not the colors, not the colors. If you took ' + K('E = \\{\\text{red}, \\text{blue}, \\text{green}\\}') +
                ' and say 1/3 for each color, you would be making a serious mistake, because those three results ' +
                'they are not equivocal.');
      });
  };

  /* ==================================================================
     4) barajaLaplace — baraja española de 40 cartas (4.6.2.3)
     ================================================================== */
  var PALOS = ['oros', 'copas', 'espadas', 'bastos'];
  var VALORES = ['as', '2', '3', '4', '5', '6', '7', 'sota', 'caballo', 'rey'];
  var FIGURAS = ['sota', 'caballo', 'rey'];

  function baraja40() {
    var cartas = [];
    VALORES.forEach(function (val) {
      PALOS.forEach(function (pl) { cartas.push({ v: val, p: pl, id: val + ' of ' + pl }); });
    });
    return cartas;
  }
  /* Lee una lista de palos: «oros, copas» o «todos» */
  function leePalos(t) {
    var s = String(t == null ? '' : t).trim().toLowerCase();
    if (!s || s === 'todos' || s === 'todas' || s === 'cualquiera') return PALOS.slice();
    var L = lista(s, 4, 'The list of sticks');
    return L.map(function (x) {
      var y = x.replace(/s$/, '');
      var enc = null;
      PALOS.forEach(function (pl) { if (pl === x || pl.replace(/s$/, '') === y) enc = pl; });
      if (!enc) throw Error('I don\'t know the stick."' + x + '». The sticks of the Spanish deck are: ' +
                            'golds, cups, swords and clubs. Write for example: golds, glasses');
      return enc;
    });
  }
  /* Lee una lista de tipos de carta: «figura», «as», «rey», «1, 2, 3», «todos» */
  function leeTipos(t) {
    var s = String(t == null ? '' : t).trim().toLowerCase();
    if (!s || s === 'todos' || s === 'todas' || s === 'cualquiera') return VALORES.slice();
    var L = lista(s, 10, 'The list of letter types');
    var out = [];
    L.forEach(function (x) {
      if (x === 'figura' || x === 'figuras') { out = U(out, FIGURAS); return; }
      if (x === 'as' || x === 'ases' || x === '1') { out = U(out, ['as']); return; }
      if (x === 'numero' || x === 'número' || x === 'numeros' || x === 'números') {
        out = U(out, ['as', '2', '3', '4', '5', '6', '7']); return;
      }
      var enc = null;
      VALORES.forEach(function (val) { if (val === x || val.replace(/s$/, '') === x.replace(/s$/, '')) enc = val; });
      if (!enc) throw Error('I don’t know the type of letter.”' + x + '». You can write: ace, 2, 3, 4, 5, 6, 7, ' +
                            'below, horse, king, figure, number or all. Example: figure');
      out = U(out, [enc]);
    });
    return out;
  }

  R.barajaLaplace = function (node) {
    shell(node,
      'Spanish deck of 40 cards',
      'A random card is drawn from a Spanish deck of 40 cards: 10 values (ace, 2, 3, 4, 5, 6, 7, bas, ' +
      'horse and king) for each of the four suits (golds, cups, swords, and clubs). ' +
      'Type the sticks you\'re interested in separated by commas, for example <code>golds, cups</code> or ' +
      '<code>all</code>; and types of letters, for example <code>figure</code>, <code>asa</code>, ' +
      '<code>king</code> or <code>2, 3, 4</code>. Choose from the drop-down list if you want the <b>intersection</b> ' +
      '(‘figure <b>of</b> ) or the <b>union</b> (‘figure <b>or</b> drinks.”',
      [
        { id: 'palos', label: 'Palos', type: 'text', value: 'espadas', placeholder: 'golds, cups · all' },
        { id: 'tipos', label: 'Types of letter', type: 'text', value: 'todos', placeholder: 'figure · as · 2, 3, 4 · all' },
        { id: 'op', label: 'How they combine', type: 'select', value: 'y', options: [
          { value: 'y', label: 'Intersection: from stick Y to type (A ∩ B)' },
          { value: 'o', label: 'Bonding: from O stick of type (A ∪ B)' }
        ] },
        { type: 'presets', list: [
          { label: 'A sword', apply: function (c) { c.palos.value = 'espadas'; c.tipos.value = 'todos'; c.op.value = 'y'; } },
          { label: 'A figure', apply: function (c) { c.palos.value = 'todos'; c.tipos.value = 'figura'; c.op.value = 'y'; } },
          { label: 'A Figure of Wands', apply: function (c) { c.palos.value = 'bastos'; c.tipos.value = 'figura'; c.op.value = 'y'; } },
          { label: 'The ace of golds or the ace of cups', apply: function (c) { c.palos.value = 'golds, glasses'; c.tipos.value = 'as'; c.op.value = 'y'; } },
          { label: 'The King of Swords', apply: function (c) { c.palos.value = 'espadas'; c.tipos.value = 'rey'; c.op.value = 'y'; } },
          { label: 'A figure or a cup', apply: function (c) { c.palos.value = 'copas'; c.tipos.value = 'figura'; c.op.value = 'o'; } }
        ] }
      ],
      function (v) {
        var cartas = baraja40();
        var palos = leePalos(v.palos);
        var tipos = leeTipos(v.tipos);
        var esPalo = function (c) { return palos.indexOf(c.p) >= 0; };
        var esTipo = function (c) { return tipos.indexOf(c.v) >= 0; };
        var favs = cartas.filter(function (c) {
          return v.op === 'y' ? (esPalo(c) && esTipo(c)) : (esPalo(c) || esTipo(c));
        });
        var nPalo = cartas.filter(esPalo).length;
        var nTipo = cartas.filter(esTipo).length;
        var nInt = cartas.filter(function (c) { return esPalo(c) && esTipo(c); }).length;
        var p = frac(favs.length, 40);

        var descr = (palos.length === 4 ? 'any stick' : palos.join(' or ')) +
          (v.op === 'y' ? ' and ' : ' or ') +
          (tipos.length === 10 ? 'any value' : tipos.join(' or '));

        var recuento = v.op === 'y'
          ? K('|A \\cap B| = ' + nInt) + 'because there is ' + palos.length + ' chosen suit(s) and ' +
            tipos.length + ' value(s) chosen, and each combination exists only once in the deck: ' +
            K(palos.length + ' \\cdot ' + tipos.length + ' = ' + nInt)
          : KD('|A \\cup B| = |A| + |B| - |A \\cap B| = ' + nPalo + ' + ' + nTipo + ' - ' + nInt + ' = ' + favs.length);

        var tabDoc = tabla(['Event', 'Favourable cases', 'Probability'], [
          ['A sword', '10', K(fracTex(frac(10, 40)) + ' = ' + kf(0.25, 4))],
          ['A figure', '12', K(fracTex(frac(12, 40)) + ' = ' + kf(0.3, 4))],
          ['An ace', '4', K(fracTex(frac(4, 40)) + ' = ' + kf(0.1, 4))],
          ['A Figure of Wands', '3', K(fracTex(frac(3, 40)) + ' = ' + kf(0.075, 4))],
          ['The ace of golds or the ace of cups', '2', K(fracTex(frac(2, 40)) + ' = ' + kf(0.05, 4))],
          ['The King of Swords', '1', K(fracTex(frac(1, 40)) + ' = ' + kf(0.025, 4))],
          ['A figure or a cup', '19', K(fracTex(frac(19, 40)) + ' = ' + kf(0.475, 4))]
        ]);

        var fig = figFraccion(favs.length, 40,
          'The 40 cards in the deck. In color, the ' + favs.length + ' favorable to the event «' + esc(descr) + '».');

        return fig +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(' + descr + ')') +
          kvs([['Possible cases', '40'], ['Of the chosen stick', String(nPalo)],
               ['Of the type chosen', String(nTipo)], ['Of the two', String(nInt)],
               ['Favourable cases', String(favs.length)]]) +
          (favs.length <= 20
            ? '<div class="mx-info"><b>Favorable letters.</b>' +
              fichas(favs.map(function (c) { return c.id; }), 'ap-in') + '</div>'
            : '') +
          '<div class="mx-info"><b>Counting.</b> ' + recuento + '</div>' +
          '<div class="mx-info"><b>Laplace\'s rule.</b>' +
          KD('P = \\dfrac{' + favs.length + '}{40} = ' + fracFull(p)) + '</div>' +
          tabDoc +
          nota('<b>Look at the progression of the table.</b> As the event becomes more specific the numerator ' +
               'low and the probability sinks: from “a sword” (10 cases) to “a stick figure” (3 cases) and ' +
               'from there to “the king of swords” (1 case). That is the intuitive sense that <b>concrete costs</b>.') +
          aviso('<b>"Of" is not "or".</b> "A figure <b>of</b> cups" are 3 cards (intersection) and "a figure ' +
                '<b>or</b> one cup is 19 (union). Change the drop-down and compare: a single word from the ' +
                'then multiply the result by six.');
      });
  };

  /* ==================================================================
     5) ambiguedad — la ambigüedad del enunciado (4.6.2.4)
     ================================================================== */
  R.ambiguedad = function (node) {
    shell(node,
      'The ambiguity of the statement',
      '"Calculates the probability that rolling a die will yield a number <b> between 2 and 5</b>". ' +
      'Does it include 2 and 5? Here the trap is of language, not mathematics. ' +
      'Choose the two extremes and the number of faces of the die, and compare the two possible readings. ' +
      'Example literal input: ends <code>2</code> and <code>5</code> with a die of <code>6</code> faces.',
      [
        { id: 'a', label: 'Lower end', type: 'number', value: 2, min: 1, max: 20 },
        { id: 'b', label: 'Upper end', type: 'number', value: 5, min: 1, max: 20 },
        { id: 'caras', label: 'Faces of the Dice', type: 'range', min: 4, max: 20, step: 1, value: 6 },
        { id: 'ver', label: 'Reading that you defend', type: 'select', value: 'inc', options: [
          { value: 'inc', label: 'Inclusive: extremes count' },
          { value: 'exc', label: 'Exclusive: Extremes don\'t count' }
        ] },
        { type: 'presets', list: [
          { label: 'Between 2 and 5 with a die of 6',
            apply: function (c) { c.a.value = 2; c.b.value = 5; c.caras.value = 6; c.ver.value = 'inc'; } },
          { label: 'Between 3 and 4: the extreme case',
            apply: function (c) { c.a.value = 3; c.b.value = 4; c.caras.value = 6; c.ver.value = 'exc'; } },
          { label: 'Between 1 and 6: event sure (or almost)',
            apply: function (c) { c.a.value = 1; c.b.value = 6; c.caras.value = 6; c.ver.value = 'inc'; } },
          { label: 'Between 2 and 5 with a 10-sided die',
            apply: function (c) { c.a.value = 2; c.b.value = 5; c.caras.value = 10; c.ver.value = 'inc'; } },
          { label: 'Between 4 and 9 with a 12-sided die',
            apply: function (c) { c.a.value = 4; c.b.value = 9; c.caras.value = 12; c.ver.value = 'exc'; } }
        ] }
      ],
      function (v) {
        var caras = entero(v.caras, 4, 20, 'The number of faces');
        var a = entero(v.a, 1, caras, 'The Lower End');
        var b = entero(v.b, 1, caras, 'The upper end');
        if (a > b)
          throw Error('The lower end (' + a + 'is greater than the upper (' + b + '). ' +
                      'Write them in order: first the small one, for example 2 and then 5.');

        var E = [], i;
        for (i = 1; i <= caras; i++) E.push(String(i));
        var inc = [], exc = [];
        for (i = a; i <= b; i++) inc.push(String(i));
        for (i = a + 1; i <= b - 1; i++) exc.push(String(i));
        var pInc = frac(inc.length, caras), pExc = frac(exc.length, caras);
        var elegida = v.ver === 'inc' ? { A: inc, p: pInc } : { A: exc, p: pExc };

        var fig = figFraccion(elegida.A.length, caras,
          'Reading ' + (v.ver === 'inc' ? '<b>inclusiva</b>' : '<b>exclusiva</b>') + ': the event occupies ' +
          elegida.A.length + ' of the ' + caras + ' casillas.');

        var comparativa = '<div class="ap-grid2">' +
          tarjeta('Inclusive reading', 
            '<div>' + K('A = ' + setTex(inc, E)) + '</div>' +
            resultado(fracTxt(pInc) + ' = ' + nc(fVal(pInc), 3), 'P(A) with ends inside'),
            v.ver === 'inc' ? 'ap-card-ok' : '') +
          tarjeta('Exclusive Reading',
            '<div>' + K('A = ' + setTex(exc, E)) + '</div>' +
            resultado(fracTxt(pExc) + ' = ' + nc(fVal(pExc), 3), 'P(A) with ends out'),
            v.ver === 'exc' ? 'ap-card-ok' : '') +
          '</div>';

        var difer = fResta(pInc, pExc);

        return fig + comparativa +
          tabla(['Reading', 'Event as a whole', 'Favourable cases', 'Probability'], [
            { celdas: ['Inclusive', K(setTex(inc, E)), String(inc.length), K(fracTex(pInc) + ' \\approx ' + kf(fVal(pInc), 3))],
              clase: v.ver === 'inc' ? 'ap-hi' : '' },
            { celdas: ['Exclusive', K(setTex(exc, E)), String(exc.length), K(fracTex(pExc) + ' \\approx ' + kf(fVal(pExc), 3))],
              clase: v.ver === 'exc' ? 'ap-hi' : '' }
          ]) +
          '<div class="mx-info"><b>The difference between the two readings</b> is exactly the probability of the ' +
          'two extremes: ' + K('P_{inc} - P_{exc} = ' + fracTex(difer)) + '. With a dice of ' + caras +
          ' faces each end ' + K(fracTex(frac(1, caras))) + '.</div>' +
          (exc.length === 0
            ? aviso('There is no exclusive reading <b>none</b> result: the event would be the impossible ' +
                    K('\\varnothing') + ' and ' + K('P = 0') + '. Two readings of the same sentence are 0 and 1 ' +
                    'positive value is the best proof that the statement is poorly worded.')
            : '') +
          nota('<b>The usual convention</b> in mathematics it is the <b>inclusive</b>: “Between 2 and 5” is understood as ' +
               'como ' + K('2 \\le x \\le 5') + '. But the important thing is the method lesson.') +
          '<div class="mx-info"><b>Lesson of method.</b>' +
          pasos([
            'Before calculating anything, <b>writes the event as a whole</b>: ' + K('A = \\{\\ldots\\}') + '.',
            'If, when writing, you doubt between two sets, the statement is <b>ambiguous</b>.',
            'In that case, say it in writing, choose a reasoned reading and resolve with it. ' +
              'A well-corrected exam values that you detect the ambiguity.'
          ]) + '</div>' +
          aviso('Other equally treacherous expressions: “more than 3” (does it include 3?), “up to 4”, ' +
                '‘at most 4’, ‘at least 4’. All of them must be translated into a set before counting.');
      });
  };

  /* ==================================================================
     6) quiniela — los 14 de la quiniela (4.6.3.1)
     ================================================================== */
  R.quiniela = function (node) {
    shell(node,
      'The 14 of the quiniela',
      'Each match is scored <b>1</b> (home win), <b>X</b> (draw) or <b>2</b> (visitor win). ' +
      'Filling in at random there are ' + K('VR_{3,14} = 3^{14}') + ' different quintiles. ' +
      'Choose the number of matches and how many hits you demand: with <code>14</code> matches and <code>14</code> matches ' +
      'you get the full; with <code>14</code> parties and <code>13</code> the cases in which ' +
      'you miss exactly one game. Assume that all three signs are equivalent.',
      [
        { id: 'n', label: 'Number of matches', type: 'range', min: 1, max: 14, step: 1, value: 14 },
        { id: 'k', label: 'Correctly required (exactly)', type: 'range', min: 0, max: 14, step: 1, value: 14 },
        { id: 'modo', label: 'Position of failures', type: 'select', value: 'libre', options: [
          { value: 'libre', label: 'Faults anywhere: all positions count' },
          { value: 'fijo', label: 'Just missed the last few games' }
        ] },
        { id: 'sig', label: 'Signs by party', type: 'select', value: '3', options: [
          { value: '3', label: '3 signos: 1, X, 2' },
          { value: '2', label: '2 signs: only 1 or 2 (no ties)' }
        ] },
        { type: 'presets', list: [
          { label: 'Plenary session at 14',
            title: '1 favorable case between 3^14', apply: function (c) { c.n.value = 14; c.k.value = 14; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'The first 13 and fail the last',
            title: 'Only 2 favorable columns: the last match admits the two wrong signs',
            apply: function (c) { c.n.value = 14; c.k.value = 13; c.sig.value = '3'; c.modo.value = 'fijo'; } },
          { label: 'Exactly 13 hits, misses where you miss',
            apply: function (c) { c.n.value = 14; c.k.value = 13; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'Exactly 12 hits',
            apply: function (c) { c.n.value = 14; c.k.value = 12; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: '3-match match: full',
            apply: function (c) { c.n.value = 3; c.k.value = 3; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'No ties: 14 hits with 2 signs',
            apply: function (c) { c.n.value = 14; c.k.value = 14; c.sig.value = '2'; c.modo.value = 'libre'; } }
        ] }
      ],
      function (v) {
        var n = entero(v.n, 1, 14, 'The number of parties');
        var k = entero(v.k, 0, 14, 'The number of hits required');
        var s = entero(v.sig, 2, 3, 'The number of signs');
        if (k > n)
          throw Error('You can\'t demand ' + k + ' hits in ' + n + ' partidos. ' +
                      'Reduce the number of hits or increase the number of matches.');

        var pos = VR(s, n);                                  /* s^n con BigInt */
        var fallos = n - k;
        var fijo = v.modo === 'fijo';
        var combi = fijo ? BigInt(1) : C(n, k);        /* posiciones de los fallos */
        var fav = combi * (BigInt(s - 1) ** BigInt(fallos));
        var p = frac(Number(fav), Number(pos));
        var unoEntre = Number(pos) / Number(fav);

        var razon;
        if (fallos === 0) {
          razon = 'There is only <b>a</b> column with all the correct signs: ' + K('|A| = 1') + '.';
        } else if (fijo) {
          razon = 'The failed parties are <b>fixed</b> (' +
            (fallos === 1 ? 'is the last' : 'are the ' + fallos + ' last') + '), so there\'s no ' +
            'there is nothing to choose: they only tell the wrong signs that you can put in them, ' +
            K('' + (s - 1) + '^{' + fallos + '} = ' + bigTxt(fav)) + ' favorable columns.';
        } else {
          razon = 'You have to choose <b>what?</b> ' + k + ' the right parties, ' + K('C_{' + n + ',' + k + '} = ' + bigTxt(C(n, k))) +
            ' ways, and in each of them ' + fallos + ' failed parties can put any of the ' +
            (s - 1) + ' the wrong signs ' + K('' + (s - 1) + '^{' + fallos + '} = ' + bigTxt(BigInt(s - 1) ** BigInt(fallos))) +
            ' ways. In total ' + K('|A| = ' + bigTxt(C(n, k)) + ' \\cdot ' + bigTxt(BigInt(s - 1) ** BigInt(fallos)) + ' = ' + bigTxt(fav)) + '.';
        }

        var tabAciertos = [];
        var j;
        for (j = n; j >= Math.max(0, n - 4); j--) {
          var fj = C(n, j) * (BigInt(s - 1) ** BigInt(n - j));
          tabAciertos.push({
            celdas: [String(j) + ' aciertos', bigTxt(fj),
                     K('\\dfrac{' + bigTxt(fj) + '}{' + bigTxt(pos) + '}'),
                     fija(Number(fj) / Number(pos), 8)],
            clase: j === k ? 'ap-hi' : ''
          });
        }

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> Yes, if we assume that in each game the ' + s +
          ' signs are random and you fill them in randomly. Then the ' + bigTxt(pos) +
          ' possible columns are equiprobable.</div>' +
          '<div class="mx-info"><b>Step 2: Count.</b> Possible cases: each party admits ' + s +
          ' signs and there are ' + n + ' with repetition and order, so ' +
          KD('|E| = VR_{' + s + ',' + n + '} = ' + s + '^{' + n + '} = ' + bigTxt(pos)) +
          'Favourable cases: ' + razon + '</div>' +
          '<div class="mx-info"><b>Step 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + bigTxt(fav) + '}{' + bigTxt(pos) + '} \\approx ' + fijaTex(fVal(p), 8)) + '</div>' +
          resultado(fija(fVal(p), 8), 'P(exactamente ' + k + ' hits in ' + n + ' partidos)') +
          resultado('1 between ' + nc(unoEntre, 0), 'Another way to say the same thing') +
          tabla(['Successes required', 'Favourable cases', 'Probability', 'Approximate value'], tabAciertos) +
          nota('The table always counts the faults <b> in any position </b>. Compare the 28 columns of ' +
               '“13 hits” with the 2 that come out if you demand to hit the first 13 and miss just the last one: ' +
               'the difference is the ' + K('C_{14,13} = 14') + ' ways to choose the failed party.') +
          figFraccion(Number(fav), Number(pos),
            'With ' + bigTxt(pos) + ' columns possible, the bar of the favorable ones is so thin that it does not look: ' +
            'that\'s the real scale of the game.') +
          nota('<b>Translation to real life.</b> Filling a pool at random every week, plenary to 14 ' +
               'i would play on average once every ' + nc(4782969 / 52, 0) + ' years. The real prize bets ' +
               'do not come out of pure chance, but from knowing football: that is why the hypothesis of equiprobability of ' +
               'three signs are <b>fake</b> in a real match between a great and a newly promoted.') +
          aviso('<b>The quiniel die is not the quiniel.</b> If instead of three signs you used a die ' +
                'with three faces marked "1", two "X" and one "2", the signs would no longer be equiprobable and ' +
                'you couldn\'t use ' + K('3^{14}') + '. You\'ll see it in the asymmetric die applet.') +
          '<div class="mx-info"><b>Combinatorics used.</b>' +
          kvs([['Variations with repetition', K('VR_{' + s + ',' + n + '} = ' + s + '^{' + n + '} = ' + bigTxt(pos))],
               ['Combinations', K('C_{' + n + ',' + k + '} = ' + bigTxt(C(n, k))) +
                 (fijo ? ' (not used: positions are fixed)' : '')],
               ['Favourable cases', bigTxt(fav)]]) + '</div>';
      });
  };

  /* ==================================================================
     7) primitiva — Lotería Primitiva (4.6.3.2)
     ================================================================== */
  R.primitiva = function (node) {
    shell(node,
      'Lottery Primitiva',
      'In the Primitiva 6 different numbers are chosen from 49, regardless of the order. The number of bets ' +
      'possible is ' + K('C_{49,6}') + '. Change the number of balls of the drum and the hits you want ' +
      'calculate: with <code>49</code> balls and <code>6</code> hits the probability of full. ' +
      'The applet compares the outcome to everyday risks.',
      [
        { id: 'N', label: 'Balls of the drum', type: 'range', min: 10, max: 60, step: 1, value: 49 },
        { id: 'e', label: 'Numbers to be chosen', type: 'range', min: 2, max: 8, step: 1, value: 6 },
        { id: 'a', label: 'What you want', type: 'range', min: 0, max: 8, step: 1, value: 6 },
        { type: 'presets', list: [
          { label: 'Primitiva 6/49: full',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 6; } },
          { label: 'Primitiva 6/49: 5 hits',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 5; } },
          { label: 'Primitiva 6/49: 4 hits',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 4; } },
          { label: 'Primitiva 6/49: 3 hits',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 3; } },
          { label: 'Small 6/20 bulb: full',
            apply: function (c) { c.N.value = 20; c.e.value = 6; c.a.value = 6; } },
          { label: 'Draw 5/45: full',
            apply: function (c) { c.N.value = 45; c.e.value = 5; c.a.value = 5; } }
        ] }
      ],
      function (v) {
        var N = entero(v.N, 10, 60, 'The number of balls');
        var e = entero(v.e, 2, 8, 'The number of numbers that are chosen');
        var a = entero(v.a, 0, 8, 'The number of hits');
        if (e > N) throw Error('You can\'t choose ' + e + ' numbers of a drum of ' + N + ' balls.');
        if (a > e) throw Error('You can\'t hit ' + a + ' numbers if you only choose ' + e + '. Put down the hits.');
        if (e - a > N - e)
          throw Error('With ' + N + ' balls and ' + e + ' there are not enough possible failed numbers ' +
                      'to hit it alone ' + a + '. Get the right ones up.');

        var pos = C(N, e);
        var fav = C(e, a) * C(N - e, e - a);
        var p = frac(Number(fav), Number(pos));
        var unoEntre = Number(pos) / Number(fav);
        var semanas = unoEntre, anios = semanas / 52;

        var filas = [];
        var j;
        for (j = e; j >= 0; j--) {
          if (e - j > N - e) continue;
          var fj = C(e, j) * C(N - e, e - j);
          filas.push({
            celdas: [String(j) + ' aciertos', bigTxt(fj), fija(Number(fj) / Number(pos), 9),
                     '1 between ' + nc(Number(pos) / Number(fj), 0)],
            clase: j === a ? 'ap-hi' : ''
          });
        }

        var comparativa = barras({
          items: [
            { lab: 'This prize', valor: fVal(p), txt: '1 between ' + nc(unoEntre, 0), color: COL.azul },
            { lab: 'Plenary session 6/49', valor: 1 / 13983816, txt: '1 between 13 983 816', color: COL.morado },
            { lab: 'You\'re in a flash', valor: 1 / 15000, txt: '1 between 15 000', color: COL.naranja }
          ],
          max: Math.max(fVal(p), 1 / 15000),
          cap: 'Comparison of scales. The probability of a person being struck by lightning along his or her ' +
               'the life span is on the order of 1 in 15,000: about a thousand times greater than the plenum of the Primitiva.',
          label: 'Comparison of very small probabilities'
        });

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> Yes: the drum is built so that the ' + N +
          ' balls are physically indistinguishable, then all bets are equal.</div>' +
          '<div class="mx-info"><b>Step 2: Count.</b> The order of the balls doesn\'t matter and they don\'t repeat, so ' +
          'the possible cases are <b>combinations</b>:' +
          KD('|E| = C_{' + N + ',' + e + '} = \\dfrac{' + N + '!}{' + e + '!\\,(' + N + '-' + e + ')!} = ' + bigTxt(pos)) +
          'To get it right exactly ' + a + ' numbers have to be chosen ' + a + ' of the ' + e + ' awardees and ' +
          (e - a) + ' of the ' + (N - e) + ' non-Awarded:' +
          KD('|A| = C_{' + e + ',' + a + '} \\cdot C_{' + (N - e) + ',' + (e - a) + '} = ' +
             bigTxt(C(e, a)) + ' \\cdot ' + bigTxt(C(N - e, e - a)) + ' = ' + bigTxt(fav)) + '</div>' +
          '<div class="mx-info"><b>Step 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + bigTxt(fav) + '}{' + bigTxt(pos) + '} \\approx ' + fijaTex(fVal(p), 9)) + '</div>' +
          resultado(fija(fVal(p), 9), 'P(exactamente ' + a + ' aciertos)') +
          resultado('1 between ' + nc(unoEntre, 0), 'Average necessary bets') +
          tabla(['Correct', 'Favourable cases', 'Probability', 'Frequency'], filas) +
          comparativa +
          kvs([['Possible cases', bigTxt(pos)],
               ['Favourable cases', bigTxt(fav)],
               ['Playing a bet a week', nc(anios, 0) + ' average years']]) +
          nota('<b>How to read such a small number.</b> Say ' + K('P \\approx ' + fijaTex(fVal(p), 9)) +
               ' he says nothing to anyone. Say “once every ' + nc(anios, 0) + ' years playing a bet ' +
               'weekly, yes. Translating probability to a human scale is part of the answer.') +
          aviso('<b>Beware of the “almost impossible.”</b> The fact that the probability is small does not mean that the ' +
                'there are millions of bets every week, which is why someone gets it right once in a while ' +
                'when. The unlikely thing is that it will touch you <b>to you</b>.');
      });
  };

  /* ==================================================================
     8) dosEtapas — Laplace en dos etapas (4.6.3.3)
     ================================================================== */
  R.dosEtapas = function (node) {
    shell(node,
      'Laplace in two stages',
      'An urn has balls numbered 1 to <i>n</i>. Extracted <b>two</b> balls and with them is formed a ' +
      'the number of two figures: the first ball is the number of tens and the second that of units. ' +
      'The case of the document is <code>8</code> balls, <b>without</b> return and condition ' +
      '<code>multiple of 5</code>. Change the condition and type of extraction and see how they change ' +
      K('|E|') + ' and ' + K('|A|') + '.',
      [
        { id: 'n', label: 'Balls numbered from 1 to n', type: 'range', min: 4, max: 9, step: 1, value: 8 },
        { id: 'dev', label: 'Type of extraction', type: 'select', value: 'sin', options: [
          { value: 'sin', label: 'No refund: the figures are different' },
          { value: 'con', label: 'With return: the figures can be repeated' }
        ] },
        { id: 'cond', label: 'Condition on the number formed', type: 'select', value: 'm5', options: [
          { value: 'm5', label: 'Multiple of 5' },
          { value: 'm3', label: 'Multiple of 3' },
          { value: 'par', label: 'Par' },
          { value: 'may', label: 'Greater than 50' },
          { value: 'cap', label: 'Capicua (the two equal figures)' }
        ] },
        { type: 'presets', list: [
          { label: '8 balls, no return, multiple of 5',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'm5'; } },
          { label: '8 balls, with return, multiple of 5',
            apply: function (c) { c.n.value = 8; c.dev.value = 'con'; c.cond.value = 'm5'; } },
          { label: '8 balls, no return, pair',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'par'; } },
          { label: '8 balls, no refund, greater than 50',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'may'; } },
          { label: '6 balls, no return, multiple of 3',
            apply: function (c) { c.n.value = 6; c.dev.value = 'sin'; c.cond.value = 'm3'; } },
          { label: '9 balls, with return, capicua',
            apply: function (c) { c.n.value = 9; c.dev.value = 'con'; c.cond.value = 'cap'; } }
        ] }
      ],
      function (v) {
        var n = entero(v.n, 4, 9, 'The number of balls');
        var con = v.dev === 'con';
        var i, j, todos = [], favs = [];
        var test = {
          m5: function (x) { return x % 5 === 0; },
          m3: function (x) { return x % 3 === 0; },
          par: function (x) { return x % 2 === 0; },
          may: function (x) { return x > 50; },
          cap: function (x) { return Math.floor(x / 10) === x % 10; }
        }[v.cond];
        var nombreCond = {
          m5: 'multiple of 5', m3: 'multiple of 3', par: 'par',
          may: 'greater than 50', cap: 'capicua'
        }[v.cond];

        for (i = 1; i <= n; i++) {
          for (j = 1; j <= n; j++) {
            if (!con && i === j) continue;
            var num = 10 * i + j;
            todos.push(num);
            if (test(num)) favs.push(num);
          }
        }
        var pos = todos.length, fav = favs.length;
        var p = frac(fav, pos);
        var formula = con
          ? K('|E| = VR_{' + n + ',2} = ' + n + '^2 = ' + pos)
          : K('|E| = V_{' + n + ',2} = ' + n + ' \\cdot ' + (n - 1) + ' = ' + pos);
        var bigFormula = con ? VR(n, 2) : V(n, 2);

        var razonamiento = v.cond === 'm5'
          ? 'A number is a multiple of 5 when it ends in 0 or 5. As there is no ball with 0, ' +
            'the <b>second</b> the ball must be 5. The first can be any of the ' +
            'otras' + (con ? ' or the 5 itself' : '') + ': ' + fav + ' favorable cases.'
          : 'They travel the ' + pos + ' possible numbers and count those that meet the condition: ' +
            fav + ' favorable cases.';

        var arb = arbol({
          lab: 'Extraction',
          hijos: [
            { lab: '2nd favorable ball', p: frac(fav, pos), color: COL.azul,
              hojaTxt: 'number ' + nombreCond },
            { lab: 'resto', p: frac(pos - fav, pos), color: COL.guia, hojaTxt: 'does not comply' }
          ]
        }, { cap: 'Seen as a single effective stage: from the ' + pos + ' equibable numbers, ' + fav +
                  ' they fulfill the condition.', comprueba: true, label: 'Distribution of possible cases' });

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> Yeah. The balls are indistinguishable to the touch, ' +
          'so all couples ordered ' + K('(\\text{ten}, \\text{unit})') + ' they are equivocal. ' +
          'The sample space is the <b>ordained couples</b>, not the loose numbers.</div>' +
          '<div class="mx-info"><b>Step 2: Count the possible cases.</b> It matters the order (the 25 is not the 52) and ' +
          (con ? 'it can be repeated' : 'cannot be repeated') + ', so they are ' +
          (con ? '<b>variations with repetition</b>' : '<b>variaciones</b>') + ':' +
          KD((con ? 'VR_{' + n + ',2} = ' + n + '^2' : 'V_{' + n + ',2} = ' + n + ' \\cdot ' + (n - 1)) +
             ' = ' + bigTxt(bigFormula)) + formula + '</div>' +
          '<div class="mx-info"><b>Step 2b: Count favorable cases.</b> ' + razonamiento + '</div>' +
          '<div class="mx-info"><b>Favorable numbers.</b>' +
          fichas(favs.slice(0, 40).map(function (x) { return String(x); }), 'ap-in') +
          (favs.length > 40 ? '<p>The first 40 of ' + favs.length + '.</p>' : '') + '</div>' +
          '<div class="mx-info"><b>Step 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + fav + '}{' + pos + '} = ' + fracFull(p)) + '</div>' +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(number) ' + nombreCond + ')') +
          arb +
          figFraccion(fav, pos, 'Each square is an ordered pair of balls.') +
          nota('<b>The key idea of the paragraph.</b> When the experiment has several stages, the difficult is not ' +
               'dividing, is <b>decide what is a case</b>. Here a case is not “a ball” but “a pair.” ' +
               '“There are variations and not combinations.') +
          aviso('<b>With return or without return.</b> Compare the two multiple presets of 5: the ' +
                'counts Change (' + K('56') + ' in front of ' + K('64') + ' possible), and yet the ' +
                'probability is the same, ' + K(fracTex(frac(1, 8))) + '. Two ways to do it ' +
                'it does not authorize itself to confuse them: every count must be justified.');
      });
  };

  /* ==================================================================
     9) dadoCargado — el dado cargado (4.6.4.1)
     ================================================================== */
  R.dadoCargado = function (node) {
    shell(node,
      'The loaded die',
      'A tricked die has a putty inside it, so the probability of each face is proportional to a ' +
      '<b>weight</b>. Write the six weights separated by commas, for example <code>1, 2, 3, 4, 5, 6</code> ' +
      '(The document, where ' + K('p(k) = k/21') + '), and choose the event. ' +
      'The applet compares the actual probability with what you would give, wrongly, by applying Laplace.',
      [
        { id: 'pesos', label: 'Weights of faces 1 to 6', type: 'text', value: '1, 2, 3, 4, 5, 6',
          placeholder: '1, 2, 3, 4, 5, 6   ·   1, 1, 1, 1, 1, 5' },
        { id: 'suc', label: 'Event', type: 'select', value: 'par', options: [
          { value: 'par', label: 'Salir par: {2, 4, 6}' },
          { value: 'impar', label: 'Salir impar: {1, 3, 5}' },
          { value: 'primo', label: 'Salir primo: {2, 3, 5}' },
          { value: 'may4', label: 'Greater than 4: {5, 6}' },
          { value: 'seis', label: 'Salir el seis: {6}' },
          { value: 'd23', label: 'Salir 2 o 3: {2, 3}' }
        ] },
        { type: 'presets', list: [
          { label: 'p(k) = k/21: P(par) = 4/7',
            apply: function (c) { c.pesos.value = '1, 2, 3, 4, 5, 6'; c.suc.value = 'par'; } },
          { label: 'Uncalled Dice',
            apply: function (c) { c.pesos.value = '1, 1, 1, 1, 1, 1'; c.suc.value = 'par'; } },
          { label: 'P(6) = 0,25 and the rest is the same',
            apply: function (c) { c.pesos.value = '15, 15, 15, 15, 15, 25'; c.suc.value = 'par'; } },
          { label: 'P(par) = 0,6 reparto uniforme',
            apply: function (c) { c.pesos.value = '4, 6, 4, 6, 4, 6'; c.suc.value = 'd23'; } },
          { label: 'Loaded towards the six',
            apply: function (c) { c.pesos.value = '1, 1, 1, 1, 1, 5'; c.suc.value = 'seis'; } },
          { label: 'p(k) = k/21: P(primo)',
            apply: function (c) { c.pesos.value = '1, 2, 3, 4, 5, 6'; c.suc.value = 'primo'; } }
        ] }
      ],
      function (v) {
        var L = lista(v.pesos, 6, 'The list of weights');
        if (L.length !== 6)
          throw Error('A die has six faces: write down exactly six weights separated by commas. ' +
                      'Example: 1, 2, 3, 4, 5, 6');
        var pesos = L.map(function (x, i) {
          var y = numero(x, 0, 100000, 'The weight of the face ' + (i + 1));
          return decFrac(y);
        });
        var total = pesos.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1));
        if (fVal(total) <= 0) throw Error('The sum of the weights is 0: at least one face must have positive weight.');
        var probs = pesos.map(function (f) { return fDiv(f, total); });

        var conj = { par: [2, 4, 6], impar: [1, 3, 5], primo: [2, 3, 5],
                     may4: [5, 6], seis: [6], d23: [2, 3] }[v.suc];
        var nombre = { par: 'par', impar: 'impar', primo: 'primo', may4: 'greater than 4',
                       seis: 'the Six', d23: '2 o 3' }[v.suc];
        var pA = conj.reduce(function (a, k) { return fSuma(a, probs[k - 1]); }, frac(0, 1));
        var pLap = frac(conj.length, 6);
        var eq = true, i;
        for (i = 1; i < 6; i++) if (!fIgual(probs[i], probs[0])) eq = false;

        var filas = [];
        for (i = 1; i <= 6; i++) {
          filas.push({
            celdas: [String(i), pTxt(pesos[i - 1]), K(fracTex(probs[i - 1])), K(kf(fVal(probs[i - 1]), 4)),
                     K(fracTex(frac(1, 6)))],
            clase: conj.indexOf(i) >= 0 ? 'ap-hi' : ''
          });
        }
        filas.push({ celdas: ['<b>Suma</b>', '<b>' + pTxt(total) + '</b>',
                              '<b>' + K(fracTex(probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) + '</b>',
                              '<b>1</b>', '<b>1</b>'], clase: 'ap-tot' });

        var fig = barras({
          items: probs.map(function (f, k) {
            return { lab: 'cara ' + (k + 1), valor: fVal(f), txt: fracTxt(f),
                     color: conj.indexOf(k + 1) >= 0 ? COL.azul : COL.guia };
          }),
          max: Math.max.apply(null, probs.map(fVal)),
          cap: 'In blue, the faces favorable to the event. The line of a legal dice would be up to par ' +
               K(fracTex(frac(1, 6))) + ' on all bars.',
          label: 'Probability of each face of the loaded die'
        });

        var difer = fResta(pA, pLap);
        var veredicto = eq
          ? bien('The six weights are equal, so this die <b> is not loaded</b>: it matches Laplace.')
          : mal('<b>This dice is loaded.</b> Apply Laplace ' + K(fracTex(pLap)) +
                ' the correct value is ' + K(fracTex(pA)) + ': an error of ' +
                K(fracTex(difer) + ' \\approx ' + kf(Math.abs(fVal(difer)), 4)) + '.');

        return fig + tabla(['Cara', 'Weight', 'Real Probability', 'Decimal', 'If it were legal'], filas) +
          '<div class="mx-info"><b>Calculation of the event.</b> Elementary events are mutually exclusive, so ' +
          'add up your odds:' +
          KD('P(\\text{' + nombre + '}) = ' + conj.map(function (k) { return 'p(' + k + ')'; }).join(' + ') +
             ' = ' + conj.map(function (k) { return fracTex(probs[k - 1]); }).join(' + ') +
             ' = ' + fracFull(pA)) + '</div>' +
          '<div class="ap-grid2">' +
          tarjeta('Correct probability', resultado(fracTxt(pA) + ' = ' + nc(fVal(pA), 4), 'adding the Weights'), 'ap-card-ok') +
          tarjeta('Laplace applied to the gross', resultado(fracTxt(pLap) + ' = ' + nc(fVal(pLap), 4), 'counting faces: ' + conj.length + ' of 6'), eq ? 'ap-card-ok' : 'ap-card-ko') +
          '</div>' +
          veredicto +
          bien('<b>Mandatory control.</b> The sum of the six probabilities is ' +
               K(fracTex(probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) +
               '. If I didn\'t give 1, the weight distribution would be bad.') +
          nota('<b>What this applet shows.</b> Laplace\'s rule <b> is not the definition</b> of ' +
               'probability: is a valid formula only when there is equiprobability. Here are the odds ' +
               'they exist and can be calculated perfectly, but<b> not</b> they are obtained by counting faces.') +
          aviso('<b>Where the pesos come from.</b> In a real call die the weights are not read in the statement: ' +
                'i have to <b>measure them</b> throwing the die many times and looking at the relative frequencies.');
      });
  };

  /* ==================================================================
     10) quinielaAsimetrica — el dado de quinielas asimétrico (4.6.4.2)
     ================================================================== */
  R.quinielaAsimetrica = function (node) {
    shell(node,
      'The asymmetric quinielas die',
      'There is a cube die for filling quinielas that has <b> three faces marked with “1”</b>, ' +
      '<b>two with "X"</b> and <b>one with "2"</b>. His sample space is ' + K('E = \\{1, X, 2\\}') + ', ' +
      'with only three results.. <b>no</b> they are equivocal. Move the sliders to distribute them ' +
      'the six sides of the document are: <code>3</code>, <code>2</code>, <code>1</code> ' +
      'difference between coarse and fine sample space.',
      [
        { id: 'c1', label: 'Faces marked with 1', type: 'range', min: 0, max: 6, step: 1, value: 3 },
        { id: 'cx', label: 'Faces marked with X', type: 'range', min: 0, max: 6, step: 1, value: 2 },
        { id: 'c2', label: 'Faces marked with 2', type: 'range', min: 0, max: 6, step: 1, value: 1 },
        { type: 'presets', list: [
          { label: 'Document data: 3, 2, 1',
            apply: function (c) { c.c1.value = 3; c.cx.value = 2; c.c2.value = 1; } },
          { label: 'Balanced die: 2, 2, 2',
            apply: function (c) { c.c1.value = 2; c.cx.value = 2; c.c2.value = 2; } },
          { label: 'Very favorable to the place: 4, 1, 1',
            apply: function (c) { c.c1.value = 4; c.cx.value = 1; c.c2.value = 1; } },
          { label: 'Factory Ties: 1, 4, 1',
            apply: function (c) { c.c1.value = 1; c.cx.value = 4; c.c2.value = 1; } },
          { label: 'All about: safe event',
            apply: function (c) { c.c1.value = 6; c.cx.value = 0; c.c2.value = 0; } },
          { label: 'No ties: 3, 0, 3',
            apply: function (c) { c.c1.value = 3; c.cx.value = 0; c.c2.value = 3; } }
        ] }
      ],
      function (v) {
        var a = entero(v.c1, 0, 6, 'Faces with 1');
        var b = entero(v.cx, 0, 6, 'Faces with X');
        var c = entero(v.c2, 0, 6, 'Faces with 2');
        var tot = a + b + c;
        if (tot !== 6)
          throw Error('A cube has 6 faces and you have dealt ' + tot + '. Adjust the sliders until ' +
                      'the sum is exactly 6 (for example 3 + 2 + 1).');

        var p1 = frac(a, 6), pX = frac(b, 6), p2 = frac(c, 6);
        var simbolos = [{ s: '1', n: a, p: p1, color: COL.azul },
                        { s: 'X', n: b, p: pX, color: COL.naranja },
                        { s: '2', n: c, p: p2, color: COL.morado }];
        var presentes = simbolos.filter(function (o) { return o.n > 0; });
        var eq = presentes.length > 0 && presentes.every(function (o) { return o.n === presentes[0].n; });

        var figCaras = pictograma({
          grupos: simbolos.map(function (o) { return { lab: 'Faces with «' + o.s + '»', n: o.n, color: o.color }; }),
          cols: 6,
          cap: 'Sample space <b>fine</b>: the six faces of the cube. These <b>yes</b> they are equally likely ' +
               'the cube is geometrically symmetrical.',
          label: 'The six faces of the quinielas die'
        });

        var figProb = barras({
          items: simbolos.map(function (o) {
            return { lab: 'signo ' + o.s, valor: fVal(o.p), txt: fracTxt(o.p),
                     nota: o.n + ' with 6 faces', color: o.color };
          }),
          max: 1,
          cap: 'Sample Space <b>thick</b>: the three signs. Here the bars measure differently, and so ' +
               'saying “there are three outcomes, then each is worth 1/3” is false.',
          label: 'Probability of each sign'
        });

        var tab = tabla(['Sign', 'Favorable faces', 'Correct probability', 'Decimal', 'Laplace poorly applied'],
          simbolos.map(function (o) {
            return { celdas: [K(o.s), String(o.n), K(fracTex(o.p)), K(kf(fVal(o.p), 4)), K(fracTex(frac(1, 3)))],
                     clase: '' };
          }).concat([{ celdas: ['<b>Total</b>', '<b>6</b>',
                                '<b>' + K(fracTex(fSuma(fSuma(p1, pX), p2))) + '</b>', '<b>1</b>', '<b>1</b>'],
                       clase: 'ap-tot' }]));

        return figCaras + figProb + tab +
          '<div class="ap-grid3">' +
          tarjeta('P(1)', resultado(fracTxt(p1), a + ' faces of 6'), '') +
          tarjeta('P(X)', resultado(fracTxt(pX), b + ' faces of 6'), '') +
          tarjeta('P(2)', resultado(fracTxt(p2), c + ' faces of 6'), '') +
          '</div>' +
          (eq
            ? bien('With this distribution the signs present <b>yes</b> they are equal, and only then ' +
                   'this is exactly what Laplace would give to the signs.')
            : mal('<b>Trap detected.</b> ' + K('E = \\{1, X, 2\\}') + ' there are three elements, but they are not ' +
                  'equiprobables: ' + K('P(1) = ' + fracTex(p1)) + ', ' + K('P(X) = ' + fracTex(pX)) + ' and ' +
                  K('P(2) = ' + fracTex(p2)) + '. Apply ' + K('1/3') + ' every sign would be a mistake.')) +
          '<div class="mx-info"><b>The rescue maneuver.</b>' +
          pasos([
            'Find a sample space <b>finest</b> where there is equiprobability: here, the <b>six ' +
              'faces</b> of the cube, which are physically indistinguishable.',
            'Write the event that interests you as <b>union</b> of elementary events in that fine space: ' +
              K('\\{1\\} = \\{c_1, c_2, \\ldots\\}') + ' with ' + a + ' heads.',
            'Apply Laplace in the fine space and <b>group</b>: ' +
              KD('P(1) = \\dfrac{' + a + '}{6} = ' + fracTex(p1) + ' \\qquad P(X) = \\dfrac{' + b + '}{6} = ' + fracTex(pX) +
                 ' \\qquad P(2) = \\dfrac{' + c + '}{6} = ' + fracTex(p2))
          ]) + '</div>' +
          bien('<b>Control.</b> The three signs are incompatible and cover the entire space: ' +
               K(fracTex(p1) + ' + ' + fracTex(pX) + ' + ' + fracTex(p2) + ' = ' + fracTex(fSuma(fSuma(p1, pX), p2))) + '.') +
          nota('<b>A general rule to memorize.</b> “Telling results” only works if those results ' +
               'they are equivocal. When they are not, one level of detail is lowered until a space is found ' +
               'where they are, and then group together. This is exactly what we did with the color box: ' +
               'countdown <b>balls</b>, no colors.');
      });
  };

  /* ==================================================================
     11) frecuentista — sin simetría hay que experimentar (4.6.5)
     ================================================================== */
  R.frecuentista = function (node) {
    shell(node,
      'No symmetry: you have to experiment',
      'In a sack are grains of barley and wheat mixed in a proportion that <b>no one knows</b>. ' +
      'There is no symmetry that allows you to apply Laplace: the only way out is to take grains, return them and ' +
      'note the relative frequency. Set the actual ratio (which in real life would be a secret), the number ' +
      'of extractions and a seed, for example <code>7</code>, to be able to repeat the experiment in class.',
      [
        { id: 'p', label: 'Actual proportion of barley (secret)', type: 'range', min: 0, max: 1, step: 0.01, value: 0.3 },
        { id: 'N', label: 'Number of extractions', type: 'select', value: '1000', options: [
          { value: '10', label: '10 extracciones' },
          { value: '100', label: '100 extracciones' },
          { value: '1000', label: '1000 extracciones' },
          { value: '10000', label: '10 000 extracciones' }
        ] },
        { id: 'sem', label: 'Seed of Chance', type: 'number', value: 7, min: 1, max: 9999 },
        { type: 'presets', list: [
          { label: 'Barley 30%, 1000 extractions',
            apply: function (c) { c.p.value = 0.3; c.N.value = '1000'; c.sem.value = 7; } },
          { label: 'Only 10 extractions: a lot of noise',
            apply: function (c) { c.p.value = 0.3; c.N.value = '10'; c.sem.value = 7; } },
          { label: '10,000 extractions: almost accurate',
            apply: function (c) { c.p.value = 0.3; c.N.value = '10000'; c.sem.value = 7; } },
          { label: 'Mixing to 50 %',
            apply: function (c) { c.p.value = 0.5; c.N.value = '1000'; c.sem.value = 3; } },
          { label: 'Pin: point up 0.62',
            apply: function (c) { c.p.value = 0.62; c.N.value = '1000'; c.sem.value = 11; } },
          { label: 'Rare event: 0.05',
            apply: function (c) { c.p.value = 0.05; c.N.value = '1000'; c.sem.value = 5; } }
        ] }
      ],
      function (v) {
        var p = numero(v.p, 0, 1, 'The real proportion');
        var N = entero(v.N, 1, 10000, 'The number of extractions');
        var sem = entero(v.sem, 1, 9999, 'The seed');
        var azar = rng(sem);
        var cortes = [10, 50, 100, 500, 1000, 5000, 10000].filter(function (x) { return x <= N; });
        if (cortes[cortes.length - 1] !== N) cortes.push(N);

        var exitos = 0, i, k = 0, filas = [], serie = [];
        for (i = 1; i <= N; i++) {
          if (azar() < p) exitos++;
          if (i === cortes[k]) {
            var fr = exitos / i;
            filas.push({
              celdas: [nc(i, 0), nc(exitos, 0), K(kf(fr, 4)), K(kf(Math.abs(fr - p), 4))],
              clase: i === N ? 'ap-hi' : ''
            });
            serie.push({ n: i, fr: fr });
            k++;
          }
        }
        var frFinal = exitos / N;
        var estim = decFrac(Number(frFinal.toFixed(4)));

        var figSerie = barras({
          items: serie.map(function (o) {
            return { lab: 'N = ' + nc(o.n, 0), valor: o.fr, txt: nc(o.fr, 4),
                     nota: 'error ' + nc(Math.abs(o.fr - p), 4),
                     color: Math.abs(o.fr - p) < 0.02 ? COL.verde : COL.naranja };
          }),
          max: Math.max(p * 1.6, 0.1),
          cap: 'As the number of extractions grows, the relative frequency stabilizes around the ' +
               'real value ' + K(kf(p, 2)) + ': is the <b>the Law of Large Numbers</b>.',
          label: 'Stabilization of relative frequency'
        });

        var figComp = pictograma({
          grupos: [{ lab: 'Barley obtained', n: Math.round(100 * frFinal), color: COL.naranja },
                   { lab: 'Wheat obtained', n: 100 - Math.round(100 * frFinal), color: COL.teal }],
          cols: 20,
          cap: 'Estimated distribution over 100 grains, according to the experiment ' + nc(N, 0) + ' extracciones.',
          label: 'Estimation of the composition of the bag'
        });

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> <b>No</b>. There is no physical symmetry that ' +
          'tell what proportion of barley is in the sack. Laplace is no use: we can\'t write ' +
          K('1/2') + ' just because there are two kinds of grain.</div>' +
          figSerie + figComp +
          tabla(['Extractions N', 'Barley grains', 'Relative frequency', 'Error with regard to the real value'], filas) +
          resultado(nc(frFinal, 4), 'Estimate of P(primed) after ' + nc(N, 0) + ' extracciones') +
          '<div class="mx-info"><b>The frequentist definition.</b>' +
          KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N}') +
          'The relative frequency of ' + nc(N, 0) + ' extractions are ' + K(kf(frFinal, 4)) +
          'which as an approximate fraction is ' + K(fracTex(estim)) + '. The real value was ' + K(kf(p, 2)) +
          ' and the error made, ' + K(kf(Math.abs(frFinal - p), 4)) + '.</div>' +
          tabla(['Type of probability', 'When is it used?', 'How it is obtained'], [
            ['A priori', 'There is symmetry or a theoretical model', 'Laplace, combinatorics, trees: before experimenting'],
            ['A posteriori', 'No recognizable symmetry', 'Relative frequencies of many repetitions']
          ]) +
          nota('<b>Try lowering N to 10.</b> With few extractions the relative frequency gives huge jumps and ' +
               'it can be far from the real value. The probability is not “seen” in a few repetitions: ' +
               'that\'s the reasoning error behind the player fallacy.') +
          nota('<b>The seed.</b> Changing the seed is equivalent to repeating the experiment another day. The numbers ' +
               'they are different, but the final trend is the same: that’s precisely what makes them different ' +
               'use the frequentist definition.') +
          aviso('<b>Limit of the method.</b> Relative frequency never gives the exact value, just an estimate ' +
                'getting better. It demands power <b>repeat</b> the experiment under the same conditions: if the ' +
                'if the event happens only once (for example, “tomorrow will rain”), this path does not work either.');
      });
  };

  /* ==================================================================
     12) razonInsuficiente — el principio de razón insuficiente (4.6.6.1)
     ================================================================== */
  R.razonInsuficiente = function (node) {
    shell(node,
      'The Principle of Insufficient Reason',
      'Bernoulli proposed dividing probability evenly between possibilities when it is not known ' +
      'nothing. The applet takes that principle to the absurd: write hypotheses <b>inconsistent</b> separated by ' +
      'semicolon, for example <code>inhabited; uninhabited</code>, and the probability you assign to each ' +
      'one, for example <code>1/2</code>. Then check if the sum can be 1.',
      [
        { id: 'hip', label: 'Incompatible assumptions (separated by ;)', type: 'area',
          value: 'Mars is inhabited only by men; Mars is inhabited only by women; Mars is inhabited by men and women',
          placeholder: 'habitado; deshabitado' },
        { id: 'p', label: 'Probability assigned to each hypothesis', type: 'text', value: '1/2' },
        { type: 'presets', list: [
          { label: 'Mars: three hypotheses to 1/2',
            apply: function (c) {
              c.hip.value = 'Mars is inhabited only by men; Mars is inhabited only by women; Mars is inhabited by men and women';
              c.p.value = '1/2';
            } },
          { label: 'Two hypotheses to 1/2: coherent',
            apply: function (c) { c.hip.value = 'Mars is inhabited; Mars is uninhabited'; c.p.value = '1/2'; } },
          { label: 'Four hypotheses to 1/2',
            apply: function (c) {
              c.hip.value = 'only bacteria; only plants; only animals; no life';
              c.p.value = '1/2';
            } },
          { label: 'Six-sided die to 1/6: coherent',
            apply: function (c) { c.hip.value = 'sale 1; sale 2; sale 3; sale 4; sale 5; sale 6'; c.p.value = '1/6'; } },
          { label: 'Trout currency: 0.6 and 0.6',
            apply: function (c) { c.hip.value = 'sale cara; sale cruz'; c.p.value = '0,6'; } },
          { label: 'Three 1/3 hypotheses: consistent',
            apply: function (c) { c.hip.value = 'win the local; tie; win the visitor'; c.p.value = '1/3'; } }
        ] }
      ],
      function (v) {
        var trozos = String(v.hip == null ? '' : v.hip).split(/[;\n]+/)
          .map(function (x) { return String(x).trim(); })
          .filter(function (x) { return x !== ''; });
        if (trozos.length < 2)
          throw Error('Write at least two hypotheses separated by semicolon. Example: inhabited; uninhabited');
        if (trozos.length > 8)
          throw Error('With more than eight hypotheses the table becomes unreadable: stay in eight at most.');
        var pu = leeP(v.p, 'The probability assigned to each hypothesis');
        var k = trozos.length;
        var suma = fProd(pu, frac(k, 1));
        var coh = fIgual(suma, frac(1, 1));
        var exceso = fResta(suma, frac(1, 1));
        var justa = frac(1, k);

        var filas = trozos.map(function (t, i) {
          return { celdas: [K('H_{' + (i + 1) + '}'), esc(t), K(fracTex(pu)), K(fracTex(justa))], clase: '' };
        });
        filas.push({ celdas: ['<b>Suma</b>', '<b>' + k + ' incompatible assumptions</b>',
                              '<b>' + K(fracTex(suma)) + '</b>', '<b>1</b>'], clase: 'ap-tot' });

        var fig = barras({
          items: [
            { lab: 'Amount allocated', valor: fVal(suma), txt: fracTxt(suma),
              color: coh ? COL.verde : COL.rojo },
            { lab: 'Maximum allowed', valor: 1, txt: '1', color: COL.guia }
          ],
          max: Math.max(1, fVal(suma)),
          cap: coh ? 'The sum fits right into 1: the distribution is consistent.'
                   : 'The red bar is dropped from the available total: the deal is <b>impossible</b>.',
          label: 'Sum of assigned probabilities'
        });

        var veredicto = coh
          ? bien('<b>Consistent distribution.</b> The ' + k + ' hypotheses are incompatible and their sum is ' +
                 K(fracTex(suma)) + ' = 1, so the distribution does not contradict any property. ' +
                 'Consistent does not mean true: it is still a hypothesis about the world.')
          : mal('<b>Absurd detected.</b> ' + k + ' incompatible assumptions a ' + K(fracTex(pu)) +
                ' each sum ' + K(fracTex(suma)) + ', which ' +
                (fVal(suma) > 1 ? 'goes from 1 in ' + K(fracTex(exceso)) : 'it doesn\'t reach 1, it\'s missing ' +
                 K(fracTex(fResta(frac(1, 1), suma)))) +
                '. And that is impossible: mutually exclusive events that exhaust the possibilities must add up ' +
                'exactamente 1.');

        return fig + tabla(['Hypothesis', 'Question', 'Assigned probability', 'Correct uniform distribution'], filas) +
          veredicto +
          '<div class="mx-info"><b>Bernoulli\'s reasoning, step by step.</b>' +
          pasos([
            'I don’t know anything about Mars, then “inhabited” and “uninhabited” seem just as plausible to me: ' +
              K('P = 1/2') + ' to each.',
            'But I don’t know anything about <b>who </b> inhabits it. By the same principle, each of the ' + k +
              ' the table hypothesis is ' + K(fracTex(pu)) + '.',
            'Adding up leaves ' + K(fracTex(suma)) + '. ' +
              (coh ? 'In this case, it is square.'
                   : 'Contradiction: The <b>itself</b> rule, applied to two different descriptions of the same ' +
                     'problem, gives incompatible results.')
          ]) + '</div>' +
          aviso('<b>Conclusion of the paragraph.</b> Ignorance <b> does not generate</b> equiprobability. Distribute to ' +
                'equal parts “because I know nothing” depends on how you’ve chopped up the possibilities, and ' +
                'cutting is your decision, not a problem fact.') +
          nota('<b>Its real value: negative criterion.</b> The principle does not serve to assign probabilities, ' +
               'but yes to detect inconsistencies: if a distribution “out of ignorance” leads to the sum not ' +
               'okay, that deal is wrong. As a discard test it works; as a source of numbers, no.') +
          nota('<b>And the Laplace limit.</b> The Rule ' + K('P(A) = |A|/|E|') + ' how to calculate <b>if</b> ' +
               'there is no comprobability, but it does not say <b>how to know</b> if there is. This has to be justified by the ' +
               'physical symmetry of the artifact or measuring frequencies.');
      });
  };

  /* ==================================================================
     13) rango — el rango de la probabilidad (4.7.1.1)
     ================================================================== */
  R.rango = function (node) {
    shell(node,
      'The Rank of Probability',
      'Every probability meets ' + K('0 \\le P(A) \\le 1') + 'because ' + K('0 \\le |A| \\le |E|') + '. ' +
      'Write a value in any of the three formats. ' + FORMATO_P + ' The applet puts it on the ' +
      'scale, translates it into all three formats and tells you if it\'s admissible. Test with <code>1,4</code> and ' +
      '<code>-0,2</code> to see the two errors guaranteed.',
      [
        { id: 'p', label: 'Value you want to check', type: 'text', value: '1/4',
          placeholder: '0,25   ·   1/4   ·   25%' },
        { id: 'q', label: 'Reference value to compare', type: 'range', min: 0, max: 1, step: 0.05, value: 0.5 },
        { type: 'presets', list: [
          { label: 'Impossible event: 0', apply: function (c) { c.p.value = '0'; c.q.value = 0.5; } },
          { label: 'As likely as not: 1/2', apply: function (c) { c.p.value = '1/2'; c.q.value = 0.5; } },
          { label: 'Pretty likely: 75%', apply: function (c) { c.p.value = '75%'; c.q.value = 0.5; } },
          { label: 'Safe event: 1', apply: function (c) { c.p.value = '1'; c.q.value = 0.5; } },
          { label: 'Error: 1.4', apply: function (c) { c.p.value = '1,4'; c.q.value = 0.5; } },
          { label: 'Error: -0.2', apply: function (c) { c.p.value = '-0,2'; c.q.value = 0.5; } }
        ] }
      ],
      function (v) {
        var f = leeLibre(v.p, 'The Value');
        var x = fVal(f);
        var q = numero(v.q, 0, 1, 'The reference value');
        var ok = x >= 0 && x <= 1;

        var etiqueta;
        if (!ok) etiqueta = 'unacceptable value';
        else if (x === 0) etiqueta = 'event Impossible';
        else if (x < 0.5) etiqueta = 'unlikely';
        else if (x === 0.5) etiqueta = 'as likely as its opposite';
        else if (x < 1) etiqueta = 'quite likely';
        else etiqueta = 'safe Event';

        var fig = escalaProb([
          { v: x, lab: 'your value: ' + pTxt(f), color: ok ? COL.azul : COL.rojo },
          { v: q, lab: 'referencia: ' + nc(q, 2), color: COL.morado }
        ], ok ? 'Any allowable value falls within the segment. Outside of it there is no chance.'
              : 'The value you have written falls <b>outside</b> of the segment: it cannot be a probability.');

        var tabRef = tabla(['Fraction', 'Decimal', 'Percentage', 'Meaning'], [
          { celdas: [K('0'), K('0'), '0 %', 'Impossible event'], clase: x === 0 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(1, 4))), K(kf(0.25, 2)), '25 %', 'Unlikely'], clase: Math.abs(x - 0.25) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(1, 2))), K(kf(0.5, 1)), '50 %', 'As likely as its opposite'], clase: Math.abs(x - 0.5) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(3, 4))), K(kf(0.75, 2)), '75 %', 'Pretty likely'], clase: Math.abs(x - 0.75) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K('1'), K('1'), '100 %', 'Safe event'], clase: x === 1 ? 'ap-hi' : '' }
        ]);

        var razon = '<div class="mx-info"><b>Where does the range come from?</b> Laplace\'s own rule. ' +
          'As the event ' + K('A') + ' is inside ' + K('E') + ', is met ' + K('0 \\le |A| \\le |E|') +
          ', and dividing between ' + K('|E| > 0') + ':' +
          KD('0 \\le \\dfrac{|A|}{|E|} \\le 1 \\quad \\Longrightarrow \\quad 0 \\le P(A) \\le 1') +
          'The two extremes are reached: ' + K('P(\\varnothing) = 0') + ' and ' + K('P(E) = 1') + '.</div>';

        var comparacion = Math.abs(x - q) < 1e-12
          ? nota('Your value and the reference match: the two events would be just as likely.')
          : nota('Your value is <b>' + (x > q ? 'greater' : 'smaller') + '</b> that the reference ' + K(kf(q, 2)) +
                 ', so the corresponding event is ' + (x > q ? 'more' : 'minus') + ' probable. ' +
                 'The difference is ' + K(kf(Math.abs(x - q), 4)) + '.');

        return fig +
          (ok
            ? bien('<b>Permissible value.</b> ' + K(pTxt(f)) + ' is between 0 and 1: it may be a probability. ' +
                   'Interpretation: <b>' + etiqueta + '</b>. ' + insignia('correcto', 'si'))
            : mal('<b>Courage impossible.</b> ' + K(pTxt(f)) + (x > 1
                ? ' is greater than 1. No probability exceeds 1, because no event can have more cases ' +
                  'favorable as possible. A “150% probability” means nothing.'
                : ' it\'s negative. No probability lower than 0, because no fewer than zero cases can be counted ' +
                  'favorables.') + ' ' + insignia('guaranteed Error', 'no'))) +
          kvs([['Fraction', pTxt(f)], ['Decimal', nc(x, 4)], ['Percentage', nc(100 * x, 2) + ' %'],
               ['Probability of Opposite', ok ? pTxt(fResta(frac(1, 1), f)) : 'does not exist']]) +
          razon + tabRef + comparacion +
          '<div class="mx-info"><b>How to use this in an exam.</b>' +
          pasos([
            'Finish the exercise and <b> look at the number</b> you have obtained.',
            'If it is negative or greater than 1, look no further: there is a safe calculation error. ' +
              'Go back and check the count.',
            'If it is between 0 and 1, it can be correct (although it is not guaranteed): it then goes to the ' +
              'control of the sum of elementary events.'
          ]) + '</div>' +
          aviso('<b>An important nuance.</b> That ' + K('P(A) = 0') + ' does not mean that ' + K('A') +
                ' it is the empty set. When measuring a person’s height at random, “measuring exactly ' +
                '1,750000... m" has probability 0 and yet it is a possible event. In spaces ' +
                'and finite ' + K('P(A) = 0') + ' it is equivalent to ' + K('A = \\varnothing') + '.');
      });
  };

  /* ==================================================================
     14) sumaElementales — la suma de los sucesos elementales (4.7.1.3)
     ================================================================== */
  R.sumaElementales = function (node) {
    shell(node,
      'The Sum of Elementary Events',
      'Elementary events are mutually exclusive with each other and together they cover the sample space, so ' +
      'your odds <b>you have to add 1</b>. Write the results and their probability with two points, ' +
      'separated by commas: <code>1:1/6, 2:1/6, 3:1/6</code>. ' + FORMATO_P + ' ' +
      'It is the most cost-effective error control of the entire issue.',
      [
        { id: 'datos', label: 'Results and their probabilities', type: 'area',
          value: '1:1/6, 2:1/6, 3:1/6, 4:1/6, 5:1/6, 6:1/6',
          placeholder: '1:1/6, 2:1/6   ·   cara:0,5, cruz:0,5   ·   1:50%, X:30%, 2:20%' },
        { type: 'presets', list: [
          { label: 'Uncalled Dice',
            apply: function (c) { c.datos.value = '1:1/6, 2:1/6, 3:1/6, 4:1/6, 5:1/6, 6:1/6'; } },
          { label: 'Dice loaded p(k) = k/21',
            apply: function (c) { c.datos.value = '1:1/21, 2:2/21, 3:3/21, 4:4/21, 5:5/21, 6:6/21'; } },
          { label: '3-2-1 quiniel dice',
            apply: function (c) { c.datos.value = '1:1/2, X:1/3, 2:1/6'; } },
          { label: 'Urn: 3 red, 5 blue, 1 green',
            apply: function (c) { c.datos.value = 'red:3/9, blue:5/9, green:1/9'; } },
          { label: 'Bad deal: 0.3 three times',
            apply: function (c) { c.datos.value = 'A:0,3, B:0,3, C:0,3'; } },
          { label: 'Deal that goes over 1',
            apply: function (c) { c.datos.value = 'face:0.6, cross:0.6'; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.datos, 'the list of results', 12, '1:1/6, 2:1/6');
        var probs = pares.map(function (o) {
          if (o.val === null)
            throw Error('To the result «' + o.lab + '“It lacks probability. Write ' + o.lab + ':1/6, ' +
                        'with two points and the value behind.');
          return leeP(o.val, 'The probability of «' + o.lab + '»');
        });
        var suma = probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1));
        var n = probs.length;
        var ok = fIgual(suma, frac(1, 1));
        var eq = true, i;
        for (i = 1; i < n; i++) if (!fIgual(probs[i], probs[0])) eq = false;

        var filas = pares.map(function (o, j) {
          return { celdas: [esc(o.lab), K(fracTex(probs[j])), K(kf(fVal(probs[j]), 4)), pct(fVal(probs[j]), 2)],
                   clase: '' };
        });
        filas.push({ celdas: ['<b>Suma</b>', '<b>' + K(fracTex(suma)) + '</b>',
                              '<b>' + K(kf(fVal(suma), 4)) + '</b>', '<b>' + pct(fVal(suma), 2) + '</b>'],
                     clase: ok ? 'ap-tot' : 'ap-ko' });

        var fig = barras({
          items: pares.map(function (o, j) {
            return { lab: o.lab, valor: fVal(probs[j]), txt: fracTxt(probs[j]), color: COL.azul };
          }).concat([{ lab: 'SUMA', valor: fVal(suma), txt: fracTxt(suma),
                       color: ok ? COL.verde : COL.rojo }]),
          max: Math.max(1, fVal(suma)),
          cap: 'The last bar is the sum of all the previous ones. It should reach exactly 1.',
          label: 'Elementary Probability and its Sum'
        });

        var normal = probs.map(function (f) { return fDiv(f, suma); });
        var arreglo = ok ? '' :
          '<div class="mx-info"><b>How it\'s fixed.</b> If the numbers come from weights and not probabilities, ' +
          '<b> are normalized</b> by dividing by the sum:' +
          tabla(['Result', 'Value given', 'Standardized value'],
            pares.map(function (o, j) {
              return [esc(o.lab), K(fracTex(probs[j])), K(fracTex(normal[j]))];
            }).concat([['<b>Suma</b>', '<b>' + K(fracTex(suma)) + '</b>',
                        '<b>' + K(fracTex(normal.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) + '</b>']])) +
          '</div>';

        return fig + tabla(['Elementary event', 'Probability', 'Decimal', 'Percentage'], filas) +
          (ok
            ? bien('<b>Valid delivery.</b> ' + K(probs.map(function (f) { return fracTex(f); }).join(' + ') +
                   ' = ' + fracTex(suma)) + '. The sum is worth 1, as it should be. ' + insignia('control Passed', 'si'))
            : mal('<b>Deal impossible.</b> The sum is worth ' + K(fracTex(suma) + ' = ' + kf(fVal(suma), 4)) +
                  ', and not 1. ' + (fVal(suma) > 1
                    ? 'You\'ve passed on ' + K(fracTex(fResta(suma, frac(1, 1)))) + ': you have distributed more ' +
                      'probability of what exists.'
                    : 'You\'re missing ' + K(fracTex(fResta(frac(1, 1), suma))) + 'There is a part of the space ' +
                      'unassigned sample, or you have forgotten a result.') + ' ' +
                  insignia('failed Control', 'no'))) +
          arreglo +
          '<div class="mx-info"><b>Why does it have to be 1.</b> The ' + n + ' elementary events are ' +
          'inconsistent two to two and their union is everything ' + K('E') + '. By the rule of addition:' +
          KD('P(e_1) + P(e_2) + \\cdots + P(e_{' + n + '}) = P(E) = 1') + '</div>' +
          (eq
            ? bien('They are all worth the same, ' + K(fracTex(probs[0])) + 'Then the experiment is ' +
                   '<b>regular</b>. In a regular experiment with ' + n + ' the results, each one is worth ' +
                   'forzosamente ' + K(fracTex(frac(1, n))) + '.')
            : nota('The values are not all the same: experiment <b> is not</b> regular. That\'s perfect ' +
                   'legitimate (the loaded die is like that), but it means you can\'t use Laplace by counting ' +
                   'resultados.')) +
          aviso('<b>Always use it as a closure.</b> In any exercise in which you distribute probabilities between ' +
                'several cases   a table, a tree, a tricked die   add up at the end. If not 1, there is an error ' +
                'sure, and you still have time to find it.');
      });
  };

  /* ==================================================================
     15) alMenos — la estrategia del «al menos» (4.7.2.1)
     ================================================================== */
  R.alMenos = function (node) {
    shell(node,
      'The “at least” strategy',
      'When the statement says "<b>at least</b> one...", calculating directly forces to add many cases. ' +
      'But the opposite is one thing:<b>none</b>». Write the probability of success in a ' +
      'repetition, for example <code>1/6</code> to get a six with a die, and the number of repetitions ' +
      'for example <code>3 </code>.',
      [
        { id: 'p', label: 'Probability of success in one repetition', type: 'text', value: '1/6',
          placeholder: '1/6   ·   0,5   ·   25%' },
        { id: 'n', label: 'Number of repetitions', type: 'range', min: 1, max: 12, step: 1, value: 3 },
        { id: 'preg', label: 'Event you want to calculate', type: 'select', value: 'almenos1', options: [
          { value: 'almenos1', label: 'At least one success' },
          { value: 'ninguno', label: 'No Success' },
          { value: 'todos', label: 'They are all successful' }
        ] },
        { type: 'presets', list: [
          { label: 'Given 3 times: at least a six',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 3; c.preg.value = 'almenos1'; } },
          { label: 'Coin 5 times: at least one side',
            apply: function (c) { c.p.value = '1/2'; c.n.value = 5; c.preg.value = 'almenos1'; } },
          { label: 'Given 3 times: no six',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 3; c.preg.value = 'ninguno'; } },
          { label: 'Given 10 times: at least a six',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 10; c.preg.value = 'almenos1'; } },
          { label: 'One time: no shortcut',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 1; c.preg.value = 'almenos1'; } },
          { label: 'Currency 3 times: all faces',
            apply: function (c) { c.p.value = '1/2'; c.n.value = 3; c.preg.value = 'todos'; } }
        ] }
      ],
      function (v) {
        var p = leeP(v.p, 'The probability of success');
        var n = entero(v.n, 1, 12, 'The number of repetitions');
        var q = fResta(frac(1, 1), p);
        var qn = frac(1, 1), pn = frac(1, 1), i;
        for (i = 0; i < n; i++) {
          qn = fProd(qn, q);
          pn = fProd(pn, p);
          if (!Number.isSafeInteger(qn.d) || !Number.isSafeInteger(pn.d))
            throw Error('With this probability and ' + n + ' repetitions the denominators become enormous and ' +
                        'they are no longer accurate. Lower the number of repetitions or use a simpler fraction ' +
                        'like 1/2 or 1/6.');
        }
        var alMenos1 = fResta(frac(1, 1), qn);
        var elegido = { almenos1: { p: alMenos1, lab: 'at least one success in ' + n + ' repeticiones' },
                        ninguno: { p: qn, lab: 'no success in ' + n + ' repeticiones' },
                        todos: { p: pn, lab: 'the ' + n + ' they are successful' } }[v.preg];

        var arb = null;
        if (n <= 3) {
          var construye = function (nivel) {
            if (nivel === n) return { lab: '', hojaTxt: '' };
            var e = construye(nivel + 1), f = construye(nivel + 1);
            return { lab: 'tirada ' + (nivel + 1), hijos: [
              { lab: 'success', p: p, color: COL.azul, hijos: e.hijos, hojaTxt: e.hijos ? '' : 'there is success' },
              { lab: 'fallo', p: q, color: COL.rojo, hijos: f.hijos, hojaTxt: f.hijos ? '' : 'no Success' }
            ] };
          };
          arb = arbol(construye(0), {
            cap: 'From the ' + Math.pow(2, n) + ' branches, only <b>a</b> it leads to “no success”: the one that fails ' +
                 'every time. That’s why the opposite is so comfortable.',
            comprueba: true, label: 'Tree of Life ' + n + ' repeticiones'
          });
        }

        var filas = [];
        var qk = frac(1, 1);
        for (i = 1; i <= n; i++) {
          qk = fProd(qk, q);
          filas.push({
            celdas: [String(i), K(fracTex(qk)), K(fracTex(fResta(frac(1, 1), qk))),
                     K(kf(1 - fVal(qk), 4))],
            clase: i === n ? 'ap-hi' : ''
          });
        }

        var fig = barras({
          items: [
            { lab: 'No Success', valor: fVal(qn), txt: fracTxt(qn), color: COL.rojo },
            { lab: 'At least one', valor: fVal(alMenos1), txt: fracTxt(alMenos1), color: COL.verde }
          ],
          max: 1,
          cap: 'The two bars are opposite events: together they fill exactly the total.',
          label: 'Split between “none” and “at least one”'
        });

        return '<div class="mx-info"><b>Step 1: Identify the opposite event.</b> ' +
          'Si ' + K('A = ') + 'At least one success, then ' + K('\\overline{A} = ') +
          '“No success,” that is, failure ' + n + ' times.</div>' +
          '<div class="mx-info"><b>Step 2: Calculate the opposite.</b> Repetitions are independent as well ' +
          'that the probabilities multiply:' +
          KD('P(\\overline{A}) = \\left(' + fracTex(q) + '\\right)^{' + n + '} = ' + fracTex(qn) +
             ' \\approx ' + kf(fVal(qn), 4)) + '</div>' +
          '<div class="mx-info"><b>Step 3: Proceed to the requested event.</b>' +
          KD('P(A) = 1 - P(\\overline{A}) = 1 - ' + fracTex(qn) + ' = ' + fracFull(alMenos1)) + '</div>' +
          resultado(fracTxt(elegido.p) + ' = ' + nc(fVal(elegido.p), 4), 'P(' + elegido.lab + ')') +
          fig + (arb || '') +
          tabla(['Repetitions n', 'P(no success)', 'P(at least one)', 'Value'], filas) +
          kvs([['P(success in one)', fracTxt(p)], ['P(failure in one)', fracTxt(q)],
               ['P(no success)', fracTxt(qn)], ['P(at least one)', fracTxt(alMenos1)],
               ['P(success)', fracTxt(pn)]]) +
          bien('<b>Control.</b> ' + K(fracTex(qn) + ' + ' + fracTex(alMenos1) + ' = ' +
               fracTex(fSuma(qn, alMenos1))) + '. Dos sucesos contrarios siempre suman 1.') +
          nota('<b>Why the shortcut is worth it.</b> Calculating “at least one” head-on would require adding the ' +
               'cases of exactly one, exactly two, ..., exactly ' + n + ' successes. The opposite is ' +
               'a single product. The greater it is ' + K('n') + ', the shortcut is more profitable.') +
          nota('<b>Look at the table.</b> Growing up ' + K('n') + 'The probability of “at least one” goes up ' +
               'approaches 1, but never comes: repeat much makes success almost certain, not sure.') +
          aviso('<b>Translation of keywords.</b> “At least one” = “Not one.” “At most one.” = ' +
                '“None or exactly one.” =  “At least one.” It always translates to a set or ' +
                'the opposite before calculating.');
      });
  };

  /* ==================================================================
     16) sumaIncompatibles — regla de la suma con incompatibles (4.7.3.1)
     ================================================================== */
  R.sumaIncompatibles = function (node) {
    shell(node,
      'The rule of summation with mutually exclusive events',
      'If two events <b>they cannot happen at the same time</b> (' + K('A \\cap B = \\varnothing') + '), their cases ' +
      'they do not overlap and it is enough to add them: ' + K('P(A \\cup B) = P(A) + P(B)') + '. ' +
      'Write events mutually exclusive with probability, separated by commas: ' +
      '<code>out 2:1/6, out 3:1/6</code>. ' + FORMATO_P,
      [
        { id: 'datos', label: 'Mutually exclusive events and their odds', type: 'area',
          value: 'out 2:1/6, out 3:1/6',
          placeholder: 'output 2:1/6, Output 3:1/6 · Red:3/9, Green:1/9' },
        { type: 'presets', list: [
          { label: 'Dice: Exit 2 or Exit 3',
            apply: function (c) { c.datos.value = 'out 2:1/6, out 3:1/6'; } },
          { label: 'Urn 3-5-1: red or green',
            apply: function (c) { c.datos.value = 'red:3/9, green:1/9'; } },
          { label: 'Deck: ace of golds or ace of cups',
            apply: function (c) { c.datos.value = 'ace of Golds: 1/40, Ace of Cups: 1/40'; } },
          { label: 'Called Dice: Exit 2 or Exit 3',
            apply: function (c) { c.datos.value = 'out 2:6/30, out 3:4/30'; } },
          { label: 'Three events: P(B) = 2P(A)',
            apply: function (c) { c.datos.value = 'A:0,2, B:0,4'; } },
          { label: 'The four sticks: add 1',
            apply: function (c) { c.datos.value = 'golds:1/4, Cups:1/4, Swords:1/4, Staffs:1/4'; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.datos, 'the list of events', 6, 'out 2:1/6, out 3:1/6');
        var probs = pares.map(function (o) {
          if (o.val === null)
            throw Error('At the event «' + o.lab + '“It lacks probability. Write ' + o.lab + ':1/6.');
          return leeP(o.val, 'The probability of «' + o.lab + '»');
        });
        var suma = probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1));
        if (fVal(suma) > 1 + 1e-12)
          throw Error('These events cannot be mutually exclusive: their odds add up ' + pTxt(suma) +
                      'More than 1. If they do not overlap, the sum can never exceed the total.');
        var n = probs.length;
        var resto = fResta(frac(1, 1), suma);

        var figVenn = venn({
          n: 2, pinta: ['a', 'b'],
          color: { a: COL.azulClaro, b: '#ffcdd2' },
          nombres: [pares[0].lab.slice(0, 10), pares[1] ? pares[1].lab.slice(0, 10) : 'B'],
          cap: 'Mutually exclusive events: the two regions do not touch, so there is nothing to discount. ' +
               'The intersection is ' + K('\\varnothing') + ' and ' + K('P(A \\cap B) = 0') + '.',
          label: 'Venn\'s diagram of two mutually exclusive events'
        });

        var figBarras = barras({
          items: pares.map(function (o, j) {
            return { lab: o.lab, valor: fVal(probs[j]), txt: fracTxt(probs[j]), color: COL.azul };
          }).concat([
            { lab: 'UNION', valor: fVal(suma), txt: fracTxt(suma), color: COL.verde },
            { lab: 'Rest of E', valor: fVal(resto), txt: fracTxt(resto), color: COL.guia }
          ]),
          max: 1,
          cap: 'The bar of the union is exactly the sum of the above: the pieces are placed one ' +
               'behind another without stepping on.',
          label: 'Sum of probabilities of mutually exclusive events'
        });

        var cuentas = probs.map(function (f) { return fracTex(f); }).join(' + ');

        return figVenn + figBarras +
          tabla(['Event', 'Probability', 'Decimal'],
            pares.map(function (o, j) {
              return [esc(o.lab), K(fracTex(probs[j])), K(kf(fVal(probs[j]), 4))];
            }).concat([{ celdas: ['<b>Union</b>', '<b>' + K(fracTex(suma)) + '</b>',
                                  '<b>' + K(kf(fVal(suma), 4)) + '</b>'], clase: 'ap-tot' }])) +
          '<div class="mx-info"><b>Rule of sum for incompatibles.</b>' +
          KD('P\\left(' + pares.map(function (o, j) { return 'A_{' + (j + 1) + '}'; }).join(' \\cup ') + '\\right) = ' +
             cuentas + ' = ' + fracFull(suma)) + '</div>' +
          resultado(fracTxt(suma) + ' = ' + nc(fVal(suma), 4), 'P of the Union ' + n + ' events') +
          '<div class="mx-info"><b>Where it comes from.</b> With Laplace it is obvious: yes ' + K('A') + ' and ' + K('B') +
          ' they don\'t share any results, so ' + K('|A \\cup B| = |A| + |B|') + ', and dividing between ' +
          K('|E|') + ':' + KD('P(A \\cup B) = \\dfrac{|A| + |B|}{|E|} = \\dfrac{|A|}{|E|} + \\dfrac{|B|}{|E|} = P(A) + P(B)') +
          '</div>' +
          (fIgual(suma, frac(1, 1))
            ? bien('The events add up to exactly 1: In addition to being mutually exclusive, they form a <b>complete System</b> ' +
                   'which exhausts the sample space. Each result of ' + K('E') + ' it is in one and only one of them.')
            : nota('There remains a remainder of ' + K(fracTex(resto)) + ' probability outside of these events: ' +
                   'not exhaust the sample space, but leave the part uncovered ' +
                   K('\\overline{A_1 \\cup \\cdots \\cup A_{' + n + '}}') + '.')) +
          nota('<b>It is Rule 2 of the Trees.</b> When in a tree you add the probabilities of several ' +
               'you were using this rule: every path is an event ' +
               'inconsistent with others.') +
          aviso('<b>Before adding, check for incompatibility.</b> Adding more when events ' +
                '<b>yes</b> can occur at once is the most frequent error of the subject: you count twice the ' +
                'common part. For that case there is the general rule, with its subtraction.');
      });
  };

  /* ==================================================================
     17) sumaGeneral — regla de la suma en el caso general (4.7.3.2)
     ================================================================== */
  R.sumaGeneral = function (node) {
    shell(node,
      'Sum rule in the general case',
      'When the events <b> can occur at once</b>, add up twice the common area without further ado. The ' +
      'the correct formula is ' + K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)') + '. ' +
      'Write the three data, for example <code>0.7</code>, <code>0.4</code> and <code>0.28</code> ' +
      '(example of brown hair and light eyes). ' + FORMATO_P,
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,7', placeholder: '0,7   ·   7/10   ·   70%' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,4' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '0,28' },
        { type: 'presets', list: [
          { label: 'Dark hair and light eyes',
            apply: function (c) { c.pa.value = '0,7'; c.pb.value = '0,4'; c.pi.value = '0,28'; } },
          { label: 'Glasses and light eyes',
            apply: function (c) { c.pa.value = '0,6'; c.pb.value = '0,6'; c.pi.value = '0,52'; } },
          { label: 'Sport and instrument',
            apply: function (c) { c.pa.value = '0,60'; c.pb.value = '0,45'; c.pi.value = '0,25'; } },
          { label: 'Exercise data: 0.4 · 0.3 · 0.1',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,3'; c.pi.value = '0,1'; } },
          { label: 'Fractions: 1/2 · 1/3 · 1/6',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.pi.value = '1/6'; } },
          { label: 'Inconsistent: Intersection 0',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,2'; c.pi.value = '0'; } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pa, 'P(A)'), pB = leeP(v.pb, 'P(B)'), pI = leeP(v.pi, 'P(A \u2229 B)');
        var pU = coherente(pA, pB, pI);
        var mal_ = fSuma(pA, pB);
        var soloA = fResta(pA, pI), soloB = fResta(pB, pI);
        var fuera = fResta(frac(1, 1), pU);
        var incomp = fVal(pI) === 0;
        var indep = fIgual(pI, fProd(pA, pB));

        var figVenn = venn({
          n: 2, pinta: ['a', 'ab', 'b'],
          color: { a: COL.azulClaro, ab: COL.morado, b: '#ffcdd2' },
          cap: 'The purple area is ' + K('A \\cap B') + ', probably ' + K(pTex(pI)) +
               '. If you add ' + K('P(A) + P(B)') + ' the Accounts <b>twice</b>: that is why one has to be subtracted.',
          label: 'Venn diagram of the union of two consistent events'
        });

        var figBarras = barras({
          items: [
            { lab: 'Solo A', valor: fVal(soloA), txt: pTxt(soloA), color: COL.azul },
            { lab: 'A y B', valor: fVal(pI), txt: pTxt(pI), color: COL.morado },
            { lab: 'Solo B', valor: fVal(soloB), txt: pTxt(soloB), color: COL.rojo },
            { lab: 'Union', valor: fVal(pU), txt: pTxt(pU), color: COL.verde },
            { lab: 'Naive sum', valor: fVal(mal_), txt: pTxt(mal_), color: COL.naranja }
          ],
          max: Math.max(1, fVal(mal_)),
          cap: 'The “Naive Sum” ' + K('P(A) + P(B) = ' + pTex(mal_)) + ' it happens exactly in ' +
               K(pTex(pI)) + 'The piece counted twice.',
          label: 'Decomposition of the union'
        });

        return figVenn +
          '<div class="mx-info"><b>Application of the formula.</b>' +
          KD('P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = ' + pTex(pA) + ' + ' + pTex(pB) + ' - ' + pTex(pI) +
             ' = ' + pTex(pU)) + '</div>' +
          resultado(pTxt(pU), 'P(A \u222A B)') +
          figBarras +
          tabla4(pI, soloA, soloB, fuera, {
            cap: 'The same data seen as a table: the union are the three boxes that are not ' +
                 K('\\overline{A} \\cap \\overline{B}') + 'I mean, ' + K('1 - ' + pTex(fuera) + ' = ' + pTex(pU)) + '.'
          }) +
          kvs([['P(A)', pTxt(pA)], ['P(B)', pTxt(pB)], ['P(A \u2229 B)', pTxt(pI)],
               ['P(A \u222A B)', pTxt(pU)], ['Sum without subtraction', pTxt(mal_)],
               ['Mistake you would make', pTxt(pI)]]) +
          (incomp
            ? bien('With ' + K('P(A \\cap B) = 0') + ' events are <b>mutually exclusive</b> and the general formula ' +
                   'it comes down to the simple sum: ' + K(pTex(pA) + ' + ' + pTex(pB) + ' = ' + pTex(pU)) + '. ' +
                   'The rule of addition with incompatibles is a particular case of this.')
            : mal('<b>You can\'t add without subtracting.</b> ' + K('P(A) + P(B) = ' + pTex(mal_)) +
                  ' count twice the people in both categories. ' +
                  (fVal(mal_) > 1 ? 'In fact, the result goes from 1, which reveals the error at first glance.'
                                  : 'Although the result seems acceptable, it is wrong for ' + K(pTex(pI)) + '.'))) +
          '<div class="mx-info"><b>Demonstration with counts.</b> Counting ' + K('|A| + |B|') +
          ' the elements of ' + K('A \\cap B') + ' count twice, then ' +
          KD('|A \\cup B| = |A| + |B| - |A \\cap B|') +
          'and dividing everything between ' + K('|E|') + ' you get the rule. The properties of probability ' +
          'are not new formulas: they are properties of the <b>count</b> divided between ' + K('|E|') + '.</div>' +
          (indep
            ? nota('<b>Fun fact.</b> Here ' + K('P(A) \\cdot P(B) = ' + pTex(fProd(pA, pB)) + ' = P(A \\cap B)') +
                   ', so the two events are <b>independent</b>: knowing what happens doesn’t change the ' +
                   'probability of the other. You will study it in detail in Conditioned Probability.')
            : nota('<b>Fun fact.</b> ' + K('P(A) \\cdot P(B) = ' + pTex(fProd(pA, pB))) + ' and instead ' +
                   K('P(A \\cap B) = ' + pTex(pI)) + '. When they do not match, the events are <b>dependent</b>: ' +
                   'knowing that one has occurred changes the probability of the other.')) +
          aviso('<b>Final control.</b> Always check that ' + K('P(A \\cap B) \\le P(A)') + ', which ' +
                K('P(A \\cap B) \\le P(B)') + ' and that ' + K('P(A \\cup B) \\le 1') + '. If a statement ' +
                'if any of the three are missing, the data are contradictory.');
      });
  };

  /* ==================================================================
     18) cuatroRegiones — las cuatro regiones del diagrama de Venn (4.7.3.3)
     ================================================================== */
  R.cuatroRegiones = function (node) {
    shell(node,
      'The four regions of the Venn diagram',
      'Two events divide the sample space into <b>four</b> pieces that do not step on and cover everything: ' +
      K('A \\cap B') + ', ' + K('A \\cap \\overline{B}') + ', ' + K('\\overline{A} \\cap B') + ' and ' +
      K('\\overline{A} \\cap \\overline{B}') + '. Your four probabilities add up to 1. ' +
      'Gives two marginals and one more datum  the intersection or junction  and the applet populates the table as a ' +
      'sudoku. Example: <code>0.7</code>, <code>0.4</code> and intersection <code>0.28</code>.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,7' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,4' },
        { id: 'modo', label: 'Third data', type: 'select', value: 'int', options: [
          { value: 'int', label: 'I know P(A ∩ B)' },
          { value: 'uni', label: 'I know P(A ∪ B)' }
        ] },
        { id: 'p3', label: 'Value of the third data', type: 'text', value: '0,28' },
        { type: 'presets', list: [
          { label: 'Dark and light eyes: 0.7 · 0.4 · 0.28',
            apply: function (c) { c.pa.value = '0,7'; c.pb.value = '0,4'; c.modo.value = 'int'; c.p3.value = '0,28'; } },
          { label: 'Glasses and clear eyes: 0.6 · 0.6 · 0.52',
            apply: function (c) { c.pa.value = '0,6'; c.pb.value = '0,6'; c.modo.value = 'int'; c.p3.value = '0,52'; } },
          { label: 'Sport and instrument: union 0.80',
            apply: function (c) { c.pa.value = '0,60'; c.pb.value = '0,45'; c.modo.value = 'uni'; c.p3.value = '0,80'; } },
          { label: 'Fractions: 1/2 · 1/3 with 2/3 bond',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.modo.value = 'uni'; c.p3.value = '2/3'; } },
          { label: 'Exercise: 0.4 · 0.5 · 0.2',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,5'; c.modo.value = 'int'; c.p3.value = '0,2'; } },
          { label: 'Inconsistent: Intersection 0',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,45'; c.modo.value = 'int'; c.p3.value = '0'; } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pa, 'P(A)'), pB = leeP(v.pb, 'P(B)');
        var dato = leeP(v.p3, 'The third data');
        var pI, pU;
        if (v.modo === 'int') {
          pI = dato; pU = coherente(pA, pB, pI);
        } else {
          pU = dato;
          if (fVal(pU) < Math.max(fVal(pA), fVal(pB)) - 1e-12)
            throw Error('Impossible: the union ' + pTxt(pU) + ' it cannot be less than ' +
                        (fVal(pA) > fVal(pB) ? 'P(A) = ' + pTxt(pA) : 'P(B) = ' + pTxt(pB)) +
                        'because every event is within the union.');
          pI = fResta(fSuma(pA, pB), pU);
          if (fVal(pI) < -1e-12)
            throw Error('Impossible: this data would result in a negative intersection. Lower the union or raise ' +
                        'the probability of A and B.');
          coherente(pA, pB, pI);
        }
        var r11 = pI, r12 = fResta(pA, pI), r21 = fResta(pB, pI);
        var r22 = fResta(frac(1, 1), fSuma(fSuma(r11, r12), r21));
        var suma4 = fSuma(fSuma(r11, r12), fSuma(r21, r22));

        var etq = [pTxt(r11), pTxt(r12), pTxt(r21), pTxt(r22)];
        var figVenn = venn({
          n: 2, pinta: ['a', 'ab', 'b', 'out'],
          color: { a: COL.azulClaro, ab: COL.morado, b: '#ffcdd2', out: '#eef2f4' },
          E: etq, A: [etq[0], etq[1]], B: [etq[0], etq[2]],
          cap: 'The four regions with their probability written inside. None of them overlap with each other ' +
               'all cover the rectangle: that\'s why they add up to 1.',
          label: 'The four regions of a Venn diagram with two events'
        });

        var figBarras = barras({
          items: [
            { lab: 'A y B', valor: fVal(r11), txt: pTxt(r11), color: COL.morado },
            { lab: 'A but not B', valor: fVal(r12), txt: pTxt(r12), color: COL.azul },
            { lab: 'B but not A', valor: fVal(r21), txt: pTxt(r21), color: COL.rojo },
            { lab: 'Neither A nor B', valor: fVal(r22), txt: pTxt(r22), color: COL.guia }
          ],
          max: 1,
          cap: 'The four pieces of the puzzle. Matched one after another measure exactly 1.',
          label: 'Probability of each of the four regions'
        });

        return figVenn +
          tabla4(r11, r12, r21, r22, {
            cap: 'Double-entry table: the statement data are in the margins and the four regions ' +
                 'inside. It is filled in as a sudoku: each row y each column should square.'
          }) +
          figBarras +
          '<div class="mx-info"><b>How it is filled, step by step.</b>' +
          pasos([
            'Place the <b>total</b> 1 in the lower right corner and the marginals ' +
              K('P(A) = ' + pTex(pA)) + ' and ' + K('P(B) = ' + pTex(pB)) + ' in its margin.',
            v.modo === 'int'
              ? 'Write the intersection data in the center box: ' + K('P(A \\cap B) = ' + pTex(pI)) + '.'
              : 'Get the intersection with the sum rule: ' +
                K('P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ' + pTex(pA) + ' + ' + pTex(pB) + ' - ' +
                  pTex(pU) + ' = ' + pTex(pI)) + '.',
            'Complete with rests: ' + K('P(A \\cap \\overline{B}) = P(A) - P(A \\cap B) = ' + pTex(r12)) + ' and ' +
              K('P(\\overline{A} \\cap B) = P(B) - P(A \\cap B) = ' + pTex(r21)) + '.',
            'The last box comes out of the total: ' +
              K('P(\\overline{A} \\cap \\overline{B}) = 1 - P(A \\cup B) = 1 - ' + pTex(pU) + ' = ' + pTex(r22)) + '.'
          ]) + '</div>' +
          kvs([['A y B', pTxt(r11)], ['A but not B', pTxt(r12)], ['B but not A', pTxt(r21)],
               ['Neither A nor B', pTxt(r22)], ['Union', pTxt(pU)]]) +
          bien('<b>Mandatory control.</b>' +
               KD('P(A \\cap B) + P(A \\cap \\overline{B}) + P(\\overline{A} \\cap B) + P(\\overline{A} \\cap \\overline{B}) = ' +
                  pTex(r11) + ' + ' + pTex(r12) + ' + ' + pTex(r21) + ' + ' + pTex(r22) + ' = ' + pTex(suma4)) +
               'If this sum did not yield 1, there would be an error in the table.') +
          nota('<b>Why this table solves almost everything.</b> Any questions about ' + K('A') + ' and ' +
               K('B') + ' – union, intersection, opposites, differences, “only one of the two” ' +
               'directly by adding squares. With the filled table you do not need to remember formulas: ' +
               K('P(\\overline{A} \\cup \\overline{B})') + 'For example, it is the three boxes that are not ' +
               'central, that is ' + K('1 - ' + pTex(r11) + ' = ' + pTex(fResta(frac(1, 1), r11))) + '.') +
          aviso('<b>Examination Council.</b> As soon as a problem speaks of two characteristics of a population ' +
                '(“70% is brown, 40% has clear eyes, 28% both”), draws this chart ' +
                'before calculating anything. It is faster and safer than applying memory formulas.');
      });
  };

  /* ==================================================================
     19) haciaAtras — trabajar hacia atrás (4.7.3.8)
     ================================================================== */
  R.haciaAtras = function (node) {
    shell(node,
      'Work backwards',
      'The rule of addition is an equation with four numbers: ' +
      K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)') + '. If you know three, the fourth one clears. ' +
      'Write down the data you have and leave <b>one</b> blank or with a question: ' +
      '<code>?</code>. The applet solves for it y completes the table of the four regions.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,65', placeholder: '0,65   ·   ?' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,47' },
        { id: 'pu', label: 'P(A \u222A B)', type: 'text', value: '0,88' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '?' },
        { type: 'presets', list: [
          { label: 'Swimming: the intersection is missing',
            title: 'A = under 30 years old, B = boy',
            apply: function (c) { c.pa.value = '0,65'; c.pb.value = '0,47'; c.pu.value = '0,88'; c.pi.value = '?'; } },
          { label: 'The Union is Missing',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,5'; c.pu.value = '?'; c.pi.value = '0,2'; } },
          { label: 'Fractions: missing intersection',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.pu.value = '2/3'; c.pi.value = '?'; } },
          { label: 'Foul P(B)',
            apply: function (c) { c.pa.value = '0,60'; c.pb.value = '?'; c.pu.value = '0,80'; c.pi.value = '0,25'; } },
          { label: 'Foul P(A)',
            apply: function (c) { c.pa.value = '?'; c.pb.value = '0,3'; c.pu.value = '0,6'; c.pi.value = '0,1'; } },
          { label: 'Inconsistent: lack of union',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,2'; c.pu.value = '?'; c.pi.value = '0'; } }
        ] }
      ],
      function (v) {
        var campos = [
          { id: 'pa', tex: 'P(A)', raw: v.pa },
          { id: 'pb', tex: 'P(B)', raw: v.pb },
          { id: 'pu', tex: 'P(A \\cup B)', raw: v.pu },
          { id: 'pi', tex: 'P(A \\cap B)', raw: v.pi }
        ];
        var vacios = campos.filter(function (c) {
          var s = String(c.raw == null ? '' : c.raw).trim();
          return s === '' || s === '?' || s === 'x';
        });
        if (vacios.length === 0)
          throw Error('You have written down the four facts: there is nothing left to clear. Leave one blank or ' +
                      'write ? in which you want to calculate.');
        if (vacios.length > 1)
          throw Error('You have left ' + vacios.length + ' data without writing. The sum rule only allows ' +
                      'clear <b>one</b>: fill in the others.');
        var falta = vacios[0].id;
        var val = {};
        campos.forEach(function (c) {
          if (c.id !== falta) val[c.id] = leeP(c.raw, c.tex.replace(/\\c(up|ap)/, ' or '));
        });

        var despeje;
        if (falta === 'pu') {
          coherente(val.pa, val.pb, val.pi);
          val.pu = fResta(fSuma(val.pa, val.pb), val.pi);
          despeje = 'P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = ' + pTex(val.pa) + ' + ' + pTex(val.pb) +
                    ' - ' + pTex(val.pi) + ' = ' + pTex(val.pu);
        } else if (falta === 'pi') {
          val.pi = fResta(fSuma(val.pa, val.pb), val.pu);
          if (fVal(val.pi) < -1e-12)
            throw Error('From this data would emerge a negative intersection (' + pTxt(val.pi) + '), and that\'s ' +
                        'impossible. The data in the statement are contradicted: check the union.');
          coherente(val.pa, val.pb, val.pi);
          despeje = 'P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ' + pTex(val.pa) + ' + ' + pTex(val.pb) +
                    ' - ' + pTex(val.pu) + ' = ' + pTex(val.pi);
        } else if (falta === 'pa') {
          val.pa = fResta(fSuma(val.pu, val.pi), val.pb);
          if (fVal(val.pa) < -1e-12 || fVal(val.pa) > 1 + 1e-12)
            throw Error('From this data would emerge P(A) = ' + pTxt(val.pa) + 'outside the interval [0, 1]: ' +
                        'the data is incompatible.');
          coherente(val.pa, val.pb, val.pi);
          despeje = 'P(A) = P(A \\cup B) + P(A \\cap B) - P(B) = ' + pTex(val.pu) + ' + ' + pTex(val.pi) +
                    ' - ' + pTex(val.pb) + ' = ' + pTex(val.pa);
        } else {
          val.pb = fResta(fSuma(val.pu, val.pi), val.pa);
          if (fVal(val.pb) < -1e-12 || fVal(val.pb) > 1 + 1e-12)
            throw Error('From this data would emerge P(B) = ' + pTxt(val.pb) + 'outside the interval [0, 1]: ' +
                        'the data is incompatible.');
          coherente(val.pa, val.pb, val.pi);
          despeje = 'P(B) = P(A \\cup B) + P(A \\cap B) - P(A) = ' + pTex(val.pu) + ' + ' + pTex(val.pi) +
                    ' - ' + pTex(val.pa) + ' = ' + pTex(val.pb);
        }

        var r11 = val.pi, r12 = fResta(val.pa, val.pi), r21 = fResta(val.pb, val.pi);
        var r22 = fResta(frac(1, 1), val.pu);
        var nombreFalta = { pa: 'P(A)', pb: 'P(B)', pu: 'P(A \u222A B)', pi: 'P(A \u2229 B)' }[falta];

        var figVenn = venn({
          n: 2, pinta: ['a', 'ab', 'b', 'out'],
          color: { a: COL.azulClaro, ab: COL.morado, b: '#ffcdd2', out: '#eef2f4' },
          E: [pTxt(r11), pTxt(r12), pTxt(r21), pTxt(r22)],
          A: [pTxt(r11), pTxt(r12)], B: [pTxt(r11), pTxt(r21)],
          cap: 'Complete situation once the missing data was cleared.',
          label: 'Venn diagram with the four regions already calculated'
        });

        return '<div class="mx-info"><b>Missing fact:</b> ' + nombreFalta + '. ' +
          'It is solve for from the rule of addition:' + KD(despeje) + '</div>' +
          resultado(pTxt(val[falta]), nombreFalta) +
          figVenn +
          tabla4(r11, r12, r21, r22, {
            cap: 'With the data clear, the table is completed in full and answers any other questions.'
          }) +
          kvs([['P(A)', pTxt(val.pa)], ['P(B)', pTxt(val.pb)], ['P(A \u222A B)', pTxt(val.pu)],
               ['P(A \u2229 B)', pTxt(val.pi)],
               ['P(A) - P(A \u2229 B)', pTxt(r12)], ['P(B) - P(A \u2229 B)', pTxt(r21)]]) +
          '<div class="mx-info"><b>The example of the swimming club.</b> Of the members, 65 percent have less than ' +
          '30 years (' + K('A') + ') and 53% are girls. It is also known that ' +
          K('P(\\overline{B} \\cup A) = 0{,}88') + 'where ' + K('B') + ' it’s “being a girl.” ' +
          pasos([
            'Translate what you get: If 53% are girls, then ' +
              K('P(\\overline{B}) = 1 - 0{,}53 = 0{,}47') + ' they\'re kids.',
            'Apply the rule of addition to “boy” and “less than 30” events: ' +
              K('0{,}88 = 0{,}47 + 0{,}65 - P(\\overline{B} \\cap A)') + '.',
            'Clear: ' + K('P(\\overline{B} \\cap A) = 0{,}47 + 0{,}65 - 0{,}88 = 0{,}24') +
              '24% are children under 30.',
            'This is what the statement usually calls for: ' +
              K('P(B \\cap A) = P(A) - P(\\overline{B} \\cap A) = 0{,}65 - 0{,}24 = 0{,}41') +
              '41% are girls under the age of 30.'
          ]) + 'The “Swimming” preset loads exactly these numbers with ' + K('B = \\text{boy}') + '.</div>' +
          bien('<b>Control.</b> The four regions add ' +
               K(pTex(r11) + ' + ' + pTex(r12) + ' + ' + pTex(r21) + ' + ' + pTex(r22) + ' = ' +
                 pTex(fSuma(fSuma(r11, r12), fSuma(r21, r22)))) + '.') +
          nota('<b>General method.</b> Translate each sentence of the sentence into a probability, see what you lack ' +
               'in the sum equation and discard it. Working backwards is not a trick: it’s solving a problem ' +
               'first degree equation with the data placed in place.') +
          aviso('<b>Beware of the opposites of the statement.</b> 53% are girls and 47% are boys ' +
                'these are the same thing said in two ways. Before substituting into the formula, make sure that ' +
                'all your probabilities refer to the events you have called ' + K('A') + ' and ' + K('B') + '.');
      });
  };

  /* ==================================================================
     20) consecuencias — consecuencias útiles de la regla de la suma
                         (4.7.3.4 y 4.7.3.5)
     ================================================================== */
  R.consecuencias = function (node) {
    shell(node,
      'Useful consequences of the sum rule',
      'From the rule of the sum and the opposite event all formulas of the form come out. ' +
      'Type the three data  for example <code>0.7</code>, <code>0.4</code>, and <code>0.28</code>  and choose ' +
      'what consequence do you want to see highlighted in the diagram. The summary table is always calculated with your ' +
      'numbers, so that you can check each formula with a specific case.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,7' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,4' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '0,28' },
        { id: 'foco', label: 'Prominent consequence', type: 'select', value: 'todas', options: [
          { value: 'todas', label: 'All: only the summary table' },
          { value: 'contrario', label: 'Opposite event' },
          { value: 'monotonia', label: 'Monotony: if A is within B' },
          { value: 'diferencia', label: 'Difference: P(A - B)' },
          { value: 'morgan', label: 'Morgan\'s probabilistic' }
        ] },
        { type: 'presets', list: [
          { label: 'Dark and light eyes: 0.7 · 0.4 · 0.28',
            apply: function (c) { c.pa.value = '0,7'; c.pb.value = '0,4'; c.pi.value = '0,28'; c.foco.value = 'todas'; } },
          { label: 'Glasses and light eyes: De Morgan',
            apply: function (c) { c.pa.value = '0,6'; c.pb.value = '0,6'; c.pi.value = '0,52'; c.foco.value = 'morgan'; } },
          { label: 'A within B: monotony',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,5'; c.pi.value = '0,3'; c.foco.value = 'monotonia'; } },
          { label: 'Exercise 0.4 · 0.3 · 0.1: difference',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,3'; c.pi.value = '0,1'; c.foco.value = 'diferencia'; } },
          { label: 'Inconsistent: opposite',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,2'; c.pi.value = '0'; c.foco.value = 'contrario'; } },
          { label: 'Fractions: 1/2 · 1/3 · 1/6',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.pi.value = '1/6'; c.foco.value = 'todas'; } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pa, 'P(A)'), pB = leeP(v.pb, 'P(B)'), pI = leeP(v.pi, 'P(A \u2229 B)');
        var pU = coherente(pA, pB, pI);
        var nA = fResta(frac(1, 1), pA), nB = fResta(frac(1, 1), pB);
        var dAB = fResta(pA, pI), dBA = fResta(pB, pI);
        var nUnion = fResta(frac(1, 1), pI);      /* P(no A o no B) */
        var nInter = fResta(frac(1, 1), pU);      /* P(no A y no B) */
        var soloUno = fSuma(dAB, dBA);
        var dentro = fIgual(pI, pA);

        var foco = v.foco;
        var vennSpec = { todas: ['a', 'ab', 'b'], contrario: ['b', 'out'],
                         monotonia: ['ab'], diferencia: ['a'], morgan: ['a', 'b', 'out'] }[foco];
        var vennCap = {
          todas: 'The three pieces of the union. All formulas in the table are read by adding or subtracting ' +
                 'regions of this drawing.',
          contrario: 'In color, all that <b>no</b> is ' + K('A') + '. Added with ' + K('A') + ' the Full Moon ' +
                     'rectangle: that\'s why ' + K('P(\\overline{A}) = 1 - P(A)') + '.',
          monotonia: 'In color, ' + K('A \\cap B') + '. If ' + K('A') + ' it was entirely within ' +
                     K('B') + 'This region would be ' + K('A') + ' complete and would have ' + K('P(A) \\le P(B)') + '.',
          diferencia: 'In color, ' + K('A - B = A \\cap \\overline{B}') + ': what\'s left of ' + K('A') +
                      ' remove the shared part.',
          morgan: 'In color, ' + K('\\overline{A} \\cup \\overline{B}') + 'Everything except the central area. ' +
                  'That is why ' + K('P(\\overline{A} \\cup \\overline{B}) = 1 - P(A \\cap B)') + '.'
        }[foco];

        var figVenn = venn({
          n: 2, pinta: vennSpec,
          color: foco === 'diferencia' ? COL.azulClaro
               : (foco === 'monotonia' ? COL.morado : COL.azulClaro),
          cap: vennCap,
          label: 'Venn diagram with featured region'
        });

        var resumen = tabla(['Name', 'Formula', 'With your data'], [
          { celdas: ['Range', K('0 \\le P(A) \\le 1'), K('0 \\le ' + pTex(pA) + ' \\le 1')], clase: '' },
          { celdas: ['A safe and impossible event', K('P(E) = 1, \\; P(\\varnothing) = 0'), K('1 \\text{ and } 0')], clase: '' },
          { celdas: ['Opposite event', K('P(\\overline{A}) = 1 - P(A)'),
                     K('P(\\overline{A}) = ' + pTex(nA) + ', \\; P(\\overline{B}) = ' + pTex(nB))],
            clase: foco === 'contrario' ? 'ap-hi' : '' },
          { celdas: ['Addition with incompatible', K('P(A \\cup B) = P(A) + P(B)'),
                     fVal(pI) === 0 ? K(pTex(pA) + ' + ' + pTex(pB) + ' = ' + pTex(pU)) : 'not applicable: ' + K('P(A \\cap B) \\neq 0')],
            clase: '' },
          { celdas: ['Amount in general', K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'), K(pTex(pU))], clase: '' },
          { celdas: ['Monotony', K('A \\subset B \\Rightarrow P(A) \\le P(B)'),
                     dentro ? K(pTex(pA) + ' \\le ' + pTex(pB)) + ' and here it is fulfilled ' + K('A \\subset B')
                            : 'is not known: ' + K('P(A \\cap B) \\neq P(A)')],
            clase: foco === 'monotonia' ? 'ap-hi' : '' },
          { celdas: ['Variance', K('P(A - B) = P(A) - P(A \\cap B)'), K(pTex(dAB))],
            clase: foco === 'diferencia' ? 'ap-hi' : '' },
          { celdas: ['De Morgan (union)', K('P(\\overline{A} \\cup \\overline{B}) = 1 - P(A \\cap B)'), K(pTex(nUnion))],
            clase: foco === 'morgan' ? 'ap-hi' : '' },
          { celdas: ['De Morgan (intersection)', K('P(\\overline{A} \\cap \\overline{B}) = 1 - P(A \\cup B)'), K(pTex(nInter))],
            clase: foco === 'morgan' ? 'ap-hi' : '' },
          { celdas: ['Exactly one of the two', K('P(A \\triangle B) = P(A) + P(B) - 2P(A \\cap B)'), K(pTex(soloUno))],
            clase: '' }
        ]);

        var figBarras = barras({
          items: [
            { lab: 'P(A)', valor: fVal(pA), txt: pTxt(pA), color: COL.azul },
            { lab: 'P(No A)', valor: fVal(nA), txt: pTxt(nA), color: COL.guia },
            { lab: 'P(A - B)', valor: fVal(dAB), txt: pTxt(dAB), color: COL.teal },
            { lab: 'P(B - A)', valor: fVal(dBA), txt: pTxt(dBA), color: COL.naranja },
            { lab: 'P(no A or no B)', valor: fVal(nUnion), txt: pTxt(nUnion), color: COL.morado },
            { lab: 'P(not A and not B)', valor: fVal(nInter), txt: pTxt(nInter), color: COL.rojo }
          ],
          max: 1,
          cap: 'All these amounts come out of the same three data, without any new data.',
          label: 'Consequences of the sum rule with current data'
        });

        return figVenn + resumen + figBarras +
          tabla4(pI, dAB, dBA, nInter, {
            cap: 'The table of four regions is the best summary: each formula above is a sum of ' +
                 'boxes in this table.'
          }) +
          '<div class="mx-info"><b>Demonstration of the difference.</b> ' + K('A') + ' be split into two pieces ' +
          'inconsistent: the part shared with ' + K('B') + ' and the one that doesn\'t:' +
          KD('A = (A \\cap B) \\cup (A \\cap \\overline{B}) \\;\\Rightarrow\\; P(A) = P(A \\cap B) + P(A - B)') +
          'and from there ' + K('P(A - B) = P(A) - P(A \\cap B) = ' + pTex(pA) + ' - ' + pTex(pI) + ' = ' + pTex(dAB)) +
          '.</div>' +
          '<div class="mx-info"><b>De Morgan\'s probabilistic proof.</b> It is enough to combine the law of ' +
          'in conjunction with the opposite:' +
          KD('P(\\overline{A} \\cup \\overline{B}) = P(\\overline{A \\cap B}) = 1 - P(A \\cap B) = 1 - ' +
             pTex(pI) + ' = ' + pTex(nUnion)) +
          KD('P(\\overline{A} \\cap \\overline{B}) = P(\\overline{A \\cup B}) = 1 - P(A \\cup B) = 1 - ' +
             pTex(pU) + ' = ' + pTex(nInter)) + '</div>' +
          (dentro
            ? bien('With this data ' + K('P(A \\cap B) = P(A)') + ', meaning that ' + K('A \\subset B') +
                   ': ' + K('A') + ' it is entirely within ' + K('B') + '. Check the monotony: ' +
                   K(pTex(pA) + ' \\le ' + pTex(pB)) + '. In addition ' + K('P(A \\cup B) = P(B) = ' + pTex(pU)) + '.')
            : nota('Here ' + K('A') + ' <b>no</b> it is contained in ' + K('B') + 'because ' +
                   K('P(A \\cap B) = ' + pTex(pI) + ' \\neq P(A) = ' + pTex(pA)) + '. The criterion is exactly ' +
                   'ese: ' + K('A \\subset B \\iff P(A \\cap B) = P(A) \\iff P(A \\cup B) = P(B)') + '.')) +
          bien('<b>Global control.</b> ' +
               K('P(A - B) + P(A \\cap B) + P(B - A) + P(\\overline{A} \\cap \\overline{B}) = ' +
                 pTex(dAB) + ' + ' + pTex(pI) + ' + ' + pTex(dBA) + ' + ' + pTex(nInter) + ' = ' +
                 pTex(fSuma(fSuma(dAB, pI), fSuma(dBA, nInter)))) + '.') +
          nota('<b>The important part of the paragraph.</b> Do not memorize ten formulas: there are <b>two</b> ideas ' +
               '(the opposite and the sum) and a drawing. Everything else is deduced in the moment by adding and subtracting ' +
               'regions of the diagram or boxes in the table.') +
          aviso('<b>Two classic mistakes.</b> First: Write ' + K('P(\\overline{A} \\cap \\overline{B}) = ' +
                'P(\\overline{A}) \\cdot P(\\overline{B})') + 'It only works if there is independence. ' +
                'Second: confuse <b>incompatible</b> with <b>independent</b>. They are different things: ' +
                'inconsistent is “cannot occur together” (' + K('P(A \\cap B) = 0') + ') and is independent ' +
                '“Knowing one does not inform the other” (' + K('P(A \\cap B) = P(A) \\cdot P(B)') + ').');
      });
  };

  /* ==================================================================
     Fin del módulo C: la señal que espera el núcleo para arrancar.
     ================================================================== */
  S.extraC = true;
})();
