/* =====================================================================
   est6-applets-b.js · Tema 6 Teoría de muestras · 2.º Batx
   Ruta: 2-Batx-estadistica/muestras/assets/est6-applets-b.js

   Applets de los apartados 6.3 a 6.8 del material. Necesita
   est6-applets.js (window.EST6), que se carga antes.

   El mismo archivo sirve para los tres idiomas: el texto se elige con
   t(castellano, catalán, inglés) según <html lang>. Si se cambia algo,
   hay que copiar el archivo a las tres carpetas (es, ca, en).
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EST6;
  if (!S) return;
  var R = S.registry, t = S.t, COMA = S.COMA, red = S.red, nu = S.nu, nf = S.nf, k = S.k, kf = S.kf,
      K = S.K, KD = S.KD, num = S.num, entero = S.entero, prob = S.prob,
      Phi = S.Phi, tabZ = S.tabZ, invTab = S.invTab, dens = S.dens, COL = S.COL, sx = S.sx, sl = S.sl,
      figura = S.figura, curva = S.curva, shell = S.shell, resultado = S.resultado, tarjeta = S.tarjeta,
      nota = S.nota, aviso = S.aviso, bien = S.bien, kvs = S.kvs, tabla = S.tabla, preset = S.preset,
      pasos = S.pasos, quiz = S.quiz, azar = S.azar, media = S.media, desv = S.desv,
      histograma = S.histograma, esc = S.esc;
  /* «=» si el valor mostrado es exacto; «≈» solo si está redondeado */
  function ig(x, d) {
    var p = Math.pow(10, d === undefined ? 4 : d);
    return Math.abs(x * p - Math.round(x * p)) < 1e-7 * Math.max(1, Math.abs(x)) ? '=' : '\\approx ';
  }

  function positivo(txt, nombre) {
    var v = num(txt, nombre);
    if (!(v > 0)) throw Error(nombre + t(': debe ser mayor que 0.', ': ha de ser més gran que 0.', ': must be greater than 0.'));
    return v;
  }
  var PCT = COMA ? ' %' : '%';
  function enPct(x) { return nf(100 * x, 2) + PCT; }
  /* número para KaTeX con las cifras justas (σ: cuatro cifras significativas) */
  function sig(x) {
    if (!x) return '0';
    var d = Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(x)))));
    return k(x, d);
  }
  function corto(x) {
    var d = Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(x) || 1))));
    return nu(x, d);
  }
  function zk(z) { return k(z, 2); }

  /* ------------------------------------------------------------------
     probabilidad normal paso a paso, con la tabla de clase.
     V: nombre TeX de la variable; tipo: 'mayor' | 'menor' | 'entre'
     ------------------------------------------------------------------ */
  function normal(V, mu, s, tipo, a, b) {
    if (tipo === 'entre' && !(b > a)) throw Error(t('El segundo valor debe ser mayor que el primero.', 'El segon valor ha de ser més gran que el primer.', 'The second value must be greater than the first.'));
    var z = function (x) { var v = red((x - mu) / s, 2); return v === 0 ? 0 : v; };
    var tip = function (x) { return '\\dfrac{' + k(x, 4) + '-' + (mu < 0 ? '(' + k(mu, 4) + ')' : k(mu, 4)) + '}{' + sig(s) + '}' + ig(z(x), 2) + zk(z(x)); };
    var fiT = function (c) { return c >= 0 ? '\\Phi(' + zk(c) + ')' : '1-\\Phi(' + zk(-c) + ')'; };
    var fiN = function (c) { return c >= 0 ? kf(tabZ(c), 4) : '1-' + kf(tabZ(-c), 4); };
    var z1 = z(a), z2, val, L = [], ini;
    if (tipo === 'mayor') {
      ini = 'P(' + V + '>' + k(a, 4) + ')';
      L.push(ini + '=P\\left(Z>' + tip(a) + '\\right)');
      val = red(1 - tabZ(z1), 4);
      if (z1 >= 0) L.push('P(Z>' + zk(z1) + ')=1-\\Phi(' + zk(z1) + ')=1-' + kf(tabZ(z1), 4) + '=' + kf(val, 4));
      else L.push('P(Z>' + zk(z1) + ')=P(Z<' + zk(-z1) + ')=\\Phi(' + zk(-z1) + ')=' + kf(val, 4));
    } else if (tipo === 'menor') {
      ini = 'P(' + V + '<' + k(a, 4) + ')';
      L.push(ini + '=P\\left(Z<' + tip(a) + '\\right)');
      val = tabZ(z1);
      if (z1 >= 0) L.push('P(Z<' + zk(z1) + ')=\\Phi(' + zk(z1) + ')=' + kf(val, 4));
      else L.push('P(Z<' + zk(z1) + ')=1-\\Phi(' + zk(-z1) + ')=1-' + kf(tabZ(-z1), 4) + '=' + kf(val, 4));
    } else {
      z2 = z(b);
      ini = 'P(' + k(a, 4) + '<' + V + '<' + k(b, 4) + ')';
      L.push('z_1=' + tip(a) + '\\qquad z_2=' + tip(b));
      val = red(tabZ(z2) - tabZ(z1), 4);
      L.push(ini + '\\approx P(' + zk(z1) + '<Z<' + zk(z2) + ')=' + fiT(z2) + '-\\left[' + fiT(z1) + '\\right]');
      L.push('=' + fiN(z2) + '-' + (z1 >= 0 ? kf(tabZ(z1), 4) : '(' + fiN(z1) + ')') + '=' + kf(val, 4));
    }
    return { val: val, lineas: L, z1: z1, z2: z2, ini: ini, tex: L.map(KD).join(''),
             area: tipo === 'mayor' ? [a, Infinity] : tipo === 'menor' ? [-Infinity, a] : [a, b] };
  }
  function campanaDe(mu, s, area, marcas, alt, pie) {
    var x0 = mu - 4 * s, x1 = mu + 4 * s;
    var tk = [{ x: mu, l: nu(mu, 3) }].concat((marcas || []).map(function (m) { return { x: m, l: nu(m, 4), linea: true, w: 700 }; }));
    return curva({ f: function (x) { return dens(x, mu, s); }, x0: x0, x1: x1, H: 250,
      areas: [[area[0], area[1]]], ticks: tk, alt: alt || t('Curva normal con el área sombreada', 'Corba normal amb l’àrea ombrejada', 'Normal curve with the area shaded'), pie: pie });
  }
  var TIPOS = [
    { value: 'mayor', label: t('Mayor que a', 'Més gran que a', 'Greater than a') },
    { value: 'menor', label: t('Menor que a', 'Més petit que a', 'Less than a') },
    { value: 'entre', label: t('Entre a y b', 'Entre a i b', 'Between a and b') }];
  function ver(ctl, id, si) { if (ctl[id]) ctl[id].parentNode.style.display = si ? '' : 'none'; }
  var NIVEL = [
    { value: '0.90', label: '90' + PCT }, { value: '0.95', label: '95' + PCT }, { value: '0.99', label: '99' + PCT }];
  var ZC = { '0.90': 1.645, '0.95': 1.96, '0.99': 2.575 };
  function condicion(n, normalPob) {
    if (normalPob) return bien(t('Población normal: el resultado vale para cualquier $n$.', 'Població normal: el resultat val per a qualsevol $n$.', 'Normal population: the result holds for any $n$.'));
    return n > 30
      ? bien(t('$n=' + n + '>30$: vale por el teorema central del límite.', '$n=' + n + '>30$: val pel teorema central del límit.', '$n=' + n + '>30$: it holds by the central limit theorem.'))
      : aviso(t('Con $n=' + n + '\\le 30$ solo es válido si la población es normal. El enunciado tiene que decirlo.',
                'Amb $n=' + n + '\\le 30$ només és vàlid si la població és normal. L’enunciat ho ha de dir.',
                'With $n=' + n + '\\le 30$ it is only valid if the population is normal. The question has to say so.'));
  }

  /* ==================================================================
     6.3 · proporción muestral
     ================================================================== */
  R.proporcion = function (node) {
    shell(node, t('Proporción muestral', 'Proporció mostral', 'Sample proportion'),
      t('Indica $p$ y $n$ y elige la pregunta. Verás las condiciones, la distribución de $\\hat P$, la tipificación y el área.',
        'Indica $p$ i $n$ i tria la pregunta. Veuràs les condicions, la distribució de $\\hat P$, la tipificació i l’àrea.',
        'Give $p$ and $n$ and choose the question. You will see the conditions, the distribution of $\\hat P$, the standardising and the area.'),
      [
        { id: 'p', label: t('Proporción poblacional, $p$', 'Proporció poblacional, $p$', 'Population proportion, $p$'), value: '0.4' },
        { id: 'n', label: t('Tamaño, $n$', 'Mida, $n$', 'Size, $n$'), value: '100', inputmode: 'numeric' },
        { id: 'tipo', label: t('Pregunta', 'Pregunta', 'Question'), type: 'select', value: 'entre', options: TIPOS.concat([
          { value: 'central', label: t('Intervalo central', 'Interval central', 'Central interval') }]) },
        { id: 'a', label: '$a$', value: '0.35' },
        { id: 'b', label: '$b$', value: '0.45' },
        { id: 'niv', label: t('Probabilidad central', 'Probabilitat central', 'Central probability'), type: 'select', value: '0.95', options: NIVEL },
        { type: 'presets', list: [
          { label: t('Plataforma', 'Plataforma', 'Platform'), apply: preset({ p: 0.4, n: 100, tipo: 'entre', a: 0.35, b: 0.45 }) },
          { label: t('Biblioteca (95 %)', 'Biblioteca (95 %)', 'Library (95%)'), apply: preset({ p: 0.3, n: 150, tipo: 'central', niv: '0.95' }) },
          { label: t('Carné', 'Carnet', 'Card'), apply: preset({ p: 0.25, n: 200, tipo: 'mayor', a: 0.3 }) },
          { label: t('Piezas', 'Peces', 'Parts'), apply: preset({ p: 0.08, n: 400, tipo: 'menor', a: 0.06 }) }] }
      ],
      function (v, ctl) {
        ver(ctl, 'a', v.tipo !== 'central'); ver(ctl, 'b', v.tipo === 'entre'); ver(ctl, 'niv', v.tipo === 'central');
        var p = prob(v.p, 'p'), n = entero(v.n, 1, 10000000, 'n');
        if (p <= 0 || p >= 1) throw Error(t('p debe estar estrictamente entre 0 y 1.', 'p ha d’estar estrictament entre 0 i 1.', 'p must be strictly between 0 and 1.'));
        var q = red(1 - p, 10), np = n * p, nq = n * q, s = Math.sqrt(p * q / n), ok = np > 5 && nq > 5;
        var h = (ok ? bien : aviso)(K('np=' + k(np, 2) + (np > 5 ? '>5' : '\\le 5') + ',\\quad nq=' + k(nq, 2) + (nq > 5 ? '>5' : '\\le 5')) + '. ' +
          (ok ? t('Se puede usar la normal.', 'Es pot fer servir la normal.', 'The normal can be used.')
              : t('<b>No</b> se cumplen las condiciones: la aproximación normal no es fiable.', '<b>No</b> es compleixen les condicions: l’aproximació normal no és fiable.', 'The conditions are <b>not</b> met: the normal approximation is unreliable.')));
        h += KD('\\hat P\\approx N\\!\\left(p,\\ \\sqrt{\\tfrac{pq}{n}}\\right)=N\\!\\left(' + k(p, 4) + ';\\ \\sqrt{\\tfrac{' + k(p, 4) + '\\cdot ' + k(q, 4) + '}{' + n + '}}\\right)=N(' + k(p, 4) + ';\\ ' + sig(s) + ')');
        if (!ok) return h;
        if (v.tipo === 'central') {
          var z = ZC[v.niv], lo = p - z * s, hi = p + z * s;
          h += resultado('(' + nf(lo, 4) + '; ' + nf(hi, 4) + ')', t('contiene el ', 'conté el ', 'contains ') + nu(100 * Number(v.niv), 0) + PCT + t(' de las proporciones muestrales', ' de les proporcions mostrals', ' of sample proportions'));
          h += KD('\\left(p-z_{\\alpha/2}\\sqrt{\\tfrac{pq}{n}},\\ p+z_{\\alpha/2}\\sqrt{\\tfrac{pq}{n}}\\right)\\qquad z_{\\alpha/2}=' + k(z, 3));
          return h + campanaDe(p, s, [lo, hi], [lo, hi]);
        }
        var a = num(v.a, 'a'), b = v.tipo === 'entre' ? num(v.b, 'b') : undefined;
        var r = normal('\\hat P', p, s, v.tipo, a, b);
        h += resultado(kvalor(r.val), K(r.ini) + ' · ' + enPct(r.val)) + r.tex;
        return h + campanaDe(p, s, r.area, v.tipo === 'entre' ? [a, b] : [a]);
      });
  };
  function kvalor(x) { return nf(x, 4); }

  /* ==================================================================
     6.4 · media muestral frente a un individuo
     ================================================================== */
  R.mediaIndividual = function (node) {
    shell(node, t('Un individuo o la media de n', 'Un individu o la mitjana de n', 'One individual or the mean of n'),
      t('La misma pregunta para $X$ (uno solo) y para $\\bar X$ (la media de $n$). Se supone que la población es normal.',
        'La mateixa pregunta per a $X$ (un de sol) i per a $\\bar X$ (la mitjana de $n$). Se suposa que la població és normal.',
        'The same question for $X$ (a single one) and for $\\bar X$ (the mean of $n$). The population is assumed normal.'),
      [
        { id: 'mu', label: '$\\mu$', value: '12' }, { id: 's', label: '$\\sigma$', value: '2.4' },
        { id: 'n', label: '$n$', value: '64', inputmode: 'numeric' },
        { id: 'tipo', label: t('Pregunta', 'Pregunta', 'Question'), type: 'select', value: 'mayor', options: TIPOS },
        { id: 'a', label: '$a$', value: '12.5' }, { id: 'b', label: '$b$', value: '13' },
        { type: 'presets', list: [
          { label: t('Baterías', 'Bateries', 'Batteries'), apply: preset({ mu: 12, s: 2.4, n: 64, tipo: 'mayor', a: 12.5, b: 13 }) },
          { label: t('Soldados', 'Soldats', 'Soldiers'), apply: preset({ mu: 69, s: 8, n: 12, tipo: 'mayor', a: 71, b: 73 }) },
          { label: t('Transporte', 'Transport', 'Transport'), apply: preset({ mu: 45, s: 12, n: 64, tipo: 'mayor', a: 50, b: 55 }) },
          { label: t('Espera', 'Espera', 'Waiting'), apply: preset({ mu: 80, s: 15, n: 100, tipo: 'menor', a: 78, b: 82 }) }] }
      ],
      function (v, ctl) {
        ver(ctl, 'b', v.tipo === 'entre');
        var mu = num(v.mu, 'μ'), s = positivo(v.s, 'σ'), n = entero(v.n, 1, 100000, 'n'), se = s / Math.sqrt(n);
        var a = num(v.a, 'a'), b = v.tipo === 'entre' ? num(v.b, 'b') : undefined;
        var uno = normal('X', mu, s, v.tipo, a, b), med = normal('\\bar X', mu, se, v.tipo, a, b);
        var h = '<div class="ap-grid2">' +
          tarjeta(t('Un individuo', 'Un individu', 'One individual'), KD('X\\sim N(' + k(mu, 4) + ';\\ ' + k(s, 4) + ')') + resultado(nf(uno.val, 4), enPct(uno.val))) +
          tarjeta(t('La media de ', 'La mitjana de ', 'The mean of ') + n, KD('\\bar X\\sim N\\!\\left(' + k(mu, 4) + ';\\ \\tfrac{' + k(s, 4) + '}{\\sqrt{' + n + '}}\\right)=N(' + k(mu, 4) + ';\\ ' + sig(se) + ')') + resultado(nf(med.val, 4), enPct(med.val))) +
          '</div>';
        var x0 = mu - 3.5 * s, x1 = mu + 3.5 * s;
        h += curva({ f: function (x) { return dens(x, mu, se); }, curvas: [{ f: function (x) { return dens(x, mu, s); }, color: COL.naranja }], x0: x0, x1: x1, H: 260,
          areas: [[med.area[0], med.area[1]]],
          ticks: [{ x: mu, l: nu(mu, 3) }, { x: a, l: nu(a, 3), linea: true, w: 700 }],
          alt: t('Curvas de X y de la media muestral', 'Corbes de X i de la mitjana mostral', 'Curves of X and of the sample mean'),
          pie: t('Azul: media de n. Naranja: un individuo.', 'Blau: mitjana de n. Taronja: un individu.', 'Blue: mean of n. Orange: one individual.') });
        h += tarjeta(t('Cálculo para la media', 'Càlcul per a la mitjana', 'Working for the mean'), med.tex) + tarjeta(t('Cálculo para un individuo', 'Càlcul per a un individu', 'Working for one individual'), uno.tex);
        return h + condicion(n, false);
      });
  };

  R.raizN = function (node) {
    shell(node, t('La raíz cuadrada de n', 'L’arrel quadrada de n', 'The square root of n'),
      t('El error típico de la media es $\\sigma/\\sqrt n$. Mueve $n$ y mira cuánto cuesta reducirlo.',
        'L’error típic de la mitjana és $\\sigma/\\sqrt n$. Mou $n$ i mira què costa reduir-lo.',
        'The standard error of the mean is $\\sigma/\\sqrt n$. Move $n$ and see what it costs to reduce it.'),
      [
        { id: 's', label: '$\\sigma$', value: '20' },
        { id: 'n', label: '$n$', type: 'range', min: 4, max: 400, step: 1, value: 25 },
        { id: 'e', label: t('Quiero un error típico menor que', 'Vull un error típic menor que', 'I want a standard error below'), value: '2' }
      ],
      function (v) {
        var s = positivo(v.s, 'σ'), n = Number(v.n), e = positivo(v.e, t('Error', 'Error', 'Error'));
        var f = function (x) { return s / Math.sqrt(x); };
        var h = resultado(corto(f(n)), K('\\sigma/\\sqrt{n}=' + k(s, 4) + '/\\sqrt{' + n + '}'));
        h += curva({ f: f, x0: 4, x1: 400, H: 240,
          ticks: [{ x: 4, l: '4' }, { x: 100, l: '100' }, { x: 200, l: '200' }, { x: 300, l: '300' }, { x: 400, l: '400' }, { x: n, l: 'n = ' + n, linea: true, w: 700 }],
          alt: t('Gráfica del error típico según n', 'Gràfica de l’error típic segons n', 'Graph of the standard error against n'),
          pie: t('Cae deprisa al principio y cada vez más despacio.', 'Cau de pressa al principi i cada vegada més a poc a poc.', 'It falls quickly at first and then ever more slowly.') });
        h += tabla([t('Para dividir el error entre', 'Per dividir l’error entre', 'To divide the error by'), t('hay que usar', 'cal usar', 'you need'), t('error típico', 'error típic', 'standard error')],
          [1, 2, 3, 5, 10].map(function (c) { return [String(c), 'n = ' + (n * c * c), corto(f(n * c * c))]; }));
        var lim = Math.pow(s / e, 2), min = Math.floor(lim + 1e-7) + 1;
        h += KD('\\dfrac{' + k(s, 4) + '}{\\sqrt n}<' + k(e, 4) + '\\iff n>\\left(\\dfrac{' + k(s, 4) + '}{' + k(e, 4) + '}\\right)^2' + ig(lim, 2) + k(lim, 2));
        h += bien(t('El tamaño mínimo es ', 'La mida mínima és ', 'The minimum size is ') + '<b>n = ' + min + '</b>.');
        return h;
      });
  };

  /* ==================================================================
     6.5 · suma muestral por los dos caminos
     ================================================================== */
  R.sumaMuestral = function (node) {
    shell(node, t('Suma muestral por dos caminos', 'Suma mostral per dos camins', 'Sample total in two ways'),
      t('Resuelve la misma pregunta sobre el total: con la suma $S_n$ o dividiendo entre $n$ y usando $\\bar X$.',
        'Resol la mateixa pregunta sobre el total: amb la suma $S_n$ o dividint entre $n$ i fent servir $\\bar X$.',
        'Solve the same question about the total: with the sum $S_n$ or dividing by $n$ and using $\\bar X$.'),
      [
        { id: 'mu', label: '$\\mu$', value: '52' }, { id: 's', label: '$\\sigma$', value: '18' },
        { id: 'n', label: '$n$', value: '49', inputmode: 'numeric' },
        { id: 'tipo', label: t('Pregunta', 'Pregunta', 'Question'), type: 'select', value: 'mayor', options: [
          { value: 'mayor', label: t('El total supera K', 'El total supera K', 'The total exceeds K') },
          { value: 'menor', label: t('El total no llega a K', 'El total no arriba a K', 'The total is below K') }] },
        { id: 'T', label: t('Total, $K$', 'Total, $K$', 'Total, $K$'), value: '2700' },
        { type: 'presets', list: [
          { label: t('Supermercado', 'Supermercat', 'Supermarket'), apply: preset({ mu: 52, s: 18, n: 49, T: 2700, tipo: 'mayor' }) },
          { label: t('Ascensor', 'Ascensor', 'Lift'), apply: preset({ mu: 72, s: 12, n: 10, T: 800, tipo: 'mayor' }) },
          { label: t('Cajas (g)', 'Caixes (g)', 'Boxes (g)'), apply: preset({ mu: 480, s: 30, n: 25, T: 12200, tipo: 'mayor' }) }] }
      ],
      function (v) {
        var mu = num(v.mu, 'μ'), s = positivo(v.s, 'σ'), n = entero(v.n, 1, 100000, 'n'), T = num(v.T, 'K');
        var es = n * mu, ss = Math.sqrt(n) * s, se = s / Math.sqrt(n);
        var A = normal('S_{' + n + '}', es, ss, v.tipo, T);
        var z = red((T / n - mu) / se, 2) || 0;
        var h = resultado(nf(A.val, 4), K(A.ini) + ' · ' + enPct(A.val));
        h += '<div class="ap-grid2">' +
          tarjeta(t('Camino A: la suma', 'Camí A: la suma', 'Way A: the sum'),
            KD('E(S_n)=n\\mu=' + n + '\\cdot ' + k(mu, 4) + '=' + k(es, 4)) + KD('\\sigma_{S_n}=\\sqrt n\\,\\sigma=\\sqrt{' + n + '}\\cdot ' + k(s, 4) + (Number.isInteger(red(ss, 8)) ? '=' : '\\approx ') + sig(ss)) + A.tex) +
          tarjeta(t('Camino B: la media', 'Camí B: la mitjana', 'Way B: the mean'),
            KD('\\dfrac{K}{n}=\\dfrac{' + k(T, 4) + '}{' + n + '}' + ig(T / n, 2) + k(T / n, 2)) + KD('\\bar X\\sim N(' + k(mu, 4) + ';\\ ' + sig(se) + ')') +
            KD('z=\\dfrac{' + k(T / n, 4) + '-' + k(mu, 4) + '}{' + sig(se) + '}' + ig(z, 2) + zk(z)) +
            KD((v.tipo === 'mayor' ? 'P(Z>' : 'P(Z<') + zk(z) + ')=' + kf(A.val, 4))) + '</div>';
        h += campanaDe(es, ss, A.area, [T], null, t('Distribución del total.', 'Distribució del total.', 'Distribution of the total.'));
        return h + condicion(n, false);
      });
  };

  /* ==================================================================
     6.6 · diferencia de medias
     ================================================================== */
  R.diferenciaMedias = function (node) {
    shell(node, t('Diferencia de medias', 'Diferència de mitjanes', 'Difference of means'),
      t('$D=\\bar X_1-\\bar X_2$. Las medias se restan y las varianzas se suman.',
        '$D=\\bar X_1-\\bar X_2$. Les mitjanes es resten i les variàncies se sumen.',
        '$D=\\bar X_1-\\bar X_2$. Means are subtracted and variances are added.'),
      [
        { id: 'm1', label: '$\\mu_1$', value: '6.2' }, { id: 's1', label: '$\\sigma_1$', value: '2' }, { id: 'n1', label: '$n_1$', value: '100', inputmode: 'numeric' },
        { id: 'm2', label: '$\\mu_2$', value: '5.9' }, { id: 's2', label: '$\\sigma_2$', value: '3' }, { id: 'n2', label: '$n_2$', value: '100', inputmode: 'numeric' },
        { id: 'tipo', label: t('Pregunta', 'Pregunta', 'Question'), type: 'select', value: 'mayor', options: [
          { value: 'mayor', label: 'D > d' }, { value: 'menor', label: 'D < d' }] },
        { id: 'd', label: '$d$', value: '1' },
        { type: 'presets', list: [
          { label: t('Notas, D > 1', 'Notes, D > 1', 'Marks, D > 1'), apply: preset({ m1: 6.2, s1: 2, n1: 100, m2: 5.9, s2: 3, n2: 100, tipo: 'mayor', d: 1 }) },
          { label: t('Notas, D < 0', 'Notes, D < 0', 'Marks, D < 0'), apply: preset({ m1: 6.2, s1: 2, n1: 100, m2: 5.9, s2: 3, n2: 100, tipo: 'menor', d: 0 }) },
          { label: '25 / 24', apply: preset({ m1: 25, s1: 4, n1: 40, m2: 24, s2: 5, n2: 50, tipo: 'menor', d: 0.75 }) },
          { label: t('Máquinas', 'Màquines', 'Machines'), apply: preset({ m1: 50, s1: 1.2, n1: 36, m2: 49.5, s2: 1.5, n2: 49, tipo: 'menor', d: 0 }) }] }
      ],
      function (v) {
        var m1 = num(v.m1, 'μ1'), m2 = num(v.m2, 'μ2'), s1 = positivo(v.s1, 'σ1'), s2 = positivo(v.s2, 'σ2'),
            n1 = entero(v.n1, 1, 100000, 'n1'), n2 = entero(v.n2, 1, 100000, 'n2'), d = num(v.d, 'd');
        var mu = red(m1 - m2, 10), v1 = s1 * s1 / n1, v2 = s2 * s2 / n2, s = Math.sqrt(v1 + v2);
        var r = normal('D', mu, s, v.tipo, d);
        var h = resultado(nf(r.val, 4), K(r.ini) + ' · ' + enPct(r.val));
        h += KD('\\mu_D=\\mu_1-\\mu_2=' + k(m1, 4) + '-' + k(m2, 4) + '=' + k(mu, 4)) +
          KD('\\sigma_D=\\sqrt{\\dfrac{\\sigma_1^2}{n_1}+\\dfrac{\\sigma_2^2}{n_2}}=\\sqrt{\\dfrac{' + k(s1, 4) + '^2}{' + n1 + '}+\\dfrac{' + k(s2, 4) + '^2}{' + n2 + '}}\\approx\\sqrt{' + sig(v1) + '+' + sig(v2) + '}' + ig(s, Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(s) || 1))))) + sig(s)) + r.tex;
        h += campanaDe(mu, s, r.area, [d], null, t('Distribución de la diferencia de medias.', 'Distribució de la diferència de mitjanes.', 'Distribution of the difference of means.'));
        h += (n1 > 30 && n2 > 30)
          ? bien(t('Las dos muestras tienen más de 30 individuos (y deben ser independientes).', 'Les dues mostres tenen més de 30 individus (i han de ser independents).', 'Both samples have more than 30 individuals (and they must be independent).'))
          : aviso(t('Alguna muestra tiene 30 o menos: solo vale si las dos poblaciones son normales.', 'Alguna mostra en té 30 o menys: només val si les dues poblacions són normals.', 'A sample has 30 or fewer: only valid if both populations are normal.'));
        return h;
      });
  };

  /* ==================================================================
     6.7 · teorema central del límite
     ================================================================== */
  R.tcl = function (node) {
    var POB = {
      uni: { nom: t('Uniforme entre 0 y 10', 'Uniforme entre 0 i 10', 'Uniform from 0 to 10'), mu: 5, s: Math.sqrt(100 / 12), x0: 0, x1: 10, f: function (r) { return 10 * r(); } },
      asi: { nom: t('Asimétrica (esperas)', 'Asimètrica (esperes)', 'Skewed (waiting times)'), mu: 2, s: 2, x0: 0, x1: 10, f: function (r) { return -2 * Math.log(1 - r()); } },
      bim: { nom: t('Con dos jorobas', 'Amb dos geps', 'With two humps'), mu: 5, s: Math.sqrt(9.36), x0: 0, x1: 10,
             f: function (r) { var c = r() < 0.5 ? 2 : 8, u = 1 - r(), w = r(); return c + 0.6 * Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); } },
      dado: { nom: t('Un dado', 'Un dau', 'A die'), mu: 3.5, s: Math.sqrt(35 / 12), x0: 1, x1: 6, red: 1, f: function (r) { return 1 + Math.floor(6 * r()); } },
      mon: { nom: t('Caras al lanzar 4 monedas', 'Cares en llançar 4 monedes', 'Heads in 4 coins'), mu: 2, s: 1, x0: 0, x1: 4, red: 1,
             f: function (r) { var c = 0; for (var i = 0; i < 4; i++) if (r() < 0.5) c++; return c; } }
    };
    var M = 3000;
    shell(node, t('El teorema central del límite', 'El teorema central del límit', 'The central limit theorem'),
      t('Elige una población cualquiera y el tamaño $n$. Se toman 3000 muestras y se dibujan sus medias. La curva roja es $N(\\mu,\\sigma/\\sqrt n)$.',
        'Tria una població qualsevol i la mida $n$. Es prenen 3000 mostres i se’n dibuixen les mitjanes. La corba vermella és $N(\\mu,\\sigma/\\sqrt n)$.',
        'Choose any population and the size $n$. 3000 samples are taken and their means drawn. The red curve is $N(\\mu,\\sigma/\\sqrt n)$.'),
      [
        { id: 'pob', label: t('Población', 'Població', 'Population'), type: 'select', value: 'asi', options: Object.keys(POB).map(function (x) { return { value: x, label: POB[x].nom }; }) },
        { id: 'n', label: '$n$', type: 'select', value: '2', options: [1, 2, 5, 10, 30, 50, 100].map(function (x) { return { value: String(x), label: String(x) }; }) },
        { id: 'esc', label: t('Eje de las medias', 'Eix de les mitjanes', 'Axis for the means'), type: 'select', value: 'zoom', options: [
          { value: 'zoom', label: t('Ampliado (ver la forma)', 'Ampliat (veure la forma)', 'Zoomed (see the shape)') },
          { value: 'igual', label: t('El de la población', 'El de la població', 'Same as the population') }] },
        { type: 'boton', label: t('Otras 3000 muestras', '3000 mostres més', 'Another 3000 samples'), onClick: function (c, ex) { ex.v = (ex.v || 0) + 1; } }
      ],
      function (v, ctl, ex) {
        var P = POB[v.pob], n = Number(v.n), r = azar(101 + n + 7919 * (ex.v || 0) + v.pob.charCodeAt(0));
        var pob = [], medias = [], i, j, s;
        for (i = 0; i < 20000; i++) pob.push(P.f(r));
        for (i = 0; i < M; i++) { for (s = 0, j = 0; j < n; j++) s += P.f(r); medias.push(s / n); }
        var se = P.s / Math.sqrt(n);
        var h = histograma({ vals: pob, x0: P.red ? P.x0 : P.x0 + 0.125, x1: P.red ? P.x1 : P.x1 - 0.125, w: P.red ? 1 : 0.25, H: 170, color: COL.gris,
          ticks: P.red ? [0, 1, 2, 3, 4, 5, 6] : [0, 2, 4, 6, 8, 10],
          alt: t('Forma de la población', 'Forma de la població', 'Shape of the population'), pie: t('La población (un individuo).', 'La població (un individu).', 'The population (one individual).') });
        var lo = v.esc === 'igual' ? P.x0 : Math.max(P.x0, P.mu - 4 * se), hi = v.esc === 'igual' ? P.x1 : Math.min(P.x1, P.mu + 4 * se);
        var w, x0, x1;
        if (P.red) {
          /* cada barra agrupa el mismo número de valores posibles de la media */
          var m = Math.max(1, Math.round((hi - lo) / 40 * n));
          w = m / n;
          x0 = P.x0 + (m - 1) / (2 * n);
          x0 += Math.max(0, Math.floor((lo - x0) / w)) * w;
          x1 = x0 + Math.ceil((hi - x0) / w) * w;
        } else {
          w = (hi - lo) / 40; x0 = lo + w / 2; x1 = hi - w / 2;
        }
        var paso = (hi - lo) / 4, dec = paso < 0.3 ? 2 : 1, tk = [];
        for (i = 0; i <= 4; i++) tk.push(red(lo + paso * i, dec));
        h += histograma({ vals: medias, x0: x0, x1: x1, w: w, H: 250, ticks: tk, dec: dec,
          curva: n > 1 ? function (x) { return dens(x, P.mu, se); } : null,
          alt: t('Histograma de 3000 medias muestrales', 'Histograma de 3000 mitjanes mostrals', 'Histogram of 3000 sample means'),
          pie: t('Las 3000 medias de muestras de tamaño ', 'Les 3000 mitjanes de mostres de mida ', 'The 3000 means of samples of size ') + n + '.' });
        h += tabla(['', t('Teoría', 'Teoria', 'Theory'), t('Simulación', 'Simulació', 'Simulation')], [
          [t('Media de las medias', 'Mitjana de les mitjanes', 'Mean of the means'), K('\\mu=' + k(P.mu, 3)), nu(media(medias), 3)],
          [t('Desviación típica', 'Desviació típica', 'Standard deviation'), K('\\sigma/\\sqrt n=' + k(se, 3)), nu(desv(medias), 3)]]);
        h += nota(n === 1 ? t('Con $n=1$ las «medias» son los propios datos: la forma es la de la población.', 'Amb $n=1$ les «mitjanes» són les mateixes dades: la forma és la de la població.', 'With $n=1$ the «means» are the data themselves: the shape is that of the population.')
          : n < 30 ? t('Aumenta $n$ y compara el histograma con la curva roja.', 'Augmenta $n$ i compara l’histograma amb la corba vermella.', 'Increase $n$ and compare the histogram with the red curve.')
                   : t('Las medias se parecen mucho a una normal; los datos individuales siguen igual.', 'Les mitjanes s’assemblen molt a una normal; les dades individuals continuen igual.', 'The means look very close to normal; the individual data are unchanged.'));
        return h;
      });
  };

  /* ==================================================================
     6.8 · intervalo central, identificar la variable y entrenador
     ================================================================== */
  R.intervaloCentral = function (node) {
    shell(node, t('Intervalo central', 'Interval central', 'Central interval'),
      t('¿Entre qué valores estará la media (o la proporción) de la muestra con la probabilidad elegida?',
        'Entre quins valors serà la mitjana (o la proporció) de la mostra amb la probabilitat triada?',
        'Between which values will the sample mean (or proportion) be with the chosen probability?'),
      [
        { id: 'tipo', label: t('Estadístico', 'Estadístic', 'Statistic'), type: 'select', value: 'm', options: [
          { value: 'm', label: t('Media muestral', 'Mitjana mostral', 'Sample mean') },
          { value: 'p', label: t('Proporción muestral', 'Proporció mostral', 'Sample proportion') }] },
        { id: 'mu', label: '$\\mu$', value: '22' }, { id: 's', label: '$\\sigma$', value: '9' },
        { id: 'p', label: '$p$', value: '0.3' },
        { id: 'n', label: '$n$', value: '81', inputmode: 'numeric' },
        { id: 'niv', label: t('Probabilidad central', 'Probabilitat central', 'Central probability'), type: 'select', value: '0.90', options: NIVEL }
      ],
      function (v, ctl) {
        var m = v.tipo === 'm';
        ver(ctl, 'mu', m); ver(ctl, 's', m); ver(ctl, 'p', !m);
        var n = entero(v.n, 1, 10000000, 'n'), z = ZC[v.niv], c, se;
        if (m) { c = num(v.mu, 'μ'); se = positivo(v.s, 'σ') / Math.sqrt(n); }
        else {
          c = prob(v.p, 'p'); se = Math.sqrt(c * (1 - c) / n);
          if (!(n * c > 5 && n * (1 - c) > 5)) throw Error(t('No se cumple np > 5 y nq > 5: no se puede usar la normal.', 'No es compleix np > 5 i nq > 5: no es pot fer servir la normal.', 'np > 5 and nq > 5 do not hold: the normal cannot be used.'));
        }
        var lo = c - z * se, hi = c + z * se;
        var h = resultado('(' + nu(lo, 4) + '; ' + nu(hi, 4) + ')', nu(100 * Number(v.niv), 0) + PCT);
        h += pasos([
          t('Error típico: ', 'Error típic: ', 'Standard error: ') + K((m ? '\\sigma/\\sqrt n' : '\\sqrt{pq/n}') + '' + ig(se, Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(se) || 1))))) + sig(se)),
          t('Valor crítico: ', 'Valor crític: ', 'Critical value: ') + K('z_{\\alpha/2}=' + k(z, 3)),
          t('Margen: ', 'Marge: ', 'Margin: ') + K('z_{\\alpha/2}\\cdot ' + sig(se) + '' + ig(z * se, Math.max(0, Math.min(6, 3 - Math.floor(Math.log10(Math.abs(z * se) || 1))))) + sig(z * se)),
          t('Intervalo: ', 'Interval: ', 'Interval: ') + K('(' + k(c, 4) + '-' + sig(z * se) + ';\\ ' + k(c, 4) + '+' + sig(z * se) + ')')
        ]);
        return h + campanaDe(c, se, [lo, hi], [lo, hi]);
      });
  };

  R.queVariable = function (node) {
    var X = 0, M = 1, Su = 2, P = 3, D = 4;
    quiz(node, t('¿De qué variable hablan?', 'De quina variable parlen?', 'Which variable is it about?'),
      t('Es el primer paso de cualquier problema. Busca la palabra clave: <b>uno, media, total, proporción o diferencia</b>.',
        'És el primer pas de qualsevol problema. Busca la paraula clau: <b>un, mitjana, total, proporció o diferència</b>.',
        'It is the first step of any problem. Look for the key word: <b>one, mean, total, proportion or difference</b>.'),
      ['$X$', '$\\bar X$', '$S_n$', '$\\hat P$', '$\\bar X_1-\\bar X_2$'].map(function (x) { return K(x.replace(/\$/g, '')); }),
      [
        { q: t('Probabilidad de que una bombilla dure más de 900 horas.', 'Probabilitat que una bombeta duri més de 900 hores.', 'Probability that a bulb lasts more than 900 hours.'), ok: X, por: t('Se pregunta por un solo individuo.', 'Es pregunta per un sol individu.', 'It asks about a single individual.') },
        { q: t('Probabilidad de que las 40 bombillas de una caja duren, de media, más de 900 horas.', 'Probabilitat que les 40 bombetes d’una caixa durin, de mitjana, més de 900 hores.', 'Probability that the 40 bulbs in a box last more than 900 hours on average.'), ok: M, por: t('La clave es «de media».', 'La clau és «de mitjana».', 'The key is «on average».') },
        { q: t('Probabilidad de que 30 maletas pesen en total más de 650 kg.', 'Probabilitat que 30 maletes pesin en total més de 650 kg.', 'Probability that 30 suitcases weigh more than 650 kg in total.'), ok: Su, por: t('La clave es «en total»: una suma.', 'La clau és «en total»: una suma.', 'The key is «in total»: a sum.') },
        { q: t('Probabilidad de que más del 55 % de 200 encuestados esté a favor.', 'Probabilitat que més del 55 % de 200 enquestats hi estigui a favor.', 'Probability that more than 55% of 200 people surveyed are in favour.'), ok: P, por: t('Es una proporción de la muestra.', 'És una proporció de la mostra.', 'It is a sample proportion.') },
        { q: t('Probabilidad de que la media del grupo A supere en más de 1 punto a la del grupo B.', 'Probabilitat que la mitjana del grup A superi en més d’1 punt la del grup B.', 'Probability that the mean of group A exceeds that of group B by more than 1 point.'), ok: D, por: t('Se comparan dos medias muestrales.', 'Es comparen dues mitjanes mostrals.', 'Two sample means are compared.') },
        { q: t('Una máquina llena sobres. Probabilidad de que el contenido medio de 16 sobres baje de 98 g.', 'Una màquina omple sobres. Probabilitat que el contingut mitjà de 16 sobres baixi de 98 g.', 'A machine fills sachets. Probability that the mean content of 16 sachets is below 98 g.'), ok: M, por: t('Contenido medio de una muestra.', 'Contingut mitjà d’una mostra.', 'Mean content of a sample.') },
        { q: t('Probabilidad de que un ascensor con 8 personas supere su carga máxima.', 'Probabilitat que un ascensor amb 8 persones superi la càrrega màxima.', 'Probability that a lift with 8 people exceeds its maximum load.'), ok: Su, por: t('La carga es la suma de los 8 pesos.', 'La càrrega és la suma dels 8 pesos.', 'The load is the sum of the 8 weights.') }
      ]);
  };

  R.entrenadorPAU = function (node) {
    function elige(r, L) { return L[Math.floor(r() * L.length)]; }
    function entreZ(r) { return elige(r, [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2, 2.25]) * (r() < 0.5 ? -1 : 1); }
    var GEN = {
      prop: function (r) {
        var p = elige(r, [0.15, 0.2, 0.25, 0.3, 0.4, 0.6]), n = elige(r, [100, 150, 200, 250, 400]);
        var s = Math.sqrt(p * (1 - p) / n), a = red(p + entreZ(r) * s, 2);
        if (a === p) a = red(p + 0.03, 2);
        var tipo = a > p ? 'mayor' : 'menor';
        var c = elige(r, [
          [t('recicla el vidrio', 'recicla el vidre', 'recycle glass')], [t('va al trabajo en bicicleta', 'va a la feina en bicicleta', 'cycle to work')],
          [t('tiene mascota', 'té mascota', 'have a pet')], [t('usa la biblioteca municipal', 'fa servir la biblioteca municipal', 'use the public library')]])[0];
        var res = normal('\\hat P', p, s, tipo, a);
        return { enun: t('En una ciudad, el ' + nu(100 * p, 0) + ' % de los habitantes ' + c + '. Se toma una muestra aleatoria de ' + n + ' habitantes. Halla la probabilidad de que la proporción de la muestra sea ' + (tipo === 'mayor' ? 'superior' : 'inferior') + ' al ' + nu(100 * a, 0) + ' %.',
                         'En una ciutat, el ' + nu(100 * p, 0) + ' % dels habitants ' + c + '. Es pren una mostra aleatòria de ' + n + ' habitants. Troba la probabilitat que la proporció de la mostra sigui ' + (tipo === 'mayor' ? 'superior' : 'inferior') + ' al ' + nu(100 * a, 0) + ' %.',
                         'In a city, ' + nu(100 * p, 0) + '% of residents ' + c + '. A random sample of ' + n + ' residents is taken. Find the probability that the sample proportion is ' + (tipo === 'mayor' ? 'above ' : 'below ') + nu(100 * a, 0) + '%.'),
          pas: [t('Variable: proporción muestral $\\hat P$.', 'Variable: proporció mostral $\\hat P$.', 'Variable: sample proportion $\\hat P$.'),
                t('Condiciones: ', 'Condicions: ', 'Conditions: ') + K('np=' + k(n * p, 2) + '>5,\\ nq=' + k(n * (1 - p), 2) + '>5'),
                K('\\hat P\\approx N(' + k(p, 4) + ';\\ ' + sig(s) + ')')].concat(res.lineas.map(K)), val: res.val };
      },
      media: function (r) {
        var c = elige(r, [
          [800, 100, 'h', t('La duración de un tipo de bombilla', 'La durada d’un tipus de bombeta', 'The lifetime of a type of bulb')],
          [35, 8, 'min', t('El tiempo de desplazamiento al instituto', 'El temps de desplaçament a l’institut', 'The travel time to school')],
          [500, 12, 'ml', t('El contenido de una botella', 'El contingut d’una ampolla', 'The content of a bottle')],
          [170, 9, 'cm', t('La altura de los jóvenes de una región', 'L’alçària dels joves d’una regió', 'The height of young people in a region')]]);
        var mu = c[0], s = c[1], n = elige(r, [36, 49, 64, 81, 100]), se = s / Math.sqrt(n);
        var a = red(mu + entreZ(r) * se, 1);
        if (a === mu) a = red(mu + se, 1);
        var tipo = a > mu ? 'mayor' : 'menor', res = normal('\\bar X', mu, se, tipo, a);
        return { enun: c[3] + t(' tiene media ', ' té mitjana ', ' has mean ') + mu + ' ' + c[2] + t(' y desviación típica ', ' i desviació típica ', ' and standard deviation ') + s + ' ' + c[2] +
              t('. Se toma una muestra aleatoria de tamaño ', '. Es pren una mostra aleatòria de mida ', '. A random sample of size ') + n + t('. Halla la probabilidad de que la media muestral sea ', '. Troba la probabilitat que la mitjana mostral sigui ', ' is taken. Find the probability that the sample mean is ') +
              (tipo === 'mayor' ? t('mayor que ', 'més gran que ', 'greater than ') : t('menor que ', 'més petita que ', 'less than ')) + nu(a, 1) + ' ' + c[2] + '.',
          pas: [t('Variable: media muestral $\\bar X$.', 'Variable: mitjana mostral $\\bar X$.', 'Variable: sample mean $\\bar X$.'),
                t('Condición: ', 'Condició: ', 'Condition: ') + K('n=' + n + '>30') + t(' (teorema central del límite).', ' (teorema central del límit).', ' (central limit theorem).'),
                K('\\bar X\\approx N\\!\\left(' + mu + ';\\ \\tfrac{' + s + '}{\\sqrt{' + n + '}}\\right)=N(' + mu + ';\\ ' + sig(se) + ')')].concat(res.lineas.map(K)), val: res.val };
      },
      suma: function (r) {
        var c = elige(r, [
          [23, 4, 'kg', t('El peso de una maleta', 'El pes d’una maleta', 'The weight of a suitcase')],
          [250, 15, 'g', t('El peso de un paquete de galletas', 'El pes d’un paquet de galetes', 'The weight of a packet of biscuits')],
          [30, 12, '€', t('El gasto de un cliente en una librería', 'La despesa d’un client en una llibreria', 'The amount a customer spends in a bookshop')]]);
        var mu = c[0], s = c[1], n = elige(r, [36, 40, 50, 64]), es = n * mu, ss = Math.sqrt(n) * s;
        var T = Math.round(es + entreZ(r) * ss);
        if (T === es) T = es + Math.round(ss);
        var tipo = T > es ? 'mayor' : 'menor', res = normal('S_{' + n + '}', es, ss, tipo, T);
        return { enun: c[3] + t(' tiene media ', ' té mitjana ', ' has mean ') + mu + ' ' + c[2] + t(' y desviación típica ', ' i desviació típica ', ' and standard deviation ') + s + ' ' + c[2] +
              t('. Halla la probabilidad de que el total de ', '. Troba la probabilitat que el total de ', '. Find the probability that the total of ') + n + t(' elegidos al azar sea ', ' triats a l’atzar sigui ', ' chosen at random is ') +
              (tipo === 'mayor' ? t('mayor que ', 'més gran que ', 'greater than ') : t('menor que ', 'més petit que ', 'less than ')) + T + ' ' + c[2] + '.',
          pas: [t('Variable: suma muestral $S_n$.', 'Variable: suma mostral $S_n$.', 'Variable: sample total $S_n$.'),
                t('Condición: ', 'Condició: ', 'Condition: ') + K('n=' + n + '>30'),
                K('S_{' + n + '}\\approx N(n\\mu;\\ \\sqrt n\\,\\sigma)=N(' + es + ';\\ ' + sig(ss) + ')')].concat(res.lineas.map(K)), val: res.val };
      },
      dif: function (r) {
        var m1 = elige(r, [68, 70, 72, 75]), m2 = m1 - elige(r, [2, 3, 4]), s1 = elige(r, [8, 9, 10, 12]), s2 = elige(r, [8, 10, 11]),
            n1 = elige(r, [40, 50, 64, 100]), n2 = elige(r, [36, 45, 60, 80]), s = Math.sqrt(s1 * s1 / n1 + s2 * s2 / n2), mu = m1 - m2;
        var d = elige(r, [0, 1, 5, 6]), tipo = d > mu ? 'mayor' : 'menor', res = normal('D', mu, s, tipo, d);
        return { enun: t('Las puntuaciones de dos grupos tienen medias ' + m1 + ' y ' + m2 + ' y desviaciones típicas ' + s1 + ' y ' + s2 + '. Se toman muestras independientes de ' + n1 + ' y ' + n2 + ' personas. Halla la probabilidad de que la diferencia de medias muestrales (primera menos segunda) sea ' + (tipo === 'mayor' ? 'mayor' : 'menor') + ' que ' + d + '.',
                         'Les puntuacions de dos grups tenen mitjanes ' + m1 + ' i ' + m2 + ' i desviacions típiques ' + s1 + ' i ' + s2 + '. Es prenen mostres independents de ' + n1 + ' i ' + n2 + ' persones. Troba la probabilitat que la diferència de mitjanes mostrals (primera menys segona) sigui ' + (tipo === 'mayor' ? 'més gran' : 'més petita') + ' que ' + d + '.',
                         'The scores of two groups have means ' + m1 + ' and ' + m2 + ' and standard deviations ' + s1 + ' and ' + s2 + '. Independent samples of ' + n1 + ' and ' + n2 + ' people are taken. Find the probability that the difference of sample means (first minus second) is ' + (tipo === 'mayor' ? 'greater' : 'less') + ' than ' + d + '.'),
          pas: [t('Variable: $D=\\bar X_1-\\bar X_2$.', 'Variable: $D=\\bar X_1-\\bar X_2$.', 'Variable: $D=\\bar X_1-\\bar X_2$.'),
                t('Condiciones: muestras independientes con ', 'Condicions: mostres independents amb ', 'Conditions: independent samples with ') + K('n_1,n_2>30'),
                K('D\\approx N\\!\\left(' + mu + ';\\ \\sqrt{\\tfrac{' + s1 + '^2}{' + n1 + '}+\\tfrac{' + s2 + '^2}{' + n2 + '}}\\right)=N(' + mu + ';\\ ' + sig(s) + ')')].concat(res.lineas.map(K)), val: res.val };
      },
      tam: function (r) {
        var s = elige(r, [6, 9, 12, 15, 18, 24]), e = elige(r, [0.8, 1, 1.5, 2, 2.5]), lim = Math.pow(s / e, 2), min = Math.floor(lim + 1e-7) + 1;
        return { enun: t('Una variable tiene desviación típica ' + nu(s, 2) + '. ¿Qué tamaño muestral mínimo hace que el error típico de la media sea menor que ' + nu(e, 2) + '?',
                         'Una variable té desviació típica ' + nu(s, 2) + '. Quina és la mida mostral mínima perquè l’error típic de la mitjana sigui menor que ' + nu(e, 2) + '?',
                         'A variable has standard deviation ' + nu(s, 2) + '. What is the smallest sample size that makes the standard error of the mean less than ' + nu(e, 2) + '?'),
          pas: [t('Se plantea la inecuación: ', 'Es planteja la inequació: ', 'Set up the inequality: ') + K('\\dfrac{' + k(s, 2) + '}{\\sqrt n}<' + k(e, 2)),
                t('Se despeja: ', 'S’aïlla: ', 'Solve: ') + K('\\sqrt n>\\dfrac{' + k(s, 2) + '}{' + k(e, 2) + '}\\Rightarrow n>' + k(lim, 2)),
                t('$n$ es entero y la desigualdad es estricta.', '$n$ és enter i la desigualtat és estricta.', '$n$ is a whole number and the inequality is strict.')], val: null, txt: 'n = ' + min };
      }
    };
    var TIP = ['prop', 'media', 'suma', 'dif', 'tam'];
    shell(node, t('Entrenador de problemas', 'Entrenador de problemes', 'Problem trainer'),
      t('Lee el enunciado, resuélvelo en el cuaderno y después despliega la solución.',
        'Llegeix l’enunciat, resol-lo a la llibreta i després desplega la solució.',
        'Read the question, solve it on paper and then open the solution.'),
      [
        { id: 'tipo', label: t('Tipo de problema', 'Tipus de problema', 'Type of problem'), type: 'select', value: 'azar', options: [
          { value: 'azar', label: t('Cualquiera (sin pistas)', 'Qualsevol (sense pistes)', 'Any (no hints)') },
          { value: 'prop', label: t('Proporción', 'Proporció', 'Proportion') }, { value: 'media', label: t('Media', 'Mitjana', 'Mean') },
          { value: 'suma', label: t('Suma', 'Suma', 'Total') }, { value: 'dif', label: t('Diferencia de medias', 'Diferència de mitjanes', 'Difference of means') },
          { value: 'tam', label: t('Tamaño muestral', 'Mida mostral', 'Sample size') }] },
        { type: 'boton', label: t('Nuevo problema', 'Nou problema', 'New problem'), onClick: function (c, ex) { ex.i = (ex.i || 0) + 1; ex.ver = false; } },
        { type: 'boton', label: t('Ver u ocultar la solución', 'Veure o amagar la solució', 'Show or hide the solution'), onClick: function (c, ex) { ex.ver = !ex.ver; } }
      ],
      function (v, ctl, ex) {
        var i = ex.i || 0;
        if (ex.ant !== v.tipo) { ex.ant = v.tipo; ex.ver = false; }
        var r = azar(4001 + 97 * i), tipo = v.tipo === 'azar' ? TIP[Math.floor(r() * TIP.length)] : v.tipo;
        var P = GEN[tipo](r);
        var h = tarjeta(t('Problema ', 'Problema ', 'Problem ') + (i + 1), '<p>' + P.enun + '</p>');
        if (ex.ver) h += pasos(P.pas) + resultado(P.val === null ? P.txt : nf(P.val, 4), P.val === null ? t('tamaño mínimo', 'mida mínima', 'minimum size') : enPct(P.val));
        return h;
      });
  };

  R.mapaTema6 = function (node) {
    var M = [
      { id: '6.1', pag: '01-poblacion-muestra', col: '#1a6fc4',
        tit: t('Población y muestra', 'Població i mostra', 'Population and sample'),
        preg: t('¿Sobre quién quiero saber y a quién observo?', 'De qui vull saber i a qui observo?', 'Who do I want to know about and whom do I observe?'),
        idea: t('El parámetro describe la población y es fijo; el estadístico sale de la muestra y cambia.', 'El paràmetre descriu la població i és fix; l’estadístic surt de la mostra i canvia.', 'The parameter describes the population and is fixed; the statistic comes from the sample and varies.'),
        form: '\\mu,\\ \\sigma,\\ p\\quad\\text{vs.}\\quad \\bar x,\\ s,\\ \\hat p',
        ej: t('400 vecinos de un municipio de 41 300.', '400 veïns d’un municipi de 41 300.', '400 residents of a town of 41,300.') },
      { id: '6.2', pag: '02-muestreo-representatividad', col: '#00796b',
        tit: t('Representatividad y sesgo', 'Representativitat i biaix', 'Representativeness and bias'),
        caja: t('Sesgo y error', 'Biaix i error', 'Bias and error'),
        preg: t('¿Me puedo fiar de la muestra?', 'Em puc refiar de la mostra?', 'Can I trust the sample?'),
        idea: t('El error muestral disminuye con n; el sesgo no.', 'L’error mostral disminueix amb n; el biaix no.', 'Sampling error decreases with n; bias does not.'),
        form: '\\text{error}=\\text{error muestral}+\\text{sesgo}',
        ej: t('2,4 millones de respuestas sesgadas fallaron en 1936.', '2,4 milions de respostes esbiaixades van fallar el 1936.', '2.4 million biased answers got it wrong in 1936.') },
      { id: '6.3', pag: '03-1-muestreo-simple-sistematico', col: '#e07b00',
        tit: t('Tipos de muestreo', 'Tipus de mostreig', 'Types of sampling'),
        preg: t('¿Cómo elijo la muestra?', 'Com trio la mostra?', 'How do I choose the sample?'),
        idea: t('Simple, sistemático, estratificado y por conglomerados.', 'Simple, sistemàtic, estratificat i per conglomerats.', 'Simple, systematic, stratified and cluster.'),
        form: 'h=\\left[\\tfrac{N}{n}\\right]\\qquad n_i=\\tfrac{N_i}{N}\\,n',
        ej: t('1300 alumnos, muestra de 90: h = 14.', '1300 alumnes, mostra de 90: h = 14.', '1300 students, sample of 90: h = 14.') },
      { id: '6.4', pag: '04-distribucion-proporcion', col: '#8e24aa',
        tit: t('Proporción muestral', 'Proporció mostral', 'Sample proportion'),
        preg: t('¿Cómo varía un porcentaje?', 'Com varia un percentatge?', 'How does a percentage vary?'),
        idea: t('Con np y nq mayores que 5 es aproximadamente normal.', 'Amb np i nq més grans que 5 és aproximadament normal.', 'With np and nq above 5 it is approximately normal.'),
        form: '\\hat P\\approx N\\!\\left(p,\\sqrt{\\tfrac{pq}{n}}\\right)',
        ej: t('p = 0,40 y n = 100: 69,22 % entre 0,35 y 0,45.', 'p = 0,40 i n = 100: 69,22 % entre 0,35 i 0,45.', 'p = 0.40 and n = 100: 69.22% between 0.35 and 0.45.') },
      { id: '6.5', pag: '05-1-distribucion-media', col: '#c0392b',
        tit: t('Media muestral', 'Mitjana mostral', 'Sample mean'),
        preg: t('¿Cómo varía una media?', 'Com varia una mitjana?', 'How does a mean vary?'),
        idea: t('Se centra en μ y se dispersa √n veces menos.', 'Se centra en μ i es dispersa √n vegades menys.', 'It centres on μ and spreads √n times less.'),
        form: '\\bar X\\sim N\\!\\left(\\mu,\\tfrac{\\sigma}{\\sqrt n}\\right)',
        ej: t('64 baterías: P(media > 12,5) = 0,0475.', '64 bateries: P(mitjana > 12,5) = 0,0475.', '64 batteries: P(mean > 12.5) = 0.0475.') },
      { id: '6.6', pag: '05-2-suma-muestral', col: '#5d4037',
        tit: t('Suma muestral', 'Suma mostral', 'Sample total'),
        preg: t('¿Y si preguntan por un total?', 'I si pregunten per un total?', 'What if they ask about a total?'),
        idea: t('Se suman las medias y las varianzas.', 'Se sumen les mitjanes i les variàncies.', 'Means and variances add up.'),
        form: 'S_n\\sim N(n\\mu,\\sqrt n\\,\\sigma)',
        ej: t('10 personas en un ascensor: P(total > 800) = 0,0174.', '10 persones en un ascensor: P(total > 800) = 0,0174.', '10 people in a lift: P(total > 800) = 0.0174.') },
      { id: '6.7', pag: '06-diferencia-medias', col: '#37474f',
        tit: t('Diferencia de medias', 'Diferència de mitjanes', 'Difference of means'),
        preg: t('¿Cómo comparo dos grupos?', 'Com comparo dos grups?', 'How do I compare two groups?'),
        idea: t('Se restan las medias y se suman las varianzas.', 'Es resten les mitjanes i se sumen les variàncies.', 'Subtract the means and add the variances.'),
        form: '\\sigma_D=\\sqrt{\\tfrac{\\sigma_1^2}{n_1}+\\tfrac{\\sigma_2^2}{n_2}}',
        ej: t('Dos muestras de 100: P(D > 1) = 0,0262.', 'Dues mostres de 100: P(D > 1) = 0,0262.', 'Two samples of 100: P(D > 1) = 0.0262.') },
      { id: '6.8', pag: '07-teorema-central-limite', col: '#1565c0',
        tit: t('Teorema central del límite', 'Teorema central del límit', 'Central limit theorem'),
        preg: t('¿Por qué aparece siempre la normal?', 'Per què apareix sempre la normal?', 'Why does the normal keep appearing?'),
        idea: t('Para n grande, la media es aproximadamente normal sea cual sea la población.', 'Per a n gran, la mitjana és aproximadament normal sigui quina sigui la població.', 'For large n the mean is approximately normal whatever the population.'),
        form: 'n>30\\ \\Rightarrow\\ \\bar X\\approx N\\!\\left(\\mu,\\tfrac{\\sigma}{\\sqrt n}\\right)',
        ej: t('36 personas: P(media de mensajes < 35) = 0,0668.', '36 persones: P(mitjana de missatges < 35) = 0,0668.', '36 people: P(mean messages < 35) = 0.0668.') }
    ];
    if (t('es', 'ca', 'en') === 'ca') M[1].form = '\\text{error total}=\\text{error mostral}+\\text{biaix}';
    else if (t('es', 'ca', 'en') === 'en') M[1].form = '\\text{total error}=\\text{sampling error}+\\text{bias}';
    else M[1].form = '\\text{error total}=\\text{error muestral}+\\text{sesgo}';
    var ap = t('Apartado', 'Apartat', 'Section');

    function lineas(txt, max) {
      var pal = txt.split(' '), l1 = '', l2 = '';
      pal.forEach(function (w) {
        if (!l2 && (!l1 || (l1 + ' ' + w).trim().length <= max)) l1 = (l1 + ' ' + w).trim();
        else l2 = (l2 + ' ' + w).trim();
      });
      return [l1, l2];
    }
    function mapa(sel) {
      var W = S.ancho(), nc = W >= 660 ? 4 : W >= 420 ? 3 : 2, hueco = W < 340 ? 12 : 18, bh = 92, paso = bh + 18;
      var bw = (W - 8 - hueco * (nc - 1)) / nc, filas = Math.ceil(M.length / nc), H = filas * paso + 6, g = '';
      var tam = bw >= 170 ? 16 : bw >= 130 ? 14 : 13, max = Math.min(19, Math.floor(bw / (tam * 0.52)));
      M.forEach(function (m, i) {
        var fila = Math.floor(i / nc), col = i % nc;
        var enFila = fila === filas - 1 ? M.length - nc * fila : nc;
        var x = 4 + col * (bw + hueco) + (nc - enFila) * (bw + hueco) / 2, y = 8 + fila * paso;
        var on = i === sel, l = lineas(m.caja || m.tit, max);
        g += '<g data-bloque="' + i + '" style="cursor:pointer">' +
          '<rect x="' + x + '" y="' + y + '" width="' + bw + '" height="' + bh + '" rx="12" fill="' + (on ? m.col : '#f4f7f9') + '" stroke="' + m.col + '" stroke-width="' + (on ? 4 : 2) + '"/>' +
          sx(x + bw / 2, y + 30, m.id, { size: 21, weight: 700, fill: on ? '#fff' : m.col }) +
          sx(x + bw / 2, y + 56, l[0], { size: tam, weight: 600, fill: on ? '#fff' : COL.texto }) +
          (l[1] ? sx(x + bw / 2, y + 76, l[1], { size: tam, weight: 600, fill: on ? '#fff' : COL.texto }) : '') + '</g>';
        if (col < enFila - 1) g += sl(x + bw, y + bh / 2, x + bw + hueco, y + bh / 2, COL.eje, 2.4);
      });
      return figura(g, W, H, t('Mapa del tema', 'Mapa del tema', 'Topic map'),
        t('Pulsa un bloque o elígelo en el selector.', 'Prem un bloc o tria’l al selector.', 'Click a block or choose it from the menu.'));
    }

    var api = shell(node, t('Mapa del tema', 'Mapa del tema', 'Topic map'),
      t('Cada apartado responde a una pregunta y aporta una herramienta.',
        'Cada apartat respon una pregunta i aporta una eina.',
        'Each section answers one question and gives you one tool.'),
      [ { id: 'ap', label: ap, type: 'select', value: '0', options: M.map(function (m, i) { return { value: String(i), label: m.id + ' · ' + m.tit }; }) } ],
      function (v) {
        var i = Number(v.ap), m = M[i];
        return mapa(i) +
          tarjeta(ap + ' ' + m.id + ' · ' + m.tit,
            '<p><b>' + t('Pregunta que responde:', 'Pregunta que respon:', 'Question it answers:') + '</b> ' + m.preg + '</p>' +
            '<p>' + m.idea + '</p>' + KD(m.form) +
            '<p><b>' + t('Ejemplo:', 'Exemple:', 'Example:') + '</b> ' + m.ej + '</p>' +
            '<p><a href="' + m.pag + '.html">' + t('Ir al apartado ', 'Ves a l’apartat ', 'Go to section ') + m.id + '</a></p>') +
          tabla([ap, t('Pregunta', 'Pregunta', 'Question')], M.map(function (x, j) {
            return { celdas: [x.id + ' · ' + x.tit, x.preg], clase: j === i ? 'ap-hi' : '' };
          }));
      });
    api.out.addEventListener('click', function (ev) {
      var g = ev.target.closest('[data-bloque]');
      if (!g) return;
      api.ctl.ap.value = g.getAttribute('data-bloque');
      api.run();
    });
  };
})();
