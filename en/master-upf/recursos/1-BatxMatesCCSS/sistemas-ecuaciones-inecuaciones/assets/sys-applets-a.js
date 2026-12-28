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
          return '<div class="mx-info">Adjust the data to see the development.</div>';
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
      label: etiqueta || 'Stages',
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
    'Write each equation with a sign <code>=</code> and the unknowns <code>x</code> and <code>y</code>. ' +
    'You can place the terms in the order you want and put unknowns in the two members: ' +
    '<code>2x-3y=5</code>, <code>4y+2x=6</code>, <code>3x=2y-1</code>, <code>x=3</code>. ' +
    'Parentheses (<code>2(x-1)+y=4</code>), integer coefficients (<code>-2</code>), ' +
    'decimals with comma (<code>0,5x+y=2</code>) and fractions (<code>x/2+y/3=1</code>). ' +
    'Do not write <code>x^2</code> or <code>xy</code>: in a linear system the unknowns are alone and grade 1.';

  var COMO_NUM =
    'Numbers are written as integer (<code>3</code>, <code>-2</code>), decimal with comma ' +
    '(<code>0.5</code>) or fraction (<code>3/4</code>).';

  /* Lee dos ecuaciones y devuelve el sistema 2×2 con vars fijas x, y. */
  function sis2(t1, t2) {
    var a = String(t1 === undefined ? '' : t1).trim();
    var b = String(t2 === undefined ? '' : t2).trim();
    if (a === '' || b === '') {
      throw Error('Equations are missing. This applet needs TWO equations, one in each square, ' +
        'for example 2x+3y=12 and x-y=1.');
    }
    var s = S.parseSistema(a + '\n' + b, ['x', 'y']);
    if (s.m !== 2) {
      throw Error('Have been read ' + s.m + ' equations and here you need exactly 2. ' +
        'Write a single equation in each box, for example 2x+3y=12 and x-y=1.');
    }
    var i;
    for (i = 0; i < 2; i++) {
      if (s.ecus[i].trivial) {
        throw Error('In the equation (' + (i + 1) + ') the two unknowns have disappeared: in passing everything ' +
          'to a member there is something of the kind 0 = k. Write an equation with x or y, for example 2x+3y=12.');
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
    if (t === 'SCD') return S.badge('determined consistent (SCD) · a single solution', 'si');
    if (t === 'SCI') return S.badge('consistent indeterminate (SCI) · infinite solutions', 'info');
    return S.badge('inconsistent (SI) · no solution', 'no');
  }
  function nombreGeom(t) {
    if (t === 'SCD') return 'secant lines (cut into a point)';
    if (t === 'SCI') return 'matching lines (are the same line)';
    return 'parallel lines (never cut)';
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
          r.ok ? S.badge('is met', 'si') : S.badge('not met', 'no')
        ]
      };
    });
    return S.tabla(['Equation', 'Reduced form', 'Substituting the point', 'You must leave', 'Is it true?'],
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
      h += S.expr('System Solution', S.puntoTex(res.sol[0], res.sol[1]));
      h += S.kvs([
        'x = ' + K(FT(res.sol[0])),
        'y = ' + K(FT(res.sol[1])),
        badgeTipo('SCD')
      ]);
      h += comprobacionHTML(s, res.sol);
    } else if (res.tipo === 'SCI') {
      h += S.expr('Infinite Solutions', S.discute(s.A, s.b, ['x', 'y']).param.texParam);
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
      ' For example <code>x0 = 3</code> and <code>y0 = 2</code>, or <code>x0 = 1/2</code> and <code>y0 = 0,5</code>. ' +
      'One point is the solution of <b>system</b> only if you meet <b>the two</b> equations at the same time: ' +
      'see what happens when you meet one.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'px', label: 'x₀', type: 'text', value: '3', ancho: '6rem' },
        { id: 'py', label: 'y₀', type: 'text', value: '2', ancho: '6rem' },
        escenarios([
          { txt: 'is the solution: (3, 2)', tit: 'Comply with the two equations', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '3', py: '2' } },
          { txt: 'only meets the (1)', tit: 'Point of one line but not of the other', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '0', py: '4' } },
          { txt: 'does not meet any', set: { e1: '2x+3y=12', e2: 'x-y=1', px: '1', py: '1' } },
          { txt: 'solution with fractions', tit: 'The solution is not always whole', set: { e1: '2x+y=4', e2: '4x-y=1', px: '5/6', py: '7/3' } },
          { txt: 'decimals with comma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', px: '2', py: '2' } },
          { txt: 'parallel lines (YES)', tit: 'No point can accomplish both', set: { e1: 'x+y=2', e2: 'x+y=5', px: '1', py: '1' } },
          { txt: 'matching lines (SCI)', tit: 'Infinite points are the solution', set: { e1: 'x+y=4', e2: '2x+2y=8', px: '1', py: '3' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var P = [F(String(v.px).trim() === '' ? '0' : v.px), F(String(v.py).trim() === '' ? '0' : v.py)];
        var d = S.discute(s.A, s.b, ['x', 'y']);

        var h = enun('System proposed and point to be checked.');
        h += S.expr('System', S.sisTex(s.A, s.b, ['x', 'y']));
        h += S.expr('Period', 'P = ' + S.puntoTex(P[0], P[1]));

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
              ok ? S.badge('is met', 'si') : S.badge('not met', 'no')
            ]
          });
        }
        h += S.paso(1, 'Substitute $x = ' + FT(P[0]) + '$ e $y = ' + FT(P[1]) +
          '$ in each equation and we operate with exact fractions.' +
          S.tabla(['Equation', 'Written in reduced form', 'Substitution', 'Value obtained', 'Value required', 'Is it true?'],
            filas, { thPrimera: false }));

        var veredicto;
        if (cuantas === 2) {
          veredicto = S.badge('P   is the system solution', 'si') +
            nota('The point is on both lines at once, so it belongs to the intersection: it is the system\'s solution.');
        } else if (cuantas === 1) {
          veredicto = S.badge('P is not a system solution', 'no') +
            nota('Careful: Comply <b>a</b> the equation is not enough. The point is on one of the lines, ' +
              'but not over the other, and the solution of the system is what they have <b>in common</b>.');
        } else {
          veredicto = S.badge('P is not a system solution', 'no') +
            nota('The point is not on either of the two lines.');
        }
        h += S.paso(2, 'Verdict: there are ' + cuantas + ' of two satisfied equations.<br>' + veredicto);

        var puntos = [{ x: P[0], y: P[1], etiqueta: 'P(' + S.etq(num(P[0]), 3) + ', ' + S.etq(num(P[1]), 3) + ')', color: cuantas === 2 ? COL.verde : COL.morado }];
        var leg = leyenda2(s).concat([{ color: cuantas === 2 ? COL.verde : COL.morado, texto: 'punto P' }]);
        if (d.tipo === 'SCD') {
          if (!(igualF(d.sol[0], P[0]) && igualF(d.sol[1], P[1]))) {
            puntos.push({ x: d.sol[0], y: d.sol[1], etiqueta: 'solution', color: COL.verde, dy: 22 });
            leg.push({ color: COL.verde, texto: 'system Solution' });
          }
          h += S.paso(3, 'The true solution of the system is $' + S.puntoTex(d.sol[0], d.sol[1]) +
            '$: the point where the two lines are cut.' + S.kvs([badgeTipo('SCD')]));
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
          cap: 'Being a solution to the system means being on both lines at once.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     2 · unaEcuacion · Una ecuación, infinitas soluciones
     ================================================================== */
  R.unaEcuacion = function (node) {
    S.shell(node, 'One equation, infinite solutions',
      'Write <b>a Single</b> linear equation with two unknowns. ' + COMO_ECU + '<br>' +
      'Then choose from which integer value of $x$ the table starts y how many points you want. ' +
      'Notice that each value of $x$ corresponds to a value of $y$: that is why there are ' +
      '<b>infinite</b> solutions and all together form a straight line.',
      [
        { id: 'ecu', label: 'Equation', type: 'text', value: '2x+3y=12', ancho: '15rem' },
        { id: 'x0', label: 'x inicial', type: 'number', value: -2, min: -20, max: 20, step: 1, ancho: '8rem' },
        { id: 'np', label: 'no. of points', type: 'number', value: 6, min: 2, max: 10, step: 1, ancho: '8rem' },
        escenarios([
          { txt: '2x+3y=12', set: { ecu: '2x+3y=12', x0: -2, np: 6 } },
          { txt: 'x-y=1', tit: 'Pending 1', set: { ecu: 'x-y=1', x0: -2, np: 6 } },
          { txt: '3x=2y-1 (orden libre)', set: { ecu: '3x=2y-1', x0: -2, np: 6 } },
          { txt: '0,5x+y=3 (decimal)', set: { ecu: '0,5x+y=3', x0: -2, np: 6 } },
          { txt: 'x/2+y/3=1 (fractions)', set: { ecu: 'x/2+y/3=1', x0: -2, np: 6 } },
          { txt: 'y=4 (recta horizontal)', set: { ecu: 'y=4', x0: -2, np: 6 } },
          { txt: 'x=3 (recta vertical)', tit: 'It cannot be solved for out here y', set: { ecu: 'x=3', x0: -2, np: 6 } }
        ])
      ],
      guarda(function (v) {
        var e = S.parseEcu(String(v.ecu || '').trim(), ['x', 'y']);
        if (e.trivial) {
          throw Error('In this equation the two unknowns have disappeared. Write an equation with x or y, ' +
            'for example 2x+3y=12.');
        }
        var x0 = S.entero(v.x0, -20, 20, 'The initial value of x');
        var np = S.entero(v.np, 2, 10, 'The number of points');
        var r = S.rectaDe(e.coef[0], e.coef[1], e.b);

        var h = enun('A linear equation with two unknowns has no solution: it has infinite pairs $(x, y)$.');
        h += S.expr('Equation (already reduced)', S.ecuTex(e.coef, e.b, ['x', 'y']));

        var xs = [], i;
        for (i = 0; i < np; i++) xs.push(x0 + i);

        if (esCero(r.b)) {
          var xf = r.c.entre(r.a);
          h += S.paso(1, 'Here the coefficient of $y$ is $0$: the equation does not depend on $y$. ' +
            'It solves for directly $x$ and there remains one <b>vertical Line</b>.' + KD('x = ' + FD(xf)));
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
        h += S.paso(1, 'Clear $y$ to be able to give values to $x$: we passed the term in $x$ the other member ' +
          'and divide by the coefficient of $y$.' +
          KD('y = \\dfrac{' + FT(r.c) + ' - ' + (esCero(r.a) ? '0' : (FT(r.a) + 'x')) + '}{' + FT(r.b) + '} \\quad\\Longrightarrow\\quad ' +
            S.explicitaTex(r)));
        h += S.kvs([
          'pendiente m = ' + K(FT(m)),
          'ordered at the origin n = ' + K(FT(n)),
          S.badge('explicit form y = m x + n', 'info')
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
        h += S.paso(2, 'We give integer values a $x$ and calculate the corresponding $y$. ' +
          'Each row is a different solution of the equation.' +
          S.tabla(['x', 'Substitute', 'y', 'Solution (x, y)'], filas, { thPrimera: false }));

        h += S.paso(3, 'When you bring those points to the plane you see that they are aligned: the set of <b>all</b> ' +
          'the solution of the equation is a straight line. So a single equation does not determine a point, ' +
          'and you need a second equation to have a single solution system.',
          'ap-paso-clave');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: [{ a: r.a, b: r.b, c: r.c, color: COL.azul, etiqueta: etiquetaRecta(r) }],
          puntos: tv.puntos.map(function (p, k) {
            return { x: p.x, y: p.y, etiqueta: 'P' + (k + 1), color: COL.rojo };
          }),
          leyenda: [{ color: COL.azul, texto: 'solutions of the equation' }],
          titulo: 'Infinite solutions form a straight line',
          label: 'Line solutions of the equation',
          cap: 'The points in the table are only seven of the infinite points on the line.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     3 · sistemaLab · Laboratorio de sistemas 2×2
     ================================================================== */
  R.sistemaLab = function (node) {
    S.shell(node, 'Systems Laboratory 2×2',
      'Move the sliders of the six system coefficients ' +
      '$\\left\\{\\begin{array}{l} a x + b y = c \\\\ a\'x + b\'y = c\' \\end{array}\\right.$ ' +
      'and observes at the same time three things: the classification of the system, the comparison of the reasons ' +
      '$a/a\'$, $b/b\'$ and $c/c\'$, and the position of the two lines. ' +
      'All coefficients are integers between −6 and 6. ' +
      'Try to leave the ratios of $x$ and $y$ equal but different from the independent terms.',
      [
        { id: 'a1', label: 'a', type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'b1', label: 'b', type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'c1', label: 'c', type: 'range', value: 5, min: -12, max: 12, step: 1 },
        { id: 'a2', label: "a'", type: 'range', value: 1, min: -6, max: 6, step: 1 },
        { id: 'b2', label: "b'", type: 'range', value: -1, min: -6, max: 6, step: 1 },
        { id: 'c2', label: "c'", type: 'range', value: 1, min: -12, max: 12, step: 1 },
        escenarios([
          { txt: 'secants (SCD)', tit: 'Reasons for x and y', set: { a1: 1, b1: 1, c1: 5, a2: 1, b2: -1, c2: 1 } },
          { txt: 'parallel (YES)', tit: 'Same ratios in x and y, different in c', set: { a1: 1, b1: 2, c1: 4, a2: 2, b2: 4, c2: 10 } },
          { txt: 'matches (SCI)', tit: 'The three equal reasons', set: { a1: 1, b1: 2, c1: 4, a2: 2, b2: 4, c2: 8 } },
          { txt: 'a Horizontal Line', set: { a1: 0, b1: 1, c1: 3, a2: 2, b2: -1, c2: 1 } },
          { txt: 'a vertical line', set: { a1: 1, b1: 0, c1: 2, a2: 1, b2: 3, c2: 5 } },
          { txt: 'fractional solution', set: { a1: 2, b1: 3, c1: 4, a2: 5, b2: -1, c2: 2 } },
          { txt: 'both by origin', tit: 'Homogeneous system: always consistent', set: { a1: 1, b1: 2, c1: 0, a2: 3, b2: -1, c2: 0 } }
        ])
      ],
      guarda(function (v) {
        var a1 = S.entero(v.a1, -6, 6, 'The coefficient a'), b1 = S.entero(v.b1, -6, 6, 'The coefficient b');
        var c1 = S.entero(v.c1, -12, 12, 'The constant term c');
        var a2 = S.entero(v.a2, -6, 6, "The coefficient a'"), b2 = S.entero(v.b2, -6, 6, "The coefficient b'");
        var c2 = S.entero(v.c2, -12, 12, "The constant term c'");
        if (a1 === 0 && b1 === 0) {
          throw Error('In the first equation, a and b cannot be 0 at once: 0x + 0y = c is not a straight line. ' +
            'Move the slider from a to b.');
        }
        if (a2 === 0 && b2 === 0) {
          throw Error("In the second equation, a' and b' cannot be 0 at once: 0x + 0y = c' is not a line. " +
            "Move the slider of a' or b'.");
        }
        var A = S.matDe([[a1, b1], [a2, b2]]), b = [F(c1), F(c2)];
        var d = S.discute(A, b, ['x', 'y']);
        var s = { A: A, b: b };

        var h = S.expr('System', S.sisTex(A, b, ['x', 'y']));
        h += S.kvs([badgeTipo(d.tipo), nombreGeom(d.tipo),
          'rg(A) = ' + K(String(d.rA)), 'rg(A|B) = ' + K(String(d.rAb)), 'unknowns n = ' + K('2')]);

        function razon(p, q) {
          if (q === 0) return p === 0 ? '<span class="ap-note">0/0 (indeterminada)</span>' : '<span class="ap-note">cannot be divided by 0</span>';
          return K(FT(new Frac(p, q)));
        }
        h += S.paso(1, 'We compare the coefficients of the two equations term to term.' +
          S.tabla(['Reason', 'Quotient', 'Value'], [
            ['$a/a\'$', K(a1 + ' / ' + a2), razon(a1, a2)],
            ['$b/b\'$', K(b1 + ' / ' + b2), razon(b1, b2)],
            ['$c/c\'$', K(c1 + ' / ' + c2), razon(c1, c2)]
          ], { thPrimera: false }) +
          nota('When some denominator is 0, the reason cannot be written: so it is convenient to compare with ' +
            '<b>cross Products</b>, that always work.'));

        var cx = a1 * b2 - a2 * b1;
        var cy = b1 * c2 - b2 * c1;
        var cz = a1 * c2 - a2 * c1;
        h += S.paso(2, 'Cross products (equivalent to comparing the undivided reasons):' +
          KD('a b\' - a\'b = ' + cx + ', \\qquad a c\' - a\'c = ' + cz + ', \\qquad b c\' - b\'c = ' + cy) +
          (cx !== 0
            ? 'As $ab\' - a\'b \\neq 0$, the ratios $a/a\'$ and $b/b\'$ are <b>different</b>: the lines are cut.'
            : (cy === 0 && cz === 0
              ? 'The three cross products are $0$: the three reasons coincide and the two equations are the <b> same line</b>.'
              : 'The ratios of $x$ and $y$ coincide but that of the independent terms do not: parallel <b> and </b> distinct.')));

        var conclusion;
        if (d.tipo === 'SCD') {
          conclusion = 'As $\\dfrac{a}{a\'} \\neq \\dfrac{b}{b\'}$, the system is <b>consistent determined</b>: ' +
            'a single solution, ' + K(S.puntoTex(d.sol[0], d.sol[1])) + '.';
        } else if (d.tipo === 'SCI') {
          conclusion = '$\\dfrac{a}{a\'} = \\dfrac{b}{b\'} = \\dfrac{c}{c\'}$ The second equation is the first ' +
            'multiplied by a number: information is left over and the system is <b>consistent indeterminate</b>.';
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
          cap: 'Move the sliders and watch as the relative position of the lines changes.'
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
    { value: 'suma', label: 'Substitute (2) with (2) + k·(1)' },
    { value: 'resta', label: 'Substitute (2) with (2) − k·(1)' },
    { value: 'inter', label: 'Exchange the two equations' },
    { value: 'cero', label: '⚠ Prohibited: Multiply Equation (1) by 0' },
    { value: 'copia', label: '⚠ PROHIBITED: Substitute (2) with a copy of (1)' }
  ];

  R.equivalentes = function (node) {
    S.shell(node, 'Equivalent systems',
      'Two systems are <b>equivalents</b> when they have exactly the same solutions. ' +
      COMO_ECU + '<br>' +
      'Choose a transformation and a number $k$ (' + COMO_NUM + ') and compare the solution before and after. ' +
      'The last two transformations in the list are marked as forbidden: check it yourself.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'op', label: 'Transformation', type: 'select', options: TRANS, value: 'mult1', ancho: '17rem' },
        { id: 'k', label: 'k', type: 'text', value: '3', ancho: '6rem' },
        escenarios([
          { txt: 'multiply (1) by 3', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'mult1', k: '3' } },
          { txt: 'multiply (2) by 1/2', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'mult2', k: '1/2' } },
          { txt: '(2) + 2·(1)', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'suma', k: '2' } },
          { txt: '(2) − 1·(1)', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'resta', k: '1' } },
          { txt: 'exchange equations', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'inter', k: '1' } },
          { txt: '⚠ multiply (1) by 0', tit: 'An equation is lost', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'cero', k: '0' } },
          { txt: '⚠ duplicate equation (1)', tit: 'Information is lost', set: { e1: '2x+3y=12', e2: 'x-y=1', op: 'copia', k: '1' } },
          { txt: 'inconsistent System', set: { e1: 'x+y=2', e2: '2x+2y=7', op: 'mult1', k: '2' } }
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
          texto = 'We multiply the <b>two members</b> of equation (1) by $k = ' + FT(k) + '$. ' +
            'Multiplying an equation by a nonzero number does not change its solutions ' +
            'because the operation can be undone by dividing between $k$.';
        } else if (op === 'mult2') {
          if (esCero(k)) { prohibida = true; }
          g1 = f1.slice(); g2 = esc1(f2, k);
          texto = 'We multiply the two members of equation (2) by $k = ' + FT(k) + '$.';
        } else if (op === 'suma') {
          g1 = f1.slice(); g2 = sum(f2, esc1(f1, k));
          texto = 'Substitute equation (2) for $(2) + ' + FT(k) + '\\cdot(1)$. ' +
            'If a point meets (1) and (2), it also meets that sum; and you can go back by subtracting, ' +
            'so the new system has the same solutions.';
        } else if (op === 'resta') {
          g1 = f1.slice(); g2 = sum(f2, esc1(f1, k.opuesto()));
          texto = 'We substitute equation (2) with $(2) - ' + FT(k) + '\\cdot(1)$. It\'s the same idea to add, ' +
            'with the sign changed: it is still reversible.';
        } else if (op === 'inter') {
          g1 = f2.slice(); g2 = f1.slice();
          texto = 'We exchanged the order of the two equations. The order in which they are written does not influence ' +
            'not at all: the set of solutions is the same.';
        } else if (op === 'cero') {
          prohibida = true;
          g1 = esc1(f1, new Frac(0)); g2 = f2.slice();
          texto = 'Multiply the equation (1) by $0$. The equation becomes $0 = 0$, ' +
            'that <b>says nothing</b>: we have removed a condition. This transformation is forbidden.';
        } else {
          prohibida = true;
          g1 = f1.slice(); g2 = f1.slice();
          texto = 'We substitute equation (2) with a copy of (1). The information in the second equation ' +
            'it disappears: this transformation is not valid either.';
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
          ? S.badge('both systems are equivalent', 'si') +
          nota('The set of solutions has not changed. This is the idea that sustains all methods ' +
            'the system is substituted by a simpler equivalent until the ' +
            'the solution is read at a glance.')
          : S.badge('the two systems are not equivalent', 'no') +
          nota('The solution set has changed, so the transformation is invalid. ' +
            'When losing an equation the system becomes indeterminate consistent: it supports solutions ' +
            'the original did not.'),
          mismas ? '' : 'ap-paso-avi');

        if (prohibida) {
          h += S.paso(3, 'Rule to remember: they are only valid transformations ' +
            '<b>multiplying an equation by a number other than 0</b>, ' +
            '<b>add to one equation a multiple of another</b> e ' +
            '<b>exchange equations</b>. Everything else can lose or invent solutions.',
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
          label: 'Straight lines of the original and the transformed system',
          cap: 'If the transformation is valid, new lines continue to pass through the same cut-off point.'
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
        ') is $' + FT(c) + '$, so when you solve for <b> no fractions appear </b>. Whenever you can, ' +
        'so, it is an unknown whose coefficient is either $1$ or $-1$.');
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
      return nota('It can be done, but by clearing $' + vars[iv] + '$ in the equation (' + (e0 + 1) +
        'There are denominators. It would have been easier to clear $' + vars[mejor.va] +
        '$ in the equation (' + (mejor.ec + 1) + '), whose coefficient is $' + FT(s.A.a[mejor.ec][mejor.va]) + '$.');
    }
    return nota('In this system no coefficient is $1$ or $-1$: fractions are inevitable ' +
      'with substitution, and the method of reduction may be desirable.');
  }

  R.sustitucion = function (node) {
    S.shell(node, 'Method of substitution',
      COMO_ECU + '<br>' +
      'Choose which unknown you want to solve and in which of the two equations. ' +
      'The applet clears, substitutes in the other equation, solves the equation of an unknown that ' +
      'turn around and go back. Try the four combinations: they all lead to the same solution, ' +
      'some accounts are much cleaner than others.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'des', label: 'Clear', type: 'select', options: [{ value: 'x', label: 'the unknown x' }, { value: 'y', label: 'the unknown y' }], value: 'x', ancho: '11rem' },
        { id: 'ec', label: 'In the equation', type: 'select', options: [{ value: '1', label: '(1)' }, { value: '2', label: '(2)' }], value: '2', ancho: '8rem' },
        escenarios([
          { txt: 'comfortable choice: x in (2)', tit: 'Coefficient 1', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x', ec: '2' } },
          { txt: 'uncomfortable choice: x in (1)', tit: 'Fractions appear', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x', ec: '1' } },
          { txt: 'solve for and in (2)', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'y', ec: '2' } },
          { txt: 'decimal coefficients', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', des: 'y', ec: '1' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: 'x-y=1', des: 'x', ec: '2' } },
          { txt: 'inconsistent (YES)', set: { e1: 'x+y=2', e2: '2x+2y=7', des: 'x', ec: '1' } },
          { txt: 'indeterminate (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', des: 'x', ec: '1' } },
          { txt: 'missing an unknown', tit: 'The applet corrects the choice', set: { e1: 'y=4', e2: '2x-y=0', des: 'x', ec: '1' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var des = (v.des === 'y') ? 'y' : 'x';
        var desde = (String(v.ec) === '2') ? 1 : 0;
        var res = S.sustitucion(s.A, s.b, { despejar: des, desde: desde, vars: ['x', 'y'] });

        var h = enun('Idea of the method: <b> solve for an unknown</b> into an equation and <b> carry that expression</b> ' +
          'to the other, to be left with only one unknown.');
        h += S.kvs([
          'uncertain Clear: ' + K(res.despejada),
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
          titulo: 'Graphic check',
          label: 'System straight lines and solution obtained by substitution',
          cap: 'The point obtained with the count is exactly the cut of the two straight lines.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     6 · igualacion · Método de igualación
     ================================================================== */
  R.igualacion = function (node) {
    S.shell(node, 'Method of equalization',
      COMO_ECU + '<br>' +
      'Choose the unknown that is solved for <b> in the two equations </b>. The two expressions are worth ' +
      'they can be equal to each other and an unknown disappears. ' +
      'This method is especially convenient when the system already comes with a solve for unknown, ' +
      'as $y = 2x-1$ and $y = -x+5$.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'des', label: 'Solve for on both', type: 'select', options: [{ value: 'x', label: 'the unknown x' }, { value: 'y', label: 'the unknown y' }], value: 'y', ancho: '13rem' },
        escenarios([
          { txt: 'clear y', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'y' } },
          { txt: 'despejar x', set: { e1: '2x+3y=12', e2: 'x-y=1', des: 'x' } },
          { txt: 'already cleared: y=2x-1, y=-x+5', tit: 'The Ideal Case to Equalize', set: { e1: 'y=2x-1', e2: 'y=-x+5', des: 'y' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4', des: 'y' } },
          { txt: 'decimals with comma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', des: 'y' } },
          { txt: 'inconsistent (YES)', set: { e1: 'x+y=2', e2: '2x+2y=7', des: 'y' } },
          { txt: 'indeterminate (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', des: 'y' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var des = (v.des === 'x') ? 'x' : 'y';
        var res = S.igualacion(s.A, s.b, { despejar: des, vars: ['x', 'y'] });

        var h = enun('Method idea: solve for <b>the same unknown</b> in the two equations and equalize ' +
          'the two expressions obtained.');
        h += S.kvs(['uncertainty solved for at both: ' + K(res.despejada), badgeTipo(res.tipo)]);
        if (res.aviso) h += '<div class="mx-info">' + res.aviso + '</div>';
        h += pasosHTML(res);
        h += finalHTML(res, s);
        h += nota('The key step is the second: as the two expressions are equal to $' + res.despejada +
          '$, they have to be equal to each other. That\'s where an unknown disappears.');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: res.tipo === 'SCD' ? [{ x: res.sol[0], y: res.sol[1], etiqueta: '(' + S.etq(num(res.sol[0]), 3) + ', ' + S.etq(num(res.sol[1]), 3) + ')', color: COL.verde }] : [],
          leyenda: leyenda2(s),
          titulo: 'Graphic check',
          label: 'System straight lines and solution obtained by equalization',
          cap: 'Matching the two solve for expressions is equivalent to looking for the common height of the two lines.'
        }));
        return h;
      }));
  };

  /* ==================================================================
     7 · reduccion · Método de reducción
     ================================================================== */
  R.reduccion = function (node) {
    S.shell(node, 'Reduction method',
      COMO_ECU + '<br>' +
      'Choose what unknown you want <b>make disappear</b>. The applet calculates the m.c.m. of your two ' +
      'coefficients, multiply each equation by the number necessary for them to be opposite and add ' +
      'the two equations. It is the fastest method when the coefficients of an unknown are already ' +
      'they are equal or opposite, as in $3x+2y=7$ and $3x-2y=1$.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: '5x-2y=11', ancho: '13rem' },
        { id: 'eli', label: 'Remove', type: 'select', options: [{ value: 'x', label: 'the unknown x' }, { value: 'y', label: 'the unknown y' }], value: 'y', ancho: '11rem' },
        escenarios([
          { txt: 'remove y (m.c.m. of 3 and 2)', set: { e1: '2x+3y=12', e2: '5x-2y=11', eli: 'y' } },
          { txt: 'remove x (m.c.m. from 2 and 5)', set: { e1: '2x+3y=12', e2: '5x-2y=11', eli: 'x' } },
          { txt: 'coefficients already opposite', tit: 'Just add', set: { e1: '3x+2y=7', e2: '3x-2y=1', eli: 'y' } },
          { txt: 'equal coefficients', tit: 'Just subtract', set: { e1: 'x+4y=9', e2: 'x-2y=3', eli: 'x' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4', eli: 'y' } },
          { txt: 'decimals with comma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', eli: 'x' } },
          { txt: 'inconsistent (YES)', set: { e1: 'x+y=2', e2: '2x+2y=7', eli: 'x' } },
          { txt: 'indeterminate (SCI)', set: { e1: 'x+y=4', e2: '2x+2y=8', eli: 'x' } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var eli = (v.eli === 'x') ? 'x' : 'y';
        var res = S.reduccion(s.A, s.b, { eliminar: eli, vars: ['x', 'y'] });

        var h = enun('Method idea: multiply each equation by a number so that the coefficients of ' +
          'an unknown remains <b>opposite</b>; when you add up, that unknown is gone.');
        h += S.kvs([
          'removed unknown: ' + K(res.eliminada),
          'multiplier of (1): ' + K(FT(res.m1)),
          'multiplier of (2): ' + K(FT(res.m2)),
          badgeTipo(res.tipo)
        ]);
        if (res.aviso) h += '<div class="mx-info">' + res.aviso + '</div>';
        h += pasosHTML(res);
        h += finalHTML(res, s);
        h += nota('Multiply an integer equation by a nonzero number and add two equations together ' +
          'the transformations that give a system <b>equivalent</b>: therefore the result is valid. ' +
          'This same mechanism, repeated in an orderly way, is the Gaussian method.');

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
          titulo: 'Graphic check',
          label: 'System lines and solution obtained by reduction',
          cap: 'The equation that remains after adding cuts to the two lines right at their common point.'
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
      '<div class="sys-min-txt">System Solution</div>' +
      '<div class="sys-min-tex">' +
      (res.tipo === 'SCD'
        ? KD(S.puntoTex(res.sol[0], res.sol[1]))
        : (res.tipo === 'SCI' ? 'infinite Solutions' : 'without solution')) + '</div></div>';
    return tarjeta(titulo + ' · ' + res.pasos.length + ' pasos', cuerpo, clase);
  }

  R.comparaMetodos = function (node) {
    S.shell(node, 'The Three Methods in Parallel',
      COMO_ECU + '<br>' +
      'The same system is solved at once by <b>substitution</b>, <b>equalization</b> and <b>reduction</b>. ' +
      'All three always give the same solution (if there is one): what changes is the convenience of the accounts. ' +
      'In the end the applet reasons which suits that particular system.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: '2x+3y=12', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        escenarios([
          { txt: 'there is a coefficient 1', tit: 'Win the substitution', set: { e1: '2x+3y=12', e2: 'x-y=1' } },
          { txt: 'opposite coefficients', tit: 'Earn the reduction', set: { e1: '3x+2y=7', e2: '5x-2y=1' } },
          { txt: 'already cleared', tit: 'Win the match', set: { e1: 'y=2x-1', e2: 'y=-x+5' } },
          { txt: 'no comfortable coefficients', set: { e1: '2x+3y=4', e2: '5x-7y=1' } },
          { txt: 'with fractions', set: { e1: 'x/2+y/3=1', e2: '2x-y=4' } },
          { txt: 'decimals with comma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2' } },
          { txt: 'inconsistent (YES)', set: { e1: 'x+y=2', e2: '2x+2y=7' } },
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
        cartas.push(resI ? resumenMetodo(resI, 'Equalization', 'sys-col') :
          tarjeta('Equalization', '<p class="ap-note">It cannot be applied: the unknown does not appear in the two equations.</p>', 'sys-col'));
        cartas.push(resR ? resumenMetodo(resR, 'Reduction', 'sys-col') :
          tarjeta('Reduction', '<p class="ap-note">It cannot be applied to this system.</p>', 'sys-col'));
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
          nota('It could not be otherwise: all three are limited to substituting the system by another ' +
            'equivalent, and equivalent systems have the same solutions.')
          : S.badge('check the data: methods do not match', 'no'));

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
          reco = 'reduction';
          motivo = 'the coefficients of $' + ((opuestosX || igualesX) ? 'x' : 'y') + '$ are already ' +
            ((opuestosX || opuestosY) ? 'opuestos' : 'equal') + ', so that\'s enough ' +
            ((opuestosX || opuestosY) ? 'sumar' : 'restar') + ' the two equations and you don\'t have to multiply by anything.';
        } else if (unos.length) {
          reco = 'substitution';
          motivo = 'the unknown $' + unos[0].va + '$ has coefficient $\\pm 1$ in the equation (' + unos[0].ec +
            '), so no denominator appears when solving for it.';
          if (yaDespejadas) {
            motivo += ' It would also be very comfortable to <b>equalize</b>, because $y$ is solved for cleanly in the two equations.';
          }
        } else if (yaDespejadas) {
          reco = 'equalization';
          motivo = 'the unknown $y$ is solved for without fractions in the two equations, and it is enough to equalize the two expressions.';
        } else {
          reco = 'reduction';
          motivo = 'no coefficient is $1$ nor $-1$: solving for would produce fractions from the first step, ' +
            'whereas reduction works only with products and sums of whole numbers.';
        }
        h += S.paso(2, 'In this system, the method of <b>' + reco + '</b>, because ' + motivo,
          'ap-paso-clave');
        h += nota('Practice rule: if any unknown has a coefficient $1$ or $-1$, substitution; ' +
          'if the coefficients of an unknown are equal or opposite, reduction; ' +
          'if the system already comes with the same unknown solved for in the two equations, equalization.');

        h += fig(S.plano({
          W: 820, H: 560,
          rectas: rectasDe(s),
          puntos: d.tipo === 'SCD' ? [{ x: d.sol[0], y: d.sol[1], etiqueta: '(' + S.etq(num(d.sol[0]), 3) + ', ' + S.etq(num(d.sol[1]), 3) + ')', color: COL.verde }] : [],
          leyenda: leyenda2(s),
          titulo: 'The same solution on all three tracks',
          label: 'System lines compared by the three methods',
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
      'The applet solves for $y$ in each equation, constructs a table of values, draws the two lines ' +
      'and read the solution at the cutting point. Use the checkbox to view or hide the tables and the ' +
      'slider to expand or reduce the drawing window. ' +
      'Remember that the graphical method gives the solution <b>approx</b>: this is only true when the cut ' +
      'it falls on an entire coordinate point.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: 'x+y=5', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        { id: 'zoom', label: 'ventana ±', type: 'range', value: 8, min: 4, max: 20, step: 1 },
        { id: 'tab', label: 'view value tables', type: 'check', value: true },
        escenarios([
          { txt: 'whole cut (3, 2)', set: { e1: 'x+y=5', e2: 'x-y=1', zoom: 8, tab: true } },
          { txt: 'fractional Cut', tit: 'Graphical reading only approximates', set: { e1: '2x+3y=4', e2: '5x-7y=1', zoom: 8, tab: true } },
          { txt: 'a Horizontal Line', set: { e1: 'y=3', e2: '2x-y=1', zoom: 8, tab: true } },
          { txt: 'a vertical line', set: { e1: 'x=2', e2: 'x+2y=8', zoom: 8, tab: true } },
          { txt: 'parallel (YES)', set: { e1: 'x+2y=4', e2: '2x+4y=10', zoom: 10, tab: true } },
          { txt: 'matches (SCI)', set: { e1: 'x+2y=4', e2: '2x+4y=8', zoom: 10, tab: true } },
          { txt: 'decimals with comma', set: { e1: '0,5x+y=3', e2: 'x-2y=-2', zoom: 10, tab: true } }
        ])
      ],
      guarda(function (v) {
        var s = sis2(v.e1, v.e2);
        var z = S.entero(v.zoom, 4, 20, 'The Window');
        var verTab = (v.tab === true || v.tab === 'true');
        var r1 = S.rectaDe(s.A.a[0][0], s.A.a[0][1], s.b[0]);
        var r2 = S.rectaDe(s.A.a[1][0], s.A.a[1][1], s.b[1]);
        var c = S.corte(r1, r2);
        var d = S.discute(s.A, s.b, ['x', 'y']);

        var h = S.expr('System', S.sisTex(s.A, s.b, ['x', 'y']));

        h += S.paso(1, 'We write each equation in <b>explicit form</b>$y = m x + n$ ' +
          '(if the coefficient of $y$ is 0 the line is vertical and is written $x = k$).' +
          KD('\\begin{aligned}(1)\\quad & ' + S.explicitaTex(r1) + ' \\\\ (2)\\quad & ' + S.explicitaTex(r2) + '\\end{aligned}'));

        var xs = [-2, -1, 0, 1, 2, 3];
        if (verTab) {
          var tv1 = tablaValores(r1, xs), tv2 = tablaValores(r2, xs);
          h += S.paso(2, 'We give values a $x$ and calculate $y$: with two points you can draw the line, ' +
            'but it is important to calculate some more to check that they are aligned.' +
            rejilla2([
              tarjeta('Table of Equations (1)', tablaValoresHTML(tv1, esCero(r1.b) ? 'x is constant: vertical line' : 'line values (1)')),
              tarjeta('Table of Equation (2)', tablaValoresHTML(tv2, esCero(r2.b) ? 'x is constant: vertical line' : 'values of the line (2)'))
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
          label: 'Graphical resolution of the system',
          cap: 'The solution of the system is read at the point where the two lines are cut.'
        }));

        if (c.tipo === 'punto') {
          h += S.paso(verTab ? 3 : 2, 'The lines are cut at one point. The exact coordinates are obtained ' +
            'this is the only way to solve the problem; see <b> and see </b> and check the solution.' +
            S.expr('Solution', S.puntoTex(c.x, c.y)) +
            S.kvs(['x = ' + K(FT(c.x)), 'y = ' + K(FT(c.y)), badgeTipo('SCD')]) +
            (c.x.d === 1n && c.y.d === 1n
              ? nota('Here the coordinates are whole, so they read well on the graph.')
              : nota('The coordinates are not integers: in the graph they can only be estimated ' +
                '($x \\approx ' + S.kf(num(c.x), 3) + '$, $and \\approx ' + S.kf(num(c.y), 3) + '$). ' +
                'This is the weak point of the graphical method.')),
            'ap-paso-clave');
          h += comprobacionHTML(s, [c.x, c.y]);
        } else if (c.tipo === 'paralelas') {
          h += S.paso(verTab ? 3 : 2, 'The two lines have the same slope and different order at the origin: ' +
            'son <b>parallels</b> and do not cut. The system has no solution.' +
            S.kvs([badgeTipo('SI'), nombreGeom('SI')]), 'ap-paso-clave');
        } else {
          h += S.paso(verTab ? 3 : 2, 'The two equations give <b>the same line</b>: all its points are solution. ' +
            'The system has infinite solutions.' +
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
    ['SCD', 'Drying lines', 'One point in common. The system is consistent determined (SCD): ' +
      'it has only one solution. The reasons comply $\\dfrac{a}{a\'} \\neq \\dfrac{b}{b\'}$.'],
    ['SI', 'Parallel lines', 'No point in common. The system is inconsistent (YES): it has no solution. ' +
      'The reasons comply $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} \\neq \\dfrac{c}{c\'}$.'],
    ['SCI', 'Matching Lines', 'Infinite points in common, all on the line. The system is ' +
      'indeterminate consistent (SCI). The reasons comply $\\dfrac{a}{a\'} = \\dfrac{b}{b\'} = \\dfrac{c}{c\'}$.']
  ];
  function cajasCasos(activo) {
    return '<div class="sys-casos">' + CASOS.map(function (c) {
      return '<div class="sys-caso' + (c[0] === activo ? ' sys-on' : '') + '">' +
        '<div class="sys-caso-tit">' + esc(c[1]) + ' · ' + c[0] + '</div>' +
        '<div class="sys-caso-txt">' + c[2] + '</div></div>';
    }).join('') + '</div>';
  }

  R.tresCasos = function (node) {
    S.shell(node, 'The three graphic cases',
      'Two lines of the plane can only be in three ways: cut at a point, be parallel or ' +
      'be the same line. These three cases correspond exactly to the three types of system. ' +
      COMO_ECU + '<br>' +
      'Use the stage buttons to jump from case to case, or write your own equations and ' +
      'check in which case they fall.',
      [
        { id: 'e1', label: '   February (1)', type: 'text', value: 'x+y=5', ancho: '13rem' },
        { id: 'e2', label: 'Equation (2)', type: 'text', value: 'x-y=1', ancho: '13rem' },
        escenarios([
          { txt: 'drying agents · SCD', tit: 'A single solution', set: { e1: 'x+y=5', e2: 'x-y=1' } },
          { txt: 'parallel · YES', tit: 'No solution', set: { e1: 'x+2y=4', e2: '2x+4y=10' } },
          { txt: 'matching · SCI', tit: 'Infinite Solutions', set: { e1: 'x+2y=4', e2: '2x+4y=8' } },
          { txt: 'perpendicular secants', set: { e1: 'y=2x-1', e2: 'x+2y=6' } },
          { txt: 'horizontal Parallels', set: { e1: 'y=2', e2: 'y=-3' } },
          { txt: 'vertical Parallels', set: { e1: 'x=1', e2: 'x=4' } },
          { txt: 'matches to Fractions', set: { e1: 'x/2+y/2=2', e2: 'x+y=4' } },
          { txt: 'almost parallel', tit: 'They cut too far', set: { e1: '100x+201y=1', e2: '100x+200y=0' } }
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

        h += S.paso(1, 'We compare the coefficients with cross products, which are worth even if some coefficient is 0.' +
          KD('a b\' - a\'b = ' + FT(pAB) + ', \\qquad a c\' - a\'c = ' + FT(pAC) + ', \\qquad b c\' - b\'c = ' + FT(pBC)) +
          (esCero(pAB)
            ? 'The first is $0$: the two lines have the <b>same address</b>.'
            : 'The first is not $0$: the directions are <b>different</b> and therefore the line lines are cut.'));

        h += S.paso(2, 'The slopes (or verticality) confirm this.' +
          KD('\\begin{aligned}(1)\\quad & ' + S.explicitaTex(r1) + ' \\\\ (2)\\quad & ' + S.explicitaTex(r2) + '\\end{aligned}') +
          (c.tipo === 'punto'
            ? 'Different earrings: the lines cross only once.'
            : (c.tipo === 'paralelas'
              ? 'Same pending and distinct ordered at origin: never found.'
              : 'Same slope and same ordered in the origin: it is a single line written in two ways.')));

        var conclusion;
        if (d.tipo === 'SCD') {
          conclusion = 'There is exactly <b>a</b> point that satisfies the two equations: ' +
            KD(S.puntoTex(d.sol[0], d.sol[1])) +
            'Geometry and algebra say the same thing: a cut-off point ⟺ a single solution.';
        } else if (d.tipo === 'SI') {
          conclusion = 'There\'s not <b>none</b> point that meets both equations at the same time. ' +
            'When solving an absurdity of the type $0 = k$ with $k \\neq 0$: that is, algebraically, ' +
            'the parallelism of the lines.';
        } else {
          conclusion = 'All points on the line meet the two equations. ' +
            'When solving the identity $0 = 0$ appears, a sign that the second equation does not add ' +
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
          cap: 'Sicants → SCD · parallel → SI · coincident → SCI.'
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
