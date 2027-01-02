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
  if (!S) { console.error('est4-applets-b.js: falta el nucli est4-applets.js'); return; }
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
    var E = S.conjunto(txt, 24, 'L\'espai mostral E');
    if (E.length < 2)
      throw Error('L\'espai mostral necessita almenys 2 resultats. Escriu per exemple: 1 2 3 4 5 6');
    return E;
  }

  /* Suceso escrito por el alumno: tiene que ser un subconjunto de E. */
  function leeSub(txt, E, nombre) {
    var A = S.conjunto(txt, 24, nombre);
    A.forEach(function (x) {
      if (E.indexOf(x) < 0)
        throw Error('L\'element ' + x + (nombre.indexOf('el ') === 0 ? ' d' : ' de ') + nombre + ' no està en E = ' + setTxt(E, E) +
                    '. Un succés només pot contenir resultats de l\'espai mostral.');
    });
    return ordena(A, E);
  }

  /* Probabilidad por la regla de Laplace, como fracción exacta. */
  function pLap(A, E) { return frac(A.length, E.length); }

  /* Fila de tabla con un suceso: nombre, elementos, cardinal y probabilidad */
  function filaSuceso(nombreTex, A, E) {
    return [K(nombreTex), K(setTex(A, E)), String(A.length), K(fracTex(pLap(A, E)))];
  }
  var CAB_SUC = ['Succés', 'Elements', 'Casos', 'Probabilitat'];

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
      throw Error('No s\'ha pogut interpretar l\'expressió «' + expr + '». ' + e.message);
    }
    var spec = {
      n: n, pinta: regs, color: color || COL.azulClaro,
      nombres: n === 3 ? ['A', 'B', 'C'] : ['A', 'B'],
      cap: cap, label: 'Diagrama de Venn: regions de ' + expr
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
    a: 'només A', b: 'només B', ab: 'A i B alhora', out: 'ni A ni B'
  };
  var NOMBRE_REG3 = {
    a: 'només A', b: 'només B', c: 'només C',
    ab: 'A i B (sense C)', ac: 'A i C (sense B)', bc: 'B i C (sense A)',
    abc: 'els tres alhora', out: 'cap dels tres'
  };
  function nombreRegion(r, n) { return (n === 3 ? NOMBRE_REG3 : NOMBRE_REG2)[r] || r; }

  function listaRegiones(regs, n) {
    if (!regs.length) return '<b>cap regió</b>: l\'expressió dona el succés impossible $\\varnothing$';
    return regs.map(function (r) {
      return '<code>' + esc(r) + '</code> (' + nombreRegion(r, n) + ')';
    }).join(', ');
  }

  /* Instrucción de formato reutilizada en todos los applets de conjuntos */
  var FORMATO =
    'Escriu els elements separats per espais o comes; les claus són opcionals. ' +
    'Formats vàlids: <code>1 2 3 4 5 6</code>, <code>{2, 4, 6}</code>, <code>MR MV CR</code>.';
  var FORMATO_EXPR =
    'Sintaxi de les expressions: <code>u</code> per a la unió, <code>n</code> per a la intersecció, ' +
    '<code>′</code> (apòstrof) per al contrari, <code>-</code> per a la diferència, ' +
    '<code>^</code> per a la diferència simètrica i parèntesi. ' +
    'Exemples: <code>A u B</code>, <code>(A u B)′</code>, <code>A′ n B′</code>, <code>A n B′</code>.';

  /* ==================================================================
     1) union — la unión de sucesos (4.4.1)
     ================================================================== */
  R.union = function (node) {
    shell(node,
      'Unió de successos',
      'La unió $A \\cup B$ és el succés format pels resultats que hi ha <b>a $A$ o a $B$</b> ' +
      '(o en els dos): passa sempre que es verifiqui <b>almenys un</b> dels dos. ' + FORMATO + ' ' +
      'Canvia $E$, $A$ i $B$ i observa com es recol·loca el diagrama i com canvia el recompte.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Succés B', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Dau: parell o major que 3', title: 'A = parell, B = major que 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Dau: múltiple de 2 o divisor de 4', title: 'A = múltiples de 2, B = divisors de 4',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '1 2 4'; } },
          { label: 'Borsa de l\'1 al 10: parell o múltiple de 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10'; c.A.value = '2 4 6 8 10'; c.B.value = '3 6 9'; } },
          { label: 'Ruleta de 12: múltiple de 3 o de 7',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10 11 12'; c.A.value = '3 6 9 12'; c.B.value = '7'; } },
          { label: 'Successos incompatibles',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var Un = ordena(U(A, B), E);
        var In = ordena(I(A, B), E);
        var comunes = In.length;

        var fig = venn({
          n: 2, pinta: ['a', 'ab', 'b'], color: COL.azulClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Zona ombrejada: $A \\cup B$. Es pinta tot el que estigui en algun dels dos cercles.',
          label: 'Diagrama de Venn de la unió d\'A i B'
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
          ? 'Els ' + comunes + ' element' + (comunes === 1 ? '' : 's') + ' comuns ' +
            K(setTex(In, E)) + ' apareixen en $A$ i en $B$, però en la unió <b>s\'escriuen una sola vegada</b>. ' +
            'Per això cal restar ' + K('|A \\cap B|') + ': si no, es comptarien dues vegades.'
          : 'Aquí ' + K('A \\cap B = \\varnothing') + ': els successos són <b>incompatibles</b> i no hi ha res a restar, ' +
            'així que ' + K('|A \\cup B| = |A| + |B|') + '.';

        return fig +
          tab +
          resultado(setTxt(Un, E), 'A ∪ B, és a dir, «ocorre A o passa B (o els dos)»') +
          '<div class="mx-info"><b>Definició formal.</b> ' +
          KD('A \\cup B = \\{\\, x \\in E : x \\in A \\;\\lor\\; x \\in B \\,\\}') +
          'Es llegeix: «el conjunt dels elements $x$ de $E$ tals que $x$ pertany a $A$ <b>o</b> $x$ pertany a $B$».</div>' +
          '<div class="mx-info"><b>Recompte.</b> ' + recuento + repes + '</div>' +
          nota('<b>Probabilitat.</b> Si els ' + E.length + ' resultats de $E$ són equiprobables, ' +
               K('P(A \\cup B) = ' + fracFull(pLap(Un, E))) + '.') +
          aviso('<b>El parany de la «o».</b> En matemàtiques la «o» és <b>inclusiva</b>: ' +
                '«que sigui parell o major que 3» inclou el 4 i el 6, que compleixen les dues coses alhora. ' +
                'Si l\'enunciat volgués dir «una cosa o una altra, però no les dues», estaria parlant de la ' +
                'diferència simètrica $A \\,\\triangle\\, B$.');
      });
  };

  /* ==================================================================
     2) oExclusivo — la pareja ∨ / ∧ y el «o» inclusivo (4.4.1.1)
     ================================================================== */
  R.oExclusivo = function (node) {
    shell(node,
      'La parella ∨ / ∧ i la «o» inclusiva',
      'Dos connectors lògics que sempre van junts: $\\lor$ («o», disjunció) defineix la <b>unió</b> i ' +
      '$\\land$ («i», conjunció) defineix la <b>intersecció</b>. ' +
      'Tria un resultat concret de l\'espai mostral i comprova la fila a la taula de veritat. ' +
      'Escriu el resultat tal com apareix a $E$, per exemple <code>4</code>. ' + FORMATO,
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A (proposició p)', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Succés B (proposició q)', type: 'text', value: '4 5 6' },
        { id: 'x', label: 'Resultat que examines', type: 'text', value: '4' },
        { id: 'con', label: 'Connector', type: 'select', value: 'o', options: [
          { value: 'o',  label: 'p \u2228 q  ·  «o» inclusiva  ·  A \u222A B' },
          { value: 'y',  label: 'p \u2227 q  ·  «i»  ·  A \u2229 B' },
          { value: 'ox', label: 'o exclusiva  ·  «o un o l\'altre, però no tots dos»  ·  A △ B' }
        ] },
        { type: 'presets', list: [
          { label: 'Idiomes: anglès o francès',
            apply: function (c) {
              c.E.value = 'Ana Bruno Clara David Elena Hugo';
              c.A.value = 'Ana Bruno Clara'; c.B.value = 'Clara David';
              c.x.value = 'Clara';
            } },
          { label: 'Fila V-V del dau', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '4'; } },
          { label: 'Fila V-F del dau', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '2'; } },
          { label: 'Fila F-V del dau', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '5'; } },
          { label: 'Fila F-F del dau', apply: function (c) {
              c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; c.x.value = '1'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var x = String(v.x || '').trim().replace(/[{},;]/g, '');
        if (!x) throw Error('Escriu el resultat que vols examinar, per exemple 4.');
        if (E.indexOf(x) < 0)
          throw Error('El resultat ' + x + ' no està en E = ' + setTxt(E, E) + '. Escriu un dels resultats de E.');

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
        var tv = tabla(['p', 'q', 'p \u2228 q', 'p \u2227 q', 'o exclusiva'], filas);

        var fig = vennExpr(conj, E, A, B, null,
          'Zona ombrejada: ' + K(conjTex) + '. El resultat ' + esc(x) + ' ' +
          (pertenece ? 'cau dins' : 'queda fora') + ' de la zona.');

        var estado =
          '<div class="ap-toggles">' +
          '<span class="ap-tog ' + (p ? 'ap-onA' : '') + '">p: ' + esc(x) + ' \u2208 A \u2192 ' + (p ? 'V' : 'F') + '</span>' +
          '<span class="ap-tog ' + (q ? 'ap-onB' : '') + '">q: ' + esc(x) + ' \u2208 B \u2192 ' + (q ? 'V' : 'F') + '</span>' +
          '<span class="ap-tog ' + (pertenece ? 'ap-onAB' : '') + '">' + esc(x) + ' \u2208 ' +
            { o: 'A \u222A B', y: 'A \u2229 B', ox: 'A \u25B3 B' }[v.con] + ' \u2192 ' + (pertenece ? 'V' : 'F') + '</span>' +
          '</div>';

        var moraleja = v.con === 'o'
          ? 'L\'única fila en la qual $p \\lor q$ és <b>falsa</b> és l\'última: fallen les dues condicions. ' +
            'Traduït a conjunts, els únics elements que queden fora de $A \\cup B$ són els que no estan ' +
            'ni en $A$ ni en $B$, és a dir $\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}$: ' +
            'la primera llei de De Morgan surt de llegir aquesta fila.'
          : v.con === 'y'
            ? 'L\'única fila en la qual $p \\land q$ és <b>veritable</b> és la primera: calen les dues coses. ' +
              'Per això la intersecció pot quedar buida amb facilitat.'
            : 'La «o exclusiva» és vertadera en les files segona i tercera, i <b>falsa quan es compleixen les dues</b>. ' +
              'És el «cafè o te» del llenguatge col·loquial, que en conjunts és la diferència simètrica ' +
              '$A \\,\\triangle\\, B = (A \\cup B) - (A \\cap B)$.';

        return estado + tv + fig +
          '<div class="mx-info"><b>El que diu la fila ressaltada.</b> Per al resultat ' + esc(x) + ': ' +
          K(conjLog) + ' es <b>' + (pertenece ? 'cert' : 'fals') + '</b>, i per això ' +
          K(esc(x) + (pertenece ? ' \\in ' : ' \\notin ') + conjTex) + '.</div>' +
          tabla(['Símbol', 'Nom', 'Es llegeix', 'Operació'], [
            ['\u2228', 'Disjunció', '«o»', K('A \\cup B')],
            ['\u2227', 'Conjunció', '«i»', K('A \\cap B')]
          ]) +
          nota('<b>Truc per no confondre\'ls.</b> El símbol $\\land$ té la forma de la <b>A</b> de «Ambdós» ' +
               'i s\'assembla a la $\\cap$ de la intersecció; $\\lor$ és el seu reflex i es correspon amb la ' +
               '$\\cup$ de la unió. La forma del símbol lògic imita la del símbol de conjunts.') +
          '<div class="mx-info"><b>Moralitat.</b> ' + moraleja + '</div>' +
          aviso('En matemàtiques, excepte avís explícit, la «o» és <b>sempre inclusiva</b>. ' +
                '«Que estudiï anglès o francès» inclou els qui estudien els dos idiomes.');
      });
  };

  /* ==================================================================
     3) interseccion — la intersección de sucesos (4.4.2)
     ================================================================== */
  R.interseccion = function (node) {
    shell(node,
      'Intersecció de successos',
      'La intersecció $A \\cap B$ és el succés format pels resultats que hi ha <b>al mateix temps</b> ' +
      'en $A$ i en $B$: només es verifica si ocorren <b>els dos</b>. Pot quedar-se buida. ' + FORMATO,
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Succés B', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Dau: parell i major que 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Dau: múltiple de 2 i divisor de 4',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '1 2 4'; } },
          { label: 'Ruleta de 12: divisor de 6 i de 8',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10 11 12'; c.A.value = '1 2 3 6'; c.B.value = '1 2 4 8'; } },
          { label: 'Fruites: vermella i poma',
            apply: function (c) { c.E.value = 'MR MV CR PV PA PL'; c.A.value = 'MR CR'; c.B.value = 'MR MV'; } },
          { label: 'Intersecció buida',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var In = ordena(I(A, B), E);
        var Un = ordena(U(A, B), E);

        var fig = venn({
          n: 2, pinta: ['ab'], color: COL.verdeClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Zona ombrejada: $A \\cap B$, <b>només</b> la part comuna dels dos cercles.',
          label: 'Diagrama de Venn de la intersecció d\'A i B'
        });

        var vacia = In.length === 0;

        var tab = tabla(CAB_SUC, [
          filaSuceso('A', A, E),
          filaSuceso('B', B, E),
          { celdas: filaSuceso('A \\cap B', In, E), clase: 'ap-hi' },
          filaSuceso('A \\cup B', Un, E)
        ]);

        var barajaEj =
          '<div class="mx-info"><b>Exemple clàssic de la baralla espanyola.</b> De 40 cartes s\'extreu una i es prenen ' +
          '$A$ = «treure una figura» i $B$ = «treure copes». Hi ha $3 \\cdot 4 = 12$ figures (sota, cavall i rei de ' +
          'cada pal) i 10 copes, i les figures de copes són 3. Llavors ' +
          KD('|A \\cap B| = 3 \\qquad |A \\cup B| = 12 + 10 - 3 = 19') +
          'En paraules: $A \\cap B$ és «treure una figura de copes» i $A \\cup B$ és «treure una figura o una copa», ' +
          'que són 19 de les 40 cartes, és a dir ' + K('P(A \\cup B) = ' + fracFull(frac(19, 40))) + '.</div>';

        return fig + tab +
          resultado(setTxt(In, E), 'A ∩ B, és a dir, «ocorren A i B alhora»') +
          '<div class="mx-info"><b>Definició formal.</b> ' +
          KD('A \\cap B = \\{\\, x \\in E : x \\in A \\;\\land\\; x \\in B \\,\\}') + '</div>' +
          (vacia
            ? bien('Aquí ' + K('A \\cap B = \\varnothing') + ': els successos són <b>incompatibles</b> ' +
                   insignia('incompatibles', 'avi') + '. No poden ocórrer alhora, i això no diu res sobre la seva ' +
                   'grandària: {1, 3, 5} i {2, 4, 6} són grans i disjunts.')
            : nota('Els successos són <b>compatibles</b> ' + insignia('compatibles', 'si') + ': comparteixen ' +
                   In.length + ' resultat' + (In.length === 1 ? '' : 's') + ', i per Laplace ' +
                   K('P(A \\cap B) = ' + fracFull(pLap(In, E))) + '.')) +
          barajaEj +
          aviso('<b>No confonguis.</b> «Par <b>i</b> major que 3» és la intersecció {4, 6}; ' +
                '«parell <b>o</b> major que 3» és la unió {2, 4, 5, 6}. Una paraula de l\'enunciat canvia per ' +
                'complet el conjunt i la probabilitat.');
      });
  };

  /* ==================================================================
     4) contrario — el suceso contrario como operación unaria (4.4.3.1)
     ================================================================== */
  R.contrario = function (node) {
    shell(node,
      'El succés contrari com a operació',
      'El contrari $\\overline{A} = E - A$ reuneix tots els resultats de $E$ que <b>no</b> són a $A$. ' +
      'És una operació <b>unària</b>: a diferència de la unió o la intersecció, només necessita un succés. ' +
      FORMATO + ' Marca la casella per a veure el contrari del contrari.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '2 4 6' },
        { id: 'doble', label: 'Mostra el contrari del contrari', type: 'check', value: false },
        { type: 'presets', list: [
          { label: 'Dau: parell / senar',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; } },
          { label: 'Urna de 8: major que 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8'; c.A.value = '4 5 6 7 8'; } },
          { label: 'Loteria: última xifra 0-3',
            apply: function (c) { c.E.value = '0 1 2 3 4 5 6 7 8 9'; c.A.value = '0 1 2 3'; } },
          { label: 'Succés segur: A = E',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 4 5 6'; } },
          { label: 'Succés impossible: A buit',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = ''; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var noA = ordena(Co(E, A), E);
        var doble = ordena(Co(E, noA), E);
        var pA = pLap(A, E), pNoA = pLap(noA, E);

        var fig = venn({
          n: 2, pinta: ['b', 'out'], color: COL.naranjaClaro,
          A: A, B: [], E: E.length <= 12 ? E : null,
          nombres: ['A', ''],
          cap: 'Zona ombrejada: $\\overline{A}$, tot $E$ excepte $A$.',
          label: 'Diagrama de Venn del succés contrari d\'A'
        });

        var tab = tabla(CAB_SUC, [
          filaSuceso('A', A, E),
          { celdas: filaSuceso('\\overline{A}', noA, E), clase: 'ap-hi' },
          filaSuceso('A \\cap \\overline{A}', ordena(I(A, noA), E), E),
          filaSuceso('A \\cup \\overline{A}', ordena(U(A, noA), E), E)
        ]);

        var comp =
          pasos([
            'Part de $E$ = ' + K(setTex(E, E)) + ' i de $A$ = ' + K(setTex(A, E)) + '.',
            'Ratllo de $E$ els elements de $A$ i em quedo amb la resta: $\\overline{A}$ = ' + K(setTex(noA, E)) + '.',
            'Comproveu que no se solapen: ' + K('A \\cap \\overline{A} = \\varnothing') + ' ' +
              insignia(igual(I(A, noA), []) ? 'correcte' : 'falla', igual(I(A, noA), []) ? 'si' : 'no') + '.',
            'Comproveu que entre els dos omplen $E$: ' + K('A \\cup \\overline{A} = E') + ' ' +
              insignia(igual(U(A, noA), E) ? 'correcte' : 'falla', igual(U(A, noA), E) ? 'si' : 'no') + '.',
            'I per tant ' + K('P(\\overline{A}) = 1 - P(A) = 1 - ' + fracTex(pA) + ' = ' + fracTex(pNoA)) + '.'
          ]);

        var extraDoble = v.doble
          ? venn({
              n: 2, pinta: ['a', 'ab'], color: COL.azulClaro,
              A: A, B: [], E: E.length <= 12 ? E : null, nombres: ['A', ''],
              cap: 'Zona ombrejada: $\\overline{\\overline{A}}$, que torna a ser exactament $A$.',
              label: 'Diagrama de Venn del contrari del contrari'
            }) +
            (igual(doble, A)
              ? bien('<b>Contrari del contrari.</b> ' + K('\\overline{\\overline{A}} = ' + setTex(doble, E) + ' = A') +
                     ' ✓ Negar dues vegades retorna el punt de partida.')
              : '')
          : '';

        return fig + tab +
          resultado(setTxt(noA, E), '« no ocorre A »') +
          '<div class="mx-info"><b>Definició.</b> ' + KD('\\overline{A} = E - A') +
          'Si en llançar un dau $A = \\{2, 4, 6\\}$ és «obtenir parell», llavors $\\overline{A} = \\{1, 3, 5\\}$ ' +
          'és «obtenir senar».</div>' +
          '<div class="mx-info"><b>Comprovació pas a pas.</b>' + comp + '</div>' +
          extraDoble +
          nota('<b>Per a què serveix en probabilitat.</b> Moltes vegades és molt més curt explicar el que <b>no</b> passa. ' +
               'Davant d\'un «almenys un», calcula la probabilitat de «cap» i resta a 1: ' +
               K('P(\\text{almenys un}) = 1 - P(\\text{cap})') + '.');
      });
  };

  /* ==================================================================
     5) diferencia — la diferencia de sucesos (4.4.3.2)
     ================================================================== */
  R.diferencia = function (node) {
    shell(node,
      'Diferència de successos',
      'La diferència $A - B$ està formada pels elements de $A$ que <b>no</b> són a $B$: ' +
      '«Ocorre $A$ però no $B$». La identitat més útil de l\'apartat és $A - B = A \\cap \\overline{B}$, ' +
      'perquè redueix l\'operació nova a dues que ja coneixes. ' + FORMATO,
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '2 4 5 6' },
        { id: 'B', label: 'Succés B', type: 'text', value: '1 3 4' },
        { type: 'presets', list: [
          { label: 'Bateria del dau: A - B',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 5 6'; c.B.value = '1 3 4'; } },
          { label: 'A - C amb C dins de A',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 5 6'; c.B.value = '2 4'; } },
          { label: 'C - A amb C inclòs: surt buit',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4'; c.B.value = '2 4 5 6'; } },
          { label: 'B - D de la bateria',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 4'; c.B.value = '1 5 6'; } },
          { label: 'Successos disjunts: A - B = A',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var AmB = ordena(D(A, B), E);
        var BmA = ordena(D(B, A), E);
        var viaInt = ordena(I(A, Co(E, B)), E);

        var figAB = venn({
          n: 2, pinta: ['a'], color: COL.azulClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Zona ombrejada: $A - B$, la part de $A$ que no trepitja $B$.',
          label: 'Diagrama de Venn de la diferència A menys B'
        });
        var figBA = venn({
          n: 2, pinta: ['b'], color: COL.rojoClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Zona ombrejada: $B - A$. <b>No és la mateixa zona</b>: la diferència no és commutativa.',
          label: 'Diagrama de Venn de la diferència B menys A'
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
          '<div class="mx-info"><b>Definició.</b> ' +
          KD('A - B = \\{\\, x \\in E : x \\in A \\;\\land\\; x \\notin B \\,\\} = A \\cap \\overline{B}') +
          'Per a calcular-la s\'escriuen tots els elements de $A$ i es treuen els que, a més, estan en $B$.</div>' +
          bien('<b>La identitat clau.</b> ' + K('A - B = ' + setTex(AmB, E)) + ' i ' +
               K('A \\cap \\overline{B} = ' + setTex(viaInt, E)) + '. ' +
               (igual(AmB, viaInt) ? 'Coincideixen ✓ ' : '') +
               'En l\'exercici treballarem sempre amb $A \\cap \\overline{B}$: tot es redueix a unions, ' +
               'interseccions i contraris, que són les operacions les probabilitats de les quals sabrem calcular.') +
          '<div class="ap-grid2">' +
            tarjeta('A - B', resultado(setTxt(AmB, E), K('P = ' + fracTex(pLap(AmB, E)))), '') +
            tarjeta('B - A', resultado(setTxt(BmA, E), K('P = ' + fracTex(pLap(BmA, E)))), '') +
          '</div>' +
          (conmuta
            ? nota('En aquest cas les dues diferències coincideixen. Això només pot passar si ' + K('A = B') +
                   ', i llavors ambdues són $\\varnothing$: és l\'única situació en què $A - B = B - A$.')
            : aviso('<b>La diferència no és commutativa.</b> ' + K('A - B \\ne B - A') + '. ' +
                    'La unió i la intersecció són simètriques en la seva definició («$x$ està en l\'un o l\'altre»), ' +
                    'però en la diferència els papers són diferents: un aporta els elements i l\'altre els treu.')) +
          (incl
            ? bien('A més ' + K('A \\subset B') + ' i per això ' + K('A - B = \\varnothing') + '. ' +
                   'En general ' + K('C \\subset A \\iff C - A = \\varnothing') + '.')
            : '') +
          (incompatibles(A, B)
            ? nota('Els successos són incompatibles, i restar un conjunt disjunt no treu res: ' +
                   K('A \\cap B = \\varnothing \\Rightarrow A - B = A') + '.')
            : '');
      });
  };

  /* ==================================================================
     6) simetrica — la diferencia simétrica, el «o» exclusivo (4.4.3.3)
     ================================================================== */
  R.simetrica = function (node) {
    shell(node,
      'Diferència simètrica: la «o» exclusiva',
      'Quan diem «o cafè o te» volem dir <b>un o l\'altre, però no tots dos</b>. ' +
      'Aquesta és la «o» exclusiva, i en conjunts es diu diferència simètrica: ' +
      '$A \\,\\triangle\\, B = (A - B) \\cup (B - A) = (A \\cup B) - (A \\cap B)$. ' + FORMATO + ' ' +
      'Tria en el desplegable per quin dels dos camins vols veure-la construïda.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Succés B', type: 'text', value: '4 5 6' },
        { id: 'via', label: 'Camí de construcció', type: 'select', value: 'restas', options: [
          { value: 'restas', label: '(A - B) ∪ (B - A): ajunto els dos trossos exclusius' },
          { value: 'union',  label: '(A ∪ B) - (A ∩ B): a la unió li trec la part comuna' }
        ] },
        { type: 'presets', list: [
          { label: 'Cafè o te',
            apply: function (c) {
              c.E.value = 'Ana Bruno Clara David Elena';
              c.A.value = 'Ana Bruno Clara'; c.B.value = 'Clara David';
            } },
          { label: 'Dau: parell o major que 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Sense part comuna: coincideix amb la unió',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3'; c.B.value = '2 4'; } },
          { label: 'A = B: surt el succés impossible',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var Sim = ordena(SD(A, B), E);
        var AmB = ordena(D(A, B), E), BmA = ordena(D(B, A), E);
        var Un = ordena(U(A, B), E), In = ordena(I(A, B), E);

        var fig = venn({
          n: 2, pinta: ['a', 'b'],
          color: { a: COL.azulClaro, b: COL.rojoClaro },
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Zona ombrejada: $A \\,\\triangle\\, B$. La part comuna <b>queda en blanc</b>: això és el que ' +
               'distingeix la «o» exclusiva de la «o» inclusiva.',
          label: 'Diagrama de Venn de la diferència simètrica'
        });

        var cuenta = v.via === 'restas'
          ? pasos([
              'Calculo $A - B$ = ' + K(setTex(AmB, E)) + ': el que ocorre només en $A$.',
              'Calculo $B - A$ = ' + K(setTex(BmA, E)) + ': el que ocorre només en $B$.',
              'Uneixo els dos trossos, que són incompatibles entre si: ' +
                K('A \\,\\triangle\\, B = ' + setTex(Sim, E)) + '.',
              'En ser incompatibles, els cardinals se sumen sense restar res: ' +
                K('|A \\,\\triangle\\, B| = ' + AmB.length + ' + ' + BmA.length + ' = ' + Sim.length) + '.'
            ])
          : pasos([
              'Calculo $A \\cup B$ = ' + K(setTex(Un, E)) + ': tot el que ocorre en algun dels dos.',
              'Calculo $A \\cap B$ = ' + K(setTex(In, E)) + ': el que ocorre en els dos alhora.',
              'Li trec a la unió la part comuna: ' + K('A \\,\\triangle\\, B = ' + setTex(Sim, E)) + '.',
              'En cardinals: ' + K('|A \\,\\triangle\\, B| = ' + Un.length + ' - ' + In.length + ' = ' + Sim.length) + '.'
            ]);

        return fig +
          tabla(CAB_SUC, [
            filaSuceso('A - B', AmB, E),
            filaSuceso('B - A', BmA, E),
            filaSuceso('A \\cup B', Un, E),
            filaSuceso('A \\cap B', In, E),
            { celdas: filaSuceso('A \\,\\triangle\\, B', Sim, E), clase: 'ap-hi' }
          ]) +
          resultado(setTxt(Sim, E), '«ocorre exactament un dels dos»') +
          '<div class="mx-info"><b>Construcció elegida.</b>' + cuenta + '</div>' +
          bien('Els dos camins porten al mateix conjunt: ' +
               K('(A - B) \\cup (B - A) = (A \\cup B) - (A \\cap B) = ' + setTex(Sim, E)) + ' \u2713') +
          '<div class="ap-trad">' +
            '<span class="ap-nat">«o cafè o te»</span><span class="ap-flecha">→</span>' +
            '<span class="ap-mat">' + K('A \\,\\triangle\\, B') + '</span>' +
          '</div>' +
          nota('<b>Probabilitat.</b> ' + K('P(A \\,\\triangle\\, B) = ' + fracFull(pLap(Sim, E))) + ', enfront de ' +
               K('P(A \\cup B) = ' + fracTex(pLap(Un, E))) + '. La diferència entre les dues és exactament ' +
               K('P(A \\cap B) = ' + fracTex(pLap(In, E))) + '.') +
          aviso('<b>Compte als exàmens.</b> «Ocorre $A$ o $B$» és la unió, i inclou que ocorrin els dos. ' +
                'Només quan l\'enunciat diu «exactament un», «un però no l\'altre» o «o... o...» amb ' +
                'intenció excloent cal usar $A \\,\\triangle\\, B = (A \\cap \\overline{B}) \\cup (\\overline{A} \\cap B)$.');
      });
  };

  /* ==================================================================
     7) vennLab — laboratorio de expresiones sobre el diagrama de Venn
     ================================================================== */
  R.vennLab = function (node) {
    shell(node,
      'Laboratori de Venn: escriu tu l\'expressió',
      'Escriu <b>qualsevol</b> expressió de successos i l\'applet acoloreix les regions que li corresponen, ' +
      'calcula els elements i et mostra la comprovació pas a pas. ' + FORMATO_EXPR + ' ' +
      'Amb dos successos les regions atòmiques són <code>a</code> (només A), <code>b</code> (només B), ' +
      '<code>ab</code> (els dos) i <code>out</code> (cap).',
      [
        { id: 'n', label: 'Nombre de successos', type: 'select', value: '2', options: [
          { value: '2', label: '2 successos: A i B' },
          { value: '3', label: '3 successos: A, B i C' }
        ] },
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '1 2 3' },
        { id: 'B', label: 'Succés B', type: 'text', value: '1 3 5' },
        { id: 'C', label: 'Succés C (només si tries 3 successos)', type: 'text', value: '2 4 6' },
        { id: 'ex', label: 'Expressió', type: 'text', value: '(A u B)\u2032',
          placeholder: '(A u B)\u2032   ·   A\u2032 n B\u2032   ·   A n B\u2032' },
        { type: 'presets', list: [
          { label: 'A u B', apply: function (c) { c.n.value = '2'; c.ex.value = 'A u B'; } },
          { label: 'A n B', apply: function (c) { c.n.value = '2'; c.ex.value = 'A n B'; } },
          { label: '(A u B)\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = '(A u B)\u2032'; } },
          { label: 'A\u2032 n B\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = 'A\u2032 n B\u2032'; } },
          { label: '(A n B)\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = '(A n B)\u2032'; } },
          { label: 'A\u2032 u B\u2032', apply: function (c) { c.n.value = '2'; c.ex.value = 'A\u2032 u B\u2032'; } },
          { label: 'A n B′ (A però no B)', apply: function (c) { c.n.value = '2'; c.ex.value = 'A n B\u2032'; } },
          { label: 'A ^ B (exactament un)', apply: function (c) { c.n.value = '2'; c.ex.value = 'A ^ B'; } },
          { label: 'A n (B u C)', apply: function (c) { c.n.value = '3'; c.ex.value = 'A n (B u C)'; } },
          { label: '(A n B) u (A n C)', apply: function (c) { c.n.value = '3'; c.ex.value = '(A n B) u (A n C)'; } }
        ] }
      ],
      function (v) {
        var n = v.n === '3' ? 3 : 2;
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var C = n === 3 ? leeSub(v.C, E, 'el succés C') : null;
        var ex = String(v.ex || '').trim();
        if (!ex) throw Error('Escriu una expressió. Per exemple: (A u B)′');

        if (n === 2 && /C/.test(ex)) throw Error('L’expressió usa el succés C: tria «3 successos: A, B i C».');
        var sets = n === 3 ? { A: A, B: B, C: C } : { A: A, B: B };
        var res, regs;
        try { res = ordena(evalua(ex, sets, E), E); }
        catch (e) { throw Error('En l\'expressió «' + ex + '»: ' + e.message); }
        try { regs = regiones(ex, n); }
        catch (e) { throw Error('En l\'expressió «' + ex + '»: ' + e.message); }

        var spec = {
          n: n, pinta: regs, color: COL.moradoClaro,
          nombres: n === 3 ? ['A', 'B', 'C'] : ['A', 'B'],
          cap: 'Zona ombrejada: ' + esc(ex) + '. S\'acoloreixen ' + regs.length +
               ' de les ' + (n === 3 ? 8 : 4) + ' regions atòmiques.',
          label: 'Diagrama de Venn de l\'expressió ' + ex
        };
        if (E.length <= 12) { spec.E = E; spec.A = A; spec.B = B; if (C) spec.C = C; }
        var fig = venn(spec);

        /* comprobación elemento a elemento */
        var filas = E.map(function (x) {
          var celdas = [esc(x), A.indexOf(x) >= 0 ? 'sí' : 'no', B.indexOf(x) >= 0 ? 'sí' : 'no'];
          if (C) celdas.push(C.indexOf(x) >= 0 ? 'sí' : 'no');
          var dentro = res.indexOf(x) >= 0;
          celdas.push(dentro ? 'sí' : 'no');
          return { celdas: celdas, clase: dentro ? 'ap-hi' : '' };
        });
        var cab = ['Resultat', 'en A?', 'en B?'];
        if (C) cab.push('en C?');
        cab.push('en l\'expressió?');

        var tab = E.length <= 14 ? tabla(cab, filas) : '';

        var listaSets = [filaSuceso('A', A, E), filaSuceso('B', B, E)];
        if (C) listaSets.push(filaSuceso('C', C, E));
        listaSets.push({ celdas: [esc(ex), K(setTex(res, E)), String(res.length), K(fracTex(pLap(res, E)))],
                         clase: 'ap-hi' });

        return fig +
          tabla(CAB_SUC, listaSets) +
          resultado(setTxt(res, E), esc(ex)) +
          '<div class="mx-info"><b>Comprovació pas a pas.</b>' +
          pasos([
            'Tradueixo l\'expressió a regions del diagrama: ' + listaRegiones(regs, n) + '.',
            'Acoloreixo aquestes regions i només aquestes.',
            'Recullo els elements que cauen dins: ' + K(setTex(res, E)) + ', en total ' + res.length +
              ' de ' + E.length + '.',
            'Per la regla de Laplace, ' + K('P = ' + fracFull(pLap(res, E))) + '.'
          ]) + '</div>' +
          tab +
          nota('<b>Com llegir la taula.</b> Cada fila és un resultat de l\'espai mostral. Les files ressaltades ' +
               'són les que compleixen l\'expressió: són exactament els elements que estan dins de la zona ' +
               'ombrejada del diagrama. Prova d\'escriure <code>(A u B)′</code> i després ' +
               '<code>A′ n B′</code>: veuràs que acoloreixen el mateix.') +
          aviso('<b>Errors d\'escriptura freqüents.</b> L\'apòstrof va <b>després</b> del succés o del ' +
                'parèntesi: <code>A′</code>, <code>(A u B)′</code>. I el parèntesi importa: ' +
                '<code>(A u B)′</code> no és el mateix que <code>A′ u B′</code>.');
      });
  };

  /* ==================================================================
     8) propiedades — comprobador del álgebra de sucesos (4.4.4)
     ================================================================== */
  var PROPS = [
    { id: 'conm-u', nom: 'Commutativa de la unió', izq: 'A u B', der: 'B u A',
      tex: 'A \\cup B = B \\cup A', cierta: true,
      com: 'La definició de la unió és simètrica: és igual l\'ordre en què anomenis els successos.' },
    { id: 'conm-n', nom: 'Commutativa de la intersecció', izq: 'A n B', der: 'B n A',
      tex: 'A \\cap B = B \\cap A', cierta: true,
      com: 'També és simètrica: «$A$ i $B$» és el mateix que «$B$ i $A$».' },
    { id: 'asoc-u', nom: 'Associativa de la unió', izq: 'A u (B u C)', der: '(A u B) u C',
      tex: 'A \\cup (B \\cup C) = (A \\cup B) \\cup C', cierta: true,
      com: 'En unir tres successos, els parèntesis no canvien res; per això es pot escriure $A \\cup B \\cup C$.' },
    { id: 'asoc-n', nom: 'Associativa de la intersecció', izq: 'A n (B n C)', der: '(A n B) n C',
      tex: 'A \\cap (B \\cap C) = (A \\cap B) \\cap C', cierta: true,
      com: 'El mateix amb la intersecció.' },
    { id: 'dist-n', nom: 'Distributiva ∩ respecte de ∪', izq: 'A n (B u C)', der: '(A n B) u (A n C)',
      tex: 'A \\cap (B \\cup C) = (A \\cap B) \\cup (A \\cap C)', cierta: true,
      com: 'Es reparteix la intersecció, igual que el producte es reparteix sobre la suma en els nombres.' },
    { id: 'dist-u', nom: 'Distributiva ∪ respecte de ∩', izq: 'A u (B n C)', der: '(A u B) n (A u C)',
      tex: 'A \\cup (B \\cap C) = (A \\cup B) \\cap (A \\cup C)', cierta: true,
      com: 'Aquesta és la que sorprèn: en els nombres no hi ha res semblant, aquí sí que es compleix.' },
    { id: 'neutro-n', nom: 'Element neutre de la intersecció', izq: 'A n E', der: 'A',
      tex: 'A \\cap E = A', cierta: true,
      com: 'Intersecar amb el succés segur no treu res.' },
    { id: 'compl-n', nom: 'Element complementari (intersecció)', izq: 'A n A\u2032', der: 'A - A',
      tex: 'A \\cap \\overline{A} = \\varnothing', cierta: true,
      com: 'Un resultat no pot estar dins i fora de $A$ alhora.' },
    { id: 'compl-u', nom: 'Element complementari (unió)', izq: 'A u A\u2032', der: 'E',
      tex: 'A \\cup \\overline{A} = E', cierta: true,
      com: 'Entre $A$ i el seu contrari es reparteixen tot l\'espai mostral.' },
    { id: 'idem', nom: 'Idempotent', izq: 'A n A', der: 'A u A',
      tex: 'A \\cap A = A \\cup A = A', cierta: true,
      com: 'Repetir un succés no aporta res nou.' },
    { id: 'simpl-n', nom: 'Simplificativa (intersecció)', izq: 'A n (A u B)', der: 'A',
      tex: 'A \\cap (A \\cup B) = A', cierta: true,
      com: 'Com $A \\subset A \\cup B$, en intersecar només sobreviu $A$.' },
    { id: 'simpl-u', nom: 'Simplificativa (unió)', izq: 'A u (A n B)', der: 'A',
      tex: 'A \\cup (A \\cap B) = A', cierta: true,
      com: 'Com $A \\cap B \\subset A$, unir-lo a $A$ no afegeix res.' },
    { id: 'doble', nom: 'Contrari del contrari', izq: 'A\u2032\u2032', der: 'A',
      tex: '\\overline{\\overline{A}} = A', cierta: true,
      com: 'Negar dues vegades retorna el punt de partida.' },
    { id: 'morgan1', nom: 'Primera llei de De Morgan', izq: '(A u B)\u2032', der: 'A\u2032 n B\u2032',
      tex: '\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}', cierta: true,
      com: 'El contrari de la unió és la intersecció dels contraris: «ni l\'un ni l\'altre».' },
    { id: 'morgan2', nom: 'Segona llei de De Morgan', izq: '(A n B)\u2032', der: 'A\u2032 u B\u2032',
      tex: '\\overline{A \\cap B} = \\overline{A} \\cup \\overline{B}', cierta: true,
      com: 'El contrari de la intersecció és la unió dels contraris: «almenys a un dels dos li falla».' },
    { id: 'absorbe', nom: 'Exercici de demostració', izq: 'A u (A\u2032 n B)', der: 'A u B',
      tex: 'A \\cup (\\overline{A} \\cap B) = A \\cup B', cierta: true,
      com: 'Per la distributiva, $A \\cup (\\overline{A} \\cap B) = (A \\cup \\overline{A}) \\cap (A \\cup B) = ' +
           'E \\cap (A \\cup B) = A \\cup B$.' },
    { id: 'trampa1', nom: 'TRAMPA: la diferència és commutativa?', izq: 'A - B', der: 'B - A',
      tex: 'A - B \\overset{?}{=} B - A', cierta: false,
      com: 'És falsa excepte si $A = B$. En la diferència els dos successos tenen papers diferents: ' +
           'un aporta els elements i l\'altre els treu.' },
    { id: 'trampa2', nom: 'TRAMPA: contrari de la intersecció', izq: '(A n B)\u2032', der: 'A\u2032 n B\u2032',
      tex: '\\overline{A \\cap B} \\overset{?}{=} \\overline{A} \\cap \\overline{B}', cierta: false,
      com: 'Aquest és <b>l\'error més repetit del tema</b>. El contrari de «els dos aproven» no és ' +
           '«els dos suspenen», sinó «almenys un suspèn»: $\\overline{A} \\cup \\overline{B}$.' }
  ];

  R.propiedades = function (node) {
    shell(node,
      'Comprovador de propietats de l\'àlgebra de succés',
      'Els successos amb la unió, la intersecció i el contrari formen un <b>àlgebra de Boole</b>: ' +
      'aquestes són les regles del joc per a simplificar expressions. ' +
      'Tria una propietat i l\'applet avalua els <b>dos membres</b> amb els teus successos, els compara i dibuixa ' +
      'els dos diagrames perquè vegis si acoloreixen el mateix. ' +
      'Dues de les fitxes són <b>trampes</b>: propietats falses que es colen en els exàmens. ' + FORMATO,
      [
        { id: 'prop', label: 'Propietat', type: 'select', value: 'dist-n',
          options: PROPS.map(function (p) { return { value: p.id, label: p.nom }; }) },
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '1 2 3' },
        { id: 'B', label: 'Succés B', type: 'text', value: '1 3 5' },
        { id: 'C', label: 'Succés C', type: 'text', value: '2 4 6' },
        { type: 'presets', list: [
          { label: 'Bateria del dau',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3'; c.B.value = '1 3 5'; c.C.value = '2 4 6'; } },
          { label: 'Urna de 8 boles',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8'; c.A.value = '4 5 6 7 8'; c.B.value = '2 4 6 8'; c.C.value = '1 2 3 4'; } },
          { label: 'Darrera xifra de la loteria',
            apply: function (c) { c.E.value = '0 1 2 3 4 5 6 7 8 9'; c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; c.C.value = '6 7 8 9'; } },
          { label: 'Veure el parany de De Morgan',
            apply: function (c) { c.prop.value = 'trampa2'; c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3'; c.B.value = '1 3 5'; c.C.value = '2 4 6'; } },
          { label: 'A i B incompatibles',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; c.C.value = '1 2'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var C = leeSub(v.C, E, 'el succés C');
        var p = null;
        PROPS.forEach(function (q) { if (q.id === v.prop) p = q; });
        if (!p) throw Error('Tria una propietat de la llista.');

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
            label: 'Diagrama de Venn de ' + expr
          };
          if (E.length <= 12) { spec.E = E; spec.A = A; spec.B = B; if (usaC) spec.C = C; }
          return venn(spec);
        }

        var veredicto = coincide
          ? (p.cierta
              ? bien('<b>Es compleix</b> ' + insignia('correcte', 'si') + '. Els dos membres donen el mateix succés: ' +
                     K(setTex(izq, E)) + '. I no és casualitat: la propietat és certa per a <b>qualsevol</b> ' +
                     'successos, no només per a aquests.')
              : aviso('Amb <b>aquests</b> successos concrets els dos membres coincideixen, però la propietat ' +
                      '<b>és falsa en general</b> ' + insignia('falsa', 'no') + '. Canvia $A$ i $B$ i trobaràs ' +
                      'un contraexemple: una igualtat no es demostra comprovant un cas.'))
          : S.mal('<b>No es compleix</b> ' + insignia('contraexemple', 'no') + '. El membre esquerre val ' +
                  K(setTex(izq, E)) + ' i el dret ' + K(setTex(der, E)) + '. ' +
                  (p.cierta
                    ? 'Si aquesta propietat és vertadera i aquí falla, revisa que $A$, $B$ i $C$ siguin subconjunts de $E$.'
                    : 'Acabes de construir un <b>contraexemple</b>: amb un sol cas en contra de la igualtat queda ' +
                      'descartada per sempre.'));

        return '<div class="mx-info"><b>Propietat triada.</b> ' + KD(p.tex) + '</div>' +
          tabla(CAB_SUC, [
            filaSuceso('A', A, E),
            filaSuceso('B', B, E),
            usaC ? filaSuceso('C', C, E) : filaSuceso('E', E, E),
            { celdas: ['Membre esquerre: ' + esc(p.izq), K(setTex(izq, E)), String(izq.length),
                       K(fracTex(pLap(izq, E)))], clase: 'ap-hi' },
            { celdas: ['Membre dret: ' + esc(p.der), K(setTex(der, E)), String(der.length),
                       K(fracTex(pLap(der, E)))], clase: 'ap-hi' }
          ]) +
          veredicto +
          '<div class="ap-grid2">' + figura(p.izq, COL.azulClaro, 'Membre esquerre') +
          figura(p.der, COL.verdeClaro, 'Membre dret') + '</div>' +
          '<div class="mx-info"><b>Per què.</b> ' + p.com + '</div>' +
          nota('<b>Les tres d\'aprenentatge obligatori</b> són les dues lleis de De Morgan i el contrari del ' +
               'contrari. Les altres es reconeixen quan les veus, però aquestes tres cal saber-les escriure ' +
               'de memòria i sense dubtar.');
      });
  };

  /* ==================================================================
     9) morgan — las leyes de De Morgan paso a paso (4.4.4.1)
     ================================================================== */
  R.morgan = function (node) {
    shell(node,
      'Lleis de De Morgan pas a pas',
      'Les dues lleis: $\\overline{A \\cup B} = \\overline{A} \\cap \\overline{B}$ i ' +
      '$\\overline{A \\cap B} = \\overline{A} \\cup \\overline{B}$. ' +
      'Pots triar una llei del desplegable o <b>escriure tu l\'expressió</b> i la seva suposada igual: ' +
      'l\'applet acoloreix les dues, les compara regió a regió i et diu si són la mateixa. ' + FORMATO_EXPR,
      [
        { id: 'ley', label: 'Què vols comprovar', type: 'select', value: 'l1', options: [
          { value: 'l1', label: 'Primera llei: (A u B)′ = A′ n B′' },
          { value: 'l2', label: 'Segona llei: (A n B)′ = A′ u B′' },
          { value: 'mia', label: 'Escric jo les dues expressions' }
        ] },
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6 7 8' },
        { id: 'A', label: 'Succés A', type: 'text', value: '4 5 6 7 8' },
        { id: 'B', label: 'Succés B', type: 'text', value: '2 4 6 8' },
        { id: 'ex1', label: 'Expressió 1 (si tries «escric jo»)', type: 'text', value: '(A u B)\u2032',
          placeholder: '(A u B)\u2032' },
        { id: 'ex2', label: 'Expressió 2 (si tries «escric jo»)', type: 'text', value: 'A\u2032 n B\u2032',
          placeholder: 'A\u2032 n B\u2032' },
        { type: 'presets', list: [
          { label: 'Urna de 8: major que 3 i parell',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8'; c.A.value = '4 5 6 7 8'; c.B.value = '2 4 6 8'; } },
          { label: 'Dau: A = {1,2,3}, B = {1,3,5}',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3'; c.B.value = '1 3 5'; } },
          { label: 'Loteria: 10 xifres',
            apply: function (c) { c.E.value = '0 1 2 3 4 5 6 7 8 9'; c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; } },
          { label: 'Fruites de les postres',
            apply: function (c) { c.E.value = 'MR MV CR PV PA PL'; c.A.value = 'MR CR'; c.B.value = 'MR MV'; } },
          { label: 'El parany: (A n B)′ enfront de A′ n B′',
            apply: function (c) { c.ley.value = 'mia'; c.ex1.value = '(A n B)\u2032'; c.ex2.value = 'A\u2032 n B\u2032'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var e1, e2, tit;
        if (v.ley === 'l1') { e1 = '(A u B)\u2032'; e2 = 'A\u2032 n B\u2032'; tit = 'Primera llei de De Morgan'; }
        else if (v.ley === 'l2') { e1 = '(A n B)\u2032'; e2 = 'A\u2032 u B\u2032'; tit = 'Segona llei de De Morgan'; }
        else {
          e1 = String(v.ex1 || '').trim(); e2 = String(v.ex2 || '').trim();
          if (!e1 || !e2) throw Error('Escriu les dues expressions que vols comparar, per exemple (A u B)′ i A′ n B′.');
          tit = 'Comparació escrita per tu';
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
            label: 'Diagrama de Venn de ' + expr
          };
          if (E.length <= 12) { spec.E = E; spec.A = A; spec.B = B; }
          return venn(spec);
        }

        var noA = ordena(Co(E, A), E), noB = ordena(Co(E, B), E);
        var Un = ordena(U(A, B), E), In = ordena(I(A, B), E);

        var detalle = v.ley === 'l1'
          ? pasos([
              'Uneixo els dos successos: $A \\cup B$ = ' + K(setTex(Un, E)) + '.',
              'Prenc el contrari d\'aquesta unió, és a dir, el que <b>no</b> està en ella: ' +
                K('\\overline{A \\cup B} = ' + setTex(s1, E)) + '.',
              'Per l\'altre camí: $\\overline{A}$ = ' + K(setTex(noA, E)) + ' i $\\overline{B}$ = ' + K(setTex(noB, E)) + '.',
              'Interseco els dos contraris: ' + K('\\overline{A} \\cap \\overline{B} = ' + setTex(s2, E)) + '.',
              'Comparo: ' + (mismo ? 'són el mateix succés ✓' : 'no coincideixen ✗') + '.'
            ])
          : v.ley === 'l2'
            ? pasos([
                'Interseco els dos successos: $A \\cap B$ = ' + K(setTex(In, E)) + '.',
                'Prenc el contrari: ' + K('\\overline{A \\cap B} = ' + setTex(s1, E)) +
                  '. N\'hi ha prou que falli <b>una</b> de les dues condicions.',
                'Per l\'altre camí: $\\overline{A}$ = ' + K(setTex(noA, E)) + ' i $\\overline{B}$ = ' + K(setTex(noB, E)) + '.',
                'Uneixo els dos contraris: ' + K('\\overline{A} \\cup \\overline{B} = ' + setTex(s2, E)) + '.',
                'Comparo: ' + (mismo ? 'són el mateix succés ✓' : 'no coincideixen ✗') + '.'
              ])
            : pasos([
                'Avaluo la primera expressió: ' + esc(e1) + ' = ' + K(setTex(s1, E)) +
                  ', regions ' + listaRegiones(r1, 2) + '.',
                'Avaluo la segona: ' + esc(e2) + ' = ' + K(setTex(s2, E)) +
                  ', regions ' + listaRegiones(r2, 2) + '.',
                'Comparo element a element: ' + (mismo ? 'coinciden \u2713' : 'no coincideixen ✗') + '.'
              ]);

        var difer = mismo ? [] : U(D(s1, s2), D(s2, s1));

        return '<div class="mx-info"><b>' + tit + '</b></div>' +
          '<div class="ap-grid2">' + fig(e1, r1, COL.azulClaro, 'Expressió 1') +
          fig(e2, r2, COL.verdeClaro, 'Expressió 2') + '</div>' +
          tabla(CAB_SUC, [
            filaSuceso('A', A, E),
            filaSuceso('B', B, E),
            filaSuceso('\\overline{A}', noA, E),
            filaSuceso('\\overline{B}', noB, E),
            { celdas: [esc(e1), K(setTex(s1, E)), String(s1.length), K(fracTex(pLap(s1, E)))], clase: 'ap-hi' },
            { celdas: [esc(e2), K(setTex(s2, E)), String(s2.length), K(fracTex(pLap(s2, E)))], clase: 'ap-hi' }
          ]) +
          '<div class="mx-info"><b>Comprovació pas a pas.</b>' + detalle + '</div>' +
          (mismo
            ? bien('<b>Són el mateix succés.</b> ' + K(esc(e1).replace(/\u2032/g, "'")) + ' i ' +
                   K(esc(e2).replace(/\u2032/g, "'")) + ' acoloreixen exactament les mateixes regions ' +
                   'i contenen els mateixos ' + s1.length + ' resultats \u2713')
            : S.mal('<b>No són el mateix succés.</b> Es diferencien en ' + setTxt(ordena(difer, E), E) +
                    '. Fixa\'t en quines regions del diagrama estan pintades en una figura i no en l\'altra: ' +
                    'aquí està l\'error.')) +
          '<div class="mx-info"><b>El raonament que no s\'oblida.</b> Sigui $A$ = «porta ulleres» i ' +
          '$B$ = «tenir els ulls clars».' +
          '<ul><li>$\\overline{A \\cup B}$ = «no és cert que porti ulleres o tingui ulls clars», és a dir, ' +
          '<b>ni</b> porta ulleres <b>ni</b> té ulls clars: $\\overline{A} \\cap \\overline{B}$.</li>' +
          '<li>$\\overline{A \\cap B}$ = «no és cert que porti ulleres i tingui ulls clars»: n\'hi ha prou que li ' +
          'falli una de les dues, així que és $\\overline{A} \\cup \\overline{B}$.</li></ul>' +
          'La regla mecànica («canvia $\\cup$ per $\\cap$ i posa ratlla a cadascun») s\'oblida en un mes; ' +
          'el raonament del «ni... ni...» no s\'oblida.</div>' +
          aviso('<b>Diagnòstic ràpid.</b> Quin és el contrari de «els dos aproven»? La resposta ' +
                'incorrecta habitual és «els dos suspenen». La correcta és «almenys un suspèn».');
      });
  };

  /* ==================================================================
     10) morganDado — batería resuelta sobre el dado (4.4.4.1.1)
     ================================================================== */
  R.morganDado = function (node) {
    shell(node,
      'Bateria completa sobre el dau',
      'L\'exemple resolt del tema: es llança un dau i es prenen quatre successos. ' +
      'L\'applet calcula <b>totes</b> les operacions de cop i comenta les tres lectures importants. ' +
      'Pots canviar els quatre successos i veure com es refà la bateria sencera. ' + FORMATO,
      [
        { id: 'A', label: 'Succés A', type: 'text', value: '1 2 3' },
        { id: 'B', label: 'Succés B', type: 'text', value: '1 3 5' },
        { id: 'C', label: 'Succés C', type: 'text', value: '2 4 6' },
        { id: 'Dd', label: 'Succés D', type: 'text', value: '1 3' },
        { id: 'foco', label: 'Diagrama que vols veure', type: 'select', value: 'A n B', options: [
          { value: 'A n B', label: 'A \u2229 B' },
          { value: 'A u B', label: 'A \u222A B' },
          { value: 'A - B', label: 'A - B' },
          { value: 'A\u2032', label: 'contrari de A' },
          { value: '(A u B)\u2032', label: '(A \u222A B)\u2032' },
          { value: 'A\u2032 n B\u2032', label: 'A\u2032 \u2229 B\u2032' }
        ] },
        { type: 'presets', list: [
          { label: 'Bateria del llibre',
            apply: function (c) { c.A.value = '1 2 3'; c.B.value = '1 3 5'; c.C.value = '2 4 6'; c.Dd.value = '1 3'; } },
          { label: 'Parell, senar, primer, major que 4',
            apply: function (c) { c.A.value = '2 4 6'; c.B.value = '1 3 5'; c.C.value = '2 3 5'; c.Dd.value = '5 6'; } },
          { label: 'Múltiples i divisors',
            apply: function (c) { c.A.value = '2 4 6'; c.B.value = '1 2 4'; c.C.value = '3 6'; c.Dd.value = '2'; } },
          { label: 'B i C complementaris',
            apply: function (c) { c.A.value = '1 2 3'; c.B.value = '1 3 5'; c.C.value = '2 4 6'; c.Dd.value = '4 5 6'; } }
        ] }
      ],
      function (v) {
        var E = ['1', '2', '3', '4', '5', '6'];
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var C = leeSub(v.C, E, 'el succés C');
        var Dd = leeSub(v.Dd, E, 'el succés D');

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
          'Zona ombrejada: ' + esc(v.foco) + ' amb els successos que has escrit.');

        /* lecturas didácticas, recalculadas con los sucesos actuales */
        var lecturas = [];
        if (incompatibles(B, C))
          lecturas.push('$B \\cap C = \\varnothing$: $B$ i $C$ són <b>incompatibles</b>' +
            (igual(U(B, C), E) ? ', i a més $B \\cup C = E$, per tant són <b>complementaris</b>: $\\overline{B} = C$.' : '.'));
        if (igual(D(B, C), B))
          lecturas.push('$B - C = B$: restar un conjunt disjunt no treu res. En general, ' +
            '$B \\cap C = \\varnothing \\Rightarrow B - C = B$.');
        if (subset(Dd, B))
          lecturas.push('$D - B = \\varnothing$ perquè $D \\subset B$. Recorda: $C \\subset A \\iff C - A = \\varnothing$.');
        lecturas.push('De Morgan sobre el dau: ' + K('\\overline{A \\cup B} = ' + setTex(Co(E, U(A, B)), E)) +
          ' i ' + K('\\overline{A} \\cap \\overline{B} = ' + setTex(I(Co(E, A), Co(E, B)), E)) + ' ' +
          (igual(Co(E, U(A, B)), I(Co(E, A), Co(E, B))) ? '\u2713' : '\u2717'));

        return '<div class="mx-info"><b>Experiment.</b> Es llança un dau, $E$ = ' + ss(E) + ', i es consideren ' +
          '$A$ = ' + ss(A) + ', $B$ = ' + ss(B) + ', $C$ = ' + ss(C) + ' i $D$ = ' + ss(Dd) + '.</div>' +
          fig +
          tabla(['Operació', 'Resultat', 'Casos', 'Probabilitat'], filas) +
          '<div class="mx-info"><b>Tres lectures que convé dir en veu alta.</b><ul><li>' +
          lecturas.join('</li><li>') + '</li></ul></div>' +
          nota('<b>Com estudiar aquesta taula.</b> Tapa-la i reconstrueix tu cada fila amb el diagrama davant. ' +
               'Si una fila et costa, escriu primer els elements de cada succés i opera després: ' +
               'mai a l\'inrevés.');
      });
  };

  /* ==================================================================
     11) morganLoteria — la última cifra de la lotería (4.4.4.1.2)
     ================================================================== */
  R.morganLoteria = function (node) {
    shell(node,
      'L\'última xifra de la loteria',
      'En un sorteig ens fixem <b>només en l\'última xifra</b> premiada, així que ' +
      '$E = \\{0, 1, 2, 3, 4, 5, 6, 7, 8, 9\\}$ i els deu resultats són equiprobables. ' +
      'Amb tres successos es comprova De Morgan sobre un espai de 10 elements i es veuen les ' +
      'combinacions amb parèntesis. ' + FORMATO,
      [
        { id: 'A', label: 'Succés A', type: 'text', value: '0 1 2 3' },
        { id: 'B', label: 'Succés B', type: 'text', value: '0 2 4 6 8' },
        { id: 'C', label: 'Succés C', type: 'text', value: '6 7 8 9' },
        { id: 'foco', label: 'Diagrama que vols veure', type: 'select', value: '(A u B) n C', options: [
          { value: '(A u B) n C', label: '(A \u222A B) \u2229 C' },
          { value: '(A n B) u C', label: '(A \u2229 B) \u222A C' },
          { value: '(A u B)\u2032', label: '(A \u222A B)\u2032' },
          { value: 'A\u2032 n B\u2032', label: 'A\u2032 \u2229 B\u2032' },
          { value: 'A n B', label: 'A \u2229 B' },
          { value: 'A n C', label: 'A \u2229 C' }
        ] },
        { type: 'presets', list: [
          { label: 'Exemple del tema',
            apply: function (c) { c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; c.C.value = '6 7 8 9'; } },
          { label: 'Xifres baixes, parells i primers',
            apply: function (c) { c.A.value = '0 1 2 3 4'; c.B.value = '0 2 4 6 8'; c.C.value = '2 3 5 7'; } },
          { label: 'Múltiples de 3, senars, majors que 5',
            apply: function (c) { c.A.value = '0 3 6 9'; c.B.value = '1 3 5 7 9'; c.C.value = '6 7 8 9'; } },
          { label: 'A i C incompatibles',
            apply: function (c) { c.A.value = '0 1 2 3'; c.B.value = '0 2 4 6 8'; c.C.value = '5 7 9'; } }
        ] }
      ],
      function (v) {
        var E = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var C = leeSub(v.C, E, 'el succés C');
        function ss(X) { return K(setTex(ordena(X, E), E)); }

        var Un = U(A, B), In = I(A, B);
        var UnC = I(Un, C), InC = U(In, C);
        var noUn = Co(E, Un), inter = I(Co(E, A), Co(E, B));

        var fig = vennExpr(v.foco, E, A, B, /C/.test(v.foco) ? C : null,
          'Zona ombrejada: ' + esc(v.foco) + '. Amb 10 resultats el diagrama segueix sent llegible.');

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

        return '<div class="mx-info"><b>Dades.</b> $E$ = ' + ss(E) + ' amb els deu dígits equiprobables; ' +
          '$A$ = ' + ss(A) + ', $B$ = ' + ss(B) + ', $C$ = ' + ss(C) + '.</div>' +
          fig +
          tabla(['Operació', 'Resultat', 'Casos', 'Probabilitat'], filas) +
          (igual(noUn, inter)
            ? bien('<b>De Morgan confirmat</b> sobre un espai de 10 elements: ' +
                   K('\\overline{A \\cup B} = ' + setTex(ordena(noUn, E), E) + ' = \\overline{A} \\cap \\overline{B}') + ' \u2713')
            : S.mal('Alguna cosa no quadra: revisa que $A$ i $B$ siguin subconjunts de $E$.')) +
          (incompatibles(A, C)
            ? nota('$A \\cap C = \\varnothing$: els successos «xifra de 0 a 3» i el teu són <b>incompatibles</b>. ' +
                   'Si et toca un, segur que no et toca l\'altre.')
            : '') +
          '<div class="mx-info"><b>Fixa\'t en els parèntesis.</b> ' +
          K('(A \\cup B) \\cap C = ' + setTex(ordena(UnC, E), E)) + ' però ' +
          K('(A \\cap B) \\cup C = ' + setTex(ordena(InC, E), E)) + '. ' +
          'Moure un parèntesi canvia el succés i canvia la probabilitat: en un enunciat, els parèntesis ' +
          'els posa la coma o la conjunció de la frase, així que llegeix molt a poc a poc.</div>' +
          nota('<b>Traducció al llenguatge del sorteig.</b> ' + K('P(A \\cup B) = ' + fracFull(pLap(Un, E))) +
               ' és la probabilitat que l\'última xifra premiada compleixi almenys una de les dues condicions.');
      });
  };

  /* ==================================================================
     12) tablaMaestra — tabla de traducción interactiva (4.4.5)
     ================================================================== */
  var MAESTRA = [
    { nat: 'Ocorre A o B (o inclusiva)', expr: 'A u B', tex: 'A \\cup B',
      truco: 'Inclou el cas que ocorrin ambdós' },
    { nat: 'Ocorren A i B', expr: 'A n B', tex: 'A \\cap B', truco: 'Zona comuna' },
    { nat: 'No ocorre A', expr: 'A\u2032', tex: '\\overline{A}', truco: 'Fes servir $1 - P(A)$' },
    { nat: 'Ocorre A però no B', expr: 'A n B\u2032', tex: 'A \\cap \\overline{B}',
      truco: 'Mai ho deixis escrit com $A - B$' },
    { nat: 'No ocorre cap dels dos', expr: 'A\u2032 n B\u2032', tex: '\\overline{A} \\cap \\overline{B} = \\overline{A \\cup B}',
      truco: 'De Morgan' },
    { nat: 'No ocorren els dos alhora', expr: 'A\u2032 u B\u2032', tex: '\\overline{A} \\cup \\overline{B} = \\overline{A \\cap B}',
      truco: 'De Morgan' },
    { nat: 'Ocorre almenys un', expr: 'A u B', tex: 'A \\cup B', truco: 'Contrari de «cap»' },
    { nat: 'Ocorre exactament un', expr: '(A n B\u2032) u (A\u2032 n B)', tex: '(A \\cap \\overline{B}) \\cup (\\overline{A} \\cap B)',
      truco: 'Diferència simètrica' }
  ];

  R.tablaMaestra = function (node) {
    shell(node,
      'Taula mestra de traducció',
      'Aquest és el resum operatiu de l\'apartat: vuit frases del llenguatge quotidià i la seva traducció exacta al ' +
      'llenguatge de conjunts. Tria una fila i veuràs el diagrama acolorit, els elements concrets i la ' +
      'probabilitat amb els teus successos. Copia-la a mà a la primera pàgina dels teus apunts. ' + FORMATO,
      [
        { id: 'fila', label: 'Frase que vols traduir', type: 'select', value: '0',
          options: MAESTRA.map(function (m, i) { return { value: String(i), label: m.nat }; }) },
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Succés B', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Dau: parell / major que 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Aprovar mates / aprovar física',
            apply: function (c) {
              c.E.value = 'Ana Bruno Clara David Elena Hugo';
              c.A.value = 'Ana Bruno Clara David'; c.B.value = 'Clara David Elena';
            } },
          { label: 'Ulleres / ulls clars',
            apply: function (c) {
              c.E.value = 'p1 p2 p3 p4 p5 p6 p7 p8';
              c.A.value = 'p1 p2 p3'; c.B.value = 'p3 p4 p5';
            } },
          { label: '«Cap dels dos»', apply: function (c) { c.fila.value = '4'; } },
          { label: '«No els dos alhora»', apply: function (c) { c.fila.value = '5'; } },
          { label: '«Exactament un»', apply: function (c) { c.fila.value = '7'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        var idx = entero(v.fila, 0, MAESTRA.length - 1, 'La fila');
        var m = MAESTRA[idx];
        var res = ordena(evalua(m.expr, { A: A, B: B }, E), E);

        var filas = MAESTRA.map(function (q, i) {
          var X = ordena(evalua(q.expr, { A: A, B: B }, E), E);
          var celdas = [q.nat, K(q.tex), setTxt(X, E), K(fracTex(pLap(X, E))), q.truco];
          return { celdas: celdas, clase: i === idx ? 'ap-hi' : '' };
        });

        var fig = vennExpr(m.expr, E, A, B, null,
          'Zona ombrejada: ' + K(m.tex) + ', la traducció de «' + esc(m.nat) + '».');

        return '<div class="ap-trad">' +
            '<span class="ap-nat">«' + esc(m.nat) + '»</span><span class="ap-flecha">\u2192</span>' +
            '<span class="ap-mat">' + K(m.tex) + '</span>' +
          '</div>' +
          fig +
          resultado(setTxt(res, E), 'elements que compleixen la frase triada') +
          '<div class="mx-info"><b>Probabilitat amb les teves dades.</b> ' +
          KD('P = \\dfrac{' + res.length + '}{' + E.length + '} = ' + fracFull(pLap(res, E))) + '</div>' +
          '<div class="ap-tbl-wrap">' +
          tabla(['Enunciat', 'Succés', 'Elements', 'Probabilitat', 'Truc'], filas) +
          '</div>' +
          aviso('<b>Les dues files de De Morgan són les que més es confonen.</b> ' +
                '«No ocorre cap dels dos» és $\\overline{A} \\cap \\overline{B}$; ' +
                '«no ocorren els dos alhora» és $\\overline{A} \\cup \\overline{B}$, que és molt més gran. ' +
                'Compara les dues files a la taula i veuràs la diferència amb els teus propis números.') +
          nota('<b>Consell d\'examen.</b> Abans de calcular res, escriu la frase de l\'enunciat i a sota la seva ' +
               'traducció en símbols. La meitat dels errors d\'aquest tema són errors de traducció, no de càlcul.');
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
    return tabla([cabecera || 'Camí', 'Probabilitat exacta', 'Valor', 'Percentatge'], filas);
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
    { id: 'iguales', lab: 'Totes del mateix color',
      f: function (c) { return cuenta(c, c.charAt(0)) === c.length; },
      tex: 'P(\\text{mateix color})' },
    { id: 'distintos', lab: 'No totes del mateix color',
      f: function (c) { return cuenta(c, c.charAt(0)) !== c.length; },
      tex: 'P(\\text{colors diferents})' },
    { id: 'primera1', lab: 'La primera és del color 1',
      f: function (c) { return c.charAt(0) === 'B'; }, tex: 'P(\\text{primera del color 1})' },
    { id: 'almenos1', lab: 'Almenys una del color 1',
      f: function (c) { return c.indexOf('B') >= 0; }, tex: 'P(\\text{almenys una del color 1})' },
    { id: 'ninguna1', lab: 'Cap del color 1',
      f: function (c) { return c.indexOf('B') < 0; }, tex: 'P(\\text{cap del color 1})' },
    { id: 'todas1', lab: 'Totes del color 1',
      f: function (c) { return cuenta(c, 'B') === c.length; }, tex: 'P(\\text{totes del color 1})' }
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
      'Arbre ponderat d\'un experiment compost',
      'Un arbre «sec» diu <b>què</b> pot passar; un arbre <b>ponderat</b> afegeix la probabilitat de cada branca ' +
      'i diu a més <b>amb quina freqüència</b> passa. Canvia la composició de l\'urna, el nombre d\'extraccions ' +
      'i la casella de devolució: l\'arbre es redibuixa amb les fraccions exactes. ' +
      'Cada fulla mostra el producte del camí i al peu es comprova que la suma de totes les branques és 1.',
      [
        { id: 'b', label: 'Boles del color 1 (B)', type: 'number', min: 0, max: 12, value: 2 },
        { id: 'a', label: 'Boles del color 2 (A)', type: 'number', min: 0, max: 12, value: 2 },
        { id: 'k', label: 'Extraccions', type: 'select', value: '2', options: [
          { value: '2', label: '2 extraccions' },
          { value: '3', label: '3 extraccions' }
        ] },
        { id: 'dev', label: 'Amb devolució', type: 'check', value: false },
        { id: 'preg', label: 'Pregunta que vols respondre', type: 'select', value: 'distintos',
          options: PREGUNTAS.map(function (p) { return { value: p.id, label: p.lab }; }) },
        { type: 'presets', list: [
          { label: 'Urna del tema: 2 blanques i 2 blaves, sense devolució',
            apply: function (c) { c.b.value = 2; c.a.value = 2; c.k.value = '2'; c.dev.checked = false; } },
          { label: 'La mateixa amb devolució',
            apply: function (c) { c.b.value = 2; c.a.value = 2; c.k.value = '2'; c.dev.checked = true; } },
          { label: '3 vermelles i 5 negres, sense devolució',
            apply: function (c) { c.b.value = 3; c.a.value = 5; c.k.value = '2'; c.dev.checked = false; } },
          { label: 'Calaix: 4 negres i 6 blaus',
            apply: function (c) { c.b.value = 4; c.a.value = 6; c.k.value = '2'; c.dev.checked = false; c.preg.value = 'iguales'; } },
          { label: 'Tres extraccions sense devolució',
            apply: function (c) { c.b.value = 3; c.a.value = 3; c.k.value = '3'; c.dev.checked = false; } }
        ] }
      ],
      function (v) {
        var b = entero(v.b, 0, 12, 'El nombre de boles del color 1');
        var a = entero(v.a, 0, 12, 'El nombre de boles del color 2');
        var k = entero(v.k, 2, 3, 'El nombre d\'extraccions');
        var dev = v.dev === true || v.dev === 'true';
        var tot = b + a;
        if (tot < 2) throw Error('L\'urna necessita almenys 2 boles en total. Augmenta algun dels dos colors.');
        if (!dev && tot < k)
          throw Error('Sense devolució no pots extreure ' + k + ' boles d\'una urna que només té ' + tot +
                      '. Afegeix boles o marca la casella de retorn.');

        var cnt = [b, a], nom = ['B', 'A'], col = [COL.azul, COL.rojo];
        var raiz = arbolUrnaGen(cnt, nom, col, k, dev);
        var cam = caminosUrna(cnt, nom, k, dev);
        var preg = buscaPregunta(v.preg);
        var pRes = sumaSi(cam, preg.f);
        var favorables = cam.filter(function (c) { return preg.f(c.camino); });

        var fig = arbol(raiz, {
          cap: 'Urna amb ' + b + ' boles B i ' + a + ' boles A, ' + k + ' extraccions ' +
               (dev ? '<b>amb</b>' : '<b>sense</b>') + ' devolució. En cada branca, la probabilitat d\'aquesta etapa; ' +
               'en cada fulla, el producte de tot el camí.',
          label: 'Arbre ponderat de l\'urna'
        });

        var detalle = favorables.map(function (c) {
          return K('P(' + c.camino + ') = ' + fracTex(c.p));
        }).join(' \u00B7 ');

        return fig +
          tablaCaminos(cam, 'Camí (' + k + ' extraccions)') +
          resultado(fracTxt(pRes) + '  =  ' + nc(fVal(pRes), 4), preg.lab) +
          '<div class="mx-info"><b>Càlcul.</b> Els camins favorables són incompatibles entre si, així que ' +
          'les seves probabilitats <b>se sumen</b> sense restar res:' +
          (favorables.length
            ? '<div class="ap-kvs" style="margin-top:.3rem">' + detalle + '</div>' +
              KD(preg.tex + ' = ' + favorables.map(function (c) { return fracTex(c.p); }).join(' + ') +
                 ' = ' + fracFull(pRes))
            : KD(preg.tex + ' = 0')) + '</div>' +
          '<div class="mx-info"><b>Les dues regles que has fet servir.</b>' +
          pasos([
            'Al llarg d\'un camí es <b>multiplica</b>: ' +
              K('P(A_1 \\cap A_2) = P(A_1) \\cdot P(A_2 \\mid A_1)') + '.',
            'Entre camins diferents es <b>suma</b>, perquè dos camins complets no ocorren mai alhora.'
          ]) + '</div>' +
          (dev
            ? nota('<b>Amb devolució</b> la composició no canvia: les probabilitats de la segona etapa són ' +
                   'idèntiques a les de la primera i les etapes són <b>independents</b>. Per això tots els ' +
                   'camins amb el mateix nombre de boles de cada color valen el mateix.')
            : nota('<b>Sense devolució</b> la composició canvia, i canvia de manera diferent segons el que hi hagi ' +
                   'sortit abans: les etapes són <b>dependents</b>. Fixa\'t que els denominadors de la ' +
                   'segona etapa són ' + (tot - 1) + ' i no ' + tot + '.')) +
          aviso('<b>Observació de màxima importància.</b> Els ' + cam.length + ' camins d\'aquest arbre ' +
                (dev ? 'sí que són equiprobables quan els dos colors tenen les mateixes boles, però en general no ho són'
                     : 'no són equiprobables') +
                '. I l\'arbre calcula bé igualment: per això l\'arbre ponderat funciona fins i tot quan la ' +
                'regla de Laplace no es pot aplicar directament a l\'experiment global.');
      });
  };

  /* ==================================================================
     14) reglasArbol — las tres reglas del árbol, comprobadas (4.5.1.1)
     ================================================================== */
  R.reglasArbol = function (node) {
    shell(node,
      'Les tres regles de l\'arbre, comprovades',
      'Escriu tu les probabilitats de les quatre branques d\'un arbre de dues etapes i l\'applet comprova les ' +
      'tres regles. Accepta fraccions, decimals amb coma i percentatges: <code>1/3</code>, <code>0,25</code>, ' +
      '<code>25%</code>. Prova primer un arbre correcte i després un amb un error a propòsit: veuràs que la ' +
      '<b>regla 3</b> ho detecta en tres segons.',
      [
        { id: 'p1', label: 'Primera etapa · branca 1 (B)', type: 'text', value: '2/4' },
        { id: 'p2', label: 'Primera etapa · branca 2 (A)', type: 'text', value: '2/4' },
        { id: 'q11', label: 'Després de B · branca B', type: 'text', value: '1/3' },
        { id: 'q12', label: 'Després de B · branca A', type: 'text', value: '2/3' },
        { id: 'q21', label: 'Després d\'A · branca B', type: 'text', value: '2/3' },
        { id: 'q22', label: 'Després d\'A · branca A', type: 'text', value: '1/3' },
        { type: 'presets', list: [
          { label: 'Urna 2B i 2A sense devolució (correcte)',
            apply: function (c) {
              c.p1.value = '2/4'; c.p2.value = '2/4';
              c.q11.value = '1/3'; c.q12.value = '2/3'; c.q21.value = '2/3'; c.q22.value = '1/3';
            } },
          { label: 'La mateixa amb devolució',
            apply: function (c) {
              c.p1.value = '1/2'; c.p2.value = '1/2';
              c.q11.value = '1/2'; c.q12.value = '1/2'; c.q21.value = '1/2'; c.q22.value = '1/2';
            } },
          { label: '3 vermelles i 5 negres sense devolució',
            apply: function (c) {
              c.p1.value = '3/8'; c.p2.value = '5/8';
              c.q11.value = '2/7'; c.q12.value = '5/7'; c.q21.value = '3/7'; c.q22.value = '4/7';
            } },
          { label: 'Error a propòsit: un node no suma 1',
            apply: function (c) {
              c.p1.value = '0,5'; c.p2.value = '0,5';
              c.q11.value = '0,7'; c.q12.value = '0,2'; c.q21.value = '0,5'; c.q22.value = '0,5';
            } },
          { label: 'Error a propòsit: la primera etapa no suma 1',
            apply: function (c) {
              c.p1.value = '0,6'; c.p2.value = '0,6';
              c.q11.value = '1/2'; c.q12.value = '1/2'; c.q21.value = '1/2'; c.q22.value = '1/2';
            } }
        ] }
      ],
      function (v) {
        var p1 = leeProb(v.p1, 'La branca 1 de la primera etapa');
        var p2 = leeProb(v.p2, 'La branca 2 de la primera etapa');
        var q11 = leeProb(v.q11, 'La branca B després de B');
        var q12 = leeProb(v.q12, 'La branca A després de B');
        var q21 = leeProb(v.q21, 'La branca B després d\'A');
        var q22 = leeProb(v.q22, 'La branca A després d\'A');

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
          cap: 'Arbre construït amb les <b>teves</b> probabilitats. Si algun node no suma 1, el total tampoc ho farà.',
          label: 'Arbre ponderat amb probabilitats escrites per l\'alumne'
        });

        function marca(ok) { return insignia(ok ? 'suma 1' : 'no suma 1', ok ? 'si' : 'no'); }

        var tabNodos = tabla(['Node', 'Branques que surten', 'Suma', 'Regla 3?'], [
          ['Node inicial', K(fracTex(p1) + ' + ' + fracTex(p2)), K(fracTex(s0)), marca(ok0)],
          ['Després de B', K(fracTex(q11) + ' + ' + fracTex(q12)), K(fracTex(s1)), marca(ok1)],
          ['Després d\'A', K(fracTex(q21) + ' + ' + fracTex(q22)), K(fracTex(s2)), marca(ok2)]
        ]);

        var tabCam = tabla(['Camí', 'Producte', 'Probabilitat', 'Valor'], [
          ['BB', K(fracTex(p1) + ' \\cdot ' + fracTex(q11)), K(fracTex(pBB)), nc(fVal(pBB), 4)],
          ['BA', K(fracTex(p1) + ' \\cdot ' + fracTex(q12)), K(fracTex(pBA)), nc(fVal(pBA), 4)],
          ['AB', K(fracTex(p2) + ' \\cdot ' + fracTex(q21)), K(fracTex(pAB)), nc(fVal(pAB), 4)],
          ['AA', K(fracTex(p2) + ' \\cdot ' + fracTex(q22)), K(fracTex(pAA)), nc(fVal(pAA), 4)],
          { celdas: ['Suma dels quatre', '', K(fracTex(total)), nc(fVal(total), 4)], clase: 'ap-tot' }
        ]);

        var diagnostico = (ok0 && ok1 && ok2)
          ? bien('<b>Les tres regles es compleixen.</b> Tots els nodes sumen 1 i el total dels camins és ' +
                 K(fracTex(total)) + ' ✓ L\'arbre està ben construït.')
          : S.mal('<b>Hi ha un error de construcció.</b> ' +
                  (!ok0 ? 'El node inicial suma ' + fracTxt(s0) + ' en lloc de 1. ' : '') +
                  (!ok1 ? 'El node «després de B» suma ' + fracTxt(s1) + '. ' : '') +
                  (!ok2 ? 'El node «després d\'A» suma ' + fracTxt(s2) + '. ' : '') +
                  'Per això el total dels camins val ' + fracTxt(total) + ' i no 1. ' +
                  'La regla 3 no serveix per a calcular: serveix per a <b>detectar errors en tres segons</b>.');

        return '<div class="mx-info"><b>Regla 1.</b> Al llarg d\'un camí es multiplica: ' +
          KD('P(A_1 \\cap A_2 \\cap \\cdots \\cap A_k) = P(A_1) \\cdot P(A_2 \\mid A_1) \\cdots P(A_k \\mid A_1 \\cap \\cdots \\cap A_{k-1})') +
          '<b>Regla 2.</b> Entre camins diferents se suma, perquè dos camins complets són incompatibles: ' +
          KD('P(S) = \\sum_{\\text{camins favorables a } S} P(\\text{camí})') +
          '<b>Regla 3.</b> Les branques que surten d\'un mateix node sumen sempre la unitat: ' +
          KD('\\sum_{\\text{branques d\'un node}} P(\\text{branca}) = 1') + '</div>' +
          fig + tabNodos + tabCam + diagnostico +
          (okTot && !(ok0 && ok1 && ok2)
            ? aviso('Curiosament el total surt 1 encara que un node estigui malament: dos errors s\'han compensat. ' +
                    'Per això cal comprovar <b>node a node</b>, no només el total.')
            : '') +
          nota('<b>Com s\'usa això en un examen.</b> Dibuixa l\'arbre, escriu les probabilitats, suma les branques ' +
               'de cada node i, només si totes donen 1, comença a multiplicar. Deu segons de comprovació ' +
               'eviten un problema sencer mal resolt.');
      });
  };

  /* ==================================================================
     15) dosUrnas — dos urnas elegidas con una moneda (4.5.1.1.2)
     ================================================================== */
  R.dosUrnas = function (node) {
    shell(node,
      'Dues urnes triades amb una moneda',
      'Es llança una moneda: si surt cara s\'extreu una bola de l\'<b>urna 1</b> i si surt creu, de la ' +
      '<b>urna 2</b>. La primera etapa tria l\'urna i la segona extreu la bola. ' +
      'Canvia la composició de les urnes i la probabilitat d\'escollir l\'urna 1 ' +
      '(accepta <code>1/2</code>, <code>0,5</code> o <code>50%</code>) i observa com es reparteix el resultat.',
      [
        { id: 'b1', label: 'Urna 1 · boles blanques', type: 'number', min: 0, max: 30, value: 3 },
        { id: 'n1', label: 'Urna 1 · boles negres', type: 'number', min: 0, max: 30, value: 2 },
        { id: 'b2', label: 'Urna 2 · boles blanques', type: 'number', min: 0, max: 30, value: 4 },
        { id: 'n2', label: 'Urna 2 · boles negres', type: 'number', min: 0, max: 30, value: 1 },
        { id: 'pu', label: 'Probabilitat de triar l\'urna 1', type: 'text', value: '1/2' },
        { type: 'presets', list: [
          { label: 'Exemple del tema: 3B-2N i 4B-1N amb moneda',
            apply: function (c) { c.b1.value = 3; c.n1.value = 2; c.b2.value = 4; c.n2.value = 1; c.pu.value = '1/2'; } },
          { label: 'Activitat: 2B-12N i 3B-10N',
            apply: function (c) { c.b1.value = 2; c.n1.value = 12; c.b2.value = 3; c.n2.value = 10; c.pu.value = '1/2'; } },
          { label: 'Dau en comptes de moneda: urna 1 amb probabilitat 1/6',
            apply: function (c) { c.b1.value = 3; c.n1.value = 2; c.b2.value = 4; c.n2.value = 1; c.pu.value = '1/6'; } },
          { label: 'Urna 1 sense blanques',
            apply: function (c) { c.b1.value = 0; c.n1.value = 5; c.b2.value = 4; c.n2.value = 1; c.pu.value = '1/2'; } },
          { label: 'Les dues urnes iguals',
            apply: function (c) { c.b1.value = 3; c.n1.value = 2; c.b2.value = 3; c.n2.value = 2; c.pu.value = '1/2'; } }
        ] }
      ],
      function (v) {
        var b1 = entero(v.b1, 0, 30, 'Les blanques de l\'urna 1');
        var n1 = entero(v.n1, 0, 30, 'Les negres de l\'urna 1');
        var b2 = entero(v.b2, 0, 30, 'Les blanques de l\'urna 2');
        var n2 = entero(v.n2, 0, 30, 'Les negres de l\'urna 2');
        if (b1 + n1 < 1) throw Error('L\'urna 1 està buida: posa almenys una bola.');
        if (b2 + n2 < 1) throw Error('L\'urna 2 està buida: posa almenys una bola.');
        var p1 = leeProb(v.pu, 'La probabilitat de triar l\'urna 1');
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
          cap: 'Primera etapa: quina urna es tria. Segona etapa: quina bola surt de <b>aquesta</b> urna. ' +
               'Urna 1: ' + b1 + ' blanques i ' + n1 + ' negres. Urna 2: ' + b2 + ' blanques i ' + n2 + ' negres.',
          label: 'Arbre ponderat de les dues urnes'
        });

        return '<div class="mx-info"><b>Successos que es defineixen abans de dibuixar res.</b> ' +
          '$U_1$ = «s\'extreu de l\'urna 1», $U_2$ = «s\'extreu de l\'urna 2», ' +
          '$B$ = «obtenir bola blanca», $N$ = «obtenir bola negra».</div>' +
          fig +
          tabla(['Camí', 'Producte', 'Probabilitat', 'Valor'], [
            ['U1 i blanca', K(fracTex(p1) + ' \\cdot ' + fracTex(pB1)), K(fracTex(c1)), nc(fVal(c1), 4)],
            ['U1 i negra', K(fracTex(p1) + ' \\cdot ' + fracTex(pN1)), K(fracTex(c2)), nc(fVal(c2), 4)],
            ['U2 i blanca', K(fracTex(p2) + ' \\cdot ' + fracTex(pB2)), K(fracTex(c3)), nc(fVal(c3), 4)],
            ['U2 i negra', K(fracTex(p2) + ' \\cdot ' + fracTex(pN2)), K(fracTex(c4)), nc(fVal(c4), 4)],
            { celdas: ['Suma', '', K(fracTex(fSuma(pBlanca, pNegra))), nc(fVal(fSuma(pBlanca, pNegra)), 4)],
              clase: 'ap-tot' }
          ]) +
          resultado(fracTxt(pBlanca) + '  =  ' + S.pct(fVal(pBlanca), 2), 'probabilitat d\'obtenir bola blanca') +
          '<div class="mx-info"><b>Càlcul.</b> Els camins favorables a «bola blanca» són dos, i incompatibles ' +
          'entre si:' +
          KD('P(B) = P(U_1) \\cdot P(B \\mid U_1) + P(U_2) \\cdot P(B \\mid U_2) = ' +
             fracTex(p1) + ' \\cdot ' + fracTex(pB1) + ' + ' + fracTex(p2) + ' \\cdot ' + fracTex(pB2) +
             ' = ' + fracFull(pBlanca)) +
          'I la comprovació: ' + K(fracTex(c1) + ' + ' + fracTex(c2) + ' + ' + fracTex(c3) + ' + ' + fracTex(c4) +
          ' = 1') + ' \u2713</div>' +
          '<div class="ap-grid2">' +
            tarjeta('Bola blanca', resultado(fracTxt(pBlanca), K(fracTex(pBlanca) + ' = ' + S.kf(fVal(pBlanca), 4))), 'ap-card-ok') +
            tarjeta('Bola negra', resultado(fracTxt(pNegra), K(fracTex(pNegra) + ' = ' + S.kf(fVal(pNegra), 4))), 'ap-card-avi') +
          '</div>' +
          nota('<b>Per què no es pot aplicar Laplace de cop.</b> Aquí no hi ha «casos favorables entre casos ' +
               'possibles»: les boles de les dues urnes no són intercanviables, perquè per a arribar a una bola ' +
               'concreta cal passar abans per la seva urna. L\'arbre pondera cada bola amb la probabilitat de la seva ' +
               'urna, i això és just el que fa la fórmula anterior.') +
          aviso('<b>Pregunta per a pensar.</b> Si les dues urnes tinguessin la mateixa proporció de blanques, ' +
                'importaria la probabilitat de triar cada urna? Prova-ho amb l\'escenari «les dues urnes ' +
                'iguals»: el resultat no depèn de la moneda.');
      });
  };

  /* ==================================================================
     16) reemplazamiento — el mismo experimento con y sin devolución (4.5.2)
     ================================================================== */
  R.reemplazamiento = function (node) {
    shell(node,
      'Amb i sense devolució: els dos arbres alhora',
      'L\'enunciat canvia dues paraules i la resposta canvia. Aquí veus els <b>dos arbres alhora</b> amb la ' +
      'mateixa urna: amb devolució les etapes són <b>independents</b>; sense devolució són <b>dependents</b>, ' +
      'perquè la primera extracció modifica l\'urna. Canvia la composició i compara les dues columnes.',
      [
        { id: 'b', label: 'Boles del color 1 (B)', type: 'number', min: 1, max: 12, value: 2 },
        { id: 'a', label: 'Boles del color 2 (A)', type: 'number', min: 1, max: 12, value: 2 },
        { id: 'preg', label: 'Pregunta que vols comparar', type: 'select', value: 'distintos',
          options: PREGUNTAS.map(function (p) { return { value: p.id, label: p.lab }; }) },
        { type: 'presets', list: [
          { label: '2 blanques i 2 blaves (taula del tema)',
            apply: function (c) { c.b.value = 2; c.a.value = 2; } },
          { label: '3 vermelles i 5 negres',
            apply: function (c) { c.b.value = 3; c.a.value = 5; c.preg.value = 'distintos'; } },
          { label: '5 vermelles i 5 blaves',
            apply: function (c) { c.b.value = 5; c.a.value = 5; c.preg.value = 'iguales'; } },
          { label: '4 negres i 6 blaus (el calaix de mitjons)',
            apply: function (c) { c.b.value = 4; c.a.value = 6; c.preg.value = 'iguales'; } },
          { label: 'Urna molt gran: 12 i 12',
            apply: function (c) { c.b.value = 12; c.a.value = 12; } }
        ] }
      ],
      function (v) {
        var b = entero(v.b, 1, 12, 'Les boles del color 1');
        var a = entero(v.a, 1, 12, 'Les boles del color 2');
        var tot = b + a;
        var cnt = [b, a], nom = ['B', 'A'], col = [COL.azul, COL.rojo];
        var preg = buscaPregunta(v.preg);

        var camSin = caminosUrna(cnt, nom, 2, false);
        var camCon = caminosUrna(cnt, nom, 2, true);
        var pSin = sumaSi(camSin, preg.f), pCon = sumaSi(camCon, preg.f);

        var figSin = arbol(arbolUrnaGen(cnt, nom, col, 2, false), {
          cap: '<b>Sense</b> devolució: en la segona etapa queden ' + (tot - 1) + ' boles i la composició ' +
               'depèn del que va sortir abans.',
          label: 'Arbre sense devolució'
        });
        var figCon = arbol(arbolUrnaGen(cnt, nom, col, 2, true), {
          cap: '<b>Amb</b> devolució: l\'urna torna a tenir ' + tot + ' boles i les dues etapes són idèntiques.',
          label: 'Arbre amb devolució'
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
          ? 'En aquest cas concret les dues respostes coincideixen.'
          : (fVal(pSin) > fVal(pCon)
              ? 'Sense devolució és <b>més</b> probable: ' + fracTxt(pSin) + ' enfront de ' + fracTxt(pCon) + '.'
              : 'Sense devolució és <b>menys</b> probable: ' + fracTxt(pSin) + ' enfront de ' + fracTxt(pCon) + '.');

        return '<div class="ap-grid2">' + figSin + figCon + '</div>' +
          tabla(['Camí', 'Sense devolució', 'Valor', 'Amb devolució', 'Valor'], filas) +
          '<div class="ap-grid2">' +
            tarjeta('Sense devolució', resultado(fracTxt(pSin), preg.lab) +
              '<div class="mx-info" style="font-size:.85rem">Etapes <b>dependents</b>: denominador ' + (tot - 1) +
              ' en la segona etapa.</div>', 'ap-card-avi') +
            tarjeta('Amb devolució', resultado(fracTxt(pCon), preg.lab) +
              '<div class="mx-info" style="font-size:.85rem">Etapes <b>independents</b>: denominador ' + tot +
              ' en les dues etapes.</div>', 'ap-card-ok') +
          '</div>' +
          '<div class="mx-info"><b>Comparació.</b> ' + comentario +
          ' La diferència exacta és ' + K(fracTex(pSin) + ' - ' + fracTex(pCon) + ' = ' + fracTex(difer)) + '.</div>' +
          nota('<b>La regla que es compleix sempre.</b> Sense devolució, treure dos elements <b>del mateix tipus</b> ' +
               'és menys probable que amb devolució, perquè el primer «gasta» un dels favorables. ' +
               'I per això mateix treure dos <b>de tipus diferents</b> és més probable sense devolució.') +
          aviso('<b>Quan l\'urna és enorme.</b> Puja les dues quantitats al màxim i compara: les dues columnes ' +
                'gairebé s\'igualen. Si la població és molt gran respecte a la mostra, extreure sense devolució ' +
                's\'assembla tant a extreure amb devolució que podem tractar les etapes com a independents.');
      });
  };

  /* ==================================================================
     17) barajaFiguras — dos cartas de la baraja (4.5.2.1.1)
     ================================================================== */
  R.barajaFiguras = function (node) {
    shell(node,
      'Dues cartes de la baralla',
      'D\'una baralla espanyola de 40 cartes hi ha 12 figures (sota, cavall i rei de cada pal), 10 cartes de ' +
      'cada pal i 4 asos. S\'extreuen <b>dues cartes</b> i es compara el cas amb reemplaçament (etapes ' +
      'independents) amb el cas sense reemplaçament (etapes dependents). ' +
      'En la manera mixta pots exigir que la primera compleixi una propietat i la segona una altra de diferent.',
      [
        { id: 'modo', label: 'Què es demana', type: 'select', value: 'mismo', options: [
          { value: 'mismo', label: 'Les dues cartes compleixen la propietat A' },
          { value: 'mixto', label: 'La primera compleix A i la segona compleix B' }
        ] },
        { id: 'n', label: 'Cartes de la baralla', type: 'number', min: 4, max: 104, value: 40 },
        { id: 'nA', label: 'Cartes que compleixen A', type: 'number', min: 0, max: 104, value: 12 },
        { id: 'nB', label: 'Cartes que compleixen B (manera mixta)', type: 'number', min: 0, max: 104, value: 10 },
        { id: 'nAB', label: 'Cartes que compleixen A i B (manera mixta)', type: 'number', min: 0, max: 104, value: 1 },
        { type: 'presets', list: [
          { label: 'Dues figures (12 de 40)',
            apply: function (c) { c.modo.value = 'mismo'; c.n.value = 40; c.nA.value = 12; } },
          { label: 'Dos ors (10 de 40)',
            apply: function (c) { c.modo.value = 'mismo'; c.n.value = 40; c.nA.value = 10; } },
          { label: 'Dos asos (4 de 40)',
            apply: function (c) { c.modo.value = 'mismo'; c.n.value = 40; c.nA.value = 4; } },
          { label: 'Primera as i segona d\'ors',
            apply: function (c) { c.modo.value = 'mixto'; c.n.value = 40; c.nA.value = 4; c.nB.value = 10; c.nAB.value = 1; } },
          { label: 'Primera figura i segona de copes',
            apply: function (c) { c.modo.value = 'mixto'; c.n.value = 40; c.nA.value = 12; c.nB.value = 10; c.nAB.value = 3; } }
        ] }
      ],
      function (v) {
        var n = entero(v.n, 4, 104, 'El nombre de cartes');
        var nA = entero(v.nA, 0, 104, 'Les cartes que compleixen A');
        if (nA > n) throw Error('No hi pot haver més cartes favorables (' + nA + ') que cartes a la baralla (' + n + ').');

        if (v.modo === 'mismo') {
          var pCon = fProd(frac(nA, n), frac(nA, n));
          var pSin = nA >= 1 ? fProd(frac(nA, n), frac(nA - 1, n - 1)) : frac(0, 1);

          var raizSin = { lab: '', hijos: [
            { lab: 'A', p: frac(nA, n), color: COL.verde, hijos: [
              { lab: 'A', p: frac(Math.max(nA - 1, 0), n - 1), color: COL.verde, camino: 'A i A' },
              { lab: 'no A', p: frac(n - nA, n - 1), color: COL.gris, camino: 'A i no A' }
            ] },
            { lab: 'no A', p: frac(n - nA, n), color: COL.gris, hijos: [
              { lab: 'A', p: frac(nA, n - 1), color: COL.verde, camino: 'no A i A' },
              { lab: 'no A', p: frac(Math.max(n - nA - 1, 0), n - 1), color: COL.gris, camino: 'no A i no A' }
            ] }
          ] };
          var raizCon = { lab: '', hijos: [
            { lab: 'A', p: frac(nA, n), color: COL.verde, hijos: [
              { lab: 'A', p: frac(nA, n), color: COL.verde, camino: 'A i A' },
              { lab: 'no A', p: frac(n - nA, n), color: COL.gris, camino: 'A i no A' }
            ] },
            { lab: 'no A', p: frac(n - nA, n), color: COL.gris, hijos: [
              { lab: 'A', p: frac(nA, n), color: COL.verde, camino: 'no A i A' },
              { lab: 'no A', p: frac(n - nA, n), color: COL.gris, camino: 'no A i no A' }
            ] }
          ] };

          return '<div class="ap-grid2">' +
            arbol(raizSin, { cap: '<b>Sense</b> reemplaçament: la segona extracció es fa sobre ' + (n - 1) +
                                  ' cartes.', label: 'Arbre sense reemplaçament' }) +
            arbol(raizCon, { cap: '<b>Amb</b> reemplaçament: la baralla torna a tenir ' + n + ' cartes.',
                             label: 'Arbre amb reemplaçament' }) +
            '</div>' +
            '<div class="mx-info"><b>Amb reemplaçament</b> (etapes independents):' +
            KD('P = \\dfrac{' + nA + '}{' + n + '} \\cdot \\dfrac{' + nA + '}{' + n + '} = ' + fracFull(pCon)) +
            '<b>Sense reemplaçament</b> (etapes dependents):' +
            KD('P = \\dfrac{' + nA + '}{' + n + '} \\cdot \\dfrac{' + (nA - 1) + '}{' + (n - 1) + '} = ' + fracFull(pSin)) +
            '</div>' +
            '<div class="ap-grid2">' +
              tarjeta('Amb reemplaçament', resultado(fracTxt(pCon), S.pct(fVal(pCon), 2)), 'ap-card-ok') +
              tarjeta('Sense reemplaçament', resultado(fracTxt(pSin), S.pct(fVal(pSin), 2)), 'ap-card-avi') +
            '</div>' +
            nota('<b>Lectura del resultat.</b> Amb 12 figures de 40 cartes la diferència és ' +
                 '9% enfront de 8,46%: sembla petita, però és <b>sistemàtica</b>. Sense devolució, treure dos ' +
                 'elements del mateix tipus sempre és menys probable, perquè el primer gasta un dels ' +
                 'favorables.') +
            aviso('<b>Comprova amb l\'applet.</b> Baixa el nombre de cartes favorables a 4 (els asos): la ' +
                  'diferència relativa entre els dos casos creix. Com més escàs és el que cerques, més ' +
                  'importa si hi ha devolució o no.');
        }

        /* modo mixto: primera cumple A, segunda cumple B */
        var nB = entero(v.nB, 0, 104, 'Les cartes que compleixen B');
        var nAB = entero(v.nAB, 0, 104, 'Les cartes que compleixen A i B');
        if (nB > n) throw Error('No hi pot haver més cartes de tipus B (' + nB + ') que cartes a la baralla (' + n + ').');
        if (nAB > Math.min(nA, nB))
          throw Error('Les cartes que compleixen A i B no poden ser més que les de A (' + nA + ') ni que les de B (' + nB + ').');

        var pAB = frac(nAB, n), pAnoB = frac(nA - nAB, n), pnoA = frac(n - nA, n);
        var raiz = { lab: '', hijos: [
          { lab: 'A\u2229B', p: pAB, color: COL.morado, hijos: [
            { lab: 'B', p: frac(Math.max(nB - 1, 0), n - 1), color: COL.azul, camino: 'A∩B, després B' },
            { lab: 'no B', p: frac(n - nB, n - 1), color: COL.gris, camino: 'A∩B, després no B' }
          ] },
          { lab: 'A sense B', p: pAnoB, color: COL.verde, hijos: [
            { lab: 'B', p: frac(nB, n - 1), color: COL.azul, camino: 'A sense B, després B' },
            { lab: 'no B', p: frac(Math.max(n - nB - 1, 0), n - 1), color: COL.gris, camino: 'A sense B, després no B' }
          ] },
          { lab: 'no A', p: pnoA, color: COL.gris, hijos: [
            { lab: 'B', p: frac(nB, n - 1), color: COL.azul, camino: 'no A, després B' },
            { lab: 'no B', p: frac(n - nB, n - 1), color: COL.gris, camino: 'no A, després no B' }
          ] }
        ] };

        var c1 = fProd(pAB, frac(Math.max(nB - 1, 0), n - 1));
        var c2 = fProd(pAnoB, frac(nB, n - 1));
        var pSinM = fSuma(c1, c2);
        var pConM = fProd(frac(nA, n), frac(nB, n));
        var indep = (n * nAB === nA * nB);

        return arbol(raiz, {
          cap: 'Sense reemplaçament cal separar la primera etapa en tres casos, perquè la carta que surt ' +
               'pot complir A i B alhora, només A, o cap de les dues.',
          label: 'Arbre de les dues cartes en el mode mixt'
        }) +
          '<div class="mx-info"><b>Amb reemplaçament</b> és immediat, per independència:' +
          KD('P = \\dfrac{' + nA + '}{' + n + '} \\cdot \\dfrac{' + nB + '}{' + n + '} = ' + fracFull(pConM)) +
          '<b>Sense reemplaçament</b> cal separar en dos camins favorables, segons si la primera carta ' +
          'complia també B:' +
          KD('P = \\underbrace{\\dfrac{' + nAB + '}{' + n + '} \\cdot \\dfrac{' + (nB - 1) + '}{' + (n - 1) +
             '}}_{\\text{la primera complia B}} + \\underbrace{\\dfrac{' + (nA - nAB) + '}{' + n +
             '} \\cdot \\dfrac{' + nB + '}{' + (n - 1) + '}}_{\\text{la primera no complia B}} = ' + fracFull(pSinM)) +
          '</div>' +
          '<div class="ap-grid2">' +
            tarjeta('Amb reemplaçament', resultado(fracTxt(pConM), S.pct(fVal(pConM), 3)), 'ap-card-ok') +
            tarjeta('Sense reemplaçament', resultado(fracTxt(pSinM), S.pct(fVal(pSinM), 3)), 'ap-card-avi') +
          '</div>' +
          (fIgual(pSinM, pConM)
            ? bien('<b>Els dos resultats coincideixen</b> ✓ I no és màgia: coincideixen exactament quan les dues ' +
                   'propietats són <b>independents dins d\'una sola carta</b>. La condició és ' +
                   K('n \\cdot |A \\cap B| = |A| \\cdot |B|') + ', i aquí ' +
                   K(n + ' \\cdot ' + nAB + ' = ' + nA + ' \\cdot ' + nB) + '.')
            : nota('Els dos resultats <b>no</b> coincideixen, i això significa que les dues propietats ' +
                   '<b>no són independents</b> dins d\'una mateixa carta: ' +
                   K(n + ' \\cdot ' + nAB + ' \\ne ' + nA + ' \\cdot ' + nB) + '.')) +
          '<div class="mx-info"><b>La clau està en la mitjana.</b> En treure una carta de tipus A, la ' +
          'probabilitat que la segona compleixi B no és sempre la mateixa: és menor quan la primera carta ' +
          'complia també B, i una mica major quan no. Aquesta mitjana ponderada pot compensar exactament el ' +
          'canvi. La condició general és' +
          KD('P_{\\text{sense}} = P_{\\text{amb}} \\iff \\dfrac{|A \\cap B|}{n} = \\dfrac{|A|}{n} \\cdot \\dfrac{|B|}{n}') +
          'que és, literalment, la definició que A i B siguin independents en una sola extracció.</div>' +
          (indep
            ? nota('A la baralla espanyola «ser as» i «ser d\'ors» són independents, perquè la baralla és una ' +
                   'quadrícula perfecta de 4 pals per 10 números: ' + K('\\tfrac{1}{40} = \\tfrac{4}{40} \\cdot \\tfrac{10}{40}') + '.')
            : aviso('Canvia el nombre de cartes que compleixen A i B fins que la igualtat es compleixi: veuràs que hi ha ' +
                    'un únic valor que fa coincidir els dos resultats.'));
      });
  };

  /* ==================================================================
     18) arbolNoUniforme — cuando las ramas no son todas iguales (4.5.3)
     ================================================================== */
  R.arbolNoUniforme = function (node) {
    shell(node,
      'Arbres amb branques desiguals',
      'Es llança un dau. Si surt <b>parell</b> es llança una moneda; si surt <b>senar</b> s\'extreu una bola d\'una ' +
      'urna amb <i>k</i> boles numerades. La segona etapa <b>no és la mateixa</b> en les dues branques: ni té el ' +
      'mateix nombre de resultats ni les mateixes probabilitats. Canvia <i>k</i> i compara la versió agrupada ' +
      '(parell / senar) amb la versió detallada cara a cara.',
      [
        { id: 'k', label: 'Boles de l\'urna (k)', type: 'number', min: 2, max: 6, value: 3 },
        { id: 'det', label: 'Mostra les 6 cares del dau', type: 'check', value: false },
        { id: 'preg', label: 'Succés que vols calcular', type: 'select', value: 'parCara', options: [
          { value: 'parCara', label: 'Surt parell i després cara' },
          { value: 'par', label: 'Surt parell (qualsevol cosa després)' },
          { value: 'imparBola1', label: 'Surt senar i després la bola número 1' },
          { value: 'impar', label: 'Surt senar (qualsevol bola)' },
          { value: 'moneda', label: 'S\'acaba llançant la moneda' }
        ] },
        { type: 'presets', list: [
          { label: 'Urna de 3 boles, versió agrupada',
            apply: function (c) { c.k.value = 3; c.det.checked = false; c.preg.value = 'parCara'; } },
          { label: 'Urna de 2 boles: l\'únic cas equiprobable',
            apply: function (c) { c.k.value = 2; c.det.checked = true; c.preg.value = 'imparBola1'; } },
          { label: 'Urna de 6 boles, detallada cara a cara',
            apply: function (c) { c.k.value = 6; c.det.checked = true; c.preg.value = 'impar'; } },
          { label: 'Urna de 5 boles: branques molt desiguals',
            apply: function (c) { c.k.value = 5; c.det.checked = false; c.preg.value = 'imparBola1'; } }
        ] }
      ],
      function (v) {
        var k = entero(v.k, 2, 6, 'El nombre de boles de l\'urna');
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
          res = pParCara; etq = 'P(parell i cara)';
          calculo = 'P(\\text{parell}) \\cdot P(C \\mid \\text{parell}) = \\tfrac{3}{6} \\cdot \\tfrac{1}{2} = ' + fracFull(res);
        } else if (v.preg === 'par' || v.preg === 'moneda') {
          res = frac(3, 6); etq = v.preg === 'par' ? 'P(par)' : 'P(es llança la moneda)';
          calculo = 'P(\\text{parell}) = \\tfrac{3}{6} = ' + fracFull(res);
        } else if (v.preg === 'imparBola1') {
          res = pImparBola; etq = 'P(senar i bola 1)';
          calculo = 'P(\\text{senar}) \\cdot P(b_1 \\mid \\text{senar}) = \\tfrac{3}{6} \\cdot \\tfrac{1}{' + k +
                    '} = ' + fracFull(res);
        } else {
          res = frac(3, 6); etq = 'P(impar)';
          calculo = 'P(\\text{senar}) = \\tfrac{3}{6} = ' + fracFull(res);
        }

        var nRes = det ? (6 + 3 * k) : (2 + k);
        var pHojaPar = det ? fProd(un6, mitad) : pParCara;
        var pHojaImp = det ? fProd(un6, pBola) : pImparBola;
        var equi = fIgual(pHojaPar, pHojaImp);

        var fig = arbol(raiz, {
          cap: det
            ? 'Versió detallada: les 6 cares, cadascuna amb probabilitat 1/6. Els tres parells obren la moneda ' +
              'i les tres senars obren l\'urna de ' + k + ' boles.'
            : 'Versió agrupada: només importa si el dau és parell o senar, i cada grup té probabilitat 3/6.',
          label: 'Arbre amb branques desiguals',
          pasoY: det ? 46 : 62
        });

        return fig +
          resultado(fracTxt(res) + '  =  ' + nc(fVal(res), 4), etq) +
          '<div class="mx-info"><b>Càlcul.</b>' + KD(calculo) + '</div>' +
          tabla(['Tipus de fulla', 'Quantes hi ha', 'Probabilitat de cadascuna', 'Aporten en total'], [
            ['Acaba en la moneda', det ? '6' : '2', K(fracTex(pHojaPar)),
              K(fracTex(fProd(frac(det ? 6 : 2, 1), pHojaPar)))],
            ['Acaba en l\'urna', det ? String(3 * k) : String(k), K(fracTex(pHojaImp)),
              K(fracTex(fProd(frac(det ? 3 * k : k, 1), pHojaImp)))],
            { celdas: ['Total de fulles', String(nRes), '', K('1')], clase: 'ap-tot' }
          ]) +
          (equi
            ? bien('<b>Cas excepcional.</b> Amb aquestes dades totes les fulles valen el mateix, ' +
                   K(fracTex(pHojaPar)) + ', així que aquí (i només aquí) podries aplicar la regla de Laplace ' +
                   'sobre les ' + nRes + ' fulles. Cambia ' + K('k') + ' i la coincidència desapareix.')
            : S.mal('<b>Les fulles no són equiprobables.</b> Unes valen ' + fracTxt(pHojaPar) + ' i unes altres ' +
                    fracTxt(pHojaImp) + '. Si comptessis «casos favorables entre ' + nRes + '» obtindries un ' +
                    'resultat <b>fals</b>: la regla de Laplace exigeix equiprobabilitat i aquí no n\'hi ha.')) +
          '<div class="mx-info"><b>L\'error clàssic i el seu antídot.</b>' +
          pasos([
            'Error: escriure l\'espai mostral, comptar els elements i dividir. Només val si els elements ' +
              'són equiprobables.',
            'Antídot: dibuixa l\'arbre i <b>multiplica al llarg de cada camí</b>. L\'arbre pondera cada ' +
              'fulla amb el que realment li correspon.',
            'Comprovació: la suma de totes les fulles ha de donar 1, i l\'arbre t\'ho confirma al peu.'
          ]) + '</div>' +
          nota('<b>Per què les dues versions donen el mateix.</b> En la versió agrupada ajuntem les tres cares ' +
               'parelles en una sola branca de probabilitat 3/6, perquè les tres obren exactament la mateixa segona ' +
               'etapa. Agrupar branques equivalents és legítim i estalvia la meitat del dibuix: el que no és ' +
               'legítim és agrupar branques que obren experiments diferents.') +
          aviso('<b>Prova això.</b> Posa ' + K('k = 2') + ' amb les 6 cares visibles: l\'arbre té 12 fulles ' +
                'iguals de 1/12 i Laplace funciona. Posa ' + K('k = 5') + ': hi ha fulles de 1/12 i fulles de 1/30, ' +
                'i qualsevol recompte «a pèl» falla.');
      });
  };

  /* ==================================================================
     19) fermatRoberval — la paradoja de las partidas interrumpidas
     ================================================================== */
  R.fermatRoberval = function (node) {
    shell(node,
      'La paradoxa de les partides que no es juguen',
      'Al jugador 1 li n\'hi ha prou amb una victòria i el jugador 2 en necessita dues. Es juguen <b>com a màxim dues partides</b>: el jugador 1 guanya ' +
      'si en venç alguna. Una forma de comptar diu 3/4 i l\'altra diu 2/3, i totes dues semblen raonables. ' +
      'Tria la versió i mira l\'arbre: només una de les dues respecta l\'equiprobabilitat. ' +
      'Pots canviar la probabilitat que el primer jugador guanyi una partida solta ' +
      '(<code>1/2</code>, <code>0,5</code>, <code>60%</code>).',
      [
        { id: 'ver', label: 'Versió', type: 'select', value: 'comparar', options: [
          { value: 'completo', label: 'Es juguen sempre les dues partides' },
          { value: 'truncado', label: 'S\'atura quan algú guanya' },
          { value: 'comparar', label: 'Compara les dues versions' }
        ] },
        { id: 'p', label: 'Probabilitat que guanyi el jugador 1 una partida', type: 'text', value: '1/2' },
        { type: 'presets', list: [
          { label: 'Cas clàssic: partides equilibrades',
            apply: function (c) { c.ver.value = 'comparar'; c.p.value = '1/2'; } },
          { label: 'Només l\'arbre complet',
            apply: function (c) { c.ver.value = 'completo'; c.p.value = '1/2'; } },
          { label: 'Només l\'arbre truncat (el del raonament erroni)',
            apply: function (c) { c.ver.value = 'truncado'; c.p.value = '1/2'; } },
          { label: 'Jugador 1 més fort: 60%',
            apply: function (c) { c.ver.value = 'comparar'; c.p.value = '60%'; } },
          { label: 'Jugador 1 més feble: 1/3',
            apply: function (c) { c.ver.value = 'comparar'; c.p.value = '1/3'; } }
        ] }
      ],
      function (v) {
        var p = leeProb(v.p, 'La probabilitat de guanyar una partida');
        var q = fResta(frac(1, 1), p);
        var pGana = fSuma(p, fProd(q, p));           /* gana en la 1.ª o pierde y gana en la 2.ª */
        var pPierde = fProd(q, q);

        var raizC = { lab: '', hijos: [
          { lab: 'guanya 1', p: p, color: COL.verde, hijos: [
            { lab: 'guanya 1', p: p, color: COL.verde, camino: 'GG' },
            { lab: 'guanya 2', p: q, color: COL.rojo, camino: 'GP' }
          ] },
          { lab: 'guanya 2', p: q, color: COL.rojo, hijos: [
            { lab: 'guanya 1', p: p, color: COL.verde, camino: 'PG' },
            { lab: 'guanya 2', p: q, color: COL.rojo, camino: 'PP' }
          ] }
        ] };
        var raizT = { lab: '', hijos: [
          { lab: 'guanya 1', p: p, color: COL.verde, camino: 'G (s\'atura)' },
          { lab: 'guanya 2', p: q, color: COL.rojo, hijos: [
            { lab: 'guanya 1', p: p, color: COL.verde, camino: 'PG' },
            { lab: 'guanya 2', p: q, color: COL.rojo, camino: 'PP' }
          ] }
        ] };

        var figC = arbol(raizC, {
          cap: 'Arbre <b>complet</b>: es juguen les dues partides el que passi. Quatre fulles i, si les ' +
               'partides estan equilibrades, les quatre amb la mateixa probabilitat.',
          label: 'Arbre de les dues partides completes'
        });
        var figT = arbol(raizT, {
          cap: 'Arbre <b>truncat</b>: si el jugador 1 guanya la primera, la segona no es juga. Tres fulles, ' +
               'però una val el doble que les altres dues.',
          label: 'Arbre truncat'
        });

        var tabC = tabla(['Resultat', 'Probabilitat', 'Valor', 'Guanya el jugador 1?'], [
          ['GG', K(fracTex(fProd(p, p))), nc(fVal(fProd(p, p)), 4), insignia('sí', 'si')],
          ['GP', K(fracTex(fProd(p, q))), nc(fVal(fProd(p, q)), 4), insignia('sí', 'si')],
          ['PG', K(fracTex(fProd(q, p))), nc(fVal(fProd(q, p)), 4), insignia('sí', 'si')],
          ['PP', K(fracTex(pPierde)), nc(fVal(pPierde), 4), insignia('no', 'no')]
        ]);
        var tabT = tabla(['Resultat', 'Probabilitat real', 'Valor', 'Si es comptés equiprobable'], [
          ['G (s\'atura)', K(fracTex(p)), nc(fVal(p), 4), K('\\tfrac{1}{3}')],
          ['PG', K(fracTex(fProd(q, p))), nc(fVal(fProd(q, p)), 4), K('\\tfrac{1}{3}')],
          ['PP', K(fracTex(pPierde)), nc(fVal(pPierde), 4), K('\\tfrac{1}{3}')]
        ]);

        var out = '';
        if (v.ver === 'completo' || v.ver === 'comparar') {
          out += '<div class="mx-info"><b>Versió completa.</b> L\'espai mostral és ' +
            K('E = \\{GG,\\; GP,\\; PG,\\; PP\\}') + ' i el jugador 1 guanya en els tres primers casos:' +
            KD('P(\\text{guanya el jugador 1}) = ' + fracTex(fProd(p, p)) + ' + ' + fracTex(fProd(p, q)) + ' + ' +
               fracTex(fProd(q, p)) + ' = ' + fracFull(pGana)) + '</div>' + figC + tabC;
        }
        if (v.ver === 'truncado' || v.ver === 'comparar') {
          out += '<div class="mx-info"><b>Versió truncada.</b> Si s\'atura quan algú guanya, el ' +
            'espai mostral sembla ' + K('E = \\{G,\\; PG,\\; PP\\}') + ', amb dos casos favorables de tres. ' +
            'D\'aquí surt el famós ' + K('\\tfrac{2}{3}') + '. Però aquestes tres branques <b>no són ' +
            'equiprobables</b>: la primera acaba abans i s\'emporta ' + K(fracTex(p)) + ' de probabilitat.</div>' +
            figT + tabT;
        }

        out += '<div class="ap-grid2">' +
          tarjeta('Càlcul correcte', resultado(fracTxt(pGana), 'probabilitat que guanyi el jugador 1') +
            nota('S\'obté igual amb els dos arbres: en el truncat, ' +
                 K(fracTex(p) + ' + ' + fracTex(fProd(q, p)) + ' = ' + fracTex(pGana))), 'ap-card-ok') +
          tarjeta('Recompte erroni', resultado('2/3', 'comptar 2 casos entre 3') +
            S.mal('Tracta com a equiprobables tres branques que no ho són. És l\'error de comptar ' +
                  '«casos» sense comprovar que pesen el mateix.'), 'ap-card-ko') +
          '</div>';

        out += '<div class="mx-info"><b>La moralitat, en tres passos.</b>' +
          pasos([
            'Abans d\'explicar, <b>defineix l\'experiment complet</b>: quantes etapes hi ha i quan es para.',
            'No podis branques per a «estalviar»: en truncar, les fulles que queden deixen de tenir el mateix pes.',
            'Si dubtes, pondera: multiplica per les probabilitats de cada branca i suma. El resultat és ' +
              'mateix amb qualsevol arbre ben ponderat, i això és exactament la garantia que busquem.'
          ]) + '</div>' +
          aviso('<b>Comprova la robustesa.</b> Canvia la probabilitat de guanyar una partida a 60% o a 1/3: el ' +
                'resultat correcte canvia (' + fracTxt(pGana) + ' aquí), mentre que el recompte erroni ' +
                'continuaria dient 2/3 en tots els casos. Una resposta que no depèn de les dades sol ' +
                'ser senyal que el raonament està malament.');
        return out;
      });
  };

  /* ==================================================================
     20) entrenador — banco de problemas del tema con respuesta libre
     ================================================================== */

  /* Cada problema devuelve su solución como fracción exacta del núcleo,
     así la comparación con la respuesta del alumno es exacta. */
  var BANCO = [
    { e: 'Una urna té 3 boles vermelles i 5 negres. S\'extreuen dues boles sense devolució. ' +
         'Quina és la probabilitat que siguin de diferent color?',
      r: function () { return fSuma(fProd(frac(3, 8), frac(5, 7)), fProd(frac(5, 8), frac(3, 7))); },
      f: '\\tfrac{3}{8} \\cdot \\tfrac{5}{7} + \\tfrac{5}{8} \\cdot \\tfrac{3}{7}',
      p: 'Hi ha dos camins favorables (vermell-negre i negre-vermell) i se sumen. Sense devolució, el denominador de ' +
         'la segona etapa és 7.' },
    { e: 'La mateixa urna de 3 vermelles i 5 negres, però ara amb devolució. ' +
         'Probabilitat que les dues boles siguin de diferent color?',
      r: function () { return fSuma(fProd(frac(3, 8), frac(5, 8)), fProd(frac(5, 8), frac(3, 8))); },
      f: '\\tfrac{3}{8} \\cdot \\tfrac{5}{8} + \\tfrac{5}{8} \\cdot \\tfrac{3}{8}',
      p: 'Amb devolució les dues etapes són independents: el denominador torna a ser 8.' },
    { e: 'En un calaix hi ha 4 mitjons negres i 6 blaus. N\'agafes dos sense mirar. ' +
         'Probabilitat que formin parella, és a dir, que siguin del mateix color?',
      r: function () { return fSuma(fProd(frac(4, 10), frac(3, 9)), fProd(frac(6, 10), frac(5, 9))); },
      f: '\\tfrac{4}{10} \\cdot \\tfrac{3}{9} + \\tfrac{6}{10} \\cdot \\tfrac{5}{9}',
      p: 'Dos camins: negre-negre i blau-blau. En agafar el primer ja no el retornes.' },
    { e: 'Es llança una moneda: amb cara s\'extreu una bola d\'una urna amb 3 blanques i 2 negres, ' +
         'i amb creu d\'una altra urna amb 4 blanques i 1 negra. Probabilitat d\'obtenir bola blanca?',
      r: function () { return fSuma(fProd(frac(1, 2), frac(3, 5)), fProd(frac(1, 2), frac(4, 5))); },
      f: '\\tfrac{1}{2} \\cdot \\tfrac{3}{5} + \\tfrac{1}{2} \\cdot \\tfrac{4}{5}',
      p: 'La primera etapa tria l\'urna i la segona extreu la bola. Se sumen els dos camins que acaben en blanca.' },
    { e: 'Dues urnes: la primera amb 2 blanques i 12 negres, la segona amb 3 blanques i 10 negres. ' +
         'Es tria una a l\'atzar amb una moneda i s\'extreu una bola. Probabilitat que sigui negra?',
      r: function () { return fSuma(fProd(frac(1, 2), frac(12, 14)), fProd(frac(1, 2), frac(10, 13))); },
      f: '\\tfrac{1}{2} \\cdot \\tfrac{12}{14} + \\tfrac{1}{2} \\cdot \\tfrac{10}{13}',
      p: 'Compte amb els totals: 14 boles a la primera urna i 13 a la segona.' },
    { e: 'D\'una baralla espanyola de 40 cartes s\'extreuen dues cartes sense reemplaçament. ' +
         'Probabilitat que les dues siguin figures (hi ha 12 figures)?',
      r: function () { return fProd(frac(12, 40), frac(11, 39)); },
      f: '\\tfrac{12}{40} \\cdot \\tfrac{11}{39}',
      p: 'En no retornar la primera figura queden 11 figures entre 39 cartes.' },
    { e: 'La mateixa baralla de 40 cartes, però retornant la primera carta i barallant. ' +
         'Probabilitat que les dues cartes extretes siguin figures?',
      r: function () { return fProd(frac(12, 40), frac(12, 40)); },
      f: '\\tfrac{12}{40} \\cdot \\tfrac{12}{40}',
      p: 'Amb devolució la baralla torna a estar completa: les dues etapes són idèntiques i independents.' },
    { e: 'D\'una baralla de 40 cartes s\'extreuen dues sense reemplaçament. Probabilitat que la primera ' +
         'sigui un as i la segona sigui d\'ors?',
      r: function () {
        return fSuma(fProd(frac(1, 40), frac(9, 39)), fProd(frac(3, 40), frac(10, 39)));
      },
      f: '\\tfrac{1}{40} \\cdot \\tfrac{9}{39} + \\tfrac{3}{40} \\cdot \\tfrac{10}{39}',
      p: 'Separa segons si l\'as era l\'as d\'ors (1 carta) o no (3 cartes): els ors que queden canvien.' },
    { e: 'Una urna té 2 boles blanques i 2 blaves. S\'extreuen dues boles sense devolució. ' +
         'Probabilitat que les dues siguin blanques?',
      r: function () { return fProd(frac(2, 4), frac(1, 3)); },
      f: '\\tfrac{2}{4} \\cdot \\tfrac{1}{3}',
      p: 'Després de treure una blanca només queda una blanca entre 3 boles.' },
    { e: 'Urna amb 3 boles vermelles i 3 blaves. S\'extreuen tres boles sense devolució. ' +
         'Probabilitat que les tres siguin del mateix color?',
      r: function () {
        var t = fProd(fProd(frac(3, 6), frac(2, 5)), frac(1, 4));
        return fSuma(t, t);
      },
      f: '2 \\cdot \\tfrac{3}{6} \\cdot \\tfrac{2}{5} \\cdot \\tfrac{1}{4}',
      p: 'Dos camins complets: vermell-vermell-vermell i blau-blau-blau, i cadascun multiplica tres fraccions.' },
    { e: 'Es llança un dau i després una moneda. Probabilitat d\'obtenir número parell i cara?',
      r: function () { return fProd(frac(3, 6), frac(1, 2)); },
      f: '\\tfrac{3}{6} \\cdot \\tfrac{1}{2}',
      p: 'Les dues etapes són independents: es multipliquen al llarg del camí.' },
    { e: 'S\'observa l\'última xifra del número premiat de la loteria. Sigui A = «la xifra és múltiple de 3» ' +
         '(inclou el 0) i B = «la xifra és major que 7». Quant val P(A unió B)?',
      r: function () { return fResta(fSuma(frac(4, 10), frac(2, 10)), frac(1, 10)); },
      f: 'P(A) + P(B) - P(A \\cap B) = \\tfrac{4}{10} + \\tfrac{2}{10} - \\tfrac{1}{10}',
      p: 'A = {0, 3, 6, 9} i B = {8, 9}. El 9 està en els dos, així que cal restar-ho una vegada.' },
    { e: 'Es llança un dau. Sigui A = «surt parell» i B = «surt major que 4». ' +
         'Quant val P((A unió B) complementari)?',
      r: function () { return frac(2, 6); },
      f: 'P\\big((A \\cup B)\\,\\!\'\\big) = 1 - P(A \\cup B) = 1 - \\tfrac{4}{6}',
      p: 'A = {2, 4, 6} i B = {5, 6}, per tant A unió B = {2, 4, 5, 6}. Fora queden l\'1 i el 3.' },
    { e: 'Al jugador A li n\'hi ha prou amb una victòria i el jugador B en necessita dues; juguen com a màxim dues partides i ' +
         'tenen la mateixa força. Quina és la probabilitat que guanyi A?',
      r: function () { return fSuma(frac(1, 2), fProd(frac(1, 2), frac(1, 2))); },
      f: '\\tfrac{1}{2} + \\tfrac{1}{2} \\cdot \\tfrac{1}{2}',
      p: 'Guanya en la primera partida, o perd la primera i guanya la segona. No és 2/3: les tres branques del ' +
         'arbre truncat no són equiprobables.' }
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
      return '<span class="ap-kv">Encerts: <b>' + aciertos + '</b> de <b>' + intentos + '</b></span>' +
             '<span class="ap-kv">Problema <b>' + (pos + 1) + '</b> de <b>' + BANCO.length + '</b></span>';
    }

    function pinta() {
      var c = BANCO[orden[pos]];
      n.innerHTML =
        '<h4 class="mx-title">Applet · Entrenador de problemes de probabilitat</h4>' +
        '<div class="mx-instr">' + BANCO.length + ' problemes del tema, en ordre aleatori. ' +
        'Escriu el teu resultat com a <b>fracció</b>, com a <b>decimal amb coma</b> o com a <b>percentatge</b>: ' +
        '<code>15/28</code>, <code>0,5357</code>, <code>53,57%</code>. S\'admet qualsevol fracció ' +
        'equivalent, així que no cal simplificar. Si t\'equivoques veuràs la fórmula correcta i la pista.</div>' +
        '<div class="ap-kvs">' + marcador() + '</div>' +
        '<div class="ap-enun">' + esc(c.e) + '</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>La teva resposta (fracció, decimal o percentatge)</span>' +
            '<input class="mx-in" type="text" id="entResp" value="' + esc(ultima) + '"></label>' +
        '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="comp">Comprova</button>' +
          '<button type="button" class="ap-chip" data-a="pista">Visualitza la pista</button>' +
          '<button type="button" class="ap-chip" data-a="sig">Següent problema</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';

      var out = n.querySelector('.mx-out');
      var inp = n.querySelector('#entResp');
      out.innerHTML = '<div class="mx-info">Dibuixa l\'arbre al teu quadern, calcula i escriu el resultat a dalt.</div>';

      n.querySelector('[data-a="comp"]').addEventListener('click', function () {
        var correcto = c.r();
        var dada;
        try {
          dada = leeProb(inp.value, 'La teva resposta');
        } catch (err) {
          out.innerHTML = '<div class="mx-bad ap-err">' + esc(err.message) +
            ' Escriu una probabilitat entre 0 i 1, per exemple 15/28, 0,5357 o 53,57%.</div>';
          return;
        }
        /* Se acepta la fracción exacta o un decimal redondeado a 4 cifras */
        var ok = fIgual(dada, correcto) || Math.abs(fVal(dada) - fVal(correcto)) < 5e-5;
        if (!resuelto) { intentos++; if (ok) aciertos++; resuelto = true; }
        ultima = String(inp.value);
        out.innerHTML = S.texifica(
          '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' +
            (ok ? 'Correcte.' : 'No és correcte.') + '</div>' +
          '<div class="mx-info"><b>Com es calcula:</b>' + KD(c.f + ' = ' + fracFull(correcto)) + '</div>' +
          '<div class="mx-info"><b>La clau:</b> ' + c.p + '</div>' +
          (ok ? ''
              : '<div class="mx-info">La resposta val ' + nc(fVal(dada), 4) + ' i la correcta és ' +
                fracTxt(correcto) + ' = ' + nc(fVal(correcto), 4) + '. ' +
                'Repassa si has multiplicat al llarg del camí i sumat entre camins.</div>'));
        S.tex(out);
        var kv = n.querySelector('.ap-kvs');
        if (kv) kv.innerHTML = marcador();
      });

      n.querySelector('[data-a="pista"]').addEventListener('click', function () {
        out.innerHTML = S.texifica('<div class="mx-info"><b>Pista:</b> ' + c.p + '</div>');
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
