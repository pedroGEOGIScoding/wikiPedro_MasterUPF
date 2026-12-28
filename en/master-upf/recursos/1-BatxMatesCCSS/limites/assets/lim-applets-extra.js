/* =====================================================================
   lim-applets-extra.js — LÍMITES · MÓDULO DE AMPLIACIÓN
   1r Batx Mates CCSS

   Se carga DESPUÉS de lim-applets.js y usa su API pública window.LIM.
   Sus applets se marcan en el .qmd con  data-applet-limx="clave"

   CLAVES DISPONIBLES
     definicion · epsilondelta
     liminf · limpunto · laterales · trozos
     asvertical · ashorizontal · asoblicua · ramas
     continuidad · discontinuidad · trozoscont · bolzano
     resumen
   ===================================================================== */

(function () {
  'use strict';

  var P = window.LIM;
  if (!P) {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-limx]'), function (n) {
      n.className = 'applet';
      n.innerHTML = '<div class="ap-err">Warning: lim-apples.js is missing. Load it before this module.</div>';
    });
    return;
  }

  var LX = {};
  var T = P.T, TD = P.TD, INF = P.INF, LIMT = P.LIMT,
      step = P.step, warnStep = P.warnStep, key = P.key,
      ok = P.ok, bad = P.bad, note = P.note, chip = P.chip, tbl = P.tbl,
      nt = P.nt, num = P.num, fracTex = P.fracTex,
      polParse = P.polParse, polDeg = P.polDeg, polLead = P.polLead, polEval = P.polEval,
      polTex = P.polTex, polDiv = P.polDiv, polRoots = P.polRoots,
      parse = P.parse, texify = P.texify, limitAt = P.limitAt, limitInf = P.limitInf,
      plotSVG = P.plotSVG,
      rowText = P.rowText, mini = P.mini, sel = P.sel, val = P.val, nv = P.nv, iv = P.iv,
      live = P.live, shell = P.shell;

  /* =================================================================
     1. CONCEPTO DE LÍMITE
     ================================================================= */

  LX.definicion = function (root) {
    var out = shell(root, 'Applet · Intuitive Limit Idea', [
      'A boundary is that place where, if we don’t get there, we will be able to get as close as we want.',
      'The applet constructs the two tables of the book: approaching the point from the right<b></b> and from the left<b></b>.',
      'Write the function with <code>x</code>. Examples: <code>x^2-3</code> in $x=2$; <code>(x^2-1)/(x-1)</code> in $x=1$; <code>sin(x)/x</code> in $x=0$.',
      'Fundamental: the boundary speaks of the <b>circumstances</b> of the point. The function may not exist there and have a limit perfectly.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'point a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var hs = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' \u00b7 punto ' + T('x=' + nt(a)));
      h += step(key('Approaching from the right, with values greater than ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], hs.map(function (d) {
        return { cells: [num(a + d, 6), T(nt(f(a + d), 8))], mark: d === 0.0001 };
      }));
      h += step(key('Approaching from the left, with values lower than ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], hs.map(function (d) {
        return { cells: [num(a - d, 6), T(nt(f(a - d), 8))], mark: d === 0.0001 };
      }));
      var Ld = limitAt(f, a, '+'), Li = limitAt(f, a, '-');
      var fa = f(a);
      h += step(key('Limit on the right: ') + chip(num(Ld.v, 6)) + ' \u00b7 ' +
        key('from the left: ') + chip(num(Li.v, 6)));
      var coincide = Ld.kind === 'fin' && Li.kind === 'fin' && Math.abs(Ld.v - Li.v) < 1e-4;
      h += step(coincide
        ? ok('The two coincide') + ', then there\'s the limit and it\'s okay ' + chip(num((Ld.v + Li.v) / 2, 6)) +
          ': ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt((Ld.v + Li.v) / 2, 6))
        : bad('The two do not coincide') + ', luego ' + key('does not exist') + ' the limit at that point.');
      h += step(key('Value of the function at point: ') +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6)) : bad('the function is not defined in ' + num(a))) +
        '. ' + note('Boundary and value are different things: compare them.'));
      var span = Math.max(2, Math.abs(a) + 2);
      h += plotSVG({
        x0: a - span / 2, x1: a + span / 2,
        y0: (coincide ? Ld.v : 0) - span, y1: (coincide ? Ld.v : 0) + span,
        curves: [{ f: f }],
        points: coincide ? [{ x: a, y: Ld.v, open: !isFinite(fa), lbl: isFinite(fa) ? 'f(' + num(a) + ')' : 'hueco' }] : []
      });
      return h;
    });
  };

  LX.epsilondelta = function (root) {
    var out = shell(root, 'Applet · The rigorous definition', [
      'The formal definition reads: $\\lim_{x \\to a}f(x)=L$ if for all $\\varepsilon>0$ there exists a $\\delta>0$ such that, if $0<\\left|x-a\\right|<\\delta$, then $\\left|f(x)-L\\right|<\\varepsilon$.',
      'In plain language: however narrow the horizontal band height $\\varepsilon$ around $L$, I can always find a vertical band width $\\delta$ around $a$ where the function does not escape.',
      'Move $\\varepsilon$ watch how much you need to narrow $\\delta$. The applet calculates the largest $\\delta$ serving.',
      'For example, the book $\\lim_{x \\to 1}(2x+3)=5$ is enough to take $\\delta<\\dfrac{\\varepsilon}{2}$.'
    ],
      rowText('f', 'f(x)', '2*x+3') +
      '<div class="ap-row">' + mini('a', 'point a', 1, 0.5) + mini('eps', 'epsilon', 0.4, 0.05) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), eps = nv(root, 'eps'), f = parse(src);
      if (!(eps > 0)) throw new Error('epsilon should be a positive number.');
      var L = limitAt(f, a, '+').v;
      if (!isFinite(L)) throw new Error('at that point the limit is not finite, and the definition we are using demands that it be.');
      /* mayor delta por barrido */
      var d = 0, dmax = 3, sT = dmax / 2000, x, bad2 = false;
      for (d = sT; d <= dmax; d += sT) {
        bad2 = false;
        for (var j = 1; j <= 40; j++) {
          x = a - d + 2 * d * j / 41;
          if (Math.abs(x - a) < 1e-12) continue;
          var v = f(x);
          if (!isFinite(v) || Math.abs(v - L) >= eps) { bad2 = true; break; }
        }
        if (bad2) break;
      }
      var delta = Math.max(sT, d - sT);
      var h = step(key('Limit: ') + TD(LIMT('x', nt(a), texify(src)) + '=' + nt(L, 6)));
      h += step(key('Horizontal band: ') + T('\\left|f(x)-' + nt(L, 4) + '\\right|<' + nt(eps) +
        '\\ \\Longleftrightarrow\\ f(x)\\in\\left(' + nt(L - eps, 4) + ',\\ ' + nt(L + eps, 4) + '\\right)'));
      h += step(key('Larger vertical band serving: ') + chip('\u03B4 \u2248 ' + num(delta, 4)) + 'I mean ' +
        T('x\\in\\left(' + nt(a - delta, 4) + ',\\ ' + nt(a + delta, 4) + '\\right)') + ' remove the point itself.');
      h += step(key('Interpretation: ') + 'how this can be done to ' + key('cualquier') + ' epsilon, however small, shows that the limit is ' + T(nt(L, 6)) + '.');
      h += step('Try dividing epsilon by ten and see what happens to delta. ' +
        note('That dependence is at the heart of the definition.'));
      var span = Math.max(delta * 3, 1);
      h += plotSVG({
        x0: a - span, x1: a + span, y0: L - eps * 4, y1: L + eps * 4,
        hasym: [L - eps, L + eps], vasym: [],
        curves: [{ f: f }],
        points: [{ x: a, y: L, lbl: 'L = ' + num(L, 4) }]
      });
      h += step(note('The two green lines mark the epsilon height band. The function does not leave it in the calculated range.'));
      return h;
    });
  };

  /* =================================================================
     2. LÍMITE EN EL INFINITO Y EN UN PUNTO
     ================================================================= */

  LX.liminf = function (root) {
    var out = shell(root, 'Applet · Limit of a function at infinity', [
      'If we consider the expression of $f(x)$ as the general term of a sequence, the limit of the function when $x$ tends to infinity coincides with the limit of the sequence.',
      'That is why everything learned through successions is reused here, with a novelty: now we can also go to $-\\infty$.',
      'Examples of the book: <code>2/x</code> tends to $0$ on both sides; <code>(4*x^3+2*x)/(x^3-7)</code> tends to $4$ on both sides.',
      'It also tests <code>x^3</code>, where the two boundaries are distinct, and <code>exp(x)</code>, very asymmetric.'
    ], rowText('f', 'f(x)', '(4*x^3+2*x)/(x^3-7)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var Lp = limitInf(f, 1), Lm = limitInf(f, -1);
      var h = step(key('Function: ') + T('f(x)=' + texify(src)));
      h += tbl(['x', 'f(x)'], [-100000, -1000, -10, 10, 1000, 100000].map(function (x) {
        return { cells: [num(x), T(nt(f(x), 8))], mark: Math.abs(x) === 100000 };
      }));
      h += step(key('Towards infinity: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + nt(Lp.v, 6)) +
        ' ' + chip(num(Lp.v, 6)));
      h += step(key('Towards less infinity: ') + T(LIMT('x', '-' + INF, 'f(x)') + '=' + nt(Lm.v, 6)) +
        ' ' + chip(num(Lm.v, 6)));
      h += step(Lp.kind === 'fin' && Lm.kind === 'fin' && Math.abs(Lp.v - Lm.v) < 1e-4
        ? ok('The two limits coincide') + ', then there is a single horizontal asymptote, ' +
          T('y=' + nt(Lp.v, 6)) + '.'
        : note('The two boundaries are distinct or not finite: study each side carefully separately.'));
      h += step(key('Practical Trick: ') + 'polynomial ratios need not be substituted. It is enough to compare the degrees, exactly as with successions.');
      var lo = isFinite(Lp.v) && isFinite(Lm.v) ? Math.min(Lp.v, Lm.v) - 5 : -8;
      var hi = isFinite(Lp.v) && isFinite(Lm.v) ? Math.max(Lp.v, Lm.v) + 5 : 8;
      h += plotSVG({
        x0: -12, x1: 12, y0: lo, y1: hi,
        hasym: [isFinite(Lp.v) ? Lp.v : null, isFinite(Lm.v) ? Lm.v : null].filter(function (v) { return v !== null; }),
        curves: [{ f: f }]
      });
      return h;
    });
  };

  LX.limpunto = function (root) {
    var out = shell(root, 'Applet · Limit of a function at a point', [
      'The procedure of the book has two steps. First I know <b>substitute</b> point in the function. If a number comes out, that\'s the limit.',
      'If it is infinite, you have to calculate the <b> lateral limits</b> to know the sign of each side. If there is a zero match, factoring is required.',
      'Example of the book: $f(x)=\\dfrac{x+2}{x-2}$ da $-\\tfrac{1}{3}$ in $x=-1$, but in $x=2$ we need to study the sides.',
      'Test <code>(x+2)/(x-2)</code> in $x=-1$ and $x=2$, and <code>(3*x-1)/(x^2-2*x+3)</code> in $x=1$.'
    ],
      rowText('f', 'f(x)', '(x+2)/(x-2)') +
      '<div class="ap-row">' + mini('a', 'point a', 2, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = f(a);
      var h = step(key('Limit: ') + TD(LIMT('x', nt(a), texify(src))));
      h += step(key('Step 1. ') + 'Substitute ' + T('x=' + nt(a)) + ': ' +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6)) : bad('a meaningless expression comes out, like zero match zero or something match zero')));
      var Ld = limitAt(f, a, '+'), Li = limitAt(f, a, '-');
      if (isFinite(fa)) {
        h += step(ok('The limit is directly ') + chip(num(fa, 6)) + ' ' +
          note('because the function is continuous at that point'));
      } else {
        h += step(key('Step 2. ') + 'We calculate the lateral limits, giving values very close to the point.');
        h += tbl(['x', 'f(x)'], [a - 0.1, a - 0.01, a - 0.001, a + 0.001, a + 0.01, a + 0.1].map(function (x) {
          return { cells: [num(x, 5), T(nt(f(x), 8))], mark: Math.abs(x - a) < 0.002 };
        }));
        h += step(key('From the left: ') + chip(num(Li.v, 6)) + ' \u00b7 ' +
          key('from the right: ') + chip(num(Ld.v, 6)));
        var iguales = Li.kind === Ld.kind &&
          ((Li.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4) ||
           (Li.kind === 'inf' && (Li.v > 0) === (Ld.v > 0)));
        h += step(iguales
          ? ok('The Sides Match') + ', luego ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(Ld.v, 6))
          : bad('Sides are different') + ', luego ' + key('does not exist') + ' the limit in ' + T('x=' + nt(a)) +
            '. ' + note('We still know exactly what the function does on each side.'));
        h += step(key('How to decide the sign by hand: ') + 'a value very close to the point is substituted and the numerator and denominator sign is looked at. With ' +
          T('x=' + nt(a - 0.01, 4)) + ' is obtained ' + T(nt(f(a - 0.01), 4)) + ', then on the left the function goes to ' +
          (f(a - 0.01) < 0 ? T('-' + INF) : T('+' + INF)) + '.');
      }
      h += plotSVG({
        x0: a - 5, x1: a + 5, y0: -10, y1: 10,
        vasym: isFinite(fa) ? [] : [a],
        curves: [{ f: f }],
        points: isFinite(fa) ? [{ x: a, y: fa, lbl: 'f(' + num(a) + ') = ' + num(fa, 3) }] : []
      });
      return h;
    });
  };

  LX.laterales = function (root) {
    var out = shell(root, 'Applet · Side Limits', [
      'For the limit to exist at a point it is <b>necessary and sufficient</b> for the two sides to exist and coincide.',
      'They are written $\\lim_{x \\to a^{-}}f(x)$ for the left and $\\lim_{x \\to a^{+}}f(x)$ for the right.',
      'Example of the book: in $f(x)=\\dfrac{3}{x+1}$ the Sides in $x=-1$ son $-\\infty$ and $+\\infty$.',
      'Test <code>3/(x+1)</code> in $x=-1$; <code>abs(x)/x</code> in $x=0$; <code>1/x^2</code> in $x=0$, where they do match.'
    ],
      rowText('f', 'f(x)', 'abs(x)/x') +
      '<div class="ap-row">' + mini('a', 'point a', 0, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var Li = limitAt(f, a, '-'), Ld = limitAt(f, a, '+');
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' \u00b7 punto ' + T('x=' + nt(a)));
      h += tbl(['x on the left', 'f(x)', 'x on the right', 'f(x)'],
        [0.1, 0.01, 0.001, 0.0001].map(function (d) {
          return {
            cells: [num(a - d, 6), T(nt(f(a - d), 6)), num(a + d, 6), T(nt(f(a + d), 6))],
            mark: d === 0.0001
          };
        }));
      h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=' + nt(Li.v, 6)) + ' ' + chip(num(Li.v, 6)));
      h += step(T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=' + nt(Ld.v, 6)) + ' ' + chip(num(Ld.v, 6)));
      var iguales = Li.kind === Ld.kind &&
        ((Li.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4) ||
         (Li.kind === 'inf' && (Li.v > 0) === (Ld.v > 0)));
      h += step(iguales
        ? ok('There is the limit') + ' and it\'s worth ' + T(nt(Ld.v, 6)) + '.'
        : bad('There is no limit') + ' at that point, because the sides don\'t match.');
      if (Li.kind === 'fin' && Ld.kind === 'fin' && !iguales) {
        h += step(key('Jump: ') + 'the difference between the two sides is ' + chip(num(Math.abs(Ld.v - Li.v), 6)) +
          '. ' + note('It is a finite jump discontinuity, which we will see in the continuity section.'));
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -6, y1: 6,
        vasym: Li.kind === 'inf' || Ld.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: Li.kind === 'fin' && Ld.kind === 'fin' && !iguales
          ? [{ x: a, y: Li.v, open: true, color: '#2a76dd', lbl: 'izquierda' },
             { x: a, y: Ld.v, open: true, color: '#e63946', lbl: 'right' }]
          : []
      });
      return h;
    });
  };

  LX.trozos = function (root) {
    var out = shell(root, 'Applet · Part-defined functions', [
      'In a piecewise function we must always ask the same question: at this point <b> does</b> change the algebraic expression?',
      'If it changes, the two sides are calculated using each branch. If you don\'t change, just substitute.',
      'Write the two branches and the cut point. Book Example: <code>x^3-2*x+3</code> if $x<1$ and <code>3*x-2</code> if $x\\geq1$, where the sides are $2$ and $1$.',
      'It also tests <code>x^3</code> with <code>3*x-2</code> in $x=1$, where they do match even though the function is not defined there.'
    ],
      rowText('f1', 'left branch, for x < c', 'x^3-2*x+3') +
      rowText('f2', 'right branch, for x ≥ c', '3*x-2') +
      '<div class="ap-row">' + mini('c', 'cutting point c', 1, 0.5) +
      mini('q', 'another point to consult', 0, 0.5) + '</div>');

    live(root, out, function () {
      var f1 = parse(val(root, 'f1')), f2 = parse(val(root, 'f2'));
      var c = nv(root, 'c'), q = nv(root, 'q');
      var F = function (x) { return x < c ? f1(x) : f2(x); };
      var Li = f1(c - 1e-7), Ld = f2(c + 1e-7);
      var h = step(key('Function: ') + TD('f(x)=\\begin{cases}' + texify(val(root, 'f1')) + ' & \\text{if } x<' + nt(c) +
        '\\\\ ' + texify(val(root, 'f2')) + ' & \\text{if } x\\geq ' + nt(c) + '\\end{cases}'));
      h += step(key('At the cutting point ') + T('x=' + nt(c)) + ' the expression ' + key('yes change') +
        ', then you have to calculate the two sides with the branch that corresponds to each side.');
      h += step(T(LIMT('x', nt(c) + '^{-}', 'f(x)') + '=' + nt(Li, 6)) + ' ' + note('using the left branch') +
        ' \u00b7 ' + T(LIMT('x', nt(c) + '^{+}', 'f(x)') + '=' + nt(Ld, 6)) + ' ' + note('using the Right Branch'));
      var ig = Math.abs(Li - Ld) < 1e-5;
      h += step(ig
        ? ok('Match') + ', then there\'s the limit and it\'s okay ' + chip(num(Ld, 6)) + '.'
        : bad('Do not match') + 'There is no limit on ' + T('x=' + nt(c)) +
          '. The jump measures ' + chip(num(Math.abs(Ld - Li), 6)) + '.');
      h += step(key('Function value in the cut: ') + T('f(' + nt(c) + ')=' + nt(f2(c), 6)) +
        ' ' + note('the branch that includes the equal is taken'));
      h += step(ig && Math.abs(f2(c) - Ld) < 1e-6
        ? ok('The function is continuous in ') + T('x=' + nt(c))
        : bad('The function is not continuous in ') + T('x=' + nt(c)));
      if (Math.abs(q - c) > 1e-9) {
        h += step(key('At the other point ') + T('x=' + nt(q)) + ' the expression ' + key('does not change') +
          ', then just substitute: ' + T('f(' + nt(q) + ')=' + nt(F(q), 6)) + '.');
      }
      h += tbl(['x', 'f(x)'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 5), T(nt(F(x), 6))], mark: Math.abs(x - c) < 0.002 };
      }));
      var lo = Math.min(Li, Ld) - 4, hi = Math.max(Li, Ld) + 4;
      h += plotSVG({
        x0: c - 4, x1: c + 4, y0: lo, y1: hi,
        curves: [
          { f: function (x) { return x < c ? f1(x) : NaN; }, color: '#2a76dd' },
          { f: function (x) { return x >= c ? f2(x) : NaN; }, color: '#e63946' }
        ],
        points: [{ x: c, y: Li, open: true, color: '#2a76dd' }, { x: c, y: Ld, color: '#e63946' }]
      });
      h += step(note('Blue the left branch, red the right. Hollow point means that value is not reached; stuffed point, yes.'));
      return h;
    });
  };

  /* =================================================================
     3. ASÍNTOTAS
     ================================================================= */

  function racional(root) {
    var P1 = polParse(val(root, 'P')), Q1 = polParse(val(root, 'Q'));
    if (Math.abs(polLead(Q1)) < 1e-12) throw new Error('the denominator cannot be zero.');
    var f = function (x) { return polEval(P1, x) / polEval(Q1, x); };
    return { P: P1, Q: Q1, f: f };
  }

  LX.asvertical = function (root) {
    var out = shell(root, 'Applet · Vertical asymptotes', [
      'A function has a vertical asymptote in $x=c$ if $\\lim_{x \\to c}f(x)=\\pm\\infty$.',
      'In a rational function the <b> roots of the denominator</b> are sought that do not also nullify the numerator.',
      'Write the coefficients in descending order. Book Example: $\\dfrac{1-x}{x-2}$ has vertical asymptote in $x=2$.',
      'Test <code>1,-9</code> between <code>1,0,-1</code>, which has two vertical asymptotes, and observe the signs on each side.'
    ],
      rowText('P', 'numerador', '-1,1') + rowText('Q', 'denominador', '1,-2'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var roots = polRoots(R.Q);
      var h = step(key('Function: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      h += step(key('Step 1. ') + 'Look for the roots of the denominator: ' +
        (roots.length ? roots.map(function (r) { return chip(num(r, 4)); }).join('') : bad('has no real roots')));
      if (!roots.length) {
        h += step(ok('There are no vertical asymptotes') + 'because the denominator is never nullified.');
        h += plotSVG({ x0: -8, x1: 8, y0: -8, y1: 8, curves: [{ f: f }] });
        return h;
      }
      var vas = [];
      roots.forEach(function (c) {
        var pn = polEval(R.P, c);
        if (Math.abs(pn) < 1e-7) {
          h += step(T('x=' + nt(c, 4)) + 'The numerator ' + key('also') + ' it is cancelled, then needs to be simplified. ' +
            note('There may not be an asymptote, but a gap: it is an avoidable discontinuity.'));
        } else {
          vas.push(c);
          var li = f(c - 1e-4), ld = f(c + 1e-4);
          h += step(T('x=' + nt(c, 4)) + 'The vertical asymptote. ' +
            T(LIMT('x', nt(c, 4) + '^{-}', 'f(x)') + '=' + (li < 0 ? '-' : '+') + INF) + ' and ' +
            T(LIMT('x', nt(c, 4) + '^{+}', 'f(x)') + '=' + (ld < 0 ? '-' : '+') + INF));
        }
      });
      h += step(key('How the sign is decided: ') + 'a value very close to the root is substituted and the sign of the quotient is looked at. Nothing more needs to be calculated.');
      h += step(note('A function can have many vertical asymptotes, as many as roots have the denominator. Instead, as we will see, it can only have two horizontal.'));
      var lo = Math.min.apply(null, vas.concat([0])) - 5, hi = Math.max.apply(null, vas.concat([0])) + 5;
      h += plotSVG({ x0: lo, x1: hi, y0: -10, y1: 10, vasym: vas, curves: [{ f: f }] });
      return h;
    });
  };

  LX.ashorizontal = function (root) {
    var out = shell(root, 'Applet · Horizontal asymptotes', [
      'A function has a horizontal asymptote in $y=k$ if $\\lim_{x \\to \\infty}f(x)=k$, with $k$ finite.',
      'To find out if the curve is <b> above or below</b>, we study the sign of $f(x)-k$ with very large positive and negative values.',
      'Example of the book: $\\dfrac{2x^{2}+1}{x^{2}-3x}$ has asymptote in $y=2$, over when $x \\to +\\infty$ and below when $x \\to -\\infty$.',
      'Write <code>2,0,1</code> between <code>1,-3.0</code> to reproduce it.'
    ],
      rowText('P', 'numerador', '2,0,1') + rowText('Q', 'denominador', '1,-3,0'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Function: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      h += step('Grades: numerator ' + key(String(m)) + ' and denominator ' + key(String(k)) + '.');
      if (m > k) {
        h += step(bad('There is no horizontal asymptote') + 'because the limit at infinity is infinite. ' +
          note(m === k + 1 ? 'We will have to look for an oblique asymptote.' : 'There\'s a parabolic branch.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: polRoots(R.Q), curves: [{ f: f }] });
        return h;
      }
      var kk = m === k ? polLead(R.P) / polLead(R.Q) : 0;
      h += step(key('Horizontal asymptote: ') + chip(T('y=' + nt(kk, 6))) + ' ' +
        note(m === k ? 'ratio of the main coefficients' : 'the denominator has a higher degree'));
      var d1 = f(1000) - kk, d2 = f(-1000) - kk;
      h += tbl(['x', 'f(x)', 'f(x) \u2212 k', 'position'], [1000, -1000].map(function (x) {
        var d = f(x) - kk;
        return {
          cells: [num(x), T(nt(f(x), 8)), T(nt(d, 8)), d > 0 ? 'above' : 'below'],
          mark: true
        };
      }));
      h += step(key('Position of branches: ') + 'hacia ' + T('+' + INF) + ' the curve remains ' +
        (d1 > 0 ? ok('above') : ok('below')) + ' and towards ' + T('-' + INF) + ' queda ' +
        (d2 > 0 ? ok('above') : ok('below')) + ' of the asymptote.');
      h += step(key('Question from the book: ') + 'Can a function have two different horizontal asymptotes? ' +
        ok('Yes') + 'One to each infinity. And three? ' + bad('No') +
        ', because there are only two infinites to tend to.');
      h += plotSVG({
        x0: -12, x1: 12, y0: kk - 8, y1: kk + 8,
        hasym: [kk], vasym: polRoots(R.Q), curves: [{ f: f }]
      });
      return h;
    });
  };

  LX.asoblicua = function (root) {
    var out = shell(root, 'Applet · Oblique Asymptotes', [
      'A function has an oblique asymptote $y=mx+n$ if $\\lim_{x \\to \\infty}\\dfrac{f(x)}{x}=m\\neq 0$ and $\\lim_{x \\to \\infty}\\left[f(x)-mx\\right]=n$.',
      'In a rational function it appears exactly when the degree of the numerator is <b>a greater unit</b> than that of the denominator.',
      'Book Example: $\\dfrac{2x^{2}-1}{x+1}$ has oblique asymptote $y=2x-2$.',
      'Write <code>2,0,-1</code> between <code>1,1</code> to reproduce it. Try also <code>3.0,2.0</code> between <code>1.0,-9</code>.'
    ],
      rowText('P', 'numerador', '2,0,-1') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Function: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      h += step('Grades: numerator ' + key(String(m)) + ' and denominator ' + key(String(k)) + '.');
      if (m !== k + 1) {
        h += step(bad('There is no oblique asymptote') + '. ' + note(m <= k
          ? 'With the degree of the numerator less or equal there is horizontal asymptote, not oblique.'
          : 'With a degree difference greater than one appears a parabolic branch.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: polRoots(R.Q), curves: [{ f: f }] });
        return h;
      }
      var mm = f(1e6) / 1e6;
      var mExact = polLead(R.P) / polLead(R.Q);
      var nn = f(1e6) - mExact * 1e6;
      var dv = polDiv(R.P, R.Q);
      h += step(key('Step 1. ') + T(LIMT('x', INF, '\\dfrac{f(x)}{x}') + '=' + nt(mExact, 6)) + ', luego ' +
        chip(T('m=' + nt(mExact, 6))) + ' ' + note('non-zero, so there is the asymptote'));
      h += step(key('Step 2. ') + T(LIMT('x', INF, '\\left[f(x)-mx\\right]') + '=' + nt(nn, 4)) + ', luego ' +
        chip(T('n=' + nt(nn, 4))));
      h += step(key('Oblique Asymptote: ') + chip(T('y=' + polTex(dv.q))) + ' ' +
        note('it matches the quotient of the division of polynomials, and that\'s the quickest way to find it'));
      h += step(key('Very useful alternative route: ') + 'by dividing, ' +
        T('f(x)=' + polTex(dv.q) + '+\\dfrac{' + polTex(dv.r) + '}{' + polTex(R.Q) + '}') +
        '. The rest tends to zero, then the function looks more and more like quotient.');
      var d1 = f(1000) - (mExact * 1000 + nn), d2 = f(-1000) - (mExact * -1000 + nn);
      h += step(key('Position: ') + 'hacia ' + T('+' + INF) + ' the curve remains ' + (d1 > 0 ? 'above' : 'below') +
        ' and towards ' + T('-' + INF) + ' queda ' + (d2 > 0 ? 'above' : 'below') + '.');
      h += plotSVG({
        x0: -12, x1: 12, y0: -25, y1: 25,
        vasym: polRoots(R.Q), oasym: [{ m: mExact, n: nn }],
        curves: [{ f: f }]
      });
      h += step(note('The line purple is the oblique asymptote and the red the vertical.'));
      return h;
    });
  };

  LX.ramas = function (root) {
    var out = shell(root, 'Applet · Infinite Branches and Classification', [
      'In the graph of a function there can be stretches in which the function moves away indefinitely: they are the <b> infinite branches </b>.',
      'If an infinite branch approaches a straight line indefinitely, that straight line is a straight line <b>asymptote</b> and the branch is <b>asymptotic</b>. If it does not come close to a straight line, it is <b>parabolic branch</b>.',
      'The applet analyzes a rational function and classifies all its asymptotes at once.',
      'Cases to be tested: <code>1.0</code> among <code>1,-1</code>; <code>2.0,-1</code> among <code>1.1</code>; <code>1.0,0.0</code> among <code>1.1</code>.'
    ],
      rowText('P', 'numerador', '1,0,0,0') + rowText('Q', 'denominador', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q), roots = polRoots(R.Q);
      var h = step(key('Function: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));
      var rows = [];
      var vas = roots.filter(function (c) { return Math.abs(polEval(R.P, c)) > 1e-7; });
      rows.push(['Verticals', vas.length ? vas.map(function (c) { return 'x = ' + num(c, 4); }).join(' \u00b7 ') : 'none']);
      var oas = null;
      if (m < k) rows.push(['Horizontal', 'y = 0']);
      else if (m === k) rows.push(['Horizontal', 'y = ' + num(polLead(R.P) / polLead(R.Q), 6)]);
      else rows.push(['Horizontal', 'ninguna']);
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: polLead(R.P) / polLead(R.Q), n: f(1e6) - (polLead(R.P) / polLead(R.Q)) * 1e6 };
        rows.push(['Oblique', 'y = ' + P.plain(polTex(dv.q))]);
      } else rows.push(['Oblique', 'ninguna']);
      rows.push(['Parabolic branch', m > k + 1 ? 'Yes, because the difference in degrees is ' + (m - k) : 'no']);
      h += tbl(['Type', 'Result'], rows.map(function (r) { return { cells: r }; }));
      h += step(key('The Golden Rule: ') + 'a rational function ' + key('no') +
        ' it can have both horizontal and oblique asymptotes, because the two describe the same behavior at infinity and there can be only one.');
      h += step(note('When the difference in degrees is two or more, the function grows faster than any straight line: the branch does not stick to any, and that is why it is called parabolic.'));
      h += plotSVG({
        x0: -12, x1: 12, y0: -30, y1: 30,
        vasym: vas,
        hasym: m <= k ? [m === k ? polLead(R.P) / polLead(R.Q) : 0] : [],
        oasym: oas ? [oas] : [],
        curves: [{ f: f }], H: 320
      });
      return h;
    });
  };

  /* =================================================================
     4. CONTINUIDAD
     ================================================================= */

  LX.continuidad = function (root) {
    var out = shell(root, 'Applet · The Three Continuity Conditions', [
      'A function is continuous in $x=a$ if <b> all three </b> conditions are met: it exists $f(a)$, it exists $\\lim_{x \\to a}f(x)$, and they also match.',
      'The applet checks all three separately, so you can see exactly which one is missing.',
      'Test <code>x^2</code> in $x=2$, continue; <code>(x^2-1)/(x-1)</code> in $x=1$, valueless; <code>1/x</code> in $x=0$, with asymptote.',
      'Intuitive idea: a function is continuous at one point if you can draw it there without lifting the pencil off the paper.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'point a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = f(a), Li = limitAt(f, a, '-'), Ld = limitAt(f, a, '+');
      var existeF = isFinite(fa);
      var existeL = Li.kind === 'fin' && Ld.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4;
      var L = existeL ? (Li.v + Ld.v) / 2 : null;
      var coincide = existeF && existeL && Math.abs(fa - L) < 1e-5;
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' \u00b7 punto ' + T('x=' + nt(a)));
      h += tbl(['Condition', 'Result'], [
        { cells: ['There is f(a)', existeF ? ok('Yeah, okay ' + num(fa, 6)) : bad('No, the function is not defined there')] },
        { cells: ['There is the limit', existeL ? ok('Yeah, okay ' + num(L, 6))
            : bad('No' + (Li.kind === 'inf' || Ld.kind === 'inf' ? 'because some side is infinite' : 'Because the sides don\'t match'))] },
        { cells: ['Match', coincide ? ok('Yes') : bad('No')], mark: true }
      ]);
      h += step(coincide
        ? key('Conclusion: ') + ok('the function is continuous in ') + T('x=' + nt(a))
        : key('Conclusion: ') + bad('the function is discontinuous in ') + T('x=' + nt(a)));
      if (!coincide) {
        var tipo = (Li.kind === 'inf' || Ld.kind === 'inf') ? 'infinite Jump'
          : existeL ? 'evitable' : 'finite Jump';
        h += step(key('Type of discontinuity: ') + chip(tipo) + '. ' +
          (tipo === 'evitable' ? note('It is called avoidable because it would suffice to redefine f(' + num(a) + ') = ' + num(L, 6) + ' to fix it.')
            : tipo === 'finite Jump' ? note('The jump measures ' + num(Math.abs(Ld.v - Li.v), 6) + ' unidades.')
            : note('There is a vertical asymptote at that point.')));
      }
      h += step(note('That a limit exists does not guarantee continuity. All three conditions are necessary, and the third is the one that unites them.'));
      h += plotSVG({
        x0: a - 4, x1: a + 4,
        y0: (existeL ? L : 0) - 6, y1: (existeL ? L : 0) + 6,
        vasym: (Li.kind === 'inf' || Ld.kind === 'inf') ? [a] : [],
        curves: [{ f: f }],
        points: existeL ? [{ x: a, y: L, open: !coincide, lbl: coincide ? 'continua' : 'hueco' }] : []
      });
      return h;
    });
  };

  LX.discontinuidad = function (root) {
    var out = shell(root, 'Applet · Types of discontinuity', [
      'There are three types. <b>Avoidable</b>: there is a limit, but it does not coincide with $f(a)$ or the function is not defined there.',
      '<b>Finite jump</b>: the two sides are finite, but different. <b>Infinite Jump</b>: some lateral is infinite, i.e. there is vertical asymptote.',
      'Choose the type and the applet builds an example, draws it, and explains why it belongs in that category.',
      'Challenge: in the avoidable, tell what value should be assigned to fix it. This is the typical exam question.'
    ],
      '<div class="ap-row">' + sel('t', 'tipo', [['ev', 'evitable'], ['sf', 'finite Jump'], ['si', 'infinite Jump']], 'ev') +
      mini('a', 'point a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), a = nv(root, 'a');
      var h = '', f, L, pts = [], vas = [];
      if (t === 'ev') {
        f = function (x) { return Math.abs(x - a) < 1e-12 ? NaN : (x * x - a * a) / (x - a); };
        L = 2 * a;
        h += step(key('Example: ') + TD('f(x)=\\dfrac{x^{2}-' + nt(a * a) + '}{x-' + nt(a) + '}'));
        h += step('Substituting the exit ' + T('\\dfrac{0}{0}') + '. Factoring, ' +
          T('\\dfrac{\\left(x-' + nt(a) + '\\right)\\left(x+' + nt(a) + '\\right)}{x-' + nt(a) + '}=x+' + nt(a)) + '.');
        h += step(key('The limit exists') + ' and it\'s worth ' + chip(num(L, 4)) + 'but the function ' + bad('is not defined') +
          ' en ' + T('x=' + nt(a)) + '.');
        h += step(key('Avoid ') + 'definiendo ' + T('f(' + nt(a) + ')=' + nt(L, 4)) +
          '. ' + note('Hence the name: discontinuity disappears with a single touch-up.'));
        pts = [{ x: a, y: L, open: true, lbl: 'hollow in ' + num(L, 3) }];
      } else if (t === 'sf') {
        f = function (x) { return x < a ? x * x - 1 : -x + 4; };
        var Li = a * a - 1, Ld = -a + 4;
        h += step(key('Example: ') + TD('f(x)=\\begin{cases}x^{2}-1 & \\text{if } x<' + nt(a) +
          '\\\\ -x+4 & \\text{if } x\\geq ' + nt(a) + '\\end{cases}'));
        h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=' + nt(Li, 4)) + ' and ' +
          T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=' + nt(Ld, 4)));
        h += step(key('The two sides exist y are finite, but ') + bad('distintos') +
          'Then there is no limit. The jump measures ' + chip(num(Math.abs(Ld - Li), 4)) + ' unidades.');
        h += step(note('This type cannot be fixed by touching a single value: the gap is not a point, it is a step.'));
        pts = [{ x: a, y: Li, open: true, color: '#2a76dd' }, { x: a, y: Ld, color: '#e63946' }];
      } else {
        f = function (x) { return 1 / (x - a); };
        h += step(key('Example: ') + TD('f(x)=\\dfrac{1}{x-' + nt(a) + '}'));
        h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=-' + INF) + ' and ' +
          T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=+' + INF));
        h += step(key('At least one side is infinite') + ', then there\'s one ' + chip('vertical asymptote') +
          ' en ' + T('x=' + nt(a)) + '.');
        h += step(note('Here the function does not take a leap: it escapes. It is the most violent discontinuity of the three.'));
        vas = [a];
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -8, y1: 8,
        vasym: vas, curves: [{ f: f }], points: pts
      });
      h += step(key('Summary for the exam: ') + 'first see if the sides are infinite, and if they are, it is infinite jump. If they are finite and distinct, I jump finite. If they are finite and equal but do not match the value, avoidable.');
      return h;
    });
  };

  LX.trozoscont = function (root) {
    var out = shell(root, 'Applet · Continuity of elementary functions', [
      'Each family of functions has its rule. <b> The polynomials</b> are continuous throughout $\\mathbb{R}$. <b>Rationals</b> fail where the denominator is nullified.',
      'The <b> even-index roots</b> do not exist where the radicand is negative. The <b>exponential</b> they are continuous throughout $\\mathbb{R}$.',
      '<b>Logarithmics</b> fail where the argument is zero or negative. Of the trigonometrics, only the tangent is discontinuous.',
      'Choose the family and the applet determines the continuity domain, with the corresponding figure.'
    ],
      '<div class="ap-row">' + sel('t', 'familia', [
        ['pol', 'polynomials'], ['rac', 'racional'], ['raiz', 'square Root'],
        ['exp', 'exponencial'], ['log', 'logarithmic']
      ], 'rac') + '</div>' +
      rowText('f', 'function', '(1-x)/(x-2)'));

    live(root, out, function () {
      var t = val(root, 't'), src = val(root, 'f'), f = parse(src);
      var h = step(key('Function: ') + T('f(x)=' + texify(src)));
      var msg = {
        pol: ['Polynomial functions are continuous ' + T('\\mathbb{R}') + '.',
              'There is no problem: sums and continuous products remain continuous.'],
        rac: ['Rationals are not continuous where the denominator is nullified.',
              'Match the denominator to zero and resolve: those points are outside the domain.'],
        raiz: ['With even index, the function does not exist where the radicand is negative.',
               'Solve the inequity by radicating greater than or equal to zero. With odd index there is no restriction.'],
        exp: ['Exponentials are continuous ' + T('\\mathbb{R}') + '.',
              'No matter how big or small the exponent, power always exists.'],
        log: ['Logarithmics are not continuous where the argument is zero or negative.',
              'Solve the argument inequality greater than zero, with strict inequality.']
      }[t];
      h += step(key('The Family Rule: ') + msg[0]);
      h += step(key('How it applies: ') + msg[1]);
      /* dominio numérico aproximado */
      var malos = [], x;
      for (x = -10; x <= 10; x += 0.02) { if (!isFinite(f(x))) malos.push(Math.round(x * 100) / 100); }
      var tramos = [];
      malos.forEach(function (v) {
        if (!tramos.length || v - tramos[tramos.length - 1][1] > 0.05) tramos.push([v, v]);
        else tramos[tramos.length - 1][1] = v;
      });
      h += step(key('Points where the function does not exist, between −10 and 10: ') +
        (tramos.length
          ? tramos.map(function (tr) {
              return chip(Math.abs(tr[1] - tr[0]) < 0.05 ? num(tr[0], 3) : num(tr[0], 3) + ' to ' + num(tr[1], 3));
            }).join('')
          : ok('ninguno')));
      h += step(key('Examples of the book: ') + T('\\dfrac{1-x}{x-2}') + ' it is continued in ' +
        T('\\mathbb{R}-\\left\\{2\\right\\}') + '; ' + T('\\sqrt{x+1}') + ' en ' + T('\\left[-1,+' + INF + '\\right)') +
        '; ' + T('\\log(x+3)') + ' en ' + T('\\left(-3,+' + INF + '\\right)') + '.');
      h += plotSVG({ x0: -10, x1: 10, y0: -8, y1: 8, vasym: t === 'rac' ? tramos.map(function (tr) { return (tr[0] + tr[1]) / 2; }) : [], curves: [{ f: f }] });
      return h;
    });
  };

  LX.bolzano = function (root) {
    var out = shell(root, 'Applet · Properties of continuous functions', [
      'If $f$ is continuous in a closed interval $[a,b]$ and takes <b>different signs</b> at the ends, then there is at least one inner point where it is zero.',
      'It is the <b>bolzano\'s theorem</b>, and its practical utility is enormous: it allows to locate solutions of equations that cannot be solved.',
      'Write the function and the interval. Examples: <code>x^3-x-1</code> in $[1,2]$; <code>x^2-2</code> in $[1,2]$; <code>exp(x)-3</code> in $[0,2]$.',
      'The applet applies the bisection method, which is the proof of the theorem converted into an algorithm.'
    ],
      rowText('f', 'f(x)', 'x^3-x-1') +
      '<div class="ap-row">' + mini('a', 'extreme a', 1, 0.5) + mini('b', 'extremo b', 2, 0.5) +
      mini('k', 'bisection steps', 8) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), b = nv(root, 'b');
      var kk = Math.max(1, Math.min(20, iv(root, 'k'))), f = parse(src);
      if (!(a < b)) throw new Error('the end a must be less than b.');
      var fa = f(a), fb = f(b);
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' en ' + T('\\left[' + nt(a) + ',' + nt(b) + '\\right]'));
      h += step(T('f(' + nt(a) + ')=' + nt(fa, 6)) + ' and ' + T('f(' + nt(b) + ')=' + nt(fb, 6)));
      if (!(fa * fb < 0)) {
        h += step(bad('The hypothesis is not met') + 'the two values have the same sign, then the theorem ' +
          key('says nothing') + '. ' + note('Beware: that does not mean that there is no solution, only that this theorem does not guarantee it.'));
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0] });
        return h;
      }
      h += step(ok('The signs are different') + 'Then there is at least one point ' + T('c\\in\\left(' + nt(a) + ',' + nt(b) + '\\right)') +
        ' with ' + T('f(c)=0') + '.');
      var lo = a, hi = b, rows = [], i;
      for (i = 1; i <= kk; i++) {
        var m = (lo + hi) / 2, fm = f(m);
        rows.push({ cells: [String(i), num(lo, 6), num(hi, 6), num(m, 6), num(fm, 6)], mark: i === kk });
        if (f(lo) * fm <= 0) hi = m; else lo = m;
      }
      h += tbl(['Step', 'a', 'b', 'midpoint', 'f from the midpoint'], rows);
      h += step(key('Approximate solution: ') + chip(num((lo + hi) / 2, 8)) + ' with a smaller error than ' +
        chip(num((hi - lo) / 2, 8)));
      h += step(note('Each step divides the interval by two, then the error is halved. With twenty steps the initial interval has been divided by more than a million.'));
      h += step(key('Here are two topics: ') + 'the error dimension of the real numbers issue and the continuity of it. The bisection does not give the exact value, it gives a value with ' + key('error bounded') + '.');
      h += plotSVG({
        x0: a - 0.5, x1: b + 0.5, y0: Math.min(fa, fb) - 2, y1: Math.max(fa, fb) + 2,
        hasym: [0], curves: [{ f: f }],
        points: [{ x: (lo + hi) / 2, y: 0, lbl: 'c \u2248 ' + num((lo + hi) / 2, 5) }]
      });
      return h;
    });
  };

  LX.resumen = function (root) {
    var out = shell(root, 'Applet · Complete study of a rational function', [
      'Applet synthesis: brings the whole topic together in a single analysis. Dominance, limits at infinity, limits at problematic points, asymptotes and continuity.',
      'Write the coefficients of the numerator and denominator in descending order.',
      'Recommended cases: <code>2,0,1</code> among <code>1,-3.0</code>; <code>1,0,-9</code> among <code>1,0,-1</code>; <code>2,0,-1</code> among <code>1,1</code>.',
      'It is exactly the script that is requested in an exam. Use it to self-correct after doing it by hand.'
    ],
      rowText('P', 'numerador', '1,0,-9') + rowText('Q', 'denominador', '1,0,-1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q), roots = polRoots(R.Q);
      var h = step(key('Function: ') + TD('f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'));

      var evit = roots.filter(function (c) { return Math.abs(polEval(R.P, c)) < 1e-7; });
      var vas = roots.filter(function (c) { return Math.abs(polEval(R.P, c)) > 1e-7; });

      h += step(key('1. Dominio: ') + T('\\mathbb{R}' + (roots.length
        ? '-\\left\\{' + roots.map(function (c) { return nt(c, 4); }).join(',') + '\\right\\}'
        : '')));
      var Lp = limitInf(f, 1), Lm = limitInf(f, -1);
      h += step(key('2. Limits at infinity: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + nt(Lp.v, 6)) + ' and ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=' + nt(Lm.v, 6)));
      h += step(key('3. Vertical asymptotes: ') + (vas.length
        ? vas.map(function (c) {
            var li = f(c - 1e-4), ld = f(c + 1e-4);
            return chip('x = ' + num(c, 4) + ' (' + (li < 0 ? '\u2212\u221E' : '+\u221E') + ' | ' +
              (ld < 0 ? '\u2212\u221E' : '+\u221E') + ')');
          }).join('')
        : ok('ninguna')));
      var hor = m < k ? 0 : (m === k ? polLead(R.P) / polLead(R.Q) : null);
      h += step(key('4. Horizontal asymptote: ') + (hor !== null ? chip(T('y=' + nt(hor, 6))) : ok('ninguna')));
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: polLead(R.P) / polLead(R.Q), n: f(1e6) - (polLead(R.P) / polLead(R.Q)) * 1e6 };
        h += step(key('5. Oblique Asymptote: ') + chip(T('y=' + polTex(dv.q))));
      } else {
        h += step(key('5. Oblique Asymptote: ') + (m > k + 1
          ? note('but there is a parabolic branch because the difference in degrees is ' + (m - k))
          : ok('ninguna')));
      }
      h += step(key('6. Continuidad: ') + 'it continues in all its dominion, ' +
        (roots.length ? T('\\mathbb{R}-\\left\\{' + roots.map(function (c) { return nt(c, 4); }).join(',') + '\\right\\}')
          : T('\\mathbb{R}')) + '.');
      h += step(key('7. Discontinuidades: ') +
        (vas.length ? vas.map(function (c) { return chip('infinite jump in x = ' + num(c, 4)); }).join('') : '') +
        (evit.length ? evit.map(function (c) { return chip('avoidable in x = ' + num(c, 4)); }).join('') : '') +
        (!vas.length && !evit.length ? ok('ninguna') : ''));
      var span = 12;
      h += plotSVG({
        x0: -span, x1: span, y0: -20, y1: 20, H: 330,
        vasym: vas, hasym: hor !== null ? [hor] : [], oasym: oas ? [oas] : [],
        curves: [{ f: f }]
      });
      h += step(note('Red, vertical asymptotes. Green, horizontal. Purple, oblique. Always compare the graph with your calculations: if they don’t fit, one of the two is wrong.'));
      return h;
    });
  };

  /* =================================================================
     5. ARRANQUE
     ================================================================= */

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-limx]'), function (node) {
      var k = node.getAttribute('data-applet-limx');
      if (typeof LX[k] === 'function') {
        try { LX[k](node); }
        catch (e) {
          node.classList.add('applet');
          node.innerHTML = P.errBox('the applet «' + k + '» could not start: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = P.errBox('there is no applet with the key «' + k +
          'in the expansion module.');
      }
    });
  }
  if (document.readyState === 'complete') boot();
  else document.addEventListener('DOMContentLoaded', boot);

  window.LIMX = { applets: LX };
})();
