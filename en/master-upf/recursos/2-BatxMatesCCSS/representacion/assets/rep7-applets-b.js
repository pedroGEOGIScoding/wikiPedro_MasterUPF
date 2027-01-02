/* =====================================================================
   rep7-applets-b.js · Tema 7 Representación de funciones · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/representacion/assets/rep7-applets-b.js

   Applets de los apartados 7.6 a 7.11. Usa el núcleo window.REP7 de
   rep7-applets.js, que debe cargarse antes.

   El mismo archivo sirve para los tres idiomas. Si se cambia algo, hay
   que copiarlo a las tres carpetas (es, ca, en).
   ===================================================================== */
(function () {
  'use strict';
  var M = window.REP7;
  if (!M) return;
  var R = M.registry,
      t = M.t, esc = M.esc, nu = M.nu, k = M.k, K = M.K, KD = M.KD,
      num = M.num, escribe = M.escribe, F = M.F, fr = M.fr, add = M.add, sub = M.sub,
      mul = M.mul, div = M.div, val = M.val, sg = M.sg, esCero = M.esCero, ft = M.ft,
      trim = M.trim, poli = M.poli, grado = M.grado, nulo = M.nulo, evn = M.evn, pneg = M.pneg,
      pt = M.pt, inf = M.inf, grafica = M.grafica, shell = M.shell, resultado = M.resultado, tarjeta = M.tarjeta,
      nota = M.nota, aviso = M.aviso, bien = M.bien, mal = M.mal, kvs = M.kvs, pasos = M.pasos,
      preset = M.preset, ver = M.ver, par = M.par, deriv = M.deriv, ceros = M.ceros, xIgual = M.xIgual,
      unicos = M.unicos, tramos = M.tramos, tablaSignos = M.tablaSignos, familia = M.familia, campos = M.campos, lee = M.lee,
      vt = M.vt, trozosDom = M.trozosDom, rangoY = M.rangoY, rangoX = M.rangoX, muestras = M.muestras, recta = M.recta,
      dominioTex = M.dominioTex, criticos = M.criticos, extremos = M.extremos, nombreExt = M.nombreExt, punto = M.punto, simetria = M.simetria,
      simTexto = M.simTexto, cerosF = M.cerosF, analizaRamas = M.analizaRamas, ventana = M.ventana, presetsF = M.presetsF, CERO = M.CERO,
      UNO = M.UNO, COL = M.COL, SEP = M.SEP, AYUDA = M.AYUDA;


  /* ==================================================================
     7.6 - 7.8 · Constructor de gráficas paso a paso
     ================================================================== */
  function constructorG(node, titulo, tipos, def, lista) {
    var cs = campos(tipos, def.tipo, def.P, def.Q);
    cs.push(presetsF(lista));
    cs.push({ type: 'boton', label: t('◀ Paso anterior', '◀ Pas anterior', '◀ Previous step'), onClick: function (c, x) { x.paso = Math.max(1, (x.paso || 1) - 1); } });
    cs.push({ type: 'boton', label: t('Paso siguiente ▶', 'Pas següent ▶', 'Next step ▶'), onClick: function (c, x) { x.paso = Math.min(6, (x.paso || 1) + 1); } });
    cs.push({ type: 'boton', label: t('Ver todo', 'Veure-ho tot', 'Show all'), onClick: function (c, x) { x.paso = 6; } });
    var api = shell(node, titulo, t('Avanza paso a paso y, antes de pulsar, intenta calcularlo en el cuaderno. Coeficientes de <b>mayor a menor grado</b>.',
      'Avança pas a pas i, abans de prémer, intenta calcular-ho al quadern. Coeficients de <b>major a menor grau</b>.',
      'Move forward step by step and try each one on paper before clicking. Coefficients from <b>highest to lowest degree</b>.'), cs, function (v, ctl, x) {
      x.paso = x.paso || 1;
      var paso = x.paso, fam = lee(v, ctl), dom = dominioTex(fam);
      if (tipos.length === 1) ver(ctl, 'tipo', false);
      if (dom === '\\emptyset') return mal(t('La función no existe en ningún punto.', 'La funció no existeix en cap punt.', 'The function does not exist anywhere.'));
      var zeros = cerosF(fam), cy = fam.dom(0) ? vt(fam, { v: 0, ex: CERO }) : null;
      var R_ = analizaRamas(fam), E = nulo(fam.N) ? { tr: [], ext: [], cortes: [], cr: [] } : extremos(fam);
      var ex = E.ext.filter(function (e) { return e.tipo !== 'no'; });
      var w = ventana(fam, E, zeros, R_), X = w.X, Y = w.Y;
      var tit = [t('Dominio', 'Domini', 'Domain'), t('Cortes con los ejes', 'Talls amb els eixos', 'Intercepts'), t('Simetría', 'Simetria', 'Symmetry'),
        t('Asíntotas y ramas', 'Asímptotes i branques', 'Asymptotes and branches'), t('Monotonía y extremos', 'Monotonia i extrems', 'Monotonicity and extrema'), t('Esbozo', 'Esbós', 'Sketch')];
      var txt = [
        K('f(x)=' + fam.tex) + ', ' + K('\\operatorname{Dom}f=' + dom),
        (zeros.length ? t('Eje $X$: ', 'Eix $X$: ', '$X$ axis: ') + zeros.map(function (c) { return K((c.aprox ? '\\approx' : '') + par(c.tex, '0')); }).join(', ') : t('No corta el eje $X$', 'No talla l’eix $X$', 'It does not meet the $X$ axis')) + '. ' +
          (cy ? t('Eje $Y$: ', 'Eix $Y$: ', '$Y$ axis: ') + K((cy.igual === '=' ? '' : '\\approx') + par('0', cy.tex)) : t('No corta el eje $Y$', 'No talla l’eix $Y$', 'It does not meet the $Y$ axis')) + '.',
        simTexto(simetria(fam)) + '.',
        R_.A.join(' '),
        E.tr.length ? K('f\'(x)=' + fam.d1) + '. ' + (ex.length ? ex.map(function (e) { return '<b>' + nombreExt(e) + '</b> ' + K(punto(e)); }).join('; ') : t('Sin extremos', 'Sense extrems', 'No extrema')) + '.' : t('Función constante.', 'Funció constant.', 'Constant function.'),
        t('Une los puntos respetando las asíntotas y las flechas. Comprueba que el dibujo concuerda con todo lo anterior.', 'Uneix els punts respectant les asímptotes i les fletxes. Comprova que el dibuix concorda amb tot l’anterior.', 'Join the points respecting the asymptotes and arrows. Check that the drawing agrees with everything above.')
      ];
      var L = [], i;
      for (i = 0; i < paso; i++) L.push('<b>' + tit[i] + '.</b> ' + txt[i]);
      var spec = { x0: X[0], x1: X[1], y0: Y[0], y1: Y[1], segs: [], pts: [], vlines: [], hlines: [], zonas: [] };
      /* zonas sin gráfica */
      if (fam.tipo === 'ln' || fam.tipo === 'raiz') {
        tramos(fam.fuera, function (z) { return fam.dom(z) ? 1 : null; }).forEach(function (tr) {
          if (tr.s === null) spec.zonas.push({ a: tr.a ? tr.a.v : X[0], b: tr.b ? tr.b.v : X[1] });
        });
      }
      if (fam.tipo === 'rac') spec.vlines = fam.fuera.map(function (c) { return { x: c.v, color: COL.gris }; });
      if (paso >= 2) {
        zeros.forEach(function (c) { spec.pts.push({ x: c.v, y: 0, color: COL.texto }); });
        if (cy) spec.pts.push({ x: 0, y: cy.v, color: COL.naranja });
      }
      if (paso >= 4) {
        spec.vlines = R_.vl.map(function (c) { return { x: c.v, color: COL.rojo }; });
        spec.hlines = R_.hl.map(function (h) { return { y: h.y, color: COL.naranja }; });
        if (paso < 6) {
          var an = (X[1] - X[0]) * 0.12;
          spec.segs = trozosDom(fam, X[0], X[0] + an).concat(trozosDom(fam, X[1] - an, X[1]));
          R_.vl.forEach(function (c) { spec.segs = spec.segs.concat(trozosDom(fam, c.v - an / 2, c.v), trozosDom(fam, c.v, c.v + an / 2)); });
        }
      }
      if (paso >= 5) ex.forEach(function (e) { spec.pts.push({ x: e.c.v, y: e.y.v, color: e.tipo === 'max' ? COL.rojo : COL.verde }); });
      if (paso >= 6) {
        spec.segs = trozosDom(fam, X[0], X[1]);
        R_.huecos.forEach(function (p) { spec.pts.push({ x: p.x, y: p.y, open: true }); });
      }
      var pies = [t('Rosa: zonas donde no hay función.', 'Rosa: zones on no hi ha funció.', 'Pink: regions with no function.'),
        t('Puntos de corte.', 'Punts de tall.', 'Intercepts.'), t('Fíjate en si habrá simetría.', 'Fixa’t en si hi haurà simetria.', 'Think about the symmetry.'),
        t('Primero las asíntotas y los extremos lejanos.', 'Primer les asímptotes i els extrems llunyans.', 'First the asymptotes and the far ends.'),
        t('Rojo: máximo. Verde: mínimo.', 'Vermell: màxim. Verd: mínim.', 'Red: maximum. Green: minimum.'), t('Gráfica completa.', 'Gràfica completa.', 'Complete graph.')];
      spec.pie = pies[paso - 1];
      return kvs([[t('Paso', 'Pas', 'Step'), paso + ' / 6']]) + pasos(L) +
        (paso >= 5 && E.tr.length ? tablaSignos(E.tr, 'f\'', t('crece ↗', 'creix ↗', 'rises ↗'), t('decrece ↘', 'decreix ↘', 'falls ↘')) : '') +
        grafica(spec);
    });
    api.node._paso = function (n) { api.extra.paso = n; api.run(); };
  }

  R.conPol = function (node) {
    constructorG(node, t('Polinomios, paso a paso', 'Polinomis, pas a pas', 'Polynomials, step by step'), ['pol'], { tipo: 'pol', P: '1 -6 9 0' }, [
      { l: 'x³ − 6x² + 9x', v: { tipo: 'pol', P: '1 -6 9 0' } }, { l: 'x³ − 3x', v: { tipo: 'pol', P: '1 0 -3 0' } },
      { l: 'x⁴ − 4x²', v: { tipo: 'pol', P: '1 0 -4 0 0' } }, { l: '−x³ + 3x + 2', v: { tipo: 'pol', P: '-1 0 3 2' } },
      { l: 'x² − 4x + 3', v: { tipo: 'pol', P: '1 -4 3' } }]);
  };
  R.conRac = function (node) {
    constructorG(node, t('Racionales, paso a paso', 'Racionals, pas a pas', 'Rational functions, step by step'), ['rac'], { tipo: 'rac', P: '-1 0 0', Q: '1 0 -4' }, [
      { l: '−x²/(x² − 4)', v: { tipo: 'rac', P: '-1 0 0', Q: '1 0 -4' } }, { l: '3x²/(x² − 1)', v: { tipo: 'rac', P: '3 0 0', Q: '1 0 -1' } },
      { l: '(x + 1)/(x − 2)', v: { tipo: 'rac', P: '1 1', Q: '1 -2' } }, { l: '4x/(x² + 1)', v: { tipo: 'rac', P: '4 0', Q: '1 0 1' } },
      { l: '(x² − 4)/(x + 2)', v: { tipo: 'rac', P: '1 0 -4', Q: '1 2' } }]);
  };
  R.conExp = function (node) {
    constructorG(node, t('Exponenciales y logaritmos, paso a paso', 'Exponencials i logaritmes, pas a pas', 'Exponentials and logarithms, step by step'), ['pexp', 'ln'], { tipo: 'pexp', P: '1', Q: '-1 0 0' }, [
      { l: 'e^(−x²)', v: { tipo: 'pexp', P: '1', Q: '-1 0 0' } }, { l: 'ln(x² − 9)', v: { tipo: 'ln', P: '1 0 -9' } },
      { l: 'x·e^(−x)', v: { tipo: 'pexp', P: '1 0', Q: '-1 0' } }, { l: 'ln(x² + 1)', v: { tipo: 'ln', P: '1 0 1' } },
      { l: 'e^(x − 1)', v: { tipo: 'pexp', P: '1', Q: '1 -1' } }, { l: 'ln(4 − x²)', v: { tipo: 'ln', P: '-1 0 4' } }]);
  };
  R.conRaiz = function (node) {
    constructorG(node, t('Funciones con raíz, paso a paso (ampliación)', 'Funcions amb arrel, pas a pas (ampliació)', 'Square-root functions, step by step (extension)'), ['raiz'], { tipo: 'raiz', P: '1 -4 0' }, [
      { l: '√(x² − 4x)', v: { tipo: 'raiz', P: '1 -4 0' } }, { l: '√(9 − x²)', v: { tipo: 'raiz', P: '-1 0 9' } },
      { l: '√(x + 4)', v: { tipo: 'raiz', P: '1 4' } }, { l: '√(x² + 1)', v: { tipo: 'raiz', P: '1 0 1' } }]);
  };

  R.parametros7 = function (node) {
    shell(node, t('Hallar a y b: «extremo en P» son dos datos', 'Trobar a i b: «extrem a P» són dues dades', 'Find a and b: “extremum at P” gives two facts'),
      t('$f(x)=x^3+ax^2+cx+b$ tiene un extremo relativo en $P(x_0,y_0)$.', '$f(x)=x^3+ax^2+cx+b$ té un extrem relatiu a $P(x_0,y_0)$.', '$f(x)=x^3+ax^2+cx+b$ has a local extremum at $P(x_0,y_0)$.'),
      [
        { id: 'x', label: '$x_0$', value: '1' }, { id: 'y', label: '$y_0$', value: '-3' }, { id: 'c', label: '$c$', value: '-1' },
        { type: 'presets', list: [
          { label: 'P(1, −3), c = −1', apply: preset({ x: '1', y: '-3', c: '-1' }) }, { label: 'P(2, 0), c = 0', apply: preset({ x: '2', y: '0', c: '0' }) },
          { label: 'P(−1, 4), c = −9', apply: preset({ x: '-1', y: '4', c: '-9' }) }] }
      ],
      function (v) {
        var x = fr(v.x, 'x0'), y = fr(v.y, 'y0'), c = fr(v.c, 'c');
        if (esCero(x)) throw Error(t('Elige x₀ distinto de 0 para que quede un único valor de a.', 'Tria x₀ diferent de 0 perquè quedi un únic valor de a.', 'Choose x₀ other than 0 so that a has a single value.'));
        var x2 = mul(x, x), a = div(sub(mul(F(-3), x2), c), mul(F(2), x));
        var b = sub(sub(sub(y, mul(x2, x)), mul(a, x2)), mul(c, x));
        var P = trim([UNO, a, c, b]), d2 = add(mul(F(6), x), mul(F(2), a));
        var L = [
          t('La gráfica pasa por $P$: ', 'La gràfica passa per $P$: ', 'The graph goes through $P$: ') + K('f(' + ft(x) + ')=' + ft(y)),
          t('En el extremo la derivada se anula: ', 'A l’extrem la derivada s’anul·la: ', 'The derivative is zero at the extremum: ') + K('f\'(x)=3x^2+2ax' + (esCero(c) ? '' : (sg(c) > 0 ? '+' : '') + ft(c))) + ', ' + K('f\'(' + ft(x) + ')=0'),
          t('De la segunda: ', 'De la segona: ', 'From the second: ') + K('a=' + ft(a)) + t('. Sustituyendo en la primera: ', '. Substituint a la primera: ', '. Substituting into the first: ') + K('b=' + ft(b)),
          K('f\'\'(' + ft(x) + ')=' + ft(d2)) + ' → ' + (sg(d2) < 0 ? t('máximo', 'màxim', 'maximum') : sg(d2) > 0 ? t('mínimo', 'mínim', 'minimum') : t('aquí no hay extremo: el dato del enunciado no se cumple', 'aquí no hi ha extrem: la dada de l’enunciat no es compleix', 'there is no extremum here: the statement does not hold'))
        ];
        var f = function (z) { return evn(P, z); }, X = rangoX([val(x)], 2.5), Yv = rangoY([val(y), evn(P, 0)]);
        return pasos(L) + resultado(K('f(x)=' + pt(P)), t('la función buscada', 'la funció buscada', 'the function we want')) +
          grafica({ x0: X[0], x1: X[1], y0: Yv[0], y1: Yv[1], segs: [{ f: f }], pts: [{ x: val(x), y: val(y), color: sg(d2) < 0 ? COL.rojo : COL.verde }] });
      });
  };

  /* ==================================================================
     7.9 · A trozos y valor absoluto
     ================================================================== */
  R.trozos = function (node) {
    var ops = [{ value: 'pol', label: t('Polinomio', 'Polinomi', 'Polynomial') }, { value: 'rac', label: 'P(x)/Q(x)' }, { value: 'ln', label: 'ln P(x)' }];
    function p(l, t1, P1, Q1, t2, P2, Q2, c, inc) { return { label: l, apply: preset({ t1: t1, P1: P1, Q1: Q1, t2: t2, P2: P2, Q2: Q2, c: c, inc: inc }) }; }
    shell(node, t('Dos trozos y una frontera', 'Dos trossos i una frontera', 'Two pieces and one boundary'),
      t('Define cada trozo (coeficientes de mayor a menor grado) y el punto $c$ donde cambia la fórmula.', 'Defineix cada tros (coeficients de major a menor grau) i el punt $c$ on canvia la fórmula.', 'Define each piece (coefficients from highest degree) and the point $c$ where the formula changes.'),
      [
        { id: 't1', label: t('Trozo izquierdo', 'Tros esquerre', 'Left piece'), type: 'select', value: 'pol', options: ops },
        { id: 'P1', label: '$P_1$', value: '1 -6 9 0' }, { id: 'Q1', label: '$Q_1$', value: '1' },
        { id: 't2', label: t('Trozo derecho', 'Tros dret', 'Right piece'), type: 'select', value: 'ln', options: ops },
        { id: 'P2', label: '$P_2$', value: '1 0 -9' }, { id: 'Q2', label: '$Q_2$', value: '1' },
        { id: 'c', label: '$c$', value: '3' },
        { id: 'inc', label: t('El punto x = c es del', 'El punt x = c és del', 'The point x = c belongs to'), type: 'select', value: 'i', options: [
          { value: 'i', label: t('trozo izquierdo (x ≤ c)', 'tros esquerre (x ≤ c)', 'left piece (x ≤ c)') }, { value: 'd', label: t('trozo derecho (x ≥ c)', 'tros dret (x ≥ c)', 'right piece (x ≥ c)') }] },
        { type: 'presets', list: [
          p(t('Polinomio y logaritmo', 'Polinomi i logaritme', 'Polynomial and logarithm'), 'pol', '1 -6 9 0', '1', 'ln', '1 0 -9', '1', '3', 'i'),
          p(t('Continua', 'Contínua', 'Continuous'), 'pol', '1 0 0', '1', 'pol', '2 -1', '1', '1', 'i'),
          p(t('Salto finito', 'Salt finit', 'Jump'), 'pol', '1 1', '1', 'pol', '3', '1', '1', 'd'),
          p(t('Racional a la izquierda', 'Racional a l’esquerra', 'Rational on the left'), 'rac', '2', '1 -1', 'pol', '-1 4', '1', '0', 'd')] }
      ],
      function (v, ctl) {
        ver(ctl, 'Q1', v.t1 === 'rac'); ver(ctl, 'Q2', v.t2 === 'rac');
        var c = fr(v.c, 'c'), cv = val(c);
        var A = familia(v.t1, poli(v.P1, 'P1'), v.t1 === 'rac' ? poli(v.Q1, 'Q1') : null);
        var B = familia(v.t2, poli(v.P2, 'P2'), v.t2 === 'rac' ? poli(v.Q2, 'Q2') : null);
        function lim(fam, s) {
          if (fam.dom(cv)) return { v: fam.f(cv) };
          var a = fam.f(cv + s * 1e-6), b = fam.f(cv + s * 1e-9);
          if (!Number.isFinite(b)) return null;
          if (Math.abs(b) > 8 && Math.abs(b) > Math.abs(a) + 0.5) return { inf: b > 0 ? 1 : -1 };
          return { v: Math.round(b * 1e6) / 1e6 };
        }
        function tx(l) { return l === null ? '\\text{' + t('no existe', 'no existeix', 'does not exist') + '}' : l.inf ? inf(l.inf) : k(l.v, 3); }
        var li = lim(A, -1), ld = lim(B, 1), propio = v.inc === 'i' ? A : B, existe = propio.dom(cv), fc = existe ? propio.f(cv) : null;
        var tipo;
        if (li === null || ld === null) tipo = aviso(t('Uno de los trozos no existe junto a $c$: revisa el dominio de ese trozo.', 'Un dels trossos no existeix al costat de $c$: revisa el domini d’aquest tros.', 'One piece does not exist next to $c$: check its domain.'));
        else if (li.inf || ld.inf) tipo = mal(t('<b>Discontinuidad de salto infinito</b> (asíntota vertical $x=' + k(cv, 3) + '$ por ese lado).', '<b>Discontinuïtat de salt infinit</b> (asímptota vertical $x=' + k(cv, 3) + '$ per aquell costat).', '<b>Infinite discontinuity</b> (vertical asymptote $x=' + k(cv, 3) + '$ on that side).'));
        else if (Math.abs(li.v - ld.v) > 1e-5) tipo = mal(t('<b>Discontinuidad de salto finito</b>: los límites laterales son distintos.', '<b>Discontinuïtat de salt finit</b>: els límits laterals són diferents.', '<b>Jump discontinuity</b>: the one-sided limits differ.'));
        else if (!existe || Math.abs(fc - li.v) > 1e-5) tipo = aviso(t('<b>Discontinuidad evitable</b>: hay límite, pero no coincide con $f(c)$.', '<b>Discontinuïtat evitable</b>: hi ha límit, però no coincideix amb $f(c)$.', '<b>Removable discontinuity</b>: the limit exists but differs from $f(c)$.'));
        else tipo = bien(t('<b>Continua en $x=' + k(cv, 3) + '$</b>: valor y límites laterales coinciden.', '<b>Contínua a $x=' + k(cv, 3) + '$</b>: valor i límits laterals coincideixen.', '<b>Continuous at $x=' + k(cv, 3) + '$</b>: value and one-sided limits agree.'));
        var X = [Math.min(-2, cv - 4), Math.max(5, cv + 4)];
        var vals = muestras([A.f], X[0], cv, 12).concat(muestras([B.f], cv, X[1], 12));
        var Yv = [Math.max(-14, Math.min.apply(null, vals)), Math.min(14, Math.max.apply(null, vals))];
        if (Yv[1] - Yv[0] < 6) Yv = [Yv[0] - 3, Yv[1] + 3];
        var segs = trozosDom(A, X[0], cv, COL.azul).concat(trozosDom(B, cv, X[1], COL.naranja)), pts = [];
        if (li && !li.inf) pts.push({ x: cv, y: li.v, color: COL.azul, open: v.inc !== 'i' });
        if (ld && !ld.inf) pts.push({ x: cv, y: ld.v, color: COL.naranja, open: v.inc !== 'd' });
        return nota(K('f(x)=\\begin{cases}' + A.tex + ' & x' + (v.inc === 'i' ? '\\le ' : '<') + ft(c) + '\\\\ ' + B.tex + ' & x' + (v.inc === 'd' ? '\\ge ' : '>') + ft(c) + '\\end{cases}')) +
          kvs([[K('f(' + ft(c) + ')'), K(existe ? k(fc, 3) : '\\text{' + t('no existe', 'no existeix', 'not defined') + '}')],
            [K('\\lim_{x\\to ' + ft(c) + '^-}f'), K(tx(li))], [K('\\lim_{x\\to ' + ft(c) + '^+}f'), K(tx(ld))]]) + tipo +
          grafica({ x0: X[0], x1: X[1], y0: Yv[0], y1: Yv[1], segs: segs, pts: pts, vlines: [{ x: cv, color: COL.gris }],
            pie: t('Azul: trozo izquierdo. Naranja: trozo derecho. Punto hueco: no incluido.', 'Blau: tros esquerre. Taronja: tros dret. Punt buit: no inclòs.', 'Blue: left piece. Orange: right piece. Hollow dot: not included.') });
      });
  };

  R.valorabs = function (node) {
    shell(node, t('El espejo del valor absoluto', 'El mirall del valor absolut', 'The absolute-value mirror'),
      t('Escribe $g(x)$ (coeficientes de mayor a menor grado) y mueve el control: la parte negativa se refleja hasta dibujar $f(x)=|g(x)|$.',
        'Escriu $g(x)$ (coeficients de major a menor grau) i mou el control: la part negativa es reflecteix fins a dibuixar $f(x)=|g(x)|$.',
        'Type $g(x)$ (highest degree first) and move the slider: the negative part flips to draw $f(x)=|g(x)|$.'),
      [
        { id: 'P', label: t('Coeficientes de $g$', 'Coeficients de $g$', 'Coefficients of $g$'), value: '1 -1 -2' },
        { id: 'r', label: t('Reflejar (0 = g, 1 = |g|)', 'Reflectir (0 = g, 1 = |g|)', 'Reflect (0 = g, 1 = |g|)'), type: 'range', min: 0, max: 1, step: 0.1, value: 0 },
        { type: 'presets', list: [
          { label: 'x² − x − 2', apply: preset({ P: '1 -1 -2', r: 0 }) }, { label: 'x² − 4', apply: preset({ P: '1 0 -4', r: 0 }) },
          { label: '2x − 4', apply: preset({ P: '2 -4', r: 0 }) }, { label: '−x² + 2x + 3', apply: preset({ P: '-1 2 3', r: 0 }) },
          { label: 'x² + 1', apply: preset({ P: '1 0 1', r: 0 }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'g'), r = Number(v.r);
        if (grado(P) > 4) throw Error(t('Usa grado 4 como máximo.', 'Fes servir grau 4 com a màxim.', 'Use degree 4 at most.'));
        var g = function (x) { return evn(P, x); }, h = function (x) { var y = g(x); return y >= 0 ? y : y * (1 - 2 * r); };
        var z = ceros(P), tr = tramos(z, function (x) { return Math.sign(g(x)); });
        var casos = tr.map(function (x) {
          var expr = x.s < 0 ? pt(pneg(P)) : pt(P);
          var cond = !x.a && !x.b ? 'x\\in\\mathbb{R}' : !x.a ? 'x<' + x.b.tex : !x.b ? 'x>' + x.a.tex : x.a.tex + '\\le x\\le ' + x.b.tex;
          return expr + ' & ' + cond;
        });
        var X = rangoX(z.map(function (c) { return c.v; }), 2.5);
        var crit = grado(P) > 1 ? ceros(deriv(P)) : [];
        var ys = crit.map(function (c) { return Math.abs(g(c.v)); }).concat(crit.map(function (c) { return g(c.v); }));
        var Yv = rangoY(ys.concat([g(0)])); if (Yv[1] - Yv[0] < 8) Yv = [Yv[0] - 3, Yv[1] + 3];
        var out = nota(K('g(x)=' + pt(P)) + ', ' + K('f(x)=|g(x)|')) +
          pasos([t('Ceros de $g$: ', 'Zeros de $g$: ', 'Zeros of $g$: ') + (z.length ? K(z.map(xIgual).join(',\\ ')) : t('no tiene', 'no en té', 'none')),
            t('Signo de $g$: donde es negativo se cambia el signo a la fórmula.', 'Signe de $g$: on és negatiu es canvia el signe de la fórmula.', 'Sign of $g$: where it is negative, the formula changes sign.')]) +
          KD('f(x)=\\begin{cases}' + casos.join('\\\\ ') + '\\end{cases}') +
          grafica({ x0: X[0], x1: X[1], y0: Yv[0], y1: Yv[1], segs: [{ f: g, color: COL.gris, dash: '7 5', w: 2 }, { f: h }], pts: z.map(function (c) { return { x: c.v, y: 0, color: COL.naranja }; }),
            pie: t('Línea a trazos: g. Azul: lo que se va reflejando.', 'Línia a traços: g. Blau: el que es va reflectint.', 'Dashed: g. Blue: the part being reflected.') });
        var ang = z.filter(function (c) { return Math.sign(g(c.v - 1e-4)) * Math.sign(g(c.v + 1e-4)) < 0; });
        if (r === 1) out += bien(ang.length ? t('Puntos angulosos (no hay derivada), y mínimos de $f$: ', 'Punts angulosos (no hi ha derivada), i mínims de $f$: ', 'Sharp corners (no derivative), and minima of $f$: ') + ang.map(function (c) { return K(par(c.tex, '0')); }).join(', ')
          : t('$g$ no cambia de signo: no aparecen picos.', '$g$ no canvia de signe: no apareixen punxes.', '$g$ does not change sign: no corners appear.'));
        return out;
      });
  };

  /* ==================================================================
     7.10 · Problemas PAU
     ================================================================== */
  R.juguete = function (node) {
    function V(x) { return x <= 2 || x >= 8 ? 10 * x - x * x : 16; }
    shell(node, t('El velocímetro del juguete', 'El velocímetre de la joguina', 'The toy’s speedometer'),
      t('Mueve el tiempo $t$ (minutos) y mira qué fórmula se usa.', 'Mou el temps $t$ (minuts) i mira quina fórmula s’usa.', 'Move the time $t$ (minutes) and see which formula applies.'),
      [{ id: 't', label: '$t$', type: 'range', min: 0, max: 10, step: 0.5, value: 1 }],
      function (v) {
        var x = Number(v.t), y = V(x);
        var estado = x > 2 && x < 8 ? t('velocidad constante', 'velocitat constant', 'constant speed') : x < 2 ? t('acelera', 'accelera', 'speeding up') : x > 8 ? t('frena', 'frena', 'slowing down') : t('cambio de fórmula', 'canvi de fórmula', 'the formula changes');
        return kvs([[K('V(' + k(x, 1) + ')'), nu(y, 2) + ' m/min'], [t('Estado', 'Estat', 'State'), estado]]) +
          nota(x > 2 && x < 8 ? t('Se usa $V(t)=16$.', 'S’usa $V(t)=16$.', 'We use $V(t)=16$.') : t('Se usa $V(t)=10t-t^2$.', 'S’usa $V(t)=10t-t^2$.', 'We use $V(t)=10t-t^2$.')) +
          grafica({ x0: -0.8, x1: 11, y0: -5, y1: 28, segs: [{ f: function (z) { return 10 * z - z * z; }, a: 2, b: 8, color: COL.gris, dash: '4 5', w: 2 }, { f: V, a: 0, b: 10 }],
            pts: [{ x: x, y: y, color: COL.naranja }], pie: t('La parte punteada de la parábola no pertenece a V.', 'La part puntejada de la paràbola no pertany a V.', 'The dotted part of the parabola does not belong to V.') });
      });
  };

  R.inflacion = function (node) {
    var MES = t('enero,febrero,marzo,abril,mayo,junio,julio,agosto,septiembre,octubre,noviembre,diciembre',
      'gener,febrer,març,abril,maig,juny,juliol,agost,setembre,octubre,novembre,desembre',
      'January,February,March,April,May,June,July,August,September,October,November,December').split(',');
    function i(x) { return (x * x - 10 * x + 21) / 20; }
    shell(node, t('La inflación mes a mes', 'La inflació mes a mes', 'Inflation month by month'),
      t('Elige el mes y responde: ¿la tasa es positiva o negativa? ¿Sube o baja?', 'Tria el mes i respon: la taxa és positiva o negativa? Puja o baixa?', 'Choose the month and answer: is the rate positive or negative? Rising or falling?'),
      [{ id: 'm', label: t('Mes (1 = enero)', 'Mes (1 = gener)', 'Month (1 = January)'), type: 'range', min: 1, max: 12, step: 1, value: 1 }],
      function (v) {
        var m = Number(v.m), y = i(m), d = (2 * m - 10) / 20;
        return kvs([[t('Mes', 'Mes', 'Month'), MES[m - 1]], [K('i(' + m + ')'), nu(y, 3)], [K('i\'(' + m + ')'), nu(d, 3)]]) +
          (y > 0 ? aviso(t('Tasa positiva.', 'Taxa positiva.', 'Positive rate.')) : y < 0 ? bien(t('Tasa negativa.', 'Taxa negativa.', 'Negative rate.')) : nota(t('Tasa exactamente cero.', 'Taxa exactament zero.', 'The rate is exactly zero.'))) +
          nota(d > 0 ? t('La tasa está <b>aumentando</b>.', 'La taxa està <b>augmentant</b>.', 'The rate is <b>increasing</b>.') : d < 0 ? t('La tasa está <b>disminuyendo</b>.', 'La taxa està <b>disminuint</b>.', 'The rate is <b>decreasing</b>.') : t('<b>Mínimo</b>: la tasa deja de bajar y empieza a subir.', '<b>Mínim</b>: la taxa deixa de baixar i comença a pujar.', '<b>Minimum</b>: the rate stops falling and starts rising.')) +
          grafica({ x0: -0.5, x1: 13, y0: -0.8, y1: 2.8, segs: [{ f: i, a: 1, b: 12 }], pts: [{ x: 1, y: i(1), color: COL.texto }, { x: 12, y: i(12), color: COL.texto }, { x: m, y: y, color: COL.naranja }], pie: t('Solo de t = 1 a t = 12.', 'Només de t = 1 a t = 12.', 'Only from t = 1 to t = 12.') });
      });
  };

  R.medicamento = function (node) {
    function f(x) { return 5 * x / (4 * x * x + 3); }
    function hora(x) { var m = Math.round(x * 60), h = 12 + Math.floor(m / 60); return (h % 24) + ':' + ('0' + (m % 60)).slice(-2); }
    shell(node, t('¿Cuándo hay que repetir la dosis?', 'Quan cal repetir la dosi?', 'When must the dose be repeated?'),
      t('La primera dosis es a las 12:00. Cambia el umbral (mg) por debajo del cual hay que volver a administrarlo.', 'La primera dosi és a les 12:00. Canvia el llindar (mg) per sota del qual cal tornar a administrar-lo.', 'The first dose is at 12:00. Change the threshold (mg) below which it must be given again.'),
      [{ id: 'u', label: t('Umbral (mg)', 'Llindar (mg)', 'Threshold (mg)'), type: 'range', min: 0.1, max: 0.7, step: 0.05, value: 0.15 }],
      function (v) {
        var u = Number(v.u), D = 25 - 48 * u * u, x1 = (5 - Math.sqrt(D)) / (8 * u), x2 = (5 + Math.sqrt(D)) / (8 * u);
        var xm = Math.sqrt(3) / 2;
        return pasos([
          t('Igualamos: ', 'Igualem: ', 'Set them equal: ') + K('\\dfrac{5x}{4x^2+3}=' + k(u, 2)),
          K(k(4 * u, 2) + 'x^2-5x+' + k(3 * u, 2) + '=0'),
          t('Soluciones: ', 'Solucions: ', 'Solutions: ') + K('x\\approx ' + k(x1, 2)) + ', ' + K('x\\approx ' + k(x2, 2)),
          t('La primera es al principio, cuando la concentración todavía sube. Vale la segunda.', 'La primera és al principi, quan la concentració encara puja. Val la segona.', 'The first one is at the start, while the concentration is still rising. We keep the second.')]) +
          resultado(hora(x2), t('a partir de esta hora baja del umbral', 'a partir d’aquesta hora baixa del llindar', 'after this time it drops below the threshold')) +
          nota(t('El máximo se alcanza hacia las ', 'El màxim s’assoleix cap a les ', 'The maximum is reached at about ') + hora(xm) + ' (' + K('\\approx ' + k(f(xm), 2)) + ' mg).') +
          grafica({ x0: -0.6, x1: Math.max(13, x2 + 1), y0: -0.08, y1: 0.85, segs: [{ f: f, a: 0 }], hlines: [{ y: u, color: COL.verde }],
            pts: [{ x: xm, y: f(xm), color: COL.rojo }, { x: x2, y: u, color: COL.naranja }, { x: x1, y: u, color: COL.gris }], pie: t('x: horas desde las 12:00. y: miligramos.', 'x: hores des de les 12:00. y: mil·ligrams.', 'x: hours since 12:00. y: milligrams.') });
      });
  };

  function al(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function alNo0(a, b) { var x; do { x = al(a, b); } while (x === 0); return x; }
  function lin(a, b) { return pt([F(a), F(b)]); }
  var GENERADORES = [
    function () {
      var a = alNo0(-5, 5), b = al(-9, 9), c = alNo0(-6, 6);
      if (a * c + b === 0) b += 1;
      return { q: K('f(x)=\\dfrac{' + lin(a, b) + '}{' + lin(1, -c) + '}') + '. ' + t('La asíntota vertical es $x=k$. Calcula $k$.', 'L’asímptota vertical és $x=k$. Calcula $k$.', 'The vertical asymptote is $x=k$. Find $k$.'), r: c,
        pista: t('¿Cuándo se anula el denominador?', 'Quan s’anul·la el denominador?', 'When is the denominator zero?') };
    },
    function () {
      var c = al(2, 5), a = c * alNo0(-4, 4), b = al(-9, 9), d = alNo0(-6, 6);
      if (a * d === b * c) b += 1;
      return { q: K('f(x)=\\dfrac{' + lin(a, b) + '}{' + lin(c, d) + '}') + '. ' + t('La asíntota horizontal es $y=k$. Calcula $k$.', 'L’asímptota horitzontal és $y=k$. Calcula $k$.', 'The horizontal asymptote is $y=k$. Find $k$.'), r: a / c,
        pista: t('Mismo grado: cociente de los coeficientes principales.', 'Mateix grau: quocient dels coeficients principals.', 'Same degree: ratio of the leading coefficients.') };
    },
    function () {
      var c = alNo0(-8, 8), der = Math.random() < 0.5;
      return { q: K('f(x)=\\ln(' + (der ? lin(1, -c) : lin(-1, c)) + ')') + '. ' + (der ? t('El dominio es $(k' + SEP + '+\\infty)$. Calcula $k$.', 'El domini és $(k' + SEP + '+\\infty)$. Calcula $k$.', 'The domain is $(k' + SEP + '+\\infty)$. Find $k$.') : t('El dominio es $(-\\infty' + SEP + 'k)$. Calcula $k$.', 'El domini és $(-\\infty' + SEP + 'k)$. Calcula $k$.', 'The domain is $(-\\infty' + SEP + 'k)$. Find $k$.')), r: c,
        pista: t('Lo de dentro del logaritmo debe ser positivo.', 'L’interior del logaritme ha de ser positiu.', 'The inside of the logarithm must be positive.') };
    },
    function () {
      var p = al(2, 9);
      return { q: K('f(x)=x^2-' + (p * p)) + '. ' + t('Corta el eje $X$ en $x=\\pm k$ con $k>0$. Calcula $k$.', 'Talla l’eix $X$ a $x=\\pm k$ amb $k>0$. Calcula $k$.', 'It crosses the $X$ axis at $x=\\pm k$ with $k>0$. Find $k$.'), r: p, pista: K('f(x)=0') };
    },
    function () {
      var p = al(1, 5);
      return { q: K('f(x)=x^3-' + (3 * p * p) + 'x') + '. ' + t('¿En qué $x$ tiene el máximo relativo?', 'En quina $x$ té el màxim relatiu?', 'At which $x$ is the local maximum?'), r: -p, pista: K('f\'(x)=3x^2-' + (3 * p * p)) };
    },
    function () {
      var p = al(1, 6);
      return { q: K('f(x)=x^3+ax') + '. ' + t('Tiene un extremo en $x=' + p + '$. Calcula $a$.', 'Té un extrem a $x=' + p + '$. Calcula $a$.', 'It has an extremum at $x=' + p + '$. Find $a$.'), r: -3 * p * p, pista: K('f\'(' + p + ')=0') };
    },
    function () {
      var p = alNo0(-6, 6);
      return { q: K('f(x)=(x' + (p > 0 ? '-' + p : '+' + (-p)) + ')\\,e^{x}') + '. ' + t('¿En qué $x$ tiene el mínimo?', 'En quina $x$ té el mínim?', 'At which $x$ is the minimum?'), r: p - 1, pista: t('Deriva como un producto y saca factor $e^x$.', 'Deriva com un producte i treu factor $e^x$.', 'Use the product rule and factor out $e^x$.') };
    },
    function () {
      var p = al(-5, 5), q = al(-7, 7);
      var P = trim([F(-1), F(2 * p), F(q - p * p)]);
      return { q: K('f(x)=' + pt(P)) + '. ' + t('El recorrido es $(-\\infty' + SEP + 'k]$. Calcula $k$.', 'El recorregut és $(-\\infty' + SEP + 'k]$. Calcula $k$.', 'The range is $(-\\infty' + SEP + 'k]$. Find $k$.'), r: q, pista: t('Busca la altura del vértice.', 'Busca l’alçada del vèrtex.', 'Find the height of the vertex.') };
    },
    function () {
      var c = al(1, 4), m = al(2, 5), n = al(-6, 6);
      return { q: t('Halla $k$ para que sea continua: ', 'Troba $k$ perquè sigui contínua: ', 'Find $k$ so that it is continuous: ') + K('f(x)=\\begin{cases}x^2+k & x\\le ' + c + '\\\\ ' + lin(m, n) + ' & x>' + c + '\\end{cases}'), r: m * c + n - c * c,
        pista: t('Los dos límites laterales deben coincidir.', 'Els dos límits laterals han de coincidir.', 'The two one-sided limits must be equal.') };
    }
  ];
  R.entrenador7 = function (node) {
    var api = shell(node, t('Entrenador de representación de funciones', 'Entrenador de representació de funcions', 'Curve-sketching trainer'),
      t('Resuelve en papel y escribe el resultado (admite fracciones, como 3/4).', 'Resol en paper i escriu el resultat (admet fraccions, com 3/4).', 'Solve on paper and type the result (fractions such as 3/4 are accepted).'),
      [{ type: 'boton', label: t('Otro ejercicio', 'Un altre exercici', 'Another exercise'), onClick: function (c, x) { x.e = null; } }],
      function (v, ctl, x) {
        if (x.n === undefined) { x.n = 0; x.ok = 0; x.i = al(0, GENERADORES.length - 1); }
        if (!x.e) { x.i = (x.i + 1) % GENERADORES.length; x.e = GENERADORES[x.i](); x.resp = undefined; x.txt = ''; x.pista = false; }
        var h = kvs([[t('Resueltos', 'Resolts', 'Attempted'), String(x.n)], [t('Aciertos', 'Encerts', 'Correct'), String(x.ok)]]) +
          tarjeta(t('Ejercicio', 'Exercici', 'Exercise'), '<p>' + x.e.q + '</p><div class="dr-resp"><input type="text" data-resp aria-label="' + t('Tu respuesta', 'La teva resposta', 'Your answer') + '" value="' + esc(x.txt || '') + '"><button type="button" class="ap-chip ap-chip-accion" data-ac="ok">' +
            t('Comprobar', 'Comprova', 'Check') + '</button><button type="button" class="ap-chip" data-ac="pista">' + t('Pista', 'Pista', 'Hint') + '</button></div>');
        if (x.pista) h += aviso(t('Pista: ', 'Pista: ', 'Hint: ') + x.e.pista);
        if (x.resp === 'err') h += mal(t('Escribe un número, por ejemplo −3, 2,5 o 3/4.', 'Escriu un nombre, per exemple −3, 2,5 o 3/4.', 'Type a number, for example −3, 2.5 or 3/4.'));
        else if (x.resp === true) h += bien(t('<b>Correcto.</b>', '<b>Correcte.</b>', '<b>Correct.</b>'));
        else if (x.resp === false) h += mal(t('No es correcto. Revisa y vuelve a intentarlo, o pide una pista.', 'No és correcte. Revisa-ho i torna-hi, o demana una pista.', 'Not correct. Check and try again, or ask for a hint.'));
        return h;
      });
    function comprobar() {
      var x = api.extra, val_;
      try { val_ = num(x.txt || '', 'x'); } catch (e) { x.resp = 'err'; api.run(); return; }
      var bueno = Math.abs(val_ - x.e.r) < 0.005;
      if (x.hecho !== x.e) { x.n++; if (bueno) x.ok++; x.hecho = x.e; }
      x.resp = bueno; api.run();
    }
    api.out.addEventListener('input', function (ev_) { if (ev_.target.matches('[data-resp]')) api.extra.txt = ev_.target.value; });
    api.out.addEventListener('keydown', function (ev_) { if (ev_.key === 'Enter' && ev_.target.matches('[data-resp]')) { ev_.preventDefault(); comprobar(); } });
    api.out.addEventListener('click', function (ev_) {
      var b = ev_.target.closest('button[data-ac]');
      if (!b) return;
      if (b.getAttribute('data-ac') === 'pista') { api.extra.pista = true; api.run(); } else comprobar();
    });
    /* para las pruebas automáticas */
    node._ejercicio = function () { return api.extra.e; };
    node._generadores = GENERADORES;
  };

  /* ==================================================================
     7.11 · Ampliación
     ================================================================== */
  R.curvatura7 = function (node) {
    var cs = campos(['pol', 'rac', 'pexp', 'ln'], 'pol', '1 -6 9 0', '1 0 0');
    cs.push(presetsF([
      { l: 'x³ − 6x² + 9x', v: { tipo: 'pol', P: '1 -6 9 0' } }, { l: 'e^(−x²)', v: { tipo: 'pexp', P: '1', Q: '-1 0 0' } },
      { l: 'ln(x² − 9)', v: { tipo: 'ln', P: '1 0 -9' } }, { l: 'x⁴', v: { tipo: 'pol', P: '1 0 0 0 0' } }]));
    shell(node, t('Curvatura y puntos de inflexión', 'Curvatura i punts d’inflexió', 'Concavity and points of inflection'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), dom = dominioTex(fam);
      var L = [K('f(x)=' + fam.tex) + ', ' + K('\\operatorname{Dom}f=' + dom), K('f\'(x)=' + fam.d1), K('f\'\'(x)=' + fam.d2)];
      if (dom === '\\emptyset') return pasos(L) + mal(t('La función no existe en ningún punto.', 'La funció no existeix en cap punt.', 'The function does not exist anywhere.'));
      if (nulo(fam.M)) return pasos(L) + nota(t('La derivada segunda es siempre 0: la gráfica es recta, no tiene curvatura.', 'La derivada segona és sempre 0: la gràfica és recta, no té curvatura.', 'The second derivative is always 0: the graph is straight.'));
      var cr = criticos(fam, fam.M), cortes = unicos(cr.concat(fam.fuera)), tr = tramos(cortes, fam.signo2), infl = [];
      cr.forEach(function (c) {
        var i = cortes.findIndex(function (z) { return Math.abs(z.v - c.v) < 1e-7; });
        if (tr[i].s && tr[i + 1].s && tr[i].s !== tr[i + 1].s) infl.push({ c: c, y: vt(fam, c) });
      });
      L.push(cr.length ? K('f\'\'(x)=0\\Rightarrow ' + cr.map(xIgual).join(',\\ ')) : t('$f\'\'(x)=0$ no tiene solución en el dominio.', '$f\'\'(x)=0$ no té solució al domini.', '$f\'\'(x)=0$ has no solution in the domain.'));
      var h = pasos(L) + tablaSignos(tr, 'f\'\'', t('convexa ∪', 'convexa ∪', 'concave up ∪'), t('cóncava ∩', 'còncava ∩', 'concave down ∩'));
      h += infl.length ? infl.map(function (x) { return bien(t('Punto de inflexión: ', 'Punt d’inflexió: ', 'Point of inflection: ') + K(punto(x))); }).join('')
        : nota(t('No tiene puntos de inflexión.', 'No té punts d’inflexió.', 'There are no points of inflection.'));
      var E = nulo(fam.N) ? null : extremos(fam), w = ventana(fam, E, [], null);
      return h + grafica({ x0: w.X[0], x1: w.X[1], y0: w.Y[0], y1: w.Y[1], segs: trozosDom(fam, w.X[0], w.X[1]), pts: infl.map(function (x) { return { x: x.c.v, y: x.y.v, color: COL.naranja }; }),
        vlines: fam.fuera.map(function (c) { return { x: c.v, color: COL.gris }; }), pie: t('Naranja: puntos de inflexión.', 'Taronja: punts d’inflexió.', 'Orange: points of inflection.') });
    });
  };

  R.oblicua = function (node) {
    shell(node, t('Asíntota oblicua', 'Asímptota obliqua', 'Slant asymptote'),
      t('Función racional con el grado de arriba <b>uno más</b> que el de abajo. Coeficientes de mayor a menor grado.', 'Funció racional amb el grau de dalt <b>un més</b> que el de baix. Coeficients de major a menor grau.', 'Rational function whose numerator degree is <b>one more</b> than the denominator’s. Coefficients from highest degree.'),
      [
        { id: 'P', label: '$P(x)$', value: '1 0 3' }, { id: 'Q', label: '$Q(x)$', value: '1 -1' },
        { type: 'presets', list: [
          { label: '(x² + 3)/(x − 1)', apply: preset({ P: '1 0 3', Q: '1 -1' }) }, { label: '(2x² − x)/(x + 2)', apply: preset({ P: '2 -1 0', Q: '1 2' }) },
          { label: 'x³/(x² − 4)', apply: preset({ P: '1 0 0 0', Q: '1 0 -4' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), Q = poli(v.Q, 'Q');
        var fam = familia('rac', P, Q);
        if (grado(P) !== grado(Q) + 1) return aviso(t('Solo hay asíntota oblicua si el grado de arriba es exactamente uno más que el de abajo.', 'Només hi ha asímptota obliqua si el grau de dalt és exactament un més que el de baix.', 'There is a slant asymptote only if the numerator degree is exactly one more.'));
        var m = div(P[0], Q[0]), n = div(sub(P[1] || CERO, mul(m, Q[1] || CERO)), Q[0]);
        var ob = function (x) { return val(m) * x + val(n); };
        var X = rangoX(fam.fuera.map(function (c) { return c.v; }), 6), Yv = [ob(X[0]), ob(X[1])].sort(function (a, b) { return a - b; });
        Yv = [Yv[0] - 5, Yv[1] + 5];
        return pasos([K('m=\\lim\\limits_{x\\to\\infty}\\dfrac{f(x)}{x}=' + ft(m)), K('n=\\lim\\limits_{x\\to\\infty}\\left(f(x)-mx\\right)=' + ft(n))]) +
          resultado(K(recta(m, n)), t('asíntota oblicua', 'asímptota obliqua', 'slant asymptote')) +
          grafica({ x0: X[0], x1: X[1], y0: Yv[0], y1: Yv[1], segs: trozosDom(fam, X[0], X[1]).concat([{ f: ob, color: COL.naranja, dash: '8 5', w: 2 }]),
            vlines: fam.fuera.map(function (c) { return { x: c.v, color: COL.gris }; }) });
      });
  };
})();
