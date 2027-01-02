/* =====================================================================
   der6-applets-b.js · Tema 6 Derivadas y aplicaciones · 2.º Batx Mates CCSS
   Ruta: 2-BatxMatesCCSS/derivadas/assets/der6-applets-b.js

   Applets de los apartados 6.6 a 6.10. Usa el núcleo window.DER6 de
   der6-applets.js, que debe cargarse antes.

   El mismo archivo sirve para los tres idiomas. Si se cambia algo, hay
   que copiarlo a las tres carpetas (es, ca, en).
   ===================================================================== */
(function () {
  'use strict';
  var M = window.DER6;
  if (!M) return;
  var R = M.registry,
      t = M.t, esc = M.esc, nu = M.nu, k = M.k, K = M.K, tex = M.tex,
      num = M.num, entero = M.entero, escribe = M.escribe, F = M.F, fr = M.fr, add = M.add,
      neg = M.neg, sub = M.sub, mul = M.mul, div = M.div, val = M.val, sg = M.sg,
      esCero = M.esCero, ft = M.ft, trim = M.trim, poli = M.poli, grado = M.grado, nulo = M.nulo,
      ev = M.ev, evn = M.evn, psub = M.psub, ruffini = M.ruffini, pt = M.pt, grafica = M.grafica,
      shell = M.shell, resultado = M.resultado, tarjeta = M.tarjeta, nota = M.nota, aviso = M.aviso, bien = M.bien,
      mal = M.mal, kvs = M.kvs, tabla = M.tabla, pasos = M.pasos, preset = M.preset, ancho = M.ancho,
      par = M.par, deriv = M.deriv, ceros = M.ceros, xIgual = M.xIgual, unicos = M.unicos, tramos = M.tramos,
      intervalo = M.intervalo, tablaSignos = M.tablaSignos, campos = M.campos, lee = M.lee, vt = M.vt, trozosDom = M.trozosDom,
      rangoY = M.rangoY, rangoX = M.rangoX, muestras = M.muestras, recta = M.recta, COMA = M.COMA, CERO = M.CERO,
      UNO = M.UNO, COL = M.COL, SEP = M.SEP, AYUDA = M.AYUDA;


  /* ==================================================================
     APARTADO 6.6 · Funciones a trozos con parámetros
     ================================================================== */
  R.suave = function (node) {
    shell(node, t('Empalma los dos trozos sin salto y sin pico', 'Enllaça els dos trossos sense salt i sense punxa', 'Join the two pieces with no jump and no corner'),
      t('$f(x)=ax-3$ si $x<4$ y $f(x)=-x^2+10x-b$ si $x\\ge4$. Mueve $a$ y $b$ hasta que sea derivable.',
        '$f(x)=ax-3$ si $x<4$ i $f(x)=-x^2+10x-b$ si $x\\ge4$. Mou $a$ i $b$ fins que sigui derivable.',
        '$f(x)=ax-3$ if $x<4$ and $f(x)=-x^2+10x-b$ if $x\\ge4$. Move $a$ and $b$ until it is differentiable.'),
      [
        { id: 'a', label: '$a$', type: 'range', min: -2, max: 6, step: 0.5, value: 0 },
        { id: 'b', label: '$b$', type: 'range', min: 10, max: 30, step: 1, value: 14 },
        { type: 'presets', list: [
          { label: t('Empezar de nuevo', 'Torna a començar', 'Start again'), apply: preset({ a: '0', b: '14' }) },
          { label: t('Ver la solución', 'Veure la solució', 'Show the solution'), apply: preset({ a: '2', b: '19' }) }] }
      ],
      function (v) {
        var a = Number(v.a), b = Number(v.b), i = 4 * a - 3, d = 24 - b;
        var cont = Math.abs(i - d) < 1e-9, der = cont && Math.abs(a - 2) < 1e-9;
        var h = tabla(['', t('Por la izquierda', 'Per l’esquerra', 'From the left'), t('Por la derecha', 'Per la dreta', 'From the right')], [
          [K('f(4)'), K('4a-3=' + k(i, 2)), K('24-b=' + k(d, 2))],
          [K('f\'(4)'), K('a=' + k(a, 2)), K('-2\\cdot4+10=2')]]);
        h += der ? bien(t('<b>Conseguido:</b> sin salto y sin pico. $a=2$, $b=19$.', '<b>Aconseguit:</b> sense salt i sense punxa. $a=2$, $b=19$.', '<b>Done:</b> no jump and no corner. $a=2$, $b=19$.'))
          : cont ? aviso(t('Ya es continua, pero las pendientes no coinciden: hay un pico.', 'Ja és contínua, però els pendents no coincideixen: hi ha una punxa.', 'It is continuous now, but the slopes differ: there is a corner.'))
            : mal(t('Hay un salto de ', 'Hi ha un salt de ', 'There is a jump of ') + nu(Math.abs(i - d), 2) + t('. Primero, la continuidad.', '. Primer, la continuïtat.', '. Continuity first.'));
        return h + grafica({ x0: 0, x1: 8, y0: -14, y1: 18, segs: [
          { f: function (x) { return a * x - 3; }, a: 0, b: 4 }, { f: function (x) { return -x * x + 10 * x - b; }, a: 4, b: 8, color: COL.naranja }],
          pts: cont ? [{ x: 4, y: d, color: COL.texto }] : [{ x: 4, y: i, open: true }, { x: 4, y: d, color: COL.naranja }],
          pie: t('Azul: la recta. Naranja: la parábola.', 'Blau: la recta. Taronja: la paràbola.', 'Blue: the line. Orange: the parabola.') });
      });
  };

  R.parametros = function (node) {
    function lineal(tok, nombre) {
      var s = tok.replace(/−/g, '-').replace(',', '.'), r = [CERO, CERO, CERO];
      var partes = s.match(/[+-]?[^+-]+/g);
      var fallo = function () {
        throw Error(nombre + t(': no entiendo «', ': no entenc «', ': cannot read “') + tok + t('». Escribe números, a, b, 2a, -b…', '». Escriu nombres, a, b, 2a, -b…', '”. Type numbers, a, b, 2a, -b…'));
      };
      if (!partes || partes.join('') !== s) fallo();
      partes.forEach(function (p) {
        var m = p.match(/^([+-]?)(\d+(?:\.\d+)?(?:\/\d+)?)?\*?([ab])?$/);
        if (!m || (!m[2] && !m[3])) fallo();
        var c = m[2] ? fr(m[2], nombre) : UNO;
        if (m[1] === '-') c = neg(c);
        var i = !m[3] ? 0 : m[3] === 'a' ? 1 : 2;
        r[i] = add(r[i], c);
      });
      return r;
    }
    function trozo(txt, nombre) {
      var s = String(txt || '').trim();
      var tk = (COMA ? s.split(/\s*;\s*|,\s+|\s+/) : s.split(/[;,\s]+/)).filter(Boolean);
      if (!tk.length || tk.length > 4) throw Error(nombre + t(': escribe de 1 a 4 coeficientes.', ': escriu d’1 a 4 coeficients.', ': type 1 to 4 coefficients.'));
      return tk.map(function (x) { return lineal(x, nombre); });
    }
    function valorEn(p, c) { return p.reduce(function (s, q) { return [add(mul(s[0], c), q[0]), add(mul(s[1], c), q[1]), add(mul(s[2], c), q[2])]; }, [CERO, CERO, CERO]); }
    function derivada(p) {
      var n = p.length - 1;
      if (n < 1) return [[CERO, CERO, CERO]];
      return p.slice(0, n).map(function (q, i) { return [mul(q[0], F(n - i)), mul(q[1], F(n - i)), mul(q[2], F(n - i))]; });
    }
    function linTex(ka, kb, k0) {
      var s = '';
      [[ka, 'a'], [kb, 'b'], [k0, '']].forEach(function (x) {
        var c = x[0];
        if (esCero(c)) return;
        var abs = F(Math.abs(c.n), c.d);
        s += s ? (c.n < 0 ? '-' : '+') : (c.n < 0 ? '-' : '');
        s += x[1] && abs.n === 1 && abs.d === 1 ? x[1] : ft(abs) + x[1];
      });
      return s || '0';
    }
    function polTex(p) {
      var n = p.length - 1, s = '';
      p.forEach(function (q, i) {
        var e = n - i, xs = e > 1 ? 'x^{' + e + '}' : e === 1 ? 'x' : '';
        var nz = q.filter(function (z) { return !esCero(z); }).length;
        if (!nz) return;
        var c = linTex(q[1], q[2], q[0]);
        if (nz > 1 && e > 0) c = '\\left(' + c + '\\right)';
        if (xs && (c === '1' || c === '-1')) c = c === '1' ? '' : '-';
        s += (s && c.charAt(0) !== '-' ? '+' : '') + c + xs;
      });
      return s || '0';
    }
    shell(node, t('Calcula a y b: continuidad y derivabilidad', 'Calcula a i b: continuïtat i derivabilitat', 'Find a and b: continuity and differentiability'),
      t('Escribe los coeficientes de cada trozo de mayor a menor grado; pueden contener $a$ y $b$. Ejemplo: <code>a -3</code> significa $ax-3$.',
        'Escriu els coeficients de cada tros de major a menor grau; poden contenir $a$ i $b$. Exemple: <code>a -3</code> vol dir $ax-3$.',
        'Type the coefficients of each piece from highest to lowest degree; they may contain $a$ and $b$. Example: <code>a -3</code> means $ax-3$.'),
      [
        { id: 'P', label: t('Trozo izquierdo ($x<c$)', 'Tros esquerre ($x<c$)', 'Left piece ($x<c$)'), value: 'a -3' },
        { id: 'Q', label: t('Trozo derecho ($x\\ge c$)', 'Tros dret ($x\\ge c$)', 'Right piece ($x\\ge c$)'), value: '-1 10 -b' },
        { id: 'c', label: '$c$', value: '4' },
        { type: 'presets', list: [
          { label: t('Recta y parábola', 'Recta i paràbola', 'Line and parabola'), apply: function (ctl) { ctl.P.value = 'a -3'; ctl.Q.value = '-1 10 -b'; ctl.c.value = '4'; } },
          { label: t('Siempre derivable', 'Sempre derivable', 'Always differentiable'), apply: function (ctl) { ctl.P.value = 'a -2a-2 a+3'; ctl.Q.value = '-2 3'; ctl.c.value = '1'; } },
          { label: t('Un caso imposible', 'Un cas impossible', 'An impossible case'), apply: function (ctl) { ctl.P.value = '1 0 a'; ctl.Q.value = '3 b'; ctl.c.value = '1'; } }] }
      ],
      function (v) {
        var P = trozo(v.P, 'P'), Q = trozo(v.Q, 'Q'), c = fr(v.c, 'c');
        var li = valorEn(P, c), ld = valorEn(Q, c), dP = derivada(P), dQ = derivada(Q), di = valorEn(dP, c), dd = valorEn(dQ, c);
        var usa = [1, 2].filter(function (i) { return P.concat(Q).some(function (q) { return !esCero(q[i]); }); });
        var ec = [[li, ld], [di, dd]].map(function (p) { var d = [0, 1, 2].map(function (i) { return sub(p[0][i], p[1][i]); }); return { a: d[1], b: d[2], r: neg(d[0]) }; });
        var et = function (e) {
          if (esCero(e.a) && esCero(e.b) && !esCero(e.r)) return '\\text{' + t('imposible', 'impossible', 'impossible') + '}';
          return linTex(e.a, e.b, CERO) + '=' + ft(e.r);
        };
        var reducida = function (orig, red) { return K(orig) + (red === orig ? '' : ' → ' + K(red)); };
        var L = [
          K('f(x)=\\begin{cases}' + polTex(P) + ' & x<' + ft(c) + '\\\\ ' + polTex(Q) + ' & x\\ge ' + ft(c) + '\\end{cases}'),
          t('Continuidad: ', 'Continuïtat: ', 'Continuity: ') + reducida(linTex(li[1], li[2], li[0]) + '=' + linTex(ld[1], ld[2], ld[0]), et(ec[0])),
          t('Derivamos: ', 'Derivem: ', 'Differentiate: ') + K('f\'(x)=' + polTex(dP) + '\\ (x<' + ft(c) + '),\\ \\ f\'(x)=' + polTex(dQ) + '\\ (x>' + ft(c) + ')'),
          t('Laterales iguales: ', 'Laterals iguals: ', 'Equal one-sided derivatives: ') + reducida(linTex(di[1], di[2], di[0]) + '=' + linTex(dd[1], dd[2], dd[0]), et(ec[1]))
        ];
        var sol = { 1: null, 2: null }, estado = 'ok', rel = null;
        var nulas = function (e) { return esCero(e.a) && esCero(e.b); };
        if (ec.some(function (e) { return nulas(e) && !esCero(e.r); })) estado = 'no';
        else {
          var det = sub(mul(ec[0].a, ec[1].b), mul(ec[0].b, ec[1].a));
          if (!esCero(det)) {
            sol[1] = div(sub(mul(ec[0].r, ec[1].b), mul(ec[0].b, ec[1].r)), det);
            sol[2] = div(sub(mul(ec[0].a, ec[1].r), mul(ec[0].r, ec[1].a)), det);
          } else {
            var utiles = ec.filter(function (e) { return !nulas(e); });
            if (utiles.length === 2) {
              var x = utiles[0], y = utiles[1];
              if (!esCero(sub(mul(x.a, y.r), mul(x.r, y.a))) || !esCero(sub(mul(x.b, y.r), mul(x.r, y.b)))) estado = 'no';
            }
            if (estado === 'ok' && utiles.length) {
              var e0 = utiles[0];
              if (esCero(e0.b)) sol[1] = div(e0.r, e0.a);
              else if (esCero(e0.a)) sol[2] = div(e0.r, e0.b);
              else rel = e0;
            }
          }
        }
        var nombres = { 1: 'a', 2: 'b' }, h = pasos(L), segF, segG;
        if (estado === 'no') {
          return h + mal(t('<b>No existen valores</b> que la hagan continua y derivable a la vez.', '<b>No existeixen valors</b> que la facin contínua i derivable alhora.', '<b>No values</b> make it both continuous and differentiable.'));
        }
        var partes = [], libres = [];
        usa.forEach(function (i) { if (sol[i]) partes.push(nombres[i] + '=' + ft(sol[i])); else if (!rel) libres.push(nombres[i]); });
        var msg = '';
        if (partes.length) msg += K(partes.join(',\\quad '));
        if (rel) msg += t('Hay infinitas soluciones: todas las que cumplen ', 'Hi ha infinites solucions: totes les que compleixen ', 'There are infinitely many solutions: all those satisfying ') + K(et(rel)) + '.';
        if (libres.length) msg += (partes.length ? '. ' : '') + t('Vale cualquier valor de ', 'Val qualsevol valor de ', 'Any value works for ') + K(libres.join(',\\ ')) + '.';
        if (!msg) msg = t('Es derivable en el punto sin condiciones.', 'És derivable en el punt sense condicions.', 'It is differentiable at the point with no conditions.');
        var va = sol[1] ? val(sol[1]) : 1, vb = sol[2] ? val(sol[2]) : rel ? (val(rel.r) - val(rel.a) * va) / val(rel.b) : 1;
        var ev_ = function (p) { return function (z) { return p.reduce(function (s, q) { return s * z + val(q[0]) + val(q[1]) * va + val(q[2]) * vb; }, 0); }; };
        segF = ev_(P); segG = ev_(Q);
        var x0 = val(c) - 3, x1 = val(c) + 3, Y = muestras([function (z) { return z < val(c) ? segF(z) : segG(z); }], x0, x1, Math.abs(segG(val(c))) + 20);
        return h + bien(msg) + grafica({ x0: x0, x1: x1, y0: Y[0], y1: Y[1], segs: [{ f: segF, a: x0, b: val(c) }, { f: segG, a: val(c), b: x1, color: COL.naranja }],
          pts: [{ x: val(c), y: segG(val(c)), color: COL.texto }],
          pie: libres.length || rel ? t('Gráfica con un valor de ejemplo del parámetro libre.', 'Gràfica amb un valor d’exemple del paràmetre lliure.', 'Graph with a sample value of the free parameter.') : t('Gráfica con la solución.', 'Gràfica amb la solució.', 'Graph with the solution.') });
      });
  };

  /* ==================================================================
     APARTADO 6.7 · Monotonía y extremos
     ================================================================== */
  function dominioTex(fam) {
    if (!fam.fuera.length) return fam.tipo === 'ln' && !fam.dom(0.137) ? '\\emptyset' : '\\mathbb{R}';
    if (fam.tipo === 'rac') return '\\mathbb{R}-\\{' + fam.fuera.map(function (c) { return c.tex; }).join(SEP) + '\\}';
    var tr = tramos(fam.fuera, function (x) { return fam.dom(x) ? 1 : null; }).filter(function (x) { return x.s; });
    return tr.length ? tr.map(intervalo).join('\\cup ') : '\\emptyset';
  }
  function criticos(fam, N) {
    return nulo(N) ? [] : ceros(N).filter(function (c) { return fam.dom(c.v); });
  }
  var PRESETS_FAM = function () {
    return { type: 'presets', list: [
      { label: 'x²·eˣ', apply: preset({ tipo: 'pexp', P: '1 0 0', Q: '1 0' }) },
      { label: '(3x² − 1)/x³', apply: preset({ tipo: 'rac', P: '3 0 -1', Q: '1 0 0 0' }) },
      { label: '(x² − 1)/x³', apply: preset({ tipo: 'rac', P: '1 0 -1', Q: '1 0 0 0' }) },
      { label: 'ln(x² + 1)', apply: preset({ tipo: 'ln', P: '1 0 1' }) },
      { label: '(x² + 4)·eˣ', apply: preset({ tipo: 'pexp', P: '1 0 4', Q: '1 0' }) },
      { label: 'x³', apply: preset({ tipo: 'pol', P: '1 0 0 0' }) }] };
  };
  function extremos(fam) {
    var cr = criticos(fam, fam.N), cortes = unicos(cr.concat(fam.fuera)), tr = tramos(cortes, fam.signo1), ext = [];
    cr.forEach(function (c) {
      var i = cortes.findIndex(function (z) { return Math.abs(z.v - c.v) < 1e-7; });
      var a = tr[i].s, b = tr[i + 1].s, tipo = a > 0 && b < 0 ? 'max' : a < 0 && b > 0 ? 'min' : 'no';
      ext.push({ c: c, tipo: tipo, y: vt(fam, c) });
    });
    return { cr: cr, cortes: cortes, tr: tr, ext: ext };
  }
  function nombreExt(x) {
    return x.tipo === 'max' ? t('máximo relativo', 'màxim relatiu', 'local maximum')
      : x.tipo === 'min' ? t('mínimo relativo', 'mínim relatiu', 'local minimum')
        : t('ni máximo ni mínimo', 'ni màxim ni mínim', 'neither maximum nor minimum');
  }
  function punto(x) {
    var pref = x.c.aprox || x.y.igual !== '=' ? '\\approx' : '';
    return pref + par(x.c.tex, x.y.tex);
  }
  function graficaFam(fam, claves, valores, pts, extra) {
    var X = rangoX(claves, 3), f0 = fam.dom(0) ? fam.f(0) : 0;
    var Y = rangoY(valores.concat(Math.abs(f0) < 40 ? [f0] : []));
    var vl = fam.fuera.filter(function () { return fam.tipo === 'rac' || fam.tipo === 'ln'; }).map(function (c) { return { x: c.v, color: COL.gris }; });
    var spec = { x0: X[0], x1: X[1], y0: Y[0], y1: Y[1], segs: trozosDom(fam, X[0], X[1]), pts: pts, vlines: vl };
    if (extra) Object.keys(extra).forEach(function (key) { spec[key] = key === 'vlines' ? vl.concat(extra[key]) : extra[key]; });
    return grafica(spec);
  }
  R.monotonia = function (node) {
    var cs = campos(['pol', 'rac', 'pexp', 'ln'], 'pexp', '1 0 0', '1 0');
    cs.push(PRESETS_FAM());
    shell(node, t('Crecimiento, decrecimiento y extremos', 'Creixement, decreixement i extrems', 'Increasing, decreasing and extrema'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), dom = dominioTex(fam);
      var h0 = pasos([K('f(x)=' + fam.tex) + ', ' + K('\\operatorname{Dom}f=' + dom), K('f\'(x)=' + fam.d1)]);
      if (dom === '\\emptyset') return h0 + mal(t('La función no existe en ningún punto.', 'La funció no existeix en cap punt.', 'The function does not exist anywhere.'));
      if (nulo(fam.N)) return h0 + nota(t('La derivada es siempre 0: la función es constante.', 'La derivada és sempre 0: la funció és constant.', 'The derivative is always 0: the function is constant.'));
      var E = extremos(fam);
      var h = pasos([K('f(x)=' + fam.tex) + ', ' + K('\\operatorname{Dom}f=' + dom), K('f\'(x)=' + fam.d1),
        E.cr.length ? t('Puntos críticos: ', 'Punts crítics: ', 'Critical points: ') + K('f\'(x)=0\\Rightarrow ' + E.cr.map(xIgual).join(',\\ '))
          : t('$f\'(x)=0$ no tiene solución en el dominio.', '$f\'(x)=0$ no té solució al domini.', '$f\'(x)=0$ has no solution in the domain.')]);
      h += tablaSignos(E.tr, 'f\'', t('crece ↗', 'creix ↗', 'rises ↗'), t('decrece ↘', 'decreix ↘', 'falls ↘'));
      E.ext.forEach(function (x) {
        var s = K(punto(x)) + ': <b>' + nombreExt(x) + '</b>';
        h += x.tipo === 'no' ? aviso(s) : bien(s);
      });
      var pts = E.ext.filter(function (x) { return x.tipo !== 'no'; }).map(function (x) { return { x: x.c.v, y: x.y.v, color: x.tipo === 'max' ? COL.rojo : COL.verde }; });
      return h + graficaFam(fam, E.cortes.map(function (c) { return c.v; }), E.ext.map(function (x) { return x.y.v; }), pts,
        { pie: t('Rojo: máximo. Verde: mínimo.', 'Vermell: màxim. Verd: mínim.', 'Red: maximum. Green: minimum.') });
    });
  };

  R.abc = function (node) {
    shell(node, t('Encuentra a, b y c', 'Troba a, b i c', 'Find a, b and c'),
      t('$f(x)=ax^3+bx^2+c$ pasa por el origen y tiene un extremo en $P(x_0,y_0)$. Elige el punto $P$.',
        '$f(x)=ax^3+bx^2+c$ passa per l’origen i té un extrem a $P(x_0,y_0)$. Tria el punt $P$.',
        '$f(x)=ax^3+bx^2+c$ goes through the origin and has an extremum at $P(x_0,y_0)$. Choose the point $P$.'),
      [
        { id: 'x', label: '$x_0$', value: '1' }, { id: 'y', label: '$y_0$', value: '2' },
        { type: 'presets', list: [
          { label: 'P(1, 2)', apply: preset({ x: '1', y: '2' }) }, { label: 'P(2, 4)', apply: preset({ x: '2', y: '4' }) },
          { label: 'P(1, −1)', apply: preset({ x: '1', y: '-1' }) }] }
      ],
      function (v) {
        var x = fr(v.x, 'x0'), y = fr(v.y, 'y0');
        if (esCero(x)) throw Error(t('Elige x₀ distinto de 0: el origen ya es otro punto de la gráfica.', 'Tria x₀ diferent de 0: l’origen ja és un altre punt de la gràfica.', 'Choose x₀ other than 0: the origin is already another point of the graph.'));
        if (esCero(y)) throw Error(t('Con y₀ = 0 sale f(x) = 0, que es constante. Elige otro valor.', 'Amb y₀ = 0 surt f(x) = 0, que és constant. Tria un altre valor.', 'With y₀ = 0 we get f(x) = 0, a constant. Choose another value.'));
        var x2 = mul(x, x), a = div(mul(F(-2), y), mul(x2, x)), b = div(mul(F(3), y), x2), d2 = div(mul(F(-6), y), x2);
        var P = trim([a, b, CERO, CERO]);
        var L = [
          K('f(0)=0') + ' → ' + K('c=0'),
          K('f(' + ft(x) + ')=' + ft(y)) + ' → ' + K(pt(trim([mul(x2, x), CERO]), 'a') + '+' + pt(trim([x2, CERO]), 'b') + '=' + ft(y)),
          K('f\'(x)=3ax^2+2bx') + ', ' + t('extremo: ', 'extrem: ', 'extremum: ') + K('f\'(' + ft(x) + ')=0') + ' → ' + K(pt(trim([mul(F(3), x2), CERO]), 'a') + (sg(x) > 0 ? '+' : '') + pt(trim([mul(F(2), x), CERO]), 'b') + '=0'),
          t('Resolvemos: ', 'Resolem: ', 'Solve: ') + K('a=' + ft(a) + ',\\ b=' + ft(b) + ',\\ c=0'),
          K('f\'\'(' + ft(x) + ')=' + ft(d2)) + ' → ' + (sg(d2) < 0 ? t('máximo', 'màxim', 'maximum') : t('mínimo', 'mínim', 'minimum'))
        ];
        var f = function (z) { return evn(P, z); }, X = rangoX([0, val(x)], 1.5), Y = rangoY([val(y), 0]);
        return pasos(L) + resultado(K('f(x)=' + pt(P)), t('la función buscada', 'la funció buscada', 'the function we want')) +
          grafica({ x0: Math.min(-2, X[0] / 2), x1: Math.max(2, X[1] / 1.5), y0: Y[0], y1: Y[1], segs: [{ f: f }],
            pts: [{ x: val(x), y: val(y), color: sg(d2) < 0 ? COL.rojo : COL.verde }, { x: 0, y: 0, color: COL.texto }] });
      });
  };

  R.fprima = function (node) {
    var E = {
      cub: { tex: 'x^{3}-3x', f: function (x) { return x * x * x - 3 * x; }, d: function (x) { return 3 * x * x - 3; }, Y: [-5, 5], D: [-6, 10] },
      cua: { tex: '\\dfrac{x^{4}}{4}-x^{2}', f: function (x) { return x * x * x * x / 4 - x * x; }, d: function (x) { return x * x * x - 2 * x; }, Y: [-3, 4], D: [-8, 8] },
      exp: { tex: 'x^{2}e^{x}', f: function (x) { return x * x * Math.exp(x); }, d: function (x) { return x * (x + 2) * Math.exp(x); }, Y: [-1, 3], D: [-1, 4] },
      par: { tex: '4x-x^{2}', f: function (x) { return 4 * x - x * x; }, d: function (x) { return 4 - 2 * x; }, Y: [-8, 5], D: [-3, 11] }
    };
    shell(node, t('De la gráfica de f a la de f′', 'De la gràfica de f a la de f′', 'From the graph of f to the graph of f′'),
      t('Mueve $x$: observa la pendiente de la tangente arriba y el punto sobre $f\'$ abajo.', 'Mou $x$: observa el pendent de la tangent a dalt i el punt sobre $f\'$ a baix.', 'Move $x$: watch the slope of the tangent above and the point on $f\'$ below.'),
      [
        { id: 'fn', label: t('Función', 'Funció', 'Function'), type: 'select', value: 'cub', options: [
          { value: 'cub', label: 'x³ − 3x' }, { value: 'cua', label: 'x⁴/4 − x²' }, { value: 'exp', label: 'x²·eˣ' }, { value: 'par', label: '4x − x²' }] },
        { id: 'x', label: '$x$', type: 'range', min: -3, max: 3, step: 0.1, value: -2 }
      ],
      function (v) {
        var o = E[v.fn], x = Number(v.x), y = o.f(x), m = o.d(x);
        if (Math.abs(m) < 1e-9) m = 0;
        var estado = m > 0 ? bien(t('$f\'(x)>0$: la función <b>crece</b> y $f\'$ está por encima del eje.', '$f\'(x)>0$: la funció <b>creix</b> i $f\'$ és per sobre de l’eix.', '$f\'(x)>0$: the function is <b>rising</b> and $f\'$ is above the axis.'))
          : m < 0 ? mal(t('$f\'(x)<0$: la función <b>decrece</b> y $f\'$ está por debajo del eje.', '$f\'(x)<0$: la funció <b>decreix</b> i $f\'$ és per sota de l’eix.', '$f\'(x)<0$: the function is <b>falling</b> and $f\'$ is below the axis.'))
            : aviso(t('$f\'(x)=0$: tangente horizontal; $f\'$ corta el eje.', '$f\'(x)=0$: tangent horitzontal; $f\'$ talla l’eix.', '$f\'(x)=0$: horizontal tangent; $f\'$ crosses the axis.'));
        var W = ancho(), H = Math.max(190, Math.min(240, Math.round(W * 0.42)));
        return nota(K('f(x)=' + o.tex + ',\\quad x=' + k(x, 2) + ',\\quad f\'(x)\\approx ' + k(m, 3))) + estado +
          grafica({ H: H, x0: -3.2, x1: 3.2, y0: o.Y[0], y1: o.Y[1], segs: [{ f: o.f }, { f: function (z) { return y + m * (z - x); }, a: x - 1, b: x + 1, color: COL.verde, w: 2.3 }], pts: [{ x: x, y: y }], pie: 'f' }) +
          grafica({ H: H, x0: -3.2, x1: 3.2, y0: o.D[0], y1: o.D[1], segs: [{ f: o.d, color: COL.naranja }], pts: [{ x: x, y: m, color: COL.naranja }], pie: 'f′' });
      });
  };

  /* ==================================================================
     APARTADO 6.8 · Curvatura y esbozo de gráficas
     ================================================================== */
  R.curvatura = function (node) {
    var cs = campos(['pol', 'rac', 'pexp', 'ln'], 'pol', '1 -3 1 1', '1 0 0');
    cs.push({ type: 'presets', list: [
      { label: 'x³ − 3x² + x + 1', apply: preset({ tipo: 'pol', P: '1 -3 1 1' }) },
      { label: 'ln(x² + 1)', apply: preset({ tipo: 'ln', P: '1 0 1' }) },
      { label: '(x − 1)/(3x²)', apply: preset({ tipo: 'rac', P: '1 -1', Q: '3 0 0' }) },
      { label: 'x⁴', apply: preset({ tipo: 'pol', P: '1 0 0 0 0' }) }] });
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
      var claves = cortes.map(function (c) { return c.v; }).concat(extremos(fam).cr.map(function (c) { return c.v; }));
      var valores = infl.map(function (x) { return x.y.v; }).concat(extremos(fam).ext.map(function (x) { return x.y.v; }));
      return h + graficaFam(fam, claves, valores, infl.map(function (x) { return { x: x.c.v, y: x.y.v, color: COL.naranja }; }),
        { pie: t('Naranja: puntos de inflexión.', 'Taronja: punts d’inflexió.', 'Orange: points of inflection.') });
    });
  };

  R.esbozo = function (node) {
    var cs = campos(['pol', 'rac', 'pexp', 'ln'], 'rac', '3 0 -1', '1 0 0 0');
    cs.push(PRESETS_FAM());
    shell(node, t('Esboza la gráfica en 5 pasos', 'Esbossa la gràfica en 5 passos', 'Sketch the graph in 5 steps'), AYUDA, cs, function (v, ctl) {
      var fam = lee(v, ctl), dom = dominioTex(fam), P = fam.P, Q = fam.Q;
      if (dom === '\\emptyset') return mal(t('La función no existe en ningún punto.', 'La funció no existeix en cap punt.', 'The function does not exist anywhere.'));
      var L = ['<b>' + t('Dominio', 'Domini', 'Domain') + ':</b> ' + K(dom) + ', ' + K('f(x)=' + fam.tex)];
      /* cortes con los ejes */
      var Nz = v.tipo === 'ln' ? psub(P, [UNO]) : P;
      var zeros = nulo(Nz) ? [] : ceros(Nz).filter(function (c) { return fam.dom(c.v); });
      var cy = fam.dom(0) ? vt(fam, { v: 0, ex: CERO }) : null;
      L.push('<b>' + t('Cortes', 'Talls', 'Intercepts') + ':</b> ' +
        (cy ? K('f(0)' + cy.igual + cy.tex) : t('no corta el eje Y', 'no talla l’eix Y', 'it does not cross the Y axis')) + '; ' +
        (nulo(Nz) ? t('la función es siempre 0', 'la funció és sempre 0', 'the function is always 0')
          : zeros.length ? 'f(x)=0: ' + K(zeros.map(xIgual).join(',\\ ')) : t('no corta el eje X', 'no talla l’eix X', 'it does not cross the X axis')));
      /* asíntotas */
      var A = [], vl = [], hl = [], oblicua = null;
      var lado = function (x) { var y = fam.f(x); return y > 0 ? '+\\infty' : '-\\infty'; };
      if (v.tipo === 'rac') {
        var p = P, q = Q;
        ceros(Q).forEach(function (c) {
          if (c.ex) while (grado(q) > 0 && esCero(ev(q, c.ex)) && esCero(ev(p, c.ex)) && !nulo(p)) { p = ruffini(p, c.ex).q; q = ruffini(q, c.ex).q; }
          var sigue = Math.abs(evn(q, c.v)) < 1e-7;
          if (!sigue) { A.push(t('agujero en ', 'forat a ', 'hole at ') + K(xIgual(c))); return; }
          if (nulo(p)) return;
          vl.push(c);
          A.push(t('vertical ', 'vertical ', 'vertical ') + K(xIgual(c)) + ' ' + t('con ', 'amb ', 'with ') + K('f(' + c.tex + '^-)=' + lado(c.v - 1e-5) + ',\\ f(' + c.tex + '^+)=' + lado(c.v + 1e-5)));
        });
        var gp = grado(p), gq = grado(q);
        if (nulo(p) || gp < gq) { hl.push({ y: 0 }); A.push(t('horizontal ', 'horitzontal ', 'horizontal ') + K('y=0')); }
        else if (gp === gq) { var r = div(p[0], q[0]); hl.push({ y: val(r) }); A.push(t('horizontal ', 'horitzontal ', 'horizontal ') + K('y=' + ft(r))); }
        else if (gp === gq + 1) {
          var m = div(p[0], q[0]), n = div(sub(p[1] || CERO, mul(m, q[1] || CERO)), q[0]);
          oblicua = { m: val(m), n: val(n) };
          A.push(t('oblicua ', 'obliqua ', 'slant ') + K(recta(m, n)));
        } else A.push(t('ni horizontal ni oblicua', 'ni horitzontal ni obliqua', 'neither horizontal nor slant'));
      } else if (v.tipo === 'pexp' && grado(Q) > 0 && !nulo(P)) {
        [1, -1].forEach(function (s) {
          var signoQ = Math.sign(val(Q[0])) * (s < 0 && grado(Q) % 2 ? -1 : 1);
          var tend = s > 0 ? 'x\\to+\\infty' : 'x\\to-\\infty';
          if (signoQ < 0) { if (!hl.length) hl.push({ y: 0 }); A.push(t('horizontal ', 'horitzontal ', 'horizontal ') + K('y=0') + t(' cuando ', ' quan ', ' as ') + K(tend)); }
          else A.push(K('f(x)\\to' + (Math.sign(val(P[0])) * (s < 0 && grado(P) % 2 ? -1 : 1) > 0 ? '+\\infty' : '-\\infty')) + t(' cuando ', ' quan ', ' as ') + K(tend));
        });
      } else if (v.tipo === 'ln') {
        fam.fuera.forEach(function (c) {
          if (evn(P, c.v - 1e-3) > 0 || evn(P, c.v + 1e-3) > 0) { vl.push(c); A.push(t('vertical ', 'vertical ', 'vertical ') + K(xIgual(c)) + ' (' + K('f\\to-\\infty') + ')'); }
        });
        if (!A.length) A.push(t('no tiene', 'no en té', 'none'));
      } else A.push(t('no tiene', 'no en té', 'none'));
      L.push('<b>' + t('Asíntotas', 'Asímptotes', 'Asymptotes') + ':</b> ' + A.join('; '));
      /* monotonía y extremos */
      var E = nulo(fam.N) ? { tr: [], ext: [], cortes: [], cr: [] } : extremos(fam);
      var ex = E.ext.filter(function (x) { return x.tipo !== 'no'; });
      var mono = E.tr.filter(function (x) { return x.s !== null; }).map(function (x) { return K(intervalo(x)) + ' ' + (x.s > 0 ? '↗' : x.s < 0 ? '↘' : '→'); }).join(', ');
      L.push('<b>' + t('Monotonía y extremos', 'Monotonia i extrems', 'Monotonicity and extrema') + ':</b> ' + (mono || t('constante', 'constant', 'constant')) +
        (ex.length ? '. ' + ex.map(function (x) { return nombreExt(x) + ' ' + K(punto(x)); }).join('; ') : t('. Sin extremos.', '. Sense extrems.', '. No extrema.')));
      L.push('<b>' + t('Dibujo', 'Dibuix', 'Drawing') + ':</b> ' + t('comprueba que la gráfica concuerda con los pasos anteriores.', 'comprova que la gràfica concorda amb els passos anteriors.', 'check that the graph agrees with the steps above.'));
      var claves = E.cortes.map(function (c) { return c.v; }).concat(zeros.map(function (c) { return c.v; }), fam.fuera.map(function (c) { return c.v; }));
      var valores = ex.map(function (x) { return x.y.v; }).concat(hl.map(function (h) { return h.y; }));
      var pts = ex.map(function (x) { return { x: x.c.v, y: x.y.v, color: x.tipo === 'max' ? COL.rojo : COL.verde }; })
        .concat(zeros.map(function (c) { return { x: c.v, y: 0, color: COL.texto }; }));
      var extra = { hlines: hl.map(function (h) { return { y: h.y, color: COL.naranja }; }) };
      if (oblicua) {
        var X = rangoX(claves, 3), ob = function (x) { return oblicua.m * x + oblicua.n; };
        valores.push(ob(X[0]), ob(X[1]));
        var tmp = { f: ob, color: COL.naranja, dash: '8 5', w: 2 };
        var Y = rangoY(valores.concat(cy && Math.abs(cy.v) < 40 ? [cy.v] : []));
        return pasos(L) + grafica({ x0: X[0], x1: X[1], y0: Y[0], y1: Y[1], segs: trozosDom(fam, X[0], X[1]).concat([tmp]), pts: pts,
          vlines: vl.map(function (c) { return { x: c.v, color: COL.gris }; }) });
      }
      return pasos(L) + graficaFam(fam, claves, valores, pts, extra);
    });
  };

  /* ==================================================================
     APARTADO 6.9 · Optimización
     ================================================================== */
  R.intervalo = function (node) {
    shell(node, t('Máximo y mínimo en un intervalo', 'Màxim i mínim en un interval', 'Maximum and minimum on an interval'),
      t('Escribe el polinomio (coeficientes de mayor a menor grado) y el intervalo $[a,b]$ que da el problema.',
        'Escriu el polinomi (coeficients de major a menor grau) i l’interval $[a,b]$ que dona el problema.',
        'Type the polynomial (highest degree first) and the interval $[a,b]$ given by the problem.'),
      [
        { id: 'P', label: t('Coeficientes de $f$', 'Coeficients de $f$', 'Coefficients of $f$'), value: '-1 10 0' },
        { id: 'a', label: '$a$', value: '0' }, { id: 'b', label: '$b$', value: '6' },
        { type: 'presets', list: [
          { label: t('Editorial', 'Editorial', 'Publisher'), apply: preset({ P: '-1 10 0', a: '0', b: '6' }) },
          { label: t('Huerto de manzanos', 'Hort de pomeres', 'Apple orchard'), apply: preset({ P: '-10 300 40000', a: '0', b: '80' }) },
          { label: t('Dos corrales', 'Dos corrals', 'Two pens'), apply: preset({ P: '-1.5 48 0', a: '0', b: '32' }) },
          { label: t('Productividad', 'Productivitat', 'Productivity'), apply: preset({ P: '0.02 -0.37 1.57 2.31', a: '0', b: '9' }) }] }
      ],
      function (v) {
        var P = poli(v.P, 'f'), a = fr(v.a, 'a'), b = fr(v.b, 'b');
        if (val(a) >= val(b)) throw Error(t('Hace falta que a sea menor que b.', 'Cal que a sigui més petit que b.', 'a must be smaller than b.'));
        if (grado(P) > 4) throw Error(t('Usa un polinomio de grado 4 como máximo.', 'Fes servir un polinomi de grau 4 com a màxim.', 'Use a polynomial of degree 4 at most.'));
        var d = deriv(P), cr = nulo(d) ? [] : ceros(d).filter(function (c) { return c.v > val(a) + 1e-9 && c.v < val(b) - 1e-9; });
        var cand = [{ v: val(a), rel: '=', tex: ft(a), ex: a, que: t('extremo', 'extrem', 'endpoint') }]
          .concat(cr.map(function (c) { return { v: c.v, rel: c.aprox ? '\\approx ' : '=', tex: c.tex, ex: c.ex, que: t('crítico', 'crític', 'critical') }; }),
            [{ v: val(b), rel: '=', tex: ft(b), ex: b, que: t('extremo', 'extrem', 'endpoint') }]);
        cand.forEach(function (c) {
          if (c.ex) { var e = ev(P, c.ex); c.y = val(e); c.yt = ft(e); }
          else { c.y = evn(P, c.v); c.yt = '\\approx ' + k(c.y, 3); }
        });
        var M = cand.reduce(function (m, c) { return c.y > m.y ? c : m; }), m = cand.reduce(function (m_, c) { return c.y < m_.y ? c : m_; });
        var L = [K('f(x)=' + pt(P) + ',\\quad x\\in[' + ft(a) + SEP + ft(b) + ']'), K('f\'(x)=' + pt(d)),
          cr.length ? t('Críticos dentro del intervalo: ', 'Crítics dins de l’interval: ', 'Critical points inside: ') + K(cr.map(xIgual).join(',\\ '))
            : t('No hay puntos críticos dentro del intervalo.', 'No hi ha punts crítics dins de l’interval.', 'There are no critical points inside the interval.'),
          t('Comparamos $f$ en los críticos y en los extremos:', 'Comparem $f$ als crítics i als extrems:', 'Compare $f$ at the critical points and endpoints:')];
        var filas = cand.map(function (c) { return { celdas: [K('x' + c.rel + c.tex), c.que, K(c.yt)], clase: c === M ? 'ap-hi' : '' }; });
        var f = function (x) { return evn(P, x); };
        var ancho_ = val(b) - val(a), Y = muestras([f], val(a), val(b), 1e7);
        return pasos(L) + tabla(['x', t('tipo', 'tipus', 'type'), 'f(x)'], filas) +
          kvs([[t('Máximo absoluto', 'Màxim absolut', 'Absolute maximum'), K(M.yt + '\\ \\text{' + t('en', 'a', 'at') + '}\\ ' + 'x' + M.rel + M.tex)],
               [t('Mínimo absoluto', 'Mínim absolut', 'Absolute minimum'), K(m.yt + '\\ \\text{' + t('en', 'a', 'at') + '}\\ x' + m.rel + m.tex)]]) +
          grafica({ x0: val(a) - ancho_ * 0.04, x1: val(b) + ancho_ * 0.04, y0: Y[0], y1: Y[1], segs: [{ f: f, a: val(a), b: val(b) }],
            pts: cand.map(function (c) { return { x: c.v, y: c.y, color: c === M ? COL.rojo : c === m ? COL.verde : COL.gris }; }),
            pie: t('Rojo: máximo absoluto. Verde: mínimo absoluto.', 'Vermell: màxim absolut. Verd: mínim absolut.', 'Red: absolute maximum. Green: absolute minimum.') });
      });
  };

  R.barco = function (node) {
    shell(node, t('Mínimo de x²/p + q/x', 'Mínim de x²/p + q/x', 'Minimum of x²/p + q/x'),
      t('Muchos problemas acaban en $f(x)=\\dfrac{x^2}{p}+\\dfrac{q}{x}$ con $x>0$: el consumo de un barco ($p=60$, $q=450$) o el producto 125 ($p=1$, $q=250$).',
        'Molts problemes acaben en $f(x)=\\dfrac{x^2}{p}+\\dfrac{q}{x}$ amb $x>0$: el consum d’un vaixell ($p=60$, $q=450$) o el producte 125 ($p=1$, $q=250$).',
        'Many problems end up with $f(x)=\\dfrac{x^2}{p}+\\dfrac{q}{x}$, $x>0$: a boat’s fuel use ($p=60$, $q=450$) or the product 125 problem ($p=1$, $q=250$).'),
      [
        { id: 'p', label: '$p$', value: '60' }, { id: 'q', label: '$q$', value: '450' },
        { type: 'presets', list: [
          { label: t('Barco', 'Vaixell', 'Boat'), apply: preset({ p: '60', q: '450' }) },
          { label: t('Producto 125', 'Producte 125', 'Product 125'), apply: preset({ p: '1', q: '250' }) }] }
      ],
      function (v) {
        var p = num(v.p, 'p'), q = num(v.q, 'q');
        if (!(p > 0 && q > 0)) throw Error(t('p y q deben ser positivos.', 'p i q han de ser positius.', 'p and q must be positive.'));
        var c = p * q / 2, x = Math.cbrt(c), r = Math.round(x);
        var exacto = Math.abs(r * r * r - c) < 1e-9;
        if (exacto) x = r;
        var y = x * x / p + q / x;
        var pt_ = p === 1 ? 'x^2' : '\\dfrac{x^2}{' + k(p) + '}';
        var d1 = (p === 1 ? '2x' : p === 2 ? 'x' : '\\dfrac{2x}{' + k(p) + '}') + '-\\dfrac{' + k(q) + '}{x^2}';
        var L = [K('f(x)=' + pt_ + '+\\dfrac{' + k(q) + '}{x},\\quad x>0'), K('f\'(x)=' + d1),
          K('f\'(x)=0\\Rightarrow x^3=\\dfrac{pq}{2}=' + k(c, 3)) + ' → ' + K('x=\\sqrt[3]{' + k(c, 3) + '}' + (exacto ? '=' : '\\approx ') + k(x, 2)),
          K('f\'\'(x)=' + (p === 1 ? '2' : '\\dfrac{2}{' + k(p) + '}') + '+\\dfrac{' + k(2 * q) + '}{x^3}>0') + ': ' + t('es un mínimo.', 'és un mínim.', 'it is a minimum.'),
          t('Valor mínimo: ', 'Valor mínim: ', 'Minimum value: ') + K('f(' + k(x, 2) + ')' + (Math.abs(y * 100 - Math.round(y * 100)) < 1e-7 && Math.abs(x * 100 - Math.round(x * 100)) < 1e-7 ? '=' : '\\approx ') + k(y, 2))];
        var f = function (z) { return z * z / p + q / z; };
        return pasos(L) + resultado(K('x' + (exacto ? '=' : '\\approx ') + k(x, 2)), t('el punto que hace mínima la función', 'el punt que fa mínima la funció', 'the point that minimizes the function')) +
          grafica({ x0: 0, x1: x * 2.5, y0: 0, y1: y * 2.5, segs: [{ f: f, a: 0, b: x * 2.5 }], pts: [{ x: x, y: y, color: COL.verde }] });
      });
  };

  R.lata = function (node) {
    shell(node, t('Diseña la lata', 'Dissenya la llauna', 'Design the can'),
      t('Elige la capacidad y mueve el radio $r$. La altura se calcula sola para que el volumen no cambie.',
        'Tria la capacitat i mou el radi $r$. L’altura es calcula sola perquè el volum no canviï.',
        'Choose the capacity and move the radius $r$. The height adjusts so that the volume stays the same.'),
      [
        { id: 'V', label: t('Capacidad (cm³)', 'Capacitat (cm³)', 'Capacity (cm³)'), type: 'select', value: '333', options: [{ value: '333', label: '333' }, { value: '500', label: '500' }, { value: '1000', label: '1000' }] },
        { id: 'r', label: t('Radio $r$ (cm)', 'Radi $r$ (cm)', 'Radius $r$ (cm)'), type: 'range', min: 2, max: 8, step: 0.001, value: 2.5 },
        { type: 'presets', list: [
          { label: t('La óptima', 'L’òptima', 'Optimal'), apply: function (ctl) { ctl.r.value = Math.cbrt(Number(ctl.V.value) / (2 * Math.PI)).toFixed(3); } },
          { label: t('Lata comercial (r = 3,25)', 'Llauna comercial (r = 3,25)', 'Commercial can (r = 3.25)'), apply: preset({ r: '3.25' }) }] }
      ],
      function (v) {
        var V = Number(v.V), r = Number(v.r), h = V / (Math.PI * r * r);
        var A = function (x) { return 2 * Math.PI * x * x + 2 * V / x; };
        var ro = Math.cbrt(V / (2 * Math.PI)), Ao = A(ro), a = A(r), extra = (a / Ao - 1) * 100;
        var h_ = kvs([[K('r'), nu(r, 2) + ' cm'], [K('h'), nu(h, 2) + ' cm'], [t('Aluminio', 'Alumini', 'Aluminum'), nu(a, 1) + ' cm²']]);
        h_ += Math.abs(r - ro) < 0.006 ? bien(t('<b>Es la mejor lata:</b> la altura es igual al diámetro ($h=2r$).', '<b>És la millor llauna:</b> l’altura és igual al diàmetre ($h=2r$).', '<b>This is the best can:</b> the height equals the diameter ($h=2r$).'))
          : aviso(t('Gasta un ', 'Gasta un ', 'It uses ') + nu(extra, 1) + t(' % más de aluminio que la óptima.', ' % més d’alumini que l’òptima.', '% more aluminum than the optimal one.'));
        var X = [1.5, 8.2];
        return h_ + grafica({ x0: X[0], x1: X[1], y0: 0, y1: Math.max(a, Ao * 2) * 1.05, segs: [{ f: A, a: 2, b: 8 }],
          pts: [{ x: ro, y: Ao, color: COL.verde }, { x: r, y: a, color: COL.naranja }],
          pie: t('Horizontal: radio. Vertical: aluminio (cm²). Verde: óptima. Naranja: la tuya.', 'Horitzontal: radi. Vertical: alumini (cm²). Verd: òptima. Taronja: la teva.', 'Horizontal: radius. Vertical: aluminum (cm²). Green: optimal. Orange: yours.') });
      });
  };

  R.corral = function (node) {
    shell(node, t('Vallar corrales de área máxima', 'Tancar corrals d’àrea màxima', 'Fencing pens of maximum area'),
      t('Los corrales se separan con vallas paralelas al lado $x$. Si hay pared, ocupa un lado $y$ y no gasta valla.',
        'Els corrals se separen amb tanques paral·leles al costat $x$. Si hi ha paret, ocupa un costat $y$ i no gasta tanca.',
        'The pens are separated by fences parallel to side $x$. A wall, if any, replaces one side $y$ and uses no fencing.'),
      [
        { id: 'L', label: t('Metros de valla', 'Metres de tanca', 'Meters of fencing'), value: '96' },
        { id: 'n', label: t('Número de corrales', 'Nombre de corrals', 'Number of pens'), value: '2' },
        { id: 'w', label: t('¿Hay pared?', 'Hi ha paret?', 'Is there a wall?'), type: 'select', value: 'no', options: [{ value: 'no', label: t('No', 'No', 'No') }, { value: 'si', label: t('Sí, en un lado', 'Sí, en un costat', 'Yes, on one side') }] },
        { id: 'p', label: t('Prueba tu lado $x$ (% del máximo)', 'Prova el teu costat $x$ (% del màxim)', 'Try your side $x$ (% of the maximum)'), type: 'range', min: 2, max: 98, step: 1, value: 25 },
        { type: 'presets', list: [
          { label: t('Dos corrales, 96 m', 'Dos corrals, 96 m', 'Two pens, 96 m'), apply: preset({ L: '96', n: '2', w: 'no' }) },
          { label: t('Ovejas junto a una pared, 1000 m', 'Ovelles al costat d’una paret, 1000 m', 'Sheep against a wall, 1000 m'), apply: preset({ L: '1000', n: '1', w: 'si' }) }] }
      ],
      function (v) {
        var L = num(v.L, 'L'), n = entero(v.n, 1, 10, 'n'), w = v.w === 'si';
        if (!(L > 0)) throw Error(t('Los metros de valla deben ser positivos.', 'Els metres de tanca han de ser positius.', 'The fencing length must be positive.'));
        var ny = w ? 1 : 2, xm = L / (n + 1), xo = xm / 2, yo = (L - (n + 1) * xo) / ny;
        var A = function (x) { return x * (L - (n + 1) * x) / ny; };
        var x = xm * Number(v.p) / 100, y = (L - (n + 1) * x) / ny;
        var lig = (n + 1) + 'x+' + (ny === 1 ? '' : ny) + 'y=' + k(L, 2);
        var Ax = ny === 1 ? k(L, 2) + 'x-' + (n + 1) + 'x^2' : k(L / 2, 2) + 'x-' + k((n + 1) / 2, 2) + 'x^2';
        var dAx = ny === 1 ? k(L, 2) + '-' + 2 * (n + 1) + 'x' : k(L / 2, 2) + '-' + (n + 1) + 'x';
        var pasosL = [t('Ligadura: ', 'Lligadura: ', 'Constraint: ') + K(lig), K('A(x)=x\\cdot y=' + Ax + ',\\quad 0<x<' + k(xm, 2)),
          K('A\'(x)=' + dAx + '=0\\Rightarrow x=' + k(xo, 2)), K('A\'\'(x)=' + k(ny === 1 ? -2 * (n + 1) : -(n + 1), 2) + '<0') + ': ' + t('máximo.', 'màxim.', 'maximum.')];
        return pasos(pasosL) +
          resultado(K(k(xo, 2) + '\\times ' + k(yo, 2) + '\\ \\text{m}'), t('área máxima: ', 'àrea màxima: ', 'maximum area: ') + nu(A(xo), 2) + ' m²') +
          nota(t('Tu prueba: ', 'La teva prova: ', 'Your try: ') + K('x=' + k(x, 2) + ',\\ y=' + k(y, 2)) + ' → ' + nu(A(x), 2) + ' m².') +
          grafica({ x0: 0, x1: xm, y0: 0, y1: A(xo) * 1.15, segs: [{ f: A, a: 0, b: xm }],
            pts: [{ x: xo, y: A(xo), color: COL.verde }, { x: x, y: A(x), color: COL.naranja }], pie: t('Área según el lado x.', 'Àrea segons el costat x.', 'Area as a function of side x.') });
      });
  };

  /* ==================================================================
     APARTADO 6.10 · Problemas PAU y entrenador
     ================================================================== */
  R.transporte = function (node) {
    shell(node, t('La empresa de transporte', 'L’empresa de transport', 'The transport company'),
      t('El beneficio es $B(x)=ax^2+bx+c$, con $x$ el precio del viaje. Cambia los datos y mira cómo se calculan $a$, $b$ y $c$.',
        'El benefici és $B(x)=ax^2+bx+c$, amb $x$ el preu del viatge. Canvia les dades i mira com es calculen $a$, $b$ i $c$.',
        'The profit is $B(x)=ax^2+bx+c$, where $x$ is the fare. Change the data and watch how $a$, $b$ and $c$ are found.'),
      [
        { id: 'x1', label: t('Precio actual (€)', 'Preu actual (€)', 'Current fare (€)'), value: '40' },
        { id: 'b1', label: t('Beneficio actual (€)', 'Benefici actual (€)', 'Current profit (€)'), value: '19000' },
        { id: 'p', label: t('Subida que da el máximo (%)', 'Pujada que dona el màxim (%)', 'Increase giving the maximum (%)'), value: '25' },
        { id: 'b2', label: t('Beneficio máximo (€)', 'Benefici màxim (€)', 'Maximum profit (€)'), value: '20000' },
        { type: 'presets', list: [{ label: t('Datos del ejemplo', 'Dades de l’exemple', 'Example data'), apply: preset({ x1: '40', b1: '19000', p: '25', b2: '20000' }) }] }
      ],
      function (v) {
        var x1 = fr(v.x1, 'x'), b1 = fr(v.b1, 'B'), p = fr(v.p, '%'), b2 = fr(v.b2, 'B');
        if (sg(x1) <= 0 || sg(p) === 0 || val(p) <= -100) throw Error(t('El precio debe ser positivo y la subida distinta de 0 (y mayor que −100 %).', 'El preu ha de ser positiu i la pujada diferent de 0 (i més gran que −100 %).', 'The fare must be positive and the increase non-zero (and above −100%).'));
        if (val(b1) >= val(b2)) throw Error(t('El beneficio máximo debe ser mayor que el actual.', 'El benefici màxim ha de ser més gran que l’actual.', 'The maximum profit must exceed the current one.'));
        var x2 = mul(x1, add(UNO, div(p, F(100)))), d = sub(x1, x2), a = div(sub(b1, b2), mul(d, d)), b = mul(F(-2), mul(a, x2)), c = add(mul(a, mul(x2, x2)), b2);
        var B = [a, b, c];
        var L = [t('Precio que da el máximo: ', 'Preu que dona el màxim: ', 'Fare giving the maximum: ') + K(ft(x1) + '\\cdot' + ft(add(UNO, div(p, F(100)))) + '=' + ft(x2)),
          K('B(' + ft(x1) + ')=' + ft(b1) + ',\\quad B(' + ft(x2) + ')=' + ft(b2) + ',\\quad B\'(' + ft(x2) + ')=0'),
          K('B\'(x)=2ax+b') + ' → ' + K('b=-2a\\cdot ' + ft(x2)),
          t('Resolvemos: ', 'Resolem: ', 'Solve: ') + K('a=' + ft(a) + ',\\ b=' + ft(b) + ',\\ c=' + ft(c)),
          K('B\'\'(x)=' + ft(mul(F(2), a)) + '<0') + ': ' + t('es un máximo.', 'és un màxim.', 'it is a maximum.')];
        var f = function (x) { return evn(B, x); };
        var X0 = Math.max(0, val(x2) - 2 * Math.abs(val(d))), X1 = val(x2) + 2 * Math.abs(val(d)), Y = muestras([f], X0, X1, 1e9);
        return pasos(L) + resultado(K('B(x)=' + pt(B)), t('beneficio según el precio', 'benefici segons el preu', 'profit as a function of the fare')) +
          grafica({ x0: X0, x1: X1, y0: Y[0], y1: Y[1], segs: [{ f: f, a: X0, b: X1 }], pts: [{ x: val(x1), y: val(b1), color: COL.naranja }, { x: val(x2), y: val(b2), color: COL.verde }],
            pie: t('Naranja: precio actual. Verde: máximo.', 'Taronja: preu actual. Verd: màxim.', 'Orange: current fare. Green: maximum.') });
      });
  };

  function al(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function alNo0(a, b) { var x; do { x = al(a, b); } while (x === 0); return x; }
  function lin(a, b) { return pt([F(a), F(b)]); }
  var GENERADORES = [
    function () {
      var a = alNo0(-3, 3), b = al(-5, 5), c = al(-9, 9), x = al(-3, 3), P = [F(a), F(b), F(c), F(al(-9, 9))];
      return { q: K('f(x)=' + pt(trim(P))) + '. ' + t('Calcula ', 'Calcula ', 'Find ') + K('f\'(' + x + ')') + '.', r: 3 * a * x * x + 2 * b * x + c,
        pista: K('f\'(x)=' + pt(trim([F(3 * a), F(2 * b), F(c)]))) };
    },
    function () {
      var a = alNo0(-4, 4), b = al(-5, 5), c = alNo0(-3, 3), d = al(-5, 5), x = al(-2, 2);
      var u = [F(a), F(b)], v = [F(c), F(0), F(d)];
      return { q: K('f(x)=(' + pt(u) + ')(' + pt(v) + ')') + '. ' + t('Calcula ', 'Calcula ', 'Find ') + K('f\'(' + x + ')') + '.',
        r: a * (c * x * x + d) + (a * x + b) * 2 * c * x, pista: K('(uv)\'=u\'v+uv\'') };
    },
    function () {
      var a = alNo0(-4, 4), b = al(-6, 6), c = al(-4, 4), x;
      if (a * c === b) b += 1;
      do { x = al(-4, 4); } while (Math.abs(x + c) !== 1 && Math.abs(x + c) !== 2);
      return { q: K('f(x)=\\dfrac{' + lin(a, b) + '}{' + lin(1, c) + '}') + '. ' + t('Calcula ', 'Calcula ', 'Find ') + K('f\'(' + x + ')') + '.',
        r: (a * c - b) / ((x + c) * (x + c)), pista: K('f\'(x)=\\dfrac{u\'v-uv\'}{v^2}=\\dfrac{' + (a * c - b) + '}{(' + lin(1, c) + ')^2}') };
    },
    function () {
      var a = alNo0(-3, 3), b = al(-4, 4), n = al(3, 5), x = al(-2, 2);
      if (Math.abs(a * x + b) > 3) b = -a * x + al(-2, 2);
      return { q: K('f(x)=(' + lin(a, b) + ')^{' + n + '}') + '. ' + t('Calcula ', 'Calcula ', 'Find ') + K('f\'(' + x + ')') + '.',
        r: n * a * Math.pow(a * x + b, n - 1), pista: t('Regla de la cadena: ', 'Regla de la cadena: ', 'Chain rule: ') + K('n\\,g^{n-1}g\'') };
    },
    function () {
      var a = alNo0(-6, 6), c = alNo0(-5, 5), ln_ = Math.random() < 0.5;
      if (ln_) {
        var b = al(1, 5);
        return { q: K('f(x)=\\ln(' + lin(a, b) + ')') + '. ' + t('Calcula ', 'Calcula ', 'Find ') + K('f\'(0)') + '.', r: a / b, pista: K('(\\ln g)\'=\\dfrac{g\'}{g}') };
      }
      return { q: K('f(x)=' + c + '\\,e^{' + pt([F(a), F(0)]) + '}') + '. ' + t('Calcula ', 'Calcula ', 'Find ') + K('f\'(0)') + '.', r: a * c, pista: K('(e^{g})\'=e^{g}g\'') };
    },
    function () {
      var x = al(-3, 3), b = al(-5, 5), c = al(-6, 6);
      var y = x * x + b * x + c, m = 2 * x + b;
      return { q: K('f(x)=' + pt([F(1), F(b), F(c)])) + '. ' + t('La recta tangente en ', 'La recta tangent a ', 'The tangent line at ') + K('x=' + x) + t(' es $y=mx+n$. Calcula $n$.', ' és $y=mx+n$. Calcula $n$.', ' is $y=mx+n$. Find $n$.'),
        r: y - m * x, pista: K('n=f(x_0)-f\'(x_0)\\,x_0') };
    },
    function () {
      var c = alNo0(-3, 3), a = al(1, 3), m = al(-6, 6);
      return { q: t('Halla $m$ para que sea derivable: ', 'Troba $m$ perquè sigui derivable: ', 'Find $m$ so that it is differentiable: ') +
        K('f(x)=\\begin{cases}' + (a === 1 ? '' : a) + 'x^2 & x<' + c + '\\\\ mx+n & x\\ge ' + c + '\\end{cases}'), r: 2 * a * c,
        pista: t('Iguala las derivadas laterales.', 'Iguala les derivades laterals.', 'Make the one-sided derivatives equal.') };
    },
    function () {
      var p = al(-4, 2), q = p + 2 * al(1, 3), s = Math.random() < 0.5;
      /* f'(x) = 6(x−p)(x−q) → f = 2x³ − 3(p+q)x² + 6pq·x */
      var P = [F(2), F(-3 * (p + q)), F(6 * p * q), F(0)];
      return { q: K('f(x)=' + pt(trim(P))) + '. ' + (s ? t('¿En qué $x$ tiene el máximo relativo?', 'En quina $x$ té el màxim relatiu?', 'At which $x$ is the local maximum?')
        : t('¿En qué $x$ tiene el mínimo relativo?', 'En quina $x$ té el mínim relatiu?', 'At which $x$ is the local minimum?')),
        r: s ? p : q, pista: K('f\'(x)=' + pt([F(6), F(-6 * (p + q)), F(6 * p * q)])) };
    },
    function () {
      var m = al(2, 12), h = m * 2;
      return { q: t('La suma de dos números es ', 'La suma de dos nombres és ', 'The sum of two numbers is ') + h + t('. ¿Cuál debe ser el primero para que el producto sea máximo?', '. Quin ha de ser el primer perquè el producte sigui màxim?', '. What must the first one be for their product to be maximum?'),
        r: m, pista: K('P(x)=x(' + h + '-x)') };
    }
  ];
  R.entrenador = function (node) {
    var api = shell(node, t('Entrenador de derivadas y aplicaciones', 'Entrenador de derivades i aplicacions', 'Derivatives and applications trainer'),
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
  };
})();
