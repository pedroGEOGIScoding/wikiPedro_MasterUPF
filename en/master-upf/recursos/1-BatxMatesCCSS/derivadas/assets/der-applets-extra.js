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
  var destaca = C.destaca;
  var SINTAXIS = C.SINTAXIS;
  var dtex = C.dtex, poli = C.poli, analizaPunto = C.analizaPunto, readInt = C.readInt;

  function val(v, d) { return isFinite(v) ? T(nt(v, d)) : bad('does not exist'); }
  /* valor de la derivada solo donde la función existe */
  function dEn(F, x) {
    if (!isFinite(F.f(x))) return NaN;
    var P = analizaPunto(F, x);
    return P.ok ? P.m : NaN;
  }
  /* término m·x^(m-1) sin x^0 ni x^1 */
  function expo(m) { return qt(m).replace(/\\dfrac/g, '\\tfrac'); }
  /* x^n también para x<0 cuando n=p/q con q impar (raíz cúbica, quinta...) */
  function potVal(t, n) {
    if (t >= 0 || Number.isInteger(n)) return Math.pow(t, n);
    for (var q = 3; q <= 9; q += 2) {
      var p = Math.round(n * q);
      if (Math.abs(n * q - p) < 1e-12) return (p % 2 === 0 ? 1 : -1) * Math.pow(-t, n);
    }
    return NaN;
  }
  function derPot(m) {
    if (Math.abs(m) < 1e-12) return '0';
    var e = m - 1;
    if (Math.abs(e) < 1e-12) return qt(m);
    return coefV(m, Math.abs(e - 1) < 1e-12 ? 'x' : 'x^{' + expo(e) + '}');
  }
  function pot(m) { return m === 1 ? 'x' : 'x^{' + expo(m) + '}'; }

  /* Sustituye la variable por (x+h) SOLO para mostrarlo. El nucleo maneja
     una sola variable, y en la salida LaTeX la unica letra x que aparece
     es la variable, de modo que el reemplazo textual es seguro. */
  function conMasH(txt) {
    return String(txt)
      .replace(/(^|[^a-zA-Z\\])x(?![a-zA-Z])/g, '$1\\left(x+h\\right)')
      .replace(/\\left\(\\left\(x\+h\\right\)\\right\)/g, '\\left(x+h\\right)')
      .replace(/\\left\|\\left\(x\+h\\right\)\\right\|/g, '\\left|x+h\\right|')
      .replace(/\{\\left\(x\+h\\right\)\}/g, '{x+h}');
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
    var out = shell(node, 'Applet · From one point to every point', [
      'Type a function and the applet computes its ' + key('derivative function') +
      ', not just its value at one point. It then evaluates it ' + T("f'") + ' at several points at once.',
      'Start with <code>2x^2</code>: you get ' + T("f'(x)=4x") + ', and therefore ' + T("f'(1)=4") +
      ' and ' + T("f'(-4)=-16") + ' without taking limits again.',
      'Try <code>1-3x^2</code>: you get ' + T("f'(x)=-6x") + '. This is Example 4 of the book.',
      'Try <code>sqrt(x)</code> and look at the domain: the function exists at ' + T('x=0') +
      ' but its derivative does not. The domain of ' + T("f'") + ' can be smaller than that of ' + T('f') + '.',
      'Change the table step to explore the region you are interested in.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', '2x^2') +
      row(mini('a', 'from x =', -3, 0.5) + mini('p', 'step', 1, 0.5) + mini('n', 'how many', 7, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', '2x^2');
      var a = readN(node, 'a', -3), p = readN(node, 'p', 1);
      var n = readInt(node, 'n', 2, 20);
      if (Math.abs(p) < 1e-9) return errBox('the step cannot be zero.');

      var h = step('Function: ' + TD('f(x)=' + F.tx));
      if (!F.dtx) return h + warnStep('I cannot differentiate this expression with the rules: ' + (F.derr || ''));
      h += destaca(T("f'(x)=" + F.dtx), 'derivative function');
      if (F.ast.k === '+' || F.ast.k === '-') {
        h += step(note('Since it is a sum, each term is differentiated separately: ') +
          'lone constants disappear because their derivative is ' + T('0') + '.');
      }

      var filas = [], i, x, fx, dx, huecos = 0;
      for (i = 0; i < n; i++) {
        x = Math.round((a + i * p) * 1e10) / 1e10;
        fx = F.f(x); dx = dEn(F, x);
        if (!isFinite(dx)) huecos++;
        filas.push([T('x=' + nt(x)),
          isFinite(fx) ? T(nt(fx, 5)) : bad('does not exist'),
          isFinite(dx) ? key(T(nt(dx, 5))) : bad('does not exist'),
          !isFinite(dx) ? '\u2014' : (dx > 1e-9 ? ok('increases') : (dx < -1e-9 ? bad('decreases') : chip('horizontal tangent')))]);
      }
      h += tbl(['Point', T('f(x)'), T("f'(x)"), 'Behavior'], filas);

      if (huecos) {
        h += warnStep('At ' + huecos + (huecos === 1 ? ' point' : ' points') + ' of the table ' + T("f'") + ' does not exist. ' +
          'Remember: ' + key('the domain of the derivative may be more restrictive') +
          ' than that of the function. In ' + T('\\sqrt{x}') + ' the function allows ' + T('x=0') +
          ' the derivative requires ' + T('x>0') + '.');
      }

      var lo = a, hi = a + (n - 1) * p, sp = Math.abs(hi - lo) || 2;
      h += plot({
        h: 250, xmin: Math.min(lo, hi) - sp * 0.1, xmax: Math.max(lo, hi) + sp * 0.1,
        curves: [{ f: F.f, color: '#2563eb' }],
        caption: 'The function ' + T('f') + ', in blue.'
      });
      h += plot({
        h: 250, xmin: Math.min(lo, hi) - sp * 0.1, xmax: Math.max(lo, hi) + sp * 0.1,
        curves: [{ f: function (t) { return isFinite(F.f(t)) ? F.df(t) : NaN; }, color: '#059669' }],
        caption: 'Its derivative function ' + T("f'") + ', in green. Each height here is a slope above.'
      });
      return h;
    });
  });

  /* ---------- Applet · La definicion con x generica ---------- */

  reg('defgeneral', function (node) {
    var out = shell(node, 'Applet · The definition with a general ' + T('x') + '', [
      'This applet sets up the definition steps without fixing the point. Instead of ' +
      T('a') + ' it leaves ' + T('x') + ' free, which is what produces a ' + key('formula') +
      ' instead of a number.',
      'Start with <code>x^2</code>: you will see ' + T('f(x+h)=\\left(x+h\\right)^{2}') +
      ' and the result ' + T("f'(x)=2x") + '.',
      'Try <code>2x^3</code>, which is Example 6 in the book: you get ' + T("f'(x)=6x^{2}") + '.',
      'Try <code>sqrt(x)</code>: here you multiply by the conjugate, and you get ' +
      T("f'(x)=\\dfrac{1}{2\\sqrt{x}}") + '.',
      'The check table computes the quotient ' + T('\\dfrac{f(x+h)-f(x)}{h}') + ' with ' + T('h=10^{-6}') + ' at several points, ' +
      'so you can see that the formula works at all of them at once, not just at one.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^2')
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^2');
      var h = step(key('Step 1. ') + 'The function: ' + TD('f(x)=' + F.tx));
      h += step(key('Step 2. ') + 'Substitute ' + T('x') + ' by ' + T('x+h') + ' throughout the expression: ' +
        TD('f(x+h)=' + conMasH(F.tx)));
      h += step(key('Step 3. ') + 'Subtract and divide by ' + T('h') + ': ' +
        TD('\\dfrac{f(x+h)-f(x)}{h}=\\dfrac{' + conMasH(F.tx) + '-\\left(' + F.tx + '\\right)}{h}'));
      h += step(key('Step 4. ') + 'Simplify until we get rid of the ' + T('h') +
        ' in the denominator, and then take ' + T('h\\to 0') + '.');

      if (!F.dtx) return h + warnStep('I cannot complete step 4 with the rules for this expression: ' + (F.derr || ''));
      h += destaca(T("f'(x)=" + F.dtx), 'derivative function');

      var pts = [-2, -1, -0.5, 0.5, 1, 2, 3], filas = [], i, x, apr, exa;
      for (i = 0; i < pts.length; i++) {
        x = pts[i];
        apr = (F.f(x + 1e-6) - F.f(x)) / 1e-6;
        exa = isFinite(F.f(x)) ? F.df(x) : NaN;
        if (!isFinite(apr) || !isFinite(exa)) {
          filas.push([T('x=' + nt(x)), bad('outside the domain'), bad('\u2014'), '\u2014']);
          continue;
        }
        filas.push([T('x=' + nt(x)), T(nt(apr, 6)), key(T(nt(exa, 6))),
          Math.abs(apr - exa) < 1e-4 * (1 + Math.abs(exa)) ? ok('matches') : bad('differs')]);
      }
      h += step('Checking the formula at several points at once:');
      h += tbl(['Point', 'Quotient with ' + T('h=10^{-6}'), T("f'(x)") + ' with the formula', ''], filas);
      h += step(note('A single formula works for every point. That is what the derivative function saves you: ') +
        'you never need to take limits for this function again.');
      return h;
    });
  });

  /* ---------- Applet · Derivadas sucesivas ---------- */

  reg('sucesivas', function (node) {
    var out = shell(node, 'Applet · Successive derivatives', [
      'Differentiate again and again. The second derivative measures how the slope changes; the third, how that change itself changes.',
      'Start with <code>x^3</code>: you get ' + T('3x^{2}') + ', ' + T('6x') + ', ' + T('6') +
      ' and then ' + T('0') + '. A polynomial of degree ' + T('n') + ' becomes zero when you differentiate ' + T('n+1') + ' times.',
      'Try <code>x^4</code>, <code>sqrt(x)</code> and <code>1/x</code>: for the last two, the derivatives ' +
      'never end; only the exponents change.',
      'Try <code>exp(x)</code> and <code>3exp(x)</code>: the functions ' + T('k\\,e^{x}') + ' are the only ones that do not change when differentiated, ' +
      'that is why it is so important in financial mathematics.',
      'Try <code>sin(x)</code>: the derivatives repeat with period four.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'x^3') +
      row(mini('a', 'evaluate at x =', 2, 0.5) + mini('k', 'how many derivatives', 4, 1))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'x^3');
      var a = readN(node, 'a', 2);
      var k = readInt(node, 'k', 1, 6);

      var h = step('Starting function: ' + TD('f(x)=' + F.tx));
      var cur = F.ast, filas = [], i, nombres = ["f'", "f''", "f'''", "f^{(4)}", "f^{(5)}", "f^{(6)}"];
      var nula = 0;
      for (i = 0; i < k; i++) {
        try { cur = simpN(D(cur)); } catch (e) {
          filas.push([T(nombres[i] + '(x)'), bad('not differentiable: ' + e.message), '\u2014']);
          break;
        }
        var txi = dtex(cur), vi = isFinite(F.f(a)) ? ev(cur, a) : NaN;
        if (Math.abs(vi) < 1e-12 && txi === '0' && !nula) nula = i + 1;
        filas.push([T(nombres[i] + '(x)'), T(txi),
          isFinite(vi) ? T(nt(vi, 5)) : bad('does not exist')]);
      }
      h += tbl(['Derivative', 'Expression', 'Value at ' + T('x=' + qt(a))], filas);

      if (nula) {
        h += step(ok('The derivative of order ' + nula + ' it is identically zero.') +
          ' That identifies a polynomial of degree ' + (nula - 1) + ': each derivative lowers the degree by one, ' +
          'and once you reach the constant, the next one is zero.');
      } else {
        var c = poli && poli(F.ast), grado = -1;
        if (c) c.forEach(function (v, j) { if (Math.abs(v) > 1e-10) grado = j; });
        if (c) {
          h += step(note('It is a polynomial of degree ' + Math.max(grado, 0) + ': ') + 'from the derivative of order ' +
            (Math.max(grado, 0) + 1) + ' on, all are zero. Ask for more derivatives to see it.');
        } else {
          h += step(note('Derivatives do not run out: ') +
            'for powers with negative or fractional exponents, exponentials, logarithms and trigonometric functions ' +
            'you can keep differentiating indefinitely.');
        }
      }

      h += step(key('What the second derivative is for. ') +
        'If ' + T("f'") + ' tells whether the function goes up or down, ' + T("f''") +
        ' tells whether that rise is speeding up or slowing down. In the next topic it will be the tool ' +
        'for telling maxima from minima and for talking about concavity.');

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
      'and a constant factor stays as it is.',
      'Start with ' + T('k_{1}=1') + ', <code>x^2</code>, ' + T('k_{2}=1') + ', <code>x</code>: ' +
      'is Example 5 from the book and the result is ' + T("h'(x)=2x+1") + '.',
      'Try ' + T('k_{1}=2') + ' with <code>x^3</code> and ' + T('k_{2}=0') + ': you get ' + T('6x^{2}') + '.',
      'Try ' + T('k_{1}=3') + ' with <code>x^4</code> and ' + T('k_{2}=-5') + ' with <code>x^2</code>, ' +
      'and check that you can differentiate each piece separately.',
      'Important question: does the same work with a product? That is, is ' +
      T("(f\\cdot g)'=f'\\cdot g'") + '? We will see in section 6, and the answer is no.'
    ].concat(SINTAXIS),
      row(mini('k1', 'k\u2081', 1, 1)) + rowText('f1', 'first function', 'x^2') +
      row(mini('k2', 'k\u2082', 1, 1)) + rowText('f2', 'second function', 'x') +
      row(mini('a', 'evaluate at x =', 2, 0.5))
    );

    live(node, out, function () {
      var k1 = readN(node, 'k1', 1), k2 = readN(node, 'k2', 1), a = readN(node, 'a', 2);
      var A = readF(node, 'f1', 'x^2'), B = readF(node, 'f2', 'x');
      if (!A.dast || !B.dast) return errBox('one of the two functions cannot be differentiated with the rules.');

      var H = simpN(add(mul(N(k1), A.ast), mul(N(k2), B.ast)));
      var DH = simpN(D(H));
      var hf = fnOf(H), dhf = fnOf(DH);

      var h = step('Sum function: ' + TD('h(x)=' + tex(H)));
      h += step(key('Step 1. ') + 'Differentiate each term separately: ' +
        TD("\\left(" + A.tx + "\\right)'=" + A.dtx) +
        TD("\\left(" + B.tx + "\\right)'=" + B.dtx));
      h += step(key('Step 2. ') + 'The numbers that multiply are kept: ' +
        TD("h'(x)=" + par(k1) + '\\cdot\\left(' + A.dtx + '\\right)' +
        '+' + par(k2) + '\\cdot\\left(' + B.dtx + '\\right)'));
      h += destaca(T("h'(x)=" + dtex(DH)), 'simplified derivative');
      h += isFinite(hf(a)) ? step('Values in ' + T('x=' + qt(a)) + ': ' + T('h(' + qt(a) + ')=' + nt(hf(a), 5)) +
        ' and ' + T("h'(" + qt(a) + ')=' + nt(dhf(a), 5)) + '.')
        : warnStep('At ' + T('x=' + qt(a)) + ' the function is not defined.');

      h += step(note('The two rules in symbols: ') +
        TD("\\left[f(x)+g(x)\\right]'=f'(x)+g'(x)\\qquad\\left[k\\cdot f(x)\\right]'=k\\cdot f'(x)"));
      h += step(note('The difference rule follows from the second one, because subtracting is adding multiplied by ') +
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
    { n: 'Power', f: 'x^{n}', d: 'n\\,x^{n-1}', ej: 'f(x)=x^{5}\\ \\Rightarrow\\ f\'(x)=5x^{4}', pr: 'The exponent comes down as a factor and decreases by one. It works for ' + T('n') + ' integer, negative or fractional.' },
    { n: 'Square root', f: '\\sqrt{x}', d: '\\dfrac{1}{2\\sqrt{x}}', ej: 'f\'(9)=\\dfrac{1}{6}', pr: 'This is the case ' + T('n=\\tfrac{1}{2}') + ' of the power rule. Careful: it requires ' + T('x>0') + '.' },
    { n: 'Reciprocal', f: '\\dfrac{1}{x}', d: '-\\dfrac{1}{x^{2}}', ej: 'f\'(2)=-\\dfrac{1}{4}', pr: 'This is the case ' + T('n=-1') + '. Always negative: the function decreases in each branch.' },
    { n: 'Exponential, base a', f: 'a^{x}', d: 'a^{x}\\ln a', ej: 'f(x)=5^{x}\\ \\Rightarrow\\ f\'(x)=5^{x}\\ln 5', pr: 'A factor ' + T('\\ln a') + ' appears, which many students forget.' },
    { n: 'Natural exponential', f: 'e^{x}', d: 'e^{x}', ej: 'f\'(0)=1', pr: 'The only one that doesn’t change when differentiated, because ' + T('\\ln e=1') + '.' },
    { n: 'Logarithm, base a', f: '\\log_{a}x', d: '\\dfrac{1}{x\\ln a}', ej: 'f(x)=\\log_{8}x\\ \\Rightarrow\\ f\'(x)=\\dfrac{1}{x\\ln 8}', pr: 'The ' + T('\\ln a') + ' is in the denominator, not multiplying.' },
    { n: 'Natural logarithm', f: '\\ln x', d: '\\dfrac{1}{x}', ej: 'f\'(1)=1', pr: 'Case ' + T('a=e') + '. The simplest derivative of all the logarithmic ones.' },
    { n: 'Sine', f: '\\sin x', d: '\\cos x', ej: 'f\'(0)=1', pr: 'Differentiating shifts the graph by a quarter of a period.' },
    { n: 'Cosine', f: '\\cos x', d: '-\\sin x', ej: 'f\'(0)=0', pr: 'Here the minus sign appears. It is the most common mistake with trigonometric functions.' },
    { n: 'Tangent', f: '\\tan x', d: '\\dfrac{1}{\\cos^{2}x}=1+\\tan^{2}x', ej: 'f\'(0)=1', pr: 'The two forms are equivalent; use whichever suits you.' },
    { n: 'Arc sine', f: '\\arcsin x', d: '\\dfrac{1}{\\sqrt{1-x^{2}}}', ej: 'f\'(0)=1', pr: 'Only defined for ' + T('-1\\lt x\\lt 1') + '.' },
    { n: 'Arc cosine', f: '\\arccos x', d: '-\\dfrac{1}{\\sqrt{1-x^{2}}}', ej: 'f\'(0)=-1', pr: 'The opposite of the previous one.' },
    { n: 'Arc tangent', f: '\\arctan x', d: '\\dfrac{1}{1+x^{2}}', ej: 'f\'(0)=1', pr: 'Defined on all of ' + T('\\mathbb{R}') + ', and always positive.' }
  ];

  /* ---------- Applet · Tabla de derivadas elementales ---------- */

  reg('tabla', function (node) {
    var opciones = TABLA.map(function (r, i) { return [String(i), r.n]; });
    var out = shell(node, 'Applet · Table of elementary derivatives', [
      'The complete table, always visible. Choose a family in the drop-down and its explanation and numerical check appear below.',
      'There is no shortcut: you have to memorize these fifteen rules. But there is an order, ' +
      'because the root and the reciprocal are special cases of the power rule.',
      'The chosen row is highlighted. Change the test point to see ' +
      'where each rule fails because of the domain.',
      'Start with the ' + key('Power') + ': it is the most used one, and two others come from it.'
    ],
      row(sel('k', 'family', opciones, '2') + mini('x', 'check at x =', 2, 0.5))
    );

    live(node, out, function () {
      var k = Math.max(0, Math.min(TABLA.length - 1, parseInt(readS(node, 'k', '2'), 10) || 0));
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
            h += warnStep('At ' + T('x=' + qt(x)) + ' this function or its derivative is not defined. ' +
              'Change the test point: not every family accepts every value.');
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
          h += warnStep('The parser does not accept this family directly: ' + e.message);
        }
      }
      return h;
    });
  });

  /* ---------- Applet · Regla de la potencia ---------- */

  reg('potencial', function (node) {
    var out = shell(node, 'Applet · Power rule', [
      'The rule ' + T("\\left(x^{n}\\right)'=n\\,x^{n-1}") + ' works for any exponent: ' +
      'integer, negative or fractional. This applet checks it case by case.',
      'Set ' + T('n=2') + ': you get ' + T('2x') + '. Set ' + T('n=5') + ': you get ' + T('5x^{4}') + '.',
      'Set ' + T('n=-2') + ', which is ' + T('\\dfrac{1}{x^{2}}') + ': you get ' + T('-2x^{-3}=-\\dfrac{2}{x^{3}}') +
      '. That is example 8b from the book.',
      'Set ' + T('n=0.5') + ', which is ' + T('\\sqrt{x}') + ': you get ' + T('\\dfrac{1}{2\\sqrt{x}}') + '.',
      'Set ' + T('n=0') + ': the function is the constant ' + T('1') + ' and the derivative, zero. ' +
      'The rule predicts it by itself.',
      'The exam trick is always the same: ' + key('rewrite the function as a power') +
      ' before differentiating. Neither roots nor fractions need a rule of their own.'
    ],
      row(mini('n', 'exponent n', 2, 0.5) + mini('x', 'evaluate at x =', 3, 0.5))
    );

    live(node, out, function () {
      var n = readN(node, 'n', 2), x = readN(node, 'x', 3);
      var f = function (t) { return potVal(t, n); };
      var df = function (t) { return n === 0 ? 0 : n * potVal(t, n - 1); };

      var h = step('Function: ' + TD('f(x)=' + pot(n)));
      var reesc = '';
      if (n === 0.5) reesc = 'x^{1/2}=\\sqrt{x}';
      else if (n === 0) reesc = 'x^{0}=1\\quad(x\\neq 0)';
      else if (n === -1) reesc = 'x^{-1}=\\dfrac{1}{x}';
      else if (n < 0 && Number.isInteger(n)) reesc = 'x^{' + qt(n) + '}=\\dfrac{1}{x^{' + qt(-n) + '}}';
      else if (n === 1 / 3) reesc = 'x^{1/3}=\\sqrt[3]{x}';
      if (reesc) h += step(note('Written another way: ') + T(reesc));

      h += step(key('We apply the rule. ') + 'The exponent comes down as a factor and decreases by one: ' +
        TD("f'(x)=" + qt(n) + '\\,x^{' + expo(n) + '-1}=' + derPot(n)));
      var limpia = '';
      if (n === 0.5) limpia = '\\dfrac{1}{2\\sqrt{x}}';
      else if (n === -0.5) limpia = '-\\dfrac{1}{2x\\sqrt{x}}';
      else if (n === 1.5) limpia = '\\dfrac{3}{2}\\sqrt{x}';
      else if (n < 0 && Number.isInteger(n)) limpia = '-\\dfrac{' + qt(-n) + '}{x^{' + qt(1 - n) + '}}';
      if (limpia) h += step(note('Without negative or fractional exponents: ') + T("f'(x)=" + limpia));
      h += destaca(T("f'(x)=" + (limpia || derPot(n))), 'power rule');

      var fx = f(x), dx = isFinite(fx) ? df(x) : NaN;
      h += step('At ' + T('x=' + qt(x)) + ': ' + (isFinite(fx) ? T('f(' + qt(x) + ')=' + nt(fx, 6)) : T('f(' + qt(x) + ')') + ' ' + bad('does not exist')) +
        ' and ' + (isFinite(dx) ? T("f'(" + qt(x) + ')=' + nt(dx, 6)) : T("f'(" + qt(x) + ')') + ' ' + bad('does not exist')) + '.');

      if (!isFinite(fx)) {
        h += warnStep('At ' + T('x=' + qt(x)) + ' the function is not defined: with a negative exponent it does not allow ' +
          T('x=0') + ' and with even-index roots it does not allow ' + T('x\\lt 0') + '.');
      } else if (!isFinite(dx)) {
        h += warnStep('Here ' + T('f(x)') + ' exists, but the derivative does not: the slope of the tangent grows without ' +
          'bound (vertical tangent).');
      }

      var filas = [-2, -1, -0.5, 0.5, 1, 2, 3, 4].map(function (m) {
        return { mark: Math.abs(m - n) < 1e-9,
          c: [T(pot(m)), T(derPot(m)), val(isFinite(potVal(x, m)) ? m * potVal(x, m - 1) : NaN, 5)] };
      });
      h += step('The same rule for several exponents, evaluated at ' + T('x=' + qt(x)) + ':');
      h += tbl([T('f(x)'), T("f'(x)"), T("f'(" + qt(x) + ')')], filas);

      var lo = n < 0 || n % 1 !== 0 ? 0.2 : -3;
      h += plot({
        xmin: lo, xmax: Math.max(4, x + 1),
        curves: [{ f: f, color: '#2563eb' }, { f: df, color: '#059669' }],
        pts: [{ x: x, y: fx, color: '#dc2626' }],
        caption: 'Blue ' + T(pot(n)) + ', its derivative in green.'
      });
      return h;
    });
  });

  /* ---------- Applet · Exponenciales y logaritmos ---------- */

  reg('exponlog', function (node) {
    var out = shell(node, 'Applet · Exponentials and logarithms', [
      'The two rules people forget most, because they carry a ' + T('\\ln a') +
      ' that appears nowhere else.',
      TD("\\left(a^{x}\\right)'=a^{x}\\ln a\\qquad\\left(\\log_{a}x\\right)'=\\dfrac{1}{x\\ln a}"),
      'Set ' + T('a=5') + ': the derivative of ' + T('5^{x}') + ' is ' + T('5^{x}\\ln 5') + '.',
      'Set ' + T('a=8') + ' and look at the logarithm row: you get ' + T('\\dfrac{1}{x\\ln 8}') + '.',
      'Set ' + T('a=2.71828') + ', practically the number ' + T('e') + ': the ' + T('\\ln a') +
      ' is almost ' + T('1') + ' and both rules simplify. That is all the magic of ' + T('e') + '.',
      'Notice where the ' + T('\\ln a') + ': ' + key('multiplying') + ' goes in the exponential, ' +
      key('dividing') + ' and in the logarithm.'
    ],
      row(mini('a', 'base a', 5, 0.5) + mini('x', 'evaluate at x =', 2, 0.5))
    );

    live(node, out, function () {
      var a = /^\s*e\s*$/i.test(readS(node, 'a', '5')) ? Math.E : readN(node, 'a', 5), x = readN(node, 'x', 2);
      var esE = Math.abs(a - Math.E) < 1e-4, A = esE ? 'e' : nt(a);
      if (a <= 0) return errBox('the base of an exponential or a logarithm must be positive.');
      if (Math.abs(a - 1) < 1e-9) return errBox('the base cannot be 1: the logarithm would not exist and the exponential would be constant.');

      var lna = Math.log(a);
      var h = step('Chosen base: ' + T('a=' + A) + ', with ' + T('\\ln a=' + nt(lna, 6)) + '.');

      h += step(key('Exponential. ') + TD("f(x)=" + A + "^{x}\\ \\Rightarrow\\ f'(x)=" +
        (esE ? 'e^{x}' : A + "^{x}\\cdot\\ln " + A)));
      h += step('At ' + T('x=' + qt(x)) + ': ' + T(A + '^{' + qt(x) + '}=' + nt(Math.pow(a, x), 5)) +
        ' and the derivative is ' + key(T(nt(Math.pow(a, x) * lna, 5))) + '.');

      h += step(key('Logarithmic. ') + TD(esE ? "g(x)=\\ln x\\ \\Rightarrow\\ g'(x)=\\dfrac{1}{x}" :
        "g(x)=\\log_{" + A + "}x\\ \\Rightarrow\\ g'(x)=\\dfrac{1}{x\\ln " + A + "}"));
      if (x > 0) {
        h += step('At ' + T('x=' + qt(x)) + ': the derivative is ' + key(T(nt(1 / (x * lna), 6))) + '.');
      } else {
        h += warnStep('The logarithm exists only for ' + T('x>0') + '. Change the evaluation point.');
      }

      if (Math.abs(lna - 1) < 0.01) {
        h += step(ok('With this base, ') + T('\\ln a\\approx 1') + ok(', and both formulas come out clean: ') +
          T("\\left(e^{x}\\right)'=e^{x}") + ' and ' + T("\\left(\\ln x\\right)'=\\dfrac{1}{x}") +
          '. That is why ' + T('e') + ' it is the natural base.');
      }

      var filas = [2, 3, 10, Math.E].map(function (b) {
        var B = b === Math.E ? 'e' : nt(b, 4);
        return { mark: Math.abs(b - a) < 0.01,
          c: [T(B), T(b === Math.E ? 'e^{x}' : B + '^{x}\\ln ' + B), T(b === Math.E ? '\\dfrac{1}{x}' : '\\dfrac{1}{x\\ln ' + B + '}'),
            T(nt(Math.log(b), 5))] };
      });
      h += tbl(['Base', 'Derivative of ' + T('a^{x}'), 'Derivative of ' + T('\\log_{a}x'), T('\\ln a')], filas);

      h += step(note('A very useful trick first: before differentiating a logarithm, apply its properties. ') +
        'If ' + T('x>0') + ', ' + T('\\ln x^{2}=2\\ln x') + note(', and differentiating that is much easier: you get ') +
        T('\\dfrac{2}{x}') + note('.'));

      h += plot({
        xmin: -2, xmax: 3,
        curves: [{ f: function (t) { return Math.pow(a, t); }, color: '#2563eb' },
        { f: function (t) { return Math.pow(a, t) * lna; }, color: '#059669', dash: '5 4' }],
        caption: 'Blue ' + T('a^{x}') + ', its derivative in dashed green. They are proportional: that is the factor ' + T('\\ln a') + '.'
      });
      return h;
    });
  });

  /* ---------- Applet · Trigonometricas ---------- */

  reg('trigo', function (node) {
    var out = shell(node, 'Applet · Trigonometric derivatives', [
      'The three basic ones, with the minus sign of the cosine clearly visible, which is where most marks are lost.',
      TD("\\left(\\sin x\\right)'=\\cos x\\qquad\\left(\\cos x\\right)'=-\\sin x\\qquad\\left(\\tan x\\right)'=\\dfrac{1}{\\cos^{2}x}"),
      'Move the slider and watch the graph: the derivative of sine ' + key('is sine shifted') +
      ' by a quarter turn. Differentiating is the same as shifting the wave forward.',
      'Go to ' + T('x=0') + ': sine equals ' + T('0') + ' and its derivative ' + T('1') +
      '. There the curve rises with maximum slope.',
      'Go to ' + T('x\\approx 1.5708') + ', that is ' + T('\\tfrac{\\pi}{2}') + ': sine equals ' + T('1') +
      ' and its derivative ' + T('0') + '. It is the crest, with horizontal tangent.',
      'The angle is always measured in ' + key('radians') + '. The formulas do not work in degrees.'
    ],
      rng('x', 'x (radians)', -6.28, 6.28, 0.01, 0)
    );

    live(node, out, function () {
      var x = readN(node, 'x', 0);
      var s = Math.sin(x), c = Math.cos(x), t = Math.tan(x);

      var h = step('Point: ' + T('x=' + nt(x, 4)) + ' radians, which are ' + num(x * 180 / Math.PI, 2) + ' degrees.');
      h += tbl(['Function', 'Its value', 'Its derivative', 'The value of the derivative'], [
        [T('\\sin x'), T(nt(s, 5)), T('\\cos x'), key(T(nt(c, 5)))],
        [T('\\cos x'), T(nt(c, 5)), T('-\\sin x'), key(T(nt(-s, 5)))],
        [T('\\tan x'), Math.abs(c) < 1e-6 ? bad('does not exist') : T(nt(t, 5)),
          T('\\dfrac{1}{\\cos^{2}x}'), Math.abs(c) < 1e-6 ? bad('does not exist') : key(T(nt(1 / (c * c), 5)))]
      ]);

      if (Math.abs(c) < 0.02) {
        h += warnStep('You are next to ' + T('x=\\tfrac{\\pi}{2}+k\\pi') + 'where ' + T('\\cos x=0') +
          ': there ' + T('\\tan x') + ' has a vertical asymptote and neither it nor its derivative exists there. That is why they take huge values here.');
      }
      if (Math.abs(s) < 0.02) {
        var cero = Math.abs(Math.sin(x)) < 1e-12;
        h += step(ok('Here the sine ' + (cero ? '' : 'almost ') + 'is zero and its derivative is ') + T(nt(c, 3)) +
          ok(': in absolute value, ' + (cero ? '' : 'almost ') + 'the largest possible.') + ' Sine crosses the axis with the steepest slope.');
      }
      if (Math.abs(Math.abs(s) - 1) < 0.02) {
        h += step(ok('We are almost at a crest or in a valley: ') + T('\\cos x\\approx 0') +
          ok(', horizontal tangent.') + ' There sine reaches an extremum.');
      }

      h += plot({
        xmin: -6.5, xmax: 6.5, ymin: -1.6, ymax: 1.6,
        curves: [{ f: Math.sin, color: '#2563eb' }, { f: Math.cos, color: '#059669', dash: '5 4' }],
        pts: [{ x: x, y: s, color: '#dc2626' }, { x: x, y: c, color: '#b45309' }],
        segs: [{ x1: x - 1, y1: s - c, x2: x + 1, y2: s + c, color: '#dc2626', width: 1.8 }],
        caption: 'Blue ' + T('\\sin x') + ', dashed green ' + T('\\cos x') +
          '. The red line is the tangent to sine: its slope is the green height.'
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
    var estado = { i: 0, comprobar: false };
    var out = shell(node, 'Applet · Derivative trainer', [
      'Here you do the differentiating. The applet gives you a function, you write its derivative and it checks whether it is correct.',
      'The check is ' + key('numerical') + ': it evaluates your answer and the correct one at several points. ' +
      'So it accepts any equivalent form, not only the one I would write.',
      'Example: if the function is <code>x^2-5x+2</code>, type <code>2x-5</code> and press Check.',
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
    var btnComp = node.querySelector('[data-role="comp"]');
    var campo = node.querySelector('[data-role="r"]');
    if (btnNueva) {
      btnNueva.addEventListener('click', function () {
        var j = Math.floor(Math.random() * (BANCO.length - 1));
        estado.i = j >= estado.i ? j + 1 : j;
        estado.ver = false;
        estado.comprobar = false;
        if (campo) campo.value = '';
      });
    }
    if (btnVer) {
      btnVer.addEventListener('click', function () { estado.ver = true; });
    }
    if (btnComp) {
      btnComp.addEventListener('click', function () { estado.comprobar = true; });
    }
    /* mientras se escribe no se corrige: el veredicto llega al Comprobar o con Intro */
    if (campo) {
      campo.addEventListener('input', function () { estado.comprobar = false; });
      campo.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') { e.preventDefault(); estado.comprobar = true; repinta(); }
      });
    }
    estado.i = Math.floor(Math.random() * BANCO.length);

    var repinta = live(node, out, function () {
      var src = BANCO[estado.i];
      var A = simpN(parse(src)), DA = simpN(D(A));
      var h = step(key('Differentiate this function: ') + TD('f(x)=' + tex(A)));
      h += step(note('Written in keyboard syntax: ') + '<code>' + src + '</code>');

      var resp = readS(node, 'r', '').replace(/\s/g, '');
      if (!resp || !estado.comprobar) {
        h += step('Type your answer in the field and press ' + key('Check') + ' (or Enter).');
        if (resp) {
          try { h += step('You are typing: ' + TD("f'(x)=" + tex(simpN(parse(resp))))); } catch (e) { }
        }
      } else {
        var AA;
        try { AA = simpN(parse(resp)); } catch (e) {
          h += warnStep('I don\'t understand your answer: ' + e.message);
          return h;
        }
        h += step('Your answer, interpreted: ' + TD("f'(x)=" + tex(AA)));
        var puntos = [0.7, 1.3, 2.1, 3.4, -0.6, -1.8, 4.2];
        var r = comparaEn(AA, fnOf(DA), puntos.filter(function (x) { return isFinite(ev(A, x)); }));
        if (r.filas.length === 0) {
          h += warnStep('I could not compare at any point: check the domain of your expression.');
        } else if (r.bien) {
          h += step(ok('Correct! ') + 'Your derivative matches the correct one at all tested points.');
        } else {
          h += warnStep(bad('Not yet. ') + 'It differs at ' + r.fallos + ' of the ' + r.filas.length +
            ' tested points. Look at the table to locate the error, and check if you have forgotten ' +
            'a sign, a coefficient or the ' + T('\\ln a') + ' of an exponential.');
        }
        if (r.filas.length) h += tbl(['Point', 'Your derivative', 'Correct one', 'Match?'], r.filas);
      }

      if (estado.ver) {
        h += step(key('Solution: ') + TD("f'(x)=" + dtex(DA)));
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
      'It is usually recited like this: ' + key('the derivative of the first times the second unchanged, plus the first unchanged times the derivative of the second') + '.',
      'Start with <code>x</code> and <code>cos(x)</code>: you get ' + T('\\cos x-x\\sin x') +
      '. This is solved example 12a from the book.',
      'Try <code>x^2+1</code> and <code>ln(x)</code>: you get ' + T('2x\\ln x+x+\\dfrac{1}{x}') + '.',
      'Try <code>exp(x)</code> and <code>sin(x)</code>, and then <code>sin(x)</code> and <code>cos(x)</code>.'
    ].concat(SINTAXIS),
      rowText('f', 'first factor f(x) =', 'x') +
      rowText('g', 'second factor g(x) =', 'cos(x)') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'x'), B = readF(node, 'g', 'cos(x)');
      var a = readN(node, 'a', 1);
      if (!A.dast || !B.dast) return errBox('one of the factors cannot be differentiated with the rules.');

      var H = simpN(mul(A.ast, B.ast)), DH = simpN(D(H));
      var h = step('Product: ' + TD('h(x)=\\left(' + A.tx + '\\right)\\cdot\\left(' + B.tx + '\\right)'));
      h += step(key('Step 1. ') + 'We identify the two factors: ' +
        TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += step(key('Step 2. ') + 'Differentiate each one separately: ' +
        TD("f'(x)=" + A.dtx + "\\qquad g'(x)=" + B.dtx));
      h += step(key('Step 3. ') + 'Substitute in the formula: ' +
        TD("h'(x)=\\underbrace{\\left(" + A.dtx + "\\right)\\cdot\\left(" + B.tx + "\\right)}_{f'\\cdot g}" +
        "+\\underbrace{\\left(" + A.tx + "\\right)\\cdot\\left(" + B.dtx + "\\right)}_{f\\cdot g'}"));
      h += destaca(T("h'(x)=" + dtex(DH)), 'product rule');

      var hv = ev(H, a), dv2 = isFinite(hv) ? ev(DH, a) : NaN;
      var apr = (ev(H, a + 1e-6) - ev(H, a - 1e-6)) / 2e-6;
      if (!isFinite(hv) || !isFinite(dv2)) {
        h += warnStep('At ' + T('x=' + qt(a)) + ' the product or its derivative is not defined: change the point.');
      } else {
        h += step('At ' + T('x=' + qt(a)) + ': ' + T('h(' + qt(a) + ')=' + nt(hv, 5)) +
          ' and ' + T("h'(" + qt(a) + ')=' + nt(dv2, 5)) + '.');
        h += step(note('Independent numerical check: ') + T(nt(apr, 6)) + '. ' +
          (isFinite(apr) && Math.abs(apr - dv2) < 1e-4 * (1 + Math.abs(dv2)) ? ok('It matches.') : bad('It does not match.')));
      }

      var sp = Math.max(2, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(H), color: '#2563eb' }, { f: fnOf(DH), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: hv, color: '#dc2626' }],
        caption: 'Product in blue, its derivative in dashed green.'
      });
      return h;
    });
  });

  /* ---------- Applet · Regla del cociente ---------- */

  reg('cocienteregla', function (node) {
    var out = shell(node, 'Applet · Quotient rule', [
      'The most feared one, mainly because of the order of the subtraction, which cannot be swapped.',
      TD("\\left[\\dfrac{f(x)}{g(x)}\\right]'=\\dfrac{f'(x)\\cdot g(x)-f(x)\\cdot g'(x)}{\\left[g(x)\\right]^{2}}"),
      'It is usually recited like this: ' + key('derivative of the numerator times the denominator unchanged, minus the numerator unchanged times the derivative of the denominator, all over the denominator squared') + '.',
      'Start with <code>exp(x)</code> over <code>x^2+1</code>: it is example 13a from the book.',
      'Try <code>x^2+x-3</code> over <code>x+1</code>, and <code>sqrt(x)</code> over <code>3x+4</code>.',
      'Try <code>x</code> over <code>x^2+1</code> and find where the derivative is zero: ' +
      'it comes out at ' + T('x=\\pm 1') + ', which is the horizontal tangents exercise in section 3.',
      key('The order of the subtraction matters') + '. If you swap it, the result changes sign and the exercise is wrong.'
    ].concat(SINTAXIS),
      rowText('f', 'numerator f(x) =', 'exp(x)') +
      rowText('g', 'denominator g(x) =', 'x^2+1') +
      row(mini('a', 'evaluate at x =', 2, 0.25))
    );

    live(node, out, function () {
      var A = readF(node, 'f', 'exp(x)'), B = readF(node, 'g', 'x^2+1');
      var a = readN(node, 'a', 2);
      if (!A.dast || !B.dast) return errBox('the numerator or the denominator cannot be differentiated with the rules.');
      if (Math.abs(B.f(a)) < 1e-12) {
        return errBox('the denominator is zero at ' + T('x=' + qt(a)) +
          '. The function does not exist there and cannot be differentiated. Change the point.');
      }

      var H = simpN(dv(A.ast, B.ast)), DH = simpN(D(H));
      var h = step('Quotient: ' + TD('h(x)=\\dfrac{' + A.tx + '}{' + B.tx + '}'));
      h += step(key('Step 1. ') + 'Numerator and denominator: ' +
        TD('f(x)=' + A.tx + '\\qquad g(x)=' + B.tx));
      h += step(key('Step 2. ') + 'Their derivatives: ' +
        TD("f'(x)=" + A.dtx + "\\qquad g'(x)=" + B.dtx));
      h += step(key('Step 3. ') + 'We substitute, taking care with the order of the subtraction: ' +
        TD("h'(x)=\\dfrac{\\left(" + A.dtx + "\\right)\\left(" + B.tx + "\\right)-\\left(" +
        A.tx + "\\right)\\left(" + B.dtx + "\\right)}{\\left(" + B.tx + "\\right)^{2}}"));
      h += destaca(T("h'(x)=" + dtex(DH)), 'quotient rule');

      var dv2 = isFinite(ev(H, a)) ? ev(DH, a) : NaN;
      var apr = (ev(H, a + 1e-6) - ev(H, a - 1e-6)) / 2e-6;
      if (!isFinite(dv2)) {
        h += warnStep('At ' + T('x=' + qt(a)) + ' the quotient or its derivative is not defined: change the point.');
      } else {
        h += step('At ' + T('x=' + qt(a)) + ': ' + T('h(' + qt(a) + ')=' + nt(ev(H, a), 5)) +
          ' and ' + T("h'(" + qt(a) + ')=' + nt(dv2, 5)) + '.');
        h += step(note('Numerical check: ') + T(nt(apr, 6)) + '. ' +
          (isFinite(apr) && Math.abs(apr - dv2) < 1e-4 * (1 + Math.abs(dv2)) ? ok('It matches.') : bad('It does not match.')));
        h += Math.abs(dv2) < 1e-9
          ? step('Here ' + T("h'(" + qt(a) + ')=0') + ': at this point swapping the subtraction would not change the result, but it would at any other.')
          : warnStep('If you had written the subtraction the wrong way round, you would get ' + T(nt(-dv2, 5)) +
            ' instead of ' + T(nt(dv2, 5)) + '. It is the most common mistake, and it completely changes ' +
            'the conclusions about monotonicity.');
      }

      h += step(note('A shortcut worth knowing: if the denominator is a number, you do not need this rule. ') +
        T("\\left[\\dfrac{f(x)}{5}\\right]'=\\dfrac{f'(x)}{5}") + note(', because dividing by 5 is multiplying by ') +
        T('\\tfrac{1}{5}') + note('.'));

      var sp = Math.max(2, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(H), color: '#2563eb' }, { f: fnOf(DH), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: ev(H, a), color: '#dc2626' }],
        caption: 'Quotient in blue, its derivative in dashed green.'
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
      'Change the evaluation point: at some isolated point both columns may give the same value, ' +
      'but that does not make the false rule valid: it fails at the other points.'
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
        'with ' + T("f'(x)=" + A.dtx) + ' and ' + T("g'(x)=" + B.dtx) + '.');

      function compara(bueno, malo) {
        var u = ev(bueno, a), v = ev(malo, a);
        if (!isFinite(u) || !isFinite(v)) return bad('does not exist at this point');
        if (Math.abs(u - v) < 1e-9 * (1 + Math.abs(u))) return chip('here they coincide by chance: ' + num(u, 4));
        return bad(num(u, 4) + ' versus ' + num(v, 4));
      }
      var us = ev(DS, a);
      h += tbl(['Operation', 'Correct derivative', 'What many write', 'At ' + T('x=' + qt(a))], [
        ['Sum ' + T('f+g'), T(dtex(DS)), T(dtex(bienS)), isFinite(us) ? ok('match: ' + num(us, 4)) : bad('does not exist at this point')],
        ['Product ' + T('f\\cdot g'), T(dtex(DP)), T(dtex(malP)), compara(DP, malP)],
        ['Quotient ' + T('f/g'), T(dtex(DQ)), T(dtex(malQ)), compara(DQ, malQ)]
      ]);

      h += step(ok('Sums: yes. ') + 'The derivative of a sum is the sum of the derivatives, and this follows ' +
        'directly from the definition, because the limit of a sum is the sum of the limits.');
      h += warnStep(bad('The product, no. ') + 'You have to use ' + T("f'g+fg'") +
        '. And the quotient requires ' + T("\\dfrac{f'g-fg'}{g^{2}}") + '. There\'s no shortcut.');

      h += step(key('A way to remember why. ') +
        'Think of the area of a rectangle with sides ' + T('f') + ' and ' + T('g') +
        '. If both sides grow, the area grows by ' + key('two strips') +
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
    var out = shell(node, 'Applet · Chain rule, layer by layer', [
      'Write the function ' + key('outer') + ' and the ' + key('inner') +
      '. In the outer one use ' + T('x') + ' as if it were ' + T('u') + ': the applet will do the substitution.',
      TD("\\left[g\\left(f(x)\\right)\\right]'=g'\\left(f(x)\\right)\\cdot f'(x)"),
      'Start with outer <code>cos(x)</code> and inner <code>x^4</code>: the composition is ' +
      T('\\cos x^{4}') + ' and the derivative ' + T('-4x^{3}\\sin x^{4}') + '. This is the example of the book.',
      'Try outer <code>sqrt(x)</code> and inner <code>3x+1</code>: you get ' +
      T('\\dfrac{3}{2\\sqrt{3x+1}}') + '. Compare with what you get without the chain rule and you will see the missing ' + T('3') + '.',
      'Try outer <code>exp(x)</code> and inner <code>7x-4</code>: you get ' + T('7e^{7x-4}') + '.',
      'Try outer <code>ln(x)</code> and inner <code>2x^3-5</code>: you get ' + T('\\dfrac{6x^{2}}{2x^{3}-5}') + '.',
      'The last row compares the derivative from the chain rule with the one from differentiating the composition directly. They must always match.'
    ].concat(SINTAXIS),
      rowText('g', 'outer g(u), written with x:', 'cos(x)') +
      rowText('f', 'inner f(x) =', 'x^4') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var G = readF(node, 'g', 'cos(x)'), F = readF(node, 'f', 'x^4');
      var a = readN(node, 'a', 1);
      if (!G.dast || !F.dast) return errBox('one of the two layers cannot be differentiated with the rules.');

      var COMP = simpN(subst(G.ast, F.ast));
      var DCOMP = simpN(D(COMP));
      var GPfx = simpN(subst(G.dast, F.ast));
      var CADENA = simpN(mul(GPfx, F.dast));

      var h = step(key('Step 1. ') + 'The two layers: ' +
        TD('g(u)=' + G.tx.replace(/x/g, 'u') + '\\qquad f(x)=' + F.tx));
      h += step(key('Step 2. ') + 'The composition, substituting ' + T('u') + ' by ' + T('f(x)') + ': ' +
        TD('g\\left(f(x)\\right)=' + dtex(COMP)));
      h += step(key('Step 3. ') + 'Differentiate each layer separately: ' +
        TD("g'(u)=" + G.dtx.replace(/x/g, 'u') + "\\qquad f'(x)=" + F.dtx));
      h += step(key('Step 4. ') + 'In ' + T("g'") + ' we replace ' + T('u') + ' by ' + T('f(x)') + ': ' +
        TD("g'\\left(f(x)\\right)=" + dtex(GPfx)));
      h += step(key('Step 5. ') + 'Multiply by the derivative of the inner function: ' +
        TD("\\left[g\\left(f(x)\\right)\\right]'=\\left(" + dtex(GPfx) + "\\right)\\cdot\\left(" + F.dtx + "\\right)"));
      h += destaca(T("\\left[g\\left(f(x)\\right)\\right]'=" + dtex(CADENA)), 'chain rule');

      var dentro = isFinite(ev(COMP, a));
      var v1 = dentro ? ev(CADENA, a) : NaN, v2 = dentro ? ev(DCOMP, a) : NaN;
      h += tbl(['Method of calculation', 'Expression', 'Value at ' + T('x=' + qt(a))], [
        ['Chain rule', T(dtex(CADENA)), isFinite(v1) ? key(T(nt(v1, 6))) : bad('does not exist')],
        ['Differentiating the composition directly', T(dtex(DCOMP)), isFinite(v2) ? key(T(nt(v2, 6))) : bad('does not exist')],
        ['Do they match?', '', !(isFinite(v1) && isFinite(v2)) ? chip('cannot be checked here') :
          Math.abs(v1 - v2) < 1e-6 * (1 + Math.abs(v2)) ? ok('yes') : bad('no')]
      ]);

      var sinCadena = ev(GPfx, a);
      if (!dentro || !isFinite(v1)) {
        h += warnStep('At ' + T('x=' + qt(a)) + ' the composition or its derivative is not defined: change the point.');
      } else if (Math.abs(sinCadena - v1) < 1e-9 * (1 + Math.abs(v1))) {
        h += step('At ' + T('x=' + qt(a)) + ' the factor ' + T("f'(x)") + ' does not change the value (here ' +
          T("f'(x)=1") + ' or the derivative is zero), but it does at other points: never leave it out.');
      } else {
        h += warnStep('The typical mistake is to forget the factor ' + T("f'(x)") + '. If you stopped at ' +
          T(dtex(GPfx)) + ', in ' + T('x=' + qt(a)) + ' you would get ' + T(nt(sinCadena, 5)) +
          ' instead of ' + T(nt(v1, 5)) + '. ' + key('The chain is not optional') + '.');
      }

      var sp = Math.max(1.5, Math.abs(a) * 1.5);
      h += plot({
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(COMP), color: '#2563eb' }, { f: fnOf(CADENA), color: '#059669', dash: '5 4' }],
        pts: [{ x: a, y: ev(COMP, a), color: '#dc2626' }],
        caption: 'Composition in blue, its derivative in dashed green.'
      });
      return h;
    });
  });

  /* ---------- Applet · Identificar las capas de una funcion ---------- */

  var NOMBRE = { sin: 'sine', sen: 'sine', cos: 'cosine', tan: 'tangent', tg: 'tangent', ln: 'natural logarithm',
    log: 'common logarithm', log10: 'common logarithm', sqrt: 'square root', raiz: 'square root', exp: 'exponential',
    abs: 'absolute value', asin: 'arcsine', acos: 'arccosine', atan: 'arctangent', arctg: 'arctangent' };

  function capas(ast) {
    var lista = [], cur = ast, g = 0;
    while (g++ < 12) {
      if (cur.k === 'f') {
        lista.push({ d: NOMBRE[cur.n] || 'function ' + cur.n, nodo: cur });
        cur = cur.a;
      } else if (cur.k === '^' && cur.b.k === 'n') {
        lista.push({ d: 'power with exponent ' + (cur.b.s ? '$' + cur.b.s + '$' : qt(cur.b.v)), nodo: cur });
        cur = cur.a;
      } else if (cur.k === '^' && cur.a.k === 'n') {
        lista.push({ d: 'exponential with base ' + (cur.a.s ? '$' + cur.a.s + '$' : qt(cur.a.v)), nodo: cur });
        cur = cur.b;
      } else break;
    }
    return { lista: lista, nucleo: cur };
  }

  reg('cadenacapas', function (node) {
    var out = shell(node, 'Applet · How many layers does this function have?', [
      'Before differentiating you need to ' + key('read') + ' the function: know which one is the main function and what its argument is. ' +
      'This applet takes it apart for you.',
      'It starts with <code>cos(x^2)</code>: two layers, cosine on the outside and square on the inside.',
      'Try <code>sqrt(sin(x))</code>: root outside, sine inside.',
      'Try <code>ln(sin(x)^2)</code>: ' + key('three') + ' layers. This is example 6.16 of the theory notes.',
      'Try <code>(x^3-2x)^4</code>: the outer layer is a power, not a named function.',
      'Mind the difference: <code>cos(x)*ln(x)</code> is a ' + key('product') +
      ', and <code>cos(ln(x))</code> is a ' + key('composition') + '. They are not differentiated the same way.'
    ].concat(SINTAXIS),
      rowText('f', 'f(x) =', 'ln(sin(x)^2)') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var F = readF(node, 'f', 'ln(sin(x)^2)');
      var a = readN(node, 'a', 1);
      var K = capas(F.ast);

      var h = step('Function: ' + TD('f(x)=' + F.tx));

      var esX = K.nucleo.k === 'x';
      var total = K.lista.length + (esX ? 0 : 1);
      if (K.lista.length === 0 || total < 2) {
        h += step(note('This function is not a composition: it is elementary, or a sum, a product, or a quotient. ') +
          'The chain rule is not needed here: the table and the previous rules are enough.');
      } else {
        h += step('It is a composition of ' + key(total + ' layers') + ', from outside to inside:');
        var filas = K.lista.map(function (c, i) {
          return [String(i + 1) + '.', c.d, T(tex(c.nodo))];
        });
        if (!esX) filas.push([String(K.lista.length + 1) + '.', 'inner function', T(tex(K.nucleo))]);
        h += tbl(['Order', 'What it is', 'Expression at that level'], filas);
        h += step(note('You differentiate from the outside in, multiplying all the derivatives together. ') +
          'Each layer adds a factor to the final product.');
      }

      if (F.dtx) {
        h += destaca(T("f'(x)=" + F.dtx), 'full derivative');
        var dv3 = F.df(a);
        h += isFinite(F.f(a)) && isFinite(dv3)
          ? step('At ' + T('x=' + qt(a)) + ' equals ' + T(nt(dv3, 6)) + '. ' +
            note('Numerical check: ') + T(nt((F.f(a + 1e-6) - F.f(a - 1e-6)) / 2e-6, 6)) + '.')
          : warnStep('At ' + T('x=' + qt(a)) + ' the function is not defined or not differentiable.');
      } else {
        h += warnStep('I cannot differentiate this expression with the rules: ' + (F.derr || ''));
      }

      h += step(key('Reading tip. ') + 'Always ask yourself: if you had to evaluate this function ' +
        'at ' + T('x=2') + ' with a calculator, ' + key('which key would you press last?') +
        ' That is the outer layer, and that is where you start differentiating.');
      return h;
    });
  });

  /* ---------- Applet · Derivacion logaritmica ---------- */

  reg('logaritmica', function (node) {
    var out = shell(node, 'Applet · Logarithmic differentiation', [
      'For functions of the type ' + T('y=u(x)^{v(x)}') + ', with a variable in the base ' + key('and') +
      ' in the exponent. There is no direct rule worth memorizing: you take logarithms.',
      'The procedure has five steps, and the applet shows them all with your functions.',
      'Start with base <code>2x</code> and exponent <code>x+5</code>: it is example 6.18 from the notes.',
      'Try base <code>sin(x)</code> and exponent <code>x^3-2</code>, example 6.19.',
      'Try base <code>x</code> and exponent <code>x</code>: the famous ' + T('x^{x}') +
      ', whose derivative is ' + T('x^{x}\\left(\\ln x+1\\right)') + '.',
      'The advantage is not the formula: it turns a complicated power into a ' + key('product') +
      ', which you already know how to differentiate.'
    ].concat(SINTAXIS),
      rowText('u', 'base u(x) =', '2x') +
      rowText('v', 'exponent v(x) =', 'x+5') +
      row(mini('a', 'evaluate at x =', 1, 0.25))
    );

    live(node, out, function () {
      var U = readF(node, 'u', '2x'), V = readF(node, 'v', 'x+5');
      var a = readN(node, 'a', 1);
      if (!U.dast || !V.dast) return errBox('the base or the exponent cannot be differentiated with the rules.');

      var Y = simpN(pw(U.ast, V.ast));
      var DY = simpN(D(Y));
      var corchete = simpN(add(mul(V.dast, fnode('ln', U.ast)), dv(mul(V.ast, U.dast), U.ast)));

      var h = step('Function: ' + TD('y=\\left(' + U.tx + '\\right)^{' + V.tx + '}'));
      h += step(key('Step 1. ') + 'We take logarithms of both sides: ' +
        TD('\\ln y=\\ln\\left(' + U.tx + '\\right)^{' + V.tx + '}'));
      h += step(key('Step 2. ') + 'We bring the exponent down using the property ' + T('\\ln u^{v}=v\\ln u') + ': ' +
        TD('\\ln y=\\left(' + V.tx + '\\right)\\cdot\\ln\\left(' + U.tx + '\\right)'));
      h += step(key('Step 3. ') + 'Differentiate both sides. On the left the chain rule applies; ' +
        'on the right, the product rule: ' +
        TD("\\dfrac{y'}{y}=\\left(" + V.dtx + "\\right)\\ln\\left(" + U.tx + "\\right)+\\left(" +
        V.tx + "\\right)\\cdot\\dfrac{" + U.dtx + "}{" + U.tx + "}"));
      h += step(key('Step 4. ') + 'We solve for ' + T("y'") + ' multiplying by ' + T('y') + ': ' +
        TD("y'=\\left[" + dtex(corchete) + "\\right]\\cdot\\left(" + U.tx + "\\right)^{" + V.tx + "}"));
      h += destaca(T("y'=" + dtex(DY)), 'by logarithmic differentiation');

      var v1 = ev(DY, a), v2 = ev(corchete, a) * ev(Y, a);
      var apr = (ev(Y, a + 1e-6) - ev(Y, a - 1e-6)) / 2e-6;
      h += tbl(['Method', 'Value at ' + T('x=' + qt(a))], [
        ['Logarithmic derivation', key(T(nt(v2, 6)))],
        ['Direct symbolic derivative', key(T(nt(v1, 6)))],
        ['Numerical calculation', T(nt(apr, 6))],
        ['Do all three match?', isFinite(v1) && isFinite(v2) && isFinite(apr) &&
          Math.abs(v1 - v2) < 1e-5 * (1 + Math.abs(v1)) &&
          Math.abs(v1 - apr) < 1e-3 * (1 + Math.abs(v1)) ? ok('yes') : bad('check the domain at that point')]
      ]);

      if (U.f(a) <= 0) {
        h += warnStep('At ' + T('x=' + qt(a)) + ' the base equals ' + T(nt(U.f(a), 4)) +
          ', which is not positive. The logarithm does not exist there, so neither does this method. ' +
          'Change the evaluation point.');
      }

      h += step(note('When this method is needed. ') + 'Only if there is ' + key('the variable both in the exponent and in the base') +
        ' at the same time. If the exponent is a number, use the power rule; if the base is a number, ' +
        'the exponential rule. This method is for the mixed case.');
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
      'Confusion between product and composition is by far the most expensive mistake in this topic, ' +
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
        var ve = ev(E, a), vd = isFinite(ve) ? ev(DE, a) : NaN;
        return [nombre, T(dtex(E)), T(dtex(DE)),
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
        xmin: a - sp, xmax: a + sp,
        curves: [{ f: fnOf(P), color: '#2563eb' }, { f: fnOf(C1), color: '#059669' },
        { f: fnOf(C2), color: '#b45309', dash: '5 4' }],
        caption: 'Blue the product, green ' + T('f\\circ g') + ', dashed orange ' + T('g\\circ f') + '.'
      });
      return h;
    });
  });

  console.info('[derivatives] der-applets-extra.js loaded: 16 registered applets.');
})();

