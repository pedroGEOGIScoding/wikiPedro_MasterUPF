/* =====================================================================
   der-applets-extra.js — DERIVADA DE UNA FUNCION · 1r Batx Mates CCSS
   MOTOR 2. Apartados 4 a 7: funcion derivada, derivadas elementales,
   producto y cociente, y regla de la cadena.

   UBICACION
     es/master-upf/recursos/1-BatxMatesCCSS/derivadas/assets/der-applets-extra.js

   DEPENDENCIA CRITICA
     Se carga DESPUES de der-applets.js y reutiliza su nucleo mediante
     window.DER.core. No duplica el analizador, ni el derivador simbolico,
     ni el generador de figuras: todo viene de ahi.

   ATRIBUTO DE INSERCION, el mismo del tema
     <div data-applet-der="clave"></div>

   CONVENIO DE COMPOSICION, heredado
     lineT() para rectas, en la forma canonica y=mx+n.
     tex()   para expresiones, conservando el orden de los terminos.
   ===================================================================== */

(function () {
  'use strict';

  if (!window.DER || !window.DER.core) {
    console.warn('[derivatives] der-applets-extra.js cannot find window.DER.core. ' +
      'Check the loading order in assets/_scripts.html: der-applets.js goes first.');
    return;
  }

  var C = window.DER.core;
  var reg = window.DER.reg;

  /* atajos, para no escribir C. delante de todo */
  var T = C.T, TD = C.TD, qt = C.qt, nt = C.nt, num = C.num, par = C.par;
  var coefV = C.coefV, lineT = C.lineT, nz = C.nz;
  var parse = C.parse, D = C.D, simpN = C.simpN, tex = C.tex, ev = C.ev, subst = C.subst;
  var N = C.N, XV = C.XV, add = C.add, mul = C.mul, dv = C.dv, pw = C.pw, fnode = C.fnode;
  var readF = C.readF, fnOf = C.fnOf, dnum = C.dnum;
  var plot = C.plot, tbl = C.tbl;
  var shell = C.shell, live = C.live, readS = C.readS, readN = C.readN;
  var rowText = C.rowText, mini = C.mini, sel = C.sel, row = C.row, rng = C.rng;
  var step = C.step, warnStep = C.warnStep, errBox = C.errBox;
  var key = C.key, ok = C.ok, bad = C.bad, note = C.note, chip = C.chip;
  var SINTAXIS = C.SINTAXIS;

  /* Sustituye la variable por (x+h) SOLO para mostrarlo. El nucleo maneja
     una sola variable, y en la salida LaTeX la unica letra x que aparece
     es la variable, de modo que el reemplazo textual es seguro. */
  function conMasH(txt) {
    return String(txt).replace(/x/g, '\\left(x+h\\right)');
  }

  /* Compara la derivada que escribe el alumno con la verdadera, en varios
     puntos. Devuelve {bien, detalle}. Mucho mas robusto que comparar textos. */
  function comparaEn(astAlumno, dfReal, puntos) {
    var fA = fnOf(astAlumno), i, x, va, vr, filas = [], fallos = 0;
    for (i = 0; i < puntos.length; i++) {
      x = puntos[i];
      va = fA(x); vr = dfReal(x);
      if (!isFinite(va) || !isFinite(vr)) continue;
      var difiere = Math.abs(va - vr) > 1e-6 * (1 + Math.abs(vr));
      if (difiere) fallos++;
      filas.push([T('x=' + nt(x)), T(nt(va, 6)), T(nt(vr, 6)),
        difiere ? bad('no') : ok('yes')]);
    }
    return { bien: fallos === 0 && filas.length > 0, filas: filas, fallos: fallos };
  }

  /* ===================================================================
     APARTADO 4 · FUNCION DERIVADA
     =================================================================== */

  /* ---------- Applet · De la derivada en un punto a la funcion derivada ---------- */

  reg('funcionderivada', function (node) {
    var out = shell(node, 'Applet · From one point to all points', [
      'Write a function and the applet calculates its ' + key('derivative function') +
      'Not just the value at one point. Then evaluate ' + T("f'") + ' at various points of attack.',
      'Start with <code>2x^2</code>: come out ' + T("f'(x)=4x") + ', and therefore ' + T("f'(1)=4") +
      ' and ' + T("f'(-4)=-16") + ' without ever taking limits again.',
      'Test <code>1-3x^2</code>: exit ' + T("f'(x)=-6x") + '. This is Example 4 of the book.',
      'Try <code>sqrt(x)</code> and look at the domain: the function exists in ' + T('x=0') +
      ' its derivative is not. The domain of ' + T("f'") + ' it may be smaller than the ' + T('f') + '.',
      'Change the table step to explore the area you are interested in.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', '2x^2') +
      row(mini('a', 'from x =', -3, 0.5) + mini('p', 'paso', 1, 0.5) + mini('n', 'how many', 7, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', '2x^2');
      var a = readN(node, 'a', -3), p = readN(node, 'p', 1);
      var n = Math.max(2, Math.min(20, Math.round(readN(node, 'n', 7))));
      if (Math.abs(p) < 1e-9) return errBox('the step cannot be zero.');

      var h = step('Function: ' + TD('f(x)=' + F.tx));
      if (!F.dtx) return h + warnStep('I cannot derive this expression with rules: ' + (F.derr || ''));
      h += step(key('Derived function: ') + TD("f'(x)=" + F.dtx));
      h += step(note('The derivative retains the order of the terms of ') + T('f') +
        note(': each summation above has its derivative in the same position.'));

      var filas = [], i, x, fx, dx;
      for (i = 0; i < n; i++) {
        x = a + i * p;
        fx = F.f(x); dx = F.df(x);
        filas.push([T('x=' + nt(x)),
          isFinite(fx) ? T(nt(fx, 5)) : bad('does not exist'),
          isFinite(dx) ? key(T(nt(dx, 5))) : bad('does not exist'),
          !isFinite(dx) ? '\u2014' : (dx > 1e-9 ? ok('increases') : (dx < -1e-9 ? bad('decreases') : chip('horizontal tangent')))]);
      }
      h += tbl([T('Period'), T('f(x)'), T("f'(x)"), 'Behaviour'], filas);

      var huecos = filas.filter(function (r) { return r[2].indexOf('does not exist') >= 0; }).length;
      if (huecos) {
        h += warnStep('There are ' + huecos + ' point(s) where ' + T("f'") + ' does not exist. ' +
          'Remember: ' + key('the domain of the derivative may be more restrictive') +
          ' than that of the function. In ' + T('\\sqrt{x}') + ' the function supports ' + T('x=0') +
          ' the derivative requires ' + T('x>0') + '.');
      }

      var lo = a, hi = a + (n - 1) * p, sp = Math.abs(hi - lo) || 2;
      h += plot({
        h: 250, xmin: Math.min(lo, hi) - sp * 0.1, xmax: Math.max(lo, hi) + sp * 0.1,
        curves: [{ f: F.f, color: '#2563eb' }],
        caption: 'The function ' + T('f') + 'In blue.'
      });
      h += plot({
        h: 250, xmin: Math.min(lo, hi) - sp * 0.1, xmax: Math.max(lo, hi) + sp * 0.1,
        curves: [{ f: F.df, color: '#059669' }],
        caption: 'Its derivative function ' + T("f'") + 'In green. Every height here is a slope from above.'
      });
      return h;
    });
  });

  /* ---------- Applet · La definicion con x generica ---------- */

  reg('defgeneral', function (node) {
    var out = shell(node, 'Applet · The definition with ' + T('x') + ' generic', [
      'This applet mounts the definition outline without fixing the point. Instead of ' +
      T('a') + ' leave the ' + T('x') + ' free, which is what produces a ' + key('formula') +
      ' instead of a number.',
      'Start with <code>x^2</code>: you will see ' + T('f(x+h)=\\left(x+h\\right)^{2}') +
      ' and the result ' + T("f'(x)=2x") + '.',
      'Proof <code>2x^3</code>, which is example 6 of the book: ' + T("f'(x)=6x^{2}") + '.',
      'Test <code>sqrt(x)</code>: here you have to multiply by the conjugate, and ' +
      T("f'(x)=\\dfrac{1}{2\\sqrt{x}}") + '.',
      'The check table uses a ' + T('h') + ' very small at several points, ' +
      'so you can see that the formula works on everyone at once and not just one.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2')
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2');
      var h = step(key('Step 1. ') + 'The function: ' + TD('f(x)=' + F.tx));
      h += step(key('Step 2. ') + 'Substitute ' + T('x') + ' by ' + T('x+h') + ' throughout the expression: ' +
        TD('f(x+h)=' + conMasH(F.tx)));
      h += step(key('Step 3. ') + 'We divide and divide between ' + T('h') + ': ' +
        TD('\\dfrac{f(x+h)-f(x)}{h}=\\dfrac{' + conMasH(F.tx) + '-\\left(' + F.tx + '\\right)}{h}'));
      h += step(key('Step 4. ') + 'Simplify until it disappears ' + T('h') +
        ' the denominator and we do ' + T('h\\to 0') + '.');

      if (!F.dtx) return h + warnStep('I cannot complete step 4 with rules for this expression: ' + (F.derr || ''));
      h += step(key('Outcome: ') + TD("f'(x)=" + F.dtx));

      var pts = [-2, -1, -0.5, 0.5, 1, 2, 3], filas = [], i, x, apr, exa;
      for (i = 0; i < pts.length; i++) {
        x = pts[i];
        apr = (F.f(x + 1e-6) - F.f(x - 1e-6)) / 2e-6;
        exa = F.df(x);
        if (!isFinite(apr) || !isFinite(exa)) {
          filas.push([T('x=' + nt(x)), bad('outside the Domain'), bad('\u2014'), '\u2014']);
          continue;
        }
        filas.push([T('x=' + nt(x)), T(nt(apr, 6)), key(T(nt(exa, 6))),
          Math.abs(apr - exa) < 1e-4 * (1 + Math.abs(exa)) ? ok('coincide') : bad('difiere')]);
      }
      h += step('Check the formula at several points at once:');
      h += tbl([T('Period'), 'Ratio with ' + T('h=10^{-6}'), T("f'(x)") + ' with the formula', ''], filas);
      h += step(note('One formula applies to all points. That\'s what saves the derivative function: ') +
        'never again should we take limits for this function.');
      return h;
    });
  });

  /* ---------- Applet · Derivadas sucesivas ---------- */

  reg('sucesivas', function (node) {
    var out = shell(node, 'Applet · Successive derivatives', [
      'It drifts again and again. The second derivative measures how the slope changes; the third, how that variation changes.',
      'Start with <code>x^3</code>: come out ' + T('3x^{2}') + ', ' + T('6x') + ', ' + T('6') +
      ' and then ' + T('0') + '. A polynomial of degree ' + T('n') + ' cancels when deriving ' + T('n+1') + ' times.',
      '<code>x^4</code>, <code>sqrt(x)</code> and <code>1/x</code>: in the latter two derivatives ' +
      'they never end, they just change exponents.',
      'Test <code>exp(x)</code>: it is the only function that stays the same when deriving, ' +
      'this is why it is so important in financial mathematics.',
      'Test <code>sin(x)</code>: the derivatives are repeated with period four.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^3') +
      row(mini('a', 'evaluate at x =', 2, 0.5) + mini('k', 'how many derivatives', 4, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^3');
      var a = readN(node, 'a', 2);
      var k = Math.max(1, Math.min(6, Math.round(readN(node, 'k', 4))));

      var h = step('Starting function: ' + TD('f(x)=' + F.tx));
      var cur = F.ast, filas = [], i, nombres = ["f'", "f''", "f'''", "f^{(4)}", "f^{(5)}", "f^{(6)}"];
      var nula = 0;
      for (i = 0; i < k; i++) {
        try { cur = simpN(D(cur)); } catch (e) {
          filas.push([T(nombres[i] + '(x)'), bad('not derivable: ' + e.message), '\u2014']);
          break;
        }
        var txi = tex(cur), vi = ev(cur, a);
        if (Math.abs(vi) < 1e-12 && txi === '0' && !nula) nula = i + 1;
        filas.push([T(nombres[i] + '(x)'), TD(txi).replace(/\$\$/g, '$'),
          isFinite(vi) ? T(nt(vi, 5)) : bad('does not exist')]);
      }
      h += tbl(['Derivative', 'Expression', 'Value at ' + T('x=' + qt(a))], filas);

      if (nula) {
        h += step(ok('The order derivative ' + nula + ' it is identically zero.') +
          ' That identifies a degree polynomial ' + (nula - 1) + ': each derivative lowers the degree by one unit, ' +
          'and when you get to the constant, the next one cancels out.');
      } else {
        h += step(note('Derivatives are not exhausted. ') +
          'In negative or fractional powers, and in exponentials, logarithms, and trigonometric functions, ' +
          'it can be derived indefinitely.');
      }

      h += step(key('What is the second derivative for? ') +
        'Si ' + T("f'") + ' tells if the function goes up or down, ' + T("f''") +
        ' it tells if that climb is accelerating or slowing down. In the next issue will be the tool ' +
        'to distinguish maximums from minimums and to talk about concavity.');

      var sp = Math.max(2, Math.abs(a) * 1.5);
      var d1 = null, d2 = null;
      try { d1 = simpN(D(F.ast)); d2 = simpN(D(d1)); } catch (e) { }
      var curvas = [{ f: F.f, color: '#2563eb' }];
      if (d1) curvas.push({ f: fnOf(d1), color: '#059669' });
      if (d2) curvas.push({ f: fnOf(d2), color: '#b45309', dash: '5 4' });
      h += plot({
        xmin: a - sp, xmax: a + sp, curves: curvas,
        caption: 'Blue ' + T('f') + ', green ' + T("f'") + ', dashed orange ' + T("f''") + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Suma y producto por un numero ---------- */

  reg('reglassuma', function (node) {
    var out = shell(node, 'Applet · Addition of functions and product by a number', [
      'The first two rules, and the easiest: the derivative of a sum is the sum of the derivatives, ' +
      'and a constant that multiplies remains as it is.',
      'Start with ' + T('k_{1}=1') + ', <code>x^2</code>, ' + T('k_{2}=1') + ', <code>x</code>: ' +
      'is example 5 of the book and comes out ' + T("h'(x)=2x+1") + '.',
      'Test ' + T('k_{1}=2') + ' with <code>x^3</code> and ' + T('k_{2}=0') + ': sale ' + T('6x^{2}') + '.',
      'Test ' + T('k_{1}=3') + ' with <code>x^4</code> and ' + T('k_{2}=-5') + ' with <code>x^2</code>, ' +
      'and check that you can derive each piece separately.',
      'Important question: does the same work with a product? I mean, is it ' +
      T("(f\\cdot g)'=f'\\cdot g'") + '? We shall see in paragraph 6, and the answer is no.'
    ].concat(SINTAXIS),
      row(mini('k1', 'k\u2081', 1, 1)) + rowText('f1', 'first Function', 'x^2') +
      row(mini('k2', 'k\u2082', 1, 1)) + rowText('f2', 'second function', 'x') +
      row(mini('a', 'evaluate at x =', 2, 0.5))
    );

    live(node, out, function () {
      var k1 = readN(node, 'k1', 1), k2 = readN(node, 'k2', 1), a = readN(node, 'a', 2);
      var A = readF(node, 'f1', 'x^2'), B = readF(node, 'f2', 'x');
      if (!A.dast || !B.dast) return errBox('either function cannot be derived by rules.');

      var H = simpN(add(mul(N(k1), A.ast), mul(N(k2), B.ast)));
      var DH = simpN(D(H));
      var hf = fnOf(H), dhf = fnOf(DH);

      var h = step('Function composed by sum: ' + TD('h(x)=' + tex(H)));
      h += step(key('Step 1. ') + 'We derive each summing separately: ' +
        TD("\\left(" + A.tx + "\\right)'=" + A.dtx) +
        TD("\\left(" + B.tx + "\\right)'=" + B.dtx));
      h += step(key('Step 2. ') + 'The numbers that multiply are preserved: ' +
        TD("h'(x)=" + par(k1) + '\\cdot\\left(' + A.dtx + '\\right)' +
        (k2 < 0 ? '' : '+') + par(k2) + '\\cdot\\left(' + B.dtx + '\\right)'));
      h += step(key('Simplified result: ') + TD("h'(x)=" + tex(DH)));
      h += step('Values in ' + T('x=' + qt(a)) + ': ' + T('h(' + par(a) + ')=' + nt(hf(a), 5)) +
        ' and ' + T("h'(" + par(a) + ')=' + nt(dhf(a), 5)) + '.');

      h += step(note('The two rules in symbols: ') +
        TD("\\left[f(x)+g(x)\\right]'=f'(x)+g'(x)\\qquad\\left[k\\cdot f(x)\\right]'=k\\cdot f'(x)"));
      h += step(note('From the second is deduced that of the subtraction, because to subtract is to add multiplied by ') +
        T('-1') + note('.'));
      return h;
    });
  });

  /* ===================================================================
     APARTADO 5 · DERIVADAS DE FUNCIONES ELEMENTALES
     =================================================================== */

  var TABLA = [
    { n: 'Constant', f: 'k', d: '0', ej: 'f(x)=-2\\ \\Rightarrow\\ f\'(x)=0', pr: 'The graph is horizontal: its slope is zero at all points.' },
    { n: 'Identity', f: 'x', d: '1', ej: 'f(x)=x\\ \\Rightarrow\\ f\'(x)=1', pr: 'The line ' + T('y=x') + ' has slope 1 at every point.' },
    { n: 'Power', f: 'x^{n}', d: 'n\\,x^{n-1}', ej: 'f(x)=x^{5}\\ \\Rightarrow\\ f\'(x)=5x^{4}', pr: 'The exponent comes down as a factor and decreases by one. Valid for integer, negative or fractional ' + T('n') + '.' },
    { n: 'Square root', f: '\\sqrt{x}', d: '\\dfrac{1}{2\\sqrt{x}}', ej: 'f(9)\'=\\dfrac{1}{6}', pr: 'This is the case ' + T('n=\\tfrac{1}{2}') + ' of the power rule. Careful: it requires ' + T('x>0') + '.' },
    { n: 'Reciprocal', f: '\\dfrac{1}{x}', d: '-\\dfrac{1}{x^{2}}', ej: 'f(2)\'=-\\dfrac{1}{4}', pr: 'This is the case ' + T('n=-1') + '. Always negative: the function decreases in each branch.' },
    { n: 'Exponential, base a', f: 'a^{x}', d: 'a^{x}\\ln a', ej: 'f(x)=5^{x}\\ \\Rightarrow\\ f\'(x)=5^{x}\\ln 5', pr: 'A ' + T('\\ln a') + ' appears, which many students forget.' },
    { n: 'Natural exponential', f: 'e^{x}', d: 'e^{x}', ej: 'f\'(0)=1', pr: 'The only one that doesn’t change when differentiated, because ' + '\\ln e=1' + '.' },
    { n: 'Logarithm, base a', f: '\\log_{a}x', d: '\\dfrac{1}{x\\ln a}', ej: 'f(x)=\\log_{8}x\\ \\Rightarrow\\ f\'(x)=\\dfrac{1}{x\\ln 8}', pr: 'The ' + T('\\ln a') + ' is in the denominator, not multiplying.' },
    { n: 'Natural logarithm', f: '\\ln x', d: '\\dfrac{1}{x}', ej: 'f\'(1)=1', pr: 'Case ' + T('a=e') + '. The simplest derivative of all logarithms.' },
    { n: 'Sine', f: '\\sin x', d: '\\cos x', ej: 'f\'(0)=1', pr: 'Differentiating shifts the graph by a quarter of a period.' },
    { n: 'Cosine', f: '\\cos x', d: '-\\sin x', ej: 'f\'(0)=0', pr: 'Here the minus sign appears. It is the most common mistake with trigonometric functions.' },
    { n: 'Tangent', f: '\\tan x', d: '\\dfrac{1}{\\cos^{2}x}=1+\\tan^{2}x', ej: 'f\'(0)=1', pr: 'The two ways are equivalent; use the one that suits you.' },
    { n: 'Arc sine', f: '\\arcsin x', d: '\\dfrac{1}{\\sqrt{1-x^{2}}}', ej: 'f\'(0)=1', pr: 'Only defined for ' + T('-1\\lt x\\lt 1') + '.' },
    { n: 'Arc cosine', f: '\\arccos x', d: '-\\dfrac{1}{\\sqrt{1-x^{2}}}', ej: 'f\'(0)=-1', pr: 'The opposite of the previous one.' },
    { n: 'Arc tangent', f: '\\arctan x', d: '\\dfrac{1}{1+x^{2}}', ej: 'f\'(0)=1', pr: 'Defined on all of ' + '\\mathbb{R}' + ', and always positive.' }
  ];

  /* ---------- Applet · Tabla de derivadas elementales ---------- */

  reg('tabla', function (node) {
    var opciones = TABLA.map(function (r, i) { return [String(i), r.n]; });
    var out = shell(node, 'Applet · Table of elementary derivatives', [
      'The complete table, always visible. Choose a family in the drop-down and its explanation and numerical check appear below.',
      'There is no shortcut: you have to know these fifteen rules. But there is order, ' +
      'because the root and the reciprocal are particular cases of the power rule.',
      'The chosen row is highlighted. Change the checkpoint to see ' +
      'where each rule fails because of the domain.',
      'Start with the ' + key('Power') + ': it is the most used one, and two others come from it.'
    ],
      row(sel('k', 'family', opciones, '2') + mini('x', 'check at x =', 2, 0.5))
    );

    live(node, out, function () {
      var k = Math.max(0, Math.min(TABLA.length - 1, Math.round(readN(node, 'k', 2))));
      var x = readN(node, 'x', 2);

      var filas = TABLA.map(function (r, i) {
        return { mark: i === k, c: [r.n, T(r.f), T(r.d)] };
      });
      var h = tbl(['Family', T('f(x)'), T("f'(x)")], filas);

      var R = TABLA[k];
      h += step(key('Chosen family: ') + R.n + '. ' + TD('f(x)=' + R.f + '\\qquad f\'(x)=' + R.d));
      h += step(note(R.pr));
      h += step('Example: ' + TD(R.ej));

      /* comprobacion numerica cuando la familia se puede escribir en el parser */
      var src = { 0: '5', 1: 'x', 2: 'x^5', 3: 'sqrt(x)', 4: '1/x', 5: '5^x', 6: 'exp(x)',
        7: 'log(x)', 8: 'ln(x)', 9: 'sin(x)', 10: 'cos(x)', 11: 'tan(x)',
        12: 'asin(x)', 13: 'acos(x)', 14: 'atan(x)' }[k];
      if (src) {
        try {
          var A = simpN(parse(src)), DA = simpN(D(A));
          var exa = ev(DA, x), apr = (ev(A, x + 1e-6) - ev(A, x - 1e-6)) / 2e-6;
          if (!isFinite(exa) || !isFinite(apr)) {
            h += warnStep('En ' + T('x=' + qt(x)) + ' this function or its derivative is not defined. ' +
              'Change the checkpoint: not every family accepts every value.');
          } else {
            h += step('Check with <code>' + src + '</code> at ' + T('x=' + qt(x)) + ': ' +
              'the rule gives ' + key(T(nt(exa, 6))) + ' and the numerical calculation ' + T(nt(apr, 6)) + '. ' +
              (Math.abs(exa - apr) < 1e-4 * (1 + Math.abs(exa)) ? ok('They match.') : bad('They don\'t match.')));
            h += plot({
              h: 240, xmin: x - 3, xmax: x + 3,
              curves: [{ f: fnOf(A), color: '#2563eb' }, { f: fnOf(DA), color: '#059669' }],
              pts: [{ x: x, y: ev(A, x), color: '#dc2626' }],
              caption: 'The function in blue, its derivative in green, the checked value as a red dot.'
            });
          }
        } catch (e) {
          h += warnStep('Parser does not support this family directly: ' + e.message);
        }
      }
      return h;
    });
  });

  /* ---------- Applet · Regla de la potencia ---------- */

  reg('potencial', function (node) {
    var out = shell(node, 'Applet · Power rule', [
      'The Rule ' + T("\\left(x^{n}\\right)'=n\\,x^{n-1}") + ' this applies to any exponent: ' +
      'whole, negative or fractional. This applet demonstrates this on a case by case basis.',
      'Pon ' + T('n=2') + ': sale ' + T('2x') + '. Pon ' + T('n=5') + ': sale ' + T('5x^{4}') + '.',
      'Pon ' + T('n=-2') + ', which is ' + T('\\dfrac{1}{x^{2}}') + ': sale ' + T('-2x^{-3}=-\\dfrac{2}{x^{3}}') +
      '. That\'s example 8b of the book.',
      'Pon ' + T('n=0{,}5') + ', which is ' + T('\\sqrt{x}') + ': sale ' + T('\\dfrac{1}{2\\sqrt{x}}') + '.',
      'Pon ' + T('n=0') + ': the function is the constant ' + T('1') + ' and the derivative, zero. ' +
      'The rule predicts it alone.',
      'The test trick is always the same: ' + key('rewrite Function as Power') +
      ' before deriving. Neither roots nor fractions need a rule of their own.'
    ],
      row(mini('n', 'exponente n', 2, 0.5) + mini('x', 'evaluate at x =', 3, 0.5))
    );

    live(node, out, function () {
      var n = readN(node, 'n', 2), x = readN(node, 'x', 3);
      var f = function (t) { return Math.pow(t, n); };
      var df = function (t) { return n * Math.pow(t, n - 1); };

      var h = step('Function: ' + TD('f(x)=x^{' + qt(n) + '}'));
      var reesc = '';
      if (n === 0.5) reesc = 'x^{1/2}=\\sqrt{x}';
      else if (n === -1) reesc = 'x^{-1}=\\dfrac{1}{x}';
      else if (n < 0 && Number.isInteger(n)) reesc = 'x^{' + qt(n) + '}=\\dfrac{1}{x^{' + qt(-n) + '}}';
      else if (n === 1 / 3) reesc = 'x^{1/3}=\\sqrt[3]{x}';
      if (reesc) h += step(note('Written in another way: ') + T(reesc));

      h += step(key('We apply the rule. ') + 'The exponent goes down to multiply and is reduced by one unit: ' +
        TD("f'(x)=" + qt(n) + 'x^{' + qt(n) + '-1}=' + (nz(n) === 0 ? '0' : coefV(n, 'x^{' + qt(n - 1) + '}'))));

      var fx = f(x), dx = df(x);
      h += step('En ' + T('x=' + qt(x)) + ': ' + T('f(' + par(x) + ')=' + nt(fx, 6)) + ' and ' +
        T("f'(" + par(x) + ')=' + nt(dx, 6)) + '.');

      if (!isFinite(fx) || !isFinite(dx)) {
        h += warnStep('En ' + T('x=' + qt(x)) + ' there is no value. With negative exponent the function ' +
          'does not support ' + T('x=0') + '; with even denominator fractional exponent, does not support ' + T('x<0') + '.');
      }

      var filas = [-2, -1, -0.5, 0.5, 1, 2, 3, 4].map(function (m) {
        return { mark: Math.abs(m - n) < 1e-9,
          c: [T('x^{' + qt(m) + '}'), T(m === 0 ? '0' : coefV(m, 'x^{' + qt(m - 1) + '}')),
            T(nt(m * Math.pow(x, m - 1), 5))] };
      });
      h += step('The same rule for several exponents, evaluated in ' + T('x=' + qt(x)) + ':');
      h += tbl([T('f(x)'), T("f'(x)"), T("f'(" + qt(x) + ')')], filas);

      var lo = n < 0 || n % 1 !== 0 ? 0.2 : -3;
      h += plot({
        xmin: lo, xmax: Math.max(4, x + 1),
        curves: [{ f: f, color: '#2563eb' }, { f: df, color: '#059669' }],
        pts: [{ x: x, y: fx, color: '#dc2626' }],
        caption: 'Blue ' + T('x^{' + qt(n) + '}') + ', green its derivative.'
      });
      return h;
    });
  });

  /* ---------- Applet · Exponenciales y logaritmos ---------- */

  reg('exponlog', function (node) {
    var out = shell(node, 'Applet · Exponentials and logarithms', [
      'The two rules that are most forgotten, because they carry a ' + T('\\ln a') +
      ' which does not appear anywhere else.',
      TD("\\left(a^{x}\\right)'=a^{x}\\ln a\\qquad\\left(\\log_{a}x\\right)'=\\dfrac{1}{x\\ln a}"),
      'Pon ' + T('a=5') + ': the derivative of ' + T('5^{x}') + ' is ' + T('5^{x}\\ln 5') + '.',
      'Pon ' + T('a=8') + ' and look at the logarithm row: it comes out ' + T('\\dfrac{1}{x\\ln 8}') + '.',
      'Pon ' + T('a=2{,}71828') + 'Practically the number ' + T('e') + ': the ' + T('\\ln a') +
      ' worth almost ' + T('1') + ' the two rules are simplified. That is all the magic of ' + T('e') + '.',
      'Look where he\'s going ' + T('\\ln a') + ': ' + key('multiplicando') + ' in the exponential, ' +
      key('dividiendo') + ' in the logarithm.'
    ],
      row(mini('a', 'base a', 5, 0.5) + mini('x', 'evaluate at x =', 2, 0.5))
    );

    live(node, out, function () {
      var a = readN(node, 'a', 5), x = readN(node, 'x', 2);
      if (a <= 0) return errBox('the basis of an exponential or logarithm must be positive.');
      if (Math.abs(a - 1) < 1e-9) return errBox('the base cannot be 1: the logarithm would not exist and the exponential would be constant.');

      var lna = Math.log(a);
      var h = step('Chosen base: ' + T('a=' + nt(a)) + 'with ' + T('\\ln a=' + nt(lna, 6)) + '.');

      h += step(key('Exponential. ') + TD("f(x)=" + nt(a) + "^{x}\\ \\Rightarrow\\ f'(x)=" +
        nt(a) + "^{x}\\cdot\\ln " + nt(a)));
      h += step('En ' + T('x=' + qt(x)) + ': ' + T(nt(a) + '^{' + qt(x) + '}=' + nt(Math.pow(a, x), 5)) +
        ' and the derivative is ' + key(T(nt(Math.pow(a, x) * lna, 5))) + '.');

      h += step(key('Logarithmic. ') + TD("g(x)=\\log_{" + nt(a) + "}x\\ \\Rightarrow\\ g'(x)=" +
        "\\dfrac{1}{x\\ln " + nt(a) + "}"));
      if (x > 0) {
        h += step('En ' + T('x=' + qt(x)) + ': the derivative is ' + key(T(nt(1 / (x * lna), 6))) + '.');
      } else {
        h += warnStep('The logarithm exists only for ' + T('x>0') + '. Change the evaluation point.');
      }

      if (Math.abs(lna - 1) < 0.01) {
        h += step(ok('With this base, ') + T('\\ln a\\approx 1') + ok('The two formulas are clean: ') +
          T("\\left(e^{x}\\right)'=e^{x}") + ' and ' + T("\\left(\\ln x\\right)'=\\dfrac{1}{x}") +
          '. That\'s why ' + T('e') + ' it is the natural base.');
      }

      var filas = [2, 3, 10, Math.E].map(function (b) {
        return { mark: Math.abs(b - a) < 0.01,
          c: [T(nt(b, 4)), T(nt(b, 4) + '^{x}\\ln ' + nt(b, 4)), T('\\dfrac{1}{x\\ln ' + nt(b, 4) + '}'),
            T(nt(Math.log(b), 5))] };
      });
      h += tbl(['Base', 'Derivative at ' + T('a^{x}'), 'Derivative at ' + T('\\log_{a}x'), T('\\ln a')], filas);

      h += step(note('Very useful previous trick: before deriving a logarithm, apply its properties. ') +
        T('\\ln x^{2}=2\\ln x') + note(', and deriving that is much easier: it comes out ') +
        T('\\dfrac{2}{x}') + note('.'));

      h += plot({
        xmin: -2, xmax: 3,
        curves: [{ f: function (t) { return Math.pow(a, t); }, color: '#2563eb' },
        { f: function (t) { return Math.pow(a, t) * lna; }, color: '#059669', dash: '5 4' }],
        caption: 'Blue ' + T('a^{x}') + ', green discontinuous its derivative. They are proportional: that is the factor ' + T('\\ln a') + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Trigonometricas ---------- */

  reg('trigo', function (node) {
    var out = shell(node, 'Applet · Trigonometric derivatives', [
      'The three basic ones, with the minus sign of the well visible cosine, which is where more points are lost.',
      TD("\\left(\\sin x\\right)'=\\cos x\\qquad\\left(\\cos x\\right)'=-\\sin x\\qquad\\left(\\tan x\\right)'=\\dfrac{1}{\\cos^{2}x}"),
      'Move the slider and look at the graph: the sine derivative ' + key('is the displaced sine') +
      ' a quarter of a turn. Deriving is equivalent to forward wave.',
      'Get in ' + T('x=0') + ': the sine is worth ' + T('0') + ' and its derivative ' + T('1') +
      '. There the curve goes up with maximum slope.',
      'Get in ' + T('x\\approx 1{,}5708') + 'I mean, ' + T('\\tfrac{\\pi}{2}') + ': the sine is worth ' + T('1') +
      ' and its derivative ' + T('0') + '. It is the crest, with horizontal tangent.',
      'The angle is always measured in ' + key('radianes') + '. Formulas are not valid in degrees.'
    ],
      rng('x', 'x (radianes)', -6.28, 6.28, 0.01, 0)
    );

    live(node, out, function () {
      var x = readN(node, 'x', 0);
      var s = Math.sin(x), c = Math.cos(x), t = Math.tan(x);

      var h = step('Point: ' + T('x=' + nt(x, 4)) + ' radians, which are ' + num(x * 180 / Math.PI, 2) + ' grados.');
      h += tbl(['Function', 'Its value', 'Its derivative', 'The value of the derivative'], [
        [T('\\sin x'), T(nt(s, 5)), T('\\cos x'), key(T(nt(c, 5)))],
        [T('\\cos x'), T(nt(c, 5)), T('-\\sin x'), key(T(nt(-s, 5)))],
        [T('\\tan x'), Math.abs(c) < 1e-6 ? bad('does not exist') : T(nt(t, 5)),
          T('\\dfrac{1}{\\cos^{2}x}'), Math.abs(c) < 1e-6 ? bad('does not exist') : key(T(nt(1 / (c * c), 5)))]
      ]);

      if (Math.abs(c) < 0.02) {
        h += warnStep('Here ' + T('\\cos x\\approx 0') + ', and the tangent has a vertical asymptote. ' +
          'Ni ' + T('\\tan x') + ' nor do their derivatives exist at these points.');
      }
      if (Math.abs(s) < 0.02) {
        h += step(ok('At this point the sine cancels y its derivative is worth ') + T(nt(c, 3)) +
          ok(', in absolute value the maximum possible.') + ' The sine crosses the axis with the greatest inclination.');
      }
      if (Math.abs(Math.abs(s) - 1) < 0.02) {
        h += step(ok('We are on a ridge or in a valley: ') + T('\\cos x\\approx 0') +
          ok('horizontal tangent.') + ' There the breast reaches an extreme.');
      }

      h += plot({
        xmin: -6.5, xmax: 6.5, ymin: -1.6, ymax: 1.6,
        curves: [{ f: Math.sin, color: '#2563eb' }, { f: Math.cos, color: '#059669', dash: '5 4' }],
        pts: [{ x: x, y: s, color: '#dc2626' }, { x: x, y: c, color: '#b45309' }],
        segs: [{ x1: x - 1, y1: s - c, x2: x + 1, y2: s + c, color: '#dc2626', width: 1.8 }],
        caption: 'Blue ' + T('\\sin x') + ', green discontinuous ' + T('\\cos x') +
          '. The red line is the tangent to the sine: its inclination is the green height.'
      });
      return h;
    });
  });

  /* ---------- Applet · Entrenador de derivadas ---------- */

  var BANCO = [
    'x^7', '4x^3', 'x^2-5x+2', 'sqrt(x)', '1/x', '3/x^2', 'x^5-x', '2x^4+3x^2-7',
    'exp(x)', '5^x', 'ln(x)', 'log(x)', 'sin(x)', 'cos(x)', 'tan(x)',
    '3sin(x)', 'x+cos(x)', '2exp(x)-x^2', 'sqrt(x)+1/x', 'x^3-3x+ln(x)'
  ];

  reg('entrenador', function (node) {
    var estado = { i: 0 };
    var out = shell(node, 'Applet · Derivative trainer', [
      'Here you do the differentiating. The applet gives you a function, you write its derivative and it checks whether it is correct.',
      'The check is ' + key('numerical') + ': it evaluates your answer and the correct one at several points. ' +
      'So it accepts any equivalent form, not only the one I would write.',
      'Example: If the function is <code>x^2-5x+2</code>, type <code>2x-5</code> and press Check.',
      'Equivalent forms are valid. For <code>sqrt(x)</code> both <code>1/(2sqrt(x))</code> ' +
      'and <code>0.5x^(-0.5)</code> are accepted.',
      'Press ' + key('Another function') + ' to change the exercise. Do not look at the solution before trying it yourself.'
    ],
      rowText('r', 'your derivative:', '') +
      row('<button class="ap-btn" data-role="comp">Check</button>' +
        '<button class="ap-btn ap-alt" data-role="nueva">Another function</button>' +
        '<button class="ap-btn ap-alt" data-role="ver">Show the solution</button>')
    );

    var btnNueva = node.querySelector('[data-role="nueva"]');
    var btnVer = node.querySelector('[data-role="ver"]');
    var campo = node.querySelector('[data-role="r"]');
    if (btnNueva) {
      btnNueva.addEventListener('click', function () {
        estado.i = Math.floor(Math.random() * BANCO.length);
        estado.ver = false;
        if (campo) campo.value = '';
      });
    }
    if (btnVer) {
      btnVer.addEventListener('click', function () { estado.ver = true; });
    }
    estado.i = Math.floor(Math.random() * BANCO.length);

    live(node, out, function () {
      var src = BANCO[estado.i];
      var A = simpN(parse(src)), DA = simpN(D(A));
      var h = step(key('Differentiate this function: ') + TD('f(x)=' + tex(A)));
      h += step(note('Written in keyboard syntax: ') + '<code>' + src + '</code>');

      var resp = readS(node, 'r', '').replace(/\s/g, '');
      if (!resp) {
        h += step('Type your answer in the field and press ' + key('Check') + '.');
      } else {
        var AA;
        try { AA = simpN(parse(resp)); } catch (e) {
          h += warnStep('I don\'t understand your answer: ' + e.message);
          return h;
        }
        h += step('Your answer, interpreted: ' + TD("f'(x)=" + tex(AA)));
        var puntos = [0.7, 1.3, 2.1, 3.4, -0.6, -1.8, 4.2];
        var r = comparaEn(AA, fnOf(DA), puntos);
        if (r.filas.length === 0) {
          h += warnStep('I could not compare at any point: check the domain of your expression.');
        } else if (r.bien) {
          h += step(ok('Right! ') + 'Your derivative matches the correct one at all tested points.');
        } else {
          h += warnStep(bad('Not yet. ') + 'It differs in ' + r.fallos + ' of the ' + r.filas.length +
            ' tested points. Look at the table to locate the error, and check if you have forgotten ' +
            'a sign, a coefficient or the ' + T('\\ln a') + ' of an exponential.');
        }
        h += tbl(['Point', 'Your derivative', 'Correct one', 'Match?'], r.filas);
      }

      if (estado.ver) {
        h += step(key('Solution: ') + TD("f'(x)=" + tex(DA)));
        h += step(note('Any equivalent form is equally valid. What matters is the value, not how it is written.'));
      }
      return h;
    });
  });

  /* ===================================================================
     APARTADO 6 · PRODUCTO Y COCIENTE
     =================================================================== */

  /* ---------- Applet · Regla del producto ---------- */

  reg('producto', function (node) {
    var out = shell(node, 'Applet · Product rule', [
      'Write the two factors separately and the applet applies the rule step by step, ' +
      'without skipping any substitution.',
      TD("\\left[f(x)\\cdot g(x)\\right]'=f'(x)\\cdot g(x)+f(x)\\cdot g'(x)"),
      'It is recited as follows: ' + key('the derivative of the first by the second underived, plus the first underived by the derivative of the second') + '.',
      'Start with <code>x</code> and <code>cos(x)</code>: exit ' + T('\\cos x-x\\sin x') +
      '. This is the 12th example of the book.',
      'Test <code>x^2+1</code> and <code>ln(x)</code>: exit ' + T('2x\\ln x+x+\\dfrac{1}{x}') + '.',
      'Test <code>exp(x)</code> and <code>sin(x)</code>, and then <code>sin(x)</code> and <code>cos(x)</code>.'
    ].concat(SINTAXIS),
      rowText('f', 'primer factor f(x) =', 'x') +
      rowText('g', 'segundo factor g(x) =', 'cos(x)') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'x'), B = readF(node, 'g', 'cos(x)');
      var a = readN(node, 'a', 1);
      if (!A.dast || !B.dast) return errBox('some of the factors cannot be derived by rules.');

      var H = simpN(mul(A.ast, B.ast)), DH = simpN(D(H));
      var h = step('Product: ' + TD('h(x)=\\left(' + A.tx + '\\right)\\cdot\\left(' + B.tx + '\\right)'));
      h += step(key('Step 1. ') + 'We identify the two factors: ' +
        TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += step(key('Step 2. ') + 'We derive each separately: ' +
        TD("f'(x)=" + A.dtx + "\\qquad g'(x)=" + B.dtx));
      h += step(key('Step 3. ') + 'Substitute in the formula: ' +
        TD("h'(x)=\\underbrace{\\left(" + A.dtx + "\\right)\\cdot\\left(" + B.tx + "\\right)}_{f'\\cdot g}" +
        "+\\underbrace{\\left(" + A.tx + "\\right)\\cdot\\left(" + B.dtx + "\\right)}_{f\\cdot g'}"));
      h += step(key('Outcome: ') + TD("h'(x)=" + tex(DH)));

      var hv = ev(H, a), dv2 = ev(DH, a);
      h += step('En ' + T('x=' + qt(a)) + ': ' + T('h(' + par(a) + ')=' + nt(hv, 5)) +
        ' and ' + T("h'(" + par(a) + ')=' + nt(dv2, 5)) + '.');

      var apr = (ev(H, a + 1e-6) - ev(H, a - 1e-6)) / 2e-6;
      h += step(note('Independent numerical check: ') + T(nt(apr, 6)) + '. ' +
        (isFinite(apr) && Math.abs(apr - dv2) < 1e-4 * (1 + Math.abs(dv2)) ? ok('It matches.') : bad('It doesn\'t match.')));

      var sp = Math.max(2, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(H), color: '#2563eb' }, { f: fnOf(DH), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: hv, color: '#dc2626' }],
        caption: 'Blue the product, green discontinuous its derivative.'
      });
      return h;
    });
  });

  /* ---------- Applet · Regla del cociente ---------- */

  reg('cocienteregla', function (node) {
    var out = shell(node, 'Applet · Quotient Rule', [
      'The most feared, especially in the order of the subtraction, which cannot be changed.',
      TD("\\left[\\dfrac{f(x)}{g(x)}\\right]'=\\dfrac{f'(x)\\cdot g(x)-f(x)\\cdot g'(x)}{\\left[g(x)\\right]^{2}}"),
      'It is recited as follows: ' + key('derived from the numerator by the underivative denominator, minus the underivative numerator by the derivative of the denominator, all between the denominator squared') + '.',
      'It begins with <code>exp(x)</code> between <code>x^2+1</code>: it is the 13th example of the book.',
      'Test <code>x^2+x-3</code> between <code>x+1</code>, and <code>sqrt(x)</code> between <code>3x+4</code>.',
      'Test <code>x</code> between <code>x^2+1</code> and look for where the derivative is nullified: ' +
      'will come out in ' + T('x=\\pm 1') + ', which is the exercise of horizontal tangents in paragraph 3.',
      key('The order of the rest matters') + '. If you reverse it, the result changes sign and the exercise is wrong.'
    ].concat(SINTAXIS),
      rowText('f', 'numerador f(x) =', 'exp(x)') +
      rowText('g', 'denominador g(x) =', 'x^2+1') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'exp(x)'), B = readF(node, 'g', 'x^2+1');
      var a = readN(node, 'a', 1);
      if (!A.dast || !B.dast) return errBox('the numerator or denominator cannot be derived by rules.');
      if (Math.abs(B.f(a)) < 1e-12) {
        return errBox('the denominator is nullified in ' + T('x=' + qt(a)) +
          '. There the function does not exist and cannot be derived. Change the point.');
      }

      var H = simpN(dv(A.ast, B.ast)), DH = simpN(D(H));
      var h = step('Ratio: ' + TD('h(x)=\\dfrac{' + A.tx + '}{' + B.tx + '}'));
      h += step(key('Step 1. ') + 'Number and denominator: ' +
        TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += step(key('Step 2. ') + 'Its derivatives: ' +
        TD("f'(x)=" + A.dtx + "\\qquad g'(x)=" + B.dtx));
      h += step(key('Step 3. ') + 'We substitute, taking care of the order of the rest: ' +
        TD("h'(x)=\\dfrac{\\left(" + A.dtx + "\\right)\\left(" + B.tx + "\\right)-\\left(" +
        A.tx + "\\right)\\left(" + B.dtx + "\\right)}{\\left(" + B.tx + "\\right)^{2}}"));
      h += step(key('Outcome: ') + TD("h'(x)=" + tex(DH)));

      var dv2 = ev(DH, a);
      h += step('En ' + T('x=' + qt(a)) + ': ' + T('h(' + par(a) + ')=' + nt(ev(H, a), 5)) +
        ' and ' + T("h'(" + par(a) + ')=' + nt(dv2, 5)) + '.');

      var apr = (ev(H, a + 1e-6) - ev(H, a - 1e-6)) / 2e-6;
      h += step(note('Numerical check: ') + T(nt(apr, 6)) + '. ' +
        (isFinite(apr) && Math.abs(apr - dv2) < 1e-4 * (1 + Math.abs(dv2)) ? ok('It matches.') : bad('It doesn\'t match.')));

      h += warnStep('If you had written the rest backwards, you would get ' + T(nt(-dv2, 5)) +
        ' instead of ' + T(nt(dv2, 5)) + '. It is the most frequent mistake, and it changes completely ' +
        'conclusions on growth.');

      h += step(note('Shortcut that should be known: if the denominator is a number, this rule is not necessary. ') +
        T("\\left[\\dfrac{f(x)}{5}\\right]'=\\dfrac{f'(x)}{5}") + note('Dividing by 5 is multiplying by ') +
        T('\\tfrac{1}{5}') + note('.'));

      var sp = Math.max(2, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(H), color: '#2563eb' }, { f: fnOf(DH), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: ev(H, a), color: '#dc2626' }],
        caption: 'Blue the quotient, green discontinuous its derivative.'
      });
      return h;
    });
  });

  /* ---------- Applet · El error de derivar factor a factor ---------- */

  reg('errorcomun', function (node) {
    var out = shell(node, 'Applet · Why you cannot differentiate factor by factor', [
      'A sum can be differentiated term by term. A product and a quotient ' + key('cannot') +
      '. This applet proves it with numbers, which is the only way to make it stick.',
      'Start with <code>x^2</code> and <code>x^3</code>: the product is ' + T('x^{5}') +
      ', whose derivative is ' + T('5x^{4}') + '. But ' + T("f'\\cdot g'=2x\\cdot 3x^{2}=6x^{3}") +
      ', which is nothing like it.',
      'Try <code>x</code> and <code>x</code>: the product is ' + T('x^{2}') + ' and its derivative ' + T('2x') +
      ', while ' + T("f'\\cdot g'=1") + '. With ' + T('x=5') + ' that is ' + T('10') + ' versus ' + T('1') + '.',
      'Try the quotient too and compare with ' + T("\\dfrac{f'}{g'}") + '.',
      'Change the evaluation point: there is no point where the two columns match, ' +
      'except isolated coincidences with no general value.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2') +
      rowText('g', 'g(x) =', 'x^3') +
      row(mini('a', 'evaluate at x =', 2, 0.5))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'x^2'), B = readF(node, 'g', 'x^3');
      var a = readN(node, 'a', 2);
      if (!A.dast || !B.dast) return errBox('one of the functions cannot be differentiated with the rules.');

      var P = simpN(mul(A.ast, B.ast)), DP = simpN(D(P));
      var Q = simpN(dv(A.ast, B.ast)), DQ = simpN(D(Q));
      var malP = simpN(mul(A.dast, B.dast));
      var malQ = simpN(dv(A.dast, B.dast));
      var S = simpN(add(A.ast, B.ast)), DS = simpN(D(S));
      var bienS = simpN(add(A.dast, B.dast));

      var h = step('Functions: ' + TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx) +
        ' with ' + T("f'(x)=" + A.dtx) + ' and ' + T("g'(x)=" + B.dtx) + '.');

      h += tbl(['Operation', 'Correct derivative', 'What many write', 'At ' + T('x=' + qt(a))], [
        ['Sum ' + T('f+g'), T(tex(DS)), T(tex(bienS)), ok('match: ' + num(ev(DS, a), 4))],
        ['Product ' + T('f\\cdot g'), T(tex(DP)), T(tex(malP)),
          bad(num(ev(DP, a), 4) + ' versus ' + num(ev(malP, a), 4))],
        ['Quotient ' + T('f/g'), T(tex(DQ)), T(tex(malQ)),
          bad(num(ev(DQ, a), 4) + ' versus ' + num(ev(malQ, a), 4))]
      ]);

      h += step(ok('The sum, yes. ') + 'The derivative of a sum is the sum of the derivatives, and this follows ' +
        'directly from the definition, because the limit of a sum is the sum of the limits.');
      h += warnStep(bad('The product, no. ') + 'You have to use ' + T("f'g+fg'") +
        '. The quotient needs ' + T("\\dfrac{f'g-fg'}{g^{2}}") + '. There\'s no shortcut.');

      h += step(key('A way to remember why. ') +
        'Think of the area of a rectangle of sides ' + T('f') + ' and ' + T('g') +
        '. If both sides grow, the area grows by ' + key('two stripes') +
        ': one of height ' + T('g') + ' and another of width ' + T('f') +
        '. Hence the two terms of the product rule.');

      var sp = Math.max(1.5, Math.abs(a));
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(DP), color: '#059669' }, { f: fnOf(malP), color: '#dc2626', dash: '5 4' }],
        pts: [{ x: a, y: ev(DP, a), color: '#059669' }, { x: a, y: ev(malP, a), color: '#dc2626' }],
        caption: 'In green, the correct derivative of the product; in dashed red, the mistake ' + T("f'\\cdot g'") +
          '. They are different curves.'
      });
      return h;
    });
  });

  /* ===================================================================
     APARTADO 7 · REGLA DE LA CADENA
     =================================================================== */

  /* ---------- Applet · Composicion y regla de la cadena ---------- */

  reg('cadena', function (node) {
    var out = shell(node, 'Applet · String rule, layer by layer', [
      'Write the function ' + key('externa') + ' and the ' + key('interna') +
      '. On the outside it uses ' + T('x') + ' as if it were ' + T('u') + ': the applet will make the substitution.',
      TD("\\left[g\\left(f(x)\\right)\\right]'=g'\\left(f(x)\\right)\\cdot f'(x)"),
      'It begins with external <code>cos(x)</code> and internal <code>x^4</code>: the composition is ' +
      T('\\cos x^{4}') + ' and the derivative ' + T('-4x^{3}\\sin x^{4}') + '. This is the example of the book.',
      'External test <code>sqrt(x)</code> and internal test <code>3x+1</code>: exit ' +
      T('\\dfrac{3}{2\\sqrt{3x+1}}') + '. Compare with what goes out without the chain and you will see that the chain is missing ' + T('3') + '.',
      'External test <code>exp(x)</code> and internal test <code>7x-4</code>: exit ' + T('7e^{7x-4}') + '.',
      'External test <code>ln(x)</code> and internal test <code>2x^3-5</code>: exits ' + T('\\dfrac{6x^{2}}{2x^{3}-5}') + '.',
      'The last row compares the derivative obtained with the chain and that obtained by deriving the composition directly. They must always match.'
    ].concat(SINTAXIS),
      rowText('g', 'external g(u), written with x:', 'cos(x)') +
      rowText('f', 'interna f(x) =', 'x^4') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var G = readF(node, 'g', 'cos(x)'), F = readF(node, 'f', 'x^4');
      var a = readN(node, 'a', 1);
      if (!G.dast || !F.dast) return errBox('either of the two layers cannot be derived by rules.');

      var COMP = simpN(subst(G.ast, F.ast));
      var DCOMP = simpN(D(COMP));
      var GPfx = simpN(subst(G.dast, F.ast));
      var CADENA = simpN(mul(GPfx, F.dast));

      var h = step(key('Step 1. ') + 'The two layers: ' +
        TD('g(u)=' + G.tx.replace(/x/g, 'u') + '\\qquad f(x)=' + F.tx));
      h += step(key('Step 2. ') + 'The composition, substituting ' + T('u') + ' by ' + T('f(x)') + ': ' +
        TD('g\\left(f(x)\\right)=' + tex(COMP)));
      h += step(key('Step 3. ') + 'We derive each layer separately: ' +
        TD("g'(u)=" + G.dtx.replace(/x/g, 'u') + "\\qquad f'(x)=" + F.dtx));
      h += step(key('Step 4. ') + 'En ' + T("g'") + ' cambiamos ' + T('u') + ' by ' + T('f(x)') + ': ' +
        TD("g'\\left(f(x)\\right)=" + tex(GPfx)));
      h += step(key('Step 5. ') + 'Multiply by the derivative of the internal: ' +
        TD("\\left[g\\left(f(x)\\right)\\right]'=\\left(" + tex(GPfx) + "\\right)\\cdot\\left(" + F.dtx + "\\right)"));
      h += step(key('Outcome: ') + TD(tex(CADENA)));

      var v1 = ev(CADENA, a), v2 = ev(DCOMP, a);
      h += tbl(['Method of calculation', 'Expression', 'Value at ' + T('x=' + qt(a))], [
        ['Chain Ruler', T(tex(CADENA)), key(T(nt(v1, 6)))],
        ['Deriving the composition directly', T(tex(DCOMP)), key(T(nt(v2, 6)))],
        ['Coincid?', '', isFinite(v1) && isFinite(v2) && Math.abs(v1 - v2) < 1e-6 * (1 + Math.abs(v2)) ? ok('yes') : bad('no')]
      ]);

      var sinCadena = ev(GPfx, a);
      h += warnStep('The typical mistake is to forget the factor ' + T("f'(x)") + '. If you stayed in ' +
        T(tex(GPfx)) + ', in ' + T('x=' + qt(a)) + ' you would get ' + T(nt(sinCadena, 5)) +
        ' instead of ' + T(nt(v1, 5)) + '. ' + key('The chain is not optional') + '.');

      var sp = Math.max(1.5, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(COMP), color: '#2563eb' }, { f: fnOf(CADENA), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: ev(COMP, a), color: '#dc2626' }],
        caption: 'Blue the composition, green discontinuous its derivative.'
      });
      return h;
    });
  });

  /* ---------- Applet · Identificar las capas de una funcion ---------- */

  function capas(ast) {
    var lista = [], cur = ast, g = 0;
    while (g++ < 12) {
      if (cur.k === 'f') {
        lista.push({ d: 'function ' + cur.n, nodo: cur });
        cur = cur.a;
      } else if (cur.k === '^' && cur.b.k === 'n') {
        lista.push({ d: 'exponent power ' + qt(cur.b.v), nodo: cur });
        cur = cur.a;
      } else if (cur.k === '^' && cur.a.k === 'n') {
        lista.push({ d: 'exponential of base ' + qt(cur.a.v), nodo: cur });
        cur = cur.b;
      } else break;
    }
    return { lista: lista, nucleo: cur };
  }

  reg('cadenacapas', function (node) {
    var out = shell(node, 'Applet · How many layers does this feature have?', [
      'Before deriving it is ' + key('leer') + ' the function: to know which is the main one and which its argument. ' +
      'This applet takes it apart for you.',
      'It starts with <code>cos(x^2)</code>: two layers, cosine on the outside and square on the inside.',
      'Test <code>sqrt(sin(x))</code>: root on the outside, sine on the inside.',
      'Test <code>ln(sin(x)^2)</code>: ' + key('tres') + ' layers. This is example 6.16 of the theory notes.',
      'Test <code>(x^3-2x)^4</code>: The outer layer is a power, not a named function.',
      'Note the difference: <code>cos(x)*ln(x)</code> is a ' + key('producto') +
      ', and <code>cos(ln(x))</code> is a ' + key('composition') + '. They are not derived the same.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'ln(sin(x)^2)') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'ln(sin(x)^2)');
      var a = readN(node, 'a', 1);
      var K = capas(F.ast);

      var h = step('Function: ' + TD('f(x)=' + F.tx));

      if (K.lista.length === 0) {
        h += step(note('This function is not a composition: it is elementary, or a sum, a product, or a quotient. ') +
          'The chain rule is not needed here, but those in paragraph 6.');
      } else {
        h += step('It has ' + key(K.lista.length + (K.lista.length === 1 ? ' capa' : ' capas')) +
          ' composition, from the outside in:');
        var filas = K.lista.map(function (c, i) {
          return [String(i + 1) + '\u00ba', c.d, T(tex(c.nodo))];
        });
        filas.push([String(K.lista.length + 1) + '\u00ba', 'core', T(tex(K.nucleo))]);
        h += tbl(['Order', 'What it is', 'Expression at that level'], filas);
        h += step(note('It is derived from the outside in, and all the derivatives are multiplied. ') +
          'Each layer adds a factor to the final product.');
      }

      if (F.dtx) {
        h += step(key('Full Derivative: ') + TD("f'(x)=" + F.dtx));
        var dv3 = F.df(a);
        h += step('En ' + T('x=' + qt(a)) + ' vale ' + T(nt(dv3, 6)) + '. ' +
          note('Numerical check: ') + T(nt((F.f(a + 1e-6) - F.f(a - 1e-6)) / 2e-6, 6)) + '.');
      } else {
        h += warnStep('I cannot derive this expression with rules: ' + (F.derr || ''));
      }

      h += step(key('Reading advice. ') + 'Always ask yourself: if you had to evaluate this function ' +
        'en ' + T('x=2') + ' with a calculator, ' + key('Which key would hit the last one?') +
        ' That is the outer layer, and by it it begins to drift.');
      return h;
    });
  });

  /* ---------- Applet · Derivacion logaritmica ---------- */

  reg('logaritmica', function (node) {
    var out = shell(node, 'Applet · Logarithmic derivation', [
      'For functions of the type ' + T('y=u(x)^{v(x)}') + 'with variable at the base ' + key('y') +
      ' in the exponent. There is no direct rule that deserves to be memorized: they take logarithms.',
      'The procedure has five steps, and the applet shows them all with your functions.',
      'It starts with base <code>2x</code> and exponent <code>x+5</code>: it is the example 6.18 of the notes.',
      'Base test <code>sin(x)</code> and exponent <code>x^3-2</code>, example 6.19.',
      'Test base <code>x</code> and exponent <code>x</code>: the famous ' + T('x^{x}') +
      ', whose derivative is ' + T('x^{x}\\left(\\ln x+1\\right)') + '.',
      'The advantage is not the formula: it converts a complicated power into a ' + key('producto') +
      'that you already know how to derive.'
    ].concat(SINTAXIS),
      rowText('u', 'base u(x) =', '2x') +
      rowText('v', 'exponente v(x) =', 'x+5') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var U = readF(node, 'u', '2x'), V = readF(node, 'v', 'x+5');
      var a = readN(node, 'a', 1);
      if (!U.dast || !V.dast) return errBox('the base or exponent cannot be derived by rules.');

      var Y = simpN(pw(U.ast, V.ast));
      var DY = simpN(D(Y));
      var corchete = simpN(add(mul(V.dast, fnode('ln', U.ast)), dv(mul(V.ast, U.dast), U.ast)));

      var h = step('Function: ' + TD('y=\\left(' + U.tx + '\\right)^{' + V.tx + '}'));
      h += step(key('Step 1. ') + 'We take logarithms in both members: ' +
        TD('\\ln y=\\ln\\left(' + U.tx + '\\right)^{' + V.tx + '}'));
      h += step(key('Step 2. ') + 'We lower the exponent with the property ' + T('\\ln u^{v}=v\\ln u') + ': ' +
        TD('\\ln y=\\left(' + V.tx + '\\right)\\cdot\\ln\\left(' + U.tx + '\\right)'));
      h += step(key('Step 3. ') + 'We derived the two members. To the left acts the chain rule; ' +
        'on the right, that of the product: ' +
        TD("\\dfrac{y'}{y}=\\left(" + V.dtx + "\\right)\\ln\\left(" + U.tx + "\\right)+\\left(" +
        V.tx + "\\right)\\cdot\\dfrac{" + U.dtx + "}{" + U.tx + "}"));
      h += step(key('Step 4. ') + 'Clear ' + T("y'") + ' multiplying by ' + T('y') + ': ' +
        TD("y'=\\left[" + tex(corchete) + "\\right]\\cdot\\left(" + U.tx + "\\right)^{" + V.tx + "}"));
      h += step(key('Step 5. ') + 'And that\'s it. Ordered result: ' + TD("y'=" + tex(DY)));

      var v1 = ev(DY, a), v2 = ev(corchete, a) * ev(Y, a);
      var apr = (ev(Y, a + 1e-6) - ev(Y, a - 1e-6)) / 2e-6;
      h += tbl(['Via', 'Value at ' + T('x=' + qt(a))], [
        ['Logarithmic derivation', key(T(nt(v2, 6)))],
        ['Direct Symbolic Derivative', key(T(nt(v1, 6)))],
        ['Numerical calculation', T(nt(apr, 6))],
        ['Do all three match?', isFinite(v1) && isFinite(v2) && isFinite(apr) &&
          Math.abs(v1 - v2) < 1e-5 * (1 + Math.abs(v1)) &&
          Math.abs(v1 - apr) < 1e-3 * (1 + Math.abs(v1)) ? ok('yes') : bad('check the domain at that point')]
      ]);

      if (U.f(a) <= 0) {
        h += warnStep('En ' + T('x=' + qt(a)) + ' the Base Vale ' + T(nt(U.f(a), 4)) +
          ', which is not positive. The logarithm does not exist there, and therefore neither does this procedure. ' +
          'Change the evaluation point.');
      }

      h += step(note('When this method is needed. ') + 'Only if there is ' + key('variable in exponent and base') +
        ' at the same time. If the exponent is a number, use the power rule; if the base is a number, ' +
        'of the exponential. This method is for the mixed case.');
      return h;
    });
  });

  /* ---------- Applet · Producto frente a composicion ---------- */

  reg('productovscadena', function (node) {
    var out = shell(node, 'Applet · Product or composition: not the same', [
      'With the same two functions, very different things can be formed. This applet puts them side by side.',
      'Start with <code>cos(x)</code> and <code>ln(x)</code>. The product is ' + T('\\cos x\\cdot\\ln x') +
      '; the composition is ' + T('\\cos\\left(\\ln x\\right)') + '. Neither the functions nor the derivatives are alike.',
      'Try <code>x^2</code> and <code>sin(x)</code>: product ' + T('x^{2}\\sin x') +
      ', composition ' + T('\\sin^{2}x') + ' in one order and ' + T('\\sin x^{2}') + ' in the other. Three different things.',
      'Look at the row of numerical values: it is the hardest evidence to argue with.',
      'Confusion between product and composition is by far the most expensive mistake in this topic ' +
      'because it leads to applying the wrong rule from the first step.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'cos(x)') +
      rowText('g', 'g(x) =', 'ln(x)') +
      row(mini('a', 'evaluate at x =', 2, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'cos(x)'), B = readF(node, 'g', 'ln(x)');
      var a = readN(node, 'a', 2);
      if (!A.dast || !B.dast) return errBox('one of the functions cannot be differentiated with the rules.');

      var P = simpN(mul(A.ast, B.ast));
      var C1 = simpN(subst(A.ast, B.ast));
      var C2 = simpN(subst(B.ast, A.ast));
      var DP = simpN(D(P)), DC1 = simpN(D(C1)), DC2 = simpN(D(C2));

      function fila(nombre, E, DE) {
        var ve = ev(E, a), vd = ev(DE, a);
        return [nombre, T(tex(E)), T(tex(DE)),
          isFinite(ve) ? T(nt(ve, 4)) : bad('\u2014'),
          isFinite(vd) ? key(T(nt(vd, 4))) : bad('\u2014')];
      }

      var h = step('Starting functions: ' + TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += tbl(['What we build', 'Expression', 'Its derivative',
        'Value at ' + T('x=' + qt(a)), 'Derivative at ' + T('x=' + qt(a))], [
        fila('Product ' + T('f\\cdot g'), P, DP),
        fila('Composition ' + T('f\\circ g'), C1, DC1),
        fila('Composition ' + T('g\\circ f'), C2, DC2)
      ]);

      h += step(key('The rule that applies in each case. ') +
        'Product: ' + T("f'g+fg'") + '. Composition: ' + T("g'(f(x))\\cdot f'(x)") +
        '. Choosing the wrong rule in the first step ruins the entire exercise.');
      h += warnStep('Notice too that ' + T('f\\circ g') + ' and ' + T('g\\circ f') +
        ' are different from each other. ' + key('Composition is not commutative') +
        ', unlike the product.');

      var sp = 2;
      h += plot({
        xmin: Math.max(0.05, a - sp), xmax: a + sp,
        curves: [{ f: fnOf(P), color: '#2563eb' }, { f: fnOf(C1), color: '#059669' },
        { f: fnOf(C2), color: '#b45309', dash: '5 4' }],
        caption: 'Blue the product, green ' + T('f\\circ g') + ', dashed orange ' + T('g\\circ f') + '.'
      });
      return h;
    });
  });

  console.info('[derivatives] der-applets-extra.js loaded: 16 registered applets.');
})();

(function () {
  function remontar() {
    var n = 0;
    document.querySelectorAll('[data-applet-der]').forEach(function (nodo) {
      if (nodo.querySelector('.ap-err')) {
        nodo.removeAttribute('data-der-listo');
        nodo.innerHTML = '';
        n++;
      }
    });
    if (n && window.DER && window.DER.boot) window.DER.boot();
    console.info('[derivatives] raised: ' + n);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', remontar);
  } else {
    remontar();
  }
})();
