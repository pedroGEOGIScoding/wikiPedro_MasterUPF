/* =====================================================================
   est3-applets-a.js · Tema 3 Combinatoria · 2.º Bachillerato
   Módulo A — Introducción al conteo, factorial y variaciones

   Depende de window.EST3 (est3-applets.js).

   Applets registrados aquí (16):
     arbol · multiplicacion · adicion · codigos
     factorial · simplifica · crecimiento
     nym · tresPreguntas · clasificador
     variaciones · variacionesRep · comparaVR · podio · quiniela · complementario

   JavaScript plano, gráficos SVG propios, aritmética BigInt.
   Sin OJS, CDN ni dependencias externas.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST3;
  if (!S) return;
  var R = S.registry;
  var K = S.K, KD = S.KD, esc = S.esc, nc = S.nc, kf = S.kf;
  var bigTxt = S.bigTxt, bigTex = S.bigTex, bigAprox = S.bigAprox;
  var shell = S.shell, resultado = S.resultado, pintaTuplas = S.pintaTuplas;
  var svgWrap = S.svgWrap, txt = S.txt, line = S.line, rect = S.rect,
      circle = S.circle, path = S.path, leyenda = S.leyenda, COL = S.COL;
  var entero = S.entero, elementos = S.elementos;

  var MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  /* Lee "2 3" o "2, 3, 4" y devuelve [2,3] o [2,3,4] */
  function ramas(txt2, maxHojas) {
    var L = String(txt2 || '').trim().split(/[\s,;x·*]+/).filter(Boolean).map(Number);
    if (!L.length || L.some(function (v) { return !Number.isInteger(v) || v < 1; }))
      throw Error('Escriu quantes opcions té cada etapa, separades per espais. Exemple: 2 3');
    if (L.length > 6) throw Error('Màxim 6 etapes perquè l\'arbre es pugui dibuixar.');
    var prod = L.reduce(function (a, b) { return a * b; }, 1);
    if (prod > (maxHojas || 64))
      throw Error('L\'arbre tindria ' + prod + ' branques finals i no cap en pantalla. Prova amb un producte de com a molt ' + (maxHojas || 64) + '.');
    return L;
  }

  /* ==================================================================
     1) arbol — el diagrama de árbol, herramienta previa a todo
     ================================================================== */
  var ESCEN_ARBOL = {
    menu: {
      etapas: '2 3',
      nombres: 'Primer plat | Segon plat',
      ops: 'Amanida, Sopa | Pollastre, Peix, Pasta',
      cap: 'Un menú amb 2 primers i 3 segons: 2 · 3 = 6 menús diferents.'
    },
    monedas: {
      etapas: '2 2 2',
      nombres: 'Tirada 1 | Tirada 2 | Tirada 3',
      ops: 'C, X | C, X | C, X',
      cap: 'Tres llançaments d\'una moneda: 2 · 2 · 2 = 2³ = 8 resultats.'
    },
    ropa: {
      etapas: '3 2',
      nombres: 'Samarreta | Pantalons',
      ops: 'Vermella, Verda, Blava | Vaquer, Xandall',
      cap: 'Tres samarretes i dos pantalons: 3 · 2 = 6 conjunts.'
    },
    ruta: {
      etapas: '3 2 2',
      nombres: 'Casa→Plaça | Plaça→Parc | Parc→Escola',
      ops: 'a, b, c | d, e | f, g',
      cap: 'Camins encadenats: 3 · 2 · 2 = 12 rutes diferents.'
    },
    dado: {
      etapas: '2 6',
      nombres: 'Moneda | Dau',
      ops: 'C, X | 1, 2, 3, 4, 5, 6',
      cap: 'Moneda i dau alhora: 2 · 6 = 12 resultats equiprobables.'
    }
  };

  R.arbol = function (n) {
    shell(n,
      'Diagrama d\'arbre',
      'El diagrama d\'arbre és l\'eina que hi ha <b>abans</b> de qualsevol fórmula: dibuixa tots els casos i en compta un a un. ' +
      'Escriu quantes opcions té cada etapa separades per <b>espais</b>. ' +
      'Exemples vàlids: <code>2 3</code> (dos primers i tres segons), <code>2 2 2</code> (tres llançaments de moneda), <code>3 2 2</code>. ' +
      'En «Noms» i «Opcions» separa les etapes amb la barra <code>|</code> i les opcions de cada etapa amb <b>comes</b>: ' +
      '<code>Amanida, Sopa | Pollastre, Peix, Pasta</code>. ' +
      'Observa com el nombre de branques finals és sempre el <b>producte</b> de les opcions de cada etapa.',
      [
        { id: 'et',  label: 'Opcions per etapa', type: 'text', value: '2 3' },
        { id: 'nom', label: 'Noms de les etapes (separades per |)', type: 'text', value: 'Primer plat | Segon plat' },
        { id: 'ops', label: 'Opcions (etapes amb |, opcions amb comes)', type: 'text', value: 'Amanida, Sopa | Pollastre, Peix, Pasta' },
        { id: 'hojas', label: 'Mostra la llista de resultats finals', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Menú del dia',       apply: function (c) { pon(c, 'menu'); } },
          { label: 'Tres monedes',       apply: function (c) { pon(c, 'monedas'); } },
          { label: 'Samarreta i pantalons',apply: function (c) { pon(c, 'ropa'); } },
          { label: 'Camins encadenats',  apply: function (c) { pon(c, 'ruta'); } },
          { label: 'Moneda i dau',      apply: function (c) { pon(c, 'dado'); } }
        ] }
      ],
      function (v) {
        var L = ramas(v.et, 64);
        var nombres = String(v.nom || '').split('|').map(function (s) { return s.trim(); });
        var opsRaw  = String(v.ops || '').split('|').map(function (s) { return s.trim(); });

        /* Etiquetas de cada etapa: las escritas o, si faltan, automáticas */
        var etiquetas = L.map(function (k, i) {
          var lista = (opsRaw[i] || '').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
          if (lista.length !== k) {
            lista = [];
            for (var j = 0; j < k; j++) lista.push(String.fromCharCode(65 + j) + (i + 1));
          }
          return lista;
        });

        return dibujaArbol(L, nombres, etiquetas, v.hojas);
      });

    function pon(c, k) {
      var e = ESCEN_ARBOL[k];
      c.et.value = e.etapas; c.nom.value = e.nombres; c.ops.value = e.ops;
    }
  };

  /* Dibuja un árbol de izquierda a derecha, con textos grandes. */
  function dibujaArbol(L, nombres, etiquetas, verHojas) {
    var niveles = L.length;
    var hojas = L.reduce(function (a, b) { return a * b; }, 1);

    var W = 1000;
    var filaH = Math.max(26, Math.min(46, 760 / hojas));
    var H = Math.max(240, hojas * filaH + 110);
    var ml = 90, mr = 250, mt = 66, mb = 26;
    var anchoNivel = (W - ml - mr) / niveles;

    var body = '';

    /* Cabecera con el nombre de cada etapa */
    body += rect(0, 0, W, 44, '#f2f7fd', '#cfe0f2', { r: 0, sw: 1 });
    for (var i = 0; i < niveles; i++) {
      var cx = ml + anchoNivel * (i + 0.5);
      var nom = nombres[i] && nombres[i].length ? nombres[i] : 'Etapa ' + (i + 1);
      body += txt(cx, 21, esc(nom), { size: 16, weight: '700', fill: COL.azulOsc });
      body += txt(cx, 38, L[i] + (L[i] === 1 ? ' opció' : ' opcions'), { size: 13.5, fill: '#546e7a' });
      if (i > 0) body += line(ml + anchoNivel * i, 0, ml + anchoNivel * i, H - mb, '#e3ecf5', 1);
    }

    /* Raíz */
    var y0 = mt, yTotal = H - mb - mt;
    var rootY = y0 + yTotal / 2;
    body += circle(ml - 34, rootY, 13, COL.azulOsc, '#fff', 2);
    body += txt(ml - 34, rootY + 30, 'inicio', { size: 13.5, weight: '700', fill: '#546e7a' });

    /* Recorrido recursivo: cada nodo ocupa una franja vertical */
    var caminos = [];
    (function rec(nivel, yIni, yFin, xPrev, yPrev, camino) {
      if (nivel === niveles) { caminos.push({ y: yPrev, c: camino.slice() }); return; }
      var k = L[nivel];
      var alto = (yFin - yIni) / k;
      var x = ml + anchoNivel * (nivel + 0.5);
      for (var j = 0; j < k; j++) {
        var ya = yIni + alto * j, yb = ya + alto;
        var y = (ya + yb) / 2;
        var col = [COL.azul, COL.rojo, COL.verde, COL.naranja, COL.morado, COL.teal][nivel % 6];
        /* rama en codo suave */
        body += path('M' + xPrev + ' ' + yPrev + ' C ' + ((xPrev + x) / 2) + ' ' + yPrev +
                     ', ' + ((xPrev + x) / 2) + ' ' + y + ', ' + x + ' ' + y, col, 1.8);
        var et = etiquetas[nivel][j];
        var w = Math.max(34, et.length * 8.6 + 16);
        var hh = Math.min(26, Math.max(19, alto - 4));
        body += rect(x - w / 2, y - hh / 2, w, hh, '#fff', col, { r: 6, sw: 1.8 });
        body += txt(x, y + hh / 2 - 6.5, esc(et), { size: Math.min(14.5, hh - 6), weight: '700', fill: col });
        camino.push(et);
        rec(nivel + 1, ya, yb, x + w / 2, y, camino);
        camino.pop();
      }
    })(0, y0, y0 + yTotal, ml - 21, rootY, []);

    /* Resultados finales a la derecha */
    if (verHojas) {
      var xh = W - mr + 12;
      body += txt(xh, mt - 22, 'Resultats', { anchor: 'start', size: 15, weight: '700', fill: COL.azulOsc });
      caminos.forEach(function (c, idx) {
        var s = c.c.join(' – ');
        if (s.length > 30) s = s.slice(0, 29) + '…';
        body += line(W - mr - 4, c.y, xh - 4, c.y, '#cfd8dc', 1, '3 3');
        body += txt(xh, c.y + 5, (idx + 1) + '. ' + esc(s),
                    { anchor: 'start', size: Math.min(14, filaH - 6), fill: '#37474f', family: MONO });
      });
    }

    /* Pie con la cuenta */
    body += txt(W / 2, H - 6, esc(L.join(' · ') + ' = ' + hojas + ' branques finals'),
                { size: 16, weight: '700', fill: COL.azulOsc });

    var fig = svgWrap(body, W, H, 'Diagrama d\'arbre amb ' + hojas + ' branques finals');

    var prodTex = L.join(' \\cdot ') + ' = ' + hojas;
    return fig +
      resultado(String(hojas), 'branques finals, és a dir, casos possibles diferents') +
      '<div class="mx-info">Comptar les branques de l\'arbre equival a multiplicar les opcions de cada etapa: ' +
      KD(prodTex) +
      'Aquest és el <b>principi de multiplicació</b>, i tota la combinatòria surt d\'aquí. ' +
      'Les fórmules de variacions, permutacions i combinacions no són més que dreceres per no haver de dibuixar l\'arbre quan és enorme.</div>' +
      '<div class="mx-info"><b>Pensa un moment:</b> si afegeixes una etapa més amb 3 opcions, el total puja en 3 o es multiplica per 3? ' +
      'Proveu-ho escrivint <code>' + esc(L.join(' ')) + ' 3</code> i comprova la teva resposta.</div>';
  }

  /* ==================================================================
     2) multiplicacion — el principio de multiplicación con casillas
     ================================================================== */
  R.multiplicacion = function (n) {
    shell(n,
      'Principi de multiplicació',
      'Quan una tasca es fa per <b>etapes encadenades</b> i totes es realitzen (una <b>i</b> altra <b>i</b> altra), el total és el <b>producte</b>. ' +
      'Escriu les opcions de cada casella separades per espais. Exemples: <code>26 26 10 10</code> (dues lletres i dues xifres), ' +
      '<code>10 10 10 10</code> (un PIN de 4 dígits), <code>2 6</code> (moneda i dau). ' +
      'Aquí no hi ha límit de mida: prova amb nombres grans i observa l\'explosió combinatòria.',
      [
        { id: 'et', label: 'Opcions per casella', type: 'text', value: '26 26 10 10' },
        { type: 'presets', list: [
          { label: 'PIN de 4 dígits',   apply: function (c) { c.et.value = '10 10 10 10'; } },
          { label: 'Matrícula espanyola', apply: function (c) { c.et.value = '10 10 10 10 20 20 20'; } },
          { label: 'Moneda i dau',      apply: function (c) { c.et.value = '2 6'; } },
          { label: 'Menú de 3 plats',   apply: function (c) { c.et.value = '2 3 4'; } },
          { label: 'Contrasenya de 8',    apply: function (c) { c.et.value = '62 62 62 62 62 62 62 62'; } }
        ] }
      ],
      function (v) {
        var L = String(v.et || '').trim().split(/[\s,;x·*]+/).filter(Boolean).map(Number);
        if (!L.length || L.some(function (x) { return !Number.isInteger(x) || x < 1; }))
          throw Error('Escriu enters positius separats per espais. Exemple: 26 26 10 10');
        if (L.length > 20) throw Error('Màxim 20 caselles.');

        var tot = 1n;
        L.forEach(function (x) { tot *= BigInt(x); });

        var slots = '<div class="ap-slots">';
        L.forEach(function (x, i) {
          if (i) slots += '<span class="ap-mul">×</span>';
          slots += '<span class="ap-slot">' + x + '<small>casilla ' + (i + 1) + '</small></span>';
        });
        slots += '<span class="ap-mul">=</span><span class="ap-slot" style="border-color:#e07b00;background:#fff7e6;color:#7a4b00">' +
                 bigTxt(tot) + '<small>total</small></span></div>';

        var apr = bigAprox(tot);
        var nota = apr ? '<div class="mx-info">És aproximadament ' + K(apr) +
                   '. Amb números així ja ningú dibuixa l\'arbre: es multiplica i punt.</div>' : '';

        /* Comparación: cuánto tiempo llevaría probarlas todas a 1000 por segundo */
        var seg = Number(tot) / 1000;
        var tiempo = '';
        if (Number.isFinite(seg) && seg > 1) {
          var u = 'segundos', q = seg;
          if (q > 60) { q /= 60; u = 'minutos'; }
          if (q > 60 && u === 'minutos') { q /= 60; u = 'horas'; }
          if (q > 24 && u === 'horas') { q /= 24; u = 'días'; }
          if (q > 365 && u === 'días') { q /= 365; u = 'anys'; }
          tiempo = '<div class="mx-info"><b>Pensament crític.</b> Si una màquina prova 1 000 combinacions per segon, ' +
                   'trigaria uns <b>' + nc(q, 2) + ' ' + ({ segundos: 'segons', minutos: 'minuts', horas: 'hores', 'días': 'dies' }[u] || u) + '</b> a esgotar-les totes. ' +
                   'Aquesta és exactament la idea sobre la qual se sosté la seguretat d\'una contrasenya.</div>';
        }

        return slots +
          resultado(bigTxt(tot), 'casos possibles diferents') +
          '<div class="mx-info">' + KD('N = ' + L.join(' \\cdot ') + ' = ' + bigTex(tot)) + '</div>' +
          nota + tiempo +
          '<div class="mx-info">La clau per a reconèixer-lo és la conjunció: <b>«i»</b> encadena etapes i es tradueix en <b>multiplicar</b>. ' +
          'Si en l\'enunciat apareix <b>«o»</b> entre opcions excloents, llavors cal <b>sumar</b>: mira l\'applet següent.</div>';
      });
  };

  /* ==================================================================
     3) adicion — sumar o multiplicar, esa es la cuestión
     ================================================================== */
  var CASOS_SUMA = [
    { txt: 'A la carta hi ha 4 primers i 5 segons. Demano un primer <b>i</b> un segon.',
      op: 'x', a: 4, b: 5, expl: 'Les dues etapes es fan les dues: s\'encadenen. Es multiplica.' },
    { txt: 'A la carta hi ha 4 primers i 5 segons. Demano <b>un sol</b> plat, primer <b>o</b> segon.',
      op: '+', a: 4, b: 5, expl: 'És una sola elecció entre dos grups que no se solapen. Se suma.' },
    { txt: 'Un tren surt a les 9 amb 3 vagons lliures i un altre a les 11 amb 5 vagons lliures. Agafo <b>un</b> tren.',
      op: '+', a: 3, b: 5, expl: 'O un o l\'altre: casos excloents. Se suma.' },
    { txt: 'Trieu samarreta entre 3 <b>i</b> pantalons entre 5.',
      op: 'x', a: 3, b: 5, expl: 'Em poso les dues peces: etapes encadenades. Es multiplica.' },
    { txt: 'Un codi comença per una vocal (5 opcions) <b>o</b> per una xifra (10 opcions).',
      op: '+', a: 5, b: 10, expl: 'El primer caràcter és l\'un o l\'altre tipus, mai els dos. Se suma.' },
    { txt: 'Una clau té una vocal (5) seguida d\'una xifra (10).',
      op: 'x', a: 5, b: 10, expl: 'Hi ha dues posicions i ambdues s\'emplenen. Es multiplica.' }
  ];

  R.adicion = function (n) {
    var idx = 0, resp = null;
    var host = n;
    host.classList.add('applet');

    function pinta() {
      var c = CASOS_SUMA[idx];
      var h =
        '<h4 class="mx-title">Applet · Sumar o multiplicar</h4>' +
        '<div class="mx-instr">Llegeix l\'enunciat i decideix si s\'ha de <b>sumar</b> o <b>multiplicar</b>. ' +
        'La pista està en la conjunció: <b>«i»</b> (es fan les dues coses) porta a multiplicar; ' +
        '<b>«o»</b> entre casos excloents porta a sumar. Prem la teva resposta i després passa al següent.</div>' +
        '<div class="ap-enun">' + c.txt + '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-r="+">Se sumen: ' + c.a + ' + ' + c.b + '</button>' +
          '<button type="button" class="ap-chip" data-r="x">Es multipliquen: ' + c.a + ' · ' + c.b + '</button>' +
          '<button type="button" class="ap-chip" data-n="1">Següent enunciat</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';
      host.innerHTML = h;
      var out = host.querySelector('.mx-out');

      if (resp) {
        var ok = resp === c.op;
        var val = c.op === '+' ? (c.a + c.b) : (c.a * c.b);
        var mal = c.op === '+' ? (c.a * c.b) : (c.a + c.b);
        out.innerHTML =
          '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + (ok ? 'Correcte.' : 'No és aquesta.') + '</div>' +
          '<div class="mx-info">' + c.expl + ' El resultat és <b>' + val + '</b>' +
          (c.op === '+' ? ' (' + c.a + ' + ' + c.b + '), no ' + mal + '.' : ' (' + c.a + ' · ' + c.b + '), no ' + mal + '.') +
          '</div>' +
          '<div class="mx-info">Regla general: ' +
          KD('\\text{casos excloents} \\Rightarrow n_1 + n_2 \\qquad \\text{etapes encadenades} \\Rightarrow n_1 \\cdot n_2') +
          '</div>';
        S.tex(out);
      } else {
        out.innerHTML = '<div class="mx-info">Tria una de les dues opcions.</div>';
      }

      host.querySelectorAll('[data-r]').forEach(function (b) {
        b.addEventListener('click', function () { resp = b.dataset.r; pinta(); });
      });
      host.querySelectorAll('[data-n]').forEach(function (b) {
        b.addEventListener('click', function () {
          idx = (idx + 1) % CASOS_SUMA.length; resp = null; pinta();
        });
      });
    }
    pinta();
  };

  /* ==================================================================
     4) codigos — construir códigos por tramos, con y sin repetición
     ================================================================== */
  R.codigos = function (n) {
    shell(n,
      'Constructor de codis',
      'Construeix un codi triant quants caràcters té i de quin alfabet surten. ' +
      'Marca la casella si <b>no</b> es pot repetir cap caràcter. ' +
      'Exemple per a començar: alfabet de 10 (les xifres), longitud 4, amb repetició → ' +
      'els 10 000 PIN possibles. Treu la repetició i baixen a 5 040.',
      [
        { id: 'nn',  label: 'Mida de l\'alfabet (n)', type: 'number', min: 1, max: 200, value: 10 },
        { id: 'mm',  label: 'Longitud del codi (m)',  type: 'number', min: 0, max: 40,  value: 4 },
        { id: 'rep', label: 'Prohibeix repetir caràcters', type: 'check', value: false },
        { type: 'presets', list: [
          { label: 'PIN de 4 xifres',        apply: function (c) { c.nn.value = 10; c.mm.value = 4;  c.rep.checked = false; } },
          { label: 'Lletres de l\'alfabet',    apply: function (c) { c.nn.value = 26; c.mm.value = 3;  c.rep.checked = false; } },
          { label: 'Quinzena de 14',         apply: function (c) { c.nn.value = 3;  c.mm.value = 14; c.rep.checked = false; } },
          { label: 'Podi de 8 atletes',     apply: function (c) { c.nn.value = 8;  c.mm.value = 3;  c.rep.checked = true; } },
          { label: 'Contrasenya de 8',        apply: function (c) { c.nn.value = 62; c.mm.value = 8;  c.rep.checked = false; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 1, 200, 'La mida de l\'alfabet');
        var mm = entero(v.mm, 0, 40, 'La longitud');
        var sinRep = !!v.rep;

        var tot, formula, nombre;
        if (sinRep) {
          if (mm > nn) throw Error('Sense repetició no pots formar un codi de ' + mm + ' caràcters amb només ' + nn + ' símbols diferents. Puja n, baixa m o permet repetir.');
          tot = S.V(nn, mm);
          nombre = 'Variacions sense repetició';
          formula = 'V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = ' +
                    (mm > 0 ? desarrolloDesc(nn, mm) + ' = ' : '') + bigTex(tot);
        } else {
          tot = S.VR(nn, mm);
          nombre = 'Variacions amb repetició';
          formula = 'VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(tot);
        }

        var slots = '<div class="ap-slots">';
        for (var i = 0; i < Math.min(mm, 14); i++) {
          if (i) slots += '<span class="ap-mul">×</span>';
          slots += '<span class="ap-slot">' + (sinRep ? (nn - i) : nn) + '<small>pos. ' + (i + 1) + '</small></span>';
        }
        if (mm > 14) slots += '<span class="ap-mul">×</span><span class="ap-slot">…<small>fins a ' + mm + '</small></span>';
        slots += '</div>';

        var comparo = '';
        if (mm <= nn && mm > 0) {
          var conRep = S.VR(nn, mm), sinR = S.V(nn, mm);
          var perdida = Number(conRep - sinR) / Number(conRep) * 100;
          comparo = '<div class="ap-grid2">' +
            '<div class="ap-card"><div class="ap-card-tit">Amb repetició</div>' +
              resultado(bigTxt(conRep), 'codis') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">Sense repetició</div>' +
              resultado(bigTxt(sinR), 'codis') + '</div>' +
            '</div>' +
            '<div class="mx-info">Prohibir la repetició elimina el <b>' + nc(perdida, 1) +
            ' %</b> dels codis. La primera posició continua tenint ' + nn +
            ' opcions, però cada posició següent perd una.</div>';
        }

        var muestra = '';
        if (mm >= 1 && mm <= 4 && nn <= 6) {
          var elems = [];
          for (var j = 0; j < nn; j++) elems.push(nn <= 10 ? String(j) : String.fromCharCode(65 + j));
          var t = S.tuplas(elems, mm, sinRep ? 'V' : 'VR', 200);
          muestra = '<div class="mx-info">Els ' + (t.truncada ? 'primers ' : '') +
                    'codis, un a un:</div>' + pintaTuplas(t, '');
        }

        return '<div class="mx-info"><b>' + nombre + '</b></div>' + slots +
          resultado(bigTxt(tot), 'codis diferents') +
          '<div class="mx-info">' + KD(formula) + '</div>' +
          comparo + muestra;
      });
  };

  /* Escribe n(n-1)(n-2)… con como mucho 8 factores visibles */
  function desarrolloDesc(nn, mm) {
    if (mm === 0) return '1';
    var f = [];
    for (var i = 0; i < Math.min(mm, 8); i++) f.push(String(nn - i));
    var s = f.join(' \\cdot ');
    if (mm > 8) s += ' \\cdots ' + (nn - mm + 1);
    return s;
  }

  /* ==================================================================
     5) factorial — la calculadora de factoriales
     ================================================================== */
  R.factorial = function (n) {
    shell(n,
      'El factorial pas a pas',
      'El factorial d\'un nombre natural és el producte de tots els naturals des d\'1 fins a ell: ' +
      '$n! = n\\cdot(n-1)\\cdot(n-2)\\cdots 2\\cdot 1$. ' +
      'Mou el control lliscant o escriu un nombre entre 0 i 100. ' +
      'Fixa\'t en dues coses: en el desenvolupament complet, i en la velocitat brutal a la qual creix el resultat.',
      [
        { id: 'nn', label: 'n', type: 'range', min: 0, max: 100, step: 1, value: 5 },
        { type: 'presets', list: [
          { label: 'n = 0 (el cas rar)', apply: function (c) { c.nn.value = 0; } },
          { label: 'n = 5',  apply: function (c) { c.nn.value = 5; } },
          { label: 'n = 10', apply: function (c) { c.nn.value = 10; } },
          { label: 'n = 11 (els 11 de l\'equip)', apply: function (c) { c.nn.value = 11; } },
          { label: 'n = 52 (la baralla de pòquer)', apply: function (c) { c.nn.value = 52; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 0, 100, 'n');
        var val = S.fact(nn);

        var des;
        if (nn === 0) {
          des = '0! = 1';
        } else if (nn <= 12) {
          var f = [];
          for (var i = nn; i >= 1; i--) f.push(i);
          des = nn + '! = ' + f.join(' \\cdot ') + ' = ' + bigTex(val);
        } else {
          des = nn + '! = ' + nn + ' \\cdot ' + (nn - 1) + ' \\cdot ' + (nn - 2) + ' \\cdots 2 \\cdot 1 = ' + bigTex(val);
        }

        /* Recurrencia n! = n · (n-1)! */
        var rec = nn >= 1
          ? '<div class="mx-info">I amb la definició recursiva surt el mateix: ' +
            KD(nn + '! = ' + nn + ' \\cdot ' + (nn - 1) + '! = ' + nn + ' \\cdot ' + bigTex(S.fact(nn - 1)) + ' = ' + bigTex(val)) +
            '</div>'
          : '';

        /* Nota sobre 0! */
        var nota0 = nn === 0
          ? '<div class="mx-info"><b>Per què $0!=1$?</b> No és un capritx. Si a $n! = n\\cdot(n-1)!$ posem $n=1$ ' +
            'queda $1! = 1\\cdot 0!$, i com $1!=1$, forçosament $0!=1$. ' +
            'A més, hi ha exactament <b>una</b> forma d\'ordenar el conjunt buit: no fer res. ' +
            'Sense aquest conveni, la fórmula $C_{n,n} = \\dfrac{n!}{n!\\,0!}$ no donaria 1 i totes les taules es trencarien.</div>'
          : '';

        var cifras = val.toString().length;
        var apr = bigAprox(val);
        var tam = '<div class="ap-kvs">' +
          '<span class="ap-kv">Xifres del resultat: <b>' + cifras + '</b></span>' +
          (apr ? '<span class="ap-kv">Aproximadament ' + K(apr) + '</span>' : '') +
          '</div>';

        /* Barra de crecimiento comparada con 10^cifras */
        var esc2 = '';
        if (nn >= 20) {
          esc2 = '<div class="mx-info"><b>Per a fer-se una idea.</b> S\'estima que l\'univers observable té de l\'ordre de ' +
                 K('10^{80}') + ' àtoms. ' +
                 (cifras > 80
                   ? 'El teu ' + nn + '! ja supera aquesta xifra: hi ha més ordenacions possibles que àtoms.'
                   : 'El teu ' + nn + '! té ' + cifras + ' xifres, encara per sota.') +
                 ' Amb 52 cartes, remenar bé una baralla produeix una ordenació que probablement mai abans ha existit.</div>';
        }

        return resultado(bigTxt(val), nn + '! · el nombre de maneres d\'ordenar ' + nn + ' objectes diferents') +
          '<div class="mx-info">' + KD(des) + '</div>' + rec + nota0 + tam + esc2 +
          '<div class="mx-info"><b>Compte amb un error molt comú:</b> $n!$ <u>no</u> és el mateix que $n\\cdot n$, ' +
          'ni $(a+b)! = a! + b!$, ni $(a\\cdot b)! = a!\\cdot b!$. ' +
          'Comprova-ho: $3! + 4! = 6 + 24 = 30$, mentre que $7! = 5\\,040$.</div>';
      });
  };

  /* ==================================================================
     6) simplifica — cocientes de factoriales sin calcularlos enteros
     ================================================================== */
  R.simplifica = function (n) {
    shell(n,
      'Simplificar quocients de factorials',
      'Gairebé mai cal desenvolupar un factorial sencer. En un quocient, la part de sota <b>es cancel·la</b> amb la de dalt ' +
      'i només sobreviuen uns pocs factors. Tria $n$ i $k$ i observa la cancel·lació en color. ' +
      'Exemple clàssic: $\\dfrac{8!}{5!}$ no obliga a calcular $8!=40\\,320$; n\'hi ha prou amb $8\\cdot 7\\cdot 6 = 336$.',
      [
        { id: 'nn', label: 'n (a dalt)', type: 'number', min: 0, max: 60, value: 8 },
        { id: 'mm', label: 'k (a baix, es cancel·la fins aquí)', type: 'number', min: 0, max: 60, value: 5 },
        { type: 'presets', list: [
          { label: '8! / 5!',   apply: function (c) { c.nn.value = 8;  c.mm.value = 5; } },
          { label: '10! / 7!',  apply: function (c) { c.nn.value = 10; c.mm.value = 7; } },
          { label: '22! / 19!', apply: function (c) { c.nn.value = 22; c.mm.value = 19; } },
          { label: '49! / 43!', apply: function (c) { c.nn.value = 49; c.mm.value = 43; } },
          { label: 'n! / n! = 1', apply: function (c) { c.nn.value = 12; c.mm.value = 12; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 0, 60, 'n');
        var kk = entero(v.mm, 0, 60, 'k');
        if (kk > nn) throw Error('Perquè la simplificació sigui neta cal k ≤ n. Prova amb k = ' + nn + ' o menys.');

        var q = S.descendente(nn, nn - kk);

        /* Desarrollo con la cola tachada */
        var arriba = '', i;
        var visiblesArriba = Math.min(nn, 12);
        var partes = [];
        for (i = nn; i > nn - Math.min(nn - kk, 8) && i >= 1; i--) partes.push('\\textcolor{#0d47a1}{' + i + '}');
        if (nn - kk > 8) partes.push('\\cdots');
        if (kk >= 1) {
          partes.push('\\cancel{' + kk + '}');
          if (kk >= 2) partes.push('\\cancel{' + (kk - 1) + '}');
          if (kk >= 3) partes.push('\\cdots');
          if (kk >= 3) partes.push('\\cancel{1}');
        }
        arriba = partes.join(' \\cdot ');

        var abajo = kk === 0 ? '1' :
          (kk <= 3 ? (function () { var f = []; for (var j = kk; j >= 1; j--) f.push('\\cancel{' + j + '}'); return f.join(' \\cdot '); })()
                   : '\\cancel{' + kk + '} \\cdot \\cancel{' + (kk - 1) + '} \\cdots \\cancel{1}');

        var sobreviven = [];
        for (i = nn; i > kk; i--) sobreviven.push(i);
        var sobreTex = sobreviven.length === 0 ? '1'
          : (sobreviven.length <= 8 ? sobreviven.join(' \\cdot ')
             : sobreviven.slice(0, 6).join(' \\cdot ') + ' \\cdots ' + sobreviven[sobreviven.length - 1]);

        var faltaCancel = '';
        var tex1 = '\\dfrac{' + nn + '!}{' + kk + '!} = \\dfrac{' + arriba + '}{' + abajo + '} = ' +
                   sobreTex + ' = ' + bigTex(q);

        var cuenta = nn - kk;
        var nota = cuenta === 0
          ? '<div class="mx-info">Quan $n = k$ es cancel·la absolutament tot i el quocient val <b>1</b>. Per això $C_{n,n}=1$.</div>'
          : '<div class="mx-info">Sobreviuen exactament <b>' + cuenta + '</b> factor' + (cuenta === 1 ? '' : 'es') +
            ', els ' + cuenta + ' primers comptant cap avall des de ' + nn + '. ' +
            'Això és just la definició de $V_{' + nn + ',' + cuenta + '}$: ' +
            K('V_{' + nn + ',' + cuenta + '} = \\dfrac{' + nn + '!}{' + kk + '!} = ' + bigTex(q)) + '</div>';

        var comparo = '';
        if (nn <= 25) {
          comparo = '<div class="ap-kvs">' +
            '<span class="ap-kv">' + nn + '! = <b>' + bigTxt(S.fact(nn)) + '</b></span>' +
            '<span class="ap-kv">' + kk + '! = <b>' + bigTxt(S.fact(kk)) + '</b></span>' +
            '<span class="ap-kv">Quocient = <b>' + bigTxt(q) + '</b></span></div>';
        } else {
          comparo = '<div class="mx-info">Aquí ni tan sols val la pena escriure ' + nn +
                    '!: té ' + S.fact(nn).toString().length + ' xifres. Amb la cancel·lació n\'hi ha prou amb ' + cuenta + ' multiplicaciones.</div>';
        }

        return resultado(bigTxt(q), 'valor del quocient') +
          '<div class="mx-info">' + KD(tex1) + '</div>' + nota + comparo + faltaCancel +
          '<div class="mx-info"><b>Truc d\'examen.</b> Davant $\\dfrac{n!}{(n-m)!}$, no calculis cap factorial: ' +
          'escriu directament $m$ factors decreixents començant per $n$. És més ràpid i no et passes de la calculadora.</div>';
      });
  };

  /* ==================================================================
     7) crecimiento — el factorial frente a las otras velocidades
     ================================================================== */
  R.crecimiento = function (n) {
    shell(n,
      'La velocitat del factorial',
      'Compara com creixen quatre funcions en augmentar $n$: la lineal $n$, la quadràtica $n^2$, l\'exponencial $2^n$ i el factorial $n!$. ' +
      'L\'eix vertical està a <b> logarítmica</b> (cada marca multiplica per 10) perquè d\'altra manera el factorial es sortiria del paper immediatament. ' +
      'Mou el control lliscant fins a 20 i observa com el factorial avança tots els altres.',
      [
        { id: 'nn', label: 'n màxim', type: 'range', min: 4, max: 25, step: 1, value: 14 },
        { id: 'ver2n', label: 'Mostra 2 elevat a n', type: 'check', value: true },
        { id: 'vern2', label: 'Mostra n al quadrat', type: 'check', value: true }
      ],
      function (v) {
        var N = entero(v.nn, 4, 25, 'n màxim');
        var W = 980, H = 480, ml = 88, mr = 210, mt = 34, mb = 62;

        var series = [];
        series.push({ nom: 'n! (factorial)', col: COL.rojo, f: function (k) { return Number(S.fact(k)); } });
        if (v.ver2n) series.push({ nom: '2 elevat a n', col: COL.morado, f: function (k) { return Math.pow(2, k); } });
        if (v.vern2) series.push({ nom: 'n al quadrat', col: COL.teal, f: function (k) { return k * k || 1; } });
        series.push({ nom: 'n (lineal)', col: COL.gris, f: function (k) { return k || 1; } });

        var maxLog = Math.log10(Number(S.fact(N))) || 1;
        var topDec = Math.ceil(maxLog);
        var body = '';

        var PX = function (k) { return ml + (k / N) * (W - ml - mr); };
        var PY = function (val) {
          var l = Math.log10(Math.max(val, 1));
          return H - mb - (l / topDec) * (H - mt - mb);
        };

        /* Rejilla horizontal: potencias de 10 */
        var paso = Math.max(1, Math.ceil(topDec / 9));
        for (var d = 0; d <= topDec; d += paso) {
          var y = PY(Math.pow(10, d));
          body += line(ml, y, W - mr, y, '#e8eef3', 1);
          body += '<text x="' + (ml - 10) + '" y="' + (y + 5) + '" text-anchor="end" font-size="13.5" fill="#546e7a">10' +
                  '<tspan dy="-6" font-size="10.5">' + d + '</tspan></text>';
        }
        /* Rejilla vertical */
        var pasoX = N <= 12 ? 1 : (N <= 20 ? 2 : 5);
        for (var k = 0; k <= N; k += pasoX) {
          body += line(PX(k), mt, PX(k), H - mb, '#f1f5f8', 1);
          body += txt(PX(k), H - mb + 22, String(k), { size: 14, fill: '#546e7a' });
        }

        /* Ejes */
        body += line(ml, mt, ml, H - mb, COL.eje, 1.8);
        body += line(ml, H - mb, W - mr, H - mb, COL.eje, 1.8);
        body += txt((ml + W - mr) / 2, H - 18, 'n', { size: 17, weight: '700', fill: '#37474f' });
        body += '<text x="24" y="' + ((mt + H - mb) / 2) + '" transform="rotate(-90 24 ' +
                ((mt + H - mb) / 2) + ')" text-anchor="middle" font-size="15" font-weight="700" fill="#37474f">valor (escala logarítmica)</text>';

        /* Curvas */
        series.forEach(function (s) {
          var d2 = '';
          for (var k2 = 1; k2 <= N; k2++) {
            d2 += (k2 === 1 ? 'M' : 'L') + PX(k2).toFixed(1) + ' ' + PY(s.f(k2)).toFixed(1) + ' ';
          }
          body += path(d2, s.col, 3);
          for (var k3 = 1; k3 <= N; k3++) {
            if (N <= 16 || k3 % 2 === 0 || k3 === N) body += circle(PX(k3), PY(s.f(k3)), 4, s.col, '#fff', 1.4);
          }
          body += txt(W - mr + 12, PY(s.f(N)) + 5, esc(s.nom),
                      { anchor: 'start', size: 14.5, weight: '700', fill: s.col });
        });

        var fig = svgWrap(body, W, H, 'Comparació del creixement de n, n al quadrat, 2 elevat a n i n factorial');

        /* Tabla numérica */
        var h = '<table class="ap-tbl ap-cmb"><thead><tr><th>n</th><th>n²</th><th>2ⁿ</th><th>n!</th></tr></thead><tbody>';
        var muestras = [];
        for (var q = 1; q <= N; q++) if (N <= 12 || q % Math.ceil(N / 10) === 0 || q === N) muestras.push(q);
        muestras.forEach(function (q2) {
          h += '<tr><th>' + q2 + '</th><td class="ap-num">' + (q2 * q2) + '</td>' +
               '<td class="ap-num">' + bigTxt(2n ** BigInt(q2)) + '</td>' +
               '<td class="ap-num">' + bigTxt(S.fact(q2)) + '</td></tr>';
        });
        h += '</tbody></table>';

        return fig + h +
          '<div class="mx-info"><b>Lectura crítica.</b> Fins a $n=3$ el factorial va per darrere de $2^n$; a partir de $n=4$ l\'avança i ja no el deixa anar. ' +
          'Amb $n=20$ el factorial ja és uns $2{,}3$ bilions de vegades més gran que $2^{20}$, ' +
          'és a dir, més de $2\\cdot 10^{12}$ vegades. ' +
          'Per això els problemes que exigeixen «provar totes les ordenacions» es tornen impossibles de seguida, fins i tot per a un ordinador.</div>';
      });
  };

  /* ==================================================================
     8) nym — quién es n y quién es m
     ================================================================== */
  var CASOS_NYM = [
    { t: 'En una carrera participen <b>8 atletes</b> i volem saber de quantes formes pot quedar el <b>podi</b> (or, plata i bronze).',
      n: 8, m: 3, dn: 'els 8 atletes que poden ser triats', dm: 'els 3 llocs del podi que es reparteixen' },
    { t: 'En una classe de <b>22 alumnes</b> es trien <b>delegat, subdelegat i tresorer</b>.',
      n: 22, m: 3, dn: 'els 22 alumnes disponibles', dm: 'els 3 càrrecs que es cobreixen' },
    { t: 'Amb les lletres de la paraula <b>CALOR</b> formem claus de <b>3 lletres</b> diferents.',
      n: 5, m: 3, dn: 'les 5 lletres C, A, L, O, R', dm: 'les 3 posicions de la clau' },
    { t: 'A la <b>Loteria Primitiva</b> es trien <b>6 nombres</b> de l\'1 al <b>49</b>.',
      n: 49, m: 6, dn: 'els 49 números del bombo', dm: 'els 6 números que marques' },
    { t: 'Una <b>travessa</b> de <b>14 partits</b> s\'omple amb els signes <b>1, X, 2</b>.',
      n: 3, m: 14, dn: 'els 3 signes disponibles', dm: 'els 14 partits que cal emplenar' },
    { t: 'D\'un grup de <b>7 amics</b> cal triar <b>3</b> per a fer una fotografia, sense importar l\'ordre.',
      n: 7, m: 3, dn: 'els 7 amics', dm: 'els 3 que surtin a la foto' },
    { t: 'Formem nombres de <b>dues xifres</b> amb els dígits <b>1, 2 i 3</b>, podent repetir.',
      n: 3, m: 2, dn: 'els dígits 1, 2 i 3', dm: 'les 2 xifres del número' },
    { t: 'Es col·loquen <b>5 persones</b> en un banc, <b>totes</b> elles.',
      n: 5, m: 5, dn: 'les 5 persones', dm: 'les 5 posicions: aquí m = n' }
  ];

  R.nym = function (n) {
    var idx = 0, mostrado = false;
    n.classList.add('applet');

    function pinta() {
      var c = CASOS_NYM[idx];
      n.innerHTML =
        '<h4 class="mx-title">Applet · Identificar la n i la m</h4>' +
        '<div class="mx-instr">Abans de tocar cap fórmula cal respondre a dues preguntes: ' +
        'Quants elements hi ha <b>al magatzem</b>? (aquesta és la <b>n</b>) i quants <b>agafo o col·loco</b>? (aquesta és la <b>m</b>). ' +
        'Frase per a recordar-ho: <b>«la n és d\'on tries i la m és quants tries»</b>. ' +
        'Escriu la teva resposta a les caselles i prem Comprova.</div>' +
        '<div class="ap-enun">' + c.t + '</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>n · elements disponibles</span>' +
            '<input class="mx-in" type="number" id="nyn"></label>' +
          '<label class="mx-field"><span>m · quants es trien o col·loquen</span>' +
            '<input class="mx-in" type="number" id="nym2"></label>' +
        '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="comp">Comprova</button>' +
          '<button type="button" class="ap-chip" data-a="sig">Següent enunciat</button>' +
        '</div>' +
        '<div class="mx-out ap-out"><div class="mx-info">Emplena les dues caselles.</div></div>';

      var out = n.querySelector('.mx-out');
      var inN = n.querySelector('#nyn'), inM = n.querySelector('#nym2');

      n.querySelector('[data-a="comp"]').addEventListener('click', function () {
        var a = Number(inN.value), b = Number(inM.value);
        var okN = a === c.n, okM = b === c.m;
        out.innerHTML =
          '<div class="ap-kvs">' +
            '<span class="ap-kv">n: <span class="ap-badge ' + (okN ? 'si">correcte' : 'no">és ' + c.n) + '</span></span>' +
            '<span class="ap-kv">m: <span class="ap-badge ' + (okM ? 'si">correcte' : 'no">és ' + c.m) + '</span></span>' +
          '</div>' +
          '<div class="mx-info"><b>n = ' + c.n + '</b>: ' + c.dn + '.<br>' +
          '<b>m = ' + c.m + '</b>: ' + c.dm + '.</div>' +
          (c.n === c.m
            ? '<div class="mx-info">Quan $m = n$ es col·loquen <b>tots</b> els elements: estem en el terreny de les <b>permutacions</b>.</div>'
            : (c.m > c.n
               ? '<div class="mx-info">Aquí $m > n$. Només és possible perquè els elements es <b>repeteixen</b>: estem en variacions amb repetició.</div>'
               : '')) ;
        S.tex(out);
      });
      n.querySelector('[data-a="sig"]').addEventListener('click', function () {
        idx = (idx + 1) % CASOS_NYM.length; pinta();
      });
    }
    pinta();
  };

  /* ==================================================================
     9) tresPreguntas — el árbol de decisión que elige la fórmula
     ================================================================== */
  R.tresPreguntas = function (n) {
    shell(n,
      'Les tres preguntes que trien la fórmula',
      'Tota la combinatòria es decideix amb tres preguntes. Contesta-les amb els desplegables i l\'applet et diu quina fórmula toca, ' +
      'per què, i quant val amb els $n$ i $m$ que escriguis. Prova-les totes: són només cinc combinacions útils.',
      [
        { id: 'todos', label: '1) Entren tots els elements?', type: 'select', value: 'no', options: [
          { value: 'no', label: 'No, només trieu uns quants (m < n)' },
          { value: 'si', label: 'Sí, useu-ho tot (m = n)' }
        ] },
        { id: 'orden', label: '2) Importa l\'ORDRE?', type: 'select', value: 'si', options: [
          { value: 'si', label: 'Sí, canviar l\'ordre dona un cas diferent' },
          { value: 'no', label: 'No, només importa qui són' }
        ] },
        { id: 'repite', label: '3) Es poden REPETIR elements?', type: 'select', value: 'no', options: [
          { value: 'no', label: 'No, cada element apareix com a molt una vegada' },
          { value: 'si', label: 'Sí, un element pot sortir diverses vegades' }
        ] },
        { id: 'nn', label: 'n', type: 'number', min: 0, max: 60, value: 8 },
        { id: 'mm', label: 'm', type: 'number', min: 0, max: 30, value: 3 }
      ],
      function (v) {
        var nn = entero(v.nn, 0, 60, 'n'), mm = entero(v.mm, 0, 30, 'm');
        var todos = v.todos === 'si', orden = v.orden === 'si', rep = v.repite === 'si';

        var nombre, sim, formula, calc, expl, aviso = '';

        if (todos) {
          if (rep) {
            nombre = 'Permutacions amb repetició';
            sim = 'P_n^{a,b,c,\\dots}';
            formula = 'P_n^{a,b,\\dots} = \\dfrac{n!}{a!\\,b!\\cdots}';
            calc = null;
            expl = 'Es col·loquen tots els elements, però alguns són idèntics entre si. ' +
                   'Es divideix pel factorial de cada repetició perquè intercanviar dues còpies iguals no crea un cas nou. ' +
                   'Necessito saber quantes vegades es repeteix cada element: usa l\'applet específic.';
          } else {
            nombre = 'Permutacions (ordinàries)';
            sim = 'P_n';
            formula = 'P_{' + nn + '} = ' + nn + '! = ' + bigTex(S.fact(nn));
            calc = S.fact(nn);
            expl = 'Es col·loquen els ' + nn + ' elements, tots diferents, i només canvia l\'ordre.';
            if (mm !== nn) aviso = 'Has dit que hi entren tots, de manera que aquí $m$ no intervé: el resultat només depèn de $n$.';
          }
        } else if (orden) {
          if (rep) {
            nombre = 'Variacions amb repetició';
            sim = 'VR_{n,m}';
            try { calc = S.VR(nn, mm); formula = 'VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'VR_{n,m} = n^m'; }
            expl = 'Importa l\'ordre i els elements es poden repetir. Cadascuna de les ' + mm +
                   ' posicions té sempre les mateixes ' + nn + ' opcions.';
            aviso = 'És el <b>únic</b> cas en què $m$ pot ser més gran que $n$.';
          } else {
            nombre = 'Variacions sense repetició';
            sim = 'V_{n,m}';
            try { calc = S.V(nn, mm); formula = 'V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'V_{n,m} = \\dfrac{n!}{(n-m)!}'; aviso = e.message; }
            expl = 'Importa l\'ordre i no es repeteix. La primera posició té ' + nn +
                   ' opcions, la segona ' + (nn - 1) + ', i així ' + mm + ' vegades.';
          }
        } else {
          if (rep) {
            nombre = 'Combinacions amb repetició (ampliació)';
            sim = 'CR_{n,m}';
            try { calc = S.CR(nn, mm); formula = 'CR_{' + nn + ',' + mm + '} = \\dbinom{' + (nn + mm - 1) + '}{' + mm + '} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'CR_{n,m} = \\dbinom{n+m-1}{m}'; }
            expl = 'No importa l\'ordre i es pot repetir: és el cas de «tres boles de gelat de set sabors, es pot repetir sabor».';
            aviso = 'Aquest cas queda fora del temari bàsic, però convé saber que existeix.';
          } else {
            nombre = 'Combinacions';
            sim = 'C_{n,m}';
            try { calc = S.C(nn, mm); formula = 'C_{' + nn + ',' + mm + '} = \\dbinom{' + nn + '}{' + mm + '} = \\dfrac{' + nn + '!}{' + mm + '!\\,(' + nn + '-' + mm + ')!} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'C_{n,m} = \\dfrac{n!}{m!\\,(n-m)!}'; aviso = e.message; }
            expl = 'No importa l\'ordre i no es repeteix: només compta <b>els qui</b> formen el grup, no en quin ordre van sortir.';
          }
        }

        /* Esquema visual del recorrido */
        var W = 1020, H = 250, body = '';
        var pasos = [
          { p: 'Tots?',    r: todos ? 'Sí' : 'No' },
          { p: 'Ordre?',    r: todos ? '—' : (orden ? 'Sí' : 'No') },
          { p: 'Repeteix?',  r: rep ? 'Sí' : 'No' }
        ];
        var bw = 190, gap = 46, x0 = 40;
        pasos.forEach(function (p, i) {
          var x = x0 + i * (bw + gap), y = 62;
          body += rect(x, y, bw, 84, '#f2f7fd', COL.azul, { sw: 2.2 });
          body += txt(x + bw / 2, y + 34, esc(p.p), { size: 19, weight: '700', fill: COL.azulOsc });
          body += txt(x + bw / 2, y + 64, esc(p.r), { size: 18, weight: '800', fill: p.r === 'Sí' ? COL.verde : (p.r === 'No' ? COL.rojo : COL.gris) });
          if (i < 2) {
            var xa = x + bw + 6, xb = x + bw + gap - 6;
            body += line(xa, y + 42, xb, y + 42, COL.gris, 2.4);
            body += path('M' + (xb - 10) + ' ' + (y + 36) + ' L' + xb + ' ' + (y + 42) + ' L' + (xb - 10) + ' ' + (y + 48), COL.gris, 2.4);
          }
        });
        var xr = x0 + 3 * (bw + gap);
        body += line(xr - 40, 104, xr - 8, 104, COL.naranja, 2.4);
        body += rect(xr - 4, 62, 250, 84, '#fff7e6', COL.naranja, { sw: 2.4 });
        body += txt(xr + 121, 96, esc(nombre.split(' ')[0]), { size: 19, weight: '800', fill: '#7a4b00' });
        body += txt(xr + 121, 124, esc(nombre.split(' ').slice(1).join(' ') || '—'), { size: 15, fill: '#7a4b00' });
        body += txt(W / 2, 32, 'Recorregut de decisió', { size: 17, weight: '700', fill: '#37474f' });
        body += txt(W / 2, 196, 'La resposta a les tres preguntes determina la fórmula sense ambigüitat',
                    { size: 14.5, fill: '#546e7a' });

        return svgWrap(body, W, H, 'Esquema de decisió de la fórmula combinatòria') +
          '<div class="mx-info"><b>' + esc(nombre) + '</b> · símbol ' + K(sim) + '</div>' +
          (calc !== null ? resultado(bigTxt(calc), 'agrupacions diferents') : '') +
          '<div class="mx-info">' + KD(formula) + '</div>' +
          '<div class="mx-info">' + expl + '</div>' +
          (aviso ? '<div class="mx-info"><b>Alerta:</b> ' + aviso + '</div>' : '');
      });
  };

  /* ==================================================================
     10) clasificador — reconocer el tipo en enunciados reales
     ================================================================== */
  var BANCO_TIPO = [
    { t: 'De 8 atletes, de quantes formes es pot formar el podi d\'or, plata i bronze?',
      k: 'V', n: 8, m: 3, why: 'Importa l\'ordre (no és el mateix l\'or que el bronze) i ningú repeteix lloc.' },
    { t: 'Quants números de 2 xifres es poden formar amb els dígits 1, 2 i 3, podent repetir?',
      k: 'VR', n: 3, m: 2, why: 'El 12 i el 21 són diferents (importa l\'ordre) i el 22 és vàlid (es repeteix).' },
    { t: 'De quantes formes poden asseure\'s 5 persones en un banc de 5 places?',
      k: 'P', n: 5, m: 5, why: 'Entren totes les persones i només canvia l\'ordre.' },
    { t: 'De 7 amics cal triar 3 per a un equip. Quants equips diferents hi ha?',
      k: 'C', n: 7, m: 3, why: 'Un equip no canvia segons l\'ordre en què diguis els noms: no importa l\'ordre.' },
    { t: 'Quantes travesses diferents de 14 partits es poden emplenar amb 1, X i 2?',
      k: 'VR', n: 3, m: 14, why: 'Cada partit té 3 signes i l\'ordre dels partits està fixat. Els signes es repeteixen.' },
    { t: 'Quantes apostes diferents hi ha en la Primitiva triant 6 números de l\'1 al 49?',
      k: 'C', n: 49, m: 6, why: 'La butlleta és la mateixa encara que marques els números en un altre ordre, i no es repeteix cap.' },
    { t: 'Amb les lletres de CALOR, quantes claus de 3 lletres diferents es poden formar?',
      k: 'V', n: 5, m: 3, why: 'CAL i LAC són claus diferents, i no es repeteix cap lletra.' },
    { t: 'De quantes maneres es poden ordenar els 6 llibres d\'un prestatge?',
      k: 'P', n: 6, m: 6, why: 'Es col·loquen tots i només canvia l\'ordre.' },
    { t: 'En una classe de 22 alumnes es trien delegat, subdelegat i tresorer.',
      k: 'V', n: 22, m: 3, why: 'Els tres càrrecs són diferents: importa qui ocupa cadascun. Ningú ocupa dos càrrecs.' },
    { t: 'De 6 plantes diferents, quants rams de 3 plantes es poden fer?',
      k: 'C', n: 6, m: 3, why: 'Un ram és un conjunt: no hi ha primera ni última planta.' },
    { t: 'Quants codis de 4 xifres té una caixa forta amb teclat del 0 al 9?',
      k: 'VR', n: 10, m: 4, why: 'El 1123 val (es repeteix) i el 1123 no és el 3211 (importa l\'ordre).' },
    { t: 'Quants triangles diferents es poden formar amb 8 punts, sense tres alineats?',
      k: 'C', n: 8, m: 3, why: 'Un triangle queda determinat pels seus tres vèrtexs, sense ordre.' }
  ];
  var NOMBRE_TIPO = {
    V:  'Variacions sense repetició',
    VR: 'Variacions amb repetició',
    P:  'Permutacions',
    C:  'Combinacions'
  };

  R.clasificador = function (n) {
    var orden = BANCO_TIPO.map(function (_, i) { return i; });
    var pos = 0, resp = null, aciertos = 0, intentos = 0;
    n.classList.add('applet');

    function baraja() {
      for (var i = orden.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = orden[i]; orden[i] = orden[j]; orden[j] = t;
      }
    }
    baraja();

    function pinta() {
      var c = BANCO_TIPO[orden[pos]];
      var h =
        '<h4 class="mx-title">Applet · Classificador de problemes</h4>' +
        '<div class="mx-instr">Aquest és el pas que més punts costa en un examen: <b>triar bé la fórmula</b>. ' +
        'Llegeix l\'enunciat, decideix el tipus i prem el botó. L\'applet et dirà si has encertat i t\'explicarà per què, ' +
        'amb el càlcul complet. Porta el compte dels teus encerts.</div>' +
        '<div class="ap-kvs"><span class="ap-kv">Encerts: <b>' + aciertos + '</b> de <b>' + intentos + '</b></span>' +
        '<span class="ap-kv">Enunciat <b>' + (pos + 1) + '</b> de <b>' + BANCO_TIPO.length + '</b></span></div>' +
        '<div class="ap-enun">' + c.t + '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-k="V">Variacions sense repetició</button>' +
          '<button type="button" class="ap-chip" data-k="VR">Variacions amb repetició</button>' +
          '<button type="button" class="ap-chip" data-k="P">Permutacions</button>' +
          '<button type="button" class="ap-chip" data-k="C">Combinacions</button>' +
        '</div>' +
        '<div class="ap-btns"><button type="button" class="ap-chip" data-sig="1">Següent enunciat</button></div>' +
        '<div class="mx-out ap-out"></div>';
      n.innerHTML = h;
      var out = n.querySelector('.mx-out');

      if (resp) {
        var ok = resp === c.k;
        var val, form;
        if (c.k === 'V')  { val = S.V(c.n, c.m);  form = 'V_{' + c.n + ',' + c.m + '} = \\dfrac{' + c.n + '!}{' + (c.n - c.m) + '!} = ' + bigTex(val); }
        if (c.k === 'VR') { val = S.VR(c.n, c.m); form = 'VR_{' + c.n + ',' + c.m + '} = ' + c.n + '^{' + c.m + '} = ' + bigTex(val); }
        if (c.k === 'P')  { val = S.fact(c.n);    form = 'P_{' + c.n + '} = ' + c.n + '! = ' + bigTex(val); }
        if (c.k === 'C')  { val = S.C(c.n, c.m);  form = 'C_{' + c.n + ',' + c.m + '} = \\dbinom{' + c.n + '}{' + c.m + '} = ' + bigTex(val); }
        out.innerHTML =
          '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' +
          (ok ? 'Correcte: ' : 'No. La resposta és: ') + NOMBRE_TIPO[c.k] + '.</div>' +
          '<div class="mx-info">' + c.why + '</div>' +
          '<div class="mx-info">' + KD(form) + '</div>' +
          resultado(bigTxt(val), 'agrupaciones');
        S.tex(out);
      } else {
        out.innerHTML = '<div class="mx-info">Tria el tipus d\'agrupació.</div>';
      }

      n.querySelectorAll('[data-k]').forEach(function (b) {
        b.addEventListener('click', function () {
          if (resp) return;
          resp = b.dataset.k;
          intentos++;
          if (resp === c.k) aciertos++;
          pinta();
        });
      });
      n.querySelector('[data-sig]').addEventListener('click', function () {
        pos = (pos + 1) % BANCO_TIPO.length;
        if (pos === 0) baraja();
        resp = null; pinta();
      });
    }
    pinta();
  };

  /* ==================================================================
     11) variaciones — V(n,m) con enumeración
     ================================================================== */
  R.variaciones = function (n) {
    shell(n,
      'Variacions sense repetició',
      'Tria $m$ elements d\'un conjunt de $n$, <b>importa l\'ordre</b> i <b>sense repetir</b>. ' +
      'Escriu els elements separats per espais o comes. Exemples vàlids: <code>A B C D</code>, ' +
      '<code>1, 2, 3, 4, 5</code>, <code>or plata bronze coure</code>. ' +
      'Si n\'hi ha pocs, l\'applet els llista tots perquè vegis que la fórmula no menteix.',
      [
        { id: 'els', label: 'Elements disponibles', type: 'text', value: 'A B C D' },
        { id: 'mm',  label: 'm · quants es trien', type: 'number', min: 0, max: 12, value: 2 },
        { type: 'presets', list: [
          { label: 'Quatre lletres, de 2 en 2', apply: function (c) { c.els.value = 'A B C D'; c.mm.value = 2; } },
          { label: 'CALOR, claus de 3',       apply: function (c) { c.els.value = 'C A L O R'; c.mm.value = 3; } },
          { label: 'Cinc xifres, de 3 en 3',  apply: function (c) { c.els.value = '1 2 3 4 5'; c.mm.value = 3; } },
          { label: 'Sis banderes, de 2 en 2', apply: function (c) { c.els.value = 'vermella verda blava blanca negra groga'; c.mm.value = 2; } }
        ] }
      ],
      function (v) {
        var E = elementos(v.els);
        var nn = E.length;
        var mm = entero(v.mm, 0, 12, 'm');
        if (mm > nn) throw Error('No podeu triar ' + mm + ' elements diferents d\'un conjunt de ' + nn + '. Sense repetició cal m ≤ n.');

        var val = S.V(nn, mm);
        var t = S.tuplas(E, mm, 'V', 240);

        var slots = '<div class="ap-slots">';
        for (var i = 0; i < Math.min(mm, 12); i++) {
          if (i) slots += '<span class="ap-mul">×</span>';
          slots += '<span class="ap-slot">' + (nn - i) + '<small>lloc ' + (i + 1) + '</small></span>';
        }
        slots += (mm > 0 ? '<span class="ap-mul">=</span><span class="ap-slot" style="border-color:#e07b00;background:#fff7e6;color:#7a4b00">' +
                  bigTxt(val) + '<small>total</small></span>' : '') + '</div>';

        return slots +
          resultado(bigTxt(val), 'variacions de ' + nn + ' elements presos de ' + mm + ' en ' + mm) +
          '<div class="mx-info">' +
          KD('V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = \\dfrac{' + nn + '!}{' + (nn - mm) + '!} = ' +
             desarrolloDesc(nn, mm) + ' = ' + bigTex(val)) + '</div>' +
          (mm >= 1 && t.lista.length ? '<div class="mx-info">Totes les variacions, escrites una a una:</div>' + pintaTuplas(t, '') : '') +
          '<div class="mx-info"><b>Fixa\'t:</b> en la llista apareixen tant ' +
          (nn >= 2 && mm >= 2 ? '<code>' + esc(E[0] + E[1]) + '</code> com <code>' + esc(E[1] + E[0]) + '</code>' : 'els dos ordres') +
          '. Són variacions <b>diferents</b> perquè l\'ordre importa. ' +
          'Si no importés, aquestes dues serien la mateixa i estaríem en combinacions.</div>' +
          '<div class="mx-info"><b>Regla mnemotècnica.</b> Escriu $m$ caselles i omple-les: ' +
          'la primera té $n$ candidats, la següent $n-1$ perquè un ja està col·locat, i així successivament. ' +
          'El producte d\'aquestes $m$ caselles <b>és</b> la fórmula; el quocient de factorials només és la forma compacta d\'escriure-la.</div>';
      });
  };

  /* ==================================================================
     12) variacionesRep — VR(n,m) = n^m
     ================================================================== */
  R.variacionesRep = function (n) {
    shell(n,
      'Variacions amb repetició',
      'Ara els elements <b>es poden repetir</b>, i l\'ordre segueix important. ' +
      'Cadascuna de les $m$ posicions torna a tenir les mateixes $n$ opcions, de manera que el resultat és $n^m$. ' +
      'Escriu els elements separats per espais: <code>1 2 3</code>, <code>1 X 2</code>, <code>C X</code>. ' +
      'Aquest és el <b>únic</b> cas en què $m$ pot ser més gran que $n$.',
      [
        { id: 'els', label: 'Elements disponibles', type: 'text', value: '1 2 3' },
        { id: 'mm',  label: 'm · longitud de l\'agrupació', type: 'number', min: 0, max: 20, value: 2 },
        { type: 'presets', list: [
          { label: 'Números de 2 xifres amb 1,2,3', apply: function (c) { c.els.value = '1 2 3'; c.mm.value = 2; } },
          { label: 'Tres monedes',                  apply: function (c) { c.els.value = 'C X';   c.mm.value = 3; } },
          { label: 'Quinzena de 14',                apply: function (c) { c.els.value = '1 X 2'; c.mm.value = 14; } },
          { label: 'Cinquena de 15',                apply: function (c) { c.els.value = '1 X 2'; c.mm.value = 15; } },
          { label: 'Codi de 4 xifres',            apply: function (c) { c.els.value = '0 1 2 3 4 5 6 7 8 9'; c.mm.value = 4; } }
        ] }
      ],
      function (v) {
        var E = elementos(v.els);
        var nn = E.length;
        var mm = entero(v.mm, 0, 20, 'm');
        var val = S.VR(nn, mm);

        var slots = '<div class="ap-slots">';
        for (var i = 0; i < Math.min(mm, 15); i++) {
          if (i) slots += '<span class="ap-mul">×</span>';
          slots += '<span class="ap-slot">' + nn + '<small>pos. ' + (i + 1) + '</small></span>';
        }
        if (mm > 15) slots += '<span class="ap-mul">×</span><span class="ap-slot">…<small>fins a ' + mm + '</small></span>';
        slots += '</div>';

        var lista = '';
        if (mm >= 1 && Math.pow(nn, mm) <= 260) {
          var t = S.tuplas(E, mm, 'VR', 260);
          lista = '<div class="mx-info">Totes les agrupacions, una a una:</div>' + pintaTuplas(t, '');
        }

        var comparativa = '';
        if (mm <= nn && mm >= 1) {
          var sinR = S.V(nn, mm);
          comparativa = '<div class="mx-info">Per als mateixos $n$ i $m$, sense repetició sortirien només ' +
            K('V_{' + nn + ',' + mm + '} = ' + bigTex(sinR)) + '. Les ' +
            bigTxt(val - sinR) + ' que sobren són precisament les que tenen algun element repetit.</div>';
        } else if (mm > nn) {
          comparativa = '<div class="mx-info">Amb $m = ' + mm + ' > n = ' + nn + '$ la repetició no és opcional: ' +
            'per força hi ha elements que surten més d\'una vegada. És el <b>principi del colomar</b>. ' +
            'Cap altra fórmula del tema admet aquesta situació.</div>';
        }

        return slots +
          resultado(bigTxt(val), 'variacions amb repetició') +
          '<div class="mx-info">' + KD('VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(val)) + '</div>' +
          comparativa + lista;
      });
  };

  /* ==================================================================
     13) comparaVR — V y VR lado a lado
     ================================================================== */
  R.comparaVR = function (n) {
    shell(n,
      'Amb repetició o sense ella',
      'La mateixa pregunta amb i sense repetició, costat a costat. Trieu $n$ i $m$ i observeu la diferència. ' +
      'Les agrupacions ratllades en vermell són les que la versió <b>sense repetició</b> descarta: exactament les que repeteixen algun element. ' +
      'Proveu amb n = 3 i m = 2 per a veure-ho tot en pantalla.',
      [
        { id: 'nn', label: 'n · elements (s\'usaran A, B, C…)', type: 'range', min: 2, max: 6, step: 1, value: 3 },
        { id: 'mm', label: 'm · grandària de l\'agrupació',        type: 'range', min: 1, max: 4, step: 1, value: 2 }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 6, 'n'), mm = entero(v.mm, 1, 4, 'm');
        var E = [];
        for (var i = 0; i < nn; i++) E.push(String.fromCharCode(65 + i));

        var conRep = S.VR(nn, mm);
        var sinRep = mm <= nn ? S.V(nn, mm) : null;

        var t = S.tuplas(E, mm, 'VR', 400);
        var h = '<div class="ap-tuplas">';
        t.lista.forEach(function (x) {
          var repite = new Set(x).size !== x.length;
          h += '<span class="ap-tup ' + (repite ? 'ap-dup' : 'ap-keep') + '">' + esc(x.join('')) + '</span>';
        });
        h += '</div>';

        var cuentaRep = t.lista.filter(function (x) { return new Set(x).size !== x.length; }).length;

        return '<div class="ap-grid2">' +
            '<div class="ap-card"><div class="ap-card-tit">Amb repetició</div>' +
              '<div style="text-align:center">' + K('VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '}') + '</div>' +
              resultado(bigTxt(conRep), 'agrupaciones') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">Sense repetició</div>' +
              '<div style="text-align:center">' + K('V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{' + (nn - mm) + '!}') + '</div>' +
              (sinRep !== null ? resultado(bigTxt(sinRep), 'agrupaciones')
                               : '<div class="mx-bad ap-err">Impossible: faria falta m ≤ n.</div>') + '</div>' +
          '</div>' +
          leyenda([[ '#e8f5e9', 'en verd: vàlides també sense repetició' ],
                   [ '#fdecea', 'ratllades: repeteixen algun element, només valen amb repetició' ]]) +
          h +
          '<div class="mx-info">De les <b>' + bigTxt(conRep) + '</b> agrupacions amb repetició, ' +
          '<b>' + cuentaRep + '</b> tenen algun element repetit i <b>' + (t.lista.length - cuentaRep) +
          '</b> no. Aquesta segona quantitat coincideix exactament amb ' +
          (sinRep !== null ? K('V_{' + nn + ',' + mm + '} = ' + bigTex(sinRep)) : 'les variacions sense repetició') + '.</div>' +
          '<div class="mx-info"><b>Pregunta per a pensar.</b> Quan són iguals les dues quantitats? ' +
          'Només si $m = 1$: amb una sola posició no hi ha res a repetir. Comprova-ho movent el control lliscant de $m$ a 1.</div>';
      });
  };

  /* ==================================================================
     14) podio — el ejemplo del podio, dibujado
     ================================================================== */
  R.podio = function (n) {
    shell(n,
      'El podi',
      'En una carrera hi ha $n$ atletes i només tres pugen al podi: or, plata i bronze. ' +
      'L\'ordre és decisiu (no és el mateix l\'or que el bronze) i ningú ocupa dos llocs. ' +
      'Mou el lliscador i observa com canvia el nombre de podis possibles. ' +
      'Amb 8 atletes hi ha <b>336</b> podis diferents.',
      [
        { id: 'nn', label: 'n · atletes en carrera', type: 'range', min: 3, max: 30, step: 1, value: 8 },
        { id: 'mm', label: 'm · llocs que es premien', type: 'range', min: 1, max: 5, step: 1, value: 3 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 30, 'n'), mm = entero(v.mm, 1, 5, 'm');
        if (mm > nn) throw Error('No pot haver-hi més llocs premiats que atletes.');
        var val = S.V(nn, mm);

        var W = 900, H = 400, body = '';
        var META = ['#d4a017', '#9e9e9e', '#a1662f', '#4f6d7a', '#6a3d9a'];
        var NOM  = ['ORO', 'PLATA', 'BRONCE', '4.º', '5.º'];
        var OPC  = [];
        for (var i = 0; i < mm; i++) OPC.push(nn - i);

        body += txt(W / 2, 34, 'Podi de ' + mm + ' lloc' + (mm === 1 ? '' : 's') + ' amb ' + nn + ' atletes',
                    { size: 20, weight: '700', fill: '#37474f' });

        /* Cajones del podio, el más alto en el centro */
        var anchoC = Math.min(150, (W - 120) / mm);
        var totalW = anchoC * mm + 18 * (mm - 1);
        var x0 = (W - totalW) / 2;
        var baseY = H - 66;
        for (i = 0; i < mm; i++) {
          /* Cajones altos: aprovechan casi todo el lienzo para que los
             rótulos se lean bien incluso en pantalla pequeña. */
          var alto = 250 - i * 34;
          var x = x0 + i * (anchoC + 18);
          var y = baseY - alto;
          body += rect(x, y, anchoC, alto, META[i], '#5d4037', { sw: 2.2, op: 0.9 });
          body += txt(x + anchoC / 2, y + 34, NOM[i], { size: 19, weight: '800', fill: '#fff' });
          body += txt(x + anchoC / 2, y + 66, OPC[i] + ' opcions', { size: 16, weight: '700', fill: '#fff' });
          body += txt(x + anchoC / 2, y + alto / 2 + 38, '#' + (i + 1), { size: 40, weight: '800', fill: 'rgba(255,255,255,.42)' });
        }
        body += line(x0 - 26, baseY, x0 + totalW + 26, baseY, '#455a64', 3.4);

        /* Cadena de multiplicación bajo el podio */
        var cadena = OPC.join(' · ') + ' = ' + bigTxt(val);
        body += txt(W / 2, H - 24, esc(cadena), { size: 21, weight: '800', fill: COL.azulOsc });

        var fig = svgWrap(body, W, H, 'Podi amb ' + nn + ' atletes i ' + mm + ' llocs premiats');

        var muestra = '';
        if (nn <= 5 && mm <= 3) {
          var E = [];
          for (i = 0; i < nn; i++) E.push(String.fromCharCode(65 + i));
          var t = S.tuplas(E, mm, 'V', 200);
          muestra = '<div class="mx-info">Amb els atletes ' + esc(E.join(', ')) + ', aquests són tots els podis possibles:</div>' +
                    pintaTuplas(t, '-');
        }

        return fig +
          resultado(bigTxt(val), 'podis diferents') +
          '<div class="mx-info">' +
          KD('V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = ' +
             desarrolloDesc(nn, mm) + ' = ' + bigTex(val)) + '</div>' +
          muestra +
          '<div class="mx-info"><b>El detall que decideix el tipus.</b> Si en lloc d\'un podi volguéssim triar ' + mm +
          ' atletes per a fer-los una foto, l\'ordre deixaria d\'importar i hi hauria només ' +
          K('C_{' + nn + ',' + mm + '} = ' + bigTex(S.C(nn, mm))) + ' grups, que és ' +
          bigTxt(val) + ' dividit entre ' + bigTxt(S.fact(mm)) + ' = ' + mm + '!. ' +
          'Aquest factor $m!$ és exactament la informació que aporta l\'ordre.</div>';
      });
  };

  /* ==================================================================
     15) quiniela — el ejemplo canónico de VR con m > n
     ================================================================== */
  R.quiniela = function (n) {
    shell(n,
      'La travessa',
      'Una travessa té $m$ partits i en cadascun es marca un de $n$ signes: 1, X o 2. ' +
      'Tots els partits s\'emplenen i l\'ordre està fixat per la butlleta, així que cada travessa és una llista ordenada de $m$ signes amb repetició. ' +
      'Prova amb 14 partits, després amb 15 i amb 12, i compara.',
      [
        { id: 'mm', label: 'm · nombre de partits', type: 'range', min: 1, max: 15, step: 1, value: 14 },
        { id: 'nn', label: 'n · signes per partit',  type: 'range', min: 2, max: 4, step: 1, value: 3 },
        { id: 'ap', label: 'Apostes que omples',   type: 'number', min: 1, max: 1000000, value: 1 }
      ],
      function (v) {
        var mm = entero(v.mm, 1, 15, 'm'), nn = entero(v.nn, 2, 4, 'n');
        var ap = entero(v.ap, 1, 1000000, 'El nombre d\'apostes');
        var val = S.VR(nn, mm);

        /* Boleto dibujado */
        var W = 900, filas = mm, filaH = 30;
        var H = 78 + filas * filaH + 40;
        var body = '';
        body += rect(0, 0, W, H, '#fff', '#cfd8dc', { r: 0, sw: 0 });
        body += txt(W / 2, 32, 'Butlleta de ' + mm + ' partits · ' + nn + ' signes per partit',
                    { size: 19, weight: '700', fill: '#37474f' });
        var SIG = ['1', 'X', '2', 'M'].slice(0, nn);
        var xIni = 300, celW = 74;
        SIG.forEach(function (s, j) {
          body += txt(xIni + celW * (j + 0.5), 64, s, { size: 18, weight: '800', fill: COL.azulOsc });
        });
        for (var i = 0; i < filas; i++) {
          var y = 78 + i * filaH;
          if (i % 2 === 0) body += rect(70, y, W - 140, filaH, '#f7fafd', 'none', { r: 0 });
          body += txt(96, y + 21, 'Partit ' + (i + 1), { anchor: 'start', size: 15, fill: '#37474f' });
          SIG.forEach(function (s, j) {
            var cx = xIni + celW * (j + 0.5), cy = y + filaH / 2;
            body += rect(cx - 13, cy - 11, 26, 22, '#fff', '#90a4ae', { r: 4, sw: 1.4 });
          });
          body += txt(xIni + celW * nn + 40, y + 21, nn + ' opcions',
                      { anchor: 'start', size: 14, fill: '#78909c' });
        }
        /* Dentro del SVG no hay KaTeX: el exponente se escribe con
           dígitos en superíndice Unicode para que se lea como potencia. */
        var SUP = { '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074',
                    '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079' };
        var expo = String(mm).split('').map(function (d) { return SUP[d]; }).join('');
        body += txt(W / 2, H - 14, esc(nn + expo + ' = ' + bigTxt(val) + ' travesses diferents'),
                    { size: 19, weight: '800', fill: COL.azulOsc });

        var fig = svgWrap(body, W, H, 'Butlleta de travessa amb ' + mm + ' partits');

        var p = ap / Number(val);
        var prob = '<div class="mx-info">Si s\'omplen <b>' + bigTxt(BigInt(ap)) + '</b> ' +
          (ap === 1 ? 'aposta diferent' : 'apostes diferents') +
          ' a l\'atzar, la probabilitat d\'encertar el ple és ' +
          KD('P = \\dfrac{' + bigTex(BigInt(ap)) + '}{' + bigTex(val) + '} \\approx ' + esc(p.toExponential(3).replace('.', '{,}').replace('e', ' \\cdot 10^{') + '}')) +
          'És a dir, aproximadament 1 entre ' + bigTxt(BigInt(Math.round(Number(val) / ap))) + '.</div>';

        var comparo = '';
        if (mm >= 2) {
          var menos = S.VR(nn, mm - 1);
          comparo = '<div class="mx-info">Cada partit que s\'afegeix <b>multiplica</b> per ' + nn +
            ': amb ' + (mm - 1) + ' partits hi hauria ' + bigTxt(menos) + ' i amb ' + mm + ' hi ha ' + bigTxt(val) + '. ' +
            'Això és creixement exponencial, no lineal.</div>';
        }

        return fig +
          resultado(bigTxt(val), 'travesses diferents possibles') +
          '<div class="mx-info">' + KD('VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(val)) + '</div>' +
          comparo + prob +
          '<div class="mx-info"><b>Pensament crític.</b> Emplenar «totes» les travesses de 14 partits costaria ' +
          bigTxt(val) + ' apostes. A 0,75 € cadascuna serien més de ' +
          nc(Number(val) * 0.75 / 1e6, 1).replace('.', ',') + ' milions d\'euros, molt per sobre de gairebé qualsevol pot. ' +
          'La combinatòria explica per què l\'estratègia de «jugar-ho tot» mai és rendible.</div>';
      });
  };

  /* ==================================================================
     16) complementario — la técnica del «al menos uno»
     ================================================================== */
  R.complementario = function (n) {
    shell(n,
      'La tècnica del complementari',
      'Comptar els casos amb <b>«almenys un...»</b> de front és un embolic: caldria sumar els que tenen un, dos, tres... ' +
      'La drecera és comptar els casos <b>sense cap</b> i restar-los del total. ' +
      'Exemple: codis de 4 xifres que continguin almenys un 7. El total és $10^4=10\\,000$; ' +
      'els que no porten cap 7 són $9^4=6\\,561$; per tant els que porten almenys un 7 són ' +
      '$10\\,000-6\\,561=3\\,439$.',
      [
        { id: 'nn', label: 'n · símbols de l\'alfabet', type: 'number', min: 2, max: 40, value: 10 },
        { id: 'mm', label: 'm · longitud del codi',   type: 'number', min: 1, max: 15, value: 4 },
        { id: 'pr', label: 'k · símbols «prohibits» que han d\'aparèixer almenys una vegada', type: 'number', min: 1, max: 20, value: 1 },
        { type: 'presets', list: [
          { label: 'Almenys un 7 en 4 xifres', apply: function (c) { c.nn.value = 10; c.mm.value = 4; c.pr.value = 1; } },
          { label: 'Almenys una vocal en 5',   apply: function (c) { c.nn.value = 26; c.mm.value = 5; c.pr.value = 5; } },
          { label: 'Almenys una cara en 6',    apply: function (c) { c.nn.value = 2;  c.mm.value = 6; c.pr.value = 1; } },
          { label: 'Almenys un 6 en 3 daus',  apply: function (c) { c.nn.value = 6;  c.mm.value = 3; c.pr.value = 1; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 40, 'n'), mm = entero(v.mm, 1, 15, 'm');
        var kk = entero(v.pr, 1, 20, 'k');
        if (kk >= nn) throw Error('Els símbols exigits (k = ' + kk + ') han de ser menys que el total de l\'alfabet (n = ' + nn + ').');

        var total = S.VR(nn, mm);
        var sin = S.VR(nn - kk, mm);
        var conAlMenosUno = total - sin;

        /* Barra proporcional */
        var W = 900, H = 190, body = '';
        var bx = 60, bw = W - 120, by = 66, bh = 74;
        var fr = Number(sin) / Number(total);
        body += txt(W / 2, 34, 'Repartiment del total de ' + bigTxt(total) + ' codis', { size: 18, weight: '700', fill: '#37474f' });
        body += rect(bx, by, bw, bh, '#e8f5e9', COL.verde, { sw: 2 });
        body += rect(bx, by, bw * fr, bh, '#fdecea', COL.rojo, { sw: 2 });
        body += txt(bx + bw * fr / 2, by + 32, 'sense cap', { size: 15, weight: '700', fill: '#8c2018' });
        body += txt(bx + bw * fr / 2, by + 56, bigTxt(sin), { size: 17, weight: '800', fill: '#8c2018' });
        body += txt(bx + bw * fr + (bw * (1 - fr)) / 2, by + 32, 'almenys un', { size: 15, weight: '700', fill: '#1b5e20' });
        body += txt(bx + bw * fr + (bw * (1 - fr)) / 2, by + 56, bigTxt(conAlMenosUno), { size: 17, weight: '800', fill: '#1b5e20' });
        body += txt(W / 2, H - 14, esc(bigTxt(total) + ' − ' + bigTxt(sin) + ' = ' + bigTxt(conAlMenosUno)),
                    { size: 19, weight: '800', fill: COL.azulOsc });

        return svgWrap(body, W, H, 'Complementari: casos amb almenys un símbol exigit') +
          resultado(bigTxt(conAlMenosUno), kk === 1
            ? 'codis que contenen almenys una vegada el símbol exigit'
            : 'codis que contenen almenys un dels ' + kk + ' símbols exigits') +
          '<div class="mx-info">' +
          KD('\\text{total} = ' + nn + '^{' + mm + '} = ' + bigTex(total)) +
          KD('\\text{sense cap} = (' + nn + '-' + kk + ')^{' + mm + '} = ' + (nn - kk) + '^{' + mm + '} = ' + bigTex(sin)) +
          KD('\\text{almenys un} = ' + bigTex(total) + ' - ' + bigTex(sin) + ' = ' + bigTex(conAlMenosUno)) +
          '</div>' +
          '<div class="mx-info"><b>Quan s\'usa aquesta drecera.</b> Quan llegeixes «almenys un», «algun», «com a mínim un» o «no tots», ' +
          'pregunta\'t quin és el cas contrari. Gairebé sempre el contrari és únic i facilíssim de comptar: ' +
          '«cap», «tots», «exactament zero».</div>' +
          '<div class="mx-info"><b>Error freqüent.</b> Molta gent raona així: «elegeixo una posició per al 7 (' + mm +
          ' formes) i empleno les altres com vulgui ($' + nn + '^{' + (mm - 1) + '}$ formes), després són ' +
          bigTxt(BigInt(mm) * S.VR(nn, mm - 1)) + '». Està <b>malament</b>: els codis amb dos o més sets es compten diverses vegades. ' +
          'Compara aquest nombre amb el correcte (' + bigTxt(conAlMenosUno) + ') i veuràs la diferència.</div>';
      });
  };

  /* Módulo A cargado */
  S.extraA = true;
})();
