/* =====================================================================
   pol-applets-b.js · Tema 2 «Polinomios y fracciones algebraicas»
   Ruta: 1-BatxMatesCCSS/polinomios/assets/pol-applets-b.js

   MÓDULO B · apartados 4 y 5:
     4 Ruffini y teorema del resto
         ruffiniPaso · ruffiniVsLarga · teoremaResto ·
         ruffiniEncadenado · ruffiniAxB
     5 Raíces de un polinomio. Propiedades
         raicesEnteras · raizRacionalPQ · multiplicidadGrafica ·
         constructorRaices · vieteNumerico

   Depende del núcleo window.POL (assets/pol-applets.js). Sin librerías
   externas, sin OJS, sin CDN: solo JS de navegador.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.POL;
  if (!S) { console.error('[polinomis] falta pol-applets.js'); return; }
  var R = S.registry;
  var K = S.K, KD = S.KD, P = S.parsePol, T = S.pTex, COL = S.COL;
  var Frac = S.Frac, F0 = function (n, d) { return new Frac(n, d === undefined ? 1 : d); };

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Polinomio x - a a partir de una raíz a (Frac) */
  function binomio(a) { return S.pDe([a.opuesto(), F0(1)]); }

  /* Escritura bonita del divisor x - a: si a es negativo sale x + |a| */
  function divisorTex(a) {
    if (a.n === 0n) return 'x';
    var neg = a.n < 0n;
    var abs = new Frac(neg ? -a.n : a.n, a.d);
    return 'x ' + (neg ? '+' : '-') + ' ' + abs.tex(true);
  }

  /* Lee un polinomio y controla el grado, para que las tablas quepan */
  function leePol(txt, etiqueta, gmax) {
    var p = P(txt, 'x', etiqueta || 'el polinomi P(x)');
    if (S.pEsCero(p)) throw Error('Has escrit el polinomi nul. Escriu un polinomi amb algun terme, per exemple x^3-4x^2+5x-2.');
    if (S.pGrado(p) > (gmax || 8)) {
      throw Error('En aquest applet el grau no pot passar de ' + (gmax || 8) +
        ' perquè la taula es llegeixi bé. Prova amb alguna cosa com x^4-1.');
    }
    return p;
  }

  /* Lee una lista de números racionales separados por espacios o comas */
  function leeRaices(txt, max) {
    var s = String(txt || '').trim();
    if (!s) throw Error('Escriu les arrels separades per espais. S\'admeten enters i fraccions: 2 -1 1/2');
    var partes = s.split(/[\s;,]+/).filter(Boolean);
    if (!partes.length) throw Error('Escriu almenys una arrel. Exemple: 2 -1 1/2');
    if (partes.length > (max || 6)) {
      throw Error('Com a màxim ' + (max || 6) + ' arrels (repeteix una arrel per a donar-li multiplicitat). Exemple: 1 1 -2');
    }
    return partes.map(function (t) { return S.fraccionTxt(t, 'L\'arrel «' + t + '»'); });
  }

  /* Escribe «a + b = c» con signos correctos cuando b es negativo */
  function sumaTex(a, b, c) {
    var neg = b.n < 0n;
    var abs = new Frac(neg ? -b.n : b.n, b.d);
    return a.tex(true) + (neg ? ' - ' : ' + ') + abs.tex(true) + ' = ' + c.tex(true);
  }

  /* Suma de fracciones de una lista */
  function sumaFrac(lista) {
    var s = F0(0);
    lista.forEach(function (f) { s = s.mas(f); });
    return s;
  }
  function prodFrac(lista) {
    var s = F0(1);
    lista.forEach(function (f) { s = s.por(f); });
    return s;
  }

  /* Rango vertical razonable para dibujar un polinomio en [xmin, xmax] */
  function rangoY(p, xmin, xmax) {
    var vals = [], i, y;
    for (i = 0; i <= 400; i++) {
      y = S.pEvalNum(p, xmin + (xmax - xmin) * i / 400);
      if (Number.isFinite(y)) vals.push(Math.abs(y));
    }
    if (!vals.length) return 5;
    vals.sort(function (a, b) { return a - b; });
    var m = vals[Math.floor(vals.length * 0.72)] * 1.8;
    if (!Number.isFinite(m) || m < 1.5) m = 1.5;
    if (m > 400) m = 400;
    return Math.ceil(m);
  }

  /* Gráfica de un polinomio con sus raíces marcadas.
     raices = [{raiz:Frac, mult:n}]                                    */
  function graficaPol(p, raices, cap) {
    var xs = raices.map(function (r) { return r.raiz.val(); });
    var lo = xs.length ? Math.min.apply(null, xs) : -2;
    var hi = xs.length ? Math.max.apply(null, xs) : 2;
    if (hi - lo < 3) { var c = (lo + hi) / 2; lo = c - 2; hi = c + 2; }
    else { lo -= 1; hi += 1; }
    lo = Math.floor(lo); hi = Math.ceil(hi);
    var M = rangoY(p, lo, hi);
    var puntos = raices.map(function (r) {
      return {
        x: r.raiz.val(), y: 0,
        col: r.mult % 2 === 0 ? COL.morado : COL.rojo,
        tex: 'x = ' + r.raiz.tex(true)
      };
    });
    return S.ejes({
      xmin: lo, xmax: hi, ymin: -M, ymax: M, W: 1000, H: 540,
      paso: Math.max(1, Math.round((hi - lo) / 10)),
      pasoY: Math.max(1, Math.round(2 * M / 8)),
      curvas: [{ f: function (x) { return S.pEvalNum(p, x); }, col: COL.azul, label: 'y = P(x)', lx: 700, ly: 70 }],
      puntos: puntos,
      label: 'Gràfica d\'un polinomi amb les seves arrels marcades',
      cap: cap
    }) + S.leyenda([
      [COL.rojo, 'Multiplicitat <b>senar</b>: la gràfica <b>travessa</b> l\'eix X.'],
      [COL.morado, 'Multiplicitat <b>parella</b>: la gràfica <b>rebota</b> i no canvia de signe.']
    ]);
  }

  /* ==================================================================
     APARTADO 4 · RUFFINI Y TEOREMA DEL RESTO
     ================================================================== */

  /* ---------------- 4.1 ruffiniPaso -------------------------------- */
  R.ruffiniPaso = function (node) {
    S.shell(node, 'Ruffini pas a pas',
      'Escriu el polinomi amb <code>^</code> per als exponents i sense espais: <code>4x^3-x^2+3x+1</code>. ' +
      'També admet productes com <code>2x(x-1)^2</code>. A la casella del divisor escriu només el nombre <b>a</b> ' +
      'del divisor $x - a$: si vols dividir entre $x + 3$, escriu <code>-3</code>. S\'admeten fraccions: <code>1/2</code>.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '4x^3-x^2+3x+1', ancho: '22rem' },
      { id: 'a', type: 'text', label: 'Valor de a (divisor x − a)', value: '-2', ancho: '10rem' },
      {
        type: 'presets', list: [
          { label: '4x³−x²+3x+1 ÷ (x+2)', apply: function (c) { c.p.value = '4x^3-x^2+3x+1'; c.a.value = '-2'; } },
          { label: 'x³−4x²+5x−2 ÷ (x−2)', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = '2'; } },
          { label: 'x⁴−1 ÷ (x+1) · amb buits', apply: function (c) { c.p.value = 'x^4-1'; c.a.value = '-1'; } },
          { label: '−x⁴+2x³+5x−4 ÷ (x−3)', apply: function (c) { c.p.value = '-x^4+2x^3+5x-4'; c.a.value = '3'; } },
          { label: '2x²−3x+1 ÷ (x−1/2)', apply: function (c) { c.p.value = '2x^2-3x+1'; c.a.value = '1/2'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var a = S.fraccionTxt(v.a, 'El valor de a');
        var rf = S.ruffini(p, a);
        var n = rf.arriba.length;

        var h = S.expr('Divisió plantejada',
          '\\dfrac{' + T(p) + '}{' + divisorTex(a) + '}');

        h += '<p>Els coeficients de $P(x)$, ordenats de grau més alt a més baix i amb un <b>0</b> en cada terme que falta, són ' +
          S.kvs(rf.arriba.map(function (c, i) {
            return K('a_{' + (n - 1 - i) + '} = ' + c.tex(true));
          })) + '</p>';

        h += S.ruffiniHTML(p, a);

        var filas = [];
        filas.push(['0', 'Es baixa el coeficient principal', '—',
          K(rf.baja[0].tex(true))]);
        for (var j = 1; j < n; j++) {
          filas.push([
            String(j),
            K(rf.baja[j - 1].tex(true) + ' \\cdot ' + (a.n < 0n ? '\\left(' + a.tex(true) + '\\right)' : a.tex(true)) + ' = ' + rf.sube[j].tex(true)),
            K(sumaTex(rf.arriba[j], rf.sube[j], rf.baja[j])),
            K(rf.baja[j].tex(true)) + (j === n - 1 ? ' ' + S.badge('residu', rf.resto.n === 0n ? 'si' : 'info') : '')
          ]);
        }
        h += S.tabla(['Pas', 'Multipliques per ' + K(a.tex(true)), 'Sumes la columna', 'Anotes a sota'], filas);

        h += S.expr('Quocient C(x)', T(rf.cociente));
        h += S.expr('Residu R', rf.resto.tex(true));

        var ok = S.pIgual(S.pSuma(S.pMult(rf.cociente, binomio(a)), [rf.resto]), p);
        h += S.expr('Comprovació',
          T(p) + ' = \\left(' + divisorTex(a) + '\\right)\\left(' + T(rf.cociente) + '\\right)' +
          (rf.resto.n === 0n ? '' : ' + \\left(' + rf.resto.tex(true) + '\\right)'));
        h += '<p>' + S.badge(ok ? 'La identitat de la divisió es compleix' : 'revisa les dades', ok ? 'si' : 'no') +
          ' El grau del quocient és ' + K(String(S.pGrado(rf.cociente))) +
          ', una unitat menys que el del dividend, i el residu és sempre un nombre.</p>';
        if (rf.resto.n === 0n) {
          h += '<p>' + S.badge('divisió exacta', 'si') + ' Com que el residu és 0, ' + K(divisorTex(a)) +
            ' és un factor de $P(x)$ i ' + K('x = ' + a.tex(true)) + ' és una arrel.</p>';
        }
        return h;
      });
  };

  /* ---------------- 4.2 ruffiniVsLarga ----------------------------- */
  R.ruffiniVsLarga = function (node) {
    S.shell(node, 'Ruffini davant la divisió llarga',
      'La mateixa divisió feta de les dues maneres. Escriu el polinomi amb <code>^</code> i sense espais ' +
      '(<code>x^4+4x^2-2x+1</code>) i en l\'altra casella el nombre <b>a</b> del divisor $x - a$ ' +
      '(per a dividir entre $x + 5$ escriu <code>-5</code>).',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^3+4x^2-2x+1', ancho: '22rem' },
      { id: 'a', type: 'text', label: 'Valor de a (divisor x − a)', value: '-5', ancho: '10rem' },
      {
        type: 'presets', list: [
          { label: 'x³+4x²−2x+1 ÷ (x+5)', apply: function (c) { c.p.value = 'x^3+4x^2-2x+1'; c.a.value = '-5'; } },
          { label: '4x³−x²+3x+1 ÷ (x+2)', apply: function (c) { c.p.value = '4x^3-x^2+3x+1'; c.a.value = '-2'; } },
          { label: 'x⁴+2x³−4x+1 ÷ (x−1)', apply: function (c) { c.p.value = 'x^4+2x^3-4x+1'; c.a.value = '1'; } },
          { label: '3x²+x−1 ÷ (x−1)', apply: function (c) { c.p.value = '3x^2+x-1'; c.a.value = '1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'el polinomi P(x)', 6);
        var a = S.fraccionTxt(v.a, 'El valor de a');
        var d = binomio(a);
        var D = S.pDiv(p, d);
        var rf = S.ruffini(p, a);

        var h = S.expr('Divisor', divisorTex(a) + '\\quad\\Rightarrow\\quad a = ' + a.tex(true));
        h += '<h5>Divisió llarga, terme a terme</h5>';
        h += S.divisionLargaHTML(p, d);
        h += '<h5>La mateixa divisió amb Ruffini, només amb els coeficients</h5>';
        h += S.ruffiniHTML(p, a);

        var filas = D.pasos.map(function (s, i) {
          return [
            String(i + 1),
            K(s.monoTex),
            K(s.productoTex),
            K(s.restoTex)
          ];
        });
        h += S.tabla(['Pas de la divisió llarga', 'Monomi del quocient', 'El que es resta', 'Nou dividend'], filas);

        h += '<p>Cada monomi del quocient de la divisió llarga és exactament un nombre de la fila de baix de Ruffini: ' +
          S.kvs(S.pRecorta(rf.cociente).slice().reverse().map(function (c, i) {
            var g = S.pGrado(rf.cociente) - i;
            return K(c.tex(true) + (g > 0 ? 'x' + (g > 1 ? '^{' + g + '}' : '') : ''));
          })) + '</p>';

        var mismos = S.pIgual(D.q, rf.cociente) && D.r.length === 1 && S.pIgual(D.r, [rf.resto]);
        h += S.expr('Quocient', T(D.q));
        h += S.expr('Residu', T(D.r));
        h += '<p>' + S.badge(mismos ? 'els dos mètodes donen el mateix' : 'atenció: no coincideixen', mismos ? 'si' : 'no') +
          ' Ruffini no és un mètode diferent: és la divisió llarga escrita només amb els coeficients, ' +
          'aprofitant que el divisor és mònic i de grau 1 i canviant la resta per la suma de l\'oposat.</p>';
        return h;
      });
  };

  /* ---------------- 4.3 teoremaResto ------------------------------- */
  R.teoremaResto = function (node) {
    S.shell(node, 'Teorema del residu',
      'Compara el valor numèric $P(a)$ amb el residu de dividir entre $x - a$. Escriu el polinomi amb ' +
      '<code>^</code> i sense espais (<code>x^4-3x^3+5x-4</code>) i en l\'altra casella el nombre <b>a</b>. ' +
      'Recorda: per al divisor $x + 3$ cal escriure <code>-3</code>.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^4-3x^3+5x-4', ancho: '22rem' },
      { id: 'a', type: 'text', label: 'Valor de a', value: '-3', ancho: '10rem' },
      {
        type: 'presets', list: [
          { label: 'x⁴−3x³+5x−4 en a = −3', apply: function (c) { c.p.value = 'x^4-3x^3+5x-4'; c.a.value = '-3'; } },
          { label: '−3x³+7x²+2x+4 en a = 5', apply: function (c) { c.p.value = '-3x^3+7x^2+2x+4'; c.a.value = '5'; } },
          { label: 'x³+2x−5 en a = 3', apply: function (c) { c.p.value = 'x^3+2x-5'; c.a.value = '3'; } },
          { label: '2x³−3x²−11x+6 en a = 1/2', apply: function (c) { c.p.value = '2x^3-3x^2-11x+6'; c.a.value = '1/2'; } },
          { label: 'x³−4x²+5x−2 en a = 1', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; c.a.value = '1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var a = S.fraccionTxt(v.a, 'El valor de a');
        var ev = S.pEval(p, a);
        var rf = S.ruffini(p, a);

        var h = S.expr('Camí 1 · substituir', 'P\\left(' + a.tex(true) + '\\right) = ' + ev.valor.tex(true));
        h += S.ruffiniHTML(p, a, {
          cap: 'Camí 2: Ruffini. L\'última casella de la fila de sota és el residu.'
        });
        h += S.expr('Camí 2 · dividir', 'R = ' + rf.resto.tex(true));

        var coincide = rf.resto.cmp(ev.valor) === 0;
        h += '<p>' + S.badge(coincide ? 'P(a) = R' : 'no coincideixen', coincide ? 'si' : 'no') +
          ' Això no és casualitat: de la identitat ' +
          '$P(x) = \\left(' + divisorTex(a) + '\\right)\\cdot C(x) + R$, en substituir $x = ' + a.tex(true) + '$ ' +
          'el primer sumand s\'anul·la perquè el parèntesi val 0, i queda $P\\left(' + a.tex(true) + '\\right) = R$.</p>';

        var filas = [], acu = [];
        ev.pasos.forEach(function (c, i) { acu.push([String(i), K(c.tex(true)), K(rf.baja[i].tex(true))]); });
        filas = acu;
        h += S.tabla(['Columna', 'Acumulat en substituir (Horner)', 'Fila de sota del Ruffini'], filas);
        h += '<p>Les dues columnes són idèntiques: la regla de Ruffini <b>és</b> el mètode d\'Horner d\'avaluar un ' +
          'polinomi. Per això una sola taula et dona alhora el valor numèric, el residu i el quocient.</p>';

        h += S.expr('Conseqüència (teorema del factor)',
          '\\left(' + divisorTex(a) + '\\right) \\text{ divideix } P(x) \\iff P\\left(' + a.tex(true) + '\\right) = 0');
        h += '<p>' + S.badge(rf.resto.n === 0n ? 'x = ' + a.txt() + ' és arrel de P(x)' : 'x = ' + a.txt() + ' no és arrel de P(x)',
          rf.resto.n === 0n ? 'si' : 'no') +
          ' ' + (rf.resto.n === 0n
            ? 'La divisió és exacta i $P(x) = \\left(' + divisorTex(a) + '\\right)\\left(' + T(rf.cociente) + '\\right)$.'
            : 'Com que el residu val ' + K(rf.resto.tex(true)) + ' i no és 0, el binomi no és factor de $P(x)$.') + '</p>';
        return h;
      });
  };

  /* ---------------- 4.4 ruffiniEncadenado -------------------------- */
  R.ruffiniEncadenado = function (node) {
    S.shell(node, 'Ruffini encadenat',
      'Aplica Ruffini una vegada i una altra sobre el quocient que va sortint, fins a esgotar les arrels racionals. ' +
      'Escriu el polinomi amb <code>^</code> i sense espais: <code>x^4-2x^3-x^2+4x-2</code>. ' +
      'També admet productes com <code>(x-1)^2(x+3)</code>.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^4-2x^3-x^2+4x-2', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x⁴−2x³−x²+4x−2', apply: function (c) { c.p.value = 'x^4-2x^3-x^2+4x-2'; } },
          { label: 'x³−4x²+5x−2', apply: function (c) { c.p.value = 'x^3-4x^2+5x-2'; } },
          { label: '2x³+3x²−11x−6', apply: function (c) { c.p.value = '2x^3+3x^2-11x-6'; } },
          { label: 'x⁴−1', apply: function (c) { c.p.value = 'x^4-1'; } },
          { label: 'x⁵−x⁴−2x³', apply: function (c) { c.p.value = 'x^5-x^4-2x^3'; } },
          { label: 'x²+x+1 · sense arrels', apply: function (c) { c.p.value = 'x^2+x+1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'el polinomi P(x)', 6);
        var q = p, tandas = 0, extraidas = [], h = '';
        h += S.expr('Polinomi de partida', T(p));

        while (S.pGrado(q) > 0 && tandas < 8) {
          var cand = S.candidatosRaiz(q), hallada = null;
          for (var i = 0; i < cand.length; i++) {
            if (S.ruffini(q, cand[i]).resto.n === 0n) { hallada = cand[i]; break; }
          }
          if (!hallada) break;
          var rf = S.ruffini(q, hallada);
          tandas++;
          h += S.paso(tandas, 'Provo amb ' + K('x = ' + hallada.tex(true)) + ': el residu surt 0, així que ' +
            K(divisorTex(hallada)) + ' és factor.' + S.ruffiniHTML(q, hallada, { cap: '' }) +
            '<p>Nou polinomi amb el qual seguir: ' + K(T(rf.cociente)) + '</p>');
          extraidas.push(hallada);
          q = rf.cociente;
        }

        if (!extraidas.length) {
          h += '<p>' + S.badge('cap arrel racional', 'no') +
            ' Cap candidat $\\dfrac{p}{q}$ anul·la el polinomi, de manera que Ruffini no es pot començar: ' +
            'aquest polinomi no té factors de grau 1 amb coeficients racionals.</p>';
          return h;
        }

        var factores = extraidas.map(function (a) { return '\\left(' + divisorTex(a) + '\\right)'; }).join('');
        var restoTex = S.pGrado(q) > 0 ? '\\left(' + T(q) + '\\right)' : (S.pIgual(q, S.UNO()) ? '' : T(q));
        h += S.expr('Factorització obtinguda', T(p) + ' = ' + factores + restoTex);
        h += '<p>S\'han extret ' + K(String(extraidas.length)) + ' factors de grau 1, un per cada arrel racional ' +
          'comptada amb la seva multiplicitat: ' + S.kvs(extraidas.map(function (a) { return K('x = ' + a.tex(true)); })) + '</p>';
        if (S.pGrado(q) > 0) {
          h += '<p>El que queda, ' + K(T(q)) + ', ja no té arrels racionals' +
            (S.pGrado(q) === 2 ? ': si vols saber si té arrels reals, resol l\'equació de segon grau amb la fórmula habitual.' : '.') +
            ' Aquí és on Ruffini s\'atura.</p>';
        } else {
          h += '<p>El procés ha acabat amb un quocient constant: el polinomi s\'ha descompost completament ' +
            'en factors de grau 1, per tant totes les seves arrels són racionals.</p>';
        }
        return h;
      });
  };

  /* ---------------- 4.5 ruffiniAxB --------------------------------- */
  R.ruffiniAxB = function (node) {
    S.shell(node, 'Ruffini amb divisor ax − b',
      'Ruffini només serveix tal qual per a divisors $x - a$. Aquí es fa l\'adaptació per a divisors de grau 1 ' +
      'qualssevol. Escriu el polinomi amb <code>^</code> i sense espais (<code>x^4-5x^2-2x-1</code>) i el ' +
      'divisor complet amb el seu coeficient (<code>2x-5</code>, <code>3x+1</code>).',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^4-5x^2-2x-1', ancho: '22rem' },
      { id: 'd', type: 'text', label: 'Divisor de grau 1', value: '2x-5', ancho: '12rem' },
      {
        type: 'presets', list: [
          { label: 'x⁴−5x²−2x−1 ÷ (2x−5)', apply: function (c) { c.p.value = 'x^4-5x^2-2x-1'; c.d.value = '2x-5'; } },
          { label: '3x⁴−2x³+5x²+4x−1 ÷ (2x+1)', apply: function (c) { c.p.value = '3x^4-2x^3+5x^2+4x-1'; c.d.value = '2x+1'; } },
          { label: 'x³+2x²+5x+7 ÷ (2x+3)', apply: function (c) { c.p.value = 'x^3+2x^2+5x+7'; c.d.value = '2x+3'; } },
          { label: '2x²−3x+1 ÷ (2x−1) · exacta', apply: function (c) { c.p.value = '2x^2-3x+1'; c.d.value = '2x-1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'el polinomi P(x)', 6);
        var d = P(v.d, 'x', 'el divisor');
        if (S.pGrado(d) !== 1) {
          throw Error('El divisor ha de ser de grau 1, del tipus ax + b. Escriu per exemple 2x-5 o 3x+1.');
        }
        var A = S.pLider(d), B = S.pIndep(d);
        var raiz = B.opuesto().entre(A);          /* raíz del divisor: ax + b = 0 */
        var Q = S.pEscala(p, F0(1).entre(A));     /* P(x)/a */
        var rf = S.ruffini(Q, raiz);
        var restoReal = rf.resto.por(A);
        var D = S.pDiv(p, d);

        var h = S.expr('Divisor', T(d) + ' = ' + A.tex(true) + '\\left(x ' +
          (raiz.n < 0n ? '+ ' + new Frac(-raiz.n, raiz.d).tex(true) : '- ' + raiz.tex(true)) + '\\right)');
        h += S.paso(1, 'Escric el divisor com a ' + K(A.tex(true) + '\\left(' + divisorTex(raiz) + '\\right)') +
          '. La seva arrel és ' + K('x = ' + raiz.tex(true)) + '.');
        h += S.paso(2, 'Divideixo tots els coeficients de $P(x)$ entre ' + K(A.tex(true)) + ': ' +
          KD('\\dfrac{P(x)}{' + A.tex(true) + '} = ' + T(Q)));
        h += S.paso(3, 'Aplico Ruffini a aquest polinomi amb l\'arrel ' + K(raiz.tex(true)) + ':' +
          S.ruffiniHTML(Q, raiz, { cap: '' }));
        h += S.paso(4, 'El <b>quocient</b> que surt ja és el correcte: ' + K(T(rf.cociente)) +
          '. El <b>residu</b>, en canvi, ha sortit dividit entre ' + K(A.tex(true)) +
          ', així que cal multiplicar-lo: ' + K(rf.resto.tex(true) + ' \\cdot ' + (A.n < 0n ? '\\left(' + A.tex(true) + '\\right)' : A.tex(true)) + ' = ' + restoReal.tex(true)));

        h += S.expr('Quocient', T(rf.cociente));
        h += S.expr('Residu', restoReal.tex(true));

        var ok = S.pIgual(D.q, rf.cociente) && S.pIgual(D.r, [restoReal]);
        h += '<p>' + S.badge(ok ? 'coincideix amb la divisió llarga' : 'revisa les dades', ok ? 'si' : 'no') +
          ' La divisió llarga dona quocient ' + K(T(D.q)) + ' i residu ' + K(T(D.r)) + '.</p>';
        h += '<p>Per què funciona: de $P(x) = C(x)\\left(' + T(d) + '\\right) + R$ se\'n dedueix ' +
          '$\\dfrac{P(x)}{' + A.tex(true) + '} = C(x)\\left(' + divisorTex(raiz) + '\\right) + \\dfrac{R}{' + A.tex(true) + '}$. ' +
          'En aplicar Ruffini a l\'esquerra, obtens $C(x)$ intacte i el residu reduït a la ' +
          (A.txt() === '2' ? 'mitad' : 'fracció $\\dfrac{R}{' + A.tex(true) + '}$') + '.</p>';
        h += '<p>Per a saber si ' + K(T(d)) + ' és factor de $P(x)$ n\'hi ha prou amb el valor numèric: ' +
          K('P\\left(' + raiz.tex(true) + '\\right) = ' + S.pEval(p, raiz).valor.tex(true)) +
          '. ' + (restoReal.n === 0n ? 'Val 0, així que la divisió és exacta.' : 'No val 0, així que la divisió no és exacta.') + '</p>';
        return h;
      });
  };

  /* ==================================================================
     APARTADO 5 · RAÍCES DE UN POLINOMIO
     ================================================================== */

  /* ---------------- 5.1 raicesEnteras ------------------------------ */
  R.raicesEnteras = function (node) {
    S.shell(node, 'Cercador d\'arrels enteres',
      'Prova els divisors del terme independent, que són els únics candidats a arrel entera. ' +
      'Escriu el polinomi amb <code>^</code> i sense espais: <code>2x^3+3x^2-11x-6</code>. ' +
      'També admet productes com <code>x(x-2)^2</code>.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '2x^3+3x^2-11x-6', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '2x³+3x²−11x−6', apply: function (c) { c.p.value = '2x^3+3x^2-11x-6'; } },
          { label: '7x³−23x²+2x+6', apply: function (c) { c.p.value = '7x^3-23x^2+2x+6'; } },
          { label: 'x³−x²−2x+2', apply: function (c) { c.p.value = 'x^3-x^2-2x+2'; } },
          { label: 'x⁴−4x³+4x²−4x+3', apply: function (c) { c.p.value = 'x^4-4x^3+4x^2-4x+3'; } },
          { label: 'x⁴+2x³−3x²−6x', apply: function (c) { c.p.value = 'x^4+2x^3-3x^2-6x'; } },
          { label: 'x²+4 · sense arrels reals', apply: function (c) { c.p.value = 'x^2+4'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var E = S.pEntero(p).p;                 /* versión de coeficientes enteros */
        var a0 = S.pIndep(E), an = S.pLider(E);
        var h = S.expr('Polinomi', T(p));

        var kx = 0, tmp = E;
        while (tmp.length > 1 && tmp[kx] && tmp[kx].n === 0n) { kx++; }
        var indepNoNulo = kx > 0 ? E[kx] : a0;

        h += S.kvs([
          K('\\text{grau} = ' + S.pGradoTxt(p)),
          K('a_0 = ' + a0.tex(true)),
          K('a_n = ' + an.tex(true))
        ]);

        if (kx > 0) {
          h += '<p>El terme independent és 0, així que es pot treure factor comú ' + K(kx === 1 ? 'x' : 'x^{' + kx + '}') +
            ' i ' + K('x = 0') + ' ja és arrel (amb multiplicitat ' + K(String(kx)) + '). Els altres candidats surten del ' +
            'següent coeficient no nul, ' + K(indepNoNulo.tex(true)) + '.</p>';
        }

        var divs = S.divisores(Number(indepNoNulo.n));
        h += '<p>Divisors positius de ' + K(String(indepNoNulo.n < 0n ? -indepNoNulo.n : indepNoNulo.n)) + ': ' +
          S.kvs(divs.map(function (d) { return K(String(d)); })) +
          ' Amb els dos signes, els candidats enters són ' +
          divs.map(function (d) { return K('\\pm ' + d); }).join(', ') + '.</p>';

        var cand = S.candidatosRaiz(p).filter(function (c) { return c.esEntero(); });
        /* se prueban todos; en la tabla se muestran los primeros y las raíces */
        var ocultos = Math.max(0, cand.length - 24);
        if (ocultos) cand.sort(function (a, b) { return Math.abs(a.val()) - Math.abs(b.val()) || b.val() - a.val(); });
        if (ocultos) cand = cand.slice(0, 24).concat(cand.slice(24).filter(function (c) { return S.pEval(p, c).valor.n === 0n; }));
        var filas = [], raices = [];
        cand.forEach(function (c) {
          var val = S.pEval(p, c).valor;
          var esRaiz = val.n === 0n;
          if (esRaiz) raices.push(c);
          filas.push({
            clase: esRaiz ? 'pol-fila-si' : '',
            celdas: [K('x = ' + c.tex(true)),
              K('P\\left(' + c.tex(true) + '\\right) = ' + val.tex(true)),
              S.badge(esRaiz ? 'és arrel' : 'no és arrel', esRaiz ? 'si' : 'no'),
              esRaiz ? K('\\left(' + divisorTex(c) + '\\right) \\text{ és factor}') : '—']
          });
        });
        h += S.tabla(['Candidat', 'Valor numèric', 'Anul·la el polinomi?', 'Conseqüència'], filas);
        if (ocultos) h += '<p class="ap-note">' + 'S’han provat tots els candidats; a la taula hi surten els primers i els que són arrel.' + '</p>';

        raices.sort(function (a, b) { return a.val() - b.val(); });
        if (raices.length) {
          h += '<p>' + S.badge('arrels enteres trobades', 'si') + ' ' +
            S.kvs(raices.map(function (r) { return K('x = ' + r.tex(true)); })) + '</p>';
        } else {
          h += '<p>' + S.badge('cap arrel entera', 'no') +
            ' Cap divisor del terme independent no anul·la el polinomi. Pot ser que tingui arrels ' +
            'fraccionàries, irracionals o cap arrel real.</p>';
        }
        h += '<p>Fixa\'t que la llista de candidats és <b>finita</b>: això és el que fa útil el criteri. ' +
          'Tota arrel entera $r$ divideix el terme independent (escrivint $P(r)=0$ i aïllant $a_0$ es veu que $a_0$ ' +
          'és múltiple de $r$), així que fora de la llista no n’hi pot haver cap.</p>';
        return h;
      });
  };

  /* ---------------- 5.2 raizRacionalPQ ----------------------------- */
  R.raizRacionalPQ = function (node) {
    S.shell(node, 'Criteri de l\'arrel racional',
      'Quan el coeficient principal no és $\\pm 1$ apareixen candidats fraccionaris $\\dfrac{p}{q}$: ' +
      '$p$ divisor del terme independent i $q$ divisor del coeficient principal. Escriu el polinomi amb ' +
      '<code>^</code> i sense espais: <code>2x^4-7x^3+11x^2-4x-3</code>.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '2x^4-7x^3+11x^2-4x-3', ancho: '26rem' },
      {
        type: 'presets', list: [
          { label: '2x⁴−7x³+11x²−4x−3', apply: function (c) { c.p.value = '2x^4-7x^3+11x^2-4x-3'; } },
          { label: '2x³−3x²−11x+6', apply: function (c) { c.p.value = '2x^3-3x^2-11x+6'; } },
          { label: '6x²−x−2', apply: function (c) { c.p.value = '6x^2-x-2'; } },
          { label: '5x⁴−3x²+2x+2', apply: function (c) { c.p.value = '5x^4-3x^2+2x+2'; } },
          { label: '4x²−1', apply: function (c) { c.p.value = '4x^2-1'; } },
          { label: 'x³−2 · arrel irracional', apply: function (c) { c.p.value = 'x^3-2'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p);
        var E = S.pEntero(p).p;
        var a0 = S.pIndep(E), an = S.pLider(E);
        var n0 = Number(a0.n < 0n ? -a0.n : a0.n), nn = Number(an.n < 0n ? -an.n : an.n);
        var h = S.expr('Polinomi amb coeficients enters', T(E));
        if (!S.pIgual(E, p)) {
          h += '<p>Els coeficients de partida no eren enters: s\'ha multiplicat pel mínim comú múltiple dels ' +
            'denominadors. Això no canvia les arrels, perquè multiplicar per un nombre no nul no crea ni destrueix zeros.</p>';
        }
        var Dp = n0 === 0 ? [1] : S.divisores(n0);
        var Dq = S.divisores(nn);
        h += S.tabla(['Paper', 'Coeficient', 'Divisors positius'], [
          ['Numerador p', K('a_0 = ' + a0.tex(true)), S.kvs(Dp.map(function (d) { return K(String(d)); }))],
          ['Denominador q', K('a_n = ' + an.tex(true)), S.kvs(Dq.map(function (d) { return K(String(d)); }))]
        ]);
        h += S.expr('Candidats', 'x = \\pm\\dfrac{p}{q},\\quad p \\mid ' + n0 + ',\\quad q \\mid ' + nn);

        var cand = S.candidatosRaiz(p);
        var recorte = false;
        if (cand.length > 26) { cand = cand.slice(0, 26); recorte = true; }
        var filas = [], raices = [];
        cand.forEach(function (c) {
          var val = S.pEval(p, c).valor;
          var esRaiz = val.n === 0n;
          if (esRaiz) raices.push(c);
          filas.push([K(c.tex(true)),
            c.esEntero() ? 'enter' : 'fraccionario',
            K('P\\left(' + c.tex(true) + '\\right) = ' + val.tex(true)),
            S.badge(esRaiz ? 'arrel' : 'no', esRaiz ? 'si' : 'no')]);
        });
        h += S.tabla(['Candidat ' + K('\\frac{p}{q}'), 'Tipus', 'Valor numèric', 'Arrel?'], filas);
        if (recorte) h += '<p>Es mostren els 26 primers candidats ordenats de menor a major.</p>';

        if (raices.length) {
          h += '<p>' + S.badge('arrels racionals', 'si') + ' ' +
            S.kvs(raices.map(function (r) { return K('x = ' + r.tex(true)); })) +
            ' Cadascuna aporta un factor: ' +
            K(raices.map(function (r) { return '\\left(' + divisorTex(r) + '\\right)'; }).join('')) + '</p>';
        } else {
          h += '<p>' + S.badge('cap arrel racional', 'no') +
            ' El polinomi pot tenir arrels reals, però llavors seran irracionals: no hi ha cap fracció que l\'anul·li.</p>';
        }
        h += '<p>Observa el paper del coeficient principal: si val ' + K('\\pm 1') + ', només pot ser $q = 1$ ' +
          '(o $-1$) i totes les arrels racionals són forçosament enteres. Quan $a_n$ creix, la llista de candidats s’allarga.</p>';
        return h;
      });
  };

  /* ---------------- 5.3 multiplicidadGrafica ----------------------- */
  R.multiplicidadGrafica = function (node) {
    S.shell(node, 'Multiplicitat i forma de la gràfica',
      'Escriu el polinomi en forma factoritzada o desenvolupada, amb <code>^</code> i sense espais: ' +
      '<code>(x-1)^2(x+2)</code> o <code>x^3-3x+2</code>. L\'applet detecta cada arrel racional, la seva ' +
      'multiplicitat i dibuixa la corba.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: '(x-1)^2(x+2)', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: '(x−1)²(x+2) · rebot i tall', apply: function (c) { c.p.value = '(x-1)^2(x+2)'; } },
          { label: '(x+1)(x−1)(x−2) · tres talls', apply: function (c) { c.p.value = '(x+1)(x-1)(x-2)'; } },
          { label: '(x−1)³ · tall suau', apply: function (c) { c.p.value = '(x-1)^3'; } },
          { label: 'x²(x−2)² · dos rebots', apply: function (c) { c.p.value = 'x^2(x-2)^2'; } },
          { label: '−(x+2)(x−1)² · líder negatiu', apply: function (c) { c.p.value = '-(x+2)(x-1)^2'; } },
          { label: 'x²+1 · sense talls', apply: function (c) { c.p.value = 'x^2+1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'el polinomi P(x)', 6);
        var Fz = S.factorizaPol(p);
        var lista = [];
        if (Fz.xk) lista.push({ raiz: F0(0), mult: Fz.xk });
        (Fz.lineales || []).forEach(function (L) { lista.push({ raiz: L.raiz, mult: L.mult }); });
        lista.sort(function (a, b) { return a.raiz.val() - b.raiz.val(); });

        var h = S.expr('Polinomi desenvolupat', T(p));
        h += S.expr('Forma factoritzada', S.factorizaTexPol(Fz));

        if (!lista.length) {
          h += '<p>' + S.badge('sense arrels racionals', 'no') +
            ' La gràfica d\'aquest polinomi no talla l\'eix X en cap punt de coordenada racional.</p>';
          h += graficaPol(p, [], 'La corba no toca l\'eix X en cap arrel racional.');
          return h;
        }

        var filas = lista.map(function (L) {
          var par = L.mult % 2 === 0;
          return [K('x = ' + L.raiz.tex(true)),
            K(S.potTex(S.factorLinTex(L.raiz), L.mult)),
            String(L.mult),
            par ? 'parella' : 'senar',
            S.badge(par ? 'rebot (toca i torna)' : 'tall (travessa)', par ? 'info' : 'si'),
            par ? 'no canvia de signe' : 'canvia de signe'];
        });
        h += S.tabla(['Arrel', 'Factor', 'Multiplicitat', 'Paritat', 'Comportament', 'Signe de P(x)'], filas);

        var suma = lista.reduce(function (s, L) { return s + L.mult; }, 0);
        h += '<p>La suma de les multiplicitats de les arrels racionals és ' + K(String(suma)) +
          ' i el grau del polinomi és ' + K(String(S.pGrado(p))) + '. ' +
          (suma === S.pGrado(p)
            ? 'Coincideixen: totes les arrels són racionals i el polinomi es descompon del tot en factors de grau 1.'
            : 'La diferència, ' + K(String(S.pGrado(p) - suma)) + ', correspon a factors sense arrels racionals.') + '</p>';

        h += graficaPol(p, lista,
          'Cada arrel està marcada sobre l\'eix X. Fixa\'t en la diferència entre travessar i rebotar.');
        h += '<p>Raó: a prop d\'una arrel $a$ de multiplicitat $m$ es pot escriure $P(x) = (x-a)^m\\,Q(x)$ amb ' +
          '$Q(a) \\neq 0$. El factor $(x-a)^m$ canvia de signe en passar per $a$ només si $m$ és senar; si $m$ és parell ' +
          'no és mai negatiu i la corba es queda al mateix costat de l’eix.</p>';
        return h;
      });
  };

  /* ---------------- 5.4 constructorRaices -------------------------- */
  R.constructorRaices = function (node) {
    S.shell(node, 'Construir un polinomi a partir de les seves arrels',
      'Escriu les arrels separades per espais; repeteix una arrel per donar-li multiplicitat. S\'admeten enters ' +
      'i fraccions: <code>2 -1 1/2</code> o <code>1 1 -3</code>. A l\'altra casella tria el coeficient ' +
      'principal $k$ (un enter diferent de 0).',
      [{ id: 'r', type: 'text', label: 'Arrels', value: '2 -1 1/2', ancho: '18rem' },
      { id: 'k', type: 'number', label: 'Coeficient principal k', value: 1, min: -6, max: 6, step: 1 },
      {
        type: 'presets', list: [
          { label: 'arrels 2, −1, 1/2', apply: function (c) { c.r.value = '2 -1 1/2'; c.k.value = 1; } },
          { label: 'arrel doble: 1, 1, −3', apply: function (c) { c.r.value = '1 1 -3'; c.k.value = 1; } },
          { label: '0, 2, −2 amb k = 3', apply: function (c) { c.r.value = '0 2 -2'; c.k.value = 3; } },
          { label: 'arrel triple: −1, −1, −1', apply: function (c) { c.r.value = '-1 -1 -1'; c.k.value = 1; } },
          { label: '1/2, 1/2 amb k = 4', apply: function (c) { c.r.value = '1/2 1/2'; c.k.value = 4; } },
          { label: 'k negatiu: 3, −1 amb k = −2', apply: function (c) { c.r.value = '3 -1'; c.k.value = -2; } }
        ]
      }],
      function (v) {
        var raices = leeRaices(v.r, 5);
        var k = S.entero(v.k, -6, 6, 'El coeficient principal');
        if (k === 0) throw Error('El coeficient principal no pot ser 0: llavors no hi hauria polinomi, sinó el polinomi nul.');

        var p = S.pDe([F0(k)]);
        raices.forEach(function (a) { p = S.pMult(p, binomio(a)); });

        /* recuento de multiplicidades */
        var mapa = [];
        raices.forEach(function (a) {
          var y = null;
          mapa.forEach(function (m) { if (m.raiz.cmp(a) === 0) y = m; });
          if (y) y.mult++; else mapa.push({ raiz: a, mult: 1 });
        });
        mapa.sort(function (a, b) { return a.raiz.val() - b.raiz.val(); });

        var factores = mapa.map(function (m) {
          return S.potTex('\\left(' + divisorTex(m.raiz) + '\\right)', m.mult);
        }).join('');
        var h = S.expr('Forma factoritzada', 'P(x) = ' + (k === 1 ? '' : (k === -1 ? '-' : k + '\\,')) + factores);
        h += S.expr('Forma desenvolupada', 'P(x) = ' + T(p));

        var filas = mapa.map(function (m) {
          return [K('x = ' + m.raiz.tex(true)), String(m.mult),
            K('P\\left(' + m.raiz.tex(true) + '\\right) = ' + S.pEval(p, m.raiz).valor.tex(true)),
            m.mult % 2 === 0 ? 'rebote' : 'corte'];
        });
        h += S.tabla(['Arrel', 'Multiplicitat', 'Comprovació', 'A la gràfica'], filas);

        h += S.kvs([
          K('\\text{grau} = ' + S.pGrado(p)),
          K('a_n = ' + S.pLider(p).tex(true)),
          K('a_0 = ' + S.pIndep(p).tex(true))
        ]);
        h += '<p>El grau és igual al nombre d\'arrels comptades amb la seva multiplicitat, i el terme independent val ' +
          K('P(0) = ' + S.pIndep(p).tex(true)) + '. Canviar $k$ estira o reflecteix la corba, però <b>no mou les arrels</b>: ' +
          'els punts de tall amb l\'eix X són els mateixos.</p>';

        h += graficaPol(p, mapa, 'Els punts vermells i morats són les arrels que has triat.');
        h += '<p>Qualsevol altre polinomi <b>del mateix grau</b> amb aquestes arrels i multiplicitats és aquest multiplicat ' +
          'per un nombre: les arrels determinen el polinomi llevat del coeficient principal.</p>';
        return h;
      });
  };

  /* ---------------- 5.5 vieteNumerico ------------------------------ */
  R.vieteNumerico = function (node) {
    S.shell(node, 'Relacions de Cardano-Viète',
      'Comprova numèricament que la suma i el producte de les arrels es llegeixen en els coeficients. ' +
      'Escriu el polinomi amb <code>^</code> i sense espais: <code>x^3-6x^2+11x-6</code>. ' +
      'També admet productes com <code>(x-1)(x-2)(x-3)</code>.',
      [{ id: 'p', type: 'text', label: 'Polinomi P(x)', value: 'x^3-6x^2+11x-6', ancho: '24rem' },
      {
        type: 'presets', list: [
          { label: 'x³−6x²+11x−6', apply: function (c) { c.p.value = 'x^3-6x^2+11x-6'; } },
          { label: 'x²−5x+6', apply: function (c) { c.p.value = 'x^2-5x+6'; } },
          { label: '2x²−8x+6 · líder 2', apply: function (c) { c.p.value = '2x^2-8x+6'; } },
          { label: '(x−1)²(x+2) · arrel doble', apply: function (c) { c.p.value = '(x-1)^2(x+2)'; } },
          { label: 'x²−2 · arrels irracionals', apply: function (c) { c.p.value = 'x^2-2'; } },
          { label: 'x²+x+1 · arrels no reals', apply: function (c) { c.p.value = 'x^2+x+1'; } }
        ]
      }],
      function (v) {
        var p = leePol(v.p, 'el polinomi P(x)', 6);
        var n = S.pGrado(p);
        if (n < 1) throw Error('Escriu un polinomi de grau 1 o superior: un nombre tot sol no té arrels. Exemple: x^2-5x+6');
        var an = S.pLider(p), an1 = p[n - 1] || F0(0), a0 = S.pIndep(p);

        var teoSuma = an1.entre(an).opuesto();
        var teoProd = a0.entre(an);
        if (n % 2 === 1) teoProd = teoProd.opuesto();

        var h = S.expr('Polinomi', T(p) + '\\quad (\\text{grau } ' + n + ')');
        h += S.expr('El que prediuen les relacions',
          '\\sum x_i = -\\dfrac{a_{n-1}}{a_n} = ' + teoSuma.tex(true) +
          '\\qquad \\prod x_i = (-1)^{' + n + '}\\dfrac{a_0}{a_n} = ' + teoProd.tex(true));

        var RR = S.raicesRacionales(p), lista = [], filas = [];
        RR.raices.forEach(function (r) {
          for (var i = 0; i < r.mult; i++) lista.push(r.raiz);
          filas.push([K('x = ' + r.raiz.tex(true)), 'racional', String(r.mult)]);
        });
        var resto = RR.resto, exacto = true, sumaRes = F0(0), prodRes = F0(1), aviso = '';

        if (S.pGrado(resto) === 1) {
          var rr = S.pIndep(resto).entre(S.pLider(resto)).opuesto();
          lista.push(rr);
          filas.push([K('x = ' + rr.tex(true)), 'racional', '1']);
        } else if (S.pGrado(resto) === 2) {
          var A = S.pLider(resto), Bc = resto[1], Cc = S.pIndep(resto);
          sumaRes = Bc.entre(A).opuesto();
          prodRes = Cc.entre(A);
          var disc = Bc.por(Bc).menos(F0(4).por(A).por(Cc));
          var tipo = disc.val() > 0 ? 'irracionals conjugades' : (disc.val() === 0 ? 'racional doble' : 'no reals (complexes conjugades)');
          filas.push([K('\\text{arrels de } ' + T(resto)), tipo, '2']);
          aviso = 'Del factor ' + K(T(resto)) + ' no cal calcular les arrels una a una: la seva suma val ' +
            K(sumaRes.tex(true)) + ' i el seu producte ' + K(prodRes.tex(true)) +
            ', perquè les relacions també s\'apliquen a aquest factor de grau 2. Són ' + tipo + '.';
        } else if (S.pGrado(resto) > 2) {
          exacto = false;
        }

        h += S.tabla(['Arrel o factor', 'Tipus', 'Multiplicitat'], filas);
        if (aviso) h += '<p>' + aviso + '</p>';

        if (!exacto) {
          h += '<p>' + S.badge('comprovació parcial', 'info') +
            ' Queda el factor ' + K(T(resto)) + ', de grau superior a 2, les arrels del qual no sabem calcular a mà. ' +
            'Les relacions continuen sent certes: parlen de <b>totes</b> les arrels, comptant les no reals.</p>';
          return h;
        }

        var suma = sumaFrac(lista).mas(sumaRes);
        var prod = prodFrac(lista).por(prodRes);
        var okS = suma.cmp(teoSuma) === 0, okP = prod.cmp(teoProd) === 0;

        h += S.tabla(['Relació', 'Calculat amb les arrels', 'Llegit en els coeficients', 'Coincideix?'], [
          ['Suma', K(suma.tex(true)), K('-\\dfrac{a_{n-1}}{a_n} = ' + teoSuma.tex(true)), S.badge(okS ? 'sí' : 'no', okS ? 'si' : 'no')],
          ['Producte', K(prod.tex(true)), K('(-1)^{' + n + '}\\dfrac{a_0}{a_n} = ' + teoProd.tex(true)), S.badge(okP ? 'sí' : 'no', okP ? 'si' : 'no')]
        ]);
        h += '<p>D\'on surt: si $x_1, \\ldots, x_n$ són totes les arrels, llavors ' +
          '$P(x) = a_n (x - x_1)\\cdots(x - x_n)$. En desenvolupar aquest producte, el coeficient de $x^{n-1}$ és ' +
          '$-a_n(x_1 + \\cdots + x_n)$ i el terme independent és $a_n(-1)^n x_1 \\cdots x_n$. Igualant amb els ' +
          'coeficients de $P(x)$ surten les dues relacions.</p>';
        h += '<p>Ús pràctic: serveixen de <b>control d\'errors</b>. Si buscaves dos nombres que sumin ' +
          K(teoSuma.tex(true)) + ' i multipliquin ' + K(teoProd.tex(true)) + ' i les teves arrels no compleixen això, ' +
          'la factorització està malament.</p>';
        return h;
      });
  };

  S.extraB = true;
})();
