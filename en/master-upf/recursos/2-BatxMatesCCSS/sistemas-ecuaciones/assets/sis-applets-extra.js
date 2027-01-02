/* =====================================================================
   sis-applets-extra.js · Tema 3 Sistemas de ecuaciones · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/sistemas-ecuaciones/assets/sis-applets-extra.js

   Applets de los apartados 3.4 a 3.9 (usa el núcleo window.SIS):
     rouche · rouchegrado · anadir
     cramercheck · cramer · cramergen
     homogeneo · homobase
     paramrouche · paramtabla
     datos · problema · entrenador · diagnostico

   El mismo archivo sirve para los tres idiomas (ver sis-applets.js).
   ===================================================================== */
(function () {
  'use strict';

  var S = window.SIS;
  if (!S) {
    var avisos = document.querySelectorAll('[data-applet-sis]');
    for (var z = 0; z < avisos.length; z++) {
      avisos[z].innerHTML = '<div class="mx-bad ap-err"><code>sis-applets.js</code> ✗</div>';
    }
    return;
  }

  var t = S.t, F = S.F, R = S.R, CERO = S.CERO, UNO = S.UNO, k = S.k, kd = S.kd, COMA = S.COMA;
  var view = S.view, viewDet = S.viewDet, viewAmp = S.viewAmp, vec = S.vec;
  var ok = S.ok, info = S.info, warn = S.warn, err = S.err, esc = S.esc;
  var build = S.build, need = S.need, nombre = S.nombre, ps = S.ps;
  var FORMATO = S.FORMATO, etiqueta = S.etiqueta, pasos = S.pasos;
  var nEc = S.nEc, nInc = S.nInc, nPar = S.nPar, nGrados = S.nGrados;

  var SIST = t('Sistema', 'Sistema', 'System');
  function sis(p) { return '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>'; }
  function tablaRangos(res) {
    return '<table class="ap-tbl"><tbody><tr><td>' + k('\\operatorname{rg}(A)') + '</td><td><b>' + res.rA + '</b></td></tr>' +
      '<tr><td>' + k('\\operatorname{rg}(A^{*})') + '</td><td><b>' + res.rAmp + '</b></td></tr>' +
      '<tr><td>' + t('Incógnitas', 'Incògnites', 'Unknowns') + '</td><td><b>' + res.n + '</b></td></tr></tbody></table>';
  }

  /* ==================================================================
     3.4 · Teorema de Rouché-Frobenius
     ================================================================== */
  S.reg('rouche', function (node) {
    build(node, t('Teorema de Rouché-Frobenius', 'Teorema de Rouché-Frobenius', 'Rouché-Frobenius theorem'),
      t('El teorema compara el rango de la matriz de coeficientes ', 'El teorema compara el rang de la matriu de coeficients ', 'The theorem compares the rank of the coefficient matrix ') +
        k('A') + t(' con el de la ampliada ', ' amb el de l’ampliada ', ' with that of the augmented matrix ') + k('A^{*}') + '. ' + FORMATO,
      [
        { id: 'S', label: SIST, rows: 5, value: '1 -3 1 2\n-2 0 2 0\n1 -4 -3 -2' },
        ps([
          [t('Determinado', 'Determinat', 'Determinate'), '1 -3 1 2\n-2 0 2 0\n1 -4 -3 -2'],
          [t('Indeterminado', 'Indeterminat', 'Indeterminate'), '1 -3 1 2\n-2 0 2 0\n-1 -3 3 2'],
          [t('Incompatible', 'Incompatible', 'Inconsistent'), '1 -3 1 2\n-2 0 2 0\n-1 -3 3 8']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var res = S.analiza(p.A, p.b);
        var h = sis(p);
        h += '<div class="mx-grid">' + view(p.A, { name: 'A' }) + viewAmp(p.amp, p.n, { name: 'A^{*}' }) + '</div>';
        h += tablaRangos(res);
        if (res.rA !== res.rAmp) {
          h += err(k('\\operatorname{rg}(A) \\neq \\operatorname{rg}(A^{*})') + t(': el sistema es ', ': el sistema és ', ': the system is ') + etiqueta('SI') + '.');
          h += info(t('La columna de términos independientes aporta algo que contradice a los coeficientes.',
            'La columna de termes independents aporta una informació que contradiu els coeficients.',
            'The column of constant terms carries information that contradicts the coefficients.'));
        } else if (res.rA === res.n) {
          h += ok(t('Los rangos coinciden y son iguales al número de incógnitas: ', 'Els rangs coincideixen i són iguals al nombre d’incògnites: ', 'The ranks agree and equal the number of unknowns: ') + etiqueta('SCD') + '.');
          h += kd(S.texSolucion(res));
        } else {
          h += ok(t('Los rangos coinciden pero son menores que el número de incógnitas: ', 'Els rangs coincideixen però són menors que el nombre d’incògnites: ', 'The ranks agree but are smaller than the number of unknowns: ') +
            etiqueta('SCI') + t(', con ', ', amb ', ', with ') + nGrados(res.libertad) + '.');
          h += kd(S.texSolucion(res));
        }
        h += kd('\\operatorname{rg}(A) = \\operatorname{rg}(A^{*}) = r \\;\\begin{cases} r = n & \\text{SCD} \\\\ r < n & \\text{SCI}\\end{cases} \\qquad \\operatorname{rg}(A) < \\operatorname{rg}(A^{*}) \\;\\Rightarrow\\; \\text{SI}');
        h += info(k('\\operatorname{rg}(A^{*})') + t(' solo puede ser igual a ', ' només pot ser igual a ', ' can only equal ') + k('\\operatorname{rg}(A)') +
          t(' o una unidad mayor, porque la ampliada solo tiene una columna más.', ' o una unitat més gran, perquè l’ampliada només té una columna més.',
            ' or be one larger, because the augmented matrix has just one extra column.'));
        return h;
      });
  });

  S.reg('rouchegrado', function (node) {
    build(node, t('Grados de libertad', 'Graus de llibertat', 'Degrees of freedom'),
      t('En un sistema compatible indeterminado, la solución depende de ', 'En un sistema compatible indeterminat, la solució depèn de ', 'In a consistent indeterminate system the solution depends on ') +
        k('n - r') + t(' parámetros: incógnitas menos rango. ', ' paràmetres: incògnites menys rang. ', ' parameters: unknowns minus rank. ') + FORMATO,
      [
        { id: 'S', label: SIST, rows: 4, value: '1 1 1 3\n2 2 2 6' },
        ps([
          [t('Dos parámetros', 'Dos paràmetres', 'Two parameters'), '1 1 1 3\n2 2 2 6'],
          [t('Un parámetro', 'Un paràmetre', 'One parameter'), '1 1 1 3\n1 -1 0 1'],
          [t('Ninguno', 'Cap', 'None'), '1 1 1 6\n1 -1 0 -1\n0 1 -1 -1'],
          [t('Incompatible', 'Incompatible', 'Inconsistent'), '1 1 1 3\n2 2 2 7']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var res = S.analiza(p.A, p.b), n = p.n;
        var h = sis(p) + '<p>' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          return h + err(t('Un sistema incompatible no tiene soluciones, así que no tiene grados de libertad.',
            'Un sistema incompatible no té solucions, així que no té graus de llibertat.', 'An inconsistent system has no solutions, so it has no degrees of freedom.'));
        }
        h += kd('n - r = ' + n + ' - ' + res.rA + ' = ' + (n - res.rA));
        if (res.libertad === 0) {
          h += ok(t('Cero grados de libertad: la solución es <b>única</b>.', 'Zero graus de llibertat: la solució és <b>única</b>.', 'Zero degrees of freedom: the solution is <b>unique</b>.'));
        } else {
          h += ok(nGrados(res.libertad) + ' → ' + t('la solución depende de ', 'la solució depèn de ', 'the solution depends on ') + nPar(res.libertad) + '. ' +
            t('Incógnitas libres: ', 'Incògnites lliures: ', 'Free unknowns: ') + res.libres.map(function (c) { return k(nombre(c, n)); }).join(', ') + '.');
        }
        h += kd(S.texSolucion(res));
        h += info(t('Las ecuaciones que <b>aportan información</b> son tantas como el rango, no como las escritas. En «dos parámetros», la segunda ecuación es el doble de la primera y no aporta nada.',
          'Les equacions que <b>aporten informació</b> són tantes com el rang, no com les escrites. A «dos paràmetres», la segona equació és el doble de la primera i no aporta res.',
          'The equations that <b>carry information</b> number as many as the rank, not as many as are written. In “two parameters”, the second equation is twice the first and adds nothing.'));
        h += warn(t('Se puede elegir <b>qué</b> incógnitas hacen de parámetro, así que dos respuestas con distinto aspecto pueden ser correctas. Lo que no cambia es <b>cuántos</b> parámetros hay.',
          'Es pot triar <b>quines</b> incògnites fan de paràmetre, així que dues respostes amb aspecte diferent poden ser correctes. El que no canvia és <b>quants</b> paràmetres hi ha.',
          'You may choose <b>which</b> unknowns act as parameters, so two answers that look different can both be correct. What never changes is <b>how many</b> parameters there are.'));
        return h;
      });
  });

  S.reg('anadir', function (node) {
    build(node, t('Añadir una ecuación', 'Afegir una equació', 'Adding an equation'),
      t('Escribe un sistema y la ecuación que quieres añadirle; el applet te dice qué tipo de sistema resulta.',
        'Escriu un sistema i l’equació que hi vols afegir; l’applet et diu quin tipus de sistema en resulta.',
        'Type a system and the equation you want to add; the applet tells you what kind of system results.') + ' ' + FORMATO,
      [
        { id: 'S', label: t('Sistema de partida', 'Sistema de partida', 'Starting system'), rows: 3, value: '2 2 -1 1\n-1 -1 1 3' },
        { id: 'E', label: t('Ecuación que se añade', 'Equació que s’afegeix', 'Equation to add'), rows: 2, value: '1 0 0 0' },
        { type: 'presets', list: [
          { l: t('Quiero SCD', 'Vull SCD', 'I want SCD'), v: { S: '2 2 -1 1\n-1 -1 1 3', E: '1 0 0 0' } },
          { l: t('Quiero SCI', 'Vull SCI', 'I want SCI'), v: { S: '2 2 -1 1\n-1 -1 1 3', E: '1 1 0 4' } },
          { l: t('Quiero SI', 'Vull SI', 'I want SI'), v: { S: '2 2 -1 1\n-1 -1 1 3', E: '4 4 -2 0' } }
        ] }
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var q = need(v.E);
        if (q.err) return err(q.err);
        if (q.m !== 1) return err(t('Añade <b>una sola</b> ecuación.', 'Afegeix <b>una sola</b> equació.', 'Add <b>just one</b> equation.'));
        if (q.n !== p.n) return err(t('La ecuación nueva tiene ' + nInc(q.n) + ' y el sistema, ' + nInc(p.n) + '. Escribe un 0 donde falte una incógnita.',
          'L’equació nova té ' + nInc(q.n) + ' i el sistema, ' + nInc(p.n) + '. Escriu un 0 on falti una incògnita.',
          'The new equation has ' + nInc(q.n) + ' and the system has ' + nInc(p.n) + '. Type 0 where an unknown is missing.'));
        var antes = S.analiza(p.A, p.b), A2 = p.A.concat(q.A), b2 = p.b.concat(q.b), despues = S.analiza(A2, b2);
        var rgs = function (r) { return ' (' + k('\\operatorname{rg}(A) = ' + r.rA) + ', ' + k('\\operatorname{rg}(A^{*}) = ' + r.rAmp) + ')'; };
        var h = '<p><b>' + t('Antes:', 'Abans:', 'Before:') + '</b> ' + etiqueta(antes.tipo) + rgs(antes) + '</p>';
        h += '<p><b>' + t('Después de añadir la ecuación:', 'Després d’afegir l’equació:', 'After adding the equation:') + '</b> ' + etiqueta(despues.tipo) + rgs(despues) + '</p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(A2, b2)) + '</div>';
        if (antes.tipo === 'SI') {
          h += warn(t('El sistema de partida ya era incompatible: ninguna ecuación nueva lo puede arreglar.',
            'El sistema de partida ja era incompatible: cap equació nova no ho pot arreglar.', 'The starting system was already inconsistent: no new equation can fix it.'));
        } else if (despues.tipo === 'SI') {
          h += err(t('La ecuación nueva <b>contradice</b> a las anteriores: sus coeficientes son combinación de los que había, pero su término independiente no cumple la misma combinación.',
            'L’equació nova <b>contradiu</b> les anteriors: els seus coeficients són combinació dels que hi havia, però el terme independent no compleix la mateixa combinació.',
            'The new equation <b>contradicts</b> the others: its coefficients are a combination of the existing ones, but its constant term does not follow the same combination.'));
        } else if (despues.rA === antes.rA) {
          h += ok(t('La ecuación añadida es una <b>combinación lineal</b> de las anteriores: no aporta nada nuevo.',
            'L’equació afegida és una <b>combinació lineal</b> de les anteriors: no aporta res de nou.', 'The added equation is a <b>linear combination</b> of the others: it adds nothing new.'));
          h += kd(S.texSolucion(despues));
        } else {
          h += ok(t('La ecuación nueva aporta información independiente: el rango sube de ' + antes.rA + ' a ' + despues.rA + (despues.tipo === 'SCD' ? ' e iguala al número de incógnitas.' : ', pero todavía es menor que el número de incógnitas.'),
            'L’equació nova aporta informació independent: el rang puja de ' + antes.rA + ' a ' + despues.rA + (despues.tipo === 'SCD' ? ' i iguala el nombre d’incògnites.' : ', però encara és menor que el nombre d’incògnites.'),
            'The new equation adds independent information: the rank rises from ' + antes.rA + ' to ' + despues.rA + (despues.tipo === 'SCD' ? ' and equals the number of unknowns.' : ', but it is still smaller than the number of unknowns.')));
          h += kd(S.texSolucion(despues));
        }
        h += info(t('Para conseguir <b>SCD</b>, añade una ecuación que no sea combinación de las anteriores. Para <b>SCI</b>, una combinación exacta de las que hay, término independiente incluido. Para <b>SI</b>, copia los coeficientes de una combinación y <b>cambia</b> el término independiente.',
          'Per aconseguir <b>SCD</b>, afegeix una equació que no sigui combinació de les anteriors. Per a <b>SCI</b>, una combinació exacta de les que hi ha, terme independent inclòs. Per a <b>SI</b>, copia els coeficients d’una combinació i <b>canvia</b> el terme independent.',
          'To get <b>SCD</b>, add an equation that is not a combination of the others. For <b>SCI</b>, add an exact combination of them, constant term included. For <b>SI</b>, copy the coefficients of a combination and <b>change</b> the constant term.'));
        return h;
      });
  });

  /* ==================================================================
     3.5 · Regla de Cramer
     ================================================================== */
  S.reg('cramercheck', function (node) {
    build(node, t('¿Se puede aplicar Cramer?', 'Es pot aplicar Cramer?', 'Can Cramer’s rule be used?'),
      t('Antes de calcular hay que comprobar dos condiciones: <b>tantas ecuaciones como incógnitas</b> y <b>determinante distinto de cero</b>.',
        'Abans de calcular cal comprovar dues condicions: <b>tantes equacions com incògnites</b> i <b>determinant diferent de zero</b>.',
        'Before computing, check two conditions: <b>as many equations as unknowns</b> and a <b>non-zero determinant</b>.') + ' ' + FORMATO,
      [
        { id: 'S', label: SIST, rows: 4, value: '2 1 2\n-3 -2 -1' },
        ps([
          [t('Sí se puede', 'Sí que es pot', 'Yes'), '2 1 2\n-3 -2 -1'],
          [t('Faltan ecuaciones', 'Falten equacions', 'Too few equations'), '1 1 1 2\n1 -1 0 0'],
          [t('Determinante 0', 'Determinant 0', 'Determinant 0'), '1 1 2\n2 2 4']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, c1 = p.m === n;
        var si = '✔ ' + t('sí', 'sí', 'yes'), no = '✗ ' + t('no', 'no', 'no');
        var h = sis(p);
        h += '<table class="ap-tbl"><thead><tr><th>' + t('Condición', 'Condició', 'Condition') + '</th><th>' + t('Tu sistema', 'El teu sistema', 'Your system') +
          '</th><th>' + t('¿Se cumple?', 'Es compleix?', 'Met?') + '</th></tr></thead><tbody>';
        h += '<tr><td>' + t('Tantas ecuaciones como incógnitas', 'Tantes equacions com incògnites', 'As many equations as unknowns') + '</td><td>' + nEc(p.m) + ', ' + nInc(n) + '</td><td>' + (c1 ? si : no) + '</td></tr>';
        var d = c1 ? S.det(p.A) : null;
        if (c1) h += '<tr><td>' + k('|A| \\neq 0') + '</td><td>' + k('|A| = ' + F.tex(d)) + '</td><td>' + (!F.isZero(d) ? si : no) + '</td></tr>';
        h += '</tbody></table>';
        if (c1 && !F.isZero(d)) {
          h += ok(t('Se puede aplicar Cramer. Además, ya sabemos que el sistema es compatible determinado: como ', 'Es pot aplicar Cramer. A més, ja sabem que el sistema és compatible determinat: com que ', 'Cramer’s rule applies. Moreover, the system is consistent and determinate: since ') +
            k('|A| \\neq 0') + t(', los dos rangos valen ' + n + '.', ', tots dos rangs valen ' + n + '.', ', both ranks equal ' + n + '.'));
        } else if (c1) {
          h += err(t('No se puede aplicar Cramer directamente porque ', 'No es pot aplicar Cramer directament perquè ', 'Cramer’s rule cannot be applied directly because ') + k('|A| = 0') +
            t('. Estudia el sistema con Rouché-Frobenius y, si es compatible, usa la <b>generalización</b> de Cramer (apartado 3.6).',
              '. Estudia el sistema amb Rouché-Frobenius i, si és compatible, fes servir la <b>generalització</b> de Cramer (apartat 3.6).',
              '. Study the system with Rouché-Frobenius and, if it is consistent, use the <b>generalization</b> of Cramer’s rule (section 3.6).'));
        } else {
          h += err(t('Cramer directo exige una matriz <b>cuadrada</b>. Con ' + nEc(p.m) + ' y ' + nInc(n) + ' no hay determinante de ', 'Cramer directe exigeix una matriu <b>quadrada</b>. Amb ' + nEc(p.m) + ' i ' + nInc(n) + ' no hi ha determinant d’', 'Direct Cramer requires a <b>square</b> matrix. With ' + nEc(p.m) + ' and ' + nInc(n) + ' there is no determinant of ') +
            k('A') + t('. Usa la generalización del apartado 3.6.', '. Fes servir la generalització de l’apartat 3.6.', '. Use the generalization in section 3.6.'));
        }
        h += info(t('Para tu información, el sistema es ', 'Per a la teva informació, el sistema és ', 'For your information, the system is ') + etiqueta(S.analiza(p.A, p.b).tipo) + '.');
        return h;
      });
  });

  S.reg('cramer', function (node) {
    build(node, t('Regla de Cramer', 'Regla de Cramer', 'Cramer’s rule'),
      t('Cada incógnita es un cociente de determinantes: en el numerador se <b>sustituye su columna</b> por la de términos independientes.',
        'Cada incògnita és un quocient de determinants: al numerador se <b>substitueix la seva columna</b> per la de termes independents.',
        'Each unknown is a quotient of determinants: in the numerator, <b>its column is replaced</b> by the column of constant terms.') + ' ' + FORMATO,
      [
        { id: 'S', label: SIST, rows: 5, value: '2 -3 1 -2\n-2 0 -2 0\n3 -2 -3 4' },
        ps([
          [t('Ejemplo del libro', 'Exemple del llibre', 'Textbook example'), '2 -3 1 -2\n-2 0 -2 0\n3 -2 -3 4'],
          ['2×2', '2 1 2\n-3 -2 -1'],
          [t('Determinante 0', 'Determinant 0', 'Determinant 0'), '1 2 3\n2 4 6']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, h = sis(p), cr = S.cramer(p.A, p.b);
        if (cr.err) {
          h += err(cr.err);
          var tipo = S.analiza(p.A, p.b).tipo;
          h += info(t('El sistema es ', 'El sistema és ', 'The system is ') + etiqueta(tipo) + (tipo === 'SI'
            ? t(': no tiene solución, así que no hay nada que calcular.', ': no té solució, així que no hi ha res a calcular.', ': it has no solution, so there is nothing to compute.')
            : t('. Como es compatible, el apartado 3.6 explica cómo usar Cramer igualmente.', '. Com que és compatible, l’apartat 3.6 explica com fer servir Cramer igualment.', '. Since it is consistent, section 3.6 shows how to use Cramer anyway.')));
          return h;
        }
        h += '<div class="mx-flex">' + viewDet(p.A, { name: '|A|' }) + k('= ' + F.tex(cr.det)) + '</div>';
        h += ok(k('|A| \\neq 0') + t(': el sistema es compatible determinado y Cramer se puede aplicar.', ': el sistema és compatible determinat i es pot aplicar Cramer.', ': the system is consistent and determinate, and Cramer’s rule applies.'));
        h += '<div class="mx-steps">';
        cr.dets.forEach(function (dj, j) {
          h += '<div class="mx-step"><span class="mx-step-lab">' + t('Columna de ', 'Columna de ', 'Column of ') + k(nombre(j, n)) + t(' sustituida', ' substituïda', ' replaced') + '</span>' +
            viewDet(dj.M, { hiCol: j }) + k('= ' + F.tex(dj.val)) + '</div>';
        });
        h += '</div>';
        h += kd('\\begin{aligned}' + cr.sol.map(function (s, j) {
          return nombre(j, n) + ' &= \\dfrac{' + F.tex(cr.dets[j].val) + '}{' + F.tex(cr.det) + '} = ' + F.tex(s);
        }).join(' \\\\ ') + '\\end{aligned}');
        var X = vec(cr.sol), comp = S.mulM(p.A, X), B = vec(p.b);
        h += '<div class="mx-flex"><span>' + t('Comprobación:', 'Comprovació:', 'Check:') + '</span>' + view(comp, { name: 'A\\cdot X' }) + '<span>' + t('coincide con', 'coincideix amb', 'equals') + '</span>' + view(B, { name: 'B' }) + '</div>';
        h += warn(t('El descuido típico es sustituir la columna equivocada: para ', 'L’error típic és substituir la columna equivocada: per a ', 'The typical slip is replacing the wrong column: for ') + k('y') +
          t(' se cambia la <b>segunda</b> columna. El denominador, ', ' es canvia la <b>segona</b> columna. El denominador, ', ' you replace the <b>second</b> column. The denominator, ') + k('|A|') +
          t(', es el mismo para todas las incógnitas.', ', és el mateix per a totes les incògnites.', ', is the same for every unknown.'));
        return h;
      });
  });

  /* ==================================================================
     3.6 · Cramer generalizado
     ================================================================== */
  function combos(n, s) {
    var out = [];
    (function rec(ini, sel) {
      if (sel.length === s) { out.push(sel); return; }
      for (var i = ini; i <= n - (s - sel.length); i++) rec(i + 1, sel.concat(i));
    })(0, []);
    return out;
  }

  S.reg('cramergen', function (node) {
    build(node, t('Cramer generalizado', 'Cramer generalitzat', 'Generalized Cramer'),
      t('Cramer también sirve para sistemas compatibles indeterminados o con distinto número de ecuaciones que de incógnitas: se eligen tantas ecuaciones como el rango y las incógnitas sobrantes pasan al segundo miembro como parámetros.',
        'Cramer també serveix per a sistemes compatibles indeterminats o amb diferent nombre d’equacions que d’incògnites: es trien tantes equacions com el rang i les incògnites sobrants passen al segon membre com a paràmetres.',
        'Cramer’s rule also works for indeterminate systems, or when equations and unknowns differ in number: keep as many equations as the rank and move the extra unknowns to the right-hand side as parameters.') + ' ' + FORMATO,
      [
        { id: 'S', label: SIST, rows: 5, value: '3 1 -1 2\n-2 1 -1 1\n1 2 -2 3' },
        ps([
          [t('Ejemplo del libro', 'Exemple del llibre', 'Textbook example'), '3 1 -1 2\n-2 1 -1 1\n1 2 -2 3'],
          [t('Dos parámetros', 'Dos paràmetres', 'Two parameters'), '1 1 1 1 3\n1 -1 2 0 1'],
          [t('Sobran ecuaciones', 'Sobren equacions', 'Extra equations'), '1 1 3\n1 -1 1\n2 0 4']
        ])
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = sis(p);
        h += '<p>' + k('\\operatorname{rg}(A) = ' + res.rA) + ', ' + k('\\operatorname{rg}(A^{*}) = ' + res.rAmp) + ', ' + nInc(n) + ' → ' + etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') return h + err(t('Es incompatible: no hay nada que resolver.', 'És incompatible: no hi ha res a resoldre.', 'It is inconsistent: there is nothing to solve.'));
        var r = res.rA;
        if (r === 0) return h + info(t('Todos los coeficientes son cero: las incógnitas son libres.', 'Tots els coeficients són zero: les incògnites són lliures.', 'All coefficients are zero: every unknown is free.'));
        var piv = res.rref.piv, libres = res.libres;
        var filas = combos(p.m, r).filter(function (fs) {
          return !F.isZero(S.det(fs.map(function (i) { return piv.map(function (c) { return p.A[i][c]; }); })));
        })[0];
        var M = filas.map(function (i) { return piv.map(function (c) { return p.A[i][c]; }); });
        var cte = filas.map(function (i) { return p.b[i]; });
        var coefs = filas.map(function (i) { return libres.map(function (c) { return F.neg(p.A[i][c]); }); });
        var rhs = filas.map(function (_, q) { return S.afinTex(cte[q], coefs[q]); });
        var D = S.det(M);
        var p1 = '<b>' + t('Ecuaciones. ', 'Equacions. ', 'Equations. ') + '</b>' + t('El rango es ' + r + ': nos quedamos con ' + (r === 1 ? 'la ecuación ' : 'las ecuaciones ') + filas.map(function (i) { return i + 1; }).join(', ') + (p.m > r ? ' (las demás no aportan información).' : '.'),
          'El rang és ' + r + ': ens quedem amb ' + (r === 1 ? 'l’equació ' : 'les equacions ') + filas.map(function (i) { return i + 1; }).join(', ') + (p.m > r ? ' (les altres no aporten informació).' : '.'),
          'The rank is ' + r + ': we keep equation' + (r === 1 ? ' ' : 's ') + filas.map(function (i) { return i + 1; }).join(', ') + (p.m > r ? ' (the others add no information).' : '.'));
        var unaPiv = piv.length === 1, unaLibre = libres.length === 1;
        var p2 = '<b>' + t('Incógnitas. ', 'Incògnites. ', 'Unknowns. ') + '</b>' + (unaPiv ? t('Incógnita principal: ', 'Incògnita principal: ', 'Main unknown: ') : t('Incógnitas principales: ', 'Incògnites principals: ', 'Main unknowns: ')) +
          piv.map(function (c) { return k(nombre(c, n)); }).join(', ') +
          (libres.length ? '. ' + (unaLibre ? t('Pasa al segundo miembro como parámetro: ', 'Passa al segon membre com a paràmetre: ', 'Moved to the right-hand side as a parameter: ')
            : t('Pasan al segundo miembro como parámetros: ', 'Passen al segon membre com a paràmetres: ', 'Moved to the right-hand side as parameters: ')) +
            libres.map(function (c, q) { return k(nombre(c, n) + ' = ' + S.LETRAS[q]); }).join(', ') : '') + '.';
        var sistRed = M.map(function (row, q) {
          var s = '';
          row.forEach(function (a, j) {
            if (F.isZero(a)) return;
            var neg = F.sign(a) < 0, ab = F.abs(a);
            s += (s === '' ? (neg ? '-' : '') : (neg ? ' - ' : ' + ')) + (F.eq(ab, UNO) ? '' : F.tex(ab)) + nombre(piv[j], n);
          });
          return (s || '0') + ' &= ' + rhs[q];
        });
        p2 += kd('\\left\\{\\begin{aligned}' + sistRed.join(' \\\\ ') + '\\end{aligned}\\right.');
        var p3;
        if (r === 1) {
          p3 = '<b>' + t('Despejar. ', 'Aïllar. ', 'Solve. ') + '</b>' + t('Con una sola incógnita principal basta despejarla:', 'Amb una sola incògnita principal només cal aïllar-la:', 'With a single main unknown, just solve for it:');
        } else {
          p3 = '<b>Cramer. </b>' + t('El menor de las incógnitas principales no es cero, así que el sistema reducido se resuelve por Cramer:', 'El menor de les incògnites principals no és zero, així que el sistema reduït es resol per Cramer:', 'The minor of the main unknowns is not zero, so the reduced system is solved by Cramer’s rule:');
          p3 += '<div class="mx-flex">' + viewDet(M, { name: '|M|' }) + k('= ' + F.tex(D)) + '</div>';
        }
        p3 += '<div class="mx-steps">';
        piv.forEach(function (col, q) {
          var Mj = M.map(function (row, i) { var c = row.slice(); c[q] = rhs[i]; return c; });
          var sustituir = function (valores) { return M.map(function (row, i) { var c = row.slice(); c[q] = valores[i]; return c; }); };
          var dc = S.det(sustituir(cte));
          var df = libres.map(function (_, f) { return S.det(sustituir(coefs.map(function (x) { return x[f]; }))); });
          var num = S.afinTex(dc, df);
          var sol = S.afinTex(F.div(dc, D), df.map(function (x) { return F.div(x, D); }));
          var frac = '\\dfrac{' + num + '}{' + F.tex(D) + '}';
          var arriba = r === 1 ? null : viewInline(Mj, q);
          var paso = nombre(col, n) + ' = ';
          if (F.eq(D, UNO)) paso += (arriba ? arriba + ' = ' : '') + num;
          else {
            paso += (arriba ? '\\dfrac{' + arriba + '}{' + F.tex(D) + '} = ' : '') + frac;
            if (sol.split('\\tfrac').join('\\dfrac') !== frac) paso += ' = ' + sol;
          }
          p3 += '<div class="mx-step"><span class="mx-step-lab">' + t('Incógnita ', 'Incògnita ', 'Unknown ') + k(nombre(col, n)) + '</span>' + kd(paso) + '</div>';
        });
        p3 += '</div>';
        h += pasos([p1, p2, p3, '<b>' + t('Solución.', 'Solució.', 'Solution.') + '</b>' + kd(S.texSolucion(res))]);
        h += warn(t('Al elegir qué incógnitas pasan al segundo miembro, el menor de las que se quedan debe ser <b>distinto de cero</b>. Si eliges mal, el método se atasca.',
          'En triar quines incògnites passen al segon membre, el menor de les que es queden ha de ser <b>diferent de zero</b>. Si tries malament, el mètode s’encalla.',
          'When choosing which unknowns to move, the minor of those that stay must be <b>non-zero</b>. A bad choice makes the method fail.'));
        return h;
      });
  });
  function viewInline(M, col) { return S.texM(M, { bars: true, hiCol: col }); }

  /* ==================================================================
     3.7 · Sistemas homogéneos
     ================================================================== */
  function homogeneo(txt) {
    var ls = S.lineas(txt);
    if (!ls.length) return { err: t('Escribe los coeficientes del sistema.', 'Escriu els coeficients del sistema.', 'Type the coefficients of the system.') };
    return need(ls.map(function (l) { return S.celdas(l).join(' ') + ' 0'; }).join('\n'));
  }
  var COEF = t('Coeficientes (sin la columna de ceros)', 'Coeficients (sense la columna de zeros)', 'Coefficients (without the zero column)');
  function psA(lista) { return { type: 'presets', list: lista.map(function (p) { return { l: p[0], v: { A: p[1] } }; }) }; }

  S.reg('homogeneo', function (node) {
    build(node, t('Sistemas homogéneos', 'Sistemes homogenis', 'Homogeneous systems'),
      t('Un sistema es <b>homogéneo</b> cuando todos los términos independientes son cero. Escribe solo los coeficientes, una ecuación por línea: el applet añade la columna de ceros.',
        'Un sistema és <b>homogeni</b> quan tots els termes independents són zero. Escriu només els coeficients, una equació per línia: l’applet hi afegeix la columna de zeros.',
        'A system is <b>homogeneous</b> when every constant term is zero. Type only the coefficients, one equation per line: the applet adds the column of zeros.'),
      [
        { id: 'A', label: COEF, rows: 4, value: '2 -3 1\n-2 0 -2\n0 -3 -1' },
        psA([
          [t('Ejemplo 1', 'Exemple 1', 'Example 1'), '2 -3 1\n-2 0 -2\n0 -3 -1'],
          [t('Ejemplo 2', 'Exemple 2', 'Example 2'), '5 -1 2\n-2 1 -1\n-1 -1 -1'],
          [t('Ejemplo 3', 'Exemple 3', 'Example 3'), '1 1 1\n2 2 2\n3 3 3']
        ])
      ],
      function (v) {
        var p = homogeneo(v.A);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = sis(p);
        h += ok(t('Todo sistema homogéneo es <b>compatible</b>: la columna de ceros no puede aumentar el rango, así que ', 'Tot sistema homogeni és <b>compatible</b>: la columna de zeros no pot augmentar el rang, així que ', 'Every homogeneous system is <b>consistent</b>: a column of zeros cannot raise the rank, so ') +
          k('\\operatorname{rg}(A) = \\operatorname{rg}(A^{*})') + '.');
        h += '<p>' + k('\\operatorname{rg}(A) = ' + res.rA) + ', ' + nInc(n) + ' → ' + etiqueta(res.tipo) + '</p>';
        if (res.rA === n) {
          h += ok(t('El rango coincide con el número de incógnitas: la única solución es la <b>trivial</b>, ', 'El rang coincideix amb el nombre d’incògnites: l’única solució és la <b>trivial</b>, ', 'The rank equals the number of unknowns: the only solution is the <b>trivial</b> one, ') +
            k(res.sol.map(function (x) { return nombre(x.col, n) + ' = 0'; }).join(',\\; ')) + '.');
        } else {
          h += ok(t('El rango es menor que el número de incógnitas: hay <b>infinitas</b> soluciones, con ', 'El rang és menor que el nombre d’incògnites: hi ha <b>infinites</b> solucions, amb ', 'The rank is smaller than the number of unknowns: there are <b>infinitely many</b> solutions, with ') + nPar(res.libertad) + ':');
          h += kd(S.texSolucion(res));
        }
        if (p.m === n) {
          var d = S.det(p.A);
          h += info(t('Como es cuadrado, basta mirar el determinante: ', 'Com que és quadrat, n’hi ha prou amb el determinant: ', 'Since it is square, the determinant is enough: ') +
            k('|A| = ' + F.tex(d) + (F.isZero(d) ? ' = 0' : ' \\neq 0')).replace('0 = 0', '0') + ' → ' +
            (F.isZero(d) ? t('infinitas soluciones.', 'infinites solucions.', 'infinitely many solutions.') : t('solo la trivial.', 'només la trivial.', 'only the trivial one.')));
        }
        h += warn(t('La solución trivial siempre está. Cuando un ejercicio pide resolver un homogéneo, casi siempre interesan las soluciones <b>no triviales</b>.',
          'La solució trivial sempre hi és. Quan un exercici demana resoldre un homogeni, gairebé sempre interessen les solucions <b>no trivials</b>.',
          'The trivial solution is always there. When an exercise asks you to solve a homogeneous system, it is usually the <b>non-trivial</b> solutions that matter.'));
        return h;
      });
  });

  S.reg('homobase', function (node) {
    build(node, t('Soluciones de un homogéneo', 'Solucions d’un homogeni', 'Solutions of a homogeneous system'),
      t('Las soluciones de un sistema homogéneo se generan a partir de unas pocas soluciones básicas. Escribe solo los coeficientes y el applet muestra esos <b>generadores</b>.',
        'Les solucions d’un sistema homogeni es generen a partir d’unes poques solucions bàsiques. Escriu només els coeficients i l’applet mostra aquests <b>generadors</b>.',
        'The solutions of a homogeneous system are generated by a few basic solutions. Type only the coefficients and the applet shows these <b>generators</b>.'),
      [
        { id: 'A', label: COEF, rows: 4, value: '1 1 1\n1 -1 0' },
        psA([
          [t('Un plano', 'Un pla', 'A plane'), '1 1 1'],
          [t('Una recta', 'Una recta', 'A line'), '1 1 1\n1 -1 0'],
          [t('Ecuaciones repetidas', 'Equacions repetides', 'Repeated equations'), '2 1 -1\n4 2 -2']
        ])
      ],
      function (v) {
        var p = homogeneo(v.A);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = sis(p);
        h += '<p>' + k('\\operatorname{rg}(A) = ' + res.rA) + ', ' + nInc(n) + ' → ' + nPar(res.libertad) + '.</p>';
        if (res.libertad === 0) return h + ok(t('Solo existe la solución trivial: no hay generadores.', 'Només hi ha la solució trivial: no hi ha generadors.', 'Only the trivial solution exists: there are no generators.'));
        h += kd(S.texSolucion(res));
        h += '<p><b>' + t('Generadores', 'Generadors', 'Generators') + '</b>' + t(' (cada parámetro igual a 1 y los demás a 0):', ' (cada paràmetre igual a 1 i els altres a 0):', ' (each parameter set to 1 and the others to 0):') + '</p>';
        var gens = res.libres.map(function (lc, idx) {
          var g = [];
          for (var j = 0; j < n; j++) g.push(CERO);
          g[lc] = UNO;
          res.sol.forEach(function (x) { g[x.col] = x.coef[idx].val; });
          return g;
        });
        h += '<div class="mx-grid">' + gens.map(function (g, i) { return view(vec(g), { name: 'v_{' + (i + 1) + '}' }); }).join('') + '</div>';
        var comb = gens.map(function (_, i) { return S.LETRAS[i] + ' v_{' + (i + 1) + '}'; }).join(' + ');
        h += ok(t('Toda solución es de la forma ', 'Tota solució és de la forma ', 'Every solution has the form ') + k(comb) +
          t(', y cualquier combinación de ese tipo es solución.', ', i qualsevol combinació d’aquest tipus és solució.', ', and every such combination is a solution.'));
        h += info(t('Esta propiedad es propia de los homogéneos. La suma de dos soluciones de un sistema <b>no</b> homogéneo no es solución: los términos independientes se duplicarían.',
          'Aquesta propietat és pròpia dels homogenis. La suma de dues solucions d’un sistema <b>no</b> homogeni no és solució: els termes independents es duplicarien.',
          'This property is specific to homogeneous systems. The sum of two solutions of a <b>non-homogeneous</b> system is not a solution: the constant terms would double.'));
        return h;
      });
  });

  /* ==================================================================
     3.8 · Sistemas con parámetros
     ================================================================== */
  var EJ_PAR = [
    [t('Ejemplo de la página', 'Exemple de la pàgina', 'Page example'), '1 0 1 k-1\n0 k 1 k\n1 k k 3'],
    [t('Simétrico', 'Simètric', 'Symmetric'), 'k 1 1 k\n1 k 1 k\n1 1 k k'],
    [t('Crítico en 1/3', 'Crític en 1/3', 'Critical at 1/3'), '3 1 1\n1 k 0']
  ];

  function detTex(d) {
    if (!d.detA) return '';
    if (!d.detA.length) return k('|A| = 0') + t(' para cualquier valor de ', ' per a qualsevol valor de ', ' for every value of ') + k(d.letra) + '.';
    var fc = S.factTex(d.detA, d.letra);
    var pt = S.polTex(d.detA, d.letra);
    return k('|A| = ' + pt + (fc && fc !== pt ? ' = ' + fc : ''));
  }
  function listaCriticos(d) {
    return d.criticos.map(function (c) { return k(d.letra + (c.tex.indexOf('\\approx') < 0 ? ' = ' : ' ') + c.tex); }).join(', ');
  }
  function fraseCriticos(d) {
    var uno = d.criticos.length === 1;
    return (uno ? t('El valor crítico es ', 'El valor crític és ', 'The critical value is ')
      : t('Los valores críticos son ', 'Els valors crítics són ', 'The critical values are ')) + listaCriticos(d) + '.';
  }

  S.reg('paramrouche', function (node) {
    build(node, t('Discusión con un parámetro', 'Discussió amb un paràmetre', 'Discussion with a parameter'),
      t('El ejercicio estrella de la prueba de acceso. Escribe el sistema con <code>k</code> o <code>m</code> y mueve el deslizador para ver las matrices y los rangos de cada valor. Los <b>valores críticos</b> se calculan de forma exacta.',
        'L’exercici estrella de la prova d’accés. Escriu el sistema amb <code>k</code> o <code>m</code> i mou el control lliscant per veure les matrius i els rangs de cada valor. Els <b>valors crítics</b> es calculen de manera exacta.',
        'The star question of the university entrance exam. Type the system with <code>k</code> or <code>m</code> and move the slider to see the matrices and ranks for each value. The <b>critical values</b> are computed exactly.'),
      [
        { id: 'S', label: t('Sistema con parámetro', 'Sistema amb paràmetre', 'System with a parameter'), rows: 5, value: '1 0 1 k-1\n0 k 1 k\n1 k k 3' },
        { id: 'k', label: t('Valor del parámetro', 'Valor del paràmetre', 'Parameter value'), type: 'range', min: -6, max: 6, step: 0.5, value: 1 },
        ps(EJ_PAR)
      ],
      function (v, extra) {
        var gk = S.gridK(v.S);
        if (gk.err) return err(gk.err);
        var kv = extra.kx || S.parseEntry(v.k);
        var ev = S.evalG(gk, kv), res = S.analiza(ev.A, ev.b);
        var h = '<p><b>' + t('Para ', 'Per a ', 'For ') + k(gk.letra + ' = ' + F.tex(kv)) + '</b></p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(ev.A, ev.b)) + '</div>';
        h += '<div class="mx-grid">' + view(ev.A, { name: 'A' }) + viewAmp(ev.amp, gk.n, { name: 'A^{*}' }) + '</div>';
        h += tablaRangos(res) + '<p>' + etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SI') h += kd(S.texSolucion(res));
        if (!gk.hayPar) return h + info(t('Escribe <code>k</code> en algún coeficiente para estudiar el parámetro.', 'Escriu <code>k</code> en algun coeficient per estudiar el paràmetre.', 'Type <code>k</code> in some coefficient to study the parameter.'));
        var d = S.discute(gk);
        h += '<div class="ap-card"><div class="ap-card-tit">' + t('Valores críticos', 'Valors crítics', 'Critical values') + '</div>';
        if (d.detA) h += '<p>' + detTex(d) + '</p>';
        h += '<p>' + (d.criticos.length
          ? t('Hay que estudiar aparte ', 'Cal estudiar a part ', 'Study separately ') + listaCriticos(d) + '.'
          : t('No hay ninguno: la clasificación es la misma para todos los valores (', 'No n’hi ha cap: la classificació és la mateixa per a tots els valors (', 'There are none: the classification is the same for every value (') + d.tipo + ').') + '</p>';
        h += S.botonesK(d, gk.letra) + '</div>';
        h += info(t('<b>Estrategia de examen.</b> Calcula ', '<b>Estratègia d’examen.</b> Calcula ', '<b>Exam strategy.</b> Compute ') + k('|A|') +
          t(' en función del parámetro y resuelve ', ' en funció del paràmetre i resol ', ' in terms of the parameter and solve ') + k('|A| = 0') +
          t('. Para los demás valores el sistema es compatible determinado; cada valor crítico se estudia <b>por separado</b>, sustituyéndolo.',
            '. Per a la resta de valors el sistema és compatible determinat; cada valor crític s’estudia <b>per separat</b>, substituint-lo.',
            '. For all other values the system is consistent and determinate; study each critical value <b>separately</b> by substituting it.'));
        return h;
      });
  });

  S.reg('paramtabla', function (node) {
    build(node, t('Tabla de casos', 'Taula de casos', 'Table of cases'),
      t('La discusión completa de un vistazo, y cómo <b>redactarla</b>. Escribe el sistema con <code>k</code> o <code>m</code>.',
        'La discussió completa d’un cop d’ull, i com <b>redactar-la</b>. Escriu el sistema amb <code>k</code> o <code>m</code>.',
        'The complete discussion at a glance, and how to <b>write it up</b>. Type the system with <code>k</code> or <code>m</code>.'),
      [
        { id: 'S', label: t('Sistema con parámetro', 'Sistema amb paràmetre', 'System with a parameter'), rows: 5, value: '1 0 1 k-1\n0 k 1 k\n1 k k 3' },
        ps(EJ_PAR)
      ],
      function (v) {
        var gk = S.gridK(v.S);
        if (gk.err) return err(gk.err);
        if (!gk.hayPar) return info(t('Escribe <code>k</code> o <code>m</code> en algún coeficiente o término independiente.', 'Escriu <code>k</code> o <code>m</code> en algun coeficient o terme independent.', 'Type <code>k</code> or <code>m</code> in some coefficient or constant term.'));
        var d = S.discute(gk);
        var h = '', L = [];
        var sinCrit = t('No hay valores críticos.', 'No hi ha valors crítics.', 'There are no critical values.');
        var titCrit = '<b>' + t('Valores críticos. ', 'Valors crítics. ', 'Critical values. ') + '</b>';
        if (d.detA) {
          L.push('<b>' + t('Determinante. ', 'Determinant. ', 'Determinant. ') + '</b>' + detTex(d));
          L.push(titCrit + (d.criticos.length ? fraseCriticos(d) : sinCrit));
        } else {
          L.push(titCrit + k('A') + t(' no es cuadrada: se buscan los valores que anulan a la vez todos los menores de orden máximo. ', ' no és quadrada: es busquen els valors que anul·len alhora tots els menors d’ordre màxim. ', ' is not square: look for the values where all the highest-order minors vanish at once. ') +
            (d.criticos.length ? fraseCriticos(d) : sinCrit));
        }
        L.push('<b>' + t('Rangos en cada caso.', 'Rangs en cada cas.', 'Ranks in each case.') + '</b>' + S.tablaDisc(d, null));
        L.push('<b>' + t('Así se redacta.', 'Així es redacta.', 'How to write it up.') + '</b>' + S.redaccion(d));
        h += pasos(L);
        h += warn(t('Hazlo a mano antes y usa la tabla para comprobarlo: en el examen cuenta el razonamiento, no solo el resultado.',
          'Fes-ho a mà abans i fes servir la taula per comprovar-ho: a l’examen compta el raonament, no només el resultat.',
          'Work it out by hand first and use the table to check: in the exam the reasoning counts, not just the result.'));
        return h;
      });
  });

  /* ==================================================================
     3.9 · Resolución de problemas
     ================================================================== */
  S.reg('datos', function (node) {
    build(node, t('El consumo de datos del móvil', 'El consum de dades del mòbil', 'Mobile data usage'),
      t('El problema con el que se abre la unidad: en 20 días has gastado 1292 MB con 5 horas de YouTube, 20 de Twitter y 6 de Instagram. Además, YouTube consume 18 MB por hora más que Instagram y Twitter consume el 15 % de lo que consume YouTube. Cambia los datos y observa la solución.',
        'El problema amb què s’obre la unitat: en 20 dies has gastat 1292 MB amb 5 hores de YouTube, 20 de Twitter i 6 d’Instagram. A més, YouTube consumeix 18 MB per hora més que Instagram i Twitter consumeix el 15 % del que consumeix YouTube. Canvia les dades i observa la solució.',
        'The problem that opens the unit: in 20 days you have used 1292 MB with 5 hours of YouTube, 20 of Twitter and 6 of Instagram. YouTube also uses 18 MB per hour more than Instagram, and Twitter uses 15% of what YouTube uses. Change the data and watch the solution.'),
      [
        { id: 'mb', label: t('MB gastados', 'MB gastats', 'MB used'), type: 'text', value: '1292' },
        { id: 'hy', label: t('Horas de YouTube', 'Hores de YouTube', 'Hours of YouTube'), type: 'range', min: 1, max: 20, value: 5 },
        { id: 'ht', label: t('Horas de Twitter', 'Hores de Twitter', 'Hours of Twitter'), type: 'range', min: 1, max: 40, value: 20 },
        { id: 'hi', label: t('Horas de Instagram', 'Hores d’Instagram', 'Hours of Instagram'), type: 'range', min: 1, max: 20, value: 6 },
        { type: 'presets', list: [{ l: t('Datos del libro', 'Dades del llibre', 'Textbook data'), v: { mb: '1292', hy: '5', ht: '20', hi: '6' } }] }
      ],
      function (v) {
        var mb = S.parseEntry(v.mb);
        if (!mb || F.sign(mb) <= 0) return err(t('Escribe una cantidad de MB positiva.', 'Escriu una quantitat de MB positiva.', 'Type a positive amount of MB.'));
        var hy = R(parseInt(v.hy, 10)), ht = R(parseInt(v.ht, 10)), hi = R(parseInt(v.hi, 10));
        var A = [[hy, ht, hi], [UNO, CERO, R(-1)], [R(-3, 20), UNO, CERO]], b = [mb, R(18), CERO];
        var h = '<p>' + t('Llamamos ', 'Anomenem ', 'Let ') + k('Y') + ', ' + k('T') + t(' e ', ' i ', ' and ') + k('I') +
          t(' a los MB por hora de cada aplicación:', ' els MB per hora de cada aplicació:', ' be the MB per hour of each app:') + '</p>';
        h += kd('\\left\\{\\begin{aligned}' + F.tex(hy) + 'Y + ' + F.tex(ht) + 'T + ' + F.tex(hi) + 'I &= ' + F.tex(mb) + ' \\\\ Y - I &= 18 \\\\ T &= ' + (COMA ? '0{,}15' : '0.15') + '\\,Y\\end{aligned}\\right.');
        var res = S.analiza(A, b);
        h += '<p>' + etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SCD') return h + warn(t('Con estos datos no hay una solución única.', 'Amb aquestes dades no hi ha una solució única.', 'With these data there is no unique solution.'));
        var vals = [];
        res.sol.forEach(function (x) { vals[x.col] = x.cte; });
        var negativa = vals.some(function (x) { return F.sign(x) < 0; });
        var num = function (x) {
          if (x.d === 1) return String(x.n);
          var s = String(Math.round(F.num(x) * 100) / 100);
          return (COMA ? s.replace('.', ',') : s);
        };
        h += (negativa ? warn : ok)('YouTube: <b>' + num(vals[0]) + ' MB/h</b>, Twitter: <b>' + num(vals[1]) + ' MB/h</b>, Instagram: <b>' + num(vals[2]) + ' MB/h</b>.' +
          (negativa ? ' ' + t('El sistema tiene solución, pero un consumo negativo no tiene sentido: estos datos no son posibles.', 'El sistema té solució, però un consum negatiu no té sentit: aquestes dades no són possibles.', 'The system has a solution, but a negative usage makes no sense: these data are impossible.') : ''));
        h += info(t('Con los datos del libro salen 100, 15 y 82 MB por hora. Y la pregunta importante: con una tarifa de 2024 MB al mes y este ritmo, ¿te llegan los datos?',
          'Amb les dades del llibre surten 100, 15 i 82 MB per hora. I la pregunta important: amb una tarifa de 2024 MB al mes i aquest ritme, t’arriben les dades?',
          'With the textbook data you get 100, 15 and 82 MB per hour. The real question: with a 2024 MB monthly plan and this pace, is your data enough?'));
        h += warn(t('Con <b>una sola</b> ecuación, la de los MB, habría infinitas soluciones. Hacen falta dos ecuaciones independientes más para que la solución sea única.',
          'Amb <b>una sola</b> equació, la dels MB, hi hauria infinites solucions. Calen dues equacions independents més perquè la solució sigui única.',
          'With just <b>one</b> equation, the MB one, there would be infinitely many solutions. Two more independent equations are needed for a unique one.'));
        return h;
      });
  });

  function problemas() {
    var e = function (n) { return R(n); };
    return {
      cajero: {
        titulo: t('Billetes del cajero', 'Bitllets del caixer', 'Cash machine notes'),
        enun: t('Un cajero solo admite billetes de 50, 20 y 10 €. Un viernes se depositan 225 billetes por 7000 € en total. La suma de billetes de 50 y de 10 es el doble que la de billetes de 20. ¿Cuántos billetes hay de cada valor?',
          'Un caixer només admet bitllets de 50, 20 i 10 €. Un divendres s’hi dipositen 225 bitllets per 7000 € en total. La suma de bitllets de 50 i de 10 és el doble que la de bitllets de 20. Quants bitllets hi ha de cada valor?',
          'A cash machine only takes €50, €20 and €10 notes. One Friday 225 notes worth €7000 in total are deposited. The number of €50 and €10 notes together is twice the number of €20 notes. How many notes of each kind are there?'),
        inc: t('x = billetes de 50, y = billetes de 20, z = billetes de 10', 'x = bitllets de 50, y = bitllets de 20, z = bitllets de 10', 'x = €50 notes, y = €20 notes, z = €10 notes'),
        pista: t('Total de billetes, total de euros y la relación entre cantidades.', 'Total de bitllets, total d’euros i la relació entre quantitats.', 'Number of notes, total euros and the relation between the amounts.'),
        sis: [[1, 1, 1, 225], [50, 20, 10, 7000], [1, -2, 1, 0]], sol: [[e(100), e(75), e(50)]],
        res: t('100 billetes de 50, 75 de 20 y 50 de 10.', '100 bitllets de 50, 75 de 20 i 50 de 10.', '100 notes of €50, 75 of €20 and 50 of €10.')
      },
      examen: {
        titulo: t('Examen de 60 preguntas', 'Examen de 60 preguntes', '60-question test'),
        enun: t('Un test tiene 60 preguntas. Cada acierto suma 5 puntos, cada fallo resta 2 y cada pregunta sin contestar resta 1. Se han obtenido 150 puntos y, además, el número de fallos más el quíntuple de las preguntas sin contestar es igual al número de aciertos. ¿Cuántos hay de cada?',
          'Un test té 60 preguntes. Cada encert suma 5 punts, cada error en resta 2 i cada pregunta sense contestar en resta 1. S’han obtingut 150 punts i, a més, el nombre d’errors més el quíntuple de les preguntes sense contestar és igual al nombre d’encerts. Quants n’hi ha de cada?',
          'A test has 60 questions. Each correct answer scores 5 points, each wrong one subtracts 2 and each blank one subtracts 1. The score is 150 points and the number of wrong answers plus five times the number of blank ones equals the number of correct answers. How many of each are there?'),
        inc: t('x = aciertos, y = fallos, z = sin contestar', 'x = encerts, y = errors, z = sense contestar', 'x = correct, y = wrong, z = blank'),
        pista: t('Total de preguntas, total de puntos y la relación del enunciado.', 'Total de preguntes, total de punts i la relació de l’enunciat.', 'Number of questions, total score and the relation in the statement.'),
        sis: [[1, 1, 1, 60], [5, -2, -1, 150], [-1, 1, 5, 0]], sol: [[e(38), e(18), e(4)]],
        res: t('38 aciertos, 18 fallos y 4 sin contestar.', '38 encerts, 18 errors i 4 sense contestar.', '38 correct, 18 wrong and 4 blank.')
      },
      gatos: {
        titulo: t('Comida para gatos', 'Menjar per a gats', 'Cat food'),
        enun: t('Tres piensos, por kilo: Migato lleva 600 g de carne, 300 de pescado y 100 de verdura; Catomeal, 300, 400 y 300; Comecat, 200, 600 y 200. Queremos 470 g de carne, 370 de pescado y 160 de verdura por kilo de mezcla. ¿Qué porcentaje de cada uno?',
          'Tres pinsos, per quilo: Migato porta 600 g de carn, 300 de peix i 100 de verdura; Catomeal, 300, 400 i 300; Comecat, 200, 600 i 200. Volem 470 g de carn, 370 de peix i 160 de verdura per quilo de mescla. Quin percentatge de cadascun?',
          'Three cat foods, per kilo: Migato has 600 g of meat, 300 of fish and 100 of vegetables; Catomeal has 300, 400 and 300; Comecat has 200, 600 and 200. We want 470 g of meat, 370 of fish and 160 of vegetables per kilo of mix. What percentage of each?'),
        inc: t('x, y, z = proporción (o porcentaje) de Migato, Catomeal y Comecat', 'x, y, z = proporció (o percentatge) de Migato, Catomeal i Comecat', 'x, y, z = proportion (or percentage) of Migato, Catomeal and Comecat'),
        pista: t('Una ecuación por cada ingrediente: carne, pescado y verdura.', 'Una equació per cada ingredient: carn, peix i verdura.', 'One equation for each ingredient: meat, fish and vegetables.'),
        sis: [[600, 300, 200, 470], [300, 400, 600, 370], [100, 300, 200, 160]], sol: [[R(31, 50), R(11, 50), R(4, 25)], [e(62), e(22), e(16)]],
        res: t('62 % de Migato, 22 % de Catomeal y 16 % de Comecat.', '62 % de Migato, 22 % de Catomeal i 16 % de Comecat.', '62% Migato, 22% Catomeal and 16% Comecat.')
      },
      edades: {
        titulo: t('Edades de la familia', 'Edats de la família', 'Family ages'),
        enun: t('Padre, madre e hija suman 70 años. Hace cuatro años la edad del padre era siete veces la de la hija. Dentro de quince años la edad de la hija será la cuarta parte de la suma de las edades del padre y de la madre. ¿Qué edad tiene cada uno?',
          'Pare, mare i filla sumen 70 anys. Fa quatre anys l’edat del pare era set vegades la de la filla. D’aquí a quinze anys l’edat de la filla serà la quarta part de la suma de les edats del pare i de la mare. Quina edat té cadascú?',
          'Father, mother and daughter add up to 70 years. Four years ago the father was seven times as old as the daughter. In fifteen years the daughter will be a quarter of the sum of her parents’ ages. How old is each one?'),
        inc: t('x = padre, y = madre, z = hija (edades actuales)', 'x = pare, y = mare, z = filla (edats actuals)', 'x = father, y = mother, z = daughter (current ages)'),
        pista: t('Cuidado con el paso del tiempo: hace cuatro años todos tenían cuatro menos.', 'Compte amb el pas del temps: fa quatre anys tots en tenien quatre menys.', 'Watch the time shifts: four years ago everyone was four years younger.'),
        sis: [[1, 1, 1, 70], [1, 0, -7, -24], [1, 1, -4, 30]], sol: [[e(32), e(30), e(8)]],
        res: t('El padre 32, la madre 30 y la hija 8.', 'El pare 32, la mare 30 i la filla 8.', 'Father 32, mother 30 and daughter 8.')
      },
      cafe: {
        titulo: t('Tres tipos de café', 'Tres tipus de cafè', 'Three kinds of coffee'),
        enun: t('El café A cuesta 6 €/kg, el B 8 €/kg y el C 10 €/kg. Se quiere una mezcla de 80 kg que salga a 7 €/kg y en la que los kilos de A sean el doble de los de B más los de C. ¿Cuántos kilos de cada café se necesitan?',
          'El cafè A costa 6 €/kg, el B 8 €/kg i el C 10 €/kg. Es vol una mescla de 80 kg que surti a 7 €/kg i en què els quilos d’A siguin el doble dels de B més els de C. Quants quilos de cada cafè calen?',
          'Coffee A costs €6/kg, B €8/kg and C €10/kg. We want 80 kg of a blend worth €7/kg in which the kilos of A are twice the kilos of B plus the kilos of C. How many kilos of each are needed?'),
        inc: t('x = kg de A, y = kg de B, z = kg de C', 'x = kg d’A, y = kg de B, z = kg de C', 'x = kg of A, y = kg of B, z = kg of C'),
        pista: t('Kilos totales, precio total de la mezcla y la relación «el doble de B, más C».', 'Quilos totals, preu total de la mescla i la relació «el doble de B, més C».', 'Total kilos, total price of the blend and the relation “twice B, plus C”.'),
        sis: [[1, 1, 1, 80], [6, 8, 10, 560], [1, -2, -1, 0]], sol: [[e(50), e(20), e(10)]],
        res: t('50 kg de A, 20 kg de B y 10 kg de C.', '50 kg d’A, 20 kg de B i 10 kg de C.', '50 kg of A, 20 kg of B and 10 kg of C.')
      }
    };
  }

  S.reg('problema', function (node) {
    var P = problemas();
    var claves = Object.keys(P);
    build(node, t('De enunciado a sistema', 'De l’enunciat al sistema', 'From words to a system'),
      t('Lo difícil de un problema es <b>plantearlo</b>. Elige uno, plantea el sistema en papel y escríbelo aquí con las incógnitas en el orden indicado: el applet lo comprueba.',
        'El més difícil d’un problema és <b>plantejar-lo</b>. Tria’n un, planteja el sistema en paper i escriu-lo aquí amb les incògnites en l’ordre indicat: l’applet el comprova.',
        'The hard part of a word problem is <b>setting it up</b>. Pick one, set up the system on paper and type it here with the unknowns in the order shown: the applet checks it.'),
      [
        { id: 'cual', label: t('Problema', 'Problema', 'Problem'), type: 'select', value: 'cajero',
          options: claves.map(function (c) { return { value: c, label: P[c].titulo }; }),
          onInput: function (ctl, extra) { ctl.S.value = ''; extra.ver = false; } },
        { id: 'S', label: t('Tu sistema (x, y, z, término independiente)', 'El teu sistema (x, y, z, terme independent)', 'Your system (x, y, z, constant term)'), rows: 4, value: '',
          ph: t('1 1 1 …\n(una ecuación por línea)', '1 1 1 …\n(una equació per línia)', '1 1 1 …\n(one equation per line)') },
        { type: 'boton', label: t('Ver un planteamiento', 'Mostra un plantejament', 'Show a correct set-up'), onClick: function (ctl, extra) { extra.ver = !extra.ver; } }
      ],
      function (v, extra) {
        var q = P[v.cual];
        var h = '<div class="ap-card"><div class="ap-card-tit">' + q.titulo + '</div><p>' + q.enun + '</p></div>';
        h += '<p><b>' + t('Incógnitas:', 'Incògnites:', 'Unknowns:') + '</b> ' + q.inc + '.<br><b>' + t('Pista:', 'Pista:', 'Hint:') + '</b> ' + q.pista + '</p>';
        if (String(v.S).trim()) {
          var p = need(v.S);
          if (p.err) h += err(p.err);
          else if (p.n !== 3) h += err(t('Usa las tres incógnitas: cada línea necesita cuatro números.', 'Fes servir les tres incògnites: cada línia necessita quatre nombres.', 'Use the three unknowns: each line needs four numbers.'));
          else {
            var res = S.analiza(p.A, p.b);
            h += '<p>' + t('Tu sistema:', 'El teu sistema:', 'Your system:') + '</p><div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
            if (res.tipo === 'SI') {
              h += err(t('Es incompatible, así que hay un error en el planteamiento: dos condiciones se contradicen. Revisa los signos.', 'És incompatible, així que hi ha un error en el plantejament: dues condicions es contradiuen. Revisa els signes.', 'It is inconsistent, so the set-up has a mistake: two conditions contradict each other. Check the signs.'));
            } else if (res.tipo === 'SCI') {
              h += warn(t('Tiene infinitas soluciones: suele faltar una condición del enunciado o hay una escrita dos veces.', 'Té infinites solucions: sol faltar una condició de l’enunciat o n’hi ha una d’escrita dues vegades.', 'It has infinitely many solutions: usually a condition is missing or one is written twice.'));
            } else {
              var vals = [];
              res.sol.forEach(function (x) { vals[x.col] = x.cte; });
              var igual = function (a, b) { return a.every(function (x, j) { return F.eq(x, b[j]); }); };
              var orden = function (a) { return a.slice().sort(function (x, y) { return F.num(x) - F.num(y); }); };
              if (q.sol.some(function (s) { return igual(vals, s); })) {
                h += ok(t('Correcto. ', 'Correcte. ', 'Correct. ') + q.res);
              } else if (q.sol.some(function (s) { return igual(orden(vals), orden(s)); })) {
                h += warn(t('Los valores son los correctos, pero en otro orden. Usa el orden de incógnitas indicado.', 'Els valors són els correctes, però en un altre ordre. Fes servir l’ordre d’incògnites indicat.', 'The values are right but in a different order. Use the order of unknowns given above.'));
              } else {
                h += err(t('Tu sistema da ', 'El teu sistema dona ', 'Your system gives ') + vals.map(function (x, j) { return k(nombre(j, 3) + ' = ' + F.tex(x)); }).join(', ') +
                  t(', que no cumple el enunciado. Comprueba cada ecuación con el texto.', ', que no compleix l’enunciat. Comprova cada equació amb el text.', ', which does not satisfy the statement. Check each equation against the text.'));
              }
            }
          }
        } else {
          h += info(t('Escribe tu sistema arriba cuando lo tengas.', 'Escriu el teu sistema a dalt quan el tinguis.', 'Type your system above when you have it.'));
        }
        if (extra.ver) {
          var A = q.sis.map(function (r) { return r.slice(0, 3).map(function (x) { return R(x); }); });
          var b = q.sis.map(function (r) { return R(r[3]); });
          h += '<div class="ap-card"><div class="ap-card-tit">' + t('Un planteamiento correcto', 'Un plantejament correcte', 'A correct set-up') + '</div><div class="mx-flex">' + kd(S.texSistema(A, b)) + '</div><p>' + q.res + '</p></div>';
        }
        h += warn(t('Empieza siempre por escribir <b>qué significa cada incógnita</b>, con sus unidades: evita la mitad de los errores de planteamiento.',
          'Comença sempre escrivint <b>què significa cada incògnita</b>, amb les unitats: evita la meitat dels errors de plantejament.',
          'Always start by writing <b>what each unknown means</b>, with its units: it prevents half of all set-up mistakes.'));
        return h;
      });
  });

  /* ------------------------------------------------------------------
     Entrenador
     ------------------------------------------------------------------ */
  S.reg('entrenador', function (node) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">Applet · ' + t('Entrenador de sistemas', 'Entrenador de sistemes', 'System trainer') + '</h4>' +
      '<div class="mx-instr">' + t('Aquí resuelves tú. Trabaja el sistema <b>en papel</b> y escribe la respuesta: para clasificar, pulsa SCD, SCI o SI; para resolver, escribe los valores de las incógnitas en orden, separados por espacios (valen fracciones como 3/4).',
        'Aquí resols tu. Treballa el sistema <b>en paper</b> i escriu la resposta: per classificar, prem SCD, SCI o SI; per resoldre, escriu els valors de les incògnites en ordre, separats per espais (valen fraccions com 3/4).',
        'Here you do the solving. Work the system out <b>on paper</b> and answer: to classify, press SCD, SCI or SI; to solve, type the values of the unknowns in order, separated by spaces (fractions such as 3/4 are fine).') + '</div>' +
      '<div class="mx-inputs"></div><div class="ap-chips"></div><div class="mx-out ap-out" aria-live="polite"></div>';
    var box = node.querySelector('.mx-inputs'), chips = node.querySelector('.ap-chips'), out = node.querySelector('.mx-out');

    function campo(texto, el) {
      var l = document.createElement('label');
      l.className = 'mx-field';
      var s = document.createElement('span');
      s.textContent = texto;
      l.appendChild(s); l.appendChild(el); box.appendChild(l);
      return l;
    }
    function chip(texto, cls, fn) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = cls; b.textContent = texto;
      b.addEventListener('click', fn); chips.appendChild(b);
      return b;
    }
    var sel = document.createElement('select');
    sel.className = 'mx-in';
    [['clas', t('Clasificar', 'Classificar', 'Classify')], ['r2', t('Resolver 2×2', 'Resoldre 2×2', 'Solve 2×2')],
     ['r3', t('Resolver 3×3', 'Resoldre 3×3', 'Solve 3×3')], ['cr2', t('Cramer 2×2', 'Cramer 2×2', 'Cramer 2×2')],
     ['hom', t('Homogéneo', 'Homogeni', 'Homogeneous')]].forEach(function (o) {
      var op = document.createElement('option'); op.value = o[0]; op.textContent = o[1]; sel.appendChild(op);
    });
    campo(t('Tipo de ejercicio', 'Tipus d’exercici', 'Exercise type'), sel);
    var resp = document.createElement('input');
    resp.type = 'text'; resp.className = 'mx-in'; resp.setAttribute('autocomplete', 'off');
    var campoResp = campo(t('Tu respuesta', 'La teva resposta', 'Your answer'), resp);
    var bC = chip(t('Comprobar', 'Comprova', 'Check'), 'ap-chip ap-chip-accion', function () { comprobar(resp.value); });
    chip(t('Ver la solución', 'Veure la solució', 'Show the solution'), 'ap-chip ap-chip-accion', solucion);
    chip(t('Otro ejercicio', 'Un altre exercici', 'Another exercise'), 'ap-chip ap-chip-accion', nuevo);

    var est = {}, aciertos = 0, intentos = 0;
    function rnd(a, b) { return Math.floor(Math.random() * (b - a + 1)) + a; }
    function fila() { return [R(rnd(-3, 4)), R(rnd(-3, 4)), R(rnd(-3, 4))]; }
    /* evita ecuaciones triviales del tipo -3y = 0 */
    function trivial(f) { return f.filter(function (x) { return !F.isZero(x); }).length < 2; }

    function generaClas(hom) {
      var tipo = hom ? (rnd(1, 2) === 1 ? 'SCD' : 'SCI') : ['SCD', 'SCI', 'SI'][rnd(0, 2)];
      for (var it = 0; it < 500; it++) {
        var A = [fila(), fila(), fila()];
        var b = hom ? [CERO, CERO, CERO] : [R(rnd(-5, 6)), R(rnd(-5, 6)), R(rnd(-5, 6))];
        if (tipo !== 'SCD') {
          var s = rnd(0, 1) ? 1 : -1;
          A[2] = A[0].map(function (x, j) { return F.add(x, F.mul(R(s), A[1][j])); });
          b[2] = hom ? CERO : F.add(b[0], F.mul(R(s), b[1]));
          if (tipo === 'SI') b[2] = F.add(b[2], R(rnd(1, 3)));
        }
        if (A.some(trivial)) continue;
        var res = S.analiza(A, b);
        if (res.tipo === tipo && (tipo === 'SCD' || res.rA === 2)) return { A: A, b: b, res: res };
      }
      return { A: [[UNO, CERO, CERO], [CERO, UNO, CERO], [CERO, CERO, UNO]], b: [CERO, CERO, CERO], res: S.analiza([[UNO, CERO, CERO], [CERO, UNO, CERO], [CERO, CERO, UNO]], [CERO, CERO, CERO]) };
    }
    function generaRes(n) {
      for (var it = 0; it < 500; it++) {
        var A = [], x = [];
        for (var i = 0; i < n; i++) { var f = []; for (var j = 0; j < n; j++) f.push(R(rnd(-3, 4))); A.push(f); x.push(R(rnd(-3, 4))); }
        if (F.isZero(S.det(A)) || A.some(trivial)) continue;
        var b = A.map(function (f) { return f.reduce(function (s, a, j) { return F.add(s, F.mul(a, x[j])); }, CERO); });
        return { A: A, b: b, res: S.analiza(A, b), x: x };
      }
      return generaRes(n);
    }

    function enunciado() {
      return est.enun + '<div class="mx-flex">' + kd(S.texSistema(est.A, est.b)) + '</div>';
    }
    function marcador() {
      return '<p class="mx-mono">' + t('Aciertos a la primera: ', 'Encerts a la primera: ', 'Right first time: ') + aciertos + ' / ' + intentos + '</p>';
    }
    function opciones() {
      if (!est.clas) return '';
      var ops = est.tipo === 'hom' ? ['SCD', 'SCI'] : ['SCD', 'SCI', 'SI'];
      return '<div class="ap-chips">' + ops.map(function (o) { return '<button type="button" class="ap-chip" data-resp="' + o + '">' + o + '</button>'; }).join('') + '</div>';
    }
    function pinta(extraHtml) {
      out.innerHTML = enunciado() + opciones() + (extraHtml || '') + marcador();
      S.renderTex(out);
    }
    function nuevo() {
      est = { tipo: sel.value, intentado: false };
      var g;
      if (est.tipo === 'clas' || est.tipo === 'hom') {
        g = generaClas(est.tipo === 'hom');
        est.clas = true;
        est.enun = '<p>' + (est.tipo === 'hom'
          ? t('<b>Clasifica</b> este sistema homogéneo: ¿solo tiene la solución trivial (SCD) o infinitas (SCI)?', '<b>Classifica</b> aquest sistema homogeni: només té la solució trivial (SCD) o en té infinites (SCI)?', '<b>Classify</b> this homogeneous system: only the trivial solution (SCD) or infinitely many (SCI)?')
          : t('<b>Clasifica</b> este sistema:', '<b>Classifica</b> aquest sistema:', '<b>Classify</b> this system:')) + '</p>';
      } else {
        var n = est.tipo === 'r3' ? 3 : 2;
        g = generaRes(n);
        est.enun = '<p>' + (est.tipo === 'cr2'
          ? t('<b>Resuelve</b> con la regla de Cramer:', '<b>Resol</b> amb la regla de Cramer:', '<b>Solve</b> with Cramer’s rule:')
          : t('<b>Resuelve</b> el sistema:', '<b>Resol</b> el sistema:', '<b>Solve</b> the system:')) + '</p>';
        est.x = g.x;
      }
      est.A = g.A; est.b = g.b; est.res = g.res;
      resp.value = '';
      campoResp.style.display = est.clas ? 'none' : '';
      bC.style.display = est.clas ? 'none' : '';
      if (!est.clas) resp.placeholder = est.x.length === 2 ? t('p. ej. 2 -1', 'p. ex. 2 -1', 'e.g. 2 -1') : t('p. ej. 2 -1 3', 'p. ex. 2 -1 3', 'e.g. 2 -1 3');
      pinta();
    }
    function anota(bien) {
      if (est.intentado) return;
      est.intentado = true; intentos++;
      if (bien) aciertos++;
    }
    function comprobar(txt) {
      if (est.clas) {
        var mio = String(txt).toUpperCase().replace(/[^A-Z]/g, '');
        if (!mio) return;
        var bien = mio === est.res.tipo;
        anota(bien);
        pinta(bien
          ? ok(t('Correcto. Es ', 'Correcte. És ', 'Correct. It is ') + etiqueta(est.res.tipo) + ': ' + k('\\operatorname{rg}(A) = ' + est.res.rA) + ', ' + k('\\operatorname{rg}(A^{*}) = ' + est.res.rAmp) + '.')
          : err(t('No es ' + mio + '. Calcula ', 'No és ' + mio + '. Calcula ', 'It is not ' + mio + '. Compute ') + k('\\operatorname{rg}(A)') + t(' y ', ' i ', ' and ') + k('\\operatorname{rg}(A^{*})') +
              t(' y compáralos con el número de incógnitas.', ' i compara’ls amb el nombre d’incògnites.', ' and compare them with the number of unknowns.')));
        return;
      }
      var partes = S.celdas(txt);
      var mios = partes.map(S.parseEntry);
      if (partes.length !== est.x.length || mios.some(function (x) { return !x; })) {
        pinta(err(t('Escribe ' + est.x.length + ' valores separados por espacios (por ejemplo, 2 -1 o 3/4).',
          'Escriu ' + est.x.length + ' valors separats per espais (per exemple, 2 -1 o 3/4).',
          'Type ' + est.x.length + ' values separated by spaces (for example, 2 -1 or 3/4).')));
        return;
      }
      var fallan = [];
      est.A.forEach(function (f, i) {
        var s = f.reduce(function (acc, a, j) { return F.add(acc, F.mul(a, mios[j])); }, CERO);
        if (!F.eq(s, est.b[i])) fallan.push(i + 1);
      });
      anota(!fallan.length);
      pinta(!fallan.length
        ? ok(t('Correcto: tus valores cumplen todas las ecuaciones.', 'Correcte: els teus valors compleixen totes les equacions.', 'Correct: your values satisfy every equation.'))
        : err(t('No es correcto. Sustituye tus valores: ' + (fallan.length === 1 ? 'no se cumple la ecuación ' : 'no se cumplen las ecuaciones ') + fallan.join(', ') + '. Puedes intentarlo otra vez.',
          'No és correcte. Substitueix els teus valors: ' + (fallan.length === 1 ? 'no es compleix l’equació ' : 'no es compleixen les equacions ') + fallan.join(', ') + '. Ho pots tornar a provar.',
          'Not correct. Substitute your values: equation' + (fallan.length === 1 ? ' ' : 's ') + fallan.join(', ') + (fallan.length === 1 ? ' does' : ' do') + ' not hold. You can try again.')));
    }
    function solucion() {
      if (!est.intentado) est.intentado = true;
      var h = '';
      if (est.clas) {
        h = info(t('Solución: ', 'Solució: ', 'Solution: ') + etiqueta(est.res.tipo) + ', ' + k('\\operatorname{rg}(A) = ' + est.res.rA) + ', ' + k('\\operatorname{rg}(A^{*}) = ' + est.res.rAmp) + '.') +
          (est.res.tipo !== 'SI' ? kd(S.texSolucion(est.res)) : '');
      } else {
        if (est.tipo === 'cr2') {
          var cr = S.cramer(est.A, est.b);
          h += kd('|A| = ' + F.tex(cr.det) + ',\\quad ' + cr.dets.map(function (d, j) {
            return nombre(j, 2) + ' = \\dfrac{' + S.texM(d.M, { bars: true, hiCol: j }) + '}{|A|} = \\dfrac{' + F.tex(d.val) + '}{' + F.tex(cr.det) + '}';
          }).join(',\\quad '));
        }
        h += info(t('Solución: ', 'Solució: ', 'Solution: ') + est.x.map(function (x, j) { return k(nombre(j, est.x.length) + ' = ' + F.tex(x)); }).join(', ') + '.');
      }
      pinta(h + warn(t('Intenta siempre el ejercicio antes de mirar la solución: es así como se aprende.', 'Intenta sempre l’exercici abans de mirar la solució: així és com s’aprèn.', 'Always try the exercise before looking at the solution: that is how you learn.')));
    }

    resp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); comprobar(resp.value); } });
    out.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-resp]') : null;
      if (b) comprobar(b.getAttribute('data-resp'));
    });
    sel.addEventListener('change', nuevo);
    nuevo();
  });

  /* ------------------------------------------------------------------
     Diagnóstico (uso interno)
     ------------------------------------------------------------------ */
  S.reg('diagnostico', function (node) {
    var claves = ['anadir', 'clasifica', 'cramer', 'cramercheck', 'cramergen', 'datos', 'diagnostico', 'ecuacionlineal',
      'entrenador', 'escalonado', 'gauss', 'gaussdisc', 'gaussparam', 'grafico2', 'homobase', 'homogeneo',
      'inversamat', 'matricial', 'paramrouche', 'paramtabla', 'problema', 'rouche', 'rouchegrado'];
    var faltan = claves.filter(function (c) { return !S.registry[c]; });
    var r = S.analiza([[UNO, UNO], [UNO, R(-1)]], [R(3), UNO]);
    var pruebas = [
      ['window.SIS', !!S], ['KaTeX', !!window.katex], ['applets', !faltan.length],
      ['x = 2, y = 1', r.tipo === 'SCD' && F.eq(r.sol[0].cte, R(2)) && F.eq(r.sol[1].cte, UNO)]
    ];
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">' + t('Applet · diagnóstico', 'Applet · diagnòstic', 'Applet · diagnostics') + '</h4><table class="ap-tbl"><tbody>' + pruebas.map(function (p) {
      return '<tr><td>' + p[0] + '</td><td>' + (p[1] ? '✔' : '✗') + '</td></tr>';
    }).join('') + '</tbody></table>';
  });

  if (document.readyState === 'complete') setTimeout(S.boot, 0);
})();
