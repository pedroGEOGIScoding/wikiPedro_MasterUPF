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
    if (!s) throw Error((nombre || 'El valor') + ' està buit. Escriu per exemple 0,25 o 1/4.');
    var porc = /%$/.test(s);
    if (porc) s = s.slice(0, -1);
    s = s.replace(',', '.');
    var m = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
    var f;
    if (m) {
      if (Number(m[2]) === 0) throw Error('No es pot dividir entre 0: revisa el nombre de casos possibles.');
      f = fDiv(decFrac(Number(m[1])), decFrac(Number(m[2])));
    } else {
      if (!/^-?\d+(\.\d+)?$/.test(s))
        throw Error((nombre || 'El valor') + ' no s\'entén. Formats vàlids: 0,25 · 1/4 · 25%');
      f = decFrac(Number(s));
    }
    if (porc) f = fProd(f, frac(1, 100));
    return f;
  }

  /* Pares «etiqueta: valor» separados por comas, punto y coma o saltos de
     línea. El valor puede faltar (entonces vale null) o ser «?». */
  function leePares(t, nombre, tope, ejemplo) {
    var s = String(t == null ? '' : t).trim().replace(/^\{|\}$/g, '').trim();
    if (!s) throw Error('Falta ' + (nombre || 'la llista') + '. Escriu per exemple: ' + (ejemplo || 'vermella:3, blau:5'));
    var brutos = s.split(/[,;\n]+/).filter(function (x) { return String(x).trim() !== ''; });
    /* Un decimal escrito con coma (0,3) se ha partido en dos: se vuelve a pegar. */
    var trozos = [];
    brutos.forEach(function (x) {
      if (x.indexOf(':') < 0 && trozos.length) trozos[trozos.length - 1] += ',' + x;
      else trozos.push(x);
    });
    if (trozos.length < 2)
      throw Error((nombre || 'La llista') + ' necessita almenys dos elements separats per comes. Exemple: ' + (ejemplo || 'vermella:3, blau:5'));
    if (trozos.length > (tope || 12))
      throw Error((nombre || 'La llista') + ' no pot passar de ' + (tope || 12) + ' elements en aquest applet.');
    return trozos.map(function (tr, i) {
      var p = String(tr).split(':');
      var lab = String(p[0]).trim();
      var val = p.length > 1 ? String(p[1]).trim() : null;
      if (!lab) throw Error('L\'element ' + (i + 1) + ' de ' + (nombre || 'la llista') + ' no té nom. Escriu el nom:valor, per exemple ' + (ejemplo || 'vermella:3') + '.');
      return { lab: lab, val: val };
    });
  }

  /* Figura del cociente de Laplace: casillas para los casos posibles, en
     color las favorables. Es la imagen mental del apartado 4.6.2:
     «qué fracción del espacio muestral ocupa el suceso». */
  function figFraccion(fav, pos, cap) {
    if (pos <= 0) throw Error('El nombre de casos possibles ha de ser major que 0.');
    if (pos <= 120) {
      var cols = pos <= 12 ? pos : (pos <= 24 ? 12 : (pos <= 60 ? 20 : 30));
      return pictograma({
        grupos: [
          { lab: 'Casos favorables', n: fav, color: COL.azul },
          { lab: 'Casos no favorables', n: Math.max(0, pos - fav), color: COL.guia }
        ],
        cols: cols,
        cap: cap,
        label: 'Casos favorables sobre casos possibles'
      });
    }
    return barras({
      items: [
        { lab: 'Favorables', valor: fav / pos, txt: nc(100 * fav / pos, 3) + ' %', nota: bigTxt(BigInt(fav)) + ' de ' + bigTxt(BigInt(pos)) },
        { lab: 'No favorables', valor: (pos - fav) / pos, txt: nc(100 * (pos - fav) / pos, 3) + ' %' }
      ],
      max: 1, cap: cap, label: 'Proporció de casos favorables'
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
      if (!dentro) body += txt(x, y + dy + (dy > 0 ? 32 : 22), 'fora de l\'escala', { size: 16, weight: 600, fill: COL.rojo });
    });
    return svgWrap(body, W, H, 'Escala de probabilitat de 0 a 1', cap);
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
      capC: opts.capC || 'Taula de les quatre regions: les quatre caselles interiors sumen 1',
      capF: opts.capF || '',
      cap: opts.cap
    });
  }

  /* Comprobación de que tres datos de probabilidad son compatibles */
  function coherente(pA, pB, pI) {
    if (fVal(pI) > fVal(pA) + 1e-12)
      throw Error('Impossible: $P(A \\cap B)$ = ' + pTxt(pI) + ' no pot ser major que $P(A)$ = ' + pTxt(pA) +
                  ', perquè $A \\cap B$ està dins de $A$.');
    if (fVal(pI) > fVal(pB) + 1e-12)
      throw Error('Impossible: $P(A \\cap B)$ = ' + pTxt(pI) + ' no pot ser major que $P(B)$ = ' + pTxt(pB) +
                  ', perquè $A \\cap B$ està dins de $B$.');
    var un = fResta(fSuma(pA, pB), pI);
    if (fVal(un) > 1 + 1e-12)
      throw Error('Impossible: amb aquestes dades $P(A \\cup B)$ = ' + pTxt(un) + ' > 1. ' +
                  'Puja $P(A \\cap B)$ o baixa $P(A)$ i $P(B)$: dos successos no poden ocupar més que tot $E$.');
    return un;
  }

  /* Instrucción de formato reutilizada */
  var FORMATO_P =
    'Les probabilitats es poden escriure de tres maneres equivalents: ' +
    'decimal amb coma <code>0,25</code>, fracció <code>1/4</code> o percentatge <code>25%</code>.';

  /* ==================================================================
     1) equiprobable — detector de equiprobabilidad (4.6.1)
     ================================================================== */
  R.equiprobable = function (node) {
    shell(node,
      'Detector d\'equiprobabilitat',
      'Un experiment és <b>regular</b> quan tots els seus successos elementals són <b>equiprobables</b>. ' +
      'Escriu els resultats amb el «pes físic» que els dona la simetria de l\'artefacte, separats per comes i ' +
      'amb dos punts: <code>vermella:3, blau:5, verd:1</code>. Si no hi ha cap simetria que et digui el pes, ' +
      'escriu una interrogació: <code>punta a dalt:?, punta a baix:?</code>. ' +
      'L\'applet decideix si pots aplicar la regla de Laplace o no.',
      [
        { id: 'pesos', label: 'Resultats i el seu pes físic', type: 'text',
          value: '1:1, 2:1, 3:1, 4:1, 5:1, 6:1',
          placeholder: '1:1, 2:1, 3:1 · vermella:3, blau:5, verd:1 · punta amunt:?' },
        { id: 'sim', label: 'Hi ha una simetria física que garanteixi aquests pesos?', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Dau no trucat', title: 'Sis cares geomètricament indistingibles',
            apply: function (c) { c.pesos.value = '1:1, 2:1, 3:1, 4:1, 5:1, 6:1'; c.sim.checked = true; } },
          { label: 'Moneda equilibrada',
            apply: function (c) { c.pesos.value = 'cara:1, creu:1'; c.sim.checked = true; } },
          { label: 'Urna: 3 vermelles, 5 blaves, 1 verda',
            apply: function (c) { c.pesos.value = 'vermella:3, blau:5, verd:1'; c.sim.checked = true; } },
          { label: 'Dau de travesses 3-2-1',
            apply: function (c) { c.pesos.value = '1:3, X:2, 2:1'; c.sim.checked = true; } },
          { label: 'Dau carregat proporcional al valor',
            apply: function (c) { c.pesos.value = '1:1, 2:2, 3:3, 4:4, 5:5, 6:6'; c.sim.checked = true; } },
          { label: 'Xinxeta: no hi ha simetria',
            apply: function (c) { c.pesos.value = 'punta a dalt:?, punta a baix:?'; c.sim.checked = false; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.pesos, 'la llista de resultats', 12, '1:1, 2:1, 3:1');
        var hayIncognita = false, i;
        var pesos = pares.map(function (p) {
          if (p.val === null || p.val === '?' || p.val === '') { hayIncognita = true; return null; }
          var x = numero(p.val, 0, 1000000, 'El pes de «' + p.lab + '»');
          return decFrac(x);
        });

        var filasNombres = pares.map(function (p) { return p.lab; });
        var repetido = '';
        for (i = 0; i < filasNombres.length; i++) {
          if (filasNombres.indexOf(filasNombres[i]) !== i) repetido = filasNombres[i];
        }
        if (repetido)
          throw Error('El resultat «' + repetido + '» apareix dues vegades. A l\'espai mostral cada resultat ' +
                      's\'escriu una sola vegada: si hi ha tres cares marcades amb 1, això és un pes 3, no tres resultats.');

        if (hayIncognita) {
          return aviso('<b>Pas 1 fallit: no hi ha simetria recognoscible.</b> Has deixat pesos sense determinar, ' +
                       'així que no saps si els resultats són equiprobables. ' +
                       'La regla de Laplace <b>no es pot aplicar</b>.') +
            tabla(['Resultat', 'Pes físic', 'Probabilitat'],
              pares.map(function (p) { return [esc(p.lab), '?', K('\\text{desconeguda}')]; })) +
            '<div class="mx-info"><b>I llavors què es fa?</b>' +
            pasos([
              'Es repeteix l\'experiment moltes vegades i s\'anota la freqüència relativa ' + K('n_A / N') + '.',
              'Per la llei dels grans números, aquesta freqüència s\'acosta a la probabilitat: ' +
                KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N}'),
              'El valor obtingut així es diu probabilitat <b>a posteriori</b>, davant de la <b>a priori</b> ' +
                'que es calcula amb Laplace, combinatòria o arbres.'
            ]) + '</div>' +
            nota('<b>Exemples clàssics sense simetria:</b> llançar una xinxeta i veure si cau amb la punta cap a ' +
                 'a dalt, preguntar a algú si li agrada el futbol, o agafar un gra d\'un sac on hi ha ' +
                 'ordi i blat barrejats. La forma de la xinxeta privilegia una posició de caiguda, i de les ' +
                 'respostes o de la mescla no sabem res per endavant.');
        }

        var total = pesos.reduce(function (a, p) { return fSuma(a, p); }, frac(0, 1));
        if (fVal(total) <= 0)
          throw Error('La suma dels pesos és 0. Almenys un resultat ha de tenir pes positiu.');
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
                     nota: 'pes ' + pTxt(pesos[j]) + ' de ' + pTxt(total) };
          }),
          max: Math.max.apply(null, probs.map(fVal)),
          cap: eq ? 'Totes les barres mesuren el mateix: l\'experiment és <b>regular</b>.'
                  : 'Les barres mesuren diferent: hi ha resultats més probables que uns altres.',
          label: 'Probabilitat de cada resultat'
        });

        var veredicto = eq
          ? bien('<b>Experiment regular.</b> Els ' + probs.length + ' successos elementals són equiprobables, ' +
                 'cadascun amb probabilitat ' + K(fracTex(probs[0])) + '. ' + insignia('Laplace aplicable', 'si') +
                 ' Pots comptar casos favorables entre casos possibles.')
          : mal('<b>Experiment NO regular.</b> Els successos elementals no tenen la mateixa probabilitat, ' +
                'així que <b>comptar casos donaria un resultat fals</b>. ' + insignia('Laplace inaplicable', 'no') +
                ' Si apliquessis la regla diries que cada resultat val ' + K(fracTex(frac(1, probs.length))) +
                ', i ja veus en la taula que no és cert.');

        var rescate = eq ? '' :
          nota('<b>Maniobra de rescat universal.</b> Quan els resultats que t\'interessen no són ' +
               'equiprobables, cerca un espai mostral <b>més fi</b> en el qual sí que ho siguin i agrupa després. ' +
               'Aquí l\'espai fi són els següents ' + pTxt(total) + ' pesos elementals: sobre ells sí val Laplace, ' +
               'i les probabilitats de la taula són precisament el resultat d\'agrupar.');

        return fig +
          tabla(['Resultat', 'Pes', 'Probabilitat', 'Valor'], filas) +
          veredicto +
          '<div class="mx-info"><b>Comprovació obligatòria.</b> La suma de probabilitats de tots els ' +
          'successos elementals ha de valer 1: ' +
          KD(probs.map(function (p) { return fracTex(p); }).join(' + ') + ' = ' +
             fracTex(probs.reduce(function (a, p) { return fSuma(a, p); }, frac(0, 1)))) + '</div>' +
          rescate +
          (v.sim ? '' : aviso('Has marcat que <b>no</b> hi ha simetria física que garanteixi aquests pesos. ' +
                              'Llavors els nombres que has escrit són una hipòtesi teva, no una dada: ' +
                              'la paraula clau de l\'apartat és <b>simetria física</b>, i sense ella els pesos ' +
                              'cal mesurar-los experimentant.')) +
          nota('<b>La distinció que cal dominar.</b> «L\'experiment és regular» i «els successos que em ' +
               'interessen són equiprobables» són coses diferents. En una classe de 30 alumnes dels quals 18 són ' +
               'noies, triar delegat a l\'atzar <b>sí</b> és regular (els 30 tenen la mateixa probabilitat), però ' +
               'en canvi els successos «noia» i «noi» no són equiprobables: ' +
               K('P(\\text{noi}) = ' + fracFull(frac(12, 30))) + '.');
      });
  };

  /* ==================================================================
     2) laplace — la regla de Laplace paso a paso (4.6.2)
     ================================================================== */
  R.laplace = function (node) {
    shell(node,
      'La regla de Laplace pas a pas',
      'La regla diu ' + K('P(A) = \\dfrac{n(A)}{n(E)} = \\dfrac{|A|}{|E|}') + ', però només <b>si el ' +
      'experiment és regular</b>. Treballa de dues formes: en el mode <b>llista</b> escriu els resultats ' +
      'separats per espais o comes (<code>1 2 3 4 5 6</code> i el succés <code>2 3 5</code>); en el mode ' +
      '<b>recomptes</b> escrius directament quants casos favorables i possibles hi ha. ' +
      'Desmarca la casella del Pas 1 per a veure què passa quan l\'experiment no és regular.',
      [
        { id: 'modo', label: 'Mode de treball', type: 'select', value: 'lista', options: [
          { value: 'lista', label: 'Llista: escric E i A resultat a resultat' },
          { value: 'num', label: 'Recomptes: escric |A| i |E|' }
        ] },
        { id: 'E', label: 'Espai mostral E (mode llista)', type: 'text', value: '1 2 3 4 5 6' },
        { id: 'A', label: 'Succés A (mode llista)', type: 'text', value: '2 3 5' },
        { id: 'fav', label: 'Casos favorables |A| (mode recomptes)', type: 'number', value: 12, min: 0, max: 100000 },
        { id: 'pos', label: 'Casos possibles |E| (mode recomptes)', type: 'number', value: 30, min: 1, max: 100000 },
        { id: 'reg', label: 'Pas 1: l\'experiment és regular', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Dau: nombre primer', title: 'A = {2, 3, 5}',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '2 3 5'; c.reg.checked = true; } },
          { label: 'Dau: múltiple de 3',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '3 6'; c.reg.checked = true; } },
          { label: 'Dau: que no sigui el 4',
            apply: function (c) { c.modo.value = 'lista'; c.E.value = '1 2 3 4 5 6'; c.A.value = '1 2 3 5 6'; c.reg.checked = true; } },
          { label: 'Urna: 3 vermelles, 5 blaves, 1 verda',
            apply: function (c) {
              c.modo.value = 'lista';
              c.E.value = 'R1 R2 R3 A1 A2 A3 A4 A5 V1'; c.A.value = 'R1 R2 R3'; c.reg.checked = true;
            } },
          { label: 'Urna de 5: bola blanca',
            apply: function (c) {
              c.modo.value = 'lista';
              c.E.value = 'B1 B2 B3 N4 N5'; c.A.value = 'B1 B2 B3'; c.reg.checked = true;
            } },
          { label: 'Classe de 30 amb 18 noies: surt noi',
            apply: function (c) { c.modo.value = 'num'; c.fav.value = 12; c.pos.value = 30; c.reg.checked = true; } }
        ] }
      ],
      function (v) {
        var lista_ = v.modo === 'lista';
        var E = [], A = [], fav, pos;
        if (lista_) {
          E = S.conjunto(v.E, 24, 'L\'espai mostral E');
          if (E.length < 2)
            throw Error('L\'espai mostral necessita almenys 2 resultats. Escriu per exemple: 1 2 3 4 5 6');
          A = S.conjunto(v.A, 24, 'El succés A');
          A.forEach(function (x) {
            if (E.indexOf(x) < 0)
              throw Error('El resultat ' + x + ' del succés A no està en E = ' + setTxt(E, E) +
                          '. Un succés només pot contenir resultats de l\'espai mostral.');
          });
          A = ordena(A, E);
          fav = A.length; pos = E.length;
        } else {
          pos = entero(v.pos, 1, 100000, 'El nombre de casos possibles |E|');
          fav = entero(v.fav, 0, 100000, 'El nombre de casos favorables |A|');
          if (fav > pos)
            throw Error('No pot haver-hi més casos favorables (' + fav + ') que possibles (' + pos + '): ' +
                        'A sempre està dins d\'E, així que la probabilitat mai passa de 1.');
        }
        var p = frac(fav, pos);

        var cabecera = v.reg
          ? bien('<b>Pas 1 superat.</b> L\'experiment és regular: les seves ' + pos + ' successos elementals són ' +
                 'equiprobables, cadascun amb probabilitat ' + K(fracTex(frac(1, pos))) + '. ' +
                 'Ara sí que es pot comptar.')
          : mal('<b>Pas 1 fallit.</b> Si l\'experiment no és regular, la regla de Laplace <b>no s\'aplica</b>: ' +
                'el nombre que apareix a sota estaria malament. Els successos elementals tindrien «grandàries» diferents i ' +
                'la fracció de casos deixaria de mesurar la probabilitat.');

        var guion = pasos([
          '<b>Comprovar que l\'experiment és regular.</b> ' +
            (v.reg ? 'Fet: hi ha simetria i tots els resultats pesen igual.'
                   : 'No es compleix, i per tant caldria buscar una altra via (freqüències relatives o un espai més fi).'),
          '<b>Comptar.</b> Casos possibles ' + K('|E| = ' + pos) + ' i casos favorables ' + K('|A| = ' + fav) +
            (lista_ ? ', llegint directament els conjunts ' + K('E = ' + setTex(E, E)) + ' i ' +
                      K('A = ' + setTex(A, E)) + '.' : ', tal com els has comptat.'),
          '<b>Aplica la fórmula</b> i dona el resultat en les tres escales: ' +
            KD('P(A) = \\dfrac{|A|}{|E|} = \\dfrac{' + fav + '}{' + pos + '} = ' + fracFull(p))
        ]);

        var fig = figFraccion(fav, pos,
          'Cada casella és un succés elemental. La probabilitat és la <b>fracció de l\'espai mostral</b> ' +
          'que ocupa el succés: ' + K(fracTex(p)) + '.');

        var complementario = fResta(frac(1, 1), p);
        var tab = tabla(['Concepte', 'Símbol', 'Valor'], [
          ['Casos possibles', K('|E| = n(E)'), String(pos)],
          ['Casos favorables', K('|A| = n(A)'), String(fav)],
          { celdas: ['Probabilitat de A', K('P(A)'), K(fracTex(p) + ' = ' + kf(fVal(p), 4) + ' = ' + kf(100 * fVal(p), 2) + '\\,\\%')], clase: 'ap-hi' },
          ['Casos no favorables', K('|\\overline{A}|'), String(pos - fav)],
          ['Probabilitat del contrari', K('P(\\overline{A})'), K(fracTex(complementario))]
        ]);

        return cabecera + fig + tab +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(A), la fracció de E que ocupa el succés') +
          '<div class="mx-info"><b>El guió de tres passos.</b>' + guion + '</div>' +
          (lista_ && A.length === 0
            ? nota('Has escrit el succés <b>impossible</b> ' + K('A = \\varnothing') + ' i per això ' +
                   K('P(A) = 0') + '. És l\'extrem inferior de l\'escala.')
            : '') +
          (lista_ && A.length === E.length
            ? nota('Has escrit el succés <b>segur</b> ' + K('A = E') + ' i per això ' + K('P(A) = 1') + '. ' +
                   'És l\'extrem superior de l\'escala.')
            : '') +
          nota('<b>La imatge mental correcta.</b> La probabilitat mesura quina fracció de l\'espai mostral ocupa el ' +
               'succés. Si els successos elementals no tenen tots la mateixa «mida», la fracció deixa de tenir ' +
               'sentit: per això el Pas 1 no és un formalisme, és la condició que dona validesa a tota la resta.') +
          aviso('<b>L\'error més freqüent.</b> Saltar-se el Pas 1. Abans d\'escriure la fracció, ' +
                'pregunta\'t sempre: hi ha una simetria física que garanteixi que tots els resultats són ' +
                'igual de probables?');
      });
  };

  /* ==================================================================
     3) urnaTresColores — urna de tres colores (4.6.2.1 y 4.6.2.2)
     ================================================================== */
  R.urnaTresColores = function (node) {
    shell(node,
      'Urna de tres colors',
      'Canvia el nombre de boles de cada color amb els controls lliscants i tria de quin color vols calcular la ' +
      'probabilitat. L\'applet compta les boles, aplica Laplace i comprova que les tres probabilitats sumen 1. ' +
      'Els dos escenaris del document són <code>3 vermelles, 5 blaves, 1 verda</code> i ' +
      '<code>2 vermelles, 5 blaves, 3 verdes</code>.',
      [
        { id: 'r', label: 'Boles vermelles', type: 'range', min: 0, max: 12, step: 1, value: 3 },
        { id: 'a', label: 'Boles blaves', type: 'range', min: 0, max: 12, step: 1, value: 5 },
        { id: 've', label: 'Boles verdes', type: 'range', min: 0, max: 12, step: 1, value: 1 },
        { id: 'col', label: 'Color favorable', type: 'select', value: 'r', options: [
          { value: 'r', label: 'Vermella' },
          { value: 'a', label: 'Blava' },
          { value: 've', label: 'Verda' },
          { value: 'nr', label: 'No vermella (succés contrari)' }
        ] },
        { type: 'presets', list: [
          { label: '3 vermelles, 5 blaves, 1 verda: P(vermella)',
            apply: function (c) { c.r.value = 3; c.a.value = 5; c.ve.value = 1; c.col.value = 'r'; } },
          { label: '2 vermelles, 5 blaves, 3 verdes: P(verda)',
            apply: function (c) { c.r.value = 2; c.a.value = 5; c.ve.value = 3; c.col.value = 've'; } },
          { label: 'Urna equilibrada 4-4-4',
            apply: function (c) { c.r.value = 4; c.a.value = 4; c.ve.value = 4; c.col.value = 'r'; } },
          { label: 'Només blaves: succés segur',
            apply: function (c) { c.r.value = 0; c.a.value = 7; c.ve.value = 0; c.col.value = 'a'; } },
          { label: 'Sense verdes: succés impossible',
            apply: function (c) { c.r.value = 4; c.a.value = 6; c.ve.value = 0; c.col.value = 've'; } },
          { label: 'P(no vermella) amb 3-5-1',
            apply: function (c) { c.r.value = 3; c.a.value = 5; c.ve.value = 1; c.col.value = 'nr'; } }
        ] }
      ],
      function (v) {
        var r = entero(v.r, 0, 12, 'El nombre de boles vermelles');
        var a = entero(v.a, 0, 12, 'El nombre de boles blaves');
        var ve = entero(v.ve, 0, 12, 'El nombre de boles verdes');
        var tot = r + a + ve;
        if (tot < 1) throw Error('L\'urna està buida: posa almenys una bola per poder extreure.');

        var pR = frac(r, tot), pA = frac(a, tot), pV = frac(ve, tot);
        var elegido = { r: { p: pR, n: r, lab: 'vermella', tex: 'R' },
                        a: { p: pA, n: a, lab: 'blava', tex: 'A' },
                        've': { p: pV, n: ve, lab: 'verda', tex: 'V' },
                        nr: { p: fResta(frac(1, 1), pR), n: tot - r, lab: 'no vermella', tex: '\\overline{R}' } }[v.col];

        var fig = pictograma({
          grupos: [
            { lab: 'Vermelles', n: r, color: COL.rojo },
            { lab: 'Blaves', n: a, color: COL.azul },
            { lab: 'Verdes', n: ve, color: COL.verde }
          ],
          cols: tot <= 12 ? Math.max(1, tot) : 12,
          cap: 'Les ' + tot + ' boles de l\'urna. Totes tenen la mateixa probabilitat de ser extretes: ' +
               'l\'experiment és <b>regular</b>, i per això val Laplace.',
          label: 'Boles de l\'urna per colors'
        });

        var tab = tabla(['Color', 'Casos favorables', 'Probabilitat', 'Decimal', 'Percentatge'], [
          { celdas: ['Vermella', String(r), K(fracTex(pR)), K(kf(fVal(pR), 4)), pct(fVal(pR), 1)], clase: v.col === 'r' ? 'ap-hi' : '' },
          { celdas: ['Blava', String(a), K(fracTex(pA)), K(kf(fVal(pA), 4)), pct(fVal(pA), 1)], clase: v.col === 'a' ? 'ap-hi' : '' },
          { celdas: ['Verda', String(ve), K(fracTex(pV)), K(kf(fVal(pV), 4)), pct(fVal(pV), 1)], clase: v.col === 've' ? 'ap-hi' : '' },
          { celdas: ['<b>Total</b>', '<b>' + tot + '</b>', '<b>' + K(fracTex(fSuma(fSuma(pR, pA), pV))) + '</b>', '<b>1</b>', '<b>100 %</b>'], clase: 'ap-tot' }
        ]);

        var guion = pasos([
          'L\'experiment és regular: s\'extreu sense mirar, així que les ' + tot + ' boles són equiprobables.',
          'Casos possibles ' + K('|E| = ' + r + ' + ' + a + ' + ' + ve + ' = ' + tot) +
            ' i casos favorables al color triat ' + K('|A| = ' + elegido.n) + '.',
          'Regla de Laplace: ' + KD('P(\\text{' + elegido.lab + '}) = \\dfrac{' + elegido.n + '}{' + tot + '} = ' + fracFull(elegido.p))
        ]);

        var extremo = '';
        if (elegido.n === 0)
          extremo = nota('No hi ha cap bola d\'aquest color: el succés és <b>impossible</b> i ' + K('P = 0') + '.');
        else if (elegido.n === tot)
          extremo = nota('Totes les boles són d\'aquest color: el succés és <b>segur</b> i ' + K('P = 1') + '.');

        return fig + tab +
          resultado(fracTxt(elegido.p) + ' = ' + nc(fVal(elegido.p), 4), 'P(' + elegido.lab + ')') +
          '<div class="mx-info"><b>Resolució pas a pas.</b>' + guion + '</div>' +
          extremo +
          bien('<b>Control d\'errors.</b> Les probabilitats dels tres colors són successos incompatibles que ' +
               'cobreixen tota l\'urna, així que la seva suma ha de donar 1: ' +
               K(fracTex(pR) + ' + ' + fracTex(pA) + ' + ' + fracTex(pV) + ' = ' + fracTex(fSuma(fSuma(pR, pA), pV))) +
               '. Si no donés 1, hi hauria un error de recompte.') +
          nota('<b>Via del contrari.</b> Per a «no vermella» no cal sumar les blaves i les verdes: ' +
               K('P(\\overline{R}) = 1 - P(R) = 1 - ' + fracTex(pR) + ' = ' + fracTex(fResta(frac(1, 1), pR))) +
               '. És el mateix nombre, però amb una resta en lloc de dos recomptes.') +
          aviso('<b>Compte amb l\'espai mostral.</b> Aquí ' + K('E') + ' són les <b>boles</b> (' + tot + ' resultats ' +
                'equiprobables), no els colors. Si prenguessis ' + K('E = \\{\\text{vermella}, \\text{blava}, \\text{verda}\\}') +
                ' i diguessis 1/3 per a cada color, estaries cometent un error greu, perquè aquests tres resultats ' +
                'no són equiprobables.');
      });
  };

  /* ==================================================================
     4) barajaLaplace — baraja española de 40 cartas (4.6.2.3)
     ================================================================== */
  var PALOS = ['oros', 'copas', 'espadas', 'bastos'];
  var VALORES = ['as', '2', '3', '4', '5', '6', '7', 'sota', 'caballo', 'rey'];
  var FIGURAS = ['sota', 'caballo', 'rey'];
  /* Nombres visibles y alias de entrada en este idioma */
  var NOM_CARTA = {oros:'ors',copas:'copes',espadas:'espases',bastos:'bastons',as:'as',sota:'sota',caballo:'cavall',rey:'rei'};
  var ALIAS_CARTA = {ors:'oros',or:'oros',copes:'copas',copa:'copas',espases:'espadas',espasa:'espadas',bastons:'bastos','bastó':'bastos',tots:'todos',totes:'todas',figures:'figura',asos:'ases',nombre:'numero','número':'numero',nombres:'numero','números':'numero',cavall:'caballo',cavalls:'caballo',rei:'rey',reis:'rey'};
  function nomCarta(x) { return NOM_CARTA[x] || x; }
  function aCanonico(x) { return Object.prototype.hasOwnProperty.call(ALIAS_CARTA, x) ? ALIAS_CARTA[x] : x; }

  function baraja40() {
    var cartas = [];
    VALORES.forEach(function (val) {
      PALOS.forEach(function (pl) { cartas.push({ v: val, p: pl, id: nomCarta(val) + (/^[aeiou]/.test(nomCarta(pl)) ? " d'" : ' de ') + nomCarta(pl) }); });
    });
    return cartas;
  }
  /* Lee una lista de palos: «oros, copas» o «todos» */
  function leePalos(t) {
    var s = String(t == null ? '' : t).trim().toLowerCase();
    s = aCanonico(s);
    if (!s || s === 'todos' || s === 'todas' || s === 'cualquiera') return PALOS.slice();
    var L = lista(s, 4, 'La llista de pals').map(aCanonico);
    return L.map(function (x) {
      var y = x.replace(/s$/, '');
      var enc = null;
      PALOS.forEach(function (pl) { if (pl === x || pl.replace(/s$/, '') === y) enc = pl; });
      if (!enc) throw Error('No conec el pal «' + x + '». Els pals de la baralla espanyola són: ' +
                            'ors, copes, espases i bastos. Escriu per exemple: ors, copes');
      return enc;
    });
  }
  /* Lee una lista de tipos de carta: «figura», «as», «rey», «1, 2, 3», «todos» */
  function leeTipos(t) {
    var s = String(t == null ? '' : t).trim().toLowerCase();
    s = aCanonico(s);
    if (!s || s === 'todos' || s === 'todas' || s === 'cualquiera') return VALORES.slice();
    var L = lista(s, 10, 'La llista de tipus de carta').map(aCanonico);
    var out = [];
    L.forEach(function (x) {
      if (x === 'figura' || x === 'figuras') { out = U(out, FIGURAS); return; }
      if (x === 'as' || x === 'ases' || x === '1') { out = U(out, ['as']); return; }
      if (x === 'numero' || x === 'número' || x === 'numeros' || x === 'números') {
        out = U(out, ['as', '2', '3', '4', '5', '6', '7']); return;
      }
      var enc = null;
      VALORES.forEach(function (val) { if (val === x || val.replace(/s$/, '') === x.replace(/s$/, '')) enc = val; });
      if (!enc) throw Error('No conec el tipus de carta «' + x + '». Pots escriure: as, 2, 3, 4, 5, 6, 7, ' +
                            'sota, cavall, rei, figura, numero o tots. Exemple: figura');
      out = U(out, [enc]);
    });
    return out;
  }

  R.barajaLaplace = function (node) {
    shell(node,
      'Baralla espanyola de 40 cartes',
      'S\'extreu una carta a l\'atzar d\'una baralla espanyola de 40 cartes: 10 valors (as, 2, 3, 4, 5, 6, 7, sota, ' +
      'cavall i rei) per cadascun dels quatre pals (ors, copes, espases i bastos). ' +
      'Escriu els pals que t\'interessen separats per comes, per exemple <code>ors, copes</code> o ' +
      '<code>tots</code>; i els tipus de carta, per exemple <code>figura</code>, <code>as</code>, ' +
      '<code>rei</code> o <code>2, 3, 4</code>. Amb el desplegable tria si vols la <b>intersecció</b> ' +
      '(«figura <b>de</b> bastos») o la <b>unió</b> («figura <b>o</b> copes»).',
      [
        { id: 'palos', label: 'Palos', type: 'text', value: 'espases', placeholder: 'ors, copes   ·   tots' },
        { id: 'tipos', label: 'Tipus de carta', type: 'text', value: 'tots', placeholder: 'figura   ·   as   ·   2, 3, 4   ·   tots' },
        { id: 'op', label: 'Com es combinen', type: 'select', value: 'y', options: [
          { value: 'y', label: 'Intersecció: del pal I del tipus (A ∩ B)' },
          { value: 'o', label: 'Unió: del pal O del tipus (A ∪ B)' }
        ] },
        { type: 'presets', list: [
          { label: 'Una espasa', apply: function (c) { c.palos.value = 'espases'; c.tipos.value = 'tots'; c.op.value = 'y'; } },
          { label: 'Una figura', apply: function (c) { c.palos.value = 'tots'; c.tipos.value = 'figura'; c.op.value = 'y'; } },
          { label: 'Una figura de bastos', apply: function (c) { c.palos.value = 'bastons'; c.tipos.value = 'figura'; c.op.value = 'y'; } },
          { label: 'L\'as d\'ors o l\'as de copes', apply: function (c) { c.palos.value = 'ors, copes'; c.tipos.value = 'as'; c.op.value = 'y'; } },
          { label: 'El rei d\'espases', apply: function (c) { c.palos.value = 'espases'; c.tipos.value = 'rei'; c.op.value = 'y'; } },
          { label: 'Una figura o una copa', apply: function (c) { c.palos.value = 'copes'; c.tipos.value = 'figura'; c.op.value = 'o'; } }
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

        var descr = (palos.length === 4 ? 'qualsevol pal' : palos.map(nomCarta).join(' o ')) +
          (v.op === 'y' ? ' i ' : ' o ') +
          (tipos.length === 10 ? 'qualsevol valor' : tipos.map(nomCarta).join(' o '));

        var recuento = v.op === 'y'
          ? K('|A \\cap B| = ' + nInt) + ', perquè hi ha ' + palos.length + ' pal(s) triat(s) i ' +
            tipos.length + ' valor(és) triat(s), i cada combinació existeix una sola vegada en la baralla: ' +
            K(palos.length + ' \\cdot ' + tipos.length + ' = ' + nInt)
          : KD('|A \\cup B| = |A| + |B| - |A \\cap B| = ' + nPalo + ' + ' + nTipo + ' - ' + nInt + ' = ' + favs.length);

        var tabDoc = tabla(['Succés', 'Casos favorables', 'Probabilitat'], [
          ['Una espasa', '10', K(fracTex(frac(10, 40)) + ' = ' + kf(0.25, 4))],
          ['Una figura', '12', K(fracTex(frac(12, 40)) + ' = ' + kf(0.3, 4))],
          ['Un as', '4', K(fracTex(frac(4, 40)) + ' = ' + kf(0.1, 4))],
          ['Una figura de bastos', '3', K(fracTex(frac(3, 40)) + ' = ' + kf(0.075, 4))],
          ['L\'as d\'ors o l\'as de copes', '2', K(fracTex(frac(2, 40)) + ' = ' + kf(0.05, 4))],
          ['El rei d\'espases', '1', K(fracTex(frac(1, 40)) + ' = ' + kf(0.025, 4))],
          ['Una figura o una copa', '19', K(fracTex(frac(19, 40)) + ' = ' + kf(0.475, 4))]
        ]);

        var fig = figFraccion(favs.length, 40,
          'Les 40 cartes de la baralla. En color, les ' + favs.length + ' favorables al succés «' + esc(descr) + '».');

        return fig +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(' + descr + ')') +
          kvs([['Casos possibles', '40'], ['Del pal triat', String(nPalo)],
               ['Del tipus triat', String(nTipo)], ['De les dues coses', String(nInt)],
               ['Casos favorables', String(favs.length)]]) +
          (favs.length <= 20
            ? '<div class="mx-info"><b>Cartes favorables.</b>' +
              fichas(favs.map(function (c) { return c.id; }), 'ap-in') + '</div>'
            : '') +
          '<div class="mx-info"><b>Recompte.</b> ' + recuento + '</div>' +
          '<div class="mx-info"><b>Regla de Laplace.</b>' +
          KD('P = \\dfrac{' + favs.length + '}{40} = ' + fracFull(p)) + '</div>' +
          tabDoc +
          nota('<b>Observa la progressió de la taula.</b> A mesura que el succés és més específic el numerador ' +
               'baixa i la probabilitat s\'enfonsa: de «una espasa» (10 casos) a «una figura de bastos» (3 casos) i ' +
               'd\'aquí a «el rei d\'espases» (1 cas). Aquest és el sentit intuïtiu que <b>concretar costa</b>.') +
          aviso('<b>«De» no és «o».</b> «Una figura <b>de</b> copes» són 3 cartes (intersecció) i «una figura ' +
                '<b>o</b> una copa» són 19 (unió). Canvia el desplegable i compara: una sola paraula del ' +
                'enunciat multiplica per sis el resultat.');
      });
  };

  /* ==================================================================
     5) ambiguedad — la ambigüedad del enunciado (4.6.2.4)
     ================================================================== */
  R.ambiguedad = function (node) {
    shell(node,
      'L\'ambigüitat de l\'enunciat',
      '«Calcula la probabilitat que en llançar un dau s\'obtingui un número <b>entre 2 i 5</b>». ' +
      'Inclou el 2 i el 5? Aquí el parany és de l\'idioma, no de les matemàtiques. ' +
      'Tria els dos extrems i el nombre de cares del dau, i compara les dues lectures possibles. ' +
      'Exemple literal d\'entrada: extrems <code>2</code> i <code>5</code> amb un dau de <code>6</code> cares.',
      [
        { id: 'a', label: 'Extrem inferior', type: 'number', value: 2, min: 1, max: 20 },
        { id: 'b', label: 'Extrem superior', type: 'number', value: 5, min: 1, max: 20 },
        { id: 'caras', label: 'Cares del dau', type: 'range', min: 4, max: 20, step: 1, value: 6 },
        { id: 'ver', label: 'Lectura que defenses', type: 'select', value: 'inc', options: [
          { value: 'inc', label: 'Inclusiva: els extrems compten' },
          { value: 'exc', label: 'Exclusiva: els extrems no compten' }
        ] },
        { type: 'presets', list: [
          { label: 'Entre 2 i 5 amb un dau de 6',
            apply: function (c) { c.a.value = 2; c.b.value = 5; c.caras.value = 6; c.ver.value = 'inc'; } },
          { label: 'Entre 3 i 4: el cas extrem',
            apply: function (c) { c.a.value = 3; c.b.value = 4; c.caras.value = 6; c.ver.value = 'exc'; } },
          { label: 'Entre 1 i 6: succés segur (o gairebé)',
            apply: function (c) { c.a.value = 1; c.b.value = 6; c.caras.value = 6; c.ver.value = 'inc'; } },
          { label: 'Entre 2 i 5 amb un dau de 10 cares',
            apply: function (c) { c.a.value = 2; c.b.value = 5; c.caras.value = 10; c.ver.value = 'inc'; } },
          { label: 'Entre 4 i 9 amb un dau de 12 cares',
            apply: function (c) { c.a.value = 4; c.b.value = 9; c.caras.value = 12; c.ver.value = 'exc'; } }
        ] }
      ],
      function (v) {
        var caras = entero(v.caras, 4, 20, 'El nombre de cares');
        var a = entero(v.a, 1, caras, 'L\'extrem inferior');
        var b = entero(v.b, 1, caras, 'L\'extrem superior');
        if (a > b)
          throw Error('L\'extrem inferior (' + a + ') és major que el superior (' + b + '). ' +
                      'Escriu-los en ordre: primer el petit, per exemple 2 i després 5.');

        var E = [], i;
        for (i = 1; i <= caras; i++) E.push(String(i));
        var inc = [], exc = [];
        for (i = a; i <= b; i++) inc.push(String(i));
        for (i = a + 1; i <= b - 1; i++) exc.push(String(i));
        var pInc = frac(inc.length, caras), pExc = frac(exc.length, caras);
        var elegida = v.ver === 'inc' ? { A: inc, p: pInc } : { A: exc, p: pExc };

        var fig = figFraccion(elegida.A.length, caras,
          'Lectura ' + (v.ver === 'inc' ? '<b>inclusiva</b>' : '<b>exclusiva</b>') + ': el succés ocupa ' +
          elegida.A.length + ' de les ' + caras + ' caselles.');

        var comparativa = '<div class="ap-grid2">' +
          tarjeta('Lectura inclusiva', 
            '<div>' + K('A = ' + setTex(inc, E)) + '</div>' +
            resultado(fracTxt(pInc) + ' = ' + nc(fVal(pInc), 3), 'P(A) amb els extrems dins'),
            v.ver === 'inc' ? 'ap-card-ok' : '') +
          tarjeta('Lectura exclusiva',
            '<div>' + K('A = ' + setTex(exc, E)) + '</div>' +
            resultado(fracTxt(pExc) + ' = ' + nc(fVal(pExc), 3), 'P(A) amb els extrems fora'),
            v.ver === 'exc' ? 'ap-card-ok' : '') +
          '</div>';

        var difer = fResta(pInc, pExc);

        return fig + comparativa +
          tabla(['Lectura', 'Succés com a conjunt', 'Casos favorables', 'Probabilitat'], [
            { celdas: ['Inclusiva', K(setTex(inc, E)), String(inc.length), K(fracTex(pInc) + ' \\approx ' + kf(fVal(pInc), 3))],
              clase: v.ver === 'inc' ? 'ap-hi' : '' },
            { celdas: ['Exclusiva', K(setTex(exc, E)), String(exc.length), K(fracTex(pExc) + ' \\approx ' + kf(fVal(pExc), 3))],
              clase: v.ver === 'exc' ? 'ap-hi' : '' }
          ]) +
          '<div class="mx-info"><b>La diferència entre les dues lectures</b> és exactament la probabilitat dels ' +
          'dos extrems: ' + K('P_{inc} - P_{exc} = ' + fracTex(difer)) + '. Amb un dau de ' + caras +
          ' cares cada extrem aporta ' + K(fracTex(frac(1, caras))) + '.</div>' +
          (exc.length === 0
            ? aviso('En la lectura exclusiva no queda <b>cap</b> resultat: el succés seria impossible ' +
                    K('\\varnothing') + ' i ' + K('P = 0') + '. Que dues lectures de la mateixa frase donin 0 i un ' +
                    'valor positiu és la millor prova que l\'enunciat està mal redactat.')
            : '') +
          nota('<b>La convenció habitual</b> en matemàtiques és la <b>inclusiva</b>: «entre 2 i 5» s\'entén ' +
               'com ' + K('2 \\le x \\le 5') + '. Però l\'important és la lliçó de mètode.') +
          '<div class="mx-info"><b>Lliçó de mètode.</b>' +
          pasos([
            'Abans de calcular res, <b>escriu el succés com a conjunt</b>: ' + K('A = \\{\\ldots\\}') + '.',
            'Si en escriure-ho dubtes entre dos conjunts, l\'enunciat és <b>ambigu</b>.',
            'En aquest cas, digues-ho per escrit, tria una lectura raonada i resol amb ella. ' +
              'Un examen ben corregit valora que detectis l\'ambigüitat.'
          ]) + '</div>' +
          aviso('Altres expressions igual de traïdores: «més de 3» (inclou el 3?), «fins a 4», ' +
                '«com a màxim 4», «almenys 4». Totes elles cal traduir-les a un conjunt abans de comptar.');
      });
  };

  /* ==================================================================
     6) quiniela — los 14 de la quiniela (4.6.3.1)
     ================================================================== */
  R.quiniela = function (node) {
    shell(node,
      'Els 14 de la travessa',
      'En cada partit es marca <b>1</b> (guanya el local), <b>X</b> (empat) o <b>2</b> (guanya el visitant). ' +
      'Omplint a l\'atzar hi ha ' + K('VR_{3,14} = 3^{14}') + ' travesses diferents. ' +
      'Tria el nombre de partits i quants encerts exigeixs: amb <code>14</code> partits i <code>14</code> ' +
      'encerts obtens el ple; amb <code>14</code> partits i <code>13</code> encerts, els casos en què ' +
      'falles exactament un partit. Suposa que els tres signes són equiprobables.',
      [
        { id: 'n', label: 'Nombre de partits', type: 'range', min: 1, max: 14, step: 1, value: 14 },
        { id: 'k', label: 'Encerts exigits (exactament)', type: 'range', min: 0, max: 14, step: 1, value: 14 },
        { id: 'modo', label: 'Posició de les fallades', type: 'select', value: 'libre', options: [
          { value: 'libre', label: 'Falles on sigui: compten totes les posicions' },
          { value: 'fijo', label: 'Falles justament els últims partits' }
        ] },
        { id: 'sig', label: 'Signes per partit', type: 'select', value: '3', options: [
          { value: '3', label: '3 signes: 1, X, 2' },
          { value: '2', label: '2 signes: només 1 o 2 (sense empats)' }
        ] },
        { type: 'presets', list: [
          { label: 'Ple al 14',
            title: '1 cas favorable entre 3^14', apply: function (c) { c.n.value = 14; c.k.value = 14; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'Encertar els 13 primers i fallar l\'últim',
            title: 'Només 2 columnes favorables: l\'últim partit admet els dos signes equivocats',
            apply: function (c) { c.n.value = 14; c.k.value = 13; c.sig.value = '3'; c.modo.value = 'fijo'; } },
          { label: 'Exactament 13 encerts, falles on falles',
            apply: function (c) { c.n.value = 14; c.k.value = 13; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'Exactament 12 encerts',
            apply: function (c) { c.n.value = 14; c.k.value = 12; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'Travessa de 3 partits: ple',
            apply: function (c) { c.n.value = 3; c.k.value = 3; c.sig.value = '3'; c.modo.value = 'libre'; } },
          { label: 'Sense empats: 14 encerts amb 2 signes',
            apply: function (c) { c.n.value = 14; c.k.value = 14; c.sig.value = '2'; c.modo.value = 'libre'; } }
        ] }
      ],
      function (v) {
        var n = entero(v.n, 1, 14, 'El nombre de partits');
        var k = entero(v.k, 0, 14, 'El nombre d\'encerts exigits');
        var s = entero(v.sig, 2, 3, 'El nombre de signes');
        if (k > n)
          throw Error('No es pot exigir ' + k + ' encerts en ' + n + ' partits. ' +
                      'Baixa els encerts o puja el nombre de partits.');

        var pos = VR(s, n);                                  /* s^n con BigInt */
        var fallos = n - k;
        var fijo = v.modo === 'fijo';
        var combi = fijo ? BigInt(1) : C(n, k);        /* posiciones de los fallos */
        var fav = combi * (BigInt(s - 1) ** BigInt(fallos));
        var p = frac(Number(fav), Number(pos));
        var unoEntre = Number(pos) / Number(fav);

        var razon;
        if (fallos === 0) {
          razon = 'Només hi ha <b>una</b> columna amb tots els signes correctes: ' + K('|A| = 1') + '.';
        } else if (fijo) {
          razon = 'Els partits fallats són <b>fixos</b> (' +
            (fallos === 1 ? 'és l\'últim' : 'són els ' + fallos + ' últims') + '), així que no hi ha ' +
            'res a triar: només compten els signes equivocats que pots posar en ells, ' +
            K('' + (s - 1) + '^{' + fallos + '} = ' + bigTxt(fav)) + ' columnes favorables.';
        } else {
          razon = 'Cal triar <b>què</b> ' + k + ' partits encertes, ' + K('C_{' + n + ',' + k + '} = ' + bigTxt(C(n, k))) +
            ' maneres, i en cadascun dels ' + fallos + ' partits fallats pots posar qualsevol dels ' +
            (s - 1) + ' signes equivocats, ' + K('' + (s - 1) + '^{' + fallos + '} = ' + bigTxt(BigInt(s - 1) ** BigInt(fallos))) +
            ' maneres. En total ' + K('|A| = ' + bigTxt(C(n, k)) + ' \\cdot ' + bigTxt(BigInt(s - 1) ** BigInt(fallos)) + ' = ' + bigTxt(fav)) + '.';
        }

        var tabAciertos = [];
        var j;
        for (j = n; j >= Math.max(0, n - 4); j--) {
          var fj = C(n, j) * (BigInt(s - 1) ** BigInt(n - j));
          tabAciertos.push({
            celdas: [String(j) + ' encerts', bigTxt(fj),
                     K('\\dfrac{' + bigTxt(fj) + '}{' + bigTxt(pos) + '}'),
                     fija(Number(fj) / Number(pos), 8)],
            clase: j === k ? 'ap-hi' : ''
          });
        }

        return '<div class="mx-info"><b>Pas 1: és regular?</b> Sí, si suposem que en cada partit els ' + s +
          ' signes són equiprobables i que emplenes a l\'atzar. Llavors les ' + bigTxt(pos) +
          ' columnes possibles són equiprobables.</div>' +
          '<div class="mx-info"><b>Pas 2: comptar.</b> Casos possibles: cada partit admet ' + s +
          ' signes i hi ha ' + n + ' partits, amb repetició i amb ordre, així que ' +
          KD('|E| = VR_{' + s + ',' + n + '} = ' + s + '^{' + n + '} = ' + bigTxt(pos)) +
          'Casos favorables: ' + razon + '</div>' +
          '<div class="mx-info"><b>Pas 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + bigTxt(fav) + '}{' + bigTxt(pos) + '} \\approx ' + fijaTex(fVal(p), 8)) + '</div>' +
          resultado(fija(fVal(p), 8), 'P(exactament ' + k + ' encerts en ' + n + ' partits)') +
          resultado('1 entre ' + nc(unoEntre, 0), 'Una altra manera de dir el mateix') +
          tabla(['Encerts exigits', 'Casos favorables', 'Probabilitat', 'Valor aproximat'], tabAciertos) +
          nota('La taula compta sempre els errors <b>en qualsevol posició</b>. Compara les seves 28 columnes de ' +
               '«13 encerts» amb les 2 que surten si exigeixes encertar els 13 primers i fallar just l\'últim: ' +
               'la diferència són les ' + K('C_{14,13} = 14') + ' maneres de triar el partit fallat.') +
          figFraccion(Number(fav), Number(pos),
            'Amb ' + bigTxt(pos) + ' columnes possibles, la barra de les favorables és tan fina que no es veu: ' +
            'aquesta és l\'escala real del joc.') +
          nota('<b>Traducció a la vida real.</b> Omplint una travessa a l\'atzar cada setmana, el ple al 14 ' +
               'tocaria de mitjana una vegada cada ' + nc(4782969 / 52, 0) + ' anys. Les apostes premiades de veritat ' +
               'no surten de l\'atzar pur, sinó de saber de futbol: per això la hipòtesi d\'equiprobabilitat dels ' +
               'tres signes és <b>falsa</b> en un partit real entre un gran i un acabat d\'ascendir.') +
          aviso('<b>El dau de travesses no és la travessa.</b> Si en lloc de tres signes s\'usa un dau ' +
                'amb tres cares marcades «1», dues «X» i una «2», els signes ja no serien equiprobables i ' +
                'no podries usar ' + K('3^{14}') + '. Ho veuràs en l\'applet del dau asimètric.') +
          '<div class="mx-info"><b>Combinatòria emprada.</b>' +
          kvs([['Variacions amb repetició', K('VR_{' + s + ',' + n + '} = ' + s + '^{' + n + '} = ' + bigTxt(pos))],
               ['Combinacions', K('C_{' + n + ',' + k + '} = ' + bigTxt(C(n, k))) +
                 (fijo ? ' (no s\'usen: les posicions estan fixades)' : '')],
               ['Casos favorables', bigTxt(fav)]]) + '</div>';
      });
  };

  /* ==================================================================
     7) primitiva — Lotería Primitiva (4.6.3.2)
     ================================================================== */
  R.primitiva = function (node) {
    shell(node,
      'Loteria Primitiva',
      'En la Primitiva es trien 6 nombres diferents d\'entre 49, sense importar l\'ordre. El nombre d\'apostes ' +
      'possibles és ' + K('C_{49,6}') + '. Canvia el nombre de boles del bombo i els encerts que vols ' +
      'calcular: amb <code>49</code> boles i <code>6</code> encerts surt la probabilitat del ple. ' +
      'L\'applet compara el resultat amb riscos quotidians.',
      [
        { id: 'N', label: 'Boles del bombo', type: 'range', min: 10, max: 60, step: 1, value: 49 },
        { id: 'e', label: 'Nombres que es trien', type: 'range', min: 2, max: 8, step: 1, value: 6 },
        { id: 'a', label: 'Encerts que vols', type: 'range', min: 0, max: 8, step: 1, value: 6 },
        { type: 'presets', list: [
          { label: 'Primitiva 6/49: ple',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 6; } },
          { label: 'Primitiva 6/49: 5 encerts',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 5; } },
          { label: 'Primitiva 6/49: 4 encerts',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 4; } },
          { label: 'Primitiva 6/49: 3 encerts',
            apply: function (c) { c.N.value = 49; c.e.value = 6; c.a.value = 3; } },
          { label: 'Bombo petit 6/20: ple',
            apply: function (c) { c.N.value = 20; c.e.value = 6; c.a.value = 6; } },
          { label: 'Sorteig 5/45: ple',
            apply: function (c) { c.N.value = 45; c.e.value = 5; c.a.value = 5; } }
        ] }
      ],
      function (v) {
        var N = entero(v.N, 10, 60, 'El nombre de boles');
        var e = entero(v.e, 2, 8, 'La quantitat de nombres que es trien');
        var a = entero(v.a, 0, 8, 'La quantitat d\'encerts');
        if (e > N) throw Error('No podeu triar ' + e + ' números d\'un bombo de ' + N + ' boles.');
        if (a > e) throw Error('No es pot encertar ' + a + ' números si només tries ' + e + '. Baixa els encerts.');
        if (e - a > N - e)
          throw Error('Amb ' + N + ' boles i ' + e + ' triades no hi ha suficients números fallats possibles ' +
                      'per a encertar només ' + a + '. Puja els encerts.');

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
            celdas: [String(j) + ' encerts', bigTxt(fj), fija(Number(fj) / Number(pos), 9),
                     '1 entre ' + nc(Number(pos) / Number(fj), 0)],
            clase: j === a ? 'ap-hi' : ''
          });
        }

        var comparativa = barras({
          items: [
            { lab: 'Aquest premi', valor: fVal(p), txt: '1 entre ' + nc(unoEntre, 0), color: COL.azul },
            { lab: 'Ple 6/49', valor: 1 / 13983816, txt: '1 entre 13 983 816', color: COL.morado },
            { lab: 'Que et caigui un raig', valor: 1 / 15000, txt: '1 entre 15 000', color: COL.naranja }
          ],
          max: Math.max(fVal(p), 1 / 15000),
          cap: 'Comparació d\'escales. La probabilitat que a una persona li caigui un raig al llarg de la seva ' +
               'vida és de l\'ordre d\'1 entre 15 000: unes mil vegades major que el ple de la Primitiva.',
          label: 'Comparació de probabilitats molt petites'
        });

        return '<div class="mx-info"><b>Pas 1: és regular?</b> Sí: el bombo està construït perquè les ' + N +
          ' boles siguin físicament indistingibles, per tant totes les apostes són equiprobables.</div>' +
          '<div class="mx-info"><b>Pas 2: comptar.</b> L\'ordre de les boles no importa i no es repeteixen, així que ' +
          'els casos possibles són <b>combinacions</b>:' +
          KD('|E| = C_{' + N + ',' + e + '} = \\dfrac{' + N + '!}{' + e + '!\\,(' + N + '-' + e + ')!} = ' + bigTxt(pos)) +
          'Per a encertar exactament ' + a + ' números cal triar ' + a + ' dels ' + e + ' premiats i ' +
          (e - a) + ' dels ' + (N - e) + ' no premiats:' +
          KD('|A| = C_{' + e + ',' + a + '} \\cdot C_{' + (N - e) + ',' + (e - a) + '} = ' +
             bigTxt(C(e, a)) + ' \\cdot ' + bigTxt(C(N - e, e - a)) + ' = ' + bigTxt(fav)) + '</div>' +
          '<div class="mx-info"><b>Pas 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + bigTxt(fav) + '}{' + bigTxt(pos) + '} \\approx ' + fijaTex(fVal(p), 9)) + '</div>' +
          resultado(fija(fVal(p), 9), 'P(exactament ' + a + ' encerts)') +
          resultado('1 entre ' + nc(unoEntre, 0), 'Apostes necessàries de mitjana') +
          tabla(['Encerts', 'Casos favorables', 'Probabilitat', 'Freqüència'], filas) +
          comparativa +
          kvs([['Casos possibles', bigTxt(pos)],
               ['Casos favorables', bigTxt(fav)],
               ['Jugant una aposta a la setmana', nc(anios, 0) + ' anys de mitjana']]) +
          nota('<b>Com es llegeix un nombre tan petit.</b> Decideix ' + K('P \\approx ' + fijaTex(fVal(p), 9)) +
               ' no diu res a ningú. Dir «una vegada cada ' + nc(anios, 0) + ' anys jugant una aposta ' +
               'setmanal» sí. Traduir la probabilitat a una escala humana és part de la resposta.') +
          aviso('<b>Compte amb el «gairebé impossible».</b> Que la probabilitat sigui diminuta no significa que el ' +
                'succés no ocorri: cada setmana hi ha milions d\'apostes, i per això algú encerta de tant en ' +
                'tant. L\'improbable és que et toqui <b>a tu</b>.');
      });
  };

  /* ==================================================================
     8) dosEtapas — Laplace en dos etapas (4.6.3.3)
     ================================================================== */
  R.dosEtapas = function (node) {
    shell(node,
      'Laplace en dues etapes',
      'Una urna té boles numerades de l\'1 al <i>n</i>. S\'extreuen <b>dues</b> boles i amb elles es forma un ' +
      'número de dues xifres: la primera bola és la xifra de les desenes i la segona la de les unitats. ' +
      'El cas del document és <code>8</code> boles, <b>sense</b> devolució i condició ' +
      '<code>múltiple de 5</code>. Canvia la condició i el tipus d\'extracció i observa com canvien ' +
      K('|E|') + ' i ' + K('|A|') + '.',
      [
        { id: 'n', label: 'Boles numerades de l\'1 al n', type: 'range', min: 4, max: 9, step: 1, value: 8 },
        { id: 'dev', label: 'Tipus d\'extracció', type: 'select', value: 'sin', options: [
          { value: 'sin', label: 'Sense devolució: les xifres són diferents' },
          { value: 'con', label: 'Amb devolució: les xifres poden repetir-se' }
        ] },
        { id: 'cond', label: 'Condició sobre el nombre format', type: 'select', value: 'm5', options: [
          { value: 'm5', label: 'Múltiple de 5' },
          { value: 'm3', label: 'Múltiple de 3' },
          { value: 'par', label: 'Par' },
          { value: 'may', label: 'Major que 50' },
          { value: 'cap', label: 'Capicua (les dues xifres iguals)' }
        ] },
        { type: 'presets', list: [
          { label: '8 boles, sense devolució, múltiple de 5',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'm5'; } },
          { label: '8 boles, amb devolució, múltiple de 5',
            apply: function (c) { c.n.value = 8; c.dev.value = 'con'; c.cond.value = 'm5'; } },
          { label: '8 boles, sense devolució, parell',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'par'; } },
          { label: '8 boles, sense devolució, major que 50',
            apply: function (c) { c.n.value = 8; c.dev.value = 'sin'; c.cond.value = 'may'; } },
          { label: '6 boles, sense devolució, múltiple de 3',
            apply: function (c) { c.n.value = 6; c.dev.value = 'sin'; c.cond.value = 'm3'; } },
          { label: '9 boles, amb devolució, capicua',
            apply: function (c) { c.n.value = 9; c.dev.value = 'con'; c.cond.value = 'cap'; } }
        ] }
      ],
      function (v) {
        var n = entero(v.n, 4, 9, 'El nombre de boles');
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
          m5: 'múltiple de 5', m3: 'múltiple de 3', par: 'par',
          may: 'major que 50', cap: 'capicua'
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
          ? 'Un nombre és múltiple de 5 quan acaba en 0 o en 5. Com que no hi ha bola amb el 0, ' +
            'la <b>segona</b> bola ha de ser forçosament el 5. La primera pot ser qualsevol de les ' +
            'otras' + (con ? ' o el mateix 5' : '') + ': ' + fav + ' casos favorables.'
          : 'Es recorren els ' + pos + ' números possibles i es compten els que compleixen la condició: ' +
            fav + ' casos favorables.';

        var arb = arbol({
          lab: 'Extracció',
          hijos: [
            { lab: '2a bola favorable', p: frac(fav, pos), color: COL.azul,
              hojaTxt: 'número ' + nombreCond },
            { lab: 'resto', p: frac(pos - fav, pos), color: COL.guia, hojaTxt: 'no compleix' }
          ]
        }, { cap: 'Vist com una sola etapa efectiva: dels ' + pos + ' números equiprobables, ' + fav +
                  ' compleixen la condició.', comprueba: true, label: 'Repartiment dels casos possibles' });

        return '<div class="mx-info"><b>Pas 1: és regular?</b> Sí. Les boles són indistingibles al tacte, ' +
          'així que totes les parelles ordenades ' + K('(\\text{desena}, \\text{unitat})') + ' són equiprobables. ' +
          'Compte: l\'espai mostral són les <b>parelles ordenades</b>, no els nombres solts.</div>' +
          '<div class="mx-info"><b>Pas 2: comptar els casos possibles.</b> Importa l\'ordre (el 25 no és el 52) i ' +
          (con ? 'es pot repetir xifra' : 'no es pot repetir xifra') + ', així que són ' +
          (con ? '<b>variacions amb repetició</b>' : '<b>variacions</b>') + ':' +
          KD((con ? 'VR_{' + n + ',2} = ' + n + '^2' : 'V_{' + n + ',2} = ' + n + ' \\cdot ' + (n - 1)) +
             ' = ' + bigTxt(bigFormula)) + formula + '</div>' +
          '<div class="mx-info"><b>Pas 2b: comptar els casos favorables.</b> ' + razonamiento + '</div>' +
          '<div class="mx-info"><b>Nombres favorables.</b>' +
          fichas(favs.slice(0, 40).map(function (x) { return String(x); }), 'ap-in') +
          (favs.length > 40 ? '<p>Es mostren els 40 primers de ' + favs.length + '.</p>' : '') + '</div>' +
          '<div class="mx-info"><b>Pas 3: Laplace.</b>' +
          KD('P(A) = \\dfrac{' + fav + '}{' + pos + '} = ' + fracFull(p)) + '</div>' +
          resultado(fracTxt(p) + ' = ' + nc(fVal(p), 4), 'P(nombre ' + nombreCond + ')') +
          arb +
          figFraccion(fav, pos, 'Cada casella és una parella ordenada de boles.') +
          nota('<b>La idea clau de l\'apartat.</b> Quan l\'experiment té diverses etapes, el difícil no és ' +
               'dividir, és <b>decidir què és un cas</b>. Aquí un cas no és una bola sinó una parella ' +
               'ordenada de boles», i per això es compta amb variacions i no amb combinacions.') +
          aviso('<b>Amb devolució o sense devolució.</b> Compara els dos presets de múltiple de 5: els ' +
                'recomptes canvien (' + K('56') + ' enfront de ' + K('64') + ' casos possibles), i així i tot la ' +
                'probabilitat resulta ser la mateixa, ' + K(fracTex(frac(1, 8))) + '. Que dos camins donin el ' +
                'mateix no autoritza a confondre\'ls: cal justificar cada recompte.');
      });
  };

  /* ==================================================================
     9) dadoCargado — el dado cargado (4.6.4.1)
     ================================================================== */
  R.dadoCargado = function (node) {
    shell(node,
      'El dau trucat',
      'Un dau trucat té una massilla a dins, de manera que la probabilitat de cada cara és proporcional a un ' +
      '<b>pes</b>. Escriu els sis pesos separats per comes, per exemple <code>1, 2, 3, 4, 5, 6</code> ' +
      '(el dau del document, on ' + K('p(k) = k/21') + '), i tria el succés. ' +
      'L\'applet compara la probabilitat real amb la que obtindries, malament, aplicant Laplace.',
      [
        { id: 'pesos', label: 'Pesos de les cares 1 a 6', type: 'text', value: '1, 2, 3, 4, 5, 6',
          placeholder: '1, 2, 3, 4, 5, 6   ·   1, 1, 1, 1, 1, 5' },
        { id: 'suc', label: 'Succés', type: 'select', value: 'par', options: [
          { value: 'par', label: 'Sortir parell: {2, 4, 6}' },
          { value: 'impar', label: 'Sortir senar: {1, 3, 5}' },
          { value: 'primo', label: 'Sortir primer: {2, 3, 5}' },
          { value: 'may4', label: 'Major que 4: {5, 6}' },
          { value: 'seis', label: 'Sortir el sis: {6}' },
          { value: 'd23', label: 'Sortir 2 o 3: {2, 3}' }
        ] },
        { type: 'presets', list: [
          { label: 'p(k) = k/21: P(parell) = 4/7',
            apply: function (c) { c.pesos.value = '1, 2, 3, 4, 5, 6'; c.suc.value = 'par'; } },
          { label: 'Dau no trucat',
            apply: function (c) { c.pesos.value = '1, 1, 1, 1, 1, 1'; c.suc.value = 'par'; } },
          { label: 'P(6) = 0,25 i la resta igual',
            apply: function (c) { c.pesos.value = '15, 15, 15, 15, 15, 25'; c.suc.value = 'par'; } },
          { label: 'Parells més pesats: P(parell) = 0,6',
            apply: function (c) { c.pesos.value = '4, 6, 4, 6, 4, 6'; c.suc.value = 'd23'; } },
          { label: 'Càrrega cap al sis',
            apply: function (c) { c.pesos.value = '1, 1, 1, 1, 1, 5'; c.suc.value = 'seis'; } },
          { label: 'p(k) = k/21: P(primer)',
            apply: function (c) { c.pesos.value = '1, 2, 3, 4, 5, 6'; c.suc.value = 'primo'; } }
        ] }
      ],
      function (v) {
        var L = lista(v.pesos, 6, 'La llista de pesos');
        if (L.length !== 6)
          throw Error('Un dau té sis cares: escriu exactament sis pesos separats per comes. ' +
                      'Exemple: 1, 2, 3, 4, 5, 6');
        var pesos = L.map(function (x, i) {
          var y = numero(x, 0, 100000, 'El pes de la cara ' + (i + 1));
          return decFrac(y);
        });
        var total = pesos.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1));
        if (fVal(total) <= 0) throw Error('La suma dels pesos és 0: almenys una cara ha de tenir pes positiu.');
        var probs = pesos.map(function (f) { return fDiv(f, total); });

        var conj = { par: [2, 4, 6], impar: [1, 3, 5], primo: [2, 3, 5],
                     may4: [5, 6], seis: [6], d23: [2, 3] }[v.suc];
        var nombre = { par: 'par', impar: 'impar', primo: 'primo', may4: 'major que 4',
                       seis: 'el sis', d23: '2 o 3' }[v.suc];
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
          cap: 'En blau, les cares favorables al succés. La línia d\'un dau legal estaria a l\'altura ' +
               K(fracTex(frac(1, 6))) + ' en totes les barres.',
          label: 'Probabilitat de cada cara del dau carregat'
        });

        var difer = fResta(pA, pLap);
        var absDif = fVal(difer) < 0 ? fResta(frac(0, 1), difer) : difer;
        var veredicto = eq
          ? bien('Els sis pesos són iguals, així que aquest dau <b>no està trucat</b>: coincideix amb Laplace.')
          : mal('<b>Aquest dau està trucat.</b> Les sis cares no són equiprobables, així que no es pot aplicar Laplace. ' +
                (fVal(difer) === 0
                  ? 'En aquest succés concret Laplace l’encerta per casualitat (' + K(fracTex(pA)) + '), però el raonament no és vàlid.'
                  : 'Aplicar-lo donaria ' + K(fracTex(pLap)) + ' i el valor correcte és ' + K(fracTex(pA)) + ': un error de ' +
                    K(fracTex(absDif) + ' \\approx ' + kf(fVal(absDif), 4)) + ' en valor absolut.'));

        return fig + tabla(['Cara', 'Pes', 'Probabilitat real', 'Decimal', 'Si fos legal'], filas) +
          '<div class="mx-info"><b>Càlcul del succés.</b> Els successos elementals són incompatibles, així que ' +
          'se sumen les seves probabilitats:' +
          KD('P(\\text{' + nombre + '}) = ' + conj.map(function (k) { return 'p(' + k + ')'; }).join(' + ') +
             ' = ' + conj.map(function (k) { return fracTex(probs[k - 1]); }).join(' + ') +
             ' = ' + fracFull(pA)) + '</div>' +
          '<div class="ap-grid2">' +
          tarjeta('Probabilitat correcta', resultado(fracTxt(pA) + ' = ' + nc(fVal(pA), 4), 'sumant els pesos'), 'ap-card-ok') +
          tarjeta('Laplace aplicat a lo bèstia', resultado(fracTxt(pLap) + ' = ' + nc(fVal(pLap), 4), 'comptant cares: ' + conj.length + ' de 6'), eq ? 'ap-card-ok' : 'ap-card-ko') +
          '</div>' +
          veredicto +
          bien('<b>Control obligatori.</b> La suma de les sis probabilitats val ' +
               K(fracTex(probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) +
               '. Si no donés 1, el repartiment de pesos estaria mal fet.') +
          nota('<b>El que aquest applet demostra.</b> La regla <b>no és la definició</b> de ' +
               'probabilitat: és una fórmula vàlida només quan hi ha equiprobabilitat. Aquí les probabilitats ' +
               'existeixen i es poden calcular perfectament, però <b>no</b> s\'obtenen comptant cares.') +
          aviso('<b>D\'on surten els pesos.</b> En un dau trucat real els pesos no es llegeixen en l\'enunciat: ' +
                'cal <b>mesurar-los</b> llançant el dau moltes vegades i mirant les freqüències relatives.');
      });
  };

  /* ==================================================================
     10) quinielaAsimetrica — el dado de quinielas asimétrico (4.6.4.2)
     ================================================================== */
  R.quinielaAsimetrica = function (node) {
    shell(node,
      'El dau de travesses asimètric',
      'Hi ha un dau cúbic per a omplir les travesses que porta <b>tres cares marcades amb «1»</b>, ' +
      '<b>dos amb «X»</b> i <b>una amb «2»</b>. El seu espai mostral és ' + K('E = \\{1, X, 2\\}') + ', ' +
      'amb només tres resultats... que <b>no</b> són equiprobables. Mou els controls lliscants per a repartir les ' +
      'sis cares (el repartiment del document és <code>3</code>, <code>2</code>, <code>1</code>) i observa la ' +
      'diferència entre l\'espai mostral gruixut i el fi.',
      [
        { id: 'c1', label: 'Cares marcades amb 1', type: 'range', min: 0, max: 6, step: 1, value: 3 },
        { id: 'cx', label: 'Cares marcades amb X', type: 'range', min: 0, max: 6, step: 1, value: 2 },
        { id: 'c2', label: 'Cares marcades amb 2', type: 'range', min: 0, max: 6, step: 1, value: 1 },
        { type: 'presets', list: [
          { label: 'Dau del document: 3, 2, 1',
            apply: function (c) { c.c1.value = 3; c.cx.value = 2; c.c2.value = 1; } },
          { label: 'Dau equilibrat: 2, 2, 2',
            apply: function (c) { c.c1.value = 2; c.cx.value = 2; c.c2.value = 2; } },
          { label: 'Molt favorable al local: 4, 1, 1',
            apply: function (c) { c.c1.value = 4; c.cx.value = 1; c.c2.value = 1; } },
          { label: 'Fàbrica d\'empats: 1, 4, 1',
            apply: function (c) { c.c1.value = 1; c.cx.value = 4; c.c2.value = 1; } },
          { label: 'Tot uns: succés segur',
            apply: function (c) { c.c1.value = 6; c.cx.value = 0; c.c2.value = 0; } },
          { label: 'Sense empats: 3, 0, 3',
            apply: function (c) { c.c1.value = 3; c.cx.value = 0; c.c2.value = 3; } }
        ] }
      ],
      function (v) {
        var a = entero(v.c1, 0, 6, 'Les cares amb 1');
        var b = entero(v.cx, 0, 6, 'Les cares amb X');
        var c = entero(v.c2, 0, 6, 'Les cares amb 2');
        var tot = a + b + c;
        if (tot !== 6)
          throw Error('Un cub té 6 cares i has repartit ' + tot + '. Ajusta els controls lliscants fins que ' +
                      'la suma sigui exactament 6 (per exemple 3 + 2 + 1).');

        var p1 = frac(a, 6), pX = frac(b, 6), p2 = frac(c, 6);
        var simbolos = [{ s: '1', n: a, p: p1, color: COL.azul },
                        { s: 'X', n: b, p: pX, color: COL.naranja },
                        { s: '2', n: c, p: p2, color: COL.morado }];
        var presentes = simbolos.filter(function (o) { return o.n > 0; });
        var eq = presentes.length > 0 && presentes.every(function (o) { return o.n === presentes[0].n; });

        var figCaras = pictograma({
          grupos: simbolos.map(function (o) { return { lab: 'Cares amb «' + o.s + '»', n: o.n, color: o.color }; }),
          cols: 6,
          cap: 'Espai mostral <b>fino</b>: les sis cares del cub. Aquestes <b>sí</b> són equiprobables, ' +
               'perquè el cub és geomètricament simètric.',
          label: 'Les sis cares del dau de travesses'
        });

        var figProb = barras({
          items: simbolos.map(function (o) {
            return { lab: 'signe ' + o.s, valor: fVal(o.p), txt: fracTxt(o.p),
                     nota: o.n + ' de 6 cares', color: o.color };
          }),
          max: 1,
          cap: 'Espai mostral <b>gruixut</b>: els tres signes. Aquí les barres mesuren diferent, i per això ' +
               'dir «hi ha tres resultats, per tant cadascun val 1/3» és fals.',
          label: 'Probabilitat de cada signe'
        });

        var tab = tabla(['Signe', 'Cares favorables', 'Probabilitat correcta', 'Decimal', 'Laplace mal aplicat'],
          simbolos.map(function (o) {
            return { celdas: [K(o.s), String(o.n), K(fracTex(o.p)), K(kf(fVal(o.p), 4)), K(fracTex(frac(1, 3)))],
                     clase: '' };
          }).concat([{ celdas: ['<b>Total</b>', '<b>6</b>',
                                '<b>' + K(fracTex(fSuma(fSuma(p1, pX), p2))) + '</b>', '<b>1</b>', '<b>1</b>'],
                       clase: 'ap-tot' }]));

        return figCaras + figProb + tab +
          '<div class="ap-grid3">' +
          tarjeta('P(1)', resultado(fracTxt(p1), a + ' cares de 6'), '') +
          tarjeta('P(X)', resultado(fracTxt(pX), b + ' cares de 6'), '') +
          tarjeta('P(2)', resultado(fracTxt(p2), c + ' cares de 6'), '') +
          '</div>' +
          (eq
            ? bien('Amb aquest repartiment els signes presents <b>sí</b> resulten equiprobables, i només llavors ' +
                   'coincideix amb el que donaria Laplace aplicat als signes.')
            : mal('<b>Trampa detectada.</b> ' + K('E = \\{1, X, 2\\}') + ' té tres elements, però no són ' +
                  'equiprobables: ' + K('P(1) = ' + fracTex(p1)) + ', ' + K('P(X) = ' + fracTex(pX)) + ' i ' +
                  K('P(2) = ' + fracTex(p2)) + '. Aplica ' + K('1/3') + ' a cada signe seria un error.')) +
          '<div class="mx-info"><b>La maniobra de rescat.</b>' +
          pasos([
            'Cerca un espai mostral <b>més fi</b> en el qual sí que hi ha equiprobabilitat: aquí, les <b>sis ' +
              'cares</b> del cub, que són físicament indistingibles.',
            'Escriu el succés que t\'interessa com a <b>unió</b> de successos elementals d\'aquest espai fi: ' +
              K('\\{1\\} = \\{c_1, c_2, \\ldots\\}') + ' amb ' + a + ' cares.',
            'Aplica Laplace a l\'espai fi i <b>agrupa</b>: ' +
              KD('P(1) = \\dfrac{' + a + '}{6} = ' + fracTex(p1) + ' \\qquad P(X) = \\dfrac{' + b + '}{6} = ' + fracTex(pX) +
                 ' \\qquad P(2) = \\dfrac{' + c + '}{6} = ' + fracTex(p2))
          ]) + '</div>' +
          bien('<b>Control.</b> Els tres signes són incompatibles i cobreixen tot l\'espai: ' +
               K(fracTex(p1) + ' + ' + fracTex(pX) + ' + ' + fracTex(p2) + ' = ' + fracTex(fSuma(fSuma(p1, pX), p2))) + '.') +
          nota('<b>Regla general que cal memoritzar.</b> «Comptar resultats» només funciona si aquests resultats ' +
               'són equiprobables. Quan no ho són, es baixa un nivell de detall fins a trobar un espai ' +
               'on sí que ho siguin, i després s\'agrupa. És exactament el que vam fer amb l\'urna de colors: es ' +
               'compten <b>boles</b>, no colors.');
      });
  };

  /* ==================================================================
     11) frecuentista — sin simetría hay que experimentar (4.6.5)
     ================================================================== */
  R.frecuentista = function (node) {
    shell(node,
      'Sense simetria: cal experimentar',
      'En un sac hi ha grans d\'ordi i de blat barrejats en una proporció que <b>ningú coneix</b>. ' +
      'No hi ha cap simetria que permeti aplicar Laplace: l\'única sortida és treure grans, retornar-los i ' +
      'anotar la freqüència relativa. Estableix la proporció real (que en la vida real seria un secret), el número ' +
      'd\'extraccions i una llavor, per exemple <code>7</code>, per a poder repetir l\'experiment en classe.',
      [
        { id: 'p', label: 'Proporció real d\'ordi (secreta)', type: 'range', min: 0, max: 1, step: 0.01, value: 0.3 },
        { id: 'N', label: 'Nombre d\'extraccions', type: 'select', value: '1000', options: [
          { value: '10', label: '10 extraccions' },
          { value: '100', label: '100 extraccions' },
          { value: '1000', label: '1000 extraccions' },
          { value: '10000', label: '10 000 extraccions' }
        ] },
        { id: 'sem', label: 'Llavor de l\'atzar', type: 'number', value: 7, min: 1, max: 9999 },
        { type: 'presets', list: [
          { label: 'Ordi al 30 %, 1000 extraccions',
            apply: function (c) { c.p.value = 0.3; c.N.value = '1000'; c.sem.value = 7; } },
          { label: 'Només 10 extraccions: molt soroll',
            apply: function (c) { c.p.value = 0.3; c.N.value = '10'; c.sem.value = 7; } },
          { label: '10 000 extraccions: gairebé exacte',
            apply: function (c) { c.p.value = 0.3; c.N.value = '10000'; c.sem.value = 7; } },
          { label: 'Barreja al 50 %',
            apply: function (c) { c.p.value = 0.5; c.N.value = '1000'; c.sem.value = 3; } },
          { label: 'Xinxeta: punta amunt 0,62',
            apply: function (c) { c.p.value = 0.62; c.N.value = '1000'; c.sem.value = 11; } },
          { label: 'Succés rar: 0,05',
            apply: function (c) { c.p.value = 0.05; c.N.value = '1000'; c.sem.value = 5; } }
        ] }
      ],
      function (v) {
        var p = numero(v.p, 0, 1, 'La proporció real');
        var N = entero(v.N, 1, 10000, 'El nombre d\'extraccions');
        var sem = entero(v.sem, 1, 9999, 'La llavor');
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
          cap: 'A mesura que creix el nombre d\'extraccions, la freqüència relativa s\'estabilitza entorn del ' +
               'valor real ' + K(kf(p, 2)) + ': és la <b>llei dels grans nombres</b>.',
          label: 'Estabilització de la freqüència relativa'
        });

        var figComp = pictograma({
          grupos: [{ lab: 'Ordi obtingut', n: Math.round(100 * frFinal), color: COL.naranja },
                   { lab: 'Tret obtingut', n: 100 - Math.round(100 * frFinal), color: COL.teal }],
          cols: 20,
          cap: 'Repartiment estimat sobre 100 grans, segons l\'experiment de ' + nc(N, 0) + ' extraccions.',
          label: 'Estimació de la composició del sac'
        });

        return '<div class="mx-info"><b>Pas 1: és regular?</b> <b>No</b>. No hi ha cap simetria física ' +
          'que digui quina proporció d\'ordi hi ha en el sac. Laplace no serveix: no podem escriure ' +
          K('1/2') + ' només perquè hi ha dues classes de gra.</div>' +
          figSerie + figComp +
          tabla(['Extraccions N', 'Grans d\'ordi', 'Freqüència relativa', 'Error respecte al valor real'], filas) +
          resultado(nc(frFinal, 4), 'Estimació de P(ordi) després de ' + nc(N, 0) + ' extraccions') +
          '<div class="mx-info"><b>La definició freqüentista.</b>' +
          KD('P(A) = \\lim_{N \\to \\infty} \\dfrac{n_A}{N}') +
          'La freqüència relativa de ' + nc(N, 0) + ' extraccions és ' + K(kf(frFinal, 4)) +
          ', que com a fracció aproximada és ' + K(fracTex(estim)) + '. El valor real era ' + K(kf(p, 2)) +
          ' i l\'error comès, ' + K(kf(Math.abs(frFinal - p), 4)) + '.</div>' +
          tabla(['Tipus de probabilitat', 'Quan s\'usa?', 'Com s\'obté'], [
            ['A priori', 'Hi ha simetria o un model teòric', 'Laplace, combinatòria, arbres: abans d\'experimentar'],
            ['A posteriori', 'No hi ha simetria recognoscible', 'Freqüències relatives de moltes repeticions']
          ]) +
          nota('<b>Prova a baixar N a 10.</b> Amb poques extraccions la freqüència relativa dona salts enormes i ' +
               'pot estar llunyíssim del valor real. La probabilitat no es «veu» en unes poques repeticions: ' +
               'aquest és l\'error de raonament que està darrere de la fal·làcia del jugador.') +
          nota('<b>La llavor.</b> Canviar la llavor equival a repetir l\'experiment un altre dia. Els números ' +
               'surten diferents, però la tendència final és la mateixa: això és precisament el que fa ' +
               'utilitzable la definició freqüentista.') +
          aviso('<b>Límit del mètode.</b> La freqüència relativa mai no dona el valor exacte, només una estimació ' +
                'cada vegada millor. I exigeix poder <b>repetir</b> l\'experiment en les mateixes condicions: si el ' +
                'succés ocorre una sola vegada (per exemple «demà plourà»), aquest camí tampoc serveix.');
      });
  };

  /* ==================================================================
     12) razonInsuficiente — el principio de razón insuficiente (4.6.6.1)
     ================================================================== */
  R.razonInsuficiente = function (node) {
    shell(node,
      'El principi de raó insuficient',
      'Bernoulli va proposar repartir la probabilitat a parts iguals entre les possibilitats quan no se sap ' +
      'res. L\'applet porta aquest principi a l\'absurd: escriu hipòtesis <b>incompatibles</b> separades per ' +
      'punt i coma, per exemple <code>habitat; deshabitat</code>, i la probabilitat que li assignes a cada ' +
      'una, per exemple <code>1/2</code>. Després comprova si la suma pot valer 1.',
      [
        { id: 'hip', label: 'Hipòtesi incompatibles (separades per ;)', type: 'area',
          value: 'Mart està habitat només per homes; Mart està habitat només per dones; Mart està habitat per homes i dones',
          placeholder: 'habitat; deshabitat' },
        { id: 'p', label: 'Probabilitat assignada a cada hipòtesi', type: 'text', value: '1/2' },
        { type: 'presets', list: [
          { label: 'Mart: tres hipòtesis a 1/2',
            apply: function (c) {
              c.hip.value = 'Mart està habitat només per homes; Mart està habitat només per dones; Mart està habitat per homes i dones';
              c.p.value = '1/2';
            } },
          { label: 'Dues hipòtesis a 1/2: coherent',
            apply: function (c) { c.hip.value = 'Mart està habitat; Mart està deshabitat'; c.p.value = '1/2'; } },
          { label: 'Quatre hipòtesis a 1/2',
            apply: function (c) {
              c.hip.value = 'només bacteris; només plantes; només animals; cap vida';
              c.p.value = '1/2';
            } },
          { label: 'Dau de sis cares a 1/6: coherent',
            apply: function (c) { c.hip.value = 'surt 1; surt 2; surt 3; surt 4; surt 5; surt 6'; c.p.value = '1/6'; } },
          { label: 'Moneda trucada: 0,6 i 0,6',
            apply: function (c) { c.hip.value = 'surt cara; surt creu'; c.p.value = '0,6'; } },
          { label: 'Tres hipòtesis a 1/3: coherent',
            apply: function (c) { c.hip.value = 'guanya el local; empaten; guanya el visitant'; c.p.value = '1/3'; } }
        ] }
      ],
      function (v) {
        var trozos = String(v.hip == null ? '' : v.hip).split(/[;\n]+/)
          .map(function (x) { return String(x).trim(); })
          .filter(function (x) { return x !== ''; });
        if (trozos.length < 2)
          throw Error('Escriu almenys dues hipòtesis separades per punt i coma. Exemple: habitat; deshabitat');
        if (trozos.length > 8)
          throw Error('Amb més de vuit hipòtesis la taula es torna il·legible: queda\'t en vuit com a màxim.');
        var pu = leeP(v.p, 'La probabilitat assignada a cada hipòtesi');
        var k = trozos.length;
        var suma = fProd(pu, frac(k, 1));
        var coh = fIgual(suma, frac(1, 1));
        var exceso = fResta(suma, frac(1, 1));
        var justa = frac(1, k);

        var filas = trozos.map(function (t, i) {
          return { celdas: [K('H_{' + (i + 1) + '}'), esc(t), K(fracTex(pu)), K(fracTex(justa))], clase: '' };
        });
        filas.push({ celdas: ['<b>Suma</b>', '<b>' + k + ' hipòtesis incompatibles</b>',
                              '<b>' + K(fracTex(suma)) + '</b>', '<b>1</b>'], clase: 'ap-tot' });

        var fig = barras({
          items: [
            { lab: 'Suma assignada', valor: fVal(suma), txt: fracTxt(suma),
              color: coh ? COL.verde : COL.rojo },
            { lab: 'Màxim permès', valor: 1, txt: '1', color: COL.guia }
          ],
          max: Math.max(1, fVal(suma)),
          cap: coh ? 'La suma cap just en 1: el repartiment és coherent.'
                   : 'La barra vermella surt del total disponible: el repartiment és <b>impossible</b>.',
          label: 'Suma de probabilitats assignades'
        });

        var veredicto = coh
          ? bien('<b>Repartiment coherent.</b> Les ' + k + ' hipòtesis són incompatibles i la seva suma val ' +
                 K(fracTex(suma)) + ' = 1, així que el repartiment no contradiu cap propietat. ' +
                 'Coherent no significa cert: continua sent una hipòtesi sobre el món.')
          : mal('<b>Absurd detectat.</b> ' + k + ' hipòtesis incompatibles a ' + K(fracTex(pu)) +
                ' cadascuna sumen ' + K(fracTex(suma)) + ', que ' +
                (fVal(suma) > 1 ? 'passa d\'1 en ' + K(fracTex(exceso)) : 'no arriba a 1, li falten ' +
                 K(fracTex(fResta(frac(1, 1), suma)))) +
                '. I això és impossible: els successos incompatibles que esgoten les possibilitats han de sumar ' +
                'exactament 1.');

        return fig + tabla(['Hipòtesis', 'Enunciat', 'Probabilitat assignada', 'Repartiment uniforme correcte'], filas) +
          veredicto +
          '<div class="mx-info"><b>El raonament de Bernoulli, pas a pas.</b>' +
          pasos([
            'No sé res sobre Mart, per tant «habitat» i «deshabitat» em semblen igual de plausibles: ' +
              K('P = 1/2') + ' a cadascuna.',
            'Però tampoc sé res sobre <b>qui</b> ho habita. Amb el mateix principi, cadascuna de les ' + k +
              ' hipòtesis de la taula s\'emporta ' + K(fracTex(pu)) + '.',
            'En sumar surt ' + K(fracTex(suma)) + '. ' +
              (coh ? 'En aquest cas concret quadra.'
                   : 'Contradicció: la <b>mateixa</b> regla, aplicada a dues descripcions diferents d\'aquest ' +
                     'problema, dona resultats incompatibles.')
          ]) + '</div>' +
          aviso('<b>Conclusió de l\'apartat.</b> La ignorància <b>no genera</b> equiprobabilitat. Repartir a ' +
                'parts iguals «perquè no sé res» depèn de com hagis trossejat les possibilitats, i ' +
                'trossejar és una decisió teva, no una dada del problema.') +
          nota('<b>El seu valor real: criteri negatiu.</b> El principi no serveix per a assignar probabilitats, ' +
               'però sí per a detectar incoherències: si un repartiment «per ignorància» porta al fet que la suma no ' +
               'valgui 1, aquest repartiment està malament. Com a test de descart funciona; com a font de nombres, no.') +
          nota('<b>I el límit de Laplace.</b> La regla ' + K('P(A) = |A|/|E|') + ' diu com calcular <b>si</b> ' +
               'hi ha equiprobabilitat, però no diu <b>com saber</b> si n\'hi ha. Això cal justificar-ho amb la ' +
               'simetria física de l\'artefacte o mesurant freqüències.');
      });
  };

  /* ==================================================================
     13) rango — el rango de la probabilidad (4.7.1.1)
     ================================================================== */
  R.rango = function (node) {
    shell(node,
      'El rang de probabilitat',
      'Tota probabilitat compleix ' + K('0 \\le P(A) \\le 1') + ', perquè ' + K('0 \\le |A| \\le |E|') + '. ' +
      'Escriu un valor en qualsevol dels tres formats. ' + FORMATO_P + ' L\'applet el col·loca a la ' +
      'escala, el tradueix als tres formats i et diu si és admissible. Prova amb <code>1,4</code> i amb ' +
      '<code>-0,2</code> per a veure els dos errors garantits.',
      [
        { id: 'p', label: 'Valor que vols comprovar', type: 'text', value: '1/4',
          placeholder: '0,25   ·   1/4   ·   25%' },
        { id: 'q', label: 'Valor de referència per a comparar', type: 'range', min: 0, max: 1, step: 0.05, value: 0.5 },
        { type: 'presets', list: [
          { label: 'Succés impossible: 0', apply: function (c) { c.p.value = '0'; c.q.value = 0.5; } },
          { label: 'Tan probable com no: 1/2', apply: function (c) { c.p.value = '1/2'; c.q.value = 0.5; } },
          { label: 'Bastant probable: 75%', apply: function (c) { c.p.value = '75%'; c.q.value = 0.5; } },
          { label: 'Succés segur: 1', apply: function (c) { c.p.value = '1'; c.q.value = 0.5; } },
          { label: 'Error: 1,4', apply: function (c) { c.p.value = '1,4'; c.q.value = 0.5; } },
          { label: 'Error: -0,2', apply: function (c) { c.p.value = '-0,2'; c.q.value = 0.5; } }
        ] }
      ],
      function (v) {
        var f = leeLibre(v.p, 'El valor');
        var x = fVal(f);
        var q = numero(v.q, 0, 1, 'El valor de referència');
        var ok = x >= 0 && x <= 1;

        var etiqueta;
        if (!ok) etiqueta = 'valor inadmissible';
        else if (x === 0) etiqueta = 'succés impossible';
        else if (x < 0.5) etiqueta = 'poc probable';
        else if (x === 0.5) etiqueta = 'tan probable com el seu contrari';
        else if (x < 1) etiqueta = 'bastant probable';
        else etiqueta = 'succés segur';

        var fig = escalaProb([
          { v: x, lab: 'el teu valor: ' + pTxt(f), color: ok ? COL.azul : COL.rojo },
          { v: q, lab: 'referència: ' + nc(q, 2), color: COL.morado }
        ], ok ? 'Tot valor admissible cau dins del segment. Fora d\'ell no hi ha probabilitats.'
              : 'El valor que has escrit cau <b>fora</b> del segment: no pot ser una probabilitat.');

        var tabRef = tabla(['Fracció', 'Decimal', 'Percentatge', 'Significat'], [
          { celdas: [K('0'), K('0'), '0 %', 'Succés impossible'], clase: x === 0 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(1, 4))), K(kf(0.25, 2)), '25 %', 'Poc probable'], clase: Math.abs(x - 0.25) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(1, 2))), K(kf(0.5, 1)), '50 %', 'Tan probable com el seu contrari'], clase: Math.abs(x - 0.5) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K(fracTex(frac(3, 4))), K(kf(0.75, 2)), '75 %', 'Bastant probable'], clase: Math.abs(x - 0.75) < 1e-12 ? 'ap-hi' : '' },
          { celdas: [K('1'), K('1'), '100 %', 'Succés segur'], clase: x === 1 ? 'ap-hi' : '' }
        ]);

        var razon = '<div class="mx-info"><b>D\'on surt el rang?</b> De la mateixa regla de Laplace. ' +
          'Com que el succés ' + K('A') + ' està dins de ' + K('E') + ', es compleix ' + K('0 \\le |A| \\le |E|') +
          ', i dividint entre ' + K('|E| > 0') + ':' +
          KD('0 \\le \\dfrac{|A|}{|E|} \\le 1 \\quad \\Longrightarrow \\quad 0 \\le P(A) \\le 1') +
          'Els dos extrems s\'aconsegueixen: ' + K('P(\\varnothing) = 0') + ' i ' + K('P(E) = 1') + '.</div>';

        var comparacion = Math.abs(x - q) < 1e-12
          ? nota('El teu valor i la referència coincideixen: els dos successos serien igual de probables.')
          : nota('El teu valor és <b>' + (x > q ? 'major' : 'menor') + '</b> que la referència ' + K(kf(q, 2)) +
                 ', així que el succés corresponent és ' + (x > q ? 'més' : 'menys') + ' probable. ' +
                 'La diferència és ' + K(kf(Math.abs(x - q), 4)) + '.');

        return fig +
          (ok
            ? bien('<b>Valor admissible.</b> ' + K(pTxt(f)) + ' està entre 0 i 1: pot ser una probabilitat. ' +
                   'Interpretació: <b>' + etiqueta + '</b>. ' + insignia('correcte', 'si'))
            : mal('<b>Valor impossible.</b> ' + K(pTxt(f)) + (x > 1
                ? ' és major que 1. Cap probabilitat passa d\'1, perquè cap succés pot tenir més casos ' +
                  'favorables que casos possibles. Un «150% de probabilitat» no significa res.'
                : ' és negatiu. Cap probabilitat baixa de 0, perquè no es poden comptar menys de zero casos ' +
                  'favorables.') + ' ' + insignia('error garantit', 'no'))) +
          kvs([['Fracció', pTxt(f)], ['Decimal', nc(x, 4)], ['Percentatge', nc(100 * x, 2) + ' %'],
               ['Probabilitat del contrari', ok ? pTxt(fResta(frac(1, 1), f)) : 'no existeix']]) +
          razon + tabRef + comparacion +
          '<div class="mx-info"><b>Com usar això en un examen.</b>' +
          pasos([
            'Acaba l\'exercici i <b>mira el nombre</b> que has obtingut.',
            'Si és negatiu o major que 1, no cal buscar més: hi ha un error de càlcul segur. ' +
              'Torna enrere i revisa el recompte.',
            'Si està entre 0 i 1, pot ser correcte (encara que no està garantit): passa llavors al ' +
              'control de la suma de successos elementals.'
          ]) + '</div>' +
          aviso('<b>Un matís important.</b> Que ' + K('P(A) = 0') + ' no significa que ' + K('A') +
                ' sigui el conjunt buit. En mesurar l\'altura d\'una persona a l\'atzar, «mesura exactament ' +
                '1,750000... m» té probabilitat 0 i no obstant això és un succés possible. En espais ' +
                'finits, en canvi, ' + K('P(A) = 0') + ' sí que equival a ' + K('A = \\varnothing') + '.');
      });
  };

  /* ==================================================================
     14) sumaElementales — la suma de los sucesos elementales (4.7.1.3)
     ================================================================== */
  R.sumaElementales = function (node) {
    shell(node,
      'La suma dels successos elementals',
      'Els successos elementals són incompatibles entre si i entre tots cobreixen l\'espai mostral, així que ' +
      'les seves probabilitats <b>han de sumar 1</b>. Escriu els resultats i la probabilitat amb dos punts, ' +
      'separats per comes: <code>1:1/6, 2:1/6, 3:1/6</code>. ' + FORMATO_P + ' ' +
      'És el control d\'errors més rendible de tot el tema.',
      [
        { id: 'datos', label: 'Resultats i probabilitats', type: 'area',
          value: '1:1/6, 2:1/6, 3:1/6, 4:1/6, 5:1/6, 6:1/6',
          placeholder: '1:1/6, 2:1/6   ·   cara:0,5, creu:0,5   ·   1:50%, X:30%, 2:20%' },
        { type: 'presets', list: [
          { label: 'Dau no trucat',
            apply: function (c) { c.datos.value = '1:1/6, 2:1/6, 3:1/6, 4:1/6, 5:1/6, 6:1/6'; } },
          { label: 'Dau trucat p(k) = k/21',
            apply: function (c) { c.datos.value = '1:1/21, 2:2/21, 3:3/21, 4:4/21, 5:5/21, 6:6/21'; } },
          { label: 'Dau de travesses 3-2-1',
            apply: function (c) { c.datos.value = '1:1/2, X:1/3, 2:1/6'; } },
          { label: 'Urna: 3 vermelles, 5 blaves, 1 verda',
            apply: function (c) { c.datos.value = 'vermella:3/9, blau:5/9, verd:1/9'; } },
          { label: 'Repartiment mal fet: 0,3 tres vegades',
            apply: function (c) { c.datos.value = 'A:0,3, B:0,3, C:0,3'; } },
          { label: 'Repartiment que es passa d\'1',
            apply: function (c) { c.datos.value = 'cara:0,6, creu:0,6'; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.datos, 'la llista de resultats', 12, '1:1/6, 2:1/6');
        var probs = pares.map(function (o) {
          if (o.val === null)
            throw Error('Al resultat «' + o.lab + '» li falta la probabilitat. Escriu ' + o.lab + ':1/6, ' +
                        'amb dos punts i el valor darrere.');
          return leeP(o.val, 'La probabilitat de «' + o.lab + '»');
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
          cap: 'L\'última barra és la suma de totes les anteriors. Ha d\'arribar exactament a 1.',
          label: 'Probabilitats elementals i la seva suma'
        });

        var normal = probs.map(function (f) { return fDiv(f, suma); });
        var arreglo = ok ? '' :
          '<div class="mx-info"><b>Com s\'arregla.</b> Si els nombres venen de pesos i no de probabilitats, ' +
          'es <b>normalitzen</b> dividint entre la suma:' +
          tabla(['Resultat', 'Valor donat', 'Valor normalitzat'],
            pares.map(function (o, j) {
              return [esc(o.lab), K(fracTex(probs[j])), K(fracTex(normal[j]))];
            }).concat([['<b>Suma</b>', '<b>' + K(fracTex(suma)) + '</b>',
                        '<b>' + K(fracTex(normal.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1)))) + '</b>']])) +
          '</div>';

        return fig + tabla(['Succés elemental', 'Probabilitat', 'Decimal', 'Percentatge'], filas) +
          (ok
            ? bien('<b>Repartiment vàlid.</b> ' + K(probs.map(function (f) { return fracTex(f); }).join(' + ') +
                   ' = ' + fracTex(suma)) + '. La suma val 1, com ha de ser. ' + insignia('control superat', 'si'))
            : mal('<b>Repartiment impossible.</b> La suma val ' + K(fracTex(suma) + ' = ' + kf(fVal(suma), 4)) +
                  ', i no 1. ' + (fVal(suma) > 1
                    ? 'T\'has passat en ' + K(fracTex(fResta(suma, frac(1, 1)))) + ': has repartit més ' +
                      'probabilitat de la qual existeix.'
                    : 'Falta ' + K(fracTex(fResta(frac(1, 1), suma))) + ': hi ha una part de l\'espai ' +
                      'mostral sense assignar, o se t\'ha oblidat un resultat.') + ' ' +
                  insignia('control fallit', 'no'))) +
          arreglo +
          '<div class="mx-info"><b>Per què ha de valer 1.</b> Els ' + n + ' successos elementals són ' +
          'incompatibles dos a dos i la seva unió és tot ' + K('E') + '. Per la regla de la suma:' +
          KD('P(e_1) + P(e_2) + \\cdots + P(e_{' + n + '}) = P(E) = 1') + '</div>' +
          (eq
            ? bien('A més tots valen el mateix, ' + K(fracTex(probs[0])) + ', després l\'experiment és ' +
                   '<b>regular</b>. En un experiment regular amb ' + n + ' resultats, cadascun val ' +
                   'forçosament ' + K(fracTex(frac(1, n))) + '.')
            : nota('Els valors no són tots iguals: l\'experiment <b>no</b> és regular. Això és perfectament ' +
                   'legítim (el dau carregat és així), però significa que no pots usar Laplace comptant ' +
                   'resultats.')) +
          aviso('<b>Fes-ho servir sempre com a tancament.</b> En qualsevol exercici en què reparteixis probabilitats entre ' +
                'diversos casos —una taula, un arbre, un dau trucat—, suma al final. Si no dona 1, hi ha un error ' +
                'segur i encara et queda temps de trobar-lo.');
      });
  };

  /* ==================================================================
     15) alMenos — la estrategia del «al menos» (4.7.2.1)
     ================================================================== */
  R.alMenos = function (node) {
    shell(node,
      'L\'estratègia del «almenys»',
      'Quan l\'enunciat diu «<b>almenys</b> un...», calcular directament obliga a sumar molts casos. ' +
      'El contrari, en canvi, és una sola cosa: «<b>cap</b>». Escriu la probabilitat d\'èxit en una ' +
      'repetició, per exemple <code>1/6</code> per a treure un sis amb un dau, i el nombre de repeticions ' +
      'independents, per exemple <code>3</code>.',
      [
        { id: 'p', label: 'Probabilitat d\'èxit en una repetició', type: 'text', value: '1/6',
          placeholder: '1/6   ·   0,5   ·   25%' },
        { id: 'n', label: 'Nombre de repeticions', type: 'range', min: 1, max: 12, step: 1, value: 3 },
        { id: 'preg', label: 'Succés que vols calcular', type: 'select', value: 'almenos1', options: [
          { value: 'almenos1', label: 'Almenys un èxit' },
          { value: 'ninguno', label: 'Cap èxit' },
          { value: 'todos', label: 'Tots són èxits' }
        ] },
        { type: 'presets', list: [
          { label: 'Dau 3 vegades: almenys un sis',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 3; c.preg.value = 'almenos1'; } },
          { label: 'Moneda 5 vegades: almenys una cara',
            apply: function (c) { c.p.value = '1/2'; c.n.value = 5; c.preg.value = 'almenos1'; } },
          { label: 'Dau 3 vegades: cap sis',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 3; c.preg.value = 'ninguno'; } },
          { label: 'Dau 10 vegades: almenys un sis',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 10; c.preg.value = 'almenos1'; } },
          { label: 'Una sola vegada: no hi ha drecera',
            apply: function (c) { c.p.value = '1/6'; c.n.value = 1; c.preg.value = 'almenos1'; } },
          { label: 'Moneda 3 vegades: totes cares',
            apply: function (c) { c.p.value = '1/2'; c.n.value = 3; c.preg.value = 'todos'; } }
        ] }
      ],
      function (v) {
        var p = leeP(v.p, 'La probabilitat d\'èxit');
        var n = entero(v.n, 1, 12, 'El nombre de repeticions');
        var q = fResta(frac(1, 1), p);
        var qn = frac(1, 1), pn = frac(1, 1), i;
        for (i = 0; i < n; i++) {
          qn = fProd(qn, q);
          pn = fProd(pn, p);
          if (!Number.isSafeInteger(qn.d) || !Number.isSafeInteger(pn.d))
            throw Error('Amb aquesta probabilitat i ' + n + ' repeticions els denominadors es fan enormes i ' +
                        'deixen de ser exactes. Baixa el nombre de repeticions o usa una fracció més senzilla ' +
                        'com 1/2 o 1/6.');
        }
        var alMenos1 = fResta(frac(1, 1), qn);
        var elegido = { almenos1: { p: alMenos1, lab: 'almenys un èxit en ' + n + ' repeticions' },
                        ninguno: { p: qn, lab: 'cap èxit en ' + n + ' repeticions' },
                        todos: { p: pn, lab: 'els ' + n + ' són èxits' } }[v.preg];

        var arb = null;
        if (n <= 3) {
          var construye = function (nivel) {
            if (nivel === n) return { lab: '', hojaTxt: '' };
            var e = construye(nivel + 1), f = construye(nivel + 1);
            return { lab: 'tirada ' + (nivel + 1), hijos: [
              { lab: 'èxit', p: p, color: COL.azul, hijos: e.hijos, hojaTxt: e.hijos ? '' : 'hi ha èxit' },
              { lab: 'fracàs', p: q, color: COL.rojo, hijos: f.hijos, hojaTxt: f.hijos ? '' : 'cap èxit' }
            ] };
          };
          arb = arbol(construye(0), {
            cap: 'De les ' + Math.pow(2, n) + ' branques, només <b>una</b> porta a «cap èxit»: la que falla ' +
                 'totes les vegades. Per això el contrari és tan còmode.',
            comprueba: true, label: 'Arbre de ' + n + ' repeticions'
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
            { lab: 'Cap èxit', valor: fVal(qn), txt: fracTxt(qn), color: COL.rojo },
            { lab: 'Almenys un', valor: fVal(alMenos1), txt: fracTxt(alMenos1), color: COL.verde }
          ],
          max: 1,
          cap: 'Les dues barres són successos contraris: juntes omplen exactament el total.',
          label: 'Repartiment entre «cap» i «almenys un»'
        });

        return '<div class="mx-info"><b>Pas 1: identificar el succés contrari.</b> ' +
          'Si ' + K('A = ') + '«almenys un èxit», llavors ' + K('\\overline{A} = ') +
          '«cap èxit», és a dir, fallar les ' + n + ' vegades.</div>' +
          '<div class="mx-info"><b>Pas 2: calcular el contrari.</b> Les repeticions són independents, així que ' +
          'les probabilitats es multipliquen:' +
          KD('P(\\overline{A}) = \\left(' + fracTex(q) + '\\right)^{' + n + '} = ' + fracTex(qn) +
             ' \\approx ' + kf(fVal(qn), 4)) + '</div>' +
          '<div class="mx-info"><b>Pas 3: passar al succés demanat.</b>' +
          KD('P(A) = 1 - P(\\overline{A}) = 1 - ' + fracTex(qn) + ' = ' + fracFull(alMenos1)) + '</div>' +
          resultado(fracTxt(elegido.p) + ' = ' + nc(fVal(elegido.p), 4), 'P(' + elegido.lab + ')') +
          fig + (arb || '') +
          tabla(['Repeticions n', 'P(cap èxit)', 'P(almenys un)', 'Valor'], filas) +
          kvs([['P(èxit en una)', fracTxt(p)], ['P(fallada en una)', fracTxt(q)],
               ['P(cap èxit)', fracTxt(qn)], ['P(almenys un)', fracTxt(alMenos1)],
               ['P(tots èxit)', fracTxt(pn)]]) +
          bien('<b>Control.</b> ' + K(fracTex(qn) + ' + ' + fracTex(alMenos1) + ' = ' +
               fracTex(fSuma(qn, alMenos1))) + '. Dos successos contraris sempre sumen 1.') +
          nota('<b>Per què la drecera val la pena.</b> Calcular «almenys un» de front exigiria sumar els ' +
               'casos d\'exactament un, exactament dos, ..., exactament ' + n + ' èxits. El contrari és ' +
               'un sol producte. Com més gran és ' + K('n') + ', més rendible és la drecera.') +
          nota('<b>Fixa\'t a la taula.</b> En créixer ' + K('n') + ', la probabilitat de «almenys un» puja i ' +
               's\'acosta a 1, però mai arriba: repetir molt fa l\'èxit gairebé segur, no segur.') +
          aviso('<b>Traducció de paraules clau.</b> «Almenys un» = «No cap». «Com a màxim un» = ' +
                '«Cap o exactament un». «Algun» = «almenys un». Tradueix sempre a un conjunt o a ' +
                'un contrari abans de calcular.');
      });
  };

  /* ==================================================================
     16) sumaIncompatibles — regla de la suma con incompatibles (4.7.3.1)
     ================================================================== */
  R.sumaIncompatibles = function (node) {
    shell(node,
      'Regla de la suma amb successos incompatibles',
      'Si dos successos <b>no poden ocórrer alhora</b> (' + K('A \\cap B = \\varnothing') + '), els seus casos ' +
      'favorables no se solapen i n\'hi ha prou de sumar-los: ' + K('P(A \\cup B) = P(A) + P(B)') + '. ' +
      'Escriu els successos incompatibles amb la probabilitat, separats per comes: ' +
      '<code>surt 2:1/6, surt 3:1/6</code>. ' + FORMATO_P,
      [
        { id: 'datos', label: 'Successos incompatibles i les seves probabilitats', type: 'area',
          value: 'surt 2:1/6, surt 3:1/6',
          placeholder: 'surt 2:1/6, surt 3:1/6   ·   vermella:3/9, verd:1/9' },
        { type: 'presets', list: [
          { label: 'Dau: surt 2 o surt 3',
            apply: function (c) { c.datos.value = 'surt 2:1/6, surt 3:1/6'; } },
          { label: 'Urna 3-5-1: vermella o verda',
            apply: function (c) { c.datos.value = 'vermella:3/9, verd:1/9'; } },
          { label: 'Baralla: as d\'ors o as de copes',
            apply: function (c) { c.datos.value = 'as d\'ors:1/40, as de copes:1/40'; } },
          { label: 'Dau trucat: surt 2 o surt 3',
            apply: function (c) { c.datos.value = 'surt 2:6/30, surt 3:4/30'; } },
          { label: 'Tres successos: P(B) = 2P(A)',
            apply: function (c) { c.datos.value = 'A:0,2, B:0,4'; } },
          { label: 'Els quatre pals: sumen 1',
            apply: function (c) { c.datos.value = 'ors:1/4, copes:1/4, espases:1/4, bastos:1/4'; } }
        ] }
      ],
      function (v) {
        var pares = leePares(v.datos, 'la llista de successos', 6, 'surt 2:1/6, surt 3:1/6');
        var probs = pares.map(function (o) {
          if (o.val === null)
            throw Error('Al succés «' + o.lab + '» li falta la probabilitat. Escriu ' + o.lab + ':1/6.');
          return leeP(o.val, 'La probabilitat de «' + o.lab + '»');
        });
        var suma = probs.reduce(function (a, f) { return fSuma(a, f); }, frac(0, 1));
        if (fVal(suma) > 1 + 1e-12)
          throw Error('Aquests successos no poden ser incompatibles: les seves probabilitats sumen ' + pTxt(suma) +
                      ', més d\'1. Si no se solapen, la suma mai pot passar del total.');
        var n = probs.length;
        var resto = fResta(frac(1, 1), suma);

        var figVenn = venn({
          n: 2, pinta: ['a', 'b'],
          color: { a: COL.azulClaro, b: '#ffcdd2' },
          nombres: [pares[0].lab.slice(0, 10), pares[1] ? pares[1].lab.slice(0, 10) : 'B'],
          cap: 'Successos incompatibles: les dues regions no es toquen, així que no hi ha res a descomptar. ' +
               'La intersecció és ' + K('\\varnothing') + ' i ' + K('P(A \\cap B) = 0') + '.',
          label: 'Diagrama de Venn de dos successos incompatibles'
        });

        var figBarras = barras({
          items: pares.map(function (o, j) {
            return { lab: o.lab, valor: fVal(probs[j]), txt: fracTxt(probs[j]), color: COL.azul };
          }).concat([
            { lab: 'UNIÓ', valor: fVal(suma), txt: fracTxt(suma), color: COL.verde },
            { lab: 'Resta de E', valor: fVal(resto), txt: fracTxt(resto), color: COL.guia }
          ]),
          max: 1,
          cap: 'La barra de la unió és exactament la suma de les anteriors: els trossos es col·loquen un ' +
               'darrere l\'altre sense trepitjar-se.',
          label: 'Suma de probabilitats de successos incompatibles'
        });

        var cuentas = probs.map(function (f) { return fracTex(f); }).join(' + ');

        return figVenn + figBarras +
          tabla(['Succés', 'Probabilitat', 'Decimal'],
            pares.map(function (o, j) {
              return [esc(o.lab), K(fracTex(probs[j])), K(kf(fVal(probs[j]), 4))];
            }).concat([{ celdas: ['<b>Unió</b>', '<b>' + K(fracTex(suma)) + '</b>',
                                  '<b>' + K(kf(fVal(suma), 4)) + '</b>'], clase: 'ap-tot' }])) +
          '<div class="mx-info"><b>Regla de la suma per a incompatibles.</b>' +
          KD('P\\left(' + pares.map(function (o, j) { return 'A_{' + (j + 1) + '}'; }).join(' \\cup ') + '\\right) = ' +
             cuentas + ' = ' + fracFull(suma)) + '</div>' +
          resultado(fracTxt(suma) + ' = ' + nc(fVal(suma), 4), 'P de la unió dels ' + n + ' successos') +
          '<div class="mx-info"><b>D\'on surt.</b> Amb Laplace és evident: si ' + K('A') + ' i ' + K('B') +
          ' no comparteixen cap resultat, llavors ' + K('|A \\cup B| = |A| + |B|') + ', i dividint entre ' +
          K('|E|') + ':' + KD('P(A \\cup B) = \\dfrac{|A| + |B|}{|E|} = \\dfrac{|A|}{|E|} + \\dfrac{|B|}{|E|} = P(A) + P(B)') +
          '</div>' +
          (fIgual(suma, frac(1, 1))
            ? bien('Els successos sumen exactament 1: a més d\'incompatibles, formen un <b>sistema complet</b> ' +
                   'que esgota l\'espai mostral. Cada resultat de ' + K('E') + ' està en un i només un d\'ells.')
            : nota('Queda una resta de ' + K(fracTex(resto)) + ' de probabilitat fora d\'aquests successos: ' +
                   'no esgoten l\'espai mostral, sinó que deixen sense cobrir la part ' +
                   K('\\overline{A_1 \\cup \\cdots \\cup A_{' + n + '}}') + '.')) +
          nota('<b>És la Regla 2 dels arbres.</b> Quan en un arbre sumaves les probabilitats de diversos ' +
               'camins que portaven al mateix resultat, estaves usant aquesta regla: cada camí és un succés ' +
               'incompatible amb els altres.') +
          aviso('<b>Abans de sumar, comprova la incompatibilitat.</b> Sumar sense més quan els successos ' +
                '<b>sí</b> poden ocórrer alhora és l\'error més freqüent del tema: comptes dues vegades la ' +
                'part comuna. Per a aquest cas està la regla general, amb la seva resta.');
      });
  };

  /* ==================================================================
     17) sumaGeneral — regla de la suma en el caso general (4.7.3.2)
     ================================================================== */
  R.sumaGeneral = function (node) {
    shell(node,
      'Regla de la suma en el cas general',
      'Quan els successos <b>poden passar alhora</b>, sumar sense més compte dues vegades la zona comuna. La ' +
      'fórmula correcta és ' + K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)') + '. ' +
      'Escriu les tres dades, per exemple <code>0,7</code>, <code>0,4</code> i <code>0,28</code> ' +
      '(l\'exemple dels cabells morens i els ulls clars). ' + FORMATO_P,
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,7', placeholder: '0,7   ·   7/10   ·   70%' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,4' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '0,28' },
        { type: 'presets', list: [
          { label: 'Cabells morens i ulls clars',
            apply: function (c) { c.pa.value = '0,7'; c.pb.value = '0,4'; c.pi.value = '0,28'; } },
          { label: 'Ulleres i ulls clars',
            apply: function (c) { c.pa.value = '0,6'; c.pb.value = '0,6'; c.pi.value = '0,52'; } },
          { label: 'Esport i instrument',
            apply: function (c) { c.pa.value = '0,60'; c.pb.value = '0,45'; c.pi.value = '0,25'; } },
          { label: 'Dades d\'exercici: 0,4 · 0,3 · 0,1',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,3'; c.pi.value = '0,1'; } },
          { label: 'Fraccions: 1/2 · 1/3 · 1/6',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.pi.value = '1/6'; } },
          { label: 'Incompatibles: intersecció 0',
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
          cap: 'La zona morada és ' + K('A \\cap B') + ', amb probabilitat ' + K(pTex(pI)) +
               '. Si sumes ' + K('P(A) + P(B)') + ' la comptes <b>dues vegades</b>: per això cal restar-la una.',
          label: 'Diagrama de Venn de la unió de dos successos compatibles'
        });

        var figBarras = barras({
          items: [
            { lab: 'Només A', valor: fVal(soloA), txt: pTxt(soloA), color: COL.azul },
            { lab: 'A i B', valor: fVal(pI), txt: pTxt(pI), color: COL.morado },
            { lab: 'Només B', valor: fVal(soloB), txt: pTxt(soloB), color: COL.rojo },
            { lab: 'Unió', valor: fVal(pU), txt: pTxt(pU), color: COL.verde },
            { lab: 'Suma ingènua', valor: fVal(mal_), txt: pTxt(mal_), color: COL.naranja }
          ],
          max: Math.max(1, fVal(mal_)),
          cap: 'La «suma ingènua» ' + K('P(A) + P(B) = ' + pTex(mal_)) + ' es passa exactament en ' +
               K(pTex(pI)) + ', el tros comptat dues vegades.',
          label: 'Descomposició de la unió'
        });

        return figVenn +
          '<div class="mx-info"><b>Aplicació de la fórmula.</b>' +
          KD('P(A \\cup B) = P(A) + P(B) - P(A \\cap B) = ' + pTex(pA) + ' + ' + pTex(pB) + ' - ' + pTex(pI) +
             ' = ' + pTex(pU)) + '</div>' +
          resultado(pTxt(pU), 'P(A \u222A B)') +
          figBarras +
          tabla4(pI, soloA, soloB, fuera, {
            cap: 'Les mateixes dades vistes com a taula: la unió són les tres caselles que no són ' +
                 K('\\overline{A} \\cap \\overline{B}') + ', és a dir ' + K('1 - ' + pTex(fuera) + ' = ' + pTex(pU)) + '.'
          }) +
          kvs([['P(A)', pTxt(pA)], ['P(B)', pTxt(pB)], ['P(A \u2229 B)', pTxt(pI)],
               ['P(A \u222A B)', pTxt(pU)], ['Suma sense restar', pTxt(mal_)],
               ['Error que cometeries', pTxt(pI)]]) +
          (incomp
            ? bien('Amb ' + K('P(A \\cap B) = 0') + ' els successos són <b>incompatibles</b> i la fórmula general ' +
                   'es redueix a la suma simple: ' + K(pTex(pA) + ' + ' + pTex(pB) + ' = ' + pTex(pU)) + '. ' +
                   'La regla de la suma amb incompatibles és un cas particular d\'aquesta.')
            : mal('<b>No pots sumar sense restar.</b> ' + K('P(A) + P(B) = ' + pTex(mal_)) +
                  ' compte dues vegades les persones que estan en les dues categories. ' +
                  (fVal(mal_) > 1 ? 'De fet el resultat passa d\'1, la qual cosa delata l\'error a ull nu.'
                                  : 'Encara que el resultat sembli admissible, està malament per ' + K(pTex(pI)) + '.'))) +
          '<div class="mx-info"><b>Demostració amb recomptes.</b> En comptar ' + K('|A| + |B|') +
          ' els elements de ' + K('A \\cap B') + ' es compten dues vegades, per tant ' +
          KD('|A \\cup B| = |A| + |B| - |A \\cap B|') +
          'i dividint tot entre ' + K('|E|') + ' s\'obté la regla. Les propietats de la probabilitat ' +
          'no són fórmules noves: són propietats del <b>recompte</b> dividides entre ' + K('|E|') + '.</div>' +
          (indep
            ? nota('<b>Dada curiosa.</b> Aquí ' + K('P(A) \\cdot P(B) = ' + pTex(fProd(pA, pB)) + ' = P(A \\cap B)') +
                   ', així que els dos successos són <b>independents</b>: saber que ocorre un no canvia la ' +
                   'probabilitat de l\'altre. Ho estudiaràs amb detall a la probabilitat condicionada.')
            : nota('<b>Dada curiosa.</b> ' + K('P(A) \\cdot P(B) = ' + pTex(fProd(pA, pB))) + ' i en canvi ' +
                   K('P(A \\cap B) = ' + pTex(pI)) + '. En no coincidir, els successos són <b>dependents</b>: ' +
                   'saber que n\'ha ocorregut un canvia la probabilitat de l\'altre.')) +
          aviso('<b>Control final.</b> Comprova sempre que ' + K('P(A \\cap B) \\le P(A)') + ', que ' +
                K('P(A \\cap B) \\le P(B)') + ' i que ' + K('P(A \\cup B) \\le 1') + '. Si un enunciat ' +
                'incompleix alguna de les tres, les dades són contradictòries.');
      });
  };

  /* ==================================================================
     18) cuatroRegiones — las cuatro regiones del diagrama de Venn (4.7.3.3)
     ================================================================== */
  R.cuatroRegiones = function (node) {
    shell(node,
      'Les quatre regions del diagrama de Venn',
      'Dos successos parteixen l\'espai mostral en <b>quatre</b> trossos que no es trepitgen i ho cobreixen tot: ' +
      K('A \\cap B') + ', ' + K('A \\cap \\overline{B}') + ', ' + K('\\overline{A} \\cap B') + ' i ' +
      K('\\overline{A} \\cap \\overline{B}') + '. Les seves quatre probabilitats sumen 1. ' +
      'Dona dues marginals i una dada més —la intersecció o la unió— i l\'applet omple la taula com un ' +
      'sudoku. Exemple: <code>0,7</code>, <code>0,4</code> i intersecció <code>0,28</code>.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,7' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,4' },
        { id: 'modo', label: 'Tercera dada', type: 'select', value: 'int', options: [
          { value: 'int', label: 'Conec P(A ∩ B)' },
          { value: 'uni', label: 'Conec P(A ∪ B)' }
        ] },
        { id: 'p3', label: 'Valor de la tercera dada', type: 'text', value: '0,28' },
        { type: 'presets', list: [
          { label: 'Moreno i ulls clars: 0,7 · 0,4 · 0,28',
            apply: function (c) { c.pa.value = '0,7'; c.pb.value = '0,4'; c.modo.value = 'int'; c.p3.value = '0,28'; } },
          { label: 'Ulleres i ulls clars: 0,6 · 0,6 · 0,52',
            apply: function (c) { c.pa.value = '0,6'; c.pb.value = '0,6'; c.modo.value = 'int'; c.p3.value = '0,52'; } },
          { label: 'Esport i instrument: unió 0,80',
            apply: function (c) { c.pa.value = '0,60'; c.pb.value = '0,45'; c.modo.value = 'uni'; c.p3.value = '0,80'; } },
          { label: 'Fraccions: 1/2 · 1/3 amb unió 2/3',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.modo.value = 'uni'; c.p3.value = '2/3'; } },
          { label: 'Exercici: 0,4 · 0,5 · 0,2',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,5'; c.modo.value = 'int'; c.p3.value = '0,2'; } },
          { label: 'Incompatibles: intersecció 0',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,45'; c.modo.value = 'int'; c.p3.value = '0'; } }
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
        var dato = leeP(v.p3, 'La tercera dada');
        var pI, pU;
        if (v.modo === 'int') {
          pI = dato; pU = coherente(pA, pB, pI);
        } else {
          pU = dato;
          if (fVal(pU) < Math.max(fVal(pA), fVal(pB)) - 1e-12)
            throw Error('Impossible: la unió ' + pTxt(pU) + ' no pot ser menor que ' +
                        (fVal(pA) > fVal(pB) ? 'P(A) = ' + pTxt(pA) : 'P(B) = ' + pTxt(pB)) +
                        ', perquè cada succés està dins de la unió.');
          pI = fResta(fSuma(pA, pB), pU);
          if (fVal(pI) < -1e-12)
            throw Error('Impossible: d\'aquestes dades sortiria una intersecció negativa. Baixa la unió o puja ' +
                        'les probabilitats de A i de B.');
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
          cap: 'Les quatre regions amb la seva probabilitat escrita dins. Cap no se solapa amb una altra i entre ' +
               'totes cobreixen el rectangle: per això sumen 1.',
          label: 'Les quatre regions d\'un diagrama de Venn amb dos successos'
        });

        var figBarras = barras({
          items: [
            { lab: 'A i B', valor: fVal(r11), txt: pTxt(r11), color: COL.morado },
            { lab: 'A però no B', valor: fVal(r12), txt: pTxt(r12), color: COL.azul },
            { lab: 'B però no A', valor: fVal(r21), txt: pTxt(r21), color: COL.rojo },
            { lab: 'Ni A ni B', valor: fVal(r22), txt: pTxt(r22), color: COL.guia }
          ],
          max: 1,
          cap: 'Les quatre peces del trencaclosques. Encaixades una darrere d\'una altra mesuren exactament 1.',
          label: 'Probabilitat de cadascuna de les quatre regions'
        });

        return figVenn +
          tabla4(r11, r12, r21, r22, {
            cap: 'Taula de doble entrada: les dades de l\'enunciat estan en els marges i les quatre regions ' +
                 'a l\'interior. S\'omple com un sudoku: cada fila i cada columna han de quadrar.'
          }) +
          figBarras +
          '<div class="mx-info"><b>Com s\'omple, pas a pas.</b>' +
          pasos([
            'Col·loca el <b>total</b> 1 a la cantonada inferior dreta i els marginals ' +
              K('P(A) = ' + pTex(pA)) + ' i ' + K('P(B) = ' + pTex(pB)) + ' en el seu marge.',
            v.modo === 'int'
              ? 'Escriu la dada de la intersecció a la casella central: ' + K('P(A \\cap B) = ' + pTex(pI)) + '.'
              : 'Obtén la intersecció amb la regla de la suma: ' +
                K('P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ' + pTex(pA) + ' + ' + pTex(pB) + ' - ' +
                  pTex(pU) + ' = ' + pTex(pI)) + '.',
            'Completa per restes: ' + K('P(A \\cap \\overline{B}) = P(A) - P(A \\cap B) = ' + pTex(r12)) + ' i ' +
              K('P(\\overline{A} \\cap B) = P(B) - P(A \\cap B) = ' + pTex(r21)) + '.',
            'La darrera casella surt del total: ' +
              K('P(\\overline{A} \\cap \\overline{B}) = 1 - P(A \\cup B) = 1 - ' + pTex(pU) + ' = ' + pTex(r22)) + '.'
          ]) + '</div>' +
          kvs([['A i B', pTxt(r11)], ['A però no B', pTxt(r12)], ['B però no A', pTxt(r21)],
               ['Ni A ni B', pTxt(r22)], ['Unió', pTxt(pU)]]) +
          bien('<b>Control obligatori.</b>' +
               KD('P(A \\cap B) + P(A \\cap \\overline{B}) + P(\\overline{A} \\cap B) + P(\\overline{A} \\cap \\overline{B}) = ' +
                  pTex(r11) + ' + ' + pTex(r12) + ' + ' + pTex(r21) + ' + ' + pTex(r22) + ' = ' + pTex(suma4)) +
               'Si aquesta suma no donés 1, hi hauria un error en la taula.') +
          nota('<b>Per què aquesta taula ho resol gairebé tot.</b> Qualsevol pregunta sobre ' + K('A') + ' i ' +
               K('B') + ' —unió, intersecció, contraris, diferències, «només un dels dos»— es llegeix ' +
               'directament sumant caselles. Amb la taula plena no cal recordar fórmules: ' +
               K('P(\\overline{A} \\cup \\overline{B})') + ', per exemple, són les tres caselles que no són la ' +
               'central, és a dir ' + K('1 - ' + pTex(r11) + ' = ' + pTex(fResta(frac(1, 1), r11))) + '.') +
          aviso('<b>Consell d\'examen.</b> Quan un problema parli de dues característiques d\'una població ' +
                '(«el 70% té els cabells morens, el 40% té els ulls clars, el 28% les dues coses»), dibuixa aquesta taula ' +
                'abans de calcular res. És més ràpida i més segura que aplicar fórmules de memòria.');
      });
  };

  /* ==================================================================
     19) haciaAtras — trabajar hacia atrás (4.7.3.8)
     ================================================================== */
  R.haciaAtras = function (node) {
    shell(node,
      'Treballa cap enrere',
      'La regla de la suma és una equació amb quatre nombres: ' +
      K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)') + '. Si coneixes tres, el quart s\'aïlla. ' +
      'Escriu les dades que tens i deixa <b>un</b> en blanc o amb una interrogació: ' +
      '<code>?</code>. L\'applet l\'aïlla i completa la taula de les quatre regions.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,65', placeholder: '0,65   ·   ?' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,47' },
        { id: 'pu', label: 'P(A \u222A B)', type: 'text', value: '0,88' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '?' },
        { type: 'presets', list: [
          { label: 'Natació: falta la intersecció',
            title: 'A = menor de 30 anys, B = noi',
            apply: function (c) { c.pa.value = '0,65'; c.pb.value = '0,47'; c.pu.value = '0,88'; c.pi.value = '?'; } },
          { label: 'Falta la unió',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,5'; c.pu.value = '?'; c.pi.value = '0,2'; } },
          { label: 'Fraccions: manca la intersecció',
            apply: function (c) { c.pa.value = '1/2'; c.pb.value = '1/3'; c.pu.value = '2/3'; c.pi.value = '?'; } },
          { label: 'Falta P(B)',
            apply: function (c) { c.pa.value = '0,60'; c.pb.value = '?'; c.pu.value = '0,80'; c.pi.value = '0,25'; } },
          { label: 'Falta P(A)',
            apply: function (c) { c.pa.value = '?'; c.pb.value = '0,3'; c.pu.value = '0,6'; c.pi.value = '0,1'; } },
          { label: 'Incompatibles: falta la unió',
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
          throw Error('Has escrit les quatre dades: no queda res a aïllar. Deixa un en blanc o ' +
                      'escriu ? a la que vulguis calcular.');
        if (vacios.length > 1)
          throw Error('Has deixat ' + vacios.length + ' dades sense escriure. La regla de suma només permet ' +
                      'aïllar <b>un</b>: emplena els altres.');
        var falta = vacios[0].id;
        var val = {};
        campos.forEach(function (c) {
          if (c.id !== falta) val[c.id] = leeP(c.raw, c.tex.replace(/\\c(up|ap)/, ' o '));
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
            throw Error('D\'aquestes dades sortiria una intersecció negativa (' + pTxt(val.pi) + '), i això ' +
                        'impossible. Les dades de l\'enunciat es contradiuen: revisa la unió.');
          coherente(val.pa, val.pb, val.pi);
          despeje = 'P(A \\cap B) = P(A) + P(B) - P(A \\cup B) = ' + pTex(val.pa) + ' + ' + pTex(val.pb) +
                    ' - ' + pTex(val.pu) + ' = ' + pTex(val.pi);
        } else if (falta === 'pa') {
          val.pa = fResta(fSuma(val.pu, val.pi), val.pb);
          if (fVal(val.pa) < -1e-12 || fVal(val.pa) > 1 + 1e-12)
            throw Error('D\'aquestes dades sortiria P(A) = ' + pTxt(val.pa) + ', fora de l\'interval 0, 1: ' +
                        'les dades són incompatibles.');
          coherente(val.pa, val.pb, val.pi);
          despeje = 'P(A) = P(A \\cup B) + P(A \\cap B) - P(B) = ' + pTex(val.pu) + ' + ' + pTex(val.pi) +
                    ' - ' + pTex(val.pb) + ' = ' + pTex(val.pa);
        } else {
          val.pb = fResta(fSuma(val.pu, val.pi), val.pa);
          if (fVal(val.pb) < -1e-12 || fVal(val.pb) > 1 + 1e-12)
            throw Error('D\'aquestes dades sortiria P(B) = ' + pTxt(val.pb) + ', fora de l\'interval 0, 1: ' +
                        'les dades són incompatibles.');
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
          cap: 'Situació completa una vegada aïllada la dada que faltava.',
          label: 'Diagrama de Venn amb les quatre regions ja calculades'
        });

        return '<div class="mx-info"><b>Dada que falta:</b> ' + nombreFalta + '. ' +
          'S\'aïlla de la regla de la suma:' + KD(despeje) + '</div>' +
          resultado(pTxt(val[falta]), nombreFalta) +
          figVenn +
          tabla4(r11, r12, r21, r22, {
            cap: 'Amb la dada aïllada, la taula es completa sencera i respon a qualsevol altra pregunta.'
          }) +
          kvs([['P(A)', pTxt(val.pa)], ['P(B)', pTxt(val.pb)], ['P(A \u222A B)', pTxt(val.pu)],
               ['P(A \u2229 B)', pTxt(val.pi)],
               ['P(A) - P(A \u2229 B)', pTxt(r12)], ['P(B) - P(A \u2229 B)', pTxt(r21)]]) +
          '<div class="mx-info"><b>L\'exemple del club de natació.</b> Dels socis, el 65% té menys de ' +
          '30 anys (' + K('A') + ') i el 53% són noies. Se sap a més que ' +
          K('P(\\overline{B} \\cup A) = 0{,}88') + ', on ' + K('B') + ' és «ser noia». ' +
          pasos([
            'Tradueix el que et donen: si el 53% són noies, llavors ' +
              K('P(\\overline{B}) = 1 - 0{,}53 = 0{,}47') + ' són nois.',
            'Aplica la regla de la suma als successos «noi» i «menor de 30»: ' +
              K('0{,}88 = 0{,}47 + 0{,}65 - P(\\overline{B} \\cap A)') + '.',
            'Aïlla: ' + K('P(\\overline{B} \\cap A) = 0{,}47 + 0{,}65 - 0{,}88 = 0{,}24') +
              ', el 24% són nois menors de 30.',
            'I d\'aquí surt el que normalment demana l\'enunciat: ' +
              K('P(B \\cap A) = P(A) - P(\\overline{B} \\cap A) = 0{,}65 - 0{,}24 = 0{,}41') +
              ', el 41% són noies menors de 30.'
          ]) + 'El preset «Natació» carrega exactament aquests números amb ' + K('B = \\text{noi}') + '.</div>' +
          bien('<b>Control.</b> Les quatre regions sumen ' +
               K(pTex(r11) + ' + ' + pTex(r12) + ' + ' + pTex(r21) + ' + ' + pTex(r22) + ' = ' +
                 pTex(fSuma(fSuma(r11, r12), fSuma(r21, r22)))) + '.') +
          nota('<b>Mètode general.</b> Tradueix cada frase de l\'enunciat a una probabilitat, mira què et falta ' +
               'en l\'equació de la suma i aïlla-ho. Treballar cap enrere no és un truc: és resoldre una ' +
               'equació de primer grau amb les dades col·locades en el seu lloc.') +
          aviso('<b>Compte amb els contraris de l\'enunciat.</b> «El 53% són noies» i «el 47% són nois» ' +
                'són la mateixa dada dita de dues maneres. Abans de substituir en la fórmula, assegura\'t que ' +
                'totes les teves probabilitats es refereixen als successos que has anomenat ' + K('A') + ' i ' + K('B') + '.');
      });
  };

  /* ==================================================================
     20) consecuencias — consecuencias útiles de la regla de la suma
                         (4.7.3.4 y 4.7.3.5)
     ================================================================== */
  R.consecuencias = function (node) {
    shell(node,
      'Conseqüències útils de la regla de la suma',
      'De la regla de la suma i del succés contrari surten totes les fórmules del formulari. ' +
      'Escriu les tres dades —per exemple <code>0,7</code>, <code>0,4</code> i <code>0,28</code>— i tria ' +
      'quina conseqüència vols veure destacada en el diagrama. La taula resum es calcula sempre amb els teus ' +
      'nombres, perquè comprovis cada fórmula amb un cas concret.',
      [
        { id: 'pa', label: 'P(A)', type: 'text', value: '0,7' },
        { id: 'pb', label: 'P(B)', type: 'text', value: '0,4' },
        { id: 'pi', label: 'P(A \u2229 B)', type: 'text', value: '0,28' },
        { id: 'foco', label: 'Conseqüència destacada', type: 'select', value: 'todas', options: [
          { value: 'todas', label: 'Totes: només la taula resum' },
          { value: 'contrario', label: 'Succés contrari' },
          { value: 'monotonia', label: 'Monotonia: si A és dins de B' },
          { value: 'diferencia', label: 'Diferència: P(A - B)' },
          { value: 'morgan', label: 'De Morgan probabilístic' }
        ] },
        { type: 'presets', list: [
          { label: 'Moreno i ulls clars: 0,7 · 0,4 · 0,28',
            apply: function (c) { c.pa.value = '0,7'; c.pb.value = '0,4'; c.pi.value = '0,28'; c.foco.value = 'todas'; } },
          { label: 'Ulleres i ulls clars: De Morgan',
            apply: function (c) { c.pa.value = '0,6'; c.pb.value = '0,6'; c.pi.value = '0,52'; c.foco.value = 'morgan'; } },
          { label: 'A dins de B: monotonia',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,5'; c.pi.value = '0,3'; c.foco.value = 'monotonia'; } },
          { label: 'Exercici 0,4 · 0,3 · 0,1: diferència',
            apply: function (c) { c.pa.value = '0,4'; c.pb.value = '0,3'; c.pi.value = '0,1'; c.foco.value = 'diferencia'; } },
          { label: 'Incompatibles: contrari',
            apply: function (c) { c.pa.value = '0,3'; c.pb.value = '0,2'; c.pi.value = '0'; c.foco.value = 'contrario'; } },
          { label: 'Fraccions: 1/2 · 1/3 · 1/6',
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
          todas: 'Els tres trossos de la unió. Totes les fórmules de la taula es llegeixen sumant o restant ' +
                 'regions d\'aquest dibuix.',
          contrario: 'En color, tot el que <b>no</b> és ' + K('A') + '. Sumat amb ' + K('A') + ' plena el ' +
                     'rectangle: per això ' + K('P(\\overline{A}) = 1 - P(A)') + '.',
          monotonia: 'En color, ' + K('A \\cap B') + '. Si ' + K('A') + ' estigués enterament dins de ' +
                     K('B') + ', aquesta regió seria ' + K('A') + ' complet i es tindria ' + K('P(A) \\le P(B)') + '.',
          diferencia: 'En color, ' + K('A - B = A \\cap \\overline{B}') + ': el que li queda a ' + K('A') +
                      ' quan li treus la part compartida.',
          morgan: 'En color, ' + K('\\overline{A} \\cup \\overline{B}') + ': tot menys la zona central. ' +
                  'Per aquest motiu ' + K('P(\\overline{A} \\cup \\overline{B}) = 1 - P(A \\cap B)') + '.'
        }[foco];

        var figVenn = venn({
          n: 2, pinta: vennSpec,
          color: foco === 'diferencia' ? COL.azulClaro
               : (foco === 'monotonia' ? COL.morado : COL.azulClaro),
          cap: vennCap,
          label: 'Diagrama de Venn amb la regió destacada'
        });

        var resumen = tabla(['Nom', 'Fórmula', 'Amb les vostres dades'], [
          { celdas: ['Rang', K('0 \\le P(A) \\le 1'), K('0 \\le ' + pTex(pA) + ' \\le 1')], clase: '' },
          { celdas: ['Succés segur i impossible', K('P(E) = 1, \\; P(\\varnothing) = 0'), K('1 \\text{ i } 0')], clase: '' },
          { celdas: ['Succés contrari', K('P(\\overline{A}) = 1 - P(A)'),
                     K('P(\\overline{A}) = ' + pTex(nA) + ', \\; P(\\overline{B}) = ' + pTex(nB))],
            clase: foco === 'contrario' ? 'ap-hi' : '' },
          { celdas: ['Suma amb incompatibles', K('P(A \\cup B) = P(A) + P(B)'),
                     fVal(pI) === 0 ? K(pTex(pA) + ' + ' + pTex(pB) + ' = ' + pTex(pU)) : 'no aplicable: ' + K('P(A \\cap B) \\neq 0')],
            clase: '' },
          { celdas: ['Suma en general', K('P(A \\cup B) = P(A) + P(B) - P(A \\cap B)'), K(pTex(pU))], clase: '' },
          { celdas: ['Monotonia', K('A \\subset B \\Rightarrow P(A) \\le P(B)'),
                     dentro ? K(pTex(pA) + ' \\le ' + pTex(pB)) + ' i aquí sí que es compleix ' + K('A \\subset B')
                            : 'no se sap: ' + K('P(A \\cap B) \\neq P(A)')],
            clase: foco === 'monotonia' ? 'ap-hi' : '' },
          { celdas: ['Diferència', K('P(A - B) = P(A) - P(A \\cap B)'), K(pTex(dAB))],
            clase: foco === 'diferencia' ? 'ap-hi' : '' },
          { celdas: ['De Morgan (unió)', K('P(\\overline{A} \\cup \\overline{B}) = 1 - P(A \\cap B)'), K(pTex(nUnion))],
            clase: foco === 'morgan' ? 'ap-hi' : '' },
          { celdas: ['De Morgan (intersecció)', K('P(\\overline{A} \\cap \\overline{B}) = 1 - P(A \\cup B)'), K(pTex(nInter))],
            clase: foco === 'morgan' ? 'ap-hi' : '' },
          { celdas: ['Exactament un dels dos', K('P(A \\triangle B) = P(A) + P(B) - 2P(A \\cap B)'), K(pTex(soloUno))],
            clase: '' }
        ]);

        var figBarras = barras({
          items: [
            { lab: 'P(A)', valor: fVal(pA), txt: pTxt(pA), color: COL.azul },
            { lab: 'P(no A)', valor: fVal(nA), txt: pTxt(nA), color: COL.guia },
            { lab: 'P(A - B)', valor: fVal(dAB), txt: pTxt(dAB), color: COL.teal },
            { lab: 'P(B - A)', valor: fVal(dBA), txt: pTxt(dBA), color: COL.naranja },
            { lab: 'P(no A o no B)', valor: fVal(nUnion), txt: pTxt(nUnion), color: COL.morado },
            { lab: 'P(no A i no B)', valor: fVal(nInter), txt: pTxt(nInter), color: COL.rojo }
          ],
          max: 1,
          cap: 'Totes aquestes quantitats surten de les mateixes tres dades, sense cap dada nova.',
          label: 'Conseqüències de la regla de la suma amb les dades actuals'
        });

        return figVenn + resumen + figBarras +
          tabla4(pI, dAB, dBA, nInter, {
            cap: 'La taula de les quatre regions és el millor resum: cada fórmula de dalt és una suma de ' +
                 'caselles d\'aquesta taula.'
          }) +
          '<div class="mx-info"><b>Demostració de la diferència.</b> ' + K('A') + ' es parteix en dos trossos ' +
          'incompatibles: la part compartida amb ' + K('B') + ' i la que no:' +
          KD('A = (A \\cap B) \\cup (A \\cap \\overline{B}) \\;\\Rightarrow\\; P(A) = P(A \\cap B) + P(A - B)') +
          'i d\'aquí ' + K('P(A - B) = P(A) - P(A \\cap B) = ' + pTex(pA) + ' - ' + pTex(pI) + ' = ' + pTex(dAB)) +
          '.</div>' +
          '<div class="mx-info"><b>Demostració de De Morgan probabilístic.</b> N\'hi ha prou de combinar la llei de ' +
          'conjunts amb la del contrari:' +
          KD('P(\\overline{A} \\cup \\overline{B}) = P(\\overline{A \\cap B}) = 1 - P(A \\cap B) = 1 - ' +
             pTex(pI) + ' = ' + pTex(nUnion)) +
          KD('P(\\overline{A} \\cap \\overline{B}) = P(\\overline{A \\cup B}) = 1 - P(A \\cup B) = 1 - ' +
             pTex(pU) + ' = ' + pTex(nInter)) + '</div>' +
          (dentro
            ? bien('Amb aquestes dades ' + K('P(A \\cap B) = P(A)') + ', cosa que significa que ' + K('A \\subset B') +
                   ': ' + K('A') + ' està enterament dins de ' + K('B') + '. Comprova la monotonia: ' +
                   K(pTex(pA) + ' \\le ' + pTex(pB)) + '. A més ' + K('P(A \\cup B) = P(B) = ' + pTex(pU)) + '.')
            : nota('Aquí ' + K('A') + ' <b>no</b> està contingut en ' + K('B') + ', perquè ' +
                   K('P(A \\cap B) = ' + pTex(pI) + ' \\neq P(A) = ' + pTex(pA)) + '. El criteri és exactament ' +
                   'aquest: ' + K('A \\subset B \\iff P(A \\cap B) = P(A) \\iff P(A \\cup B) = P(B)') + '.')) +
          bien('<b>Control global.</b> ' +
               K('P(A - B) + P(A \\cap B) + P(B - A) + P(\\overline{A} \\cap \\overline{B}) = ' +
                 pTex(dAB) + ' + ' + pTex(pI) + ' + ' + pTex(dBA) + ' + ' + pTex(nInter) + ' = ' +
                 pTex(fSuma(fSuma(dAB, pI), fSuma(dBA, nInter)))) + '.') +
          nota('<b>L\'important de l\'apartat.</b> No cal memoritzar deu fórmules: hi ha <b>dues</b> idees ' +
               '(el contrari i la suma) i un dibuix. Tota la resta es dedueix en el moment sumant i restant ' +
               'regions del diagrama o caselles de la taula.') +
          aviso('<b>Dos errors clàssics.</b> Primer: escriure ' + K('P(\\overline{A} \\cap \\overline{B}) = ' +
                'P(\\overline{A}) \\cdot P(\\overline{B})') + ', que només val si hi ha independència. ' +
                'Segon: confondre <b>incompatible</b> amb <b>independent</b>. Són coses diferents: ' +
                'incompatible és «no poden ocórrer junts» (' + K('P(A \\cap B) = 0') + ') i independent és ' +
                '«saber un no informa de l\'altre» (' + K('P(A \\cap B) = P(A) \\cdot P(B)') + ').');
      });
  };

  /* ==================================================================
     Fin del módulo C: la señal que espera el núcleo para arrancar.
     ================================================================== */
  S.extraC = true;
})();
