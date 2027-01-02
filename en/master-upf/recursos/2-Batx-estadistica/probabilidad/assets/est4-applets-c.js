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
  function fija(x, d) { return Number(x).toFixed(d); }
  function fijaTex(x, d) { return Number(x).toFixed(d); }

  /* Probabilidad escrita por el alumno, con mensaje pedagógico propio. */
  function leeP(t, nombre) {
    return leeProb(t, nombre);
  }

  /* Igual que leeProb, pero SIN exigir que el valor esté entre 0 y 1:
     el applet del rango necesita poder leer 1,4 o -0,2 para explicar
     por qué son imposibles. */
  function leeLibre(t, nombre) {
    var s = String(t == null ? '' : t).trim().replace(/\s/g, '');
    if (!s) throw Error((nombre || 'The value') + ' is empty. Write for example 0.25 or 1/4.');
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
        throw Error((nombre || 'The value') + ' is not understood. Valid formats: 0.25 · 1/4 · 25%');
      f = decFrac(Number(s));
    }
    if (porc) f = fProd(f, frac(1, 100));
    return f;
  }

  /* Pares «etiqueta: valor» separados por comas, punto y coma o saltos de
     línea. El valor puede faltar (entonces vale null) o ser «?». */
  function leePares(t, nombre, tope, ejemplo) {
    var s = String(t == null ? '' : t).trim().replace(/^\{|\}$/g, '').trim();
    if (!s) throw Error('Missing ' + (nombre || 'the list') + '. For example: ' + (ejemplo || 'red:3, blue:5'));
    var brutos = s.split(/[,;\n]+/).filter(function (x) { return String(x).trim() !== ''; });
    /* Un decimal escrito con coma (0,3) se ha partido en dos: se vuelve a pegar. */
    var trozos = [];
    brutos.forEach(function (x) {
      if (x.indexOf(':') < 0 && trozos.length) trozos[trozos.length - 1] += ',' + x;
      else trozos.push(x);
    });
    if (trozos.length < 2)
      throw Error((nombre || 'The list') + ' needs at least two elements separated by commas. Example: ' + (ejemplo || 'red:3, blue:5'));
    if (trozos.length > (tope || 12))
      throw Error((nombre || 'The list') + ' cannot exceed ' + (tope || 12) + ' elements in this applet.');
    return trozos.map(function (tr, i) {
      var p = String(tr).split(':');
      var lab = String(p[0]).trim();
      var val = p.length > 1 ? String(p[1]).trim() : null;
      if (!lab) throw Error('The element ' + (i + 1) + ' of ' + (nombre || 'the list') + ' has no name. Type name:value, for example ' + (ejemplo || 'red:3') + '.');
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
        label: 'Favourable cases out of possible cases'
      });
    }
    return barras({
      items: [
        { lab: 'Favourable', valor: fav / pos, txt: nc(100 * fav / pos, 3) + ' %', nota: bigTxt(BigInt(fav)) + ' of ' + bigTxt(BigInt(pos)) },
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
    var refs = [[0, '0'], [0.25, '0.25'], [0.5, '0.5'], [0.75, '0.75'], [1, '1']];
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
      if (!dentro) body += txt(x, y + dy + (dy > 0 ? 32 : 22), 'off the scale', { size: 16, weight: 600, fill: COL.rojo });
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
                  'Increase $P(A \\cap B)$ or lower $P(A)$ and $P(B)$: two events cannot occupy more than the whole of $E$.');
    return un;
  }

  /* Instrucción de formato reutilizada */
  var FORMATO_P =
    'Probabilities can be written in three equivalent ways: ' +
    'decimal <code>0.25</code>, fraction <code>1/4</code> or percentage <code>25%</code>.';

  /* ==================================================================
     1) equiprobable — detector de equiprobabilidad (4.6.1)
     ================================================================== */
  R.equiprobable = function (node) {
    shell(node,
      'Equiprobability detector',
      'An experiment is <b>regular</b> when all of its elementary events are <b>equally likely</b>. ' +
      'Write the outcomes with the “physical weight” that the symmetry of the object gives them, separated by commas and ' +
      'with a colon: <code>red:3, blue:5, green:1</code>. If there is no symmetry telling you the weight, ' +
      'write a question mark: <code>point up:?, point down:?</code>. ' +
      'The applet decides whether you can apply Laplace’s rule or not.',
      [
        { id: 'pesos', label: 'Outcomes and their physical weight', type: 'text',
          value: '1:1, 2:1, 3:1, 4:1, 5:1, 6:1',
          placeholder: '1:1, 2:1, 3:1 · red:3, blue:5, green:1 · point up:?' },
        { id: 'sim', label: 'Is there a physical symmetry that guarantees those weights?', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Fair die', title: 'Six faces geometrically indistinguishable',
            apply: function (c) { c.pesos.value = '1:1, 2:1, 3:1, 4:1, 5:1, 6:1'; c.sim.checked = true; } },
          { label: 'Fair coin',
            apply: function (c) { c.pesos.value = 'heads:1, tails:1'; c.sim.checked = true; } },
          { label: 'Urn: 3 red, 5 blue, 1 green',
            apply: function (c) { c.pesos.value = 'red:3, blue:5, green:1'; c.sim.checked = true; } },
          { label: 'Pools die 3-2-1',
            apply: function (c) { c.pesos.value = '1:3, X:2, 2:1'; c.sim.checked = true; } },
          { label: 'Die loaded in proportion to the value',
            apply: function (c) { c.pesos.value = '1:1, 2:2, 3:3, 4:4, 5:5, 6:6'; c.sim.checked = true; } },
          { label: 'Drawing pin: no symmetry',
            apply: function (c) { c.pesos.value = 'point up:?, point down:?'; c.sim.checked = false; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.pesos, 'the list of outcomes', 12, '1:1, 2:1, 3:1');
        var hayIncognita = false, i;
        var pesos = pares.map(function (p) {
          if (p.val === null || p.val === '?' || p.val === '') { hayIncognita = true; return null; }
          var x = numero(p.val, 0, 1000000, 'The weight of “' + p.lab + '»');
          return decFrac(x);
        });

        var filasNombres = pares.map(function (p) { return p.lab; });
        var repetido = '';
        for (i = 0; i < filasNombres.length; i++) {
          if (filasNombres.indexOf(filasNombres[i]) !== i) repetido = filasNombres[i];
        }
        if (repetido)
          throw Error('The outcome “' + repetido + '” appears twice. In the sample space each outcome ' +
                      'is written only once: if there are three faces marked 1, that is a weight of 3, not three outcomes.');

        if (hayIncognita) {
          return aviso('<b>Step 1 failed: no recognisable symmetry.</b> You have left weights undetermined, ' +
                       'so you do not know whether the outcomes are equally likely. ' +
                       'Laplace’s rule <b>cannot be applied</b>.') +
            tabla(['Result', 'Physical weight', 'Probability'],
              pares.map(function (p) { return [esc(p.lab), '?', K('\\text{unknown}')]; })) +
            '<div class="mx-info"><b>So what do you do?</b>' +
            pasos([
              'Repeat the experiment many times and note the relative frequency. ' + K('n_A / N') + '.',
              'By the law of large numbers, that frequency approaches the probability: ' +
                KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N}'),
              'The value obtained this way is called <b>a posteriori</b> probability, as opposed to the <b>a priori</b> one, ' +
                'which is calculated with Laplace, combinatorics or trees.'
            ]) + '</div>' +
            nota('<b>Classic examples without symmetry:</b> throwing a drawing pin and seeing whether it lands point ' +
                 'up, asking someone whether they like football, or taking a grain from a sack of ' +
                 'mixed barley and wheat. The shape of the pin favours one landing position, and about the ' +
                 'answers or the mixture we know nothing in advance.');
        }

        var total = pesos.reduce(function (a, p) { return fSuma(a, p); }, frac(0, 1));
        if (fVal(total) <= 0)
          throw Error('The sum of the weights is 0. At least one outcome must have a positive weight.');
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
                  : 'The bars have different heights: some outcomes are more likely than others.',
          label: 'Probability of each outcome'
        });

        var veredicto = eq
          ? bien('<b>Regular experiment.</b> The ' + probs.length + ' elementary events are equally likely, ' +
                 'each with probability ' + K(fracTex(probs[0])) + '. ' + insignia('Laplace', 'si') +
                 ' You can count favourable cases over possible cases.')
          : mal('<b>Non-regular experiment.</b> Elementary events do not have the same probability, ' +
                'so <b>counting cases would give a false result</b>. ' + insignia('Laplace does not apply', 'no') +
                ' If you applied the rule you would say that every outcome is worth ' + K(fracTex(frac(1, probs.length))) +
                ' and you can see in the table that this is not true.');

        var rescate = eq ? '' :
          nota('<b>A universal rescue manoeuvre.</b> When the outcomes you are interested in are not ' +
               'equally likely, look for a <b>finer</b> sample space in which they are, and then group them. ' +
               'Here the fine space is that of the ' + pTxt(total) + ' and the weights say how many each outcome gathers, ' +
               'so the probabilities in the table are precisely the result of grouping.');

        return fig +
          tabla(['Result', 'Weight', 'Probability', 'Value'], filas) +
          veredicto +
          '<div class="mx-info"><b>Compulsory check.</b> The sum of the probabilities of all ' +
          'elementary events must be 1: ' +
          KD(probs.map(function (p) { return fracTex(p); }).join(' + ') + ' = ' +
             fracTex(probs.reduce(function (a, p) { return fSuma(a, p); }, frac(0, 1)))) + '</div>' +
          rescate +
          (v.sim ? '' : aviso('You have stated that there is <b>no</b> physical symmetry guaranteeing these weights. ' +
                              'So the numbers you have written are your hypothesis, not a fact: ' +
                              'the key word of this section is <b>physical symmetry</b>, and without it the weights ' +
                              'have to be measured by experimenting.')) +
          nota('<b>The distinction you must master.</b> “The experiment is regular” and “the events that interest me ' +
               'are equally likely” are different things. In a class of 30 students, 18 of whom are ' +
               'girls, choosing a class representative at random <b>is</b> regular (all 30 have the same probability), and ' +
               'yet the events “girl” and “boy” are not equally likely: ' +
               K('P(\\text{boy}) = ' + fracFull(frac(12, 30))) + '.');
      });
  };

  /* ==================================================================
     2) laplace — la regla de Laplace paso a paso (4.6.2)
     ================================================================== */
  R.laplace = function (node) {
    shell(node,
      'Laplace\'s rule step by step',
      'Laplace’s rule says that ' + K('P(A) = \\dfrac{n(A)}{n(E)} = \\dfrac{|A|}{|E|}') + ', but only <b>if ' +
      'the experiment is regular</b>. It works in two ways: in <b>list</b> mode you write the outcomes ' +
      'separated by spaces or commas (<code>1 2 3 4 5 6</code> and event <code>2 3 5</code>); in <b>counts</b> mode ' +
      'you write directly how many favourable and possible cases there are. ' +
      'Untick the Step 1 box to see what happens when the experiment is not regular.',
      [
        { id: 'modo', label: 'Working mode', type: 'select', value: 'lista', options: [
          { value: 'lista', label: 'List: I write E and A outcome by outcome' },
          { value: 'num', label: 'Counts: I write |A| and |E|' }
        ] },
        { id: 'E', label: 'Sample space E (ready mode)', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A (ready mode)', type: 'text', value: '2 3 5' },
        { id: 'fav', label: 'Favourable cases |A| (counts mode)', type: 'number', value: 12, min: 0, max: 100000 },
        { id: 'pos', label: 'Possible cases |E| (counts mode)', type: 'number', value: 30, min: 1, max: 100000 },
        { id: 'reg', label: 'Step 1: The experiment is regular', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Die: prime number', title: 'A = {2, 3, 5}',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '2 3 5'; c.reg.checked = true; } },
          { label: 'Die: multiple of 3',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '3 6'; c.reg.checked = true; } },
          { label: 'Die: any number except 4',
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
          { label: 'Class of 30 with 18 girls: a boy is chosen',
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
            throw Error('There cannot be more favourable cases (' + fav + ') than possible ones (' + pos + '): ' +
                        'A is always inside E, so the probability never exceeds 1.');
        }
        var p = frac(fav, pos);

        var cabecera = v.reg
          ? bien('<b>Step 1 passed.</b> The experiment is regular: ' + pos + ' elementary events are ' +
                 'equally likely, each with probability ' + K(fracTex(frac(1, pos))) + '. ' +
                 'Now it can be counted.')
          : mal('<b>Step 1 failed.</b> If the experiment is not regular, Laplace’s rule <b>does not apply</b>: ' +
                'the number below would be wrong. Elementary events would have different "sizes" and ' +
                'the fraction of cases would no longer measure probability.');

        var guion = pasos([
          '<b>Check that the experiment is regular.</b> ' +
            (v.reg ? 'Given: there is symmetry and all outcomes weigh the same.'
                   : 'It does not hold, so you would have to look for another way (relative frequencies or a finer space).'),
          '<b>Count.</b> Possible cases ' + K('|E| = ' + pos) + ' and favourable cases ' + K('|A| = ' + fav) +
            (lista_ ? ', reading the sets directly ' + K('E = ' + setTex(E, E)) + ' and ' +
                      K('A = ' + setTex(A, E)) + '.' : ' as you have counted them.'),
          '<b>Apply the formula</b> and give the result on all three scales: ' +
            KD('P(A) = \\dfrac{|A|}{|E|} = \\dfrac{' + fav + '}{' + pos + '} = ' + fracFull(p))
        ]);

        var fig = figFraccion(fav, pos,
          'Each square is an elementary event. The probability is the <b>fraction of the sample space</b> ' +
          'that the event occupies: ' + K(fracTex(p)) + '.');

        var complementario = fResta(frac(1, 1), p);
        var tab = tabla(['Concept', 'Symbol', 'Value'], [
          ['Possible cases', K('|E| = n(E)'), String(pos)],
          ['Favourable cases', K('|A| = n(A)'), String(fav)],
          { celdas: ['Probability of A', K('P(A)'), K(fracTex(p) + ' = ' + kf(fVal(p), 4) + ' = ' + kf(100 * fVal(p), 2) + '\\,\\%')], clase: 'ap-hi' },
          ['Unfavourable cases', K('|\\overline{A}|'), String(pos - fav)],
          ['Probability of the complement', K('P(\\overline{A})'), K(fracTex(complementario))]
        ]);

        return cabecera + fig + tab +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(A), the fraction of E that occupies the event') +
          '<div class="mx-info"><b>The three-step script.</b>' + guion + '</div>' +
          (lista_ && A.length === 0
            ? nota('You have written the event <b>impossible</b> ' + K('A = \\varnothing') + ', and for that ' +
                   K('P(A) = 0') + '. It is the lower end of the scale.')
            : '') +
          (lista_ && A.length === E.length
            ? nota('You have written the <b>certain</b> event ' + K('A = E') + ', and for that ' + K('P(A) = 1') + '. ' +
                   '. It is the top end of the scale.')
            : '') +
          nota('<b>The right mental picture.</b> Probability measures what fraction of the sample space the ' +
               'event occupies. If the elementary events are not all the same “size”, that fraction no longer means ' +
               'anything: that is why Step 1 is not a formality; it is the condition that makes everything else valid.') +
          aviso('<b>The most frequent mistake.</b> Skipping Step 1. Before writing the fraction, ' +
                'always ask yourself: is there a physical symmetry guaranteeing that all outcomes are ' +
                'equally likely?');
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
      'The two scenarios in the notes are <code>3 red, 5 blue, 1 green</code> and ' +
      '<code>2 red, 5 blue, 3 green</code>.',
      [
        { id: 'r', label: 'Red balls', type: 'range', min: 0, max: 12, step: 1, value: 3 },
        { id: 'a', label: 'Blue balls', type: 'range', min: 0, max: 12, step: 1, value: 5 },
        { id: 've', label: 'Green balls', type: 'range', min: 0, max: 12, step: 1, value: 1 },
        { id: 'col', label: 'Favorable color', type: 'select', value: 'r', options: [
          { value: 'r', label: 'Red' },
          { value: 'a', label: 'Blue' },
          { value: 've', label: 'Green' },
          { value: 'nr', label: 'Not red (complement)' }
        ] },
        { type: 'presets', list: [
          { label: '3 red, 5 blue, 1 green: P(red)',
            apply: function (c) { c.r.value = 3; c.a.value = 5; c.ve.value = 1; c.col.value = 'r'; } },
          { label: '2 red, 5 blue, 3 green: P(green)',
            apply: function (c) { c.r.value = 2; c.a.value = 5; c.ve.value = 3; c.col.value = 've'; } },
          { label: 'Balanced Urn 4-4-4',
            apply: function (c) { c.r.value = 4; c.a.value = 4; c.ve.value = 4; c.col.value = 'r'; } },
          { label: 'Only blue: certain event',
            apply: function (c) { c.r.value = 0; c.a.value = 7; c.ve.value = 0; c.col.value = 'a'; } },
          { label: 'No green: impossible event',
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
        var elegido = { r: { p: pR, n: r, lab: 'red', tex: 'R' },
                        a: { p: pA, n: a, lab: 'blue', tex: 'A' },
                        've': { p: pV, n: ve, lab: 'green', tex: 'V' },
                        nr: { p: fResta(frac(1, 1), pR), n: tot - r, lab: 'not red', tex: '\\overline{R}' } }[v.col];

        var fig = pictograma({
          grupos: [
            { lab: 'Red', n: r, color: COL.rojo },
            { lab: 'Blue', n: a, color: COL.azul },
            { lab: 'Greens', n: ve, color: COL.verde }
          ],
          cols: tot <= 12 ? Math.max(1, tot) : 12,
          cap: 'The ' + tot + ' balls from the urn. They all have the same probability of being extracted: ' +
               'the experiment is <b>regular</b>, and therefore Laplace applies.',
          label: 'Balls in the urn by colour'
        });

        var tab = tabla(['Color', 'Favourable cases', 'Probability', 'Decimal', 'Percentage'], [
          { celdas: ['Red', String(r), K(fracTex(pR)), K(kf(fVal(pR), 4)), pct(fVal(pR), 1)], clase: v.col === 'r' ? 'ap-hi' : '' },
          { celdas: ['Blue', String(a), K(fracTex(pA)), K(kf(fVal(pA), 4)), pct(fVal(pA), 1)], clase: v.col === 'a' ? 'ap-hi' : '' },
          { celdas: ['Green', String(ve), K(fracTex(pV)), K(kf(fVal(pV), 4)), pct(fVal(pV), 1)], clase: v.col === 've' ? 'ap-hi' : '' },
          { celdas: ['<b>Total</b>', '<b>' + tot + '</b>', '<b>' + K(fracTex(fSuma(fSuma(pR, pA), pV))) + '</b>', '<b>1</b>', '<b>100 %</b>'], clase: 'ap-tot' }
        ]);

        var guion = pasos([
          'The experiment is regular: we draw without looking, so the ' + tot + ' balls are equally likely.',
          'Possible cases ' + K('|E| = ' + r + ' + ' + a + ' + ' + ve + ' = ' + tot) +
            ' and favourable cases for the chosen colour ' + K('|A| = ' + elegido.n) + '.',
          'Laplace\'s Rule: ' + KD('P(\\text{' + elegido.lab + '}) = \\dfrac{' + elegido.n + '}{' + tot + '} = ' + fracFull(elegido.p))
        ]);

        var extremo = '';
        if (elegido.n === 0)
          extremo = nota('There is no ball of that color: the event is <b>impossible</b> and ' + K('P = 0') + '.');
        else if (elegido.n === tot)
          extremo = nota('All the balls are that colour: the event is <b>certain</b> and ' + K('P = 1') + '.');

        return fig + tab +
          resultado(fracTxt(elegido.p) + ' = ' + nc(fVal(elegido.p), 4), 'P(' + elegido.lab + ')') +
          '<div class="mx-info"><b>Step-by-step solution.</b>' + guion + '</div>' +
          extremo +
          bien('<b>Error check.</b> The three colours are mutually exclusive events that ' +
               'cover the whole urn, so their probabilities must add up to 1: ' +
               K(fracTex(pR) + ' + ' + fracTex(pA) + ' + ' + fracTex(pV) + ' = ' + fracTex(fSuma(fSuma(pR, pA), pV))) +
               '. If the sum were not 1, there would be a counting error.') +
          nota('<b>Using the complement.</b> There is no need to add blues and greens for “not red”: ' +
               K('P(\\overline{R}) = 1 - P(R) = 1 - ' + fracTex(pR) + ' = ' + fracTex(fResta(frac(1, 1), pR))) +
               '. It is the same number, with one subtraction instead of two counts.') +
          aviso('<b>Look at the sample space.</b> Here ' + K('E') + ' are the <b>balls</b> (' + tot + ' outcomes ' +
                'equally likely), not the colours. If you took ' + K('E = \\{\\text{red}, \\text{blue}, \\text{green}\\}') +
                ' and said 1/3 for each colour, you would be making a serious mistake, because those three outcomes ' +
                'are not equally likely.');
      });
  };

  /* ==================================================================
     4) barajaLaplace — baraja española de 40 cartas (4.6.2.3)
     ================================================================== */
  var PALOS = ['oros', 'copas', 'espadas', 'bastos'];
  var VALORES = ['as', '2', '3', '4', '5', '6', '7', 'sota', 'caballo', 'rey'];
  var FIGURAS = ['sota', 'caballo', 'rey'];
  /* Nombres visibles y alias de entrada en este idioma */
  var NOM_CARTA = {oros:'coins',copas:'cups',espadas:'swords',bastos:'clubs',as:'ace',sota:'jack',caballo:'knight',rey:'king'};
  var ALIAS_CARTA = {coins:'oros',coin:'oros',golds:'oros',cups:'copas',cup:'copas',swords:'espadas',sword:'espadas',clubs:'bastos',club:'bastos',all:'todos',any:'cualquiera',face:'figura',faces:'figura',figure:'figura',figures:'figura',ace:'as',aces:'ases',number:'numero',numbers:'numero',jack:'sota',jacks:'sota',knight:'caballo',knights:'caballo',king:'rey',kings:'rey'};
  function nomCarta(x) { return NOM_CARTA[x] || x; }
  function aCanonico(x) { return Object.prototype.hasOwnProperty.call(ALIAS_CARTA, x) ? ALIAS_CARTA[x] : x; }

  function baraja40() {
    var cartas = [];
    VALORES.forEach(function (val) {
      PALOS.forEach(function (pl) { cartas.push({ v: val, p: pl, id: nomCarta(val) + ' of ' + nomCarta(pl) }); });
    });
    return cartas;
  }
  /* Lee una lista de palos: «oros, copas» o «todos» */
  function leePalos(t) {
    var s = String(t == null ? '' : t).trim().toLowerCase().replace(/face[\s-]*cards?/g, 'figura');
    s = aCanonico(s);
    if (!s || s === 'todos' || s === 'todas' || s === 'cualquiera') return PALOS.slice();
    var L = lista(s, 4, 'The list of suits').map(aCanonico);
    return L.map(function (x) {
      var y = x.replace(/s$/, '');
      var enc = null;
      PALOS.forEach(function (pl) { if (pl === x || pl.replace(/s$/, '') === y) enc = pl; });
      if (!enc) throw Error('I don’t know the suit “' + x + '”. The suits of the Spanish deck are: ' +
                            'coins, cups, swords and clubs. Write for example: coins, cups');
      return enc;
    });
  }
  /* Lee una lista de tipos de carta: «figura», «as», «rey», «1, 2, 3», «todos» */
  function leeTipos(t) {
    var s = String(t == null ? '' : t).trim().toLowerCase().replace(/face[\s-]*cards?/g, 'figura');
    s = aCanonico(s);
    if (!s || s === 'todos' || s === 'todas' || s === 'cualquiera') return VALORES.slice();
    var L = lista(s, 10, 'The list of card types').map(aCanonico);
    var out = [];
    L.forEach(function (x) {
      if (x === 'figura' || x === 'figuras') { out = U(out, FIGURAS); return; }
      if (x === 'as' || x === 'ases' || x === '1') { out = U(out, ['as']); return; }
      if (x === 'numero' || x === 'número' || x === 'numeros' || x === 'números') {
        out = U(out, ['as', '2', '3', '4', '5', '6', '7']); return;
      }
      var enc = null;
      VALORES.forEach(function (val) { if (val === x || val.replace(/s$/, '') === x.replace(/s$/, '')) enc = val; });
      if (!enc) throw Error('I don’t know the card type “' + x + '”. You can write: ace, 2, 3, 4, 5, 6, 7, ' +
                            'jack, knight, king, face, number or all. Example: face');
      out = U(out, [enc]);
    });
    return out;
  }

  R.barajaLaplace = function (node) {
    shell(node,
      'Spanish deck of 40 cards',
      'A card is drawn at random from a Spanish deck of 40 cards: 10 ranks (ace, 2, 3, 4, 5, 6, 7, jack, ' +
      'knight and king) in each of the four suits (coins, cups, swords and clubs). ' +
      'Type the suits you are interested in separated by commas, for example <code>coins, cups</code> or ' +
      '<code>all</code>; and the card types, for example <code>face cards</code>, <code>ace</code>, ' +
      '<code>king</code> or <code>2, 3, 4</code>. Choose in the drop-down whether you want the <b>intersection</b> ' +
      '(“face card <b>of</b> cups”) or the <b>union</b> (“face card <b>or</b> cups”).',
      [
        { id: 'palos', label: 'Suits', type: 'text', value: 'swords', placeholder: 'coins, cups · all' },
        { id: 'tipos', label: 'Card types', type: 'text', value: 'all', placeholder: 'face cards · ace · 2, 3, 4 · all' },
        { id: 'op', label: 'How they combine', type: 'select', value: 'y', options: [
          { value: 'y', label: 'Intersection: of the suit AND of the type (A ∩ B)' },
          { value: 'o', label: 'Union: of the suit OR of the type (A ∪ B)' }
        ] },
        { type: 'presets', list: [
          { label: 'A card of swords', apply: function (c) { c.palos.value = 'swords'; c.tipos.value = 'all'; c.op.value = 'y'; } },
          { label: 'A face card', apply: function (c) { c.palos.value = 'all'; c.tipos.value = 'face cards'; c.op.value = 'y'; } },
          { label: 'A face card of clubs', apply: function (c) { c.palos.value = 'clubs'; c.tipos.value = 'face cards'; c.op.value = 'y'; } },
          { label: 'The ace of coins or the ace of cups', apply: function (c) { c.palos.value = 'coins, cups'; c.tipos.value = 'ace'; c.op.value = 'y'; } },
          { label: 'The king of swords', apply: function (c) { c.palos.value = 'swords'; c.tipos.value = 'king'; c.op.value = 'y'; } },
          { label: 'A face card or a cups card', apply: function (c) { c.palos.value = 'cups'; c.tipos.value = 'face cards'; c.op.value = 'o'; } }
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

        var descr = (palos.length === 4 ? 'any suit' : palos.map(nomCarta).join(' or ')) +
          (v.op === 'y' ? ' and ' : ' or ') +
          (tipos.length === 10 ? 'any rank' : tipos.map(nomCarta).join(' or '));

        var recuento = v.op === 'y'
          ? K('|A \\cap B| = ' + nInt) + ', because there are ' + palos.length + ' suit(s) chosen and ' +
            tipos.length + ' rank(s) chosen, and each combination exists only once in the deck: ' +
            K(palos.length + ' \\cdot ' + tipos.length + ' = ' + nInt)
          : KD('|A \\cup B| = |A| + |B| - |A \\cap B| = ' + nPalo + ' + ' + nTipo + ' - ' + nInt + ' = ' + favs.length);

        var tabDoc = tabla(['Event', 'Favourable cases', 'Probability'], [
          ['A card of swords', '10', K(fracTex(frac(10, 40)) + ' = ' + kf(0.25, 4))],
          ['A face card', '12', K(fracTex(frac(12, 40)) + ' = ' + kf(0.3, 4))],
          ['An ace', '4', K(fracTex(frac(4, 40)) + ' = ' + kf(0.1, 4))],
          ['A face card of clubs', '3', K(fracTex(frac(3, 40)) + ' = ' + kf(0.075, 4))],
          ['The ace of coins or the ace of cups', '2', K(fracTex(frac(2, 40)) + ' = ' + kf(0.05, 4))],
          ['The king of swords', '1', K(fracTex(frac(1, 40)) + ' = ' + kf(0.025, 4))],
          ['A face card or a cups card', '19', K(fracTex(frac(19, 40)) + ' = ' + kf(0.475, 4))]
        ]);

        var fig = figFraccion(favs.length, 40,
          'The 40 cards of the deck. Highlighted, the ' + favs.length + ' favourable to the event “' + esc(descr) + '».');

        return fig +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(' + descr + ')') +
          kvs([['Possible cases', '40'], ['Of the chosen suit', String(nPalo)],
               ['Of the chosen type', String(nTipo)], ['Both', String(nInt)],
               ['Favourable cases', String(favs.length)]]) +
          (favs.length <= 20
            ? '<div class="mx-info"><b>Favourable cards.</b>' +
              fichas(favs.map(function (c) { return c.id; }), 'ap-in') + '</div>'
            : '') +
          '<div class="mx-info"><b>Counting.</b> ' + recuento + '</div>' +
          '<div class="mx-info"><b>Laplace\'s rule.</b>' +
          KD('P = \\dfrac{' + favs.length + '}{40} = ' + fracFull(p)) + '</div>' +
          tabDoc +
          nota('<b>Notice the progression in the table.</b> As the event becomes more specific, the numerator ' +
               'goes down and the probability sinks: from “a card of swords” (10 cases) to “a face card of clubs” (3 cases) and ' +
               'from there to “the king of swords” (1 case). That is the intuitive sense in which <b>being specific costs</b>.') +
          aviso('<b>“Of” is not “or”.</b> “A face card <b>of</b> cups” is 3 cards (intersection) and “a face card ' +
                '<b>or</b> a cups card” is 19 (union). Change the drop-down and compare: a single word in the ' +
                'statement multiplies the result by about six.');
      });
  };

  /* ==================================================================
     5) ambiguedad — la ambigüedad del enunciado (4.6.2.4)
     ================================================================== */
  R.ambiguedad = function (node) {
    shell(node,
      'The ambiguity of the statement',
      '“Calculate the probability that rolling a die gives a number <b>between 2 and 5</b>”. ' +
      'Does it include 2 and 5? Here the trap is of language, not mathematics. ' +
      'Choose the two extremes and the number of faces of the die, and compare the two possible readings. ' +
      'Example literal input: ends <code>2</code> and <code>5</code> with a die of <code>6</code> faces.',
      [
        { id: 'a', label: 'Lower end', type: 'number', value: 2, min: 1, max: 20 },
        { id: 'b', label: 'Upper end', type: 'number', value: 5, min: 1, max: 20 },
        { id: 'caras', label: 'Faces of the die', type: 'range', min: 4, max: 20, step: 1, value: 6 },
        { id: 'ver', label: 'Reading you defend', type: 'select', value: 'inc', options: [
          { value: 'inc', label: 'Inclusive: the ends count' },
          { value: 'exc', label: 'Exclusive: the ends do not count' }
        ] },
        { type: 'presets', list: [
          { label: 'Between 2 and 5 with a die of 6',
            apply: function (c) { c.a.value = 2; c.b.value = 5; c.caras.value = 6; c.ver.value = 'inc'; } },
          { label: 'Between 3 and 4: the extreme case',
            apply: function (c) { c.a.value = 3; c.b.value = 4; c.caras.value = 6; c.ver.value = 'exc'; } },
          { label: 'Between 1 and 6: certain event (or almost)',
            apply: function (c) { c.a.value = 1; c.b.value = 6; c.caras.value = 6; c.ver.value = 'inc'; } },
          { label: 'Between 2 and 5 with a 10-sided die',
            apply: function (c) { c.a.value = 2; c.b.value = 5; c.caras.value = 10; c.ver.value = 'inc'; } },
          { label: 'Between 4 and 9 with a 12-sided die',
            apply: function (c) { c.a.value = 4; c.b.value = 9; c.caras.value = 12; c.ver.value = 'exc'; } }
        ] }
      ],
      function (v) {
        var caras = entero(v.caras, 4, 20, 'The number of heads');
        var a = entero(v.a, 1, caras, 'The Lower End');
        var b = entero(v.b, 1, caras, 'The upper end');
        if (a > b)
          throw Error('The lower end (' + a + ') is greater than the upper end (' + b + '). ' +
                      'Write them in order: first the smaller one, for example 2 and then 5.');

        var E = [], i;
        for (i = 1; i <= caras; i++) E.push(String(i));
        var inc = [], exc = [];
        for (i = a; i <= b; i++) inc.push(String(i));
        for (i = a + 1; i <= b - 1; i++) exc.push(String(i));
        var pInc = frac(inc.length, caras), pExc = frac(exc.length, caras);
        var elegida = v.ver === 'inc' ? { A: inc, p: pInc } : { A: exc, p: pExc };

        var fig = figFraccion(elegida.A.length, caras,
          'Reading ' + (v.ver === 'inc' ? '<b>inclusive</b>' : '<b>exclusive</b>') + ': the event occupies ' +
          elegida.A.length + ' of the ' + caras + ' cells.');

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
          tabla(['Reading', 'Event as a set', 'Favourable cases', 'Probability'], [
            { celdas: ['Inclusive', K(setTex(inc, E)), String(inc.length), K(fracTex(pInc) + ' \\approx ' + kf(fVal(pInc), 3))],
              clase: v.ver === 'inc' ? 'ap-hi' : '' },
            { celdas: ['Exclusive', K(setTex(exc, E)), String(exc.length), K(fracTex(pExc) + ' \\approx ' + kf(fVal(pExc), 3))],
              clase: v.ver === 'exc' ? 'ap-hi' : '' }
          ]) +
          '<div class="mx-info"><b>The difference between the two readings</b> is exactly the probability of the ' +
          'two ends: ' + K('P_{inc} - P_{exc} = ' + fracTex(difer)) + '. With a die of ' + caras +
          ' faces, each end ' + K(fracTex(frac(1, caras))) + '.</div>' +
          (exc.length === 0
            ? aviso('In the exclusive reading there is <b>no</b> outcome left: the event would be the impossible one ' +
                    K('\\varnothing') + ' and ' + K('P = 0') + '. Two readings of the same sentence giving 0 and a ' +
                    'positive value is the best proof that the statement is badly worded.')
            : '') +
          nota('<b>The usual convention</b> in mathematics it is the <b>inclusive</b>: “Between 2 and 5” is understood as ' +
               'such as ' + K('2 \\le x \\le 5') + '. But the important thing is the method lesson.') +
          '<div class="mx-info"><b>Lesson of method.</b>' +
          pasos([
            'Before calculating anything, <b>write the event as a set</b>: ' + K('A = \\{\\ldots\\}') + '.',
            'If, when writing, you doubt between two sets, the statement is <b>ambiguous</b>.',
            'In that case, say so in writing, choose a reasoned reading and solve with it. ' +
              'A well-marked exam rewards you for detecting the ambiguity.'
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
      'The 14-match football pool',
      'Each match is marked <b>1</b> (home win), <b>X</b> (draw) or <b>2</b> (away win). ' +
      'Filling it in at random there are ' + K('VR_{3,14} = 3^{14}') + ' different columns. ' +
      'Choose the number of matches and how many correct results you require: with <code>14</code> matches and <code>14</code> correct ' +
      'you get the full 14; with <code>14</code> matches and <code>13</code>, the cases in which ' +
      'you miss exactly one match. We assume the three signs are equally likely.',
      [
        { id: 'n', label: 'Number of matches', type: 'range', min: 1, max: 14, step: 1, value: 14 },
        { id: 'k', label: 'Correct results required (exactly)', type: 'range', min: 0, max: 14, step: 1, value: 14 },
        { id: 'modo', label: 'Position of the misses', type: 'select', value: 'libre', options: [
          { value: 'libre', label: 'Misses anywhere: all positions count' },
          { value: 'fijo', label: 'Only the last matches are missed' }
        ] },
        { id: 'sig', label: 'Signs per match', type: 'select', value: '3', options: [
          { value: '3', label: '3 signs: 1, X, 2' },
          { value: '2', label: '2 signs: only 1 or 2 (no draws)' }
        ] },
        { type: 'presets', list: [
          { label: 'Full 14',
            title: '1 favourable case out of 3^14', apply: function (c) { c.n.value = 14; c.k.value = 14; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'First 13 right and miss the last one',
            title: 'Only 2 favorable columns: the last match admits the two wrong signs',
            apply: function (c) { c.n.value = 14; c.k.value = 13; c.sig.value = '3'; c.modo.value = 'fijo'; } },
          { label: 'Exactly 13 hits, misses where you miss',
            apply: function (c) { c.n.value = 14; c.k.value = 13; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'Exactly 12 hits',
            apply: function (c) { c.n.value = 14; c.k.value = 12; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: '3-match pool: all right',
            apply: function (c) { c.n.value = 3; c.k.value = 3; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'No draws: 14 correct with 2 signs',
            apply: function (c) { c.n.value = 14; c.k.value = 14; c.sig.value = '2'; c.modo.value = 'libre'; } }
        ] }
      ],
      function (v) {
        var n = entero(v.n, 1, 14, 'The number of matches');
        var k = entero(v.k, 0, 14, 'The number of correct results required');
        var s = entero(v.sig, 2, 3, 'The number of signs');
        if (k > n)
          throw Error('You cannot require ' + k + ' correct results in ' + n + ' matches. ' +
                      'Lower the number of correct results or increase the number of matches.');

        var pos = VR(s, n);                                  /* s^n con BigInt */
        var fallos = n - k;
        var fijo = v.modo === 'fijo';
        var combi = fijo ? BigInt(1) : C(n, k);        /* posiciones de los fallos */
        var fav = combi * (BigInt(s - 1) ** BigInt(fallos));
        var p = frac(Number(fav), Number(pos));
        var unoEntre = Number(pos) / Number(fav);

        var razon;
        if (fallos === 0) {
          razon = 'There is only <b>one</b> column with all signs correct: ' + K('|A| = 1') + '.';
        } else if (fijo) {
          razon = 'The missed matches are <b>fixed</b> (' +
            (fallos === 1 ? 'it is the last one' : 'they are the ' + fallos + ' last ones') + '), so there is no ' +
            'choice to make: you only count the wrong signs you can put in them, ' +
            K('' + (s - 1) + '^{' + fallos + '} = ' + bigTxt(fav)) + ' favorable columns.';
        } else {
          razon = 'You have to choose <b>which</b> ' + k + ' matches you get right, in ' + K('C_{' + n + ',' + k + '} = ' + bigTxt(C(n, k))) +
            ' ways, and in each of them ' + fallos + ' missed matches can take any of the ' +
            (s - 1) + ' wrong signs, ' + K('' + (s - 1) + '^{' + fallos + '} = ' + bigTxt(BigInt(s - 1) ** BigInt(fallos))) +
            ' ways. In total ' + K('|A| = ' + bigTxt(C(n, k)) + ' \\cdot ' + bigTxt(BigInt(s - 1) ** BigInt(fallos)) + ' = ' + bigTxt(fav)) + '.';
        }

        var tabAciertos = [];
        var j;
        for (j = n; j >= Math.max(0, n - 4); j--) {
          var fj = C(n, j) * (BigInt(s - 1) ** BigInt(n - j));
          tabAciertos.push({
            celdas: [String(j) + ' matches', bigTxt(fj),
                     K('\\dfrac{' + bigTxt(fj) + '}{' + bigTxt(pos) + '}'),
                     fija(Number(fj) / Number(pos), 8)],
            clase: j === k ? 'ap-hi' : ''
          });
        }

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> Yes, if we assume that in each match the ' + s +
          ' signs are random and you fill them in at random. Then the ' + bigTxt(pos) +
          ' possible columns are equally likely.</div>' +
          '<div class="mx-info"><b>Step 2: Count.</b> Possible cases: each match admits ' + s +
          ' signs and there are ' + n + ' matches, with repetition and order, so ' +
          KD('|E| = VR_{' + s + ',' + n + '} = ' + s + '^{' + n + '} = ' + bigTxt(pos)) +
          'Favourable cases: ' + razon + '</div>' +
          '<div class="mx-info"><b>Step 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + bigTxt(fav) + '}{' + bigTxt(pos) + '} \\approx ' + fijaTex(fVal(p), 8)) + '</div>' +
          resultado(fija(fVal(p), 8), 'P(exactly ' + k + ' correct results in ' + n + ' matches)') +
          resultado('1 in ' + nc(unoEntre, 0), 'Another way to say the same thing') +
          tabla(['Correct results required', 'Favourable cases', 'Probability', 'Approximate value'], tabAciertos) +
          nota('The table always counts the misses <b>in any position</b>. Compare the 28 columns of ' +
               '“13 correct” with the 2 you get if you require getting the first 13 right and missing exactly the last one: ' +
               'the difference is the ' + K('C_{14,13} = 14') + ' ways of choosing the missed match.') +
          figFraccion(Number(fav), Number(pos),
            'With ' + bigTxt(pos) + ' possible columns, the bar of the favourable ones is so thin that you cannot see it: ' +
            'that is the real scale of the game.') +
          nota('<b>Translation into real life.</b> Filling in one column at random every week, a full 14 ' +
               'would come up on average once every ' + nc(4782969 / 52, 0) + ' years. Real pool prizes ' +
               'do not come from pure chance but from knowing football: that is why the assumption that the ' +
               'three signs are equally likely is <b>false</b> in a real match between a top side and a newly promoted one.') +
          aviso('<b>The pools die is not the pools.</b> If instead of three signs you used a die ' +
                'with three faces marked “1”, two “X” and one “2”, the signs would no longer be equally likely and ' +
                'you could not use ' + K('3^{14}') + '. You\'ll see it in the asymmetric die applet.') +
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
      'The Primitiva lottery',
      'In the Primitiva 6 different numbers are chosen out of 49, order not mattering. The number of possible ' +
      'bets is ' + K('C_{49,6}') + '. Change the number of balls in the drum and the number of hits you want to ' +
      'calculate: with <code>49</code> balls and <code>6</code> hits you get the probability of the jackpot. ' +
      'The applet compares the outcome to everyday risks.',
      [
        { id: 'N', label: 'Balls in the drum', type: 'range', min: 10, max: 60, step: 1, value: 49 },
        { id: 'e', label: 'Numbers to be chosen', type: 'range', min: 2, max: 8, step: 1, value: 6 },
        { id: 'a', label: 'What you want', type: 'range', min: 0, max: 8, step: 1, value: 6 },
        { type: 'presets', list: [
          { label: 'Primitiva 6/49: jackpot',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 6; } },
          { label: 'Primitiva 6/49: 5 hits',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 5; } },
          { label: 'Primitiva 6/49: 4 hits',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 4; } },
          { label: 'Primitiva 6/49: 3 hits',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 3; } },
          { label: 'Small drum 6/20: jackpot',
            apply: function (c) { c.N.value = 20; c.e.value = 6; c.a.value = 6; } },
          { label: 'Draw 5/45: jackpot',
            apply: function (c) { c.N.value = 45; c.e.value = 5; c.a.value = 5; } }
        ] }
      ],
      function (v) {
        var N = entero(v.N, 10, 60, 'The number of balls');
        var e = entero(v.e, 2, 8, 'The number of numbers that are chosen');
        var a = entero(v.a, 0, 8, 'The number of hits');
        if (e > N) throw Error('You can\'t choose ' + e + ' numbers from a drum of ' + N + ' balls.');
        if (a > e) throw Error('You cannot hit ' + a + ' numbers if you only choose ' + e + '. Lower the number of hits.');
        if (e - a > N - e)
          throw Error('With ' + N + ' balls and ' + e + ' chosen there are not enough possible missed numbers ' +
                      'to hit only ' + a + '. Raise the number of hits.');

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
            celdas: [String(j) + ' matches', bigTxt(fj), fija(Number(fj) / Number(pos), 9),
                     '1 in ' + nc(Number(pos) / Number(fj), 0)],
            clase: j === a ? 'ap-hi' : ''
          });
        }

        var comparativa = barras({
          items: [
            { lab: 'This prize', valor: fVal(p), txt: '1 in ' + nc(unoEntre, 0), color: COL.azul },
            { lab: 'Jackpot 6/49', valor: 1 / 13983816, txt: '1 in 13,983,816', color: COL.morado },
            { lab: 'Being struck by lightning', valor: 1 / 15000, txt: '1 in 15,000', color: COL.naranja }
          ],
          max: Math.max(fVal(p), 1 / 15000),
          cap: 'Comparison of scales. The probability of a person being struck by lightning during their ' +
               'lifetime is of the order of 1 in 15,000: about a thousand times greater than the Primitiva jackpot.',
          label: 'Comparison of very small probabilities'
        });

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> Yes: the drum is built so that the ' + N +
          ' balls are physically indistinguishable, so all bets are equally likely.</div>' +
          '<div class="mx-info"><b>Step 2: Count.</b> The order of the balls doesn\'t matter and they don\'t repeat, so ' +
          'the possible cases are <b>combinations</b>:' +
          KD('|E| = C_{' + N + ',' + e + '} = \\dfrac{' + N + '!}{' + e + '!\\,(' + N + '-' + e + ')!} = ' + bigTxt(pos)) +
          'To get exactly ' + a + ' correct numbers you must choose ' + a + ' of the ' + e + ' winning numbers and ' +
          (e - a) + ' of the ' + (N - e) + ' non-winning ones:' +
          KD('|A| = C_{' + e + ',' + a + '} \\cdot C_{' + (N - e) + ',' + (e - a) + '} = ' +
             bigTxt(C(e, a)) + ' \\cdot ' + bigTxt(C(N - e, e - a)) + ' = ' + bigTxt(fav)) + '</div>' +
          '<div class="mx-info"><b>Step 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + bigTxt(fav) + '}{' + bigTxt(pos) + '} \\approx ' + fijaTex(fVal(p), 9)) + '</div>' +
          resultado(fija(fVal(p), 9), 'P(exactly ' + a + ' matches)') +
          resultado('1 in ' + nc(unoEntre, 0), 'Average number of bets needed') +
          tabla(['Correct', 'Favourable cases', 'Probability', 'Frequency'], filas) +
          comparativa +
          kvs([['Possible cases', bigTxt(pos)],
               ['Favourable cases', bigTxt(fav)],
               ['Playing a bet a week', nc(anios, 0) + ' years on average']]) +
          nota('<b>How to read such a small number.</b> Saying ' + K('P \\approx ' + fijaTex(fVal(p), 9)) +
               ' means nothing to anybody. Saying “once every ' + nc(anios, 0) + ' years playing one bet ' +
               'a week” does. Translating probability to a human scale is part of the answer.') +
          aviso('<b>Careful with “almost impossible”.</b> That the probability is tiny does not mean it never happens: ' +
                'millions of bets are placed every week, which is why someone gets it right from time to ' +
                'time. What is unlikely is that it happens <b>to you</b>.');
      });
  };

  /* ==================================================================
     8) dosEtapas — Laplace en dos etapas (4.6.3.3)
     ================================================================== */
  R.dosEtapas = function (node) {
    shell(node,
      'Laplace in two stages',
      'An urn has balls numbered from 1 to <i>n</i>. <b>Two</b> balls are drawn and with them we form a ' +
      'two-digit number: the first ball gives the tens digit and the second the units digit. ' +
      'The case in the notes is <code>8</code> balls, <b>without</b> replacement and the condition ' +
      '<code>multiple of 5</code>. Change the condition and the type of draw and see how the ' +
      K('|E|') + ' and ' + K('|A|') + '.',
      [
        { id: 'n', label: 'Balls numbered from 1 to n', type: 'range', min: 4, max: 9, step: 1, value: 8 },
        { id: 'dev', label: 'Type of extraction', type: 'select', value: 'sin', options: [
          { value: 'sin', label: 'Without replacement: the digits are different' },
          { value: 'con', label: 'With replacement: the digits can repeat' }
        ] },
        { id: 'cond', label: 'Condition on the number formed', type: 'select', value: 'm5', options: [
          { value: 'm5', label: 'Multiple of 5' },
          { value: 'm3', label: 'Multiple of 3' },
          { value: 'par', label: 'Par' },
          { value: 'may', label: 'Greater than 50' },
          { value: 'cap', label: 'Palindrome (both digits equal)' }
        ] },
        { type: 'presets', list: [
          { label: '8 balls, without replacement, multiple of 5',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'm5'; } },
          { label: '8 balls, with replacement, multiple of 5',
            apply: function (c) { c.n.value = 8; c.dev.value = 'con'; c.cond.value = 'm5'; } },
          { label: '8 balls, without replacement, even',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'par'; } },
          { label: '8 balls, without replacement, greater than 50',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'may'; } },
          { label: '6 balls, without replacement, multiple of 3',
            apply: function (c) { c.n.value = 6; c.dev.value = 'sin'; c.cond.value = 'm3'; } },
          { label: '9 balls, with replacement, palindrome',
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
          may: 'greater than 50', cap: 'palindrome'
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
          ? 'A number is a multiple of 5 when it ends in 0 or 5. Since there is no ball with 0, ' +
            'the <b>second</b> ball must be the 5. The first can be any of the ' +
            'others' + (con ? ' or the 5 itself' : '') + ': ' + fav + ' favorable cases.'
          : 'We go through the ' + pos + ' possible numbers and count those that satisfy the condition: ' +
            fav + ' favorable cases.';

        var arb = arbol({
          lab: 'Draw',
          hijos: [
            { lab: 'Favourable 2nd ball', p: frac(fav, pos), color: COL.azul,
              hojaTxt: 'number ' + nombreCond },
            { lab: 'resto', p: frac(pos - fav, pos), color: COL.guia, hojaTxt: 'does not comply' }
          ]
        }, { cap: 'Seen as a single effective stage: of the ' + pos + ' equally likely numbers, ' + fav +
                  ' satisfy the condition.', comprueba: true, label: 'Distribution of possible cases' });

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> Yes. The balls cannot be told apart by touch, ' +
          'so all ordered pairs ' + K('(\\text{ten}, \\text{unit})') + ' are equally likely. ' +
          'The sample space is the <b>ordered pairs</b>, not the single numbers.</div>' +
          '<div class="mx-info"><b>Step 2: Count the possible cases.</b> Order matters (25 is not 52) and ' +
          (con ? 'digits can repeat' : 'digits cannot repeat') + ', so they are ' +
          (con ? '<b>variations with repetition</b>' : '<b>variations</b>') + ':' +
          KD((con ? 'VR_{' + n + ',2} = ' + n + '^2' : 'V_{' + n + ',2} = ' + n + ' \\cdot ' + (n - 1)) +
             ' = ' + bigTxt(bigFormula)) + formula + '</div>' +
          '<div class="mx-info"><b>Step 2b: Count favorable cases.</b> ' + razonamiento + '</div>' +
          '<div class="mx-info"><b>Favorable numbers.</b>' +
          fichas(favs.slice(0, 40).map(function (x) { return String(x); }), 'ap-in') +
          (favs.length > 40 ? '<p>Showing the first 40 of ' + favs.length + '.</p>' : '') + '</div>' +
          '<div class="mx-info"><b>Step 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + fav + '}{' + pos + '} = ' + fracFull(p)) + '</div>' +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(number) ' + nombreCond + ')') +
          arb +
          figFraccion(fav, pos, 'Each square is an ordered pair of balls.') +
          nota('<b>The key idea of this section.</b> When an experiment has several stages, the hard part is not ' +
               'dividing, it is <b>deciding what a case is</b>. Here a case is not “a ball” but “an ordered pair ' +
               'of balls”, which is why we count variations and not combinations.') +
          aviso('<b>With or without replacement.</b> Compare the two multiple-of-5 presets: the ' +
                'counts change (' + K('56') + ' compared with ' + K('64') + ' possible), and yet the ' +
                'probability is the same, ' + K(fracTex(frac(1, 8))) + '. The fact that two routes give the ' +
                'same result does not mean you can confuse them: every count must be justified.');
      });
  };

  /* ==================================================================
     9) dadoCargado — el dado cargado (4.6.4.1)
     ================================================================== */
  R.dadoCargado = function (node) {
    shell(node,
      'The loaded die',
      'A loaded die has putty inside, so the probability of each face is proportional to a ' +
      '<b>weight</b>. Write the six weights separated by commas, for example <code>1, 2, 3, 4, 5, 6</code> ' +
      '(the case in the notes, where ' + K('p(k) = k/21') + '), and choose the event. ' +
      'The applet compares the real probability with what you would get, wrongly, by applying Laplace.',
      [
        { id: 'pesos', label: 'Weights of faces 1 to 6', type: 'text', value: '1, 2, 3, 4, 5, 6',
          placeholder: '1, 2, 3, 4, 5, 6   ·   1, 1, 1, 1, 1, 5' },
        { id: 'suc', label: 'Event', type: 'select', value: 'par', options: [
          { value: 'par', label: 'Even: {2, 4, 6}' },
          { value: 'impar', label: 'Odd: {1, 3, 5}' },
          { value: 'primo', label: 'Prime: {2, 3, 5}' },
          { value: 'may4', label: 'Greater than 4: {5, 6}' },
          { value: 'seis', label: 'A six: {6}' },
          { value: 'd23', label: 'A 2 or a 3: {2, 3}' }
        ] },
        { type: 'presets', list: [
          { label: 'p(k) = k/21: P(even) = 4/7',
            apply: function (c) { c.pesos.value = '1, 2, 3, 4, 5, 6'; c.suc.value = 'par'; } },
          { label: 'Fair die',
            apply: function (c) { c.pesos.value = '1, 1, 1, 1, 1, 1'; c.suc.value = 'par'; } },
          { label: 'P(6) = 0.25 and the others equal',
            apply: function (c) { c.pesos.value = '15, 15, 15, 15, 15, 25'; c.suc.value = 'par'; } },
          { label: 'Heavier even faces: P(even) = 0.6',
            apply: function (c) { c.pesos.value = '4, 6, 4, 6, 4, 6'; c.suc.value = 'd23'; } },
          { label: 'Loaded towards the six',
            apply: function (c) { c.pesos.value = '1, 1, 1, 1, 1, 5'; c.suc.value = 'seis'; } },
          { label: 'p(k) = k/21: P(prime)',
            apply: function (c) { c.pesos.value = '1, 2, 3, 4, 5, 6'; c.suc.value = 'primo'; } }
        ] }
      ],
      function (v) {
        var L = lista(v.pesos, 6, 'The list of weights');
        if (L.length !== 6)
          throw Error('A die has six faces: write down exactly six weights separated by commas. ' +
                      'Example: 1, 2, 3, 4, 5, 6');
        var pesos = L.map(function (x, i) {
          var y = numero(x, 0, 100000, 'The weight of face ' + (i + 1));
          return decFrac(y);
        });
        var total = pesos.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1));
        if (fVal(total) <= 0) throw Error('The sum of the weights is 0: at least one face must have positive weight.');
        var probs = pesos.map(function (f) { return fDiv(f, total); });

        var conj = { par: [2, 4, 6], impar: [1, 3, 5], primo: [2, 3, 5],
                     may4: [5, 6], seis: [6], d23: [2, 3] }[v.suc];
        var nombre = { par: 'par', impar: 'impar', primo: 'primo', may4: 'greater than 4',
                       seis: 'the six', d23: '2 o 3' }[v.suc];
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
        filas.push({ celdas: ['<b>Sum</b>', '<b>' + pTxt(total) + '</b>',
                              '<b>' + K(fracTex(probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) + '</b>',
                              '<b>1</b>', '<b>1</b>'], clase: 'ap-tot' });

        var fig = barras({
          items: probs.map(function (f, k) {
            return { lab: 'face ' + (k + 1), valor: fVal(f), txt: fracTxt(f),
                     color: conj.indexOf(k + 1) >= 0 ? COL.azul : COL.guia };
          }),
          max: Math.max.apply(null, probs.map(fVal)),
          cap: 'In blue, the faces favourable to the event. The line of a fair die would be the same height ' +
               K(fracTex(frac(1, 6))) + ' on all bars.',
          label: 'Probability of each face of the loaded die'
        });

        var difer = fResta(pA, pLap);
        var absDif = fVal(difer) < 0 ? fResta(frac(0, 1), difer) : difer;
        var veredicto = eq
          ? bien('The six weights are equal, so this die <b>is not loaded</b>: it matches Laplace.')
          : mal('<b>This die is loaded.</b> The six faces are not equally likely, so Laplace’s rule cannot be applied. ' +
                (fVal(difer) === 0
                  ? 'For this particular event Laplace happens to give the right value (' + K(fracTex(pA)) + '), but the reasoning is not valid.'
                  : 'Applying it would give ' + K(fracTex(pLap)) + ' while the correct value is ' + K(fracTex(pA)) + ': an error of ' +
                    K(fracTex(absDif) + ' \\approx ' + kf(fVal(absDif), 4)) + ' in absolute value.'));

        return fig + tabla(['Face', 'Weight', 'Real probability', 'Decimal', 'If it were fair'], filas) +
          '<div class="mx-info"><b>Calculation of the event.</b> Elementary events are mutually exclusive, so ' +
          'add up their probabilities:' +
          KD('P(\\text{' + nombre + '}) = ' + conj.map(function (k) { return 'p(' + k + ')'; }).join(' + ') +
             ' = ' + conj.map(function (k) { return fracTex(probs[k - 1]); }).join(' + ') +
             ' = ' + fracFull(pA)) + '</div>' +
          '<div class="ap-grid2">' +
          tarjeta('Correct probability', resultado(fracTxt(pA) + ' = ' + nc(fVal(pA), 4), 'Adding the weights'), 'ap-card-ok') +
          tarjeta('Laplace applied naively', resultado(fracTxt(pLap) + ' = ' + nc(fVal(pLap), 4), 'counting faces: ' + conj.length + ' of 6'), eq ? 'ap-card-ok' : 'ap-card-ko') +
          '</div>' +
          veredicto +
          bien('<b>Compulsory check.</b> The sum of the six probabilities is ' +
               K(fracTex(probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) +
               '. If the sum were not 1, the distribution of weights would be wrong.') +
          nota('<b>What this applet shows.</b> Laplace’s rule <b>is not the definition</b> of ' +
               'probability: it is a formula valid only when there is equiprobability. Here the probabilities ' +
               'exist and can be computed perfectly, but they are <b>not</b> obtained by counting faces.') +
          aviso('<b>Where the weights come from.</b> With a really loaded die the weights are not given in the statement: ' +
                'you have to <b>measure</b> them by rolling it many times and looking at the relative frequencies.');
      });
  };

  /* ==================================================================
     10) quinielaAsimetrica — el dado de quinielas asimétrico (4.6.4.2)
     ================================================================== */
  R.quinielaAsimetrica = function (node) {
    shell(node,
      'The asymmetric pools die',
      'There is a cubic die for filling in football pools which has <b>three faces marked “1”</b>, ' +
      '<b>two “X”</b> and <b>one “2”</b>. Its sample space ' + K('E = \\{1, X, 2\\}') + ', ' +
      'has only three outcomes, which are <b>not</b> equally likely. Move the sliders to distribute ' +
      'the six faces (the case in the notes is <code>3</code>, <code>2</code>, <code>1</code>) and notice the ' +
      'difference between the coarse and the fine sample space.',
      [
        { id: 'c1', label: 'Faces marked with 1', type: 'range', min: 0, max: 6, step: 1, value: 3 },
        { id: 'cx', label: 'Faces marked with X', type: 'range', min: 0, max: 6, step: 1, value: 2 },
        { id: 'c2', label: 'Faces marked with 2', type: 'range', min: 0, max: 6, step: 1, value: 1 },
        { type: 'presets', list: [
          { label: 'Notes data: 3, 2, 1',
            apply: function (c) { c.c1.value = 3; c.cx.value = 2; c.c2.value = 1; } },
          { label: 'Balanced die: 2, 2, 2',
            apply: function (c) { c.c1.value = 2; c.cx.value = 2; c.c2.value = 2; } },
          { label: 'Very favourable to home: 4, 1, 1',
            apply: function (c) { c.c1.value = 4; c.cx.value = 1; c.c2.value = 1; } },
          { label: 'Many draws: 1, 4, 1',
            apply: function (c) { c.c1.value = 1; c.cx.value = 4; c.c2.value = 1; } },
          { label: 'All 1s: certain event',
            apply: function (c) { c.c1.value = 6; c.cx.value = 0; c.c2.value = 0; } },
          { label: 'No draws: 3, 0, 3',
            apply: function (c) { c.c1.value = 3; c.cx.value = 0; c.c2.value = 3; } }
        ] }
      ],
      function (v) {
        var a = entero(v.c1, 0, 6, 'Faces with 1');
        var b = entero(v.cx, 0, 6, 'Faces with X');
        var c = entero(v.c2, 0, 6, 'Faces with 2');
        var tot = a + b + c;
        if (tot !== 6)
          throw Error('A cube has 6 faces and you have distributed ' + tot + '. Adjust the sliders until ' +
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
          cap: '<b>Fine</b> sample space: the six faces of the cube. These <b>are</b> equally likely because ' +
               'the cube is geometrically symmetrical.',
          label: 'The six faces of the football-pools die'
        });

        var figProb = barras({
          items: simbolos.map(function (o) {
            return { lab: 'sign ' + o.s, valor: fVal(o.p), txt: fracTxt(o.p),
                     nota: o.n + ' with 6 faces', color: o.color };
          }),
          max: 1,
          cap: '<b>Coarse</b> sample space: the three signs. Here the bars have different heights, which is why ' +
               'saying “there are three outcomes, so each is worth 1/3” is false.',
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
            ? bien('With this distribution the signs <b>are</b> equally likely, and only then ' +
                   'does this match what Laplace would give for the signs.')
            : mal('<b>Trap detected.</b> ' + K('E = \\{1, X, 2\\}') + ' there are three elements, but they are not ' +
                  'equally likely: ' + K('P(1) = ' + fracTex(p1)) + ', ' + K('P(X) = ' + fracTex(pX)) + ' and ' +
                  K('P(2) = ' + fracTex(p2)) + '. Apply ' + K('1/3') + ' to every sign would be a mistake.')) +
          '<div class="mx-info"><b>The rescue manoeuvre.</b>' +
          pasos([
            'Find a <b>finer</b> sample space in which there is equiprobability: here, the <b>six ' +
              'faces</b> of the cube, which are physically indistinguishable.',
            'Write the event you are interested in as a <b>union</b> of elementary events of that fine space: ' +
              K('\\{1\\} = \\{c_1, c_2, \\ldots\\}') + ' with ' + a + ' faces.',
            'Apply Laplace in the fine space and <b>group</b>: ' +
              KD('P(1) = \\dfrac{' + a + '}{6} = ' + fracTex(p1) + ' \\qquad P(X) = \\dfrac{' + b + '}{6} = ' + fracTex(pX) +
                 ' \\qquad P(2) = \\dfrac{' + c + '}{6} = ' + fracTex(p2))
          ]) + '</div>' +
          bien('<b>Check.</b> The three signs are mutually exclusive and cover the whole space: ' +
               K(fracTex(p1) + ' + ' + fracTex(pX) + ' + ' + fracTex(p2) + ' = ' + fracTex(fSuma(fSuma(p1, pX), p2))) + '.') +
          nota('<b>A general rule worth memorising.</b> “Counting outcomes” only works if those outcomes ' +
               'are equally likely. When they are not, you go down one level of detail until you find a space ' +
               'where they are, and then you group. It is exactly what we did with the coloured urn: ' +
               'you count <b>balls</b>, not colours.');
      });
  };

  /* ==================================================================
     11) frecuentista — sin simetría hay que experimentar (4.6.5)
     ================================================================== */
  R.frecuentista = function (node) {
    shell(node,
      'No symmetry: you have to experiment',
      'A sack holds grains of barley and wheat mixed in a proportion that <b>nobody knows</b>. ' +
      'There is no symmetry that lets you apply Laplace: the only way out is to take out grains, put them back and ' +
      'note the relative frequency. Set the real proportion (which in real life would be a secret), the number ' +
      'of draws and a seed, for example <code>7</code>, so you can repeat the experiment in class.',
      [
        { id: 'p', label: 'Actual proportion of barley (secret)', type: 'range', min: 0, max: 1, step: 0.01, value: 0.3 },
        { id: 'N', label: 'Number of draws', type: 'select', value: '1000', options: [
          { value: '10', label: '10 draws' },
          { value: '100', label: '100 draws' },
          { value: '1000', label: '1000 draws' },
          { value: '10000', label: '10 000 draws' }
        ] },
        { id: 'sem', label: 'Random seed', type: 'number', value: 7, min: 1, max: 9999 },
        { type: 'presets', list: [
          { label: 'Barley 30%, 1000 draws',
            apply: function (c) { c.p.value = 0.3; c.N.value = '1000'; c.sem.value = 7; } },
          { label: 'Only 10 draws: a lot of noise',
            apply: function (c) { c.p.value = 0.3; c.N.value = '10'; c.sem.value = 7; } },
          { label: '10,000 draws: almost exact',
            apply: function (c) { c.p.value = 0.3; c.N.value = '10000'; c.sem.value = 7; } },
          { label: 'Mixture at 50%',
            apply: function (c) { c.p.value = 0.5; c.N.value = '1000'; c.sem.value = 3; } },
          { label: 'Drawing pin: point up 0.62',
            apply: function (c) { c.p.value = 0.62; c.N.value = '1000'; c.sem.value = 11; } },
          { label: 'Rare event: 0.05',
            apply: function (c) { c.p.value = 0.05; c.N.value = '1000'; c.sem.value = 5; } }
        ] }
      ],
      function (v) {
        var p = numero(v.p, 0, 1, 'The real proportion');
        var N = entero(v.N, 1, 10000, 'The number of draws');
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
          cap: 'As the number of draws grows, the relative frequency settles around the ' +
               'real value ' + K(kf(p, 2)) + ': this is the <b>Law of Large Numbers</b>.',
          label: 'Stabilization of relative frequency'
        });

        var figComp = pictograma({
          grupos: [{ lab: 'Barley obtained', n: Math.round(100 * frFinal), color: COL.naranja },
                   { lab: 'Wheat obtained', n: 100 - Math.round(100 * frFinal), color: COL.teal }],
          cols: 20,
          cap: 'Estimated distribution over 100 grains, according to the experiment ' + nc(N, 0) + ' draws.',
          label: 'Estimate of the composition of the sack'
        });

        return '<div class="mx-info"><b>Step 1: Is it regular?</b> <b>No</b>. No physical symmetry ' +
          'tells us what proportion of barley is in the sack. Laplace is no use: we cannot write ' +
          K('1/2') + ' just because there are two kinds of grain.</div>' +
          figSerie + figComp +
          tabla(['Draws N', 'Barley grains', 'Relative frequency', 'Error with respect to the real value'], filas) +
          resultado(nc(frFinal, 4), 'Estimate of P(barley) after ' + nc(N, 0) + ' draws') +
          '<div class="mx-info"><b>The frequentist definition.</b>' +
          KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N}') +
          'The relative frequency of ' + nc(N, 0) + ' draws is ' + K(kf(frFinal, 4)) +
          ', which as an approximate fraction is ' + K(fracTex(estim)) + '. The real value was ' + K(kf(p, 2)) +
          ' and the error made, ' + K(kf(Math.abs(frFinal - p), 4)) + '.</div>' +
          tabla(['Type of probability', 'When is it used?', 'How it is obtained'], [
            ['A priori', 'There is symmetry or a theoretical model', 'Laplace, combinatorics, trees: before experimenting'],
            ['A posteriori', 'No recognisable symmetry', 'Relative frequencies of many repetitions']
          ]) +
          nota('<b>Try lowering N to 10.</b> With few draws the relative frequency jumps wildly and ' +
               'can be far from the real value. Probability cannot be “seen” in a few repetitions: ' +
               'that is the reasoning error behind the gambler’s fallacy.') +
          nota('<b>The seed.</b> Changing the seed is like repeating the experiment on another day. The numbers ' +
               'are different, but the final tendency is the same: that is precisely what makes the ' +
               'frequentist definition usable.') +
          aviso('<b>Limit of the method.</b> The relative frequency never gives the exact value, only an estimate ' +
                'that keeps improving. It requires being able to <b>repeat</b> the experiment under the same conditions: if the ' +
                'event happens only once (for example, “it will rain tomorrow”), this route does not work either.');
      });
  };

  /* ==================================================================
     12) razonInsuficiente — el principio de razón insuficiente (4.6.6.1)
     ================================================================== */
  R.razonInsuficiente = function (node) {
    shell(node,
      'The principle of insufficient reason',
      'Bernoulli proposed sharing probability equally among the possibilities when nothing is ' +
      'known. The applet takes this principle to absurdity: write <b>mutually exclusive</b> hypotheses separated by ' +
      'semicolons, for example <code>inhabited; uninhabited</code>, and the probability you assign to each ' +
      'one, for example <code>1/2</code>. Then check whether the sum can be 1.',
      [
        { id: 'hip', label: 'Mutually exclusive hypotheses (separated by ;)', type: 'area',
          value: 'Mars is inhabited only by men; Mars is inhabited only by women; Mars is inhabited by men and women',
          placeholder: 'inhabited; uninhabited' },
        { id: 'p', label: 'Probability assigned to each hypothesis', type: 'text', value: '1/2' },
        { type: 'presets', list: [
          { label: 'Mars: three hypotheses to 1/2',
            apply: function (c) {
              c.hip.value = 'Mars is inhabited only by men; Mars is inhabited only by women; Mars is inhabited by men and women';
              c.p.value = '1/2';
            } },
          { label: 'Two hypotheses at 1/2: consistent',
            apply: function (c) { c.hip.value = 'Mars is inhabited; Mars is uninhabited'; c.p.value = '1/2'; } },
          { label: 'Four hypotheses to 1/2',
            apply: function (c) {
              c.hip.value = 'only bacteria; only plants; only animals; no life';
              c.p.value = '1/2';
            } },
          { label: 'Six-sided die to 1/6: coherent',
            apply: function (c) { c.hip.value = 'rolls 1; rolls 2; rolls 3; rolls 4; rolls 5; rolls 6'; c.p.value = '1/6'; } },
          { label: 'Loaded coin: 0.6 and 0.6',
            apply: function (c) { c.hip.value = 'lands heads; lands tails'; c.p.value = '0.6'; } },
          { label: 'Three 1/3 hypotheses: consistent',
            apply: function (c) { c.hip.value = 'home win; draw; away win'; c.p.value = '1/3'; } }
        ] }
      ],
      function (v) {
        var trozos = String(v.hip == null ? '' : v.hip).split(/[;\n]+/)
          .map(function (x) { return String(x).trim(); })
          .filter(function (x) { return x !== ''; });
        if (trozos.length < 2)
          throw Error('Write at least two hypotheses separated by semicolons. Example: inhabited; uninhabited');
        if (trozos.length > 8)
          throw Error('With more than eight hypotheses the table becomes unreadable: use eight at most.');
        var pu = leeP(v.p, 'The probability assigned to each hypothesis');
        var k = trozos.length;
        var suma = fProd(pu, frac(k, 1));
        var coh = fIgual(suma, frac(1, 1));
        var exceso = fResta(suma, frac(1, 1));
        var justa = frac(1, k);

        var filas = trozos.map(function (t, i) {
          return { celdas: [K('H_{' + (i + 1) + '}'), esc(t), K(fracTex(pu)), K(fracTex(justa))], clase: '' };
        });
        filas.push({ celdas: ['<b>Sum</b>', '<b>' + k + ' mutually exclusive hypotheses</b>',
                              '<b>' + K(fracTex(suma)) + '</b>', '<b>1</b>'], clase: 'ap-tot' });

        var fig = barras({
          items: [
            { lab: 'Amount allocated', valor: fVal(suma), txt: fracTxt(suma),
              color: coh ? COL.verde : COL.rojo },
            { lab: 'Maximum allowed', valor: 1, txt: '1', color: COL.guia }
          ],
          max: Math.max(1, fVal(suma)),
          cap: coh ? 'The sum is exactly 1: the distribution is consistent.'
                   : 'The red bar goes beyond the available total: the distribution is <b>impossible</b>.',
          label: 'Sum of assigned probabilities'
        });

        var veredicto = coh
          ? bien('<b>Consistent distribution.</b> The ' + k + ' hypotheses are mutually exclusive and their sum is ' +
                 K(fracTex(suma)) + ' = 1, so the distribution does not contradict any property. ' +
                 'Consistent does not mean true: it is still a hypothesis about the world.')
          : mal('<b>Absurd detected.</b> ' + k + ' mutually exclusive hypotheses at ' + K(fracTex(pu)) +
                ' each add up to ' + K(fracTex(suma)) + ', which ' +
                (fVal(suma) > 1 ? 'goes beyond 1 by ' + K(fracTex(exceso)) : 'does not reach 1; it is short by ' +
                 K(fracTex(fResta(frac(1, 1), suma)))) +
                '. And that is impossible: mutually exclusive events that exhaust all possibilities must add up to ' +
                'exactly 1.');

        return fig + tabla(['Hypothesis', 'Question', 'Assigned probability', 'Correct uniform distribution'], filas) +
          veredicto +
          '<div class="mx-info"><b>Bernoulli\'s reasoning, step by step.</b>' +
          pasos([
            'I know nothing about Mars, so “inhabited” and “uninhabited” seem equally plausible to me: ' +
              K('P = 1/2') + ' to each.',
            'But I do not know anything about <b>who</b> lives there either. By the same principle, each of the ' + k +
              ' hypotheses in the table gets ' + K(fracTex(pu)) + '.',
            'Adding them up gives ' + K(fracTex(suma)) + '. ' +
              (coh ? 'In this case it happens to add up.'
                   : 'Contradiction: the <b>same</b> rule, applied to two different descriptions of the same ' +
                     'problem, gives incompatible results.')
          ]) + '</div>' +
          aviso('<b>Conclusion of the section.</b> Ignorance <b>does not produce</b> equiprobability. Sharing ' +
                'equally “because I know nothing” depends on how you have split up the possibilities, and ' +
                'that split is your decision, not a fact of the problem.') +
          nota('<b>Its real value: a negative criterion.</b> The principle is no use for assigning probabilities, ' +
               'but it is for detecting inconsistencies: if a distribution made “out of ignorance” gives a sum that is not ' +
               '1, that distribution is wrong. As a test for rejecting it works; as a source of numbers, no.') +
          nota('<b>And the limit of Laplace.</b> The rule says ' + K('P(A) = |A|/|E|') + ' how to calculate <b>if</b> ' +
               'there is equiprobability, but it does not say <b>how to know</b> whether there is. That has to be justified by the ' +
               'physical symmetry of the object or by measuring frequencies.');
      });
  };

  /* ==================================================================
     13) rango — el rango de la probabilidad (4.7.1.1)
     ================================================================== */
  R.rango = function (node) {
    shell(node,
      'The range of probability',
      'Every probability satisfies ' + K('0 \\le P(A) \\le 1') + ', because ' + K('0 \\le |A| \\le |E|') + '. ' +
      'Write a value in any of the three formats. ' + FORMATO_P + ' The applet places it on the ' +
      'scale, translates it into all three formats and tells you whether it is admissible. Try <code>1.4</code> and ' +
      '<code>-0.2</code> to see the two guaranteed errors.',
      [
        { id: 'p', label: 'Value you want to check', type: 'text', value: '1/4',
          placeholder: '0.25   ·   1/4   ·   25%' },
        { id: 'q', label: 'Reference value to compare', type: 'range', min: 0, max: 1, step: 0.05, value: 0.5 },
        { type: 'presets', list: [
          { label: 'Impossible event: 0', apply: function (c) { c.p.value = '0'; c.q.value = 0.5; } },
          { label: 'As likely as not: 1/2', apply: function (c) { c.p.value = '1/2'; c.q.value = 0.5; } },
          { label: 'Pretty likely: 75%', apply: function (c) { c.p.value = '75%'; c.q.value = 0.5; } },
          { label: 'Certain event: 1', apply: function (c) { c.p.value = '1'; c.q.value = 0.5; } },
          { label: 'Error: 1.4', apply: function (c) { c.p.value = '1.4'; c.q.value = 0.5; } },
          { label: 'Error: -0.2', apply: function (c) { c.p.value = '-0.2'; c.q.value = 0.5; } }
        ] }
      ],
      function (v) {
        var f = leeLibre(v.p, 'The value');
        var x = fVal(f);
        var q = numero(v.q, 0, 1, 'The reference value');
        var ok = x >= 0 && x <= 1;

        var etiqueta;
        if (!ok) etiqueta = 'inadmissible value';
        else if (x === 0) etiqueta = 'impossible event';
        else if (x < 0.5) etiqueta = 'unlikely';
        else if (x === 0.5) etiqueta = 'as likely as its opposite';
        else if (x < 1) etiqueta = 'quite likely';
        else etiqueta = 'certain event';

        var fig = escalaProb([
          { v: x, lab: 'your value: ' + pTxt(f), color: ok ? COL.azul : COL.rojo },
          { v: q, lab: 'reference: ' + nc(q, 2), color: COL.morado }
        ], ok ? 'Every admissible value falls inside the segment. Outside it there is no probability.'
              : 'The value you have written falls <b>outside</b> of the segment: it cannot be a probability.');

        var tabRef = tabla(['Fraction', 'Decimal', 'Percentage', 'Meaning'], [
          { celdas: [K('0'), K('0'), '0 %', 'Impossible event'], clase: x === 0 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(1, 4))), K(kf(0.25, 2)), '25 %', 'Unlikely'], clase: Math.abs(x - 0.25) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(1, 2))), K(kf(0.5, 1)), '50 %', 'As likely as its opposite'], clase: Math.abs(x - 0.5) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(3, 4))), K(kf(0.75, 2)), '75 %', 'Pretty likely'], clase: Math.abs(x - 0.75) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K('1'), K('1'), '100 %', 'Certain event'], clase: x === 1 ? 'ap-hi' : '' }
        ]);

        var razon = '<div class="mx-info"><b>Where does the range come from?</b> Laplace\'s own rule. ' +
          'As the event ' + K('A') + ' is inside ' + K('E') + ', it holds that ' + K('0 \\le |A| \\le |E|') +
          ', and dividing by ' + K('|E| > 0') + ':' +
          KD('0 \\le \\dfrac{|A|}{|E|} \\le 1 \\quad \\Longrightarrow \\quad 0 \\le P(A) \\le 1') +
          'The two extremes are reached: ' + K('P(\\varnothing) = 0') + ' and ' + K('P(E) = 1') + '.</div>';

        var comparacion = Math.abs(x - q) < 1e-12
          ? nota('Your value and the reference match: the two events would be just as likely.')
          : nota('Your value is <b>' + (x > q ? 'greater' : 'smaller') + '</b> than the reference ' + K(kf(q, 2)) +
                 ', so the corresponding event is ' + (x > q ? 'more' : 'less') + ' probable. ' +
                 'The difference is ' + K(kf(Math.abs(x - q), 4)) + '.');

        return fig +
          (ok
            ? bien('<b>Admissible value.</b> ' + K(pTxt(f)) + ' is between 0 and 1: it can be a probability. ' +
                   'Interpretation: <b>' + etiqueta + '</b>. ' + insignia('correct', 'si'))
            : mal('<b>Impossible value.</b> ' + K(pTxt(f)) + (x > 1
                ? ' is greater than 1. No probability exceeds 1, because no event can have more favourable ' +
                  'cases than possible ones. A “150% probability” means nothing.'
                : ' is negative. No probability is below 0, because you cannot count fewer than zero cases ' +
                  'favourable to it.') + ' ' + insignia('Guaranteed error', 'no'))) +
          kvs([['Fraction', pTxt(f)], ['Decimal', nc(x, 4)], ['Percentage', nc(100 * x, 2) + ' %'],
               ['Probability of the complement', ok ? pTxt(fResta(frac(1, 1), f)) : 'does not exist']]) +
          razon + tabRef + comparacion +
          '<div class="mx-info"><b>How to use this in an exam.</b>' +
          pasos([
            'Finish the exercise and <b> look at the number</b> you have obtained.',
            'If it is negative or greater than 1, look no further: there is certainly a calculation error. ' +
              'Go back and check the count.',
            'If it is between 0 and 1, it may be correct (although it is not guaranteed): then move on to the ' +
              'check of the sum of the elementary events.'
          ]) + '</div>' +
          aviso('<b>An important nuance.</b> That ' + K('P(A) = 0') + ' does not mean that ' + K('A') +
                ' is the empty set. When measuring the height of a person chosen at random, “measuring exactly ' +
                '1.750000... m” has probability 0 and yet it is a possible event. In finite ' +
                'spaces, however, ' + K('P(A) = 0') + ' is equivalent to ' + K('A = \\varnothing') + '.');
      });
  };

  /* ==================================================================
     14) sumaElementales — la suma de los sucesos elementales (4.7.1.3)
     ================================================================== */
  R.sumaElementales = function (node) {
    shell(node,
      'The sum of the elementary events',
      'Elementary events are mutually exclusive and together they cover the sample space, so ' +
      'their probabilities <b>must add up to 1</b>. Write the outcomes and their probability with a colon, ' +
      'separated by commas: <code>1:1/6, 2:1/6, 3:1/6</code>. ' + FORMATO_P + ' ' +
      'It is the most profitable error check of the whole topic.',
      [
        { id: 'datos', label: 'Results and their probabilities', type: 'area',
          value: '1:1/6, 2:1/6, 3:1/6, 4:1/6, 5:1/6, 6:1/6',
          placeholder: '1:1/6, 2:1/6   ·   heads:0.5, tails:0.5   ·   1:50%, X:30%, 2:20%' },
        { type: 'presets', list: [
          { label: 'Fair die',
            apply: function (c) { c.datos.value = '1:1/6, 2:1/6, 3:1/6, 4:1/6, 5:1/6, 6:1/6'; } },
          { label: 'Loaded die p(k) = k/21',
            apply: function (c) { c.datos.value = '1:1/21, 2:2/21, 3:3/21, 4:4/21, 5:5/21, 6:6/21'; } },
          { label: 'Pools die 3-2-1',
            apply: function (c) { c.datos.value = '1:1/2, X:1/3, 2:1/6'; } },
          { label: 'Urn: 3 red, 5 blue, 1 green',
            apply: function (c) { c.datos.value = 'red:3/9, blue:5/9, green:1/9'; } },
          { label: 'Bad distribution: 0.3 three times',
            apply: function (c) { c.datos.value = 'A:0.3, B:0.3, C:0.3'; } },
          { label: 'Distribution that goes over 1',
            apply: function (c) { c.datos.value = 'heads:0.6, tails:0.6'; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.datos, 'the list of outcomes', 12, '1:1/6, 2:1/6');
        var probs = pares.map(function (o) {
          if (o.val === null)
            throw Error('To the result «' + o.lab + '” the probability is missing. Write it ' + o.lab + ':1/6, ' +
                        'with a colon and the value after it.');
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
        filas.push({ celdas: ['<b>Sum</b>', '<b>' + K(fracTex(suma)) + '</b>',
                              '<b>' + K(kf(fVal(suma), 4)) + '</b>', '<b>' + pct(fVal(suma), 2) + '</b>'],
                     clase: ok ? 'ap-tot' : 'ap-ko' });

        var fig = barras({
          items: pares.map(function (o, j) {
            return { lab: o.lab, valor: fVal(probs[j]), txt: fracTxt(probs[j]), color: COL.azul };
          }).concat([{ lab: 'SUM', valor: fVal(suma), txt: fracTxt(suma),
                       color: ok ? COL.verde : COL.rojo }]),
          max: Math.max(1, fVal(suma)),
          cap: 'The last bar is the sum of all the previous ones. It should reach exactly 1.',
          label: 'Elementary probabilities and their sum'
        });

        var normal = probs.map(function (f) { return fDiv(f, suma); });
        var arreglo = ok ? '' :
          '<div class="mx-info"><b>How to fix it.</b> If the numbers come from weights rather than probabilities, ' +
          '<b>normalise</b> them by dividing by the sum:' +
          tabla(['Result', 'Value given', 'Standardized value'],
            pares.map(function (o, j) {
              return [esc(o.lab), K(fracTex(probs[j])), K(fracTex(normal[j]))];
            }).concat([['<b>Sum</b>', '<b>' + K(fracTex(suma)) + '</b>',
                        '<b>' + K(fracTex(normal.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) + '</b>']])) +
          '</div>';

        return fig + tabla(['Elementary event', 'Probability', 'Decimal', 'Percentage'], filas) +
          (ok
            ? bien('<b>Valid distribution.</b> ' + K(probs.map(function (f) { return fracTex(f); }).join(' + ') +
                   ' = ' + fracTex(suma)) + '. The sum is 1, as it should be. ' + insignia('Check passed', 'si'))
            : mal('<b>Impossible distribution.</b> The sum is ' + K(fracTex(suma) + ' = ' + kf(fVal(suma), 4)) +
                  ', and not 1. ' + (fVal(suma) > 1
                    ? 'You have gone over by ' + K(fracTex(fResta(suma, frac(1, 1)))) + ': you have distributed more ' +
                      'probability than exists.'
                    : 'You are short by ' + K(fracTex(fResta(frac(1, 1), suma))) + ': part of the sample space has been left ' +
                      'unassigned, or you have forgotten an outcome.') + ' ' +
                  insignia('Check failed', 'no'))) +
          arreglo +
          '<div class="mx-info"><b>Why does it have to be 1.</b> The ' + n + ' elementary events are ' +
          'mutually exclusive two by two and their union is the whole of ' + K('E') + '. By the rule of addition:' +
          KD('P(e_1) + P(e_2) + \\cdots + P(e_{' + n + '}) = P(E) = 1') + '</div>' +
          (eq
            ? bien('They are all worth the same, ' + K(fracTex(probs[0])) + ', so the experiment is ' +
                   '<b>regular</b>. In a regular experiment with ' + n + ' the results, each one is worth ' +
                   'necessarily ' + K(fracTex(frac(1, n))) + '.')
            : nota('The values are not all the same: the experiment is <b>not</b> regular. That is perfectly ' +
                   'legitimate (the loaded die is like that), but it means you cannot use Laplace by counting ' +
                   'outcomes.')) +
          aviso('<b>Always use it as a closure.</b> In any exercise in which you distribute probabilities between ' +
                'several cases — a table, a tree, a loaded die — add up at the end. If it is not 1, there is certainly an ' +
                'error, and you still have time to find it.');
      });
  };

  /* ==================================================================
     15) alMenos — la estrategia del «al menos» (4.7.2.1)
     ================================================================== */
  R.alMenos = function (node) {
    shell(node,
      'The “at least” strategy',
      'When the statement says "<b>at least</b> one...", calculating directly forces to add many cases. ' +
      'But the opposite is just one thing: “<b>none</b>”. Write the probability of success in one ' +
      'trial, for example <code>1/6</code> for getting a six with a die, and the number of trials, ' +
      'for example <code>3</code>.',
      [
        { id: 'p', label: 'Probability of success in one repetition', type: 'text', value: '1/6',
          placeholder: '1/6   ·   0.5   ·   25%' },
        { id: 'n', label: 'Number of repetitions', type: 'range', min: 1, max: 12, step: 1, value: 3 },
        { id: 'preg', label: 'Event you want to calculate', type: 'select', value: 'almenos1', options: [
          { value: 'almenos1', label: 'At least one success' },
          { value: 'ninguno', label: 'No successes' },
          { value: 'todos', label: 'All successes' }
        ] },
        { type: 'presets', list: [
          { label: 'Die 3 times: at least one six',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 3; c.preg.value = 'almenos1'; } },
          { label: 'Coin 5 times: at least one head',
            apply: function (c) { c.p.value = '1/2'; c.n.value = 5; c.preg.value = 'almenos1'; } },
          { label: 'Die 3 times: no sixes',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 3; c.preg.value = 'ninguno'; } },
          { label: 'Die 10 times: at least one six',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 10; c.preg.value = 'almenos1'; } },
          { label: 'Only one time: no shortcut',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 1; c.preg.value = 'almenos1'; } },
          { label: 'Coin 3 times: all heads',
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
        var elegido = { almenos1: { p: alMenos1, lab: 'at least one success in ' + n + ' trials' },
                        ninguno: { p: qn, lab: 'no successes in ' + n + ' trials' },
                        todos: { p: pn, lab: 'the ' + n + ' are successes' } }[v.preg];

        var arb = null;
        if (n <= 3) {
          var construye = function (nivel) {
            if (nivel === n) return { lab: '', hojaTxt: '' };
            var e = construye(nivel + 1), f = construye(nivel + 1);
            return { lab: 'trial ' + (nivel + 1), hijos: [
              { lab: 'success', p: p, color: COL.azul, hijos: e.hijos, hojaTxt: e.hijos ? '' : 'there is success' },
              { lab: 'failure', p: q, color: COL.rojo, hijos: f.hijos, hojaTxt: f.hijos ? '' : 'no success' }
            ] };
          };
          arb = arbol(construye(0), {
            cap: 'Of the ' + Math.pow(2, n) + ' branches, only <b>one</b> leads to “no successes”: the one that fails ' +
                 'every time. That is why the opposite is so convenient.',
            comprueba: true, label: 'Tree with ' + n + ' trials'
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
            { lab: 'No successes', valor: fVal(qn), txt: fracTxt(qn), color: COL.rojo },
            { lab: 'At least one', valor: fVal(alMenos1), txt: fracTxt(alMenos1), color: COL.verde }
          ],
          max: 1,
          cap: 'The two bars are opposite events: together they fill exactly the total.',
          label: 'Split between “none” and “at least one”'
        });

        return '<div class="mx-info"><b>Step 1: Identify the opposite event.</b> ' +
          'If ' + K('A = ') + '“At least one success”, then ' + K('\\overline{A} = ') +
          '“No successes”, that is, failing ' + n + ' times.</div>' +
          '<div class="mx-info"><b>Step 2: Calculate the opposite.</b> The trials are independent, so ' +
          'the probabilities multiply:' +
          KD('P(\\overline{A}) = \\left(' + fracTex(q) + '\\right)^{' + n + '} = ' + fracTex(qn) +
             ' \\approx ' + kf(fVal(qn), 4)) + '</div>' +
          '<div class="mx-info"><b>Step 3: Go back to the event asked for.</b>' +
          KD('P(A) = 1 - P(\\overline{A}) = 1 - ' + fracTex(qn) + ' = ' + fracFull(alMenos1)) + '</div>' +
          resultado(fracTxt(elegido.p) + ' = ' + nc(fVal(elegido.p), 4), 'P(' + elegido.lab + ')') +
          fig + (arb || '') +
          tabla(['Repetitions n', 'P(no successes)', 'P(at least one)', 'Value'], filas) +
          kvs([['P(success in one)', fracTxt(p)], ['P(failure in one)', fracTxt(q)],
               ['P(no successes)', fracTxt(qn)], ['P(at least one)', fracTxt(alMenos1)],
               ['P(success)', fracTxt(pn)]]) +
          bien('<b>Control.</b> ' + K(fracTex(qn) + ' + ' + fracTex(alMenos1) + ' = ' +
               fracTex(fSuma(qn, alMenos1))) + '. Two complementary events always add up to 1.') +
          nota('<b>Why the shortcut pays off.</b> Calculating “at least one” directly would require adding the ' +
               'cases of exactly one, exactly two, ..., exactly ' + n + ' successes. The opposite is ' +
               'a single product. The greater it is ' + K('n') + ', the more the shortcut pays off.') +
          nota('<b>Look at the table.</b> As ' + K('n') + ' grows, the probability of “at least one” goes up and ' +
               'approaches 1, but never reaches it: repeating many times makes success almost certain, not certain.') +
          aviso('<b>Translating key words.</b> “At least one” = “not none”. “At most one” = ' +
                '“none or exactly one”. “Some” = “at least one”. Always translate into a set or ' +
                'the opposite before calculating.');
      });
  };

  /* ==================================================================
     16) sumaIncompatibles — regla de la suma con incompatibles (4.7.3.1)
     ================================================================== */
  R.sumaIncompatibles = function (node) {
    shell(node,
      'The addition rule for mutually exclusive events',
      'If two events <b>cannot happen at the same time</b> (' + K('A \\cap B = \\varnothing') + '), their cases ' +
      'do not overlap and it is enough to add them: ' + K('P(A \\cup B) = P(A) + P(B)') + '. ' +
      'Write mutually exclusive events with their probability, separated by commas: ' +
      '<code>a 2:1/6, a 3:1/6</code>. ' + FORMATO_P,
      [
        { id: 'datos', label: 'Mutually exclusive events and their probabilities', type: 'area',
          value: 'a 2:1/6, a 3:1/6',
          placeholder: 'a 2:1/6, a 3:1/6 · red:3/9, green:1/9' },
        { type: 'presets', list: [
          { label: 'Die: a 2 or a 3',
            apply: function (c) { c.datos.value = 'a 2:1/6, a 3:1/6'; } },
          { label: 'Urn 3-5-1: red or green',
            apply: function (c) { c.datos.value = 'red:3/9, green:1/9'; } },
          { label: 'Deck: ace of coins or ace of cups',
            apply: function (c) { c.datos.value = 'ace of coins:1/40, ace of cups:1/40'; } },
          { label: 'Loaded die: a 2 or a 3',
            apply: function (c) { c.datos.value = 'a 2:6/30, a 3:4/30'; } },
          { label: 'Three events: P(B) = 2P(A)',
            apply: function (c) { c.datos.value = 'A:0.2, B:0.4'; } },
          { label: 'The four suits: they add up to 1',
            apply: function (c) { c.datos.value = 'coins:1/4, cups:1/4, swords:1/4, clubs:1/4'; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.datos, 'the list of events', 6, 'a 2:1/6, a 3:1/6');
        var probs = pares.map(function (o) {
          if (o.val === null)
            throw Error('To the event “' + o.lab + '” the probability is missing. Write it ' + o.lab + ':1/6.');
          return leeP(o.val, 'The probability of «' + o.lab + '»');
        });
        var suma = probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1));
        if (fVal(suma) > 1 + 1e-12)
          throw Error('These events cannot be mutually exclusive: their probabilities add up to ' + pTxt(suma) +
                      'more than 1. If they do not overlap, the sum can never exceed the total.');
        var n = probs.length;
        var resto = fResta(frac(1, 1), suma);

        var figVenn = venn({
          n: 2, pinta: ['a', 'b'],
          color: { a: COL.azulClaro, b: '#ffcdd2' },
          nombres: [pares[0].lab.slice(0, 16), pares[1] ? pares[1].lab.slice(0, 16) : 'B'],
          cap: 'Mutually exclusive events: the two regions do not touch, so there is nothing to discount. ' +
               'The intersection is ' + K('\\varnothing') + ' and ' + K('P(A \\cap B) = 0') + '.',
          label: 'Venn diagram of two mutually exclusive events'
        });

        var figBarras = barras({
          items: pares.map(function (o, j) {
            return { lab: o.lab, valor: fVal(probs[j]), txt: fracTxt(probs[j]), color: COL.azul };
          }).concat([
            { lab: 'UNION', valor: fVal(suma), txt: fracTxt(suma), color: COL.verde },
            { lab: 'Rest of E', valor: fVal(resto), txt: fracTxt(resto), color: COL.guia }
          ]),
          max: 1,
          cap: 'The bar of the union is exactly the sum of the previous ones: the pieces are placed one ' +
               'after another without overlapping.',
          label: 'Sum of probabilities of mutually exclusive events'
        });

        var cuentas = probs.map(function (f) { return fracTex(f); }).join(' + ');

        return figVenn + figBarras +
          tabla(['Event', 'Probability', 'Decimal'],
            pares.map(function (o, j) {
              return [esc(o.lab), K(fracTex(probs[j])), K(kf(fVal(probs[j]), 4))];
            }).concat([{ celdas: ['<b>Union</b>', '<b>' + K(fracTex(suma)) + '</b>',
                                  '<b>' + K(kf(fVal(suma), 4)) + '</b>'], clase: 'ap-tot' }])) +
          '<div class="mx-info"><b>Addition rule for mutually exclusive events.</b>' +
          KD('P\\left(' + pares.map(function (o, j) { return 'A_{' + (j + 1) + '}'; }).join(' \\cup ') + '\\right) = ' +
             cuentas + ' = ' + fracFull(suma)) + '</div>' +
          resultado(fracTxt(suma) + ' = ' + nc(fVal(suma), 4), 'P of the union of ' + n + ' events') +
          '<div class="mx-info"><b>Where it comes from.</b> With Laplace it is obvious: if ' + K('A') + ' and ' + K('B') +
          ' they don\'t share any results, so ' + K('|A \\cup B| = |A| + |B|') + ', and dividing by ' +
          K('|E|') + ':' + KD('P(A \\cup B) = \\dfrac{|A| + |B|}{|E|} = \\dfrac{|A|}{|E|} + \\dfrac{|B|}{|E|} = P(A) + P(B)') +
          '</div>' +
          (fIgual(suma, frac(1, 1))
            ? bien('The events add up to exactly 1: besides being mutually exclusive, they form a <b>complete system</b> ' +
                   'that exhausts the sample space. Each outcome of ' + K('E') + ' is in one and only one of them.')
            : nota('There remains a remainder of ' + K(fracTex(resto)) + ' probability outside of these events: ' +
                   'they do not exhaust the sample space; they leave uncovered the part ' +
                   K('\\overline{A_1 \\cup \\cdots \\cup A_{' + n + '}}') + '.')) +
          nota('<b>It is Rule 2 of trees.</b> When you added the probabilities of several ' +
               'paths in a tree, you were using this rule: each path is an event ' +
               'mutually exclusive with the others.') +
          aviso('<b>Before adding, check that the events are mutually exclusive.</b> Just adding when the events ' +
                '<b>can</b> happen at the same time is the most frequent error of the topic: you count the ' +
                'common part twice. For that case there is the general rule, with its subtraction.');
      });
  };

  /* ==================================================================
     17) sumaGeneral — regla de la suma en el caso general (4.7.3.2)
     ================================================================== */
  R.sumaGeneral = function (node) {
    shell(node,
      'Addition rule in the general case',
      'When the events <b>can happen at the same time</b>, adding without more counts the common region twice. The ' +
      'the correct formula is ' + K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)') + '. ' +
      'Write the three values, for example <code>0.7</code>, <code>0.4</code> and <code>0.28</code> ' +
      '(the example of dark hair and light eyes). ' + FORMATO_P,
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0.7', placeholder: '0.7   ·   7/10   ·   70%' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0.4' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '0.28' },
        { type: 'presets', list: [
          { label: 'Dark hair and light eyes',
            apply: function (c) { c.pa.value = '0.7'; c.pb.value = '0.4'; c.pi.value = '0.28'; } },
          { label: 'Glasses and light eyes',
            apply: function (c) { c.pa.value = '0.6'; c.pb.value = '0.6'; c.pi.value = '0.52'; } },
          { label: 'Sport and instrument',
            apply: function (c) { c.pa.value = '0.60'; c.pb.value = '0.45'; c.pi.value = '0.25'; } },
          { label: 'Exercise data: 0.4 · 0.3 · 0.1',
            apply: function (c) { c.pa.value = '0.4'; c.pb.value = '0.3'; c.pi.value = '0.1'; } },
          { label: 'Fractions: 1/2 · 1/3 · 1/6',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.pi.value = '1/6'; } },
          { label: 'Mutually exclusive: intersection 0',
            apply: function (c) { c.pa.value = '0.3'; c.pb.value = '0.2'; c.pi.value = '0'; } }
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
               '. If you add ' + K('P(A) + P(B)') + ' the cases <b>twice</b>: that is why it has to be subtracted once.',
          label: 'Venn diagram of the union of two compatible events'
        });

        var figBarras = barras({
          items: [
            { lab: 'Only A', valor: fVal(soloA), txt: pTxt(soloA), color: COL.azul },
            { lab: 'A and B', valor: fVal(pI), txt: pTxt(pI), color: COL.morado },
            { lab: 'Only B', valor: fVal(soloB), txt: pTxt(soloB), color: COL.rojo },
            { lab: 'Union', valor: fVal(pU), txt: pTxt(pU), color: COL.verde },
            { lab: 'Naive sum', valor: fVal(mal_), txt: pTxt(mal_), color: COL.naranja }
          ],
          max: Math.max(1, fVal(mal_)),
          cap: 'The “naive sum” ' + K('P(A) + P(B) = ' + pTex(mal_)) + ' is exceeded by exactly ' +
               K(pTex(pI)) + ', the piece counted twice.',
          label: 'Decomposition of the union'
        });

        return figVenn +
          '<div class="mx-info"><b>Application of the formula.</b>' +
          KD('P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = ' + pTex(pA) + ' + ' + pTex(pB) + ' - ' + pTex(pI) +
             ' = ' + pTex(pU)) + '</div>' +
          resultado(pTxt(pU), 'P(A \u222A B)') +
          figBarras +
          tabla4(pI, soloA, soloB, fuera, {
            cap: 'The same data seen as a table: the union is the three boxes that are not ' +
                 K('\\overline{A} \\cap \\overline{B}') + ', that is, ' + K('1 - ' + pTex(fuera) + ' = ' + pTex(pU)) + '.'
          }) +
          kvs([['P(A)', pTxt(pA)], ['P(B)', pTxt(pB)], ['P(A \u2229 B)', pTxt(pI)],
               ['P(A \u222A B)', pTxt(pU)], ['Sum without subtracting', pTxt(mal_)],
               ['Mistake you would make', pTxt(pI)]]) +
          (incomp
            ? bien('With ' + K('P(A \\cap B) = 0') + ' events are <b>mutually exclusive</b> and the general formula ' +
                   'reduces to the simple sum: ' + K(pTex(pA) + ' + ' + pTex(pB) + ' = ' + pTex(pU)) + '. ' +
                   'The addition rule for mutually exclusive events is a particular case of this one.')
            : mal('<b>You cannot add without subtracting.</b> ' + K('P(A) + P(B) = ' + pTex(mal_)) +
                  ' counts twice the people who are in both categories. ' +
                  (fVal(mal_) > 1 ? 'In fact, the result is greater than 1, which reveals the error at a glance.'
                                  : 'Although the result seems acceptable, it is wrong for ' + K(pTex(pI)) + '.'))) +
          '<div class="mx-info"><b>Proof by counting.</b> Counting ' + K('|A| + |B|') +
          ' the elements of ' + K('A \\cap B') + ' you count ' +
          KD('|A \\cup B| = |A| + |B| - |A \\cap B|') +
          'and dividing everything between ' + K('|E|') + ' you get the rule. The properties of probability ' +
          'are not new formulas: they are properties of the <b>count</b> divided between ' + K('|E|') + '.</div>' +
          (indep
            ? nota('<b>Fun fact.</b> Here ' + K('P(A) \\cdot P(B) = ' + pTex(fProd(pA, pB)) + ' = P(A \\cap B)') +
                   ', so the two events are <b>independent</b>: knowing that one happens does not change the ' +
                   'probability of the other. You will study it in detail in Conditional probability.')
            : nota('<b>Fun fact.</b> ' + K('P(A) \\cdot P(B) = ' + pTex(fProd(pA, pB))) + ' and instead ' +
                   K('P(A \\cap B) = ' + pTex(pI)) + '. When they do not match, the events are <b>dependent</b>: ' +
                   'knowing that one has occurred changes the probability of the other.')) +
          aviso('<b>Final control.</b> Always check that ' + K('P(A \\cap B) \\le P(A)') + ', which ' +
                K('P(A \\cap B) \\le P(B)') + ' and that ' + K('P(A \\cup B) \\le 1') + '. If a statement ' +
                'fails any of the three, the data are contradictory.');
      });
  };

  /* ==================================================================
     18) cuatroRegiones — las cuatro regiones del diagrama de Venn (4.7.3.3)
     ================================================================== */
  R.cuatroRegiones = function (node) {
    shell(node,
      'The four regions of the Venn diagram',
      'Two events split the sample space into <b>four</b> pieces that do not overlap and cover everything: ' +
      K('A \\cap B') + ', ' + K('A \\cap \\overline{B}') + ', ' + K('\\overline{A} \\cap B') + ' and ' +
      K('\\overline{A} \\cap \\overline{B}') + '. Their four probabilities add up to 1. ' +
      'Give two marginal probabilities and one more value — the intersection or the union — and the applet fills in the table like a ' +
      'sudoku. Example: <code>0.7</code>, <code>0.4</code> and intersection <code>0.28</code>.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0.7' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0.4' },
        { id: 'modo', label: 'Third value', type: 'select', value: 'int', options: [
          { value: 'int', label: 'I know P(A ∩ B)' },
          { value: 'uni', label: 'I know P(A ∪ B)' }
        ] },
        { id: 'p3', label: 'Value of the third datum', type: 'text', value: '0.28' },
        { type: 'presets', list: [
          { label: 'Dark hair and light eyes: 0.7 · 0.4 · 0.28',
            apply: function (c) { c.pa.value = '0.7'; c.pb.value = '0.4'; c.modo.value = 'int'; c.p3.value = '0.28'; } },
          { label: 'Glasses and light eyes: 0.6 · 0.6 · 0.52',
            apply: function (c) { c.pa.value = '0.6'; c.pb.value = '0.6'; c.modo.value = 'int'; c.p3.value = '0.52'; } },
          { label: 'Sport and instrument: union 0.80',
            apply: function (c) { c.pa.value = '0.60'; c.pb.value = '0.45'; c.modo.value = 'uni'; c.p3.value = '0.80'; } },
          { label: 'Fractions: 1/2 · 1/3 with union 2/3',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.modo.value = 'uni'; c.p3.value = '2/3'; } },
          { label: 'Exercise: 0.4 · 0.5 · 0.2',
            apply: function (c) { c.pa.value = '0.4'; c.pb.value = '0.5'; c.modo.value = 'int'; c.p3.value = '0.2'; } },
          { label: 'Mutually exclusive: intersection 0',
            apply: function (c) { c.pa.value = '0.3'; c.pb.value = '0.45'; c.modo.value = 'int'; c.p3.value = '0'; } }
        ] }
      ],
      function (v, ctl, extra) {
        var pA = leeP(v.pa, 'P(A)'), pB = leeP(v.pb, 'P(B)');
        /* Si solo cambia el desplegable, se traduce el tercer dato: P(A∪B) = P(A) + P(B) − P(A∩B) */
        var ant = extra.ant;
        if (ant && ant.modo !== v.modo && ant.p3 === v.p3 && ant.pa === v.pa && ant.pb === v.pb) {
          var otro = fResta(fSuma(pA, pB), leeP(v.p3, 'P'));
          if (fVal(otro) >= 0 && fVal(otro) <= 1) v.p3 = ctl.p3.value = pTxt(otro);
        }
        extra.ant = { modo: v.modo, p3: v.p3, pa: v.pa, pb: v.pb };
        var dato = leeP(v.p3, 'The third value');
        var pI, pU;
        if (v.modo === 'int') {
          pI = dato; pU = coherente(pA, pB, pI);
        } else {
          pU = dato;
          if (fVal(pU) < Math.max(fVal(pA), fVal(pB)) - 1e-12)
            throw Error('Impossible: the union ' + pTxt(pU) + ' cannot be smaller than ' +
                        (fVal(pA) > fVal(pB) ? 'P(A) = ' + pTxt(pA) : 'P(B) = ' + pTxt(pB)) +
                        'because every event is contained in the union.');
          pI = fResta(fSuma(pA, pB), pU);
          if (fVal(pI) < -1e-12)
            throw Error('Impossible: with these data the intersection would be negative. Lower the union or raise ' +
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
          cap: 'The four regions with their probability written inside. None overlaps another and together ' +
               'they cover the whole rectangle: that is why they add up to 1.',
          label: 'The four regions of a Venn diagram with two events'
        });

        var figBarras = barras({
          items: [
            { lab: 'A and B', valor: fVal(r11), txt: pTxt(r11), color: COL.morado },
            { lab: 'A but not B', valor: fVal(r12), txt: pTxt(r12), color: COL.azul },
            { lab: 'B but not A', valor: fVal(r21), txt: pTxt(r21), color: COL.rojo },
            { lab: 'Neither A nor B', valor: fVal(r22), txt: pTxt(r22), color: COL.guia }
          ],
          max: 1,
          cap: 'The four pieces of the puzzle. Placed one after another they measure exactly 1.',
          label: 'Probability of each of the four regions'
        });

        return figVenn +
          tabla4(r11, r12, r21, r22, {
            cap: 'Two-way table: the data of the statement are in the margins and the four regions ' +
                 'inside. It is filled in like a sudoku: every row and every column must add up.'
          }) +
          figBarras +
          '<div class="mx-info"><b>How it is filled, step by step.</b>' +
          pasos([
            'Place the <b>total</b> 1 in the bottom right corner and the marginals ' +
              K('P(A) = ' + pTex(pA)) + ' and ' + K('P(B) = ' + pTex(pB)) + ' in their margins.',
            v.modo === 'int'
              ? 'Write the intersection in the central box: ' + K('P(A \\cap B) = ' + pTex(pI)) + '.'
              : 'Get the union with the addition rule: ' +
                K('P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ' + pTex(pA) + ' + ' + pTex(pB) + ' - ' +
                  pTex(pU) + ' = ' + pTex(pI)) + '.',
            'Complete with subtractions: ' + K('P(A \\cap \\overline{B}) = P(A) - P(A \\cap B) = ' + pTex(r12)) + ' and ' +
              K('P(\\overline{A} \\cap B) = P(B) - P(A \\cap B) = ' + pTex(r21)) + '.',
            'The last box comes out of the total: ' +
              K('P(\\overline{A} \\cap \\overline{B}) = 1 - P(A \\cup B) = 1 - ' + pTex(pU) + ' = ' + pTex(r22)) + '.'
          ]) + '</div>' +
          kvs([['A and B', pTxt(r11)], ['A but not B', pTxt(r12)], ['B but not A', pTxt(r21)],
               ['Neither A nor B', pTxt(r22)], ['Union', pTxt(pU)]]) +
          bien('<b>Compulsory check.</b>' +
               KD('P(A \\cap B) + P(A \\cap \\overline{B}) + P(\\overline{A} \\cap B) + P(\\overline{A} \\cap \\overline{B}) = ' +
                  pTex(r11) + ' + ' + pTex(r12) + ' + ' + pTex(r21) + ' + ' + pTex(r22) + ' = ' + pTex(suma4)) +
               'If this sum did not give 1, there would be an error in the table.') +
          nota('<b>Why this table solves almost everything.</b> Any question about ' + K('A') + ' and ' +
               K('B') + ' — union, intersection, complements, differences, “only one of the two” — is answered ' +
               'directly by adding boxes. With the table filled in you do not need to remember formulas: ' +
               K('P(\\overline{A} \\cup \\overline{B})') + ', for example, is the three cells that are not ' +
               'central, that is ' + K('1 - ' + pTex(r11) + ' = ' + pTex(fResta(frac(1, 1), r11))) + '.') +
          aviso('<b>Exam tip.</b> As soon as a problem talks about two characteristics of a population ' +
                '(“70% are dark-haired, 40% have light eyes, 28% both”), draw this table ' +
                'before calculating anything. It is faster and safer than applying memory formulas.');
      });
  };

  /* ==================================================================
     19) haciaAtras — trabajar hacia atrás (4.7.3.8)
     ================================================================== */
  R.haciaAtras = function (node) {
    shell(node,
      'Working backwards',
      'The addition rule is an equation with four numbers: ' +
      K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)') + '. If you know three, you can solve for the fourth. ' +
      'Write down the values you have and leave <b>one</b> blank or with a question mark: ' +
      '<code>?</code>. The applet solves for it and completes the table of the four regions.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0.65', placeholder: '0.65   ·   ?' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0.47' },
        { id: 'pu', label: 'P(A \u222A B)', type: 'text', value: '0.88' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '?' },
        { type: 'presets', list: [
          { label: 'Swimming: the intersection is missing',
            title: 'A = under 30, B = boy',
            apply: function (c) { c.pa.value = '0.65'; c.pb.value = '0.47'; c.pu.value = '0.88'; c.pi.value = '?'; } },
          { label: 'The union is missing',
            apply: function (c) { c.pa.value = '0.4'; c.pb.value = '0.5'; c.pu.value = '?'; c.pi.value = '0.2'; } },
          { label: 'Fractions: missing intersection',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.pu.value = '2/3'; c.pi.value = '?'; } },
          { label: 'Missing P(B)',
            apply: function (c) { c.pa.value = '0.60'; c.pb.value = '?'; c.pu.value = '0.80'; c.pi.value = '0.25'; } },
          { label: 'Missing P(A)',
            apply: function (c) { c.pa.value = '?'; c.pb.value = '0.3'; c.pu.value = '0.6'; c.pi.value = '0.1'; } },
          { label: 'Mutually exclusive: the union is missing',
            apply: function (c) { c.pa.value = '0.3'; c.pb.value = '0.2'; c.pu.value = '?'; c.pi.value = '0'; } }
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
          throw Error('You have written all four values: there is nothing left to solve for. Leave one blank or ' +
                      'write ? in the one you want to calculate.');
        if (vacios.length > 1)
          throw Error('You have left ' + vacios.length + ' values blank. The addition rule only lets you ' +
                      'solve for <b>one</b>: fill in the others.');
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
            throw Error('These data would give a negative intersection (' + pTxt(val.pi) + '), and that\'s ' +
                        'impossible. The data in the statement contradict each other: check the union.');
          coherente(val.pa, val.pb, val.pi);
          despeje = 'P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ' + pTex(val.pa) + ' + ' + pTex(val.pb) +
                    ' - ' + pTex(val.pu) + ' = ' + pTex(val.pi);
        } else if (falta === 'pa') {
          val.pa = fResta(fSuma(val.pu, val.pi), val.pb);
          if (fVal(val.pa) < -1e-12 || fVal(val.pa) > 1 + 1e-12)
            throw Error('These data would give P(A) = ' + pTxt(val.pa) + ', outside the interval [0, 1]: ' +
                        'the data is incompatible.');
          coherente(val.pa, val.pb, val.pi);
          despeje = 'P(A) = P(A \\cup B) + P(A \\cap B) - P(B) = ' + pTex(val.pu) + ' + ' + pTex(val.pi) +
                    ' - ' + pTex(val.pb) + ' = ' + pTex(val.pa);
        } else {
          val.pb = fResta(fSuma(val.pu, val.pi), val.pa);
          if (fVal(val.pb) < -1e-12 || fVal(val.pb) > 1 + 1e-12)
            throw Error('These data would give P(B) = ' + pTxt(val.pb) + ', outside the interval [0, 1]: ' +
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
          cap: 'Complete situation once the missing value has been found.',
          label: 'Venn diagram with the four regions already calculated'
        });

        return '<div class="mx-info"><b>Missing value:</b> ' + nombreFalta + '. ' +
          'It is solved from the addition rule:' + KD(despeje) + '</div>' +
          resultado(pTxt(val[falta]), nombreFalta) +
          figVenn +
          tabla4(r11, r12, r21, r22, {
            cap: 'With the value found, the table is completely filled in and answers any other question.'
          }) +
          kvs([['P(A)', pTxt(val.pa)], ['P(B)', pTxt(val.pb)], ['P(A \u222A B)', pTxt(val.pu)],
               ['P(A \u2229 B)', pTxt(val.pi)],
               ['P(A) - P(A \u2229 B)', pTxt(r12)], ['P(B) - P(A \u2229 B)', pTxt(r21)]]) +
          '<div class="mx-info"><b>The swimming club example.</b> Of the members, 65% are under ' +
          '30 (' + K('A') + ') and 53% are girls. We also know that ' +
          K('P(\\overline{B} \\cup A) = 0.88') + ', where ' + K('B') + ' means “being a girl”. ' +
          pasos([
            'Translate what you are given: if 53% are girls, then ' +
              K('P(\\overline{B}) = 1 - 0.53 = 0.47') + ' are boys.',
            'Apply the addition rule to the events “boy” and “under 30”: ' +
              K('0.88 = 0.47 + 0.65 - P(\\overline{B} \\cap A)') + '.',
            'Solve: ' + K('P(\\overline{B} \\cap A) = 0.47 + 0.65 - 0.88 = 0.24') +
              ', 24% are boys under 30.',
            'And from there comes what the question usually asks: ' +
              K('P(B \\cap A) = P(A) - P(\\overline{B} \\cap A) = 0.65 - 0.24 = 0.41') +
              ', 41% are girls under 30.'
          ]) + 'The “Swimming” preset loads exactly these numbers with ' + K('B = \\text{boy}') + '.</div>' +
          bien('<b>Check.</b> The four regions add up to ' +
               K(pTex(r11) + ' + ' + pTex(r12) + ' + ' + pTex(r21) + ' + ' + pTex(r22) + ' = ' +
                 pTex(fSuma(fSuma(r11, r12), fSuma(r21, r22)))) + '.') +
          nota('<b>General method.</b> Translate each sentence of the statement into a probability, see what is missing ' +
               'in the addition equation and solve for it. Working backwards is not a trick: it is solving a ' +
               'linear equation with the data in their places.') +
          aviso('<b>Careful with the complements in the statement.</b> “53% are girls” and “47% are boys” ' +
                'are the same information said in two ways. Before substituting into the formula, make sure that ' +
                'all your probabilities refer to the events you have called ' + K('A') + ' and ' + K('B') + '.');
      });
  };

  /* ==================================================================
     20) consecuencias — consecuencias útiles de la regla de la suma
                         (4.7.3.4 y 4.7.3.5)
     ================================================================== */
  R.consecuencias = function (node) {
    shell(node,
      'Useful consequences of the addition rule',
      'The addition rule and the complement give all the formulas in this table. ' +
      'Enter the three values — for example <code>0.7</code>, <code>0.4</code> and <code>0.28</code> — and choose ' +
      'which consequence you want highlighted in the diagram. The summary table is always calculated with your ' +
      'numbers, so that you can check each formula with a specific case.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0.7' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0.4' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '0.28' },
        { id: 'foco', label: 'Highlighted consequence', type: 'select', value: 'todas', options: [
          { value: 'todas', label: 'All: only the summary table' },
          { value: 'contrario', label: 'Complementary event' },
          { value: 'monotonia', label: 'Monotony: if A is within B' },
          { value: 'diferencia', label: 'Difference: P(A - B)' },
          { value: 'morgan', label: 'De Morgan with probabilities' }
        ] },
        { type: 'presets', list: [
          { label: 'Dark hair and light eyes: 0.7 · 0.4 · 0.28',
            apply: function (c) { c.pa.value = '0.7'; c.pb.value = '0.4'; c.pi.value = '0.28'; c.foco.value = 'todas'; } },
          { label: 'Glasses and light eyes: De Morgan',
            apply: function (c) { c.pa.value = '0.6'; c.pb.value = '0.6'; c.pi.value = '0.52'; c.foco.value = 'morgan'; } },
          { label: 'A inside B: monotonicity',
            apply: function (c) { c.pa.value = '0.3'; c.pb.value = '0.5'; c.pi.value = '0.3'; c.foco.value = 'monotonia'; } },
          { label: 'Exercise 0.4 · 0.3 · 0.1: difference',
            apply: function (c) { c.pa.value = '0.4'; c.pb.value = '0.3'; c.pi.value = '0.1'; c.foco.value = 'diferencia'; } },
          { label: 'Mutually exclusive: complement',
            apply: function (c) { c.pa.value = '0.3'; c.pb.value = '0.2'; c.pi.value = '0'; c.foco.value = 'contrario'; } },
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
          todas: 'The three pieces of the union. All the formulas in the table are read by adding or subtracting ' +
                 'regions of this drawing.',
          contrario: 'Shaded: everything that is <b>not</b> in ' + K('A') + '. Added with ' + K('A') + ' makes up the whole ' +
                     'rectangle: that\'s why ' + K('P(\\overline{A}) = 1 - P(A)') + '.',
          monotonia: 'Shaded, ' + K('A \\cap B') + '. If ' + K('A') + ' it was entirely within ' +
                     K('B') + ', this region would be ' + K('A') + ' complete and would have ' + K('P(A) \\le P(B)') + '.',
          diferencia: 'Shaded, ' + K('A - B = A \\cap \\overline{B}') + ': what is left of ' + K('A') +
                      ' after removing the shared part.',
          morgan: 'Shaded, ' + K('\\overline{A} \\cup \\overline{B}') + ': everything except the central area. ' +
                  'That is why ' + K('P(\\overline{A} \\cup \\overline{B}) = 1 - P(A \\cap B)') + '.'
        }[foco];

        var figVenn = venn({
          n: 2, pinta: vennSpec,
          color: foco === 'diferencia' ? COL.azulClaro
               : (foco === 'monotonia' ? COL.morado : COL.azulClaro),
          cap: vennCap,
          label: 'Venn diagram with the highlighted region'
        });

        var resumen = tabla(['Name', 'Formula', 'With your data'], [
          { celdas: ['Range', K('0 \\le P(A) \\le 1'), K('0 \\le ' + pTex(pA) + ' \\le 1')], clase: '' },
          { celdas: ['Certain and impossible events', K('P(E) = 1, \\; P(\\varnothing) = 0'), K('1 \\text{ and } 0')], clase: '' },
          { celdas: ['Complementary event', K('P(\\overline{A}) = 1 - P(A)'),
                     K('P(\\overline{A}) = ' + pTex(nA) + ', \\; P(\\overline{B}) = ' + pTex(nB))],
            clase: foco === 'contrario' ? 'ap-hi' : '' },
          { celdas: ['Sum of mutually exclusive events', K('P(A \\cup B) = P(A) + P(B)'),
                     fVal(pI) === 0 ? K(pTex(pA) + ' + ' + pTex(pB) + ' = ' + pTex(pU)) : 'not applicable: ' + K('P(A \\cap B) \\neq 0')],
            clase: '' },
          { celdas: ['General sum', K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'), K(pTex(pU))], clase: '' },
          { celdas: ['Monotonicity', K('A \\subset B \\Rightarrow P(A) \\le P(B)'),
                     dentro ? K(pTex(pA) + ' \\le ' + pTex(pB)) + ' and here it is fulfilled ' + K('A \\subset B')
                            : 'it is not known: ' + K('P(A \\cap B) \\neq P(A)')],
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
          cap: 'All these quantities come from the same three values, without any new data.',
          label: 'Consequences of the addition rule with the current data'
        });

        return figVenn + resumen + figBarras +
          tabla4(pI, dAB, dBA, nInter, {
            cap: 'The table of four regions is the best summary: each formula above is a sum of ' +
                 'boxes in this table.'
          }) +
          '<div class="mx-info"><b>Proof of the difference.</b> ' + K('A') + ' splits into two ' +
          'mutually exclusive pieces: the part shared with ' + K('B') + ' and the part that is not:' +
          KD('A = (A \\cap B) \\cup (A \\cap \\overline{B}) \\;\\Rightarrow\\; P(A) = P(A \\cap B) + P(A - B)') +
          'and hence ' + K('P(A - B) = P(A) - P(A \\cap B) = ' + pTex(pA) + ' - ' + pTex(pI) + ' = ' + pTex(dAB)) +
          '.</div>' +
          '<div class="mx-info"><b>Probabilistic proof of De Morgan.</b> It is enough to combine the set law ' +
          'with the complement rule:' +
          KD('P(\\overline{A} \\cup \\overline{B}) = P(\\overline{A \\cap B}) = 1 - P(A \\cap B) = 1 - ' +
             pTex(pI) + ' = ' + pTex(nUnion)) +
          KD('P(\\overline{A} \\cap \\overline{B}) = P(\\overline{A \\cup B}) = 1 - P(A \\cup B) = 1 - ' +
             pTex(pU) + ' = ' + pTex(nInter)) + '</div>' +
          (dentro
            ? bien('With this data ' + K('P(A \\cap B) = P(A)') + ', meaning that ' + K('A \\subset B') +
                   ': ' + K('A') + ' it is entirely within ' + K('B') + '. Check monotonicity: ' +
                   K(pTex(pA) + ' \\le ' + pTex(pB)) + '. In addition ' + K('P(A \\cup B) = P(B) = ' + pTex(pU)) + '.')
            : nota('Here ' + K('A') + ' <b>is not</b> contained in ' + K('B') + ', because ' +
                   K('P(A \\cap B) = ' + pTex(pI) + ' \\neq P(A) = ' + pTex(pA)) + '. The criterion is exactly ' +
                   'this: ' + K('A \\subset B \\iff P(A \\cap B) = P(A) \\iff P(A \\cup B) = P(B)') + '.')) +
          bien('<b>Global check.</b> ' +
               K('P(A - B) + P(A \\cap B) + P(B - A) + P(\\overline{A} \\cap \\overline{B}) = ' +
                 pTex(dAB) + ' + ' + pTex(pI) + ' + ' + pTex(dBA) + ' + ' + pTex(nInter) + ' = ' +
                 pTex(fSuma(fSuma(dAB, pI), fSuma(dBA, nInter)))) + '.') +
          nota('<b>The important idea of this section.</b> Do not memorise ten formulas: there are <b>two</b> ideas ' +
               '(the complement and the sum) and one drawing. Everything else is deduced on the spot by adding and subtracting ' +
               'regions of the diagram or boxes in the table.') +
          aviso('<b>Two classic mistakes.</b> First: writing ' + K('P(\\overline{A} \\cap \\overline{B}) = ' +
                'P(\\overline{A}) \\cdot P(\\overline{B})') + ', which only holds if there is independence. ' +
                'Second: confusing <b>mutually exclusive</b> with <b>independent</b>. They are different things: ' +
                'mutually exclusive means “they cannot happen together” (' + K('P(A \\cap B) = 0') + ') and independent means ' +
                '“knowing one tells you nothing about the other” (' + K('P(A \\cap B) = P(A) \\cdot P(B)') + ').');
      });
  };

  /* ==================================================================
     Fin del módulo C: la señal que espera el núcleo para arrancar.
     ================================================================== */
  S.extraC = true;
})();
