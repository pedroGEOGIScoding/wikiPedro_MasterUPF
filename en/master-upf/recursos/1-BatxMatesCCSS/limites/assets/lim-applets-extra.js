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
      n.innerHTML = '<div class="ap-err">Warning: lim-applets.js is missing. Load it before this module.</div>';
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
  var destaca = P.destaca;
  /* cada fórmula de una lista salta de línea entera */
  function item(t) { return '<span class="ap-res-item">' + t + '</span>'; }

  /* ---- utilidades comunes de este módulo ---------------------------- */
  var vt = P.vt, anula = P.anula, enPolo = P.enPolo, partir = P.partir;

  /* límites laterales, teniendo en cuenta si la función existe a cada lado */
  function lados(f, a) {
    function hay(sg) {
      return [1e-2, 1e-4, 1e-6].some(function (d) { return !isNaN(f(a + sg * d)); });
    }
    var Li = hay(-1) ? limitAt(f, a, '-') : { v: NaN, kind: 'dom' };
    var Ld = hay(1) ? limitAt(f, a, '+') : { v: NaN, kind: 'dom' };
    var iguales = Li.kind === Ld.kind &&
      ((Li.kind === 'fin' && Math.abs(Li.v - Ld.v) < 1e-4) || (Li.kind === 'inf' && Li.v === Ld.v));
    return { i: Li, d: Ld, iguales: iguales };
  }
  /* texto y fórmula de un límite */
  function txt(L) {
    return L.kind === 'fin' || L.kind === 'inf' ? num(L.v, 6)
      : L.kind === 'dom' ? 'not defined' : L.kind === 'osc' ? 'does not exist' : 'cannot be estimated';
  }
  function tx(L) {
    return L.kind === 'fin' || L.kind === 'inf' ? nt(L.v, 6)
      : L.kind === 'dom' ? '\\text{undefined}' : L.kind === 'osc' ? '\\text{does not exist}' : '\\text{?}';
  }
  /* f(a), tratando como no definida la raíz del denominador */
  function enPunto(f, a) { return f.rac && anula(f.rac.Q, a) ? NaN : f(a); }
  function entorno(S, a) {
    if (S.i.kind === 'dom' && S.d.kind === 'dom') {
      throw new Error('the function is not defined near x = ' + num(a) + ', so it makes no sense to talk about a limit there.');
    }
  }
  /* conclusión cuando no hay límite */
  function sinLimite(S) {
    var k = [S.i.kind, S.d.kind];
    if (k.indexOf('nd') >= 0) return note('It cannot be decided numerically: the function approaches too slowly. It has to be studied by working with the expression.');
    if (k.indexOf('osc') >= 0) return bad('The limit does not exist') + ': the function oscillates without approaching any value.';
    return bad('The limit does not exist') + ', because the one-sided limits differ.';
  }
  /* x − a sin dobles signos */
  function xm(a) { return a === 0 ? 'x' : 'x' + (a > 0 ? '-' : '+') + nt(Math.abs(a)); }

  /* =================================================================
     1. CONCEPTO DE LÍMITE
     ================================================================= */

  LX.definicion = function (root) {
    var out = shell(root, 'Applet · The intuitive idea of a limit', [
      'A limit is a value that, even if we never reach it, we can get as close to as we like.',
      'The applet builds the two tables from the book: approaching the point from the <b>right</b> and from the <b>left</b>.',
      'Write the function using <code>x</code>. Examples: <code>x^2-3</code> at $x=2$; <code>(x^2-1)/(x-1)</code> at $x=1$; <code>sin(x)/x</code> at $x=0$.',
      'Key idea: the limit is about the <b>neighborhood</b> of the point. The function may not even exist there and still have a perfectly good limit.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'point a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var hs = [1, 0.5, 0.1, 0.01, 0.001, 0.0001];
      var fila = function (sg) {
        return hs.map(function (d) {
          return { cells: [num(a + sg * d, 6), T(vt(f(a + sg * d), 8))], mark: d === 0.0001 };
        });
      };
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' · point ' + T('x=' + nt(a)));
      h += step(key('Approaching from the right, with values greater than ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], fila(1));
      h += step(key('Approaching from the left, with values less than ') + T(nt(a)) + ':');
      h += tbl(['x', 'f(x)'], fila(-1));
      var S = lados(f, a), fa = enPunto(f, a), L = null;
      entorno(S, a);
      h += step(key('Right-hand limit: ') + chip(txt(S.d)) + ' \u00b7 ' + key('from the left: ') + chip(txt(S.i)));
      if (S.iguales && S.i.kind === 'fin') {
        L = (S.i.v + S.d.v) / 2;
        h += step(ok('The two coincide') + ', so the limit exists: ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(L, 6)));
      } else if (S.iguales) {
        h += step(key('Both one-sided limits are infinite with the same sign: ') + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(S.d.v)) +
          '. ' + note('Careful: infinity is not a number, so we also say that the finite limit does not exist.'));
      } else if (S.i.kind === 'dom' || S.d.kind === 'dom') {
        var U = S.i.kind === 'dom' ? S.d : S.i;
        h += step('The function is only defined on one side of ' + T(nt(a)) + ', so only that one-sided limit makes sense: ' + chip(txt(U)) + '.');
        if (U.kind === 'fin') L = U.v;
      } else {
        h += step(sinLimite(S));
      }
      h += step(key('Value of the function at the point: ') +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6)) : bad('the function is not defined at x = ' + num(a))) +
        '. ' + note('The limit and the value are different things: compare them.'));
      var span = Math.max(2, Math.abs(a) + 2), c = L === null ? 0 : L;
      var hueco = L !== null && (!isFinite(fa) || Math.abs(fa - L) > 1e-4);
      h += plotSVG({
        x0: a - span / 2, x1: a + span / 2, y0: c - span, y1: c + span,
        curves: [{ f: f }],
        points: L === null ? [] : [{ x: a, y: L, open: hueco, lbl: hueco ? 'hole' : 'f(' + num(a) + ')' }]
      });
      return h;
    });
  };

  LX.epsilondelta = function (root) {
    var out = shell(root, 'Applet · The rigorous definition', [
      'The formal definition says: $\\lim_{x \\to a}f(x)=L$ if for every $\\varepsilon\\gt 0$ there is a $\\delta\\gt 0$ such that, if $0\\lt \\left|x-a\\right|\\lt \\delta$, then $\\left|f(x)-L\\right|\\lt \\varepsilon$.',
      'In plain language: however narrow the horizontal band $(L-\\varepsilon,\\,L+\\varepsilon)$ is, I can always find a vertical band $(a-\\delta,\\,a+\\delta)$ in which the function does not leave the horizontal band (ignoring the point $a$ itself).',
      'Move $\\varepsilon$ and watch how much you have to narrow $\\delta$. The applet computes the largest $\\delta$ that works.',
      'Textbook example: for $\\lim_{x \\to 1}(2x+3)=5$ it is enough to take $\\delta=\\dfrac{\\varepsilon}{2}$.'
    ],
      rowText('f', 'f(x)', '2*x+3') +
      '<div class="ap-row">' + mini('a', 'point a', 1, 0.5) + mini('eps', 'epsilon', 0.4, 0.05) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), eps = nv(root, 'eps'), f = parse(src);
      if (!(eps > 0)) throw new Error('epsilon must be a positive number.');
      var S = lados(f, a), unLado = S.i.kind === 'dom' || S.d.kind === 'dom';
      entorno(S, a);
      var U = S.i.kind === 'dom' ? S.d : S.i;
      if (!(U.kind === 'fin' && (unLado || S.iguales))) {
        throw new Error('the finite limit does not exist at that point (from the left: ' + txt(S.i) + '; from the right: ' + txt(S.d) +
          '), and the definition we are using requires it to exist and be a number.');
      }
      var L = unLado ? U.v : (S.i.v + S.d.v) / 2;
      var sirve = function (d) {
        var j, x, v;
        for (j = 0; j <= 60; j++) {
          x = a - d + 2 * d * j / 60;
          if (Math.abs(x - a) < 1e-12) continue;
          v = f(x);
          if (isNaN(v) && unLado) continue;
          if (!isFinite(v) || Math.abs(v - L) >= eps) return false;
        }
        return true;
      };
      var dmax = 3, sT = dmax / 600, d = sT, lo = 0, hi = null, k;
      while (d <= dmax + 1e-9) { if (sirve(d)) lo = d; else { hi = d; break; } d += sT; }
      if (hi !== null) for (k = 0; k < 40; k++) { var m = (lo + hi) / 2; if (sirve(m)) lo = m; else hi = m; }
      var delta = lo;
      if (!(delta > 0)) throw new Error('no valid vertical band found: try a slightly larger epsilon.');
      var h = step(key('Limit: ') + TD(LIMT('x', nt(a), texify(src)) + '=' + nt(L, 6)));
      h += step(key('Horizontal band: ') + T('\\left|f(x)-' + (L < 0 ? '\\left(' + nt(L, 4) + '\\right)' : nt(L, 4)) + '\\right|\\lt ' + nt(eps) +
        '\\ \\Longleftrightarrow\\ f(x)\\in\\left(' + nt(L - eps, 4) + ';\\ ' + nt(L + eps, 4) + '\\right)'));
      h += step(key('Largest vertical band that works: ') +
        (hi === null ? chip('any δ ≤ ' + num(dmax)) : chip('\u03B4 \u2248 ' + num(delta, 4))) + ', that is, ' +
        T('x\\in\\left(' + nt(unLado && S.i.kind === 'dom' ? a : a - delta, 4) + ';\\ ' + nt(unLado && S.d.kind === 'dom' ? a : a + delta, 4) + '\\right)') +
        (unLado ? ' (only from the side where the function exists).' : ' excluding the point itself.'));
      h += step(key('Interpretation: ') + 'the definition requires that this can be done for ' + key('any') +
        ' epsilon, however small. The applet checks it for the chosen value; proving it means finding δ in terms of ε, as in the example, where ' +
        T('\\delta=\\varepsilon/2') + '.');
      h += step('Try dividing epsilon by ten and see what happens to delta. ' +
        note('That dependence is the heart of the definition.'));
      var span = Math.max(delta * 3, 1);
      h += plotSVG({
        x0: a - span, x1: a + span, y0: L - eps * 4, y1: L + eps * 4,
        hasym: [L - eps, L + eps],
        curves: [{ f: f }],
        points: [{ x: a, y: L, lbl: 'L = ' + num(L, 4) }]
      });
      h += step(note('The two green lines mark the band of height epsilon. The function stays inside it when $x$ is within δ of $a$.'));
      return h;
    });
  };

  /* =================================================================
     2. LÍMITE EN EL INFINITO Y EN UN PUNTO
     ================================================================= */

  LX.liminf = function (root) {
    var out = shell(root, 'Applet · Limit of a function at infinity', [
      'If $f(x)$ has a limit as $x$ tends to infinity, that limit is the same as the limit of the sequence $a_n=f(n)$ obtained by replacing $x$ with $n$.',
      'So everything learned about sequences is reused here, with one novelty: now we can also go toward $-\\infty$.',
      'Beware of the converse: the sequence $\\sin(\\pi n)$ is always $0$, but the function $\\sin(\\pi x)$ oscillates and <b>has no limit</b>. Try it with <code>sin(pi*x)</code>.',
      'Examples from the book: <code>2/x</code> tends to $0$ on both sides; <code>(4*x^3+2*x)/(x^3-7)</code> tends to $4$ on both sides.',
      'Also try <code>x^3</code>, where the two limits are different, <code>exp(x)</code>, very asymmetric, and <code>2*x/sqrt(x^2+1)</code>, with two horizontal asymptotes.'
    ], rowText('f', 'f(x)', '(4*x^3+2*x)/(x^3-7)'));

    live(root, out, function () {
      var src = val(root, 'f'), f = parse(src);
      var enInf = function (sg) {
        var hay = [1e3, 1e5, 1e6].some(function (x) { return !isNaN(f(sg * x)); });
        return hay ? limitInf(f, sg) : { v: NaN, kind: 'dom' };
      };
      var Lp = enInf(1), Lm = enInf(-1), trig = /sin|cos|tan/.test(window.mxAlias(src));
      var h = step(key('Function: ') + T('f(x)=' + texify(src)));
      h += tbl(['x', 'f(x)'], [-100000, -1000, -10, 10, 1000, 100000].map(function (x) {
        var y = f(x);
        if (trig && Math.abs(y) < 1e-9) y = 0;   /* sen(1000π) es 0 */
        return { cells: [num(x), T(vt(y, 8))], mark: Math.abs(x) === 100000 };
      }));
      h += step(key('Toward plus infinity: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)) + ' ' + chip(txt(Lp)));
      h += step(key('Toward minus infinity: ') + T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm)) + ' ' + chip(txt(Lm)));
      var fp = Lp.kind === 'fin', fm = Lm.kind === 'fin';
      h += step(fp && fm && Math.abs(Lp.v - Lm.v) < 1e-4
        ? ok('The two limits coincide') + ', so there is only one horizontal asymptote, ' + T('y=' + nt(Lp.v, 6)) + '.'
        : fp && fm
          ? ok('There are two different horizontal asymptotes: ') + T('y=' + nt(Lp.v, 6)) + ' toward ' + T('+' + INF) + ' and ' + T('y=' + nt(Lm.v, 6)) + ' toward ' + T('-' + INF) + '.'
          : fp || fm
            ? note('There is a horizontal asymptote only toward ') + T(fp ? '+' + INF : '-' + INF) + ': ' + T('y=' + nt(fp ? Lp.v : Lm.v, 6)) + '.'
            : note('There is no horizontal asymptote: neither limit is finite.'));
      h += destaca([T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)), T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm))].map(item).join(' '), 'limits at infinity');
      h += step(key('Practical tip: ') + 'for quotients of polynomials there is no need to substitute. Just compare the degrees, exactly as with sequences.');
      var v = [fp ? Lp.v : null, fm ? Lm.v : null].filter(function (q) { return q !== null; });
      var lo = v.length ? Math.min.apply(null, v) - 5 : -8, hi = v.length ? Math.max.apply(null, v) + 5 : 8;
      h += plotSVG({ x0: -12, x1: 12, y0: lo, y1: hi, hasym: v, curves: [{ f: f }] });
      return h;
    });
  };

  LX.limpunto = function (root) {
    var out = shell(root, 'Applet · Limit of a function at a point', [
      'The textbook method has two steps. First <b>substitute</b> the point into the function. If you get a number, for elementary functions that is the limit.',
      'If you get “number over zero”, compute the <b>one-sided limits</b> to find the sign on each side. And if you get zero over zero, factorize.',
      'Example from the book: $f(x)=\\dfrac{x+2}{x-2}$ gives $-\\tfrac{1}{3}$ at $x=-1$, but at $x=2$ we must study the one-sided limits.',
      'Try <code>(x+2)/(x-2)</code> at $x=-1$ and at $x=2$, and <code>(x^2-4)/(x-2)</code> at $x=2$.'
    ],
      rowText('f', 'f(x)', '(x+2)/(x-2)') +
      '<div class="ap-row">' + mini('a', 'point a', 2, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = enPunto(f, a), S = lados(f, a), R = f.rac;
      var cc = R && anula(R.Q, a) && anula(R.P, a);
      var borde = S.i.kind === 'dom' || S.d.kind === 'dom', U = S.i.kind === 'dom' ? S.d : S.i;
      entorno(S, a);
      var h = step(key('Limit: ') + TD(LIMT('x', nt(a), texify(src))));
      h += step(key('Step 1. ') + 'Substitute ' + T('x=' + nt(a)) + ': ' +
        (isFinite(fa) ? T('f(' + nt(a) + ')=' + nt(fa, 6))
          : R ? T('\\dfrac{' + (anula(R.P, a) ? '0' : nt(P.polEval(R.P, a), 4)) + '}{0}') + ', ' + bad(cc ? 'zero over zero' : 'a number over zero')
            : bad('the function is not defined at that point')));
      if (isFinite(fa) && (borde ? U.kind === 'fin' && Math.abs(U.v - fa) < 1e-3 : S.iguales && S.i.kind === 'fin' && Math.abs(S.i.v - fa) < 1e-4)) {
        h += step(ok('The limit is simply ') + chip(num(fa, 6)) + ' ' + note('because the function is continuous at that point'));
      } else {
        h += step(key('Step 2. ') + 'We compute the one-sided limits, using values very close to the point.');
        h += tbl(['x', 'f(x)'], [a - 0.1, a - 0.01, a - 0.001, a + 0.001, a + 0.01, a + 0.1].map(function (x) {
          return { cells: [num(x, 5), T(vt(f(x), 8))], mark: Math.abs(x - a) < 0.002 };
        }));
        h += step(key('From the left: ') + chip(txt(S.i)) + ' \u00b7 ' + key('from the right: ') + chip(txt(S.d)));
        h += step(S.iguales
          ? ok('The one-sided limits coincide') + ', so ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(S.d.v, 6))
          : borde
            ? 'The function is only defined on one side, and on that side ' + T(LIMT('x', nt(a) + (S.i.kind === 'dom' ? '^{+}' : '^{-}'), 'f(x)') + '=' + tx(U)) + '.'
            : sinLimite(S));
        if (S.i.kind === 'inf' || S.d.kind === 'inf') {
          var lado = S.i.kind === 'inf' ? -1 : 1, x1 = a + lado * 0.01;
          h += step(key('How to decide the sign by hand: ') + 'substitute a value very close to the point and look at the sign of the numerator and the denominator. With ' +
            T('x=' + nt(x1, 4)) + ' you get ' + T(vt(f(x1), 4)) + ', so ' + (lado < 0 ? 'from the left' : 'from the right') +
            ' the function goes to ' + T((f(x1) < 0 ? '-' : '+') + INF) + '.');
        } else if (cc) {
          h += step(key('To do it by hand: ') + 'since we get zero over zero, factorize numerator and denominator, cancel the factor ' +
            T(xm(a)) + ' and substitute again.');
        }
      }
      var V = borde ? U : (S.iguales ? S.d : null);
      if (V && (V.kind === 'fin' || V.kind === 'inf')) h += destaca(T(LIMT('x', nt(a) + (borde ? (S.i.kind === 'dom' ? '^{+}' : '^{-}') : ''), 'f(x)') + '=' + tx(V)), borde ? 'one-sided limit' : 'value of the limit');
      var hueco = !isFinite(fa) && S.iguales && S.i.kind === 'fin';
      h += plotSVG({
        x0: a - 5, x1: a + 5, y0: -10, y1: 10,
        vasym: S.i.kind === 'inf' || S.d.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: isFinite(fa) ? [{ x: a, y: fa, lbl: 'f(' + num(a) + ') = ' + num(fa, 3) }]
          : hueco ? [{ x: a, y: S.d.v, open: true, lbl: 'hole' }] : []
      });
      return h;
    });
  };

  LX.laterales = function (root) {
    var out = shell(root, 'Applet · One-sided limits', [
      'For the limit to exist at an interior point of the domain it is <b>necessary and sufficient</b> that both one-sided limits exist and agree.',
      'We write $\\lim_{x \\to a^{-}}f(x)$ for the left and $\\lim_{x \\to a^{+}}f(x)$ for the right.',
      'Example from the book: for $f(x)=\\dfrac{3}{x+1}$ the one-sided limits at $x=-1$ are $-\\infty$ and $+\\infty$.',
      'Try <code>3/(x+1)</code> at $x=-1$; <code>abs(x)/x</code> at $x=0$; <code>1/x^2</code> at $x=0$, where they do coincide.'
    ],
      rowText('f', 'f(x)', 'abs(x)/x') +
      '<div class="ap-row">' + mini('a', 'point a', 0, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var S = lados(f, a), Li = S.i, Ld = S.d;
      entorno(S, a);
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' · point ' + T('x=' + nt(a)));
      h += tbl(['x from the left', 'f(x)', 'x from the right', 'f(x)'],
        [0.1, 0.01, 0.001, 0.0001].map(function (d) {
          return {
            cells: [num(a - d, 6), T(vt(f(a - d), 6)), num(a + d, 6), T(vt(f(a + d), 6))],
            mark: d === 0.0001
          };
        }));
      h += step(T(LIMT('x', nt(a) + '^{-}', 'f(x)') + '=' + tx(Li)) + ' ' + chip(txt(Li)));
      h += step(T(LIMT('x', nt(a) + '^{+}', 'f(x)') + '=' + tx(Ld)) + ' ' + chip(txt(Ld)));
      h += step(S.iguales
        ? (Li.kind === 'fin' ? ok('The limit exists') + ' and equals ' + T(nt(Ld.v, 6)) + '.'
          : key('The two one-sided limits are ') + T(nt(Ld.v)) + ': we write ' + T(LIMT('x', nt(a), 'f(x)') + '=' + nt(Ld.v)) +
            ', although it is not a finite limit.')
        : Li.kind === 'dom' || Ld.kind === 'dom'
          ? 'The function is only defined on one side of ' + T(nt(a)) + ': the only meaningful one-sided limit is ' + chip(txt(Li.kind === 'dom' ? Ld : Li)) + '.'
          : sinLimite(S));
      if (S.iguales && (Ld.kind === 'fin' || Ld.kind === 'inf')) h += destaca(T(LIMT('x', nt(a), 'f(x)') + '=' + tx(Ld)), 'both one-sided limits agree');
      if (Li.kind === 'fin' && Ld.kind === 'fin' && !S.iguales) {
        h += step(key('Jump: ') + 'the difference between the two one-sided limits is ' + chip(num(Math.abs(Ld.v - Li.v), 6)) +
          '. ' + note('It is a finite jump discontinuity, which we will see in the continuity section.'));
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -6, y1: 6,
        vasym: Li.kind === 'inf' || Ld.kind === 'inf' ? [a] : [],
        curves: [{ f: f }],
        points: Li.kind === 'fin' && Ld.kind === 'fin' && !S.iguales
          ? [{ x: a, y: Li.v, open: true, color: '#2a76dd', lbl: 'left' },
             { x: a, y: Ld.v, open: true, color: '#e63946', lbl: 'right' }]
          : []
      });
      return h;
    });
  };

  LX.trozos = function (root) {
    var out = shell(root, 'Applet · Piecewise functions', [
      'In a piecewise function you must always ask the same question: does the algebraic expression <b>change</b> at this point?',
      'If it changes, compute both one-sided limits using each branch. If it does not, just substitute (as long as the branch is defined there).',
      'Type the two branches and the breakpoint. Textbook example: <code>x^3-2*x+3</code> if $x\\lt 1$ and <code>3*x-2</code> if $x\\geq1$, where the one-sided limits are $2$ and $1$.',
      'Also try <code>x^3</code> with <code>3*x-2</code> at $x=1$, where they do agree and the function is continuous.'
    ],
      rowText('f1', 'left branch, for x < c', 'x^3-2*x+3') +
      rowText('f2', 'right branch, for x ≥ c', '3*x-2') +
      '<div class="ap-row">' + mini('c', 'breakpoint c', 1, 0.5) +
      mini('q', 'another point to check', 0, 0.5) + '</div>');

    live(root, out, function () {
      var f1 = parse(val(root, 'f1')), f2 = parse(val(root, 'f2'));
      var c = nv(root, 'c'), q = nv(root, 'q');
      var F = function (x) { return x < c ? f1(x) : f2(x); };
      var Li = lados(f1, c).i, Ld = lados(f2, c).d, fc = enPunto(f2, c);
      var h = step(key('Function: ') + TD('f(x)=\\begin{cases}' + texify(val(root, 'f1')) + ' & \\text{if } x\\lt ' + nt(c) +
        '\\\\ ' + texify(val(root, 'f2')) + ' & \\text{if } x\\geq ' + nt(c) + '\\end{cases}'));
      h += step(key('At the breakpoint ') + T('x=' + nt(c)) + ' the expression ' + key('does change') +
        ', so you have to compute both one-sided limits using the branch that corresponds to each side.');
      h += step(T(LIMT('x', nt(c) + '^{-}', 'f(x)') + '=' + tx(Li)) + ' ' + note('using the left branch') +
        ' \u00b7 ' + T(LIMT('x', nt(c) + '^{+}', 'f(x)') + '=' + tx(Ld)) + ' ' + note('using the right branch'));
      var ig = Li.kind === Ld.kind && (Li.kind === 'fin' ? Math.abs(Li.v - Ld.v) < 1e-5 : Li.kind === 'inf' && Li.v === Ld.v);
      h += step(ig
        ? ok('They coincide') + ', so ' + T(LIMT('x', nt(c), 'f(x)') + '=' + nt(Ld.v, 6)) + '.'
        : Li.kind === 'dom' || Ld.kind === 'dom'
          ? 'One of the branches is not defined next to the breakpoint: only the other one-sided limit makes sense.'
          : Li.kind === 'fin' && Ld.kind === 'fin'
            ? bad('They do not coincide') + ', so the limit does not exist at ' + T('x=' + nt(c)) + '. The jump is ' + chip(num(Math.abs(Ld.v - Li.v), 6)) + '.'
            : sinLimite({ i: Li, d: Ld }));
      h += step(key('Value of the function at the breakpoint: ') + T('f(' + nt(c) + ')=' + vt(fc, 6)) +
        ' ' + note('we take the branch that includes the equality'));
      var cont = ig && Li.kind === 'fin' && isFinite(fc) && Math.abs(fc - Ld.v) < 1e-5;
      h += step(cont ? ok('The function is continuous at ') + T('x=' + nt(c)) : bad('The function is not continuous at ') + T('x=' + nt(c)));
      if (Math.abs(q - c) > 1e-9) {
        var fq = enPunto(q < c ? f1 : f2, q);
        h += step(key('At the other point ') + T('x=' + nt(q)) + ' the expression ' + key('does not change') +
          ', so just substitute into the branch ' + (q < c ? 'left' : 'right') + ': ' +
          (isFinite(fq) ? T('f(' + nt(q) + ')=' + nt(fq, 6)) : bad('the function is not defined at x = ' + num(q))) + '.');
      }
      h += tbl(['x', 'f(x)'], [c - 0.1, c - 0.01, c - 0.001, c + 0.001, c + 0.01, c + 0.1].map(function (x) {
        return { cells: [num(x, 5), T(vt(F(x), 6))], mark: Math.abs(x - c) < 0.002 };
      }));
      var ys = [Li, Ld].filter(function (L) { return L.kind === 'fin'; }).map(function (L) { return L.v; });
      var lo = (ys.length ? Math.min.apply(null, ys) : 0) - 4, hi = (ys.length ? Math.max.apply(null, ys) : 0) + 4;
      var pts = [];
      if (Li.kind === 'fin') pts.push({ x: c, y: Li.v, open: !cont, color: '#2a76dd' });
      if (isFinite(fc)) pts.push({ x: c, y: fc, color: '#e63946' });
      h += plotSVG({
        x0: c - 4, x1: c + 4, y0: lo, y1: hi,
        curves: [
          { f: function (x) { return x < c ? f1(x) : NaN; }, color: '#2a76dd' },
          { f: function (x) { return x >= c ? f2(x) : NaN; }, color: '#e63946' }
        ],
        points: pts
      });
      h += step(note('Blue is the left branch and red the right one. A hollow dot means that value is not reached; a filled dot means it is.'));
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
    /* ceros del denominador: asíntota vertical o hueco, según multiplicidades */
    var raices = polRoots(Q1), vas = [], huecos = [];
    raices.forEach(function (c) {
      var e = enPolo(P1, Q1, c);
      if (e.hueco) huecos.push({ x: c, y: e.y, e: e }); else vas.push({ x: c, e: e });
    });
    return { P: P1, Q: Q1, f: f, raices: raices, vas: vas, huecos: huecos, xv: vas.map(function (v) { return v.x; }) };
  }
  function fracRac(R) { return 'f(x)=\\dfrac{' + polTex(R.P) + '}{' + polTex(R.Q) + '}'; }
  function signoInf(s) { return (s > 0 ? '+' : '-') + INF; }
  function puntosHueco(R) {
    return R.huecos.map(function (h) { return { x: h.x, y: h.y, open: true, lbl: 'hole' }; });
  }
  /* posición de r(x)/Q(x) (la diferencia con la asíntota) en cada infinito */
  function posicion(r, Q) {
    var rr = r.slice();
    while (rr.length > 1 && Math.abs(rr[0]) < 1e-12) rr.shift();
    if (rr.length === 1 && Math.abs(rr[0]) < 1e-12) return { mas: 0, menos: 0 };
    var s = Math.sign(polLead(rr) / polLead(Q)), dg = polDeg(rr) - polDeg(Q);
    return { mas: s, menos: s * (Math.abs(dg % 2) === 1 ? -1 : 1) };
  }
  function donde(s) { return s > 0 ? 'above' : s < 0 ? 'below' : 'on the line (they coincide)'; }

  LX.asvertical = function (root) {
    var out = shell(root, 'Applet · Vertical asymptotes', [
      'A function has a vertical asymptote at $x=c$ if one of the one-sided limits at $c$ is $+\\infty$ or $-\\infty$.',
      'For a rational function, look for the <b>roots of the denominator</b>. If they also make the numerator zero, compare how many times the factor appears in each.',
      'Write the coefficients in descending order. Example from the book: $\\dfrac{1-x}{x-2}$ has a vertical asymptote at $x=2$.',
      'Try <code>1,-9</code> over <code>1,0,-1</code>, which has two vertical asymptotes, and <code>1,-1</code> over <code>1,-2,1</code>, where the factor is repeated.'
    ],
      rowText('P', 'numerator', '-1,1') + rowText('Q', 'denominator', '1,-2'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var h = step(key('Function: ') + TD(fracRac(R)));
      h += step(key('Step 1. ') + 'We look for the roots of the denominator: ' +
        (R.raices.length ? R.raices.map(function (r) { return chip(num(r, 4)); }).join('') : bad('has no real roots')));
      if (!R.raices.length) {
        h += step(ok('There are no vertical asymptotes') + ', because the denominator is never zero.');
        h += plotSVG({ x0: -8, x1: 8, y0: -8, y1: 8, curves: [{ f: f }] });
        return h;
      }
      var ejes = [];
      R.raices.forEach(function (c) {
        var e = enPolo(R.P, R.Q, c), ct = nt(c, 4);
        if (!e.hueco) ejes.push(T('x=' + ct));
        var veces = e.mp > 0
          ? 'The numerator also vanishes: the factor ' + T(xm(Math.round(c * 1e4) / 1e4)) + ' appears ' + e.mp + (e.mp === 1 ? ' time' : ' times') +
            ' in the numerator and ' + e.mq + (e.mq === 1 ? ' time' : ' times') + ' in the denominator. '
          : '';
        if (e.hueco) {
          h += step(T('x=' + ct) + ': ' + veces + ok('There is no asymptote but a hole') + ' (removable discontinuity): ' +
            T(LIMT('x', ct, 'f(x)') + '=' + nt(e.y, 4)) + '.');
        } else {
          h += step(T('x=' + ct) + ': ' + veces + key(veces ? 'There is still a vertical asymptote' : 'vertical asymptote') + '. ' +
            T(LIMT('x', ct + '^{-}', 'f(x)') + '=' + signoInf(e.izq)) + ' and ' +
            T(LIMT('x', ct + '^{+}', 'f(x)') + '=' + signoInf(e.der)));
        }
      });
      if (ejes.length) h += destaca(ejes.map(item).join(' '), ejes.length > 1 ? 'vertical asymptotes' : 'vertical asymptote');
      h += step(key('How the sign is decided: ') + 'substitute a value very close to the root and look at the signs of numerator and denominator. Nothing else needs to be computed.');
      h += step(note('A rational function can have as many vertical asymptotes as there are distinct roots of the denominator, and at most one horizontal asymptote. In general, a function can have at most two horizontal ones.'));
      var base = R.xv.concat(R.huecos.map(function (q) { return q.x; }), [0]);
      var lo = Math.min.apply(null, base) - 5, hi = Math.max.apply(null, base) + 5;
      h += plotSVG({ x0: lo, x1: hi, y0: -10, y1: 10, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
      return h;
    });
  };

  LX.ashorizontal = function (root) {
    var out = shell(root, 'Applet · Horizontal asymptotes', [
      'A function has a horizontal asymptote $y=k$ if $\\lim_{x \\to +\\infty}f(x)=k$ or $\\lim_{x \\to -\\infty}f(x)=k$, with $k$ finite.',
      'To know whether the curve lies <b>above or below</b>, study the sign of $f(x)-k$ for very large values, positive and negative.',
      'Textbook example: $\\dfrac{2x^{2}+1}{x^{2}-3x}$ has the asymptote $y=2$, lying above it as $x \\to +\\infty$ and below it as $x \\to -\\infty$.',
      'Enter <code>2,0,1</code> over <code>1,-3,0</code> to reproduce it.'
    ],
      rowText('P', 'numerator', '2,0,1') + rowText('Q', 'denominator', '1,-3,0'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Function: ') + TD(fracRac(R)));
      h += step('Degrees: numerator ' + key(String(m)) + ' and denominator ' + key(String(k)) + '.');
      if (m > k) {
        h += step(bad('There is no horizontal asymptote') + 'because the limit at infinity is infinite. ' +
          note(m === k + 1 ? 'We will have to look for an oblique asymptote.' : 'There\'s a parabolic branch.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
        return h;
      }
      var kk = m === k ? polLead(R.P) / polLead(R.Q) : 0;
      h += destaca(T('y=' + nt(kk, 6)), m === k ? 'horizontal asymptote: ratio of the leading coefficients' : 'horizontal asymptote: the denominator has the higher degree');
      h += tbl(['x', 'f(x)', 'f(x) \u2212 k', 'position'], [1000, -1000].map(function (x) {
        var d = f(x) - kk;
        return {
          cells: [num(x), T(vt(f(x), 8)), T(vt(d, 8)), Math.abs(d) < 1e-12 ? 'they match' : d > 0 ? 'above' : 'below'],
          mark: true
        };
      }));
      /* f − k = (P − kQ)/Q: el signo se lee en los términos principales */
      var r = [], i, n = Math.max(R.P.length, R.Q.length);
      for (i = 0; i < n; i++) {
        r.push((R.P[i - (n - R.P.length)] || 0) - kk * (R.Q[i - (n - R.Q.length)] || 0));
      }
      var pos = posicion(r, R.Q);
      h += step(pos.mas === 0
        ? key('Position: ') + 'the function coincides with the line ' + T('y=' + nt(kk, 6)) + ' on its whole domain.'
        : key('Position of the branches: ') + 'toward ' + T('+' + INF) + ' the curve stays ' + ok(donde(pos.mas)) +
          ' and toward ' + T('-' + INF) + ' gives ' + ok(donde(pos.menos)) + ' of the asymptote.');
      h += step(key('Question from the book: ') + 'Can a function have two different horizontal asymptotes? ' +
        ok('Yes') + ', one toward each infinity (a rational function cannot, because its two limits agree). And three? ' + bad('No') +
        ', because there are only two infinites to tend to.');
      h += plotSVG({
        x0: -12, x1: 12, y0: kk - 8, y1: kk + 8,
        hasym: [kk], vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R)
      });
      return h;
    });
  };

  LX.asoblicua = function (root) {
    var out = shell(root, 'Applet · Oblique asymptotes', [
      'A function has an oblique asymptote $y=mx+n$ if $\\lim_{x \\to \\infty}\\dfrac{f(x)}{x}=m\\neq 0$ and $\\lim_{x \\to \\infty}\\left[f(x)-mx\\right]=n$.',
      'In a rational function it appears exactly when the degree of the numerator is <b>one more</b> than that of the denominator.',
      'Example from the book: $\\dfrac{2x^{2}-1}{x+1}$ has the oblique asymptote $y=2x-2$.',
      'Enter <code>2,0,-1</code> over <code>1,1</code> to reproduce it. Also try <code>3,0,2,0</code> over <code>1,0,-9</code>.'
    ],
      rowText('P', 'numerator', '2,0,-1') + rowText('Q', 'denominator', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Function: ') + TD(fracRac(R)));
      h += step('Degrees: numerator ' + key(String(m)) + ' and denominator ' + key(String(k)) + '.');
      if (m !== k + 1) {
        h += step(bad('There is no oblique asymptote') + '. ' + note(m <= k
          ? 'If the degree of the numerator is less than or equal to that of the denominator, there is a horizontal asymptote, not an oblique one.'
          : 'When the degrees differ by more than one, a parabolic branch appears.'));
        h += plotSVG({ x0: -10, x1: 10, y0: -20, y1: 20, vasym: R.xv, curves: [{ f: f }], points: puntosHueco(R) });
        return h;
      }
      var dv = polDiv(R.P, R.Q), mm = dv.q[0], nn = dv.q.length > 1 ? dv.q[1] : 0;
      var pos = posicion(dv.r, R.Q), recta = polTex([mm, nn]);
      h += step(key('Step 1. ') + T(LIMT('x', INF, '\\dfrac{f(x)}{x}') + '=' + nt(mm, 6)) + ', so ' +
        chip(T('m=' + nt(mm, 6))) + ' ' + note('nonzero, so the asymptote does exist'));
      h += step(key('Step 2. ') + T(LIMT('x', INF, '\\left[f(x)-mx\\right]') + '=' + nt(nn, 6)) + ', so ' +
        chip(T('n=' + nt(nn, 6))));
      h += destaca(T('y=' + recta), 'oblique asymptote: it is the quotient of the polynomial division');
      if (pos.mas === 0) {
        h += step('The division is exact: the function coincides with the line ' + T('y=' + recta) + ' except at the points where the denominator vanishes.');
      } else {
        h += step(key('A very useful alternative: ') + 'by dividing, ' +
          T('f(x)=' + recta + '+\\dfrac{' + polTex(dv.r) + '}{' + polTex(R.Q) + '}') +
          '. The remainder fraction tends to zero, so the function gets closer and closer to the line.');
        h += step(key('Position: ') + 'toward ' + T('+' + INF) + ' the curve stays ' + donde(pos.mas) +
          ' and toward ' + T('-' + INF) + ' gives ' + donde(pos.menos) + '.');
      }
      h += plotSVG({
        x0: -12, x1: 12, y0: -25, y1: 25,
        vasym: R.xv, oasym: [{ m: mm, n: nn }],
        curves: [{ f: f }], points: puntosHueco(R)
      });
      h += step(note('The purple line is the oblique asymptote and the red ones are the vertical asymptotes.'));
      return h;
    });
  };

  LX.ramas = function (root) {
    var out = shell(root, 'Applet · Infinite Branches and Classification', [
      'The graph of a function may have stretches in which it moves away indefinitely: these are the <b>infinite branches</b>.',
      'If an infinite branch approaches a straight line indefinitely, that line is an <b>asymptote</b> and the branch is <b>asymptotic</b>. If it does not approach any line, it is a <b>parabolic branch</b>.',
      'The applet analyzes a rational function and classifies all its asymptotes at once.',
      'Cases to try: <code>1,0</code> over <code>1,-1</code>; <code>2,0,-1</code> over <code>1,1</code>; <code>1,0,0,0</code> over <code>1,1</code>.'
    ],
      rowText('P', 'numerator', '1,0,0,0') + rowText('Q', 'denominator', '1,1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q);
      var h = step(key('Function: ') + TD(fracRac(R)));
      var rows = [];
      rows.push(['Vertical', R.xv.length ? R.xv.map(function (c) { return T('x=' + nt(c, 4)); }).join(' \u00b7 ') : 'none']);
      if (R.huecos.length) rows.push(['Holes (removable)', R.huecos.map(function (q) { return T('\\left(' + nt(q.x, 4) + ';\\ ' + nt(q.y, 4) + '\\right)'); }).join(' \u00b7 ')]);
      var hk = m < k ? 0 : m === k ? polLead(R.P) / polLead(R.Q) : null;
      rows.push(['Horizontal', hk === null ? 'none' : T('y=' + nt(hk, 6))]);
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: dv.q[0], n: dv.q.length > 1 ? dv.q[1] : 0 };
        rows.push(['Oblique', T('y=' + polTex([oas.m, oas.n]))]);
      } else rows.push(['Oblique', 'none']);
      rows.push(['Parabolic branch', m > k + 1 ? 'Yes, because the degree difference is ' + (m - k) : 'no']);
      h += tbl(['Type', 'Result'], rows.map(function (r) { return { cells: r }; }));
      h += step(key('Golden rule: ') + 'a rational function ' + key('cannot') +
        ' have both a horizontal and an oblique asymptote, because they both describe the same behavior at infinity and there can be only one.');
      h += step(note('When the degree difference is two or more, the function grows faster than any straight line: the branch does not approach any line, which is why it is called parabolic.'));
      h += plotSVG({
        x0: -12, x1: 12, y0: -30, y1: 30,
        vasym: R.xv, hasym: hk === null ? [] : [hk], oasym: oas ? [oas] : [],
        curves: [{ f: f }], points: puntosHueco(R), H: 320
      });
      return h;
    });
  };

  /* =================================================================
     4. CONTINUIDAD
     ================================================================= */

  LX.continuidad = function (root) {
    var out = shell(root, 'Applet · The three continuity conditions', [
      'A function is continuous at $x=a$ if <b>all three</b> conditions hold: $f(a)$ exists, $\\lim_{x \\to a}f(x)$ exists (finite), and they are equal.',
      'The applet checks all three separately, so you can see exactly which one fails.',
      'Try <code>x^2</code> at $x=2$, continuous; <code>(x^2-1)/(x-1)</code> at $x=1$, no value; <code>1/x</code> at $x=0$, with an asymptote.',
      'Intuitive idea: a function is continuous on an interval if it can be drawn without lifting the pencil from the paper.'
    ],
      rowText('f', 'f(x)', '(x^2-1)/(x-1)') +
      '<div class="ap-row">' + mini('a', 'point a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), f = parse(src);
      var fa = enPunto(f, a), S = lados(f, a), Li = S.i, Ld = S.d;
      entorno(S, a);
      var borde = Li.kind === 'dom' || Ld.kind === 'dom';
      var U = Li.kind === 'dom' ? Ld : Li;
      var existeF = isFinite(fa);
      var existeL = borde ? U.kind === 'fin' : S.iguales && Li.kind === 'fin';
      var L = existeL ? (borde ? U.v : (Li.v + Ld.v) / 2) : null;
      var coincide = existeF && existeL && Math.abs(fa - L) < 1e-4 * Math.max(1, Math.abs(L));
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' · point ' + T('x=' + nt(a)));
      if (borde) h += step(note('The function is only defined on one side of ' + T('x=' + nt(a)) + ': here the one-sided limit from that side is enough (one-sided continuity).'));
      var porque = Li.kind === 'inf' || Ld.kind === 'inf' ? ', because one of the one-sided limits is infinite'
        : Li.kind === 'osc' || Ld.kind === 'osc' ? ', because the function oscillates' : ', because the one-sided limits do not coincide';
      h += tbl(['Condition', 'Result'], [
        { cells: ['f(a) exists', existeF ? ok('Yes, it equals ' + num(fa, 6)) : bad('No, the function is not defined there')] },
        { cells: ['The limit exists', existeL ? ok('Yes, it equals ' + num(L, 6)) : bad('No' + porque)] },
        { cells: ['They coincide', coincide ? ok('Yes') : bad('No')], mark: true }
      ]);
      h += step(coincide
        ? key('Conclusion: ') + ok('the function is continuous at ') + T('x=' + nt(a))
        : key('Conclusion: ') + bad('the function is discontinuous at ') + T('x=' + nt(a)));
      if (!coincide) {
        var tipo = (Li.kind === 'inf' || Ld.kind === 'inf') ? 'infinite jump'
          : existeL ? 'removable' : (Li.kind === 'osc' || Ld.kind === 'osc') ? 'essential (oscillating)' : 'finite jump';
        h += step(key('Type of discontinuity: ') + chip(tipo) + '. ' +
          (tipo === 'removable' ? note('It is called removable because it would be enough to define (or redefine) ' + T('f(' + nt(a) + ')=' + nt(L, 6)) + ' to fix it.')
            : tipo === 'finite jump' ? note('The jump measures ' + num(Math.abs(Ld.v - Li.v), 6) + ' units.')
            : tipo === 'infinite jump' ? note('There is a vertical asymptote at that point.')
            : note('It does not tend to any value.')));
      }
      h += step(note('The existence of a limit does not guarantee continuity. All three conditions are needed, and the third is the one that links them.'));
      h += plotSVG({
        x0: a - 4, x1: a + 4,
        y0: (existeL ? L : 0) - 6, y1: (existeL ? L : 0) + 6,
        vasym: (Li.kind === 'inf' || Ld.kind === 'inf') ? [a] : [],
        curves: [{ f: f }],
        points: existeL ? [{ x: a, y: L, open: !coincide, lbl: coincide ? 'continuous' : 'hole' }] : []
      });
      return h;
    });
  };

  LX.discontinuidad = function (root) {
    var out = shell(root, 'Applet · Types of discontinuity', [
      'There are three types. <b>Removable</b>: the (finite) limit exists, but it is not equal to $f(a)$ or the function is not defined there.',
      '<b>Finite jump</b>: both one-sided limits exist and are finite, but different. <b>Infinite jump</b>: one of the one-sided limits is infinite, that is, there is a vertical asymptote.',
      'Choose the type and the applet builds an example, draws it and explains why it belongs to that category.',
      'Challenge: for the removable one, say which value should be assigned to fix it. It is the typical exam question.'
    ],
      '<div class="ap-row">' + sel('t', 'type', [['ev', 'removable'], ['sf', 'finite jump'], ['si', 'infinite jump']], 'ev') +
      mini('a', 'point a', 1, 0.5) + '</div>');

    live(root, out, function () {
      var t = val(root, 't'), a = nv(root, 'a');
      var h = '', f, L, pts = [], vas = [];
      var corte = a < 0 ? '\\left(' + nt(a) + '\\right)' : nt(a);
      if (t === 'ev') {
        f = function (x) { return Math.abs(x - a) < 1e-12 ? NaN : (x * x - a * a) / (x - a); };
        L = 2 * a;
        var num2 = a === 0 ? 'x^{2}' : 'x^{2}-' + nt(a * a);
        h += step(key('Example: ') + TD('f(x)=\\dfrac{' + num2 + '}{' + xm(a) + '}'));
        h += step('Substituting gives ' + T('\\dfrac{0}{0}') + '. Factoring, ' +
          T(a === 0 ? '\\dfrac{x\\cdot x}{x}=x' : '\\dfrac{\\left(' + xm(a) + '\\right)\\left(' + xm(-a) + '\\right)}{' + xm(a) + '}=' + xm(-a)) + '.');
        h += step(key('The limit exists') + ' and equals ' + chip(num(L, 4)) + 'but the function ' + bad('is not defined') +
          ' at ' + T('x=' + nt(a)) + '.');
        h += step(key('It is removed ') + 'defining ' + T('f(' + nt(a) + ')=' + nt(L, 4)) +
          '. ' + note('Hence the name: the discontinuity disappears with a single fix.'));
        pts = [{ x: a, y: L, open: true, lbl: 'hole at ' + num(L, 3) }];
      } else if (t === 'sf') {
        f = function (x) { return x < a ? x * x - 1 : -x + 4; };
        var Li = a * a - 1, Ld = -a + 4;
        h += step(key('Example: ') + TD('f(x)=\\begin{cases}x^{2}-1 & \\text{if } x\\lt ' + nt(a) +
          '\\\\ -x+4 & \\text{if } x\\geq ' + nt(a) + '\\end{cases}'));
        h += step(T(LIMT('x', corte + '^{-}', 'f(x)') + '=' + nt(Li, 4)) + ' and ' +
          T(LIMT('x', corte + '^{+}', 'f(x)') + '=' + nt(Ld, 4)));
        if (Math.abs(Ld - Li) < 1e-9) {
          h += step(ok('With this value of a there is no jump') + ': the two one-sided limits agree and the function is continuous. Try another value.');
        } else {
          h += step(key('Both one-sided limits exist and are finite, but ') + bad('different') +
            ', so the limit does not exist. The jump is ' + chip(num(Math.abs(Ld - Li), 4)) + ' units.');
          h += step(note('This type cannot be fixed by changing a single value: the gap is not a point, it is a step.'));
        }
        pts = [{ x: a, y: Li, open: Math.abs(Ld - Li) > 1e-9, color: '#2a76dd' }, { x: a, y: Ld, color: '#e63946' }];
      } else {
        f = function (x) { return 1 / (x - a); };
        h += step(key('Example: ') + TD('f(x)=\\dfrac{1}{' + xm(a) + '}'));
        h += step(T(LIMT('x', corte + '^{-}', 'f(x)') + '=-' + INF) + ' and ' +
          T(LIMT('x', corte + '^{+}', 'f(x)') + '=+' + INF));
        h += step(key('At least one one-sided limit is infinite') + ', so there is a ' + chip('vertical asymptote') +
          ' at ' + T('x=' + nt(a)) + '.');
        h += step(note('Here the function does not jump: it escapes. It is the most violent of the three discontinuities.'));
        vas = [a];
      }
      h += plotSVG({
        x0: a - 4, x1: a + 4, y0: -8, y1: 8,
        vasym: vas, curves: [{ f: f }], points: pts
      });
      h += step(key('Summary for the exam: ') + 'first check whether the one-sided limits are infinite: if so, it is an infinite jump. If they are finite and different, a finite jump. If they are finite and equal but do not match the value, removable.');
      return h;
    });
  };

  /* argumentos de las llamadas a una función: tan(...) */
  function argumentos(src, nombre) {
    var s = window.mxAlias(src).replace(/\s/g, ''), res = [], re = new RegExp(nombre + '\\(', 'g'), m;
    while ((m = re.exec(s))) {
      var d = 1, j = m.index + m[0].length, ini = j;
      for (; j < s.length && d; j++) { if (s[j] === '(') d++; else if (s[j] === ')') d--; }
      res.push(s.slice(ini, j - 1));
    }
    return res;
  }
  /* Evaluación con tolerancia, solo para decidir si un extremo calculado
     numéricamente (p. ej. ±√2) pertenece al dominio: allí un resultado como
     4·10⁻¹⁶ es en realidad un cero. */
  var TOL = 1e-9;
  function cero(v) { return Math.abs(v) < TOL ? 0 : v; }
  var FRONTERA = {
    num: function (v) { return function () { return v; }; },
    x: function () { return function (x) { return x; }; },
    add: function (a, b) { return function (x) { return a(x) + b(x); }; },
    sub: function (a, b) { return function (x) { return a(x) - b(x); }; },
    mul: function (a, b) { return function (x) { return a(x) * b(x); }; },
    div: function (a, b) { return function (x) { var d = cero(b(x)); return d === 0 ? NaN : a(x) / d; }; },
    neg: function (a) { return function (x) { return -a(x); }; },
    pow: function (a, b) {
      return function (x) { var u = cero(a(x)), v = b(x); return u === 0 && v < 0 ? NaN : Math.pow(u, v); };
    },
    fun: function (n, a) {
      var F = {
        sqrt: function (v) { v = cero(v); return v < 0 ? NaN : Math.sqrt(v); },
        cbrt: function (v) { return Math.cbrt(cero(v)); }, abs: Math.abs,
        ln: function (v) { v = cero(v); return v <= 0 ? NaN : Math.log(v); },
        log: function (v) { v = cero(v); return v <= 0 ? NaN : Math.log10(v); },
        exp: Math.exp, sin: Math.sin, cos: Math.cos,
        tan: function (v) { return Math.abs(Math.cos(v)) < TOL ? NaN : Math.tan(v); }
      }[n];
      return function (x) { return F(a(x)); };
    }
  };

  /* «¿Existe f(x)?»: un resultado enorme (desbordamiento) o diminuto sigue siendo un valor. */
  function sat(v) { return v === Infinity ? 1e300 : v === -Infinity ? -1e300 : v; }
  var EXISTE = {
    num: function (v) { return function () { return v; }; },
    x: function () { return function (x) { return x; }; },
    add: function (a, b) { return function (x) { return sat(a(x) + b(x)); }; },
    sub: function (a, b) { return function (x) { return sat(a(x) - b(x)); }; },
    mul: function (a, b) { return function (x) { var u = a(x), v = b(x), r = u * v; return r === 0 && u && v ? 1e-300 : sat(r); }; },
    div: function (a, b) { return function (x) { var d = b(x); return d === 0 ? NaN : sat(a(x) / d); }; },
    neg: function (a) { return function (x) { return -a(x); }; },
    pow: function (a, b) {
      return function (x) {
        var u = a(x), v = b(x), r;
        if (u === 0 && v < 0) return NaN;
        r = Math.pow(u, v);
        return r === 0 && u ? 1e-300 : sat(r);
      };
    },
    fun: function (n, a) {
      var F = {
        sqrt: function (v) { return v < 0 ? NaN : Math.sqrt(v); },
        cbrt: Math.cbrt, abs: Math.abs,
        ln: function (v) { return v <= 0 ? NaN : Math.log(v); },
        log: function (v) { return v <= 0 ? NaN : Math.log10(v); },
        exp: function (v) { var r = Math.exp(v); return r === 0 ? 1e-300 : r; },
        sin: Math.sin, cos: Math.cos, tan: Math.tan
      }[n];
      return function (x) { return sat(F(a(x))); };
    }
  };

  /* Puntos de [a, b] que anulan algún denominador, a cualquier profundidad (p. ej. el de
     exp(1/(x²−2))), o que hacen infinita una tangente: allí f no existe. */
  function excluidos(src, a, b) {
    var lista = [], res = [];
    parse(src, Object.assign({}, EXISTE, {
      div: function (u, v) { lista.push(v); return EXISTE.div(u, v); },
      pow: function (u, v) { if (v(0.5) < 0) lista.push(u); return EXISTE.pow(u, v); }
    }));
    argumentos(src, 'tan').forEach(function (arg) {
      var g = parse(arg, EXISTE);
      lista.push(function (x) { return Math.cos(g(x)); });
    });
    lista.forEach(function (g) {
      window.MX.ceros(g, a, b).forEach(function (c) { if (!res.some(function (o) { return Math.abs(o - c) < 1e-9; })) res.push(c); });
    });
    return res;
  }

  /* Estudio en [-lim, lim] */
  function dominioEn(f, src, lim) {
    var cortes = [], fz = parse(src, FRONTERA), fx = parse(src, EXISTE);
    var huecos = excluidos(src, -lim, lim), puntos = huecos.slice();
    var def = function (x) {
      return !huecos.some(function (h) { return Math.abs(h - x) < 1e-12; }) && isFinite(fx(x));
    };
    var frontera = function (x0, x1) {
      var d0 = def(x0), i, m;
      for (i = 0; i < 60; i++) { m = (x0 + x1) / 2; if (def(m) === d0) x0 = m; else x1 = m; }
      var r = Math.round(m * 1000) / 1000;
      return { x: Math.abs(r - m) < 1e-6 ? r : m, dentro: isFinite(fz(m)) };
    };
    var xs = [], i0;
    for (i0 = -100 * lim; i0 <= 100 * lim; i0++) xs.push(i0 / 100);
    var tramos = [], ini = null, k;
    for (k = 0; k < xs.length; k++) {
      var d = def(xs[k]);
      if (d && ini === null) ini = k === 0 ? { x: -Infinity, dentro: false } : frontera(xs[k - 1], xs[k]);
      if (!d && ini !== null) { cortes.push([ini, frontera(xs[k - 1], xs[k])]); ini = null; }
    }
    if (ini !== null) cortes.push([ini, { x: Infinity, dentro: false }]);
    /* un solo punto sin definir entre dos tramos: es un punto excluido */
    cortes.forEach(function (t) {
      var ult = tramos[tramos.length - 1];
      if (ult && Math.abs(t[0].x - ult[1]) < 1e-5) { puntos.push(ult[1]); ult[1] = t[1].x; ult[3] = t[1].dentro; }
      else tramos.push([t[0].x, t[1].x, t[0].dentro, t[1].dentro]);
    });
    puntos.sort(function (u, v) { return u - v; });
    puntos = puntos.filter(function (v, q) {
      return (!q || v - puntos[q - 1] > 1e-4) && tramos.some(function (t) { return v > t[0] + 1e-5 && v < t[1] - 1e-5; });
    });
    return { puntos: puntos, tramos: tramos, lim: lim };
  }

  /* Dominio de una expresión: puntos y tramos donde no existe. Solo se dice que
     un tramo llega hasta ∞ si la función sigue existiendo más allá de la ventana. */
  function dominio(f, src) {
    if (f.rac) {
      return { puntos: polRoots(f.rac.Q).slice(), tramos: [[-Infinity, Infinity, false, false]] };
    }
    var fx = parse(src, EXISTE);
    var sigue = function (s, desde) {
      for (var k = 1; k <= 400; k++) if (Number.isNaN(fx(s * (desde + 0.4937 * k)))) return false;
      return !excluidos(src, s < 0 ? -desde - 200 : desde, s < 0 ? -desde : desde + 200).length;
    };
    var D = dominioEn(f, src, 10);
    var abreIzq = function () { return D.tramos.length > 0 && D.tramos[0][0] === -Infinity; };
    var abreDer = function () { return D.tramos.length > 0 && D.tramos[D.tramos.length - 1][1] === Infinity; };
    var izq = sigue(-1, 10), der = sigue(1, 10);
    if (!D.tramos.length || !izq || !der) {    /* hay fronteras o puntos excluidos lejos */
      var D2 = dominioEn(f, src, 200);
      if (D2.tramos.length && ((D2.tramos.length <= 6 && D2.puntos.length <= 6) || !D.tramos.length)) {
        D = D2; izq = sigue(-1, 200); der = sigue(1, 200);
      }
    }
    if (abreIzq() && !izq) { D.tramos[0][0] = -D.lim; D.tramos[0][2] = true; D.recortado = true; }
    if (abreDer() && !der) { var u = D.tramos[D.tramos.length - 1]; u[1] = D.lim; u[3] = true; D.recortado = true; }
    return D;
  }
  function dominioTex(D) {
    if (!D.tramos.length) return '\\varnothing';
    var t = D.tramos, u;
    if (t.length === 1 && t[0][0] === -Infinity && t[0][1] === Infinity) u = '\\mathbb{R}';
    else u = t.map(function (q) {
      if (q[1] - q[0] < 1e-9) return '\\left\\{' + nt(q[0], 3) + '\\right\\}';
      return (q[2] ? '\\left[' : '\\left(') + (q[0] === -Infinity ? '-' + INF : nt(q[0], 3)) + ';\\ ' +
        (q[1] === Infinity ? '+' + INF : nt(q[1], 3)) + (q[3] ? '\\right]' : '\\right)');
    }).join('\\cup ');
    if (D.puntos.length) {
      u = (t.length > 1 ? '\\left(' + u + '\\right)' : u) + '-\\left\\{' + D.puntos.map(function (v) { return nt(v, 3); }).join(';\\ ') + '\\right\\}';
    }
    return u;
  }

  var FAMILIA = { pol: 'x^3-2*x+1', rac: '(1-x)/(x-2)', raiz: 'sqrt(x+1)', exp: 'exp(x-1)', log: 'log(x+3)' };

  LX.trozoscont = function (root) {
    var out = shell(root, 'Applet · Continuity of elementary functions', [
      'Each family of functions has its own rule. <b>Polynomial</b> functions are continuous on all of $\\mathbb{R}$. <b>Rational</b> functions fail where the denominator is zero.',
      '<b>Even-index roots</b> do not exist where the radicand is negative. <b>Exponentials</b> are continuous wherever their exponent is.',
      '<b>Logarithms</b> only exist where the argument is positive. Of the basic trigonometric functions, only the tangent has discontinuities.',
      'Choose the family (an example is loaded that you can change) and the applet determines where it is continuous, with the corresponding figure.'
    ],
      '<div class="ap-row">' + sel('t', 'family', [
        ['pol', 'polynomial'], ['rac', 'rational'], ['raiz', 'square root'],
        ['exp', 'exponential'], ['log', 'logarithmic']
      ], 'rac') + '</div>' +
      rowText('f', 'function', '(1-x)/(x-2)'));

    var fam = root.querySelector('[data-role="t"]'), fun = root.querySelector('[data-role="f"]');
    var carga = function () { fun.value = FAMILIA[fam.value]; };
    fam.addEventListener('input', carga);
    fam.addEventListener('change', carga);

    live(root, out, function () {
      var t = val(root, 't'), src = val(root, 'f'), f = parse(src);
      var h = step(key('Function: ') + T('f(x)=' + texify(src)));
      var msg = {
        pol: ['Polynomial functions are continuous on ' + T('\\mathbb{R}') + '.',
              'There is no problem point: sums and products of continuous functions are still continuous.'],
        rac: ['Rational functions are not continuous where the denominator is zero.',
              'Set the denominator equal to zero and solve: those points are outside the domain.'],
        raiz: ['With an even index, the function does not exist where the radicand is negative.',
               'Solve the inequality “radicand greater than or equal to zero”. With an odd index there is no restriction.'],
        exp: ['Exponentials are continuous wherever the exponent is; if it is a polynomial, on all of ' + T('\\mathbb{R}') + '.',
              'A power with a positive base always exists when the exponent exists.'],
        log: ['Logarithms only exist where the argument is positive.',
              'Solve the inequality “argument greater than zero”, with a strict inequality.']
      }[t];
      var s = window.mxAlias(src).replace(/\s/g, '');
      var ok1 = { pol: !/sqrt|cbrt|ln|log|exp|abs|sin|sen|cos|tan|\/\(?[^\d]*x/.test(s), rac: !!(f.rac), raiz: /sqrt/.test(s),
        exp: /exp|e\^|\d\^\(?[^\d]*x/.test(s), log: /ln|log/.test(s) }[t];
      if (!ok1) h += warnStep('The function you typed does not seem to belong to the chosen family: the rule shown is that family’s, but the domain is computed for your function.');
      h += step(key('Family rule: ') + msg[0]);
      h += step(key('How to apply it: ') + msg[1]);
      var D = dominio(f, src);
      h += destaca(T(dominioTex(D)), 'it is continuous on this set' + (f.rac ? '' : ' ' + (D.lim === 200 ? '(studied between −200 and 200)' : '(studied between −10 and 10)')));
      if (D.recortado) h += warnStep('Outside the window the domain is interrupted again (for example, because it repeats periodically): only the intervals that were studied are shown here.');
      if (D.puntos.length) h += step(key('Excluded points: ') + D.puntos.map(function (v) { return chip('x = ' + num(v, 3)); }).join(''));
      h += step(key('Examples from the book: ') + T('\\dfrac{1-x}{x-2}') + ' is continuous on ' +
        T('\\mathbb{R}-\\left\\{2\\right\\}') + '; ' + T('\\sqrt{x+1}') + ' on ' + T('\\left[-1;\\ +' + INF + '\\right)') +
        '; ' + T('\\log(x+3)') + ' on ' + T('\\left(-3;\\ +' + INF + '\\right)') + '.');
      var vas = D.puntos.filter(function (c) { return Math.abs(f(c - 1e-6)) > 1e3 || Math.abs(f(c + 1e-6)) > 1e3; });
      h += plotSVG({ x0: -10, x1: 10, y0: -8, y1: 8, vasym: vas, curves: [{ f: f }] });
      return h;
    });
  };

  LX.bolzano = function (root) {
    var out = shell(root, 'Applet · Bolzano’s theorem', [
      'If $f$ is continuous on a closed interval $[a,b]$ and takes <b>opposite signs</b> at the endpoints, then there is at least one interior point where it equals zero.',
      'This is <b>Bolzano\'s theorem</b>, and its practical value is huge: it lets us locate solutions of equations that we do not know how to solve.',
      'Type the function and the interval. Examples: <code>x^3-x-1</code> on $[1,2]$; <code>x^2-2</code> on $[1,2]$; <code>exp(x)-3</code> on $[0,2]$. Try <code>1/x</code> on $[-1,1]$: can it be applied?',
      'The applet uses the bisection method, which is the proof of the theorem turned into an algorithm.'
    ],
      rowText('f', 'f(x)', 'x^3-x-1') +
      '<div class="ap-row">' + mini('a', 'endpoint a', 1, 0.5) + mini('b', 'endpoint b', 2, 0.5) +
      mini('k', 'bisection steps', 8) + '</div>');

    live(root, out, function () {
      var src = val(root, 'f'), a = nv(root, 'a'), b = nv(root, 'b');
      var kk = window.MX.leeEntero(root.querySelector('[data-role="k"]'), 1, 20), f = parse(src);
      if (!(a < b)) throw new Error('endpoint a must be less than b.');
      var fa = f(a), fb = f(b);
      var h = step(key('Function: ') + T('f(x)=' + texify(src)) + ' on ' + T('\\left[' + nt(a) + ';\\ ' + nt(b) + '\\right]'));
      h += step(T('f(' + nt(a) + ')=' + vt(fa, 6)) + ' and ' + T('f(' + nt(b) + ')=' + vt(fb, 6)));
      /* continuidad en [a, b] */
      var malo = null, i;
      if (f.rac) {
        polRoots(f.rac.Q).forEach(function (r) { if (malo === null && r >= a - 1e-9 && r <= b + 1e-9) malo = r; });
      } else {
        for (i = 0; i <= 2000 && malo === null; i++) { var x = a + (b - a) * i / 2000; if (!isFinite(f(x))) malo = x; }
        if (malo === null) {
          var D = dominio(f, src);
          D.puntos.forEach(function (r) { if (malo === null && r > a && r < b) malo = r; });
        }
      }
      if (malo !== null) {
        h += step(bad('It cannot be applied') + ': the function is not continuous (not even defined) at ' + T('x=' + nt(malo, 4)) +
          ', which belongs to the interval. ' + note('Continuity is an essential hypothesis of the theorem.'));
        /* solo hay asíntota si la función se dispara; un hueco evitable se marca con un punto vacío */
        var polo = Math.abs(f(malo - 1e-6)) > 1e3 || Math.abs(f(malo + 1e-6)) > 1e3;
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0], vasym: polo ? [malo] : [] });
        return h;
      }
      if (fa === 0 || fb === 0) {
        h += step(ok('An endpoint is already a solution') + ': ' + T('f(' + nt(fa === 0 ? a : b) + ')=0') +
          '. The theorem asks for strictly different signs, but here it is not needed.');
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0], points: [{ x: fa === 0 ? a : b, y: 0 }] });
        return h;
      }
      if (!(fa * fb < 0)) {
        h += step(bad('The hypothesis is not satisfied') + ': both values have the same sign, so the theorem ' +
          key('says nothing') + '. ' + note('Careful: that does not mean there is no solution, only that this theorem does not guarantee one.'));
        h += plotSVG({ x0: a - 1, x1: b + 1, y0: -10, y1: 10, curves: [{ f: f }], hasym: [0] });
        return h;
      }
      var lo = a, hi = b, rows = [], exacta = null;
      /* unas siete cifras: la tabla tiene que caber en el móvil */
      var corto = function (v) {
        var cifras = Math.abs(v) >= 1 ? Math.floor(Math.log10(Math.abs(v))) + 1 : 1;
        return num(v, Math.max(1, 7 - cifras));
      };
      var grande = function (y) {
        if (!(Math.abs(y) >= 1e7 && isFinite(y))) return vt(y, 5);
        var p = y.toExponential(3).split('e');
        return String(parseFloat(p[0])).replace('.', '.') + '\\cdot 10^{' + parseInt(p[1], 10) + '}';
      };
      for (i = 1; i <= kk; i++) {
        var m = (lo + hi) / 2, fm = f(m);
        rows.push({ cells: [String(i), corto(lo), corto(hi), corto(m), T(grande(fm))], mark: i === kk || fm === 0 });
        if (fm === 0) { exacta = m; break; }
        if (f(lo) * fm < 0) hi = m; else lo = m;
      }
      var c = exacta !== null ? exacta : (lo + hi) / 2;
      if (Math.abs(f(c)) > 1e3 * Math.max(1, Math.abs(fa), Math.abs(fb))) {
        h += step(bad('Warning') + ': the function is not continuous on the interval (it blows up near ' + T('x=' + nt(c, 4)) + '), so the theorem cannot be applied.');
        return h;
      }
      h += step(ok('The signs are different') + ' and ' + T('f') + ' is continuous on the interval, so there is at least one point ' +
        T('c\\in\\left(' + nt(a) + ';\\ ' + nt(b) + '\\right)') + ' with ' + T('f(c)=0') + '.');
      h += tbl(['Step', 'a', 'b', 'midpoint', 'f at the midpoint'], rows);
      h += exacta !== null
        ? destaca(T('c=' + nt(exacta, 8)), 'exact solution')
        : destaca(T('c\\approx ' + nt(c, 8)), 'approximate solution, with an error less than ' + num((hi - lo) / 2, 8));
      h += step(note('Each step splits the interval in two, so the error is halved. After twenty steps the initial interval has been divided by more than a million.'));
      h += step(key('Two topics come together here: ') + 'the error bound from the real numbers topic and the continuity from this one. Bisection does not give the exact value, it gives a value with ' + key('bounded error') + '.');
      h += plotSVG({
        x0: a - 0.5, x1: b + 0.5, y0: Math.min(fa, fb) - 2, y1: Math.max(fa, fb) + 2,
        hasym: [0], curves: [{ f: f }],
        points: [{ x: c, y: 0, lbl: 'c \u2248 ' + num(c, 5) }]
      });
      return h;
    });
  };

  LX.resumen = function (root) {
    var out = shell(root, 'Applet · Complete study of a rational function', [
      'Synthesis applet: it brings the whole topic together in a single analysis. Domain, limits at infinity, limits at the problem points, asymptotes and continuity.',
      'Write the coefficients of the numerator and denominator in descending order.',
      'Recommended cases: <code>2,0,1</code> over <code>1,-3,0</code>; <code>1,0,-9</code> over <code>1,0,-1</code>; <code>1,0,-4</code> over <code>1,-3,2</code>.',
      'This is exactly the procedure asked for in an exam. Use it to check your work after doing it by hand.'
    ],
      rowText('P', 'numerator', '1,0,-9') + rowText('Q', 'denominator', '1,0,-1'));

    live(root, out, function () {
      var R = racional(root), f = R.f;
      var m = polDeg(R.P), k = polDeg(R.Q), roots = R.raices;
      var h = step(key('Function: ') + TD(fracRac(R)));
      var dom = '\\mathbb{R}' + (roots.length ? '-\\left\\{' + roots.map(function (c) { return nt(c, 4); }).join(';\\ ') + '\\right\\}' : '');
      h += step(key('1. Domain: ') + T(dom));
      var Lp = limitInf(f, 1), Lm = limitInf(f, -1);
      h += step(key('2. Limits at infinity: ') + T(LIMT('x', '+' + INF, 'f(x)') + '=' + tx(Lp)) + ' and ' +
        T(LIMT('x', '-' + INF, 'f(x)') + '=' + tx(Lm)));
      h += step(key('3. Vertical asymptotes: ') + (R.vas.length
        ? R.vas.map(function (v) {
            return chip('x = ' + num(v.x, 4) + ' (' + (v.e.izq < 0 ? '\u2212\u221E' : '+\u221E') + ' | ' + (v.e.der < 0 ? '\u2212\u221E' : '+\u221E') + ')');
          }).join('')
        : ok('none')));
      var hor = m < k ? 0 : (m === k ? polLead(R.P) / polLead(R.Q) : null);
      h += step(key('4. Horizontal asymptote: ') + (hor !== null ? chip(T('y=' + nt(hor, 6))) : ok('none')));
      var oas = null;
      if (m === k + 1) {
        var dv = polDiv(R.P, R.Q);
        oas = { m: dv.q[0], n: dv.q.length > 1 ? dv.q[1] : 0 };
        h += step(key('5. Oblique Asymptote: ') + chip(T('y=' + polTex([oas.m, oas.n]))));
      } else {
        h += step(key('5. Oblique Asymptote: ') + (m > k + 1
          ? note('none, but there is a parabolic branch because the degree difference is ' + (m - k))
          : ok('none')));
      }
      h += step(key('6. Continuity: ') + 'continuous on its whole domain, ' + T(dom) + '.');
      h += step(key('7. Discontinuities: ') +
        R.vas.map(function (v) { return chip('infinite jump at x = ' + num(v.x, 4)); }).join('') +
        R.huecos.map(function (q) { return chip('removable at x = ' + num(q.x, 4) + ' (hole at y = ' + num(q.y, 4) + ')'); }).join('') +
        (!roots.length ? ok('none') : ''));
      h += plotSVG({
        x0: -12, x1: 12, y0: -20, y1: 20, H: 330,
        vasym: R.xv, hasym: hor !== null ? [hor] : [], oasym: oas ? [oas] : [],
        curves: [{ f: f }], points: puntosHueco(R)
      });
      h += step(note('Red, vertical asymptotes. Green, horizontal. Purple, oblique. Always compare the graph with your calculations: if they do not match, one of the two is wrong.'));
      return h;
    });
  };

  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-applet-limx]'), function (node) {
      var k = node.getAttribute('data-applet-limx');
      if (typeof LX[k] === 'function') {
        try { LX[k](node); }
        catch (e) {
          node.classList.add('applet');
          node.innerHTML = P.errBox('the applet “' + k + '” could not start: ' +
            (e && e.message ? e.message : e));
        }
      } else {
        node.classList.add('applet');
        node.innerHTML = P.errBox('there is no applet with the key “' + k +
          'in the expansion module.');
      }
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else setTimeout(boot, 0);

  window.LIMX = { applets: LX };
})();
