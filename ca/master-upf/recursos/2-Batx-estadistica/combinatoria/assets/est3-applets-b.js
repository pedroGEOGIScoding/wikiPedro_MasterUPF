/* =====================================================================
   est3-applets-b.js · Tema 3 Combinatoria · 2.º Bachillerato
   Módulo B — Permutaciones, combinaciones, Pascal, Newton y práctica

   Depende de window.EST3 (est3-applets.js).

   Applets registrados aquí (18):
     permutaciones · circulares · permutacionesRep · anagramas · bloques
     combinaciones · ordenNoOrden · dividirPorM · primitiva · dosCaminos
     combinacionesRep · pascal · propiedades · newton
     esquema · resumenTabla · errores · entrenador

   JavaScript plano, gráficos SVG propios, aritmética BigInt.
   Sin OJS, CDN ni dependencias externas.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.EST3;
  if (!S) return;
  var R = S.registry;
  var K = S.K, KD = S.KD, esc = S.esc, nc = S.nc;
  var bigTxt = S.bigTxt, bigTex = S.bigTex, bigAprox = S.bigAprox;
  var shell = S.shell, resultado = S.resultado, pintaTuplas = S.pintaTuplas;
  var svgWrap = S.svgWrap, txt = S.txt, line = S.line, rect = S.rect,
      circle = S.circle, path = S.path, leyenda = S.leyenda, COL = S.COL;
  var entero = S.entero, elementos = S.elementos, letras = S.letras;

  var MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

  /* ==================================================================
     17) permutaciones — ordenar todos los elementos
     ================================================================== */
  R.permutaciones = function (n) {
    shell(n,
      'Permutacions',
      'Una permutació és una <b>ordenació de tots</b> els elements: no es descarta cap, només canvia l\'ordre. ' +
      'Per això $P_n = V_{n,n} = n!$. Escriu els elements separats per espais o comes: ' +
      '<code>A B C</code>, <code>Ana Berta Carlos</code>, <code>1 2 3 4</code>. ' +
      'Amb 3 elements hi ha 6 ordenacions i les veuràs totes; amb 10 ja hi ha 3 628 800.',
      [
        { id: 'els', label: 'Elements que s\'ordenen', type: 'text', value: 'A B C' },
        { type: 'presets', list: [
          { label: 'Tres lletres',            apply: function (c) { c.els.value = 'A B C'; } },
          { label: 'Cinc persones',         apply: function (c) { c.els.value = 'Ana Berta Carlos Diana Eva'; } },
          { label: 'Sis llibres al prestatge',apply: function (c) { c.els.value = 'L1 L2 L3 L4 L5 L6'; } },
          { label: 'Set tests',          apply: function (c) { c.els.value = 'M1 M2 M3 M4 M5 M6 M7'; } },
          { label: 'Onze de l\'equip',        apply: function (c) { c.els.value = '1 2 3 4 5 6 7 8 9 10 11'; } }
        ] }
      ],
      function (v) {
        var E = elementos(v.els);
        var nn = E.length;
        var val = S.fact(nn);

        var slots = '<div class="ap-slots">';
        for (var i = 0; i < Math.min(nn, 12); i++) {
          if (i) slots += '<span class="ap-mul">×</span>';
          slots += '<span class="ap-slot">' + (nn - i) + '<small>lugar ' + (i + 1) + '</small></span>';
        }
        if (nn > 12) slots += '<span class="ap-mul">×</span><span class="ap-slot">…<small>fins a 1</small></span>';
        slots += '</div>';

        var lista = '';
        if (nn <= 6) {
          var t = S.tuplas(E, nn, 'P', 800);
          lista = '<div class="mx-info">Totes les permutacions, escrites una a una:</div>' +
                  pintaTuplas(t, nn <= 4 && E.every(function (x) { return x.length === 1; }) ? '' : '-');
        }

        return slots +
          resultado(bigTxt(val), 'ordenacions diferents dels ' + nn + ' elements') +
          '<div class="mx-info">' + KD('P_{' + nn + '} = V_{' + nn + ',' + nn + '} = ' + nn + '! = ' + bigTex(val)) + '</div>' +
          lista +
          '<div class="mx-info"><b>Per què $P_n = V_{n,n}$.</b> S\'està aplicant la fórmula de les variacions amb $m=n$: ' +
          KD('V_{n,n} = \\dfrac{n!}{(n-n)!} = \\dfrac{n!}{0!} = \\dfrac{n!}{1} = n!') +
          'Aquí es veu per a què serveix el conveni $0!=1$: sense ell, la fórmula general es trencaria just en aquest cas.</div>' +
          '<div class="mx-info"><b>Sentit del creixement.</b> Afegir un element més no suma, <b>multiplica</b> per ' +
          (nn + 1) + ': amb ' + (nn + 1) + ' elements hi hauria ' + bigTxt(S.fact(nn + 1)) + ' ordenacions. ' +
          'Per això ordenar és una tasca que es torna inabastable de seguida.</div>';
      });
  };

  /* ==================================================================
     18) circulares — la mesa redonda
     ================================================================== */
  R.circulares = function (n) {
    shell(n,
      'Permutacions circulars',
      'Al voltant d\'una taula rodona <b>no hi ha primera cadira</b>: si tothom s\'aixeca i s\'asseu una cadira a la dreta, ' +
      'la distribució és la mateixa. Cada ordenació en línia té $n$ còpies girades que valen igual, així que ' +
      '$PC_n = \\dfrac{n!}{n} = (n-1)! = P_{n-1}$. ' +
      'Mou el control lliscant de gir i comprova amb els ulls que la disposició no canvia.',
      [
        { id: 'nn',  label: 'n · persones en la taula', type: 'range', min: 3, max: 10, step: 1, value: 5 },
        { id: 'gir', label: 'Gira la taula (posicions)', type: 'range', min: 0, max: 9, step: 1, value: 0 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 10, 'n');
        var g = entero(v.gir, 0, 9, 'El gir') % nn;
        var val = S.PC(nn);
        var lineal = S.fact(nn);

        var NOMS = ['Ana', 'Bruno', 'Clara', 'David', 'Elena', 'Fèlix', 'Gemma', 'Hug', 'Iris', 'Jan'];
        var pers = NOMS.slice(0, nn);

        /* cy separado del título lo suficiente para que la etiqueta
           «silla 1», que va por encima del primer asiento, no lo toque. */
        var W = 900, H = 486, cx = 330, cy = 264, Rr = 152, body = '';

        body += txt(W / 2, 34, 'Taula rodona de ' + nn + ' persones · gir de ' + g + ' posici' + (g === 1 ? 'ó' : 'ons'),
                    { size: 19, weight: '700', fill: '#37474f' });

        /* mesa */
        body += circle(cx, cy, Rr - 46, '#f5efe2', '#c9b892', 3);
        body += txt(cx, cy + 6, 'mesa', { size: 16, fill: '#a1875a', weight: '700' });

        for (var i = 0; i < nn; i++) {
          var ang = -Math.PI / 2 + (2 * Math.PI * i) / nn;
          var px = cx + Rr * Math.cos(ang), py = cy + Rr * Math.sin(ang);
          var quien = pers[(i - g + nn * 2) % nn];
          var col = (i === 0) ? COL.naranja : COL.azul;
          body += circle(px, py, 30, '#fff', col, 3);
          body += txt(px, py + 6, esc(quien.slice(0, 5)), { size: 14.5, weight: '700', fill: col });
          /* silla numerada */
          /* La etiqueta se ancla hacia fuera del círculo: a la derecha del
             asiento si está en la mitad derecha, y a la izquierda si está en
             la mitad izquierda. Así nunca se monta sobre el asiento. */
          var cxx = Math.cos(ang), cyy = Math.sin(ang);
          var anc = Math.abs(cxx) < 0.25 ? 'middle' : (cxx > 0 ? 'start' : 'end');
          var lx = cx + (Rr + 38) * cxx, ly = cy + (Rr + 38) * cyy;
          body += txt(lx, ly + 5, 'cadira ' + (i + 1), { size: 12.5, fill: '#78909c', anchor: anc });
        }
        /* flecha de giro */
        if (g > 0) {
          body += path('M ' + (cx + 96) + ' ' + (cy - 96) + ' A 136 136 0 0 1 ' + (cx + 128) + ' ' + (cy - 40),
                       COL.naranja, 3.4);
          body += path('M ' + (cx + 118) + ' ' + (cy - 50) + ' L ' + (cx + 128) + ' ' + (cy - 40) +
                       ' L ' + (cx + 116) + ' ' + (cy - 34), COL.naranja, 3.4);
        }

        /* panel derecho */
        var px0 = 620;
        body += rect(px0 - 30, 100, 300, 340, '#f7fafd', '#dbe6f2', { sw: 2 });
        body += txt(px0 + 120, 134, 'La mateixa disposició', { size: 17, weight: '700', fill: COL.azulOsc });
        var orden = [];
        for (var j = 0; j < nn; j++) orden.push(pers[(j - g + nn * 2) % nn]);
        body += txt(px0 + 120, 166, 'llegida des de la cadira 1:', { size: 14, fill: '#546e7a' });
        var texto = orden.join(' → ');
        var trozos = [];
        var acum = '';
        orden.forEach(function (o, k) {
          if ((acum + o).length > 22) { trozos.push(acum); acum = ''; }
          acum += (acum ? ' → ' : '') + o;
        });
        if (acum) trozos.push(acum);
        trozos.forEach(function (tr, k) {
          body += txt(px0 + 120, 198 + k * 26, esc(tr), { size: 14.5, weight: '700', fill: '#263238', family: MONO });
        });
        body += txt(px0 + 120, 326, 'Veïns de cada persona:', { size: 14, fill: '#546e7a' });
        body += txt(px0 + 120, 352, 'no canvien en girar', { size: 15, weight: '800', fill: COL.verde });
        body += txt(px0 + 120, 394, 'per això les ' + nn + ' rotacions', { size: 13.5, fill: '#546e7a' });
        body += txt(px0 + 120, 414, 'compten com UNA sola', { size: 13.5, weight: '700', fill: COL.rojo });

        var fig = svgWrap(body, W, H, 'Taula rodona de ' + nn + ' persones');

        return fig +
          resultado(bigTxt(val), 'disposicions circulars realment diferents') +
          '<div class="mx-info">' +
          KD('PC_{' + nn + '} = \\dfrac{P_{' + nn + '}}{' + nn + '} = \\dfrac{' + nn + '!}{' + nn + '} = (' + nn + '-1)! = ' +
             (nn - 1) + '! = ' + bigTex(val)) + '</div>' +
          '<div class="ap-grid2">' +
            '<div class="ap-card"><div class="ap-card-tit">Si fos un banc recte</div>' +
              resultado(bigTxt(lineal), 'ordenacions') +
              '<div class="mx-info" style="font-size:.82rem">Hi ha una primera plaça, així que cada ordre és diferent.</div></div>' +
            '<div class="ap-card"><div class="ap-card-tit">En taula rodona</div>' +
              resultado(bigTxt(val), 'disposiciones') +
              '<div class="mx-info" style="font-size:.82rem">Cada disposició s\'ha comptat ' + nn + ' vegades (una per gir).</div></div>' +
          '</div>' +
          '<div class="mx-info"><b>Com raonar-ho sense memoritzar.</b> Fixa una persona, per exemple l\'Anna, en qualsevol cadira: ' +
          'com no hi ha cadira privilegiada, això no perd generalitat. Les ' + (nn - 1) + ' restants es col·loquen lliurement en les ' +
          (nn - 1) + ' cadires que queden: ' + K((nn - 1) + '! = ' + bigTex(val)) + '. El mateix resultat, sense dividir res.</div>' +
          '<div class="mx-info"><b>Pregunta per a pensar.</b> I si la taula fos rodona però les cadires estiguessin numerades? ' +
          'Llavors sí que hi hauria posició de referència i tornaríem a ' + K(nn + '! = ' + bigTex(lineal)) + '. ' +
          'El que decideix la fórmula no és la forma de la taula, sinó si existeix o no un punt de referència.</div>';
      });
  };

  /* ==================================================================
     19) permutacionesRep — cuando hay elementos idénticos
     ================================================================== */
  R.permutacionesRep = function (n) {
    shell(n,
      'Permutacions amb repetició',
      'Si alguns elements són <b>indistingibles</b>, intercanviar-los no crea una ordenació nova. ' +
      'Es compta com si tots fossin diferents ($n!$) i després es <b>divideix</b> pel factorial de cada grup de repetits. ' +
      'Escriu una paraula sense espais: <code>CASA</code>, <code>MATEMATIQUES</code>, <code>PATATA</code>. ' +
      'L\'applet detecta només quantes vegades es repeteix cada lletra.',
      [
        { id: 'pal', label: 'Paraula', type: 'text', value: 'CASA' },
        { type: 'presets', list: [
          { label: 'CASA',        apply: function (c) { c.pal.value = 'CASA'; } },
          { label: 'MATEMATIQUES', apply: function (c) { c.pal.value = 'MATEMATIQUES'; } },
          { label: 'PATATA',      apply: function (c) { c.pal.value = 'PATATA'; } },
          { label: 'ELIPSE',      apply: function (c) { c.pal.value = 'ELIPSE'; } },
          { label: 'CARLES',      apply: function (c) { c.pal.value = 'CARLES'; } }
        ] }
      ],
      function (v) {
        var L = letras(v.pal);
        var nn = L.length;
        var mult = S.multiplicidades(L);
        var claves = Object.keys(mult).sort();
        var reps = claves.map(function (k) { return mult[k]; });
        var val = S.PR(reps);
        var sinAjuste = S.fact(nn);

        /* tabla de multiplicidades */
        var h = '<table class="ap-tbl ap-cmb"><thead><tr><th>Lletra</th>';
        claves.forEach(function (k) { h += '<th>' + esc(k) + '</th>'; });
        h += '<th>Total</th></tr></thead><tbody><tr><th>Vegades que apareix</th>';
        claves.forEach(function (k) {
          h += '<td class="ap-num"' + (mult[k] > 1 ? ' style="background:#fff7e6;color:#7a4b00;font-weight:700"' : '') +
               '>' + mult[k] + '</td>';
        });
        h += '<td class="ap-num"><b>' + nn + '</b></td></tr></tbody></table>';

        var repetidas = claves.filter(function (k) { return mult[k] > 1; });
        var divisor = repetidas.length
          ? repetidas.map(function (k) { return mult[k] + '!'; }).join(' \\cdot ')
          : '1';
        var divisorVal = 1n;
        repetidas.forEach(function (k) { divisorVal *= S.fact(mult[k]); });

        var formulaSup = repetidas.length
          ? 'P_{' + nn + '}^{' + repetidas.map(function (k) { return mult[k]; }).join(',') + '}'
          : 'P_{' + nn + '}';

        var lista = '';
        if (Number(val) <= 300) {
          var a = S.anagramas(L, 300);
          lista = '<div class="mx-info">Les ' + bigTxt(val) + ' ordenacions diferents, escrites una a una:</div>' +
                  '<div class="ap-tuplas">' +
                  a.lista.map(function (s) { return '<span class="ap-tup">' + esc(s) + '</span>'; }).join('') +
                  '</div>';
        }

        var razon = repetidas.length
          ? '<div class="mx-info"><b>Per què es divideix.</b> Imagina que les lletres repetides porten una etiqueta secreta: ' +
            repetidas.map(function (k) {
              var subs = [];
              for (var i = 1; i <= mult[k]; i++) subs.push(k + '<sub>' + i + '</sub>');
              return subs.join(', ');
            }).join(' i ') +
            '. Amb aquestes etiquetes hauria ' + bigTxt(sinAjuste) + ' ordenacions. ' +
            'Però en treure-les, cada ordenació real apareix repetida ' + bigTxt(divisorVal) +
            ' vegades, una per cada manera de remenar les etiquetes entre si. Per això cal dividir.</div>'
          : '<div class="mx-info">En aquesta paraula <b>no es repeteix cap lletra</b>, de manera que no hi ha res a dividir: ' +
            'és una permutació ordinària, ' + K('P_{' + nn + '} = ' + nn + '! = ' + bigTex(val)) + '.</div>';

        return h +
          resultado(bigTxt(val), 'paraules diferents (amb o sense sentit) que es poden formar') +
          '<div class="mx-info">' +
          KD(formulaSup + ' = \\dfrac{' + nn + '!}{' + divisor + '} = \\dfrac{' + bigTex(sinAjuste) + '}{' +
             bigTex(divisorVal) + '} = ' + bigTex(val)) + '</div>' +
          razon + lista +
          '<div class="mx-info"><b>Comprovació de coherència.</b> El resultat ha de ser un nombre enter: ' +
          'si en dividir et surt un decimal, has comptat malament alguna multiplicitat. ' +
          'A més, sempre es compleix ' + K('P_n^{a,b,\\dots} \\le n!') + ', amb igualtat només si no es repeteix res.</div>';
      });
  };

  /* ==================================================================
     20) anagramas — el generador, con condiciones
     ================================================================== */
  R.anagramas = function (n) {
    shell(n,
      'Anagrames amb condicions',
      'Compta les ordenacions d\'una paraula que compleixen una condició extra. ' +
      'Escriu la paraula i tria la condició en el desplegable. ' +
      'Aquest applet ensenya la tècnica més útil del tema: <b>col·locar primer el que està obligat</b> i comptar després la resta lliurement.',
      [
        { id: 'pal', label: 'Paraula', type: 'text', value: 'ROMA' },
        { id: 'cond', label: 'Condició', type: 'select', value: 'libre', options: [
          { value: 'libre',   label: 'Sense condició: totes les ordenacions' },
          { value: 'empieza', label: 'Ha de començar per la primera lletra escrita' },
          { value: 'vocalIni',label: 'Ha de començar per vocal' },
          { value: 'vocalFin',label: 'Ha d\'acabar en vocal' },
          { value: 'juntas',  label: 'Les dues primeres lletres van sempre juntes i en aquest ordre' }
        ] },
        { type: 'presets', list: [
          { label: 'ROMA',   apply: function (c) { c.pal.value = 'ROMA'; } },
          { label: 'CARLES', apply: function (c) { c.pal.value = 'CARLES'; } },
          { label: 'MIQUEL', apply: function (c) { c.pal.value = 'MIQUEL'; } },
          { label: 'CASA',   apply: function (c) { c.pal.value = 'CASA'; } },
          { label: 'DELIT',  apply: function (c) { c.pal.value = 'DELIT'; } }
        ] }
      ],
      function (v) {
        var L = letras(v.pal);
        if (L.length > 9) throw Error('Usa com a molt 9 lletres perquè l\'applet pugui enumerar i comprovar.');
        var nn = L.length;
        var VOC = 'AEIOUÀÁÈÉÍÏÒÓÚÜ';
        var cond = v.cond;
        if (cond === 'juntas' && nn < 2) throw Error('Per a aquesta condició la paraula necessita almenys 2 lletres.');

        var todas = S.anagramas(L, 400000);
        var total = todas.lista.length;

        function cumple(s) {
          if (cond === 'libre')    return true;
          if (cond === 'empieza')  return s.charAt(0) === L[0];
          if (cond === 'vocalIni') return VOC.indexOf(s.charAt(0)) >= 0;
          if (cond === 'vocalFin') return VOC.indexOf(s.charAt(s.length - 1)) >= 0;
          if (cond === 'juntas')   return s.indexOf(L[0] + L[1]) >= 0;
          return true;
        }
        var buenas = todas.lista.filter(cumple);

        /* Razonamiento teórico según la condición */
        var teoria = '';
        var mult = S.multiplicidades(L);
        var repsArr = Object.keys(mult).map(function (k) { return mult[k]; });
        var totTeo = S.PR(repsArr);

        if (cond === 'libre') {
          teoria = KD('P_{' + nn + '}' + (repsArr.some(function (x) { return x > 1; }) ? '^{\\text{rep}}' : '') +
                      ' = ' + bigTex(totTeo));
        } else if (cond === 'empieza') {
          var resto = L.slice();
          resto.splice(resto.indexOf(L[0]), 1);
          var mr = S.multiplicidades(resto);
          var vr = S.PR(Object.keys(mr).map(function (k) { return mr[k]; }));
          teoria = '<b>Raonament.</b> La primera posició ja està decidida: l\'ocupa ' + esc(L[0]) +
                   '. Les ' + (nn - 1) + ' lletres restants s\'ordenen lliurement.' +
                   KD('1 \\cdot P_{' + (nn - 1) + '} = ' + bigTex(vr));
        } else if (cond === 'juntas') {
          var bloque = L.slice(2);
          bloque.push('[' + L[0] + L[1] + ']');
          var mb = S.multiplicidades(bloque);
          var vb = S.PR(Object.keys(mb).map(function (k) { return mb[k]; }));
          teoria = '<b>Raonament del bloc.</b> Enganxa les dues lletres i tracta-les com <b>una sola peça</b>: ' +
                   '<code>[' + esc(L[0] + L[1]) + ']</code>. Ara hi ha ' + (nn - 1) + ' peces que ordenar.' +
                   KD('P_{' + (nn - 1) + '} = ' + (nn - 1) + '! = ' + bigTex(vb)) +
                   'Com l\'ordre dins del bloc està fixat, no es multiplica per res més. ' +
                   'Si l\'enunciat digués «juntes en qualsevol ordre», caldria multiplicar per $2!=2$.';
        } else {
          var cuantas = L.filter(function (c) { return VOC.indexOf(c) >= 0; }).length;
          teoria = '<b>Raonament.</b> Es tria primer la lletra de la posició obligada (hi ha ' + cuantas +
                   ' vocal' + (cuantas === 1 ? '' : 's') + ' en la paraula, però cura amb les repetides) ' +
                   'i després s\'ordenen lliurement les ' + (nn - 1) + ' restants. ' +
                   'L\'applet ha comprovat el resultat enumerant les ' + total + ' ordenacions una a una.';
        }

        var muestra = '';
        if (buenas.length <= 300) {
          muestra = '<div class="ap-tuplas">' +
            buenas.map(function (s) { return '<span class="ap-tup ap-keep">' + esc(s) + '</span>'; }).join('') +
            '</div>';
        }

        return resultado(bigTxt(BigInt(buenas.length)), 'ordenacions que compleixen la condició') +
          '<div class="ap-kvs">' +
            '<span class="ap-kv">Ordenacions totals: <b>' + bigTxt(BigInt(total)) + '</b></span>' +
            '<span class="ap-kv">Que compleixen: <b>' + buenas.length + '</b></span>' +
            '<span class="ap-kv">Proporció: <b>' + nc(buenas.length / total * 100, 2) + ' %</b></span>' +
          '</div>' +
          '<div class="mx-info">' + teoria + '</div>' + muestra +
          '<div class="mx-info"><b>Estratègia general.</b> Quan hi ha una restricció, l\'ordre de treball és sempre el mateix: ' +
          '<b>1)</b> col·loca el que està obligat; <b>2)</b> compta de quantes formes pots fer-ho; ' +
          '<b>3)</b> compta lliurement el que queda; <b>4)</b> multiplica. ' +
          'Mai a l\'inrevés.</div>';
      });
  };

  /* ==================================================================
     21) bloques — elementos que van juntos o separados
     ================================================================== */
  R.bloques = function (n) {
    shell(n,
      'Elements junts o separats',
      'Un tipus de problema que cau sempre: col·locar $n$ persones <b>amb una condició de veïnatge</b>. ' +
      'Tria quantes persones hi ha i quantes d\'elles estan obligades a anar juntes. ' +
      'L\'applet compara els tres casos: sense condició, obligades a anar juntes, i prohibit que vagin juntes.',
      [
        { id: 'nn', label: 'n · persones en total', type: 'range', min: 3, max: 10, step: 1, value: 5 },
        { id: 'kk', label: 'k · persones que formen el bloc', type: 'range', min: 2, max: 4, step: 1, value: 2 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 10, 'n'), kk = entero(v.kk, 2, 4, 'k');
        if (kk > nn) throw Error('El bloc no pot tenir més persones que el total.');

        var libre = S.fact(nn);
        var piezas = nn - kk + 1;
        var juntas = S.fact(piezas) * S.fact(kk);
        var separadas = libre - juntas;

        /* Ilustración del bloque */
        var W = 920, H = 250, body = '';
        body += txt(W / 2, 32, 'De ' + nn + ' persones, ' + kk + ' han d\'anar sempre juntes',
                    { size: 19, weight: '700', fill: '#37474f' });

        var y1 = 66, y2 = 158, bw = 62, gap = 12;
        /* fila 1: personas sueltas */
        var tot1 = nn * bw + (nn - 1) * gap, x1 = (W - tot1) / 2;
        body += txt(x1 - 10, y1 + 34, 'sense condició:', { anchor: 'end', size: 14.5, weight: '700', fill: '#546e7a' });
        for (var i = 0; i < nn; i++) {
          var col = i < kk ? COL.naranja : COL.azul;
          body += rect(x1 + i * (bw + gap), y1, bw, 56, i < kk ? '#fff7e6' : '#f2f7fd', col, { sw: 2.2 });
          body += txt(x1 + i * (bw + gap) + bw / 2, y1 + 36, String.fromCharCode(65 + i),
                      { size: 22, weight: '800', fill: i < kk ? '#7a4b00' : COL.azulOsc });
        }
        body += txt(W / 2, y1 + 80, nn + '! = ' + bigTxt(libre) + ' ordenacions',
                    { size: 16, weight: '700', fill: COL.azulOsc });

        /* fila 2: bloque pegado */
        var wBloque = kk * bw + (kk - 1) * 4;
        var tot2 = wBloque + (nn - kk) * (bw + gap);
        var x2 = (W - tot2) / 2;
        body += txt(x2 - 10, y2 + 34, 'amb bloc:', { anchor: 'end', size: 14.5, weight: '700', fill: '#546e7a' });
        body += rect(x2 - 5, y2 - 6, wBloque + 10, 68, '#fff3e0', COL.naranja, { sw: 3 });
        for (i = 0; i < kk; i++) {
          body += rect(x2 + i * (bw + 4), y2, bw, 56, '#fff', COL.naranja, { sw: 1.8 });
          body += txt(x2 + i * (bw + 4) + bw / 2, y2 + 36, String.fromCharCode(65 + i),
                      { size: 22, weight: '800', fill: '#7a4b00' });
        }
        for (i = kk; i < nn; i++) {
          var xx = x2 + wBloque + 10 + (i - kk) * (bw + gap);
          body += rect(xx, y2, bw, 56, '#f2f7fd', COL.azul, { sw: 2.2 });
          body += txt(xx + bw / 2, y2 + 36, String.fromCharCode(65 + i), { size: 22, weight: '800', fill: COL.azulOsc });
        }
        body += txt(W / 2, y2 + 84, piezas + '! · ' + kk + '! = ' + bigTxt(S.fact(piezas)) + ' · ' +
                    bigTxt(S.fact(kk)) + ' = ' + bigTxt(juntas) + ' ordenacions',
                    { size: 16, weight: '700', fill: '#7a4b00' });

        var fig = svgWrap(body, W, H, 'Bloc de ' + kk + ' persones dins de ' + nn);

        return fig +
          '<div class="ap-grid3">' +
            '<div class="ap-card"><div class="ap-card-tit">Sense condició</div>' +
              '<div style="text-align:center">' + K('P_{' + nn + '} = ' + nn + '!') + '</div>' +
              resultado(bigTxt(libre), '') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">Les ' + kk + ' juntas</div>' +
              '<div style="text-align:center">' + K('P_{' + piezas + '} \\cdot P_{' + kk + '}') + '</div>' +
              resultado(bigTxt(juntas), '') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">Mai les ' + kk + ' juntas</div>' +
              '<div style="text-align:center">' + K(nn + '! - ' + piezas + '!\\cdot ' + kk + '!') + '</div>' +
              resultado(bigTxt(separadas), '') + '</div>' +
          '</div>' +
          '<div class="mx-info"><b>La tècnica del bloc, en dos passos.</b><br>' +
          '<b>1)</b> Enganxa les ' + kk + ' persones obligades i tracta-les com <b>una sola peça</b>. ' +
          'Ara hi ha ' + piezas + ' peces, que s\'ordenen de ' + K(piezas + '! = ' + bigTex(S.fact(piezas))) + ' formes.<br>' +
          '<b>2)</b> Dins del bloc, aquestes ' + kk + ' persones també poden reordenar-se entre si: ' +
          K(kk + '! = ' + bigTex(S.fact(kk))) + ' formes.<br>' +
          'Multiplicant: ' + K(bigTex(S.fact(piezas)) + ' \\cdot ' + bigTex(S.fact(kk)) + ' = ' + bigTex(juntas)) + '.</div>' +
          '<div class="mx-info"><b>I el cas contrari, amb el complementari.</b> «Que mai vagin juntes» és l\'oposat de «que vagin juntes», ' +
          'així que n\'hi ha prou amb restar: ' + K(bigTex(libre) + ' - ' + bigTex(juntas) + ' = ' + bigTex(separadas)) + '. ' +
          'Comptar directament les separades seria molt més laboriós.</div>';
      });
  };

  /* ==================================================================
     22) combinaciones — C(n,m) con enumeración
     ================================================================== */
  R.combinaciones = function (n) {
    shell(n,
      'Combinacions',
      'Tria $m$ elements d\'un conjunt de $n$ <b>sense importar l\'ordre</b> i <b>sense repetir</b>. ' +
      'Un grup, un equip, un comitè o un ram són combinacions: tant és l\'ordre en què diguis els noms. ' +
      'Escriu els elements separats per espais o comes: <code>M I Q U E L</code>, <code>1 2 3 4 5 6 7</code>.',
      [
        { id: 'els', label: 'Elements disponibles', type: 'text', value: 'M I Q U E L' },
        { id: 'mm',  label: 'm · quants es trien', type: 'number', min: 0, max: 10, value: 4 },
        { type: 'presets', list: [
          { label: 'MIQUEL, de 4 en 4',       apply: function (c) { c.els.value = 'M I Q U E L'; c.mm.value = 4; } },
          { label: 'Set amics, tria\'n 3',  apply: function (c) { c.els.value = 'Ana Bru Cla Dan Eva Fer Gal'; c.mm.value = 3; } },
          { label: 'Sis plantes, rams de 3',apply: function (c) { c.els.value = 'P1 P2 P3 P4 P5 P6'; c.mm.value = 3; } },
          { label: 'Comitè de 2 entre 6',     apply: function (c) { c.els.value = 'A B C D E F'; c.mm.value = 2; } },
          { label: 'DELIT, de 4 en 4',        apply: function (c) { c.els.value = 'D E L I T'; c.mm.value = 4; } }
        ] }
      ],
      function (v) {
        var E = elementos(v.els);
        var nn = E.length;
        var mm = entero(v.mm, 0, 10, 'm');
        if (mm > nn) throw Error('No podeu triar ' + mm + ' elements diferents d\'un conjunt de ' + nn + '.');

        var val = S.C(nn, mm);
        var varia = S.V(nn, mm);
        var t = S.tuplas(E, mm, 'C', 300);

        return resultado(bigTxt(val), 'combinacions de ' + nn + ' elements presos de ' + mm + ' en ' + mm) +
          '<div class="mx-info">' +
          KD('C_{' + nn + ',' + mm + '} = \\dbinom{' + nn + '}{' + mm + '} = \\dfrac{' + nn + '!}{' + mm + '!\\,(' + nn + '-' + mm + ')!}' +
             ' = \\dfrac{' + nn + '!}{' + mm + '!\\;' + (nn - mm) + '!} = ' + bigTex(val)) + '</div>' +
          '<div class="mx-info">I pel camí curt, dividint les variacions entre les permutacions del grup:' +
          KD('C_{' + nn + ',' + mm + '} = \\dfrac{V_{' + nn + ',' + mm + '}}{P_{' + mm + '}} = \\dfrac{' + bigTex(varia) +
             '}{' + bigTex(S.fact(mm)) + '} = ' + bigTex(val)) + '</div>' +
          (mm >= 1 && t.lista.length ? '<div class="mx-info">Tots els grups possibles:</div>' + pintaTuplas(t, '') : '') +
          '<div class="mx-info"><b>Comprova-ho tu.</b> A la llista de dalt ' +
          (nn >= 2 && mm >= 2 ? 'apareix <code>' + esc(E.slice(0, mm).join('')) + '</code> una sola vegada. ' +
           'La seva versió en un altre ordre no està, perquè seria el mateix grup. ' : '') +
          'Per això hi ha ' + bigTxt(val) + ' combinacions enfront de ' + bigTxt(varia) + ' variacions: ' +
          'exactament ' + bigTxt(S.fact(mm)) + ' vegades menys, que és $' + mm + '!$.</div>' +
          '<div class="mx-info"><b>Notació.</b> Els símbols ' + K('C_{n,m}') + ', ' + K('\\dbinom{n}{m}') + ' i ' +
          K('C_n^m') + ' signifiquen el mateix. El del centre es llegeix "<b>' + nn + ' sobre ' + mm +
          '</b>» i s\'anomena <b>nombre combinatori</b>. Mai és una fracció: no porta ratlla.</div>';
      });
  };

  /* ==================================================================
     23) ordenNoOrden — VR, V y C en el mismo ejemplo
     ================================================================== */
  R.ordenNoOrden = function (n) {
    shell(n,
      'Amb ordre, sense ordre, amb repetició',
      'El mateix enunciat dona tres respostes diferents segons dues decisions: si importa l\'ordre i si es pot repetir. ' +
      'Amb 3 elements presos de 2 en 2 surten <b>9</b>, <b>6</b> i <b>3</b>. ' +
      'Mou els controls lliscants i observa les tres llistes en paral·lel: són la mateixa pregunta amb tres regles de joc.',
      [
        { id: 'nn', label: 'n · elements (s\'usen A, B, C…)', type: 'range', min: 2, max: 6, step: 1, value: 3 },
        { id: 'mm', label: 'm · grandària del grup',              type: 'range', min: 1, max: 4, step: 1, value: 2 }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 6, 'n'), mm = entero(v.mm, 1, 4, 'm');
        var E = [];
        for (var i = 0; i < nn; i++) E.push(String.fromCharCode(65 + i));

        var vr = S.VR(nn, mm);
        var vv = mm <= nn ? S.V(nn, mm) : null;
        var cc = mm <= nn ? S.C(nn, mm) : null;

        function panel(tit, sub, val, modo, col) {
          var lista = '';
          if (val !== null) {
            var t = S.tuplas(E, mm, modo, 200);
            lista = '<div class="ap-tuplas">' +
              t.lista.map(function (x) { return '<span class="ap-tup">' + esc(x.join('')) + '</span>'; }).join('') +
              '</div>';
          }
          return '<div class="ap-card"><div class="ap-card-tit" style="color:' + col + '">' + tit + '</div>' +
            '<div style="text-align:center;font-size:.84rem;color:#546e7a">' + sub + '</div>' +
            (val !== null
              ? '<div class="ap-res" style="justify-content:center"><span class="ap-res-num">' + bigTxt(val) + '</span></div>' + lista
              : '<div class="mx-bad ap-err">Necessita m ≤ n.</div>') +
            '</div>';
        }

        return '<div class="ap-grid3">' +
            panel('Amb ordre, amb repetició', 'variacions amb repetició ' + nn + '<sup>' + mm + '</sup>', vr, 'VR', COL.morado) +
            panel('Amb ordre, sense repetició', 'variacions ' + nn + '·' + (nn - 1) + '…', vv, 'V', COL.azulOsc) +
            panel('Sense ordre, sense repetició', 'combinacions', cc, 'C', COL.verde) +
          '</div>' +
          (vv !== null
            ? '<div class="mx-info"><b>Les tres quantitats estan encadenades.</b>' +
              KD('VR_{' + nn + ',' + mm + '} = ' + bigTex(vr) + ' \\;\\ge\\; V_{' + nn + ',' + mm + '} = ' + bigTex(vv) +
                 ' \\;\\ge\\; C_{' + nn + ',' + mm + '} = ' + bigTex(cc)) +
              'En prohibir la repetició es perden agrupacions; en deixar de mirar l\'ordre es perden més, ' +
              'exactament un factor ' + K(mm + '! = ' + bigTex(S.fact(mm))) + '.</div>'
            : '') +
          '<div class="mx-info"><b>La pregunta que ho decideix tot.</b> Agafa dues agrupacions qualssevol de la llista, ' +
          'per exemple <code>' + esc(E[0] + E[1]) + '</code> i <code>' + esc(E[1] + E[0]) + '</code>, i pregunta\'t: ' +
          '<i>en el meu problema, són la mateixa cosa o són dues coses diferents?</i> ' +
          'Si són la mateixa, són combinacions. Si són diferents, són variacions. No hi ha més.</div>';
      });
  };

  /* ==================================================================
     24) dividirPorM — la clave: agrupar las variaciones en clases
     ================================================================== */
  R.dividirPorM = function (n) {
    shell(n,
      'Per què es divideix entre m factorial',
      'Aquesta és la idea que converteix les variacions en combinacions i mereix veure\'s a poc a poc. ' +
      'L\'applet llista <b>totes</b> les variacions i les agrupa per caixes: dins de cada caixa hi ha les que tenen ' +
      '<b>els mateixos elements</b> i només es diferencien en l\'ordre. ' +
      'Compta les caixes: són les combinacions. Compta el que hi ha a cada caixa: sempre $m!$.',
      [
        { id: 'nn', label: 'n · elements', type: 'range', min: 2, max: 6, step: 1, value: 4 },
        { id: 'mm', label: 'm · grandària del grup', type: 'range', min: 2, max: 4, step: 1, value: 2 }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 6, 'n'), mm = entero(v.mm, 2, 4, 'm');
        if (mm > nn) throw Error('Cal m ≤ n.');
        var E = [];
        for (var i = 0; i < nn; i++) E.push(String.fromCharCode(65 + i));

        var varia = S.V(nn, mm), comb = S.C(nn, mm), pm = S.fact(mm);
        var tV = S.tuplas(E, mm, 'V', 3000);

        /* agrupar por conjunto ordenado alfabéticamente */
        var cajas = {};
        tV.lista.forEach(function (x) {
          var clave = x.slice().sort().join('');
          (cajas[clave] = cajas[clave] || []).push(x.join(''));
        });
        var claves = Object.keys(cajas).sort();

        var h = '<div class="ap-clases">';
        claves.forEach(function (k) {
          h += '<div class="ap-clase"><div class="ap-clase-cab">' + esc(k) + '</div><div class="ap-tuplas" style="max-height:none;border:none;background:none;padding:0">';
          cajas[k].forEach(function (s) { h += '<span class="ap-tup">' + esc(s) + '</span>'; });
          h += '</div></div>';
        });
        h += '</div>';

        var todasIguales = claves.every(function (k) { return cajas[k].length === Number(pm); });

        return '<div class="ap-kvs">' +
            '<span class="ap-kv">Variacions (totes les targetes): <b>' + bigTxt(varia) + '</b></span>' +
            '<span class="ap-kv">Caixes: <b>' + claves.length + '</b></span>' +
            '<span class="ap-kv">Targetes per caixa: <b>' + bigTxt(pm) + '</b></span>' +
          '</div>' + h +
          '<div class="mx-info">Hi ha <b>' + claves.length + '</b> caixes i en cadascuna hi ha exactament <b>' + bigTxt(pm) +
          '</b> targetes' + (todasIguales ? '' : ' (revisa: no totes coincideixen)') + '. Per tant:' +
          KD('\\underbrace{' + bigTex(varia) + '}_{V_{' + nn + ',' + mm + '}} = ' +
             '\\underbrace{' + bigTex(comb) + '}_{\\text{caixes}} \\times \\underbrace{' + bigTex(pm) + '}_{' + mm + '!}') +
          'I aïllant, la fórmula de les combinacions:' +
          KD('C_{' + nn + ',' + mm + '} = \\dfrac{V_{' + nn + ',' + mm + '}}{P_{' + mm + '}} = ' +
             '\\dfrac{n!}{(n-m)!} \\cdot \\dfrac{1}{m!} = \\dfrac{n!}{m!\\,(n-m)!}') +
          '</div>' +
          '<div class="mx-info"><b>L\'important no és la fórmula, és l\'argument.</b> ' +
          'Hem comptat el mateix de dues maneres: una vegada «de cop» (les variacions) i una altra «per caixes» ' +
          '(combinacions × ordenacions internes). Igualar els dos recomptes dona la fórmula. ' +
          'Aquesta tècnica, anomenada <b>doble recompte</b>, resol moltíssims problemes de combinatòria.</div>' +
          '<div class="mx-info"><b>Compte.</b> Dividir entre $m!$ només és legítim perquè <b>totes</b> les caixes tenen la mateixa mida. ' +
          'Si les caixes tinguessin mides diferents, dividir seria un error. Comprova-ho a les caixes de dalt: ' +
          'totes tenen ' + bigTxt(pm) + ' targetes, ni una més ni una menys.</div>';
      });
  };

  /* ==================================================================
     25) primitiva — la Lotería Primitiva
     ================================================================== */
  R.primitiva = function (n) {
    shell(n,
      'La Loteria Primitiva',
      'En la Primitiva es marquen 6 números d\'entre 49. La butlleta no canvia si les marques en un altre ordre ' +
      'i no pots marcar dues vegades el mateix: és una <b>combinació</b>. ' +
      'Canvia els paràmetres per comparar loteries de diferents països i veure com es dispara la dificultat.',
      [
        { id: 'nn', label: 'n · números del bombo', type: 'number', min: 2, max: 90, value: 49 },
        { id: 'mm', label: 'm · números que marques', type: 'number', min: 1, max: 12, value: 6 },
        { id: 'bo', label: 'Butlletes que jugues',     type: 'number', min: 1, max: 100000, value: 1 },
        { type: 'presets', list: [
          { label: 'Primitiva 6 de 49',   apply: function (c) { c.nn.value = 49; c.mm.value = 6; } },
          { label: 'Bonoloto 6 de 49',    apply: function (c) { c.nn.value = 49; c.mm.value = 6; } },
          { label: 'EuroMillones 5 de 50',apply: function (c) { c.nn.value = 50; c.mm.value = 5; } },
          { label: 'Loteria 6 de 45',     apply: function (c) { c.nn.value = 45; c.mm.value = 6; } },
          { label: 'Una fàcil: 3 de 10',  apply: function (c) { c.nn.value = 10; c.mm.value = 3; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 90, 'n'), mm = entero(v.mm, 1, 12, 'm');
        var bo = entero(v.bo, 1, 100000, 'Les butlletes');
        if (mm > nn) throw Error('No pots marcar més números dels que hi ha al bombo.');

        var val = S.C(nn, mm);
        var varia = S.V(nn, mm);
        var p = bo / Number(val);

        /* Cuadrícula de números del boleto */
        var cols = Math.min(10, nn);
        var filas = Math.ceil(nn / cols);
        var cel = 62, W = Math.max(700, cols * cel + 80), H = 84 + filas * cel + 30;
        var body = '';
        body += txt(W / 2, 36, 'Butlleta: marques ' + mm + ' dels ' + nn + ' números',
                    { size: 19, weight: '700', fill: '#37474f' });
        /* marcamos m números concretos para ilustrar */
        var marcados = {};
        for (var q = 0; q < mm; q++) marcados[Math.floor(q * (nn - 1) / Math.max(mm - 1, 1)) + 1] = 1;
        for (var i = 1; i <= nn; i++) {
          var r = Math.floor((i - 1) / cols), c = (i - 1) % cols;
          var x = 40 + c * cel, y = 66 + r * cel;
          var on = !!marcados[i];
          body += rect(x, y, cel - 8, cel - 8, on ? '#0d47a1' : '#fff', on ? '#0d47a1' : '#b0bec5', { sw: on ? 2.6 : 1.4, r: 8 });
          body += txt(x + (cel - 8) / 2, y + (cel - 8) / 2 + 7, String(i),
                      { size: 18, weight: on ? '800' : '600', fill: on ? '#fff' : '#37474f' });
        }
        body += txt(W / 2, H - 10, esc('C(' + nn + ',' + mm + ') = ' + bigTxt(val) + ' butlletes diferents'),
                    { size: 18, weight: '800', fill: COL.azulOsc });

        var fig = svgWrap(body, W, H, 'Butlleta de loteria de ' + nn + ' números');

        var seg = Number(val) / (bo * 2);   /* dos sorteos por semana */
        var años = seg / 52;

        return fig +
          resultado(bigTxt(val), 'combinacions possibles, és a dir, butlletes diferents') +
          '<div class="mx-info">' +
          KD('C_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{' + mm + '!\\,' + (nn - mm) + '!} = ' +
             '\\dfrac{V_{' + nn + ',' + mm + '}}{' + mm + '!} = \\dfrac{' + bigTex(varia) + '}{' + bigTex(S.fact(mm)) +
             '} = ' + bigTex(val)) + '</div>' +
          '<div class="mx-info">Probabilitat d\'encertar el ple amb ' + bo + ' butlleta' + (bo === 1 ? '' : 's') + ':' +
          KD('P = \\dfrac{\\text{casos favorables}}{\\text{casos possibles}} = \\dfrac{' + bo + '}{' + bigTex(val) +
             '} \\approx ' + esc(p.toExponential(3).replace('.', '{,}').replace('e', ' \\cdot 10^{') + '}')) +
          'És a dir, aproximadament <b>1 entre ' + bigTxt(BigInt(Math.round(Number(val) / bo))) + '</b>.</div>' +
          '<div class="mx-info"><b>Pensament crític.</b> Jugant ' + bo + ' butlleta' + (bo === 1 ? '' : 's') +
          ' en cada sorteig, i amb dos sortejos per setmana, tocaria en mitjana una vegada cada <b>' +
          bigTxt(BigInt(Math.round(años))) + ' anys</b>. Per comparar: l\'esperança de vida ronda els 83 anys. ' +
          'La combinatòria no diu que sigui impossible; diu exactament <b>com d\'improbable</b> és, i això és més útil.</div>' +
          '<div class="mx-info"><b>Un error molt estès.</b> Molta gent creu que la butlleta 1-2-3-4-5-6 és «menys probable» ' +
          'que una amb números dispersos. No ho és: <b>totes</b> les ' + bigTxt(val) +
          ' butlletes tenen exactament la mateixa probabilitat. El que sí que convé és evitar combinacions populars ' +
          '(dates, sèries) perquè, si toquen, el premi es reparteix entre més gent.</div>';
      });
  };

  /* ==================================================================
     26) dosCaminos — contar de dos maneras para autoverificarse
     ================================================================== */
  R.dosCaminos = function (n) {
    shell(n,
      'Compta de dues maneres',
      'La millor manera de saber si un recompte està bé és <b>fer-ho dues vegades per camins diferents</b>. ' +
      'Si tots dos donen el mateix, gairebé segur que és correcte; si no, hi ha un error en algun dels dos. ' +
      'Tria un problema i compara els dos raonaments.',
      [
        { id: 'pb', label: 'Problema', type: 'select', value: 'comite', options: [
          { value: 'comite',   label: 'Comitè de 2 persones entre 6' },
          { value: 'apreton',  label: 'Encaixades de mans entre n persones' },
          { value: 'diagonal', label: 'Diagonals d\'un polígon de n costats' },
          { value: 'triang',   label: 'Triangles amb n punts, sense tres alineats' },
          { value: 'partidos', label: 'Partits d\'una lliga a una volta' }
        ] },
        { id: 'nn', label: 'n', type: 'range', min: 3, max: 20, step: 1, value: 6 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 20, 'n');
        var pb = v.pb;

        var enun, camino1, camino2, val, extra = '';

        if (pb === 'comite' || pb === 'apreton' || pb === 'partidos') {
          val = S.C(nn, 2);
          var nombre = pb === 'comite' ? 'comitès de 2 persones'
                    : pb === 'apreton' ? 'encaixades'
                    : 'partits de lliga';
          enun = pb === 'comite'
            ? 'D\'un grup de ' + nn + ' persones es tria un <b>comitè de 2</b>. Quants comitès diferents hi ha?'
            : pb === 'apreton'
            ? 'En una reunió hi ha ' + nn + ' persones i <b>totes se saluden entre si</b> una vegada. Quantes encaixades de mans es donen?'
            : 'En una lliga de ' + nn + ' equips <b>tots juguen contra tots</b> una sola vegada. Quants partits hi ha?';
          camino1 = '<b>Camí 1 · amb la fórmula.</b> És triar-ne 2 de ' + nn + ' sense que importi l\'ordre:' +
            KD('C_{' + nn + ',2} = \\dfrac{' + nn + ' \\cdot ' + (nn - 1) + '}{2} = ' + bigTex(val));
          var suma = [];
          for (var i = nn - 1; i >= 1; i--) suma.push(i);
          var sumaTex = suma.length <= 10 ? suma.join(' + ') : suma.slice(0, 6).join(' + ') + ' + \\cdots + 1';
          var turnos = {
            comite: 'La primera persona pot formar comitè amb cadascuna de les altres ' + (nn - 1) + '; la segona (sense repetir la primera), amb ' + (nn - 2) + ' de noves; la tercera amb ' + (nn - 3) + '... fins a la penúltima, que només en pot formar 1:',
            apreton: 'La primera persona saluda ' + (nn - 1) + '; la segona ja ha saludat la primera, així que li\'n queden ' + (nn - 2) + ' de noves; la tercera ' + (nn - 3) + '... fins a la penúltima, que en saluda 1:',
            partidos: 'El primer equip juga ' + (nn - 1) + ' partits; del segon, sense comptar el que juga contra el primer, en queden ' + (nn - 2) + ' de nous; del tercer ' + (nn - 3) + '... fins al penúltim, que n\'aporta 1:',
          };
          camino2 = '<b>Camí 2 · comptant per torns.</b> ' + turnos[pb] +
            KD(sumaTex + ' = ' + bigTex(val));
          extra = 'Els dos camins coincideixen, i de pas hem demostrat una identitat coneguda: ' +
            KD('1 + 2 + \\cdots + (n-1) = \\dfrac{n(n-1)}{2} = \\dbinom{n}{2}');
        } else if (pb === 'diagonal') {
          var totalSeg = S.C(nn, 2);
          val = totalSeg - BigInt(nn);
          enun = 'Un polígon convex té ' + nn + ' vèrtexs. Quantes <b>diagonals</b> té?';
          camino1 = '<b>Camí 1 · restant els costats.</b> Cada parell de vèrtexs defineix un segment. ' +
            'Hi ha ' + K('C_{' + nn + ',2} = ' + bigTex(totalSeg)) + ' segments, però ' + nn + ' d\'ells són costats, no diagonals:' +
            KD('\\dbinom{' + nn + '}{2} - ' + nn + ' = ' + bigTex(totalSeg) + ' - ' + nn + ' = ' + bigTex(val));
          camino2 = '<b>Camí 2 · des de cada vèrtex.</b> De cada vèrtex surten ' + (nn - 3) +
            ' diagonals (no compten ell mateix ni els seus dos veïns). Amb ' + nn + ' vèrtexs serien ' +
            nn + '·' + (nn - 3) + ', però <b>cada diagonal s\'ha comptat dues vegades</b>, una per cada extrem:' +
            KD('\\dfrac{' + nn + ' \\cdot ' + (nn - 3) + '}{2} = ' + bigTex(val));
          extra = 'El segon camí il·lustra un perill clàssic: comptar cada objecte diverses vegades. ' +
            'Sempre cal preguntar-se «quantes vegades he comptat el mateix?» i dividir per aquesta quantitat.';
        } else {
          val = S.C(nn, 3);
          enun = 'En el pla hi ha ' + nn + ' punts i <b>no hi ha tres alineats</b>. Quants triangles diferents es poden formar?';
          camino1 = '<b>Camí 1 · triar vèrtexs.</b> Un triangle queda determinat pels seus 3 vèrtexs, sense ordre:' +
            KD('C_{' + nn + ',3} = \\dfrac{' + nn + '!}{3!\\,' + (nn - 3) + '!} = ' + bigTex(val));
          camino2 = '<b>Camí 2 · amb ordre i corregint.</b> Triar 3 punts <b>en ordre</b> dona ' +
            K('V_{' + nn + ',3} = ' + bigTex(S.V(nn, 3))) + ' ternes. Però cada triangle apareix ' +
            K('3! = 6') + ' vegades (una per cada ordre dels seus vèrtexs), així que:' +
            KD('\\dfrac{' + bigTex(S.V(nn, 3)) + '}{6} = ' + bigTex(val));
          extra = 'La hipòtesi «no hi ha tres alineats» és essencial: si tres punts estiguessin en línia recta no formarien triangle ' +
            'i caldria restar aquests casos. Llegir bé les hipòtesis de l\'enunciat forma part del problema.';
        }

        return '<div class="ap-enun">' + enun + '</div>' +
          resultado(bigTxt(val), 'casos diferents') +
          '<div class="ap-grid2">' +
            '<div class="ap-card">' + camino1 + '</div>' +
            '<div class="ap-card">' + camino2 + '</div>' +
          '</div>' +
          '<div class="mx-info"><span class="ap-badge si">els dos camins coincideixen</span> ' + extra + '</div>' +
          '<div class="mx-info"><b>Hàbit recomanable.</b> En l\'examen, si et sobra un minut, recompta el problema per un altre camí ' +
          'o comprova el resultat en un cas petit on puguis llistar tots els casos a mà. ' +
          'És l\'única forma fiable de detectar un error de plantejament.</div>';
      });
  };

  /* ==================================================================
     27) combinacionesRep — ampliación
     ================================================================== */
  R.combinacionesRep = function (n) {
    shell(n,
      'Combinacions amb repetició (ampliació)',
      'Cas que apareix menys en el temari, però convé conèixer: triar $m$ elements de $n$ tipus, ' +
      '<b>sense importar l\'ordre</b> però <b>podent repetir</b> tipus. ' +
      'Exemple: tres boles de gelat triant entre 7 sabors, i es pot repetir sabor. ' +
      'La fórmula és $CR_{n,m} = \\dbinom{n+m-1}{m}$.',
      [
        { id: 'nn', label: 'n · tipus disponibles', type: 'number', min: 1, max: 30, value: 7 },
        { id: 'mm', label: 'm · quants s\'agafen',  type: 'number', min: 0, max: 10, value: 3 },
        { type: 'presets', list: [
          { label: 'Gelat de 3 boles, 7 sabors', apply: function (c) { c.nn.value = 7; c.mm.value = 3; } },
          { label: 'Tres monedes de 4 valors',    apply: function (c) { c.nn.value = 4; c.mm.value = 3; } },
          { label: 'Dos daus indistingibles',    apply: function (c) { c.nn.value = 6; c.mm.value = 2; } },
          { label: 'Cinc caramels, 3 sabors',   apply: function (c) { c.nn.value = 3; c.mm.value = 5; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 1, 30, 'n'), mm = entero(v.mm, 0, 10, 'm');
        var val = S.CR(nn, mm);
        var sinRep = mm <= nn ? S.C(nn, mm) : null;

        var lista = '';
        if (Number(val) <= 200 && mm >= 1) {
          var E = [];
          for (var i = 0; i < nn; i++) E.push(String.fromCharCode(65 + i));
          var t = S.tuplas(E, mm, 'CR', 200);
          lista = '<div class="mx-info">Totes les seleccions possibles (els repetits són vàlids):</div>' + pintaTuplas(t, '');
        }

        /* Ilustración del truco de las barras y las estrellas */
        var W = 880, H = 170, body = '';
        body += txt(W / 2, 34, 'El truc de les estrelles i les barres', { size: 18, weight: '700', fill: '#37474f' });
        var cas = nn + mm - 1;
        var cw = Math.min(52, (W - 120) / cas), x0 = (W - cas * cw) / 2;
        for (var j = 0; j < cas; j++) {
          var esBarra = j >= mm;
          var x = x0 + j * cw;
          body += rect(x + 3, 62, cw - 6, 52, esBarra ? '#fff3e0' : '#e3f2fd',
                       esBarra ? COL.naranja : COL.azul, { sw: 2 });
          body += txt(x + cw / 2, 96, esBarra ? '|' : '★',
                      { size: 24, weight: '800', fill: esBarra ? '#7a4b00' : COL.azulOsc });
        }
        body += txt(W / 2, 144, 'Triar on van les ' + mm + ' estrelles entre les ' + cas +
                    ' caselles: C(' + cas + ',' + mm + ') = ' + bigTxt(val),
                    { size: 16, weight: '700', fill: COL.azulOsc });

        return svgWrap(body, W, H, 'Estrelles i barres') +
          resultado(bigTxt(val), 'seleccions diferents amb repetició permesa') +
          '<div class="mx-info">' +
          KD('CR_{' + nn + ',' + mm + '} = \\dbinom{n+m-1}{m} = \\dbinom{' + nn + '+' + mm + '-1}{' + mm + '} = \\dbinom{' +
             (nn + mm - 1) + '}{' + mm + '} = ' + bigTex(val)) + '</div>' +
          '<div class="mx-info"><b>D\'on surt la fórmula.</b> Representa la selecció amb ' + mm +
          ' estrelles (els objectes que agafes) separades per ' + (nn - 1) + ' barres (que divideixen els ' + nn +
          ' tipus). En total hi ha ' + (nn + mm - 1) + ' símbols i n\'hi ha prou amb decidir <b>en quines posicions</b> van les estrelles: ' +
          K('\\dbinom{' + (nn + mm - 1) + '}{' + mm + '}') + '. Enginyós, i perfectament rigorós.</div>' +
          (sinRep !== null
            ? '<div class="mx-info">Comparació: sense repetició només serien ' + K('C_{' + nn + ',' + mm + '} = ' + bigTex(sinRep)) +
              '. Permet repetir <b>afegeix</b> ' + bigTxt(val - sinRep) + ' seleccions noves.</div>'
            : '<div class="mx-info">Fixa\'t en què aquí $m > n$ i així i tot hi ha solució: amb repetició no hi ha límit superior per a $m$.</div>') +
          lista;
      });
  };

  /* ==================================================================
     28) pascal — el triángulo interactivo
     ================================================================== */
  R.pascal = function (n) {
    var filas = 10, selN = 5, selM = 2, modo = 'stifel';
    n.classList.add('applet');

    function pinta() {
      var h =
        '<h4 class="mx-title">Applet · Triangle de Pascal</h4>' +
        '<div class="mx-instr">Cada cel·la del triangle és un nombre combinatori: la cel·la de la fila ' +
        '<span data-tex="n"></span> i posició <span data-tex="m"></span> val ' +
        '<span data-tex="\\dbinom{n}{m}"></span>. <b>Fes clic a qualsevol cel·la</b> i l\'applet t\'ensenyarà una propietat diferent segons el mode triat: ' +
        'la regla de formació, la simetria, o la suma de tota la fila. ' +
        'Comença fent clic al 10 de la fila 5.</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>Files visibles</span>' +
            '<input class="mx-in" type="range" id="pf" min="4" max="16" step="1" value="' + filas + '"></label>' +
          '<label class="mx-field"><span>Què ressaltar en prémer</span>' +
            '<select class="mx-in" id="pm">' +
              '<option value="stifel">Regla de formació: suma dels dos de dalt</option>' +
              '<option value="simetria">Simetria respecte al centre</option>' +
              '<option value="fila">Suma de tota la fila</option>' +
            '</select></label>' +
        '</div>' +
        '<div class="ap-pascal" id="ptri"></div>' +
        '<div class="mx-out ap-out"></div>';
      n.innerHTML = h;
      S.tex(n);

      var pf = n.querySelector('#pf'), pm = n.querySelector('#pm');
      pf.value = filas; pm.value = modo;
      pf.addEventListener('input', function () { filas = Number(pf.value); if (selN > filas) { selN = filas; selM = 0; } pinta(); });
      pm.addEventListener('change', function () { modo = pm.value; pinta(); });

      var tri = n.querySelector('#ptri');
      var html = '';
      for (var f = 0; f <= filas; f++) {
        html += '<div class="ap-fila"><span class="ap-fila-lab">n = ' + f + '</span>';
        for (var m = 0; m <= f; m++) {
          var cls = 'ap-cel';
          if (f === selN && m === selM) cls += ' ap-sel';
          else if (modo === 'stifel' && f === selN - 1 && (m === selM - 1 || m === selM)) cls += ' ap-padre';
          else if (modo === 'simetria' && f === selN && m === selN - selM) cls += ' ap-espejo';
          else if (modo === 'fila' && f === selN) cls += ' ap-espejo';
          html += '<span class="' + cls + '" data-n="' + f + '" data-m="' + m + '">' + bigTxt(S.C(f, m)) + '</span>';
        }
        html += '</div>';
      }
      tri.innerHTML = html;
      tri.querySelectorAll('.ap-cel').forEach(function (c) {
        c.addEventListener('click', function () {
          selN = Number(c.dataset.n); selM = Number(c.dataset.m); pinta();
        });
      });

      var out = n.querySelector('.mx-out');
      var val = S.C(selN, selM);
      var txt2 = '<div class="mx-info">Has premut la cel·la de la fila <b>' + selN + '</b>, posició <b>' + selM + '</b>:' +
        KD('\\dbinom{' + selN + '}{' + selM + '} = C_{' + selN + ',' + selM + '} = \\dfrac{' + selN + '!}{' + selM + '!\\,' +
           (selN - selM) + '!} = ' + bigTex(val)) + '</div>';

      if (modo === 'stifel') {
        if (selN === 0) {
          txt2 += '<div class="mx-info">La cúspide val 1 per definició: ' + K('\\dbinom{0}{0} = 1') +
                  '. Hi ha exactament una forma de no triar res.</div>';
        } else {
          var a = S.C(selN - 1, selM - 1 < 0 ? 0 : selM - 1);
          var izq = selM - 1 >= 0 ? S.C(selN - 1, selM - 1) : 0n;
          var der = selM <= selN - 1 ? S.C(selN - 1, selM) : 0n;
          txt2 += '<div class="mx-info"><b>Regla de formació (identitat de Stifel).</b> Cada cel·la és la suma de les dues que té damunt ' +
            '(les marcades en taronja):' +
            KD('\\dbinom{' + selN + '}{' + selM + '} = \\dbinom{' + (selN - 1) + '}{' + (selM - 1) + '} + \\dbinom{' +
               (selN - 1) + '}{' + selM + '} \\;\\Longrightarrow\\; ' + bigTex(val) + ' = ' + bigTex(izq) + ' + ' + bigTex(der)) +
            '<b>Per què funciona.</b> Per a triar ' + selM + ' elements de ' + selN + ', fixa\'t en un de concret, diguem l\'últim. ' +
            'O bé ho tries (i et falten ' + (selM - 1) + ' dels ' + (selN - 1) + ' restants), o bé no ho tries ' +
            '(i necessites els ' + selM + ' d\'entre els ' + (selN - 1) + ' restants). Els dos casos són excloents: se sumen.</div>';
        }
      } else if (modo === 'simetria') {
        var esp = S.C(selN, selN - selM);
        txt2 += '<div class="mx-info"><b>Simetria.</b> El triangle és un mirall:' +
          KD('\\dbinom{' + selN + '}{' + selM + '} = \\dbinom{' + selN + '}{' + (selN - selM) + '} \\;\\Longrightarrow\\; ' +
             bigTex(val) + ' = ' + bigTex(esp)) +
          '<b>Per què.</b> Tria ' + selM + ' <b>Per què.</b> Triar ' + (selN - selM) +
          ' per a «quedar-se fora». Cada selecció determina l\'altra. ' +
          'Truc pràctic: per a calcular ' + K('\\dbinom{49}{47}') + ' no cal calcular res: és ' + K('\\dbinom{49}{2} = 1\\,176') + '.</div>';
      } else {
        var suma = 0n;
        for (var q = 0; q <= selN; q++) suma += S.C(selN, q);
        var terminos = [];
        for (q = 0; q <= Math.min(selN, 8); q++) terminos.push(bigTex(S.C(selN, q)));
        var tt = terminos.join(' + ') + (selN > 8 ? ' + \\cdots' : '');
        txt2 += '<div class="mx-info"><b>Suma de la fila.</b> Suma tota la fila ' + selN + ':' +
          KD(tt + ' = ' + bigTex(suma) + ' = 2^{' + selN + '}') +
          '<b>Per què surt una potència de 2.</b> La suma compta <b>tots</b> els subconjunts d\'un conjunt de ' + selN +
          ' elements: els de 0 elements, els de 1, els de 2… I hi ha una altra manera d\'explicar-los: cada element decideix, ' +
          'independentment, si entra o no entra. Són ' + selN + ' decisions binàries, és a dir ' + K('2^{' + selN + '} = ' + bigTex(suma)) + '. ' +
          'Doble recompte una altra vegada.</div>' +
          '<div class="mx-info">En general: ' + KD('\\sum_{m=0}^{n}\\dbinom{n}{m} = 2^{n}') + '</div>';
      }

      txt2 += '<div class="mx-info"><b>Les propietats de les vores.</b> ' +
        K('\\dbinom{n}{0} = \\dbinom{n}{n} = 1') + ' (una sola forma de no triar a ningú o de triar-los a tots) i ' +
        K('\\dbinom{n}{1} = \\dbinom{n}{n-1} = n') + ' (triar-ne només un: hi ha $n$ candidats). ' +
        'Busca-les al triangle: són els uns de les vores i la segona diagonal.</div>' +
        '<div class="mx-info"><b>Una anotació històrica.</b> El triangle es coneix a Europa com «de Pascal» pels seus treballs del segle XVII, ' +
        'però ja apareix segles abans en textos de la Xina, l\'Índia i Pèrsia. Les matemàtiques gairebé mai tenen un únic inventor.</div>';

      out.innerHTML = S.texifica(txt2);
      S.tex(out);
    }
    pinta();
  };

  /* ==================================================================
     29) propiedades — comprobador de propiedades combinatorias
     ================================================================== */
  R.propiedades = function (n) {
    shell(n,
      'Comprovador de propietats',
      'Tria una propietat dels nombres combinatoris i uns valors de $n$ i $m$. ' +
      'L\'applet calcula els dos costats de la igualtat per separat i comprova si coincideixen. ' +
      'Fes-lo servir per a convèncer-te que les propietats no són fórmules màgiques: sempre es compleixen, amb qualsevol nombre.',
      [
        { id: 'prop', label: 'Propietat', type: 'select', value: 'sim', options: [
          { value: 'sim',    label: 'Simetria' },
          { value: 'stifel', label: 'Regla de formació (Stifel)' },
          { value: 'suma',   label: 'Suma d\'una fila = 2 elevada a n' },
          { value: 'vcm',    label: 'V = C · m!' },
          { value: 'pvnn',   label: 'P(n) = V(n,n)' },
          { value: 'alt',    label: 'Suma alterna d\'una fila = 0' }
        ] },
        { id: 'nn', label: 'n', type: 'number', min: 0, max: 40, value: 7 },
        { id: 'mm', label: 'm', type: 'number', min: 0, max: 40, value: 3 }
      ],
      function (v) {
        var nn = entero(v.nn, 0, 40, 'n'), mm = entero(v.mm, 0, 40, 'm');
        var izq, der, enunciado, expl, detalle = '';

        if (v.prop === 'sim') {
          if (mm > nn) throw Error('Per a la simetria cal m ≤ n.');
          izq = S.C(nn, mm); der = S.C(nn, nn - mm);
          enunciado = '\\dbinom{' + nn + '}{' + mm + '} = \\dbinom{' + nn + '}{' + (nn - mm) + '}';
          expl = 'Triar qui entra equival a triar qui es queda fora.';
        } else if (v.prop === 'stifel') {
          if (nn < 1) throw Error('Per a la regla de formació cal n ≥ 1.');
          if (mm < 1 || mm > nn) throw Error('Cal 1 ≤ m ≤ n.');
          izq = S.C(nn, mm); der = S.C(nn - 1, mm - 1) + S.C(nn - 1, mm);
          enunciado = '\\dbinom{' + nn + '}{' + mm + '} = \\dbinom{' + (nn - 1) + '}{' + (mm - 1) + '} + \\dbinom{' + (nn - 1) + '}{' + mm + '}';
          expl = 'Separant els casos segons si un element fixat entra o no entra en el grup.';
          detalle = bigTex(izq) + ' = ' + bigTex(S.C(nn - 1, mm - 1)) + ' + ' + bigTex(S.C(nn - 1, mm));
        } else if (v.prop === 'suma') {
          izq = 0n;
          for (var q = 0; q <= nn; q++) izq += S.C(nn, q);
          der = 2n ** BigInt(nn);
          enunciado = '\\sum_{m=0}^{' + nn + '}\\dbinom{' + nn + '}{m} = 2^{' + nn + '}';
          expl = 'Els dos costats compten el total de subconjunts d\'un conjunt de ' + nn + ' elements.';
        } else if (v.prop === 'vcm') {
          if (mm > nn) throw Error('Cal m ≤ n.');
          izq = S.V(nn, mm); der = S.C(nn, mm) * S.fact(mm);
          enunciado = 'V_{' + nn + ',' + mm + '} = C_{' + nn + ',' + mm + '} \\cdot ' + mm + '!';
          expl = 'Formar una variació és triar el grup (combinació) i després ordenar-lo (permutació).';
          detalle = bigTex(izq) + ' = ' + bigTex(S.C(nn, mm)) + ' \\cdot ' + bigTex(S.fact(mm));
        } else if (v.prop === 'pvnn') {
          izq = S.fact(nn); der = S.V(nn, nn);
          enunciado = 'P_{' + nn + '} = V_{' + nn + ',' + nn + '} = \\dfrac{' + nn + '!}{0!}';
          expl = 'Una permutació és una variació en la qual es prenen tots els elements. Aquí és imprescindible que $0!=1$.';
        } else {
          izq = 0n;
          for (var r = 0; r <= nn; r++) izq += (r % 2 === 0 ? 1n : -1n) * S.C(nn, r);
          der = nn === 0 ? 1n : 0n;
          enunciado = '\\sum_{m=0}^{' + nn + '}(-1)^m\\dbinom{' + nn + '}{m} = ' + (nn === 0 ? '1' : '0');
          expl = nn === 0
            ? 'Per a $n=0$ la suma té un únic terme i val 1.'
            : 'Hi ha tants subconjunts de grandària parell com de grandària senar, així que la suma alterna s\'anul·la. ' +
              'Surt d\'aplicar el binomi de Newton a $(1-1)^{' + nn + '}$.';
        }

        var ok = izq === der;
        return '<div class="mx-info">' + KD(enunciado) + '</div>' +
          '<div class="ap-grid2">' +
            '<div class="ap-card"><div class="ap-card-tit">Costat esquerre</div>' + resultado(bigTxt(izq), '') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">Costat dret</div>' + resultado(bigTxt(der), '') + '</div>' +
          '</div>' +
          '<div class="mx-info"><span class="ap-badge ' + (ok ? 'si">la igualtat es compleix' : 'no">no coincideixen') + '</span> ' + expl + '</div>' +
          (detalle ? '<div class="mx-info">' + KD(detalle) + '</div>' : '') +
          '<div class="mx-info"><b>Per què importa comprovar.</b> Una propietat matemàtica no s\'accepta perquè «l\'ha dit el llibre»: ' +
          's\'accepta perquè té una demostració i perquè resisteix qualsevol cas particular que li posis. ' +
          'Canvia $n$ i $m$ i intenta trobar un contraexemple. No ho trobaràs, i aquesta impossibilitat té la seva explicació en el raonament de dalt.</div>';
      });
  };

  /* ==================================================================
     30) newton — el binomio
     ================================================================== */
  R.newton = function (n) {
    shell(n,
      'Binomi de Newton',
      'El desenvolupament de $(a+b)^m$ té per coeficients justament la fila $m$ del triangle de Pascal. ' +
      'Escriu el binomi amb els coeficients que vulguis i l\'exponent. ' +
      'Exemples vàlids: <code>a</code> i <code>b</code>; <code>x</code> i <code>2</code>; <code>3</code> i <code>2x</code>; <code>x</code> i <code>-1</code>.',
      [
        { id: 'A',  label: 'Primer terme (a)', type: 'text', value: 'a' },
        { id: 'B',  label: 'Segon terme (b)', type: 'text', value: 'b' },
        { id: 'mm', label: 'Exponent m', type: 'range', min: 1, max: 10, step: 1, value: 4 },
        { type: 'presets', list: [
          { label: '(a + b) elevat a 4',  apply: function (c) { c.A.value = 'a'; c.B.value = 'b';  c.mm.value = 4; } },
          { label: '(x + 2) elevat a 5',  apply: function (c) { c.A.value = 'x'; c.B.value = '2';  c.mm.value = 5; } },
          { label: '(3 + 2x) elevat a 5', apply: function (c) { c.A.value = '3'; c.B.value = '2x'; c.mm.value = 5; } },
          { label: '(x - 1) elevat a 6',  apply: function (c) { c.A.value = 'x'; c.B.value = '-1'; c.mm.value = 6; } },
          { label: '(1 + 1) elevat a 6',  apply: function (c) { c.A.value = '1'; c.B.value = '1';  c.mm.value = 6; } }
        ] }
      ],
      function (v) {
        var A = String(v.A || 'a').trim() || 'a';
        var B = String(v.B || 'b').trim() || 'b';
        var mm = entero(v.mm, 1, 10, 'L\'exponent');

        /* Separa un término en coeficiente numérico y parte literal: "2x" -> [2,"x"] */
        function parte(s) {
          var m2 = s.match(/^([+-]?\d*(?:[.,]\d+)?)\s*([A-Za-z]?)$/);
          if (!m2) return { c: null, lit: s };
          var cs = m2[1].replace(',', '.');
          var c = cs === '' || cs === '+' ? 1 : (cs === '-' ? -1 : Number(cs));
          return { c: c, lit: m2[2] || '' };
        }
        var pa = parte(A), pb = parte(B);
        [pa, pb].forEach(function (t) { if (t.c !== null && !(Math.abs(t.c) <= 20)) throw Error('Fes servir coeficients entre -20 i 20 (per exemple 2x o -3) perquè el desenvolupament sigui llegible.'); });
        var numerico = pa.c !== null && pb.c !== null;

        function pot(base, e) {
          if (e === 0) return '';
          return base.length === 1 ? base + (e === 1 ? '' : '^{' + e + '}')
                                   : '(' + base + ')' + (e === 1 ? '' : '^{' + e + '}');
        }

        /* Desarrollo simbólico general */
        var term = [];
        for (var k = 0; k <= mm; k++) {
          var co = S.C(mm, k);
          var pa2 = pot(A, mm - k), pb2 = pot(B, k);
          var piezas = [];
          if (co !== 1n) piezas.push(bigTex(co));
          if (pa2) piezas.push(pa2);
          if (pb2) piezas.push(pb2);
          if (!piezas.length) piezas.push('1');
          term.push(piezas.join(''));
        }
        var simb = term.join(' + ');

        /* Desarrollo numérico agrupado si ambos términos son "coef · literal" */
        var numTex = '';
        if (numerico && (pa.lit === '' || pb.lit === '') && (pa.lit !== pb.lit || pa.lit === '')) {
          var lit = pa.lit || pb.lit;
          var litEsA = pa.lit !== '';
          var partes = [];
          for (k = 0; k <= mm; k++) {
            var coef = Number(S.C(mm, k)) * Math.pow(pa.c, mm - k) * Math.pow(pb.c, k);
            var grado = litEsA ? (mm - k) : k;
            var s2 = (coef < 0 ? ' - ' : (partes.length ? ' + ' : '')) + Math.abs(coef);
            if (grado > 0) s2 += lit + (grado > 1 ? '^{' + grado + '}' : '');
            partes.push(s2);
          }
          /* ordena por grado creciente para leerlo como polinomio */
          if (litEsA) partes.reverse();
          numTex = partes.join('').replace(/^\s*\+\s*/, '');
        }

        /* Fila de Pascal resaltada */
        var coefs = [];
        for (k = 0; k <= mm; k++) coefs.push(bigTxt(S.C(mm, k)));
        var filaHtml = '<div class="ap-pascal"><div class="ap-fila"><span class="ap-fila-lab">fila ' + mm + '</span>' +
          coefs.map(function (c) { return '<span class="ap-cel ap-espejo">' + c + '</span>'; }).join('') +
          '</div></div>';

        var suma = 0n;
        for (k = 0; k <= mm; k++) suma += S.C(mm, k);

        return '<div class="mx-info">Fórmula general del binomi de Newton:' +
          KD('(a+b)^{m} = \\sum_{k=0}^{m}\\dbinom{m}{k}\\,a^{\\,m-k}\\,b^{\\,k}') + '</div>' +
          '<div class="mx-info">Coeficients: la fila ' + mm + ' del triangle de Pascal.</div>' + filaHtml +
          '<div class="mx-info">Desenvolupament terme a terme:' +
          KD('(' + esc(A) + ' + ' + esc(B) + ')^{' + mm + '} = ' + simb) + '</div>' +
          (numTex ? '<div class="mx-info">Operant els coeficients:' +
                    KD('(' + esc(A) + ' + ' + esc(B) + ')^{' + mm + '} = ' + numTex) + '</div>' : '') +
          '<div class="mx-info"><b>Com es llegeix un terme qualsevol.</b> El terme de lloc $k+1$ és ' +
          K('\\dbinom{' + mm + '}{k}\\,a^{' + mm + '-k}b^{k}') + '. ' +
          'Els exponents de $a$ baixen de ' + mm + ' a 0 mentre els de $b$ pugen de 0 a ' + mm + ', ' +
          'i en cada terme <b>sumen sempre ' + mm + '</b>. És una comprovació rapidíssima per detectar errors.</div>' +
          '<div class="mx-info"><b>D\'on surten els coeficients.</b> En multiplicar $(a+b)$ per si mateix ' + mm +
          ' vegades, cada terme del resultat surt de triar, en cadascun dels ' + mm + ' parèntesi, o bé $a$ o bé $b$. ' +
          'El terme amb $b^{k}$ apareix tantes vegades com maneres hi ha de triar de quins $k$ parèntesis s\'agafa la $b$: ' +
          'exactament ' + K('\\dbinom{' + mm + '}{k}') + '. El binomi de Newton <b>és</b> combinatòria pura.</div>' +
          '<div class="mx-info"><b>Un cas especial que ja coneixes.</b> Posant $a=b=1$ queda ' +
          K('2^{' + mm + '} = ' + bigTex(suma)) + ', la suma de la fila. I posant $a=1$, $b=-1$ queda 0, la suma alterna.</div>';
      });
  };

  /* ==================================================================
     31) esquema — el mapa de decisión completo
     ================================================================== */
  R.esquema = function (n) {
    shell(n,
      'Mapa de decisió',
      'L\'esquema complet del tema en una sola imatge. Marca les caselles segons el vostre problema ' +
      'i el camí correcte es ressaltarà en taronja, amb la fórmula al final. ' +
      'Si aprens aquest mapa, tens el tema resolt.',
      [
        { id: 'orden', label: 'Importa l\'ordre?', type: 'check', value: true },
        { id: 'todos', label: 'Entren tots els elements?', type: 'check', value: false },
        { id: 'repite', label: 'Es poden repetir?', type: 'check', value: false }
      ],
      function (v) {
        var orden = !!v.orden, todos = !!v.todos, rep = !!v.repite;

        var destino;
        if (!orden) destino = rep ? 'CR' : 'C';
        else if (todos) destino = rep ? 'PR' : 'P';
        else destino = rep ? 'VR' : 'V';

        var NODOS = {
          C:  { nom: 'Combinacions',                       f: 'C_{n,m} = \\dfrac{n!}{m!\\,(n-m)!}' },
          CR: { nom: 'Combinacions amb repetició',        f: 'CR_{n,m} = \\dbinom{n+m-1}{m}' },
          P:  { nom: 'Permutacions',                       f: 'P_{n} = n!' },
          PR: { nom: 'Permutacions amb repetició',        f: 'P_{n}^{a,b,\\dots} = \\dfrac{n!}{a!\\,b!\\cdots}' },
          V:  { nom: 'Variacions sense repetició',          f: 'V_{n,m} = \\dfrac{n!}{(n-m)!}' },
          VR: { nom: 'Variacions amb repetició',          f: 'VR_{n,m} = n^{m}' }
        };

        var W = 1280, H = 560, body = '';
        body += txt(W / 2, 34, 'Mapa de decisió de la combinatòria', { size: 21, weight: '800', fill: '#37474f' });

        function caja(x, y, w, h, tit, sub, activo, col) {
          var f = activo ? '#fff3e0' : '#f7fafd';
          var c = activo ? COL.naranja : '#b0bec5';
          var t = activo ? '#7a4b00' : '#546e7a';
          var s = '';
          s += rect(x, y, w, h, f, c, { sw: activo ? 3.2 : 1.8 });
          s += txt(x + w / 2, y + (sub ? 30 : h / 2 + 7), tit, { size: 17, weight: '800', fill: t });
          if (sub) s += txt(x + w / 2, y + 54, sub, { size: 14, fill: t });
          return s;
        }
        function flecha(x1, y1, x2, y2, act, etq) {
          var c = act ? COL.naranja : '#cfd8dc';
          var s = line(x1, y1, x2, y2, c, act ? 3.2 : 2);
          var dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
          var ux = dx / L, uy = dy / L;
          s += path('M' + (x2 - 12 * ux + 6 * uy) + ' ' + (y2 - 12 * uy - 6 * ux) +
                    ' L' + x2 + ' ' + y2 +
                    ' L' + (x2 - 12 * ux - 6 * uy) + ' ' + (y2 - 12 * uy + 6 * ux), c, act ? 3.2 : 2);
          /* La etiqueta se coloca al 55 % del trazo y desplazada en
             perpendicular, para no quedar nunca encima de una caja. */
          if (etq) s += txt(x1 + dx * 0.55 + uy * 17, y1 + dy * 0.55 - ux * 17 - 4, etq,
                            { size: 14.5, weight: '800', fill: act ? COL.naranja : '#90a4ae' });
          return s;
        }

        /* Nivel 0 — la primera pregunta */
        body += caja(560, 58, 230, 62, 'Importa l\'ordre?', '', true, COL.azul);

        /* Rama NO -> combinaciones */
        body += flecha(620, 120, 310, 176, !orden, 'NO');
        body += caja(140, 176, 220, 62, 'Es repeteixen?', '', !orden, COL.azul);
        body += flecha(200, 238, 125, 300, !orden && !rep, 'NO');
        body += flecha(300, 238, 360, 300, !orden && rep, 'SÍ');
        body += caja(20, 300, 210, 76, 'Combinacions', 'C(n, m)', destino === 'C', COL.verde);
        body += caja(245, 300, 230, 76, 'Comb. amb repetició', 'CR(n, m)', destino === 'CR', COL.verde);

        /* Rama SÍ -> variaciones o permutaciones */
        body += flecha(730, 120, 850, 176, orden, 'SÍ');
        body += caja(790, 176, 240, 62, 'Entren tots?', '', orden, COL.azul);
        body += flecha(860, 238, 730, 300, orden && !todos, 'NO');
        body += flecha(960, 238, 1060, 300, orden && todos, 'SÍ');
        body += caja(600, 300, 200, 62, 'Es repeteixen?', '', orden && !todos, COL.azul);
        body += caja(995, 300, 200, 62, 'Es repeteixen?', '', orden && todos, COL.azul);

        body += flecha(660, 362, 590, 424, orden && !todos && !rep, 'NO');
        body += flecha(750, 362, 807, 424, orden && !todos && rep, 'SÍ');
        body += caja(495, 424, 190, 76, 'Variacions', 'V(n, m)', destino === 'V', COL.azulOsc);
        body += caja(700, 424, 215, 76, 'Var. amb repetició', 'VR(n, m)', destino === 'VR', COL.azulOsc);

        body += flecha(1050, 362, 1008, 424, orden && todos && !rep, 'NO');
        body += flecha(1140, 362, 1185, 424, orden && todos && rep, 'SÍ');
        body += caja(925, 424, 165, 76, 'Permutacions', 'P(n)', destino === 'P', COL.morado);
        body += caja(1102, 424, 165, 76, 'Perm. amb rep.', 'PR(n)', destino === 'PR', COL.morado);

        body += txt(W / 2, H - 8, 'Les tres preguntes sempre en el mateix ordre: ordre → tots → repetició',
                    { size: 14.5, fill: '#78909c' });

        var d = NODOS[destino];
        return svgWrap(body, W, H, 'Mapa de decisió de la combinatòria') +
          '<div class="mx-info"><b>El teu camí porta a: ' + esc(d.nom) + '</b>' + KD(d.f) + '</div>' +
          '<div class="mx-info"><b>Com utilitzar el mapa en un examen.</b> Abans d\'escriure res, subratlla en l\'enunciat ' +
          'les paraules que responen a les tres preguntes. ' +
          '«Ordenar», «col·locar», «podi», «càrrecs diferents», «nombre de N xifres» → l\'ordre importa. ' +
          '«Grup», «equip», «comitè», «triar», «ram», «conjunt» → l\'ordre no importa. ' +
          '«Tots», «els N» → entren tots. «Es pot repetir», «amb reemplaçament» → hi ha repetició.</div>';
      });
  };

  /* ==================================================================
     32) resumenTabla — el cuadro resumen calculador
     ================================================================== */
  R.resumenTabla = function (n) {
    shell(n,
      'Quadre resum calculador',
      'La taula completa del tema, calculada amb els teus valors. Canvia $n$ i $m$ i observa com es reordenen les quantitats. ' +
      'La fila ressaltada és la del tipus que has triat en el desplegable. ' +
      'Fes-la servir per repassar abans de l\'examen: cada fila porta la fórmula, el valor i la pregunta que l\'identifica.',
      [
        { id: 'nn', label: 'n', type: 'number', min: 0, max: 60, value: 6 },
        { id: 'mm', label: 'm', type: 'number', min: 0, max: 30, value: 3 },
        { id: 'sel', label: 'Ressalta', type: 'select', value: 'C', options: [
          { value: 'V',  label: 'Variacions sense repetició' },
          { value: 'VR', label: 'Variacions amb repetició' },
          { value: 'P',  label: 'Permutacions' },
          { value: 'C',  label: 'Combinacions' },
          { value: 'CR', label: 'Combinacions amb repetició' },
          { value: 'PC', label: 'Permutacions circulars' }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 0, 60, 'n'), mm = entero(v.mm, 0, 30, 'm');
        var sel = v.sel;

        function seguro(f) { try { return bigTxt(f()); } catch (e) { return '<span style="color:#b71c1c">no aplicable</span>'; } }

        var filas = [
          { k: 'V',  nom: 'Variacions sense repetició', sim: 'V_{n,m}',
            f: 'V_{n,m}=\\dfrac{n!}{(n-m)!}', pre: 'Importa l\'ordre, no es repeteix, no entren tots',
            val: function () { return S.V(nn, mm); } },
          { k: 'VR', nom: 'Variacions amb repetició', sim: 'VR_{n,m}',
            f: 'VR_{n,m}=n^{m}', pre: 'Importa l\'ordre i sí que es repeteix. Admet m > n',
            val: function () { return S.VR(nn, mm); } },
          { k: 'P',  nom: 'Permutacions', sim: 'P_{n}',
            f: 'P_{n}=n!', pre: 'Entren tots i només canvia l\'ordre',
            val: function () { return S.fact(nn); } },
          { k: 'PC', nom: 'Permutacions circulars', sim: 'PC_{n}',
            f: 'PC_{n}=(n-1)!', pre: 'Tots en cercle, sense posició de referència',
            val: function () { return S.PC(nn); } },
          { k: 'C',  nom: 'Combinacions', sim: 'C_{n,m}',
            f: 'C_{n,m}=\\dfrac{n!}{m!\\,(n-m)!}', pre: 'No importa l\'ordre i no es repeteix',
            val: function () { return S.C(nn, mm); } },
          { k: 'CR', nom: 'Combinacions amb repetició', sim: 'CR_{n,m}',
            f: 'CR_{n,m}=\\dbinom{n+m-1}{m}', pre: 'No importa l\'ordre i sí que es repeteix',
            val: function () { return S.CR(nn, mm); } }
        ];

        var h = '<table class="ap-tbl ap-cmb"><thead><tr>' +
          '<th style="text-align:left">Tipus</th><th>Símbol</th><th>Fórmula</th>' +
          '<th>Com es reconeix</th><th>Valor amb n = ' + nn + ', m = ' + mm + '</th></tr></thead><tbody>';
        filas.forEach(function (f) {
          h += '<tr' + (f.k === sel ? ' class="ap-hi"' : '') + '>' +
            '<th>' + esc(f.nom) + '</th>' +
            '<td>' + K(f.sim) + '</td>' +
            '<td>' + K(f.f) + '</td>' +
            '<td style="font-size:.82rem;text-align:left">' + esc(f.pre) + '</td>' +
            '<td class="ap-num"><b>' + seguro(f.val) + '</b></td></tr>';
        });
        h += '</tbody></table>';

        /* Relaciones */
        var rel = '';
        if (mm <= nn && nn >= 0) {
          rel = '<div class="mx-info"><b>Relacions que convé tenir a mà.</b>' +
            KD('P_{n} = V_{n,n} \\qquad C_{n,m} = \\dfrac{V_{n,m}}{P_{m}} \\qquad V_{n,m} = C_{n,m}\\cdot P_{m}') +
            'Comprovat amb els valors següents: ' +
            K('V_{' + nn + ',' + mm + '} = ' + bigTex(S.V(nn, mm)) + ' = ' + bigTex(S.C(nn, mm)) + ' \\cdot ' + bigTex(S.fact(mm))) +
            '</div>';
        }

        return h + rel +
          '<div class="mx-info"><b>Ordre de magnitud.</b> Per a uns mateixos $n$ i $m$ (amb $m \\le n$) es compleix sempre ' +
          K('C_{n,m} \\le V_{n,m} \\le VR_{n,m}') + '. ' +
          'Si el teu resultat no respecta aquest ordre, has confós la fórmula. És una comprovació de 5 segons que salva exàmens.</div>';
      });
  };

  /* ==================================================================
     33) errores — el detector de errores frecuentes
     ================================================================== */
  var ERRORES = [
    { t: 'Un alumne calcula $C_{8,3}$ així: $\\dfrac{8!}{5!} = 336$.',
      mal: 'Ha oblidat el $m! = 3!$ del denominador. Això que ha calculat és $V_{8,3}$, no $C_{8,3}$.',
      bien: 'C_{8,3} = \\dfrac{8!}{3!\\,5!} = \\dfrac{336}{3!} = 56',
      leccion: 'En les combinacions el denominador té dos factorials: $m!$ i $(n-m)!$.' },
    { t: 'Per col·locar 5 persones en un banc de 5 places, un alumne escriu $V_{5,5}$ i s\'encalla perquè li surt $\\dfrac{5!}{0!}$ i creu que no es pot.',
      mal: 'Pensa que $0!$ no està definit o que val 0, cosa que donaria una divisió entre zero.',
      bien: 'V_{5,5} = \\dfrac{5!}{0!} = \\dfrac{120}{1} = 120 = P_5',
      leccion: 'Per conveni $0! = 1$. Sense ell, la fórmula de les variacions fallaria just en el cas de les permutacions.' },
    { t: 'Es demanen números de 4 xifres amb els dígits 1, 2 i 3. Un alumne respon $V_{3,4}$.',
      mal: 'Sense repetició cal $m \\le n$, i aquí $m = 4 > 3 = n$. Amb només 3 dígits diferents no es pot formar un nombre de 4 xifres sense repetir.',
      bien: 'VR_{3,4} = 3^{4} = 81',
      leccion: 'Només les variacions amb repetició admeten $m > n$. Si et surt $m>n$ en qualsevol altra fórmula, has triat malament el tipus.' },
    { t: 'De 7 amics cal triar 3 per a un equip. Un alumne respon $V_{7,3} = 210$.',
      mal: 'Ha usat variacions, és a dir, ha comptat com a diferents els mateixos tres amics nomenats en un altre ordre. Un equip no canvia per això.',
      bien: 'C_{7,3} = \\dfrac{210}{3!} = 35',
      leccion: 'La pregunta decisiva: si canvio l\'ordre, és un altre cas? Si la resposta és NO, són combinacions.' },
    { t: 'Hi ha 4 primers i 5 segons en la carta. Es demana quants menús de primer i segon hi ha. Un alumne respon $4 + 5 = 9$.',
      mal: 'Ha sumat, però les dues eleccions es fan les dues, encadenades. La conjunció de l\'enunciat és «i», no «o».',
      bien: '4 \\cdot 5 = 20',
      leccion: 'Etapes encadenades («i») → multiplicar. Casos excloents («o») → sumar.' },
    { t: 'Per a calcular $\\dfrac{72!}{66!}$, un alumne intenta fer $72!$ amb la calculadora i li dona error.',
      mal: 'Ha volgut desenvolupar factorials enormes en lloc de simplificar. $72!$ té 104 xifres.',
      bien: '\\dfrac{72!}{66!} = 72 \\cdot 71 \\cdot 70 \\cdot 69 \\cdot 68 \\cdot 67 = 112\\,492\\,013\\,760',
      leccion: 'En un quocient de factorials, cancel·la sempre abans de calcular. Mai desenvolupis el factorial sencer.' },
    { t: 'Es pregunta quants codis de 4 xifres contenen almenys un 7. Un alumne respon $4 \\cdot 10^{3} = 4\\,000$.',
      mal: 'Ha triat la posició del 7 i ha emplenat la resta lliurement, però així els codis amb dos o més sets es compten diverses vegades.',
      bien: '10^{4} - 9^{4} = 10\\,000 - 6\\,561 = 3\\,439',
      leccion: 'Davant d\'un «almenys un», usa el complementari: total menys els casos que no tenen cap.' },
    { t: 'Es pregunta de quantes formes poden asseure\'s 6 persones al voltant d\'una taula rodona. Un alumne respon $6! = 720$.',
      mal: 'En una taula rodona no hi ha primera cadira: les 6 rotacions d\'una mateixa disposició són la mateixa cosa.',
      bien: 'PC_{6} = (6-1)! = 5! = 120',
      leccion: 'Pregunta\'t sempre si existeix una posició de referència. Si no n\'hi ha, divideix pel nombre de rotacions.' },
    { t: 'Es demana el nombre d\'ordenacions de les lletres de CASA. Un alumne respon $4! = 24$.',
      mal: 'Ha tractat les dues A com si fossin distingibles. Intercanviar-les no produeix una paraula nova.',
      bien: 'P_{4}^{2} = \\dfrac{4!}{2!} = \\dfrac{24}{2} = 12',
      leccion: 'Si hi ha elements idèntics, divideix pel factorial de cada grup de repetits.' },
    { t: 'En un problema de probabilitat, un alumne aplica la regla de Laplace a una ruleta trucada on el vermell surt més que el negre.',
      mal: 'La regla de Laplace exigeix que tots els casos siguin EQUIPROBABLES. Si estan trucats, no ho són.',
      bien: 'P(A) = \\dfrac{\\text{casos favorables}}{\\text{casos possibles}} \\quad \\text{només si tots són equiprobables}',
      leccion: 'La combinatòria compta casos; convertir aquest recompte en probabilitat exigeix comprovar abans l\'equiprobabilitat.' }
  ];

  R.errores = function (n) {
    var idx = 0, visto = false;
    n.classList.add('applet');

    function pinta() {
      var c = ERRORES[idx];
      n.innerHTML =
        '<h4 class="mx-title">Applet · Detector d\'errors freqüents</h4>' +
        '<div class="mx-instr">Aquí teniu els elements ' + ERRORES.length + ' errors que més es repeteixen en els exàmens de combinatòria. ' +
        'Llegeix el cas, <b>intenta detectar l\'error tu abans de prémer</b> i després compara amb l\'explicació. ' +
        'Reconèixer l\'error d\'un altre és la millor forma de no cometre\'l.</div>' +
        '<div class="ap-kvs"><span class="ap-kv">Cas <b>' + (idx + 1) + '</b> de <b>' + ERRORES.length + '</b></span></div>' +
        '<div class="ap-enun">' + S.texifica(c.t) + '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="ver">' + (visto ? 'Ocultar l\'explicació' : 'Visualitza on està l\'error') + '</button>' +
          '<button type="button" class="ap-chip" data-a="sig">Següent cas</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';

      var out = n.querySelector('.mx-out');
      if (visto) {
        out.innerHTML = S.texifica(
          '<div class="ap-ko">On falla:</div><div class="mx-info">' + c.mal + '</div>' +
          '<div class="ap-ok">El que és correcte:</div><div class="mx-info">' + KD(c.bien) + '</div>' +
          '<div class="mx-info"><b>La lliçó:</b> ' + c.leccion + '</div>');
      } else {
        out.innerHTML = '<div class="mx-info">Pensa-hi uns segons abans de mirar la resposta.</div>';
      }
      S.tex(n);

      n.querySelector('[data-a="ver"]').addEventListener('click', function () { visto = !visto; pinta(); });
      n.querySelector('[data-a="sig"]').addEventListener('click', function () {
        idx = (idx + 1) % ERRORES.length; visto = false; pinta();
      });
    }
    pinta();
  };

  /* ==================================================================
     34) entrenador — banco de problemas con corrección
     ================================================================== */
  var BANCO = [
    { e: 'En una carrera participen 8 atletes. De quantes formes pot quedar el podi (or, plata i bronze)?',
      r: function () { return S.V(8, 3); }, f: 'V_{8,3}=\\dfrac{8!}{5!}=8\\cdot 7\\cdot 6', p: 'Importa l\'ordre i no es repeteix.' },
    { e: 'En una classe de 22 alumnes es trien delegat, subdelegat i tresorer. Quantes candidatures diferents hi ha?',
      r: function () { return S.V(22, 3); }, f: 'V_{22,3}=22\\cdot 21\\cdot 20', p: 'Tres càrrecs diferents: l\'ordre importa.' },
    { e: 'Amb les lletres de la paraula CALOR, quantes claus de 3 lletres diferents es poden formar?',
      r: function () { return S.V(5, 3); }, f: 'V_{5,3}=5\\cdot 4\\cdot 3', p: 'CAL i LAC són claus diferents.' },
    { e: 'Quants números de 2 xifres es poden formar amb els dígits 1, 2 i 3, podent repetir?',
      r: function () { return S.VR(3, 2); }, f: 'VR_{3,2}=3^{2}', p: 'El 22 val i el 12 no és el 21.' },
    { e: 'Quantes travesses diferents de 14 partits es poden emplenar amb els signes 1, X i 2?',
      r: function () { return S.VR(3, 14); }, f: 'VR_{3,14}=3^{14}', p: 'Catorze posicions, tres signes, amb repetició.' },
    { e: 'Una caixa forta té un teclat del 0 al 9 i un codi de 4 xifres. Quants codis hi ha?',
      r: function () { return S.VR(10, 4); }, f: 'VR_{10,4}=10^{4}', p: 'Es pot repetir xifra.' },
    { e: 'Quants codis de 4 xifres contenen almenys un 7?',
      r: function () { return S.VR(10, 4) - S.VR(9, 4); }, f: '10^{4}-9^{4}=10\\,000-6\\,561', p: 'Complementari: total menys els que no tenen cap 7.' },
    { e: 'De quantes formes poden asseure\'s 5 persones en un banc de 5 places?',
      r: function () { return S.fact(5); }, f: 'P_{5}=5!', p: 'Entren totes i només canvia l\'ordre.' },
    { e: 'De quantes maneres es poden ordenar 7 tests diferents en una fila?',
      r: function () { return S.fact(7); }, f: 'P_{7}=7!', p: 'Permutació ordinària.' },
    { e: 'De quantes formes poden asseure\'s 5 persones al voltant d\'una taula rodona?',
      r: function () { return S.PC(5); }, f: 'PC_{5}=(5-1)!=4!', p: 'No hi ha cadira de referència: es divideix entre 5.' },
    { e: 'Quantes ordenacions diferents de les lletres de CASA existeixen?',
      r: function () { return S.PR([2, 1, 1]); }, f: 'P_{4}^{2}=\\dfrac{4!}{2!}', p: 'Les dues A són indistingibles.' },
    { e: 'Quantes paraules diferents, amb o sense sentit, es poden formar amb les lletres de MATEMÀTIQUES?',
      r: function () { return S.PR([2, 2, 2, 2, 1, 1, 1, 1]); }, f: 'P_{12}^{2,2,2,2}=\\dfrac{12!}{2!\\,2!\\,2!\\,2!}', p: 'Dues M, dues A (la À compta com A), dues T i dues E.' },
    { e: 'Es llancen 5 monedes iguals i surten 3 cares i 2 creus. De quantes formes pot haver ocorregut?',
      r: function () { return S.PR([3, 2]); }, f: 'P_{5}^{3,2}=\\dfrac{5!}{3!\\,2!}', p: 'Permutació amb repetició, o C(5,3): és el mateix.' },
    { e: 'Amb les lletres de MIQUEL, quants grups de 4 lletres diferents es poden triar, sense importar l\'ordre?',
      r: function () { return S.C(6, 4); }, f: 'C_{6,4}=\\dbinom{6}{4}', p: 'Grup sense ordre.' },
    { e: 'A la Loteria Primitiva es trien 6 números de l\'1 al 49. Quantes apostes diferents hi ha?',
      r: function () { return S.C(49, 6); }, f: 'C_{49,6}=\\dbinom{49}{6}', p: 'La butlleta no canvia amb l\'ordre.' },
    { e: 'De 7 amics cal triar 3 per fer una foto. Quants grups diferents hi ha?',
      r: function () { return S.C(7, 3); }, f: 'C_{7,3}=\\dbinom{7}{3}', p: 'Sense ordre i sense repetició.' },
    { e: 'En un grup de 6 persones totes se saluden entre si una vegada. Quantes encaixades de mans hi ha?',
      r: function () { return S.C(6, 2); }, f: 'C_{6,2}=\\dfrac{6\\cdot 5}{2}', p: 'Cada encaixada la fan dues persones, sense ordre.' },
    { e: 'Amb 8 punts del pla, sense tres alineats, quants triangles diferents es poden formar?',
      r: function () { return S.C(8, 3); }, f: 'C_{8,3}=\\dbinom{8}{3}', p: 'Un triangle són 3 vèrtexs sense ordre.' },
    { e: 'De 6 plantes diferents, quants rams de 3 plantes es poden fer?',
      r: function () { return S.C(6, 3); }, f: 'C_{6,3}=\\dbinom{6}{3}', p: 'Un ram és un conjunt.' },
    { e: 'En una lliga de 12 equips tots juguen contra tots una sola vegada. Quants partits hi ha?',
      r: function () { return S.C(12, 2); }, f: 'C_{12,2}=\\dfrac{12\\cdot 11}{2}', p: 'Cada partit el formen dos equips, sense ordre.' },
    { e: 'Quantes banderes de 3 franges de colors diferents es poden fer amb 7 colors, si l\'ordre de les franges importa?',
      r: function () { return S.V(7, 3); }, f: 'V_{7,3}=7\\cdot 6\\cdot 5', p: 'L\'ordre de les franges canvia la bandera.' },
    { e: 'Quants números de 3 xifres diferents es poden formar amb els dígits de l\'1 al 9?',
      r: function () { return S.V(9, 3); }, f: 'V_{9,3}=9\\cdot 8\\cdot 7', p: 'Xifres diferents i l\'ordre importa.' },
    { e: 'Quina és la suma de tots els números de la fila 6 del triangle de Pascal?',
      r: function () { return 64n; }, f: '\\sum_{m=0}^{6}\\dbinom{6}{m}=2^{6}', p: 'Compta tots els subconjunts de 6 elements.' },
    { e: 'Un polígon convex té 10 vèrtexs. Quantes diagonals té?',
      r: function () { return S.C(10, 2) - 10n; }, f: '\\dbinom{10}{2}-10=45-10', p: 'Tots els segments menys els 10 costats.' }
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

    function pinta() {
      var c = BANCO[orden[pos]];
      n.innerHTML =
        '<h4 class="mx-title">Applet · Entrenador de problemes</h4>' +
        '<div class="mx-instr">' + BANCO.length + ' problemes del tema, en ordre aleatori. ' +
        'Escriu <b>només el número</b> del teu resultat (sense punts ni espais) i prem Comprovar. ' +
        'Exemples de resposta ben escrit: <code>336</code>, <code>13983816</code>. ' +
        'Si t\'equivoques, veuràs la fórmula correcta i la pista que et faltava.</div>' +
        '<div class="ap-kvs">' +
          '<span class="ap-kv">Encerts: <b>' + aciertos + '</b> de <b>' + intentos + '</b></span>' +
          '<span class="ap-kv">Problema <b>' + (pos + 1) + '</b> de <b>' + BANCO.length + '</b></span>' +
        '</div>' +
        '<div class="ap-enun">' + esc(c.e) + '</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>La teva resposta (només el nombre)</span>' +
            '<input class="mx-in" type="text" inputmode="numeric" id="entResp" value="' + esc(ultima) + '"></label>' +
        '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="comp">Comprova</button>' +
          '<button type="button" class="ap-chip" data-a="pista">Visualitza la pista</button>' +
          '<button type="button" class="ap-chip" data-a="sig">Següent problema</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';

      var out = n.querySelector('.mx-out');
      var inp = n.querySelector('#entResp');
      out.innerHTML = '<div class="mx-info">Calcula el resultat i escriu-lo a dalt.</div>';

      n.querySelector('[data-a="comp"]').addEventListener('click', function () {
        var raw = String(inp.value).replace(/[\s.\u2009,]/g, '');
        if (!/^\d+$/.test(raw)) {
          out.innerHTML = '<div class="mx-bad ap-err">Escriu només xifres, sense punts ni comes. Per exemple: 336</div>';
          return;
        }
        var correcto = c.r();
        var ok = BigInt(raw) === correcto;
        if (!resuelto) { intentos++; if (ok) aciertos++; resuelto = true; }
        ultima = raw;
        out.innerHTML = S.texifica(
          '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + (ok ? 'Correcte.' : 'No és correcte.') + '</div>' +
          '<div class="mx-info">' + KD(c.f + ' = ' + bigTex(correcto)) + '</div>' +
          '<div class="mx-info"><b>La clau:</b> ' + c.p + '</div>' +
          (ok ? '' : '<div class="mx-info">La teva resposta ha estat ' + bigTxt(BigInt(raw)) +
                     ' i la correcta és ' + bigTxt(correcto) + '. Revisa quina fórmula has aplicat.</div>'));
        S.tex(out);
        /* actualiza el marcador sin perder la salida */
        var kv = n.querySelector('.ap-kvs');
        if (kv) kv.innerHTML =
          '<span class="ap-kv">Encerts: <b>' + aciertos + '</b> de <b>' + intentos + '</b></span>' +
          '<span class="ap-kv">Problema <b>' + (pos + 1) + '</b> de <b>' + BANCO.length + '</b></span>';
      });

      n.querySelector('[data-a="pista"]').addEventListener('click', function () {
        out.innerHTML = '<div class="mx-info"><b>Pista:</b> ' + c.p + '</div>';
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
