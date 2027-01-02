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
      'Permutations',
      'A permutation is an <b>ordering of all</b> elements: none are discarded, only the order changes. ' +
      'That\'s why $P_n = V_{n,n} = n!$. Type the elements separated by spaces or commas: ' +
      '<code>A B C</code>, <code>Ana Berta Carlos</code>, <code>1 2 3 4</code>. ' +
      'With 3 elements there are 6 orderings and you will see them all; with 10 there are already 3,628,800.',
      [
        { id: 'els', label: 'Elements that are ordered', type: 'text', value: 'A B C' },
        { type: 'presets', list: [
          { label: 'Three letters',            apply: function (c) { c.els.value = 'A B C'; } },
          { label: 'Five people',         apply: function (c) { c.els.value = 'Ana Berta Carlos Diana Eva'; } },
          { label: 'Six books on the shelf',apply: function (c) { c.els.value = 'L1 L2 L3 L4 L5 L6'; } },
          { label: 'Seven pots',          apply: function (c) { c.els.value = 'M1 M2 M3 M4 M5 M6 M7'; } },
          { label: 'Eleven players of a team',        apply: function (c) { c.els.value = '1 2 3 4 5 6 7 8 9 10 11'; } }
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
        if (nn > 12) slots += '<span class="ap-mul">×</span><span class="ap-slot">…<small>up to 1</small></span>';
        slots += '</div>';

        var lista = '';
        if (nn <= 6) {
          var t = S.tuplas(E, nn, 'P', 800);
          lista = '<div class="mx-info">All permutations, written one by one:</div>' +
                  pintaTuplas(t, nn <= 4 && E.every(function (x) { return x.length === 1; }) ? '' : '-');
        }

        return slots +
          resultado(bigTxt(val), 'different orderings of the ' + nn + ' elements') +
          '<div class="mx-info">' + KD('P_{' + nn + '} = V_{' + nn + ',' + nn + '} = ' + nn + '! = ' + bigTex(val)) + '</div>' +
          lista +
          '<div class="mx-info"><b>Why $P_n = V_{n,n}$.</b> Applying the formula of variations with $m=n$: ' +
          KD('V_{n,n} = \\dfrac{n!}{(n-n)!} = \\dfrac{n!}{0!} = \\dfrac{n!}{1} = n!') +
          'This is what the convention $0!=1$ is for: without it, the general formula would break precisely in this case.</div>' +
          '<div class="mx-info"><b>A sense of growth.</b> Adding one more element does not add, it <b>multiplies</b> by ' +
          (nn + 1) + ': with ' + (nn + 1) + ' elements would have ' + bigTxt(S.fact(nn + 1)) + ' arrangements. ' +
          'That is why sorting is a task that becomes unmanageable very soon.</div>';
      });
  };

  /* ==================================================================
     18) circulares — la mesa redonda
     ================================================================== */
  R.circulares = function (n) {
    shell(n,
      'Circular permutations',
      'Around a round table <b>there is no first chair</b>: if everyone gets up and sits a chair on the right, ' +
      'the arrangement is the same. Each arrangement in a line has $n$ rotated copies that count as one, so ' +
      '$PC_n = \\dfrac{n!}{n} = (n-1)! = P_{n-1}$. ' +
      'Move the turn slider and check with your own eyes that the arrangement does not change.',
      [
        { id: 'nn',  label: 'n · people at the table', type: 'range', min: 3, max: 10, step: 1, value: 5 },
        { id: 'gir', label: 'Turning the table (positions)', type: 'range', min: 0, max: 9, step: 1, value: 0 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 10, 'n');
        var g = entero(v.gir, 0, 9, 'The turn') % nn;
        var val = S.PC(nn);
        var lineal = S.fact(nn);

        var NOMS = ['Ana', 'Bruno', 'Clara', 'David', 'Elena', 'Felix', 'Gemma', 'Hugo', 'Iris', 'Jan'];
        var pers = NOMS.slice(0, nn);

        /* cy separado del título lo suficiente para que la etiqueta
           «silla 1», que va por encima del primer asiento, no lo toque. */
        var W = 900, H = 486, cx = 330, cy = 264, Rr = 152, body = '';

        body += txt(W / 2, 34, 'Round-table arrangement ' + nn + ' people · spin ' + g + ' position' + (g === 1 ? '' : 's'),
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
          body += txt(lx, ly + 5, 'seat ' + (i + 1), { size: 12.5, fill: '#78909c', anchor: anc });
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
        body += txt(px0 + 120, 134, 'The same arrangement', { size: 17, weight: '700', fill: COL.azulOsc });
        var orden = [];
        for (var j = 0; j < nn; j++) orden.push(pers[(j - g + nn * 2) % nn]);
        body += txt(px0 + 120, 166, 'read from chair 1:', { size: 14, fill: '#546e7a' });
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
        body += txt(px0 + 120, 326, 'Neighbours of each person:', { size: 14, fill: '#546e7a' });
        body += txt(px0 + 120, 352, 'they do not change when turning', { size: 15, weight: '800', fill: COL.verde });
        body += txt(px0 + 120, 394, 'which is why there are ' + nn + ' rotations', { size: 13.5, fill: '#546e7a' });
        body += txt(px0 + 120, 414, 'count as one', { size: 13.5, weight: '700', fill: COL.rojo });

        var fig = svgWrap(body, W, H, 'Round-table arrangement ' + nn + ' people');

        return fig +
          resultado(bigTxt(val), 'really different circular arrangements') +
          '<div class="mx-info">' +
          KD('PC_{' + nn + '} = \\dfrac{P_{' + nn + '}}{' + nn + '} = \\dfrac{' + nn + '!}{' + nn + '} = (' + nn + '-1)! = ' +
             (nn - 1) + '! = ' + bigTex(val)) + '</div>' +
          '<div class="ap-grid2">' +
            '<div class="ap-card"><div class="ap-card-tit">If it were a straight bench</div>' +
              resultado(bigTxt(lineal), 'arrangements') +
              '<div class="mx-info" style="font-size:.82rem">There is a first seat, so each ordering is different.</div></div>' +
            '<div class="ap-card"><div class="ap-card-tit">At a round table</div>' +
              resultado(bigTxt(val), 'disposiciones') +
              '<div class="mx-info" style="font-size:.82rem">Each arrangement has been counted ' + nn + ' times (one per turn).</div></div>' +
          '</div>' +
          '<div class="mx-info"><b>How to reason without memorizing.</b> Fix a person, for example Ana, in any chair: ' +
          'since there is no privileged chair, that does not lose generality. The ' + (nn - 1) + ' the rest are freely placed in the ' +
          (nn - 1) + ' remaining chairs: ' + K((nn - 1) + '! = ' + bigTex(val)) + '. The same result, without dividing anything.</div>' +
          '<div class="mx-info"><b>Question to think about.</b> What if the table was round but the chairs were numbered? ' +
          'Then there would be reference position and we would go back to ' + K(nn + '! = ' + bigTex(lineal)) + '. ' +
          'What determines the formula is not the shape of the table, but whether there is a reference point or not.</div>';
      });
  };

  /* ==================================================================
     19) permutacionesRep — cuando hay elementos idénticos
     ================================================================== */
  R.permutacionesRep = function (n) {
    shell(n,
      'Permutations with repetition',
      'If some elements are <b>indistinguishable</b>, swapping them does not create a new ordering. ' +
      'It is counted as if they were all different ($n!$) and then <b>divided</b> by the factorial of each group of repeats. ' +
      'Type a word without spaces: <code>CASA</code>, <code>MATHEMATICS</code>, <code>PATATA</code>. ' +
      'The applet detects only how many times each letter is repeated.',
      [
        { id: 'pal', label: 'Word', type: 'text', value: 'CASA' },
        { type: 'presets', list: [
          { label: 'CASA',        apply: function (c) { c.pal.value = 'CASA'; } },
          { label: 'MATHEMATICS', apply: function (c) { c.pal.value = 'MATHEMATICS'; } },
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
        var h = '<table class="ap-tbl ap-cmb"><thead><tr><th>Letter</th>';
        claves.forEach(function (k) { h += '<th>' + esc(k) + '</th>'; });
        h += '<th>Total</th></tr></thead><tbody><tr><th>Times it appears</th>';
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
          lista = '<div class="mx-info">The ' + bigTxt(val) + ' different ordinations, written one by one:</div>' +
                  '<div class="ap-tuplas">' +
                  a.lista.map(function (s) { return '<span class="ap-tup">' + esc(s) + '</span>'; }).join('') +
                  '</div>';
        }

        var razon = repetidas.length
          ? '<div class="mx-info"><b>Why we divide.</b> Imagine that the repeated letters carry a secret label: ' +
            repetidas.map(function (k) {
              var subs = [];
              for (var i = 1; i <= mult[k]; i++) subs.push(k + '<sub>' + i + '</sub>');
              return subs.join(', ');
            }).join(' and ') +
            '. With these labels there would be ' + bigTxt(sinAjuste) + ' arrangements. ' +
            'But when they are removed, each real ordering appears repeated ' + bigTxt(divisorVal) +
            ' times, once for each way of shuffling the labels among themselves. That is why we divide.</div>'
          : '<div class="mx-info">In this word <b> no letter is repeated </b>, so there is nothing to divide: ' +
            'it is an ordinary permutation, ' + K('P_{' + nn + '} = ' + nn + '! = ' + bigTex(val)) + '.</div>';

        return h +
          resultado(bigTxt(val), 'different words (with or without meaning) that can be formed') +
          '<div class="mx-info">' +
          KD(formulaSup + ' = \\dfrac{' + nn + '!}{' + divisor + '} = \\dfrac{' + bigTex(sinAjuste) + '}{' +
             bigTex(divisorVal) + '} = ' + bigTex(val)) + '</div>' +
          razon + lista +
          '<div class="mx-info"><b>Check for consistency.</b> The result must be a whole number: ' +
          'if you divide by one decimal, you have miscounted a multiplicity. ' +
          'In addition, it is always met ' + K('P_n^{a,b,\\dots} \\le n!') + ', with equality only if nothing is repeated.</div>';
      });
  };

  /* ==================================================================
     20) anagramas — el generador, con condiciones
     ================================================================== */
  R.anagramas = function (n) {
    shell(n,
      'Anagrams with conditions',
      'Count the ordinations of a word that meet an extra condition. ' +
      'Type the word and choose the condition in the drop-down. ' +
      'This applet teaches the most useful technique of the subject: <b>place first what is required</b> and then count the rest freely.',
      [
        { id: 'pal', label: 'Word', type: 'text', value: 'ROMA' },
        { id: 'cond', label: 'Condition', type: 'select', value: 'libre', options: [
          { value: 'libre',   label: 'No condition: all ordinations' },
          { value: 'empieza', label: 'It should start with the first letter written' },
          { value: 'vocalIni',label: 'It starts with a vowel' },
          { value: 'vocalFin',label: 'It ends in a vowel' },
          { value: 'juntas',  label: 'The first two letters always go together and in that order' }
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
        if (L.length > 9) throw Error('Use at most 9 letters so the applet can list and check.');
        var nn = L.length;
        var VOC = 'AEIOUÀÁÈÉÍÏÒÓÚÜ';
        var cond = v.cond;
        if (cond === 'juntas' && nn < 2) throw Error('This condition needs a word with at least 2 letters.');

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
          teoria = KD('P_{' + nn + '}' + (repsArr.some(function (x) { return x > 1; }) ? '^{\\text{recipient}}' : '') +
                      ' = ' + bigTex(totTeo));
        } else if (cond === 'empieza') {
          var resto = L.slice();
          resto.splice(resto.indexOf(L[0]), 1);
          var mr = S.multiplicidades(resto);
          var vr = S.PR(Object.keys(mr).map(function (k) { return mr[k]; }));
          teoria = '<b>Reasoning.</b> The first position is already decided: it is occupied by the ' + esc(L[0]) +
                   '. The ' + (nn - 1) + ' the remaining letters are ordered freely.' +
                   KD('1 \\cdot P_{' + (nn - 1) + '} = ' + bigTex(vr));
        } else if (cond === 'juntas') {
          var bloque = L.slice(2);
          bloque.push('[' + L[0] + L[1] + ']');
          var mb = S.multiplicidades(bloque);
          var vb = S.PR(Object.keys(mb).map(function (k) { return mb[k]; }));
          teoria = '<b>Reasoning of the block.</b> Paste the two letters and treat them as <b>a single piece</b>: ' +
                   '<code>[' + esc(L[0] + L[1]) + ']</code>. Now there\'s ' + (nn - 1) + ' pieces to order.' +
                   KD('P_{' + (nn - 1) + '} = ' + (nn - 1) + '! = ' + bigTex(vb)) +
                   'As the order within the block is fixed, it is not multiplied by anything else. ' +
                   'If the statement said “together in any order,” it would have to be multiplied by $2!=2$.';
        } else {
          var cuantas = L.filter(function (c) { return VOC.indexOf(c) >= 0; }).length;
          teoria = '<b>Reasoning.</b> The letter for the required position is chosen first (there are ' + cuantas +
                   ' vowel' + (cuantas === 1 ? '' : 's') + ' in the word, counting repeated ones carefully) ' +
                   'and then the rest are ordered freely: ' + (nn - 1) + ' remaining. ' +
                   'The applet has checked the result by listing the ' + total + ' ordinations one by one.';
        }

        var muestra = '';
        if (buenas.length <= 300) {
          muestra = '<div class="ap-tuplas">' +
            buenas.map(function (s) { return '<span class="ap-tup ap-keep">' + esc(s) + '</span>'; }).join('') +
            '</div>';
        }

        return resultado(bigTxt(BigInt(buenas.length)), 'ordinations fulfilling the condition') +
          '<div class="ap-kvs">' +
            '<span class="ap-kv">Total orderings: <b>' + bigTxt(BigInt(total)) + '</b></span>' +
            '<span class="ap-kv">Satisfy it: <b>' + buenas.length + '</b></span>' +
            '<span class="ap-kv">Ratio: <b>' + nc(buenas.length / total * 100, 2) + ' %</b></span>' +
          '</div>' +
          '<div class="mx-info">' + teoria + '</div>' + muestra +
          '<div class="mx-info"><b>General strategy.</b> When there is a restriction, the work order is always the same: ' +
          '<b>1)</b> place what is required; <b>2)</b> know how many ways you can do it ' +
          '<b>3)</b> count freely what is left; <b>4)</b> multiply. ' +
          'Never the other way around.</div>';
      });
  };

  /* ==================================================================
     21) bloques — elementos que van juntos o separados
     ================================================================== */
  R.bloques = function (n) {
    shell(n,
      'Elements together or separated',
      'A type of problem that always appears: placing $n$ people <b>with an adjacency condition</b>. ' +
      'Choose how many people there are and how many of them are required to go together. ' +
      'The applet compares the three cases: no condition, forced to be together, and forbidden to be together.',
      [
        { id: 'nn', label: 'n · people in total', type: 'range', min: 3, max: 10, step: 1, value: 5 },
        { id: 'kk', label: 'k · people who make up the block', type: 'range', min: 2, max: 4, step: 1, value: 2 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 10, 'n'), kk = entero(v.kk, 2, 4, 'k');
        if (kk > nn) throw Error('The block cannot have more people than the total.');

        var libre = S.fact(nn);
        var piezas = nn - kk + 1;
        var juntas = S.fact(piezas) * S.fact(kk);
        var separadas = libre - juntas;

        /* Ilustración del bloque */
        var W = 920, H = 250, body = '';
        body += txt(W / 2, 32, 'Of ' + nn + ' people, ' + kk + ' who must always be together',
                    { size: 19, weight: '700', fill: '#37474f' });

        var y1 = 66, y2 = 158, bw = 62, gap = 12;
        /* fila 1: personas sueltas */
        var tot1 = nn * bw + (nn - 1) * gap, x1 = (W - tot1) / 2;
        body += txt(x1 - 10, y1 + 34, 'without condition:', { anchor: 'end', size: 14.5, weight: '700', fill: '#546e7a' });
        for (var i = 0; i < nn; i++) {
          var col = i < kk ? COL.naranja : COL.azul;
          body += rect(x1 + i * (bw + gap), y1, bw, 56, i < kk ? '#fff7e6' : '#f2f7fd', col, { sw: 2.2 });
          body += txt(x1 + i * (bw + gap) + bw / 2, y1 + 36, String.fromCharCode(65 + i),
                      { size: 22, weight: '800', fill: i < kk ? '#7a4b00' : COL.azulOsc });
        }
        body += txt(W / 2, y1 + 80, nn + '! = ' + bigTxt(libre) + ' arrangements',
                    { size: 16, weight: '700', fill: COL.azulOsc });

        /* fila 2: bloque pegado */
        var wBloque = kk * bw + (kk - 1) * 4;
        var tot2 = wBloque + (nn - kk) * (bw + gap);
        var x2 = (W - tot2) / 2;
        body += txt(x2 - 10, y2 + 34, 'with block:', { anchor: 'end', size: 14.5, weight: '700', fill: '#546e7a' });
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
                    bigTxt(S.fact(kk)) + ' = ' + bigTxt(juntas) + ' arrangements',
                    { size: 16, weight: '700', fill: '#7a4b00' });

        var fig = svgWrap(body, W, H, 'Block of ' + kk + ' people inside ' + nn);

        return fig +
          '<div class="ap-grid3">' +
            '<div class="ap-card"><div class="ap-card-tit">No condition</div>' +
              '<div style="text-align:center">' + K('P_{' + nn + '} = ' + nn + '!') + '</div>' +
              resultado(bigTxt(libre), '') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">The ' + kk + ' juntas</div>' +
              '<div style="text-align:center">' + K('P_{' + piezas + '} \\cdot P_{' + kk + '}') + '</div>' +
              resultado(bigTxt(juntas), '') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">Never the ' + kk + ' juntas</div>' +
              '<div style="text-align:center">' + K(nn + '! - ' + piezas + '!\\cdot ' + kk + '!') + '</div>' +
              resultado(bigTxt(separadas), '') + '</div>' +
          '</div>' +
          '<div class="mx-info"><b>The block technique, in two steps.</b><br>' +
          '<b>1)</b> Glue the ' + kk + ' people and treat them as <b>a single piece</b>. ' +
          'Now there\'s ' + piezas + ' pieces, which can be ordered in ' + K(piezas + '! = ' + bigTex(S.fact(piezas))) + ' ways.<br>' +
          '<b>2)</b> Inside the block, these ' + kk + ' people can also rearrange each other: ' +
          K(kk + '! = ' + bigTex(S.fact(kk))) + ' ways.<br>' +
          'Multiplying: ' + K(bigTex(S.fact(piezas)) + ' \\cdot ' + bigTex(S.fact(kk)) + ' = ' + bigTex(juntas)) + '.</div>' +
          '<div class="mx-info"><b>And the opposite, using the complement.</b> “Never together” is the opposite of “together”, ' +
          'so just subtract: ' + K(bigTex(libre) + ' - ' + bigTex(juntas) + ' = ' + bigTex(separadas)) + '. ' +
          'Counting the separate ones directly would be much more laborious.</div>';
      });
  };

  /* ==================================================================
     22) combinaciones — C(n,m) con enumeración
     ================================================================== */
  R.combinaciones = function (n) {
    shell(n,
      'Combinations',
      'Choose $m$ elements from a set of $n$ <b> regardless of the order</b> and <b> without repeating</b>. ' +
      'A group, a team, a committee or a selection are combinations: it does not matter in what order they are named. ' +
      'Write the elements separated by spaces or commas: <code>M I Q U E L</code>, <code>1 2 3 4 5 6 7</code>.',
      [
        { id: 'els', label: 'Available items', type: 'text', value: 'M I Q U E L' },
        { id: 'mm',  label: 'm · how many are chosen', type: 'number', min: 0, max: 10, value: 4 },
        { type: 'presets', list: [
          { label: 'Miquel, 4 at a time',       apply: function (c) { c.els.value = 'M I Q U E L'; c.mm.value = 4; } },
          { label: 'Seven friends, choose 3',  apply: function (c) { c.els.value = 'Ana Bru Cla Dan Eva Fer Gal'; c.mm.value = 3; } },
          { label: 'Six plants, bouquets of 3',apply: function (c) { c.els.value = 'P1 P2 P3 P4 P5 P6'; c.mm.value = 3; } },
          { label: 'Committee of 2 from 6',     apply: function (c) { c.els.value = 'A B C D E F'; c.mm.value = 2; } },
          { label: 'DELIT, 4 at a time',        apply: function (c) { c.els.value = 'D E L I T'; c.mm.value = 4; } }
        ] }
      ],
      function (v) {
        var E = elementos(v.els);
        var nn = E.length;
        var mm = entero(v.mm, 0, 10, 'm');
        if (mm > nn) throw Error('You can\'t choose ' + mm + ' different elements of a set of ' + nn + '.');

        var val = S.C(nn, mm);
        var varia = S.V(nn, mm);
        var t = S.tuplas(E, mm, 'C', 300);

        return resultado(bigTxt(val), 'combinations of ' + nn + ' elements taken ' + mm + ' at a time') +
          '<div class="mx-info">' +
          KD('C_{' + nn + ',' + mm + '} = \\dbinom{' + nn + '}{' + mm + '} = \\dfrac{' + nn + '!}{' + mm + '!\\,(' + nn + '-' + mm + ')!}' +
             ' = \\dfrac{' + nn + '!}{' + mm + '!\\;' + (nn - mm) + '!} = ' + bigTex(val)) + '</div>' +
          '<div class="mx-info">And by the short route, dividing the variations by the permutations of the group:' +
          KD('C_{' + nn + ',' + mm + '} = \\dfrac{V_{' + nn + ',' + mm + '}}{P_{' + mm + '}} = \\dfrac{' + bigTex(varia) +
             '}{' + bigTex(S.fact(mm)) + '} = ' + bigTex(val)) + '</div>' +
          (mm >= 1 && t.lista.length ? '<div class="mx-info">All possible groups:</div>' + pintaTuplas(t, '') : '') +
          '<div class="mx-info"><b>Check it yourself.</b> In the list above ' +
          (nn >= 2 && mm >= 2 ? '<code>' + esc(E.slice(0, mm).join('')) + '</code> appears just once. ' +
           'The same letters in another order do not appear, because that would be the same group. ' : '') +
          'That is why there are ' + bigTxt(val) + ' combinations against ' + bigTxt(varia) + ' variations: ' +
          'exactly ' + bigTxt(S.fact(mm)) + ' times fewer, which is $' + mm + '!$.</div>' +
          '<div class="mx-info"><b>Notation.</b> The symbols ' + K('C_{n,m}') + ', ' + K('\\dbinom{n}{m}') + ' and ' +
          K('C_n^m') + ' mean the same. The one in the middle is read “<b>' + nn + ' choose ' + mm +
          '</b>” and is called a <b>binomial coefficient</b> (combinatorial number). It is never a fraction: there is no fraction bar.</div>';
      });
  };

  /* ==================================================================
     23) ordenNoOrden — VR, V y C en el mismo ejemplo
     ================================================================== */
  R.ordenNoOrden = function (n) {
    shell(n,
      'With order, without order, with repetition',
      'The same statement gives three different answers depending on two decisions: whether order matters and whether repetition is allowed. ' +
      'With 3 elements taken 2 at a time you get <b>9</b>, <b>6</b> and <b>3</b>. ' +
      'Move the sliders and look at the three lists in parallel: they are the same question with three rules of the game.',
      [
        { id: 'nn', label: 'n · elements (A, B, C are used...)', type: 'range', min: 2, max: 6, step: 1, value: 3 },
        { id: 'mm', label: 'm · group size',              type: 'range', min: 1, max: 4, step: 1, value: 2 }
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
              : '<div class="mx-bad ap-err">We need m ≤ n.</div>') +
            '</div>';
        }

        return '<div class="ap-grid3">' +
            panel('With order, with repetition', 'variations with repetition ' + nn + '<sup>' + mm + '</sup>', vr, 'VR', COL.morado) +
            panel('With order, without repetition', 'variations ' + nn + '·' + (nn - 1) + '…', vv, 'V', COL.azulOsc) +
            panel('No order, no repetition', 'combinations', cc, 'C', COL.verde) +
          '</div>' +
          (vv !== null
            ? '<div class="mx-info"><b>All three quantities are chained.</b>' +
              KD('VR_{' + nn + ',' + mm + '} = ' + bigTex(vr) + ' \\;\\ge\\; V_{' + nn + ',' + mm + '} = ' + bigTex(vv) +
                 ' \\;\\ge\\; C_{' + nn + ',' + mm + '} = ' + bigTex(cc)) +
              'By forbidding repetition, groupings are lost; by ceasing to look at order, more are lost ' +
              'exactly by a factor of ' + K(mm + '! = ' + bigTex(S.fact(mm))) + '.</div>'
            : '') +
          '<div class="mx-info"><b>The question that decides everything.</b> Take any two groupings from the list, ' +
          'for example <code>' + esc(E[0] + E[1]) + '</code> and <code>' + esc(E[1] + E[0]) + '</code>, and ask yourself: ' +
          '<i>are they the same thing or are they two different things?</i> ' +
          'If they are the same, they are combinations. If they are different, they are variations. There\'s no more.</div>';
      });
  };

  /* ==================================================================
     24) dividirPorM — la clave: agrupar las variaciones en clases
     ================================================================== */
  R.dividirPorM = function (n) {
    shell(n,
      'Why we divide by m factorial',
      'This is the idea that turns variations into combinations and deserves to be seen slowly. ' +
      'The applet lists <b>all</b> the variations and groups them in boxes: inside each box are those that have ' +
      '<b>the same elements</b> they differ only in order. ' +
      'Count the boxes: those are the combinations. Count what is in each box: always $m!$.',
      [
        { id: 'nn', label: 'n · elements', type: 'range', min: 2, max: 6, step: 1, value: 4 },
        { id: 'mm', label: 'm · group size', type: 'range', min: 2, max: 4, step: 1, value: 2 }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 6, 'n'), mm = entero(v.mm, 2, 4, 'm');
        if (mm > nn) throw Error('We need m ≤ n.');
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
            '<span class="ap-kv">Variations (all cards): <b>' + bigTxt(varia) + '</b></span>' +
            '<span class="ap-kv">Boxes: <b>' + claves.length + '</b></span>' +
            '<span class="ap-kv">Cards per box: <b>' + bigTxt(pm) + '</b></span>' +
          '</div>' + h +
          '<div class="mx-info">There are <b>' + claves.length + '</b> boxes and in each one there are exactly <b>' + bigTxt(pm) +
          '</b> cards' + (todasIguales ? '' : ' (review: not all match)') + '. Therefore:' +
          KD('\\underbrace{' + bigTex(varia) + '}_{V_{' + nn + ',' + mm + '}} = ' +
             '\\underbrace{' + bigTex(comb) + '}_{\\text{boxes}} \\times \\underbrace{' + bigTex(pm) + '}_{' + mm + '!}') +
          'And solving for it, the formula for combinations:' +
          KD('C_{' + nn + ',' + mm + '} = \\dfrac{V_{' + nn + ',' + mm + '}}{P_{' + mm + '}} = ' +
             '\\dfrac{n!}{(n-m)!} \\cdot \\dfrac{1}{m!} = \\dfrac{n!}{m!\\,(n-m)!}') +
          '</div>' +
          '<div class="mx-info"><b>The important thing is not the formula, it is the argument.</b> ' +
          'We have counted the same thing in two ways: once “all at once” (the variations) and once “box by box” ' +
          '(combinations × internal orderings). Equating the two counts gives the formula. ' +
          'This technique, called <b>double counting</b>, solves many combinatorics problems.</div>' +
          '<div class="mx-info"><b>Careful.</b> Dividing by $m!$ is only legitimate because <b>all</b> boxes have the same size. ' +
          'If the boxes had different sizes, dividing would be a mistake. Check it in the boxes above: ' +
          'all have ' + bigTxt(pm) + ' cards, not one more, not one less.</div>';
      });
  };

  /* ==================================================================
     25) primitiva — la Lotería Primitiva
     ================================================================== */
  R.primitiva = function (n) {
    shell(n,
      'The Primitiva Lottery',
      'In the Primitiva you mark 6 numbers out of 49. The ticket does not change if you mark them in another order ' +
      'and you cannot mark the same number twice: it is a <b>combination</b>. ' +
      'Change the parameters to compare lotteries from different countries and see how the difficulty skyrockets.',
      [
        { id: 'nn', label: 'n · numbers in the drum', type: 'number', min: 2, max: 90, value: 49 },
        { id: 'mm', label: 'm · numbers marked', type: 'number', min: 1, max: 12, value: 6 },
        { id: 'bo', label: 'Tickets you play',     type: 'number', min: 1, max: 100000, value: 1 },
        { type: 'presets', list: [
          { label: 'Primitiva 6 of 49',   apply: function (c) { c.nn.value = 49; c.mm.value = 6; } },
          { label: 'BonoLoto 6 of 49',    apply: function (c) { c.nn.value = 49; c.mm.value = 6; } },
          { label: 'EuroMillions 5 of 50',apply: function (c) { c.nn.value = 50; c.mm.value = 5; } },
          { label: 'Lottery 6 of 45',     apply: function (c) { c.nn.value = 45; c.mm.value = 6; } },
          { label: 'An easy one: 3 of 10',  apply: function (c) { c.nn.value = 10; c.mm.value = 3; } }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 2, 90, 'n'), mm = entero(v.mm, 1, 12, 'm');
        var bo = entero(v.bo, 1, 100000, 'Tickets');
        if (mm > nn) throw Error('You cannot mark more numbers than there are in the drum.');

        var val = S.C(nn, mm);
        var varia = S.V(nn, mm);
        var p = bo / Number(val);

        /* Cuadrícula de números del boleto */
        var cols = Math.min(10, nn);
        var filas = Math.ceil(nn / cols);
        var cel = 62, W = Math.max(700, cols * cel + 80), H = 84 + filas * cel + 30;
        var body = '';
        body += txt(W / 2, 36, 'Ticket: you mark ' + mm + ' of the ' + nn + ' numbers',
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
        body += txt(W / 2, H - 10, esc('C(' + nn + ',' + mm + ') = ' + bigTxt(val) + ' different tickets'),
                    { size: 18, weight: '800', fill: COL.azulOsc });

        var fig = svgWrap(body, W, H, 'Lotto Ticket ' + nn + ' numbers');

        var seg = Number(val) / (bo * 2);   /* dos sorteos por semana */
        var años = seg / 52;

        return fig +
          resultado(bigTxt(val), 'possible combinations, i.e. different tickets') +
          '<div class="mx-info">' +
          KD('C_{' + nn + ',' + mm + '} = \\dfrac{' + nn + '!}{' + mm + '!\\,' + (nn - mm) + '!} = ' +
             '\\dfrac{V_{' + nn + ',' + mm + '}}{' + mm + '!} = \\dfrac{' + bigTex(varia) + '}{' + bigTex(S.fact(mm)) +
             '} = ' + bigTex(val)) + '</div>' +
          '<div class="mx-info">Probability of matching all the numbers with ' + bo + ' ticket' + (bo === 1 ? '' : 's') + ':' +
          KD('P = \\dfrac{\\text{favourable cases}}{\\text{possible cases}} = \\dfrac{' + bo + '}{' + bigTex(val) +
             '} \\approx ' + esc(p.toExponential(3).replace('e', ' \\cdot 10^{') + '}')) +
          'That is, approximately <b>1 in ' + bigTxt(BigInt(Math.round(Number(val) / bo))) + '</b>.</div>' +
          '<div class="mx-info"><b>Critical thinking.</b> Playing ' + bo + ' ticket' + (bo === 1 ? '' : 's') +
          ' in each draw, and with two draws per week, you would win on average once every <b>' +
          bigTxt(BigInt(Math.round(años))) + ' years</b>. For comparison, life expectancy is about 83 years. ' +
          'Combinatorics doesn\'t say it\'s impossible; it says exactly <b>how unlikely</b> it is, and that is more useful.</div>' +
          '<div class="mx-info"><b>A widespread error.</b> Many people think the 1-2-3-4-5-6 ticket is “less likely” ' +
          'than one with scattered numbers. It is not: <b>all</b> ' + bigTxt(val) +
          ' tickets have exactly the same probability. It is worth avoiding popular combinations ' +
          '(dates, sequences) because, if they win, the prize is shared among more people.</div>';
      });
  };

  /* ==================================================================
     26) dosCaminos — contar de dos maneras para autoverificarse
     ================================================================== */
  R.dosCaminos = function (n) {
    shell(n,
      'Counting in two ways',
      'The best way to know whether a count is right is to <b>do it twice in different ways</b>. ' +
      'If both give the same, it is almost certainly right; if not, there is a mistake in one of them. ' +
      'Choose a problem and compare the two arguments.',
      [
        { id: 'pb', label: 'Problem', type: 'select', value: 'comite', options: [
          { value: 'comite',   label: 'Committee of 2 people from 6' },
          { value: 'apreton',  label: 'Handshakes between n people' },
          { value: 'diagonal', label: 'Diagonals of an n-sided polygon' },
          { value: 'triang',   label: 'Triangles with n points, no three collinear' },
          { value: 'partidos', label: 'Matches in a single round-robin league' }
        ] },
        { id: 'nn', label: 'n', type: 'range', min: 3, max: 20, step: 1, value: 6 }
      ],
      function (v) {
        var nn = entero(v.nn, 3, 20, 'n');
        var pb = v.pb;

        var enun, camino1, camino2, val, extra = '';

        if (pb === 'comite' || pb === 'apreton' || pb === 'partidos') {
          val = S.C(nn, 2);
          var nombre = pb === 'comite' ? '2-person committees'
                    : pb === 'apreton' ? 'handshakes'
                    : 'league matches';
          enun = pb === 'comite'
            ? 'From a group of ' + nn + ' people are choosing one <b>committee of 2</b>. How many different committees are there?'
            : pb === 'apreton'
            ? 'In a meeting there are ' + nn + ' people and <b>they all greet each other</b> once. How many handshakes are there?'
            : 'In a league of ' + nn + ' teams <b>everyone plays everyone</b> exactly once. How many matches are there?';
          camino1 = '<b>Route 1 · with the formula.</b> Choose 2 of ' + nn + ' no matter the order:' +
            KD('C_{' + nn + ',2} = \\dfrac{' + nn + ' \\cdot ' + (nn - 1) + '}{2} = ' + bigTex(val));
          var suma = [];
          for (var i = nn - 1; i >= 1; i--) suma.push(i);
          var sumaTex = suma.length <= 10 ? suma.join(' + ') : suma.slice(0, 6).join(' + ') + ' + \\cdots + 1';
          var turnos = {
            comite: 'The first person can form a committee with each of the other ' + (nn - 1) + '; the second (not counting the first again) with ' + (nn - 2) + ' new ones; the third with ' + (nn - 3) + '... down to the second to last, who can only form 1:',
            apreton: 'The first person greets ' + (nn - 1) + '; the second has already greeted the first, so there are ' + (nn - 2) + ' new people left; the third ' + (nn - 3) + '... down to the second to last, who greets 1:',
            partidos: 'The first team plays ' + (nn - 1) + ' matches; for the second, not counting the one against the first, there are ' + (nn - 2) + ' new ones; the third adds ' + (nn - 3) + '... down to the second to last, which adds 1:',
          };
          camino2 = '<b>Route 2 · counting in turns.</b> ' + turnos[pb] +
            KD(sumaTex + ' = ' + bigTex(val));
          extra = 'The two routes agree, and along the way we have proved a well-known identity: ' +
            KD('1 + 2 + \\cdots + (n-1) = \\dfrac{n(n-1)}{2} = \\dbinom{n}{2}');
        } else if (pb === 'diagonal') {
          var totalSeg = S.C(nn, 2);
          val = totalSeg - BigInt(nn);
          enun = 'A convex polygon has ' + nn + ' vertices. How many <b>diagonals</b> does it have?';
          camino1 = '<b>Route 1 · subtracting the sides.</b> Each pair of vertices defines a segment. ' +
            'There are ' + K('C_{' + nn + ',2} = ' + bigTex(totalSeg)) + ' segments, but ' + nn + ' of them are sides, not diagonals:' +
            KD('\\dbinom{' + nn + '}{2} - ' + nn + ' = ' + bigTex(totalSeg) + ' - ' + nn + ' = ' + bigTex(val));
          camino2 = '<b>Route 2 · from each vertex.</b> From each vertex there are ' + (nn - 3) +
            ' diagonals (not counting itself or its two neighbours). With ' + nn + ' vertices would be ' +
            nn + '·' + (nn - 3) + ', but <b> each diagonal has been counted twice</b>, one for each end:' +
            KD('\\dfrac{' + nn + ' \\cdot ' + (nn - 3) + '}{2} = ' + bigTex(val));
          extra = 'The second route illustrates a classic danger: counting each object several times. ' +
            'You always have to ask “how many times have I counted the same thing?” and divide by that number.';
        } else {
          val = S.C(nn, 3);
          enun = 'In the plane there are ' + nn + ' points, <b>no three of them collinear</b>. How many different triangles can be formed?';
          camino1 = '<b>Path 1 · choose vertices.</b> A triangle is determined by its 3 vertices, without order:' +
            KD('C_{' + nn + ',3} = \\dfrac{' + nn + '!}{3!\\,' + (nn - 3) + '!} = ' + bigTex(val));
          camino2 = '<b>Route 2 · with order and then correcting.</b> Choose 3 points <b>in order</b> from ' +
            K('V_{' + nn + ',3} = ' + bigTex(S.V(nn, 3))) + ' triples. Each triangle appears ' +
            K('3! = 6') + ' times (one for each order of its vertices), so:' +
            KD('\\dfrac{' + bigTex(S.V(nn, 3)) + '}{6} = ' + bigTex(val));
          extra = 'The “no three collinear” hypothesis is essential: if three points were on a line they would not form a triangle ' +
            'and those cases would have to be subtracted. Reading the hypotheses of the statement is part of the problem.';
        }

        return '<div class="ap-enun">' + enun + '</div>' +
          resultado(bigTxt(val), 'different cases') +
          '<div class="ap-grid2">' +
            '<div class="ap-card">' + camino1 + '</div>' +
            '<div class="ap-card">' + camino2 + '</div>' +
          '</div>' +
          '<div class="mx-info"><span class="ap-badge si">the two routes agree</span> ' + extra + '</div>' +
          '<div class="mx-info"><b>Recommended habit.</b> In the exam, if you have a minute left over, retell the problem in another way ' +
          'or check the result in a small case where you can list all cases by hand. ' +
          'It is the only reliable way to detect an approach error.</div>';
      });
  };

  /* ==================================================================
     27) combinacionesRep — ampliación
     ================================================================== */
  R.combinacionesRep = function (n) {
    shell(n,
      'Combinations with repetition (extension)',
      'In a case that appears less often in the syllabus but is worth knowing: choose $m$ elements of $n$ types, ' +
      'where <b>order does not matter</b> but <b>types can be repeated</b>. ' +
      'Example: three scoops of ice cream from 7 flavours, repetition allowed. ' +
      'The formula is $CR_{n,m} = \\dbinom{n+m-1}{m}$.',
      [
        { id: 'nn', label: 'n · types available', type: 'number', min: 1, max: 30, value: 7 },
        { id: 'mm', label: 'm · how many are taken',  type: 'number', min: 0, max: 10, value: 3 },
        { type: 'presets', list: [
          { label: '3-scoop ice cream, 7 flavours', apply: function (c) { c.nn.value = 7; c.mm.value = 3; } },
          { label: 'Three coins of 4 values',    apply: function (c) { c.nn.value = 4; c.mm.value = 3; } },
          { label: 'Two indistinguishable dice',    apply: function (c) { c.nn.value = 6; c.mm.value = 2; } },
          { label: 'Five candies, 3 flavours',   apply: function (c) { c.nn.value = 3; c.mm.value = 5; } }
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
          lista = '<div class="mx-info">All possible selections (repetitions are allowed):</div>' + pintaTuplas(t, '');
        }

        /* Ilustración del truco de las barras y las estrellas */
        var W = 880, H = 170, body = '';
        body += txt(W / 2, 34, 'The stars and bars trick', { size: 18, weight: '700', fill: '#37474f' });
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
        body += txt(W / 2, 144, 'Choose where the ' + mm + ' stars go among the ' + cas +
                    ' squares: C(' + cas + ',' + mm + ') = ' + bigTxt(val),
                    { size: 16, weight: '700', fill: COL.azulOsc });

        return svgWrap(body, W, H, 'Stars and Bars') +
          resultado(bigTxt(val), 'different selections with repetition allowed') +
          '<div class="mx-info">' +
          KD('CR_{' + nn + ',' + mm + '} = \\dbinom{n+m-1}{m} = \\dbinom{' + nn + '+' + mm + '-1}{' + mm + '} = \\dbinom{' +
             (nn + mm - 1) + '}{' + mm + '} = ' + bigTex(val)) + '</div>' +
          '<div class="mx-info"><b>Where does the formula come from?</b> Represents the selection with ' + mm +
          ' stars (the objects you pick) separated by ' + (nn - 1) + ' bars (which divide the ' + nn +
          ' types). In total there are ' + (nn + mm - 1) + ' symbols and just decide <b>in which positions</b> the stars go: ' +
          K('\\dbinom{' + (nn + mm - 1) + '}{' + mm + '}') + '. Ingenious, and perfectly rigorous.</div>' +
          (sinRep !== null
            ? '<div class="mx-info">Comparison: without repetition there would be only ' + K('C_{' + nn + ',' + mm + '} = ' + bigTex(sinRep)) +
              '. Allowing repetition <b>adds</b> ' + bigTxt(val - sinRep) + ' new selections.</div>'
            : '<div class="mx-info">Notice that here $m > n$ and there is still a solution: with repetition there is no upper limit for $m$.</div>') +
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
        '<h4 class="mx-title">Applet · Pascal\'s triangle</h4>' +
        '<div class="mx-instr">Each cell in the triangle is a combinatorial number: the cell in the row ' +
        '<span data-tex="n"></span> and position <span data-tex="m"></span> is worth ' +
        '<span data-tex="\\dbinom{n}{m}"></span>. <b>Click on any cell</b> and the applet will show you a different property according to the chosen mode: ' +
        'the formation rule, symmetry, or the sum of the whole row. ' +
        'Start by tapping the 10 in row 5.</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>Visible rows</span>' +
            '<input class="mx-in" type="range" id="pf" min="4" max="16" step="1" value="' + filas + '"></label>' +
          '<label class="mx-field"><span>What to highlight when pressing</span>' +
            '<select class="mx-in" id="pm">' +
              '<option value="stifel">Formation rule: sum of the two above</option>' +
              '<option value="simetria">Symmetry about the centre</option>' +
              '<option value="fila">Sum of the entire row</option>' +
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
      var txt2 = '<div class="mx-info">You tapped the cell in row <b>' + selN + '</b>, position <b>' + selM + '</b>:' +
        KD('\\dbinom{' + selN + '}{' + selM + '} = C_{' + selN + ',' + selM + '} = \\dfrac{' + selN + '!}{' + selM + '!\\,' +
           (selN - selM) + '!} = ' + bigTex(val)) + '</div>';

      if (modo === 'stifel') {
        if (selN === 0) {
          txt2 += '<div class="mx-info">The top is worth 1 by definition: ' + K('\\dbinom{0}{0} = 1') +
                  '. There is exactly one way to choose nothing.</div>';
        } else {
          var a = S.C(selN - 1, selM - 1 < 0 ? 0 : selM - 1);
          var izq = selM - 1 >= 0 ? S.C(selN - 1, selM - 1) : 0n;
          var der = selM <= selN - 1 ? S.C(selN - 1, selM) : 0n;
          txt2 += '<div class="mx-info"><b>Formation rule (Stifel identity).</b> Each cell is the sum of the two above it ' +
            '(marked in orange):' +
            KD('\\dbinom{' + selN + '}{' + selM + '} = \\dbinom{' + (selN - 1) + '}{' + (selM - 1) + '} + \\dbinom{' +
               (selN - 1) + '}{' + selM + '} \\;\\Longrightarrow\\; ' + bigTex(val) + ' = ' + bigTex(izq) + ' + ' + bigTex(der)) +
            '<b>Why it works.</b> To choose ' + selM + ' elements of ' + selN + ', look at one particular element, say the last one. ' +
            'Either you choose it (and you still need ' + (selM - 1) + ' of the ' + (selN - 1) + ' more from the rest), or you don\'t choose it ' +
            '(and you need all ' + selM + ' from among ' + (selN - 1) + ' remaining ones). The two cases are mutually exclusive: we add them.</div>';
        }
      } else if (modo === 'simetria') {
        var esp = S.C(selN, selN - selM);
        txt2 += '<div class="mx-info"><b>Symmetry.</b> The triangle is a mirror:' +
          KD('\\dbinom{' + selN + '}{' + selM + '} = \\dbinom{' + selN + '}{' + (selN - selM) + '} \\;\\Longrightarrow\\; ' +
             bigTex(val) + ' = ' + bigTex(esp)) +
          '<b>Why?</b> Choose ' + selM + ' “Entering” is the same as choosing ' + (selN - selM) +
          ' to “stay out.” Each selection determines the other. ' +
          'Practical trick: to calculate ' + K('\\dbinom{49}{47}') + ' you need no calculation: it is ' + K('\\dbinom{49}{2} = 1\\,176') + '.</div>';
      } else {
        var suma = 0n;
        for (var q = 0; q <= selN; q++) suma += S.C(selN, q);
        var terminos = [];
        for (q = 0; q <= Math.min(selN, 8); q++) terminos.push(bigTex(S.C(selN, q)));
        var tt = terminos.join(' + ') + (selN > 8 ? ' + \\cdots' : '');
        txt2 += '<div class="mx-info"><b>Sum of the row.</b> Adding up the whole row ' + selN + ':' +
          KD(tt + ' = ' + bigTex(suma) + ' = 2^{' + selN + '}') +
          '<b>Why is there a power of 2.</b> The sum counts <b>all</b> subsets of a set of ' + selN +
          ' elements: those of 0 elements, those of 1, those of 2... And there is another way to count them: each element decides, ' +
          'regardless of the others, whether it goes in or not. There are ' + selN + ' binary decisions, that is, ' + K('2^{' + selN + '} = ' + bigTex(suma)) + '. ' +
          'Double counting again.</div>' +
          '<div class="mx-info">In general: ' + KD('\\sum_{m=0}^{n}\\dbinom{n}{m} = 2^{n}') + '</div>';
      }

      txt2 += '<div class="mx-info"><b>The properties of the edges.</b> ' +
        K('\\dbinom{n}{0} = \\dbinom{n}{n} = 1') + ' (one way to choose no one or everyone) and ' +
        K('\\dbinom{n}{1} = \\dbinom{n}{n-1} = n') + ' (choose only one: there are $n$ candidates). ' +
        'Find them in the triangle: they are the ones on the edges and on the second diagonal.</div>' +
        '<div class="mx-info"><b>A historical note.</b> In Europe it is known as “Pascal\'s” triangle because of his 17th-century work, ' +
        'but it appears centuries earlier in texts from China, India and Persia. Mathematics almost never has a single inventor.</div>';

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
      'Property Checker',
      'Choose a property of combinatorial numbers and values of $n$ and $m$. ' +
      'The applet calculates the two sides of the equality separately and checks whether they agree. ' +
      'Use it to convince yourself that the properties are not magic formulas: they always hold, with any numbers.',
      [
        { id: 'prop', label: 'Property', type: 'select', value: 'sim', options: [
          { value: 'sim',    label: 'Symmetry' },
          { value: 'stifel', label: 'Formation rule (Stifel)' },
          { value: 'suma',   label: 'Sum of a row = 2 raised to n' },
          { value: 'vcm',    label: 'V = C · m!' },
          { value: 'pvnn',   label: 'P(n) = V(n,n)' },
          { value: 'alt',    label: 'Alternating sum of a row = 0' }
        ] },
        { id: 'nn', label: 'n', type: 'number', min: 0, max: 40, value: 7 },
        { id: 'mm', label: 'm', type: 'number', min: 0, max: 40, value: 3 }
      ],
      function (v) {
        var nn = entero(v.nn, 0, 40, 'n'), mm = entero(v.mm, 0, 40, 'm');
        var izq, der, enunciado, expl, detalle = '';

        if (v.prop === 'sim') {
          if (mm > nn) throw Error('For symmetry we need m ≤ n.');
          izq = S.C(nn, mm); der = S.C(nn, nn - mm);
          enunciado = '\\dbinom{' + nn + '}{' + mm + '} = \\dbinom{' + nn + '}{' + (nn - mm) + '}';
          expl = 'Choosing who comes in is the same as choosing who stays out.';
        } else if (v.prop === 'stifel') {
          if (nn < 1) throw Error('The formation rule needs n ≥ 1.');
          if (mm < 1 || mm > nn) throw Error('We need 1 ≤ m ≤ n.');
          izq = S.C(nn, mm); der = S.C(nn - 1, mm - 1) + S.C(nn - 1, mm);
          enunciado = '\\dbinom{' + nn + '}{' + mm + '} = \\dbinom{' + (nn - 1) + '}{' + (mm - 1) + '} + \\dbinom{' + (nn - 1) + '}{' + mm + '}';
          expl = 'Separate the cases according to whether or not a fixed element enters the group.';
          detalle = bigTex(izq) + ' = ' + bigTex(S.C(nn - 1, mm - 1)) + ' + ' + bigTex(S.C(nn - 1, mm));
        } else if (v.prop === 'suma') {
          izq = 0n;
          for (var q = 0; q <= nn; q++) izq += S.C(nn, q);
          der = 2n ** BigInt(nn);
          enunciado = '\\sum_{m=0}^{' + nn + '}\\dbinom{' + nn + '}{m} = 2^{' + nn + '}';
          expl = 'The two sides count the total subsets of a set of ' + nn + ' elements.';
        } else if (v.prop === 'vcm') {
          if (mm > nn) throw Error('We need m ≤ n.');
          izq = S.V(nn, mm); der = S.C(nn, mm) * S.fact(mm);
          enunciado = 'V_{' + nn + ',' + mm + '} = C_{' + nn + ',' + mm + '} \\cdot ' + mm + '!';
          expl = 'To form a variation is to choose the group (combination) and then order it (permutation).';
          detalle = bigTex(izq) + ' = ' + bigTex(S.C(nn, mm)) + ' \\cdot ' + bigTex(S.fact(mm));
        } else if (v.prop === 'pvnn') {
          izq = S.fact(nn); der = S.V(nn, nn);
          enunciado = 'P_{' + nn + '} = V_{' + nn + ',' + nn + '} = \\dfrac{' + nn + '!}{0!}';
          expl = 'A permutation is a variation in which all elements are taken. Here it is essential that $0!=1$.';
        } else {
          izq = 0n;
          for (var r = 0; r <= nn; r++) izq += (r % 2 === 0 ? 1n : -1n) * S.C(nn, r);
          der = nn === 0 ? 1n : 0n;
          enunciado = '\\sum_{m=0}^{' + nn + '}(-1)^m\\dbinom{' + nn + '}{m} = ' + (nn === 0 ? '1' : '0');
          expl = nn === 0
            ? 'For $n=0$ the sum has only one term and is 1.'
            : 'There are as many subsets of even size as of odd size, so the alternating sum cancels. ' +
              'It comes out of applying Newton\'s binomial to $(1-1)^{' + nn + '}$.';
        }

        var ok = izq === der;
        return '<div class="mx-info">' + KD(enunciado) + '</div>' +
          '<div class="ap-grid2">' +
            '<div class="ap-card"><div class="ap-card-tit">Left side</div>' + resultado(bigTxt(izq), '') + '</div>' +
            '<div class="ap-card"><div class="ap-card-tit">Right side</div>' + resultado(bigTxt(der), '') + '</div>' +
          '</div>' +
          '<div class="mx-info"><span class="ap-badge ' + (ok ? 'si">equality is fulfilled' : 'no">they do not agree') + '</span> ' + expl + '</div>' +
          (detalle ? '<div class="mx-info">' + KD(detalle) + '</div>' : '') +
          '<div class="mx-info"><b>Why it matters to check.</b> A mathematical property is not accepted because “the book has said it”: ' +
          'it is accepted because it has a proof and because it withstands any particular case you try. ' +
          'Change $n$ and $m$ and try to find a counterexample. You will not find it, and that impossibility has its explanation in the reasoning above.</div>';
      });
  };

  /* ==================================================================
     30) newton — el binomio
     ================================================================== */
  R.newton = function (n) {
    shell(n,
      'Newton\'s binomial theorem',
      'The expansion of $(a+b)^m$ has as coefficients exactly row $m$ of Pascal\'s triangle. ' +
      'Write the binomial with the coefficients you want and the exponent. ' +
      'Valid examples: <code>a</code> and <code>b</code>; <code>x</code> and <code>2</code>; <code>3</code> and <code>2x</code>; <code>x</code> and <code>-1</code>.',
      [
        { id: 'A',  label: 'First term (a)', type: 'text', value: 'a' },
        { id: 'B',  label: 'Second term (b)', type: 'text', value: 'b' },
        { id: 'mm', label: 'Exponent m', type: 'range', min: 1, max: 10, step: 1, value: 4 },
        { type: 'presets', list: [
          { label: '(a + b) raised to 4',  apply: function (c) { c.A.value = 'a'; c.B.value = 'b';  c.mm.value = 4; } },
          { label: '(x + 2) raised to 5',  apply: function (c) { c.A.value = 'x'; c.B.value = '2';  c.mm.value = 5; } },
          { label: '(3 + 2x) raised to 5', apply: function (c) { c.A.value = '3'; c.B.value = '2x'; c.mm.value = 5; } },
          { label: '(x - 1) raised to 6',  apply: function (c) { c.A.value = 'x'; c.B.value = '-1'; c.mm.value = 6; } },
          { label: '(1 + 1) raised to 6',  apply: function (c) { c.A.value = '1'; c.B.value = '1';  c.mm.value = 6; } }
        ] }
      ],
      function (v) {
        var A = String(v.A || 'a').trim() || 'a';
        var B = String(v.B || 'b').trim() || 'b';
        var mm = entero(v.mm, 1, 10, 'The exponent');

        /* Separa un término en coeficiente numérico y parte literal: "2x" -> [2,"x"] */
        function parte(s) {
          var m2 = s.match(/^([+-]?\d*(?:[.,]\d+)?)\s*([A-Za-z]?)$/);
          if (!m2) return { c: null, lit: s };
          var cs = m2[1].replace(',', '.');
          var c = cs === '' || cs === '+' ? 1 : (cs === '-' ? -1 : Number(cs));
          return { c: c, lit: m2[2] || '' };
        }
        var pa = parte(A), pb = parte(B);
        [pa, pb].forEach(function (t) { if (t.c !== null && !(Math.abs(t.c) <= 20)) throw Error('Use coefficients between -20 and 20 (for example 2x or -3) so that the expansion stays readable.'); });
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
        var filaHtml = '<div class="ap-pascal"><div class="ap-fila"><span class="ap-fila-lab">row ' + mm + '</span>' +
          coefs.map(function (c) { return '<span class="ap-cel ap-espejo">' + c + '</span>'; }).join('') +
          '</div></div>';

        var suma = 0n;
        for (k = 0; k <= mm; k++) suma += S.C(mm, k);

        return '<div class="mx-info">Newton\'s binomial formula:' +
          KD('(a+b)^{m} = \\sum_{k=0}^{m}\\dbinom{m}{k}\\,a^{\\,m-k}\\,b^{\\,k}') + '</div>' +
          '<div class="mx-info">Coefficients: row ' + mm + ' of Pascal\'s triangle.</div>' + filaHtml +
          '<div class="mx-info">Term-by-term expansion:' +
          KD('(' + esc(A) + ' + ' + esc(B) + ')^{' + mm + '} = ' + simb) + '</div>' +
          (numTex ? '<div class="mx-info">By operating the coefficients:' +
                    KD('(' + esc(A) + ' + ' + esc(B) + ')^{' + mm + '} = ' + numTex) + '</div>' : '') +
          '<div class="mx-info"><b>How to read any term.</b> The term in place $k+1$ is ' +
          K('\\dbinom{' + mm + '}{k}\\,a^{' + mm + '-k}b^{k}') + '. ' +
          'The exponents of $a$ go down from ' + mm + ' to 0 while those of $b$ go up from 0 to ' + mm + ', ' +
          'in each term <b>always add ' + mm + '</b>. It is a very quick check to detect errors.</div>' +
          '<div class="mx-info"><b>Where the coefficients come from.</b> Multiplying $(a+b)$ by itself ' + mm +
          ' sometimes, each term of the result comes out of choosing, in each of the ' + mm + ' brackets, either $a$ or $b$. ' +
          'The term with $b^{k}$ appears as many times as there are ways to choose in which $k$ parentheses the $b$ is taken: ' +
          'exactly ' + K('\\dbinom{' + mm + '}{k}') + '. Newton\'s binomial <b>is</b> pure combinatorics.</div>' +
          '<div class="mx-info"><b>A special case you already know.</b> Setting $a=b=1$ remains ' +
          K('2^{' + mm + '} = ' + bigTex(suma)) + ', the sum of the row. And putting $a=1$, $b=-1$ gives 0, the alternating sum.</div>';
      });
  };

  /* ==================================================================
     31) esquema — el mapa de decisión completo
     ================================================================== */
  R.esquema = function (n) {
    shell(n,
      'Decision Map',
      'The complete outline of the theme in a single image. Check the boxes according to your problem ' +
      'and the right path will be highlighted in orange, with the formula at the end. ' +
      'If you learn this map, you have mastered the topic.',
      [
        { id: 'orden', label: 'Does the order matter?', type: 'check', value: true },
        { id: 'todos', label: 'Are all the elements used?', type: 'check', value: false },
        { id: 'repite', label: 'Can they be repeated?', type: 'check', value: false }
      ],
      function (v) {
        var orden = !!v.orden, todos = !!v.todos, rep = !!v.repite;

        var destino;
        if (!orden) destino = rep ? 'CR' : 'C';
        else if (todos) destino = rep ? 'PR' : 'P';
        else destino = rep ? 'VR' : 'V';

        var NODOS = {
          C:  { nom: 'Combinations',                       f: 'C_{n,m} = \\dfrac{n!}{m!\\,(n-m)!}' },
          CR: { nom: 'Combinations with repetition',        f: 'CR_{n,m} = \\dbinom{n+m-1}{m}' },
          P:  { nom: 'Permutations',                       f: 'P_{n} = n!' },
          PR: { nom: 'Permutations with repetition',        f: 'P_{n}^{a,b,\\dots} = \\dfrac{n!}{a!\\,b!\\cdots}' },
          V:  { nom: 'Variations without repetition',          f: 'V_{n,m} = \\dfrac{n!}{(n-m)!}' },
          VR: { nom: 'Variations with repetition',          f: 'VR_{n,m} = n^{m}' }
        };

        var W = 1280, H = 560, body = '';
        body += txt(W / 2, 34, 'Combinatorics decision map', { size: 21, weight: '800', fill: '#37474f' });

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
        body += caja(560, 58, 230, 62, 'Does the order matter?', '', true, COL.azul);

        /* Rama NO -> combinaciones */
        body += flecha(620, 120, 310, 176, !orden, 'NO');
        body += caja(140, 176, 220, 62, 'Do they repeat?', '', !orden, COL.azul);
        body += flecha(200, 238, 125, 300, !orden && !rep, 'NO');
        body += flecha(300, 238, 360, 300, !orden && rep, 'YES');
        body += caja(20, 300, 210, 76, 'Combinations', 'C(n, m)', destino === 'C', COL.verde);
        body += caja(245, 300, 230, 76, 'Comb. with repetition', 'CR(n, m)', destino === 'CR', COL.verde);

        /* Rama SÍ -> variaciones o permutaciones */
        body += flecha(730, 120, 850, 176, orden, 'YES');
        body += caja(790, 176, 240, 62, 'All of them?', '', orden, COL.azul);
        body += flecha(860, 238, 730, 300, orden && !todos, 'NO');
        body += flecha(960, 238, 1060, 300, orden && todos, 'YES');
        body += caja(600, 300, 200, 62, 'Do they repeat?', '', orden && !todos, COL.azul);
        body += caja(995, 300, 200, 62, 'Do they repeat?', '', orden && todos, COL.azul);

        body += flecha(660, 362, 590, 424, orden && !todos && !rep, 'NO');
        body += flecha(750, 362, 807, 424, orden && !todos && rep, 'YES');
        body += caja(495, 424, 190, 76, 'Variations', 'V(n, m)', destino === 'V', COL.azulOsc);
        body += caja(700, 424, 215, 76, 'Var. with repetition', 'VR(n, m)', destino === 'VR', COL.azulOsc);

        body += flecha(1050, 362, 1008, 424, orden && todos && !rep, 'NO');
        body += flecha(1140, 362, 1185, 424, orden && todos && rep, 'YES');
        body += caja(925, 424, 165, 76, 'Permutations', 'P(n)', destino === 'P', COL.morado);
        body += caja(1102, 424, 165, 76, 'Perm. with rep.', 'PR(n)', destino === 'PR', COL.morado);

        body += txt(W / 2, H - 8, 'The three questions always in the same order: order → all → repetition',
                    { size: 14.5, fill: '#78909c' });

        var d = NODOS[destino];
        return svgWrap(body, W, H, 'Combinatorics decision map') +
          '<div class="mx-info"><b>Your path leads to: ' + esc(d.nom) + '</b>' + KD(d.f) + '</div>' +
          '<div class="mx-info"><b>How to use the map in an exam.</b> Before writing anything, underline in the statement ' +
          'the words that answer all three questions. ' +
          '‘Order’, ‘place’, ‘podium’, ‘different posts’, ‘N-digit number’ → order matters. ' +
          '‘Group’, ‘team’, ‘committee’, ‘choose’, ‘selection’, ‘set’ → order does not matter. ' +
          '"All", "N" → all enter. "It can be repeated", "with replacement" → there is repetition.</div>';
      });
  };

  /* ==================================================================
     32) resumenTabla — el cuadro resumen calculador
     ================================================================== */
  R.resumenTabla = function (n) {
    shell(n,
      'Summary calculator table',
      'The complete table of the theme, calculated with your values. Change $n$ and $m$ and see how the quantities are rearranged. ' +
      'The highlighted row is the type you have chosen in the drop-down. ' +
      'Use it to review before the exam: each row carries the formula, value and the question that identifies it.',
      [
        { id: 'nn', label: 'n', type: 'number', min: 0, max: 60, value: 6 },
        { id: 'mm', label: 'm', type: 'number', min: 0, max: 30, value: 3 },
        { id: 'sel', label: 'Highlight', type: 'select', value: 'C', options: [
          { value: 'V',  label: 'Variations without repetition' },
          { value: 'VR', label: 'Variations with repetition' },
          { value: 'P',  label: 'Permutations' },
          { value: 'C',  label: 'Combinations' },
          { value: 'CR', label: 'Combinations with repetition' },
          { value: 'PC', label: 'Circular permutations' }
        ] }
      ],
      function (v) {
        var nn = entero(v.nn, 0, 60, 'n'), mm = entero(v.mm, 0, 30, 'm');
        var sel = v.sel;

        function seguro(f) { try { return bigTxt(f()); } catch (e) { return '<span style="color:#b71c1c">not applicable</span>'; } }

        var filas = [
          { k: 'V',  nom: 'Variations without repetition', sim: 'V_{n,m}',
            f: 'V_{n,m}=\\dfrac{n!}{(n-m)!}', pre: 'It matters the order, it does not repeat, not all enter',
            val: function () { return S.V(nn, mm); } },
          { k: 'VR', nom: 'Variations with repetition', sim: 'VR_{n,m}',
            f: 'VR_{n,m}=n^{m}', pre: 'Order matters and repetition is allowed. Allows m > n',
            val: function () { return S.VR(nn, mm); } },
          { k: 'P',  nom: 'Permutations', sim: 'P_{n}',
            f: 'P_{n}=n!', pre: 'They are all used and only the order changes',
            val: function () { return S.fact(nn); } },
          { k: 'PC', nom: 'Circular permutations', sim: 'PC_{n}',
            f: 'PC_{n}=(n-1)!', pre: 'All in circle, no reference position',
            val: function () { return S.PC(nn); } },
          { k: 'C',  nom: 'Combinations', sim: 'C_{n,m}',
            f: 'C_{n,m}=\\dfrac{n!}{m!\\,(n-m)!}', pre: 'Order does not matter and there is no repetition',
            val: function () { return S.C(nn, mm); } },
          { k: 'CR', nom: 'Combinations with repetition', sim: 'CR_{n,m}',
            f: 'CR_{n,m}=\\dbinom{n+m-1}{m}', pre: 'Order does not matter and repetition is allowed',
            val: function () { return S.CR(nn, mm); } }
        ];

        var h = '<table class="ap-tbl ap-cmb"><thead><tr>' +
          '<th style="text-align:left">Type</th><th>Symbol</th><th>Formula</th>' +
          '<th>How it is recognized</th><th>Value with n = ' + nn + ', m = ' + mm + '</th></tr></thead><tbody>';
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
          rel = '<div class="mx-info"><b>Relationships you should have at hand.</b>' +
            KD('P_{n} = V_{n,n} \\qquad C_{n,m} = \\dfrac{V_{n,m}}{P_{m}} \\qquad V_{n,m} = C_{n,m}\\cdot P_{m}') +
            'Checked with your values: ' +
            K('V_{' + nn + ',' + mm + '} = ' + bigTex(S.V(nn, mm)) + ' = ' + bigTex(S.C(nn, mm)) + ' \\cdot ' + bigTex(S.fact(mm))) +
            '</div>';
        }

        return h + rel +
          '<div class="mx-info"><b>Order of magnitude.</b> For the same $n$ and $m$ (with $m \\le n$) it is always true that ' +
          K('C_{n,m} \\le V_{n,m} \\le VR_{n,m}') + '. ' +
          'If your result does not respect that order, you have confused the formula. It\'s a five-second test that saves exams.</div>';
      });
  };

  /* ==================================================================
     33) errores — el detector de errores frecuentes
     ================================================================== */
  var ERRORES = [
    { t: 'A student calculates $C_{8,3}$ as follows: $\\dfrac{8!}{5!} = 336$.',
      mal: 'The $m! = 3!$ in the denominator is missing. What has been calculated is $V_{8,3}$, not $C_{8,3}$.',
      bien: 'C_{8,3} = \\dfrac{8!}{3!\\,5!} = \\dfrac{336}{3!} = 56',
      leccion: 'In combinations the denominator has TWO factorials: $m!$ and $(n-m)!$.' },
    { t: 'To place 5 people on a 5-seater bench, a student writes $V_{5,5}$ and gets stuck because it comes out $\\dfrac{5!}{0!}$ and thinks it can’t.',
      mal: 'The student thinks $0!$ is undefined or equal to 0, which would give a division by zero.',
      bien: 'V_{5,5} = \\dfrac{5!}{0!} = \\dfrac{120}{1} = 120 = P_5',
      leccion: 'By convention $0! = 1$. Without it, the formula of variations would fail just in the case of permutations.' },
    { t: '4-digit numbers with the digits 1, 2 and 3 are requested. A student answers $V_{3,4}$.',
      mal: 'Without repetition we need $m \\le n$, and here $m = 4 > 3 = n$. With only 3 different digits you cannot form a 4-digit number without repeating.',
      bien: 'VR_{3,4} = 3^{4} = 81',
      leccion: 'Only variations WITH repetition support $m > n$. If you get $m>n$ in any other formula, you have chosen the wrong type.' },
    { t: 'Out of 7 friends you have to choose 3 for a team. A student responds $V_{7,3} = 210$.',
      mal: 'The student has used variations, that is, counted as different the same three friends named in another order. A team does not change because of that.',
      bien: 'C_{7,3} = \\dfrac{210}{3!} = 35',
      leccion: 'The decisive question: if I change the order, is it another case? If the answer is no, they are combinations.' },
    { t: 'The menu has 4 first courses and 5 second courses. How many menus with a first and a second course are there? A student answers $4 + 5 = 9$.',
      mal: 'The student has added, but both choices are made, one after the other. The key word is “and”, not “or”.',
      bien: '4 \\cdot 5 = 20',
      leccion: 'Linked stages (and) → multiply. Exclusive cases (or) → add.' },
    { t: 'To calculate $\\dfrac{72!}{66!}$, a student tries to compute $72!$ with the calculator and gets an error.',
      mal: 'The student tried to expand huge factorials instead of simplifying them. $72!$ has 104 digits.',
      bien: '\\dfrac{72!}{66!} = 72 \\cdot 71 \\cdot 70 \\cdot 69 \\cdot 68 \\cdot 67 = 112\\,492\\,013\\,760',
      leccion: 'In a quotient of factorials, ALWAYS cancel before calculating. Never expand the whole factorial.' },
    { t: 'How many 4-digit codes contain at least one 7? A student answers $4 \\cdot 10^{3} = 4\\,000$.',
      mal: 'The student chose the position of the 7 and filled in the rest freely, but this way codes with two or more sevens are counted several times.',
      bien: '10^{4} - 9^{4} = 10\\,000 - 6\\,561 = 3\\,439',
      leccion: 'With “at least one”, use the complement: the total minus the cases with none.' },
    { t: 'In how many ways can 6 people sit around a round table? A student answers $6! = 720$.',
      mal: 'At a round table there is no first chair: the 6 rotations of the same arrangement are the same.',
      bien: 'PC_{6} = (6-1)! = 5! = 120',
      leccion: 'Always ask yourself whether there is a reference position. If there is not, divide by the number of rotations.' },
    { t: 'The number of ordinations of the letters of CASA is requested. A student responds $4! = 24$.',
      mal: 'He has treated the two A\'s as if they were distinguishable. Swapping them does not produce a new word.',
      bien: 'P_{4}^{2} = \\dfrac{4!}{2!} = \\dfrac{24}{2} = 12',
      leccion: 'If there are identical elements, divide by the factorial of each repeated group.' },
    { t: 'In a probability problem, a student applies Laplace\'s rule to a loaded roulette wheel where red comes up more often than black.',
      mal: 'Laplace\'s rule requires all cases to be EQUALLY LIKELY. If the wheel is loaded, they are not.',
      bien: 'P(A) = \\dfrac{\\text{favourable cases}}{\\text{possible cases}} \\quad \\text{only if all are equally likely}',
      leccion: 'Combinatorics counts cases; turning that count into probability requires checking equiprobability first.' }
  ];

  R.errores = function (n) {
    var idx = 0, visto = false;
    n.classList.add('applet');

    function pinta() {
      var c = ERRORES[idx];
      n.innerHTML =
        '<h4 class="mx-title">Applet · Common Error Detector</h4>' +
        '<div class="mx-instr">Here are the ' + ERRORES.length + ' most common mistakes in combinatorics exams. ' +
        'Read the case, <b>try to spot the mistake yourself before pressing</b> and then compare with the explanation. ' +
        'Recognizing someone else’s mistake is the best way not to make it.</div>' +
        '<div class="ap-kvs"><span class="ap-kv">Case <b>' + (idx + 1) + '</b> of <b>' + ERRORES.length + '</b></span></div>' +
        '<div class="ap-enun">' + S.texifica(c.t) + '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="ver">' + (visto ? 'Hide the explanation' : 'Show where it fails') + '</button>' +
          '<button type="button" class="ap-chip" data-a="sig">Next case</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';

      var out = n.querySelector('.mx-out');
      if (visto) {
        out.innerHTML = S.texifica(
          '<div class="ap-ko">Where it fails:</div><div class="mx-info">' + c.mal + '</div>' +
          '<div class="ap-ok">The correct way:</div><div class="mx-info">' + KD(c.bien) + '</div>' +
          '<div class="mx-info"><b>The lesson:</b> ' + c.leccion + '</div>');
      } else {
        out.innerHTML = '<div class="mx-info">Think about it for a few seconds before looking at the answer.</div>';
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
    { e: 'In how many ways can the podium (gold, silver and bronze) be filled in a race with eight athletes?',
      r: function () { return S.V(8, 3); }, f: 'V_{8,3}=\\dfrac{8!}{5!}=8\\cdot 7\\cdot 6', p: 'Order matters and there is no repetition.' },
    { e: 'In a class of 22 students a class rep, deputy rep and treasurer are elected. How many different outcomes are there?',
      r: function () { return S.V(22, 3); }, f: 'V_{22,3}=22\\cdot 21\\cdot 20', p: 'Three different posts: order matters.' },
    { e: 'With the letters of the word CALOR, how many 3-letter codes with different letters can be formed?',
      r: function () { return S.V(5, 3); }, f: 'V_{5,3}=5\\cdot 4\\cdot 3', p: 'CAL and LAC are different codes.' },
    { e: 'How many 2-digit numbers can be formed with the digits 1, 2 and 3, repetition allowed?',
      r: function () { return S.VR(3, 2); }, f: 'VR_{3,2}=3^{2}', p: '22 is valid, and 12 is not the same as 21.' },
    { e: 'How many ways are there to fill in a 14-match pool ticket with the signs 1, X and 2?',
      r: function () { return S.VR(3, 14); }, f: 'VR_{3,14}=3^{14}', p: 'Fourteen positions, three signs, with repetition.' },
    { e: 'A safe has a keypad from 0 to 9 and a 4-digit code. How many codes are there?',
      r: function () { return S.VR(10, 4); }, f: 'VR_{10,4}=10^{4}', p: 'Digits can be repeated.' },
    { e: 'How many 4-digit codes contain at least a 7?',
      r: function () { return S.VR(10, 4) - S.VR(9, 4); }, f: '10^{4}-9^{4}=10\\,000-6\\,561', p: 'Complement: the total minus those with no 7.' },
    { e: 'How many ways can 5 people sit on a 5-seater bench?',
      r: function () { return S.fact(5); }, f: 'P_{5}=5!', p: 'They are all used and only the order changes.' },
    { e: 'How many ways can you order 7 different pots in a row?',
      r: function () { return S.fact(7); }, f: 'P_{7}=7!', p: 'Ordinary permutation.' },
    { e: 'How many ways can 5 people sit around a round table?',
      r: function () { return S.PC(5); }, f: 'PC_{5}=(5-1)!=4!', p: 'There is no reference chair: we divide by 5.' },
    { e: 'How many different orders of CASA letters are there?',
      r: function () { return S.PR([2, 1, 1]); }, f: 'P_{4}^{2}=\\dfrac{4!}{2!}', p: 'Both A\'s are indistinguishable.' },
    { e: 'How many different words, with or without meaning, can be formed with the letters of MATHEMATICS?',
      r: function () { return S.PR([2, 2, 2, 1, 1, 1, 1, 1]); }, f: 'P_{11}^{2,2,2}=\\dfrac{11!}{2!\\,2!\\,2!}', p: 'Two M, two A and two T.' },
    { e: '5 identical coins are tossed and 3 heads and 2 tails come out. In how many ways can this happen?',
      r: function () { return S.PR([3, 2]); }, f: 'P_{5}^{3,2}=\\dfrac{5!}{3!\\,2!}', p: 'Permutation with repetition, or C(5,3): it is the same.' },
    { e: 'With the letters of MIQUEL, how many groups of 4 different letters can be chosen, regardless of order?',
      r: function () { return S.C(6, 4); }, f: 'C_{6,4}=\\dbinom{6}{4}', p: 'Group without order.' },
    { e: 'In the Primitiva Lottery 6 numbers are chosen from 1 to 49. How many different bets are there?',
      r: function () { return S.C(49, 6); }, f: 'C_{49,6}=\\dbinom{49}{6}', p: 'The ticket does not change with the order.' },
    { e: 'From 7 friends you have to choose 3 to take a picture. How many different groups are there?',
      r: function () { return S.C(7, 3); }, f: 'C_{7,3}=\\dbinom{7}{3}', p: 'No order and no repetition.' },
    { e: 'In a group of 6 people all greet each other once. How many handshakes are there?',
      r: function () { return S.C(6, 2); }, f: 'C_{6,2}=\\dfrac{6\\cdot 5}{2}', p: 'A handshake involves two people, without order.' },
    { e: 'With 8 points of the plane, without three aligned, how many different triangles can be formed?',
      r: function () { return S.C(8, 3); }, f: 'C_{8,3}=\\dbinom{8}{3}', p: 'A triangle is 3 vertices without order.' },
    { e: 'From 6 different plants, how many bouquets of 3 plants can be made?',
      r: function () { return S.C(6, 3); }, f: 'C_{6,3}=\\dbinom{6}{3}', p: 'A bouquet is a set.' },
    { e: 'In a league of 12 teams everyone plays everyone once. How many matches are there?',
      r: function () { return S.C(12, 2); }, f: 'C_{12,2}=\\dfrac{12\\cdot 11}{2}', p: 'Each match is played by two teams, without order.' },
    { e: 'How many flags of 3 different colored stripes can be made with 7 colors, if the order of stripes matters?',
      r: function () { return S.V(7, 3); }, f: 'V_{7,3}=7\\cdot 6\\cdot 5', p: 'The order of the stripes changes the flag.' },
    { e: 'How many numbers of 3 different digits can be formed with the digits from 1 to 9?',
      r: function () { return S.V(9, 3); }, f: 'V_{9,3}=9\\cdot 8\\cdot 7', p: 'Different digits and order matters.' },
    { e: 'What is the sum of all the numbers in row 6 of Pascal\'s triangle?',
      r: function () { return 64n; }, f: '\\sum_{m=0}^{6}\\dbinom{6}{m}=2^{6}', p: 'Count all subsets of 6 elements.' },
    { e: 'A convex polygon has 10 vertices. How many diagonals does it have?',
      r: function () { return S.C(10, 2) - 10n; }, f: '\\dbinom{10}{2}-10=45-10', p: 'All segments except the 10 sides.' }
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
        '<h4 class="mx-title">Applet · Problem Trainer</h4>' +
        '<div class="mx-instr">' + BANCO.length + ' problems, in random order. ' +
        'Type <b>only the number</b> of your result (no dots or spaces) and tap Check. ' +
        'Well-written examples: <code>336</code>, <code>13983816</code>. ' +
        'If you get it wrong, you will see the correct formula and the clue you missed.</div>' +
        '<div class="ap-kvs">' +
          '<span class="ap-kv">Hits: <b>' + aciertos + '</b> of <b>' + intentos + '</b></span>' +
          '<span class="ap-kv">Problem <b>' + (pos + 1) + '</b> of <b>' + BANCO.length + '</b></span>' +
        '</div>' +
        '<div class="ap-enun">' + esc(c.e) + '</div>' +
        '<div class="mx-inputs">' +
          '<label class="mx-field"><span>Your answer (only the number)</span>' +
            '<input class="mx-in" type="text" inputmode="numeric" id="entResp" value="' + esc(ultima) + '"></label>' +
        '</div>' +
        '<div class="ap-btns">' +
          '<button type="button" class="ap-chip" data-a="comp">Check</button>' +
          '<button type="button" class="ap-chip" data-a="pista">Show hint</button>' +
          '<button type="button" class="ap-chip" data-a="sig">Next problem</button>' +
        '</div>' +
        '<div class="mx-out ap-out"></div>';

      var out = n.querySelector('.mx-out');
      var inp = n.querySelector('#entResp');
      out.innerHTML = '<div class="mx-info">Calculate the result and write it down above.</div>';

      n.querySelector('[data-a="comp"]').addEventListener('click', function () {
        var raw = String(inp.value).replace(/[\s.\u2009,]/g, '');
        if (!/^\d+$/.test(raw)) {
          out.innerHTML = '<div class="mx-bad ap-err">Type digits only, without dots or commas. For example: 336</div>';
          return;
        }
        var correcto = c.r();
        var ok = BigInt(raw) === correcto;
        if (!resuelto) { intentos++; if (ok) aciertos++; resuelto = true; }
        ultima = raw;
        out.innerHTML = S.texifica(
          '<div class="' + (ok ? 'ap-ok' : 'ap-ko') + '">' + (ok ? 'Correct.' : 'That\'s not right.') + '</div>' +
          '<div class="mx-info">' + KD(c.f + ' = ' + bigTex(correcto)) + '</div>' +
          '<div class="mx-info"><b>The key:</b> ' + c.p + '</div>' +
          (ok ? '' : '<div class="mx-info">Your answer was ' + bigTxt(BigInt(raw)) +
                     ' and the correct one is ' + bigTxt(correcto) + '. Check what formula you have applied.</div>'));
        S.tex(out);
        /* actualiza el marcador sin perder la salida */
        var kv = n.querySelector('.ap-kvs');
        if (kv) kv.innerHTML =
          '<span class="ap-kv">Hits: <b>' + aciertos + '</b> of <b>' + intentos + '</b></span>' +
          '<span class="ap-kv">Problem <b>' + (pos + 1) + '</b> of <b>' + BANCO.length + '</b></span>';
      });

      n.querySelector('[data-a="pista"]').addEventListener('click', function () {
        out.innerHTML = '<div class="mx-info"><b>Hint:</b> ' + c.p + '</div>';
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
