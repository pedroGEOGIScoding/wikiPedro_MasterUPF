/* =====================================================================
   est4-applets-b.js · Tema 4 Probabilidad (parte 1) · 2.º Bachillerato
   Módulo B — Operaciones con sucesos, leyes de De Morgan y
              experimentos compuestos con árboles ponderados (4.4 y 4.5)

   Depende de window.EST4 (est4-applets.js), que aporta el armazón de
   applet, el álgebra de sucesos, los diagramas de Venn por regiones,
   el árbol ponderado y la aritmética exacta con fracciones.

   Applets registrados aquí (20):
     union · oExclusivo · interseccion · contrario · diferencia ·
     simetrica · vennLab · propiedades · morgan · morganDado ·
     morganLoteria · tablaMaestra · arbolPonderado · reglasArbol ·
     dosUrnas · reemplazamiento · barajaFiguras · arbolNoUniforme ·
     fermatRoberval · entrenador

   Todas las probabilidades se calculan con fracciones exactas del
   núcleo: nunca se acumula coma flotante, de modo que las ramas de un
   árbol suman exactamente 1.

   JavaScript plano (ES5), SVG propio, sin CDN ni dependencias externas.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST4;
  if (!S) { console.error('est4-applets-b.js: missing est4-applets.js kernel'); return; }
  var R = S.registry;

  /* atajos del núcleo */
  var K = S.K, KD = S.KD, esc = S.esc, nc = S.nc;
  var frac = S.frac, fSuma = S.fSuma, fResta = S.fResta, fProd = S.fProd;
  var fVal = S.fVal, fIgual = S.fIgual, fracTex = S.fracTex, fracTxt = S.fracTxt,
      fracFull = S.fracFull, leeProb = S.leeProb;
  var U = S.U, I = S.I, D = S.D, SD = S.SD, Co = S.Co;
  var igual = S.igual, subset = S.subset, ordena = S.ordena;
  var setTxt = S.setTxt, setTex = S.setTex, incompatibles = S.incompatibles;
  var shell = S.shell, venn = S.venn, arbol = S.arbol, tabla = S.tabla, kvs = S.kvs;
  var nota = S.nota, aviso = S.aviso, bien = S.bien, tarjeta = S.tarjeta;
  var insignia = S.insignia, resultado = S.resultado, fichas = S.fichas;
  var entero = S.entero, COL = S.COL;

  /* Normaliza el símbolo de contrario: el alumno puede escribir el prima
     tipográfico (\u2032), la comilla curva o el acento, y el evaluador del
     núcleo espera la comilla recta. */
  function normExpr(e) {
    return String(e == null ? '' : e).replace(/[\u2032\u2019\u00B4\u0060]/g, "'");
  }
  function evalua(ex, sets, E) { return S.evalua(normExpr(ex), sets, E); }
  function regiones(ex, n) { return S.regiones(normExpr(ex), n); }

  /* ==================================================================
     0 · utilidades comunes del módulo
     ================================================================== */

  /* Espacio muestral escrito por el alumno. Tope 24 elementos: por
     encima de eso el diagrama de Venn deja de ser legible. */
  function leeE(txt) {
    var E = S.conjunto(txt, 24, 'The sample space E');
    if (E.length < 2)
      throw Error('The sample space needs at least 2 results. Write for example: 1 2 3 4 5 6');
    return E;
  }

  /* Suceso escrito por el alumno: tiene que ser un subconjunto de E. */
  function leeSub(txt, E, nombre) {
    var A = S.conjunto(txt, 24, nombre);
    A.forEach(function (x) {
      if (E.indexOf(x) < 0)
        throw Error('The element ' + x + ' of ' + nombre + ' is not in E = ' + setTxt(E, E) +
                    '. An event can only contain results from the sample space.');
    });
    return ordena(A, E);
  }

  /* Probabilidad por la regla de Laplace, como fracción exacta. */
  function pLap(A, E) { return frac(A.length, E.length); }

  /* Fila de tabla con un suceso: nombre, elementos, cardinal y probabilidad */
  function filaSuceso(nombreTex, A, E) {
    return [K(nombreTex), K(setTex(A, E)), String(A.length), K(fracTex(pLap(A, E)))];
  }
  var CAB_SUC = ['Event', 'Elements', 'Cases', 'Probability'];

  /* Lista numerada de pasos */
  function pasos(items) {
    var h = '<ol class="ap-pasos">';
    items.forEach(function (t) { h += '<li>' + t + '</li>'; });
    return h + '</ol>';
  }

  /* Diagrama de Venn de una expresión de sucesos.
     Si E es pequeño se escriben además los elementos dentro. */
  function vennExpr(expr, E, A, B, C, cap, color) {
    var n = C ? 3 : 2;
    var regs;
    try { regs = regiones(expr, n); }
    catch (e) {
      throw Error('I have not been able to interpret the expression.”' + expr + '». ' + e.message);
    }
    var spec = {
      n: n, pinta: regs, color: color || COL.azulClaro,
      nombres: n === 3 ? ['A', 'B', 'C'] : ['A', 'B'],
      cap: cap, label: 'Venn diagram: regions of ' + expr
    };
    if (E && E.length <= 12) {
      spec.E = E; spec.A = A || []; spec.B = B || [];
      if (C) spec.C = C;
    }
    return venn(spec);
  }

  /* Nombre legible de las regiones atómicas, para la comprobación
     paso a paso de vennLab y morgan. */
  var NOMBRE_REG2 = {
    a: 'only A', b: 'solo B', ab: 'A and B simultaneously', out: 'neither A nor B'
  };
  var NOMBRE_REG3 = {
    a: 'only A', b: 'solo B', c: 'solo C',
    ab: 'A y B (sin C)', ac: 'A y C (sin B)', bc: 'B y C (sin A)',
    abc: 'all three at once', out: 'none of the three'
  };
  function nombreRegion(r, n) { return (n === 3 ? NOMBRE_REG3 : NOMBRE_REG2)[r] || r; }

  function listaRegiones(regs, n) {
    if (!regs.length) return '<b>no Region</b>: the expression gives the impossible event $\\varnothing$';
    return regs.map(function (r) {
      return '<code>' + esc(r) + '</code> (' + nombreRegion(r, n) + ')';
    }).join(', ');
  }

  /* Instrucción de formato reutilizada en todos los applets de conjuntos */
  var FORMATO =
    'Write items separated by spaces or commas; keys are optional. ' +
    'Valid formats: <code>1 2 3 4 5 6</code>, <code>{2, 4, 6}</code>, <code>MR MV CR</code>.';
  var FORMATO_EXPR =
    'Syntax of expressions: <code>u</code> for union, <code>n</code> for intersection, ' +
    '<code>′</code> (apostrophe) for the opposite, <code>-</code> for the difference, ' +
    '<code>^</code> for the symmetric difference and parentheses. ' +
    'Examples: <code>A or B</code>, <code>(A or B)′</code>, <code>A′ n B′</code>, <code> A n B′</code>.';

  /* ==================================================================
     1) union — la unión de sucesos (4.4.1)
     ================================================================== */
  R.union = function (node) {
    shell(node,
      'Union of events',
      'The union $A \\cup B$ is the event formed by the results that are <b>in $A$ or $B$</b> ' +
      '(or both): it happens whenever it is verified <b>at least one</b> of both. ' + FORMATO + ' ' +
      'Change $E$, $A$, and $B$ and see how the diagram is repositioned and how the count changes.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Event B', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Dice: Pair or greater than 3', title: 'A = even, B = greater than 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Dice: multiple of 2 or divisor of 4', title: 'A = múltiplos of 2, B = divisores of 4',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '1 2 4'; } },
          { label: 'Bag from 1 to 10: pair or multiple of 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10'; c.A.value = '2 4 6 8 10'; c.B.value = '3 6 9'; } },
          { label: 'Roulette of 12: multiple of 3 or 7',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10 11 12'; c.A.value = '3 6 9 12'; c.B.value = '7'; } },
          { label: 'Mutually exclusive events',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var Un = ordena(U(A, B), E);
        var In = ordena(I(A, B), E);
        var comunes = In.length;

        var fig = venn({
          n: 2, pinta: ['a', 'ab', 'b'], color: COL.azulClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Shaded area: $A \\cup B$. Everything in either circle is painted.',
          label: 'Venn diagram of the union of A and B'
        });

        var tab = tabla(CAB_SUC, [
          filaSuceso('A', A, E),
          filaSuceso('B', B, E),
          filaSuceso('A \\cap B', In, E),
          { celdas: filaSuceso('A \\cup B', Un, E), clase: 'ap-hi' }
        ]);

        var recuento =
          KD('|A \\cup B| = |A| + |B| - |A \\cap B| = ' + A.length + ' + ' + B.length +
             ' - ' + comunes + ' = ' + Un.length);

        var repes = comunes
          ? 'The ' + comunes + ' element' + (comunes === 1 ? '' : 's') + ' comunes ' +
            K(setTex(In, E)) + ' they appear in $A$ and $B$, but in the union <b>they write only once</b>. ' +
            'That\'s why we have to subtract ' + K('|A \\cap B|') + 'If not, they would be counted twice.'
          : 'Here ' + K('A \\cap B = \\varnothing') + ': the events are <b>inconsistent</b> and there is nothing to be left, ' +
            'so ' + K('|A \\cup B| = |A| + |B|') + '.';

        return fig +
          tab +
          resultado(setTxt(Un, E), 'A ∪ B, i.e. “A occurs or B (or both) occurs”') +
          '<div class="mx-info"><b>Formal definition.</b> ' +
          KD('A \\cup B = \\{\\, x \\in E : x \\in A \\;\\lor\\; x \\in B \\,\\}') +
          'It reads: “The set of elements $x$ of $E$ such that $x$ belongs to $A$ <b>or</b> $x$ belongs to $B$».</div>' +
          '<div class="mx-info"><b>Counting.</b> ' + recuento + repes + '</div>' +
          nota('<b>Probability.</b> If they ' + E.length + ' the results of $E$ are equally likely ' +
               K('P(A \\cup B) = ' + fracFull(pLap(Un, E))) + '.') +
          aviso('<b>The “O” trap.</b> In mathematics the "o" is <b>inclusive</b>: ' +
                '“that is even or greater than 3” includes 4 and 6, which accomplish both things at the same time. ' +
                'If the statement wanted to say “one thing or another, but not both,” it would be talking about the truth ' +
                'symmetrical difference $A \\,\\triangle\\, B$.');
      });
  };

  /* ==================================================================
     2) oExclusivo — la pareja ∨ / ∧ y el «o» inclusivo (4.4.1.1)
     ================================================================== */
  R.oExclusivo = function (node) {
    shell(node,
      'The couple ∨ / ∧ and the inclusive “or”',
      'Two logical connectors that always go together: $\\lor$ (“or”, disjunction) defines the <b> junction</b> and ' +
      '$\\land$ (“and”, conjunction) defines the <b>intersection</b>. ' +
      'Choose a specific result from the sample space and check the truth table row by row. ' +
      'Write the result as it appears in $E$, for example <code>4</code>. ' + FORMATO,
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A (proposition p)', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Event B (proposition q)', type: 'text', value: '4 5 6' },
        { id: 'x', label: 'Outcome under review', type: 'text', value: '4' },
        { id: 'con', label: 'Connector', type: 'select', value: 'o', options: [
          { value: 'o',  label: 'p ∨ q · inclusive “o” · A ∪ B' },
          { value: 'y',  label: 'p \u2227 q  ·  «y»  ·  A \u2229 B' },
          { value: 'ox', label: 'or exclusive · “either one or the other, but not both” · A △ B' }
        ] },
        { type: 'presets', list: [
          { label: 'Languages: English or French',
            apply: function (c) {
              c.E.value = 'Ana Bruno Clara David Elena Hugo';
              c.A.value = 'Ana Bruno Clara'; c.B.value = 'Clara David';
              c.x.value = 'Clara';
            } },
          { label: 'Dice row V-V', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '4'; } },
          { label: 'Dice row V-F', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '2'; } },
          { label: 'F-V die row', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '5'; } },
          { label: 'Dice F-F Row', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '1'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var x = String(v.x || '').trim().replace(/[{},;]/g, '');
        if (!x) throw Error('Type the result you want to examine, for example 4.');
        if (E.indexOf(x) < 0)
          throw Error('The result ' + x + ' is not in E = ' + setTxt(E, E) + '. Write one of the results of E.');

        var p = A.indexOf(x) >= 0, q = B.indexOf(x) >= 0;
        var conj = { o: 'A u B', y: 'A n B', ox: 'A ^ B' }[v.con];
        var conjTex = { o: 'A \\cup B', y: 'A \\cap B', ox: 'A \\,\\triangle\\, B' }[v.con];
        var conjLog = { o: 'p \\lor q', y: 'p \\land q', ox: 'p \\veebar q' }[v.con];
        var conjunto = { o: U(A, B), y: I(A, B), ox: SD(A, B) }[v.con];
        var pertenece = conjunto.indexOf(x) >= 0;

        /* tabla de verdad con la fila activa resaltada */
        var filas = [];
        [[true, true], [true, false], [false, true], [false, false]].forEach(function (fp) {
          var vp = fp[0], vq = fp[1];
          var celdas = [
            vp ? 'V' : 'F', vq ? 'V' : 'F',
            (vp || vq) ? 'V' : 'F',
            (vp && vq) ? 'V' : 'F',
            (vp !== vq) ? 'V' : 'F'
          ];
          var act = (vp === p && vq === q);
          filas.push({ celdas: celdas, clase: act ? 'ap-hi' : '' });
        });
        var tv = tabla(['p', 'q', 'p \u2228 q', 'p \u2227 q', 'or exclusive'], filas);

        var fig = vennExpr(conj, E, A, B, null,
          'Shaded area: ' + K(conjTex) + '. The result ' + esc(x) + ' ' +
          (pertenece ? 'falls inside' : 'stay Out') + ' of the area.');

        var estado =
          '<div class="ap-toggles">' +
          '<span class="ap-tog ' + (p ? 'ap-onA' : '') + '">p: ' + esc(x) + ' \u2208 A \u2192 ' + (p ? 'V' : 'F') + '</span>' +
          '<span class="ap-tog ' + (q ? 'ap-onB' : '') + '">q: ' + esc(x) + ' \u2208 B \u2192 ' + (q ? 'V' : 'F') + '</span>' +
          '<span class="ap-tog ' + (pertenece ? 'ap-onAB' : '') + '">' + esc(x) + ' \u2208 ' +
            { o: 'A \u222A B', y: 'A \u2229 B', ox: 'A \u25B3 B' }[v.con] + ' \u2192 ' + (pertenece ? 'V' : 'F') + '</span>' +
          '</div>';

        var moraleja = v.con === 'o'
          ? 'The only row in which $p \\lor q$ is <b>false</b> is the last: both conditions fail. ' +
            'Translated into sets, the only elements that are left out of $A \\cup B$ are those that are not ' +
            'neither in $A$ nor in $B$, i.e. $\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}$: ' +
            'de Morgan\'s first law comes out of reading that row.'
          : v.con === 'y'
            ? 'The only row in which $p \\land q$ is <b>true</b> the first is that you need both. ' +
              'That’s why the intersection can easily become empty.'
            : 'The “exclusive” is true in the second and third rows, and <b>false when both are true</b>. ' +
              'It is the “o café o te” of colloquial Castilian, which in sets is the symmetrical difference ' +
              '$A \\,\\triangle\\, B = (A \\cup B) - (A \\cap B)$.';

        return estado + tv + fig +
          '<div class="mx-info"><b>What the highlighted row says.</b> For the result ' + esc(x) + ': ' +
          K(conjLog) + ' is <b>' + (pertenece ? 'true' : 'false') + '</b>, and that is why ' +
          K(esc(x) + (pertenece ? ' \\in ' : ' \\notin ') + conjTex) + '.</div>' +
          tabla(['Symbol', 'Name', 'Read', 'Operation'], [
            ['\u2228', 'Disjunction', '«o»', K('A \\cup B')],
            ['\u2227', 'Conjunction', '«y»', K('A \\cap B')]
          ]) +
          nota('<b>Trick to not confuse them.</b> The symbol $\\land$ is in the form of the <b>A</b> of “Both” ' +
               'and it looks like the $\\cap$ of the intersection; $\\lor$ is its reflection and corresponds to the ' +
               '$\\cup$ of the Union. The shape of the logical symbol mimics that of the set symbol.') +
          '<div class="mx-info"><b>Moral.</b> ' + moraleja + '</div>' +
          aviso('In mathematics, unless explicitly noted, the "o" is <b> always inclusive</b>. ' +
                '“Study English or French” includes those who study both languages.');
      });
  };

  /* ==================================================================
     3) interseccion — la intersección de sucesos (4.4.2)
     ================================================================== */
  R.interseccion = function (node) {
    shell(node,
      'Intersection of events',
      'The intersection $A \\cap B$ is the event formed by the results that are <b> at the same time</b> ' +
      'in $A$ and $B$: it is only checked if they occur <b>the two</b>. It can stay empty. ' + FORMATO,
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Event B', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Dice: Pair and greater than 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Dice: multiple of 2 and divisor of 4',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '1 2 4'; } },
          { label: 'Roulette of 12: Divider of 6 and 8',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10 11 12'; c.A.value = '1 2 3 6'; c.B.value = '1 2 4 8'; } },
          { label: 'Fruits: red and apple',
            apply: function (c) { c.E.value = 'MR MV CR PV PA PL'; c.A.value = 'MR CR'; c.B.value = 'MR MV'; } },
          { label: 'Empty Intersection',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var In = ordena(I(A, B), E);
        var Un = ordena(U(A, B), E);

        var fig = venn({
          n: 2, pinta: ['ab'], color: COL.verdeClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Shaded area: $A \\cap B$, <b>only</b> the common part of the two circles.',
          label: 'Venn diagram of the intersection of A and B'
        });

        var vacia = In.length === 0;

        var tab = tabla(CAB_SUC, [
          filaSuceso('A', A, E),
          filaSuceso('B', B, E),
          { celdas: filaSuceso('A \\cap B', In, E), clase: 'ap-hi' },
          filaSuceso('A \\cup B', Un, E)
        ]);

        var barajaEj =
          '<div class="mx-info"><b>A classic example of the Spanish deck.</b> Out of 40 cards one is drawn and taken ' +
          '$A$ = "take out a figure" and $B$ =  "take out cups". There are $3 \\cdot 4 = 12$ figures (under, horse and king of ' +
          'each stick) and 10 cups, and the cup figures are 3. Then ' +
          KD('|A \\cap B| = 3 \\qquad |A \\cup B| = 12 + 10 - 3 = 19') +
          'In words: $A \\cap B$ is “taking out a figure of cups” and $A \\cup B$ is “taking out a figure or a cup”, ' +
          '19 of the 40 cards, that is ' + K('P(A \\cup B) = ' + fracFull(frac(19, 40))) + '.</div>';

        return fig + tab +
          resultado(setTxt(In, E), 'A ∩ B, i.e. “A and B occur at the same time”') +
          '<div class="mx-info"><b>Formal definition.</b> ' +
          KD('A \\cap B = \\{\\, x \\in E : x \\in A \\;\\land\\; x \\in B \\,\\}') + '</div>' +
          (vacia
            ? bien('Here ' + K('A \\cap B = \\varnothing') + ': events are <b>mutually exclusive</b> ' +
                   insignia('incompatibles', 'avi') + '. They can’t happen at the same time, and that says nothing about their ' +
                   'tamaño: {1, 3, 5} y {2, 4, 6} son grandes y disjuntos.')
            : nota('The events are <b>consistent</b> ' + insignia('compatibles', 'si') + ': comparten ' +
                   In.length + ' outcome' + (In.length === 1 ? '' : 's') + ' and by Laplace ' +
                   K('P(A \\cap B) = ' + fracFull(pLap(In, E))) + '.')) +
          barajaEj +
          aviso('<b>Don’t get it wrong.</b> “Even <b>and</b> greater than 3” is the intersection {4, 6}; ' +
                '“ Even <b>or</b> greater than 3” is the union {2, 4, 5, 6}. A word in the statement changes by ' +
                'complete the whole and the probability.');
      });
  };

  /* ==================================================================
     4) contrario — el suceso contrario como operación unaria (4.4.3.1)
     ================================================================== */
  R.contrario = function (node) {
    shell(node,
      'The opposite event as an operation',
      'The opposite $\\overline{A} = E - A$ gathers all the results of $E$ which <b> are not</b> in $A$. ' +
      'It is a <b>unary</b> operation: unlike the junction or intersection, it only needs one event. ' +
      FORMATO + ' Check the box to see the opposite of the opposite.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '2 4 6' },
        { id: 'doble', label: 'Show the opposite of the opposite', type: 'check', value: false },
        { type: 'presets', list: [
          { label: 'Given: even/odd',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; } },
          { label: 'Urn of 8: greater than 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8'; c.A.value = '4 5 6 7 8'; } },
          { label: 'Lottery: last figure 0-3',
            apply: function (c) { c.E.value = '0 1 2 3 4 5 6 7 8 9'; c.A.value = '0 1 2 3'; } },
          { label: 'Safe event: A = E',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 4 5 6'; } },
          { label: 'Impossible Event: Empty',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = ''; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var noA = ordena(Co(E, A), E);
        var doble = ordena(Co(E, noA), E);
        var pA = pLap(A, E), pNoA = pLap(noA, E);

        var fig = venn({
          n: 2, pinta: ['b', 'out'], color: COL.naranjaClaro,
          A: A, B: [], E: E.length <= 12 ? E : null,
          nombres: ['A', ''],
          cap: 'Shaded area: $\\overline{A}$, all $E$ excepted $A$.',
          label: 'Venn\'s diagram of the opposite event of A'
        });

        var tab = tabla(CAB_SUC, [
          filaSuceso('A', A, E),
          { celdas: filaSuceso('\\overline{A}', noA, E), clase: 'ap-hi' },
          filaSuceso('A \\cap \\overline{A}', ordena(I(A, noA), E), E),
          filaSuceso('A \\cup \\overline{A}', ordena(U(A, noA), E), E)
        ]);

        var comp =
          pasos([
            'Delivery from $E$ = ' + K(setTex(E, E)) + ' and of $A$ = ' + K(setTex(A, E)) + '.',
            'Tacho \'s $E$ the elements of $A$ and I\'ll keep the rest: $\\overline{A}$ = ' + K(setTex(noA, E)) + '.',
            'Check that they do not overlap: ' + K('A \\cap \\overline{A} = \\varnothing') + ' ' +
              insignia(igual(I(A, noA), []) ? 'correct' : 'falla', igual(I(A, noA), []) ? 'si' : 'no') + '.',
            'I see that between the two fill $E$: ' + K('A \\cup \\overline{A} = E') + ' ' +
              insignia(igual(U(A, noA), E) ? 'correct' : 'falla', igual(U(A, noA), E) ? 'si' : 'no') + '.',
            'And therefore ' + K('P(\\overline{A}) = 1 - P(A) = 1 - ' + fracTex(pA) + ' = ' + fracTex(pNoA)) + '.'
          ]);

        var extraDoble = v.doble
          ? venn({
              n: 2, pinta: ['a', 'ab'], color: COL.azulClaro,
              A: A, B: [], E: E.length <= 12 ? E : null, nombres: ['A', ''],
              cap: 'Shaded area: $\\overline{\\overline{A}}$, which is back to being exactly $A$.',
              label: 'Venn diagram of opposite of opposite'
            }) +
            (igual(doble, A)
              ? bien('<b>On the contrary.</b> ' + K('\\overline{\\overline{A}} = ' + setTex(doble, E) + ' = A') +
                     ' ✓ Denying twice returns the starting point.')
              : '')
          : '';

        return fig + tab +
          resultado(setTxt(noA, E), '« Does not occur A »') +
          '<div class="mx-info"><b>Definition.</b> ' + KD('\\overline{A} = E - A') +
          'If a dice is thrown $A = \\{2, 4, 6\\}$ is "getting even", then $\\overline{A} = \\{1, 3, 5\\}$ ' +
          'it’s called “odd.”</div>' +
          '<div class="mx-info"><b>Check step by step.</b>' + comp + '</div>' +
          extraDoble +
          nota('<b>What is it used for in probability?</b> It is often much shorter to count what <b> does not</b> happen. ' +
               'Before a “at least one”, calculate the probability of “none” and subtract to 1: ' +
               K('P(\\text{at least one}) = 1 - P(\\text{none})') + '.');
      });
  };

  /* ==================================================================
     5) diferencia — la diferencia de sucesos (4.4.3.2)
     ================================================================== */
  R.diferencia = function (node) {
    shell(node,
      'Difference of events',
      'The difference $A - B$ is formed by the elements of $A$ which <b> are not</b> in $B$: ' +
      '"happens $A$ but not $B$". The most important part of the section is $A - B = A \\cap \\overline{B}$, ' +
      'because it reduces the new operation to two that you already know. ' + FORMATO,
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '2 4 5 6' },
        { id: 'B', label: 'Event B', type: 'text', value: '1 3 4' },
        { type: 'presets', list: [
          { label: 'Dice Battery: A - B',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 5 6'; c.B.value = '1 3 4'; } },
          { label: 'A - C with C within A',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 5 6'; c.B.value = '2 4'; } },
          { label: 'C - A with C included: comes out empty',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4'; c.B.value = '2 4 5 6'; } },
          { label: 'B - D battery',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 4'; c.B.value = '1 5 6'; } },
          { label: 'Disjoint events: A - B = A',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var AmB = ordena(D(A, B), E);
        var BmA = ordena(D(B, A), E);
        var viaInt = ordena(I(A, Co(E, B)), E);

        var figAB = venn({
          n: 2, pinta: ['a'], color: COL.azulClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Shaded area: $A - B$, the Part of $A$ that doesn\'t step $B$.',
          label: 'Venn diagram of difference A minus B'
        });
        var figBA = venn({
          n: 2, pinta: ['b'], color: COL.rojoClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Shaded area: $B - A$. <b>It is not the same area</b>: the difference is not commutative.',
          label: 'Venn diagram of difference B minus A'
        });

        var tab = tabla(CAB_SUC, [
          filaSuceso('A', A, E),
          filaSuceso('B', B, E),
          filaSuceso('\\overline{B}', ordena(Co(E, B), E), E),
          { celdas: filaSuceso('A - B', AmB, E), clase: 'ap-hi' },
          filaSuceso('A \\cap \\overline{B}', viaInt, E),
          filaSuceso('B - A', BmA, E)
        ]);

        var conmuta = igual(AmB, BmA);
        var incl = subset(A, B);

        return figAB + figBA + tab +
          '<div class="mx-info"><b>Definition.</b> ' +
          KD('A - B = \\{\\, x \\in E : x \\in A \\;\\land\\; x \\notin B \\,\\} = A \\cap \\overline{B}') +
          'In order to calculate it, all the elements of $A$ are written and those that are in $B$ are removed.</div>' +
          bien('<b>The key identity.</b> ' + K('A - B = ' + setTex(AmB, E)) + ' and ' +
               K('A \\cap \\overline{B} = ' + setTex(viaInt, E)) + '. ' +
               (igual(AmB, viaInt) ? 'Match ✓ ' : '') +
               'In practice we will always work with $A \\cap \\overline{B}$: it all comes down to unions, ' +
               'intersections and opposites, which are the operations whose probabilities we will know how to calculate.') +
          '<div class="ap-grid2">' +
            tarjeta('A - B', resultado(setTxt(AmB, E), K('P = ' + fracTex(pLap(AmB, E)))), '') +
            tarjeta('B - A', resultado(setTxt(BmA, E), K('P = ' + fracTex(pLap(BmA, E)))), '') +
          '</div>' +
          (conmuta
            ? nota('In this case, the two differences coincide. That can only happen if ' + K('A = B') +
                   'And then both of them are $\\varnothing$: it is the only situation in which $A - B = B - A$.')
            : aviso('<b>The difference is not commutative.</b> ' + K('A - B \\ne B - A') + '. ' +
                    'The union and intersection are symmetrical in their definition ("$x$ is in one or the other"), ' +
                    'but in the difference the papers are different: one brings the elements and the other takes them away.')) +
          (incl
            ? bien('In addition ' + K('A \\subset B') + ', and for that ' + K('A - B = \\varnothing') + '. ' +
                   'In general ' + K('C \\subset A \\iff C - A = \\varnothing') + '.')
            : '') +
          (incompatibles(A, B)
            ? nota('Events are mutually exclusive, and subtracting a disjoint set takes nothing away: ' +
                   K('A \\cap B = \\varnothing \\Rightarrow A - B = A') + '.')
            : '');
      });
  };

  /* ==================================================================
     6) simetrica — la diferencia simétrica, el «o» exclusivo (4.4.3.3)
     ================================================================== */
  R.simetrica = function (node) {
    shell(node,
      'Symmetrical difference: the exclusive “o”',
      'When in Spanish we say “o café o te” we mean <b> one or the other, but not both</b>. ' +
      'That\'s the exclusive "o," and in sets it\'s called the symmetric difference: ' +
      '$A \\,\\triangle\\, B = (A - B) \\cup (B - A) = (A \\cup B) - (A \\cap B)$. ' + FORMATO + ' ' +
      'Choose in the dropdown which of the two roads you want to see built.',
      [
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Event B', type: 'text', value: '4 5 6' },
        { id: 'via', label: 'Construction Road', type: 'select', value: 'restas', options: [
          { value: 'restas', label: '(A - B) ∪ (B - A): together the two exclusive pieces' },
          { value: 'union',  label: '(A ∪ B) - (A ∩ B): to the union I remove the common' }
        ] },
        { type: 'presets', list: [
          { label: 'Coffee or tea',
            apply: function (c) {
              c.E.value = 'Ana Bruno Clara David Elena';
              c.A.value = 'Ana Bruno Clara'; c.B.value = 'Clara David';
            } },
          { label: 'Dice: Pair or greater than 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'No common part: match the union',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3'; c.B.value = '2 4'; } },
          { label: 'A = B: the Impossible Event Comes Out',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var Sim = ordena(SD(A, B), E);
        var AmB = ordena(D(A, B), E), BmA = ordena(D(B, A), E);
        var Un = ordena(U(A, B), E), In = ordena(I(A, B), E);

        var fig = venn({
          n: 2, pinta: ['a', 'b'],
          color: { a: COL.azulClaro, b: COL.rojoClaro },
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Shaded area: $A \\,\\triangle\\, B$. The common part <b>is left blank</b>: that\'s what ' +
               'it distinguishes the exclusive “o” from the inclusive “o.”',
          label: 'Venn diagram of the symmetric difference'
        });

        var cuenta = v.via === 'restas'
          ? pasos([
              'Calculation $A - B$ = ' + K(setTex(AmB, E)) + ': what happens only in $A$.',
              'Calculation $B - A$ = ' + K(setTex(BmA, E)) + ': what happens only in $B$.',
              'One the two pieces, which are incompatible with each other: ' +
                K('A \\,\\triangle\\, B = ' + setTex(Sim, E)) + '.',
              'Being incompatible, cardinals add up without subtracting anything: ' +
                K('|A \\,\\triangle\\, B| = ' + AmB.length + ' + ' + BmA.length + ' = ' + Sim.length) + '.'
            ])
          : pasos([
              'Calculation $A \\cup B$ = ' + K(setTex(Un, E)) + 'Everything that happens in either of them.',
              'Calculation $A \\cap B$ = ' + K(setTex(In, E)) + 'What happens in both at the same time.',
              'I remove the common part from the union: ' + K('A \\,\\triangle\\, B = ' + setTex(Sim, E)) + '.',
              'In cardinals: ' + K('|A \\,\\triangle\\, B| = ' + Un.length + ' - ' + In.length + ' = ' + Sim.length) + '.'
            ]);

        return fig +
          tabla(CAB_SUC, [
            filaSuceso('A - B', AmB, E),
            filaSuceso('B - A', BmA, E),
            filaSuceso('A \\cup B', Un, E),
            filaSuceso('A \\cap B', In, E),
            { celdas: filaSuceso('A \\,\\triangle\\, B', Sim, E), clase: 'ap-hi' }
          ]) +
          resultado(setTxt(Sim, E), '“It happens exactly one of the two”') +
          '<div class="mx-info"><b>Selected construction.</b>' + cuenta + '</div>' +
          bien('The two paths lead to the same set: ' +
               K('(A - B) \\cup (B - A) = (A \\cup B) - (A \\cap B) = ' + setTex(Sim, E)) + ' \u2713') +
          '<div class="ap-trad">' +
            '<span class="ap-nat">“o coffee or tea”</span><span class="ap-flecha">→</span>' +
            '<span class="ap-mat">' + K('A \\,\\triangle\\, B') + '</span>' +
          '</div>' +
          nota('<b>Probability.</b> ' + K('P(A \\,\\triangle\\, B) = ' + fracFull(pLap(Sim, E))) + 'In front of ' +
               K('P(A \\cup B) = ' + fracTex(pLap(Un, E))) + '. The difference between the two is exactly ' +
               K('P(A \\cap B) = ' + fracTex(pLap(In, E))) + '.') +
          aviso('<b>Beware of exams.</b> ‘It Occurs $A$ or $B$It is the union, and it includes both. ' +
                'Only when the statement says "exactly one", "one but not the other" or "or... or..." with ' +
                'exclusionary intention to be used $A \\,\\triangle\\, B = (A \\cap \\overline{B}) \\cup (\\overline{A} \\cap B)$.');
      });
  };

  /* ==================================================================
     7) vennLab — laboratorio de expresiones sobre el diagrama de Venn
     ================================================================== */
  R.vennLab = function (node) {
    shell(node,
      'Venn Lab: you write the expression',
      'Write <b>any</b> event expression and the applet colors the regions that correspond to it, ' +
      'calculates the items and shows you the check step by step. ' + FORMATO_EXPR + ' ' +
      'With two events the atomic regions are <code>a</code> (only A), <code>b</code> (only B), ' +
      '<code>ab</code> (both) and <code>out</code> (none).',
      [
        { id: 'n', label: 'Number of events', type: 'select', value: '2', options: [
          { value: '2', label: '2 events: A and B' },
          { value: '3', label: '3 events: A, B and C' }
        ] },
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '1 2 3' },
        { id: 'B', label: 'Event B', type: 'text', value: '1 3 5' },
        { id: 'C', label: 'Event C (only if you choose 3 events)', type: 'text', value: '2 4 6' },
        { id: 'ex', label: 'Expression', type: 'text', value: '(A u B)\u2032',
          placeholder: '(A u B)\u2032   ·   A\u2032 n B\u2032   ·   A n B\u2032' },
        { type: 'presets', list: [
          { label: 'A u B', apply: function (c) { c.n.value = '2'; c.ex.value = 'A u B'; } },
          { label: 'A n B', apply: function (c) { c.n.value = '2'; c.ex.value = 'A n B'; } },
          { label: '(A u B)\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = '(A u B)\u2032'; } },
          { label: 'A\u2032 n B\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = 'A\u2032 n B\u2032'; } },
          { label: '(A n B)\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = '(A n B)\u2032'; } },
          { label: 'A\u2032 u B\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = 'A\u2032 u B\u2032'; } },
          { label: 'A n B′ (A but not B)', apply: function (c) { c.n.value = '2'; c.ex.value = 'A n B\u2032'; } },
          { label: 'A ^ B (Exactly one)', apply: function (c) { c.n.value = '2'; c.ex.value = 'A ^ B'; } },
          { label: 'A n (B u C)', apply: function (c) { c.n.value = '3'; c.ex.value = 'A n (B u C)'; } },
          { label: '(A n B) u (A n C)', apply: function (c) { c.n.value = '3'; c.ex.value = '(A n B) u (A n C)'; } }
        ] }
      ],
      function (v) {
        var n = v.n === '3' ? 3 : 2;
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var C = n === 3 ? leeSub(v.C, E, 'the C event') : null;
        var ex = String(v.ex || '').trim();
        if (!ex) throw Error('Write an expression. For example: (A or B)′');

        var sets = n === 3 ? { A: A, B: B, C: C } : { A: A, B: B };
        var res, regs;
        try { res = ordena(evalua(ex, sets, E), E); }
        catch (e) { throw Error('In the expression “' + ex + '»: ' + e.message); }
        try { regs = regiones(ex, n); }
        catch (e) { throw Error('In the expression “' + ex + '»: ' + e.message); }

        var spec = {
          n: n, pinta: regs, color: COL.moradoClaro,
          nombres: n === 3 ? ['A', 'B', 'C'] : ['A', 'B'],
          cap: 'Shaded area: ' + esc(ex) + '. Colored ' + regs.length +
               ' of the ' + (n === 3 ? 8 : 4) + ' atomic regions.',
          label: 'Venn diagram of the expression ' + ex
        };
        if (E.length <= 12) { spec.E = E; spec.A = A; spec.B = B; if (C) spec.C = C; }
        var fig = venn(spec);

        /* comprobación elemento a elemento */
        var filas = E.map(function (x) {
          var celdas = [esc(x), A.indexOf(x) >= 0 ? 'yes' : 'no', B.indexOf(x) >= 0 ? 'yes' : 'no'];
          if (C) celdas.push(C.indexOf(x) >= 0 ? 'yes' : 'no');
          var dentro = res.indexOf(x) >= 0;
          celdas.push(dentro ? 'yes' : 'no');
          return { celdas: celdas, clase: dentro ? 'ap-hi' : '' };
        });
        var cab = ['Result', 'A?', 'In B?'];
        if (C) cab.push('In C?');
        cab.push('In the expression?');

        var tab = E.length <= 14 ? tabla(cab, filas) : '';

        var listaSets = [filaSuceso('A', A, E), filaSuceso('B', B, E)];
        if (C) listaSets.push(filaSuceso('C', C, E));
        listaSets.push({ celdas: [esc(ex), K(setTex(res, E)), String(res.length), K(fracTex(pLap(res, E)))],
                         clase: 'ap-hi' });

        return fig +
          tabla(CAB_SUC, listaSets) +
          resultado(setTxt(res, E), esc(ex)) +
          '<div class="mx-info"><b>Check step by step.</b>' +
          pasos([
            'I translate the expression to regions of the diagram: ' + listaRegiones(regs, n) + '.',
            'I color those regions and only those.',
            'I pick up the items that fall inside: ' + K(setTex(res, E)) + ', in total ' + res.length +
              ' of ' + E.length + '.',
            'By Laplace\'s rule, ' + K('P = ' + fracFull(pLap(res, E))) + '.'
          ]) + '</div>' +
          tab +
          nota('<b>How to read the table.</b> Each row is a result of the sample space. The highlighted rows ' +
               'are the ones that fulfill the expression: they are exactly the elements that are within the zone ' +
               'shadowing of the diagram. Try writing <code>(A or B)′</code> and then ' +
               '<code>A′ n B′</code>: you will see the same color.') +
          aviso('<b>Frequent writing errors.</b> The Apostrophe <b>after</b> the Event or Event ' +
                '<code>A′</code>, <code>(A or B)′</code>. And the parenthesis matters: ' +
                '<code>(A or B)′</code> is not the same as <code>A′ u B′</code>.');
      });
  };

  /* ==================================================================
     8) propiedades — comprobador del álgebra de sucesos (4.4.4)
     ================================================================== */
  var PROPS = [
    { id: 'conm-u', nom: 'Commutative of the Union', izq: 'A u B', der: 'B u A',
      tex: 'A \\cup B = B \\cup A', cierta: true,
      com: 'The definition of the union is symmetric: it does not matter what order you name the events.' },
    { id: 'conm-n', nom: 'Intersection commutative', izq: 'A n B', der: 'B n A',
      tex: 'A \\cap B = B \\cap A', cierta: true,
      com: 'It is also symmetrical: "$A$ and $B$" is the same as "$B$ and $A$".' },
    { id: 'asoc-u', nom: 'Association of the Union', izq: 'A u (B u C)', der: '(A u B) u C',
      tex: 'A \\cup (B \\cup C) = (A \\cup B) \\cup C', cierta: true,
      com: 'When joining three events, the parentheses do not change anything; that is why you can write $A \\cup B \\cup C$.' },
    { id: 'asoc-n', nom: 'Association of the Intersection', izq: 'A n (B n C)', der: '(A n B) n C',
      tex: 'A \\cap (B \\cap C) = (A \\cap B) \\cap C', cierta: true,
      com: 'Same with the intersection.' },
    { id: 'dist-n', nom: 'Distributed from ∩ to ∪', izq: 'A n (B u C)', der: '(A n B) u (A n C)',
      tex: 'A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)', cierta: true,
      com: 'The intersection is “split” just as the product is split over the sum in the numbers.' },
    { id: 'dist-u', nom: 'Distributed from ∪ to ∩', izq: 'A u (B n C)', der: '(A u B) n (A u C)',
      tex: 'A \\cup (B \\cap C) = (A \\cup B) \\cap (A \\cup C)', cierta: true,
      com: 'This is the one that surprises: in the numbers there is nothing similar, here it is true.' },
    { id: 'neutro-n', nom: 'Neutral element of the intersection', izq: 'A n E', der: 'A',
      tex: 'A \\cap E = A', cierta: true,
      com: 'Intersecting with the event surely takes nothing away.' },
    { id: 'compl-n', nom: 'Supplementary element (intersection)', izq: 'A n A\u2032', der: 'A - A',
      tex: 'A \\cap \\overline{A} = \\varnothing', cierta: true,
      com: 'A result cannot be in and out of $A$ at the same time.' },
    { id: 'compl-u', nom: 'Complementary element (union)', izq: 'A u A\u2032', der: 'E',
      tex: 'A \\cup \\overline{A} = E', cierta: true,
      com: 'Then, the entire space is divided between $A$ and its opposite.' },
    { id: 'idem', nom: 'Idempotent', izq: 'A n A', der: 'A u A',
      tex: 'A \\cap A = A \\cup A = A', cierta: true,
      com: 'Repeating an event does not bring anything new.' },
    { id: 'simpl-n', nom: 'Simplified (intersection)', izq: 'A n (A u B)', der: 'A',
      tex: 'A \\cap (A \\cup B) = A', cierta: true,
      com: 'As $A \\subset A \\cup B$, intersecting only survives $A$.' },
    { id: 'simpl-u', nom: 'Simplified (union)', izq: 'A u (A n B)', der: 'A',
      tex: 'A \\cup (A \\cap B) = A', cierta: true,
      com: 'As $A \\cap B \\subset A$, attaching it to $A$ does not add anything.' },
    { id: 'doble', nom: 'Contrary to the contrary', izq: 'A\u2032\u2032', der: 'A',
      tex: '\\overline{\\overline{A}} = A', cierta: true,
      com: 'Denying twice returns the starting point.' },
    { id: 'morgan1', nom: 'De Morgan\'s First Law', izq: '(A u B)\u2032', der: 'A\u2032 n B\u2032',
      tex: '\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}', cierta: true,
      com: 'The opposite of union is the intersection of opposites: “neither one nor the other.”' },
    { id: 'morgan2', nom: 'De Morgan\'s Second Law', izq: '(A n B)\u2032', der: 'A\u2032 u B\u2032',
      tex: '\\overline{A \\cap B} = \\overline{A} \\cup \\overline{B}', cierta: true,
      com: 'The opposite of the intersection is the union of opposites: “at least one fails.”' },
    { id: 'absorbe', nom: 'Demonstration exercise', izq: 'A u (A\u2032 n B)', der: 'A u B',
      tex: 'A \\cup (\\overline{A} \\cap B) = A \\cup B', cierta: true,
      com: 'By the distributive, $A \\cup (\\overline{A} \\cap B) = (A \\cup \\overline{A}) \\cap (A \\cup B) = ' +
           'E \\cap (A \\cup B) = A \\cup B$.' },
    { id: 'trampa1', nom: 'TRAMPA: Is the difference commutative?', izq: 'A - B', der: 'B - A',
      tex: 'A - B \\overset{?}{=} B - A', cierta: false,
      com: 'It is false unless $A = B$. In the difference the two events have different roles: ' +
           'one brings the elements and the other takes them away.' },
    { id: 'trampa2', nom: 'TRAMPA: contrary to the intersection', izq: '(A n B)\u2032', der: 'A\u2032 n B\u2032',
      tex: '\\overline{A \\cap B} \\overset{?}{=} \\overline{A} \\cap \\overline{B}', cierta: false,
      com: 'This is <b>the Most Repeated Mistake on the Topic</b>. The opposite of “both approve” is not true ' +
           '“The two suspend,” but “at least one suspends”: $\\overline{A} \\cup \\overline{B}$.' }
  ];

  R.propiedades = function (node) {
    shell(node,
      'Event Algebra Properties Checker',
      'Events with the union, intersection, and opposite form a <b>Boole algebra</b>: ' +
      'these are the rules of the game for simplifying expressions. ' +
      'Choose a property and the applet evaluates the <b>two members</b> with your events, compares them y draw ' +
      'the two diagrams so you can see if they color the same. ' +
      'Two of the tokens are <b>traps</b>: false properties that sneak into exams. ' + FORMATO,
      [
        { id: 'prop', label: 'Property', type: 'select', value: 'dist-n',
          options: PROPS.map(function (p) { return { value: p.id, label: p.nom }; }) },
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '1 2 3' },
        { id: 'B', label: 'Event B', type: 'text', value: '1 3 5' },
        { id: 'C', label: 'Event C', type: 'text', value: '2 4 6' },
        { type: 'presets', list: [
          { label: 'Dice Battery',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3'; c.B.value = '1 3 5'; c.C.value = '2 4 6'; } },
          { label: '8 ball urn',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8'; c.A.value = '4 5 6 7 8'; c.B.value = '2 4 6 8'; c.C.value = '1 2 3 4'; } },
          { label: 'Last Lotto Number',
            apply: function (c) { c.E.value = '0 1 2 3 4 5 6 7 8 9'; c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; c.C.value = '6 7 8 9'; } },
          { label: 'See De Morgan\'s trap',
            apply: function (c) { c.prop.value = 'trampa2'; c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3'; c.B.value = '1 3 5'; } },
          { label: 'A and B are incompatible',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; c.C.value = '1 2'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var C = leeSub(v.C, E, 'the C event');
        var p = null;
        PROPS.forEach(function (q) { if (q.id === v.prop) p = q; });
        if (!p) throw Error('Choose a property from the list.');

        var sets = { A: A, B: B, C: C };
        var izq = ordena(evalua(p.izq, sets, E), E);
        var der = ordena(evalua(p.der, sets, E), E);
        var coincide = igual(izq, der);
        var usaC = /C/.test(p.izq + p.der);
        var n = usaC ? 3 : 2;

        function figura(expr, color, cual) {
          var regs = regiones(expr, n);
          var spec = {
            n: n, pinta: regs, color: color,
            nombres: n === 3 ? ['A', 'B', 'C'] : ['A', 'B'],
            cap: cual + ': ' + esc(expr),
            label: 'Venn \'s Diagram ' + expr
          };
          if (E.length <= 12) { spec.E = E; spec.A = A; spec.B = B; if (usaC) spec.C = C; }
          return venn(spec);
        }

        var veredicto = coincide
          ? (p.cierta
              ? bien('<b>It is true</b> ' + insignia('correcto', 'si') + '. The two members give the same event: ' +
                     K(setTex(izq, E)) + '. And it is no coincidence: property is true for <b>anyone</b> ' +
                     'events, not just for these.')
              : aviso('With <b> these</b> concrete events the two members agree, but the property ' +
                      '<b>it is false in general</b> ' + insignia('falsa', 'no') + '. Change $A$ and $B$ and you will find ' +
                      'a counterexample: an equality is not proven by proving a case.'))
          : S.mal('<b>Not met</b> ' + insignia('contraejemplo', 'no') + '. The left side is worth ' +
                  K(setTex(izq, E)) + ' and the law ' + K(setTex(der, E)) + '. ' +
                  (p.cierta
                    ? 'If this property is true and fails here, check that $A$, $B$, and $C$ are subsets of $E$.'
                    : 'You have just built a <b>contraexample</b>: with a single case against equality is left ' +
                      'discarded forever.'));

        return '<div class="mx-info"><b>property chosen.</b> ' + KD(p.tex) + '</div>' +
          tabla(CAB_SUC, [
            filaSuceso('A', A, E),
            filaSuceso('B', B, E),
            usaC ? filaSuceso('C', C, E) : filaSuceso('E', E, E),
            { celdas: ['Left member: ' + esc(p.izq), K(setTex(izq, E)), String(izq.length),
                       K(fracTex(pLap(izq, E)))], clase: 'ap-hi' },
            { celdas: ['Right Member: ' + esc(p.der), K(setTex(der, E)), String(der.length),
                       K(fracTex(pLap(der, E)))], clase: 'ap-hi' }
          ]) +
          veredicto +
          '<div class="ap-grid2">' + figura(p.izq, COL.azulClaro, 'Left Member') +
          figura(p.der, COL.verdeClaro, 'Right Member') + '</div>' +
          '<div class="mx-info"><b>Why?</b> ' + p.com + '</div>' +
          nota('<b>Three things you must know:</b>  De Morgan\'s two laws and the opposite of De Morgan\'s ' +
               'on the contrary. The others are recognized as soon as you see them, but those three must be able to write them down ' +
               'of memory and without hesitation.');
      });
  };

  /* ==================================================================
     9) morgan — las leyes de De Morgan paso a paso (4.4.4.1)
     ================================================================== */
  R.morgan = function (node) {
    shell(node,
      'De Morgan\'s Laws Step by Step',
      'The two laws: $\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}$ and ' +
      '$\\overline{A \\cap B} = \\overline{A} \\cup \\overline{B}$. ' +
      'You can choose a law from the drop-down or <b> write down the expression</b> and its supposed equal: ' +
      'the applet colors the two, compares them region by region and tells you if they are the same. ' + FORMATO_EXPR,
      [
        { id: 'ley', label: 'What do you want to check', type: 'select', value: 'l1', options: [
          { value: 'l1', label: 'First law: (A or B)′ = A′ n B′' },
          { value: 'l2', label: 'Second Law: (A n B)′ = A′ or B′' },
          { value: 'mia', label: 'I write both expressions' }
        ] },
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6 7 8' },
        { id: 'A', label: 'Event A', type: 'text', value: '4 5 6 7 8' },
        { id: 'B', label: 'Event B', type: 'text', value: '2 4 6 8' },
        { id: 'ex1', label: 'Expression 1 (if you choose "I write")', type: 'text', value: '(A u B)\u2032',
          placeholder: '(A u B)\u2032' },
        { id: 'ex2', label: 'Expression 2 (if you choose "I write")', type: 'text', value: 'A\u2032 n B\u2032',
          placeholder: 'A\u2032 n B\u2032' },
        { type: 'presets', list: [
          { label: 'Urn 8: greater than 3 and even',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8'; c.A.value = '4 5 6 7 8'; c.B.value = '2 4 6 8'; } },
          { label: 'Given: A = {1,2,3}, B = {1,3,5}',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3'; c.B.value = '1 3 5'; } },
          { label: 'Lottery: 10 figures',
            apply: function (c) { c.E.value = '0 1 2 3 4 5 6 7 8 9'; c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; } },
          { label: 'Fruits of dessert',
            apply: function (c) { c.E.value = 'MR MV CR PV PA PL'; c.A.value = 'MR CR'; c.B.value = 'MR MV'; } },
          { label: 'The trap: (A n B)′ versus A′ n B′',
            apply: function (c) { c.ley.value = 'mia'; c.ex1.value = '(A n B)\u2032'; c.ex2.value = 'A\u2032 n B\u2032'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var e1, e2, tit;
        if (v.ley === 'l1') { e1 = '(A u B)\u2032'; e2 = 'A\u2032 n B\u2032'; tit = 'De Morgan\'s First Law'; }
        else if (v.ley === 'l2') { e1 = '(A n B)\u2032'; e2 = 'A\u2032 u B\u2032'; tit = 'De Morgan\'s Second Law'; }
        else {
          e1 = String(v.ex1 || '').trim(); e2 = String(v.ex2 || '').trim();
          if (!e1 || !e2) throw Error('Enter the two expressions you want to compare, for example (A or B)′ and A′ n B′.');
          tit = 'Comparison written by you';
        }

        var sets = { A: A, B: B };
        var s1 = ordena(evalua(e1, sets, E), E);
        var s2 = ordena(evalua(e2, sets, E), E);
        var r1 = regiones(e1, 2), r2 = regiones(e2, 2);
        var mismo = igual(s1, s2);

        function fig(expr, regs, color, cual) {
          var spec = {
            n: 2, pinta: regs, color: color, nombres: ['A', 'B'],
            cap: cual + ': ' + esc(expr) + ' \u2192 regiones ' +
                 (regs.length ? regs.map(function (r) { return '<code>' + r + '</code>'; }).join(', ') : '\u2205'),
            label: 'Venn \'s Diagram ' + expr
          };
          if (E.length <= 12) { spec.E = E; spec.A = A; spec.B = B; }
          return venn(spec);
        }

        var noA = ordena(Co(E, A), E), noB = ordena(Co(E, B), E);
        var Un = ordena(U(A, B), E), In = ordena(I(A, B), E);

        var detalle = v.ley === 'l1'
          ? pasos([
              'One of the two events: $A \\cup B$ = ' + K(setTex(Un, E)) + '.',
              'I take the opposite of that union, i.e. what <b> is not</b> in it: ' +
                K('\\overline{A \\cup B} = ' + setTex(s1, E)) + '.',
              'By the other way: $\\overline{A}$ = ' + K(setTex(noA, E)) + ' y $\\overline{B}$ = ' + K(setTex(noB, E)) + '.',
              'Intersecting the two opposites: ' + K('\\overline{A} \\cap \\overline{B} = ' + setTex(s2, E)) + '.',
              'Comparo: ' + (mismo ? 'are the same event ✓' : 'do not match ✗') + '.'
            ])
          : v.ley === 'l2'
            ? pasos([
                'I intersect the two events: $A \\cap B$ = ' + K(setTex(In, E)) + '.',
                'I take the opposite: ' + K('\\overline{A \\cap B} = ' + setTex(s1, E)) +
                  '. It is enough that it fails <b>a</b> of the two conditions.',
                'By the other way: $\\overline{A}$ = ' + K(setTex(noA, E)) + ' y $\\overline{B}$ = ' + K(setTex(noB, E)) + '.',
                'One the two opposites: ' + K('\\overline{A} \\cup \\overline{B} = ' + setTex(s2, E)) + '.',
                'Comparo: ' + (mismo ? 'are the same event ✓' : 'do not match ✗') + '.'
              ])
            : pasos([
                'I evaluate the first expression: ' + esc(e1) + ' = ' + K(setTex(s1, E)) +
                  ', regiones ' + listaRegiones(r1, 2) + '.',
                'I evaluate the second: ' + esc(e2) + ' = ' + K(setTex(s2, E)) +
                  ', regiones ' + listaRegiones(r2, 2) + '.',
                'I compare element to element: ' + (mismo ? 'coinciden \u2713' : 'do not match ✗') + '.'
              ]);

        var difer = mismo ? [] : U(D(s1, s2), D(s2, s1));

        return '<div class="mx-info"><b>' + tit + '</b></div>' +
          '<div class="ap-grid2">' + fig(e1, r1, COL.azulClaro, 'Expression 1') +
          fig(e2, r2, COL.verdeClaro, 'Expression 2') + '</div>' +
          tabla(CAB_SUC, [
            filaSuceso('A', A, E),
            filaSuceso('B', B, E),
            filaSuceso('\\overline{A}', noA, E),
            filaSuceso('\\overline{B}', noB, E),
            { celdas: [esc(e1), K(setTex(s1, E)), String(s1.length), K(fracTex(pLap(s1, E)))], clase: 'ap-hi' },
            { celdas: [esc(e2), K(setTex(s2, E)), String(s2.length), K(fracTex(pLap(s2, E)))], clase: 'ap-hi' }
          ]) +
          '<div class="mx-info"><b>Check step by step.</b>' + detalle + '</div>' +
          (mismo
            ? bien('<b>They are the same event.</b> ' + K(esc(e1).replace(/\u2032/g, "'")) + ' and ' +
                   K(esc(e2).replace(/\u2032/g, "'")) + ' color the exact same regions ' +
                   'and contain the same ' + s1.length + ' resultados \u2713')
            : S.mal('<b>They are not the same event.</b> They differ in ' + setTxt(ordena(difer, E), E) +
                    '. Look at which regions of the diagram are painted in one figure and not the other: ' +
                    'there\'s the mistake.')) +
          '<div class="mx-info"><b>The reasoning that is not forgotten.</b> It is $A$ =  “wearing glasses” and ' +
          '$B$ = “Keep your eyes clear.”' +
          '<ul><li>$\\overline{A \\cup B}$ = “It is not true that he wears glasses or has clear eyes,” that is, ' +
          '<b>nor</b> wears glasses <b>nor</b> he has clear eyes: $\\overline{A} \\cap \\overline{B}$.</li>' +
          '<li>$\\overline{A \\cap B}$ = “It is not true that he wears glasses and has clear eyes.” ' +
          'one of the two fails, so it is $\\overline{A} \\cup \\overline{B}$.</li></ul>' +
          'The mechanical rule (‘change $\\cup$ by $\\cap$ and scratch each one’) is forgotten in one month; ' +
          'the “neither” or “neither” is not forgotten.</div>' +
          aviso('<b>Quick diagnosis.</b> What is the opposite of “both approve”? The answer ' +
                'the usual mistake is “both suspend”. The correct one is “at least one suspends.”');
      });
  };

  /* ==================================================================
     10) morganDado — batería resuelta sobre el dado (4.4.4.1.1)
     ================================================================== */
  R.morganDado = function (node) {
    shell(node,
      'Full battery over die',
      'The solved example of the subject: a die is thrown and four events are taken. ' +
      'The applet calculates <b>all</b> operations and comments on the three important readings. ' +
      'You can change the four events and see how the entire battery is remade. ' + FORMATO,
      [
        { id: 'A', label: 'Event A', type: 'text', value: '1 2 3' },
        { id: 'B', label: 'Event B', type: 'text', value: '1 3 5' },
        { id: 'C', label: 'Event C', type: 'text', value: '2 4 6' },
        { id: 'Dd', label: 'Event D', type: 'text', value: '1 3' },
        { id: 'foco', label: 'Diagram you want to see', type: 'select', value: 'A n B', options: [
          { value: 'A n B', label: 'A \u2229 B' },
          { value: 'A u B', label: 'A \u222A B' },
          { value: 'A - B', label: 'A - B' },
          { value: 'A\u2032', label: 'the opposite of A' },
          { value: '(A u B)\u2032', label: '(A \u222A B)\u2032' },
          { value: 'A\u2032 n B\u2032', label: 'A\u2032 \u2229 B\u2032' }
        ] },
        { type: 'presets', list: [
          { label: 'Book Battery',
            apply: function (c) { c.A.value = '1 2 3'; c.B.value = '1 3 5'; c.C.value = '2 4 6'; c.Dd.value = '1 3'; } },
          { label: 'Even, odd, prime, greater than 4',
            apply: function (c) { c.A.value = '2 4 6'; c.B.value = '1 3 5'; c.C.value = '2 3 5'; c.Dd.value = '5 6'; } },
          { label: 'Multiples and divisors',
            apply: function (c) { c.A.value = '2 4 6'; c.B.value = '1 2 4'; c.C.value = '3 6'; c.Dd.value = '2'; } },
          { label: 'Complementary B and C',
            apply: function (c) { c.A.value = '1 2 3'; c.B.value = '1 3 5'; c.C.value = '2 4 6'; c.Dd.value = '4 5 6'; } }
        ] }
      ],
      function (v) {
        var E = ['1', '2', '3', '4', '5', '6'];
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var C = leeSub(v.C, E, 'the C event');
        var Dd = leeSub(v.Dd, E, 'the D Event');

        function ss(X) { return K(setTex(X, E)); }
        var ops = [
          ['A \\cap B', I(A, B)], ['A \\cap C', I(A, C)], ['B \\cap C', I(B, C)],
          ['A \\cup B', U(A, B)], ['A \\cup C', U(A, C)], ['B \\cup C', U(B, C)],
          ['\\overline{A}', Co(E, A)], ['\\overline{B}', Co(E, B)], ['\\overline{C}', Co(E, C)],
          ['A - B', D(A, B)], ['B - C', D(B, C)], ['D - B', D(Dd, B)],
          ['\\overline{A \\cup B}', Co(E, U(A, B))], ['\\overline{A} \\cap \\overline{B}', I(Co(E, A), Co(E, B))],
          ['\\overline{A \\cap B}', Co(E, I(A, B))], ['\\overline{A} \\cup \\overline{B}', U(Co(E, A), Co(E, B))]
        ];
        var filas = ops.map(function (o) {
          var X = ordena(o[1], E);
          return [K(o[0]), ss(X), String(X.length), K(fracTex(pLap(X, E)))];
        });

        var fig = vennExpr(v.foco, E, A, B, null,
          'Shaded area: ' + esc(v.foco) + ' with the events you have written.');

        /* lecturas didácticas, recalculadas con los sucesos actuales */
        var lecturas = [];
        if (incompatibles(B, C))
          lecturas.push('$B \\cap C = \\varnothing$: $B$ and $C$ are <b> incompatible</b>' +
            (igual(U(B, C), E) ? ', and in addition $B \\cup C = E$, then they are <b>supplementary</b>: $\\overline{B} = C$.' : '.'));
        if (igual(D(B, C), B))
          lecturas.push('$B - C = B$: subtracting a disjoint set takes nothing away. In general, ' +
            '$B \\cap C = \\varnothing \\Rightarrow B - C = B$.');
        if (subset(Dd, B))
          lecturas.push('$D - B = \\varnothing$ because $D \\subset B$. Remember: $C \\subset A \\iff C - A = \\varnothing$.');
        lecturas.push('From Morgan on the die: ' + K('\\overline{A \\cup B} = ' + setTex(Co(E, U(A, B)), E)) +
          ' and ' + K('\\overline{A} \\cap \\overline{B} = ' + setTex(I(Co(E, A), Co(E, B)), E)) + ' ' +
          (igual(Co(E, U(A, B)), I(Co(E, A), Co(E, B))) ? '\u2713' : '\u2717'));

        return '<div class="mx-info"><b>Experiment.</b> He casts a dice, $E$ = ' + ss(E) + ', and are considered ' +
          '$A$ = ' + ss(A) + ', $B$ = ' + ss(B) + ', $C$ = ' + ss(C) + ' y $D$ = ' + ss(Dd) + '.</div>' +
          fig +
          tabla(['Operation', 'Result', 'Cases', 'Probability'], filas) +
          '<div class="mx-info"><b>Three readings to say out loud.</b><ul><li>' +
          lecturas.join('</li><li>') + '</li></ul></div>' +
          nota('<b>How to study this table.</b> Cover y reconstruct each row with the diagram in front. ' +
               'If a row costs you, write the elements of each event first and then operate: ' +
               'never the other way around.');
      });
  };

  /* ==================================================================
     11) morganLoteria — la última cifra de la lotería (4.4.4.1.2)
     ================================================================== */
  R.morganLoteria = function (node) {
    shell(node,
      'The latest lottery number',
      'In a raffle we look <b>only in the last figure</b> award, so ' +
      '$E = \\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\\}$ and the ten results are equiprobable. ' +
      'With three events, De Morgan is checked on a space of 10 elements and the results are shown ' +
      'combinations with parentheses. ' + FORMATO,
      [
        { id: 'A', label: 'Event A', type: 'text', value: '0 1 2 3' },
        { id: 'B', label: 'Event B', type: 'text', value: '0 2 4 6 8' },
        { id: 'C', label: 'Event C', type: 'text', value: '6 7 8 9' },
        { id: 'foco', label: 'Diagram you want to see', type: 'select', value: '(A u B) n C', options: [
          { value: '(A u B) n C', label: '(A \u222A B) \u2229 C' },
          { value: '(A n B) u C', label: '(A \u2229 B) \u222A C' },
          { value: '(A u B)\u2032', label: '(A \u222A B)\u2032' },
          { value: 'A\u2032 n B\u2032', label: 'A\u2032 \u2229 B\u2032' },
          { value: 'A n B', label: 'A \u2229 B' },
          { value: 'A n C', label: 'A \u2229 C' }
        ] },
        { type: 'presets', list: [
          { label: 'Example of the topic',
            apply: function (c) { c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; c.C.value = '6 7 8 9'; } },
          { label: 'Low figures, pairs and premiums',
            apply: function (c) { c.A.value = '0 1 2 3 4'; c.B.value = '0 2 4 6 8'; c.C.value = '2 3 5 7'; } },
          { label: 'Multiples of 3, odd, greater than 5',
            apply: function (c) { c.A.value = '0 3 6 9'; c.B.value = '1 3 5 7 9'; c.C.value = '6 7 8 9'; } },
          { label: 'A and C incompatible',
            apply: function (c) { c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; c.C.value = '5 7 9'; } }
        ] }
      ],
      function (v) {
        var E = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var C = leeSub(v.C, E, 'the C event');
        function ss(X) { return K(setTex(ordena(X, E), E)); }

        var Un = U(A, B), In = I(A, B);
        var UnC = I(Un, C), InC = U(In, C);
        var noUn = Co(E, Un), inter = I(Co(E, A), Co(E, B));

        var fig = vennExpr(v.foco, E, A, B, /C/.test(v.foco) ? C : null,
          'Shaded area: ' + esc(v.foco) + '. With 10 results the diagram is still legible.');

        var filas = [
          [K('A \\cup B'), ss(Un), String(Un.length), K(fracTex(pLap(Un, E)))],
          [K('A \\cap B'), ss(In), String(In.length), K(fracTex(pLap(In, E)))],
          [K('A \\cap C'), ss(I(A, C)), String(I(A, C).length), K(fracTex(pLap(I(A, C), E)))],
          [K('B \\cap C'), ss(I(B, C)), String(I(B, C).length), K(fracTex(pLap(I(B, C), E)))],
          [K('(A \\cup B) \\cap C'), ss(UnC), String(UnC.length), K(fracTex(pLap(UnC, E)))],
          [K('(A \\cap B) \\cup C'), ss(InC), String(InC.length), K(fracTex(pLap(InC, E)))],
          { celdas: [K('\\overline{A \\cup B}'), ss(noUn), String(noUn.length), K(fracTex(pLap(noUn, E)))], clase: 'ap-hi' },
          { celdas: [K('\\overline{A} \\cap \\overline{B}'), ss(inter), String(inter.length),
                     K(fracTex(pLap(inter, E)))], clase: 'ap-hi' }
        ];

        return '<div class="mx-info"><b>Data.</b> $E$ = ' + ss(E) + ' with the ten equivalent digits; ' +
          '$A$ = ' + ss(A) + ', $B$ = ' + ss(B) + ', $C$ = ' + ss(C) + '.</div>' +
          fig +
          tabla(['Operation', 'Result', 'Cases', 'Probability'], filas) +
          (igual(noUn, inter)
            ? bien('<b>Morgan confirmed</b> over a space of 10 elements: ' +
                   K('\\overline{A \\cup B} = ' + setTex(ordena(noUn, E), E) + ' = \\overline{A} \\cap \\overline{B}') + ' \u2713')
            : S.mal('Something doesn\'t add up: check that $A$ and $B$ are subsets of $E$.')) +
          (incompatibles(A, C)
            ? nota('$A \\cap C = \\varnothing$: the numbers 0 to 3 and yours are <b>inconsistent</b>. ' +
                   'If you have one, you probably don’t have the other.')
            : '') +
          '<div class="mx-info"><b>Look at the parentheses.</b> ' +
          K('(A \\cup B) \\cap C = ' + setTex(ordena(UnC, E), E)) + ' but ' +
          K('(A \\cap B) \\cup C = ' + setTex(ordena(InC, E), E)) + '. ' +
          'Moving a parentheses changes the event and changes the probability: in a statement, the parentheses ' +
          'it’s the comma or conjunction of Spanish, so read very slowly.</div>' +
          nota('<b>Translation into the language of the draw.</b> ' + K('P(A \\cup B) = ' + fracFull(pLap(Un, E))) +
               ' is the probability that the last winning figure meets at least one of the two conditions.');
      });
  };

  /* ==================================================================
     12) tablaMaestra — tabla de traducción interactiva (4.4.5)
     ================================================================== */
  var MAESTRA = [
    { nat: 'A or B (or inclusive) occurs', expr: 'A u B', tex: 'A \\cup B',
      truco: 'Include the case that both occur' },
    { nat: 'Occur A and B', expr: 'A n B', tex: 'A \\cap B', truco: 'Common area' },
    { nat: 'Does not occur A', expr: 'A\u2032', tex: '\\overline{A}', truco: 'Usa $1 - P(A)$' },
    { nat: 'A but not B', expr: 'A n B\u2032', tex: 'A \\cap \\overline{B}',
      truco: 'Never leave it written as $A - B$' },
    { nat: 'Neither of them happens', expr: 'A\u2032 n B\u2032', tex: '\\overline{A} \\cap \\overline{B} = \\overline{A \\cup B}',
      truco: 'De Morgan' },
    { nat: 'They don’t both happen at the same time', expr: 'A\u2032 u B\u2032', tex: '\\overline{A} \\cup \\overline{B} = \\overline{A \\cap B}',
      truco: 'De Morgan' },
    { nat: 'At least one occurs', expr: 'A u B', tex: 'A \\cup B', truco: 'Opposite of “None”' },
    { nat: 'It happens exactly one', expr: '(A n B\u2032) u (A\u2032 n B)', tex: '(A \\cap \\overline{B}) \\cup (\\overline{A} \\cap B)',
      truco: 'Symmetrical difference' }
  ];

  R.tablaMaestra = function (node) {
    shell(node,
      'Master translation table',
      'This is the operative summary of the section: eight sentences from Spanish and their exact translation into Spanish ' +
      'language of sets. Choose a row y you will see the colored diagram, the concrete elements and the ' +
      'probability with your events. Copy it by hand on the first page of your notes. ' + FORMATO,
      [
        { id: 'fila', label: 'Phrase you want to translate', type: 'select', value: '0',
          options: MAESTRA.map(function (m, i) { return { value: String(i), label: m.nat }; }) },
        { id: 'E', label: 'Sample space E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Event A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Event B', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Given: pair/greater than 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Approve maths/approve physics',
            apply: function (c) {
              c.E.value = 'Ana Bruno Clara David Elena Hugo';
              c.A.value = 'Ana Bruno Clara David'; c.B.value = 'Clara David Elena';
            } },
          { label: 'Glasses / light eyes',
            apply: function (c) {
              c.E.value = 'p1 p2 p3 p4 p5 p6 p7 p8';
              c.A.value = 'p1 p2 p3'; c.B.value = 'p3 p4 p5';
            } },
          { label: '“Neither of us”', apply: function (c) { c.fila.value = '4'; } },
          { label: '“Not both at the same time.”', apply: function (c) { c.fila.value = '5'; } },
          { label: '“Exactly one”', apply: function (c) { c.fila.value = '7'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'the Event A');
        var B = leeSub(v.B, E, 'the Event B');
        var idx = entero(v.fila, 0, MAESTRA.length - 1, 'The Row');
        var m = MAESTRA[idx];
        var res = ordena(evalua(m.expr, { A: A, B: B }, E), E);

        var filas = MAESTRA.map(function (q, i) {
          var X = ordena(evalua(q.expr, { A: A, B: B }, E), E);
          var celdas = [q.nat, K(q.tex), setTxt(X, E), K(fracTex(pLap(X, E))), q.truco];
          return { celdas: celdas, clase: i === idx ? 'ap-hi' : '' };
        });

        var fig = vennExpr(m.expr, E, A, B, null,
          'Shaded area: ' + K(m.tex) + ', the translation of "' + esc(m.nat) + '».');

        return '<div class="ap-trad">' +
            '<span class="ap-nat">«' + esc(m.nat) + '»</span><span class="ap-flecha">\u2192</span>' +
            '<span class="ap-mat">' + K(m.tex) + '</span>' +
          '</div>' +
          fig +
          resultado(setTxt(res, E), 'elements that meet the chosen phrase') +
          '<div class="mx-info"><b>Probability with your data.</b> ' +
          KD('P = \\dfrac{' + res.length + '}{' + E.length + '} = ' + fracFull(pLap(res, E))) + '</div>' +
          '<div class="ap-tbl-wrap">' +
          tabla(['Question', 'Event', 'Elements', 'Probability', 'Trick'], filas) +
          '</div>' +
          aviso('<b>De Morgan’s two laws are the ones most often confused.</b> ' +
                '“Neither of them happens.” $\\overline{A} \\cap \\overline{B}$; ' +
                '“The two do not happen at once” is $\\overline{A} \\cup \\overline{B}$, which is much larger. ' +
                'Compare its two rows in the table y you will see the difference with your own numbers.') +
          nota('<b>Examination Council.</b> Before calculating anything, write the sentence of the statement and below its ' +
               'translation into symbols. Half of the errors in this topic are translation errors, not calculation errors.');
      });
  };

  /* ==================================================================
     Utilidades de árboles ponderados (apartado 4.5)
     ================================================================== */

  /* Suma de un vector de recuentos */
  function suma(arr) { var t = 0; arr.forEach(function (x) { t += x; }); return t; }

  /* Árbol de k extracciones de una urna con varios colores.
     cnt: recuentos iniciales · nom: iniciales de cada color ·
     col: color de la rama · devol: true si hay devolución.
     Las ramas imposibles (0 bolas de ese color) no se dibujan. */
  function arbolUrnaGen(cnt, nom, col, k, devol) {
    function nivel(estado, prof, camino) {
      if (prof >= k) return null;
      var tot = suma(estado);
      var hijos = [];
      for (var i = 0; i < estado.length; i++) {
        if (estado[i] <= 0) continue;
        var nuevo = estado.slice();
        if (!devol) nuevo[i] = estado[i] - 1;
        var h = { lab: nom[i], p: frac(estado[i], tot), color: col[i] };
        var sub = nivel(nuevo, prof + 1, camino + nom[i]);
        if (sub) h.hijos = sub; else h.camino = camino + nom[i];
        hijos.push(h);
      }
      return hijos;
    }
    return { lab: '', hijos: nivel(cnt, 0, '') };
  }

  /* Todos los caminos completos con su probabilidad exacta */
  function caminosUrna(cnt, nom, k, devol) {
    var out = [];
    (function rec(estado, prof, camino, p) {
      if (prof >= k) { out.push({ camino: camino, p: p }); return; }
      var tot = suma(estado);
      for (var i = 0; i < estado.length; i++) {
        if (estado[i] <= 0) continue;
        var nuevo = estado.slice();
        if (!devol) nuevo[i] = estado[i] - 1;
        rec(nuevo, prof + 1, camino + nom[i], fProd(p, frac(estado[i], tot)));
      }
    })(cnt, 0, '', frac(1, 1));
    return out;
  }

  /* Tabla de caminos con su producto, y suma final marcada */
  function tablaCaminos(cam, cabecera) {
    var tot = frac(0, 1);
    var filas = cam.map(function (c) {
      tot = fSuma(tot, c.p);
      return [c.camino, K(fracTex(c.p)), nc(fVal(c.p), 4), S.pct(fVal(c.p), 2)];
    });
    filas.push({ celdas: ['Suma', K(fracTex(tot)), nc(fVal(tot), 4), S.pct(fVal(tot), 2)], clase: 'ap-tot' });
    return tabla([cabecera || 'Path', 'Accurate probability', 'Value', 'Percentage'], filas);
  }

  /* Suma de las probabilidades de los caminos que cumplen un filtro */
  function sumaSi(cam, filtro) {
    var t = frac(0, 1);
    cam.forEach(function (c) { if (filtro(c.camino)) t = fSuma(t, c.p); });
    return t;
  }
  function cuenta(cadena, letra) {
    var t = 0;
    for (var i = 0; i < cadena.length; i++) if (cadena.charAt(i) === letra) t++;
    return t;
  }

  /* Preguntas tipo sobre un experimento de dos colores */
  var PREGUNTAS = [
    { id: 'iguales', lab: 'All the same color',
      f: function (c) { return cuenta(c, c.charAt(0)) === c.length; },
      tex: 'P(\\text{same color})' },
    { id: 'distintos', lab: 'Not all the same color',
      f: function (c) { return cuenta(c, c.charAt(0)) !== c.length; },
      tex: 'P(\\text{different colors})' },
    { id: 'primera1', lab: 'The first is color 1',
      f: function (c) { return c.charAt(0) === 'B'; }, tex: 'P(\\text{first of Color 1})' },
    { id: 'almenos1', lab: 'At least one of color 1',
      f: function (c) { return c.indexOf('B') >= 0; }, tex: 'P(\\text{at least one of color 1})' },
    { id: 'ninguna1', lab: 'None of Color 1',
      f: function (c) { return c.indexOf('B') < 0; }, tex: 'P(\\text{none of color 1})' },
    { id: 'todas1', lab: 'All of color 1',
      f: function (c) { return cuenta(c, 'B') === c.length; }, tex: 'P(\\text{all of color 1})' }
  ];
  function buscaPregunta(id) {
    var p = PREGUNTAS[0];
    PREGUNTAS.forEach(function (q) { if (q.id === id) p = q; });
    return p;
  }

  /* ==================================================================
     13) arbolPonderado — el árbol ponderado de un experimento compuesto
     ================================================================== */
  R.arbolPonderado = function (node) {
    shell(node,
      'Weighted tree of a composite experiment',
      'A "dry" tree says <b>what</b> can happen; a tree <b>weighted</b> adds the probability of each branch ' +
      'and also says <b>how often</b> come in. Change the composition of the urn, the number of extractions ' +
      'and the return box: the tree is redrawn with exact fractions. ' +
      'Each leaf shows the product of the road and at the foot it is checked that the sum of all the branches is 1.',
      [
        { id: 'b', label: 'Balls of color 1 (B)', type: 'number', min: 0, max: 12, value: 2 },
        { id: 'a', label: 'Color Balls 2 (A)', type: 'number', min: 0, max: 12, value: 2 },
        { id: 'k', label: 'Extractions', type: 'select', value: '2', options: [
          { value: '2', label: '2 extracciones' },
          { value: '3', label: '3 extracciones' }
        ] },
        { id: 'dev', label: 'With return', type: 'check', value: false },
        { id: 'preg', label: 'Question you want to answer', type: 'select', value: 'distintos',
          options: PREGUNTAS.map(function (p) { return { value: p.id, label: p.lab }; }) },
        { type: 'presets', list: [
          { label: 'Theme urn: 2 white and 2 blue, no return',
            apply: function (c) { c.b.value = 2; c.a.value = 2; c.k.value = '2'; c.dev.checked = false; } },
          { label: 'The same with return',
            apply: function (c) { c.b.value = 2; c.a.value = 2; c.k.value = '2'; c.dev.checked = true; } },
          { label: '3 red and 5 black, no refund',
            apply: function (c) { c.b.value = 3; c.a.value = 5; c.k.value = '2'; c.dev.checked = false; } },
          { label: 'Drawer: 4 black and 6 blue',
            apply: function (c) { c.b.value = 4; c.a.value = 6; c.k.value = '2'; c.dev.checked = false; c.preg.value = 'iguales'; } },
          { label: 'Three extractions without return',
            apply: function (c) { c.b.value = 3; c.a.value = 3; c.k.value = '3'; c.dev.checked = false; } }
        ] }
      ],
      function (v) {
        var b = entero(v.b, 0, 12, 'The number of balls of color 1');
        var a = entero(v.a, 0, 12, 'The number of balls of color 2');
        var k = entero(v.k, 2, 3, 'The number of extractions');
        var dev = v.dev === true || v.dev === 'true';
        var tot = b + a;
        if (tot < 2) throw Error('The urn needs at least 2 balls in total. Increase one of the two colors.');
        if (!dev && tot < k)
          throw Error('Without return you can not extract ' + k + ' balls of an urn that only has ' + tot +
                      '. Add balls or check the return box.');

        var cnt = [b, a], nom = ['B', 'A'], col = [COL.azul, COL.rojo];
        var raiz = arbolUrnaGen(cnt, nom, col, k, dev);
        var cam = caminosUrna(cnt, nom, k, dev);
        var preg = buscaPregunta(v.preg);
        var pRes = sumaSi(cam, preg.f);
        var favorables = cam.filter(function (c) { return preg.f(c.camino); });

        var fig = arbol(raiz, {
          cap: 'Urn with ' + b + ' b and B balls ' + a + ' a balls, ' + k + ' extracciones ' +
               (dev ? '<b>with</b>' : '<b>sin</b>') + ' return. In each branch, the probability of that stage; ' +
               'on every leaf, the product of all the way.',
          label: 'Weighted tree of the urn'
        });

        var detalle = favorables.map(function (c) {
          return K('P(' + c.camino + ') = ' + fracTex(c.p));
        }).join(' \u00B7 ');

        return fig +
          tablaCaminos(cam, 'Camino' + k + ' extracciones)') +
          resultado(fracTxt(pRes) + '  =  ' + nc(fVal(pRes), 4), preg.lab) +
          '<div class="mx-info"><b>Calculation.</b> Favorable paths are incompatible with each other, so ' +
          'your odds <b>they add</b> without subtracting anything:' +
          (favorables.length
            ? '<div class="ap-kvs" style="margin-top:.3rem">' + detalle + '</div>' +
              KD(preg.tex + ' = ' + favorables.map(function (c) { return fracTex(c.p); }).join(' + ') +
                 ' = ' + fracFull(pRes))
            : KD(preg.tex + ' = 0')) + '</div>' +
          '<div class="mx-info"><b>The two rules you used.</b>' +
          pasos([
            'Along a road is <b>multiply</b>: ' +
              K('P(A_1 \\cap A_2) = P(A_1) \\cdot P(A_2 \\mid A_1)') + '.',
            'Between different paths <b>sum</b>, because two complete paths never happen at once.'
          ]) + '</div>' +
          (dev
            ? nota('<b>With return</b> the composition does not change: the second stage probabilities are ' +
                   'identical to those of the first and the stages are <b>independent</b>. That is why all ' +
                   'paths with the same number of balls of each color are worth the same.')
            : nota('<b>No refund</b> composition changes, and it changes differently depending on what there is ' +
                   'getting Started: The Stages Are <b>dependent</b>. Note that the denominators of the ' +
                   'the second stage is ' + (tot - 1) + ' and no ' + tot + '.')) +
          aviso('<b>Observation of the highest importance.</b> The ' + cam.length + ' paths of this tree ' +
                (dev ? 'if the two colors have the same balls, but in general they are not'
                     : 'they are not equivocal') +
                '. And the tree calculates equally well: that is why the weighted tree works even when the ' +
                'laplace\'s rule cannot be directly applied to the overall experiment.');
      });
  };

  /* ==================================================================
     14) reglasArbol — las tres reglas del árbol, comprobadas (4.5.1.1)
     ================================================================== */
  R.reglasArbol = function (node) {
    shell(node,
      'The Three Rules of the Tree',
      'Write the probabilities of the four branches of a two-stage tree and the applet checks the probabilities ' +
      'three rules. Accept fractions, decimals with comma and percentages: <code>1/3</code>, <code>0.25</code>, ' +
      '<code>25%</code>. Try a correct tree first and then one with an error on purpose: you will see that the ' +
      '<b>rule 3</b> it detects it in three seconds.',
      [
        { id: 'p1', label: 'First stage · branch 1 (B)', type: 'text', value: '2/4' },
        { id: 'p2', label: 'First stage · branch 2 (A)', type: 'text', value: '2/4' },
        { id: 'q11', label: 'After B · branch B', type: 'text', value: '1/3' },
        { id: 'q12', label: 'After B · branch A', type: 'text', value: '2/3' },
        { id: 'q21', label: 'After A · branch B', type: 'text', value: '2/3' },
        { id: 'q22', label: 'After A · branch A', type: 'text', value: '1/3' },
        { type: 'presets', list: [
          { label: 'Non-returnable 2B and 2A urn (correct)',
            apply: function (c) {
              c.p1.value = '2/4'; c.p2.value = '2/4';
              c.q11.value = '1/3'; c.q12.value = '2/3'; c.q21.value = '2/3'; c.q22.value = '1/3';
            } },
          { label: 'The same with return',
            apply: function (c) {
              c.p1.value = '1/2'; c.p2.value = '1/2';
              c.q11.value = '1/2'; c.q12.value = '1/2'; c.q21.value = '1/2'; c.q22.value = '1/2';
            } },
          { label: '3 red and 5 black without return',
            apply: function (c) {
              c.p1.value = '3/8'; c.p2.value = '5/8';
              c.q11.value = '2/7'; c.q12.value = '5/7'; c.q21.value = '3/7'; c.q22.value = '4/7';
            } },
          { label: 'Error on purpose: a node does not add up 1',
            apply: function (c) {
              c.p1.value = '0,5'; c.p2.value = '0,5';
              c.q11.value = '0,7'; c.q12.value = '0,2'; c.q21.value = '0,5'; c.q22.value = '0,5';
            } },
          { label: 'Error on purpose: the first stage does not add up 1',
            apply: function (c) {
              c.p1.value = '0,6'; c.p2.value = '0,6';
              c.q11.value = '1/2'; c.q12.value = '1/2'; c.q21.value = '1/2'; c.q22.value = '1/2';
            } }
        ] }
      ],
      function (v) {
        var p1 = leeProb(v.p1, 'Branch 1 of the first stage');
        var p2 = leeProb(v.p2, 'Branch 2 of the first stage');
        var q11 = leeProb(v.q11, 'Branch B after B');
        var q12 = leeProb(v.q12, 'Branch A after B');
        var q21 = leeProb(v.q21, 'Branch B after A');
        var q22 = leeProb(v.q22, 'Branch A after A');

        var uno = frac(1, 1);
        var s0 = fSuma(p1, p2), s1 = fSuma(q11, q12), s2 = fSuma(q21, q22);
        var ok0 = fIgual(s0, uno), ok1 = fIgual(s1, uno), ok2 = fIgual(s2, uno);

        var raiz = { lab: '', hijos: [
          { lab: 'B', p: p1, color: COL.azul, hijos: [
            { lab: 'B', p: q11, color: COL.azul, camino: 'BB' },
            { lab: 'A', p: q12, color: COL.rojo, camino: 'BA' }
          ] },
          { lab: 'A', p: p2, color: COL.rojo, hijos: [
            { lab: 'B', p: q21, color: COL.azul, camino: 'AB' },
            { lab: 'A', p: q22, color: COL.rojo, camino: 'AA' }
          ] }
        ] };

        var pBB = fProd(p1, q11), pBA = fProd(p1, q12), pAB = fProd(p2, q21), pAA = fProd(p2, q22);
        var total = fSuma(fSuma(pBB, pBA), fSuma(pAB, pAA));
        var okTot = fIgual(total, uno);

        var fig = arbol(raiz, {
          cap: 'Tree built with <b>your</b> odds. If any node does not add up to 1, the total will not either.',
          label: 'Weighted tree with probabilities written by the student'
        });

        function marca(ok) { return insignia(ok ? 'suma 1' : 'not sum 1', ok ? 'si' : 'no'); }

        var tabNodos = tabla(['Node', 'Branches coming out', 'Suma', 'Rule 3?'], [
          ['Initial node', K(fracTex(p1) + ' + ' + fracTex(p2)), K(fracTex(s0)), marca(ok0)],
          ['After B', K(fracTex(q11) + ' + ' + fracTex(q12)), K(fracTex(s1)), marca(ok1)],
          ['After A', K(fracTex(q21) + ' + ' + fracTex(q22)), K(fracTex(s2)), marca(ok2)]
        ]);

        var tabCam = tabla(['Path', 'Output', 'Probability', 'Value'], [
          ['BB', K(fracTex(p1) + ' \\cdot ' + fracTex(q11)), K(fracTex(pBB)), nc(fVal(pBB), 4)],
          ['BA', K(fracTex(p1) + ' \\cdot ' + fracTex(q12)), K(fracTex(pBA)), nc(fVal(pBA), 4)],
          ['AB', K(fracTex(p2) + ' \\cdot ' + fracTex(q21)), K(fracTex(pAB)), nc(fVal(pAB), 4)],
          ['AA', K(fracTex(p2) + ' \\cdot ' + fracTex(q22)), K(fracTex(pAA)), nc(fVal(pAA), 4)],
          { celdas: ['Sum of four', '', K(fracTex(total)), nc(fVal(total), 4)], clase: 'ap-tot' }
        ]);

        var diagnostico = (ok0 && ok1 && ok2)
          ? bien('<b>The three rules are met.</b> All nodes add up to 1 and all paths are equal ' +
                 K(fracTex(total)) + ' ✓ The tree is well built.')
          : S.mal('<b>There is a construction error.</b> ' +
                  (!ok0 ? 'The initial node sums ' + fracTxt(s0) + ' instead of 1. ' : '') +
                  (!ok1 ? 'The node "after B" sums ' + fracTxt(s1) + '. ' : '') +
                  (!ok2 ? 'The node "after A" sums ' + fracTxt(s2) + '. ' : '') +
                  'That’s why all the roads are worth ' + fracTxt(total) + ' and not 1. ' +
                  'Rule 3 is not good for calculating: it is good for <b> detecting errors in three seconds</b>.');

        return '<div class="mx-info"><b>Rule 1.</b> Along a path it multiplies: ' +
          KD('P(A_1 \\cap A_2 \\cap \\cdots \\cap A_k) = P(A_1) \\cdot P(A_2 \\mid A_1) \\cdots P(A_k \\mid A_1 \\cap \\cdots \\cap A_{k-1})') +
          '<b>Rule 2.</b> Between different paths is added, because two complete paths are incompatible: ' +
          KD('P(S) = \\sum_{\\text{favorable paths to } S} P(\\text{path})') +
          '<b>Rule 3.</b> Branches that come out of the same node always add up to unity: ' +
          KD('\\sum_{\\text{branches of a node}} P(\\text{branch}) = 1') + '</div>' +
          fig + tabNodos + tabCam + diagnostico +
          (okTot && !(ok0 && ok1 && ok2)
            ? aviso('Interestingly the total comes out 1 even if one node is wrong: two errors have been compensated. ' +
                    'So check <b>node to node</b>, not just the total.')
            : '') +
          nota('<b>How this is used in an exam.</b> Draw the tree, write the probabilities, add the branches ' +
               'of each node and, only if they all give 1, start multiplying. Ten seconds of checking ' +
               'avoid a whole problem that is poorly solved.');
      });
  };

  /* ==================================================================
     15) dosUrnas — dos urnas elegidas con una moneda (4.5.1.1.2)
     ================================================================== */
  R.dosUrnas = function (node) {
    shell(node,
      'Two urns chosen with a coin',
      'A coin is tossed: if it comes face a ball is extracted from the <b>urn 1</b> and if it comes cross, from the ' +
      '<b>urn 2</b>. The first stage chooses the urn and the second takes out the ball. ' +
      'Change the composition of the polls and the probability of choosing the ballot box 1 ' +
      '(accepts <code>1/2</code>, <code>0.5</code> or <code>50%</code>) and observes how the result is distributed.',
      [
        { id: 'b1', label: 'Urn 1 · white balls', type: 'number', min: 0, max: 30, value: 3 },
        { id: 'n1', label: 'Urn 1 · black balls', type: 'number', min: 0, max: 30, value: 2 },
        { id: 'b2', label: 'Urn 2 · white balls', type: 'number', min: 0, max: 30, value: 4 },
        { id: 'n2', label: 'Urn 2 · black balls', type: 'number', min: 0, max: 30, value: 1 },
        { id: 'pu', label: 'Probability of choosing the urn 1', type: 'text', value: '1/2' },
        { type: 'presets', list: [
          { label: 'Example of the topic: 3B-2N and 4B-1N with coin',
            apply: function (c) { c.b1.value = 3; c.n1.value = 2; c.b2.value = 4; c.n2.value = 1; c.pu.value = '1/2'; } },
          { label: 'Activity: 2B-12N and 3B-10N',
            apply: function (c) { c.b1.value = 2; c.n1.value = 12; c.b2.value = 3; c.n2.value = 10; c.pu.value = '1/2'; } },
          { label: 'Given instead of currency: urn 1 with probability 1/6',
            apply: function (c) { c.b1.value = 3; c.n1.value = 2; c.b2.value = 4; c.n2.value = 1; c.pu.value = '1/6'; } },
          { label: 'Urn 1 without white',
            apply: function (c) { c.b1.value = 0; c.n1.value = 5; c.b2.value = 4; c.n2.value = 1; c.pu.value = '1/2'; } },
          { label: 'The two identical ballot boxes',
            apply: function (c) { c.b1.value = 3; c.n1.value = 2; c.b2.value = 3; c.n2.value = 2; c.pu.value = '1/2'; } }
        ] }
      ],
      function (v) {
        var b1 = entero(v.b1, 0, 30, 'White in the Urn 1');
        var n1 = entero(v.n1, 0, 30, 'Black in the Urn 1');
        var b2 = entero(v.b2, 0, 30, 'White in the Urn 2');
        var n2 = entero(v.n2, 0, 30, 'Black in the Urn 2');
        if (b1 + n1 < 1) throw Error('The urn 1 is empty: put at least one ball.');
        if (b2 + n2 < 1) throw Error('The urn 2 is empty: put at least one ball.');
        var p1 = leeProb(v.pu, 'The probability of choosing urn 1');
        var p2 = fResta(frac(1, 1), p1);

        var t1 = b1 + n1, t2 = b2 + n2;
        var pB1 = frac(b1, t1), pN1 = frac(n1, t1);
        var pB2 = frac(b2, t2), pN2 = frac(n2, t2);

        var raiz = { lab: '', hijos: [
          { lab: 'U1', p: p1, color: COL.verde, hijos: [
            { lab: 'B', p: pB1, color: COL.azul, camino: 'U1-B' },
            { lab: 'N', p: pN1, color: COL.gris, camino: 'U1-N' }
          ] },
          { lab: 'U2', p: p2, color: COL.rojo, hijos: [
            { lab: 'B', p: pB2, color: COL.azul, camino: 'U2-B' },
            { lab: 'N', p: pN2, color: COL.gris, camino: 'U2-N' }
          ] }
        ] };

        var c1 = fProd(p1, pB1), c2 = fProd(p1, pN1), c3 = fProd(p2, pB2), c4 = fProd(p2, pN2);
        var pBlanca = fSuma(c1, c3), pNegra = fSuma(c2, c4);

        var fig = arbol(raiz, {
          cap: 'First step: which urn is chosen. Second stage: which ball comes out of <b>that</b> urn. ' +
               'Urn 1: ' + b1 + ' white and ' + n1 + ' black. Urn 2: ' + b2 + ' white and ' + n2 + ' negras.',
          label: 'Weighted tree of the two urns'
        });

        return '<div class="mx-info"><b>Events are defined before drawing anything.</b> ' +
          '$U_1$ = ‘extract from urn 1’, $U_2$ = ‘extract from urn 2’, ' +
          '$B$ = “draw a white ball”, $N$ = “draw a black ball”.</div>' +
          fig +
          tabla(['Path', 'Output', 'Probability', 'Value'], [
            ['U1 and White', K(fracTex(p1) + ' \\cdot ' + fracTex(pB1)), K(fracTex(c1)), nc(fVal(c1), 4)],
            ['U1 and Black', K(fracTex(p1) + ' \\cdot ' + fracTex(pN1)), K(fracTex(c2)), nc(fVal(c2), 4)],
            ['U2 and White', K(fracTex(p2) + ' \\cdot ' + fracTex(pB2)), K(fracTex(c3)), nc(fVal(c3), 4)],
            ['U2 and Black', K(fracTex(p2) + ' \\cdot ' + fracTex(pN2)), K(fracTex(c4)), nc(fVal(c4), 4)],
            { celdas: ['Suma', '', K(fracTex(fSuma(pBlanca, pNegra))), nc(fVal(fSuma(pBlanca, pNegra)), 4)],
              clase: 'ap-tot' }
          ]) +
          resultado(fracTxt(pBlanca) + '  =  ' + S.pct(fVal(pBlanca), 2), 'probability of getting white ball') +
          '<div class="mx-info"><b>Calculation.</b> The favorable paths to “white ball” are two, and incompatible ' +
          'among themselves:' +
          KD('P(B) = P(U_1) \\cdot P(B \\mid U_1) + P(U_2) \\cdot P(B \\mid U_2) = ' +
             fracTex(p1) + ' \\cdot ' + fracTex(pB1) + ' + ' + fracTex(p2) + ' \\cdot ' + fracTex(pB2) +
             ' = ' + fracFull(pBlanca)) +
          'And the check: ' + K(fracTex(c1) + ' + ' + fracTex(c2) + ' + ' + fracTex(c3) + ' + ' + fracTex(c4) +
          ' = 1') + ' \u2713</div>' +
          '<div class="ap-grid2">' +
            tarjeta('White ball', resultado(fracTxt(pBlanca), K(fracTex(pBlanca) + ' = ' + S.kf(fVal(pBlanca), 4))), 'ap-card-ok') +
            tarjeta('Black Ball', resultado(fracTxt(pNegra), K(fracTex(pNegra) + ' = ' + S.kf(fVal(pNegra), 4))), 'ap-card-avi') +
          '</div>' +
          nota('<b>Why Laplace can\'t be applied all at once.</b> There are no “favorable cases” here ' +
               'the balls of the two urns are not interchangeable, because to reach a ball ' +
               'you have to go through your urn first. The tree weights each ball with the probability of its ' +
               'urn, and that\'s just what the above formula does.') +
          aviso('<b>Question to think about.</b> If the two ballot boxes had the same proportion of white, ' +
                'Would it matter the probability of choosing each urn? Try it with the scenario “the two ballot boxes ' +
                'the result does not depend on the currency.');
      });
  };

  /* ==================================================================
     16) reemplazamiento — el mismo experimento con y sin devolución (4.5.2)
     ================================================================== */
  R.reemplazamiento = function (node) {
    shell(node,
      'With and without replacement: both trees at the same time',
      'The sentence changes two words and the answer changes. Here you see them <b>two trees at the same time</b> with the ' +
      'same urn: with return the stages are <b>independent</b>; no refunds are <b>dependent</b>, ' +
      'because the first extraction modifies the urn. Change the composition and compare the two columns.',
      [
        { id: 'b', label: 'Balls of color 1 (B)', type: 'number', min: 1, max: 12, value: 2 },
        { id: 'a', label: 'Color Balls 2 (A)', type: 'number', min: 1, max: 12, value: 2 },
        { id: 'preg', label: 'Question you want to compare', type: 'select', value: 'distintos',
          options: PREGUNTAS.map(function (p) { return { value: p.id, label: p.lab }; }) },
        { type: 'presets', list: [
          { label: '2 white and 2 blue (theme table)',
            apply: function (c) { c.b.value = 2; c.a.value = 2; } },
          { label: '3 red and 5 black',
            apply: function (c) { c.b.value = 3; c.a.value = 5; c.preg.value = 'distintos'; } },
          { label: '5 red and 5 blue',
            apply: function (c) { c.b.value = 5; c.a.value = 5; c.preg.value = 'iguales'; } },
          { label: '4 black and 6 blue (sock drawer)',
            apply: function (c) { c.b.value = 4; c.a.value = 6; c.preg.value = 'iguales'; } },
          { label: 'Very large urn: 12 and 12',
            apply: function (c) { c.b.value = 12; c.a.value = 12; } }
        ] }
      ],
      function (v) {
        var b = entero(v.b, 1, 12, 'The Balls of Color 1');
        var a = entero(v.a, 1, 12, 'The Color Balls 2');
        var tot = b + a;
        var cnt = [b, a], nom = ['B', 'A'], col = [COL.azul, COL.rojo];
        var preg = buscaPregunta(v.preg);

        var camSin = caminosUrna(cnt, nom, 2, false);
        var camCon = caminosUrna(cnt, nom, 2, true);
        var pSin = sumaSi(camSin, preg.f), pCon = sumaSi(camCon, preg.f);

        var figSin = arbol(arbolUrnaGen(cnt, nom, col, 2, false), {
          cap: '<b>Without</b> return: in the second stage are left ' + (tot - 1) + ' balls and Composition ' +
               'it depends on what came out before.',
          label: 'Tree without return'
        });
        var figCon = arbol(arbolUrnaGen(cnt, nom, col, 2, true), {
          cap: '<b>With</b> return: The urn is back ' + tot + ' the balls and the two stages are identical.',
          label: 'Tree with return'
        });

        var mapa = {};
        camCon.forEach(function (c) { mapa[c.camino] = c.p; });
        var filas = camSin.map(function (c) {
          var pc = mapa[c.camino];
          return [c.camino, K(fracTex(c.p)), nc(fVal(c.p), 4), K(fracTex(pc)), nc(fVal(pc), 4)];
        });
        var tS = frac(0, 1), tC = frac(0, 1);
        camSin.forEach(function (c) { tS = fSuma(tS, c.p); });
        camCon.forEach(function (c) { tC = fSuma(tC, c.p); });
        filas.push({ celdas: ['Suma', K(fracTex(tS)), nc(fVal(tS), 4), K(fracTex(tC)), nc(fVal(tC), 4)],
                     clase: 'ap-tot' });

        var difer = fResta(pSin, pCon);
        var comentario = fIgual(pSin, pCon)
          ? 'In this particular case, the two answers agree.'
          : (fVal(pSin) > fVal(pCon)
              ? 'No return is <b>more</b> likely: ' + fracTxt(pSin) + ' in front of ' + fracTxt(pCon) + '.'
              : 'No return is <b>less</b> likely: ' + fracTxt(pSin) + ' in front of ' + fracTxt(pCon) + '.');

        return '<div class="ap-grid2">' + figSin + figCon + '</div>' +
          tabla(['Path', 'No refund', 'Value', 'With return', 'Value'], filas) +
          '<div class="ap-grid2">' +
            tarjeta('No refund', resultado(fracTxt(pSin), preg.lab) +
              '<div class="mx-info" style="font-size:.85rem">Stages <b>dependent</b>: denominator ' + (tot - 1) +
              ' in the second stage.</div>', 'ap-card-avi') +
            tarjeta('With return', resultado(fracTxt(pCon), preg.lab) +
              '<div class="mx-info" style="font-size:.85rem">Stages <b>independent</b>: denominator ' + tot +
              ' in both stages.</div>', 'ap-card-ok') +
          '</div>' +
          '<div class="mx-info"><b>Comparison.</b> ' + comentario +
          ' The exact difference is ' + K(fracTex(pSin) + ' - ' + fracTex(pCon) + ' = ' + fracTex(difer)) + '.</div>' +
          nota('<b>The rule that is always followed.</b> Unreturned, remove two items <b>of the same type</b> ' +
               'is less likely than with return, because the first "spends" one of the favorable. ' +
               'And that\'s why I took two <b>of different types</b> it is more likely not to return.') +
          aviso('<b>When the urn is huge.</b> Maximize the two quantities and compare: the two columns ' +
                'they almost even out. If the population is very large relative to the sample, extract without return ' +
                'looks so much like extracting with return that we can treat the stages as independent.');
      });
  };

  /* ==================================================================
     17) barajaFiguras — dos cartas de la baraja (4.5.2.1.1)
     ================================================================== */
  R.barajaFiguras = function (node) {
    shell(node,
      'Two cards from the deck',
      'From a Spanish deck of 40 cards there are 12 figures (under, horse and king of each suit), 10 cards of ' +
      'each club and 4 aces. <b> Two cards are drawn</b> and the case is compared with replacement (steps ' +
      'independent) with the case without replacement (dependent steps). ' +
      'In mixed mode you can demand that the first one fulfills one property and the second one different.',
      [
        { id: 'modo', label: 'What is requested', type: 'select', value: 'mismo', options: [
          { value: 'mismo', label: 'The two cards meet property A' },
          { value: 'mixto', label: 'The first meets A and the second meets B' }
        ] },
        { id: 'n', label: 'Cards from the deck', type: 'number', min: 4, max: 104, value: 40 },
        { id: 'nA', label: 'Letters that Comply with A', type: 'number', min: 0, max: 104, value: 12 },
        { id: 'nB', label: 'Cards that meet B (mixed mode)', type: 'number', min: 0, max: 104, value: 10 },
        { id: 'nAB', label: 'Cards that meet A and B (mixed mode)', type: 'number', min: 0, max: 104, value: 1 },
        { type: 'presets', list: [
          { label: 'Two figures (12 of 40)',
            apply: function (c) { c.modo.value = 'mismo'; c.n.value = 40; c.nA.value = 12; } },
          { label: 'Two Golds (10 of 40)',
            apply: function (c) { c.modo.value = 'mismo'; c.n.value = 40; c.nA.value = 10; } },
          { label: 'Two Aces (4 of 40)',
            apply: function (c) { c.modo.value = 'mismo'; c.n.value = 40; c.nA.value = 4; } },
          { label: 'First Ace and Second Gold',
            apply: function (c) { c.modo.value = 'mixto'; c.n.value = 40; c.nA.value = 4; c.nB.value = 10; c.nAB.value = 1; } },
          { label: 'First figure and second of cups',
            apply: function (c) { c.modo.value = 'mixto'; c.n.value = 40; c.nA.value = 12; c.nB.value = 10; c.nAB.value = 3; } }
        ] }
      ],
      function (v) {
        var n = entero(v.n, 4, 104, 'The number of letters');
        var nA = entero(v.nA, 0, 104, 'Letters that comply with A');
        if (nA > n) throw Error('There can be no more favorable letters (' + nA + ') what cards in the deck (' + n + ').');

        if (v.modo === 'mismo') {
          var pCon = fProd(frac(nA, n), frac(nA, n));
          var pSin = nA >= 1 ? fProd(frac(nA, n), frac(nA - 1, n - 1)) : frac(0, 1);

          var raizSin = { lab: '', hijos: [
            { lab: 'A', p: frac(nA, n), color: COL.verde, hijos: [
              { lab: 'A', p: frac(Math.max(nA - 1, 0), n - 1), color: COL.verde, camino: 'A y A' },
              { lab: 'no A', p: frac(n - nA, n - 1), color: COL.gris, camino: 'A and not A' }
            ] },
            { lab: 'no A', p: frac(n - nA, n), color: COL.gris, hijos: [
              { lab: 'A', p: frac(nA, n - 1), color: COL.verde, camino: 'no A and A' },
              { lab: 'no A', p: frac(Math.max(n - nA - 1, 0), n - 1), color: COL.gris, camino: 'no A and no A' }
            ] }
          ] };
          var raizCon = { lab: '', hijos: [
            { lab: 'A', p: frac(nA, n), color: COL.verde, hijos: [
              { lab: 'A', p: frac(nA, n), color: COL.verde, camino: 'A y A' },
              { lab: 'no A', p: frac(n - nA, n), color: COL.gris, camino: 'A and not A' }
            ] },
            { lab: 'no A', p: frac(n - nA, n), color: COL.gris, hijos: [
              { lab: 'A', p: frac(nA, n), color: COL.verde, camino: 'no A and A' },
              { lab: 'no A', p: frac(n - nA, n), color: COL.gris, camino: 'no A and no A' }
            ] }
          ] };

          return '<div class="ap-grid2">' +
            arbol(raizSin, { cap: '<b>Without</b> replacement: the second extraction is done on ' + (n - 1) +
                                  ' cards.', label: 'Tree without replacement' }) +
            arbol(raizCon, { cap: '<b>With</b> replacing: the deck has again ' + n + ' cards.',
                             label: 'Tree with replacement' }) +
            '</div>' +
            '<div class="mx-info"><b>With replacement</b> (independent stages):' +
            KD('P = \\dfrac{' + nA + '}{' + n + '} \\cdot \\dfrac{' + nA + '}{' + n + '} = ' + fracFull(pCon)) +
            '<b>Without replacement</b> (dependent stages):' +
            KD('P = \\dfrac{' + nA + '}{' + n + '} \\cdot \\dfrac{' + (nA - 1) + '}{' + (n - 1) + '} = ' + fracFull(pSin)) +
            '</div>' +
            '<div class="ap-grid2">' +
              tarjeta('With replacement', resultado(fracTxt(pCon), S.pct(fVal(pCon), 2)), 'ap-card-ok') +
              tarjeta('Without replacement', resultado(fracTxt(pSin), S.pct(fVal(pSin), 2)), 'ap-card-avi') +
            '</div>' +
            nota('<b>Reading the result.</b> With 12 figures of 40 cards the difference is ' +
                 '9% vs 8.46 %: appears small, but is <b>systematic</b>. No refund, take out two ' +
                 'elements of the same type is always less likely, because the former spends one of the ' +
                 'favorables.') +
            aviso('<b>Check with the applet.</b> Lower the number of cards favorable to 4 (aces): the ' +
                  'the difference between the two cases is increasing. The more scarce you are looking for, the more ' +
                  'it doesn’t matter if there is a refund or not.');
        }

        /* modo mixto: primera cumple A, segunda cumple B */
        var nB = entero(v.nB, 0, 104, 'Cards that comply with B');
        var nAB = entero(v.nAB, 0, 104, 'Cards that meet A and B');
        if (nB > n) throw Error('There can be no more type B cards (' + nB + ') what cards in the deck (' + n + ').');
        if (nAB > Math.min(nA, nB))
          throw Error('The letters A and B cannot be more than those of A (' + nA + 'and that of B (' + nB + ').');

        var pAB = frac(nAB, n), pAnoB = frac(nA - nAB, n), pnoA = frac(n - nA, n);
        var raiz = { lab: '', hijos: [
          { lab: 'A\u2229B', p: pAB, color: COL.morado, hijos: [
            { lab: 'B', p: frac(Math.max(nB - 1, 0), n - 1), color: COL.azul, camino: 'A∩B, then B' },
            { lab: 'no B', p: frac(n - nB, n - 1), color: COL.gris, camino: 'A∩B, then not B' }
          ] },
          { lab: 'A sin B', p: pAnoB, color: COL.verde, hijos: [
            { lab: 'B', p: frac(nB, n - 1), color: COL.azul, camino: 'A without B, then B' },
            { lab: 'no B', p: frac(Math.max(n - nB - 1, 0), n - 1), color: COL.gris, camino: 'A without B, then not B' }
          ] },
          { lab: 'no A', p: pnoA, color: COL.gris, hijos: [
            { lab: 'B', p: frac(nB, n - 1), color: COL.azul, camino: 'no A, then B' },
            { lab: 'no B', p: frac(n - nB, n - 1), color: COL.gris, camino: 'no A, then no B' }
          ] }
        ] };

        var c1 = fProd(pAB, frac(Math.max(nB - 1, 0), n - 1));
        var c2 = fProd(pAnoB, frac(nB, n - 1));
        var pSinM = fSuma(c1, c2);
        var pConM = fProd(frac(nA, n), frac(nB, n));
        var indep = (n * nAB === nA * nB);

        return arbol(raiz, {
          cap: 'Without replacement, the first stage must be separated into three cases, because the letter that comes out ' +
               'it can be A and B at the same time, only A, or neither.',
          label: 'Two card tree in mixed mode'
        }) +
          '<div class="mx-info"><b>With replacement</b> is immediate, by independence:' +
          KD('P = \\dfrac{' + nA + '}{' + n + '} \\cdot \\dfrac{' + nB + '}{' + n + '} = ' + fracFull(pConM)) +
          '<b>Without replacement</b> it is necessary to separate into two favorable paths, according to whether the first letter ' +
          'he also wrote B:' +
          KD('P = \\underbrace{\\dfrac{' + nAB + '}{' + n + '} \\cdot \\dfrac{' + (nB - 1) + '}{' + (n - 1) +
             '}}_{\\text{the first was B}} + \\underbrace{\\dfrac{' + (nA - nAB) + '}{' + n +
             '} \\cdot \\dfrac{' + nB + '}{' + (n - 1) + '}}_{\\text{the first was not B}} = ' + fracFull(pSinM)) +
          '</div>' +
          '<div class="ap-grid2">' +
            tarjeta('With replacement', resultado(fracTxt(pConM), S.pct(fVal(pConM), 3)), 'ap-card-ok') +
            tarjeta('Without replacement', resultado(fracTxt(pSinM), S.pct(fVal(pSinM), 3)), 'ap-card-avi') +
          '</div>' +
          (fIgual(pSinM, pConM)
            ? bien('<b>The two results coincide</b> ✓ And it\'s not magic: they match exactly when the two ' +
                   'properties are <b> independent within a single chart</b>. The condition is ' +
                   K('n \\cdot |A \\cap B| = |A| \\cdot |B|') + 'and here ' +
                   K(n + ' \\cdot ' + nAB + ' = ' + nA + ' \\cdot ' + nB) + '.')
            : nota('The two results <b> do not</b> coincide, and that means that the two properties ' +
                   '<b>they are not independent</b> in the same letter: ' +
                   K(n + ' \\cdot ' + nAB + ' \\ne ' + nA + ' \\cdot ' + nB) + '.')) +
          '<div class="mx-info"><b>The key is average.</b> When you remove a type A card, the ' +
          'the probability that the second meets B is not always the same: it is lower when the first card ' +
          'i was also B, and a little older when I wasn\'t. That weighted average can exactly compensate for the ' +
          'over. The general condition is' +
          KD('P_{\\text{without}} = P_{\\text{with}} \\iff \\dfrac{|A \\cap B|}{n} = \\dfrac{|A|}{n} \\cdot \\dfrac{|B|}{n}') +
          'which is literally the definition of A and B being independent in a single extraction.</div>' +
          (indep
            ? nota('In the Spanish deck “to be as” and “to be of golds” are independent, because the deck is a ' +
                   'perfect grid of 4 sticks for 10 numbers: ' + K('\\tfrac{1}{40} = \\tfrac{4}{40} \\cdot \\tfrac{10}{40}') + '.')
            : aviso('Change the number of cards fulfilling A and B until equality is met: you will see that there are ' +
                    'a single value that matches the two results.'));
      });
  };

  /* ==================================================================
     18) arbolNoUniforme — cuando las ramas no son todas iguales (4.5.3)
     ================================================================== */
  R.arbolNoUniforme = function (node) {
    shell(node,
      'Trees with unequal branches',
      'A dice is thrown. If you leave <b>pair</b> a coin is tossed; if it comes out <b>odd</b> a ball is drawn from a ' +
      'urn with <i>k</i> numbered balls. The second stage <b>is not the same</b> in the two branches: neither has the ' +
      'the same number of outcomes and the same odds. Change <i>k</i> and compare the grouped version ' +
      '(even/odd) with detailed face to face version.',
      [
        { id: 'k', label: 'Balls of the urn (k)', type: 'number', min: 2, max: 6, value: 3 },
        { id: 'det', label: 'Show all 6 sides of the die', type: 'check', value: false },
        { id: 'preg', label: 'Event you want to calculate', type: 'select', value: 'parCara', options: [
          { value: 'parCara', label: 'It comes out even and then expensive' },
          { value: 'par', label: 'Comes out even (anything later)' },
          { value: 'imparBola1', label: 'It comes out odd and then the number 1 ball' },
          { value: 'impar', label: 'Odds (any ball)' },
          { value: 'moneda', label: 'The coin is just tossed' }
        ] },
        { type: 'presets', list: [
          { label: '3-ball urn, grouped version',
            apply: function (c) { c.k.value = 3; c.det.checked = false; c.preg.value = 'parCara'; } },
          { label: '2-ball urn: the only case equiprobable',
            apply: function (c) { c.k.value = 2; c.det.checked = true; c.preg.value = 'imparBola1'; } },
          { label: '6 ball urn, detailed face to face',
            apply: function (c) { c.k.value = 6; c.det.checked = true; c.preg.value = 'impar'; } },
          { label: '5-ball urn: very uneven branches',
            apply: function (c) { c.k.value = 5; c.det.checked = false; c.preg.value = 'imparBola1'; } }
        ] }
      ],
      function (v) {
        var k = entero(v.k, 2, 6, 'The number of balls in the urn');
        var det = v.det === true || v.det === 'true';
        var un6 = frac(1, 6), mitad = frac(1, 2), pBola = frac(1, k);

        function ramasMoneda(pref) {
          return [
            { lab: 'C', p: mitad, color: COL.naranja, camino: pref + '-C' },
            { lab: 'X', p: mitad, color: COL.naranjaClaro, camino: pref + '-X' }
          ];
        }
        function ramasUrna(pref) {
          var h = [];
          for (var i = 1; i <= k; i++)
            h.push({ lab: 'b' + i, p: pBola, color: COL.azul, camino: pref + '-b' + i });
          return h;
        }

        var raiz;
        if (det) {
          var hijos = [];
          for (var c = 1; c <= 6; c++) {
            var par = (c % 2 === 0);
            hijos.push({
              lab: String(c), p: un6, color: par ? COL.verde : COL.morado,
              hijos: par ? ramasMoneda(String(c)) : ramasUrna(String(c))
            });
          }
          raiz = { lab: '', hijos: hijos };
        } else {
          raiz = { lab: '', hijos: [
            { lab: 'par', p: frac(3, 6), color: COL.verde, hijos: ramasMoneda('par') },
            { lab: 'impar', p: frac(3, 6), color: COL.morado, hijos: ramasUrna('impar') }
          ] };
        }

        var pParCara = fProd(frac(3, 6), mitad);
        var pImparBola = fProd(frac(3, 6), pBola);
        var res, etq, calculo;
        if (v.preg === 'parCara') {
          res = pParCara; etq = 'P(Pair and Face)';
          calculo = 'P(\\text{pair}) \\cdot P(C \\mid \\text{pair}) = \\tfrac{3}{6} \\cdot \\tfrac{1}{2} = ' + fracFull(res);
        } else if (v.preg === 'par' || v.preg === 'moneda') {
          res = frac(3, 6); etq = v.preg === 'par' ? 'P(par)' : 'P(coin is tossed)';
          calculo = 'P(\\text{pair}) = \\tfrac{3}{6} = ' + fracFull(res);
        } else if (v.preg === 'imparBola1') {
          res = pImparBola; etq = 'P(odd and ball 1)';
          calculo = 'P(\\text{odd}) \\cdot P(b_1 \\mid \\text{odd}) = \\tfrac{3}{6} \\cdot \\tfrac{1}{' + k +
                    '} = ' + fracFull(res);
        } else {
          res = frac(3, 6); etq = 'P(impar)';
          calculo = 'P(\\text{odd}) = \\tfrac{3}{6} = ' + fracFull(res);
        }

        var nRes = det ? (6 + 3 * k) : (2 + k);
        var pHojaPar = det ? fProd(un6, mitad) : pParCara;
        var pHojaImp = det ? fProd(un6, pBola) : pImparBola;
        var equi = fIgual(pHojaPar, pHojaImp);

        var fig = arbol(raiz, {
          cap: det
            ? 'Detailed version: all 6 sides, each with probability 1/6. All three pairs open the coin ' +
              'and the three odd ones open the urn of ' + k + ' balls.'
            : 'Clustered version: It only matters if the die is even or odd, and each cluster has probability 3/6.',
          label: 'Tree with uneven branches',
          pasoY: det ? 46 : 62
        });

        return fig +
          resultado(fracTxt(res) + '  =  ' + nc(fVal(res), 4), etq) +
          '<div class="mx-info"><b>Calculation.</b>' + KD(calculo) + '</div>' +
          tabla(['Type of sheet', 'How many there are', 'Probability of each', 'They contribute in total'], [
            ['Ends in the currency', det ? '6' : '2', K(fracTex(pHojaPar)),
              K(fracTex(fProd(frac(det ? 6 : 2, 1), pHojaPar)))],
            ['Ends in the urn', det ? String(3 * k) : String(k), K(fracTex(pHojaImp)),
              K(fracTex(fProd(frac(det ? 3 * k : k, 1), pHojaImp)))],
            { celdas: ['Total leaves', String(nRes), '', K('1')], clase: 'ap-tot' }
          ]) +
          (equi
            ? bien('<b>Exceptional case.</b> With this data all sheets are worth the same, ' +
                   K(fracTex(pHojaPar)) + ', so here (and only here) you could apply Laplace\'s rule ' +
                   'on the ' + nRes + ' leaves. Change ' + K('k') + ' and the coincidence disappears.')
            : S.mal('<b>The leaves are not equiprobable.</b> Unas valen ' + fracTxt(pHojaPar) + ' and others ' +
                    fracTxt(pHojaImp) + '. If you count “favorable cases among ' + nRes + '» you would get a ' +
                    'result <b>fake</b>: laplace\'s rule requires equiprobability, and there isn\'t.')) +
          '<div class="mx-info"><b>The classic error and its antidote.</b>' +
          pasos([
            'Error: write the sample space, count its elements and divide. It only applies if the elements ' +
              'they are equivocal.',
            'Antidote: draw the tree and <b> multiply along each path </b>. The tree weighs every ' +
              'leaf with what really corresponds to it.',
            'Check: the sum of all the leaves has to give 1, and the tree confirms it at the foot.'
          ]) + '</div>' +
          nota('<b>Why both versions are the same.</b> In the grouped version we put together the three sides ' +
               'pairs on a single 3/6 probability branch, because all three open exactly the same second ' +
               'stage. Grouping equivalent branches is legitimate and saves half of the drawing: what is not ' +
               'it is legitimate to group together branches that open different experiments.') +
          aviso('<b>Try this.</b> Put ' + K('k = 2') + ' with all 6 faces visible: the tree has 12 leaves ' +
                'equals 1/12 and Laplace works. Put ' + K('k = 5') + ': there are 1/12 sheets and 1/30 sheets, ' +
                'and any "hair" count fails.');
      });
  };

  /* ==================================================================
     19) fermatRoberval — la paradoja de las partidas interrumpidas
     ================================================================== */
  R.fermatRoberval = function (node) {
    shell(node,
      'The Paradox of Games Not Played',
      'Two players need one more win. Remember to play <b>at most two games</b> and who wins ' +
      'win some. One way of counting says 3/4 and the other says 2/3, and both seem reasonable. ' +
      'Choose the version and look at the tree: only one of them respects the equiprobability. ' +
      'You can change the probability of the first player winning a loose game ' +
      '(<code>1/2</code>, <code>0,5</code>, <code>60%</code>).',
      [
        { id: 'ver', label: 'Version', type: 'select', value: 'comparar', options: [
          { value: 'completo', label: 'Both games are always played' },
          { value: 'truncado', label: 'Stop as soon as someone wins' },
          { value: 'comparar', label: 'Compare the two versions' }
        ] },
        { id: 'p', label: 'Probability of player 1 winning a game', type: 'text', value: '1/2' },
        { type: 'presets', list: [
          { label: 'Classic case: balanced games',
            apply: function (c) { c.ver.value = 'comparar'; c.p.value = '1/2'; } },
          { label: 'Only the whole tree',
            apply: function (c) { c.ver.value = 'completo'; c.p.value = '1/2'; } },
          { label: 'Only the truncated tree (the one of erroneous reasoning)',
            apply: function (c) { c.ver.value = 'truncado'; c.p.value = '1/2'; } },
          { label: 'Strongest Player 1: 60%',
            apply: function (c) { c.ver.value = 'comparar'; c.p.value = '60%'; } },
          { label: 'Weakest player 1: 1/3',
            apply: function (c) { c.ver.value = 'comparar'; c.p.value = '1/3'; } }
        ] }
      ],
      function (v) {
        var p = leeProb(v.p, 'The probability of winning a game');
        var q = fResta(frac(1, 1), p);
        var pGana = fSuma(p, fProd(q, p));           /* gana en la 1.ª o pierde y gana en la 2.ª */
        var pPierde = fProd(q, q);

        var raizC = { lab: '', hijos: [
          { lab: 'gana 1', p: p, color: COL.verde, hijos: [
            { lab: 'gana 1', p: p, color: COL.verde, camino: 'GG' },
            { lab: 'gana 2', p: q, color: COL.rojo, camino: 'GP' }
          ] },
          { lab: 'gana 2', p: q, color: COL.rojo, hijos: [
            { lab: 'gana 1', p: p, color: COL.verde, camino: 'PG' },
            { lab: 'gana 2', p: q, color: COL.rojo, camino: 'PP' }
          ] }
        ] };
        var raizT = { lab: '', hijos: [
          { lab: 'gana 1', p: p, color: COL.verde, camino: 'G (stops)' },
          { lab: 'gana 2', p: q, color: COL.rojo, hijos: [
            { lab: 'gana 1', p: p, color: COL.verde, camino: 'PG' },
            { lab: 'gana 2', p: q, color: COL.rojo, camino: 'PP' }
          ] }
        ] };

        var figC = arbol(raizC, {
          cap: '<b> Complete</b>: The two games are played no matter what. Four leaves, and if they ' +
               'matches are balanced, all four with equal probability.',
          label: 'Tree of the two complete games'
        });
        var figT = arbol(raizT, {
          cap: 'Tree <b>truncated</b>: if player 1 wins the first, the second is not played. Three leaves, ' +
               'but one is worth twice as much as the other two.',
          label: 'Truncated tree'
        });

        var tabC = tabla(['Result', 'Probability', 'Value', 'Does Player 1 win?'], [
          ['GG', K(fracTex(fProd(p, p))), nc(fVal(fProd(p, p)), 4), insignia('yes', 'si')],
          ['GP', K(fracTex(fProd(p, q))), nc(fVal(fProd(p, q)), 4), insignia('yes', 'si')],
          ['PG', K(fracTex(fProd(q, p))), nc(fVal(fProd(q, p)), 4), insignia('yes', 'si')],
          ['PP', K(fracTex(pPierde)), nc(fVal(pPierde), 4), insignia('no', 'no')]
        ]);
        var tabT = tabla(['Result', 'Real Probability', 'Value', 'If it were considered equilibria'], [
          ['G (stops)', K(fracTex(p)), nc(fVal(p), 4), K('\\tfrac{1}{3}')],
          ['PG', K(fracTex(fProd(q, p))), nc(fVal(fProd(q, p)), 4), K('\\tfrac{1}{3}')],
          ['PP', K(fracTex(pPierde)), nc(fVal(pPierde), 4), K('\\tfrac{1}{3}')]
        ]);

        var out = '';
        if (v.ver === 'completo' || v.ver === 'comparar') {
          out += '<div class="mx-info"><b>Full version.</b> The sample space is ' +
            K('E = \\{GG,\\; GP,\\; PG,\\; PP\\}') + ' and player 1 wins in the first three cases:' +
            KD('P(\\text{win the 1}) = ' + fracTex(fProd(p, p)) + ' + ' + fracTex(fProd(p, q)) + ' + ' +
               fracTex(fProd(q, p)) + ' = ' + fracFull(pGana)) + '</div>' + figC + tabC;
        }
        if (v.ver === 'truncado' || v.ver === 'comparar') {
          out += '<div class="mx-info"><b>Truncated version.</b> If you stop as soon as someone wins, the ' +
            'the sample space seems ' + K('E = \\{G,\\; PG,\\; PP\\}') + 'with two favorable cases out of three. ' +
            'This is where the famous ' + K('\\tfrac{2}{3}') + '. But those three branches <b>are not ' +
            'equilibrium</b>: the first one ends earlier and takes ' + K(fracTex(p)) + ' probability.</div>' +
            figT + tabT;
        }

        out += '<div class="ap-grid2">' +
          tarjeta('Correct calculation', resultado(fracTxt(pGana), 'probability of winning player 1') +
            nota('It is the same with the two trees: in the truncated, ' +
                 K(fracTex(p) + ' + ' + fracTex(fProd(q, p)) + ' = ' + fracTex(pGana))), 'ap-card-ok') +
          tarjeta('Wrong count', resultado('2/3', 'count 2 cases among 3') +
            S.mal('Treat three branches that are not equiprobable. It\'s the mistake of counting ' +
                  '“cases” without checking that they weigh the same.'), 'ap-card-ko') +
          '</div>';

        out += '<div class="mx-info"><b>The moral, in three steps.</b>' +
          pasos([
            'Before counting, <b>define the whole experiment </b>: how many stages there are and when it stops.',
            'Do not prune branches to “save”: when truncation, the remaining leaves stop having the same weight.',
            'If in doubt, weigh: Multiply by the probabilities of each branch and sum. The result is the ' +
              'this is the same with any well-weighted tree, and that is exactly the guarantee we are looking for.'
          ]) + '</div>' +
          aviso('<b>Check the robustness.</b> Change the probability of winning a game to 60% or 1/3: the ' +
                'the correct result changes (' + fracTxt(pGana) + ' here), while the wrong count ' +
                'i would still say 2/3 in all cases. An answer that does not depend on the data usually ' +
                'it is a sign that the reasoning is wrong.');
        return out;
      });
  };

  /* ==================================================================
     20) entrenador — banco de problemas del tema con respuesta libre
     ================================================================== */

  /* Cada problema devuelve su solución como fracción exacta del núcleo,
     así la comparación con la respuesta del alumno es exacta. */
  var BANCO = [
    { e: 'An urn has 3 red balls and 5 black balls. Two balls are removed without return. ' +
         'What is the probability that they are a different color?',
      r: function () { return fSuma(fProd(frac(3, 8), frac(5, 7)), fProd(frac(5, 8), frac(3, 7))); },
      f: '\\tfrac{3}{8} \\cdot \\tfrac{5}{7} + \\tfrac{5}{8} \\cdot \\tfrac{3}{7}',
      p: 'There are two favorable paths (red-black and black-red) and they add up. No return, the denominator of ' +
         'the second stage is 7.' },
    { e: 'The same urn of 3 red and 5 black, but now with return. ' +
         'Are the two balls likely to be of different color?',
      r: function () { return fSuma(fProd(frac(3, 8), frac(5, 8)), fProd(frac(5, 8), frac(3, 8))); },
      f: '\\tfrac{3}{8} \\cdot \\tfrac{5}{8} + \\tfrac{5}{8} \\cdot \\tfrac{3}{8}',
      p: 'With return the two stages are independent: the denominator returns to 8.' },
    { e: 'In a drawer there are 4 black and 6 blue socks. You take two without looking. ' +
         'Are they likely to be the same color?',
      r: function () { return fSuma(fProd(frac(4, 10), frac(3, 9)), fProd(frac(6, 10), frac(5, 9))); },
      f: '\\tfrac{4}{10} \\cdot \\tfrac{3}{9} + \\tfrac{6}{10} \\cdot \\tfrac{5}{9}',
      p: 'Two roads: black-black and blue-blue. When you take the first one, you no longer return it.' },
    { e: 'A coin is thrown: with face a ball is extracted from an urn with 3 white and 2 black, ' +
         'and with cross of another urn with 4 white and 1 black. Chance to get white ball?',
      r: function () { return fSuma(fProd(frac(1, 2), frac(3, 5)), fProd(frac(1, 2), frac(4, 5))); },
      f: '\\tfrac{1}{2} \\cdot \\tfrac{3}{5} + \\tfrac{1}{2} \\cdot \\tfrac{4}{5}',
      p: 'The first stage chooses the urn and the second takes out the ball. Add the two paths that end in white.' },
    { e: 'Two ballot boxes: the first with 2 white and 12 black, the second with 3 white and 10 black. ' +
         'A random one is chosen with a coin and a ball is drawn. Is it likely to be black?',
      r: function () { return fSuma(fProd(frac(1, 2), frac(12, 14)), fProd(frac(1, 2), frac(10, 13))); },
      f: '\\tfrac{1}{2} \\cdot \\tfrac{12}{14} + \\tfrac{1}{2} \\cdot \\tfrac{10}{13}',
      p: 'Beware of totals: 14 balls in the first urn and 13 in the second.' },
    { e: 'From a Spanish deck of 40 cards, two cards are drawn without replacement. ' +
         'Likelihood that the two are figures (there are 12 figures)?',
      r: function () { return fProd(frac(12, 40), frac(11, 39)); },
      f: '\\tfrac{12}{40} \\cdot \\tfrac{11}{39}',
      p: 'By not returning the first figure, there are 11 figures among 39 cards.' },
    { e: 'Same deck of 40 cards, but returning the first card and shuffling. ' +
         'Chance that the two drawn cards are figures?',
      r: function () { return fProd(frac(12, 40), frac(12, 40)); },
      f: '\\tfrac{12}{40} \\cdot \\tfrac{12}{40}',
      p: 'With return the deck is complete again: the two stages are identical and independent.' },
    { e: 'From a deck of 40 cards, two cards are drawn without replacement. The probability that the first ' +
         'is it an ace and the second one gold?',
      r: function () {
        return fSuma(fProd(frac(1, 40), frac(9, 39)), fProd(frac(3, 40), frac(10, 39)));
      },
      f: '\\tfrac{1}{40} \\cdot \\tfrac{9}{39} + \\tfrac{3}{40} \\cdot \\tfrac{10}{39}',
      p: 'Separate according to whether the ace was the ace of golds (1 card) or not (3 cards): the remaining golds change.' },
    { e: 'An urn has 2 white balls and 2 blue balls. Two balls are removed without return. ' +
         'Are they both likely to be white?',
      r: function () { return fProd(frac(2, 4), frac(1, 3)); },
      f: '\\tfrac{2}{4} \\cdot \\tfrac{1}{3}',
      p: 'After taking out a white, only one white remains between 3 balls.' },
    { e: 'Urn with 3 red and 3 blue balls. Three balls are removed without return. ' +
         'Chances that all three are the same color?',
      r: function () {
        var t = fProd(fProd(frac(3, 6), frac(2, 5)), frac(1, 4));
        return fSuma(t, t);
      },
      f: '2 \\cdot \\tfrac{3}{6} \\cdot \\tfrac{2}{5} \\cdot \\tfrac{1}{4}',
      p: 'Two complete paths: red-red-red and blue-blue-blue, and each multiply three fractions.' },
    { e: 'A dice is thrown and then a coin. Chance to get even and face number?',
      r: function () { return fProd(frac(3, 6), frac(1, 2)); },
      f: '\\tfrac{3}{6} \\cdot \\tfrac{1}{2}',
      p: 'The two stages are independent: they multiply along the way.' },
    { e: 'The last figure of the winning number of the lottery is observed. Let be A = "the figure is a multiple of 3" ' +
         '(includes 0) and B = ‘the figure is greater than 7’. How much is P(A union B) worth?',
      r: function () { return fResta(fSuma(frac(4, 10), frac(2, 10)), frac(1, 10)); },
      f: 'P(A) + P(B) - P(A \\cap B) = \\tfrac{4}{10} + \\tfrac{2}{10} - \\tfrac{1}{10}',
      p: 'A = {0, 3, 6, 9} y B = {8, 9}. The 9 is in both, so you have to subtract it once.' },
    { e: 'A dice is thrown. Let A =  ‘exit pair’ and B =  ‘exit greater than 4’. ' +
         'How much is P((A union B) complementary worth?',
      r: function () { return frac(2, 6); },
      f: 'P\\big((A \\cup B)\\,\\!\'\\big) = 1 - P(A \\cup B) = 1 - \\tfrac{4}{6}',
      p: 'A = {2, 4, 6} y B = {5, 6}, luego A unión B = {2, 4, 5, 6}. Outside are 1 and 3.' },
    { e: 'Two players need a win and agree to play at most two games, with the same ' +
         'force them both. Chances of winning the first?',
      r: function () { return fSuma(frac(1, 2), fProd(frac(1, 2), frac(1, 2))); },
      f: '\\tfrac{1}{2} + \\tfrac{1}{2} \\cdot \\tfrac{1}{2}',
      p: 'Win the first game, or lose the first and win the second. It is not 2/3: the three branches of the ' +
         'a truncated tree is not equivalent.' }
  ];

  R.entrenador = function (n) {
    var orden = BANCO.map(function (_, i) { return i; });
    var pos = 0, aciertos = 0, intentos = 0, resuelto = false, ultima = '';
    n.classList.add('applet');

    function baraja() {
      for (var i = orden.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = orden[i]; orden[i] = orden[j]; orden[j] = t;
      }
    }
    baraja();

    function marcador() {
      return '<span class="ap-kv">Hits: <b>' + aciertos + '</b> of <b>' + intentos + '</b></span>' +
             '<span class="ap-kv">Problem <b>' + (pos + 1) + '</b> of <b>' + BANCO.length + '</b></span>';
    }

    function pinta() {
      var c = BANCO[orden[pos]];
      n.innerHTML =
        '<h4 class="mx-title">Applet · Probability Problem Trainer</h4>' +
        '<div class="mx-instr">' + BANCO.length + ' problems, in random order. ' +
        'Write your result as <b>fraction</b>, as <b>decimal with comma</b> or as <b>percentage</b>: ' +
        '<code>15/28</code>, <code>0,5357</code>, <code>53,57%</code>. Any fraction is allowed ' +
        'this is equivalent, so there is no need to simplify. If you are wrong you will see the correct formula and the clue.</div>' +
        '<div class="ap-kvs">' + marcador() + '</div>' +
        '<div class="ap-enun">' + esc(c.e) + '</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>Your answer (fraction, decimal or percentage)</span>' +
            '<input class="mx-in" type="text" id="entResp" value="' + esc(ultima) + '"></label>' +
        '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="comp">Check</button>' +
          '<button type="button" class="ap-chip" data-a="pista">See the track</button>' +
          '<button type="button" class="ap-chip" data-a="sig">Next problem</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';

      var out = n.querySelector('.mx-out');
      var inp = n.querySelector('#entResp');
      out.innerHTML = '<div class="mx-info">Draw the tree in your notebook, calculate y write the result above.</div>';

      n.querySelector('[data-a="comp"]').addEventListener('click', function () {
        var correcto = c.r();
        var dada;
        try {
          dada = leeProb(inp.value, 'Your answer');
        } catch (err) {
          out.innerHTML = '<div class="mx-bad ap-err">' + esc(err.message) +
            ' Write a probability between 0 and 1, for example 15/28, 0.5357 or 53.57%.</div>';
          return;
        }
        /* Se acepta la fracción exacta o un decimal redondeado a 4 cifras */
        var ok = fIgual(dada, correcto) || Math.abs(fVal(dada) - fVal(correcto)) < 5e-5;
        if (!resuelto) { intentos++; if (ok) aciertos++; resuelto = true; }
        ultima = String(inp.value);
        out.innerHTML = S.texifica(
          '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' +
            (ok ? 'Right.' : 'That\'s not right.') + '</div>' +
          '<div class="mx-info"><b>How it is calculated:</b>' + KD(c.f + ' = ' + fracFull(correcto)) + '</div>' +
          '<div class="mx-info"><b>The key:</b> ' + c.p + '</div>' +
          (ok ? ''
              : '<div class="mx-info">Your answer is worth ' + nc(fVal(dada), 4) + ' and the correct one is ' +
                fracTxt(correcto) + ' = ' + nc(fVal(correcto), 4) + '. ' +
                'Review if you have multiplied along the path and added between paths.</div>'));
        S.tex(out);
        var kv = n.querySelector('.ap-kvs');
        if (kv) kv.innerHTML = marcador();
      });

      n.querySelector('[data-a="pista"]').addEventListener('click', function () {
        out.innerHTML = S.texifica('<div class="mx-info"><b>Hint:</b> ' + c.p + '</div>');
        S.tex(out);
      });

      n.querySelector('[data-a="sig"]').addEventListener('click', function () {
        pos = (pos + 1) % BANCO.length;
        if (pos === 0) baraja();
        resuelto = false; ultima = ''; pinta();
      });

      inp.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); n.querySelector('[data-a="comp"]').click(); }
      });
    }
    pinta();
  };

  /* Módulo B cargado */
  S.extraB = true;
})();
