/* =====================================================================
   re-applets-a.js · Tema 1 «Números reales» · 1.º Bachillerato CCSS
   Ruta: 1-BatxMatesCCSS/numeros-reales/assets/re-applets-a.js

   MÓDULO A · apartados 1 a 4:
     1 Números racionales      clasifica, fracDecimal, generatriz, densidad
     2 Números irracionales    irracionales, raizDos, aureo
     3 Reales y recta real     rectaZoom, valorAbsoluto, raicesPitagoras
     4 Intervalos y entornos   intervalos, operaIntervalos, entornos

   Depende del núcleo window.RE (assets/re-applets.js). Sin librerías
   externas, sin OJS, sin CDN: solo JS de navegador.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.RE;
  if (!S) { console.error('[reals] re-applets.js no carregat'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, nc = S.nc, kf = S.kf, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales compartidas por los applets del módulo
     ================================================================== */

  /* Detecta si una tira de cifras decimales acaba con un bloque
     repetido al menos tres veces: así distinguimos 0,464646… (que es
     racional) de 0,1010010001… (que no lo es).                        */
  function bloqueRepetido(dec) {
    for (var L = 1; L <= 6; L++) {
      if (dec.length < 3 * L) break;
      var b1 = dec.slice(dec.length - L);
      var b2 = dec.slice(dec.length - 2 * L, dec.length - L);
      var b3 = dec.slice(dec.length - 3 * L, dec.length - 2 * L);
      if (b1 === b2 && b2 === b3) return b1;
    }
    return null;
  }

  /* Pinta una expresión decimal cifra a cifra, marcando el
     anteperiodo y el periodo con las clases del CSS del tema. */
  function cifrasHTML(signo, ent, antip, per, repes) {
    repes = repes || 3;
    var h = '<div class="ap-cifras">';
    h += '<span class="ap-cif">' + (signo < 0 ? '-' : '') + ent + '</span>';
    h += '<span class="ap-cif-sep">,</span>';
    var i;
    for (i = 0; i < antip.length; i++) {
      h += '<span class="ap-cif ap-cif-ante">' + antip.charAt(i) + '</span>';
    }
    if (per) {
      for (var r = 0; r < repes; r++) {
        for (i = 0; i < per.length; i++) {
          h += '<span class="ap-cif ap-cif-per">' + per.charAt(i) + '</span>';
        }
      }
      h += '<span class="ap-cif ap-cif-mudo">…</span>';
    }
    return h + '</div>';
  }

  /* Conjunto numérico mínimo al que pertenece un número escrito por el
     alumno. Devuelve { tex, val, conj, razon, dec }.
     Formatos admitidos: -7 · 24/36 · 0,25 · 1,272727… · 0,1010010001…
     pi · e · phi · sqrt2 · raiz(3)                                    */
  function analiza(t) {
    var bruto = String(t).trim();
    var s = bruto.toLowerCase().replace(/\s/g, '');
    if (!s) throw Error('Hi ha un nombre buit a la llista.');

    /* ¿acaba en puntos suspensivos? */
    var susp = /(\.\.\.|…)$/.test(s);
    if (susp) s = s.replace(/(\.\.\.|…)$/, '');

    var m;

    /* entero */
    if (/^[+-]?\d+$/.test(s)) {
      var z = Number(s);
      return {
        tex: String(z), val: z,
        conj: z >= 0 ? 'N' : 'Z',
        razon: z >= 0 ? 'És un enter positiu o zero, així que ja està en $\\mathbb{N}$.'
          : 'És un enter negatiu: pertany a $\\mathbb{Z}$ però no a $\\mathbb{N}$.'
      };
    }

    /* fracción de enteros */
    if ((m = s.match(/^([+-]?\d+)\/(\d+)$/))) {
      if (Number(m[2]) === 0) throw Error('El denominador de «' + bruto + '» és 0 i això no defineix cap nombre.');
      var f = new S.Frac(Number(m[1]), Number(m[2]));
      var d = S.decimalDeFraccion(Number(m[1]), Number(m[2]));
      if (f.esEntero()) {
        return {
          tex: '\\dfrac{' + m[1] + '}{' + m[2] + '} = ' + f.txt(), val: f.val(),
          conj: f.val() >= 0 ? 'N' : 'Z',
          razon: 'La fracció se simplifica a un enter, i tot enter és un racional molt particular.'
        };
      }
      return {
        tex: f.tex(), val: f.val(), dec: d,
        conj: 'Q',
        razon: 'És un quocient d\'enters amb denominador diferent de 1: la seva expressió decimal és ' +
          (d.tipo === 'exacto' ? 'exacta' : 'periòdica') + '.'
      };
    }

    /* decimal escrito con coma o punto */
    if ((m = s.match(/^([+-]?)(\d+)[.,](\d+)$/))) {
      var sg = m[1] === '-' ? -1 : 1, ente = m[2], deci = m[3];
      if (susp) {
        var blo = bloqueRepetido(deci);
        if (blo) {
          return {
            tex: (sg < 0 ? '-' : '') + ente + '{,}' + deci.slice(0, deci.length - 3 * blo.length) +
              '\\overline{' + blo + '}', val: sg * Number(ente + '.' + deci),
            conj: 'Q',
            razon: 'Les xifres decimals es repeteixen amb període $' + blo + '$, i tot decimal periòdic es pot escriure com a fracció.'
          };
        }
        return {
          tex: (sg < 0 ? '-' : '') + ente + '{,}' + deci + '\\ldots', val: sg * Number(ente + '.' + deci),
          conj: 'I',
          razon: 'Té infinites xifres decimals que no formen cap període, així que no pot escriure\'s com a fracció.'
        };
      }
      var frx = new S.Frac(Number((sg < 0 ? '-' : '') + ente + deci), Math.pow(10, deci.length));
      return {
        tex: (sg < 0 ? '-' : '') + ente + '{,}' + deci, val: sg * Number(ente + '.' + deci),
        conj: 'Q',
        razon: 'Decimal exacte: equival a la fracció $' + frx.tex(true) + '$.'
      };
    }

    /* raíces cuadradas */
    if ((m = s.match(/^([+-]?)(?:sqrt|raiz|raíz|arrel|root|r)\(?(\d+)\)?$/))) {
      var n = Number(m[2]), neg = m[1] === '-' ? -1 : 1;
      var texr = (neg < 0 ? '-' : '') + '\\sqrt{' + n + '}';
      if (S.esCuadradoPerfecto(n)) {
        var raiz = neg * Math.round(Math.sqrt(n));
        return {
          tex: texr + ' = ' + raiz, val: raiz,
          conj: raiz >= 0 ? 'N' : 'Z',
          razon: 'Compte: $' + n + '$ és un quadrat perfecte, així que l\'arrel és exacta i el nombre és enter.'
        };
      }
      return {
        tex: texr, val: neg * Math.sqrt(n),
        conj: 'I',
        razon: 'Com que $' + n + '$ no és un quadrat perfecte, $\\sqrt{' + n + '}$ és irracional.'
      };
    }

    /* constantes célebres */
    if (s === 'pi' || s === 'π') {
      return { tex: '\\pi', val: Math.PI, conj: 'I', razon: 'És irracional (i a més transcendent): no és arrel de cap equació polinòmica de coeficients enters.' };
    }
    if (s === 'e') {
      return { tex: 'e', val: Math.E, conj: 'I', razon: 'És irracional i transcendent; és la base dels logaritmes neperians.' };
    }
    if (s === 'phi' || s === 'φ' || s === 'aureo' || s === 'auri') {
      return { tex: '\\varphi', val: (1 + Math.sqrt(5)) / 2, conj: 'I', razon: 'El nombre d’or val $\\dfrac{1+\\sqrt{5}}{2}$: és irracional perquè $\\sqrt{5}$ ho és, tot i que és un nombre algebraic (és arrel de $x^2-x-1=0$).' };
    }

    throw Error('No entenc «' + bruto + '». Escriu enters (-7), fraccions amb barra (24/36), ' +
      'decimals amb coma (0,25), decimals amb punts suspensius (1,272727… o 0,1010010001…) ' +
      'o les paraules pi, e, phi, sqrt2, arrel(3).');
  }

  var NOMBRE = { N: 'naturals', Z: 'enters', Q: 'racionals', I: 'irracionals' };
  var SIMB = { N: '\\mathbb{N}', Z: '\\mathbb{Z}', Q: '\\mathbb{Q}', I: '\\mathbb{I}' };

  /* ==================================================================
     APARTADO 1 · NÚMEROS RACIONALES
     ================================================================== */

  /* ---------------- 1.1 clasifica ---------------------------------- */
  R.clasifica = function (node) {
    S.shell(node, 'Classifica els nombres reals',
      'Escriu diversos nombres separats per espais i l\'applet diu a quin conjunt pertany cadascun. ' +
      'Formats admesos: enters <code>-7</code>, fraccions amb barra <code>24/36</code>, decimals amb coma <code>0,25</code>, ' +
      'decimals amb punts suspensius <code>1,272727…</code> o <code>0,1010010001...</code> i les paraules <code>pi</code>, <code>e</code>, <code>phi</code>, <code>sqrt2</code>, <code>arrel(3)</code>. ' +
      'Exemple d\'entrada: <code>-7 24/36 0,25 sqrt2 pi</code>.',
      [{ id: 'lista', label: 'Nombres', type: 'text', value: '-7 24/36 0,25 sqrt2 pi', ancho: '340px' },
      {
        type: 'presets', list: [
          { label: '5 0/4 arrel(9) 1,5', apply: function (c) { c.lista.value = '5 0/4 arrel(9) 1,5'; } },
          { label: '1,272727… i 0,1010010001…', apply: function (c) { c.lista.value = '1,272727… 0,1010010001...'; } },
          { label: 'pi e phi', apply: function (c) { c.lista.value = 'pi e phi'; } },
          { label: 'arrels', apply: function (c) { c.lista.value = 'sqrt2 arrel(3) arrel(16) arrel(50)'; } }
        ]
      }],
      function (v) {
        var partes = String(v.lista).trim().split(/[\s;]+|,(?=\s|$)/).filter(Boolean);
        if (!partes.length) throw Error('Escriu com a mínim un nombre. Exemple: -7 24/36 0,25 sqrt2 pi');
        if (partes.length > 8) throw Error('Com a màxim 8 nombres, perquè la taula i la figura es llegeixin bé.');

        var filas = [], puntos = [], cuenta = { N: 0, Z: 0, Q: 0, I: 0 };
        partes.forEach(function (t) {
          var a = analiza(t);
          cuenta[a.conj]++;
          var cadena = a.conj === 'N' ? '\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}'
            : a.conj === 'Z' ? '\\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}'
              : a.conj === 'Q' ? '\\mathbb{Q} \\subset \\mathbb{R}' : '\\mathbb{I} \\subset \\mathbb{R}';
          filas.push([
            K(a.tex),
            '<span class="ap-conj"><span class="ap-num-chip n-' + a.conj + '">' + SIMB[a.conj].replace('\\mathbb{', '').replace('}', '') + '</span></span> ' + NOMBRE[a.conj],
            K(cadena),
            nc(a.val, 6),
            a.razon
          ]);
          if (Number.isFinite(a.val) && Math.abs(a.val) < 50) puntos.push({ x: a.val, tex: a.tex, col: a.conj === 'I' ? COL.morado : COL.azul });
        });

        var vals = puntos.map(function (p) { return p.x; });
        var fig = '';
        if (vals.length) {
          var lo = Math.min.apply(null, vals), hi = Math.max.apply(null, vals);
          if (hi - lo < 1) { lo -= 1; hi += 1; }
          var marg = (hi - lo) * 0.15;
          fig = S.rectaReal({
            min: lo - marg, max: hi + marg, W: 1000, H: 250, paso: (hi - lo + 2 * marg) / 10, dec: 2,
            puntos: puntos, titulo: 'Tots ells són nombres reals: ocupen un punt de la recta',
            cap: 'Els racionals apareixen en blau i els irracionals en lila, però a la recta real no hi ha cap diferència visible entre ells: entre tots dos omplen la recta sense deixar forats.'
          });
        }

        return S.tabla(['Nombre', 'Conjunt mínim', 'Cadena d\'inclusions', 'Valor aproximat', 'Per què'], filas) +
          S.kvs(['Naturals: <b>' + cuenta.N + '</b>', 'Enters no naturals: <b>' + cuenta.Z + '</b>',
            'Racionals no enters: <b>' + cuenta.Q + '</b>', 'Irracionals: <b>' + cuenta.I + '</b>']) +
          fig +
          '<div class="mx-info">Recorda la cadena $\\mathbb{N} \\subset \\mathbb{Z} \\subset \\mathbb{Q} \\subset \\mathbb{R}$ i que $\\mathbb{I} = \\mathbb{R} - \\mathbb{Q}$. ' +
          'Un nombre irracional mai no és racional, però sí que és real.</div>';
      });
  };

  /* ---------------- 1.2 fracDecimal ------------------------------- */
  R.fracDecimal = function (node) {
    S.shell(node, 'De fracció a decimal',
      'Escriu el numerador i el denominador i l\'applet fa la divisió entera pas a pas, detecta el període i classifica l\'expressió decimal. ' +
      'Format d\'entrada: dos nombres enters, un a cada casella. Exemple: numerador <code>7</code> i denominador <code>12</code> donen $0{,}58\\overline{3}$.',
      [{ id: 'a', label: 'Numerador', type: 'number', value: 7, min: -9999, max: 9999 },
      { id: 'b', label: 'Denominador', type: 'number', value: 12, min: 1, max: 9999 },
      { id: 'ver', label: 'Mostra la divisió llarga', type: 'check', value: true },
      {
        type: 'presets', list: [
          { label: '3/8 exacte', title: 'Denominador amb només factors 2', apply: function (c) { c.a.value = 3; c.b.value = 8; } },
          { label: '1/7 periòdic pur', apply: function (c) { c.a.value = 1; c.b.value = 7; } },
          { label: '7/12 periòdic mixt', apply: function (c) { c.a.value = 7; c.b.value = 12; } },
          { label: '1/11', apply: function (c) { c.a.value = 1; c.b.value = 11; } },
          { label: '11/400', apply: function (c) { c.a.value = 11; c.b.value = 400; } },
          { label: '1/47', title: 'Període molt llarg', apply: function (c) { c.a.value = 1; c.b.value = 47; } }
        ]
      }],
      function (v) {
        var a = S.entero(v.a, -99999, 99999, 'El numerador');
        var b = S.entero(v.b, 1, 99999, 'El denominador');
        var f = new S.Frac(a, b);                      /* representante canónico */
        var num = Number(f.n), den = Number(f.d);
        var d = S.decimalDeFraccion(a, b, 60);

        /* Criterio de clasificación: se mira el denominador YA simplificado */
        var fac = S.factoriza(den);
        var soloDosCinco = fac.every(function (p) { return p[0] === 2 || p[0] === 5; });
        var otros = fac.filter(function (p) { return p[0] !== 2 && p[0] !== 5; })
          .map(function (p) { return p[0]; });

        var etiqueta = d.tipo === 'entero' ? 'nombre enter'
          : d.tipo === 'exacto' ? 'decimal exacte'
            : d.tipo === 'puro' ? 'decimal periòdic pur'
              : d.tipo === 'mixto' ? 'decimal periòdic mixt' : 'decimal amb moltíssimes xifres';
        var clase = d.tipo === 'exacto' || d.tipo === 'entero' ? 'si' : 'info';

        var h = S.resultado(K(S.decimalTex(d)), 'expressió decimal de $' + f.tex(true) + '$');
        h += S.kvs([
          'Representant canònic: $' + f.tex(true) + '$',
          'Tipus: ' + S.badge(etiqueta, clase),
          'Anteperiodo: <b>' + (d.antip || '—') + '</b>',
          'Període: <b>' + (d.per || '—') + '</b>',
          'Longitud del període: <b>' + (d.per ? d.per.length : 0) + '</b>'
        ]);
        h += cifrasHTML(d.signo, d.ent, d.antip, d.per, d.per ? Math.max(2, Math.ceil(6 / d.per.length)) : 0);

        h += S.paso(1, 'Se simplifica la fracció fins al <b>representant canònic</b>: $\\dfrac{' + a + '}{' + b +
          '} = ' + f.tex(true) + '$. El tipus de decimal depèn només d\'aquest denominador irreductible.', 'ap-paso-clave');
        h += S.paso(2, 'Es factoritza el denominador: $' + den + ' = ' + (fac.length ? S.factorizaTex(den) : '1') + '$.');
        h += S.paso(3, soloDosCinco
          ? 'Només apareixen els factors $2$ i $5$, els mateixos que formen $10$. Per això la divisió acaba: l\'expressió decimal és <b>exacta</b>.'
          : 'Apareix el factor primer ' + otros.join(' i ') + ', que no divideix cap potència de $10$. Per això la divisió mai no acaba: l\'expressió decimal és <b>periòdica</b>.',
          'ap-paso-clave');
        if (d.per) {
          var expr = '$' + S.decimalTex(d) + '$.';
          if (d.per.length > 12) expr = '<span class="re-largo">' + expr + '</span>';
          h += S.paso(4, d.tipo === 'puro'
            ? 'El període comença just darrere de la coma, així que és <b>periòdic pur</b>: ' + expr
            : 'Davant del període queden les xifres $' + d.antip + '$ (l\'<b>anteperíode</b>), així que és <b>periòdic mixt</b>: ' + expr);
          h += S.paso(5, 'El període té com a màxim $' + (den - 1) + '$ xifres: els residus possibles en dividir entre $' + den +
            '$ són $1, 2, \\ldots, ' + (den - 1) + '$, i quan es repeteix un residu es repeteix tot el bloc de xifres.');
        }

        if (v.ver && d.pasos.length) {
          var filas = d.pasos.slice(0, 14).map(function (p, i) {
            return { celdas: [String(i + 1), K(String(p.resto)), K(p.resto + ' \\cdot 10 = ' + p.num), K(String(p.cifra)), K(String(p.nuevo))] };
          });
          h += '<div class="mx-info">Divisió llarga: en cada fila s\'afegeix un zero al residu, es divideix entre ' + den +
            ' i el residu nou passa a la fila següent. Quan un residu es repeteix, es repeteix el període.</div>';
          h += S.tabla(['Pas', 'Residu', 'Es baixa un zero', 'Xifra decimal', 'Residu nou'], filas);
          if (d.pasos.length > 14) h += '<div class="mx-info">Es mostren les 14 primeres files de ' + d.pasos.length + '.</div>';
        }
        return h;
      });
  };

  /* ---------------- 1.3 generatriz -------------------------------- */
  R.generatriz = function (node) {
    S.shell(node, 'Fracció generatriu',
      'Descompó l\'expressió decimal en tres trossos i l\'applet reconstrueix la fracció amb la regla general. ' +
      'Format d\'entrada: la <b>part entera</b> és un nombre; l\'<b>anteperíode</b> i el <b>període</b> són tires de xifres (deixa-les buides si no n\'hi ha). ' +
      'Exemple: per a $2{,}58\\overline{3}$ escriu part entera <code>2</code>, anteperíode <code>58</code> i període <code>3</code>.',
      [{ id: 'sg', label: 'Signe', type: 'select', value: '1', options: [{ value: '1', label: '+' }, { value: '-1', label: '−' }] },
      { id: 'ent', label: 'Part entera', type: 'number', value: 2, min: 0, max: 99999 },
      { id: 'ant', label: 'Anteperíode', type: 'text', value: '58', place: 'xifres o buit', ancho: '130px' },
      { id: 'per', label: 'Període', type: 'text', value: '3', place: 'xifres o buit', ancho: '130px' },
      {
        type: 'presets', list: [
          { label: '0,4747…', apply: function (c) { c.sg.value = '1'; c.ent.value = 0; c.ant.value = ''; c.per.value = '47'; } },
          { label: '8,35 exacte', apply: function (c) { c.sg.value = '1'; c.ent.value = 8; c.ant.value = '35'; c.per.value = ''; } },
          { label: '9,464646…', apply: function (c) { c.sg.value = '1'; c.ent.value = 9; c.ant.value = ''; c.per.value = '46'; } },
          { label: '0,999…', title: 'El resultat sorprèn', apply: function (c) { c.sg.value = '1'; c.ent.value = 0; c.ant.value = ''; c.per.value = '9'; } },
          { label: '3,267123123…', apply: function (c) { c.sg.value = '1'; c.ent.value = 3; c.ant.value = '267'; c.per.value = '123'; } },
          { label: '−1,5999…', apply: function (c) { c.sg.value = '-1'; c.ent.value = 1; c.ant.value = '5'; c.per.value = '9'; } }
        ]
      }],
      function (v) {
        var sg = Number(v.sg) < 0 ? -1 : 1;
        var ent = S.entero(v.ent, 0, 999999, 'La part entera');
        var ant = String(v.ant || '').replace(/\s/g, '');
        var per = String(v.per || '').replace(/\s/g, '');
        if (!/^\d*$/.test(ant)) throw Error('L\'anteperíode només pot contenir xifres del 0 al 9, sense coma ni signes. Exemple: 58');
        if (!/^\d*$/.test(per)) throw Error('El període només pot contenir xifres del 0 al 9, sense coma ni signes. Exemple: 3');
        if (ant.length + per.length > 9) throw Error('Usa com a màxim 9 xifres entre l\'anteperíode i el període.');

        var h, sig = sg < 0 ? '-' : '';
        var texNum = sig + ent + (ant || per ? '{,}' + ant + (per ? '\\overline{' + per + '}' : '') : '');
        h = S.resultado(K(texNum), 'expressió decimal de partida');
        h += cifrasHTML(sg, ent, ant, per, per ? 3 : 0);

        if (!per) {
          /* decimal exacto: se multiplica por la potencia de 10 justa */
          if (!ant) {
            var fe = new S.Frac(sg * ent, 1);
            return h + S.paso(1, 'No hi ha part decimal: el nombre ja és enter, $' + fe.tex(true) + '$.') +
              '<div class="mx-info">Tot enter és racional: s\'escriu amb denominador $1$.</div>';
          }
          var p10 = Math.pow(10, ant.length);
          var fx = new S.Frac(Number(sig + String(ent) + ant), p10);
          h += S.paso(1, 'Anomenem $x = ' + texNum + '$. Com que hi ha $' + ant.length + '$ xifres decimals, es multiplica per $10^{' + ant.length + '} = ' + p10 + '$:');
          h += S.paso(2, '$' + p10 + 'x = ' + sig + ent + ant + '$, d\'on $x = \\dfrac{' + sig + ent + ant + '}{' + p10 + '}$.');
          h += S.paso(3, 'Se simplifica dividint pel màxim comú divisor: ' +
            '$\\text{m.c.d.}(' + Math.abs(Number(String(ent) + ant)) + ', ' + p10 + ') = ' + S.mcd(Number(String(ent) + ant), p10) + '$.', 'ap-paso-clave');
          h += KD('x = ' + fx.tex() + (fx.esEntero() ? '' : ' = ' + kf(fx.val(), 8)));
          return h + '<div class="mx-info">Regla ràpida per als decimals exactes: en el numerador va el nombre sense la coma; en el denominador, un $1$ seguit de tants zeros com xifres decimals hi hagi.</div>';
        }

        /* periódico puro o mixto: fórmula general */
        var g = S.fraccionDeDecimal(sg, ent, ant, per);
        var nueves = '9'.repeat(per.length), ceros = '0'.repeat(ant.length);
        var k1 = ant.length + per.length, k2 = ant.length;

        h += S.paso(1, 'Anomenem $x = ' + texNum + '$ i es busca multiplicar per dues potències de $10$ que deixin <b>la mateixa cua decimal</b>.');
        h += S.paso(2, 'Multiplicant per $10^{' + k1 + '}$ el període queda just darrere de la coma: $10^{' + k1 + '}x = ' +
          sig + g.todo + '{,}\\overline{' + per + '}$.');
        h += S.paso(3, ant.length
          ? 'Multiplicant per $10^{' + k2 + '}$ es deixen fora de la part decimal només les xifres de l\'anteperíode: $10^{' + k2 + '}x = ' + sig + g.sin + '{,}\\overline{' + per + '}$.'
          : 'Multiplicant per $10^{0} = 1$ es deixa el nombre tal qual: $x = ' + sig + g.sin + '{,}\\overline{' + per + '}$.');
        h += S.paso(4, 'En restar, les infinites xifres decimals es cancel·len perquè són idèntiques:', 'ap-paso-clave');
        h += KD('(10^{' + k1 + '} - 10^{' + k2 + '})\\,x = ' + sig + g.todo + ' - ' + (sg < 0 ? '(' + sig + g.sin + ')' : g.sin) +
          ' = ' + sig + g.num);
        h += S.paso(5, 'I com que $10^{' + k1 + '} - 10^{' + k2 + '} = ' + nueves + ceros + '$, queda directament la <b>fracció generatriu</b>:');
        h += KD('x = \\dfrac{' + sig + g.todo + ' - ' + g.sin + '}{' + nueves + ceros + '} = \\dfrac{' + sig + g.num + '}{' + g.den + '} = ' + g.frac.tex());
        h += S.paso(6, 'Comprovació: en dividir de nou es recupera l\'expressió decimal de partida.');

        var comp = S.decimalDeFraccion(Number(g.frac.n), Number(g.frac.d), 40);
        /* Comprobación numérica: se reconstruye el decimal con el periodo
           repetido varias veces y se compara con el valor de la fracción. */
        var esperado = sg * (ent + Number('0.' + ant + per + per + per + per));
        var iguales = Math.abs(g.frac.val() - esperado) < 1e-5;
        h += S.resultado(K(g.frac.tex()), 'fracció generatriu irreductible') +
          S.kvs(['Tornada al decimal: $' + S.decimalTex(comp) + '$',
            'Valor: <b>' + nc(g.frac.val(), 8) + '</b>',
            iguales ? S.badge('coincideix', 'si') : S.badge('revisa les xifres', 'avi')]);
        h += '<div class="mx-info">Regla general: <b>numerador</b> = (totes les xifres fins a acabar el període) − (les xifres fins a acabar l\'anteperíode); ' +
          '<b>denominador</b> = tants $9$ com xifres té el període, seguits de tants $0$ com xifres té l\'anteperíode.</div>';
        if (per === '9' && !ant) h += '<div class="mx-info">Prova amb $0{,}\\overline{9}$: la fracció dona exactament $1$. No és un error ni una aproximació: ' +
          'les dues expressions decimals designen el mateix punt de la recta.</div>';
        return h;
      });
  };

  /* « = valor» si el decimal es exacto, « ≈ valor» si está redondeado */
  function igual(x, tex, d) {
    var exacto = Math.abs(Number(x.toFixed(d)) - x) < 1e-12 && !/sqrt|pi|varphi|^-?e(\b|\})/.test(tex);
    if (exacto && tex.replace('{,}', '.') === String(x)) return '';
    return (exacto ? ' = ' : ' \\approx ') + kf(x, d);
  }

  /* ---------------- 1.4 densidad ---------------------------------- */
  R.densidad = function (node) {
    S.shell(node, 'Densitat dels racionals',
      'Tria dos nombres i l\'applet fabrica quants nombres vulguis entre ells, primer amb el punt mitjà i després amb la mitjana aritmètica repetida. ' +
      'Format d\'entrada: a cada casella, un enter, un decimal amb coma o una fracció amb barra. També valen <code>pi</code>, <code>e</code>, <code>sqrt2</code>. ' +
      'Exemple: <code>1/3</code> i <code>2/5</code>.',
      [{ id: 'a', label: 'Primer nombre', type: 'text', value: '1/3', ancho: '150px' },
      { id: 'b', label: 'Segon nombre', type: 'text', value: '2/5', ancho: '150px' },
      { id: 'n', label: 'Quants intermedis', type: 'range', value: 4, min: 1, max: 7 },
      {
        type: 'presets', list: [
          { label: '0 i 1', apply: function (c) { c.a.value = '0'; c.b.value = '1'; } },
          { label: '1,41 i sqrt2', apply: function (c) { c.a.value = '1,41'; c.b.value = 'sqrt2'; } },
          { label: '3,14 i pi', apply: function (c) { c.a.value = '3,14'; c.b.value = 'pi'; } },
          { label: '7/10 i 71/100', apply: function (c) { c.a.value = '7/10'; c.b.value = '71/100'; } }
        ]
      }],
      function (v) {
        var A = S.valorSimbolico(v.a), B = S.valorSimbolico(v.b);
        if (A.v === B.v) throw Error('Els dos nombres són iguals: entre un nombre i ell mateix no hi ha res. Canvia un dels dos, per exemple 1/3 i 2/5.');
        var a = Math.min(A.v, B.v), b = Math.max(A.v, B.v);
        var n = S.entero(v.n, 1, 7, 'La quantitat de nombres intermedis');

        /* Método de la media reiterada: cada paso vuelve a partir por la mitad */
        var lista = [], izq = a, der = b;
        for (var i = 0; i < n; i++) {
          var m = (izq + der) / 2;
          lista.push(m);
          der = m;                                    /* nos acercamos a a */
        }

        var filas = lista.map(function (m, i) {
          return [String(i + 1), K(kf(m, 10)), K(kf(m - a, 10)), i === 0 ? 'punt mitjà dels dos extrems' : 'punt mitjà entre el nombre anterior i l\'extrem esquerre'];
        });

        var puntos = [{ x: a, tex: 'a', col: COL.azulOsc }, { x: b, tex: 'b', col: COL.azulOsc }];
        lista.forEach(function (m, i) { puntos.push({ x: m, tex: 'm_{' + (i + 1) + '}', col: COL.rojo, arriba: i % 2 === 0 }); });

        var fig = S.rectaReal({
          min: a - (b - a) * 0.25, max: b + (b - a) * 0.25, W: 1050, H: 300,
          paso: (b - a) * 1.5 / 10, dec: Math.max(2, Math.min(8, Math.ceil(-Math.log10(b - a)) + 3)),
          tramos: [{ a: a, b: b, col: 'rgba(25,118,210,.18)', alto: 22 }],
          puntos: puntos,
          titulo: 'Entre dos nombres reals diferents hi caben infinits nombres',
          cap: 'Cada punt vermell és la mitjana aritmètica de l\'anterior amb l\'extrem esquerre. El procés no acaba mai: per això es diu que $\\mathbb{Q}$ i $\\mathbb{R}$ són <b>densos</b>.'
        });

        /* Un racional y un irracional concretos entre a y b */
        var rac = null, den = 1;
        for (var d = 1; d <= 100000 && rac === null; d *= 10) {
          var cand = Math.ceil(a * d + 1) / d;
          if (cand > a && cand < b) { rac = new S.Frac(Math.ceil(a * d + 1), d); den = d; }
        }
        /* racional + √2/10^k: siempre irracional y dentro del intervalo */
        var k = 1;
        while (rac && rac.val() + Math.SQRT2 / Math.pow(10, k) >= b && k < 12) k++;
        var irr = rac ? rac.val() + Math.SQRT2 / Math.pow(10, k) : null;

        return S.resultado(K(kf((a + b) / 2, 10)), 'punt mitjà $\\dfrac{a+b}{2}$ de $' + A.tex + '$ i $' + B.tex + '$') +
          S.kvs(['$a = ' + A.tex + igual(a, A.tex, 8) + '$', '$b = ' + B.tex + igual(b, B.tex, 8) + '$',
            'Distància: $b - a \\approx ' + kf(b - a, 10) + '$']) +
          S.tabla(['Pas', 'Nombre intermedi', 'Distància a l\'extrem esquerre', 'Com s\'ha obtingut'], filas) +
          fig +
          S.paso(1, 'Si $a < b$, la mitjana compleix sempre $a < \\dfrac{a+b}{2} < b$: si sumem $a$ als dos membres de $a<b$ i dividim entre 2 surt $a < \\dfrac{a+b}{2}$; si hi sumem $b$, surt $\\dfrac{a+b}{2} < b$.', 'ap-paso-clave') +
          S.paso(2, 'El procés es pot repetir sobre qualsevol dels dos trossos, de manera que <b>no hi ha dos nombres reals enganxats</b>: entre dos qualssevol n\'hi ha infinits.') +
          S.paso(3, rac
            ? 'Un racional de l\'interval: $' + rac.tex(true) + igual(rac.val(), '', 10) + '$. Un irracional de l’interval: $' + rac.tex(true) + ' + \\dfrac{\\sqrt{2}}{10^{' + k + '}} \\approx ' + kf(irr, 10) + '$, perquè la suma d’un racional i un irracional sempre és irracional.'
            : 'L’interval és tan estret que l’applet no busca exemples concrets, però continuen existint.') +
          '<div class="mx-info">Conseqüència important: no existeix «el nombre següent» a $\\dfrac{1}{2}$. A $\\mathbb{Z}$ sí que n’hi ha (després del $3$ ve el $4$), però a $\\mathbb{Q}$ i a $\\mathbb{R}$ la pregunta no té resposta.</div>';
      });
  };

  /* ==================================================================
     APARTADO 2 · NÚMEROS IRRACIONALES
     ================================================================== */

  var BASES = [
    { value: 'sqrt2', label: '√2', tex: '\\sqrt{2}', val: Math.SQRT2 },
    { value: 'sqrt3', label: '√3', tex: '\\sqrt{3}', val: Math.sqrt(3) },
    { value: 'sqrt5', label: '√5', tex: '\\sqrt{5}', val: Math.sqrt(5) },
    { value: 'pi', label: 'π', tex: '\\pi', val: Math.PI },
    { value: 'e', label: 'e', tex: 'e', val: Math.E },
    { value: 'phi', label: 'φ', tex: '\\varphi', val: (1 + Math.sqrt(5)) / 2 }
  ];
  function baseDe(v) {
    for (var i = 0; i < BASES.length; i++) if (BASES[i].value === v) return BASES[i];
    return BASES[0];
  }

  /* Reglas de formación: fabrican decimales infinitos no periódicos */
  function cifrasRegla(regla, cuantas) {
    var s = '', k = 1;
    if (regla === 'naturales') { while (s.length < cuantas) { s += String(k); k++; } }
    else if (regla === 'pares') { while (s.length < cuantas) { s += String(2 * k); k++; } }
    else if (regla === 'impares') { while (s.length < cuantas) { s += String(2 * k - 1); k++; } }
    else if (regla === 'unos') { while (s.length < cuantas) { s += '1' + '0'.repeat(k); k++; } }
    else { /* cuadrados */ while (s.length < cuantas) { s += String(k * k); k++; } }
    return s.slice(0, cuantas);
  }
  var TEXTOREGLA = {
    naturales: 'darrere de la coma s\'escriuen tots els nombres naturals seguits',
    pares: 'darrere de la coma s\'escriuen tots els nombres parells seguits',
    impares: 'darrere de la coma s\'escriuen tots els nombres senars seguits',
    unos: 'darrere de la coma va un 1, després un 1 amb un zero, després un 1 amb dos zeros…',
    cuadrados: 'darrere de la coma s\'escriuen els quadrats 1, 4, 9, 16, 25…'
  };

  /* ---------------- 2.1 irracionales ------------------------------ */
  R.irracionales = function (node) {
    S.shell(node, 'Fabrica nombres irracionals',
      'Tria un mètode i l\'applet construeix un nombre irracional i explica per què ho és. ' +
      'Format d\'entrada: el <b>nombre racional</b> s\'escriu com a enter, decimal amb coma o fracció amb barra (<code>3</code>, <code>-1,5</code>, <code>7/4</code>); ' +
      'el <b>radicand</b> és un nombre natural. Exemple: mètode «suma», racional <code>1</code> i base <code>√5</code> donen $1+\\sqrt{5}$.',
      [{
        id: 'modo', label: 'Mètode', type: 'select', value: 'suma', options: [
          { value: 'suma', label: 'racional + irracional' },
          { value: 'producto', label: 'racional · irracional' },
          { value: 'raiz', label: 'arrel quadrada no exacta' },
          { value: 'regla', label: 'regla de formació de xifres' }]
      },
      { id: 'a', label: 'Nombre racional', type: 'text', value: '1', ancho: '120px' },
      {
        id: 'base', label: 'Irracional de partida', type: 'select', value: 'sqrt5',
        options: BASES.map(function (b) { return { value: b.value, label: b.label }; })
      },
      { id: 'n', label: 'Radicand', type: 'number', value: 50, min: 2, max: 9999 },
      {
        id: 'regla', label: 'Regla', type: 'select', value: 'naturales', options: [
          { value: 'naturales', label: 'tots els naturals' },
          { value: 'pares', label: 'tots els parells' },
          { value: 'impares', label: 'tots els senars' },
          { value: 'unos', label: 'uns separats per zeros' },
          { value: 'cuadrados', label: 'quadrats perfectes' }]
      },
      {
        type: 'presets', list: [
          { label: '(1+√5)/2', apply: function (c) { c.modo.value = 'suma'; c.a.value = '1'; c.base.value = 'sqrt5'; } },
          { label: '3·√5', apply: function (c) { c.modo.value = 'producto'; c.a.value = '3'; c.base.value = 'sqrt5'; } },
          { label: '2 − π', apply: function (c) { c.modo.value = 'suma'; c.a.value = '2'; c.base.value = 'pi'; } },
          { label: '√50', apply: function (c) { c.modo.value = 'raiz'; c.n.value = 50; } },
          { label: '√49 (trampa)', apply: function (c) { c.modo.value = 'raiz'; c.n.value = 49; } },
          { label: '0,1234567891011…', apply: function (c) { c.modo.value = 'regla'; c.regla.value = 'naturales'; } }
        ]
      }],
      function (v) {
        var h = '';
        if (v.modo === 'raiz') {
          var n = S.entero(v.n, 2, 999999, 'El radicand');
          var perf = S.esCuadradoPerfecto(n);
          h += S.resultado(K('\\sqrt{' + n + '}'), perf ? 'arrel exacta: és un nombre enter' : 'arrel no exacta: nombre irracional');
          h += S.kvs(['Valor aproximat: <b>' + nc(Math.sqrt(n), 10) + '</b>',
            'Factorització: $' + n + ' = ' + S.factorizaTex(n) + '$',
          perf ? S.badge('racional', 'no') : S.badge('irracional', 'si')]);
          if (perf) {
            h += S.paso(1, 'En factoritzar, <b>tots</b> els exponents són parells, de manera que l\'arrel és exacta: $\\sqrt{' + n + '} = ' + Math.round(Math.sqrt(n)) + '$, un nombre enter.', 'ap-paso-avi');
            h += '<div class="mx-info">Error freqüent: donar per irracional qualsevol nombre amb el símbol d\'arrel. $\\sqrt{49}$, $\\sqrt{0{,}25}$ o $\\sqrt{\\dfrac{9}{16}}$ són racionals.</div>';
          } else {
            var impar = S.factoriza(n).filter(function (p) { return p[1] % 2 === 1; });
            h += S.paso(1, 'Es factoritza el radicand: $' + n + ' = ' + S.factorizaTex(n) + '$.');
            h += S.paso(2, 'El primer $' + impar[0][0] + '$ apareix amb exponent <b>senar</b> ($' + impar[0][1] +
              '$), així que no es pot repartir en dues meitats iguals: l\'arrel no és exacta.', 'ap-paso-clave');
            h += S.paso(3, 'Regla general: si $n$ és un nombre natural que <b>no</b> és quadrat perfecte, llavors $\\sqrt{n}$ és irracional.');
            var sr = S.simplificaRadical(n, 2, 1);
            if (sr.fuera !== 1) h += S.paso(4, 'Es pot extreure factors: $\\sqrt{' + n + '} = ' + S.radTex(sr.fuera, 2, sr.dentro) +
              '$, però continua quedant una arrel no exacta dins.');
          }
          return h;
        }

        if (v.modo === 'regla') {
          var cif = cifrasRegla(v.regla, 40);
          h += S.resultado(K('0{,}' + cif.slice(0, 26) + '\\ldots'), 'nombre irracional construït amb una regla');
          h += cifrasHTML(1, 0, cif.slice(0, 30), '', 0);
          h += S.paso(1, 'Regla usada: ' + TEXTOREGLA[v.regla] + '.');
          h += S.paso(2, 'Les xifres segueixen per sempre i <b>mai</b> es repeteix un bloc fix, perquè els nombres que es van escrivint són cada vegada més llargs.', 'ap-paso-clave');
          h += S.paso(3, 'En no haver-hi període, el nombre no pot escriure\'s com a fracció: és irracional.');
          h += S.tabla(['Regla', 'Nombre', 'Primeres xifres'],
            Object.keys(TEXTOREGLA).map(function (k2) {
              return [k2, K('0{,}' + cifrasRegla(k2, 18) + '\\ldots'), TEXTOREGLA[k2]];
            }));
          h += '<div class="mx-info">Amb aquest mètode es construeixen tants irracionals com es vulgui: n\'hi ha prou amb inventar una regla que no acabi repetint-se.</div>';
          return h;
        }

        /* suma y producto de racional por irracional */
        var A = S.valorSimbolico(v.a);
        var b = baseDe(v.base);
        var suma = v.modo === 'suma';
        var val = suma ? A.v + b.val : A.v * b.val;
        var texop = suma ? A.tex + ' + ' + b.tex : (A.tex === '1' ? b.tex : A.tex + ' \\cdot ' + b.tex);
        var cero = !suma && A.v === 0;

        h += S.resultado(K(texop + ' \\approx ' + kf(val, 10)), cero ? 'atenció: el producte per 0 és racional' : 'nombre irracional');
        h += S.kvs(['Racional: $' + A.tex + '$', 'Irracional: $' + b.tex + ' \\approx ' + kf(b.val, 10) + '$',
        cero ? S.badge('racional', 'no') : S.badge('irracional', 'si')]);
        if (cero) {
          h += S.paso(1, 'Compte amb el cas $0 \\cdot ' + b.tex + ' = 0$: el $0$ és racional. La regla del producte exigeix que el racional sigui <b>diferent de zero</b>.', 'ap-paso-avi');
          return h;
        }
        h += S.paso(1, 'Suposem el contrari: que $' + texop + '$ fos racional, diguem-ne igual a un nombre $r \\in \\mathbb{Q}$.');
        h += S.paso(2, suma
          ? 'Llavors $' + b.tex + ' = r - ' + A.tex + '$, i la resta de dos racionals és racional.'
          : 'Llavors $' + b.tex + ' = \\dfrac{r}{' + A.tex + '}$, i el quocient de dos racionals (amb denominador no nul) és racional.');
        h += S.paso(3, 'Però $' + b.tex + '$ és irracional: contradicció. Per tant $' + texop + '$ <b>no</b> és racional.', 'ap-paso-clave');
        h += S.paso(4, 'Regles de formació que es fan servir constantment: si $a \\in \\mathbb{Q}$ i $b \\in \\mathbb{I}$, llavors $a + b \\in \\mathbb{I}$, $a - b \\in \\mathbb{I}$, ' +
          'i si a més $a \\neq 0$, també $a \\cdot b \\in \\mathbb{I}$ i $\\dfrac{b}{a} \\in \\mathbb{I}$.');
        h += S.tabla(['Operació', 'Resultat', 'Exemple'],
          [['racional + irracional', S.badge('sempre irracional', 'si'), K('2 + \\sqrt{3}')],
          ['racional (no nul) · irracional', S.badge('sempre irracional', 'si'), K('3\\sqrt{5}')],
          ['irracional + irracional', S.badge('pot ser qualsevol cosa', 'avi'), K('\\sqrt{2} + (-\\sqrt{2}) = 0')],
          ['irracional · irracional', S.badge('pot ser qualsevol cosa', 'avi'), K('\\sqrt{2} \\cdot \\sqrt{2} = 2')],
          ['irracional al quadrat', S.badge('pot ser qualsevol cosa', 'avi'), K('(\\sqrt[4]{2})^{2} = \\sqrt{2}')]]);
        h += '<div class="mx-info">Fixa\'t en l\'asimetria: barrejar un racional amb un irracional sempre dóna irracional, però barrejar dos irracionals no garanteix res.</div>';
        return h;
      });
  };

  /* ---------------- 2.2 raizDos ----------------------------------- */
  R.raizDos = function (node) {
    S.shell(node, 'La irracionalitat de l\'arrel quadrada de 2',
      'L\'applet reconstrueix la demostració per reducció a l\'absurd i et deixa intentar trobar una fracció que doni l\'arrel exacta. ' +
      'Format d\'entrada: el <b>radicand</b> és un nombre natural més gran que 1 i el <b>denominador de prova</b> és un natural. ' +
      'Exemple: radicand <code>2</code> i denominador <code>70</code> donen la fracció $99/70$, que gairebé encerta però no.',
      [{ id: 'n', label: 'Radicand', type: 'number', value: 2, min: 2, max: 999 },
      { id: 'q', label: 'Denominador de prova', type: 'number', value: 70, min: 1, max: 100000 },
      {
        type: 'presets', list: [
          { label: '√2 amb q = 5', apply: function (c) { c.n.value = 2; c.q.value = 5; } },
          { label: '√2 amb q = 408', apply: function (c) { c.n.value = 2; c.q.value = 408; } },
          { label: '√3', apply: function (c) { c.n.value = 3; c.q.value = 71; } },
          { label: '√7', apply: function (c) { c.n.value = 7; c.q.value = 100; } },
          { label: '√9 (sí és exacta)', apply: function (c) { c.n.value = 9; c.q.value = 1; } }
        ]
      },
      {
        type: 'button', id: 'otro', label: 'un altre denominador', click: function (ctl) {
          ctl.q.value = 2 + Math.floor(Math.random() * 900);
        }
      }],
      function (v) {
        var n = S.entero(v.n, 2, 999999, 'El radicand');
        var q = S.entero(v.q, 1, 1000000, 'El denominador de prova');
        var perf = S.esCuadradoPerfecto(n);
        var raiz = Math.sqrt(n);
        var h = '';

        /* Intento del alumno: la mejor fracción con ese denominador */
        var p = Math.round(raiz * q);
        var izq = p * p, der = n * q * q;
        h += S.resultado(K('\\sqrt{' + n + '} \\approx \\dfrac{' + p + '}{' + q + '} = ' + kf(p / q, 10)),
          'millor fracció de denominador $' + q + '$');
        h += S.kvs(['$p^2 = ' + S.milTex(izq) + '$', '$' + n + 'q^2 = ' + S.milTex(der) + '$',
          'Diferència: $' + S.milTex(Math.abs(izq - der)) + '$',
        izq === der ? S.badge('igualtat exacta', 'si') : S.badge('mai no són iguals', 'no'),
          'Error: $' + kf(Math.abs(p / q - raiz), 12) + '$']);

        if (perf) {
          h += S.paso(1, '$' + n + '$ és un quadrat perfecte, així que $\\sqrt{' + n + '} = ' + Math.round(raiz) +
            '$ és un nombre enter i sí que es pot escriure com a fracció. Canvia el radicand per un que no sigui quadrat perfecte (2, 3, 5, 6, 7, 8, 10...) per veure la demostració.', 'ap-paso-avi');
          return h;
        }

        /* Aproximaciones racionales cada vez mejores */
        var apr = S.raizContinua(raiz, 7);
        h += S.tabla(['Fracció', 'Valor', 'Quadrat de la fracció', 'Error'],
          apr.map(function (a) {
            return [K('\\dfrac{' + a.p + '}{' + a.q + '}'), K(kf(a.val, 10)),
              K('\\dfrac{' + S.milTex(a.p * a.p) + '}{' + S.milTex(a.q * a.q) + '} = ' + kf(a.p * a.p / (a.q * a.q), 10)),
              K(kf(a.err, 12))];
          }));
        h += '<div class="mx-info">Les fraccions s\'acosten tant com vulguis, però cap no l\'encerta: el quadrat es queda sempre una mica per damunt o una mica per sota de $' + n + '$.</div>';

        if (n === 2) {
          h += S.paso(1, 'Es suposa el contrari del que es vol provar: que $\\sqrt{2}$ <b>sí</b> que és racional. Llavors es pot escriure $\\sqrt{2} = \\dfrac{p}{q}$ amb $p$ i $q$ enters, $q \\neq 0$ i la fracció <b>irreductible</b> (ja simplificada).');
          h += S.paso(2, 'Elevant al quadrat: $2 = \\dfrac{p^2}{q^2}$, és a dir $p^2 = 2q^2$.');
          h += S.paso(3, 'Així que $p^2$ és parell. I si el quadrat d\'un nombre és parell, el nombre també ho és (el quadrat d\'un senar és senar). Així que $p$ és parell: $p = 2k$.', 'ap-paso-clave');
          h += S.paso(4, 'Substituint: $(2k)^2 = 2q^2 \\Rightarrow 4k^2 = 2q^2 \\Rightarrow q^2 = 2k^2$. Amb el mateix raonament, $q$ també és parell.');
          h += S.paso(5, 'Contradicció: $p$ i $q$ són tots dos parells, així que la fracció $\\dfrac{p}{q}$ es podia simplificar per $2$, i havíem suposat que era irreductible.', 'ap-paso-clave');
          h += S.paso(6, 'La suposició inicial és impossible. Per tant $\\sqrt{2}$ <b>no</b> és racional: és irracional.');
        } else {
          var impares = S.factoriza(n).filter(function (x) { return x[1] % 2 === 1; });
          var t = impares[0][0], et = impares[0][1];
          h += S.paso(1, 'Suposem que $\\sqrt{' + n + '} = \\dfrac{p}{q}$ amb la fracció irreductible. Elevant al quadrat, $p^2 = ' + n + 'q^2$.');
          h += S.paso(2, 'Es factoritza el radicand: $' + n + ' = ' + S.factorizaTex(n) + '$. El primer $' + t + '$ apareix amb exponent senar $' + et + '$.');
          h += S.paso(3, 'En un quadrat com $p^2$ o $q^2$, <b>tots</b> els exponents de la factorització són parells.', 'ap-paso-clave');
          h += S.paso(4, 'Però en $' + n + 'q^2$, l\'exponent de $' + t + '$ és senar més parell, és a dir <b>senar</b>. I en $p^2$ és parell. Dues factoritzacions del mateix nombre no poden discrepar: contradicció.');
          h += S.paso(5, 'Per tant $\\sqrt{' + n + '}$ és irracional. El mateix argument val per a l\'arrel de qualsevol natural que no sigui quadrat perfecte.');
        }

        /* Figura: el cuadrado unidad y su diagonal llevada a la recta */
        var W = 1020, H = 420, x0 = 90, y0 = 330, u = 230;
        var b = '';
        b += S.line(x0 - 60, y0, W - 40, y0, COL.eje, 2.6);
        b += S.poly([[W - 40, y0], [W - 58, y0 - 8], [W - 58, y0 + 8]], COL.eje, COL.eje);
        for (var i = 0; i <= 3; i++) {
          b += S.line(x0 + i * u, y0 - 8, x0 + i * u, y0 + 8, COL.gris, 2);
          b += S.txt(x0 + i * u, y0 + 34, String(i), { size: 18, fill: COL.gris });
        }
        b += S.rect(x0, y0 - u, u, u, 'rgba(25,118,210,.10)', COL.azul, { r: 0, sw: 2.4 });
        b += S.line(x0, y0, x0 + u, y0 - u, COL.rojo, 3);
        b += S.txt(x0 + u / 2, y0 + 60, '1', { size: 19, fill: COL.azul, weight: '700' });
        b += S.txt(x0 - 26, y0 - u / 2, '1', { size: 19, fill: COL.azul, weight: '700' });
        b += S.txt(x0 + u / 2 - 34, y0 - u / 2 - 6, 'd', { size: 20, fill: COL.rojo, weight: '700', style: 'italic' });
        /* arco de radio la diagonal */
        var xd = x0 + u * Math.SQRT2;
        b += S.path('M ' + (x0 + u) + ' ' + (y0 - u) + ' A ' + (u * Math.SQRT2) + ' ' + (u * Math.SQRT2) + ' 0 0 1 ' + xd + ' ' + y0,
          COL.rojo, 2, 'none', '6 5');
        b += S.circle(xd, y0, 9, COL.rojo, '#fff', 2.4);
        b += S.txt(xd, y0 - 20, '√2 ≈ 1,4142…', { size: 19, fill: COL.rojo, weight: '700' });
        b += S.txt(W / 2, 40, 'La diagonal del quadrat de costat 1 mesura √2', { size: 21, weight: '700', fill: COL.azulOsc });
        h += S.svgWrap(b, W, H, 'Quadrat de costat 1 i la seva diagonal portada a la recta real',
          'La diagonal existeix, es pot dibuixar i es pot portar amb el compàs a la recta: és un nombre perfectament real. El que no existeix és la fracció que la mesuri.');
        h += '<div class="mx-info">Aquest descobriment va ser un escàndol a l\'escola de Pitàgores, que defensava que tot es podia mesurar amb raons de nombres enters. La diagonal del quadrat més senzill possible va demostrar que no.</div>';
        return h;
      });
  };

  /* ---------------- 2.3 aureo ------------------------------------- */
  R.aureo = function (node) {
    S.shell(node, 'El nombre d\'or',
      'Divideix un segment en proporció àuria i observa com els quocients de la successió de Fibonacci s\'acosten a $\\varphi$. ' +
      'Format d\'entrada: la <b>longitud del segment</b> és un nombre positiu (admet coma: <code>12,5</code>) i els <b>termes de Fibonacci</b> es trien amb el lliscador. ' +
      'Exemple: longitud <code>10</code> i <code>12</code> termes.',
      [{ id: 'L', label: 'Longitud del segment', type: 'number', value: 10, min: 1, max: 1000, step: 0.5 },
      { id: 'k', label: 'Termes de Fibonacci', type: 'range', value: 12, min: 4, max: 20 },
      {
        type: 'presets', list: [
          { label: 'segment de 1', apply: function (c) { c.L.value = 1; } },
          { label: 'DNI: 85 × 53 mm', title: 'Gairebé un rectangle auri', apply: function (c) { c.L.value = 85; c.k.value = 10; } },
          { label: '20 termes', apply: function (c) { c.k.value = 20; } }
        ]
      }],
      function (v) {
        var L = S.real(v.L, 0.1, 100000, 'La longitud del segment');
        var k = S.entero(v.k, 4, 20, 'El nombre de termes');
        var phi = (1 + Math.sqrt(5)) / 2;
        var a = L / phi, b = L - a;                  /* parte mayor y parte menor */

        var h = S.resultado(K('\\varphi = \\dfrac{1+\\sqrt{5}}{2} \\approx ' + kf(phi, 12)), 'nombre d\'or o divina proporció');
        h += S.kvs(['Segment total: $' + kf(L, 4) + '$', 'Part major $a \\approx ' + kf(a, 6) + '$',
          'Part menor $b \\approx ' + kf(b, 6) + '$',
          '$\\dfrac{a+b}{a} \\approx ' + kf(L / a, 10) + '$', '$\\dfrac{a}{b} \\approx ' + kf(a / b, 10) + '$']);

        h += S.paso(1, 'La proporció àuria consisteix a partir un segment de longitud $a+b$ en dos trossos de manera que <b>el total és al tros gran el que el tros gran és al petit</b>:', 'ap-paso-clave');
        h += KD('\\dfrac{a+b}{a} = \\dfrac{a}{b} = \\varphi');
        h += S.paso(2, 'Anomenant $x = \\dfrac{a}{b}$ i dividint-ho tot entre $b$ s\'arriba a $\\dfrac{x+1}{x} = x$, és a dir a l\'equació de segon grau');
        h += KD('x^2 - x - 1 = 0 \\quad \\Longrightarrow \\quad x = \\dfrac{1 \\pm \\sqrt{5}}{2}');
        h += S.paso(3, 'La solució positiva és $\\varphi = \\dfrac{1+\\sqrt{5}}{2}$. Com que hi apareix $\\sqrt{5}$, que és irracional, i $1$ i $2$ són racionals, ' +
          '$\\varphi$ és irracional per les regles de formació.');
        h += S.paso(4, 'De $\\varphi^2 = \\varphi + 1$ surten dues identitats molt elegants: $\\varphi^2 \\approx ' + kf(phi * phi, 8) +
          '$ i $\\dfrac{1}{\\varphi} = \\varphi - 1 \\approx ' + kf(1 / phi, 8) + '$.');

        /* Figura: el segmento partido en proporción áurea + rectángulo áureo */
        /* Altura 470: deja sitio al pie de figura que va bajo el rectángulo áureo. */
        var W = 1040, H = 470, x0 = 70, ancho = 900, yS = 130;
        var xc = x0 + ancho / phi;
        var bd = '';
        bd += S.txt(W / 2, 44, 'Divisió d\'un segment en proporció àuria', { size: 21, weight: '700', fill: COL.azulOsc });
        bd += S.line(x0, yS, x0 + ancho, yS, COL.azulOsc, 7);
        bd += S.line(x0, yS - 18, x0, yS + 18, COL.azulOsc, 3);
        bd += S.line(x0 + ancho, yS - 18, x0 + ancho, yS + 18, COL.azulOsc, 3);
        bd += S.line(xc, yS - 22, xc, yS + 22, COL.rojo, 3.4);
        bd += S.line(x0, yS - 40, xc, yS - 40, COL.rojo, 3);
        bd += S.line(xc, yS - 40, x0 + ancho, yS - 40, COL.verde, 3);
        bd += S.txt((x0 + xc) / 2, yS - 52, 'a = ' + nc(a, 4), { size: 19, fill: COL.rojo, weight: '700' });
        bd += S.txt((xc + x0 + ancho) / 2, yS - 52, 'b = ' + nc(b, 4), { size: 19, fill: COL.verde, weight: '700' });
        bd += S.txt(x0 + ancho / 2, yS + 46, 'a + b = ' + nc(L, 4), { size: 19, fill: COL.azulOsc, weight: '700' });
        /* rectángulo áureo con el cuadrado dentro */
        var hR = 190, wR = hR * phi, xR = (W - wR) / 2, yR = 210;
        bd += S.rect(xR, yR, wR, hR, 'rgba(25,118,210,.08)', COL.azul, { r: 0, sw: 2.4 });
        bd += S.rect(xR, yR, hR, hR, 'rgba(46,125,50,.10)', COL.verde, { r: 0, sw: 2.2 });
        bd += S.txt(xR + hR / 2, yR + hR / 2 + 8, 'quadrat', { size: 18, fill: COL.verde, weight: '700' });
        bd += S.txt(xR + hR + (wR - hR) / 2, yR + hR / 2 + 8, 'auri', { size: 17, fill: COL.azul, weight: '700' });
        bd += S.txt(xR + wR / 2, yR + hR + 34, 'Rectangle auri: en treure-li un quadrat queda un altre rectangle auri', { size: 17, fill: COL.gris });
        h += S.svgWrap(bd, W, H, 'Segment dividit en proporció àuria i rectangle auri',
          'El rectangle auri es pot desmuntar en un quadrat més un altre rectangle auri, i així infinites vegades: d\'aquí l\'espiral àuria.');

        /* Fibonacci */
        var F = [1, 1];
        while (F.length < k) F.push(F[F.length - 1] + F[F.length - 2]);
        var filas = [];
        for (var i = 1; i < F.length; i++) {
          var c = F[i] / F[i - 1];
          filas.push({
            celdas: [K('\\dfrac{' + S.milTex(F[i]) + '}{' + S.milTex(F[i - 1]) + '}'), K(kf(c, 12)), K(kf(Math.abs(c - phi), 12))],
            clase: i === F.length - 1 ? 'ap-ok-row' : ''
          });
        }
        h += S.tabla(['Quocient de Fibonacci', 'Valor', 'Distància a $\\varphi$'], filas, { thPrimera: true });
        h += '<div class="mx-info">La successió $1, 1, 2, 3, 5, 8, 13, 21, \\ldots$ es forma sumant els dos termes anteriors. ' +
          'Els quocients de dos termes consecutius s\'acosten a $\\varphi$ alternant per damunt i per sota, i amb ' + (k > 12 ? 'aquesta quantitat de' : 'uns pocs') +
          ' termes ja s\'encerten diverses xifres decimals.</div>';
        h += '<div class="mx-info">Curiositat: $\\varphi$ és l\'irracional «més difícil d\'aproximar» per fraccions, perquè el seu desenvolupament en fracció contínua és $1 + \\dfrac{1}{1 + \\dfrac{1}{1 + \\ldots}}$, tot uns.</div>';
        return h;
      });
  };

  /* ==================================================================
     APARTADO 3 · NÚMEROS REALES Y RECTA REAL
     ================================================================== */

  /* ---------------- 3.1 rectaZoom --------------------------------- */
  R.rectaZoom = function (node) {
    S.shell(node, 'Zoom a la recta real',
      'Amplia la recta al voltant d\'un nombre i observa com el van tancant intervals cada vegada més petits d\'extrems racionals. ' +
      'Format d\'entrada: el <b>centre</b> admet enters, decimals amb coma, fraccions amb barra i les paraules <code>pi</code>, <code>e</code>, <code>phi</code>, <code>sqrt2</code>, <code>arrel(3)</code>; ' +
      'el <b>zoom</b> es mou amb el lliscador. Exemple: centre <code>sqrt2</code> amb zoom <code>3</code>.',
      [{ id: 'c', label: 'Centre', type: 'text', value: 'sqrt2', ancho: '150px' },
      { id: 'k', label: 'Nivell de zoom', type: 'range', value: 2, min: 0, max: 6 },
      {
        type: 'presets', list: [
          { label: '√2', apply: function (c) { c.c.value = 'sqrt2'; c.k.value = 3; } },
          { label: 'π', apply: function (c) { c.c.value = 'pi'; c.k.value = 4; } },
          { label: 'φ', apply: function (c) { c.c.value = 'phi'; c.k.value = 3; } },
          { label: '1/3', apply: function (c) { c.c.value = '1/3'; c.k.value = 4; } },
          { label: '−7/4', apply: function (c) { c.c.value = '-7/4'; c.k.value = 2; } }
        ]
      }],
      function (v) {
        var C = S.valorSimbolico(v.c);
        var k = S.entero(v.k, 0, 6, 'El nivell de zoom');
        var c = C.v;
        if (Math.abs(c) > 1e6) throw Error('Tria un centre amb valor absolut menor que un milió perquè la figura tingui sentit.');

        var u = Math.pow(10, -k);                    /* unidad del nivel actual */
        var izq = Math.floor(c / u) * u, der = izq + u;
        var semi = 5 * u * (k === 0 ? 1 : 1);
        var lo = c - semi, hi = c + semi;

        var fig = S.rectaReal({
          min: lo, max: hi, W: 1050, H: 300, paso: (hi - lo) / 10, dec: k + 2,
          tramos: [{ a: izq, b: der, col: 'rgba(46,125,50,.20)', alto: 26 }],
          puntos: [{ x: c, tex: C.tex, col: COL.rojo },
          { x: izq, tex: kf(izq, k + 1), col: COL.verde, arriba: false },
          { x: der, tex: kf(der, k + 1), col: COL.verde, arriba: false }],
          titulo: 'Zoom ' + (k === 0 ? '×1' : '×10^' + k) + ' al voltant de ' + C.txt,
          cap: 'La franja verda és l\'interval d\'amplada $10^{-' + k + '}$ amb extrems racionals que atrapa el nombre. ' +
            'Per molt petit que sigui el zoom, sempre n\'hi ha un de més petit: el nombre ocupa un punt, no un trosset.'
        });

        /* Intervalos encajados: cada nivel añade una cifra decimal */
        var filas = [];
        for (var j = 0; j <= k + 1; j++) {
          var uj = Math.pow(10, -j);
          var aj = Math.floor(c / uj) * uj;
          filas.push({
            celdas: [K('10^{-' + j + '}'),
              K('\\left[\\,' + kf(aj, j) + ' \\; , \\; ' + kf(aj + uj, j) + '\\,\\right]'),
              K(kf(uj, 8)), j === k ? S.badge('nivell dibuixat', 'info') : ''],
            clase: j === k ? 'ap-ok-row' : ''
          });
        }

        var d = null;
        try { d = /^[+-]?\d+(\/\d+)?$/.test(String(v.c).replace(/\s/g, '')) ? S.decimalDeFraccion(Number(String(v.c).split('/')[0]), Number(String(v.c).split('/')[1] || 1), 30) : null; }
        catch (e) { d = null; }

        return S.resultado(K(C.tex + ' \\approx ' + kf(c, Math.min(12, k + 6))), 'nombre ampliat') +
          S.kvs(['Amplada de la finestra: $' + kf(hi - lo, 8) + '$',
            'Interval que l\'atrapa: $[' + kf(izq, k + 1) + ',\\, ' + kf(der, k + 1) + ']$',
            'Amplada: $10^{-' + k + '} = ' + kf(u, 8) + '$',
          d ? 'Expressió decimal: $' + S.decimalTex(d) + '$' : 'Xifres decimals infinites no periòdiques']) +
          fig +
          S.tabla(['Amplada', 'Interval d\'extrems racionals', 'Longitud', ''], filas) +
          S.paso(1, 'Cada xifra decimal que s\'afegeix divideix l\'interval anterior en $10$ parts i en tria una: els intervals queden <b>encaixats</b>, cadascun dins de l\'anterior.', 'ap-paso-clave') +
          S.paso(2, 'Les longituds $1;\\ 0{,}1;\\ 0{,}01;\\ 0{,}001;\\ \\ldots$ tendeixen a $0$, de manera que només queda un punt dins de tots ells. Aquest punt és el nombre.') +
          S.paso(3, 'La <b>completesa</b> de $\\mathbb{R}$ diu exactament això: tota successió d’intervals tancats i encaixats l’amplitud dels quals tendeix a zero determina un únic nombre real. ' +
            'A $\\mathbb{Q}$ això falla: els intervals $[1{,}4;\\,1{,}5]$, $[1{,}41;\\,1{,}42]$, ... no tanquen cap racional comú, perquè el punt que busquen és $\\sqrt{2}$.') +
          '<div class="mx-info">Per això es diu que $\\mathbb{Q}$ té «forats» i que $\\mathbb{R}$ no: els reals omplen la recta per complet, sense deixar ni un sol forat.</div>';
      });
  };

  /* ---------------- 3.2 valorAbsoluto ----------------------------- */
  R.valorAbsoluto = function (node) {
    S.shell(node, 'Valor absolut i distància',
      'Calcula valors absoluts, la distància entre dos nombres i resol una desigualtat amb valor absolut. ' +
      'Format d\'entrada: els dos nombres admeten enters, decimals amb coma i fraccions amb barra (<code>-2,3</code>, <code>-1/5</code>); el <b>radi</b> és positiu. ' +
      'Exemple: <code>-9</code> i <code>5</code> estan a distància $14$.',
      [{ id: 'x', label: 'Primer nombre x', type: 'text', value: '-9', ancho: '120px' },
      { id: 'y', label: 'Segon nombre y', type: 'text', value: '5', ancho: '120px' },
      { id: 'r', label: 'Radi r', type: 'number', value: 4, min: 0.1, max: 100, step: 0.5 },
      {
        id: 'sen', label: 'Desigualtat', type: 'select', value: 'menor', options: [
          { value: 'menor', label: '|t − x| < r' }, { value: 'mayor', label: '|t − x| > r' }]
      },
      {
        type: 'presets', list: [
          { label: '3 i 8', apply: function (c) { c.x.value = '3'; c.y.value = '8'; } },
          { label: '−2,3 i −4,5', apply: function (c) { c.x.value = '-2,3'; c.y.value = '-4,5'; } },
          { label: '−1/5 i 9/5', apply: function (c) { c.x.value = '-1/5'; c.y.value = '9/5'; } },
          { label: 'soterrani −9 i pis 5', apply: function (c) { c.x.value = '-9'; c.y.value = '5'; } }
        ]
      }],
      function (v) {
        var X = S.valorSimbolico(v.x), Y = S.valorSimbolico(v.y);
        var r = S.real(v.r, 0.01, 1000, 'El radi');
        var x = X.v, y = Y.v;
        var dist = Math.abs(x - y);

        var h = S.resultado(K('\\mathrm{d}(x,y) = |x - y| = ' + kf(dist, 6)), 'distància entre $' + X.tex + '$ i $' + Y.tex + '$');
        h += S.kvs(['$|x| = |' + X.tex + '| = ' + kf(Math.abs(x), 6) + '$',
          '$|y| = |' + Y.tex + '| = ' + kf(Math.abs(y), 6) + '$',
          '$|x + y| = ' + kf(Math.abs(x + y), 6) + '$',
          '$|x| + |y| = ' + kf(Math.abs(x) + Math.abs(y), 6) + '$',
        Math.abs(x + y) <= Math.abs(x) + Math.abs(y) ? S.badge('desigualtat triangular correcta', 'si') : S.badge('impossible', 'no')]);

        var lo = Math.min(x, y, x - r) - 1, hi = Math.max(x, y, x + r) + 1;
        h += S.rectaReal({
          min: lo, max: hi, W: 1050, H: 300, paso: (hi - lo) / 10, dec: 2,
          tramos: [{ a: Math.min(x, y), b: Math.max(x, y), col: 'rgba(198,40,40,.18)', alto: 24 }],
          puntos: [{ x: x, tex: 'x = ' + X.tex, col: COL.azulOsc }, { x: y, tex: 'y = ' + Y.tex, col: COL.verde }],
          titulo: 'La distància és la longitud del tros de recta entre els dos punts',
          cap: 'La distància no depèn de l\'ordre: $|x-y| = |y-x|$. Per això sempre surt positiva o zero.'
        });

        h += S.paso(1, 'Definició per trossos: $|a| = a$ si $a \\ge 0$ i $|a| = -a$ si $a < 0$. El valor absolut <b>mai</b> no és negatiu.', 'ap-paso-clave');
        h += S.paso(2, 'Aquí: $|' + X.tex + ' - (' + Y.tex + ')| = |' + kf(x - y, 6) + '| = ' + kf(dist, 6) + '$.');
        h += S.paso(3, 'Interpretació: si $x$ i $y$ són dues plantes d’un edifici (les negatives són soterranis), de la planta $' + X.tex + '$ a la planta $' + Y.tex + '$ l’ascensor recorre $' + kf(dist, 6) + '$ plantes: la distància, no la diferència d’etiquetes amb el seu signe.');

        /* Desigualdad con valor absoluto */
        var menor = v.sen === 'menor';
        var sol = menor
          ? '(' + kf(x - r, 4) + ',\\, ' + kf(x + r, 4) + ')'
          : '(-\\infty,\\, ' + kf(x - r, 4) + ') \\cup (' + kf(x + r, 4) + ',\\, +\\infty)';
        h += S.paso(4, menor
          ? 'La desigualtat $|t - x| < r$ diu «els nombres que disten de $x$ menys que $r$». Es desdobla en $-r < t - x < r$ i, sumant $x$, en $x - r < t < x + r$.'
          : 'La desigualtat $|t - x| > r$ diu «els nombres que disten de $x$ més que $r$». Es desdobla en dos casos: $t - x > r$ o $t - x < -r$.', 'ap-paso-clave');
        h += S.resultado(K(sol), 'solució de $|t - (' + kf(x, 4) + ')| ' + (menor ? '<' : '>') + ' ' + kf(r, 4) + '$');

        var yl = Math.max(r * 2, 4);
        h += S.ejes({
          xmin: x - 3 * r, xmax: x + 3 * r, ymin: -0.5, ymax: yl, W: 980, H: 520,
          paso: Math.max(1, Math.round(6 * r / 10)), pasoY: Math.max(1, Math.round(yl / 8)),
          curvas: [{ f: function (t) { return Math.abs(t - x); }, col: COL.azul, label: 'y = |t - x|', lx: 700, ly: 90 },
          { f: function () { return r; }, col: COL.verde, dash: '7 5', label: 'y = r', lx: 700, ly: 140 }],
          puntos: [{ x: x - r, y: r, tex: 'x-r', col: COL.rojo }, { x: x + r, y: r, tex: 'x+r', col: COL.rojo },
          { x: x, y: 0, tex: 'x', col: COL.azulOsc }],
          cap: 'La gràfica de $y = |t-x|$ és una «V» amb el vèrtex a $x$. Els punts on la V queda per sota de la recta $y = r$ són la solució de $|t-x| < r$; els que queden per damunt, la de $|t-x| > r$.'
        });

        h += '<div class="mx-info">Propietats que convé memoritzar: $|a| \\ge 0$; $|a| = |-a|$; $|a| = 0 \\Leftrightarrow a = 0$; ' +
          '$|a \\cdot b| = |a| \\cdot |b|$; $|a + b| \\le |a| + |b|$ (desigualtat triangular).</div>';
        return h;
      });
  };

  /* ---------------- 3.3 raicesPitagoras --------------------------- */
  /* Descompone n como suma de cuadrados por el método voraz:
     12 = 3² + 1² + 1² + 1².  Sirve para construir la raíz con
     triángulos rectángulos encadenados.                              */
  function sumaCuadrados(n) {
    var out = [], r = n, guardia = 0;
    while (r > 0 && guardia++ < 200) {
      var a = Math.floor(Math.sqrt(r));
      if (a < 1) a = 1;
      out.push(a);
      r -= a * a;
    }
    return out;
  }

  R.raicesPitagoras = function (node) {
    S.shell(node, 'Representar arrels i fraccions a la recta',
      'Dues construccions amb regla i compàs: el teorema de Pitàgores per a les arrels i el teorema de Tales per a les fraccions. ' +
      'Format d\'entrada: per a l\'arrel, el <b>radicand</b> és un natural (<code>12</code>); per a la fracció, <b>numerador</b> i <b>denominador</b> enters (<code>7</code> i <code>5</code>).',
      [{
        id: 'modo', label: 'Construcció', type: 'select', value: 'pitagoras', options: [
          { value: 'pitagoras', label: 'arrel amb Pitàgores' }, { value: 'tales', label: 'fracció amb Tales' }]
      },
      { id: 'n', label: 'Radicand', type: 'number', value: 12, min: 2, max: 200 },
      { id: 'p', label: 'Numerador', type: 'number', value: 7, min: -60, max: 60 },
      { id: 'q', label: 'Denominador', type: 'number', value: 5, min: 1, max: 24 },
      {
        type: 'presets', list: [
          { label: '√2', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 2; } },
          { label: '√10', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 10; } },
          { label: '√12', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 12; } },
          { label: '√27', apply: function (c) { c.modo.value = 'pitagoras'; c.n.value = 27; } },
          { label: '7/5 amb Tales', apply: function (c) { c.modo.value = 'tales'; c.p.value = 7; c.q.value = 5; } },
          { label: '−13/4', apply: function (c) { c.modo.value = 'tales'; c.p.value = -13; c.q.value = 4; } }
        ]
      }],
      function (v) {
        if (v.modo === 'tales') {
          var p = S.entero(v.p, -999, 999, 'El numerador');
          var q = S.entero(v.q, 1, 30, 'El denominador');
          var f = new S.Frac(p, q);
          var val = f.val();
          var m = Math.floor(val), rest = val - m;    /* parte entera y sobrante */
          var qq = Number(f.d), pp = Number(f.n);
          var trozos = qq === 1 ? 1 : qq;
          var kSel = Math.round(rest * trozos);

          /* Figura de Tales */
          var W = 1040, H = 480, x0 = 110, u = 220, yEje = 380;
          var b = '';
          b += S.txt(W / 2, 42, 'Teorema de Tales: divideix la unitat en ' + trozos + ' parts iguals', { size: 21, weight: '700', fill: COL.azulOsc });
          var base = x0;                              /* pantalla del entero m */
          b += S.line(base - 70, yEje, W - 40, yEje, COL.eje, 2.6);
          b += S.poly([[W - 40, yEje], [W - 58, yEje - 8], [W - 58, yEje + 8]], COL.eje, COL.eje);
          var i;
          for (i = 0; i <= 3; i++) {
            b += S.line(base + i * u, yEje - 9, base + i * u, yEje + 9, COL.gris, 2);
            b += S.txt(base + i * u, yEje + 34, String(m + i), { size: 18, fill: COL.gris });
          }
          /* semirrecta auxiliar con q marcas iguales */
          /* paso de la semirrecta auxiliar: se reparte el mismo ángulo
             en «trozos» segmentos iguales, con longitud constante */
          var pasoX = (u * 0.95) / trozos, pasoY = -(210 / trozos);
          for (i = 1; i <= trozos; i++) {
            var mx = base + pasoX * i;
            var my = yEje + pasoY * i;
            b += S.line(base, yEje, mx, my, COL.naranja, i === trozos ? 2.6 : 1.4, i === trozos ? null : '4 4');
            b += S.circle(mx, my, 7, i === kSel ? COL.rojo : COL.naranja, '#fff', 2);
            /* paralela hasta el eje */
            var xd = base + (i / trozos) * u;
            b += S.line(mx, my, xd, yEje, i === kSel ? COL.rojo : COL.guia, i === kSel ? 2.6 : 1.4, i === kSel ? '6 4' : '3 4');
            if (i === trozos) b += S.txt(mx + 26, my - 6, 'q = ' + trozos, { size: 18, fill: COL.naranja, weight: '700', anchor: 'start' });
          }
          b += S.circle(base + rest * u, yEje, 9, COL.rojo, '#fff', 2.4);
          b += '<foreignObject x="' + (base + rest * u - 90) + '" y="' + (yEje + 52) + '" width="180" height="46">' +
            '<div xmlns="http://www.w3.org/1999/xhtml" style="text-align:center;font-size:20px;color:' + COL.rojo + '">' +
            '<span data-tex="' + S.esc(f.tex(true)) + '"></span></div></foreignObject>';
          var figT = S.svgWrap(b, W, H, 'Construcció d\'una fracció amb el teorema de Tales',
            'Es traça una semirecta auxiliar des del punt enter, s\'hi marquen $' + trozos + '$ segments iguals, s\'uneix l\'última marca amb el punt següent de l\'eix i es dibuixen paral·leles: la unitat queda partida en $' + trozos + '$ parts iguals.');

          return S.resultado(K(f.tex() + ' = ' + kf(val, 6)), 'fracció representada') +
            S.kvs(['Representant canònic: $' + f.tex(true) + '$',
              'Part entera: <b>' + m + '</b>', 'Trossos de la unitat: <b>' + trozos + '</b>',
              'Es prenen <b>' + kSel + '</b> d\'aquests trossos']) +
            figT +
            S.paso(1, 'Es localitza la part entera: el nombre està entre $' + m + '$ i $' + (m + 1) + '$.', 'ap-paso-clave') +
            S.paso(2, 'Des del punt $' + m + '$ es traça una semirecta qualsevol (l\'angle no importa) i s\'hi porten amb el compàs $' + trozos + '$ segments iguals.') +
            S.paso(3, 'S\'uneix l\'última marca amb el punt $' + (m + 1) + '$ de l\'eix i es tracen paral·leles a aquesta recta per les altres marques.') +
            S.paso(4, 'Pel teorema de Tales, aquestes paral·leles tallen la unitat en $' + trozos + '$ parts iguals. Comptant $' + kSel + '$ d\'elles s\'obté $' + f.tex(true) + '$.') +
            '<div class="mx-info">Aquesta construcció demostra que <b>tota</b> fracció es pot representar amb regla i compàs, amb precisió exacta i sense fer servir l\'expressió decimal.</div>';
        }

        /* --- modo Pitágoras --- */
        var n = S.entero(v.n, 2, 400, 'El radicand');
        var L = sumaCuadrados(n);
        var raiz = Math.sqrt(n);
        var perf = S.esCuadradoPerfecto(n);

        /* cadena de triángulos rectángulos */
        var A = { x: 0, y: 0 }, cur = { x: L[0], y: 0 }, tri = [], j;
        for (j = 1; j < L.length; j++) {
          var mod = Math.sqrt(cur.x * cur.x + cur.y * cur.y);
          var px = -cur.y / mod, py = cur.x / mod;
          var nx = { x: cur.x + px * L[j], y: cur.y + py * L[j] };
          tri.push({ base: cur, punta: nx, cat: L[j], hip: Math.sqrt(nx.x * nx.x + nx.y * nx.y) });
          cur = nx;
        }

        /* escala y dibujo */
        var Wp = 1040, Hp = 520, mL = 80, mB = 90, mT = 70;
        var xs = [0, raiz + 0.6, cur.x], ys = [0, cur.y];
        tri.forEach(function (t) { xs.push(t.punta.x); ys.push(t.punta.y); });
        xs.push(L[0]);
        var xmin = Math.min.apply(null, xs) - 0.4, xmax = Math.max.apply(null, xs) + 0.6;
        var ymax = Math.max.apply(null, ys) + 0.6;
        var esc = Math.min((Wp - mL - 60) / (xmax - xmin), (Hp - mB - mT) / Math.max(1, ymax));
        function PX(x) { return mL + (x - xmin) * esc; }
        function PY(y) { return Hp - mB - y * esc; }

        var g = '';
        g += S.txt(Wp / 2, 40, 'Construcció de √' + n + ' amb triangles rectangles', { size: 21, weight: '700', fill: COL.azulOsc });
        g += S.line(PX(xmin), PY(0), PX(xmax), PY(0), COL.eje, 2.6);
        g += S.poly([[PX(xmax), PY(0)], [PX(xmax) - 16, PY(0) - 8], [PX(xmax) - 16, PY(0) + 8]], COL.eje, COL.eje);
        for (j = Math.ceil(xmin); j <= xmax; j++) {
          g += S.line(PX(j), PY(0) - 8, PX(j), PY(0) + 8, COL.gris, 1.8);
          g += S.txt(PX(j), PY(0) + 32, String(j), { size: 17, fill: COL.gris });
        }
        /* primer triángulo */
        if (L.length > 1) {
          g += S.poly([[PX(0), PY(0)], [PX(L[0]), PY(0)], [PX(tri[0].punta.x), PY(tri[0].punta.y)]],
            'rgba(25,118,210,.10)', COL.azul, 2.4);
        }
        tri.forEach(function (t, i2) {
          g += S.line(PX(0), PY(0), PX(t.punta.x), PY(t.punta.y), COL.azulOsc, 2.6);
          g += S.line(PX(t.base.x), PY(t.base.y), PX(t.punta.x), PY(t.punta.y), COL.verde, 2.6);
          g += S.circle(PX(t.punta.x), PY(t.punta.y), 7, COL.verde, '#fff', 2);
          if (i2 === tri.length - 1) {
            g += '<foreignObject x="' + (PX(t.punta.x) - 60) + '" y="' + (PY(t.punta.y) - 54) + '" width="140" height="44">' +
              '<div xmlns="http://www.w3.org/1999/xhtml" style="font-size:19px;color:' + COL.azulOsc + '">' +
              '<span data-tex="' + S.esc('\\sqrt{' + n + '}') + '"></span></div></foreignObject>';
          }
        });
        /* arco final hasta el eje */
        var rp = raiz * esc;
        g += S.path('M ' + PX(cur.x) + ' ' + PY(cur.y) + ' A ' + rp + ' ' + rp + ' 0 0 1 ' + PX(raiz) + ' ' + PY(0),
          COL.rojo, 2, 'none', '6 5');
        g += S.circle(PX(raiz), PY(0), 9, COL.rojo, '#fff', 2.4);
        g += S.txt(PX(raiz), PY(0) - 22, '√' + n + ' ≈ ' + nc(raiz, 4), { size: 19, fill: COL.rojo, weight: '700' });

        var pasosTex = L.map(function (a) { return a + '^2'; }).join(' + ');
        var h2 = S.resultado(K('\\sqrt{' + n + '} \\approx ' + kf(raiz, 8)), perf ? 'arrel exacta' : 'arrel irracional, però construible amb regla i compàs');
        h2 += S.kvs(['Descomposició: $' + n + ' = ' + pasosTex + '$',
          'Triangles necessaris: <b>' + Math.max(1, L.length - 1) + '</b>',
        perf ? S.badge('nombre enter', 'no') : S.badge('irracional', 'si')]);
        h2 += S.svgWrap(g, Wp, Hp, 'Cadena de triangles rectangles que construeix l\'arrel de ' + n,
          'Cada triangle usa com a base la hipotenusa de l\'anterior; l\'arc final porta l\'última hipotenusa a la recta real.');
        h2 += S.paso(1, 'Es descompon el radicand en suma de quadrats: $' + n + ' = ' + pasosTex + '$.', 'ap-paso-clave');
        h2 += S.paso(2, 'Amb els dos primers quadrats es construeix un triangle rectangle de catets $' + L[0] + '$ i $' + (L[1] || 0) +
          '$ recolzat en la recta. Pel teorema de Pitàgores la seva hipotenusa mesura $\\sqrt{' + (L[0] * L[0] + (L[1] ? L[1] * L[1] : 0)) + '}$.');
        if (L.length > 2) h2 += S.paso(3, 'Cada quadrat que queda s\'usa com a catet d\'un triangle nou aixecat sobre la hipotenusa anterior. Al final la hipotenusa mesura exactament $\\sqrt{' + n + '}$.');
        h2 += S.paso(L.length > 2 ? 4 : 3, 'Amb el compàs centrat en l\'origen i radi aquesta hipotenusa s\'emporta la mesura a la recta: el punt de tall és $\\sqrt{' + n + '}$, situat exactament, no aproximadament.');
        h2 += S.tabla(['Triangle', 'Catets', 'Hipotenusa'],
          tri.map(function (t, i3) {
            var hipAnt = i3 === 0 ? L[0] : tri[i3 - 1].hip;
            return [String(i3 + 1),
              K((i3 === 0 ? String(L[0]) : '\\sqrt{' + Math.round(hipAnt * hipAnt) + '}') + ' \\text{ i } ' + t.cat),
              K('\\sqrt{' + Math.round(t.hip * t.hip) + '} \\approx ' + kf(t.hip, 6))];
          }));
        h2 += '<div class="mx-info">Conclusió important: els irracionals no són «nombres aproximats». $\\sqrt{' + n + '}$ té un lloc exacte en la recta, i aquest lloc es pot trobar amb regla i compàs.</div>';
        return h2;
      });
  };

  /* ==================================================================
     APARTADO 4 · INTERVALOS, SEMIRRECTAS Y ENTORNOS
     ================================================================== */

  var INF = Infinity;

  /* Lee un extremo de intervalo: número, fracción, constante o infinito */
  function extremo(t, nombre) {
    var s = String(t).trim().toLowerCase().replace(/\s/g, '').replace(/−/g, '-');
    if (/^[+]?(inf|infinito|infinit|infinity|oo|∞)$/.test(s)) return INF;
    if (/^-(inf|infinito|infinit|infinity|oo|∞)$/.test(s)) return -INF;
    return S.valorSimbolico(s).v;
  }

  /* Lee un intervalo escrito como [a,b], (a,b), (a,b], [a,b), con
     -inf y +inf admitidos. Devuelve {a,b,ai,bi} donde ai/bi indican
     si el extremo está incluido.                                     */
  function intervaloTxt(s, nombre) {
    var t = String(s).trim().replace(/\s/g, '').replace(/−/g, '-');
    var m = t.match(/^([\[\(\]])(.+)([\]\)\[])$/);
    var par = m ? m[2].split(m[2].indexOf(';') >= 0 ? ';' : ',') : [];
    if (par.length !== 2 || !par[0] || !par[1]) throw Error((nombre || 'L\'interval') + ' s\'escriu amb claudàtors o parèntesis, els dos extrems i una coma: ' +
      '[-2,3) · (0,5] · [1;7] · (-inf,4]. Si uses decimals, escriu-los amb punt o separa\'ls amb punt i coma: (1.5,2.5) o (1,5;2,5).');
    var a = extremo(par[0]), b = extremo(par[1]);
    var ai = m[1] === '[', bi = m[3] === ']';
    if (!Number.isFinite(a) && ai) throw Error('L\'infinit mai no s\'inclou: escriu $(-\\infty$ amb parèntesi, no amb claudàtor.');
    if (!Number.isFinite(b) && bi) throw Error('L\'infinit mai no s\'inclou: escriu $+\\infty)$ amb parèntesi, no amb claudàtor.');
    if (a > b) throw Error((nombre || 'L\'interval') + ' té l\'extrem esquerre més gran que el dret. Escriu primer el menor: [-2,3), no [3,-2).');
    if (a === b && !(ai && bi)) throw Error('Si els dos extrems són iguals, l\'interval només pot ser $[a,a] = \\{a\\}$; escrit amb parèntesi és el conjunt buit.');
    return { a: a, b: b, ai: ai, bi: bi };
  }

  function intTex(I) {
    if (!I) return '\\varnothing';
    var iz = Number.isFinite(I.a) ? (I.ai ? '[' : '(') + kf(I.a, 6) : '(-\\infty';
    var de = Number.isFinite(I.b) ? kf(I.b, 6) + (I.bi ? ']' : ')') : '+\\infty)';
    return iz + ',\\, ' + de;
  }
  function conjTex(I) {
    if (!I) return '\\varnothing';
    if (!Number.isFinite(I.a) && !Number.isFinite(I.b)) return '\\mathbb{R}';
    if (!Number.isFinite(I.a)) return '\\{x \\in \\mathbb{R} \\;:\\; x ' + (I.bi ? '\\le' : '<') + ' ' + kf(I.b, 6) + '\\}';
    if (!Number.isFinite(I.b)) return '\\{x \\in \\mathbb{R} \\;:\\; x ' + (I.ai ? '\\ge' : '>') + ' ' + kf(I.a, 6) + '\\}';
    return '\\{x \\in \\mathbb{R} \\;:\\; ' + kf(I.a, 6) + ' ' + (I.ai ? '\\le' : '<') + ' x ' +
      (I.bi ? '\\le' : '<') + ' ' + kf(I.b, 6) + '\\}';
  }
  function pertenece(I, x) {
    if (!I) return false;
    var ok1 = Number.isFinite(I.a) ? (I.ai ? x >= I.a : x > I.a) : true;
    var ok2 = Number.isFinite(I.b) ? (I.bi ? x <= I.b : x < I.b) : true;
    return ok1 && ok2;
  }
  /* Ventana de dibujo razonable cuando hay infinitos */
  function ventana(lista) {
    var vs = [];
    lista.forEach(function (I) {
      if (!I) return;
      if (Number.isFinite(I.a)) vs.push(I.a);
      if (Number.isFinite(I.b)) vs.push(I.b);
    });
    if (!vs.length) vs = [-5, 5];
    var lo = Math.min.apply(null, vs), hi = Math.max.apply(null, vs);
    if (hi - lo < 1) { lo -= 2; hi += 2; }
    var m = (hi - lo) * 0.35;
    return { lo: lo - m, hi: hi + m };
  }
  /* Tramos y puntos para pintar un intervalo en la recta real */
  function dibuja(I, col, alto, ven) {
    if (!I) return { tramos: [], puntos: [] };
    var a = Number.isFinite(I.a) ? I.a : ven.lo, b = Number.isFinite(I.b) ? I.b : ven.hi;
    var pt = [];
    if (Number.isFinite(I.a)) pt.push({ x: I.a, tex: kf(I.a, 4), col: col, hueco: !I.ai });
    if (Number.isFinite(I.b)) pt.push({ x: I.b, tex: kf(I.b, 4), col: col, hueco: !I.bi, arriba: false });
    return { tramos: [{ a: a, b: b, col: col === COL.azul ? 'rgba(25,118,210,.22)' : 'rgba(46,125,50,.22)', alto: alto || 20 }], puntos: pt };
  }

  /* ---------------- 4.1 intervalos -------------------------------- */
  R.intervalos = function (node) {
    S.shell(node, 'Intervals i semirectes',
      'Tria el tipus d\'interval, els seus extrems i un punt de prova: l\'applet escriu les tres notacions i dibuixa el conjunt en la recta. ' +
      'Format d\'entrada: els <b>extrems</b> i el <b>punt de prova</b> són nombres (admet coma decimal, per exemple <code>2,5</code>). ' +
      'Exemple: tipus «semiobert per l\'esquerra» amb extrems <code>-1</code> i <code>4</code> dona $(-1, 4]$.',
      [{
        id: 'tipo', label: 'Tipus', type: 'select', value: 'semiIzq', options: [
          { value: 'abierto', label: 'obert (a, b)' },
          { value: 'cerrado', label: 'tancat [a, b]' },
          { value: 'semiIzq', label: 'semiobert per l\'esquerra (a, b]' },
          { value: 'semiDer', label: 'semiobert per la dreta [a, b)' },
          { value: 'menor', label: 'semirecta (−∞, b)' },
          { value: 'menorIg', label: 'semirecta (−∞, b]' },
          { value: 'mayor', label: 'semirecta (a, +∞)' },
          { value: 'mayorIg', label: 'semirecta [a, +∞)' }]
      },
      { id: 'a', label: 'Extrem a', type: 'number', value: -1, min: -100, max: 100, step: 0.5 },
      { id: 'b', label: 'Extrem b', type: 'number', value: 4, min: -100, max: 100, step: 0.5 },
      { id: 'x', label: 'Punt de prova', type: 'number', value: 4, min: -100, max: 100, step: 0.5 },
      {
        type: 'presets', list: [
          { label: '[1, 7)', apply: function (c) { c.tipo.value = 'semiDer'; c.a.value = 1; c.b.value = 7; c.x.value = 7; } },
          { label: '(−3, 5)', apply: function (c) { c.tipo.value = 'abierto'; c.a.value = -3; c.b.value = 5; c.x.value = 0; } },
          { label: '(2, 8]', apply: function (c) { c.tipo.value = 'semiIzq'; c.a.value = 2; c.b.value = 8; c.x.value = 8; } },
          { label: '(−∞, 6)', apply: function (c) { c.tipo.value = 'menor'; c.a.value = 0; c.b.value = 6; c.x.value = 6; } },
          { label: 'edat ≤ 18', apply: function (c) { c.tipo.value = 'menorIg'; c.a.value = 0; c.b.value = 18; c.x.value = 18; } },
          { label: 'percentatge > 26 %', apply: function (c) { c.tipo.value = 'mayor'; c.a.value = 26; c.b.value = 100; c.x.value = 26; } }
        ]
      }],
      function (v) {
        var a = S.real(v.a, -1000, 1000, 'L\'extrem a');
        var b = S.real(v.b, -1000, 1000, 'L\'extrem b');
        var x = S.real(v.x, -1000, 1000, 'El punt de prova');
        var t = v.tipo, I;
        if (t === 'menor') I = { a: -INF, b: b, ai: false, bi: false };
        else if (t === 'menorIg') I = { a: -INF, b: b, ai: false, bi: true };
        else if (t === 'mayor') I = { a: a, b: INF, ai: false, bi: false };
        else if (t === 'mayorIg') I = { a: a, b: INF, ai: true, bi: false };
        else {
          if (a >= b) throw Error('Per a un interval fitat cal que l\'extrem a sigui més petit que b. Prova amb a = -1 i b = 4.');
          I = { a: a, b: b, ai: (t === 'cerrado' || t === 'semiDer'), bi: (t === 'cerrado' || t === 'semiIzq') };
        }

        var ven = ventana([I]);
        var d = dibuja(I, COL.azul, 24, ven);
        var dentro = pertenece(I, x);
        var acotado = Number.isFinite(I.a) && Number.isFinite(I.b);

        var h = S.resultado(K(intTex(I)), 'notació d\'interval');
        h += S.kvs(['Notació de conjunt: $' + conjTex(I) + '$',
          'Extrem esquerre: ' + (Number.isFinite(I.a) ? (I.ai ? 'inclòs' : 'exclòs') : 'no hi ha'),
          'Extrem dret: ' + (Number.isFinite(I.b) ? (I.bi ? 'inclòs' : 'exclòs') : 'no hi ha'),
          acotado ? 'Amplitud: $' + kf(I.b - I.a, 6) + '$' : 'Amplitud: infinita']);

        d.puntos.push({ x: x, tex: 'x = ' + kf(x, 4), col: dentro ? COL.verde : COL.rojo });
        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 320, paso: (ven.hi - ven.lo) / 10, dec: 1,
          tramos: d.tramos, puntos: d.puntos,
          titulo: (t === 'abierto' ? 'Interval obert' : t === 'cerrado' ? 'Interval tancat' : t.indexOf('semi') === 0 ? 'Interval semiobert' : 'Semirecta'),
          cap: 'Un punt <b>ple</b> indica extrem inclòs i un punt <b>buit</b>, extrem exclòs. ' +
            'Les semirectes es dibuixen amb la fletxa: l\'infinit no és un nombre, així que mai no s\'inclou.'
        });

        h += S.resultado(S.badge(dentro ? 'sí que pertany' : 'no pertany', dentro ? 'si' : 'no'),
          'és $x = ' + kf(x, 4) + '$ en $' + intTex(I) + '$?');
        h += S.paso(1, 'Comprovar la pertinença és comprovar les desigualtats: ' +
          (Number.isFinite(I.a) ? '$' + kf(x, 4) + ' ' + (I.ai ? '\\ge' : '>') + ' ' + kf(I.a, 4) + '$ és ' + (Number.isFinite(I.a) ? ((I.ai ? x >= I.a : x > I.a) ? '<b>cert</b>' : '<b>fals</b>') : '') + '. ' : '') +
          (Number.isFinite(I.b) ? '$' + kf(x, 4) + ' ' + (I.bi ? '\\le' : '<') + ' ' + kf(I.b, 4) + '$ és ' + ((I.bi ? x <= I.b : x < I.b) ? '<b>cert</b>' : '<b>fals</b>') + '.' : ''), 'ap-paso-clave');
        if (acotado) {
          var c0 = (I.a + I.b) / 2, r0 = (I.b - I.a) / 2;
          h += S.paso(2, 'Punt mitjà: $\\dfrac{' + kf(I.a, 4) + ' + ' + kf(I.b, 4) + '}{2} = ' + kf(c0, 6) +
            '$; semiamplitud: $\\dfrac{' + kf(I.b, 4) + ' - ' + kf(I.a, 4) + '}{2} = ' + kf(r0, 6) + '$.');
          h += S.paso(3, (I.ai || I.bi)
            ? 'Només els intervals <b>oberts</b> es poden escriure com a entorn. Aquest no ho és, perquè algun extrem està inclòs.'
            : 'Com que és obert, es pot escriure com a entorn: $' + intTex(I) + ' = E(' + kf(c0, 6) + ',\\, ' + kf(r0, 6) + ')$, ' +
            'i també amb valor absolut: $|x - ' + kf(c0, 6) + '| < ' + kf(r0, 6) + '$.');
        } else {
          h += S.paso(2, 'Una semirecta no està fitada per una banda, així que no té punt mitjà ni amplitud finita. Amb desigualtats s\'escriu $' + conjTex(I) + '$.');
        }
        h += '<div class="mx-info">Tota la recta s\'escriu $\\mathbb{R} = (-\\infty, +\\infty)$, i es descompon en $\\mathbb{R} = (-\\infty, 0) \\cup \\{0\\} \\cup (0, +\\infty)$.</div>';
        return h;
      });
  };

  /* ---------------- 4.2 operaIntervalos --------------------------- */
  R.operaIntervalos = function (node) {
    S.shell(node, 'Unió i intersecció d\'intervals',
      'Escriu dos intervals i l\'applet en calcula la intersecció i la unió, amb dibuix i explicació. ' +
      'Format d\'entrada: claudàtor o parèntesi, els dos extrems separats per una coma i el tancament: <code>[-2,3)</code>, <code>(0,5]</code>, <code>(-inf,4]</code>. ' +
      'Per a decimals, usa punt o separa amb punt i coma: <code>(1.5,2.5)</code>. Exemple: <code>[-2,3)</code> i <code>(1,5]</code>.',
      [{ id: 'A', label: 'Interval A', type: 'text', value: '[-2,3)', ancho: '150px' },
      { id: 'B', label: 'Interval B', type: 'text', value: '(1,5]', ancho: '150px' },
      {
        type: 'presets', list: [
          { label: '[-2,3) y (1,5]', apply: function (c) { c.A.value = '[-2,3)'; c.B.value = '(1,5]'; } },
          { label: 'disjunts', apply: function (c) { c.A.value = '[-4,-1)'; c.B.value = '(2,6]'; } },
          { label: 'encaixats', apply: function (c) { c.A.value = '[0,10]'; c.B.value = '(2,4)'; } },
          { label: 'enganxats', apply: function (c) { c.A.value = '[0,2)'; c.B.value = '[2,5)'; } },
          { label: 'amb semirectes', apply: function (c) { c.A.value = '(-inf,1]'; c.B.value = '(-3,inf)'; } }
        ]
      }],
      function (v) {
        var A = intervaloTxt(v.A, 'L\'interval A'), B = intervaloTxt(v.B, 'L\'interval B');

        /* intersección: se queda el mayor de los extremos izquierdos y
           el menor de los derechos, con el criterio más restrictivo   */
        var li, lic;
        if (A.a > B.a) { li = A.a; lic = A.ai; }
        else if (B.a > A.a) { li = B.a; lic = B.ai; }
        else { li = A.a; lic = A.ai && B.ai; }
        var ld, ldc;
        if (A.b < B.b) { ld = A.b; ldc = A.bi; }
        else if (B.b < A.b) { ld = B.b; ldc = B.bi; }
        else { ld = A.b; ldc = A.bi && B.bi; }
        var inter = null;
        if (li < ld || (li === ld && lic && ldc)) inter = { a: li, b: ld, ai: lic, bi: ldc };

        /* unión: un solo trozo si se solapan o se tocan cerrando */
        var solapan = !!inter || (A.b === B.a && (A.bi || B.ai)) || (B.b === A.a && (B.bi || A.ai));
        var uni = null, dos = null;
        if (solapan) {
          var ui, uic;
          if (A.a < B.a) { ui = A.a; uic = A.ai; }
          else if (B.a < A.a) { ui = B.a; uic = B.ai; }
          else { ui = A.a; uic = A.ai || B.ai; }
          var ud, udc;
          if (A.b > B.b) { ud = A.b; udc = A.bi; }
          else if (B.b > A.b) { ud = B.b; udc = B.bi; }
          else { ud = A.b; udc = A.bi || B.bi; }
          uni = { a: ui, b: ud, ai: uic, bi: udc };
        } else {
          dos = A.a < B.a ? [A, B] : [B, A];
        }

        var ven = ventana([A, B]);
        var dA = dibuja(A, COL.azul, 22, ven), dB = dibuja(B, COL.verde, 22, ven);

        var h = S.kvs(['$A = ' + intTex(A) + '$', '$B = ' + intTex(B) + '$',
          '$A \\cap B = ' + intTex(inter) + '$',
          '$A \\cup B = ' + (uni ? intTex(uni) : intTex(dos[0]) + ' \\cup ' + intTex(dos[1])) + '$']);

        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 330, paso: (ven.hi - ven.lo) / 10, dec: 1,
          tramos: [{ a: dA.tramos[0].a, b: dA.tramos[0].b, col: 'rgba(25,118,210,.28)', alto: 30 },
          { a: dB.tramos[0].a, b: dB.tramos[0].b, col: 'rgba(46,125,50,.30)', alto: 14 }],
          puntos: dA.puntos.concat(dB.puntos),
          titulo: 'A en blau (banda ampla) i B en verd (banda estreta)',
          cap: 'On se superposen les dues bandes hi ha la <b>intersecció</b>; tot el que cobreix almenys una d\'elles és la <b>unió</b>.'
        });

        var tramosRes = [];
        if (inter) tramosRes.push({ a: Number.isFinite(inter.a) ? inter.a : ven.lo, b: Number.isFinite(inter.b) ? inter.b : ven.hi, col: 'rgba(198,40,40,.30)', alto: 30 });
        (uni ? [uni] : dos).forEach(function (P) {
          tramosRes.push({ a: Number.isFinite(P.a) ? P.a : ven.lo, b: Number.isFinite(P.b) ? P.b : ven.hi, col: 'rgba(224,123,0,.22)', alto: 14 });
        });
        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 320, paso: (ven.hi - ven.lo) / 10, dec: 1,
          tramos: tramosRes,
          puntos: (inter ? dibuja(inter, COL.rojo, 20, ven).puntos : []),
          titulo: 'Resultat: intersecció (vermell) i unió (taronja)',
          cap: inter ? 'La intersecció $' + intTex(inter) + '$ són els nombres que compleixen <b>les dues</b> condicions alhora.'
            : 'La intersecció és buida: cap nombre no compleix les dues condicions alhora.'
        });

        h += S.paso(1, 'Per a la <b>intersecció</b> es pren el més gran dels extrems esquerres i el més petit dels drets. ' +
          'Si un extrem coincideix en els dos intervals, només s\'inclou quan l\'inclouen tots dos.', 'ap-paso-clave');
        h += S.paso(2, inter
          ? 'Aquí: esquerre $= \\max(' + kf(A.a, 4) + ', ' + kf(B.a, 4) + ')$ i dret $= \\min(' + kf(A.b, 4) + ', ' + kf(B.b, 4) +
          ')$, per tant $A \\cap B = ' + intTex(inter) + '$.'
          : 'Aquí el més gran dels extrems esquerres queda a la dreta del més petit dels drets, així que no hi ha cap nombre comú: $A \\cap B = \\varnothing$.');
        h += S.paso(3, 'Per a la <b>unió</b> es comprova primer si els intervals se solapen o es toquen. ' +
          (uni ? 'Aquí sí, així que la unió és un únic interval: $' + intTex(uni) + '$.'
            : 'Aquí no, així que la unió queda com a dos trossos separats i cal escriure-la amb el símbol $\\cup$: $' +
            intTex(dos[0]) + ' \\cup ' + intTex(dos[1]) + '$.'), 'ap-paso-clave');
        h += S.tabla(['Nombre de prova', 'és a A?', 'és a B?', 'en $A \\cap B$?', 'en $A \\cup B$?'],
          [A.a, B.a, inter ? (Number.isFinite(inter.a) && Number.isFinite(inter.b) ? (inter.a + inter.b) / 2 : inter.a) : (Number.isFinite(A.b) ? A.b : 0), B.b]
            .filter(function (z) { return Number.isFinite(z); })
            .map(function (z) {
              var eA = pertenece(A, z), eB = pertenece(B, z);
              return [K(kf(z, 4)), S.badge(eA ? 'sí' : 'no', eA ? 'si' : 'no'), S.badge(eB ? 'sí' : 'no', eB ? 'si' : 'no'),
                S.badge(eA && eB ? 'sí' : 'no', eA && eB ? 'si' : 'no'), S.badge(eA || eB ? 'sí' : 'no', eA || eB ? 'si' : 'no')];
            }));
        h += '<div class="mx-info">Truc de lectura: <b>intersecció</b> es tradueix per «i» (les dues coses alhora) i <b>unió</b> per «o» (almenys una de les dues). ' +
          'Els extrems són els que provoquen més errors: fixa\'t sempre en si el punt hi entra o no.</div>';
        return h;
      });
  };

  /* ---------------- 4.3 entornos ---------------------------------- */
  R.entornos = function (node) {
    S.shell(node, 'Entorns i entorns reduïts',
      'Passa d\'entorn a interval i d\'interval a entorn, i comprova si un nombre és dins de l\'entorn. ' +
      'Format d\'entrada: el <b>centre</b> admet enters, decimals amb coma i fraccions (<code>6,5</code>, <code>-7/2</code>); el <b>radi</b> és positiu. ' +
      'L\'<b>interval</b> s\'escriu amb parèntesis: <code>(3,10)</code>. Exemple: centre <code>5</code> i radi <code>2</code> donen $(3, 7)$.',
      [{ id: 'a', label: 'Centre a', type: 'text', value: '5', ancho: '120px' },
      { id: 'r', label: 'Radi r', type: 'number', value: 2, min: 0.1, max: 500, step: 0.5 },
      { id: 'red', label: 'Entorn reduït', type: 'check', value: false },
      { id: 'x', label: 'Nombre de prova', type: 'number', value: 5, min: -1000, max: 1000, step: 0.25 },
      { id: 'iv', label: 'Interval a convertir', type: 'text', value: '(3,10)', ancho: '150px' },
      {
        type: 'presets', list: [
          { label: 'E(5, 2)', apply: function (c) { c.a.value = '5'; c.r.value = 2; c.x.value = 6; } },
          { label: 'E(2, 4)', apply: function (c) { c.a.value = '2'; c.r.value = 4; c.x.value = -2; } },
          { label: 'E(−10; 0,001)', apply: function (c) { c.a.value = '-10'; c.r.value = 0.001; c.x.value = -10; } },
          { label: 'reduït en 5', apply: function (c) { c.a.value = '5'; c.r.value = 2; c.red.checked = true; c.x.value = 5; } },
          { label: 'interval (−8,1)', apply: function (c) { c.iv.value = '(-8,1)'; } }
        ]
      }],
      function (v) {
        var A = S.valorSimbolico(v.a);
        var a = A.v;
        var r = S.real(v.r, 0.0001, 10000, 'El radi');
        var x = S.real(v.x, -100000, 100000, 'El nombre de prova');
        var red = !!v.red;

        var I = { a: a - r, b: a + r, ai: false, bi: false };
        var dentro = pertenece(I, x) && !(red && x === a);

        var h = S.resultado(K((red ? 'E^{*}(' : 'E(') + kf(a, 6) + ',\\, ' + kf(r, 6) + ') = ' +
          (red ? '(' + kf(a - r, 6) + ',\\, ' + kf(a, 6) + ') \\cup (' + kf(a, 6) + ',\\, ' + kf(a + r, 6) + ')' : intTex(I))),
          'entorn ' + (red ? 'reduït ' : '') + 'de centre $' + kf(a, 6) + '$ i radi $' + kf(r, 6) + '$');
        h += S.kvs(['Amb desigualtats: $' + (red ? '0 < |x - ' + kf(a, 6) + '| < ' + kf(r, 6) : '|x - ' + kf(a, 6) + '| < ' + kf(r, 6)) + '$',
          'Notació de conjunt: $' + (red ? '\\{x \\in \\mathbb{R} : 0 < |x - ' + kf(a, 6) + '| < ' + kf(r, 6) + '\\}' : conjTex(I)) + '$',
          'Amplitud: $2r = ' + kf(2 * r, 6) + '$',
          'Extrems: $a - r = ' + kf(a - r, 6) + '$ i $a + r = ' + kf(a + r, 6) + '$']);

        var ven = ventana([I]);
        var puntos = [{ x: a - r, tex: 'a-r', col: COL.azul, hueco: true, arriba: false },
        { x: a + r, tex: 'a+r', col: COL.azul, hueco: true, arriba: false },
        { x: a, tex: 'a = ' + kf(a, 4), col: red ? COL.rojo : COL.azulOsc, hueco: red },
        { x: x, tex: 'x = ' + kf(x, 4), col: dentro ? COL.verde : COL.rojo, arriba: false }];
        h += S.rectaReal({
          min: ven.lo, max: ven.hi, W: 1050, H: 330, paso: (ven.hi - ven.lo) / 10, dec: 2,
          tramos: red
            ? [{ a: a - r, b: a, col: 'rgba(25,118,210,.22)', alto: 24 }, { a: a, b: a + r, col: 'rgba(25,118,210,.22)', alto: 24 }]
            : [{ a: a - r, b: a + r, col: 'rgba(25,118,210,.22)', alto: 24 }],
          puntos: puntos,
          titulo: (red ? 'Entorn reduït' : 'Entorn') + ' de centre ' + nc(a, 4) + ' i radi ' + nc(r, 4),
          cap: 'L\'entorn és el compàs: es punxa al centre i s\'obre el radi. ' + (red ? 'En l\'entorn reduït el mateix centre es treu: el punt queda buit.' : 'Els extrems queden buits perquè l\'entorn és un interval obert.')
        });
        h += S.resultado(S.badge(dentro ? 'sí que és dins de l\'entorn' : 'no és dins de l\'entorn', dentro ? 'si' : 'no'),
          'compleix $x = ' + kf(x, 4) + '$ la condició de distància?');
        h += S.paso(1, 'Definició: $E(a, r)$ són els nombres que disten de $a$ <b>menys que</b> $r$, és a dir $|x - a| < r$.', 'ap-paso-clave');
        h += S.paso(2, 'Sense el valor absolut: $-r < x - a < r$, i sumant $a$ queda $a - r < x < a + r$, o sigui l\'interval obert $' + intTex(I) + '$.');
        h += S.paso(3, 'Aquí $|' + kf(x, 4) + ' - ' + kf(a, 4) + '| = ' + kf(Math.abs(x - a), 6) + '$, que ' +
          (Math.abs(x - a) < r ? 'sí' : 'no') + ' és més petit que el radi $' + kf(r, 4) + '$.' +
          (red ? ' A més, en l\'entorn reduït cal exigir $x \\neq a$.' : ''));
        h += S.paso(4, 'L\'<b>entorn reduït</b> $E^{*}(a, r)$ és l\'entorn sense el seu centre: $E(a,r) - \\{a\\}$. Es fa servir moltíssim en els límits, ' +
          'on interessa el que passa <b>a prop</b> d\'un punt però no <b>al</b> punt.');

        /* Camino inverso: de intervalo a entorno */
        var J = intervaloTxt(v.iv, 'L\'interval a convertir');
        if (!Number.isFinite(J.a) || !Number.isFinite(J.b)) {
          h += '<div class="mx-info">Una semirecta no es pot escriure com a entorn: els entorns són sempre intervals fitats i oberts.</div>';
          return h;
        }
        var c2 = (J.a + J.b) / 2, r2 = (J.b - J.a) / 2;
        h += S.resultado(K('E\\left(' + kf(c2, 6) + ',\\, ' + kf(r2, 6) + '\\right)'), 'l\'interval $' + intTex(J) + '$ escrit com a entorn');
        h += S.paso(5, 'Centre: el punt mitjà, $\\dfrac{' + kf(J.a, 4) + ' + ' + kf(J.b, 4) + '}{2} = ' + kf(c2, 6) + '$.');
        h += S.paso(6, 'Radi: la meitat de l\'amplitud, $\\dfrac{' + kf(J.b, 4) + ' - ' + kf(J.a, 4) + '}{2} = ' + kf(r2, 6) + '$.');
        if (J.ai || J.bi) h += S.paso(7, 'Compte: l\'interval que has escrit té algun extrem tancat, així que en rigor no és un entorn. ' +
          'Els entorns corresponen només a intervals oberts.', 'ap-paso-avi');
        h += '<div class="mx-info">Resum de traduccions: $E(a,r) = (a-r,\\, a+r) = \\{x : |x-a| < r\\}$ i, a l\'inrevés, $(b,c) = E\\left(\\dfrac{b+c}{2},\\, \\dfrac{c-b}{2}\\right)$.</div>';
        return h;
      });
  };

  S.extraA = true;
})();
