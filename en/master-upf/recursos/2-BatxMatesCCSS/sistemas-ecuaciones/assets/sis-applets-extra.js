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
      aviso[z].innerHTML = '<div class="mx-bad ap-err">Not loaded yet ' +
        '<code>six-applets.js</code>. Check the order of the scripts in <code>assets/_scripts.html</code>.</div>';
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
    build(node, 'Applet · Ruché-Frobenius theorem',
      'The theorem compares two ranges: that of the coefficient matrix ' + k('A') + ' and that of the enlarged ' +
      k('A^{*}') + '. ' + FORMATO + '<br>Examples of the book: ' +
      '<code>1 -3 1 2<br>-2 0 2 0<br>1 -4 -3 -2</code> (determinado) \u00b7 ' +
      '<code>1 -3 1 2<br>-2 0 2 0<br>-1 -3 3 2</code> (indeterminado) \u00b7 ' +
      '<code>1 -3 1 2<br>-2 0 2 0<br>-1 -3 3 8</code> (incompatible).',
      [{ id: 'S', label: 'System', rows: 5, value: '1 -3 1 2\n-2 0 2 0\n1 -4 -3 -2' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<div class="mx-grid">' + view(p.A, { name: 'A' }) + viewAmp(p.amp, n, { name: 'A^{*}' }) + '</div>';
        h += '<table class="ap-tbl"><tbody>';
        h += '<tr><td>' + k('\\operatorname{rg}(A)') + '</td><td><b>' + res.rA + '</b></td></tr>';
        h += '<tr><td>' + k('\\operatorname{rg}(A^{*})') + '</td><td><b>' + res.rAmp + '</b></td></tr>';
        h += '<tr><td>Number of unknowns</td><td><b>' + n + '</b></td></tr>';
        h += '</tbody></table>';
        if (res.rA !== res.rAmp) {
          h += err('The ranges <b>no</b> match: ' + k('\\operatorname{rg}(A) \\neq \\operatorname{rg}(A^{*})') +
            '. By the theorem, the system is <b>inconsistent</b>.');
          h += info('Interpretation: The independent terms column provides new information that ' +
            'is not in the coefficients, and that information contradicts the rest.');
        } else if (res.rA === n) {
          h += ok('Ranks match y are worth ' + res.rA + ', like the number of unknowns: ' +
            '<b>determined consistent</b>, with a single solution.');
          h += kd(S.texSolucion(res));
        } else {
          h += ok('Ranks match y are worth ' + res.rA + ', <b>minor</b> the number of unknowns: ' +
            '<b>consistent indeterminate</b>, with infinite solutions and ' + res.libertad +
            ' degree' + (res.libertad === 1 ? '' : 's') + ' of freedom.');
          h += kd(S.texSolucion(res));
        }
        h += kd('\\operatorname{rg}(A) = \\operatorname{rg}(A^{*}) = r \\;\\begin{cases} r = n & \\text{SCD} \\\\ r < n & \\text{SCI}\\end{cases} \\qquad \\operatorname{rg}(A) \\neq \\operatorname{rg}(A^{*}) \\Rightarrow \\text{SI}');
        h += info('A detail that should be understood: the rank of ' + k('A^{*}') + ' it can only be equal to the ' +
          k('A') + ' or <b>a plus</b>, because the extended one exactly has an additional column. ' +
          'There are no more possible cases.');
        return h;
      });
  });

  S.reg('rouchegrado', function (node) {
    build(node, 'Applet · Degrees of freedom',
      'When a system is consistent with infinitely many solutions, the number of parameters on which it depends ' +
      'the solution is ' + k('n - r') + ': unknowns less range. ' + FORMATO +
      '<br>Test with low-range systems: <code>1 1 1 3<br>2 2 2 6</code> (rank 1, two parameters) · ' +
      '<code>1 1 1 3<br>1 -1 0 1</code> (rank 2, a parameter).',
      [{ id: 'S', label: 'System', rows: 4, value: '1 1 1 3\n2 2 2 6' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          return h + err('The system is inconsistent, so it makes no sense to talk about degrees of freedom: ' +
            'there is no solution to talk about.');
        }
        h += kd('n - r = ' + n + ' - ' + res.rA + ' = ' + (n - res.rA));
        if (res.libertad === 0) {
          h += ok('Zero degrees of freedom: the solution is <b>unique</b>, without any parameter.');
        } else {
          h += ok('There are <b>' + res.libertad + '</b> degree' + (res.libertad === 1 ? '' : 's') + ' of freedom, ' +
            'so the solution depends on ' + res.libertad + ' parameter' +
            (res.libertad === 1 ? '' : 's') + ' independent' + (res.libertad === 1 ? '' : 's') + '.');
          h += '<p>Unknowns left free: ' +
            res.libres.map(function (c) { return k(nombre(c, n)); }).join(', ') + '.</p>';
        }
        h += kd(S.texSolucion(res));
        h += info('And here comes a useful consequence: the number of <b>equations that really ' +
          'provide information</b> is the range, not the number of equations written. In the first example ' +
          'of the instructions there are two equations but only one is useful, because the second is twice the first.');
        h += warn('And an accuracy on the choice of parameters: you can choose <b>which</b> ' +
          'unknown as a parameter, and so two students can give answers with different appearance ' +
          'and both correct. What does not change is <b>how many</b> parameters are needed.');
        return h;
      });
  });

  S.reg('anadir', function (node) {
    build(node, 'Applet · Add an equation',
      'Classical exercise: given a system, add an equation to make it result of a particular type. ' +
      'Write the starting system and equation you want to add, and the applet tells you what you got. ' +
      'Book system: <code>2 2 -1 1<br>-1 -1 1 3</code>. Try adding <code>1 0 0 0</code>, ' +
      'then <code>1 1 0 4</code>, and then <code>4 4 -2 0</code>.',
      [
        { id: 'S', label: 'Starting system', rows: 3, value: '2 2 -1 1\n-1 -1 1 3' },
        { id: 'E', label: 'Equation to be added', rows: 2, value: '1 0 0 0' }
      ],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var q = need(v.E);
        if (q.err) return err(q.err);
        if (q.m !== 1) return err('Add <b>a single</b> equation. You have written ' + q.m + '.');
        if (q.n !== p.n) return err('The new equation has ' + q.n + ' unknowns and the system ' + p.n +
          '. They must match: put zeros where an unknown does not appear.');
        var n = p.n;
        var antes = S.analiza(p.A, p.b);
        var A2 = p.A.concat(q.A), b2 = p.b.concat(q.b);
        var despues = S.analiza(A2, b2);
        var h = '<p><b>Before:</b> ' + S.etiqueta(antes.tipo) + ', with ranges ' + antes.rA + ' and ' + antes.rAmp + '.</p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p><b>Added equation:</b></p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(q.A, q.b)) + '</div>';
        h += '<p><b>Then:</b> ' + S.etiqueta(despues.tipo) + ', with ranges ' + despues.rA + ' and ' + despues.rAmp + '.</p>';
        h += '<div class="mx-flex">' + kd(S.texSistema(A2, b2)) + '</div>';
        if (despues.tipo === 'SCD') {
          h += ok('You got a system <b>determined consistent</b>. The new equation has contributed ' +
            'independent information, raising the range to equal the number of unknowns.');
          h += kd(S.texSolucion(despues));
        } else if (despues.tipo === 'SCI') {
          h += ok('It remains <b> consistent indeterminate</b>. The added equation is <b>combination ' +
            'linear</b> it does not bring anything new, even if it seems different.');
          h += kd(S.texSolucion(despues));
        } else {
          h += err('You have made the system <b>inconsistent</b>. The new equation contradicts the previous ones: ' +
            'their coefficients are consistent with them, but their constant term is not.');
        }
        h += info('The recipe for every goal. For <b>SCD</b>: an equation with coefficients that do not ' +
          'they are a combination of the above. For <b>SCI</b>: an exact linear combination of the ' +
          'there is an constant term included. To <b>YES</b>: copy the coefficients of a ' +
          'linear combination but <b> change</b> the constant term.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 5 · REGLA DE CRAMER
     ================================================================== */

  S.reg('cramercheck', function (node) {
    build(node, 'Applet · Can Cramer be applied?',
      'Before calculating anything you have to check two conditions: <b> both equations as unknowns</b> and ' +
      '<b>non-zero determinant</b>. ' + FORMATO + '<br>Try: ' +
      '<code>2 1 2<br>-3 -2 -1</code> (yes) · <code>1 1 1 2<br>1 -1 0 0</code> (no, there are no equations.) · ' +
      '<code>1 1 2<br>2 2 4</code> (no, zero determinant).',
      [{ id: 'S', label: 'System', rows: 4, value: '2 1 2\n-3 -2 -1' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        var c1 = (p.m === n);
        h += '<table class="ap-tbl"><thead><tr><th>Condition</th><th>Your system</th><th>Is it true?</th></tr></thead><tbody>';
        h += '<tr><td>As many equations as unknowns</td><td>' + p.m + ' and ' + n +
          '</td><td>' + (c1 ? '✔ yes' : '\u2717 no') + '</td></tr>';
        if (c1) {
          var d = S.det(p.A);
          var c2 = !F.isZero(d);
          h += '<tr><td>' + k('|A| \\neq 0') + '</td><td>' + k('|A| = ' + F.tex(d)) +
            '</td><td>' + (c2 ? '✔ yes' : '\u2717 no') + '</td></tr>';
          h += '</tbody></table>';
          h += c2
            ? ok('Cramer can be applied. And we already know, without further ado, that the system is ' +
              '<b>determined consistent</b>: as ' + k('|A| \\neq 0') + ', both ranges are worth ' + n +
              ' and by Rouche-Frobenius the solution is unique.')
            : err('Cramer cannot be applied in its direct form, because ' + k('|A| = 0') +
              '. The system may be inconsistent or indeterminate consistent; find out with Rouche-Frobenius ' +
              'and, if supported, use Cramer\'s <b> generalization</b> of part 6.');
        } else {
          h += '</tbody></table>';
          h += err('Cramer in its direct form requires a matrix of coefficients <b> square </b>. ' +
            'With ' + p.m + ' equations and ' + n + ' there are no unknowns, so there is no determinant ' +
            'to calculate. Use the generalization of part 6.');
        }
        var res = S.analiza(p.A, p.b);
        h += info('For your information, the system is ' + S.etiqueta(res.tipo) + '.');
        return h;
      });
  });

  S.reg('cramer', function (node) {
    build(node, 'Applet · Cramer\'s Rule',
      'Each unknown is obtained as a quotient of determinants: in the numerator <b>substitute</b> its ' +
      'column of independent terms. ' + FORMATO + '<br>Example of the book: ' +
      '<code>2 -3 1 -2<br>-2 0 -2 0<br>3 -2 -3 4</code>, that gives ' + k('x=1, y=1, z=-1') + '.',
      [{ id: 'S', label: 'System', rows: 5, value: '2 -3 1 -2\n-2 0 -2 0\n3 -2 -3 4' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n;
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        var cr = S.cramer(p.A, p.b);
        if (cr.err) {
          h += err(cr.err);
          var res0 = S.analiza(p.A, p.b);
          h += info('The system is ' + S.etiqueta(res0.tipo) + '. If supported, part 6 explains how ' +
            'use Cramer anyway.');
          return h;
        }
        h += '<div class="mx-flex">' + viewDet(p.A, { name: '|A|' }) + k('= ' + F.tex(cr.det)) + '</div>';
        h += ok('As ' + k('|A| \\neq 0') + ', the system is supported determined and Cramer is applicable.');
        cr.dets.forEach(function (dj, j) {
          h += '<div class="mx-step"><span class="mx-step-lab">We substituted the column of ' +
            k(nombre(j, n)) + '</span>' + viewDet(dj.M, { hiCol: j }) + k('= ' + F.tex(dj.val)) + '</div>';
        });
        h += '<p><b>Solution:</b></p>';
        var lineas = cr.sol.map(function (s, j) {
          return nombre(j, n) + ' = \\frac{' + F.tex(cr.dets[j].val) + '}{' + F.tex(cr.det) + '} = ' + F.tex(s);
        });
        h += kd('\\begin{aligned}' + lineas.join(' \\\\ ') + '\\end{aligned}');
        /* Comprobación */
        var X = cr.sol.map(function (x) { return [x]; });
        var comp = S.mulM(p.A, X);
        var B = p.b.map(function (x) { return [x]; });
        h += '<div class="mx-flex"><span>Check:</span>' + view(comp) + '<span>should be</span>' + view(B) + '</div>';
        h += S.eqM(comp, B)
          ? ok('It matches. Substituting the solution on the original system instantly detects any errors ' +
            'sign in the determinants.')
          : err('It does not match: check the data.');
        h += warn('The typical oversight: substituting the wrong column. To ' + k('y') +
          ' it changes the <b>second</b> column, not the first. And the denominator is always the same, ' +
          k('|A|') + 'For all unknowns.');
        return h;
      });
  });

  S.reg('cramergen', function (node) {
    build(node, 'Applet · Widespread Cramer',
      'Cramer is also suitable for systems <b> consistent indeterminate</b>, and for systems with different ' +
      'the number of equations that are unknown. The idea: stick with as many equations as the range, ' +
      'and pass to the second member the remaining unknowns, turning them into parameters. ' +
      FORMATO + '<br>Book Example: <code>3 1 -1 2<br>-2 1 -1 1<br>1 2 -2 3</code>, ' +
      'which is rank 2 with three unknowns.',
      [{ id: 'S', label: 'System', rows: 5, value: '3 1 -1 2\n-2 1 -1 1\n1 2 -2 3' }],
      function (v) {
        var p = need(v.S);
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p>Ranges: ' + k('\\operatorname{rg}(A) = ' + res.rA) + ' and ' +
          k('\\operatorname{rg}(A^{*}) = ' + res.rAmp) + 'with ' + n + ' unknowns.</p>';
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          return h + err('The system is inconsistent: there is nothing to solve, neither with Cramer nor with any other system ' +
            'another method.');
        }
        if (res.tipo === 'SCD' && p.m === n) {
          h += info('This system is square and certain consistent, so you can apply Cramer ' +
            'directly, without generalizing. Use the previous applet.');
        }
        var r = res.rA;
        h += '<p><b>Step 1.</b> The range is ' + r + 'Then alone ' + r + ' equation' + (r === 1 ? '' : 'es') +
          ' bring' + (r === 1 ? 's' : '') + ' information. We stay with ' + r + ' and discard the rest.</p>';
        h += '<p><b>Step 2.</b> We choose ' + r + ' unknown' + (r === 1 ? '' : 's') +
          ' as the main ones, the pivots: ' +
          res.rref.piv.map(function (c) { return k(nombre(c, n)); }).join(', ') +
          '. The others are passed to the second member as parameters: ' +
          (res.libres.length ? res.libres.map(function (c) { return k(nombre(c, n)); }).join(', ') : 'none') + '.</p>';
        h += '<p><b>Step 3.</b> We apply Cramer to the reduced system, of ' + r + '\u00d7' + r + '. Outcome:</p>';
        h += kd(S.texSolucion(res));
        h += info('Note what has been achieved: a system that <b> was not</b> square has become ' +
          'in one that is, in exchange for dragging parameters. Cramer is back to work.');
        h += warn('When choosing which unknowns pass to the second member there is one condition: the minor ' +
          'the unknowns that remain must be <b>non-zero</b>. If you choose wrong, the ' +
          'the reduced system has no one-size-fits-all solution and the method gets stuck.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 7 · SISTEMAS HOMOGÉNEOS
     ================================================================== */

  S.reg('homogeneo', function (node) {
    build(node, 'Applet · Homogeneous systems',
      'A system is <b>homogeneous</b> when all independent terms are zero. ' +
      'Write only the coefficients, without the column of zeros: the applet adds it. ' +
      'Examples of the book: <code>2 -3 1<br>-2 0 -2<br>0 -3 -1</code> · ' +
      '<code>5 -1 2<br>-2 1 -1<br>-1 -1 -1</code> \u00b7 <code>1 1 1<br>2 2 2<br>3 3 3</code>.',
      [{ id: 'A', label: 'Coefficients (without independent terms)', rows: 4, value: '2 -3 1\n-2 0 -2\n0 -3 -1' }],
      function (v) {
        /* Añadimos la columna de ceros */
        var lineas = String(v.A).trim().split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(function (r) { return r.length; });
        if (!lineas.length) return err('Write the coefficients of the system.');
        var p = need(lineas.map(function (l) { return l + ' 0'; }).join('\n'));
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += ok('Every homogeneous system is <b>consistent</b>, without exception. The reason is immediate: ' +
          'the column of independent terms is zeros, so it cannot provide range, and therefore ' +
          k('\\operatorname{rg}(A) = \\operatorname{rg}(A^{*})') + ' always.');
        h += '<p>Rank: <b>' + res.rA + '</b>. Unknowns: <b>' + n + '</b>.</p>';
        if (res.rA === n) {
          h += ok('As the rank <b> equals</b> the number of unknowns, the system is consistent ' +
            'determined and its only solution is <b>trivia</b>: ' +
            k(res.sol.map(function (t) { return nombre(t.col, n) + ' = 0'; }).join(',\\; ')) + '.');
          if (p.m === n) {
            var d = S.det(p.A);
            h += info('Consistent with the determinant: ' + k('|A| = ' + F.tex(d)) + ' it is non-zero.');
          }
        } else {
          h += ok('As the range is <b>minor</b> the number of unknowns, there are <b>infinite</b> ' +
            'solutions besides the trivial, with ' + res.libertad + ' parameter' +
            (res.libertad === 1 ? '' : 's') + ':');
          h += kd(S.texSolucion(res));
          if (p.m === n) {
            var d2 = S.det(p.A);
            h += info('Consistent with the determinant: ' + k('|A| = ' + F.tex(d2)) + ' it is cancelled, and so the ' +
              'rank is not maximum.');
          }
        }
        h += info('Summary of the section: a homogeneous <b>never</b> it is incompatible. The only question ' +
          'is whether it has only the trivial or infinite solution, and that is decided by the range versus the number ' +
          'of unknowns. For square systems, just look at whether ' + k('|A| = 0') + '.');
        h += warn('The trivial solution is always there, but in general <b> it has no interest</b>. ' +
          'When an exercise asks to solve a homogeneous one, almost always what it seeks is the family ' +
          'non-trivial solutions.');
        return h;
      });
  });

  S.reg('homobase', function (node) {
    build(node, 'Applet · Solutions of a homogeneous',
      'The solutions of a homogeneous system form a family with structure: they are generated from ' +
      'a few basic solutions. Type the coefficients and the applet displays the generators. ' +
      'Test: <code>1 1 1</code> (one plane, two generators) · <code>1 1 1<br>1 -1 0</code> · ' +
      '<code>2 1 -1<br>4 2 -2</code>.',
      [{ id: 'A', label: 'Coefficients', rows: 4, value: '1 1 1\n1 -1 0' }],
      function (v) {
        var lineas = String(v.A).trim().split(/[\n;]+/).map(function (r) { return r.trim(); }).filter(function (r) { return r.length; });
        if (!lineas.length) return err('Write the coefficients.');
        var p = need(lineas.map(function (l) { return l + ' 0'; }).join('\n'));
        if (p.err) return err(p.err);
        var n = p.n, res = S.analiza(p.A, p.b);
        var h = '<div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        h += '<p>Range <b>' + res.rA + '</b> with <b>' + n + '</b> unknown, then there are <b>' +
          res.libertad + '</b> parameter' + (res.libertad === 1 ? '' : 's') + ' libre' +
          (res.libertad === 1 ? '' : 's') + '.</p>';
        if (res.libertad === 0) {
          return h + ok('There is only the trivial solution, so there are no generators to show.');
        }
        h += kd(S.texSolucion(res));
        h += '<p><b>Generating solutions</b>, taking each parameter equal to 1 and the others equal to 0:</p>';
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
        h += ok('Any solution of the system is obtained by combining these ' + gens.length +
          ' vectors, and any combination of them is a solution. Check it out: add two of them, ' +
          'or multiply one by 5, and substitute in the system.');
        h += info('This property is exclusive to the homogeneous and does not have other systems. ' +
          'If you add two solutions to a system <b>no</b> homogeneous, what you get is no longer solution, ' +
          'independent terms would double.');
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
        if (x === null) return { err: 'I don\'t understand."' + cells[j] + '». Use numbers or expressions with k or m.' };
        row.push(x);
      }
      if (c === null) c = row.length; else if (row.length !== c) return { err: 'All equations must have the same number of numbers.' };
      G.push(row);
    }
    if (!G.length) return { err: 'Write a system.' };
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
    build(node, 'Applet · Discussion with parameter',
      'The star exercise of the entrance test. Use <code>k</code> or <code>m</code> in the coefficients ' +
      'or in the independent terms: <code>k</code>, <code>-k</code>, <code>2k</code>, <code>k+1</code>, ' +
      '<code>k-1</code>, <code>3k-2</code>. Move the slider and look at the ranges. ' +
      'Book example: <code>1 1 -1 k<br>1 2 -1 3k<br>2 k -1 6</code>, critical in ' +
      k('k=0') + ' and ' + k('k=2') + '.',
      [
        { id: 'S', label: 'System with parameter', rows: 5, value: '1 1 -1 k\n1 2 -1 3k\n2 k -1 6' },
        { id: 'k', label: 'Value of k', type: 'range', min: -6, max: 6, step: 0.5, value: 1 }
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
        var h = '<div class="mx-flex"><span>To ' + k('k = ' + fmt(kv)) + '</span></div>';
        h += '<div class="mx-flex">' + kd(S.texSistema(A, b)) + '</div>';
        h += '<div class="mx-grid">' + view(A, { name: 'A' }) + viewAmp(Q, n, { name: 'A^{*}' }) + '</div>';
        h += '<table class="ap-tbl"><tbody><tr><td>' + k('\\operatorname{rg}(A)') + '</td><td><b>' + res.rA +
          '</b></td></tr><tr><td>' + k('\\operatorname{rg}(A^{*})') + '</td><td><b>' + res.rAmp +
          '</b></td></tr><tr><td>Unknowns</td><td><b>' + n + '</b></td></tr></tbody></table>';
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
          h += '<p><b>Classification changes detected:</b></p>';
          h += '<table class="ap-tbl"><thead><tr><th>Close to</th><th>De</th><th>A</th></tr></thead><tbody>';
          cambios.forEach(function (c) {
            h += '<tr><td>' + k('k \\approx ' + fmt(c.k)) + '</td><td>' + c.de + '</td><td>' + c.a + '</td></tr>';
          });
          h += '</tbody></table>';
          h += ok('Those are the critical values that need to be studied separately. Locate them accurately ' +
            'resolviendo ' + k('|A| = 0') + ' if the system is square, or overriding the minor ones if it isn\'t.');
        } else {
          h += info('In the scanned interval does not change the classification. Try the example of the ' +
            'instructions, which has two critical values.');
        }
        h += info('<b>Review strategy.</b> First calculate ' + k('|A|') + ' depending on the parameter ' +
          'and resolve ' + k('|A| = 0') + 'Those are the suspects. For all other values, maximum range and ' +
          'consistent system determined. And then, <b> each critical value separately </b>, ' +
          'substituting the number and comparing the two ranges.');
        return h;
      });
  });

  S.reg('paramtabla', function (node) {
    build(node, 'Applet · Case Table',
      'Here is the full discussion of a hit: the applet runs through parameter values and ' +
      'group the results together, which is exactly how you <b> need to write down</b> the answer. ' +
      'Use <code>k</code> or <code>m</code>. Examples: <code>1 1 -1 k<br>1 2 -1 3k<br>2 k -1 6</code> · ' +
      '<code>k 1 1 k<br>1 k 1 k<br>1 1 k k</code>.',
      [{ id: 'S', label: 'System with parameter', rows: 5, value: '1 1 -1 k\n1 2 -1 3k\n2 k -1 6' }],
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
        var h = '<p>Run through the parameter from −6 to 6 in steps of a quarter:</p>';
        h += '<table class="ap-tbl"><thead><tr><th>Parameter values</th><th>Classification</th></tr></thead><tbody>';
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
          h += ok('The rows marked are the <b>critical values</b>: single-point spans where the ' +
            'the classification is different from that of its environment. They are ' +
            puntuales.map(function (t) { return k('k = ' + fmt(t.desde)); }).join(', ') + '.');
          h += '<p><b>This is how the answer is written:</b></p><ul>';
          tramos.forEach(function (tr) {
            if (tr.valores.length <= 2) {
              h += '<li>Si ' + k('k = ' + fmt(tr.desde)) + 'The system is <b>' + tr.tipo + '</b>.</li>';
            }
          });
          var general = tramos.filter(function (t) { return t.valores.length > 2; });
          if (general.length) {
            h += '<li>For any other value of ' + k('k') + 'The system is <b>' + general[0].tipo + '</b>.</li>';
          }
          h += '</ul>';
        } else {
          h += info('No critical values are detected in the scanned range: the classification is the ' +
            'same for all values tested.');
        }
        h += warn('The sweep goes from quarter to quarter, so <b> it would not find a critical value</b> ' +
          'como ' + k('k = 1/3') + ' ni ' + k('k = \\sqrt{2}') + '. This table serves to <b>see the form</b> of the ' +
          'and to check your result, never to substitute the algebraic calculus.');
        return h;
      });
  });

  /* ==================================================================
     PARTE 9 · PROBLEMAS
     ================================================================== */

  S.reg('datos', function (node) {
    build(node, 'Applet · Mobile data consumption',
      'The problem with opening the textbook drive. In 20 days you have spent 1292 MB using ' +
      '5 hours YouTube, 20 hours Twitter and 6 hours Instagram. YouTube consumes 18MB per hour more ' +
      'instagram and Twitter consume 15% of what YouTube consumes. ' +
      'Change the data and see how the solution varies.',
      [
        { id: 'mb', label: 'MB spent', type: 'text', value: '1292' },
        { id: 'hy', label: 'Hours of YouTube', type: 'range', min: 1, max: 20, value: 5 },
        { id: 'ht', label: 'Hours of Twitter', type: 'range', min: 1, max: 40, value: 20 },
        { id: 'hi', label: 'Instagram hours', type: 'range', min: 1, max: 20, value: 6 }
      ],
      function (v) {
        var mb = S.parseEntry(v.mb);
        if (!mb) return err('Enter a valid MB number.');
        var hy = R(parseInt(v.hy, 10)), ht = R(parseInt(v.ht, 10)), hi = R(parseInt(v.hi, 10));
        /* Incógnitas: Y, T, I (MB por hora) */
        var A = [
          [hy, ht, hi],
          [R(1), R(0), R(-1)],
          [R(-3, 20), R(1), R(0)]
        ];
        var b = [mb, R(18), R(0)];
        var h = '<p><b>Approach.</b> We call ' + k('Y') + ', ' + k('T') + ' and ' + k('I') +
          ' to the MB that each application consumes per hour. The three conditions of the statement give:</p>';
        h += kd('\\left\\{\\begin{aligned}' +
          F.tex(hy) + 'Y + ' + F.tex(ht) + 'T + ' + F.tex(hi) + 'I &= ' + F.tex(mb) + ' \\\\ ' +
          'Y - I &= 18 \\\\ ' +
          'T &= 0{,}15\\,Y' +
          '\\end{aligned}\\right.');
        var res = S.analiza(A, b);
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo !== 'SCD') {
          return h + warn('With this data the system has no single solution. Back to the values ' +
            'book originals: 1292 MB with 5, 20 and 6 hours.');
        }
        var vals = [];
        res.sol.forEach(function (t) { vals[t.col] = t.cte; });
        h += ok('Solution: YouTube consumes ' + k(F.tex(vals[0]) + '\\text{ MB/h}') +
          ', Twitter ' + k(F.tex(vals[1]) + '\\text{ MB/h}') +
          ' e Instagram ' + k(F.tex(vals[2]) + '\\text{ MB/h}') + '.');
        h += info('With the book data comes out exactly 100, 15 and 82 MB per hour. And now the question ' +
          'that really matters: if your rate gives you 2024 MB per month and you follow this pace of consumption, ' +
          'Do you get the data?');
        h += '<hr class="mx-sep">' + warn('The interesting thing about the problem is that with <b>a single</b> equation, ' +
          'in the 1292 MB, there are infinite solutions: three unknowns and rank 1. They need ' +
          '<b>two more independent equations</b> so that the solution is unique. ' +
          'It is Rouche-Frobenius applied to the mobile bill.');
        return h;
      });
  });

  S.reg('problema', function (node) {
    build(node, 'Applet · From statement to system',
      'The hardest part of a problem is not solving the system, it\'s <b>propose it</b>. ' +
      'Choose one of the problems of the sources, read it, raise you the system on paper and then ' +
      'write it here to check if your approach gives the solution that says the statement.',
      [
        { id: 'cual', label: 'Problem', type: 'select', value: 'Cashier\'s tickets',
          options: ['Cashier\'s tickets', '60-question exam', 'Food for cats', 'Family ages', 'Three types of coffee'] },
        { id: 'S', label: 'Your system', rows: 5, value: '1 1 1 225\n50 20 10 7000\n1 -2 1 0' }
      ],
      function (v) {
        var textos = {
          'Cashier\'s tickets': {
            enun: 'The cashier only accepts banknotes of 50, 20 and 10 euros. On Fridays they deposit 225 banknotes ' +
              'for a total amount of 7000 €. The sum of the number of 50 and 10 banknotes is double ' +
              'than the number of 20 bills. Find out how many tickets there are for each value.',
            sol: 'x = 100 notes of 50, y = 75 of 20, z = 50 of 10',
            pista: 'The three conditions are: total banknotes, total euros and the relationship between quantities.'
          },
          '60-question exam': {
            enun: 'A test of 60 questions. Each hit gives 5 points, each miss removes 2 and each question ' +
              'unanswered removes 1. You have to get 150 points, and also the number of failures plus the ' +
              'five times the number of unanswered answers should equal the number of hits.',
            sol: '38 hits, 18 misses and 4 unanswered',
            pista: 'Three conditions: total of questions, total of points and the relationship of the statement.'
          },
          'Food for cats': {
            enun: 'Three foods per kilo: Migato carries 600 g of meat, 300 g of fish and 100 g of vegetables; ' +
              'Catomeal carries 300, 400 and 300; Comecat carries 200, 600 and 200. We want to offer 470 g of meat, ' +
              '370 fish and 160 vegetables per kilo of mixture. What percentage of each?',
            sol: '62% Migato, 22% Catomeal and 16% Comecat',
            pista: 'An equation for each ingredient: meat, fish and vegetables.'
          },
          'Family ages': {
            enun: 'Father, mother and daughter are 70 years old. Four years ago the father\'s age was seven times ' +
              'the daughter\'s. Within fifteen years the daughter\'s age will be one-fourth of the sum of ' +
              'the ages of the father and mother.',
            sol: 'father 32, mother 30, daughter 8',
            pista: 'Beware of time travel: four years ago all had four fewer.'
          },
          'Three types of coffee': {
            enun: 'Coffee A at 6 €/kg, B at 8 €/kg and C at 10 €/kg. A mixture of 80 kg is required ' +
              'to sell at 7 €/kg, and the first type must enter twice the second plus the third.',
            sol: '60 kg A, 0 kg B and 20 kg C',
            pista: 'Three conditions: total kilos, total price of the mixture and the relationship between quantities.'
          }
        };
        var t = textos[v.cual];
        var h = '<div class="mx-info"><b>Enunciated.</b> ' + t.enun + '</div>';
        h += '<p><b>Hint to raise:</b> ' + t.pista + '</p>';
        var p = need(v.S);
        if (p.err) return h + err(p.err);
        h += '<p><b>Your system:</b></p><div class="mx-flex">' + kd(S.texSistema(p.A, p.b)) + '</div>';
        var res = S.analiza(p.A, p.b);
        h += '<p>' + S.etiqueta(res.tipo) + '</p>';
        if (res.tipo === 'SI') {
          h += err('Your system is inconsistent, so there’s a mistake in the approach: two of your ' +
            'conditions contradict. Check the signs.');
        } else if (res.tipo === 'SCI') {
          h += warn('Your system has infinite solutions, which usually means you’re missing a solution ' +
            'condition of the statement, or that you have written twice the same with another aspect.');
          h += kd(S.texSolucion(res));
        } else {
          h += ok('Consistent system determined. Your solution is:');
          h += kd(S.texSolucion(res));
          h += '<p>And the answer of the statement is: <b>' + t.sol + '</b>.</p>';
          h += info('If it matches, your approach was correct. If not, the error is in some equation, ' +
            'not in the calculation: compare them one by one with the text conditions.');
        }
        h += warn('Method tip that applies to all problems: <b> start by writing down what ' +
          'means every unknown</b>, with their units. It seems like a waste of time and it’s just ' +
          'on the contrary: half of the errors in approach come from not having it clear.');
        return h;
      });
  });

  /* ==================================================================
     ENTRENADOR
     ================================================================== */

  S.reg('entrenador', function (node) {
    node.classList.add('applet');
    node.innerHTML = '<h4 class="mx-title">Applet · System Trainer</h4>' +
      '<div class="mx-instr">Here\'s your solution. The applet proposes a system, you work it <b> on paper</b> ' +
      'and you write the answer. To classify, type <code>SCD</code>, <code>SCI</code> or <code>SI</code>. ' +
      'To solve, write the values separated by spaces, supporting fractions such as <code>3/4</code>. ' +
      'Press <i>Check</i> and then <i>Another exercise</i>.</div>' +
      '<div class="mx-inputs"></div><div class="mx-out ap-out"></div>';
    var box = node.querySelector('.mx-inputs'), out = node.querySelector('.mx-out');

    var sel = document.createElement('select');
    sel.className = 'mx-in';
    ['Clasificar', 'Resolve 2×2', 'Resolve 3×3', 'Cramer 2\u00d72', 'Homog\u00e9neo'].forEach(function (o) {
      var op = document.createElement('option'); op.value = o; op.textContent = o; sel.appendChild(op);
    });
    var l1 = document.createElement('label');
    l1.className = 'mx-field'; l1.innerHTML = '<span>Type of exercise</span>'; l1.appendChild(sel);

    var resp = document.createElement('input');
    resp.type = 'text'; resp.className = 'mx-in';
    var l2 = document.createElement('label');
    l2.className = 'mx-field'; l2.innerHTML = '<span>Your answer</span>'; l2.appendChild(resp);

    var bC = document.createElement('button');
    bC.className = 'mx-btn'; bC.type = 'button'; bC.textContent = 'Check';
    var bS = document.createElement('button');
    bS.className = 'mx-btn mx-sec'; bS.type = 'button'; bS.textContent = 'View solution';
    var bN = document.createElement('button');
    bN.className = 'mx-btn mx-sec'; bN.type = 'button'; bN.textContent = 'Other exercise';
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
        h = '<p><b>Classify</b> this system, typing SCD, SCI or SI:</p>';
      } else if (est.tipo === 'Homog\u00e9neo') {
        n = 3;
        A = [];
        for (var i2 = 0; i2 < 3; i2++) A.push([R(rnd(-3, 4)), R(rnd(-3, 4)), R(rnd(-3, 4))]);
        if (rnd(1, 2) === 1) A[2] = A[0].map(function (x, j) { return F.add(x, A[1][j]); });
        b = [R(0), R(0), R(0)];
        est.res = S.analiza(A, b);
        est.esperado = est.res.tipo;
        h = '<p><b>Classify</b> this homogeneous system. Does it only have the trivial (SCD) or infinite (SCI)?</p>';
      } else {
        n = (est.tipo === 'Resolve 3×3') ? 3 : 2;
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
        h = '<p><b>Solve</b> the System' + (est.tipo.indexOf('Cramer') === 0 ? ' applying Cramer\'s rule' : '') +
          ' and write the values separated by spaces:</p>';
      }
      est.n = n;
      h += '<div class="mx-flex">' + kd(S.texSistema(A, b)) + '</div>';
      est.enun = h;
      resp.value = '';
      out.innerHTML = h + info('Work on paper, type the answer, and tap <i>Check</i>. ' +
        'Score: ' + aciertos + ' of ' + intentos + '.');
      S.renderTex(out);
    }

    function comprobar() {
      intentos++;
      var h = est.enun;
      var txt = String(resp.value).trim();
      if (typeof est.esperado === 'string') {
        var mio = txt.toUpperCase().replace(/[^A-Z]/g, '');
        if (mio === est.esperado) { aciertos++; h += ok('Right! It ' + S.etiqueta(est.esperado) + '.'); }
        else {
          h += err('No. The correct answer is <b>' + est.esperado + '</b>, and you have written <b>' +
            (mio || '(nada)') + '</b>.');
          h += info('Compare the two ranges: ' + k('\\operatorname{rg}(A) = ' + est.res.rA) + ' and ' +
            k('\\operatorname{rg}(A^{*}) = ' + est.res.rAmp) + 'with ' + est.res.n + ' unknowns.');
        }
      } else {
        var partes = txt.split(/[\s,]+/).filter(function (s) { return s.length; });
        if (partes.length !== est.n) {
          out.innerHTML = h + err('Write ' + est.n + ' values separated by spaces.');
          S.renderTex(out); return;
        }
        var mios = [], malo = false;
        partes.forEach(function (s) {
          var q = S.parseEntry(s);
          if (!q) malo = true; else mios.push(q);
        });
        if (malo) { out.innerHTML = h + err('Some value is not understood. Use integers, decimals with periods, or fractions like 3/4.'); S.renderTex(out); return; }
        var bien = mios.every(function (q, j) { return F.eq(q, est.esperado[j]); });
        if (bien) { aciertos++; h += ok('Right!'); }
        else {
          h += err('It doesn\'t match. The right thing is ' +
            est.esperado.map(function (q, j) { return k(nombre(j, est.n) + ' = ' + F.tex(q)); }).join(', ') + '.');
          h += info('Substitute your values into the first equation and you will see right away if the fault is ' +
            'there or in one of the others.');
        }
      }
      h += '<p class="mx-mono">Score: ' + aciertos + ' of ' + intentos + '.</p>';
      out.innerHTML = h;
      S.renderTex(out);
    }

    function solucion() {
      var h = est.enun;
      if (typeof est.esperado === 'string') h += info('Solution: it is ' + S.etiqueta(est.esperado) + '.');
      else h += info('Solution: ' + est.esperado.map(function (q, j) {
        return k(nombre(j, est.n) + ' = ' + F.tex(q));
      }).join(', '));
      h += warn('Looking at the solution before trying makes you feel like you’ve learned ' +
        'without having learned. That self-deception is paid for on the day of the exam.');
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

    var h = '<h4 class="mx-title">Applet · Engine diagnostics</h4><table class="ap-tbl"><tbody>';
    h += fila('Core <code>window.SIS</code>', window.SIS ? 'activo' : 'ausente', !!window.SIS);
    h += fila('KaTeX local <code>window.katex</code>', window.katex ? 'cargado' : 'AUSENTE', !!window.katex);
    h += fila('Sheet <code>applets.css</code>', cssOk ? 'aplicada' : 'not implemented', cssOk);
    h += fila('Applets', String(nReg) + (faltan.length ? ' (faltan: ' + faltan.join(', ') + ')' : ''), faltan.length === 0);
    h += fila('Accurate arithmetic', '1/3 + 1/6 = 1/2', tA);
    h += fila('Determined system', 'x = 2, y = 1', tSCD);
    h += fila('Inconsistent system', 'detectado', tSI);
    h += fila('Indeterminate system', 'detectado', tSCI);
    h += fila('Cramer\'s Rule', 'x = 2', tCr);
    h += fila('Degrees of freedom', '2 with a plan', tHom);
    h += '</tbody></table>';
    h += '<p class="mx-mono" data-sis-count="1">counting applets...</p>';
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
      dest.innerHTML = 'applets on the page: ' + todos.length + ', montados: ' + mont.length + (bien ? ' \u2714' : ' \u2717');
      dest.style.color = bien ? '#1b5e20' : '#b71c1c';
      dest.style.fontWeight = '600';
      if (!bien) {
        var av = document.createElement('div');
        av.className = 'mx-bad';
        av.innerHTML = 'Unmounted: <code>' + sin.join('</code>, <code>') + '</code>.';
        node.appendChild(av);
      }
      if (S.log.length) {
        var e2 = document.createElement('div');
        e2.className = 'mx-warn';
        e2.innerHTML = 'Incidents in <code>window.SIS.log</code>: ' + S.log.length +
          '. Check the console with <code>SIS.log</code>.';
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
        node.innerHTML = '<div class="mx-bad ap-err">There is no applet with the key <code>' +
          S.esc(key) + '</code>. Available keys: <code>' +
          Object.keys(S.registry).sort().join('</code>, <code>') + '</code>.</div>';
        S.log.push({ clave: key, error: 'non-existent key' });
        continue;
      }
      try { fn(node); }
      catch (e) {
        node.classList.add('applet');
        node.innerHTML = '<div class="mx-bad ap-err">The applet <code>' + S.esc(key) +
          '</code> could not be mounted: ' + S.esc(e.message) + '</div>';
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
