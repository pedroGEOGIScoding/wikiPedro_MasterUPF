/* =====================================================================
   sys-applets-c.js · Módulo C del Tema 4 «Sistemas de ecuaciones e
   inecuaciones» · 1.º de Bachillerato · Matemáticas Aplicadas a las CCSS
   Ruta: 1-BatxMatesCCSS/sistemas-ecuaciones-inecuaciones/assets/sys-applets-c.js

   Cubre los apartados 4.12, 4.13 y 4.14:

     4.12 · Sistemas de inecuaciones lineales y su interpretación gráfica
        - semiplano   : una inecuación a x + b y <= c es un semiplano.
                        Recta frontera continua o discontinua según el
                        signo, punto de prueba editable con veredicto y
                        sombreado del semiplano que corresponde.
        - recinto     : hasta cinco inecuaciones (una por línea) cuyo
                        recinto factible se dibuja como intersección de
                        semiplanos, con la tabla de vértices EXACTOS, el
                        aviso de recinto vacío o no acotado y la
                        comprobación de un punto inecuación a inecuación.
        - optimiza    : función objetivo F = p x + q y evaluada en cada
                        vértice del recinto (valor exacto con fracciones),
                        máximo y mínimo destacados y recta de nivel
                        F = k deslizante dibujada sobre el recinto.

     4.13 · Sistemas de ecuaciones no lineales
        - noLinealGraf: recta con parábola, recta con circunferencia,
                        hipérbola x y = k y dos cónicas. Dibuja las dos
                        curvas, marca los cortes y cuenta las soluciones.
        - noLinealPaso: resolución por sustitución con TODOS los pasos,
                        comprobación de cada par en las dos ecuaciones y
                        descarte razonado de las soluciones que el
                        contexto no admite (longitudes negativas, etc.).

     4.14 · Práctica del tema
        - autoevaluacion: generador aleatorio con SEMILLA VISIBLE y ocho
                        tipos de cuestión de todo el tema (clasificar un
                        sistema, resolver un 2×2, Gauss 3×3, rango,
                        recinto, sistema no lineal, semiplano y problema
                        contextualizado), con corrección inmediata,
                        explicación completa y contador de aciertos.
        - diagnostico : informa de qué módulos han cargado (capa lineal y
                        módulos A, B y C) y ejecuta comprobaciones
                        internas del motor, mostrando una tabla de
                        resultados y los avisos registrados.

   ---------------------------------------------------------------------
   Dependencias
   ---------------------------------------------------------------------
   Se carga DESPUÉS de:
     assets/sys-applets.js       (núcleo window.SYS: shell, Frac, KaTeX,
                                  tabla, paso, expr, badge, kvs, SVG…)
     assets/sys-applets-lin.js   (capa lineal: parseInec, parseInecs,
                                  inecTex, cumple, vertices,
                                  recintoAcotado, evalObjetivo, plano,
                                  corte, curva, noLineal, discute,
                                  resuelve, gauss, rango, det, cramer,
                                  sustitucion, igualación, reducción…)

   Este módulo NO redefine ninguna de esas utilidades: solo las usa y
   registra sus siete applets en S.registry. Toda la aritmética que se
   muestra al alumno es exacta (fracciones con BigInt, S.Frac); la coma
   flotante aparece únicamente al dibujar y al comprobar de forma
   aproximada las soluciones irracionales.

   ---------------------------------------------------------------------
   Cómo se escriben las entradas (se repite en la ayuda de cada applet)
   ---------------------------------------------------------------------
     Inecuaciones : 2x-3y<=6 · x>=0 · y<x+2 · 3x+2y>12
                    (símbolos <= >= < > , una por línea en el recinto)
     Ecuaciones   : x^2+y^2=25 · y=x^2-1 · xy=6 · 2x-y=1
                    (el producto se puede escribir xy o x*y; la potencia
                     con ^ ; se admiten fracciones 3/4 y decimales 0,5)
     Puntos       : cada coordenada en su casilla, admite 3, -2, 0,5, 3/4

   Sin OJS, sin CDN, sin dependencias externas. ES5 (var/function) salvo
   BigInt, que ya usa el núcleo.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.SYS;
  if (!S) {
    if (window.console && console.error) {
      console.error('[systems] sys-applets-c.js needs sys-applets.js (core) loaded before.');
    }
    return;
  }
  if (!S.parseInec || !S.vertices || !S.noLineal) {
    if (window.console && console.error) {
      console.error('[systems] sys-applets-c.js needs sys-applets-lin.js (linear layer) loaded before.');
    }
  }

  var R = S.registry;
  var K = S.K, KD = S.KD, F = S.Frac, COL = S.COL;

  /* ==================================================================
     0 · utilidades comunes del módulo
     ================================================================== */
  function fr(n, d) { return new F(n, d === undefined ? 1 : d); }
  function FZ() { return fr(0); }
  function num(f) { return (f && typeof f.val === 'function') ? f.val() : Number(f); }
  function fTex(f) { return (f && typeof f.tex === 'function') ? f.tex() : String(f); }

  /* Cadena de texto -> Frac, con mensaje amable si no se entiende. */
  function leeNum(txt, nombre) {
    var s = String(txt === undefined || txt === null ? '' : txt).trim();
    if (s === '') {
      throw Error((nombre || 'The number') + ' it is empty. Write an integer (3), a decimal with a comma (0.5), or a fraction (3/4).');
    }
    try {
      return S.fracDe(s);
    } catch (e) {
      throw Error((nombre || 'The number') + ': ' + e.message);
    }
  }

  function aviso(t, clase) { return '<div class="' + (clase || 'mx-info') + '">' + t + '</div>'; }
  function nota(t) { return '<div class="ap-nota">' + t + '</div>'; }
  function sub(t) { return '<h5 class="ap-sub">' + S.esc(t) + '</h5>'; }
  function cajas(items) {
    return '<div class="eq-check">' + items.map(function (i) {
      return '<div class="eq-check-caja' + (i.clase ? ' ' + i.clase : '') + '">' + i.html + '</div>';
    }).join('') + '</div>';
  }
  function errorHTML(e, ayuda) {
    var m = (e && e.message) ? e.message : String(e);
    return '<div class="mx-bad ap-err">' + S.esc(m) + '</div>' +
      (ayuda ? nota(ayuda) : '');
  }
  /* Envuelve un compute para que ningún fallo deje la salida vacía. */
  function seguro(fn, ayuda) {
    return function (v, ctl, out, api) {
      try {
        var h = fn(v, ctl, out, api);
        if (h === undefined || h === null || h === '') {
          return aviso('Type the data in the boxes above or press one of the stage buttons.');
        }
        return h;
      } catch (e) {
        if (window.SYS && window.SYS.log) window.SYS.log.push({ applet: 'module C', error: (e && e.message) || String(e) });
        return errorHTML(e, ayuda);
      }
    };
  }

  var AYUDA_INEC = 'Remember how the inequations are written: <code>2x-3y&lt;=6</code>, ' +
    '<code>x&gt;=0</code>, <code>y&lt;x+2</code>, <code>3x+2y&gt;12</code>. ' +
    'The symbols are <code>&lt;=</code>, <code>&gt;=</code>, <code>&lt;</code> and <code>&gt;</code>.';
  var AYUDA_CURVA = 'Remember how the equations are written: <code>y=x^2-1</code>, ' +
    '<code>x^2+y^2=25</code>, <code>xy=6</code>, <code>2x-y=1</code>. ' +
    'Power is written with <code>^</code> and the product of unknowns as <code>xy</code> or <code>x*y</code>.';

  /* Símbolo de la relación en texto llano y en TeX. */
  var RELTX = { '<=': '≤', '>=': '≥', '<': '<', '>': '>', '=': '=' };
  var RELTEX = { '<=': '\\le', '>=': '\\ge', '<': '<', '>': '>', '=': '=' };
  function estricta(rel) { return rel === '<' || rel === '>'; }

  /* Recta frontera de una inecuación, lista para S.plano */
  function frontera(I, color, etiqueta) {
    return {
      a: I.a, b: I.b, c: I.c, color: color || COL.azul,
      etiqueta: etiqueta, dash: estricta(I.rel) ? '10 7' : null, ancho: 3.4
    };
  }

  /* ¿Hay algún punto que cumpla todas las inecuaciones?  Comprobación
     numérica sobre una malla: sirve solo para avisar de un recinto vacío,
     nunca para calcular (los vértices son exactos). */
  function hayFactible(inecs) {
    var L = inecs.map(function (I) {
      return { a: num(I.a), b: num(I.b), c: num(I.c), rel: I.rel };
    });
    function vale(x, y) {
      for (var k = 0; k < L.length; k++) {
        var s = L[k].a * x + L[k].b * y - L[k].c;
        var e = 1e-9;
        if (L[k].rel === '<=' && s > e) return false;
        if (L[k].rel === '<' && s >= -e) return false;
        if (L[k].rel === '>=' && s < -e) return false;
        if (L[k].rel === '>' && s <= e) return false;
        if (L[k].rel === '=' && Math.abs(s) > e) return false;
      }
      return true;
    }
    var paso, x, y;
    for (paso = 0; paso < 2; paso++) {
      var h = paso === 0 ? 1 : 0.2;
      var lim = paso === 0 ? 40 : 12;
      for (x = -lim; x <= lim; x += h) {
        for (y = -lim; y <= lim; y += h) {
          if (vale(x, y)) return { hay: true, x: x, y: y };
        }
      }
    }
    return { hay: false };
  }

  /* Tabla «inecuación por inecuación» para un punto dado. */
  function tablaComprueba(inecs, x, y) {
    var filas = inecs.map(function (I, i) {
      var val = I.a.por(x).mas(I.b.por(y));
      var ok = S.cumple(I, x, y);
      return [
        '(' + (i + 1) + ') $' + S.inecTex(I) + '$',
        '$' + fTex(val) + ' ' + RELTEX[I.rel] + ' ' + fTex(I.c) + '$',
        S.badge(ok ? 'is met' : 'not met', ok ? 'si' : 'no')
      ];
    });
    return S.tabla(['Inequalities', 'Substituting the point', 'Is it true?'], filas, { thPrimera: false });
  }

  /* ==================================================================
     1 · semiplano · una inecuación lineal es un semiplano
     ================================================================== */
  R.semiplano = function (node) {
    return S.shell(node, 'An inequality is a semiplane',
      'Write a linear inequation on the two unknowns, as written in the notebook: ' +
      '<code>2x-3y&lt;=6</code>, <code>x&gt;=0</code>, <code>and&lt;x+2</code> or <code>3x+2y&gt;12</code>. ' +
      'The symbols are valid <code>&lt;=</code> (less or equal), <code>&gt;=</code> (greater or equal), ' +
      '<code>&lt;</code> and <code>&gt;</code>. Then choose one <b>test point</b> writing his two ' +
      'coordinates (valid integers, decimals with commas and fractions: <code>3</code>, <code>-2</code>, ' +
      '<code>0,5</code>, <code>3/4</code>). Look at three things: whether the boundary is drawn continuous or ' +
      'discontinuous, what happens when the point is substituted and which side of the line is shaded.',
      [
        { id: 'inec', label: 'Inequalities', type: 'text', value: '2x-3y<=6', place: '2x-3y<=6', ancho: '15rem' },
        { id: 'px', label: 'x of the test point', type: 'text', value: '0', ancho: '8rem' },
        { id: 'py', label: 'and the test point', type: 'text', value: '0', ancho: '8rem' },
        { id: 'ver', label: 'Shade the semi-plane', type: 'check', value: true },
        {
          type: 'presets', list: [
            {
              label: '2x − 3y ≤ 6', title: 'Continuous border: the points of the line are worth',
              apply: function (c) { c.inec.value = '2x-3y<=6'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'y < x + 2', title: 'Discontinuous border: the line is out',
              apply: function (c) { c.inec.value = 'y<x+2'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'x ≥ 0', title: 'Vertical semiplane: the condition of non-negativity',
              apply: function (c) { c.inec.value = 'x>=0'; c.px.value = '2'; c.py.value = '1'; }
            },
            {
              label: '3x + 2y > 12', title: 'Strict inequality with origin outside',
              apply: function (c) { c.inec.value = '3x+2y>12'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'y ≤ 4', title: 'Horizontal Semiplane',
              apply: function (c) { c.inec.value = 'y<=4'; c.px.value = '0'; c.py.value = '0'; }
            },
            {
              label: 'Point on the border', title: 'The point (3.0) is right on the line 2x − 3y = 6',
              apply: function (c) { c.inec.value = '2x-3y<=6'; c.px.value = '3'; c.py.value = '0'; }
            }
          ]
        }
      ],
      seguro(function (v) {
        var I = S.parseInec(v.inec);
        var x0 = leeNum(v.px, 'The abscissa of the test point');
        var y0 = leeNum(v.py, 'The ordinate of the test point');
        var h = '';

        h += S.expr('Proposed inequity', S.inecTex(I));

        /* --- paso 1 · la recta frontera --- */
        var rectaTex = S.rectaTex({ a: I.a, b: I.b, c: I.c });
        var expl = S.explicitaTex({ a: I.a, b: I.b, c: I.c });
        h += S.paso(1,
          'We change the sign of inequality by an equal: that gives the <strong>line Border</strong>, ' +
          'which separates the plane into two semiplanes.<br>' + KD(rectaTex) +
          'Solved for Remains ' + K(expl) + '.');

        /* --- paso 2 · continua o discontinua --- */
        h += S.paso(2,
          (estricta(I.rel)
            ? 'Inequality is <strong>strict</strong> (' + RELTX[I.rel] + '), so the points of the ' +
              'line <strong>no</strong> they belong to the solution: the border is drawn <strong>discontinuous</strong>.'
            : 'Inequality <strong> is not strict</strong> (' + RELTX[I.rel] + '), so the points of the ' +
              'line <strong>yes</strong> they belong to the solution: the border is drawn <strong>continue</strong>.'),
          'ap-paso-clave');

        /* --- paso 3 · el punto de prueba --- */
        var val = I.a.por(x0).mas(I.b.por(y0));
        var cumple = S.cumple(I, x0, y0);
        var enFrontera = val.cmp(I.c) === 0;
        h += S.paso(3,
          'Substitute the test point ' + K(S.puntoTex(x0, y0)) + ' in the first member:' +
          KD(fTex(I.a) + '\\cdot\\left(' + fTex(x0) + '\\right) + ' +
            fTex(I.b) + '\\cdot\\left(' + fTex(y0) + '\\right) = ' + fTex(val)) +
          'and compare with ' + K(fTex(I.c)) + ': ' + K(fTex(val) + ' ' + RELTEX[I.rel] + ' ' + fTex(I.c)) +
          ' is ' + (cumple ? '<strong>cierto</strong>' : '<strong>falso</strong>') + '.');

        h += cajas([{
          clase: cumple ? 'eq-ok' : 'eq-ko',
          html: '<b>' + (cumple ? 'The test point YES meets the inequation' : 'The test point does not meet the inequity') + '</b><br>' +
            (enFrontera
              ? 'It is also just <b> over the line boundary</b>' +
                (estricta(I.rel)
                  ? 'As inequality is strict, it is excluded: it does not serve as a test point.'
                  : 'In this case, it is part of the solution. To decide the shading it is convenient ' +
                    'choose a point that is not on the line.')
              : 'Therefore, the half-plane solution is the <b>' + (cumple ? 'contiene' : 'does not contain') +
                '</b> at that point.')
        }]);

        /* --- paso 4 · el sombreado --- */
        h += S.paso(4,
          'We shade the right half-plane. A quick trick: if the origin ' + K('(0,0)') +
          ' it is not on the line, always try it; the accounts are immediate.', 'ap-paso-clave');

        var opciones = {
          W: 760, H: 540,
          titulo: 'Semiplane Solution ' + I.txt,
          rectas: [frontera(I, COL.azulOsc, S.rectaTex({ a: I.a, b: I.b, c: I.c }))],
          puntos: [{
            x: num(x0), y: num(y0), color: cumple ? COL.verde : COL.rojo,
            etiqueta: 'P(' + S.etq(num(x0), 2) + ', ' + S.etq(num(y0), 2) + ')'
          }],
          leyenda: [
            [COL.azulOsc, 'frontera ' + (estricta(I.rel) ? '(discontinues: does not enter)' : '(continue: if you enter)')],
            [cumple ? COL.verde : COL.rojo, 'test point ' + (cumple ? 'that meets' : 'which does not comply')]
          ],
          label: 'Semi-plane defined by ' + I.txt,
          cap: 'The colored zone collects <em>all</em> points of the plane that meet the inequation: ' +
            'are infinite, and so the solution is described with a region and not a list.'
        };
        if (v.ver) {
          opciones.regiones = [{ inecs: [I], color: COL.azul, alfa: 0.22, etiqueta: 'solution' }];
        }
        h += S.plano(opciones);

        h += S.kvs([
          'Border: ' + (estricta(I.rel) ? 'discontinua' : 'continua'),
          'Test point: ' + (cumple ? 'satisfies' : 'does not comply'),
          'Semi-plane: the ' + (cumple ? 'of point' : 'contrary to the point')
        ]);
        h += nota('Change the inequality symbol (e.g. from <code>&lt;=</code> to <code>&gt;=</code>) ' +
          'and check that the shading jumps to the other side of the same line.');
        return h;
      }, AYUDA_INEC));
  };

  /* ==================================================================
     2 · recinto · intersección de semiplanos
     ================================================================== */
  R.recinto = function (node) {
    return S.shell(node, 'Enclosure of a system of inequalities',
      'Write <b> up to five inequations, one on each line</b>, exactly as in the notebook: ' +
      '<code>x&gt;=0</code>, <code>and&gt;=0</code>, <code>x+y&lt;=6</code>, <code>2x-3y&lt;=6</code>, ' +
      '<code>and&lt;x+2</code>. The solution enclosure is the <b>intersection</b> of all semi-planes: the ' +
      'points that meet all the conditions at once. The applet calculates the vertices exactly ' +
      '(with fractions), notifies whether the enclosure is empty or unbounded and checks a condition-by-condition point.',
      [
        {
          id: 'sis', label: 'Inequalities system (one per line)', type: 'textarea', rows: 5,
          value: 'x>=0\ny>=0\nx+y<=6\n2x+y<=8', ancho: '19rem'
        },
        { id: 'px', label: 'x of the point', type: 'text', value: '2', ancho: '7rem' },
        { id: 'py', label: 'and the point', type: 'text', value: '2', ancho: '7rem' },
        { id: 'verV', label: 'Mark the vertices', type: 'check', value: true },
        {
          type: 'presets', list: [
            {
              label: 'Triangular enclosure', title: 'x>=0, y>=0, x+y<=6',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6'; c.px.value = '2'; c.py.value = '2'; }
            },
            {
              label: 'Production site', title: 'Four conditions: the typical linear programming polygon',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.px.value = '2'; c.py.value = '3'; }
            },
            {
              label: 'With fractional vertices', title: 'Cuts do not fall in whole points',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\n3x+2y<=12\n2x+5y<=16'; c.px.value = '1'; c.py.value = '1'; }
            },
            {
              label: 'Unbounded enclosure', title: 'A condition that closes the region is missing',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y>=4'; c.px.value = '3'; c.py.value = '3'; }
            },
            {
              label: 'Empty Enclosure', title: 'Two incompatible conditions',
              apply: function (c) { c.sis.value = 'x+y<=2\nx+y>=6\nx>=0'; c.px.value = '1'; c.py.value = '1'; }
            },
            {
              label: 'With strict inequality', title: 'An edge is outside the enclosure',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\ny<x+2\nx+y<=5'; c.px.value = '1'; c.py.value = '2'; }
            }
          ]
        }
      ],
      seguro(function (v) {
        var L = S.parseInecs(v.sis);
        if (L.length > 5) {
          throw Error('You have written ' + L.length + ' inequalities. In this applet fit a maximum of 5, ' +
            'one per line, so that the figure and vertex table are read well.');
        }
        if (L.length < 2) {
          throw Error('With a single inequity you have a half-plane, not an enclosure. Write at least two ' +
            'lines, for example:\nx>=0\ny>=0\nx+y<=6');
        }
        var x0 = leeNum(v.px, 'The Abscissa of the Point'), y0 = leeNum(v.py, 'The Order of the Point');
        var h = '';

        /* --- el sistema en LaTeX --- */
        h += S.expr('System of inequalities',
          '\\left\\{\\begin{array}{l}' + L.map(function (I) { return S.inecTex(I); }).join(' \\\\ ') +
          '\\end{array}\\right.');

        h += S.paso(1,
          'Each line is an <strong>semi-Flat</strong>: its boundary is the line line you get by putting ' +
          'the equal sign. We trace them all, continuous or discontinuous according to the sign.');

        var filasR = L.map(function (I, i) {
          return [
            '(' + (i + 1) + ')',
            '$' + S.inecTex(I) + '$',
            '$' + S.rectaTex({ a: I.a, b: I.b, c: I.c }) + '$',
            estricta(I.rel) ? 'discontinua' : 'continua'
          ];
        });
        h += S.tabla(['#', 'Inequalities', 'Line Border', 'Trazo'], filasR, { thPrimera: false });

        /* --- factibilidad --- */
        var fact = hayFactible(L);
        var V = [];
        try { V = S.vertices(L); } catch (e) { V = []; }

        h += S.paso(2,
          'The enclosure is the <strong>intersection</strong> the semiplans: they must all be fulfilled at the same time. ' +
          'Its <strong>vertices</strong> are the cuts of two borders that also satisfy the rest of the conditions.');

        if (!fact.hay) {
          h += cajas([{
            clase: 'eq-ko',
            html: '<b>Empty Enclosure</b><br>There is no point in the plan that meets all the conditions ' +
              'at the same time, the inequations are <b>inconsistent</b>. Check if two of them are asking for things ' +
              '(e.g., $x+y\\le 2$ and $x+y\\ge 6$).'
          }]);
        } else if (!V.length) {
          h += cajas([{
            clase: 'eq-ko',
            html: '<b>Enclosure without vertices</b><br>There are points that meet all the conditions, but none ' +
              'a pair of borders is cut within the enclosure: the region is a band or a semi-plane, without corners.'
          }]);
        } else {
          var filasV = V.map(function (p, i) {
            var rectas = p.rectas.filter(function (r, k, arr) { return arr.indexOf(r) === k; })
              .map(function (r) { return '(' + (r + 1) + ')'; }).join(' and ');
            return [
              '$V_{' + (i + 1) + '}$',
              '$' + fTex(p.x) + '$',
              '$' + fTex(p.y) + '$',
              '$' + p.tex + '$',
              rectas,
              p.abierto ? S.badge('excluido', 'no') : S.badge('incluido', 'si')
            ];
          });
          h += S.tabla(['Vertice', '$x$', '$y$', 'Exact Coordinates', 'Cut the lines', 'It belongs?'],
            filasV, { thPrimera: false });
          if (V.some(function (p) { return p.abierto; })) {
            h += nota('Vertices marked as <b>excluded</b> are on a discontinuous boundary: ' +
              'they will come as close to you as they want, but they won’t contain them.');
          }
        }

        /* --- acotado o no --- */
        var acot = false;
        try { acot = S.recintoAcotado(L); } catch (e) { acot = false; }
        h += S.paso(3,
          fact.hay
            ? (acot
              ? 'The enclosure is <strong>bounded</strong>: it fits into a large circle ' +
                'so it\'s a polygon with a finite number of vertices.'
              : 'The enclosure is <strong>not bounded</strong>: it extends indefinitely in some direction. ' +
                'In an optimization problem, this can cause there to be no maximum (or no minimum).')
            : 'Since the enclosure is empty, it makes no sense to talk about vertices or bounding.',
          'ap-paso-clave');

        /* --- comprobación del punto --- */
        var dentro = L.every(function (I) { return S.cumple(I, x0, y0); });
        h += S.paso(4, 'We check the point ' + K(S.puntoTex(x0, y0)) +
          ' condition to condition: only belongs to the enclosure if you meet them <strong>all</strong>.');
        h += tablaComprueba(L, x0, y0);
        h += cajas([{
          clase: dentro ? 'eq-ok' : 'eq-ko',
          html: '<b>' + (dentro ? 'The point belongs to the enclosure' : 'The point does not belong to the enclosure') + '</b><br>' +
            (dentro
              ? 'Meets the ' + L.length + ' conditions, so it\'s in the colored area.'
              : 'Only one condition fails to be left out: look at the row marked in red.')
        }]);

        /* --- figura --- */
        var puntos = [];
        if (v.verV) {
          V.forEach(function (p, i) {
            puntos.push({
              x: p.xv, y: p.yv, etiqueta: 'V' + (i + 1), color: COL.azulOsc, hueco: !!p.abierto
            });
          });
        }
        /* el rótulo de P se separa del rótulo «recinto», que va en el
           centro de la región coloreada */
        puntos.push({
          x: num(x0), y: num(y0), color: dentro ? COL.verde : COL.rojo,
          etiqueta: 'P(' + S.etq(num(x0), 2) + ', ' + S.etq(num(y0), 2) + ')', dx: 14, dy: 30
        });
        var opts = {
          W: 760, H: 540,
          titulo: fact.hay ? 'Feasible venue' : 'The conditions leave no point',
          rectas: L.map(function (I, i) { return frontera(I, i < 2 ? COL.gris || COL.eje : COL.azul, '(' + (i + 1) + ')'); }),
          puntos: puntos,
          leyenda: [
            [COL.azul, 'borders of the enclosure'],
            [dentro ? COL.verde : COL.rojo, 'checked point']
          ],
          label: 'Area defined by the inequation system',
          cap: 'The colored region is the whole solution of the system: the intersection of all semiplanes.'
        };
        if (fact.hay) opts.regiones = [{ inecs: L, color: COL.verde, alfa: 0.24, etiqueta: 'recinto' }];
        h += S.plano(opts);

        h += S.kvs([
          'Inequalities: ' + L.length,
          'Vertices: ' + V.length,
          'Area: ' + (!fact.hay ? 'empty' : (acot ? 'bounded' : 'not bounded')),
          'Point: ' + (dentro ? 'dentro' : 'fuera')
        ]);
        return h;
      }, AYUDA_INEC));
  };

  /* ==================================================================
     3 · optimiza · valores extremos sobre el recinto
     ================================================================== */
  R.optimiza = function (node) {
    return S.shell(node, 'Extreme values on the enclosure',
      'Write the <b>premises</b> with up to five inequations (one per line, such as <code>x&gt;=0</code>, ' +
      '<code>and&gt;=0</code>, <code>x+y&lt;=6</code>) and the coefficients of the <b>objective function</b> ' +
      '$F = p\\,x + q\\,y$ (admit integers, decimals with commas and fractions: <code>3</code>, <code>0.5</code>, ' +
      '<code>3/2</code>). The applet calculates $F$ at each vertex with exact values, highlights the maximum and the ' +
      'minimum and draw a <b>level line</b> $F = k$ that you can swipe to see how it sweeps the enclosure: ' +
      'the optimum is reached when the level line touches the enclosure for the last time.',
      [
        {
          id: 'sis', label: 'Enclosure (one inequity per line)', type: 'textarea', rows: 5,
          value: 'x>=0\ny>=0\nx+y<=6\n2x+y<=8', ancho: '18rem'
        },
        { id: 'p', label: 'p (coefficient of x)', type: 'text', value: '3', ancho: '7rem' },
        { id: 'q', label: 'q (coefficient of y)', type: 'text', value: '2', ancho: '7rem' },
        { id: 't', label: 'Level line (position)', type: 'range', min: 0, max: 100, step: 2, value: 50 },
        {
          type: 'presets', list: [
            {
              label: 'F = 3x + 2y', title: 'Maximum at an inner vertex of the edge',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.p.value = '3'; c.q.value = '2'; c.t.value = 60; }
            },
            {
              label: 'F = x + y', title: 'The level line is parallel to an edge: there is a draw',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.p.value = '1'; c.q.value = '1'; c.t.value = 80; }
            },
            {
              label: 'Minimum cost', title: 'Unbounded enclosure: there is minimum but not maximum',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y>=4\n2x+y>=6'; c.p.value = '2'; c.q.value = '3'; c.t.value = 30; }
            },
            {
              label: 'Fractional vertices', title: 'Optimums do not fall in whole points',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\n3x+2y<=12\n2x+5y<=16'; c.p.value = '5'; c.q.value = '4'; c.t.value = 70; }
            },
            {
              label: 'Target with fractions', title: 'F = 3/2 x + 1/2 y',
              apply: function (c) { c.sis.value = 'x>=0\ny>=0\nx+y<=6\n2x+y<=8'; c.p.value = '3/2'; c.q.value = '1/2'; c.t.value = 50; }
            }
          ]
        }
      ],
      seguro(function (v) {
        var L = S.parseInecs(v.sis);
        if (L.length > 5) {
          throw Error('You have written ' + L.length + ' inequalities. In this applet they fit a maximum of 5, one per line.');
        }
        var p = leeNum(v.p, 'The coefficient p'), q = leeNum(v.q, 'The coefficient q');
        if (p.n === 0n && q.n === 0n) {
          throw Error('If p = 0 and q = 0 the objective function is always 0 and there is nothing to optimize. ' +
            'Write for example p = 3 and q = 2 to study F = 3x + 2y.');
        }
        var fact = hayFactible(L);
        if (!fact.hay) {
          return S.expr('Objective function', 'F = ' + S.ecuTex([p, q], FZ(), ['x', 'y']).split('=')[0]) +
            cajas([{
              clase: 'eq-ko',
              html: '<b>The room is empty</b><br>There is no point that meets all the conditions, ' +
                'so the objective function can\'t be evaluated anywhere. Check the Inequalities: ' +
                'two of them probably contradict each other.'
            }]) + nota(AYUDA_INEC);
        }
        var E = S.evalObjetivo(L, { p: p, q: q });
        var objTex = 'F = ' + S.ecuTex([p, q], FZ(), ['x', 'y']).split(' = ')[0];
        var h = S.expr('Objective function', objTex);

        h += S.paso(1,
          'We draw the feasible enclosure and locate its <strong>vertices</strong>. In a problem of ' +
          'the optimal linear programming, if it exists, is always reached at a vertex (or at an entire edge) ' +
          'if the level line is parallel to it).');

        if (!E.vertices.length) {
          return h + cajas([{
            clase: 'eq-ko',
            html: '<b>The enclosure has no vertices</b><br>It is a band or a semi-plane without corners; ' +
              'in that case the objective function reaches neither maximum nor minimum at an isolated point. ' +
              'Add conditions like $x\\ge 0$ and $y\\ge 0$ to close it.'
          }]) + nota(AYUDA_INEC);
        }

        h += S.paso(2, 'We evaluate ' + K(objTex) + ' at each vertex, with exact values.');
        var filas = E.vertices.map(function (w, i) {
          var esMax = E.max && w.valor.cmp(E.max.valor) === 0;
          var esMin = E.min && w.valor.cmp(E.min.valor) === 0;
          return {
            clase: esMax ? 'ap-ok-row' : '',
            celdas: [
              '$V_{' + (i + 1) + '}$',
              '$' + w.tex.split('\\Rightarrow')[0] + '$',
              '$' + fTex(p) + '\\cdot' + fTex(w.x) + ' + ' + fTex(q) + '\\cdot' + fTex(w.y) + '$',
              '<b>$' + fTex(w.valor) + '$</b>',
              (esMax ? S.badge('maximum', 'si') : '') + (esMin ? S.badge('minimum', 'info') : '')
            ]
          };
        });
        h += S.tabla(['Vertice', 'Coordinates', 'Substitution', '$F$', ''], filas, { thPrimera: false });

        var acot = E.acotado;
        h += S.paso(3,
          'We compare the values obtained.<br>' +
          'Maximum: ' + K('F = ' + fTex(E.max.valor)) + ' en ' + K(S.puntoTex(E.max.x, E.max.y)) + '.<br>' +
          'Minimum: ' + K('F = ' + fTex(E.min.valor)) + ' en ' + K(S.puntoTex(E.min.x, E.min.y)) + '.' +
          (E.empatesMax.length > 1
            ? '<br>There is <strong>tie in the maximum</strong> between ' + E.empatesMax.length + ' vertices: ' +
              'the level line is parallel to that edge and all its points are optimal.'
            : '') +
          (E.empatesMin.length > 1
            ? '<br>There is <strong>tie in the minimum</strong> between ' + E.empatesMin.length + ' vertices.'
            : ''),
          'ap-paso-clave');

        if (!acot) {
          h += aviso('<b>Careful:</b> the Precinct <b>not bounded</b>. The values in the table are those of the ' +
            'vertices, but when moving away from the open part the objective function can grow (or decrease) without ' +
            'limit: one of the two extremes might not exist. See where it grows $F$ by moving the ' +
            'line level.');
        }

        /* --- recta de nivel deslizante --- */
        var vmin = E.min.valor, vmax = E.max.valor;
        var t = Number(v.t);
        if (!isFinite(t)) t = 50;
        var kNivel = vmin.mas(vmax.menos(vmin).por(fr(Math.round(t), 100)));
        h += S.paso(4,
          'The <strong>level line</strong> ' + K('F = k') + ' gathers the points where the objective function ' +
          'it\'s worth the same. All level lines are parallel to each other; when you slide them, the last point of the ' +
          'the room they touch is the optimum. Now ' + K('k = ' + fTex(kNivel)) + '.');

        var puntos = E.vertices.map(function (w, i) {
          var esMax = w.valor.cmp(E.max.valor) === 0, esMin = w.valor.cmp(E.min.valor) === 0;
          return {
            x: w.xv, y: w.yv, hueco: !!w.abierto,
            color: esMax ? COL.rojo : (esMin ? COL.verde : COL.azulOsc),
            etiqueta: 'V' + (i + 1) + ' · F=' + S.etq(w.valorNum, 2)
          };
        });
        h += S.plano({
          W: 780, H: 560,
          titulo: 'Enclosure, vertices and level line F = ' + S.etq(num(kNivel), 2),
          regiones: [{ inecs: L, color: COL.azul, alfa: 0.20, etiqueta: 'recinto' }],
          rectas: L.map(function (I) { return frontera(I, COL.azul); }).concat([
            /* rectas paralelas: cada rótulo en un punto distinto de su
               recta, para que no se pisen cuando los niveles se juntan */
            { a: p, b: q, c: kNivel, color: COL.naranja || COL.rojo, ancho: 4, dash: '12 8', pos: 0.80, etiqueta: 'F = ' + S.etq(num(kNivel), 2) },
            { a: p, b: q, c: E.max.valor, color: COL.rojo, ancho: 2.4, dash: '4 6', pos: 0.30, etiqueta: 'F max' },
            { a: p, b: q, c: E.min.valor, color: COL.verde, ancho: 2.4, dash: '4 6', pos: 0.55, etiqueta: 'F min' }
          ]),
          puntos: puntos,
          leyenda: [
            [COL.naranja || COL.rojo, 'sliding Level Line'],
            [COL.rojo, 'maximum level'],
            [COL.verde, 'minimum level']
          ],
          label: 'Linear optimization on the feasible enclosure',
          cap: 'When moving the line level in the direction in which it grows $F$, the last point of the enclosure ' +
            'in the opposite direction, it is the minimum.'
        });

        h += S.resultado(S.nc(E.max.valorNum, 4), 'maximum value of F');
        h += S.kvs([
          'Vertices: ' + E.vertices.length,
          'Maximum: F = ' + S.nc(E.max.valorNum, 4) + ' in (' + S.nc(E.max.xv, 3) + ', ' + S.nc(E.max.yv, 3) + ')',
          'Minimum: F = ' + S.nc(E.min.valorNum, 4) + ' in (' + S.nc(E.min.xv, 3) + ', ' + S.nc(E.min.yv, 3) + ')',
          'Area: ' + (acot ? 'bounded' : 'not bounded')
        ]);
        return h;
      }, AYUDA_INEC));
  };

  /* ==================================================================
     4 · utilidades para los sistemas no lineales
     ================================================================== */
  var ESCENARIOS = [
    { label: 'Line and Parable', e1: 'y=x^2-1', e2: 'y=2x+2', title: 'Two cuts: the resulting equation is second degree' },
    { label: 'Line tangent', e1: 'y=x^2', e2: 'y=2x-1', title: 'One solution: the line is tangent to the parabola' },
    { label: 'Without cutting', e1: 'y=x^2+2', e2: 'y=x-1', title: 'Discriminant is negative: there is no real solution' },
    { label: 'Line and circumference', e1: 'x^2+y^2=25', e2: 'x+y=7', title: 'Cuts of a line with a circumference' },
    { label: 'Circumference and axis', e1: 'x^2+y^2=25', e2: 'x=3', title: 'The linear equation gives x directly' },
    { label: 'Hyperbola xy = 6', e1: 'xy=6', e2: 'x+y=5', title: 'Constant product: hyperbola appears' },
    { label: 'Two circumferences', e1: 'x^2+y^2=25', e2: 'x^2+y^2-6x-8y=-21', title: 'The squares disappear when subtracted' },
    { label: 'With solution to discard', e1: 'xy=12', e2: 'x+y=-8', title: 'The two solutions are negative: in a problem of measures are not worth' }
  ];

  function curvaColor(i) { return i === 0 ? COL.azulOsc : COL.rojo; }

  /* Valor numérico del primer miembro de una curva en (x,y), para comprobar. */
  function residuo(C, x, y) {
    var c = C.coef;
    return num(c.x2) * x * x + num(c.xy) * x * y + num(c.y2) * y * y +
      num(c.x) * x + num(c.y) * y + num(c.k);
  }
  function residuoExacto(C, fx, fy) {
    var c = C.coef;
    return c.x2.por(fx).por(fx)
      .mas(c.xy.por(fx).por(fy))
      .mas(c.y2.por(fy).por(fy))
      .mas(c.x.por(fx)).mas(c.y.por(fy)).mas(c.k);
  }
  function esFrac(v) { return v && typeof v.n === 'bigint'; }

  /* Texto legible de una solución (aproximado, para los rótulos). */
  function rotuloSol(s, i) {
    return 'P' + (i + 1) + '(' + S.etq(s.xv, 2) + ', ' + S.etq(s.yv, 2) + ')';
  }

  function tablaSoluciones(N) {
    if (!N.soluciones.length) return '';
    var filas = N.soluciones.map(function (s, i) {
      return [
        '$P_{' + (i + 1) + '}$',
        '$' + s.tex + '$',
        '(' + S.nc(s.xv, 4) + ', ' + S.nc(s.yv, 4) + ')',
        s.exacto ? S.badge('exact Value', 'si') : S.badge('approximate value', 'info')
      ];
    });
    return S.tabla(['Solution', 'Exact pair', 'Decimal approach', 'Type of number'], filas, { thPrimera: false });
  }

  function figuraNoLineal(N, opts) {
    opts = opts || {};
    var puntos = N.soluciones.filter(function (s) {
      return isFinite(s.xv) && isFinite(s.yv);
    }).map(function (s, i) {
      return {
        x: s.xv, y: s.yv, color: opts.descartadas && opts.descartadas[i] ? COL.gris || COL.eje : COL.verde,
        etiqueta: rotuloSol(s, i), hueco: !!(opts.descartadas && opts.descartadas[i])
      };
    });
    return S.plano({
      W: 780, H: 560,
      titulo: opts.titulo || 'The two curves and their cut points',
      curvas: N.curvas.map(function (C, i) {
        return { curva: C, color: curvaColor(i), etiqueta: null, ancho: 3.4 };
      }),
      puntos: puntos,
      leyenda: [
        [curvaColor(0), 'first Equation'],
        [curvaColor(1), 'second equation'],
        [COL.verde, 'system Solutions']
      ],
      label: 'Nonlinear system represented in the plane',
      cap: opts.cap || 'To solve the system is to look for the points common to the two curves: ' +
        'the algebraic solutions and the cuts of the figure are the same.'
    });
  }

  /* ==================================================================
     5 · noLinealGraf · sistemas no lineales en el plano
     ================================================================== */
  R.noLinealGraf = function (node) {
    return S.shell(node, 'Nonlinear systems in the plane',
      'Write the two equations as follows: <code>y=x^2-1</code>, <code>x^2+y^2=25</code>, <code>xy=6</code>, ' +
      '<code>2x-y=1</code>, <code>x=3</code>. Power is written with <code>^</code> and the product of ' +
      '<code>xy</code> or <code>x*y</code>; fractions (<code>3/4</code>) and decimals are supported ' +
      'with comma (<code>0.5</code>). Each equation is an <b>curve</b>: line, parabola, circumference or ' +
      'hyperbola. The solutions of the system are exactly the <b>common points</b> to the two curves as well ' +
      'it is enough to look at the figure to know how many there are before calculating anything.',
      [
        { id: 'e1', label: 'First equation', type: 'text', value: 'y=x^2-1', place: 'y=x^2-1', ancho: '13rem' },
        { id: 'e2', label: 'Second equation', type: 'text', value: 'y=2x+2', place: 'y=2x+2', ancho: '13rem' },
        { id: 'verTabla', label: 'View the solution table', type: 'check', value: true },
        {
          type: 'presets', list: ESCENARIOS.map(function (E) {
            return {
              label: E.label, title: E.title,
              apply: function (c) { c.e1.value = E.e1; c.e2.value = E.e2; }
            };
          })
        }
      ],
      seguro(function (v) {
        var c1 = S.curva(v.e1), c2 = S.curva(v.e2);
        var h = S.expr('Proposed system',
          '\\left\\{\\begin{array}{l}' + c1.tex + ' \\\\ ' + c2.tex + '\\end{array}\\right.');

        h += S.tabla(['Equation', 'Recognized form', 'Type of curve'], [
          ['(1)', '$' + c1.tex + '$', nombreCurva(c1)],
          ['(2)', '$' + c2.tex + '$', nombreCurva(c2)]
        ], { thPrimera: false });

        var N = S.noLineal(v.e1, v.e2);
        var n = N.soluciones.length;

        h += S.paso(1,
          'We identify the two curves: ' + nombreCurva(c1) + ' and ' + nombreCurva(c2) + '. ' +
          'Before solving, it is convenient to imagine how many cuts there can be: a straight line and a circle ' +
          'they are cut into at most two points; a straight line and a parable, too.');
        h += S.paso(2,
          N.tipo === 'infinitas'
            ? 'The two equations describe the same curve: there are <strong>infinite Solutions</strong>.'
            : (n === 0
              ? 'The curves <strong> are not cut</strong>: the system has no real solution.'
              : 'Curves are cut in <strong>' + n + ' point' + (n === 1 ? '' : 's') + '</strong>' +
                (n === 1 ? ': they are tangent or they are only touched in one place.' : '.')),
          'ap-paso-clave');

        h += cajas([{
          clase: n ? 'eq-ok' : 'eq-ko',
          html: '<b>Number of solutions: ' + (N.tipo === 'infinitas' ? 'infinitas' : n) + '</b><br>' +
            'Each cut point of the figure is a pair ' + K('(x, y)') + ' which meets both equations at the same time.'
        }]);

        if (v.verTabla && n) h += tablaSoluciones(N);
        h += figuraNoLineal(N, {});

        h += S.kvs([
          'Curve 1: ' + nombreCurva(c1),
          'Curve 2: ' + nombreCurva(c2),
          'Solutions: ' + (N.tipo === 'infinitas' ? 'infinitas' : n)
        ]);
        h += nota('Try moving the line by changing its constant term (e.g. <code>y=2x+2</code> ' +
          '→ <code>y=2x-3</code>) and see how the two cuts come together, come together in one (tangency) ' +
          'and they end up disappearing.');
        return h;
      }, AYUDA_CURVA));
  };

  function nombreCurva(C) {
    switch (C.tipo) {
      case 'recta': return 'recta';
      case 'parabola': return 'parabola';
      case 'circunferencia': return 'circunferencia';
      case 'hiperbola': return 'hyperbola';
      case 'elipse': return 'elipse';
      case 'punto': return 'a single point';
      case 'vacia': return 'no point of the plane';
      default: return 'second degree curve';
    }
  }

  /* ==================================================================
     6 · noLinealPaso · resolución paso a paso y descarte
     ================================================================== */
  var RESTRICCIONES = [
    { value: 'no', label: 'None: all the solutions are valid' },
    { value: 'pos', label: 'x > 0 e y > 0 (measures, prices, quantities)' },
    { value: 'nneg', label: 'x ≥ 0 e y ≥ 0 (non-negative)' },
    { value: 'ent', label: 'x and y integers (number of objects)' }
  ];
  function descarta(s, modo) {
    var ex = 1e-9;
    if (modo === 'pos') {
      if (!(s.xv > ex && s.yv > ex)) return 'context demands strictly positive values';
    } else if (modo === 'nneg') {
      if (s.xv < -ex || s.yv < -ex) return 'context does not support negative values';
    } else if (modo === 'ent') {
      if (Math.abs(s.xv - Math.round(s.xv)) > 1e-9 || Math.abs(s.yv - Math.round(s.yv)) > 1e-9) {
        return 'context asks for whole numbers';
      }
    }
    return null;
  }

  R.noLinealPaso = function (node) {
    return S.shell(node, 'Resolution of nonlinear systems',
      'Write the two equations as in the notebook: <code>y=x^2-1</code>, <code>x^2+y^2=25</code>, ' +
      '<code>xy=6</code>, <code>2x-y=1</code>. The applet applies the <b>substitution method</b>: it solves for a ' +
      'unknown in the simplest equation, takes it to the other, solves the equation of a single unknown ' +
      'the other coordinate remains and recovers. Then <b>check</b> each pair in the two equations ' +
      'initials and, if you choose a context constraint,<b> discard</b> solutions that don\'t make sense ' +
      '(a negative length, a fractional number of objects...).',
      [
        { id: 'e1', label: 'First equation', type: 'text', value: 'x^2+y^2=25', ancho: '13rem' },
        { id: 'e2', label: 'Second equation', type: 'text', value: 'x+y=7', ancho: '13rem' },
        { id: 'rest', label: 'Restriction of context', type: 'select', value: 'no', options: RESTRICCIONES },
        { id: 'verFig', label: 'See the figure', type: 'check', value: true },
        {
          type: 'presets', list: ESCENARIOS.map(function (E) {
            return {
              label: E.label, title: E.title,
              apply: function (c) {
                c.e1.value = E.e1; c.e2.value = E.e2;
                c.rest.value = (E.label === 'With solution to discard') ? 'pos' : 'no';
              }
            };
          }).concat([
            {
              label: 'Rectangle problem', title: 'Area 12 and perimeter 14: the sides must be positive',
              apply: function (c) { c.e1.value = 'xy=12'; c.e2.value = 'x+y=7'; c.rest.value = 'pos'; }
            }
          ])
        }
      ],
      seguro(function (v) {
        var N = S.noLineal(v.e1, v.e2);
        var h = S.expr('System', N.sistemaTex);

        /* --- los pasos que devuelve la capa lineal --- */
        N.pasos.forEach(function (p, i) {
          h += S.paso(i + 1, p.desc + (p.tex ? KD(p.tex) : ''),
            i === N.pasos.length - 1 ? 'ap-paso-clave' : '');
        });

        if (!N.soluciones.length) {
          h += cajas([{
            clase: 'eq-ko',
            html: '<b>The system has no real solution</b><br>' +
              'The equation of a single unknown reached has no real roots: geometrically, ' +
              'the two curves are not cut.'
          }]);
          if (v.verFig) h += figuraNoLineal(N, {});
          return h;
        }

        /* --- comprobación de cada par --- */
        h += sub('Checking the solutions');
        h += nota('Check is mandatory: when raising the square or substituting may appear pairs that ' +
          'they do not meet the starting equations.');
        var filasC = N.soluciones.map(function (s, i) {
          var celdas = ['$P_{' + (i + 1) + '} = ' + s.tex + '$'];
          [0, 1].forEach(function (j) {
            var C = N.curvas[j], ok, detalle;
            if (esFrac(s.x) && esFrac(s.y)) {
              var r = residuoExacto(C, s.x, s.y);
              ok = r.n === 0n;
              detalle = ok ? 'is exactly met' : 'da ' + S.nc(num(r), 4) + ' instead of 0';
            } else {
              var rn = residuo(C, s.xv, s.yv);
              ok = Math.abs(rn) < 1e-7;
              detalle = ok ? 'is met (decimal check)' : 'da ' + S.nc(rn, 4) + ' instead of 0';
            }
            celdas.push(S.badge(ok ? 'correct' : 'falla', ok ? 'si' : 'no') + ' ' + detalle);
          });
          return celdas;
        });
        h += S.tabla(['Pair obtained', 'In Equation (1)', 'In Equation (2)'], filasC, { thPrimera: false });

        /* --- descarte por contexto --- */
        var modo = v.rest || 'no';
        var descartadas = [], validas = [];
        N.soluciones.forEach(function (s, i) {
          var motivo = descarta(s, modo);
          descartadas[i] = !!motivo;
          if (!motivo) validas.push(i);
        });
        h += sub('Valid solutions in context');
        if (modo === 'no') {
          h += aviso('You have not placed any restrictions: <b> ' + N.soluciones.length + ' solutions are ' +
            'valid</b> as pairs of numbers. Choose a restriction from the drop-down to see how it works ' +
            'the ones that don’t fit into a real problem.');
        } else {
          var lista = N.soluciones.map(function (s, i) {
            var motivo = descarta(s, modo);
            return {
              clase: motivo ? 'eq-ko' : 'eq-ok',
              html: '<b>' + (motivo ? 'It is discarded' : 'Accepted') + '</b><br>' + K(s.tex) + '<br>' +
                '<span class="ap-nota">' + (motivo
                  ? 'Mathematically the system works, but ' + motivo + '.'
                  : 'It meets the system and also the condition of the context.') + '</span>'
            };
          });
          h += cajas(lista);
          h += S.kvs([
            'System Solutions: ' + N.soluciones.length,
            'Accepted: ' + validas.length,
            'Discarded: ' + (N.soluciones.length - validas.length)
          ]);
        }

        var texFinal = validas.length
          ? validas.map(function (i) { return 'P_{' + (i + 1) + '} = ' + N.soluciones[i].tex; }).join(', \\quad ')
          : '\\varnothing';
        h += S.expr('Final solution', texFinal);

        if (v.verFig) {
          h += figuraNoLineal(N, {
            descartadas: descartadas,
            titulo: 'Cuts of the two curves' + (modo === 'no' ? '' : ' (holes: solutions discarded)'),
            cap: 'The solid points are the accepted solutions; the gaps, which the context forces to reject.'
          });
        }
        return h;
      }, AYUDA_CURVA));
  };

  /* ==================================================================
     7 · autoevaluación · generador aleatorio con semilla visible
     ================================================================== */
  /* Generador determinista: la misma semilla produce las mismas cuestiones,
     de modo que el profesor puede pedir «haz la semilla 2026». */
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function dado(rnd, min, max) { return min + Math.floor(rnd() * (max - min + 1)); }
  function dadoNoCero(rnd, min, max) {
    var v = 0, k = 0;
    do { v = dado(rnd, min, max); k++; } while (v === 0 && k < 20);
    return v || 1;
  }
  function eligeDe(rnd, lista) { return lista[Math.floor(rnd() * lista.length) % lista.length]; }

  var TIPOS_Q = [
    { value: 'clasifica', label: 'Sorting a system 2×2' },
    { value: 'resolver2', label: 'Resolve one 2×2 by substitution or reduction' },
    { value: 'gauss3', label: 'System 3×3 by Gaussian method' },
    { value: 'rango', label: 'Rank of a matrix' },
    { value: 'recinto', label: 'Enclosure of inequations' },
    { value: 'semiplano', label: 'Semi-plane: does the point meet?' },
    { value: 'nolineal', label: 'Non-linear system' },
    { value: 'problema', label: 'Contextualized problem' }
  ];
  var CLAVES_Q = TIPOS_Q.map(function (t) { return t.value; });
  function nombreTipo(tipo) {
    if (tipo === 'aleatorio') return 'random (the whole subject)';
    var f = TIPOS_Q.filter(function (t) { return t.value === tipo; });
    return f.length ? f[0].label : 'random (the whole subject)';
  }

  /* ---- generadores de cuestión ---- */
  function qClasifica(rnd) {
    var caso = eligeDe(rnd, ['SCD', 'SCD', 'SI', 'SCI']);
    var a = dadoNoCero(rnd, -4, 4), b = dadoNoCero(rnd, -4, 4);
    var k = dado(rnd, 2, 3), c = dado(rnd, -6, 6);
    var A, B;
    if (caso === 'SCD') {
      var a2 = dadoNoCero(rnd, -4, 4), b2 = dadoNoCero(rnd, -4, 4);
      if (a * b2 - a2 * b === 0) { a2 = a + 1; b2 = b - 1; }
      A = [[a, b], [a2, b2]];
      B = [c, dado(rnd, -6, 6)];
    } else if (caso === 'SI') {
      A = [[a, b], [k * a, k * b]];
      B = [c, k * c + dadoNoCero(rnd, 1, 4)];
    } else {
      A = [[a, b], [k * a, k * b]];
      B = [c, k * c];
    }
    var D = S.discute(S.matDe(A), B.map(function (u) { return fr(u); }), ['x', 'y']);
    return {
      tipo: 'clasifica',
      titulo: 'Sorting a system 2×2',
      enun: 'Classify this system as consistent determined (<b>SCD</b>), consistent indeterminate ' +
        '(<b>SCI</b>) or incompatible (<b>SI</b>):' + KD(S.sisTex(S.matDe(A), B, ['x', 'y'])),
      pide: 'Write SCD, SCI, or SI.',
      modo: 'texto',
      clave: D.tipo,
      alias: { SCD: ['scd', 'determined consistent', 'determinado'], SCI: ['sci', 'consistent indeterminate', 'indeterminado'], SI: ['si', 'incompatible'] },
      pista: 'Compare the ratios $\\dfrac{a}{a\'}$, $\\dfrac{b}{b\'}$ and $\\dfrac{c}{c\'}$, or calculate the determinant of the coefficient matrix.',
      explica: function () {
        var hh = S.expr('System', S.sisTex(S.matDe(A), B, ['x', 'y']));
        hh += S.paso(1, 'We calculate the ranges with the Gaussian method.' +
          KD('\\operatorname{rg}(A) = ' + D.rA + ', \\quad \\operatorname{rg}(A|B) = ' + D.rAb + ', \\quad n = ' + D.n));
        hh += S.paso(2, D.texto, 'ap-paso-clave');
        if (D.tipo === 'SCD') hh += S.expr('Solution', D.solTex);
        return hh;
      }
    };
  }

  function qResolver2(rnd) {
    var x = dado(rnd, -5, 5), y = dado(rnd, -5, 5);
    var a = dadoNoCero(rnd, -4, 4), b = dadoNoCero(rnd, -4, 4);
    var a2 = dadoNoCero(rnd, -4, 4), b2 = dadoNoCero(rnd, -4, 4);
    if (a * b2 - a2 * b === 0) { a2 = a + 1; b2 = b + 2; }
    var A = [[a, b], [a2, b2]], B = [a * x + b * y, a2 * x + b2 * y];
    var metodo = eligeDe(rnd, ['sustitución', 'reduction', 'igualación']);
    return {
      tipo: 'resolver2',
      titulo: 'Resolve a system 2×2',
      enun: 'Resolved by the method of <b>' + metodo + '</b>:' + KD(S.sisTex(S.matDe(A), B, ['x', 'y'])),
      pide: 'Write the two values separated by a space, first $x$ and then $y$. Example: <code>3 -2</code>',
      modo: 'lista',
      valores: [x, y],
      pista: 'With the method of ' + metodo + ' you arrive at an equation with only one unknown; then substitute to find the other.',
      explica: function () {
        var Ma = S.matDe(A), Bf = B.map(function (u) { return fr(u); });
        var res = metodo === 'sustitución' ? S.sustitucion(Ma, Bf, { despejar: 'x', desde: 0 })
          : (metodo === 'igualación' ? S.igualacion(Ma, Bf, { despejar: 'y' })
            : S.reduccion(Ma, Bf, { eliminar: 'x' }));
        var hh = '';
        res.pasos.forEach(function (p, i) { hh += S.paso(i + 1, p.desc + (p.tex ? KD(p.tex) : '')); });
        hh += S.expr('Solution', 'x = ' + x + ', \\quad y = ' + y);
        hh += S.plano({
          W: 720, H: 520,
          rectas: [
            { a: a, b: b, c: B[0], color: COL.azulOsc, etiqueta: '(1)' },
            { a: a2, b: b2, c: B[1], color: COL.rojo, etiqueta: '(2)' }
          ],
          puntos: [{ x: x, y: y, etiqueta: 'solution (' + x + ', ' + y + ')', color: COL.verde }],
          label: 'The two lines of the system and their cut-off point',
          cap: 'The solution of the system is the point where the two lines are cut.'
        });
        return hh;
      }
    };
  }

  function qGauss3(rnd) {
    var x = dado(rnd, -4, 4), y = dado(rnd, -4, 4), z = dado(rnd, -4, 4);
    var A = [
      [1, dadoNoCero(rnd, -3, 3), dadoNoCero(rnd, -3, 3)],
      [dadoNoCero(rnd, -3, 3), 1, dadoNoCero(rnd, -3, 3)],
      [dadoNoCero(rnd, -3, 3), dadoNoCero(rnd, -3, 3), 1]
    ];
    var M = S.matDe(A), intentos = 0;
    while (S.det(M).n === 0n && intentos < 12) {
      A[2][2] = A[2][2] + 1;
      M = S.matDe(A);
      intentos++;
    }
    var B = A.map(function (f) { return f[0] * x + f[1] * y + f[2] * z; });
    return {
      tipo: 'gauss3',
      titulo: 'System 3×3 by Gaussian method',
      enun: 'Solve by Gauss\' method:' + KD(S.sisTex(M, B, ['x', 'y', 'z'])),
      pide: 'Write the three values separated by spaces, in the order $x$, $y$, $z$. Example: <code>1 -2 3</code>',
      modo: 'lista',
      valores: [x, y, z],
      pista: 'Write the extended matrix and make zeros below the diagonal with operations $F_i \\to F_i - k F_j$.',
      explica: function () {
        var Bf = B.map(function (u) { return fr(u); });
        var res = S.resuelve(M, Bf, ['x', 'y', 'z']);
        var hh = S.expr('Expanded Matrix', res.matrizTex);
        res.pasos.forEach(function (p, i) {
          hh += S.paso(i + 1, p.desc + (p.op ? ' &nbsp; ' + K(p.op) : '') + KD(S.matTex(p.M, { aug: 1 })));
        });
        hh += S.paso(res.pasos.length + 1, res.texto, 'ap-paso-clave');
        hh += S.expr('Solution', 'x = ' + x + ', \\quad y = ' + y + ', \\quad z = ' + z);
        return hh;
      }
    };
  }

  function qRango(rnd) {
    var tipo = eligeDe(rnd, ['3', '2', '2', '1']);
    var f1 = [dadoNoCero(rnd, -3, 3), dadoNoCero(rnd, -3, 3), dadoNoCero(rnd, -3, 3)];
    var f2 = [dadoNoCero(rnd, -3, 3), dadoNoCero(rnd, -3, 3), dadoNoCero(rnd, -3, 3)];
    var k = dado(rnd, 2, 3), A;
    if (tipo === '1') {
      A = [f1, f1.map(function (u) { return k * u; }), f1.map(function (u) { return -u; })];
    } else if (tipo === '2') {
      A = [f1, f2, f1.map(function (u, i) { return u + f2[i]; })];
    } else {
      A = [f1, f2, [dadoNoCero(rnd, -3, 3), dadoNoCero(rnd, -3, 3), dado(rnd, -3, 3) + 5]];
    }
    var M = S.matDe(A);
    var rg = S.rango(M);
    return {
      tipo: 'rango',
      titulo: 'Rank of a matrix',
      enun: 'Calculate the rank of this matrix:' + KD(S.matTex(M)),
      pide: 'Write an integer: 0, 1, 2, or 3.',
      modo: 'lista',
      valores: [rg],
      pista: 'Stairs the matrix by Gauss: the rank is the number of non-zero rows left (number of pivots).',
      explica: function () {
        var G = S.gauss(M, {});
        var hh = '';
        G.pasos.forEach(function (p, i) {
          hh += S.paso(i + 1, p.desc + (p.op ? ' &nbsp; ' + K(p.op) : '') + KD(S.matTex(p.M)));
        });
        hh += S.paso(G.pasos.length + 1,
          'Remains <strong>' + rg + '</strong> pivote' + (rg === 1 ? '' : 's') + ', so that ' +
          K('\\operatorname{rg}(A) = ' + rg) + '.', 'ap-paso-clave');
        return hh;
      }
    };
  }

  function qRecinto(rnd) {
    var c = dado(rnd, 4, 9), d = dado(rnd, 4, 10), a = dado(rnd, 1, 3);
    var texto = 'x>=0\ny>=0\nx+y<=' + c + '\n' + a + 'x+y<=' + d;
    var L = S.parseInecs(texto);
    var V = S.vertices(L);
    return {
      tipo: 'recinto',
      titulo: 'Vertices of an enclosure',
      enun: 'How many <b>vertices</b> do you have the enclosure defined by this system of inequations?' +
        KD('\\left\\{\\begin{array}{l}' + L.map(function (I) { return S.inecTex(I); }).join(' \\\\ ') + '\\end{array}\\right.'),
      pide: 'Write a whole number.',
      modo: 'lista',
      valores: [V.length],
      pista: 'The vertices are the cuts of two borders that also meet all other conditions. ' +
        'Draw the enclosure: in the first quadrant, with two constraints, it is usually a triangle or a quadrilateral.',
      explica: function () {
        var hh = S.tabla(['Vertice', 'Exact Coordinates'], V.map(function (p, i) {
          return ['$V_{' + (i + 1) + '}$', '$' + p.tex + '$'];
        }), { thPrimera: false });
        hh += S.plano({
          W: 720, H: 520,
          regiones: [{ inecs: L, color: COL.verde, alfa: 0.22, etiqueta: 'recinto' }],
          rectas: L.map(function (I) { return frontera(I, COL.azul); }),
          puntos: V.map(function (p, i) { return { x: p.xv, y: p.yv, etiqueta: 'V' + (i + 1), color: COL.azulOsc }; }),
          label: 'Feasible location of the issue',
          cap: 'The building is a polygon with ' + V.length + ' vertices.'
        });
        return hh;
      }
    };
  }

  function qSemiplano(rnd) {
    var a = dadoNoCero(rnd, -4, 4), b = dadoNoCero(rnd, -4, 4), c = dado(rnd, -8, 8);
    var rel = eligeDe(rnd, ['<=', '>=', '<', '>']);
    var x0 = dado(rnd, -4, 4), y0 = dado(rnd, -4, 4);
    var txt = (a === 1 ? 'x' : (a === -1 ? '-x' : a + 'x')) + (b < 0 ? '-' : '+') +
      (Math.abs(b) === 1 ? 'y' : Math.abs(b) + 'y') + rel + c;
    var I = S.parseInec(txt);
    var ok = S.cumple(I, fr(x0), fr(y0));
    return {
      tipo: 'semiplano',
      titulo: 'Semiplane and point',
      enun: 'The point ' + K('(' + x0 + ', ' + y0 + ')') + ' fulfill the Inequalities ' + K(S.inecTex(I)) + '?',
      pide: 'Write <code>yes</code> or <code>no</code>.',
      modo: 'texto',
      clave: ok ? 'SI' : 'NO',
      alias: { SI: ['si', 'yes', 'cumple', 'verdadero', 'v'], NO: ['no', 'falso', 'f', 'does not comply'] },
      pista: 'Substitute the coordinates of the point on the first member and compare with the second.',
      explica: function () {
        var val = I.a.por(fr(x0)).mas(I.b.por(fr(y0)));
        var hh = S.paso(1, 'We substitute the point on the first member.' +
          KD(fTex(I.a) + '\\cdot(' + x0 + ') + ' + fTex(I.b) + '\\cdot(' + y0 + ') = ' + fTex(val)));
        hh += S.paso(2, 'We compare: ' + K(fTex(val) + ' ' + RELTEX[I.rel] + ' ' + fTex(I.c)) + ' is ' +
          (ok ? '<strong>right</strong>: the point does meet the inequation.'
            : '<strong>fake</strong>: the point does not meet the inequation.'), 'ap-paso-clave');
        hh += S.plano({
          W: 720, H: 520,
          regiones: [{ inecs: [I], color: COL.azul, alfa: 0.22 }],
          rectas: [frontera(I, COL.azulOsc, S.rectaTex({ a: I.a, b: I.b, c: I.c }))],
          puntos: [{ x: x0, y: y0, etiqueta: 'P(' + x0 + ', ' + y0 + ')', color: ok ? COL.verde : COL.rojo }],
          label: 'Semi-plane and test point',
          cap: 'The point is ' + (ok ? 'dentro' : 'fuera') + ' of the shaded area.'
        });
        return hh;
      }
    };
  }

  function qNoLineal(rnd) {
    var casos = [
      function () {
        var r1 = dado(rnd, -3, 3), r2 = r1 + dado(rnd, 1, 4);
        /* (x-r1)(x-r2) = 0  ->  y = x^2 - (r1+r2)x + r1 r2  cortada por y = 0 */
        var s = r1 + r2, pr = r1 * r2;
        return { e1: 'y=x^2' + (s ? (s > 0 ? '-' + s + 'x' : '+' + (-s) + 'x') : '') + (pr ? (pr > 0 ? '+' + pr : '' + pr) : ''), e2: 'y=0' };
      },
      function () {
        var r = eligeDe(rnd, [5, 5, 10, 13]);
        return { e1: 'x^2+y^2=' + (r * r), e2: 'x+y=' + dado(rnd, -2, 2) };
      },
      function () {
        var k = eligeDe(rnd, [6, 8, 12]);
        return { e1: 'xy=' + k, e2: 'x+y=' + (k === 6 ? 5 : (k === 8 ? 6 : 7)) };
      },
      function () {
        var m = dadoNoCero(rnd, -3, 3), n = dado(rnd, -3, 3);
        return { e1: 'y=x^2+' + dado(rnd, 1, 4), e2: 'y=' + m + 'x' + (n >= 0 ? '+' + n : n) };
      }
    ];
    var caso = casos[Math.floor(rnd() * casos.length) % casos.length]();
    var N = S.noLineal(caso.e1, caso.e2);
    return {
      tipo: 'nolineal',
      titulo: 'Non-linear system',
      enun: 'How many real solutions does this system have?' + KD(N.sistemaTex),
      pide: 'Write an integer: 0, 1, or 2.',
      modo: 'lista',
      valores: [N.soluciones.length],
      pista: 'Solve for one unknown in the linear equation, substitute in the other and study the sign of ' +
        'discriminant of the remaining second degree equation.',
      explica: function () {
        var hh = '';
        N.pasos.forEach(function (p, i) { hh += S.paso(i + 1, p.desc + (p.tex ? KD(p.tex) : '')); });
        hh += figuraNoLineal(N, {});
        return hh;
      }
    };
  }

  function qProblema(rnd) {
    var plantillas = [
      function () {
        var adultos = dado(rnd, 3, 12), ninos = dado(rnd, 3, 12);
        var pa = dado(rnd, 6, 12), pn = dado(rnd, 3, 5);
        var T = adultos + ninos, Rr = pa * adultos + pn * ninos;
        return {
          txt: 'On an excursion to the museum enter ' + T + ' people and are paid ' + Rr + ' € in total. ' +
            'Adult entrance costs ' + pa + ' € as a child, ' + pn + ' €. ' +
            'How many adults and how many children have entered?',
          incog: 'x = number of adults, y = number of children',
          sisA: [[1, 1], [pa, pn]], sisB: [T, Rr],
          val: [adultos, ninos],
          orden: 'first the adults and then the children'
        };
      },
      function () {
        var gall = dado(rnd, 4, 15), con = dado(rnd, 3, 12);
        return {
          txt: 'In a corral there are chickens and rabbits. Counting ' + (gall + con) + ' heads and ' +
            (2 * gall + 4 * con) + ' feet. How many chickens and how many rabbits are there?',
          incog: 'x = number of chickens, y = number of rabbits',
          sisA: [[1, 1], [2, 4]], sisB: [gall + con, 2 * gall + 4 * con],
          val: [gall, con],
          orden: 'first the chickens and then the rabbits'
        };
      },
      function () {
        var a = dado(rnd, 5, 30), b = dado(rnd, 1, 20);
        return {
          txt: 'The sum of two numbers is ' + (a + b) + ' and its difference is ' + (a - b) + '. ' +
            'What are those two numbers?',
          incog: 'x = larger number, y = smaller number',
          sisA: [[1, 1], [1, -1]], sisB: [a + b, a - b],
          val: [a, b],
          orden: 'first the older and then the younger'
        };
      }
    ];
    var P = plantillas[Math.floor(rnd() * plantillas.length) % plantillas.length]();
    return {
      tipo: 'problema',
      titulo: 'Contextualized problem',
      enun: '<p>' + P.txt + '</p>',
      pide: 'Write the two numbers separated by a space (' + P.orden + '). Example: <code>7 5</code>',
      modo: 'lista',
      valores: P.val,
      pista: 'Choose the unknowns (' + P.incog + '), translates each sentence of the statement into an equation and solves the system.',
      explica: function () {
        var M = S.matDe(P.sisA), Bf = P.sisB.map(function (u) { return fr(u); });
        var hh = S.paso(1, 'We choose the unknowns: ' + P.incog + '.');
        hh += S.paso(2, 'We translate the statement into algebraic language.' + KD(S.sisTex(M, P.sisB, ['x', 'y'])));
        var res = S.reduccion(M, Bf, { eliminar: 'x' });
        res.pasos.forEach(function (p, i) { hh += S.paso(i + 3, p.desc + (p.tex ? KD(p.tex) : '')); });
        hh += S.paso(res.pasos.length + 3,
          'We interpret the result in context (' + P.incog + '):<br>' +
          K('x = ' + P.val[0] + ', \\; y = ' + P.val[1]) + '.', 'ap-paso-clave');
        return hh;
      }
    };
  }

  function generaCuestion(tipo, semilla, indice) {
    var rnd = mulberry32((semilla * 7919 + indice * 104729) | 0);
    var t = tipo;
    if (t === 'aleatorio') t = CLAVES_Q[Math.floor(rnd() * CLAVES_Q.length) % CLAVES_Q.length];
    var Q;
    switch (t) {
      case 'clasifica': Q = qClasifica(rnd); break;
      case 'resolver2': Q = qResolver2(rnd); break;
      case 'gauss3': Q = qGauss3(rnd); break;
      case 'rango': Q = qRango(rnd); break;
      case 'recinto': Q = qRecinto(rnd); break;
      case 'semiplano': Q = qSemiplano(rnd); break;
      case 'nolineal': Q = qNoLineal(rnd); break;
      default: Q = qProblema(rnd); break;
    }
    Q.clavePregunta = semilla + '·' + indice + '·' + Q.tipo;
    return Q;
  }

  /* Corrección de la respuesta escrita. */
  function corrigeQ(Q, texto) {
    var s = String(texto || '').trim();
    if (!s) return null;
    if (Q.modo === 'texto') {
      var norm = s.toLowerCase().replace(/[.·]/g, '').replace(/\s+/g, ' ').trim();
      var clave = null, k;
      for (k in Q.alias) {
        if (!Q.alias.hasOwnProperty(k)) continue;
        if (Q.alias[k].indexOf(norm) >= 0) clave = k;
      }
      if (!clave) {
        return { ok: false, leido: null, msg: 'I didn\'t understand your answer. ' + Q.pide };
      }
      return { ok: clave === Q.clave, leido: clave };
    }
    var trozos = s.split(/[\s;]+/).filter(function (u) { return u !== ''; });
    var nums;
    try {
      nums = trozos.map(function (u) { return num(S.fracDe(u)); });
    } catch (e) {
      return { ok: false, leido: null, msg: 'I couldn\'t read your answer. ' + Q.pide };
    }
    if (nums.length !== Q.valores.length) {
      return {
        ok: false, leido: nums.map(function (u) { return S.nc(u, 4); }).join(', '),
        msg: 'You have written ' + nums.length + ' value' + (nums.length === 1 ? '' : 's') + ' and you need ' +
          Q.valores.length + '. ' + Q.pide
      };
    }
    var ok = true;
    for (var i = 0; i < nums.length; i++) {
      if (Math.abs(nums[i] - Q.valores[i]) > 1e-6) ok = false;
    }
    return { ok: ok, leido: nums.map(function (u) { return S.nc(u, 4); }).join(', ') };
  }

  R.autoevaluacion = function (node) {
    var indice = 1;
    var verSol = false;
    var marcador = {};                 /* clave de pregunta -> acierto */

    function reinicia(c) {
      verSol = false;
      if (c && c.resp) c.resp.value = '';
    }

    return S.shell(node, 'Self-assessment of the topic',
      'A question generator of <b>the whole issue</b>: classify a system, solve a 2×2, Gauss 3×3, ' +
      'rank of a matrix, inequation enclosures, half-planes, nonlinear systems and problems ' +
      'contextualized. The <b>seed</b> the same number of seeds and the same number of ' +
      'the same thing always comes out, so the whole class can work with the seed that says the same thing ' +
      'professor. Write the answer in the box (numbers, separated by spaces; classifications, ' +
      '<code>SCD</code>, <code>SCI</code> or <code>SI</code>) and is corrected instantly. ' +
      'Press <b>Next question</b> to move forward and <b>View solution</b> only after trying.',
      [
        {
          id: 'tipo', label: 'Type of issue', type: 'select', value: 'aleatorio',
          options: [{ value: 'aleatorio', label: 'Random (the whole subject)' }].concat(TIPOS_Q)
        },
        { id: 'semilla', label: 'Seed', type: 'number', value: 2026, min: 1, max: 9999, step: 1 },
        { id: 'resp', label: 'Your answer', type: 'text', value: '', place: 'write here', ancho: '11rem' },
        {
          id: 'bSig', type: 'button', label: 'The next issue',
          click: function (c) { indice++; reinicia(c); }
        },
        { id: 'bVer', type: 'button', label: 'See the solution', click: function () { verSol = true; } },
        {
          type: 'presets', list: [
            {
              label: 'Previous issue', title: 'Return to the previous issue of the same seed',
              apply: function (c) { indice = Math.max(1, indice - 1); reinicia(c); }
            },
            {
              label: 'Restart the bookmark', title: 'Getting the numbers right and back to the first question',
              apply: function (c) { marcador = {}; indice = 1; reinicia(c); }
            },
            {
              label: 'Random new seed', title: 'Change the seed y begins another batch',
              apply: function (c) { c.semilla.value = String(1 + Math.floor(Math.random() * 9999)); indice = 1; reinicia(c); }
            },
            {
              label: 'Review of linear systems', title: 'Classification only, 2×2 and Gauss',
              apply: function (c) { c.tipo.value = 'resolver2'; indice = 1; reinicia(c); }
            },
            {
              label: 'Review of Inequalities', title: 'Enclosures and semi-plans only',
              apply: function (c) { c.tipo.value = 'recinto'; indice = 1; reinicia(c); }
            },
            {
              label: 'Review of nonlinear', title: 'Non-linear systems only',
              apply: function (c) { c.tipo.value = 'nolineal'; indice = 1; reinicia(c); }
            }
          ]
        }
      ],
      seguro(function (v) {
        var semilla = Math.max(1, Math.min(9999, Math.round(Number(v.semilla) || 2026)));
        var tipo = v.tipo || 'aleatorio';
        var Q = generaCuestion(tipo, semilla, indice);

        var h = '<div class="ap-enun"><b>Question ' + indice + ' · ' + S.esc(Q.titulo) + '</b>' +
          '<div class="sysc-semilla">semilla ' + semilla + ' · issue ' + indice +
          ' &nbsp;·&nbsp; identificador ' + S.esc(Q.clavePregunta) + '</div>' +
          Q.enun + '</div>';
        h += aviso('<b>What is requested:</b> ' + Q.pide);

        var res = corrigeQ(Q, v.resp);
        if (res) {
          if (res.msg) {
            h += cajas([{ clase: 'eq-ko', html: res.msg }]);
          } else {
            marcador[Q.clavePregunta] = res.ok;
            h += cajas([{
              clase: res.ok ? 'eq-ok' : 'eq-ko',
              html: '<b>' + (res.ok ? 'Right' : 'Not yet') + '</b><br>I read: <code>' +
                S.esc(String(res.leido)) + '</code><br><span class="ap-nota">' +
                (res.ok ? 'Your answer matches that of the applet.'
                  : 'Check the signs and order of values. Hint: ' + Q.pista) + '</span>'
            }]);
          }
        } else {
          h += nota('<b>Hint:</b> ' + Q.pista);
        }

        if (verSol) {
          h += sub('Reasoned solution');
          h += Q.explica();
        }

        var claves = Object.keys(marcador);
        var aciertos = claves.filter(function (k) { return marcador[k]; }).length;
        var pct = claves.length ? Math.round(100 * aciertos / claves.length) : 0;
        h += S.resultado(aciertos + ' / ' + claves.length, 'the right questions');
        h += S.kvs([
          'Seed: ' + semilla,
          'Question: ' + indice,
          'Type: ' + nombreTipo(tipo),
          'Answered: ' + claves.length,
          'Hits: ' + aciertos,
          'Percentage: ' + pct + ' %'
        ]);
        h += nota('The bookmark counts each question only once: if you correct your answer, the answer is saved ' +
          'the last result. Change the seed to practice with a completely new batch.');
        return h;
      }, 'Write the answer as requested above: the numbers separated by spaces (<code>3 -2</code>) ' +
        'or classification in letters (<code>SCD</code>).'));
  };

  /* ==================================================================
     8 · diagnóstico del motor
     ================================================================== */
  function pruebas() {
    function ok(f) {
      try { return f() === true; } catch (e) { return false; }
    }
    return [
      {
        g: 'Load', n: 'KaTeX available on the page',
        esperado: 'window.katex defined', v: !!window.katex, opc: true,
        avisa: 'Without KaTeX formulas look like plain text, but the calculations are still correct.'
      },
      { g: 'Load', n: 'Core sys-applets.js', esperado: 'window.SYS with shell and Frac', v: !!(S.shell && S.Frac) },
      { g: 'Load', n: 'Linear layer sys-apples-lin.js', esperado: 'S.lineal = true', v: S.lineal === true },
      {
        g: 'Load', n: 'Module A (paragraphs 4.1 to 4.6)', esperado: 'S.extraA = true', v: S.extraA === true, opc: true,
        avisa: 'This module is loaded on the pages of sections 4.1 to 4.6; if you are on another page it is normal that it does not appear.'
      },
      {
        g: 'Load', n: 'Module B (paragraphs 4.7 to 4.11)', esperado: 'S.extraB = true', v: S.extraB === true, opc: true,
        avisa: 'This module is loaded on the pages of sections 4.7 to 4.11; if you are on another page, it is normal that it does not appear.'
      },
      { g: 'Load', n: 'Module C (paragraphs 4.12 to 4.14)', esperado: 'S.extraC = true', v: S.extraC === true },
      {
        g: 'Reading', n: 'Reading an equation', esperado: '2x-3y=5 → coeficientes 2 y −3',
        v: ok(function () {
          var E = S.parseEcu('2x-3y=5', ['x', 'y']);
          return E.coef[0].val() === 2 && E.coef[1].val() === -3 && E.b.val() === 5;
        })
      },
      {
        g: 'Reading', n: 'Free order and parentheses', esperado: '2(x-1)+y=4 → 2x+y=6',
        v: ok(function () {
          var E = S.parseEcu('2(x-1)+y=4', ['x', 'y']);
          return E.coef[0].val() === 2 && E.coef[1].val() === 1 && E.b.val() === 6;
        })
      },
      {
        g: 'Reading', n: 'Reading an inequality', esperado: '2x-3y<=6 → a=2, b=−3, c=6',
        v: ok(function () {
          var I = S.parseInec('2x-3y<=6');
          return I.a.val() === 2 && I.b.val() === -3 && I.c.val() === 6 && I.rel === '<=';
        })
      },
      {
        g: 'Algebra', n: 'Supported system 2×2 determined', esperado: 'x = 2, y = 1',
        v: ok(function () {
          var D = S.resuelve(S.matDe([[1, 1], [2, -1]]), [new F(3), new F(3)], ['x', 'y']);
          return D.tipo === 'SCD' && D.sol[0].val() === 2 && D.sol[1].val() === 1;
        })
      },
      {
        g: 'Algebra', n: 'Inconsistent system', esperado: 'type YES',
        v: ok(function () {
          return S.discute(S.matDe([[1, 1], [2, 2]]), [new F(1), new F(5)], ['x', 'y']).tipo === 'SI';
        })
      },
      {
        g: 'Algebra', n: 'Indeterminate consistent system', esperado: 'type SCI, 1 degree of freedom',
        v: ok(function () {
          var D = S.discute(S.matDe([[1, 1], [2, 2]]), [new F(3), new F(6)], ['x', 'y']);
          return D.tipo === 'SCI' && D.gl === 1;
        })
      },
      {
        g: 'Algebra', n: 'Gauss in one 3×3', esperado: 'rank 3 and single solution',
        v: ok(function () {
          var M = S.matDe([[1, 1, 1], [1, -1, 2], [2, 1, -1]]);
          var D = S.resuelve(M, [new F(6), new F(5), new F(1)], ['x', 'y', 'z']);
          return D.rA === 3 && D.tipo === 'SCD' && D.gauss.pasos.length > 1;
        })
      },
      {
        g: 'Algebra', n: 'Determinant 3×3 (Sarrus)', esperado: 'det = 1',
        v: ok(function () { return S.det(S.matDe([[1, 2, 3], [0, 1, 4], [5, 6, 0]])).val() === 1; })
      },
      {
        g: 'Algebra', n: 'Rank of an matrix with proportional rows', esperado: 'rank 1',
        v: ok(function () { return S.rango(S.matDe([[1, 2, 3], [2, 4, 6], [-1, -2, -3]])) === 1; })
      },
      {
        g: 'Algebra', n: 'Reduction method with m.c.m.', esperado: 'x = 2, y = 3',
        v: ok(function () {
          var Rd = S.reduccion(S.matDe([[2, 3], [3, -1]]), [new F(13), new F(3)], { eliminar: 'x' });
          return Rd.tipo === 'SCD' && Rd.sol[0].val() === 2 && Rd.sol[1].val() === 3;
        })
      },
      {
        g: 'Geometry', n: 'Cut two straight lines', esperado: 'punto (2, 1)',
        v: ok(function () {
          var c = S.corte({ a: 1, b: 1, c: 3 }, { a: 2, b: -1, c: 3 });
          return c.tipo === 'punto' && c.x.val() === 2 && c.y.val() === 1;
        })
      },
      {
        g: 'Geometry', n: 'Vertices of a triangular enclosure', esperado: '3 exact vertices',
        v: ok(function () { return S.vertices(S.parseInecs('x>=0\ny>=0\nx+y<=6')).length === 3; })
      },
      {
        g: 'Geometry', n: 'Vertices with fractional coordinates', esperado: 'a fraction appears',
        v: ok(function () {
          var V = S.vertices(S.parseInecs('x>=0\ny>=0\n3x+2y<=12\n2x+5y<=16'));
          return V.some(function (p) { return p.x.d !== 1n || p.y.d !== 1n; });
        })
      },
      {
        g: 'Geometry', n: 'Bounded and unbounded enclosure', esperado: 'true and False',
        v: ok(function () {
          return S.recintoAcotado(S.parseInecs('x>=0\ny>=0\nx+y<=6')) === true &&
            S.recintoAcotado(S.parseInecs('x>=0\ny>=0\nx+y>=4')) === false;
        })
      },
      {
        g: 'Geometry', n: 'Optimization over vertices', esperado: 'maximum F = 18 at (0, 6)',
        v: ok(function () {
          var E = S.evalObjetivo(S.parseInecs('x>=0\ny>=0\nx+y<=6'), { p: 1, q: 3 });
          return E.max.valor.val() === 18 && E.max.x.val() === 0 && E.max.y.val() === 6;
        })
      },
      {
        g: 'Geometry', n: 'Point within a semiplane', esperado: '(0,0) cumple 2x−3y≤6',
        v: ok(function () { return S.cumple(S.parseInec('2x-3y<=6'), 0, 0) === true; })
      },
      {
        g: 'Non-linear', n: 'Recognition of a circumference', esperado: 'center (0,0), radius 5',
        v: ok(function () {
          var C = S.curva('x^2+y^2=25');
          return C.tipo === 'circunferencia' && Math.abs(C.radio - 5) < 1e-9;
        })
      },
      {
        g: 'Non-linear', n: 'Line and Parable', esperado: '2 soluciones',
        v: ok(function () { return S.noLineal('y=x^2-1', 'y=2x+2').soluciones.length === 2; })
      },
      {
        g: 'Non-linear', n: 'Line tangent to a parabola', esperado: '1 solution',
        v: ok(function () { return S.noLineal('y=x^2', 'y=2x-1').soluciones.length === 1; })
      },
      {
        g: 'Non-linear', n: 'System without real solution', esperado: '0 soluciones',
        v: ok(function () { return S.noLineal('y=x^2+2', 'y=x-1').soluciones.length === 0; })
      },
      {
        g: 'Non-linear', n: 'Hyperbola xy = 6 with a straight line', esperado: '2 soluciones',
        v: ok(function () { return S.noLineal('xy=6', 'x+y=5').soluciones.length === 2; })
      },
      {
        g: 'Figures', n: 'S.plano generates a large SVG', esperado: 'viewBox 760×540',
        v: ok(function () {
          var svg = S.plano({ W: 760, H: 540, rectas: [{ a: 1, b: 1, c: 3 }] });
          return svg.indexOf('viewBox="0 0 760 540"') > 0 && svg.indexOf('<svg') >= 0;
        })
      },
      {
        g: 'Figures', n: 'Shaded regions', esperado: 'polygon with transparency',
        v: ok(function () {
          var svg = S.plano({ regiones: [{ inecs: S.parseInecs('x>=0\ny>=0\nx+y<=6') }] });
          return svg.indexOf('fill-opacity') > 0 && svg.indexOf('<polygon') > 0;
        })
      },
      {
        g: 'Applets', n: 'All seven applets in module C are registered',
        esperado: 'semi-flat, enclosure, optimizes, noLinealGraf, noLinealStep, self-evaluation, diagnosis',
        v: ['semiplano', 'recinto', 'optimiza', 'noLinealGraf', 'noLinealPaso', 'autoevaluacion', 'diagnostico']
          .every(function (k) { return typeof R[k] === 'function'; })
      },
      {
        g: 'Applets', n: 'Didactic error messages', esperado: 'a misspelled entry warns the student',
        v: ok(function () {
          try { S.parseInec('2x-3y'); return false; } catch (e) {
            return /desigualdad|Escribe|escribe/.test(e.message);
          }
        })
      }
    ];
  }

  R.diagnostico = function (node) {
    return S.shell(node, 'Diagnosis of engine',
      'This tab checks that the theme has loaded well and that the calculation engine responds. The first part ' +
      'tells which files have been loaded (core, linear algebra layer and modules A, B and C of applets). ' +
      'The second performs internal checks: reading equations and inequations, Gauss, ranges, ' +
      'determinants, enclosure vertices, optimization and nonlinear systems. ' +
      'If any row is red, check the order of the <code>&lt;script&gt;</code> in ' +
      '<code>assets/_scripts.html</code>: first <code>sys-applets.js</code>, after ' +
      '<code>sys-applets-lin.js</code> finally, the modules.',
      [
        { id: 'soloFallos', label: 'See only what fails', type: 'check', value: false },
        { id: 'verAvisos', label: 'See the registered notices', type: 'check', value: true },
        {
          type: 'presets', list: [
            { label: 'Repeat the checks', title: 'Rerun the entire battery', apply: function () {} },
            {
              label: 'View All', title: 'It also shows the correct checks',
              apply: function (c) { c.soloFallos.checked = false; c.verAvisos.checked = true; }
            }
          ]
        }
      ],
      seguro(function (v) {
        var P = pruebas();
        var oblig = P.filter(function (p) { return !p.opc; });
        var bien = oblig.filter(function (p) { return p.v; }).length;
        var mal = oblig.length - bien;
        var ausentes = P.filter(function (p) { return p.opc && !p.v; }).length;
        var h = '';

        h += S.resultado(bien + ' / ' + oblig.length, 'essential checks passed');
        h += cajas([{
          clase: mal === 0 ? 'eq-ok' : 'eq-ko',
          html: mal === 0
            ? '<b>All right</b><br>The kernel, linear algebra layer and applets respond as expected.' +
              (ausentes ? '<br><span class="ap-nota">There are ' + ausentes + ' element' + (ausentes === 1 ? '' : 's') +
                ' optional' + ' unloaded (row' + (ausentes === 1 ? '' : 's') +
                ' marked' + ' as <em>optional</em>): does not affect calculations ' +
                'of this page.</span>' : '')
            : '<b>There are ' + mal + (mal === 1 ? ' check that it doesn’t happen' : ' checks that do not pass') + '</b><br>' +
              'The red rows in the table indicate which part of the engine is not available. ' +
              'The most common is that a file is missing or that the loading order is not correct.'
        }]);

        var grupos = [];
        P.forEach(function (p) { if (grupos.indexOf(p.g) < 0) grupos.push(p.g); });
        grupos.forEach(function (g) {
          var filas = P.filter(function (p) { return p.g === g && (!v.soloFallos || !p.v); })
            .map(function (p) {
              var estado = p.v ? S.badge('correcto', 'si')
                : (p.opc ? S.badge('optional: not charged', 'info') : S.badge('falla', 'no'));
              return {
                clase: p.v ? '' : (p.opc ? '' : 'ap-card-ko'),
                celdas: [
                  S.esc(p.n),
                  S.esc(p.esperado || ''),
                  estado + (!p.v && p.avisa ? '<div class="ap-nota">' + p.avisa + '</div>' : '')
                ]
              };
            });
          if (!filas.length) return;
          h += sub(g);
          h += S.tabla(['Check', 'Expected result', 'State'], filas, { thPrimera: false });
        });

        h += S.kvs([
          'Core: ' + (S.shell ? 'cargado' : 'ausente'),
          'Linear layer: ' + (S.lineal === true ? 'cargada' : 'ausente'),
          'Module A: ' + (S.extraA === true ? 'cargado' : 'ausente'),
          'Module B: ' + (S.extraB === true ? 'cargado' : 'ausente'),
          'Module C: ' + (S.extraC === true ? 'cargado' : 'ausente'),
          'Essential checks: ' + bien + ' correctas, ' + mal + ' with failure',
          'Unloaded optional items: ' + ausentes
        ]);

        if (v.verAvisos) {
          var log = (S.log || []);
          h += sub('Notices recorded by applets on this page');
          if (!log.length) {
            h += aviso('No applet has registered errors on this page.');
          } else {
            h += S.tabla(['Applet', 'Warning'], log.slice(-12).map(function (e) {
              return [S.esc(String(e.applet)), S.esc(String(e.error))];
            }), { thPrimera: false });
            h += nota('Notices usually come from half-written entries while typing: they are not ' +
              'engine errors if they disappear upon completion of the expression.');
          }
        }
        return h;
      }, 'If this tab is not drawn, the problem is in the kernel itself: check the browser console.'));
  };

  /* ==================================================================
     9 · registro terminado
     ================================================================== */
  S.extraC = true;
  if (S.monta) S.monta();
})();
