/* =====================================================================
   eq-applets-b.js · Módulo B del Tema 3 Ecuaciones e inecuaciones
   Applets de ecuaciones racionales, radicales (irracionales),
   polinómicas por factorización (Ruffini, raíces racionales,
   producto nulo), logarítmicas y exponenciales.

   Claves registradas (14):
     racionalLab      laboratorio de ecuación racional con dominio
     racionalMcm      resolución por m.c.m. de tres fracciones
     elevarCuadrado   por qué elevar al cuadrado crea soluciones falsas
     radicalCheck     resolutor de √A = B con tabla de comprobación
     radicalDoble     ecuación con dos radicales, dos elevaciones
     productoNulo     principio del producto nulo, factor a factor
     ruffiniLab       Ruffini interactivo y teorema del resto
     raicesCandidatas divisores del término independiente
     factorizaTotal   factorización completa paso a paso
     logPropiedades   verificador de las propiedades del logaritmo
     logResolutor     ecuación logarítmica con dominio y descartes
     expoResolutor    exponencial: vía exacta y vía logarítmica
     expoCambioVar    cambio de variable t = a^x
     expoModelos      interés compuesto, población y desintegración

   Depende de eq-applets.js (window.EQ). Se carga después.
   ===================================================================== */
(function () {
  'use strict';
  var S = window.EQ;
  if (!S) { console.error('[equacions] eq-applets-b.js sense nucli'); return; }
  var R = S.registry, K = S.K, KD = S.KD, F = S.Frac, T = S.pTex, COL = S.COL;

  /* ==================================================================
     0 · utilidades locales del módulo
     ================================================================== */

  /* Botones de escenario a partir de una lista { txt, tip, set } */
  function chips(list) {
    return {
      type: 'presets',
      list: list.map(function (p) {
        return {
          label: p.txt, title: p.tip || '',
          apply: function (ctl) {
            Object.keys(p.set).forEach(function (k) {
              var el = ctl[k];
              if (!el) return;
              if (el.type === 'checkbox') el.checked = !!p.set[k];
              else el.value = String(p.set[k]);
              var sig = el.nextSibling;
              if (sig && sig.className === 'mx-mono') sig.textContent = String(p.set[k]).replace('.', ',');
            });
          }
        };
      })
    };
  }

  /* Envoltorio: cualquier error se muestra como aviso, nunca rompe nada */
  function safe(fn) {
    return function (v, ctl, out, api) {
      try {
        return fn(v, ctl, out, api);
      } catch (e) {
        var m = (e && e.message) ? e.message : 'No he pogut calcular amb aquestes dades.';
        return '<div class="mx-bad">' + S.esc(m) + '</div>';
      }
    };
  }

  /* Cadena de transformaciones equivalentes: filas [rótulo, tex, clase] */
  function cadena(filas) {
    var h = '<div class="eq-cadena">';
    filas.forEach(function (f) {
      if (!f) return;
      /* si el rótulo lleva una fórmula (empieza en la primera barra invertida), se compone con KaTeX */
      var m = String(f[0]).match(/^([^\\]*)(\\.*)$/);
      h += '<div class="eq-fila ' + (f[2] || '') + '">' +
        '<span class="eq-rot">' + (m ? S.esc(m[1]) + K(m[2]) : S.esc(f[0])) + '</span>' +
        '<span class="eq-mat">' + K(f[1]) + '</span></div>';
    });
    return h + '</div>';
  }

  /* Números seguros: nunca imprimen NaN ni cosas raras */
  function num(x, d) {
    return Number.isFinite(x) ? S.kf(x, d === undefined ? 3 : d) : '\\text{no definit}';
  }
  function ntxt(x, d) {
    return Number.isFinite(x) ? S.nc(x, d === undefined ? 3 : d) : 'no definit';
  }

  /* Raíces devueltas por solPolinomica: valor y escritura exacta */
  function vr(r) { return r.raiz ? r.raiz.val() : r.irr.val(); }
  function tr(r) { return r.raiz ? r.raiz.tex(true) : r.irr.tex(); }

  /* Recta real con puntos marcados (dominio, soluciones y descartes) */
  function rectaPuntos(pts, titulo, cap) {
    var xs = pts.map(function (p) { return p.x; }).filter(function (x) { return Number.isFinite(x); });
    if (!xs.length) xs = [0];
    var mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs);
    if (mx - mn < 2) { var c = (mn + mx) / 2; mn = c - 3; mx = c + 3; }
    var pad = (mx - mn) * 0.25 + 1;
    mn = Math.floor(mn - pad); mx = Math.ceil(mx + pad);
    var paso = Math.max(1, Math.round((mx - mn) / 10));
    return S.rectaReal({
      min: mn, max: mx, W: 1000, H: 250, paso: paso, dec: 0,
      puntos: pts.filter(function (p) { return Number.isFinite(p.x); }),
      titulo: titulo, cap: cap, label: titulo || 'Recta real'
    });
  }

  /* Rango vertical razonable para un grupo de funciones */
  function rangoY(fs, xmin, xmax) {
    var lo = 0, hi = 0, hay = false;
    for (var i = 0; i <= 160; i++) {
      var x = xmin + (xmax - xmin) * i / 160;
      for (var j = 0; j < fs.length; j++) {
        var y;
        try { y = fs[j](x); } catch (e) { y = NaN; }
        if (Number.isFinite(y) && Math.abs(y) < 1e5) {
          if (!hay) { lo = y; hi = y; hay = true; }
          if (y < lo) lo = y;
          if (y > hi) hi = y;
        }
      }
    }
    if (!hay) { lo = -5; hi = 5; }
    if (hi - lo < 2) hi = lo + 2;
    var m = (hi - lo) * 0.15 + 0.5;
    lo = Math.floor(lo - m); hi = Math.ceil(hi + m);
    if (hi - lo > 60) hi = lo + 60;
    return { ymin: lo, ymax: hi };
  }

  /* Ventana horizontal a partir de unos puntos de interés */
  function rangoX(vals, ancho) {
    var xs = (vals || []).filter(function (x) { return Number.isFinite(x); });
    if (!xs.length) return { xmin: -6, xmax: 6 };
    var mn = Math.min.apply(null, xs), mx = Math.max.apply(null, xs);
    var a = ancho === undefined ? 4 : ancho;
    mn = Math.floor(mn - a); mx = Math.ceil(mx + a);
    if (mx - mn < 6) { mx = mn + 6; }
    if (mx - mn > 40) { mx = mn + 40; }
    return { xmin: mn, xmax: mx };
  }

  /* ¿valor = base^k con k entero (positivo o negativo)? */
  function potExacta(valor, base) {
    if (!(valor > 0) || !(base > 0) || base === 1) return null;
    for (var k = -14; k <= 14; k++) {
      if (Math.abs(Math.pow(base, k) - valor) < 1e-9 * Math.max(1, Math.abs(valor))) return k;
    }
    return null;
  }

  /* Resuelve en coma flotante  P(x) = t  para grado 1 o 2 */
  function resuelveFloat(p, t) {
    var g = S.pGrado(p);
    var c = function (i) { return p[i] ? p[i].val() : 0; };
    if (g === 1) return { tipo: 'lineal', xs: [(t - c(0)) / c(1)] };
    if (g === 2) {
      var a = c(2), b = c(1), cc = c(0) - t;
      var d = b * b - 4 * a * cc;
      if (d < 0) return { tipo: 'cuadratica', xs: [], disc: d };
      if (Math.abs(d) < 1e-12) return { tipo: 'cuadratica', xs: [-b / (2 * a)], disc: 0 };
      var r1 = (-b - Math.sqrt(d)) / (2 * a), r2 = (-b + Math.sqrt(d)) / (2 * a);
      return { tipo: 'cuadratica', xs: [r1, r2], disc: d };
    }
    if (g === 0 || g === -Infinity) return { tipo: 'constante', xs: [] };
    return { tipo: 'superior', xs: [] };
  }

  /* Logaritmo en cualquier base, ajustando el redondeo */
  function logb(x, b) { return S.casi(Math.log(x) / Math.log(b)); }

  /* Texto de una fracción algebraica */
  function fracTex(n, d) {                       /* con denominador 1 basta el numerador */
    if (S.pGrado(d) <= 0 && d[0] && d[0].n === 1n && d[0].d === 1n) return T(n);
    return '\\dfrac{' + T(n) + '}{' + T(d) + '}';
  }
  /* factor de un producto: entre paréntesis si tiene varios términos o es negativo */
  function par(p) {
    var t = T(p), varios = p.filter(function (c) { return c.n !== 0n; }).length > 1;
    return varios || t.charAt(0) === '-' ? '\\left(' + t + '\\right)' : t;
  }

  /* mcmPol multiplica factores mónicos; con denominadores como 2 o 2x−1 falta el
     coeficiente numérico del m.c.m. que se usa en clase */
  function conCoeficientes(M, dens) {
    var C = 1n, primos = {};
    function mcmB(a, b) {
      a = a < 0n ? -a : a; b = b < 0n ? -b : b;
      var x = a, y = b; while (y) { var t = x % y; x = y; y = t; }
      return a / x * b;
    }
    dens.forEach(function (d) {
      var L = S.factoresLista(d), c = L.k;
      L.factores.forEach(function (f) {
        var s = f.poly.reduce(function (a, q) { return mcmB(a, q.d); }, 1n);
        for (var i = 0; i < f.mult; i++) c = c.entre(new S.Frac(s, 1n));
        var p = primos[f.clave] || (primos[f.clave] = { s: s, m: 0 });
        p.m = Math.max(p.m, f.mult);
      });
      C = mcmB(C, c.n);
    });
    Object.keys(primos).forEach(function (k) { for (var i = 0; i < primos[k].m; i++) C *= primos[k].s; });
    return S.pEscala(M, new S.Frac(C, 1n));
  }

  /* ==================================================================
     1 · Tema 3.4 · laboratorio de ecuación racional
     ================================================================== */
  R.racionalLab = function (node) {
    S.shell(node, 'Equació racional: domini i solucions estranyes',
      'Escriu els quatre polinomis de l\'equació ' +
      '<code>N₁/D₁ = N₂/D₂</code> amb <code>^</code> per als exponents i sense espais: ' +
      '<code>x^2</code>, <code>x-3</code>, <code>2x+1</code>, <code>x^2-4</code>. ' +
      'Admet productes com <code>3x(x-1)</code> i coeficients fraccionaris com <code>x/2+1</code>. ' +
      'Si un membre no és una fracció, escriu <code>1</code> al seu denominador.',
      [
        { id: 'n1', label: 'Numerador esquerre N₁', type: 'text', value: 'x^2', ancho: '12rem' },
        { id: 'd1', label: 'Denominador esquerre D₁', type: 'text', value: 'x-3', ancho: '12rem' },
        { id: 'n2', label: 'Numerador dret N₂', type: 'text', value: '9', ancho: '12rem' },
        { id: 'd2', label: 'Denominador dret D₂', type: 'text', value: 'x-3', ancho: '12rem' },
        chips([
          { txt: 'x²/(x−3) = 9/(x−3)', tip: 'apareix una solució estranya', set: { n1: 'x^2', d1: 'x-3', n2: '9', d2: 'x-3' } },
          { txt: 'x/(x−1) = 2/(x+1)', tip: 'sense solució real', set: { n1: 'x', d1: 'x-1', n2: '2', d2: 'x+1' } },
          { txt: '1/(x−2) = 1/(x²−4)', tip: 'dos valors prohibits', set: { n1: '1', d1: 'x-2', n2: '1', d2: 'x^2-4' } },
          { txt: '(x+1)/(x−1) = 2', tip: 'un membre sense denominador', set: { n1: 'x+1', d1: 'x-1', n2: '2', d2: '1' } },
          { txt: '6/x = x−1', tip: 'porta a una quadràtica', set: { n1: '6', d1: 'x', n2: 'x-1', d2: '1' } },
          { txt: '(x²−1)/(x−1) = 2', tip: 'el numerador es factoritza', set: { n1: 'x^2-1', d1: 'x-1', n2: '2', d2: '1' } },
          { txt: '1/(x−2) = 1/(x−2)', tip: 'identitat en tot el domini', set: { n1: '1', d1: 'x-2', n2: '1', d2: 'x-2' } }
        ])
      ],
      safe(function (v) {
        var n1 = S.parsePol(v.n1, 'x', 'el numerador esquerre');
        var d1 = S.parsePol(v.d1, 'x', 'el denominador esquerre');
        var n2 = S.parsePol(v.n2, 'x', 'el numerador dret');
        var d2 = S.parsePol(v.d2, 'x', 'el denominador dret');
        if (S.pEsCero(d1) || S.pEsCero(d2)) throw Error('Cap denominador pot ser 0. Si un membre no és fracció, escriu 1 en el seu denominador.');

        var Rr = S.solRacional(n1, d1, n2, d2);
        var h = S.expr('Equació de partida', fracTex(n1, d1) + ' = ' + fracTex(n2, d2));

        /* dominio */
        var prohib = Rr.prohibidos.slice().sort(function (a, b) { return a.val() - b.val(); });
        var domTex = prohib.length
          ? '\\mathbb{R} \\setminus \\{' + prohib.map(function (p) { return p.tex(true); }).join(',\\; ') + '\\}'
          : '\\mathbb{R}';
        h += S.expr('Domini de l\'equació', 'D = ' + domTex);
        if (prohib.length) {
          h += '<p class="ap-note">Els valors ' +
            prohib.map(function (p) { return K(p.tex(true)); }).join(', ') +
            ' anul·len algun denominador: queden prohibits abans de començar a calcular.</p>';
        } else {
          h += '<p class="ap-note">Cap nombre real anul·la els denominadors: aquí no pot haver-hi solucions estranyes.</p>';
        }

        /* transformación */
        var filas = [
          ['Equació de partida', par(n1) + ' \\cdot ' + par(d2) + ' = ' + par(n2) + ' \\cdot ' + par(d1), 'eq-clave'],
          ['Productes creuats, ja sense fraccions', T(S.pMult(n1, d2)) + ' = ' + T(S.pMult(n2, d1))],
          ['Tot al primer membre', T(Rr.cruzada) + ' = 0']
        ];
        h += cadena(filas);

        if (S.pEsCero(Rr.cruzada)) {
          h += '<p class="ap-ok">L\'equació polinòmica que queda és ' + K('0 = 0') +
            ': es compleix per a qualsevol nombre. L\'equació és una <b>identitat</b> i la seva solució és tot el domini ' +
            K('D = ' + domTex) + '. Els valors prohibits continuen estant fora.</p>';
          h += rectaPuntos(prohib.map(function (p) {
            return { x: p.val(), tex: p.tex(true), col: COL.rojo, hueco: true };
          }), 'Domini: els punts buits estan exclosos',
            'Tot punt de la recta llevat dels buits és solució.');
          return h;
        }

        /* candidatos y comprobación del dominio */
        var filasT = [];
        Rr.todas.forEach(function (r) {
          var x = vr(r);
          var e1 = S.pEvalNum(d1, x), e2 = S.pEvalNum(d2, x);
          var mal = Math.abs(e1) < 1e-9 || Math.abs(e2) < 1e-9;
          filasT.push({
            celdas: [
              K('x = ' + tr(r)) + (r.mult > 1 ? ' ' + S.badge('multiplicitat ' + r.mult, 'info') : ''),
              K('D_1 = ' + num(e1, 3)),
              K('D_2 = ' + num(e2, 3)),
              mal ? S.badge('solució estranya: fora del domini', 'no')
                : S.badge('vàlida: és al domini', 'si')
            ],
            clase: mal ? '' : 'ap-ok-row'
          });
        });
        if (!filasT.length) {
          h += '<p class="ap-warn">L\'equació polinòmica ' + K(T(Rr.cruzada) + ' = 0') +
            ' no té cap arrel real, així que l\'equació racional tampoc té solució.</p>';
        } else {
          h += '<h5>Comprovació obligatòria: cada candidat està en el domini?</h5>';
          h += S.tabla(['Candidat', 'Valor de ' + K('D_1'), 'Valor de ' + K('D_2'), 'Veredicte'], filasT);
        }

        /* resultado */
        var solTex = Rr.validas.length
          ? Rr.validas.map(function (r) { return tr(r); }).join(',\\; ')
          : null;
        h += S.resultado(K(solTex ? '\\{' + solTex + '\\}' : '\\varnothing'),
          Rr.validas.length === 1 ? 'conjunt solució (una solució)'
            : (Rr.validas.length ? 'conjunt solució (' + Rr.validas.length + ' solucions)' : 'conjunt solució buit'));
        if (Rr.descartadas.length) {
          h += '<p class="ap-warn">S\'ha descartat ' +
            Rr.descartadas.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
            ': en multiplicar en creu va aparèixer com a arrel del polinomi, però anul·la un denominador de l\'equació original. ' +
            'És una <b>solució estranya</b>, no una solució.</p>';
        }

        var pts = [];
        prohib.forEach(function (p) { pts.push({ x: p.val(), tex: p.tex(true), col: COL.rojo, hueco: true, arriba: false }); });
        Rr.validas.forEach(function (r) { pts.push({ x: vr(r), tex: tr(r), col: COL.verde }); });
        Rr.descartadas.forEach(function (r) { pts.push({ x: vr(r), tex: tr(r), col: COL.rojo }); });
        h += rectaPuntos(pts, 'Domini, solucions i solucions estranyes',
          'En verd, les solucions vàlides. En vermell, els valors prohibits (buits, sota l\'eix) i les solucions estranyes.');
        return h;
      }));
  };

  /* ==================================================================
     2 · Tema 3.4 · resolución por m.c.m. de los denominadores
     ================================================================== */
  R.racionalMcm = function (node) {
    S.shell(node, 'Equació racional pel m.c.m. dels denominadors',
      'L\'equació té la forma <code>N₁/D₁ + N₂/D₂ = N₃/D₃</code>. Escriu els sis polinomis sense espais: ' +
      '<code>6</code>, <code>x</code>, <code>x+1</code>, <code>x-2</code>. ' +
      'Si un terme no és una fracció, posa <code>1</code> com a denominador; si sobra un terme, escriu <code>0</code> al seu numerador.',
      [
        { id: 'n1', label: 'N₁', type: 'text', value: '6', ancho: '8rem' },
        { id: 'd1', label: 'D₁', type: 'text', value: 'x', ancho: '8rem' },
        { id: 'n2', label: 'N₂', type: 'text', value: 'x+1', ancho: '8rem' },
        { id: 'd2', label: 'D₂', type: 'text', value: 'x-2', ancho: '8rem' },
        { id: 'n3', label: 'N₃', type: 'text', value: '6', ancho: '8rem' },
        { id: 'd3', label: 'D₃', type: 'text', value: '1', ancho: '8rem' },
        chips([
          { txt: '6/x + (x+1)/(x−2) = 6', tip: 'el m.c.m. és el producte', set: { n1: '6', d1: 'x', n2: 'x+1', d2: 'x-2', n3: '6', d3: '1' } },
          { txt: '1/x + 1/(x+1) = 1/2', tip: 'treballs conjunts', set: { n1: '1', d1: 'x', n2: '1', d2: 'x+1', n3: '1', d3: '2' } },
          { txt: '1/(x−1) + 1/(x+1) = 2/(x²−1)', tip: 'm.c.m. amb factors repetits', set: { n1: '1', d1: 'x-1', n2: '1', d2: 'x+1', n3: '2', d3: 'x^2-1' } },
          { txt: 'x/(x−2) + 1/(x+2) = 8/(x²−4)', tip: 'apareix una solució estranya', set: { n1: 'x', d1: 'x-2', n2: '1', d2: 'x+2', n3: '8', d3: 'x^2-4' } },
          { txt: '3/(x+2) = 1/(x−1)', tip: 'dues fraccions simples', set: { n1: '3', d1: 'x+2', n2: '0', d2: '1', n3: '1', d3: 'x-1' } },
          { txt: '1/x + 1/(x−3) = 0', tip: 'segon membre nul', set: { n1: '1', d1: 'x', n2: '1', d2: 'x-3', n3: '0', d3: '1' } }
        ])
      ],
      safe(function (v) {
        var n1 = S.parsePol(v.n1, 'x', 'N₁'), d1 = S.parsePol(v.d1, 'x', 'D₁');
        var n2 = S.parsePol(v.n2, 'x', 'N₂'), d2 = S.parsePol(v.d2, 'x', 'D₂');
        var n3 = S.parsePol(v.n3, 'x', 'N₃'), d3 = S.parsePol(v.d3, 'x', 'D₃');
        [d1, d2, d3].forEach(function (d) {
          if (S.pEsCero(d)) throw Error('Cap denominador pot ser 0. Escriu 1 si aquest terme no és una fracció.');
        });

        /* un término 0/1 sobra: no se escribe ni en el enunciado ni en los pasos */
        var nulo = [[n1, d1], [n2, d2], [n3, d3]].map(function (t) { return S.pEsCero(t[0]) && S.pGrado(t[1]) <= 0; });
        var M = conCoeficientes(S.mcmPol(S.mcmPol(d1, d2), d3), [d1, d2, d3].filter(function (d, i) { return !nulo[i]; }));
        var f1 = S.pDiv(M, d1).q, f2 = S.pDiv(M, d2).q, f3 = S.pDiv(M, d3).q;
        var izq = S.pSuma(S.pMult(n1, f1), S.pMult(n2, f2));
        var der = S.pMult(n3, f3);
        var P = S.pResta(izq, der);

        var suma = function (a, b) {
          return [a, b].filter(function (t, i) { return !nulo[i]; })
            .reduce(function (s, t) { return s ? s + (t.charAt(0) === '-' ? ' ' : ' + ') + t : t; }, '') || '0';
        };

        var h = S.expr('Equació de partida',
          suma(fracTex(n1, d1), fracTex(n2, d2)) + ' = ' + (nulo[2] ? '0' : fracTex(n3, d3)));

        /* dominio */
        var prohib = [];
        [d1, d2, d3].forEach(function (d) {
          if (S.pGrado(d) <= 0) return;
          S.raicesDe(d).forEach(function (r) {
            if (!prohib.some(function (q) { return q.cmp(r) === 0; })) prohib.push(r);
          });
        });
        prohib.sort(function (a, b) { return a.val() - b.val(); });
        var domTex = prohib.length
          ? '\\mathbb{R} \\setminus \\{' + prohib.map(function (p) { return p.tex(true); }).join(',\\; ') + '\\}'
          : '\\mathbb{R}';

        h += cadena([
          ['Denominadors factoritzats',
            [d1, d2, d3].filter(function (d, i) { return !nulo[i]; }).map(function (d) { return S.factorizaTexPol(S.factorizaPol(d), 'x', 'entera'); }).join(', \\quad ')],
          ['m.c.m. dels denominadors', 'm = ' + T(M) + ' = ' + S.factorizaTexPol(S.factorizaPol(M), 'x', 'entera'), 'eq-clave'],
          ['Domini', 'D = ' + domTex],
          ['Multiplico els dos membres pel m.c.m.',
            suma(par(n1) + ' \\cdot ' + par(f1), par(n2) + ' \\cdot ' + par(f2)) + ' = ' + (nulo[2] ? '0' : par(n3) + ' \\cdot ' + par(f3))],
          ['Desenvolupament', T(izq) + ' = ' + T(der)],
          ['Equació polinòmica equivalent', T(P) + ' = 0', 'eq-clave']
        ]);

        if (S.pEsCero(P)) {
          h += '<p class="ap-ok">Queda ' + K('0 = 0') + ': la igualtat es compleix en tot el domini ' +
            K(domTex) + '. És una identitat.</p>';
          return h;
        }
        if (S.pGrado(P) === 0) {
          h += '<p class="ap-warn">Queda ' + K(T(P) + ' = 0') +
            ', que és fals: l\'equació no té cap solució.</p>';
          return h;
        }

        var Sol = S.solPolinomica(P);
        var filas = [];
        var validas = [], descart = [];
        Sol.raices.forEach(function (r) {
          var x = vr(r);
          var mal = prohib.some(function (q) { return Math.abs(q.val() - x) < 1e-9; });
          var e1 = S.pEvalNum(d1, x), e2 = S.pEvalNum(d2, x), e3 = S.pEvalNum(d3, x);
          var lhs = (Math.abs(e1) < 1e-12 || Math.abs(e2) < 1e-12) ? NaN
            : S.pEvalNum(n1, x) / e1 + S.pEvalNum(n2, x) / e2;
          var rhs = Math.abs(e3) < 1e-12 ? NaN : S.pEvalNum(n3, x) / e3;
          (mal ? descart : validas).push(r);
          filas.push({
            celdas: [
              K('x = ' + tr(r)),
              K(mal ? '\\text{anul}{\\cdot}\\text{la un denominador}' : num(lhs, 4)),
              K(mal ? '\\text{—}' : num(rhs, 4)),
              mal ? S.badge('descartada: no està en el domini', 'no') : S.badge('solució vàlida', 'si')
            ],
            clase: mal ? '' : 'ap-ok-row'
          });
        });

        h += '<h5>Comprovació en l\'equació original</h5>';
        h += filas.length
          ? S.tabla(['Candidat', 'Primer membre', 'Segon membre', 'Veredicte'], filas)
          : '<p class="ap-warn">L\'equació polinòmica no té arrels reals: l\'equació racional no té solució.</p>';

        h += S.resultado(K(validas.length
          ? '\\{' + validas.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'conjunt solució');
        if (descart.length) {
          h += '<p class="ap-warn">En multiplicar pel m.c.m. s\'ha colat ' +
            descart.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
            '. Multiplicar per una expressió que pot valer zero no és una transformació equivalent: ' +
            'per això cal comprovar sempre en l\'equació de partida.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     3 · Tema 3.5 · por qué elevar al cuadrado inventa soluciones
     ================================================================== */
  R.elevarCuadrado = function (node) {
    S.shell(node, 'Elevar al quadrat no és una transformació equivalent',
      'Escriu el radicand <code>A(x)</code> i l\'altre membre <code>B(x)</code> de l\'equació ' +
      K('\\sqrt{A(x)} = B(x)') + '. Sense espais i amb <code>^</code> per als exponents: ' +
      '<code>x+7</code>, <code>2x+3</code>, <code>x^2-1</code>. ' +
      'La primera gràfica compara ' + K('\\sqrt{A}') + ' amb ' + K('B') +
      '; la segona compara ' + K('A') + ' amb ' + K('B^2') + '.',
      [
        { id: 'a', label: 'Radicand A(x)', type: 'text', value: 'x+7', ancho: '12rem' },
        { id: 'b', label: 'L\'altre membre B(x)', type: 'text', value: 'x+1', ancho: '12rem' },
        { id: 'ver', label: 'Mostra les dues gràfiques', type: 'check', value: true },
        chips([
          { txt: '√(x+7) = x+1', tip: 'una vàlida i una falsa', set: { a: 'x+7', b: 'x+1' } },
          { txt: '√(2x+3) = x', tip: 'una vàlida i una falsa', set: { a: '2x+3', b: 'x' } },
          { txt: '√(x−1) = −2', tip: 'cap: l\'altre membre és negatiu', set: { a: 'x-1', b: '-2' } },
          { txt: '√(2x−3) = x−1', tip: 'solució doble', set: { a: '2x-3', b: 'x-1' } },
          { txt: '√(x+5) = x−1', tip: 'una de les dues arrels és falsa', set: { a: 'x+5', b: 'x-1' } },
          { txt: '√(4−x) = x−4', tip: 'cas frontera', set: { a: '4-x', b: 'x-4' } },
          { txt: '√(x²+3) = x+1', tip: 'radicand sempre positiu', set: { a: 'x^2+3', b: 'x+1' } }
        ])
      ],
      safe(function (v) {
        var A = S.parsePol(v.a, 'x', 'el radicand'), B = S.parsePol(v.b, 'x', 'el segon membre');
        var Rd = S.solRadical(A, B);
        var h = S.expr('Equació radical', '\\sqrt{' + T(A) + '} = ' + T(B));
        h += cadena([
          ['Elevo els dos membres al quadrat', T(A) + ' = ' + S.pTexPar(B) + '^{2}'],
          ['Equació polinòmica obtinguda', T(Rd.elevada) + ' = 0', 'eq-clave']
        ]);

        var vals = Rd.comprob.map(function (c) { return c.v; });
        var filas = Rd.comprob.map(function (c) {
          return {
            celdas: [
              K('x = ' + tr(c.r)),
              K(num(c.radicando, 3)),
              K(c.radicando >= 0 ? '\\sqrt{' + num(c.radicando, 3) + '} = ' + num(Math.sqrt(Math.max(c.radicando, 0)), 3) : '\\text{no existeix}'),
              K(num(c.miembro, 3)),
              c.ok ? S.badge('solució de debò', 'si') : S.badge('solució falsa', 'no')
            ],
            clase: c.ok ? 'ap-ok-row' : ''
          };
        });
        if (filas.length) {
          h += '<h5>Les arrels de l\'equació elevada, una per una</h5>';
          h += S.tabla(['Candidat', 'A(x)', '√A(x)', 'B(x)', 'Compleix l\'equació original?'], filas);
        } else {
          h += '<p class="ap-warn">L\'equació elevada al quadrat no té arrels reals, així que la radical tampoc.</p>';
        }

        h += '<div class="eq-check">' +
          '<div class="eq-check-caja eq-ok"><b>Solucions veritables</b><br>' +
          (Rd.validas.length ? Rd.validas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') : 'cap') +
          '</div>' +
          '<div class="eq-check-caja eq-ko"><b>Solucions falses creades en elevar</b><br>' +
          (Rd.falsas.length ? Rd.falsas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') : 'cap') +
          '</div></div>';
        h += '<p class="ap-note">Elevar al quadrat converteix ' + K('\\sqrt{A} = B') + ' en ' + K('A = B^2') +
          ', però ' + K('A = B^2') + ' també recull el cas ' + K('\\sqrt{A} = -B') +
          ': per això poden aparèixer solucions que no valen. L\'arrel quadrada només retorna valors no negatius, ' +
          'així que a més de ' + K('A \\geq 0') + ' fa falta ' + K('B \\geq 0') + '.</p>';

        if (v.ver) {
          var rx = rangoX(vals.concat([0]), 5);
          var fRaiz = function (x) { var a = S.pEvalNum(A, x); return a >= 0 ? Math.sqrt(a) : NaN; };
          var fB = function (x) { return S.pEvalNum(B, x); };
          var r1 = rangoY([fRaiz, fB], rx.xmin, rx.xmax);
          h += S.ejes({
            xmin: rx.xmin, xmax: rx.xmax, ymin: r1.ymin, ymax: r1.ymax, W: 1000, H: 520,
            curvas: [
              { f: fRaiz, col: COL.azul, label: '\\sqrt{A(x)}', lx: 660, ly: 70 },
              { f: fB, col: COL.verde, label: 'B(x)', lx: 660, ly: 120 }
            ],
            puntos: Rd.validas.map(function (c) {
              return { x: c.v, y: c.miembro, col: COL.verde, tex: 'x = ' + num(c.v, 2) };
            }),
            label: 'Gràfica de l\'arrel i del segon membre',
            cap: 'Equació original: les solucions són els punts on la corba blava ' + K('\\sqrt{A(x)}') +
              ' talla la verda ' + K('B(x)') + '. On ' + K('A(x) < 0') + ' la corba blava no existeix.'
          });
          var fA = function (x) { return S.pEvalNum(A, x); };
          var fB2 = function (x) { var t = S.pEvalNum(B, x); return t * t; };
          var r2 = rangoY([fA, fB2], rx.xmin, rx.xmax);
          h += S.ejes({
            xmin: rx.xmin, xmax: rx.xmax, ymin: r2.ymin, ymax: r2.ymax, W: 1000, H: 520,
            curvas: [
              { f: fA, col: COL.azul, label: 'A(x)', lx: 660, ly: 70 },
              { f: fB2, col: COL.naranja, label: 'B(x)^2', lx: 660, ly: 120 }
            ],
            puntos: Rd.comprob.map(function (c) {
              return { x: c.v, y: S.pEvalNum(A, c.v), col: c.ok ? COL.verde : COL.rojo, tex: 'x = ' + num(c.v, 2) };
            }),
            label: 'Gràfica del radicand i del quadrat del segon membre',
            cap: 'Equació elevada al quadrat: els talls de ' + K('A(x)') + ' amb ' + K('B(x)^2') +
              ' poden ser més nombrosos. Els punts vermells, si n’hi ha, són talls d’aquesta segona gràfica que no ho són de la primera: solucions falses.'
          });
        }
        return h;
      }));
  };

  /* ==================================================================
     4 · Tema 3.5 · resolutor de √A = B con comprobación
     ================================================================== */
  R.radicalCheck = function (node) {
    S.shell(node, 'Resolutor d\'equacions radicals amb comprovació',
      'Escriu el radicand i l\'altre membre de ' + K('\\sqrt{A(x)} = B(x)') +
      ' sense espais: <code>x^2-x+1</code>, <code>2x+1</code>, <code>-2</code>. ' +
      'L\'applet aïlla l\'arrel, eleva al quadrat, resol l\'equació polinòmica i comprova un a un tots els candidats.',
      [
        { id: 'a', label: 'Radicand A(x)', type: 'text', value: 'x^2-x+1', ancho: '13rem' },
        { id: 'b', label: 'L\'altre membre B(x)', type: 'text', value: '2x+1', ancho: '13rem' },
        chips([
          { txt: '√(x²−x+1) = 2x+1', tip: 'una vàlida, una falsa', set: { a: 'x^2-x+1', b: '2x+1' } },
          { txt: '√(2x−3) = x−1', tip: 'solució doble', set: { a: '2x-3', b: 'x-1' } },
          { txt: '√(x+7) = x+1', tip: 'la clàssica amb solució falsa', set: { a: 'x+7', b: 'x+1' } },
          { txt: '√(3x−2) = x', tip: 'les dues arrels són vàlides', set: { a: '3x-2', b: 'x' } },
          { txt: '√(2x+3) = x', tip: 'x = 3', set: { a: '2x+3', b: 'x' } },
          { txt: '√(x−1) = −2', tip: 'impossible: l\'arrel no és negativa', set: { a: 'x-1', b: '-2' } },
          { txt: '√(3x+1) = 4', tip: 'immediata', set: { a: '3x+1', b: '4' } },
          { txt: '√(x²+9) = x+1', tip: 'grau 2 que es cancel·la', set: { a: 'x^2+9', b: 'x+1' } }
        ])
      ],
      safe(function (v) {
        var A = S.parsePol(v.a, 'x', 'el radicand'), B = S.parsePol(v.b, 'x', 'el segon membre');
        var Rd = S.solRadical(A, B);
        var h = S.expr('Equació', '\\sqrt{' + T(A) + '} = ' + T(B));

        h += S.paso(1, 'L\'arrel quadrada ja està aïllada en el primer membre. ' +
          'Condicions d\'existència: el radicand no pot ser negatiu i, com que una arrel quadrada mai no és negativa, ' +
          'el segon membre tampoc no ho pot ser: ' + K(T(A) + ' \\geq 0') + ' i ' + K(T(B) + ' \\geq 0') + '.', 'ap-paso-clave');
        h += S.paso(2, 'Elevo al quadrat els dos membres: ' +
          K(T(A) + ' = ' + S.pTexPar(B) + '^{2}') + ', és a dir ' + K(T(Rd.elevada) + ' = 0') + '.');
        var g = S.pGrado(Rd.elevada);
        h += S.paso(3, 'Resolc aquesta equació polinòmica de grau ' +
          (g === -Infinity ? '0 (és una identitat)' : g) + '.');

        if (S.pEsCero(Rd.elevada)) {
          h += '<p class="ap-note">En elevar queda ' + K('0 = 0') +
            ': la igualtat es compleix sempre que existeixin les dues expressions. ' +
            'La solució és el conjunt dels ' + K('x') + ' amb ' + K(T(A) + ' \\geq 0') + ' i ' + K(T(B) + ' \\geq 0') + '.</p>';
          return h;
        }

        var filas = Rd.comprob.map(function (c) {
          var razon = c.radicando < -1e-9 ? 'el radicand surt negatiu'
            : (c.miembro < -1e-9 ? 'el segon membre surt negatiu' : 'els dos costats coincideixen');
          return {
            celdas: [
              K('x = ' + tr(c.r)),
              K(num(c.radicando, 3)),
              K(c.radicando >= 0 ? num(Math.sqrt(Math.max(c.radicando, 0)), 3) : '\\text{no existeix}'),
              K(num(c.miembro, 3)),
              (c.ok ? S.badge('vàlida', 'si') : S.badge('falsa', 'no')) + ' <span class="ap-key">' + S.esc(razon) + '</span>'
            ],
            clase: c.ok ? 'ap-ok-row' : ''
          };
        });
        if (filas.length) {
          h += '<h5>Pas 4: comprovació de cada candidat en l\'equació original</h5>';
          h += S.tabla(['Candidat', 'A(x)', '√A(x)', 'B(x)', 'Veredicte'], filas);
        }

        h += S.resultado(K(Rd.validas.length
          ? '\\{' + Rd.validas.map(function (c) { return tr(c.r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'conjunt solució');
        if (Rd.falsas.length) {
          h += '<p class="ap-warn">' + (Rd.falsas.length === 1 ? 'Hi ha una solució falsa: ' : 'Hi ha solucions falses: ') +
            Rd.falsas.map(function (c) { return K('x = ' + tr(c.r)); }).join(', ') +
            '. No és un error de càlcul: és conseqüència d\'elevar al quadrat, que no conserva l\'equivalència.</p>';
        }
        h += rectaPuntos(
          Rd.validas.map(function (c) { return { x: c.v, tex: tr(c.r), col: COL.verde }; })
            .concat(Rd.falsas.map(function (c) { return { x: c.v, tex: tr(c.r), col: COL.rojo, arriba: false }; })),
          'Candidats sobre la recta real',
          'En verd les solucions vàlides; en vermell, sota l\'eix, les falses.');
        return h;
      }));
  };

  /* ==================================================================
     5 · Tema 3.5 · dos radicales: hay que elevar dos veces
     ================================================================== */
  R.radicalDoble = function (node) {
    S.shell(node, 'Equació amb dos radicals',
      'Resol ' + K('\\sqrt{ax+b} + \\sqrt{cx+d} = k') +
      ' amb coeficients enters. Escriu cada nombre a la seva casella, amb signe si és negatiu: ' +
      '<code>2</code>, <code>-3</code>, <code>1</code>, <code>7</code>, <code>4</code>. ' +
      'L\'applet aïlla un radical, eleva al quadrat, torna a aïllar el radical que sobreviu, eleva una altra vegada i comprova.',
      [
        { id: 'a', label: 'a', type: 'number', value: 2, step: 1, ancho: '7rem' },
        { id: 'b', label: 'b', type: 'number', value: -3, step: 1, ancho: '7rem' },
        { id: 'c', label: 'c', type: 'number', value: 1, step: 1, ancho: '7rem' },
        { id: 'd', label: 'd', type: 'number', value: 7, step: 1, ancho: '7rem' },
        { id: 'k', label: 'k (segon membre)', type: 'number', value: 4, step: 1, ancho: '9rem' },
        chips([
          { txt: '√(2x−3)+√(x+7) = 4', tip: 'x = 2 vàlida, x = 114 falsa', set: { a: 2, b: -3, c: 1, d: 7, k: 4 } },
          { txt: '√(x+4)+√(x−1) = 5', tip: 'una solució', set: { a: 1, b: 4, c: 1, d: -1, k: 5 } },
          { txt: '√(x)+√(x+9) = 9', tip: 'arrels senzilles', set: { a: 1, b: 0, c: 1, d: 9, k: 9 } },
          { txt: '√(x−1)+√(x+4) = 1', tip: 'sense solució: k és massa petit', set: { a: 1, b: -1, c: 1, d: 4, k: 1 } },
          { txt: '√(2x+1)+√(x) = 0', tip: 'k = 0: els dos radicands han d\'anul·lar-se', set: { a: 2, b: 1, c: 1, d: 0, k: 0 } },
          { txt: '√(3x+1)+√(x+1) = −2', tip: 'impossible: la suma de dues arrels no és negativa', set: { a: 3, b: 1, c: 1, d: 1, k: -2 } }
        ])
      ],
      safe(function (v) {
        var a = S.entero(v.a, -50, 50, 'El coeficient a');
        var b = S.entero(v.b, -200, 200, 'El coeficient b');
        var c = S.entero(v.c, -50, 50, 'El coeficient c');
        var d = S.entero(v.d, -200, 200, 'El coeficient d');
        var k = S.entero(v.k, -100, 100, 'El nombre k');
        if (a === 0 && c === 0) throw Error('Amb a = 0 i c = 0 no queda cap incògnita sota les arrels. Canvia a o c.');

        var P = S.pDe([b, a]), Q = S.pDe([d, c]);
        var eqTex = '\\sqrt{' + T(P) + '} + \\sqrt{' + T(Q) + '} = ' + k;
        var h = S.expr('Equació de partida', eqTex);

        function comprobar(x) {
          var p = S.pEvalNum(P, x), q = S.pEvalNum(Q, x);
          var ok = p >= -1e-9 && q >= -1e-9 &&
            Math.abs(Math.sqrt(Math.max(p, 0)) + Math.sqrt(Math.max(q, 0)) - k) < 1e-6;
          return { x: x, p: p, q: q, ok: ok };
        }
        function tablaComp(lista) {
          return S.tabla(['Candidat', T(P), T(Q), 'Suma de les arrels', 'Veredicte'],
            lista.map(function (t) {
              var suma = (t.p >= 0 && t.q >= 0) ? Math.sqrt(t.p) + Math.sqrt(t.q) : NaN;
              return {
                celdas: [
                  K('x = ' + num(t.x, 4)),
                  K(num(t.p, 3)),
                  K(num(t.q, 3)),
                  K(Number.isFinite(suma) ? num(suma, 3) : '\\text{algun radicand és negatiu}'),
                  t.ok ? S.badge('vàlida', 'si') : S.badge('falsa', 'no')
                ],
                clase: t.ok ? 'ap-ok-row' : ''
              };
            }));
        }

        if (k < 0) {
          h += '<p class="ap-warn">Una arrel quadrada mai no és negativa, així que la suma de dues arrels tampoc no pot valer ' +
            K(String(k)) + '. L\'equació no té solució i no fa falta cap càlcul.</p>';
          return h;
        }
        if (k === 0) {
          h += S.paso(1, 'Amb ' + K('k = 0') + ' la suma de dues quantitats no negatives és zero només si totes dues són zero. ' +
            'Cal resoldre alhora ' + K(T(P) + ' = 0') + ' i ' + K(T(Q) + ' = 0') + '.', 'ap-paso-clave');
          var s1 = a !== 0 ? -b / a : null, s2 = c !== 0 ? -d / c : null;
          var cand = [];
          if (s1 !== null) cand.push(s1);
          if (s2 !== null) cand.push(s2);
          var buenos = cand.map(comprobar).filter(function (t) { return t.ok; });
          h += tablaComp(cand.map(comprobar));
          h += S.resultado(K(buenos.length
            ? '\\{' + buenos.map(function (t) { return num(t.x, 4); }).join(',\\; ') + '\\}'
            : '\\varnothing'), 'conjunt solució');
          return h;
        }

        /* k > 0: aislar, elevar, aislar, elevar */
        var Rp = S.pSuma(S.pDe([k * k]), S.pResta(Q, P));   /* k² + Q − P */
        var Rmed = S.pEscala(Rp, new F(1, 2 * k));          /* (k² + Q − P) / (2k) */
        h += cadena([
          ['Aïllo un radical', '\\sqrt{' + T(P) + '} = ' + k + ' - \\sqrt{' + T(Q) + '}'],
          ['Elevo al quadrat els dos membres',
            T(P) + ' = ' + (k * k) + ' - 2\\cdot' + k + '\\sqrt{' + T(Q) + '} + ' + S.pTexPar(Q)],
          ['Aïllo el radical que ha sobreviscut',
            (2 * k) + '\\sqrt{' + T(Q) + '} = ' + T(Rp), 'eq-clave'],
          ['Divideixo entre ' + (2 * k), '\\sqrt{' + T(Q) + '} = ' + T(Rmed)]
        ]);

        var Rd = S.solRadical(Q, Rmed);
        h += cadena([
          ['Elevo al quadrat per segona vegada', T(Q) + ' = ' + S.pTexPar(Rmed) + '^{2}'],
          ['Equació polinòmica final', T(Rd.elevada) + ' = 0', 'eq-clave']
        ]);

        var candidatos = Rd.todas.map(function (r) { return vr(r); });
        if (!candidatos.length) {
          h += '<p class="ap-warn">L\'equació polinòmica final no té arrels reals, així que l\'equació amb dos radicals no té solució.</p>';
          return h;
        }
        var comp = candidatos.map(comprobar);
        h += '<h5>Comprovació en l\'equació original (imprescindible: s\'ha elevat dues vegades)</h5>';
        h += tablaComp(comp);
        var val = comp.filter(function (t) { return t.ok; });
        h += S.resultado(K(val.length
          ? '\\{' + val.map(function (t) { return num(t.x, 4); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'conjunt solució');
        if (comp.length > val.length) {
          h += '<p class="ap-warn">Cada elevació al quadrat pot afegir solucions falses, i aquí s\'ha elevat dues vegades: ' +
            'res garanteix que les arrels del polinomi final compleixin l\'equació de partida.</p>';
        }
        h += rectaPuntos(comp.map(function (t) {
          return { x: t.x, tex: num(t.x, 3), col: t.ok ? COL.verde : COL.rojo, arriba: t.ok };
        }), 'Candidats i veredicte', 'En verd les solucions vàlides; en vermell, les falses.');
        return h;
      }));
  };

  /* ==================================================================
     6 · Tema 3.6 · principio del producto nulo
     ================================================================== */
  R.productoNulo = function (node) {
    S.shell(node, 'Principi del producte nul, factor a factor',
      'Escriu una equació polinòmica ja factoritzada o sense factoritzar; l\'applet la descompon en factors i ' +
      'resol cadascun per separat. Sense espais, amb <code>^</code> per als exponents: ' +
      '<code>x(x-2)(2x+3)</code>, <code>x^3-4x^2+5x-2</code>, <code>(x-1)^2(x^2+1)</code>. ' +
      'Amb el lliscador tries quin factor vols obrir amb tot detall.',
      [
        { id: 'p', label: 'Primer membre P(x) (l\'equació és P(x) = 0)', type: 'text', value: 'x(x-2)(2x+3)', ancho: '20rem' },
        { id: 'k', label: 'Factor que vols obrir', type: 'range', min: 1, max: 6, step: 1, value: 1 },
        chips([
          { txt: 'x(x−2)(2x+3) = 0', tip: 'tres factors lineals', set: { p: 'x(x-2)(2x+3)', k: 1 } },
          { txt: '(x−1)²(x+3) = 0', tip: 'arrel doble', set: { p: '(x-1)^2(x+3)', k: 1 } },
          { txt: 'x³−4x²+5x−2 = 0', tip: 'cal factoritzar abans', set: { p: 'x^3-4x^2+5x-2', k: 1 } },
          { txt: '(x²+1)(x−2) = 0', tip: 'un factor sense arrels reals', set: { p: '(x^2+1)(x-2)', k: 1 } },
          { txt: '3x³−12x = 0', tip: 'factor comú i suma per diferència', set: { p: '3x^3-12x', k: 1 } },
          { txt: 'x⁴−5x²+4 = 0', tip: 'quatre factors lineals', set: { p: 'x^4-5x^2+4', k: 1 } },
          { txt: 'x²−3 = 0', tip: 'factors irracionals', set: { p: 'x^2-3', k: 1 } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'el primer membre');
        if (S.pEsCero(p)) throw Error('El primer membre és el polinomi nul: l\'equació 0 = 0 es compleix sempre.');
        if (S.pGrado(p) === 0) throw Error('El primer membre és una constant diferent de zero: l\'equació no té solució.');
        var kSel = Math.max(1, Math.round(S.real(v.k, 1, 12, 'El número de factor')));

        var Fz = S.factorizaPol(p);
        var h = S.expr('Equació', T(p) + ' = 0');
        h += S.expr('Primer membre factoritzat', S.factorizaTexPol(Fz, 'x') + ' = 0');

        /* lista de factores con su resolución */
        var fac = [];
        if (Fz.xk) {
          fac.push({
            tex: Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}',
            eq: (Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}') + ' = 0',
            sol: ['x = 0'], nota: Fz.xk > 1 ? 'arrel de multiplicitat ' + Fz.xk : 'una arrel',
            grado: Fz.xk
          });
        }
        Fz.lineales.forEach(function (L) {
          var t = S.factorLinTex(L.raiz, 'x');
          fac.push({
            tex: L.mult === 1 ? t : t + '^{' + L.mult + '}',
            eq: t + ' = 0',
            sol: ['x = ' + L.raiz.tex(true)],
            nota: L.mult === 1 ? 'una arrel' : 'arrel de multiplicitat ' + L.mult,
            grado: L.mult
          });
        });
        Fz.cuads.forEach(function (C) {
          var t = '\\left(' + T(C.poly) + '\\right)';
          var info = { tex: C.mult === 1 ? t : t + '^{' + C.mult + '}', eq: T(C.poly) + ' = 0', grado: S.pGrado(C.poly) * C.mult };
          if (S.pGrado(C.poly) === 2) {
            var Q = S.solCuadratica(C.poly[2], C.poly[1], C.poly[0]);
            if (Q.tipo === 'cap') {
              info.sol = [];
              info.nota = 'discriminant ' + S.nc(Q.disc, 0) + ' < 0: cap nombre real anul·la aquest factor';
            } else {
              info.sol = Q.raices.map(function (r) { return 'x = ' + r.tex(); });
              info.nota = Q.tipo === 'doble' ? 'una arrel doble' : 'dues arrels (discriminant ' + S.nc(Q.disc, 0) + ')';
            }
          } else {
            info.sol = S.raicesDe(C.poly).map(function (r) { return 'x = ' + r.tex(true); });
            info.nota = 'factor de grau ' + S.pGrado(C.poly) + ' sense arrels racionals';
          }
          fac.push(info);
        });

        h += '<div class="ap-grid3">';
        fac.forEach(function (f, i) {
          var abierto = (i + 1) === kSel;
          h += '<div class="ap-card' + (abierto ? ' ap-card-ok' : '') + '">' +
            '<div class="ap-card-tit">Factor ' + (i + 1) + (abierto ? ' · obert' : '') + '</div>' +
            KD(f.tex) +
            '<p>' + K(f.eq) + '</p>' +
            '<p>' + (f.sol.length ? f.sol.map(function (s) { return K(s); }).join(' , ') : '<i>sense arrel real</i>') + '</p>' +
            '<p class="ap-key">' + S.esc(f.nota) + '</p></div>';
        });
        h += '</div>';

        if (kSel > fac.length) {
          h += '<p class="ap-note">Aquest polinomi només té ' + fac.length +
            (fac.length === 1 ? ' factor' : ' factors') + ': baixa el lliscador per obrir-ne un que existeixi.</p>';
        } else {
          var f = fac[kSel - 1];
          h += cadena([
            ['Producte nul', 'A \\cdot B = 0 \\iff A = 0 \\;\\text{ o }\\; B = 0', 'eq-clave'],
            ['Igualo a zero el factor ' + kSel, f.eq],
            ['Arrels que aporta aquest factor', f.sol.length ? f.sol.join(', \\quad ') : '\\varnothing',
              f.sol.length ? 'eq-bien' : 'eq-mal']
          ]);
        }

        var Sol = S.solPolinomica(p);
        h += S.resultado(K(Sol.raices.length
          ? '\\{' + Sol.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'conjunt solució de l\'equació completa');
        var sumaMult = Sol.raices.reduce(function (s, r) { return s + r.mult; }, 0);
        h += '<p class="ap-note">Grau ' + S.pGrado(p) + '. Arrels reals comptant multiplicitats: ' + sumaMult +
          '. El grau és el nombre màxim de solucions: ' +
          'cada factor quadràtic sense arrels reals «s\'emporta» dues unitats de grau sense aportar cap solució.</p>';
        return h;
      }));
  };

  /* ==================================================================
     7 · Tema 3.6 · Ruffini interactivo y teorema del resto
     ================================================================== */
  R.ruffiniLab = function (node) {
    S.shell(node, 'Ruffini pas a pas i teorema del residu',
      'Escriu el polinomi i el valor pel qual vols dividir. El polinomi, sense espais: ' +
      '<code>x^3-4x^2+5x-2</code>, <code>2x^4-x^2+3</code>. El valor admet enters i fraccions: ' +
      '<code>2</code>, <code>-1</code>, <code>1/2</code>, <code>-3/2</code>.',
      [
        { id: 'p', label: 'Polinomi P(x)', type: 'text', value: 'x^3-4x^2+5x-2', ancho: '18rem' },
        { id: 'r', label: 'Divideixo entre (x − r), amb r =', type: 'text', value: '1', ancho: '9rem' },
        { id: 'seguir', label: 'Cercar la multiplicitat repetint la divisió', type: 'check', value: true },
        chips([
          { txt: 'x³−4x²+5x−2, r = 1', tip: 'arrel doble', set: { p: 'x^3-4x^2+5x-2', r: '1' } },
          { txt: 'x³−4x²+5x−2, r = 3', tip: 'residu diferent de zero', set: { p: 'x^3-4x^2+5x-2', r: '3' } },
          { txt: 'x³−2x²−x+2, r = −1', tip: 'arrel simple', set: { p: 'x^3-2x^2-x+2', r: '-1' } },
          { txt: '2x³−3x²−3x+2, r = 1/2', tip: 'arrel fraccionària', set: { p: '2x^3-3x^2-3x+2', r: '1/2' } },
          { txt: 'x⁴−1, r = 1', tip: 'falten termes: compte amb els zeros', set: { p: 'x^4-1', r: '1' } },
          { txt: 'x³+1, r = −1', tip: 'suma de cubs', set: { p: 'x^3+1', r: '-1' } },
          { txt: 'x³−3x+1, r = 1', tip: 'cap arrel racional', set: { p: 'x^3-3x+1', r: '1' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'el polinomi');
        if (S.pGrado(p) < 1) throw Error('Escriu un polinomi de grau 1 o més per poder aplicar Ruffini.');
        var r = S.fraccionTxt(v.r, 'El valor de r');

        var h = S.expr('Polinomi', 'P(x) = ' + T(p));
        h += '<p class="ap-note">Coeficients ordenats de més a menys grau, inclosos els zeros dels termes que falten: ' +
          K('[' + (function () {
            var L = [];
            for (var i = p.length - 1; i >= 0; i--) L.push(p[i].tex(true));
            return L.join(',\\; ');
          })() + ']') + '</p>';

        var Rf = S.ruffini(p, r);
        h += S.ruffiniHTML(p, r);
        var Ev = S.pEval(p, r);
        h += cadena([
          ['Residu de la divisió', 'R = ' + Rf.resto.tex(true), Rf.resto.n === 0n ? 'eq-bien' : 'eq-mal'],
          ['Teorema del residu', 'P\\left(' + r.tex(true) + '\\right) = ' + Ev.valor.tex(true), 'eq-clave'],
          ['Quocient obtingut', 'C(x) = ' + T(Rf.cociente)]
        ]);
        h += '<p class="ap-note">El residu de dividir entre ' + K('x - ' + r.tex(true)) + ' i el valor numèric ' +
          K('P\\left(' + r.tex(true) + '\\right)') + ' són el mateix nombre: això és el teorema del residu, ' +
          'i per això Ruffini serveix per a avaluar i per a buscar arrels alhora.</p>';

        if (Rf.resto.n === 0n) {
          h += '<p class="ap-ok">' + S.badge('residu 0', 'si') + ' Així que ' + K('x = ' + r.tex(true)) +
            ' és una arrel de ' + K('P(x)') + ' i ' + K('\\left(x - ' + r.tex(true) + '\\right)') +
            ' és un factor (teorema del factor):</p>';
          h += S.expr('Factorització parcial',
            'P(x) = \\left(x - ' + r.tex(true) + '\\right)\\left(' + T(Rf.cociente) + '\\right)');

          if (v.seguir) {
            var q = Rf.cociente, mult = 1, extra = '';
            while (S.pGrado(q) >= 1) {
              var rf2 = S.ruffini(q, r);
              if (rf2.resto.n !== 0n) break;
              mult++;
              extra += S.ruffiniHTML(q, r, { cap: 'Divisió número ' + mult + ' pel mateix valor: el residu torna a ser 0.' });
              q = rf2.cociente;
              if (mult > 6) break;
            }
            if (mult > 1) {
              h += '<h5>La mateixa arrel, una altra vegada</h5>' + extra;
              h += S.expr('Multiplicitat de l\'arrel',
                'P(x) = \\left(x - ' + r.tex(true) + '\\right)^{' + mult + '}\\left(' + T(q) + '\\right)');
              h += '<p class="ap-note">L\'arrel ' + K('x = ' + r.tex(true)) + ' té multiplicitat ' + mult +
                ': el factor apareix repetit ' + mult + ' vegades.</p>';
            } else {
              h += '<p class="ap-note">En repetir la divisió amb el mateix valor el residu ja no és 0: l\'arrel és simple (multiplicitat 1).</p>';
            }
          }
        } else {
          h += '<p class="ap-warn">' + S.badge('residu ≠ 0', 'no') + ' Com que ' +
            K('P\\left(' + r.tex(true) + '\\right) = ' + Ev.valor.tex(true) + ' \\neq 0') + ', el valor ' +
            K('x = ' + r.tex(true)) + ' no és arrel i ' + K('\\left(x - ' + r.tex(true) + '\\right)') +
            ' no divideix a ' + K('P(x)') + '. Prova un altre candidat.</p>';
          h += S.expr('Identitat de la divisió',
            'P(x) = \\left(x - ' + r.tex(true) + '\\right)\\left(' + T(Rf.cociente) + '\\right) + ' + Rf.resto.tex(true));
        }

        var cand = S.candidatosRaiz(p);
        h += '<p class="ap-note">Candidats racionals d\'aquest polinomi (divisors del terme independent entre divisors del principal): ' +
          cand.slice(0, 18).map(function (c) { return K(c.tex(true)); }).join(', ') +
          (cand.length > 18 ? ' i ' + (cand.length - 18) + ' més' : '') + '.</p>';
        return h;
      }));
  };

  /* ==================================================================
     8 · Tema 3.6 · buscador de raíces racionales
     ================================================================== */
  R.raicesCandidatas = function (node) {
    S.shell(node, 'Cercador d\'arrels racionals per divisors',
      'Escriu el polinomi sense espais: <code>x^3-4x^2+x+6</code>, <code>2x^3-x^2-8x+4</code>, ' +
      '<code>6x^2-5x+1</code>. L\'applet converteix els coeficients en enters si cal, llista tots els candidats ' +
      K('\\pm\\dfrac{p}{q}') + ' i avalua el polinomi en cadascun.',
      [
        { id: 'p', label: 'Polinomi P(x)', type: 'text', value: 'x^3-4x^2+x+6', ancho: '18rem' },
        { id: 'todos', label: 'Mostra també els candidats que fallen', type: 'check', value: true },
        chips([
          { txt: 'x³−4x²+x+6', tip: 'tres arrels enteres', set: { p: 'x^3-4x^2+x+6' } },
          { txt: '2x³−x²−8x+4', tip: 'una arrel fraccionària', set: { p: '2x^3-x^2-8x+4' } },
          { txt: '6x²−5x+1', tip: 'candidats amb denominador', set: { p: '6x^2-5x+1' } },
          { txt: 'x³−3x+1', tip: 'cap candidat funciona', set: { p: 'x^3-3x+1' } },
          { txt: 'x⁴−5x²+4', tip: 'quatre arrels enteres', set: { p: 'x^4-5x^2+4' } },
          { txt: 'x³−x²/2−x+1/2', tip: 'coeficients fraccionaris', set: { p: 'x^3-x^2/2-x+1/2' } },
          { txt: 'x³−6x²+11x−6', tip: 'divisors de 6', set: { p: 'x^3-6x^2+11x-6' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'el polinomi');
        if (S.pGrado(p) < 1) throw Error('Escriu un polinomi de grau 1 o més.');
        var E = S.pEntero(p);
        var h = S.expr('Polinomi', 'P(x) = ' + T(p));
        var filas = [];
        if (E.factor.val() !== 1 || E.contenido !== 1) {
          h += cadena([
            ['Multiplico pel m.c.m. dels denominadors', T(S.pEscala(p, E.factor)) + ' = 0'],
            ['Divideixo entre el factor comú ' + S.nc(E.contenido, 0),
              T(S.pEscala(S.pEscala(p, E.factor), new F(1, E.contenido))) + ' = 0', 'eq-clave']
          ]);
          h += '<p class="ap-note">La regla dels divisors necessita coeficients enters. Multiplicar o dividir tota l\'equació ' +
            'per un nombre diferent de zero no canvia les seves solucions.</p>';
        }
        var Ent = S.pEscala(S.pEscala(p, E.factor), new F(1, E.contenido));
        var a0 = Ent[0], an = S.pLider(Ent);
        h += S.kvs([
          'terme independent ' + K(a0.tex(true)),
          'coeficient principal ' + K(an.tex(true)),
          'divisors de ' + K(S.nc(Math.abs(Number(a0.n)), 0)) + ': ' +
          (a0.n === 0n ? 'el 0 admet qualsevol' : S.divisores(Number(a0.n)).join(', ')),
          'divisors de ' + K(S.nc(Math.abs(Number(an.n)), 0)) + ': ' + S.divisores(Number(an.n)).join(', ')
        ]);
        h += '<p class="ap-note">Si ' + K('\\dfrac{p}{q}') + ' és una arrel racional en forma irreductible, llavors ' +
          K('p') + ' divideix el terme independent i ' + K('q') + ' divideix el coeficient principal. ' +
          'Només cal provar aquesta llista: qualsevol altre nombre racional queda descartat sense calcular.</p>';

        var cand = S.candidatosRaiz(p);
        var raices = [];
        cand.forEach(function (c) {
          var val = S.pEval(p, c).valor;
          var ok = val.n === 0n;
          if (ok) raices.push(c);
          if (ok || v.todos) {
            filas.push({
              celdas: [
                K(c.tex(true)),
                K('P\\left(' + c.tex(true) + '\\right) = ' + val.tex(true)),
                ok ? S.badge('és arrel', 'si') : S.badge('no és arrel', 'no')
              ],
              clase: ok ? 'ap-ok-row' : ''
            });
          }
        });
        var lim = 30, recortada = filas.length > lim;
        h += '<h5>Candidats i valor numèric</h5>';
        h += S.tabla(['Candidat', 'Valor numèric', 'Residu 0?'], filas.slice(0, lim));
        if (recortada) h += '<p class="ap-note">Es mostren ' + lim + ' de els ' + filas.length +
          ' candidats. Desmarca la casella per veure només els que sí que són arrels.</p>';

        if (raices.length) {
          var Rr = S.raicesRacionales(p);
          h += S.expr('Arrels racionals trobades',
            Rr.raices.map(function (x) {
              return 'x = ' + x.raiz.tex(true) + (x.mult > 1 ? '\\;(\\text{multiplicitat } ' + x.mult + ')' : '');
            }).join(', \\quad '));
          h += S.expr('El que queda després de dividir per totes', T(Rr.resto));
          if (S.pGrado(Rr.resto) >= 1) {
            h += '<p class="ap-note">Aquest factor ja no té arrels racionals: si és de grau 2 s\'acaba amb la fórmula ' +
              'de segon grau, i si és de grau més gran pot ser que no es pugui resoldre amb els mètodes d’aquest curs.</p>';
          }
        } else {
          h += '<p class="ap-warn">Cap candidat no dona residu 0: aquest polinomi no té arrels racionals. ' +
            'Pot tenir arrels irracionals (per exemple, resolent un factor de segon grau) o cap arrel real.</p>';
        }
        return h;
      }));
  };

  /* ==================================================================
     9 · Tema 3.6 · factorización completa paso a paso
     ================================================================== */
  R.factorizaTotal = function (node) {
    S.shell(node, 'Factorització completa i resolució de l\'equació',
      'Escriu el polinomi de l\'equació ' + K('P(x) = 0') + ' sense espais: ' +
      '<code>x^4-x^3-7x^2+13x-6</code>, <code>2x^3-3x^2-3x+2</code>, <code>x^5-x^3</code>. ' +
      'L\'applet treu factor comú, aplica Ruffini totes les vegades que pot, resol el factor quadràtic ' +
      'que quedi i comprova la identitat tornant a multiplicar.',
      [
        { id: 'p', label: 'Polinomi P(x)', type: 'text', value: 'x^4-x^3-7x^2+13x-6', ancho: '20rem' },
        { id: 'modo', label: 'Escriptura dels factors', type: 'select', value: 'normal',
          options: [{ value: 'normal', label: 'mònica: (x − p/q)' }, { value: 'entera', label: 'entera: (qx − p)' }] },
        chips([
          { txt: 'x⁴−x³−7x²+13x−6', tip: 'inclou una arrel doble', set: { p: 'x^4-x^3-7x^2+13x-6' } },
          { txt: '2x³−3x²−3x+2', tip: 'arrel fraccionària', set: { p: '2x^3-3x^2-3x+2' } },
          { txt: 'x⁵−x³', tip: 'factor comú x³', set: { p: 'x^5-x^3' } },
          { txt: 'x⁴−16', tip: 'suma per diferència dues vegades', set: { p: 'x^4-16' } },
          { txt: 'x³+2x²+x', tip: 'factor comú i quadrat perfecte', set: { p: 'x^3+2x^2+x' } },
          { txt: 'x⁴+x²−2', tip: 'un factor irreductible', set: { p: 'x^4+x^2-2' } },
          { txt: 'x³−3x', tip: 'arrels irracionals', set: { p: 'x^3-3x' } },
          { txt: 'x³−3x+1', tip: 'sense arrels racionals', set: { p: 'x^3-3x+1' } }
        ])
      ],
      safe(function (v) {
        var p = S.parsePol(v.p, 'x', 'el polinomi');
        if (S.pEsCero(p)) throw Error('El polinomi nul no es factoritza: l\'equació 0 = 0 la compleix qualsevol nombre.');
        if (S.pGrado(p) < 1) throw Error('Escriu un polinomi de grau 1 o més.');
        var modo = v.modo === 'entera' ? 'entera' : undefined;

        var Fz = S.factorizaPol(p);
        var Sol = S.solPolinomica(p);
        var h = S.expr('Equació', T(p) + ' = 0');

        var filas = [];
        var E = S.pEntero(p);
        if (E.factor.val() !== 1) {
          filas.push(['Coeficients a enters (multiplico per ' + S.nc(E.factor.val(), 0) + ')',
            T(S.pEscala(p, E.factor)) + ' = 0']);
        }
        if (Fz.xk) {
          filas.push(['Factor comú ' + (Fz.xk === 1 ? 'x' : 'x^' + Fz.xk),
            (Fz.xk === 1 ? 'x' : 'x^{' + Fz.xk + '}') + '\\left(' + T(S.pDiv(p, S.pMono(new F(1), Fz.xk)).q) + '\\right) = 0', 'eq-clave']);
        }
        if (Fz.lineales.length) {
          filas.push(['Arrels racionals per Ruffini',
            Fz.lineales.map(function (L) {
              return 'x = ' + L.raiz.tex(true) + (L.mult > 1 ? '\\,(\\times ' + L.mult + ')' : '');
            }).join(', \\quad ')]);
        } else {
          filas.push(['Arrels racionals per Ruffini', '\\text{cap}', 'eq-mal']);
        }
        Fz.cuads.forEach(function (C) {
          if (S.pGrado(C.poly) !== 2) {
            filas.push(['Factor sense arrels racionals: no es descompon més amb les tècniques del curs', T(C.poly), 'eq-mal']);
            var rr = S.raicesDe(C.poly);
            if (rr.length) {
              filas.push(['Les seves arrels reals',
                rr.map(function (r) { return 'x = ' + r.tex(true); }).join(', \\quad '), 'eq-bien']);
            }
            return;
          }
          var Q = S.solCuadratica(C.poly[2], C.poly[1], C.poly[0]);
          if (Q.tipo === 'cap') {
            filas.push(['Factor quadràtic irreductible: ' +
              'discriminant ' + S.nc(Q.disc, 0) + ' < 0',
              T(C.poly) + ' \\neq 0 \\;\\;\\forall x \\in \\mathbb{R}', 'eq-mal']);
          } else {
            filas.push(['Resolc el factor quadràtic que queda',
              Q.raices.map(function (r) { return 'x = ' + r.tex(); }).join(', \\quad '), 'eq-bien']);
          }
        });
        filas.push(['Factorització completa', S.factorizaTexPol(Fz, 'x', modo), 'eq-clave']);
        h += cadena(filas);

        var rehecho = S.factorRehacer(Fz);
        var vale = S.pIgual(rehecho, p);
        h += '<p class="' + (vale ? 'ap-ok' : 'ap-warn') + '">' +
          S.badge(vale ? 'identitat comprovada' : 'revisa les dades', vale ? 'si' : 'no') +
          ' En multiplicar de nou els factors es recupera ' + K(T(rehecho)) + '.</p>';

        if (Sol.raices.length) {
          h += S.tabla(['Arrel', 'Multiplicitat', 'Tipus'],
            Sol.raices.map(function (r) {
              return [K('x = ' + tr(r)), String(r.mult),
                r.tipo === 'racional' ? 'racional' : 'irracional'];
            }));
        }
        h += S.resultado(K(Sol.raices.length
          ? '\\{' + Sol.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'conjunt solució de ' + 'P(x) = 0');
        var suma = Sol.raices.reduce(function (s, r) { return s + r.mult; }, 0);
        h += '<p class="ap-note">Grau ' + S.pGrado(p) + '. Arrels reals comptant multiplicitats: ' + suma +
          '. Un polinomi de grau ' + S.pGrado(p) +
          ' no pot tenir més de ' + S.pGrado(p) + ' arrels.</p>';
        h += rectaPuntos(Sol.raices.map(function (r) {
          return { x: vr(r), tex: tr(r), col: COL.verde };
        }), 'Les solucions sobre la recta real',
          'Cada punt verd és una arrel del polinomi, és a dir, un tall de la gràfica amb l\'eix horitzontal.');
        return h;
      }));
  };

  /* ==================================================================
     10 · Tema 3.7 · propiedades del logaritmo
     ================================================================== */
  R.logPropiedades = function (node) {
    S.shell(node, 'Verificador de les propietats del logaritme',
      'Tria una base i dos nombres positius i comprova, amb valors concrets, cada propietat dels logaritmes. ' +
      'Els decimals s\'escriuen amb coma o amb punt: <code>2</code>, <code>0,5</code>, <code>10</code>. ' +
      'L\'exponent ' + K('p') + ' pot ser negatiu o fraccionari.',
      [
        { id: 'b', label: 'Base a', type: 'text', value: '2', ancho: '8rem' },
        { id: 'x', label: 'Nombre x > 0', type: 'text', value: '8', ancho: '8rem' },
        { id: 'y', label: 'Nombre y > 0', type: 'text', value: '32', ancho: '8rem' },
        { id: 'p', label: 'Exponent p', type: 'text', value: '3', ancho: '8rem' },
        { id: 'dec', label: 'Xifres decimals', type: 'range', min: 0, max: 6, step: 1, value: 4 },
        chips([
          { txt: 'base 2 · x = 8 · y = 32', tip: 'tot surt enter', set: { b: '2', x: '8', y: '32', p: '3' } },
          { txt: 'base 10 · x = 1000', tip: 'logaritmes decimals', set: { b: '10', x: '1000', y: '100', p: '2' } },
          { txt: 'base e · x = 7,389', tip: 'logaritmes neperians', set: { b: '2,718281828', x: '7,389056', y: '2,718282', p: '2' } },
          { txt: 'base 3 · x = 81 · y = 9', tip: 'quocient exacte', set: { b: '3', x: '81', y: '9', p: '-2' } },
          { txt: 'base 0,5 · x = 8', tip: 'base menor que 1: aquí surten negatius', set: { b: '0,5', x: '8', y: '2', p: '3' } },
          { txt: 'base 2 · x = 5 · y = 7', tip: 'valors no exactes', set: { b: '2', x: '5', y: '7', p: '0,5' } }
        ])
      ],
      safe(function (v) {
        var b = S.real(v.b, undefined, undefined, 'La base');
        var x = S.real(v.x, undefined, undefined, 'El nombre x');
        var y = S.real(v.y, undefined, undefined, 'El nombre y');
        var p = S.real(v.p, undefined, undefined, 'L\'exponent p');
        var d = Math.round(S.real(v.dec, 0, 6, 'Les xifres decimals'));
        if (!(b > 0) || Math.abs(b - 1) < 1e-12) throw Error('La base d\'un logaritme ha de ser positiva i diferent de 1.');
        if (!(x > 0) || !(y > 0)) throw Error('Només existeix el logaritme de nombres positius: x i y han de ser més grans que 0.');

        var L = function (t) { return logb(t, b); };
        var esE = Math.abs(b - Math.E) < 1e-6;
        var bt = esE ? 'e' : S.kf(b, 6);
        var lg = esE ? '\\ln ' : '\\log_{' + bt + '} ';
        var h = S.expr('Definició de logaritme',
          lg + 'N = c \\iff ' + bt + '^{\\,c} = N');
        h += S.kvs([
          K(lg + S.kf(x, 6) + ' = ' + num(L(x), d)),
          K(lg + S.kf(y, 6) + ' = ' + num(L(y), d)),
          K(bt + '^{' + num(L(x), d) + '} \\approx ' + num(Math.pow(b, L(x)), d))
        ]);

        var props = [
          ['Producte', lg + '(x\\,y)', L(x * y), lg + 'x + ' + lg + 'y', L(x) + L(y)],
          ['Quocient', lg + '\\dfrac{x}{y}', L(x / y), lg + 'x - ' + lg + 'y', L(x) - L(y)],
          ['Potència', lg + 'x^{' + S.kf(p, 4) + '}', L(Math.pow(x, p)), S.kf(p, 4) + lg + 'x', p * L(x)],
          ['Base', lg + bt, L(b), '1', 1],
          ['Unitat', lg + '1', L(1), '0', 0],
          ['Inversa', bt + '^{' + lg + 'x}', Math.pow(b, L(x)), 'x', x],
          ['Canvi de base (neperians)', lg + 'x', L(x), '\\dfrac{\\ln x}{\\ln ' + bt + '}', Math.log(x) / Math.log(b)],
          ['Canvi de base (decimals)', lg + 'x', L(x), '\\dfrac{\\log x}{\\log ' + bt + '}', Math.log10(x) / Math.log10(b)],
          ['Recíproc', lg + 'x', L(x), '\\dfrac{1}{\\log_{x} ' + bt + '}',
            Math.abs(x - 1) < 1e-12 ? Infinity : 1 / (Math.log(b) / Math.log(x))]
        ];
        var filas = props.map(function (pr) {
          var ok = Number.isFinite(pr[2]) && Number.isFinite(pr[4]) && Math.abs(pr[2] - pr[4]) < 1e-7;
          return {
            celdas: [pr[0], K(pr[1] + ' = ' + num(pr[2], d)), K(pr[3] + ' = ' + num(pr[4], d)),
              ok ? S.badge('coincideixen', 'si') : S.badge('cas especial', 'avi')],
            clase: ok ? 'ap-ok-row' : ''
          };
        });
        h += S.tabla(['Propietat', 'Primer membre', 'Segon membre', 'Es compleix?'], filas);

        h += '<div class="eq-check">' +
          '<div class="eq-check-caja"><b>Logaritme decimal</b><br>' + K('\\log ' + S.kf(x, 6) + ' = ' + num(Math.log10(x), d)) +
          '<br><span class="ap-key">base 10, s\'escriu sense indicar la base</span></div>' +
          '<div class="eq-check-caja"><b>Logaritme neperià</b><br>' + K('\\ln ' + S.kf(x, 6) + ' = ' + num(Math.log(x), d)) +
          '<br><span class="ap-key">base ' + K('e \\approx 2{,}718281828') + '</span></div>' +
          '<div class="eq-check-caja"><b>Canvi de base</b><br>' +
          K(lg + S.kf(x, 6) + ' = \\dfrac{\\ln ' + S.kf(x, 6) + '}{\\ln ' + bt + '} = ' + num(L(x), d)) +
          '<br><span class="ap-key">així es calcula qualsevol base amb la calculadora</span></div></div>';
        h += '<p class="ap-note">Fixa\'t en allò que <b>no</b> hi ha a la taula: no existeix cap propietat per a ' +
          K('\\log_a (x + y)') + '. El logaritme d\'una suma no es pot descompondre, i confondre\'l amb ' +
          K('\\log_a x + \\log_a y') + ' és l\'error més freqüent del tema.</p>';
        return h;
      }));
  };

  /* ==================================================================
     11 · Tema 3.7 · resolutor de ecuaciones logarítmicas
     ================================================================== */
  R.logResolutor = function (node) {
    S.shell(node, 'Equació logarítmica: domini i solucions descartades',
      'Tres modes. Amb <b>definició</b> resol ' + K('\\log_a A(x) = c') + '; amb <b>suma</b> resol ' +
      K('\\log_a A(x) + \\log_a B(x) = c') + '; amb <b>igualtat</b> resol ' +
      K('\\log_a A(x) = \\log_a B(x)') + '. Escriu els arguments sense espais: <code>x-3</code>, ' +
      '<code>x^2-3x</code>, <code>x^2-1</code>, <code>3x+3</code>. La base i el valor són enters.',
      [
        { id: 'modo', label: 'Tècnica', type: 'select', value: 'def',
          options: [{ value: 'def', label: 'definició: log_a A(x) = c' },
            { value: 'suma', label: 'suma de logaritmes: log_a A(x) + log_a B(x) = c' },
            { value: 'igual', label: 'igualar arguments: log_a A(x) = log_a B(x)' }] },
        { id: 'b', label: 'Base a', type: 'number', value: 10, min: 2, max: 20, step: 1, ancho: '7rem' },
        { id: 'a1', label: 'Argument A(x)', type: 'text', value: 'x-3', ancho: '13rem' },
        { id: 'c', label: 'Valor c (modes definició i suma)', type: 'number', value: 2, min: -6, max: 8, step: 1, ancho: '9rem' },
        { id: 'a2', label: 'Argument B(x) (modes suma i igualtat)', type: 'text', value: '3x+3', ancho: '13rem' },
        chips([
          { txt: 'log(x−3) = 2', tip: 'definició, base 10', set: { modo: 'def', b: 10, a1: 'x-3', c: 2 } },
          { txt: 'log₂(x²−3x) = 2', tip: 'dues solucions vàlides', set: { modo: 'def', b: 2, a1: 'x^2-3x', c: 2 } },
          { txt: 'log x + log(x−3) = 1', tip: 'suma de logaritmes: cal que x > 0 i x − 3 > 0', set: { modo: 'suma', b: 10, a1: 'x', a2: 'x-3', c: 1 } },
          { txt: 'log₃(x+2) = −1', tip: 'valor negatiu del logaritme', set: { modo: 'def', b: 3, a1: 'x+2', c: -1 } },
          { txt: 'log(x²−1) = log(3x+3)', tip: 'una solució es descarta', set: { modo: 'igual', b: 10, a1: 'x^2-1', a2: '3x+3' } },
          { txt: 'log₂(x²) = log₂(4x)', tip: 'x = 0 queda fora del domini', set: { modo: 'igual', b: 2, a1: 'x^2', a2: '4x' } },
          { txt: 'log₅(2x−1) = log₅(x+4)', tip: 'equació de primer grau', set: { modo: 'igual', b: 5, a1: '2x-1', a2: 'x+4' } }
        ])
      ],
      safe(function (v) {
        var b = S.entero(v.b, 2, 20, 'La base');
        var A = S.parsePol(v.a1, 'x', 'l\'argument A(x)');
        var h = '';

        if (v.modo === 'igual') {
          var B = S.parsePol(v.a2, 'x', 'l\'argument B(x)');
          var P = S.pResta(A, B);
          h += S.expr('Equació', '\\log_{' + b + '}\\left(' + T(A) + '\\right) = \\log_{' + b + '}\\left(' + T(B) + '\\right)');
          h += cadena([
            ['Domini: els dos arguments han de ser positius', T(A) + ' > 0 \\;\\text{ i }\\; ' + T(B) + ' > 0', 'eq-clave'],
            ['La funció logaritme és injectiva: igualo els arguments', T(A) + ' = ' + T(B)],
            ['Equació polinòmica', T(P) + ' = 0']
          ]);
          if (S.pEsCero(P)) {
            h += '<p class="ap-ok">Els dos arguments són el mateix polinomi: la igualtat es compleix en tot el domini.</p>';
            return h;
          }
          if (S.pGrado(P) === 0) {
            h += '<p class="ap-warn">Queda ' + K(T(P) + ' = 0') + ', que és fals: no hi ha solució.</p>';
            return h;
          }
          var Sp = S.solPolinomica(P);
          var val = [], des = [];
          var filas = Sp.raices.map(function (r) {
            var x = vr(r);
            var av = S.pEvalNum(A, x), bv = S.pEvalNum(B, x);
            var ok = av > 1e-9 && bv > 1e-9;
            (ok ? val : des).push(r);
            return {
              celdas: [K('x = ' + tr(r)), K('A = ' + num(av, 3)), K('B = ' + num(bv, 3)),
                ok ? S.badge('vàlida', 'si') : S.badge('descartada: argument no positiu', 'no')],
              clase: ok ? 'ap-ok-row' : ''
            };
          });
          h += '<h5>Comprovació obligatòria del domini</h5>';
          h += filas.length ? S.tabla(['Candidat', 'Argument A(x)', 'Argument B(x)', 'Veredicte'], filas)
            : '<p class="ap-warn">L\'equació polinòmica no té arrels reals.</p>';
          h += S.resultado(K(val.length ? '\\{' + val.map(function (r) { return tr(r); }).join(',\\; ') + '\\}' : '\\varnothing'),
            'conjunt solució');
          if (des.length) {
            h += '<p class="ap-warn">Es descarta ' + des.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
              ': compleix l\'equació polinòmica, però no existeix el logaritme d\'un nombre negatiu ni de zero.</p>';
          }
          h += rectaPuntos(val.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.verde }; })
            .concat(des.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.rojo, arriba: false }; })),
            'Solucions i descartades', 'En verd les vàlides; en vermell les que surten del domini.');
          return h;
        }

        if (v.modo === 'suma') {
          var B2 = S.parsePol(v.a2, 'x', 'l\'argument B(x)');
          var c2 = S.entero(v.c, -6, 8, 'El valor c');
          var pot2 = BigInt(b) ** BigInt(Math.abs(c2));
          var val2 = c2 < 0 ? new F(1n, pot2) : new F(pot2);
          var P2 = S.pResta(S.pMult(A, B2), S.pDe([val2]));
          var par = function (p) {
            var t = T(p);
            return /^-|.[+\-]/.test(t) ? '\\left(' + t + '\\right)' : t;
          };
          var prod = par(A) + ' \\cdot ' + par(B2);
          h += S.expr('Equació', '\\log_{' + b + '}\\left(' + T(A) + '\\right) + \\log_{' + b + '}\\left(' + T(B2) + '\\right) = ' + c2);
          h += cadena([
            ['Domini: els dos arguments han de ser positius', T(A) + ' > 0 \\;\\text{ i }\\; ' + T(B2) + ' > 0', 'eq-clave'],
            ['Propietat del producte: un sol logaritme', '\\log_{' + b + '}\\left(' + prod + '\\right) = ' + c2],
            ['Aplico la definició de logaritme', prod + ' = ' + b + '^{' + c2 + '} = ' + val2.tex()],
            ['Equació polinòmica', T(P2) + ' = 0']
          ]);
          if (S.pGrado(P2) < 1) {
            h += '<p class="ap-warn">Queda una igualtat sense incògnita: revisa els arguments.</p>';
            return h;
          }
          var Sp2 = S.solPolinomica(P2);
          var val3 = [], des3 = [];
          var filas3 = Sp2.raices.map(function (r) {
            var x = vr(r);
            var av = S.pEvalNum(A, x), bv = S.pEvalNum(B2, x);
            var ok = av > 1e-9 && bv > 1e-9;
            (ok ? val3 : des3).push(r);
            return {
              celdas: [K('x = ' + tr(r)), K('A = ' + num(av, 3)), K('B = ' + num(bv, 3)),
                ok ? S.badge('vàlida', 'si') : S.badge('descartada: argument no positiu', 'no')],
              clase: ok ? 'ap-ok-row' : ''
            };
          });
          h += '<h5>Comprovació obligatòria del domini</h5>';
          h += filas3.length ? S.tabla(['Candidat', 'Argument A(x)', 'Argument B(x)', 'Veredicte'], filas3)
            : '<p class="ap-warn">L\'equació polinòmica no té arrels reals: no hi ha solució.</p>';
          h += S.resultado(K(val3.length ? '\\{' + val3.map(function (r) { return tr(r); }).join(',\\; ') + '\\}' : '\\varnothing'),
            'conjunt solució');
          if (des3.length) {
            h += '<p class="ap-warn">Es descarta ' + des3.map(function (r) { return K('x = ' + tr(r)); }).join(', ') +
              ': compleix l\'equació polinòmica, però en l\'equació original deixa algun argument negatiu o nul. ' +
              'Reduir a un sol logaritme pot ampliar el domini.</p>';
          }
          h += rectaPuntos(val3.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.verde }; })
            .concat(des3.map(function (r) { return { x: vr(r), tex: tr(r), col: COL.rojo, arriba: false }; })),
            'Solucions i descartades', 'En verd les vàlides; en vermell les que surten del domini.');
          return h;
        }

        /* modo definición */
        var c = S.entero(v.c, -6, 8, 'El valor c');
        var Lg = S.solLogaritmica(b, A, c);
        var obj = Math.pow(b, c);
        h += S.expr('Equació', '\\log_{' + b + '}\\left(' + T(A) + '\\right) = ' + c);
        h += cadena([
          ['Domini: l\'argument ha de ser positiu', T(A) + ' > 0', 'eq-clave'],
          ['Aplico la definició de logaritme', T(A) + ' = ' + b + '^{' + c + '}'],
          ['Calculo la potència', T(A) + ' = ' + (c < 0 ? '\\dfrac{1}{' + Math.pow(b, -c) + '}' : S.kf(obj, 6))],
          ['Equació polinòmica', T(Lg.reducida) + ' = 0']
        ]);
        if (c < 0) {
          h += '<p class="ap-note">Amb un exponent negatiu, la potència ' + K(b + '^{' + c + '}') +
            ' és una fracció, i el càlcul continua sent exacte.</p>';
        }
        var filas2 = Lg.validas.concat(Lg.descartadas).map(function (cc) {
          var ok = cc.arg > 1e-9;
          return {
            celdas: [K('x = ' + tr(cc.r)), K(T(A) + ' = ' + num(cc.arg, 3)),
              ok ? S.badge('vàlida', 'si') : S.badge('descartada: l\'argument no és positiu', 'no')],
            clase: ok ? 'ap-ok-row' : ''
          };
        });
        h += '<h5>Comprovació obligatòria del domini</h5>';
        h += filas2.length ? S.tabla(['Candidat', 'Valor de l\'argument', 'Veredicte'], filas2)
          : '<p class="ap-warn">L\'equació polinòmica no té arrels reals: no hi ha solució.</p>';
        h += S.resultado(K(Lg.validas.length
          ? '\\{' + Lg.validas.map(function (cc) { return tr(cc.r); }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'conjunt solució');
        if (Lg.descartadas.length) {
          h += '<p class="ap-warn">Es descarta ' + Lg.descartadas.map(function (cc) { return K('x = ' + tr(cc.r)); }).join(', ') +
            ': aquest valor fa que l\'argument del logaritme sigui negatiu o zero.</p>';
        }
        h += rectaPuntos(Lg.validas.map(function (cc) { return { x: cc.v, tex: tr(cc.r), col: COL.verde }; })
          .concat(Lg.descartadas.map(function (cc) { return { x: cc.v, tex: tr(cc.r), col: COL.rojo, arriba: false }; })),
          'Solucions i descartades', 'En verd les vàlides; en vermell les que surten del domini del logaritme.');
        return h;
      }));
  };

  /* ==================================================================
     12 · Tema 3.8 · exponencial: vía exacta y vía logarítmica
     ================================================================== */
  R.expoResolutor = function (node) {
    S.shell(node, 'Equació exponencial: potències iguals o logaritmes',
      'Resol ' + K('a^{E(x)} = N') + '. Escriu l\'exponent com a polinomi sense espais: ' +
      '<code>x+1</code>, <code>x^2-1</code>, <code>2x-3</code>. El segon membre admet enters i fraccions: ' +
      '<code>32</code>, <code>1/27</code>, <code>10</code>, <code>0,5</code>.',
      [
        { id: 'b', label: 'Base a', type: 'text', value: '2', ancho: '7rem' },
        { id: 'e', label: 'Exponent E(x)', type: 'text', value: 'x+1', ancho: '13rem' },
        { id: 'n', label: 'Segon membre N', type: 'text', value: '32', ancho: '9rem' },
        chips([
          { txt: '2^(x+1) = 32', tip: 'potència exacta', set: { b: '2', e: 'x+1', n: '32' } },
          { txt: '3^(x²−1) = 81', tip: 'porta a una quadràtica', set: { b: '3', e: 'x^2-1', n: '81' } },
          { txt: '3^(1−x²) = 1/27', tip: 'exponent negatiu', set: { b: '3', e: '1-x^2', n: '1/27' } },
          { txt: '5^(x²−5x+6) = 1', tip: 'tota base positiva elevada a 0 val 1', set: { b: '5', e: 'x^2-5x+6', n: '1' } },
          { txt: '2^x = 10', tip: 'no és potència exacta: logaritmes', set: { b: '2', e: 'x', n: '10' } },
          { txt: '7^(2x−1) = 3', tip: 'via logarítmica', set: { b: '7', e: '2x-1', n: '3' } },
          { txt: '2^x = −4', tip: 'impossible: l\'exponencial és positiva', set: { b: '2', e: 'x', n: '-4' } },
          { txt: '(0,5)^x = 8', tip: 'base menor que 1', set: { b: '0,5', e: 'x', n: '8' } }
        ])
      ],
      safe(function (v) {
        var b = S.valorSimbolico(v.b).v;
        var N = S.valorSimbolico(v.n).v;
        var Ex = S.parsePol(v.e, 'x', 'l\'exponent');
        if (!(b > 0) || Math.abs(b - 1) < 1e-12) throw Error('La base d\'una exponencial ha de ser positiva i diferent de 1.');
        if (S.pGrado(Ex) < 1) throw Error('L\'exponent ha de contenir la incògnita: escriu alguna cosa com x+1 o x^2-1.');
        var bt = S.kf(b, 6);
        var h = S.expr('Equació', bt + '^{\\,' + T(Ex) + '} = ' + S.kf(N, 6));

        if (!(N > 0)) {
          h += '<p class="ap-warn">Una potència de base positiva és sempre positiva: ' +
            K(bt + '^{\\,E(x)} > 0') + ' per a qualsevol ' + K('x') + '. Com que el segon membre no és positiu, ' +
            'l\'equació <b>no té solució</b>, i no cal calcular res.</p>';
          return h;
        }

        var k = potExacta(N, b);
        if (k !== null) {
          var D = S.pResta(Ex, S.pDe([k]));
          h += cadena([
            ['Escric el segon membre com a potència de la base', S.kf(N, 6) + ' = ' + bt + '^{' + k + '}', 'eq-clave'],
            ['Dues potències de la mateixa base són iguals si ho són els seus exponents',
              bt + '^{\\,' + T(Ex) + '} = ' + bt + '^{' + k + '} \\iff ' + T(Ex) + ' = ' + k],
            ['Equació sense exponencials', T(D) + ' = 0']
          ]);
          if (S.pGrado(D) === 1) {
            var SL = S.solLineal(D[1], D[0]);
            h += S.expr('Resolc l\'equació de primer grau', SL.tex);
            h += S.resultado(K(SL.conj.tex()), 'conjunt solució (exacte)');
          } else {
            var SP = S.solPolinomica(D);
            h += S.expr('Resolc l\'equació polinòmica',
              SP.raices.length ? SP.raices.map(function (r) { return 'x = ' + tr(r); }).join(', \\quad ') : '\\varnothing');
            h += S.resultado(K(SP.raices.length
              ? '\\{' + SP.raices.map(function (r) { return tr(r); }).join(',\\; ') + '\\}'
              : '\\varnothing'), 'conjunt solució (exacte)');
          }
          h += '<p class="ap-note">Aquesta és la via preferible: no apareix cap decimal i la solució és exacta. ' +
            'Només funciona quan el segon membre es pot escriure com a potència de la mateixa base.</p>';
        } else {
          h += '<p class="ap-note">' + K(S.kf(N, 6)) + ' no és una potència entera de ' + K(bt) +
            ', així que la igualtat d\'exponents no serveix. Cal prendre logaritmes.</p>';
        }

        /* vía logarítmica, siempre */
        var t = logb(N, b);
        var res = resuelveFloat(Ex, t);
        var filasL = [
          ['Prenc logaritmes als dos membres', '\\ln\\left(' + bt + '^{\\,' + T(Ex) + '}\\right) = \\ln ' + S.kf(N, 6)],
          ['Aplico ' + '\\log(a^p) = p\\log a', '\\left(' + T(Ex) + '\\right)\\ln ' + bt + ' = \\ln ' + S.kf(N, 6)],
          ['Aïllo l\'exponent',
            T(Ex) + ' = \\dfrac{\\ln ' + S.kf(N, 6) + '}{\\ln ' + bt + '} = \\log_{' + bt + '} ' + S.kf(N, 6) + ' \\approx ' + num(t, 6), 'eq-clave']
        ];
        h += '<h5>Via logarítmica (sempre disponible)</h5>' + cadena(filasL);
        if (res.xs.length) {
          h += S.tabla(['Solució aproximada', 'Comprovació: ' + K('a^{E(x)}')],
            res.xs.map(function (x) {
              var val = Math.pow(b, S.pEvalNum(Ex, x));
              return [K('x \\approx ' + num(x, 6)), K(num(val, 6) + (Math.abs(val - N) < 1e-6 ? '\\;\\checkmark' : ''))];
            }));
        } else if (res.tipo === 'cuadratica') {
          h += '<p class="ap-warn">L\'equació ' + K(T(Ex) + ' = ' + num(t, 4)) +
            ' té discriminant negatiu: no hi ha cap nombre real que compleixi l\'equació exponencial.</p>';
        } else if (res.tipo === 'superior') {
          h += '<p class="ap-note">L\'exponent és de grau ' + S.pGrado(Ex) +
            ': l\'equació ' + K(T(Ex) + ' = ' + num(t, 4)) + ' es resoldria amb les tècniques de l\'apartat de factorització.</p>';
        }
        h += '<p class="ap-note">Compara les dues vies: l\'exacta dona nombres com ' + K('x = 4') +
          ' i la logarítmica dona decimals. Quan totes dues són possibles, l\'exacta és la bona; ' +
          'quan no hi ha potència exacta, el logaritme és l\'única sortida.</p>';
        return h;
      }));
  };

  /* ==================================================================
     13 · Tema 3.8 · cambio de variable t = a^x
     ================================================================== */
  R.expoCambioVar = function (node) {
    S.shell(node, 'Canvi de variable t = a^x',
      'Resol ' + K('p\\,a^{2x} + q\\,a^{x} + r = 0') + ' amb el canvi ' + K('t = a^{x}') +
      '. Escriu la base i els tres coeficients enters: <code>2</code>, <code>1</code>, <code>-5</code>, <code>4</code> ' +
      'correspon a ' + K('4^{x} - 5\\cdot 2^{x} + 4 = 0') + '. Amb ' + K('p = 0') +
      ' l\'equació en ' + K('t') + ' és de primer grau.',
      [
        { id: 'a', label: 'Base a', type: 'number', value: 2, min: 2, max: 12, step: 1, ancho: '7rem' },
        { id: 'p', label: 'p (coeficient de a^{2x})', type: 'number', value: 1, step: 1, ancho: '9rem' },
        { id: 'q', label: 'q (coeficient de a^{x})', type: 'number', value: -5, step: 1, ancho: '9rem' },
        { id: 'r', label: 'r (terme independent)', type: 'number', value: 4, step: 1, ancho: '9rem' },
        chips([
          { txt: '4^x − 5·2^x + 4 = 0', tip: 'dues solucions', set: { a: 2, p: 1, q: -5, r: 4 } },
          { txt: '9^x − 4·3^x + 3 = 0', tip: 'dues solucions exactes', set: { a: 3, p: 1, q: -4, r: 3 } },
          { txt: '9^x − 3^x − 6 = 0', tip: 'un valor de t negatiu es descarta', set: { a: 3, p: 1, q: -1, r: -6 } },
          { txt: '2^x + 2^(x+1) = 12', tip: 'p = 0: primer grau en t', set: { a: 2, p: 0, q: 3, r: -12 } },
          { txt: '4^x + 2^x + 1 = 0', tip: 'cap t positiu', set: { a: 2, p: 1, q: 1, r: 1 } },
          { txt: '4^x − 6·2^x + 8 = 0', tip: 'totes dues solucions enteres', set: { a: 2, p: 1, q: -6, r: 8 } },
          { txt: '25^x − 5^x = 0', tip: 'sense terme independent', set: { a: 5, p: 1, q: -1, r: 0 } }
        ])
      ],
      safe(function (v) {
        var a = S.entero(v.a, 2, 12, 'La base');
        var p = S.entero(v.p, -200, 200, 'El coeficient p');
        var q = S.entero(v.q, -400, 400, 'El coeficient q');
        var r = S.entero(v.r, -2000, 2000, 'El coeficient r');
        if (p === 0 && q === 0) throw Error('Amb p = 0 i q = 0 no queda cap exponencial. Canvia p o q.');

        var izq = (p ? (p === 1 ? '' : p) + (a * a) + '^{\\,x}' : '') +
          (q ? (q > 0 ? (p ? ' + ' : '') : ' - ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + a + '^{\\,x}' : '') +
          (r ? (r > 0 ? ' + ' : ' - ') + Math.abs(r) : '');
        var h = S.expr('Equació exponencial', izq + ' = 0');
        h += cadena([
          ['Ho escric tot amb la mateixa base', (p ? (p === 1 ? '' : p) + '\\left(' + a + '^{\\,x}\\right)^{2}' : '') +
            (q ? (q > 0 ? (p ? ' + ' : '') : ' - ') + (Math.abs(q) === 1 ? '' : Math.abs(q)) + a + '^{\\,x}' : '') +
            (r ? (r > 0 ? ' + ' : ' - ') + Math.abs(r) : '') + ' = 0'],
          ['Canvi de variable', 't = ' + a + '^{\\,x}, \\quad t > 0', 'eq-clave'],
          ['Equació en t', T(S.pDe([r, q, p])) + ' = 0']
        ]);

        var Q = S.solCuadratica(new F(p), new F(q), new F(r));
        if (p !== 0) {
          h += S.kvs([
            'discriminant ' + K('\\Delta = ' + S.nc(Q.disc, 0)),
            Q.tipo === 'dos' ? 'dos valors de t' : (Q.tipo === 'doble' ? 'un valor doble de t' : 'cap valor real de t')
          ]);
        }
        var ts = Q.raices || [];
        if (!ts.length) {
          h += '<p class="ap-warn">L\'equació en ' + K('t') +
            ' no té solucions reals, així que l\'exponencial tampoc té solució.</p>';
          return h;
        }

        var filas = [], solucion = [];
        ts.forEach(function (tt) {
          var tv = tt.val();
          if (!(tv > 1e-12)) {
            filas.push({
              celdas: [K('t = ' + tt.tex()), K(num(tv, 4)),
                K('\\text{—}'),
                S.badge('descartat: ' + a + '^x mai no és negatiu ni 0', 'no')]
            });
            return;
          }
          var kk = potExacta(tv, a);
          var xTex, xVal;
          if (kk !== null) { xTex = 'x = ' + kk; xVal = kk; }
          else {
            xVal = logb(tv, a);
            xTex = 'x = \\log_{' + a + '} ' + num(tv, 4) + ' = \\dfrac{\\ln ' + num(tv, 4) + '}{\\ln ' + a + '} \\approx ' + num(xVal, 5);
          }
          solucion.push({ tex: kk !== null ? String(kk) : num(xVal, 5), val: xVal, exacta: kk !== null });
          filas.push({
            celdas: [K('t = ' + tt.tex()), K(num(tv, 4)), K(xTex),
              S.badge(kk !== null ? 'solució exacta' : 'solució aproximada', 'si')],
            clase: 'ap-ok-row'
          });
        });
        h += '<h5>Desfaig el canvi: ' + K('a^{x} = t') + '</h5>';
        h += S.tabla(['Valor de t', 'Aproximació', 'Desfaig el canvi', 'Veredicte'], filas);
        h += S.resultado(K(solucion.length
          ? '\\{' + solucion.map(function (s) { return s.tex; }).join(',\\; ') + '\\}'
          : '\\varnothing'), 'conjunt solució');
        h += '<p class="ap-note">La condició ' + K('t > 0') +
          ' no és un adorn: és la que obliga a descartar els valors negatius o nuls de ' + K('t') +
          '. Oblidar-la és donar per bona una solució que no existeix.</p>';
        if (solucion.length) {
          h += rectaPuntos(solucion.map(function (s) {
            return { x: s.val, tex: num(s.val, 3), col: COL.verde };
          }), 'Solucions sobre la recta real', 'Cada punt verd és un valor de x que compleix l\'equació.');
        }
        return h;
      }));
  };

  /* ==================================================================
     14 · Tema 3.8 · modelos exponenciales: despejar el tiempo
     ================================================================== */
  R.expoModelos = function (node) {
    S.shell(node, 'Interès compost, població i desintegració',
      'Tria el model i les dades; l\'applet planteja l\'equació exponencial i aïlla el temps amb logaritmes. ' +
      'Els decimals, amb coma o amb punt: <code>3,5</code>. En el model de desintegració, ' +
      'la dada «semivida» és el temps que triga la quantitat a reduir-se a la meitat.',
      [
        { id: 'modelo', label: 'Model', type: 'select', value: 'interes',
          options: [
            { value: 'interes', label: 'interès compost' },
            { value: 'poblacion', label: 'creixement continu' },
            { value: 'desint', label: 'desintegració radioactiva' }
          ] },
        { id: 'c0', label: 'Quantitat inicial', type: 'text', value: '1000', ancho: '9rem' },
        { id: 'obj', label: 'Quantitat final', type: 'text', value: '2000', ancho: '9rem' },
        { id: 'tasa', label: 'Taxa anual en % (interès i població)', type: 'text', value: '3', ancho: '11rem' },
        { id: 'semi', label: 'Semivida T (desintegració)', type: 'text', value: '5730', ancho: '11rem' },
        { id: 'graf', label: 'Mostra el gràfic del model', type: 'check', value: true },
        chips([
          { txt: '1000 € al 3% fins a duplicar', tip: 'interès compost', set: { modelo: 'interes', c0: '1000', obj: '2000', tasa: '3' } },
          { txt: '5000 € al 4,5% fins a 7500 €', tip: 'interès compost', set: { modelo: 'interes', c0: '5000', obj: '7500', tasa: '4,5' } },
          { txt: '800 € al 1,2% fins a 1000 €', tip: 'taxa petita, molts anys', set: { modelo: 'interes', c0: '800', obj: '1000', tasa: '1,2' } },
          { txt: '12000 € al 6% fins a 9000 €', tip: 'la quantitat final és menor: el temps surt negatiu', set: { modelo: 'interes', c0: '12000', obj: '9000', tasa: '6' } },
          { txt: 'Població 2500 → 10000 al 4 %', tip: 'creixement continu', set: { modelo: 'poblacion', c0: '2500', obj: '10000', tasa: '4' } },
          { txt: 'Població 40000 → 55000 al 1,8 %', tip: 'creixement continu lent', set: { modelo: 'poblacion', c0: '40000', obj: '55000', tasa: '1,8' } },
          { txt: 'Carboni 14: del 100 % al 25 %', tip: 'desintegració, dues semivides exactes', set: { modelo: 'desint', c0: '100', obj: '25', semi: '5730' } },
          { txt: 'Carboni 14: del 100 % al 31 %', tip: 'datació d\'una mostra', set: { modelo: 'desint', c0: '100', obj: '31', semi: '5730' } },
          { txt: 'Iode 131: de 80 mg a 5 mg', tip: 'semivida de 8 dies', set: { modelo: 'desint', c0: '80', obj: '5', semi: '8' } }
        ])
      ],
      safe(function (v) {
        var c0 = S.real(v.c0, undefined, undefined, 'La quantitat inicial');
        var cf = S.real(v.obj, undefined, undefined, 'La quantitat final');
        if (!(c0 > 0)) throw Error('La quantitat inicial ha de ser positiva: no es pot partir de 0 ni d\'una quantitat negativa.');
        if (!(cf > 0)) throw Error('La quantitat final ha de ser positiva: una exponencial mai no val 0 ni pren valors negatius.');
        var razon = cf / c0;
        var modelo = String(v.modelo || 'interes');
        var h = '';

        /* ---- datos comunes del modelo elegido ---- */
        var nombreT, unidad, ecTex, despTex, base, t, kTex, extra = '';
        if (modelo === 'interes') {
          var p = S.real(v.tasa, -99.999, 1000, 'La taxa d\'interès');
          if (Math.abs(p) < 1e-12) throw Error('Amb un interès del 0 % el capital no canvia mai: l\'equació no té solució tret que ja partis de la quantitat final.');
          var i = p / 100;
          base = 1 + i;
          nombreT = 'anys'; unidad = 'anys';
          h += S.expr('Model d\'interès compost', 'C(t) = C_0\\,(1+i)^{t}', true);
          h += S.kvs([
            'capital inicial ' + K('C_0 = ' + num(c0, 2)) + ' €',
            'capital final ' + K('C = ' + num(cf, 2)) + ' €',
            'rèdit anual ' + K('i = ' + num(p, 3) + '\\,\\% = ' + num(i, 5)),
            'factor de capitalització ' + K('1+i = ' + num(base, 5))
          ]);
          ecTex = num(cf, 2) + ' = ' + num(c0, 2) + '\\cdot(' + num(base, 5) + ')^{t}';
          despTex = '(' + num(base, 5) + ')^{t} = \\dfrac{' + num(cf, 2) + '}{' + num(c0, 2) + '} = ' + num(razon, 6);
          t = Math.log(razon) / Math.log(base);
          kTex = 't = \\log_{' + num(base, 5) + '}\\left(' + num(razon, 6) + '\\right) = \\dfrac{\\ln ' + num(razon, 6) + '}{\\ln ' + num(base, 5) + '}';
          var tDob = Math.log(2) / Math.log(base);
          extra = 'Amb aquest rèdit, el capital tarda ' + S.esc(ntxt(tDob, 2)) + ' anys a duplicar-se, ' +
            'sigui com sigui la quantitat de partida: en l\'interès compost el temps de duplicació no depèn de ' + K('C_0') + '.';
        } else if (modelo === 'poblacion') {
          var pp = S.real(v.tasa, -99.999, 1000, 'La taxa de creixement');
          if (Math.abs(pp) < 1e-12) throw Error('Amb una taxa del 0 % la població es queda igual: no hi ha cap instant en què assoleixi una altra quantitat.');
          var kk = pp / 100;
          base = Math.exp(kk);
          nombreT = 'anys'; unidad = 'anys';
          h += S.expr('Model de creixement continu', 'P(t) = P_0\\,e^{k t}', true);
          h += S.kvs([
            'població inicial ' + K('P_0 = ' + num(c0, 2)),
            'població final ' + K('P = ' + num(cf, 2)),
            'taxa contínua ' + K('k = ' + num(pp, 3) + '\\,\\% = ' + num(kk, 5)),
            'factor anual equivalent ' + K('e^{k} = ' + num(base, 5))
          ]);
          ecTex = num(cf, 2) + ' = ' + num(c0, 2) + '\\cdot e^{' + num(kk, 5) + 't}';
          despTex = 'e^{' + num(kk, 5) + 't} = \\dfrac{' + num(cf, 2) + '}{' + num(c0, 2) + '} = ' + num(razon, 6);
          t = Math.log(razon) / kk;
          kTex = 't = \\dfrac{\\ln ' + num(razon, 6) + '}{' + num(kk, 5) + '}';
          extra = 'Aquí el logaritme natural és la drecera evident: com que la base de la potència és ' + K('e') +
            ', en prendre neperians l\'exponent baixa net i no cal cap canvi de base.';
        } else {
          var TT = S.real(v.semi, undefined, undefined, 'La semivida');
          if (!(TT > 0)) throw Error('La semivida ha de ser un temps positiu: és el que triga la mostra a reduir-se a la meitat.');
          base = 0.5;
          nombreT = 'unitats de temps'; unidad = 'unitats de temps (les mateixes que la semivida)';
          h += S.expr('Model de desintegració', 'N(t) = N_0\\cdot\\left(\\dfrac{1}{2}\\right)^{t/T}', true);
          h += S.kvs([
            'quantitat inicial ' + K('N_0 = ' + num(c0, 3)),
            'quantitat final ' + K('N = ' + num(cf, 3)),
            'semivida ' + K('T = ' + num(TT, 3)),
            'fracció que queda ' + K('\\dfrac{N}{N_0} = ' + num(razon, 6))
          ]);
          ecTex = num(cf, 3) + ' = ' + num(c0, 3) + '\\cdot\\left(\\dfrac{1}{2}\\right)^{t/' + num(TT, 3) + '}';
          despTex = '\\left(\\dfrac{1}{2}\\right)^{t/' + num(TT, 3) + '} = ' + num(razon, 6);
          t = TT * Math.log(razon) / Math.log(0.5);
          kTex = '\\dfrac{t}{' + num(TT, 3) + '} = \\log_{1/2}\\left(' + num(razon, 6) + '\\right)' +
            ' = \\dfrac{\\ln ' + num(razon, 6) + '}{\\ln 0{,}5} \\quad\\Longrightarrow\\quad t = ' + num(TT, 3) + '\\cdot\\dfrac{\\ln ' + num(razon, 6) + '}{\\ln 0{,}5}';
          var nSemi = Math.log(razon) / Math.log(0.5);
          extra = 'La quantitat final és ' + K('' + num(razon, 6)) + ' vegades la inicial, és a dir, ' +
            S.esc(ntxt(nSemi, 3)) + ' semivides. Fixa\'t que aquest nombre no depèn de les unitats: només del quocient ' + K('N/N_0') + '.';
        }

        /* ---- la cadena de transformaciones ---- */
        h += cadena([
          ['Plantejo l\'equació amb les dades', ecTex],
          ['Aïllo la potència', despTex, 'eq-clave'],
          ['Prenc logaritmes i aïllo l\'exponent', kTex]
        ]);

        /* ---- resultado ---- */
        if (!Number.isFinite(t)) {
          h += '<p class="ap-warn">Amb aquestes dades l\'exponent no es pot aïllar: revisa que les dues quantitats siguin positives i que la taxa no sigui nul·la.</p>';
          return h;
        }
        h += S.resultado(K('t \\approx ' + num(t, 4)), 'temps, en ' + unidad);
        if (t < 0) {
          h += '<p class="ap-warn">El temps surt negatiu. Això no és un error de càlcul: significa que la quantitat final ' +
            'és anterior a la inicial dins del model, és a dir, que aquest valor es va assolir ' + S.esc(ntxt(-t, 3)) +
            ' unitats de temps <em>abans</em> de l\'instant que has pres com a origen. En un problema real cal ' +
            'interpretar-ho o descartar-ho, però l\'equació no menteix.</p>';
        }
        h += '<p class="ap-note">' + extra + '</p>';

        /* ---- comprobación numérica ---- */
        var recalculo;
        if (modelo === 'desint') {
          recalculo = c0 * Math.pow(0.5, t / S.real(v.semi, undefined, undefined, 'La semivida'));
        } else {
          recalculo = c0 * Math.pow(base, t);
        }
        h += S.tabla(['Comprovació', 'Valor'], [
          { celdas: [K('t'), K(num(t, 6))] },
          { celdas: ['Quantitat que prediu el model en aquest instant', K(num(recalculo, 4))] },
          { celdas: ['Quantitat final que demanades', K(num(cf, 4))] },
          { celdas: ['Coincideixen?', Math.abs(recalculo - cf) < 1e-6 * Math.max(1, Math.abs(cf))
            ? S.badge('sí, l\'aïllament és correcte', 'si') : S.badge('hi ha una desviació per l\'arrodoniment', 'avi')] }
        ]);

        /* ---- gráfica ---- */
        if (v.graf) {
          var tmax = Math.max(1, Math.abs(t) * 1.6);
          var f;
          if (modelo === 'desint') {
            var Tg = S.real(v.semi, undefined, undefined, 'La semivida');
            f = function (x) { return c0 * Math.pow(0.5, x / Tg); };
          } else {
            f = function (x) { return c0 * Math.pow(base, x); };
          }
          var g = function () { return cf; };
          var ymin = 0, ymax = Math.max(f(0), f(tmax), cf) * 1.2;
          if (!Number.isFinite(ymax) || ymax <= 0) ymax = Math.max(1, cf * 2);
          h += S.ejes({
            xmin: Math.min(0, t * 1.3), xmax: tmax, ymin: ymin, ymax: ymax, W: 1000, H: 520,
            paso: Math.max(1, Math.round((tmax - Math.min(0, t * 1.3)) / 10)),
            pasoY: Math.max(1, Math.round(ymax / 8)),
            curvas: [
              { f: f, col: COL.azul, label: 'model', lx: 640, ly: 70 },
              { f: g, col: COL.naranja, label: 'quantitat final', lx: 640, ly: 120, dash: true }
            ],
            puntos: [{ x: t, y: cf, col: COL.verde, tex: 't = ' + num(t, 2) }],
            label: 'Gràfica del model exponencial i de la quantitat buscada',
            cap: 'La corba blava és la quantitat en funció del temps; la recta taronja, la quantitat que vols assolir. ' +
              'El punt verd és la solució de l\'equació: l\'instant en què totes dues coincideixen.'
          });
        }

        h += '<div class="mx-info"><b>Com es tradueix l\'enunciat.</b> En aquests problemes la incògnita gairebé sempre ' +
          'és a l\'exponent, així que el guió és sempre el mateix: escric el model, substitueixo les dades, ' +
          'aïllo la potència deixant-la sola en un membre i només llavors prenc logaritmes. ' +
          'Prendre logaritmes abans d\'aïllar la potència és l\'error més car, perquè ' + K('\\log(a+b)') +
          ' no es pot descompondre.</div>';
        return h;
      }));
  };

  /* ==================================================================
     Registro terminado: aviso al núcleo de que el módulo B está listo
     ================================================================== */
  S.extraB = true;
  if (S.monta) S.monta();
})();
