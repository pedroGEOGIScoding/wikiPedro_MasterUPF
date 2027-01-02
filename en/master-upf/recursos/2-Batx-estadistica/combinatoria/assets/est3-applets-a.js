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
      throw Error('Write down how many options each stage has, separated by spaces. Example: 2 3');
    if (L.length > 6) throw Error('Maximum 6 stages so that the tree can be drawn.');
    var prod = L.reduce(function (a, b) { return a * b; }, 1);
    if (prod > (maxHojas || 64))
      throw Error('The tree would have ' + prod + ' final branches and would not fit on the screen. Try a product of at most ' + (maxHojas || 64) + '.');
    return L;
  }

  /* ==================================================================
     1) arbol — el diagrama de árbol, herramienta previa a todo
     ================================================================== */
  var ESCEN_ARBOL = {
    menu: {
      etapas: '2 3',
      nombres: 'First course | Second course',
      ops: 'Salad, Soup | Chicken, Fish, Pasta',
      cap: 'A menu with 2 starters and 3 main courses: 2 · 3 = 6 different menus.'
    },
    monedas: {
      etapas: '2 2 2',
      nombres: 'Toss 1 | Toss 2 | Toss 3',
      ops: 'C, X | C, X | C, X',
      cap: 'Three coin tosses: 2 · 2 · 2 = 2³ = 8 results.'
    },
    ropa: {
      etapas: '3 2',
      nombres: 'T-shirt | Trousers',
      ops: 'Red, Green, Blue | Jeans, Tracksuit',
      cap: 'Three T-shirts and two pairs of trousers: 3 · 2 = 6 outfits.'
    },
    ruta: {
      etapas: '3 2 2',
      nombres: 'Home→Square | Square→Park | Park→School',
      ops: 'a, b, c | d, e | f, g',
      cap: 'Linked roads: 3 · 2 · 2 = 12 different routes.'
    },
    dado: {
      etapas: '2 6',
      nombres: 'Coin | Die',
      ops: 'C, X | 1, 2, 3, 4, 5, 6',
      cap: 'Coin and die at the same time: 2 · 6 = 12 equally likely outcomes.'
    }
  };

  R.arbol = function (n) {
    shell(n,
      'Tree diagram',
      'The tree diagram is the tool that comes <b>before</b> any formula: draw all the cases and count them one by one. ' +
      'Write how many options each stage has separated by <b>spaces</b>. ' +
      'Valid examples: <code>2 3</code> (two first and three second options), <code>2 2 2</code> (three coin tosses), <code>3 2 2</code>. ' +
      'In “Names” and “Options” separate the stages with the bar <code>|</code> and the options of each stage with <b>commas</b>: ' +
      '<code>Salad, Soup | Chicken, Fish, Pasta</code>. ' +
      'Notice how the number of final branches is always the same <b>product</b> of the options at each stage.',
      [
        { id: 'et',  label: 'Options by stage', type: 'text', value: '2 3' },
        { id: 'nom', label: 'Names of the stages (separated by |)', type: 'text', value: 'First course | Second course' },
        { id: 'ops', label: 'Options (stages with |, options with commas)', type: 'text', value: 'Salad, Soup | Chicken, Fish, Pasta' },
        { id: 'hojas', label: 'Display the list of final results', type: 'check', value: true },
        { type: 'presets', list: [
          { label: 'Menu of the day',       apply: function (c) { pon(c, 'menu'); } },
          { label: 'Three Coins',       apply: function (c) { pon(c, 'monedas'); } },
          { label: 'T-shirt and trousers',apply: function (c) { pon(c, 'ropa'); } },
          { label: 'Linked routes',  apply: function (c) { pon(c, 'ruta'); } },
          { label: 'Coin and die',      apply: function (c) { pon(c, 'dado'); } }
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
      var nom = nombres[i] && nombres[i].length ? nombres[i] : 'Stage ' + (i + 1);
      body += txt(cx, 21, esc(nom), { size: 16, weight: '700', fill: COL.azulOsc });
      body += txt(cx, 38, L[i] + (L[i] === 1 ? ' option' : ' options'), { size: 13.5, fill: '#546e7a' });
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
      body += txt(xh, mt - 22, 'Results', { anchor: 'start', size: 15, weight: '700', fill: COL.azulOsc });
      caminos.forEach(function (c, idx) {
        var s = c.c.join(' – ');
        if (s.length > 30) s = s.slice(0, 29) + '…';
        body += line(W - mr - 4, c.y, xh - 4, c.y, '#cfd8dc', 1, '3 3');
        body += txt(xh, c.y + 5, (idx + 1) + '. ' + esc(s),
                    { anchor: 'start', size: Math.min(14, filaH - 6), fill: '#37474f', family: MONO });
      });
    }

    /* Pie con la cuenta */
    body += txt(W / 2, H - 6, esc(L.join(' · ') + ' = ' + hojas + ' final branches'),
                { size: 16, weight: '700', fill: COL.azulOsc });

    var fig = svgWrap(body, W, H, 'Tree diagram with ' + hojas + ' final branches');

    var prodTex = L.join(' \\cdot ') + ' = ' + hojas;
    return fig +
      resultado(String(hojas), 'final branches, i.e. different possible cases') +
      '<div class="mx-info">Counting tree branches is equivalent to multiplying the options of each stage: ' +
      KD(prodTex) +
      'This is the <b>principle of multiplication</b>, and the whole combinatorics comes out of here. ' +
      'The formulas of variations, permutations and combinations are no more than shortcuts to not having to draw the tree when it is huge.</div>' +
      '<div class="mx-info"><b>Think for a moment:</b> if you add one more stage with 3 options, does the total go up by 3 or is it multiplied by 3? ' +
      'Try it by writing <code>' + esc(L.join(' ')) + ' 3</code> and check your answer.</div>';
  }

  /* ==================================================================
     2) multiplicacion — el principio de multiplicación con casillas
     ================================================================== */
  R.multiplicacion = function (n) {
    shell(n,
      'Principle of multiplication',
      'When a task is done in <b>linked stages</b> and all of them are carried out (one <b>and</b> another <b>and</b> another), the total is the <b>product</b>. ' +
      'Type the number of options for each position separated by spaces. Examples: <code>26 26 10 10</code> (two letters and two digits), ' +
      '<code>10 10 10 10</code> (a 4-digit PIN), <code>2 6</code> (coin and die). ' +
      'There is no size limit here: test with large numbers and observe the combinatorial explosion.',
      [
        { id: 'et', label: 'Options per position', type: 'text', value: '26 26 10 10' },
        { type: 'presets', list: [
          { label: '4-digit PIN',   apply: function (c) { c.et.value = '10 10 10 10'; } },
          { label: 'Spanish number plate', apply: function (c) { c.et.value = '10 10 10 10 20 20 20'; } },
          { label: 'Coin and die',      apply: function (c) { c.et.value = '2 6'; } },
          { label: '3-course menu',   apply: function (c) { c.et.value = '2 3 4'; } },
          { label: '8-character password',    apply: function (c) { c.et.value = '62 62 62 62 62 62 62 62'; } }
        ] }
      ],
      function (v) {
        var L = String(v.et || '').trim().split(/[\s,;x·*]+/).filter(Boolean).map(Number);
        if (!L.length || L.some(function (x) { return !Number.isInteger(x) || x < 1; }))
          throw Error('Write positive integers separated by spaces. Example: 26 26 10 10');
        if (L.length > 20) throw Error('Maximum 20 positions.');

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
        var nota = apr ? '<div class="mx-info">It is approximately ' + K(apr) +
                   '. With numbers like this nobody draws the tree any more: you just multiply.</div>' : '';

        /* Comparación: cuánto tiempo llevaría probarlas todas a 1000 por segundo */
        var seg = Number(tot) / 1000;
        var tiempo = '';
        if (Number.isFinite(seg) && seg > 1) {
          var u = 'segundos', q = seg;
          if (q > 60) { q /= 60; u = 'minutos'; }
          if (q > 60 && u === 'minutos') { q /= 60; u = 'horas'; }
          if (q > 24 && u === 'horas') { q /= 24; u = 'días'; }
          if (q > 365 && u === 'días') { q /= 365; u = 'years'; }
          tiempo = '<div class="mx-info"><b>Critical thinking.</b> If a machine tried 1,000 combinations per second, ' +
                   'it would take some <b>' + nc(q, 2) + ' ' + ({ segundos: 'seconds', minutos: 'minutes', horas: 'hours', 'días': 'days' }[u] || u) + '</b> to try them all. ' +
                   'This is exactly the idea behind the security of a password.</div>';
        }

        return slots +
          resultado(bigTxt(tot), 'different possible cases') +
          '<div class="mx-info">' + KD('N = ' + L.join(' \\cdot ') + ' = ' + bigTex(tot)) + '</div>' +
          nota + tiempo +
          '<div class="mx-info">The key to recognising it is the conjunction: <b>“and”</b> links stages and translates into <b>multiply</b>. ' +
          'If the statement has an <b>“or”</b> between mutually exclusive options, then you have to <b>add</b>: see the next applet.</div>';
      });
  };

  /* ==================================================================
     3) adicion — sumar o multiplicar, esa es la cuestión
     ================================================================== */
  var CASOS_SUMA = [
    { txt: 'The menu has 4 first courses and 5 second courses. I order a first course <b>and</b> a second course.',
      op: 'x', a: 4, b: 5, expl: 'Both stages are carried out: they are linked. Multiply.' },
    { txt: 'The menu has 4 first courses and 5 second courses. I order <b>just one</b> dish, a first course <b>or</b> a second course.',
      op: '+', a: 4, b: 5, expl: 'It is a single choice between two groups that do not overlap. Add.' },
    { txt: 'A train leaves at 9 with 3 free carriages and another at 11 with 5 free carriages. I get into <b>one</b> carriage.',
      op: '+', a: 3, b: 5, expl: 'Either one or the other: mutually exclusive cases. Add.' },
    { txt: 'I choose a T-shirt out of 3 <b>and</b> a pair of trousers out of 5.',
      op: 'x', a: 3, b: 5, expl: 'I wear both garments: linked stages. Multiply.' },
    { txt: 'A code begins with a vowel (5 options)<b> or</b> with a digit (10 options).',
      op: '+', a: 5, b: 10, expl: 'The first character is one or the other, never both. Add.' },
    { txt: 'A password has a vowel (5) followed by a digit (10).',
      op: 'x', a: 5, b: 10, expl: 'There are two positions and both are filled. Multiply.' }
  ];

  R.adicion = function (n) {
    var idx = 0, resp = null;
    var host = n;
    host.classList.add('applet');

    function pinta() {
      var c = CASOS_SUMA[idx];
      var h =
        '<h4 class="mx-title">Applet · Add or multiply</h4>' +
        '<div class="mx-instr">Read the statement and decide whether to <b>add</b> or <b>multiply</b>. ' +
        'The clue is in the conjunction: <b>“and”</b> (both things are done) means you multiply; ' +
        '<b>“or”</b> between mutually exclusive cases means you add. Tap your answer and then move on to the next one.</div>' +
        '<div class="ap-enun">' + c.txt + '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-r="+">Add: ' + c.a + ' + ' + c.b + '</button>' +
          '<button type="button" class="ap-chip" data-r="x">Multiply: ' + c.a + ' · ' + c.b + '</button>' +
          '<button type="button" class="ap-chip" data-n="1">Next statement</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';
      host.innerHTML = h;
      var out = host.querySelector('.mx-out');

      if (resp) {
        var ok = resp === c.op;
        var val = c.op === '+' ? (c.a + c.b) : (c.a * c.b);
        var mal = c.op === '+' ? (c.a * c.b) : (c.a + c.b);
        out.innerHTML =
          '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + (ok ? 'Correct.' : 'Not quite.') + '</div>' +
          '<div class="mx-info">' + c.expl + ' The result is <b>' + val + '</b>' +
          (c.op === '+' ? ' (' + c.a + ' + ' + c.b + '), not ' + mal + '.' : ' (' + c.a + ' · ' + c.b + '), not ' + mal + '.') +
          '</div>' +
          '<div class="mx-info">General rule: ' +
          KD('\\text{exclusive cases} \\Rightarrow n_1 + n_2 \\qquad \\text{linked stages} \\Rightarrow n_1 \\cdot n_2') +
          '</div>';
        S.tex(out);
      } else {
        out.innerHTML = '<div class="mx-info">Choose one of the two options.</div>';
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
      'Code Builder',
      'Build a code by choosing how many characters it has and which alphabet it comes from. ' +
      'Tick the box if <b>no</b> character can be repeated. ' +
      'Example to start with: alphabet of 10 (the digits), length 4, with repetition → ' +
      '10 000 possible PINs. Remove repetition and it drops to 5 040.',
      [
        { id: 'nn',  label: 'Alphabet size (n)', type: 'number', min: 1, max: 200, value: 10 },
        { id: 'mm',  label: 'Code length (m)',  type: 'number', min: 0, max: 40,  value: 4 },
        { id: 'rep', label: 'Prohibit repeating characters', type: 'check', value: false },
        { type: 'presets', list: [
          { label: '4-digit PIN',        apply: function (c) { c.nn.value = 10; c.mm.value = 4;  c.rep.checked = false; } },
          { label: 'Alphabet letters',    apply: function (c) { c.nn.value = 26; c.mm.value = 3;  c.rep.checked = false; } },
          { label: '14-match football pool',         apply: function (c) { c.nn.value = 3;  c.mm.value = 14; c.rep.checked = false; } },
          { label: 'Podium of 8 athletes',     apply: function (c) { c.nn.value = 8;  c.mm.value = 3;  c.rep.checked = true; } },
          { label: '8-character password',        apply: function (c) { c.nn.value = 62; c.mm.value = 8;  c.rep.checked = false; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 1, 200, 'The size of the alphabet');
        var mm = entero(v.mm, 0, 40, 'The length');
        var sinRep = !!v.rep;

        var tot, formula, nombre;
        if (sinRep) {
          if (mm > nn) throw Error('Without repetition you cannot form a code of ' + mm + ' characters with only ' + nn + ' different symbols. Go up, down, or repeat.');
          tot = S.V(nn, mm);
          nombre = 'Variations without repetition';
          formula = 'V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = ' +
                    (mm > 0 ? desarrolloDesc(nn, mm) + ' = ' : '') + bigTex(tot);
        } else {
          tot = S.VR(nn, mm);
          nombre = 'Variations with repetition';
          formula = 'VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(tot);
        }

        var slots = '<div class="ap-slots">';
        for (var i = 0; i < Math.min(mm, 14); i++) {
          if (i) slots += '<span class="ap-mul">×</span>';
          slots += '<span class="ap-slot">' + (sinRep ? (nn - i) : nn) + '<small>pos. ' + (i + 1) + '</small></span>';
        }
        if (mm > 14) slots += '<span class="ap-mul">×</span><span class="ap-slot">…<small>up to ' + mm + '</small></span>';
        slots += '</div>';

        var comparo = '';
        if (mm <= nn && mm > 0) {
          var conRep = S.VR(nn, mm), sinR = S.V(nn, mm);
          var perdida = Number(conRep - sinR) / Number(conRep) * 100;
          comparo = '<div class="ap-grid2">' +
            '<div class="ap-card"><div class="ap-card-tit">With repetition</div>' +
              resultado(bigTxt(conRep), 'codes') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">No repetition</div>' +
              resultado(bigTxt(sinR), 'codes') + '</div>' +
            '</div>' +
            '<div class="mx-info">Banning repetition removes the <b>' + nc(perdida, 1) +
            ' %</b> of the codes. The first position still holds ' + nn +
            ' options, but each subsequent position loses one.</div>';
        }

        var muestra = '';
        if (mm >= 1 && mm <= 4 && nn <= 6) {
          var elems = [];
          for (var j = 0; j < nn; j++) elems.push(nn <= 10 ? String(j) : String.fromCharCode(65 + j));
          var t = S.tuplas(elems, mm, sinRep ? 'V' : 'VR', 200);
          muestra = '<div class="mx-info">The ' + (t.truncada ? 'first ' : '') +
                    'codes, one by one:</div>' + pintaTuplas(t, '');
        }

        return '<div class="mx-info"><b>' + nombre + '</b></div>' + slots +
          resultado(bigTxt(tot), 'different codes') +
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
      'The factorial step by step',
      'The factorial of a natural number is the product of all natural numbers from 1 to it: ' +
      '$n! = n\\cdot(n-1)\\cdot(n-2)\\cdots 2\\cdot 1$. ' +
      'Move the slider or enter a number between 0 and 100. ' +
      'Look at two things: the full development, and the brutal speed at which the result grows.',
      [
        { id: 'nn', label: 'n', type: 'range', min: 0, max: 100, step: 1, value: 5 },
        { type: 'presets', list: [
          { label: 'n = 0 (the rare case)', apply: function (c) { c.nn.value = 0; } },
          { label: 'n = 5',  apply: function (c) { c.nn.value = 5; } },
          { label: 'n = 10', apply: function (c) { c.nn.value = 10; } },
          { label: 'n = 11 (The 11 of the team)', apply: function (c) { c.nn.value = 11; } },
          { label: 'n = 52 (the poker deck)', apply: function (c) { c.nn.value = 52; } }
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
          ? '<div class="mx-info">And with the recursive definition comes the same: ' +
            KD(nn + '! = ' + nn + ' \\cdot ' + (nn - 1) + '! = ' + nn + ' \\cdot ' + bigTex(S.fact(nn - 1)) + ' = ' + bigTex(val)) +
            '</div>'
          : '';

        /* Nota sobre 0! */
        var nota0 = nn === 0
          ? '<div class="mx-info"><b>Why is $0!=1$?</b> It is not a whim. If we put $n=1$ in $n! = n\\cdot(n-1)!$ ' +
            '   we get $1! = 1\\cdot 0!$, and since $1!=1$, necessarily $0!=1$. ' +
            'In addition, there is exactly <b>one</b> way to order the empty set: do nothing. ' +
            'Without this convention, the formula $C_{n,n} = \\dfrac{n!}{n!\\,0!}$ would not give 1 and all the tables would break.</div>'
          : '';

        var cifras = val.toString().length;
        var apr = bigAprox(val);
        var tam = '<div class="ap-kvs">' +
          '<span class="ap-kv">Digits of the result: <b>' + cifras + '</b></span>' +
          (apr ? '<span class="ap-kv">Approximately ' + K(apr) + '</span>' : '') +
          '</div>';

        /* Barra de crecimiento comparada con 10^cifras */
        var esc2 = '';
        if (nn >= 20) {
          esc2 = '<div class="mx-info"><b>To get an idea.</b> It is estimated that the observable universe has the order ' +
                 K('10^{80}') + ' atoms. ' +
                 (cifras > 80
                   ? 'Your ' + nn + '! already exceeds that number: there are more possible orderings than atoms.'
                   : 'Your ' + nn + '! has ' + cifras + ' digits, still below it.') +
                 ' With 52 cards, shuffling a deck well produces an order that has probably never existed before.</div>';
        }

        return resultado(bigTxt(val), nn + '! · the number of ways to order ' + nn + ' different objects') +
          '<div class="mx-info">' + KD(des) + '</div>' + rec + nota0 + tam + esc2 +
          '<div class="mx-info"><b>Beware of a common mistake:</b> $n!$ is <u>not</u> the same as $n\\cdot n$, ' +
          'nor is $(a+b)! = a! + b!$, nor $(a\\cdot b)! = a!\\cdot b!$. ' +
          'Check it out: $3! + 4! = 6 + 24 = 30$, while $7! = 5\\,040$.</div>';
      });
  };

  /* ==================================================================
     6) simplifica — cocientes de factoriales sin calcularlos enteros
     ================================================================== */
  R.simplifica = function (n) {
    shell(n,
      'Simplifying quotients of factorials',
      'You almost never need to expand a whole factorial. In a quotient, the denominator <b>cancels out</b> with part of the numerator ' +
      'and only a few factors survive. Choose $n$ and $k$ and watch the cancellation in colour. ' +
      'Classic example: $\\dfrac{8!}{5!}$ does not require computing $8!=40\\,320$; $8\\cdot 7\\cdot 6 = 336$ is enough.',
      [
        { id: 'nn', label: 'n (top)', type: 'number', min: 0, max: 60, value: 8 },
        { id: 'mm', label: 'k (denominator; cancels up to here)', type: 'number', min: 0, max: 60, value: 5 },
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
        if (kk > nn) throw Error('For the simplification to be clean you need k ≤ n. Try k = ' + nn + ' or less.');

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
          ? '<div class="mx-info">When $n = k$ absolutely everything cancels and the quotient is <b>1</b>. That\'s why $C_{n,n}=1$.</div>'
          : '<div class="mx-info">Exactly <b>' + cuenta + '</b> factor' + (cuenta === 1 ? ' survives' : 's survive') +
            '</b>: the ' + cuenta + ' first ones counting down from ' + nn + '. ' +
            'This is precisely the definition of $V_{' + nn + ',' + cuenta + '}$: ' +
            K('V_{' + nn + ',' + cuenta + '} = \\dfrac{' + nn + '!}{' + kk + '!} = ' + bigTex(q)) + '</div>';

        var comparo = '';
        if (nn <= 25) {
          comparo = '<div class="ap-kvs">' +
            '<span class="ap-kv">' + nn + '! = <b>' + bigTxt(S.fact(nn)) + '</b></span>' +
            '<span class="ap-kv">' + kk + '! = <b>' + bigTxt(S.fact(kk)) + '</b></span>' +
            '<span class="ap-kv">Quotient = <b>' + bigTxt(q) + '</b></span></div>';
        } else {
          comparo = '<div class="mx-info">Here it is not even worth writing ' + nn +
                    '!: it has ' + S.fact(nn).toString().length + ' digits. By cancelling, we only need ' + cuenta + ' multiplications.</div>';
        }

        return resultado(bigTxt(q), 'value of the quotient') +
          '<div class="mx-info">' + KD(tex1) + '</div>' + nota + comparo + faltaCancel +
          '<div class="mx-info"><b>Exam trick.</b> For $\\dfrac{n!}{(n-m)!}$, do not calculate any factorial: ' +
          'write directly $m$ decreasing factors starting at $n$. It is faster and the calculator will not overflow.</div>';
      });
  };

  /* ==================================================================
     7) crecimiento — el factorial frente a las otras velocidades
     ================================================================== */
  R.crecimiento = function (n) {
    shell(n,
      'The speed of the factorial',
      'Compare how four functions grow by increasing $n$: linear $n$, quadratic $n^2$, exponential $2^n$, and factorial $n!$. ' +
      'The vertical axis uses a <b>logarithmic scale</b> (each mark multiplies by 10), because otherwise the factorial would go off the page straight away. ' +
      'Move the slider to 20 and watch the factorial overtake all the others.',
      [
        { id: 'nn', label: 'Maximum n', type: 'range', min: 4, max: 25, step: 1, value: 14 },
        { id: 'ver2n', label: 'Show 2 to the power n', type: 'check', value: true },
        { id: 'vern2', label: 'Show n squared', type: 'check', value: true }
      ],
      function (v) {
        var N = entero(v.nn, 4, 25, 'Maximum n');
        var W = 980, H = 480, ml = 88, mr = 210, mt = 34, mb = 62;

        var series = [];
        series.push({ nom: 'n! (factorial)', col: COL.rojo, f: function (k) { return Number(S.fact(k)); } });
        if (v.ver2n) series.push({ nom: '2 to the power n', col: COL.morado, f: function (k) { return Math.pow(2, k); } });
        if (v.vern2) series.push({ nom: 'n squared', col: COL.teal, f: function (k) { return k * k || 1; } });
        series.push({ nom: 'n (linear)', col: COL.gris, f: function (k) { return k || 1; } });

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
                ((mt + H - mb) / 2) + ')" text-anchor="middle" font-size="15" font-weight="700" fill="#37474f">value (logarithmic scale)</text>';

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

        var fig = svgWrap(body, W, H, 'Comparison of the growth of n, n squared, 2 to the power n and n factorial');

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
          '<div class="mx-info"><b>Critical reading.</b> Up to $n=3$ the factorial stays behind $2^n$; from $n=4$ on it overtakes it and never lets go. ' +
          'With $n=20$ the factorial is already about $2.3$ trillion times larger than $2^{20}$, ' +
          'that is, more than $2\\cdot 10^{12}$ times. ' +
          'That is why problems that require “trying every ordering” become impossible very soon, even for a computer.</div>';
      });
  };

  /* ==================================================================
     8) nym — quién es n y quién es m
     ================================================================== */
  var CASOS_NYM = [
    { t: 'In a race <b>8 athletes</b> take part and we want to know in how many ways the <b>podium</b> (gold, silver and bronze) can be filled.',
      n: 8, m: 3, dn: 'the 8 athletes who can be chosen', dm: 'the 3 podium places to be awarded' },
    { t: 'In a class of <b>22 students</b> a <b>class rep, deputy rep and treasurer</b> are chosen.',
      n: 22, m: 3, dn: '22 students available', dm: 'the three posts to be filled' },
    { t: 'With the letters of the word <b>CALOR</b> we form <b>3-letter</b> codes with different letters.',
      n: 5, m: 3, dn: 'the 5 letters C, A, L, O, R', dm: 'the 3 key positions' },
    { t: 'In the <b>Primitive Lottery</b>, <b>6 numbers</b> are chosen from 1 to <b>49</b>.',
      n: 49, m: 6, dn: 'the 49 numbers in the drum', dm: 'the 6 numbers you mark' },
    { t: 'A <b>football pool ticket</b> of <b>14 matches</b> is filled in with the signs <b>1, X, 2</b>.',
      n: 3, m: 14, dn: 'the 3 signs available', dm: 'the 14 matches to be filled in' },
    { t: 'From a group of <b>7 friends</b> you have to choose <b>3</b> for a photo; order does not matter.',
      n: 7, m: 3, dn: 'the 7 friends', dm: 'the three in the photo' },
    { t: 'We form <b>two-digit</b> numbers with the digits <b>1, 2 and 3</b>, repetition allowed.',
      n: 3, m: 2, dn: 'digits 1, 2 and 3', dm: 'the 2 digits of the number' },
    { t: '<b>5 people</b> sit on a bench, <b>all</b> of them.',
      n: 5, m: 5, dn: 'the 5 people', dm: '5 positions: here m = n' }
  ];

  R.nym = function (n) {
    var idx = 0, mostrado = false;
    n.classList.add('applet');

    function pinta() {
      var c = CASOS_NYM[idx];
      n.innerHTML =
        '<h4 class="mx-title">Applet · Identify the n and m</h4>' +
        '<div class="mx-instr">Before you touch any formula you have to answer two questions: ' +
        'how many elements are <b>available</b>? (that is <b>n</b>) and how many are <b>chosen or placed</b>? (that is <b>m</b>). ' +
        'Phrase to remember: <b>“n is where you choose from and m is how many you choose”</b>. ' +
        'Type your answer in the boxes and tap Check.</div>' +
        '<div class="ap-enun">' + c.t + '</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>n · available items</span>' +
            '<input class="mx-in" type="number" id="nyn"></label>' +
          '<label class="mx-field"><span>m · how many are chosen or placed</span>' +
            '<input class="mx-in" type="number" id="nym2"></label>' +
        '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="comp">Check</button>' +
          '<button type="button" class="ap-chip" data-a="sig">The following statement</button>' +
        '</div>' +
        '<div class="mx-out ap-out"><div class="mx-info">Fill in the two boxes.</div></div>';

      var out = n.querySelector('.mx-out');
      var inN = n.querySelector('#nyn'), inM = n.querySelector('#nym2');

      n.querySelector('[data-a="comp"]').addEventListener('click', function () {
        var a = Number(inN.value), b = Number(inM.value);
        var okN = a === c.n, okM = b === c.m;
        out.innerHTML =
          '<div class="ap-kvs">' +
            '<span class="ap-kv">n: <span class="ap-badge ' + (okN ? 'si">correct' : 'no">it is ' + c.n) + '</span></span>' +
            '<span class="ap-kv">m: <span class="ap-badge ' + (okM ? 'si">correct' : 'no">it is ' + c.m) + '</span></span>' +
          '</div>' +
          '<div class="mx-info"><b>n = ' + c.n + '</b>: ' + c.dn + '.<br>' +
          '<b>m = ' + c.m + '</b>: ' + c.dm + '.</div>' +
          (c.n === c.m
            ? '<div class="mx-info">When $m = n$ they are placed <b>all</b> the elements: we are in the field of <b>permutations</b>.</div>'
            : (c.m > c.n
               ? '<div class="mx-info">Here $m > n$. It is only possible because the elements are <b>repeated</b>: we are in variations with repetition.</div>'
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
      'The three questions that choose the formula',
      'All of combinatorics is decided by three questions. Answer them with the drop-downs and the applet tells you which formula applies, ' +
      'why, and what it is worth for the $n$ and $m$ that you type. Try them all: there are just five useful combinations.',
      [
        { id: 'todos', label: '1) Are all the elements used?', type: 'select', value: 'no', options: [
          { value: 'no', label: 'No, I only choose some (m < n)' },
          { value: 'si', label: 'Yes, I use all of them (m = n)' }
        ] },
        { id: 'orden', label: '2) Does order matter?', type: 'select', value: 'si', options: [
          { value: 'si', label: 'Yes, changing the order gives a different case' },
          { value: 'no', label: 'No, it only matters which ones they are' }
        ] },
        { id: 'repite', label: '3) Can elements be repeated?', type: 'select', value: 'no', options: [
          { value: 'no', label: 'No, each item appears at most once' },
          { value: 'si', label: 'Yes, an item can appear several times' }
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
            nombre = 'Permutations with repetition';
            sim = 'P_n^{a,b,c,\\dots}';
            formula = 'P_n^{a,b,\\dots} = \\dfrac{n!}{a!\\,b!\\cdots}';
            calc = null;
            expl = 'All elements are placed, but some are identical to each other. ' +
                   'We divide by the factorial of each repetition because swapping two identical copies does not create a new case. ' +
                   'I need to know how many times each element is repeated: use the specific applet.';
          } else {
            nombre = 'Permutations (ordinary)';
            sim = 'P_n';
            formula = 'P_{' + nn + '} = ' + nn + '! = ' + bigTex(S.fact(nn));
            calc = S.fact(nn);
            expl = 'They are placed ' + nn + ' elements, all different, and only the order changes.';
            if (mm !== nn) aviso = 'You have said that all of them are used, so $m$ plays no part here: the result depends only on $n$.';
          }
        } else if (orden) {
          if (rep) {
            nombre = 'Variations with repetition';
            sim = 'VR_{n,m}';
            try { calc = S.VR(nn, mm); formula = 'VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'VR_{n,m} = n^m'; }
            expl = 'Order matters and items can be repeated. Each of the ' + mm +
                   ' positions always has the same ' + nn + ' options.';
            aviso = 'It is the <b>only</b> case in which $m$ can be greater than $n$.';
          } else {
            nombre = 'Variations without repetition';
            sim = 'V_{n,m}';
            try { calc = S.V(nn, mm); formula = 'V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'V_{n,m} = \\dfrac{n!}{(n-m)!}'; aviso = e.message; }
            expl = 'Order matters and there is no repetition. The first position has ' + nn +
                   ' options, the second ' + (nn - 1) + ', and so on ' + mm + ' times.';
          }
        } else {
          if (rep) {
            nombre = 'Combinations with repetition (extension)';
            sim = 'CR_{n,m}';
            try { calc = S.CR(nn, mm); formula = 'CR_{' + nn + ',' + mm + '} = \\dbinom{' + (nn + mm - 1) + '}{' + mm + '} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'CR_{n,m} = \\dbinom{n+m-1}{m}'; }
            expl = 'Order does not matter and repetition is allowed: it is the case of “three scoops of ice cream from seven flavours, flavours can be repeated”.';
            aviso = 'This case is outside the core syllabus, but it is worth knowing that it exists.';
          } else {
            nombre = 'Combinations';
            sim = 'C_{n,m}';
            try { calc = S.C(nn, mm); formula = 'C_{' + nn + ',' + mm + '} = \\dbinom{' + nn + '}{' + mm + '} = \\dfrac{' + nn + '!}{' + mm + '!\\,(' + nn + '-' + mm + ')!} = ' + bigTex(calc); }
            catch (e) { calc = null; formula = 'C_{n,m} = \\dfrac{n!}{m!\\,(n-m)!}'; aviso = e.message; }
            expl = 'Order does not matter and there is no repetition: all that counts is <b>who</b> is in the group, not the order in which they were picked.';
          }
        }

        /* Esquema visual del recorrido */
        var W = 1020, H = 250, body = '';
        var pasos = [
          { p: 'All of them?',    r: todos ? 'Yes' : 'No' },
          { p: 'Order?',    r: todos ? '—' : (orden ? 'Yes' : 'No') },
          { p: 'Repeat?',  r: rep ? 'Yes' : 'No' }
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
        body += txt(W / 2, 32, 'Decision path', { size: 17, weight: '700', fill: '#37474f' });
        body += txt(W / 2, 196, 'The answers to the three questions determine the formula unambiguously',
                    { size: 14.5, fill: '#546e7a' });

        return svgWrap(body, W, H, 'Decision diagram for the combinatorial formula') +
          '<div class="mx-info"><b>' + esc(nombre) + '</b> · symbol ' + K(sim) + '</div>' +
          (calc !== null ? resultado(bigTxt(calc), 'different groupings') : '') +
          '<div class="mx-info">' + KD(formula) + '</div>' +
          '<div class="mx-info">' + expl + '</div>' +
          (aviso ? '<div class="mx-info"><b>Careful:</b> ' + aviso + '</div>' : '');
      });
  };

  /* ==================================================================
     10) clasificador — reconocer el tipo en enunciados reales
     ================================================================== */
  var BANCO_TIPO = [
    { t: 'In how many ways can the gold, silver and bronze podium be filled with 8 athletes?',
      k: 'V', n: 8, m: 3, why: 'Order matters (gold is not the same as bronze) and nobody appears twice.' },
    { t: 'How many 2-digit numbers can be formed with the digits 1, 2 and 3, repetition allowed?',
      k: 'VR', n: 3, m: 2, why: '12 and 21 are different (order matters) and 22 is valid (repetition).' },
    { t: 'How many ways can 5 people sit on a 5-seater bench?',
      k: 'P', n: 5, m: 5, why: 'Everybody takes part and only the order changes.' },
    { t: 'Out of 7 friends you have to choose 3 for a team. How many different teams are there?',
      k: 'C', n: 7, m: 3, why: 'A team does not change if you say the names in another order: order does not matter.' },
    { t: 'In how many different ways can a 14-match pool ticket be filled in with 1, X and 2?',
      k: 'VR', n: 3, m: 14, why: 'Each match has 3 signs and the order of the matches is fixed. Signs are repeated.' },
    { t: 'How many different entries are there in the Primitiva lottery choosing 6 numbers from 1 to 49?',
      k: 'C', n: 49, m: 6, why: 'The entry is the same even if you mark the numbers in another order, and none are repeated.' },
    { t: 'With the letters of CALOR, how many 3-letter codes with different letters can be formed?',
      k: 'V', n: 5, m: 3, why: 'CAL and LAC are different codes, and no letter is repeated.' },
    { t: 'How many ways can you order the 6 books on a shelf?',
      k: 'P', n: 6, m: 6, why: 'They are all placed and only change the order.' },
    { t: 'A class of 22 students elects a representative, a deputy and a treasurer.',
      k: 'V', n: 22, m: 3, why: 'The three posts are different: it matters who holds each one. Nobody holds two posts.' },
    { t: 'From 6 different plants, how many bouquets of 3 plants can be made?',
      k: 'C', n: 6, m: 3, why: 'A bouquet is a set: there is no first or last plant.' },
    { t: 'How many 4-digit codes does a keypad safe have from 0 to 9?',
      k: 'VR', n: 10, m: 4, why: '1123 is valid (repetition) and 1123 is not 3211 (order matters).' },
    { t: 'How many different triangles can be formed with 8 points, no three of them collinear?',
      k: 'C', n: 8, m: 3, why: 'A triangle is determined by its three vertices, without order.' }
  ];
  var NOMBRE_TIPO = {
    V:  'Variations without repetition',
    VR: 'Variations with repetition',
    P:  'Permutations',
    C:  'Combinations'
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
        '<h4 class="mx-title">Applet · Problem classifier</h4>' +
        '<div class="mx-instr">This is the step that costs most marks in an exam: <b>choosing the right formula</b>. ' +
        'Read the statement, decide the type and press the button. The applet tells you whether you are right and explains why, ' +
        'with the full calculation. Keep track of your successes.</div>' +
        '<div class="ap-kvs"><span class="ap-kv">Hits: <b>' + aciertos + '</b> of <b>' + intentos + '</b></span>' +
        '<span class="ap-kv">Question <b>' + (pos + 1) + '</b> of <b>' + BANCO_TIPO.length + '</b></span></div>' +
        '<div class="ap-enun">' + c.t + '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-k="V">Variations without repetition</button>' +
          '<button type="button" class="ap-chip" data-k="VR">Variations with repetition</button>' +
          '<button type="button" class="ap-chip" data-k="P">Permutations</button>' +
          '<button type="button" class="ap-chip" data-k="C">Combinations</button>' +
        '</div>' +
        '<div class="ap-btns"><button type="button" class="ap-chip" data-sig="1">Next statement</button></div>' +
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
          (ok ? 'Correct: ' : 'No. The answer is: ') + NOMBRE_TIPO[c.k] + '.</div>' +
          '<div class="mx-info">' + c.why + '</div>' +
          '<div class="mx-info">' + KD(form) + '</div>' +
          resultado(bigTxt(val), 'agrupaciones');
        S.tex(out);
      } else {
        out.innerHTML = '<div class="mx-info">Choose the type of grouping.</div>';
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
      'Variations without repetition',
      'Choose $m$ from a set of $n$, where <b>order matters</b> and there is <b>no repetition</b>. ' +
      'Write the elements separated by spaces or commas. Valid examples: <code>A B C D</code>, ' +
      '<code>1, 2, 3, 4, 5</code>, <code>gold silver bronze copper</code>. ' +
      'If there are few, the applet lists them all so that you can see that the formula does not lie.',
      [
        { id: 'els', label: 'Available items', type: 'text', value: 'A B C D' },
        { id: 'mm',  label: 'm · how many are chosen', type: 'number', min: 0, max: 12, value: 2 },
        { type: 'presets', list: [
          { label: 'Four letters, 2 at a time', apply: function (c) { c.els.value = 'A B C D'; c.mm.value = 2; } },
          { label: 'CALOR, 3-letter codes',       apply: function (c) { c.els.value = 'C A L O R'; c.mm.value = 3; } },
          { label: 'Five digits, 3 at a time',  apply: function (c) { c.els.value = '1 2 3 4 5'; c.mm.value = 3; } },
          { label: 'Six flags, 2 at a time', apply: function (c) { c.els.value = 'red green blue white black yellow'; c.mm.value = 2; } }
        ] }
      ],
      function (v) {
        var E = elementos(v.els);
        var nn = E.length;
        var mm = entero(v.mm, 0, 12, 'm');
        if (mm > nn) throw Error('You can\'t choose ' + mm + ' different elements of a set of ' + nn + '. No repetition is necessary m ≤ n.');

        var val = S.V(nn, mm);
        var t = S.tuplas(E, mm, 'V', 240);

        var slots = '<div class="ap-slots">';
        for (var i = 0; i < Math.min(mm, 12); i++) {
          if (i) slots += '<span class="ap-mul">×</span>';
          slots += '<span class="ap-slot">' + (nn - i) + '<small>place ' + (i + 1) + '</small></span>';
        }
        slots += (mm > 0 ? '<span class="ap-mul">=</span><span class="ap-slot" style="border-color:#e07b00;background:#fff7e6;color:#7a4b00">' +
                  bigTxt(val) + '<small>total</small></span>' : '') + '</div>';

        return slots +
          resultado(bigTxt(val), 'variations of ' + nn + ' elements taken ' + mm + ' at a time') +
          '<div class="mx-info">' +
          KD('V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = \\dfrac{' + nn + '!}{' + (nn - mm) + '!} = ' +
             desarrolloDesc(nn, mm) + ' = ' + bigTex(val)) + '</div>' +
          (mm >= 1 && t.lista.length ? '<div class="mx-info">All variations, written one by one:</div>' + pintaTuplas(t, '') : '') +
          '<div class="mx-info"><b>Look at this:</b> the list contains both ' +
          (nn >= 2 && mm >= 2 ? '<code>' + esc(E[0] + E[1]) + '</code> and <code>' + esc(E[1] + E[0]) + '</code>' : 'both orders') +
          '. They are <b>different</b> variations because order matters. ' +
          'If it did not matter, those two would be the same and we would be in combinations.</div>' +
          '<div class="mx-info"><b>Mnemonic rule.</b> Write $m$ boxes and fill them in one by one: ' +
          'the first one has $n$ candidates, the next one $n-1$ because one is already placed, and so on. ' +
          'The product of those $m$ boxes <b>is</b> the formula; the ratio of factorials is only the compact way to write it.</div>';
      });
  };

  /* ==================================================================
     12) variacionesRep — VR(n,m) = n^m
     ================================================================== */
  R.variacionesRep = function (n) {
    shell(n,
      'Variations with repetition',
      'Elements <b>can now be repeated</b>, and order still matters. ' +
      'Each of the $m$ positions again has the same $n$ options, so the result is $n^m$. ' +
      'Write the elements separated by spaces: <code>1 2 3</code>, <code>1 X 2</code>, <code>C X</code>. ' +
      'This is the <b>only</b> case in which $m$ can be greater than $n$.',
      [
        { id: 'els', label: 'Available items', type: 'text', value: '1 2 3' },
        { id: 'mm',  label: 'm · length of the group', type: 'number', min: 0, max: 20, value: 2 },
        { type: 'presets', list: [
          { label: '2-digit numbers with 1,2,3', apply: function (c) { c.els.value = '1 2 3'; c.mm.value = 2; } },
          { label: 'Three Coins',                  apply: function (c) { c.els.value = 'C X';   c.mm.value = 3; } },
          { label: '14-match football pool',                apply: function (c) { c.els.value = '1 X 2'; c.mm.value = 14; } },
          { label: '15-match football pool',                apply: function (c) { c.els.value = '1 X 2'; c.mm.value = 15; } },
          { label: '4-digit code',            apply: function (c) { c.els.value = '0 1 2 3 4 5 6 7 8 9'; c.mm.value = 4; } }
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
        if (mm > 15) slots += '<span class="ap-mul">×</span><span class="ap-slot">…<small>up to ' + mm + '</small></span>';
        slots += '</div>';

        var lista = '';
        if (mm >= 1 && Math.pow(nn, mm) <= 260) {
          var t = S.tuplas(E, mm, 'VR', 260);
          lista = '<div class="mx-info">All groups, one by one:</div>' + pintaTuplas(t, '');
        }

        var comparativa = '';
        if (mm <= nn && mm >= 1) {
          var sinR = S.V(nn, mm);
          comparativa = '<div class="mx-info">For the same $n$ and $m$, without repetition they would come out alone ' +
            K('V_{' + nn + ',' + mm + '} = ' + bigTex(sinR)) + '. The ' +
            bigTxt(val - sinR) + ' left over are precisely those with some repeated element.</div>';
        } else if (mm > nn) {
          comparativa = '<div class="mx-info">With $m = ' + mm + ' > n = ' + nn + '$ repeating is not optional: ' +
            'there are elements that appear more than once. This is the <b>pigeonhole principle</b>. ' +
            'No other formula in this topic allows this situation.</div>';
        }

        return slots +
          resultado(bigTxt(val), 'variations with repetition') +
          '<div class="mx-info">' + KD('VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(val)) + '</div>' +
          comparativa + lista;
      });
  };

  /* ==================================================================
     13) comparaVR — V y VR lado a lado
     ================================================================== */
  R.comparaVR = function (n) {
    shell(n,
      'With or without repetition',
      'The same question with and without repetition, side by side. Choose $n$ and $m$ and observe the difference. ' +
      'The groupings crossed out in red are those that the version <b>without repetition</b> discards: exactly the ones that repeat some element. ' +
      'Try n = 3 and m = 2 to see everything on screen.',
      [
        { id: 'nn', label: 'n · elements (A, B, C will be used...)', type: 'range', min: 2, max: 6, step: 1, value: 3 },
        { id: 'mm', label: 'm · group size',        type: 'range', min: 1, max: 4, step: 1, value: 2 }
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
            '<div class="ap-card"><div class="ap-card-tit">With repetition</div>' +
              '<div style="text-align:center">' + K('VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '}') + '</div>' +
              resultado(bigTxt(conRep), 'agrupaciones') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">No repetition</div>' +
              '<div style="text-align:center">' + K('V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{' + (nn - mm) + '!}') + '</div>' +
              (sinRep !== null ? resultado(bigTxt(sinRep), 'agrupaciones')
                               : '<div class="mx-bad ap-err">Impossible: we need m ≤ n.</div>') + '</div>' +
          '</div>' +
          leyenda([[ '#e8f5e9', 'in green: also valid without repetition' ],
                   [ '#fdecea', 'crossed out: they repeat some element, only valid with repetition' ]]) +
          h +
          '<div class="mx-info">From the <b>' + bigTxt(conRep) + '</b> groupings with repetition, ' +
          '<b>' + cuentaRep + '</b> have a repeated element and <b>' + (t.lista.length - cuentaRep) +
          '</b> do not. That second number matches ' +
          (sinRep !== null ? K('V_{' + nn + ',' + mm + '} = ' + bigTex(sinRep)) : 'variations without repetition') + '.</div>' +
          '<div class="mx-info"><b>Question to think about.</b> When are the two quantities the same? ' +
          'Only if $m = 1$: with a single position there is nothing to repeat. Check it by moving the $m$ slider to 1.</div>';
      });
  };

  /* ==================================================================
     14) podio — el ejemplo del podio, dibujado
     ================================================================== */
  R.podio = function (n) {
    shell(n,
      'The podium',
      'In a race there are $n$ athletes and only three climb the podium: gold, silver and bronze. ' +
      'Order is decisive (gold is not the same as bronze) and nobody occupies two places. ' +
      'Move the slider and see how the number of possible podiums changes. ' +
      'With 8 athletes there are <b>336</b> distinct podiums.',
      [
        { id: 'nn', label: 'n · running athletes', type: 'range', min: 3, max: 30, step: 1, value: 8 },
        { id: 'mm', label: 'm · positions that are awarded', type: 'range', min: 1, max: 5, step: 1, value: 3 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 30, 'n'), mm = entero(v.mm, 1, 5, 'm');
        if (mm > nn) throw Error('There cannot be more prize places than athletes.');
        var val = S.V(nn, mm);

        var W = 900, H = 400, body = '';
        var META = ['#d4a017', '#9e9e9e', '#a1662f', '#4f6d7a', '#6a3d9a'];
        var NOM  = ['ORO', 'PLATA', 'BRONCE', '4.º', '5.º'];
        var OPC  = [];
        for (var i = 0; i < mm; i++) OPC.push(nn - i);

        body += txt(W / 2, 34, 'Podium of ' + mm + ' place' + (mm === 1 ? '' : 's') + ' with ' + nn + ' athletes',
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
          body += txt(x + anchoC / 2, y + 66, OPC[i] + ' options', { size: 16, weight: '700', fill: '#fff' });
          body += txt(x + anchoC / 2, y + alto / 2 + 38, '#' + (i + 1), { size: 40, weight: '800', fill: 'rgba(255,255,255,.42)' });
        }
        body += line(x0 - 26, baseY, x0 + totalW + 26, baseY, '#455a64', 3.4);

        /* Cadena de multiplicación bajo el podio */
        var cadena = OPC.join(' · ') + ' = ' + bigTxt(val);
        body += txt(W / 2, H - 24, esc(cadena), { size: 21, weight: '800', fill: COL.azulOsc });

        var fig = svgWrap(body, W, H, 'Podium with ' + nn + ' athletes and ' + mm + ' awarded positions');

        var muestra = '';
        if (nn <= 5 && mm <= 3) {
          var E = [];
          for (i = 0; i < nn; i++) E.push(String.fromCharCode(65 + i));
          var t = S.tuplas(E, mm, 'V', 200);
          muestra = '<div class="mx-info">With the athletes ' + esc(E.join(', ')) + ', these are all possible podiums:</div>' +
                    pintaTuplas(t, '-');
        }

        return fig +
          resultado(bigTxt(val), 'distinct podiums') +
          '<div class="mx-info">' +
          KD('V_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{(' + nn + '-' + mm + ')!} = ' +
             desarrolloDesc(nn, mm) + ' = ' + bigTex(val)) + '</div>' +
          muestra +
          '<div class="mx-info"><b>The detail that decides the type.</b> If instead of a podium we wanted to choose ' + mm +
          ' athletes to take a photo of them, order would no longer matter and there would be only ' +
          K('C_{' + nn + ',' + mm + '} = ' + bigTex(S.C(nn, mm))) + ' groups, which is ' +
          bigTxt(val) + ' divided by ' + bigTxt(S.fact(mm)) + ' = ' + mm + '!. ' +
          'That factor $m!$ is exactly the information that order provides.</div>';
      });
  };

  /* ==================================================================
     15) quiniela — el ejemplo canónico de VR con m > n
     ================================================================== */
  R.quiniela = function (n) {
    shell(n,
      'Football pools',
      'A football pool ticket has $m$ matches and for each one you mark one of $n$ signs: 1, X or 2. ' +
      'All matches are filled in and the ticket fixes their order, so each ticket is an ordered list of $m$ signs with repetition. ' +
      'Try 14 matches, then 15 and 12, and compare.',
      [
        { id: 'mm', label: 'm · number of matches', type: 'range', min: 1, max: 15, step: 1, value: 14 },
        { id: 'nn', label: 'n · signs per match',  type: 'range', min: 2, max: 4, step: 1, value: 3 },
        { id: 'ap', label: 'Tickets you fill in',   type: 'number', min: 1, max: 1000000, value: 1 }
      ],
      function (v) {
        var mm = entero(v.mm, 1, 15, 'm'), nn = entero(v.nn, 2, 4, 'n');
        var ap = entero(v.ap, 1, 1000000, 'The number of bets');
        var val = S.VR(nn, mm);

        /* Boleto dibujado */
        var W = 900, filas = mm, filaH = 30;
        var H = 78 + filas * filaH + 40;
        var body = '';
        body += rect(0, 0, W, H, '#fff', '#cfd8dc', { r: 0, sw: 0 });
        body += txt(W / 2, 32, 'Ticket of ' + mm + ' matches · ' + nn + ' signs per match',
                    { size: 19, weight: '700', fill: '#37474f' });
        var SIG = ['1', 'X', '2', 'M'].slice(0, nn);
        var xIni = 300, celW = 74;
        SIG.forEach(function (s, j) {
          body += txt(xIni + celW * (j + 0.5), 64, s, { size: 18, weight: '800', fill: COL.azulOsc });
        });
        for (var i = 0; i < filas; i++) {
          var y = 78 + i * filaH;
          if (i % 2 === 0) body += rect(70, y, W - 140, filaH, '#f7fafd', 'none', { r: 0 });
          body += txt(96, y + 21, 'Match ' + (i + 1), { anchor: 'start', size: 15, fill: '#37474f' });
          SIG.forEach(function (s, j) {
            var cx = xIni + celW * (j + 0.5), cy = y + filaH / 2;
            body += rect(cx - 13, cy - 11, 26, 22, '#fff', '#90a4ae', { r: 4, sw: 1.4 });
          });
          body += txt(xIni + celW * nn + 40, y + 21, nn + ' options',
                      { anchor: 'start', size: 14, fill: '#78909c' });
        }
        /* Dentro del SVG no hay KaTeX: el exponente se escribe con
           dígitos en superíndice Unicode para que se lea como potencia. */
        var SUP = { '0': '\u2070', '1': '\u00b9', '2': '\u00b2', '3': '\u00b3', '4': '\u2074',
                    '5': '\u2075', '6': '\u2076', '7': '\u2077', '8': '\u2078', '9': '\u2079' };
        var expo = String(mm).split('').map(function (d) { return SUP[d]; }).join('');
        body += txt(W / 2, H - 14, esc(nn + expo + ' = ' + bigTxt(val) + ' different tickets'),
                    { size: 19, weight: '800', fill: COL.azulOsc });

        var fig = svgWrap(body, W, H, 'Pool ticket with ' + mm + ' matches');

        var p = ap / Number(val);
        var prob = '<div class="mx-info">If you fill in <b>' + bigTxt(BigInt(ap)) + '</b> ' +
          (ap === 1 ? 'different bet' : 'different bets') +
          ' at random, the probability of getting every match right is ' +
          KD('P = \\dfrac{' + bigTex(BigInt(ap)) + '}{' + bigTex(val) + '} \\approx ' + esc(p.toExponential(3).replace('e', ' \\cdot 10^{') + '}')) +
          'That is, approximately 1 in ' + bigTxt(BigInt(Math.round(Number(val) / ap))) + '.</div>';

        var comparo = '';
        if (mm >= 2) {
          var menos = S.VR(nn, mm - 1);
          comparo = '<div class="mx-info">Each match you add <b>multiplies</b> by ' + nn +
            ': with ' + (mm - 1) + ' matches there would be ' + bigTxt(menos) + ' and with ' + mm + ' there are ' + bigTxt(val) + '. ' +
            'This is exponential growth, not linear growth.</div>';
        }

        return fig +
          resultado(bigTxt(val), 'different possible tickets') +
          '<div class="mx-info">' + KD('VR_{' + nn + ',' + mm + '} = ' + nn + '^{' + mm + '} = ' + bigTex(val)) + '</div>' +
          comparo + prob +
          '<div class="mx-info"><b>Critical thinking.</b> Filling in “all” the 14-match tickets would mean ' +
          bigTxt(val) + ' bets. At €0.75 each that would be more than ' +
          nc(Number(val) * 0.75 / 1e6, 1) + ' million, well above almost any jackpot. ' +
          'Combinatorics explains why the “play it all” strategy is never profitable.</div>';
      });
  };

  /* ==================================================================
     16) complementario — la técnica del «al menos uno»
     ================================================================== */
  R.complementario = function (n) {
    shell(n,
      'The complementary technique',
      'Counting cases with <b>“at least one...”</b> head-on is a mess: you would have to add those with one, two, three... ' +
      'The shortcut is to count the cases with <b>none</b> and subtract them from the total. ' +
      'Example: 4-digit codes containing at least a 7. The total is $10^4=10\\,000$; ' +
      'those with no 7 are $9^4=6\\,561$; therefore those with at least one 7 are ' +
      '$10\\,000-6\\,561=3\\,439$.',
      [
        { id: 'nn', label: 'n · symbols of the alphabet', type: 'number', min: 2, max: 40, value: 10 },
        { id: 'mm', label: 'm · length of the code',   type: 'number', min: 1, max: 15, value: 4 },
        { id: 'pr', label: 'k · ‘forbidden’ symbols that must appear at least once', type: 'number', min: 1, max: 20, value: 1 },
        { type: 'presets', list: [
          { label: 'At least one 7 in 4 digits', apply: function (c) { c.nn.value = 10; c.mm.value = 4; c.pr.value = 1; } },
          { label: 'At least one vowel in 5',   apply: function (c) { c.nn.value = 26; c.mm.value = 5; c.pr.value = 5; } },
          { label: 'At least one head in 6 tosses',    apply: function (c) { c.nn.value = 2;  c.mm.value = 6; c.pr.value = 1; } },
          { label: 'At least one 6 in 3 dice',  apply: function (c) { c.nn.value = 6;  c.mm.value = 3; c.pr.value = 1; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 40, 'n'), mm = entero(v.mm, 1, 15, 'm');
        var kk = entero(v.pr, 1, 20, 'k');
        if (kk >= nn) throw Error('The required symbols (k = ' + kk + ') must be fewer than the total alphabet (n = ' + nn + ').');

        var total = S.VR(nn, mm);
        var sin = S.VR(nn - kk, mm);
        var conAlMenosUno = total - sin;

        /* Barra proporcional */
        var W = 900, H = 190, body = '';
        var bx = 60, bw = W - 120, by = 66, bh = 74;
        var fr = Number(sin) / Number(total);
        body += txt(W / 2, 34, 'Distribution of total ' + bigTxt(total) + ' codes', { size: 18, weight: '700', fill: '#37474f' });
        body += rect(bx, by, bw, bh, '#e8f5e9', COL.verde, { sw: 2 });
        body += rect(bx, by, bw * fr, bh, '#fdecea', COL.rojo, { sw: 2 });
        body += txt(bx + bw * fr / 2, by + 32, 'with none', { size: 15, weight: '700', fill: '#8c2018' });
        body += txt(bx + bw * fr / 2, by + 56, bigTxt(sin), { size: 17, weight: '800', fill: '#8c2018' });
        body += txt(bx + bw * fr + (bw * (1 - fr)) / 2, by + 32, 'at least one', { size: 15, weight: '700', fill: '#1b5e20' });
        body += txt(bx + bw * fr + (bw * (1 - fr)) / 2, by + 56, bigTxt(conAlMenosUno), { size: 17, weight: '800', fill: '#1b5e20' });
        body += txt(W / 2, H - 14, esc(bigTxt(total) + ' − ' + bigTxt(sin) + ' = ' + bigTxt(conAlMenosUno)),
                    { size: 19, weight: '800', fill: COL.azulOsc });

        return svgWrap(body, W, H, 'Complement: cases with at least one required symbol') +
          resultado(bigTxt(conAlMenosUno), kk === 1
            ? 'codes containing at least once the required symbol'
            : 'codes containing at least one of the ' + kk + ' required Symbols') +
          '<div class="mx-info">' +
          KD('\\text{total} = ' + nn + '^{' + mm + '} = ' + bigTex(total)) +
          KD('\\text{none} = (' + nn + '-' + kk + ')^{' + mm + '} = ' + (nn - kk) + '^{' + mm + '} = ' + bigTex(sin)) +
          KD('\\text{at least one} = ' + bigTex(total) + ' - ' + bigTex(sin) + ' = ' + bigTex(conAlMenosUno)) +
          '</div>' +
          '<div class="mx-info"><b>When to use this shortcut.</b> As soon as you read “at least one”, “some”, “at least one” or “not all”, ' +
          'ask yourself what the opposite is. Almost always the opposite is unique and easy to count: ' +
          '‘None’, ‘all’, ‘exactly zero’.</div>' +
          '<div class="mx-info"><b>Common mistake.</b> Many people reason like this: “I choose a position for the 7 (' + mm +
          ' ways) and fill the others freely ($' + nn + '^{' + (mm - 1) + '}$ ways), so they are ' +
          bigTxt(BigInt(mm) * S.VR(nn, mm - 1)) + '». It is <b>wrong</b>: codes with two or more sevens are counted several times. ' +
          'Compare that number to the correct one (' + bigTxt(conAlMenosUno) + ') and you will see the difference.</div>';
      });
  };

  /* Módulo A cargado */
  S.extraA = true;
})();
