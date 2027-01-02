/* =====================================================================
   sys-applets-a.js · Módulo A del Tema 4 «Sistemas de ecuaciones e
   inecuaciones»
   1.º de Bachillerato · Matemáticas Aplicadas a las Ciencias Sociales
   Ruta: 1-BatxMatesCCSS/sistemas-ecuaciones-inecuaciones/assets/sys-applets-a.js

   Applets de los apartados 4.1 a 4.6. Se carga DESPUÉS del núcleo
   sys-applets.js (window.SYS) y de la capa de álgebra lineal
   sys-applets-lin.js, de la que toma TODO el motor exacto: parseo de
   ecuaciones, matrices, discusión por rangos, métodos clásicos y la
   figura S.plano. Aquí no se calcula nada «a mano»: este módulo solo
   orquesta, explica y dibuja.

   ---------------------------------------------------------------------
   Applets registrados (claves fijas del catálogo del tema)
   ---------------------------------------------------------------------

   esSolucion      Comprobación de soluciones.
                   Sistema 2×2 editable y un punto (x0, y0). Sustituye el
                   punto en las dos ecuaciones, muestra la cuenta completa
                   con fracciones exactas, marca cuáles se cumplen y sitúa
                   el punto frente a las dos rectas. Deja claro que ser
                   solución del sistema es cumplir TODAS las ecuaciones a
                   la vez, no una sola.

   unaEcuacion     Una ecuación, infinitas soluciones.
                   Una única ecuación a x + b y = c: tabla de soluciones
                   (se elige x y se despeja y), paso a la forma explícita
                   y = m x + n, y la recta con los puntos de la tabla
                   dibujados encima. Caso b = 0 (recta vertical) tratado
                   aparte.

   sistemaLab      Laboratorio de sistemas 2×2.
                   Seis deslizadores a, b, c, a', b', c'. Clasificación
                   instantánea (SCD / SCI / SI), comparación de las razones
                   a/a', b/b', c/c' mediante productos cruzados (para no
                   dividir entre cero) y las dos rectas en el plano.

   equivalentes    Sistemas equivalentes.
                   Aplica una transformación elemental (multiplicar una
                   ecuación por k ≠ 0, sumar/restar ecuaciones, intercambiar)
                   y compara la solución antes y después. Incluye la
                   transformación PROHIBIDA (multiplicar por 0) para que se
                   vea cómo se pierde información y el sistema deja de ser
                   equivalente.

   sustitucion     Método de sustitución.
                   El alumno elige qué incógnita despeja y en qué ecuación.
                   Se muestran todos los pasos de S.sustitucion, la
                   comprobación y un comentario sobre si la elección era o
                   no la más cómoda (coeficientes ±1).

   igualacion      Método de igualación.
                   Ídem con S.igualacion: las dos expresiones despejadas
                   se ven una debajo de otra antes de igualarlas.

   reduccion       Método de reducción.
                   Elección de la incógnita que se elimina; el applet
                   calcula los multiplicadores con el m.c.m., enseña el
                   sistema ya multiplicado y la suma que hace desaparecer
                   una incógnita.

   comparaMetodos  Los tres métodos en paralelo.
                   Un mismo sistema resuelto por sustitución, igualación y
                   reducción en tres columnas, con el número de pasos de
                   cada uno y una recomendación razonada de cuál conviene
                   en ese sistema concreto.

   metodoGrafico   Método gráfico.
                   Forma explícita de cada recta, tabla de valores para
                   dibujarlas, punto de corte exacto y lectura gráfica de
                   la solución. Deslizadores para mover los coeficientes.

   tresCasos       Los tres casos gráficos.
                   Escenarios de rectas secantes, paralelas y coincidentes,
                   con el vínculo explícito entre la geometría (número de
                   puntos comunes) y la clasificación algebraica
                   (SCD / SI / SCI) a través de las razones de coeficientes.

   ---------------------------------------------------------------------
   Convenios internos
   ---------------------------------------------------------------------
   · Toda la aritmética es exacta (S.Frac con BigInt). La coma flotante
     solo aparece dentro de S.plano, para pasar a píxeles.
   · Cada compute va envuelto en guarda(): cualquier Error de la capa
     lineal (entrada mal escrita, sistema no 2×2, ecuación no lineal…)
     se muestra como un aviso amable en vez de romper el applet.
   · Los títulos NUNCA se numeran: el armazón escribe «Applet · …».
   · Las instrucciones dicen siempre, con ejemplos, cómo se escribe la
     entrada: enteros (3), negativos (-2), decimales con coma (0,5),
     fracciones (3/4) y ecuaciones del tipo 2x-3y=5.

   Sin OJS, sin CDN, sin dependencias externas. ES5 (var/function) salvo
   BigInt, que ya usa el núcleo.
   ===================================================================== */
(function () {
  'use strict';

  var S = window.SYS;
  if (!S) {
    if (window.console && console.error) {
      console.error('[systems] sys-applets-a.js needs sys-applets.js loaded before.');
    }
    return;
  }
  if (!S.parseSistema || !S.plano) {
    if (window.console && console.error) {
      console.error('[systems] sys-applets-a.js needs the sys-applets-lin.js layer loaded before.');
    }
    return;
  }

  var R = S.registry, K = S.K, KD = S.KD, esc = S.esc, COL = S.COL;
  var F = S.fracDe;                       /* número/texto/Frac -> Frac    */
  var Frac = S.Frac;

  /* ==================================================================
     0 · utilidades locales
     ================================================================== */

  function esCero(f) { return f.n === 0n; }
  function negat(f) { return f.n < 0n; }
  function absF(f) { return negat(f) ? f.opuesto() : f; }
  function FT(f) { return f.tex(true); }              /* \frac  (en línea) */
  function FD(f) { return f.tex(false); }             /* \dfrac (display)  */
  function num(f) { return Number(f.n) / Number(f.d); }
  function igualF(a, b) { return a.cmp(b) === 0; }

  /* Mensaje amable en lugar de una excepción sin capturar. */
  function avisoHTML(e) {
    var m = (e && e.message) ? e.message : String(e);
    return '<div class="mx-bad ap-err">' + esc(m).replace(/\n/g, '<br>') + '</div>';
  }
  function guarda(f) {
    return function (v, ctl, out, api) {
      try {
        var h = f(v, ctl, out, api);
        if (h === undefined || h === null || h === '') {
          return '<div class="mx-info">Adjust the values to see the working.</div>';
        }
        return h;
      } catch (e) { return avisoHTML(e); }
    };
  }

  /* Rellena los controles desde un botón de escenario. */
  function pon(ctl, obj) {
    Object.keys(obj).forEach(function (k) {
      var e = ctl[k];
      if (!e) return;
      if (e.type === 'checkbox') e.checked = !!obj[k];
      else e.value = String(obj[k]);
    });
  }
  function escenarios(lista, etiqueta) {
    return {
      type: 'presets',
      label: etiqueta || 'Scenarios',
      list: lista.map(function (c) {
        return {
          label: c.txt,
          title: c.tit || '',
          apply: function (ctl) { pon(ctl, c.set); }
        };
      })
    };
  }

  /* Piezas de maquetación reutilizadas del Tema 3. */
  function tarjeta(titulo, html, clase) {
    return '<div class="ap-card ' + (clase || '') + '">' +
      '<div class="ap-card-tit">' + esc(titulo) + '</div>' + html + '</div>';
  }
  function rejilla2(cartas) { return '<div class="ap-grid2">' + cartas.join('') + '</div>'; }
  function rejilla3(cartas) { return '<div class="ap-grid3">' + cartas.join('') + '</div>'; }
  function nota(html) { return '<p class="ap-note">' + html + '</p>'; }
  function enun(html) { return '<div class="ap-enun">' + html + '</div>'; }
  function fig(svg, pie) { return '<div class="sys-fig">' + svg + (pie ? '<p class="ap-note">' + pie + '</p>' : '') + '</div>'; }

  /* Texto compartido: cómo se escriben las ecuaciones. */
  var COMO_ECU =
    'Enter each equation with an <code>=</code> sign and the unknowns <code>x</code> and <code>y</code>. ' +
    'You can write the terms in any order and have unknowns on both sides: ' +
    '<code>2x-3y=5</code>, <code>4y+2x=6</code>, <code>3x=2y-1</code>, <code>x=3</code>. ' +
    'Parentheses (<code>2(x-1)+y=4</code>), integer coefficients (<code>-2</code>), ' +
    'decimals (<code>0.5x+y=2</code>) and fractions (<code>x/2+y/3=1</code>). ' +
    'Do not write <code>x^2</code> or <code>xy</code>: in a linear system the unknowns appear on their own, with degree 1.';

  var COMO_NUM =
    'Numbers can be entered as integers (<code>3</code>, <code>-2</code>), decimals ' +
    '(<code>0.5</code>) or fractions (<code>3/4</code>).';

  /* Lee dos ecuaciones y devuelve el sistema 2×2 con vars fijas x, y. */
  function sis2(t1, t2) {
    var a = String(t1 === undefined ? '' : t1).trim();
    var b = String(t2 === undefined ? '' : t2).trim();
    if (a === '' || b === '') {
      throw Error('Equations are missing. This applet needs TWO equations, one in each box, ' +
        'for example 2x+3y=12 and x-y=1.');
    }
    var s = S.parseSistema(a + '\n' + b, ['x', 'y']);
    if (s.m !== 2) {
      throw Error('We read ' + s.m + ' equations, but exactly 2 are needed here. ' +
        'Write a single equation in each box, for example 2x+3y=12 and x-y=1.');
    }
    var i;
    for (i = 0; i < 2; i++) {
      if (s.ecus[i].trivial) {
        throw Error('In equation (' + (i + 1) + ') both unknowns have disappeared: after moving everything ' +
          'to one side you get something like 0 = 5. Write an equation with x or y, for example 2x+3y=12.');
      }
    }
    return s;
  }

  /* Las dos rectas del sistema, listas para S.plano.
     Los rótulos se colocan en puntos distintos de cada recta (`pos`)
     para que no se pisen entre sí ni con el rótulo del punto de corte. */
  function rectasDe(s, et1, et2) {
    return [
      { a: s.A.a[0][0], b: s.A.a[0][1], c: s.b[0], color: COL.azul, etiqueta: et1 || '(1)', ancho: 3.4, pos: 0.78 },
      { a: s.A.a[1][0], b: s.A.a[1][1], c: s.b[1], color: COL.rojo, etiqueta: et2 || '(2)', ancho: 3.4, pos: 0.24 }
    ];
  }

  /* ¿Dos rectas a·x + b·y = c son la MISMA recta?  (coeficientes
     proporcionales, incluido el término independiente) */
  function mismaRecta(r1, r2) {
    var a1 = num(r1.a), b1 = num(r1.b), c1 = num(r1.c);
    var a2 = num(r2.a), b2 = num(r2.b), c2 = num(r2.c);
    var e = 1e-9;
    return Math.abs(a1 * b2 - a2 * b1) < e &&
      Math.abs(a1 * c2 - a2 * c1) < e &&
      Math.abs(b1 * c2 - b2 * c1) < e;
  }
  /* Cuando dos rectas coinciden, sus etiquetas caerían una encima de la
     otra: se funden en una sola «(1) = (1')» y se reparten las que
     quedan a lo largo de las rectas. */
  function fundeEtiquetas(rectas) {
    var i, j, usada = [];
    for (i = 0; i < rectas.length; i++) {
      if (usada[i] || !rectas[i].etiqueta) continue;
      for (j = i + 1; j < rectas.length; j++) {
        if (usada[j] || !rectas[j].etiqueta) continue;
        if (mismaRecta(rectas[i], rectas[j])) {
          rectas[i].etiqueta += ' = ' + rectas[j].etiqueta;
          rectas[j].etiqueta = '';
          usada[j] = true;
        }
      }
    }
    var vivas = 0;
    var reparto = [0.80, 0.22, 0.55, 0.38];
    for (i = 0; i < rectas.length; i++) {
      if (!rectas[i].etiqueta) continue;
      rectas[i].pos = reparto[vivas % reparto.length];
      vivas++;
    }
    return rectas;
  }
  function leyenda2(s) {
    return [
      { color: COL.azul, texto: 'equation (1)' },
      { color: COL.rojo, texto: 'equation (2)' }
    ];
  }

  function badgeTipo(t) {
    if (t === 'SCD') return S.badge('consistent determinate (SCD) · exactly one solution', 'si');
    if (t === 'SCI') return S.badge('consistent indeterminate (SCI) · infinitely many solutions', 'info');
    return S.badge('inconsistent (SI) · no solution', 'no');
  }
  function nombreGeom(t) {
    if (t === 'SCD') return 'intersecting lines (they meet at one point)';
    if (t === 'SCI') return 'coincident lines (they are the same line)';
    return 'parallel lines (they never meet)';
  }

  /* Un número entre paréntesis cuando lo necesita al sustituir. */
  function valTex(f) {
    return (negat(f) || f.d !== 1n) ? '\\left(' + FT(f) + '\\right)' : FT(f);
  }
  /* Sustitución literal de valores en a x + b y: «2·3 + 3·(-1)» */
  function sustTex(coef, vals) {
    var s = '', primero = true, i;
    for (i = 0; i < coef.length; i++) {
      var c = coef[i];
      if (esCero(c)) continue;
      var a = absF(c);
      var cuerpo = (a.n === 1n && a.d === 1n) ? valTex(vals[i]) : FT(a) + '\\cdot ' + valTex(vals[i]);
      if (primero) s += (negat(c) ? '-' : '') + cuerpo;
      else s += (negat(c) ? ' - ' : ' + ') + cuerpo;
      primero = false;
    }
    return primero ? '0' : s;
  }
  /* Valor exacto de a x + b y en un punto. */
  function evalFila(coef, vals) {
    var s = new Frac(0), i;
    for (i = 0; i < coef.length; i++) s = s.mas(coef[i].por(vals[i]));
    return s;
  }

  /* Tabla de comprobación de una solución en las dos ecuaciones. */
  function comprobacionHTML(s, sol) {
    var c = S.compruebaSol(s.A, s.b, sol);
    var filas = c.filas.map(function (r, i) {
      return {
        clase: r.ok ? 'ap-ok-row' : '',
        celdas: [
          '(' + r.ecuacion + ')',
          '$' + S.ecuTex(s.A.a[i], s.b[i], ['x', 'y']) + '$',
          '$' + sustTex(s.A.a[i], sol) + ' = ' + FT(r.valor) + '$',
          '$' + FT(r.esperado) + '$',
          r.ok ? S.badge('holds', 'si') : S.badge('does not hold', 'no')
        ]
      };
    });
    return S.tabla(['Equation', 'Reduced form', 'We substitute the point', 'Should be', 'Does it hold?'],
      filas, { thPrimera: false });
  }

  /* Pasos de un método clásico (S.sustitucion / igualacion / reduccion). */
  function pasosHTML(res, desde) {
    desde = desde || 0;
    return res.pasos.map(function (p, i) {
      return S.paso(desde + i + 1, p.desc + (p.tex ? KD(p.tex) : ''),
        i === res.pasos.length - 1 ? 'ap-paso-clave' : '');
    }).join('');
  }

  /* Resultado final de un método, en caja grande. */
  function finalHTML(res, s) {
    var h = '';
    if (res.tipo === 'SCD') {
      h += S.expr('Solution of the system', S.puntoTex(res.sol[0], res.sol[1]));
      h += S.kvs([
        'x = ' + K(FT(res.sol[0])),
        'y = ' + K(FT(res.sol[1])),
        badgeTipo('SCD')
      ]);
      h += comprobacionHTML(s, res.sol);
    } else if (res.tipo === 'SCI') {
      h += S.expr('Infinitely many solutions', S.discute(s.A, s.b, ['x', 'y']).param.texParam);
      h += S.kvs([badgeTipo('SCI'), nombreGeom('SCI')]);
    } else {
      h += S.expr('No solution', '\\varnothing');
      h += S.kvs([badgeTipo('SI'), nombreGeom('SI')]);
    }
    return h;
  }

  /* Rótulo de una recta para dentro de la figura: TeX simplificado a
     texto plano legible, con las fracciones entre paréntesis. */
  function etiquetaRecta(r) {
    return S.explicitaTex(r)
      .replace(/\\d?frac\{(-?\d+)\}\{(\d+)\}/g, '($1/$2)')
      .replace(/\\cdot/g, '·')
      .replace(/-/g, '\u2212');
  }

  /* Tabla de valores de una recta a x + b y = c. */
  function tablaValores(r, xs) {
    var A = F(r.a), B = F(r.b), C = F(r.c);
    if (esCero(B)) {
      var x0 = C.entre(A);
      return {
        vertical: true, x0: x0,
        puntos: xs.map(function (k) { return { x: x0, y: new Frac(k) }; })
      };
    }
    return {
      vertical: false,
      puntos: xs.map(function (k) {
        var X = new Frac(k);
        return { x: X, y: C.menos(A.por(X)).entre(B) };
      })
    };
  }
  function tablaValoresHTML(tv, titulo) {
    var fx = ['$x$'], fy = ['$y$'];
    tv.puntos.forEach(function (p) {
      fx.push('$' + FT(p.x) + '$');
      fy.push('$' + FT(p.y) + '$');
    });
    return '<div class="sys-tv"><div class="sys-tv-tit">' + esc(titulo) + '</div>' +
      S.tabla([''].concat(tv.puntos.map(function (_, i) { return 'P' + (i + 1); })),
        [fx, fy], {}) + '</div>';
  }

  /* ==================================================================
     1 · esSolucion · Comprobación de soluciones
     ================================================================== */
  R.esSolucion = function (node) {
    S.shell(node, 'Checking solutions',
      COMO_ECU + '<br>' +
      'Then enter the coordinates of the point you want to test: ' + COMO_NUM +
      ' For example <code>x0 = 3</code> and <code>y0 = 2</code>, or <code>x0 = 1/2</code> and <code>y0 = 0.5</code>. ' +
      'A point is a solution of the <b>system</b> only if it satisfies <b>both</b> equations at once: ' +
      'see what happens when it satisfies only one.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'px', label: 'x₀', type: 'text', value: '3', ancho: '6rem' },
        { id: 'py', label: 'y₀', type: 'text', value: '2', ancho: '6rem' },
        escenarios([
          { txt: 'is a solution: (3, 2)', tit: 'Satisfies both equations', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '3', py: '2' } },
          { txt: 'only satisfies (1)', tit: 'Point on one line but not the other', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '0', py: '4' } },
          { txt: 'satisfies neither', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '1', py: '1' } },
          { txt: 'solution with fractions', tit: 'The solution is not always an integer', set: { e1: '2x+y=4', e2: '4x-y=1', px: '5/6', py: '7/3' } },
          { txt: 'decimals', set: { e1: '0.5x+y=3', e2: 'x-2y=-2', px: '2', py: '2' } },
          { txt: 'parallel lines (SI)', tit: 'No point can satisfy both', set: { e1: 'x+y=2', e2: 'x+y=5', px: '1', py: '1' } },
          { txt: 'coincident lines (SCI)', tit: 'Infinitely many points are solutions', set: { e1: 'x+y=4', e2: '2x+2y=8', px: '1', py: '3' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var P = [F(String(v.px).trim() === '' ? '0' : v.px), F(String(v.py).trim() === '' ? '0' : v.py)];
        var d = S.discute(s.A, s.b, ['x', 'y']);

        var h = enun('Proposed system and point to be checked.');
        h += S.expr('System', S.sisTex(s.A, s.b, ['x', 'y']));
        h += S.expr('Point', 'P = ' + S.puntoTex(P[0], P[1]));

        var filas = [], cuantas = 0, i;
        for (i = 0; i < 2; i++) {
          var val = evalFila(s.A.a[i], P);
          var ok = igualF(val, F(s.b[i]));
          if (ok) cuantas++;
          filas.push({
            clase: ok ? 'ap-ok-row' : '',
            celdas: [
              '(' + (i + 1) + ')',
              '$' + S.ecuTex(s.A.a[i], s.b[i], ['x', 'y']) + '$',
              '$' + sustTex(s.A.a[i], P) + '$',
              '$' + FT(val) + '$',
              '$' + FT(F(s.b[i])) + '$',
              ok ? S.badge('holds', 'si') : S.badge('does not hold', 'no')
            ]
          });
        }
        h += S.paso(1, 'We substitute $x = ' + FT(P[0]) + '$ e $y = ' + FT(P[1]) +
          '$ into each equation and work with exact fractions.' +
          S.tabla(['Equation', 'Written in reduced form', 'Substitution', 'Value obtained', 'Required value', 'Does it hold?'],
            filas, { thPrimera: false }));

        var veredicto;
        if (cuantas === 2) {
          veredicto = S.badge('P IS a solution of the system', 'si') +
            nota('The point is on both lines at once, so it belongs to the intersection: it is a solution of the system.');
        } else if (cuantas === 1) {
          veredicto = S.badge('P is NOT a solution of the system', 'no') +
            nota('Careful: satisfying <b>one</b> equation is not enough. The point lies on one of the lines, ' +
              'but not on the other, and the solution of the system is what they have <b>in common</b>.');
        } else {
          veredicto = S.badge('P is NOT a solution of the system', 'no') +
            nota('The point is not on either of the two lines.');
        }
        h += S.paso(2, 'Verdict: ' + cuantas + ' of the 2 equations satisfied.<br>' + veredicto);

        var puntos = [{ x: P[0], y: P[1], etiqueta: 'P(' + S.etq(num(P[0]), 3) + ', ' + S.etq(num(P[1]), 3) + ')', color: cuantas === 2 ? COL.verde : COL.morado }];
        var leg = leyenda2(s).concat([{ color: cuantas === 2 ? COL.verde : COL.morado, texto: 'point P' }]);
        if (d.tipo === 'SCD') {
          if (!(igualF(d.sol[0], P[0]) && igualF(d.sol[1], P[1]))) {
            puntos.push({ x: d.sol[0], y: d.sol[1], etiqueta: 'solution', color: COL.verde, dy: 22 });
            leg.push({ color: COL.verde, texto: 'solution of the system' });
          }
          h += S.paso(3, 'The true solution of the system is $' + S.puntoTex(d.sol[0], d.sol[1]) +
            '$: the point where the two lines intersect.' + S.kvs([badgeTipo('SCD')]));
        } else {
          h += S.paso(3, d.texto + S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo)]));
        }

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: puntos,
          leyenda: leg,
          titulo: 'The two lines and the point P',
          label: 'System lines and checked point',
          cap: 'Being a solution of the system means lying on both lines at once.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     2 · unaEcuacion · Una ecuación, infinitas soluciones
     ================================================================== */
  R.unaEcuacion = function (node) {
    S.shell(node, 'One equation, infinitely many solutions',
      'Enter <b>a single</b> linear equation with two unknowns. ' + COMO_ECU + '<br>' +
      'Then choose the integer value of $x$ where the table starts and how many points you want. ' +
      'Notice that each value of $x$ corresponds to a value of $y$: that is why there are ' +
      '<b>infinitely many</b> solutions, and together they form a straight line.',
      [
        { id: 'ecu', label: 'Equation', type: 'text', value: '2x+3y=12', ancho: '15rem' },
        { id: 'x0', label: 'initial x', type: 'number', value: -2, min: -20, max: 20, step: 1, ancho: '8rem' },
        { id: 'np', label: 'no. of points', type: 'number', value: 6, min: 2, max: 10, step: 1, ancho: '8rem' },
        escenarios([
          { txt: '2x+3y=12', set: { ecu: '2x+3y=12', x0: -2, np: 6 } },
          { txt: 'x-y=1', tit: 'Slope 1', set: { ecu: 'x-y=1', x0: -2, np: 6 } },
          { txt: '3x=2y-1 (any order)', set: { ecu: '3x=2y-1', x0: -2, np: 6 } },
          { txt: '0.5x+y=3 (decimals)', set: { ecu: '0.5x+y=3', x0: -2, np: 6 } },
          { txt: 'x/2+y/3=1 (fractions)', set: { ecu: 'x/2+y/3=1', x0: -2, np: 6 } },
          { txt: 'y=4 (horizontal line)', set: { ecu: 'y=4', x0: -2, np: 6 } },
          { txt: 'x=3 (vertical line)', tit: 'Here y cannot be isolated', set: { ecu: 'x=3', x0: -2, np: 6 } }
        ])
      ],
      guarda(function (v) {
        var e = S.parseEcu(String(v.ecu || '').trim(), ['x', 'y']);
        if (e.trivial) {
          throw Error('Both unknowns have disappeared from that equation. Enter an equation with x or with y, ' +
            'for example 2x+3y=12.');
        }
        var x0 = S.entero(v.x0, -20, 20, 'The initial value of x');
        var np = S.entero(v.np, 2, 10, 'The number of points');
        var r = S.rectaDe(e.coef[0], e.coef[1], e.b);

        var h = enun('A linear equation with two unknowns does not have just one solution: it has infinitely many pairs $(x, y)$.');
        h += S.expr('Equation (already reduced)', S.ecuTex(e.coef, e.b, ['x', 'y']));

        var xs = [], i;
        for (i = 0; i < np; i++) xs.push(x0 + i);

        if (esCero(r.b)) {
          var xf = r.c.entre(r.a);
          h += S.paso(1, 'Here the coefficient of $y$ is $0$: the equation does not depend on $y$. ' +
            '$x$ can be isolated directly and we get a <b>vertical line</b>.' + KD('x = ' + FD(xf)));
          var tv0 = tablaValores(r, xs);
          h += S.paso(2, 'Any value of $y$ is valid: $x$ is always the same.' +
            tablaValoresHTML(tv0, 'Some solutions'));
          h += S.paso(3, 'All these pairs are aligned: they form the vertical line $x = ' + FT(xf) + '$.');
          h += fig(S.plano({
            W: 820, H: 560,
            rectas: [{ a: r.a, b: r.b, c: r.c, color: COL.azul, etiqueta: 'x = ' + S.etq(num(xf), 3) }],
            puntos: tv0.puntos.map(function (p, k) { return { x: p.x, y: p.y, etiqueta: 'P' + (k + 1), color: COL.rojo }; }),
            titulo: 'The equation is a vertical line',
            label: 'Vertical line associated with the equation',
            cap: 'Each point marked is one of the infinite solutions.'
          }));
          return h;
        }

        var m = r.a.opuesto().entre(r.b), n = r.c.entre(r.b);
        h += S.paso(1, 'We isolate $y$ so that we can assign values to $x$: we move the $x$ term to the other side ' +
          'and divide by the coefficient of $y$.' +
          KD('y = \\dfrac{' + FT(r.c) + ' - ' + (esCero(r.a) ? '0' : (FT(r.a) + 'x')) + '}{' + FT(r.b) + '} \\quad\\Longrightarrow\\quad ' +
            S.explicitaTex(r)));
        h += S.kvs([
          'slope m = ' + K(FT(m)),
          'y-intercept n = ' + K(FT(n)),
          S.badge('slope-intercept form y = m x + n', 'info')
        ]);

        var tv = tablaValores(r, xs);
        var filas = tv.puntos.map(function (p) {
          return [
            '$' + FT(p.x) + '$',
            '$y = ' + S.explicitaTex(r).replace('y = ', '').replace(/x/g, '(' + FT(p.x) + ')') + '$',
            '$' + FT(p.y) + '$',
            '$' + S.puntoTex(p.x, p.y) + '$'
          ];
        });
        h += S.paso(2, 'We give $x$ integer values and calculate the corresponding $y$. ' +
          'Each row is a different solution of the equation.' +
          S.tabla(['x', 'We substitute', 'y', 'Solution (x, y)'], filas, { thPrimera: false }));

        h += S.paso(3, 'When we plot those points on the plane we see they are aligned: the set of <b>all</b> ' +
          'solutions of the equation is a straight line. That is why a single equation does not determine a point, ' +
          'and a second equation is needed to get a system with a unique solution.',
          'ap-paso-clave');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: [{ a: r.a, b: r.b, c: r.c, color: COL.azul, etiqueta: etiquetaRecta(r) }],
          puntos: tv.puntos.map(function (p, k) {
            return { x: p.x, y: p.y, etiqueta: 'P' + (k + 1), color: COL.rojo };
          }),
          leyenda: [{ color: COL.azul, texto: 'solutions of the equation' }],
          titulo: 'The infinitely many solutions form a line',
          label: 'Line of solutions of the equation',
          cap: 'The points in the table are only ' + tv.puntos.length + ' of the infinitely many points on the line.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     3 · sistemaLab · Laboratorio de sistemas 2×2
     ================================================================== */
  R.sistemaLab = function (node) {
    S.shell(node, '2×2 systems laboratory',
      'Move the sliders of the six system coefficients ' +
      '$\\left\\{\\begin{array}{l} a x + b y = c \\\\ a\'x + b\'y = c\' \\end{array}\\right.$ ' +
      'and watch three things at once: the classification of the system, the comparison of the ratios ' +
      '$a/a\'$, $b/b\'$ and $c/c\'$, and the position of the two lines. ' +
      'All coefficients are integers between −6 and 6. ' +
      'Try keeping the ratios of $x$ and $y$ equal while the ratio of the constant terms is different.',
      [
        { id: 'a1', label: 'a', type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'b1', label: 'b', type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'c1', label: 'c', type: 'range', value: 5, min: -12, max: 12, step: 1 },
        { id: 'a2', label: "a'", type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'b2', label: "b'", type: 'range', value: -1, min: -6, max: 6, step: 1 },
        { id: 'c2', label: "c'", type: 'range', value: 1, min: -12, max: 12, step: 1 },
        escenarios([
          { txt: 'intersecting (SCD)', tit: 'Different ratios for x and y', set: { a1: 1, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1 } },
          { txt: 'parallel (SI)', tit: 'Same ratios in x and y, different in c', set: { a1: 1, b1: 2, c1: 4, a2: 2, b2: 4, c2: 10 } },
          { txt: 'coincident (SCI)', tit: 'All three ratios equal', set: { a1: 1, b1: 2, c1: 4, a2: 2, b2: 4, c2: 8 } },
          { txt: 'a horizontal line', set: { a1: 0, b1: 1, c1: 3, a2: 2, b2: -1, c2: 1 } },
          { txt: 'a vertical line', set: { a1: 1, b1: 0, c1: 2, a2: 1, b2: 3, c2: 5 } },
          { txt: 'fractional solution', set: { a1: 2, b1: 3, c1: 4, a2: 5, b2: -1, c2: 2 } },
          { txt: 'both through the origin', tit: 'Homogeneous system: always consistent', set: { a1: 1, b1: 2, c1: 0, a2: 3, b2: -1, c2: 0 } }
        ])
      ],
      guarda(function (v) {
        var a1 = S.entero(v.a1, -6, 6, 'The coefficient a'), b1 = S.entero(v.b1, -6, 6, 'The coefficient b');
        var c1 = S.entero(v.c1, -12, 12, 'The constant term c');
        var a2 = S.entero(v.a2, -6, 6, "The coefficient a'"), b2 = S.entero(v.b2, -6, 6, "The coefficient b'");
        var c2 = S.entero(v.c2, -12, 12, "The constant term c'");
        if (a1 === 0 && b1 === 0) {
          throw Error('In the first equation, a and b cannot both be 0: 0x + 0y = c is not a line. ' +
            'Move the slider for a or b.');
        }
        if (a2 === 0 && b2 === 0) {
          throw Error("In the second equation, a' and b' cannot both be 0: 0x + 0y = c' is not a line. " +
            "Move the slider for a' or b'.");
        }
        var A = S.matDe([[a1, b1], [a2, b2]]), b = [F(c1), F(c2)];
        var d = S.discute(A, b, ['x', 'y']);
        var s = { A: A, b: b };

        var h = S.expr('System', S.sisTex(A, b, ['x', 'y']));
        h += S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo),
          'rank(A) = ' + K(String(d.rA)), 'rank(A|B) = ' + K(String(d.rAb)), 'unknowns n = ' + K('2')]);

        function razon(p, q) {
          if (q === 0) return p === 0 ? '<span class="ap-note">0/0 (indeterminate)</span>' : '<span class="ap-note">cannot divide by 0</span>';
          return K(FT(new Frac(p, q)));
        }
        h += S.paso(1, 'We compare the coefficients of the two equations term by term.' +
          S.tabla(['Ratio', 'Quotient', 'Value'], [
            ['$a/a\'$', K(a1 + ' / ' + a2), razon(a1, a2)],
            ['$b/b\'$', K(b1 + ' / ' + b2), razon(b1, b2)],
            ['$c/c\'$', K(c1 + ' / ' + c2), razon(c1, c2)]
          ], { thPrimera: false }) +
          nota('When a denominator is 0 the ratio cannot be written: that is why it is better to compare with ' +
            '<b>cross products</b>, which always work.'));

        var cx = a1 * b2 - a2 * b1;
        var cy = b1 * c2 - b2 * c1;
        var cz = a1 * c2 - a2 * c1;
        h += S.paso(2, 'Cross products (equivalent to comparing the ratios without dividing):' +
          KD('a b\' - a\'b = ' + cx + ', \\qquad a c\' - a\'c = ' + cz + ', \\qquad b c\' - b\'c = ' + cy) +
          (cx !== 0
            ? 'As $ab\' - a\'b \\neq 0$, the ratios $a/a\'$ and $b/b\'$ are <b>different</b>: the lines intersect.'
            : (cy === 0 && cz === 0
              ? 'The three cross products are $0$: the three ratios are equal and the two equations are the <b>same line</b>.'
              : 'The ratios of $x$ and $y$ match but that of the constant terms does not: distinct <b>parallel</b> lines.')));

        var conclusion;
        if (d.tipo === 'SCD') {
          conclusion = 'As $\\dfrac{a}{a\'} \\neq \\dfrac{b}{b\'}$, the system is <b>consistent determinate</b>: ' +
            'a single solution, ' + K(S.puntoTex(d.sol[0], d.sol[1])) + '.';
        } else if (d.tipo === 'SCI') {
          conclusion = 'As $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} = \\dfrac{c}{c\'}$, the second equation is the first one ' +
            'multiplied by a number: there is redundant information and the system is <b>consistent indeterminate</b>.';
        } else {
          conclusion = 'As $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} \\neq \\dfrac{c}{c\'}$, the two equations contradict each other: ' +
            'the system is <b>inconsistent</b>.';
        }
        h += S.paso(3, conclusion + '<br>' + d.texto, 'ap-paso-clave');
        if (d.tipo === 'SCD') h += S.expr('Solution', S.puntoTex(d.sol[0], d.sol[1]));
        if (d.tipo === 'SCI') h += S.expr('Solutions (with one parameter)', d.param.texParam);
        if (d.tipo === 'SI') h += S.expr('Set of solutions', '\\varnothing');

        var puntos = [];
        if (d.tipo === 'SCD') puntos.push({ x: d.sol[0], y: d.sol[1], etiqueta: S.puntoTex ? ('(' + S.etq(num(d.sol[0]), 3) + ', ' + S.etq(num(d.sol[1]), 3) + ')') : '', color: COL.verde });
        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: puntos,
          leyenda: leyenda2(s),
          titulo: nombreGeom(d.tipo),
          label: 'The two lines of the system',
          cap: 'Move the sliders and watch how the relative position of the lines changes.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     4 · equivalentes · Sistemas equivalentes
     ================================================================== */
  var TRANS = [
    { value: 'mult1', label: 'Multiply equation (1) by k' },
    { value: 'mult2', label: 'Multiply equation (2) by k' },
    { value: 'suma', label: 'Replace (2) with (2) + k·(1)' },
    { value: 'resta', label: 'Replace (2) with (2) − k·(1)' },
    { value: 'inter', label: 'Swap the two equations' },
    { value: 'cero', label: '⚠ FORBIDDEN: multiply equation (1) by 0' },
    { value: 'copia', label: '⚠ FORBIDDEN: replace (2) with a copy of (1)' }
  ];

  R.equivalentes = function (node) {
    S.shell(node, 'Equivalent systems',
      'Two systems are <b>equivalent</b> when they have exactly the same solutions. ' +
      COMO_ECU + '<br>' +
      'Choose a transformation and a number $k$ (' + COMO_NUM + ') and compare the solution before and after. ' +
      'The last two transformations in the list are marked as forbidden: check it yourself.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'op', label: 'Transformation', type: 'select', options: TRANS, value: 'mult1', ancho: '17rem' },
        { id: 'k', label: 'k', type: 'text', value: '3', ancho: '6rem' },
        escenarios([
          { txt: 'multiply (1) by 3', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'mult1', k: '3' } },
          { txt: 'multiply (2) by 1/2', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'mult2', k: '1/2' } },
          { txt: '(2) + 2·(1)', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'suma', k: '2' } },
          { txt: '(2) − 1·(1)', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'resta', k: '1' } },
          { txt: 'swap the equations', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'inter', k: '1' } },
          { txt: '⚠ multiply (1) by 0', tit: 'An equation is lost', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'cero', k: '0' } },
          { txt: '⚠ duplicate equation (1)', tit: 'Information is lost', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'copia', k: '1' } },
          { txt: 'inconsistent system', set: { e1: 'x+y=2', e2: '2x+2y=7', op: 'mult1', k: '2' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var op = String(v.op || 'mult1');
        var k = F(String(v.k || '1').trim() === '' ? '1' : v.k);
        var f1 = [s.A.a[0][0], s.A.a[0][1], F(s.b[0])];
        var f2 = [s.A.a[1][0], s.A.a[1][1], F(s.b[1])];
        var g1, g2, texto, prohibida = false;

        function esc1(fi, kk) { return [fi[0].por(kk), fi[1].por(kk), fi[2].por(kk)]; }
        function sum(fa, fb) { return [fa[0].mas(fb[0]), fa[1].mas(fb[1]), fa[2].mas(fb[2])]; }

        if (op === 'mult1') {
          if (esCero(k)) { prohibida = true; }
          g1 = esc1(f1, k); g2 = f2.slice();
          texto = 'We multiply <b>both sides</b> of equation (1) by $k = ' + FT(k) + '$. ' +
            'Multiplying an equation by a nonzero number does not change its solutions, ' +
            'because the operation can be undone by dividing by $k$.';
        } else if (op === 'mult2') {
          if (esCero(k)) { prohibida = true; }
          g1 = f1.slice(); g2 = esc1(f2, k);
          texto = 'We multiply both sides of equation (2) by $k = ' + FT(k) + '$.';
        } else if (op === 'suma') {
          g1 = f1.slice(); g2 = sum(f2, esc1(f1, k));
          texto = 'We replace equation (2) with $(2) ' + (k.n < 0n ? '- ' + FT(k.opuesto()) : '+ ' + FT(k)) + '\\cdot(1)$. ' +
            'If a point satisfies (1) and (2), it also satisfies that sum; and we can go back by subtracting, ' +
            'so the new system has the same solutions.';
        } else if (op === 'resta') {
          g1 = f1.slice(); g2 = sum(f2, esc1(f1, k.opuesto()));
          texto = 'We replace equation (2) with $(2) ' + (k.n < 0n ? '+ ' + FT(k.opuesto()) : '- ' + FT(k)) + '\\cdot(1)$. It is the same idea as adding, ' +
            'with the sign changed: it is still reversible.';
        } else if (op === 'inter') {
          g1 = f2.slice(); g2 = f1.slice();
          texto = 'We swap the order of the two equations. The order in which they are written has no influence ' +
            'not at all: the set of solutions is the same.';
        } else if (op === 'cero') {
          prohibida = true;
          g1 = esc1(f1, new Frac(0)); g2 = f2.slice();
          texto = 'We multiply equation (1) by $0$. The equation becomes $0 = 0$, ' +
            'which <b>says nothing</b>: we have erased a condition. This transformation is forbidden.';
        } else {
          prohibida = true;
          g1 = f1.slice(); g2 = f1.slice();
          texto = 'We replace equation (2) with a copy of (1). The information in the second equation ' +
            'disappears: this transformation is not valid either.';
        }

        var A2, b2, valido = true, dNuevo = null;
        try {
          A2 = S.matDe([[g1[0], g1[1]], [g2[0], g2[1]]]);
          b2 = [g1[2], g2[2]];
          dNuevo = S.discute(A2, b2, ['x', 'y']);
        } catch (err) { valido = false; }

        var dViejo = S.discute(s.A, s.b, ['x', 'y']);

        var h = enun('We compare the starting system with the transformed system.');
        h += rejilla2([
          tarjeta('Original system', KD(S.sisTex(s.A, s.b, ['x', 'y'])) +
            S.kvs([badgeTipo(dViejo.tipo)]) +
            (dViejo.tipo === 'SCD' ? S.expr('Solution', S.puntoTex(dViejo.sol[0], dViejo.sol[1]))
              : (dViejo.tipo === 'SCI' ? S.expr('Solutions', dViejo.param.texParam) : S.expr('Solutions', '\\varnothing')))),
          tarjeta('Transformed system',
            (valido ? KD(S.sisTex(A2, b2, ['x', 'y'])) : '<p class="ap-note">The result is no longer a readable system.</p>') +
            (dNuevo ? S.kvs([badgeTipo(dNuevo.tipo)]) : '') +
            (dNuevo ? (dNuevo.tipo === 'SCD' ? S.expr('Solution', S.puntoTex(dNuevo.sol[0], dNuevo.sol[1]))
              : (dNuevo.tipo === 'SCI' ? S.expr('Solutions', dNuevo.param.texParam) : S.expr('Solutions', '\\varnothing'))) : ''),
            prohibida ? 'ap-card-ko' : 'ap-card-ok')
        ]);

        h += S.paso(1, texto);

        var mismas = false;
        if (dNuevo) {
          if (dViejo.tipo !== dNuevo.tipo) mismas = false;
          else if (dViejo.tipo === 'SCD') {
            mismas = igualF(dViejo.sol[0], dNuevo.sol[0]) && igualF(dViejo.sol[1], dNuevo.sol[1]);
          } else mismas = (dViejo.tipo === 'SI') ? true : (dViejo.param.texParam === dNuevo.param.texParam);
        }

        h += S.paso(2, mismas
          ? S.badge('the two systems are EQUIVALENT', 'si') +
          nota('The set of solutions has not changed. This is the idea behind all solving ' +
            'methods: we keep replacing the system with a simpler equivalent one until the ' +
            'solution can be read at a glance.')
          : S.badge('the two systems are NOT equivalent', 'no') +
          nota('The set of solutions has changed, so the transformation is not valid. ' +
            'When an equation is lost the system becomes consistent indeterminate: it admits solutions ' +
            'that the original one did not have.'),
          mismas ? '' : 'ap-paso-avi');

        if (prohibida) {
          h += S.paso(3, 'Rule to remember: the only valid transformations are ' +
            '<b>multiplying an equation by a nonzero number</b>, ' +
            '<b>adding a multiple of one equation to another</b> and ' +
            '<b>swapping equations</b>. Anything else can lose or invent solutions.',
            'ap-paso-clave');
        }

        var rectas = rectasDe(s, '(1) original', '(2) original');
        if (valido) {
          try {
            if (!(esCero(g1[0]) && esCero(g1[1]))) {
              rectas.push({ a: g1[0], b: g1[1], c: g1[2], color: COL.verde, etiqueta: "(1')", dash: '8 6', ancho: 3 });
            }
            if (!(esCero(g2[0]) && esCero(g2[1]))) {
              rectas.push({ a: g2[0], b: g2[1], c: g2[2], color: COL.morado, etiqueta: "(2')", dash: '8 6', ancho: 3 });
            }
          } catch (err2) { /* recta degenerada: no se dibuja */ }
        }
        h += fig(S.plano({
          W: 820, H: 560,
          rectas: fundeEtiquetas(rectas),
          puntos: dViejo.tipo === 'SCD' ? [{ x: dViejo.sol[0], y: dViejo.sol[1], etiqueta: 'original solution', color: COL.verde }] : [],
          leyenda: [
            { color: COL.azul, texto: 'equation (1)' },
            { color: COL.rojo, texto: 'equation (2)' },
            { color: COL.verde, texto: "equation (1')", dash: '8 6' },
            { color: COL.morado, texto: "equation (2')", dash: '8 6' }
          ],
          titulo: 'Before and after the transformation',
          label: 'Lines of the original system and of the transformed one',
          cap: 'If the transformation is valid, the new lines still pass through the same intersection point.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     5 · sustitucion · Método de sustitución
     ================================================================== */
  function comentarioEleccion(s, iv, e0) {
    var c = s.A.a[e0][iv], vars = ['x', 'y'];
    if (esCero(c)) {
      return nota('In that equation the chosen unknown does not appear, so the applet has changed the choice for you.');
    }
    if (c.d === 1n && (c.n === 1n || c.n === -1n)) {
      return nota('Good choice: the coefficient of $' + vars[iv] + '$ in the equation (' + (e0 + 1) +
        ') is $' + FT(c) + '$, so when you isolate it <b>no fractions appear</b>. Whenever you can, ' +
        'isolate an unknown whose coefficient is $1$ or $-1$.');
    }
    /* ¿había alguna opción mejor? */
    var mejor = null, i, j;
    for (i = 0; i < 2; i++) {
      for (j = 0; j < 2; j++) {
        var q = s.A.a[i][j];
        if (!esCero(q) && q.d === 1n && (q.n === 1n || q.n === -1n)) { mejor = { ec: i, va: j }; }
      }
    }
    if (mejor) {
      return nota('It can be done, but when isolating $' + vars[iv] + '$ in the equation (' + (e0 + 1) +
        ') denominators appear. It would have been easier to isolate $' + vars[mejor.va] +
        '$ in the equation (' + (mejor.ec + 1) + '), whose coefficient is $' + FT(s.A.a[mejor.ec][mejor.va]) + '$.');
    }
    return nota('In this system no coefficient is $1$ or $-1$: fractions are unavoidable ' +
      'with substitution, and the elimination method may be better.');
  }

  R.sustitucion = function (node) {
    S.shell(node, 'Substitution method',
      COMO_ECU + '<br>' +
      'Choose which unknown you want to isolate and in which of the two equations. ' +
      'The applet isolates, substitutes into the other equation, solves the one-unknown equation that ' +
      'results and goes back. Try the four combinations: they all lead to the same solution, ' +
      'but some give much cleaner calculations than others.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'des', label: 'Isolate', type: 'select', options: [{ value: 'x', label: 'the unknown x' }, { value: 'y', label: 'the unknown y' }], value: 'x', ancho: '11rem' },
        { id: 'ec', label: 'In the equation', type: 'select', options: [{ value: '1', label: '(1)' }, { value: '2', label: '(2)' }], value: '2', ancho: '8rem' },
        escenarios([
          { txt: 'easy choice: x in (2)', tit: 'Coefficient 1', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x', ec: '2' } },
          { txt: 'awkward choice: x in (1)', tit: 'Fractions appear', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x', ec: '1' } },
          { txt: 'isolate y in (2)', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'y', ec: '2' } },
          { txt: 'decimal coefficients', set: { e1: '0.5x+y=3', e2: 'x-2y=-2', des: 'y', ec: '1' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: 'x-y=1', des: 'x', ec: '2' } },
          { txt: 'inconsistent (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7', des: 'x', ec: '1' } },
          { txt: 'indeterminate (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', des: 'x', ec: '1' } },
          { txt: 'an unknown is missing', tit: 'The applet corrects the choice', set: { e1: 'y=4', e2: '2x-y=0', des: 'x', ec: '1' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var des = (v.des === 'y') ? 'y' : 'x';
        var desde = (String(v.ec) === '2') ? 1 : 0;
        var res = S.sustitucion(s.A, s.b, { despejar: des, desde: desde, vars: ['x', 'y'] });

        var h = enun('Idea of the method: <b>isolate an unknown</b> in one equation and <b>carry that expression</b> ' +
          'to the other one, so that only one unknown remains.');
        h += S.kvs([
          'isolated unknown: ' + K(res.despejada),
          'equation used: ' + K('(' + (res.ecuacion || desde + 1) + ')'),
          badgeTipo(res.tipo)
        ]);
        if (res.aviso) h += '<div class="mx-info">' + res.aviso + '</div>';
        h += pasosHTML(res);
        h += finalHTML(res, s);
        h += comentarioEleccion(s, des === 'y' ? 1 : 0, (res.ecuacion ? res.ecuacion - 1 : desde));

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: res.tipo === 'SCD' ? [{ x: res.sol[0], y: res.sol[1], etiqueta: '(' + S.etq(num(res.sol[0]), 3) + ', ' + S.etq(num(res.sol[1]), 3) + ')', color: COL.verde }] : [],
          leyenda: leyenda2(s),
          titulo: 'Graphical check',
          label: 'Lines of the system and solution obtained by substitution',
          cap: 'The point obtained by calculation is exactly where the two lines cross.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     6 · igualacion · Método de igualación
     ================================================================== */
  R.igualacion = function (node) {
    S.shell(node, 'Equating method',
      COMO_ECU + '<br>' +
      'Choose the unknown to isolate <b>in both equations</b>. Since the two expressions are equal to ' +
      'the same thing (that unknown), they can be set equal to each other and one unknown disappears. ' +
      'This method is especially convenient when the system already has an unknown isolated, ' +
      'such as $y = 2x-1$ and $y = -x+5$.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'des', label: 'Isolate in both', type: 'select', options: [{ value: 'x', label: 'the unknown x' }, { value: 'y', label: 'the unknown y' }], value: 'y', ancho: '13rem' },
        escenarios([
          { txt: 'isolate y', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'y' } },
          { txt: 'isolate x', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x' } },
          { txt: 'already isolated: y=2x-1, y=-x+5', tit: 'The ideal case for equating', set: { e1: 'y=2x-1', e2: 'y=-x+5', des: 'y' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4', des: 'y' } },
          { txt: 'decimals', set: { e1: '0.5x+y=3', e2: 'x-2y=-2', des: 'y' } },
          { txt: 'inconsistent (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7', des: 'y' } },
          { txt: 'indeterminate (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', des: 'y' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var des = (v.des === 'x') ? 'x' : 'y';
        var res = S.igualacion(s.A, s.b, { despejar: des, vars: ['x', 'y'] });

        var h = enun('Idea of the method: isolate <b>the same unknown</b> in both equations and set equal ' +
          'the two expressions obtained.');
        h += S.kvs(['unknown isolated in both: ' + K(res.despejada), badgeTipo(res.tipo)]);
        if (res.aviso) h += '<div class="mx-info">' + res.aviso + '</div>';
        h += pasosHTML(res);
        h += finalHTML(res, s);
        h += nota('The key step is the second one: since both expressions are equal to $' + res.despejada +
          '$, they must be equal to each other. That is where one unknown disappears.');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: res.tipo === 'SCD' ? [{ x: res.sol[0], y: res.sol[1], etiqueta: '(' + S.etq(num(res.sol[0]), 3) + ', ' + S.etq(num(res.sol[1]), 3) + ')', color: COL.verde }] : [],
          leyenda: leyenda2(s),
          titulo: 'Graphical check',
          label: 'Lines of the system and solution obtained by equating',
          cap: 'Setting the two isolated expressions equal amounts to finding the common height of the two lines.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     7 · reduccion · Método de reducción
     ================================================================== */
  R.reduccion = function (node) {
    S.shell(node, 'Elimination method',
      COMO_ECU + '<br>' +
      'Choose which unknown you want to <b>eliminate</b>. The applet finds the LCM of its two ' +
      'coefficients, multiplies each equation by the number needed to make them opposite, and adds ' +
      'the two equations. It is the fastest method when the coefficients of one unknown are already ' +
      'equal or opposite, as in $3x+2y=7$ and $3x-2y=1$.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: '5x-2y=11', ancho: '13rem' },
        { id: 'eli', label: 'Eliminate', type: 'select', options: [{ value: 'x', label: 'the unknown x' }, { value: 'y', label: 'the unknown y' }], value: 'y', ancho: '11rem' },
        escenarios([
          { txt: 'eliminate y (LCM of 3 and 2)', set: { e1: '2x+3y=12', e2: '5x-2y=11', eli: 'y' } },
          { txt: 'eliminate x (LCM of 2 and 5)', set: { e1: '2x+3y=12', e2: '5x-2y=11', eli: 'x' } },
          { txt: 'coefficients already opposite', tit: 'Just add', set: { e1: '3x+2y=7', e2: '3x-2y=1', eli: 'y' } },
          { txt: 'equal coefficients', tit: 'Just subtract', set: { e1: 'x+4y=9', e2: 'x-2y=3', eli: 'x' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4', eli: 'y' } },
          { txt: 'decimals', set: { e1: '0.5x+y=3', e2: 'x-2y=-2', eli: 'x' } },
          { txt: 'inconsistent (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7', eli: 'x' } },
          { txt: 'indeterminate (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', eli: 'x' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var eli = (v.eli === 'x') ? 'x' : 'y';
        var res = S.reduccion(s.A, s.b, { eliminar: eli, vars: ['x', 'y'] });

        var h = enun('Method idea: multiply each equation by a number so that the coefficients of ' +
          'one unknown become <b>opposite</b>; when we add, that unknown disappears.');
        h += S.kvs([
          'eliminated unknown: ' + K(res.eliminada),
          'multiplier of (1): ' + K(FT(res.m1)),
          'multiplier of (2): ' + K(FT(res.m2)),
          badgeTipo(res.tipo)
        ]);
        if (res.aviso) h += '<div class="mx-info">' + res.aviso + '</div>';
        h += pasosHTML(res);
        h += finalHTML(res, s);
        h += nota('Multiplying a whole equation by a nonzero number and adding two equations are ' +
          'transformations that give an <b>equivalent</b> system: that is why the result is valid. ' +
          'This same mechanism, repeated in an orderly way, is Gaussian elimination.');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          /* el rótulo del corte se separa hacia abajo para no pisar al de la recta (2) */
          puntos: res.tipo === 'SCD' ? [{
            x: res.sol[0], y: res.sol[1],
            etiqueta: '(' + S.etq(num(res.sol[0]), 3) + ', ' + S.etq(num(res.sol[1]), 3) + ')',
            color: COL.verde, dx: 14, dy: 26
          }] : [],
          leyenda: leyenda2(s),
          titulo: 'Graphical check',
          label: 'Lines of the system and solution obtained by elimination',
          cap: 'The equation left after adding crosses both lines exactly at their common point.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     8 · comparaMetodos · Los tres métodos en paralelo
     ================================================================== */
  function resumenMetodo(res, titulo, clase) {
    var cuerpo = '';
    /* El texto y la fórmula van en bloques distintos: si no, se leen
       pegados («Despejamos y.y=−5/(−5/2)=2»). */
    res.pasos.forEach(function (p, i) {
      cuerpo += '<div class="sys-min-paso"><span class="sys-min-n">' + (i + 1) + '</span>' +
        '<div class="sys-min-cuerpo">' +
        '<div class="sys-min-txt">' + p.desc + '</div>' +
        (p.tex ? '<div class="sys-min-tex">' + KD(p.tex) + '</div>' : '') +
        '</div></div>';
    });
    cuerpo += '<div class="sys-min-fin">' +
      '<div class="sys-min-txt">Solution of the system</div>' +
      '<div class="sys-min-tex">' +
      (res.tipo === 'SCD'
        ? KD(S.puntoTex(res.sol[0], res.sol[1]))
        : (res.tipo === 'SCI' ? 'infinitely many solutions' : 'no solution')) + '</div></div>';
    return tarjeta(titulo + ' · ' + res.pasos.length + ' steps', cuerpo, clase);
  }

  R.comparaMetodos = function (node) {
    S.shell(node, 'The three methods side by side',
      COMO_ECU + '<br>' +
      'The same system is solved at the same time by <b>substitution</b>, <b>equating</b> and <b>elimination</b>. ' +
      'All three always give the same solution (if there is one): what changes is how convenient the calculations are. ' +
      'At the end the applet explains which one suits this particular system.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        escenarios([
          { txt: 'there is a coefficient 1', tit: 'Substitution wins', set: { e1: '2x+3y=12', e2: 'x-y=1' } },
          { txt: 'opposite coefficients', tit: 'Elimination wins', set: { e1: '3x+2y=7', e2: '5x-2y=1' } },
          { txt: 'already isolated', tit: 'Equating wins', set: { e1: 'y=2x-1', e2: 'y=-x+5' } },
          { txt: 'no comfortable coefficients', set: { e1: '2x+3y=4', e2: '5x-7y=1' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4' } },
          { txt: 'decimals', set: { e1: '0.5x+y=3', e2: 'x-2y=-2' } },
          { txt: 'inconsistent (SI)', set: { e1: 'x+y=2', e2: '2x+2y=7' } },
          { txt: 'indeterminate (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var d = S.discute(s.A, s.b, ['x', 'y']);
        var h = S.expr('System', S.sisTex(s.A, s.b, ['x', 'y']));
        h += S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo)]);

        var cartas = [], resS = null, resI = null, resR = null;
        try { resS = S.sustitucion(s.A, s.b, { despejar: 'x', vars: ['x', 'y'] }); } catch (e1) { resS = null; }
        try { resI = S.igualacion(s.A, s.b, { despejar: 'y', vars: ['x', 'y'] }); } catch (e2) { resI = null; }
        try { resR = S.reduccion(s.A, s.b, { eliminar: 'y', vars: ['x', 'y'] }); } catch (e3) { resR = null; }

        cartas.push(resS ? resumenMetodo(resS, 'Substitution', 'sys-col') :
          tarjeta('Substitution', '<p class="ap-note">It cannot be applied to this system.</p>', 'sys-col'));
        cartas.push(resI ? resumenMetodo(resI, 'Equating', 'sys-col') :
          tarjeta('Equating', '<p class="ap-note">It cannot be applied: the unknown does not appear in both equations.</p>', 'sys-col'));
        cartas.push(resR ? resumenMetodo(resR, 'Elimination', 'sys-col') :
          tarjeta('Elimination', '<p class="ap-note">It cannot be applied to this system.</p>', 'sys-col'));
        h += rejilla3(cartas);

        var iguales = true, ref = null;
        [resS, resI, resR].forEach(function (r) {
          if (!r) return;
          if (!ref) { ref = r; return; }
          if (r.tipo !== ref.tipo) iguales = false;
          else if (r.tipo === 'SCD' && !(igualF(r.sol[0], ref.sol[0]) && igualF(r.sol[1], ref.sol[1]))) iguales = false;
        });
        h += S.paso(1, iguales
          ? S.badge('the three methods coincide', 'si') +
          nota('It could not be otherwise: all three just keep replacing the system with another ' +
            'equivalent one, and equivalent systems have the same solutions.')
          : S.badge('check the data: the methods do not agree', 'no'));

        /* --- recomendación razonada --- */
        var unos = [], i, j, vars = ['x', 'y'];
        for (i = 0; i < 2; i++) for (j = 0; j < 2; j++) {
          var c = s.A.a[i][j];
          if (!esCero(c) && c.d === 1n && (c.n === 1n || c.n === -1n)) unos.push({ ec: i + 1, va: vars[j] });
        }
        var opuestosX = igualF(s.A.a[0][0], s.A.a[1][0].opuesto()) && !esCero(s.A.a[0][0]);
        var opuestosY = igualF(s.A.a[0][1], s.A.a[1][1].opuesto()) && !esCero(s.A.a[0][1]);
        var igualesX = igualF(s.A.a[0][0], s.A.a[1][0]) && !esCero(s.A.a[0][0]);
        var igualesY = igualF(s.A.a[0][1], s.A.a[1][1]) && !esCero(s.A.a[0][1]);
        var yaDespejadas = igualF(absF(s.A.a[0][1]), new Frac(1)) && igualF(absF(s.A.a[1][1]), new Frac(1));

        var reco, motivo;
        if (opuestosX || opuestosY || igualesX || igualesY) {
          reco = 'elimination';
          motivo = 'the coefficients of $' + ((opuestosX || igualesX) ? 'x' : 'y') + '$ are already ' +
            ((opuestosX || opuestosY) ? 'opposite' : 'equal') + ', so we only need to ' +
            ((opuestosX || opuestosY) ? 'add' : 'subtract') + ' the two equations, with no need to multiply by anything.';
        } else if (unos.length) {
          reco = 'substitution';
          motivo = 'the unknown $' + unos[0].va + '$ has coefficient $\\pm 1$ in equation (' + unos[0].ec +
            '), so no denominator appears when solving for it.';
          if (yaDespejadas) {
            motivo += ' <b>Equating</b> would also be very convenient, because $y$ is isolated cleanly in both equations.';
          }
        } else if (yaDespejadas) {
          reco = 'equating';
          motivo = 'the unknown $y$ can be isolated without fractions in both equations, and it is enough to set the two expressions equal.';
        } else {
          reco = 'elimination';
          motivo = 'no coefficient is $1$ or $-1$: isolating would produce fractions from the first step, ' +
            'whereas elimination works only with products and sums of integers.';
        }
        h += S.paso(2, 'In this system the best option is <b>' + reco + '</b>, because ' + motivo,
          'ap-paso-clave');
        h += nota('Rule of thumb: if some unknown has coefficient $1$ or $-1$, use substitution; ' +
          'if the coefficients of one unknown are equal or opposite, use elimination; ' +
          'if the system already has the same unknown isolated in both equations, use equating.');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: d.tipo === 'SCD' ? [{ x: d.sol[0], y: d.sol[1], etiqueta: '(' + S.etq(num(d.sol[0]), 3) + ', ' + S.etq(num(d.sol[1]), 3) + ')', color: COL.verde }] : [],
          leyenda: leyenda2(s),
          titulo: 'The same solution by all three routes',
          label: 'Lines of the system compared by the three methods',
          cap: 'The geometric result does not depend on the chosen method.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     9 · metodoGrafico · Método gráfico
     ================================================================== */
  R.metodoGrafico = function (node) {
    S.shell(node, 'Graphical method',
      COMO_ECU + '<br>' +
      'The applet isolates $y$ in each equation, builds a table of values, draws the two lines ' +
      'and reads the solution at the intersection point. Use the checkbox to show or hide the tables and the ' +
      'slider to enlarge or shrink the drawing window. ' +
      'Remember that the graphical method gives the solution <b>approximately</b>: it is only exact when the intersection ' +
      'falls on a point with integer coordinates.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: 'x+y=5', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'zoom', label: 'window ±', type: 'range', value: 8, min: 4, max: 20, step: 1 },
        { id: 'tab', label: 'show tables of values', type: 'check', value: true },
        escenarios([
          { txt: 'integer intersection (3, 2)', set: { e1: 'x+y=5', e2: 'x-y=1', zoom: 8, tab: true } },
          { txt: 'fractional intersection', tit: 'Reading the graph only gives an approximation', set: { e1: '2x+3y=4', e2: '5x-7y=1', zoom: 8, tab: true } },
          { txt: 'a horizontal line', set: { e1: 'y=3', e2: '2x-y=1', zoom: 8, tab: true } },
          { txt: 'a vertical line', set: { e1: 'x=2', e2: 'x+2y=8', zoom: 8, tab: true } },
          { txt: 'parallel (SI)', set: { e1: 'x+2y=4', e2: '2x+4y=10', zoom: 10, tab: true } },
          { txt: 'coincident (SCI)', set: { e1: 'x+2y=4', e2: '2x+4y=8', zoom: 10, tab: true } },
          { txt: 'decimals', set: { e1: '0.5x+y=3', e2: 'x-2y=-2', zoom: 10, tab: true } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var z = S.entero(v.zoom, 4, 20, 'The window');
        var verTab = (v.tab === true || v.tab === 'true');
        var r1 = S.rectaDe(s.A.a[0][0], s.A.a[0][1], s.b[0]);
        var r2 = S.rectaDe(s.A.a[1][0], s.A.a[1][1], s.b[1]);
        var c = S.corte(r1, r2);
        var d = S.discute(s.A, s.b, ['x', 'y']);

        var h = S.expr('System', S.sisTex(s.A, s.b, ['x', 'y']));

        h += S.paso(1, 'We write each equation in <b>slope-intercept form</b> $y = m x + n$ ' +
          '(if the coefficient of $y$ is 0 the line is vertical and is written $x = k$).' +
          KD('\\begin{aligned}(1)\\quad & ' + S.explicitaTex(r1) + ' \\\\ (2)\\quad & ' + S.explicitaTex(r2) + '\\end{aligned}'));

        var xs = [-2, -1, 0, 1, 2, 3];
        if (verTab) {
          var tv1 = tablaValores(r1, xs), tv2 = tablaValores(r2, xs);
          h += S.paso(2, 'We give values to $x$ and calculate $y$: with two points we can already draw the line, ' +
            'but it is worth calculating a few more to check that they are aligned.' +
            rejilla2([
              tarjeta('Table of equation (1)', tablaValoresHTML(tv1, esCero(r1.b) ? 'x is constant: vertical line' : 'values of line (1)')),
              tarjeta('Table of equation (2)', tablaValoresHTML(tv2, esCero(r2.b) ? 'x is constant: vertical line' : 'values of line (2)'))
            ]));
        }

        var puntos = [];
        if (c.tipo === 'punto') {
          puntos.push({ x: c.x, y: c.y, etiqueta: '(' + S.etq(num(c.x), 3) + ', ' + S.etq(num(c.y), 3) + ')', color: COL.verde });
        }
        h += fig(S.plano({
          W: 880, H: 600,
          xmin: -z, xmax: z, ymin: -z, ymax: z,
          rectas: rectasDe(s),
          puntos: puntos,
          leyenda: leyenda2(s),
          titulo: 'The two lines of the system',
          label: 'Graphical solution of the system',
          cap: 'The solution of the system is read at the point where the two lines cross.'
        }));

        if (c.tipo === 'punto') {
          h += S.paso(verTab ? 3 : 2, 'The lines intersect at one point. Its exact coordinates are obtained ' +
            'by solving the system; the drawing is there to <b>see</b> and check the solution.' +
            S.expr('Solution', S.puntoTex(c.x, c.y)) +
            S.kvs(['x = ' + K(FT(c.x)), 'y = ' + K(FT(c.y)), badgeTipo('SCD')]) +
            (c.x.d === 1n && c.y.d === 1n
              ? nota('Here the coordinates are integers, so they can be read well on the graph.')
              : nota('The coordinates are not integers: on the graph we can only estimate them ' +
                '($x \\approx ' + S.kf(num(c.x), 3) + '$, $and \\approx ' + S.kf(num(c.y), 3) + '$). ' +
                'This is the weak point of the graphical method.')),
            'ap-paso-clave');
          h += comprobacionHTML(s, [c.x, c.y]);
        } else if (c.tipo === 'paralelas') {
          h += S.paso(verTab ? 3 : 2, 'The two lines have the same slope and different y-intercepts: ' +
            'they are <b>parallel</b> and never cross. The system has no solution.' +
            S.kvs([badgeTipo('SI'), nombreGeom('SI')]), 'ap-paso-clave');
        } else {
          h += S.paso(verTab ? 3 : 2, 'The two equations give <b>the same line</b>: all its points are solutions. ' +
            'The system has infinitely many solutions.' +
            S.expr('Solutions', d.tipo === 'SCI' ? d.param.texParam : S.explicitaTex(r1)) +
            S.kvs([badgeTipo('SCI'), nombreGeom('SCI')]), 'ap-paso-clave');
        }
        return h;
      }));
  };

  /* ==================================================================
     10 · tresCasos · Los tres casos gráficos
     ================================================================== */
  var CASOS = [
    ['SCD', 'Intersecting lines', 'A single point in common. The system is consistent determinate (SCD): ' +
      'it has exactly one solution. The ratios satisfy $\\dfrac{a}{a\'} \\neq \\dfrac{b}{b\'}$.'],
    ['SI', 'Parallel lines', 'No point in common. The system is inconsistent (SI): it has no solution. ' +
      'The ratios satisfy $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} \\neq \\dfrac{c}{c\'}$.'],
    ['SCI', 'Coincident lines', 'Infinitely many points in common, all those of the line. The system is ' +
      'consistent indeterminate (SCI). The ratios satisfy $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} = \\dfrac{c}{c\'}$.']
  ];
  function cajasCasos(activo) {
    return '<div class="sys-casos">' + CASOS.map(function (c) {
      return '<div class="sys-caso' + (c[0] === activo ? ' sys-on' : '') + '">' +
        '<div class="sys-caso-tit">' + esc(c[1]) + ' · ' + c[0] + '</div>' +
        '<div class="sys-caso-txt">' + c[2] + '</div></div>';
    }).join('') + '</div>';
  }

  R.tresCasos = function (node) {
    S.shell(node, 'The three graphical cases',
      'Two lines in the plane can only be arranged in three ways: they meet at a point, they are parallel or ' +
      'they are the same line. These three cases correspond exactly to the three types of system. ' +
      COMO_ECU + '<br>' +
      'Use the scenario buttons to jump from one case to another, or enter your own equations and ' +
      'check which case they fall into.',
      [
        { id: 'e1', label: 'Equation (1)', type: 'text', value: 'x+y=5', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        escenarios([
          { txt: 'intersecting · SCD', tit: 'A single solution', set: { e1: 'x+y=5', e2: 'x-y=1' } },
          { txt: 'parallel · SI', tit: 'No solution', set: { e1: 'x+2y=4', e2: '2x+4y=10' } },
          { txt: 'coincident · SCI', tit: 'Infinitely many solutions', set: { e1: 'x+2y=4', e2: '2x+4y=8' } },
          { txt: 'perpendicular lines', set: { e1: 'y=2x-1', e2: 'x+2y=6' } },
          { txt: 'horizontal parallels', set: { e1: 'y=2', e2: 'y=-3' } },
          { txt: 'vertical parallels', set: { e1: 'x=1', e2: 'x=4' } },
          { txt: 'coincident with fractions', set: { e1: 'x/2+y/2=2', e2: 'x+y=4' } },
          { txt: 'almost parallel', tit: 'They cross very far away', set: { e1: '100x+201y=1', e2: '100x+200y=0' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var d = S.discute(s.A, s.b, ['x', 'y']);
        var r1 = S.rectaDe(s.A.a[0][0], s.A.a[0][1], s.b[0]);
        var r2 = S.rectaDe(s.A.a[1][0], s.A.a[1][1], s.b[1]);
        var c = S.corte(r1, r2);

        var h = S.expr('System', S.sisTex(s.A, s.b, ['x', 'y']));
        h += S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo),
          'common points: ' + K(d.tipo === 'SCD' ? '1' : (d.tipo === 'SI' ? '0' : '\\infty'))]);
        h += cajasCasos(d.tipo);

        var A1 = s.A.a[0][0], B1 = s.A.a[0][1], C1 = F(s.b[0]);
        var A2 = s.A.a[1][0], B2 = s.A.a[1][1], C2 = F(s.b[1]);
        var pAB = A1.por(B2).menos(A2.por(B1));
        var pAC = A1.por(C2).menos(A2.por(C1));
        var pBC = B1.por(C2).menos(B2.por(C1));

        h += S.paso(1, 'We compare the coefficients with cross products, which are valid even if some coefficient is 0.' +
          KD('a b\' - a\'b = ' + FT(pAB) + ', \\qquad a c\' - a\'c = ' + FT(pAC) + ', \\qquad b c\' - b\'c = ' + FT(pBC)) +
          (esCero(pAB)
            ? 'The first one is $0$: both lines have the <b>same direction</b>.'
            : 'The first one is not $0$: the directions are <b>different</b>, so the lines intersect.'));

        h += S.paso(2, 'The slopes (or verticality) confirm this.' +
          KD('\\begin{aligned}(1)\\quad & ' + S.explicitaTex(r1) + ' \\\\ (2)\\quad & ' + S.explicitaTex(r2) + '\\end{aligned}') +
          (c.tipo === 'punto'
            ? 'Different slopes: the lines cross only once.'
            : (c.tipo === 'paralelas'
              ? 'Same slope and different y-intercept: they never meet.'
              : 'Same slope and same y-intercept: it is a single line written in two ways.')));

        var conclusion;
        if (d.tipo === 'SCD') {
          conclusion = 'There is exactly <b>one</b> point that satisfies both equations: ' +
            KD(S.puntoTex(d.sol[0], d.sol[1])) +
            'Geometry and algebra say the same thing: one intersection point ⟺ a single solution.';
        } else if (d.tipo === 'SI') {
          conclusion = 'There is <b>no</b> point that satisfies both equations at once. ' +
            'Solving gives a contradiction of the type $0 = c$ with $c \\neq 0$: that is, algebraically, ' +
            'the parallelism of the lines.';
        } else {
          conclusion = 'All the points of the line satisfy both equations. ' +
            'When solving, the identity $0 = 0$ appears, a sign that the second equation adds no ' +
            'new information. Solutions are written with a parameter: ' + KD(d.param.texParam);
        }
        h += S.paso(3, conclusion, 'ap-paso-clave');

        h += fig(S.plano({
          W: 880, H: 600,
          rectas: (d.tipo === 'SCI'
            ? [{ a: A1, b: B1, c: C1, color: COL.azul, etiqueta: '(1) = (2)', ancho: 5 },
            { a: A2, b: B2, c: C2, color: COL.rojo, etiqueta: '', dash: '10 8', ancho: 3 }]
            : rectasDe(s)),
          puntos: (c.tipo === 'punto'
            ? [{ x: c.x, y: c.y, etiqueta: '(' + S.etq(num(c.x), 3) + ', ' + S.etq(num(c.y), 3) + ')', color: COL.verde }]
            : []),
          leyenda: leyenda2(s),
          titulo: nombreGeom(d.tipo),
          label: 'Relative position of the two lines',
          cap: 'Intersecting → SCD · parallel → SI · coincident → SCI.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     cierre del módulo
     ================================================================== */
  S.extraA = true;
  if (S.monta) S.monta();
})();
