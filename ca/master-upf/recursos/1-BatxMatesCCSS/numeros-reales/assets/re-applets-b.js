/* =====================================================================
   re-applets-b.js · Tema 1 Números reales · 1.º Bachillerato Mates CCSS
   Ruta: 1-BatxMatesCCSS/numeros-reales/assets/re-applets-b.js

   MÓDULO B · apartados 5, 6 y 7:
     5 · Notación científica y sus operaciones
     6 · Aproximaciones y errores
     7 · Limitación de errores

   Claves registradas:
     notacion · operaNotacion · ordenMagnitud
     aproxima · errores · cifrasSignificativas
     cotas · propagacion

   Se carga DESPUÉS de re-applets.js y usa su API pública window.RE.
   Sin dependencias externas, ES5 conservador.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.RE;
  if (!S) { console.error('[reals] re-applets.js no carregat'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, nc = S.nc, kf = S.kf, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Repite un carácter n veces (los ceros de relleno de un desarrollo). */
  function rep(c, n) {
    var s = '';
    for (var i = 0; i < n; i++) s += c;
    return s;
  }

  /* Número con d decimales fijos, en texto español (coma decimal). */
  function nFix(v, d) { return Number(v).toFixed(d).replace('.', ','); }

  /* Lo mismo, pero listo para KaTeX (la coma se escribe {,}). */
  function tFix(v, d) { return Number(v).toFixed(d).replace('.', '{,}'); }

  /* Notación científica en LaTeX con la mantisa a dec decimales. */
  function ncTex(x, dec) {
    if (x === 0) return '0';
    var n = S.notCient(x, dec);
    return kf(n.m, dec === undefined ? 6 : dec) + ' \\cdot 10^{' + n.e + '}';
  }

  /* Desarrollo decimal completo de x, sin depender del formato flotante:
     se toman las cifras de la mantisa y se coloca la coma en su sitio.
     Devuelve null si el número tiene tantas cifras que no cabe. */
  function expande(x) {
    if (x === 0) return '0';
    var neg = x < 0;
    x = Math.abs(x);
    var e = Math.floor(Math.log10(x));
    var m = x / Math.pow(10, e);
    if (m >= 10) { m /= 10; e++; }
    if (m < 1) { m *= 10; e--; }
    var pr = m.toPrecision(12);
    if (Number(pr) >= 10) { m /= 10; e++; pr = m.toPrecision(12); }
    if (e > 24 || e < -24) return null;
    var s = pr.replace('.', '').replace(/0+$/, '');
    if (!s) s = '0';
    var ent, dec;
    if (e >= 0) {
      if (s.length <= e + 1) { ent = s + rep('0', e + 1 - s.length); dec = ''; }
      else { ent = s.slice(0, e + 1); dec = s.slice(e + 1); }
    } else {
      ent = '0';
      dec = rep('0', -e - 1) + s;
    }
    return (neg ? '-' : '') + S.mil(ent) + (dec ? ',' + dec : '');
  }

  /* Lectura de un número en cualquiera de los formatos admitidos:
     3,45e8   3,45*10^8   384400000   0,00072
     Se analiza aquí, con una expresión regular propia, para admitir sin
     ambigüedad mantisas que contienen las cifras 1 y 0 seguidas.        */
  function leeNC(txt, nombre) {
    var t = String(txt === undefined || txt === null ? '' : txt).trim();
    var aviso = (nombre || 'El nombre') + ' s\'escriu així: 3,45e8 (mantissa, la lletra e i l\'exponent), ' +
      '3,45*10^8 o bé en escriptura decimal, 0,00072.';
    if (!t) throw Error((nombre || 'El nombre') + ' no pot quedar buit. ' + aviso);
    var s = t.toLowerCase().replace(/[\s\u202F·×]/g, '').replace(/,/g, '.');
    var m = s.match(/^([+-]?\d*\.?\d+)(?:(?:e|\*?x?10\^?)([+-]?\d+))?$/);
    if (!m) throw Error('No entenc «' + t + '». ' + aviso);
    var mant = Number(m[1]);
    var exp = m[2] ? Number(m[2]) : 0;
    if (!Number.isFinite(mant) || Math.abs(exp) > 300) throw Error('No entenc «' + t + '». ' + aviso);
    var x = mant * Math.pow(10, exp);
    if (!Number.isFinite(x)) throw Error((nombre || 'El nombre') + ' és massa gran per a l\'applet.');
    return { x: x, mant: mant, exp: exp, nc: S.notCient(x) };
  }

  /* Número de decimales adecuado para rotular una recta cuyo paso es p. */
  function decSegun(p) {
    if (!Number.isFinite(p) || p <= 0) return 2;
    return Math.max(0, Math.min(8, 1 - Math.floor(Math.log10(p))));
  }

  /* Lista de números, uno por línea, con etiqueta opcional:
     «Población mundial = 8,1e9»                                        */
  function leeLista(txt, max) {
    var brutas = String(txt || '').split(/[\n;]+/);
    var lineas = [];
    brutas.forEach(function (l) { if (String(l).trim()) lineas.push(String(l).trim()); });
    if (lineas.length < 2) {
      throw Error('Escriu almenys dos nombres, un per línia. Format: ' +
        'etiqueta = valor, per exemple  Població mundial = 8,1e9');
    }
    if (max && lineas.length > max) throw Error('Com a màxim ' + max + ' nombres, perquè la figura es llegeixi bé.');
    return lineas.map(function (L) {
      var et = '', v = L, i = L.indexOf('=');
      if (i >= 0) { et = L.slice(0, i).trim(); v = L.slice(i + 1).trim(); }
      var n = leeNC(v, 'El valor «' + v + '»');
      if (n.x === 0) throw Error('El 0 no té ordre de magnitud: treu-lo de la llista.');
      return { et: et, txt: v, x: n.x, nc: S.notCient(n.x, 4), e: S.notCient(n.x).e };
    });
  }

  /* Cifras significativas de una expresión decimal escrita a mano.
     Reglas del apartado 6:
       · toda cifra distinta de 0 es significativa;
       · los ceros intermedios son significativos;
       · los ceros a la izquierda nunca lo son;
       · los ceros finales son significativos si hay parte decimal
         (indican precisión) y ambiguos en un entero como 30 000.
     Devuelve {cifras, marcas:[{c,clase}], ambiguo}                    */
  function analizaSig(txtBruto) {
    var t = String(txtBruto || '').trim().replace(/\s|\u202F/g, '').replace('.', ',');
    if (t.charAt(0) === '+' || t.charAt(0) === '-') t = t.slice(1);
    if (!/^\d*(,\d*)?$/.test(t) || !/\d/.test(t)) {
      throw Error('Escriu un nombre decimal amb coma i sense signes estranys. Exemples: 0,004070 · 65,00 · 30000 · 7,42');
    }
    var hayComa = t.indexOf(',') >= 0;
    var i, ch;
    var primera = -1;                      /* primera cifra distinta de 0 */
    for (i = 0; i < t.length; i++) { if (/[1-9]/.test(t.charAt(i))) { primera = i; break; } }
    if (primera < 0) {                     /* el número es 0 o 0,000     */
      return { cifras: 1, ambiguo: false, marcas: t.split('').map(function (c) {
        return { c: c, clase: c === ',' ? 'ap-cif-sep' : 'ap-cif-mudo' };
      }) };
    }
    var ultima = t.length - 1;             /* última cifra significativa  */
    var ambiguo = false;
    if (!hayComa) {
      while (ultima > primera && t.charAt(ultima) === '0') { ultima--; ambiguo = true; }
    }
    var marcas = [], cuenta = 0;
    for (i = 0; i < t.length; i++) {
      ch = t.charAt(i);
      if (ch === ',') { marcas.push({ c: ch, clase: 'ap-cif-sep' }); continue; }
      if (i >= primera && i <= ultima) { marcas.push({ c: ch, clase: 'ap-cif-sig' }); cuenta++; }
      else marcas.push({ c: ch, clase: 'ap-cif-mudo' });
    }
    return { cifras: cuenta, ambiguo: ambiguo, marcas: marcas };
  }

  function pintaCifras(an) {
    var h = '<div class="ap-cifras">';
    an.marcas.forEach(function (m) {
      h += '<span class="ap-cif ' + m.clase + '">' + S.esc(m.c) + '</span>';
    });
    return h + '</div>';
  }

  /* ==================================================================
     1 · APARTADO 5 · notación científica
     ================================================================== */

  /* ---------- 1.1 · paso de decimal a notación científica ---------- */
  R.notacion = function (node) {
    return S.shell(node, 'De l\'escriptura decimal a la notació científica',
      'Escriu un nombre en qualsevol d\'aquests formats: decimal habitual (<code>384400000</code> o ' +
      '<code>0,00072</code>) o ja en notació científica amb la lletra e (<code>6,022e23</code>) o amb ' +
      'potència (<code>6,022*10^23</code>). L\'applet localitza la mantissa i l\'exponent, compta ' +
      'els llocs que es desplaça la coma i retorna el desenvolupament decimal complet. ' +
      'Exemple d\'entrada: <code>0,000000091</code>.',
      [ { id: 'x', label: 'Nombre', type: 'text', value: '384400000', place: '384400000 · 0,00072 · 6,022e23', ancho: '260px' },
        { id: 'dec', label: 'Decimals de la mantissa', type: 'number', value: 4, min: 0, max: 8 },
        { type: 'presets', list: [
          { label: 'Distància a la Lluna (m)', title: '384 400 000 m', apply: function (c) { c.x.value = '384400000'; } },
          { label: 'Població mundial', title: '8 100 000 000 persones', apply: function (c) { c.x.value = '8100000000'; } },
          { label: 'PIB d\'Espanya (€)', title: '1 460 000 000 000 €', apply: function (c) { c.x.value = '1460000000000'; } },
          { label: 'Massa de l\'electró (kg)', title: '0,000…9109 kg', apply: function (c) { c.x.value = '9,109e-31'; } },
          { label: 'Mida d\'un àtom (m)', title: '0,0000000001 m', apply: function (c) { c.x.value = '0,0000000001'; } },
          { label: 'Nombre d\'Avogadro', title: '6,022·10^23', apply: function (c) { c.x.value = '6,022e23'; } }
        ] } ],
      function (v) {
        var dec = S.entero(v.dec, 0, 8, 'El nombre de decimals de la mantissa');
        var r = leeNC(v.x, 'El nombre');
        var x = r.x;
        if (x === 0) throw Error('El 0 no s\'escriu en notació científica: no té mantissa ni exponent.');
        var n = S.notCient(x, dec);
        var grande = n.e >= 0;

        var h = S.resultado(K(ncTex(x, dec)), 'notació científica de <span class="mx-mono">' + S.esc(String(v.x).trim()) + '</span>');

        h += S.kvs([
          'Mantissa: <b>' + nc(n.m, dec) + '</b>',
          'Exponent: <b>' + n.e + '</b>',
          'Ordre de magnitud: ' + K('10^{' + n.e + '}'),
          S.badge(grande ? 'nombre gran' : 'nombre petit', grande ? 'info' : 'avi')
        ]);

        /* La coma se desplaza tantos lugares como indica el exponente. */
        var lugares = Math.abs(n.e);
        h += S.paso(1, 'Es busca la <b>primera xifra diferent de zero</b> i es col·loca la coma just darrere: ' +
          'la mantissa ha de complir ' + K('1 \\le |m| < 10') + '. Aquí la mantissa és ' + K(tFix(n.m, dec)) + '.');
        h += S.paso(2, 'Es compta quants llocs s\'ha mogut la coma: <b>' + lugares + '</b> ' +
          (lugares === 1 ? 'lloc' : 'llocs') + ' cap a la <b>' + (grande ? 'esquerra' : 'dreta') + '</b>. ' +
          'Aquest nombre és l\'exponent, ' + (grande ? 'positiu' : 'negatiu') + ': ' + K('10^{' + n.e + '}') + '.');
        h += S.paso(3, 'S\'escriu el producte de la mantissa per la potència de deu: ' + KD(ncTex(x, dec)));

        var des = expande(x);
        h += '<div class="mx-info">Desenvolupament decimal: ' +
          (des ? '<b class="mx-mono">' + S.esc(des) + '</b>' : 'té ' + (Math.abs(n.e) + 1) +
            ' xifres, massa per escriure-ho aquí') +
          '. Comprovació de la volta enrere: es multiplica la mantissa per ' + K('10^{' + n.e + '}') +
          ', és a dir, es desplaça la coma ' + lugares + ' ' + (lugares === 1 ? 'lloc' : 'llocs') +
          ' cap a la ' + (grande ? 'dreta' : 'esquerra') + '.</div>';

        /* Tabla con órdenes vecinos, para ver la escala. */
        var filas = [];
        [-2, -1, 0, 1, 2].forEach(function (k) {
          var e2 = n.e + k;
          filas.push({
            celdas: [K('10^{' + e2 + '}'), K(tFix(n.m, dec) + ' \\cdot 10^{' + e2 + '}'),
              (k === 0 ? '<b>el teu nombre</b>' : (k < 0 ? Math.pow(10, -k) + ' vegades menor' : Math.pow(10, k) + ' vegades major'))],
            clase: k === 0 ? 'ap-hi' : ''
          });
        });
        h += S.tabla(['Ordre', 'Nombre', 'Comparació'], filas, { thPrimera: true });
        return h;
      });
  };

  /* ---------- 1.2 · operaciones en notación científica ---------- */
  R.operaNotacion = function (node) {
    return S.shell(node, 'Operacions en notació científica',
      'Escriu els dos nombres amb la lletra e: mantissa, <code>e</code>, exponent. ' +
      'Per exemple <code>5,24e6</code> significa ' + K('5{,}24 \\cdot 10^{6}') + '. ' +
      'També s\'admet <code>6,3*10^8</code> o l\'escriptura decimal <code>0,00072</code>. ' +
      'Tria l\'operació i observa els passos: en el producte i el quocient s\'opera amb mantises i exponents ' +
      'per separat; en la suma i la resta cal <b>igualar primer els exponents</b>.',
      [ { id: 'a', label: 'Primer nombre', type: 'text', value: '5,24e6', place: '5,24e6', ancho: '170px' },
        { id: 'op', label: 'Operació', type: 'select', value: '*', options: [
          { value: '+', label: '+  suma' }, { value: '-', label: '−  resta' },
          { value: '*', label: '·  producte' }, { value: '/', label: ':  quocient' } ] },
        { id: 'b', label: 'Segon nombre', type: 'text', value: '6,3e8', place: '6,3e8', ancho: '170px' },
        { id: 'dec', label: 'Decimals del resultat', type: 'number', value: 4, min: 0, max: 8 },
        { type: 'presets', list: [
          { label: '(5,24·10⁶)·(6,3·10⁸)', apply: function (c) { c.a.value = '5,24e6'; c.b.value = '6,3e8'; c.op.value = '*'; } },
          { label: '(5,24·10⁶):(6,3·10⁻⁸)', apply: function (c) { c.a.value = '5,24e6'; c.b.value = '6,3e-8'; c.op.value = '/'; } },
          { label: '5,83·10⁹ + 6,932·10¹²', apply: function (c) { c.a.value = '5,83e9'; c.b.value = '6,932e12'; c.op.value = '+'; } },
          { label: 'Deute : població', title: 'deute públic entre habitants', apply: function (c) { c.a.value = '1,57e12'; c.b.value = '4,85e7'; c.op.value = '/'; } },
          { label: 'Àtoms: 3,2·10⁻¹⁰ − 8·10⁻¹¹', apply: function (c) { c.a.value = '3,2e-10'; c.b.value = '8e-11'; c.op.value = '-'; } }
        ] } ],
      function (v) {
        var dec = S.entero(v.dec, 0, 8, 'El nombre de decimals del resultat');
        var A = leeNC(v.a, 'El primer nombre').x;
        var B = leeNC(v.b, 'El segon nombre').x;
        var op = String(v.op);
        if (op === '/' && B === 0) throw Error('No es pot dividir entre 0: canvia el segon nombre.');

        var na = S.notCient(A, dec), nb = S.notCient(B, dec);
        var r = S.opNC(A, B, op, dec);
        var simb = op === '*' ? '\\cdot' : (op === '/' ? ':' : op);

        var h = S.resultado(K(r.res.tex), 'resultat en notació científica');
        h += '<div class="mx-info">Plantejament: ' +
          KD('(' + kf(na.m, dec) + ' \\cdot 10^{' + na.e + '}) \\;' + simb + '\\; (' +
             kf(nb.m, dec) + ' \\cdot 10^{' + nb.e + '})') + '</div>';

        r.pasos.forEach(function (p, i) { h += S.paso(i + 1, p); });

        h += S.kvs([
          'Mantissa del resultat: <b>' + nc(r.res.m, dec) + '</b>',
          'Exponent: <b>' + r.res.e + '</b>',
          'Valor aproximat: <b>' + nc(r.x, Math.max(0, dec - r.res.e > 12 ? 12 : Math.max(0, dec - r.res.e))) + '</b>'
        ]);

        var aviso = (op === '+' || op === '-')
          ? 'En sumar o restar, el terme d\'exponent més petit gairebé desapareix si la diferència d\'exponents és gran: ' +
            'compara ' + K(kf(na.m, dec) + ' \\cdot 10^{' + na.e + '}') + ' amb ' +
            K(kf(nb.m, dec) + ' \\cdot 10^{' + nb.e + '}') + ' i fixa\'t en quant pesa cadascun.'
          : 'En el producte i el quocient l\'exponent final s\'obté sumant o restant exponents; ' +
            'si la mantissa se surt de l\'interval ' + K('[1,10)') + ' cal reajustar-la movent una unitat l\'exponent.';
        h += '<div class="mx-info">' + aviso + '</div>';
        return h;
      });
  };

  /* ---------- 1.3 · orden de magnitud y comparación ---------- */
  R.ordenMagnitud = function (node) {
    return S.shell(node, 'Ordre de magnitud i comparació de quantitats',
      'Escriu un nombre per línia, amb etiqueta opcional davant d\'un signe igual. ' +
      'Format: <code>Població mundial = 8,1e9</code>. També val escriure només el nombre, ' +
      'com <code>9,109e-31</code> o <code>0,00072</code>. Màxim 8 línies. ' +
      'L\'applet ordena les quantitats, calcula l\'ordre de magnitud i les col·loca en una escala ' +
      'logarítmica, on cada pas equival a multiplicar per 10.',
      [ { id: 'lista', label: 'Quantitats', type: 'textarea', rows: 6, ancho: '100%',
          value: 'Població d\'Espanya = 4,85e7\nPoblació mundial = 8,1e9\nPIB d\'Espanya (€) = 1,46e12\nDeute públic mundial (€) = 8,7e13\nMassa de l\'electró (kg) = 9,109e-31\nMida d\'un àtom (m) = 1e-10',
          place: 'Etiqueta = valor, un nombre per línia' },
        { type: 'presets', list: [
          { label: 'Economia', apply: function (c) { c.lista.value =
            'Salari mitjà anual (€) = 2,7e4\nPressupost d\'un ajuntament (€) = 3,5e8\nPIB d\'Espanya (€) = 1,46e12\nPIB mundial (€) = 9,8e13'; } },
          { label: 'Astronomia', apply: function (c) { c.lista.value =
            'Radi de la Terra (m) = 6,37e6\nDistància a la Lluna (m) = 3,844e8\nDistància al Sol (m) = 1,496e11\nAny llum (m) = 9,46e15'; } },
          { label: 'El molt petit', apply: function (c) { c.lista.value =
            'Mida d\'un àtom (m) = 1e-10\nMolècula d\'aigua (m) = 2,8e-10\nCromosoma (m) = 4e-6\nMassa de l\'electró (kg) = 9,109e-31'; } }
        ] } ],
      function (v) {
        var L = leeLista(v.lista, 8);
        var orden = L.slice().sort(function (p, q) { return Math.abs(p.x) - Math.abs(q.x); });
        var menor = orden[0], mayor = orden[orden.length - 1];
        var razon = Math.abs(mayor.x) / Math.abs(menor.x);

        var filas = orden.map(function (p) {
          var cif = p.e >= 0 ? String(p.e + 1) : '—';
          return [ S.esc(p.et || p.txt), K(ncTex(p.x, 3)), K('10^{' + p.e + '}'), cif ];
        });
        var h = S.tabla(['Quantitat', 'Notació científica', 'Ordre de magnitud', 'Xifres enteres'], filas, { thPrimera: true });

        h += S.resultado(K(ncTex(razon, 2)),
          'vegades major és «' + S.esc(mayor.et || mayor.txt) + '» que «' + S.esc(menor.et || menor.txt) + '»');

        /* Escala logarítmica: cada unidad de la recta es un factor 10. */
        var exps = orden.map(function (p) { return Math.log10(Math.abs(p.x)); });
        var mn = Math.floor(Math.min.apply(null, exps)) - 1;
        var mx = Math.ceil(Math.max.apply(null, exps)) + 1;
        var paso = Math.max(1, Math.ceil((mx - mn) / 12));
        var puntos = orden.map(function (p, i) {
          return { x: Math.log10(Math.abs(p.x)), tex: '10^{' + p.e + '}',
            col: i % 2 ? COL.morado : COL.rojo, arriba: i % 2 === 0 };
        });
        h += S.rectaReal({
          min: mn, max: mx, W: 1050, H: 300, paso: paso, dec: 0, puntos: puntos,
          titulo: 'Escala logarítmica: l\'eix marca l\'exponent de 10',
          label: 'Escala d\'ordres de magnitud',
          cap: 'Avançar una unitat cap a la dreta significa multiplicar per 10. Per això caben en un mateix dibuix ' +
               'la grandària d\'un àtom i el PIB mundial: el que es representa no és la quantitat, sinó el seu exponent.'
        });

        h += '<div class="mx-info">Comparar ordres de magnitud és més útil que comparar xifra a xifra: ' +
          'dues quantitats del mateix ordre són comparables, i una diferència de tres ordres significa que una és ' +
          'unes mil vegades més gran que l\'altra. Diferència d\'ordres entre els extrems de la llista: <b>' +
          (mayor.e - menor.e) + '</b>.</div>';
        return h;
      });
  };

  /* ==================================================================
     2 · APARTADO 6 · aproximaciones y errores
     ================================================================== */

  /* ---------- 2.1 · redondeo y truncamiento ---------- */
  R.aproxima = function (node) {
    return S.shell(node, 'Arrodoniment i truncament',
      'Escriu el nombre que vols aproximar: admet decimals amb coma (<code>3,14159265</code>), ' +
      'fraccions (<code>7/3</code>), la constant <code>pi</code> i arrels com <code>sqrt2</code> o ' +
      '<code>arrel(3)</code>. Tria després quants decimals vols conservar. ' +
      'Veuràs en paral·lel l\'arrodoniment i el truncament, amb els seus errors. Exemple: escriu <code>pi</code> amb 4 decimals.',
      [ { id: 'x', label: 'Nombre', type: 'text', value: 'pi', place: 'pi · 3,14159265 · 7/3 · sqrt2', ancho: '190px' },
        { id: 'd', label: 'Decimals', type: 'range', value: 2, min: 0, max: 6, step: 1 },
        { type: 'presets', list: [
          { label: 'π amb 4 decimals', apply: function (c) { c.x.value = 'pi'; c.d.value = 4; } },
          { label: '√2 amb 2 decimals', apply: function (c) { c.x.value = 'sqrt2'; c.d.value = 2; } },
          { label: '1/3 amb 3 decimals', apply: function (c) { c.x.value = '1/3'; c.d.value = 3; } },
          { label: 'Nota 5,5555... amb 1 decimal', apply: function (c) { c.x.value = '5,5555555'; c.d.value = 1; } },
          { label: 'Preu 1,399 € amb 2 decimals', apply: function (c) { c.x.value = '1,399'; c.d.value = 2; } }
        ] } ],
      function (v) {
        var d = S.entero(v.d, 0, 6, 'El nombre de decimals');
        var sv = S.valorSimbolico(String(v.x).trim());
        var x = sv.v;
        if (!Number.isFinite(x)) throw Error('No entenc aquest nombre. Escriu per exemple 3,14159265, 7/3, pi o sqrt2.');
        if (Math.abs(x) > 1e9) throw Error('Usa un nombre menor de mil milions perquè la figura es llegeixi.');

        var u = Math.pow(10, -d);
        var xr = S.redondea(x, d);
        var xt = S.trunca(x, d);
        var eaR = Math.abs(x - xr), eaT = Math.abs(x - xt);
        var erR = x !== 0 ? eaR / Math.abs(x) : 0, erT = x !== 0 ? eaT / Math.abs(x) : 0;

        var h = S.resultado(K(tFix(xr, d)), 'arrodoniment de ' + K(sv.tex) + ' a ' + d + ' ' + (d === 1 ? 'decimal' : 'decimals'));

        h += S.tabla(
          ['Aproximació', 'Valor', 'Error absolut', 'Error relatiu', 'Fita de l\'error'],
          [ { celdas: ['Arrodoniment', K(tFix(xr, d)), nc(eaR, d + 4), nc(erR * 100, 4) + ' %', K('\\le ' + tFix(u / 2, d + 1)) ], clase: 'ap-ok-row' },
            ['Truncament', K(tFix(xt, d)), nc(eaT, d + 4), nc(erT * 100, 4) + ' %', K('\\le ' + tFix(u, d))] ],
          { thPrimera: true });

        h += S.paso(1, 'El nombre exacte val ' + K(sv.tex + ' = ' + kf(x, Math.min(10, d + 6)) + '\\ldots') + '.');
        h += S.paso(2, '<b>Truncar</b> és tallar: s’esborren totes les xifres ' +
          (d === 0 ? 'decimals' : 'que hi ha darrere del decimal número ' + d) + ', ' +
          'sense mirar res més. S\'obté ' + K(tFix(xt, d)) + ', que no supera mai el valor exacte ' +
          '(en els nombres positius).');
        h += S.paso(3, '<b>Arrodonir</b> és triar el veí més pròxim: es mira <b>només</b> la xifra següent; ' +
          'si és menor que 5 es deixa igual, i si és 5 o major se suma una unitat a l\'última xifra conservada. ' +
          'Aquí surt ' + K(tFix(xr, d)) + '.', eaR <= eaT ? 'ap-paso-clave' : '');
        h += S.paso(4, 'Per això l\'arrodoniment mai no és pitjor que el truncament: el seu error no passa de <b>media unitat</b> ' +
          'de l’últim ordre conservat, mentre que el del truncament pot ser de gairebé <b>una unitat sencera</b>.');

        /* Recta ampliada entre los dos vecinos de la malla de paso u. */
        var lo = Math.floor(x / u) * u, hi = lo + u;
        var med = (lo + hi) / 2;
        var mn = lo - u * 0.55, mx2 = hi + u * 0.55;
        h += S.rectaReal({
          min: mn, max: mx2, W: 1050, H: 320, paso: u / 2, dec: d + 1,
          tramos: [{ a: lo, b: med, col: 'rgba(46,125,50,.20)', alto: 22 },
                   { a: med, b: hi, col: 'rgba(224,123,0,.20)', alto: 22 }],
          puntos: [
            { x: x, tex: sv.tex, col: COL.rojo, arriba: true }
            ].concat(Math.abs(xr - xt) < u / 2
              ? [{ x: xr, tex: '\\text{arrodoniment = truncament}', col: COL.verde, arriba: false }]
              : [{ x: xt, tex: '\\text{truncament}', col: COL.naranja, arriba: false },
                 { x: xr, tex: '\\text{arrodoniment}', col: COL.verde, arriba: false }]),
          titulo: 'Zoom entre els dos valors veïns amb ' + d + ' ' + (d === 1 ? 'decimal' : 'decimals'),
          label: 'Recta ampliada amb l\'arrodoniment i el truncament',
          cap: 'El truncament sempre cau a l\'extrem esquerre de la casella; l\'arrodoniment salta a l\'extrem més proper. ' +
               'La meitat de la casella (la zona verda o la taronja) decideix cap a on.'
        });
        return h;
      });
  };

  /* ---------- 2.2 · error absoluto y error relativo ---------- */
  R.errores = function (node) {
    return S.shell(node, 'Error absolut i error relatiu',
      'Escriu el valor exacte (admet <code>pi</code>, <code>sqrt2</code>, <code>arrel(3)</code>, fraccions com ' +
      '<code>7/3</code> i decimals amb coma) i una o dues aproximacions. ' +
      'Exemple: valor exacte <code>arrel(3)</code>, aproximació <code>1,73</code>. ' +
      'Deixa la segona casella buida si només voleu estudiar una aproximació.',
      [ { id: 'ex', label: 'Valor exacte', type: 'text', value: 'arrel(3)', place: 'arrel(3) · pi · 7/3', ancho: '160px' },
        { id: 'ap', label: 'Aproximació 1', type: 'text', value: '1,73', place: '1,73', ancho: '150px' },
        { id: 'ap2', label: 'Aproximació 2 (opcional)', type: 'text', value: '1,7', place: '1,7', ancho: '150px' },
        { type: 'presets', list: [
          { label: 'π ≈ 3,1416', apply: function (c) { c.ex.value = 'pi'; c.ap.value = '3,1416'; c.ap2.value = '3,14'; } },
          { label: '√3 ≈ 1,73', apply: function (c) { c.ex.value = 'arrel(3)'; c.ap.value = '1,73'; c.ap2.value = '1,7'; } },
          { label: '1/3 ≈ 0,33', apply: function (c) { c.ex.value = '1/3'; c.ap.value = '0,33'; c.ap2.value = '0,333'; } },
          { label: 'Atur: 2 785 400 ≈ 2 800 000', apply: function (c) { c.ex.value = '2785400'; c.ap.value = '2800000'; c.ap2.value = '2790000'; } },
          { label: 'Població: 47 615 034 ≈ 47,6 mill.', apply: function (c) { c.ex.value = '47615034'; c.ap.value = '47600000'; c.ap2.value = '48000000'; } }
        ] } ],
      function (v) {
        var sx = S.valorSimbolico(String(v.ex).trim());
        var X = sx.v;
        if (X === 0) throw Error('L\'error relatiu no està definit si el valor exacte és 0: tria un altre valor.');
        var lista = [];
        [v.ap, v.ap2].forEach(function (t, i) {
          if (String(t || '').trim() === '') return;
          var s = S.valorSimbolico(String(t).trim());
          lista.push({ n: i + 1, tex: s.tex, val: s.v });
        });
        if (!lista.length) throw Error('Escriu almenys una aproximació, per exemple 1,73.');

        lista.forEach(function (p) {
          p.ea = S.errAbs(X, p.val);
          p.er = S.errRel(X, p.val);
          p.pct = p.er * 100;
          p.porDefecto = p.val < X;
        });
        var mejor = lista.slice().sort(function (a, b) { return a.ea - b.ea; })[0];

        var dprec = Math.max(4, 8 - Math.max(0, S.notCient(X).e));
        var h = S.resultado(nc(lista[0].ea, dprec), 'error absolut de l\'aproximació 1') +
          S.resultado(nc(lista[0].pct, 4) + ' %', 'error relatiu de l\'aproximació 1');

        h += S.tabla(
          ['Aproximació', 'Valor', 'Error absolut', 'Error relatiu', 'En %', 'Sentit'],
          lista.map(function (p) {
            return { celdas: [ 'Aproximació ' + p.n, K(kf(p.val, 8)), nc(p.ea, dprec),
              nc(p.er, dprec + 2), nc(p.pct, 4) + ' %',
              S.badge(p.porDefecto ? 'per defecte' : 'per excés', p.porDefecto ? 'info' : 'avi') ],
              clase: p === mejor && lista.length > 1 ? 'ap-ok-row' : '' };
          }), { thPrimera: true });

        h += S.paso(1, 'Definició del <b>error absolut</b>: ' +
          KD('E_a = |\\text{valor exacte} - \\text{valor aproximat}| = |' + kf(X, 8) + ' - ' +
             kf(lista[0].val, 8) + '| = ' + kf(lista[0].ea, dprec)) +
          'Es mesura en les mateixes unitats que el nombre: diu <b>quant</b> ens hem desviat.');
        h += S.paso(2, 'Definició del <b>error relatiu</b>: ' +
          KD('E_r = \\dfrac{E_a}{|\\text{valor exacte}|} = \\dfrac{' + kf(lista[0].ea, dprec) + '}{' +
             kf(Math.abs(X), 8) + '} = ' + kf(lista[0].er, dprec + 2) + ' = ' + kf(lista[0].pct, 4) + '\\,\\%') +
          'No té unitats: diu <b>quina proporció</b> del nombre representa l\'error, així que serveix per comparar ' +
          'errors de magnituds molt diferents.');
        if (lista.length > 1) {
          h += S.paso(3, 'Comparació: la <b>aproximació ' + mejor.n + '</b> és millor, perquè el seu error absolut ' +
            'és menor (' + nc(mejor.ea, dprec) + ' enfront de ' +
            nc(lista.filter(function (p) { return p !== mejor; })[0].ea, dprec) + ').', 'ap-paso-clave');
        }

        var mn = Math.min(X, lista[0].val), mx2 = Math.max(X, lista[0].val);
        lista.forEach(function (p) { mn = Math.min(mn, p.val); mx2 = Math.max(mx2, p.val); });
        var margen = Math.max((mx2 - mn) * 1.6, Math.abs(X) * 0.02, 1e-9);
        var paso = margen / 4;
        var puntos = [{ x: X, tex: sx.tex, col: COL.azulOsc, arriba: true }];
        lista.forEach(function (p, i) {
          puntos.push({ x: p.val, tex: 'a_' + p.n, col: i ? COL.morado : COL.rojo, arriba: false });
        });
        h += S.rectaReal({
          min: mn - margen, max: mx2 + margen, W: 1050, H: 300,
          paso: paso, dec: decSegun(paso), puntos: puntos,
          titulo: 'Distància entre el valor exacte i les aproximacions',
          label: 'Recta amb el valor exacte i les aproximacions',
          cap: 'L\'error absolut és literalment la distància en la recta real entre el punt exacte i l\'aproximat.'
        });

        h += '<div class="mx-info">Idea clau: equivocar-se en 1 metre en mesurar un camp de futbol i equivocar-se en ' +
          '1 metre en mesurar la distància Madrid-Barcelona són el mateix error absolut, però errors relatius ' +
          'completament diferents. Per això, per a decidir si una mesura és bona, es mira l\'error relatiu.</div>';
        return h;
      });
  };

  /* ---------- 2.3 · cifras significativas ---------- */
  R.cifrasSignificativas = function (node) {
    return S.shell(node, 'Xifres significatives',
      'Escriu el nombre tal com apareix escrit, amb coma decimal i sense separador de milers: ' +
      '<code>0,004070</code>, <code>65,00</code>, <code>30000</code> o <code>7,42</code>. ' +
      'L\'applet marca en color les xifres significatives i arrodoneix al nombre de xifres significatives que triïs.',
      [ { id: 'n', label: 'Nombre escrit', type: 'text', value: '0,004070', place: '0,004070', ancho: '190px' },
        { id: 'k', label: 'Arrodoneix a ... xifres significatives', type: 'number', value: 2, min: 1, max: 8 },
        { type: 'presets', list: [
          { label: '7,42', apply: function (c) { c.n.value = '7,42'; c.k.value = 2; } },
          { label: '89,053', apply: function (c) { c.n.value = '89,053'; c.k.value = 3; } },
          { label: '65,00', apply: function (c) { c.n.value = '65,00'; c.k.value = 3; } },
          { label: '2004', apply: function (c) { c.n.value = '2004'; c.k.value = 3; } },
          { label: '30000 (ambigu)', apply: function (c) { c.n.value = '30000'; c.k.value = 2; } },
          { label: '0,0002', apply: function (c) { c.n.value = '0,0002'; c.k.value = 1; } }
        ] } ],
      function (v) {
        var k = S.entero(v.k, 1, 8, 'El nombre de xifres significatives');
        var an = analizaSig(v.n);
        var x = Number(String(v.n).trim().replace(/\s|\u202F/g, '').replace(',', '.'));
        if (!Number.isFinite(x)) throw Error('Aquest nombre no es pot llegir. Escriu-lo així: 0,004070');

        var h = S.resultado('<b>' + an.cifras + '</b>', 'xifres significatives de ' + S.esc(String(v.n).trim()));
        h += pintaCifras(an);
        h += '<div class="mx-info">En verd, les xifres significatives; en gris, els zeros que només situen la coma.</div>';

        h += S.paso(1, 'Les xifres <b>diferents de zero</b> sempre són significatives.');
        h += S.paso(2, 'Els <b>zeros intermedis</b> també ho són: en ' + K('2004') + ' hi ha 4 xifres significatives.');
        h += S.paso(3, 'Els <b>zeros de l\'esquerra mai</b> són significatius: només indiquen on va la coma. ' +
          'Per això ' + K('0{,}0002') + ' té una sola xifra significativa.');
        h += S.paso(4, 'Els <b>zeros finals després de la coma sí</b> són significatius, perquè informen de la precisió ' +
          'de la mesura: ' + K('65{,}00') + ' té 4 xifres significatives i no és el mateix que ' + K('65') + '.');
        if (an.ambiguo) {
          h += S.paso(5, 'Compte: en un nombre enter acabat en zeros, com el teu, <b>no se sap</b> quantes ' +
            'xifres són significatives. La notació científica resol l\'ambigüitat: ' +
            K(ncTex(x, 0)) + ' té 1 xifra significativa, ' + K(ncTex(x, 1)) + ' té 2, i així successivament.',
            'ap-paso-avi');
        }

        if (x !== 0) {
          var red = S.redondeaCifras(x, k);
          var nk = S.notCient(red, k - 1);
          h += S.tabla(['Xifres significatives', 'Arrodoniment', 'En notació científica'],
            [1, 2, 3, 4].filter(function (j) { return j <= 8; }).map(function (j) {
              var y = S.redondeaCifras(x, j);
              return { celdas: [String(j), nc(y, 10), K(ncTex(y, j - 1))], clase: j === k ? 'ap-hi' : '' };
            }), { thPrimera: true });
          h += S.resultado(K(ncTex(red, k - 1)), 'el teu nombre arrodonit a ' + k + ' ' +
            (k === 1 ? 'xifra significativa' : 'xifres significatives'));
          h += '<div class="mx-info">La precisió d\'una aproximació es mesura millor amb el nombre de xifres ' +
            'significatives que amb el nombre de decimals: ' + K('0{,}0002') + ' té quatre decimals però una ' +
            'sola xifra significativa, així que es coneix amb molt poca precisió. Mantissa del resultat: ' +
            nc(nk.m, k - 1) + '; exponent: ' + nk.e + '.</div>';
        }
        return h;
      });
  };

  /* ==================================================================
     3 · APARTADO 7 · limitación de errores
     ================================================================== */

  /* ---------- 3.1 · cotas de error ---------- */
  R.cotas = function (node) {
    return S.shell(node, 'Fita de l\'error absolut i de l\'error relatiu',
      'Escriu l\'aproximació tal com te l\'han donat (p. ex. <code>3,14</code> o <code>300</code>), ' +
      'indica a quin ordre s\'ha aproximat i si s\'ha arrodonit o truncat. ' +
      'Pots afegir el valor exacte (<code>pi</code>, <code>sqrt2</code>, <code>arrel(3)</code>, un decimal…) ' +
      'per a comprovar que l\'error real cap dins de la fita. Exemple: aproximació <code>3,14</code>, ' +
      'ordre «centèsimes», valor exacte <code>pi</code>.',
      [ { id: 'a', label: 'Aproximació', type: 'text', value: '3,14', place: '3,14', ancho: '140px' },
        { id: 'd', label: 'Ordre d\'aproximació', type: 'select', value: '2', options: [
          { value: '-3', label: 'milers' }, { value: '-2', label: 'centenes' }, { value: '-1', label: 'desenes' },
          { value: '0', label: 'unitats' }, { value: '1', label: 'dècimes' }, { value: '2', label: 'centèsimes' },
          { value: '3', label: 'mil·lèsimes' }, { value: '4', label: 'deumil·lèsimes' }, { value: '5', label: 'centmil·lèsimes' } ] },
        { id: 'modo', label: 'Mètode', type: 'select', value: 'redondea', options: [
          { value: 'redondea', label: 'arrodoniment' }, { value: 'trunca', label: 'truncament' } ] },
        { id: 'ex', label: 'Valor exacte (opcional)', type: 'text', value: 'pi', place: 'pi · sqrt2 · 2,718', ancho: '150px' },
        { type: 'presets', list: [
          { label: 'π ≈ 3,14', apply: function (c) { c.a.value = '3,14'; c.d.value = '2'; c.ex.value = 'pi'; c.modo.value = 'redondea'; } },
          { label: 'π ≈ 3,1416', apply: function (c) { c.a.value = '3,1416'; c.d.value = '4'; c.ex.value = 'pi'; c.modo.value = 'redondea'; } },
          { label: '√2 ≈ 1,41', apply: function (c) { c.a.value = '1,41'; c.d.value = '2'; c.ex.value = 'sqrt2'; c.modo.value = 'trunca'; } },
          { label: 'N ≈ 300 (centenes)', apply: function (c) { c.a.value = '300'; c.d.value = '-2'; c.ex.value = ''; c.modo.value = 'redondea'; } },
          { label: 'A = 7,4 amb fita 0,05', apply: function (c) { c.a.value = '7,4'; c.d.value = '1'; c.ex.value = ''; c.modo.value = 'redondea'; } }
        ] } ],
      function (v) {
        var d = S.entero(v.d, -3, 5, 'L\'ordre d\'aproximació');
        var modo = String(v.modo) === 'trunca' ? 'trunca' : 'redondea';
        var a = S.real(String(v.a).trim(), -1e9, 1e9, 'L\'aproximació');
        if (a === 0) throw Error('Usa una aproximació diferent de 0 per a poder calcular l\'error relatiu.');
        var u = a * Math.pow(10, d);
        if (Math.abs(u - Math.round(u)) > 1e-7 * Math.max(1, Math.abs(u)))
          throw Error(String(v.a).trim() + ' té xifres per sota de l’ordre triat: una aproximació a aquest ordre no en pot tenir. Canvia l’ordre o l’aproximació.');
        var c = S.cotaErr(d, modo);
        var dl = Math.max(0, d);
        var crel = c / Math.abs(a);

        var izq = modo === 'trunca' ? a : a - c;
        var der = modo === 'trunca' ? a + c : a + c;

        var h = S.resultado(K('E_a \\le ' + tFix(c, Math.max(0, d + 1))), 'fita de l\'error absolut') +
          S.resultado(K('E_r \\le ' + kf(crel * 100, 3) + '\\,\\%'), 'fita de l\'error relatiu');

        h += S.paso(1, modo === 'redondea'
          ? 'En <b>arrodonir</b> a l\'ordre escollit, el valor exacte no pot estar a més de <b>mitja unitat</b> ' +
            'd\'aquest ordre: ' + KD('E_a \\le \\dfrac{10^{' + (-d) + '}}{2} = ' + tFix(c, Math.max(0, d + 1)))
          : 'En <b>truncar</b> es perd tot el que venia darrere, de manera que l’error pot ser de gairebé <b>una unitat</b> ' +
            'sencera d\'aquest ordre: ' + KD('E_a \\le 10^{' + (-d) + '} = ' + tFix(c, Math.max(0, d))));
        h += S.paso(2, 'La fita de l\'error relatiu s\'obté dividint pel valor: ' +
          KD('E_r \\le \\dfrac{' + tFix(c, Math.max(0, d + 1)) + '}{' + tFix(Math.abs(a), dl) + '} = ' +
             kf(crel, 6) + ' = ' + kf(crel * 100, 3) + '\\,\\%'));
        h += S.paso(3, 'Per tant el valor exacte està garantit dins de l\'interval ' +
          KD(modo === 'trunca'
            ? '\\left[' + tFix(izq, dl) + ',\\; ' + tFix(der, Math.max(0, d + 1)) + '\\right)'
            : '\\left[' + tFix(izq, Math.max(0, d + 1)) + ',\\; ' + tFix(der, Math.max(0, d + 1)) + '\\right]') +
          'i s\'escriu de forma abreujada ' + K(tFix(a, dl) + ' \\pm ' + tFix(c, Math.max(0, d + 1))) + '.',
          'ap-paso-clave');

        /* ¿El error real cabe dentro de la cota? */
        var texto = String(v.ex || '').trim();
        if (texto) {
          var sx = S.valorSimbolico(texto);
          var ea = Math.abs(sx.v - a);
          var dentro = ea <= c + 1e-12;
          h += S.kvs([
            'Valor exacte: ' + K(sx.tex + ' = ' + kf(sx.v, Math.max(6, d + 4))),
            'Error real: <b>' + nc(ea, Math.max(6, d + 4)) + '</b>',
            'Fita: <b>' + nc(c, Math.max(0, d + 1)) + '</b>',
            S.badge(dentro ? 'l\'error real compleix la fita' : 'la fita no es compleix: revisa l\'ordre',
              dentro ? 'si' : 'no')
          ]);
        }

        /* Intervalo de incertidumbre dibujado en la recta real. */
        var pasoR = c / 2;
        var puntos = [{ x: a, tex: tFix(a, dl), col: COL.rojo, arriba: true }];
        if (texto) {
          var sx2 = S.valorSimbolico(texto);
          if (Math.abs(sx2.v - a) < 3 * c) puntos.push({ x: sx2.v, tex: sx2.tex, col: COL.azulOsc, arriba: false });
        }
        h += S.rectaReal({
          min: a - 2.2 * c, max: a + 2.2 * c, W: 1050, H: 320, paso: pasoR, dec: decSegun(pasoR),
          tramos: [{ a: izq, b: der, col: 'rgba(25,118,210,.22)', alto: 26, borde: COL.azul }],
          puntos: puntos,
          titulo: 'Interval on està garantit el valor exacte',
          label: 'Fita d\'error sobre la recta real',
          cap: 'La banda blava té amplitud ' + (modo === 'trunca' ? 'una unitat' : 'dues mitges unitats') +
               ' de l\'últim ordre conservat. Com més decimals es conserven, més estreta és la banda: ' +
               'cada decimal més divideix la fita entre 10.'
        });

        /* Relación entre número de decimales y cota. */
        h += S.tabla(['Decimals conservats', 'Fita amb arrodoniment', 'Fita amb truncament'],
          [0, 1, 2, 3, 4, 5].map(function (j) {
            return { celdas: [String(j), K(tFix(S.cotaErr(j, 'redondea'), j + 1)),
              K(tFix(S.cotaErr(j, 'trunca'), j))], clase: j === d ? 'ap-hi' : '' };
          }), { thPrimera: true });
        return h;
      });
  };

  /* ---------- 3.2 · propagación de errores ---------- */
  R.propagacion = function (node) {
    return S.shell(node, 'Propagació d\'errors en operar',
      'Escriu dues quantitats aproximades amb les seves fites d\'error, en decimals amb coma. ' +
      'Exemple: <code>7,4</code> amb fita <code>0,05</code> i <code>970</code> amb fita <code>5</code>. ' +
      'Tria l\'operació i observa com es propaga l\'error: en la suma i la resta se sumen les fites ' +
      'absolutes; en el producte i el quocient se sumen els errors relatius.',
      [ { id: 'a', label: 'Valor a', type: 'text', value: '7,4', place: '7,4', ancho: '110px' },
        { id: 'ea', label: 'Fita de a', type: 'text', value: '0,05', place: '0,05', ancho: '110px' },
        { id: 'op', label: 'Operació', type: 'select', value: '*', options: [
          { value: '+', label: '+  suma' }, { value: '-', label: '−  resta' },
          { value: '*', label: '·  producte' }, { value: '/', label: ':  quocient' } ] },
        { id: 'b', label: 'Valor b', type: 'text', value: '970', place: '970', ancho: '110px' },
        { id: 'eb', label: 'Fita de b', type: 'text', value: '5', place: '5', ancho: '110px' },
        { type: 'presets', list: [
          { label: 'Radi 7,0 ± 0,05 (cm)', apply: function (c) { c.a.value = '7'; c.ea.value = '0,05'; c.b.value = '7'; c.eb.value = '0,05'; c.op.value = '*'; } },
          { label: 'Suma de 5 paquets', title: 'mig quilo amb balança de 50 g', apply: function (c) { c.a.value = '2'; c.ea.value = '0,2'; c.b.value = '0,5'; c.eb.value = '0,05'; c.op.value = '+'; } },
          { label: 'Resta de poblacions', apply: function (c) { c.a.value = '47600000'; c.ea.value = '50000'; c.b.value = '46700000'; c.eb.value = '50000'; c.op.value = '-'; } },
          { label: 'PIB per habitant', apply: function (c) { c.a.value = '1460000'; c.ea.value = '5000'; c.b.value = '47,6'; c.eb.value = '0,05'; c.op.value = '/'; } }
        ] } ],
      function (v) {
        var a = S.real(v.a, -1e12, 1e12, 'El valor de a');
        var b = S.real(v.b, -1e12, 1e12, 'El valor de b');
        var ea = S.real(v.ea, 0, 1e12, 'La fita d\'error de a');
        var eb = S.real(v.eb, 0, 1e12, 'La fita d\'error de b');
        var op = String(v.op);
        if (op === '/' && Math.abs(b) <= eb) throw Error('Amb aquesta fita el divisor podria ser 0: redueix la fita d\'error de b o canvia b.');
        if (op === '/' && b === 0) throw Error('No es pot dividir entre 0.');

        var p = S.propaga(a, ea, b, eb, op);
        var simb = op === '*' ? '\\cdot' : (op === '/' ? ':' : op);
        var dprec = Math.max(2, decSegun(p.cota));
        var era = Math.abs(a) > 0 ? ea / Math.abs(a) : Infinity;
        var erb = Math.abs(b) > 0 ? eb / Math.abs(b) : Infinity;
        var err = Math.abs(p.val) > 0 ? p.cota / Math.abs(p.val) : Infinity;

        var h = S.resultado(K(kf(p.val, dprec) + ' \\pm ' + kf(p.cota, dprec)), 'resultat amb la seva fita d\'error');

        h += S.paso(1, 'Dades de partida: ' +
          KD(tFix(a, decSegun(ea)) + ' \\pm ' + kf(ea, decSegun(ea)) + ' \\qquad ' +
             tFix(b, decSegun(eb)) + ' \\pm ' + kf(eb, decSegun(eb))) +
          'És a dir, ' + K('a \\in [' + kf(a - ea, decSegun(ea)) + ',\\, ' + kf(a + ea, decSegun(ea)) + ']') + ' i ' +
          K('b \\in [' + kf(b - eb, decSegun(eb)) + ',\\, ' + kf(b + eb, decSegun(eb)) + ']') + '.');
        h += S.paso(2, p.regla);
        h += S.paso(3, 'Operació i fita: ' +
          KD(kf(a, 6) + ' \\;' + simb + '\\; ' + kf(b, 6) + ' = ' + kf(p.val, dprec) +
             ' \\qquad E_a \\le ' + kf(p.cota, dprec)), 'ap-paso-clave');
        h += S.paso(4, 'El resultat s\'escriu amb la precisió que la fita permet: no té sentit donar més xifres ' +
          'de les quals la fita garanteix. Aquí n\'hi ha prou amb ' +
          K(kf(p.val, dprec) + ' \\pm ' + kf(p.cota, dprec)) + '.');

        h += S.tabla(['Magnitud', 'Valor', 'Fita absoluta', 'Fita relativa'],
          [ ['a', nc(a, 6), nc(ea, 8), nc(era * 100, 3) + ' %'],
            ['b', nc(b, 6), nc(eb, 8), nc(erb * 100, 3) + ' %'],
            { celdas: ['resultat', nc(p.val, dprec), nc(p.cota, dprec), nc(err * 100, 3) + ' %'],
              clase: err > Math.max(era, erb) ? 'ap-paso-avi' : 'ap-ok-row' } ],
          { thPrimera: true });

        h += '<div class="mx-info">' +
          (err > Math.max(era, erb)
            ? 'Fixa\'t: la fita relativa del resultat (' + nc(err * 100, 3) + ' %) és <b>més gran</b> que la de les dades. ' +
              'En operar s\'ha <b>perdut precisió</b>, i encadenar moltes operacions pot fer l\'error intolerable.'
            : 'En aquest cas la fita relativa del resultat no supera la de les dades, però en general operar ' +
              'sempre pot empitjorar la precisió, sobretot en restar quantitats semblants.') +
          '</div>';

        var pasoR = p.cota / 2 || 1;
        h += S.rectaReal({
          min: p.val - 2.2 * p.cota - (p.cota ? 0 : 1), max: p.val + 2.2 * p.cota + (p.cota ? 0 : 1),
          W: 1050, H: 320, paso: pasoR, dec: decSegun(pasoR),
          tramos: [{ a: p.val - p.cota, b: p.val + p.cota, col: 'rgba(106,61,154,.20)', alto: 26, borde: COL.morado }],
          puntos: [{ x: p.val, tex: kf(p.val, dprec), col: COL.morado, arriba: true }],
          titulo: 'Interval d\'incertesa del resultat',
          label: 'Propagació de l\'error sobre la recta real',
          cap: 'Tot punt de la banda morada és un resultat possible compatible amb les dades. ' +
               'L\'amplada de la banda és el doble de la fita d\'error absolut.'
        });
        return h;
      });
  };

  S.extraB = true;
})();
