/* =====================================================================
   lim5-applets-b.js · Tema 5 Límites y continuidad · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/limites/assets/lim5-applets-b.js

   Applets de los apartados 5.6 a 5.10. Usa el núcleo window.LIM5 de
   lim5-applets.js, que debe cargarse antes.

   El mismo archivo sirve para los tres idiomas. Si se cambia algo, hay
   que copiarlo a las tres carpetas (es, ca, en).
   ===================================================================== */
(function () {
  'use strict';
  var M = window.LIM5;
  if (!M) return;
  var R = M.registry, t = M.t, nu = M.nu, k = M.k, K = M.K, KD = M.KD, F = M.F, fr = M.fr, ft = M.ft, ftp = M.ftp,
      add = M.add, sub = M.sub, mul = M.mul, div = M.div, val = M.val, sg = M.sg, esCero = M.esCero,
      poli = M.poli, grado = M.grado, nulo = M.nulo, ev = M.ev, evn = M.evn, pt = M.pt, ruffini = M.ruffini, binomio = M.binomio,
      limInf = M.limInf, limPunto = M.limPunto, inf = M.inf, limTex = M.limTex, grande = M.grande, grafica = M.grafica,
      shell = M.shell, resultado = M.resultado, tarjeta = M.tarjeta, nota = M.nota, aviso = M.aviso, bien = M.bien, mal = M.mal,
      kvs = M.kvs, tabla = M.tabla, pasos = M.pasos, preset = M.preset, ver = M.ver, quiz = M.quiz, COL = M.COL, esc = M.esc;

  function si() { return t('si', 'si', 'if'); }
  function noExiste() { return t('no existe', 'no existeix', 'does not exist'); }
  function finito(x) { return Number.isFinite(x); }
  /* rango vertical razonable para una gráfica */
  function rango(fs, x0, x1, extra, tope) {
    var v = (extra || []).slice(), i;
    fs.forEach(function (s) {
      var lo = Math.max(x0, s.a === undefined ? x0 : s.a), hi = Math.min(x1, s.b === undefined ? x1 : s.b);
      for (i = 0; i <= 60; i++) { var y = s.f(lo + (hi - lo) * i / 60); if (finito(y)) v.push(y); }
    });
    var T = tope || 12;
    var mn = Math.max(-T, Math.min.apply(null, v.concat(0))), mx = Math.min(T, Math.max.apply(null, v.concat(0)));
    var m = (mx - mn) * 0.12 || 1;
    return [mn - m, mx + m];
  }

  /* ==================================================================
     APARTADO 5.6 · Límite en un punto y límites laterales
     ================================================================== */
  R.laterales = function (node) {
    shell(node, t('Límites laterales de una función a trozos', 'Límits laterals d’una funció a trossos', 'One-sided limits of a piecewise function'),
      t('Escribe los coeficientes de cada trozo (de mayor a menor grado) y el punto $c$ donde cambia la fórmula.',
        'Escriu els coeficients de cada tros (de major a menor grau) i el punt $c$ on canvia la fórmula.',
        'Type the coefficients of each piece (highest degree first) and the point $c$ where the formula changes.'),
      [
        { id: 'P', label: t('Trozo izquierdo ($x<c$)', 'Tros esquerre ($x<c$)', 'Left piece ($x<c$)'), value: '2 -1' },
        { id: 'Q', label: t('Trozo derecho ($x>c$)', 'Tros dret ($x>c$)', 'Right piece ($x>c$)'), value: '-1 0 1' },
        { id: 'c', label: '$c$', value: '1' },
        { id: 'en', label: t('¿Quién contiene a $c$?', 'Quin conté $c$?', 'Which one contains $c$?'), type: 'select', value: 'i', options: [
          { value: 'i', label: t('el izquierdo (x ≤ c)', 'l’esquerre (x ≤ c)', 'the left one (x ≤ c)') },
          { value: 'd', label: t('el derecho (x ≥ c)', 'el dret (x ≥ c)', 'the right one (x ≥ c)') },
          { value: 'n', label: t('ninguno: f(c) no existe', 'cap: f(c) no existeix', 'neither: f(c) does not exist') }] },
        { type: 'presets', list: [
          { label: t('Ejemplo 1', 'Exemple 1', 'Example 1'), apply: preset({ P: '2 -1', Q: '-1 0 1', c: '1', en: 'i' }) },
          { label: t('Ejemplo 2', 'Exemple 2', 'Example 2'), apply: preset({ P: '-1 1', Q: '1 2', c: '0', en: 'i' }) },
          { label: t('Un agujero', 'Un forat', 'A hole'), apply: preset({ P: '1 1', Q: '-1 3', c: '1', en: 'n' }) },
          { label: t('Continua', 'Contínua', 'Continuous'), apply: preset({ P: '1 0 0', Q: '2 -1', c: '1', en: 'd' }) }] }
      ],
      function (v) {
        var P = poli(v.P, t('Izquierdo', 'Esquerre', 'Left')), Q = poli(v.Q, t('Derecho', 'Dret', 'Right')), c = fr(v.c, 'c');
        var a = ev(P, c), b = ev(Q, c), x = val(c);
        var fc = v.en === 'i' ? a : v.en === 'd' ? b : null;
        var existe = val(a) === val(b);
        var op1 = v.en === 'i' ? '\\le' : '<', op2 = v.en === 'd' ? '\\ge' : '>';
        var h = kvs([['f(x)', K('\\begin{cases}' + pt(P) + ' & x' + op1 + ft(c) + '\\\\ ' + pt(Q) + ' & x' + op2 + ft(c) + '\\end{cases}')]]);
        h += pasos([
          t('Por la izquierda usamos el primer trozo: ', 'Per l’esquerra fem servir el primer tros: ', 'From the left we use the first piece: ') + K(limTex(ft(c) + '^-', '(' + pt(P) + ')') + '=' + ft(a)),
          t('Por la derecha usamos el segundo: ', 'Per la dreta fem servir el segon: ', 'From the right we use the second: ') + K(limTex(ft(c) + '^+', '(' + pt(Q) + ')') + '=' + ft(b)),
          t('Valor en el punto: ', 'Valor en el punt: ', 'Value at the point: ') + (fc ? K('f(' + ft(c) + ')=' + ft(fc)) : K('f(' + ft(c) + ')') + ' ' + noExiste())
        ]);
        h += existe ? resultado(K(limTex(ft(c), 'f(x)') + '=' + ft(a)), t('los dos laterales coinciden', 'els dos laterals coincideixen', 'both one-sided limits agree'))
          : resultado(t('No existe', 'No existeix', 'Does not exist'), t('los laterales son distintos', 'els laterals són diferents', 'the one-sided limits differ'));
        var segs = [{ f: function (u) { return evn(P, u); }, b: x }, { f: function (u) { return evn(Q, u); }, a: x }];
        var x0 = x - 4, x1 = x + 4, y = rango(segs, x0, x1, [val(a), val(b)]);
        var pts = [{ x: x, y: val(a), open: !(fc && val(fc) === val(a)) }, { x: x, y: val(b), open: !(fc && val(fc) === val(b)) }];
        return h + grafica({ x0: x0, x1: x1, y0: y[0], y1: y[1], segs: segs, pts: pts });
      });
  };

  var CERCA = {
    a: { tex: '\\dfrac{1}{x-2}', c: 2, ct: '2', f: function (x) { return 1 / (x - 2); }, x0: -2, x1: 6, y0: -12, y1: 12, v: true,
      izq: '-\\infty', der: '+\\infty' },
    b: { tex: '\\dfrac{x^2-4}{x-2}', c: 2, ct: '2', f: function (x) { return x === 2 ? NaN : (x * x - 4) / (x - 2); }, x0: -2, x1: 6, y0: -1, y1: 8, hole: 4,
      izq: '4', der: '4' },
    c: { tex: '\\dfrac{|x-1|}{x-1}', c: 1, ct: '1', f: function (x) { return x === 1 ? NaN : Math.abs(x - 1) / (x - 1); }, x0: -3, x1: 5, y0: -3, y1: 3, salto: true,
      izq: '-1', der: '1' },
    d: { tex: '2^{\\frac{1}{2x+3}}', c: -1.5, ct: '-\\frac{3}{2}', f: function (x) { return Math.pow(2, 1 / (2 * x + 3)); }, x0: -5, x1: 2, y0: -1, y1: 8, v: true,
      izq: '0', der: '+\\infty' },
    e: { tex: '\\dfrac{x^2+1}{x-3}', c: 3, ct: '3', f: function (x) { return (x * x + 1) / (x - 3); }, x0: -3, x1: 9, y0: -40, y1: 40, v: true,
      izq: '-\\infty', der: '+\\infty' },
    f: { tex: '\\sqrt{x+1}', c: 3, ct: '3', f: function (x) { return Math.sqrt(x + 1); }, x0: -2, x1: 8, y0: -1, y1: 4, pto: 2,
      izq: '2', der: '2' }
  };
  R.acercarse = function (node) {
    shell(node, t('Acércate a un punto por los dos lados', 'Acosta’t a un punt pels dos costats', 'Approach a point from both sides'),
      t('Elige una función. La tabla se acerca a $c$ por la izquierda y por la derecha.', 'Tria una funció. La taula s’acosta a $c$ per l’esquerra i per la dreta.', 'Choose a function. The table approaches $c$ from the left and from the right.'),
      [{ id: 'fn', label: t('Función y punto', 'Funció i punt', 'Function and point'), type: 'select', value: 'a', options: [
        { value: 'a', label: '1/(x−2), c = 2' }, { value: 'b', label: '(x²−4)/(x−2), c = 2' }, { value: 'c', label: '|x−1|/(x−1), c = 1' },
        { value: 'd', label: '2^(1/(2x+3)), c = −3/2' }, { value: 'e', label: '(x²+1)/(x−3), c = 3' }, { value: 'f', label: '√(x+1), c = 3' }] }],
      function (v) {
        var f = CERCA[v.fn], hs = [0.1, 0.01, 0.001];
        var izq = hs.map(function (h) { return M.red(f.c - h, 6); }), der = hs.slice().reverse().map(function (h) { return M.red(f.c + h, 6); });
        var fila = function (xs) { return ['f(x)'].concat(xs.map(function (x) { return grande(f.f(x)); })); };
        var h = '<p><b>' + t('Por la izquierda', 'Per l’esquerra', 'From the left') + '</b></p>' + tabla(['x'].concat(izq.map(function (x) { return nu(x, 4); })), [fila(izq)]);
        h += '<p><b>' + t('Por la derecha', 'Per la dreta', 'From the right') + '</b></p>' + tabla(['x'].concat(der.map(function (x) { return nu(x, 4); })), [fila(der)]);
        h += kvs([[K(limTex(f.ct + '^-', 'f(x)')), K(f.izq)], [K(limTex(f.ct + '^+', 'f(x)')), K(f.der)]]);
        h += f.izq === f.der ? resultado(K(limTex(f.ct, 'f(x)') + '=' + f.izq), t('el límite existe', 'el límit existeix', 'the limit exists'))
          : resultado(t('No existe', 'No existeix', 'Does not exist'), t('el límite en el punto', 'el límit en el punt', 'the limit at the point'));
        var segs = [{ f: f.f, b: f.c }, { f: f.f, a: f.c }];
        var pts = f.hole !== undefined ? [{ x: f.c, y: f.hole, open: true }] : f.salto ? [{ x: 1, y: -1, open: true }, { x: 1, y: 1, open: true }] : f.pto !== undefined ? [{ x: f.c, y: f.pto }] : [];
        return h + grafica({ x0: f.x0, x1: f.x1, y0: f.y0, y1: f.y1, segs: segs, pts: pts, vlines: f.v ? [{ x: f.c, l: 'x = ' + nu(f.c, 2) }] : [] });
      });
  };

  /* ==================================================================
     APARTADO 5.7 · Indeterminaciones en un punto
     ================================================================== */
  function tablaRuffini(p, c) {
    var r = ruffini(p, c);
    var h = '<div class="ap-tblwrap"><table class="ap-tbl ap-prob"><tbody><tr><th></th>';
    r.coef.forEach(function (a) { h += '<td>' + K(ft(a)) + '</td>'; });
    h += '</tr><tr><th>' + K(ft(c)) + '</th>';
    r.prod.forEach(function (a) { h += '<td>' + (a ? K(ft(a)) : '') + '</td>'; });
    h += '</tr><tr class="ap-tot"><th></th>';
    r.baja.forEach(function (a, i) { h += '<td' + (i === r.baja.length - 1 ? ' class="ap-mark3"' : '') + '>' + K(ft(a)) + '</td>'; });
    return h + '</tr></tbody></table></div>';
  }
  R.ceroCero = function (node) {
    shell(node, t('Resuelve 0/0 factorizando', 'Resol 0/0 factoritzant', 'Solve 0/0 by factoring'),
      t('Escribe numerador, denominador y el punto. El applet sustituye, factoriza con Ruffini y simplifica.',
        'Escriu numerador, denominador i el punt. L’applet substitueix, factoritza amb Ruffini i simplifica.',
        'Type the numerator, the denominator and the point. The applet substitutes, factors with Ruffini and simplifies.'),
      [
        { id: 'P', label: t('Numerador $P(x)$', 'Numerador $P(x)$', 'Numerator $P(x)$'), value: '1 0 -4' },
        { id: 'Q', label: t('Denominador $Q(x)$', 'Denominador $Q(x)$', 'Denominator $Q(x)$'), value: '1 0 -7 6' },
        { id: 'c', label: '$x\\to c$', value: '2' },
        { type: 'presets', list: [
          { label: '(x²−4)/(x³−7x+6)', apply: preset({ P: '1 0 -4', Q: '1 0 -7 6', c: '2' }) },
          { label: '(x²−9)/(x−3)', apply: preset({ P: '1 0 -9', Q: '1 -3', c: '3' }) },
          { label: t('0/0 que da infinito', '0/0 que dona infinit', '0/0 giving infinity'), apply: preset({ P: '1 -1 0', Q: '1 -2 1', c: '1' }) },
          { label: '(x³−3x+2)/(x²−2x+1)', apply: preset({ P: '1 0 -3 2', Q: '1 -2 1', c: '1' }) },
          { label: '(x²+1)/(x−3)', apply: preset({ P: '1 0 1', Q: '1 -3', c: '3' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), Q = poli(v.Q, 'Q'), c = fr(v.c, 'c');
        if (nulo(Q)) throw Error(t('El denominador no puede ser 0.', 'El denominador no pot ser 0.', 'The denominator cannot be 0.'));
        var frac = function (p, q) { return '\\dfrac{' + pt(p) + '}{' + pt(q) + '}'; };
        var a = ft(c), p = P, q = Q, L = [];
        var pc = ev(p, c), qc = ev(q, c);
        L.push(t('Sustituimos: ', 'Substituïm: ', 'Substitute: ') + K('\\dfrac{P(' + a + ')}{Q(' + a + ')}=\\dfrac{' + ft(pc) + '}{' + ft(qc) + '}'));
        var h = '', veces = 0;
        while (grado(q) > 0 && grado(p) > 0 && esCero(ev(p, c)) && esCero(ev(q, c))) {
          veces++;
          var pn = ruffini(p, c).q, qn = ruffini(q, c).q;
          h += tarjeta(t('Ruffini ', 'Ruffini ', 'Ruffini ') + veces + ' · ' + t('numerador', 'numerador', 'numerator'), tablaRuffini(p, c)) +
               tarjeta(t('Ruffini ', 'Ruffini ', 'Ruffini ') + veces + ' · ' + t('denominador', 'denominador', 'denominator'), tablaRuffini(q, c));
          L.push(t('Sale ', 'Surt ', 'We get ') + K('\\dfrac{0}{0}') + t(': los dos se anulan, así que comparten el factor ', ': tots dos s’anul·len, per tant comparteixen el factor ', ': both vanish, so they share the factor ') + K(binomio(c)) + '. ' +
            K(frac(p, q) + '=\\dfrac{' + binomio(c) + '(' + pt(pn) + ')}{' + binomio(c) + '(' + pt(qn) + ')}'));
          p = pn; q = qn;
          L.push(t('Simplificamos (al acercarnos, $x\\ne c$): ', 'Simplifiquem (en acostar-nos, $x\\ne c$): ', 'Cancel (while approaching, $x\\ne c$): ').replace(/\$x\\ne c\$/, K('x\\ne ' + a)) + K(frac(p, q)));
        }
        var r = limPunto(P, Q, c);
        var base = limTex(a, frac(P, Q));
        if (r.tipo === 'num') {
          L.push(t('Volvemos a sustituir: ', 'Tornem a substituir: ', 'Substitute again: ') + K((function (s, w) { return s === w || s.replace('tfrac', 'dfrac') === w.replace('tfrac', 'dfrac') ? s : s + '=' + w; })('\\dfrac{' + ft(r.pc) + '}{' + ft(r.qc) + '}', ft(r.v))));
          return pasos(L) + h + resultado(K(base + '=' + ft(r.v)), t('límite', 'límit', 'limit'));
        }
        L.push(t('Queda del tipo ', 'Queda del tipus ', 'We are left with the type ') + K('\\dfrac{k}{0}') + t(': los límites laterales son infinitos. Miramos el signo de cada lado.', ': els límits laterals són infinits. Mirem el signe de cada costat.', ': the one-sided limits are infinite. Check the sign on each side.'));
        var x = val(c), ei = evn(p, x - 0.001) / evn(q, x - 0.001), ed = evn(p, x + 0.001) / evn(q, x + 0.001);
        L.push(t('Probamos muy cerca: ', 'Provem molt a prop: ', 'Test very close: ') + K('x=' + k(x - 0.001, 4) + '\\Rightarrow ' + k(ei, 1)) + ', ' + K('x=' + k(x + 0.001, 4) + '\\Rightarrow ' + k(ed, 1)));
        h += kvs([[K(limTex(a + '^-', 'f(x)')), K(inf(r.izq))], [K(limTex(a + '^+', 'f(x)')), K(inf(r.der))]]);
        h += r.izq === r.der ? resultado(K(base + '=' + inf(r.der)), t('los dos laterales van a infinito con el mismo signo', 'els dos laterals van a infinit amb el mateix signe', 'both sides go to infinity with the same sign'))
          : resultado(t('No existe', 'No existeix', 'Does not exist'), t('los laterales tienen signos distintos', 'els laterals tenen signes diferents', 'the one-sided limits have different signs'));
        return pasos(L) + h;
      });
  };

  R.parametro = function (node) {
    shell(node, t('Busca el parámetro', 'Busca el paràmetre', 'Find the parameter'),
      t('Mueve $a$ hasta que $\\lim\\limits_{x\\to-1}\\dfrac{ax^3+3x^2-2x-3}{x^2+3x+2}$ sea un número.',
        'Mou $a$ fins que $\\lim\\limits_{x\\to-1}\\dfrac{ax^3+3x^2-2x-3}{x^2+3x+2}$ sigui un nombre.',
        'Move $a$ until $\\lim\\limits_{x\\to-1}\\dfrac{ax^3+3x^2-2x-3}{x^2+3x+2}$ is a number.'),
      [{ id: 'a', label: '$a$', type: 'range', min: -4, max: 6, step: 0.5, value: 0 }],
      function (v) {
        var a = fr(v.a, 'a');
        var P = [a, F(3), F(-2), F(-3)], Q = [F(1), F(3), F(2)];
        var n = ev(P, F(-1));
        var h = kvs([['P(−1)', K('2-a=' + ft(n))], ['Q(−1)', '0']]);
        var f = function (x) { return evn(P, x) / evn(Q, x); };
        if (!esCero(n)) {
          var r = limPunto(P, Q, F(-1));
          h += mal(t('Sale $\\dfrac{k}{0}$ con $k\\ne0$: los laterales son infinitos. No hay límite finito.', 'Surt $\\dfrac{k}{0}$ amb $k\\ne0$: els laterals són infinits. No hi ha límit finit.', 'We get $\\dfrac{k}{0}$ with $k\\ne0$: the one-sided limits are infinite. There is no finite limit.'));
          h += kvs([[K(limTex('-1^-', 'f(x)')), K(inf(r.izq))], [K(limTex('-1^+', 'f(x)')), K(inf(r.der))]]);
        } else {
          var r2 = limPunto(P, Q, F(-1));
          h += bien(t('Con $a=2$ sale $\\dfrac{0}{0}$ y se puede simplificar: ', 'Amb $a=2$ surt $\\dfrac{0}{0}$ i es pot simplificar: ', 'With $a=2$ we get $\\dfrac{0}{0}$ and can simplify: ') +
            K('\\dfrac{(x+1)(2x^2+x-3)}{(x+1)(x+2)}'));
          h += resultado(K(limTex('-1', 'f(x)') + '=' + ft(r2.v)), t('límite finito', 'límit finit', 'finite limit'));
        }
        var segs = [{ f: f, a: -1.95, b: -1 }, { f: f, a: -1 }];
        return h + grafica({ x0: -1.9, x1: 1.5, y0: -12, y1: 12, segs: segs, vlines: esCero(n) ? [] : [{ x: -1, l: 'x = −1' }], pts: esCero(n) ? [{ x: -1, y: -2, open: true }] : [] });
      });
  };

  R.raices00 = function (node) {
    shell(node, t('0/0 con raíces: el conjugado', '0/0 amb arrels: el conjugat', '0/0 with square roots: the conjugate'),
      t('La raíz es $\\sqrt{x+k}-m$. Elige dónde está y escribe el otro polinomio. El punto es $c=m^2-k$.',
        'L’arrel és $\\sqrt{x+k}-m$. Tria on és i escriu l’altre polinomi. El punt és $c=m^2-k$.',
        'The root term is $\\sqrt{x+k}-m$. Choose where it goes and type the other polynomial. The point is $c=m^2-k$.'),
      [
        { id: 'pos', label: t('La raíz está en el…', 'L’arrel és al…', 'The root is in the…'), type: 'select', value: 'den', options: [
          { value: 'den', label: t('denominador', 'denominador', 'denominator') }, { value: 'num', label: t('numerador', 'numerador', 'numerator') }] },
        { id: 'P', label: t('El otro polinomio', 'L’altre polinomi', 'The other polynomial'), value: '1 2' },
        { id: 'k', label: '$k$', value: '3' }, { id: 'm', label: '$m>0$', value: '1' },
        { type: 'presets', list: [
          { label: '(x+2)/(√(x+3)−1)', apply: preset({ pos: 'den', P: '1 2', k: '3', m: '1' }) },
          { label: '(4−x²)/(√(x+3)−1)', apply: preset({ pos: 'den', P: '-1 0 4', k: '3', m: '1' }) },
          { label: '(√(x+4)−2)/x', apply: preset({ pos: 'num', P: '1 0', k: '4', m: '2' }) },
          { label: '(x−3)/(√(x+1)−2)', apply: preset({ pos: 'den', P: '1 -3', k: '1', m: '2' }) },
          { label: '(√(x+7)−3)/(x²−4)', apply: preset({ pos: 'num', P: '1 0 -4', k: '7', m: '3' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), kk = fr(v.k, 'k'), m = fr(v.m, 'm');
        if (sg(m) <= 0) throw Error(t('m debe ser positivo.', 'm ha de ser positiu.', 'm must be positive.'));
        var c = sub(mul(m, m), kk), cs = ft(c);
        var raiz = '\\sqrt{' + pt([F(1), kk]) + '}', dif = raiz + '-' + ft(m), con = raiz + '+' + ft(m);
        var den = v.pos === 'den';
        var expr = den ? '\\dfrac{' + pt(P) + '}{' + dif + '}' : '\\dfrac{' + dif + '}{' + pt(P) + '}';
        var L = [t('Sustituimos $x=c$ en la raíz: ', 'Substituïm $x=c$ a l’arrel: ', 'Substitute $x=c$ in the root: ').replace(/\$x=c\$/, K('x=' + cs)) + K('\\sqrt{' + ft(add(c, kk)) + '}-' + ft(m) + '=0')];
        if (!esCero(ev(P, c))) {
          return pasos(L) + aviso(t('El otro polinomio no se anula en $c$, así que no es $\\dfrac{0}{0}$. Cambia el polinomio o usa un preajuste.', 'L’altre polinomi no s’anul·la en $c$, per tant no és $\\dfrac{0}{0}$. Canvia el polinomi o fes servir un exemple.', 'The other polynomial does not vanish at $c$, so it is not $\\dfrac{0}{0}$. Change the polynomial or use a preset.'));
        }
        var P1 = ruffini(P, c).q, p1c = ev(P1, c);
        L.push(t('Los dos se anulan: ', 'Tots dos s’anul·len: ', 'Both vanish: ') + K('\\dfrac{0}{0}') + t('. Multiplicamos y dividimos por el conjugado ', '. Multipliquem i dividim pel conjugat ', '. Multiply and divide by the conjugate ') + K(con) + '.');
        L.push(K('(' + dif + ')(' + con + ')=' + pt([F(1), kk]) + '-' + ft(mul(m, m)) + '=' + pt([F(1), sub(kk, mul(m, m))])));
        L.push(t('Factorizamos el otro polinomio: ', 'Factoritzem l’altre polinomi: ', 'Factor the other polynomial: ') + K(pt(P) + '=' + binomio(c) + (grado(P1) ? '(' + pt(P1) + ')' : '\\cdot ' + ftp(P1[0]))));
        var res, simp;
        if (den) {
          simp = (grado(P1) ? '(' + pt(P1) + ')' : ftp(P1[0]) + '\\cdot') + '(' + con + ')';
          res = mul(p1c, mul(F(2), m));
        } else {
          simp = '\\dfrac{1}{' + (grado(P1) ? '(' + pt(P1) + ')' : ftp(P1[0]) + '\\cdot') + '(' + con + ')}';
          if (esCero(p1c)) {
            return pasos(L) + aviso(t('Queda $\\dfrac{1}{0}$: el límite es infinito y hay que estudiar cada lado.', 'Queda $\\dfrac{1}{0}$: el límit és infinit i cal estudiar cada costat.', 'We get $\\dfrac{1}{0}$: the limit is infinite and each side must be studied.'));
          }
          res = div(F(1), mul(p1c, mul(F(2), m)));
        }
        L.push(t('Simplificamos ', 'Simplifiquem ', 'Cancel ') + K(binomio(c)) + ': ' + K(simp));
        L.push(t('Sustituimos y listo.', 'Substituïm i ja està.', 'Substitute and we are done.'));
        return pasos(L) + resultado(K(limTex(cs, expr) + '=' + ft(res)), t('límite', 'límit', 'limit'));
      });
  };

  /* ==================================================================
     APARTADO 5.8 · Asíntotas
     ================================================================== */
  R.asintotas = function (node) {
    shell(node, t('Estudia una función racional', 'Estudia una funció racional', 'Study a rational function'),
      t('Escribe numerador y denominador. El applet calcula el dominio, los cortes, las asíntotas y dibuja la gráfica.',
        'Escriu numerador i denominador. L’applet calcula el domini, els talls, les asímptotes i dibuixa la gràfica.',
        'Type the numerator and denominator. The applet finds the domain, intercepts and asymptotes and draws the graph.'),
      [
        { id: 'P', label: t('Numerador $P(x)$', 'Numerador $P(x)$', 'Numerator $P(x)$'), value: '2 3' },
        { id: 'Q', label: t('Denominador $Q(x)$', 'Denominador $Q(x)$', 'Denominator $Q(x)$'), value: '1 -2' },
        { type: 'presets', list: [
          { label: '(2x+3)/(x−2)', apply: preset({ P: '2 3', Q: '1 -2' }) },
          { label: '(x+1)/(x²+x)', apply: preset({ P: '1 1', Q: '1 1 0' }) },
          { label: '(x+2)/x', apply: preset({ P: '1 2', Q: '1 0' }) },
          { label: '3x/(x²−4)', apply: preset({ P: '3 0', Q: '1 0 -4' }) },
          { label: '(x²−1)/(x²+1)', apply: preset({ P: '1 0 -1', Q: '1 0 1' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'P'), Q = poli(v.Q, 'Q');
        if (nulo(Q)) throw Error(t('El denominador no puede ser 0.', 'El denominador no pot ser 0.', 'The denominator cannot be 0.'));
        var rr = M.raices(Q);
        var ceros = rr.rs.map(function (r) { return { x: val(r.c), c: r.c, s: ft(r.c) }; })
          .concat(M.raicesNum(rr.resto).map(function (x) { return { x: x, s: k(x, 3) }; })).sort(function (a, b) { return a.x - b.x; });
        var av = [], holes = [], L = [];
        var h = kvs([['f(x)', K('\\dfrac{' + pt(P) + '}{' + pt(Q) + '}')]]);
        L.push('<b>' + t('Dominio', 'Domini', 'Domain') + '</b>: ' + K('\\mathbb{R}' + (ceros.length ? '-\\{' + ceros.map(function (z) { return z.s; }).join(M.COMA ? ';\\ ' : ',\\ ') + '\\}' : '')));
        ceros.forEach(function (z) {
          if (z.c) {
            var r = limPunto(P, Q, z.c);
            if (r.tipo === 'num') { holes.push({ x: z.x, y: val(r.v) }); L.push(K('x=' + z.s) + ': ' + K('\\dfrac{0}{0}') + t(' y límite ', ' i límit ', ' and limit ') + K(ft(r.v)) + ' → <b>' + t('agujero', 'forat', 'hole') + '</b> ' + t('en', 'a', 'at') + ' ' + K('\\left(' + z.s + ';\\ ' + ft(r.v) + '\\right)')); }
            else { av.push(z); L.push(K('x=' + z.s) + ': <b>' + t('asíntota vertical', 'asímptota vertical', 'vertical asymptote') + '</b>. ' + K(limTex(z.s + '^-', 'f') + '=' + inf(r.izq) + ',\\ ' + limTex(z.s + '^+', 'f') + '=' + inf(r.der))); }
          } else {
            var i = Math.sign(evn(P, z.x - 1e-4) / evn(Q, z.x - 1e-4)), d = Math.sign(evn(P, z.x + 1e-4) / evn(Q, z.x + 1e-4));
            av.push(z);
            L.push(K('x\\approx ' + z.s) + ': <b>' + t('asíntota vertical', 'asímptota vertical', 'vertical asymptote') + '</b>. ' + K(limTex(z.s + '^-', 'f') + '=' + inf(i) + ',\\ ' + limTex(z.s + '^+', 'f') + '=' + inf(d)));
          }
        });
        var l = limInf(P, Q, 1), ah = null;
        if (l.tipo === 'num') {
          ah = val(l.v);
          var pos = '';
          var Rm = M.psub(P, M.pmul([l.v], Q));
          if (!nulo(Rm)) {
            var s1 = sg(Rm[0]) * sg(Q[0]), s2 = s1 * ((grado(Rm) - grado(Q)) % 2 ? -1 : 1);
            var encima = t('por encima', 'per sobre', 'above'), debajo = t('por debajo', 'per sota', 'below');
            pos = ' ' + t('Posición: ', 'Posició: ', 'Position: ') + K('f(x)' + (val(l.v) ? '-' + ftp(l.v) : '') + '=\\dfrac{' + pt(Rm) + '}{' + pt(Q) + '}') +
              ' → ' + K('x\\to+\\infty') + ' ' + (s1 > 0 ? encima : debajo) + '; ' + K('x\\to-\\infty') + ' ' + (s2 > 0 ? encima : debajo) + '.';
          }
          L.push('<b>' + t('Asíntota horizontal', 'Asímptota horitzontal', 'Horizontal asymptote') + '</b>: ' + K('y=' + ft(l.v)) + '.' + pos);
        } else {
          L.push(t('No hay asíntota horizontal: el grado del numerador es mayor que el del denominador.', 'No hi ha asímptota horitzontal: el grau del numerador és més gran que el del denominador.', 'There is no horizontal asymptote: the numerator has a higher degree than the denominator.'));
        }
        var en0 = ev(Q, M.CERO), cortes = [], pts = [];
        var oy = esCero(en0) ? t('no hay corte con OY', 'no hi ha tall amb OY', 'no y-intercept') : K('(0;\\ ' + ft(div(ev(P, M.CERO), en0)) + ')');
        if (!esCero(en0)) pts.push({ x: 0, y: val(div(ev(P, M.CERO), en0)), color: COL.verde });
        var rp = M.raices(P);
        rp.rs.map(function (r) { return { x: val(r.c), s: ft(r.c) }; }).concat(M.raicesNum(rp.resto).map(function (x) { return { x: x, s: k(x, 3) }; }))
          .forEach(function (z) {
            if (Math.abs(evn(Q, z.x)) > 1e-9) { cortes.push(K('(' + z.s + ';\\ 0)')); pts.push({ x: z.x, y: 0, color: COL.verde }); }
          });
        L.push('<b>' + t('Cortes', 'Talls', 'Intercepts') + '</b>: OY ' + oy + ' · OX ' + (cortes.length ? cortes.join(', ') : t('ninguno', 'cap', 'none')));
        var xs = ceros.map(function (z) { return z.x; });
        var ancho = Math.max(8, Math.ceil(Math.max.apply(null, xs.concat(pts.map(function (p) { return p.x; })).map(Math.abs).concat(0)) + 5));
        var f = function (x) { return evn(P, x) / evn(Q, x); };
        var cortesx = [-ancho].concat(xs.filter(function (x) { return x > -ancho && x < ancho; })).concat([ancho]);
        var segs = [];
        for (var j = 0; j + 1 < cortesx.length; j++) segs.push({ f: f, a: cortesx[j], b: cortesx[j + 1] });
        var y = rango(segs, -ancho, ancho, [ah || 0], 10);
        y = [Math.min(y[0], (ah || 0) - 6), Math.max(y[1], (ah || 0) + 6)];
        holes.forEach(function (p) { pts.push({ x: p.x, y: p.y, open: true }); });
        h += pasos(L) + grafica({ x0: -ancho, x1: ancho, y0: y[0], y1: y[1], segs: segs, pts: pts,
          vlines: av.map(function (z) { return { x: z.x, l: 'x = ' + nu(z.x, 2) }; }),
          hlines: ah === null ? [] : [{ y: ah, l: 'y = ' + nu(ah, 3) }] });
        return h;
      });
  };

  R.agujero = function (node) {
    var ops = [t('Asíntota vertical', 'Asímptota vertical', 'Vertical asymptote'), t('Agujero', 'Forat', 'Hole'), t('Ninguna de las dos', 'Cap de les dues', 'Neither')];
    function c(f, x, ok, por) { return { q: t('¿Qué hay en ', 'Què hi ha a ', 'What happens at ') + K('x=' + x) + t(' para ', ' per a ', ' for ') + K('f(x)=' + f) + '?', ok: ok, por: por }; }
    quiz(node, t('¿Asíntota o agujero?', 'Asímptota o forat?', 'Asymptote or hole?'),
      t('Sustituye mentalmente y decide.', 'Substitueix mentalment i decideix.', 'Substitute in your head and decide.'),
      ops, [
        c('\\dfrac{x-1}{x^2-1}', '1', 1, t('Sale $\\frac{0}{0}$ y el límite es $\\frac12$: agujero.', 'Surt $\\frac{0}{0}$ i el límit és $\\frac12$: forat.', 'We get $\\frac{0}{0}$ and the limit is $\\frac12$: a hole.')),
        c('\\dfrac{x-1}{x^2-1}', '-1', 0, t('Sale $\\frac{-2}{0}$: los laterales son infinitos.', 'Surt $\\frac{-2}{0}$: els laterals són infinits.', 'We get $\\frac{-2}{0}$: the one-sided limits are infinite.')),
        c('\\dfrac{2x}{x^2+1}', '0', 2, t('El denominador no se anula en 0: la función es continua y vale 0.', 'El denominador no s’anul·la en 0: la funció és contínua i val 0.', 'The denominator is not zero at 0: the function is continuous and equals 0.')),
        c('\\dfrac{x^2-4}{(x-2)^2}', '2', 0, t('$\\frac{0}{0}$, pero al simplificar queda $\\frac{x+2}{x-2}$: sigue habiendo asíntota.', '$\\frac{0}{0}$, però en simplificar queda $\\frac{x+2}{x-2}$: continua havent-hi asímptota.', '$\\frac{0}{0}$, but after canceling we have $\\frac{x+2}{x-2}$: there is still an asymptote.')),
        c('\\dfrac{x^2-3x}{x}', '0', 1, t('Simplificando queda $x-3$: agujero en $(0;-3)$.', 'Simplificant queda $x-3$: forat a $(0;-3)$.', 'After canceling we get $x-3$: a hole at $(0,-3)$.'))
      ]);
  };

  /* ==================================================================
     APARTADO 5.9 · Continuidad
     ================================================================== */
  function clasif(tipo) {
    return tipo === 'c' ? '<span class="ap-badge si">' + t('continua', 'contínua', 'continuous') + '</span>'
      : tipo === 'e' ? '<span class="ap-badge avi">' + t('discontinuidad evitable', 'discontinuïtat evitable', 'removable discontinuity') + '</span>'
        : tipo === 's' ? '<span class="ap-badge no">' + t('salto finito', 'salt finit', 'finite jump') + '</span>'
          : '<span class="ap-badge no">' + t('salto infinito', 'salt infinit', 'infinite jump') + '</span>';
  }
  var TROZOS = {
    a: { tex: '\\begin{cases}\\dfrac{x+1}{x^2+x} & x\\le 3\\\\[4pt] \\sqrt{x+1} & x>3\\end{cases}',
      segs: [{ f: function (x) { return (x + 1) / (x * x + x); }, b: -1 }, { f: function (x) { return (x + 1) / (x * x + x); }, a: -1, b: 0 }, { f: function (x) { return (x + 1) / (x * x + x); }, a: 0, b: 3 }, { f: function (x) { return Math.sqrt(x + 1); }, a: 3 }],
      x0: -5, x1: 8, y0: -5, y1: 5, v: [0], pts: [{ x: -1, y: -1, open: true }, { x: 3, y: 1 / 3 }, { x: 3, y: 2, open: true }],
      puntos: [{ c: '-1', x: -1, i: '-1', d: '-1', v: null, tipo: 'e' }, { c: '0', x: 0, i: '-\\infty', d: '+\\infty', v: null, tipo: 'i' }, { c: '3', x: 3, i: '\\frac13', d: '2', v: '\\frac13', tipo: 's' }] },
    b: { tex: '\\begin{cases}\\dfrac{3}{x}+\\dfrac{x}{3} & -6<x<-1\\\\[4pt] x-1 & -1\\le x\\le 4\\end{cases}',
      segs: [{ f: function (x) { return 3 / x + x / 3; }, a: -6, b: -1 }, { f: function (x) { return x - 1; }, a: -1, b: 4 }],
      x0: -7, x1: 5, y0: -5, y1: 4, pts: [{ x: -6, y: -2.5, open: true }, { x: -1, y: -10 / 3, open: true }, { x: -1, y: -2 }, { x: 4, y: 3 }, { x: -4, y: -25 / 12, color: COL.verde }],
      puntos: [{ c: '-4', x: -4, i: '-\\frac{25}{12}', d: '-\\frac{25}{12}', v: '-\\frac{25}{12}', tipo: 'c' }, { c: '-1', x: -1, i: '-\\frac{10}{3}', d: '-2', v: '-2', tipo: 's' }] },
    c: { tex: '\\begin{cases}3x-2 & x<-1\\\\ x^2+4x-1 & -1\\le x\\le 2\\\\ 11+\\ln(x-1) & x>2\\end{cases}',
      segs: [{ f: function (x) { return 3 * x - 2; }, b: -1 }, { f: function (x) { return x * x + 4 * x - 1; }, a: -1, b: 2 }, { f: function (x) { return 11 + Math.log(x - 1); }, a: 2 }],
      x0: -4, x1: 6, y0: -12, y1: 15, pts: [{ x: -1, y: -5, open: true }, { x: -1, y: -4 }, { x: 2, y: 11 }],
      puntos: [{ c: '-1', x: -1, i: '-5', d: '-4', v: '-4', tipo: 's' }, { c: '2', x: 2, i: '11', d: '11', v: '11', tipo: 'c' }] },
    d: { tex: '\\begin{cases}x-1 & x<0\\\\ e^x & 0\\le x<2\\\\ \\dfrac{2}{3-x} & x\\ge 2\\end{cases}',
      segs: [{ f: function (x) { return x - 1; }, b: 0 }, { f: function (x) { return Math.exp(x); }, a: 0, b: 2 }, { f: function (x) { return 2 / (3 - x); }, a: 2, b: 3 }, { f: function (x) { return 2 / (3 - x); }, a: 3 }],
      x0: -4, x1: 6, y0: -8, y1: 10, v: [3], pts: [{ x: 0, y: -1, open: true }, { x: 0, y: 1 }, { x: 2, y: Math.exp(2), open: true }, { x: 2, y: 2 }],
      puntos: [{ c: '0', x: 0, i: '-1', d: '1', v: '1', tipo: 's' }, { c: '2', x: 2, i: 'e^2\\approx 7{,}39', d: '2', v: '2', tipo: 's' }, { c: '3', x: 3, i: '+\\infty', d: '-\\infty', v: null, tipo: 'i' }] },
    e: { tex: '\\begin{cases}x^2 & x<1\\\\ 2x-1 & x>1\\end{cases}',
      segs: [{ f: function (x) { return x * x; }, b: 1 }, { f: function (x) { return 2 * x - 1; }, a: 1 }],
      x0: -3, x1: 4, y0: -2, y1: 7, pts: [{ x: 1, y: 1, open: true }],
      puntos: [{ c: '1', x: 1, i: '1', d: '1', v: null, tipo: 'e' }] }
  };
  R.trozos = function (node) {
    shell(node, t('Estudia la continuidad', 'Estudia la continuïtat', 'Study the continuity'),
      t('Elige una función definida a trozos. Para cada punto conflictivo se comparan $f(c^-)$, $f(c)$ y $f(c^+)$.',
        'Tria una funció definida a trossos. A cada punt conflictiu es comparen $f(c^-)$, $f(c)$ i $f(c^+)$.',
        'Choose a piecewise function. At each critical point compare $f(c^-)$, $f(c)$ and $f(c^+)$.'),
      [{ id: 'fn', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'a', options: [
        { value: 'a', label: t('Racional y raíz', 'Racional i arrel', 'Rational and root') },
        { value: 'b', label: t('3/x + x/3 y recta', '3/x + x/3 i recta', '3/x + x/3 and a line') },
        { value: 'c', label: t('Con logaritmo', 'Amb logaritme', 'With a logarithm') },
        { value: 'd', label: t('Con exponencial', 'Amb exponencial', 'With an exponential') },
        { value: 'e', label: t('Un agujero', 'Un forat', 'A hole') }] }],
      function (v) {
        var f = TROZOS[v.fn], ne = noExiste();
        var tx = function (s) { return COMA(s); };
        var filas = f.puntos.map(function (p) {
          return [K('x=' + p.c), K(tx(p.i)), p.v === null ? ne : K(tx(p.v)), K(tx(p.d)), clasif(p.tipo)];
        });
        var disc = f.puntos.filter(function (p) { return p.tipo !== 'c'; }).map(function (p) { return p.c; });
        return kvs([['f(x)', K(f.tex)]]) + tabla([t('Punto', 'Punt', 'Point'), K('f(c^-)'), K('f(c)'), K('f(c^+)'), t('Tipo', 'Tipus', 'Type')], filas) +
          grafica({ x0: f.x0, x1: f.x1, y0: f.y0, y1: f.y1, segs: f.segs, pts: f.pts, vlines: (f.v || []).map(function (x) { return { x: x, l: 'x = ' + x }; }) }) +
          resultado(disc.length ? K('\\mathbb{R}-\\{' + disc.join(M.COMA ? ';\\ ' : ',\\ ') + '\\}') : K('\\mathbb{R}'),
            v.fn === 'b' ? t('es continua en su dominio (−6; 4] salvo en x = −1', 'és contínua al seu domini (−6; 4] excepte a x = −1', 'is continuous on its domain (−6, 4] except at x = −1')
              : t('es continua en', 'és contínua a', 'is continuous on'));
      });
  };
  function COMA(s) { return M.COMA ? s : s.replace(/\{,\}/g, '.'); }

  R.parametros = function (node) {
    shell(node, t('Empalma las tres ramas', 'Enllaça les tres branques', 'Join the three branches'),
      t('Mueve $a$ y $b$ hasta que la función sea continua en $x=-2$ y en $x=1$.',
        'Mou $a$ i $b$ fins que la funció sigui contínua a $x=-2$ i a $x=1$.',
        'Move $a$ and $b$ until the function is continuous at $x=-2$ and at $x=1$.'),
      [
        { id: 'a', label: '$a$', type: 'range', min: -4, max: 4, step: 0.5, value: 0 },
        { id: 'b', label: '$b$', type: 'range', min: -10, max: 4, step: 1, value: 0 },
        { type: 'boton', label: t('Ver la solución', 'Veure la solució', 'Show the solution'), onClick: preset({ a: 2, b: -6 }) }
      ],
      function (v) {
        var a = fr(v.a, 'a'), b = fr(v.b, 'b'), av = val(a), bv = val(b);
        var i1 = add(F(-4), mul(F(6), a)), d1 = sub(mul(F(-2), b), mul(F(2), a));
        var i2 = sub(b, mul(F(2), a)), d2 = div(mul(F(5), b), F(3));
        var ok1 = val(i1) === val(d1), ok2 = val(i2) === val(d2);
        var h = kvs([['f(x)', K('\\begin{cases}-x^2+6a & x\\le -2\\\\ bx-2a & -2<x<1\\\\ \\dfrac{5b}{x+2} & x\\ge 1\\end{cases}')]]);
        var fila = function (c, i, d, ok) { return [K('x=' + c), K(ft(i)), K(ft(d)), ok ? clasif('c') : clasif('s')]; };
        h += tabla([t('Punto', 'Punt', 'Point'), K('f(c^-)'), K('f(c^+)'), t('Estado', 'Estat', 'Status')], [fila('-2', i1, d1, ok1), fila('1', i2, d2, ok2)]);
        h += ok1 && ok2 ? bien(t('Las tres ramas se unen: $f$ es continua en todo $\\mathbb{R}$.', 'Les tres branques s’uneixen: $f$ és contínua a tot $\\mathbb{R}$.', 'The three branches join: $f$ is continuous on all of $\\mathbb{R}$.'))
          : aviso(t('Condiciones: ', 'Condicions: ', 'Conditions: ') + K('-4+6a=-2b-2a') + ', ' + K('b-2a=\\dfrac{5b}{3}'));
        var segs = [{ f: function (x) { return -x * x + 6 * av; }, b: -2 }, { f: function (x) { return bv * x - 2 * av; }, a: -2, b: 1 }, { f: function (x) { return 5 * bv / (x + 2); }, a: 1 }];
        return h + grafica({ x0: -5, x1: 5, y0: -25, y1: 20, segs: segs, pts: [
          { x: -2, y: val(i1) }, { x: -2, y: val(d1), open: !ok1, color: COL.naranja }, { x: 1, y: val(i2), open: !ok2, color: COL.naranja }, { x: 1, y: val(d2) }] });
      });
  };

  R.valorAbsoluto = function (node) {
    shell(node, t('Quita las barras del valor absoluto', 'Treu les barres del valor absolut', 'Remove the absolute value bars'),
      t('Elige el tipo y escribe los coeficientes. El applet reescribe la función a trozos.',
        'Tria el tipus i escriu els coeficients. L’applet reescriu la funció a trossos.',
        'Choose the type and type the coefficients. The applet rewrites the function piecewise.'),
      [
        { id: 'tipo', label: t('Tipo', 'Tipus', 'Type'), type: 'select', value: 'res', options: [
          { value: 'uno', label: '|P(x)|' }, { value: 'res', label: '|A(x)| − |B(x)|' }, { value: 'sum', label: '|A(x)| + |B(x)|' }, { value: 'coc', label: '|A(x)/B(x)|' }] },
        { id: 'A', label: '$P(x)$ / $A(x)$', value: '1 2' },
        { id: 'B', label: '$B(x)$', value: '1 -2' },
        { type: 'presets', list: [
          { label: '|x − 3|', apply: preset({ tipo: 'uno', A: '1 -3' }) },
          { label: '|x+2| − |x−2|', apply: preset({ tipo: 'res', A: '1 2', B: '1 -2' }) },
          { label: '|(2x+3)/(x−2)|', apply: preset({ tipo: 'coc', A: '2 3', B: '1 -2' }) },
          { label: '|x² − 4|', apply: preset({ tipo: 'uno', A: '1 0 -4' }) }] }
      ],
      function (v, ctl, extra) {
        var tipo = v.tipo;
        ver(ctl, 'B', tipo !== 'uno');
        /* al cambiar a cociente con grados que no encajan, se carga un ejemplo válido */
        if (extra.tipo && extra.tipo !== tipo && tipo === 'coc' && (grado(poli(v.A, 'A')) > 1 || grado(poli(v.B, 'B')) > 1)) {
          v.A = ctl.A.value = '2 3'; v.B = ctl.B.value = '1 -2';
        }
        extra.tipo = tipo;
        var A = poli(v.A, 'A'), B = tipo === 'uno' ? [M.UNO] : poli(v.B, 'B');
        if (grado(A) > 2 || grado(B) > (tipo === 'coc' ? 1 : 2) || (tipo === 'coc' && grado(A) > 1)) throw Error(t('Usa polinomios de grado pequeño (como en los ejemplos).', 'Fes servir polinomis de grau petit (com als exemples).', 'Use low-degree polynomials (as in the examples).'));
        if (nulo(B)) throw Error(t('B(x) no puede ser 0.', 'B(x) no pot ser 0.', 'B(x) cannot be 0.'));
        var cortes = [];
        [A, B].forEach(function (p) {
          var rr = M.raices(p);
          rr.rs.forEach(function (r) { if (!cortes.some(function (c) { return val(c.c) === val(r.c); })) cortes.push({ c: r.c, x: val(r.c), s: ft(r.c) }); });
          if (M.raicesNum(rr.resto).length) throw Error(t('Los puntos de cambio deben ser números racionales.', 'Els punts de canvi han de ser nombres racionals.', 'The change points must be rational numbers.'));
        });
        cortes.sort(function (a, b) { return a.x - b.x; });
        var fval = function (x) {
          return tipo === 'uno' ? Math.abs(evn(A, x)) : tipo === 'res' ? Math.abs(evn(A, x)) - Math.abs(evn(B, x))
            : tipo === 'sum' ? Math.abs(evn(A, x)) + Math.abs(evn(B, x)) : Math.abs(evn(A, x) / evn(B, x));
        };
        var tramos = [], i;
        for (i = 0; i <= cortes.length; i++) {
          var m = !cortes.length ? 0 : i === 0 ? cortes[0].x - 1 : i === cortes.length ? cortes[i - 1].x + 1 : (cortes[i - 1].x + cortes[i].x) / 2;
          var sA = evn(A, m) >= 0 ? 1 : -1, sB = evn(B, m) >= 0 ? 1 : -1, expr;
          var pA = A.map(function (c) { return sA > 0 ? c : M.neg(c); }), pB = B.map(function (c) { return sB > 0 ? c : M.neg(c); });
          if (tipo === 'uno') expr = pt(pA);
          else if (tipo === 'res') expr = pt(M.psub(pA, pB));
          else if (tipo === 'sum') expr = pt(M.padd(pA, pB));
          else expr = (sA * sB > 0 ? '' : '-') + '\\dfrac{' + pt(A) + '}{' + pt(B) + '}';
          var a = i ? cortes[i - 1] : null, b = i < cortes.length ? cortes[i] : null;
          var cond = !a && !b ? 'x\\in\\mathbb{R}' : !a ? 'x<' + b.s : !b ? 'x\\ge ' + a.s : a.s + '\\le x<' + b.s;
          if (tipo === 'coc') {
            var polo = function (c) { return c && esCero(ev(B, c.c)); };
            cond = !a && !b ? 'x\\in\\mathbb{R}' : !a ? 'x<' + b.s : !b ? 'x' + (polo(a) ? '>' : '\\ge ') + a.s : a.s + (polo(a) ? '<' : '\\le ') + 'x<' + b.s;
          }
          tramos.push(expr + ' & ' + cond);
        }
        var nombre = tipo === 'uno' ? '|' + pt(A) + '|' : tipo === 'res' ? '|' + pt(A) + '|-|' + pt(B) + '|' : tipo === 'sum' ? '|' + pt(A) + '|+|' + pt(B) + '|' : '\\left|\\dfrac{' + pt(A) + '}{' + pt(B) + '}\\right|';
        var h = pasos([
          t('Igualamos a 0 lo de dentro de cada valor absoluto: ', 'Igualem a 0 el que hi ha dins de cada valor absolut: ', 'Set the inside of each absolute value to 0: ') + (cortes.length ? K(cortes.map(function (c) { return 'x=' + c.s; }).join(',\\ ')) : t('no hay puntos de cambio', 'no hi ha punts de canvi', 'there are no change points')),
          t('En cada intervalo estudiamos el signo y quitamos las barras: lo positivo se queda igual y lo negativo cambia de signo.', 'A cada interval estudiem el signe i traiem les barres: el positiu queda igual i el negatiu canvia de signe.', 'On each interval we study the sign and remove the bars: positive stays, negative changes sign.'),
          KD('f(x)=' + nombre + '=\\begin{cases}' + tramos.join('\\\\[4pt] ') + '\\end{cases}')
        ]);
        var polos = tipo === 'coc' ? M.raices(B).rs.map(function (r) { return val(r.c); }) : [];
        var ancho = Math.max(6, Math.ceil(Math.max.apply(null, cortes.map(function (c) { return Math.abs(c.x); }).concat(0)) + 4));
        var lim = [-ancho].concat(cortes.map(function (c) { return c.x; })).concat([ancho]), segs = [];
        for (i = 0; i + 1 < lim.length; i++) segs.push({ f: fval, a: lim[i], b: lim[i + 1] });
        var y = rango(segs, -ancho, ancho, [], 12);
        var pts = cortes.filter(function (c) { return polos.indexOf(c.x) < 0; }).map(function (c) { return { x: c.x, y: fval(c.x) }; });
        var evit = polos.filter(function (x) { return finito(fval(x + 1e-7)) && Math.abs(fval(x + 1e-7)) < 1e5; });
        evit.forEach(function (x) { pts.push({ x: x, y: fval(x + 1e-7), open: true }); });
        var vl = polos.filter(function (x) { return evit.indexOf(x) < 0; });
        h += grafica({ x0: -ancho, x1: ancho, y0: Math.min(y[0], -2), y1: Math.max(y[1], 6), segs: segs, pts: pts, vlines: vl.map(function (x) { return { x: x, l: 'x = ' + nu(x, 2) }; }) });
        h += polos.length ? aviso(t('Donde se anula el denominador la función no existe: ', 'On s’anul·la el denominador la funció no existeix: ', 'Where the denominator is zero the function does not exist: ') + K(polos.map(function (x) { return 'x=' + k(x, 3); }).join(',\\ ')) + '. ' + t('En el resto es continua.', 'A la resta és contínua.', 'Elsewhere it is continuous.'))
          : bien(t('Los trozos se unen en los puntos de cambio: es continua en todo $\\mathbb{R}$.', 'Els trossos s’uneixen als punts de canvi: és contínua a tot $\\mathbb{R}$.', 'The pieces join at the change points: it is continuous on all of $\\mathbb{R}$.'));
        return h;
      });
  };

  R.tiposDisc = function (node) {
    var ops = [t('Continua', 'Contínua', 'Continuous'), t('Evitable', 'Evitable', 'Removable'), t('Salto finito', 'Salt finit', 'Finite jump'), t('Salto infinito', 'Salt infinit', 'Infinite jump')];
    function c(a, b, d, ok, por) {
      return { q: K('f(c^-)=' + a) + ', ' + K('f(c)') + ' = ' + (b === null ? noExiste() : K(b)) + ', ' + K('f(c^+)=' + d), ok: ok, por: por };
    }
    quiz(node, t('Clasifica la discontinuidad', 'Classifica la discontinuïtat', 'Classify the discontinuity'),
      t('Decide qué ocurre en $x=c$.', 'Decideix què passa a $x=c$.', 'Decide what happens at $x=c$.'), ops, [
        c('3', '3', '3', 0, t('Las tres cosas coinciden.', 'Les tres coses coincideixen.', 'All three agree.')),
        c('2', '5', '2', 1, t('El límite existe pero no coincide con $f(c)$.', 'El límit existeix però no coincideix amb $f(c)$.', 'The limit exists but differs from $f(c)$.')),
        c('-1', '4', '4', 2, t('Los laterales son finitos y distintos.', 'Els laterals són finits i diferents.', 'The one-sided limits are finite and different.')),
        c('-\\infty', null, '+\\infty', 3, t('Algún lateral es infinito.', 'Algun lateral és infinit.', 'A one-sided limit is infinite.')),
        c('0', null, '0', 1, t('El límite existe pero $f(c)$ no: bastaría definir un punto.', 'El límit existeix però $f(c)$ no: n’hi hauria prou definint un punt.', 'The limit exists but $f(c)$ does not: defining one point would fix it.')),
        c('7', '7', '+\\infty', 3, t('Basta que un lateral sea infinito.', 'N’hi ha prou que un lateral sigui infinit.', 'One infinite side is enough.'))
      ]);
  };

  /* ==================================================================
     APARTADO 5.10 · Problemas PAU, reto y entrenador
     ================================================================== */
  R.modelos = function (node) {
    var MOD = {
      arena: { tex: 'P(t)=\\begin{cases}2+t^2 & 0\\le t\\le 1\\\\[2pt] \\dfrac{8t^2-t-1}{2t^2} & t>1\\end{cases}', f: function (x) { return x <= 1 ? 2 + x * x : (8 * x * x - x - 1) / (2 * x * x); },
        t0: 0, t1: 20, L: 4, y0: 0, y1: 5, cortes: [1], u: ' m',
        q: t('Profundidad de la arena', 'Profunditat de la sorra', 'Depth of the sand'),
        por: t('Es continua en $t=1$ (los dos lados valen 3) y a la larga se acerca a 4 m sin llegar.', 'És contínua a $t=1$ (els dos costats valen 3) i a la llarga s’acosta a 4 m sense arribar-hi.', 'It is continuous at $t=1$ (both sides equal 3) and in the long run approaches 4 m without reaching it.') },
      empresa: { tex: 'f(t)=\\begin{cases}-4t^2+60t-16 & 0\\le t\\le 6\\\\[2pt] 250-\\dfrac{25}{3}t & t>6\\end{cases}', f: function (x) { return x <= 6 ? -4 * x * x + 60 * x - 16 : 250 - 25 * x / 3; },
        t0: 0, t1: 30, L: null, y0: -30, y1: 230, cortes: [6], u: t(' mil €', ' mil €', ' thousand €'),
        q: t('Valor de la empresa', 'Valor de l’empresa', 'Value of the company'),
        por: t('No hay salto en $t=6$ (200 mil €). Si nada cambia, el valor es 0 a los 30 años.', 'No hi ha salt a $t=6$ (200 mil €). Si res no canvia, el valor és 0 als 30 anys.', 'There is no jump at $t=6$ (200 thousand €). If nothing changes, the value is 0 after 30 years.') },
      montajes: { tex: 'M(t)=\\dfrac{11t+17}{2t+12},\\quad t\\ge 1', f: function (x) { return (11 * x + 17) / (2 * x + 12); },
        t0: 1, t1: 100, L: 5.5, y0: 0, y1: 7, cortes: [], u: t(' montajes', ' muntatges', ' assemblies'),
        q: t('Montajes diarios', 'Muntatges diaris', 'Daily assemblies'),
        por: t('El primer día hace 2; necesita 43 días para hacer 5 y nunca llega a 5,5.', 'El primer dia en fa 2; necessita 43 dies per fer-ne 5 i no arriba mai a 5,5.', 'Day one: 2; it takes 43 days to reach 5 and it never reaches 5.5.') }
    };
    var api = shell(node, t('Tres modelos de la PAU', 'Tres models de les PAU', 'Three exam models'),
      t('Elige el problema y mueve el tiempo.', 'Tria el problema i mou el temps.', 'Choose the problem and move the time.'),
      [
        { id: 'm', label: t('Problema', 'Problema', 'Problem'), type: 'select', value: 'arena', options: [
          { value: 'arena', label: t('Arena de la playa', 'Sorra de la platja', 'Beach sand') }, { value: 'empresa', label: t('Valor de una empresa', 'Valor d’una empresa', 'Value of a company') }, { value: 'montajes', label: t('Montajes diarios', 'Muntatges diaris', 'Daily assemblies') }] },
        { id: 't', label: '$t$', type: 'range', min: 0, max: 100, step: 1, value: 1 }
      ],
      function (v, ctl, extra) {
        var m = MOD[v.m];
        if (extra.m !== v.m) {
          extra.m = v.m;
          ctl.t.min = m.t0; ctl.t.max = m.t1; ctl.t.value = m.t0 + (v.m === 'montajes' ? 0 : 1);
          ctl.t._pinta();
        }
        var x = Number(ctl.t.value), y = m.f(x);
        var h = kvs([[m.q, K(m.tex.replace(/\{,\}/g, '{,}'))]]);
        h += resultado(nu(y, 3) + m.u, 't = ' + x);
        var segs = [], lim = [m.t0].concat(m.cortes).concat([m.t1]), i;
        for (i = 0; i + 1 < lim.length; i++) segs.push({ f: m.f, a: lim[i], b: lim[i + 1] });
        h += grafica({ x0: m.t0 - (m.t1 - m.t0) * 0.04, x1: m.t1, y0: m.y0, y1: m.y1, segs: segs, pts: [{ x: x, y: y, color: COL.naranja }],
          hlines: m.L === null ? [] : [{ y: m.L, l: 'y = ' + nu(m.L, 1) }] });
        return h + nota(m.por);
      });
  };

  R.zenon = function (node) {
    shell(node, t('Zenón: ¿llega a la meta?', 'Zenó: arriba a la meta?', 'Zeno: does she reach the finish line?'),
      t('En cada tramo recorre la mitad de lo que queda. Mueve $n$.', 'A cada tram recorre la meitat del que queda. Mou $n$.', 'On each stretch she covers half of what is left. Move $n$.'),
      [{ id: 'n', label: t('Número de tramos $n$', 'Nombre de trams $n$', 'Number of stretches $n$'), type: 'range', min: 1, max: 30, step: 1, value: 2 }],
      function (v) {
        var n = Number(v.n), S = 100 * (1 - Math.pow(0.5, n)), q = 100 - S;
        var ancho = M.ancho(), W = ancho, H = 74, b = '';
        var x = 6, w = W - 12;
        for (var i = 1; i <= n; i++) {
          var tramo = w * Math.pow(0.5, i);
          b += '<rect x="' + x.toFixed(2) + '" y="22" width="' + Math.max(0.2, tramo - (tramo > 3 ? 1.5 : 0)).toFixed(2) + '" height="26" fill="' + (i % 2 ? COL.azul : '#64b5f6') + '"/>';
          x += tramo;
        }
        b += M.sl(6, 22, 6, 58, COL.eje, 2) + M.sl(W - 6, 14, W - 6, 58, COL.rojo, 3) + M.sx(8, 68, '0 m', { anchor: 'start' }) + M.sx(W - 8, 68, '100 m', { anchor: 'end', fill: COL.rojo, weight: 700 });
        var fig = '<figure class="ap-fig"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + t('Tramos recorridos', 'Trams recorreguts', 'Stretches covered') + '">' + b + '</svg></figure>';
        var dec = function (z) { return z >= 0.001 ? nu(z, 6) : z.toExponential(2).replace('-', '−').replace('.', M.COMA ? ',' : '.'); };
        return kvs([[t('Recorrido', 'Recorregut', 'Covered'), dec(S) + ' m'], [t('Queda', 'Queda', 'Left'), dec(q) + ' m']]) + fig +
          resultado(K('\\displaystyle\\lim_{n\\to+\\infty}100\\left(1-' + k(0.5) + '^{\\,n}\\right)=100'), t('metros: sí llega, en el límite', 'metres: sí que hi arriba, en el límit', 'meters: yes, in the limit'));
      });
  };

  /* ---------- entrenador ---------- */
  function azar(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function noCero(a, b) { var x; do { x = azar(a, b); } while (!x); return x; }
  function P_(a) { return a.map(function (x) { return F(x); }); }
  function generar(tipo) {
    var e = {};
    if (tipo === 'mix') tipo = ['rac', 'pol', 'cero', 'kcero', 'raiz', 'exp'][azar(0, 5)];
    e.tipo = tipo;
    if (tipo === 'rac') {
      var k1 = azar(1, 3), k2 = azar(1, 3), s = Math.random() < 0.5 ? 1 : -1;
      var A = [noCero(-5, 5)], B = [noCero(-5, 5)], i;
      for (i = 0; i < k1; i++) A.push(azar(-6, 6));
      for (i = 0; i < k2; i++) B.push(azar(-6, 6));
      var r = limInf(P_(A), P_(B), s);
      e.q = limTex(s > 0 ? '+\\infty' : '-\\infty', '\\dfrac{' + pt(P_(A)) + '}{' + pt(P_(B)) + '}');
      e.r = r.tipo === 'inf' ? (r.s > 0 ? Infinity : -Infinity) : val(r.v);
      e.rt = r.tipo === 'inf' ? inf(r.s) : ft(r.v);
      e.pista = t('Compara los grados del numerador y del denominador.', 'Compara els graus del numerador i del denominador.', 'Compare the degrees of numerator and denominator.');
    } else if (tipo === 'pol') {
      var n = azar(2, 4), C = [noCero(-4, 4)], j, s2 = Math.random() < 0.5 ? 1 : -1;
      for (j = 0; j < n; j++) C.push(azar(-9, 9));
      var signo = Math.sign(C[0]) * (s2 < 0 && n % 2 ? -1 : 1);
      e.q = limTex(s2 > 0 ? '+\\infty' : '-\\infty', '\\left(' + pt(P_(C)) + '\\right)');
      e.r = signo * Infinity; e.rt = inf(signo);
      e.pista = t('Manda el término de mayor grado.', 'Mana el terme de grau més gran.', 'The highest-degree term wins.');
    } else if (tipo === 'cero') {
      var c = noCero(-4, 4), a1, b1;
      do { a1 = azar(-5, 5); b1 = azar(-5, 5); } while (c === b1);
      var P = M.pmul(P_([1, -c]), P_([1, -a1])), Q = M.pmul(P_([1, -c]), P_([1, -b1]));
      var res = div(F(c - a1), F(c - b1));
      e.q = limTex(String(c), '\\dfrac{' + pt(P) + '}{' + pt(Q) + '}');
      e.r = val(res); e.rt = ft(res);
      e.pista = t('Sale 0/0: factoriza y simplifica.', 'Surt 0/0: factoritza i simplifica.', 'It is 0/0: factor and cancel.');
    } else if (tipo === 'kcero') {
      var d = azar(-4, 4), m, lado = Math.random() < 0.5 ? 1 : -1;
      do { m = noCero(-8, 8); } while (m + d === 0);
      var num_ = [1, m], v0 = d + m, sig = Math.sign(v0) * lado;
      e.q = limTex((d < 0 ? d : d) + (lado > 0 ? '^+' : '^-'), '\\dfrac{' + pt(P_(num_)) + '}{' + pt(P_([1, -d])) + '}');
      e.r = sig * Infinity; e.rt = inf(sig);
      e.pista = t('Es k/0: mira el signo del numerador y si el denominador es 0⁺ o 0⁻.', 'És k/0: mira el signe del numerador i si el denominador és 0⁺ o 0⁻.', 'It is k/0: check the sign of the numerator and whether the denominator is 0⁺ or 0⁻.');
    } else if (tipo === 'raiz') {
      var q = azar(1, 3), bb = noCero(-12, 12), ee = azar(-3, 3);
      var res2 = sub(div(F(bb), F(2 * q)), F(ee));
      var otro = pt(P_([q, ee]));
      e.q = limTex('+\\infty', '\\left(\\sqrt{' + pt(P_([q * q, bb, 0])) + '}-(' + otro + ')\\right)');
      e.r = val(res2); e.rt = ft(res2);
      e.pista = t('Es ∞−∞ con raíces: multiplica y divide por el conjugado.', 'És ∞−∞ amb arrels: multiplica i divideix pel conjugat.', 'It is ∞−∞ with roots: use the conjugate.');
    } else {
      var base = [2, 3, 0.5][azar(0, 2)], s3 = Math.random() < 0.5 ? 1 : -1, C0 = noCero(-6, 6), K0 = noCero(-5, 5);
      var crece = (base > 1) === (s3 > 0);
      var bt = base === 0.5 ? '\\left(\\tfrac12\\right)' : String(base);
      e.q = limTex(s3 > 0 ? '+\\infty' : '-\\infty', '\\left(' + C0 + (K0 < 0 ? '-' : '+') + (Math.abs(K0) === 1 ? '' : Math.abs(K0) + '\\cdot ') + bt + '^{x}\\right)');
      e.r = crece ? Math.sign(K0) * Infinity : C0; e.rt = crece ? inf(Math.sign(K0)) : String(C0);
      e.pista = t('Decide si la potencia tiende a 0 o a +∞.', 'Decideix si la potència tendeix a 0 o a +∞.', 'Decide whether the power tends to 0 or to +∞.');
    }
    return e;
  }
  R.entrenadorLim = function (node) {
    var api = shell(node, t('Entrenador de límites', 'Entrenador de límits', 'Limit trainer'),
      t('Calcula el límite en papel y comprueba. Escribe un número (vale una fracción, como $-3/4$) o pulsa $+\\infty$ / $-\\infty$.',
        'Calcula el límit en paper i comprova. Escriu un nombre (val una fracció, com $-3/4$) o prem $+\\infty$ / $-\\infty$.',
        'Work out the limit on paper and check. Type a number (a fraction such as $-3/4$ is fine) or press $+\\infty$ / $-\\infty$.'),
      [
        { id: 'tipo', label: t('Tipo de límite', 'Tipus de límit', 'Type of limit'), type: 'select', value: 'mix', options: [
          { value: 'mix', label: t('Mezclados', 'Barrejats', 'Mixed') }, { value: 'rac', label: t('Cocientes en el infinito', 'Quocients a l’infinit', 'Quotients at infinity') },
          { value: 'pol', label: t('Polinomios', 'Polinomis', 'Polynomials') }, { value: 'cero', label: '0/0' }, { value: 'kcero', label: 'k/0' },
          { value: 'raiz', label: t('Raíces ∞−∞', 'Arrels ∞−∞', 'Roots ∞−∞') }, { value: 'exp', label: t('Exponenciales', 'Exponencials', 'Exponentials') }] },
        { type: 'boton', label: t('Otro ejercicio', 'Un altre exercici', 'Another exercise'), onClick: function (c, x) { x.e = null; } }
      ],
      function (v, ctl, x) {
        if (!x.e || x.tipo !== v.tipo) { x.tipo = v.tipo; x.e = generar(v.tipo); x.resp = undefined; x.txt = ''; x.pista = false; }
        x.n = x.n || 0; x.ok = x.ok || 0;
        var e = x.e;
        var h = kvs([[t('Aciertos', 'Encerts', 'Correct'), x.ok + ' / ' + x.n]]) + KD(e.q);
        h += '<div class="lm-resp"><input type="text" data-resp="1" aria-label="' + t('Tu respuesta', 'La teva resposta', 'Your answer') + '" value="' + esc(x.txt || '') + '">' +
          '<button type="button" class="ap-chip ap-chip-accion" data-ac="ok">' + t('Comprobar', 'Comprova', 'Check') + '</button>' +
          '<button type="button" class="ap-chip" data-ac="pinf">+∞</button><button type="button" class="ap-chip" data-ac="minf">−∞</button>' +
          '<button type="button" class="ap-chip" data-ac="pista">' + t('Pista', 'Pista', 'Hint') + '</button></div>';
        if (x.pista) h += nota(e.pista);
        if (x.resp === true) h += bien(t('Correcto: ', 'Correcte: ', 'Correct: ') + K(e.rt));
        else if (x.resp === false) h += mal(t('No es correcto. Inténtalo otra vez o pide una pista.', 'No és correcte. Torna-ho a provar o demana una pista.', 'Not correct. Try again or ask for a hint.'));
        else if (x.resp === 'err') h += aviso(t('Escribe un número, por ejemplo 2, −0,5 o 3/4.', 'Escriu un nombre, per exemple 2, −0,5 o 3/4.', 'Type a number, for example 2, −0.5 or 3/4.'));
        return h;
      });
    function comprobar(valor) {
      var x = api.extra;
      var bueno = Number.isFinite(x.e.r) ? Math.abs(valor - x.e.r) < 1e-6 : valor === x.e.r;
      if (!x.hecho || x.hecho !== x.e) { x.n++; if (bueno) x.ok++; x.hecho = x.e; }
      x.resp = bueno; api.run();
    }
    api.out.addEventListener('input', function (ev_) { if (ev_.target.matches('[data-resp]')) api.extra.txt = ev_.target.value; });
    function desdeTexto() {
      var s = String(api.extra.txt || '').trim();
      var v;
      if (/^\+?\s*(∞|inf)/i.test(s)) v = Infinity;
      else if (/^[-−]\s*(∞|inf)/i.test(s)) v = -Infinity;
      else { try { v = M.num(s, 'x'); } catch (err) { api.extra.resp = 'err'; api.run(); return; } }
      comprobar(v);
    }
    api.out.addEventListener('keydown', function (ev_) { if (ev_.key === 'Enter' && ev_.target.matches('[data-resp]')) { ev_.preventDefault(); desdeTexto(); } });
    api.out.addEventListener('click', function (ev_) {
      var b = ev_.target.closest('button[data-ac]');
      if (!b) return;
      var a = b.getAttribute('data-ac');
      if (a === 'pista') { api.extra.pista = true; api.run(); }
      else if (a === 'pinf') { api.extra.txt = '+∞'; comprobar(Infinity); }
      else if (a === 'minf') { api.extra.txt = '−∞'; comprobar(-Infinity); }
      else desdeTexto();
    });
    /* para las pruebas automáticas */
    node._ejercicio = function () { return api.extra.e; };
  };
})();
