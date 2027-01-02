/* =====================================================================
   int8-applets-b.js · Tema 8 Integrales · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/integrales/assets/int8-applets-b.js

   Applets de los apartados 8.6 a 8.11. Usa el núcleo window.INT8 de
   int8-applets.js, que debe cargarse antes.

   Los cálculos con polinomios se hacen con fracciones exactas.

   El mismo archivo sirve para los tres idiomas: el texto se elige con
   t(castellano, catalán, inglés) según <html lang>. Si se cambia algo,
   hay que copiar el archivo a las tres carpetas (es, ca, en).

   Sin OJS, sin CDN y sin dependencias externas. KaTeX local.
   ===================================================================== */
(function () {
  'use strict';
  var M = window.INT8;
  if (!M) return;
  var R = M.registry,
      t = M.t, esc = M.esc, nu = M.nu, k = M.k, K = M.K, KD = M.KD,
      tex = M.tex, escribe = M.escribe, F = M.F, fr = M.fr, add = M.add, neg = M.neg,
      sub = M.sub, mul = M.mul, div = M.div, val = M.val, sg = M.sg, esCero = M.esCero,
      ft = M.ft, trim = M.trim, poli = M.poli, grado = M.grado, nulo = M.nulo, ev = M.ev,
      evn = M.evn, padd = M.padd, pneg = M.pneg, psub = M.psub, pt = M.pt, inf = M.inf,
      grafica = M.grafica, shell = M.shell, resultado = M.resultado, tarjeta = M.tarjeta, nota = M.nota, aviso = M.aviso,
      bien = M.bien, mal = M.mal, kvs = M.kvs, tabla = M.tabla, pasos = M.pasos, preset = M.preset,
      quiz = M.quiz, par = M.par, prim = M.prim, integralEx = M.integralEx, xIgual = M.xIgual, ceros = M.ceros,
      punto_ = M.punto_, recintos = M.recintos, conAprox = M.conAprox, rangoVals = M.rangoVals, compila = M.compila, esPrimitiva = M.esPrimitiva,
      coef = M.coef, derivada = M.derivada, resultadoPot = M.resultadoPot, CERO = M.CERO, COL = M.COL, SEP = M.SEP;


  function chipsB(L) {
    return { type: 'presets', list: L.map(function (o) {
      return { label: o.l, apply: function (ctl) { preset(o.v)(ctl); } };
    }) };
  }
  var AY = t('Coeficientes de <b>mayor a menor grado</b>, separados por espacios: <code>1 0 -3 0</code> es $x^3-3x$.',
    'Coeficients de <b>major a menor grau</b>, separats per espais: <code>1 0 -3 0</code> és $x^3-3x$.',
    'Coefficients from <b>highest to lowest degree</b>, separated by spaces: <code>1 0 -3 0</code> is $x^3-3x$.');
  function masK(p) { return nulo(p) ? 'k' : pt(p) + '+k'; }
  function fun(p) { return function (x) { return evn(p, x); }; }
  /* límites de integración: fracciones escritas por el alumno */
  function limites(va, vb) {
    var a = fr(va, 'a'), b = fr(vb, 'b');
    if (val(a) >= val(b)) throw Error(t('a tiene que ser menor que b.', 'a ha de ser més petit que b.', 'a must be smaller than b.'));
    if (val(b) - val(a) > 40) throw Error(t('El intervalo es demasiado largo para dibujarlo.', 'L’interval és massa llarg per dibuixar-lo.', 'The interval is too long to draw.'));
    return [punto_(a), punto_(b)];
  }
  function corch(F_, a, b) { return '\\left[' + F_ + '\\right]_{' + a + '}^{' + b + '}'; }
  function resta(u, v) { return u + '-' + (v.charAt(0) === '-' ? '\\left(' + v + '\\right)' : v); }
  function tv(P, c) { return c.ex ? ft(ev(P, c.ex)) : k(evn(P, c.v), 4); }
  function u2() { return '\\text{ u}^2'; }

  /* ==================================================================
     8.6 · Primitivas con condiciones
     ================================================================== */
  R.condicion = function (node) {
    shell(node, t('La primitiva que pasa por un punto', 'La primitiva que passa per un punt', 'The primitive through a point'),
      t('Escribe $f\'(x)$ (la derivada) y un punto $(x_0,y_0)$ de la gráfica de $f$. ', 'Escriu $f\'(x)$ (la derivada) i un punt $(x_0,y_0)$ de la gràfica de $f$. ', 'Type $f\'(x)$ (the derivative) and a point $(x_0,y_0)$ on the graph of $f$. ') + AY, [
      { id: 'D', label: 'f\'(x)', type: 'text', value: '3 -6 0' },
      { id: 'x0', label: '$x_0$', type: 'text', value: 2 },
      { id: 'y0', label: '$y_0$', type: 'text', value: 1 },
      chipsB([
        { l: "f' = 3x² − 6x, (2, 1)", v: { D: '3 -6 0', x0: 2, y0: 1 } },
        { l: "f' = 2x − 4, (1, 0)", v: { D: '2 -4', x0: 1, y0: 0 } },
        { l: "f' = x² − 1, (3, 5)", v: { D: '1 0 -1', x0: 3, y0: 5 } },
        { l: "f' = 4x³ + 1, (−1, 2)", v: { D: '4 0 0 1', x0: -1, y0: 2 } }])
    ], function (v) {
      var D = poli(v.D, 'f\''), x0 = fr(v.x0, 'x0'), y0 = fr(v.y0, 'y0');
      if (grado(D) > 3) throw Error(t('Usa como máximo grado 3.', 'Fes servir com a màxim grau 3.', 'Use degree 3 at most.'));
      if (Math.abs(val(x0)) > 10 || Math.abs(val(y0)) > 100) throw Error(t('Usa un punto más cercano al origen.', 'Fes servir un punt més a prop de l’origen.', 'Use a point closer to the origin.'));
      var P = prim(D), Px = ev(P, x0), kk = sub(y0, Px), f = padd(P, [kk]);
      var c0 = val(x0), X = [Math.min(-3, c0 - 2), Math.max(3, c0 + 2)];
      var Y = rangoVals([fun(f)], c0 - 2, c0 + 2), segs = [-6, -3, 3, 6].map(function (j) {
        return { f: function (x) { return evn(f, x) + j; }, color: '#c5cfda', w: 1.4 };
      });
      segs.push({ f: fun(f), w: 3 });
      var kTex = sg(kk) === 0 ? '' : (sg(kk) > 0 ? '+' : '-') + ft(F(Math.abs(kk.n), kk.d));
      return pasos([
        '<b>' + t('Integrar: todas las primitivas.', 'Integrar: totes les primitives.', 'Integrate: all primitives.') + '</b>' +
          KD('f(x)=\\int\\left(' + pt(D) + '\\right)dx=' + masK(P)),
        '<b>' + t('Imponer el punto.', 'Imposar el punt.', 'Use the point.') + '</b> ' + K('f(' + ft(x0) + ')=' + ft(y0)) +
          KD(sg(Px) === 0 ? 'k=' + ft(kk) : ft(Px) + '+k=' + ft(y0) + '\\;\\Rightarrow\\; k=' + ft(kk)),
        '<b>' + t('Respuesta.', 'Resposta.', 'Answer.') + '</b> ' + K('f(x)=' + (nulo(P) ? ft(kk) : pt(P) + kTex))
      ]) + grafica({ x0: X[0], x1: X[1], y0: Math.min(Y[0], val(y0) - 2), y1: Math.max(Y[1], val(y0) + 2), segs: segs,
        pts: [{ x: c0, y: val(y0), color: COL.naranja }],
        pie: t('De toda la familia (en gris), solo la azul pasa por el punto naranja.', 'De tota la família (en gris), només la blava passa pel punt taronja.', 'Of the whole family (grey), only the blue curve goes through the orange point.') });
    });
  };

  R.beneficio = function (node) {
    shell(node, t('Del beneficio marginal al beneficio', 'Del benefici marginal al benefici', 'From marginal profit to profit'),
      t('El beneficio marginal es $R\'(x)=A-Bx$ (€ por unidad de más). Se sabe que vendiendo $x_0$ pares se ganan $R(x_0)$ euros. ¿Cuál es la función beneficio?',
        'El benefici marginal és $R\'(x)=A-Bx$ (€ per unitat de més). Se sap que venent $x_0$ parells es guanyen $R(x_0)$ euros. Quina és la funció benefici?',
        'The marginal profit is $R\'(x)=A-Bx$ (€ per extra unit). Selling $x_0$ pairs earns $R(x_0)$ euros. What is the profit function?'), [
      { id: 'A', label: 'A', type: 'range', min: 40, max: 160, step: 10, value: 100 },
      { id: 'B', label: 'B', type: 'range', min: 1, max: 5, step: 1, value: 2 },
      { id: 'x0', label: '$x_0$', type: 'range', min: 5, max: 30, step: 5, value: 10 },
      { id: 'y0', label: '$R(x_0)$', type: 'range', min: 0, max: 1500, step: 100, value: 700 }
    ], function (v) {
      var A = Number(v.A), B = Number(v.B), x0 = Number(v.x0), y0 = Number(v.y0);
      var P = [F(-B, 2), F(A), CERO], Px = ev(P, F(x0)), kk = sub(F(y0), Px), f = padd(P, [kk]);
      var xm_ = F(A, B), ym = ev(f, xm_), X1 = val(xm_) * 2, f_ = fun(f);
      var Y = rangoVals([f_], 0, X1);
      return KD('R(x)=\\int(' + A + '-' + (B === 1 ? '' : B) + 'x)\\,dx=' + pt(P) + '+k') +
        KD('R(' + x0 + ')=' + y0 + '\\;\\Rightarrow\\; k=' + ft(kk) + '\\;\\Rightarrow\\; R(x)=' + pt(f)) +
        kvs([[t('Máximo en', 'Màxim a', 'Maximum at'), 'x = ' + nu(val(xm_), 2)], [t('Beneficio máximo', 'Benefici màxim', 'Maximum profit'), nu(val(ym), 2) + ' €']]) +
        nota(t('El máximo está donde el beneficio marginal es 0: ', 'El màxim és on el benefici marginal és 0: ', 'The maximum is where the marginal profit is 0: ') + K('R\'(x)=0\\Rightarrow x=' + ft(xm_)) + '.') +
        grafica({ x0: -X1 * 0.06, x1: X1 * 1.04, y0: Y[0], y1: Y[1], segs: [{ f: f_, a: 0, b: X1 }],
          pts: [{ x: x0, y: y0, color: COL.naranja }, { x: val(xm_), y: val(ym), color: COL.rojo }],
          pie: t('Naranja: el dato conocido. Rojo: el máximo.', 'Taronja: la dada coneguda. Vermell: el màxim.', 'Orange: the known data. Red: the maximum.') });
    });
  };

  /* ==================================================================
     8.7 · Integral definida: rectángulos y propiedades
     ================================================================== */
  var RIEMANN = {
    slide: { f: function (x) { return x * x / 2 + 1; }, a: 0, b: 2, I: 10 / 3, tex: '\\dfrac{x^2}{2}+1', ex: '\\dfrac{10}{3}' },
    cuad: { f: function (x) { return x * x; }, a: 0, b: 3, I: 9, tex: 'x^2', ex: '9' },
    dec: { f: function (x) { return 4 - x * x; }, a: 0, b: 2, I: 16 / 3, tex: '4-x^2', ex: '\\dfrac{16}{3}' },
    inv: { f: function (x) { return 1 / x; }, a: 1, b: 3, I: Math.log(3), tex: '\\dfrac1x', ex: '\\ln 3' }
  };
  R.riemann = function (node) {
    shell(node, t('Rectángulos cada vez más estrechos', 'Rectangles cada vegada més estrets', 'Thinner and thinner rectangles'),
      t('Aumenta el número de rectángulos $n$: la suma por defecto y la suma por exceso se acercan al área exacta.',
        'Augmenta el nombre de rectangles $n$: la suma per defecte i la suma per excés s’acosten a l’àrea exacta.',
        'Increase the number of rectangles $n$: the lower sum and the upper sum approach the exact area.'), [
      { id: 'fun', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'slide', options: [
        { value: 'slide', label: 'x²/2 + 1  [0, 2]' }, { value: 'cuad', label: 'x²  [0, 3]' }, { value: 'dec', label: '4 − x²  [0, 2]' }, { value: 'inv', label: '1/x  [1, 3]' }] },
      { id: 'n', label: 'n', type: 'range', min: 1, max: 60, step: 1, value: 4 }
    ], function (v) {
      var D = RIEMANN[v.fun], n = Number(v.n), h = (D.b - D.a) / n, inf = 0, sup = 0, rects = [], i;
      for (i = 0; i < n; i++) {
        var u = D.a + i * h, y1 = D.f(u), y2 = D.f(u + h), lo = Math.min(y1, y2), hi = Math.max(y1, y2);
        inf += lo * h; sup += hi * h;
        rects.push({ a: u, b: u + h, h: hi, fill: '#f6c98a' });
        rects.push({ a: u, b: u + h, h: lo, fill: '#9cc3ea' });
      }
      var top = Math.max(D.f(D.a), D.f(D.b));
      return tabla([t('n', 'n', 'n'), t('Por defecto (azul)', 'Per defecte (blau)', 'Lower (blue)'), t('Área exacta', 'Àrea exacta', 'Exact area'), t('Por exceso (azul + naranja)', 'Per excés (blau + taronja)', 'Upper (blue + orange)')],
        [[String(n), nu(inf, 4), K(D.ex === k(D.I, 4) ? D.ex : D.ex + '\\approx ' + k(D.I, 4)), nu(sup, 4)]]) +
        KD('\\text{' + t('Diferencia', 'Diferència', 'Difference') + '}=' + k(sup - inf, 4)) +
        grafica({ x0: D.a - 0.3, x1: D.b + 0.3, y0: -top * 0.1, y1: top * 1.12, rects: rects, segs: [{ f: D.f, a: D.a, b: D.b }],
          pie: K('f(x)=' + D.tex) });
    });
  };

  R.quizProp = function (node) {
    var D = function (s) { return KD(s); };
    var datos_ = '\\int_1^4 f=6,\\quad\\int_4^7 f=-2,\\quad\\int_1^4 g=5';
    quiz(node, t('Usa las propiedades', 'Fes servir les propietats', 'Use the properties'),
      t('Sabemos que ', 'Sabem que ', 'We know that ') + '$' + datos_ + '$. ' + t('Calcula sin conocer $f$ ni $g$.', 'Calcula sense conèixer $f$ ni $g$.', 'Compute without knowing $f$ or $g$.'), [], [
        { q: K('\\int_1^7 f'), ops: ['8', '4', '−8'], ok: 1, por: t('Aditividad: ', 'Additivitat: ', 'Additivity: ') + K('6+(-2)=4') + '.' },
        { q: K('\\int_7^4 f'), ops: ['−2', '0', '2'], ok: 2, por: t('Al intercambiar los límites cambia el signo.', 'En intercanviar els límits canvia el signe.', 'Swapping the limits changes the sign.') },
        { q: K('\\int_1^4 (2f-3g)'), ops: ['−3', '27', '3'], ok: 0, por: K('2\\cdot 6-3\\cdot 5=-3') + '.' },
        { q: K('\\int_4^4 g'), ops: ['5', '0', '1'], ok: 1, por: t('Si los límites coinciden no hay área.', 'Si els límits coincideixen no hi ha àrea.', 'With equal limits there is no area.') },
        { q: K('\\int_1^4 (f+1)'), ops: ['7', '9', '6'], ok: 1, por: K('\\int_1^4 f+\\int_1^4 1=6+3=9') + '.' }
      ]);
  };

  /* ==================================================================
     8.8 · Regla de Barrow
     ================================================================== */
  R.barrow = function (node) {
    shell(node, t('Barrow paso a paso', 'Barrow pas a pas', 'Barrow step by step'),
      t('Calcula $\\displaystyle\\int_a^b f(x)\\,dx$ de un polinomio. ', 'Calcula $\\displaystyle\\int_a^b f(x)\\,dx$ d’un polinomi. ', 'Compute $\\displaystyle\\int_a^b f(x)\\,dx$ for a polynomial. ') + AY, [
      { id: 'P', label: 'f(x)', type: 'text', value: '-2 1 -1' },
      { id: 'a', label: 'a', type: 'text', value: 1 }, { id: 'b', label: 'b', type: 'text', value: 5 },
      chipsB([
        { l: '−2x² + x − 1 en [1, 5]', v: { P: '-2 1 -1', a: 1, b: 5 } },
        { l: 'x − 2 en [2, 5]', v: { P: '1 -2', a: 2, b: 5 } },
        { l: '6 − 2x en [−1, 2]', v: { P: '-2 6', a: -1, b: 2 } },
        { l: 'x² − 1 en [0, 2]', v: { P: '1 0 -1', a: 0, b: 2 } }])
    ], function (v) {
      var p = poli(v.P, 'f'), L = limites(v.a, v.b), a = L[0], b = L[1];
      if (grado(p) > 4) throw Error(t('Usa como máximo grado 4.', 'Fes servir com a màxim grau 4.', 'Use degree 4 at most.'));
      var P = prim(p), Fa = ev(P, a.ex), Fb = ev(P, b.ex), I = sub(Fb, Fa);
      var r = recintos(p, a, b), neg_ = r.partes.some(function (z) { return z.v < 0; }), pos = r.partes.some(function (z) { return z.v > 0; });
      var Ft = nulo(P) ? '0' : pt(P), Y = rangoVals([fun(p)], a.v, b.v), m = (b.v - a.v) * 0.25;
      var h = pasos([
        '<b>' + t('Primero. Continuidad.', 'Primer. Continuïtat.', 'First. Continuity.') + '</b> ' + t('Es un polinomio: es continua en ', 'És un polinomi: és contínua a ', 'It is a polynomial, so it is continuous on ') + K('[' + a.tex + SEP + b.tex + ']') + '.',
        '<b>' + t('Segundo. Una primitiva.', 'Segon. Una primitiva.', 'Second. A primitive.') + '</b> ' + K('F(x)=' + Ft),
        '<b>' + t('Tercero. Valores en los límites.', 'Tercer. Valors als límits.', 'Third. Values at the limits.') + '</b> ' + K('F(' + a.tex + ')=' + ft(Fa)) + ', ' + K('F(' + b.tex + ')=' + ft(Fb)),
        '<b>' + t('Cuarto. Restar.', 'Quart. Restar.', 'Fourth. Subtract.') + '</b>' + KD('\\int_{' + a.tex + '}^{' + b.tex + '}\\left(' + pt(p) + '\\right)dx=' + resta(ft(Fb), ft(Fa)) + '=' + conAprox(I, val(I)))
      ]);
      if (neg_ && pos) h += aviso(t('Ojo: $f$ cambia de signo, así que este número <b>no es el área</b>: las partes negativas restan.', 'Compte: $f$ canvia de signe, així que aquest nombre <b>no és l’àrea</b>: les parts negatives resten.', 'Careful: $f$ changes sign, so this number is <b>not the area</b>: negative parts subtract.'));
      else if (neg_) h += nota(t('La integral es negativa porque la gráfica está debajo del eje $X$. El área es su valor absoluto.', 'La integral és negativa perquè la gràfica és sota l’eix $X$. L’àrea és el seu valor absolut.', 'The integral is negative because the graph is below the $X$ axis. The area is its absolute value.'));
      return h + grafica({ x0: a.v - m, x1: b.v + m, y0: Y[0], y1: Y[1], segs: [{ f: fun(p) }], areas: [{ f: fun(p), a: a.v, b: b.v, signo: true }],
        pie: pos && neg_ ? t('Azul: suma. Rojo: resta.', 'Blau: suma. Vermell: resta.', 'Blue: adds. Red: subtracts.') : neg_ ? t('Rojo: la parte bajo el eje, que resta.', 'Vermell: la part sota l’eix, que resta.', 'Red: the part below the axis, which subtracts.') : t('Azul: la parte sobre el eje, que suma.', 'Blau: la part sobre l’eix, que suma.', 'Blue: the part above the axis, which adds.') });
    });
  };

  R.vabs = function (node) {
    shell(node, t('Integrales con valor absoluto', 'Integrals amb valor absolut', 'Integrals with absolute value'),
      t('Calcula $\\displaystyle\\int_a^b\\big(q(x)\\pm|p(x)|\\big)\\,dx$ separando por los puntos donde $p(x)=0$. ', 'Calcula $\\displaystyle\\int_a^b\\big(q(x)\\pm|p(x)|\\big)\\,dx$ separant pels punts on $p(x)=0$. ', 'Compute $\\displaystyle\\int_a^b\\big(q(x)\\pm|p(x)|\\big)\\,dx$ by splitting where $p(x)=0$. ') + AY, [
      { id: 'q', label: 'q(x)', type: 'text', value: '2 0' },
      { id: 's', label: '±', type: 'select', value: '-1', options: [{ value: '1', label: '+' }, { value: '-1', label: '−' }] },
      { id: 'p', label: 'p(x)', type: 'text', value: '1 -2' },
      { id: 'a', label: 'a', type: 'text', value: 1 }, { id: 'b', label: 'b', type: 'text', value: 4 },
      chipsB([
        { l: '2x − |x − 2| en [1, 4]', v: { q: '2 0', s: '-1', p: '1 -2', a: 1, b: 4 } },
        { l: '|x − 1| en [0, 3]', v: { q: '0', s: '1', p: '1 -1', a: 0, b: 3 } },
        { l: '|x² − 4| en [0, 3]', v: { q: '0', s: '1', p: '1 0 -4', a: 0, b: 3 } },
        { l: '|x² − 2x| en [−1, 3]', v: { q: '0', s: '1', p: '1 -2 0', a: -1, b: 3 } }])
    ], function (v) {
      var q = poli(v.q, 'q'), p = poli(v.p, 'p'), s = Number(v.s), L = limites(v.a, v.b), a = L[0], b = L[1];
      if (grado(p) > 2 || grado(q) > 2) throw Error(t('Usa como máximo grado 2.', 'Fes servir com a màxim grau 2.', 'Use degree 2 at most.'));
      var r = recintos(p, a, b), total = 0, totalEx = CERO, trozos = [], ints = [], i;
      for (i = 0; i < r.partes.length; i++) {
        var z = r.partes[i], mid = (z.a.v + z.b.v) / 2, signo = evn(p, mid) < 0 ? -1 : 1;
        var g = padd(q, s * signo > 0 ? p : pneg(p)), G = prim(g), ex = null, val_;
        if (z.a.ex && z.b.ex) { ex = sub(ev(G, z.b.ex), ev(G, z.a.ex)); val_ = val(ex); } else val_ = evn(G, z.b.v) - evn(G, z.a.v);
        total += val_; totalEx = totalEx && ex ? add(totalEx, ex) : null;
        trozos.push((nulo(g) ? '0' : pt(g)) + ' & \\text{' + t('si', 'si', 'if') + ' }' + z.a.tex + '\\leq x' + (i + 1 < r.partes.length ? '<' : '\\leq ') + z.b.tex);
        ints.push('\\int_{' + z.a.tex + '}^{' + z.b.tex + '}\\left(' + (nulo(g) ? '0' : pt(g)) + '\\right)dx=' + (ex ? ft(ex) : k(val_, 4)));
      }
      var fx_ = function (x) { return evn(q, x) + s * Math.abs(evn(p, x)); };
      var Y = rangoVals([fx_], a.v, b.v), m = (b.v - a.v) * 0.2;
      return pasos([
        '<b>' + t('Dónde se anula lo de dentro.', 'On s’anul·la el de dins.', 'Where the inside is zero.') + '</b> ' +
          (r.cortes.length ? r.cortes.map(function (c) { return K(xIgual(c)); }).join(', ') : t('En ningún punto del interior del intervalo.', 'En cap punt de l’interior de l’interval.', 'Nowhere inside the interval.')),
        '<b>' + t('Escribir a trozos.', 'Escriure a trossos.', 'Write as a piecewise function.') + '</b>' + KD('f(x)=\\begin{cases}' + trozos.join('\\\\') + '\\end{cases}'),
        '<b>' + t('Barrow en cada trozo.', 'Barrow a cada tros.', 'Barrow on each piece.') + '</b>' + ints.map(KD).join(''),
        '<b>' + t('Sumar.', 'Sumar.', 'Add.') + '</b>' + KD('\\int_{' + a.tex + '}^{' + b.tex + '}f(x)\\,dx=' + conAprox(totalEx, total))
      ]) + grafica({ x0: a.v - m, x1: b.v + m, y0: Y[0], y1: Y[1], segs: [{ f: fx_ }], areas: [{ f: fx_, a: a.v, b: b.v, signo: true }],
        pts: r.cortes.map(function (c) { return { x: c.v, y: fx_(c.v), color: COL.naranja }; }) });
    });
  };

  R.constante = function (node) {
    shell(node, t('Hallar la constante k', 'Trobar la constant k', 'Finding the constant k'),
      t('Halla $k$ para que $\\displaystyle\\int_a^b\\big(k\\,p(x)+q(x)\\big)\\,dx=V$. ', 'Troba $k$ perquè $\\displaystyle\\int_a^b\\big(k\\,p(x)+q(x)\\big)\\,dx=V$. ', 'Find $k$ so that $\\displaystyle\\int_a^b\\big(k\\,p(x)+q(x)\\big)\\,dx=V$. ') + AY, [
      { id: 'p', label: 'p(x)', type: 'text', value: '1 0 2' }, { id: 'q', label: 'q(x)', type: 'text', value: '0' },
      { id: 'a', label: 'a', type: 'text', value: 0 }, { id: 'b', label: 'b', type: 'text', value: 1 }, { id: 'V', label: 'V', type: 'text', value: 1 },
      chipsB([
        { l: 'k(x² + 2), V = 1', v: { p: '1 0 2', q: '0', a: 0, b: 1, V: 1 } },
        { l: '3kx² − 1, V = 2', v: { p: '3 0 0', q: '-1', a: 0, b: 1, V: 2 } },
        { l: 'kx, [1, 3], V = 12', v: { p: '1 0', q: '0', a: 1, b: 3, V: 12 } }])
    ], function (v) {
      var p = poli(v.p, 'p'), q = poli(v.q, 'q'), L = limites(v.a, v.b), a = L[0], b = L[1], V = fr(v.V, 'V');
      var Ip = integralEx(p, a.ex, b.ex), Iq = integralEx(q, a.ex, b.ex);
      if (esCero(Ip)) return mal(t('La integral de $p$ es 0: $k$ no influye en el resultado.', 'La integral de $p$ és 0: $k$ no influeix en el resultat.', 'The integral of $p$ is 0: $k$ has no effect on the result.'));
      var kk = div(sub(V, Iq), Ip), P = prim(p), Q = prim(q);
      var exprI = (Ip.n === Ip.d ? 'k' : Ip.n === -Ip.d ? '-k' : ft(Ip) + '\\,k') + (sg(Iq) ? (sg(Iq) > 0 ? '+' : '-') + ft(F(Math.abs(Iq.n), Iq.d)) : '');
      return pasos([
        '<b>' + t('La constante sale fuera y se aplica Barrow.', 'La constant surt fora i s’aplica Barrow.', 'The constant comes out and we apply Barrow.') + '</b>' +
          KD('k' + corch(pt(P), a.tex, b.tex) + (nulo(q) ? '' : '+' + corch(pt(Q), a.tex, b.tex)) + '=' + exprI),
        '<b>' + t('Igualar al valor dado y despejar.', 'Igualar al valor donat i aïllar.', 'Set equal to the given value and solve.') + '</b>' + KD(exprI + '=' + ft(V) + '\\;\\Rightarrow\\; k=' + ft(kk))
      ]);
    });
  };

  /* ==================================================================
     8.9 · Área con el eje X
     ================================================================== */
  function pasosArea(p, r, a, b, dif) {
    var P = r.P, Fn = dif ? 'H' : 'F';
    return [
      '<b>' + t('Cortes con el eje X.', 'Talls amb l’eix X.', 'Intersections with the X axis.') + '</b> ' +
        (r.cortes.length ? t('Dentro del intervalo: ', 'Dins de l’interval: ', 'Inside the interval: ') + r.cortes.map(function (c) { return K(xIgual(c)); }).join(', ')
          : t('No hay cortes dentro del intervalo.', 'No hi ha talls dins de l’interval.', 'There are none inside the interval.')),
      '<b>' + t('Primitiva.', 'Primitiva.', 'Primitive.') + '</b> ' + K(Fn + '(x)=' + (nulo(P) ? '0' : pt(P))),
      '<b>' + t('Evaluar en extremos y cortes.', 'Avaluar als extrems i als talls.', 'Evaluate at ends and intersections.') + '</b> ' +
        r.pts.map(function (c) { return K(Fn + '(' + c.tex + ')' + (c.ex ? '=' : '\\approx ') + tv(P, c)); }).join(', '),
      '<b>' + t('Integral de cada tramo.', 'Integral de cada tram.', 'Integral on each part.') + '</b> ' +
        r.partes.map(function (z) { return KD('\\int_{' + z.a.tex + '}^{' + z.b.tex + '}' + (dif ? '\\big(f(x)-g(x)\\big)' : 'f(x)') + '\\,dx=' + z.tex); }).join(''),
      '<b>' + t('Área: sumar los valores absolutos.', 'Àrea: sumar els valors absoluts.', 'Area: add the absolute values.') + '</b>' +
        KD('A=' + r.partes.map(function (z) { return '\\left|' + z.tex + '\\right|'; }).join('+') + '=' + conAprox(r.totalEx, r.total) + u2())
    ];
  }
  R.areaX = function (node) {
    shell(node, t('Área entre una curva y el eje X', 'Àrea entre una corba i l’eix X', 'Area between a curve and the X axis'),
      t('Si dejas $a$ y $b$ vacíos, se usan el primer y el último corte con el eje X. ', 'Si deixes $a$ i $b$ buits, es fan servir el primer i l’últim tall amb l’eix X. ', 'If you leave $a$ and $b$ empty, the first and last intersections with the X axis are used. ') + AY, [
      { id: 'P', label: 'f(x)', type: 'text', value: '-1 0 4' },
      { id: 'a', label: 'a', type: 'text', value: -3 }, { id: 'b', label: 'b', type: 'text', value: 1 },
      chipsB([
        { l: '−x² + 4 en [−3, 1]', v: { P: '-1 0 4', a: -3, b: 1 } },
        { l: 'x² + 4 en [−3, 1]', v: { P: '1 0 4', a: -3, b: 1 } },
        { l: 'x⁴ + 4x³', v: { P: '1 4 0 0 0', a: '', b: '' } },
        { l: 'x³ − 9x', v: { P: '1 0 -9 0', a: '', b: '' } },
        { l: '3x² − 5x en [−2, 1]', v: { P: '3 -5 0', a: -2, b: 1 } }])
    ], function (v) {
      var p = poli(v.P, 'f'), a, b;
      if (grado(p) > 4) throw Error(t('Usa como máximo grado 4.', 'Fes servir com a màxim grau 4.', 'Use degree 4 at most.'));
      if (String(v.a).trim() === '' && String(v.b).trim() === '') {
        var z = ceros(p);
        if (z.length < 2) return mal(t('Con menos de dos cortes no hay un recinto cerrado: escribe $a$ y $b$.', 'Amb menys de dos talls no hi ha un recinte tancat: escriu $a$ i $b$.', 'With fewer than two intersections there is no closed region: type $a$ and $b$.'));
        a = z[0]; b = z[z.length - 1];
      } else { var L = limites(v.a, v.b); a = L[0]; b = L[1]; }
      var r = recintos(p, a, b), Y = rangoVals([fun(p)], a.v, b.v), m = (b.v - a.v) * 0.18 || 1;
      var golpe = Math.abs(Math.abs(r.neto) - r.total) > 1e-7;
      return pasos(pasosArea(p, r, a, b)) +
        (golpe ? aviso(t('Si integras de golpe sale ', 'Si integres de cop surt ', 'Integrating all at once gives ') + '<b>' + nu(r.neto, 4) + '</b>: ' + t('no es el área, porque las partes de arriba y de abajo se compensan.', 'no és l’àrea, perquè les parts de dalt i de baix es compensen.', 'that is not the area, because the parts above and below cancel out.')) : '') +
        grafica({ x0: a.v - m, x1: b.v + m, y0: Y[0], y1: Y[1], segs: [{ f: fun(p) }], areas: [{ f: fun(p), a: a.v, b: b.v, signo: true }],
          pts: r.cortes.map(function (c) { return { x: c.v, y: 0, color: COL.texto }; }),
          pie: t('Azul: encima del eje. Rojo: debajo.', 'Blau: sobre l’eix. Vermell: sota.', 'Blue: above the axis. Red: below.') });
    });
  };

  R.parametro = function (node) {
    shell(node, t('Busca el parámetro', 'Busca el paràmetre', 'Find the parameter'),
      t('Mueve $a$ hasta que el área sea la que pide el enunciado. Después compruébalo resolviendo la ecuación.',
        'Mou $a$ fins que l’àrea sigui la que demana l’enunciat. Després comprova-ho resolent l’equació.',
        'Move $a$ until the area is the one required. Then check it by solving the equation.'), [
      { id: 'm', label: t('Problema', 'Problema', 'Problem'), type: 'select', value: 'par', options: [
        { value: 'par', label: t('y = a² − x² y eje X: área 32/3', 'y = a² − x² i eix X: àrea 32/3', 'y = a² − x² and X axis: area 32/3') },
        { value: 'pau', label: t('y = x² + a en [0, 3]: área 27', 'y = x² + a en [0, 3]: àrea 27', 'y = x² + a on [0, 3]: area 27') }] },
      { id: 'a', label: 'a', type: 'range', min: 0.5, max: 8, step: 0.5, value: 1 }
    ], function (v) {
      var a = Number(v.a), par_1 = v.m === 'par', A = par_1 ? 4 * a * a * a / 3 : 9 + 3 * a, obj = par_1 ? 32 / 3 : 27;
      var af = F(Math.round(a * 2), 2);
      var f = par_1 ? function (x) { return a * a - x * x; } : function (x) { return x * x + a; };
      var x0 = par_1 ? -a : 0, x1 = par_1 ? a : 3, Y = rangoVals([f], x0, x1);
      var Aex = par_1 ? div(mul(F(4), mul(af, mul(af, af))), F(3)) : add(F(9), mul(F(3), af));
      return KD(par_1 ? 'A(a)=\\int_{-a}^{a}(a^2-x^2)\\,dx=\\dfrac{4a^3}{3}' : 'A(a)=\\int_0^3(x^2+a)\\,dx=9+3a') +
        kvs([['a', nu(a, 1)], [t('Área', 'Àrea', 'Area'), ft(Aex).indexOf('dfrac') >= 0 ? K(ft(Aex)) : nu(A, 4)], [t('Objetivo', 'Objectiu', 'Target'), K(par_1 ? '\\dfrac{32}{3}' : '27')]]) +
        (Math.abs(A - obj) < 1e-9 ? bien('<b>' + t('Conseguido.', 'Aconseguit.', 'Done.') + '</b> ' + K(par_1 ? '\\dfrac{4a^3}{3}=\\dfrac{32}{3}\\Rightarrow a^3=8\\Rightarrow a=2' : '9+3a=27\\Rightarrow a=6'))
          : nota(A < obj ? t('Falta área: prueba con una $a$ mayor.', 'Falta àrea: prova amb una $a$ més gran.', 'Not enough area: try a larger $a$.') : t('Sobra área: prueba con una $a$ menor.', 'Sobra àrea: prova amb una $a$ més petita.', 'Too much area: try a smaller $a$.'))) +
        grafica({ x0: par_1 ? -a - 1 : -0.5, x1: par_1 ? a + 1 : 3.8, y0: Y[0], y1: Y[1], segs: [{ f: f }], areas: [{ f: f, a: x0, b: x1 }] });
    });
  };

  var IMPROPIAS = {
    x2: { f: function (x) { return 1 / (x * x); }, a: 1, F: '-\\dfrac1x', A: function (c) { return 1 - 1 / c; }, L: '1', tex: '\\dfrac{1}{x^2}' },
    x1: { f: function (x) { return 1 / x; }, a: 1, F: '\\ln x', A: Math.log, L: null, tex: '\\dfrac{1}{x}' },
    exp: { f: function (x) { return Math.exp(-x); }, a: 0, F: '-e^{-x}', A: function (c) { return 1 - Math.exp(-c); }, L: '1', tex: 'e^{-x}' },
    x4: { f: function (x) { return (1 + x * x) / Math.pow(x, 4); }, a: 1, F: '-\\dfrac{1}{3x^3}-\\dfrac1x', A: function (c) { return 4 / 3 - 1 / (3 * c * c * c) - 1 / c; }, L: '\\dfrac43', tex: '\\dfrac{1+x^2}{x^4}' },
    des: { f: function (x) { return 1 / ((x - 1) * (x - 1)); }, a: 4, F: '-\\dfrac{1}{x-1}', A: function (c) { return 1 / 3 - 1 / (c - 1); }, L: '\\dfrac13', tex: '\\dfrac{1}{(x-1)^2}' }
  };
  R.impropia = function (node) {
    shell(node, t('Cuando un límite es infinito', 'Quan un límit és infinit', 'When one limit is infinite'),
      t('Cambiamos $+\\infty$ por un número $c$ y lo hacemos cada vez más grande. ¿El área se frena en un valor o crece sin parar?',
        'Canviem $+\\infty$ per un nombre $c$ i el fem cada cop més gran. L’àrea s’atura en un valor o creix sense parar?',
        'We replace $+\\infty$ with a number $c$ and make it larger and larger. Does the area settle at a value or grow without limit?'), [
      { id: 'f', label: 'f(x)', type: 'select', value: 'x4', options: [
        { value: 'x4', label: '(1+x²)/x⁴  [1, +∞)' }, { value: 'x2', label: '1/x²  [1, +∞)' }, { value: 'x1', label: '1/x  [1, +∞)' },
        { value: 'exp', label: 'e^(−x)  [0, +∞)' }, { value: 'des', label: '1/(x−1)²  [4, +∞)' }] },
      { id: 'c', label: 'c', type: 'select', value: 5, options: [5, 10, 20, 100, 1000, 1000000].map(function (x) { return { value: x, label: String(x) }; }) }
    ], function (v) {
      var D = IMPROPIAS[v.f], c = Number(v.c), Ac = D.A(c), top = D.f(D.a);
      var lim = D.L ? '\\lim_{c\\to+\\infty}A(c)=' + D.L : '\\lim_{c\\to+\\infty}\\ln c=+\\infty';
      return KD('A(c)=\\int_{' + D.a + '}^{c}' + D.tex + '\\,dx=' + corch(D.F, D.a, 'c')) +
        kvs([['c', nu(c, 0)], ['A(c)', nu(Ac, 6)]]) + KD(lim) +
        (D.L ? bien(t('El área es finita aunque la región no se acaba nunca.', 'L’àrea és finita encara que la regió no s’acaba mai.', 'The area is finite although the region never ends.'))
          : aviso(t('El área es infinita: crece sin parar, aunque muy despacio.', 'L’àrea és infinita: creix sense parar, encara que molt a poc a poc.', 'The area is infinite: it grows without limit, although very slowly.'))) +
        grafica({ x0: -0.3, x1: 13, y0: -top * 0.12, y1: top * 1.15, segs: [{ f: D.f, a: Math.max(0.05, D.a - 0.5) }], areas: [{ f: D.f, a: D.a, b: Math.min(c, 13) }],
          vlines: c <= 13 ? [{ x: c, l: 'c', color: COL.naranja }] : [],
          pie: c > 13 ? t('El dibujo llega hasta x = 13; el área calculada llega hasta c.', 'El dibuix arriba fins a x = 13; l’àrea calculada arriba fins a c.', 'The drawing stops at x = 13; the computed area goes up to c.') : '' });
    });
  };

  /* ==================================================================
     8.10 · Área entre dos curvas
     ================================================================== */
  R.areaDos = function (node) {
    shell(node, t('Área entre dos curvas', 'Àrea entre dues corbes', 'Area between two curves'),
      t('Si dejas $a$ y $b$ vacíos, se usan el primer y el último punto de corte de las dos curvas. ', 'Si deixes $a$ i $b$ buits, es fan servir el primer i l’últim punt de tall de les dues corbes. ', 'If you leave $a$ and $b$ empty, the first and last intersection points of the two curves are used. ') + AY, [
      { id: 'f', label: 'f(x)', type: 'text', value: '-1 0 9' }, { id: 'g', label: 'g(x)', type: 'text', value: '1 2 -3' },
      { id: 'a', label: 'a', type: 'text', value: '' }, { id: 'b', label: 'b', type: 'text', value: '' },
      chipsB([
        { l: '−x² + 9 y x² + 2x − 3', v: { f: '-1 0 9', g: '1 2 -3', a: '', b: '' } },
        { l: 'x³ − 9x y 12x − 20', v: { f: '1 0 -9 0', g: '12 -20', a: '', b: '' } },
        { l: '8x y x⁴', v: { f: '8 0', g: '1 0 0 0 0', a: '', b: '' } },
        { l: '12x y x²', v: { f: '12 0', g: '1 0 0', a: '', b: '' } },
        { l: '−x² + 4x + 1 y x² − 6x + 9', v: { f: '-1 4 1', g: '1 -6 9', a: '', b: '' } }])
    ], function (v) {
      var f = poli(v.f, 'f'), g = poli(v.g, 'g'), d = psub(f, g), a, b;
      if (grado(f) > 4 || grado(g) > 4) throw Error(t('Usa como máximo grado 4.', 'Fes servir com a màxim grau 4.', 'Use degree 4 at most.'));
      if (nulo(d)) return mal(t('Las dos funciones son iguales: no hay recinto.', 'Les dues funcions són iguals: no hi ha recinte.', 'The two functions are equal: there is no region.'));
      var z = ceros(d);
      if (String(v.a).trim() === '' && String(v.b).trim() === '') {
        if (z.length < 2) return mal(t('Las curvas se cortan en menos de dos puntos: escribe $a$ y $b$.', 'Les corbes es tallen en menys de dos punts: escriu $a$ i $b$.', 'The curves meet at fewer than two points: type $a$ and $b$.'));
        a = z[0]; b = z[z.length - 1];
      } else { var L = limites(v.a, v.b); a = L[0]; b = L[1]; }
      var r = recintos(d, a, b), m = (b.v - a.v) * 0.18 || 1, Y = rangoVals([fun(f), fun(g)], a.v, b.v);
      var P = pasosArea(d, r, a, b, true);
      P[0] = '<b>' + t('Cortes entre las curvas: ', 'Talls entre les corbes: ', 'Intersections of the curves: ') + '</b>' + K('f(x)=g(x)') + ' ⇒ ' +
        (z.length ? z.map(function (c) { return K(xIgual(c)); }).join(', ') : t('no se cortan.', 'no es tallen.', 'they do not meet.'));
      P.splice(1, 0, '<b>' + t('Función diferencia.', 'Funció diferència.', 'Difference function.') + '</b> ' + K('h(x)=f(x)-g(x)=' + pt(d)));
      return pasos(P) + grafica({ x0: a.v - m, x1: b.v + m, y0: Y[0], y1: Y[1],
        segs: [{ f: fun(f) }, { f: fun(g), color: COL.rojo }], areas: [{ f: fun(f), g: fun(g), a: a.v, b: b.v }],
        pts: z.filter(function (c) { return c.v >= a.v - 1e-9 && c.v <= b.v + 1e-9; }).map(function (c) { return { x: c.v, y: evn(f, c.v), color: COL.texto }; }),
        pie: t('Azul: f. Rojo: g.', 'Blau: f. Vermell: g.', 'Blue: f. Red: g.') });
    });
  };

  R.excedentes = function (node) {
    shell(node, t('Excedente del consumidor y del productor', 'Excedent del consumidor i del productor', 'Consumer and producer surplus'),
      t('Demanda $D(q)=d_0-d_1q$ y oferta $O(q)=s_0+s_1q$ (precio en € según la cantidad $q$). Los excedentes son áreas entre una curva y el precio de equilibrio.',
        'Demanda $D(q)=d_0-d_1q$ i oferta $O(q)=s_0+s_1q$ (preu en € segons la quantitat $q$). Els excedents són àrees entre una corba i el preu d’equilibri.',
        'Demand $D(q)=d_0-d_1q$ and supply $S(q)=s_0+s_1q$ (price in € as a function of the quantity $q$). The surpluses are areas between a curve and the equilibrium price.'), [
      { id: 'd0', label: '$d_0$', type: 'range', min: 10, max: 40, step: 2, value: 20 },
      { id: 'd1', label: '$d_1$', type: 'range', min: 1, max: 4, step: 1, value: 1 },
      { id: 's0', label: '$s_0$', type: 'range', min: 0, max: 8, step: 1, value: 4 },
      { id: 's1', label: '$s_1$', type: 'range', min: 1, max: 4, step: 1, value: 1 }
    ], function (v) {
      var d0 = Number(v.d0), d1 = Number(v.d1), s0 = Number(v.s0), s1 = Number(v.s1);
      var q = F(d0 - s0, d1 + s1), p = add(F(s0), mul(F(s1), q)), q2 = mul(q, q);
      var EC = div(mul(F(d1), q2), F(2)), EP = div(mul(F(s1), q2), F(2));
      var D = function (x) { return d0 - d1 * x; }, O = function (x) { return s0 + s1 * x; }, P = function () { return val(p); };
      var O_ = t('O', 'O', 'S');
      return KD('D(q)=' + O_ + '(q)\\;\\Rightarrow\\; q^*=' + ft(q) + ',\\quad p^*=' + ft(p)) +
        KD('\\text{' + t('Exc. consumidor', 'Exc. consumidor', 'Consumer surplus') + '}=\\int_0^{q^*}\\big(D(q)-p^*\\big)dq=' + conAprox(EC, val(EC))) +
        KD('\\text{' + t('Exc. productor', 'Exc. productor', 'Producer surplus') + '}=\\int_0^{q^*}\\big(p^*-' + O_ + '(q)\\big)dq=' + conAprox(EP, val(EP))) +
        grafica({ x0: -val(q) * 0.08, x1: val(q) * 1.5, y0: -d0 * 0.08, y1: d0 * 1.08,
          segs: [{ f: D, a: 0 }, { f: O, a: 0, color: COL.rojo }], areas: [{ f: D, g: P, a: 0, b: val(q), color: '#9cc3ea' }, { f: P, g: O, a: 0, b: val(q), color: '#f6c98a' }],
          hlines: [{ y: val(p), l: 'p*', color: COL.verde }], pts: [{ x: val(q), y: val(p), color: COL.texto }],
          pie: t('Azul: demanda y excedente del consumidor. Rojo: oferta; en naranja, excedente del productor.', 'Blau: demanda i excedent del consumidor. Vermell: oferta; en taronja, excedent del productor.', 'Blue: demand and consumer surplus. Red: supply; in orange, producer surplus.') });
    });
  };

  /* ==================================================================
     8.11 · Entrenador
     ================================================================== */
  function al(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function noCero(a, b) { var x = 0; while (!x) x = al(a, b); return x; }
  function ge(a) { return a < 0 ? '(' + a + ')' : String(a); }
  function bin(a, b) { return pt(trim([F(a), F(b)])); }
  function genPrim() {
    var t_ = al(0, 5), a, b, c, n, m;
    if (t_ === 0) { a = noCero(-5, 5); b = noCero(-6, 6); c = al(-5, 5); var p = [F(3 * a), F(2 * b), F(c)];
      return { q: '\\int\\left(' + pt(trim(p)) + '\\right)dx', f: function (x) { return 3 * a * x * x + 2 * b * x + c; }, sol: pt(prim(trim(p))) }; }
    if (t_ === 1) { a = al(2, 5); b = noCero(-4, 4); n = al(2, 5); var C = F(1, a * (n + 1));
      return { q: '\\int(' + bin(a, b) + ')^{' + n + '}\\,dx', f: function (x) { return Math.pow(a * x + b, n); }, sol: resultadoPot(C, bin(a, b), F(n + 1)) }; }
    if (t_ === 2) { a = al(2, 5); b = noCero(-6, 6); c = al(2, 9); var C2 = F(c, a);
      return { q: '\\int\\dfrac{' + c + '}{' + bin(a, b) + '}\\,dx', f: function (x) { return c / (a * x + b); }, sol: coef(C2) + '\\ln\\left|' + bin(a, b) + '\\right|' }; }
    if (t_ === 3) { a = noCero(-4, 5); if (a === 1) a = 2; c = al(2, 9); var C3 = F(c, a);
      var ax = (a === -1 ? '-' : a) + 'x';
      return { q: '\\int ' + c + 'e^{' + ax + '}\\,dx', f: function (x) { return c * Math.exp(a * x); }, sol: coef(C3) + 'e^{' + ax + '}' }; }
    if (t_ === 4) { b = al(1, 6); n = al(2, 4); m = al(2, 7); var C4 = F(m, 2 * (n + 1));
      return { q: '\\int ' + m + 'x\\,(x^2+' + b + ')^{' + n + '}\\,dx', f: function (x) { return m * x * Math.pow(x * x + b, n); }, sol: resultadoPot(C4, 'x^2+' + b, F(n + 1)) }; }
    a = al(2, 5); c = al(2, 8); var cs_ = Math.random() < 0.5, C5 = F(c, a);
    return { q: '\\int ' + c + (cs_ ? '\\cos ' : t('\\operatorname{sen}', '\\sin ', '\\sin ')) + '(' + a + 'x)\\,dx',
      f: function (x) { return c * (cs_ ? Math.cos(a * x) : Math.sin(a * x)); },
      sol: coef(cs_ ? C5 : neg(C5)) + (cs_ ? t('\\operatorname{sen}', '\\sin ', '\\sin ') : '\\cos ') + '(' + a + 'x)' };
  }
  function genDef() {
    var a = al(-2, 1), b = a + al(1, 3), p = trim([F(3 * noCero(-2, 3)), F(2 * al(-4, 4)), F(al(-5, 5))]);
    var I = integralEx(p, F(a), F(b));
    return { q: '\\int_{' + a + '}^{' + b + '}\\left(' + pt(p) + '\\right)dx', v: I, sol: 'F(x)=' + pt(prim(p)) + ',\\quad F(' + b + ')-F(' + ge(a) + ')=' + ft(I) };
  }
  function genArea() {
    var r = al(-4, 1), s = r + al(2, 5), tipo = al(0, 1), c = al(1, 3);
    var p = [F(c), F(-c * (r + s)), F(c * r * s)], d = s - r, A = F(c * d * d * d, 6);
    if (tipo === 0) {
      return { area: true, txt: t('Área entre la parábola y el eje X:', 'Àrea entre la paràbola i l’eix X:', 'Area between the parabola and the X axis:'),
        q: 'f(x)=' + pt(trim(p)), v: A, sol: t('\\text{cortes }', '\\text{talls }', '\\text{roots }') + 'x=' + r + ',\\;x=' + s + ';\\quad A=\\left|\\int_{' + r + '}^{' + s + '}f\\right|=' + ft(A) };
    }
    var m = al(-3, 3), n = al(-5, 5), g = trim([F(m), F(n)]), f = padd(g, pneg(p));
    return { area: true, txt: t('Área entre las dos gráficas:', 'Àrea entre les dues gràfiques:', 'Area between the two graphs:'),
      q: 'f(x)=' + pt(f) + ',\\qquad g(x)=' + pt(g), v: A,
      sol: 'f-g=' + pt(pneg(p)) + ';\\quad x=' + r + ',\\;x=' + s + ';\\quad A=\\int_{' + r + '}^{' + s + '}(f-g)=' + ft(A) };
  }
  R.entrenador8 = function (node) {
    var api = shell(node, t('Entrenador de integrales', 'Entrenador d’integrals', 'Integral trainer'),
      t('Resuelve en el cuaderno, escribe tu respuesta y pulsa <b>Comprobar</b>. En las primitivas no hace falta la $+k$. En las definidas y las áreas puedes escribir fracciones como <code>32/3</code>.',
        'Resol al quadern, escriu la resposta i prem <b>Comprovar</b>. A les primitives no cal la $+k$. A les definides i les àrees pots escriure fraccions com <code>32/3</code>.',
        'Solve on paper, type your answer and press <b>Check</b>. No $+k$ is needed for primitives. For definite integrals and areas you can type fractions such as <code>32/3</code>.'), [
      { id: 'tipo', label: t('Practicar', 'Practicar', 'Practise'), type: 'select', value: 'prim', options: [
        { value: 'prim', label: t('Primitivas', 'Primitives', 'Primitives') },
        { value: 'def', label: t('Integral definida', 'Integral definida', 'Definite integral') },
        { value: 'area', label: t('Áreas', 'Àrees', 'Areas') }] },
      { id: 'r', label: t('Tu respuesta', 'La teva resposta', 'Your answer'), type: 'text', value: '' },
      { type: 'boton', label: t('Comprobar', 'Comprovar', 'Check'), onClick: function (c, x) { x.pedir = 'check'; } },
      { type: 'boton', label: t('Ver la solución', 'Veure la solució', 'Show the solution'), onClick: function (c, x) { x.pedir = 'sol'; } },
      { type: 'boton', label: t('Otro ejercicio', 'Un altre exercici', 'Another exercise'), onClick: function (c, x) { x.pedir = 'otro'; } }
    ], function (v, ctl, x) {
      var pedir = x.pedir; x.pedir = null;
      x.n = x.n || { ok: 0, hechos: 0 };
      if (!x.q || x.tipo !== v.tipo || pedir === 'otro') {
        x.tipo = v.tipo;
        x.q = v.tipo === 'prim' ? genPrim() : v.tipo === 'def' ? genDef() : genArea();
        x.msg = ''; x.ver = false; x.contado = false; x.visto = '';
        ctl.r.value = ''; v.r = '';
      }
      var q = x.q;
      if (v.r !== x.visto) { x.msg = ''; x.visto = v.r; }
      if (pedir === 'sol') { x.ver = true; x.msg = ''; }
      if (pedir === 'check') {
        var ok = false;
        try {
          if (String(v.r).trim() === '') x.msg = nota(t('Escribe primero tu respuesta.', 'Escriu primer la resposta.', 'Type your answer first.'));
          else {
            if (x.tipo === 'prim') ok = esPrimitiva(compila(v.r), q.f).ok;
            else ok = Math.abs(compila(v.r)(0) - val(q.v)) < 0.006;
            x.msg = ok ? bien('<b>' + t('Correcto.', 'Correcte.', 'Correct.') + '</b>')
              : mal(x.tipo === 'prim' ? t('No. Deriva tu respuesta: ¿te sale el integrando?', 'No. Deriva la resposta: et surt l’integrand?', 'No. Differentiate your answer: do you get the integrand?')
                : t('No. Revisa la primitiva y el orden de la resta.', 'No. Revisa la primitiva i l’ordre de la resta.', 'No. Check the primitive and the order of the subtraction.'));
            if (!x.contado) { x.n.hechos++; if (ok && !x.ver) x.n.ok++; x.contado = true; }
          }
        } catch (e) { x.msg = mal(esc(e.message)); }
      }
      return kvs([[t('Aciertos a la primera', 'Encerts a la primera', 'Right first time'), x.n.ok + ' / ' + x.n.hechos]]) +
        tarjeta(q.txt || (x.tipo === 'prim' ? t('Calcula la integral:', 'Calcula la integral:', 'Compute the integral:') : t('Calcula:', 'Calcula:', 'Compute:')), KD(q.q)) +
        x.msg + (x.ver ? nota('<b>' + t('Solución:', 'Solució:', 'Solution:') + '</b>' + KD(x.tipo === 'prim' ? q.q + '=' + q.sol + '+k' : q.sol)) : '');
    });
    api.ctl.r.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); api.extra.pedir = 'check'; api.run(); }
    });
  };
})();
