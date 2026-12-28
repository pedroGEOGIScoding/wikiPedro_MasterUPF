/* =====================================================================
   sis-applets-extra.js — TEMA 3 SISTEMAS · 2.º Batx Mates CCSS
   Ubicación: 2-BatxMatesCCSS/sistemas/assets/sis-applets-extra.js

   Segundo módulo del motor. Reutiliza todo el núcleo de sis-applets.js
   a través de window.SIS.

   CLAVES DE ESTE ARCHIVO (partes 4 a 9)
     rouche · rouchegrado · anadir
     cramer · cramercheck · cramergen
     homogeneo · homobase
     paramrouche · paramtabla
     problema · datos · entrenador · diagnostico

   El diagnóstico cuenta los applets montados de forma DIFERIDA y
   verifica la lista completa de claves esperadas, no un número fijo.
   ===================================================================== */

(function () {
  'use strict';

  var S = window.SIS;
  if (!S) {
    var aviso = document.querySelectorAll('[data-applet-sis]');
    for (var z = 0; z < aviso.length; z++) {
      aviso[z].innerHTML = '<div class="mx-bad ap-err">No s\'ha carregat ' +
        '<code>sis-applets.js</code>. Revisa l\'ordre dels scripts a <code>assets/_scripts.html</code>.</div>';
    }
    return;
  }

  var F = S.F, R = S.R, k = S.k, kd = S.kd;
  var view = S.view, viewDet = S.viewDet, viewAmp = S.viewAmp;
  var ok = S.ok, info = S.info, warn = S.warn, err = S.err;
  var build = S.build, need = S.need, nombre = S.nombre;
  var FORMATO = S.FORMATO;

  /* ==================================================================
     PARTE 4 · TEOREMA DE ROUCHÉ-FROBENIUS
     ================================================================== */

  S.reg('rouche', function (node) {
    build(node, 'Applet \u00b7 Teorema de Rouch\u00e9-Frobenius',
      'El teorema compara dos rangs: la matriu de coeficients ' + k('A') + ' i el de l\'ampliada ' +
      k('A^{*}') + '. ' + FORMATO + '<br>Exemples del llibre: ' +
      '<code>1 -3 1 2<br>-2 0 2 0<br>1 -4 -3 -2</code> (determinado) \u00b7 ' +
      '<code>1 -3 1 2<br>-2 0 2 0<br>-1 -3 3 2</code> (indeterminado) \u00b7 ' +
      '<code>1 -3 1 2<br>-2 0 2 0<br>-1 -3 3 8</code> (incompatible).',
      [{ id: 'S', label: 'Sistema', rows: 5, value: '1 -3 1 2\n-2 0 2 0\n1 -4 -3 -2' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<div class="mx-grid">' + view(p.A, { name: 'A' }) + viewAmp(p.amp, n, { name: 'A^{*}' }) + '</div>';
        h += '<table class="ap-tbl"><tbody>';
        h += '<tr><td>' + k('\\operatorname{rg}(A)') + '</td><td><b>' + res.rA + '</b></td></tr>';
        h += '<tr><td>' + k('\\operatorname{rg}(A^{*})') + '</td><td><b>' + res.rAmp + '</b></td></tr>';
        h += '<tr><td>Nombre d\'incògnites</td><td><b>' + n + '</b></td></tr>';
        h += '</tbody></table>';
        if (res.rA !== res.rAmp) {
          h += err('Els rangs <b>no</b> coincideixen: ' + k('\\operatorname{rg}(A) \\neq \\operatorname{rg}(A^{*})') +
            '. Pel teorema, el sistema és <b>incompatible</b>.');
          h += info('Interpretació: la columna de termes independents aporta informació nova que ' +
            'no està en els coeficients, i aquesta informació contradiu a la resta.');
        } else if (res.rA === n) {
          h += ok('Els rangs coincideixen i valen ' + res.rA + ', igual que el nombre d\'incògnites: ' +
            '<b>compatible determinat</b>, amb solució única.');
          h += kd(S.texSolucion(res));
        } else {
          h += ok('Els rangs coincideixen i valen ' + res.rA + ', <b>menor</b> que el nombre d\'incògnites: ' +
            '<b>compatible indeterminat</b>, amb infinites solucions i ' + res.libertad +
            ' grado' + (res.libertad === 1 ? '' : 's') + ' de llibertat.');
          h += kd(S.texSolucion(res));
        }
        h += kd('\\operatorname{rg}(A) = \\operatorname{rg}(A^{*}) = r \\;\\begin{cases} r = n & \\text{SCD} \\\\ r < n & \\text{SCI}\\end{cases} \\qquad \\operatorname{rg}(A) \\neq \\operatorname{rg}(A^{*}) \\Rightarrow \\text{SI}');
        h += info('Un detall que convé entendre: el rang de ' + k('A^{*}') + ' només pot ser igual al de ' +
          k('A') + ' o <b>un més</b>, perquè l\'ampliada té exactament una columna addicional. ' +
          'No hi ha més casos possibles.');
        return h;
      });
  });

  S.reg('rouchegrado', function (node) {
    build(node, 'Applet · Graus de llibertat',
      'Quan un sistema és compatible indeterminat, el nombre de paràmetres dels quals depèn la ' +
      'solució és ' + k('n - r') + ': incògnites menys rang. ' + FORMATO +
      '<br>Prova amb sistemes de rang baix: <code>1 1 3<br>2 2 2 6</code> (rang 1, dos paràmetres) · ' +
      '<code>1 1 1 3<br>1 -1 0 1</code> (rang 2, un paràmetre).',
      [{ id: 'S', label: 'Sistema', rows: 4, value: '1 1 1 3\n2 2 2 6' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          return h + err('El sistema és incompatible, així que no té sentit parlar de graus de llibertat: ' +
            'no hi ha cap solució de la qual parlar.');
        }
        h += kd('n - r = ' + n + ' - ' + res.rA + ' = ' + (n - res.rA));
        if (res.libertad === 0) {
          h += ok('Cero graus de llibertat: la solució és <b>única</b>, sense cap paràmetre.');
        } else {
          h += ok('Hi ha <b>' + res.libertad + '</b> grado' + (res.libertad === 1 ? '' : 's') + ' de llibertat, ' +
            'així que la solució depèn de ' + res.libertad + ' paràmetre' +
            (res.libertad === 1 ? '' : 's') + ' independent' + (res.libertad === 1 ? '' : 's') + '.');
          h += '<p>Incògnites que queden lliures: ' +
            res.libres.map(function (c) { return k(nombre(c, n)); }).join(', ') + '.</p>';
        }
        h += kd(S.texSolucion(res));
        h += info('I d\'aquí surt una conseqüència útil: el nombre de <b>equacions que de veritat ' +
          'aporten informació</b> és el rang, no el nombre d\'equacions escrites. En el primer exemple ' +
          'de les instruccions hi ha dues equacions però només una és útil, perquè la segona és el doble de la primera.');
        h += warn('I una precisió sobre l\'elecció de paràmetres: es pot triar <b>qual</b> ' +
          'incògnita fa de paràmetre, i per això dos alumnes poden donar respostes amb aspecte diferent ' +
          'i totes dues correctes. El que no canvia és <b>quants</b> paràmetres fan falta.');
        return h;
      });
  });

  S.reg('anadir', function (node) {
    build(node, 'Applet · Afegeix una equació',
      'Exercici clàssic: donat un sistema, afegir una equació perquè resulti d\'un tipus concret. ' +
      'Escriu el sistema de partida i l\'equació que vols afegir, i l\'applet et diu què has aconseguit. ' +
      'Sistema del llibre: <code>2 2 -1 1<br>-1 -1 1 3</code>. Proveu d\'afegir <code>1 0 0</code>, ' +
      'després <code>1 1 0 4</code>, i després <code>4 4 -2 0</code>.',
      [
        { id: 'S', label: 'Sistema de partida', rows: 3, value: '2 2 -1 1\n-1 -1 1 3' },
        { id: 'E', label: 'Equació que s\'afegeix', rows: 2, value: '1 0 0 0' }
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var q = need(v.E);
        if (q.err) return err(q.err);
        if (q.m !== 1) return err('Afegeix <b>una sola</b> equació. Has escrit ' + q.m + '.');
        if (q.n !== p.n) return err('L\'equació nova té ' + q.n + ' incògnites i el sistema ' + p.n +
          '. Han de coincidir: posa zeros on una incògnita no aparegui.');
        var n = p.n;
        var antes = S.analiza(p.A, p.b);
        var A2 = p.A.concat(q.A), b2 = p.b.concat(q.b);
        var despues = S.analiza(A2, b2);
        var h = '<p><b>Abans:</b> ' + S.etiqueta(antes.tipo) + ', amb intervals ' + antes.rA + ' i ' + antes.rAmp + '.</p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p><b>Equació afegida:</b></p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(q.A, q.b)) + '</div>';
        h += '<p><b>Després:</b> ' + S.etiqueta(despues.tipo) + ', amb intervals ' + despues.rA + ' i ' + despues.rAmp + '.</p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(A2, b2)) + '</div>';
        if (despues.tipo === 'SCD') {
          h += ok('Heu aconseguit un sistema <b>compatible determinat</b>. L\'equació nova ha aportat ' +
            'informació independent, pujant el rang fins a igualar el nombre d\'incògnites.');
          h += kd(S.texSolucion(despues));
        } else if (despues.tipo === 'SCI') {
          h += ok('Continua sent <b>compatible indeterminat</b>. L\'equació afegida és <b>combinació ' +
            'lineal</b> de les anteriors: no aporta res nou, encara que sembli diferent.');
          h += kd(S.texSolucion(despues));
        } else {
          h += err('Heu fet el sistema <b>incompatible</b>. L\'equació nova contradiu a les anteriors: ' +
            'els seus coeficients són compatibles amb elles, però el seu terme independent no.');
        }
        h += info('La recepta per a cada objectiu. Per a <b>SCD</b>: una equació amb coeficients que no ' +
          'siguin combinació dels anteriors. Per a <b>SCI</b>: una combinació lineal exacta de les opcions ' +
          'que ja hi ha, terme independent inclòs. Per a <b>SI</b>: copia els coeficients d\'una ' +
          'combinació lineal però <b>canviar</b> el terme independent.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 5 · REGLA DE CRAMER
     ================================================================== */

  S.reg('cramercheck', function (node) {
    build(node, 'Applet · Es pot aplicar Cramer?',
      'Abans de calcular res cal comprovar dues condicions: <b>tantes equacions com incògnites</b> i ' +
      '<b>determinant diferent de zero</b>. ' + FORMATO + '<br>Prova: ' +
      '<code>2 1 2<br>-3 -2 -1</code> (sí) · <code>1 1 1 2<br>1 -1 0 0</code> (no, falten equacions) · ' +
      '<code>1 1 2<br>2 2 4</code> (no, determinant zero).',
      [{ id: 'S', label: 'Sistema', rows: 4, value: '2 1 2\n-3 -2 -1' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        var c1 = (p.m === n);
        h += '<table class="ap-tbl"><thead><tr><th>Condició</th><th>El vostre sistema</th><th>Es compleix?</th></tr></thead><tbody>';
        h += '<tr><td>Tantes equacions com incògnites</td><td>' + p.m + ' i ' + n +
          '</td><td>' + (c1 ? '\u2714 s\u00ed' : '\u2717 no') + '</td></tr>';
        if (c1) {
          var d = S.det(p.A);
          var c2 = !F.isZero(d);
          h += '<tr><td>' + k('|A| \\neq 0') + '</td><td>' + k('|A| = ' + F.tex(d)) +
            '</td><td>' + (c2 ? '\u2714 s\u00ed' : '\u2717 no') + '</td></tr>';
          h += '</tbody></table>';
          h += c2
            ? ok('Es pot aplicar Cramer. I a més sabem ja, sense més comptes, que el sistema és ' +
              '<b>compatible determinat</b>: com a ' + k('|A| \\neq 0') + ', els dos rangs valen ' + n +
              ' i per Rouché-Frobenius la solució és única.')
            : err('No es pot aplicar Cramer en la seva forma directa, perquè ' + k('|A| = 0') +
              '. El sistema pot ser incompatible o compatible indeterminat; avarigui\'l amb Rouché-Frobenius ' +
              'i, si és compatible, usa la <b>generalització</b> de Cramer de la part 6.');
        } else {
          h += '</tbody></table>';
          h += err('Cramer en la forma directa exigeix una matriu de coeficients <b>quadrada</b>. ' +
            'Amb ' + p.m + ' equacions i ' + n + ' incògnites no ho és, així que no hi ha determinant ' +
            'que calcular. Usa la generalització de la part 6.');
        }
        var res = S.analiza(p.A, p.b);
        h += info('Per a la vostra informació, el sistema és ' + S.etiqueta(res.tipo) + '.');
        return h;
      });
  });

  S.reg('cramer', function (node) {
    build(node, 'Applet \u00b7 Regla de Cramer',
      'Cada incògnita s\'obté com un quocient de determinants: en el numerador es <b>substitueix</b> la vostra ' +
      'columna per la de termes independents. ' + FORMATO + '<br>Exemple del llibre: ' +
      '<code>2 -3 1 -2<br>-2 0 -2 0<br>3 -2 -3 4</code>, que dóna ' + k('x=1, y=1, z=-1') + '.',
      [{ id: 'S', label: 'Sistema', rows: 5, value: '2 -3 1 -2\n-2 0 -2 0\n3 -2 -3 4' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        var cr = S.cramer(p.A, p.b);
        if (cr.err) {
          h += err(cr.err);
          var res0 = S.analiza(p.A, p.b);
          h += info('El sistema és ' + S.etiqueta(res0.tipo) + '. Si és compatible, la part 6 explica com ' +
            'usar Cramer de totes maneres.');
          return h;
        }
        h += '<div class="mx-flex">' + viewDet(p.A, { name: '|A|' }) + k('= ' + F.tex(cr.det)) + '</div>';
        h += ok('Com a ' + k('|A| \\neq 0') + ', el sistema és compatible determinat i Cramer és aplicable.');
        cr.dets.forEach(function (dj, j) {
          h += '<div class="mx-step"><span class="mx-step-lab">Substituïm la columna de ' +
            k(nombre(j, n)) + '</span>' + viewDet(dj.M, { hiCol: j }) + k('= ' + F.tex(dj.val)) + '</div>';
        });
        h += '<p><b>Solució:</b></p>';
        var lineas = cr.sol.map(function (s, j) {
          return nombre(j, n) + ' = \\frac{' + F.tex(cr.dets[j].val) + '}{' + F.tex(cr.det) + '} = ' + F.tex(s);
        });
        h += kd('\\begin{aligned}' + lineas.join(' \\\\ ') + '\\end{aligned}');
        /* Comprobación */
        var X = cr.sol.map(function (x) { return [x]; });
        var comp = S.mulM(p.A, X);
        var B = p.b.map(function (x) { return [x]; });
        h += '<div class="mx-flex"><span>Comprovació:</span>' + view(comp) + '<span>ha de ser</span>' + view(B) + '</div>';
        h += S.eqM(comp, B)
          ? ok('Coincideix. Substituir la solució en el sistema original detecta a l\'instant qualsevol error ' +
            'de signe en els determinants.')
          : err('No coincideix: revisa les dades.');
        h += warn('El descuit típic: substituir la columna equivocada. Per a ' + k('y') +
          ' es canvia la <b>segona</b> columna, no la primera. I el denominador és sempre el mateix, ' +
          k('|A|') + ', per a totes les incògnites.');
        return h;
      });
  });

  S.reg('cramergen', function (node) {
    build(node, 'Applet · Cramer generalitzat',
      'Cramer serveix també per a sistemes <b>compatibles indeterminats</b>, i per a sistemes amb diferent ' +
      'nombre d\'equacions que d\'incògnites. La idea: quedar-se amb tantes equacions com el rang, ' +
      'i passar al segon membre les incògnites que sobren, convertint-les en paràmetres. ' +
      FORMATO + '<br>Exemple del llibre: <code>3 1 -1 2<br>-2 1 -1 1<br>1 2 -2 3</code>, ' +
      'que és de rang 2 amb tres incògnites.',
      [{ id: 'S', label: 'Sistema', rows: 5, value: '3 1 -1 2\n-2 1 -1 1\n1 2 -2 3' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p>Rangs: ' + k('\\operatorname{rg}(A) = ' + res.rA) + ' i ' +
          k('\\operatorname{rg}(A^{*}) = ' + res.rAmp) + ', ' + n + ' incògnites.</p>';
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          return h + err('El sistema és incompatible: no hi ha res a resoldre, ni amb Cramer ni amb cap ' +
            'un altre mètode.');
        }
        if (res.tipo === 'SCD' && p.m === n) {
          h += info('Aquest sistema és quadrat i compatible determinat, de manera que es pot aplicar Cramer ' +
            'directament, sense generalitzar. Usa l\'applet anterior.');
        }
        var r = res.rA;
        h += '<p><b>Pas 1.</b> El rang és ' + r + ', després només ' + r + ' equació' + (r === 1 ? '' : 'es') +
          ' aporta' + (r === 1 ? '' : 'n') + ' informació. Ens quedem amb ' + r + ' i descartem la resta.</p>';
        h += '<p><b>Pas 2.</b> Triem ' + r + ' incògnita' + (r === 1 ? '' : 's') +
          ' com a principals, les dels pivots: ' +
          res.rref.piv.map(function (c) { return k(nombre(c, n)); }).join(', ') +
          '. Les altres passen al segon membre com a paràmetres: ' +
          (res.libres.length ? res.libres.map(function (c) { return k(nombre(c, n)); }).join(', ') : 'cap') + '.</p>';
        h += '<p><b>Pas 3.</b> Apliquem Cramer al sistema reduït, de ' + r + '\u00d7' + r + '. Resultat:</p>';
        h += kd(S.texSolucion(res));
        h += info('Fixa\'t en el que s\'ha aconseguit: un sistema que <b>no</b> era quadrat s\'ha convertit ' +
          'en un que sí que ho és, a canvi d\'arrossegar paràmetres. I Cramer torna a funcionar.');
        h += warn('En triar quines incògnites passen al segon membre hi ha una condició: el menor ' +
          'que formen les incògnites que es queden ha de ser <b>diferent de zero</b>. Si tries malament, el ' +
          'sistema reduït no té solució única i el mètode s\'embussa.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 7 · SISTEMAS HOMOGÉNEOS
     ================================================================== */

  S.reg('homogeneo', function (node) {
    build(node, 'Applet · Sistemes homogenis',
      'Un sistema és <b>homogeni</b> quan tots els termes independents són zero. ' +
      'Escriu només els coeficients, sense la columna de zeros: l\'applet l\'afegeix. ' +
      'Exemples del llibre: <code>2 -3 1<br>-2 0 -2<br>0 -3 -1</code> · ' +
      '<code>5 -1 2<br>-2 1 -1<br>-1 -1 -1</code> \u00b7 <code>1 1 1<br>2 2 2<br>3 3 3</code>.',
      [{ id: 'A', label: 'Coeficients (sense termes independents)', rows: 4, value: '2 -3 1\n-2 0 -2\n0 -3 -1' }],
      function (v) {
        /* Añadimos la columna de ceros */
        var lineas = String(v.A).trim().split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(function (r) { return r.length; });
        if (!lineas.length) return err('Escriu els coeficients del sistema.');
        var p = need(lineas.map(function (l) { return l + ' 0'; }).join('\n'));
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += ok('Tot sistema homogeni és <b>compatible</b>, sense excepció. El motiu és immediat: ' +
          'la columna de termes independents és de zeros, així que no pot aportar rang, i per tant ' +
          k('\\operatorname{rg}(A) = \\operatorname{rg}(A^{*})') + ' sempre.');
        h += '<p>Rang: <b>' + res.rA + '</b>. Incògnites: <b>' + n + '</b>.</p>';
        if (res.rA === n) {
          h += ok('Com l\'interval <b>iguala</b> el nombre d\'incògnites, el sistema és compatible ' +
            'determinat i la seva única solució és la <b>trivial</b>: ' +
            k(res.sol.map(function (t) { return nombre(t.col, n) + ' = 0'; }).join(',\\; ')) + '.');
          if (p.m === n) {
            var d = S.det(p.A);
            h += info('Coherent amb el determinant: ' + k('|A| = ' + F.tex(d)) + ' és diferent de zero.');
          }
        } else {
          h += ok('Com l\'interval és <b>menor</b> que el nombre d\'incògnites, hi ha <b>infinites</b> ' +
            'solucions a més de la trivial, amb ' + res.libertad + ' paràmetre' +
            (res.libertad === 1 ? '' : 's') + ':');
          h += kd(S.texSolucion(res));
          if (p.m === n) {
            var d2 = S.det(p.A);
            h += info('Coherent amb el determinant: ' + k('|A| = ' + F.tex(d2)) + ' s\'anul·la, i per això el ' +
              'rang no és màxim.');
          }
        }
        h += info('Resum de l\'apartat: un homogeni <b>mai</b> és incompatible. L\'única pregunta ' +
          'és si té només la solució trivial o infinites, i això ho decideix el rang enfront del número ' +
          'd\'incògnites. Per a sistemes quadrats, basta mirar si ' + k('|A| = 0') + '.');
        h += warn('La solució trivial sempre és aquí, però en general <b>no té interès</b>. ' +
          'Quan un exercici demana resoldre un homogeni, gairebé sempre el que busca és la família ' +
          'paramètrica de solucions no trivials.');
        return h;
      });
  });

  S.reg('homobase', function (node) {
    build(node, 'Applet · Solucions d\'un homogeni',
      'Les solucions d\'un sistema homogeni formen una família amb estructura: es generen ' +
      'unes poques solucions bàsiques. Escriu els coeficients i l\'applet mostra els generadors. ' +
      'Prova: <code>1 1</code> (un pla, dos generadors) · <code>1 1<br>1 -1 0</code> · ' +
      '<code>2 1 -1<br>4 2 -2</code>.',
      [{ id: 'A', label: 'Coeficients', rows: 4, value: '1 1 1\n1 -1 0' }],
      function (v) {
        var lineas = String(v.A).trim().split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(function (r) { return r.length; });
        if (!lineas.length) return err('Escriu els coeficients.');
        var p = need(lineas.map(function (l) { return l + ' 0'; }).join('\n'));
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p>Rang <b>' + res.rA + '</b> amb <b>' + n + '</b> incògnites, després hi ha <b>' +
          res.libertad + '</b> paràmetre' + (res.libertad === 1 ? '' : 's') + ' libre' +
          (res.libertad === 1 ? '' : 's') + '.</p>';
        if (res.libertad === 0) {
          return h + ok('Només existeix la solució trivial, així que no hi ha generadors que mostrar.');
        }
        h += kd(S.texSolucion(res));
        h += '<p><b>Solucions generadores</b>, prenent cada paràmetre igual a 1 i els altres igual a 0:</p>';
        var gens = [];
        res.libres.forEach(function (lc, idx) {
          var vec = [];
          for (var j = 0; j < n; j++) vec.push(R(0));
          vec[lc] = R(1);
          res.sol.forEach(function (t) {
            var c = t.coef[idx];
            vec[t.col] = c ? c.val : R(0);
          });
          gens.push(vec);
        });
        h += '<div class="mx-grid">' + gens.map(function (g, i) {
          return view(g.map(function (x) { return [x]; }), { name: 'v_' + (i + 1) });
        }).join('') + '</div>';
        h += ok('Qualsevol solució del sistema s\'obté combinant aquests ' + gens.length +
          ' vectors, i qualsevol combinació d\'ells és solució. Comproveu-ho: suma dos d\'ells, ' +
          'o multiplica un per 5, i substitueix en el sistema.');
        h += info('Aquesta propietat és exclusiva dels homogenis i no la tenen els altres sistemes. ' +
          'Si sumes dues solucions d\'un sistema <b>no</b> homogeni, el que obtés ja no és solució, ' +
          'perquè els termes independents es duplicarien.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 8 · SISTEMAS CON PARÁMETROS
     ================================================================== */

  function evalK(s, kv) {
    s = String(s).trim().replace(/\s+/g, '');
    if (!/^[-+0-9km.\/]+$/.test(s)) return null;
    s = s.replace(/m/g, 'k');
    var a = s.match(/^([+-]?)(\d*(?:\.\d+)?)k([+-]\d+(?:\.\d+)?)?$/);
    if (a) {
      var co = a[2] === '' ? 1 : parseFloat(a[2]);
      if (a[1] === '-') co = -co;
      return co * kv + (a[3] ? parseFloat(a[3]) : 0);
    }
    var b = s.match(/^([+-]?\d+(?:\.\d+)?)([+-])k$/);
    if (b) return parseFloat(b[1]) + (b[2] === '-' ? -kv : kv);
    var num = parseFloat(s);
    return isNaN(num) ? null : num;
  }

  function gridK(txt, kv) {
    var rows = String(txt).trim().split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(function (r) { return r.length; });
    var G = [], c = null;
    for (var i = 0; i < rows.length; i++) {
      var cells = rows[i].split(/[\s,]+/).filter(function (s) { return s.length; });
      var row = [];
      for (var j = 0; j < cells.length; j++) {
        var x = evalK(cells[j], kv);
        if (x === null) return { err: 'No entenc «' + cells[j] + '». Usa nombres o expressions amb k o m.' };
        row.push(x);
      }
      if (c === null) c = row.length; else if (row.length !== c) return { err: 'Totes les equacions han de tenir el mateix nombre de nombres.' };
      G.push(row);
    }
    if (!G.length) return { err: 'Escriu un sistema.' };
    return { M: G, m: G.length, n: c - 1 };
  }

  function rankNum(A0) {
    var A = A0.map(function (r) { return r.slice(); });
    var m = A.length, n = A[0].length, r = 0;
    for (var c = 0; c < n && r < m; c++) {
      var p = -1, best = 1e-9;
      for (var i = r; i < m; i++) if (Math.abs(A[i][c]) > best) { best = Math.abs(A[i][c]); p = i; }
      if (p < 0) continue;
      var t = A[r]; A[r] = A[p]; A[p] = t;
      for (var i2 = r + 1; i2 < m; i2++) {
        var f = A[i2][c] / A[r][c];
        for (var kk = c; kk < n; kk++) A[i2][kk] -= f * A[r][kk];
      }
      r++;
    }
    return r;
  }

  function tipoNum(G, n) {
    var A = G.map(function (r) { return r.slice(0, n); });
    var rA = rankNum(A), rAmp = rankNum(G);
    if (rA !== rAmp) return 'SI';
    return (rA === n) ? 'SCD' : 'SCI';
  }

  S.reg('paramrouche', function (node) {
    build(node, 'Applet · Discussió amb paràmetre',
      'L\'exercici estrella de la prova d\'accés. Usa <code>k</code> o <code>m</code> en els coeficients ' +
      'o en els termes independents: <code>k</code>, <code>-k</code>, <code>2k</code>, <code>k+1</code>, ' +
      '<code>k-1</code>, <code>3k-2</code>. Mou el control lliscant i observa els rangs. ' +
      'Exemple del llibre: <code>1 1 -1 k<br>1 2 -1 3k<br>2 k -1 6</code>, crític en ' +
      k('k=0') + ' i ' + k('k=2') + '.',
      [
        { id: 'S', label: 'Sistema amb paràmetre', rows: 5, value: '1 1 -1 k\n1 2 -1 3k\n2 k -1 6' },
        { id: 'k', label: 'Valor de k', type: 'range', min: -6, max: 6, step: 0.5, value: 1 }
      ],
      function (v) {
        var kv = parseFloat(v.k);
        var g = gridK(v.S, kv);
        if (g.err) return err(g.err);
        var n = g.n, fmt = function (x) { return String(Math.round(x * 10000) / 10000); };
        var Q = g.M.map(function (r) { return r.map(function (x) { return S.parseEntry(fmt(x)) || R(0); }); });
        var A = Q.map(function (r) { return r.slice(0, n); });
        var b = Q.map(function (r) { return r[n]; });
        var res = S.analiza(A, b);
        var h = '<div class="mx-flex"><span>Per a ' + k('k = ' + fmt(kv)) + '</span></div>';
        h += '<div class="mx-flex">' + kd(S.texSistema(A, b)) + '</div>';
        h += '<div class="mx-grid">' + view(A, { name: 'A' }) + viewAmp(Q, n, { name: 'A^{*}' }) + '</div>';
        h += '<table class="ap-tbl"><tbody><tr><td>' + k('\\operatorname{rg}(A)') + '</td><td><b>' + res.rA +
          '</b></td></tr><tr><td>' + k('\\operatorname{rg}(A^{*})') + '</td><td><b>' + res.rAmp +
          '</b></td></tr><tr><td>Incògnites</td><td><b>' + n + '</b></td></tr></tbody></table>';
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SI') h += kd(S.texSolucion(res));
        /* Barrido para detectar cambios de tipo */
        var previo = null, cambios = [];
        for (var x = -6; x <= 6.0001; x += 0.5) {
          var gx = gridK(v.S, x);
          if (gx.err) break;
          var t = tipoNum(gx.M, n);
          if (previo !== null && t !== previo) cambios.push({ k: x, de: previo, a: t });
          previo = t;
        }
        if (cambios.length) {
          h += '<p><b>Canvis de classificació detectats:</b></p>';
          h += '<table class="ap-tbl"><thead><tr><th>Prop de</th><th>De</th><th>A</th></tr></thead><tbody>';
          cambios.forEach(function (c) {
            h += '<tr><td>' + k('k \\approx ' + fmt(c.k)) + '</td><td>' + c.de + '</td><td>' + c.a + '</td></tr>';
          });
          h += '</tbody></table>';
          h += ok('Aquests són els valors crítics que cal estudiar a part. Locàlitzals amb exactitud ' +
            'resolviendo ' + k('|A| = 0') + ' si el sistema és quadrat, o anul·lant els menors si no ho és.');
        } else {
          h += info('En l\'interval explorat no canvia la classificació. Prova l\'exemple de les ' +
            'instruccions, que té dos valors crítics.');
        }
        h += info('<b>Estratègia d\'examen.</b> Primer calcula ' + k('|A|') + ' en funció del paràmetre ' +
          'i resol ' + k('|A| = 0') + ': aquests són els sospitosos. Per a la resta de valors, rang màxim i ' +
          'sistema compatible determinat. I després, <b>cada valor crític per separat</b>, ' +
          'substituint el número i comparant els dos rangs.');
        return h;
      });
  });

  S.reg('paramtabla', function (node) {
    build(node, 'Applet · Taula de casos',
      'Aquí es veu la discussió completa d\'un cop: l\'applet recorre valors del paràmetre i ' +
      'agrupa els resultats, que és exactament la forma en què cal <b>redactar</b> la resposta. ' +
      'Usa <code>k</code> o <code>m</code>. Exemples: <code>1 1 -1 k<br>1 2 -1 3k<br>2 k -1 6</code> · ' +
      '<code>k 1 1 k<br>1 k 1 k<br>1 1 k k</code>.',
      [{ id: 'S', label: 'Sistema amb paràmetre', rows: 5, value: '1 1 -1 k\n1 2 -1 3k\n2 k -1 6' }],
      function (v) {
        var g0 = gridK(v.S, 0);
        if (g0.err) return err(g0.err);
        var n = g0.n;
        var fmt = function (x) { return String(Math.round(x * 10000) / 10000); };
        var tramos = [], actual = null;
        for (var x = -6; x <= 6.0001; x += 0.25) {
          var gx = gridK(v.S, x);
          if (gx.err) break;
          var t = tipoNum(gx.M, n);
          if (!actual || actual.tipo !== t) {
            actual = { tipo: t, desde: x, hasta: x, valores: [x] };
            tramos.push(actual);
          } else { actual.hasta = x; actual.valores.push(x); }
        }
        var h = '<p>Recorregut del paràmetre entre −6 i 6, de quart en quart:</p>';
        h += '<table class="ap-tbl"><thead><tr><th>Valors del paràmetre</th><th>Classificació</th></tr></thead><tbody>';
        tramos.forEach(function (tr) {
          var etq = (tr.valores.length === 1)
            ? k('k = ' + fmt(tr.desde))
            : k(fmt(tr.desde) + ' \\leq k \\leq ' + fmt(tr.hasta));
          h += '<tr' + (tr.valores.length === 1 ? ' class="mx-pivot"' : '') + '><td>' + etq +
            '</td><td>' + tr.tipo + '</td></tr>';
        });
        h += '</tbody></table>';
        var puntuales = tramos.filter(function (t) { return t.valores.length <= 2; });
        if (puntuales.length) {
          h += ok('Les files marcades són els <b>valors crítics</b>: trams d\'un sol punt on la ' +
            'classificació és diferent de la del seu entorn. Són ' +
            puntuales.map(function (t) { return k('k = ' + fmt(t.desde)); }).join(', ') + '.');
          h += '<p><b>Així es redacta la resposta:</b></p><ul>';
          tramos.forEach(function (tr) {
            if (tr.valores.length <= 2) {
              h += '<li>Si ' + k('k = ' + fmt(tr.desde)) + ', el sistema és <b>' + tr.tipo + '</b>.</li>';
            }
          });
          var general = tramos.filter(function (t) { return t.valores.length > 2; });
          if (general.length) {
            h += '<li>Per a qualsevol altre valor de ' + k('k') + ', el sistema és <b>' + general[0].tipo + '</b>.</li>';
          }
          h += '</ul>';
        } else {
          h += info('No es detecten valors crítics en l\'interval explorat: la classificació és la ' +
            'mateixa per a tots els valors provats.');
        }
        h += warn('L\'escombrat va de quart en quart, així que <b>no trobaria</b> un valor crític ' +
          'como ' + k('k = 1/3') + ' ni ' + k('k = \\sqrt{2}') + '. Aquesta taula serveix per a <b>vegeu la forma</b> de la ' +
          'discussió i per a comprovar el teu resultat, mai per a substituir el càlcul algebraic.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 9 · PROBLEMAS
     ================================================================== */

  S.reg('datos', function (node) {
    build(node, 'Applet · El consum de dades del mòbil',
      'El problema amb el qual obre la unitat el llibre de text. En 20 dies has gastat 1292 MB usant ' +
      '5 hores YouTube, 20 hores Twitter i 6 hores Instagram. A més, YouTube consumeix 18 MB per hora més ' +
      'que Instagram, i Twitter consumeix el 15% del que consumeix YouTube. ' +
      'Canvia les dades i observa com varia la solució.',
      [
        { id: 'mb', label: 'MB gastats', type: 'text', value: '1292' },
        { id: 'hy', label: 'Hores de YouTube', type: 'range', min: 1, max: 20, value: 5 },
        { id: 'ht', label: 'Hores de Twitter', type: 'range', min: 1, max: 40, value: 20 },
        { id: 'hi', label: 'Hores d\'Instagram', type: 'range', min: 1, max: 20, value: 6 }
      ],
      function (v) {
        var mb = S.parseEntry(v.mb);
        if (!mb) return err('Escriu un nombre de MB vàlid.');
        var hy = R(parseInt(v.hy, 10)), ht = R(parseInt(v.ht, 10)), hi = R(parseInt(v.hi, 10));
        /* Incógnitas: Y, T, I (MB por hora) */
        var A = [
          [hy, ht, hi],
          [R(1), R(0), R(-1)],
          [R(-3, 20), R(1), R(0)]
        ];
        var b = [mb, R(18), R(0)];
        var h = '<p><b>Plantejament.</b> Cridem ' + k('Y') + ', ' + k('T') + ' e ' + k('I') +
          ' als MB que consumeix cada aplicació per hora. Les tres condicions de l\'enunciat donen:</p>';
        h += kd('\\left\\{\\begin{aligned}' +
          F.tex(hy) + 'Y + ' + F.tex(ht) + 'T + ' + F.tex(hi) + 'I &= ' + F.tex(mb) + ' \\\\ ' +
          'Y - I &= 18 \\\\ ' +
          'T &= 0{,}15\\,Y' +
          '\\end{aligned}\\right.');
        var res = S.analiza(A, b);
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SCD') {
          return h + warn('Amb aquestes dades el sistema no té solució única. Torna als valors ' +
            'originals del llibre: 1292 MB amb 5, 20 i 6 hores.');
        }
        var vals = [];
        res.sol.forEach(function (t) { vals[t.col] = t.cte; });
        h += ok('Solució: YouTube consumeix ' + k(F.tex(vals[0]) + '\\text{ MB/h}') +
          ', Twitter ' + k(F.tex(vals[1]) + '\\text{ MB/h}') +
          ' e Instagram ' + k(F.tex(vals[2]) + '\\text{ MB/h}') + '.');
        h += info('Amb les dades del llibre surten exactament 100, 15 i 82 MB per hora. I ara la pregunta ' +
          'que de debò importa: si la teva tarifa et dóna 2024 MB al mes i segueixes aquest ritme de consum, ' +
          't\'arriben les dades?');
        h += '<hr class="mx-sep">' + warn('L\'interessant del problema és que amb <b>una sola</b> equació, ' +
          'la dels 1292 MB, hi ha infinites solucions: tres incògnites i rang 1. Fan falta ' +
          '<b>dues equacions més independents</b> perquè la solució sigui única. ' +
          'És Rouché-Frobenius aplicat a la factura del mòbil.');
        return h;
      });
  });

  S.reg('problema', function (node) {
    build(node, 'Applet · D\'enunciat a sistema',
      'La part més difícil d\'un problema no és resoldre el sistema, és <b>plantejar-lo</b>. ' +
      'Tria un dels problemes de les fonts, léelo, planteja tu el sistema en paper i després ' +
      'escriu-ho aquí per a comprovar si el teu plantejament dóna la solució que diu l\'enunciat.',
      [
        { id: 'cual', label: 'Problema', type: 'select', value: 'Bitllets del caixer',
          options: ['Bitllets del caixer', 'Examen de 60 preguntes', 'Menjar per a gats', 'Edats de la família', 'Tres tipus de cafè'] },
        { id: 'S', label: 'El vostre sistema', rows: 5, value: '1 1 1 225\n50 20 10 7000\n1 -2 1 0' }
      ],
      function (v) {
        var textos = {
          'Bitllets del caixer': {
            enun: 'El caixer només admet bitllets de 50, 20 i 10 euros. Els divendres dipositen 225 bitllets ' +
              'per un import total de 7000 €. La suma del nombre de bitllets de 50 i de 10 és el doble ' +
              'que el nombre de bitllets de 20. Esbrina quants bitllets hi ha de cada valor.',
            sol: 'x = 100 bitllets de 50, y = 75 de 20, z = 50 de 10',
            pista: 'Les tres condicions són: total de bitllets, total d\'euros i la relació entre quantitats.'
          },
          'Examen de 60 preguntes': {
            enun: 'Un test de 60 preguntes. Cada encert dóna 5 punts, cada fallada treu 2 i cada pregunta ' +
              'no contestada quitació 1. Cal obtenir 150 punts, i a més el nombre de fallades més el ' +
              'quíntuple de les no contestades ha d\'igualar al nombre d\'encerts.',
            sol: '38 encerts, 18 fallades i 4 sense contestar',
            pista: 'Tres condicions: total de preguntes, total de punts i la relació de l\'enunciat.'
          },
          'Menjar per a gats': {
            enun: 'Tres aliments per quilo: Migat porta 600 g de carn, 300 de peix i 100 de verdura; ' +
              'Catomeal porta 300, 400 i 300; Comecat porta 200, 600 i 200. Volem oferir 470 g de carn, ' +
              '370 de peix i 160 de verdura per quilo de mescla. Quin percentatge de cadascun?',
            sol: '62 % de Migat, 22 % de Catomeal i 16 % de Comecat',
            pista: 'Una equació per cada ingredient: carn, peix i verdura.'
          },
          'Edats de la família': {
            enun: 'Pare, mare i filla sumen 70 anys. Fa quatre anys l\'edat del pare era set vegades ' +
              'la de la filla. Dins de quinze anys l\'edat de la filla serà la quarta part de la suma ' +
              'les edats del pare i de la mare.',
            sol: 'pare 32, mare 30, filla 8',
            pista: 'Cura amb els desplaçaments temporals: fa quatre anys tots tenien quatre menys.'
          },
          'Tres tipus de cafè': {
            enun: 'Cafè A a 6 €/kg, B a 8 €/kg i C a 10 €/kg. Es vol una barreja de 80 kg ' +
              'per a vendre a 7 €/kg, i del primer tipus ha d\'entrar el doble del segon més el tercer.',
            sol: '60 kg de A, 0 kg de B i 20 kg de C',
            pista: 'Tres condicions: quilos totals, preu total de la mescla i la relació entre quantitats.'
          }
        };
        var t = textos[v.cual];
        var h = '<div class="mx-info"><b>Enunciat.</b> ' + t.enun + '</div>';
        h += '<p><b>Pista per a plantejar:</b> ' + t.pista + '</p>';
        var p = need(v.S);
        if (p.err) return h + err(p.err);
        h += '<p><b>El vostre sistema:</b></p><div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        var res = S.analiza(p.A, p.b);
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err('El vostre sistema és incompatible, així que hi ha un error en el plantejament: dos de les teves ' +
            'condicions es contradiuen. Revisa els signes.');
        } else if (res.tipo === 'SCI') {
          h += warn('El vostre sistema té infinites solucions, el qual sol significar que et falta una ' +
            'condició de l\'enunciat, o que has escrit dues vegades la mateixa amb un altre aspecte.');
          h += kd(S.texSolucion(res));
        } else {
          h += ok('Sistema compatible determinat. La vostra solució és:');
          h += kd(S.texSolucion(res));
          h += '<p>I la resposta de l\'enunciat és: <b>' + t.sol + '</b>.</p>';
          h += info('Si coincideix, el teu plantejament era correcte. Si no, l\'error està en alguna equació, ' +
            'no en el càlcul: compara-les una a una amb les condicions del text.');
        }
        h += warn('Consell de mètode que val per a tots els problemes: <b>comença escrivint què ' +
          'significa cada incògnita</b>, amb les seves unitats. Sembla una pèrdua de temps i és just ' +
          'contrari: la meitat dels errors de plantejament vénen de no tenir-ho clar.');
        return h;
      });
  });

  /* ==================================================================
     ENTRENADOR
     ================================================================== */

  S.reg('entrenador', function (node) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">Applet · Entrenador de sistemes</h4>' +
      '<div class="mx-instr">Aquí resols tu. L\'applet proposa un sistema, el treballeu <b>en paper</b> ' +
      'i escrius la resposta. Per a classificar escriviu <code>SCD</code>, <code>SCI</code> o <code>SI</code>. ' +
      'Per a resoldre, escriviu els valors separats per espais, admetent fraccions com <code>3/4</code>. ' +
      'Feu clic a <i>Comprova</i> i després <i>Altre exercici</i>.</div>' +
      '<div class="mx-inputs"></div><div class="mx-out ap-out"></div>';
    var box = node.querySelector('.mx-inputs'), out = node.querySelector('.mx-out');

    var sel = document.createElement('select');
    sel.className = 'mx-in';
    ['Clasificar', 'Resol 2×2', 'Resol 3×3', 'Cramer 2\u00d72', 'Homog\u00e9neo'].forEach(function (o) {
      var op = document.createElement('option'); op.value = o; op.textContent = o; sel.appendChild(op);
    });
    var l1 = document.createElement('label');
    l1.className = 'mx-field'; l1.innerHTML = '<span>Mena d\'exercici</span>'; l1.appendChild(sel);

    var resp = document.createElement('input');
    resp.type = 'text'; resp.className = 'mx-in';
    var l2 = document.createElement('label');
    l2.className = 'mx-field'; l2.innerHTML = '<span>La vostra resposta</span>'; l2.appendChild(resp);

    var bC = document.createElement('button');
    bC.className = 'mx-btn'; bC.type = 'button'; bC.textContent = 'Comprova';
    var bS = document.createElement('button');
    bS.className = 'mx-btn mx-sec'; bS.type = 'button'; bS.textContent = 'Visualitza la solució';
    var bN = document.createElement('button');
    bN.className = 'mx-btn mx-sec'; bN.type = 'button'; bN.textContent = 'Un altre exercici';
    var w = document.createElement('div');
    w.className = 'mx-field'; w.innerHTML = '<span>&nbsp;</span>';
    var row = document.createElement('div');
    row.className = 'mx-flex';
    row.appendChild(bC); row.appendChild(bS); row.appendChild(bN);
    w.appendChild(row);

    box.appendChild(l1); box.appendChild(l2); box.appendChild(w);

    var est = { enun: '', tipo: '', esperado: null, res: null, n: 0 };
    var aciertos = 0, intentos = 0;

    function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }

    function nuevo() {
      est.tipo = sel.value;
      var n, A, b, h;
      if (est.tipo === 'Clasificar') {
        n = 3;
        A = []; b = [];
        for (var i = 0; i < 3; i++) {
          A.push([R(rnd(-3, 4)), R(rnd(-3, 4)), R(rnd(-3, 4))]);
          b.push(R(rnd(-5, 6)));
        }
        var dado = rnd(1, 3);
        if (dado === 2) {
          A[2] = A[0].map(function (x, j) { return F.add(x, A[1][j]); });
          b[2] = F.add(b[0], b[1]);
        } else if (dado === 3) {
          A[2] = A[0].map(function (x, j) { return F.add(x, A[1][j]); });
          b[2] = F.add(F.add(b[0], b[1]), R(1));
        }
        est.res = S.analiza(A, b);
        est.esperado = est.res.tipo;
        h = '<p><b>Classifica</b> aquest sistema, escrivint SCD, SCI o SI:</p>';
      } else if (est.tipo === 'Homog\u00e9neo') {
        n = 3;
        A = [];
        for (var i2 = 0; i2 < 3; i2++) A.push([R(rnd(-3, 4)), R(rnd(-3, 4)), R(rnd(-3, 4))]);
        if (rnd(1, 2) === 1) A[2] = A[0].map(function (x, j) { return F.add(x, A[1][j]); });
        b = [R(0), R(0), R(0)];
        est.res = S.analiza(A, b);
        est.esperado = est.res.tipo;
        h = '<p><b>Classifica</b> aquest sistema homogeni. Només té la trivial (SCD) o infinites (SCI)?</p>';
      } else {
        n = (est.tipo === 'Resol 3×3') ? 3 : 2;
        var intentos2 = 0;
        do {
          A = []; b = [];
          for (var i3 = 0; i3 < n; i3++) {
            var fila = [];
            for (var j3 = 0; j3 < n; j3++) fila.push(R(rnd(-3, 4)));
            A.push(fila);
          }
          var sols = [];
          for (var q = 0; q < n; q++) sols.push(R(rnd(-3, 4)));
          b = A.map(function (fila) {
            var s = R(0);
            for (var j4 = 0; j4 < n; j4++) s = F.add(s, F.mul(fila[j4], sols[j4]));
            return s;
          });
          intentos2++;
        } while (F.isZero(S.det(A)) && intentos2 < 60);
        est.res = S.analiza(A, b);
        est.esperado = est.res.sol.map(function (t) { return t.cte; });
        h = '<p><b>Ressol</b> el sistema' + (est.tipo.indexOf('Cramer') === 0 ? ' aplicant la regla de Cramer' : '') +
          ' i escriu els valors separats per espais:</p>';
      }
      est.n = n;
      h += '<div class="mx-flex">' + kd(S.texSistema(A, b)) + '</div>';
      est.enun = h;
      resp.value = '';
      out.innerHTML = h + info('Treballa en paper, escriviu la resposta i premeu <i>Comprova</i>. ' +
        'Marcador: ' + aciertos + ' de ' + intentos + '.');
      S.renderTex(out);
    }

    function comprobar() {
      intentos++;
      var h = est.enun;
      var txt = String(resp.value).trim();
      if (typeof est.esperado === 'string') {
        var mio = txt.toUpperCase().replace(/[^A-Z]/g, '');
        if (mio === est.esperado) { aciertos++; h += ok('Correcte És ' + S.etiqueta(est.esperado) + '.'); }
        else {
          h += err('No. La resposta correcta és <b>' + est.esperado + '</b>, i tu has escrit <b>' +
            (mio || '(nada)') + '</b>.');
          h += info('Compara els dos rangs: ' + k('\\operatorname{rg}(A) = ' + est.res.rA) + ' i ' +
            k('\\operatorname{rg}(A^{*}) = ' + est.res.rAmp) + ', ' + est.res.n + ' incògnites.');
        }
      } else {
        var partes = txt.split(/[\s,]+/).filter(function (s) { return s.length; });
        if (partes.length !== est.n) {
          out.innerHTML = h + err('Escriu ' + est.n + ' valors separats per espais.');
          S.renderTex(out); return;
        }
        var mios = [], malo = false;
        partes.forEach(function (s) {
          var q = S.parseEntry(s);
          if (!q) malo = true; else mios.push(q);
        });
        if (malo) { out.innerHTML = h + err('Algun valor no s\'entén. Usa enters, decimals amb punt o fraccions com 3/4.'); S.renderTex(out); return; }
        var bien = mios.every(function (q, j) { return F.eq(q, est.esperado[j]); });
        if (bien) { aciertos++; h += ok('Correcte'); }
        else {
          h += err('No coincideix. El correcte és ' +
            est.esperado.map(function (q, j) { return k(nombre(j, est.n) + ' = ' + F.tex(q)); }).join(', ') + '.');
          h += info('Substitueix els vostres valors en la primera equació i veureu de seguida si l\'error està ' +
            'aquí o en una de les altres.');
        }
      }
      h += '<p class="mx-mono">Marcador: ' + aciertos + ' de ' + intentos + '.</p>';
      out.innerHTML = h;
      S.renderTex(out);
    }

    function solucion() {
      var h = est.enun;
      if (typeof est.esperado === 'string') h += info('Solució: és ' + S.etiqueta(est.esperado) + '.');
      else h += info('Solució: ' + est.esperado.map(function (q, j) {
        return k(nombre(j, est.n) + ' = ' + F.tex(q));
      }).join(', '));
      h += warn('Mirar la solució abans d\'intentar-ho produeix la sensació d\'haver après ' +
        'sense haver après. Aquest autoengany es paga el dia de l\'examen.');
      out.innerHTML = h;
      S.renderTex(out);
    }

    bC.addEventListener('click', comprobar);
    bS.addEventListener('click', solucion);
    bN.addEventListener('click', nuevo);
    sel.addEventListener('change', nuevo);
    nuevo();
  });

  /* ==================================================================
     DIAGNÓSTICO
     ================================================================== */

  S.reg('diagnostico', function (node) {
    node.classList.add('applet');

    function fila(nombre2, valor, bien) {
      return '<tr><td>' + nombre2 + '</td><td style="color:' + (bien ? '#1b5e20' : '#b71c1c') +
        ';font-weight:600">' + valor + (bien ? ' \u2714' : ' \u2717') + '</td></tr>';
    }

    var esperadas = ['anadir', 'clasifica', 'cramer', 'cramercheck', 'cramergen', 'datos',
      'diagnostico', 'ecuacionlineal', 'entrenador', 'escalonado', 'gauss', 'gaussdisc',
      'gaussparam', 'grafico2', 'homobase', 'homogeneo', 'inversamat', 'matricial',
      'paramrouche', 'paramtabla', 'problema', 'rouche', 'rouchegrado'];
    var faltan = esperadas.filter(function (c) { return !S.registry[c]; });
    var nReg = Object.keys(S.registry).length;

    var tA = F.eq(F.add(R(1, 3), R(1, 6)), R(1, 2));
    var A1 = [[R(1), R(1)], [R(1), R(-1)]];
    var b1 = [R(3), R(1)];
    var r1 = S.analiza(A1, b1);
    var tSCD = (r1.tipo === 'SCD' && F.eq(r1.sol[0].cte, R(2)) && F.eq(r1.sol[1].cte, R(1)));
    var A2 = [[R(1), R(1)], [R(2), R(2)]];
    var tSI = (S.analiza(A2, [R(3), R(7)]).tipo === 'SI');
    var tSCI = (S.analiza(A2, [R(3), R(6)]).tipo === 'SCI');
    var cr = S.cramer(A1, b1);
    var tCr = (!cr.err && F.eq(cr.sol[0], R(2)));
    var tHom = (S.analiza([[R(1), R(1), R(1)]], [R(0)]).libertad === 2);
    var cssOk = getComputedStyle(node).paddingTop !== '0px';

    var h = '<h4 class="mx-title">Applet · Diagnòstic del motor</h4><table class="ap-tbl"><tbody>';
    h += fila('Nucli <code>window.SIS</code>', window.SIS ? 'activo' : 'ausente', !!window.SIS);
    h += fila('KaTeX local <code>window.katex</code>', window.katex ? 'cargado' : 'AUSENTE', !!window.katex);
    h += fila('Full <code>applets.css</code>', cssOk ? 'aplicada' : 'no aplicada', cssOk);
    h += fila('Applets registrats', String(nReg) + (faltan.length ? ' (falten: ' + faltan.join(', ') + ')' : ''), faltan.length === 0);
    h += fila('Aritmètica exacta', '1/3 + 1/6 = 1/2', tA);
    h += fila('Sistema determinat', 'x = 2, y = 1', tSCD);
    h += fila('Sistema incompatible', 'detectado', tSI);
    h += fila('Sistema indeterminat', 'detectado', tSCI);
    h += fila('Regla de Cramer', 'x = 2', tCr);
    h += fila('Graus de llibertat', '2 amb un pla', tHom);
    h += '</tbody></table>';
    h += '<p class="mx-mono" data-sis-count="1">comptant miniaplicacions…</p>';
    h += '<p class="mx-mono">claves: ' + Object.keys(S.registry).sort().join(' \u00b7 ') + '</p>';
    node.innerHTML = h;
    S.renderTex(node);

    setTimeout(function () {
      var todos = document.querySelectorAll('[data-applet-sis]');
      var mont = document.querySelectorAll('[data-applet-sis][data-mounted="1"]');
      var sin = [];
      for (var i = 0; i < todos.length; i++) {
        if (todos[i].getAttribute('data-mounted') !== '1') sin.push(todos[i].getAttribute('data-applet-sis'));
      }
      var dest = node.querySelector('[data-sis-count="1"]');
      if (!dest) return;
      var bien = (mont.length === todos.length);
      dest.innerHTML = 'miniaplicacions en la pàgina: ' + todos.length + ', muntats: ' + mont.length + (bien ? ' \u2714' : ' \u2717');
      dest.style.color = bien ? '#1b5e20' : '#b71c1c';
      dest.style.fontWeight = '600';
      if (!bien) {
        var av = document.createElement('div');
        av.className = 'mx-bad';
        av.innerHTML = 'Sense muntar: <code>' + sin.join('</code>, <code>') + '</code>.';
        node.appendChild(av);
      }
      if (S.log.length) {
        var e2 = document.createElement('div');
        e2.className = 'mx-warn';
        e2.innerHTML = 'Incidències a <code>window.SIS.log</code>: ' + S.log.length +
          '. Consulta la consola amb <code>SIS.log</code>.';
        node.appendChild(e2);
      }
    }, 120);
  });

  /* ------------------------------------------------------------------
     MONTAJE DE LOS NODOS PENDIENTES
     ------------------------------------------------------------------ */

  function mount() {
    var nodes = document.querySelectorAll('[data-applet-sis]');
    for (var i = 0; i < nodes.length; i++) {
      var node = nodes[i];
      if (node.getAttribute('data-mounted') === '1') continue;
      var key = node.getAttribute('data-applet-sis');
      var fn = S.registry[key];
      node.setAttribute('data-mounted', '1');
      if (!fn) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">No existeix cap applet amb la clau <code>' +
          S.esc(key) + '</code>. Claus disponibles: <code>' +
          Object.keys(S.registry).sort().join('</code>, <code>') + '</code>.</div>';
        S.log.push({ clave: key, error: 'clau inexistent' });
        continue;
      }
      try { fn(node); }
      catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">L\'applet <code>' + S.esc(key) +
          '</code> no ha pogut muntar-se: ' + S.esc(e.message) + '</div>';
        S.log.push({ clave: key, error: e.message, stack: e.stack });
      }
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () { setTimeout(mount, 0); });
  } else {
    setTimeout(mount, 0);
  }
})();
