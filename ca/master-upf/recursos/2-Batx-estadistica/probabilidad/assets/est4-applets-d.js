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
    var E = S.conjunto(txt, 24, 'L\'espai mostral E');
    if (E.length < 2)
      throw Error('L\'espai mostral necessita almenys 2 resultats. Escriu per exemple: 1 2 3 4 5 6');
    return E;
  }
  /* Suceso escrito por el alumno: subconjunto de E */
  function leeSub(txt, E, nombre) {
    var A = S.conjunto(txt, 24, nombre);
    A.forEach(function (x) {
      if (E.indexOf(x) < 0)
        throw Error('L\'element ' + x + ' de ' + nombre + ' no està en E = ' + setTxt(E, E) +
                    '. Un esdeveniment només pot contenir resultats de l\'espai mostral.');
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
      throw Error('No puc condicionar a ' + quien + ': aquest grup no té cap cas, ' +
                  'i condicionar a un succés de probabilitat zero no té sentit. ' +
                  'Puja algun dels recomptes d\'aquest grup.');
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
    'Escriu els elements separats per espais o comes; les claus són opcionals. ' +
    'Exemples vàlids: <code>1 2 3 4 5 6</code>, <code>{2, 4, 6}</code>, <code>NN NÑ ÑN ÑÑ</code>.';
  var FORMATO_P =
    'Les probabilitats es poden escriure de tres maneres: decimal <code>0,25</code>, ' +
    'fracció <code>1/4</code> o percentatge <code>25%</code>.';
  var FORMATO_CAUSAS =
    'Escriu <b>una causa per línia</b> amb tres dades separades per punt i coma: nom, ' +
    'probabilitat a priori i probabilitat condicionada de l\'efecte. ' +
    'Exemple literal: <code>Factoria 1; 60%; 1%</code>. Admet també <code>0,6</code> i <code>3/5</code>.';

  /* --- lectura de un sistema de causas escrito en un área de texto --- */
  function leeCausas(txt, exigeUno) {
    var lineas = String(txt == null ? '' : txt).split(/\n+/);
    var out = [];
    lineas.forEach(function (ln) {
      var s = ln.trim();
      if (!s) return;
      var p = s.split(';');
      if (p.length < 3)
        throw Error('Cada línia necessita tres dades separades per punt i coma, així: ' +
                    'Factoria 1; 60%; 1%. La línia «' + s + '" no els té.');
      var nom = p[0].trim() || ('Causa ' + (out.length + 1));
      out.push({
        lab: nom,
        prior: leeP(p[1], 'La probabilitat a priori de ' + nom),
        cond: leeP(p[2], 'La probabilitat condicionada de ' + nom)
      });
    });
    if (out.length < 2)
      throw Error('Escriu almenys dues causes, una per línia. Exemple: Factoria 1; 60%; 1%');
    if (out.length > 6)
      throw Error('Aquest applet treballa amb un màxim de 6 causes: amb més, l\'arbre deixa de llegir-se.');
    if (exigeUno !== false) {
      var s1 = sumaF(out.map(function (c) { return c.prior; }));
      if (!fIgual(s1, UNO))
        throw Error('Les probabilitats a priori sumen ' + fracTxt(s1) + ' = ' + nc(fVal(s1), 4) +
                    ' i han de sumar exactament 1: les causes han de cobrir tots els casos sense solapar-se. ' +
                    'Revisa els percentatges de l\'enunciat.');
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
      html: tabla(['Causa', 'A priori $P(A_i)$', 'Verosimilitud $P(' + efecto + '\\mid A_i)$',
                   'Producte', 'A posteriori $P(A_i \\mid ' + efecto + ')$'], filas),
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
      cap: opts.cap || ('Primer nivell: la partició de causes, les probabilitats de la qual sumen 1. ' +
        'Segon nivell: les condicionades $P(' + efecto + ' \\mid A_i)$. ' +
        'Cada fulla és el producte del camí.'),
      label: opts.label || 'Arbre de probabilitat total',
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
      '<b>Control de la mitjana ponderada.</b> ' +
      K('\\min_i P(' + efecto + ' \\mid A_i) \\le P(' + efecto + ') \\le \\max_i P(' + efecto + ' \\mid A_i)') +
      ': ' + K(S.kf(mn, 4) + ' \\le ' + S.kf(t, 4) + ' \\le ' + S.kf(mx, 4)) + ' ' +
      (ok ? '✓ El resultat és una mitjana ponderada de les condicionades, així que ha de caure entre la menor i la major.'
          : '✗ Alguna cosa no quadra: revisa les dades.'));
  }

  /* Tabla de contingencia a partir de los cuatro recuentos.
     A = primera fila, B = primera columna. */
  function contDe(n11, n12, n21, n22, labA, labB, marca) {
    return contingencia({
      cols: [labB + ' sí', labB + ' no'],
      filas: [
        { lab: labA + ' sí', celdas: [n11, n12] },
        { lab: labA + ' no', celdas: [n21, n22] }
      ],
      capC: labB, capF: labA,
      resalta: marca,
      cap: 'Els totals de fila i de columna són els denominadors de probabilitats ' +
           'condicionades: condicionar és triar una banda de la taula.'
    });
  }

  /* ==================================================================
     1) condicional — qué significa condicionar (4.8.1)
     ================================================================== */
  R.condicional = function (node) {
    shell(node,
      'Què significa condicionar',
      'Condicionar no és multiplicar ni dividir per un nombre màgic: és <b>canviar d\'univers</b>. ' +
      'Quan se sap que ha passat $A$, tot el que queda fora de $A$ deixa d\'existir i el nou espai ' +
      'mostral és $E\' = A$. D\'aquí surt la versió de Laplace ' +
      '$P(B \\mid A) = \\dfrac{n(A \\cap B)}{n(A)}$. ' + FORMATO_SET + ' ' +
      'Canvia $E$, $A$ i $B$ i compara $P(B)$ amb $P(B \\mid A)$.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succes A (el que ja saps)', type: 'text', value: '2 4 6' },
        { id: 'B', label: 'Successiu B (el que preguntes)', type: 'text', value: '4 5 6' },
        { type: 'presets', list: [
          { label: 'Atès: major que 3 sabent que és parell',
            title: 'A = par, B = mayor que 3',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Família amb dos fills: almenys una nena',
            title: 'E = NN NÑ ÑN ÑÑ; A = al menys una nena; B = las dues nenes',
            apply: function (c) { c.E.value = 'NN NÑ ÑN ÑÑ'; c.A.value = 'NÑ ÑN ÑÑ'; c.B.value = 'ÑÑ'; } },
          { label: 'Dau: cosí sabent que és senar',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 3 5'; } },
          { label: 'Boles de l\'1 al 10: múltiple de 3 sabent que és parell',
            apply: function (c) { c.E.value = '1 2 3 4 5 6 7 8 9 10'; c.A.value = '2 4 6 8 10'; c.B.value = '3 6 9'; } },
          { label: 'Condicionar a alguna cosa que no canvia res',
            title: 'A i B independents: P(B | A) = P(B)',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 4'; c.B.value = '2 4 6'; } },
          { label: 'Successos incompatibles: P(B | A) = 0',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
        if (!A.length)
          throw Error('El succés A no pot estar buit: no es pot condicionar a una cosa impossible. ' +
                      'Escriu almenys un resultat, per exemple 2 4 6.');
        var In = ordena(I(A, B), E);
        var pB = pLap(B, E), pA = pLap(A, E), pIn = pLap(In, E);
        var pBA = razon(In.length, A.length, 'A');
        var pAB = B.length ? frac(In.length, B.length) : null;

        var figIni = venn({
          n: 2, pinta: ['b', 'ab'], color: COL.azulClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Univers de partida: tot $E$, amb ' + E.length + ' resultats. La zona ombrejada és $B$.',
          label: 'Diagrama de Venn abans de condicionar'
        });
        var figCond = venn({
          n: 2, pinta: ['a', 'ab'], color: COL.naranjaClaro,
          A: A, B: B, E: E.length <= 12 ? E : null,
          cap: 'Univers nou: $E\' = A$, amb ' + A.length + ' resultats. Dins aquesta zona, els favorables ' +
               'a $B$ són els ' + In.length + ' de $A \\cap B$.',
          label: 'Diagrama de Venn després de condicionar a A'
        });

        var tab = tabla(['Succes', 'Elements', 'Casos', 'Probabilitat'], [
          [K('E'), K(setTex(E, E)), String(E.length), K('1')],
          [K('A'), K(setTex(A, E)), String(A.length), K(fracTex(pA))],
          [K('B'), K(setTex(B, E)), String(B.length), K(fracTex(pB))],
          { celdas: [K('A \\cap B'), K(setTex(In, E)), String(In.length), K(fracTex(pIn))], clase: 'ap-hi' }
        ]);

        var comp = barras({
          items: [
            { lab: 'P(B)', valor: fVal(pB), txt: fracTxt(pB) + ' = ' + nc(fVal(pB), 4), color: COL.azul,
              nota: B.length + ' de ' + E.length + ' resultats de E' },
            { lab: 'P(B | A)', valor: fVal(pBA), txt: fracTxt(pBA) + ' = ' + nc(fVal(pBA), 4), color: COL.naranja,
              nota: In.length + ' de ' + A.length + ' resultats de A' }
          ],
          max: 1,
          cap: 'La informació canvia la probabilitat perquè canvia el <b>denominador</b>: ' +
               'ja no es compta sobre $E$, sinó sobre $A$.'
        });

        var sube = fVal(pBA) - fVal(pB);
        var lectura = Math.abs(sube) < 1e-12
          ? bien('Aquí ' + K('P(B \\mid A) = P(B)') + ': saber que heu passat $A$ <b>no aporta informació</b> ' +
                 'sobre $B$. Aquests dos successos són <b>independents</b>.')
          : (sube > 0
            ? nota('La probabilitat <b>súvol</b>: de ' + K(fracTex(pB)) + ' a ' + K(fracTex(pBA)) +
                   '. Saber que ha passat $A$ fa més creïble $B$, de manera que els esdeveniments són <b>dependents</b>.')
            : nota('La probabilitat <b>baixa</b>: de ' + K(fracTex(pB)) + ' a ' + K(fracTex(pBA)) +
                   '. Saber que ha passat $A$ fa menys creïble $B$, de manera que els esdeveniments són <b>dependents</b>.'));

        return figIni + figCond + tab + comp +
          resultado(fracTxt(pBA) + '  =  ' + nc(fVal(pBA), 4), 'P(B | A), la probabilitat de B sabent que ha ocorregut A') +
          '<div class="mx-info"><b>Càlcul pas a pas.</b>' +
          pasos([
            'Canvi d\'univers: ' + K('E\' = A = ' + setTex(A, E)) + ', que té ' + A.length + ' casos possibles.',
            'Dins d\'aquest univers, els favorables a $B$ són ' + K('A \\cap B = ' + setTex(In, E)) +
              ', és a dir ' + In.length + ' casos.',
            'Aplico Laplace en l\'univers nou: ' +
              KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{' + In.length + '}{' + A.length +
                 '} = ' + fracFull(pBA))
          ]) + '</div>' +
          lectura +
          (pAB
            ? nota('<b>No confonguis l\'ordre.</b> ' + K('P(B \\mid A) = ' + fracTex(pBA)) + ' però ' +
                   K('P(A \\mid B) = ' + fracTex(pAB)) + '. Mateix numerador ' + K('n(A \\cap B) = ' + In.length) +
                   ', diferent denominador: el condicionament <b>no és simètric</b>.')
            : '') +
          aviso('<b>El denominador mana.</b> Condicionar a un esdeveniment de probabilitat zero no té sentit, ' +
                'igual que no té sentit preguntar «sabent que ha ocorregut una cosa impossible». ' +
                'Per això la fórmula exigeix ' + K('P(A) > 0') + '.');
      });
  };

  /* ==================================================================
     2) clase22 — la clase de 22 estudiantes (4.8.2.1)
     ================================================================== */
  R.clase22 = function (node) {
    shell(node,
      'La classe de 22 estudiants',
      'En una classe de 22 estudiants, 7 són aficionats al bàsquet, 12 al futbol i 6 als dos esports. ' +
      'La convenció matemàtica és que <b>els 7 inclouen els 6</b>: si es llegeixen com «7 només de bàsquet», ' +
      'surt $7 + 12 + 6 = 25 > 22$ i el problema es bloqueja. ' +
      'Escriu les quatre dades com a nombres sencers, per exemple <code>22</code>, <code>7</code>, ' +
      '<code>12</code> i <code>6</code>, i la miniaplicació construeix la taula de contingència per diferències.',
      [
        { id: 'tot', label: 'Total de persones', type: 'number', min: 2, max: 500, value: 22 },
        { id: 'nA', label: 'Compleixen A (baloncesto)', type: 'number', min: 0, max: 500, value: 7 },
        { id: 'nB', label: 'Compleixen B (fútbol)', type: 'number', min: 0, max: 500, value: 12 },
        { id: 'nAB', label: 'Compleixen les dues coses', type: 'number', min: 0, max: 500, value: 6 },
        { id: 'labA', label: 'Nom de l\'A', type: 'text', value: 'Bàsquet' },
        { id: 'labB', label: 'Nom de B', type: 'text', value: 'Futbol' },
        { type: 'presets', list: [
          { label: 'Classe de 22: bàsquet i futbol',
            apply: function (c) {
              c.tot.value = 22; c.nA.value = 7; c.nB.value = 12; c.nAB.value = 6;
              c.labA.value = 'Bàsquet'; c.labB.value = 'Futbol';
            } },
          { label: 'Autobús de 32 viatgers',
            title: '18 treballaran, 19 homes, 10 homes que treballaran',
            apply: function (c) {
              c.tot.value = 32; c.nA.value = 19; c.nB.value = 18; c.nAB.value = 10;
              c.labA.value = 'Home'; c.labB.value = 'Treballarà';
            } },
          { label: 'Vacances: 30 enquestes',
            title: '17 platja, 8 muntanya, 5 reparteixen',
            apply: function (c) {
              c.tot.value = 30; c.nA.value = 8; c.nB.value = 17; c.nAB.value = 5;
              c.labA.value = 'Muntanya'; c.labB.value = 'Platja';
            } },
          { label: 'Quadre de 16 boles',
            title: '6 vermelles, 8 numerades amb 1, 3 vermelles numerades amb 1',
            apply: function (c) {
              c.tot.value = 16; c.nA.value = 6; c.nB.value = 8; c.nAB.value = 3;
              c.labA.value = 'Vermella'; c.labB.value = 'Numerada amb 1';
            } },
          { label: 'Idiomes: 33 persones',
            title: '18 dones, 10 parlen dos idiomes, 4 dones que els parlen',
            apply: function (c) {
              c.tot.value = 33; c.nA.value = 18; c.nB.value = 10; c.nAB.value = 4;
              c.labA.value = 'Dona'; c.labB.value = 'Dos idiomes';
            } }
        ] }
      ],
      function (v) {
        var tot = cuenta(v.tot, 'El total de persones', 500);
        var nA = cuenta(v.nA, 'El nombre de persones que compleixen A', 500);
        var nB = cuenta(v.nB, 'El nombre de persones que compleixen B', 500);
        var nAB = cuenta(v.nAB, 'El nombre de persones que compleixen les dues coses', 500);
        var labA = String(v.labA || 'A').trim() || 'A';
        var labB = String(v.labB || 'B').trim() || 'B';
        if (tot < 2) throw Error('Fan falta almenys 2 persones per a poder triar una a l\'atzar.');
        if (nAB > nA || nAB > nB)
          throw Error('Els que compleixen les dues coses (' + nAB + ') no poden ser més que els de A (' + nA +
                      ') ni que els de B (' + nB + '): recorda que els recomptes d\'A i de B ja inclouen als de la intersecció.');
        if (nA > tot || nB > tot)
          throw Error('Ni A ni B poden tenir més casos que el total (' + tot + ').');
        var n11 = nAB, n12 = nA - nAB, n21 = nB - nAB, n22 = tot - nA - nB + nAB;
        if (n22 < 0)
          throw Error('Amb aquestes dades farien falta almenys ' + (nA + nB - nAB) + ' persones i només hi ha ' + tot +
                      '. Si heu llegit «' + nA + ' només de A», recorda que la convenció és que els ' + nA +
                      ' inclouen a els ' + nAB + ' que compleixen les dues coses.');

        var tab = contingencia({
          cols: [labB + ' sí', labB + ' no'],
          filas: [
            { lab: labA + ' sí (A)', celdas: [n11, n12] },
            { lab: labA + ' no (A\u2032)', celdas: [n21, n22] }
          ],
          capC: labB, capF: labA,
          resalta: [{ fila: 0 }],
          cap: 'Les cel·les s\'obtenen per diferències: ' + nA + ' \u2212 ' + nAB + ' = ' + n12 + ', ' +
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
              nota: 'sense informació: ' + nB + ' de ' + tot },
            { lab: 'P(B | A)', valor: fVal(pBA), txt: fracTxt(pBA) + ' = ' + nc(fVal(pBA), 3), color: COL.verde,
              nota: 'primera fila: ' + nAB + ' de ' + nA },
            { lab: 'P(B | A\u2032)', valor: fVal(pBnoA), txt: fracTxt(pBnoA) + ' = ' + nc(fVal(pBnoA), 3),
              color: COL.rojo, nota: 'segona fila: ' + n21 + ' de ' + (tot - nA) }
          ],
          max: 1,
          cap: 'Tres probabilitats del mateix esdeveniment $B$, calculades en tres universos diferents.'
        });

        return tab + comp +
          '<div class="mx-info"><b>a) ' + esc(labB) + ' sabent que sí ' + esc(labA.toLowerCase()) + '.</b> ' +
          'Condicionar a $A$ és mirar <b>només la primera fila</b>, el total de la qual és ' + nA + ':' +
          KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{' + nAB + '}{' + nA + '} = ' + fracFull(pBA)) +
          '</div>' +
          '<div class="mx-info"><b>b) ' + esc(labB) + ' sabent que no ' + esc(labA.toLowerCase()) + '.</b> ' +
          'Condicionar a $A\'$ és mirar <b>només la segona fila</b>, el total de la qual és ' + (tot - nA) + ':' +
          KD('P(B \\mid A\') = \\frac{n(A\' \\cap B)}{n(A\')} = \\frac{' + n21 + '}{' + (tot - nA) +
             '} = ' + fracFull(pBnoA)) + '</div>' +
          resultado(fracTxt(pBA) + '  i  ' + fracTxt(pBnoA), 'P(B | A) y P(B | A\u2032)') +
          (indep
            ? bien('<b>Comprovació de la dependència.</b> ' +
                   K('P(A) \\cdot P(B) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pB) + ' = ' + fracTex(fProd(pA, pB))) +
                   ' i ' + K('P(A \\cap B) = ' + fracTex(pIn)) + '. Coincideixen: amb aquestes dades els successos són ' +
                   '<b>independents</b> i la informació no canvia res.')
            : mal('<b>Comprovació de la dependència.</b> ' +
                  K('P(A) \\cdot P(B) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pB) + ' = ' +
                    S.kf(fVal(fProd(pA, pB)), 4)) + ' enfront de ' +
                  K('P(A \\cap B) = ' + fracTex(pIn) + ' = ' + S.kf(fVal(pIn), 4)) +
                  '. No coincideixen, després els esdeveniments són <b>dependents</b>: la informació sí que modifica el resultat.')) +
          nota('<b>Per què la taula és un pas previ obligatori.</b> Amb la taula davant l\'enunciat deixa de deixar de ' +
               'ser ambigu: es veu que els ' + nA + ' de A es reparteixen en ' + n11 + ' i ' + n12 + ', i cada ' +
               'apartat es llegeix triant una fila o una columna. Sense taula, la majoria dels errors vénen de ' +
               'dividir pel total general (' + tot + ') en lloc de pel total de la banda elegida.');
      });
  };

  /* ==================================================================
     3) condProb — la fórmula general con probabilidades (4.8.2.2)
     ================================================================== */
  R.condProb = function (node) {
    shell(node,
      'La fórmula general amb probabilitats',
      'S\'està dividint el numerador i el denominador de la versió del Laplace entre $n(E)$ s\'obté la fórmula ' +
      'que val <b>sempre</b>, hi hagi o no equiprobabilidad: ' +
      '$P(B \\mid A) = \\dfrac{P(A \\cap B)}{P(A)}$ amb $P(A) > 0$. ' + FORMATO_P + ' ' +
      'Escriu <code>0,2</code> a $P(A)$ i <code>0,05</code> a $P(A \\cap B)$.',
      [
        { id: 'pA', label: 'P(A)', type: 'text', value: '0,2' },
        { id: 'pB', label: 'P(B)', type: 'text', value: '0,15' },
        { id: 'pAB', label: 'P(A \u2229 B)', type: 'text', value: '0,05' },
        { type: 'presets', list: [
          { label: 'Hipertensió i malaltia cardíaca',
            title: 'P(A) = 0,2 y P(A ∩ B) = 0,05',
            apply: function (c) { c.pA.value = '0,2'; c.pB.value = '0,15'; c.pAB.value = '0,05'; } },
          { label: 'Classe de 22: bàsquet i futbol',
            apply: function (c) { c.pA.value = '7/22'; c.pB.value = '12/22'; c.pAB.value = '6/22'; } },
          { label: 'Hospital: nen i ulls blaus',
            apply: function (c) { c.pA.value = '0,525'; c.pB.value = '0,295'; c.pAB.value = '0,105'; } },
          { label: 'Successos independents',
            title: 'P(A) = 0,5, P(B) = 0,4, P(A ∩ B) = 0,2',
            apply: function (c) { c.pA.value = '0,5'; c.pB.value = '0,4'; c.pAB.value = '0,2'; } },
          { label: 'Successos incompatibles',
            apply: function (c) { c.pA.value = '0,3'; c.pB.value = '0,45'; c.pAB.value = '0'; } },
          { label: 'Inclusió: B dins d\'A',
            apply: function (c) { c.pA.value = '0,6'; c.pB.value = '0,25'; c.pAB.value = '0,25'; } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pA, 'P(A)');
        var pB = leeP(v.pB, 'P(B)');
        var pAB = leeP(v.pAB, 'P(A \u2229 B)');
        if (fVal(pAB) > fVal(pA) + 1e-12 || fVal(pAB) > fVal(pB) + 1e-12)
          throw Error('La intersecció no pot ser més probable que els successos que la formen: fa falta ' +
                      'P(A \u2229 B) \u2264 P(A) y P(A \u2229 B) \u2264 P(B). ' +
                      'Baixa P(A ∩ B) o puja P(A) i P(B).');
        if (fIgual(pA, CERO))
          throw Error('Amb P(A) = 0 no es pot condicionar a A: no té sentit preguntar «sabent que ha ' +
                      'ocorregut una cosa impossible». Escriu un valor més gran que 0 en P(A).');
        var pBA = fDiv(pAB, pA);
        var pAcondB = fIgual(pB, CERO) ? null : fDiv(pAB, pB);
        var pUn = fResta(fSuma(pA, pB), pAB);

        var tab = tabla(['Quantitat', 'Valor exacte', 'Decimal', 'Percentatge'], [
          [K('P(A)'), K(fracTex(pA)), nc(fVal(pA), 4), pct(fVal(pA), 2)],
          [K('P(B)'), K(fracTex(pB)), nc(fVal(pB), 4), pct(fVal(pB), 2)],
          [K('P(A \\cap B)'), K(fracTex(pAB)), nc(fVal(pAB), 4), pct(fVal(pAB), 2)],
          { celdas: [K('P(B \\mid A)'), K(fracTex(pBA)), nc(fVal(pBA), 4), pct(fVal(pBA), 2)], clase: 'ap-hi' },
          pAcondB
            ? [K('P(A \\mid B)'), K(fracTex(pAcondB)), nc(fVal(pAcondB), 4), pct(fVal(pAcondB), 2)]
            : [K('P(A \\mid B)'), 'no definida', '\u2014', '\u2014'],
          [K('P(A \\cup B)'), K(fracTex(pUn)), nc(fVal(pUn), 4), pct(fVal(pUn), 2)]
        ]);

        var fig = venn({
          n: 2, pinta: ['ab'], color: COL.verdeClaro,
          cap: 'El numerador de les dues condicionades és el mateix: la zona comuna $A \\cap B$. ' +
               'El que canvia és el <b>denominador</b>, és a dir, el cercle que es pren com a univers.',
          label: 'Diagrama de Venn de la intersecció'
        });

        var deriv =
          '<div class="mx-info"><b>De Laplace a la fórmula general.</b> Es divideix un numerador i denominador entre $n(E)$:' +
          KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{n(A \\cap B)/n(E)}{n(A)/n(E)} = ' +
             '\\frac{P(A \\cap B)}{P(A)}') +
          'La versió de Laplace només val si els resultats són equiprobables; aquesta segona val sempre. ' +
          'Per això és la <b>definició</b> de probabilitat condicionada.</div>';

        return fig + tab +
          resultado(fracTxt(pBA) + '  =  ' + nc(fVal(pBA), 4) + '  =  ' + pct(fVal(pBA), 2), 'P(B | A)') +
          deriv +
          '<div class="mx-info"><b>Càlcul amb les vostres dades.</b>' +
          KD('P(B \\mid A) = \\frac{P(A \\cap B)}{P(A)} = \\frac{' + S.kf(fVal(pAB), 4) + '}{' +
             S.kf(fVal(pA), 4) + '} = ' + fracFull(pBA)) + '</div>' +
          (pAcondB
            ? nota('<b>I en l\'altre sentit.</b> ' +
                   K('P(A \\mid B) = \\frac{P(A \\cap B)}{P(B)} = ' + fracTex(pAcondB) + ' = ' + S.kf(fVal(pAcondB), 4)) +
                   '. Els dos quocients comparteixen numerador, així que ' +
                   K('P(B \\mid A) \\cdot P(A) = P(A \\mid B) \\cdot P(B) = P(A \\cap B)') +
                   ': aquesta igualtat és el germen del teorema de Bayes.')
            : aviso('Amb ' + K('P(B) = 0') + ' no es pot calcular ' + K('P(A \\mid B)') + '.')) +
          (fIgual(pAB, fProd(pA, pB))
            ? bien('A més ' + K('P(A \\cap B) = P(A) \\cdot P(B)') + ', així que ' +
                   K('P(B \\mid A) = P(B)') + ': els esdeveniments són <b>independents</b> ' +
                   insignia('independientes', 'si') + '.')
            : '') +
          (fIgual(pAB, CERO)
            ? aviso('Amb ' + K('P(A \\cap B) = 0') + ' els successos són <b>incompatibles</b>, i llavors ' +
                    K('P(B \\mid A) = 0') + ': saber que heu ocorregut $A$ garanteix que $B$ no ha passat. ' +
                    'És la màxima dependència possible, just el contrari de la independència.')
            : '') +
          aviso('<b>Condició imprescindible.</b> La fórmula exigeix ' + K('P(A) > 0') + '. ' +
                'El denominador d\'una condicionada és la probabilitat de l\'esdeveniment que ja saps que ha ocorregut, ' +
                'i no pot ser nul·la.');
      });
  };

  /* ==================================================================
     4) contingenciaLab — laboratorio de tablas de contingencia (4.8.3)
     ================================================================== */
  R.contingenciaLab = function (node) {
    shell(node,
      'Laboratori de taules de contingència',
      'Els quatre recomptes de l\'interior de la taula són editables: escriu sencers, per exemple ' +
      '<code>21</code>, <code>84</code>, <code>38</code> y <code>57</code>. ' +
      'L\'applet calcula els totals, les quatre probabilitats condicionades i, sobretot, enfronta ' +
      '$P(A \\mid B)$ amb $P(B \\mid A)$: comparteixen numerador, però <b>gairebé mai coincideixen</b>. ' +
      'Canvia també els noms de les dues característiques per adaptar-lo a qualsevol enunciat.',
      [
        { id: 'n11', label: 'A si i B sí', type: 'number', min: 0, max: 100000, value: 21 },
        { id: 'n12', label: 'A si i B no', type: 'number', min: 0, max: 100000, value: 84 },
        { id: 'n21', label: 'A no i B sí', type: 'number', min: 0, max: 100000, value: 38 },
        { id: 'n22', label: 'A no i B no', type: 'number', min: 0, max: 100000, value: 57 },
        { id: 'labA', label: 'Característica A (files)', type: 'text', value: 'Nen' },
        { id: 'labB', label: 'Característica B (columnes)', type: 'text', value: 'Ulls blaus' },
        { type: 'presets', list: [
          { label: 'Hospital: 200 naixements',
            title: '21 nens d\'ulls blaus, 84 nens d\'un altre color, 38 nenes d\'ulls blaus, 57 nenes d\'un altre color',
            apply: function (c) {
              c.n11.value = 21; c.n12.value = 84; c.n21.value = 38; c.n22.value = 57;
              c.labA.value = 'Nen'; c.labB.value = 'Ulls blaus';
            } },
          { label: 'Tecnologies: 100 joves',
            apply: function (c) {
              c.n11.value = 30; c.n12.value = 13; c.n21.value = 45; c.n22.value = 12;
              c.labA.value = 'Chico'; c.labB.value = 'Ordinador';
            } },
          { label: 'Classe de 22 estudiants',
            apply: function (c) {
              c.n11.value = 6; c.n12.value = 1; c.n21.value = 6; c.n22.value = 9;
              c.labA.value = 'Bàsquet'; c.labB.value = 'Futbol';
            } },
          { label: 'Autobús de 32 viatgers',
            apply: function (c) {
              c.n11.value = 10; c.n12.value = 9; c.n21.value = 8; c.n22.value = 5;
              c.labA.value = 'Home'; c.labB.value = 'Treballarà';
            } },
          { label: 'Caixa de 16 boles: cas independent',
            apply: function (c) {
              c.n11.value = 3; c.n12.value = 3; c.n21.value = 5; c.n22.value = 5;
              c.labA.value = 'Vermella'; c.labB.value = 'Numerada amb 1';
            } },
          { label: 'Prova mèdica sobre 10 000 persones',
            apply: function (c) {
              c.n11.value = 99; c.n12.value = 1; c.n21.value = 495; c.n22.value = 9405;
              c.labA.value = 'Malalt'; c.labB.value = 'Positiu';
            } }
        ] }
      ],
      function (v) {
        var n11 = cuenta(v.n11, 'El recompte «A si i B sí»');
        var n12 = cuenta(v.n12, 'El recompte «A si i B no»');
        var n21 = cuenta(v.n21, 'El recompte «A no i B sí»');
        var n22 = cuenta(v.n22, 'El recompte «A no i B no»');
        var labA = String(v.labA || 'A').trim() || 'A';
        var labB = String(v.labB || 'B').trim() || 'B';
        var fA = n11 + n12, fnoA = n21 + n22, cB = n11 + n21, cnoB = n12 + n22;
        var tot = fA + fnoA;
        if (tot < 2)
          throw Error('La taula necessita almenys 2 casos en total: amb un sol individu no hi ha res que ' +
                      'condicionar. Puja algun dels quatre recomptes.');

        var tab = contingencia({
          cols: [labB + ' sí (B)', labB + ' no (B\u2032)'],
          filas: [
            { lab: labA + ' sí (A)', celdas: [n11, n12] },
            { lab: labA + ' no (A\u2032)', celdas: [n21, n22] }
          ],
          capC: labB, capF: labA,
          resalta: [{ f: 0, c: 0 }],
          cap: 'La cel·la groga és ' + K('n(A \\cap B) = ' + n11) + ', el numerador <b>comun</b> a ' +
               K('P(A \\mid B)') + ' y a ' + K('P(B \\mid A)') + '.'
        });

        var pA = frac(fA, tot), pB = frac(cB, tot), pAB = frac(n11, tot);
        var pBdA = razon(n11, fA, labA + ' sí');
        var pAdB = razon(n11, cB, labB + ' sí');
        var pBdnoA = razon(n21, fnoA, labA + ' no');
        var pAdnoB = razon(n12, cnoB, labB + ' no');

        var caras =
          '<div class="ap-grid2">' +
          tarjeta('P(B | A) = P(' + esc(labB) + ' | ' + esc(labA) + ')',
            resultado(fracTxt(pBdA) + '  =  ' + nc(fVal(pBdA), 4),
              'Univers: la fila «' + esc(labA) + ' sí», amb ' + fA + ' casos') +
            KD('P(B \\mid A) = \\frac{' + n11 + '}{' + fA + '}'), 'ap-card-ok') +
          tarjeta('P(A | B) = P(' + esc(labA) + ' | ' + esc(labB) + ')',
            resultado(fracTxt(pAdB) + '  =  ' + nc(fVal(pAdB), 4),
              'Univers: la columna «' + esc(labB) + ' sí», amb ' + cB + ' casos') +
            KD('P(A \\mid B) = \\frac{' + n11 + '}{' + cB + '}'), 'ap-card-avi') +
          '</div>';

        var comp = barras({
          items: [
            { lab: 'P(B | A)', valor: fVal(pBdA), txt: fracTxt(pBdA) + ' = ' + nc(fVal(pBdA), 4),
              color: COL.verde, nota: n11 + ' de ' + fA + ' (fila)' },
            { lab: 'P(A | B)', valor: fVal(pAdB), txt: fracTxt(pAdB) + ' = ' + nc(fVal(pAdB), 4),
              color: COL.naranja, nota: n11 + ' de ' + cB + ' (columna)' },
            { lab: 'P(B)', valor: fVal(pB), txt: fracTxt(pB) + ' = ' + nc(fVal(pB), 4),
              color: COL.azul, nota: cB + ' de ' + tot + ' (sense condicionar)' },
            { lab: 'P(A)', valor: fVal(pA), txt: fracTxt(pA) + ' = ' + nc(fVal(pA), 4),
              color: COL.morado, nota: fA + ' de ' + tot + ' (sense condicionar)' }
          ],
          max: 1,
          cap: 'Mateix numerador, diferents denominadors: per això invertir la barra canvia el resultat.'
        });

        var todas = tabla(['Condicionada', 'Univers (denominador)', 'Favorables', 'Valor exacte', 'Decimal'], [
          { celdas: [K('P(B \\mid A)'), esc(labA) + ' sí: ' + fA, String(n11), K(fracTex(pBdA)), nc(fVal(pBdA), 4)], clase: 'ap-hi' },
          [K('P(B \\mid A\')'), esc(labA) + ' no: ' + fnoA, String(n21), K(fracTex(pBdnoA)), nc(fVal(pBdnoA), 4)],
          { celdas: [K('P(A \\mid B)'), esc(labB) + ' sí: ' + cB, String(n11), K(fracTex(pAdB)), nc(fVal(pAdB), 4)], clase: 'ap-hi' },
          [K('P(A \\mid B\')'), esc(labB) + ' no: ' + cnoB, String(n12), K(fracTex(pAdnoB)), nc(fVal(pAdnoB), 4)]
        ]);

        var indep = fIgual(pAB, fProd(pA, pB));
        var difer = Math.abs(fVal(pBdA) - fVal(pAdB));

        return tab + caras + comp + todas +
          '<div class="mx-info"><b>Per què no coincideixen.</b> Les dues condicionades es calculen amb el mateix ' +
          'numerador ' + K('n(A \\cap B) = ' + n11) + ', però una divideix pel total de la <b>fila</b> (' + fA +
          ') i l\'altra pel total de la <b>columna</b> (' + cB + '). ' +
          (difer < 1e-12
            ? 'Aquí coincideixen perquè els dos totals són iguals; és l\'excepció, no la regla.'
            : 'La diferència entre ambdues és de ' + nc(difer, 4) + ' en probabilitat, és a dir ' +
              nc(100 * difer, 2) + ' punts percentuals.') + '</div>' +
          (indep
            ? bien('<b>Independència.</b> ' + K('P(A) \\cdot P(B) = ' + fracTex(fProd(pA, pB))) + ' coincideix amb ' +
                   K('P(A \\cap B) = ' + fracTex(pAB)) + ', després les dues característiques són <b>independents</b>: ' +
                   'fixa\'t en què ' + K('P(B \\mid A) = P(B \\mid A\') = P(B)') + '.')
            : nota('<b>Dependència.</b> ' + K('P(A) \\cdot P(B) = ' + S.kf(fVal(fProd(pA, pB)), 4)) +
                   ' enfront de ' + K('P(A \\cap B) = ' + S.kf(fVal(pAB), 4)) + ': no coincideixen, després les dues ' +
                   'característiques són <b>dependents</b>. Es veu també en què ' +
                   K('P(B \\mid A) = ' + S.kf(fVal(pBdA), 4)) + ' i ' +
                   K('P(B \\mid A\') = ' + S.kf(fVal(pBdnoA), 4)) + ' són diferents.')) +
          aviso('<b>L\'error més car del tema.</b> Confundir ' + K('P(A \\mid B)') + ' amb ' + K('P(B \\mid A)') +
                ' és la <b>fal·làcia de la inversió</b>. Pregunta-te sempre: quina és la dada que ja sé? ' +
                'Aquest és el que va darrere de la barra, i el seu total és el denominador.');
      });
  };

  /* ==================================================================
     5) hospital — los 200 nacimientos del hospital (4.8.3.1)
     ================================================================== */
  R.hospital = function (node) {
    shell(node,
      'Els 200 naixements de l\'hospital',
      'De 200 naixements, 105 són nens i 95 nenes; 21 dels nens i 38 de les nenes tenen els ulls blaus. ' +
      'Escriu els quatre recomptes com a sencers, per exemple <code>105</code>, <code>21</code>, ' +
      '<code>95</code> i <code>38</code>. L\'applet completa la taula i respon a les quatre preguntes ' +
      'clàssiques, inclosa la inversa $P(\\text{nena} \\mid \\text{blaves})$, que és la que anticipa el ' +
      'teorema de Bayes.',
      [
        { id: 'nn', label: 'Nens', type: 'number', min: 0, max: 5000, value: 105 },
        { id: 'na', label: 'Nens amb ulls blaus', type: 'number', min: 0, max: 5000, value: 21 },
        { id: 'mn', label: 'Nenes', type: 'number', min: 0, max: 5000, value: 95 },
        { id: 'ma', label: 'Nenes amb ulls blaus', type: 'number', min: 0, max: 5000, value: 38 },
        { id: 'preg', label: 'Pregunta', type: 'select', value: 'noazul', options: [
          { value: 'noazul', label: 'a) No tenir els ulls blaus' },
          { value: 'azulnino', label: 'b) Ulls blaus sabent que és nen' },
          { value: 'azulnina', label: 'c) Ulls blaus sabent que és nena' },
          { value: 'ninaazul', label: 'd) Ser nena sabent que té els ulls blaus' }
        ] },
        { type: 'presets', list: [
          { label: 'Dades de l\'hospital: 200 naixements',
            apply: function (c) { c.nn.value = 105; c.na.value = 21; c.mn.value = 95; c.ma.value = 38; c.preg.value = 'noazul'; } },
          { label: 'La inversa: nena sabent ulls blaus',
            title: 'Missones dades, pregunta d)',
            apply: function (c) { c.nn.value = 105; c.na.value = 21; c.mn.value = 95; c.ma.value = 38; c.preg.value = 'ninaazul'; } },
          { label: 'Si el color és independent del sexe',
            title: 'Mateixa proporció d\'ulls blaus en els dos grups',
            apply: function (c) { c.nn.value = 100; c.na.value = 30; c.mn.value = 100; c.ma.value = 30; c.preg.value = 'azulnino'; } },
          { label: 'Grups de grandària molt diferent',
            apply: function (c) { c.nn.value = 160; c.na.value = 32; c.mn.value = 40; c.ma.value = 20; c.preg.value = 'ninaazul'; } },
          { label: 'Tret poc freqüent',
            apply: function (c) { c.nn.value = 105; c.na.value = 3; c.mn.value = 95; c.ma.value = 7; c.preg.value = 'ninaazul'; } }
        ] }
      ],
      function (v) {
        var nn = cuenta(v.nn, 'El nombre de nens', 5000);
        var na = cuenta(v.na, 'El nombre de nens amb ulls blaus', 5000);
        var mn = cuenta(v.mn, 'El nombre de nenes', 5000);
        var ma = cuenta(v.ma, 'El nombre de nenes amb ulls blaus', 5000);
        if (na > nn) throw Error('Els nens amb ulls blaus (' + na + ') no poden ser més que els nens (' + nn + ').');
        if (ma > mn) throw Error('Les nenes amb ulls blaus (' + ma + ') no poden ser més que les nenes (' + mn + ').');
        var tot = nn + mn;
        if (tot < 2) throw Error('Fan falta almenys 2 naixements per triar un a l\'atzar.');
        var azul = na + ma, otro = tot - azul;

        var tab = contingencia({
          cols: ['Ulls blaus (B)', 'Un altre color (B)'],
          filas: [
            { lab: 'Nen (A)', celdas: [na, nn - na] },
            { lab: 'Nena (A)', celdas: [ma, mn - ma] }
          ],
          capC: 'Color d\'ulls', capF: 'Sexe',
          resalta: [{ f: 0, c: 0 }],
          cap: 'Cada apartat es resol triant la banda correcta: fila per condicionar al sexe, ' +
               'columna per a condicionar al color d\'ulls.'
        });

        var pAzul = frac(azul, tot), pOtro = frac(otro, tot);
        var pNino = frac(nn, tot), pNina = frac(mn, tot);
        var pAzulNino = razon(na, nn, 'els nens');
        var pAzulNina = razon(ma, mn, 'les nenes');
        var pNinaAzul = razon(ma, azul, 'els ulls blaus');
        var pNinoAzul = razon(na, azul, 'els ulls blaus');

        var arb = arbol({ lab: '', hijos: [
          { lab: 'N', p: pNino, color: COL.azul, hijos: [
            { lab: 'B', p: pAzulNino, color: COL.teal, camino: 'nen i ulls blaus' },
            { lab: 'B\u2032', p: fResta(UNO, pAzulNino), color: COL.gris, camino: 'nen i un altre color' }
          ] },
          { lab: 'Ñ', p: pNina, color: COL.rojo, hijos: [
            { lab: 'B', p: pAzulNina, color: COL.teal, camino: 'nena i ulls blaus' },
            { lab: 'B\u2032', p: fResta(UNO, pAzulNina), color: COL.gris, camino: 'nena i un altre color' }
          ] }
        ] }, {
          cap: 'La mateixa taula llegida com a arbre: primer el sexe, després el color d\'ulls condicionat al sexe. ' +
               'Els quatre fulls són les quatre cel·les de l\'interior de la taula.',
          label: 'Arbre de l\'hospital', pasoY: 70
        });

        var respuestas = {
          noazul: { tex: 'P(B\')', f: pOtro, txt: 'No té els ulls blaus',
            desar: 'Es pot fer de dues maneres. Comptant: ' +
              KD('P(B\') = \\frac{' + otro + '}{' + tot + '} = ' + fracFull(pOtro)) +
              'o amb la probabilitat del contrari, que és més ràpida: ' +
              KD('P(B\') = 1 - P(B) = 1 - ' + fracTex(pAzul) + ' = ' + fracFull(pOtro)) },
          azulnino: { tex: 'P(B \\mid A)', f: pAzulNino, txt: 'Ulls blaus sabent que és nen',
            desar: 'La dada «és nen» redueix l\'univers a la <b>primera fila</b>, amb ' + nn + ' casos:' +
              KD('P(B \\mid A) = \\frac{n(A \\cap B)}{n(A)} = \\frac{' + na + '}{' + nn + '} = ' + fracFull(pAzulNino)) },
          azulnina: { tex: 'P(B \\mid A\')', f: pAzulNina, txt: 'Ulls blaus sabent que és nena',
            desar: 'Ara l\'univers és la <b>segona fila</b>, amb ' + mn + ' casos:' +
              KD('P(B \\mid A\') = \\frac{' + ma + '}{' + mn + '} = ' + fracFull(pAzulNina)) },
          ninaazul: { tex: 'P(A\' \\mid B)', f: pNinaAzul, txt: 'Ser nena sabent que té els ulls blaus',
            desar: 'La dada és ara el color d\'ulls, de manera que l\'univers és la <b>primera columna</b>, ' +
              'amb ' + azul + ' casos:' +
              KD('P(A\' \\mid B) = \\frac{' + ma + '}{' + azul + '} = ' + fracFull(pNinaAzul)) +
              'Fixa\'t en el gir: es pregunta per la <b>causa</b> (el sexe) a partir del <b>Inici</b> ' +
              '(el color dels ulls). Aquest gir és exactament el que formalitza el teorema de Bayes.' }
        };
        var r = respuestas[v.preg] || respuestas.noazul;

        var todas = tabla(['Pregunta', 'Expressió', 'Valor exacte', 'Decimal', 'Percentatge'], [
          [K('P(B\')') + ' un altre color', 'de ' + otro + ' entre ' + tot, K(fracTex(pOtro)), nc(fVal(pOtro), 4), pct(fVal(pOtro), 1)],
          [K('P(B \\mid A)') + ' blaus si nen', 'de ' + na + ' entre ' + nn, K(fracTex(pAzulNino)), nc(fVal(pAzulNino), 4), pct(fVal(pAzulNino), 1)],
          [K('P(B \\mid A\')') + ' blaus si nena', 'de ' + ma + ' entre ' + mn, K(fracTex(pAzulNina)), nc(fVal(pAzulNina), 4), pct(fVal(pAzulNina), 1)],
          [K('P(A\' \\mid B)') + ' nena si blaves', 'de ' + ma + ' entre ' + azul, K(fracTex(pNinaAzul)), nc(fVal(pNinaAzul), 4), pct(fVal(pNinaAzul), 1)],
          [K('P(A \\mid B)') + ' nen si blaus', 'de ' + na + ' entre ' + azul, K(fracTex(pNinoAzul)), nc(fVal(pNinoAzul), 4), pct(fVal(pNinoAzul), 1)]
        ]);

        var indep = fIgual(frac(na, tot), fProd(pNino, pAzul));

        return tab + arb +
          resultado(fracTxt(r.f) + '  =  ' + nc(fVal(r.f), 4) + '  =  ' + pct(fVal(r.f), 2), r.txt) +
          '<div class="mx-info"><b>Desenvolupament de la pregunta triada.</b> ' + r.desar + '</div>' +
          todas +
          (indep
            ? bien('<b>Independència.</b> La proporció d\'ulls blaus és la mateixa en els dos grups, ' +
                   'així que el sexe i el color d\'ulls són <b>independents</b>: ' +
                   K('P(B \\mid A) = P(B \\mid A\') = P(B)') + '.')
            : mal('<b>Dependència.</b> ' +
                  K('P(A) \\cdot P(B) = ' + fracTex(pNino) + ' \\cdot ' + fracTex(pAzul) + ' = ' +
                    S.kf(fVal(fProd(pNino, pAzul)), 4)) + ' enfront de ' +
                  K('P(A \\cap B) = ' + fracTex(frac(na, tot)) + ' = ' + S.kf(na / tot, 4)) +
                  '. No coincideixen: el color d\'ulls i el sexe són <b>dependents</b> en aquesta mostra.')) +
          nota('<b>Dues condicionades que mai cal confondre.</b> ' +
               K('P(B \\mid A\') = ' + fracTex(pAzulNina)) + ' (de les nenes, quantes tenen ulls blaus) i ' +
               K('P(A\' \\mid B) = ' + fracTex(pNinaAzul)) + ' (dels d\'ulls blaus, quants són nenes). ' +
               'Comparteixen el numerador ' + ma + ', però el denominador és ' + mn + ' en un cas i ' + azul +
               ' en l\'altre.');
      });
  };

  /* ==================================================================
     6) tecnologias — chicos, chicas, ordenador y tableta (4.8.3.2)
     ================================================================== */
  R.tecnologias = function (node) {
    shell(node,
      'Nois, noies, ordinador i tauleta',
      'Cent joves trien entre ordinador i tauleta. Els quatre recomptes de l\'interior de la taula són ' +
      'editables: escriu sencers, per exemple <code>45</code> (noies amb ordinador), <code>12</code> ' +
      '(noies amb tauleta), <code>30</code> i <code>13</code>. ' +
      'Tria després una de les tres preguntes de l\'enunciat i l\'applet la resol assenyalant la banda ' +
      'de la taula que serveix d\'univers.',
      [
        { id: 'co', label: 'Noies amb ordinador', type: 'number', min: 0, max: 5000, value: 45 },
        { id: 'ct', label: 'Noies amb tauleta', type: 'number', min: 0, max: 5000, value: 12 },
        { id: 'ho', label: 'Nois amb ordinador', type: 'number', min: 0, max: 5000, value: 30 },
        { id: 'ht', label: 'Xics amb tauleta', type: 'number', min: 0, max: 5000, value: 13 },
        { id: 'preg', label: 'Pregunta', type: 'select', value: 'tableta', options: [
          { value: 'tableta', label: 'a) Preferir la tauleta' },
          { value: 'chicaTab', label: 'b) Ser noia sabent que prefereix la tauleta' },
          { value: 'ordChico', label: 'c) Preferir l\'ordinador sabent que és noi' }
        ] },
        { type: 'presets', list: [
          { label: 'Dades de l\'estudi: 100 joves',
            apply: function (c) { c.co.value = 45; c.ct.value = 12; c.ho.value = 30; c.ht.value = 13; c.preg.value = 'tableta'; } },
          { label: 'Apartat b): noia sabent tauleta',
            apply: function (c) { c.co.value = 45; c.ct.value = 12; c.ho.value = 30; c.ht.value = 13; c.preg.value = 'chicaTab'; } },
          { label: 'Apartat c): ordinador sabent noi',
            apply: function (c) { c.co.value = 45; c.ct.value = 12; c.ho.value = 30; c.ht.value = 13; c.preg.value = 'ordChico'; } },
          { label: 'Arranjament idèntic als dos grups',
            title: 'Cas independent',
            apply: function (c) { c.co.value = 45; c.ct.value = 15; c.ho.value = 30; c.ht.value = 10; c.preg.value = 'ordChico'; } },
          { label: 'Mostra petita: 24 persones',
            apply: function (c) { c.co.value = 9; c.ct.value = 5; c.ho.value = 7; c.ht.value = 3; c.preg.value = 'chicaTab'; } }
        ] }
      ],
      function (v) {
        var co = cuenta(v.co, 'Les noies amb ordinador', 5000);
        var ct = cuenta(v.ct, 'Les noies amb tauleta', 5000);
        var ho = cuenta(v.ho, 'Els nois amb ordinador', 5000);
        var ht = cuenta(v.ht, 'Els nois amb tauleta', 5000);
        var chicas = co + ct, chicos = ho + ht;
        var ord = co + ho, tab2 = ct + ht, tot = chicas + chicos;
        if (tot < 2) throw Error('Fan falta almenys 2 persones enquestades. Puja algun dels quatre recomptes.');

        var marca = v.preg === 'tableta' ? [{ col: 1 }]
                  : v.preg === 'chicaTab' ? [{ col: 1 }]
                  : [{ fila: 1 }];
        var tabla2 = contingencia({
          cols: ['Ordinador (O)', 'Tableta (D)'],
          filas: [
            { lab: 'Noia (M)', celdas: [co, ct] },
            { lab: 'Chico (H)', celdas: [ho, ht] }
          ],
          capC: 'Dispositiu preferit', capF: 'Sexe',
          resalta: marca,
          cap: 'La banda ressaltada és l\'univers de la pregunta triada: el seu total és el denominador.'
        });

        var pD = frac(tab2, tot), pO = frac(ord, tot);
        var pChicaD = razon(ct, tab2, 'els qui prefereixen la tauleta');
        var pOChico = razon(ho, chicos, 'els nois');
        var pChica = frac(chicas, tot);

        var respuestas = {
          tableta: { f: pD, lab: 'Prefereix la tauleta',
            desar: 'No hi ha condició: l\'univers són les ' + tot + ' personas.' +
              KD('P(D) = \\frac{n(D)}{n(E)} = \\frac{' + tab2 + '}{' + tot + '} = ' + fracFull(pD)) },
          chicaTab: { f: pChicaD, lab: 'Ser noia sabent que prefereix la tauleta',
            desar: 'La dada redueix l\'univers a la columna de la tauleta, amb ' + tab2 + ' casos:' +
              KD('P(M \\mid D) = \\frac{n(M \\cap D)}{n(D)} = \\frac{' + ct + '}{' + tab2 + '} = ' + fracFull(pChicaD)) },
          ordChico: { f: pOChico, lab: 'Preferir l\'ordinador sabent que és noi',
            desar: 'La dada redueix l\'univers a la fila dels nois, amb ' + chicos + ' casos:' +
              KD('P(O \\mid H) = \\frac{n(O \\cap H)}{n(H)} = \\frac{' + ho + '}{' + chicos + '} = ' + fracFull(pOChico)) }
        };
        var r = respuestas[v.preg] || respuestas.tableta;

        var barr = barras({
          items: [
            { lab: 'P(D)', valor: fVal(pD), txt: fracTxt(pD) + ' = ' + nc(fVal(pD), 4), color: COL.azul,
              nota: 'tota la mostra: ' + tab2 + ' de ' + tot },
            { lab: 'P(D | M)', valor: ct / (chicas || 1), txt: fracTxt(razon(ct, chicas, 'les noies')) +
              ' = ' + nc(ct / (chicas || 1), 4), color: COL.morado, nota: ct + ' de ' + chicas + ' noies' },
            { lab: 'P(D | H)', valor: ht / (chicos || 1), txt: fracTxt(razon(ht, chicos, 'els nois')) +
              ' = ' + nc(ht / (chicos || 1), 4), color: COL.teal, nota: ht + ' de ' + chicos + ' chicos' },
            { lab: 'P(M | D)', valor: fVal(pChicaD), txt: fracTxt(pChicaD) + ' = ' + nc(fVal(pChicaD), 4),
              color: COL.naranja, nota: ct + ' de ' + tab2 + ' (columna)' }
          ],
          max: 1,
          cap: 'Les tres primeres barres pregunten pel dispositiu; la quarta inverteix la pregunta.'
        });

        return tabla2 + barr +
          resultado(fracTxt(r.f) + '  =  ' + nc(fVal(r.f), 4) + '  =  ' + pct(fVal(r.f), 2), r.lab) +
          '<div class="mx-info"><b>Desenvolupament.</b> ' + r.desar + '</div>' +
          kvs([
            ['Noies', chicas + ' (' + pct(fVal(pChica), 1) + ')'],
            ['Nois', chicos + ' (' + pct(chicos / tot, 1) + ')'],
            ['Prefereixen ordinador', ord + ' (' + pct(fVal(pO), 1) + ')'],
            ['Prefereixen tauleta', tab2 + ' (' + pct(fVal(pD), 1) + ')']
          ]) +
          nota('<b>Regla pràctica.</b> El que va <b>darrere</b> de la barra és la dada que ja coneixes, i el seu total ' +
               'és el denominador. En l\'apartat b) la dada és «prefereix la tauleta», així que es divideix entre ' +
               tab2 + '; en el c) la dada és «és noi», així que es divideix entre ' + chicos + '.') +
          aviso('Amb aquestes dades ' + K('P(M \\mid D) = ' + fracTex(pChicaD)) + ' i ' +
                K('P(D \\mid M) = ' + fracTex(razon(ct, chicas, 'les noies'))) +
                ': dos nombres diferents per a dues preguntes diferents, encara que les dues parlin de noies i tauletes.');
      });
  };

  /* ==================================================================
     7) reglaProducto — la regla del producto (4.8.4)
     ================================================================== */
  R.reglaProducto = function (node) {
    shell(node,
      'La regla del producte',
      'Desplaçant la intersecció en la definició de probabilitat condicionada s\'obté l\'eina ' +
      'més útil del tema: $P(A \\cap B) = P(A) \\cdot P(B \\mid A)$. ' +
      'Multiplicar al llarg d\'un camí de l\'arbre és aplicar aquesta regla. ' + FORMATO_P + ' ' +
      'Escriu <code>14/24</code> a $P(A)$ i <code>8/14</code> a $P(B \\mid A)$; ' +
      'marca la tercera etapa per a veure la versió encadenada.',
      [
        { id: 'pA', label: 'P ( A), primera etapa', type: 'text', value: '14/24' },
        { id: 'pBA', label: 'P(B | A), segona etapa', type: 'text', value: '8/14' },
        { id: 'tres', label: 'Afegir una tercera etapa', type: 'check', value: false },
        { id: 'pCAB', label: 'P(C | A \u2229 B), tercera etapa', type: 'text', value: '1/2' },
        { id: 'nomA', label: 'Nom de la primera etapa', type: 'text', value: 'mujer' },
        { id: 'nomB', label: 'Nom de la segona etapa', type: 'text', value: 'leyendo' },
        { type: 'presets', list: [
          { label: 'Biblioteca: dona i llegint',
            title: 'P(A) = 14/24 y P(B | A) = 8/14',
            apply: function (c) {
              c.pA.value = '14/24'; c.pBA.value = '8/14'; c.tres.checked = false;
              c.nomA.value = 'mujer'; c.nomB.value = 'leyendo';
            } },
          { label: 'Cafeteria: dona i amb cafè',
            title: 'P(A) = 10/22 y P(B | A) = 4/10',
            apply: function (c) {
              c.pA.value = '10/22'; c.pBA.value = '4/10'; c.tres.checked = false;
              c.nomA.value = 'mujer'; c.nomB.value = 'amb cafè';
            } },
          { label: 'Urna 2 blanques i 2 blaves, sense devolució',
            apply: function (c) {
              c.pA.value = '2/4'; c.pBA.value = '1/3'; c.tres.checked = false;
              c.nomA.value = 'blanca'; c.nomB.value = 'blanca';
            } },
          { label: 'Tres cartes d\'una baralla de 40, sense devolució',
            apply: function (c) {
              c.pA.value = '10/40'; c.pBA.value = '9/39'; c.tres.checked = true; c.pCAB.value = '8/38';
              c.nomA.value = 'copas'; c.nomB.value = 'copas';
            } },
          { label: 'Etapes independents: el producte se simplifica',
            apply: function (c) {
              c.pA.value = '0,3'; c.pBA.value = '0,3'; c.tres.checked = false;
              c.nomA.value = 'figura'; c.nomB.value = 'figura';
            } },
          { label: 'Idiomes: dona i parla dos idiomes',
            apply: function (c) {
              c.pA.value = '18/33'; c.pBA.value = '4/18'; c.tres.checked = false;
              c.nomA.value = 'mujer'; c.nomB.value = 'dos idiomes';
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
          throw Error('Amb P(A) = 0 la segona etapa no pot existir: escriu una probabilitat major que 0 en P(A).');
        var pAB = fProd(pA, pBA);
        var pABC = tres ? fProd(pAB, pCAB) : null;

        var hijosA = tres
          ? [{ lab: 'B', p: pBA, color: COL.verde, hijos: [
                { lab: 'C', p: pCAB, color: COL.teal, camino: 'A y B y C' },
                { lab: 'C\u2032', p: fResta(UNO, pCAB), color: COL.gris, camino: 'A i B i núm. C' }
              ] },
              { lab: 'B\u2032', p: fResta(UNO, pBA), color: COL.gris, camino: 'A i núm. B' }]
          : [{ lab: 'B', p: pBA, color: COL.verde, camino: nomA + ' i ' + nomB },
             { lab: 'B\u2032', p: fResta(UNO, pBA), color: COL.gris, camino: nomA + ' i no ' + nomB }];

        var arb = arbol({ lab: '', hijos: [
          { lab: 'A', p: pA, color: COL.azul, hijos: hijosA },
          { lab: 'A\u2032', p: fResta(UNO, pA), color: COL.rojo,
            camino: 'no ' + nomA }
        ] }, {
          cap: 'El camí ressaltat pel càlcul és el que baixa per $A$ i segueix per $B$: es multipliquen les seves ' +
               'probabilitats perquè la segona ja està condicionada a la primera.',
          label: 'Arbre de la regla del producte', pasoY: 72
        });

        var desar = tres
          ? KD('P(A \\cap B \\cap C) = P(A) \\cdot P(B \\mid A) \\cdot P(C \\mid A \\cap B) = ' +
               fracTex(pA) + ' \\cdot ' + fracTex(pBA) + ' \\cdot ' + fracTex(pCAB) + ' = ' + fracFull(pABC))
          : KD('P(A \\cap B) = P(A) \\cdot P(B \\mid A) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pBA) +
               ' = ' + fracFull(pAB));
        var res = tres ? pABC : pAB;

        return arb +
          resultado(fracTxt(res) + '  =  ' + nc(fVal(res), 4) + '  =  ' + pct(fVal(res), 2),
            tres ? 'P(A \u2229 B \u2229 C)' : 'P(' + esc(nomA) + ' i ' + esc(nomB) + ')') +
          '<div class="mx-info"><b>De la definició a la regla.</b>' +
          pasos([
            'Definició: ' + K('P(B \\mid A) = \\dfrac{P(A \\cap B)}{P(A)}') + '.',
            'Es multipliquen els dos membres per ' + K('P(A)') + ': ' +
              K('P(A) \\cdot P(B \\mid A) = P(A \\cap B)') + '.',
            'Amb les vostres dades: ' + desar
          ]) + '</div>' +
          tabla(['Camí', 'Producte', 'Valor exacte', 'Decimal'], [
            { celdas: ['A y B', K(fracTex(pA) + ' \\cdot ' + fracTex(pBA)), K(fracTex(pAB)), nc(fVal(pAB), 4)], clase: 'ap-hi' },
            ['A i núm. B', K(fracTex(pA) + ' \\cdot ' + fracTex(fResta(UNO, pBA))),
              K(fracTex(fProd(pA, fResta(UNO, pBA)))), nc(fVal(fProd(pA, fResta(UNO, pBA))), 4)],
            ['no A', K(fracTex(fResta(UNO, pA))), K(fracTex(fResta(UNO, pA))), nc(1 - fVal(pA), 4)]
          ]) +
          (fIgual(pBA, CERO)
            ? aviso('Amb ' + K('P(B \\mid A) = 0') + ' la intersecció és impossible: ' + K('P(A \\cap B) = 0') + '.')
            : '') +
          nota('<b>La versió simètrica.</b> També val ' + K('P(A \\cap B) = P(B) \\cdot P(A \\mid B)') +
               ': es tria la que doni menys treball amb les dades de l\'enunciat. ' +
               'I si els esdeveniments són <b>independents</b>, ' + K('P(B \\mid A) = P(B)') + ' i la regla es ' +
               'converteix en el producte directe ' + K('P(A \\cap B) = P(A) \\cdot P(B)') + '.') +
          aviso('<b>L\'error típic.</b> Multiplica ' + K('P(A) \\cdot P(B)') + ' quan les etapes són ' +
                'dependents. En una extracció sense devolució la segona probabilitat <b>canvia</b>, i cal ' +
                'usar la condicionada, no la de partida.');
      });
  };

  /* ==================================================================
     8) biblioteca — la biblioteca y la cafetería (4.8.4.1 y 4.8.4.2)
     ================================================================== */
  R.biblioteca = function (node) {
    shell(node,
      'La biblioteca i la cafeteria',
      'En una biblioteca hi ha 14 dones i 10 homes; estan llegint 8 dones i 5 homes. ' +
      'Quina és la probabilitat que una persona triada a l\'atzar sigui <b>dona i estigui llegint</b>? ' +
      'Escriu els quatre recomptes com a sencers, per exemple <code>14</code>, <code>8</code>, ' +
      '<code>10</code> i <code>5</code>. L\'applet resol el problema pels <b>dos camins</b>: ' +
      'amb la regla del producte i comptant directament, i comprova que coincideixen.',
      [
        { id: 'nM', label: 'Dones', type: 'number', min: 0, max: 2000, value: 14 },
        { id: 'nML', label: 'Dones que compleixen la condició', type: 'number', min: 0, max: 2000, value: 8 },
        { id: 'nH', label: 'Homes', type: 'number', min: 0, max: 2000, value: 10 },
        { id: 'nHL', label: 'Homes que compleixen la condició', type: 'number', min: 0, max: 2000, value: 5 },
        { id: 'cond', label: 'Nom de la condició', type: 'text', value: 'leyendo' },
        { type: 'presets', list: [
          { label: 'Biblioteca: 14 dones i 10 homes',
            title: '8 dones i 5 homes llegint',
            apply: function (c) { c.nM.value = 14; c.nML.value = 8; c.nH.value = 10; c.nHL.value = 5; c.cond.value = 'leyendo'; } },
          { label: 'Cafeteria: 12 homes i 10 dones',
            title: '7 homes i 4 dones prenen cafè',
            apply: function (c) { c.nM.value = 10; c.nML.value = 4; c.nH.value = 12; c.nHL.value = 7; c.cond.value = 'amb cafè'; } },
          { label: 'Idiomes: 18 dones i 15 homes',
            apply: function (c) { c.nM.value = 18; c.nML.value = 4; c.nH.value = 15; c.nHL.value = 6; c.cond.value = 'parla dos idiomes'; } },
          { label: 'Autobús de 32 viatgers',
            apply: function (c) { c.nM.value = 13; c.nML.value = 8; c.nH.value = 19; c.nHL.value = 10; c.cond.value = 'treballarà'; } },
          { label: 'Mateixa proporció en els dos grups',
            title: 'Cas independent',
            apply: function (c) { c.nM.value = 14; c.nML.value = 7; c.nH.value = 10; c.nHL.value = 5; c.cond.value = 'leyendo'; } }
        ] }
      ],
      function (v) {
        var nM = cuenta(v.nM, 'El nombre de dones', 2000);
        var nML = cuenta(v.nML, 'El nombre de dones que compleixen la condició', 2000);
        var nH = cuenta(v.nH, 'El nombre d\'homes', 2000);
        var nHL = cuenta(v.nHL, 'El nombre d\'homes que compleixen la condició', 2000);
        var cond = String(v.cond || 'la condició').trim() || 'la condició';
        if (nML > nM) throw Error('Les dones que compleixen la condició (' + nML + ') no poden ser més que les dones (' + nM + ').');
        if (nHL > nH) throw Error('Els homes que compleixen la condició (' + nHL + ') no poden ser més que els homes (' + nH + ').');
        var tot = nM + nH;
        if (tot < 2) throw Error('Fan falta almenys 2 persones per a triar una a l\'atzar.');
        var nL = nML + nHL;

        var tab = contingencia({
          cols: [cond.charAt(0).toUpperCase() + cond.slice(1) + ' (B)', 'Núm. (B)'],
          filas: [
            { lab: 'Dona (A)', celdas: [nML, nM - nML] },
            { lab: 'Home (A)', celdas: [nHL, nH - nHL] }
          ],
          capC: 'Condició', capF: 'Sexe',
          resalta: [{ f: 0, c: 0 }],
          cap: 'La cel·la ressaltada és ' + K('n(A \\cap B) = ' + nML) +
               ': el nombre de casos que compleixen les <b>dos</b> coses alhora.'
        });

        var pA = frac(nM, tot);
        var pBA = razon(nML, nM, 'les dones');
        var pAB = fProd(pA, pBA);
        var directa = frac(nML, tot);
        var pB = frac(nL, tot);
        var pAdB = razon(nML, nL, 'els qui compleixen la condició');

        var arb = arbol({ lab: '', hijos: [
          { lab: 'M', p: pA, color: COL.morado, hijos: [
            { lab: 'B', p: pBA, color: COL.verde, camino: 'dona i ' + cond },
            { lab: 'B\u2032', p: fResta(UNO, pBA), color: COL.gris, camino: 'dona i no' }
          ] },
          { lab: 'H', p: fResta(UNO, pA), color: COL.azul, hijos: [
            { lab: 'B', p: razon(nHL, nH, 'els homes'), color: COL.verde, camino: 'home i ' + cond },
            { lab: 'B\u2032', p: fResta(UNO, razon(nHL, nH, 'els homes')), color: COL.gris, camino: 'home i no' }
          ] }
        ] }, {
          cap: 'La primera branca és ' + K('P(A) = ' + fracTex(pA)) + ' i la segona, ja condicionada, ' +
               K('P(B \\mid A) = ' + fracTex(pBA)) + '. El seu producte és el full de dalt.',
          label: 'Arbre de la biblioteca', pasoY: 70
        });

        var coincide = fIgual(pAB, directa);

        return tab + arb +
          resultado(fracTxt(pAB) + '  =  ' + nc(fVal(pAB), 4) + '  =  ' + pct(fVal(pAB), 2),
            'P(dona i ' + esc(cond) + ')') +
          '<div class="ap-grid2">' +
          tarjeta('Camí 1: regla del producte',
            KD('P(A \\cap B) = P(A) \\cdot P(B \\mid A) = \\frac{' + nM + '}{' + tot + '} \\cdot \\frac{' +
               nML + '}{' + nM + '} = ' + fracFull(pAB)) +
            '<p>Se simplifica el ' + nM + ' i queda directament ' + fracTxt(pAB) + '.</p>', 'ap-card-ok') +
          tarjeta('Camí 2: comptar la cel·la',
            KD('P(A \\cap B) = \\frac{n(A \\cap B)}{n(E)} = \\frac{' + nML + '}{' + tot + '} = ' + fracFull(directa)) +
            '<p>Els ' + nML + ' casos de la cel·la entre les ' + tot + ' personas.</p>', 'ap-card-ok') +
          '</div>' +
          (coincide
            ? bien('<b>Els dos camins coincideixen.</b> I això no és casualitat: la regla del producte ' +
                   'que la definició de condicionada aïllada, així que sempre porta al mateix lloc que comptar.')
            : mal('Alguna cosa falla en els recomptes: revisa les dades.')) +
          kvs([
            ['P ( A), ser dona', fracTxt(pA) + ' = ' + nc(fVal(pA), 4)],
            ['P(B | A), complir la condició sent dona', fracTxt(pBA) + ' = ' + nc(fVal(pBA), 4)],
            ['P(A \u2229 B)', fracTxt(pAB) + ' = ' + nc(fVal(pAB), 4)],
            ['P(B), complir la condició', fracTxt(pB) + ' = ' + nc(fVal(pB), 4)],
            ['P(A | B), ser dona complint la condició', fracTxt(pAdB) + ' = ' + nc(fVal(pAdB), 4)]
          ]) +
          nota('<b>Quan convé cada camí.</b> Si l\'enunciat dóna una taula completa, comptar la cel·la és ' +
               'immediat. Si l\'enunciat dóna probabilitats per etapes (primer el grup, després la condició ' +
               'dins del grup), la regla del producte és l\'únic camí: no hi ha cel·les que comptar.') +
          aviso('<b>I i O no són el mateix.</b> Aquí es demana «dona <b>i</b> ' + esc(cond) + '», que és una ' +
                'intersecció i es resol multiplicant. Si l\'enunciat demanés «dona <b>o</b> ' + esc(cond) +
                '» caldria sumar i restar la intersecció: ' + K('P(A \\cup B) = ' +
                fracTex(fResta(fSuma(pA, pB), directa)) + ' = ' + S.kf(fVal(fResta(fSuma(pA, pB), directa)), 4)) + '.');
      });
  };

  /* ==================================================================
     9) independencia — con devolución y sin devolución (4.8.5.1)
     ================================================================== */
  R.independencia = function (node) {
    shell(node,
      'Amb devolució i sense devolució',
      'La independència no és una opinió: es comprova. S\'extreuen dos elements d\'un conjunt de ' +
      '$N$ objectes dels quals $F$ són favorables. Escriu sencers, per exemple <code>40</code> i ' +
      '<code>12</code> (les 12 figures d\'una baralla de 40 cartes), i marca o desmarca la devolució. ' +
      'L\'applet compara $P(A_2 \\mid A_1)$ amb $P(A_2)$ i dictamina.',
      [
        { id: 'N', label: 'Nombre total d\'objectes (N)', type: 'number', min: 2, max: 500, value: 40 },
        { id: 'F', label: 'Objectes favorables (F)', type: 'number', min: 0, max: 500, value: 12 },
        { id: 'dev', label: 'Amb devolució', type: 'check', value: true },
        { id: 'nom', label: 'Nom del succés favorable', type: 'text', value: 'figura' },
        { type: 'presets', list: [
          { label: 'Dues figures amb devolució',
            title: 'Baralla de 40, 12 figures: 0,3 · 0,3 = 0,09',
            apply: function (c) { c.N.value = 40; c.F.value = 12; c.dev.checked = true; c.nom.value = 'figura'; } },
          { label: 'Dues copes amb devolució',
            title: 'Baralla de 40, 10 copes: 0,25 · 0,25 = 0,0625',
            apply: function (c) { c.N.value = 40; c.F.value = 10; c.dev.checked = true; c.nom.value = 'copas'; } },
          { label: 'Dues figures sense devolució',
            title: 'Ara les etapes són dependents',
            apply: function (c) { c.N.value = 40; c.F.value = 12; c.dev.checked = false; c.nom.value = 'figura'; } },
          { label: 'Urna: 2 blanques i 2 blaves, sense devolució',
            apply: function (c) { c.N.value = 4; c.F.value = 2; c.dev.checked = false; c.nom.value = 'blanca'; } },
          { label: 'Urna: 4 vermelles i 6 blaus, sense devolució',
            apply: function (c) { c.N.value = 10; c.F.value = 4; c.dev.checked = false; c.nom.value = 'roja'; } },
          { label: 'Dos llançaments d\'una moneda',
            title: 'Sempre independents: la moneda no té memòria',
            apply: function (c) { c.N.value = 2; c.F.value = 1; c.dev.checked = true; c.nom.value = 'cara'; } }
        ] }
      ],
      function (v) {
        var N = entero(v.N, 2, 500, 'El nombre total d\'objectes');
        var F = entero(v.F, 0, 500, 'El nombre d\'objectes favorables');
        var dev = v.dev === true || v.dev === 'true';
        var nom = String(v.nom || 'favorable').trim() || 'favorable';
        if (F > N) throw Error('Els favorables (' + F + ') no poden ser més que el total (' + N + ').');
        if (!dev && N < 2) throw Error('Sense devolució fan falta almenys 2 objectes per fer dues extraccions.');

        var p1 = frac(F, N);
        var p2si = dev ? frac(F, N) : (F >= 1 ? frac(F - 1, N - 1) : frac(0, N - 1));
        var p2no = dev ? frac(F, N) : frac(F, N - 1);
        var pAmbas = fProd(p1, p2si);
        var pIndep = fProd(p1, p1);
        var p2marginal = fSuma(fProd(p1, p2si), fProd(fResta(UNO, p1), p2no));

        var arb = arbol({ lab: '', hijos: [
          { lab: 'F', p: p1, color: COL.azul, hijos: [
            { lab: 'F', p: p2si, color: COL.azulOsc, camino: 'les dues ' + nom },
            { lab: 'F\u2032', p: fResta(UNO, p2si), color: COL.gris, camino: 'primera sí, segona no' }
          ] },
          { lab: 'F\u2032', p: fResta(UNO, p1), color: COL.rojo, hijos: [
            { lab: 'F', p: p2no, color: COL.naranja, camino: 'primera no, segona sí' },
            { lab: 'F\u2032', p: fResta(UNO, p2no), color: COL.gris, camino: 'cap de les dues' }
          ] }
        ] }, {
          cap: dev
            ? 'Amb devolució els denominadors de la segona etapa continuen sent ' + N +
              ': la composició no ha canviat i les dues branques de la segona etapa són iguals.'
            : 'Sense devolució els denominadors de la segona etapa són ' + (N - 1) +
              ' i els numeradors canvien segons el que hagi sortit abans: aquí està la dependència.',
          label: 'Arbre de les dues extraccions', pasoY: 68
        });

        var iguales = fIgual(p2si, p1);

        var comp = barras({
          items: [
            { lab: 'P(A\u2082)', valor: fVal(p2marginal), txt: fracTxt(p2marginal) + ' = ' + nc(fVal(p2marginal), 4),
              color: COL.azul, nota: 'segona extracció, sense saber la primera' },
            { lab: 'P(A\u2082 | A\u2081)', valor: fVal(p2si), txt: fracTxt(p2si) + ' = ' + nc(fVal(p2si), 4),
              color: COL.verde, nota: 'sabent que la primera va ser ' + nom },
            { lab: 'P(A\u2082 | A\u2081\u2032)', valor: fVal(p2no), txt: fracTxt(p2no) + ' = ' + nc(fVal(p2no), 4),
              color: COL.rojo, nota: 'sabent que la primera no ho va ser' }
          ],
          max: 1,
          cap: iguales
            ? 'Les tres barres mesuren el mateix: la primera extracció no aporta informació.'
            : 'Les barres són diferents: la primera extracció sí que informa sobre la segona.'
        });

        return arb + comp +
          resultado(fracTxt(pAmbas) + '  =  ' + nc(fVal(pAmbas), 4) + '  =  ' + pct(fVal(pAmbas), 2),
            'P(les dues ' + esc(nom) + ')') +
          '<div class="mx-info"><b>Càlcul del camí favorable.</b>' +
          KD('P(A_1 \\cap A_2) = P(A_1) \\cdot P(A_2 \\mid A_1) = ' + fracTex(p1) + ' \\cdot ' + fracTex(p2si) +
             ' = ' + fracFull(pAmbas)) +
          (dev
            ? 'Com a ' + K('P(A_2 \\mid A_1) = P(A_2) = ' + fracTex(p1)) + ', el producte es pot escriure ' +
              'directament com ' + K('P(A_1) \\cdot P(A_2)') + '.'
            : 'Aquí <b>no</b> es pot substituir la condicionada per ' + K('P(A_2)') + ': si ho fessin ' +
              'obtingues ' + K(fracTex(pIndep) + ' = ' + S.kf(fVal(pIndep), 4)) + ' en lloc de ' +
              K(S.kf(fVal(pAmbas), 4)) + '.') + '</div>' +
          tabla(['Camí', 'Producte', 'Probabilitat', 'Decimal'], [
            { celdas: ['Les dues ' + esc(nom), K(fracTex(p1) + ' \\cdot ' + fracTex(p2si)), K(fracTex(pAmbas)),
              nc(fVal(pAmbas), 4)], clase: 'ap-hi' },
            ['Primera sí, segona no', K(fracTex(p1) + ' \\cdot ' + fracTex(fResta(UNO, p2si))),
              K(fracTex(fProd(p1, fResta(UNO, p2si)))), nc(fVal(fProd(p1, fResta(UNO, p2si))), 4)],
            ['Primera no, segona sí', K(fracTex(fResta(UNO, p1)) + ' \\cdot ' + fracTex(p2no)),
              K(fracTex(fProd(fResta(UNO, p1), p2no))), nc(fVal(fProd(fResta(UNO, p1), p2no)), 4)],
            ['Cap', K(fracTex(fResta(UNO, p1)) + ' \\cdot ' + fracTex(fResta(UNO, p2no))),
              K(fracTex(fProd(fResta(UNO, p1), fResta(UNO, p2no)))),
              nc(fVal(fProd(fResta(UNO, p1), fResta(UNO, p2no))), 4)]
          ]) +
          (iguales
            ? bien('<b>Independents</b> ' + insignia('independientes', 'si') + '. ' +
                   K('P(A_2 \\mid A_1) = P(A_2) = ' + fracTex(p1)) +
                   ': el resultat de la primera extracció no canvia la probabilitat de la segona.')
            : mal('<b>Dependents</b> ' + insignia('dependientes', 'no') + '. ' +
                  K('P(A_2 \\mid A_1) = ' + fracTex(p2si)) + ' però ' +
                  K('P(A_2) = ' + fracTex(p2marginal)) +
                  ': la informació de la primera extracció sí que canvia la probabilitat de la segona.')) +
          nota('<b>Un detall sorprenent i molt útil.</b> Encara que les etapes siguin dependents, la probabilitat ' +
               'de la <b>segona</b> extracció sense condicionar val ' + K(fracTex(p2marginal)) +
               ', exactament el mateix que la de la primera. El que canvia amb la devolució no és la ' +
               'probabilitat marginal, sinó la <b>relació</b> entre les dues extraccions.') +
          aviso('<b>Com decidir en un examen.</b> Amb devolució (o amb llançaments repetits), independents. ' +
                'Sense devolució, dependents. Si l\'enunciat dóna una taula, l\'única prova vàlida és ' +
                'comprovar si ' + K('P(A \\cap B) = P(A) \\cdot P(B)') + '.');
      });
  };

  /* ==================================================================
     10) testIndependencia — el test de las tres condiciones (4.8.5.2)
     ================================================================== */
  R.testIndependencia = function (node) {
    shell(node,
      'El test de les tres condicions equivalents',
      'Dos successos són independents si es compleix <b>una</b> d\'aquestes tres condicions, i llavors es compleixen ' +
      'les tres: $P(A \\cap B) = P(A)P(B)$, $P(B \\mid A) = P(B)$, $P(A \\mid B) = P(A)$. ' + FORMATO_P + ' ' +
      'Escriu per exemple <code>0,525</code>, <code>0,295</code> i <code>0,105</code> i comprova les tres ' +
      'alhora: o passen totes o no passa cap.',
      [
        { id: 'pA', label: 'P(A)', type: 'text', value: '0,525' },
        { id: 'pB', label: 'P(B)', type: 'text', value: '0,295' },
        { id: 'pAB', label: 'P(A \u2229 B)', type: 'text', value: '0,105' },
        { type: 'presets', list: [
          { label: 'Hospital: nen i ulls blaus',
            title: 'Dependents: 0,525 · 0,295 = 0,1549 ≠ 0,105',
            apply: function (c) { c.pA.value = '0,525'; c.pB.value = '0,295'; c.pAB.value = '0,105'; } },
          { label: 'Classe de 22: bàsquet i futbol',
            apply: function (c) { c.pA.value = '7/22'; c.pB.value = '12/22'; c.pAB.value = '6/22'; } },
          { label: 'Caixa de 16 boles: vermella i numerada amb 1',
            title: 'Independents: 6/16 · 8 /16 = 3/16',
            apply: function (c) { c.pA.value = '6/16'; c.pB.value = '8/16'; c.pAB.value = '3/16'; } },
          { label: 'Atès: A = menor que 5, B = par',
            title: 'Independents: 2/3 · 1/2 = 1/3',
            apply: function (c) { c.pA.value = '4/6'; c.pB.value = '3/6'; c.pAB.value = '2/6'; } },
          { label: 'Dues figures amb devolució',
            apply: function (c) { c.pA.value = '0,3'; c.pB.value = '0,3'; c.pAB.value = '0,09'; } },
          { label: 'Incompatibles: la intersecció és buida',
            apply: function (c) { c.pA.value = '0,5'; c.pB.value = '0,5'; c.pAB.value = '0'; } }
        ] }
      ],
      function (v) {
        var pA = leeP(v.pA, 'P(A)');
        var pB = leeP(v.pB, 'P(B)');
        var pAB = leeP(v.pAB, 'P(A \u2229 B)');
        if (fVal(pAB) > fVal(pA) + 1e-12 || fVal(pAB) > fVal(pB) + 1e-12)
          throw Error('La intersecció no pot superar a cap dels dos successos: fa falta ' +
                      'P(A \u2229 B) \u2264 P(A) y P(A \u2229 B) \u2264 P(B).');
        if (fVal(fResta(fSuma(pA, pB), pAB)) > 1 + 1e-12)
          throw Error('Aquestes tres dades són impossibles: P(A ∪ B) = P(A) + P(B) − P(A ∩ B) sortiria ' +
                      'major que 1. Baixa P(A) o P(B), o puja la intersecció.');
        var prod = fProd(pA, pB);
        var c1 = fIgual(pAB, prod);
        var pBA = fIgual(pA, CERO) ? null : fDiv(pAB, pA);
        var pAB2 = fIgual(pB, CERO) ? null : fDiv(pAB, pB);
        var c2 = pBA ? fIgual(pBA, pB) : null;
        var c3 = pAB2 ? fIgual(pAB2, pA) : null;

        function ficha(tit, texi, izq, der, ok) {
          return tarjeta(tit,
            KD(texi) +
            kvs([['Membre esquerre', izq], ['Membre dret', der]]) +
            (ok === null
              ? aviso('No es pot comprovar: el denominador seria 0.')
              : (ok ? bien('Es compleix ' + insignia('sí', 'si')) : mal('No es compleix ' + insignia('no', 'no')))),
            ok === null ? 'ap-card-avi' : (ok ? 'ap-card-ok' : 'ap-card-ko'));
        }

        var todas = (c1 ? 1 : 0) + (c2 === true ? 1 : 0) + (c3 === true ? 1 : 0);
        var definidas = 1 + (c2 === null ? 0 : 1) + (c3 === null ? 0 : 1);

        var fig = venn({
          n: 2, pinta: ['ab'], color: c1 ? COL.verdeClaro : COL.rojoClaro,
          cap: c1
            ? 'La intersecció té <b>exactament</b> la mida que li correspon per atzar: ' +
              'el producte de les dues probabilitats.'
            : 'La intersecció és ' + (fVal(pAB) > fVal(prod) ? 'major' : 'menor') +
              ' del que li correspondria per atzar, i aquesta desviació és la dependència.',
          label: 'Diagrama de Venn del test d\'independència'
        });

        return fig +
          tabla(['Quantitat', 'Valor', 'Decimal'], [
            [K('P(A)'), K(fracTex(pA)), nc(fVal(pA), 4)],
            [K('P(B)'), K(fracTex(pB)), nc(fVal(pB), 4)],
            [K('P(A) \\cdot P(B)'), K(fracTex(prod)), nc(fVal(prod), 6)],
            { celdas: [K('P(A \\cap B)'), K(fracTex(pAB)), nc(fVal(pAB), 6)], clase: 'ap-hi' }
          ]) +
          '<div class="ap-grid3">' +
          ficha('Condició 1', 'P(A \\cap B) = P(A) \\cdot P(B)',
            fracTxt(pAB) + ' = ' + nc(fVal(pAB), 6), fracTxt(prod) + ' = ' + nc(fVal(prod), 6), c1) +
          ficha('Condició 2', 'P(B \\mid A) = P(B)',
            pBA ? fracTxt(pBA) + ' = ' + nc(fVal(pBA), 6) : 'no definida',
            fracTxt(pB) + ' = ' + nc(fVal(pB), 6), c2) +
          ficha('Condició 3', 'P(A \\mid B) = P(A)',
            pAB2 ? fracTxt(pAB2) + ' = ' + nc(fVal(pAB2), 6) : 'no definida',
            fracTxt(pA) + ' = ' + nc(fVal(pA), 6), c3) +
          '</div>' +
          resultado(c1 ? 'INDEPENDIENTES' : 'DEPENDIENTES',
            'Veredicte: ' + todas + ' de ' + definidas + ' condicions comprovables es compleixen') +
          (c1
            ? bien('<b>Les tres condicions són equivalents.</b> Comprovada una, les altres es dedueixen: ' +
                   'basta dividir la primera entre ' + K('P(A)') + ' o entri ' + K('P(B)') + '. ' +
                   'Per això en un examen es comprova <b>només la primera</b>, que no necessita denominadors.')
            : mal('<b>Dependents.</b> I si falla una condició, fallen les tres: són equivalents. ' +
                  'La diferència ' + K('P(A \\cap B) - P(A)P(B) = ' + S.kf(fVal(pAB) - fVal(prod), 6)) +
                  ' mesura quanta informació aporta un succés sobre l\'altre.')) +
          (fIgual(pAB, CERO) && !fIgual(pA, CERO) && !fIgual(pB, CERO)
            ? aviso('<b>Cas especial importantíssim.</b> Aquí els esdeveniments són <b>incompatibles</b> i cap és ' +
                    'impossible. Llavors ' + K('P(A \\cap B) = 0') + ' però ' + K('P(A)P(B) > 0') + ': ' +
                    'dos successos incompatibles de probabilitat no nul·la són <b>sempre dependents</b>.')
            : '') +
          nota('<b>Independència enfront d\'incompatibilitat.</b> La incompatibilitat es veu en el diagrama de Venn ' +
               '(els cercles no es toquen). La independència <b>no es veu</b>: depèn de les mides, no de la ' +
               'forma. Són idees diferents i gairebé oposades.');
      });
  };

  /* ==================================================================
     11) incompatibleVsIndependiente — dos ideas que se confunden (4.8.5.4)
     ================================================================== */
  R.incompatibleVsIndependiente = function (node) {
    shell(node,
      'Incompatible no és independent',
      'Són les dues paraules que més es confonen del tema. <b>Incompatibles</b> significa que no poden ' +
      'ocórrer alhora: $A \\cap B = \\varnothing$. <b>Independents</b> significa que un no informa del ' +
      'otro: $P(A \\cap B) = P(A) \\cdot P(B)$. ' + FORMATO_SET + ' ' +
      'Escriu per exemple $E =$ <code>1 2 3 4 5 6</code>, $A =$ <code>1 3 5</code> i $B =$ <code>2 4 6</code>: ' +
      'veuràs que són incompatibles i, precisament per això, dependents.',
      [
        { id: 'E', label: 'Espai mostral E', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succes A', type: 'text', value: '1 3 5' },
        { id: 'B', label: 'Success B', type: 'text', value: '2 4 6' },
        { type: 'presets', list: [
          { label: 'Donat: senar i parell',
            title: 'Incompatibles i dependents',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 3 5'; c.B.value = '2 4 6'; } },
          { label: 'Donat: menor que 5 i parell',
            title: 'Compatibles i independents',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 4'; c.B.value = '2 4 6'; } },
          { label: 'Donat: parell i major que 3',
            title: 'Compatibles i dependents',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '4 5 6'; } },
          { label: 'Dues monedes: primera cara i les dues iguals',
            apply: function (c) { c.E.value = 'CC CX XC XX'; c.A.value = 'CC CX'; c.B.value = 'CC XX'; } },
          { label: 'Successos incompatibles petits',
            apply: function (c) { c.E.value = '1 2 3 4'; c.A.value = '1'; c.B.value = '2 3'; } },
          { label: 'Un contingut en l\'altre',
            apply: function (c) { c.E.value = '1 2 3 4 5 6'; c.A.value = '2 4 6'; c.B.value = '2'; } }
        ] }
      ],
      function (v) {
        var E = leeE(v.E);
        var A = leeSub(v.A, E, 'el succés A');
        var B = leeSub(v.B, E, 'el succés B');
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
            ? 'Els dos successos no comparteixen cap resultat: ' + K('A \\cap B = \\varnothing') + '. ' +
              'La incompatibilitat <b>sí</b> es veu en el diagrama.'
            : 'Els dos successos comparteixen ' + In.length + ' resultat(s). La independència, en canvi, ' +
              'no es veu en el dibuix: cal calcular.',
          label: 'Diagrama de Venn dels dos successos'
        });

        var cuadro = tabla(['Concepte', 'Es compleix?', 'Comprovació'], [
          { celdas: ['Incompatibles', inc ? insignia('sí', 'si') : insignia('no', 'no'),
            K('A \\cap B = ' + (In.length ? setTex(In, E) : '\\varnothing') + ', \\; P(A \\cap B) = ' + fracTex(pIn))],
            clase: inc ? 'ap-hi' : '' },
          { celdas: ['Independents', ind ? insignia('sí', 'si') : insignia('no', 'no'),
            K('P(A) \\cdot P(B) = ' + fracTex(pA) + ' \\cdot ' + fracTex(pB) + ' = ' + fracTex(prod) +
              (ind ? ' = ' : ' \\ne ') + fracTex(pIn) + ' = P(A \\cap B)')],
            clase: ind ? 'ap-hi' : '' }
        ]);

        var cuatro =
          '<div class="ap-grid2">' +
          tarjeta('Incompatibles i dependents',
            '<p>El cas del dau: ' + K('A = \\{1,3,5\\}') + ' i ' + K('B = \\{2,4,6\\}') + '. ' +
            K('P(A)P(B) = 0{,}25') + ' però ' + K('P(A \\cap B) = 0') + '.</p>' +
            '<p>Saber que ha sortit senar informa moltíssim sobre «parell»: la torna impossible.</p>',
            (inc && !ind) ? 'ap-card-ok' : '') +
          tarjeta('Compatibles i independents',
            '<p>El cas ' + K('A = \\{1,2,3,4\\}') + ' i ' + K('B = \\{2,4,6\\}') + ': ' +
            K('\\frac{2}{3} \\cdot \\frac{1}{2} = \\frac{1}{3} = P(A \\cap B)') + '.</p>' +
            '<p>Es tallen, i així i tot cap informa de l\'altre.</p>',
            (!inc && ind) ? 'ap-card-ok' : '') +
          '</div>' +
          '<div class="ap-grid2">' +
          tarjeta('Compatibles i dependents',
            '<p>El cas més freqüent en els problemes: ' + K('A = \\{2,4,6\\}') + ' i ' + K('B = \\{4,5,6\\}') + '.</p>' +
            '<p>Es tallen i a més un informa de l\'altre.</p>',
            (!inc && !ind) ? 'ap-card-ok' : '') +
          tarjeta('Incompatibles i independents',
            '<p>Només és possible si algun dels dos esdeveniments té probabilitat <b>zero</b>. ' +
            'Amb esdeveniments de probabilitat no nul·la, aquesta casella està <b>buida</b>.</p>',
            (inc && ind) ? 'ap-card-avi' : '') +
          '</div>';

        var veredicto = inc
          ? (ind
            ? aviso('Són incompatibles i, formalment, independents: això només pot passar perquè ' +
                    'dos successos té probabilitat 0. És un cas degenerat sense interès pràctic.')
            : mal('<b>Incompatibles però dependents.</b> I no és casualitat: si ' + K('P(A) > 0') + ', ' +
                  K('P(B) > 0') + ' i ' + K('P(A \\cap B) = 0') + ', entonces ' +
                  K('P(A)P(B) > 0 = P(A \\cap B)') + ', així que la independència és <b>impossible</b>. ' +
                  'Dos successos incompatibles de probabilitat no nul·la són sempre dependents.'))
          : (ind
            ? bien('<b>Compatibles i independents.</b> Es tallen (comparteixen ' + In.length + ' resultado(s)) ' +
                   'i així i tot ' + K('P(B \\mid A) = P(B)') + ': la intersecció té just la mida que li correspon ' +
                   'correspon per atzar.')
            : nota('<b>Compatibles i dependents.</b> És el cas més habitual en els problemes del tema: ' +
                   'els successos es tallen i a més un informa de l\'altre.'));

        return fig + cuadro +
          resultado((inc ? 'Incompatibles' : 'Compatibles') + '  ·  ' + (ind ? 'Independents' : 'Dependents'),
            'Doble veredicte') +
          cuatro + veredicto +
          '<div class="mx-info"><b>La demostració que convé recordar.</b>' +
          pasos([
            'Suposem ' + K('A \\cap B = \\varnothing') + ' amb ' + K('P(A) > 0') + ' i ' + K('P(B) > 0') + '.',
            'Llavors ' + K('P(A \\cap B) = 0') + ' però ' + K('P(A) \\cdot P(B) > 0') + '.',
            'Els dos nombres no poden ser iguals, així que la condició d\'independència falla: ' +
              'els successos són <b>dependents</b>.'
          ]) + '</div>' +
          aviso('<b>Un truc de vocabulari.</b> «Incompatible» parla de <b>coexistència</b> (poden passar a la ' +
                'vegada?) i es resol mirant el dibuix. «Independent» parla de <b>informació</b> ' +
                '(sabreu un canvieu l\'altre?) i es resol calculant.');
      });
  };

  /* ==================================================================
     12) asimetria — P(A|B) no es P(B|A) (4.8.6.1)
     ================================================================== */
  R.asimetria = function (node) {
    shell(node,
      'L\'asimetria de la condicionada',
      'Les dues condicionades d\'una parella de successos comparteixen numerador i es diferencien només en el ' +
      'denominador, així que en general <b>no coincideixen</b>. Mou els dos controls lliscants de mida del grup ' +
      'i el percentatge del tret en cada grup, per exemple <code>105</code> i <code>95</code> persones amb ' +
      '<code>20</code>% i <code>40</code>%, i observa com se separen $P(A \\mid B)$ i $P(B \\mid A)$.',
      [
        { id: 'n1', label: 'Mida del grup A', type: 'range', min: 10, max: 400, step: 5, value: 105 },
        { id: 'n2', label: 'Mida del grup A', type: 'range', min: 10, max: 400, step: 5, value: 95 },
        { id: 'r1', label: 'Tret B en el grup A (%)', type: 'range', min: 0, max: 100, step: 1, value: 20 },
        { id: 'r2', label: 'Tret B en el grup A (%)', type: 'range', min: 0, max: 100, step: 1, value: 40 },
        { type: 'presets', list: [
          { label: 'Hospital: nens i nenes d\'ulls blaus',
            title: '105 nens al 20 % i 95 nenes al 40 %',
            apply: function (c) { c.n1.value = 105; c.n2.value = 95; c.r1.value = 20; c.r2.value = 40; } },
          { label: 'Grups molt desiguals',
            title: 'Un grup gran amb poc tret domina la columna',
            apply: function (c) { c.n1.value = 400; c.n2.value = 20; c.r1.value = 10; c.r2.value = 90; } },
          { label: 'Prova mèdica: tret rar',
            apply: function (c) { c.n1.value = 10; c.n2.value = 400; c.r1.value = 99; c.r2.value = 5; } },
          { label: 'Mateix percentatge en els dos grups',
            title: 'Independència: les condicionades del tret coincideixen',
            apply: function (c) { c.n1.value = 200; c.n2.value = 100; c.r1.value = 30; c.r2.value = 30; } },
          { label: 'Grups iguals: les dues condicionades coincideixen',
            apply: function (c) { c.n1.value = 100; c.n2.value = 100; c.r1.value = 40; c.r2.value = 40; } }
        ] }
      ],
      function (v) {
        var n1 = entero(v.n1, 1, 400, 'La mida del grup A');
        var n2 = entero(v.n2, 1, 400, 'La mida del grup A');
        var r1 = numero(v.r1, 0, 100, 'El percentatge del tret a A');
        var r2 = numero(v.r2, 0, 100, 'El percentatge del tret en A');
        var b1 = Math.round(n1 * r1 / 100), b2 = Math.round(n2 * r2 / 100);
        var tot = n1 + n2, colB = b1 + b2;
        if (colB === 0)
          throw Error('Amb el tret al 0 % en els dos grups no hi ha ningú que el tingui, i no es pot ' +
                      'condicionar a B. Puja algun dels dos percentatges.');

        var tab = contingencia({
          cols: ['Tret B', 'Sense tret'],
          filas: [
            { lab: 'Grup A', celdas: [b1, n1 - b1] },
            { lab: 'Grup A\u2032', celdas: [b2, n2 - b2] }
          ],
          capC: 'Tret', capF: 'Grup',
          resalta: [{ f: 0, c: 0 }],
          cap: 'La cel·la comuna val ' + b1 + '. Per a ' + K('P(B \\mid A)') + ' es divideix entre el total de la ' +
               'fila (' + n1 + '); per a ' + K('P(A \\mid B)') + 'entre el total de la columna (' + colB + ').'
        });

        var pBA = razon(b1, n1, 'el grup A');
        var pAB = razon(b1, colB, 'el tret B');
        var pA = frac(n1, tot), pB = frac(colB, tot);

        var comp = barras({
          items: [
            { lab: 'P(B | A)', valor: fVal(pBA), txt: fracTxt(pBA) + ' = ' + pct(fVal(pBA), 1), color: COL.verde,
              nota: 'del grup A, quants tenen el tret: ' + b1 + ' de ' + n1 },
            { lab: 'P(A | B)', valor: fVal(pAB), txt: fracTxt(pAB) + ' = ' + pct(fVal(pAB), 1), color: COL.naranja,
              nota: 'dels quals tenen el tret, quants són de A: ' + b1 + ' de ' + colB }
          ],
          max: 1,
          cap: 'Dues preguntes diferents sobre la mateixa cel·la. Només coincideixen si els totals de fila i de ' +
               'columna són iguals.'
        });

        var dif = Math.abs(fVal(pBA) - fVal(pAB));

        return tab + comp +
          '<div class="ap-grid2">' +
          tarjeta('P(B | A)', KD('\\frac{' + b1 + '}{' + n1 + '} = ' + fracFull(pBA)) +
            '<p>Univers: el grup A.</p>', 'ap-card-ok') +
          tarjeta('P(A | B)', KD('\\frac{' + b1 + '}{' + colB + '} = ' + fracFull(pAB)) +
            '<p>Univers: els qui tenen el tret.</p>', 'ap-card-avi') +
          '</div>' +
          resultado(pct(fVal(pBA), 1) + '   enfront de   ' + pct(fVal(pAB), 1),
            'P(B | A) i P(A | B): mateixa cel·la, universos diferents') +
          '<div class="mx-info"><b>La relació exacta entre les dues.</b> De ' +
          K('P(A \\cap B) = P(A)P(B \\mid A) = P(B)P(A \\mid B)') + ' es buida' +
          KD('P(A \\mid B) = P(B \\mid A) \\cdot \\frac{P(A)}{P(B)} = ' + S.kf(fVal(pBA), 4) +
             ' \\cdot \\frac{' + S.kf(fVal(pA), 4) + '}{' + S.kf(fVal(pB), 4) + '} = ' + S.kf(fVal(pAB), 4)) +
          'El factor de correcció és el quocient de probabilitats <b>a priori</b>. ' +
          'Aquesta igualtat és, literalment, el teorema de Bayes amb dos successos.</div>' +
          (dif < 1e-12
            ? bien('Aquí les dues condicionades coincideixen, i això passa exactament quan ' + K('P(A) = P(B)') +
                   ', és a dir, quan el total de la fila i el de la columna són iguals. És l\'excepció.')
            : nota('Les dues condicionades es diferencien en ' + nc(100 * dif, 1) + ' punts percentuals. ' +
                   'Com més diferents són ' + K('P(A)') + ' i ' + K('P(B)') + ', major és la separació.')) +
          aviso('<b>Com es diu malament i com es diu bé.</b> «El 40% dels d\'ulls blaus són nenes» i ' +
                '«el 40% de les nenes té ulls blaus» són afirmacions <b>diferents</b>. Abans de calcular, ' +
                'localitza en l\'enunciat quin és el conjunt de referència: aquest és el denominador.');
      });
  };

  /* ==================================================================
     13) fiscal — la falacia del fiscal (4.8.6.2)
     ================================================================== */
  R.fiscal = function (node) {
    shell(node,
      'La fal·làcia del fiscal',
      'Un tret apareix en 1 de cada milió de persones i coincideix amb el del sospitós. ' +
      'El fiscal diu: «la probabilitat d\'aquesta coincidència sent innocent és d\'una entre un milió, ' +
      'després és culpable». Confon $P(\\text{prova} \\mid \\text{innocent})$ amb ' +
      '$P(\\text{innocent} \\mid \\text{prova})$. ' +
      'Escriu la mida de la població i la freqüència del tret, per exemple <code>1000000</code> ' +
      'i <code>1000000</code> (una entre un milió), i compara les dues probabilitats.',
      [
        { id: 'N', label: 'Persones de la població', type: 'number', min: 100, max: 100000000, step: 100, value: 1000000 },
        { id: 'M', label: 'El tret apareix en 1 de cada...', type: 'number', min: 2, max: 100000000, step: 1, value: 1000000 },
        { id: 'cul', label: 'Culpables (sempre coincideixen)', type: 'number', min: 1, max: 10, value: 1 },
        { type: 'presets', list: [
          { label: 'Tret d\'1 entre un milió, població d\'un milió',
            title: 'P(culpable | coincidencia) ≈ 0,5',
            apply: function (c) { c.N.value = 1000000; c.M.value = 1000000; c.cul.value = 1; } },
          { label: 'Ciutat de 100 000 habitants',
            apply: function (c) { c.N.value = 100000; c.M.value = 1000000; c.cul.value = 1; } },
          { label: 'Tret menys rar: 1 entre 10 000',
            apply: function (c) { c.N.value = 1000000; c.M.value = 10000; c.cul.value = 1; } },
          { label: 'Tret raríssim: 1 entre cent milions',
            apply: function (c) { c.N.value = 1000000; c.M.value = 100000000; c.cul.value = 1; } },
          { label: 'Població petita: un poble de 2 000',
            apply: function (c) { c.N.value = 2000; c.M.value = 1000000; c.cul.value = 1; } }
        ] }
      ],
      function (v) {
        var N = entero(v.N, 100, 100000000, 'El nombre de persones de la població');
        var M = entero(v.M, 2, 100000000, 'La raresa del tret');
        var cul = entero(v.cul, 1, 10, 'El nombre de culpables');
        if (cul >= N) throw Error('Els culpables han de ser molts menys que la població.');
        var inocentes = N - cul;
        var coincIn = inocentes / M;
        var coincTot = cul + coincIn;
        var pCulpable = coincTot > 0 ? cul / coincTot : 0;
        var pPruebaInocente = 1 / M;

        var tab = tabla(['Grup', 'Persones', 'Coincideixen amb el tret', 'Comentari'], [
          [K('\\text{Culpable}'), nc(cul, 0), nc(cul, 0), 'coincideix amb seguretat'],
          [K('\\text{Innocent}'), nc(inocentes, 0), nc(coincIn, 2),
            'una de cada ' + nc(M, 0) + ' coincideix per atzar'],
          { celdas: ['Total', nc(N, 0), nc(coincTot, 2), 'persones compatibles amb la prova'], clase: 'ap-tot' }
        ]);

        var escP = coincTot > 240 ? 240 / coincTot : 1;
        var celCul = Math.max(1, Math.round(cul * escP));
        var celIn = Math.max(0, Math.round(coincIn * escP));
        var pic = pictograma({
          grupos: [
            { lab: 'Culpable que coincideix', n: celCul, color: COL.rojo },
            { lab: 'Innocents que coincideixen per atzar', n: celIn, color: COL.azulClaro }
          ],
          cols: 30,
          cap: 'Cada casella és una persona <b>compatible amb la prova</b>' +
               (escP < 1 ? ' (dibuix a escala: cada casella representa ' + nc(1 / escP, 1) + ' personas)' : '') +
               '. La pregunta del judici no és quants innocents hi ha al país, sinó quina part de ' +
               '<b>aquestes</b> caselles és el culpable.'
        });

        var comp = barras({
          items: [
            { lab: 'P(prova | innocent)', valor: pPruebaInocente,
              txt: '1 / ' + nc(M, 0) + ' = ' + nc(pPruebaInocente, 8), color: COL.azul,
              nota: 'el que diu el fiscal: sembla aclaparador' },
            { lab: 'P(culpable | prova)', valor: pCulpable, txt: nc(pCulpable, 4) + ' = ' + pct(pCulpable, 2),
              color: COL.rojo, nota: 'el que de debò importa en el judici' }
          ],
          max: 1,
          cap: 'Dos números que el discurs del fiscal presenta com si fossin el mateix. No ho són.'
        });

        return tab + pic + comp +
          resultado(pct(pCulpable, 2), 'P(culpable | coincidencia del rasgo)') +
          '<div class="mx-info"><b>Els comptes.</b>' +
          pasos([
            'Innocents: ' + nc(inocentes, 0) + '. D\'ells coincideixen per atzar ' +
              K('\\frac{' + nc(inocentes, 0) + '}{' + nc(M, 0) + '} \\approx ' + nc(coincIn, 2)) + ' personas.',
            'Culpables que coincideixen: ' + nc(cul, 0) + ' (coincideixen amb seguretat).',
            'Total de persones compatibles amb la prova: ' + nc(coincTot, 2) + '.',
            'Per tant ' + K('P(\\text{culpable} \\mid \\text{coincidència}) = \\frac{' + nc(cul, 0) + '}{' +
              nc(coincTot, 2) + '} \\approx ' + S.kf(pCulpable, 4)) + '.'
          ]) + '</div>' +
          (pCulpable < 0.9
            ? mal('<b>La prova no basta per si sola.</b> És cert que ' +
                  K('P(\\text{coincidència} \\mid \\text{innocent}) = ' + S.kf(pPruebaInocente, 8)) +
                  ' és minúscula, però això <b>no</b> significa que la probabilitat d\'innocència sigui minúscula: ' +
                  'aquí ' + K('P(\\text{innocent} \\mid \\text{coincidència}) = ' + S.kf(1 - pCulpable, 4)) +
                  ' = ' + pct(1 - pCulpable, 2) + '.')
            : bien('Amb una població tan petita enfront de la raresa del tret, la prova sí que és molt ' +
                   'concluyente: ' + pct(pCulpable, 2) + '. Prova a augmentar la població i veuràs com cau.')) +
          nota('<b>On està el truc.</b> Si el tret apareix en 1 de cada ' + nc(M, 0) + ' persones i la ' +
               'població té ' + nc(N, 0) + ', el nombre esperat d\'innocents que coincideixen ' +
               nc(coincIn, 2) + '. El fiscal calcula sobre <b>una</b> persona; el jurat ha de calcular ' +
               'sobre <b>tots</b> els que podrien haver coincidit.') +
          aviso('<b>El mateix error, tres disfresses.</b> «Casi ningú dóna positiu estant sa, després si has donat ' +
                'positiu estàs malalt»; «gairebé cap innocent coincideix, després el que coincideix és culpable»; ' +
                '«gairebé cap correu legítim diu gratis, després el que ho diu és spam». En els tres casos falta ' +
                'la <b>taxa basi</b>, i per això fa falta el teorema de Bayes.');
      });
  };

  /* ==================================================================
     14) sistemaCompleto — qué es un sistema completo de sucesos (4.9.1)
     ================================================================== */
  R.sistemaCompleto = function (node) {
    shell(node,
      'Què és un sistema complet de successos',
      'Un sistema complet (o partició) és una llista d\'esdeveniments que <b>esgoten</b> totes les possibilitats ' +
      'sense <b>solapar-se</b>: incompatibles dos a dos i amb unió igual a $E$. La conseqüència immediata és ' +
      'que les seves probabilitats sumen 1. ' +
      'Escriu les probabilitats separades per punt i coma, per exemple <code>60%; 25%; 15%</code>, ' +
      'i també valen <code>0,6; 0,25; 0,15</code> o <code>3/5; 1/4; 3/20</code>.',
      [
        { id: 'ps', label: 'Probabilitats dels successos', type: 'text', value: '60%; 25%; 15%' },
        { id: 'nombres', label: 'Noms (opcional, separats per punt i coma)', type: 'text',
          value: 'Factoria 1; Factoria 2; Factoria 3' },
        { type: 'presets', list: [
          { label: 'Tres factories: 60 %, 25 % i 15 %',
            apply: function (c) { c.ps.value = '60%; 25%; 15%'; c.nombres.value = 'Factoria 1; Factoria 2; Factoria 3'; } },
          { label: 'El sistema mínim: A i el seu contrari',
            apply: function (c) { c.ps.value = '0,3; 0,7'; c.nombres.value = 'A; no A'; } },
          { label: 'Tres màquines: 35 %, 40 % i 25 %',
            apply: function (c) { c.ps.value = '35%; 40%; 25%'; c.nombres.value = 'Màquina A; Màquina B; Màquina C'; } },
          { label: 'Dues urnes triades amb una moneda',
            apply: function (c) { c.ps.value = '1/2; 1/2'; c.nombres.value = 'Urna verda; Urna vermella'; } },
          { label: 'Dau: surt 1 o 2, o no surt',
            apply: function (c) { c.ps.value = '1/3; 2/3'; c.nombres.value = 'Surt 1 o 2; No surt'; } },
          { label: 'Una llista que no és un sistema complet',
            title: 'Les probabilitats no sumen 1',
            apply: function (c) { c.ps.value = '0,4; 0,3; 0,2'; c.nombres.value = 'Grup 1; Grup 2; Grup 3'; } }
        ] }
      ],
      function (v) {
        var trozos = String(v.ps == null ? '' : v.ps).split(';');
        var noms = String(v.nombres == null ? '' : v.nombres).split(';');
        var ps = [];
        trozos.forEach(function (t) {
          if (!t.trim()) return;
          ps.push(leeP(t, 'La probabilitat «' + t.trim() + '»'));
        });
        if (ps.length < 2)
          throw Error('Un sistema complet necessita almenys dos successos. Escriu alguna cosa com a 60%; 25%; 15%');
        if (ps.length > 8)
          throw Error('Treballa amb un màxim de 8 successos perquè la figura continuï sent llegible.');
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
          cap: 'Si els successos formen una partició, aquestes barres encaixen exactament en el 100% ' +
               'de l\'espai mostral: ni buit ni solapament.'
        });

        var filas = ps.map(function (p, i) {
          return [esc(nombres[i]), K(fracTex(p)), nc(fVal(p), 4), pct(fVal(p), 2)];
        });
        filas.push({ celdas: ['Suma', K(fracTex(suma)), nc(fVal(suma), 4), pct(fVal(suma), 2)],
          clase: ok ? 'ap-tot' : 'ap-tot ap-mark' });

        var falla = fVal(suma) > 1 ? 'es passen de 1' : 'no arriben a 1';

        return fig +
          tabla(['Succes', 'Probabilitat exacta', 'Decimal', 'Percentatge'], filas) +
          resultado(fracTxt(suma) + '  =  ' + nc(fVal(suma), 4),
            'Suma de probabilitats ' + (ok ? '(correcte: val 1)' : '(hauria de valer 1)')) +
          '<div class="mx-info"><b>Les tres condicions de la definició.</b>' +
          pasos([
            '<b>Cap és impossible</b>: ' + K('P(A_i) > 0') + ' per a tot $i$ ' +
              (ps.filter(function (p) { return fIgual(p, CERO); }).length
                ? insignia('hi ha algun nul', 'avi') : insignia('es compleix', 'si')) + '.',
            '<b>Incompatibles dos a dos</b>: ' + K('A_i \\cap A_j = \\varnothing') + ' si ' + K('i \\ne j') +
              '. Això no es comprova amb nombres: es llegeix en l\'enunciat. ' +
              'Cada peça fabricada ve de <b>una sola</b> factoria, cada persona pertany a <b>un sol</b> grup.',
            '<b>La seva unió és tot</b> ' + K('E') + ': no queda cap cas fora de la llista.'
          ]) +
          'De les dues últimes es dedueix la propietat que serveix de control: ' +
          KD('P(A_1) + P(A_2) + \\cdots + P(A_n) = P(E) = 1') + '</div>' +
          (ok
            ? bien('<b>És un sistema complet.</b> Les probabilitats sumen exactament 1, així que la llista ' +
                   'pot usar-se com a partició en el teorema de la probabilitat total.')
            : mal('<b>No és un sistema complet.</b> Les probabilitats ' + falla + ': suman ' +
                  fracTxt(suma) + ' = ' + nc(fVal(suma), 4) + '. ' +
                  (fVal(suma) < 1
                    ? 'Falta almenys un cas per cobrir; sovint el que falta és «cap de les anteriors», ' +
                      'amb probabilitat ' + fracTxt(fResta(UNO, suma)) + '.'
                    : 'Els successos se solapen, i llavors els casos comuns es compten dues vegades.'))) +
          nota('<b>El sistema complet més útil de tots.</b> El més petit possible: ' + K('\\{A, A\'\\}') +
               ' amb ' + K('P(A) + P(A\') = 1') + '. Gairebé tots els problemes de probabilitat total amb dos ' +
               'branques (malalt o sa, defectuós o correcte, fumador o no fumador) usen justament est.') +
          aviso('<b>Per què importa tant.</b> Sense partició no hi ha teorema de la probabilitat total ni teorema ' +
                'de Bayes: els dos es demostren descomponent el succés $B$ en trossos que no es trepitgen. ' +
                'Abans d\'aplicar qualsevol dels dos, escriu la partició i comprova que suma 1.');
      });
  };

  /* ==================================================================
     15) total — el teorema de la probabilidad total (4.9.2 y 4.9.3)
     ================================================================== */
  R.total = function (node) {
    shell(node,
      'El teorema de probabilitat total',
      'Quan un esdeveniment $B$ pot arribar per diversos camins incompatibles, la seva probabilitat és la ' +
      '<b>suma ponderada</b> del que aporta cada camí: ' +
      '$P(B) = \\sum_i P(A_i) \\cdot P(B \\mid A_i)$. ' + FORMATO_CAUSAS + ' ' +
      'Canvia el nom de l\'efecte i afegeix o suprimiu línies: l\'arbre i la taula es refanen.',
      [
        { id: 'causas', label: 'Sistema complet de causes', type: 'area', rows: 5,
          value: 'Factoria 1; 60%; 1%\nFactoria 2; 25%; 4%\nFactoria 3; 15%; 2%' },
        { id: 'efecto', label: 'Nom curt de l\'efecte', type: 'text', value: 'D' },
        { type: 'presets', list: [
          { label: 'Tres factories i les peces defectuoses',
            title: 'P(D) = 0,019',
            apply: function (c) {
              c.causas.value = 'Factoria 1; 60%; 1%\nFactoria 2; 25%; 4%\nFactoria 3; 15%; 2%';
              c.efecto.value = 'D';
            } },
          { label: 'Tres màquines de caragols',
            title: 'P(defectuoso) = 0,0285',
            apply: function (c) {
              c.causas.value = 'Màquina A; 35%; 3%\nMàquina B; 40%; 2%\nMàquina C; 25%; 4%';
              c.efecto.value = 'D';
            } },
          { label: 'Institut: ciències i lletres',
            title: 'P(aprueba) = 0,69',
            apply: function (c) {
              c.causas.value = 'Ciencias; 45%; 80%\nLetras; 55%; 60%';
              c.efecto.value = 'A';
            } },
          { label: 'Dues urnes triades amb una moneda',
            title: 'P(blanca) = 0,70',
            apply: function (c) {
              c.causas.value = 'Urna verde; 1/2; 3/5\nUrna roja; 1/2; 4/5';
              c.efecto.value = 'B';
            } },
          { label: 'Tres proveïdors',
            title: 'P(defectuoso) = 0,029',
            apply: function (c) {
              c.causas.value = 'Proveedor 1; 50%; 2%\nProveedor 2; 30%; 3%\nProveedor 3; 20%; 5%';
              c.efecto.value = 'D';
            } },
          { label: 'Fumadors i malaltia respiratòria',
            title: 'P(enfermedad) = 0,124',
            apply: function (c) {
              c.causas.value = 'Fumador; 30%; 25%\nNo fumador; 70%; 7%';
              c.efecto.value = 'R';
            } }
        ] }
      ],
      function (v) {
        var causas = leeCausas(v.causas);
        var efecto = String(v.efecto || 'B').trim().slice(0, 3) || 'B';
        var ap = aportaciones(causas);

        var arb = arbolCausas(causas, efecto, {
          cap: 'Les branques del primer nivell són les causes i sumen 1. Les del segon són les condicionades. ' +
               'Els fulls marcats amb ' + esc(efecto) + ' són les que cal <b>sumar</b>.'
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
          cap: 'Cada barra és la aportació ' + K('P(A_i) \\cdot P(' + efecto + ' \\mid A_i)') +
               '. La suma de totes és ' + K('P(' + efecto + ')') + '.'
        });

        return arb +
          tabla(['Causa', 'A priori', 'Condicionada', 'Aportació', 'Decimal', 'Pes en el total'], filas) +
          bb +
          resultado(fracTxt(ap.total) + '  =  ' + nc(fVal(ap.total), 6) + '  =  ' + pct(fVal(ap.total), 3),
            'P(' + esc(efecto) + '), probabilitat total de l\'efecte') +
          '<div class="mx-info"><b>Aplicació de la fórmula.</b>' +
          KD('P(' + efecto + ') = ' + suma + ' = ' + fracFull(ap.total)) +
          'Es multiplica al llarg de cada camí (regla del producte) i se sumen els camins ' +
          '(són incompatibles, així que no cal restar res).</div>' +
          '<div class="mx-info"><b>Per què la demostració és tan curta.</b>' +
          pasos([
            'La partició curta ' + K(efecto) + ' en trossos que no es trepitgen: ' +
              K(efecto + ' = (A_1 \\cap ' + efecto + ') \\cup \\cdots \\cup (A_n \\cap ' + efecto + ')') + '.',
            'En ser incompatibles, les probabilitats se sumen: ' +
              K('P(' + efecto + ') = \\sum_i P(A_i \\cap ' + efecto + ')') + '.',
            'Cada tros es calcula amb la regla del producte: ' +
              K('P(A_i \\cap ' + efecto + ') = P(A_i) \\cdot P(' + efecto + ' \\mid A_i)') + '.'
          ]) + '</div>' +
          controlMedia(causas, ap.total, efecto) +
          nota('<b>Lectura del resultat com a mitjana ponderada.</b> ' + K('P(' + efecto + ')') + ' és la mitjana de ' +
               'les condicionades, pesada per la grandària de cada causa. Per això una causa molt dolenta però molt ' +
               'petita a penes mou el total, i una causa mitjana però enorme el domina.') +
          aviso('<b>Abans d\'aplicar el teorema, dues comprovacions.</b> Que les causes formin un sistema ' +
                'complet (les seves probabilitats sumen 1) i que cada condicionada estigui escrita en el sentit ' +
                'correcte: ' + K('P(' + efecto + ' \\mid A_i)') + ', mai a l\'inrevés.');
      });
  };

  /* ==================================================================
     16) tresFactorias — el problema de las tres factorías (4.9.3.1)
     ================================================================== */
  R.tresFactorias = function (node) {
    shell(node,
      'Les tres factories, pas a pas',
      'Una empresa fabrica el 60 %, el 25 % i el 15 % de la seva producció en tres factories, amb un 1 %, ' +
      'un 4% i un 2% de peces defectuoses. Mou els controls lliscants: els dos primers fixen el repartiment de ' +
      'la producció i el tercer s\'ajusta només perquè sumi 100%. Els tres últims són els percentatges ' +
      'de defectuoses, per exemple <code>1</code>, <code>4</code> i <code>2</code>.',
      [
        { id: 'q1', label: 'Producció de la factoria 1 (%)', type: 'range', min: 0, max: 100, step: 1, value: 60 },
        { id: 'q2', label: 'Producció de la factoria 2 (%)', type: 'range', min: 0, max: 100, step: 1, value: 25 },
        { id: 'd1', label: 'Defectuoses en la factoria 1 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 1 },
        { id: 'd2', label: 'Defectuoses en la factoria 2 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 4 },
        { id: 'd3', label: 'Defectuoses en la factoria 3 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 2 },
        { id: 'cierre', label: 'Tanca la factoria 2 i reparteix la seva producció', type: 'check', value: false },
        { type: 'presets', list: [
          { label: 'Dades de l\'enunciat',
            title: 'P(D) = 0,019',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'Tanca la factoria 2',
            title: 'El seu 25 % es reparteix proporcionalment: P(D) = 0,01275',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = true;
            } },
          { label: 'Tota la producció en la millor factoria',
            apply: function (c) {
              c.q1.value = 100; c.q2.value = 0; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'Repartiment uniforme entre les tres',
            apply: function (c) {
              c.q1.value = 34; c.q2.value = 33; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'La pitjor factoria s\'emporta gairebé tot',
            apply: function (c) {
              c.q1.value = 10; c.q2.value = 80; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
              c.cierre.checked = false;
            } },
          { label: 'Mateix percentatge de fallades en les tres',
            title: 'Llavors P(D) coincideix amb aquest percentatge',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 3; c.d2.value = 3; c.d3.value = 3;
              c.cierre.checked = false;
            } }
        ] }
      ],
      function (v) {
        var q1 = numero(v.q1, 0, 100, 'La producció de la factoria 1');
        var q2 = numero(v.q2, 0, 100, 'La producció de la factoria 2');
        if (q1 + q2 > 100)
          throw Error('Les dues primeres factories no poden produir més del 100% entre les dues: ara sumen ' +
                      nc(q1 + q2, 1) + ' %. Baixa un dels dos lliscadors.');
        var q3 = 100 - q1 - q2;
        var d1 = numero(v.d1, 0, 20, 'El percentatge de defectuoses de la factoria 1');
        var d2 = numero(v.d2, 0, 20, 'El percentatge de defectuoses de la factoria 2');
        var d3 = numero(v.d3, 0, 20, 'El percentatge de defectuoses de la factoria 3');
        var cierre = v.cierre === true || v.cierre === 'true';

        var prod = [q1, q2, q3], def = [d1, d2, d3];
        var nombres = ['Factoria 1', 'Factoria 2', 'Factoria 3'];
        if (cierre) {
          var resto = q1 + q3;
          if (resto <= 0)
            throw Error('No es pot tancar la factoria 2 si les altres dues no produeixen res: ' +
                        'puja la producció de la factoria 1 o de la 3.');
          prod = [q1 + q2 * q1 / resto, 0, q3 + q2 * q3 / resto];
        }
        var causas = [];
        for (var i = 0; i < 3; i++) {
          if (prod[i] <= 0) continue;
          causas.push({ lab: nombres[i], prior: S.fDiv(S.decFrac(prod[i]), frac(100, 1)),
            cond: S.fDiv(S.decFrac(def[i]), frac(100, 1)) });
        }
        if (!causas.length)
          throw Error('Alguna factoria ha de produir alguna cosa: puja algun dels lliscadors de producció.');
        var ap = aportaciones(causas);

        var arb = arbolCausas(causas, 'D', {
          cap: 'Primer nivell: de quina factoria ve la peça. Segon nivell: si surt defectuosa o no. ' +
               'Se sumen les fulles amb D.'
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
          '<div class="mx-info"><b>Els cinc passos del mètode.</b>' +
          pasos([
            '<b>Identifico l\'esdeveniment B</b>: la peça és defectuosa, ' + K('D') + '.',
            '<b>Identifico la partició</b>: ' + causas.map(function (c) { return esc(c.lab); }).join(', ') +
              '. Cada peça ve d\'una sola factoria, així que són incompatibles, i no n\'hi ha d\'altres: ' +
              'la seva unió és tot. Les vostres probabilitats sumen ' + fracTxt(sumaF(causas.map(function (c) { return c.prior; }))) + '.',
            '<b>Escric les dades en el lloc</b>: els percentatges de producció són les ' +
              K('P(A_i)') + ' i els de defectuoses són les ' + K('P(D \\mid A_i)') + '.',
            '<b>Aplico la fórmula</b>: ' + K('P(D) = \\sum_i P(A_i) \\cdot P(D \\mid A_i)') + '.',
            '<b>Interpreto</b>: ' + pct(fVal(ap.total), 3) + ' de la producció total surt defectuosa, ' +
              'és a dir unes ' + nc(Math.round(fVal(ap.total) * 10000), 0) + ' peces de cada 10 000.'
          ]) + '</div>';

        return arb +
          tabla(['Factoria', 'Producció', 'Defectuoses', 'Aportació a P(D)', 'Decimal'], filas) +
          resultado(fracTxt(ap.total) + '  =  ' + nc(fVal(ap.total), 5) + '  =  ' + pct(fVal(ap.total), 3),
            'P(D), probabilitat que una peça surti defectuosa') +
          cincoPasosHtml +
          '<div class="mx-info"><b>El càlcul complet.</b>' +
          KD('P(D) = ' + suma + ' = ' + fracFull(ap.total)) + '</div>' +
          controlMedia(causas, ap.total, 'D') +
          (cierre
            ? nota('<b>Escenari de tancament.</b> El ' + pct(q2 / 100, 0) + ' de la factoria 2 s\'ha repartit ' +
                   'entre les altres dues <b>en proporció</b> al que ja produïen: ara fabriquen el ' +
                   pct(prod[0] / 100, 2) + ' i el ' + pct(prod[2] / 100, 2) + '. ' +
                   'La probabilitat de defectuosa passa a ' + pct(fVal(ap.total), 3) +
                   ': llevar del sistema la factoria amb més fallades millora la qualitat global.')
            : nota('<b>Prova a marcar la casella de tancament.</b> Veràs que en repartir el ' + pct(q2 / 100, 0) +
                   ' de la factoria 2 entre les altres dues, la probabilitat de defectuosa baixa: la pitjor branca ' +
                   'desapareix i el seu pes li ho queden les millors.')) +
          aviso('<b>Ull amb els percentatges.</b> El 60%, el 25% i el 15% són <b>pesos</b> del sistema ' +
                'complet i sumen 100%. L\'1%, el 4% i el 2% són <b>condicionades dins de cada factoria</b> ' +
                'i no tenen per què sumar res. Confondre els dos papers és l\'error més habitual del tema.');
      });
  };

  /* ==================================================================
     17) urnasMoneda — dos urnas y una moneda (4.9.3.2 y 4.9.3.3)
     ================================================================== */
  R.urnasMoneda = function (node) {
    shell(node,
      'Dues urnes i una moneda',
      'Es llança una moneda: si surt cara s\'extreu de la primera urna i si surt creu, de la segona. ' +
      'Escriu les boles de cada urna com a enters, per exemple <code>3</code> blanques i <code>2</code> ' +
      'negres en la primera i <code>4</code> i <code>1</code> en la segona. ' +
      'El mecanisme d\'elecció d\'urna també es pot canviar. ' +
      'Al final l\'applet compara el resultat correcte amb l\'<b>error clàssic</b> de sumar totes les opcions ' +
      'boles com si estiguessin en una sola urna.',
      [
        { id: 'b1', label: 'Boles blanques a l\'urna 1', type: 'number', min: 0, max: 60, value: 3 },
        { id: 'n1', label: 'Boles negres a l\'urna 1', type: 'number', min: 0, max: 60, value: 2 },
        { id: 'b2', label: 'Boles blanques a l\'urna 2', type: 'number', min: 0, max: 60, value: 4 },
        { id: 'n2', label: 'Boles negres a l\'urna 2', type: 'number', min: 0, max: 60, value: 1 },
        { id: 'mec', label: 'Com es tria l\'urna', type: 'select', value: 'moneda', options: [
          { value: 'moneda', label: 'Moneda: 1/2 i 1/2' },
          { value: 'dado12', label: 'Dau, surt 1 o 2: 1/3 i 2/3' },
          { value: 'dado6', label: 'Dau, surt 6: 1/6 i 5/6' },
          { value: 'p70', label: 'Sorteig desigual: 70 % i 30 %' }
        ] },
        { id: 'color', label: 'Color pel qual preguntes', type: 'select', value: 'blanca', options: [
          { value: 'blanca', label: 'Bola blanca' },
          { value: 'negra', label: 'Bola negra' }
        ] },
        { type: 'presets', list: [
          { label: 'Urna verda 3B i 2N, urna vermella 4B i 1N',
            title: 'P(blanca) = 0,70',
            apply: function (c) {
              c.b1.value = 3; c.n1.value = 2; c.b2.value = 4; c.n2.value = 1;
              c.mec.value = 'moneda'; c.color.value = 'blanca';
            } },
          { label: 'Urna 1 amb 2B i 12N, urna 2 amb 3B i 10N',
            title: 'P(negra) ≈ 0,8132; l\'error clàssic dóna 22/27',
            apply: function (c) {
              c.b1.value = 2; c.n1.value = 12; c.b2.value = 3; c.n2.value = 10;
              c.mec.value = 'moneda'; c.color.value = 'negra';
            } },
          { label: 'La mateixa pregunta per la bola blanca',
            title: 'P(blanca) ≈ 0,1868; l\'error clàssic dóna 5/27 ≈ 0,185',
            apply: function (c) {
              c.b1.value = 2; c.n1.value = 12; c.b2.value = 3; c.n2.value = 10;
              c.mec.value = 'moneda'; c.color.value = 'blanca';
            } },
          { label: 'Elecció amb un dau: 1 o 2 porta a l\'urna 1',
            apply: function (c) {
              c.b1.value = 3; c.n1.value = 2; c.b2.value = 1; c.n2.value = 4;
              c.mec.value = 'dado12'; c.color.value = 'blanca';
            } },
          { label: 'Urnes iguals: el mecanisme deixa d\'importar',
            apply: function (c) {
              c.b1.value = 3; c.n1.value = 2; c.b2.value = 3; c.n2.value = 2;
              c.mec.value = 'p70'; c.color.value = 'blanca';
            } },
          { label: 'Una urna sense boles blanques',
            apply: function (c) {
              c.b1.value = 0; c.n1.value = 5; c.b2.value = 4; c.n2.value = 1;
              c.mec.value = 'moneda'; c.color.value = 'blanca';
            } }
        ] }
      ],
      function (v) {
        var b1 = cuenta(v.b1, 'Les boles blanques de l\'urna 1', 60);
        var n1 = cuenta(v.n1, 'Les boles negres de l\'urna 1', 60);
        var b2 = cuenta(v.b2, 'Les boles blanques de l\'urna 2', 60);
        var n2 = cuenta(v.n2, 'Les boles negres de l\'urna 2', 60);
        if (b1 + n1 === 0 || b2 + n2 === 0)
          throw Error('Les dues urnes necessiten almenys una bola: si una està buida, no es pot extreure de ' +
                      'ella. Puja algun dels seus dos recomptes.');
        var mecs = {
          moneda: { p: frac(1, 2), txt: 'moneda (cara o creu)' },
          dado12: { p: frac(1, 3), txt: 'dau, surt 1 o 2' },
          dado6: { p: frac(1, 6), txt: 'dau, surt 6' },
          p70: { p: frac(7, 10), txt: 'sorteig desigual del 70%' }
        };
        var mec = mecs[v.mec] || mecs.moneda;
        var blanca = v.color !== 'negra';
        var t1 = b1 + n1, t2 = b2 + n2;
        var f1 = blanca ? b1 : n1, f2 = blanca ? b2 : n2;
        var color = blanca ? 'blanca' : 'negra';

        var causas = [
          { lab: 'Urna 1', prior: mec.p, cond: frac(f1, t1) },
          { lab: 'Urna 2', prior: fResta(UNO, mec.p), cond: frac(f2, t2) }
        ];
        var ap = aportaciones(causas);

        var arb = arbol({ lab: '', hijos: [
          { lab: 'U1', p: causas[0].prior, color: COL.verde, hijos: [
            { lab: color.charAt(0).toUpperCase(), p: causas[0].cond, color: COL.azul,
              camino: 'urna 1 i ' + color },
            { lab: 'otra', p: fResta(UNO, causas[0].cond), color: COL.gris, camino: 'urna 1, un altre color' }
          ] },
          { lab: 'U2', p: causas[1].prior, color: COL.rojo, hijos: [
            { lab: color.charAt(0).toUpperCase(), p: causas[1].cond, color: COL.azul,
              camino: 'urna 2 i ' + color },
            { lab: 'otra', p: fResta(UNO, causas[1].cond), color: COL.gris, camino: 'urna 2, un altre color' }
          ] }
        ] }, {
          cap: 'Primera etapa: el mecanisme (' + esc(mec.txt) + '). Segona etapa: l\'extracció, amb la ' +
               'composició de l\'urna triada. Les dues fulles de color se sumen.',
          label: 'Arbre de les dues urnes', pasoY: 72
        });

        var errClasico = frac(f1 + f2, t1 + t2);
        var iguales = fIgual(errClasico, ap.total);

        var comp = barras({
          items: [
            { lab: 'Correcte', valor: fVal(ap.total), txt: fracTxt(ap.total) + ' = ' + nc(fVal(ap.total), 4),
              color: COL.verde, nota: 'mitjana ponderada de les dues urnes' },
            { lab: 'Error clàssic', valor: fVal(errClasico),
              txt: fracTxt(errClasico) + ' = ' + nc(fVal(errClasico), 4), color: COL.rojo,
              nota: 'sumar totes les boles: ' + (f1 + f2) + ' de ' + (t1 + t2) }
          ],
          max: 1,
          cap: 'Ajuntar les boles de les dues urnes només donaria el resultat correcte si les urnes tinguessin el ' +
               'mateix nombre de boles i es triessin amb la mateixa probabilitat.'
        });

        return arb +
          tabla(['Camí', 'Probabilitat de l\'urna', 'P(' + esc(color) + ' | urna)', 'Aportació', 'Decimal'], [
            ['Urna 1 (' + b1 + 'B, ' + n1 + 'N)', K(fracTex(causas[0].prior)), K(fracTex(causas[0].cond)),
              K(fracTex(ap.prods[0])), nc(fVal(ap.prods[0]), 4)],
            ['Urna 2 (' + b2 + 'B, ' + n2 + 'N)', K(fracTex(causas[1].prior)), K(fracTex(causas[1].cond)),
              K(fracTex(ap.prods[1])), nc(fVal(ap.prods[1]), 4)],
            { celdas: ['Total', K('1'), '\u2014', K(fracTex(ap.total)), nc(fVal(ap.total), 4)], clase: 'ap-tot' }
          ]) + comp +
          resultado(fracTxt(ap.total) + '  =  ' + nc(fVal(ap.total), 4) + '  =  ' + pct(fVal(ap.total), 2),
            'P(bola ' + esc(color) + ')') +
          '<div class="mx-info"><b>Aplicació del teorema.</b>' +
          KD('P(' + color.charAt(0).toUpperCase() + ') = P(U_1) \\cdot P(' + color.charAt(0).toUpperCase() +
             ' \\mid U_1) + P(U_2) \\cdot P(' + color.charAt(0).toUpperCase() + ' \\mid U_2) = ' +
             fracTex(causas[0].prior) + ' \\cdot ' + fracTex(causas[0].cond) + ' + ' +
             fracTex(causas[1].prior) + ' \\cdot ' + fracTex(causas[1].cond) + ' = ' + fracFull(ap.total)) +
          '</div>' +
          (iguales
            ? bien('Amb aquestes dades concretes l\'error clàssic dóna <b>per casualitat</b> el mateix nombre, ' +
                   'perquè les urnes estan equilibrades. Canvia el nombre de boles d\'una urna i veureu que ' +
                   'els dos resultats se separen.')
            : mal('<b>L\'error clàssic.</b> Sumar totes les boles i calcular ' +
                  K('\\frac{' + (f1 + f2) + '}{' + (t1 + t2) + '} = ' + fracTex(errClasico)) +
                  ' està <b>mal</b>: això respondria a un altre experiment, el de bolcar les dues urnes en una ' +
                  'sola. Aquí les urnes es trien primer, i una bola d\'una urna petita «pesa» més que una ' +
                  'd\'una urna gran.')) +
          nota('<b>Quan pesa més una bola.</b> L\'urna 1 té ' + t1 + ' boles i es tria amb probabilitat ' +
               fracTxt(causas[0].prior) + ', així que cadascuna de les seves boles té probabilitat ' +
               fracTxt(fDiv(causas[0].prior, frac(t1, 1))) + ' de sortir; en l\'urna 2, ' +
               fracTxt(fDiv(causas[1].prior, frac(t2, 1))) + '. Només si aquests dos nombres coincideixen es pot trobar ' +
               'ajuntar tot en una urna única.') +
          aviso('<b>Comprovació ràpida.</b> El resultat ha de caure entre ' +
                K(fracTex(causas[0].cond)) + ' i ' + K(fracTex(causas[1].cond)) +
                ', les dues proporcions de cada urna. Si us sortiu fora d\'aquest interval, hi ha un error de comptes.');
      });
  };

  /* ==================================================================
     18) cincoPasos — el método de los cinco pasos (4.9.4)
     ================================================================== */
  R.cincoPasos = function (node) {
    shell(node,
      'El mètode dels cinc passos',
      'Gairebé tots els problemes de probabilitat total i de Bayes es resolen amb el mateix guió de cinc ' +
      'passos. Escriu el sistema de causes i el nom de l\'efecte i l\'applet omple el guió amb tu. ' +
      FORMATO_CAUSAS + ' Trieu a més si la pregunta és <b>directa</b> (probabilitat total) o ' +
      '<b>inversa</b> (Bayes): el pas 4 canvia de fórmula, però els altres quatre són idèntics.',
      [
        { id: 'causas', label: 'Sistema complet de causes', type: 'area', rows: 5,
          value: 'Màquina A; 35%; 3%\nMàquina B; 40%; 2%\nMàquina C; 25%; 4%' },
        { id: 'efecto', label: 'Nom curt de l\'efecte (succès B)', type: 'text', value: 'D' },
        { id: 'exp', label: 'Experiment', type: 'text', value: 'Es tria un cargol a l\'atzar de la producció' },
        { id: 'tipo', label: 'Tipus de pregunta', type: 'select', value: 'directa', options: [
          { value: 'directa', label: 'Directa: quin és P(B)?' },
          { value: 'inversa', label: 'Inversa: de quina causa ve, sabent B?' }
        ] },
        { id: 'cual', label: 'Causa d\'interès (per a la pregunta inversa)', type: 'number', min: 1, max: 6, value: 1 },
        { type: 'presets', list: [
          { label: 'Tres màquines de caragols',
            title: 'P(D) = 0,0285',
            apply: function (c) {
              c.causas.value = 'Màquina A; 35%; 3%\nMàquina B; 40%; 2%\nMàquina C; 25%; 4%';
              c.efecto.value = 'D'; c.tipo.value = 'directa'; c.cual.value = 1;
              c.exp.value = 'Es tria un cargol a l\'atzar de la producció';
            } },
          { label: 'Tres factories: pregunta directa',
            apply: function (c) {
              c.causas.value = 'Factoria 1; 60%; 1%\nFactoria 2; 25%; 4%\nFactoria 3; 15%; 2%';
              c.efecto.value = 'D'; c.tipo.value = 'directa'; c.cual.value = 2;
              c.exp.value = 'Es tria una peça a l\'atzar de la producció total';
            } },
          { label: 'Tres factories: pregunta inversa',
            title: 'P(F2 | D) = 0,5263',
            apply: function (c) {
              c.causas.value = 'Factoria 1; 60%; 1%\nFactoria 2; 25%; 4%\nFactoria 3; 15%; 2%';
              c.efecto.value = 'D'; c.tipo.value = 'inversa'; c.cual.value = 2;
              c.exp.value = 'Es tria una peça defectuosa i es pregunta d\'on ve';
            } },
          { label: 'Institut: ciències i lletres',
            title: 'P(aprueba) = 0,69',
            apply: function (c) {
              c.causas.value = 'Ciencias; 45%; 80%\nLetras; 55%; 60%';
              c.efecto.value = 'A'; c.tipo.value = 'directa'; c.cual.value = 1;
              c.exp.value = 'Es tria un estudiant a l\'atzar de l\'institut';
            } },
          { label: 'Urna sense devolució: la segona bola',
            title: 'P(segona roja) = 0,4',
            apply: function (c) {
              c.causas.value = 'Primera roja; 4/10; 3/9\nPrimera azul; 6/10; 4/9';
              c.efecto.value = 'R'; c.tipo.value = 'directa'; c.cual.value = 1;
              c.exp.value = 'Urna amb 4 vermelles i 6 blaus; s\'extreuen dues boles sense devolució';
            } },
          { label: 'Fumadors i malaltia respiratòria',
            apply: function (c) {
              c.causas.value = 'Fumador; 30%; 25%\nNo fumador; 70%; 7%';
              c.efecto.value = 'R'; c.tipo.value = 'inversa'; c.cual.value = 1;
              c.exp.value = 'Es tria una persona amb malaltia respiratòria';
            } }
        ] }
      ],
      function (v) {
        var causas = leeCausas(v.causas);
        var efecto = String(v.efecto || 'B').trim().slice(0, 3) || 'B';
        var expl = String(v.exp || '').trim() || 'Es tria un element a l\'atzar';
        var inversa = v.tipo === 'inversa';
        var idx = entero(v.cual, 1, causas.length, 'El nombre de la causa d\'interès') - 1;
        var ap = aportaciones(causas);
        if (inversa && fIgual(ap.total, CERO))
          throw Error('La pregunta inversa no té sentit si l\'efecte és impossible: P(' + efecto +
                      ') = 0. Puja alguna de les probabilitats condicionades.');
        var post = inversa ? fDiv(ap.prods[idx], ap.total) : null;

        var sumaTex = causas.map(function (c) { return fracTex(c.prior) + ' \\cdot ' + fracTex(c.cond); }).join(' + ');

        var guion = tabla(['Pas', 'Què cal fer', 'En aquest problema'], [
          ['1. L\'experiment', 'Descriure\'l en dues etapes: primer la causa, després l\'efecte.', esc(expl)],
          ['2. El succés B', 'Identificar el succés del qual es pregunta la probabilitat.',
            K(efecto) + ', efecte observable'],
          ['3. La partició', 'Comprovar que les causes són incompatibles, cobreixen tot i sumen 1.',
            causas.map(function (c) { return esc(c.lab); }).join(', ') + ' \u00b7 suman ' +
            fracTxt(sumaF(causas.map(function (c) { return c.prior; })))],
          ['4. Les dades en el seu lloc', 'Distingir a priori de condicionades.',
            'a priori: ' + causas.map(function (c) { return fracTxt(c.prior); }).join(', ') +
            ' \u00b7 condicionadas: ' + causas.map(function (c) { return fracTxt(c.cond); }).join(', ')],
          { celdas: ['5. La fórmula',
            inversa ? 'Bayes: producte del camí entre la probabilitat total.'
                    : 'Probabilitat total: suma dels productes de tots els camins.',
            inversa
              ? K('P(A_' + (idx + 1) + ' \\mid ' + efecto + ') = ' + fracTex(post) + ' = ' + S.kf(fVal(post), 4))
              : K('P(' + efecto + ') = ' + fracTex(ap.total) + ' = ' + S.kf(fVal(ap.total), 5))],
            clase: 'ap-hi' }
        ]);

        var arb = arbolCausas(causas, efecto, {
          cap: inversa
            ? 'La pregunta inversa recorre l\'arbre <b>cap enrere</b>: es coneix el full i cerca la branca.'
            : 'La pregunta directa recorre l\'arbre cap endavant: es multipliquen els camins i se sumen.'
        });

        var res = inversa ? post : ap.total;

        return guion + arb +
          resultado(fracTxt(res) + '  =  ' + nc(fVal(res), 5) + '  =  ' + pct(fVal(res), 2),
            inversa ? 'P(' + esc(causas[idx].lab) + ' | ' + esc(efecto) + ')' : 'P(' + esc(efecto) + ')') +
          '<div class="mx-info"><b>Pas 5 desenvolupat.</b>' +
          (inversa
            ? KD('P(A_' + (idx + 1) + ' \\mid ' + efecto + ') = \\frac{P(A_' + (idx + 1) + ') \\cdot P(' +
                 efecto + ' \\mid A_' + (idx + 1) + ')}{P(' + efecto + ')} = \\frac{' +
                 fracTex(ap.prods[idx]) + '}{' + fracTex(ap.total) + '} = ' + fracFull(post))
            : KD('P(' + efecto + ') = ' + sumaTex + ' = ' + fracFull(ap.total))) +
          'Fixa\'t en què, en els dos casos, el <b>denominador</b> del problema és la probabilitat total: ' +
          'cal calcular-la sempre, fins i tot quan la pregunta és inversa.</div>' +
          tablaBayes(causas, efecto, inversa ? idx : -1).html +
          nota('<b>L\'script no canvia.</b> Els passos 1 a 4 són idèntics per a la pregunta directa i ' +
               'inversa; només el pas 5 tria fórmula. Per això convé automatitzar els quatre primers: ' +
               'qui identifica bé la partició i col·loca bé les dades ja té el problema resolt.') +
          aviso('<b>Senyals que la pregunta és inversa.</b> «Sabent que ha sortit defectuosa», ' +
                '«ha donat positiu, quina és la probabilitat d\'estar malalt?», «s\'observa l\'efecte, ' +
                'De quina causa ve?». Si la dada és el <b>efecte</b> i la pregunta és per la <b>causa</b>, ' +
                'és Bayes.');
      });
  };

  /* ==================================================================
     19) bayes — el teorema de Bayes paso a paso (4.10.1 y 4.10.2)
     ================================================================== */
  R.bayes = function (node) {
    shell(node,
      'El teorema de Bayes pas a pas',
      'Bayes li dóna la volta a l\'arbre: s\'observa l\'efecte i es pregunta per la causa. ' +
      'La fórmula és un quocient on el numerador és <b>un sol camí</b> i el denominador és la ' +
      '<b>suma de tots</b>: $P(A_i \\mid B) = \\dfrac{P(A_i)P(B \\mid A_i)}{\\sum_j P(A_j)P(B \\mid A_j)}$. ' +
      FORMATO_CAUSAS + ' Tria la causa d\'interès amb el selector i compara la probabilitat ' +
      '<b>a priori</b> amb la <b>a posteriori</b>.',
      [
        { id: 'causas', label: 'Sistema complet de causes', type: 'area', rows: 5,
          value: 'Factoria 1; 60%; 1%\nFactoria 2; 25%; 4%\nFactoria 3; 15%; 2%' },
        { id: 'efecto', label: 'Nom curt de l\'efecte', type: 'text', value: 'D' },
        { id: 'cual', label: 'Causa d\'interès (nombre de línia)', type: 'number', min: 1, max: 6, value: 2 },
        { type: 'presets', list: [
          { label: 'Tres factories: vé de la 2?',
            title: 'P(F2 | D) = 0,5263',
            apply: function (c) {
              c.causas.value = 'Factoria 1; 60%; 1%\nFactoria 2; 25%; 4%\nFactoria 3; 15%; 2%';
              c.efecto.value = 'D'; c.cual.value = 2;
            } },
          { label: 'Dues urnes: la bola negra ve de l\'urna 1',
            title: 'P(U1 | N) ≈ 0,527',
            apply: function (c) {
              c.causas.value = 'Urna 1; 1/2; 12/14\nUrna 2; 1/2; 10/13';
              c.efecto.value = 'N'; c.cual.value = 1;
            } },
          { label: 'Prova mèdica: positiu',
            title: 'P(enfermo | positivo) = 1/6 ≈ 0,1667',
            apply: function (c) {
              c.causas.value = 'Malalt; 1%; 99%\nSa; 99%; 5%';
              c.efecto.value = 'P'; c.cual.value = 1;
            } },
          { label: 'Correu amb la paraula gratis',
            title: 'P(spam | gratis) ≈ 0,930',
            apply: function (c) {
              c.causas.value = 'Spam; 40%; 60%\nLegítimo; 60%; 3%';
              c.efecto.value = 'G'; c.cual.value = 1;
            } },
          { label: 'Tres màquines de caragols',
            apply: function (c) {
              c.causas.value = 'Màquina A; 35%; 3%\nMàquina B; 40%; 2%\nMàquina C; 25%; 4%';
              c.efecto.value = 'D'; c.cual.value = 3;
            } },
          { label: 'Fumador amb malaltia respiratòria',
            title: 'P(fumador | enfermedad) ≈ 0,605',
            apply: function (c) {
              c.causas.value = 'Fumador; 30%; 25%\nNo fumador; 70%; 7%';
              c.efecto.value = 'R'; c.cual.value = 1;
            } }
        ] }
      ],
      function (v) {
        var causas = leeCausas(v.causas);
        var efecto = String(v.efecto || 'B').trim().slice(0, 3) || 'B';
        var idx = entero(v.cual, 1, causas.length, 'El nombre de la causa d\'interès') - 1;
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('L\'efecte ' + efecto + ' és impossible amb aquestes dades (P(' + efecto + ') = 0), així que ' +
                      'no es pot condicionar a ell. Puja alguna probabilitat condicionada.');
        var post = ap.prods.map(function (p) { return fDiv(p, ap.total); });
        var elegida = causas[idx];

        var tb = tablaBayes(causas, efecto, idx);
        var bb = barrasBayes({
          causas: causas.map(function (c, i) {
            return { lab: c.lab, prior: c.prior, cond: c.cond, color: PALETA[i % PALETA.length] };
          }),
          efecto: efecto,
          cap: 'La longitud de cada barra és l\'aportació del camí; l\'etiqueta de baix és la probabilitat ' +
               '<b>a posteriori</b>, és a dir, la part del total que li correspon a aquesta causa.'
        });

        var comp = barras({
          items: causas.map(function (c, i) {
            return { lab: c.lab, valor: fVal(post[i]),
              txt: fracTxt(post[i]) + ' = ' + pct(fVal(post[i]), 2),
              color: PALETA[i % PALETA.length],
              nota: 'a priori ' + pct(fVal(c.prior), 1) + ' \u2192 a posteriori ' + pct(fVal(post[i]), 1) };
          }),
          max: 1,
          cap: 'Probabilitats a posteriori: sumen exactament 1, perquè l\'efecte ha de venir d\'alguna ' +
               'de les causes.'
        });

        var subeBaja = fVal(post[idx]) - fVal(elegida.prior);

        return arbolCausas(causas, efecto, {
          cap: 'Bayes usa aquest mateix arbre: el numerador és el camí de la causa triada i el denominador és ' +
               'la suma de tots els camins que porten a ' + esc(efecto) + '.'
        }) + tb.html + bb + comp +
          resultado(fracTxt(post[idx]) + '  =  ' + nc(fVal(post[idx]), 4) + '  =  ' + pct(fVal(post[idx]), 2),
            'P(' + esc(elegida.lab) + ' | ' + esc(efecto) + ')') +
          '<div class="mx-info"><b>Càlcul en tres passos.</b>' +
          pasos([
            'Numerador: el camí de la causa triada, ' +
              K('P(A_' + (idx + 1) + ') \\cdot P(' + efecto + ' \\mid A_' + (idx + 1) + ') = ' +
                fracTex(elegida.prior) + ' \\cdot ' + fracTex(elegida.cond) + ' = ' + fracTex(ap.prods[idx])) + '.',
            'Denominador: la probabilitat total, ' + K('P(' + efecto + ') = ' + fracTex(ap.total) + ' = ' +
              S.kf(fVal(ap.total), 6)) + '.',
            'Quocient: ' + KD('P(A_' + (idx + 1) + ' \\mid ' + efecto + ') = \\frac{' + fracTex(ap.prods[idx]) +
              '}{' + fracTex(ap.total) + '} = ' + fracFull(post[idx]))
          ]) + '</div>' +
          (Math.abs(subeBaja) < 1e-12
            ? bien('La probabilitat d\'aquesta causa <b>no canvia</b> en observar l\'efecte: ' +
                   'la seva versemblança coincideix amb la mitjana, així que l\'efecte no aporta informació sobre ella.')
            : nota('<b>Com ha actualitzat l\'evidència.</b> La causa "' + esc(elegida.lab) + '" passa de ' +
                   pct(fVal(elegida.prior), 2) + ' a ' + pct(fVal(post[idx]), 2) + '. ' +
                   (subeBaja > 0
                     ? 'Puja perquè la vostra versemblança ' + K('P(' + efecto + ' \\mid A_' + (idx + 1) + ') = ' +
                       S.kf(fVal(elegida.cond), 4) + '') + ' és major que la mitjana ' +
                       K(S.kf(fVal(ap.total), 4)) + ': l\'efecte és més propi d\'aquesta causa.'
                     : 'Baixa perquè la vostra versemblança ' + K(S.kf(fVal(elegida.cond), 4)) +
                       ' és menor que la mitjana ' + K(S.kf(fVal(ap.total), 4)) + ': efecte és poc propi ' +
                       'd\'aquesta causa.'))) +
          bien('<b>Control obligatori.</b> Les probabilitats a posteriori sumen ' +
               K(fracTex(sumaF(post))) + ' = 1. Si no sumen 1, hi ha un error en el denominador.') +
          aviso('<b>Els dos errors més freqüents.</b> Posar en el numerador només ' + K('P(' + efecto +
                ' \\mid A_i)') + ' oblidant multiplicar per l\'a priori; i usar com a denominador una ' +
                'condicionada en lloc de la probabilitat total.');
      });
  };

  /* ==================================================================
     20) bayesFactorias — las factorías vistas hacia atrás (4.10.3.1)
     ================================================================== */
  R.bayesFactorias = function (node) {
    shell(node,
      'Les factories vistes cap enrere',
      'Una peça defectuosa ha arribat a control de qualitat. De quina factoria ve? ' +
      'Mou els lliscadors de producció (el tercer s\'ajusta només) i els de percentatge de defectuoses, ' +
      'per exemple <code>60</code>, <code>25</code>, i <code>1</code>, <code>4</code>, <code>2</code>. ' +
      'L\'applet dibuixa l\'arbre directe, la taula de Bayes completa i les barres d\'aportació, ' +
      'i compara les probabilitats a priori amb les a posteriori.',
      [
        { id: 'q1', label: 'Producció de la factoria 1 (%)', type: 'range', min: 0, max: 100, step: 1, value: 60 },
        { id: 'q2', label: 'Producció de la factoria 2 (%)', type: 'range', min: 0, max: 100, step: 1, value: 25 },
        { id: 'd1', label: 'Defectuoses en la factoria 1 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 1 },
        { id: 'd2', label: 'Defectuoses en la factoria 2 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 4 },
        { id: 'd3', label: 'Defectuoses en la factoria 3 (%)', type: 'range', min: 0, max: 20, step: 0.5, value: 2 },
        { type: 'presets', list: [
          { label: 'Dades de l\'enunciat',
            title: 'A posteriori: 0,3158, 0,5263 i 0,1579',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
            } },
          { label: 'La factoria gran també és la pitjor',
            apply: function (c) {
              c.q1.value = 80; c.q2.value = 10; c.d1.value = 4; c.d2.value = 1; c.d3.value = 1;
            } },
          { label: 'Una factoria petita i molt dolenta',
            title: 'Una causa rara pot dominar el diagnòstic',
            apply: function (c) {
              c.q1.value = 85; c.q2.value = 5; c.d1.value = 0.5; c.d2.value = 20; c.d3.value = 1;
            } },
          { label: 'Totes fallen igual',
            title: 'Llavors a posteriori = a priori',
            apply: function (c) {
              c.q1.value = 60; c.q2.value = 25; c.d1.value = 3; c.d2.value = 3; c.d3.value = 3;
            } },
          { label: 'Repartiment uniforme de la producció',
            apply: function (c) {
              c.q1.value = 34; c.q2.value = 33; c.d1.value = 1; c.d2.value = 4; c.d3.value = 2;
            } },
          { label: 'Una factoria sense defectes',
            apply: function (c) {
              c.q1.value = 50; c.q2.value = 25; c.d1.value = 0; c.d2.value = 4; c.d3.value = 2;
            } }
        ] }
      ],
      function (v) {
        var q1 = numero(v.q1, 0, 100, 'La producció de la factoria 1');
        var q2 = numero(v.q2, 0, 100, 'La producció de la factoria 2');
        if (q1 + q2 > 100)
          throw Error('Les dues primeres factories sumen ' + nc(q1 + q2, 1) +
                      ' % de la producció: no pot passar del 100 %. Baixa un dels dos lliscadors.');
        var q3 = 100 - q1 - q2;
        var ds = [numero(v.d1, 0, 20, 'Les defectuoses de la factoria 1'),
                  numero(v.d2, 0, 20, 'Les defectuoses de la factoria 2'),
                  numero(v.d3, 0, 20, 'Les defectuoses de la factoria 3')];
        var qs = [q1, q2, q3];
        var nombres = ['Factoria 1', 'Factoria 2', 'Factoria 3'];
        var causas = [];
        for (var i = 0; i < 3; i++) {
          if (qs[i] <= 0) continue;
          causas.push({ lab: nombres[i], prior: fDiv(S.decFrac(qs[i]), frac(100, 1)),
            cond: fDiv(S.decFrac(ds[i]), frac(100, 1)) });
        }
        if (causas.length < 2)
          throw Error('Fan falta almenys dues factories amb producció positiva per a poder preguntar de ' +
                      'quin ve la peça. Puja els lliscadors de producció.');
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('Si cap factoria produeix peces defectuoses, no pot haver arribat una peça ' +
                      'defectuosa a control de qualitat. Puja algun dels percentatges de defectuoses.');
        var post = ap.prods.map(function (p) { return fDiv(p, ap.total); });

        var mejor = 0;
        post.forEach(function (p, i) { if (fVal(p) > fVal(post[mejor])) mejor = i; });

        var arb = arbolCausas(causas, 'D', {
          cap: 'Arbre directe: producció i després qualitat. Les fulles amb D són les que aporten al ' +
               'denominador de Bayes.'
        });
        var tb = tablaBayes(causas, 'D', mejor);
        var bb = barrasBayes({
          causas: causas.map(function (c, i) {
            return { lab: c.lab, prior: c.prior, cond: c.cond, color: PALETA[i % PALETA.length] };
          }),
          efecto: 'D',
          cap: 'Les barres mesuren l\'aportació de cada factoria al total de peces defectuoses. ' +
               'La probabilitat a posteriori és la proporció de cada barra sobre la suma.'
        });

        var comp = barras({
          items: (function () {
            var it = [];
            causas.forEach(function (c, i) {
              it.push({ lab: c.lab + ' a priori', valor: fVal(c.prior), txt: pct(fVal(c.prior), 2),
                color: COL.azulClaro, nota: 'abans de saber que és defectuosa' });
              it.push({ lab: c.lab + ' a posteriori', valor: fVal(post[i]), txt: pct(fVal(post[i]), 2),
                color: PALETA[i % PALETA.length], nota: 'després de saber-ho' });
            });
            return it;
          })(),
          max: 1,
          cap: 'L\'evidència «la peça és defectuosa» redistribueix la probabilitat entre les factories.'
        });

        var pico = pictograma({
          grupos: causas.map(function (c, i) {
            return { lab: c.lab, n: Math.max(0, Math.round(fVal(post[i]) * 100)),
              color: PALETA[i % PALETA.length] };
          }),
          cols: 20,
          cap: 'De cada 100 peces defectuoses que arriben a control, aquest és el ' +
               'factoria de procedència.'
        });

        return arb + tb.html + bb + comp + pico +
          resultado(fracTxt(post[mejor]) + '  =  ' + pct(fVal(post[mejor]), 2),
            'Procedència més probable: ' + esc(causas[mejor].lab)) +
          '<div class="mx-info"><b>Els tres comptes de Bayes.</b>' +
          causas.map(function (c, i) {
            return KD('P(\\text{' + esc(c.lab) + '} \\mid D) = \\frac{' + fracTex(c.prior) +
                      ' \\cdot ' + fracTex(c.cond) + '}{' + fracTex(ap.total) + '} = ' + fracFull(post[i]));
          }).join('') +
          'Totes comparteixen el mateix denominador ' + K('P(D) = ' + fracTex(ap.total)) +
          ', que és exactament la probabilitat total calculada en l\'apartat anterior.</div>' +
          bien('<b>Control.</b> Les probabilitats a posteriori sumen ' + K(fracTex(sumaF(post))) +
               ' = 1: la peça defectuosa ve amb seguretat d\'alguna de les factories.') +
          nota('<b>La lliçó del problema.</b> La factoria ' + esc(causas[mejor].lab) + ' produeix el ' +
               pct(fVal(causas[mejor].prior), 1) + ' de les peces, però li correspon el ' +
               pct(fVal(post[mejor]), 1) + ' de les defectuoses. Una causa petita amb mala qualitat pot ' +
               'ser la procedència més probable d\'una peça defectuosa: el que decideix no és la grandària, ' +
               'sinó el <b>producte</b> grandària per versemblança.') +
          aviso('<b>Direcció de les fletxes.</b> Les dades van «cap endavant» (de la factoria a la qualitat) ' +
                'i la pregunta va «cap endarrere» (de la qualitat a la factoria). Aquest gir és el teorema de Bayes, ' +
                'i el seu denominador sempre és la probabilitat total.');
      });
  };

  /* ==================================================================
     21) testMedico — la prueba médica y su interpretación (4.10.3.3)
     ================================================================== */
  R.testMedico = function (node) {
    shell(node,
      'La prova mèdica i la seva interpretació',
      'Una malaltia afecta a l\'1% de la població. La prova detecta al 99% dels malalts ' +
      '(sensibilitat) i dóna un 5% de falsos positius, és a dir, té un 95% d\'especificitat. ' +
      'Has donat positiu: quina és la probabilitat d\'estar malalt? ' +
      'Mou els tres lliscadors, per exemple prevalença <code>1</code>, sensibilitat <code>99</code> ' +
      'i especificitat <code>95</code>, i observa el pictograma de la taxa basi.',
      [
        { id: 'prev', label: 'Prevalència de la malaltia (%)', type: 'range', min: 0.1, max: 60, step: 0.1, value: 1 },
        { id: 'sens', label: 'Sensibilitat: positius entre malalts (%)', type: 'range', min: 50, max: 100, step: 0.5, value: 99 },
        { id: 'espe', label: 'Especificitat: negatius entre sans (%)', type: 'range', min: 50, max: 100, step: 0.5, value: 95 },
        { type: 'presets', list: [
          { label: 'Dades de l\'enunciat: prevalença de l\'1 %',
            title: 'P(enfermo | positivo) = 1/6 ≈ 16,7 %',
            apply: function (c) { c.prev.value = 1; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Malaltia molt rara: 0,1 %',
            title: 'P(malalt | positiu) ≈ 1,9 %',
            apply: function (c) { c.prev.value = 0.1; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Grup de risc: prevalença del 10 %',
            title: 'P(malalt | positiu) ≈ 68,8 %',
            apply: function (c) { c.prev.value = 10; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Població molt afectada: 50%',
            title: 'P(malalt | positiu) ≈ 95,2 %',
            apply: function (c) { c.prev.value = 50; c.sens.value = 99; c.espe.value = 95; } },
          { label: 'Millorar la prova: només 1% de falsos positius',
            title: 'Amb prevalença de l\'1%, P(enfermo | positivo) = 50 %',
            apply: function (c) { c.prev.value = 1; c.sens.value = 99; c.espe.value = 99; } },
          { label: 'Prova de garbellat poc específica',
            apply: function (c) { c.prev.value = 1; c.sens.value = 99; c.espe.value = 80; } }
        ] }
      ],
      function (v) {
        var prev = numero(v.prev, 0.1, 60, 'La prevalença');
        var sens = numero(v.sens, 50, 100, 'La sensibilitat');
        var espe = numero(v.espe, 50, 100, 'L\'especificitat');
        var p = fDiv(S.decFrac(prev), frac(100, 1));
        var s = fDiv(S.decFrac(sens), frac(100, 1));
        var e = fDiv(S.decFrac(espe), frac(100, 1));
        var noP = fResta(UNO, p), fp = fResta(UNO, e);
        var causas = [
          { lab: 'Malalt', prior: p, cond: s },
          { lab: 'Sa', prior: noP, cond: fp }
        ];
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('Amb aquests valors ningú donaria positiu i la pregunta no tindria sentit. ' +
                      'Puja la sensibilitat o baixa l\'especificitat.');
        var vpp = fDiv(ap.prods[0], ap.total);
        var negTot = fResta(UNO, ap.total);
        var vpn = fIgual(negTot, CERO) ? UNO : fDiv(fProd(noP, e), negTot);

        var N = 10000;
        var enf = fVal(p) * N, san = N - enf;
        var vp = enf * fVal(s), fn = enf - vp;
        var fpos = san * fVal(fp), vn = san - fpos;

        var arb = arbolCausas(causas, 'P', {
          cap: 'Primer nivell: la taxa base (estar malalt o sa). Segon nivell: el resultat de la prova. ' +
               'Els positius arriben per <b>dos</b> camins, i aquí està tota la sorpresa.'
        });

        var tabFrec = contingencia({
          cols: ['Positiu', 'Negatiu'],
          filas: [
            { lab: 'Malalt', celdas: [nc(vp, 1), nc(fn, 1)], total: nc(enf, 1) },
            { lab: 'Sa', celdas: [nc(fpos, 1), nc(vn, 1)], total: nc(san, 1) }
          ],
          capC: 'Freqüències naturals sobre ' + nc(N, 0) + ' personas', capF: 'Estat real',
          resalta: { f: 0, c: 0 },
          cap: 'Dels ' + nc(vp + fpos, 1) + ' positius, només ' + nc(vp, 1) + ' estan realment malalts. ' +
               'Els falsos positius vénen d\'un grup enorme (' + nc(san, 1) + ' persones sanes), ' +
               'i per això són tants.'
        });

        var mil = 1000;
        var cVP = Math.round(fVal(p) * fVal(s) * mil);
        var cFN = Math.max(0, Math.round(fVal(p) * mil) - cVP);
        var cFP = Math.round(fVal(noP) * fVal(fp) * mil);
        var cVN = Math.max(0, mil - cVP - cFN - cFP);
        var pic = pictograma({
          grupos: [
            { lab: 'Malalt i positiu (veritable positiu)', n: cVP, color: COL.rojo },
            { lab: 'Malalt i negatiu (fals negatiu)', n: cFN, color: COL.naranja },
            { lab: 'Sa i positiu (fals positiu)', n: cFP, color: COL.morado },
            { lab: 'Sa i negatiu (veritable negatiu)', n: cVN, color: COL.azulClaro }
          ],
          cols: 50,
          cap: 'Mil persones de la població. Les caselles vermelles i morades són <b>tots</b> els positius: ' +
               'la probabilitat que cerques és la proporció de vermelles entre vermelles i estatges.'
        });

        var comp = barras({
          items: [
            { lab: 'Sensibilitat', valor: fVal(s), txt: pct(fVal(s), 1), color: COL.verde,
              nota: 'P(positivo | enfermo): dada de la prova' },
            { lab: 'P(enfermo | +)', valor: fVal(vpp), txt: fracTxt(vpp) + ' = ' + pct(fVal(vpp), 2),
              color: COL.rojo, nota: 'el que de debò t\'interessa' },
            { lab: 'P(sano | \u2212)', valor: fVal(vpn), txt: pct(fVal(vpn), 3), color: COL.teal,
              nota: 'fiabilitat d\'un resultat negatiu' },
            { lab: 'Prevalença', valor: fVal(p), txt: pct(fVal(p), 2), color: COL.azul,
              nota: 'la taxa basi, la dada que la intuïció oblida' }
          ],
          max: 1,
          cap: 'La sensibilitat i ' + K('P(\\text{malalt} \\mid +)') + ' són dos números completament ' +
               'diferents, i confondre\'ls és l\'error clàssic.'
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
            'P(enfermo | positivo), el valor predictiu positiu') +
          '<div class="mx-info"><b>Els comptes complets.</b>' +
          pasos([
            'Probabilitat total de donar positiu: ' +
              KD('P(+) = P(E)P(+ \\mid E) + P(E\')P(+ \\mid E\') = ' + fracTex(p) + ' \\cdot ' + fracTex(s) +
                 ' + ' + fracTex(noP) + ' \\cdot ' + fracTex(fp) + ' = ' + fracFull(ap.total)),
            'Bayes: ' + KD('P(E \\mid +) = \\frac{P(E)P(+ \\mid E)}{P(+)} = \\frac{' + fracTex(ap.prods[0]) +
              '}{' + fracTex(ap.total) + '} = ' + fracFull(vpp)),
            'Interpretació amb freqüències: de cada ' + nc(N, 0) + ' personas, ' + nc(vp + fpos, 1) +
              ' donen positiu i només ' + nc(vp, 1) + ' estan malaltes.'
          ]) + '</div>' +
          tabla(['Prevalença', 'P(positivo)', 'P(malalt | positiu)'], barrido) +
          (fVal(vpp) < 0.5
            ? mal('<b>Un positiu no és un diagnòstic.</b> Amb aquesta prevalença, més de la meitat dels ' +
                  'positius són <b>falsos</b>: ' + pct(1 - fVal(vpp), 2) + ' dels qui donen positiu estan ' +
                  'sans. Per això les proves de garbellat es repeteixen o es confirmen amb una altra prova diferent.')
            : bien('<b>Aquí el positiu sí que és informatiu.</b> ' + pct(fVal(vpp), 2) +
                   ' dels positius corresponen a persones realment malaltes. Fixa\'t en què heu canviat ' +
                   'per a arribar aquí: pujar la prevalença o pujar l\'especificitat.')) +
          nota('<b>Els dos camins cap a un positiu.</b> Malalts que donen positiu: ' + nc(vp, 1) +
               ' persones. Sans que donen positiu: ' + nc(fpos, 1) + '. ' +
               'El segon grup és gran no perquè la prova sigui dolenta, sinó perquè el grup de sans és ' +
               'gigantesco: ' + pct(1 - fVal(vpp), 1) + ' enfront de ' + pct(fVal(vpp), 1) + '.') +
          aviso('<b>Què cal preguntar sempre.</b> La sensibilitat i l\'especificitat descriuen la prova; ' +
                'el valor predictiu descriu <b>el teu cas</b>, i depèn a més de la prevalença. ' +
                'Sense la taxa base, la fiabilitat de la prova no diu res sobre el que t\'està passant.');
      });
  };

  /* ==================================================================
     22) tasaBase — el olvido de la tasa base (4.10.4)
     ================================================================== */
  R.tasaBase = function (node) {
    shell(node,
      'L\'oblit de la taxa base',
      'La intuïció sol respondre amb la <b>fiabilitat de la prova</b> quan us pregunten per la ' +
      '<b>probabilitat de la causa</b>. Escriu primer la teva aposta al lliscador «tu intuición» ' +
      '(p. ex. <code>90</code>%), i després compareu-la amb el resultat exacte de Bayes. ' +
      'La taxa base és la prevalença: com més rara és la causa, més s\'equivoca la intuïció.',
      [
        { id: 'base', label: 'Taxa base de la causa (%)', type: 'range', min: 0.1, max: 60, step: 0.1, value: 1 },
        { id: 'acierto', label: 'Encert de l\'indici sobre la causa (%)', type: 'range', min: 50, max: 100, step: 0.5, value: 99 },
        { id: 'falso', label: 'Falses alarmes sobre la resta (%)', type: 'range', min: 0, max: 50, step: 0.5, value: 5 },
        { id: 'intu', label: 'La teva intuïció: P(causa | indicio) (%)', type: 'range', min: 0, max: 100, step: 1, value: 90 },
        { type: 'presets', list: [
          { label: 'Prova mèdica de l\'1 %',
            title: 'La intuïció diu 99%; Bayes diu 16,7%',
            apply: function (c) { c.base.value = 1; c.acierto.value = 99; c.falso.value = 5; c.intu.value = 90; } },
          { label: 'Correu amb la paraula gratis',
            title: 'Taxa base alta: la intuïció s\'acosta',
            apply: function (c) { c.base.value = 40; c.acierto.value = 60; c.falso.value = 3; c.intu.value = 80; } },
          { label: 'Coincidència forense raríssima',
            apply: function (c) { c.base.value = 0.1; c.acierto.value = 100; c.falso.value = 0.5; c.intu.value = 95; } },
          { label: 'Alarma de seguretat molt sensible',
            apply: function (c) { c.base.value = 0.5; c.acierto.value = 99; c.falso.value = 10; c.intu.value = 85; } },
          { label: 'Grup de risc: taxa base del 20 %',
            apply: function (c) { c.base.value = 20; c.acierto.value = 90; c.falso.value = 10; c.intu.value = 70; } },
          { label: 'Indici sense falses alarmes',
            title: 'Només llavors la intuïció encerta',
            apply: function (c) { c.base.value = 5; c.acierto.value = 90; c.falso.value = 0; c.intu.value = 90; } }
        ] }
      ],
      function (v) {
        var base = numero(v.base, 0.1, 60, 'La taxa base');
        var acierto = numero(v.acierto, 50, 100, 'L\'encert de l\'indici');
        var falso = numero(v.falso, 0, 50, 'El percentatge de falses alarmes');
        var intu = numero(v.intu, 0, 100, 'La teva intuïció');
        var p = fDiv(S.decFrac(base), frac(100, 1));
        var s = fDiv(S.decFrac(acierto), frac(100, 1));
        var f = fDiv(S.decFrac(falso), frac(100, 1));
        var causas = [
          { lab: 'Causa present', prior: p, cond: s },
          { lab: 'Causa absent', prior: fResta(UNO, p), cond: f }
        ];
        var ap = aportaciones(causas);
        if (fIgual(ap.total, CERO))
          throw Error('Amb aquests valors l\'indici mai apareixeria, així que no es pot condicionar a ell. ' +
                      'Puja l\'encert o el percentatge de falses alarmes.');
        var real = fDiv(ap.prods[0], ap.total);
        var mil = 1000;
        var cCausa = Math.round(fVal(p) * mil);
        var cIndCausa = Math.round(fVal(p) * fVal(s) * mil);
        var cIndResto = Math.round((1 - fVal(p)) * fVal(f) * mil);

        var pic = pictograma({
          grupos: [
            { lab: 'Causa present i amb indici', n: Math.max(0, cIndCausa), color: COL.rojo },
            { lab: 'Causa present sense indici', n: Math.max(0, cCausa - cIndCausa), color: COL.naranjaClaro },
            { lab: 'Causa absent i amb indici (falsa alarma)', n: Math.max(0, cIndResto), color: COL.morado },
            { lab: 'Causa absent i sense indici', n: Math.max(0, mil - cCausa - cIndResto), color: COL.azulClaro }
          ],
          cols: 50,
          cap: 'Mil casos. L\'indici apareix en les caselles vermelles i en les morades; només les vermelles ' +
               'corresponen a la causa. Aquí es veu per què la resposta no pot ser el ' +
               pct(fVal(s), 0) + '.'
        });

        var comp = barras({
          items: [
            { lab: 'La teva intuïció', valor: intu / 100, txt: pct(intu / 100, 0), color: COL.naranja,
              nota: 'el que has apostat' },
            { lab: 'Bayes', valor: fVal(real), txt: fracTxt(real) + ' = ' + pct(fVal(real), 2),
              color: COL.verde, nota: 'el valor exacte' },
            { lab: 'Fiabilitat de l\'indici', valor: fVal(s), txt: pct(fVal(s), 1), color: COL.gris,
              nota: 'P(indicio | causa): el número que enganya' },
            { lab: 'Taxa base', valor: fVal(p), txt: pct(fVal(p), 2), color: COL.azul,
              nota: 'la dada que s\'oblida' }
          ],
          max: 1,
          cap: 'Compara la teva aposta amb el valor exacte i amb els dos nombres que solen confondre\'s.'
        });

        var error = Math.abs(intu / 100 - fVal(real));
        var veredicto = error < 0.05
          ? bien('<b>Molt bé.</b> La teva intuïció s\'ha quedat a ' + nc(100 * error, 1) +
                 ' punts percentuals del valor exacte: has tingut en compte la taxa basi.')
          : (intu / 100 > fVal(real)
            ? mal('<b>Has caigut en l\'oblit de la taxa base.</b> La teva aposta es passa en ' +
                  nc(100 * error, 1) + ' punts percentuals. Fes raonat amb la fiabilitat de l\'indici ' +
                  '(' + pct(fVal(s), 1) + ') en lloc d\'amb la mescla de causes.')
            : nota('La teva aposta es queda ' + nc(100 * error, 1) + ' punts percentuals per sota. ' +
                   'És l\'error contrari, menys freqüent: has infravalorat el pes de l\'indici.'));

        return pic + comp +
          resultado(pct(fVal(real), 2) + '   enfront del teu   ' + pct(intu / 100, 0),
            'P(causa | indicio): valor exacte enfront d\'intuïció') +
          veredicto +
          '<div class="mx-info"><b>Els comptes.</b>' +
          pasos([
            'Amb indici i causa present: ' + K(fracTex(p) + ' \\cdot ' + fracTex(s) + ' = ' +
              fracTex(ap.prods[0])) + '.',
            'Amb indici i causa absent (falses alarmes): ' + K(fracTex(fResta(UNO, p)) + ' \\cdot ' +
              fracTex(f) + ' = ' + fracTex(ap.prods[1])) + '.',
            'Total de casos amb indici: ' + K(fracTex(ap.total) + ' = ' + S.kf(fVal(ap.total), 5)) + '.',
            'Proporció que correspon a la causa: ' +
              KD('P(\\text{causa} \\mid \\text{indici}) = \\frac{' + fracTex(ap.prods[0]) + '}{' +
                 fracTex(ap.total) + '} = ' + fracFull(real))
          ]) + '</div>' +
          tabla(['Quantitat', 'Símbol', 'Valor'], [
            ['Taxa base de la causa', K('P(A)'), pct(fVal(p), 2)],
            ['Fiabilitat de l\'indici', K('P(B \\mid A)'), pct(fVal(s), 1)],
            ['Falses alarmes', K('P(B \\mid A\')'), pct(fVal(f), 1)],
            ['Probabilitat de l\'indici', K('P(B)'), nc(fVal(ap.total), 5)],
            { celdas: ['Probabilitat de la causa sabent l\'indici', K('P(A \\mid B)'),
              fracTxt(real) + ' = ' + pct(fVal(real), 2)], clase: 'ap-hi' }
          ]) +
          nota('<b>La regla d\'or.</b> ' + K('P(A \\mid B)') + ' depèn de tres coses, no d\'una: ' +
               'la fiabilitat de l\'indici, les falses alarmes i la <b>taxa basi</b>. ' +
               'Si la causa és molt rara, fan falta indicis extraordinàriament específics perquè ' +
               K('P(A \\mid B)') + ' sigui alta.') +
          aviso('<b>Prova aquest experiment.</b> Deixa l\'encert en ' + pct(fVal(s), 0) +
                ' i baixa la taxa basi al 0,1%: veuràs que ' + K('P(A \\mid B)') +
                ' s\'enfonsa sense que la prova hagi empitjorat ni una mica. La prova és la mateixa; ' +
                'el que ha canviat és el món al qual s\'aplica.');
      });
  };

  /* ==================================================================
     23) montyHall — el problema de las tres puertas (4.10.5)
     ================================================================== */
  function dibujaPuertas(elegida, abierta, premio, mostrar) {
    var W = 1000, H = 330;
    var body = S.txt(W / 2, 40, mostrar ? 'Final de la partida' : 'Tria i el presentador obre una altra porta',
      { size: 22, weight: 700, fill: COL.texto });
    for (var i = 1; i <= 3; i++) {
      var x = 120 + (i - 1) * 300;
      var abiertaEsta = (abierta === i);
      var col = abiertaEsta ? '#f1f4f6' : COL.azulClaro;
      if (mostrar && premio === i) col = COL.verdeClaro;
      body += S.rect(x, 70, 220, 210, col, i === elegida ? COL.naranja : COL.azulOsc,
        { r: 10, sw: i === elegida ? 6 : 2.6 });
      body += S.circle(x + 190, 175, 8, COL.azulOsc, 'none', 0);
      body += S.txt(x + 110, 120, 'Porta ' + i, { size: 22, weight: 700, fill: COL.texto });
      var estado = '';
      if (abiertaEsta) estado = 'oberta: cabra';
      else if (mostrar && premio === i) estado = 'premio';
      else if (mostrar) estado = 'cabra';
      else if (i === elegida) estado = 'la teva elecció';
      else estado = 'cerrada';
      body += S.txt(x + 110, 175, estado, { size: 20, weight: 600, fill: COL.gris });
      if (i === elegida) body += S.txt(x + 110, 240, 'elegida', { size: 18, weight: 700, fill: COL.naranja });
    }
    return S.svgWrap(body, W, H, 'Les tres portes',
      mostrar ? 'La porta amb el premi apareix en verd.'
              : 'La porta amb vora taronja és la teva; la porta grisa és la que ha obert el presentador, ' +
                'i sempre amaga una cabra.');
  }

  R.montyHall = function (node) {
    shell(node,
      'El problema de les tres portes',
      'Eleges una de tres portes; el presentador, que sap on està el premi, obre una altra amb una cabra ' +
      'i t\'ofereix canviar. Convé? Jugueu primer a mà: trieu porta, premeu <b>Jugeu una partida</b> ' +
      'i després <b>Em quedo</b> o <b>Canvi de porta</b>. Quan tinguis una intuïció, escriu un nombre ' +
      'de partides (per exemple <code>5000</code>) i prem <b>Simular</b>: la miniaplicació juga milers de partides ' +
      'amb les dues estratègies i compara les freqüències amb les probabilitats exactes.',
      [
        { id: 'puerta', label: 'Porta que tries', type: 'select', value: '1', options: [
          { value: '1', label: 'Porta 1' }, { value: '2', label: 'Porta 2' }, { value: '3', label: 'Porta 3' }
        ] },
        { id: 'semilla', label: 'Llavor de l\'atzar', type: 'number', min: 1, max: 99999, value: 7 },
        { id: 'n', label: 'Partides de la simulació', type: 'number', min: 100, max: 200000, step: 100, value: 5000 },
        { id: 'bJugar', type: 'boton', label: 'Juga una partida',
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
        { id: 'bQuedo', type: 'boton', label: 'Em quedo',
          onClick: function (ctl, extra) { resuelveRonda(extra, false); } },
        { id: 'bCambio', type: 'boton', label: 'Canvi de porta',
          onClick: function (ctl, extra) { resuelveRonda(extra, true); } },
        { id: 'bSim', type: 'boton', label: 'Simular les partides',
          onClick: function (ctl, extra) {
            var n = entero(ctl.n.value, 100, 200000, 'El nombre de partides');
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
        { id: 'bReset', type: 'boton', label: 'Reinicia el marcador',
          onClick: function (ctl, extra) {
            extra.hist = null; extra.ronda = null; extra.sim = null; extra.gen = null;
          } },
        { type: 'presets', list: [
          { label: 'Simulació curta: 1 000 partides',
            apply: function (c, extra) { c.n.value = 1000; c.semilla.value = 7; extra.sim = null; } },
          { label: 'Simulació del tema: 5 000 partides',
            apply: function (c, extra) { c.n.value = 5000; c.semilla.value = 7; extra.sim = null; } },
          { label: 'Simulació llarga: 50 000 partides',
            apply: function (c, extra) { c.n.value = 50000; c.semilla.value = 21; extra.sim = null; } },
          { label: 'Una altra llavor, mateixa conclusió',
            apply: function (c, extra) { c.n.value = 5000; c.semilla.value = 1234; extra.sim = null; } },
          { label: 'Comença de zero',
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
              ? bien('<b>Has guanyat.</b> Estratègia: ' + (r.decision === 'cambio' ? 'cambiar' : 'quedarse') +
                     '. El premi estava a la porta ' + r.premio + '.')
              : mal('<b>Has perdut.</b> Estratègia: ' + (r.decision === 'cambio' ? 'cambiar' : 'quedarse') +
                    '. El premi estava a la porta ' + r.premio + '.'))
            : nota('Heu triat la porta ' + r.eleg + ' i el presentador ha obert la ' + r.abierta +
                   ', que tenia una cabra. Ara decideix: <b>Em quedo</b> o <b>Canvi de porta</b>.'))
          : nota('Trieu una porta al selector i premeu <b>Jugeu una partida</b> per a començar.');

        var marcador = tabla(['Estratègia', 'Partides jugades', 'Guanyades', 'Freqüència relativa', 'Probabilitat exacta'], [
          ['Quedar', String(h.qJug), String(h.qGan),
            h.qJug ? nc(h.qGan / h.qJug, 4) : '\u2014', K('\\frac{1}{3} \\approx 0{,}3333')],
          ['Canvia', String(h.cJug), String(h.cGan),
            h.cJug ? nc(h.cGan / h.cJug, 4) : '\u2014', K('\\frac{2}{3} \\approx 0{,}6667')]
        ]);

        var simHtml = '';
        if (extra.sim) {
          var sm = extra.sim;
          var fQ = sm.ganaQ / sm.n, fC = sm.ganaC / sm.n;
          simHtml = barras({
            items: [
              { lab: 'Quedar', valor: fQ, txt: nc(fQ, 4) + ' (' + nc(sm.ganaQ, 0) + ' de ' + nc(sm.n, 0) + ')',
                color: COL.rojo, nota: 'probabilidad exacta 1/3 = 0,3333' },
              { lab: 'Canvia', valor: fC, txt: nc(fC, 4) + ' (' + nc(sm.ganaC, 0) + ' de ' + nc(sm.n, 0) + ')',
                color: COL.verde, nota: 'probabilidad exacta 2/3 = 0,6667' }
            ],
            max: 1,
            cap: 'Freqüències relatives de victòria en ' + nc(sm.n, 0) + ' partides simulades amb la llavor ' +
                 esc(String(v.semilla)) + '. S\'acosten a 1/3 i 2/3 com anuncia la llei dels grans nombres.'
          }) +
          resultado(nc(fC, 4) + '   enfront de   ' + nc(fQ, 4),
            'Freqüència de victòria canviant i quedant-se en ' + nc(sm.n, 0) + ' partidas') +
          kvs([
            ['Partides simulades', nc(sm.n, 0)],
            ['Victòries quedant', nc(sm.ganaQ, 0) + ' (' + pct(fQ, 2) + ')'],
            ['Victòries canviant', nc(sm.ganaC, 0) + ' (' + pct(fC, 2) + ')'],
            ['Desviació respecte a 1/3', nc(Math.abs(fQ - 1 / 3), 4)],
            ['Desviació respecte a 2/3', nc(Math.abs(fC - 2 / 3), 4)]
          ]);
        } else {
          simHtml = aviso('Escriu el nombre de partides i premeu <b>Simular les partides</b>: Veureu la partida ' +
                          'freqüència relativa de victòria amb cada estratègia.');
        }

        var bayes =
          '<div class="mx-info"><b>Bayes explica la paradoxa.</b> Cridem ' + K('C_i') +
          ' a «el premi està darrere de la porta $i$» i ' + K('B') +
          ' a «el presentador obre la porta 3» (havent triat tu la 1).' +
          pasos([
            'A priori: ' + K('P(C_1) = P(C_2) = P(C_3) = \\frac{1}{3}') + '.',
            'Verosimilituds: ' + K('P(B \\mid C_1) = \\frac{1}{2}') + ' (pot obrir la 2 o la 3), ' +
              K('P(B \\mid C_2) = 1') + ' (només pot obrir la 3) i ' + K('P(B \\mid C_3) = 0') +
              ' (no obre la porta del premi).',
            'Probabilitat total: ' +
              KD('P(B) = \\frac{1}{3} \\cdot \\frac{1}{2} + \\frac{1}{3} \\cdot 1 + \\frac{1}{3} \\cdot 0 = \\frac{1}{2}'),
            'Bayes: ' + KD('P(C_1 \\mid B) = \\frac{\\frac{1}{3} \\cdot \\frac{1}{2}}{\\frac{1}{2}} = \\frac{1}{3}' +
              ' \\qquad P(C_2 \\mid B) = \\frac{\\frac{1}{3} \\cdot 1}{\\frac{1}{2}} = \\frac{2}{3}')
          ]) +
          'Canvia <b>duplica</b> la probabilitat de guanyar. La clau és que el presentador ' +
          '<b>sap</b> on està el premi: la seva elecció no és atzarosa i per això transporta informació ' +
          'cap a la porta que no ha obert.</div>';

        var bb = barrasBayes({
          causas: [
            { lab: 'Premi a la teva', prior: frac(1, 3), cond: frac(1, 2), color: COL.rojo },
            { lab: 'Premi en l\'altra', prior: frac(1, 3), cond: frac(1, 1), color: COL.verde },
            { lab: 'Premi en l\'obert', prior: frac(1, 3), cond: frac(0, 1), color: COL.gris }
          ],
          efecto: 'B',
          cap: 'Aportació de cada hipòtesi al succés «el presentador obre aquesta porta». ' +
               'Les etiquetes a posteriori són 1/3, 2/3 i 0.'
        });

        return fig + manual + marcador + simHtml + bayes + bb +
          nota('<b>Per què la intuïció falla.</b> Sembla que en quedar dues portes cadascuna té ' +
               'probabilitat 1/2, però això només valdria si la porta oberta s\'hagués triat a l\'atzar. ' +
               'El presentador evita sempre el premi, així que la informació que aporta no és simètrica.') +
          aviso('<b>Una variant que ho aclareix tot.</b> Amb 100 portes: tries una (probabilitat 1/100), ' +
                'el presentador obre 98 amb cabres i queden la teva i una altra. Canvia la gana amb probabilitat ' +
                '99/100. Ningú dubte en aquest cas, i el raonament és exactament el mateix.');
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
      'Actualitzar creences: Bayes en forma de raons',
      'Bayes es pot escriure sense denominador comú comparant dues hipòtesis: ' +
      KD('\\frac{P(A_1 \\mid B)}{P(A_2 \\mid B)} = \\underbrace{\\frac{P(A_1)}{P(A_2)}}_{\\text{raó inicial}} \\cdot ' +
         '\\underbrace{\\frac{P(B \\mid A_1)}{P(B \\mid A_2)}}_{\\text{factor de Bayes}}') +
      'Escriu les quatre probabilitats com a fracció o decimal, per exemple ' +
      '<code>0,01</code> i <code>1/100</code> són el mateix. Si les dues hipòtesis són complementàries, ' +
      'la miniaplicació també converteix la raó final en probabilitat.',
      [
        { id: 'p1', label: 'P(A₁): probabilitat inicial de la primera hipòtesi', type: 'text', value: '0,01' },
        { id: 'p2', label: 'P(A₂): probabilitat inicial de la segona hipòtesi', type: 'text', value: '0,99' },
        { id: 'v1', label: 'P(B | A₁): versemblança de la dada amb la primera hipòtesi', type: 'text', value: '0,99' },
        { id: 'v2', label: 'P(B | A₂): versemblança de la dada amb la segona hipòtesi', type: 'text', value: '0,05' },
        { id: 'n1', label: 'Nom de la primera hipòtesi', type: 'text', value: 'Malalt' },
        { id: 'n2', label: 'Nom de la segona hipòtesi', type: 'text', value: 'Sa' },
        { type: 'presets', list: [
          { label: 'Prova mèdica: positiu',
            title: 'Raó inicial 1/99, factor 19,8, raó final 1/5',
            apply: function (c) {
              c.p1.value = '0,01'; c.p2.value = '0,99'; c.v1.value = '0,99'; c.v2.value = '0,05';
              c.n1.value = 'Malalt'; c.n2.value = 'Sa';
            } },
          { label: 'Prova mèdica: negatiu',
            title: 'La mateixa dada en contra enfonsa la raó',
            apply: function (c) {
              c.p1.value = '0,01'; c.p2.value = '0,99'; c.v1.value = '0,01'; c.v2.value = '0,95';
              c.n1.value = 'Malalt'; c.n2.value = 'Sa';
            } },
          { label: 'Dues proves positives seguides',
            title: 'S\'aplica el factor de Bayes dues vegades',
            apply: function (c) {
              c.p1.value = '1/5'; c.p2.value = '4/5'; c.v1.value = '0,99'; c.v2.value = '0,05';
              c.n1.value = 'Malalt'; c.n2.value = 'Sa';
            } },
          { label: 'Correu amb la paraula gratis',
            title: 'Factor de Bayes moderat',
            apply: function (c) {
              c.p1.value = '0,4'; c.p2.value = '0,6'; c.v1.value = '0,6'; c.v2.value = '0,03';
              c.n1.value = 'Correu escombraries'; c.n2.value = 'Correu legítim';
            } },
          { label: 'Coincidència forense molt rara',
            title: 'Verosimilitud 1 enfront d\'una entre un milió',
            apply: function (c) {
              c.p1.value = '1/1000000'; c.p2.value = '999999/1000000'; c.v1.value = '1'; c.v2.value = '1/1000000';
              c.n1.value = 'És la persona'; c.n2.value = 'No és la persona';
            } },
          { label: 'Segona factoria enfront de la resta',
            title: 'Comparació directa de dues causes d\'un mateix efecte',
            apply: function (c) {
              c.p1.value = '0,35'; c.p2.value = '0,65'; c.v1.value = '0,04'; c.v2.value = '0,0246';
              c.n1.value = 'Factoria 2'; c.n2.value = 'Una altra factoria';
            } }
        ] }
      ],
      function (v) {
        var n1 = String(v.n1 || 'Hipòtesi 1').trim() || 'Hipòtesi 1';
        var n2 = String(v.n2 || 'Hipòtesi 2').trim() || 'Hipòtesi 2';
        var p1 = leeP(v.p1, 'P(A\u2081)');
        var p2 = leeP(v.p2, 'P(A\u2082)');
        var q1 = leeP(v.v1, 'P(B | A\u2081)');
        var q2 = leeP(v.v2, 'P(B | A\u2082)');
        if (fIgual(p2, CERO))
          throw Error('La probabilitat inicial de la segona hipòtesi no pot ser 0: ' +
                      'seria el denominador de la raó inicial. Escriu un valor més gran que 0.');
        if (fIgual(q2, CERO))
          throw Error('La versemblança P(B | A₂) no pot ser 0 en la forma de raons, perquè ' +
                      'el factor de Bayes es faria infinit. Usa un valor petit, com 1/1000000, ' +
                      'o torna a la forma clàssica de Bayes.');
        if (fIgual(fSuma(fProd(p1, q1), fProd(p2, q2)), CERO))
          throw Error('Amb aquestes versemblatures la dada B mai ocorreria, així que no es pot condicionar a ell.');

        var razIni = fDiv(p1, p2);
        var factor = fDiv(q1, q2);
        var razFin = fProd(razIni, factor);
        var compl = fIgual(fSuma(p1, p2), UNO);
        var post1 = fDiv(razFin, fSuma(UNO, razFin));
        var post2 = fResta(UNO, post1);

        var comp = barras({
          items: [
            { lab: 'Raó inicial', valor: Math.min(1, fVal(razIni)), txt: fracTxt(razIni) + ' = ' + nc(fVal(razIni), 5),
              color: COL.azul, nota: 'quantes vegades és més probable ' + esc(n1) + ' que ' + esc(n2) + ' abans de la dada' },
            { lab: 'Raó final', valor: Math.min(1, fVal(razFin)), txt: fracTxt(razFin) + ' = ' + nc(fVal(razFin), 5),
              color: COL.verde, nota: 'la mateixa comparació després de la dada' }
          ],
          max: 1,
          cap: 'Les barres s\'han retallat en 1 per a poder comparar-les; els valors exactes estan en les etiquetes. ' +
               'El pas d\'una a una altra és una simple multiplicació pel factor de Bayes.'
        });

        var bb = barrasBayes({
          causas: [
            { lab: n1, prior: p1, cond: q1, color: COL.rojo },
            { lab: n2, prior: p2, cond: q2, color: COL.azul }
          ],
          efecto: 'B',
          cap: 'Aportació de cada hipòtesi a la dada observada. El quocient de les dues aportacions ' +
               'és exactament la raó final.'
        });

        var fuerza = fVal(factor);
        var lectura = fuerza >= 10
          ? bien('<b>La dada secunda amb força la primera hipòtesi:</b> factor de Bayes ' +
                 nc(fuerza, 3) + ', és a dir, és unes ' + nc(fuerza, 1) + ' vegades més esperable si ' +
                 esc(n1) + ' que si ' + esc(n2) + '.')
          : (fuerza > 1.0001
            ? nota('<b>La dada secunda moderadament la primera hipòtesi:</b> factor de Bayes ' +
                   nc(fuerza, 3) + '. La creença es mou, però sense fer un salt.')
            : (fuerza < 0.9999
              ? mal('<b>La dada dóna suport a la segona hipòtesi:</b> factor de Bayes ' + nc(fuerza, 4) +
                    ', menor que 1, així que la raó inicial es redueix.')
              : aviso('<b>Factor de Bayes igual a 1:</b> la dada és igual d\'esperable amb les dues ' +
                      'hipòtesi, no aporta informació i la raó no canvia.')));

        return comp + bb +
          resultado(fracTxt(razIni) + '  \u00b7  ' + fracTxt(factor) + '  =  ' + fracTxt(razFin),
            'Raó inicial per factor de Bayes igual a raó final') +
          lectura +
          '<div class="mx-info"><b>Les tres peces.</b>' +
          pasos([
            'Raó inicial: ' + KD('\\frac{P(A_1)}{P(A_2)} = \\frac{' + fracTex(p1) + '}{' + fracTex(p2) +
              '} = ' + fracFull(razIni)),
            'Factor de Bayes: ' + KD('\\frac{P(B \\mid A_1)}{P(B \\mid A_2)} = \\frac{' + fracTex(q1) + '}{' +
              fracTex(q2) + '} = ' + fracFull(factor)),
            'Raó final: ' + KD('\\frac{P(A_1 \\mid B)}{P(A_2 \\mid B)} = ' + fracTex(razIni) + ' \\cdot ' +
              fracTex(factor) + ' = ' + fracFull(razFin))
          ]) + '</div>' +
          tabla(['Quantitat', 'Valor exacte', 'Valor decimal'], [
            ['Probabilitat inicial de ' + esc(n1), fracTxt(p1), nc(fVal(p1), 6)],
            ['Probabilitat inicial de ' + esc(n2), fracTxt(p2), nc(fVal(p2), 6)],
            ['Verosimilitud amb ' + esc(n1), fracTxt(q1), nc(fVal(q1), 6)],
            ['Verosimilitud amb ' + esc(n2), fracTxt(q2), nc(fVal(q2), 6)],
            { celdas: ['Factor de Bayes', fracTxt(factor), nc(fVal(factor), 6)], clase: 'ap-hi' },
            { celdas: ['Raó final', fracTxt(razFin), nc(fVal(razFin), 6)], clase: 'ap-hi' }
          ]) +
          (compl
            ? nota('<b>De raó a probabilitat.</b> Com les dues hipòtesis són complementàries, ' +
                   KD('P(A_1 \\mid B) = \\frac{\\text{raó final}}{1 + \\text{raó final}} = \\frac{' +
                      fracTex(razFin) + '}{1 + ' + fracTex(razFin) + '} = ' + fracFull(post1)) +
                   'i per tant ' + K('P(A_2 \\mid B) = ' + fracTex(post2) + ' = ' + S.kf(fVal(post2), 4)) +
                   '. Comprova que coincideix amb el resultat de la forma clàssica de Bayes.')
            : aviso('<b>Ull:</b> les dues probabilitats inicials sumen ' + fracTxt(fSuma(p1, p2)) +
                    ', núm. 1, així que les hipòtesis no són complementàries. La raó final continua sent ' +
                    'vàlida com a comparació entre elles, però no es pot convertir en probabilitat ' +
                    'sense conèixer la resta del sistema complet.')) +
          nota('<b>Per què aquesta forma és tan còmoda.</b> No cal calcular ' + K('P(B)') + ': ' +
               'el denominador de Bayes és el mateix per a les dues hipòtesis i desapareix en dividir. ' +
               'A més, amb diverses dades independents es multipliquen els factors un darrere d\'un altre, ' +
               'i així es veu la creença actualitzant-se pas a pas.');
      });
  };

  /* ==================================================================
     25) mapaTema — mapa-resumen navegable del tema (cierre)
     ================================================================== */
  var MAPA = [
    { id: '4.2', tit: 'Experiments i espai mostral',
      preg: 'Què pot passar?',
      idea: 'Un experiment aleatori té diversos resultats possibles i no sabem quin sortirà. ' +
            'El conjunt de tots és l\'espai mostral ' + K('E') + '.',
      form: 'E = \\{\\, \\text{tots els resultats possibles} \\,\\}',
      ej: 'En llançar un dau, ' + K('E = \\{1,2,3,4,5,6\\}') + '.',
      col: COL.azul },
    { id: '4.3', tit: 'Successos',
      preg: 'Quines preguntes puc fer?',
      idea: 'Un esdeveniment és un subconjunt de ' + K('E') + '. N\'hi ha elementals, compostos, ' +
            'l\'assegurança, l\'impossible i el contrari.',
      form: 'A \\subset E, \\qquad A\' = E \\setminus A',
      ej: 'Surt de parells ' + K('A = \\{2,4,6\\}') + ' i el seu contrari ' + K('A\' = \\{1,3,5\\}') + '.',
      col: COL.azulOsc },
    { id: '4.4', tit: 'Operacions amb esdeveniments',
      preg: 'Com combino successos?',
      idea: 'Unió («o»), intersecció («i») i contrari («no»), amb les lleis de De Morgan com ' +
            'eina de traducció.',
      form: '(A \\cup B)\' = A\' \\cap B\', \\qquad (A \\cap B)\' = A\' \\cup B\'',
      ej: '«Ni A ni B» s\'escriu ' + K('A\' \\cap B\' = (A \\cup B)\'') + '.',
      col: COL.morado },
    { id: '4.5', tit: 'Experiments compostos',
      preg: 'I si hi ha diverses etapes?',
      idea: 'Els diagrames d\'arbre organitzen les etapes; cada branca és un camí i la seva probabilitat ' +
            'és el producte de les de les seves branques.',
      form: 'P(\\text{camí}) = \\text{producte de les branques}',
      ej: 'Dues extraccions sense devolució: l\'arbre té dos nivells i les branques del segon canvien.',
      col: COL.teal },
    { id: '4.6', tit: 'Regla de Laplace',
      preg: 'Quant val una probabilitat?',
      idea: 'Si tots els resultats són equiprobables, comptar és suficient. Si no ho són, ' +
            'cal recórrer a freqüències o a un model.',
      form: 'P(A) = \\dfrac{n(A)}{n(E)}',
      ej: 'Parell en un dau: ' + K('P(A) = 3/6 = 1/2') + '.',
      col: COL.verde },
    { id: '4.7', tit: 'Propietats de la probabilitat',
      preg: 'Quines regles compleix sempre?',
      idea: 'Probabilitat del contrari i probabilitat de la unió. Amb aquestes dues es resol ' +
            'gairebé qualsevol exercici d\'una sola etapa.',
      form: 'P(A\') = 1 - P(A), \\qquad P(A \\cup B) = P(A) + P(B) - P(A \\cap B)',
      ej: 'Si ' + K('P(A) = 0{,}6') + ', entonces ' + K('P(A\') = 0{,}4') + '.',
      col: COL.naranja },
    { id: '4.8', tit: 'Probabilitat condicionada',
      preg: 'Com canvia en rebre informació?',
      idea: 'Condicionar és reduir l\'espai mostral a l\'esdeveniment que ja sabem que ha ocorregut. ' +
            'D\'aquí surt la regla del producte i la definició d\'independència.',
      form: 'P(A \\mid B) = \\dfrac{P(A \\cap B)}{P(B)}, \\qquad P(A \\cap B) = P(B) \\cdot P(A \\mid B)',
      ej: 'En una classe, saber que la persona triada porta ulleres canvia la probabilitat que estudiï música.',
      col: COL.rojo },
    { id: '4.9', tit: 'Probabilitat total',
      preg: 'Com juntament amb diversos camins?',
      idea: 'Amb un sistema complet de successos, la probabilitat d\'un efecte és la suma ponderada ' +
            'de les aportacions de totes les causes.',
      form: 'P(B) = \\sum_{i} P(A_i) \\cdot P(B \\mid A_i)',
      ej: 'Tres factories amb diferents percentatges de producció i de peces defectuoses.',
      col: COL.azul },
    { id: '4.10', tit: 'Teorema de Bayes',
      preg: 'I a l\'inrevés: quina causa ho ha produït?',
      idea: 'Bayes inverteix el condicionament: passa de ' + K('P(B \\mid A_i)') + ' a ' +
            K('P(A_i \\mid B)') + ' dividint l\'aportació d\'una causa entre la probabilitat total.',
      form: 'P(A_i \\mid B) = \\dfrac{P(A_i) \\cdot P(B \\mid A_i)}{\\sum_{j} P(A_j) \\cdot P(B \\mid A_j)}',
      ej: 'Una prova mèdica positiva amb malaltia rara: la probabilitat d\'estar malalt continua sent baixa.',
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
      body += S.txt(x + bw / 2, y + 34, 'Apartat ' + MAPA[i].id,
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
    return S.svgWrap(body, W, H, 'Mapa del tema de probabilitat',
      'Recorregut del tema: dels resultats possibles a la pregunta inversa de Bayes. ' +
      'El bloc destacat és el que estàs consultant.');
  }

  R.mapaTema = function (node) {
    shell(node,
      'Mapa-resum del tema',
      'Tot el tema en un sol esquema: cada apartat respon a <b>una</b> pregunta i aporta ' +
      '<b>una</b> eina. Trieu un apartat al selector, per exemple <code>4.8</code>, ' +
      'per a veure la seva pregunta, la seva idea clau, la seva fórmula i un exemple; els presets et porten a les ' +
      'quatre fórmules que cal portar memoritzades a l\'examen.',
      [
        { id: 'ap', label: 'Apartat del tema', type: 'select', value: '6', options: MAPA.map(function (m, i) {
          return { value: String(i), label: m.id + ' \u00b7 ' + m.tit };
        }) },
        { id: 'todo', label: 'Veure a més el resum complet en la taula', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Fórmula 1: regla de Laplace',
            title: 'P(A) = n(A)/n(E)',
            apply: function (c) { c.ap.value = '4'; c.todo.checked = false; } },
          { label: 'Fórmula 2: succés contrari i unió',
            title: 'P(A\u2032) = 1 \u2212 P(A)',
            apply: function (c) { c.ap.value = '5'; c.todo.checked = false; } },
          { label: 'Fórmula 3: probabilitat condicionada',
            title: 'P(A | B) = P(A \u2229 B) / P(B)',
            apply: function (c) { c.ap.value = '6'; c.todo.checked = false; } },
          { label: 'Fórmula 4: probabilitat total i Bayes',
            title: 'Les dues fórmules del final del tema',
            apply: function (c) { c.ap.value = '8'; c.todo.checked = false; } },
          { label: 'Repàs complet del tema',
            apply: function (c) { c.ap.value = '0'; c.todo.checked = true; } },
          { label: 'Només la part d\'aquesta segona meitat',
            apply: function (c) { c.ap.value = '7'; c.todo.checked = true; } }
        ] }
      ],
      function (v) {
        var i = entero(v.ap, 0, MAPA.length - 1, 'L\'apartat');
        var m = MAPA[i];
        var tablaTodo = v.todo
          ? tabla(['Apartat', 'Pregunta que respon', 'Eina'], MAPA.map(function (x, k) {
            return { celdas: [x.id + ' \u00b7 ' + esc(x.tit), esc(x.preg), K(x.form)],
              clase: k === i ? 'ap-hi' : '' };
          }))
          : '';

        return dibujaMapa(i) +
          tarjeta('Apartat ' + m.id + ' \u00b7 ' + esc(m.tit),
            '<p><b>Pregunta que respon:</b> ' + esc(m.preg) + '</p>' +
            '<p>' + m.idea + '</p>' + KD(m.form) +
            '<p><b>Exemple:</b> ' + m.ej + '</p>') +
          kvs([
            ['Apartat', m.id],
            ['Anterior', i > 0 ? MAPA[i - 1].id + ' \u00b7 ' + esc(MAPA[i - 1].tit) : 'és el primer'],
            ['Següent', i < MAPA.length - 1 ? MAPA[i + 1].id + ' \u00b7 ' + esc(MAPA[i + 1].tit) : 'és l\'últim']
          ]) +
          tablaTodo +
          '<div class="mx-info"><b>Les quatre fórmules que cal portar memoritzades.</b>' +
          pasos([
            'Regla de Laplace, només amb resultats equiprobables: ' + K('P(A) = \\dfrac{n(A)}{n(E)}'),
            'Succes contrari, la drecera de «almenys un»: ' + K('P(A\') = 1 - P(A)'),
            'Unió de dos successos, sense comptar dues vegades la intersecció: ' +
              K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'),
            'Regla del producte, la porta de la condicionada: ' + K('P(A \\cap B) = P(A) \\cdot P(B \\mid A)')
          ]) +
          'Amb aquestes quatre i un arbre ben dibuixat es resol la immensa majoria dels problemes ' +
          'del tema. Probabilitat total i Bayes són la lectura de l\'arbre cap endavant i cap enrere.</div>' +
          nota('<b>El fil del tema en una frase.</b> Primer descrivim el que pot passar (' +
               K('E') + ' i successos), després aprenem a mesurar-ho (Laplace i propietats), ' +
               'després a corregir la mesura quan arriba informació nova (condicionada), ' +
               'després a sumar camins (probabilitat total) i finalment a recórrer-los a l\'inrevés (Bayes).') +
          aviso('<b>Preguntes d\'autocomprobación.</b> Sabries dir, sense mirar, què distingeix ' +
                'successos incompatibles de successos independents? Per què ' + K('P(A \\mid B)') +
                ' i ' + K('P(B \\mid A)') + ' són diferents? Quines tres condicions compleix un sistema ' +
                'complet de successos? Si dubtes en alguna, torna a l\'apartat corresponent del mapa.');
      });
  };

  S.extraD = true;
})();
