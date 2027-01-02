/* =====================================================================
   pol-applets-a.js · Tema 2 «Polinomios y fracciones algebraicas»
   1.º Bachillerato · Matemáticas Aplicadas a las CCSS
   Ruta: 1-BatxMatesCCSS/polinomios/assets/pol-applets-a.js

   MÓDULO A · apartados 2.1 a 2.3
     2.1 Términos, grado y valor numérico
         anatomiaPol · valorHorner · graficaValor · igualdadPol · modeloPol
     2.2 Suma, resta y multiplicación
         sumaRestaPol · productoCruzado · notablesPol · cuadradoGeom ·
         trianguloPascal
     2.3 División de polinomios
         divisionLargaPaso · divisionMonomio · pruebaDivision

   Depende del núcleo window.POL (assets/pol-applets.js). Sin librerías
   externas, sin OJS, sin CDN: solo JS de navegador.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.POL;
  if (!S) { console.error('[polinomis] falta pol-applets.js'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, P = S.parsePol, T = S.pTex, TP = S.pTexPar;
  var F = S.Frac, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Monomio suelto en LaTeX, con su propio signo: coef · x^grado */
  function monoTex(c, g, v) {
    v = v || 'x';
    if (c.n === 0n) return '0';
    var neg = c.n < 0n;
    var abs = neg ? c.opuesto() : c;
    var uno = (abs.n === 1n && abs.d === 1n);
    var cuerpo = (g > 0 && uno) ? '' : abs.tex(true);
    var pot = g === 0 ? '' : (g === 1 ? v : v + '^{' + g + '}');
    return (neg ? '-' : '') + cuerpo + pot;
  }

  /* Lista de términos no nulos, de mayor a menor grado */
  function terminos(p) {
    var L = [];
    for (var i = p.length - 1; i >= 0; i--) if (p[i].n !== 0n) L.push({ g: i, c: p[i] });
    return L;
  }

  /* Coeficiente de grado g (Frac), tanto si el hueco existe como si no */
  function coef(p, g) { return (g < p.length && p[g]) ? p[g] : new F(0); }

  /* Nombre según el número de términos */
  function nombrePorTerminos(n) {
    if (n === 0) return 'polinomi nul';
    if (n === 1) return 'monomi';
    if (n === 2) return 'binomi';
    if (n === 3) return 'trinomi';
    if (n === 4) return 'quadrinomi';
    return 'polinomi de ' + n + ' termes';
  }

  /* Número combinatorio (n sobre k) con enteros pequeños */
  function comb(n, k) {
    var r = 1;
    for (var i = 1; i <= k; i++) r = r * (n - k + i) / i;
    return Math.round(r);
  }

  /* Potencia entera de una letra en LaTeX: a^3, a, «» */
  function letraPot(l, e) {
    if (e === 0) return '';
    if (e === 1) return l;
    return l + '^{' + e + '}';
  }

  /* Límites verticales razonables para dibujar un polinomio */
  function rangoY(p, xmin, xmax, extra) {
    var lo = Infinity, hi = -Infinity, i, y;
    for (i = 0; i <= 240; i++) {
      y = S.pEvalNum(p, xmin + (xmax - xmin) * i / 240);
      if (!Number.isFinite(y)) continue;
      if (y < lo) lo = y;
      if (y > hi) hi = y;
    }
    if (!Number.isFinite(lo) || !Number.isFinite(hi)) { lo = -1; hi = 1; }
    if (lo > 0) lo = 0;
    if (hi < 0) hi = 0;
    if (extra !== undefined && Number.isFinite(extra)) {
      lo = Math.min(lo, extra);
      hi = Math.max(hi, extra);
    }
    /* recorte para que la curva no aplaste la escala */
    var tope = 120;
    lo = Math.max(lo, -tope); hi = Math.min(hi, tope);
    var pad = Math.max(1, (hi - lo) * 0.14);
    lo = Math.floor(lo - pad); hi = Math.ceil(hi + pad);
    if (hi - lo < 4) { lo -= 2; hi += 2; }
    return { lo: lo, hi: hi };
  }

  /* ==================================================================
     2.1 · TÉRMINOS, GRADO Y VALOR NUMÉRICO
     ================================================================== */

  /* ---------------- 1 · anatomiaPol ------------------------------- */
  R.anatomiaPol = function (node) {
    S.shell(node, 'Anatomia d\'un polinomi',
      'Escriu el polinomi amb <code>^</code> per als exponents i sense espais: <code>1-7x^3+4x+8x^4+6x^5</code>. ' +
      'També admet productes com <code>2x(x-1)^2</code>, coeficients fraccionaris (<code>x/2+3</code>) i decimals amb coma (<code>0,5x^2</code>). ' +
      'L\'applet ordena el polinomi, redueix els termes semblants i analitza cada peça.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '1-7x^3+4x+8x^4+6x^5', ancho: '26rem' },
      { id: 'tab', type: 'check', label: 'Mostra la taula de coeficients', value: true },
      {
        type: 'presets', list: [
          { label: '1−7x³+4x+8x⁴+6x⁵', title: 'Sense ordenar i amb un buit en x²', apply: function (c) { c.p.value = '1-7x^3+4x+8x^4+6x^5'; } },
          { label: '7x³−4x²+1+8x−5x⁴', title: 'El mateix polinomi, desordenat', apply: function (c) { c.p.value = '7x^3-4x^2+1+8x-5x^4'; } },
          { label: '4x⁶−2x⁴−3x²−2x+1', title: 'Ordenat però incomplet', apply: function (c) { c.p.value = '4x^6-2x^4-3x^2-2x+1'; } },
          { label: 'x³−4x²+5x−2', title: 'Mònic i complet', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; } },
          { label: '7x³−6x³+4x²', title: 'Cal reduir termes semblants', apply: function (c) { c.p.value = '4x^5-2x^4+7x^3-6x^3+4x^2'; } },
          { label: '−5', title: 'Polinomi constant', apply: function (c) { c.p.value = '-5'; } },
          { label: 'x−x', title: 'Polinomi nul', apply: function (c) { c.p.value = 'x-x'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'el polinomi P(x)');
        var nulo = S.pEsCero(p);
        var g = S.pGrado(p);
        var L = terminos(p);
        var h = S.expr('Escrit ordenat i reduït', T(p) + (nulo ? '\\quad\\text{(polinomi nul)}' : ''));

        h += S.terminosHTML(p);

        var completo = true;
        if (!nulo) for (var i = 0; i <= g; i++) if (coef(p, i).n === 0n) completo = false;
        var monico = !nulo && S.pLider(p).n === 1n && S.pLider(p).d === 1n;

        h += S.kvs([
          'Grau: <b>' + S.pGradoTxt(p) + '</b>',
          'Coeficient principal: <b>' + (nulo ? '—' : K(S.pLider(p).tex(true))) + '</b>',
          'Terme independent: <b>' + K(S.pIndep(p).tex(true)) + '</b>',
          'Termes no nuls: <b>' + L.length + '</b> (' + nombrePorTerminos(L.length) + ')',
          'Mònic: ' + S.badge(monico ? 'sí' : 'no', monico ? 'si' : 'no'),
          'Complet: ' + S.badge(nulo ? 'no procedeix' : (completo ? 'sí' : 'no'), completo && !nulo ? 'si' : 'info')
        ]);

        if (v.tab && !nulo) {
          var cab = ['Coeficient'], fila1 = ['Valor'], fila2 = ['Terme'];
          for (var k = g; k >= 0; k--) {
            cab.push(K('a_{' + k + '}'));
            fila1.push(K(coef(p, k).tex(true)));
            fila2.push(coef(p, k).n === 0n ? '<span class="ap-cif-mudo">no apareix</span>' : K(monoTex(coef(p, k), k)));
          }
          h += S.tabla(cab, [fila1, fila2]);
          h += '<div class="mx-info">El subíndex del coeficient coincideix sempre amb l\'exponent de la $x$ a què acompanya: ' +
            '$a_k$ va amb $x^k$. Quan un coeficient val $0$ el terme no s\'escriu, però el buit existeix.</div>';
        }

        h += S.paso(1, 'Es <b>redueixen</b> els termes semblants (els del mateix grau) traient factor comú la potència: ' +
          '$7x^3 - 6x^3 = (7-6)x^3 = x^3$.');
        h += S.paso(2, 'S\'<b>ordenen</b> les potències de més gran a més petit. La propietat commutativa de la suma garanteix que el polinomi no canvia, ' +
          'però així es llegeix d\'un cop d\'ull el grau i el coeficient principal.', 'ap-paso-clave');
        h += S.paso(3, nulo
          ? 'Tots els coeficients són $0$: és el <b>polinomi nul</b> $0(x)$, l\'únic al qual no se li assigna grau.'
          : (g === 0
            ? 'Només queda el terme independent, així que el grau és $0$: els polinomis de grau zero són els nombres reals diferents de zero.'
            : 'L\'exponent més gran amb coeficient no nul és $' + g + '$, així que $\\text{grau}(P) = ' + g +
            '$ i el coeficient principal és $' + S.pLider(p).tex(true) + '$, que mai no pot ser zero.'), 'ap-paso-clave');
        return h;
      });
  };

  /* ---------------- 2 · valorHorner ------------------------------- */
  R.valorHorner = function (node) {
    S.shell(node, 'Valor numèric: substitució directa i Horner',
      'Escriu el polinomi amb <code>^</code> (p. ex. <code>3x^4-5x^2+2x-7</code>) i el valor de la indeterminada com a enter o fracció: ' +
      '<code>2</code>, <code>-3</code>, <code>1/2</code>. L\'applet calcula $P(a)$ pels dos camins i compara el nombre d\'operacions.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '3x^4-5x^2+2x-7', ancho: '24rem' },
      { id: 'a', type: 'text', label: 'Valor de x', value: '2', ancho: '9rem' },
      { id: 'dir', type: 'check', label: 'Mostra la substitució directa', value: true },
      {
        type: 'presets', list: [
          { label: '3x⁴−5x²+2x−7 en x=2', apply: function (c) { c.p.value = '3x^4-5x^2+2x-7'; c.a.value = '2'; } },
          { label: 'x³−4x²+5x−2 en x=1', title: 'El resultat és 0: x=1 és arrel', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = '1'; } },
          { label: '4y³−3y+7 en −1', apply: function (c) { c.p.value = '4x^3-3x+7'; c.a.value = '-1'; } },
          { label: '4x²−1 en x=1/2', title: 'Valor fraccionari, càlcul exacte', apply: function (c) { c.p.value = '4x^2-1'; c.a.value = '1/2'; } },
          { label: '3x⁴+x²/5−2 a x=5', apply: function (c) { c.p.value = '3x^4+x^2/5-2'; c.a.value = '5'; } },
          { label: 'x⁶−1 en x=−2', apply: function (c) { c.p.value = 'x^6-1'; c.a.value = '-2'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'el polinomi P(x)');
        var a = S.fraccionTxt(v.a, 'El valor de x');
        var g = Math.max(0, S.pGrado(p) === -Infinity ? 0 : S.pGrado(p));
        var E = S.pEval(p, a);
        var at = a.tex(true);

        var h = S.resultado(K(E.valor.tex(true)), 'valor numèric $P(' + at + ')$');

        /* sustitución directa */
        if (v.dir) {
          var trozos = [], sum = new F(0), pot = new F(1), potencias = [];
          for (var i = 0; i <= g; i++) {
            potencias.push(pot);
            pot = pot.por(a);
          }
          for (var k = g; k >= 0; k--) {
            var c = coef(p, k);
            if (c.n === 0n) continue;
            var val = c.por(potencias[k]);
            sum = sum.mas(val);
            trozos.push({ k: k, c: c, pot: potencias[k], val: val });
          }
          var izq = trozos.map(function (t) {
            return t.c.tex(true) + (t.k === 0 ? '' : ' \\cdot \\left(' + at + '\\right)^{' + t.k + '}');
          }).join(' + ') || '0';
          var der = trozos.map(function (t) { return t.val.tex(true); }).join(' + ') || '0';
          h += S.expr('Substitució directa', 'P\\left(' + at + '\\right) = ' + izq + ' = ' + der + ' = ' + sum.tex(true));
        }

        /* Horner */
        var cab = ['Coeficients'], filaC = ['de $P$'], filaH = ['acumulat'];
        for (var j = g; j >= 0; j--) { cab.push(K('a_{' + j + '}')); filaC.push(K(coef(p, j).tex(true))); }
        E.pasos.forEach(function (x) { filaH.push(K(x.tex(true))); });
        h += S.tabla(cab, [filaC, filaH]);

        var lista = E.pasos, det = '';
        for (var m = 1; m < lista.length; m++) {
          var ck = coef(p, g - m), neg = ck.n < 0n;
          det += (m > 1 ? '<br>' : '') + '$' + lista[m - 1].tex(true) + ' \\cdot ' + (a.n < 0n ? '\\left(' + at + '\\right)' : at) +
            (neg ? ' - ' + ck.opuesto().tex(true) : ' + ' + ck.tex(true)) + ' = ' + lista[m].tex(true) + '$';
        }
        h += S.paso(1, 'L\'acumulat comença amb el coeficient principal $' + coef(p, g).tex(true) +
          '$ i a cada casella es <b>multiplica per $' + at + '$ i se suma el coeficient següent</b>:' +
          (det ? '<br>' + det : ''), 'ap-paso-clave');
        h += S.paso(2, 'L\'últim acumulat és el valor numèric: $P(' + at + ') = ' + E.valor.tex(true) + '$.');
        h += S.paso(3, 'Per què funciona: n\'hi ha prou de treure factor comú $x$ repetidament,' +
          KD('P(x) = \\Bigl(\\cdots\\bigl((a_n x + a_{n-1})x + a_{n-2}\\bigr)x + \\cdots\\Bigr)x + a_0,') +
          'i aquesta escriptura encaixada és exactament la cadena de multiplicacions i sumes de la taula.');

        h += S.kvs([
          'Grau: <b>' + g + '</b>',
          'Substitució directa: <b>' + (2 * g - 1 > 0 ? 2 * g - 1 : g) + '</b> productes aprox. i <b>' + g + '</b> sumes',
          'Horner: <b>' + g + '</b> productes i <b>' + g + '</b> sumes',
          E.valor.n === 0n ? 'Com que $P(' + at + ') = 0$, el nombre ' + K(at) + ' és <b>arrel</b> de $P$' : 'No és arrel: el valor no és zero'
        ]);
        h += '<div class="mx-info">Els dos camins donen el mateix nombre, i així ha de ser: el valor numèric no depèn del mètode. ' +
          'L\'avantatge d\'Horner és que mai no cal calcular potències grans, així que es cometen menys errors i el càlcul és més curt.</div>';
        return h;
      });
  };

  /* ---------------- 3 · graficaValor ------------------------------ */
  R.graficaValor = function (node) {
    S.shell(node, 'El valor numèric en la gràfica',
      'Escriu el polinomi (p. ex. <code>x^3-4x^2+5x-2</code>) i mou el lliscador de $a$. ' +
      'L\'applet dibuixa la corba $y = P(x)$ i marca el punt $\\left(a, P(a)\\right)$: l\'alçada del punt <b>és</b> el valor numèric.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^3-4x^2+5x-2', ancho: '22rem' },
      { id: 'a', type: 'range', label: 'a', value: 2, min: -4, max: 4, step: 0.5 },
      { id: 'lim', type: 'number', label: 'x de −L a L', value: 4, min: 2, max: 10 },
      {
        type: 'presets', list: [
          { label: 'x³−4x²+5x−2', title: 'Té arrels en 1 i 2', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = 2; c.lim.value = 4; } },
          { label: 'x²−4', apply: function (c) { c.p.value = 'x^2-4'; c.a.value = -2; c.lim.value = 4; } },
          { label: 'x²+1', title: 'No talla l\'eix: sense arrels reals', apply: function (c) { c.p.value = 'x^2+1'; c.a.value = 0; c.lim.value = 3; } },
          { label: '−x²+6x−5', apply: function (c) { c.p.value = '-x^2+6x-5'; c.a.value = 3; c.lim.value = 6; } },
          { label: 'x⁴−5x²+4', apply: function (c) { c.p.value = 'x^4-5x^2+4'; c.a.value = 1.5; c.lim.value = 3; } },
          { label: '2x+3', title: 'Grau 1: una recta', apply: function (c) { c.p.value = '2x+3'; c.a.value = -1.5; c.lim.value = 4; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'el polinomi P(x)');
        var L = S.entero(v.lim, 2, 10, 'El límit L');
        var a = S.real(v.a, -L, L, 'El valor de a');
        var ya = S.pEvalNum(p, a);
        var Ex = S.pEval(p, new F(Math.round(a * 2), 2));
        var rg = rangoY(p, -L, L, ya);

        var fig = S.ejes({
          xmin: -L, xmax: L, ymin: rg.lo, ymax: rg.hi, W: 1000, H: 560,
          curvas: [{ f: function (x) { return S.pEvalNum(p, x); }, col: COL.azul, label: 'y = P(x)', lx: 700, ly: 70 }],
          puntos: [{ x: a, y: Math.max(rg.lo, Math.min(rg.hi, ya)), col: COL.rojo, tex: 'P(' + S.kf(a, 2) + ') = ' + S.kf(ya, 3) }],
          label: 'Gràfica de P(x) amb el valor numèric marcat',
          cap: 'Cada valor numèric és l\'alçada de la corba sobre el punt $x = a$. On la corba creua l\'eix horitzontal el valor numèric és zero: allà hi ha les arrels.'
        });

        var h = S.resultado(K(S.kf(ya, 4)), 'altura de la corba en $x = ' + S.kf(a, 2) + '$');
        h += fig;
        h += S.kvs([
          '$P(' + S.kf(a, 2) + ') = ' + Ex.valor.tex(true) + '$ (valor exacte)',
          'Signe: ' + S.badge(ya > 1e-9 ? 'positiu' : (ya < -1e-9 ? 'negatiu' : 'nul'), ya === 0 ? 'si' : 'info'),
          'Grau del polinomi: <b>' + S.pGradoTxt(p) + '</b>',
          'Terme independent $P(0) = ' + S.pIndep(p).tex(true) + '$'
        ]);
        h += '<div class="mx-info">Observa dos fets que es faran servir durant tot el tema: el terme independent és sempre $P(0)$, ' +
          'i els punts on la gràfica talla l\'eix horitzontal són exactament els valors de $x$ amb $P(x) = 0$.</div>';
        return h;
      });
  };

  /* ---------------- 4 · igualdadPol ------------------------------- */
  R.igualdadPol = function (node) {
    S.shell(node, 'Igualtat de polinomis',
      'Escriu dos polinomis (admet parèntesi i productes: <code>(x-1)(x+1)</code>) i l\'applet compara els seus coeficients un a un. ' +
      'Dos polinomis són iguals quan coincideixen <b>tots</b> els coeficients del mateix grau.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '7x^3-5x^4-4x^2+8x+1', ancho: '20rem' },
      { id: 'q', type: 'text', label: 'Polinomi Q(x)', value: '7x^3-4x^2+1+8x-5x^4', ancho: '20rem' },
      {
        type: 'presets', list: [
          { label: 'Desordenat vs ordenat', apply: function (c) { c.p.value = '7x^3-5x^4-4x^2+8x+1'; c.q.value = '7x^3-4x^2+1+8x-5x^4'; } },
          { label: 'x²−1 vs (x−1)(x+1)', apply: function (c) { c.p.value = 'x^2-1'; c.q.value = '(x-1)(x+1)'; } },
          { label: '(x+3)² vs x²+9', title: 'Error clàssic', apply: function (c) { c.p.value = '(x+3)^2'; c.q.value = 'x^2+9'; } },
          { label: '(x+3)² vs x²+6x+9', apply: function (c) { c.p.value = '(x+3)^2'; c.q.value = 'x^2+6x+9'; } },
          { label: 'x/2+3 vs 0,5x+3', apply: function (c) { c.p.value = 'x/2+3'; c.q.value = '0,5x+3'; } },
          { label: 'x³−x vs x(x−1)(x+1)', apply: function (c) { c.p.value = 'x^3-x'; c.q.value = 'x(x-1)(x+1)'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'el polinomi P(x)');
        var q = P(v.q, 'x', 'el polinomi Q(x)');
        var g = Math.max(S.pGrado(p) === -Infinity ? 0 : S.pGrado(p), S.pGrado(q) === -Infinity ? 0 : S.pGrado(q));
        var iguales = S.pIgual(p, q);

        var h = S.expr('P(x)', T(p)) + S.expr('Q(x)', T(q));
        var filas = [];
        for (var k = g; k >= 0; k--) {
          var cp = coef(p, k), cq = coef(q, k), ok = cp.cmp(cq) === 0;
          filas.push({
            clase: ok ? '' : 'ap-ko',
            celdas: [K('x^{' + k + '}'), K(cp.tex(true)), K(cq.tex(true)),
              S.badge(ok ? 'coincideixen' : 'diferents', ok ? 'si' : 'no')]
          });
        }
        h += S.tabla(['Grau', 'Coeficient de P', 'Coeficient de Q', 'Igual?'], filas);

        var vals = [];
        [-2, -1, 0, 1, 2].forEach(function (x) {
          var A = S.pEval(p, new F(x)).valor, B = S.pEval(q, new F(x)).valor;
          vals.push({ celdas: [K(String(x)), K(A.tex(true)), K(B.tex(true)), S.badge(A.cmp(B) === 0 ? 'sí' : 'no', A.cmp(B) === 0 ? 'si' : 'no')] });
        });
        h += S.tabla(['$x$', '$P(x)$', '$Q(x)$', 'Coincideix el valor?'], vals);

        h += '<div class="' + (iguales ? 'ap-card ap-card-ok' : 'ap-card ap-card-ko') + '">' +
          '<span class="ap-card-tit">' + (iguales ? 'Són el mateix polinomi' : 'No són el mateix polinomi') + '</span>' +
          (iguales
            ? 'Tots els coeficients del mateix grau coincideixen, de manera que $P(x) = Q(x)$ i prenen el mateix valor numèric per a qualsevol $x$. ' +
            'Escriure els termes en un altre ordre no canvia el polinomi.'
            : 'Hi ha almenys un grau en el qual els coeficients no coincideixen. N\'hi ha prou amb un valor de $x$ on els valors numèrics difereixin per a assegurar que $P \\neq Q$.') +
          '</div>';
        h += S.paso(1, 'La <b>igualtat de polinomis</b> es comprova coeficient a coeficient, no provant valors: ' +
          'dos polinomis diferents poden coincidir en uns quants punts.', 'ap-paso-clave');
        h += S.paso(2, 'La resta ho decideix de cop: $P(x) - Q(x) = ' + T(S.pResta(p, q)) + '$, que és el polinomi nul ' +
          (iguales ? 'sí' : 'no') + '.');
        return h;
      });
  };

  /* ---------------- 5 · modeloPol --------------------------------- */
  R.modeloPol = function (node) {
    var MODELOS = {
      coste: {
        txt: '0,5x^2+8x+120', nombre: 'Cost total de produir x unitats',
        ud: '€', min: 0, max: 40,
        expl: 'El terme independent $120$ és el <b>cost fix</b> (lloguer, assegurances): es paga encara que no es produeixi res, i coincideix amb $C(0)$. ' +
          'El terme $8x$ és el cost variable proporcional i el terme $0{,}5x^2$ recull que produir més encareix cada unitat extra.'
      },
      ingreso: {
        txt: '30x-0,1x^2', nombre: 'Ingrés en vendre x unitats',
        ud: '€', min: 0, max: 40,
        expl: 'Si el preu baixés en vendre més unitats, l\'ingrés ja no és proporcional: apareix el terme $-0{,}1x^2$. ' +
          'Com que $I(0) = 0$, el polinomi no té terme independent.'
      },
      beneficio: {
        txt: '30x-0,1x^2-(0,5x^2+8x+120)', nombre: 'Benefici = ingrés − cost',
        ud: '€', min: 0, max: 40,
        expl: 'El benefici s\'obté <b>restant polinomis</b>: $B(x) = I(x) - C(x)$. Amb poques unitats és negatiu (no es cobreixen els costos fixos), ' +
          'entre unes $7$ i $30$ unitats és positiu i, si es produeix massa, torna a ser negatiu perquè el cost creix més de pressa que l\'ingrés.'
      },
      area: {
        txt: '(x+4)(x+2)', nombre: 'Àrea d\'un rectangle de costats x+4 i x+2',
        ud: 'cm²', min: 0, max: 20,
        expl: 'Multiplicar els dos binomis dona $x^2 + 6x + 8$: el grau 2 és coherent amb el fet que una àrea sigui un producte de dues longituds.'
      },
      caja: {
        txt: 'x(20-2x)(12-2x)', nombre: 'Volum d\'una caixa sense tapa (cartó 20 × 12 amb cantonades de costat x)',
        ud: 'cm³', min: 0, max: 6,
        expl: 'En retallar quadrats de costat $x$ a les cantonades i aixecar les pestanyes, la base mesura $20-2x$ per $12-2x$ i l\'alçada $x$. ' +
          'El volum és un polinomi de grau 3, i només té sentit per a $0 < x < 6$.'
      }
    };
    S.shell(node, 'Polinomis que modelen situacions',
      'Tria un model i el nombre d\'unitats (o la mesura) i l\'applet desenvolupa el polinomi, en calcula el valor numèric i l\'interpreta. ' +
      'El valor de $x$ s\'escriu com a enter o amb coma decimal: <code>12</code>, <code>3,5</code>.',
      [{
        id: 'm', type: 'select', label: 'Model', value: 'coste', options: [
          { value: 'coste', label: 'Cost total C(x)' },
          { value: 'ingreso', label: 'Ingrés I(x)' },
          { value: 'beneficio', label: 'Benefici B(x)' },
          { value: 'area', label: 'Àrea d\'un rectangle' },
          { value: 'caja', label: 'Volum d\'una caixa' }
        ]
      },
      { id: 'x', type: 'text', label: 'Valor de x', value: '12', ancho: '9rem' },
      {
        type: 'presets', list: [
          { label: 'Cost de 12 unitats', apply: function (c) { c.m.value = 'coste'; c.x.value = '12'; } },
          { label: 'Cost fix (x=0)', apply: function (c) { c.m.value = 'coste'; c.x.value = '0'; } },
          { label: 'Ingrés de 30 unitats', apply: function (c) { c.m.value = 'ingreso'; c.x.value = '30'; } },
          { label: 'Benefici amb 5 unitats', title: 'Surt negatiu', apply: function (c) { c.m.value = 'beneficio'; c.x.value = '5'; } },
          { label: 'Benefici amb 20 unitats', apply: function (c) { c.m.value = 'beneficio'; c.x.value = '20'; } },
          { label: 'Àrea amb x=3', apply: function (c) { c.m.value = 'area'; c.x.value = '3'; } },
          { label: 'Caixa amb x=2', apply: function (c) { c.m.value = 'caja'; c.x.value = '2'; } }
        ]
      }],
      function (v) {
        var M = MODELOS[v.m] || MODELOS.coste;
        var p = P(M.txt, 'x', 'el model');
        /* admitimos decimales con coma (o punto) y también fracciones a/b */
        var bruto = String(v.x).trim().replace(/\s/g, '').replace('.', ',');
        var x;
        var md = /^([+-]?)(\d+),(\d+)$/.exec(bruto);
        if (md) {
          x = new F(Number(md[2] + md[3]), Math.pow(10, md[3].length));
          if (md[1] === '-') x = x.opuesto();
        } else {
          x = S.fraccionTxt(v.x, 'El valor de x');
        }
        if (x.val() < M.min || x.val() > M.max)
          throw Error('En aquest model el valor de x té sentit entre ' + M.min + ' i ' + M.max + '. Prova amb un altre nombre.');
        var E = S.pEval(p, x);
        var h = S.expr(M.nombre, 'P(x) = ' + T(p));
        h += S.resultado(K(E.valor.tex(true)) + ' ' + M.ud, 'valor per a $x = ' + x.tex(true) + '$');
        h += '<div class="mx-info">' + M.expl + '</div>';

        var filas = [];
        var paso = (M.max - M.min) / 5;
        for (var i = 0; i <= 5; i++) {
          var xi = new F(Math.round((M.min + i * paso) * 2), 2);
          filas.push({ celdas: [K(xi.tex(true)), K(S.pEval(p, xi).valor.tex(true))] });
        }
        h += S.tabla(['$x$', 'valor del model (' + M.ud + ')'], filas);
        h += S.kvs([
          'Grau: <b>' + S.pGradoTxt(p) + '</b>',
          'Coeficient principal: <b>' + K(S.pLider(p).tex(true)) + '</b>',
          'Terme independent: <b>' + K(S.pIndep(p).tex(true)) + '</b> (valor en $x = 0$)'
        ]);
        h += S.paso(1, 'Modelitzar consisteix a traduir l\'enunciat a un polinomi; a partir d\'aquí, respondre a «quant val per a tal quantitat?» ' +
          'és simplement calcular un <b>valor numèric</b>.', 'ap-paso-clave');
        h += S.paso(2, 'Compte amb el domini: encara que el polinomi estigui definit per a tot nombre real, el problema només admet valors amb sentit ' +
          '(no es produeixen $-3$ unitats ni es retallen cantonades de $8$ cm en un cartró de $12$ cm d\'amplada).');
        return h;
      });
  };

  /* ==================================================================
     2.2 · SUMA, RESTA Y MULTIPLICACIÓN
     ================================================================== */

  /* ---------------- 6 · sumaRestaPol ------------------------------ */
  R.sumaRestaPol = function (node) {
    S.shell(node, 'Suma i resta amb els termes alineats',
      'Escriu els dos polinomis amb <code>^</code> per als exponents: <code>2x^4-3x^3+2x^2+4x-1</code>. ' +
      'L\'applet els col·loca un sota l\'altre, alineats per graus, i suma o resta columna a columna.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '2x^4-3x^3+2x^2+4x-1', ancho: '20rem' },
      { id: 'q', type: 'text', label: 'Polinomi Q(x)', value: '7x^4-4x^3-5x+6', ancho: '20rem' },
      {
        id: 'op', type: 'select', label: 'Operació', value: 'mas', options: [
          { value: 'mas', label: 'P(x) + Q(x)' }, { value: 'menos', label: 'P(x) − Q(x)' }]
      },
      {
        type: 'presets', list: [
          { label: 'Suma clàssica', apply: function (c) { c.p.value = '2x^4-3x^3+2x^2+4x-1'; c.q.value = '7x^4-4x^3-5x+6'; c.op.value = 'mas'; } },
          { label: 'Amb buits', apply: function (c) { c.p.value = 'x^8-x^7-x^6-2x^3+5x^2-1'; c.q.value = '8x^4-6x^3-2x+1'; c.op.value = 'mas'; } },
          { label: 'Resta', apply: function (c) { c.p.value = 'x^8-x^7-x^6-2x^3+5x^2-1'; c.q.value = '8x^4-6x^3-2x+1'; c.op.value = 'menos'; } },
          { label: 'Es perd grau', title: 'Els coeficients principals són oposats', apply: function (c) { c.p.value = '3x^3+4x^2-1'; c.q.value = '-3x^3+5x-3'; c.op.value = 'mas'; } },
          { label: 'Surt el polinomi nul', apply: function (c) { c.p.value = 'x^2+3x-4'; c.q.value = 'x^2+3x-4'; c.op.value = 'menos'; } },
          { label: 'Fraccions', apply: function (c) { c.p.value = 'x/2+3'; c.q.value = 'x/3-1'; c.op.value = 'mas'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'el polinomi P(x)');
        var q0 = P(v.q, 'x', 'el polinomi Q(x)');
        var resta = (v.op === 'menos');
        var q = resta ? S.pOpuesto(q0) : q0;
        var res = S.pSuma(p, q);
        var gp = S.pGrado(p) === -Infinity ? 0 : S.pGrado(p);
        var gq = S.pGrado(q0) === -Infinity ? 0 : S.pGrado(q0);
        var g = Math.max(gp, gq);
        if (g > 9) throw Error('Usa polinomis de grau 9 com a màxim perquè la taula de columnes es llegeixi bé.');

        var cab = [''], f1 = ['P(x)'], f2 = [(resta ? '−Q(x)' : '+Q(x)')], f3 = ['Resultat'];
        for (var k = g; k >= 0; k--) {
          cab.push(K(k === 0 ? '\\text{indep.}' : (k === 1 ? 'x' : 'x^{' + k + '}')));
          f1.push(coef(p, k).n === 0n ? '<span class="ap-cif-mudo">—</span>' : K(monoTex(coef(p, k), k)));
          f2.push(coef(q, k).n === 0n ? '<span class="ap-cif-mudo">—</span>' : K(monoTex(coef(q, k), k)));
          f3.push(coef(res, k).n === 0n ? '<span class="ap-cif-mudo">0</span>' : K(monoTex(coef(res, k), k)));
        }
        var h = S.tabla(cab, [f1, f2, { clase: 'ap-hi', celdas: f3 }]);
        h += S.expr(resta ? 'P(x) − Q(x)' : 'P(x) + Q(x)', T(res));

        if (resta) h += S.expr('Oposat del subtrahend', '-Q(x) = ' + T(S.pOpuesto(q0)));

        var gr = S.pGrado(res);
        h += S.kvs([
          'Grau de P: <b>' + S.pGradoTxt(p) + '</b>',
          'Grau de Q: <b>' + S.pGradoTxt(q0) + '</b>',
          'Grau del resultat: <b>' + S.pGradoTxt(res) + '</b>',
          gr === g ? S.badge('es conserva el grau més alt', 'si') : S.badge('el grau ha baixat', 'no')
        ]);
        h += S.paso(1, 'Se sumen (o es resten) només els coeficients de <b>la mateixa potència</b>: els termes semblants. ' +
          'On un polinomi no té terme, el coeficient és $0$ i la columna s\'omple amb l\'altre.', 'ap-paso-clave');
        if (resta) h += S.paso(2, 'Restar és sumar l\'<b>oposat</b>: $P - Q = P + (-Q)$, i $-Q$ s\'obté canviant de signe <b>tots</b> els coeficients de $Q$. ' +
          'Aquí falla la majoria: només es canvia el signe del primer.', 'ap-paso-avi');
        h += S.paso(resta ? 3 : 2, gr === g
          ? 'El grau de la suma és el més alt dels dos graus, perquè els coeficients principals no s\'han cancel·lat.'
          : 'Els coeficients de grau $' + g + '$ eren oposats i s\'han anul·lat: el grau ha <b>baixat</b>. ' +
          'El grau de la suma no supera mai el més gran dels dos, però pot ser més petit.', 'ap-paso-clave');
        return h;
      });
  };

  /* ---------------- 7 · productoCruzado --------------------------- */
  R.productoCruzado = function (node) {
    S.shell(node, 'Multiplicar amb la taula de productes creuats',
      'Escriu els dos factors (<code>3x^4-2x^2+x-1</code>, <code>-2x^5-3x^3+2</code>). L\'applet multiplica <b>tots</b> els termes d\'un ' +
      'per tots els de l\'altre, mostra la taula i agrupa després les potències iguals.',
      [{ id: 'p', type: 'text', label: 'Factor P(x)', value: '3x^4-2x^2+x-1', ancho: '19rem' },
      { id: 'q', type: 'text', label: 'Factor Q(x)', value: '-2x^5-3x^3+2', ancho: '19rem' },
      {
        type: 'presets', list: [
          { label: '(3x⁴−2x²+x−1)(−2x⁵−3x³+2)', apply: function (c) { c.p.value = '3x^4-2x^2+x-1'; c.q.value = '-2x^5-3x^3+2'; } },
          { label: '(x+3)(x²−2x+4)', apply: function (c) { c.p.value = 'x+3'; c.q.value = 'x^2-2x+4'; } },
          { label: '(x+1)(x−1)', title: 'Suma per diferència', apply: function (c) { c.p.value = 'x+1'; c.q.value = 'x-1'; } },
          { label: '3x²(2x²−4x+6)', title: 'Monomi per polinomi', apply: function (c) { c.p.value = '3x^2'; c.q.value = '2x^2-4x+6'; } },
          { label: '(x⁴+x³+x²+x+1)(x−1)', apply: function (c) { c.p.value = 'x^4+x^3+x^2+x+1'; c.q.value = 'x-1'; } },
          { label: '(2x−1)(2x−1)', title: 'Quadrat d\'una diferència', apply: function (c) { c.p.value = '2x-1'; c.q.value = '2x-1'; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'el factor P(x)');
        var q = P(v.q, 'x', 'el factor Q(x)');
        if (S.pEsCero(p) || S.pEsCero(q))
          return S.expr('Producte', '0') + '<div class="mx-info">Si un dels factors és el polinomi nul, el producte és el polinomi nul.</div>';
        var TP1 = terminos(p), TQ = terminos(q);
        if (TP1.length > 6 || TQ.length > 6) throw Error('Usa factors amb 6 termes com a màxim perquè la taula es llegeixi bé.');
        var prod = S.pMult(p, q);

        var cab = ['$\\times$'];
        TP1.forEach(function (t) { cab.push(K(monoTex(t.c, t.g))); });
        var filas = [];
        TQ.forEach(function (u) {
          var fila = [K(monoTex(u.c, u.g))];
          TP1.forEach(function (t) {
            fila.push(K(monoTex(t.c.por(u.c), t.g + u.g)));
          });
          filas.push(fila);
        });
        var h = S.tabla(cab, filas);
        h += '<div class="mx-info">Cada casella aplica la regla dels monomis ' +
          '$\\left(a x^{n}\\right)\\left(b x^{m}\\right) = a\\,b\\;x^{n+m}$: es multipliquen els coeficients i es <b>sumen</b> els exponents.</div>';

        /* agrupación por grados */
        var mapa = {};
        TQ.forEach(function (u) {
          TP1.forEach(function (t) {
            var gg = t.g + u.g;
            (mapa[gg] = mapa[gg] || []).push(t.c.por(u.c));
          });
        });
        var grados = Object.keys(mapa).map(Number).sort(function (a, b) { return b - a; });
        var fg = grados.map(function (gg) {
          var suma = mapa[gg].reduce(function (a, b) { return a.mas(b); }, new F(0));
          return {
            clase: suma.n === 0n ? 'ap-ko' : '',
            celdas: [K(gg === 0 ? '\\text{indep.}' : (gg === 1 ? 'x' : 'x^{' + gg + '}')),
              mapa[gg].map(function (c) { return K(c.tex(true)); }).join(' , '),
              K(suma.n === 0n ? '0' : monoTex(suma, gg))]
          };
        });
        h += S.tabla(['Potència', 'Coeficients que cauen allà', 'Terme del producte'], fg);
        h += S.expr('Producte', T(p) === '' ? '' : TP(p) + ' \\cdot ' + TP(q) + ' = ' + T(prod));
        h += S.kvs([
          'Graus: <b>' + S.pGradoTxt(p) + '</b> i <b>' + S.pGradoTxt(q) + '</b>',
          'Grau del producte: <b>' + S.pGradoTxt(prod) + '</b> (la <b>suma</b> dels graus)',
          'Productes calculats: <b>' + (TP1.length * TQ.length) + '</b>',
          'Termes que queden: <b>' + terminos(prod).length + '</b>'
        ]);
        h += S.paso(1, 'La propietat <b>distributiva</b> és la que autoritza a multiplicar tots per tots: $A(B+C) = AB + AC$, aplicada tantes vegades com calgui.', 'ap-paso-clave');
        h += S.paso(2, 'El grau del producte és la suma dels graus perquè el terme de grau més alt només pot sortir de multiplicar els dos ' +
          'coeficients principals, i el seu producte no pot ser zero.');
        h += S.paso(3, 'Al principi hi ha $' + TP1.length + ' \\cdot ' + TQ.length + ' = ' + (TP1.length * TQ.length) +
          '$ sumands; després d\'agrupar potències iguals queden $' + terminos(prod).length + '$, sempre menys o igual.');
        return h;
      });
  };

  /* ---------------- 8 · notablesPol ------------------------------- */
  R.notablesPol = function (node) {
    S.shell(node, 'Identitats notables amb comprovació numèrica',
      'Tria la identitat i escriu les dues peces $A$ i $B$ (normalment monomis: <code>3x</code>, <code>2</code>, <code>x^2</code>). ' +
      'L\'applet desenvolupa, mostra d\'on surt cada terme i comprova la igualtat amb un valor concret de $x$.',
      [{
        id: 't', type: 'select', label: 'Identitat', value: 'suma2', options: [
          { value: 'suma2', label: '(A + B)²' }, { value: 'resta2', label: '(A − B)²' },
          { value: 'sumapordif', label: '(A + B)(A − B)' }, { value: 'suma3', label: '(A + B)³' },
          { value: 'resta3', label: '(A − B)³' }]
      },
      { id: 'a', type: 'text', label: 'A', value: 'x', ancho: '8rem' },
      { id: 'b', type: 'text', label: 'B', value: '3', ancho: '8rem' },
      { id: 'x', type: 'number', label: 'Comprova en x =', value: 2, min: -9, max: 9 },
      {
        type: 'presets', list: [
          { label: '(x+3)²', apply: function (c) { c.t.value = 'suma2'; c.a.value = 'x'; c.b.value = '3'; c.x.value = 2; } },
          { label: '(7x−5)²', apply: function (c) { c.t.value = 'resta2'; c.a.value = '7x'; c.b.value = '5'; c.x.value = 1; } },
          { label: '(3x+4)(3x−4)', apply: function (c) { c.t.value = 'sumapordif'; c.a.value = '3x'; c.b.value = '4'; c.x.value = 2; } },
          { label: '(4x+5)³', apply: function (c) { c.t.value = 'suma3'; c.a.value = '4x'; c.b.value = '5'; c.x.value = 1; } },
          { label: '(2x−1)³', apply: function (c) { c.t.value = 'resta3'; c.a.value = '2x'; c.b.value = '1'; c.x.value = -1; } },
          { label: '(x²+2)²', apply: function (c) { c.t.value = 'suma2'; c.a.value = 'x^2'; c.b.value = '2'; c.x.value = 3; } }
        ]
      }],
      function (v) {
        var A = P(v.a, 'x', 'la peça A');
        var B = P(v.b, 'x', 'la peça B');
        var x = S.entero(v.x, -9, 9, 'El valor de x');
        var N = S.notable(v.t, A, B);
        var h = S.expr(N.nombre, N.izq + ' = ' + N.derTex);

        var A2 = S.pMult(A, A), B2 = S.pMult(B, B), AB = S.pMult(A, B);
        var piezas;
        if (v.t === 'suma2') piezas = [['A^2', T(A2)], ['2AB', T(S.pEscala(AB, new F(2)))], ['B^2', T(B2)]];
        else if (v.t === 'resta2') piezas = [['A^2', T(A2)], ['-2AB', T(S.pEscala(AB, new F(-2)))], ['B^2', T(B2)]];
        else if (v.t === 'sumapordif') piezas = [['A^2', T(A2)], ['-B^2', T(S.pOpuesto(B2))]];
        else if (v.t === 'suma3') piezas = [['A^3', T(S.pPot(A, 3))], ['3A^2B', T(S.pEscala(S.pMult(A2, B), new F(3)))],
          ['3AB^2', T(S.pEscala(S.pMult(A, B2), new F(3)))], ['B^3', T(S.pPot(B, 3))]];
        else piezas = [['A^3', T(S.pPot(A, 3))], ['-3A^2B', T(S.pEscala(S.pMult(A2, B), new F(-3)))],
          ['3AB^2', T(S.pEscala(S.pMult(A, B2), new F(3)))], ['-B^3', T(S.pOpuesto(S.pPot(B, 3)))]];
        h += S.tabla(['Peça de la fórmula', 'Amb aquests A i B val'], piezas.map(function (t) {
          return { celdas: [K(t[0]), K(t[1])] };
        }));

        /* comprobación numérica */
        var a = S.pEval(A, new F(x)).valor, b = S.pEval(B, new F(x)).valor, izq;
        if (v.t === 'suma2') izq = a.mas(b).por(a.mas(b));
        else if (v.t === 'resta2') izq = a.menos(b).por(a.menos(b));
        else if (v.t === 'sumapordif') izq = a.mas(b).por(a.menos(b));
        else if (v.t === 'suma3') izq = a.mas(b).por(a.mas(b)).por(a.mas(b));
        else izq = a.menos(b).por(a.menos(b)).por(a.menos(b));
        var der = S.pEval(N.der, new F(x)).valor;
        var ok = izq.cmp(der) === 0;
        h += S.tabla(['$x$', '$A(x)$', '$B(x)$', 'Costat esquerre', 'Costat dret', 'Coincideixen?'],
          [{
            celdas: [K(String(x)), K(a.tex(true)), K(b.tex(true)), K(izq.tex(true)), K(der.tex(true)),
              S.badge(ok ? 'sí' : 'no', ok ? 'si' : 'no')]
          }]);

        h += S.paso(1, 'Una identitat notable no és una fórmula màgica: és el resultat de multiplicar i agrupar. ' +
          'Els dos termes $AB$ del quadrat apareixen perquè $A \\cdot B$ i $B \\cdot A$ són termes semblants i se sumen.', 'ap-paso-clave');
        h += S.paso(2, 'Comprovar amb un valor concret no demostra la identitat, però <b>detecta errors</b>: si els dos costats no coincideixen, ' +
          'segur que el desenvolupament està malament.');
        h += '<div class="mx-info">Error freqüentíssim: $\\left(A+B\\right)^2 \\neq A^2 + B^2$. Falta el doble producte, que aquí val ' +
          '$' + T(S.pEscala(AB, new F(2))) + '$.</div>';
        return h;
      });
  };

  /* ---------------- 9 · cuadradoGeom ----------------------------- */
  R.cuadradoGeom = function (node) {
    S.shell(node, 'Demostració geomètrica del quadrat d\'una suma',
      'Tria dues longituds $a$ i $b$ (nombres enters d\'1 a 10) i l\'applet descompon el quadrat de costat $a+b$ en quatre peces. ' +
      'Sumant les seves àrees s\'obté la identitat.',
      [{ id: 'a', type: 'number', label: 'a', value: 5, min: 1, max: 10 },
      { id: 'b', type: 'number', label: 'b', value: 3, min: 1, max: 10 },
      { id: 'dif', type: 'check', label: 'Mostra també el quadrat de la diferència', value: false },
      {
        type: 'presets', list: [
          { label: 'a=5, b=3', apply: function (c) { c.a.value = 5; c.b.value = 3; c.dif.checked = false; } },
          { label: 'a=7, b=2', apply: function (c) { c.a.value = 7; c.b.value = 2; c.dif.checked = false; } },
          { label: 'a=b=4', title: 'Les quatre peces són iguals', apply: function (c) { c.a.value = 4; c.b.value = 4; c.dif.checked = false; } },
          { label: 'a=10, b=1', apply: function (c) { c.a.value = 10; c.b.value = 1; c.dif.checked = false; } },
          { label: 'Amb la diferència', apply: function (c) { c.a.value = 8; c.b.value = 3; c.dif.checked = true; } }
        ]
      }],
      function (v) {
        var a = S.entero(v.a, 1, 10, 'La longitud a');
        var b = S.entero(v.b, 1, 10, 'La longitud b');
        var W = 1000, H = 560;
        var lado = 380, esc = lado / (a + b);
        var x0 = 120, y0 = 95;
        var la = a * esc, lb = b * esc;
        var body = '';
        body += S.txt(W / 2, 46, 'El quadrat de costat a + b = ' + (a + b) + ' es parteix en quatre peces',
          { size: 21, weight: '700', fill: COL.azulOsc });
        /* piezas */
        body += S.rect(x0, y0, la, la, 'rgba(25,118,210,.20)', COL.azul, { r: 2 });
        body += S.rect(x0 + la, y0, lb, la, 'rgba(224,123,0,.22)', COL.naranja, { r: 2 });
        body += S.rect(x0, y0 + la, la, lb, 'rgba(224,123,0,.22)', COL.naranja, { r: 2 });
        body += S.rect(x0 + la, y0 + la, lb, lb, 'rgba(46,125,50,.22)', COL.verde, { r: 2 });
        /* rótulos internos */
        body += S.txt(x0 + la / 2, y0 + la / 2 + 8, 'a² = ' + (a * a), { size: 22, weight: '700', fill: COL.azulOsc });
        body += S.txt(x0 + la + lb / 2, y0 + la / 2 + 8, 'a·b', { size: Math.min(20, Math.max(15, lb / 2)), weight: '700', fill: COL.naranja });
        body += S.txt(x0 + la / 2, y0 + la + lb / 2 + 7, 'a·b = ' + (a * b), { size: Math.min(20, Math.max(15, lb / 2 + 6)), weight: '700', fill: COL.naranja });
        body += S.txt(x0 + la + lb / 2, y0 + la + lb / 2 + 7, 'b²', { size: Math.min(20, Math.max(14, lb / 2)), weight: '700', fill: COL.verde });
        /* medidas */
        body += S.txt(x0 + la / 2, y0 - 16, 'a = ' + a, { size: 19, fill: COL.azulOsc });
        body += S.txt(x0 + la + lb / 2, y0 - 16, 'b = ' + b, { size: 19, fill: COL.verde });
        body += S.txt(x0 - 20, y0 + la / 2 + 6, 'a = ' + a, { size: 19, fill: COL.azulOsc, anchor: 'end' });
        body += S.txt(x0 - 20, y0 + la + lb / 2 + 6, 'b = ' + b, { size: 19, fill: COL.verde, anchor: 'end' });
        body += S.line(x0, y0 + lado + 26, x0 + lado, y0 + lado + 26, COL.gris, 2);
        body += S.txt(x0 + lado / 2, y0 + lado + 50, 'costat total: a + b = ' + (a + b), { size: 19, fill: COL.gris });
        /* cuentas a la derecha */
        var xr = x0 + lado + 80;
        body += S.txt(xr, y0 + 30, 'Àrea del quadrat gran', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 62, '(a + b)² = ' + (a + b) + '² = ' + Math.pow(a + b, 2), { size: 20, fill: COL.azulOsc, anchor: 'start' });
        body += S.txt(xr, y0 + 116, 'Suma de les quatre peces', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 148, 'a² + a·b + a·b + b²', { size: 20, fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 178, '= ' + (a * a) + ' + ' + (a * b) + ' + ' + (a * b) + ' + ' + (b * b) + ' = ' + Math.pow(a + b, 2),
          { size: 20, fill: COL.verde, anchor: 'start' });
        body += S.txt(xr, y0 + 232, 'Els dos rectangles iguals', { size: 19, weight: '700', fill: COL.texto, anchor: 'start' });
        body += S.txt(xr, y0 + 262, 'expliquen el doble producte 2ab', { size: 19, fill: COL.naranja, anchor: 'start' });

        var h = S.svgWrap(body, W, H, 'Quadrat de costat a+b dividit en quatre peces',
          'L\'àrea del quadrat gran es pot calcular de dues formes: com $(a+b)^2$ o sumant les quatre peces. Els dos comptes han de donar el mateix.');
        h += S.expr('Identitat llegida a la figura', '\\left(a + b\\right)^{2} = a^{2} + 2ab + b^{2}');
        h += S.expr('Amb aquests nombres', '\\left(' + a + ' + ' + b + '\\right)^{2} = ' + (a * a) + ' + 2 \\cdot ' + a + ' \\cdot ' + b +
          ' + ' + (b * b) + ' = ' + Math.pow(a + b, 2));
        if (v.dif) {
          if (b >= a) h += '<div class="mx-info">Per a veure el quadrat de la diferència cal $a > b$; prova amb $a = 8$ i $b = 3$.</div>';
          else {
            h += S.expr('Quadrat de la diferència', '\\left(a - b\\right)^{2} = a^{2} - 2ab + b^{2}');
            h += '<div class="mx-info">Es llegeix en la mateixa figura: al quadrat de costat $a$ se li treuen els dos rectangles $ab$, ' +
              'però en fer-ho s\'ha tret <b>dues vegades</b> el quadradet $b^2$, així que cal tornar-lo a sumar. Amb $a = ' + a + '$ i $b = ' + b +
              '$: $' + (a * a) + ' - 2 \\cdot ' + (a * b) + ' + ' + (b * b) + ' = ' + Math.pow(a - b, 2) + ' = ' + (a - b) + '^2$.</div>';
          }
        }
        h += S.paso(1, 'Comptar la mateixa àrea de dues maneres diferents és una demostració completa per a longituds positives.', 'ap-paso-clave');
        h += S.paso(2, 'La identitat algebraica va més lluny que la figura: val també per a nombres negatius i per a qualsevol polinomi al lloc de $a$ i $b$.');
        return h;
      });
  };

  /* ---------------- 10 · trianguloPascal ------------------------- */
  R.trianguloPascal = function (node) {
    S.shell(node, 'Triangle de Tartaglia i binomi de Newton',
      'Tria l\'exponent $n$ (de 0 a 10) i, si vols, les peces $A$ i $B$ del binomi (<code>x</code>, <code>2</code>, <code>3x</code>…). ' +
      'La fila $n$ del triangle dona els coeficients del desenvolupament de $\\left(A+B\\right)^n$.',
      [{ id: 'n', type: 'range', label: 'n', value: 4, min: 0, max: 10, step: 1 },
      { id: 'a', type: 'text', label: 'A', value: 'x', ancho: '8rem' },
      { id: 'b', type: 'text', label: 'B', value: '2', ancho: '8rem' },
      {
        id: 'sg', type: 'select', label: 'Binomi', value: 'mas', options: [
          { value: 'mas', label: '(A + B)ⁿ' }, { value: 'menos', label: '(A − B)ⁿ' }]
      },
      {
        type: 'presets', list: [
          { label: '(x+2)⁴', apply: function (c) { c.n.value = 4; c.a.value = 'x'; c.b.value = '2'; c.sg.value = 'mas'; } },
          { label: '(x−1)⁵', apply: function (c) { c.n.value = 5; c.a.value = 'x'; c.b.value = '1'; c.sg.value = 'menos'; } },
          { label: '(2x+1)³', apply: function (c) { c.n.value = 3; c.a.value = '2x'; c.b.value = '1'; c.sg.value = 'mas'; } },
          { label: '(x+1)⁷', apply: function (c) { c.n.value = 7; c.a.value = 'x'; c.b.value = '1'; c.sg.value = 'mas'; } },
          { label: '(x²−3)⁴', apply: function (c) { c.n.value = 4; c.a.value = 'x^2'; c.b.value = '3'; c.sg.value = 'menos'; } },
          { label: 'Fila 10 completa', apply: function (c) { c.n.value = 10; c.a.value = 'x'; c.b.value = '1'; c.sg.value = 'mas'; } }
        ]
      }],
      function (v) {
        var n = S.entero(v.n, 0, 10, 'L\'exponent n');
        var A = P(v.a, 'x', 'la peça A');
        var B = P(v.b, 'x', 'la peça B');
        var neg = (v.sg === 'menos');

        /* figura del triángulo */
        var W = 1000, H = 120 + (n + 1) * 40, filas = [];
        for (var i = 0; i <= n; i++) {
          var f = [];
          for (var k = 0; k <= i; k++) f.push(comb(i, k));
          filas.push(f);
        }
        var body = S.txt(W / 2, 44, 'Triangle de Tartaglia (o de Pascal) fins a la fila ' + n,
          { size: 21, weight: '700', fill: COL.azulOsc });
        var dx = Math.min(74, (W - 200) / (n + 1));
        filas.forEach(function (f, i) {
          var y = 90 + i * 40;
          f.forEach(function (c, k) {
            var x = W / 2 + (k - i / 2) * dx;
            var ultima = (i === n);
            body += S.circle(x, y - 6, 17, ultima ? 'rgba(25,118,210,.18)' : '#f7f9fc', ultima ? COL.azul : '#dfe6ee', ultima ? 2.2 : 1.4);
            body += S.txt(x, y, String(c), { size: c > 99 ? 15 : 17, weight: ultima ? '700' : 'normal', fill: ultima ? COL.azulOsc : COL.texto });
          });
        });
        body += S.txt(W / 2, 90 + (n + 1) * 40 + 4, 'cada nombre és la suma dels dos que té damunt',
          { size: 17, fill: COL.gris });
        var h = S.svgWrap(body, W, Math.max(380, Math.min(620, H + 30)), 'Triangle de Tartaglia',
          'La fila $n$ té $n+1$ nombres, comença i acaba en $1$ i és simètrica. Cada nombre interior és la suma dels dos de damunt.');

        /* desarrollo simbólico con letras */
        var sim = '';
        for (var k2 = 0; k2 <= n; k2++) {
          var c2 = comb(n, k2);
          var signo = (neg && k2 % 2 === 1) ? ' - ' : ' + ';
          var cuerpo = (c2 === 1 ? '' : String(c2)) + letraPot('a', n - k2) + letraPot('b', k2);
          if (cuerpo === '') cuerpo = '1';
          sim += (k2 === 0 ? '' : signo) + cuerpo;
        }
        h += S.expr('Fórmula del binomi', '\\left(a ' + (neg ? '-' : '+') + ' b\\right)^{' + n + '} = ' + sim);

        /* desarrollo real */
        var base = neg ? S.pResta(A, B) : S.pSuma(A, B);
        var pot = S.pPot(base, n);
        h += S.expr('Substituint les teves A i B', '\\left(' + T(A) + (neg ? ' - ' : ' + ') + T(B) + '\\right)^{' + n + '} = ' + T(pot));

        var filaN = filas[n];
        h += S.tabla(['k'].concat(filaN.map(function (_, k) { return String(k); })),
          [['coeficient'].concat(filaN.map(function (c) { return K(String(c)); })),
          ['terme'].concat(filaN.map(function (c, k) {
            return K(((c === 1) ? '' : String(c)) + letraPot('a', n - k) + letraPot('b', k) || '1');
          }))]);
        h += S.kvs([
          'Nombre de termes: <b>' + (n + 1) + '</b>',
          'Suma de la fila: <b>' + Math.pow(2, n) + ' = 2^' + n + '</b>',
          'Grau del desenvolupament: <b>' + S.pGradoTxt(pot) + '</b>',
          neg ? 'Els signes alternen: $+,-,+,-\\ldots$' : 'Tots els signes són $+$'
        ]);
        h += S.paso(1, 'En cada terme els exponents de $a$ i $b$ sumen sempre $' + n + '$: per això el grau del desenvolupament és $n$ vegades el grau del binomi.', 'ap-paso-clave');
        h += S.paso(2, 'La fila $n$ es construeix sumant els dos nombres de sobre, o amb els nombres combinatoris ' +
          '$\\binom{n}{k} = \\dfrac{n!}{k!\\,(n-k)!}$. Per a $n = 2$ i $n = 3$ s\'obtenen les identitats notables de sempre.');
        h += S.paso(3, 'Si el binomi és una diferència, escriu $A - B = A + (-B)$: les potències senars de $-B$ són negatives i per això els signes van alternant.');
        return h;
      });
  };

  /* ==================================================================
     2.3 · DIVISIÓN DE POLINOMIOS
     ================================================================== */

  /* ---------------- 11 · divisionLargaPaso ----------------------- */
  R.divisionLargaPaso = function (node) {
    S.shell(node, 'Divisió llarga pas a pas',
      'Escriu el dividend i el divisor amb <code>^</code> (p. ex. <code>6x^4+11x^3-9x^2-25x+10</code> entre <code>2x^2+x-3</code>). ' +
      'L\'applet fa la divisió en la caixa de sempre i explica cada etapa.',
      [{ id: 'a', type: 'text', label: 'Dividend D(x)', value: '6x^4+11x^3-9x^2-25x+10', ancho: '20rem' },
      { id: 'b', type: 'text', label: 'Divisor d(x)', value: '2x^2+x-3', ancho: '16rem' },
      {
        type: 'presets', list: [
          { label: '(6x⁴+11x³−9x²−25x+10) : (2x²+x−3)', apply: function (c) { c.a.value = '6x^4+11x^3-9x^2-25x+10'; c.b.value = '2x^2+x-3'; } },
          { label: '(x³+4x²−2x+1) : (x+5)', apply: function (c) { c.a.value = 'x^3+4x^2-2x+1'; c.b.value = 'x+5'; } },
          { label: '(x⁶−2x⁴+3x³−2x+6) : (x−1)', apply: function (c) { c.a.value = 'x^6-2x^4+3x^3-2x+6'; c.b.value = 'x-1'; } },
          { label: 'Divisió exacta', title: 'El residu surt 0', apply: function (c) { c.a.value = 'x^3-4x^2+5x-2'; c.b.value = 'x-2'; } },
          { label: 'Coeficients fraccionaris', apply: function (c) { c.a.value = '2x^3+x-1'; c.b.value = '2x-1'; } },
          { label: 'Divisor de grau més alt', title: 'El quocient és 0', apply: function (c) { c.a.value = '3x^2+2x-1'; c.b.value = '5x^4+1'; } }
        ]
      }],
      function (v) {
        var A = P(v.a, 'x', 'el dividend D(x)');
        var B = P(v.b, 'x', 'el divisor d(x)');
        if (S.pEsCero(B)) throw Error('El divisor no pot ser el polinomi nul: no es pot dividir entre zero.');
        var gA = S.pGrado(A), gB = S.pGrado(B);
        var D = S.pDiv(A, B);
        var h = '';

        if (gA < gB) {
          h += S.expr('Quocient', '0') + S.expr('Residu', T(A));
          h += '<div class="ap-card ap-card-ko"><span class="ap-card-tit">El divisor té un grau més alt que el dividend</span>' +
            'Aquí $\\text{grau}(D) = ' + S.pGradoTxt(A) + '$ i $\\text{grau}(d) = ' + S.pGradoTxt(B) + '$. ' +
            'La divisió no es pot començar: el quocient és el polinomi nul i el residu és el mateix dividend, ' +
            'igual que en dividir $3$ entre $7$ en els enters. I encaixa amb la identitat: $' + T(A) + ' = ' + TP(B) + ' \\cdot 0 + ' + T(A) + '$.</div>';
          return h;
        }

        h += S.divisionLargaHTML(A, B);
        h += S.expr('Quocient c(x)', T(D.q)) + S.expr('Residu r(x)', T(D.r));

        D.pasos.forEach(function (s, i) {
          var texto = 'Dividend parcial $' + s.dividendoTex + '$. El seu terme de grau més alt entre el del divisor dona $' + s.monoTex +
            '$, que és el terme següent del quocient. Es multiplica per tot el divisor, $' + s.productoTex +
            '$, i es resta: queda $' + s.restoTex + '$.';
          h += S.paso(i + 1, texto, i === D.pasos.length - 1 ? 'ap-paso-clave' : '');
        });
        h += S.paso(D.pasos.length + 1, 'El grau de $' + T(D.r) + '$ ja és menor que el grau del divisor, així que el procés acaba: aquest és el <b>residu</b>.',
          'ap-paso-clave');

        var exacta = S.pEsCero(D.r);
        h += S.kvs([
          'Grau del dividend: <b>' + S.pGradoTxt(A) + '</b>',
          'Grau del divisor: <b>' + S.pGradoTxt(B) + '</b>',
          'Grau del quocient: <b>' + S.pGradoTxt(D.q) + '</b>',
          'Grau del residu: <b>' + S.pGradoTxt(D.r) + '</b>',
          'Etapes: <b>' + D.pasos.length + '</b>',
          exacta ? S.badge('divisió exacta', 'si') : S.badge('divisió amb residu', 'info')
        ]);
        h += S.expr('Identitat de la divisió', T(A) + ' = ' + TP(B) + ' \\cdot ' + TP(D.q) + (exacta ? '' : ' + ' + TP(D.r)));
        h += '<div class="mx-info">' + (exacta
          ? 'Com que el residu és nul, $d(x)$ és un <b>divisor</b> de $D(x)$ i $D(x)$ és múltiple de $d(x)$.'
          : 'El residu no és nul: la divisió no és exacta i $d(x)$ no divideix $D(x)$.') +
          ' Fixa\'t que el grau del quocient és sempre $\\text{grau}(D) - \\text{grau}(d)$.</div>';
        return h;
      });
  };

  /* ---------------- 12 · divisionMonomio ------------------------- */
  R.divisionMonomio = function (node) {
    S.shell(node, 'Dividir entre un monomi, terme a terme',
      'Escriu el dividend i el monomi divisor mitjançant el seu coeficient i el seu grau. Per exemple, dividend ' +
      '<code>8x^4-2x^3-2x^2-x+4</code> i divisor $4x$ (coeficient <code>4</code>, grau <code>1</code>).',
      [{ id: 'p', type: 'text', label: 'Dividend D(x)', value: '8x^4-2x^3-2x^2-x+4', ancho: '20rem' },
      { id: 'k', type: 'text', label: 'Coeficient del monomi', value: '4', ancho: '9rem' },
      { id: 'g', type: 'number', label: 'Grau del monomi', value: 1, min: 0, max: 5 },
      {
        type: 'presets', list: [
          { label: '(8x⁴−2x³−2x²−x+4) : 4x', apply: function (c) { c.p.value = '8x^4-2x^3-2x^2-x+4'; c.k.value = '4'; c.g.value = 1; } },
          { label: '(6x⁵−9x³+3x²) : 3x²', title: 'Divisió exacta', apply: function (c) { c.p.value = '6x^5-9x^3+3x^2'; c.k.value = '3'; c.g.value = 2; } },
          { label: '(x⁴+x²+1) : x³', apply: function (c) { c.p.value = 'x^4+x^2+1'; c.k.value = '1'; c.g.value = 3; } },
          { label: '(12x³−4x²+8x) : 4', title: 'Grau 0: producte per escalar', apply: function (c) { c.p.value = '12x^3-4x^2+8x'; c.k.value = '4'; c.g.value = 0; } },
          { label: '(5x³+2x) : 2x²', apply: function (c) { c.p.value = '5x^3+2x'; c.k.value = '2'; c.g.value = 2; } },
          { label: '(x²+1) : x⁵', title: 'El divisor té un grau major', apply: function (c) { c.p.value = 'x^2+1'; c.k.value = '1'; c.g.value = 5; } }
        ]
      }],
      function (v) {
        var p = P(v.p, 'x', 'el dividend D(x)');
        var k = S.fraccionTxt(v.k, 'El coeficient del monomi');
        if (k.n === 0n) throw Error('El coeficient del monomi no pot ser 0: el divisor no pot ser el polinomi nul. Escriu per exemple 4.');
        var g = S.entero(v.g, 0, 5, 'El grau del monomi');
        var B = S.pMono(k, g);
        var filas = [], q = S.CERO(), r = S.CERO();
        terminos(p).forEach(function (t) {
          var reparto;
          if (t.g >= g) {
            var c2 = t.c.entre(k);
            q = S.pSuma(q, S.pMono(c2, t.g - g));
            reparto = ['al quocient', K(monoTex(c2, t.g - g))];
          } else {
            r = S.pSuma(r, S.pMono(t.c, t.g));
            reparto = ['al residu', K(monoTex(t.c, t.g))];
          }
          filas.push({
            clase: t.g >= g ? '' : 'ap-ko',
            celdas: [K(monoTex(t.c, t.g)), K('\\dfrac{' + monoTex(t.c, t.g) + '}{' + monoTex(k, g) + '}'), reparto[0], reparto[1]]
          });
        });
        var h = S.expr('Divisió plantejada', '\\dfrac{' + T(p) + '}{' + monoTex(k, g) + '}');
        h += S.tabla(['Terme del dividend', 'Es divideix entre el monomi', 'Va', 'Resultat'], filas);
        h += S.expr('Quocient c(x)', T(q)) + S.expr('Residu r(x)', T(r));

        var D = S.pDiv(p, B);
        var ok = S.pIgual(D.q, q) && S.pIgual(D.r, r);
        h += S.kvs([
          'Divisor: <b>' + K(monoTex(k, g)) + '</b> (grau ' + g + ')',
          'Grau del residu: <b>' + S.pGradoTxt(r) + '</b>',
          S.pEsCero(r) ? S.badge('divisió exacta', 'si') : S.badge('queda residu', 'info'),
          'Coincideix amb l\'algorisme general: ' + S.badge(ok ? 'sí' : 'no', ok ? 'si' : 'no')
        ]);
        h += S.paso(1, 'Dividir entre un monomi és repartiment pur: cada terme del dividend es divideix entre el monomi usant ' +
          '$\\dfrac{a x^{n}}{b x^{m}} = \\dfrac{a}{b} x^{n-m}$.', 'ap-paso-clave');
        h += S.paso(2, 'Els termes de grau <b>menor</b> que el divisor no es poden dividir sense que apareguin exponents negatius ' +
          '(i això ja no és un polinomi): aquests termes es queden tal com són al <b>residu</b>.', 'ap-paso-avi');
        h += S.paso(3, 'Comprovació: $' + TP(B) + ' \\cdot ' + TP(q) + (S.pEsCero(r) ? '' : ' + ' + TP(r)) + ' = ' +
          T(S.pSuma(S.pMult(B, q), r)) + '$, que és el dividend de partida.');
        if (g === 0) h += '<div class="mx-info">Amb grau $0$ el divisor és un nombre: dividir-hi és multiplicar pel seu invers, ' +
          'és a dir, un producte per escalar. El residu és sempre nul.</div>';
        return h;
      });
  };

  /* ---------------- 13 · pruebaDivision -------------------------- */
  R.pruebaDivision = function (node) {
    S.shell(node, 'Comprovador de la identitat D = d · c + r',
      'Escriu el dividend, el divisor i el <b>teu</b> quocient i residu (deixa el residu a <code>0</code> si creus que la divisió és exacta). ' +
      'L\'applet comprova les dues condicions: que es compleixi la identitat i que el grau del residu sigui més petit que el del divisor.',
      [{ id: 'd', type: 'text', label: 'Dividend D(x)', value: 'x^4-3x^2+2x-1', ancho: '17rem' },
      { id: 'v', type: 'text', label: 'Divisor d(x)', value: 'x^2-2x+1', ancho: '14rem' },
      { id: 'c', type: 'text', label: 'El teu quocient c(x)', value: 'x^2+2x', ancho: '14rem' },
      { id: 'r', type: 'text', label: 'El teu residu r(x)', value: '-1', ancho: '11rem' },
      {
        type: 'presets', list: [
          { label: 'Correcta', apply: function (c) { c.d.value = 'x^4-3x^2+2x-1'; c.v.value = 'x^2-2x+1'; c.c.value = 'x^2+2x'; c.r.value = '-1'; } },
          { label: 'Residu de grau massa alt', apply: function (c) { c.d.value = 'x^4-3x^2+2x-1'; c.v.value = 'x^2-2x+1'; c.c.value = 'x^2'; c.r.value = '2x^3-4x^2+2x-1'; } },
          { label: 'Quocient equivocat', apply: function (c) { c.d.value = 'x^3+4x^2-2x+1'; c.v.value = 'x+5'; c.c.value = 'x^2-x+3'; c.r.value = '14'; } },
          { label: 'La mateixa, ben feta', apply: function (c) { c.d.value = 'x^3+4x^2-2x+1'; c.v.value = 'x+5'; c.c.value = 'x^2-x+3'; c.r.value = '-14'; } },
          { label: 'Exacta', apply: function (c) { c.d.value = 'x^3-4x^2+5x-2'; c.v.value = 'x-1'; c.c.value = 'x^2-3x+2'; c.r.value = '0'; } },
          { label: 'Amb fraccions', apply: function (c) { c.d.value = '2x^3+x-1'; c.v.value = '2x-1'; c.c.value = 'x^2+x/2+3/4'; c.r.value = '-1/4'; } }
        ]
      }],
      function (vv) {
        var D = P(vv.d, 'x', 'el dividend D(x)');
        var d = P(vv.v, 'x', 'el divisor d(x)');
        if (S.pEsCero(d)) throw Error('El divisor no pot ser el polinomi nul: la identitat de la divisió exigeix d(x) diferent de zero.');
        var c = P(vv.c, 'x', 'el teu quocient c(x)');
        var r = P(vv.r, 'x', 'el teu residu r(x)');
        var recon = S.pSuma(S.pMult(d, c), r);
        var okId = S.pIgual(recon, D);
        var gr = S.pGrado(r), gd = S.pGrado(d);
        var okGrado = S.pEsCero(r) || gr < gd;

        var h = S.expr('El que proposes', T(D) + ' \\overset{?}{=} ' + TP(d) + ' \\cdot ' + TP(c) + ' + ' + TP(r));
        h += S.expr('Producte d(x) · c(x)', T(S.pMult(d, c)));
        h += S.expr('d(x) · c(x) + r(x)', T(recon));

        h += '<div class="ap-grid2">' +
          '<div class="ap-card ' + (okId ? 'ap-card-ok' : 'ap-card-ko') + '"><span class="ap-card-tit">Identitat D = d · c + r</span>' +
          (okId ? 'Es compleix: en reconstruir surt exactament el dividend.'
            : 'No es compleix. La diferència és $' + T(S.pResta(D, recon)) + '$, que hauria de ser el polinomi nul.') + '</div>' +
          '<div class="ap-card ' + (okGrado ? 'ap-card-ok' : 'ap-card-ko') + '"><span class="ap-card-tit">Condició de grau del residu</span>' +
          'grau($r$) = ' + S.pGradoTxt(r) + ' i grau($d$) = ' + S.pGradoTxt(d) + '. ' +
          (okGrado ? 'Correcte: el residu té un grau més petit que el del divisor (o és nul).'
            : 'Falla: amb aquest residu la divisió <b>no ha acabat</b>, encara es pot continuar dividint.') + '</div></div>';

        var buena = S.pDiv(D, d);
        h += S.tabla(['', 'La teva resposta', 'La correcta'], [
          ['Quocient', K(T(c)), K(T(buena.q))],
          ['Residu', K(T(r)), K(T(buena.r))],
          ['Veredicte', S.badge(okId && okGrado ? 'vàlida' : 'no vàlida', okId && okGrado ? 'si' : 'no'),
            S.badge(S.pEsCero(buena.r) ? 'divisió exacta' : 'amb residu', 'info')]
        ]);
        h += S.paso(1, 'La identitat $D = d \\cdot c + r$ és la <b>prova de la divisió</b>, la mateixa que en els nombres enters: ' +
          '$672 = 12 \\cdot 56 + 0$, o $672 = 12 \\cdot 48 + 96$ si el quocient es tria malament.', 'ap-paso-clave');
        h += S.paso(2, 'Compte: amb la identitat sola no n\'hi ha prou. Sense la condició $\\text{grau}(r) < \\text{grau}(d)$ hi ha infinites parelles ' +
          '$(c, r)$ que la compleixen; amb ella, el quocient i el residu són <b>únics</b>.', 'ap-paso-avi');
        h += S.paso(3, 'Una altra comprovació ràpida: si la identitat es compleix, també es compleix per a qualsevol valor numèric. ' +
          'Amb $x = 1$: $D(1) = ' + S.pEval(D, new F(1)).valor.txt() + '$ i $d(1) \\cdot c(1) + r(1) = ' +
          S.pEval(recon, new F(1)).valor.txt() + '$.');
        return h;
      });
  };

  S.extraA = true;
})();
